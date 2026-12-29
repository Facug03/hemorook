---
title: Smaller scores as pieces leave the board
date: 2026-12-29
area: evaluation
status: open
evidence: scale-material
---

## Why

In lost games on Lichess the engine often noticed too late that it stood worse. Other engines shrink the score as pieces come off, so that the side ahead keeps them and the side behind trades.

## What we tried

The score is multiplied by a factor that falls with the knights, bishops, rooks and queens left on the board.

## Result

Undecided. It stayed slightly ahead, but the match was stopped before the test could tell: the network it was measured on had just been replaced.

## What next

Test it again on the new network, which already judges positions with few pieces much better and may not need it.
