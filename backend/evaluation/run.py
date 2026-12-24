"""Measures the built-in rules, without AI and without internet. Nothing here calls Gemini.

    .venv\\Scripts\\python -m evaluation.run
    .venv\\Scripts\\python -m evaluation.run --sms path\\to\\sms.tsv

--sms adds the public SMS Spam Collection (tab-separated: ham or spam, then the text). It is not
included here. Results for each disguise use the same random seed, so every run gives the same numbers.
"""
from __future__ import annotations

import argparse
import json
import random
import re
from pathlib import Path

from app.agents import link, red_flag, verdict
from app.agents.context import ScanContext
from app.schemas import Verdict

CYRILLIC = str.maketrans("aeopcxyi", "аеорсхуі")
DIGITS = str.maketrans("oieast", "013@57")
WORD = re.compile(r"[A-Za-z]{3,}")


class NoHistory:
    def similar(self, text: str) -> list:
        return []


def check(message: str) -> int:
    ctx = ScanContext(message=message, entity="", image=None, language="en", db=NoHistory(), gemini=None, enable_news=False)
    red_flag.run(ctx)
    for url in link.extract_urls(ctx.text)[:4]:
        if report := link.inspect(url, network=False):
            ctx.weights.extend(report.weights)
            ctx.all_links_official = report.official
            ctx.link_unknown = not report.official
    return max(verdict.local_score(ctx), verdict.minimum_score(ctx, verdict.local_score(ctx)))


def change_words(text: str, change, share: float, seed: int) -> str:
    """Disguise a share of the words, but leave links alone, because a changed link would not work."""
    chance = random.Random(seed)
    parts = re.split(r"(\S*(?:https?://|\.\w{2,}/|\w\.(?:xyz|top|vip|club|live|online|apk))\S*)", text)
    return "".join(part if i % 2 else WORD.sub(lambda m: change(m.group(0)) if chance.random() < share else m.group(0), part)
                   for i, part in enumerate(parts))


DISGUISES = {
    "look-alike letters": lambda w: w.translate(CYRILLIC),
    "digits for letters": lambda w: w.translate(DIGITS),
    "spaced letters": lambda w: " ".join(w),
    "symbols inside words": lambda w: w[:2] + "*" + w[2:],
    "invisible characters": lambda w: "\u200b".join(w),
}


def flagged(messages: list[str]) -> int:
    return sum(verdict.verdict_for(check(m)) is not Verdict.SAFE for m in messages)


def report(title: str, scam: list[str], genuine: list[str], missed: bool) -> None:
    print(f"\n{title:28}{'Scams caught':>16}{'False alarms':>16}")
    print(f"{'Plain messages':28}{flagged(scam):>11} / {len(scam)}{flagged(genuine):>11} / {len(genuine)}")
    for name, change in DISGUISES.items():
        for share in (0.3, 1.0):
            def disguise(items: list[str]) -> list[str]:
                return [change_words(m, change, share, seed) for seed, m in enumerate(items)]
            label = f"{name}, {share:.0%}"
            print(f"{label:28}{flagged(disguise(scam)):>11} / {len(scam)}{flagged(disguise(genuine)):>11} / {len(genuine)}")
    if missed:
        print("Scams missed:", *[m for m in scam if verdict.verdict_for(check(m)) is Verdict.SAFE], sep="\n- ")
        print("False alarms:", *[m for m in genuine if verdict.verdict_for(check(m)) is not Verdict.SAFE], sep="\n- ")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--sms", type=Path)
    parser.add_argument("--missed", action="store_true", help="also list the messages that were judged wrongly")
    options = parser.parse_args()
    for file, title in (("messages.json", "First set"), ("held_out.json", "Held-out set")):
        data = json.loads((Path(__file__).parent / file).read_text(encoding="utf-8"))
        report(title, data["scam"], data["genuine"], options.missed)
    if options.sms:
        rows = [line.split("\t", 1) for line in options.sms.read_text(encoding="utf-8").splitlines() if "\t" in line]
        for kind in ("ham", "spam"):
            texts = [text for label, text in rows if label == kind]
            hits = flagged(texts)
            print(f"SMS Spam Collection, {kind}: {hits} of {len(texts)} flagged ({hits / len(texts):.1%})")


if __name__ == "__main__":
    main()
