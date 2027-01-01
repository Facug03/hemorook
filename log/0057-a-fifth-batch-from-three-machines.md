---
title: A fifth batch of our own games, from three machines
date: 2027-01-01
area: evaluation
status: rejected
evidence: net-own-5, main-v16-060
---

## Why

The fourth batch showed no sign of an end to the gains, so the next question is how far more games can take the same network.

## What we tried

The desktop, the laptop and the small server played at the same time and gave 72 million positions, the largest batch so far. Some of those games used the network that learned from the fourth batch, and some also the tuned search. Our own games are now 58% of the 598 million training positions. The network has the same shape and learned with the same recipe.

## Result

With a fixed number of positions per move it was a clear gain, as large as the last one. On a clock, against release 0.6.0, it was no gain at all. The two engines differ only in the network, and both networks cost the same to run, so we expected the two matches to agree.

One of them was lucky, and we cannot tell which. Games are played on a clock, so that match decides and the old network stays. Four games of the clock match were lost on time, three of them by the new network, all close together and by less than a tenth of a second. We suspect that the laptop was busy for a moment. They are too few to change the result.

## What next

The training takes the same 600,000 steps as when there was half as much data. Train for longer on all the games, including the newest ones, and measure that network in both ways before keeping it.
