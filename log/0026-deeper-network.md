---
title: Add two small layers at the end of the network
date: 2026-12-28
area: evaluation
status: rejected
evidence: net-deep, net-deep-nodes
---

## Why

The network goes from its large first layer straight to the score, so it can only add up what it sees. Strong engines put a few small layers in between, which let one feature change the meaning of another.

## What we tried

The two halves of the first layer are multiplied together, and then 16 and 32 units come before the score. The network file grows by less than a tenth. The training steps and the data stay the same.

A test compares the trainer's gradients with slopes measured numerically, and another compares the fast evaluation with a plain one.

## Result

It loses clearly. Its validation error is much lower, on the same positions and inside the engine too, but in games it is far weaker than the current network.

A second match gave both the same number of positions per move. There the deeper network came out slightly ahead, within the margin. So it does not judge positions enough better to pay for its speed.

The speed was hard won. The 32-byte dot product of Blood 0.0.25 is not inlined, and the first version searched three times fewer positions. The 16-byte one is inlined. Skipping inputs that are zero, and storing neurons that tend to be off together side by side, helped again. The best version still searches almost a third fewer positions than the current network on a desktop processor.

This is the second network with a lower error that plays no better, after the one with king zones. A lower error on our data says little about strength by itself.

## What next

Come back to small layers with more or different data, and check them at equal positions before working on speed. Data from our own games is the idea to try first.
