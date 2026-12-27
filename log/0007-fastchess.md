---
title: Follow the usual testing recipe
date: 2026-12-27
area: testing
status: kept
commits: f28f311, 49c9916
supersedes: 0006
---

## Why

The Chess Programming Wiki recommends sequential tests (SPRT), a public opening book, and each opening played twice with colours reversed.

## What we tried

fastchess replaced cutechess-cli, and the 8moves_v3 book replaced our own openings. A gain has to pass an SPRT with bounds 0 and 10 Elo.

## Result

fastchess also noticed that the engine sometimes played a move other than the last one it had reported. That did not affect play, and it is fixed.

## What next

The matches are fast, 3 seconds plus 0.03 per move. Search changes can behave differently in longer games, so close calls need a slower second test.
