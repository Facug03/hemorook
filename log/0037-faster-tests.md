---
title: Learn more from each hour of games
date: 2026-12-30
area: testing
status: kept
---

## Why

A network now trains in an hour or less, and the match that judges it can take ten. Playing is the slow part.

## What we tried

We read how Stockfish and four other open engines test, and measured four of their habits on our desktop. The opening files were compared by giving the same engine 30% more positions a move than itself, 2,000 games with each file.

## Result

- Eight games at once instead of five. Each engine is 11% slower, and the machine looks at 43% more positions in all. With twelve it gets worse again.
- A fixed number of positions a move, with no clock. 2,000 games take under eight minutes, where the clock needs hours. It is only fair to changes that leave the speed alone, so networks of different sizes still need the clock.
- Won games stop earlier. In the games of the last match this saves 6% of the time and changes no result.
- Uneven openings, where one side starts better and each opening is played with both colours. A quarter fewer games were drawn, but they told the two sides apart no better than the even ones. That was in very fast games, which end in a draw less often than ours with a clock. Stockfish's own tests, with many more games, favour the uneven ones, so we use them.

The clock also drops from 10 seconds a game to 8, as in three of the four engines. The matches against Stockfish on the strength page keep their old rules, so that versions stay comparable.

## What next

Go back to the seven search techniques that never got a verdict.
