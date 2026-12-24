# Fraud-R1: A Multi-Round Benchmark for Assessing the Robustness of LLM Against Augmented Fraud and Phishing Inducements

| | |
| --- | --- |
| Authors | Shu Yang and others, 2025 (ACL Findings) |
| Link | https://arxiv.org/abs/2502.12904 |
| What we read | Most of the full text, through a reading tool |

## The question

Do AI models hold firm when a fraudster keeps building trust, adding urgency and playing on emotions?

## What they found

- The benchmark has 8,564 cases in English and Chinese, covering five types of fraud.
- The best of 15 models resisted about 93% of cases. The weakest resisted about 39%.
- Fake job offers were the hardest type, and most models did better in English than in Chinese.

## Limits to keep in mind

It covers only English and Chinese. An AI model marked the answers.

## What it changed in ShieldPay AI

- The language gap made us test Hindi written in English letters. The old rules missed all four such scams in our first set, so we added patterns for them.
- It is the reason our test messages include several job and task scams.
