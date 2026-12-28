---
title: Separate weights for four king zones
date: 2026-12-28
area: evaluation
status: open
---

## Why

A piece is worth something different next to a castled king than next to one in the open. Mirroring the board helped, so knowing more about the king may help again.

## What we tried

The network keeps a separate set of input weights for each of four zones the king can be in. Same data, same steps and same hidden layer. The network file is four times larger, and more king moves force a full recalculation.

## Result

Training.

## What next

If it wins, try eight zones. If it loses, the extra weights may need more data or longer training.
