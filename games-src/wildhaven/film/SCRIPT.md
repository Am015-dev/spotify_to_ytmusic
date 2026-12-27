# Wildhaven tutorial film: the script (version 3, after two more newcomers saw version 2 and played)

For somebody who has never seen the game. Mute, 3 minutes at most, phone and laptop from the same scenes.
Afterwards the viewer knows: what wins, what a turn is, why actions grow, what an animal needs, what each mark counts, where conservation comes from, what to press first.

Record again: `node games-src/wildhaven/film/make-film.js [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
Without `--look=3d` the film shows the drawn map. The game shown is real: base box, Basic map, Easy, seed 365, you start. Between scenes the game's own computer player plays on.

| # | Scene | Captions (in brackets: sum line and labels) | True because |
|--:|---|---|---|
| 1 | Title | You build a zoo. Juniper is your rival. | |
| 2 | Keep 4 of 8 | First, keep 4 of 8 cards. (14 money; strength 5, not money) / Green needs are met. Red means: not yet. (Pine Lynx, its three lines) / Keep cheap animals without red. Unsure? Tap Suggest, then Keep. | engine `keep`; a sponsor's number is its level; `wh-nono` = condition not met |
| 3 | Aim | Appeal: visitors like your zoo. Conservation: you help wild animals. / Two markers meet: game over. Then the zoo that got further wins. | `vpOf`, `endLeft` |
| 4 | The table | Your zoo, your five actions, your cards. (25 money) / 2 secret goals: you keep one, it pays at the end. / Each turn, play one action. Its number is its strength. | `finalDrop` at 10 conservation, else `dropWorst` |
| 5 | Build | It needs a bigger pen: size 4. (Quill Hunter: "An empty pen of size 4 or more: not yet") / Your pen: size 3. Size 4 costs 8 money. / It must touch your zoo. Covering a symbol gives its bonus. | 2 money per space; `legalPlacements`, `cover` |
| 6 | Rival | Ignore universities and reputation for now. (Juniper's card tells what Juniper got) | |
| 7 | The row moves | Build is used: it drops from 5 to 1. / The others move up: waiting makes an action stronger. (5 → 1, 1 → 2 ...) | `moveCard` |
| 8 | An animal | Strength 2, a size 4 pen, 14 money: all there. (the card's two green lines) / Now tap the pen. / Appeal: 1 step each. Conservation: 2 each, 3 after the tenth. (4 appeal + 1 conservation = 4 + 2 = 6 steps; 114 - 6 = 108) | `ANIM_TBL` side I; `vpOf` |
| 9 | Cards, Sponsors | The Cards action draws cards. Strength 4: two. / Sponsors: play a sponsor card, or take money. You take 4. | `CARDS_TBL`, `sbreakPay` |
| 10 | Break | Drawing cards and taking money fill the break track. Full: payday. (more appeal, more money) | `advanceBreak`: Cards 2, taking money its strength; 9 spaces for two; here 2 + 4 + Juniper's 3. One animal ability also moves it |
| 11 | Project | It counts as Africa. You have two Africa animals. (the sign and "Adds to your zoo: Bird, Africa") / This project needs strength 5 and 2 Africa animals. / Any bonus will do. Unsure? Take money. / Upgrade an action or wake a helper: both good. / 2 conservation, 4 steps: 103 to go is now 99. | p103 level 3; `leftTok`; the choice comes with the second conservation |
| 12 | The end | Skipping ahead. Don't read the board. / 10 to go. This tiger brings 14 steps. (8 appeal + 2 conservation = 8 + 3 + 3 = 14 steps) / Your markers passed each other! Juniper gets one last turn. (14 - 10 = 4 past) / Your secret goal adds 3 steps. You: 7 past. Juniper: 20 short. (1 conservation, 3 steps; you win) | 44 + 74 - 114 = 4, with the goal 7 |
| 13 | Now you | Now you: tap First game. | |

The kept hand must be what Suggest marks in this deal (the recorder stops with a message when that changes; then the story in `scenes.js` needs a new hand).

Left out on purpose: upgrades, attack cards, donations, spending X-tokens, the extra boxes. The lessons and the rules book have them.
