---
title: Mirror the board by the king
date: 2026-12-27
area: evaluation
status: kept
commits: 2a65669
evidence: net-mirror
---

## Why

An attack on a king looks much the same on either wing, but the network has to learn it twice.

## What we tried

Each side now sees the board flipped, when needed, so that its own king is always on the left half. The network keeps its size and every position teaches both wings. The same code allows separate weights for each zone the king is in.

A check against an independent calculation caught the trainer ignoring those zones, before any long run used them.

## Result

The mirrored network wins, by a small margin. Its validation error is lower and it runs at the same speed, so the gain costs nothing.

## What next

Try four king zones, with separate weights for each. They need a larger network, so a larger download on the site.
