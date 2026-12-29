---
title: Learn from our own games
date: 2026-12-29
area: evaluation
status: kept
commits: 70008f9
evidence: net-own
---

## Why

Two networks in a row had a lower error and played no better. The positions we train on come from human games and their analysis. The search meets different ones, often with a piece hanging or a side far ahead.

## What we tried

A new program plays the engine against itself, from eight or nine random moves, with 5,000 positions per move. It keeps the quiet positions, with the score the search gave and how the game ended. A check of the first batch found only legal positions, and scores that agree with the results.

About 98 million of these positions were shuffled into the 253 million from Lichess. The network keeps its shape and trained for the same 600,000 steps, on the desktop.

## Result

A clear gain at the same speed, and the test needed few games to see it. On Lichess positions the error barely moved. On positions from our own games it fell by more than a third, and by more than half with fewer than ten pieces.

That explains the two networks that did not play better: the error we were watching was measured on positions the search seldom meets.

## What next

Measure every later network on both kinds of position. Then play a new batch of games with this stronger network, train on more of them, and also let the network learn from how each game ended.
