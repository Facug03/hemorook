---
title: Check array bounds once, not in every step
date: 2026-12-28
area: speed
status: kept
---

## Why

A sample of the running engine showed a third of its time in the function that updates the network after each move. Three quarters of the instructions in its inner loop only checked that no access fell outside an array.

## What we tried

Each loop now takes slices of a fixed length first. The compiler checks their bounds once and can prove the rest, so nothing becomes less safe.

## Result

About 9% more positions per second on an Apple M1, over four runs of the bench for each version, taken in turns. The bench searches exactly the same positions as before, so the engine plays the same and only gets further. No match was played for it.

## What next

The update is still the largest single cost. What is left is mostly reading weights from memory.
