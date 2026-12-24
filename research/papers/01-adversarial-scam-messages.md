# Exposing LLM Vulnerabilities: Adversarial Scam Detection and Performance

| | |
| --- | --- |
| Authors | Chen-Wei Chang and others, 2024 |
| Link | https://arxiv.org/abs/2412.00621 |
| What we read | Full text, through a reading tool |

## The question

Do AI models still recognise a scam after someone rewrites it to look harmless?

## What they found

- The team tested three models on about 1,200 messages, 126 of them rewritten scams.
- GPT-3.5 Turbo scored 0.87 on ordinary scams and 0.79 on rewritten ones, when both were given a few examples.
- Showing the model rewritten examples brought it back up to 0.83.

## Limits to keep in mind

The rewritten set is small, the models are older, and some numbers in two of its tables do not agree with each other.

## What it changed in ShieldPay AI

- We stopped assuming that the AI alone is enough. The built-in rules now undo common letter tricks before they look for scam words (`backend/app/disguise.py`).
- We built our own test with disguised messages (`backend/evaluation`).
