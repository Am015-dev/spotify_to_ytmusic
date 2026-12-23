# gloamwar: what is in, what is missing (made by scripts/coverage.py)

### The base game (2011, always): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Regions of the map | 105 | 105 | in | PHOTO |
| Empire strongholds | 8 | 8 | in | BOOK |
| Empire cities | 4 | 4 | in | BOOK |
| Court strongholds | 8 | 8 | in | BOOK |
| Court cities | 2 | 2 | in | BOOK |
| Fortifications | 2 | 2 | in | BOOK |
| Nations of the Empire | 5 | 5 | in | BOOK |
| Nations of the Court | 3 | 3 | in | BOOK |
| Empire foot (skutatoi) | 45 | 45 | in | BOOK |
| Empire elites (cataphracts) | 30 | 30 | in | BOOK |
| Empire leaders (strategoi) | 20 | 20 | in | BOOK |
| Court foot | 72 | 72 | in | BOOK |
| Court elites | 18 | 18 | in | BOOK |
| Court riders (Lamp Wraiths) | 8 | 8 | in | BOOK |
| Units of the Mountain Monks | 15 | 15 | in | BOOK |
| Units of the Chaldon Smiths | 10 | 10 | in | BOOK |
| Units of the Golden City | 20 | 20 | in | BOOK |
| Units of Anatol | 15 | 15 | in | BOOK |
| Units of the Thrakans | 15 | 15 | in | BOOK |
| Units of the Night Throne | 42 | 42 | in | BOOK |
| Units of the Dark Lamp Cult | 18 | 18 | in | BOOK |
| Units of the Salt Corsairs | 30 | 30 | in | BOOK |
| Heroes beside the relic | 7 | 7 | in | BOOK |
| Raised forms of two heroes (one more die each) | 2 | 2 | in | BOOK |
| The last guide | 1 | 1 | in | BOOK |
| Champions of the Court | 3 | 3 | in | BOOK |
| Empire action dice | 6 | 6 | in | BOOK |
| Court action dice | 10 | 10 | in | BOOK |
| Battle dice | 5 | 5 | in | BOOK |
| Empire hero deck | 24 | 24 | in | LIST |
| Empire war deck: army cards | 8 | 8 | in | LIST |
| Empire war deck: levy cards | 16 | 16 | in | LIST |
| Court hero deck | 24 | 24 | in | LIST |
| Court war deck: army cards | 11 | 11 | in | LIST |
| Court war deck: levy cards | 13 | 13 | in | LIST |
| Battle halves of the cards | 96 | 96 | in | LIST |
| Cards that stay on the table | 14 | 14 | in | LIST |
| Standard watch tiles | 16 | 16 | in | FORUM |
| Special watch tiles of the Empire | 4 | 4 | in | BOOK |
| Special watch tiles of the Court | 4 | 4 | in | BOOK |
| Lamps (used by one side, then by the other) | 3 | 3 | in | BOOK |
| Steps of the political track | 4 | 4 | in | BOOK |
| Steps of the relic and corruption track | 12 | 12 | in | BOOK |
| Steps of the last road | 5 | 5 | in | BOOK |
| Boxes for armies too large for a region | 3 | 0 | ours: The badge of a region counts all its figures, so no box is needed | BOOK |
| Tokens of the leading player (three and four players) | 2 | 2 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up: armies, leaders and reserves of every nation |  | in | tools/board-test.js: capital 3/1/1; rules-test.js: units per nation |
| Set-up: track positions, only one Empire nation awake |  | in | rules-test.js: political start steps; active at start |
| Set-up: relic in the monks' valley, hidden, corruption 0, seven heroes |  | in | rules-test.js: companions |
| In the first round the player may name either hero of level 3 as guide |  | in | heroes-test.js: the ranger as guide |
| Free region: no enemy army and no enemy settlement; also a besieged stronghold |  | in | tools/board-test.js: p. 32: an army next door relieves a siege |
| Black borders are never crossed; seas are no regions |  | in | tools/board-test.js: ... are walled off |
| Unconquered: held by the first owner, also when won back or besieged |  | in | tools/board-test.js: p. 32: a captured town raises troops for nobody |
| Six phases: cards, relic, watch, roll, actions, victory |  | in | tools/board-test.js: p. 44: points are counted at the end of the turn only |
| One card from each own deck every round, the first too |  | in | rules-test.js: turn 1: one card from each deck |
| Six cards in hand, the rest goes at once; a deck is not shuffled again |  | in | rules-test.js: hand limit 6 |
| Watch dice: up to the number of heroes with the relic, one is always allowed |  | in | tools/board-test.js: p. 19: one die may always hunt; rules-test.js: hunt allocation |
| At least one watch die when the Empire took dice back |  | in | rules-test.js: at least 1 hunt die after the Empire retrieved one |
| Rolled Watch faces go into the watch box |  | in | rules-test.js: the Watch tile deals one corruption per hunt success |
| A great hero or champion brings a die from the next round, at most 6 and 10; lost with him |  | in | rules-test.js: Zoe Crowned adds an Empire die; Night Court dice max 10 |
| Empire first, then in turn; who has fewer dice may pass; the rest is played out |  | in | rules-test.js: a side with fewer dice left may pass; no pass with as many dice |
| A die may be set aside |  | in | tools/board-test.js: p. 21: a die may be set aside without effect |
| Hero die: relic one step, hide, heroes leave, heroes walk, army with a leader, hero card |  | in | rules-test.js: Character die moves only an army with a strategos |
| Hero die of the Court: all riders and champions, army with a leader, hero card |  | in | tools/board-test.js: p. 24: riders land beside an Empire army |
| March die: two armies one region each, or one attack, or a card |  | in | rules-test.js: Army die moves up to two armies |
| Levy die: one nation one step, troops, a champion, or a card |  | in | rules-test.js: nation at war musters in its free settlements |
| Decree die: draw one card or play any card |  | in | rules-test.js: Event die draws a card |
| Any die: every face, or raise a great hero |  | in | rules-test.js: Will of the Empire is any face |
| Lamp: one a round for each side, then to the Court, then gone |  | in | rules-test.js: a used Lamp changes a die and passes to the Night Court; one Lamp per turn |
| A Lamp never makes the Any face; the Court may make a Watch, never change one |  | in | rules-test.js: Empire Lamp: never to Will of the Empire; a Lamp turned to the Watch |
| Cards: by a Decree die or the die of their kind; condition; as much of the text as possible |  | in | cards-test.js: 96 cards, each three times |
| Cards that stay end when their condition ends |  | in | cards-test.js: 96 cards, each three times |
| A card that strikes all units also takes the leaders of the Empire, not riders and heroes |  | in | rules-test.js: a garrison destroyed by a card |
| Heroes walk alone or in groups as far as the best of them |  | in | tools/board-test.js: p. 24: a group walks as far as its best |
| Heroes stop at a Court stronghold and never pass a siege line |  | in | tools/board-test.js: p. 24: and must stop there |
| Level 0 never moves |  | in | tools/board-test.js: p. 31: a character of level 0 is left behind |
| Riders fly anywhere, not alone into an unbesieged Empire stronghold |  | in | rules-test.js: riders fly anywhere |
| Champions come under the conditions of their cards |  | in | heroes-test.js: Hierax; the Marshal; the Voice |
| Ten units in a region; the rest back to the reserve |  | in | rules-test.js: stack limit 10 |
| Levy: 2 foot, 2 leaders, one of each, or 1 elite; two places |  | in | rules-test.js: one cataphract ends the muster; muster: second skutatos or strategos |
| Levy only for nations at war, in own free settlements, never in a siege |  | in | tools/board-test.js: p. 26: no muster behind besieged walls |
| Riders rise only in strongholds of the Throne |  | in | rules-test.js: Lamp Wraiths only in Throne strongholds |
| Fallen of the Empire are gone, fallen of the Court go back |  | in | rules-test.js: Empire losses are gone |
| A card raises troops of nations not at war and inside a siege |  | in | tools/board-test.js: p. 27: a card may raise troops inside a besieged stronghold |
| An army may be split; no figure twice; leaders never alone |  | in | tools/board-test.js: p. 27 |
| A nation not at war never crosses the border of another |  | in | tools/board-test.js: p. 27, 35 |
| A long march by card picks up and leaves nobody |  | in | cards-test.js: gs07, gs08 |
| Attack with all or part; the rearguard is out of it; nations not at war stay in it |  | in | tools/board-test.js: p. 28 |
| Battle: up to 5 dice, 5 and 6 hit; up to 5 rolls again for leadership |  | in | rules-test.js: field battle: 5s hit; five dice and five strategos re-rolls at most |
| 1 always misses, 6 always hits |  | in | battle-cards-test.js (in cards-test.js) |
| One battle card each a round; attacker first, unseen; lower number first, defender first when equal |  | in | rules-test.js: battle cards by initiative |
| Rest a leader for a card: he does not count this round |  | in | cards-test.js: battle halves |
| First strikes of cards: own dice, no roll again, losses at once |  | in | cards-test.js: battle halves |
| Losses: 1 hit = 1 foot or an elite steps down; 2 hits may take an elite; attacker chooses first |  | in | tools/board-test.js: p. 30 |
| With the last unit leaders and heroes fall |  | in | rules-test.js: Empire strategoi without units fall |
| After a round: stop, or the defender may retreat to a free neighbour with everybody |  | in | tools/board-test.js: p. 31: the whole army retreats |
| The winner may move in with all or part |  | in | tools/board-test.js: p. 31: with all or part of the army |
| City and fortification: only 6 hits in round 1 |  | in | tools/board-test.js: p. 31: a fortification helps whoever defends it |
| Stronghold: before every round fight outside or go behind the walls, 5 units at most |  | in | rules-test.js: stronghold defender may fall back; at most 5 units behind the walls |
| Storm: 6 hits; one round, one more for each elite stepped down |  | in | tools/board-test.js: p. 32: one round |
| Sortie: field battle, a guard may stay, back inside when broken off, no moving in |  | in | tools/board-test.js: p. 32: a sortie |
| Relief from outside; the garrison does not fight and comes out after |  | in | tools/board-test.js: p. 32 |
| More troops may join a siege |  | in | tools/board-test.js: p. 26: more than 10 |
| A place falls when an army enters it or its last defender falls |  | in | rules-test.js: VP count; a garrison destroyed by a card |
| Sleeping nations wake: army in the land, attack, relic declared, fitting hero |  | in | tools/board-test.js: p. 34; heroes-test.js: wakes |
| One step for each attack and each place lost; asleep stops before war |  | in | rules-test.js: sleeping nation cannot reach war; attacked nation wakes |
| Heroes, champions and riders count as at war |  | in | tools/board-test.js: p. 28 |
| Beaten troops may retreat over a border |  | in | tools/board-test.js: p. 35: a nation not at war crosses a border only in retreat |
| The highest level guides; among equals the player chooses, also when the group changes |  | in | tools/board-test.js: p. 37 |
| Only the gift as guide works beside the relic |  | in | heroes-test.js: guides |
| Without heroes the last guide leads |  | in | rules-test.js: no companions left |
| A step of the relic: roll, then the die lies in the watch box; a card puts none there |  | in | rules-test.js: a company move |
| Declare: up to the steps walked, stays hidden; own city or stronghold heals 1 and wakes, every round |  | in | tools/board-test.js: p. 39: resting in a stronghold heals every turn |
| Found: the player moves it, not into an own city or stronghold; hide before the next step |  | in | tools/board-test.js: p. 38 |
| Found: one more tile for each Court stronghold left, passed or entered |  | in | rules-test.js: revealed path; board-test.js: p. 39 |
| Heroes leave: steps walked plus level; inside a siege they stay |  | in | tools/board-test.js: p. 39: heroes who leave the relic inside a besieged stronghold stay there |
| Watch roll: up to 5 dice, 6 finds, +1 for each Empire die in the box, 1 never |  | in | rules-test.js: each Empire die already in the watch box; a hunt roll of 1 always misses |
| One roll again each for stronghold, army, riders |  | in | rules-test.js: a Night Court army in the Company region |
| Watch tile = number of hits; from a stronghold or card 0 |  | in | rules-test.js: the Watch tile deals one corruption per hunt success |
| Damage: card, gift of the guide, one hero falls (guide or by lot), the rest corrupts |  | in | heroes-test.js: one casualty for one tile |
| A new guide may use his gift at once |  | in | heroes-test.js: the other becomes guide and does the same |
| An empty cup takes the standard tiles back |  | in | rules-test.js: drawn Watch tiles stay out |
| Last road: from either gate, in the relic phase; Watch and special tiles into the cup |  | in | rules-test.js: the Unlit Road starts at a gate; Watch tiles come back |
| Last road: a tile for each step; Watch = dice in the box; stop mark; nobody leaves; +1 corruption for standing still |  | in | tools/board-test.js: p. 43; rules-test.js: on the Unlit Road |
| Win at once: 12 corruption or the Furnace; at the end of the round: 10 points or 4 points; in this order |  | in | rules-test.js: 12 corruption; fifth road step; 10 VP wins; Empire wins at 4 VP |
| Four players: who holds which nations and champions |  | in | party-test.js: the nations; the champions |
| Four players: leading player changes every round and decides relic, watch dice and tiles |  | in | party-test.js: the leading player changes every round; the relic phase |
| Four players: order of play, other player first, side by side |  | in | party-test.js: the other player of the Empire first, then in turn |
| Four players: hand of 4; round 1 one card from each deck, later one from a deck of choice; one blind swap |  | in | party-test.js: one card from each deck; four in hand; a swap is offered |
| Four players: only own nations march, fight, rise and step |  | in | party-test.js: a Levy steps only his own nations; cards for one player |
| Four players: the player's sign printed on an event card |  | not public: The book explains the sign, no public list says which cards carry it (searched: card lists, card databases, forum). Our 36 one-player cards follow from the nation or champion the card names. Photograph needed |  |
| Four players: mixed armies, who leads them |  | in | party-test.js: a mixed army; more than ten |
| Four players: elites of Cult and Corsairs lead while the hierophant is in play |  | in | party-test.js: with the hierophant the elites of the Corsairs lead too |
| Three players: one Empire player, never twice in a row the same nation or army |  | in | party-test.js: not the same nation twice running; the same mixed army |
| Three and four players: who of the winning side has won |  | in | party-test.js: the Court: own conquests minus own losses; equal: both |

### The old oak (small set) (2012, on by default in the full war): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Hero card: the old oak | 1 | 1 | in | PHOTO |
| Figure | 1 | 1 | in | PHOTO |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Seven heroes and two raised forms | adds: A Levy die brings him into the whispering wood when the raised lamplighter is in play and a hero stands there; level 0, no leadership | in | oak-test.js: a Levy brings him; level 0, no leadership |
| Only heroes count for card texts | exception: In the wood or a Thrakan region he counts as a hero for event and battle cards | in | oak-test.js: a companion for cards in the wood and among the Thrakans only |
| Each die of a wood card is rolled once | exception: One miss of any of the three wood cards is rolled again | in | oak-test.js: one miss is rolled again |
| Heroes give +1 die in battle | adds: He gives +1 when the defender stands in the wood, the Cult's tower or a Thrakan region | in | oak-test.js: +1 die against an army among the Thrakans |
| Level 0 never moves | exception: Level 2 after the first wood card or wood battle half | in | oak-test.js: asleep he does not walk; awake he walks 2; a battle half of the wood wakes him too |
| The three wood cards | combination: With the hidden peoples: a call of the wood or a march of the wood makes him level 2 | in | peoples-test.js: the walking oak and the wood |
| The three wood cards | combination: With the hidden peoples: his second card | not public: Only the sentence that it exists is public; its text was found nowhere. Photograph needed |  |

### Keepers of the lamps (2012, on by default in the full war, with the council): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dice of the keepers | 3 | 3 | in | BOOK |
| Dice of the lesser champions | 2 | 2 | in | BOOK |
| Figures | 8 | 8 | in | BOOK |
| New heroes: two keepers and the tamed wretch | 3 | 3 | in | PHOTO |
| Other forms of the seven heroes | 7 | 7 | in | PHOTO |
| New lesser champions | 2 | 2 | in | PHOTO |
| Other forms of two champions | 2 | 2 | in | PHOTO |
| Event cards of the Empire | 6 | 6 | in | PHOTO |
| Event cards of the Court | 7 | 7 | in | PHOTO |
| Special event card: it comes back | 1 | 1 | in | PHOTO |
| Watch tiles of the tamed wretch | 4 | 4 | in | BOOK |
| Lamps with their keepers | 3 | 3 | in | BOOK |
| Tokens: one free action of the Court | 2 | 2 | in | BOOK |
| Marker: the thing below awake or asleep | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Twelve cards more, one replaces hero card 17 of the Court; two wretch tiles into the cup; either hero of level 3 may guide from the start | in | keepers-test.js: set-up |
| Each die is used | adds: Special dice are rolled with the others; of several one result is chosen, the rest rest; a Watch face must be chosen | in | keepers-test.js: special dice |
| Both roll and act | adds: When both must choose: who rolled more dice chooses first, the Empire when equal | in | keepers-test.js: special dice |
| Only the Court has Watch faces | exception: A Watch face of a keeper's die goes into the watch box and is no action | in | keepers-test.js: special dice |
| Six faces | adds: New faces: draw a card; use the thing below; leave the game after use | in | keepers-test.js: special dice |
| Pass with fewer dice | adds: A chosen special die counts for passing and as "any die" | in | keepers-test.js: special dice |
| Lamps change any die | exception: A Lamp never changes a special die | in | keepers-test.js: the three Lamps |
| A used die comes back | exception: A die with the leave sign is gone when the raised lamplighter (Empire) or the marshal (Court) is in play as the dice come back | in | keepers-test.js: special dice |
| A die in the box forces one watch die | exception: A keeper's Watch die in the box does not | in | keepers-test.js: special dice |
| Three equal Lamps | adds: Each Lamp has its keeper; when used for a die the player names which one | in | keepers-test.js: the three Lamps |
| One Lamp a round | exception: A keeper's gift is used besides that limit; then the Lamp goes to the Court | in | keepers-test.js: the first keeper |
| Heroes of the monks | adds: First keeper: Levy die, Throne or Monks at war, Lychnia unconquered; level 0 and leadership 2; his die; elites there lead too; his Lamp keeps a die just used (not Any) | in | keepers-test.js: the first keeper |
| Heroes of the monks | adds: Second keeper in Argyra, same conditions; troops may rise there in a siege; her Lamp takes a drawn standard Watch tile out of the game and draws again | in: Asked only when the Watch tile would do something | keepers-test.js: the second keeper |
| A hero of level 0 | exception: Both count as level 3 for battle cards; both fall when their stronghold is lost | in | keepers-test.js: the second keeper |
| The lamplighter | replaces: May be taken in another form: his die when he guides and an Empire die came back from the box (also in round 1); his Lamp and any die bring the nation where he stands to war | in | keepers-test.js: the other lamplighter |
| The last guide comes when the relic is alone | exception: A wretch tile brings him tame: he guides, level of the best hero, tile 0; gone when declared in an own city or stronghold or sent away: then the special card lies on the table | in | keepers-test.js: the tame wretch |
| Watch dice by heroes | adds: The tame wretch counts and may fall like a hero | in | keepers-test.js: the tame wretch |
| Champions | adds: The thing below: Levy die, in its hall; one Throne unit there; Monks and Smiths one step; leadership 3, +2 dice; asleep level 0, awake level 2 | in | keepers-test.js: the lesser champions |
| Hall of the thing | adds: Relic declared or found into, out of or through its region: one more tile; a Watch tile kills it and the guide | in | keepers-test.js: the lesser champions |
| Any die, hero die | adds: The Empire puts it to sleep with an Any die, or a hero die with the lamplighter there; outside its hall it dies | in | keepers-test.js: the lesser champions |
| Champions | adds: The lieutenant: Throne at war, Phasma Pass unconquered, no black marshal; Levy die in his army: one foot or foot to elite; his die leaves when the black marshal comes | in | keepers-test.js: the lesser champions |
| The voice comes late | replaces: His other form comes when the Empire has 1 point: one storm round more without an elite; once a round a Levy die counts as a hero die for his army | in | keepers-test.js: the other voice |
| The marshal comes to an army | replaces: His other form comes to the relic unless it is in an own stronghold; draws after hero cards beside the relic; follows when it is declared; may become the other form once | in | keepers-test.js: the other marshal |
| A champion lets the lamplighter rise | exception: The two lesser ones, and the other marshal, do not count | in | keepers-test.js: the lesser champions |
| Seven heroes start beside the relic | adds: Council (choice): other forms, secret until seen; five of them may start at home; then the Court gets one or two tokens: move riders and champions, or one nation one step | in: A hill boy lost in a battle turns up next door: the Empire says where | keepers-test.js: the council |
| Two sides | combination: Three and four players: who holds the new figures and chooses the dice | in | keepers-test.js: three and four players |

### The hidden peoples (2016, on by default in the full war): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dice of the peoples | 2 | 2 | in | BOOK |
| Figures: the drowned | 8 | 8 | in | LIST |
| Figures: the eagles | 8 | 8 | in | LIST |
| Figures: the wood | 8 | 8 | in | LIST |
| Figures: the fire-ships | 8 | 8 | in | LIST |
| Figures: the hill tribes | 8 | 8 | in | LIST |
| Figures: the spiders | 8 | 8 | in | LIST |
| Cards of the peoples, Empire | 20 | 20 | in: All 20 are in with their text | LIST |
| Cards of the peoples, Court | 20 | 20 | in: All 20 are in with their text | LIST |
| Signs on five Empire and five Court cards of the peoples (which die plays them) | 10 | 0 | not public: In no public list; ours: the Decree die and the face that fits the card. Photograph needed | LIST |
| Call cards, Empire | 6 | 6 | in | LIST |
| Call cards, Court | 6 | 6 | in | LIST |
| Event cards that replace, Empire | 6 | 6 | in | LIST |
| Event cards that replace, Court | 3 | 3 | in | LIST |
| Second card of the old oak | 1 | 0 | not public: Only two of its lines are public | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Two decks each | adds: Six hero cards of the Empire and three of the Court are replaced; a third deck of 20 each; one card more each round | in | peoples-test.js: set-up, third deck, dice |
| Six cards in hand | exception: Cards of the peoples do not count; four of them at most; that deck is shuffled again | in | peoples-test.js: set-up, third deck, dice |
| A card needs its die | adds: They are played by the people's die, a Decree die or the die of their sign | in | peoples-test.js: set-up, third deck, dice |
| Dice | adds: Each side gets a people's die the round after its first people came; it leaves with the last one; only for peoples, counts only for passing; the Court has a Watch face and a free face | in | peoples-test.js: set-up, third deck, dice |
| Levy die | adds: Brings a people when its condition is met | in | peoples-test.js: entry |
| Units and heroes | exception: People's figures are neither: no strength, no stack, no control, no track, armies pass them | in | peoples-test.js: figures and armies |
| Battle cards from the hand | adds: Call cards: two for each people that can reach the battle; again every round; blocked like battle cards | in: Fresh men from the ships: the best two units of the chosen region come | peoples-test.js: calls in a battle |
| Fallen of the Empire are gone | adds: Also its peoples; those of the Court come back | in | peoples-test.js: figures and armies |
| The drowned | adds: The ranger near the dark door; 2 figures; he and his friends walk with them; a figure for each step and each attack of 3 dice, 4+; the beaten must retreat | in | peoples-test.js: entry, cards of the Empire |
| The eagles | adds: Relic not at home or lamplighter raised; 2 figures; fly anywhere; called from 4 regions | in | peoples-test.js: entry, cards of the Empire |
| The wood | adds: Hierophant in play and a hero or the relic in the wood; a chain of figures; attack 3 dice, 4+; an empty tower kills the hierophant | in | peoples-test.js: entry, cards of the Empire |
| The fire-ships | adds: Corsairs at war; 3 figures; coast, Golden City and the ford fortress; carry two units each, 4 regions or 2 and attack; 5 in a region | in: The player says how many go along with an army; the computer takes all when most of the army goes | peoples-test.js: who goes along is the player's choice |
| The hill tribes | adds: Hierophant in play; 2 in each town of the Cult; 2 regions alone, or with an army; 3 in a region | in: The player says how many go along with an army; the computer takes all when most of the army goes | peoples-test.js: who goes along is the player's choice |
| The spiders | adds: Relic not at home; 1 in the black wood and 1 at the pass; 2 regions, or with an army | in: The player says how many go along with an army; the computer takes all when most of the army goes | peoples-test.js: who goes along is the player's choice |
| Who is out | adds: A people without figures or without its home is out; its cards do nothing | in | peoples-test.js: figures and armies |
| Two sides | combination: Three players a hand of 3; the leading player draws; both may use the die | in: Each player his own hand of 3; the leading player draws and may hand one on | peoples-test.js: three and four players |
| Both boxes | combination: With the keepers of the lamps: both set-ups together | in | peoples-test.js: whole games by the computer |

### Straight to the Furnace (joke cards) (2016, off: a joke that can end the war; offered under its own heading, All extras leaves it out): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card of the eagles, Empire | 1 | 1 | in | LIST |
| Answer card, Court | 1 | 1 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| The relic walks | adds: Only with the hidden peoples: an eagle beside the hidden relic is given up and the relic lies in the Furnace; the Empire wins unless the Court has a good reason against it | in: Against the computer: it finds a good reason one half of the time | small-test.js |
| Hands are secret | adds: The Court looks at the hand and takes one eagle card out of the game; if it is the other joke card it wins | in | small-test.js |

### The fallen smithy (2021, on by default in the full war, with the two more cities): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Tile for three regions | 1 | 1 | in | BOOK |
| Walls of the fallen stronghold | 1 | 1 | in | BOOK |
| City tiles (choice) | 2 | 2 | in | BOOK |
| Cards that replace, Empire | 4 | 4 | in | BOOK |
| Cards that replace, Court | 2 | 2 | in | BOOK |
| Other forms of the smith | 2 | 2 | in: The second one with the council of the keepers | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Map | replaces: Sideros is a stronghold of the Throne; it gives the Court no points, the Empire 2 | in | smithy-test.js: map, 2 points for the Empire, 0 for the Court |
| Map | replaces: Hydrea is a fortification without nation; Chalkeia is a city | in | smithy-test.js: Brightwater: neutral fort; Ironreach: Chaldon city |
| Set-up | replaces: Smiths: 2 foot in Dytika, 2 foot and a leader in Chalkeia; Anatol: 2 foot and a leader in Pontika; Throne: 2 foot in Sideros | in | smithy-test.js: units in the five regions |
| Smiths asleep | replaces: They are awake from the start | in | smithy-test.js: df awake |
| The smith calls his people at home | replaces: He does so in Chalkeia or Dytika | in | smithy-test.js: gift of the smith |
| Four Empire cards | replaces: They look to Chalkeia, Dytika and the regions beside Hydrea | in | smithy-test.js: dc17, ds04, ds19, ds22 |
| Two Court cards | replaces: They may raise in Sideros, or in the eastern woods | in | smithy-test.js: gs20, gs22 |
| Towns | adds: Choice: Dytika and the southern steppe town are cities | in | smithy-test.js: towns |
| Heroes at home | combination: With the council: the smith starts in Chalkeia or Dytika | in | keepers-test.js: two homes to choose from |
| Governors | combination: With the five governors: those of the Smiths and of Hydrea are not used, two cards stay | in | gov-test.js |

### The five governors (2023, on by default in the full war): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Dice of the governors | 2 | 2 | in | BOOK |
| Governors, awake | 5 | 5 | ours: All five cards seen on a public photo (23 Dec). Read and built: how each wakes, level, leadership, strength, first gift, the die face of the second. Hard to read or hidden, filled by us: levels of Dendropolis and Agrinia (2), the 3 of Agrinia's leadership, the end of the second gift of Sideros, Hydrea and Agrinia | PHOTO |
| Governors, corrupted | 5 | 5 | ours: All five cards seen on a public photo (23 Dec) and built. Hidden behind another card: the end of the second weakness of Hydrea; ours: the Court gives up its card, the Empire's is cancelled | PHOTO |
| Dark warlords | 3 | 3 | ours: Throne and Corsairs read and built. The card of the Cult's warlord is too blurred: when he comes, his 2 and 2, his battle gift and what he does in the hunt are ours | PHOTO |
| Figures | 13 | 13 | in | PHOTO |
| Event cards of the Empire | 10 | 1 | not public: 1 of 10 readable (the new hero card) and built. The words of 3 new and 6 replaced ones are not public (searched 22 and 23 Dec: publisher refuses programs, rule sites, reviews, shops): the old cards stay | PHOTO |
| Event cards of the Court | 9 | 1 | not public: 1 of 9 readable (war card 18, replaced) and built. The words of 4 new and 4 replaced ones are not public (searched as above): the old cards stay | PHOTO |
| Watch tiles with a crown | 2 | 2 | in | BOOK |
| Governor tokens | 5 | 5 | in | BOOK |
| Board of their corruption | 1 | 1 | in | PHOTO |
| Stronghold tile of a corrupted governor | 1 | 1 | in | BOOK |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Set-up | adds: Five governors stand as leaders in Hydrea, Sideros, Chrysopolis, Agrinia and Dendropolis; 11 cards replaced, 8 added; two crown tiles in the cup | ours: Governors and tiles as published; of the cards one is replaced and one added, the other 17 are not public | gov-test.js |
| Dice | adds: A governor's die for each side the round after its first governor or warlord; then one die is put away after the roll, Court first; Watch faces may not be put away except on that die | in | gov-test.js |
| Watch box | exception: The Court's governor's die is never laid into it before the roll | in | gov-test.js |
| Lamps | adds: A Lamp may change this die; not in the round of a governor token | in | gov-test.js |
| A Court action | adds: Takes a Watch die out of the box (at least 2 there, the Empire still has a die): draws as many tiles as Watch dice stay, 3 at most, lays one hidden on a governor | in | gov-test.js |
| Tiles | exception: Watch and special tiles are drawn again; a crown tile is laid open and counts 0; no card changes these draws | in | gov-test.js |
| Governor lost | adds: Tiles reach his number: corrupted, highest tile out of the game, level 0, his weakness counts | in | gov-test.js |
| Governor awake | adds: Levy die or any face of the die, nation active (Dendropolis: at war), his place not taken: a hero with two gifts; tiles back into the cup | in | gov-test.js |
| Tiles away | adds: A fitting hero beside him when his nation wakes or steps: one tile back | in | gov-test.js |
| Corrupted governor away | adds: A fitting hero beside him and a hero die | in | gov-test.js |
| Tokens | adds: Once a game: turn the die to the face of his second gift | in | gov-test.js |
| Champions | adds: Dark warlords: one for each Court nation; Levy die or their die; level and leadership; do not let the lamplighter rise; one battle gift | in | gov-test.js |
| A battle card has its effect | exception: A gift takes the place of the effect of a card that could be played | in | gov-test.js |
| Two sides | combination: Three and four players: who wakes, who corrupts, in turn | in | gov-test.js |
| With other boxes | combination: Dismay tokens; special and people's dice are never put away; dice of the warlord of despair do not count | in | gov-test.js |
| Choice for contests | adds: Open tiles; stop drawing early and keep the last; no governor tokens beside keepers or peoples. A switch of its own, off at first | in | gov-test.js |

### The seeing glass (small set) (2023, on by default in the full war): complete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Card of the Empire | 1 | 1 | in | LIST |
| Card of the Court | 1 | 1 | in | LIST |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Decks are secret | adds: Top three cards of a Court deck: one away, one shuffled in, one back on top; then draw a card | in | small-test.js |
| Leaders roll again | adds: Battle half: the crowned ranger or an awake governor rests: the Court has no roll again | in: The awake governor is in with that box (gov-test.js) | small-test.js |
| Hands are secret | adds: The Court holds the capital (or its governor is corrupted): it sees the hand, one card back into its deck, or away when the second glass is in play; draws when the first is | in: The second glass is one of the governors' cards whose words are not public: the seen card always goes back into the deck | small-test.js |
| Leaders roll again | adds: Battle half: up to 5 rider leadership rests, the Empire has as much less | in | small-test.js |

### Towers and catapults (2026, on by default in the full war): incomplete

| Thing | Published | Ours | State | Source |
|---|---|---|---|---|
| Siege towers | 6 | 6 | in | GUIDE |
| Catapults | 6 | 6 | in | GUIDE |
| Dice of the brave deed | 3 | 3 | ours: Three dice as published. Public is only that they strike, protect or ask for a sacrifice; the six faces (2, 2, 1, 1 blank) are ours | GUIDE |
| Despair markers | 12 | 12 | in | GUIDE |
| Friendship tokens (second side: seeing glass) | 2 | 0 | not public: Known: the Empire uses one, then it is a seeing token of the Court. What either side gets is not public (searched 22 and 23 Dec; the publisher's page refuses programs). Not in the game, not replaced | GUIDE |
| Event cards | 2 | 0 | not public: Their words are not public (searched as above). Not in the game | GUIDE |
| Card of the brave deed | 1 | 1 | ours: Its rule is public and built (window "Who dares the deed?"); the printed words are not | GUIDE |
| Small set with it: event card and hero card | 2 | 0 | not public: Its words are not public (searched as above). Not in the game | GUIDE |

| Rule | Change by this box | State | Test |
|---|---|---|---|
| Levy die | adds: An engine rises where a siege is: as the whole action, or half of it beside a foot or a rider | in | siege-test.js |
| Units | exception: Engines are no units: no strength, no losses; they leave when the siege ends | in | siege-test.js |
| Leaders roll again | adds: A tower: one roll again in a storm, also without leaders | in | siege-test.js |
| One round more for an elite | exception: A tower may be given up instead | in | siege-test.js |
| A storm ends | adds: Each catapult leaves a despair marker, 5 in a region at most; they go when the siege ends | in | siege-test.js |
| A 1 always misses | exception: A despair marker turns a 1 into a 6 in a later storm or sortie | in | siege-test.js |
| Attack by a battle | adds: A catapult is given up: battle dice by the markers there, no cards, no answer | ours: Public: the catapult goes, dice by the markers, no cards, no answer. Ours: it needs a 6 like every throw at walls, and the markers stay | siege-test.js |
| A battle card each round | adds: A brave deed takes its place: leaders and heroes of the garrison leave the army for up to 3 special dice; it lasts for later rounds of the storm | ours: Public and built: who leaves the army, dice by leadership up to 3, never rolled again, not counted for the limit, it lasts, cards from the next round on. Ours: the faces | siege-test.js |
| Tokens | adds: Used by the Empire they become a gift for the Court | not public: What they give is not public: not in the game |  |
