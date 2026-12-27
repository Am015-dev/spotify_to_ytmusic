# A newcomer plays box C and box D (27 Dec)

| Game | Screen | Heroes | End |
|---|---|---|---|
| C 1 The Long Way Up | laptop, flat | Lisk, Normal | lost in turn 12, at the hollow |
| C 2 The Cold Throne | phone, 3D | Casimir, Grete, Normal | lost in turn 23, the Quiet Man had come |
| D 1 Where Are My Boots? (long story) | phone, flat | Ottilie, Thea, Normal | lost, turn 20 |
| D 1 again | phone, flat | Ottilie, Thea, Florian, Ambros, Easy | won, turn 14 |
| D 2 Something Small and Brass (long story) | phone, flat | the same four, Easy | lost, turn 23, the Gale at 9 of 10 |
| D 2 alone | laptop, flat | Ambros, Thea, Florian, Easy | won, turn 20 |
| D 3 Two of Everybody | laptop, 3D | Florian, Silke, Normal | **not finished**: stopped in turn 7, 3D needs up to 25 seconds a move on this machine |
| D 3 again | laptop, flat | the same two, Easy | lost, turn 20, 1 of 3 pairs |

Town and shop between the D games: gave gold away, looked at a thing to sell, bought level 2 for Ambros.

Taps were real taps and clicks. The early screens I chose by eye; inside the adventures the companion brain chose the moves and the finger did them, so dead ends that only a strange move finds are not covered.
Effects were compared with `content/c.json` and `content/box-d.json`. No code was changed.

## Faults, worst first
| No | Fault | How to get there | Expected | Picture |
|---|---|---|---|---|
| 1 | **Level 2 costs nothing.** "Spend 5 of 5 experience", then 5 of 5 are still there and the next encounter is bought off with them. `engine.js` 445 calls `pay(G)` without the price, so nothing is paid. Seen at the table in box C; run again in node with three heroes, one of them in a box A game: 5 before, 5 after. | Throw a 20 with 5 experience, "Go up to level 2" | 5 experience are gone, as the text says | 1-level-is-free |
| 2 | **Phone: with both boxes on, the way into The Four Quarrels is cut and Back is off the screen** (365 to 453 and 453 to 516 of 402). The bar does not slide. | Boxes and cards, All expansions, Back, The mountain | Every button in full | 2-8-9-phone |
| 3 | **Won ending says Tinder is alive when Tinder was beaten.** Text "Tinder sneezes, and a hedge is gone", and Tinder stands in the picture. The hero who fell stands there too. | D 2, let the Gale beat Tinder, then beat the Gale | An ending for each case; Tinder decides what comes later | 3-6-laptop |
| 4 | **"What did it" names the wrong thing** in 4 of 5 lost games. It takes the last loss of any hero (`stat.last`), not what felled the one who is down. | Lose with two or more heroes, another hero is hit last | What felled that hero | 4-wrong-cause |
| 5 | **A new monster's card shows only its first line.** Grubber Bowman: "cowers and does nothing", then it shoots for 2. Ten Thousand Legs hides its poison, Well Spirit its wave. (`showing.js` 14 uses `M.o[0]`.) | C, any new tile | All lines, or the one that is about to happen | 5-first-line-only |
| 6 | **The chance to hit forgets a good or a poor eye.** "8 or more hits, 65%" with a good eye; two dice make it 88%. With a poor eye it would be 42%. | D, use A Steady Hand or It Clears Up, then choose a blow | The true chance, and why | 3-6-laptop |
| 7 | **Laptop: the bottom of the cards is cut** (the line with the damage is missing on three of five) **and the hand lies over the board.** In the town two tiles start under the cards; in D 2 the lower half of the start tile does. The board can be dragged, nothing says so. | D 3 or D 2 at 2048x1085 | Cards readable without a touch, my first choices in sight | 7-10-laptop |
| 8 | **Shop: the choice for level 2 has no numbers and no price.** The Whole Swarm is +6, 3 damage, but only "A miss does 1" is shown. One touch spends 1000 gold, without a word afterwards. | Town, a hero with 1000 gold, Level 2 | Attack, damage and price, as at the table | 2-8-9-phone |
| 9 | **Phone: a card touched on the rug hides the heroes and stays.** The upper row of heroes lies under it. Touching the big card or the rug does not close it; the same card again, a hero of the lower row or a seat button does. Surprise me, Strong hand and Guest vanish meanwhile. | Who goes in, touch a card of the lower row | Any touch elsewhere closes it | 2-8-9-phone |
| 10 | **A place for one hero does not follow my choice.** I choose Lisk and "I play"; it still says "Only Berta goes in" until Berta stays home. Normal shows 2 surges, the game gives 1. | C 1, choose another hero | My last choice goes in, the bottles show 1 | 7-10-laptop |
| 11 | A Steady Hand says "Every turn" and wears the badge "once". By content it is not turned down. | D with Florian | Badge "every turn" | |
| 12 | Encounters that hit nobody end in silence (Elbows Everywhere, The Chimneys Burst): did it work? | C, no monster next to me, no red crack | "Nobody is hit" | |
| 13 | The story speaks of heroes who are not there: Ottilie talks in D 2 without being in the team, and C 1 always tells of Lisk. | Go with other heroes | A hero of the team, or a teller from outside | |
| 14 | Phone: the goal note grows to four lines when Take back or Show again appears and lies over the first monster note. | D 1 with a monster of mine | Notes free | |
| 15 | Small on the phone: gold and state chips 56x26, surges 62x32, tile and encounter piles 38 wide. | Any adventure | 44 or more | |
| 16 | "Swept off to another place" is also said when I walk one tile by my own card (Static). | D with Ottilie, hit, go 1 tile | "goes 1 tile" | |
| 17 | The chance to hit never says why a number differs from the card: Moss Troll armour 12, thrown against 4; +6 on the card, +8 thrown. The numbers are right (Purple Glow, narrow tile, Cat's Eye Band). | C with Lisk | One line: armour 12, less 4, less 4 | |
| 18 | The treasure of a beaten monster comes only after the second blow and looks as if the second one had left it. | C 2, A Blade in Each Hand | Treasure at once, or "from the Cutter" | |
| 19 | A companion spends 5 of the common experience without asking, and it says "Your experience". | Any, 5 experience, companion draws a hard card | "Our experience", or a question | |
| 20 | Which five cards go with the hero is not marked: two rows (phone) or two halves (laptop) look alike. | Who goes in | A name on each half | |
| 21 | Rubbing off Grandmother's Mark with 1 hit point left knocks the hero down, without a warning. | C, the mark, 1 hit point | "You would be down" | |
| 22 | The boxes are off at first, and the map does not say that there are more. | First start | A hint on the map | |
| 23 | Box C counts 1, 2, 3, 4, 7, 8, 10, 12, 13 and says "Nine adventures": it looks as if four were missing. | Map of the Range | 1 to 9, or a word why | |
| 24 | Double marks: "Who is who?.", "Heads!.", "What Was That?." | D 3, D 1, C 2 | One mark | |
| 25 | "Play it alone" reads like a game for one hero; it means outside the long story. | Map of the Quarrels | "Only this one" | |

## Looked for and not found
- No error in the console and no failed file in any of the games; only slow-drawing notes in 3D from this machine, which has no graphics card.
- No dead end: every move the game offered could be tapped, the longest after two pulls of the board.
- Numbers and effects of the monsters, encounters and treasures I met agree with the content files, apart from 1 and 11.
