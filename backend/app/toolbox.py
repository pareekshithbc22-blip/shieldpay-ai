"""The tools an AI agent may use. All of them only read. None can pay, send, sign in or open a page."""
from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass, field

from google.genai import types

from .agents import link, osint
from .database import Database
from .payment import check_phone, check_upi
from .privacy import anonymise
from .registry import OFFICIAL
from .schemas import EvidenceCard, TraceStep

log = logging.getLogger("shieldpay.toolbox")
MAX_TOOL_CALLS = 8

HELP_CONTACTS = {
    "cybercrime helpline": "Call 1930 to report money lost to online fraud. Portal: cybercrime.gov.in",
    "sanchar saathi": "sancharsaathi.gov.in. Its Chakshu page takes reports of suspicious calls, SMS and WhatsApp messages",
    "sebi check": "siportal.sebi.gov.in/intermediary/sebi-check verifies the UPI ID or bank account of a registered broker or fund",
    "rbi sachet": "sachet.rbi.org.in takes complaints about illegal deposit schemes",
}


def _tool(name: str, description: str, argument: str, meaning: str) -> types.FunctionDeclaration:
    return types.FunctionDeclaration(name=name, description=description, parameters_json_schema={
        "type": "object",
        "properties": {
            argument: {"type": "string", "description": meaning},
            "reason": {"type": "string", "description": "Why this check is needed, in one short plain sentence shown to the user"},
        },
        "required": [argument, "reason"],
    })


DECLARATIONS = [
    _tool("check_link", "Inspect a web address without opening it: official or imitation, risky ending, domain age.", "url", "The full web address"),
    _tool("check_payment_id", "Inspect a UPI ID for impersonation and SEBI @valid rules.", "upi_id", "The UPI ID, like name@bank"),
    _tool("check_phone", "Say what type of number this is: 1600 bank series, 140 promotional, mobile or foreign.", "phone", "The phone number, with + if present"),
    _tool("search_scam_library", "Find known scam patterns that are worded alike.", "text", "A sentence or two describing the message or trick"),
    _tool("search_news", "Search recent Indian news headlines for scam reports.", "query", "A company, app or trick. Never include private names or numbers"),
    _tool("find_official_contact", "Get the official website of a bank, broker, agency or help service.", "organisation", "The organisation's name"),
]
ARGUMENTS = {d.name: next(iter(d.parameters_json_schema["properties"])) for d in DECLARATIONS}
LABELS = {
    "check_link": "Inspect link", "check_payment_id": "Check payment ID", "check_phone": "Check phone number",
    "search_scam_library": "Search scam library", "search_news": "Search news", "find_official_contact": "Find official contact",
}


@dataclass
class Toolbox:
    db: Database
    enable_news: bool = True
    investment: bool = False
    skip_domains: list[str] = field(default_factory=list)  # links an earlier agent already checked
    on_step: Callable[[TraceStep], None] = lambda step: None
    trace: list[TraceStep] = field(default_factory=list)
    cards: list[EvidenceCard] = field(default_factory=list)
    weights: list[float] = field(default_factory=list)
    _done: dict[tuple[str, str], dict] = field(default_factory=dict)

    def run(self, name: str, arguments: dict, chosen_by: str = "ai") -> dict:
        """Run one tool. Bad requests and failures come back as data, so the agent can carry on."""
        if name not in LABELS:
            return {"error": f"There is no tool called {name}."}
        value = str(arguments.get(ARGUMENTS[name]) or "").strip()[:500]
        if not value:
            return {"error": f"{ARGUMENTS[name]} is required."}
        key = (name, value.lower())
        if key in self._done:
            return {"note": "Already checked.", **self._done[key]}
        if len(self._done) >= MAX_TOOL_CALLS:
            return {"error": "The limit on checks was reached. Answer with what you have."}
        try:
            summary, output = getattr(self, f"_{name}")(value)
        except Exception:
            log.exception("Tool %s failed", name)
            summary, output = "This check failed", {"error": "The check failed."}
        self._done[key] = output
        step = TraceStep(tool=name, label=LABELS[name], target=value[:140], reason=str(arguments.get("reason") or "")[:240],
                         result=summary, chosen_by="ai" if chosen_by == "ai" else "plan")
        self.trace.append(step)
        self.on_step(step)
        return output

    def _collect(self, cards: list[EvidenceCard], weights: list[float]) -> dict:
        self.cards += [card.model_copy(update={"agent": "investigator"}) for card in cards]
        self.weights += weights
        return {"findings": [{"signal": c.signal, "title": c.title, "detail": c.detail} for c in cards]}

    def _check_link(self, value: str) -> tuple[str, dict]:
        urls = link.extract_urls(value) or link.extract_urls("http://" + value)
        report = link.inspect(urls[0]) if urls else None
        if not report:
            return "Not a readable web address", {"error": "Not a readable web address."}
        if report.domain in self.skip_domains:  # do not count the same link twice
            return f"{report.host} was already inspected", {"findings": [{"signal": c.signal, "title": c.title} for c in report.cards]}
        output = self._collect(report.cards, report.weights)
        return report.cards[0].title, output

    def _check_payment_id(self, value: str) -> tuple[str, dict]:
        cards, weights = check_upi(value, investment=self.investment)
        return cards[0].title, self._collect(cards, weights)

    def _check_phone(self, value: str) -> tuple[str, dict]:
        cards, weights = check_phone(value)
        return cards[0].title, self._collect(cards, weights)

    def _search_scam_library(self, value: str) -> tuple[str, dict]:
        matches = self.db.similar(value, limit=3, threshold=0.15)
        if not matches:
            return "No similar pattern", {"matches": []}
        # Agent 1 already scores similarity, so these inform the AI without adding weight.
        return f"Closest: {matches[0][0].title}", {"matches": [
            {"title": r.title, "verdict": r.verdict.value, "category": r.category.value, "summary": r.summary,
             "similarity_percent": round(score * 100), "verified": r.source == "seed"} for r, score in matches]}

    def _search_news(self, value: str) -> tuple[str, dict]:
        if not self.enable_news:
            return "News lookup is off", {"error": "News lookup is switched off."}
        headlines = osint.news(anonymise(value)[:120])
        if headlines is None:
            return "News service did not answer", {"error": "The news service did not answer."}
        if not headlines:
            return "No headlines found", {"headlines": [], "note": "No news does not mean it is genuine."}
        for item in headlines[:2]:
            self.cards.append(EvidenceCard(agent="investigator", signal="info", title=item.title,
                                           detail=f"{item.outlet}, {item.date}", source="Google News", url=item.url))
        return f"{len(headlines)} headlines read", {"headlines": [{"title": h.title, "outlet": h.outlet, "date": h.date} for h in headlines]}

    def _find_official_contact(self, value: str) -> tuple[str, dict]:
        wanted = value.lower()
        for name, text in HELP_CONTACTS.items():
            if name in wanted or wanted in name:
                return "Official contact found", {"contact": text}
        for name, domains in OFFICIAL.items():
            if name.lower() in wanted or (len(wanted) >= 3 and wanted in name.lower()):
                return f"{name}: {domains[0]}", {"organisation": name, "official_domains": list(domains),
                                                 "note": "Get phone numbers from this website only."}
        return "Not on the official list", {"note": "Not on our list. That does not mean it is fake. Check rbi.org.in or sebi.gov.in."}
