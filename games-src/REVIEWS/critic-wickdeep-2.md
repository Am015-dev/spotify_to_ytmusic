# Wickdeep: G3 vision critic round 2, 2026-12-20 (build of 2a86006e)

Shots: staged build over http, Chromium, 2048x1146 and 390x763: ?scn=wd-title, wd-move, wd-board (pick two), wd-attack (decision), wd-jend-win3, wd-jend-lose, and lesson 1 via startTutorial(). No page errors. A real played-out end was not reached (end cards are scenario-forced).

## Scores

| Row | PC 2048 | Phone 390 | Note |
|-----|---------|-----------|------|
| Layout | 7 | 6 | PC good; phone board is still a ~300px strip above a hand panel that takes about 55% of the screen |
| Legibility | 7 | 6 | Phone pick-tray card names and stat lines still about 11px; PC fine |
| Clarity of state | 8 | 8 | One instruction line, turn strip, glowing target read at once; lesson ring now sits on its real card |
| Feel | 8 | 8 | Title, art and end cards strong |
| Phone | - | 6 | Lesson fixed, but board size and card text unchanged |

Verdict: FAIL the pass bar on phone only (Layout, Legibility, Phone at 6). No HIGH remains. PC passes every row.

## Round-1 defects

1. HIGH lesson bubble covers its target: FIXED. Phone: bubble sits at the top, the glowing Candle Guard card with its ring is fully visible below it. PC: bubble moved to bottom left, clear of the party panel and slots, ring on the card.
2. MED phone card text under 13px: NOT FIXED. wd-board on phone still shows 2 rows of 5 cards with names, numbers and stat lines at about 11px. Fix: 3 columns by 4 rows (or a horizontal scroller of larger cards), card text >= 13px.
3. MED phone board cramped: NOT FIXED. Hex area about 300-360px tall, hand panel about 55%. In wd-attack the board is fine, but the grid is still cut at the right edge. Fix: re-centre the camera on lit hexes plus the hero, and collapse the hand to a peek row when no card is open (it already does this at decision time; do it for the pick screen too).
4. LOW "Test: ..." label overlaps UI: PARTIALLY FIXED. Gone from the hero chip area but still drawn at about 10px in every ?scn= run. Fix: render it only with ?dev=1.
5. LOW PC hand cards small (about 130px) with empty hex rows in the frame: NOT FIXED. Scale cards to about 20% of board height; trim empty rows from the camera fit.
6. LOW defeat card text on busy art: NOT FIXED on PC (subtitle runs over the art). Add a dark gradient behind title and subtitle.
7. LOW PC Start button narrow: not rechecked at 2048 beyond title; leave as is.

## Decision moment

Phone wd-attack: both action cards (Toll, Echo Step) and every option (Attack, Move, Jump, and the 2/2 pair buttons) are fully visible, and the glowing sword is clear. Pass.

## Fix to reach 7 on phone

Items 2 and 3 only: bigger pick-tray cards and a taller board when no card is open.
