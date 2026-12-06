# Gloamwar dice pacing (6 Dec 2026): rolls a player can follow

Owner (on the live pace1 build): "Gloamwar is fast and gamers can't follow the dice play and not fast to realize what happened."
Method: `node tools/dice-probe.js W H D proof/dice2/<before|after>` plays as the Dawn at REAL speed (no `?fast`, Speed Slow),
taps the lit primary after 1.2 s like a person, and records a frame every 150 ms of the first action roll, hunt roll, battle and
rival battle (`strip-<kind>-402x874.jpg`, looked at).

## Before (live pace1 build, 402x874)
| Moment | Dice | Tumble | Hold after settle | Leaves by itself? | What else changed while shown |
|---|---|---|---|---|---|
| Action dice (turn start) | 10 (4 yours + 6 rival) | 771 ms | 953 ms | **yes**, fades at 1.7 s | map pans to the lit region at 0.68 s, dock swaps from "New dice rolled" to the choice under the dice |
| Hunt roll | 2 | 569 ms | until Continue | no | result line pops as the dice land |
| Your battle round | 5 (both sides at once) | 588 ms | until Continue | no | hits, clash, losses (220 ms apart) all land within 1.3 s |
| Rival battle round | 6 (both sides at once) | 509 ms | until Continue | no | same |

What a player had to absorb at once: on the action roll 10 dice + the map pan + a new choice within 1.7 s, with the dice gone
before the explanation card (which waited 1.3 s more). In a battle both rows of dice, every hit glow, the hit counters, the
result line and the losses landed together in about 0.6 s; the eye could not tell who rolled what.

## After (dice2)
| Moment | Phases (Slow) | Leaves by itself? |
|---|---|---|
| Roll | lit **Roll dice** button; nothing rolls until it is tapped (checked: 2.5 s at the button, no dice) | - |
| Action dice | tumble 1.3 s (ease-out, rattle) → each of your dice lights 0.6 s with its face and use ("Hero: Walk the Company one step, or move a hero.") → tray shows all with uses chips and the rival's row ("Gloam rolls 6") and who acts first | **no** in Slow (Got it); Normal 3 s, Fast 1.2 s; Instant = old quick tray |
| Hunt | "The hunt rolls 2 dice" → tumble 1.3 s → each hit lifts with a tick 350 ms apart, counter 1, 2 → result → Continue lit | no |
| Battle round | attacker's dice (tumble 1.3 s, re-rolls marked) → hits ticked 350 ms apart → defender's dice the same → "Dawn deals 1 · Gloam deals 1" in big numbers → losses fade one by one 400 ms apart, the army number counts down → round line → Continue lit | no |
| Rival die spends | one beat each: "Gloam uses Troops to march on Long Fords" + Continue; a card it plays is shown face up between the banner and the dock until Continue | no (Slow) |

Measured after (402x874, `dice-probe`): action roll 10 dice, tumble 1391 ms, on screen 5.5 s until Got it, 0 state changes
while shown; hunt tumble 1300 ms; battle and rival battle 3.7 s to the defender's last die, Continue lit at 6.9 s; 0 state
changes behind any dice. The dock does not change and the map does not pan while the dice are shown.
"Skip ahead" (secondary) jumps a scene to its result; "Show all" skips the one-by-one; Speed chip on the dice card
(Slow / Normal / Fast / Instant, remembered, also in Menu > Speed; Slow is the default for chapters 1-10).
"What just happened?" after a roll shows the roll again with its uses.

## Acceptance (`node tools/dice-pace-test.js W H`, real speed, Slow)
| Gate | 402x874 | 1366x768 |
|---|---|---|
| Roll never automatic (3 checks, 2.5 s each) | PASS | PASS |
| Settled dice stay until Got it (3 checks, 2.5 s each, no state change) | PASS | PASS |
| Hit counter: one tick per >= 330 ms (target 350) | min 350 ms | min 354 ms |
| Losses: one per >= 380 ms (target 400) | min 400 ms | min 396 ms |
| No two unrelated state changes within 800 ms | 0 pairs | 0 pairs |
| Beat banners >= 1.2 s | min 1286 ms (16) | min 1301 ms (16) |
| Fake clock (`?fast=1`): no dice stage, 3 turns | 5.6 s, no stage | 5.8 s, no stage |

## All gates (final build)
| Gate | Result |
|---|---|
| `dice-pace-test` 402x874 / 1366x768 | PASS / PASS (table above; banners min 1291 / 1294 ms in the final run) |
| `pace-test.js 402 874` (rival waits for Continue, 1 action per tap, banners) | PASS: 8 beats, 0 hold fails, 0 fast pairs, min banner 1306 ms; move, capture, battle, taint, card animations seen |
| `dice-test.js 402 874 D` (cube count = rules state, tumble <= 1.7 s) | PASS: act 1483 ms, hunt 1300-1345 ms, battle 1300 ms |
| rules-test / cards-test / camp-test | 110/110, 96/96 + 96/96, OK (60 chapters) |
| RULES-AUDIT | 65/65 unchanged (engine and AI untouched) |
| Gauntlet 20 AI games | Dawn 35%, Gloam 55%, 0 errors |
| Blind tester (only the lit primary, `?fast=1`) | c01 402x874 won, c05 402x874 won, c01 1366x768 won: 0 stuck, badPrimary 0, max 6 controls, 0 errors |
| Monkey 1000 taps x seeds 1-3 (temp copy, executablePath, turbo = real beats and dice stage) | 0 errors, 0 stuck |
| Scenarios phone / phone-s / pc | **54/54** (the open PC `menu` failure fixed in the game: the PC Menu and the detail windows are now real modal layers, see below) |
| Contact sheets `proof/dice2/gloamwar-{phone,pc}-sheet.jpg` | 0 flags each, looked at |
| Frame strips at real speed `proof/dice2/{before,after}/strip-*.jpg`, rival card and deal shots `proof/dice2/*.jpg` | looked at |

PC Menu scenario: at 1366 the Menu was a 742 px window over the title/board, so the title text and map names behind it read
as "text covered by a button" (the check excuses only layers covering more than 55% of the screen). Fix: the Menu drawer now
spans the screen click-through with its parchment panel painted centred (looks the same, `proof/dice2/menu-modal-1366x768.jpg`),
and `#sheet` windows sit in a full-screen click-through layer. The check is unchanged.

Bugs found and fixed on the way: the rival-card overlay first used the id `rcard`, which the result screen's card already had,
so closing a beat deleted the result card (blind tester page error); the deal banner inherited an absolute position and sat on
the battle title; the rival's die was lost when its last die ended the turn.

## Play review (UI-BAR rows)
| Row | Before | Now | Why |
|---|---|---|---|
| 1 Text size/contrast | 8 | 8 | dice captions 15 px phone / 17 px PC, uses chips 14/16, deal numbers 34/40 px; sheets 0 tiny / 0 low contrast |
| 2 Inset | 7 | 7 | tray and scene keep their 10-16 px insets |
| 3 One button style per role | 8 | 8 | Got it / Continue = gold primary; Show all / Skip ahead = secondary; Speed = pill like What just happened? |
| 4 Top bar | 9 | 9 | unchanged |
| 5 Say it once | 8 | 8 | each die said once in its 0.6 s highlight, then a short use chip |
| 6 Panels fit content | 7 | 7 | dock while dice show: line, Got it, Speed |
| 7 Start screen | 7 | 7 | unchanged |
| 8 Wide layout | 7 | 7 | tray over the board, rival card between banner and dock edge, Menu centred |
| 9 Nothing cut | 8 | 8 | 0 clipped |
| 10 Guide next to target | 7 | 7 | the dice card never covers a decision (nothing is decided while it shows; the map waits for Got it) |
| 11 No pointless taps | 7 | 7 | Slow adds Got it per turn and Continue per battle round; Normal/Fast auto-continue the dice, Instant skips them |
| Dice readable | 4 | 8 | one row, one die, one hit at a time, 350/400 ms beats, nothing moves behind |

## Weak / next
- Slow adds about 5 s per turn (dice) and about 7 s per battle round; Skip ahead / Show all / Speed are there for players who want it faster.
- Contact sheets use the fake clock, so they show the settled dice; the real-speed sequence is proven by the strips and dice-pace-test.
