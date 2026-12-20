# Tidewake G3 vision critic, round 2

Build: build-all tidewake --no-check, staged, Chromium 2048x1146 and 390x763 (touch). Shots: title, start board, tile choice, mid-game, lesson "Lay a current", win and defeat cards (defeat on phone only; PC defeat not reached, PC win card checked instead).

## Scores (1-10)
| Row | PC 2048 | Phone 390 |
|---|---|---|
| Layout | 6 | 7 |
| Legibility | 8 | 8 |
| Clarity of state | 8 | 7 |
| Feel | 8 | 8 |
| Phone | - | 7 |

Verdict: NOT PASS. No HIGH left, but PC layout is still 6 (right panel about 60% empty, result and lesson cards pinned top right far from the board).

## Round 1 defects
1. HIGH phone lesson card covers Turn/Place: FIXED (card docks above the board, tray and dock fully visible; it hides board rows 1-2 though, see MED 1).
2. HIGH phone defeat card clips text: FIXED (banner gone, "You were sunk: reason" visible, buttons in a footer). Last standings row ("Cobalt: afloat") is half under the footer, LOW.
3. MED Lessons pill over Crews: FIXED in the dock, Lessons hidden inside lessons. NEW: during play the pill floats over the board top right and covers a junk/"Stop" marker (see MED 2).
4. MED PC right panel empty: NOT FIXED. Tray is vertically centred, but about 60% of the panel is still dark teal, and the Sunk/Win cards sit in the top corner.
5. MED PC title narrow: FIXED (centred, full-width buttons). Lower half of the screen is still plain dark, LOW.
6. MED turn chip clipped: FIXED on PC and phone.
7. MED PC lesson bubble far from target: NOT FIXED. "Your start / Tap a gold mark" bubble is at x=1870, the mark is at x=1066 (about 800px); the lesson card is top right while the target is bottom left.
8. LOW risk text contrast: FIXED (light red/pink readable).
9. LOW pre-turn gap: NOT FIXED. Phone "Your turn: the dice roll first" still has about 90px empty above the Goal strip; PC same.
10. LOW tagline size: FIXED enough (readable on PC).

## MED
1. Phone lesson card covers board rows 1-2 and the top numbers. Fix: make it a one-line strip (title + one-line rule + Hint/Restart icons) or minimise to a chip after 3 s.
2. Phone, floating Lessons pill sits on the board top-right during normal play and covers a junk and its Stop marker (seen at turn 4-5). Fix: hide `.gxst-q` pill when the dock Lessons button is visible (it is a duplicate).
3. PC, panel empty (as round 1 #4). Fix: put the last 3 events and a larger current-tile preview in the empty area, or anchor the cards (bubble, lesson, result) at the tray, not the top corner.
4. PC lesson/help bubble far from its target (as round 1 #7). Fix: place the bubble next to the glowing target (left of the board edge is free at x 1066-1146 only; use the board's right margin or the arrow-to-target with a drawn line).

## LOW
- Phone, Goal strip under the tile choice is cut by the dock (about 15px hidden) when a choice is open. Fix: reduce tray gap or make the Goal strip a chip next to the turn line.
- Phone title: "Quick game" button is half width and left-aligned while Story is full width. Fix: make it 100%.
- Phone defeat, last standings row partly under the footer, add a bottom padding of the footer height.

## Good
Light-red risk text, one-line instruction, tile choice row with star/check badges, "This way: 2% risk" line, Sunk card with red mark on the board, Defeat card with Rewind as primary, You win card with standings, lesson card with Hint/Restart. No console errors.
