---
title: Add two small layers at the end of the network
date: 2026-12-28
area: evaluation
status: open
---

## Why

The network goes from its large first layer straight to the score, so it can only add up what it sees. Strong engines put a few small layers in between, which let one feature change the meaning of another.

## What we tried

The two halves of the first layer are multiplied together, and then 16 and 32 units come before the score. The network file grows by less than a tenth. The training steps and the data stay the same.

A test compares the trainer's gradients with slopes measured numerically, and another compares the fast evaluation with a plain one.

## Result

Training.

## What next

Measure how much speed the new layers cost before the match. If they win, make them skip the inputs that are zero.
