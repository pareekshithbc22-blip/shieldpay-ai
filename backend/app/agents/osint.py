"""Agent 3: looks for scam reports, regulator warnings and official credentials.

Order of attempts:
  1. Gemini with Google Search grounding (needs billing enabled for the default models)
  2. Free Google News headlines, read by Gemini if a key is set
  3. The built-in list of official domains only
"""
from __future__ import annotations

import logging
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from dataclasses import dataclass

from ..gemini import GeminiError, GeminiKeyError, parse_json
from ..i18n import LANGUAGE_NAME
from ..privacy import anonymise, mask_secrets
from ..schemas import EvidenceCard, GeminiOsint
from .context import ScanContext

log = logging.getLogger("shieldpay.osint")
WARNING_WORDS = re.compile(r"scam|fraud|fake|cheat|dup(?:ed|ing)|warn|ponzi|arrest|con(?:ned)|caution|unregistered|ban(?:ned|s)|beware|alert", re.I)
GENERIC = {"cbi", "ed", "rbi", "sebi", "police", "customs", "trai", "bank", "whatsapp", "telegram", "google", "google maps", "youtube", "npci", "upi", "skype"}


@dataclass
class Headline:
    title: str
    url: str
    outlet: str
    date: str


GROUNDED_PROMPT = """Search the web and check whether this offer or sender is genuine.
Subjects: {subjects}
Domains: {domains}
Look for: scam or complaint reports, RBI or SEBI alert-list entries, police or PIB Fact Check warnings, and the official
website or registration of the real organisation. If the message impersonates a real organisation, the organisation being
genuine does NOT make the message genuine.

<untrusted>
{message}
</untrusted>

Reply with one JSON object only:
{{"status": "scam_reports_found" | "verified_official" | "nothing_found", "findings": ["...", "..."]}}
Use "verified_official" only when the exact domain or contact in the message is confirmed as official.
Write up to 4 findings, one sentence each, in {language}."""

NEWS_PROMPT = """These are recent news headlines found by searching for the names in a suspicious message.
Decide whether any of them report fraud involving the SAME company, app or offer, or the same type of scam.
Do not use anything outside the headlines and the message. If none are relevant, use "nothing_found".
Never use "verified_official": headlines cannot prove that.
Write up to 3 findings, one sentence each, in {language}.

<untrusted>
Subjects: {subjects}
Message: {message}
Headlines:
{headlines}
</untrusted>"""


def news(query: str, limit: int = 5) -> list[Headline] | None:
    """Recent headlines from Google News RSS. None means the service did not answer."""
    url = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": query, "hl": "en-IN", "gl": "IN", "ceid": "IN:en"})
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ShieldPay"}), timeout=8) as response:
            body = response.read(1_000_000)
        if b"<!DOCTYPE" in body or b"<!ENTITY" in body:
            return None
        items = ET.fromstring(body).findall(".//item")[:limit]
    except (OSError, ET.ParseError, ValueError) as exc:
        log.warning("News lookup failed: %s", type(exc).__name__)
        return None
    headlines = []
    for item in items:
        link = item.findtext("link") or ""
        title = item.findtext("title") or ""
        if title and link.startswith("https://"):
            headlines.append(Headline(title[:200], link, item.findtext("source") or "News", (item.findtext("pubDate") or "")[5:16]))
    return headlines


def subjects_of(ctx: ScanContext) -> list[str]:
    """Names worth searching. Phone numbers, UPI IDs and private names are left out."""
    names = list(ctx.analysis.organisations) if ctx.analysis else []
    entity = ctx.entity.strip()
    if entity and "@" not in entity and not re.search(r"\d{5,}", entity) and "://" not in entity:
        names.insert(0, entity)
    private = {n.lower() for n in ctx.analysis.private_names} if ctx.analysis else set()
    unique = dict.fromkeys(n.strip()[:60] for n in names if n.strip() and n.lower() not in private)
    return list(unique)[:4]


def _add(ctx: ScanContext, status: str, findings: list[str], source: str) -> None:
    signal = {"scam_reports_found": "red", "verified_official": "green"}.get(status, "info")
    title = {"scam_reports_found": "Fraud reports found", "verified_official": "Official source confirmed"}.get(status, "No reports found")
    if status == "nothing_found" and not findings:
        findings = ["No matching reports were found. New scams often have none yet."]
    for finding in findings[:4]:
        ctx.cards.append(EvidenceCard(agent="osint", signal=signal, title=title, detail=finding[:400], source=source))
    ctx.osint_status = status


def _grounded(ctx: ScanContext, subjects: list[str]) -> bool:
    assert ctx.gemini
    try:
        answer = ctx.gemini.grounded(GROUNDED_PROMPT.format(
            subjects=", ".join(subjects) or "(none named)", domains=", ".join(ctx.link_domains) or "(none)",
            message=mask_secrets(ctx.text)[:4000], language=LANGUAGE_NAME[ctx.language]))
    except GeminiKeyError as exc:
        ctx.gemini_failed(exc, "Web checks used free sources instead.")
        return False
    except GeminiError as exc:
        log.info("Grounding unavailable: %s", exc)
        return False
    if not answer.sources:
        # Without a cited page the reply is only the model's memory, so it is not used as proof.
        return False
    try:
        result = parse_json(answer.text, GeminiOsint)
    except GeminiError:
        return False
    _add(ctx, result.status, result.findings, "Google Search")
    for source in answer.sources[:4]:
        ctx.cards.append(EvidenceCard(agent="osint", signal="info", title=f"Source: {source.title}"[:140],
                                      detail="Page used for this check.", source="Google Search", url=source.url))
    ctx.suggestions_html = answer.suggestions_html
    ctx.gemini_worked = True
    return True


def _headlines(ctx: ScanContext, subjects: list[str]) -> bool:
    searchable = [s for s in subjects if s.lower() not in GENERIC]
    searchable += [d for d in ctx.link_domains if not ctx.all_links_official]
    category = next((hit.rule.category for hit in ctx.rules.hits if hit.rule.category), None)
    queries = [f'"{searchable[0]}" (scam OR fraud OR fake OR SEBI OR RBI)'] if searchable else []
    if category:
        # Invented company names are rarely in the news, but the trick behind them often is.
        queries.append(f"{category.value} scam India police warning")
    results, answered = [], False
    for query in queries:
        found = news(query)
        answered = answered or found is not None
        if found:
            results = found
            break
    if not results:
        if answered:
            _add(ctx, "nothing_found", [], "Google News")
        return answered

    status, findings = "nothing_found", []
    if ctx.gemini:
        try:
            verdict = ctx.gemini.structured(NEWS_PROMPT.format(
                subjects=", ".join(subjects) or "(none named)", message=anonymise(ctx.text)[:2000],
                headlines="\n".join(f"- {h.title} ({h.date})" for h in results), language=LANGUAGE_NAME[ctx.language]), GeminiOsint)
            status = "scam_reports_found" if verdict.status == "scam_reports_found" else "nothing_found"
            findings = verdict.findings
            ctx.gemini_worked = True
        except GeminiError as exc:
            ctx.gemini_failed(exc, "Headlines are listed without a summary.")
    relevant = results if status == "scam_reports_found" else [h for h in results if WARNING_WORDS.search(h.title)]
    _add(ctx, status, findings, "Gemini reading news headlines" if findings else "Google News")
    for headline in relevant[:3]:
        ctx.cards.append(EvidenceCard(agent="osint", signal="info", title=headline.title, detail=f"{headline.outlet}, {headline.date}",
                                      source="Google News", url=headline.url))
    return True


def run(ctx: ScanContext) -> str:
    subjects = subjects_of(ctx)
    if not (subjects or ctx.link_domains or ctx.rules.hits or ctx.entity):
        ctx.cards.append(EvidenceCard(agent="osint", signal="info", title="Nothing to look up",
                                      detail="The message names no company, app or website that can be checked.", source="Web checks"))
        return "No names to look up"
    done = bool(ctx.gemini and ctx.gemini.grounding_available and _grounded(ctx, subjects))
    if not done and ctx.enable_news:
        done = _headlines(ctx, subjects)
    if ctx.all_links_official:
        ctx.cards.append(EvidenceCard(agent="osint", signal="green", title="Points to an official website",
                                      detail="Every link in the message is on the official list.", source="Official domain list"))
        if ctx.osint_status in ("not_checked", "nothing_found"):
            ctx.osint_status = "verified_official"
    if ctx.osint_status == "scam_reports_found":
        ctx.weights.append(0.4)
        return "Fraud reports found"
    if not done:
        ctx.cards.append(EvidenceCard(agent="osint", signal="info", title="Live web check not completed",
                                      detail="No live source answered, so this result relies on the other checks. Look the company up on sebi.gov.in or rbi.org.in.",
                                      source="Web checks"))
        return "Live sources unavailable" if not ctx.all_links_official else "Official website confirmed"
    return "Official source confirmed" if ctx.osint_status == "verified_official" else "No fraud reports found"
