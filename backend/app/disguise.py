"""Undoes letter tricks that hide scam words from filters, such as "0TP", "a r r e s t" or a Cyrillic "а".

Why: research/papers/01, 02 and 08. The idea of comparing look-alike letters comes from dnstwist and
confusable_homoglyphs (research/github). The code and the letter table here are our own.
"""
from __future__ import annotations

import re

# Cyrillic, Greek and Armenian letters that look the same as English ones on a phone screen.
LOOKALIKES = str.maketrans(
    "аеорсхуіјѕԁһӏкмтАВЕКМНОРСТУХІЈЅαορνικτυΑΒΕΖΗΙΚΜΝΟΡΤΥΧոս",
    "aeopcxyijsdhlkmtABEKMHOPCTYXIJSaopviktuABEZHIKMNOPTYXnu")
FOREIGN = re.compile(r"[\u0370-\u03ff\u0400-\u052f\u0530-\u058f]")
LATIN = re.compile(r"[A-Za-z]")
DIGIT_LETTERS = {"0": "o", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "!": "i", "|": "l"}
MIXED_WORD = re.compile(r"[A-Za-z0-9@$!|]*[A-Za-z][A-Za-z0-9@$!|]*")
SPACED = re.compile(r"(?<![A-Za-z0-9])(?:[A-Za-z0-9@$][ .\-_*]){2,}[A-Za-z0-9@$](?![A-Za-z0-9])")
INSIDE_WORD = re.compile(r"(?<=[A-Za-z0-9])[*_|~^](?=[A-Za-z0-9])")


def plain_letters(text: str) -> str:
    """Replace look-alike letters, unless the text really is in Russian, Greek or Armenian."""
    if not FOREIGN.search(text) or not LATIN.search(text):
        return text
    changed = text.translate(LOOKALIKES)
    return text if len(FOREIGN.findall(changed)) >= 3 else changed


def undisguise(text: str) -> list[str]:
    """Possible readings of the text with the tricks undone. Empty if nothing was hidden."""
    base = plain_letters(text)
    base = SPACED.sub(lambda m: re.sub(r"[ .\-_*]", "", m.group(0)), base)
    base = INSIDE_WORD.sub("", base)
    readings = []
    for one in ("i", "l"):  # "1" can stand for either letter
        table = str.maketrans({**DIGIT_LETTERS, "1": one})
        readings.append(MIXED_WORD.sub(lambda m: m.group(0).translate(table), base))
    return [reading for reading in dict.fromkeys([base, *readings]) if reading != text]
