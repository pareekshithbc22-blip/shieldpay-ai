"""Runs the five agents in order and reports progress as each one starts and finishes."""
from __future__ import annotations

import asyncio
import logging
from collections.abc import AsyncIterator, Callable

from .agents import investigator, link, osint, red_flag, verdict
from .agents.context import ScanContext
from .agents.red_flag import UnreadableInput
from .privacy import anonymise
from .schemas import ScanResult, Verdict

log = logging.getLogger("shieldpay.pipeline")
AGENTS: list[tuple[str, Callable[[ScanContext], str]]] = [
    ("red_flag", red_flag.run), ("link", link.run), ("osint", osint.run),
    ("investigator", investigator.run),
]


def _save(ctx: ScanContext, result: ScanResult) -> int:
    names = ctx.analysis.private_names if ctx.analysis else []
    # Rule names are stored in English so the library can be searched in one language.
    hits = sorted(ctx.rules.hits, key=lambda hit: hit.rule.weight, reverse=True)
    signs = [hit.rule.title["en"] for hit in hits] or [c.title for c in ctx.cards if c.signal in ("red", "amber")]
    first = signs[0] if signs else None
    title = f"{result.scam_category.value}: {first}" if first and result.verdict is not Verdict.SAFE else (
        "No scam signs found" if result.verdict is Verdict.SAFE else f"{result.scam_category.value}: could not be confirmed")
    return ctx.db.save_scan(
        title=anonymise(title, names)[:160], message=anonymise(ctx.text, names)[:4000], category=result.scam_category,
        verdict=result.verdict, risk_score=result.risk_score, summary=anonymise(result.summary, names),
        indicators=[anonymise(sign, names)[:80] for sign in signs[:5]])


async def with_progress(work: Callable[[Callable[[dict], None]], object]) -> AsyncIterator[dict]:
    """Run blocking work in a thread and yield the events it emits. The last event holds its return value."""
    loop = asyncio.get_running_loop()
    queue: asyncio.Queue[dict | None] = asyncio.Queue()

    def emit(event: dict | None) -> None:
        loop.call_soon_threadsafe(queue.put_nowait, event)

    def job() -> object:
        try:
            return work(emit)
        finally:
            emit(None)

    task = asyncio.create_task(asyncio.to_thread(job))
    while (event := await queue.get()) is not None:
        yield event
    yield {"type": "finished", "value": await task}


async def run_pipeline(ctx: ScanContext) -> AsyncIterator[dict]:
    """Yields agent_start, agent_done, then one result or error event."""
    try:
        for name, agent in AGENTS:
            yield {"type": "agent_start", "agent": name}
            try:
                note = ""

                def work(emit: Callable[[dict], None], agent: Callable[[ScanContext], str] = agent) -> str:
                    ctx.emit = emit
                    return agent(ctx)

                async for event in with_progress(work):
                    if event["type"] == "finished":
                        note = event["value"]
                    else:
                        yield event
            except UnreadableInput:
                raise
            except Exception:
                # One broken check should not cost the user the others.
                log.exception("Agent %s failed", name)
                ctx.notice(f"The {name.replace('_', '-')} check failed, so this result is based on the others.")
                note = "Check failed"
                if name == "link":
                    ctx.link_unknown = True
            cards = [c.model_dump(mode="json") for c in ctx.cards if c.agent == name]
            yield {"type": "agent_done", "agent": name, "note": note, "cards": cards}
        yield {"type": "agent_start", "agent": "verdict"}
        result = await asyncio.to_thread(verdict.run, ctx)
        try:
            result.record_id = await asyncio.to_thread(_save, ctx, result)
        except Exception:
            log.exception("Saving the scan failed")
            result.notices.append("This check could not be saved to the dataset.")
        yield {"type": "agent_done", "agent": "verdict", "note": f"Risk score {result.risk_score} of 100", "cards": []}
        yield {"type": "result", "result": result.model_dump(mode="json")}
    except UnreadableInput as exc:
        yield {"type": "error", "message": str(exc)}
    except Exception:
        log.exception("Scan failed")
        yield {"type": "error", "message": "The check stopped unexpectedly. Try again, and see the backend terminal for details."}
