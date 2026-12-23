# Vale of Banners: how the add-on boxes are built (data and engine rules)

Source marks: READ = read space by space from public pictures of the rule books or an online version, checked with the counts; MATH = follows from numbers in the book;
OURS = not public, our own design under the published rule. Rule text: EXPANSION-RULES.md. Original names never appear here.

## 1. Switches
`G.box` = `{x8: 1, ...}`, only the switched-on boxes, from `newGame({box})`. All off = `{}` and the game is move for move the same as before (`test/golden-test.js`): any extra
shuffle or roll happens only behind a switch. Data lives in `src/boxes.js` (after data.js, before engine.js; also in load.js and build.py/body.html).
`V.BOXES` = list `{id, name, line, opts}`; `V.boxOk(box, n, teams)` = the combinations the books allow: x10 only with n = 1 and not with x4, x9, x14; x9 only with n = 4 and not with x1, x4, x10, x14;
x14 not with x6, x9, x10. x1o (the optional chain rule) needs x1.

## 2. Estates (letters C keep, M mine, K lore, B building, P pasture, S barge; every normal one has 4/3/6/12/6/6)
Die numbers are V.NUMS unless given. Our numbers: 1-9 first printing, 10 the extra plan of later printings.
| No. | Box | Rows | Mark |
|---|---|---|---|
| 10 | base | KKKC BBSPM MBBSPS CBSCKBS KSBPKB BBPBM PPBC | READ |
| 11 | x1 | BBBB KKCPP KKSSPP CBBBBBC SPPKKM SSCMM SBBB | READ |
| 12 | x1 | PPPP BBBPB SMMCBB SCSPSSM SKBBKC KKBKB KCBB | READ |
| 13 | x1 | BBKB MCKKB MBKKKC CPBPPPB BMCSPB BSBSP SSBS | READ |
| 14 | x1 | MBBS BCMCB BPPMPB KBPKPBS KBPKBS KCSCS KBBS | READ |
| 15 | x1 | MKKC CKBBP SPBBBP SPMBBBP SSMSSP KCBBC KKBB | READ |
| 16 | x1 | BBBB CKKKP KBKKPP BBMMCSS BMSSPP CBBBP SSBC | READ |
| 17 | x1 | KKCB SSBBB BSPPPC BBCMPPK SSSPMK BBCMK BKBB | READ |
| 18 | x1 | BBBB BBCSS PPPCSS MMMCBBB SSCKKB KKPPB KKPB | READ |
| 19 | x3 | BPBC PPPKM CPMSMB KKBSSBS KBBKBS BPBKC CBBS | READ |
| 20 | x7 | BBBC CBBMM KKPMKK SSPBKPP BSBPPC BCSBB BSSK, own numbers 2543 61654 543123 6123541 254612 61256 3413 | READ |
| 21 | x12 | CMMS CBBMS BBBKBP BBCPBBP SPPKCP KBBKS KSKS | READ |
| 22 | x12 | KKBB KSMCB MSCMSB CPBBSSB KBBSKP KBPCP BBPP | OURS (edge READ: `??BB ???CB ????SB ?????SB ????KP ???CP ??PP`) |
| 23 | x4 | CBBC KKKKK SPBBSP BSBBBPM BSBBPM CSKPC MSPB | READ |
| 24-30 | x4 | seven more, found by `tools/make-estates.js` with fixed counts, no field over 8; the visible right edges of 26, 27 and 30 are kept | OURS (edges READ) |
| 31, 32 | x9 | the two sides of the team estate, section 5 | READ |
| 33 | x10 | the first solo estate, section 6 | READ |
| 34 | x10 | the harder solo estate | OURS |
Visible edges, `?` = unknown: 26 `???B ???BB ?????B ?????KK ????BK ???KB ??KC`; 27 `??KK ???SB ????SC ?????BM ????BB ????B ??CB`; 30 `??KM ???KS ????BC ?????PP ????BC ???KB ??SM`.

`V.MAPS` stays an array with index = number - 1 (no holes since x12 is in). Every map gets `cells`-like data as now plus `box`, `w`, `h`, `cx`, `cy` (size and middle in space widths / rows) for drawing.
Irregular maps are given as rows of `[start, letters, numbers]`: `start` = doubled x of the first letter, each letter 2 further, `.` = no space. `q = (x2 - r) / 2`, `r = row - middle row`; when x2 - r is odd in the first row, add 1 to every start of that map.

## 3. Drawing seats' estates (base box, closes the gap "every seat chooses")
Estate 1 for everybody stays the first game, sameMap stays as it is (journey). Otherwise: a friend on the device chooses estate and start keep like the first seat; a computer player draws a random
double-sided board (pairs OURS: 2-3, 4-5, 6-7, 8-9, 10 with 1), takes the side with the better start and the keep space M.HOME. `newGame({maps:[...], keeps:[...]})` per seat, empty = drawn.

## 4. Pedlar's road (x8), 12 tiles of 3 spaces, `[number, reward]`
Rewards: bld (take a building from a stall), kmc (keep, mine or lore), ps (barge or pasture), hall (build one stored tile), die (free action like a keep), wk (4 workers), sil (2 silver), vp (4 points),
sell (sell one kind), load (load all crates of one stall, no step on the banner track).
1 `2 bld, 4 kmc, 1 wk` · 2 `6 vp, 3 sil, 4 load` · 3 `4 hall, 3 kmc, 2 wk` · 4 `4 wk, 1 load, 6 bld` · 5 `3 hall, 5 vp, 6 ps` · 6 `3 wk, 5 kmc, 2 die` · 7 `4 die, 1 vp, 2 ps` · 8 `1 sil, 6 die, 5 bld`
· 9 `5 sell, 2 kmc, 3 vp` (1-9 READ, from three printings; the older ones print crate colours, the key colour = number is on the crates) · 10 `1 ps, 3 sell, 6 sil` · 11 `2 hall, 5 die, 4 sil` · 12 `1 bld, 6 hall, 5 ps` (10-12 OURS:
the nine known tiles use every number 4 or 5 times and every reward at most 4 times; the three fill it up to 6 of each number and 4 of each reward).
Engine: `p.road` = tile numbers (5/4/3 each with 2/3/4 players, solo 5), `p.roadN` = crates laid. `sell`: every crate goes on the next space; number equal = the reward at once, in order; road full = the sold pile.
`p.sold` and `p.kinds` count as before. Chosen order (option x8o): `{k:'road', i, to}` moves a tile while nobody has moved yet; computers sort theirs so that the kinds they hold come first.

## 5. Team estate (x9), 73 spaces: 7 keeps, 6 mines, 12 lore, 24 buildings, 12 pastures, 12 barges
Side 31 (start keep = the middle 1): row starts -9 -10 -11 -12 -11 -10 -9; left half and right half are two normal hexagons that share the middle space (right half = 12 further in doubled x).
```
CBBB..PPBK 6543..3456 | MSBMK.PBSBK 41654.55512 | BCSMKKPBSBCK 543125621323 | BBBSSSCBSCBBK 6126541426214 | KCSPBMMMSBCK 254312313452 | KSPBB.BBPPK 61256.65215 | SPPB..BPPK 3413..3143
```
Side 32 (the team chooses the 1 or the 6 in the middle column), nine rows as `[start, letters, numbers]`, `.` = rock:
```
[7,KPPBBPS,4314213] [2,SP.KCKKKPS,25.4431652] [1,SBPB..P.B.B,5563..6.3.4] [0,SB.BMCMMMB.B,62.5461521.5] [3,BCB..C.BCB,452..4.626] [0,SB.BSCSSSB.B,43.1411235.3] [1,SBKB..K.B.B,1436..5.1.1] [2,SK.PCPPPKM,64.4363421] [7,PKKBBKM,6124163]
```
Fields larger than 8 score like 8 (36), with a waystation like 9 (45).
Engine: seats 0 and 2 against 1 and 3. Shared by partners: the estate, silver, workers, crates, 2 storage spaces, lore effects, field and colour records. Own: dice, points, banner, 2 storage spaces.
Stored tiles carry `sh: 1` when they lie in the shared part; after a take with room in both parts a question `{t:'where'}` asks (`{k:'put', to: 0 own | 1 shared}`). Start: 2 silver, 3 crates a team, 3 workers for the team that starts, 5 for the other;
first round A1, B1, A2, B2. The banner track ends at 6: a barge built there puts the banner on top of the stack. Silver, workers, crates and end lore count once a team. Tie: the team with more empty spaces.
The older team mode (everybody an own estate, pooled silver) stays for the journey.

## 6. Lone steward (x10), estate 33 = four pieces of land, `[start, letters, numbers]`
```
row 1: [0,PB,64] [6,SMBB,6562]   row 2: [-1,CKC,232] [7,BPCK,4243]   row 3: [0,MS,51] [8,BSB,631]
row 4: empty   row 5: [-2,BS,24] [6,KKKP,5351]   row 6: [-3,BB,54] [5,SBCPS,12463]   row 7: [-4,PK,13] [6,BMBP,6512]
```
4 keeps, 3 mines, 6 lore, 12 buildings, 6 pastures, 6 barges. The river joins all six barge spaces: a barge space touches every built barge space. There is no other way to another piece of land.
Start: 1 silver, 2 workers, 3 crates, any keep space, any number of crate kinds, target 50 (option 20 to 80). Every round after the crate: the top tile of the white-die stall leaves the game, if it is empty the next stall clockwise.
Barge: load one stall, then all other crates on stalls leave the game; then, with 5 or more crates, one trade: give any 5, take one back-lane tile face down (`{t:'wild'}`): goes on any colour, no effect.
End-scoring lore scores when it is built, never again. Whole colour: no points; take a back-lane tile and build it at once, any number, with its effect (`{k:'lay', slot, cell}`), may chain.
Points: when I score and stay below the target I may top up with silver, 1 point each (offered when it is enough to reach the target). Target reached: counter to 0, target 5 lower (never under 5), one free action. Win: all 37 spaces in 25 rounds.

## 7. Odd tiles (x2), pale halls (x5), waystations (x6), boundary stones (x4)
- x2: k27 light lore `stackTop` (on a level space of the banner track mine is always on top), k28 light lore `buyWk` (`{k:'wk'}`: 1 silver = 2 workers, any time in my turn also inside a pale hall's action),
  black building `hoist` (question `{t:'hoist'}`, `{k:'use', b}` = the effect of any of the 8 kinds; at the end counts as one building of the best scoring kind), black pasture `flock` n 2
  (built: 2 + the best other kind in the meadow; every later pasture tile in that meadow scores it again; an own kind for the animal lore).
- x5: 8 tiles `{t:'bld', k:'pale'}` (6 light, 2 black) and light lore k29 `end:pale` 4 points each. Built: question `{t:'white'}` = any die action with the white die's number, workers may bend it and are paid. One in a field: OURS,
  the book is silent, we treat it like every other building.
- x6: `G.way` = 0-5 tiles beside the back lane, +1 each season, never cleared. Bought like a back-lane tile (`{k:'buy', slot:'w'}`), stored as `{t:'way'}`, built on an empty space of any colour with the die's number, touching, one in a field.
  No effect; the field counts one larger: `V.regPts` 1 3 6 10 15 21 28 36 45.
- x4: stones at three corners: A touches spaces 4 and 9, B touches 8 and 14, C touches 34 and 35 (index in reading order). Filled spaces that join A, B or C link them. Each new link scores 10/8/6/4/2 by season (two links = all three).
  The first to link all three also gets 5/6/7, the second 2/3/4 with 2/3/4 players. Works with every normal estate.

## 8. Crests (x11), 18 tokens: `[number, end points, effect]`
1 12 all pastures one meadow · 2 12 a worker whenever another player gains workers · 3 12 upkeep in workers, silver or both · 4 12 storage without limit · 5 12 barge: also all crates of one kind from all stalls · 6 12 copies the lore of one player
(not k27), end lore with my own buildings · 7 8 my new colour bonuses double · 8 8 mines pay double · 9 8 1 silver a crate sold (instead of 1 a sale) · 10 8 end lore double · 11 8 building a keep: may take a crest instead of the free action · 12 8 double points a crate
· 13 4 end points of all my crests double · 14 4 season end: build a stall tile at once · 15 4 season end: build a back-lane tile at once · 16 4 one die a turn may be any number · 17 4 a closed field scores as the next size · 18 4 build anywhere.
On stalls: 1 each with 2 players; 1,2,1,2,1,2 with 3; 2 each with 4; not refilled. Take: both dice unused and equal (workers may bend them, both to the same number): `{k:'crest', v, id, cell, w}` puts it on one of my keep tiles
(`tile.crest`), an old one there leaves the game. Season end, in this order: crests 14 and 15 (`{k:'lay', from:'d'|'b', ...}` or skip), upkeep crest by crest (`{k:'pay', id, w: 0|1}` or `{k:'drop', id}`), mines. While somebody has to answer,
`G.wait` = `[{s, t}]` and `V.actor` is that seat.

## 9. Orchard terraces (x13)
Six fruits, 51 double tiles: every mixed pair 3 times (15 x 3), every same pair once (6). MATH: removing one fruit takes out 16 (5 x 3 + 1), removing two takes out 29, as the book says.
Board READ: five columns of flat-topped spaces, 4-5-6-5-4 from top to bottom, numbered 0-3, 4-8, 9-14, 15-19, 20-23; column c, place k lies at height k - (n - 1) / 2. Twelve double spaces `[number, a, b, effect a, effect b]`:
layer 0: `4 0 1 ps wk`, `1 2 3 sil bld` · layer 1: `3 4 9 sell kmc`, `6 5 6 vp white`, `2 7 13 load hall`, `5 8 14 white vp` · layer 2: `5 15 20 bld dbl`, `2 10 16 hall load`, `3 11 17 ps sil`, `4 12 18 kmc wk`, `1 19 23 lane sell` · layer 3: `6 21 22 vp die`
Effects as on the road, plus white (action with the white die), lane (take a back-lane tile or a double from the store, free), dbl (take a double from the row).
Row: 6 doubles with 4 players (numbers 1-6), 3 with fewer (1-2, 3-4, 5-6). Store: 3 with 3 or 4 players, 1 with 2. Cleared and refilled each season. A double fills 2 storage spaces. First double on layer 0, later ones touch one that lies there.
Both effects in the order I choose (`{t:'pair'}`). A full layer = one bonus tile of my choice (24 tiles, 6 a set, at the start one random tile each from one set). End: every bonus tile scores one separate area of its fruit:
1 3 6 10 15 21 28 36 45 55 66 78 91. Option x13o: with 3 players one fruit is left out, with 2 two.

## 10. Paper steward (x14)
Board READ: 6 pastures, 3 mines, 4 keeps, 12 buildings, 6 barges, 6 lore; reserve: one pile for each colour and one for wild tiles. Cards: number, spaces in reading order, points gentle/middle/heavy, crest sign c, stone sign s, `$` = sells when covered.
1 `M C K` 8/12/16 c (READ) · 2 `B B P S` 14/18/22 s · 3 `C B S B` 14/18/22 c · 4 `P P M B$` 14/18/22 s · 5 `K S B P` 14/18/22 c · 6 `C K B S$ B` 18/23/28 s · 7 `S P B K` 14/18/22 c · 8 `C M B P K` 18/23/28 s · 9 `B K$ B S` 14/18/22 c
(2-9 OURS: the picture shows only parts of two more cards and the points 14/18/22; ours use up exactly the 37 spaces of the board). 10-17 with orchards = 2-9 with a sign `o` (takes a double) on the first space.
Side 2 of the board OURS where the free turns lie: the second pasture, the third building, the second barge and the second lore space.
Rules: EXPANSION-RULES.md x14 and "Paper steward: exact order". Modifiers a, b, c, d. In the engine a seat with `stew: {...}`; its whole turn is one move `{k:'stew'}` with one event per step.
