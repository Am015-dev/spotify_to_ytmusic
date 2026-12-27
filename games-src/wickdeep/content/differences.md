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

## Not found
- the extra adventures of 2021 and 2023: each was a paid file for the backers of a fundraiser. In none of 13 workshop mods (PDFs listed, all object names searched), none of 22 workshop searches
  in ten languages, not in the publisher's shop, not in a data set of adventures. The forum database shows only title, year and "uses a map already in the book".

## Floor plans, second check (27 Dec, against the printed adventure book and its second book, both PDF)
- Our plans of all 25 were laid over the printed pages (second-book parts of 4, 8, 15 and 18 compared by eye): spaces, doors, obstacles, traps, rubble, coins, chests, things to break, starting spaces and marks fall on the printed ones. No difference.
- Foes: 2, 7, 14, 19 and 22 read badge by badge (75 of 75 equal for 2, 3 and 4 heroes). The colours of the badges of all 25 read by a script: 260 of 260 equal.
- Goals of 10, 13, 14 and 16 (every foe), the three waves of 16 and the 8 fans of 23 are as printed. A sinking floor in 16, once told in a forum, is not in the printed book: row taken out of coverage.json.

## Floor plans, all 25 (read from the board pictures, 27 Dec): what is still different
- 24, 16: closed 27 Dec. Foes go for the ward lamps (they count as initiative 99); all of the last wave must be beaten; the bats have the rank of the foe that fell; an elite hush comes only where somebody died of a burst.
- 17: the crossing is one way, as the sentence on the page says ("from A to B"); the page says nothing about attacks across, the two rooms share no side.
- 19, room 1, three heroes: the board shows 1 normal and 2 elite rats, the published table 2 and 1. We follow the board.
