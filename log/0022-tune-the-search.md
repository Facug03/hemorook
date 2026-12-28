---
title: Tune the search numbers by playing
date: 2026-12-28
area: search
status: kept
commits: 39141c2, b53b2eb
evidence: tune-1
---

## Why

Most of the search is controlled by numbers that were set by hand at the start, such as how much to shorten an unlikely line. Several techniques showed no clear gain, and bad numbers could be the reason.

## What we tried

All 26 numbers now sit in one table. A tuning build lets a script move them all at once, play each nudge against its opposite, and drift towards what wins. The run took 20,000 games of about a second per side. The values kept are the average of its last third, which is steadier than the final ones.

## Result

The tuned numbers win at three times the time used to tune them. The search now drops unlikely moves much sooner: it reaches the same depth in the bench after looking at a little over half as many positions.

Seven games of the match were lost on time, four by the new version and three by the old one, in short bursts when the machine was busy. They favour neither side.

## What next

Measure again which techniques earn their place, now that their numbers are tuned. Tune again after a new network, from these values.
