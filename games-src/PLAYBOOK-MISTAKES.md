# Suite playbook and post-mortem (22 Dec 2026, all games except Nightrun)

This file wins over every other rule file in games-src when they disagree. Rules here are numbered so a report can say "3.2 fails".
Chapters: 1 repeated mistakes, 2 tutorials, 3 gameplay, 4 board game feel, 5 the one set of numbers, 6 how we work, 7 suite scores.

## 1. Repeated mistakes
What the owner reported, what our files said, and that it came back.
| Topic | Owner reported | We wrote | Came back |
|---|---|---|---|
| Too fast to follow | 5, 6, 8, 21, 22 Dec ("human can not track") | PASS three times (PACING-, DICE-PACING, CAMERA-CHECK) | every time |
| Tutorials | 7 and 24 Nov, ~6 and 19 Dec ("pointing where? lessons are meaningless") | PASS (FEEL-CHECK, IPHONE-CHECK) | yes |
| No strategy, not fun | 8, 14, 20 Nov, 19 Dec ("select a dice, there is no strategy") | FIXED, then a new gate | yes |
| Rules missing | 8 Nov, 8 and 19 Dec ("not all rules apply") | rules tests green | yes |
| Dice and tokens | 5, 19, 22 Dec ("inconsistent dices and tokens") | PASS (DICE-CHECK) | yes |
| Not a board game | 8 Nov, 6, 7, 19, 21, 22 Dec ("a spreadsheet") | PASS (TABLETOP2-, FOLLOW-CHECK) | yes |
| Unreadable, ugly | 14 Oct, 7 Nov, 19, 21, 22 Dec ("purple with dark font", twice) | "fixed" | yes |

SCORES.csv: 2 of 31 rows reach overall 7. No clear owner "yes" to any shelf game was found in the repo.

Why the same mistakes return:
- **We measured, we did not watch.** Milliseconds, pixels and taps passed while a person could not follow the turn. Workers were
  told "measure first, look last".
- **We closed his complaints ourselves.** PASS in our own file was the end of it.
- **Rule files disagreed.** Five minimum text sizes, at least four phone sizes, "never a Continue" next to "always Continue".
- **Every answer was one more layer or one more gate.** Basileia: 78 commits since 1 Dec, a new view file on top each time.
- **Low scores blocked nothing.** "FUN: no" was deployed because the time budget was spent.
- **Generic orders.** On 22 Dec 19 workers got the same pasted complaint instead of the faults of their own game.

Rules
1.1 The same complaint twice: stop patching, redesign that part, delete the old layer.
1.2 Only the owner closes an owner complaint. Until he says yes, the status is "please retest".
1.3 A new rule replaces an old one in this file. No new rule files, no new CHECK files that only say PASS.

## 2. Tutorials
Goal: a stranger plays one full turn alone afterwards, and can say how to win.
2.1 First screen: ONE way to start learning ("Learn to play"). First sentence says who you are and how you win.
2.2 The lesson is the real game on the real board: the player makes a real move and sees what it causes. No slides of text.
2.3 One new idea per step, one sentence, max 12 words. Every tap teaches a rule, a reason or a choice. No "Next" just to move on.
2.4 The words sit beside the thing, with an arrow that touches it. The thing is lit, on screen, not covered, and stays put until tapped.
2.5 The order: goal -> my turn -> one choice between two real options -> what it caused -> the rival's turn -> how points come -> play on.
2.6 At least one step lets the player choose wrongly or differently and says why it matters.
2.7 A wrong tap gets an answer ("Not that one: tap the green die"). It never does nothing.
2.8 The last step hands over the same table: "Your turn, alone." Help stays one tap away.
Test: someone who has not seen the game plays the lesson, then one turn without help, and names the goal. Fails = redo the lesson.

## 3. Gameplay
3.1 At any moment the screen answers four questions: whose turn, what can I do, what will it cause, who is winning.
3.2 A turn offers at least two options a sensible player could argue about. "Tap the only lit thing" for a whole turn is not a game;
    opening chapters may shorten the choice, never remove it.
3.3 Before I commit I see the result (cost, points, odds). After it I see the piece move and the score change, in that order.
3.4 What I rolled or drew stays in front of me until I use it.
3.5 All rules and components of the real game are in, or the rules page says what is left out. A green rules test is not proof the
    player can reach the rule: use it once by hand.
3.6 Undo until something hidden is revealed or dice are rolled.
3.7 The rival plays to win, and I can see why its move was good.
3.8 Quick game first. A journey with rising difficulty and rewards comes after the quick game is good.

## 4. Board game feel
Hide the text: it must still look like people at a table.
4.1 The table is the screen: board, my mat and hand at my edge, rival's mat across, dice tray, supply, discard. Each has one place and never moves.
4.2 A piece is one object everywhere: the same die, token, card and colour before the roll, after it, on the board, in cards, log and help.
    Pieces differ by shape AND colour and say their name when touched.
4.3 Things move like things: dice tumble and rest, pieces travel along the way, cards turn over, tokens slide to the pile. Nothing
    teleports, nothing just appears in a list.
4.4 One event at a time: point at it, move it, let it rest, say it in one line.
4.5 The rival's turn is played on the table where I can see it. After each of its steps the game waits for my tap ANYWHERE, with a small
    "Tap to go on" at the table edge, not a pop-up. Menu > Speed can make it run on. One "Skip to my turn".
4.6 The camera holds still during a turn. It moves only to show something off screen, once, and stays there until I tap.
4.7 Secondary things (log, rules, scores, settings) are windows that open and close. No dashboard of boxes and tabs instead of a table.
4.8 No decoration that competes with pieces: no glow on everything, no purple gradients, no dark text on strong colour.

Copy from: twin-thrones quick game. Each rival move is named, the card lifts, travels to the rival's mat, then the coins move, one after
the other. It still fails 4.5: the rival runs on without a tap.

## 5. One set of numbers (replaces all others)
| | Value |
|---|---|
| Owner's phone (first) | 402x724, dpr 3, touch, Safari |
| Owner's PC (second) | 2048x1085, dpr 1.25 |
| Must not break | 375x667 and 1366x768 |
| Text | body 16, nothing under 14 on a phone; 16 on PC; contrast 4.5:1 |
| Touch target / board piece | 44 px / 32 px |
| Board share of the phone screen | at least 55% while choosing |
| Dice | tumble up to 1 s, then rest until used |
| Piece or card move | 0.4 to 0.8 s |
| Rival step | waits for a tap; on auto speed at least 1.5 s after it rests |
| Line of guidance in play | one, max 12 words |

## 6. How we work
6.1 **Film first.** From games-src: `node scripts/turn-strip.js "<url>/?dev=1" <outdir> "Start" "Roll" ...` then OPEN strip.png. One film
    before, one after: that is the picture budget, not dozens of screenshots.
6.2 **Two films per game:** the lesson, and a normal turn with the rival's whole turn.
6.3 **A person who did not write the code answers**, with frame numbers: Is the thing I rolled the thing I use? Who did what? What moved
    without my tap? Can I name every piece? Hide the text: is it a table? Plus chapter 2 for the lesson. One "no" = not done.
6.4 **One game to the owner's yes, then copy its solution.** Others may be worked on meanwhile, each with its OWN faults in the brief.
6.5 **Draw the turn before code** when redesigning: 5-7 screens, what lies on the table, what moves, what is tapped.
6.6 A row under 7 blocks deploy and blocks "ready". Out of time = "not done".
6.7 "Ready" says what was looked at and what was not. prepush-gate.sh only proves the build is not broken.
6.8 Up to 20 workers (owner, 22 Dec), one game each, checked once when due. Finished work is filmed before anyone calls it done.

Worker brief (fill the capitals)
```
Fix ONE game: GAME (folder, slug). Branch alex/brave-carson-rbpmlk. Read games-src/PLAYBOOK-MISTAKES.md first.
Faults of THIS game: FRAME or PICTURE + WHAT IS WRONG + RULE NUMBER.
Film, fix, film again, open both films. Keep before and after strip.png.
One command per Bash call; scripts and commit messages with the Write tool; git commit -F <file>.
git add explicit paths, fetch, merge, push after each fix. No force-push, no deploy, no pull request.
Commit message: one plain line, no attribution trailers. No original game, publisher or designer names.
Edit only this game's folder. Restore REVIEWS/gate-wide.md after a gate run. Never weaken a test.
Report: fixed (frame numbers, rule numbers), not fixed, not looked at, pushed sha.
```
Running workers: at +3 min look once for a permission prompt; before archiving check the commits are on origin; the local test server
stops after 2 h or a restart, check it before asking the owner to test; deploy is blocked for the coordinator: say it once.

## 7. Suite scores
Film review of 22 Dec, phone 402x724, 0-10 (5 = a stranger struggles, 7 = fine). Faults per game: REVIEWS/suite-22dec/. Nothing here was
played to the end. Bold = 7 or more in every row, waiting for the owner's retest.
| Game | Tutorial | Gameplay | Pacing | Pieces | Feel | Layout |
|---|---|---|---|---|---|---|
| **cauldron-fair** | 7 | 9 | 7 | 8 | 8 | 8 |
| **rampart-and-vine** | 7 | 8 | 7 | 9 | 9 | 7 |
| **short-fuse** | 7 | 8 | 9 | 8 | 8 | 7 |
| **redline-rally** | 9 | 8 | 8 | 8 | 7 | 8 |
| **sunglaze** | 8 | 8 | 7 | 8 | 9 | 8 |
| **meadowfold** | 7 | 7 | 9 | 9 | 8 | 7 |
| kaiten-kitchen | 9 | 8 | 8 | 6 | 8 | 9 |
| tidewake | 6 | 7 | 8 | 7 | 7 | 7 |
| onyx-atelier | 6 | 8 | 9 | 9 | 7 | 6 |
| wildmark | 6 | 8 | 7 | 9 | 6 | 8 |
| crown-city-smash | 6 | 7 | 6 | 8 | 8 | 7 |
| wildhaven | 8 | 6 | 6 | 6 | 7 | 7 |
| wickdeep | 6 | 7 | 7 | 7 | 7 | 6 |
| via-tessera | 6 | 7 | 7 | 7 | 7 | 6 |
| emberclimb | 6 | 7 | 8 | 7 | 6 | 7 |
| doorkick-dungeon | 6 | 7 | 7 | 7 | 7 | 6 |
| nebula-aces | 5 | 7 | 7 | 7 | 7 | 6 |
| twin-thrones | 5 | 7 | 6 | 6 | 7 | 6 |
| gloamwar (Basileia) | 6 | 6 | 5 | 6 | 7 | 6 |
| eternal-decks (Nine Sleepers) | 7 | 6 | 5 | 7 | 6 | 5 |
| perch-and-plume | 3 | 7 | 5 | 7 | 5 | 5 |
| sands-of-qamar | 3 | 5 | 7 | 6 | 7 | 4 |
| shipwreck-isle | 4 | 5 | 5 | 5 | 4 | 4 |
| vale-of-banners | 6 | 5 | 5 | 6 | 4 | 4 |
| thornbound | 5 | 5 | 6 | 4 | 8 | 5 |
| hollowbough | 5 | 7 | 5 | 8 | 9 | 6 |
| stitchwise | 8 | 6 | 7 | 8 | 7 | 6 |
| vinegrave | 6 | 7 | 6 | 6 | 6 | 5 |
| final-approach | 7 | 7 | 8 | 6 | 8 | 6 |
| lantern-dive | 5 | 6 | 5 | 6 | 6 | 6 |
| deep-signal | 5 | 6 | 7 | 7 | 4 | 5 |

Faults that repeat across the suite:
- The lesson card covers or squeezes the board, often at the moment of success (2.4).
- The lesson gives a goal ("score 3 stars") but not the action, and never says how the whole game is won (2.1, 2.3).
- The rival runs on a timer; only onyx-atelier and meadowfold wait for a tap (4.5).
- Result screens close by themselves, and the lesson says "well done" only after the rivals have moved (4.4, 2.5).
- A number changes with no reason given (3.3). One thing has two names (4.2). A refused tap gives no or a wrong reason (2.7).

Copy from
- Tutorial: kaiten-kitchen (one lit target, a wrong tap answered), redline-rally (one sentence, arrow on the target, rest dimmed, a wrong tap answered), stitchwise, wildhaven.
- Gameplay: cauldron-fair ("draw: 17% risk" or stop and keep), wildmark (points and the reason on every spot before you commit), vinegrave (gain and price in one line).
- Pacing: short-fuse (points, asks, waits, result), onyx-atelier and meadowfold (each rival step ringed, named, moved, then waits), final-approach.
- Pieces: meadowfold, crown-city-smash (same dice for everyone, a word under each symbol).
- Feel: rampart-and-vine (a real tile in a tray, ghosted on the legal spaces), hollowbough, sunglaze.
