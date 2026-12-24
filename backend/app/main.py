"""ShieldPay AI web API."""
from __future__ import annotations

import asyncio
import json
import logging
import mimetypes
import os
import socket
import threading
from collections.abc import AsyncIterator, Callable
from contextlib import asynccontextmanager
from typing import Annotated, Literal

import segno
from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .agents.context import ScanContext
from .assistant import answer
from .config import PUBLIC, BACKEND_DIR, ENV_PATH, Settings, load_settings
from .database import Database
from .gemini import GeminiClient, GeminiError
from .images import MAX_BYTES, ImageError, prepare
from .payment import check_payload
from .pipeline import run_pipeline, with_progress
from .privacy import anonymise, drop_markers
from .schemas import Category, ChatIn, Language, PaymentIn, PaymentOut, RecordOut, RecordPage, ReportIn, Stats, TranslateIn, Verdict
from .translate import translate
from .visitors import limit, owner_of

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
database = Database(load_settings().database_path)


class Runtime:
    """Settings and the Gemini client. Reloads both when backend/.env is saved, so no restart is needed."""

    def __init__(self) -> None:
        self._stamp: float | None = -1.0
        self._lock = threading.Lock()
        self.settings: Settings
        self.gemini: GeminiClient | None
        self.refresh()

    def refresh(self) -> None:
        stamp = ENV_PATH.stat().st_mtime if ENV_PATH.exists() else None
        with self._lock:
            if stamp != self._stamp:
                self._stamp = stamp
                self.settings = load_settings()
                self.gemini = GeminiClient(self.settings) if self.settings.has_api_key else None


runtime = Runtime()


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    database.initialise()
    if runtime.gemini is None:
        logging.getLogger("shieldpay").warning(
            "GEMINI_API_KEY is not set in backend/.env. Running with built-in rules only.")
    yield


app = FastAPI(title="ShieldPay AI", version="3.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"], allow_headers=["*"])


def stream(events: AsyncIterator[dict]) -> StreamingResponse:
    async def lines() -> AsyncIterator[str]:
        async for event in events:
            yield json.dumps(event, ensure_ascii=False) + "\n"

    return StreamingResponse(lines(), media_type="application/x-ndjson",
                             headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})


@app.get("/api/health")
def health() -> dict:
    runtime.refresh()
    gemini, settings = runtime.gemini, runtime.settings
    return {
        "status": "ok", "ai_enabled": gemini is not None, "model": settings.model if gemini else None,
        "message": None if gemini else "The AI is switched off on this website, so only the built-in rules are used." if PUBLIC else
        "No Gemini API key found. Add GEMINI_API_KEY to backend/.env and save it. The app picks it up by itself and turns on the AI agents and screenshot reading.",
    }


@app.post("/api/scan", dependencies=[Depends(limit("scan", 10, uses_ai=True))])
async def scan(
    request: Request,
    message: Annotated[str, Form(max_length=8000)] = "",
    entity: Annotated[str, Form(max_length=200)] = "",
    language: Annotated[Language, Form()] = "en",
    screenshot: Annotated[UploadFile | None, File()] = None,
) -> StreamingResponse:
    """Checks a message and streams progress as one JSON object per line."""
    runtime.refresh()
    gemini, settings = runtime.gemini, runtime.settings
    image = None
    if screenshot is not None and screenshot.filename:
        try:
            image = prepare(await screenshot.read(MAX_BYTES + 1))
        except ImageError as exc:
            raise HTTPException(422, str(exc)) from exc
    message, entity = drop_markers(message).strip(), drop_markers(entity).strip()
    if not (message or entity or image):
        raise HTTPException(422, "Paste a message, enter a name or number, or add a screenshot.")
    if image and not gemini and not (message or entity):
        raise HTTPException(422, "Reading screenshots needs a Gemini API key in backend/.env. Paste the message text instead.")
    context = ScanContext(message=message, entity=entity, image=image, language=language, db=database.for_owner(owner_of(request)),
                          gemini=gemini, enable_news=settings.enable_news, max_steps=settings.agent_max_steps)

    return stream(run_pipeline(context))


@app.post("/api/chat", dependencies=[Depends(limit("chat", 10, uses_ai=True))])
async def chat(body: ChatIn, request: Request) -> StreamingResponse:
    """Ask ShieldPay. Streams each tool the agent uses, then its reply."""
    runtime.refresh()
    gemini, settings = runtime.gemini, runtime.settings
    if gemini is None:
        raise HTTPException(503, "Ask ShieldPay needs a Gemini API key in backend/.env. The other tools work without one.")

    visitor_db = database.for_owner(owner_of(request))

    async def events() -> AsyncIterator[dict]:
        def work(emit: Callable[[dict], None]) -> str:
            return answer(body, gemini, visitor_db, enable_news=settings.enable_news, max_steps=settings.agent_max_steps,
                          on_step=lambda step: emit({"type": "agent_step", "step": step.model_dump(mode="json")}))
        try:
            async for event in with_progress(work):
                yield {"type": "reply", "text": event["value"]} if event["type"] == "finished" else event
        except GeminiError as exc:
            yield {"type": "error", "message": str(exc)}
        except Exception:
            logging.getLogger("shieldpay").exception("Chat failed")
            yield {"type": "error", "message": "The assistant stopped unexpectedly. If money has already gone, call 1930 now."}

    return stream(events())


@app.post("/api/translate", dependencies=[Depends(limit("translate", 30))])
def translate_interface(body: TranslateIn) -> dict[str, str]:
    """Translates interface text once with Gemini, then serves it from the database."""
    runtime.refresh()
    try:
        return translate(body, runtime.gemini, database)
    except GeminiError as exc:
        raise HTTPException(503, str(exc)) from exc


@app.get("/api/phone")
def phone_link(request: Request) -> dict:
    """The address and QR code for opening the app on a phone on the same Wi-Fi."""
    def link(url: str) -> dict:
        return {"enabled": True, "url": url, "qr": segno.make(url).svg_data_uri(scale=6, border=3, dark="#0b3b2c", light="#ffffff")}

    if PUBLIC and (address := os.environ.get("RENDER_EXTERNAL_URL")):  # set by Render
        return link(address)
    if os.environ.get("SHIELDPAY_PHONE") != "1":
        return {"enabled": False, "url": None, "qr": None}
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        try:
            probe.connect(("10.255.255.255", 1))  # sends nothing, only picks the network card
            address = probe.getsockname()[0]
        except OSError:
            address = "127.0.0.1"
    return link(f"http://{address}:{request.url.port or 80}")


@app.post("/api/picture", dependencies=[Depends(limit("picture", 10))])
async def open_picture(picture: Annotated[UploadFile, File()]) -> Response:
    """Turn a picture that the browser cannot open, such as an iPhone photo, into a JPEG. Nothing is stored."""
    try:
        return Response(await asyncio.to_thread(prepare, await picture.read(MAX_BYTES + 1)), media_type="image/jpeg")
    except ImageError as exc:
        raise HTTPException(422, str(exc)) from exc


@app.post("/api/payment-check", dependencies=[Depends(limit("payment", 30))])
def payment_check(body: PaymentIn) -> PaymentOut:
    """Checks a UPI ID, link or the contents of a QR code. Uses no AI."""
    return check_payload(body.payload)


@app.get("/api/scams")
def list_scams(
    request: Request,
    q: Annotated[str, Query(max_length=100)] = "",
    category: Category | None = None,
    verdict: Verdict | None = None,
    source: Literal["seed", "scan", "community"] | None = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 9,
) -> RecordPage:
    return database.for_owner(owner_of(request)).search(q=q, category=category, verdict=verdict, source=source, page=page, page_size=page_size)


@app.post("/api/reports", status_code=201, dependencies=[Depends(limit("report", 5))])
def report_scam(report: ReportIn, request: Request) -> RecordOut:
    indicators = [anonymise(report.indicator)] if report.indicator else []
    return database.for_owner(owner_of(request)).add_report(title=anonymise(report.title), message=anonymise(report.message),
                               category=report.category, indicators=indicators)


@app.get("/api/stats")
def stats(request: Request) -> Stats:
    return database.for_owner(owner_of(request)).stats()


@app.middleware("http")
async def always_recheck_pages(request: Request, call_next) -> Response:
    """Pages are re-checked on every visit so that an update shows at once. Named assets may be kept."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    path = request.url.path
    if path.startswith("/assets/"):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif not path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-cache"
    return response


# Some Windows computers list the wrong type for these files, and browsers then refuse to run them.
for extension, kind in {".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2",
                        ".webmanifest": "application/manifest+json"}.items():
    mimetypes.add_type(kind, extension)

# After "npm run build", the backend serves the whole app by itself.
DIST = BACKEND_DIR.parent / "frontend" / "dist"
if DIST.is_dir():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="frontend")
