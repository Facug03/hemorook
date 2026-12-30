---
title: Tests that reach a verdict
date: 2026-12-30
area: testing
status: kept
evidence: two-fixes, scale-material, simpler, middlegame-time
---

## Why

Most of our hours on a clock went to matches that ended without a verdict.

## What we tried

We went back over every match we had recorded, and simulated what other rules would have done with the same results.

## Result

- Our bounds were not what this log said. The match runner counts them in normalized Elo, and on a clock 10 of those are only about 5 plain ones. So we were asking for proof of very small gains, which takes many more games.
- A match on a clock now uses bounds of 0 and 20, about 0 and 11 plain. It stops after 5,000 games, and the side the test leans to then decides. In the simulation this halves the hours and accepts about as many good changes as before.
- Changes that leave the speed alone play with fixed positions, now up to 20,000 games. Such a match takes about an hour, and finds small gains far more often than before.
- Playing with fewer positions, stopping won or drawn games sooner, or tying games to processor cores would save very little.

The price is that a change worth 3 or 5 Elo on a clock is still missed more often than not.

## What next

Give networks of different speeds a number of positions in proportion to their speed, and check it against matches whose result on a clock we already know.
