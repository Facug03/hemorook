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

The first version of this, in 0.4.1, was not enough: the bot ran out of time again, after 141 moves. The delay is mostly distance, since the bot's server is in South America and Lichess answers from Europe, so no setting removes it. The engine now sets aside up to nine tenths of what is left, instead of half, so its last moves cost little more than the delay itself.

## Result

By our arithmetic, a game of three minutes without increment lasted about 100 moves before the clock ran out, about 140 with the first version, and about 185 now. The arithmetic matched the game that was lost. On a simulated delay, starting with 25 seconds left, the engine lasted 81 moves instead of 61.

Games with an increment, and every match we use for testing, are planned exactly as before. No match was played for it.

## What next

A game long enough still runs out. Watch for more of them.
