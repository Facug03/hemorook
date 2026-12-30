---
title: Keep time for the delays to come
date: 2026-12-30
area: search
status: kept
---

## Why

The bot lost a game on Lichess on time, in a position it judged almost even. The game had no increment and went past a hundred moves. Every move lost about a quarter of a second on its way to Lichess, although the engine thought for a hundredth.

## What we tried

The engine took that delay off the clock once, for the current move. When the increment does not cover the delay, it now also sets aside time for the moves to come, up to half of what is left.

## Result

By our arithmetic, a game of three minutes without increment now lasts about 140 moves before the clock runs out, instead of about 100. Games with an increment, and every match we use for testing, are planned exactly as before. No match was played for it.

## What next

Watch for other games lost on time.
