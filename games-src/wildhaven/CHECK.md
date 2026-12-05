# Wildhaven UI check (M1 5 Dec 2026, M2 update same day)

M2 evidence: `proof/m2/wildhaven-phone-sheet.jpg`, `proof/m2/wildhaven-pc-sheet.jpg` (start + 20 cells: lessons 4-10 with bubbles, locks, words, first-use tip, legend, preview, score, solo, quick solo; looked at), `build-all.py --quick wildhaven` all scenarios PASS (40 ids), blind bot PASS lessons 1-10 (`tests/blind-bot.js --lesson lN`), logic-test 348/348, fuzz 200 0 failures after the endBk engine change.


Evidence: `proof/m1/wildhaven-phone-sheet.jpg`, `proof/m1/wildhaven-pc-sheet.jpg` (14 cells each: start + all 13 `wh-*` scenarios, looked at),
`build-all.py --quick wildhaven` 15/15 scenarios PASS (phone), monkey 1000 taps x 3 seeds 0 errors 0 stuck, `tests/blind-bot.js` PASS phone + PC (7 taps),
4 full games 1-3 rivals driven through the UI plan to the result window.

## MISTAKES.md
| # | Item | Status | Evidence |
|---|---|---|---|
| 1 | Overlaps | ok | sheets: no legend/toast over board; banner sits above board top (PC) / above dock (phone) |
| 2 | Clipped content | ok | M2: card text shrinks to 12px; if still too long the face shows only the ability word plus a More button (zoom); never clipped |
| 3 | Empty areas on PC | ok | PC grid: tracks 250px, map centre, action row + hand bottom, dock with display; hand strip empty only when hand is empty |
| 4 | Text sizes | ok (minor) | phone >= 12px everywhere; PC card effect text 14px (brief), map badge labels 14px; bar labels 14.4px come from shared gx-menu.css |
| 5 | Art crops / blank frames | partial | cards show their art at object-position 50% 35%; a few animal slots in ART-MAP use a building picture (art worker) |
| 6 | Placeholder look | ok | drawn hex map with rock/water/bonus badges, building pictures and animal tokens |
| 7 | Emoji, X < 44px, tap outside | ok | no emoji (inline SVG); windows use GX drawers (X 44px, scrim click, Esc) |
| 8 | Cluttered main screen | ok | board + one prompt + one primary; rules/words/menu/opponent/display/zoom in windows |
| 9 | Single next action | ok | turn rail + ONE `#wh-go`; legal hexes/cards/actions glow (`data-legal`); `wh-lesson` checks bubble does not cover target |
| 10 | Hints from rules module | ok | every lit target comes from `WH.legal(G)`; previews = the move applied on `WH.clone(G)` |
| 11 | First screen mid-game | ok | title -> lesson 1 from a fresh start (0 appeal) |
| 12 | Jargon untaught | ok | M2: Words lists every glossary word, all 34 ability names (44 keywords) with generated definitions, icons, tracks; zoom shows 'Words on this card'; first-use tip bubble per ability (`wh-words`, `wh-tip`) |
| 13 | Tutorial ring / three ways in | ok | ONE Start button (lessons, then quick game); ring on target (`.wh-coach-t`) |
| 14 | Silent state changes | ok | toast on keep, score pops, sfx per move, last 3 events in dock (PC) |
| 15 | Board shrinks while choosing | ok (phone) | many-choice sheet hides the hand so the map stays (`wh-cons` cell) |
| 16 | Rules module complete | ok | engine M1: 348/348 logic-test, fuzz 2000 games 0 failures (engine worker) |
| 17 | Story | open | campaign.json stub: 3 lesson chapters, guide + rival cast; no villain/arc yet (M2) |
| 18 | 40+ hours | open | progressive unlock done (lessons 1-3 Animals+Build only, Cards/Association/Sponsors unlock in 4/5/6, `wh-lock`); campaign length is the campaign worker's (M3 wires it) |
| 19 | Balance 35-85% | open | see BALANCE.md (AI worker) |
| 20 | Game feel | ok | synthesized sfx (WHSFX, mute in Menu), pops < 1 s, pulse/glow; off under reduced motion/webdriver |
| 21-22 | Commit/push explicitly | ok | committed per step, pushed to HEAD:alex/brave-carson-rbpmlk |
| 23 | Live md5 | ok | checked after push (see report) |
| 24 | Self-report | ok | scenario runner + monkey + blind bot + sheets, not a self-report |
| 25 | Screenshots in repo | ok | only the two sheet jpgs (588 KB) |
| 26 | Over-polling | ok | one worker, one deliverable |
| 27 | Original names | ok | grep for the source title/publisher/designer: none; all names from src/names.js |
| 28 | Hollow scenarios | ok | each `wh-*` cell differs (keep, picker with Build chosen, chips, choices, zoom, lesson bubble) |
| 29 | Contradicting fixtures | ok | `wh-end`/`wh-cons` add real zoo animals and set appeal to their sum |
| 30 | First-frame gaps | ok | title has art background; lesson start card is drawn over the loaded board |
| 31 | Stale docs | ok | HANDOFF.md UI section updated in the same commit |
| 32 | Hours from scenario count | n/a | no hours claimed |

## UI-BAR self-score (1-10)
| Rule | Score | Note |
|---|---|---|
| 1 Text size/contrast | 7 | phone 12-13px min; PC 14px card text |
| 2 Inset 16px | 7 | panels 12-16px; card faces tighter by design |
| 3 One button style per role | 8 | wh-primary / wh-sec / icon |
| 4 Top bar <= 5 buttons | 9 | Rules, Words, Menu |
| 5 Say it once | 8 | one prompt line, details in Rules/Words, last 3 events |
| 6 Panels fit content | 7 | PC dock display fills the rest |
| 7 Start screen | 8 | title, tagline, ONE Start, Quick game row, Continue when saved |
| 8 Wide layout | 7 | real 3-column layout; map scales to fill |
| 9 Nothing cut | 8 | M2: no clipped card text (ability word + More) |
| 10 Bubble next to target | 8 | coach bubble with arrow, side with room |
| 11 No pointless taps | 8 | each lesson tap (10 lessons) is a real move; bubble says what it taught |
