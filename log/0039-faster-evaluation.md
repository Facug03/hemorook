---
title: Judge positions faster
date: 2026-12-30
area: speed
status: kept
---

## Why

Doubling the network's layer cost far more speed on an Apple M1 than on the desktop. Two thirds of the engine's time now goes into the network, so that is where to look.

## What we tried

- The step that turns the network's state into a score was translated badly for ARM processors, which lack the instruction it was written for. They now use a form of their own. On x86 that form is slower, so each processor keeps its best one.
- When a king crosses to the other half of the board, the mirrored state had to be rebuilt from every piece. The engine now keeps the last one it built for each half, and changes only the squares that differ.

## Result

About 11% more positions per second on an Apple M1 and 4% on the x86 desktop, over nine runs of each version taken in turns. The bench searches exactly the same positions as before, so the engine plays the same and only gets further. No match was played for it.

## What next

Smaller numbers in the first layer would halve the memory the network needs, which should help most on the desktop. One weight in eight does not fit, so that needs a new training run.
