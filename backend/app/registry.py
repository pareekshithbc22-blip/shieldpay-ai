"""Official domains used to tell real sites from lookalikes. Extend this list freely."""
from __future__ import annotations

# These endings are only given to verified organisations.
RESTRICTED_SUFFIXES = {
    "gov.in": "Indian government", "nic.in": "Indian government",
    "bank.in": "banks approved through RBI’s registrar", "fin.in": "RBI-regulated finance companies",
}

OFFICIAL: dict[str, tuple[str, ...]] = {
    "SBI": ("sbi.co.in", "onlinesbi.sbi", "bank.sbi", "sbi.bank.in"),
    "HDFC": ("hdfcbank.com", "hdfc.bank.in", "hdfcsec.com", "hdfcfund.com", "hdfclife.com"),
    "ICICI": ("icicibank.com", "icici.bank.in", "icicidirect.com"),
    "Axis Bank": ("axisbank.com", "axis.bank.in"),
    "Kotak": ("kotak.com", "kotak.bank.in", "kotaksecurities.com"),
    "Canara Bank": ("canarabank.com", "canarabank.bank.in"),
    "Punjab National Bank": ("pnbindia.in", "pnb.bank.in"),
    "Bank of Baroda": ("bankofbaroda.in", "bankofbaroda.bank.in"),
    "RBI": ("rbi.org.in",),
    "SEBI": ("sebi.gov.in",),
    "NPCI": ("npci.org.in",),
    "NSE": ("nseindia.com",),
    "BSE": ("bseindia.com",),
    "Zerodha": ("zerodha.com",),
    "Groww": ("groww.in",),
    "Upstox": ("upstox.com",),
    "Angel One": ("angelone.in",),
    "Paytm": ("paytm.com",),
    "PhonePe": ("phonepe.com",),
    "Google": ("google.com", "google.co.in", "goo.gl"),
    "Amazon": ("amazon.in", "amazon.com"),
    "Flipkart": ("flipkart.com",),
    "LIC": ("licindia.in",),
    "India Post": ("indiapost.gov.in",),
    "BESCOM": ("bescom.co.in", "bescom.org"),
    "WhatsApp": ("whatsapp.com", "wa.me"),
    "Telegram": ("telegram.org", "t.me"),
}
# A word in a domain that suggests the brand. Short ones must match a whole word.
BRAND_WORDS: dict[str, str] = {
    "sbi": "SBI", "onlinesbi": "SBI", "yonosbi": "SBI", "hdfc": "HDFC", "hdfcbank": "HDFC", "icici": "ICICI",
    "icicibank": "ICICI", "axisbank": "Axis Bank", "kotak": "Kotak", "canarabank": "Canara Bank", "pnb": "Punjab National Bank",
    "bankofbaroda": "Bank of Baroda", "rbi": "RBI", "sebi": "SEBI", "npci": "NPCI", "nseindia": "NSE", "bseindia": "BSE",
    "zerodha": "Zerodha", "groww": "Groww", "upstox": "Upstox", "angelone": "Angel One", "paytm": "Paytm", "phonepe": "PhonePe",
    "amazon": "Amazon", "flipkart": "Flipkart", "licindia": "LIC", "indiapost": "India Post", "bescom": "BESCOM", "whatsapp": "WhatsApp",
}
# Anyone can post on these, so being "official" says nothing about the content.
USER_CONTENT = {"t.me", "wa.me", "whatsapp.com", "telegram.org", "google.com", "goo.gl"}

SHORTENERS = {
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy", "ow.ly", "shorturl.at", "tiny.cc", "rebrand.ly", "s.id", "v.gd",
}
SUSPICIOUS_TLDS = {
    "xyz", "top", "click", "buzz", "icu", "cyou", "vip", "work", "loan", "win", "bid", "cfd", "sbs", "rest", "quest", "monster",
    "tk", "ml", "ga", "cf", "gq", "shop", "live", "online", "site", "club", "fun", "lol", "zip", "mov", "bond", "today",
}
FREE_HOSTS = {
    "web.app", "firebaseapp.com", "netlify.app", "vercel.app", "pages.dev", "workers.dev", "github.io", "blogspot.com",
    "weebly.com", "wixsite.com", "glitch.me", "ngrok-free.app", "ngrok.io", "000webhostapp.com", "godaddysites.com",
}
SECOND_LEVEL = {
    "co.in", "org.in", "net.in", "gen.in", "firm.in", "ind.in", "ac.in", "edu.in", "res.in", "gov.in", "nic.in", "bank.in", "fin.in",
    "co.uk", "org.uk", "com.au", "co.nz", "com.sg", "com.my", "com.cn", "co.za", "com.br", "co.jp",
}
