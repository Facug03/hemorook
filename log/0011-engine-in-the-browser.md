---
title: Run the engine in the visitor's browser
date: 2026-12-27
area: site
status: kept
commits: 9b43363, a4e9e20
---

## Why

A server that thinks for every visitor costs money and would take processor time from the bot that plays online.

## What we tried

Blood compiles the same source files to WebAssembly. The page is generated in Blood too, and everything on it is a static file.

## Result

Same move, same evaluation and same node count as the native engine in the tests. It is slower: one thread, and about 210 thousand positions per second on a busy laptop.

## What next

It has not been tried on a real phone yet.
