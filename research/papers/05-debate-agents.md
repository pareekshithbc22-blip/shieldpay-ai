# Debate-Driven Multi-Agent LLMs for Phishing Email Detection

| | |
| --- | --- |
| Authors | Ngoc Tuong Vy Nguyen, Felix D. Childress, Yunting Yin, 2025 |
| Link | https://arxiv.org/abs/2503.22038 |
| What we read | Full text, through a reading tool |

## The question

Does it help if one AI agent argues “phishing”, another argues “genuine”, and a third one judges?

## What they found

- The debate setups scored between about 98% and 99.4% on five email collections.
- Mixing two different models usually did slightly better than using one model for every role.

## Limits to keep in mind

There is no single-agent comparison, so the paper does not prove that the debate itself is what helps. Most differences are under one percentage point.

## What it changed in ShieldPay AI

- It supports having one separate judge, which is our Verdict agent.
- We decided **against** a debate. It would add several Gemini requests to each check, and the free tier is limited.
