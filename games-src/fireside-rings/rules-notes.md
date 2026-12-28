# Fireside Rings: the rules in our words

**What Play starts:** match rules, 2 players, 8 discs each, full board, 4 rounds, 2 points a round (variant `tour`; decided 27 Dec: 68 shots fit a phone). The rule sheet of the box (`home`: 12 discs each, first to 100) is one tap away under "Choose a table".
Sources: BOOK = rule sheet inside the workshop mod (the second mod holds an encyclopedia summary, ENC). MATCH = the players' federation (rules of May 2026, tournament standards of July 2026). CHAMP = rules page of the yearly championship.
MAKER = shop pages of board makers. FILM = a player's study of 250 filmed shots. OURS = found nowhere, set by us. The number behind a rule is its test in `rules-test.js`.

## Set-up
- 2 players sit opposite each other, 12 discs each (R1, C4). 4 players: partners sit opposite, one colour for a pair, 6 discs each. No game for 1 or 3 in the box.
- Who begins is drawn by lot (R2). Play goes clockwise, one disc a turn (R3), until all discs are shot. The board starts each round empty.

## A turn
1. Put a disc on the start line, touching it, at least half of it in your own quadrant (R4). Not on top of another disc (R5, OURS: the sheet does not say it; further back on the line there is always room).
2. Flick it. Pushing is not allowed. Everything must lie still first.
3. **No rival disc on the board (own discs do not matter, R11):** the shot disc must end in the hole, inside the inner circle, or touching the inner circle (R7 to R9). If not, it goes into the ditch (R10). A disc of yours that it pushed stays (R12a; our reading: the sheet only speaks of the shot disc).
4. **One or more rival discs on the board:** you must hit one: directly (R18), off a peg (R20), or by pushing a disc of yours into it (R19). Then everything stays where it stops, whatever ring that is.
   If you miss, the shot disc and every own (or partner's) disc that moved go into the ditch (R15, R16), also one that fell into the hole: no 20 (R17, R17b).

## After every shot
- A disc flat in the hole is a 20: take it off and set it aside for its owner (R7). A rival disc that you knock in counts for the rival (R21), an own disc for you (R22).
- A disc that leans on the rim of the hole stays there and counts 15 (R29); it can be knocked in later (R30). OURS: until the shot is over, a disc in the hole stops the next one (R32), as it stands higher than the board.
- A disc over the edge is in the ditch for the rest of the round (R24, R28). A disc that stops touching the start line goes there too (R25).
- A disc that only slid over the start line and came back by itself stays in play (R26, MATCH).
- A disc that bounced off the outer wall back onto the board is out. What it moved stays moved, and 20s it made count (R27, R27b). OURS: touching a rival disc only on this way back is not a hit.

## Counting
- End of the round: 15 inside the inner circle, 10 in the middle ring, 5 in the outer ring, 20 for each disc set aside (R33). On a line the lower number counts (R34).
- The better side scores the difference, the other nothing (R35, R35b). Level: nobody scores.
- The next round is begun by the player to the left of the one who began the last (R37). First to 100 wins (R38).

## Match rules (`tour`, `race`, `youth`): only the differences
- 8 discs each, in pairs 6 each, youth 6 (C5). 2 points for the better side of a round, 1 each when level (R36). 4 rounds; level after 4: one more round (R39, CHAMP; MATCH leaves a level game level). `race`: first to 9 instead (R40).
- No rival disc on the board: it is enough when the shot disc **or** an own disc it moved ends in the hole, in or on the inner circle (R12b, R12d). If none does, all of them leave (R12c).
- The disc may stick out over the quadrant line as long as it still touches it (R4b).
- In pairs, the pair that begins decides which partner starts: `newGame({lead})`; the page has to ask.

## Switches
Middle rule off (R13), or strict: wholly inside the circle (R14). All ways to play the sources name, and which are not built: `content/variants.json`.

## Table manners that a screen keeps by itself
Stay on the chair, do not move the board or chair, do not touch the board out of turn, finger only, no coaching, wax only from the ditch, time limit of a tournament.

## The board and the discs
All measures with sources: `content/board.json` (checked by C1, C2). Board 660 mm wide, circles at 102, 203 and 305 mm, hole 35 mm wide and 6 mm deep, discs 32 mm wide, 8 pegs that stand 22.5 degrees off the quadrant lines:
the straight way from the middle of a quadrant to the hole is free.

## Real units: measured shots of our board
Friction is OURS (no public measure), so check this table first against a real board. Speed is taken off evenly, so twice the speed goes four times as far (P3).

| Speed at the finger | free slide | time to the hole | what a straight shot from the middle of the line does |
|---|---|---|---|
| 0.40 m/s | 7 cm | - | stops 24 cm before the hole: 5 |
| 0.60 m/s | 15 cm | - | stops 15 cm before the hole: 10 |
| 0.70 m/s | 21 cm | - | stops 10 cm before the hole: 10 |
| 0.80 m/s | 27 cm | - | stops 3 cm before the hole: 15 |
| 0.84 m/s | 30 cm | 0.66 s | drops into the hole |
| 0.90 m/s | 34 cm | 0.48 s | drops into the hole |
| 0.96 m/s | 39 cm | 0.42 s | drops into the hole |
| 1.00 m/s | 42 cm | 0.39 s | stops 13 cm behind the hole: 10 |
| 1.10 m/s | 51 cm | 0.33 s | stops 22 cm behind the hole: 5 |
| 1.30 m/s | 72 cm | 0.26 s | over the edge |
| 2.00 m/s | 170 cm | 0.16 s | over the edge |
| 3.00 m/s | 382 cm | 0.10 s | over the edge |
| 5.00 m/s | 1062 cm | 0.06 s | over the edge |

A shot drops when it would otherwise stop between the hole and about 9 cm behind it. That is a window of 15 % in force.
Knocks against FILM: thin hits part at about 85 degrees at any speed; below 20 degrees of aim the angle closes quickly; a slow full hit stops dead, a fast one follows half a disc or more (P4 to P6).

| Knock at 1.5 m/s: aim off full | angle between the two | knock at full: speed | follow |
|---|---|---|---|
| 0 degrees | - | 0.6 m/s | 1 mm |
| 5 degrees | 49 degrees | 1 m/s | 2 mm |
| 10 degrees | 67 degrees | 2 m/s | 10 mm |
| 20 degrees | 78 degrees | 3 m/s | 21 mm |
| 50 degrees | 86 degrees | 4 m/s | 38 mm |

## Confirmed and guessed
- Confirmed by two sources: turn order, start line, duty to hit, middle rule, own discs leave after a miss, ditch, line = lower number, 20s, disc counts, peg places (model and photo).
- One source: all sizes of the board (MATCH; the model in the mod agrees on edge and peg circle), scoring by difference to 100 (BOOK, ENC without the number), disc size and peg sleeve (MAKER), the difference between R12a (BOOK) and R12b (MATCH, CHAMP).
- Guessed by us, no public measure: friction, bounce of pegs and wall, line width, how worn the disc edge is. Left out: spin of the discs.
