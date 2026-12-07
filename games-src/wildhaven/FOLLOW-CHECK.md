# Wildhaven follow check (7 Dec 2026)

Owner (7 Dec, after the tabletop deploy fc0e0c3e): "Both games still are unplayable: gamers do not know and understand what is happening;
the turns and game should be easy to follow." Still a physical tabletop (no HUD); presentation only, rules engine untouched.
Code: `src/table.js` + `src/table.css` (+ a 1.3 s hand-over pause in `src/play.js runAI`, rulebook lines in `src/windows.js`).

## What changed on the table
- **Your player board is the hero** (phone and PC >= 60% of the screen, measured): the zoo map in the middle, sized to the room it has
  (a wide map turns a quarter on the phone so the hexes get as big as the screen allows; pictures and icons stay upright); the
  **appeal track** printed along its top edge and **conservation** along its bottom edge, each a big straight track with one wooden
  marker carrying the number; **one big coin stack** with its number; a **reputation shield**; on PC the **action-card slots 1-5** run
  along the board's bottom edge. Bonus spaces show their picture only. Tap an enclosure: a card zoom of its animal(s).
- **Turn mat** (phone: strip under the board; PC: left of it): seat marker in the acting player's colour ("Your turn" / "Juniper's
  turn"), 4 printed steps (Pick an action card, Do it, Juniper's turn, Closing time) with a wooden marker sliding to the current one,
  and ONE caption (4-9 words, 16-17 px): what to do and why ("Pick Build: your animal needs a pen", "Tap a lit space to place it",
  "Pick a card: bigger number, stronger action" on the first turns), or for 3 s what just happened ("Juniper added a Forest Boa to the
  zoo", "You took three new cards", "Closing time: every zoo collected income"). Back on your turn it says once what the rival did
  ("Juniper built a new pen, your turn now").
- **Action cards** carry a big picture, the name, a printed power line ("Build a pen up to slot size") and the slot number as a big
  badge. Rulebook "Your turn" starts with "Stronger card = bigger slot" and explains the mat. While you do the action only the played
  card keeps its badge.
- **What just happened is physical**: every change (money, appeal, conservation, reputation, X-tokens, a new building, a new animal,
  hand cards, display cards, the break marker, the played action card) pulses with a gold ring for 2 s. Hold Undo: the table before
  the last move, then the move again at 40% speed.
- **Hand-over**: after your move the board stays on your zoo for 1.3 s (your result in the caption), then the rival's board takes the
  middle of the table (PC: yours goes to the left column; phone: the whole board flips) while it acts, one move per 1.6 s with the
  caption naming each move; then straight back. The mat, the board header and the caption always name the same player.
- **Fewer numbers**: at most 9-10 visible numbers on the table (5 slot badges, coins, appeal, conservation, reputation); card costs
  and amounts live on the card zoom (the price tags on building-supply tiles stay: they are the choice).
- **Phone dock**: action cards on the pick step; your hand lies face down beside them (tap to look); while you do the action the
  dock shows the hand, the building supply (tiles show their real hex shape), choice cards or the market row. The board never shrinks.
- **Menu sample fixed**: an empty table (no game, no title, no journey map: the "empty green square") falls back to the title.
- Bugs found on the way: the story-event card was dropped by a re-render when the rival was next, so Scenario 1 waited forever for a
  choice that was no longer on screen (both reviewers hit it). Fixed (the card survives re-renders and lies on your side), plus a
  watchdog that moves a stalled rival turn on. The map box measured a mid-transition value under the test clock (tiny map in the
  contact sheets): measuring now switches transitions off.

## Acceptance
| Gate | Result |
|---|---|
| Turn mat step == engine phase over full turns, you and the rival (`tests/follow-check.js`, 7 rounds of a quick game + Scenario 1 frames) | phone PASS (118 samples), PC PASS (113 samples); steps pick, do, rival, break all seen; seat marker right in every sample |
| Caption never empty, 4-9 words (same test, every poll) | PASS phone + PC |
| Gold ring for every state change in a recorded game (same test, in-page monitor) | phone 23/23, PC 13/13 changes ringed (final build) |
| Your board >= 60% of the viewport (phone 402x874 with insets 59/34, PC 1366x768) | phone min 60.6%, PC min 60.6% (final build) |
| Visible numbers on the table <= 10 (80+ sampled states) | max 9 phone, 9 PC |
| Non-table UI <= 4 icons + the mat, nothing else outside the table (`follow-check`, `table-check` 14 states each) | PASS phone + PC |
| Blind tester (taps only the lit thing / ghost hand): lessons c1-c3, Scenario 1, first starter tables (`tests/table-blind.js`) | phone: c1, c2, c3, s01, s02, s03 reached (386 taps); PC: c1, c2, c3, s01, s02 (162 taps); 0 errors. The blind tester ends every chapter; it loses s02/s03 (it plays no strategy), which still counts as completing the table |
| RULES-CHECKLIST / `logic-test` | 348/348 PASS |
| `fuzz.js 200` | PASS |
| `camp-test` | PASS 2765 checks, 45 scenarios |
| Bot sims s01-s10 normal (`tests/strat-sim.js --n=20`) | 35-85% everywhere; shed strategy 0% everywhere |
| Monkey 1000 taps x 3 seeds (temp copy with executablePath) | seeds 1/2/3 (621/617/628 taps before the run limit): 0 errors, 0 stuck |
| ?scn= scenarios (`build-all.py --deploy`, incl. new wh-mat and wh-penzoom) | 32/32 PASS; deployed, stamped, live md5 636124751ce92db2a38e01b27e1af99a |
| Contact sheets phone (--sat 59 --sab 34) + PC, looked at (`proof/follow1/*.jpg`) | board fills the table on every cell, menu cell = title (was an empty green square), 0 low contrast; PC card names at 14 px (the audit's 16 px PC floor flags them, TABLETOP-SPEC allows 14) |

## Casual-gamer reviews (fresh reviewers, real taps at real speed, ?fx=1, ~20 min each)
- `CASUAL-REVIEW-4.md` (phone): "I could follow every turn: no"; "Feels like the real board game: yes". 5-moment check 4.5/5
  (4 right, 1 partly: a card offer that was an animal's power). Blockers: the Scenario 1 freeze (story card bug), hand-over labels
  out of step, numbers 1-5 not explained.
- `CASUAL-REVIEW-5.md` (phone + PC): "I could follow every turn: no"; "Feels like the real board game: yes". 5-moment check 3.5/5
  (one wrong: the board still showed the rival's turn after it was already theirs - the old 1.1 s linger). Same blockers.
- My score of the 10 moments against the recorded truth: 8 of 10 right on whose turn and what to do; both misses were at the
  hand-over (now one source of truth, no linger) or an unexplained card power.
- Found by the gates after the reviews and fixed: the PC blind tester looped on a lit hand card covered by its neighbour (lit cards now
  lie on top), on a multi-card discard (the hint pointed at the picked card), and the suggested action said "Pick Build" with empty
  pens waiting (now Cards when pens wait, Build only when an animal in hand has no pen big enough); a 2-line caption pushed the phone
  board under 60% (captions shortened).
- Fixed after the reviews: the freeze; hand-over (your move stays 1.3 s, no linger, the mat/board/caption always agree, news cleared at
  the hand-over); rival recap line when your turn comes back; rival's action cards named on its big board; first-turn caption about
  slot numbers; phone building supply fits the width. Not fixed: power-fired captions ("Marten power: ..."), price on hand thumbnails
  (the number budget), resuming a scenario after a reload, placeholder art (owner slots, ASSET-SLOTS.md).

## Verdict
EASY TO FOLLOW: not yet proven, because both fresh reviewers said "I could follow every turn: no" (they hit the Scenario 1 freeze and
the out-of-step hand-over, both fixed since, with tests) while both said "feels like the real board game: yes" and answered 8 of 10
"whose turn / what next" moments right. The fixed build passes every automated gate but has not been re-reviewed.
