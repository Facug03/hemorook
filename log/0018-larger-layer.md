---
title: Double the hidden layer to 512
date: 2026-12-27
area: evaluation
status: kept
commits: a30e870
evidence: net-512
---

## Why

The current network stopped improving before its training ended, which points to its size as the limit.

## What we tried

Same data and same number of steps, with 512 units per side instead of 256. It should judge positions better, but every evaluation costs more time.

## Result

The larger network wins. Its validation error is lower, and that outweighs searching about 18% fewer positions per second.

## What next

A still larger layer costs more speed for a gain that is likely smaller. Try it after profiling the evaluation, or with a network whose input depends on where the king stands.
