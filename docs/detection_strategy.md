# Detection Strategy

How the app decides that something looks like a scam.

## The idea

Scammers change names, amounts and links every day, but their **pressure tactics** stay the same: fear, hurry, secrecy, easy money and a request to pay first. We look for the tactic, not for one exact message.

## Layers

| Layer | Looks at | Needs internet or AI |
| --- | --- | --- |
| 1. Clean the text | Undoes invisible characters, look-alike letters, digits used as letters, spaced letters | No |
| 2. Rules | Known tactics in English, Hindi, Hinglish and Kannada | No |
| 3. Links | Copied brands, risky endings, app files, short links | No. Domain age needs internet |
| 4. Payment details | UPI IDs, QR contents, phone number types | No |
| 5. Known scams | Similar wording in the scam library | No |
| 6. News and registries | Fraud reports, official websites | Internet |
| 7. Gemini | Meaning, tone, screenshots, other languages | AI key |

If AI or the internet is missing, the layers above it still give an answer, and the page says what was not checked.

## Layer 1: undoing disguises

| Trick | Example | Read as |
| --- | --- | --- |
| Digits as letters | `0TP`, `4ccount` | OTP, account |
| Letters from another alphabet | `ОТР` in Cyrillic | OTP |
| Spaced letters | `O T P` | OTP |
| Symbols inside words | `o*t*p` | otp |
| Invisible characters | A hidden mark between letters | Removed |

The original text is always checked first. The cleaned text can only **add** signs. Odd spelling is not a sign by itself, because that would punish ordinary people who type quickly (paper 8).

## Layer 2: rules

- Each rule has a weight from 0 to 1. A request for an OTP weighs 0.6. The word “urgent” weighs only 0.2.
- Warnings are not scams. “Never share your OTP” and “Beware of digital arrest calls” are recognised as advice.

## Layer 3: copied website names

| Trick | Example |
| --- | --- |
| Brand inside a longer name | `sbi-yono-kyc.xyz` |
| One letter changed | `flipkort.com` |
| Two letters swapped | `pyatm.com` |
| A letter doubled | `payttm.in` |
| Look-alike letter | `ѕbi.co.in`, with a Cyrillic “ѕ” |

Endings such as `.gov.in` and `.bank.in` are given only to approved organisations, so they count as official.

## How the score is decided

1. Each rule has a weight from 0 to 1. Weights combine as `1 − (1−a)(1−b)…`, so weak signs add up slowly.
2. With a Gemini key, the Verdict agent gives its own score after reading all evidence.
3. The rules set a floor. Strong evidence keeps the score at 70 or more. An unknown link or a bare UPI ID keeps it at 35 or more.
4. Bands: 0–29 `SAFE`, 30–69 `SUSPICIOUS`, 70–100 `HIGH_RISK_SCAM`.

User reports add a small weight only. Saved checks are never used as evidence, so the system does not learn from its own mistakes.

## Being unsure is an answer

A name, a UPI ID or an unknown link by itself is never called safe. It is rated Suspicious until something confirms it.

## How well it works

See [research/experiments.md](../research/experiments.md). The numbers there are for the rules alone.
