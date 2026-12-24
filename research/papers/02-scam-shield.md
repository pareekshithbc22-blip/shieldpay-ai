# Scam Shield: Multi-Model Voting and Fine-Tuned LLMs Against Adversarial Attacks

| | |
| --- | --- |
| Authors | Chen-Wei Chang and others, 2025 |
| Link | https://arxiv.org/abs/2511.01746 |
| What we read | Full text, through a reading tool |

## The question

Can cheap checks and an expensive AI model work together, so the AI is used only when it is needed?

## What they found

- Four small classifiers vote first. If they do not all agree, a fine-tuned language model decides.
- On rewritten scams the combination reached 0.90 accuracy, against 0.87 for the language model alone.
- It also cut the time for 1,200 messages by a little more than half.

## Limits to keep in mind

The authors say the comparison with commercial models is not like for like, because only their own model was trained for the task.

## What it changed in ShieldPay AI

- It supports our order of work: fast rules first, AI after that.
- We did **not** copy the voting classifiers. Training them needs a large set of labelled Indian messages, which we do not have.
