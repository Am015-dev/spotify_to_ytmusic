# Wildhaven FEEL-CHECK (feel1, 6 Dec 2026)

Owner: "the lessons are not fun and cannot play the game ... not like a game". Art is temporary: the game is now art-ready instead.

## Acceptance

| Gate | Result | Evidence |
|---|---|---|
| Blind tester bot, lessons 1-5, taps only the lit target / primary | PASS, 0 stuck | `node tests/blind-bot.js --lesson l1..l5` (l1 11 taps, l2 5, l3 25, l4 4, l5 3); also l6-l10, title -> lessons, `--journey` PASS |
| One glowing target at a time, celebration at every step, <= 6 lit elements per step (phone) | PASS | `node tests/feel-test.js` (real speed, motion on): l1 11 taps 11 s, max rings 1, max lit 5, 0 steps without a cheer, finale "You built a zoo!"; l2-l5 max lit 1-2, finales shown |
| Lesson 1 = build + place an animal + visitors within 60 s | PASS | l1 finishes in ~11 s of play at real speed; visitors walk the loop once the enclosure stands (`wh-zoo`, frame strip) |
| Every slot in ASSET-SLOTS.md loads through its fallback; odd-size dummy keeps the layout | PASS | `node tests/slots-test.js`: 311/311 slot names in the page; phone + PC x title/board/lesson/result: all media 404 -> no box moves > 2 px, 0 visible broken images, 0 errors; every slot (also the 10 empty ones) served a 300x900 picture -> no box moves |
| Ingest picks up a drop with no code change | PASS | `ingest-assets.py --check` on `Tile_Grass.png` (900x1400) and `a-401 (1).jpg`: names fixed, centre-cropped to the slot size; after the build every slot name is in the page = `auto` |
| RULES-CHECKLIST | PASS (engine untouched) | `node logic-test.js` 348/348; `node fuzz.js 200` 0 failures |
| Sims | run | `QUICK=1 node sim.js`: hard > normal > easy, games 45-55 turns, solo unchanged (engine untouched) |
| Monkey 1000 taps x 3 seeds | 0 errors, 0 stuck | temp copy of scripts/monkey.js with executablePath /opt/pw-browsers/chromium: seeds 1/2/3 = 1000/1000/998 steps |
| Scenarios | see below | `build-all.py --quick wildhaven` incl. new wh-zoo, wh-hud, wh-start, wh-lfun |
| Contact sheets phone 402x874, PC 1366x768 (+375x667, 430x932 shots) | looked at | `proof/feel1/` |

## What changed (feel)
1. Living zoo: ground textures, fenced enclosure ground, building pictures standing on their hexes, animals idling and wandering, visitors walking
   between buildings (more appeal, more visitors), day -> golden afternoon -> dusk tint along the break track, dust + thud on build, hop + sparkle
   + "+N appeal" flying to the HUD on a new animal, coins on income, leaves on conservation, confetti on finales.
2. Fun lessons: one goal sentence, guide portrait + one voice line, step bar, one glowing target, cheer banner + sparkle + sound at every
   step, finale with stars and the reward shown big; detail stays in the Rules book.
3. Simple HUD: money / appeal / conservation big, slim break meter, Zoo sheet window for the rest; big action cards with a bold strength badge,
   chosen card lifts; hand is a drawer on phone; the disabled primary says exactly what to tap.
4. Start screen: full-bleed scene, big title, ONE pulsing Play (Continue with a save), Journey / Quick game / Lessons tiles, settings window.
5. Result: count-up scores with "N points - 114 finish line", highlights strip, breakdown with 'Appeal + conservation points' and
   'Finish line' rows so the final score reads consistently; result fixtures are real played games (MISTAKES 29).
6. PC: zoo-sheet column left, big map centre, display drawer right, action cards + hand at the bottom; text 16 px.
7. Sound + motion: per-action sfx, ambient chirps, 300-900 ms motion, AI 'Tap to continue' + 'Skip to my turn', reduced motion and the fake
   clock skip everything.

## Proof (looked at)
`proof/feel1/wildhaven-phone-sheet.jpg`, `proof/feel1/wildhaven-pc-sheet.jpg` (35 cells each: start, board, zoom, every lesson start,
living zoo, HUD, start, result, solo result, rules, lessons list, journey map, story, stage-end), `proof/feel1/lesson1-strip.jpg`
(lesson 1 at real speed, every tap: goal banner, cheers, chips, building, animal, finale "You built a zoo!"),
`proof/feel1/wildhaven-375-430.jpg` (375x667 and 430x932 living zoo). Contact-sheet flags: phone 0 tiny, 0 low contrast; the
'offscreen' flags are hand cards inside the horizontally scrolling hand row (by design); phone card details are 12 px (zoom shows them big).
Scenarios: `build-all.py --quick wildhaven` 48/48 passed incl. ui-audit.

## UI-BAR (after playing lessons 1-3 and one full game through the real UI, phone 402x874 + PC 1366x768)
| Row | Score | Note |
|---|---|---|
| 1 Text | 7 | HUD 22-26 px, prompts 16-20 px, PC 16 px; phone card details 12 px (zoom 17 px) |
| 2 Inset | 8 | panels 10-16 px inset; nothing on frame art |
| 3 One button style per role | 8 | one green primary, cream secondaries, round icon buttons |
| 4 Top bar | 8 | Rules, Words, Menu; HUD below it |
| 5 Say it once | 8 | one goal line, one bubble, cheers say what was learned once |
| 6 Panels fit | 7 | dock = rail + prompt + primary; phone dock grows for the building chips |
| 7 Start screen | 9 | full-bleed scene, title, ONE Play, three tiles, gear |
| 8 Wide layout | 7 | PC fills: zoo sheet left, map centre, display right, cards bottom; the hex map keeps its aspect (side margins show the backdrop) |
| 9 Nothing cut | 8 | action names wrap at 375 px; hand row scrolls |
| 10 Guide next to target | 8 | bubble with arrow touching the ringed target |
| 11 No pointless taps | 7 | no start card for lessons 1-5, rival auto in lessons; select + confirm is still two taps per action |
