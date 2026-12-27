---
title: Write the trainer in Blood
date: 2026-12-27
area: tooling
status: kept
commits: 11f4458
---

## Why

The first trainer used the laptop's GPU through MLX. It reached about 270 thousand positions per second and was the slowest step of the project.

## What we tried

A trainer for the processor, in Blood, using vector instructions and all the cores.

## Result

About 1.1 million positions per second on an idle machine, four times the GPU version. The MLX trainer was removed.

## What next

Fast enough for this network size. A much larger layer could tip the balance back to a GPU.
