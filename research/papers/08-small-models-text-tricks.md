# On the Robustness of Small Language Models for Smishing Detection Against Adversarial Text Perturbations

| | |
| --- | --- |
| Authors | Seyed Mohammad Sanjari, Mir Mehedi A. Pritom, Maanak Gupta, 2026 |
| Link | https://arxiv.org/abs/2612.15995 |
| What we read | Full text, through a reading tool |

## The question

Which text tricks confuse small AI models that check SMS messages?

## What they found

- Six models were tested on 2,107 messages with swapped letters, added spaces, spelling mistakes and rewording.
- Letter tricks cost the most accuracy, mainly because **genuine** messages were then called scams.
- Rewording was the best way to slip a scam past the models.

## Limits to keep in mind

Only one strength of change was tested, and only in English. No defence was tested.

## What it changed in ShieldPay AI

- Odd spelling alone never raises the score in our app. It counts only when undoing the trick reveals a real scam phrase.
- Our test measures false alarms on disguised genuine messages, not only missed scams.
