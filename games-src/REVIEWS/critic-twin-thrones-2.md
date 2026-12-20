# Critic G3 round 2: Twin Thrones (vision, 2048x1146 and 390x763)

## Scores (pass bar: every row >= 7, no HIGH) => FAIL (wide rows 6, 1 HIGH)
| Row | Wide | Phone |
|---|---|---|
| Layout | 6 | 7 |
| Legibility | 6 | 7 |
| Clarity of state | 7 | 7 |
| Feel | 7 | 7 |
| Phone overall | - | 7 |

Build: build-all twin-thrones --no-check into a staging dir, media/ copied, served over http. Shots: title, ?scn=tt-board, ?scn=tt-select (card chosen), wonder draft (TT_TEST.newGame, no scn exists for it), ?scn=tt-result, lesson 1 steps 1 and 2, lesson 2 (wonder draft).

## Round-1 defects
1. Phone wonder cards hide reward and cost: FIXED. Draft: all 3 cards show name, reward line and cost chips (scrollHeight 187 = clientHeight 187, nothing clipped). Lesson 2: all 4 show name, reward and cost; the bottom row's last chip row ("2 glass") sits flush on the city panel edge (see 14).
2. Wide draft dead bands in cards: PARTLY FIXED. Card 489px (was 700), art 420px, bands now ~35px above and below the art. Still visible, see 12.
3. Wide dock repeating the line: FIXED (no dock, one status line).
4. Dead bottom band in lesson mode: FIXED (board runs to the bottom, lesson card is docked and sized to content).
5. Lesson 1 step 1 bubble over the city strip: FIXED, the bubble is now off the city strip. New problem: on phone it covers the war track and science row, see 8.
6. Wide lesson 1 shrunken pyramid: NOT FIXED (4 cards, about 20% of a 1100x770 frame, see 10).
7. Phone dock text 12px: FIXED (dock gone on phone select, one action row).
8. Phone lesson 1 step 2 bubble over the bottom row: FIXED (bubble above the pyramid).
9. Wide board pyramid size: unchanged, accepted.
10. Result grey text: NOT FIXED, still ~15px mid grey, and the whole card is 415px on a 2048 screen.
11. Wide title column 350px: NOT FIXED (title art 345px wide, buttons 300px, 17% of the width).

## Defects (round 2)
HIGH
A. Wide lesson 1 (steps 1 and 2): the bubble has no arrow and floats ~80px above the cards it names (bubble bottom y 348, cards from y 430), over empty board. UI-BAR rule 10 needs an arrow touching the target. Fix: draw the arrow on wide too (anchor to the target's top edge, bubble placed directly above it, gap <= 12px), or place the bubble in the empty space beside the target with the arrow pointing at it.

MED
B. Wide draft is not centred: 3 cards span x 128-1470 of 2048 (centre 800), 580px dead wood on the right and ~190px of dead wood above and below. Fix: centre the grid (justify-content:center, margin auto) and size the cards to fill ~60% of the width.
C. Wide draft text is 14.4px for the reward line (UI-BAR: >= 16px at >= 1024px); the title is 22px, chips 19px, so the reward, the thing the player picks by, is the smallest text on the card. Fix: reward line 18px, bold, ink #fff.
D. Phone lesson 1 steps 1 and 2: the bubble covers the war track and the science row (the "Rival wins / You win" strip) and half of Pell's wonders. The tour names the war track later, so it is hidden when first needed. Fix: on phone anchor the bubble below the pyramid's top row (over the empty hex area beside the two glowing cards, which is 100px wide, too small) or shrink the bubble to 1 line and put it between the rival bar and the pyramid, pushing the pyramid down 70px (the pyramid has ~25px spare, so scale it 92%).
E. Wide lesson 1: tour pyramid is 4 cards in a 1100x770 frame (about 20% used); the frame is empty teal. Fix: scale tour cards to the full game size (123x155 -> ~190x240) so it reads as the real board.
F. Wide title: the whole title block is 345x620 on a 2048x1146 page. Fix: at >= 1600px scale the title column to ~640px (art, buttons, tagline).

LOW
G. Wide result card 415px wide, body text ~15px and grey (#b8c0c4 on near black). Fix: card 560px, body 18px #e0e6e8.
H. Phone draft: ~85px of bare wood between the last card row and the city panel when 3 wonders show. Fix: none needed, optional centre the grid vertically.
I. Phone lesson 2: the last chip row of "Stone Riddle" ("2 glass") touches the city panel border, no inset. Fix: 8px bottom padding on the draft grid or shrink the city panel while drafting.
J. Wide draft cards still carry ~35px teal bands above and below the art. Fix: align art to the card top, remove the empty header strip (the strip is the same height as the name bar of other cards).

## What works
- Phone draft now shows name, reward and cost on every card; pick targets are big.
- Phone board and select: 5 rows visible, one action row (Build pay 1 / Sell +2 coins / Wonder too costly), glowing cards clear.
- Wide board: pyramid and bars centred, status line one sentence, action row clear.
- Result: calm, headline plus reason, one primary button.
- Lesson dock is compact (600x100 on wide) and no dead bottom band.

## Fix order
A first (arrow on wide), then B, C, D, E, F, then G and the rest.
