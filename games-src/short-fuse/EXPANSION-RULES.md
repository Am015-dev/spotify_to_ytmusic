# Short Fuse: add-on rules, written before any code

Our own words and our own names (x1-x5, in order of year). Sources are the publisher's own free sheets, rule
leaflet and answers page, plus shop lists. Printed text is not copied; the numbers on the sheets are the printed ones.
Rows and states are in `coverage.json`. Every add-on is a switch on the start page (More, Extra boxes). x1-x3 are on by default (their jobs are open in the job list); x5 (end wires) stays off until picked; its 11 jobs are missing.

**Built: x1, x2, x3 and the public part of x5 (22 Dec), x4 (28 Dec).** Not built: the 11 kit jobs of x5 (not public).
Code: `game/src/xjobs.js` (rules, data, computer crew), `game/xui.js` (page). Tests: `game/x-test.js`, `game/base-same.js`, `game/ew-sim.js`, `game/x-play.js`.

## x1 (2024): extra job 67, marked reds. No new pieces
- Wires: all 48 blue, no yellow, 2 red per stand (2-4 players: 4 stands = 8 red; 5 players: 10).
- Reds are dealt face down, two to every stand, then mixed in by sorting.
- Beside each stand its owner lays the number tokens matching the whole-number part of its two reds
  (reds 2.5 and 8.5: a 2 and an 8). The crew therefore knows roughly where each red sits.
- Removed: red markers on the board.
- Opening token: as usual, from what is left. If a needed value has run out (after a miss or the note card),
  say it aloud and place nothing.

## x2 (2024): three pencil jobs, 68-70. New: three tracking sheets and a pencil
The team keeps one shared sheet. "Box" = one printed number to tick. A pair cut ticks one box of its value;
a solo cut of four ticks two.

### Job 68, forced dial
- 1 red, 4 yellow. Sheet: 13 rows of two boxes. Every blue value is in two boxes, yellow pairs have two.
- Completing a row forces its effect at once: 6 rows push the dial on one step, 6 pull it back one, 1 is neutral.
- Lose also if the dial is pulled back past the starting space.
- Where a value has two open boxes, the cutter chooses.

### Job 69, left to right
- 1 red, 2 yellow. Sheet: 5 rows of 5 boxes.
- You may only cut a value that is the left-most open box of some row. Rows in any order.
- Solo of four: both boxes are ticked even if only one was open (at least one must be).
- A finished row makes one break cup usable; one extra cup is usable from the start.
- At the start of your turn you may tick a usable cup: pass and name the next player.
- No legal cut: dial on 1, or use a cup.

### Job 70, links
- 1 red, 4 yellow. Sheet: a start square and 13 two-box nodes, 4 cups, 3 bonus spots.
- After the opening tokens, the first player and the next two clockwise each draw one link start-to-node (3 links).
- You may only cut values written in a reachable node; either box of a node first.
- A finished node gives its cutter's side one new link, drawn by that player without consulting.
- Cups and bonus spots joined to a finished node become usable; a bonus gives one more link.
- Solo of four: both boxes must be reachable.
- No legal cut: dial on 1, or use a cup (as in job 69).

The rows and the node map are the printed ones (`content/x2.json`, `SHEETS` in `game/src/xjobs.js`). Links always run from the start to a node. One cup hangs on no node: ours, an earned link may go to it.
Ours: the rewind card cannot be used while the fuse is at its start in job 68; two rows finished by one solo cut are settled together.

## x3 (2025): pair job 71, exactly 2 players. New: 2 heart-shaped tokens
- All blue, 1 red, 4 yellow. Yellows are dealt first, one face down to each of the 4 stands.
- Each player puts a token beside one of their two stands.
- Dual cut: the target wire must be on the partner's token stand. Your own wire may come from either of yours.
- End of turn: you may move your own token to your other stand. No talking about it.
- If you notice you cut on a stand without the token: dial on 1.
- Equipment: couples take 1-2 cards chosen by the digits of their years together (5: card 5; 12: cards 1 and 2;
  0 or a repeated digit: second card free). Others: 1 random card.

## x4 (2025, version 1.0): big crowd job, 12-30 players
Pieces: instruction sheets, a job card (4 printed), 12 fuse cards (values 1-12), 18 two-value wire cards
(1-2, 2-3, 2-5, 3-4, 3-6, 4-5, 4-7, 5-6, 5-8, 6-7, 6-9, 7-8, 7-10, 8-9, 8-11, 9-10, 10-11, 11-12), one shared
dial, 12 small markers per table, one base box per table.
- Tables of 3-5 players and a coordinator. Each table sets up as normal, plus 1 red. Cards 6 and 9 are replaced if drawn.
- Each table gets as many special cards as players: the 12 fuse cards are dealt first, then random two-value cards.
  A marker sits on each value 1-12 of each board.
- A special card unlocks like equipment: a cut pair of each value printed on it (fuse: its one value).
- Two-value card, any time: shared dial one step, either direction.
- Fuse card: when its table has cut all four of the value, the fuse is safe: dial back 1, announced, every table
  removes that marker. Until then, a table without the card that cuts its second pair of that value advances the dial 1.
- Any miss at any table advances the shared dial 1.
- No instant loss. The coordinator counts 1 for each red cut and each time the dial reaches or would pass an
  end mark. Score: 0-4 best, 5-10 good, 11-15 fair, 16+ poor.
- Level: first time, special cards before opening tokens; practised, after; experts, after plus 2 yellow per table.
- Replaces: player count, the loss rule, the dial. Built as job 72; our three rulings are in content/x4.json.

## x5 (2026): upright wires and end wires kit
Pieces: 48 + 11 + 11 upright replacement tiles, 2 end wires, 3 draw bags, 11 job cards, one rule/job booklet,
(one shop also lists a score sheet). Release late 2026; shops give different dates.

### General changes
- Tiles stand in a row on the table. "Stand" now means such a row; two-stand players have two rows.
- All base cards, tokens and the board stay compatible. Jobs 1-66 need not be finished first.

### End wires
- Sorting: one counts as 0 (far left), the other as 13 (far right).
- In play both have the same special value and are cut together.
- Optional on jobs 1-66: level 1: like blue, but a miss on one places no token, the holder only says what it is.
  Level 2: in addition, naming a wrong value on one explodes. Some jobs with very special rules forbid them.
- Probes may search for them. A probe for another value aimed only at end and red wires: "end wire" (level 1)
  or boom (level 2).
- Note card (4): not on end wires. Sweep (8): blue 1-12 only. Damper (9): also stops an end-wire explosion.

### The 11 kit jobs: full setup and rules not public
Searched: kit rule leaflet (4 pages, general rules only), publisher product and answers pages, shop lists.
Official answers only hint:

| Kit job | What is known |
|---|---|
| 1, 3 | End wires may be moved by the swap card (2) and hook card (11-11) |
| 2 | End wires must be their holder's last cut (not the game's last) |
| 4 | An "orphan" wire exists; it and the one-star end wire allow dual or solo cuts; swap and hook allowed |
| 5 | Some wires lie on top of others, so a bad choice can leave a pair uncuttable |
| 6, 7 | A player holding both end wires solo cuts them, last. 7 has columns; 2 or 4 top wires can be solo cut |
| 8 | Wires lie over others: probes need free wires, tags go on one row, a sweep also counts blocked wires |
| 9 | An end wire copies a blue value (reds/yellows may sit between); for equipment it stays an end wire; a two-stand player does not say which stand has it |
| 10 | Wires stand or lie; probes only on standing wires; moved wires keep their posture; vaporiser cuts lying ones too |
| 11 | Two towers; equipment cannot be used on tower wires |

## Using two add-ons together
- x1-x4 are single jobs and cannot be stacked with each other.
- Only x5 states a combination: end wires (level 1 or 2) on jobs 1-66.
- x5 with x1-x4: nothing public. Ours: keep end wires off those jobs.
- Jobs without end wires (our list, 32 of 66): the job's own rule picks the number, turns wires round or changes what a token means (`EW_NOT` in `game/src/xjobs.js`).
