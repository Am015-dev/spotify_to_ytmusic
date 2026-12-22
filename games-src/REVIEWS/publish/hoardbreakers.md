NOT READY: the published adventures 4 to 13, merged in this evening, are lost almost every time, also on easy (companion brain in every seat: easy, 2 heroes 0 to 38 %, 4 heroes 0 to 29 %).
Played by real taps, moves chosen by the companion brain, on the merged build: first game to its end at 402x724 (won, 44 taps); The Kettle (won) and The Stone King (lost) to their end at 2048x1085; 23 of the other 24 places once each to their end, phone or laptop (all but 6 and 13, see "Not checked"). Every title and menu button pressed at both sizes.
Look: paper craft is the only look, no switch. Map, win and loss pages, sleeping dragon and counters were still old; 32 cards showed the wrong thing (Rotten Floor was a door). Drawings split by subject, each under 50 KB.
First game: whole table from the first second, no hidden cards, piles or locks; the aim is the first text (2.3, 2.3b). The companion brain wins it 85 %.
Fixed: far north all figures slipped under the floor; Wand of Frogs crashed; every thrown treasure was called "Ring of Sparks"; on the phone companion talk covered the goal sign; a hero was missing on the end page; leaving a game early raised an error.
Speed, phone size, 4x CPU slowdown, after preloading (18 to 27 s there): most screens 20 to 100 ms, but the first table 70 to 230 and once the hero sheet 200: the 100 ms goal is not met every time. In play: median frame 17 ms, single halts up to 250. Laptop: all under 60.
Win rates, normal, 2 heroes, 40 games: 2 Twelve 73, 3 Satchel 38, 4 First Gate 8, 5 Shut Doors 10, 6 Masters 0, 7 Old Guard 48, 8 Five 18, 9 Crown 18, 10 Candles 15, 11 Out 5, 12 Red One 0, 13 Whole 0. The extra places had 36 to 58 before the merge. Random play 0 everywhere.
Not checked: 6 Three Masters (lost after 36 taps, its later chambers not seen), 13 The Whole Mountain (my run was cut off), sound, a real iPhone, 4 or 5 heroes by hand.
prepush-gate: "hoardbreakers 0 0 0 0 0 0 0 0 0 0", GATE PASS (two of three runs; once 1: a token surrounded by figures). build-all (no --deploy): PASS, 1/1; no picture check line appeared.

## Shelf: what games/ needs (nothing there was touched)
1. Copy `games-src/hoardbreakers/shelf/cover.jpg` (960x540) to `games/covers/hoardbreakers.jpg`.
2. `games/index.html`, list of games, directly after the entry `{id:"wickdeep",...}` (it ends with `chips:["Preview", "Co-op", "Campaign"]},`):
```
  {id:'hoard',cover:'covers/hoardbreakers.jpg',name:'Hoardbreakers',src:'hoardbreakers/index.html',ribbon:'Co-op dungeon adventure',isNew:true,
   blurb:'Go under the mountain together and lay the dungeon tile by tile. Every new room brings a monster, every turn you stay brings trouble. Thirteen adventures on the road and thirteen beside it, in a pop-up book of cut paper.',
   stats:[['1–5','heroes'],['26','adventures'],['5','heroes to choose'],['3','levels']],
   chips:['Co-op','Solo with companions','Guided first game','Journey map','Choose your cards']},
```
3. Same file, `const LOOK={`: add after `wickdeep:{c:'#4a3320',W:13.6,H:11.4,D:3.2},`
```
hoard:{c:'#8e2d38',W:13.8,H:11.2,D:3.2},
```
4. Same file, `const BAYS=[`: second bay, `'hollowbough','emberclimb']` becomes `'hollowbough','emberclimb','hoard']`.
5. Same file, `const STATUS={`: add `hoard:['testing',1],`. `const TUTOR=new Set([`: add `'hoard',`.
6. `games/sw.js`, `const SLUGS = [`: add `'hoardbreakers',` after `'emberclimb',`.
The page itself comes from `build-all.py --deploy hoardbreakers`, by the coordinator.
