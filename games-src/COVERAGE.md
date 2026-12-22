# What is in, what is missing (made by scripts/coverage.py, do not edit by hand)

Things and rules: how many are in with the published number and function. A box is complete only when nothing is left in the other columns.

| Game | Box | Things in | Rules in | Part | Our own | Missing | Not public | State |
|---|---|---|---|---|---|---|---|---|
| hoardbreakers | Under the mountain (box A) | 30 of 37 | 44 of 47 | 3 | 2 | 2 | 3 | incomplete |

## hoardbreakers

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
| Tiles with walls, ways out and arrows as printed | 22 | 0 | ours: No public list or picture of each tile. Our layouts: 10 black, 12 white arrows. A fan count says 14 black of 24, special tiles included | BOOK |
| Gates | 2 | 2 | in | BOOK |
| Chamber rooms, two of them large | 10 | 10 | in | BOOK |
| Other ways in | 3 | 3 | in | BOOK |
| Ways out | 2 | 2 | in | BOOK |
| Vault | 1 | 1 | in | BOOK |
| Start tile, counts as two | 1 | 1 | in | BOOK |
| Surges | 5 | 3 | part: A game never needs more than 3. The other two belong to the bonus adventures | BOOK |
| Closed doors | 8 | 8 | in | BOOK |
| Which doors are open, trapped, locked | 8 | 0 | not public: Searched rule book, fan index, photos. Ours 3, 2, 3 | BOOK |
| Treasure tokens | 33 | 33 | in | LIST |
| Gold on each token | 28 | 0 | not public: Known: 100 to 500, five say treasure card. The split is ours | LIST |
| Candles (time tokens) | 5 | 5 | in | BOOK |
| Things that break: altar, gate | 2 | 2 | in | BOOK |
| Tacks | 3 | 3 | in | BOOK |
| Monster tokens for the unknown lord | 7 | 7 | in | BOOK |
| Numbers of the fifth villager | 1 | 0 | not public: The card index has no numbers for him; ours in D.VILL | LIST |
| Promo monster | 1 | 0 | missing | LIST |
| Bonus adventures, free, linked | 3 | 0 | missing: They need tiles and villains of box B, so they come with it | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: start tile, two surges, one treasure each, heroes by the stairs |  | in | rules-test.js: setup |
| Harder with one surge, easier with three; nothing else changes |  | in | road-test.js: levels change only the surges |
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
| The nearest hero in a tie is chosen by the player |  | part: The game chooses for the players: the hero whom the blow hurts least. Asking would stop every monster move | look-test.js: two heroes equally near |
| Cards that let the player choose a card, monster or treasure |  | part: ghost, hurry, mend, scream and lost treasures: the game chooses, for a lost treasure the least useful one |  |
