# phishing_catcher

| | |
| --- | --- |
| Link | https://github.com/x0rz/phishing_catcher |
| Licence | GPL 3.0 |
| Version we read | Commit `089208e`, 8 December 2020 |

## What it does

Watches newly issued website certificates and gives each name a suspicion score.

## What we learned from the code

Points are added for cheap endings, risky words, random-looking names, many hyphens and brand names with one letter changed. Look-alike letters are converted before any comparison.

## What we used

The order of work: convert look-alike letters **first**, then compare with brand names. Before this change, `ѕbi.co.in` with a Cyrillic “ѕ” was marked as odd but not named as a copy of SBI.

## What we did not use

No code was copied. Its licence would require our whole project to use the same licence. We also left out the randomness score, because many honest Indian company names look random to it.
