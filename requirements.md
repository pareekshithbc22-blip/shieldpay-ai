# ShieldPay AI: Requirements

Priority: **M** = must have, **S** = should have. Status describes this version. “Built, not tested live” means the code passed tests with simulated replies, but has not been confirmed against the real online service.

## 1. Functional requirements

### Checking

| ID | The system shall | Priority | Status |
| --- | --- | --- | --- |
| FR-01 | accept a pasted message of up to 8,000 characters | M | Done |
| FR-02 | accept a phone number, UPI ID, company or app name | M | Done |
| FR-03 | accept any common type of picture, including iPhone photos, of up to 25 MB by choosing, dropping or pasting | M | Done |
| FR-04 | read the text inside a screenshot | M | Built, not tested live |
| FR-05 | detect threats, urgency, secrecy, guaranteed returns, APK files, code requests, upfront fees, mule offers and impersonation | M | Done |
| FR-06 | compare the message with stored scam patterns | M | Done |
| FR-07 | inspect links for imitation, risky endings, short links and IP addresses without opening them | M | Done |
| FR-08 | look up how old a domain is | S | Built, not tested live |
| FR-09 | look for fraud reports through Google Search, or free news headlines when Search is refused | M | Built, not tested live |
| FR-10 | give a score of 0–100, a verdict, a category, a summary and three reasons | M | Done |
| FR-11 | show each finding with the agent and source it came from | M | Done |
| FR-12 | give next steps that include 1930 and cybercrime.gov.in for every high-risk result | M | Done |
| FR-13 | create an editable complaint draft for high-risk results | M | Done |

### Agentic AI

| ID | The system shall | Priority | Status |
| --- | --- | --- | --- |
| FR-14 | run five agents and show live progress | M | Done |
| FR-15 | let the Investigator choose tools, read results and choose again | M | Built, not tested live |
| FR-16 | show the reason for and result of every tool call | M | Done |
| FR-17 | always check UPI IDs and phone numbers in a message, whatever the AI decides | M | Done |
| FR-18 | offer a chat agent that uses the same tools | M | Built, not tested live |
| FR-19 | stop an agent after a set number of rounds and tool calls | M | Done |

### Other help

| ID | The system shall | Priority | Status |
| --- | --- | --- | --- |
| FR-20 | read a QR code from the camera or a picture and show payee and amount | M | Done for pictures. Camera not tested on a real device |
| FR-21 | warn that scanning a QR sends money | M | Done |
| FR-22 | give an instant answer from what a live caller is saying | M | Done |
| FR-23 | build a rescue plan from what the user shared, and remember progress in the browser | M | Done |
| FR-24 | read results aloud and accept speech where the browser supports it | S | Built, not tested on real audio |
| FR-25 | share a result by WhatsApp with links removed | S | Done |
| FR-26 | print a result or save it as PDF | S | Done |
| FR-27 | offer a practice quiz with explanations | S | Done |

| FR-32 | show a dashboard with a quick check, totals, a seven-day chart and recent checks | M | Done |
| FR-33 | calculate what a promised return would mean after one year | S | Done |
| FR-34 | explain ten common scams in searchable guides | S | Done |
| FR-35 | score the user’s safety habits and suggest fixes | S | Done |
| FR-36 | translate the whole interface and remember each translation | M | Done. Quality not reviewed by native speakers |
| FR-37 | reject a translation that loses a number or web address | M | Done |
| FR-38 | open on a phone on the same Wi-Fi by scanning a code | M | Built, not tested on a real phone |
| FR-39 | be installable as an app where the browser allows it | S | Built, not tested on a real phone |
| FR-40 | offer four colour looks | S | Done |
| FR-41 | show yearly fraud figures from government releases, with links | S | Done |
| FR-42 | show a different design on phones: a first screen with only the name and one button, a simple home and a tab bar | M | Done |
| FR-43 | show a 3D scene of payment requests meeting a shield on the website, and never load it on phones | S | Done |
| FR-44 | open a phone-sized preview of the phone app on the computer | S | Done |
| FR-45 | find scam words that are disguised with changed, spaced or invisible letters | M | Done |
| FR-46 | mark untrusted text so the AI can tell it from instructions, and flag text that gives orders to the AI | M | Done. Not attacked on live Gemini |
| FR-47 | recognise common scams in Hindi written in English letters without AI | S | Done |
| FR-48 | show the amount that will leave the account at the top of a QR result | S | Done |

### Data

| ID | The system shall | Priority | Status |
| --- | --- | --- | --- |
| FR-28 | create the database and add 15 starting patterns automatically | M | Done |
| FR-29 | save every completed check without personal details | M | Done |
| FR-30 | accept user reports and label them unverified | M | Done |
| FR-31 | search and filter records and show totals by type | M | Done |

## 2. Non-functional requirements

| ID | Area | Requirement |
| --- | --- | --- |
| NFR-01 | Cost | Runs on free tiers and free software. No paid key is required |
| NFR-02 | Availability | Basic checks work with no API key, no internet or a used-up quota |
| NFR-03 | Speed | Built-in checks finish in under 3 seconds, apart from online lookups. Every online lookup has a time limit |
| NFR-04 | Safety | The AI cannot lower a result below the floor set by strong evidence |
| NFR-05 | Safety | A payee or company is never declared safe or genuine |
| NFR-06 | Security | The API key stays in `backend/.env`, is never sent to the browser and is ignored by Git |
| NFR-07 | Security | Submitted text is treated as evidence. Instructions inside it are not followed |
| NFR-08 | Security | Agent tools only read. None can pay, send, sign in or open the suspicious page |
| NFR-09 | Privacy | OTPs, PINs, card, Aadhaar and PAN numbers in typed text are hidden before Gemini sees them |
| NFR-10 | Privacy | Screenshots are not stored and their metadata is removed |
| NFR-11 | Usability | Plain words, large buttons, usable at 375 px width |
| NFR-12 | Accessibility | Works by keyboard, labels for screen readers, reduced motion respected, colour never the only signal |
| NFR-13 | Language | Verdicts and safety steps built in for English, Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi and Assamese |
| NFR-14 | Maintainability | Each agent is a separate file, with automated tests |

## 3. Software requirements

| Item | Version | Purpose |
| --- | --- | --- |
| Windows, macOS or Linux | Any supported release | Operating system |
| Python | 3.11 or newer | Backend |
| Node.js | 22.12 or newer | Frontend build tools |
| Browser | Current Chrome, Edge, Firefox or Safari | User interface. Voice typing depends on the browser |
| Gemini API key | Free tier | AI features |

**Python packages** (exact ranges in `backend/requirements.txt`): fastapi, uvicorn, pydantic, google-genai, python-dotenv, python-multipart, pillow, pillow-heif, segno. Tests also use pytest and httpx.

**JavaScript packages** (exact versions in `frontend/package.json`): react, react-dom, framer-motion, lucide-react, jsqr, three, Bricolage Grotesque, DM Sans and nine Anek font packages, vite, tailwindcss.

`START.bat` installs all of these inside the project folder.

## 4. Hardware requirements

| Item | Minimum |
| --- | --- |
| Memory | 4 GB |
| Free disk space | 1 GB |
| Internet | For the first install and for AI, news and domain lookups |
| Camera, microphone, speaker | Optional |

## 5. Assumptions and constraints

- Gemini’s free tier has request limits, and Google may use free-tier content to improve its products.
- Google Search grounding needs billing on the default models, so free keys use news headlines instead.
- News and domain services may be slow or unavailable. The result then says so.
- This version runs on one computer for one user or a demonstration.

## 6. Main use cases

| Use case | Steps | Result |
| --- | --- | --- |
| Check a message | Paste text, press Check | Verdict with evidence |
| Check before scanning | Upload a QR or type a UPI ID | Payee details and warnings |
| Get help during a call | Open On a call, tap statements | “Hang up now” and words to say |
| Recover after paying | Open I already paid, tick what was shared | Ordered plan and complaint draft |
| Warn others | Open Library, press Report a scam | Report saved as unverified |
