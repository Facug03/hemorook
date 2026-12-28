---
title: Train the same network three times longer
date: 2026-12-28
area: evaluation
status: kept
commits: 4e9da68
evidence: net-long
---

## Why

Four king zones showed that a bigger network can lose in speed what it gains in judgement. Training longer costs nothing when playing.

## What we tried

Same data and same mirrored network with 512 units, for 600,000 steps instead of 200,000. It trains on a second computer, a desktop with Linux, so the matches no longer have to wait for the training.

## Result

It wins by a small margin, at the same speed. Its validation error was still falling slowly at the end.

Twelve games were lost on time, eight by the old version and four by the new one. That helps the new one by about a point of Elo, too little to change the verdict.

The new network also exposed a fragile test: null move hid a mate in two for a while in a position where having to move is what loses. The test now switches null move off there.

## What next

Train any later network this long before judging it. Three times the training bought little, so the next step is a better shape: small extra layers at the end, which cost almost no speed.
