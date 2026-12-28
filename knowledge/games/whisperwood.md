# Whisperwood

Play: [Whisperwood](../../games/whisperwood/index.html)
State (28 Dec): live, v3; oldest news note 2026-12-27 (first day live not known).

## What it is
A shy creature hides on one hex and each keeper knows one true clue. Ask, cross out, and search first; there is a daily wood and a journey of twelve woods. Kind: deduction on a hex map.

## Look
A painted hex wood. Why: from the shelf text; no owner verdict found.

## What the owner said
- Nothing about this game found in our notes (28 Dec).

## What works
- Live; daily wood, guided first game, journey. Rules play complete (28 Dec).

## Open or missing
- Most missing: The owner's answer on using our own map tiles.
- Printed puzzle cards and map layouts are replaced by our own; tiles are exchangeable in content/tiles.json.
- Content (COMPLETE.md, 28 Dec): plays complete; the 54 printed puzzle cards and the map layouts are replaced by our own puzzles and maps

## Where to start reading
- Folder `games-src/whisperwood/`.
- Read: rules-notes.md, COMPONENTS.md, DESIGN.md, laws.json, src/, proof/; 2 test files (*test.js).
- Code map: `games-src/scripts/find.sh --maps`. Content count: `games-src/coverage/whisperwood.md`.

## Finding for other games
A new game needs src/scn.js with at least two scenes, or the deploy refuses it (HANDOFF 28 Dec 02:55).
