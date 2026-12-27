---
title: Keep null move pruning
date: 2026-12-27
area: search
status: kept
commits: 5a0a069
evidence: nmp
---

## Why

If a position is still good after giving the opponent a free move, it is probably not worth a full search.

## What we tried

The engine against itself with the technique switched off.

## Result

It earns its place. These matches switch one technique off in the finished engine. The gains do not add up, because the techniques overlap.

## What next

Its reduction was set by hand and has not been tuned.
