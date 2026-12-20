# Critic G3: Vale of Banners (after 0e4eadb6)

Shots: 2048x1146 and 390x763, staged build over http: title, ?scn=vb-board (board + tile modal), ?scn=vb-chain (phone estate), ?lesson=take, ?scn=vb-result.

## Scores (pass bar: every row >= 7, no HIGH)
| Row | PC 2048 | Phone 390 |
|---|---|---|
| Layout | 7 | 6 |
| Legibility | 7 | 6 |
| Clarity of state | 7 | 6 |
| Feel | 8 | 7 |
| Phone (overall) | - | 6 |

Verdict: PC passes. Phone FAILS the bar (rows at 6), no HIGH found. Do not deploy visually until the MED items below are fixed.

## Defects
- MED phone, top bar: the star (goal) button sits on top of the second score chip, and both chips lose the player names (only "0" / "2 ★" show). The flag icon also crowds the left chip. Fix: on <600px hide the star button into Menu (UI-BAR rule 4), give the two chips equal width with a 13px name + score ("You 0", "Azure 2").
- MED phone, estate tab: the storage tiles are half under the dock sheet and their labels collide ("Moot Ha" cut by the "Mine" label, tile row clipped at the right). Fix: reserve the dock height as bottom padding on the estate view and let storage tiles wrap to a second row, labels max-width 100% with ellipsis, never overlapping.
- MED phone, dock text: "Glowing spaces: +N scores now, 2/5 is region progress." is jargon and 2 lines at 13px. Fix: one line <= 8 words, e.g. "Tap a glowing space to build."
- MED PC, lesson bubble: the "Take a tile" bubble sits top right, over the dock sentence and the "1 silver" chip, about 1700px from the glowing Beacon tile. UI-BAR rule 10 wants it touching the target. Fix: anchor the bubble beside the glowing stall tile (right side, there is room between market column and board) with an arrow; move the dock sentence out of its way.
- LOW PC: right dock is cream with ~65% empty space below the chips, and the market column is 470px wide next to a 1000px board; the board could be 10% larger. Fix: cap dock height to content, or move the last-3-events list there.
- LOW PC modal: the tile card is fine, but its hex icon is a flat tan block with no art; use the tile art for the type.
- LOW phone lesson: bubble sits under the "Closed" bar, near but not touching the Beacon target; nudge it up beside the tile.
- LOW both: the "Test: ..." scenario label bottom-left overlaps the dock (test-only, ignore in prod).

## What works
- Estate cells tile cleanly on both sizes, no overlap, no horizontal scroll (scrollWidth 390).
- Modal makes the board inert and dims it; on phone all three options (two takes + Close) are fully visible, buttons >= 44px.
- Title and result screens are clean: one primary button, clear win card with score line, Play again / Look at the board / Menu.
- Stall labels stable (Joiner, Barge, Mine) and readable on PC; phone market view is readable.
