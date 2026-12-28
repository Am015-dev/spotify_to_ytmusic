# hoardbreakers: what is in, what is missing (made by scripts/coverage.py)

### Under the mountain (box A) (2011, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, two levels each | 5 | 5 | in | LIST |
| Power cards, ten a hero | 50 | 50 | in | PHOTO |
| Monster cards and figures, 10 kinds | 30 | 30 | in | PHOTO |
| Villains | 7 | 7 | in | PHOTO |
| Encounters: attacks | 14 | 14 | in | PHOTO |
| Encounters: events | 18 | 18 | in | PHOTO |
| Encounters: curses | 8 | 8 | in | PHOTO |
| Encounters: environments | 6 | 6 | in | PHOTO |
| Encounters: hazards | 3 | 3 | in | PHOTO |
| Encounters: traps | 4 | 4 | in | PHOTO |
| Adventure encounters | 4 | 4 | in | PHOTO |
| Treasure cards, 29 kinds | 33 | 33 | in | PHOTO |
| Chamber cards | 14 | 14 | in | LIST |
| Boon cards | 6 | 6 | in | LIST |
| Villager cards | 5 | 5 | in | LIST |
| Adventures | 13 | 13 | in | BOOK |
| Tiles of the stack | 22 | 22 | in | BOOK |
| Long halls among them | 2 | 2 | in | LIST |
| Tiles with walls, ways out and arrows as printed | 22 | 22 | in: As printed, from pictures: walls, arrows, marks, doors (content/a.json) | LIST |
| Gates | 2 | 2 | in | BOOK |
| Chamber rooms, two of them large | 10 | 10 | in | BOOK |
| Other ways in | 3 | 3 | in | BOOK |
| Ways out | 2 | 2 | in | BOOK |
| Vault | 1 | 1 | in | BOOK |
| Start tile, counts as two | 1 | 1 | in | BOOK |
| Surges | 5 | 5 | in: Two or three in a game; all five in the three linked adventures of both boxes | BOOK |
| Closed doors | 8 | 8 | in | BOOK |
| Which doors are open, trapped, locked | 8 | 8 | in: 4 open, 2 trapped, 2 locked | LIST |
| Treasure tokens | 33 | 33 | in | PHOTO |
| Gold on each token | 28 | 28 | in: 100x9, 200x11, 300x5, 400x2, 500x1 | LIST |
| Candles (time tokens) | 5 | 5 | in | BOOK |
| Things that break: altar, gate | 2 | 2 | in | BOOK |
| Tacks | 3 | 3 | in | BOOK |
| Monster tokens for the unknown lord | 7 | 7 | in | BOOK |
| Numbers of the fifth villager | 1 | 1 | in | LIST |
| Promo monster | 1 | 1 | in: Numbers as printed; its card travels to the second player on the left. In: switch "Rare guests" | LIST |
| Bonus adventures, free, linked | 3 | 3 | in: The three web adventures for this box and the second together, one by one or as a chain of three | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: start tile, two surges, one treasure each, heroes by the stairs |  | in | rules-test.js: setup |
| Harder with one surge, easier with three; nothing else changes |  | in | road-test.js: levels change only the surges; box-test.js: a level changes the surges and nothing else |
| A hero phase: move and attack, attack and move, or two moves |  | in | rules-test.js: actions |
| Speed counts spaces, diagonals too; not through walls, corners or monsters; through heroes |  | in | rules-test.js: speed, monsters block, no squeezing |
| Tiles are counted straight, never diagonally, and around walls |  | in | rules-test.js: tiles are not counted diagonally |
| Explore: on a space along an open edge a tile is laid, arrow to that edge, with a monster on its mark |  | in | rules-test.js: open edge |
| A monster kind I hold already is drawn again |  | in | rules-test.js: a kind I hold |
| Long hall: one more tile at once, an encounter when it is black |  | in | box-test.js: long hall |
| Long hall: which of the two tiles gets a monster |  | ours: The book does not say. Ours: both | box-test.js: long hall |
| No tile laid or a black arrow: an encounter; white arrow: none |  | in | rules-test.js: white arrow, no tile laid |
| Order: encounter, villains, then my monsters and traps as I got them |  | in | rules-test.js: a kind held by two heroes |
| Every figure of a kind acts on the turn of each hero who holds that kind |  | in | rules-test.js: a kind held by two heroes |
| A monster follows the first line of its card that fits, then stops |  | in | rules-test.js: orders |
| Moving a tile: to the mark, or anywhere on the tile when it is taken |  | in | decks-test.js, box-test.js: random games sound |
| A monster that opens a tile takes it from the bottom; the new one belongs to me and acts this turn |  | in | rules-test.js: newt at an open edge |
| Three at once: filled up to three, experience after the last |  | in | rules-test.js: three fiends |
| Hit: die and bonus reach the armour |  | in | rules-test.js: hit |
| Once-only and helping cards are turned over, every-turn cards stay |  | in | rules-test.js: daily card |
| Hand: the personal card and the printed number of each kind, chosen or at random |  | in | cards-test.js: a hand is checked |
| Beaten monster: experience for all, one treasure a turn, which may go to another hero at once |  | in | rules-test.js: a beaten monster |
| Only the best attack and the best armour treasure count |  | in | rules-test.js: only the best armour |
| 5 experience buy an encounter off when it is drawn, no change |  | in | rules-test.js: 5 experience |
| A 20 on a blow or trap and 5 experience: level 2 |  | in | rules-test.js: natural 20 |
| Villains bring experience too |  | in | rules-test.js: chief |
| Poison: 1 at the start of the turn, gone on 10 at the end of the move |  | in | rules-test.js: poison |
| Dazed: one action, gone at the end of the move |  | in | rules-test.js: dazed |
| 0 hit points: lies down, monsters ignore him, no more damage |  | in | rules-test.js: monsters leave a hero alone |
| A turn that starts at 0 must use a surge; none left is a loss |  | in | rules-test.js: 0 hit points, no surge left |
| Curse lies on one hero until its line ends it |  | in | decks-test.js, cards-test.js |
| A new environment replaces the old one |  | in | rules-test.js: a new environment |
| Hazard or trap: marker on my tile; tile taken: draw again; a trap stops on 10 instead of a blow |  | in | rules-test.js: trap, tile already marked |
| An empty deck is shuffled again from its discards |  | in | rules-test.js: 200 random games |
| Off the board: cards that speak of his tile do nothing |  | in | decks-test.js |
| Chamber: gate, rooms on every open side, more behind the large one, a card, its villain, a monster for every hero |  | in | box-test.js: gate |
| Chamber cards say which kinds are drawn again and how to win |  | in | road-test.js: chambers, the Old Guard |
| Doors: free to try from beside; open, trapped, locked on 10 instead of a blow |  | in | box-test.js: door |
| Things that break have armour and hit points, any blow counts |  | in | road-test.js: the altar |
| Tokens are taken from their space or the next, at any time in the hero phase |  | in | road-test.js: things are taken |
| Who is out has no move, tile or encounter; his monsters still act |  | in | road-test.js: whoever is out |
| Goal tile among tiles 9 to 12 of the full stack |  | in | road-test.js: the full stack |
| Villagers count as heroes and are taken first in a tie; a die says who acts |  | in | road-test.js: 8, villagers |
| Campaigns: tokens for treasure, market of three, fresh surges, powers changed, boons |  | in | road-test.js: 6 and 13, the campaigns |
| Whole mountain: the first loss costs a surge, the second ends it |  | in | road-test.js: 13, the campaign |
| Alarm in the vault adventure: an encounter every villain phase |  | in | road-test.js: 3 |
| Solo: one hero alone, or one player with several |  | in | road-test.js: 1 |
| The nearest hero in a tie is chosen by the player |  | in: Asked only when the choice changes something; a button ends the asking. Companions decide for themselves | look-test.js: two heroes equally near: the player says whom it takes |
| Cards that let the player choose a card, monster or treasure |  | in | look-test.js: a card names one of several |

### Duskholm (box B) (2010, its own stops on the map, open from the first day): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Monster cards and figures, 10 kinds | 30 | 30 | in | PHOTO |
| Encounters: events | 30 | 30 | in | PHOTO |
| Encounters: attacks | 15 | 15 | in | PHOTO |
| Encounters: environments | 8 | 8 | in | PHOTO |
| Encounters: traps | 7 | 7 | in | PHOTO |
| Treasures: things | 20 | 20 | in | PHOTO |
| Treasures: luck, works at once | 20 | 20 | in | PHOTO |
| Treasures: blessings | 5 | 5 | in | PHOTO |
| Treasures of the adventures | 10 | 10 | in: No adventure of the book, the web, the demo or the contest asks for the holy sign and the holy book: only on the boxes page | PHOTO |
| Villains | 8 | 8 | in | PHOTO |
| Heroes, two levels each | 5 | 5 | in: Oskar, Nela, Runa, Pim, Ulrich. Chosen together with the heroes of the first box, one to five go in | LIST |
| Power cards, ten a hero | 50 | 50 | in: w-crowd follows the maker's answer in the rule book; on which space of its tile the crowd stands is ours | PHOTO |
| Tiles of the stack | 40 | 40 | in | BOOK |
| Walls and arrow of each tile | 40 | 40 | in: As printed, from pictures (content/b.json) | LIST |
| Adventures of the box | 13 | 13 | in | BOOK |
| Extra adventures, published on the web and in a contest | 6 | 6 | in | BOOK |
| Adventures for this box and the first together | 3 | 3 | in: Mixed decks of ten kinds, 15 encounters of each box and both treasure decks as published. Which 15, and the corner where the giant wakes, are ours: the sheet leaves them to chance or to the table | BOOK |
| Promo monster of this box | 1 | 1 | in: The row said 2: the second one is the promo monster of the first box, listed there | LIST |
| Sun token | 1 | 1 | in | BOOK |
| The machine | 1 | 1 | in | BOOK |
| The boy | 1 | 1 | in | BOOK |
| The jar with the heart | 1 | 1 | in | BOOK |
| Cold breath marker | 1 | 1 | in | BOOK |
| The lamp | 1 | 1 | in | BOOK |
| Coffin tokens | 10 | 10 | in | BOOK |
| Coffins of the last night: which hide him, the stake, a treasure | 5 | 5 | in: One "he appears", one stake, three treasures, from a player who counted the tokens. It was 3 of 10 here before: our mistake | FORUM |
| What the other five coffins show | 5 | 5 | in: Two treasures, three traps, a monster, the bottle, one empty: with the villain and the stake ten | LIST |
| Time tokens | 5 | 5 | in | BOOK |
| Monster number tokens | 40 | 40 | in: 20 in stop 8, 20 in stop 9 | BOOK |
| Item tokens | 17 | 17 | in: Those of stops 11, 12, 18, 19 and 21; the water of 20 | BOOK |
| Reaction tokens | 6 | 6 | in | BOOK |
| How many reactions are calm | 1 | 1 | in: 3 calm, 3 rage (the six tokens in three mods) | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One deck of monsters, encounters, treasures and tiles | replaces: This place has its own decks; nothing of the first box is in them | in | dusk-test.js: ten kinds, three of each; the piles |
| Conditions are poisoned and dazed | adds: Slowed: speed 2 until the end of my hero phase | in | dusk-test.js: slowed |
| Conditions are poisoned and dazed | adds: Held: speed 0 until the end of my hero phase, being moved by a card still works | in | dusk-test.js: slowed |
| No doors, chambers, boons, curses or hazards in this place | removes: The decks and tiles bring none | in | dusk-test.js: the piles |
| A treasure is a thing I keep | adds: Luck works at once and goes | in | dusk-test.js: every treasure works |
| A treasure is a thing I keep | adds: A blessing helps all until the end of my next hero phase | in | dusk-test.js: every treasure works |
| A monster takes the first order that fits | adds: Orders for two tiles far, two tiles a step, on the own tile and for one that waits | in | dusk-test.js: Moor Wolf; Attic Spider; Gutter Gargoyle |
| A beaten monster gives its experience | exception: The cold draught hurts all on its tile when it falls | in | dusk-test.js: Cold Draught |
| An event attack is one blow | adds: Attacks that throw, slow, hold, steal or bring a monster | in | dusk-test.js: every encounter resolves |
| A trap acts in each villain phase of its owner, 10 or more removes it | adds: The same, seven new ones | in | dusk-test.js: every encounter resolves |
| Stop 1: two halls, all heroes | replaces: One hero, starts in the villain's crypt; the stair is tile 11 | in | dusk-test.js: Checking Out: the stair is tile 11 |
| Stop 1: no clock | adds: Each white arrow moves the sun; at the fifth he wakes in his crypt | in | dusk-test.js: Checking Out: one hero |
| Stop 1: a goal is met at once | replaces: Won when my turn begins on the stair | in | dusk-test.js: Checking Out: the stair is tile 11 |
| Stop 2: way in | adds: Two long halls lie beside the way in; chapel as tile 9 to 12 | in | dusk-test.js: The Lamp |
| Stop 2: a tile brings one monster | exception: The chapel brings one for each hero, dealt round; from then on an encounter every turn | in | dusk-test.js: The Lamp |
| Stop 3: an encounter is bought off for 5 | adds: The same, and the active hero loses 1 hit point | in | dusk-test.js: Doctor Thimble: an encounter |
| Stop 3: my five cards stay | adds: At a white arrow I may give a treasure for one of my unused power cards | in | dusk-test.js: Doctor Thimble: an encounter |
| Stop 3: beat the villain | adds: The machine (armour 15, 5 hit points) must break as well | in | dusk-test.js: Doctor Thimble: he and his machine |
| Stop 4: a goal tile | replaces: None: out with 12 treasures; used-up ones do not count; heroes leave one by one | in | dusk-test.js: Robbing the Host |
| Stop 4: all heroes leave | replaces: Any space of the start tile leads out; who leaves early stays out and what they carry counts; the last cannot go with less than 12 | in | dusk-test.js: Robbing the Host |
| Stop 5: monsters see everybody on the board | exception: The boy: monsters and encounters pass him by, nobody can strike him | in | dusk-test.js: Kasper stands by the stairs |
| Stop 5: figures stay where they are | adds: He follows the hero who stood next to him when the turn began | in | dusk-test.js: Kasper follows only |
| Stop 5: a villain is on the board or not | adds: Alone or with a monster on his tile he turns and acts at once; with a hero and no monster there he turns back | in | dusk-test.js: Kasper turns |
| Stop 5: beat the villain | replaces: Beat him and you have lost; five moves ended with him at the fountain win; every move brings a monster within 2 tiles | in | dusk-test.js: The fountain |
| Stop 6: hit points go one by one | adds: The jar broken from next to it costs the villain 10; the laboratory lies 4 or more tiles away | in | dusk-test.js: A Heart in a Jar |
| A blow happens every time its line fits | exception: Cold breath only once | in | dusk-test.js: Rattlewing |
| Heroes are pushed away from the figure | adds: Kasper sends them deeper, away from the way in; the bone dragon along the arrow | in | dusk-test.js: Kasper, turned; Rattlewing |
| Stop 10: experience of all monsters buys encounters off | exception: Not that of undead; it still counts for level 2 | in | dusk-test.js: The Way Out Is Shut |
| Stop 10: a shuffled encounter deck | replaces: Ten named cards go into the top twenty | in | dusk-test.js: The Way Out Is Shut |
| Stop 10: one special tile | adds: Two: the nook as tile 6 to 10, the stair as 11 to 14; all leave by the stair | in | dusk-test.js: The Way Out Is Shut |
| Heroes are pushed away from the figure | adds: Aunt Mirre: to a corner crypt by lot, without one a neighbour tile; the Forester 2 tiles; Patch deeper | in | dusk-test.js: Aunt Mirre; The Forester; Patch |
| A figure never heals by itself | exception: The Forester heals 1 every time he acts, until the silver knife strikes at him | in | dusk-test.js: The Forester |
| Stop 12: one villain | adds: Two: a guard drawn from five in the circle (tile 5 to 8), then the Host by the stair (9 to 12); his crypt stays out | in | dusk-test.js: First night: circle |
| Stop 12: treasures come from beaten monsters | adds: Each new black arrow also brings one of six things; who ends a move next to it has it | in | dusk-test.js: First night: a black arrow |
| A treasure works at once and is gone | adds: Knife, stake, shackles leave a mark on the figure that stays | in | dusk-test.js: things against the Host |
| Stop 13: a new tile brings a monster | adds: A hidden coffin as well: end a move next to it to look; it is broken after the look, without a blow | in | dusk-test.js: Last night: who ends his move |
| Stop 13: hit points do not come back | exception: 2 at the start of every villain phase on a tile with a whole coffin; all of them when his crypt is found | in | dusk-test.js: Last night |
| Stop 13: beat the villain | adds: And all ten coffins looked into and gone | in | dusk-test.js: Last night |
| Stop 7: surges bring a hero back | replaces: No surges: who falls is followed by the next hero at the stairs, until the fifth has fallen | in | dusk-test.js: One after the other: a lair |
| Stop 7: one goal tile | replaces: Four corner crypts and two open tiles lie ready; three of six lairs, one among each eight tiles, each with its own villain; three beaten win | in | dusk-test.js: one after the other: four corner crypts |
| Stop 8: all start by the stairs | replaces: No start tile: heroes in the corner crypts of a field of five by five tiles, the circle in the middle, 20 skull tiles; no tile outside the field | in | dusk-test.js: the choir: heroes in the corners |
| Stop 8: a new tile brings a monster | replaces: A token says none, one, two or the hag; when she is there she only comes over; beaten too early she comes back | in | dusk-test.js: the choir: a new tile |
| Stop 8: beat the villain | adds: And begin and end five moves on the circle; no way left to it is lost; cards about the start tile are drawn again | in | dusk-test.js: the choir: begin and end; the choir: no way left |
| Stop 9: tiles are found one by one | replaces: 15 tiles lie open, ten hidden groups on them, none by the way in; every turn brings an encounter | in | dusk-test.js: the village: 15 open tiles |
| Stop 9: a monster steps out where a tile is laid | replaces: A group turns over when a hero comes within 1 tile; a new one is laid; one group creeps along its arrow every turn | in | dusk-test.js: the village: a group; the village: groups creep |
| Stop 9: a monster with nobody to strike comes closer | replaces: It goes along the arrow; by the stairs it is gone, and the fifth gone loses; 20 beaten win | in | dusk-test.js: the village: groups creep |
| Stop 11: a beaten monster leaves a treasure | adds: Or one of six things, if I like | in | dusk-test.js: the friend: a thing instead |
| Stop 11: beat the villain | adds: Or show him three things he likes, instead of blows on his tile; a wrong one costs all there 1; 5 experience tells before | in | dusk-test.js: the friend: shown on his tile |
| Stop 4: no clock | adds: After the seventh white arrow an encounter every turn | in | dusk-test.js: Robbing the Host |
| Stops 17 to 22: the usual goal | adds: Six extra adventures | in | web-test.js |
| Both boxes: the usual goal | combination: Three adventures with a mixed deck of both, five surges for all three | in | dusk-test.js: both boxes: the published mix |
| Both boxes, the circle: beat a villain | adds: Bring one villager back to the stairs; a hero may lead one instead of a blow; a fallen villager becomes a draught | in | dusk-test.js: the circle: a villager by the stairs |
| Both boxes, the trap: one villain | adds: Four corners among the first eight tiles, the workshop 9 to 12 with her, three fiends at the stairs | in | dusk-test.js: the trap: four corners |
| Both boxes, the giant: he waits | adds: Every skull is a stitch; at ten he wakes; 5 experience show three tiles | in | dusk-test.js: the giant: workshop is tile 17 |
| Both boxes, one after the other: each game starts new | adds: Hit points come back; level and treasures stay; spent surges are gone | in | dusk-test.js: both boxes: the published mix |
| A promo monster acts like the others | adds: Then its card goes to the second player on the left | in | dusk-test.js: the two rare guests |
| Each hero takes one card of his own, 1 that helps, 2 for every turn, 1 for once | exception: Runa has no card of her own: four cards. Heroes of both boxes go in together, one to five | in | heroes-test.js: the hand |
| Heroes have one gift | adds: Five new gifts: armour or +1 on the die for the others on the tile, healing without a blow, opening any edge of the tile, +5 against traps | in | heroes-test.js: ferryman, midwife, poacher, sweep, clockmaker |

### The Hollow Range (box C) (2011, SET.hollow, off by default; its own nine stops on the map): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, two levels each | 8 | 8 | in | PHOTO |
| Power cards, ten a hero | 80 | 80 | in | PHOTO |
| Monster cards | 30 | 30 | in: 11 kinds and two event cards of 2 each. The base size of the Eight-Legged Clerk was not found: played on 1 space | PHOTO |
| Villains | 7 | 7 | in | PHOTO |
| Encounters: events | 19 | 19 | in | PHOTO |
| Encounters: attacks | 9 | 9 | in | PHOTO |
| Encounters: curses | 8 | 8 | in | PHOTO |
| Encounters: traps | 6 | 6 | in | PHOTO |
| Treasure cards | 36 | 36 | in | PHOTO |
| Tiles of the stack | 32 | 32 | in: The partly walled spaces of four tiles are read as wall | PHOTO |
| Large tiles | 3 | 3 | in | PHOTO |
| Way in | 1 | 1 | in | BOOK |
| Edge pieces, four of them cracks | 22 | 22 | in | BOOK |
| Marks | 4 | 4 | in | BOOK |
| Allies | 7 | 3 | part: The other four are called by no hero, card or adventure that is in the game | PHOTO |
| Adventures | 13 | 9 | part: 5, 6, 9 and 11 are played against each other (one hidden enemy, two teams twice, everyone alone): off, named on the boxes page | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One deck of monsters, encounters, treasures and tiles | replaces: This place has its own decks; the first two boxes are played exactly as before | in | hollow-test.js: 30 monster cards |
| All cards from the start | exception: Stops 1 to 4 use the first hundred cards only | in | hollow-test.js: first hundred cards only in 1 to 4 |
| An edge without a tile is open | adds: An edge piece closes it; four of the 22 are cracks between two edges | in | hollow-test.js: four cracks: built, close one |
| A power card works once or every turn | adds: A stance lasts until another one is taken or the hero falls | in | hollow-test.js: m-shield +2, m-hurry +2, one stance at a time |
| Only heroes and monsters stand on the board | adds: Allies: a figure with armour, hit points and orders of its own, acting after its owner | in | hollow-test.js: allies |
| One villain | adds: Two or more at once, each acting in turn | in | hollow-test.js: four cracks: built, close one, she comes after two |
| Every space of a tile is the same | adds: Tight tiles: 4 less armour. Dry cave: no encounter. Water and depth: only a large figure | in | hollow-test.js: tight tiles: 4 less armour; the dry cave |
| Armour is printed | adds: A mark takes 4 armour off; four marks in all | in | hollow-test.js: g-mark, v-mark |
| A figure has one space | adds: 2 x 2 and 3 x 3 figures | in | hollow-test.js: Old Furnace: 3 x 3 |
| A drawn monster comes | exception: Two cards: nobody comes, or two come | in | hollow-test.js: Only a Stone brings nobody |
| A monster stays with who drew it | exception: Clerk and troll go on to the right after acting | in | hollow-test.js: half spider, troll |
| Goal of the stop | adds: Nine goals and set-ups of the book | in | hollow-test.js: the goal tile brings what the book says; walls; bowls; how deep |

### The Four Quarrels (box D) (2015, SET.quarrels, off by default; its own map, a campaign with a town, or any stop alone): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, two levels each | 5 | 5 | in: Thea, Ambros, Silke, Florian, Ottilie | PHOTO |
| Power cards, ten a hero | 50 | 50 | in | PHOTO |
| Monster cards, 18 kinds | 46 | 46 | in | PHOTO |
| Villains | 8 | 8 | in | PHOTO |
| Allies: prisoners, a small dragon, the runner | 7 | 7 | in | PHOTO |
| Encounters, 41 kinds | 45 | 45 | in | PHOTO |
| Treasures, 27 kinds | 47 | 47 | in | PHOTO |
| Trap tokens | 44 | 44 | in | PHOTO |
| Advance tokens, 4 kinds | 24 | 24 | in | BOOK |
| Tiles (halves), 32 and 5 double ones | 42 | 42 | in | PHOTO |
| The town, backs of the double tiles | 10 | 10 | in | BOOK |
| Adventures | 13 | 13 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| One deck of monsters, encounters, treasures and tiles | replaces: This place has its own decks, and the campaign changes them after every adventure | in | quarrel-test.js: aftermath of every adventure, both ways |
| A new tile brings one monster | replaces: One for every mark, none without; a trap on every trap space | in | quarrel-test.js: one monster for every mark |
| A space is empty or not | adds: Trap tokens lie face down; 11 or more instead of a blow takes one away | in | quarrel-test.js: a trap; stop a trap |
| One die for a blow | adds: A good or a poor eye: two dice, the better or the worse | in | quarrel-test.js: good eye: two dice |
| Experience and a 20 buy level 2 | replaces: Level 2 is bought in the town, a 20 does 1 more damage | in | quarrel-test.js: a natural 20 does 1 more; gold, level 2, tokens |
| Gold belongs to all | replaces: Each hero has a purse; a shop between the adventures | in | quarrel-test.js: the long story |
| Heroes win together | exception: In the last adventure one of them can change sides | in | quarrel-test.js: d13: who listens to the dragon |

### Fernhorn (box E) (?, SET.fern, off by default; its own map, a campaign with four places, or any stop alone): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, levels 1 and 2 | 5 | 5 | in: Gesine, Albrecht, Moritz, Barbara, Veit | INDEX |
| Power cards | 54 | 54 | in | INDEX |
| Monster cards, 20 kinds | 46 | 46 | in | INDEX |
| Villains | 8 | 8 | in | INDEX |
| Allies and animal shapes | 5 | 5 | in | INDEX |
| Encounters, 30 kinds | 42 | 42 | in: no 173 is second hand, one source | INDEX |
| Trap cards | 17 | 17 | in | INDEX |
| Spells | 10 | 10 | in: eight are the same cards as in box F | INDEX |
| Treasures | 46 | 37 | part: nine printed cards are unread, see the next line | INDEX |
| Treasures no 121 to 126, 140, 141 and 213 | 9 | 0 | not public: effect stands in no source we may read; 213 is the sword won in adventure 9. Second search on 28 Dec: no workshop mod holds this box's cards. Out of play | NOT FOUND |
| Trap tokens | 41 | 41 | in | BOOK |
| Advance tokens with a known price | 20 | 3 | part: reroll 500, +1 damage 700, recharge 900 | BOOK |
| Advance tokens, price unread | 17 | 0 | not public: the kinds are known, the prices are not. Not sold | NOT FOUND |
| Tiles, 40 and 5 double ones | 45 | 45 | in | PHOTO |
| Adventures | 13 | 13 | in | BOOK |
| Campaign | 1 | 1 | in | BOOK |

### The Upside-down Peak (box F) (?, SET.peak, off by default; its own map, a campaign with a market, or any stop alone): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, levels 1 to 3 | 5 | 5 | in: Walburga, Konrad, Lorenz, Agathe, Till | PHOTO |
| Level 4 of the heroes | 5 | 0 | not public: armour, hit points and surge value of level 4 stand in no source we can read | NOT FOUND |
| Power cards, 13 a hero | 65 | 65 | in | PHOTO |
| Monster cards, 24 kinds | 49 | 49 | in | PHOTO |
| Villains | 8 | 8 | in: the sting of the Scorpion has no number for a hit on the card: played as its miss, 1 | PHOTO |
| Ally | 1 | 1 | in | PHOTO |
| Encounters, 24 kinds | 34 | 34 | in | PHOTO |
| Trap cards | 8 | 8 | in | PHOTO |
| Runes | 10 | 10 | in | PHOTO |
| Spells | 15 | 15 | in | PHOTO |
| Treasures, 20 kinds | 38 | 38 | in | PHOTO |
| Trap tokens | 32 | 32 | in | PHOTO |
| Advance tokens, 5 kinds | 20 | 20 | in | PHOTO |
| Tiles, 40 and 4 double ones | 44 | 44 | in | PHOTO |
| Adventures | 13 | 13 | in | BOOK |
| Campaign | 1 | 1 | in | BOOK |

### Expansion G (needs a full box) (?, ?): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| The whole box: heroes, monsters, villains, tiles, cards and adventures | 9 | 0 | missing: adventures counted; 87 of 150 cards found (28 Dec), too few to build: content/box-g.json, content/todo.md | LIST |
