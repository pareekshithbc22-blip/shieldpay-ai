# Risks, Limits, Privacy and Security

## Risk register

| Risk | Likelihood | Impact | What reduces it | What remains |
| --- | --- | --- | --- | --- |
| A scam is marked safe | Medium | High | Rule floor, unknown links never rated safe, “not a guarantee” on every safe result | New scams with no known signs |
| A genuine message is marked as a scam | Medium | Medium | Rules ignore advice such as “never share your OTP”; evidence is shown | Awareness messages that quote many scam phrases |
| A message tries to instruct the AI | Medium | High | Marked text, a warning sign for orders to the AI, read-only tools, minimum score | A clever message may still weaken the AI’s explanation |
| The AI states something false | Medium | High | Verdict uses collected evidence, sources are shown, no source means Search results are discarded | Wording can still be wrong |
| Free quota runs out | High | Medium | Fallback model, then built-in rules | Less detailed answers |
| False user reports | Medium | Medium | Marked unverified, small weight | No moderation yet |
| Personal data is stored | Low | High | Automatic removal before saving | Unusual names can be missed |
| Official domains or rules change | Medium | Medium | Kept in one file, `app/registry.py` | Needs regular review |

## Known limits

- It cannot prove who owns a UPI ID, phone number or company.
- The number in a phone call can be faked, so number type is only a hint.
- The payee name inside a QR code can be faked.
- Most of the interface in other languages is translated by AI and can contain mistakes. Some evidence details stay in English.
- Legal and recovery advice is general. It does not replace a lawyer, the bank or the police.

## Where data goes

| Data | Stored | Sent out |
| --- | --- | --- |
| Message text | In the local database, anonymised | To Google Gemini if a key is set, with OTP, PIN, card, Aadhaar and PAN numbers hidden |
| Screenshot | No | To Google Gemini if a key is set, as it is |
| Chat | No | To Google Gemini, with the same numbers hidden |
| Interface text | Yes, translated | To Google Gemini, once per sentence and language |
| QR picture | No | No. It is read in the browser. If the browser cannot open that type of picture, the app’s own server converts it |
| Rescue plan | In the browser only | No |
| Link domains | In the local database | To DNS, RDAP and WHOIS services. A short link’s own service is contacted |
| Company and trick names | Yes | To Google News |
| Speech | No | Handled by the browser, which may use its maker’s online service |

Google may use content sent on the free tier to improve its products.

## Security measures

- The API key is read only by the backend and is listed in `.gitignore`. Never share `.env` or put it on GitHub.
- The server listens on this computer only, unless `START-PHONE.bat` is used. Then anyone on the same network can open the app, see saved checks and use the Gemini limit.
- Suspicious pages are never opened.
- Uploads are size-limited, checked and re-encoded, which removes metadata.
- Search text is passed to SQLite as parameters.

Before a public launch, add HTTPS, rate limits, report moderation, a privacy notice and a review against India’s data protection law.
