# Sunglaze: rules of the extra boxes (written before any code)

Counts and states: `coverage.json`. Colours: 0 cobalt (blue), 1 saffron (yellow), 2 garnet (red), 3 obsidian (black), 4 frost (white-teal).
Positions are (row, column), 1-based, row 1 is the 1-space line. Sources: BOOK = official sheet, PHOTO = picture in it, FORUM = player review, LIST = shop list.
"Ours" below marks a decision the sheets do not make. Words and art must be our own.
Every switch is off in the first game; with all off the game must not change (`sim/base.test.js`).

## Before any expansion (base box gaps)
- Tests for: any free space offered on the blank wall; a full line with no space drops to the floor; marker onto a full floor.
- Score track and markers are replaced by numbers (decide whether to keep that).

## x1 Prism tiles (2017), already built, not tested
- Counts: 2 players remove 1 per colour, add 5 wild; 3-4 players remove 2 per colour, add 10. BOOK
- Take: all wild tiles of one kiln or the middle; then optionally all of one other colour there. All go to one line. Rest of a kiln goes to the middle. BOOK
- Tiling: a full line with a wild moves a wild to the wall: onto the line's colour space; all-wild line: any free space in the row. BOOK
- A wild on a colour space closes that colour for the row; counts for rows and columns; never counts for +10. BOOK
- Ours: on the blank wall a wild from a colour line counts as that colour; from an all-wild line as none.
- Needed to finish: one test per bullet (`takeSets`, `lineOk`, `placeWall`, `endBonus`, `PRISMSET`).

## x2 Two odd kilns + doubling chips (2018). BOOK
Set-up: swap two normal kilns for the two special ones (total unchanged); put 5 chips, one per colour, in a supply.
- **Walled kiln:** after a take the other tiles stay on it. It is not emptied into the middle. The offer ends only when it is empty too.
- **Sharing kiln:** after a take the taker moves the other tiles to the kiln directly left and/or right, any split, but one colour never split. The walled kiln may receive them.
  Kilns can then hold more than 4; an emptied neighbour may be refilled this way (ours: the sheet forbids neither).
- **Tiling:** in turn order from the first player (our engine already does this).
- **Chip:** once per game per player, when a tile is moved to the wall, double the points of that placement if the chip of that colour is still in the supply. Take the chip.
  So each colour is doubled at most once per game, by one player. Not end bonuses, not floor. Using it is a choice: new move at tiling.
- Not stated: the chip on a wild tile from an all-wild line (ours: any chip of the space's colour).
- Functions: `newRound` (kiln kinds, fixed seats), `applyTake` (leftovers), new split choice in `validMoves`, new double choice in `runWall`.

## x3 Glass-frame boards (2020)
Swap all boards; agree on one side; everything else as the base game. BOOK
Both sides: wall play as the blank side (any free space in the row, each colour once per row and column); printed spaces accept only their colour. BOOK
Floor, both sides: **-1, 0, -1, -2, -1, -2, -3** (running total -1 -1 -2 -4 -5 -7 -10). FORUM (two player sources; the sheet only says the values changed)

**Doubling side** (end bonuses 2 / 7 / 10): the 5 printed spaces are x2; score the placement as usual, then double. PHOTO
| space | (1,4) | (2,1) | (3,3) | (4,5) | (5,2) |
|---|---|---|---|---|---|
| colour | obsidian | frost | saffron | cobalt | garnet |

**Bonus side** (no x2; row +3, column +10, colour +12): PHOTO
| space | (2,2) | (2,4) | (3,3) | (4,2) | (4,4) |
|---|---|---|---|---|---|
| colour | cobalt | garnet | frost | obsidian | saffron |

End, winner and tie-break unchanged. No space for a full line: all its tiles to the floor (later edition BOOK).
Not stated: may a printed colour also be set elsewhere in its row or column? Literal reading: yes, and that printed space then stays empty (ours).
Functions: `wallCells`, `lineOk`, `adjPts`/`placeWall`, `floorPenalty`, `bonusOf`, `WALLC` checks in `checkInvariants`.

## x4 Five gold kilns (2022, special edition of the base game). BOOK
Every round (first set-up and every refill): shuffle all 9 kilns normal side up, lay 5 / 7 / 9, then turn as many gold side up as there are players. Fill, then apply set-up effects.
| type | count (PHOTO icons) | effect |
|---|---|---|
| extra | 1 | gets 1 more tile from the bag after set-up |
| pull | 5 (one per colour) | takes 1 tile of its colour from the left and from the right neighbour, if present |
| keep | 1 | left-overs stay on it (as the walled kiln of x2) |
| share | 1 | taker splits left-overs to both neighbours, one colour together (as x2) |
| spare floor | 1 | left-overs to the middle; the taker keeps the kiln by the floor line for the round; next floor tile goes on it, no penalty, one tile only |
Not stated: order of set-up effects when several gold kilns meet; whether the marker may use the spare space (ours: no, it is not a "tile"); use with x2.

## x5 Two festival kilns (2026 promo). BOOK
Replace one normal kiln by the special kiln of your choice.
- **Mixed kiln:** a take from it is one tile of each different colour present; the rest go to the middle; each taken tile goes to a line or the floor by the base rules (may be different lines).
- **Big kiln:** filled with 6 each round. It may not be taken from while any other kiln has tiles; tiles in the middle do not block it. (Picture in the sheet.)
- Not stated: both at once; a mixed take with fewer colours than you want (ours: the take is all colours present); use with other boxes.
Functions: `takeSets`, `legalTakes`, `applyTake` (several target lines in one move), `newRound`.

## x6 Cosmetic extras
Alternate 20-tile sets replacing one colour's look; a solid first-player marker. No rules. LIST

## Using boxes together
The sheets state almost nothing about combining. Only stated: x2 walled kiln may receive from the sharing kiln.
Ours (to test one by one): x1 and x3 with anything; x2, x4 and x5 are all "special kiln" boxes, so allow one of them at a time. A chip on an x2 space of x3 doubles twice (x4), or forbid x2 + x3.

## Second sources (checked 22 Dec)
- x3 floor values: a published review states -1 0 -1 -2 -1 -2 -3 for both sides, and 3 / 10 / 12 for the bonus side. Same as our first source. FORUM
- x4 counts: a published review counts 1 extra, 5 pulling, 1 keeping, 1 sharing, 1 spare = 9. Same as the icons. The rule text of the five effects was read in the edition's rule book. BOOK
- Not public: order of the x4 set-up effects; the Sun token on the spare kiln; a printed x3 colour set elsewhere in its row.

## How it is built (engine contract, decided before the code)
Nothing below exists in `G` when its switch is off, and no extra random number is drawn then: the plain game stays move for move the same.
- `G.ex.kilns`: `'odd'` (x2), `'gold'` (x4), `'mix'` or `'big'` (x5). One at a time, because all three boxes replace kilns (ours). `G.ex.glass`: `'x2'` or `'bonus'` (x3). `ex.prism`, `ex.gray` as before.
- `G.fk[i]`: kind of kiln i: null, `'keep'`, `'share'`, `'extra'`, `'pull0'`..`'pull4'`, `'spare'`, `'mix'`, `'big'`. Only there with `ex.kilns`. Helper `kindOf(S,src)`.
- **Turn that goes on:** `G.go={p,src,t}`: the same seat must finish with kiln `src` before the turn passes. `t:'share'`: left-overs wait on the sharing kiln; moves `{act:'share',c,to}`: all tiles of colour c go to kiln `to` (left or right neighbour, ring order), one colour per move. `t:'mix'`: the taken tiles wait on the mixed kiln; moves are normal takes from that kiln only.
- **keep:** left-overs stay on the kiln. **share:** left-overs stay until the share moves. An emptied neighbour may be filled again; a kiln may hold more than 4 (ours).
- **Chips (x2):** `G.chips` lists the colours still in the supply, `p.chip` the colour a player took (null before). At tiling, if the player has no chip and the chip of the tile's colour is there, the wall step always asks: moves `{act:'wall',r,c}` and `{act:'wall',r,c,x2:1}`. A prism counts as the colour it stands for; one without a colour has no chip. The points of that placement are doubled.
- **Gold kilns (x4):** `G.fk` is drawn anew each round: shuffle the 9 kinds, lay the first 5 / 7 / 9, turn as many gold as players. After filling: first the extra tile, then the pulls in ring order from kiln 1 (ours).
- **Spare (x4):** `p.sp` = -1 (empty) or the tile on it; gone at the end of the round (tile to the shard box). The left-overs go to the middle, the kiln goes to the player, then the taken tiles are placed: so an overflow of the same take may already lie on it. The Sun token never does (ours).
- **Mixed kiln (x5):** the first take from it leaves one tile of each kind on it (a prism counts as a kind) and moves the others to the middle; then the player places the waiting tiles one by one, in any order.
- **Big kiln (x5):** 6 tiles; no take from it while another kiln has tiles.
- **Glass boards (x3):** played as the blank wall (`ex.gray` is set too). `PRINT[side]` holds the 5 printed spaces: only that colour may go there; a prism from an all-prism rack counts as the printed colour there. A colour may also be set elsewhere in its row; the printed space then stays empty (ours). The doubling sits in `adjPts`. With an x2 chip on an x2 space the points are x4 (ours).
