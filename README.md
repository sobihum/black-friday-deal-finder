# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/sobihum/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/sobihum/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayFinds — a Black Friday and Cyber Monday deal finder with 48 real deals our agent found and checked on 28 November 2026: each deal names its product, store, sale price, usual price, discount, a link to the store, when its price was checked, where it was read, and an honest signal (new low, strong deal, or routine sale) with the evidence behind it. Search and filter by category, store, and discount; sort by biggest discount, lowest price, or new lows first.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the site is static files under app/ and works with no network request.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>

## Dataset notes

48 real deals, verified on 28 Nov 2026 across 10 stores. Signal split: 13 NEW LOW / 34 STRONG / 1 ROUTINE. Honest caveat: 42 of the 48 links go to a store search page rather than the direct product page, because several stores blocked direct product fetching — the prices themselves were still verified against the live store pages.
