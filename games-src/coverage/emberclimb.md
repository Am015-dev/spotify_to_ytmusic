# emberclimb: what is in, what is missing (made by scripts/coverage.py)

### The base game (2024, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Player cards in all | 381 | 381 | in: test: rules-test.js "cards in the box" | BOOK |
| warrior: all cards | 85 | 85 | in: test: rules-test.js "cards in the box" | BOOK |
| warrior: starter cards | 10 | 10 | in: starter size from the card list in rules-notes.md; test: rules-test.js "starter decks and HP" | LIST |
| warrior: common cards (15 kinds, 2 copies) | 30 | 30 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| warrior: uncommon cards | 28 | 28 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| warrior: rare cards | 15 | 15 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| warrior: upgraded sides (distinct cards) | 61 | 61 | in: every card has an upgraded back (book); card numbers from the card list; test: rules-test.js "every card line is 9 words or fewer, every upgrade changes the card" | LIST |
| rogue: all cards | 87 | 87 | in: test: rules-test.js "cards in the box" | BOOK |
| rogue: starter cards | 12 | 12 | in: starter size from the card list in rules-notes.md; test: rules-test.js "starter decks and HP" | LIST |
| rogue: common cards (13 kinds, 2 copies) | 26 | 26 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| rogue: uncommon cards | 32 | 32 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| rogue: rare cards | 15 | 15 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| rogue: upgraded sides (distinct cards) | 64 | 64 | in: every card has an upgraded back (book); card numbers from the card list; test: rules-test.js "every card line is 9 words or fewer, every upgrade changes the card" | LIST |
| automaton: all cards | 85 | 85 | in: test: rules-test.js "cards in the box" | BOOK |
| automaton: starter cards | 10 | 10 | in: starter size from the card list in rules-notes.md; test: rules-test.js "starter decks and HP" | LIST |
| automaton: common cards (16 kinds, 2 copies) | 32 | 32 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| automaton: uncommon cards | 26 | 26 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| automaton: rare cards | 15 | 15 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| automaton: upgraded sides (distinct cards) | 61 | 61 | in: every card has an upgraded back (book); card numbers from the card list; test: rules-test.js "every card line is 9 words or fewer, every upgrade changes the card" | LIST |
| monk: all cards | 85 | 85 | in: test: rules-test.js "cards in the box" | BOOK |
| monk: starter cards | 10 | 10 | in: starter size from the card list in rules-notes.md; test: rules-test.js "starter decks and HP" | LIST |
| monk: common cards (13 kinds, 2 copies) | 26 | 26 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| monk: uncommon cards | 32 | 32 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| monk: rare cards | 15 | 15 | in: rarity split from the card list recorded in rules-notes.md, not in the rule book; not re-counted against a public list by this count; test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| monk: upgraded sides (distinct cards) | 64 | 64 | in: every card has an upgraded back (book); card numbers from the card list; test: rules-test.js "every card line is 9 words or fewer, every upgrade changes the card" | LIST |
| Gilded Tokens in the reward decks (2 per hero) | 8 | 8 | in: test: rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" | LIST |
| Curse cards | 17 | 17 | in: test: rules-test.js "cards in the box" | BOOK |
| Colourless cards | 22 | 22 | in: 17 uncommon, 5 rare; test: rules-test.js "cards in the box" | BOOK |
| Status cards (two-sided: burn or slime) | 36 | 36 | in: test: rules-test.js "10 Daze and 36 Status cards in the box" | BOOK |
| Daze cards | 10 | 10 | in: test: rules-test.js "10 Daze and 36 Status cards in the box" | BOOK |
| First-encounter cards | 4 | 4 | in: test: rules-test.js "encounter, elite and boss decks" | BOOK |
| Encounter cards, acts 1/2/3 | 34 | 34 | in: 12/12/10; test: rules-test.js "encounter, elite and boss decks" | BOOK |
| Encounter cards added by ascension | 9 | 9 | in: 3/3/3; test: rules-test.js "encounter, elite and boss decks" | BOOK |
| Summon cards (35/31/20 and 0/2/1) | 89 | 47 | part: 47 summon cards are modelled with a supply (imps and "+" foes); foes named directly in an encounter have no card supply; no test of 89 | BOOK |
| Elite cards, base (3 per act) | 9 | 9 | in: test: rules-test.js "encounter, elite and boss decks" | BOOK |
| Elite cards of ascension 1 and 12 (harder faces) | 18 | 18 | part: 9 x 2 faces are data on the elite entry; only one foe is checked by test "ascension 1 to 13" | BOOK |
| Event cards | 51 | 51 | in: 12/14/11, ascension 6/5/2, 1 in the unlock deck; test: rules-test.js "relics, boss relics, potions, blessings, events" | BOOK |
| Boss cards (11; 26 including unlocks) | 26 | 20 | part: we have 9 bosses + last boss = 10 base faces and 10 harder faces; which cards make up the 26 is not public in the rule book; no test of the card number | BOOK |
| Blessing cards | 20 | 20 | in: 14 + 6 unlocks; test: rules-test.js "relics, boss relics, potions, blessings, events" | BOOK |
| Relic cards | 58 | 58 | in: test: rules-test.js "relics, boss relics, potions, blessings, events" | BOOK |
| Boss relic cards | 20 | 20 | in: one die face of one relic disputed between sources; test: rules-test.js "relics, boss relics, potions, blessings, events" | BOOK |
| Potion cards | 29 | 29 | in: test: rules-test.js "relics, boss relics, potions, blessings, events" | BOOK |
| Solo relic (die) | 1 | 1 | in: test: rules-test.js "solo: 2 gold and the solo die" | BOOK |
| Relic for using another hero's orbs or stances (indicator cards) | 4 | 4 | in: 2 orb slots and a stance mark, read from the card picture on the component page; test: rules-test.js "orbs of another hero" | BOOK |
| Act boards (2 main boards) | 2 | 2 | part: acts 1-3 boards drawn as maps, printed rooms from a fan copy; test "the act boards: rows, printed rooms, links and the token supply" covers the layout, not the board count | BOOK |
| Act 1 map layouts | 2 | 2 | in: layouts from a card/board copy listed in rules-notes.md; test: rules-test.js "the act boards: rows, printed rooms, links and the token supply" | LIST |
| Map tokens (dark 3 fights, 3 elites, 2 events; light 3 campfires, 2 merchants, 2 treasures) | 15 | 15 | in: test: rules-test.js "the act boards: rows, printed rooms, links and the token supply" | LIST |
| Burning-elite map token | 1 | 1 | in: test: rules-test.js "finale: three keys, rest, merchant, heart" | BOOK |
| Hero boards (HP track, energy, block, starting ability) | 4 | 4 | part: shown as hero panels; no test of the board | BOOK |
| Hero miniatures | 4 | 4 | part: shown as painted figures; no test | BOOK |
| Merchant board / player aid | 1 | 1 | part: shop screen and rules page; no test of the object | BOOK |
| HP board (large foe HP per player count) | 1 | 0 | part: HP per player count is in the data and tested ("elite and boss HP per number of heroes"), the board object is not on the table | BOOK |
| Die | 1 | 1 | part: die and die tower in tavern.js; no test of the object | BOOK |
| Boot marker on the map | 1 | 0 | part: current room is marked on the map; no boot piece; no test | BOOK |
| Plastic cubes (HP, tracks, orbs) | 50 | 0 | part: shown as numbers, tracks and orbs; no cube supply | BOOK |
| Game tokens (block, strength, weak, vulnerable, poison, shiv, miracle, gold, keys) | 113 | 0 | part: all kinds exist as counters; no shared supply ("none left = effect ignored") except poison 30; no test of 113 | BOOK |
| Ascension reference card | 1 | 1 | part: 13 lines on the setup sheet (ui-screens.js); no test of the list on screen | BOOK |
| Sleeves, dividers (450 sleeves, 31 + 8 dividers) | 489 | 0 | ours: storage only, nothing to play | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| 1 to 4 players, cooperative, one row each |  | in | rules-test.js "four heroes, four rows" |
| Play any number of acts; stop, or save, after any act |  | in | rules-test.js "stop after any act" |
| Save and continue a climb later |  | in | rules-test.js "a saved game of the older version loads" |
| Victory: the final boss of the last act played is beaten |  | in | rules-test.js "without the keys the climb ends after act 3" |
| Defeat: any player at 0 HP, at once |  | in | rules-test.js "any hero at 0 HP: the party loses; optional rule for bosses" |
| Set-up: hero board, starter deck, reward deck, rare deck; energy 3, block 0, HP at the printed top |  | in | rules-test.js "starter decks and HP" |
| Set-up: encounter, elite, event, relic, potion, boss relic, curse decks shuffled; summons not shuffled; 1st encounters apart |  | part: decks built and shuffled; same-name summons are drawn at random; no single test of the set-up |  |
| Set-up: random act map, tokens face down on dark and light spaces, then flipped up |  | in | rules-test.js "the act boards: rows, printed rooms, links and the token supply" |
| Set-up: a random act boss is revealed at the top of the map (the die may pick it) |  | part: random boss chosen at act start (engine.js startAct); no test |  |
| Set-up: blessing: gain the red reward, then choose 1 of 3 |  | in | rules-test.js "blessing: the red gift, then one of three" |
| Solo: gain gold and the solo die relic |  | in | rules-test.js "solo: 2 gold and the solo die" |
| The first room is the first-encounter card in every row |  | part: 4 first encounters in the data (test "encounter, elite and boss decks"); no test that the first room uses them |  |
| Acts 2 and 3: new decks, new board and boss |  | in | rules-test.js "act change: full heal, new board, new decks" |
| Acts 2 and later: all heal to full |  | in | rules-test.js "act change: full heal, new board, new decks" |
| Act change: reward decks shuffled again with skipped cards; rare decks not shuffled |  | part: startAct shuffles the reward decks only; no assertion on the order |  |
| Turn order by player: all take one shared turn in three phases (start, play, end) |  | in | rules-test.js "heroes play in any order inside one turn" |
| Start of turn: energy to 3, block to 0 |  | in | rules-test.js "turn: 3 energy, 5 cards, Block gone" |
| Draw 5; no maximum hand size |  | in | rules-test.js "no hand limit; the discard pile becomes the draw pile" |
| Empty draw pile: discard pile is shuffled into it; the card being played is set aside |  | part: reshuffle tested in "no hand limit..."; the set-aside card is not tested |  |
| One die roll per round for all foes and die relics; die changers act before anything resolves |  | in | rules-test.js "die changers: a foe with a printed order already shows its move, one with die faces waits for the die; once per room" |
| Start-of-turn, start-of-combat and die abilities trigger in the order players choose |  | ours: the engine resolves them in the order a player would pick (block before damage); no chooser |  |
| Play cards, potions and abilities in any order; discuss |  | in | rules-test.js "heroes play in any order inside one turn" |
| To play: pay energy, choose targets, resolve top to bottom; triggers wait until the card is done |  | part: engine stack does this; no test of the trigger delay |  |
| After play: card to discard; power stays on the table; exhaust card to its own pile |  | part: built; exhaust tested ("Exhaust chain..."), power pile has no own test |  |
| Energy at most 6 |  | in | rules-test.js "caps: 6 energy, 20 Block, 8 Strength, 3 Weak, 5 Shivs, 5 Miracles" |
| X cost: spend any amount including 0 |  | in | rules-test.js "X cards" |
| Two copies of every common in a reward deck |  | in | rules-test.js "two copies of every common, 15 rares, 2 tokens per hero" |
| End of turn: end-of-turn abilities (players choose the order), then discard the hand |  | part: fixed to the order a player would pick: Dull Rock first, then orbs, Block, relics, then Wrath and Burn damage |  |
| Enemy turn: foes lose leftover block |  | part: in order() of engine.js; no own test |  |
| Foes act highest row first, left to right, one action each; bosses and "acts last" foes at the end |  | part: in order() of engine.js; no test of the order |  |
| A foe hits the player of its row; area actions hit all players |  | in | rules-test.js "a foe hits the hero of its row; heroes may change rows" |
| Foe action types: single, die face, cube track (red slot loops, grey once) |  | in | rules-test.js "one-time moves are not met again" |
| Dead foes lose their tokens and stay until the end of combat |  | part: built; no test |  |
| Combat ends when all foes are dead or gone, unless an on-death summon follows |  | part: built (split and late foes); covered only by single foe tests such as "split boss..." |  |
| End of combat abilities, then rewards from the enemy in your own row (elite and boss: everybody) |  | in | rules-test.js "elite: gold, a relic per hero, a card (upgraded from act 2)" |
| Reset after combat: powers, discard, exhaust back; status and daze removed; block, energy, all tokens but gold, orbs and stance reset |  | part: resetCombat in engine.js; no own test |  |
| Players may switch rows between a combat and the next combat room |  | in | rules-test.js "Rows may be switched between fights, not inside one" |
| Each player has a row; one encounter card per row; summons to the right of their summoner |  | in | rules-test.js "one encounter card per hero, its summons in the same row" |
| Elite in the bottom row; its summons in every row; elites and bosses hit everybody |  | in | rules-test.js "elites and bosses hit every hero" |
| Boss counts as being in every row |  | in | rules-test.js "row attacks: one row and always the boss" |
| Summons: taken from the summons deck at start or by an action; same names drawn at random |  | in | rules-test.js "Summons deck: different cards, never more than there are" |
| Foes over 10 HP and the HP board: HP per player count |  | in | rules-test.js "elite and boss HP per number of heroes" |
| Summoned foes stay when their summoner dies |  | part: no flee rule in the engine; no test |  |
| Players may target any foe |  | part: engine offers every living foe as target; no own test |  |
| Area effect of a player: one row, always including the boss; "all foes" hits every row |  | in | rules-test.js "row cards: one row and the boss, never everybody" |
| Boss modes: only the current mode acts; on change the cube goes to its first action |  | in | rules-test.js "mode shift: Block left = 6 damage; Block broken = no attack, attacks on it cost 1" |
| Multi-hit: one target, same bonuses on every hit, one token spent per whole attack |  | in | rules-test.js "Strength adds to every hit, Vulnerable doubles after it, one token per card" |
| Vulnerable (max 3): damage doubled after bonuses, then one token off |  | in | rules-test.js "Strength adds to every hit, Vulnerable doubles after it, one token per card" |
| Weak (max 3): each hit -1, then one token off |  | in | rules-test.js "Weak: -1 per hit, one token per card, not spent by Skills" |
| Weak attacker on Vulnerable target: neither counts, both lose one |  | in | rules-test.js "Weak against Vulnerable: neither counts, both lose one" |
| Strength max 8, +1 per hit |  | in | rules-test.js "caps: 6 energy, 20 Block, 8 Strength, 3 Weak, 5 Shivs, 5 Miracles" |
| Block max 20; does not stop "lose HP" |  | in | rules-test.js "Poison: 1 HP per token at the end of the heroes turn, through Block, tokens stay" |
| Block of players ends at their turn, of foes at the enemy turn |  | part: built; only the player side is tested |  |
| Daze goes on top of the draw pile; status cards go on the discard pile |  | in | rules-test.js "Dazed go on top of the draw pile, Burn and slime into the discard pile" |
| Status card uses the burn or the slime side according to the foe; slime costs 1 and exhausts back |  | part: two separate card kinds instead of one two-sided card; "a Burn in hand..." tests burn only |  |
| Ethereal: exhaust if in hand at end of turn; Retain: stays in hand, "forgets" after leaving |  | in | rules-test.js "hand is discarded, Dazed exhausts, Retain stays" |
| Unplayable cards cannot be played; an effect that would play one discards it |  | part: built; no own test found |  |
| Exhaust: out until end of combat |  | in | rules-test.js "Exhaust chain: draw, Block and row damage" |
| Scry X: look at top X, discard any, rest back in order; not beyond the draw pile |  | in | rules-test.js "Scry: discard any of the top cards, order stays" |
| Orbs: 3 slots; channel into any slot; evoke any orb; full slots force an evoke |  | in | rules-test.js "full orb slots: evoke one of your choice first" |
| Lightning and frost act at end of turn, targets chosen per orb |  | part: end-of-turn orbs aim themselves at the weakest foe (ours); values tested in "orbs: start with Lightning; end of turn 1 / 1 Block; evoked 2 / 1 / 3" |  |
| Poison: max 30 over all foes, 1 HP per token at end of turn, tokens stay |  | in | rules-test.js "30 Poison on all foes together" |
| Shivs: max 5, each a separate 1-damage attack at any time, kept until end of combat |  | in | rules-test.js "Shivs: separate 1-damage attacks, kept between turns, one Vulnerable each" |
| A shiv gained with none left may be used at once or skipped |  | part: not checked by this count; no test |  |
| Miracles: max 5, +1 energy any time, may pass 6 if spent at once; one from the starting ability |  | in | rules-test.js "one Miracle at the start; a Miracle may pass the 6 energy" |
| Stances: start neutral; leaving calm +2 energy; wrath +1 per hit and 1 damage at turn end; no re-entry |  | in | rules-test.js "Wrath +1 per hit and 1 damage at the end of the turn (Block helps); Calm gives 2 energy" |
| Tokens gained from another hero follow that hero's rules; their limit is shared by all players |  | in | rules-test.js "Shivs and Miracles are one supply for the table" |
| Using another hero's stances or orbs: gain the extra relic; no extra orb slots; its stance is closed to the monk |  | in | rules-test.js "orbs of another hero: the special relic" + "a stance from another hero" |
| Golden ticket of another hero draws from that hero's rare deck |  | in | rules-test.js "a foreign ticket draws that hero's rare" |
| Transforming a colourless or foreign card gives a card from your own reward deck |  | in | rules-test.js "transform of another hero's card gives your own" |
| Played copies: free, same X, own targets; only one "play twice" effect per card; no copy of a copy |  | in | rules-test.js "played twice: the next Attack only, one doubling per card" |
| Trigger words: on death, start of turn, start of combat, next round, end of turn, end of combat, once per combat, once per room |  | part: each built where an item needs it; tested item by item, not as a list |  |
| A card's text beats the rules |  | part: follows from per-card code; no test possible as one rule |  |
| Rewards in any order, any may be skipped, all visible before choosing |  | part: all rewards on one screen with skip; no own test |  |
| Card reward: top 3, take 1 or none, rest to the bottom |  | in | rules-test.js "reward: 3 cards, the rest to the bottom of the deck" |
| Gilded Token: add the top rare to the choice, token back to the bottom |  | in | rules-test.js "a Gilded Token shows the top rare instead" |
| Upgraded card reward; rare reward (3 rares) |  | in | rules-test.js "boss: 3 gold, 3 rare cards, boss relics 3 (solo) or heroes + 1" |
| Potions: at most 3 per player; over the limit skip, pass, drink or discard |  | part: one shared belt of 3 per hero; limit tested ("3 potions per hero, 2 from ascension 4") |  |
| Some potions may be used outside combat |  | part: engine allows it for potions flagged "out"; no own test |  |
| Potions may be given to other players outside combat; nothing else is traded |  | ours: belt and gold are one shared purse |  |
| Relic: draw, take or skip (to the bottom) |  | in | rules-test.js "elite: gold, a relic per hero, a card (upgraded from act 2)" |
| Boss relics: players + 1 shown (solo 3), each may take one |  | in | rules-test.js "boss: 3 gold, 3 rare cards, boss relics 3 (solo) or heroes + 1" |
| Gold may pay for another player's purchase or event |  | ours: one shared purse |  |
| Remove, upgrade, transform; curses cannot be transformed |  | in | rules-test.js "transform: a card leaves, the top reward card comes; not for Curses" |
| Event room: draw an event; each player picks an option, any order; pay/give needs the thing; event goes under the deck |  | in | rules-test.js "every hero picks something else" |
| Campfire: each rests (3 HP) or upgrades |  | in | rules-test.js "campfire: heal 3 or upgrade; treasure: a relic each" |
| Treasure: a relic each |  | in | rules-test.js "campfire: heal 3 or upgrade; treasure: a relic each" |
| Merchant: 3 relics, 3 potions, 3 cards per player; first relic 1 cheaper; removal once per player; unsold cards back |  | in | rules-test.js "merchant: 2 / 3 / 6 for cards, 3 relics (first -1), 3 potions, removal 3 once each" |
| Boss beaten = act beaten |  | in | rules-test.js "stop after any act" |
| Die changers and once-per-room abilities may be used at events |  | part: not checked by this count; no test named for it |  |
| Unlock sheet: after a game 1 box per boss + 1; own hero first, then colourless or finale |  | in | rules-test.js "unlock sheet: 1 box per boss + 1, own boxes first (1, 3, 4), then colourless 3, finale 5" |
| Unlocked colourless deck: its reward deck, 3 cards at the merchant, its events and blessings join |  | in | rules-test.js "unlock as you go: packs, colourless deck and their events stay out until opened" |
| Ascension 1 unlocks after an act 2 boss (act 3 solo); each next needs all before |  | part: engine boxes() does it; the lock is optional (default all open) and has no test |  |
| Ascension 1: harder elites |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 2: 1 less maximum HP |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 3: harder events added |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 4: 2 potions |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 5: start with a curse |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 6: heal 4 after a boss instead of full |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 7: harder encounters and summons |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 8: card removal costs 4 |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 9: start 1 HP damaged |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 10: harder bosses |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 11: harder act 4 (boss and elites) |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 12: harder elites again |  | in | rules-test.js "ascension 1 to 13" |
| Ascension 13: two act 3 bosses |  | in | rules-test.js "ascension 1 to 13" |
| Daily climb: roll twice, one modifier from each of two lists |  | in | rules-test.js "daily climb: one modifier of each list" |
| Daily modifier: start with 5 random colourless cards |  | in | rules-test.js "modifiers at set-up" |
| Daily modifier: start with 5 random rares |  | in | rules-test.js "modifiers at set-up" |
| Daily modifier: start with a random boss relic |  | in | rules-test.js "modifiers at set-up" |
| Daily modifier: all card rewards become transforms |  | in | rules-test.js "modifiers after a fight" |
| Daily modifier: card rewards from encounters become relics |  | in | rules-test.js "modifiers after a fight" |
| Daily modifier: start with the other-hero relic; rewards come from other heroes' decks |  | in | rules-test.js "modifier Many Colours" |
| Daily modifier: lose 1 HP at the end of combat |  | in | rules-test.js "modifiers after a fight" |
| Daily modifier: transform a random card at the end of combat |  | in | rules-test.js "modifiers after a fight" |
| Daily modifier: map tokens stay face down until you land |  | in | rules-test.js "modifiers on the way" |
| Daily modifier: start with 2 curses |  | in | rules-test.js "modifiers at set-up" |
| Daily modifier: lose 2 HP after each event |  | in | rules-test.js "modifiers on the way" |
| Daily modifier: no resting |  | in | rules-test.js "modifiers on the way" |
| Custom run: pick modifiers instead of rolling |  | in | rules-test.js "daily climb: one modifier of each list; custom run" |
| Achievements: 19 goals (limits reached, boss on turn 1, party of 4, tiny deck, each hero beats act 3, and so on) |  | in | rules-test.js "19 goals of the box, seen at the table" (the infinite combo is ticked by the player) |
| Finale unlocked by the unlock sheet; needs all 3 keys after act 3 |  | in | rules-test.js "without the keys the climb ends after act 3" |
| Red key: all players take no campfire action |  | in | rules-test.js "finale: three keys, rest, merchant, heart" |
| Blue key: all players skip the relic at a treasure or merchant; relics may be looked at first |  | part: offered at rewards; the merchant side is empty in the code (engine.js shop moves); only the finale test covers keys |  |
| Green key: beat the burning elite; each player shuffles a status card into the deck first |  | in | rules-test.js "the green key: the burning elite shuffles 2 Status cards into each deck" |
| Act 4 map: campfire, merchant, elite (rows may be swapped into), last boss; heal at the start |  | in | rules-test.js "finale: three keys, rest, merchant, heart" |
| Quick start in act 2, 3 or 4: bonus blessing, gold, card rewards, transforms, die rolls, potion, relic, rare rewards, boss relics, removals 0/1/2, upgrades 2/4/6, merchant |  | in | rules-test.js "quick start in act 2 and 3" + "the quick start table as printed" |
| Catch up: a new player joins at an act start using the quick start table |  | in | rules-test.js "catch up: a new hero joins at an act start" |
| Last Stand (optional): others fight on; foes of an empty row target the nearest row below, else above; surviving counts as act beaten, no next act |  | in | rules-test.js "Last Stand: foes of an empty row turn to the nearest row below" |
| Sequential turns (optional): one player turn at a time from the bottom row, die rolled once |  | in | rules-test.js "Sequential turns: one hero at a time from the bottom row" |
| Choose your relic (optional) |  | in | rules-test.js "choose your relic: the first hero may take the second relic" |

### Crowdfunding extras (2024, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Extra copies/variants of one 0-cost automaton attack (pack) | 9 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request); other sellers say 8 | LIST |
| Special die for that pack | 1 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request); its faces are not public | LIST |
| Foil versions of cards (look only) | 28 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request); another listing says 32 | LIST |
| Acrylic key pieces (look only) | 3 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request) | LIST |
| Merchant playmat (look only) | 1 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request) | LIST |
| Blank cards | 10 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request) | LIST |
| Deluxe edition: hero mats | 4 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request) | LIST |
| Deluxe edition: deck mat, merchant bag | 2 | 0 | missing: from a search summary of a fan database listing (the page itself refused the request) | LIST |
| Deluxe edition: metal coins | None | 0 | not public: number not public; from a search summary of a fan database listing (the page itself refused the request) | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Base: the automaton reward deck holds its printed copies of that 0-cost attack | replaces: the pack's cards are used in their place or beside them; how, and what each does, is not public (searched: web search, publisher rule book; crowdfunding and fan database pages refused) | not public: one fan guide swaps out the 2 base copies for 2 to 4 pack copies; not an official rule |  |

### The bosses' climb (2027, off by default): not started

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| New playable heroes (ooze king, clockwork sentinel, flame wraith, exiled gunner) | 4 | 0 | missing: press reports of the campaign | LIST |
| New hero miniatures | 4 | 0 | missing: press reports of the campaign | LIST |
| New hero boards | 4 | 0 | missing: press reports of the campaign | LIST |
| New hero cards (starter, common, uncommon, rare, upgrades) | None | 0 | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search | LIST |
| New bosses | None | 0 | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search | LIST |
| New relics, potions, events, blessings, encounters, elites, maps | None | 0 | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search | LIST |
| New token kind of the clockwork sentinel | None | 0 | not public: number and use not public | LIST |
| New token kind of the flame wraith | None | 0 | not public: number and use not public | LIST |
| Acrylic tokens (deluxe edition) | 92 | 0 | missing: trade press report; look only | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The base box is played alone | adds: needs the base game | missing |  |
| Players pick 1 of 4 heroes | adds: 4 boss heroes can be played | missing |  |
| The climb is against the tower's foes and bosses | replaces: the party climbs to defeat the figure who gives the blessings; new bosses stand in the way | missing: how the run ends and what happens to acts and the finale is not public |  |
| 1 to 4 players | exception: 1 to 4 players, unchanged | missing |  |
| Set-up and turn order | exception: changes not public | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search |  |
| Scoring, unlock sheet, ascension | exception: changes not public | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search |  |
| Mixing old and new heroes in one party; use with the crowdfunding extras | combination: not public | not public: not public: searched press articles, publisher news page, campaign pages (403), store pages, web search |  |
