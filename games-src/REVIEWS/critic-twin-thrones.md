# Critic G3: Twin Thrones (vision, 2048x1146 and 390x763)

## Scores (pass bar: every row >= 7, no HIGH) => FAIL (1 HIGH)
| Row | Wide | Phone |
|---|---|---|
| Layout | 6 | 6 |
| Legibility | 8 | 6 |
| Clarity of state | 7 | 5 |
| Feel | 7 | 7 |
| Phone overall | - | 6 |

Build: build-all twin-thrones --no-check, served over http (staging needs the media/ folder copied from games/twin-thrones or art is blank). Shots: title, ?scn=tt-board, ?scn=tt-select, ?scn=tt-result, lesson 1 (board tour, steps 1 and 2), lesson 2 (wonder draft).

## Defects
HIGH
1. Phone wonder draft hides what each wonder is worth and costs. DOM: each `[data-pick]` is 107px tall with overflow hidden, content is 171-217px, so only the name shows ("Sky Tomb"). The lesson says "worth 9 points" and the hint says "each wonder lists what it is worth", but the player cannot see it. Fix: on phone (<= 600px wide) stack the 4 wonders as 4 full-width rows (art left 30%, name + reward + cost chips right), or make `[data-pick]` height:auto with a 1-column grid and let the board scroll. Never clip the reward line.

MED
2. Wide wonder draft: each card is ~700px tall but the art is only ~250px, leaving two dead teal bands (above and below the art) inside every card. Fix: cap card height (max-height ~ 520px) or scale the art to fill (object-fit: contain, bigger, align centre) and put name/reward/cost directly under it.
3. Wide draft and lesson 1: the right "Your move / Wonder draft / Tap a glowing card" dock is ~520px wide and nearly empty, and repeats the instruction line already at the top ("Say it once"). Fix: hide the dock when the one-line status is shown, or put the last-3-events list in it.
4. Dead band at the bottom in lesson mode: wide y > 1038 (108px) and phone y > 655 (108px) are flat teal with nothing in them. The game does not use the space the lesson dock reserves. Fix: when no lesson card is docked (lesson 1 tour shows a bubble only), release the reserved dock height; or put the goal line in it.
5. Lesson 1 step 1 (wide and phone): the bubble sits on top of the player's own city strip (cards and hand pile are hidden under it), arrow touches the pyramid frame. It does not cover the pyramid, but it covers a region the tour will name later. Fix: place the step-1 bubble on the empty top-of-board area (wide: above the pyramid, arrow down to the top card; phone: below the war track).
6. Wide lesson 1: the pyramid shrinks to 4 cards in a 1100x670 frame (about 25% of its area used) and the board is not centred against the 2048 width (left 210, right dock 1530). Fix: scale the tour pyramid up (cards at the same size as the full game, ~120x155) so it reads as the real board.
7. Phone dock "Your move / Wonder draft / Tap a glowing card" costs ~100px of height and text is ~12px (below the 13px phone floor). Fix: drop the dock text on phone (the top line already says it) or raise it to 13px+.

LOW
8. Phone lesson 1 step 2: the bubble covers the left half of the bottom row of cards (Timber Stand, Pony Pen names hidden) while pointing at the glowing top cards. Fix: put it above the pyramid on this step.
9. Wide board: pyramid + HUD use ~1100 of 2048px; the wood side bands are empty. Acceptable, but the cards (123x155) could be 15% larger since the board frame has ~100px spare vertically only at the sides.
10. Result screen: "Full score" is a collapsed link and the headline carries the reason ("won by war"). Good. The two lines of grey text under it are small (about 14px) and low contrast on near black. Fix: lift to #cfd8dc and 16px on wide.
11. Wide title: the art banner is only 350px wide on a 2048 screen (title block uses ~17% of the width). Fix: scale the title column to ~640px on >= 1600px screens.

## What works
- Phone board: 5 rows of cards fully visible, glowing takeable cards are clear, cost chips readable, war track clear. Select state shows Build / Sell / Wonder with costs in one row.
- Phone title: one primary button, difficulty as one segmented row, 8 secondary buttons in one style. Cleaner than before.
- Lesson 2 card is docked at the bottom, not over the choices; all 4 wonders are visible without scrolling on phone (rows are just clipped, see 1).
- Result screen is calm, one primary button.
- Lesson 1 pointer: arrow touches its target in the shots taken.

## Fix order
1 (phone clipping) first, then 4 and 3 (free space), then 2, 5, 6.
