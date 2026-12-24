# ShieldPay AI: Project Document

**An AI agent system that checks a payment request for fraud before the money is sent.**

## 1. Problem statement

People in India lose money to online fraud because they must decide whether to pay while a scammer is frightening, hurrying or tempting them. The checks that would expose the scam exist, but they are spread across many websites, need technical knowledge, and are hard to use during a live call.

In 2025, people in India reported losing ₹22,495 crore to financial cyber fraud in 24,02,579 complaints, according to the Ministry of Home Affairs [1]. That is about one complaint every 13 seconds.

Most help arrives after the payment. The 1930 helpline can ask banks to stop stolen money, but money that is stopped is not the same as money returned, and speed matters. The best moment to prevent the loss is **before** the payment.

| Year | Complaints | Amount reported lost |
| --- | --- | --- |
| 2021 | 2,62,846 | ₹551 crore |
| 2022 | 6,94,446 | ₹2,290 crore |
| 2023 | 13,10,357 | ₹7,465 crore |
| 2024 | 19,18,835 | ₹22,848 crore |
| 2025 | 24,02,579 | ₹22,495 crore |

Source: Ministry of Home Affairs, Rajya Sabha reply, 11 February 2026 [1]. The release says the data is dynamic, so later figures can differ. By 30 June 2026, more than ₹11,158 crore had been saved through the 1930 system in more than 32.80 lakh complaints [7].

### Who is affected

| Group | Typical scam | Why it works |
| --- | --- | --- |
| Senior citizens | “Digital arrest” by fake CBI or police officers | Fear, isolation, respect for authority |
| New investors | Fake trading apps, VIP stock groups | Promised returns, invented profit screens |
| Students and job seekers | Task jobs, renting out bank accounts | Need for income, no idea it is a crime |
| Online sellers | “Scan this QR to receive money” | Confusion about how UPI works |
| Bank customers | KYC and account-block messages | Fear of losing access |

### Gap in current options

| Option | What it does well | What is missing |
| --- | --- | --- |
| 1930 and cybercrime.gov.in | Official reporting and stopping of funds | Used after the loss |
| Sanchar Saathi (Chakshu) | Reporting suspicious calls and messages | Does not explain whether one message is a scam |
| SEBI Check | Verifies the UPI ID or bank account of a registered broker or fund | Covers registered market firms only |
| General scam checkers | Fast AI answers | Not centred on Indian scams and UPI rules |

ShieldPay AI sits before the payment, explains its reasons, and sends people to these official services.

## 2. Aim

Give any person a clear, explained answer to one question: **should I send this money?**

## 3. Objectives

1. Check a message, screenshot, link, UPI ID, QR code or phone number in one place.
2. Use several AI agents, including one that decides for itself what to investigate.
3. Show the evidence behind every verdict, with its source.
4. Work in English and 12 Indian languages.
5. Help people who are on a call now, and people who have already paid.
6. Work without payment or sign-up, and keep basic checks working without internet or an API key.
7. Remove personal details before anything is stored.

## 4. Scope

**Included:** text, link, screenshot, QR, UPI ID and phone checks; AI chat; live-call help; rescue plan; complaint drafts; scam library with user reports; practice quiz.

**Not included:** blocking or reversing payments, reading a phone’s calls or messages automatically, filing complaints for the user, recovering money, and proving that a person or company is honest.

## 5. Features

| Feature | What the user gets | Needs Gemini key |
| --- | --- | --- |
| Message check | Risk score, verdict, three reasons, next steps | No, better with it |
| Screenshot check | Text is read from the picture and checked | Yes |
| Investigator agent | Extra checks chosen by the AI, shown live with reasons | Yes. Fixed checks run without it |
| Ask ShieldPay | Chat agent that can use the same tools | Yes |
| QR and UPI check | Payee, amount and warnings before opening a UPI app | No |
| On a call | Tap what the caller says, get an instant answer | No |
| Rescue plan | Ordered steps based on what was shared | No |
| Complaint draft | Ready-to-edit text for 1930 or the portal | No |
| Listen and speak | Results read aloud, voice typing in supported browsers | No |
| Ask family | Sends the result by WhatsApp with links removed | No |
| Practice quiz | Eight messages to judge as scam or genuine | No |
| Scam library | Search, filter, chart and user reports | No |
| Dashboard | Quick check, totals, seven-day chart, recent checks, scam of the day | No |
| Profit check | What a promised return would really mean after a year | No |
| Scam guides | How ten common scams work, their signs and what to do | No |
| Safety score | Ten habits to tick, with the next three things to fix | No |
| My checks | History and results over time | No |
| Official help | Verified numbers and websites | No |
| 13 languages | Safety advice is built in. Gemini translates the rest of the app | For full translation |
| Official fraud figures | Government data for 2021 to 2025, with source links | No |
| Colours and text size | Four colour looks, three text sizes | No |
| Phone use | Opens on a phone over home Wi-Fi, installable where https is available | No |

### Where the extra features came from

- SEBI’s `@valid` UPI IDs and SEBI Check [2] led to the investment payment rule.
- TRAI’s 1600 series for service calls from banks [3] led to the phone number check.
- Scam assistants such as Bitdefender Scamio accept text, links, screenshots and QR codes [4], which shaped the QR check and the chat.
- Advice to report quickly to 1930 [5] shaped the rescue plan.

### Research behind the app

Nine papers and five open-source projects were studied. What we learned, what we changed and the measurements are in [research/](research/README.md).

## 6. Why this is agentic AI

A normal chatbot answers from one prompt. In ShieldPay AI, the Investigator reads the evidence, **chooses a tool, runs it, reads the result and decides what to do next**, until it has enough or reaches its limit. It has six tools: inspect a link, check a UPI ID, check a phone number, search the scam library, search news and find an official contact.

It is also limited on purpose. Its tools only read. It cannot pay, message, sign in or open the suspicious page, and fixed rules stop it from marking a strong scam as safe.

## 7. Expected outcome

A person who receives a suspicious request can paste it, see within one screen whether to stop, understand why, and know which official service to contact.

How success can be measured in a trial:

| Measure | Suggested target |
| --- | --- |
| Known scam messages rated Suspicious or High risk | 95% or more |
| Genuine bank messages rated High risk | Under 2% |
| Users who can say why a message was flagged | 80% or more |
| Time from paste to verdict with AI on | Under 30 seconds |

These are targets, not results. They need real messages and real users. A first test of the built-in rules on our own messages is in [research/experiments.md](research/experiments.md).

## 8. References

1. Ministry of Home Affairs, Rajya Sabha reply, February 2026: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2226441
2. SEBI `@valid` handles and SEBI Check: https://www.moneylife.in/article/sebi-launches-at-valid-upi-handles-and-checking-tool-to-curb-payment-frauds/78469.html
3. TRAI direction on the 1600 series, November 2025: https://www.trai.gov.in/sites/default/files/2025-11/Direction_19112025_0.pdf
4. Bitdefender Scam Protection: https://www.bitdefender.com/en-za/consumer/scam-protection
5. First steps after cyber fraud: https://the420.in/what-to-do-first-30-minutes-after-cyber-fraud/
6. Sanchar Saathi, PIB: https://pib.gov.in/PressReleasePage.aspx?PRID=2197871
7. Ministry of Home Affairs, National Cyber Crime Data, 2026: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2287039
