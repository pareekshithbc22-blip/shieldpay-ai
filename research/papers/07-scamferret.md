# ScamFerret: Detecting Scam Websites Autonomously with Large Language Models

| | |
| --- | --- |
| Authors | Hiroki Nakano, Takashi Koide, Daiki Chiba, 2025 (DIMVA) |
| Link | https://arxiv.org/abs/2502.10110 |
| What we read | Full text, through a reading tool |

## The question

Can an AI agent investigate a website by itself, choosing tools until it is sure?

## What they found

- The agent thinks, picks one of nine tools, reads the result and repeats, up to ten times.
- With GPT-4 it was right 97.2% of the time on four kinds of English scam sites.
- Some mistakes came from treating missing information as a good sign.

## Limits to keep in mind

It cost about 20 US cents and more than a minute for each site with GPT-4.

## What it changed in ShieldPay AI

- Our Investigator agent works in the same way, with six tools and a lower limit.
- It confirms one of our safety rules: “nothing found” never lowers the risk score.
