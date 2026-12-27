# Wickdeep: ours against the printed pieces (read from workshop mod pictures, 27 Dec)

Level 5, the open doubt: each hero has ONE ability card at level 5, and two at each of levels 2-4 and 6-9. The number that looked missing in each hero's
series is the "do not open until level 5" stop card. rules-notes.md (the "one card per hero is absent" line) and the header of src/cards.js are wrong. 144 printed ability cards = 144 in the game.

## Differences (our key | ours | printed)
- foe values `ghoul` normal, levels 0-7, death damage (boom) | 1,1,1,1,1,1,1,1 | 1,2,2,3,3,3,3,4
- foe values `ghoul` elite, levels 0-7, death damage (boom) | 1,1,1,1,1,1,1,1 | 1,3,3,4,4,5,5,5
- foe values `monk` elite, level 6, hit points | 11 | 13
- boss `engine` special 2 (mends every other foe) | heal 2 at every level | heal by level 0-7: 2,2,3,3,4,4,5,5
- boss `unlit` special 1, foe it calls | `bat` | `hush` (the number called, half the heroes rounded up, is right)
- card `ra1` bottom | move 2, destroy an obstacle within 2 (`dig2`) | move 2, destroy an obstacle within 3 (`dig3`)

## Compared, no difference
- 144 hero ability cards (initiative, both halves, loss, elements, XP): the one line above only
- 52 item cards (36 kinds): cost, copies, slot, spent / lost / always, effect
- 32 secret goals (1 check each)
- 96 foe ability cards (12 shared decks of 8): initiative, every action, shuffle marks. The 3 starter decks of 4 were not re-read
- foe values of the other kinds, all 8 levels, normal and elite; boss hit points per hero, move, attack, immunities
- hero modifier cards (12, 13, 11, 13) and every perk; level XP steps

## Gap now closable
- coverage.md says only the first map has a public picture: the mods hold a board picture for all 25 adventures and the adventure and section books (PDF).
  Our floor plans are our own; the printed ones (hexes, walls, doors, traps, obstacles, coins, start spots, foes per party size) can be transcribed.

## Not found
- the extra adventures of 2021 and 2023: in none of the mods searched

## Floor plans, all 25 (read from the board pictures, 27 Dec): what is still different
- 24: foes never go for the ward lamps; printed: the lamps are enemies of every foe, with initiative 99. Ours is easier.
- 16: our last wave ends after two rounds; printed: beat all of it. Ours is easier. Printed bats of the second wave have the rank of the foe that fell; ours are always normal.
- 17: the crossing is one way, as the sentence on the page says ("from A to B"); the page says nothing about attacks across, the two rooms share no side.
- 19, room 1, three heroes: the board shows 1 normal and 2 elite rats, the published table 2 and 1. We follow the board.
