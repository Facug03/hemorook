---
title: Train our own network
date: 2026-12-27
area: evaluation
status: kept
commits: 5a0a069, 11f4458
---

## Why

A neural network judges positions far better than hand-written rules. Borrowing a strong one would be quicker, but then the engine's judgement would not be ours.

## What we tried

A small network: 768 inputs, 256 neurons seen from each side, and eight output buckets chosen by the number of pieces. It is stored in 16-bit integers and updated move by move instead of recomputed.

## Result

It works, and tests check that the incremental and vector versions give exactly the same number as the plain one.

## What next

More training positions first. A larger layer only if it wins games, because it also makes every position slower.
