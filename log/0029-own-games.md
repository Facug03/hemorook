---
title: Learn from our own games
date: 2026-12-28
area: evaluation
status: open
---

## Why

Two networks in a row had a lower error and played no better. The positions we train on come from human games and their analysis. The search meets different ones, often with a piece hanging or a side far ahead.

## What we tried

A new program plays the engine against itself, from eight or nine random moves, with 5,000 positions per move. It keeps the quiet positions, with the score the search gave and how the game ended. A check of the first batch found only legal positions, and scores that agree with the results.

## Result

Generating.

## What next

Train the current shape on a mix of both sources. Compare it with the current network first at equal positions, and then on the clock.
