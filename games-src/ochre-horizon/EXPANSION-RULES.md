# Ochre Horizon: what every extra box changes (research before building, 22 Dec 2026)

All of x1 to x11 are built (`game/src/boxes.js`: switches and pages) and on by default since 23 Dec (key `oh3_ng2`); new maps are in the choice of the map, the lone rival is a way to play alone. Mixes: `game/mixes-test.js`, the page: `game/switches-test.js`. Our names only; all wording is our own. Sources: BOOK = publisher rule book or rule sheet; LIST = public card database (a public code
repository of the published cards). x1..x11 as in coverage.json. Where BOOK and LIST differ it is said.

## Notation (card lists)
`id cost type tags: requirement -> effect; points`. type a = one-time (green), l = lasting (blue), e = event (red), o = opener, f = company (number = start credits).
Tags: bld spc pow sci ear jov plt mic ani cit zoh (the sister planet) wld (any, chosen when used). Resources mc st ti pl en ht; fl floater, mic/ani/ast on a card.
`+3 pl` = stock; `P mc+4` = production; TR = rating; T/O/Z = temperature / oxygen / sister-planet steps; sea = place a sea tile; city, green = place that tile;
`fl>any 2` = put 2 floaters on any card that takes them; `draw 2 sci` = turn cards until 2 with that tag; `act:` = blue action, once a generation; `/` = or.
`req 2 ear` = 2 earth tags; `rule X` = party X rules, or I have 2 delegates in it. Words: Ochre = the planet, Zohra = the sister planet, outposts, the council.

## Base box, still open (do before any extra)
- No "standard game" without the corporate block: published = 137 cards, 10 companies (the block adds 71 cards, 2 companies) and everybody starts with 1 production of all six (BOOK, LIST).
- Removing cubes/resources "from any player" is optional in the book (all, part or nothing; may be oneself). Ours takes the full amount from another player (BOOK).
- Solo neutral towns: the book places them by the cost numbers of 4 revealed cards; ours picks at random (BOOK). Special tiles (11 different) look alike in ours.
- The base map was compared space by space with LIST on 22 Dec: all 61 the same.

## x2 Two more maps (2017) (BOOK + LIST)
Replaces the base board's spaces, 5 goals and 5 prizes; prices and points as base. All else unchanged.
Map A "Deep Basin": no volcanoes, no reserved city, so the two cards that need them may go on any land. Heat bonuses. The south-pole space costs 6 mc and gives a free sea (with its rating).
Goals: 8 different tags; 5 cards in play with a requirement; 3 tiles on the two bottom rows; 6 energy production; 3 jov tags.
Prizes: most green tiles; most one-time (green) cards; most spc tags; most resources on cards; most bld tags.
Map B "High Peaks": no reserved city; 4 volcano spaces (one gives 3 cards).
Goals: every production raised at least 1 (company start counts); 10 production of any one resource; 4 tags plt+mic+ani together; 15 blue+green cards in play; 5 played events.
Prizes: most cards in play costing 20+ (no events); most steel+energy; most tiles below the middle row; most tiles beside sea; highest rating (decide this prize first).

## x3 The sister planet (2017) (BOOK)
Adds: a board with track Z 0..30 % in 2 % steps (15), each step +1 TR; bonus 8 % draw 1, 16 % +1 TR; 4 city spaces off the planet (not beside anything). Z does NOT end the game.
49 cards, 5 companies, resource floater, tag zoh. Standard project Air Scrub: 15 mc, Z 1. One extra goal (7 floaters) and one extra prize (most zoh tags): 6 to choose from, still max 3 claimed and 3 funded.
Cards that shift requirements (+-2) shift Z too. New phase after production, the **solar phase**: 1) if temperature, oxygen and seas are full the game ends now (last greenery, score);
2) the first player, for the government, raises one unfull track 1 step or places a sea; no TR or bonus to anyone, but cards that watch still fire. Variant: skip step 2.
Solo: must also fill Z (15 steps) to win; still TR 14 and 14 generations; step 2 runs 13 times at most. Variant: deal one company of this box to each.

## x4 Head start (2018) (BOOK)
Adds 35 opener cards (own deck), 7 projects, 5 companies. Set-up: deal 4 openers with the companies and 10 cards, keep 2 free; after all companies are paid, each in order plays both;
they stay in play and their tags count. Still generation 1. Wild tag: nothing when played, counts for goals/actions, never for prizes or end scoring.
Solo: 12 generations instead of 14. New solo variant (any box): win at TR 63 within 14 (12 with openers) generations; adds standard project 16 mc = TR 1.
May play the 7 cards and 5 companies without openers. Variant: one company of this box plus one other.

## x5 Moon outposts (2018) (BOOK)
Adds 11 outpost tiles (draw players+2; 5 with 2 players), a fleet table, 1 fleet each, 49 cards, 5 companies. Track marker starts on step 2 of 7.
Three tiles (microbe, animal, floater) are closed until a card that can hold that resource is in play; then marker to step 2.
New standard project: settle, 17 mc: put a cube on the lowest free track step (push the marker up if needed), take the build bonus. Max 3 per tile, 1 per player per tile.
New action (not a standard project): trade, pay 9 mc or 3 energy or 3 titanium, send a free fleet to a tile with no fleet; take the income at the marker; every settler gets the settler bonus;
marker then drops to just after the last cube. Solar phase step 3 (after government step if x3): fleets come home, each marker +1.
Solo: start at mc production -2; draw 4 tiles, keep 3, chosen with company and cards.

| tile (ours) | build | trade by step 1..7 | settler bonus |
|---|---|---|---|
| power | en prod 1 | en 0 2 3 5 7 10 13 | 3 en |
| steel | st prod 1 | st 1 2 3 4 6 8 10 | 2 st |
| microbe (closed) | 3 mic>any | mic 0 1 2 3 4 4 5 | 1 mic |
| sea | place a sea | +1 production: mc mc en en pl pl pl | 1 mc |
| plant | pl prod 1 | pl 0 1 2 3 4 5 6 | 1 pl |
| heat | ht prod 1 | ht 2 3 4 6 8 10 13 | 2 ht |
| credit | mc prod 2 | mc 1 2 4 7 10 13 17 | 2 mc |
| animal (closed) | 1 ani>any | ani 0 1 1 2 2 3 3 | draw 1 |
| cards | draw 2 | draw 0 1 2 2 3 3 4 | draw 1, discard 1 |
| floater (closed) | 3 fl>any | fl 0 1 1 2 3 3 4 | 1 fl |
| titanium | 3 ti | ti 0 1 1 2 3 4 5 | 1 ti |

## x6 The council (2019) (BOOK)
Adds council board (6 parties), 31 event cards (+5 promo ones that need x3/x5), 6 policy tiles, 7 delegates each + 14 neutral, 16 cards, 5 companies, goal tile "rating 26".
Set-up: the rating-35 goal becomes 26 (base map). 1 delegate each in the lobby, 6 in reserve; 1 neutral chairman. Reveal the coming event: neutral leader in its first party, that party is dominant.
Reveal the distant event: neutral in its first party. No current event in generation 1. Ruling party at start: Growers (policy on, no bonus).
Action (any number): lobby a delegate into a party, free from the lobby (1 a generation), else 5 mc from reserve.
Leader: first delegate; replaced only by someone with strictly more. Dominant: most delegates; changes only on strictly more. Influence 0-3: chairman 1, leader of dominant party 1, a plain delegate there 1.
Solar step 4, after steps 1-3: (a) everybody TR -1; (b) current event (counts capped at 5, then influence added or subtracted; "first player" places give no bonus; a full track is not changed);
(c) dominant party rules: new policy tile, its bonus to all, old chairman and that party's non-leaders go home, its leader becomes chairman (+1 TR), dominance to the largest party (tie: clockwise), refill lobbies;
(d) coming -> current (add its second-party neutral), distant -> coming, reveal a new distant (add its first-party neutral).
No council step in the last generation. End: every party leader and the chairman is worth 1 point. Solo: as written, choose normal goal or TR 63.

| party (ours) | bonus when it takes power | policy (action phase only) |
|---|---|---|
| Settlers First | 1 mc per bld tag | each tile I place on Ochre: +1 st |
| Researchers | 1 mc per sci tag | 10 mc: draw 3, once a generation |
| Unionists | 1 mc per zoh+ear+jov tag | ti worth +1 |
| Furnace | 1 mc per ht production | 10 mc: en and ht production +1, any number |
| Keepers | lowest TR +1 (ties all; solo: if TR 20 or less) | every TR step costs 3 mc; without it no raise |
| Growers | 1 mc per plt+mic+ani tag | +4 mc per green tile I place |

### Events (effect; party on reveal > party on becoming current). Inf = influence; "max5" = count capped before influence
K=Keepers S=Settlers First R=Researchers U=Unionists F=Furnace G=Growers
- free sea (first player) +1 pl, 1 st per inf; S>G
- 1 ti per jov (max5)+inf; K>U
- 2 mc per played event (max5)+inf; U>G
- +1 floater on every floater card, +inf floaters on one (promo); U>K
- each loses 2 floaters or 10 mc; draw inf (promo); F>G
- 10 mc if 9+ different tags, inf counts as tags; R>R
- first player removes a sea; 1 standard resource per inf; K>U
- keep only 3+inf plants; G>K
- score inf+bld tags+own cities (no cap): best +2 TR, second +1 (solo: 10 -> 2, 5 -> 1); G>S
- 2 mc per full 5 TR over 15 (max 5 sets) and per inf; F>U
- lose all heat; lose 2 mc per bld tag (max5) - inf; F>G
- 2 mc per ear (max5)+inf; K>U
- en production +1 per 2 pow tags (inf counts as tags, no cap); R>F
- 2 mc per spc (max5)+inf; U>U
- mc production +1 per own outpost, 1 ti per inf (promo); R>U
- lose 3 mc per own outpost (max5) - inf (promo); S>R
- lose 1 ti per jov (max5) - inf; S>G
- lose 4 mc per tile beside sea (max5) - inf; F>G
- lose 3 mc per bld (max5) - inf; G>S
- discard 2 cards; 2 mc per inf; F>K
- 1 st per st production (max5)+inf; R>S
- lose 3 mc per 5 TR over 10 (max 5 sets); mc production +1 per inf; F>K
- ear tags + inf (adds!): most loses 2 TR, second 1 (solo: lose 2 if 4+); U>S
- lose 4 mc per city (max5) - inf; S>K
- steel and energy production -1; 1 st per inf; U>K
- 1 mc per card in hand (no cap)+inf; K>R
- temperature -2 steps (the 0 degree sea can be earned again); draw inf; F>F
- lose 3 mc per spc (max5) - inf; U>F
- lose 3 mc per blue card (max5) - inf; R>S
- 2 mc per sci (max5)+inf; G>R
- +1 resource on every card that has some; draw inf; R>G
- 2 mc per city (max5)+inf; K>S
- 1 pl per pl production (max5)+inf; S>R
- 2 mc per zoh (max5)+inf (promo); S>U
- temperature +2 steps; ht production +1 per inf; R>F
- TR -4, inf prevents 1 each; S>F

## x7 Head start, second helping (2024) (BOOK)
Needs x4. 25 openers, 24 projects, 5 companies. Openers may now have actions/effects (they act like blue cards but never count as blue for goals/prizes). Each card shows which of x3/x5/x6 it needs:
leave those out, or discard and redraw. An opener you cannot carry out: reveal, discard, take 15 mc. Variant: choose from 3 companies and 6 openers.

## x8, x9 Four more maps (2024) (BOOK for names and special spaces, LIST for numbers and layout)
Own 5 goals and 5 prizes each. "No reserved city" and volcano handling as in x2 (cards needing them go anywhere / on the map's own volcanoes).
- Great Plain (x8, large, 4-5 players): longer tracks: 11 seas, temperature to +14, oxygen to 18 %, sister track to 33 % (1 % steps above 30). Track bonuses: heat production at -24, -20; 1 plant at -12; sea at 0;
  card at 7 % O; temperature at 11 % O; Z 8 card, Z 16 free outpost, Z 22 TR. Delegate, energy and "any standard resource" spaces. Needs 2 more sea and 13 more city/green tiles.
  Goals: 5 ear tags; 1 city + 1 green + 1 special tile; 3 of each standard resource; 3 cards in play costing 20+; all 7 delegates placed. Prizes: most kinds of resources; most played cards incl. events; most outposts+cities; most steel+heat production; most sci+spc tags.
- North Sea (x8): polar space: temperature +1 for 4 mc; two landing spaces give a free delegate. Goals: 4 plt tags; 10 energy+heat production; 4 spc tags; 3 tiles on/beside volcanoes; 5 animal+microbe on cards.
  Prizes: jov+ear tags; largest connected group; most tiles not beside sea; most events; steel+titanium production.
- North Flats (x9): no volcanoes; two landing spaces give 2 cards. Goals: 3 special tiles; 3 outposts; 3 kinds of resources on cards; 6 steel+titanium production; 4 sci tags.
  Prizes: most edge tiles; most ear tags; plant production; most cards costing 10 or less; most cities.
- Southern Heights (x9): 4 volcanoes; one space settles an outpost for 5 mc (ignore without x5). Goals: 2 ear + 2 zoh + 2 jov tags; 3 cit tags; 3 tiles beside sea; 3 plant production; 12 mc production.
  Prizes: pow tags; tiles beside special tiles; highest total production except mc; animal+microbe; cards with a requirement.

### Map layouts (rows top to bottom as hex rows; per space: o sea-only, v volcano, letters = bonus, . none) LIST
S steel, T titanium, P plant, C card, H heat, E energy, D delegate, R any standard resource.
- Deep Basin: `o:PP PP PP PS P | o:PP PP P PS P P | o:P P S S . PP PC | o:P P S SS S o:P o:P P | C . . SS . o:C o:HHH o P | T . S . . o o:S . | o:TT . . C . . T | S C HH HH T T | . HH [sea for 6mc] HH .`
- High Peaks: `o o:T o:C o:S C | v:T . . o o SS | v:TT . C . o:P o v:CCC | P P P o:PP P o:P o:P PS | PP PP PP o:PP PP PPP PP PP v:PT | S P P P P P P . | T S . . S . . | SS . . . SS . | S . C C SS`
- Great Plain (6-7-8-9-10-11-10-9-8-7-6): `S SS S C TT . | o D S . P o:PP o:TT | o:SS . CC . P o . . | T o . . P P PP P PC | v:SS P R P o:C P PP P R o:PP | P P PP PP o:PP o:PP SPP P . P o:C | P PP o:PP EE E EE . P P . | P o:CC P E EE P v:DD S v:D | o:ST . T . . PP . v:T | o . R . PPP PP v:SS | . ST SS . P C`
- North Sea: `P . v:S . . | PP PP . . P v:C | C o:PP o:PP PP P . . | v:SS T o:PP P . C P D | . . o:P PP [temp+1 for 4mc] o:PP o:PP o:PP CC | CC . P o:HH o:HHP o:C P TT | v:T S o o:HH PP P . | P . P PS S P | D . C S T`
- North Flats: `. . EE . . | . SS EE EEC . . | o:PPP . S . . CCT TT | o:PC P P PP o:PP o:P o:P P | . . . P P PP . o PT | S SS o:PP PP . . SS . | S . o o:PP . . . | . CC o o:PP ST PP | . . SS o:P P`
- Southern Heights: `o P v:S P o:PP | o:TT . . . PS o:P | . . [outpost for 5mc] . . P . | v:S . S . SS . v:TT C | . . . S S C . SC o | v:CC . TSS . T SS . SS | PP T . PSS PP P o:PP | o P T C PP o:PP | o:PP o:P o:P P o:P`

## x10 Goals and prizes box (2024) (BOOK, Swedish rule leaflet; LIST for the same numbers)
70 tiles (35 goals + 35 prizes). Before cards are dealt, choose or draw 5 goals and 5 prizes to replace the printed ones; with x3 its goal and prize are added as usual. Swap near-duplicates and ones that need a missing box.
Goals: 8 different tags; 4 spc; 5 animal+microbe; 3 cities; 7 bld; 4 bio; 6 energy production; 5 cards with points 0 or more; 4 sci; 12 mc production; every production 1+ (2+ without the corporate block); 3 tiles on/by volcanoes;
3 kinds of card resources; 4 seas placed by me; 10 energy+heat production; 5 ear; 3 tiles by sea; 2 of each standard resource (after paying); city+green+special tile; 4 events; all 7 delegates out; 6 steel+ti production;
pay 12 extra mc (20 in all); 3 green tiles; 10 blue+green cards; 4 outposts; 16 cards in hand; 2 ear+2 zoh+2 jov; total production 16 (negative mc counts against); 3 plant production; 3 cards costing 20+; 4 cards with requirement; TR 29; 5 temperature steps raised by me; 3 jov.
Prizes: untagged cards (openers, companies too); mc production; bio tags; plant production; pow tags; bld tags; resources on cards; steel+ti stock; tiles not by sea; steel+energy stock; ear tags; outposts+cities; green tiles; cards costing 20+;
largest connected group; green cards; tiles; total non-mc production; cards costing 10 or less; tiles by sea; tiles by special tiles; leaders+influence; cards with requirement; events; jov+ear tags; spc tags; kinds of resources; cities; heat stock;
steel+heat production; edge tiles; sci tags; cards in hand; highest TR (decide first); animal+microbe.

## x11 The lone rival (2024) (BOOK)
A card-driven automatic opponent for solo play. Parts: its board (one per map), 32 bonus cards, 46 rival company cards, fleet/outpost and sister boards, cubes. It never uses card text; it moves on 8 tag tracks by each project's tags and price.
You start as in multiplayer. It builds an action deck each generation (your unbought draw plus bonus cards), skips production; it scores its mc at the end at a falling rate (1 point per 8 mc up to generation 12, then 7,6,5..).
Loss if generation 20 starts (18 with x4/x7, whose rates start at 8 up to generation 10). Levels easy/normal/hard/brutal. With x6 it starts at TR 10. x4+x7: drop the recession opener; it gets 3 extra cards instead of openers.
x3: its sister track; drop solar step 2 (a bonus card does it). x5: it always has 2-player set-up, markers on step 2, gains 2 of the tile's resource instead of the printed reward. Full step list: the publisher's three rule PDFs.

## Two boxes together
- A discount for a tag counts for each such tag on the card (a card with two earth tags is twice 3 cheaper). The night pharmacy has two microbe tags and pays for them itself: it starts with 46 credits and 2 diseases.
- Delegate and outpost signs of the maps x8 and x9 are not drawn without x6 and x5.
- Solar phase order: end check, government (x3), outposts (x5), council (x6).
- x3+x5+x6: the 5 promo events and x7 cards marked for them may only be in when those boxes are. x2/x8/x9 maps replace goals and prizes; x3 and x10 add to / replace them; only 3 claimed, 3 funded.
- x6 lowers the rating goal to 26 (only that goal). x4 solo 12 generations also with x3/x5/x6. Great Plain + x3 uses the longer sister track.
- Player counts: 1-5 with every box (x3, x8 Great Plain adds nothing to the count; the book recommends it for 4-5).

# Card lists (LIST; counts agree with BOOK)

## x3: 49 projects
a01 11 l zoh: act: fl>any 1 / spend 1 fl here: draw 1; 1
a02 7 e: req 5 fl -> +1 mc per city in play; 1
a03 13 e zoh: Z1, fl 3 on one zoh card
a04 10 a zoh sci: req 3 sci -> draw 2; 2
a05 22 a jov spc: req 3 sci -> T2 or Z2; fl>any 2; 1
a06 11 e spc: Z1; remove up to 4 mc from a player with a zoh tag (both lists)
a07 8 a zoh: P mc+2; 1 resource>any zoh card
a08 15 a cit spc: req 4 sci -> P en-1 ti+1, city on the dawn space; 3
a09 11 l spc zoh pow: act: +fl here / spend 1: P en+1
a10 11 l zoh: act: fl>any card, this one too; its floaters pay zoh cards at 3 mc each
a11 21 l zoh: fl3 here; act: +1 fl / spend 2: Z1
a12 3 l zoh mic: req 2 sci -> act: mic>any 1; 1 per 3 mic
a13 5 l zoh: req 2 sci -> act: 2 mc: fl>any 1; 1 per 2 fl
a14 8 l zoh: act: 2 mc: +1 fl here / spend 2: Z1
a15 14 a plt zoh: req Z10 -> P en-1 mc+2; 2 mic or 2 ani on another zoh card; 2
a16 23 e spc zoh: P ht+3, Z1
a17 27 a spc zoh: Z3
a18 20 a cit bld: P en-2, mc+1 per zoh and ear tag; city
a19 11 e spc: Z1; fl 1 per jov tag on a zoh card
a20 17 a sci jov: draw 1 (3 with 3 zoh tags); 2
a21 5 a zoh: req Z8 -> P ti+1
a22 12 l zoh: act: ti 1: fl2 here / spend 2 fl: Z1
a23 4 l zoh: act: +fl here / spend 1: P mc+1
a24 21 a cit spc ear: P mc+1 per ear tag (this too); city on moon space; 2
a25 8 a: req zoh, ear, jov tags -> no other effect; 2
a26 18 l cit zoh: req Z12 -> P en-1, city on surface space; act: 1 resource>another zoh card; 3
a27 5 a bld: req zoh ear jov -> P st+2
a28 7 a zoh: req Z10 -> Z1
a29 11 a bld: req zoh ear jov -> TR 2
a30 26 a zoh spc: Z2, P ht+2
a31 6 l spc: req Z14 or less -> act: 6 mc (ti allowed): +ast here / spend 1: Z1
a32 7 a zoh ear: req zoh and ear tags -> P mc+3
a33 7 a: req zoh ear jov -> draw 2; 1
a34 16 e spc: req Z10 or less -> Z2
a35 9 a ear sci: discard 1, draw 3; each rival draws 1; 1
a36 22 l cit zoh: req 2 sci -> P mc+2, city on cloud space; act: fl 2 on any zoh card; 1 per 3 fl
a37 12 l zoh ani: req Z12 and spend 1 floater from any card of mine -> act: +ani; 1 per ani
a38 6 l zoh mic: req Z6 -> act: +mic here / spend any mic: 3 mc each
a39 21 a zoh spc: Z1, P mc+1 per zoh tag (this too)
a40 8 a ear: req TR 25 -> P mc+4
a41 9 l zoh mic: req Z6 -> act: 1 mic>a zoh card / spend 2 here: Z1
a42 4 a zoh zoh: req 2 zoh -> P mc+2
a43 15 l zoh ani sci: req Z18 -> +1 ani per sci tag I play (this too); 1 per ani
a44 5 l zoh mic: req Z12 -> act: +mic; 1 per 2
a45 13 a zoh plt: req Z16 -> Z1; 1 mic or ani on another zoh card; 1
a46 7 l zoh: req Z10 -> act: P en-1: Z1
a47 20 a zoh plt: Z1, P pl+1, mic 2 on another card
a48 9 l zoh spc: cards with zoh cost 2 less; 1
a49 9 e spc: Z1
Companies: af1 47 plt zoh: P pl+1; +2 mc per Z step by anyone. af2 42 zoh: first action draw 2 cards with a floater symbol; act: fl>any 1; 1 point per 3 fl here.
af3 35 bld: P st+1; each production step gained also gives 1 of that resource. af4 50 zoh: first action draw 3 zoh; my Z requirements +-2. af5 48 mic: act: use again an action already used this generation.

## x4: 7 projects, 5 companies, 35 openers
h01 7 a bld: draw 1; 1 | h02 10 a bld: P st+1; 1 | h03 12 a spc ear: req 2 ear -> P mc+4 | h04 9 e sci: req O4 or less -> draw 2; 1
h05 4 a wld: nothing else | h06 15 a bld cit: P en-1 mc+2; city on a volcano, may touch cities | h07 2 l mic: req T-20 or less -> act: +mic; mic pay plt cards at 2 mc
Companies: hf1 44 bld: P mc+3; bld cards -2. hf2 38 spc ear: P ti+1; draw 1 per ear tag played (this too). hf3 47: act: 4 mc: lowest production +1.
hf4 37 ear: first action draw 3 openers, play 1; sci cards -2. hf5 45+3 ear: first action fund a prize free; +3 mc per card with points 0 or more (this too).
Openers (o, free): o01 ear: P mc+4, 3 mc | o02 plt: P pl+2 mc-1 | o03 pow: P en+2, sea, pay 3 mc | o04 bld: P st+1 ht+2, 2 ht | o05 bld cit: P pl+1, city |
o06 mic: P en+1 pl+1, 2 pl | o07 pow: P en+3 | o08 bld cit: P mc+2, city | o09 bld: P st+2, 4 st | o10 ear: TR 3, draw 1 | o11 plt bld: P mc+2 pl+1 |
o12 ear: P mc+6, pay 6 mc | o13: 21 mc | o14: P pl+1, TR 1, 5 mc | o15 bld: O2, 5 st | o16 pow: P en+2, 4 st | o17: 3 ti, 8 st, 3 pl | o18: 2 seas |
o19 sci: P pl+1, draw 3 | o20 bld: P en+1 st+1, 6 mc | o21 jov sci: P ti+1, draw 1 | o22 bld: P ht+2, sea | o23: P pl+1 en+1 ht+1 mc-1 | o24 jov: P ti+2, pay 5 |
o25: T3, pay 5 | o26: P mc+1 st+1 ti+1 | o27: 30 mc, P mc-2 | o28 bld: P ht+3, 3 ht | o29: T1, 4 ti 4 st | o30 spc: P ti+1, 4 ti | o31: 6 ti, draw 2 spc |
o32 wld: P mc+1, draw 3 | o33: play a hand card for 25 mc less | o34 plt mic: P pl+1, play a hand card ignoring planet requirements | o35 plt: green (with O), draw 2 plt

## x5: 49 projects, 5 companies
k01 11 a: req 3 fl -> P mc+2, fl>any 2; 1
k02 0 e: lose 1 fl; take 5 mc from a player
k03 15 l: fl>any 2; act: +1 fl here / spend 1: 2 ti / 3 en / 4 ht
k04 13 a: P mc+1 per untagged card (this too); 1
k05 5 e ear: req 2 ear -> next card -16; -1
k06 10 a spc pow: req 4 sci -> P en+4
k07 10 l sci: trades cost 1 less resource; 1
k08 43 a spc ear: P ti+3; 4
k09 21 a sci plt ani mic: P pl+1 per own outpost; ani 1 and mic 2 on other cards; 1
k10 3 a: P mc+1 per 3 fl I have
k11 2 e sci: fl>another 2
k12 7 l sci: act: fl>another 1
k13 15 a spc: P mc+1 per jov tag in all play; 1
k14 3 a ear: req 2 ear -> P mc+2, 4 mc; -1
k15 23 a spc: settle, sea
k16 11 e spc: req 2 jov -> 12 ht, remove up to 2 pl from a player
k17 12 e spc ear: settle
k18 20 l jov: req 1 jov -> TR 1, fl>any 2; act: ti 1: +2 fl here; 1 per 2
k19 9 l jov: req 3 sci -> act: fl 1 on a jov card / 1 mc per fl here (max 4); 1
k20 4 a ear ear: req 3 ear -> P mc+2
k21 19 a ear spc: P mc+5 or pl+2
k22 11 a ear: P ti+1 per 2 ear tags (this too)
k23 1 e ear: one tile marker +1, another -1
k24 12 l ani bld: req 2 cities in play -> +1 ani per ear tag played; act: 1 mc per ani here; 1
k25 20 a spc: P ti+1, settle
k26 5 a spc: P mc-2, settle
k27 11 a sci: 1 mc per city in play and per outpost in play; 1
k28 25 a jov spc: TR 2, fl 2 on a jov card; 1
k29 13 a spc: req 1 outpost at most -> P mc-2, settle; 2
k30 0 a: take all my settler bonuses
k31 8 a: req 4 sci -> P mc+1 per outpost in play; 1
k32 17 l jov sci: req 3 sci -> draw 2; act: +fl here / spend 1: draw 1; 2
k33 10 l ear: act: P mc-1: camp cube here; 1 per cube
k34 20 a spc sci: settle (even where I have one), draw 2
k35 4 l spc: trades cost 1 less
k36 18 l spc ear: req 2 ear -> +1 fleet; all my cards -1; 2
k37 9 e spc sci: draw 1 per 3 sci tags (this too); 1
k38 23 a spc: P ht+5
k39 22 a cit bld: req 1 outpost -> P en-1 mc+4, city, +1 fleet
k40 27 a spc: req 1 outpost -> settle (even where I have one), +1 fleet; 1 per 2 outposts in play
k41 10 l bld: P mc+2; draw 1 per card costing 20+ that I play
k42 5 l ani: req T-6 -> a rival loses 1 plant production; act: +ani; 1 per 2
k43 21 l jov: act: ti 1: +2 fl here / spend 2: TR 1; 2
k44 18 l jov: fl 2 on a jov card; act: fl 1 on a jov card / spend 1 fl here: trade free; 1
k45 23 l jov spc: act: fl 2 on a jov card / spend any fl here for that many ti; 1
k46 6 l: before trading, marker may go +1
k47 18 l spc: same, and settle
k48 6 a mic: req 1 own city and 1 outpost -> P pl+1, mic 2 on another
k49 14 l sci: req 5 sci -> spc cards -4; 2
Companies: cf1 40: first action add an extra outpost tile of my choice; P mc+1 for each new tag kind I get (not events). cf2 45 ani: P mc+2; +1 ani here per ani/plt tag; 1 per 2.
cf3 50: P mc+5, 5 ti; buying a card costs 5. cf4 45: first action settle; P mc+1 for every outpost anyone builds. cf5 48 jov: act: fl>any 1; floaters here pay 2 heat each.

## x6: 16 projects, 5 companies
t01 2 a: rule Furnace -> remove up to 2 pl from a player, P ht+2; -1
t02 0 e: req I am chairman -> remove any non-leader delegate
t03 20 a cit bld: rule Unionists -> P en-1 mc+3, city, place 2 delegates in one party
t04 7 a jov: rule Keepers -> 1 mc per jov tag in play; 1
t05 5 l sci: rule Researchers -> influence +1
t06 3 l mic sci: rule Growers -> +2 mc per plt/ani/mic tag played (this too)
t07 7 l bld: rule Settlers -> P mc+2; act: 3 mc: add a delegate
t08 8 a bld: rule Settlers -> P mc+1 per 3 bld tags; 1
t09 7 a ear: rule Unionists -> TR 1, 1 mc per ear tag
t10 8 e: req chairman -> nothing; 2
t11 2 e: swap one neutral non-leader delegate for one of mine
t12 3 e ear: rule Keepers -> 1 mc per empty space beside my tiles
t13 5 a bld: rule Furnace -> P ht+2
t14 3 a sci: rule Researchers -> draw 2
t15 15 a ani plt bld: rule Growers -> green
t16 5 e: req I lead a party and chairman is neutral -> my delegate becomes chairman, TR 1
Companies: tf1 54 bld: P mc+1 per sea placed by anyone; sea neighbour bonus 3 not 2. tf2 53: TR -2; in production, if no TR this generation: +1 cube here (1 point each) and 6 mc.
tf3 14 sci ear: TR -1; buying a card costs 1. tf4 40 bld: P st+1 ti+1; act: any production -1 for 4 of that resource. tf5 36 wld: act: 2 mc per party with my delegate.

## x7: 24 projects, 25 openers, 5 companies ([n] = needs box xn)
s01 6 e zoh [3]: req Z10 -> 3 ti, draw 2 zoh | s02 10 a bld spc [6]: rule Researchers -> 1 mc per jov, ear, zoh, Ochre tag and outpost; draw 2
s03 12 l sci spc [5]: 2 mc per own outpost on play; act: discard any cards, 2 mc each; 1 | s04 0 e [6]: rule Keepers, nobody passed yet -> P mc+2, I pass
s05 25 l spc [5]: before trading marker may go +2; 1 resource on each of 3 cards that hold some; 2 | s06 11 l jov zoh [3]: P mc+1 per pair of ear+zoh tags; act: +fl; 1 per 3
s07 3 e spc [6]: rule Furnace -> P ht+1, 1 ht per fl | s08 21 a ear [6]: req 4 ear -> TR 3, 2 delegates | s09 10 l [5,6]: influence +1, 3 mc per own outpost
s10 1 e zoh [3,6]: req 3 zoh -> 2 delegates in one party | s11 4 e [5,6]: rule Unionists -> 1 delegate per own outpost, any parties
s12 5 e plt [6]: rule Growers -> take 4 pl from a player | s13 7 l zoh [3]: +1 fl per zoh tag I have; act: +fl / spend 2 fl anywhere: 1 ti + 2 mc
s14 11 a cit bld [6]: rule Settlers -> P en-1, city, its space bonus twice more | s15 2 e [6]: req 2 jov -> 2 delegates in one party | s16 11 a mic plt [5]: P mc+1 per own outpost; 1
s17 13 e mic plt [3,5]: req T-4 or less -> 1 pl per zoh tag, plt tag, outpost | s18 12 e zoh spc [3]: fl>any 2, draw 2 zoh; 1 | s19 4 e zoh [3]: discard 1: Z1
s20 30 a zoh spc [3,5]: Z2, 4 mc per outpost; 2 | s21 18 l zoh spc [3]: act: reveal 2; keep zoh ones free, the others may be bought or discarded
s22 9 l zoh [3]: fl 2 on a zoh card; act: 12 mc minus 1 per zoh tag: Z1 | s23 12 l zoh spc [3,5]: req 2 zoh -> +3 mc whenever I trade; 1
s24 9 a ear [6]: req chairman -> draw 3 openers, play 1
Openers: q01 wld: 6 cubes here; act: spend 1: 1 standard resource or 1 on a card with resources | q02 zoh [3]: T2 or O2 or Z2; draw 2 floater cards |
q03 ear: 4 cubes here; act: draw an opener, discard it or pay 12 mc + 1 cube to play | q04 spc [5]: P en+1, 2 ti; +2 mc per outpost built by anyone | q05 ear [6]: TR 1, 4 mc; draw 1 each time I become leader |
q06 spc [5]: settle, 3 en, all tile markers +2 | q07 spc: act: fl>any 2 / spend any fl here for that many of one standard resource | q08: draw 1, 1 standard resource; act: discard 1 + 1 resource: draw 1 + 1 resource |
q09 ear [6]: TR 1, draw 1 card with a party requirement, 2 delegates in one party, influence +1 | q10 bld: lose 18 mc; every production below 1 becomes 1 | q11 spc: pay 5; act: ast>any 1; gaining an ast here gives 1 ti; 1 per 2 ast |
q12 wld: 5 mc, draw 2 cards with requirements; 2 | q13 spc [5]: P ti+1, settle, discard 1 | q14 ear jov zoh [3]: TR 2, draw 1 jov and 1 zoh | q15: TR 5; skip the first TR gained in each action phase |
q16 cit plt: sea, city, green; discard 3 | q17: 10 mc; each rival -5 mc and mc production -1 | q18 [6]: P mc+3, 3 delegates, any parties | q19 mic: 3 pl, draw 2 mic; +1 pl per plt/mic tag |
q20 spc: 3 ti; jov, ear, zoh cards -2 | q21 bld: 5 st; 2 mc once per action in which I raise production | q22 ear: +2 mc per TR step | q23 zoh [3]: draw 1 zoh, TR 1; +3 mc per Z step I make |
q24 spc [3]: Z3 | q25 ear: TR 2, draw 1; raise one planet track with no TR or bonus
Companies: sf1 30 pow plt bld: P en+1 pl+1 st+1; goals and prizes cost me 0. sf2 36 spc: 5 ti; +1 ti per space event; act: 2 ti: T1. sf3 31: P en+1 mc+2, draw an untagged card; +4 mc per untagged card played, +1 per one-tag card.
sf4 42 mic plt: P pl+1; each bio tag: 1 pl or 1 mic on any card. sf5 50 cit ear: first action draw 4, discard 3; +1 cube per card with 2+ tags; cubes pay standard projects at 2 mc.

## x1 Extra cards (promos 2016-2025): 74 projects, 11 openers, 10 companies (LIST; which pack each came in is not sorted here)
e01 7 l ani: req 8 seas -> act: +ani; 1 per ani
e02 7 l: req 2 sci -> act: tuck a spc or bld hand card here with 2 cubes, or double cubes; it is played with 1 mc off per cube
e03 10 e spc: T1, remove up to 2 pl
e04 12 a plt: req 2 seas -> P pl+1 ht+1
e05 8 a spc: req 2 sci -> P en-1 ti+1, 4 ti
e06 3 l spc: req 2 sci -> ti +1 value
e07 10 l bld: st +1 value; 1
e08 27 a spc: P mc+1 per different tag; 1
e09 14 l ear spc: P mc-2; act: 1 mc per sci tag; 2
e10 0 e: use an already used action again
e11 17 l sci bld: act: spend any energy, draw that many, keep 1
e12 3 l pow: act: pay 2X mc for X en / en production -1 for 8 mc
e13 2 e ear: take 3 mc from whoever hurt me this generation; card goes to their events (-1 to them)
e14 12 a spc cit: city off the planet; 2
e15 16 l spc: act: ti 1: +ast here, P mc+1; 1 per 2
e16 10 l ear spc: +2 ast here; act: 1 mc: ast>any / spend 1: P mc+1 or 2 ti
e17 17 l spc: act: spend 1 ast: sea / ti 1: ast>any
e18 12 l sci: cards with a requirement -2; 1
e19 4 e: req plants were removed from another player this generation -> 1 ti or 2 st; 1
e20 8 l spc: act: 6 mc (ti ok): ast>any / spend 1 here: T1
e21 29 a cit bld pow: P mc+2 en+1, 3 pl, city
e22 24 a spc: req 3 pow -> TR 4
e23 4 l bld: act: 5 ht: 3 st
e24 31 l bld: 3 pl, T1, sea; act: mic or ani on another card
e25 1 e: req 9 kinds of resources -> TR 1
e26 14 a jov bld: TR 1; 1
e27 8 l mic ear: 3 pl; +1 mc per microbe gained
e28 14 e ear spc: 4 pl, mic 4 on another card
e29 13 l spc ear bld: P en-1; act: discard top card; if spc tag +ast here; 1 per ast
e30 20 l sci bld ear: req 2 sci -> act: draw 1; 2
e31 2 a plt: lose 2 pl; P mc+2
e32 5 l bld: +2 mc per animal gained
e33 4 l ear: P mc+1 per card costing 20+ I play
e34 31 e spc (tile version of the big moon-fall card): T3, 4 st, special tile touching no city, remove up to 6 pl
e35 15 a pow bld (tile version of the dam): req 4 seas -> P en+2, tile beside a sea; 1
e36 22 a bld (tile version of the field generators): P en-4 pl+2, TR 3, tile
e37 13 l jov ear: +1 fl per ear tag I have; act: spend 1 fl: 1 mc per fl (max 5); 1
e38 7 l bld: act: 2 en: 2 pl or 1 ani on another card
e39 10 a mic sci: draw 1; 1 mic per sci tag on one of my cards
e40 4 e plt: req 3 green tiles -> 12 mc
e41 8 a: req a city beside a sea (anyone's) -> P mc+2; 1
e42 31 a spc: P ti+2, 3 ti; 2
e43 9 a: req O4 -> P pl+1, 1 pl per plt tag
e44 4 l pow bld: P mc+1; turning energy into heat is my choice
e45 9 a bld: req own city beside a sea -> draw 3 bld; 1
e46 7 a sci: take back up to 2 own events (not special-tile ones)
e47 7 l: act: 5 mc (st ok): a cathedral on a city (1 each; owner may pay 2 to draw); 1 point per cathedral city
e48 14 l sci bld: +1 cube per sci tag; cubes pay spc/city cards at 4 mc each; 1
e49 16 a: P st+1; copy the production of up to 2 of my bld cards
e50 10 a: req O4 or less -> P mc+2, 1 mc per empty space beside my tiles
e51 16 l bld: P ht+2; +3 mc per temperature step I make
e52 10 a cit plt: P mc+2, draw 1
e53 13 l: a wandering camp: place on free land; act: step to a neighbour and take that bonus; no tile there
e54 14 l pow: when anyone places a sea I may pay 5 mc (st ok): P en+1 and a cube here; 1 per cube
e55 6 l bld plt: req 2 green tiles -> P pl+1; plants pay bld cards at 3 mc
e56 2 l: req O4 -> act: 1 mc per city or special tile beside sea, whoever owns it
e57 20 l ear spc: 2 ti; ear cards -2; draw 1 when anyone plays a space event; 1
e58 14 l pow bld: TR 1; act: en production -1: pl production +1
e59 1 l: act: 3 ht: 4 mc / 2 pl
e60 15 l spc: act: 10 mc (ti ok): +2 ast / spend 1: sea, the first player picks the space
e61 6 e mic plt: spend 1 mic: 5 pl
e62 7 a plt: req 3 cities -> 2 pl; 2
e63 9 a: req 2 cities in play -> P mc+2; 1
e64 8 l bld: P en-1; disease cube per city placed; act: remove any disease cube: 1 mc per city; 1
e65 5 a bld: req 1 city -> P en-1 mc+4
e66 6 a bld: req 6 seas -> 6 mc; 1
e67 2 e plt: req O7 or less -> 1 pl per pow tag
e68 8 l mic ani: +ani per city placed; act: +ani / mic>another; at 10 ani every player -1 point per city
e69 7 e: show hand cards, 1 mc each; 1
e70 5 a pow: req 3 seas or fewer -> P en+1, 1 mc per bld tag
e71 11 l sci: draw 1; act: +fl / spend 1: 1 mc per city on Ochre
e72 5 a pow bld: P ht-2 en+2; 1
e73 17 e spc: lose 3 pl 3 st; TR 3, 2 mc per ear tag
e74 4 e [6]: req I lead 2 parties -> TR 1 (added 23 Dec by the independent check)
Openers: p01: P mc+1, draw 2 openers play 1 | p02: draw 4 companies, play 1, pay 42 | p03 sci: 13 mc, look 7 keep 2 | p04: repeat the other opener's direct effect (needs x4) |
p05: 2 st, 2 mc per card in hand, 2 actions at once | p06 mic plt: 3 mc, P pl+1 st+1 | p07: 30 mc, then pay and do 2 standard projects (10 mc off if the second is unaffordable) | p08 pow spc [3]: P en+2, Z1 |
p09 cit bld spc [5]: pay 3, city, settle | p10 plt: P pl+1, 1 pl; 3 ht per plt tag | p11 bld cit: P ti+2, ti value -1, city on a steel/ti space
Companies: ef1 40: 10 st; first action mark a free space; only I build there; tiles beside my marks give 3 mc. ef2 35 spc: 3 ast; act: ast>any or 1 standard resource, or 1 ast here: 3 ti.
ef3 37 pow bld: P st+1; act: en production +1 if no energy stored, or 3 mc: draw a bld card. ef4 54: draw 1 sci; disease per microbe tag anyone plays and lose 4 mc; sci tag removes one and TR 1, or with none, discard this company for TR 3.
ef5 47 bld: first action green; 1 standard resource each time my tile and a rival's become neighbours. ef6 48: P mc+4, each rival -2; anyone who hurts a player pays the victim 3 mc (as far as they can).
ef7 38 mic bld: P st+1; +mic here per bld tag, or remove 2: P pl+1. ef8 44 mic: first action draw 1 mic; whoever plays a mic tag gets 2 mc or a microbe there; I get 2 mc.
ef9 42 pow sci: P en+1; act: spend any energy, draw that many keep 1. ef10 33 spc spc: P ti+1; act: +1 ast per spc tag; ast here are 1 mc each on the sea and temperature standard projects.

## Company moves the base rules do not have (for the engine)
First actions (first turn only), drawing openers or companies mid-game, settling where you already are, free actions repeated, resources as money (floaters, heat, plants, cubes), delegates from cards.
