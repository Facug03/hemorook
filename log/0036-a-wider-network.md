---
title: A layer twice as wide
date: 2026-12-30
area: evaluation
status: kept
evidence: net-wide
---

## Why

A second batch of our own games gave a small gain, so the network itself had become the limit. In our matches Stockfish looks at one position for every five of ours, and still wins: judging better is worth more than looking at more.

## What we tried

The same network with 1,024 units instead of 512, trained on exactly the same positions for the same number of steps. It is the first one trained on the graphics card, which made it a forty-minute job.

## Result

A clear gain in under a thousand games, although the engine looks at 13% fewer positions per second on the desktop. The error fell by 5 to 6%, both on Lichess positions and on our own. Earlier networks lowered it on our own games and hardly moved it on Lichess positions.

The network file doubles to 1.6 MB. On an Apple M1 the engine loses 23% of its speed, almost twice as much, and the first games there against Stockfish show no gain.

## What next

Play many more games against full Stockfish, and make the evaluation faster. Meanwhile, double the layer again and see where the lost speed starts to cost more than the better judgement. The website is no longer a limit: if the network grows a lot, it can have a smaller one.
