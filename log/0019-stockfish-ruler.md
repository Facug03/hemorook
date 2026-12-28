---
title: Measure against stronger Stockfish opponents
date: 2026-12-27
area: testing
status: kept
---

## Why

The planned opponents were Stockfish limited to 2200, 2600 and 3000. In a trial, the 2600 level lost every game, and an opponent that never scores measures nothing.

## What we tried

The two weakest levels are gone. In their place are the highest level that Stockfish offers, and Stockfish at full strength held to 10,000 and 40,000 positions a move. Three versions of Hemorook played a hundred games against each.

## Result

The latest version comes out even with full Stockfish at 10,000 positions a move, and still loses clearly at 40,000. Hemorook has no such cap: it plays on the clock and looks at far more positions. The last two versions are too close for a hundred games to tell apart, so their direct match decides between them.

## What next

Repeat it for each release, always at the same time control.
