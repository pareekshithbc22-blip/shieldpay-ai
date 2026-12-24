# dnstwist

| | |
| --- | --- |
| Link | https://github.com/elceef/dnstwist |
| Licence | Apache 2.0 |
| Version we read | Commit `3413953`, 15 April 2025 |

## What it does

Creates every likely fake version of a website name, then checks which ones exist.

## What we learned from the code

The class that builds the fakes has one short method for each trick: swapped neighbours, doubled letters, missing letters, look-alike letters, a different ending and more.

## What we used

The idea of two tricks we were missing: swapped neighbours (`pyatm.com`) and doubled letters (`payttm.in`). Our version works backwards. It starts from the suspicious name and asks which brand it copies (`is_slip` in `backend/app/agents/link.py`).

## What we did not use

No code was copied. Missing letters are not used for five-letter brands, because “grow” is an ordinary word and not a copy of “groww”.
