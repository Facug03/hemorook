---
title: Set the goal: match Stockfish on equal time
date: 2026-12-28
area: testing
status: open
---

## Why

Every opponent so far was held back in some way. The clearest question is how Hemorook does against Stockfish with the same clock and nothing else in the way. The goal is an even score.

## What we tried

Full Stockfish 19 joins the opponents that every version meets, 100 games on one processor core each. The earlier limit of 40,000 positions a move held it back only on some moves at this speed, so it is close to this test but not the same.

## Result

The tuned version is the starting point. It loses clearly, but it draws many games and wins a few. The figures are on the strength page.

The score is almost the same as against the limit of 40,000 positions, so at this speed that limit hardly matters.

## What next

Play it with every version that follows. Repeat it with more time per move, where Stockfish should gain the most.
