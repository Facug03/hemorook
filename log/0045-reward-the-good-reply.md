---
title: Reward the move that left nothing to answer
date: 2026-12-31
area: search
status: kept
evidence: reply-1
---

## Why

The engine learns which quiet moves work, and tries them first the next time. It learned only from moves that beat what was expected. When nothing works in a position, that says something too: the move that led there was a good one.

## What we tried

When no move improves the score, the quiet move just before gets half the usual reward.

## Result

A clear gain in a few thousand games. Each side looked at a fixed number of positions per move. The change adds one small update to positions that fail, so its cost in speed should be tiny, but it has not been measured yet.

## What next

Two more small ideas wait their turn: look less at quiet moves when the best known move is a capture, and stop early when the table alone shows a score far above what is needed.
