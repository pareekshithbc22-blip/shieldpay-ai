# ShieldPay AI

**Hold the payment. Check it first.**

ShieldPay AI checks a message, link, UPI ID, QR code or screenshot for scam signs **before** you send money. It is built for people in India and works in English and 12 Indian languages.

![The website, and the phone app beside it](docs/images/preview.jpg)

## The problem

In 2025, people in India reported losing **₹22,495 crore** to online fraud, according to the [Ministry of Home Affairs](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226441). Most help comes after the money is gone. ShieldPay AI helps in the moment before the payment.

## How it works

Five AI agents check every message, one after another:

| Agent | What it does |
| --- | --- |
| 1. Red flags | Finds tricks such as fear, hurry, secrecy and requests for an OTP |
| 2. Links | Checks whether a website address is fake, without opening it |
| 3. Reports and registries | Looks for fraud news and official websites |
| 4. Investigator | Decides by itself which extra checks to run |
| 5. Verdict | Gives a risk score, the reasons and the next steps |

Fixed safety rules work beside the AI. When the evidence of a scam is strong, the AI cannot mark the message as safe.

## Features

| Feature | What you get |
| --- | --- |
| Check a message | A score out of 100, with the evidence and its source |
| Scan QR | See who gets the money before you open your UPI app |
| On a call now | Tap what the caller says and get an instant answer |
| I already paid | A step-by-step rescue plan and a ready complaint draft |
| Ask AI | A chat agent that can run the same checks |
| Profit check | See what a promised return would really mean |
| Learn | Scam guides, a practice quiz and a safety score |
| Website and phone app | A 3D website for computers and a simple app design for phones |

Basic checks also work without AI or internet.

## Research and development

We studied **9 research papers** and **5 open-source projects**, measured our own app, improved it and measured again.

| Built-in rules only, without AI | Before | After |
| --- | --- | --- |
| Ordinary messages wrongly flagged (4,827 public SMS) | 23.6% | 3.8% |
| Scams caught (24 test messages kept aside) | 13 | 21 |

These are early results on small test sets, not the accuracy of the full app. The method and its limits are in [research/experiments.md](research/experiments.md).

## Technology

| Part | Used |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Framer Motion, three.js |
| Backend | Python, FastAPI, SQLite |
| AI | Google Gemini with function calling |

## Privacy

- Phone numbers, UPI IDs, emails, account numbers and detected names are removed before anything is saved.
- OTPs, PINs, card, Aadhaar and PAN numbers in typed text are hidden before the text goes to Gemini.
- Screenshots go to Gemini as they are, and are never saved.

## Documents

| Document | What is in it |
| --- | --- |
| [Research](research/README.md) | Papers, GitHub projects and experiments |
| [Problem statement](docs/problem_statement.md) | The problem, in short |
| [Architecture](docs/architecture.md) | How the parts fit together |
| [Detection strategy](docs/detection_strategy.md) | How a scam is recognised and scored |
| [Agent strategy](docs/agent_strategy.md) | What each AI agent may decide |
| [Guardrails strategy](docs/guardrails_strategy.md) | Protection against mistakes and misuse |
| [Edge cases](docs/edge_cases.md) | Unusual situations and what happens |
| [Project document](project.md) | Aim, users, scope and features |
| [User guide](docs/user-guide.md) | How to use every page |

## Please note

ShieldPay AI can make mistakes and is not a government service. If you have lost money, call **1930** or visit [cybercrime.gov.in](https://cybercrime.gov.in).
