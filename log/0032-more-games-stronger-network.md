---
title: More games, played by the stronger network
date: 2026-12-29
area: evaluation
status: open
---

## Why

Our own games gave a clear gain. They were played by the older network, and they were just over a quarter of the training positions.

## What we tried

The same program plays again with the new network, for seven hours on the desktop. The new games join the old ones and the Lichess positions, and a network of the same shape trains on all of them.

First we let every search finish the iteration it had started, instead of stopping at a fixed number of positions. At the same depth it gave about three percent more positions, not worth another setting, so it was dropped.

## Result

Generating.

## What next

If more games keep helping, let the network learn from how each game ended too.
