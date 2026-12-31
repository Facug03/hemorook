---
title: Keep time for the delays to come
date: 2026-12-30
area: search
status: kept
evidence: clock-30-moves, clock-50, clock-100
---

## Why

The bot lost a game on Lichess on time, in a position it judged almost even. The game had no increment and went past a hundred moves. Every move lost about a quarter of a second on its way to Lichess, although the engine thought for a hundredth.

## What we tried

The engine took that delay off the clock once, for the current move. When the increment does not cover the delay, it now also sets aside time for the moves to come, up to half of what is left.

The first version of this, in 0.4.1, was not enough: the bot ran out of time again, after 141 moves. Setting aside nine tenths of the clock instead of half made games last longer, but the engine then hurried in every game without increment, even with no delay to speak of. It lost more than it won against the engine without the rule, and so did a version that saved for 50 moves instead of 100.

Now it saves for 30 moves, up to eight tenths of what is left, and expects 10 thousandths of a second of delay unless told otherwise. A distant server is not the engine's business: whoever runs it sets `Move Overhead` to the delay they have.

## Result

With 20 seconds a side, no increment and almost no delay, the rule loses nothing. Every loss on time in that match was by the engine without it. The versions that saved for 50 and 100 moves were stopped early, both behind.

By our arithmetic, a game of three minutes without increment lasts about 155 moves on our distant server before the clock runs out, with the setting raised to 700. It was about 100 before any of this, and 138 with 0.4.1. The bot has lost such games at 133 and 141 moves.

Games with an increment longer than the delay are planned as before.

## What next

A game long enough still runs out. A server closer to Lichess would remove most of the delay.
