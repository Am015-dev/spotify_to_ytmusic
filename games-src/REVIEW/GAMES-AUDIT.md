# Games audit: 7 newest games (1 Dec 2026, reviewer, no game files changed)

Method: hours from each game's campaign/journey data and sims where they exist, otherwise estimated as stages x minutes per match (marked "est.").
Features from RULES-CHECKLIST.md / COMPONENTS.md / RULES-GAP.md / REPORT.md plus a grep of the live build. Mistakes = MISTAKES.md items 1-20
checked on fresh contact sheets (phone 402x874, PC 1366x768) in `games-src/REVIEW/<slug>/<slug>-{phone,pc}-sheet.jpg`. Items 21-27 are process items and are not visible in a build.

| Game | Hours | 40h? | Features % | Mistakes still present | Verdict |
|---|---|---|---|---|---|
| Sands of Qamar | ~53 h median, ~47 h skilled (ft/JOURNEY.md sim model, 112 stages) | yes (model) | ~95% | 6 | playable |
| Sunglaze | 47.3 h median, 18.1 h skilled (sunglaze/CAMPAIGN.md sim model, 208 levels) | yes median / no skilled | ~95% | 4 | playable |
| Wickdeep | ~20-25 h est. (25 scenarios x ~45 min x ~1.2 retries; no sim figure) | no | ~85% | 7 | playable |
| Onyx Atelier | ~4-5 h est. (12 story chapters x ~15 min x ~1.5 tries; then replay) | no | ~95% rules, story added | 6 | playable |
| Gloamwar | ~2-4 h est. (one long war vs AI, 2 sides x 3 levels; no campaign) | no | ~90% | 6 | playable |
| Via Tessera | ~1-3 h est. (one ~30-40 min match vs AI, 3 levels, hot-seat; no campaign) | no | ~95% | 7 | playable, rough |
| Meadowfold | ~1-2 h est. (one ~15-20 min match, 1-4 players, 2 board sides; no campaign) | no | ~100% rules | 4 | playable |

Only Sands and Sunglaze reach 40 h, and only in a bot model (no human timing). The other five fail mistake 18. The biggest gap on the shelf is content length, not rules.

## Feature summary
| Game | AI / levels | Tutorial | Save | Sound | Animation | Story | Top missing |
|---|---|---|---|---|---|---|---|
| Sands | yes, journey AI tiers + Easy/Hard classic | GXST lessons + journey coach | yes | yes | yes | chapter cast + 8-region journey | human-timed hours; skilled-player depth (bot "skilled" barely beats "median") |
| Sunglaze | 1-3 rivals, Easy/Normal/Hard + 8 area brains | lessons + "New here" | yes | yes (music slots) | yes | story chapters + journey | skilled players finish in 18 h (needs expert-only goals/bosses) |
| Wickdeep | monster AI per deck, Easier/Normal/Harder | lessons + coach | yes (campaign + mid-scenario) | yes | yes (shake, luck flip) | 25 scenarios, cast, choices, town events | retirement, enhancements, printed AoE shapes, true LOS, hand-tuned stat tables (RULES-GAP.md; the gap file is stale: town events, prosperity, personal quests now show in wd-story-choice) |
| Onyx | Easy/Normal/Hard (Hard beats Normal 6/10) | guided first game, lessons map | yes | yes | yes | 12 chapters, 7 cast, 3 acts (campaign.json; REPORT.md "no story" line is stale) | longer campaign, online |
| Gloamwar | Easy/Normal/Hard, both sides | 21-step tutorial + lessons | yes | yes | some | goal card only | campaign/scenarios, auto casualties (simplified), no hot-seat |
| Via Tessera | Easy/Normal/Hard + hot-seat | 8 lessons | yes | yes | some | none | campaign, Italian map, beginner scoring rule; rival scoring opaque (tester lost 80-151) |
| Meadowfold | Easy/Hard, 1-4 players, solo suns | 6 lessons | yes | yes | paper stack lift | none | campaign/challenges; newcomer loses 36-96 on default |

## Per game: mistakes still present (sheet) and ranked fixes

### Sands of Qamar: 6 present (2, 5, 6, 4, 15, 13-lite)
- 2: title "SANDS OF QAM" clipped by the lamp icon on phone start (sands-of-qamar-phone-sheet.jpg, start). The owner's exact "QAMA" bug is back.
- 5: blank card frames: phone `menu` cell is an empty parchment panel; PC `sq-zoom` djinn window shows 8 empty frames (pc-sheet).
- 6/15: tile grid reads as a numbered spreadsheet; on phone the turn-order panel takes the lower 40% and the board shrinks.
- 4: tile labels and side-panel text tiny on PC (left player panels).
Fixes: 1) Title: shrink or move the lamp so the full name shows at 402 px (HAIKU). 2) Djinn window and menu cell: art fails to render in the window and the panel is empty; load the art or show a placeholder scene (SONNET). 3) Phone: collapse the turn-order panel to a one-line strip when it is not your bid (SONNET). 4) PC side panels at 16 px min (HAIKU). 5) Human-time 3 stages to confirm the 53 h model (SONNET).

### Sunglaze: 4 present (1, 2, 13, 3-lite)
- 1: "Lessons" pill sits on the floor row; the kiln overlaps the "Middle" label (phone-sheet, menu/sg-board).
- 2/5: PC `menu` cell shows only the rival board, the player wall is missing (pc-sheet, menu).
- 13: start screen has 4 ways in (New here / Begin / Story / Journey) plus a Lessons pill.
- 3: PC story scene is a small card in a big empty brown screen.
Fixes: 1) Fix the PC first-frame layout so the player wall is always drawn (SONNET). 2) Move the Lessons pill off the floor row (HAIKU). 3) One primary Start (Journey); move Story/Begin/Learn under "More" (SONNET). 4) Expert-only goals on late levels to lift skilled hours from 18 h toward 25 h (OPUS).

### Wickdeep: 7 present (5, 2, 4, 3, 15, 1, 18)
- 5: card art crops to a hand or a blade (Tallow Bash, Candle Guard) and the selected cards have blank beige art frames (phone-sheet wd-board/wd-attack).
- 2: hand cards run off the right edge on phone; the PC story map is cut at the top (pc-sheet wd-story-map).
- 4: 504 tiny-text flags on PC and 45 on phone; the hero bar name and HP text are clipped ("10/10 HP ...").
- 3/15: dungeon room is ~20% of the screen on phone and a small dark frame on PC with 2 tiny heroes. Story brief on PC is a narrow centre column.
- 18: 25 scenarios is about 20-25 h, not 40 h.
Fixes: 1) Card art: crop to the scene (object-position / art set per card) and fill the empty art frames (SONNET). 2) Phone: zoom the room to fill the free space, hand as a 3-up scroller with all cards visible (OPUS, layout across systems). 3) PC: tiny text sweep to 16 px, hero bar wraps (HAIKU). 4) Story map PC: fit to height (HAIKU). 5) Hours: add a side-scenario/random-dungeon pool or 15 more scenarios plus retirement, run a scenario-time sim and write the number into RULES-GAP.md (OPUS). 6) Update the stale rows in RULES-GAP.md (HAIKU).

### Onyx Atelier: 6 present (3, 4, 2, 1, 5, 13, 18)
- 3: PC board small and centred, bottom quarter of the screen black (pc-sheet every game cell).
- 4: 51 tiny-text flags on PC (card costs, side-panel lines).
- 2: PC story map cut off at the bottom, Act 3 missing (pc-sheet oa-story-map).
- 1: on PC the chapter pill overlaps the hamburger menu (oa-story-ch12).
- 5/6: the story portrait is a generic gold medallion, not a character (story-scene, both sheets).
- 13: start has Play / Story / Learn to play / How to play.
- Result scenario shows "You win! 10 crowns" with "You 0 pts - Rival 0 pts" (oa-result): the faked state contradicts itself.
Fixes: 1) PC layout: scale the board and card market to fill 1366x768 (SONNET). 2) Text min 16 px PC (HAIKU). 3) Story map fit-to-height, chapter pill moved off the menu icon (HAIKU). 4) Real cast portraits for the 7 characters (SONNET, free art). 5) Hours: 12 chapters is about 5 h; add 2 more acts or a challenge ladder (OPUS). 6) Fix the oa-result fixture so scores match (HAIKU).

### Gloamwar: 6 present (1, 3, 4, 5, 13, 16/17/18, plus new A)
- 1: unit discs cover region names ("Hollowdeep" under a disc, "Kettlecross" under discs, the battle box covers the map) (phone-sheet gw-board).
- 3/4: PC right panel is a narrow column, mostly empty dark space; 18 tiny flags plus 225-259 low-contrast flags on the map labels.
- 5: PC `menu` cell shows the map with no regions drawn (blank blue sea), art not rendered at first frame (pc-sheet menu).
- 13: start has Play Dawn / Play Gloam / Learn / How to play / Settings.
- New A: gw-cards, gw-company, gw-nations and gw-rules cells look identical to gw-board: the scenario does not open the drawer it names.
- 17/18: no campaign or story beyond a goal card; one war is about 2-4 h of content.
Fixes: 1) Map labels: offset from discs, halo for contrast (SONNET). 2) Scenarios must open their drawer; add a pixel-diff check that each ?scn= differs from the board cell (HAIKU). 3) PC: widen the side panel and fill it with the cards/company drawers (SONNET). 4) First-frame map render on PC (SONNET). 5) Scenario ladder (10-15 set-ups with goals) for hours (OPUS).

### Via Tessera: 7 present (2, 4, 1, 5, 3, 13, 18)
- 2: phone hand cards run off the right edge ("Settler", "Patron" cut), 15 clipped/offscreen flags (phone-sheet vt-board).
- 4: city names are unreadable 6-8 px text on the mosaic; 338 tiny flags on PC, 85 on phone.
- 1: the hand fan sits over the map centre and hides pins on PC (pc-sheet vt-build/vt-market).
- 5/3: start and menu cells show an empty black screen with a white blob behind the title and a small lessons panel (both sheets, start/menu).
- 13: start has Learn / Level / vs computer / two players / How to play.
- 18: no campaign.
Fixes: 1) City labels: plaques at 12/16 px min with background (SONNET). 2) Phone hand: fit or scroll all 7 cards inside the width (HAIKU). 3) Draw the map behind the title (SONNET). 4) Lower the hand on PC or dock it so it never covers pins (SONNET). 5) Rival score breakdown after each rival turn (SONNET). 6) Campaign of province scenarios (OPUS).

### Meadowfold: 4 present (2, 3, 6, 18)
- 2: "Lessons" pill clipped at the right edge on phone and PC (both sheets, every game cell).
- 3: PC board pushed to the centre-left, right third holds only three round buttons (pc-sheet).
- 6: empty board is plain white hexes, flat and placeholder-like in first view (mf-board, mf-zoom).
- 18: single match, no campaign; the default rival crushes newcomers (REPORT 36-96).
Fixes: 1) Pull the Lessons pill inside the safe area (HAIKU). 2) PC: board centred and larger, cards panel left, score chips right (SONNET). 3) Give empty hexes the paper-diorama ground texture (SONNET). 4) Challenge/season mode (40 puzzle set-ups + rival ladder) for hours and gentler first rival (OPUS).

## New mistake types (appended to MISTAKES.md)
- A ?scn= scenario that renders the same frame as the board (drawer never opens) passes the audit while testing nothing (Gloamwar).
- Scenario fixtures with self-contradicting state (win screen with 0-0 score) (Onyx).
- First-frame render gaps on PC: map or player board missing in the first cell (Gloamwar, Sunglaze, Via Tessera).
- Status docs go stale and mislead audits: REPORT says "no story" while a 12-chapter story ships; RULES-GAP says "town events missing" while they ship.
- Hours claims without a number for scenario games: every campaign needs a sim or timed figure, not just a scenario count.
