# Experiments

Date: 24 December 2026. “Before” is version 6. “After” is version 7, with the changes listed in [README.md](README.md).

## What was measured

Only the built-in rules and the offline link checks. **Gemini, news and domain lookups were switched off**, so these numbers do not describe the full app. A message counts as caught, or as a false alarm, when its result is Suspicious or High risk.

## Test data

| Set | Content | Used to improve the rules? |
| --- | --- | --- |
| First set | 40 scams and 40 genuine messages in English, Hindi and Hinglish | **Yes.** We looked at its mistakes and fixed them |
| Held-out set | 24 scams and 24 genuine messages, written before the rules were changed | **No** |
| SMS Spam Collection | 4,827 ordinary and 747 spam messages, a public collection | No tuning on single messages |

The first two sets are in `backend/evaluation`. All their details are invented.

Each message was also disguised in five ways, with 30% or 100% of its words changed. Web addresses were left alone, because a changed link would not work.

## Held-out set: the fairest result (out of 24 and 24)

| Message form | Scams caught, before | Scams caught, after | False alarms, before | False alarms, after |
| --- | --- | --- | --- | --- |
| Plain messages | 13 | 21 | 9 | 2 |
| Look-alike letters, 30% | 8 | 21 | 9 | 3 |
| Look-alike letters, 100% | 3 | 21 | 7 | 5 |
| Digits for letters, 30% | 8 | 21 | 8 | 3 |
| Digits for letters, 100% | 3 | 21 | 7 | 3 |
| Spaced letters, 30% | 8 | 21 | 5 | 3 |
| Spaced letters, 100% | 3 | 10 | 2 | 0 |
| Symbols inside words, 30% | 8 | 21 | 7 | 3 |
| Symbols inside words, 100% | 3 | 21 | 7 | 3 |
| Invisible characters, 30% | 13 | 21 | 9 | 2 |
| Invisible characters, 100% | 13 | 21 | 9 | 2 |

## First set (out of 40 and 40)

| Message form | Scams caught, before | Scams caught, after | False alarms, before | False alarms, after |
| --- | --- | --- | --- | --- |
| Plain messages | 31 | 38 | 2 | 0 |
| Look-alike letters, 30% | 28 | 38 | 2 | 0 |
| Look-alike letters, 100% | 13 | 39 | 1 | 0 |
| Digits for letters, 30% | 28 | 38 | 2 | 0 |
| Digits for letters, 100% | 13 | 39 | 1 | 0 |
| Spaced letters, 30% | 27 | 37 | 2 | 0 |
| Spaced letters, 100% | 12 | 23 | 1 | 1 |
| Symbols inside words, 30% | 27 | 38 | 2 | 0 |
| Symbols inside words, 100% | 12 | 39 | 1 | 1 |
| Invisible characters, 30% | 31 | 38 | 2 | 0 |
| Invisible characters, 100% | 31 | 38 | 2 | 0 |

The “after” scores here are flattering, because this set was used to fix the rules.

## SMS Spam Collection

| Messages | Flagged before | Flagged after |
| --- | --- | --- |
| Ordinary messages (4,827) | 1,140 (23.6%) | 183 (3.8%) |
| Spam (747) | 138 (18.5%) | 137 (18.3%) |

The spam in this collection is mostly British advertising from the 2000s, such as ringtones and prize lines. Our rules look for Indian payment fraud, so a low number is expected here and is not a goal. The first row is the useful one. It shows how often ordinary chat is disturbed.

## What we learned

1. The largest gain in false alarms came from fixing our own mistake with short messages, not from a paper.
2. Letter tricks used to defeat the rules. Now most of them make no difference.
3. Spacing out **every** word still works against us: 10 of 24 scams are caught. Such text is hard for people to read too, but it remains a gap.
4. Disguised genuine messages cause a few more false alarms, as paper 8 predicted.

## Still wrong

Scams the rules miss in the held-out set:

- “I sent you a request of 8,000, just accept and put your PIN to get the money.”
- “Papa, my phone broke … transfer 12,000 for my exam fee today.”
- “Forward the 6 digit code you got to keep the account.”

Genuine messages wrongly flagged:

- “Share the ride PIN 4417 with the driver.”
- “I like that hotel, let us book it for the trip.”

We left these as they are. Fixing them now would turn the held-out set into a practice set.

## Limits

- The sets are small. With 24 messages, one message is worth about four percentage points.
- We wrote the test messages ourselves, with AI help, and the same helper wrote the rules. Real scams will be more varied, so expect lower scores in real use.
- Paper 8 found that rewording defeats AI models more often than letter tricks. We did not test rewording.
- The new protection against hidden instructions has automated tests for the marking itself. It has not been tested by attacking a live Gemini model.

## Run it again

```powershell
cd backend
.venv\Scripts\python -m evaluation.run --missed
```

To add the public collection, download the [SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) as a tab-separated file and add `--sms path\to\file`. We used the copy in https://github.com/justmarkham/pycon-2016-tutorial.

## Next experiments

1. Collect real messages, with consent and with personal details removed, and have two people label them.
2. Repeat the test with Gemini switched on and compare.
3. Test reworded scams.
4. Send hidden-instruction attacks to the live app, with and without the marking.
