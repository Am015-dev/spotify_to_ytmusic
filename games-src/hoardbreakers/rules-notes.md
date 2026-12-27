# Hoardbreakers: the rules in our own words

Source: the published rule book (16 pages) and a public card index, both read on 22 Dec. All names, texts and pictures here are ours. Numbers and structure follow the
published game unless the table "Ours" says otherwise. "Slice" = in the build of 22 Dec; "later" = step 2 or 3 of BRIEF.md.

## Goal and loss
All heroes win or lose together. Win = the goal of the adventure. Loss = a hero starts a turn at 0 hit points and no healing surge is left (or the adventure's own loss).

## Setup
Start tile in the middle (double size, counts as two tiles). Two surges beside it. Each hero: hero card, power cards, one treasure, figure next to the stairs.
Decks: 30 monsters, 53 encounters, 33 treasures, each shuffled; an empty deck is reshuffled from its discards.

## A turn
1. **Hero.** At 0 hit points: spend a surge first and get the surge value back. Poisoned: lose 1 before that check. Then: move + attack, attack + move, or move + move.
   Dazed: only one of move or attack. End of phase: dazed goes away; poisoned goes away on a d20 of 10 or more.
2. **Exploration.** Hero on a space along an open edge with no tile behind it: draw a tile, lay it with its arrow to that edge, draw a monster, put it on the mark. A monster
   card equal to one I already hold is thrown away and I draw again. No open edge: nothing.
3. **Villain.** No tile laid, or a tile with a black arrow: one encounter card. Then the villain acts, then my monster and trap cards in the order I got them. Every figure of
   that name acts, also those of other heroes, so a kind held by two heroes acts twice a round.

## Moving and counting
Speed = spaces per move, diagonals allowed. Not through walls, monsters, or between two walls that touch at the corner. Through heroes yes, stopping on them no.
Tiles are counted in straight steps, never diagonally, and around walls. "Within 1 tile" = my tile or one next to it with a way through.

## Fighting
d20 + bonus, equal or more than armour = hit. Beaten monster: card to the shared experience pile, and the hero who beat it draws a treasure (one per turn).
At-will cards stay open. Daily and utility cards are turned over after use. A hero at 0 lies down: ignored by monsters, no more damage, stands up when healed.
Monsters act by the first order on their card that fits, then stop. Moving a tile = to the mark of the next tile, or any free space there.
Bonuses from items: only the best attack bonus and the best armour bonus count.

## Experience
5 points (cards, no change given) cancel an encounter as it is drawn. A natural 20 on an attack or trap roll lets that hero spend 5 to reach level 2:
+1 armour, +2 hit points, +1 surge value, +1 damage on a natural 20, one more daily card of his choice.

## Encounters
Event: happens, goes away. Event with an attack: rolls against the named heroes. Curse: lies on one hero until its condition. Environment: lies for all until the next one.
Hazard and trap: a marker on the active hero's tile, activated like a monster; a trap can be disabled instead of attacking (d20, 10 or more). Tile already marked: draw again.

## Tiles, chambers, doors (published rules)
Long hall: one more tile is drawn at once and laid behind it; an encounter if either arrow is black. Ours: both tiles get a monster (the rule book does not say).
Gate (chamber entrance): a room tile against every open side; a large room gets rooms on its open sides too. Then a chamber card: its own figures first, then every hero, starting with the
active one, draws a monster; empty rooms are filled first. The card says what has to be beaten. Behind the rooms the normal tiles go on.
Door, only in adventures that use them: a hero beside it tries it for free. Open: gone. Trapped: everybody beside it loses 1, gone. Locked: 10 or more on the die instead of a blow.
Power cards: the hero card says how many of each kind; the player picks them, or draws them at random for a harder game.

## Heroes (published numbers, our people)
| id | Ours | Armour | Hit points | Speed | Surge | Ability |
|---|---|---|---|---|---|---|
| fighter | Berta, miner, 44, dry | 17 | 8 | 5 | 4 | +5 to shake off poison |
| cleric | Anselm, village priest, 68, gentle | 16 | 8 | 5 | 4 | who is healed on his tile also loses one condition |
| paladin | Isaude, sworn guard, 19, by the book | 17 | 8 | 6 | 4 | surge on her tile gives 1 more |
| rogue | Fitch, lock mender, 26, jokes | 14 | 8 | 6 | 4 | a natural 20 on his tile turns Fury up again |
| wizard | Sefa, star reader, 33, curious | 14 | 6 | 6 | 3 | opens doors from anywhere on the tile (doors: later) |
| ferry | Oskar, ferryman, 57 (second box) | 17 | 10 | 5 | 5 | others on his tile +1 armour |
| midwife | Nela, midwife, 41 (second box) | 16 | 8 | 5 | 4 | a move without a blow: one other hero on her tile heals 1 |
| hunter | Runa, poacher, 24 (second box) | 15 | 8 | 6 | 4 | may open any open edge of her tile; no card of her own, four cards |
| sweep | Pim, chimney sweep, 17 (second box) | 14 | 8 | 6 | 4 | +5 against traps |
| clock | Ulrich, clockmaker, 72 (second box) | 14 | 6 | 6 | 3 | others on his tile +1 on the die when they strike |

Powers of the second box, as we read content/b.json where it is short: `o-deep` does 2 on a hit and 2 more, hit or miss, next to another hero; `c-ground` takes a trap or hazard
away, not monsters; `w-cloud` hurts monsters only and needs a tile with no marker; +2 armour or die "within 1" is given to those who are within 1 when the card is played.

## Monsters (published armour, hit points, attacks, orders, experience)
| id | Armour | HP | XP | Orders, first that fits |
|---|---|---|---|---|
| newt | 16 | 1 | 1 | next to a hero: +7, 1. On a tile without heroes with an open edge: opens a new tile with a monster. Else 1 tile closer |
| archer | 13 | 1 | 1 | next to: +6, 1. Within 2 tiles: +6, 2, miss 1. Else closer |
| brute | 15 | 2 | 2 | within 1 tile: steps up, +9, 1. Else closer |
| cultist | 14 | 1 | 1 | within 1: steps up, +6, 1 and poisoned. Else closer |
| digger | 16 | 2 | 2 | next to: +8, 1. Opens a tile like newt. Else closer |
| jelly | 15 | 2 | 2 | next to: +7, 1 and poisoned, miss 1. Within 1: steps up, +7, 1 and dazed. Else closer |
| murmur | 14 | 2 | 3 | within 1: every hero within 1, +8, 1 and dazed. Else closer |
| fiend | 16 | 1 | 3 | comes as three; within 1: steps up, +11, 1. Else closer. Experience only when all three are gone |
| bear | 14 | 2 | 2 | same tile: every hero there, +6, 2. Within 1: steps up, +8, 2 and dazed. Else closer |
| viper | 13 | 1 | 1 | within 1: steps up, +7, poisoned. Else closer |
| chief (villain) | 17 | 6 | 5 | next to: +8, 2, then slips away up to 1 tile. Within 1: steps up, +8, 2. Else 1 tile towards the hero with most hit points |
| captain | 16 | 8 | 5 | next to: +8, 1, pushed 1 tile. Within 1: thrown, +8, 1 and poison, then steps up |
| caller | 14 | 7 | 5 | a tile within 1 with more than one hero: each +8, 1, blown 1 tile along the arrow. One hero within 1: +8, 1 |
| eye | 17 | 9 | 6 | next to: a ray, then backs off. Within 3: a ray at the hero with most hit points. Rays by d20: 1-4 +8, 1 and a treasure lost; 5-8 +8, 2, miss 1; 9-12 +8, 1 dazed; 13-16 +8, 1 poison; 17-20 +8, 1 pushed |
| maw | 14 | 10 | 5 | next to: the one with most hit points, +12, 3, miss 1. Within 2: +10, 2, dazed, pulled close |
| ogre | 14 | 8 | 6 | ours: same tile: every hero there, +7, 2. Within 1: steps up, +9, 2 |
| witch | 15 | 6 | 6 | ours: next to: +7, 1 and poisoned, slips away. Within 2: +8, 2, miss 1 |
| statue | 13, then 15 | 10 | 5 | next to: +8, 1, pushed. Within 1: steps up, +10, 1, dazed. After 6 damage: within 1 steps up, all next to it +10, 2, thrown 2 tiles; within 2 runs up, +12, 3, dazed; else 2 tiles |
| shade | 15 | 7 | 7 | ours: every hero within 1: +7, 1 and dazed. Within 2: +8, 2 |
| dragon | 16 | 12 | 6 | 2 x 2. Next to more than one hero: each +10, 1, pushed. Within 1: the farthest there, +10, 1, dazed, pulled close. Else 1 tile to the hero with most hit points |

## Published / ours, counted
Counted by `node count.js` (22 Dec). Published numbers: component list and set-up pages of the published rule book, read again on 22 Dec; the split of the encounters into
kinds comes from a public card index (second hand).

| Part | Published | Ours |
|---|---|---|
| Tiles in the normal stack | 22 | 22 |
| - of them long halls | 2 | 2 |
| Special tiles | 18 | 18 |
| - gates | 2 | 2 |
| - chamber rooms (two large) | 10 | 10 |
| - other ways in | 3 | 3 |
| - ways out | 2 | 2 |
| - vault | 1 | 1 |
| Heroes | 5 | 5 |
| Power cards | 50 | 50 |
| Monster cards | 30 | 30 |
| Villains | 7 | 7 |
| Encounters | 53 | 53 |
| - event attacks | 14 | 14 |
| - events | 18 | 18 |
| - curses | 8 | 8 |
| - environments | 6 | 6 |
| - hazards | 3 | 3 |
| - traps | 4 | 4 |
| Adventure encounters | 4 | 4 |
| Treasures | 33 | 33 |
| - kinds | 29 | 29 |
| Chamber cards | 14 | 14 |
| Boons | 6 | 6 |
| Doors | 8 | 8 |
| Adventures | 13 | 13 |

`count.js` also compares by FUNCTION, card number by card number: 50 of 50 powers, 53 of 53 encounters, 4 of 4 adventure encounters, 33 of 33 treasures. The 36 cards of our own that used to sit in
the decks are the extra pack "The Attic Box" (`D.EXTRA`: 6 encounters, 5 treasures, 25 hero cards), shut until it is opened in the camp. Every new or changed card: `node decks-test.js`, seen with `node see-cards.js`.

Published only in number or name, so ours in the same kind and strength: all numbers of the six villains besides the chief, the text of the 14 chamber cards, the mix of the 8 doors (3 open, 2 trapped, 3 locked), all tile drawings and
the share of black arrows (10 of 22). Two long halls among the 22: second hand (a rules site quoting players).

## The thirteen adventures of the road (published goal, set-up, special rule; story and names ours)
Data: `D.ROADS`. All use the full stack of 22 tiles; the goal tile is number 9 to 12 unless it says otherwise. Normal and Hard differ only in the surges (2, 1). Easy has the third surge of the book and a stated help of ours on top (`help` in `D.LEVELS`): all start at level 2, 4 experience buy off an encounter. (Until 23 Dec also a 4th surge and 3 experience: random taps won 25 % on Easy.) The set-up screen says so when Easy is touched. The side places keep plain 3 surges on Easy.
| No | Id, our name | Goal | Special rule |
|---|---|---|---|
| 1 | alone, Left Behind | beat the chief at the tunnel, leave by its stairs | one hero; the tunnel is tile 7 |
| 2 | dozen, Twelve Before Dawn | beat 12 figures | each of three counts; a beaten figure is gone |
| 3 | satchel, The Satchel | guards of the vault beaten, satchel in hand | from then on an encounter every turn |
| 4 | first, Behind the First Gate | what the chamber card says | any of the 14 cards |
| 5 | shut, Shut Doors | beat all with the eye | battlefield, doors, the gate has a door too |
| 6 | clans, Three Masters | captain, chief, caller, in any order | campaign of three, one loss ends it |
| 7 | guard, The Old Guard | beat the elite, all out by the ladder | doors |
| 8 | five, Five from Emberhold | beat all, one villager alive | doors, five villagers |
| 9 | crown, The Dragon's Crown | one hero carries the crown out | no chamber card; hidden tokens; the dragon comes in behind |
| 10 | candles, Five Candles | beat all and break the gate | a candle with every encounter |
| 11 | out, Out, All of You! | all out by the tunnel behind the second gate | a monster from the open gate after every tile |
| 12 | wake, The Red One | beat the dragon | two chambers, the first one unknown |
| 13 | whole, The Whole Mountain | chamber after chamber until the dragon is beaten | up to 14 games, market, boons, one second chance |

## The thirteen places beside the road (all ours, marked "extra")
| No | Adventure | Goal | Own rule | Set-up |
|---|---|---|---|---|
| 1 | The Stolen Bell | beat the chief at the bell | he slips away after every stab | bell tile in the stack |
| 2 | A Price on Tails | beat a number of monsters | black arrow = two monsters | longest open stack |
| 3 | Three Lamps Below | bring lost miners to the stairs | 1 slower for each miner | miners on certain tiles |
| 4 | The Captain's Toll | beat the captain | doors | iron stair, Iron Gate with its rooms |
| 5 | The Kettle | beat the witch | a burning fire heals her each round | fires on tiles, cold kitchen |
| 6 | Out of the Larder | take sacks, all out by the tunnel | the ogre comes in round 3 or 4 and never dies | bone stair, sacks, way out |
| 7 | Smoke in the Shafts | all to the safe door | smoke follows, 1 damage | way out far down |
| 8 | The Stone King | break seals, beat him | he sleeps until then, cracks at 4 | he stands on the start tile |
| 9 | The Open Vault | take heaps of gold | every heap wakes a guard | gold on many tiles, vault |
| 10 | The Man Without a Lamp | beat him | only within 1 tile of a lit lamp | lamps on tiles |
| 11 | The Red Gate | beat the guards, push the gate shut | a monster comes through every few rounds | Bone Gate, two own encounters |
| 12 | The Long Night | hold out a number of rounds | no tiles: a monster every turn, encounter every second | six tiles laid, no stack |
| 13 | The Hoard | beat the dragon | every encounter is a noise; enough noise wakes it | Bone Gate, two own encounters |
Five choices, ten answers, six of them the boon cards; each changes a later adventure (`D.GIFTS`). What the published boon cards do is not public to us: ours are gifts from the story.

## Duskholm, the second box (published goals, set-up, special rules, monsters, encounters, treasures; names, pictures, tile drawings ours)
Data `src/dusk.js`, rules `src/duskrules.js`, tests `dusk-test.js`, what is in and missing: `coverage.json`. Rows with `box: 'b'` never enter the decks of the mountain. All 13 stops of the book are in, in its order. Kasper is a figure nobody can strike (`calm`) until he turns; a coffin is one until somebody has looked into it.
Slowed = `h.web`, held = `h.held`, both until the end of the hero phase. Luck works at once, a blessing (`G.bless`) until the end of the next hero phase. White arrows move `G.sun`.
Ours, because it is not public: walls and arrow of each tile (22 black, 18 white), what five of the ten coffins show (nothing). One hides him, one a stake, three a treasure. Where the players may choose a tile (the monster of the fountain, a guest at an edge) the game takes the one farthest from all heroes. The same for a new hidden group in stop 9, and the group that creeps is the farthest from the way in. Three of Patch's six things calm him (not public). Stop 7: the first hero is chosen, not thrown for; Easy gives 2 surges there.

## The Hollow Range, the third box (published goals, set-up, special rules, numbers; names, pictures, words ours)
Data `src/hollow.js`, `src/hollow-heroes.js`; rules `src/hollowrules.js` (places, monsters, allies, encounters, treasures), `src/hollowheroes.js` (stances, powers); table `src/hollow-table.js`; tests `hollow-test.js`; facts `content/c.json`. Rows with `box: 'c'` never enter the other decks. Switch `hollow`, off by default.
Edge pieces close an open edge; a crack joins two of them. A stance lasts until the next one or until the hero falls. An ally acts by its own orders after its owner. Several villains act one after the other. A mark takes 4 armour off (four marks). Tight tile: 4 less armour for all on it; dry cave: no encounter; water and depth carry only large figures.
Bots with strong hands, 40 games each, won: Long Way Up 19, Cold Throne 20, Dim One 17, Who Drew the Sign 21, Four Cracks 1, Bodo in the Crystal 1, Walls 21, How Deep 26, Two Bowls 1. No game broke. The three low ones are printed that hard, or our brain does not see far enough: open.

## The Four Quarrels, the fourth box (published goals, set-up, special rules, numbers; names, pictures, words ours)
Data `src/quarrels.js`, `src/quarrels-heroes.js`; rules `src/quarrelrules.js` (traps, eyes, gold, monsters, villains, encounters, treasures, adventures), `src/quarrelheroes.js` (gifts, powers, tokens, what a companion makes of it), `src/quarrelcamp.js` (the campaign, no drawing); pictures `src/quarrels-crew.js`, `-mon.js`, `-cards.js`, `-map.js`; table `src/quarrels-table.js`, `src/quarrels-town.js`; tests `quarrel-test.js`; facts `content/box-d.json`. Every key is `d-` + the key there; rows with `box: 'd'` never enter the other decks. Switch `quarrels`, off by default.
Good eye / poor eye = `h.eye` 1 / -1: two dice for the next blow, the better or the worse counts. Traps `G.traps`, face down until someone steps on one. One monster for every mark of a new tile. No start treasure, no level from experience, a 20 does 1 more on both levels.
Campaign `localStorage hb_quarrel`: heroes keep gold, treasures, level 2 and tokens; after a win the piles change by the surges left (2 or fewer), who stayed away gets 200 gold; a lost adventure is played again. `G.run` marks a game of it.
Bots, quick brain: each adventure alone with the first cards and level 1, 31 of 130 won (6, 10, 11 and 13 none of 10). In the long story, with level 2, treasures and tokens, 8 teams of 2 to 5: about every second try is won, every adventure at least by 5 of 8 teams within six tries. No game broke.

## The Upside-down Peak, the fifth box (published goals, set-up, special rules, numbers; names, pictures, words ours)
Data `src/peak.js`, `src/peak-heroes.js`; rules `src/peakrules.js` (levels, weakened, runes, trap cards, chests, spells of monsters, encounters, adventures), `src/peakheroes.js` (powers, spells of heroes, tokens, the companion), `src/peakcamp.js` (the campaign, no drawing); pictures `src/peak-crew.js`, `-mon.js`, `-cards.js`, `-map.js`; table `src/peak-table.js`, `src/peak-town.js`; tests `peak-test.js`; facts `content/box-f.json`. Keys are `f-` + the key there (powers, spells `sp2-`, runes `rune-`, trap cards `tr2-` keep theirs); rows with `box: 'f'` never enter the other decks. Switch `peak`, off by default.
Trap tokens, eyes, gold and bought tokens are those of the fourth box. Weakened = `h.wk`: that many hit points less at most, until a condition is lost or a surge is used. Trap cards lie among the monster cards of who drew them and on their tile. A chest opens at the end of a turn on its space.
Campaign `localStorage hb_peak`: gold, things, levels 2 and 3, tokens (no more than the level); surges 2, one less after a win without one, one more after every loss up to 4; the piles change after every win.
Bots, 10 games each, alone, level 1, three heroes: 9, 4, 1, 7, 0, 0, 7, 0, 0, 3, 0, 0, 0 of 10. No game broke.

## Ours (not the published rule, or not public)
1. Tile layouts, names and the share of black arrows (10 of 22).
2. The thirteen places beside the road, their numbers per level and number of heroes, and villains' hit points in them (chosen by simulation).
3. Levels: easy 3 surges, normal 2, hard 1 is the published way to change difficulty (Easy adds our stated help in the published places, see the road); the adventures also change goals, distances and hit points.
4. First game: a fixed start of the stacks and fewer kinds of cards, so that one new thing comes at a time. Heroes start it without a treasure.
5. Loads (miner, sack, gold) of the places beside the road are taken at the end of a move on their tile. On the road tokens are taken as published: from the next space, at any time in the hero phase.
6. Ending the hero phase by touching the tile stack or the encounter pile: same rule, no button.
7. A tile that would close the last way on is laid under a later one, so that no game gets stuck.
8. Long Night: the encounter comes every second turn without a tile, not every turn.
9. Both tiles of a long hall get a monster.

10. Decided where the card text leaves room: the carpet lies on a whole tile and takes its marker place; all monsters that flee go to one tile the player chooses; the game chooses the next lava tile; the discus can be thrown once a turn.
11. The player chooses whom a monster takes when two heroes are equally near, and which card (ghost), monster (hurry, mend, scream) or treasure (thief); "Stop asking" gives it back to the game. Companions choose for themselves. In the first game nothing is asked.
12. Both boxes together (`B.ROADS`, `link` 1 to 3): which 15 encounters of each box, and where the giant wakes.

## The companion brain (22 Dec, night)
Why the published places were lost almost every time. Numbers of heroes, monsters, villains and encounters were compared with the printed cards in the rule book and two public lists: all the same, nothing was changed.
Three faults were ours: a tie went to the weakest hero; companions packed the beginners' hands; the brain looked only at its own turn. Now: ties and lost treasures as above; `D.HEROES[id].strong` = the hand
that wins most (4,200 games with random hands); weights in `ai.js` found by search; `look.js` tries its best plans on shuffled copies one round ahead, `judge.js` (a small net) says how good the end looks.
It never sees the order of a deck (`look-test.js`). Win rates: `node sim-look.js <no> <level> <heroes> <seconds>`. `sim-adv.js` measures the quick brain with beginners' hands, far lower.
Measured 23 Dec, two heroes, ten places of the road: Normal 43 %, Easy with its help 77 % of 102 games each; Duskholm, eleven places: Normal 18 % of 195, Easy 44 % of 194. Place by place: `../REVIEWS/publish/hoardbreakers-complete.md`. Still too hard: The Red One, and in Duskholm Robbing the Host, One After the Other and both nights with the Host (never won).

## Open points
- Which printed tiles have which arrow and walls. What the thirteen adventures ask, beyond a few names.
- "Closest hero" is counted in tiles; with a tie the players choose (later books of the family say it in one sentence: more than one option, the active hero chooses). Ours chooses for them, without asking:
  the hero whom this blow hurts least (armour, hit points left). Until 22 Dec it took the weakest one, which was wrong and killed many heroes. The same for a lost treasure: a used one first, then the cheapest.
- Second-hand source: the card texts and prices come from a public fan index, not from the printed cards.

## Box C, played against each other (rule book page 15, read 27 Dec; nothing built)
- Heroes never attack each other unless the adventure says so.
- Teams: one hero can be a team. Each team has its own experience pile; a team made in the middle of a game starts with an empty one. The active hero decides about paying off encounters and going up a level.
- A villainous hero counts as villain and as hero. Powers and treasures work on the other heroes as if they were monsters; the others treat this hero as a villain.
- A villainous hero acts in the own hero phase, not in every villain phase; monsters and encounters still strike as usual, unless the adventure says otherwise.
