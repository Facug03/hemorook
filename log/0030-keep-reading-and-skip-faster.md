---
title: Drop skipped moves once, and keep reading commands
date: 2026-12-29
area: speed
status: kept
---

## Why

Two other AI models reviewed the code. They found real problems that do not change how the engine plays.

## What we tried

Once the search decides to skip the remaining quiet moves, it now takes them out of the list in one pass. Before, it still picked each one, scanning all the rest every time, only to throw it away.

An unknown command during a search used to stop the engine from reading, so a later "stop" never arrived and an endless search never ended. Unknown commands are now ignored, as the protocol asks, and a test covers it.

## Result

About two percent faster on the training computer, over sixteen runs of each version taken in turns, with exactly the same positions searched.

## What next

The same reviews point at two small flaws that do change the play: how the engine decides that its position is improving after a check, and a better move that can get lost when time runs out. Each gets its own match.
