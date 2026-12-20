# Wickdeep: G3 vision critic, 2026-12-20 (build of commit ff61d25f)

Shots: staged build over http, Chromium, 2048x1146 and 390x763, ?scn=wd-title, wd-move, wd-board (pick two), wd-attack, wd-jend-win3, wd-jend-lose, and lesson 1 via startTutorial().
Not reached: a real played-out end (end cards are scenario-forced). No page errors in any run.

## Scores

| Row | PC 2048 | Phone 390 | Note |
|-----|---------|-----------|------|
| Layout | 7 | 7 | PC tabletop composition is good; phone board is cramped but every card and option is visible |
| Legibility | 7 | 6 | Phone card titles/stats about 10-11px; PC fine |
| Clarity of state | 8 | 8 | One instruction line, turn strip, glowing target all read at once |
| Feel | 8 | 8 | Art, title and end card are strong |
| Phone | - | 6 | Lesson bubble hides its target; small card text |

Rows >= 7 except Legibility (phone) 6 and Phone 6. Verdict: FAIL the pass bar on phone (one HIGH, two rows at 6).

## Defects

1. HIGH, lesson bubble covers its target (phone and PC). "1/7 Pick two cards" bubble sits on top of the glowing element at the top of the screen (a glow ring peeks out right of the bubble on phone, at x~305,y~70 on PC), and on PC it also covers the Wickwarden party card header. Breaks UI-BAR rule 10. Fix: anchor the bubble on the side of the target with room (below the turn strip on phone, to the right of the party panel on PC) so no glow ring is under it; add a collision check that the bubble rect and the target rect do not intersect.
2. MED, phone card text too small. Hand cards in the pick screen (Tallow Bash, Candle Guard, ...) use about 10-11px names and stat lines, under the 13px bar. Fix: the pick tray shows 2 rows of 5; use 4 columns by 3 rows or a horizontal scroller with larger cards, font >= 13px.
3. MED, phone board is small. In move and attack the hex area is about 360px tall, the rat sits at the right edge with the grid cut by the screen edge (wd-attack), and the lower hand panel takes 45% of the screen. Fix: re-centre the camera on the lit hexes plus the hero, and shrink the card panel when no card is open.
4. LOW, phone "Test: ..." debug label overlaps the hero chip at bottom left (seen with ?scn= only). Fix: hide it unless ?dev=1.
5. LOW, PC mid-game: hand cards are small (about 130px wide) in a wide empty table strip, and the board's lower rows are black empty hexes inside the frame. Fix: scale cards to ~20% of board height, trim empty hex rows from the camera fit.
6. LOW, phone defeat card: the "Defeat" title and one-line subtitle sit on busy art; add a darker gradient behind the text.
7. LOW, PC Start button width (about 330px) is narrow against the 2048px scene; widen to ~420px.

Fixes for 1-3 would lift Legibility (phone) and Phone to 7+.
