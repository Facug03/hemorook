---
title: Keep late move reductions
date: 2026-12-27
area: search
status: kept
commits: 5a0a069
evidence: lmr
---

## Why

With good ordering the best move is usually among the first, so later ones can be searched less deeply.

## What we tried

The engine against itself with the technique switched off.

## Result

The largest gain so far.

## What next

The reduction formula is the first candidate for tuning, since so much depends on it.
