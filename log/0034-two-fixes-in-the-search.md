---
title: Two small faults in the search
date: 2026-12-30
area: search
status: kept
evidence: two-fixes
---

## Why

Reading the code turned up two faults. After a check, the engine judged whether its position was improving against a score that did not exist. And when time ran out while it was confirming a better move, it forgot that move and played the old one.

## What we tried

After a check, compare with the position one move further back. Keep the better move, and play it if time runs out.

## Result

No measurable change in strength. The match was stopped before it settled. By then it had ruled out a loss of more than a few points, which was the condition for keeping a repair, so both stay.

## What next

Nothing here. Repairs are kept when they cost nothing; ideas still have to win their match.
