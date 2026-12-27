---
title: Matches on an overloaded machine
date: 2026-12-27
area: testing
status: rejected
---

## Why

More games at once give an answer sooner.

## What we tried

Eight games in parallel on eight cores, while other work was running.

## Result

Four of the first 413 games of the validation were lost on time. Those games measure the machine, not the engine, so the run was thrown away.

## What next

Five games at a time, and every experiment records its time losses.
