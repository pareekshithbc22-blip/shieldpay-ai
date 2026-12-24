# ShieldPay AI

Checks a message, link, payment ID or screenshot for scam signs before you send money. Works in English and 12 Indian languages, on a computer and on a phone.

![The website, and the phone app beside it](docs/images/preview.jpg)

| Document | What is in it |
| --- | --- |
| [project.md](project.md) | Problem statement, objectives, scope, users, features |
| [requirements.md](requirements.md) | Functional and non-functional requirements, software and hardware needs |
| **[research/](research/README.md)** | **Research and development: 9 papers, 5 GitHub projects, experiments and what we changed** |
| [docs/problem_statement.md](docs/problem_statement.md) | The problem, in short |
| [docs/architecture.md](docs/architecture.md) | System parts, agents, database, API and main choices |
| [docs/detection_strategy.md](docs/detection_strategy.md) | How a scam is recognised and scored |
| [docs/agent_strategy.md](docs/agent_strategy.md) | What each AI agent may decide |
| [docs/guardrails_strategy.md](docs/guardrails_strategy.md) | Protection against fooled AI, wrong answers and data leaks |
| [docs/edge_cases.md](docs/edge_cases.md) | Unusual situations and what happens |
| [docs/design.md](docs/design.md) | Website and phone design, languages |
| [docs/project-plan.md](docs/project-plan.md) | Phases, status and future work |
| [docs/test-plan.md](docs/test-plan.md) | Test cases and results |
| [docs/risks.md](docs/risks.md) | Risks, limits, privacy and security |
| [docs/user-guide.md](docs/user-guide.md) | How to use every page |

## What you need

- Python 3.11 or newer
- Node.js 22.12 or newer
- Optional: a free Gemini API key from https://aistudio.google.com/apikey

Without a key the app still checks text and links with built-in rules. The key adds AI analysis, the AI-driven Investigator, the Ask AI chat and screenshot reading.

## First run

**On Windows, double-click `START.bat`.** It installs what is needed, builds the website, starts the app in one window and opens http://localhost:5173.

**To see the phone app on this computer,** open “Use on phone” in the dashboard and press **Open phone preview**.

**To use it on a phone,** double-click `START-PHONE.bat` instead and scan the code on the “Use on phone” page. Do this on your home Wi-Fi only: anyone on that network can open the app while it runs.

The steps below are for working on the code.

Open two terminals in the `shieldpay-ai` folder.

**Terminal 1, backend (macOS or Linux)**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

**Terminal 1, backend (Windows PowerShell)**

```powershell
cd backend
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env
.venv\Scripts\python -m app.seed
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Put your key in `backend/.env` as `GEMINI_API_KEY=...` and save. The app picks it up by itself.

**Terminal 2, frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The API reference is at http://localhost:8000/docs.

To run everything from one port, run `npm run build` in `frontend`, restart the backend and open http://localhost:8000.

`python -m app.seed --reset` deletes all saved checks and reports and restores the 15 starting patterns.

## Cost: what is free and what is not

| Part | Cost |
| --- | --- |
| `gemini-helium` and `gemini-3.5-flash-lite` text and image analysis | Free tier, rate-limited |
| Google Search grounding on those models | **Not in the free tier.** Needs a Gemini project with billing |
| Google News RSS, RDAP, WHOIS, DNS | Free, no key |

Agent 3 tries Google Search first. If Google refuses, it reads free Google News headlines instead and does not try Search again for 15 minutes. If your project has billing on, Search beyond Google's monthly allowance is charged. Set `ENABLE_SEARCH_GROUNDING=false` to rule that out. Prices change, so check https://ai.google.dev/gemini-api/docs/pricing.

## How it works

Five agents run in order: Red flags, Links, Reports and registries, Investigator, Verdict. The Investigator chooses its own tools through Gemini function calling. See [docs/architecture.md](docs/architecture.md) for the details and the API.

One check uses about 4 to 9 Gemini requests. The first visit to a page in a new language uses a few more to translate it. Lower `AGENT_MAX_STEPS` in `.env` if you reach the free limit often.

## Privacy

Phone numbers, UPI IDs, emails, account and ID numbers, link paths and detected names are removed before anything is saved. Name removal is pattern-based and can miss some. Screenshots are never saved.

With a key set, message text and screenshots go to Google. OTPs, PINs, card, Aadhaar and PAN numbers in typed text are hidden first, but a screenshot is sent as it is. Google may use free-tier content to improve its products.

## Before putting it online

This version is meant for one computer. A public site also needs HTTPS, rate limits, moderation of user reports, its own privacy notice and a check of the Google News RSS terms.

## Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

To measure the built-in rules on the test messages, run `python -m evaluation.run`.
