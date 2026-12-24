"""Agent 1: reads the message and screenshot, finds pressure tactics, matches known patterns."""
from __future__ import annotations

from ..gemini import GeminiError
from ..i18n import LANGUAGE_NAME, pick
from ..privacy import MARK_NOTE, datamark, drop_markers, mask_secrets
from ..rules import run_rules
from ..schemas import EvidenceCard, GeminiAnalysis, Verdict
from .context import ScanContext


class UnreadableInput(Exception):
    """There is nothing to analyse. The message is shown to the user."""


PROMPT = """Check this message for fraud aimed at people in India.
Look for: urgency, fear of arrest, secrecy, impersonation of agencies or banks, guaranteed returns, .apk files,
requests for OTP or PIN, upfront fees, easy-money tasks, and requests to use someone's bank account.
If there is a screenshot, copy all of its visible text into extracted_text first and analyse that too.
Report only tactics that are really present. For an ordinary message, return an empty red_flags list and a low score.
Write red_flags in {language}.

{note}

<untrusted>
Message: {message}
Phone, UPI ID, company or app: {entity}
</untrusted>"""


def run(ctx: ScanContext) -> str:
    if ctx.gemini:
        try:
            message, marker = datamark(mask_secrets(ctx.message) or "(none)")
            ctx.analysis = ctx.gemini.structured(
                PROMPT.format(language=LANGUAGE_NAME[ctx.language], message=message, note=MARK_NOTE.format(marker=marker),
                              entity=" ".join(ctx.entity.split()[:12]) or "(none)"),
                GeminiAnalysis, ctx.image)
            ctx.gemini_worked = True
        except GeminiError as exc:
            ctx.gemini_failed(exc, "The message was checked with the built-in rules instead.")

    extracted = drop_markers(ctx.analysis.extracted_text).strip() if ctx.analysis else ""
    ctx.text = "\n".join(part for part in (ctx.message, ctx.entity, extracted) if part)
    if ctx.image and not extracted:
        if not (ctx.message or ctx.entity):
            reason = ctx.notices[-1] if ctx.notices else (
                "No text could be read from this screenshot." if ctx.analysis
                else "Reading screenshots needs a Gemini API key in backend/.env.")
            raise UnreadableInput(f"{reason} Type or paste the message text and check again.")
        ctx.notice("The screenshot could not be read, so only the typed text was checked.")

    ctx.rules = run_rules(ctx.text)
    for hit in ctx.rules.hits:
        ctx.weights.append(hit.rule.weight)
        ctx.cards.append(EvidenceCard(
            agent="red_flag", signal="red" if hit.rule.weight >= 0.4 else "amber",
            title=pick(hit.rule.title, ctx.language), detail=f"“{hit.quote}”. {pick(hit.rule.detail, ctx.language)}",
            source="Built-in rules"))
    if ctx.analysis:
        for flag in ctx.analysis.red_flags[:5]:
            ctx.cards.append(EvidenceCard(
                agent="red_flag", signal="red" if flag.severity == "high" else "amber",
                title=flag.title[:120], detail=flag.detail[:400], source="Gemini analysis"))

    for record, similarity in ctx.db.similar(ctx.text):
        percent = round(similarity * 100)
        if record.verdict is Verdict.SAFE:
            # Scammers copy real alerts, so looking like one is never counted in favour.
            if not ctx.rules.hits:
                ctx.cards.append(EvidenceCard(
                    agent="red_flag", signal="info", title=f"Worded like: {record.title}",
                    detail=f"{percent}% similar to a genuine message pattern. Wording can be copied, so this does not lower the score.",
                    source="Local pattern dataset"))
            continue
        community = record.source == "community"
        # A user report is unverified, so it can hint at risk but not decide a verdict.
        ctx.weights.append(0.15 if community else min(0.6, similarity))
        ctx.cards.append(EvidenceCard(
            agent="red_flag", signal="amber" if community or similarity < 0.4 else "red",
            title=f"Matches a known pattern: {record.title}", detail=f"{percent}% similar. {record.summary}",
            source="Community report, unverified" if community else "Local pattern dataset"))

    found = sum(card.signal in ("red", "amber") for card in ctx.cards)
    return f"{found} warning sign{'s' if found != 1 else ''} found" if found else "No warning signs found"
