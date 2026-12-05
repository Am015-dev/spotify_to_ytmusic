# Gloamwar dice check (5 Dec 2026): dice you can see, clear uses

Owner: "When rolling dice it should show the dice so it's like a living game … not easy to play, confusing, the uses."
Code: `src/dice.js` (new), dice tray in `src/simple.js` (default screen) and `src/ui.js` (full controls), CSS at the end of
`src/skin.css`. Engine untouched except two UI event fields (`roll` carries the faces, `round` carries the attacker).

## What changed
- **Every roll tumbles.** CSS 3D cubes (6 faces each) drop, spin, bounce and settle in 560-780 ms with a short tray shake and a
  synth rattle + thock (sound switch respected).
  - Action dice: a tray over the map shows both sides' dice ("You" in your colour, the rival in theirs; Gloam eyes marked
    "join the hunt"), each face with its icon and word.
  - Hunt: the hunt moment shows the hunt dice as cubes, 5-6 (or the need) glow gold, misses fade, a running "N hits" counter,
    and the result line appears only after the dice land.
  - Battle: the battle scene shows both sides' dice as pip cubes, hits glow, misses fade, leader re-rolls marked "re-roll"
    with an extra flip, a hit counter per side; when they land the armies clash and the losses pop.
  - Under the fake clock (`?fast=1`, scenarios), reduced motion or Menu > **Fast dice** the cubes land at once / at half time.
- **Clear uses.** The dock has a **dice tray**: one chip per face with icon, ×count, word and a 2-3 word use ("Hero: lantern,
  heroes", "Rally: wake, troops", "Troops: troops, march", "Card: draw, play", "Any: any face"). Faces with nothing legal are
  dimmed and say "no legal move"; used faces slide off. Every button shows the die it spends (icon + "· Hero die"), and the
  prompt says "Lit move uses your Hero die". **Tap a die** and the buttons show only that die's uses (best one lit); tap it
  again for any die. The tray is one radio-group control, so a step stays at 6 controls (menu, ?, All, 3 buttons).
- **First-time card**: the first time each face appears, "What your dice do" lists the new faces with a full line each
  (3 s, tap to close, never again, never over a scene).
- **Plain words** in the full controls: Walk the Company, Raise troops, Break out, Wake a nation, Skip this die, Hunt with N.
- **Living map**: capture banner ("Dawn takes Silverbough"), reward pop (★ +1 point), the lantern glows.
- **Bug found and fixed**: tapping Continue repeatedly kept restarting the auto-play timer, so the rival's battle step could
  stall forever; Continue now does nothing while a move is already scheduled.

## Acceptance
| Gate | Result |
|---|---|
| Dice moments at real speed (`node tools/dice-test.js W H side`): cube count = dice in the rules state, settled <= 1 s | 402x874 Dawn PASS (act 10/10 764-781 ms, hunt 581-625 ms, battle 581 ms); 1366x768 Dawn PASS (<= 772 ms); 402x874 Gloam PASS (battle 7/7 626 ms) |
| Scenarios (new: gw-dicetray, gw-huntroll, gw-battleroll) | **16/16 x phone, phone-s, pc = 48 passed** |
| Blind tester (taps only the lit primary) | c01 402x874 won T2, c05 402x874 won T10, c01 1366x768 won T2: **0 stuck, badPrimary 0, max 6 controls** |
| Monkey 1000 taps x 3 seeds (temp copy, executablePath) | seeds 1, 2, 3: **0 errors, 0 stuck** |
| Contact sheets 402x874 + 1366x768 (`proof/dice1/gloamwar-{phone,pc}-sheet.jpg`, 13 cells) | **0 flags** each (fixed PC 15px use lines and 11px re-roll badge first); looked at |
| 375x667, 430x932 | `proof/dice1/strip-375x667-gloam.jpg`, `strip-430x932-dawn.jpg`; looked at, no overlap after moving the dice card off scenes |
| 3 real-UI games, frame strips of the tumble | `proof/dice1/strip-game1-dawn-402x874.jpg`, `strip-game2-gloam-402x874.jpg`, `strip-game3-dawn-1366x768.jpg` |
| Rules | rules-test 110/110, cards-test 96/96 + 96/96, camp-test OK (60 chapters) |
| Gauntlet (20 AI games) | Dawn 35%, Gloam 55%, 0 errors |

"Which die does what" on screen at every act step: the chip use lines, the die icon on every button and the prompt line;
the scenario gw-dicetray asserts one chip per face, each with a use, and that a tapped die leaves only its own uses.

## Play review (UI-BAR rows, from the sheets and strips)
| Row | Before (redesign1) | Now | Why |
|---|---|---|---|
| 1 Text size/contrast | 8 | 8 | 0 tiny / 0 low contrast at 402 and 1366 |
| 2 Inset | 7 | 7 | chips and tray keep 8-16 px insets |
| 3 One button style per role | 8 | 8 | chips are dice, buttons unchanged |
| 4 Top bar | 9 | 9 | unchanged |
| 5 Say it once | 7 | 8 | the die each move spends is shown on the button and the chip, not explained in text |
| 6 Panels fit content | 7 | 7 | dock grows one chip row |
| 7 Start screen | 7 | 7 | unchanged |
| 8 Wide layout | 7 | 7 | PC tray centred over the board, dice card beside the dock |
| 9 Nothing cut | 8 | 8 | 0 clipped |
| 10 Guide next to target | 7 | 7 | dice card above the dice tray |
| 11 No pointless taps | 7 | 7 | dice animate without extra taps; Roll stays the one ritual |
| Game feel | 7 | 8 | 3D tumbling dice, rattle, glow on hits, clash, banners |
| Clear uses | 4 | 8 | every die labelled with its use, tap a die for only its uses |

## Weak / next
- Dice cannot be held: the rules have no re-roll choice (leader re-rolls are automatic), so "hold" is not offered.
- The rival's single die spends are narrated in the dock, not shown as a die sliding off its row.
- Reward pops show for region captures; chapter-step stars stay with the campaign's own stage card.
