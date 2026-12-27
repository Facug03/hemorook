---
title: Train on all 253 million positions
date: 2026-12-27
area: evaluation
status: kept
commits: 3c773b4
evidence: net-v2
---

## Why

The network in use saw 41 million positions, about a sixth of what is available.

## What we tried

Same shape, all the data, more steps. Then a proper test against the current network.

## Result

A clear win over the old network. Validation error had stopped falling by the end, so more steps in this setup would not help.

The new network also exposed a test that relied on luck. In a zugzwang position, null move hides a mate in two until its cutoffs are verified, from depth 14 on. The test now searches deep enough to reach that.

## What next

Try a larger layer on the same data.
