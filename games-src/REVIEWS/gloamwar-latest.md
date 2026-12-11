# Strict review: gloamwar (Basileia), LIVE page

- Build: https://am015-dev.github.io/spotify_to_ytmusic/gloamwar/ md5 `79136149eeb4de525ec58fae8c6e40f4` (identical to repo games/gloamwar/index.html), reviewed 2026-12-10 18:42-18:48 UTC
- Engines: WebKit iPhone 15 (touch taps, ?fx=1) and Chromium PC 1366x768 (?fx=1). Contact sheets from the live build.
- Played: title, story intro, campaign map, chapter 1 card + briefing, turns 1-2 on PC and turn 1 on phone (dice, relic walk, Watch hunt, corruption, rival turn), rulebook, 40 random taps. No end screen reached in the session (chapter 1 needs 10 turns).
- Console: 0 page errors, 0 console errors on both engines.

## Scores (0-10)

| | Score | Evidence | Reason |
|---|---|---|---|
| (a) understandable turn | 5 | gloamwar/pc-empty-tray-prompt.jpg, wk-hunt-cryptic.jpg | Prompts guide each tap, but the Watch hunt dice, the corruption track and why the relic did not visibly move are never explained; "Pick up a glowing die" shows for ~5 s with an empty tray during the rival turn. |
| (b) real decisions | 4 | wk-board-dim-yellowbox.jpg | Chapter 1 is "tap the hand": one die type, one target, the hint tells you each tap. |
| (c) challenge | 6 | wk-rulebook-drag.jpg | 40 random taps made no progress (they opened the rulebook and stalled); could not verify a loss inside the session. |
| (d) rules consistency | 6 | wk-rulebook-drag.jpg, pc-done-ambiguous.jpg | Rulebook says "Drag a die onto a glowing place", the game is tap-tap; a "Done" button sits under the selected die and reads as "use this die". |
| (e) stability | 8 | errors log | No errors or stuck states in either engine; only the misleading transient prompt. |
| (f) looks like a game | 6 | gloamwar-phone-sheet.jpg | Board art and pieces are good, but the three top tracks are hairline tick strips with a yellow box glued over "Relic road". |
| (g) layout quality | 5 | wk-board-dim-yellowbox.jpg, phone flags | Yellow rectangle overlaps the Relic road track on every screen; track labels flagged 15px on PC; the phone board is dimmed dark during play; empty brown band under the dice tray. |
| (h) animation/camera | 6 | chromium-16/17 (not committed) | Camera pans to the relic and to new heroes; the relic walk itself shows only footprints, the figure does not visibly step. |
| (i) PC layout | 3 | pc-dead-space.jpg, gloamwar-pc-sheet.jpg | In play the board is clipped at the left edge while a 320px empty sidebar holds one line of text; in the sheet states the board fills ~25% of the width. |
| (j) consistency | 7 | both sheets | Fonts, panels and buttons are coherent across menus, story and board. |

Gameplay avg 5.8 · Visual avg 5.4 · **Overall 5.6**

**PLAYABLE ON PHONE: yes; LOOKS LIKE A GAME: yes; CHALLENGING: no (not shown in chapter 1)**

## Findings (most severe first)
1. VISUAL - PC layout wastes the screen: board cropped at the left, right sidebar ~25% of the width almost empty (pc-dead-space.jpg). Fix: fit the board to the left 75% and put the dice tray + hint in a compact column, or scale the board to fill height.
2. BUG/VISUAL - A solid yellow rectangle sits over the "Relic road" track on every screen, phone and PC (wk-board-dim-yellowbox.jpg). Looks like an unpositioned marker/highlight. Fix in the top-track (t2road) render.
3. DESIGN - Watch hunt panel is unexplained: six red dice, two 6s outlined, icons, "tap its dice" (wk-hunt-cryptic.jpg). A new player cannot tell why they were found or what it costs. Fix: one line "Two 6s = found: +1 corruption" in the panel.
4. BUG - During the rival turn the hint reads "Pick up a glowing die to act" with no dice in the tray for ~5 s (pc-empty-tray-prompt.jpg). Fix: show "Night Court is acting" until the player's dice are dealt.
5. RULES - Rulebook page 3 says drag dice onto the table; the game teaches tap-die then tap-target (wk-rulebook-drag.jpg). Fix: rewrite the rule text to the tap flow (or mention both).
6. DESIGN - "Done" under a selected die reads as "confirm this die" but ends the action phase (pc-done-ambiguous.jpg). Fix: label it "End turn" and move it away from the die.
7. VISUAL - Walking the relic moves only footprints and the track; the relic figure stays put, so the main action has no visible result on the board. Fix: animate the hooded figure along the step (or say "hidden: only the track moves").
8. VISUAL - Phone board stays dimmed (dark overlay) during normal play, making region colours muddy (wk-board-dim-yellowbox.jpg vs PC). Fix: lift the dimmer outside spotlight steps.
9. DESIGN - Chapter 1 has no decision: one die face, one target, a hand pointer for every tap. Add a second meaningful choice (e.g. walk vs hide, or two routes with different Watch risk) by turn 2.
10. VISUAL - Corruption/Goal tracks are tick strips with no numbers; 15px labels flagged too small on PC (gloamwar-pc-flags). Fix: show "1/12" numbers and 16px+ labels on PC.
11. VISUAL - Phone: empty brown band under the dice tray (~90px) while the map is cropped above. Fix: give that height to the board.
12. VISUAL - Rulebook bottom text is cut by the dotted divider on phone (wk-rulebook-drag.jpg). Fix: scroll area padding.

## What improved since the previous review
- No previous strict review of gloamwar exists (first row in SCORES.csv), so nothing can be compared.
- Observed strength to keep: zero console errors and no stuck states across both engines.
- Observed strength to keep: random tapping makes no progress in chapter 1, consistent with the claimed random-win cut, but not proven here.
