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
1.2b Before giving a game a worker: is it on the shelf, and is it not a twin of another one? (22 Dec: two workers and two reviews went into
    deep-signal, a twin of lantern-dive that is not even on the shelf.)
1.3 A new rule replaces an old one in this file. No new rule files, no new CHECK files that only say PASS.

## 2. Tutorials: a staged first game (changed 22 Dec after the owner: "one step actions make the user annoyed")
Goal: a stranger plays a real game from the first minute, then a full game alone, and can say how to win.
Status: ON TRIAL in twin-thrones and eternal-decks (its lessons were rejected twice). Other games keep their lessons and fix only their faults until the owner says yes to the trial.

2.1 One big button on the title: "First game". One sentence says who you are and how you win. The first real move comes within 10 seconds.
2.2 It is ONE real game against an easy rival on the real board, in 3 or 4 stages of about 2 minutes. No tour of the screen.
2.3 A stage adds 1 to 3 rules that belong together. What is not taught yet is not on the table (hidden, not greyed out).
2.4 Inside a stage the player chooses freely among all legal moves. At most ONE pointed-at move per new rule, only the first time it matters.
2.5 A rule is told when it first matters, in one sentence with its reason ("Wood pays for later cards: you own it, you never buy it").
    Never "tap to go on" bubbles. Max 2 texts per turn, max 12 words each, beside the thing, never over the board or the target.
2.6 Help appears when it is needed: after about 8 seconds without a move, or after a poor move ("That works. The blue card gave 3 points").
    It does not block, and it goes away when the player moves.
2.7 A tap that is not allowed gets the reason. Undo is free in the first game.
2.8 A stage ends with what happened ("You lead 9 to 6, because of two blue cards") and names the new thing in the next one. Not a star rating.
2.9 The last stage IS the full game. "I know this" skips a stage. Closing and coming back continues at the same stage.
2.10 The old one-rule lessons stay as an optional "Practise one rule" list in Help, never as the way in.
Order of rules: how I win -> what I do on a turn -> what it costs -> what the rival can do to me -> other ways to win -> special powers.
Test, both ways: film stage 1 (count texts and forced taps: at most 1 forced tap per new rule) and give it to someone new, who must then
play 3 turns of the full game with no help and name every way to win.

What the evidence says (read 22 Dec), so nobody turns this into dogma:
- Andersen et al. 2012, 45,000+ players, 3 games: help pays off in COMPLEX games (up to 29% more play time, 75% more progress), hardly
  in simple ones; help at the moment of need beat a manual up front; no evidence that restricting the player's freedom helps.
- Cao and Liu 2022, 47 players: guided teaching was rated more helpful (4.19 vs 3.50 of 5) but more boring (3.10 vs 2.50).
- A well-known designer talk (GDC 2012): learn by doing, bring in mechanics slowly, about 8 words on screen, help those who go wrong.
- A large board game site's tutorial guide says the opposite on one point: force the move. Player posts about one digital board game's
  guided tutorial: "you have to click on so many buttons and have no choices".
- NOT tested by any of them: a staged board game with free choice, or whether players remember the rules later. That is why it is a trial.

## 3. Gameplay
3.0 The 10-second test: a stranger looks at the first screen of a turn and says what to do and why. For a heavy game (many piece types, tracks,
    dice faces) that needs fewer things on the table at first (chapter 2), not more explanations beside it.
3.1 At any moment the screen answers four questions: whose turn, what can I do, what will it cause, who is winning.
3.2 A turn offers at least two options a sensible player could argue about. "Tap the only lit thing" for a whole turn is not a game;
    opening chapters may shorten the choice, never remove it.
3.3 Before I commit I see the result (cost, points, odds). After it I see the piece move and the score change, in that order.
3.4 What I rolled or drew stays in front of me until I use it.
3.5 All rules and components of the real game are in, or the rules page says what is left out. A green rules test is not proof the
    player can reach the rule: use it once by hand.
    A rule marked DESIGNED or changed "for balance" in our spec is not the real rule: list it on the game's rules page, and compare the
    spec with a public rules summary before the game is called done. (22 Dec: Nine Sleepers opened rows with 3 spaces instead of 4 to lift
    the bots' win rate; its 100+ green tests tested our own invention.)
3.5b Every piece can be tapped for its explanation at any time, also in lessons and on the rival's turn.
3.6 Undo until something hidden is revealed or dice are rolled.
3.7 The rival plays to win, and I can see why its move was good.
3.8 Owner yes = the pattern: meadowfold's rival turn, one wooden token family, calm table. Copy it.
3.9 Quick game first. When the owner says a game plays well, it gets a JOURNEY (owner, 22 Dec, for meadowfold and tidewake):
    about 20 full games on a map that is a place; one new thing per stop; Easy / Medium / Hard for the whole journey; expansions brought in one
    at a time and switchable on / off; a boss per region; rewards seen on the table; win rates simulated per stop and level, rising.

## 4. Board game feel
Hide the text: it must still look like people at a table.
4.1 The table is the screen: board, my mat and hand at my edge, rival's mat across, dice tray, supply, discard. Each has one place and never moves.
4.2 A piece is one object everywhere: the same die, token, card and colour before the roll, after it, on the board, in cards, log and help.
    Pieces differ by shape AND colour and say their name when touched.
4.3 Things move like things: dice tumble and rest, pieces travel along the way, cards turn over, tokens slide to the pile. Nothing
    teleports, nothing just appears in a list.
4.4 One event at a time: point at it, move it, let it rest, say it in one line.
4.5 The rival's turn is played on the table where I can see it: ONE tap per rival move, not per tiny step. Pointing, moving and paying
    follow each other inside that move, then it rests until I tap ANYWHERE (small "Tap to go on" at the table edge, not a pop-up).
    A rival turn needs at most 2 taps; longer turns end with a one-line summary. After 3 rounds offer once: "Let the rival play on by itself?"
    Menu > Speed holds the choice. One "Skip to my turn".
    A stop must earn itself: never for housekeeping (refilling, shuffling), never a "Continue" among MY action buttons (owner, 22 Dec, on
    Onyx Atelier: "what is the point of continue button?"). ON TRIAL in onyx-atelier: no stop at all. Each rival move plays by itself,
    rests at least 1.5 s, and everything he changed stays ringed with one summary line until I make my move; a small "Show again" replays
    it; tapping hurries it. Meadowfold keeps its Continue: he likes how it plays. Others wait for his verdict on Onyx.
4.6 The camera holds still during a turn. It moves only to show something off screen, once, and stays there until I tap.
4.6b The page and the board keep their size during a turn. Size may change only with a new screen that my own tap opened. Check:
    `node scripts/zoom-stable.js http://localhost:8780 <slug>` (22 Dec: 9 of 28 games rescaled by themselves on the laptop).
4.7 Secondary things (log, rules, scores, settings) are windows that open and close. No dashboard of boxes and tabs instead of a table.
4.8 No decoration that competes with pieces: no glow on everything, no purple gradients, no dark text on strong colour.

Copy from: twin-thrones quick game. Each rival move is named, the card lifts, travels to the rival's mat, then the coins move, one after
the other. It still fails 4.5: the rival runs on without a tap.

## 5. One set of numbers (replaces all others)
| | Value |
|---|---|
| Owner's phone (first) | 402x724, dpr 3, touch, Safari |
| Owner's laptop (same weight, he uses both) | 2048x1085, dpr 1.25 |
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
6.2 **Two films per game, at BOTH of his sizes** (402x724 touch and 2048x1085 mouse): the lesson, and a normal turn with the rival's whole
    turn. (22 Dec: 31 games were reviewed on the phone only; he then opened Basileia on his laptop and the side panel, with the main
    button in it, was twice as wide as its space.) For the laptop: `W=2048 H=1085 node scripts/turn-strip.js ...`.
6.3 **A person who did not write the code answers**, with frame numbers: Is the thing I rolled the thing I use? Who did what? What moved
    without my tap? Can I name every piece? Hide the text: is it a table? Plus chapter 2 for the first game or lesson. One "no" = not done.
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
| **meadowfold** (owner YES 22 Dec: "plays well") | 7 | 7 | 9 | 9 | 8 | 7 |
| kaiten-kitchen | 9 | 8 | 8 | 6 | 8 | 9 |
| tidewake (owner 22 Dec: "plays ok", look rejected) | 6 | 7 | 8 | 7 | 7 | 7 |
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
| deep-signal (PARKED: same game as lantern-dive) | 5 | 6 | 7 | 7 | 4 | 5 |

Faults that repeat across the suite:
- The lesson card covers or squeezes the board, often at the moment of success (2.5).
- The lesson gives a goal ("score 3 stars") but not the action, and never says how the whole game is won (2.1, 2.5).
- The rival runs on a timer; only onyx-atelier and meadowfold wait for a tap (4.5).
- Result screens close by themselves, and the lesson says "well done" only after the rivals have moved (4.4, 2.8).
- A number changes with no reason given (3.3). One thing has two names (4.2). A refused tap gives no or a wrong reason (2.7).

Copy from
- Tutorial: kaiten-kitchen (one lit target, a wrong tap answered), redline-rally (one sentence, arrow on the target, rest dimmed, a wrong tap answered), stitchwise, wildhaven.
- Gameplay: cauldron-fair ("draw: 17% risk" or stop and keep), wildmark (points and the reason on every spot before you commit), vinegrave (gain and price in one line).
- Pacing: short-fuse (points, asks, waits, result), onyx-atelier and meadowfold (each rival step ringed, named, moved, then waits), final-approach.
- Pieces: meadowfold, crown-city-smash (same dice for everyone, a word under each symbol).
- Feel: rampart-and-vine (a real tile in a tray, ghosted on the legal spaces), hollowbough, sunglaze.
