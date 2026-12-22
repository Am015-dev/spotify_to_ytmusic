# Wildhaven rules notes (own words, real names not written)

Wildhaven adapts a modern zoo-building card-engine game one-for-one: same components, counts, costs, icons, tables and card
mechanics; only names, wording and art are ours. Engine: `src/engine.js` (+ `src/map.js`, `src/effects.js`), data: `src/data.js`
(generated; card names in `src/names.js`). Every rule below is asserted in `logic-test.js` (see RULES-CHECKLIST.md).
Tags: RB rulebook, FAQ errata/FAQ, WIKI online summary / fan card data, HOUSE our choice, UNVERIFIED plausible reading.

## Components
128 animals, 64 sponsors, 32 conservation projects (12 base, 10 return-to-the-wild, 5 breeding, 5 normal), 11 final scoring cards,
3 university kinds, 5 partner zoos, 9 bonus tiles (4 per game), 10 zoo maps (A and B for beginners, C to J with their own power).
Zoo deck = 128 + 64 + 20 non-base projects = 212.

## Setup
25 money; appeal 0/1/2/3 by seat (solo 20, 10 hard, 0 expert); conservation 0; reputation 1; 1 active helper (4 max);
Animals card in slot 1, others random; draw 8 keep 4; 2 final scoring cards; 6-card display; 3 base projects (4 with 4 players);
2 players: three base project levels blocked and the left donation column blocked. Map A has a printed kiosk + empty size-3 enclosure.

## Turn
Use one action card at strength = slot number (+1 per X-token spent; max 5 held), then it moves to slot 1. Or the X-token action:
+1 X-token, move any card to slot 1. You may not do nothing. An upgraded card works on side II from your next action.

| strength | Cards I draw/drop | Cards II draw/drop | Animals I | Animals II |
|---|---|---|---|---|
| 1 | 1/1 | 1/0 | 0 | 1 |
| 2 | 1/0 | 2/1 | 1 | 1 |
| 3 | 2/1 | 2/0 | 1 | 2 |
| 4 | 2/0 | 3/1 | 1 | 2 |
| 5 | 3/1 | 4/1 | 2 | 2 |

- Cards: break marker +2 first. Snap 1 display card: side I at 5, side II from 3. Side II draws from deck or display in reputation range.
- Animals: pay cost (-3 per matching continent icon per partner zoo), meet conditions, home in an empty standard enclosure of size >= card
  size touching enough rock/water (distinct spaces), or in the matching special enclosure (petting yard 3, reptile house 5, aviary 5 tokens).
  Side II: display cards in range for +folder money; at strength 5 may first gain 1 reputation; Animals II conditions open.
- Build: 2 money per space. Side I one building of size <= strength; side II several different ones, total size <= strength, plus reptile
  house and aviary and the II spaces. Touch an existing building (first one on a border space); no rock/water; kiosks 3 apart; pavilion +1 appeal;
  bonus spaces pay when covered; full map +7 appeal; one of each special enclosure.
- Association: tasks reputation 2 (+2 rep), partner zoo 3, university 4, project 5. Side I one task; side II several different tasks within
  strength and one donation (2,2,5,5,7,7,10,10 then 12; 2 players 2,5,7,10,12) after a task. A second worker on the same task costs 2 workers.
  3rd/4th partner zoo need Association II. Project support: once per project, a free level whose condition you meet; move a left-edge token
  (its bonus is gained). Played projects above the board: max = player count (2 min; solo 2), oldest discarded.
  Return projects: level needs enclosure size 4+/3/2-; lose the animal's appeal first, then gain conservation; enclosure flips empty.
- Sponsors: side I one sponsor level <= strength; side II several, total level <= strength + 1, display in range for +folder money.
  Break option: marker +X and X money (side II 2X).

## Tracks
Appeal 0-113, conservation 0-41, reputation 1-9 (15 with Cards II; above 15 each step = 1 appeal).
Conservation bonuses: 2 upgrade or helper; 5 and 8 a bonus tile or 5 money; first to 10: everyone drops one final card.
Reputation bonuses (WIKI): 5 upgrade, 8 helper, 11 +1 cons, 12 X, 13 card, 14 +1 cons, 15 X.
Reputation range (folder reachable): rep 1:1, 2-3:2, 4-6:3, 7-9:4, 10-12:5, 13-15:6 (rep 4->3 and 10->5 from source; rest HOUSE).

Appeal income: 0:5 1:6 2:7 3:8 4:9 5:10 6-7:11 8-9:12 10-11:13 12-14:14 15-17:15 18-20:16 21-23:17 24-26:18 27-29:19 30-33:20 34-37:21
38-41:22 42-45:23 46-49:24 50-54:25 55-59:26 60-64:27 65-69:28 70-74:29 75-79:30 80-84:31 85-89:32 90-94:33 95-99:34 100-104:35 105-109:36 110-113:37.

## Break (track 9/12/15 spaces for 2/3/4 players)
Triggerer +1 X-token. 1 hand limit 3 (5 with the college); 2 Double/Sting/Squeeze tokens off; 3 helpers back, board refilled;
4 display folders 1-2 discarded; 5 income: appeal, kiosks (1 per adjacent building that is not an empty enclosure or kiosk), sponsor
income, uncovered left-edge income spaces (they also pay once at the moment they are uncovered); 6 marker reset.

## End and score
Score = appeal + 2 x min(cons,10) + 3 x max(cons-10,0) - 114. When your score reaches 0 at the end of your turn, every other player
takes one more turn; if it happens in a break, everyone takes one more turn. Then final scoring cards (max 4 cons each; one dropped if
nobody reached 10), sponsor end effects. Tie: most project supports.
Solo: no break marker; 27 turns in rounds 7,6,5,4,3,2 with a break after the first five (each blocks the lowest donation); win at score >= 0.

## HOUSE / UNVERIFIED points (be honest)
- UNVERIFIED Sting (-1 strength on next use) and Squeeze (-1 strength, no X-tokens on that card); victim picks the card. Double = action twice (FAQ quote of glossary, so verified).
- HOUSE map layouts, bonus hex icons, left-edge bonus order for all 10 maps (`pub:"ability"` in the data = only the power is published); building shapes (standard, special and the 15 unique buildings).
- HOUSE hidden sponsor lines: research archive now takes 1 card; patronage cards pay their income once when played; water engineer /
  stone surveyor pay 1 per covered space already next to water/rock when played. Reputation requirement 3 (6 for the three pledge cards),
  appeal requirement 20 where the source hides the number.
- HOUSE breeding projects: level needs 3/2/1 animals of the category whose continent matches one of your partner zoos.
- HOUSE non-base projects give no extra card-play bonus (source lacks it). Bonus tile set: x3, enc3, card3, m10, mult, uni, zoo, upgrade, rep2.
- HOUSE solo: Sting/Squeeze do nothing; Swipe takes 1 card in range; Trance uses one of your own slot 1-3 cards.
- HOUSE bonus actions (Extra Errand) use the card's current strength and do not move it. Drive = one other full action.
- HOUSE "play an icon" triggers fire for cards only; partner zoos trigger only the new-icon-type sponsor. "Connected" water/rock = touching your buildings.
- UNVERIFIED farm-friend animals give 3 appeal each (source text says 3 per icon); missing Tinker value read as 1.
- Final cards use the first-edition printed thresholds (match the rulebook example).

## Zoo maps, checked again 22 Dec 2026
| Point | Published | Ours before | Ours now | Source kind |
|---|---|---|---|---|
| Number | 2 beginner + 8 advanced | 2 + 2 | 2 + 8 | rule book, shop review |
| Choosing | advanced: dealt 2, keep 1, before the cards | always map A | dealt two (default), any of the ten, or the first-game map for all | rule book, public FAQ |
| C tower | animal into a standard pen beside it: +2 appeal, again after a release | same | same; the tower counts as rock | glossary, FAQ |
| D open areas | standard pen beside one counts 2 spaces bigger | same | same; counts as water | glossary, FAQ |
| E lake | spaces around the lake give back money | missing | 2 money each (the amount is ours: "more or less what you pay") | shop review, FAQ |
| F trade dock | connected by a building beside it; once per own turn 1 hand card for 3 money, not in the break | missing | same | glossary, review |
| G kitchen | break: 1 money per built space around it; left edge: free reptile house or aviary without Build II | missing | same; counts as rock | glossary, FAQ, review |
| H study house | connected: an animal may miss 1 condition, not rock, water, size, cost; not for sponsors | missing | same | glossary, FAQ |
| I kiosk lane | 3 spaces give a free kiosk; all covered: +1 per kiosk in the break; left edge: tuck up to 2 cards, now and at each break | missing | same | glossary, FAQ |
| J patrons | 3 spaces: turn cards over until a sponsor; all covered: sponsors 1 level lower, also when paid | missing | same | glossary, FAQ |
| Left-edge income spaces | pay at once AND at every break | only at the break | both | rule book, FAQ |
| Beginner maps | 1 conservation at once and at every break on the left edge | 3 money at the break | same | shop review |
Still ours: where the hexes, rocks, water, locked and bonus spaces lie, and the order and mix of the other left-edge bonuses. Not built: extra bonuses some
maps print for the last helper, partner zoos or universities (found only as "certain maps", without a list).

Simulation 22 Dec, computer (easy) on both sides, 64 games per map against the other special maps, seats swapped, 512 games, none stuck, 53 to 59 turns and 8 breaks each:
C 58 %, D 66 %, E 38 %, F 47 %, G 56 %, H 41 %, I 55 %, J 22 %. Patron Heights is weak for the computer (it covers all three patron spaces in half of its games).

## What Play starts (22 Dec 2026, playbook 3.5c)
| Point | Published | Ours before | Ours now |
|---|---|---|---|
| Play button | one full game against 1 to 3 rivals (or solo) | the Journey: 2 pens, 9 appeal, 10 rounds, no rival | the full game against 1 rival (1 to 3 or solo to choose); the Journey is a button of its own, "Quick game" is gone |
| Zoo map | basic map for a first game, later two special maps dealt, keep one | hidden in the quick game | basic map in the first game, from the second game on two are dealt; all ten can be picked |
| End | the two scoring markers of a zoo meet | right in the engine, not shown on the table | one track for all zoos, both markers of each on it |
| Final scoring cards | two dealt, only I see them | dealt, but never shown | open on the laptop, one tap away on the phone |
| Conditions of a card | printed on the card | only told after a refused tap | on every card, small and large |
| Laying a building | the player turns the tile | the first fitting way was built at once | it lies there first, turn it, then build |
| Start player | drawn at random, appeal 0, 1, 2, 3 in turn order (rule book p. 5) | always me | drawn |
| Rummage | throw away a display card or swap a hand card, stop at any time | the card said "Take", no stop and no hand on the phone | says what it does, both sides and Stop in reach |
18 rounds stays as a named house rule at the bottom of the window, off by default.
