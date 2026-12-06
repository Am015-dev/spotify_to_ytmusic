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
