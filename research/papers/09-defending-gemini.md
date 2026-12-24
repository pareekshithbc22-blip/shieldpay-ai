# Lessons from Defending Gemini Against Indirect Prompt Injections

| | |
| --- | --- |
| Authors | Chongyang Shi and others, Google DeepMind, 2025 |
| Link | https://arxiv.org/abs/2505.14534 |
| What we read | About the first 60% of the text, through a reading tool |

## The question

What did Google learn from attacking its own model with hidden instructions?

## What they found

- A more capable model is not automatically a safer one.
- Defences that look strong against fixed attacks can fail when the attacker adapts.
- A clear warning next to the untrusted text was the strongest outside defence they tested. Several layers together worked better than one.

## Limits to keep in mind

The work is about assistants with access to private data. Our tools can only read public information.

## What it changed in ShieldPay AI

- We use layers: marked text, a written warning, tools that only read, and a minimum score that the AI cannot lower.
- We say openly that marking reduces the risk and does not remove it.
