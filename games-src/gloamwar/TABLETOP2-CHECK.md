# Basileia tabletop 2 check (7 Dec 2026)

Owner (7 Dec): "They are not games for PC or phone, a lot of distractions. They should look like the simulated board game without
distractions." This is not another patch on the old screen: a new presentation layer, `src/tab2.js` + `src/tab2.css` (loaded last),
takes over the main screen and switches the old layers' overlays off. Rules engine, AI, campaign data and story text are untouched
(rules-test 110/110, RULES-AUDIT unchanged). `?t2=0` (or `localStorage gw-t2=0`) shows the old screen for comparison.

## What is on the screen now (TABLETOP-SPEC rules 1-14)
- **The board** fills the table, whole map by default (measured fit under the tilt), pinch/drag to look closer; the Table view icon
  toggles whole board / close-up. No camera jumps: `MV.focus`/`MV.setTarget` are blocked while the table is on; only the player moves it.
- **Printed border tracks** (`#t2rim`, part of the board): the rival's edge (its dice in its tray, its card backs, the cards it played
  face up), Furnace Road with the relic pawn, the Corruption track with a vial marker, the Watch box with the hunt dice in it,
  the Points track with a blue and a red cube (goal cells framed), the Turn track with a turn marker, the seat token (blue = you
  act, red = the rival acts), and from the chapters that bring them, the Nations track (a marker per nation stepping to war).
  Phone: printed icons as labels; PC: printed words.
- **The table edge** (`#t2tray`): your ivory action dice (face pictures, no text), Lamp tokens, the dish (set a die aside, finish a
  move), the dice cup (roll), your card fan, the two decks, the scenario card (tap: chapter goal, star goals, turn limit), a fate
  card when one is dealt. PC: the edge stands at the right; phone: at the bottom.
- **Chrome**: exactly 4 icons (Menu, Rules, Table view, Undo). One quiet line (max 8 words) only when a choice is required.
- **Gone from the main screen**: turn rail, goal chips/plaques, war-table cards, dock panels, toasts, banners, Continue/Hold/Skip
  buttons, odds chips, coach and why-bubbles, story speech bubbles, flying card popups, front labels, landmark labels, zoom buttons,
  the 3D dice overlay, the battle scene window, tiny printed map text at whole-board zoom.

## Flow
- Tap a die: it lifts; its legal uses glow (regions on the board, the relic figure, a deck, a card, a nation marker, the dish).
  Armies: tap your glowing army (dashed outline), then a destination (gold = march, red = attack). Glows are tap targets themselves.
- Every step that used to be auto-played for you is now yours (march destination, muster place, attack target, card effects,
  hopeless defences, Watch damage). Chapters 1-5 put out a smaller table: only the chapter's corner of the map is lit (the rest
  veiled), only Envoy and Legion uses (Levy when the goal is war); dice without a use there and the engine's hand limit sort
  themselves because those components are not on the table yet.
- Battles happen on the board: a battle tray beside the region, both sides' dice tumble and settle and stay until you tap them; hits
  lit; casualties topple on the board (table.js); combat cards you may play are lit in your fan; choices are printed tokens
  (Fight on / Stop, Stand, Walls, Advance / Stay) beside the tray; retreat = tap a glowing region. Odds are not on the table.
- Rival turn: its dice roll into its tray on the rim, each action spends one die (the die lifts and is laid down, clack), pieces
  glide, its cards land face up on its edge; one action per 0.6-1.2 s (Menu > Speed); no text. The seat token shows who acts.
- Fate cards (chapter events) are dealt face down onto the table and pulse; tap to lift and read, choose one half.
- Teaching: one soft pulse on the ONE thing to touch (the computer's own best move mapped onto the table), a ghost hand drags to it
  on the first turn of chapters 1-2, Rules in the Menu/Rules icon. Long-press a die: its card zoom; tap a region you cannot use:
  its inspect card.
- Sound (synthesized): dice rattle, miniature clack, card slide, wood knock, horn, topple; Menu > Sound mutes all.

## Acceptance
| Gate | Result |
|---|---|
| (a)+(b) `tools/t2-audit.js`: 10 states x phone 402x874 + PC 1366x768: <= 4 icons, <= 1 text line (<= 8 words), no fixed/absolute overlay over the board except table objects, card zoom, windows; none of the old chrome visible | **20/20 PASS** |
| (c) Blind tester `tools/blind2-test.js` (taps only the pulsing thing; asserts the budget at every state) | c01 phone: won turn 5, 0 stuck; c01 PC: won turn 5; c01 phone at real speed (motion on): won turn 5, 0 stuck; c05 phone: completed (lost on turn 7), 0 stuck; c05 PC: won turn 6, 0 stuck. Budget/overlay/long-line breaches 0 in every run |
| (d) Rules / campaign | rules-test 110/110, camp-test OK 60 chapters (bands 35-85% from the campaign's balance data), names-test OK, gauntlet 20 games 0 errors (D 8, G 12). Fresh plain-bot camp-sim of chapters 1-20 (20 games each, own limits): see below |
| (e) Monkey 1000 taps x 3 seeds (temp copy with executablePath) | seeds 1, 2, 3: **0 errors, 0 stuck** |
| (f) Scenarios rewritten for the table (gw-table, gw-die, gw-army, gw-battle, gw-watch, gw-card, gw-scen, gw-rival, gw-small, gw-gloam, gw-company, gw-event + result, rules, menu) | build-all --quick: **PASS** (all scenarios, 3 sizes) |
| Contact sheets (phone --sat 59 --sab 34, PC) `proof/table2/` | looked at: whole board, tracks, tray, battle tray beside the region, card zoom, scenario card, veiled small table |
| Frame rate, full board (104 regions, 38 armies), panned every frame (`tools/t2-fps.js`) | phone emulation 49-57 fps on this GPU-less box under load 5-6 (old screen, same probe and load: 26-36 fps). Board glows are static so they never repaint the tilted board per frame. Real phones not measured |
| Bot sim note | A fresh plain-bot camp-sim (AI 'normal' both sides, no chapter plan, 20 games each, own limits) of the first 20 chapters: 0-95% (c02 0%, c11 5%: hold chapters the plain bot gives up; c10, c13, c51 95%). Engine and campaign data are untouched here, so this is the existing balance, not a regression; camp-test's bands pass and the lit-only blind player wins c01 and c05 |

## Casual-gamer reviews (fresh Opus reviewers, phone 402x874, real taps, real speed, about 20 min each)
| | Round 1 (`CASUAL-REVIEW.md`) | Round 2 (`CASUAL-REVIEW-2.md`) |
|---|---|---|
| FUN / CLARITY / TABLETOP FEEL / PACING / PHONE | 5 / 4 / 7 / 4 / 6 | 5 / 4 / 6 / 4 / 6 |
| "Feels like the real board game" | no | no |

Fixed after round 1: objective flags on the goal towns (blue held, red not), named on the scenario card; retreat from a goal town
glows red and the line says so; battle rows labelled with a side crest, the hit number (5+) and a sword per hit, plus a losses row;
the lifted army stays lifted; the veil never hides your armies or goals; the scenario card shows the chapter title; the dish and the
rival dice look like pieces; long-press hint in chapters 1-2; quicker rival; result line "you kept 97% of your troops".
Fixed after round 2: an off-target tap mid-move does nothing (no info card, never over a battle); the lifted die stays lifted;
the relic answers taps on its figures in the close view; the points track shows only in chapters that score points; the rival's
edge glows while it acts; quicker rival steps (normal 0.6 s per action); PC text >= 16 px; whole board re-fitted on every resize.

Not fixed (kept by the owner's spec or outside this redesign): dice stay until tapped (spec); chapter 1 length and its lack of a
real choice, the story and briefing slides before play, "60 chapters" (campaign content); a Furnace step counter on the board
(next); first-time cards for new dice faces (long-press reads any die).

## Deploys
09:20 UTC and 09:43 UTC (`build-all.py --deploy gloamwar`, scenarios PASS), stamped; live md5 == `games/gloamwar/index.html`.

FEELS LIKE THE REAL BOARD GAME: no (both reviewers), because the table now looks the part, but chapters 1-2 still play as a
short repeated loop with few real choices and long story/briefing windows before play, which is campaign pacing work.
