# Wickdeep: strict review, 2026-12-10 18:59 UTC

- Build: LIVE https://am015-dev.github.io/spotify_to_ytmusic/wickdeep/ md5 `7b9f8c434bd56a887e5ba3e7f13cc9c3` (the repo's games/wickdeep/index.html has the same md5, so live = newest).
- Engines: (a) WebKit with the iPhone 15 profile, real touch taps, ?fx=1. Played: intro, title, lessons 1-3 (3 rounds, 2 heroes), then scenario 1 "The Candle Cellar" (setup, door, first fight), 40 random taps, Menu, Campaign map. (b) Chromium PC 1366x768, ?fx=1: intro, title, lesson 1 over 2 rounds, 10 states.
- Console: 0 page errors and 0 console errors in either engine during about 12 minutes of play.
- Sheets: wickdeep/wickdeep-phone-sheet.jpg, wickdeep/wickdeep-pc-sheet.jpg. Worst moments: wickdeep/wk1..wk6-*.jpg.
- Not reached by hand: a scenario end screen. The Victory screen was seen only on the ?scn=wd-result sheet cell.

## Scores

| # | Row | Score | Evidence | Reason |
|---|-----|-------|----------|--------|
| a | Understandable turn | 6 | wk5, sheet wd-move | The banner always says what to tap and the turn-order strip is clear, but the pixel-font chips (8/9/33/"KO?") are unreadable and an old luck card stays on the board. |
| b | Real decisions | 5 | sheet wd-picked | Which card goes first (initiative), the target and the push tile are real choices, but the banner tells you the answer ("Not needed yet: tap No") and some card halves must be played even when they do nothing. |
| c | Challenge | 4 | wk6 | The lessons are won in 1-2 rounds with no risk. In the first scenario the rats hurt, but nothing yet forced a hard trade-off. 40 random taps did not get stuck; they just opened menus. |
| d | Rules consistency | 5 | wk5 | Every foe was dead but the round went on, and a hero had to "attack" an empty room. Lesson 3 ended with no room-clear screen. Muddle showed "worst/other" cards on the attacker's own draw, which no text explains. |
| e | Stability | 5 | wk2, wk3 | No errors or crashes. But a tap that closes a tooltip also hits whatever is under it (seen twice), targets in a newly opened room sit under the hand panel, and on PC the board rescales between clicks, so a click lands on the wrong hex. |
| f | Looks like a game | 6 | sheets | The art and the PC tabletop are strong, but on phone the pixel number chips, white initiative tags and a luck card that never goes away read as debug clutter. |
| g | Layout (phone) | 3 | wk3, wk4 | In move and attack mode the bottom half of the screen is an empty dark panel while the room you need is hidden under it. Badges and tokens pile up and are unreadable. The banner covers the turn strip when it wraps to two lines. |
| h | Animation/camera | 3 | wk1, wk3 | The board is black for about 4 s after Start. The camera does not follow into a new room, and zoom-out did nothing. Tokens sit out of their hexes over neighbours. The PC board jumps in size between phases. |
| i | PC layout | 6 | wk-pc sheet | A good tabletop composition, but 606 tiny-text flags (11-12 px), the INITIATIVE header is cut by art, played cards float off-centre and big areas of table are empty. |
| j | Consistency | 5 | sheets | Serif UI, a chunky pixel font on the board and cream tooltip cards are mixed. Pill tabs overflow ("Accessibility"). |

**Gameplay avg 5.0 · Visual avg 4.6 · Overall 4.8**

PLAYABLE ON PHONE: no; LOOKS LIKE A GAME: yes; CHALLENGING: no

## Findings (most severe first)

1. **BUG**: On phone, the targets in a newly opened room are hidden under the hand panel. I opened the door in scenario 1 and the rats and skeleton appeared below the board edge; only their chips peeked out. "Tap the glowing foe", then "tap a glowing tile to shove", were possible only by tapping a 10 px sliver, and the − zoom button did nothing (wk3, shots 56-61). A player cannot see the fight. Fix: when a door opens, and whenever a lit target sits outside the visible board, re-centre the camera and zoom out until every lit hex is above the panel. The progress log says this was fixed for push tiles, but it still happens for foes in the new room. The camera and fit code is in the board module.
2. **VISUAL**: The phone screen is half wasted. In move and attack mode the panel below the board is about 380 px of empty dark brown with only a Skip button, while the board is cramped (wk3, wk5). Fix: collapse the panel to a slim action bar when no card is shown and give the height to the board.
3. **BUG**: Tap-through on tooltips. Tapping a "Tap to close" tip also hits the element under it. It opened the hex inspector twice (wk2, shots 11-12, 25-26) and once picked a hand card. Fix: stopPropagation and preventDefault on the tip close, or swallow the next pointerup.
4. **RULES**: All foes were dead but the room did not clear. In lesson 3 both rats died in round 2, yet Wickwarden still had to move and "attack" an empty room, and the game then jumped straight to the scenario briefing with no clear or result screen (wk5, shots 48-50). Fix: check the goal right after each kill and end the scenario.
5. **VISUAL**: Tokens and badges pile up. Rat tokens draw over the neighbouring hero, and the initiative tags, HP chips, star elite marks and the "P" status overlap until the hero's HP cannot be read (wk4, wk6). Fix: shrink tokens to about 80% of a hex, anchor badges inside the token, and put status icons on the HP bar rather than floating.
6. **VISUAL**: The luck (modifier) card never goes away. The flipped card and its "Hit 2 0 = 2" label stay on the board across turns and rounds, and after the room is clear. They cover hexes, heroes and the turn strip (shots 29, 45, 63). Fix: fade it out after about 1.5 s, or dock it in a corner slot. Also show "+" in the formula ("Hit 3 +0 = 3").
7. **VISUAL**: The board is black for about 4 s after Start. The first game screen shows cards and the tutorial tip over a black void until the board appears (wk1). Fix: render the board before the hand, or show a lit placeholder.
8. **BUG**: On PC the board rescales between phases. Clicking the Move half enlarges the board, so a click aimed at the exit landed on another hex and lesson 1 needed an extra round (pc shots 04-05, 08-09). Fix: keep the board size fixed across phases, or animate the change and ignore clicks during it.
9. **DESIGN**: The game plays itself for you. Every step is "tap the glowing X". The rest prompt asks each hero every round and then tells you "Not needed yet: tap No". A forced "attack" half with no target is still demanded. Fix: skip prompts that have one sensible answer, auto-resolve a no-target half, and stop the glow coaching after the lessons.
10. **VISUAL**: The pixel font on the board chips is unreadable. Initiative tags ("33", "41"), the rat's "4"/"9" and "KO?" are a blocky pixel font, half clipped, that reads as garbage at phone size (shots 30, 34, 56). Fix: use the UI font with a dark pill, minimum 12 px, and label what the second number is.
11. **VISUAL**: Card text is clipped by the art. On several cards (Hum of the Deep, Lantern Swing) the art strip overlaps the "1 Attack" line of the top half (shots 33, 55). Fix: give the action box its own row below the art.
12. **VISUAL**: Small clipping and overlaps. On the title screen the hero row is off-centre. The campaign-map quote is cut ("Find out why." loses "why.") under node 1. The INITIATIVE header is cut on PC. The PC map is clipped at the top on the wd-camp cell. The "Accessibility" pill overflows. The scroll arrow sits over card text.

## What improved since the previous review

- There is no earlier wickdeep-latest.md and no wickdeep row in SCORES.csv, so this is the baseline. Nothing can be called improved yet.
- Against the worker progress log: stability looks solid (0 errors, no dead state in about 12 minutes).
- The claimed fix for lit tiles hidden under the hand panel does not hold for foes in a newly opened room (finding 1).
