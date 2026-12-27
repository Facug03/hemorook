---
title: Pack move scores, and the endless loop that came with it
date: 2026-12-27
area: speed
status: kept
commits: 5a0a069
---

## Why

Choosing the next move to search touched two arrays for every candidate.

## What we tried

Score and move now share one number. The first version scored the moves again each time a bad capture was put off, and in some positions never finished.

## Result

A flag stops the second scoring. The packed version searched about 15% more positions per second, but on a busy machine, so take that figure as a hint.

## What next

Engines under test now run with a time limit. One stuck process from this bug went unnoticed for 19 minutes and spoiled later measurements.
