# Wildmark rules notes (own words)

Components: 85 habitat tiles (25 single-terrain keystones, 5 per terrain, one animal each; 60 split tiles, 6 per terrain
pair, 2-3 animals), 5 starter triads, 100 animal tokens (20 each of bear, elk, salmon, hawk, fox), acorn tokens.
Setup: each player a starter triad; tile supply = players x 20 + 3 (solo: 43); 4 face-up tile+token pairs.
Turn: optional sweeps (four matching tokens sweep automatically, repeatedly; three matching may be swept once per turn);
acorn powers (take any tile with any token; replace any number of tokens); take a pair; place the tile adjacent to your
map in any rotation; place the token on an empty tile showing that animal or return it; a token on a keystone earns an
acorn. Refill. 20 turns each.
Scoring (A cards): bears in groups of exactly 2 (1-4+ pairs: 4/11/19/27); elk straight lines (1-4: 2/5/9/13, each elk
in one line); salmon runs where each salmon touches at most 2 salmon (1-7+: 2/5/8/12/16/20/25); hawks touching no hawk
(1-8+: 2/5/8/11/14/18/22/26); fox 1 per different animal adjacent. Habitats: largest connected group per terrain, edges
must match. Majority: 2 players 2 (tie 1 each); 3-4 players 3 first, 1 second, tie for first 2 each (three-way 1 each),
no second place after a tie. Solo: +2 per habitat of 7+. Acorns 1 point each. Tie-break: most acorns.

## Card sets B-D (implemented in src/cards.js; Quick game "Mixed B-D", Story act 3)
Bear B trio 10 each; C groups 1/2/3 = 2/5/8, +3 for one of each; D groups 2/3/4 = 5/8/13. Elk B shapes 1/2/triangle/diamond = 2/5/9/13;
C any group by size 2,4,7,10,14,18,23,28; D elk around one space by size 2,5,8,12,16,21. Salmon B runs 1-5+ = 2,4,9,11,17; C runs 3/4/5+ =
10/12/15; D runs of 3+: 1 per salmon + 1 per touching animal. Hawk B lone hawks with a line of sight, 2-8+ = 5,9,12,16,20,24,28; C 3 per sight line;
D sight pairs by kinds between = 4,7,9 (3+). Fox B kinds of animal pairs next to it 1-3 = 3,5,7; C most common neighbour count; D fox pairs by
kinds of animal pairs around = 5,7,9,11.

## Cross-check against the rulebook online (7 Nov)
Checked against an online rules reference (URL left out on purpose) and the official rules PDF listing: tile supply 43/63/83 and
solo 43 = match; four-of-a-kind sweep (repeat) and optional three-of-a-kind once per turn = match; acorn powers = match; majority bonuses
(2p 2 / tie 1; 3-4p 3+1, two-way tie 2 each, 3-4-way tie 1 each, no second place after a tie, tie for second 0) = match; solo +2 for 7+ =
match; solo removal (tile and token furthest from the stacks) = match (the token leaves the game too); tie-break most acorns then shared
= match. Card patterns B-D match the reference descriptions; their POINT TABLES were not on the pages found, so the B-D numbers above are
from memory; all later checked, see W507 below. The reference is not named here.

## Confirmed vs guessed
- Confirmed (well known): counts, turn order, sweeps, acorn powers, A-card point tables, habitat and majority rules.
- Tile animals and starter triads: published ones, see the last section.

## B-D tables checked (W507, 8 Nov)
Checked against an online rules guide listing every card: all B-D numbers match except Salmon D (needs runs of 3+) and Hawk D (4/7/9,
3+ kinds = 9); both fixed in src/cards.js with logic tests R113/R115. Source URLs kept in the local benchmark notes only.

## Gate A, 22 Dec 2026: published / ours before / ours now
Sources: R = the published rule book (PDF, pages 10 to 14, text and pictures read), G = a public rules guide with photos of the cards, S = a second public rules summary.

| Published | Ours before | Ours now | Source |
|---|---|---|---|
| Normal game: one of 4 cards drawn per animal | A cards only, B to D behind a switch, never a real mix | drawn A to D is the standard; "First game" (all A) is a named choice | R |
| A line of sight stops only at another hawk | the first empty space stopped it | only a hawk stops it (cards B, C, D) | R, S |
| Hawk D, fox D: each animal in one pair | pairs picked greedily | best set of pairs | R |
| Elk D: elk side by side around one space | any elk touching one space, also with gaps | side by side only | R, S |
| Salmon D: every run scores | only runs of 3 or more | every run. G says 3 or more; the rule book and the card picture print no smallest run, so we follow R and S | R, S against G |
| Point tables of the 20 cards | same | same, all 20 read off the card pictures | R, G |
| Family card: groups of 1 / 2 / 3+ = 2 / 5 / 9 | missing | in, "Family" | R |
| Middle card: groups of 2 / 3 / 4+ = 5 / 8 / 12 | missing | in, "Middle" | G only (R prints no numbers) |
| 15 scenarios: cards and 1 to 4 goals each | missing | all 15, alone or with rivals, live goal count | R, S |
| 25 goals of the normal game, 10 rule limits, trail of 50 | missing | still missing | R |
| 85 tiles, 5 starters: which animals on which tile | our own | still our own, said on the rules page | not public |

Our reading: "two lands may not touch" (scenarios 11 and 14) counts the touching edges of two tiles, not the two halves of one tile.
Tests: gate-a-test.js (rules, tables, scenarios, 60 games), gate-a-sim.js (balance). Computer players learnt the new cards (ai.js slotVal, gainTok).

## Tiles and Salmon D, 22 Dec (later the same day; replaces the two rows above)
- 85 tiles: published land and animal combinations. Two independent public transcriptions agree on 83; the two peak + marsh tiles
  bear/fox/hawk and bear/elk/salmon are in one of them only. All 85 fit the rule that a tile's animals live in one of its lands.
- 5 starter triads, with which half is which land: read off the pictures in the published rule book.
- Salmon D: only runs of 3 or more. A photo of a printed card (another language) and the official digital version's maker both say so.
- Point tables of all 20 cards and the Middle card: checked again against photos of the printed cards; no number differed.
