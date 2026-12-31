---
title: See repetitions one move early
date: 2026-12-31
area: search
status: rejected
evidence: cycle-2
---

## Why

The engine only noticed a repeated position once it was on the board. Strong engines see it one move before, and know that they have at least a draw.

## What we tried

A table of every move that can be taken back tells, from the position keys alone, whether one move leads to an earlier position. If so, the score cannot drop below a draw.

## Result

After 10,000 games the change was slightly ahead, within the margin, and the test leaned towards no gain. It also costs about one percent of the speed, which this match does not count. A change that adds a table and a lookup in every position has to earn more than that, so it stays out.

## What next

Try it again in longer games, where repetitions are more common.
