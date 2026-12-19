# Hollowbough + Kaiten final
1. Hollowbough "2 dead taps (2 | New here? Learn in 5 minutes)" in P>L and stale: HARNESS, not the game. After rotating, the harness remembered used targets by x,y only, so Learn (new coordinates) looked fresh and was re-tapped; its lesson panel was already open, so the re-render left the DOM identical and counted as dead. A fresh manual tap on Learn works.
2. Fix in games-src/scripts/phone-check.js (`nextCandidate`/`doMoves`): a target also counts as used by its label, so already-tapped buttons sort last after a rotation. Real dead taps (a never-tapped target that changes nothing) are still counted.
3. Staged hollowbough phone-check (GAMES_DIR=<staged>): all 6 scenarios PASS (was 4/6), errors 0.
4. Kaiten `kk-uibar` PC "Game" label: already 16px in kaiten's own skin.css (commits 83246bb8, rules at skin.css lines 55-56). Staged `kk-uibar` at 1366x768 passes with invariants on; contact sheet (pc) tiny-text flags 0. No kaiten edit needed. The sheet still shows 8 flags and 26 low-contrast cells with real media; not looked at, not part of this task.
5. Nothing deployed, no visual approval, Mainhattan Overdrive untouched.
