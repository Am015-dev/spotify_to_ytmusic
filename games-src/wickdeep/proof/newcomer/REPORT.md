# Newcomer test of Wickdeep, 27 Dec

**Result:** no dead end and no wrong number in the fights I followed. The worst: on the phone a foe's note covers half of every instruction in the first game, and the first adventure promises 6 XP and gold but pays nothing. No code was changed.

**How:** a build of today (e5811ddd), real taps at 402x724 and real clicks at 2048x1085. I played the first room by hand; after that a script tapped the moves of the game's own planner, and I read every message, many screens and the event log. One choice on the laptop (two cards after a cancelled rest) was made by a call.
Played on both sizes: the first game (3 rooms, all won) and adventure 1, The Causeway (won; phone 2 heroes, laptop 3). Phone only: adventure 2, Under the Wall (won in round 7). **Several boxes were not possible:** "Boxes and cards" offers the base box only; both extra adventures are marked missing.

## Faults, worst first
| # | Where and how to get there | What happens | What I expected | Picture |
|--:|---|---|---|---|
| 1 | Phone, "First game: learn while you play", all rooms. | **The note "Mire Rat acts at 53" lies on the left half of the instruction.** Readable is "ne card, the bottom of the other." or "ur card to hit Mire Rat 6." It covers it in nearly every step. The full adventures do not have this. | The note somewhere else; the instruction always free. | 1 |
| 2 | Adventure 1: briefing on the laptop, then win. | **"Coins worth 2g, win bonus 6 XP", and the top bar repeats it. At the end: "+0 XP, +0 gold"**, in two windows, under "Perfect!", though I had picked up coins. It is a rule of the first adventures (`noXp`, `noGold`, pub.js:20 and 28), but nobody says so. Adventure 2 pays gold, still no XP. | "This one is for practice: no XP, no gold", before and after. | 2 |
| 3 | Laptop, any room, last foe beaten. | **"No monsters in sight. Open a door to reveal the next room."** There is no door: the lesson rooms and adventure 1 have one room, and the goal is met (ui14.js:98). | Only when a closed door is left. | 3 |
| 4 | Phone, briefing. | **"New in this scenario", the rules for this adventure, starts under the Enter button.** I would tap Enter without seeing that there is more. The danger level sits even lower. | New rules above the goal, or a sign to scroll. | 5 |
| 5 | Phone, choosing cards. | Short words nobody can guess: "Friend 4", "Foe hits 3", "area", "All +1", "2 damage", "Stuck", "Clapper back". The full sentence comes only after both cards are played. | The sentence before I choose, on the first tap. | 4 |
| 6 | Phone, 4 or fewer cards in hand; two heroes. | Titles are cut ("Hooked Lant", "Lantern Swin"). The chosen card's name runs into the "2nd, empty" box. | Whole titles. | 4 |
| 7 | Adventure 2, phone, rounds 2 and 6: a foe has its turn but cannot hit (one was disarmed by me). | The strip announces "Saltknife: hits for 2 from 2 away, 2 targets", then nothing happens and the next turn begins. I saw no line that says why. | "Saltknife 9 is disarmed: no attack." or "No hero in reach." | |
| 8 | First game, second room. | Lights Out and Hooked Lantern have **other powers under the same name** than one room earlier (Attack 3, Muddle; now Attack 2, Disarm, lost after use). They are the next version of the card, as in the box, but no line says so. | "New: a stronger Lights Out." | |
| 9 | A foe can stop on two tiles. | "Tap the tile where Mire Rat 2 stops." I am suddenly asked to move the enemy, with no reason. | "Two tiles are equally near. You choose." once. | |
| 10 | Laptop, attack bar and card hand. | The bar runs out of the board on the right, "Skip" touches the edge. The chosen card slides under the instruction and loses its name. With three heroes the last row of the modifier decks is cut. | Everything inside its panel. | 6 |
| 11 | Chain Ghoul, monster panel, danger level 1 and up (found in the data, not met in play). | The text says "Bursts when it falls: **1 damage**". The value is 2 for a normal and 3 for an elite at level 1, up to 4 and 5 later (foes.js:46 and content/base.json are right, the text in foes.js:15 is not). | The number of this level. | |
| 12 | First game, first attack. | "Turn your card. Your 20 cards: 7 better, 6 worse, 1 miss" before anyone said that every attack draws a luck card. That line stands in the briefing of adventure 1. | That sentence in the first room. | 1 |
| 13 | First game, coins on the floor. | Nothing says what they are or that ending a turn on them picks them up. | One line at the first coin. | 3 |
| 14 | Adventure 1, Saltknife. | "Throws from range and leaves traps", with Range "-" beside it. In this adventure it only walks 1 and hits. | A text that fits these cards. | |
| 15 | Adventure 2, before the cards are chosen. | "36-85" under the foe's picture, without a word. | "Acts somewhere from 36 to 85." | |
| 16 | Small things. | The third star reads "All secret goals" where there are none. The story tells of Sister Wren the candle maker and shows a warrior with a shield. The Causeway, a road with carts, lies among ice mountains. On the laptop the title menu is small in a large picture. "Town" has only "The shop opens after the second adventure." | | 2 |

**Checked, no fault:** hits, modifiers, shields and hit points in the log fit the cards. The five differences to the printed values listed in content/differences.md are already put right in the values (fault 11 is only the text). No console error, no missing file.

Not covered: level-ups, shop, town events, secret goals, bosses, the Old Well, adventures 3 to 25, losing, and four heroes.
