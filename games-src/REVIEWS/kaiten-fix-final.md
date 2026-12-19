# Kaiten Kitchen fix, final
- Fixed (games-src/kaiten/game/skin.css only): painted drawer frame no longer adds a 3px border (border-width 0, frame width 31px = padding), so `kk-board`/`kk-zoom` PC drawers keep their 153px height; belt dishes are hidden at 1024px+ while a side panel is open, so `kk-art` has no button under `#setd`.
- Help-card "Seaweed Roll" label (`menu` x3): it only failed on a bare build.py file. On the build-all build (shelf faces injected) it passes; the real frame-art check stayed green after the border change.
- Scenarios (build-all staged build, scn-run.js runOne, invariants on): 390x763 14/14, 375x553 14/14, 1366x768 13/14. Total 41/42.
- Remaining: `kk-uibar` PC, `#setd` label "Game" is 14.4px (needs 16px). That is the 14-15px PC label work given to another worker, not touched here.
- Evidence: `build-all.py kaiten-kitchen --no-check --out <tmp>` then a runOne loop over `?scn=list` at the three sizes. Not run: WebKit, rules-test, phone-check.
