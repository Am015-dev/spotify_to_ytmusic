# Doorkick Dungeon: rules notes

A browser version of the rules of the original game (original publisher, 2001). It uses the current 168-card base deck and rules sheet v1.71. Every name, card text and picture is original, for copyright reasons. The numbers and effects follow the real cards.

## Sources
- **Card data:** `cards-base.json` has every base card, with its source. It was built from a hand-corrected transcription of the scanned card sheets plus the official card list. All monster and item numbers were cross-checked against an independent dataset of the Russian printing.
- **Rules:** `rules.md` is rules sheet v1.71 plus about 150 official FAQ rulings.
- **Card inventory:** `inventory.md` covers the base game and each numbered expansion.
- **Blocked sites:** the publisher's sites, the fan wiki and the board-game catalogue site were blocked by the network proxy, so everything came from GitHub-hosted copies.
- **Tags:** **[R]** is the rules sheet, **[F]** the FAQ, **[C]** a card's own text, **[H]** my interpretation where the physical game relies on table talk.

## The deck in this game
- **168 cards:** 95 door and 73 treasure, 147 different cards (the current printing: 3 Uninvited Guests, 1 Wishing Lantern; older printings had 2 and 2).
- **Checked against the data:** `cards.js` gives each card a `ref` to its real card in `cards-base.json`.
  - A script compares every copy count, monster level, treasure count, levels gained, "won't pursue" level, run-away modifier and Undead tag with the data.
  - It does the same for every item's bonus, gold, slot, hands and Big flag, and every one-shot's bonus and gold.
  - **Result: 0 differences.**
- **Card types:**
  - 37 monsters
  - 6 monster boosts
  - 19 curses
  - 3 races and 4 classes, 3 copies each
  - Mixed Heritage ×2 and Double Major ×2 (the two-race and two-class cards)
  - 2 Uninvited Guests (wandering monsters)
  - Loophole (the rule-bending card), Heavenly Favor, Mind If I Borrow That?, Smoke and Mirrors and Gone Fishing
  - 9 go-up-a-level cards, Porter (the hireling), Treasure Pile!, Level Heist
  - 38 items and 24 one-shots
- **Race and class names:** the races and classes keep their generic fantasy names (Elf, Dwarf, Halfling, Warrior, Wizard, Thief, Cleric). Every other card has an original name.

## Rules implemented [R]
- **Setup:** each hero starts at level 1 as a Human with no class, and is dealt 4 door and 4 treasure cards. Everyone may play races, classes and items before the first turn. The high roller starts.
- **Turn:**
  1. **Get ready:** play cards, equip, sell.
  2. **Kick open the door:**
     - a monster means a fight;
     - a curse hits you at once;
     - anything else goes to your hand.
  3. **If you didn't fight:** look for trouble with a monster from your hand, or loot the room with a face-down door card.
  4. **Tidy up**, then **charity**: extras above 5 cards (6 for a Dwarf) go to the lowest level, or are discarded if you are the lowest.
- **Combat:**
  - Your strength is level + worn items + one-shots + abilities; a helper adds theirs. Ties go to the monster unless a Warrior is fighting.
  - Several monsters are fought together.
  - Rewards only arrive when the fight ends. Removing the last monster ends the fight at once (the July 2018 ruling).
  - One helper, who is bribed with a promised number of treasures. The helper takes the promised cards first [H1]. The helper gains no level, except an Elf, who gains one per monster killed (never the winning level [H5]).
- **Running away:** roll a d6 for each monster; 5+ gets away.
  - Elf +1, item and monster modifiers apply. A Halfling may discard a card and roll once more after a failed first roll; a Wizard casts Flight after the roll (current printing).
  - Wizard flight gives +1 per discarded card, up to 3.
  - A monster that "won't pursue" level X or below lets such heroes walk away. Mishap applies monster by monster.
  - Removing one monster and fleeing the rest gives no reward.
- **Death:** you keep your level, races, classes, the two-race/two-class cards and curses. The other players loot one card each, highest level first (ties roll). You come back at the next player's turn and draw 4 + 4 cards at the start of your own.
- **Items:**
  - 1 headgear, 1 armor, 1 footgear, and two hands of weapons.
  - One Big item (any number for a Dwarf; a Porter holds one more item of any kind, see below).
  - Race, class and sex restrictions apply. Items you can't use are carried with no bonus.
  - You can't change what you wear in a fight.
- **Selling:** on your own turn, outside a fight, sell items worth 1,000 gold or more in one go for one level per 1,000. No change is given.
  - A Halfling doubles one item's price once a turn.
  - You can't sell to reach level 10.
- **Winning:** level 10, but only from killing a monster. Heavenly Favor (the divine-intervention card) is the one card that may also give it to Clerics. Go-up-a-level cards and selling stop at 9.
- **The two-race and two-class cards with one card:** you get the perks and none of the drawbacks. For example, monsters get no bonus against a single race with Mixed Heritage.

## Every card effect is implemented
Monsters' special texts are all live. Some examples:
- **Grave Gnawers:** you fight with your level only; Berserk doesn't help.
- **Timeshare Pitchman:** bonuses only.
- **Pinch Mites** and **Hovering Sniffer:** you can't escape them. The Sniffer can be bribed with an item worth 200 or more, and Garlic Gargle kills it.
- **Shieldmaiden:** a woman just gets 1 treasure.
- **Litigation Lizards:** they skip a Thief, who may swap 2 treasures.
- **Pharaoh** and **Grave Twins:** fleeing costs 2 levels above level 3. **Rattlebones:** 1 level.
- **Snappy Hound:** throw a pole to get away.
- **Sleepy Boulderman:** walk past it, unless you're a Halfling.
- **Bat-Cape Poser:** a Cleric shoos him off.
- **Furious Rooster:** +1 level if beaten with fire.
- **Barfabunny:** +1 level if beaten with no help or bonuses.
- **Ficus:** an Elf gets an extra treasure.
- **Slobber Fiend:** discard an item first.
- **Tentaclopolis:** chases Elves of any level.
- **Plus-One:** an identical date with the same boosts, −1 to run away.

The Mishap includes:
- the Horde's roll;
- losing classes (or 3 levels) and losing all Big items;
- dropping to the lowest level at the table;
- 1,000 gold of items;
- others taking items or cards (Skygrif, Pixie, Forum Troll, Litigation Lizards);
- the Turbo Slugs roll;
- the Nameless Dread sparing Wizards.

All 19 curses work:
- the class and race swaps from the discard pile;
- the gender swap (−5 in the next fight);
- Hen Hat Hex (−1 to die rolls until the headgear goes);
- Tax Collector;
- Grabby Neighbours;
- Spiteful Mirror (no weapon bonuses next fight);
- losing the best item, and the rest.

Treasures:
- Mirror Twin doubles your strength; a second one triples it.
- Sticky Paste forces another roll after an escape.
- Pop-Up Wall, Vanishing Tonic, Weighted Die and Snack on a Stick are ways to get away.
- Wishing Lantern works on your own turn, even after being caught.
- Parrotify Potion removes a monster; you keep its treasure but get no level.
- Not-My-Problem Potion hands the fight to someone else; you may still loot afterwards.
- Ring of Undoing cancels a curse.
- Rummaging Rod lets you take any discarded card.
- Treasure Pile! draws 3 more treasures when you get it, and Heavenly Favor fires however it is drawn.

## Interpretations [H]
- **[H1]** The helper takes the promised number of treasures first, from the top of the draw. At the table you would agree who picks.
- **[H2] Out-of-turn plays:**
  - Anyone may play curses, go-up-a-level cards, Level Heist and the Porter:
    - during any fight;
    - in a short window at the start of each turn, before the door is kicked;
    - on their own turn.
  - The table rule is "any time". A browser game needs fixed moments.
- **[H3] The "reasonable time" rule:** when the fighter says Fight, every other player in turn order gets one chance to play something. Any play hands the choice back to the fighter.
- **[H4] Automatic choices:**
  - *Timeshare Pitchman*: "lose 1,000 gold of items" loses the least useful items automatically.
  - *Tax Collector*: the other players' payments are chosen automatically.
  - Several monsters are run from in the order they appeared.
  - Everything else the rules leave to a player is asked of a human: which item to lose, what to loot, whether to use Ring of Undoing, Sticky Paste or an escape card, whether to throw a pole to the Snappy Hound, and so on.
- **[H5]** An Elf's helper level can't be the winning level. The rules sheet is silent and the FAQ has no ruling, so this is a house-rule choice.
- **[H6]** Only the fighter's own escape rolls and theft rolls use the Weighted Die and Hen Hat Hex's −1.
- **[H7]** A cap of 600 turns ends a stuck game on the highest level. It has never triggered in tests.

## Base box, 22 Dec: checked again against the current printing
We counted every base card and read the current rule book. Changed: Halfling, Wizard (Flight), Cleric (also for treasure won with a helper), Porter, Charming Kneepads (only higher levels, never for the win), Soothing Sousaphone, Snack on a Stick, Spiteful Mirror (only armor counts), Hug Juice (you may loot), strength of a monster may fall below 1, powers may be paid from the table, a helper can be paid with an item and picks the promised treasure, you choose which monster to run from first, a cheat card is looted on its own. Full table: `coverage.json` (made by `node coverage-make.js`).

## Trading
- **[official]** Items on the table may be swapped with another hero or given away, never cards from the hand, never during a fight. The other hero may refuse; a gift needs no answer. The new item goes to the table and is worn at once if it fits.
- Ours: you trade on your own turn (the rule says any time outside a fight), one item for one item. A steed and what is strapped to it stay with their rider. Computer heroes answer offers but do not make any: they take a swap that makes them better off, and from a hero at level 8 or more only one that helps them more than you.

## Not included
- The optional "Listen at the door" and shared-victory rules.
- Online play. It needs private hands per player, so it's left for a later version. Friends on one device use a pass-the-device screen that hides hands.

## Expansions
Five switches in Quick game (`cards-x.js` and `cards-y.js`), any combination. All off = the 168-card game, unchanged: 600 seeded games gave the same length and the same winners' shares before and after.

| Switch | Brings | New cards | Copies of base cards | Total |
|---|---|---|---|---|
| A Orcs at the Door | Orc; monsters, curses, items | 97 | 15 | 112 |
| B Songs and Small Folk | Gnome, Bard | 96 | 16 | 112 |
| C Saddle Up | 9 steeds, 13 hirelings, steed gear | 94 | 18 | 112 |
| D Wild Things | Ranger, 5 steeds, 2 hirelings | 99 | 13 | 112 |
| E Shifting Cellars | 20 dungeons, 16 portals | 16 portals (8 kinds) + 20 dungeons | 0 | 36 |

### Complete sets: published / ours / missing (22 Dec)
The owner has the real game and said cards were missing. He was right: about half of each set was. Now nothing is missing by number.

| Set | Published: doors + treasures | Ours before | Ours now | Missing by number |
|---|---|---|---|---|
| A | 66 + 46 = 112 | 52 | 66 + 46 = 112 | 0 |
| B | 66 + 46 = 112 | 59 (60 with A) | 66 + 46 = 112 | 0 |
| C | 78 + 34 = 112 | 59 (62 with A and B) | 78 + 34 = 112 | 0 |
| D | 60 + 52 = 112 | 54 (56 with A and B) | 60 + 52 = 112 | 0 |
| E | 20 dungeons + 16 portals = 36 | 18 + 16 = 34 | 20 + 16 = 36 | 0 |

- **Published numbers:** totals, the door and treasure split, and the number of copies of base cards. Source: the card-name lists on the publisher's product pages, read 22 Dec.
- **Set A holds 4 blank cards** (2 doors, 2 treasures) in the published 112. We filled them with 4 cards of our own.
- **Older printings:** a second source gives set A as 64 doors, 44 treasures and 4 blanks: the same 112. We found no source for a printing with fewer cards. The errata pages talk about corrected texts, not about numbers.
- **Set E:** 20 large and 16 normal cards are published. A second box of the same size (20 + 16) exists and is not in our game.
- **A set no longer depends on other switches:** as in the box, set B always holds 1 Orc, set C an Orc, a Gnome and a Bard, set D an Orc and a Gnome. Set B also holds its second Porter now.

Kinds. **These are our own estimate:** the lists give names only, so we sorted the names by what they are. Expect an error of 1 to 3 per row. Format: published estimate / ours now.

| Kind | A | B | C | D |
|---|---|---|---|---|
| Copies of base and other sets' cards | 15 / 15 | 15 / 16 | 18 / 18 | 13 / 13 |
| New race and class cards | 4 / 4 | 10 / 10 | 0 / 0 | 6 / 6 |
| Monsters | 28 / 28 | 26 / 26 | 28 / 28 | 26 / 23 |
| Monster boosts | 6 / 7 | 7 / 7 | 8 / 8 | 5 / 5 |
| Curses | 11 / 12 | 8 / 8 | 5 / 5 | 9 / 9 |
| Steeds | 0 / 0 | 0 / 0 | 9 / 9 | 3 / 5 |
| Hirelings | 0 / 0 | 0 / 0 | 13 / 13 | 1 / 2 |
| Items | 23 / 23 | 18 / 18 | 11 / 11 | 25 / 25 |
| Item boosters | 1 / 2 | 4 / 4 | 3 / 3 | 2 / 2 |
| Steed gear | 0 / 0 | 0 / 0 | 3 / 3 | 3 / 3 |
| One-shots | 9 / 10 | 10 / 10 | 7 / 7 | 9 / 9 |
| Level cards | 7 / 7 | 7 / 7 | 4 / 4 | 7 / 7 |
| Special cards | 4 / 4 | 7 / 6 | 3 / 3 | 3 / 3 |
| Blank | 4 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

What the added cards do: 217 new kinds in `cards-y.js`. Effects are hardly published: 2 cards follow a published effect with its numbers (`pub:2`), 14 a published effect or purpose with our numbers (`pub:1`). All others are our design in the published mix of kinds; the owner can correct any of them from his own box.

### What is public and what is designed (read this before calling anything original)
- **Public rules, followed:** Orc, Gnome, Bard and Ranger powers; steeds; hirelings taking the fall; dungeons, portals and the four-card exit. Sources: the publisher's free rule sheets for the numbered sets (PDF), its product pages with the list of card names per set, its FAQ, and two public fan summaries.
- **Public composition:** which base cards each set repeats and how many race and class copies it has.
- **Public card, numbers and effect (`pub:2` in `cards-x.js`):** 19 kinds and 4 dungeons, the 4 races and classes among them.
- **Public effect, our numbers (`pub:1`):** 13 kinds and 9 dungeons.
- **DESIGNED by us:** all other 127 card kinds of `cards-x.js`, 5 of the first 18 dungeons, both dungeons of `cards-y.js`, and its cards without `pub`. We found no public list of levels, bonuses and gold for these sets, so these cards are ours and copy nothing. Do not call them original data.
- All names and texts are ours.

### How we play them
- **[X1]** Several dungeons may lie open. Two portals (the Mirror Door, the Whirlwind Ride) and the exit for four cards open one beside the others; every other portal leaves them all. All open ones count: numbers add up, and where two set the same thing (gold for a level, the winning level) the newest wins.
- **[X2]** Steed boosters are fixed to the steed you ride when you play them, also to a tamed monster, and leave with it.
- **[X3]** Four hirelings of the sets hold one item of their own race or class (Elven Tour Guide, Priest on Overtime, Sword for Rent, Old Wizard for Hire). Monsters with a plus or minus against a race, class or sex also see the hireling; mishaps do not.
- **[X4]** The exit for four cards: you pick the cards, and you may leave one old dungeon behind.
- **[X5]** The Gnome uses the current printing (no penalty to run). An illusion also rules out asking for help in that fight.
- **[X6]** A Porter can take the fall in every game: it stands on the current card. It adds 1 and holds one item outside your hands, slots and Big limit; the item is lost with it, but stays when somebody else has it fired.
- **[X7]** Behind a door a steed can be fought at twice its bonus, for 1 level and 1 treasure; from the hand it can't.
- **[X8]** In the Purple Smoke Room a lasting curse still sits on one hero only.
- **[X9]** The Loophole card also allows a second steed or a second hireling, or lets a hireling hold a forbidden item (never the Budget Goblin).
- **[X10]** The computer fights a wild steed only from level 3 up and when it wins by itself.

- **[X11]** An item booster is fixed to one item in play that gives a bonus. It is sold, stolen, traded, looted and lost with it, and adds its gold. Two of them go over other gear (Very Large Hat, Foot Flail). A save from before this rule gets its boosters fixed on loading.
- **[X12]** Coat with Spare Arms: when it goes, the weapons over two hands come off and are carried.
- **[X13]** A monster removed by Struck Off the List leaves no treasure and gives no level.

### Story
One expansion per chapter, with its key card in your opening hand: chapter 6 Orcs (Morwen's curses), 7 steeds, 8 Bard, 9 Ranger, 10 dungeons. The other chapters, the lessons and the tutorial always use the base deck.

### Tests
- `node x-test.js`: 133 positions, one rule each. `node x-test.js force`: each of the 376 new kinds forced into 3 games and each dungeon into 6. No error.
- `node xsim.js <none|a,b,...> <games> <seats>`: length, stuck games and win rate per race and class. 1,000 games each, 4 seats, normal skill:

| Set | Cards | Turns (mean) | Against base | Stuck | Win rate: lowest to highest (25% = fair) |
|---|---|---|---|---|---|
| base | 168 | 47.8 | | 0 | Thief 16, Cleric 35 |
| A | 220 | 51.7 | +8% | 0 | Thief 19, Cleric 31; Orc 23 |
| B | 227 | 46.7 | -2% | 0 | Thief 17, Cleric 35; Gnome 26, Bard 23 |
| C | 227 | 39.8 | -17% | 0 | Thief 14, Cleric 29 |
| D | 222 | 40.0 | -16% | 0 | Thief 15, Cleric 33; Ranger 22 |
| E | 184 | 39.9 | -17% | 0 | Thief 18, Cleric 35 |
| all five | 414 | 38.9 | -19% | 0 | Thief 17, Cleric 28 |

  The Cleric's lead and the Thief's gap are in the base game already; no expansion makes them bigger by more than 2 points. A race or class counts for the hero who held it longest.
- **With the complete sets** (22 Dec), before / after, the same seeds, 8,000 games per set, 4 seats, normal skill. No stuck game, no error, no rule-check failure. All switches off: move for move the same as before.

| Set | Cards | Turns before / after | Biggest changes in win rate (points) |
|---|---|---|---|
| A | 280 | 51.0 / 48.8 | Warrior +1.9, Elf +1.8, Halfling -1.3 |
| B | 280 | 47.0 / 45.4 | Gnome +1.6, Cleric -1.3, Thief +1.1 |
| C | 280 | 39.4 / 36.6 | Cleric -1.0, Thief -0.9 |
| D | 280 | 40.6 / 41.8 | no class -1.4, Thief +1.3 |
| E | 184 | 39.9 / 40.2 | Cleric -1.2 |
| all five | 632 | 38.5 / 37.4 | Halfling -1.8, Ranger +1.7, Cleric +1.6 |

  1,000 games are too few for this question: the chance error of one comparison is almost 3 points, with 8,000 games it is 1. Measured before the rule "new cards come early" was merged. The table above this one is the state before the complete sets.
- Pictures: every new card borrows an existing picture and has its own empty slot (`ART-FLOW-EXPANSIONS.md`, made by `slots.js`).

## Tests (headless)
- **Rule scenarios:** `rules-test.js` has 42 small positions, each checking one rule above. All pass.
- **Forced coverage:** `force.js` put every one of the 147 cards into a hand for 3 games of 40 turns each: 0 errors and 0 rule-check failures. Card names were checked in the log as a sign of use; four rarely come up in computer play (Loophole, Mind If I Borrow That?, Smoke and Mirrors, Sudden Gust), and the scenario tests cover them directly.
- **Computer games:**
  - `gauntlet.js` and `cover.js` played computer games with 0 errors and 0 rule-check failures after the fixes.
  - Games last about 45–75 turns with 4 heroes (11–19 rounds each).
- **Random clicker:** `click.js` played every human flow in both "me vs computer" and "friends on one device": 0 rejected moves.
- **[X13]** Lasting curses of our own (Tiny Boot Trouble, Tiny Fingers, Honest Appraisal, Afraid of the Dark, Season of Giving, Flying Rock) stay until the ring, A Small Blessing or their own end takes them off.
- **[X14]** One dungeon (the Luggage Room) moves the winning level up by one; when it goes, a hero who already stands there wins. With Shifting Cellars alone there are 8 portals, with any other set 16.
- **[X15]** Not built: the portal that lets the others follow only on their own turn. It needs heroes in two places at once.

## Beyond Level Ten (the epic rules, switch `DEFEX.ep`, off by default)
Source: the public rule sheet (no longer supported by the publisher). Levels 19 and 20 only by kills; two doors from level 10 on; a power for every race and class; all of it gone below level 10.
- **[E1]** Two curses behind the two doors hit in the order they were drawn. You are not asked which one first.
- **[E2]** Heavenly Favor is no kill, so it stops at level 18.
- **[E3]** The Ranger is asked once for each move, for the best monster thrown away in it, and only if it beats the steed they ride. If several Rangers are epic, the next one in turn order is asked.
- **[E4]** The pet keeps its printed level when it helps a hero. As a guest monster all its rules count.
- **[E5]** A Cleric who takes a door from the discards takes the second door from the deck.
- **[E6]** The Windy Passage gives everybody the epic powers when this switch is on. Without it, it is only +1 to run.
