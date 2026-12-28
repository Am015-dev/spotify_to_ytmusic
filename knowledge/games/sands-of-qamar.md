# Sands of Qamar

Play: [Sands of Qamar](../../games/sands-of-qamar/index.html)
State (28 Dec): live, v19; oldest news note 2026-10-06 (first day live not known).

## What it is
You bid for turn order, sweep coloured tribes across tiles, claim land with camels and summon spirits. Every move is a small puzzle. Kind: tile and tribe tactics with bidding.

## Look
3D bazaar in a sunlit desert. Why: reworked after unreadable notes.

## What the owner said
- 19 Dec: "Game looks liek a spreadsheet not a game"; spirit cards and market hidden.
- 22 Dec: "very staged and complex", "very unreadable left menu".

## What works
- All four laws kept (LAWS.md). Complete as printed (COMPLETE.md 28 Dec).

## Open or missing
- Most missing: The owner's retest of the new table.
- Flags that play the game for you were being removed (22 Dec).
- Four laws (LAWS.md, 28 Dec): all kept.
- Content (COMPLETE.md, 28 Dec): complete

## Where to start reading
- The source folder has a short internal name: the folder that builds `games/sands-of-qamar/` (list with `games-src/scripts/find.sh --maps`).
- Read: rules-notes.md, STORY.md, laws.json, src/, proof/; 9 test files (*test.js).
- Code map: `games-src/scripts/find.sh --maps`. Content count: `games-src/coverage/sands-of-qamar.md`.

## Finding for other games
The things a player needs (market, bids, powers) must be visible without opening menus.
