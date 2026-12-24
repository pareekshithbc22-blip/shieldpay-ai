# Architecture

How the parts of ShieldPay AI fit together, and why they were chosen.

## Overview

```mermaid
flowchart LR
  U[User's browser<br>React] -->|/api| B[FastAPI backend]
  B --> P[Five-agent pipeline]
  B --> C[Ask ShieldPay chat agent]
  P --> T[Toolbox: six read-only tools]
  C --> T
  P --> G[Gemini API]
  C --> G
  T --> D[(SQLite)]
  T --> N[Google News RSS]
  T --> R[DNS, RDAP, WHOIS]
```

## What happens in one check

1. The browser sends the message, and a screenshot if there is one, to `POST /api/scan`.
2. Five agents run in order. Each one adds evidence cards and weights to one shared record, `ScanContext`.
3. The browser receives every step as it happens, one JSON object per line. That is why the page shows live progress.
4. The Verdict agent turns the evidence into one score, a plain explanation and next steps.
5. Personal details are removed and the result is saved in SQLite.

## The five agents

| Order | Agent | File | Input | Output |
| --- | --- | --- | --- | --- |
| 1 | Red flags | `agents/red_flag.py` | Message, screenshot | Tactics found, similar patterns |
| 2 | Links | `agents/link.py` | Links in the text | Imitation, risky ending, domain age |
| 3 | Reports and registries | `agents/osint.py` | Names, domains | Fraud reports, official status |
| 4 | Investigator | `agents/investigator.py` | All evidence so far | More evidence from tools it chose |
| 5 | Verdict | `agents/verdict.py` | All evidence | Score, summary, steps, complaint |

## Main choices

| Choice | Why | What we gave up |
| --- | --- | --- |
| Rules and AI together | Rules work with no internet, no key and no quota. AI understands wording that rules cannot | Two systems to maintain |
| Agents in a fixed order | Easy to follow, test and explain. One broken agent does not stop the others | Slower than running them side by side |
| Only the Investigator chooses its own steps | Freedom where it helps, fixed checks where safety matters | Less freedom for the other agents |
| SQLite | One file, nothing to install | Not made for many users at once |
| One server for website and API | One command starts everything | Must be split for a large public site |
| Online, one Render service runs everything | One address and one setup. See [deployment.md](deployment.md) | The free server sleeps when nobody uses it |
| Website and phone app from one code base | A single app to maintain | The phone version is not in the Play Store |
| No RAG and no vector database | The known-scam library is small, so word matching is enough | Similar meaning in different words can be missed |

## What happens when something fails

| Failure | Behaviour |
| --- | --- |
| No API key | Built-in rules run and the page says so |
| Wrong key | The check finishes with rules and names the problem |
| Main model busy | The fallback model is tried |
| Search grounding refused | News headlines are used. Search is not tried again for 15 minutes |
| News or domain lookup times out | The result says that check was not completed |
| One agent crashes | The others continue |

## Database (SQLite)

**records**

| Column | Meaning |
| --- | --- |
| id, fingerprint | Key, and a hash used to spot repeats |
| source | `seed`, `scan` or `community` |
| title, message, summary, indicators | Anonymised content |
| category, verdict, risk_score | Classification |
| times_seen, created_at | Repeat count and time (UTC) |

**translations:** language, source, text. Interface sentences only.

**scan_log:** id, record_id, verdict, category, created_at. One row per completed check, used for totals.

## API

| Method and path | Purpose |
| --- | --- |
| `POST /api/scan` | Form fields `message`, `entity`, `language`, `screenshot`. Streams events, one JSON object per line: `agent_start`, `agent_step`, `agent_done`, then `result` or `error` |
| `POST /api/chat` | JSON `messages`, `language`. Streams `agent_step`, then `reply` or `error` |
| `POST /api/picture` | Turns a picture the browser cannot open into a JPEG. Nothing is stored |
| `POST /api/payment-check` | JSON `payload` holding a UPI ID, link or QR contents |
| `GET /api/scams` | Filters `q`, `category`, `verdict`, `source`, `page`, `page_size` |
| `POST /api/reports` | JSON `title`, `message`, `category`, `indicator` |
| `POST /api/translate` | JSON `language`, `texts`. Returns each text with its translation |
| `GET /api/phone` | Address and QR code for phones, only when phone mode is on |
| `GET /api/stats`, `GET /api/health` | Totals and key status |

The live reference is at http://localhost:5173/docs.
