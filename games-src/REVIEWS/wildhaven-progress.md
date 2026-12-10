# Wildhaven progress (owner goal: organised + symmetric, animals in their cells, every indicator does something, rules consistent and fair, random taps lose, clear on iPhone/WebKit)

## Fixed (8-10 Dec)
- Animals: one per cell, centred, clipped to the cell; idle = breathing only. Containment test 100% on phone, phone+insets, 375x667, PC and WebKit iPhone 15 (`tests/comp-check.js [--webkit]`).
- Zoo look: paths between plots, boulders/ponds, one fence per pen, pen grounds, one icon style, hedge frame + entrance gate; every picture on the plan is one round medallion (buildings too, 10 Dec).
- Layout: 8 px grid, rows on the same margins and axis, 5 equal action slots, aligned tracks, the board never moves between steps; alignment audit PASS on all sizes and in WebKit.
- Orientation: decided from the screen size alone (same in WebKit and Chromium for the same viewport; Safari's 393x659 view lies wide, a bare 393x852 view tall).
- Rival turns: <= 6 shots / <= 10 s, changed cells spotlit, animals walk in from the gate, one tap skips (`tests/shot-check.js`).
- Printed spaces answer a tap with what they are; title in the table style.
- Full runs: `tests/run-play.js` plays whole quick games through the page (WebKit iPhone 15, Chromium PC) with alignment + containment every turn; `--policy random` checks random moves lose.
- WebKit blind tester (`tests/table-blind.js --webkit`): starter tables 1-3 + scenario 1 PASS, 73 taps.

## Wake 10 Dec 08:30 UTC
- 3 full runs each on WebKit iPhone 15 and Chromium PC (`tests/run-play.js`): 6/6 finished, 0 alignment issues, 0 containment issues on every turn;
  the same seeds played engine-only give identical scores (UI == engine). Random moves: 3/3 lost (-105, -85, -52 vs 0-7).
- Fixed: buildings are round medallions like the animals (no square picture tiles); your money is a coin stack in the bottom row
  (tap = Table view); occupied pens get a bush/log/trough in their other cells; choice cards show a short title with the explanation
  small underneath; Safari 393x659: thinner frame/padding (cells 35 -> 36.6 px), the board never moves there either, the result card
  fits both buttons without scrolling.
- Found by the final gates and fixed: on iPhone Safari a story card was pushed below the screen by the new coin row (blind tester stuck); a story card now takes the dock. Coins no longer fly during the rival's turn or at closing time (two animation groups at once).
- Final gates on the last build: WebKit + Chromium blind tester PASS, diet-audit PASS, oracle PASS (500 states), comp-check phone PASS (44.1 px cells, 62% board) and WebKit PASS, shot-check PASS (6 rival turns).

## Wake 10 Dec 09:22 UTC
- Runs: 3 WebKit iPhone 15 + 3 Chromium PC full games, all finished, 0 alignment / 0 containment issues every turn.
- Fixed: turn sentence teaches strength ("Your turn: pick a card, slot 5 is strongest"); the X-token button says what it is for;
  animal medallions bigger and brighter; when a row has lit cards the others fade back; no stray colon on buttons; long animal names
  fit; WebKit: the coin stack sat ON the X-token button (fixed; the alignment audit now fails on overlapping bottom-row pieces);
  PC: coins and X-token share the right column's last row (stack was cut off); scenario start/end cards in the table palette.
- Later in the wake: journey map act title on a readable plate (WebKit cut it); 'You got five coins' for income on the rival's turn; 'gained some reputation' (no padded 'this turn'); Table view lists numbers once, one name for helpers; short phones reserve 210 px for the dock (the market row moved the board 2 px); during the rival's turn on phone only its card row shows.
- Gates: scenarios 30/31 (menu font check = bare local build), oracle, diet-audit phone + PC, rules-text, logic 348/348, fair-test, comp-check Chromium (402x874, inset iPhone, 375x667, 393x659, PC) + WebKit, shot-check Chromium + WebKit, blind tester WebKit PASS.

## Wake 10 Dec 10:22 UTC
- Runs: 3 WebKit iPhone 15 + 3 Chromium PC full games on the latest build: all finished, 0 alignment / 0 containment issues every turn.
- iPhone first-time path walked in WebKit (title -> journey -> lesson 1 -> lesson 2). Fixed: the coin stack sat alone above the pen
  tiles; the 10-stop lesson strip spilled past the stage card; lit spaces were a pale wash (now warm fill + gold edge); journey map
  had the landscape painting at its sides (now the title's hedge backdrop with shade).
- New: `tests/diet-audit.js --webkit`: 134 real taps in the Safari engine, 0 dead ("every indicator does something" on iPhone).
- Gates on the final build: diet-audit, oracle (500 states), comp-check phone / inset iPhone / 375x667 / PC / WebKit, shot-check
  Chromium + WebKit, WebKit blind tester, rules-text: all PASS. Scenarios 30/31 (menu font check = bare local build only).

## Wake 10 Dec 11:22 UTC
- Runs: 3 WebKit iPhone 15 + 3 Chromium PC full games: all finished, 0 alignment / 0 containment issues every turn.
- Fixed: animal cards show their continent and kind as small round icons (the goals name them); no flying coins (they ran beside the
  board's animation on PC: two groups at once); on iPhone a story card no longer shrinks the board to a thumbnail (the sentence steps
  aside, the card is compact); a story card always lands in the dock at once (it could stay a pop-up over the board: the blind tester
  tapped the cards behind it for 7,000 taps); the teaching hint stops pointing at another empty pen when the animals cost more than
  you have (Sponsors to take money).
- Late in the wake: WebKit diet-audit found a dead tap in the opening 8-card fan (a selected card grew over its neighbour): cards keep
  their stack order, a selected card only lifts. wh-jeasy failed intermittently (two long card names overlapping in the 8-card fan):
  the phone fan now gets its full width, the opening hand uses narrower cards, dimmed cards stay opaque: 5 full scenario runs in a
  row 30/31 (menu font check = bare local build only).
- Gates: blind tester Chromium 3/3 + WebKit PASS, shot-check PC + phone PASS, diet-audit phone + WebKit PASS, oracle PASS.

## Wake 10 Dec 12:22 UTC
- Walked the iPhone path (WebKit) by following only the lit pieces and the teaching hand: scenario 1 was LOST. Causes and fixes:
  my last wake's affordability check called the engine's animalCost with the card id (no number came back, so no animal counted as
  affordable and the hint fell back to Cards); an animal counted as homeless by size only (now the real rule: size AND rocks/water
  beside the pen); Build was suggested even when its slot could not make a pen big enough (now: play another card so Build moves up);
  the new pen goes on a space beside the rocks/water the waiting animal needs. Result: following the hints wins scenario 1 in 3 of 4
  walks (was about 1 in 2 or worse); blind tester 46-67 taps (was 75-190).
- Gates: scenarios 30/31, blind tester Chromium PASS, diet-audit PASS.

## Wake 10 Dec 13:22 UTC
- Runs: 3 WebKit + 3 PC full games, all finished, 0 alignment / 0 containment issues.
- Fixed: the board row never gives way on phone; a story card taller than the dock scrolls inside the dock (starter tables shrank the
  board in Safari) - measured in WebKit: board 49-441 with the card open and after it, both options on screen.
- Teaching hint (scenario 1 walks in WebKit, following only the hand / lit pieces): no new pen while a waiting pen fits an animal
  you hold; special-house animals never need a pen; when a pen waits but Animals is too weak, point at a playable card to its right
  so Animals moves up a slot. Walks: 5 of 6 won before the last refinement (an empty 1-cell pen blocked building for size-2 animals),
  refinement committed; see the next wake for its walk count.
- Gates: scenarios 30/31, blind tester PASS (74-78 taps), diet-audit PASS.

## Wakes 10 Dec 14:22-16:22 UTC (teaching hint, measured)
- Runs every wake: 3 WebKit + 3 PC full games, all finished, 0 alignment / 0 containment issues.
- Measurement fix: the scenario-1 walk loop counted a timed-out walk as a win; earlier '5 of 6' figures were inflated. Now a walk is
  WON only when the scenario-1 win card is reached (walkloop.sh in the scratchpad: title -> lessons -> scenario 1, WebKit iPhone 15,
  following only the teaching hand / lit pieces).
- Properly counted: rule version 'empty pen only blocks when an animal fits' 1/6; + Build-strength / right-most card / no slot-1
  Cards 1/6; AI pick (Normal AI's action) 1/5; latest (never Build while an empty pen waits + right-most card) being measured.
  Main loss pattern: pens built again and again for animals needing rocks/water beside them; Build at strength 1 only makes 1-cell pens.
- Wakes 16:22 + 17:22: 'never Build while an empty pen waits' + right-most card + no slot-1 Cards: 2/6; + 'Build only when a pen of
  the needed size can be placed' and a teaching opening keep on tables 1-3 (standard animals, no rock/water needs, small, cheap): 2/6
  (plus a mixed-build batch 2/6). Plateau about 1 in 3. Remaining losses: when the hint has no answer the walker taps the first lit
  card (often Build at slot 1 -> kiosks/pavilions); next: the hint must always name a card (never fall back), and in the build step
  never pick a kiosk unless the goal needs appeal.
- Runs every wake: 3 WebKit + 3 PC full games, all finished, 0 alignment / 0 containment issues. Scenarios 30/31 throughout.

## Long mission (10 Dec 18:40 onward): rounds = 1 WebKit iPhone 15 + 1 Chromium PC full game, fresh seeds, frames every 5-6 turns reviewed by eye
- Round 1 (501/777): coin stack slid over the X-token in WebKit -> coins out of the slide. Fixed.
- Round 2 (611/883): PC action row caught bunched at turn start -> skip a slide whose old row was bunched. Fixed.
- Round 3 (919/1031): Safari X-token glow clipped into a rectangle (tray scroll box) -> tray overflow visible unless it holds choice cards, pill
  button; the 'just changed' gold ring drew square boxes round coins and the hand -> shape-following glow everywhere. Fixed.
- Round 4 (1201/1307): cards and the appeal marker flew in from another view -> no slide across a view change or a resize. Fixed.
- Round 5 (1409/1511): PC row slid two slots off the mat (the dock re-laid out) -> a row's own shift snaps, only card moves slide. Fixed.
- Every round: run-play 0 alignment / 0 containment, shot-check + comp-check pass both engines, scenarios 32/35 (the 3 are title/menu/board
  visual snapshots with no approved local baseline, not behaviour). video-check PC: 0 contain/jump/wander/overlap; 2 groups at once
  (action-row slide + walker) once, in the other motion worker's area.
- Rounds 6, 7, 8 (1613/1717, 1823/1931, 2039/2143): zero defects -> mission finished, see wildhaven-final.md.

## Remaining
- Clarity for new players: money, strength and X-tokens are now on the table; what icons on cards mean (continents etc.) is still only in the Rules book.
- 375x667 and Safari-in-browser 393x659: cells ~35 px (whole plan visible), below the 44 px target.
- Babies / visitors / income as physical objects not done.
- Following ONLY the teaching hand wins scenario 1 rarely (about 1 in 6): the hint needs a real plan (keep animals that fit the starter pens; raise Build before big pens). The scenario itself is winnable (camp-sim 71%).
