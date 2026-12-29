---
title: Check the clock at real time controls
date: 2026-12-27
area: testing
status: kept
evidence: clock-30, clock-40
---

## Why

Every match so far lasts seconds. Online games last minutes, and the time rules were set by hand.

## What we tried

In its first online games the bot spent most of its clock in the opening: at three minutes with two seconds per move, it had thirty seconds left by move 30. So the first test is a slower start: each move now plans for a thirtieth of what is left instead of a twenty-second, plus the same share of the increment. The match gives ten seconds per side, with increment in about the same proportion as those games.

## Result

A clear gain, and neither side lost a game on time.

Saving even more, a fortieth of what is left, lost clearly to the thirtieth. So the best value is near the one in use.

## What next

A match of minutes to confirm it.
