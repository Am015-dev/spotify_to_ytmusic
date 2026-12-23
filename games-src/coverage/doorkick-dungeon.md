# doorkick-dungeon: what is in, what is missing (made by scripts/coverage.py)

### The base box (2001, always): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Door cards | 95 | 95 | in | LIST |
| Treasure cards | 73 | 73 | in | LIST |
| Races (3 kinds, 3 each) | 9 | 9 | in | PHOTO |
| Classes (4 kinds, 3 each) | 12 | 12 | in | PHOTO |
| Two-race and two-class cards | 4 | 4 | in | PHOTO |
| Monsters | 37 | 37 | in | PHOTO |
| Monster boosts | 6 | 6 | in | PHOTO |
| Curses | 19 | 19 | in | PHOTO |
| Other door cards | 8 | 8 | in | PHOTO |
| Level cards | 9 | 9 | in | PHOTO |
| Items worn or carried | 38 | 38 | in | PHOTO |
| One-shots | 23 | 23 | in | PHOTO |
| Hireling, treasure pile, level thief | 3 | 3 | in | PHOTO |
| Die | 1 | 1 | in | BOOK |
| Players (from, to) | 3 to 6 | 3 to 6 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Every hero starts at level 1. |  | in | logic-test.js 1 |
| Every hero is dealt 4 door and 4 treasure cards. |  | in | logic-test.js 2 |
| The deck has 95 door and 73 treasure cards (168 in all). |  | in | logic-test.js 3 |
| A new hero has no race (so is Human) and no class. |  | in | logic-test.js 4 |
| Before the first turn heroes may play race, class and item cards. |  | in | logic-test.js 5 |
| Turns pass to the player on the left (next seat). |  | in | logic-test.js 6 |
| The first player is the one who rolled highest. |  | in | logic-test.js 7 |
| Kicking open a door that shows a monster starts a fight with it. |  | in | logic-test.js 8 |
| A curse found by kicking open the door hits the kicker at once. |  | in | logic-test.js 9 |
| Any other door card found by kicking goes to the hand. |  | in | logic-test.js 10 |
| With no monster met you may loot the room: draw a face-down door card into your hand. |  | in | logic-test.js 11 |
| With no monster met you may instead look for trouble: play a monster from your hand and fight it. |  | in | logic-test.js 12 |
| You cannot look for trouble after you have fought a monster this turn. |  | in | logic-test.js 13 |
| You cannot loot the room after you have fought a monster this turn. |  | in | logic-test.js 14 |
| You cannot loot the room AND look for trouble: only one of the two. |  | in | logic-test.js 15 |
| Charity: with more than 5 cards at end of turn, give the extras to the lowest-level player. |  | in | logic-test.js 16 |
| Charity: if you are the lowest level (or tied for lowest) you discard the extras instead. |  | in | logic-test.js 17 |
| Charity: ties for lowest level may be given to any of the tied players. |  | in | logic-test.js 18 |
| Charity stops as soon as you are back down to 5 cards. |  | in | logic-test.js 19 |
| Exactly 5 cards in hand is fine at end of turn: no charity. |  | in | logic-test.js 20 |
| A dead hero cannot receive charity. |  | in | logic-test.js 21 |
| A hero's strength is level plus the bonuses of worn items. |  | in | logic-test.js 22 |
| A monster's strength is its level (Limping Imp = 1, Hairy Hat-Muncher = 12). |  | in | logic-test.js 23 |
| Items only count when worn: an item in the hand adds nothing. |  | in | logic-test.js 24 |
| The hero wins only with strictly MORE strength than the monster. |  | in | logic-test.js 25 |
| A hero with more strength can fight and win. |  | in | logic-test.js 26 |
| A hero who is not stronger cannot fight: the only way out is to run away. |  | in | logic-test.js 27 |
| A Warrior wins ties. |  | in | logic-test.js 28 |
| Winning a fight earns 1 level per monster (Limping Imp = 1 level). |  | in | logic-test.js 29 |
| Big monsters give 2 levels (Horned Inferno). |  | in | logic-test.js 30 |
| Winning draws the monster's treasure count (Limping Imp = 1, Stampeding Skygrif = 4). |  | in | logic-test.js 31 |
| Level and treasure come only when the fight ends, then the monster is discarded. |  | in | logic-test.js 32 |
| A monster enhancer adds to the monster's strength (Furious +5). |  | in | logic-test.js 33 |
| A monster enhancer gives extra treasure if the monster is killed (Furious +1). |  | in | logic-test.js 34 |
| Tiny (-5) may push the strength of a monster below 1. |  | in | logic-test.js 35 |
| Tiny takes away a treasure but never below 1. |  | in | logic-test.js 36 |
| A monster enhancer is played on a monster in a fight, never outside one. |  | in | logic-test.js 37 |
| A one-shot item gives its bonus to the hero side for this fight only (Zappy Dart +5). |  | in | logic-test.js 38 |
| A one-shot item can be played to help the monsters instead (+5 to the monster). |  | in | logic-test.js 39 |
| A used one-shot goes to the treasure discard pile after the fight. |  | in | logic-test.js 40 |
| Several monsters in one fight add their strengths (Uninvited Guest). |  | in | logic-test.js 41 |
| Killing several monsters gives the levels of each. |  | in | logic-test.js 42 |
| When the hero says Fight, every other player in turn order gets a chance to interfere. |  | in | logic-test.js 43 |
| Interfering (a curse, a boost) hands the choice back to the hero, who may then run. |  | in | logic-test.js 44 |
| Worn items cannot be changed during a fight. |  | in | logic-test.js 45 |
| Race and class cards cannot be played during a fight. |  | in | logic-test.js 46 |
| A fight ends with the monster discarded when the hero escapes too (no level, no treasure). |  | in | logic-test.js 47 |
| The monsters' special "vs" bonus applies against the named race (Kissy Leech +6 vs Elf). |  | in | logic-test.js 48 |
| The "vs" bonus applies against a named class (Off-Key Sirens +5 vs Wizard). |  | in | logic-test.js 49 |
| No "vs" bonus applies to a hero of another race. |  | in | logic-test.js 50 |
| Winning at level 9 with a kill reaches level 10 and wins the game. |  | in | logic-test.js 51 |
| Level 10 only comes from killing a monster: monsters run from or sent away give no level. |  | in | logic-test.js 52 |
| A hero who cannot win may ask any other player for help. |  | in | logic-test.js 53 |
| The helper adds their level and items to the hero's strength. |  | in | logic-test.js 54 |
| The helper may refuse. |  | in | logic-test.js 55 |
| Only one player may help. |  | in | logic-test.js 56 |
| A helper that wins with you gets no level (the hero alone levels up). |  | in | logic-test.js 57 |
| An Elf helper goes up a level for each monster killed while helping. |  | in | logic-test.js 58 |
| The helper takes the number of treasures bargained for, the hero the rest. |  | in | logic-test.js 59 |
| The helper cannot be promised more treasure than the monsters give. |  | in | logic-test.js 60 |
| Nobody can help against Menacing Pergola. |  | in | logic-test.js 61 |
| If hero and helper still lose, both must run away, each rolling separately. |  | in | logic-test.js 62 |
| A helper's Mishap applies to the helper only; a helper caught gets it too. |  | in | logic-test.js 63 |
| A roll of 5 or 6 escapes. |  | in | logic-test.js 64 |
| A roll of 4 or less is caught. |  | in | logic-test.js 65 |
| A caught hero suffers the monster's Mishap (Limping Imp: lose a level). |  | in | logic-test.js 66 |
| An escaped hero suffers nothing. |  | in | logic-test.js 67 |
| Mishap that kills (Horned Inferno): the hero dies. |  | in | logic-test.js 68 |
| A level can never drop below 1. |  | in | logic-test.js 69 |
| With two monsters, roll once for EACH monster. |  | in | logic-test.js 70 |
| Escaping one monster but not the other: Mishap only from the one that caught you. |  | in | logic-test.js 71 |
| Elves get +1 to run away. |  | in | logic-test.js 72 |
| Items that help running away add to the roll (Sprint Sneakers +2). |  | in | logic-test.js 73 |
| A monster's own run-away modifier applies (Kamikaze Toads -1; Limping Imp +1). |  | in | logic-test.js 74 |
| A hero who fails the roll but holds a way out may use it (Vanishing Tonic). |  | in | logic-test.js 75 |
| Pop-Up Wall: you and your helper escape automatically. |  | in | logic-test.js 76 |
| No hero can be chased by a monster that "won't pursue" their level (Horned Inferno, level 4 or lower). |  | in | logic-test.js 77 |
| "Won't pursue" does not protect a hero above that level (level 5 vs Inferno rolls). |  | in | logic-test.js 78 |
| A dead hero keeps level, race and class. |  | in | logic-test.js 79 |
| A dead hero loses all items and the whole hand. |  | in | logic-test.js 80 |
| Others loot the body, highest level first, one card each. |  | in | logic-test.js 81 |
| The best level loots first, so it gets the first pick of the body. |  | in | logic-test.js 82 |
| Cards nobody can loot are discarded. |  | in | logic-test.js 83 |
| A dead hero keeps the curses on them and the Mixed Heritage / Double Major cards. |  | in | logic-test.js 84 |
| The new hero appears at the next player's turn, and draws 4 door + 4 treasure at the start of their own. |  | in | logic-test.js 85 |
| Only one headgear may be worn. |  | in | logic-test.js 86 |
| Only one armor may be worn. |  | in | logic-test.js 87 |
| Only one footgear may be worn. |  | in | logic-test.js 88 |
| Two hands: two 1-hand weapons, or one 2-hand weapon; not more. |  | in | logic-test.js 89 |
| A 2-hand weapon uses both hands (cannot be worn with a 1-hand weapon). |  | in | logic-test.js 90 |
| Only one Big item may be carried. |  | in | logic-test.js 91 |
| A Dwarf may carry any number of Big items. |  | in | logic-test.js 92 |
| Items a hero is not allowed to use are carried but give no bonus (Elves-only bow on a Human). |  | in | logic-test.js 93 |
| Class-restricted items need the class (Holy Cheese Grater: Clerics only). |  | in | logic-test.js 94 |
| Sex-restricted items need the sex (Dame's Blade: women only). |  | in | logic-test.js 95 |
| Items worn by an allowed hero give their bonus (women get Dame's Blade +3). |  | in | logic-test.js 96 |
| "Not for" items may not be used by the named class (Leggings: not Warriors). |  | in | logic-test.js 97 |
| Loophole lets a hero use one item they would not be allowed to. |  | in | logic-test.js 98 |
| Selling: 1,000 gold of items buys one level. |  | in | logic-test.js 99 |
| Selling: no change given (1,200 gold still buys only one level). |  | in | logic-test.js 100 |
| Selling: 2,000 gold buys two levels. |  | in | logic-test.js 101 |
| Selling: less than 1,000 gold at once is not allowed. |  | in | logic-test.js 102 |
| Selling: 900 gold is not enough, exactly 1,000 is. |  | in | logic-test.js 103 |
| Selling: you cannot sell to reach level 10. |  | in | logic-test.js 104 |
| Selling cannot push the level past 9. |  | in | logic-test.js 105 |
| Sold cards go to the discard pile. |  | in | logic-test.js 106 |
| Selling is not allowed during a fight. |  | in | logic-test.js 107 |
| Selling is only for the hero whose turn it is. |  | in | logic-test.js 108 |
| A Halfling sells ONE item for double price once per turn. |  | in | logic-test.js 109 |
| The Halfling double price works only once per turn. |  | in | logic-test.js 110 |
| Dwarf hand limit is 6 cards, not 5. |  | in | logic-test.js 111 |
| A Porter adds 1 and holds one extra item, even one the hero could not use, outside hands and the Big limit. |  | in | logic-test.js 112 |
| A Go-Up-A-Level card gives one level. |  | in | logic-test.js 113 |
| A Go-Up-A-Level card cannot take anyone to level 10. |  | in | logic-test.js 114 |
| A Go-Up-A-Level card may be played on another player. |  | in | logic-test.js 115 |
| Levels can never go below 1. |  | in | logic-test.js 116 |
| Level Heist: victim goes down 1, thief goes up 1. |  | in | logic-test.js 117 |
| Reaching level 10 by killing a monster wins the game. |  | in | logic-test.js 118 |
| Heavenly Favor: all Clerics go up a level when it is drawn, even to win. |  | in | logic-test.js 119 |
| Treasure Pile! gives 3 more treasures as soon as you get it. |  | in | logic-test.js 120 |
| Mixed Heritage with a single Halfling: no -1 to run away. |  | in | logic-test.js 121 |
| Mixed Heritage with a single Elf: monsters get no "vs Elf" bonus against you. |  | in | logic-test.js 122 |
| Double Major with a single class: no class drawback (monster "vs Warrior" bonus ignored). |  | in | logic-test.js 123 |
| Level Heist cannot be used by a hero at level 9 (it would not be allowed to reach 10). |  | in | logic-test.js 124 |
| Level Heist cannot target a hero at level 1. |  | in | logic-test.js 125 |
| An Elf helper at level 9 cannot win the game by helping (stays at 9). |  | in | logic-test.js 126 |
| Heavenly Favor kicked from the door: all Clerics go up a level at once. |  | in | logic-test.js 127 |
| Anyone may play a curse on any player, during a fight, as an interference. |  | in | logic-test.js 128 |
| Rotten Luck: lose a level. |  | in | logic-test.js 129 |
| Goose of Gloom: lose 2 levels. |  | in | logic-test.js 130 |
| Sudden Gust with no headgear worn does nothing. |  | in | logic-test.js 131 |
| Rust Storm: lose the armor you wear. |  | in | logic-test.js 132 |
| Sock Goblin: lose the footgear you wear. |  | in | logic-test.js 133 |
| A curse takes only worn items: a carried item is not lost (Sudden Gust). |  | in | logic-test.js 134 |
| Butterfingers: lose the Big item. |  | in | logic-test.js 135 |
| Light-Fingered Gremlin: lose a small item of your choice. |  | in | logic-test.js 136 |
| Utterly Rotten Hex: lose the item that gives the biggest bonus. |  | in | logic-test.js 137 |
| Career Crisis: lose a class card; with none, lose a level. |  | in | logic-test.js 138 |
| Identity Crisis: lose your race and become a Human. |  | in | logic-test.js 139 |
| Career Change: your class becomes the first class card found in the door discards. |  | in | logic-test.js 140 |
| Family Tree Hex: your race becomes the first race card found in the door discards. |  | in | logic-test.js 141 |
| A Change-class/race curse does nothing to a hero with none. |  | in | logic-test.js 142 |
| Gender Swap: your sex changes. |  | in | logic-test.js 143 |
| Hen Hat Hex: -1 to your die rolls while you wear no headgear-losing event. |  | in | logic-test.js 144 |
| Hen Hat Hex ends when the headgear is lost. |  | in | logic-test.js 145 |
| Hen Hat Hex applies to a run-away roll. |  | in | logic-test.js 146 |
| Tax Collector: every player pays an item of equal value or loses all items and a level. |  | in | logic-test.js 147 |
| Grabby Neighbours: the players on each side take a random card from your hand. |  | in | logic-test.js 148 |
| Spiteful Mirror: in the next fight only armor still gives its bonus. |  | in | logic-test.js 149 |
| A curse played on someone is discarded after it takes effect (not kept). |  | in | logic-test.js 150 |
| Ring of Undoing cancels a curse (the victim is asked). |  | in | logic-test.js 151 |
| Lucky Flip-Flops block curses you kick open, but not curses other players play. |  | in | logic-test.js 152 |
| Mishap: Pinch Mites take armor and everything worn below the waist. |  | in | logic-test.js 153 |
| You cannot run away from Pinch Mites. |  | in | logic-test.js 154 |
| Hairy Hat-Muncher takes your headgear if you are caught. |  | in | logic-test.js 155 |
| Kamikaze Toads: lose 2 levels. |  | in | logic-test.js 156 |
| The Endless Goblin Horde: roll 1-2 and you die, otherwise lose that many levels. |  | in | logic-test.js 157 |
| Gnawers: no items or bonuses count against them, level only. |  | in | logic-test.js 158 |
| Gnawers Mishap: your level drops to the lowest at the table. |  | in | logic-test.js 159 |
| Timeshare Pitchman: your level does not count. |  | in | logic-test.js 160 |
| Hovering Sniffer: an item worth 200+ gold bribes it away. |  | in | logic-test.js 161 |
| Garlic Gargle kills a Hovering Sniffer outright. |  | in | logic-test.js 162 |
| Shieldmaiden: a woman fighter just gets 1 treasure and no fight. |  | in | logic-test.js 163 |
| Litigation Lizards never attack a Thief. |  | in | logic-test.js 164 |
| Sleepy Boulderman: you may skip past him (a Halfling may not). |  | in | logic-test.js 165 |
| Bat-Cape Poser: a Cleric can shoo him away and take the treasure, with no level. |  | in | logic-test.js 166 |
| Furious Rooster: an extra level if beaten with fire. |  | in | logic-test.js 167 |
| Barfabunny: extra level if beaten with no help or bonuses. |  | in | logic-test.js 168 |
| Undead monsters (Rattlebones): fleeing costs a level even when you get away. |  | in | logic-test.js 169 |
| Pharaoh: fleeing costs 2 levels (above level 3) even when you get away. |  | in | logic-test.js 170 |
| Forum Troll / Pixie / Skygrif: others take items from you; the Nameless Dread kills all but a Wizard. |  | in | logic-test.js 171 |
| Warrior Berserking: discard up to 3 cards, +1 each in the fight. |  | in | logic-test.js 172 |
| Wizard Flight: after the roll discard up to 3 cards, +1 each to run away. |  | in | logic-test.js 173 |
| Wizard Charm needs the whole hand and at least 3 cards. |  | in | logic-test.js 174 |
| Wizard Charm with 3+ cards: discards the whole hand, takes the monster's treasure but no level. |  | in | logic-test.js 175 |
| Thief Backstab: discard a card to give a player in a fight -2, once per victim per fight. |  | in | logic-test.js 176 |
| Thief Steal: discard a card, roll 4+ to steal a small item, fail and lose a level. |  | in | logic-test.js 177 |
| A failed Thief steal costs a level. |  | in | logic-test.js 178 |
| Thieves cannot steal a Big item. |  | in | logic-test.js 179 |
| Cleric Turning: discard up to 3 cards, +3 each against Undead. |  | in | logic-test.js 180 |
| Turning works only against Undead. |  | in | logic-test.js 181 |
| Cleric Resurrection: instead of kicking, take the top door discard and discard a card from hand. |  | in | logic-test.js 182 |
| A hero may hold only one class (a new class card replaces the old). |  | in | logic-test.js 183 |
| A hero may hold only one race (a new race card replaces the old). |  | in | logic-test.js 184 |
| Mixed Heritage allows two races. |  | in | logic-test.js 185 |
| Double Major allows two classes. |  | in | logic-test.js 186 |
| Mixed Heritage can only be played once you have a race. |  | in | logic-test.js 187 |
| Elf: +1 to run away. |  | in | logic-test.js 188 |
| Class and race cards may be dropped (discarded) at any time on your turn. |  | in | x-test.js a class may be dropped at any time, also in the fight of others |
| Gone Fishing: all monsters leave and the fighter draws 2 treasures. |  | in | logic-test.js 190 |
| Plus-One: the monster brings an identical date and both must be beaten. |  | in | logic-test.js 191 |
| Smoke and Mirrors: swap a monster for another from your hand. |  | in | logic-test.js 192 |
| Hug Juice: all monsters leave, no treasure, but the room may still be looted. |  | in | logic-test.js 193 |
| Parrotify Potion: monster leaves, you take its treasure, no level. |  | in | logic-test.js 194 |
| Not-My-Problem Potion: another player takes over the fight and its rewards. |  | in | logic-test.js 195 |
| Mirror Twin: doubles your strength when fighting alone. |  | in | logic-test.js 196 |
| Wishing Lantern: on your own turn a monster vanishes. |  | in | logic-test.js 197 |
| Rummaging Rod: take any card from the discard piles. |  | in | logic-test.js 198 |
| Uninvited Guest can only be played during a fight, with a monster from your hand. |  | in | logic-test.js 199 |
| Sticky Paste: a hero who gets away must roll again. |  | in | logic-test.js 200 |
| Porter can be played at any time, even in a fight. |  | in | logic-test.js 201 |
| Charity to tied lowest players is split as evenly as possible: the next card goes to whoever has had fewer. |  | in | logic-test.js 202 |
| Halfling: no minus to run; after a failed first roll discard a card and roll once more |  | in | rules-test.js halfling has no minus to run and may roll twice |
| The hero who runs chooses the order of the monsters |  | in | rules-test.js you choose which monster to run from first |
| A helper may be paid with items you carry, not only with treasures |  | in | rules-test.js a helper can be paid with an item |
| You and the helper agree who picks treasure first |  | in | x-test.js the fighter may bargain to pick first; a computer wants one treasure more when it picks last |
| Treasure is drawn face up when somebody helped, face down when you won alone |  | in | rules-test.js the helper picks the promised treasure |
| Items may be traded at any time outside a fight, not only on your own turn |  | in | x-test.js Trade: also on somebody else’s turn |
| Cards that pay for a power may come from the table too, not only from the hand |  | in | rules-test.js powers may be paid with a card from the table |
| A forced helper may leave when the fight is for the win; nobody can be forced to help you win |  | in | rules-test.js kneepads bind only higher levels, never for the win |
| A treasure may be put on the table as soon as you get it, also by the helper |  | in | x-test.js the helper may put a won treasure on the table at once |
| The body: a hireling and a cheat card lie apart from the item they hold and can be looted one by one |  | in | rules-test.js a cheat card is looted apart from its item |
| A monster boost also counts for its double, whatever the order they are played in |  | in | rules-test.js plus-one doubles the monster |
| Undead from the hand may join a fight with undead without a guest card |  | in | rules-test.js undead from the hand join undead without a guest card |
| Cleric: treasure won with a helper may come from the top of the discards, one card paid for each |  | in | rules-test.js cleric takes won treasure from the discards |
| A hireling may be sent away to escape a lost fight; the item it holds goes too |  | in | rules-test.js porter takes the fall and his item goes with him |
| A hireling that is killed leaves its item with you |  | in | rules-test.js firing a porter leaves his item with you |
| The sousaphone: +3 to run and a treasure for getting away |  | in | rules-test.js sousaphone: +3 to run, a treasure when you get away |
| The ring that cancels a curse also takes off one that already sits on you, at any time |  | in | x-test.js the ring takes off a curse that already sits on you, at any time |

### Orcs at the Door (2002, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 15 | 15 | in | LIST |
| Orc cards | 4 | 4 | in | PHOTO |
| Monsters | 27 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts and moods | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 11 | 2 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other door cards | 3 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items | 23 | 2 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Item boosters | 1 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| One-shots | 8 | 1 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other treasures | 2 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Blank cards (2 doors, 2 treasures) | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Races are Human, Elf, Dwarf, Halfling | adds: Orc: when a curse hits, lose a level instead (not at level 1) | in | x-test.js |
| One level for each monster | adds: Orc: beat a monster alone by more than 10 and go up one more | in | x-test.js |
| No boosters for items | adds: An item booster is played on one item in play that gives a bonus, stays there for good, and is lost, stolen or looted with it | in | x-test.js a booster goes on one item in play, never without one, and leaves with it; a booster cannot be moved, sold, stolen or thrown away apart from its item; a stolen item brings its booster along; a booster is looted with its item |
| Curses are over at once or last one fight | adds: Lasting curses: no footgear, no two-handed items, a cursed item, fear of the undead, no treasure | in | x-test.js Tiny Boot Trouble: footgear does nothing, for good; Tiny Fingers: things for two hands do nothing, for good; Honest Appraisal: the best item does nothing, until it is gone; Afraid of the Dark: -3 against undead, in every fight; Season of Giving: no treasure for the next won fight, then it is over |
| A removed card goes to the discards | exception: One card takes any card in play out of the game for good | in | x-test.js Struck Off the List: a rival’s item leaves the game for good |
| A mood goes on any monster | combination: Sleepy, furious and friendly shut each other out in one fight | in | x-test.js sleepy, furious and friendly shut each other out |

### Songs and Small Folk (2003, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 16 | 16 | in | LIST |
| Gnome and Bard cards | 10 | 10 | in | PHOTO |
| Monsters | 27 | 2 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 8 | 1 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other door cards | 1 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items | 17 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Item boosters | 3 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| One-shots | 12 | 3 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other treasures | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Monsters are fought | adds: Gnome: alone in a fight, play one monster from the hand as an illusion and add its level | in | x-test.js |
| Items give what is printed | adds: Gnome: +1 for each lasting item whose name starts with G or N | in | x-test.js |
| Monsters look at your race | exception: They take a Gnome for a Halfling; noses never catch one | in | x-test.js |
| A helper may refuse | exception: Bard: discard a card, both roll, the higher roll makes a rival help for nothing; again with another rival; never for the win | in | x-test.js |
| You draw the treasure of the monster | adds: Bard: win on your own turn, draw one more, throw one back | in | x-test.js |
| No boosters for items | adds: An item booster is played on one item in play that gives a bonus, stays there for good, and is lost, stolen or looted with it | in | x-test.js a booster goes on one item in play, never without one, and leaves with it; a booster cannot be moved, sold, stolen or thrown away apart from its item; a stolen item brings its booster along; a booster is looted with its item |
| Two heads, two boots | combination: Some gear goes over other gear and is lost together with it | in | x-test.js gear over other gear: a hat over a hat, lost together |

### Saddle Up (2006, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 18 | 18 | in | LIST |
| Steeds | 9 | 2 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Hirelings | 14 | 1 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monsters | 27 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 8 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items | 12 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Boosters for items, steeds and hirelings | 8 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| One-shots | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other treasures | 2 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No hirelings in the turn order of the base box beyond one porter | replaces: A hireling is played at any time, also in a fight; one at a time | in | x-test.js |
| Losing a fight means rolling the die | adds: Send the hireling away instead: you escape every monster, even an inescapable one; you decide about your helper | in | x-test.js |
| Items belong to the hero | adds: Some hirelings carry and use one item that is legal for their own race or class; its bonus and powers count for you | in | x-test.js a hireling holds one item of its own race or class, outside your limits; every other hireling holds nothing |
| Items belong to the hero | adds: The item goes when the hireling is sacrificed or taken by a curse or a mishap; you keep it when the hireling is killed | in | rules-test.js porter takes the fall, firing a porter |
| A monster looks at your race and class | adds: It also sees the race, class and sex of your hireling: hates and fears count, unless you send it away | in | x-test.js a monster also sees race, class and sex of the hireling; send the hireling away and the monster forgets; the mishap ignores the race of the hireling |
| A mishap hits what you have | exception: It touches a hireling only when it says so | in | x-test.js |
| A cheat card makes one item legal | adds: It may also give you a second hireling, or let one carry a forbidden item (never the budget one) | in | x-test.js a loophole allows a second hireling, and he stays when the first one goes; a loophole lets a hireling hold a forbidden item, but never the budget one |
| Items can be traded | exception: A hireling cannot be traded or stolen unless it has a price | in | x-test.js |
| No steeds | adds: A steed is an item from the door deck; one at a time | in | x-test.js |
| One Big item | exception: A steed is Big but does not count for that limit; a thief cannot take it | in | x-test.js |
| One steed | exception: A cheat card allows a second one | in | x-test.js a loophole allows a second steed |
| Run bonuses of race and items add up | replaces: A run number on the steed replaces them all; curses and mishaps still count | in | x-test.js |
| You roll with what you wear | adds: A steed with a minus may be left behind before the roll | in | x-test.js |
| A door card that is no monster goes to the hand | adds: A steed behind the door may be fought at twice its bonus: 1 level, 1 treasure, mishap 1 level; boosts work on it | in | x-test.js |
| Item boosters go on any item | adds: Steed boosters stay on one steed and leave with it; item boosters never go on them | in | x-test.js steed boosters need a steed, stay on it and leave with it; item boosters never go on it |
| No boosters for items | adds: An item booster is played on one item in play that gives a bonus, stays there for good, and is lost, stolen or looted with it | in | x-test.js a booster goes on one item in play, never without one, and leaves with it; a booster cannot be moved, sold, stolen or thrown away apart from its item; a stolen item brings its booster along; a booster is looted with its item |

### Wild Things (2007, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 13 | 13 | in | LIST |
| Ranger cards | 6 | 6 | in | PHOTO |
| Steeds | 2 | 2 | in | PHOTO |
| Hirelings | 2 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monsters | 27 | 1 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 9 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items | 25 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Boosters for items and steeds | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| One-shots | 9 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Other treasures | 3 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| A monster is fought or fled from | adds: Ranger: tame it instead; discard as many cards as it has treasures, and your old steed; no level, no treasure; it is your steed with that number as bonus | in | x-test.js |
| No hirelings in the turn order of the base box beyond one porter | replaces: A hireling is played at any time, also in a fight; one at a time | in | x-test.js |
| Losing a fight means rolling the die | adds: Send the hireling away instead: you escape every monster, even an inescapable one; you decide about your helper | in | x-test.js |
| Items belong to the hero | adds: Some hirelings carry and use one item that is legal for their own race or class; its bonus and powers count for you | in | x-test.js a hireling holds one item of its own race or class, outside your limits; every other hireling holds nothing |
| Items belong to the hero | adds: The item goes when the hireling is sacrificed or taken by a curse or a mishap; you keep it when the hireling is killed | in | rules-test.js porter takes the fall, firing a porter |
| A monster looks at your race and class | adds: It also sees the race, class and sex of your hireling: hates and fears count, unless you send it away | in | x-test.js a monster also sees race, class and sex of the hireling; send the hireling away and the monster forgets; the mishap ignores the race of the hireling |
| A mishap hits what you have | exception: It touches a hireling only when it says so | in | x-test.js |
| A cheat card makes one item legal | adds: It may also give you a second hireling, or let one carry a forbidden item (never the budget one) | in | x-test.js a loophole allows a second hireling, and he stays when the first one goes; a loophole lets a hireling hold a forbidden item, but never the budget one |
| Items can be traded | exception: A hireling cannot be traded or stolen unless it has a price | in | x-test.js |
| No steeds | adds: A steed is an item from the door deck; one at a time | in | x-test.js |
| One Big item | exception: A steed is Big but does not count for that limit; a thief cannot take it | in | x-test.js |
| One steed | exception: A cheat card allows a second one | in | x-test.js a loophole allows a second steed |
| Run bonuses of race and items add up | replaces: A run number on the steed replaces them all; curses and mishaps still count | in | x-test.js |
| You roll with what you wear | adds: A steed with a minus may be left behind before the roll | in | x-test.js |
| A door card that is no monster goes to the hand | adds: A steed behind the door may be fought at twice its bonus: 1 level, 1 treasure, mishap 1 level; boosts work on it | in | x-test.js |
| Item boosters go on any item | adds: Steed boosters stay on one steed and leave with it; item boosters never go on them | in | x-test.js steed boosters need a steed, stay on it and leave with it; item boosters never go on it |
| Two hands | exception: A three-handed weapon, extra hands and a lost hand | in | x-test.js a third hand for a three-handed wheel; a hurt hand is one less |
| No boosters for items | adds: An item booster is played on one item in play that gives a bonus, stays there for good, and is lost, stolen or looted with it | in | x-test.js a booster goes on one item in play, never without one, and leaves with it; a booster cannot be moved, sold, stolen or thrown away apart from its item; a stolen item brings its booster along; a booster is looted with its item |

### Beyond Level Ten (2007, off by default): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Epic powers: Human, 4 classes, 3 races of the base box | 8 | 8 | in | LIST |
| Epic powers: Orc, Gnome, Bard, Ranger | 4 | 4 | in | LIST |
| Epic steed | 1 | 1 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Level 10 wins | replaces: Play to level 20; level 10 needs no kill, levels 19 and 20 do | in | x-test.js epic: play to 20; level 10 needs no kill, 19 and 20 do; epic: Heavenly Favor is no kill |
| Open one door | replaces: At level 10 and more turn over two cards: curses first, then other cards, then the monsters and boosts together | in | x-test.js epic: two doors, the curse first, then the fight; epic: below level 10 one door; epic: a boost without a monster goes to the hand; epic: a class behind the door may be played before the fight |
| Two monsters mean a guest card | replaces: Both doors a monster: fight both at once. A monster and a boost: the boost counts | in | x-test.js epic: two monsters are fought together; epic: a monster and a boost: the boost counts |
| No powers for Humans | adds: Human: keep a monster of level 5 or less as a pet; use it once, for its level or as a guest monster | in | x-test.js epic Human: a monster of level 5 or less becomes a pet, used once; epic Human: the pet as a guest in the fight of others; no pet over level 5 |
| Cleric | adds: Any time: two cards from hand or table for the top treasure, unseen | in | x-test.js epic Cleric: two cards from hand or table for the top treasure |
| Thief | adds: Once a turn: one card for a random card from a rival, no roll | in | x-test.js epic Thief: a random card from a rival for one card, once a turn |
| Warrior | replaces: Two-handed items need one hand; two Big items | in | x-test.js epic Warrior: one hand for two-handed things, two Big items |
| Wizard | adds: Discard a card and run from a curse, again and again | in | x-test.js epic Wizard: a card buys a roll to run from a curse, again and again |
| Elf | adds: Two arrows of -2 each into a fight of others | in | x-test.js epic Elf: two arrows of -2 a turn into a fight of others |
| Dwarf | replaces: No hand limit | in | x-test.js epic Dwarf: no hand limit |
| Halfling | replaces: Two items at double price each turn | in | x-test.js epic Halfling: two items for double |
| Orc | adds: Eat a level 1 monster: it counts as a kill | in | x-test.js epic Orc: a monster of level 1 is eaten, and that can win; epic Orc: also when looking for trouble; then no loot |
| Gnome | adds: Two unseen treasures for every escape | in | x-test.js epic Gnome: two treasures for an escape |
| Bard | replaces: Draw two more treasures, throw two back | in | x-test.js epic Bard: two more treasures, two thrown back |
| Ranger | adds: Tame any monster that is discarded for the whole hand (3 or more) | in | x-test.js epic Ranger: a thrown-away monster for the whole hand |
| Below level 10 again | exception: All epic powers are gone | in | x-test.js epic: below level 10 all of it is gone, the pet too |
| Steed | adds: An epic steed carries one more Big item | in | x-test.js epic steed: one more Big item, gone below level 10 |

### Shifting Cellars (2008, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dungeons | 20 | 4 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Portals (8 kinds, 2 each) | 16 | 2 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 36 | 36 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| No room rules | adds: A deck of dungeon cards; one lies open from the start and counts for everybody | in | x-test.js |
| A door card goes to the hand | replaces: A portal behind the door acts at once, then another door is opened | in | x-test.js |
| A door card goes to the hand | adds: A portal drawn unseen may be kept and played on your own turn, outside a fight, once a turn; then draw a new door card unseen | in | x-test.js |
| One rule for all | adds: Several dungeons can lie open at once and all count; when two contradict, the newer one wins | in | x-test.js several dungeons at once: all rules count; two dungeons say different things: the newer one wins; the mirror door opens a second dungeon beside the old one |
| Discards buy powers | adds: On your turn discard four cards for a new dungeon; you may throw an old one away, but need not | in | x-test.js four cards of your choice for a dungeon; an old one may go, but need not; four cards: the old dungeon thrown away |
| The winning level is 10 | exception: One dungeon moves it to 11; when it goes, a hero on 10 wins | in | x-test.js the Luggage Room moves the last level to 11; when it goes, a hero on 10 wins |
| Levels come from everywhere | exception: Levels for entering or leaving a dungeon never give the last one | in | x-test.js |
| What was legal stays legal | exception: Between two dungeons there is no moment without one | in | x-test.js no moment between two dungeons: what both allow stays |
| Everybody is in the same place | exception: One portal lets the others follow only at their own turn: until then no help and no trade between the two places | in | more-test.js e: the Red Door takes only the one who opens it; each lives by the rules of the place they are in; no help between the two places; no trade between the two places; the others follow at the start of their own turn; a second Red Door: those behind catch up by one place |
| Base box only | combination: Eight portals, one of each kind; with any other set all sixteen | in | x-test.js 16 portals with another set, 8 with the base box alone, 20 dungeons |
| Epic rules | combination: One dungeon switches the epic powers on for every level | in | x-test.js epic: one dungeon gives everybody the epic powers, only with the epic rules |

### Stacked Decks (2014, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 18 | 18 | in | LIST |
| Cards for three or more races or classes | 8 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Guest cards for several monsters | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Early epic cards | 3 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monsters | 11 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 20 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Boosts of boosts | 6 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 2 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Item boosters | 11 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Stronger cheat cards | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items, one-shots and other treasures | 21 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two races or two classes at most | replaces: Three with one card, any number with another; one such card at a time; it may be swapped for a better one | in | more-test.js f: three races with the new card, the fourth pushes the oldest out; any number of races, any number of classes; one such card at a time, swapped for a better one; the curse takes the card, another from the hand saves the races |
| The two-race card needs a race | adds: All its limits count for the new cards: a race (class) first, gone with the last one, one at a time | in | more-test.js f: these cards need a race or class first; the last race takes the card with it |
| A boost goes on a monster | adds: A new kind goes only on a boosted monster and makes the boost stronger | in | more-test.js f: a boost of a boost needs a boost; it makes a weaker monster weaker, no extra treasure; when the boosts go, the boost of the boost goes too |
| One guest monster | adds: Some guest cards bring several monsters | in | more-test.js f: guests: up to 2, one at a time; guests: up to 3, or enough earlier |
| A cheat card goes on one item | adds: Stronger cheat cards; everything said about cheating counts for them too | in | more-test.js f: the bold cheat; the late cheat works in the middle of a fight; cheats allow a second steed and a second hireling; the fine print takes every cheat |
| Epic powers start at level 10 | exception: One card gives them to a hero of any level | in | more-test.js f: epic powers early, without the long game: one door, level 10 wins; with the long game still one door below level 10 |
| How many doors to mix in | combination: A third with the base box alone, half with one or more expansions; two thirds or all only with a second base box, which we do not have | in | more-test.js f: a third of the doors alone, half with another set, all treasures; anew each game |
| No boosters for items | adds: An item booster is played on one item in play that gives a bonus, stays there for good, and is lost, stolen or looted with it | in | more-test.js f: a booster for any item with a bonus, not for steeds or boosters; the booster is lost and sold with its item |

### Hooves and Scales (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 6 | 6 | in | LIST |
| Centaur and Scalefolk cards | 14 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Titles for races and classes | 9 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Curses | 14 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Steeds | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Hirelings | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monsters | 23 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Boosters for steeds | 4 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 6 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items, one-shots and other treasures | 23 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Races | adds: Two new races, seven cards each: one may ride any number of steeds, one with scales (what the scales do is ours) | in | more-test.js g: a Centaur rides every steed, no cheat card; anybody else has one steed; no Centaur any more: the best steed stays; scales give +2 with no armor on; Scalefolk leave an item behind |
| A race or class card stands alone | adds: Boosters for races and classes; never two with the same name | in | more-test.js g: titles add up, never two with the same name, not even on two classes; a title needs its race or class and leaves with it |
| A small mix | combination: Take out some of the new race cards when few sets are in (the book gives no number; ours: 3, 5 or 7 of each) | in | more-test.js g: a small mix: 3 of each new race alone, 5 with one or two sets, 7 with three |
| Items belong to the hero | adds: Some hirelings carry and use one item that is legal for their own race or class; its bonus and powers count for you | in | more-test.js g: a hireling holds an item its own race may use, it counts for you |
| Items belong to the hero | adds: The item goes when the hireling is sacrificed or taken by a curse or a mishap; you keep it when the hireling is killed | in | more-test.js g: he takes the fall or a curse takes him: the item goes too; he is killed: you keep the item |
| A monster looks at your race and class | adds: It also sees the race, class and sex of your hireling: hates and fears count, unless you send it away | in | more-test.js g: hates see the race of your hireling, until you send him away; fears see him too, the mishap does not |
| One steed each | adds: Boosters for steeds go on steeds only, boosters for items never | in | more-test.js g: things for steeds go on steeds only, item boosters never |
| A door card goes to the hand | adds: A steed behind the door may be fought: level twice its bonus, one level, one treasure, mishap a level | in | x-test.js; extras-check-test.js games |

### Deeper Cellars (2016, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dungeons | 20 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Portals (8 kinds, 2 each) | 16 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 36 | 36 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Sixteen portals | combination: With both cellar boxes: 32 portals and 40 dungeons; base box alone: one of each kind | in | more-test.js h: both cellars: 40 dungeons, 32 portals, with the base box alone 16; 16 portals and 20 dungeons; alone one of each kind |
| One dungeon needs the epic rules | replaces: A later printing swaps it for a tavern: everybody draws a treasure | in | more-test.js h: the epic dungeon only in the long game, else the taproom; the taproom gives everybody a treasure |
| No room rules | adds: The box is a full cellar of its own: the game starts in one of its dungeons | in | more-test.js h: alone it starts in one of its own dungeons |
| One rule for all | adds: Several dungeons can be open; when two contradict each other, the newest counts | in | more-test.js h: contradiction: the newest price counts; the double door opens two |
| A door card goes to the hand | adds: Portals and the exit for four cards work as in the first cellar box | in | x-test.js four cards of your choice for a dungeon; extras-check-test.js games |

### Tooth and Fossil (2018, on by default): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Copies of cards from the base box and earlier sets | 22 | 22 | in | LIST |
| Curses | 7 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Steeds | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Hirelings | 5 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monster boosts | 6 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Monsters | 26 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Boosters for steeds and items | 2 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Level cards | 6 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| Items, one-shots and other treasures | 33 | 0 | ours: the set has this many; the others are cards of our own design. We follow the rules of the set and its mix of kinds, but do not copy the published cards one by one | PHOTO |
| All cards of the set | 112 | 112 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Hirelings are never items | exception: One of them has a price: he is an item and may be traded and sold; the others may not | in | more-test.js i: one hireling is an item: he may be given away; he may be swapped for a thing, the other says yes; he may be sold; no other hireling can be traded or sold |
| Steed boosters go on steeds only | exception: One booster goes on steeds only, the other on a steed or on an item; neither moves once played | in | more-test.js i: one booster for steeds only, one for a steed or an item; it stays: lost with the steed, never moved |
| A door card goes to the hand | adds: A steed behind the door may be fought: level twice its bonus, one level, one treasure; monster boosts count | in | more-test.js i: a steed behind the door as a monster: twice its bonus, boosts count |
| Races and classes of the base box | adds: The box holds one card of every race and class of the earlier sets, with their rules | in | more-test.js i: 67 doors and 45 treasures with the published kinds; i alone: a Centaur and a Scalefolk card with their rules |

### Out of Time (2022, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| All cards | 112 | 0 | not public: not even the card names are listed | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Rules of the other sets | adds: The rule sheet holds no new rule; what the cards do is not public | not public: rule sheet read: no rules in it |  |
