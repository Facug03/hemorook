---
title: Learn from the open Lichess evaluations
date: 2026-12-27
area: evaluation
status: kept
commits: 5a0a069
---

## Why

Generating positions by self-play would keep one laptop busy for a long time. Lichess publishes hundreds of millions of positions already evaluated by Stockfish, free to use.

## What we tried

The dump on lichess.org downloaded at about 0.4 MB/s. The same data on Hugging Face came at about 18 MB/s per connection. A converter in Blood drops illegal and tactical positions and packs each one in 32 bytes.

## Result

253 million usable positions in 20 files.

## What next

The labels are Stockfish's, so the network learns to imitate Stockfish. Mixing in our own games is an idea for when this source stops helping.
