"""Agent 2: inspects links without ever opening the page behind them.

Only domain records (DNS, RDAP, WHOIS) are looked up. For known shorteners, one HEAD request is
sent to the shortener itself to learn the destination, and the redirect is not followed.
"""
from __future__ import annotations

import ipaddress
import json
import re
import socket
import unicodedata
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeout
from dataclasses import dataclass, field
from datetime import datetime, timezone
from urllib.parse import urlsplit

from ..disguise import LOOKALIKES
from ..registry import (BRAND_WORDS, FREE_HOSTS, OFFICIAL, RESTRICTED_SUFFIXES, SECOND_LEVEL, SHORTENERS,
                        SUSPICIOUS_TLDS, USER_CONTENT)
from ..rules import normalise
from ..schemas import EvidenceCard, Signal
from .context import ScanContext

MAX_LINKS = 4
LOOKUP_TIMEOUT = 6
TLDS = SUSPICIOUS_TLDS | {
    "com", "in", "org", "net", "info", "biz", "co", "io", "app", "dev", "ai", "me", "sbi", "bank", "store", "tech", "pro", "cc",
    "link", "page", "finance", "money", "trade", "trading", "support", "help", "world", "life", "ly", "gd", "id", "us", "uk", "ru", "cn",
}
FULL_URL = re.compile(r"\bh(?:tt|xx)ps?://[^\s<>\"'“”]+", re.I)
BARE_URL = re.compile(r"(?<![@\w./-])((?:[a-z0-9\u00a1-\uffff-]+\.)+(?:" + "|".join(sorted(TLDS, key=len, reverse=True)) + r"))(?![\w@-]|\.[a-z])(?:[/?][^\s<>\"'“”]*)?", re.I)
LOOKALIKE_DIGITS = str.maketrans({"0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "7": "t"})
_pool = ThreadPoolExecutor(max_workers=8, thread_name_prefix="lookup")


@dataclass
class LinkReport:
    url: str
    host: str
    domain: str
    cards: list[EvidenceCard] = field(default_factory=list)
    weights: list[float] = field(default_factory=list)
    official: bool = False

    def add(self, signal: Signal, weight: float, title: str, detail: str, source: str = "Link rules") -> None:
        self.cards.append(EvidenceCard(agent="link", signal=signal, title=title, detail=detail, source=source))
        if weight:
            self.weights.append(weight)


def extract_urls(text: str) -> list[str]:
    text = normalise(text).replace("[.]", ".").replace("(.)", ".").replace("[:]", ":")
    found = [re.sub(r"^hxxp", "http", match.group(0), flags=re.I) for match in FULL_URL.finditer(text)]
    remainder = FULL_URL.sub(" ", text)
    found += ["http://" + match.group(0) for match in BARE_URL.finditer(remainder)]
    return list(dict.fromkeys(url.rstrip(".,;:!?)]}'") for url in found))


def registrable(host: str) -> str:
    """The part of a host name that someone registered: login.sbi.co.in gives sbi.co.in."""
    labels = host.split(".")
    for suffix_size in (3, 2):
        suffix = ".".join(labels[-suffix_size:])
        if len(labels) > suffix_size and (suffix in SECOND_LEVEL or suffix in FREE_HOSTS):
            return ".".join(labels[-suffix_size - 1:])
    return ".".join(labels[-2:])


def edit_distance(a: str, b: str) -> int:
    previous = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        current = [i]
        for j, y in enumerate(b, 1):
            current.append(min(previous[j] + 1, current[-1] + 1, previous[j - 1] + (x != y)))
        previous = current
    return previous[-1]


def is_slip(word: str, brand: str) -> bool:
    """Two neighbouring letters swapped (pyatm) or one letter doubled (payttm), the way dnstwist builds copies."""
    if len(word) == len(brand):
        return any(word == brand[:i] + brand[i + 1] + brand[i] + brand[i + 2:] for i in range(len(brand) - 1) if brand[i] != brand[i + 1])
    return len(word) == len(brand) + 1 and any(word == brand[:i] + brand[i] + brand[i:] for i in range(len(brand)))


def official_owner(host: str) -> str | None:
    for owner, domains in OFFICIAL.items():
        if any(host == d or host.endswith("." + d) for d in domains):
            return owner
    for suffix, meaning in RESTRICTED_SUFFIXES.items():
        if host.endswith("." + suffix):
            return meaning
    return None


def imitated_brand(host: str) -> str | None:
    """Name of the brand a non-official host seems to copy, if any."""
    plain = "".join(c for c in unicodedata.normalize("NFKD", host.translate(LOOKALIKES)) if not unicodedata.combining(c))
    for candidate in (plain, plain.translate(LOOKALIKE_DIGITS).replace("rn", "m").replace("vv", "w")):
        words = [w for w in re.split(r"[.\-_]", candidate) if w]
        for brand_word, brand in BRAND_WORDS.items():
            for word in words:
                if word == brand_word:
                    return brand
                if len(brand_word) >= 6 and (brand_word in word or edit_distance(word, brand_word) == 1):
                    return brand
                if len(brand_word) >= 5 and is_slip(word, brand_word):
                    return brand
                if len(brand_word) >= 4 and word.startswith(brand_word) and len(word) > len(brand_word) + 2 and brand_word not in {"sebi"}:
                    return brand
    return None


def expand_short_link(url: str) -> str | None:
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None

    request = urllib.request.Request(url, method="HEAD", headers={"User-Agent": "Mozilla/5.0 ShieldPay"})
    try:
        urllib.request.build_opener(NoRedirect).open(request, timeout=LOOKUP_TIMEOUT).close()
    except urllib.error.HTTPError as exc:
        location = exc.headers.get("Location") if exc.code in (301, 302, 303, 307, 308) else None
        return location if location and location.lower().startswith(("http://", "https://")) else None
    except (OSError, ValueError):
        return None
    return None


def resolves(host: str) -> bool | None:
    """True or False if DNS gives a clear answer, None if the lookup itself failed."""
    try:
        socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
        return True
    except socket.gaierror as exc:
        if exc.errno in {socket.EAI_NONAME, getattr(socket, "EAI_NODATA", socket.EAI_NONAME)}:
            return False
        return None
    except (OSError, UnicodeError):
        return None


def _parse_date(value: str) -> datetime | None:
    value = value.strip()
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)
    except ValueError:
        pass
    for pattern, length in (("%Y-%m-%d", 10), ("%d-%b-%Y", 11), ("%Y.%m.%d", 10), ("%d.%m.%Y", 10)):
        try:
            return datetime.strptime(value[:length], pattern).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def rdap_created(domain: str) -> datetime | None:
    request = urllib.request.Request(f"https://rdap.org/domain/{domain}", headers={"Accept": "application/rdap+json"})
    try:
        with urllib.request.urlopen(request, timeout=LOOKUP_TIMEOUT) as response:
            data = json.loads(response.read(500_000))
        for event in data.get("events", []):
            if event.get("eventAction") == "registration":
                return _parse_date(str(event.get("eventDate", "")))
    except (OSError, ValueError, AttributeError):
        return None
    return None


def _whois(server: str, query: str) -> str:
    with socket.create_connection((server, 43), timeout=LOOKUP_TIMEOUT) as connection:
        connection.settimeout(LOOKUP_TIMEOUT)
        connection.sendall(f"{query}\r\n".encode("ascii"))
        data = b""
        while len(data) < 100_000 and (chunk := connection.recv(4096)):
            data += chunk
    return data.decode("utf-8", "replace")


def whois_created(domain: str) -> datetime | None:
    try:
        referral = re.search(r"^(?:refer|whois):\s*([\w.-]+)", _whois("whois.iana.org", domain.rsplit(".", 1)[-1]), re.I | re.M)
        if not referral:
            return None
        created = re.search(r"^\s*(?:creation date|created(?: on)?|registered(?: on)?|registration time)\s*:\s*(\S+)",
                            _whois(referral.group(1), domain), re.I | re.M)
        return _parse_date(created.group(1)) if created else None
    except (OSError, UnicodeError):
        return None


def domain_created(domain: str) -> tuple[datetime, str] | None:
    if created := rdap_created(domain):
        return created, "RDAP domain record"
    if created := whois_created(domain):
        return created, "WHOIS record"
    return None


def inspect(url: str, *, network: bool = True) -> LinkReport | None:
    try:
        parts = urlsplit(url)
        host = (parts.hostname or "").rstrip(".").lower()
    except ValueError:
        return None
    if not host:
        return None

    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        address = None
    if address:
        report = LinkReport(url, host, host)
        report.add("red", 0.5, f"Link uses a bare number: {host}", "Genuine banks and companies use a domain name, not an IP address.")
        return report

    try:
        ascii_host = host.encode("idna").decode("ascii")
    except UnicodeError:
        ascii_host = host
    report = LinkReport(url, host, registrable(ascii_host))
    display = report.domain
    if display in SHORTENERS or ascii_host in SHORTENERS:
        target = expand_short_link(url) if network else None
        if target and (inner := inspect(target, network=network)):
            inner.add("amber", 0.15, f"Hidden behind a short link ({ascii_host})", f"It really leads to {inner.host}.", "Short-link lookup")
            return inner
        report.add("amber", 0.35, f"Short link hides its destination: {ascii_host}", "The real address could not be seen. Ask for the full link.")
        return report

    owner = official_owner(ascii_host)
    if "@" in parts.netloc:
        report.add("red", 0.55, "Disguised web address", f"The text before “@” is a decoy. The link really goes to {host}.")
        owner = None
    if re.search(r"\.apk(?:$|[?#])", parts.path + ("?" + parts.query if parts.query else ""), re.I):
        report.add("red", 0.5, "Link downloads an Android app file", "Install apps only from the Play Store or App Store.")
        owner = None
    if owner:
        if report.domain in USER_CONTENT or ascii_host in USER_CONTENT:
            report.add("amber", 0.15, f"Chat or shared link: {host}", "The website is genuine, but anyone can create a group or page there.")
        else:
            report.official = True
            detail = (f"This ending is reserved for {owner}." if any(ascii_host.endswith("." + s) for s in RESTRICTED_SUFFIXES)
                      else f"It belongs to {owner}.")
            report.add("green", 0, f"Official domain: {host}", detail, "Official domain list")
        return report

    if ascii_host != host or "xn--" in ascii_host:
        report.add("red", 0.45, "Look-alike letters in the address", f"It uses non-English characters. The real name is {ascii_host}.")
    if brand := imitated_brand(host):
        report.add("red", 0.7, f"Imitates {brand}: {host}", f"The official site is {OFFICIAL[brand][0]}.", "Official domain list")
    if any(report.domain.endswith("." + suffix) for suffix in FREE_HOSTS):
        report.add("amber", 0.3, f"Free hosting: {display}", "Anyone can publish here in minutes. Financial firms use their own domain.")
    elif ascii_host.rsplit(".", 1)[-1] in SUSPICIOUS_TLDS:
        report.add("amber", 0.3, f"Risky ending “.{ascii_host.rsplit('.', 1)[-1]}”", "This ending is cheap to register and common in scam campaigns.")
    if ascii_host.count("-") >= 3 or ascii_host.count(".") >= 4:
        report.add("amber", 0.15, "Unusually long or hyphenated address", host)

    if network:
        _network_checks(report, ascii_host)
    if not report.cards:
        report.add("info", 0, f"Not on the official list: {host}", "Nothing wrong was found, but nothing confirms who runs it either.")
    return report


def _network_checks(report: LinkReport, ascii_host: str) -> None:
    dns = _pool.submit(resolves, ascii_host)
    age = _pool.submit(domain_created, report.domain)
    try:
        if dns.result(timeout=LOOKUP_TIMEOUT) is False:
            report.add("amber", 0.15, "Website is not online", f"{report.host} has no working address. Scam sites are often taken down and moved.", "DNS lookup")
    except FutureTimeout:
        dns.cancel()
    try:
        record = age.result(timeout=LOOKUP_TIMEOUT * 3)
    except FutureTimeout:
        age.cancel()
        record = None
    if not record:
        report.add("info", 0, f"Age of {report.domain} is unknown", "The domain record could not be read in time.", "RDAP and WHOIS")
        return
    created, source = record
    days = max(0, (datetime.now(timezone.utc) - created).days)
    when = f"Registered on {created:%d %b %Y}, {days} days ago."
    if days < 30:
        report.add("red", 0.55, f"Brand-new domain: {report.domain}", f"{when} Most scam sites are only days old.", source)
    elif days < 180:
        report.add("amber", 0.3, f"Recently created domain: {report.domain}", when, source)
    else:
        report.add("info", 0, f"Established domain: {report.domain}", f"{when} Age alone does not prove it is honest.", source)


def run(ctx: ScanContext) -> str:
    urls = extract_urls(ctx.text)
    if not urls:
        ctx.cards.append(EvidenceCard(agent="link", signal="info", title="No links to check", detail="The message contains no web address.", source="Link rules"))
        return "No links in the message"
    # One bad link must never stop the scan, so each is handled on its own.
    with ThreadPoolExecutor(max_workers=MAX_LINKS) as pool:
        futures = [pool.submit(inspect, url) for url in urls[:MAX_LINKS]]
    reports: list[LinkReport] = []
    for url, future in zip(urls, futures):
        error = future.exception()
        report = None if error else future.result()
        if report:
            reports.append(report)
        else:
            ctx.link_unknown = True
            ctx.cards.append(EvidenceCard(agent="link", signal="amber", title="Link could not be read", detail=url[:120], source="Link rules"))
    if len(urls) > MAX_LINKS:
        ctx.notice(f"The message has {len(urls)} links. Only the first {MAX_LINKS} were checked.")
        ctx.link_unknown = True
    # Several links on one domain should not count twice, so the worst link decides.
    for report in reports:
        ctx.cards.extend(report.cards)
        if report.domain not in ctx.link_domains:
            ctx.link_domains.append(report.domain)
    if reports:
        ctx.weights.extend(max((report.weights for report in reports), key=lambda w: sum(w)))
    ctx.all_links_official = bool(reports) and all(r.official for r in reports) and not ctx.link_unknown
    ctx.link_unknown = not ctx.all_links_official
    risky = sum(bool(r.weights) for r in reports)
    return f"{len(reports)} link{'s' if len(reports) != 1 else ''} checked, {risky} suspicious"
