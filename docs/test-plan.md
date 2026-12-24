# Test Plan and Results

Results below are from 23 and 24 December 2026. Tests ran in a Linux workspace where Google and the domain-record services were blocked, so those parts used simulated replies.

## 1. Automated backend tests

Run them with:

```powershell
cd backend
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

**Result: 141 passed, 0 failed.**

| Area | What is checked |
| --- | --- |
| Verdicts | Digital arrest, fake investment, money mule, phishing and genuine messages, in English and Hindi |
| Advice messages | “Never share your OTP” is not marked as a scam |
| Links | Imitations, look-alike letters, IP addresses, short links, broken links, official sites |
| Payment IDs | Official-sounding UPI IDs, fake payee names, mandates, the `@valid` rule |
| Phone numbers | 1600, 140, mobile and foreign numbers |
| Agent loop | Results go back to the AI, limits are respected, unknown tools are refused, repeats are not run twice |
| Safety | An AI that is told to say “safe” cannot clear a strong scam |
| Disguised words | `0TP`, `O T P`, Cyrillic letters and symbols are found. Odd spelling alone is not flagged |
| Hidden orders | Marked text reaches the AI, the marking cannot be faked, orders to the AI are flagged |
| Ordinary chat | “Ok”, “Good night” and safety advice are not flagged |
| Privacy | Phones, UPI IDs, Aadhaar, PAN, emails and names are removed before saving. OTPs are hidden from the AI |
| Pictures | Ten picture types open, including iPhone photos. Files that are not pictures are refused |
| Public website | Visitors never see each other’s checks, request limits, key taken from the host |
| Errors | Missing key, wrong key, busy model, no internet, unreadable image |
| Languages | Safety advice exists in all 13 languages. A translation that loses a number is rejected. Translations are reused |
| Dashboard and phone | Totals, seven-day counts, phone address only when phone mode is on |
| Dataset | Search, totals, reports, and false reports that cannot condemn a genuine alert |

## 2. Browser checks

Done in Chromium, with the real app and a simulated Gemini server.

| Test | Result |
| --- | --- |
| Demo check shows five agents, live tool steps and a verdict | Pass |
| Ask AI answers and lists the checks it made | Pass |
| QR picture of a fake “RBI Refund Cell” shows “Do not pay this” | Pass |
| QR result starts with the amount that will leave the account | Pass |
| QR contents pass to the full check | Pass |
| Call page shows “Hang up now” after an OTP request | Pass |
| Rescue plan adds app-removal steps when “installed an app” is ticked | Pass |
| Complaint opens with the chosen details | Pass |
| Quiz scores correctly over eight questions | Pass |
| Quick check from the dashboard runs and shows a verdict | Pass |
| Profit check: 1% a day turns ₹10,000 into ₹3.78 lakh in a year | Pass |
| No sideways scrolling at 375 px on the landing page and all 15 dashboard pages | Pass |
| Four colour looks and language change (version 5) | Pass |
| Phone app at 375 and 320 px: first screen does not scroll, all pages fit, a check works, Back works | Pass |
| Phone app does not download the 3D library or the landing page | Pass |
| Website at 768, 1024, 1366 and 1920 px: no sideways scrolling, no console errors | Pass |
| 3D scene: moving, still for reduced motion, flat shield without 3D support | Pass, drawn without a graphics card |
| “Open phone preview” opens the phone app in a small window | Pass |
| No errors in the browser console | Pass |

## 3. Live check on the project laptop

On 23 December 2026, version 2 ran the fake trading app demo with a real Gemini key. The Investigator chose two checks by itself: a news search and an official contact lookup. The final verdict was not recorded.

## 4. Live tests still to do

Fill in the last two columns as you test with your own key.

| ID | Steps | Expected | Result | Date |
| --- | --- | --- | --- | --- |
| L-01 | Save the key in `backend/.env` | Yellow bar disappears by itself | | |
| L-02 | Press Try Fake Trading App | High risk, with at least one step marked “Chosen by AI” | | |
| L-03 | Upload a screenshot of a scam message | Text is read and a verdict appears | | |
| L-04 | Check a real bank SMS with your details removed | Not rated high risk | | |
| L-05 | Check `https://www.rbi.org.in` in a message | The Links section shows the official domain | | |
| L-06 | Check a link to a small unknown website | Links shows the domain’s age, or says it could not be read | | |
| L-07 | Ask AI: “I shared my OTP with a caller” | The first advice is to call 1930 and the bank | | |
| L-08 | Choose Hindi, Tamil and one more language, and open several pages | Pages change language and read naturally | | |
| L-12 | Run START-PHONE.bat and scan the code on the Use on phone page | The app opens on the phone and a check works | | |
| L-13 | On the computer, open Settings and press Install, if shown | The app opens in its own window | | |
| L-09 | Scan a QR with a camera | Payee details appear | | |
| L-10 | Press Speak and Listen | Speech becomes text, and the result is read aloud | | |
| L-11 | Turn off the internet and run a check | Built-in rules still give a result | | |

## 5. Accuracy

A first test of the built-in rules, without AI, is in [research/experiments.md](../research/experiments.md). On messages that were not used to improve the rules, 21 of 24 scams were caught and 2 of 24 genuine messages were wrongly flagged.

Still to do: collect at least 50 real scam and 50 real genuine messages, remove personal details, label them and repeat the test with Gemini switched on. Do not quote an accuracy figure for the full app until then.
