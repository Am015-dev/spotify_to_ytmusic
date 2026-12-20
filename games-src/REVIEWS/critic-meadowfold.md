# Meadowfold G3 vision critic (2026-12-20): PASS, no HIGH defect

| layout | legibility | clarity of state | feel | phone |
|---|---|---|---|---|
| 7 | 8 | 8 | 7 | 7 |

Pass bar (every row >= 7, no HIGH): met. Build: build-all meadowfold --no-check, served over http, Chromium 2048x1146 and 390x763 (touch),
0 page errors. Shots: title, board (pockets), choice (token taken, hexes glow), undo (token placed, Undo + End turn live, Undo then clears it),
end (75-61 and 81-61 results, computer-vs-computer fast run) and end board.

## What works
- Title: one primary, one secondary, options folded away; reads at both sizes.
- Board: one instruction line ("Tap a pocket: take all 3 tokens."), glowing legal hexes are unmistakable, held token ringed, Undo and End turn
  sit beside the hand and enable only when valid.
- End panel: clear winner line with the reason, per-category table, one red primary (Play again), no overlap with the score pills.

## Defects
- MED, pc layout: ~280 px dead green between the cards column (x 0-575) and the valley (x 830-1690); the valley is about 840 px of 2048 and
  the pocket/hand tray (576 px wide) hugs the bottom-left, far from the valley where the eye and hand are. Fix: centre the layout (cards
  column + tray in one left block max 640 px, valley block width ~46vw with margin auto) or move the tray under the valley.
- MED, phone layout: valley is ~270 px wide and ~240 px tall on 390x763, with ~100 px empty above the tray and the 3 icon buttons floating
  left of it. Fix: scale the valley to fit width minus the rail (about 330 px) or move the rail into the top button row so the valley can use
  the full 358 px width.
- LOW, copy: end title reads "You wins" (ui.js showResults, seat named "You"). Use "You win". Seen in the computer-vs-computer run; a human
  win hits the same string.
- LOW, pc: empty-valley state (before the first placement) is a 5x5 sheet of identical cream hexes with no hint what terrain goes where;
  the instruction line is the only cue. Fix: faint terrain-type dots on legal hexes after a token is picked up are already there; add one faint
  bag token silhouette in the first empty hex.
- LOW, pc: the cards column ("Your cards" empty box 174 px wide) wastes the lower-left 450 px; show rival cards or the scoring summary there.
- LOW, phone: end panel hides the pills behind a dimmed layer so scores are readable only in the table (fine), but the top pill text clips
  under the overlay edge ("You 81" half faded). Acceptable.

Review only; no game code changed.
