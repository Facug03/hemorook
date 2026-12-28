---
title: Build with a recorded profile
date: 2026-12-27
area: speed
status: rejected
---

## Why

The Blood compiler can use a profile of a real run to arrange the code. Speed turns into depth, and depth into strength.

## What we tried

Record a profile of the bench, build again with it, and compare the two in turns, five runs each.

## Result

About 4% more positions per second, very steady. That is too little for an extra step, and an extra tool, for everyone who builds the engine.

## What next

Worth another look for the bot on a server, which is built once and runs for months.
