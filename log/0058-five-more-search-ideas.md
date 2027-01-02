---
title: Five more search ideas that did not help
date: 2027-01-01
area: search
status: rejected
evidence: afterbest-1, tablehist-1, unsure-1, rfpline-1, nullcut-1
---

## Why

Six ideas in a row had failed, but the search numbers were tuned again after that. A tuned search may take an idea that the old one could not.

## What we tried

- Once a better move is found on the main line, look less at the moves after it.
- When the table already holds a score that is good enough, reward the quiet move behind it.
- Look deeper at positions where the evaluation has often been wrong.
- Do not stop early on the evaluation alone if the position was once on the main line.
- Try passing the turn only where the search already expects to stop.

Each played alone against the engine without it, with a fixed number of positions per move.

## Result

None passed, and none came close. That makes eleven ideas in a row without a gain.

## What next

Leave single ideas for the search alone until the network changes. The evaluation and the speed of the engine look like the better places to work.
