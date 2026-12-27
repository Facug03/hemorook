---
title: Double the hidden layer to 512
date: 2026-12-27
area: evaluation
status: open
---

## Why

The current network stopped improving before its training ended, which points to its size as the limit.

## What we tried

Same data and same number of steps, with 512 units per side instead of 256. It should judge positions better, but every evaluation costs more time.

## Result

Training.

## What next

The match decides whether the better judgement pays for the lost speed.
