# Edge Cases

Unusual situations, and what the app does.

## Messages

| Situation | What happens |
| --- | --- |
| A bank’s advice, “Never share your OTP” | Not flagged |
| A warning about scams that names many tricks | Usually not flagged. A long one can still be rated Suspicious |
| A short chat such as “Ok” or “Good night” | Not flagged. Until version 6 this was wrongly rated Suspicious |
| Only a name, UPI ID or number | Suspicious, because nothing confirms it |
| Scam words written as `0TP` or `O T P` | Found, and the disguise is shown as a sign |
| A real Russian or Greek message | Its letters are left alone |
| A scam in Hinglish | Common patterns are found by the rules. Gemini covers more |
| A scam in Tamil, Bengali or another Indian language, with no AI key | Mostly missed by the rules, which cover English, Hindi, Hinglish and Kannada |
| A polite scam with no pressure and no link | Often missed by the rules. Gemini may notice it |
| “Share the ride PIN with the driver” | Wrongly rated Suspicious. Known problem |

## Links

| Situation | What happens |
| --- | --- |
| Short link such as `bit.ly` | The destination is looked up without opening the page |
| Link written as `hxxp://a[.]xyz` | Read as a normal link |
| `sbi.co.in@evil.xyz` | The part before `@` is shown to be a decoy |
| More than four links | The first four are checked, and the page says so |
| Official site that anyone can post on, such as `t.me` | Not treated as proof |
| Website is offline | Shown as a small warning, because scam sites often disappear |

## Payments

| Situation | What happens |
| --- | --- |
| QR with an amount already set | The amount that will leave the account is shown first |
| QR that sets up automatic payments | Red warning |
| Payee name “RBI Refund Cell” | Red. A name inside a QR code proves nothing |
| Investment money to an ID that is not `@valid` | Warning, based on SEBI’s rule |
| QR code that holds only text | The page says there are no payment details |

## Pictures, voice and devices

| Situation | What happens |
| --- | --- |
| Screenshot, but no AI key | The page asks the user to type the text |
| Blurred QR photo | The page asks for a closer crop |
| Camera on a phone over home Wi-Fi | Blocked by the phone’s browser without https. Uploading a photo works |
| No 3D support | A flat shield picture is shown |
| Reduced motion is switched on | Animation stops |

## Services

| Situation | What happens |
| --- | --- |
| No internet | Rules still answer |
| Gemini’s free limit is reached | Fallback model, then rules, with a notice |
| Wrong API key | The page names the problem |
| One agent crashes | The others finish, and the page says which check failed |
| A translation loses a number or a link | It is rejected and the English sentence stays |
