# Agent Strategy

What each agent may decide, what it may not, and how the Investigator thinks.

## Why several agents

One prompt that does everything is hard to check. Here each agent has one job and leaves evidence behind, so a person can see where the answer came from. Research paper 5 also uses a separate judge at the end, which is the role of our Verdict agent.

| Agent | Decides | May not |
| --- | --- | --- |
| Red flags | Which pressure tactics are present | Give the final verdict |
| Links | Whether an address copies a brand or looks risky | Open the page |
| Reports and registries | Whether names match fraud reports or an official list | Treat “nothing found” as good news |
| Investigator | Which extra tools to use, and when to stop | Give a score, pay, message or sign in |
| Verdict | Score, category and wording | Go below the minimum score set by the rules |

## The Investigator loop

```mermaid
flowchart TD
  A[Read the evidence] --> B{Gemini: is another check useful?}
  B -->|Yes| C[Choose a tool and give a reason]
  C --> D[Backend checks the request and runs the tool]
  D --> E[Result shown to the user and returned to Gemini]
  E --> B
  B -->|No, or limit reached| F[Write a short conclusion]
```

Limits: `AGENT_MAX_STEPS` rounds (4 by default), 3 tool calls per round, 8 tool calls in total. Repeated calls return the earlier result. Unknown tools and bad arguments return an error to the AI instead of stopping the check.

| Tool | Purpose |
| --- | --- |
| `check_link` | Inspect an address without opening it |
| `check_payment_id` | Find impersonation in a UPI ID and apply the SEBI `@valid` rule |
| `check_phone` | Identify 1600, 140, mobile and foreign numbers |
| `search_scam_library` | Find similar known patterns |
| `search_news` | Read recent headlines |
| `find_official_contact` | Return the official website |

This is the same think, act and read pattern as ScamFerret (paper 7), with a lower limit to protect the free quota.

## Checks that always run

Every UPI ID (first two) and phone number (first two) in a message is checked **before** the AI is asked anything. A message therefore cannot talk the AI out of these checks.

## Which model does what

| Work | Model |
| --- | --- |
| Reading the message and screenshot, investigating, verdict, chat | `GEMINI_MODEL`, then the fallback model |
| Translating the interface | The lighter fallback model first |

If the main model fails during an investigation, the fallback cannot continue the same conversation, so the Investigator finishes with what it has.

## The chat agent

Ask ShieldPay uses the same tools and limits. If someone says they have already paid, its first answer must be to call 1930 and the bank.
