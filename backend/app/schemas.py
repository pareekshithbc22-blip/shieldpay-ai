"""Data contracts shared by the agents, the API and the database."""
from __future__ import annotations

from enum import Enum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class Verdict(str, Enum):
    SAFE = "SAFE"
    SUSPICIOUS = "SUSPICIOUS"
    HIGH_RISK_SCAM = "HIGH_RISK_SCAM"


class Category(str, Enum):
    DIGITAL_ARREST = "Digital Arrest"
    FAKE_INVESTMENT = "Fake Investment"
    PONZI = "Ponzi Scheme"
    MONEY_MULE = "Money Mule Trap"
    TASK_JOB = "Task / Job Scam"
    PHISHING = "Phishing"
    MALICIOUS_APP = "Malicious App"
    UPI_FRAUD = "UPI / Payment Fraud"
    LOTTERY = "Lottery / Prize Scam"
    IMPERSONATION = "Impersonation"
    OTHER = "Other"
    LEGITIMATE = "Legitimate"


Language = Literal["en", "hi", "bn", "te", "mr", "ta", "gu", "ur", "kn", "or", "ml", "pa", "as"]
AgentId = Literal["red_flag", "link", "osint", "investigator", "verdict"]
Signal = Literal["red", "amber", "green", "info"]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


class EvidenceCard(Strict):
    agent: AgentId
    signal: Signal
    title: str
    detail: str
    source: str
    url: str | None = None


class TraceStep(Strict):
    """One tool call made by an agent, shown to the user."""
    tool: str
    label: str
    target: str
    reason: str
    result: str
    chosen_by: Literal["ai", "plan"]


class ScanResult(Strict):
    risk_score: int = Field(ge=0, le=100)
    verdict: Verdict
    scam_category: Category
    summary: str
    why: list[str] = Field(max_length=3)
    evidence_cards: list[EvidenceCard]
    trace: list[TraceStep] = []
    action_steps: list[str]
    complaint_draft: str | None
    language: Language
    mode: Literal["ai", "local"]
    notices: list[str]
    search_suggestions_html: str | None = None
    record_id: int | None = None


class ReportIn(Strict):
    title: str = Field(min_length=5, max_length=120)
    message: str = Field(min_length=20, max_length=4000)
    category: Category
    indicator: str = Field(default="", max_length=200)

    @field_validator("title", "message", "indicator")
    @classmethod
    def strip(cls, value: str) -> str:
        return value.strip()

    @field_validator("category")
    @classmethod
    def must_be_scam(cls, value: Category) -> Category:
        if value is Category.LEGITIMATE:
            raise ValueError("Choose a scam category.")
        return value


class ChatMessage(Strict):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=4000)


class ChatIn(Strict):
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)
    language: Language = "en"

    @field_validator("messages")
    @classmethod
    def ends_with_user(cls, value: list[ChatMessage]) -> list[ChatMessage]:
        if value[-1].role != "user":
            raise ValueError("The last message must be a question.")
        return value


class PaymentIn(Strict):
    payload: str = Field(min_length=3, max_length=2000)


class PaymentOut(Strict):
    kind: Literal["upi", "link", "text"]
    level: Literal["danger", "caution", "unconfirmed"]
    upi_id: str | None = None
    payee_name: str | None = None
    amount: str | None = None
    note: str | None = None
    cards: list[EvidenceCard]


class RecordOut(Strict):
    id: int
    source: Literal["seed", "scan", "community"]
    title: str
    message: str
    category: Category
    verdict: Verdict
    risk_score: int
    summary: str
    indicators: list[str]
    times_seen: int
    created_at: str


class RecordPage(Strict):
    items: list[RecordOut]
    total: int
    page: int
    pages: int


class CategoryCount(Strict):
    category: Category
    count: int


class DayCount(Strict):
    day: str
    total: int
    high_risk: int


class TranslateIn(Strict):
    language: Language
    texts: list[Annotated[str, Field(min_length=1, max_length=900)]] = Field(min_length=1, max_length=40)


class GeminiTranslation(BaseModel):
    items: list[str] = Field(description="The translations, in the same order and number as the input")


class Stats(Strict):
    total_scans: int
    scams_blocked: int
    top_threat: Category | None
    dataset_size: int
    community_reports: int
    by_category: list[CategoryCount]
    by_verdict: dict[Verdict, int]
    last_days: list[DayCount]


# ---- What Gemini is asked to return ----

class GeminiFlag(BaseModel):
    title: str = Field(description="Short name of the tactic, in the requested language")
    detail: str = Field(description="One sentence quoting or describing where it appears")
    severity: Literal["low", "medium", "high"]


class GeminiAnalysis(BaseModel):
    extracted_text: str = Field(description="All text visible in the screenshot, verbatim. Empty if there is no image.")
    red_flags: list[GeminiFlag]
    organisations: list[str] = Field(description="Company, app, bank or agency names the message claims or mentions")
    private_names: list[str] = Field(description="Names of private individuals in the input, to be removed before storage")
    risk_score: int = Field(ge=0, le=100)


class GeminiOsint(BaseModel):
    status: Literal["scam_reports_found", "verified_official", "nothing_found"]
    findings: list[str] = Field(description="Up to 4 short findings, each one sentence, in the requested language")


class GeminiVerdict(BaseModel):
    risk_score: int = Field(ge=0, le=100)
    scam_category: Category
    summary: str = Field(description="2-3 plain sentences in the requested language")
    why: list[str] = Field(description="Exactly 3 short reasons in the requested language")
    action_steps: list[str] = Field(description="Up to 3 steps specific to this case, in the requested language")
    incident_description: str = Field(description="Factual English description for a police complaint, 3-5 sentences")
