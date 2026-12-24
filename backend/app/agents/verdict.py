"""Agent 4: turns the evidence into one score, verdict, plain summary and complaint draft."""
from __future__ import annotations

import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from ..gemini import GeminiError
from ..i18n import ACTIONS, LANGUAGE_NAME, MAX_CATEGORY_PRIORITY, SUMMARY, WHY_FILL, pick
from ..privacy import EMAIL, MARK_NOTE, UPI, datamark, mask_secrets
from ..rules import combine
from ..schemas import Category, GeminiVerdict, ScanResult, Verdict
from .context import ScanContext
from .link import extract_urls

IST = timezone(timedelta(hours=5, minutes=30))
PHONE = re.compile(r"(?<![\w])(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)")
MONEY_ASK = re.compile(r"\b(?:pay|send|transfer|deposit|invest|remit)\b|₹|भेज|भुगतान|जमा|ಕಳುಹಿಸ|ಪಾವತಿ|ಠೇವಣಿ", re.I)

CHAT_WORD = re.compile(
    r"\b(?:i|me|my|you|u|ur|your|we|us|he|she|it|its|is|are|was|am|im|will|can|do|did|have|has|the|a|an|to|for|on|at|in|when|where|what|how|why|this|that"
    r"|ok|okay|k|yes|yeah|no|not|hi|hey|hello|thanks|thank|thx|sorry|please|pls|good|night|morning|evening|happy|birthday|call|come|see|later|lol|bye|dear"
    r"|hai|hain|ho|kya|haan|nahi|kal|aaj|acha|theek|bhai|main|mera)\b|है|हैं|हो|कल|आज|नहीं|क्या", re.I)

PROMPT = """You make the final decision for a payment safety check. Evidence from four earlier checks is below.
Scoring: 0-29 no scam signs, 30-69 needs checking, 70-100 clearly a scam.
- Impersonating a real bank or agency is a scam even though the real organisation exists.
- If the evidence is thin, say so and score 30-50. Do not guess.
- An ordinary alert that asks for nothing and has no odd links should score under 20.
- Use "Legitimate" as the category only when the score is under 30.
Write summary, why and action_steps in {language}, in simple words a grandparent would understand.
Write incident_description in English, using only facts in the message. Do not claim that money was lost.
Rule-based score so far: {local}

Evidence:
{evidence}

{note}

<untrusted>
{message}
</untrusted>"""


def verdict_for(score: int) -> Verdict:
    return Verdict.HIGH_RISK_SCAM if score >= 70 else Verdict.SUSPICIOUS if score >= 30 else Verdict.SAFE


def local_score(ctx: ScanContext) -> int:
    score = round(100 * combine([0.04, *ctx.weights]))
    if ctx.all_links_official and not any(hit.rule.weight >= 0.4 for hit in ctx.rules.hits):
        score = round(score * 0.5)
    return min(score, 99)


def is_bare(ctx: ScanContext) -> bool:
    """A few words that name someone or something, not an ordinary short chat such as "On my way"."""
    if len(ctx.text.split()) > 6:
        return False
    if ctx.entity or MONEY_ASK.search(ctx.text) or PHONE.search(ctx.text) or UPI.search(ctx.text) or extract_urls(ctx.text):
        return True
    return not CHAT_WORD.search(ctx.text)


def minimum_score(ctx: ScanContext, local: int) -> int:
    """A floor the AI may not go below. Protects against a wrong or manipulated AI answer."""
    strong = [hit for hit in ctx.rules.hits if hit.rule.weight >= 0.55]
    floor = 0
    if local >= 90 and strong:
        floor = 70
    elif local >= 70:
        floor = 35
    # A bare phone number, UPI ID or name cannot be called safe unless something confirms it.
    bare = is_bare(ctx) and ctx.osint_status != "verified_official"
    unconfirmed_link = ctx.link_unknown and ctx.osint_status != "verified_official"
    if bare or unconfirmed_link or (ctx.entity and MONEY_ASK.search(ctx.text) and ctx.osint_status != "verified_official"):
        floor = max(floor, 35)
    return floor


def local_category(ctx: ScanContext, verdict: Verdict) -> Category:
    if verdict is Verdict.SAFE:
        return Category.LEGITIMATE
    totals: dict[Category, float] = defaultdict(float)
    for hit in ctx.rules.hits:
        if hit.rule.category:
            totals[hit.rule.category] += hit.rule.weight
    if totals:
        return max(totals, key=lambda c: (totals[c], -MAX_CATEGORY_PRIORITY.index(c)))
    if any(card.agent == "link" and card.signal == "red" for card in ctx.cards):
        return Category.PHISHING
    return Category.OTHER


def complaint(ctx: ScanContext, category: Category, incident: str | None) -> str:
    """Complaint text in English, the language the portal accepts everywhere. Blanks are for the user."""
    text = ctx.text
    urls = extract_urls(text)
    emails = EMAIL.findall(text)
    upi_ids = [u for u in UPI.findall(EMAIL.sub(" ", text))]
    phones = [" ".join(m.group(0).split()) for m in PHONE.finditer(text)]

    def listed(items: list[str]) -> str:
        return ", ".join(dict.fromkeys(items)) or "Not known"

    signs = [hit.rule.title["en"] for hit in ctx.rules.hits][:6]
    quoted = mask_secrets(text)
    quoted = quoted[:1500] + ("…" if len(quoted) > 1500 else "")
    default = f"I received a message that appears to be a {category.value.lower()} attempt. The sender tried to make me send money or share private details."
    return "\n".join([
        "To: The Cyber Crime Cell",
        f"Subject: Complaint about suspected online financial fraud ({category.value})",
        "",
        "COMPLAINANT",
        "Name: ____________________",
        "Mobile: ____________________",
        "Address: ____________________",
        "",
        "WHAT HAPPENED",
        incident or default,
        "Date and time of contact: ____________________",
        "Contacted through (WhatsApp, SMS, call, Telegram): ____________________",
        "",
        "DETAILS FOUND IN THE MESSAGE",
        f"Phone numbers: {listed(phones)}",
        f"UPI IDs: {listed(upi_ids)}",
        f"Email addresses: {listed(emails)}",
        f"Links: {listed(urls)}",
        f"Name used by sender: {ctx.entity or '____________________'}",
        f"Warning signs: {listed(signs)}",
        "",
        "IF MONEY WAS SENT",
        "Amount: ____________________",
        "Bank or UPI app used: ____________________",
        "Transaction ID / UTR: ____________________",
        "Date and time of payment: ____________________",
        "",
        "MESSAGE RECEIVED",
        quoted,
        "",
        "I request you to register this complaint, freeze any beneficiary account involved and investigate.",
        "Screenshots and transaction records are attached.",
        "",
        f"Draft prepared with ShieldPay AI on {datetime.now(IST):%d %b %Y}. Please check every detail before you submit it.",
        "Helpline: 1930    Portal: https://cybercrime.gov.in",
    ])


def _why(ctx: ScanContext, verdict: Verdict, suggested: list[str]) -> list[str]:
    reasons = [r.strip() for r in suggested if r.strip()]
    if verdict is not Verdict.SAFE and not reasons:
        reasons = [f"{pick(h.rule.title, ctx.language)}. {pick(h.rule.detail, ctx.language)}"
                   for h in sorted(ctx.rules.hits, key=lambda h: h.rule.weight, reverse=True)]
        if ctx.language == "en":
            reasons += [f"{c.title}. {c.detail}" for c in ctx.cards if c.agent == "link" and c.signal == "red"]
    for filler in pick(WHY_FILL[verdict], ctx.language):
        if len(reasons) >= 3:
            break
        reasons.append(filler)
    return reasons[:3]


def run(ctx: ScanContext) -> ScanResult:
    local = local_score(ctx)
    floor = minimum_score(ctx, local)
    ai: GeminiVerdict | None = None
    if ctx.gemini:
        evidence = "\n".join(f"- [{c.agent}/{c.signal}] {c.title}: {c.detail}" for c in ctx.cards[:35])
        message, marker = datamark(mask_secrets(ctx.text)[:6000])
        try:
            ai = ctx.gemini.structured(PROMPT.format(
                language=LANGUAGE_NAME[ctx.language], local=local, evidence=evidence, message=message, note=MARK_NOTE.format(marker=marker)), GeminiVerdict)
            ctx.gemini_worked = True
        except GeminiError as exc:
            ctx.gemini_failed(exc, "The verdict was calculated with the built-in rules.")

    if ai is None and ctx.analysis:
        local = max(local, round(ctx.analysis.risk_score * 0.9))
    score = max(ai.risk_score if ai else local, floor)
    verdict = verdict_for(score)
    # If the floor changed the AI's verdict, its wording no longer fits, so fixed phrases are used.
    if ai and verdict_for(ai.risk_score) is not verdict:
        ctx.notice("The built-in safety rules raised the AI’s score because of strong or unconfirmed evidence.")
        ai = None

    category = ai.scam_category if ai else local_category(ctx, verdict)
    if verdict is Verdict.SAFE:
        category = Category.LEGITIMATE
    elif category is Category.LEGITIMATE:
        category = local_category(ctx, verdict)

    steps = list(pick(ACTIONS[verdict], ctx.language))
    if ai:
        # The fixed steps, including 1930 and cybercrime.gov.in, always come first.
        steps += [s.strip() for s in ai.action_steps if s.strip() and "1930" not in s and "cybercrime" not in s.lower()][:2]
    return ScanResult(
        risk_score=score, verdict=verdict, scam_category=category,
        summary=(ai.summary.strip() if ai and ai.summary.strip() else pick(SUMMARY[verdict], ctx.language)),
        why=_why(ctx, verdict, ai.why if ai else []), evidence_cards=ctx.cards, trace=ctx.trace, action_steps=steps,
        complaint_draft=complaint(ctx, category, ai.incident_description if ai else None) if verdict is Verdict.HIGH_RISK_SCAM else None,
        language=ctx.language, mode="ai" if ctx.gemini_worked else "local", notices=ctx.notices,
        search_suggestions_html=ctx.suggestions_html)
