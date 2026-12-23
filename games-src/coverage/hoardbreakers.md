# hoardbreakers: what is in, what is missing (made by scripts/coverage.py)

### Under the mountain (box A) (2011, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Heroes, two levels each | 5 | 5 | in | LIST |
| Power cards, ten a hero | 50 | 50 | in | LIST |
| Monster cards and figures, 10 kinds | 30 | 30 | in | LIST |
| Villains | 7 | 7 | in | LIST |
| Encounters: attacks | 14 | 14 | in | LIST |
| Encounters: events | 18 | 18 | in | LIST |
| Encounters: curses | 8 | 8 | in | LIST |
| Encounters: environments | 6 | 6 | in | LIST |
| Encounters: hazards | 3 | 3 | in | LIST |
| Encounters: traps | 4 | 4 | in | LIST |
| Adventure encounters | 4 | 4 | in | LIST |
| Treasure cards, 29 kinds | 33 | 33 | in | LIST |
| Chamber cards | 14 | 14 | in | LIST |
| Boon cards | 6 | 6 | in | LIST |
| Villager cards | 5 | 5 | in | LIST |
| Adventures | 13 | 13 | in | BOOK |
| Tiles of the stack | 22 | 22 | in | BOOK |
| Long halls among them | 2 | 2 | in | LIST |
| Tiles with walls, ways out and arrows as printed | 22 | 0 | ours: No public list or picture of each tile. Our layouts: 10 black, 12 white arrows. A fan count says 14 black of 24, special tiles included. Photo wanted: all tiles, face up | BOOK |
| Gates | 2 | 2 | in | BOOK |
| Chamber rooms, two of them large | 10 | 10 | in | BOOK |
| Other ways in | 3 | 3 | in | BOOK |
| Ways out | 2 | 2 | in | BOOK |
| Vault | 1 | 1 | in | BOOK |
| Start tile, counts as two | 1 | 1 | in | BOOK |
| Surges | 5 | 5 | in: Two or three in a game; all five in the three linked adventures of both boxes | BOOK |
| Closed doors | 8 | 8 | in | BOOK |
| Which doors are open, trapped, locked | 8 | 0 | not public: Searched rule book, fan index, photos. Ours 3, 2, 3. Photo wanted: the eight door tokens, face up | BOOK |
| Treasure tokens | 33 | 33 | in | LIST |
| Gold on each token | 28 | 0 | not public: Searched: component list, card index, shop pictures. Known: 100 to 500, five say treasure card. The split is ours. Photo wanted: all gold tokens, face up | LIST |
| Candles (time tokens) | 5 | 5 | in | BOOK |
| Things that break: altar, gate | 2 | 2 | in | BOOK |
| Tacks | 3 | 3 | in | BOOK |
| Monster tokens for the unknown lord | 7 | 7 | in | BOOK |
| Numbers of the fifth villager | 1 | 0 | not public: Searched: card index, rule book, answers of the publisher. He has no numbers there; ours in D.VILL. Photo wanted: his card | LIST |
| Promo monster | 1 | 1 | in: Numbers as printed; its card travels to the second player on the left. In: switch "Rare guests" | LIST |
| Bonus adventures, free, linked | 3 | 3 | in: The three web adventures for this box and the second together, one by one or as a chain of three | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: start tile, two surges, one treasure each, heroes by the stairs |  | in | rules-test.js: setup |
| Harder with one surge, easier with three; nothing else changes |  | in: Easy adds a stated help of ours on top (4th surge, level 2, an encounter costs 3), said on the set-up screen; Normal and Hard are as printed | road-test.js: levels change only the surges; box-test.js: Easy is a stated help |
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

### Duskholm (box B) (2010, its own stops on the map, open from the first day): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Monster cards and figures, 10 kinds | 30 | 30 | in | LIST |
| Encounters: events | 30 | 30 | in | LIST |
| Encounters: attacks | 15 | 15 | in | LIST |
| Encounters: environments | 8 | 8 | in | LIST |
| Encounters: traps | 7 | 7 | in | LIST |
| Treasures: things | 20 | 20 | in | LIST |
| Treasures: luck, works at once | 20 | 20 | in | LIST |
| Treasures: blessings | 5 | 5 | in | LIST |
| Treasures of the adventures | 10 | 6 | part: In: lamp, silver knife, stake, amulet, torch, shackles. Missing: holy sign, book, sun sword (only the extra adventures use them) and one card whose text is not public. Photo wanted: the ten adventure treasures | LIST |
| Villains | 8 | 8 | in | LIST |
| Heroes, two levels each | 5 | 0 | missing: The five heroes of the first box play here until then | LIST |
| Power cards, ten a hero | 50 | 0 | missing | LIST |
| Tiles of the stack | 40 | 40 | in | BOOK |
| Walls and arrow of each tile | 40 | 0 | not public: Searched rule book, adventure book, card index, photos. Layouts are ours: 22 black, 18 white arrows. Photo wanted: all 40 tiles, face up | BOOK |
| Adventures of the box | 13 | 13 | in | BOOK |
| Extra adventures, published on the web and in a contest | 6 | 0 | missing | BOOK |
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
| What the other five coffins show | 5 | 0 | not public: Searched: adventure book, rule book, card index, forum, shop pictures. Ours: they are empty. Photo wanted: the fronts of the ten coffin tokens | FORUM |
| Time tokens | 5 | 5 | in | BOOK |
| Monster number tokens | 40 | 40 | in: 20 in stop 8, 20 in stop 9 | BOOK |
| Item tokens | 17 | 12 | part: The six of stop 12 and the six of stop 11; the others belong to the extra adventures | BOOK |
| Reaction tokens | 6 | 6 | in | BOOK |
| How many reactions are calm | 1 | 0 | not public: At least three are needed. Ours: 3 of 6. Searched: adventure book, card index, forum. Photo wanted: the fronts of the six reaction tokens | BOOK |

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
| Stop 3: an encounter is bought off for 5 | replaces: It costs 1 | in | dusk-test.js: Doctor Thimble: an encounter |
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
| Stops 14 to 19: the usual goal | adds: Six extra adventures | missing |  |
| Both boxes: the usual goal | combination: Three adventures with a mixed deck of both, five surges for all three | in | dusk-test.js: both boxes: the published mix |
| Both boxes, the circle: beat a villain | adds: Bring one villager back to the stairs; a hero may lead one instead of a blow; a fallen villager becomes a draught | in | dusk-test.js: the circle: a villager by the stairs |
| Both boxes, the trap: one villain | adds: Four corners among the first eight tiles, the workshop 9 to 12 with her, three fiends at the stairs | in | dusk-test.js: the trap: four corners |
| Both boxes, the giant: he waits | adds: Every skull is a stitch; at ten he wakes; 5 experience show three tiles | in | dusk-test.js: the giant: workshop is tile 17 |
| Both boxes, one after the other: each game starts new | adds: Hit points come back; level and treasures stay; spent surges are gone | in | dusk-test.js: both boxes: the published mix |
| A promo monster acts like the others | adds: Then its card goes to the second player on the left | in | dusk-test.js: the two rare guests |
