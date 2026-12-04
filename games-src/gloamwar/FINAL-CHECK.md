# Gloamwar final check (4 Dec 2026)

Input: owner's real iPhone screenshot `proof/owner/phone-iphone-live.png` (402x874, safe areas 62/34).
Sheets: `proof/final/gloamwar-phone-sheet.jpg`, `proof/final/gloamwar-pc-sheet.jpg` (12 scenario cells each, 0 flags).

## Measured
| check | before | after |
|---|---|---|
| `tools/layout-audit.js` (402x874 insets, 375x667, 430x932 insets, 1366x768; both sides; opening zoom + zoomed out) | 268 hits | 0 |
| contact-sheet flags phone / PC | - / 7 tiny ("Key") | 0 / 0 |
| scenarios.spec phone (incl. shared `menu`, which failed before) | menu failed | 12/12 pass |
| build-all --deploy gloamwar | - | PASS |
| `fuzz.js 200` (easy/normal/hard both sides + random; legal moves, invariants, save/load and undo exact after every move) | - | 200 games, 85,157 moves, 0 failures |
| monkey 1000 taps x 3 seeds (402x874) | - | 0 errors; seeds 2, 3: 1000 taps clean; seed 1 stopped at tap 130 on an "overlay" flag that is the zoomed-in map itself (the dock buttons kept working), a false positive |
| `tools/chapters-test.js` (every campaign chapter starts in the page, AI plays it out, result + stars show) | - | 60/60 |
| coach-test (first battle tutorial) 402x874 + 1366x768 | pass | pass, first battle won, 97-99% ringed |
| rules-test / cards-test / camp-test / lessons-test / tut-test | pass | pass |

## UI-BAR critic rows (my scores from the sheets and the audit)
| row | before (owner shot) | after |
|---|---|---|
| 1 text size / contrast | 5 (10 px names, condensed caps) | 8 |
| 2 inset, nothing on frame art | 5 (prompt icon over letters) | 8 |
| 3 one button style per role | 6 | 8 |
| 4 top bar | 5 (badges over icons, cramped) | 8 |
| 5 say it once, one line | 6 (goal + bubble) | 8 |
| 6 panels fit content | 7 | 8 |
| 7 start screen | 7 | 8 |
| 8 wide screens | 7 | 8 |
| 9 nothing cut | 4 (dock buttons, tokens) | 9 |
| 10 guide text next to target | 5 (bubble over tokens) | 7 (owner's 4 Dec call: phone coach line is the slim prompt bar, ring on target; PC bubble only where it covers nothing) |
| 11 no pointless taps | 7 | 8 |

## Owner bugs fixed
1. Top bar: one even row of 44 px buttons, badges as pills inside each button, all below the status band; visible-viewport insets, no double count (ui.js chromeVars).
2. Place names: dark plates, fixed readable size at every zoom (>= 15 px phone, 18 px PC), laid out so they never touch tokens or each other; only names that fit show; minor names only when zoomed well in.
3. Tokens spread so none overlap; kept inside the map and off the zoom buttons when zoomed out.
4. Coach: on phones its line is the one prompt in the dock strip (no bubble over the map); on PC the bubble shows only where it covers nothing.
5. Dock: never clipped (the hunt step had 8 choices, 4 were hidden): now one row of number buttons 0-7; gold ring has room at the edge.
6. Dense map: while a region is active, unrelated tokens fade and drop their small badges.
7. Fonts: all in-game text in Alegreya Sans, no small caps.
8. Prompts: "Your Company starts hidden. Keep it hidden, or pick a new guide?" with "Keep hidden / move it later with a die" and "New guide: Kestrel"; coach line "Tap Keep hidden: the Company stays secret"; hunt "How many dice hunt the Company?".
Also: campaign-map star row sat on the chapter disc (looked like a broken 2-star row): moved below, unearned stars visible.

## MISTAKES.md walk
1 overlaps: audit 0 (layout-audit) - phone sheet. 2 clipped: 0 clipped-bottom/cut. 3 PC fill: PC sheet, map + side panel. 4 text size: audit tiny 0, sheets 0 tiny.
5 art crops: unchanged map art, start/result art whole (sheet cells start, gw-result). 6 placeholder: real map. 7 emoji / 44 px X: sheet gw-cards/gw-nations X 44 px.
8 clutter: board + bar + one prompt + dock (phone sheet gw-board). 9 single next action: coach ring + one line (coach-test 97-99%).
10 hints from rules: coach move = AI.move (guide.js). 11 first screen: fresh game, 0/4 0/10. 12 jargon: die tips + glossary (unchanged).
13 tutorial anchor / one Start: start cell, one Start. 14 silent changes: toasts, log. 15 board size while choosing: map keeps the screen (gw-company).
16-18 content / story / 40+ h: unchanged, HOURS.md 45.4 h. 19 balance: fuzz D 40-70% per pairing. 20 feel: sfx + motion unchanged.
21-22 commits pushed after every fix. 23 live md5 checked. 24 done = audit + sheets + bots, not self-report. 25 only sheet jpgs committed.
26 two workers, one per deliverable. 27 no original names. 28 each scn cell differs (sheets). 29 fixtures legal (scenario checks pass).
30 first-frame render: map drawn in the first frame (sheets). 31 docs updated here and in HOURS.md. 32 hours from the sim (HOURS.md).

## Known, not fixed
- The phone shows few place names when fully zoomed out (5-10; names that would touch a token are hidden by design).
- monkey.js reads the full-screen map as a ghost overlay when zoomed in (tool heuristic, not a game bug).
- Shared shell files untouched: the visible-viewport fix lives in gloamwar's ui.js only.
