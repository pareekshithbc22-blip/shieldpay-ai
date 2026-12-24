# Research and Development

What we studied, what we learned, what we changed because of it, and whether the change worked.

**In short:** we studied 9 papers and 5 open-source projects on 24 December 2026, after version 6 of the app was built. They showed us weaknesses in our own work. We measured version 6, made seven changes, and measured again.

## Results

| Measured without AI, using only the built-in rules | Before | After |
| --- | --- | --- |
| Ordinary messages wrongly flagged, public SMS collection (4,827 messages) | 23.6% | **3.8%** |
| Scams caught, held-out set (24 messages) | 13 | **21** |
| Genuine messages wrongly flagged, held-out set (24 messages) | 9 | **2** |
| Scams caught when look-alike letters are used in every word, held-out set | 3 | **21** |

The full numbers, the method and its weak points are in [experiments.md](experiments.md). Please read the limits there before quoting any figure.

## From research to code

| What we learned | From | What we changed | Where |
| --- | --- | --- | --- |
| Scammers hide words with changed letters | Papers 1, 8. GitHub 3 | Tricks such as `0TP`, `O T P` and Cyrillic letters are undone before checking | `backend/app/disguise.py` |
| Tags around a message are a weak protection | Paper 3 | Every space in the message is replaced by a random private character | `datamark` in `backend/app/privacy.py` |
| One defence is not enough | Paper 9. GitHub 4 | Text that gives orders to the AI is a warning sign by itself | `talks_to_ai` in `backend/app/rules.py` |
| Odd spelling alone causes false alarms | Paper 8 | It counts only if a scam phrase appears underneath | `run_rules` in `backend/app/rules.py` |
| Models do worse outside English | Paper 6 | New patterns for Hindi written in English letters | `MORE_PATTERNS` in `backend/app/rules.py` |
| Fake addresses swap or double letters | GitHub 1, 2 | `pyatm.com`, `payttm.in` and `ѕbi.co.in` are named as copies | `backend/app/agents/link.py` |
| UPI users want the deduction shown first | Paper 4 | “If you pay, ₹… will leave your account” is at the top of a QR result | `frontend/src/components/QrPage.jsx` |

Our own test also found a mistake that no paper mentioned. Version 6 called short chats such as “Ok” and “Good night” suspicious. That is fixed, and it caused most of the drop in false alarms.

## Studied, but not used

| Idea | From | Why not |
| --- | --- | --- |
| Agents that debate each other | Paper 5 | Several more Gemini requests for each check. The paper does not show that debate beats one agent |
| Training our own classifier | Paper 2 | Needs a large set of labelled Indian messages |
| Hiding the message in Base64 before the AI reads it | Paper 3 | The authors found that weaker models read it badly, and our fallback model is a light one |
| A second AI that looks for attacks | GitHub 4 | Doubles the Gemini requests |

## Papers

1. [Adversarial scam messages](papers/01-adversarial-scam-messages.md)
2. [Scam Shield](papers/02-scam-shield.md)
3. [Spotlighting](papers/03-spotlighting.md)
4. [UPI nudges, a study with Indian users](papers/04-upi-nudges.md)
5. [Debate agents](papers/05-debate-agents.md)
6. [Fraud-R1](papers/06-fraud-r1.md)
7. [ScamFerret](papers/07-scamferret.md)
8. [Text tricks and small models](papers/08-small-models-text-tricks.md)
9. [Defending Gemini](papers/09-defending-gemini.md)

## GitHub projects

1. [dnstwist](github/01-dnstwist.md)
2. [phishing_catcher](github/02-phishing-catcher.md)
3. [confusable_homoglyphs](github/03-confusable-homoglyphs.md)
4. [Rebuff](github/04-rebuff.md)
5. [Fraud-R1](github/05-fraud-r1.md)

## How the research was done

- An AI assistant, Claude, helped to find and read the sources, write these notes and make the changes. Each paper note says how much of the paper was read.
- The notes are in our own words. The papers are linked and not copied, because they belong to their authors.
- No code was copied from the GitHub projects.
