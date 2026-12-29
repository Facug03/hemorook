# Changelog

Every strength figure comes from a match against the version before the change, with its time control and 95% margin.
The [decision log](https://hemorook.com/log) has the whole story, including what failed.

## v0.3.0

The engine now also learns from its own games.

- **New network: +42 ± 17 Elo** at 10 seconds plus 0.1 a move, over 486 games. More than a quarter of its training positions come from the engine playing itself. Its size and speed are the same.
- **About 2% faster** on x86-64, searching the same positions: skipped moves are dropped once instead of one by one.
- **Fixed:** an unknown command during a search made the engine stop listening, so it could not be stopped.

Against full Stockfish 19 on the same clock, 5 seconds plus 0.05 a move, it drew 48 of 100 games, won 1 and lost 51.

## v0.2.0

Better use of the clock, and a faster engine.

- **Clock: +14 ± 8 Elo** at 10 seconds plus 0.1 a move, over 1,330 games. It spent too much time early and ran short later.
- **About 9% faster** on an Apple M1, searching the same positions: array bounds are checked once, not on every step.
- **Lichess bot:** it plays rated games, and looks for other bots when nobody challenges it.

## v0.1.0

First release: a UCI engine with its own search and its own neural network, trained by its own trainer, all in Blood.
