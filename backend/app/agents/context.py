"""State passed from one agent to the next."""
from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass, field

from ..database import Database
from ..gemini import GeminiClient, GeminiError
from ..rules import RuleReport
from ..schemas import EvidenceCard, GeminiAnalysis, Language, TraceStep


@dataclass
class ScanContext:
    message: str
    entity: str
    image: bytes | None
    language: Language
    db: Database
    gemini: GeminiClient | None
    enable_news: bool = True
    max_steps: int = 4
    emit: Callable[[dict], None] = lambda event: None  # sends live progress to the browser
    trace: list[TraceStep] = field(default_factory=list)
    text: str = ""  # message, entity and screenshot text together
    rules: RuleReport = field(default_factory=RuleReport)
    analysis: GeminiAnalysis | None = None
    cards: list[EvidenceCard] = field(default_factory=list)
    weights: list[float] = field(default_factory=list)
    link_domains: list[str] = field(default_factory=list)
    all_links_official: bool = False
    link_unknown: bool = False  # a link is present and nothing vouches for it
    osint_status: str = "not_checked"
    suggestions_html: str | None = None
    notices: list[str] = field(default_factory=list)
    gemini_worked: bool = False

    def notice(self, text: str) -> None:
        if text not in self.notices:
            self.notices.append(text)

    def gemini_failed(self, error: GeminiError, effect: str) -> None:
        """Record a Gemini failure and stop calling it if the key itself is bad."""
        from ..gemini import GeminiKeyError

        self.notice(f"{error} {effect}")
        if isinstance(error, GeminiKeyError):
            self.gemini = None
