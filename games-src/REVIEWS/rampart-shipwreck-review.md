# Rampart & Vine + Shipwreck Isle: independent review (2026-12-19 15:37 UTC)

Review only. No game code changed. Fresh builds: `carc/game/rampart.html` (md5 `2540d9f2…`) and `rc/shipwreck.html` (md5 `d545180f…`),
served next to the live `games/<slug>/` media, models and music. Chromium only (phone 390x763 and 375x553 with touch, PC 1366x768 with mouse).
Screenshots are in the reviewer's scratchpad (names below). Not visible to the owner unless copied.

What was played (real taps through Playwright):
- **Rampart**: title > Play vs computer > "New here?" > Play now. About 115 of my turns over 4 games on phone and PC: place tile, confirm,
  follower or skip, then the rival's turn. One game ran to 13 tiles left (rival 23, me 8; another run rival 8, me 0). Lesson 1 at 375x553,
  How to play, and the result window (opened from the console, `showResult()`, because the full-game run stopped when my test server timed out).
- **Shipwreck**: title > Play > "Play anyway". Day 1 by hand (two pawns sent to explore, then "Plan it"), the whole day resolution, the
  night "Only 1 food for 2 castaways" choice, a reroll choice and a cloud choice, into day 2 and day 3. Tutorial at 375x553. Rules. PC 1366x768
  for one day. End screen opened by setting `G.over` in the console, then "See how it ended". **I did not reach a real end in either game.**
- 0 page errors in any run.

## Scores (SCORES.csv columns, 1-10, strict; bar is 7 on every row)

| Row | Rampart | Shipwreck | Evidence |
|---|---|---|---|
| understand | 7 | 6 | RV: one clear line ("Turn, then place on a glow"), glowing spots, follower spots labelled town/road/field. But empty spaces inside the valley are dark brown squares that look like blank tiles (`rvend-s325`). SW: five Continue taps before the first decision; the tutorial tip reads "Pick a pawn, then a glowing place. shows a good plan." (a word or icon is missing, `swles-s3`); top chips are icons + bare numbers. |
| decisions | 7 | 7 | RV: where to lay, which feature to claim, or keep the follower. SW: who goes where, one pawn (risky roll) or two (safe), who eats when food is short, keep the roll or spend determination. |
| challenge | 7 | 6 | RV: the rival beat a simple glow-following player clearly (23-8, 8-0). SW: not proven. "Plan it" plans the whole day for you and I never reached a win or loss. |
| rules | 8 | 7 | RV: How to play is 10 short bullets, all correct for the tile-laying rules (`rvrules-r1`). SW: a clear 5-step turn, but the panel opens with tip On/Off/Reset settings that belong in Menu, and has a "Simplified here, on purpose" section (`swrules-r1`). |
| stability | 8 | 7 | Both: 0 page errors, no softlocks. SW: "Start day" does nothing while a pawn is unplaced (it only changes the status line); on the title the 4 top-bar buttons are under the title panel (hit-testable at y=0 but not visible, `sw-ph-end`). |
| looks | 6 | 5 | RV: the title and table art are lovely, but the field tiles are one flat repeated grass texture, roads are pale stripes and the dark holes look like tiles. SW: about 80% of the map is unexplored hexes, drawn as blurry grey swirls with black blobs (`swpc-s6`). Revealed tiles, portraits and the end art are good. |
| layout | 6 | 5 | RV PC: the board sits off-centre and its bottom row is cut by the screen edge, with Skip floating on top of the tiles (`rvpc-s6`). On phone the follower view zooms so far that the board is cut at the right (`rvp-final`). At 375x553 the lesson panel covers the tile and the follower spots (`rvles-s3`, UI-BAR 10). SW: the PC dock is mostly empty parchment (UI-BAR 6). At 375x553 the tip banner covers the glowing hexes and "Plan it" is cut off at the bottom. The Explore chips cover the hex numbers (`swd-s3`). |
| motion | 6 | 6 | RV: tile drop and camera pans, but the camera jumps hard between turns. SW: +1 floaters, weather card, night darkening. Neither is bad, neither stands out. |
| pc | 6 | 5 | RV: the board is big, but it is cut off and two thirds of the screen is empty table. SW: the map fills the left side but the right dock is empty. On the title, "New here?" is a 974px-wide stretched button frame (UI-BAR 3) and the real "Play" button is a small 84px chip (`sw-pc-end`). |
| consistency | 7 | 5 | RV: one button family. The title has two competing primaries ("New here?" is bigger than "Play vs computer"). SW: rope-frame buttons, flat white boxes (Auto/Skip), gold chips, dark round icons and black On/Off boxes all on one screen family. The end screen has 4 equal buttons and no primary. |

Averages: Rampart gameplay 7.4, visual 6.2, overall 6.8. Shipwreck gameplay 6.6, visual 5.2, overall 5.9.

## Verdict
- **Rampart & Vine: FAIL.** Looks 6, Layout 6, Motion 6 and PC 6 are under 7. The gameplay rows all pass.
- **Shipwreck Isle: FAIL.** Understand, Challenge, Looks, Layout, Motion, PC and Consistency are under 7.

## Top 5 defects (both games)
1. **SW unexplored hex art** (`rc/three3d.js` or the flat-map painter, map tiles): blurry grey swirls with black blobs cover most of the island at
   every size. Replace them with a crisp "fog/unknown" tile in the same painted style as the revealed tiles.
2. **RV board layout on PC and phone** (`carc/game/src/bf.js` `endView`/`ensureGlowVisible`/`placeOverlay`): the board is cut by the bottom and
   right edges, Skip sits on top of the tiles, and the follower zoom hides the context. Fit the board inside the safe area and dock Skip in the
   hand tray.
3. **Lesson/tip panels cover the target** (RV `coach.js`/`tutor.js` lesson box at 375x553; SW tip banner `tutor.js`): this breaks UI-BAR 10.
   Make it a bubble next to the target. Also fix the broken SW tip text "…glowing place. shows a good plan."
4. **SW title and dock** (`rc/shell.css`/`ph.css`, `ui.js` dock): the stretched 974px "New here?" frame, a tiny Play button, top-bar
   buttons hidden under the title panel, and an empty PC dock (show whose turn, the one line, the main action and the last 3 events). Use one
   button style per role.
5. **RV empty valley squares and plain tiles** (`bf.js` `renderGround`, `paint.js`): the dark brown holes read as blank tiles, and the grass
   tiles are a flat repeated texture. Make holes clearly empty (lighter, dashed edge) and give field tiles some variety (hedges, trees, farms).

Also seen: SW needs 5 Continue taps before the first decision of the game (UI-BAR 11 spirit). RV asks "New here?" again after the player
already picked "Play vs computer" (one pointless tap).
