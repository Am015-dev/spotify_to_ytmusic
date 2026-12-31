# Scenarios, LAB and robot checks
[Back to the map](../PLAYBOOK.md)

## What he decided
- "the lab tests are extremely stupid, not finding any bugs" (13 Oct).
- "better checklists and tests, less playing the game and waiting for hours" (13 Oct).

## Why
"Element visible" passes on a broken game.

## How
1. For each ask write `?scn=<id>` in the game's `scn.js` first (`shell/gx-scenario.js`, example `munch/scn.js`), see it fail, then fix. Every game has at least `<prefix>-board` and `<prefix>-zoom`.
2. A scene counts if it acts with real taps, asserts the outcome in the engine in `verify(before, after)`, ends in a valid next state (no stuck state over 8 s), and `scripts/scenario-mutate.js <slug>` kills at least 90 % of the mutants.
3. Free checks in `gx-scenario.js`: no console error, no 404, no text under 11 px or clipped, no covered button. Known faults go in `GXS.known` and HANDOFF.md.
4. Run: `cd games-src && SCN_SLUGS=<slug> node_modules/.bin/playwright test --project=phone`.
5. Item for the owner: `add-update.py <game> "headline" "item" --check "what to try" --scn <id>`.
6. LAB (test mode) is inlined by build-all; `scripts/lab-test.js` checks it (`shell/LAB.md`, `lab/BRIEF-scenarios.md`).
7. `scripts/qa-bot.js` walks a whole game by taps: not used while working since 30 Dec (6.17).
