# Project Plan

The project follows an iterative process: requirements, design, build and test are repeated for each version.

| Phase | Work | Deliverable | Status |
| --- | --- | --- | --- |
| 1. Requirements | Problem statement, users, scope, requirements | `project.md`, `requirements.md` | Done |
| 2. Design | Agents, database, API, interface | `docs/architecture.md`, `docs/design.md` | Done |
| 3. Version 1 | Four agents, verdict page, scam library | Working app | Done |
| 4. Version 2 | Investigator agent, chat, QR, call help, rescue plan, quiz, landing page | Working app | Done |
| 5. Version 3 | New design, dashboard, 13 languages, guides, profit check, safety score, phone mode | Working app | Done |
| 5a. Version 6 | New fonts, 3D website, separate phone app, phone preview on the computer | Working app | Done |
| 5b. Version 7 | Research, strategy documents, disguise detection, stronger AI protection, first measurements | `research/` | Done |
| 6. Automated testing | Backend tests, browser checks | `docs/test-plan.md` | Done |
| 7. Live testing | Real Gemini key, news, domain lookups, phone camera and voice | Completed test table | To do |
| 8. User trial | Native-speaker review, feedback from real users, accuracy on labelled messages | Trial report | To do |
| 9. Release | Hosting, HTTPS, rate limits, report moderation | Public site | To do |

## Next steps, in order

1. Finish the live tests in `docs/test-plan.md`.
2. Ask native speakers to check the safety advice in `backend/app/i18n.py` and the translated pages.
3. Collect at least 100 real labelled messages, half scam and half genuine, and measure the full app with AI on.
4. Try it with a few older users and note where they hesitate.

## Ideas for later versions

- Android share button, so a message can be sent to ShieldPay from WhatsApp or SMS.
- Trusted-contact alert when someone receives a high-risk result, with consent.
- An app in the Play Store, built from the same website.
- Moderation screen for user reports.
