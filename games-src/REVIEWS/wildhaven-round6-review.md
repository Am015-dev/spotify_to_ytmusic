# Wildhaven round 6: independent review (2026-12-19 UTC)

Review only. No game code changed. Build: `python3 games-src/wildhaven/build.py` (md5 `dee8ad3f…`, 1,140,779 bytes, 301 pictures).
Engine: Chromium (`/opt/pw-browsers/chromium`), real input (`touchscreen.tap` on phones, mouse on PC), turbo speed, sound muted.
**WebKit is not installed here**, so nothing is proven on iPhone Safari. Motion was not judged (turbo on).

What was played (Quick game, 1 rival, Normal, Full length):
- 390x763: two **full games to the result screen** (150 and 164 taps): title > Quick game sheet > starting hand (Keep) > action cards > pens, animals, sponsors > break > "Ribbon Day" result. 0 page errors.
- 375x553: one full game to the result screen (114 taps). 0 errors.
- 1366x768: one full game to the result screen (164 taps). 0 errors.
- 852x393 landscape: start of a game (30 taps).
- At each size: title, Quick game sheet, Menu, Lessons window, Lesson 1 opening, `?scn=wh-result`.
- My bot plays badly on purpose (lit targets, no strategy), so it lost each time by about 100 points. The rival plays well.
- Screenshots: `/tmp/claude-0/s/355810401542/scratchpad/shots/` (q390-*, q375-*, qpc-*, land-*, dbg-*). The driver is `rv.js` in the same folder.

## Scores (1-10, strict, bar = 7)

| Row | Score | Pass | Evidence |
|---|---|---|---|
| 1 Text size and contrast | 6 | FAIL | In play at 390 there is nothing under 13 px. Under the floor: the X-token chip "X" is 12 px at 375x553 and 14 px at 1366 (floor 16). The Journey act subtitle "Fences, first animals, the association…" is 12 px. In landscape the hand card names render at 0 px. |
| 2 Inset, no text on art | 6 | FAIL | Hand cards put names over art and badges: "Giant Tortoise" sits under the "+8" coin and icons, and "Ape Breeding Circle" sits on the photo (q390 dbg-04). At 375x553, "RIBBON DAY" on the result card almost touches the frame. |
| 3 One button style per role | 7 | pass | Green primary (Play, Start quick game, Play again), outline secondary (Title, Choose my own), round icon buttons. The gold "Keep" and the X-token pill are close to the secondary style but not the same. |
| 4 Top bar ≤ 5 | 8 | pass | 4 icons (menu, rules, table view, undo) plus the two score chips. Sound and speed are in Menu. |
| 5 Say it once | 7 | pass | One line at a time, ≤ 8 words ("Pick a pen: bigger pens hold bigger animals"). The result card shows the score twice ("-101" and "13 points - 114 finish line"). |
| 6 Panels fit content | 6 | FAIL | The phone Quick game sheet leaves about 220 px of empty cream below "Start quick game". The result card has an empty gap under "How the score is counted". |
| 7 Start screen | 6 | FAIL | Title, tagline and one big "Play" are right. But "Play" opens the Journey map, not a game, and Quick game is a tile, not the asked-for segmented row. In the Quick game sheet at 390, the Rivals control wraps: "3" falls to a second line. |
| 8 Wide layout | 7 | pass | 1366 has a real 3-column table: both zoos on the left, a large board, 5 action cards on the right, and the hand at its natural aspect. The X-token pill is crammed into the bottom-right corner, and its last line touches the screen edge. |
| 9 Nothing cut | 5 | FAIL | At 390 the lifted Pavilion chip covers the instruction ("Tap a lit sp_ce", q390-04). At 390 the card name "Grand Beasts Pledge" is clipped to "Grand Beasts Pled…". At 375x553 the result's "Title" button is below the fold. At 852x393 the "Start quick game" button is below the sheet's fold. |
| 10 Guide next to target | 5 | FAIL | Lesson 1 opens with "Your turn: pick a card, slot 5 is strongest" under the board while slots 1, 4 and 5 are blank green cards. The ghost finger is on Build. There is no bubble touching the target. |
| 11 No pointless taps | 6 | FAIL | The starting hand "Keep / Choose my own" is a real choice. But the "best move" action card offered Sponsors with "No sponsor you can play", a dead tap. Lesson 1's first line points at an empty slot. (Only lesson 1 was opened.) |
| Looks | 6 | FAIL | Round 6 made stand-in art sepia plates, but the hand still mixes 4 or 5 styles in one row (q390 starting hand): a photo-real human portrait (Pure Science Grant), a 3D cartoon child (Small Creature Keeper), an oil painting (Africa Scout), engravings (Water Engineer, Grand Beasts), and storybook animal people on the action cards. The board itself looks good. |
| Resize | 6 | FAIL | 390 and 1366 are clean, with no horizontal scroll. At 852x393 the hand is 3 tilted mini cards with no names, and the Quick game Start button is off-screen. At 375x553 the result card needs a scroll to reach "Title". |
| Fun | 6 | FAIL | At 390 the hand now shows face up beside the action cards (small fan with costs), so the main choice is no longer blind. At 375x553 the pick-action screen shows no hand at all (q375-05). The rival is strong and a full game ends. The dead Sponsors suggestion hurts trust. |
| Readability (R5 row) | 7 | pass | Short plain lines, and 0 low-contrast items found in play. |
| Touch targets (R5 row) | 7 | pass | Action cards, pen chips and Keep are big. Phone hexes are small but hit reliably (no misses in about 450 taps). |
| No overlap / clipping (R5 row) | 6 | FAIL | See rows 2 and 9. |
| Rules fidelity (R5 row) | 8 | pass | Slot strength, X-tokens, pen sizes, the break and the two tracks meeting at a finish line (114) all behaved as before. |
| Stability | 8 | pass | 0 page errors in 4 full games plus a landscape session. The game was never stuck once the bot followed the lit targets. |

SCORES.csv row (understand, decisions, challenge, rules, stability, looks, layout, motion, pc, consistency) = 6,6,6,8,8,6,5,5,7,6. Motion was not re-judged (turbo), so it carries the round 4 value 5.

## Verdict: FAIL (not every row ≥ 7). Do not deploy.

## Top 5 defects
1. **Mixed card art** (Looks): photo, 3D cartoon, oil and engraving appear in one hand. Fix in `src/art.js`: one style per set, and add the off-style owner pictures (the Pure Science Grant portrait, Small Creature Keeper, Golden Mane Tamarin) to the stand-in list.
2. **Clipped and covered text** (row 9): the lifted pen chip covers the instruction line at 390, "Grand Beasts Pledge" is clipped on the hand card, the 375x553 result hides "Title", and the 852x393 Quick game sheet hides Start. These live in `src/table.css` (chip lift, card name box) and the sheet and result heights.
3. **Lesson 1 opener** (rows 10-11): "slot 5 is strongest" points at blank slots, and the guide is a line under the board, not a bubble on the target. See `src/lessons.js` and the turn-rail line in `src/play.js`.
4. **Hand hidden at 375x553 and nameless in landscape** (Fun, Resize): show names and costs while the player picks an action, at every phone size (`src/table.js` hand layout).
5. **Text under the floor and panel fit** (rows 1, 6, 7): the X-token chip is 12/14 px, the Journey act subtitle is 12 px, the Quick game sheet has empty space and its Rivals segmented control wraps, and the result has a gap under "How the score is counted".

Also: the suggested Sponsors action has "No sponsor you can play" (`src/ai.js` or `src/play.js` suggestion). Re-check on real WebKit before any deploy.
