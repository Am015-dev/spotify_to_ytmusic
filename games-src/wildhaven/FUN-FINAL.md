# Wildhaven FUN-FINAL (6 Dec 2026, review -> fix loop, 3 rounds)

Each round: a fresh independent reviewer (no knowledge of the fixes) played through the real UI at real speed, on phone 402x874 with
iPhone insets and on PC 1366x768, then the findings were fixed. Rounds 2 and 3 used `?fx=1`. Automated browsers report
navigator.webdriver, and the game then switches off all motion, so the round 1 reviewer never saw the pops, flights or living zoo that
a phone shows. Sound is muted under automation in every round.

## Scores per round
| Row | R1 (live feel1/iphone1) | R2 (fun1) | R3 (fun2) |
|---|---|---|---|
| FUN | 4 | 3 | 4 |
| CLARITY | 5 | 3 | 5 |
| LESSONS | 3 | 5 | 5 |
| GAME FEEL | 4 | 4 | 5 |
| THEME/STORY | 5 | 4 | 5 |
| STRATEGY | 5 | 4 | 5 |
| AI TURN | 3 | 2 | 4 |
| PHONE LAYOUT | 5 | 6 | 5 |
| PC LAYOUT | 4 | 5 | 6 |
| TEXT READABILITY | 6 | 6 | 7 |
| STABILITY | 5 | 4 | 8 |
| Verdict | no | no | no |

Reviews: `FUN-REVIEW-R1.md`, `FUN-REVIEW-R2.md`, `FUN-REVIEW-R3.md`.

## Fixed (commits 'Wildhaven fun0..fun3')
- Max 6 controls per step:
  - Opening hand: one suggested hand, picking your own is opt-in.
  - Lesson 4: the display shows 3 cards.
  - Phone action row collapses to the chosen card.
  - Back rides on the action chip, and only where it fits.
- Fewer pointless taps:
  - The first tap on an action card starts it, and Back undoes (no Back once hidden cards were seen).
  - A step finishes itself when Finish is the only move.
  - Multi-discard is one tap per card plus Confirm; a single discard is tap it twice.
  - Use/Finish lesson steps removed (lesson 1: 10 taps to 7).
- Rival turn:
  - The map shows the rival's zoo, with one banner per rival action (named zoo, plain place names, no debug tags).
  - It auto-advances after 2.8 s; Skip still works.
  - Quick-game rivals have names from the story cast, and the default rival level is Normal.
- Breaks: a "Closing time!" card counts up each zoo's income once the break has paid out (after hand-limit discards).
- Game length:
  - The default quick game is a 14-round short game. This is an optional engine round limit, off by default, so the rules tests are unchanged.
  - Short-game results show plain points; the top bar shows "Round n of 14".
- Clarity:
  - A plain-words reason when an animal cannot go in (needs X icons / size N fence / costs N).
  - Word tips only for the selected card.
  - No "folders" / "Meet in" / "(afr)" jargon.
  - Rules book leads with How to win / Your turn / The 5 actions.
  - Playable hand cards are sorted first.
- Content (content worker):
  - Lesson 1 is a real fence choice (size 1 / 2 / 3 for a size-2 wombat, with the wrong pick explained).
  - Lesson 3 explains tucking and its reward names the placed animal.
  - Juniper has one personality and a stated stake (the town gives her our land).
  - Scenario 1 needs an animal.
  - Lessons cleared from the menu unlock the Journey.
  - A scenario is one Play on its start card.
  - Lesson finales wait 1.5 s so the animal is seen landing.
- Bugs:
  - Played-card ghost stuck on screen (flyGhost null error, 10 console errors in R2).
  - Soft-lock with no action cards after a rival turn.
  - Journey lesson result cards lit only 1 star.
  - The PC Build button was pushed below the screen by the building cards.
  - The phone Menu button and Zoo chip were cut at 402 px.
  - The PC opening hand showed 2 of 4 cards.
  - The paw mark showed on filled enclosures.
- Layout:
  - Lessons 1-3 on PC hide the display, tracks and rival.
  - PC card-picking steps give the hand the whole bottom row.
  - The mouse wheel scrolls card rows.
  - The phone map stays zoomed on spread targets.
  - The dock clears the home indicator.
  - The lesson coach bubble moves aside instead of covering the other choices.

## Gates on the final build
- `node logic-test.js` 348/348 (engine change: two optional fields, `p.meet` and `G.roundLim`, both off by default; a log line plural fixed).
- Blind tester PASS: lessons 1-10 phone; journey phone and PC; PC lessons 1, 3, 7.
- `tests/iphone-test.js --sat 59 --sab 34`: lessons 1-5 + a normal turn PASS (map >= 55 %, <= 6 dock controls, 1 bubble, 0 clipped).
- Scenarios: `build-all.py --quick wildhaven` PASS (49/49 after the scenario update; re-run on fun2 and the final fun3 build PASS).
- Monkey 1000 taps x 3 seeds: fun1 0 errors / 0 stuck (1000 / 997 / 988 steps); final build (fun3) 0 errors / 0 stuck (1000 / 991 / 1000 steps).
- Contact sheets looked at: `proof/fun1/wildhaven-phone-sheet.jpg` (402x874 with insets), `proof/fun1/wildhaven-pc-sheet.jpg`.

## Not deployed
`VIS_SLUGS="," python3 scripts/build-all.py --deploy wildhaven` was refused by the session permission check (Destructive or Unwanted
Actions). Everything is committed and pushed. The orchestrator deploys it.

## Remaining, honestly (from R3; these are why FUN is still below 7)
1. Core loop has little payoff or tension.
   - Turns feel small and there is no visible race against Juniper.
   - The rival's turn still covers your own payoff.
   - The result is a plain stats sheet.
   - Next: a you-vs-rival bar always on screen, and the rival banner waits until your +appeal / visitors animation ends.
2. Lessons are still mostly "follow the glow": one legal hex, plus a confirm tap.
   - Lesson 4 passes even if you draw instead of snapping.
   - Next: lessons as small puzzles with 2-3 real options and a visible consequence, and a lesson 4 check that requires the snap.
3. Scenario 1 still rewards 1-hex fences (7 buildings + 1 animal), and its result "unlocks" Animals and Build again.
   - Next: count only enclosures with animals, or appeal; show real unlocks only.
4. Rival-turn text is repeated across banner, dock and log on PC, and its map frame looks like yours.
5. Story lives on cards only: no in-play character lines and no quick-game story.
6. Placeholder art mismatches (lemur as a carving, elephant as a tapir, ...).
   - These wait for the owner's art (ASSET-SLOTS.md).
7. Smaller items:
   - Phone steps with many tappable things in the hand/HUD outside the dock.
   - Stale toasts carried into the next screen.
   - The lesson strip "Lesson 4 of 5" label comes from the shared shell kit.
   - "Nothing to house yet" wording.

FUN: no, because three independent reviews in a row found the core turn too small and too quiet. The lessons still teach by
following one glowing target instead of real choices, and the rival's turn and the breaks do not yet feel like a race. Clarity,
layout, stability and text are fixed, but the game is not yet fun by the owner's bar.
