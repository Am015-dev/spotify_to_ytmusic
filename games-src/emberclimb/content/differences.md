# Where our facts come from, and what is left open
- x1 claw pack (source: photo): 8 equal 0-cost claws replace the 2 base claws (reward deck 66). Each gives a red cube, then hits for the red cubes gained this fight; upgraded one more. A list says 9 pieces in the pack; we have the 8 the photo shows.
- x1 die: not found (no rule, no faces). Not in the game.
- 113 tokens: how they split over the kinds was not found (photo sources hold loose, endless stacks). The game keeps only the limits the rule book names.
- The second box (x2: 4 heroes, bosses, one more climb): its printed cards are not known. Not offered; old saved climbs still open.
- Two invented things left play: the story boss of chapter 2 (now the printed Ashen Wraith) and the potion of the poison lesson (now three printed Rogue poison cards). Their data stays for old saves.

## 27 Dec: base box against the printed pieces (photo)
Compared card by card: all player cards of the four heroes (base and upgraded), colourless, curses, 58 relics, 20 boss relics, 29 potions, 20 blessings, events, bosses, elites, encounter and summon foes, the claw pack. `printed-test.js` holds data against `printed-*.json` (written from our data after the comparison).

| our key | ours before | printed |
|---|---|---|
| n-finesse+ | 2 Block, Exhaust | 1 Block, no Exhaust |
| w-soul-cleave+ | words said "Exhaust 2" | 1 or 2 (the engine did that already) |
| s-focus-breath+, s-steel-storm+ | words read as 2 per card | 1 per card and 1 more (engine right) |
| snake-eye, die 5-6 | next card costs 2 / 0 | a Dazed |
| blessing 9 | lose 3 HP, remove 2 | lose 3 gold, remove 2 |
| talking-skull | 3 gold for 1 HP; card for 1 HP | 2 gold for 1 HP; card for 2 HP |
| stranded-caravan, ash-choir, masked-gang | no way out | Leave |
| old-friend | Leave always | no Leave (ours shows one only when nothing can be given) |
| first-encounter gnawer | 7 HP | 8 HP |
| tower-root | 17 HP | 28 HP |
| summoned bone-caller, bile-blob | 10 HP | 12 HP |
| summoned mad-imp | 4 HP | 5 HP (the encounter card stays 4) |

## 27 Dec, second pass: the rest of the base box (photo)

| our key | ours before | printed |
|---|---|---|
| map tokens, light | 3 campfires, 2 merchants, 2 treasures | 3 campfires, 2 merchants, 1 event, 1 fight (treasure only as the printed row of act 1) |
| act 2 board | 7 dark spaces, several links wrong | 8 dark spaces; rows 3 to 6 from the bottom relinked |
| act 3 board | links wrong in rows 4, 5, 6 | relinked |
| act 1 boards | two links too many on the first, one on the second (and one wrong on each) | relinked (content/boards.json) |
| act 3 events from ascension 3 | 2 cards | 3 (the second "fight" card); the box total is 52 |

Same as ours: the act 1 elites at all three levels (the middle set has 17 / 35 / 53 / 70 for the brute, as ours; the set showing 15 is the act 2 whip master), the status and Dazed cards, encounter decks (3 cards per act swapped from ascension 7; the rule book says 2, the cards show 3), summon decks. One summoned orb of act 3 is marked 11, its caller card is marked 7: we add it from 7. An older printing of the act 3 bonfire asks 2 HP for a Curse; the other faces ask 1, as ours.
