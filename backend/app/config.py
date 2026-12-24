"""Settings, read from backend/.env. The public website (SHIELDPAY_PUBLIC=1) uses the host's own secret settings instead."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import dotenv_values

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"
PLACEHOLDER_KEYS = {"", "your_api_key_here"}
# True on the public website. Each visitor then sees only their own checks, and requests are limited.
PUBLIC = os.environ.get("SHIELDPAY_PUBLIC") == "1"
THINKING_LEVELS = {"minimal", "low", "medium", "high"}


@dataclass(frozen=True)
class Settings:
    api_key: str
    model: str
    fallback_model: str
    thinking_level: str
    enable_grounding: bool
    enable_news: bool
    agent_max_steps: int
    database_path: Path

    @property
    def has_api_key(self) -> bool:
        return self.api_key not in PLACEHOLDER_KEYS


def _flag(value: str | None, default: bool) -> bool:
    if value is None or not value.strip():
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


def load_settings(env_path: Path = ENV_PATH) -> Settings:
    values = dotenv_values(env_path) if env_path.exists() else {}
    if PUBLIC:
        values = {**values, **os.environ}

    def text(name: str, default: str) -> str:
        return (values.get(name) or "").strip() or default

    steps = text("AGENT_MAX_STEPS", "4")
    level = text("GEMINI_THINKING_LEVEL", "low").lower()
    return Settings(
        api_key=text("GEMINI_API_KEY", ""),
        model=text("GEMINI_MODEL", "gemini-helium"),
        fallback_model=text("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite"),
        thinking_level=level if level in THINKING_LEVELS else "low",
        enable_grounding=_flag(values.get("ENABLE_SEARCH_GROUNDING"), True),
        enable_news=_flag(values.get("ENABLE_NEWS_LOOKUP"), True),
        agent_max_steps=min(8, max(1, int(steps))) if steps.isdigit() else 4,
        database_path=BACKEND_DIR / text("DATABASE_PATH", "shieldpay.db"),
    )
