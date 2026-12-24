# confusable_homoglyphs

| | |
| --- | --- |
| Link | https://github.com/vhf/confusable_homoglyphs |
| Licence | MIT |
| Version we read | Commit `c18e47d`, 2 January 2024 |

## What it does

Finds letters from other alphabets that look like English ones.

## What we learned from the code

It separates two questions: does a word mix alphabets, and is any letter easy to confuse? A word written fully in Greek is fine. One Greek letter inside an English word is not.

## What we used

That separation. Our code leaves real Russian or Greek messages alone and changes letters only when the rest of the message is English.

## What we did not use

The library itself. It covers thousands of letters. We wrote a short table of the ones that look the same on a phone, so the app needs no extra package.
