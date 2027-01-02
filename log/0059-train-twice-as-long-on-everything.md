---
title: Train twice as long on everything
date: 2027-01-02
area: evaluation
status: kept
evidence: net-long-1, net-long-1-clock
---

## Why

The fifth batch of our own games gained with a fixed number of positions and nothing on a clock. The training still took the same 600,000 steps as when there was half as much data, so each position was seen fewer times than before.

## What we tried

The same network, trained for 1,200,000 steps instead of 600,000. It saw every game we had: the fifth batch and a few more hours of games from the laptop and the small server. Our own games are now 59% of the 617 million training positions. The training took about six hours on a desktop graphics card.

## Result

A clear gain against the version in use, with a fixed number of positions and on a clock. The size and the cost per position are the same, so the gain is all in the judgement. Both tests stopped as soon as they were sure, so the true gain is probably a little smaller than the one shown.

Two things changed at once, the length of the training and the last of the data. We did not separate them: the network before this one had nearly the same data and no gain on a clock, which points to the longer training.

## What next

The same training with smaller numbers in the first layer, which makes the engine think faster. It is already running.
