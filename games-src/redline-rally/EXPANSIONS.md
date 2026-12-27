# Redline Rally: build specification for expansion 1 (rain), 2 (tunnels) and 3 (gravel, section 10)

Built on 22 Dec 2026: `src/exp-data.js` (all data), `src/engine.js`, `src/ai.js`, tests `exp-test.js` and `exp-table-test.js`, count in `coverage.json`. Sections 7 and 8 are the plan as it was before the build; the line numbers in them are old.
The corner lines come from `cor`, not from the drawn points. The rule sheets of all three boxes were read again on that day: no difference to sections 1 to 6.
Source marks: **BOOK** = the publisher's rule sheet, text or its printed pictures. **PHOTO** = the publisher's or publisher shop's product pictures. **LIST** = fan wiki or component
list (some read only through a search engine). **FORUM** = rules primer on an online-play site. **SHEET** = a public one-page table of circuit numbers. **SUM** = follows by arithmetic from marked numbers.
**OURS** = our reading or choice; it says so in the text.
## 0. NOT FOUND (do not guess; each has a safe way to build without it)
| # | What | Build it like this until found |
|---|---|---|
| 1 | Cactus Bend: rival lines before corners 1b (limit 7, exit) and 2 (limit 6) | FOUND 23 Dec 2026 on a photo of the board: 5 and 9 |
| 2 | Cactus Bend: aggressive marks on spaces 12-18, 34-36, 41, 42 | FOUND 23 Dec 2026: also on 12 and 13, none on the others |
| 3 | Dune Ring: aggressive marks before corners 8 and 4 (spaces 22-25 and 30-33) | FOUND 23 Dec 2026: no mark there |
| 4 | Cactus Bend: the press letters of its circuit card | FOUND on the printed card (content/x1.json): see Press letters in section 2 |
| 5 | Event e18: which pile the lost heat card comes from, and what happens with no heat there | ours: engine, else hand, else discard; none left = nothing |
| 6 | Event e16: does crossing by slipstream still earn a card? The card text says only "slower than the limit" | ours: speed below the limit is the only condition |
| 7 | Automated rival cards for car colours 7 and 8 (the shared cards have 6 columns) | automated rivals only use colours 1 to 6 |
| 8 | Draft: official word on a tunnel or road sign at the landing space | ours: nothing special, only the text in 4.2 |
Lower certainty, but found: the split 5 + 19 on Cactus Bend (SUM), the circuit of e12 (two lists say Riviera Coast, one says Cactus Bend; taken: Riviera Coast), salvage 4 on g49 (LIST; the print is too small to confirm).
## 1. What is in each box
| Component | Expansion 1 (rain) | Expansion 2 (tunnels) | Source |
|---|---|---|---|
| Circuits (one board, two sides) and circuit cards | 2 + 2 | 2 + 2 | BOOK |
| Car, gear pawn, player mat (one more player) | 1 each (orange) | 1 each (purple) | BOOK |
| Speed cards 1-4, three each | 12 | 12 | BOOK |
| Start cards (0, 5, one heat) | 3 | 3 | BOOK |
| Heat cards | 15 | 9 | BOOK |
| Stress cards | 5 | 6 | BOOK |
| Advanced garage cards | 12 (nos. 49-54, two of each) | 12 (nos. 55-60, two of each) | BOOK |
| Sponsor cards | 7 (one new kind) | 7 (one new kind) | BOOK |
| Event cards | 4 (season 4) | 4 (season 5) | BOOK |
| Score pad, rule sheet | 1 + 1 | 1 + 1 | BOOK |
No new weather tokens, road signs or automated rival cards in either box (BOOK: not in the lists).
## 2. The four circuits
Space numbers are the engine's: 0 = first space after the start line; a corner at index `i` lies between space `i-1` and space `i` (same as Red Canyon: 12, 33, 49, 57).
Two lines with one limit and "chicane" = section 3.1. `legs` = spaces between the rival line and the corner line, as in TRACKDEFS.
| | Storm Bridge (exp. 1) | Cactus Bend (exp. 1) | Blackrock Pass (exp. 2) | Dune Ring (exp. 2) |
|---|---|---|---|---|
| Spaces | 60 (LIST, PHOTO, SHEET) | 60 (BOOK, SHEET) | 109 (BOOK) | 55 (BOOK) |
| Laps | 2 (LIST, SHEET) | 3 (SHEET) | 1 (BOOK) | 3 (BOOK) |
| Heat / stress per car | **7** / 3 (LIST, SHEET) | 6 / **2** (LIST, SHEET) | 6 / 3 (BOOK) | 6 / 3 (BOOK) |
| Corner lines | 5 | 6 | 11 | 5 |
| Limits in racing order | [4 4] 2 5 3 | [7 7] 6 4 [2 2] | 5 4 [4 4] 2 5 2 3 [4 4] 3 | [5 5] 3 8 4 |
| Corner index | 10 12 18 45 53 | 14 19 38 44 50 51 | 11 15 29 32 44 65 85 92 95 98 103 | 9 13 16 26 34 |
| Start to corner 1, then leg by leg | 10, 2, 6, 27, 8 | 14, 5, 19, 6, 6, 1 | 11, 4, 14, 3, 12, 21, 20, 7, 3, 3, 5 | 9, 4, 3, 10, 8 |
| Last corner to the start line | 7 | 9 | 6 | 21 |
| Check | 60 | 60 | 109 | 55 |
| Rival lines (`legs`) | 7 2 5 8 6 | 10 ? ? 6 5 1 | 8 4 7 3 5 8 5 6 3 3 5 | 8 4 3 10 7 |
| Special | 19 flooded spaces, road crosses itself on a bridge | two chicanes, no water | 36 tunnel spaces, two chicanes | 30-space straight, one chicane |
[ ] = chicane. Sources of the legs: Storm Bridge counted on the printed board (BOOK), the 27 also by SHEET (longest straight 26 + the 0 space); Cactus Bend 14, 6, 6, 1, 9 counted (BOOK),
19 = second-longest straight 18 + 1 (SHEET), 5 = the rest (SUM); Blackrock Pass counted (BOOK), adds up to 109 and 36; Dune Ring from its circuit card (PHOTO: 30, 4, 3, 10, 8) and the board (BOOK).

**Flooded spaces, Storm Bridge** (BOOK picture; 19 by LIST): 5-9, 10, 38-44, 49-52, 53-54. In words: the 5 before the chicane, the first one inside it, the 7 before the limit 5 corner, 4 before and 2 after the limit 3 corner.
**Bridge**: spaces 0-2 pass over spaces 29-30 (BOOK picture). Only drawing: no rule links the two roads.
**Tunnel spaces, Blackrock Pass** (BOOK picture; 36 by LIST): 16-23 (8), 37-41 (5), 45-48 (4), 61-70 (10), 79-87 (9). Corners at 65 and 85 are inside a tunnel.

**Aggressive marks** (chevrons; section 3.2), space: count (BOOK picture)
| Circuit | Marks |
|---|---|
| Storm Bridge | 7, 8, 9: 1 each |
| Cactus Bend | 10, 11, 12, 13: 1; 37: 1; 47, 48, 49: 1 |
| Blackrock Pass | 8, 9, 10: 1; 26, 27, 28: 1; 90, 91: 1; 92, 93, 94: 1; 97: 1 |
| Dune Ring | 6, 7: 1; **8: 2**; 10, 11, 12: 1 (none on 9, 13-15; see NOT FOUND 3) |
| Foxmoor Park (base circuit) | the space directly before the limit 6, 5 and 4 corners: 1 each (BOOK, allowed as an extra) |

**Press letters** (BOOK or PHOTO, circuit cards). A letter on a chicane always means its exit line.
Storm Bridge: A and E = chicane exit, B = limit 2, C = limit 5, D = limit 3. Dune Ring: A and E = chicane exit, B = 3, C = 8, D = 4.
Blackrock Pass: A = the limit 4 at 15, B = first chicane exit (32), C = the limit 5 at 65, D = the limit 2 at 85, E = second chicane exit (98). Cactus Bend: A and E = first chicane exit, B = the limit 6, C = the limit 4, D = second chicane exit.
## 3. Rules both expansions share
Turn steps as in the engine: 1 shift, 2 play cards, 3 reveal and move, 4 last-car bonus, 5 react, 6 slipstream, 7 corners, 8 discard, 9 draw.
### 3.1 Chicane (BOOK)
1. Two corner lines in a row with the same limit and 1 or more spaces between them; striped blue kerbs on both sides.
2. Step 7: each line is checked and paid on its own. Speed 6 over both lines of a limit 4 chicane = 2 + 2 = 4 heat. With 3 heat: pay the first, spin at the second and stop just before the second line (FORUM).
3. Road signs: draw ONE sign per chicane. A corner sign counts for both lines. A sector sign counts from the exit line to the next corner.
4. The spaces between the two lines belong to no sector: no sign or weather effect there (FORUM, LIST). The sector before the chicane ends at the entry line.
5. Press at a chicane: exit line only.
6. Signs needed: Storm Bridge 4, Cactus Bend 4, Blackrock Pass 9, Dune Ring 4. The 12 signs in the box are enough.
### 3.2 Aggressive automated rivals (BOOK)
1. Look only at the space where the automated rival STARTS its turn. Each mark there lets it cross one more corner line this round: 1 line normally, 2 with one mark, 3 with two.
2. The distance does not change: limit of the next corner + number, or top speed, as today. Only the stop "before the next line" moves further on.
3. Expansion 1 has single marks only; double marks came with expansion 2.
4. Automated rivals ignore flooded spaces (LIST) and tunnels (they hold no cards).
## 4. Rules of one expansion only
### 4.1 Expansion 1 (rain)
**Flooded space, step 1 (BOOK).** The car stands on a flooded space when the round starts: shifting DOWN costs 1 heat more. Down one = 1 heat, down two = 2 heat. Shifting up or staying costs the same as ever.
Without the heat that gear cannot be chosen; too few playable cards = the normal stall rule (FORUM). Only the starting space matters; driving through or landing on water costs nothing. The heat is paid at the shift, before any card.
**Deep Cool # (new symbol, optional, step 5, BOOK).** Look through your discard pile and put up to # heat cards from it back into your engine. No heat there = wasted. The hand is not touched.
It is not cooling: it also works where the weather says "no cooling" (FORUM). The cold-weather bonus does not raise it (OURS, same logic).
### 4.2 Expansion 2 (tunnels)
**Tunnel (BOOK).** While the car is on a tunnel space, no card may go from the HAND to the discard pile. This beats every effect that allows it: events, garage cards, signs.
- Step 8: no discard if the car stands in a tunnel after moving. Step 5: Calm down (drop stress) is not possible while the car stands in a tunnel; it is possible once a reaction has moved the car out.
- Still allowed: cooling (goes to the engine), Scrap (from the deck). Paying heat, Deep Cool, Salvage, Quick play do not discard from the hand either (OURS, follows from the text).
- A stall in a tunnel: heat still fills the missing cards, because that is playing, not discarding (OURS).
**Draft # (new symbol, optional, step 5, BOOK).** Move forward up to # spaces. Every space entered, the last one too, must be empty, and the space right in front of the last one must hold at least one car.
1. So there is at most one landing space: right behind the next car ahead, if it is 2 to #+1 spaces away.
2. It is not speed: corner checks use the speed without it. A corner line crossed by a draft is still checked in step 7.
3. It is not slipstream: no longer with slipstream symbols, not stopped by "no slipstream", and it does not earn a press card. A normal slipstream may follow in step 6.
4. It may cross the finish line, or move a car on behind it. (Slipstream may not.)
5. Several Draft symbols: use them one by one (other reactions in between) or add them up for one longer draft.
Published examples: draft 1 + 2 used as 3, then slipstream 3 with an Open Straight sign. Or: draft 1, last-car +1 speed, draft 2 over 1 space, slipstream 3.
## 5. New cards
### 5.1 Advanced garage cards, two of each (fields as in GARAGE; `ice` = Deep Cool, `draft` = Draft)
| No. | Family (ours) | Data | Source |
|---|---|---|---|
| 49 | Air Scoop | sp 1, ice 1, dig 4, lim -1 | BOOK picture; dig 4 LIST |
| 50 | Air Scoop | sp 0, ice 1, calm 1, slip 1 | LIST |
| 51 | Air Scoop | sp 1, ice 1, cool 1, scrap 1 | LIST |
| 52 | Air Scoop | sp 3, ice 1, scrap 3 | LIST |
| 53 | Air Scoop | sp 4, ice 1, scrap 4 | LIST |
| 54 | Air Scoop | plus 1, ice 1, lim -1, back 1 | LIST |
| 55 | Nose Wing | plus 1, draft 3 | BOOK picture |
| 56 | Nose Wing | sp 0, draft 1, now 1, back 1 | LIST |
| 57 | Nose Wing | sp 2, draft 2, dig 2, scrap 5 | BOOK picture, LIST |
| 58 | Nose Wing | sp 3, draft 1, scrap 3, lim +1 | BOOK picture, LIST |
| 59 | Nose Wing | sp 4, draft 1, back 1, scrap 4 | BOOK picture, LIST |
| 60 | Nose Wing | sp 6, heat 1, draft 2 | BOOK picture, LIST |
### 5.2 Sponsor cards, 7 of each, one use (firms ours)
| Id | Firm | Data | Source |
|---|---|---|---|
| s6 | Highvent Airworks | sp 0, ice 2, once | BOOK picture |
| s7 | Swiftline Wings | sp 5, draft 2, once | BOOK picture |
### 5.3 Events (names ours). Sponsor = cards each driver starts with. Press letters: section 2
| Id | Season, race | Circuit | Sponsor | Press | Rule | Source |
|---|---|---|---|---|---|---|
| e11 World Tour | 4, 1 | Storm Bridge | 0 | B and C | a press corner gives 2 sponsor cards, not 1 | BOOK picture |
| e12 Storm Front | 4, 2 | Riviera Coast | 1 | B | slipstream only in gear 3 or 4 | LIST |
| e13 Safety Kerbs | 4, 3 | Cactus Bend | 1 | C | heat cards may be discarded from the hand in step 8 | LIST |
| e14 Cloudburst | 4, 4 | Storm Bridge | 1 | none | no last-car bonus: no +1 speed, no extra cooling | LIST |
| e15 White Knuckles | 5, 1 | Foxmoor Park | 2 | D | at most 1 card discarded in step 8 | LIST |
| e16 Wave to the Crowd | 5, 2 | Red Canyon | 0 | C | a press corner gives a card only when your speed is BELOW its limit | BOOK picture |
| e17 Lights Out | 5, 3 | Blackrock Pass | 0 | A and C | stress cards may be discarded in step 8 (never in a tunnel) | LIST |
| e18 Boiling Point | 5, 4 | Dune Ring | 1 | B | 1 lap more (4); for each lap completed, 1 heat card leaves the game in step 8 | LIST, PHOTO |
`press` indexes (0-based place in the corner list): e11 [2, 3], e12 [1], e13 [3] (NOT FOUND 4), e14 [], e15 [3], e16 [2], e17 [1, 5], e18 [2].
All eight also use weather and road signs and the usual one garage card per race.
## 6. How it combines
- **Players**: each box adds 1 car: 7 with one, 8 with both (BOOK, LIST). Two cars a space, pole first, as today. The last TWO cars get the bonus from 5 cars on, still two with 7 or 8.
- **Points**: 9 6 4 3 2 1; places 7 and lower get nothing (BOOK picture: places 7-12 carry no number).
- **Garage**: nos. 49-60 join the advanced pile: 62 becomes 74, 74 or 86; all cards 96 becomes 108, 108 or 120 (SUM). The regular pile stays 34. Market = drivers + 3.
- **Sponsors**: 35 becomes 42 or 49 (SUM). **Stress box**: 37 becomes 42 (rain), 43 (tunnels), 48 (both) (SUM).
- **Weather**: its setup changes come on top of the circuit's own heat and stress. Storm Bridge in Fog = 8 heat; Cactus Bend Overcast = 1 stress (SUM). Water on the road is not a weather zone.
- **Seasons**: play 4 and 5 as they are, or mix the events into a season of your own (BOOK). One garage card is carried on, as today.
- **With each other**: every card works on every circuit, base ones too. No published rule changes when both are used. Draft into a flooded space or out of a tunnel is normal.
## 7. The code today, and what each rule touches
Already there, no work: finish and lap counting for any `laps`; `legs` per circuit; per-line corner payment and spin at the second line (`fullCorners`); road sign on a corner (`roadAt`); press list; `G.noAdr`;
fields cool, calm, slip, scrap, dig, back, now, plus, lim, heat, once; one garage pick, swap, points, carry-over; `CHAMP_PTS[k] || 0`.
| Rule | Where | Change |
|---|---|---|
| Expansion circuits | data TRACKDEFS; engine `isFull` | `isFull` also true when the circuit has `exp`, so the basic path never needs the new rules |
| Heat and stress per circuit | `fullDeal` | start from `def.eng \|\| ENGINE0` and `def.x \|\| 3`; `c.xh = c.eng - ENGINE0` already keeps `fullCheck` right |
| Corner places | track.js `buildTrack` | none, but the drawn points must give exactly the indexes of section 2: one test per circuit |
| Chicane, one sign | `fullGame` (the `o.road` line) | walk `T(G).list`; the entry line does not draw; a corner sign is copied to both indexes; a sector sign goes on the exit index |
| Chicane, no sector inside | `zoneAt` | returns {} when the space lies between entry and exit |
| Aggressive rivals | `legendTurn` | `cornersIn(G, a, to)[1]` becomes `[1 + marks]`, marks = `def.aggr[start space]` or 0; start space modulo N, also for negative places |
| Flooded road | `gearOpts(c)`, `planCost`, `planError`, shift step of `resolveNext`, `validMoves` | one helper `shiftCost(G, c, g)` used by all; callers outside: play.js:77, ai.js (2), first.js if used, three test files, sim-levels.js |
| Deep Cool | `fullReveal` and `applyCard` (sum), `reactOpts`, `act`, `canCool` | new option `ice`, n = min(q.ice, heat in discard). Count it as payable heat where a card's cost is checked, since it may be used first |
| Draft | `applyCard`, `reactOpts`, `act` | `q.drafts` list like `q.slips`; option `draft` with n = the needed distance; spend the cheapest set of symbols that reaches it; move `c.pos` without touching `q.speed` |
| Tunnel | `reactOpts` (calm), `fullCorners` (human and computer discard) | helper `inTunnel(G, c)`; skip both |
| Events | `eventWatch`, `fullCorners` (press), `slipOpts`, `discardChoice`, `fullGame` | fx keys below. `discardChoice` refuses H and X today: allow by event |
| 7 and 8 cars | `newGame`/`fullGame`/`seasonNew` (`Math.min(6`), COLS, DRIVERS, `di[i % 6]` | limit = 6 + number of boxes in use; automated rivals must get a colour below 6 (today `col: i` puts them last) |
| Boxes in use | `garageCards`, SPONSOR pile, STRESS_BOX, `fullCheck` | counts depend on `G.exp`; `fullCheck` compares with fixed totals today and would report false errors |
Screens: title.js:22-25 and full.js:155 (6 cars), full.js:47 (rival lines), full.js:133-140 (seasons end at 3), live.js, world.js:76 (`% 6` colours), table.js 42/78/80 (gauge drawn for ENGINE0 heat: Storm Bridge needs 7, Fog 8).
New question kinds: none. `draft` and `ice` are two more options of the 'react' question; NEW-PARTS.md needs their two rows.

**Computer drivers (ai.js)**
- `fullPlan`: `shiftCost` through `gearOpts(G, c)`. For a landing space that is flooded, subtract about 1 heat when the next corner will force a lower gear.
- `aiReact`: `ice` first if a must-pay card needs it, otherwise last (after boost, whose heat it can fetch back). `draft` when spaces won minus corner heat is positive; before slipstream; try it again after boost or the bonus.
- `aiDiscard`: nothing in a tunnel; at most 1 in e15; in e13 and e17 heat or stress first. `garageWorth`: add values for `ice` and `draft` (ours, tune by simulation).

### New data keys
| Key | Where | Meaning |
|---|---|---|
| `exp: 1 \| 2` | TRACKDEFS, FAMILIES or GARAGE row, SPONSOR, EVENTS | box it belongs to; absent = base |
| `eng`, `x` | TRACKDEFS | heat and stress per car if not 6 and 3 |
| `chic: [[entry, exit]]` | TRACKDEFS | corner list places, e.g. Blackrock Pass [[2, 3], [8, 9]] |
| `flood`, `tunnel: [[from, to]]` | TRACKDEFS | space ranges, both ends included |
| `aggr: {space: marks}` | TRACKDEFS | section 2; Foxmoor Park gets one too |
| `over: [[from, to]]` | TRACKDEFS | spaces drawn on the bridge |
| `ice`, `draft` | card fields + two SYMBOLS rows (optional ones) | Deep Cool, Draft. Not `sup`: that name is taken by the start cards |
| `scoop`, `nose` | FAMILIES | the two new families, each needs a part picture |
| fx `press2`, `slipgear: 3`, `disc: 'H' \| 'X'`, `noadr`, `discmax: 1`, `pressslow`, `laps: 1`, `lapheat` | EVENTS | e11, e12, e13 / e17, e14, e15, e16, e18, e18 |
| `exp: [1, 2]` | newGame option, `G.exp`, season `ch.exp` | boxes in use. Off by default, so old saves and counts stay valid |
`lapheat`: the card leaves the game, so lower `c.xh` by 1, or the heat count check fails.
## 8. Order of work: every slice ends with a race one can play
| # | Slice | Playable result | Test that must pass |
|---|---|---|---|
| 1 | Dune Ring: chicane, one sign, no sector inside, aggressive rivals, `isFull` by circuit | a 3-lap race with drivers or automated rivals | indexes 9 13 16 26 34; speed 6 over [5 5] costs 2; one sign for the chicane; rival on space 8 may cross 3 lines |
| 2 | Cactus Bend: `x: 2` | second circuit of its kind | 2 stress per car; indexes of section 2; stress count stays right |
| 3 | Storm Bridge: `eng: 7`, flooded road, bridge drawing, gauge with 7 and 8 | the water race | 19 flooded spaces; down 1 = 1 heat, down 2 = 2, up 2 = 1; no heat = no lower gear |
| 4 | Blackrock Pass: tunnels | the long one-lap race | 36 tunnel spaces; no discard question inside; calm blocked inside, open after leaving; cooling and scrap work |
| 5 | Garage 49-54 and s6 (Deep Cool), then 55-60 and s7 (Draft), `G.exp` counts | new cards on every circuit | both published draft examples; draft blocked by a car in between; crosses the finish; each new kind in 3 races, as full-test.js does |
| 6 | Seasons 4 and 5, own season with new events | two new seasons of 4 races | one test per event; whole seasons without a count error |
| 7 | Cars 7 and 8: colours, drivers, table layout on a phone, menu | 8 cars | 8 cars start in 4 rows; automated rivals only in colours 1-6; phone check with 7 rivals at the edge |
After each slice: golden-test.js unchanged, full-test.js with whole races on the new circuit, `sim-levels.js` for the rounds per race. Seven slices = seven worker briefs.
Slices 1 to 4 depend on each other only through slice 1. Slice 5 needs none of the circuits. Slice 6 needs 1 to 5.
## 9. What was looked for and is not public (22 Dec, late evening)
- **Promo circuits or promo cards: none found** (publisher pages, shops, reviews, two searches). The rule sheets name one extra only: the aggressive marks on Foxmoor Park, which are in.
- **The box for automated rivals** (2026): its rule sheet is public (BOOK), its 36 rival cards and 36 ability cards are not; one product picture shows parts of three cards. Without the numbers it would be a
  game of our own, so it is counted in coverage.json and not built.
## 10. Expansion 3 (gravel), counted 22 Dec from the rule sheet (BOOK) and a reviewer's straight photographs of both boards, both circuit cards, the four events and five of the six garage kinds (PHOTO); the sixth is printed in the rule sheet
**Box**: 2 circuits and their cards, 1 car (12 speed cards, 3 start cards, mat, gear pawn), 15 heat, 5 stress, 12 advanced garage cards (nos. 61-66, two of each), 7 sponsor cards (one kind), 4 events (season 6), score pad, rule sheet.
| | Ochre Valley | Ironwood Ring |
|---|---|---|
| Spaces, laps | 71, 2 | 62, 2 |
| Heat / stress per car | **7** / 3 | **5** / 3 |
| Limits in racing order | 4 3 2 6 5 2 4 | 5 [2 2] 6 4 4 |
| Corner index | 11 18 24 34 46 55 62 | 11 23 24 37 45 52 |
| Leg by leg (last corner to first: over the line) | 20 7 6 10 12 9 7 = 71 | 21 12 1 13 8 7 = 62 |
| Rival lines (`legs`) | 7 6 5 9 8 5 7 | 8 5 1 9 7 7 |
| Aggressive marks | none | 20, 21, 22: 1 each |
| Press letters | A 4 (first), B 3, C 6, D 5, E 4 (last); the two 2s have none | A 5, B chicane exit, C 6, D and E the two 4s |
| Special | gravel | long straight, one chicane |

**Gravel spots, Ochre Valley** (PHOTO, space by space). Both spots: 13-15, 24, 52-56. Outside spot only (the one away from the race line): 7-12, 16-20, 25-27, 47-51, 57, 58. All others: none.
**Gravel rule** (BOOK): in step 9, when the played cards are thrown away, a car standing on a gravel SPOT pays 1 heat if it has one in the engine; without heat nothing happens. Automated rivals have no heat: nothing.
**Extra slipstream** (new symbol, optional, step 6, BOOK): after a slipstream, if the car is again beside or right behind a car, it may slipstream once more; one more time for each symbol. All slipstream bonuses count
again; the sector bonus is that of the sector where each jump starts. Not speed. Published example: speed 4; slipstream 2 + 1; then 2 + 1 + 2 (weather zone); then 2 + 1; two corners crossed, no heat.
| No. | Family (ours) | Data |
|---|---|---|
| 61 | Side Skirts | plus 1, again 1, lim +1, calm 1 |
| 62 | Side Skirts | sp 1, again 1, slip 1 |
| 63 | Side Skirts | sp 1, again 1, back 1 |
| 64 | Side Skirts | sp 2, again 1, now 1 |
| 65 | Side Skirts | speed 2 or 3, again 1 |
| 66 | Side Skirts | speed 4 or 6, again 1, heat 1 |
| s8 | Rumble Ridge Aero (sponsor) | speed 0 or 4, again 1, once |

| Id | Season, race | Circuit | Sponsor | Press | Rule |
|---|---|---|---|---|---|
| e19 Narrow Streets | 6, 1 | Riviera Coast | 1 | E | the whole slipstream is 1 shorter |
| e20 Easy Start | 6, 2 | Ironwood Ring | 1 | C | before the race every driver puts all his stress cards into his discard |
| e21 The Crowd Roars | 6, 3 | Lagoon Straight | 0 | none | the first 2 cars over corner B get a sponsor card, every lap; automated rivals take a place but no card |
| e22 Ask the Mechanics | 6, 4 | Ochre Valley | 1 | B | before the race, in grid order: 1 heat and 1 stress more, or 1 heat and 1 stress less |
Our readings: e19 also shortens an extra slipstream (each jump 2 + bonuses - 1). e22: automated rivals choose nothing. e20: the cards go there before the first hand is drawn.
**Together with the other boxes**: 7, 8 or 9 cars; advanced garage pile 62 + 12 for each box, sponsor pile 35 + 7 for each box; no printed exception between boxes. Draft (box 2) may end beside or behind a car and so open a slipstream chain (box 3).
