---
title: Smaller scores as pieces leave the board
date: 2026-12-29
area: evaluation
status: kept
evidence: scale-material, scale-material-2
---

## Why

In lost games on Lichess the engine often noticed too late that it stood worse. Other engines shrink the score as pieces come off, so that the side ahead keeps them and the side behind trades.

## What we tried

The score is multiplied by a factor that falls with the knights, bishops, rooks and queens left on the board.

## Result

The first match, on the clock, stayed slightly ahead. It was stopped before the test could tell, because the network it was measured on had just been replaced.

The second one used the 1,024-unit network and a fixed number of positions a move, which allows many more games. This time the test found a small gain. The change costs no measurable speed, so it should hold on the clock too, but no match on the clock has confirmed it with this network.

## What next

Tune the numbers of the factor together with those of the search.
