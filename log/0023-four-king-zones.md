---
title: Separate weights for four king zones
date: 2026-12-28
area: evaluation
status: rejected
evidence: net-zones4, net-zones4-nodes
---

## Why

A piece is worth something different next to a castled king than next to one in the open. Mirroring the board helped, so knowing more about the king may help again.

## What we tried

The network keeps a separate set of input weights for each of four zones the king can be in. Same data, same steps and same hidden layer. The network file is four times larger, and more king moves force a full recalculation.

## Result

It loses. Its validation error is lower, but in games it is clearly weaker than the network without zones.

A second match gave both the same number of positions per move, which leaves speed out. There they came out about even, so the extra weights add little or nothing. They do cost speed: about 8% alone, and between 10% and 20% with five engines running at once, as in our matches. The likely cause is that a network four times larger no longer fits well in the shared cache.

## What next

Eight zones are not worth trying now. Come back to this with more data or a longer training, and check it at equal positions first.
