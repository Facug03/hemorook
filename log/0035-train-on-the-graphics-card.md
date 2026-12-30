---
title: Train on the graphics card
date: 2026-12-30
area: tooling
status: kept
---

## Why

The trainer runs on the processor because, for a small network, that was four times faster than the laptop's graphics card. The network then doubled in width twice. At 1024 units the desktop fell to about 300 thousand positions per second: more than nine hours for one training.

## What we tried

The training step, rewritten in Blood and OpenGL compute shaders. The Linux driver already includes both the interface and the shader compiler, so it needs no library and no installation.

One detail makes it fast. Many positions change the same weights at once, which graphics cards do badly. So the processor first lists, for each row of weights, the positions that use it, and the card then adds up each row by itself.

## Result

About 2.7 million positions per second on a mid-range card, nine times the processor. It is not an approximation: with the same seed, both trainers report the same error for more than forty thousand steps, up to rounding.

The old trainer stays. It runs anywhere, and it is the reference that proves the new one right.

## What next

Training was the reason to keep networks small. Now the limits are the speed of the engine and the amount of data.
