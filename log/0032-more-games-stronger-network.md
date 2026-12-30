---
title: More games, played by the stronger network
date: 2026-12-29
area: evaluation
status: kept
evidence: net-own-2
---

## Why

Our own games gave a clear gain. They were played by the older network, and they were just over a quarter of the training positions.

## What we tried

The same program played again with the new network, for seven hours on the desktop, and gave 70 million positions. They joined the 98 million of the first batch and the 253 million from Lichess, so our own games are now about 40% of the total. A network of the same shape trained on all of them, for the same 600,000 steps.

First we let every search finish the iteration it had started, instead of stopping at a fixed number of positions. At the same depth it gave about three percent more positions, not worth another setting, so it was dropped.

## Result

A gain, clearly smaller than that of the first batch. On positions from our own games the error fell a little more, by 6%. On Lichess positions it barely moved.

The match started from the engine without the repairs of the same day, which do not touch the network.

## What next

A second batch gives less than the first, so before a third one comes the shape: a layer twice as wide, trained on these same positions. After that, let the network learn from how each game ended too.
