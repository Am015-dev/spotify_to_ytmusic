# Clockwork Cadets: the rules in our words
Sources: "rule book" (field guide 16 pages, practice book 12 pages, ten mission files of 4 or 8 pages), "photo" (every card, tile and strip), "fan answers" (unofficial question list; the file is called v1.2, its title says v1.0; written with the publisher's help). Our words, their numbers.
Play starts: **mission 1, The Boiler Heart**, printed map, printed 5 health (Easy: printed 7), 4 suits (2 to 4 seats, empty seats are played by partners), double draft first. The practice yard (mission 0) is the box's own first lesson.

## The aim
2 to 4 cadets play together against the box. Each mission has its own goal and its own way to lose. Suits cannot be destroyed. No solo game is printed: one person plays with partners or plays several suits.

## A round
1. **Draft.** The first player shows 5 command cards. In turn order everybody takes 1 until 4 are taken (3 cadets: the first takes 2; 2 cadets: 2 each). The rest is discarded. In the first round of missions 1 to 10: 10 cards, exactly 2 each, whatever the number of cadets.
2. **Sand glass** (about 40 seconds): not in the yard; in mission 1 from the moment the heart has left the school; always from mission 2 on. Only taking is timed. Time up: everybody who still gets a card gets one by chance. That card may be slotted or scrapped as usual.
3. **Programme.** Every taken card is slotted or scrapped now, none is kept.
4. **Lines.** In turn order each cadet does the own line, slot 1 to 6. Empty slots are skipped. Every card must be done.
5. **Beetles** walk, new ones come, then they attack; the mission says how.
6. **Danger phase** where the mission has one (king, slag).
7. The first player moves on by one. The very first one is rolled with the rune die.

## The line, 6 slots
- New card on an empty slot; same element: on top of the stack, the top card counts, its level is the number of cards. 3 cards at most: a 4th pushes the lowest one out. Other element: the old stack is discarded.
- A slot with a fault takes no card and cannot be swapped by scrap. Its cards stay below and work again after the repair.
- **Scrap** a card just taken: coal or steel repairs 1 damage; spark or cam lets two whole slots change places (one may be empty). You may scrap for nothing. Cards already in the line cannot be scrapped. In the yard scrapping comes with the beetles.
- Elements: coal red, cam green, steel blue, spark yellow. 12 kinds of card, 6 of each: `content/command.json`.

## Walking
- Spaces touch on 4 sides. **Within n** counts slanting steps as 1. Suits never walk off the board; the rest of the move is lost.
- Walking onto a beetle tramples it: it falls and counts.
- **Shoving**: a suit in the way is moved on one space, and another one behind it too. If the last one cannot move, nobody moves. The heart is shoved the same way. The king cannot be shoved. The shoved one keeps its facing.
- **Towing**: a suit or the heart beside you (not in front) comes along: it costs 2 moves of the same card and brings both 1 space; it ends where you stood, facing as before. What is left of the move must be walked. You cannot refuse to be towed.
- **Oil**: whoever comes onto it goes on in the same direction until off it or stopped. Suits and the heart trample beetles and shove suits on the way; beetles are stopped by beetles. A shoved piece slides alone. A towed piece follows one space behind and may rest on the oil. The slide costs no moves.
- **Repair pad**: each time a suit comes onto it, it may repair 1.
- **Rune spaces**: beetles come from here. A suit or beetle on it blocks that. In missions with the king or gates, coming onto one switches that colour off.
- **Rocks** stop everybody and the saws, as the edge does. **Spikes**: a suit or the heart that runs or is shoved into them takes 1 damage. The heart also loses 1 when it is shoved against the slag. **Lava**: a suit stops there and takes 1 damage each time it comes onto such a space; standing and turning is free. The heart loses 1 on it. Beetles do not mind lava, spikes or gates; the slag is a wall for them.
- **Rune gate**: stops suits while its rune is on. Any suit passing switches the rune on again. A move card of the gate's colour always passes (Furnace Dash red, Side Step green, Lance Run blue, Full Tilt yellow). The heart passes freely.

## Hitting
1 damage fells a beetle. Attack cards never hurt suits or the heart; they break glass hearts only where the mission says so. Only Saw Throw needs a free line; rocks, suits, the heart and the king stop it. Beetles and the king never hurt glass. Every beetle felled counts on the counter, whoever did it, also by trampling, the heart, the slag or the king. 5 kills = 1 gear, 15 at most.

## Damage
- About to take damage, one after another: throw away a **Spare Boiler** on top of a whole slot (all this damage is off, every target within its level is hit), or hand in beetles held by **Lance Run** (1 less each), then draw the rest one by one, each done before the next.
- **Fault** (slot card): do it now, then roll the number die: it covers that slot; an older fault there is discarded. From now on it is done each round in its place. **Glitch**: do it, discard. **System**: lies beside the line and lasts.
- Beetles: 1 damage for each beetle on the 4 sides, cadet by cadet in turn order; what one card changes counts for the next cadet. The heart comes last.
- 20 kinds, 49 cards; the deck starts with 38 and grows by mission: `content/damage.json`.
- Carrying a glass piece and hurt: before the card is drawn it falls. Rune die: that side. A suit with free hands there catches it, a beetle may stand on it. Off the board, rock, full hands: you keep it.

## Gears, plans, overdrive
Plans wait face down until the team has the printed number of gears; using them costs no gears. Mission 1: 1 plan each, mission 2: 2, from mission 3: choose 2 of all unlocked so far. Used once / always on / a card for the line (cards of its element may go under it, 3 in all). 40 plans: `content/cadets.json`. At 15 gears every cadet has an own overdrive before the line, every round.

## The Tin King (missions 3, 6, 10)
2 x 2 spaces, 8 spaces touch him. His line has 4 slots: coal, cam, steel, spark. In the danger phase he does them in this order, an empty slot does its printed small order. Then 2 of his 24 cards are drawn, the team puts 1 on its colour, the other is discarded. When a slot with 3 cards is carried out, the mission is lost (so there is one round left to stop him). He tramples beetles (they count), shoves suits, does not slide, does not pass rocks. Two ways equally near: the team chooses.
**Rune shields**: 4 colours, all on at first. A shield that is on stops every hit of its element. A step on that rune switches it off, one hit switches it on. Plans have no element: choose a colour that is off. Shields and gates of one colour are the same switch.

## The missions
Maps, starts, beetles and numbers: `content/missions.json` and `content/tiles.json`. Easy = the printed easier version of each mission. Every rule of a mission stands in its `rules` line there.

## Where the sources leave a choice, and what we took
| Point | Sources | We took |
|---|---|---|
| Suits sliding on oil into a suit | book: stops; fan answers: book is wrong, it shoves | shoves |
| Compass of mission 5 | first print wrong; later print and fan answers: blue and green lie along the lane | along the lane |
| Mission 8, which runes are off | book: all; fan answers: only those under a suit | only those under a suit |
| A swapping plan with 5 or 7 gears (Dorrit, mission 6) | fan answers: 7 | 7 |
| New damage cards in mission 1 | book mentions them; fan answers: misprint, first in mission 2 | none in mission 1 |
| Slag of mission 5, first step | "becomes active at the end of round 3"; the mission 9 page calls the danger phase the end of the round | danger phase of round 3 |
| Slag of mission 5, first place | picture: drawn over the last row; text: next to the bottom of the board | next to the board |
| Leaping Arc after a glass heart or the king | card: "if a beetle falls" | the arc ends |
| Stray Beam and Bad Smell | "all suits" | all others, not the own one |
| The heart slides on oil into a suit | book: stops; fan answers speak of suits only; shoving chains go through the heart | shoves it, like a suit |
| Several damage at once and Spare Boiler | fan answers: takes all of it away | all of it |
| Big Drumfire, Powder Jump "pick a direction" | not said if slanting | 4 ways; Drumfire is not stopped by rocks (the card names no block, Saw Throw does) |
| Suit walking into spikes with moves left | "runs into the wall: 1 damage" | 1 damage, the rest of the move is lost |
| Long Hook, Thunder Leap | "nearest space beside" | put there directly, nothing on the way is touched; a beetle there is trampled |
| Shoved through a gate by a move card of its colour | not said | passes too |
| Beetle held by Lance Run when a new card is laid on it | not said | lost |
| A piece dropped by a suit | no space free | stays with the suit |
Confirmed twice (book and photo or fan answers): everything else. Nothing is guessed beyond this table.
