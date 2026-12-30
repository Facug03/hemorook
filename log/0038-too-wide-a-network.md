---
title: A layer twice as wide again
date: 2026-12-30
area: evaluation
status: rejected
evidence: net-wider
---

## Why

Going from 512 to 1,024 units gave a clear gain. One more step shows where the lost speed starts to cost more than the better judgement.

## What we tried

The same network with 2,048 units, trained on the same positions for the same number of steps, in just over an hour on the graphics card.

## Result

Slightly weaker. Its error on Lichess positions fell by another 4%, less than the step before, and the engine looks at 25% fewer positions per second. The two nearly cancel out.

## What next

Keep 1,024 units and make the evaluation faster. If that works, the wider network is already trained and can play again.
