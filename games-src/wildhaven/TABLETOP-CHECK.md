# Wildhaven tabletop check (7 Dec 2026)

Owner (7 Dec): "They should look like the simulated board game without distractions." The dashboard is gone: the main screen IS the
board game on a wooden table (games-src/TABLETOP-SPEC.md rules 1-14). Presentation and flow only: the rules engine is unchanged
(logic-test 348/348). Code: `src/table.js` + `src/table.css` (loaded last; they draw the table from the engine state and the
controller's plan, and route taps on pieces to the same plan functions). `?table=0` shows the old dashboard.

## What is on the table
- **Your zoo board** in the middle, with the **appeal track printed around its edge**; both players' pawns step along it. A scenario's
  appeal goal is a printed flag on the track.
- **Action-card row**: 5 cards in printed slots 1-5 (strength = slot). The played card slides to slot 1.
- **Hand** as a fan of real cards at the bottom edge. Tap a lit card to lift/play it; tap or long-press an unlit card to read it (card zoom).
- **Display** row of 6 cards + the **deck** (a physical pile you tap to draw) + the **break track** with its marker (top edge; phone: Table view).
- **Your seat**: money as stacks of gold 5s and silver 1s, reputation and conservation as small printed tracks with wooden markers,
  the X-token tray, helper meeples. A token, track or tray appears only once its chapter puts it on the table.
- **The rival's board** across the table (PC: right side, smaller; phone: Table view flips zoo / display / rival). Its action
  row, coins and pawn move one action at a time (1.2 s, Speed in Menu), the acting seat marker glows, no text.
- **The zoo is the hero**: each resident's painting fills its whole enclosure; visitors walk the paths (zoo.js).
- **Building supply / choices / tokens** lie where the hand is (the board never shrinks): building tiles, printed choice cards
  (association tasks, bonus tiles), round wooden tokens (Keep, Done, Take money instead), the story event card.
- **Scenario card** at the table edge: title, goal pips per goal and a rounds track (tap: the card big in a window).
- **Top strip**: 4 icons only (Menu, Rules, Table view, Undo). **One quiet line** (max 8 words) at the table edge, only when a
  choice needs words (not on plain turns after the first two).
- **No** HUD numbers, stat chips, toasts, banners, coach bubbles, ceremony cards, advisor "Best" tags, goal strip text or lesson
  popups on the table. Everything else (scores, scenario card, log, words, journey map, speed, sound) is a window from Menu.

## Touch to play
Tap an action card: it lifts and the legal things glow (display cards, hexes, tiles, the deck). Animals: tap the lit card, then the
lit enclosure: it moves in. Build: tap a tile, then a lit spot: it lands (Undo lifts it back). Cards: tap the lit deck, or a lit
display card (one tap). X-tokens: tap a disc to slide it onto the lifted card, tap the card again. Illegal taps shake softly.
Motion: cards FLIP from where they were (deck -> hand, display -> hand, slot -> slot1), coins fly from the bank / to the board,
pawns step along the track, a new tile drops with a wood knock, an animal card flies into its enclosure. All moves < 1.2 s; none under
the fake clock or reduced motion. Sounds (synthesized): coin clack, card slide, wood knock, animal chirp; mute in Menu.

## Complexity as a tabletop setup (starter tables)
- Scenarios 1-5 put out a **smaller board** (map columns 6+ covered and not part of the board; build moves there are filtered in
  `WH_SCEN.filter`), and only **3 action cards** face-up (Animals, Build, Cards); the other two lie face-down in their slots
  until their chapter (Association at s06, Sponsors at s09) turns them up.
- The **ghost hand** points at the one thing to touch in lessons 1-3 and the first 2 turns of each starter scenario (a home for
  the animals you hold, then the animal), so the game plays the first turns with you.

## Acceptance
| Gate | Result |
|---|---|
| (a) chrome budget, 11 sampled states (keep, turn, association, rival turn, build supply, build, cards, discard, journey s01, lesson 1), phone + PC (`tests/table-check.js`) | phone **PASS** (10 states), PC **PASS** (14 states): 4 icons, <= 1 line, 0 outside elements |
| (b) no fixed/absolute overlay over the board except card zoom and windows (same test) | phone + PC: **0** overlays |
| (c) blind tester, taps only the lit thing / ghost hand, title -> lessons c1, c2, c3 -> scenario 1 (`tests/table-blind.js`) | phone PASS (44 taps), PC PASS (70 taps), 0 errors (ghost hand: lessons, all of scenario 1, first 2 turns of s02-s05) |
| (d) bot sims `tests/strat-sim.js --n=20`, normal AI win % s01-s10 | 80 60 75 80 55 80 45 45 40 50 (all 35-85%); shed (smallest fences) 0% everywhere |
| (e) rules | `logic-test` 348/348; `camp-test` PASS 2765 checks |
| (e) monkey 1000 taps x 3 seeds (temp copy with executablePath) | seeds 1/2/3: 982/956/919 steps, **0 errors, 0 stuck** |
| ?scn= scenarios (`build-all.py --quick`) | the dashboard scenarios (scn.js, scn-feel.js) were replaced by `src/scn-table.js` (19 table scenarios: board, coins = money, pawn on track, card zoom, keep, strength = slot, build, animal, draw, snap, rival turn, X-token, starter table, ghost hand, event card on the table, phone Table view, result, rulebook, menu) + the journey ones: **30/30 PASS** |
| Contact sheets phone (402x874, insets 59/34) + PC (`proof/table1/*-sheet.jpg`), looked at | table on every cell, 0 low contrast, 0 clipped; card text raised to 13 px phone / 14 px PC after the first sheet |

Balance changes found by the sims: s10 "lead Juniper after 2 breaks" was unwinnable (the lead was only judged at game end, which
never comes in 24 rounds): it is now judged live, lead 5, Normal rival. s08 was 95-100%: Normal rival. Cards is on the table from s01.

## Casual-gamer reviews (fresh Opus reviewers, real taps, ?fx=1, phone + PC)
- Review 2 (`CASUAL-REVIEW-2.md`): verdict **no**, 17 distractions. Fixed: board shrank when the build supply opened (tray now lies
  where the hand is); two-tap build (now one tap + Undo); rival turn invisible on phone (view flips to the rival's board and lingers
  1.1 s; 1.2 s per move); the coach hand kept pointing after the lessons (now lessons + first 2 starter turns); prompt line on every
  turn (now only when words are needed); discard line did not say how many; no coin flight for "Take money instead" on phone; big
  event/choice cards (compact); "Your seat" label. Art mismatches (octopus "Wall Lizard", voxel sheep, photo cat ...) are owner art
  slots: listed in ASSET-SLOTS.md.
- Review 3 (`CASUAL-REVIEW-3.md`): verdict **no**, 16 distractions. It found a real bug introduced by the review-2 fix: on phone the
  rival-view linger re-armed itself, so the table stayed on the rival's board after every turn, and the tray (with Scenario 1's
  round-3 story event card) was hidden there, which looked like a lock-up 3 runs out of 3. Fixed: the linger runs once, a story event
  always shows on your side of the table; regression check in `tests/table-check.js` with motion on (the earlier gates ran with
  motion off, which skips the linger, so they missed it). Also fixed: coins now lie flat with every value printed (the stack showed
  only its top "5"); the display stays on the phone table as a compact row of 6 cards above the board; a shaken action card says
  in one line why it cannot be played; tokens no longer cut off at the tray edge; goal pips carry "have/need" numbers.
  Not fixed (judged as the spec's own chrome): the 4 top icons, the one prompt line, the scenario card; art mismatches wait for the
  owner's art (ASSET-SLOTS.md).

## Verdict
FEELS LIKE THE REAL BOARD GAME: no, because neither independent reviewer said yes. Both said the table, cards, numbered action row,
coins and tracks read as a physical board game, but review 2 was broken by a shrinking board, dialogs and clashing art, and review 3 by
a lock-up bug (now fixed and covered by a test). The fixed build has not been re-reviewed (the brief allowed two review rounds), and the
mismatched placeholder art still breaks the illusion until the owner's paintings are in the slots.
