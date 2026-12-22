READY
Played by real taps, moves chosen by the companion brain, screens looked at along the way: first game to its end at 402x724 (won, 54 taps); The Kettle (2 heroes) and The Stone King (3 heroes), normal, to their end at 2048x1085 (both won). The Hoard with 3 heroes was lost on an earlier build of today. Pressed at both sizes: First game, Play, The mountain, Go on, seats, levels, menu, rules, settings, advice, goal, hero sheet.
Look: paper craft is the only look, no switch; map, win and loss pages, sleeping dragon, counters and 22 power and 10 encounter cards were still old or showed the wrong thing. Drawings split by subject, largest file 41 KB (monsters.js).
First game: whole table from the first second, no hidden cards, piles or locks; the aim is the first text (2.3, 2.3b).
Fixed: Wand of Frogs and Go Away crashed or showed no odds; every thrown treasure was called "Ring of Sparks"; on the phone companion talk and advice covered the goal sign; the third hero was missing on the end page; leaving a game early could raise an error.
Speed, phone size with 4x CPU slowdown, after preloading (about 18 s there): screens 20 to 100 ms; the first table after the title 70 to 230 ms, not under 100 every time. In play: median frame 17 ms, 95 % under 28, a few single halts up to 250.
Fair (50 games each, normal, 2 heroes, companion brain in every seat): 36 to 58 % won. Random play wins 0 %.
Left: gate A is not closed. The rules are those of the box, the thirteen adventures are ours and differ from the printed ones (BOXES.md chapter 2; the rules page says so). For the coordinator to weigh.
Not checked: sound, a real iPhone, 4 or 5 heroes by hand, the other ten adventures by eye on this build.
prepush-gate: "hoardbreakers 0 0 0 0 0 0 0 0 0 0", GATE PASS. build-all (no --deploy): PASS, 1/1; no picture check line appeared.

## Shelf: what games/ needs (nothing there was touched)
1. Copy `games-src/hoardbreakers/shelf/cover.jpg` (960x540) to `games/covers/hoardbreakers.jpg`.
2. `games/index.html`, list of games, directly after the entry `{id:"wickdeep",...}` (it ends with `chips:["Preview", "Co-op", "Campaign"]},`):
```
  {id:'hoard',cover:'covers/hoardbreakers.jpg',name:'Hoardbreakers',src:'hoardbreakers/index.html',ribbon:'Co-op dungeon adventure',isNew:true,
   blurb:'Go under the mountain together and lay the dungeon tile by tile. Every new room brings a monster, every turn you stay brings trouble. Thirteen adventures in a pop-up book of cut paper, and a dragon asleep at the bottom.',
   stats:[['1–5','heroes'],['13','adventures'],['5','heroes to choose'],['3','levels']],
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
