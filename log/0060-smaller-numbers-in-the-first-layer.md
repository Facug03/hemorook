---
title: Smaller numbers in the first layer
date: 2027-01-02
area: speed
status: kept
evidence: small-1-clock
---

## Why

Nearly all of the network is its first layer, 786 thousand numbers of 16 bits. The engine reads some of them for every position, and they do not fit in the fastest caches. In 8 bits they take half the room.

## What we tried

First we cut the numbers of the network in use, where 12% were too large for 8 bits. It lost almost every game. So we trained the same network again, on the same positions and for as long, with a limit on those numbers from the start. Only 3% of them end at the limit.

With the same search, 8 bits make the engine about 10% faster on an Apple laptop and 4 to 6% faster on a desktop.

## Result

A clear gain on a clock against the network trained without the limit. It is more than we expected from the speed alone, and the limited network even judges the held-back positions a little worse. The match was short and stopped as soon as it was sure, so the true gain is probably smaller. A longer match against release 0.6.0 is running.

The network file is now half the size, 0.8 MB, and so the engine and the page in the browser are smaller too.

## What next

Train again with the newest games, now that a position costs less. A wider network lost before because of its cost, so it deserves another look.
