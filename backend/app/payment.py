"""Checks UPI IDs, UPI QR contents and phone numbers. Works offline.

Nothing here can prove that a payee is honest, so no check ever returns "safe".
"""
from __future__ import annotations

import re
from urllib.parse import parse_qs, urlsplit

from .agents.link import extract_urls, inspect
from .rules import run_rules
from .schemas import AgentId, EvidenceCard, PaymentOut, Signal

UPI_ID = re.compile(r"(?<![\w.+-])([\w.-]{2,60})@([a-zA-Z][a-zA-Z0-9]{1,30})(?![\w.-]*\.[a-zA-Z]|\w)")
PHONE = re.compile(r"(?<![\w+])(\+?\d[\d\s-]{8,15}\d)(?!\w)")
# Endings used by common UPI apps and banks. An ending missing from this list is not proof of fraud.
KNOWN_HANDLES = {
    "ybl", "ibl", "axl", "upi", "paytm", "ptyes", "ptaxis", "pthdfc", "ptsbi", "okaxis", "okhdfcbank", "okicici", "oksbi", "apl", "yapl",
    "rapl", "waaxis", "wahdfcbank", "waicici", "wasbi", "sbi", "hdfcbank", "icici", "axisbank", "kotak", "cnrb", "barodampay", "pnb",
    "unionbank", "boi", "indianbank", "idfcbank", "indus", "yesbank", "federal", "slice", "naviaxis", "axisb", "jupiteraxis", "freecharge",
}
OFFICIAL_WORDS = {
    "cbi", "rbi", "sebi", "police", "customs", "narcotics", "trai", "court", "incometax", "itdept", "govt", "government", "enforcement",
    "cybercell", "cybercrime", "npci", "uidai", "refund", "kyc", "verification", "verify", "lottery", "kbc", "customercare", "helpdesk", "support",
}


def _card(agent: AgentId, signal: Signal, title: str, detail: str, source: str = "Payment ID rules") -> EvidenceCard:
    return EvidenceCard(agent=agent, signal=signal, title=title, detail=detail, source=source)


def find_upi_ids(text: str) -> list[str]:
    return list(dict.fromkeys(match.group(0) for match in UPI_ID.finditer(text)))


def check_upi(upi_id: str, *, investment: bool = False, agent: AgentId = "investigator") -> tuple[list[EvidenceCard], list[float]]:
    match = UPI_ID.fullmatch(upi_id.strip())
    if not match:
        return [_card(agent, "amber", "Not a valid UPI ID", "A UPI ID looks like name@bank. Ask for the correct one.")], [0.15]
    name, handle = match.group(1).lower(), match.group(2).lower()
    words = set(re.split(r"[._\-\d]+", name))
    cards, weights = [], []
    validated = handle.startswith("valid")
    if hits := sorted(words & OFFICIAL_WORDS):
        cards.append(_card(agent, "red", f"Official-sounding UPI ID: {upi_id}",
                           f"Anyone can put “{hits[0]}” in a UPI ID. Government agencies do not collect money through one sent in a message."))
        weights.append(0.5)
    if validated:
        cards.append(_card(agent, "info", "Uses SEBI’s @valid ending",
                           "Registered brokers and mutual funds use this ending. Confirm the full ID with SEBI Check before you invest.",
                           "SEBI @valid rule"))
    elif investment:
        cards.append(_card(agent, "amber", "Investment money, but not an @valid UPI ID",
                           "Since October 2025, SEBI-registered brokers and mutual funds collect UPI payments on IDs with an @valid ending. This one is different.",
                           "SEBI @valid rule"))
        weights.append(0.35)
    if handle not in KNOWN_HANDLES and not validated:
        cards.append(_card(agent, "info", f"Unfamiliar ending: @{handle}", "It is not on our list of common UPI endings. New ones appear often, so this alone means little."))
    if not cards:
        cards.append(_card(agent, "info", f"UPI ID format is normal: {upi_id}",
                           "This does not show who owns it. Compare the name in your UPI app with the person you mean to pay."))
    return cards, weights


def check_phone(phone: str, agent: AgentId = "investigator") -> tuple[list[EvidenceCard], list[float]]:
    digits = re.sub(r"\D", "", phone)
    foreign = phone.strip().startswith("+") and not digits.startswith("91") or phone.strip().startswith("00")
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    source = "TRAI number series"
    if foreign:
        return [_card(agent, "amber", "International number", "Indian police, courts and banks do not call you from foreign numbers.", source)], [0.3]
    if digits.startswith(("1600", "1601")) and len(digits) == 10:
        return [_card(agent, "info", "1600 series number", "Reserved for service calls from banks, financial firms and government. Still never share an OTP or PIN.", source)], []
    if digits.startswith("140") and len(digits) == 10:
        return [_card(agent, "info", "140 series number", "Used for promotional calls. A bank should not ask about your account from this series.", source)], []
    if len(digits) == 10 and digits[0] in "6789":
        return [_card(agent, "info", "Ordinary mobile number", "Banks must use the 1600 series for service calls, so do not trust a “bank officer” calling from a mobile number.", source)], []
    return [_card(agent, "info", "Number type not recognised", "Look the number up on the organisation’s official website before you call back.", source)], []


def check_payload(payload: str) -> PaymentOut:
    """Check whatever a QR code holds, or a UPI ID or link typed by hand."""
    payload = payload.strip()
    cards: list[EvidenceCard] = []
    upi_id = payee = amount = note = None
    kind = "text"
    if payload.lower().startswith("upi:"):
        kind = "upi"
        values = {key.lower(): value[0].strip() for key, value in parse_qs(urlsplit(payload).query).items()}
        upi_id, payee, amount, note = values.get("pa"), values.get("pn"), values.get("am"), values.get("tn")
        cards.append(_card("link", "amber", "Scanning this QR sends money out",
                           "You never scan a QR code or enter a UPI PIN to receive money. If someone told you that, it is a scam.", "UPI rules"))
        if not upi_id:
            cards.append(_card("link", "amber", "No payee in this QR", "The code does not say who gets the money. Do not pay with it.", "UPI rules"))
        if "mandate" in payload.lower().split("?")[0]:
            cards.append(_card("link", "red", "This sets up automatic payments", "It is a mandate, so money can leave your account again without asking.", "UPI rules"))
    elif UPI_ID.fullmatch(payload):
        kind, upi_id = "upi", payload
    hits = run_rules(" ".join(filter(None, (payee, note))) if kind == "upi" else payload).hits
    if upi_id:
        words = set(re.split(r"\W+", (payee or "").lower()))
        cards += check_upi(upi_id, agent="link")[0]
        if claimed := sorted(words & OFFICIAL_WORDS):
            cards.append(_card("link", "red", f"Payee name claims to be official: {payee}", f"The word “{claimed[0]}” in a payee name proves nothing."))
    elif urls := extract_urls(payload):
        kind = "link"
        if report := inspect(urls[0]):
            cards += report.cards
    elif kind == "text" and not hits:
        cards.append(_card("link", "info", "No payment details found", "This is plain text, not a UPI code or link."))
    cards += [_card("red_flag", "red" if hit.rule.weight >= 0.4 else "amber", hit.rule.title["en"], hit.rule.detail["en"], "Built-in rules") for hit in hits]
    signals = {card.signal for card in cards}
    # A normal UPI QR always carries the "sends money out" reminder, which is not a sign of fraud.
    warnings = [c for c in cards if c.signal == "amber" and c.title != "Scanning this QR sends money out"]
    level = "danger" if "red" in signals else "caution" if warnings else "unconfirmed"
    return PaymentOut(kind=kind, level=level, upi_id=upi_id, payee_name=payee, amount=amount, note=note, cards=cards)
