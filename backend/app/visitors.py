"""Keeps visitors of the public website apart and stops one person from using up the shared Gemini limit.

On your own computer none of this applies.
"""
from __future__ import annotations

import re
import threading
import time
import uuid
from collections import deque
from collections.abc import Callable

from fastapi import HTTPException, Request

from .config import PUBLIC

VISITOR = re.compile(r"[A-Za-z0-9-]{16,64}")
EVERYONE_PER_MINUTE = 40  # AI requests from all visitors together
_calls: dict[str, deque[float]] = {}
_lock = threading.Lock()


def owner_of(request: Request) -> str:
    """A random number that the browser made for itself. Without one, nothing is shared or kept."""
    if not PUBLIC:
        return ""
    value = request.headers.get("x-visitor", "")
    return value if VISITOR.fullmatch(value) else uuid.uuid4().hex


def _allow(key: str, limit: int, now: float) -> bool:
    calls = _calls.setdefault(key, deque())
    while calls and now - calls[0] > 60:
        calls.popleft()
    if len(calls) >= limit:
        return False
    calls.append(now)
    return True


def limit(name: str, per_minute: int, uses_ai: bool = False) -> Callable[[Request], None]:
    def check(request: Request) -> None:
        if not PUBLIC:
            return
        # The host adds the real address at the front of this list.
        address = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (request.client.host if request.client else "")
        now = time.monotonic()
        with _lock:
            if len(_calls) > 5000:
                for key in [key for key, calls in _calls.items() if not calls or now - calls[-1] > 60]:
                    del _calls[key]
            if not _allow(f"{name}:{address}", per_minute, now):
                raise HTTPException(429, "You have made many requests in a short time. Wait a minute and try again.")
            if uses_ai and not _allow("everyone", EVERYONE_PER_MINUTE, now):
                raise HTTPException(429, "Many people are using ShieldPay right now. Wait a minute and try again.")
    return check
