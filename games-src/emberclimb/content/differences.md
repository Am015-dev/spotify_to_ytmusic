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

Left open: the ascension 1 faces of the three act 1 elites were not seen (one of the two unmarked sets shows 15 HP where the other shows 14, ours has 17 at ascension 1); one older act 3 bonfire card loses 2 HP for a Curse (ours 1, as the other faces); act boards, status cards and the deck make-up of the encounter decks were not compared.
