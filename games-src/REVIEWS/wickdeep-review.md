# Wickdeep: independent review (2026-12-19 16:00 UTC)

Build: `python3 build.py` in games-src/wickdeep, md5 0c83e963d1079d29e39f5223e74310b8.
Chromium, real touch taps (phones) and mouse clicks (PC) at 390x763, 375x553, 360x640, 1366x768. Played: intro, title, Start, a
follow-the-glow bot through tutorial rooms 1-3 (rat, two heroes, victory screens) and ~200 taps into the first campaign mission
(rounds 1-5, 4 monsters, damage, rest, lose-card-to-ignore-damage). Opened Log, Rules, Table, Menu (Game/Sound/Help). Only 3
screenshots read; the rest is DOM measurement. No page errors at any size. Not reached: mission defeat / campaign end screen.

## Verdict: FAIL (layout 5, pc 5; looks/decisions/challenge/motion/consistency 6; bar is 7 on every row)

| Row | Score | Evidence |
|---|---|---|
| understand | 7 | The glow guide never lost the player: 0 covered targets in ~260 taps, each step has one line ("Step 2 of 2: tap the glowing boot to walk", "take 1 damage and keep your cards: tap Take it"). But a bubble covers the card half it explains, and room 1 forces a dead tap ("nothing to hit from here, but this half must be played"). |
| decisions | 6 | Real choices exist (card pairs, rest vs play, lose 2 cards to ignore damage, shove). In the guided rooms the glow picks for you, so a first session shows few. |
| challenge | 6 | Following only the glow, the two heroes fell to 2 HP and 1 HP by round 5 of mission 1 (4 monsters, 10/8 HP), so pressure is real. No difficulty choice visible on the title. |
| rules | 7 | Rules panel (~5k chars, glossary of Poison/Wound/Stun...), Table panel, keyword tips, lessons. But Lessons is buried (Menu > Help > Learn to play) and unreachable from the title (see defect 1). |
| stability | 7 | 4 sizes, ~260 taps, intro, 3 rooms, campaign map, mission: no JS errors, no stuck state (guide idle never > 2 s). Top bar blocked on the title screen. |
| looks | 6 | Title art, hero token, wood board and card art are good. Tutorial board is zoomed to one hero; no foes or exit in view until walking. Painted exit is cut by the bubble/zoom box. |
| layout | 5 | 375x553: board 247px (45% of height), hand card detail text 11px (<13). 390x763 board 395px (52%). Hint bubble sits over the hand and Go button (shot g-390, turn1-390). Title overlay (`div.ov#start`) covers the whole top bar. |
| motion | 6 | Monster turns wait ~2-3 s each ("Mire Rat turn: watching... tap the board to speed up"), 4 monsters = long dead time per round. Tutorial strip text flips between "Turns play out" and the next step every tap. |
| pc | 5 | 1366x768: hand tray is 1070x531 and ends at y=1027 (viewport 768), card "Hot Wax Hurl" bottom at 776 (cut); board only 803x428 (56%). Table/Menu/Rules glossary text 13-14px (<16 at >= 1024). Top bar and "Take it" buttons 40px tall. |
| consistency | 6 | "Rules" on PC vs "How to play" on phone; top-bar buttons 40px (PC) / 44px (phone) / Skip-Next 48px / Go 52px; panel tabs 14.08px vs buttons 13px. Roster of four portraits on the title (UI-BAR rule 7 says none). |

gameplay 6.6, visual 5.6, overall 6.1.

## Top 5 defects

1. Title screen blocks the top bar: `div.ov#start` is over Table/Log/How to play/Menu (elementFromPoint at each button centre returns the overlay, 390 and 1366), yet the text says "Lessons and a new campaign: Menu (top right)". A real tap/click on Menu does nothing before Start.
2. PC layout does not fit 1366x768: tray 1070x531 runs to y=1027, a hand card ends at y=776, board is 803x428 offset x=270; panels (Table, Menu, Rules glossary) use 13-14px text where UI-BAR wants 16px.
3. Guide bubbles cover what they explain: the "Stuck"/"Initiative"/"Light" tip sits on the top half of the hand cards and on the 1st/2nd/Go row (g-390, turn1-390); UI-BAR rule 10 wants a bubble beside the target. Also a forced dead tap in room 1 ("this half must be played") breaks rule 11.
4. Small-phone board and text: 375x553 board 247px, card detail text 11px ("range 3 · uses Wind", "makes Wind", "+1 XP"), zoom box and goal chip over the board (7% and 6% of it).
5. Monster-turn dead time and shifting prompt line: 2-3 s per monster, 4 monsters per round, tap-to-speed-up hint only; the one-line strip changes meaning mid-turn ("Turns play out: watching..." then back to a step).
