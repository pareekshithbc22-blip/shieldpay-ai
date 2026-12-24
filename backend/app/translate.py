"""Translates the interface with Gemini. Each sentence is translated once and then kept in SQLite."""
from __future__ import annotations

import json
import re

from .database import Database
from .gemini import GeminiClient, GeminiError
from .i18n import LANGUAGE_NAME
from .schemas import GeminiTranslation, TranslateIn

# Things a translation may never change: numbers such as 1930, web addresses and {placeholders}.
FIXED = re.compile(r"\{\w+\}|(?:[a-z0-9-]+\.)+(?:gov\.in|org\.in|bank\.in|in|com)\b|\d+")

PROMPT = """Translate each interface text of a payment safety app into {language}.
- Use simple, everyday words that an older person understands. Be polite and direct.
- Keep these unchanged: numbers in digits 0-9, web addresses, {{placeholders}}, and the names ShieldPay AI, WhatsApp, Telegram, Google, Gemini,
  UPI, OTP, PIN, CVV, KYC, QR, APK, SEBI, RBI, CBI, TRAI, Aadhaar, PAN, Play Store.
- Keep warnings as strong as the original. "Do not" must stay a clear "do not".
- Return exactly {count} items in the same order.

{texts}"""


def is_faithful(source: str, text: str) -> bool:
    return bool(text.strip()) and sorted(FIXED.findall(source)) == sorted(FIXED.findall(text)) and len(text) < len(source) * 5 + 40


def translate(body: TranslateIn, gemini: GeminiClient | None, db: Database) -> dict[str, str]:
    texts = list(dict.fromkeys(body.texts))
    if body.language == "en":
        return {text: text for text in texts}
    known = db.get_translations(body.language, texts)
    missing = [text for text in texts if text not in known]
    if not missing:
        return known
    if gemini is None:
        if known:
            return known
        raise GeminiError("Translating the whole app needs a Gemini API key in backend/.env.")
    answer = gemini.structured(PROMPT.format(language=LANGUAGE_NAME[body.language], count=len(missing),
                                             texts=json.dumps(missing, ensure_ascii=False)), GeminiTranslation, fast=True)
    if len(answer.items) != len(missing):
        raise GeminiError("Gemini returned an incomplete translation. Try again.")
    # A sentence that lost a number or a link is dropped, so the English one stays on screen.
    fresh = {source: text.strip() for source, text in zip(missing, answer.items) if is_faithful(source, text)}
    db.save_translations(body.language, fresh)
    return {**known, **fresh}
