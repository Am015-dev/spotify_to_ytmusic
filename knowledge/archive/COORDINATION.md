# Coordination (orchestrator, 11 Dec). One lead per game, lanes by file, order of work.
Rule: before editing, `git fetch && git merge`; before pushing, re-run your game's scenarios. If you must touch another lane's file, make the smallest change and say so in your commit message. Never revert another worker's commit; if it breaks your work, fix forward.

## Wildhaven (games-src/wildhaven)
- LEAD = fidelity worker (REAL-GAME-DIFF.md). Lane A (engine): rules, turn/action loop, scoring, AI, data files. Lane B (layout, resize worker): src/*.css, layout/measure code, resize test. 
- A does not restyle; B does not change rules. A tells B (note in REAL-GAME-DIFF.md "UI impact") when a rule adds or removes on-screen state; B re-checks that screen at all resize sizes before the final.
- Order: B finishes the resize fix first (small, CSS), then A continues alone on UI-visible rules.

## Basileia (games-src/gloamwar)
- LEAD = fidelity worker (REAL-GAME-DIFF.md), owns the engine. Idle workers (camera, look, hunting chapters, challenge) stay idle until it finishes; then ONE retune worker re-runs chapters-test and re-tunes limits (hunting chapters c13 c25 c31 c41 included). No chapter tuning while rules change.

## Eternal Decks, Sands, Sunglaze, Onyx, Doorkick, Wickdeep: one worker each at a time. Wickdeep still owes: contrast fix on the "Move" labels (axe), one worker only.

## Orchestrator: merges, deploys passing games, runs strict reviews after each lead reports. Workers never deploy and never message the owner.

## Worker cap (owner, 11 Dec): at most 10 workers running at once. Reviewers count. Start a new one only when one finishes.
