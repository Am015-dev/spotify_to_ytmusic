# Wickdeep: G3 vision critic round 3, 2026-12-20 (build of f45feab7, includes 5226a50c)

Shots: staged build over http, Chromium, 2048x1146 and 390x763: ?scn=wd-title, wd-board (pick two), wd-move, wd-attack (decision), wd-jend-win3, wd-jend-lose, lesson 1 via startTutorial(). No page errors. Font sizes measured in the DOM. End cards are scenario-forced (no real played-out end).

## Scores

| Row | PC 2048 | Phone 390 | Note |
|-----|---------|-----------|------|
| Layout | 7 | 7 | Phone pick screen: board now about 480px tall (was 300), hand about 35%, hero bar gone. PC unchanged, still has empty hex rows |
| Legibility | 7 | 7 | Phone: card names 13px, stats 16px, instruction 15px, nothing under 13px. PC: 16px bars, 14px card notes |
| Clarity of state | 8 | 8 | One instruction line, glowing target, lesson bubble clear of its card |
| Feel | 8 | 8 | Title, art and end cards strong |
| Phone | - | 7 | Round-2 board and text defects fixed; two LOW left |

Verdict: PASS. Every row >= 7, no HIGH, no MED.

## Round-2 defects

1. Phone card text under 13px (MED): FIXED. Measured: names 13px, stat rows 16px on wd-board; 18px stats on wd-attack. Cost: the small notes ("makes Light", "lost after use", "uses Light: +1") are dropped on phone (font-size 0), so a card's side rule is not shown there (see LOW A).
2. Phone board cramped (MED): FIXED. Pick screen hex area is about 480px, hand is 2 rows of 5 below it, hero bar hidden. wd-attack hand collapses to the two action cards plus a hero strip; both cards and every option (Attack, Move, Jump, the 2/2 pair buttons) fully visible, glowing sword clear.
3. "Test: ..." label (LOW): FIXED. Not drawn in any shot.
4. PC hand cards small with empty hex rows (LOW): NOT FIXED (see LOW B).
5. Defeat card text on busy art (LOW): PARTIALLY FIXED. Subtitle is readable on a dark wash now, but the "SCENARIO 1 . THE CANDLE CELLAR" kicker still sits over the hero's face and the goblin (see LOW C).
6. PC Start button narrow (LOW): left as is.

## Lesson moment

Phone: bubble ("1/7 Pick two cards") at the top, glowing Candle Guard card with ring fully visible below it, board visible. PC: bubble bottom left, clear of party panel and the target. Pass.

## Decision moment

Phone wd-attack: Toll and Echo Step shown whole, all options reachable, 44px+ targets. Pass.

## Remaining LOW defects (none block)

A. Phone drops "makes Light / lost after use / uses Light" notes. Fix: show them as a one-letter chip (L, X) under the stat row, or show full text in a long-press tooltip.
B. PC: bottom hand cards about 130px wide with a dead band under the board and 2-3 empty hex rows in the camera fit. Fix: scale hand cards to about 20% of board height (about 220px wide) and crop the camera to occupied hexes plus 1 ring.
C. PC defeat/win kicker over art. Fix: put the kicker and title on a 60% dark gradient strip, or move the kicker below the art.
D. PC card side notes are 14px (bar is 16px at >= 1024). Fix: set .card-note to 16px or raise the card width first (ties to B).
