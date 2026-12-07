# Basileia follow check (7 Dec 2026): make the turn easy to follow, still a physical tabletop

Owner (7 Dec): "Both games still are unplayable: gamers do not know and understand what is happening; the turns and game should be easy
to follow." Presentation only (`src/tab2.js`, `src/tab2.css`); rules engine, AI and campaign untouched (RULES-AUDIT 65/65 stands).

## What changed on the table
- **A) Turn mat** (`#t2mat`): a printed player aid with the turn's 5 real steps (Relic / Watch / Roll / Use dice / Goal; PC: "Move the
  relic / The Watch hunts / Roll the dice / Use the dice / Check the goal"). A gold disc slides onto the current step (red/blue disc
  when the rival acts). A seat marker with the side's emblem says "Your turn" or the rival's name and flashes when the turn changes
  hands. Phone: a strip between the board and the tray. PC: the left column. Tapping a step opens the turn guide.
- **B) One instruction line** under the mat (16 px phone, 19 px PC), 1-9 words, never blank. It says what to do now and why
  ("Pick up the Envoy die to walk the relic", "This die can: walk the relic or draw a card", "Retreat loses a goal town: better
  stand firm"). On your turn it is always your instruction. "Your moves are done: Night Court's turn" when play passes to the rival.
- **C) Dice**: ivory dice up to 58 px with their word under them. Dice you cannot use are dimmed. Tapping one says why on the line
  ("Levy die: not used in this chapter yet"), and a long-press card gives the full reason. A lifted die lights its uses on the map and
  names them on the line.
- **D) What just happened**: every changed region gets a pulsing gold ring for 2 s, with its name on a plate when 4 or fewer changed.
  A battle region gets a red ring and its name. Changes or the pulsing place off the view get a gold arrow token at the board edge;
  tap it to look there. The line states the result for 3 s ("Night Court took Chionia", "Battle round: you hit two, they hit one").
  A long-press on Undo replays the last move slowly (rings plus a gliding marker along each march). Battle and Watch dice clear by
  themselves after 2.6 s. The camera never jumps; the one exception is a battle wholly off view, which glides in once.
- **E) Three big printed tracks** in the top frame: Furnace Road (relic marker), Corruption, and the chapter goal (towns held, steps,
  points... plus the turn limit on PC). Each has a big icon and number (18-22 px) and a mini track. Tap one to read it. The nations
  track, rival dice and card counts, Watch box and turn track moved off the table into tap-to-inspect cards: the rival seat, the
  tracks and the capitals. Troop numbers show only for the lifted army and what it may attack. The line spells small numbers.
- **F) Bigger board**: cover-fit edge to edge (projected corners measured, so no wood shows under the 14-18 degree tilt). Chapters
  1-5 zoom up to 1.6x onto the chapter's corner. Table view toggles the whole map.
- **G) Coaching without overlays**: the ghost hand shows the move on every turn of chapters 1-3 while the line explains it. The Rules
  icon opens "How a turn works" with a replayable **Show me the next move** (ghost hand, 7 s) and Full rules.
- Threatened goal flags (an enemy army next door) pulse red. The battle tray says where the battle is and that each die hits on its
  mark.

## Acceptance
| Gate | Result |
|---|---|
| Turn mat shows the correct step for every engine phase, every render, full turns as Empire and as Night Court (`tools/follow-test.js`) | **PASS**: about 150 renders per side, 0 mismatches. Steps seen: Empire 0-4 on both seats, Night Court 0,1,3,4 (its dice roll by themselves after its hunt choice, so there is no Roll step) |
| Caption never empty, never > 9 words (same runs + `t2-audit` 20 states + blind runs) | **PASS**: 0 bad lines |
| Gold ring for every state change in a recorded game (army, owner, hero, relic per region, checked in the same render) | **PASS**: 22 + 22 region changes, 0 missed |
| Board >= 65% of the viewport, map edge to edge, 10 states x phone 402x874 + PC 1366x768 | **PASS** in all 20. With iPhone safe areas (59/34 px) the phone board is about 4-6 points smaller |
| Visible numbers on the table <= 12, the same 20 states | **PASS** (6-12) |
| Non-table UI <= 4 icons + the mat, no overlay (`tools/t2-audit.js`; spec rule 2 as updated 7 Dec: the mat counts as table) | **20/20 PASS** |
| Blind tester (`tools/blind2-test.js`, taps only the pulsing thing; asserts the budget and the 1-9 word line at every state) | c01 phone: won turn 5. c01 phone at real speed: won turn 3. c05 phone and PC: played to the end (lost turn 7, as before). 0 stuck, 0 budget/overlay/line breaches |
| Rules | rules-test 110/110, cards-test 96/96 + 96/96, camp-test OK 60 chapters, names-test OK, gauntlet 20 games 0 errors, RULES-AUDIT 65/65 (engine untouched) |
| Monkey 1000 taps x 3 seeds (temp copy, executablePath) | Tabletop build: seeds 1-3 **1000 steps, 0 errors, 0 stuck**. Later build (which by then opened the other session's Phone Edition by default): seeds 2, 4, 6 1000 steps clean; seeds 1, 3, 5 reached its game over; 0 errors |
| Scenarios (`build-all --deploy`) | **PASS** (22 scenarios incl. axe and text audits) |
| Contact sheets, LOOKED at | `proof/follow1/gloamwar-phone-sheet.jpg` (--sat 59 --sab 34), `proof/follow1/gloamwar-pc-sheet.jpg` |

## Casual-gamer reviews (fresh Opus reviewers, phone 402x874 + safe areas, real taps, real speed, ~19 min each)
Five "what is happening / whose turn / what next" answers each, scored against sealed truth that the driver recorded (`/truth`):
| | Review 3 (`CASUAL-REVIEW-3.md`) | Review 4 (`CASUAL-REVIEW-4.md`, after the review 3 fixes) |
|---|---|---|
| Moments correct (of 15 answers) | 11. Missed: a rival result line read as "rival's turn" on the player's turn; a battle and its retreat glow off view | 12.5. Missed: the same result-line mix-up once; the hand-over mid-turn not announced |
| FUN / CLARITY / TABLETOP / PACING / PHONE | 6 / 5 / 8 / 5 / 7 | 6 / 5 / 7 / 6 / 7 |
| "I could follow every turn" | no | no |
| "Feels like the real board game" | **yes** | **yes** (both earlier rounds said no) |

Fixed after review 3: battle region ringed red and named, a battle off view glides in once, battle/Watch results clear by themselves,
rings name their places, reveal explained, "red to attack" only when there is one, quicker rival, guide explains the plaques.
Fixed after review 4: on your turn the line is always your instruction (rival results never cover it), "Your moves are done" plus a seat
flash at the hand-over, gold edge arrows for off-view changes and targets, dimmed dice say why, threatened goal flags pulse,
battle tray header, rest vs walk and the corruption choice worded.
Not fixed here: the relic road counter can step back when the relic is placed farther from the gate (engine track, honest data);
Levy/Decree first-time explanations rely on the line and the long-press; rival turns still take 10-20 s.

Review 5 is **invalid** (its truth log shows no Basileia table game running; it played another session's Phone Edition, see below).
Review 6 stopped at its first screenshot for the same reason.

## Note for the owner / orchestrator
While this ran, another session committed a "Basileia Phone Edition" (`src/pe-*.js`, `pe.css`, 14:46-15:02 UTC) that now **opens by
default** and hides this tabletop behind its menu ("Classic Edition"). My 14:57 UTC deploy merged the branch first, so it shipped that
edition live too. I did not touch or revert that work. Which edition is the front door is the owner's call.

## Deploys
14:34 UTC and 14:57 UTC (`build-all.py --deploy gloamwar`, scenarios PASS), stamped, live md5 == `games/gloamwar/index.html`
(`b6f70cd7...`, then `a8ead42d...`).

EASY TO FOLLOW: no. Whose turn it is and what to do next now read reliably: review 4 got 12.5 of 15 answers right, and both reviewers
say "feels like the real board game: yes". But neither reviewer could yet say they followed every turn: rival results and off-view
changes still caused misreads, and the fixes for those are not yet confirmed by a fresh reviewer.
