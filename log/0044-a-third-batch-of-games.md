---
title: A third batch of our own games
date: 2026-12-31
area: evaluation
status: kept
evidence: net-own-3, main-v12-040, main-v12-040-slow
---

## Why

The network now has twice the units, so it has room to learn more. The second batch had been played by a smaller and weaker network.

## What we tried

The engine played itself for another five and a half hours on the desktop with its current network, and gave 45 million positions. With 5 million left from an earlier run, our own games are now 46% of the 472 million training positions. A network of the same shape learned from all of them for the same 600,000 steps, in an hour on the graphics card.

## Result

A gain. Both networks cost the same to run, so the match gave each side a fixed number of positions per move.

On the clock, the engine with this network then beat the last release, 0.4.0. That match also counts the faster evaluation and the scores that shrink as pieces leave, which had shown no gain of their own against that release. A match with almost four times the clock found a gain too, so it holds when the engine thinks longer.

The error on Lichess positions went up by 5% and the network still plays better. That measure had already misled us before. It does not say much about how well a network plays.

## What next

Batches still help, so keep playing them. After that, let the network learn from how each game ended too.
