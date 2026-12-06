# Gloamwar pacing check (5 Dec 2026): the game waits for the player

Owner: "unplayable … everything moves so fast … like a recorded game, no animations … even names are confusing."
Before: `PACING-REVIEW.md` (rival moves every 1.2-1.7 s as one grey line under a lit Skip, up to 10 changes between two taps).
Code: `src/pace.js` (new, loaded after simple.js), `src/names.js` (new names table), CSS at the end of `src/simple.css`.
Engine and AI untouched (only the words in their log lines changed).

## What changed
- **One rival move = one beat.** When a rival action finishes: a banner says it in one plain sentence ("Gloam marches on
  Long Fords", "Brass Mages go to war", "The hunt finds the lantern"), the camera pans there, the change animates, and the dock
  shows the same line with **Continue** (primary) and "Skip to my turn" (secondary). The rival never moves within 650 ms of the
  last change. While the rival thinks, the dock says "Gloam is choosing…" with the last move; no lit Skip any more.
- **Speed** (Menu > Speed: Tap / Slow 2.6 s / Normal 1.6 s / Fast 0.95 s). Default Tap for chapters 1-10 and quick games,
  Normal from chapter 11. The new-turn Check waits for a tap in Tap mode. Fast also lands the dice at once.
- **Battles**: every round already waits for Continue in the battle scene; the rival's attack shows its banner first; dice
  tumble, hits light up, the hit count pops, then the lost troops drop one by one (220 ms apart) and the screen shakes on impact.
- **Animations** (300-900 ms, eased, synth sfx, muted with Sound off): stacks slide along the map from region to region
  (`.pa-move`), a flag rises and waves on capture (`.pa-flag`), clash burst + shake (`.pa-clash`, `body.pa-shake`), a dark
  danger pulse at the lantern and on the Danger meter (`.pa-taint`), the lantern glides along the Kiln Road strip with a glow,
  played cards fly to the board (`.cfly`) and drawn cards fly into the hand (`.pa-cardin`), a gold ring marks what changed for
  1 s (`.pa-ring`), Victory/Defeat banner. None under `?fast=1`/turbo; reduced motion keeps the beats, drops the motion.
- **What just happened?** chip under Continue (and on calm screens): replays the last move's animation, says it in one
  sentence plus its log lines. Our own moves are said once above the next choice and ringed on the map.
- **Plain names** from ONE table (`src/names.js`, `NAMES.md`): Forest Wardens, Stonehold Dwarves, White Kingdom, Riverfolk,
  Horse Lords / Pale Throne, Brass Mages, Sand Raiders; Footmen, Knights, Captain, Shade Riders, Champions; Hunt die; Danger track;
  Kiln Road; 8 look-alike regions renamed. Menu > Glossary (and the ? box) lists each nation with colour, emblem, one line.
- Bug fixed on the way: the PC "What your dice do" card used the class `pc`, which the top-bar chips also use, so it rendered
  crushed in uppercase (class is now `dpc`); the card also waits while a beat or a window is open.

## Acceptance
| Gate | Result |
|---|---|
| `node tools/pace-test.js 402 874` (REAL speed, Tap): rival waits without a tap (4 holds of 2.5 s), one rival action per Continue, no two changes < 600 ms unless a follow-up of one action, banners >= 900 ms, animations in play | **PASS**: 8 beats, 0 hold fails, max 0-1 rival action per tap, 0 fast pairs, min banner 1089 ms; seen move 2, capture 1, battle 5 (+5 shakes), danger 8, card 3 |
| same at 1366x768 (seed 11) | **PASS**: 31 beats, 0 hold fails, max 1 action per tap, 0 fast pairs, min banner 988 ms; move 13, battle 4, danger 10, card 13; capture not reached in 7 turns, flag element checked on a real region |
| `node tools/pace-probe.js` 3 turns (proof/pace1 strips) | 402x874: most changes between taps 4 (was 10), 0 gaps < 600 ms (was 9), 15 banners, min 1181 ms; 1366x768: 4, 0, 14, min 1201 ms |
| `node tools/names-test.js` | **OK**: 8 nations (first two letters differ), 112 names, edit distance >= 3 for every pair, names come from names.js, no old name in any player-facing string |
| rules-test / cards-test / camp-test | 110/110, 96/96 + 96/96, OK (60 chapters) |
| RULES-AUDIT | 65/65 rows unchanged (engine untouched; rules-test still covers every row) |
| Gauntlet (20 AI games) | Dawn 35%, Gloam 55%, 0 errors |
| Blind tester (fast clock, only the lit primary) | c01 402x874 won T1, c05 402x874 won T5, c01 1366x768 won T1: 0 stuck, badPrimary 0, max 6 controls |
| Monkey 1000 taps x 3 seeds (temp copy, executablePath, turbo, real beats) | seeds 1-3: **0 errors, 0 stuck** |
| Scenarios phone / phone-s / pc | **53/54**; the 1 failure is `menu` at pc ("text not topmost" on the title under the menu panel), which fails the same way on the live build (shared shell change merged since dice1), not from this work |
| Contact sheets (`proof/pace1/gloamwar-{phone,pc}-sheet.jpg`) | 0 flags each; looked at |
| Frame strips at real speed (`proof/pace1/strip-*.jpg`), beat and Glossary shots (`beat-*.jpg`, `glossary-*.jpg`) | looked at: banner + Continue on each rival move, nothing covers the banner |

## Play review (UI-BAR rows, from the strips and shots)
| Row | Before | Now | Why |
|---|---|---|---|
| 1 Text size/contrast | 8 | 8 | banner 18-26 px on dark, sheets 0 tiny / 0 low contrast |
| 2 Inset | 7 | 7 | banner 12x22 px padding, chip 16 px |
| 3 One button style per role | 8 | 8 | Continue is the one gold primary, Skip outlined, chip is a pill |
| 4 Top bar | 9 | 9 | unchanged |
| 5 Say it once | 8 | 8 | one sentence per move, in banner and prompt line; details only in What just happened? |
| 6 Panels fit content | 7 | 7 | dock in a beat = line, Continue, Skip, chip |
| 7 Start screen | 7 | 7 | unchanged |
| 8 Wide layout | 7 | 7 | banner centred over the map, dock line on the side |
| 9 Nothing cut | 8 | 8 | 0 clipped |
| 10 Guide next to target | 7 | 7 | banner over the map, camera pans to the place, ring on it |
| 11 No pointless taps | 7 | 7 | Continue is a pause to look, not a lesson; Speed lets the player turn taps into auto |
| Game feel / pacing | 3 | 8 | rival turn readable one move at a time, motion on every change |
| Names | 3 | 8 | plain, distinct, from one table, Glossary |

## Weak / next
- Tap mode adds one tap per rival action (5-10 per rival turn late in a game); Normal is the default from chapter 11 and
  "Skip to my turn" is always there.
- Nation-wide moves (go to war, card draws) have no single place, so their beat has no camera move.
- The pc `menu` scenario failure is shared-shell work for the orchestrator.

## dice2 (6 Dec 2026): dice you can follow
See `DICE-PACING.md`. Speed is now Slow (waits for every tap; default chapters 1-10; old "Tap" saves map to it) / Normal /
Fast / Instant. Beats stay >= 1.3 s, the rival never moves within 850 ms of the last change (gate 800 ms). Scenarios 54/54 (the
PC menu failure above is fixed in the game).
