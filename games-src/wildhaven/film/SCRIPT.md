# Wildhaven tutorial film: the script (version 2, after two newcomers saw version 1)

For somebody who has never seen the game. Mute, 3 minutes at most, phone and laptop from the same scenes.
Afterwards the viewer knows: what wins, what a turn is, why actions grow, what an animal needs, what each mark counts, where conservation comes from, what to press first.

Record again: `node games-src/wildhaven/film/make-film.js [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
The game shown is real: base box, Basic map, Easy, seed 365, you start. Between scenes the game's own computer player plays on.
In a build without the First game button the last scene goes through Play instead.

| # | Scene | Captions (green line = the sum) | True because |
|--:|---|---|---|
| 1 | Aim | You build a zoo. Juniper is your rival. / Appeal: visitors like your zoo. Conservation: you help wild animals. / When one zoo's two markers meet, the game ends. Furthest past wins. | rules-notes "End and score" |
| 2 | The table | Your zoo, your five actions, your cards. / 25 money to spend. 2 secret goals: a bonus at the end. | "Setup" |
| 3 | A turn | Each turn, play one action. Its number is its strength. | "Turn" |
| 4 | Build | This animal needs a size 4 pen and 14 money. / Your pen is size 3. Size 4 costs 8 money. / It must touch your zoo. Covering a symbol gives its bonus. | 2 money per space; bonus spaces pay when covered |
| 5 | Rival | Juniper gets a university and 2 reputation. / Reputation, universities, partner zoos, helpers: ignore them in your first game. | |
| 6 | The row moves | Build is used: it drops from 5 to 1. / The others moved up. Animals went from 1 to 2. / An action grows stronger the longer you leave it. | used card goes to slot 1 |
| 7 | An animal | An animal needs strength 2, a big enough pen and the money. / Each appeal is 1 step, each conservation 2. Now 108 to go. (4 appeal + 1 conservation = 4 + 2 = 6 steps) | side I: strength 1 plays none; 114 - 6 |
| 8 | Cards, Sponsors | The Cards action draws cards. Strength 4 draws two. / Sponsors: play a sponsor card, or take money. You take 4. | table 2/0; money = strength |
| 9 | Break | Break: every few turns, zoos get paid. More appeal, more money. | appeal income table |
| 10 | Conservation | Projects bring conservation. They need Association at strength 5. / This project wants 2 Africa animals. You have 2. / A project also gives one bonus. You take a free pen. / 2 conservation is 4 steps: 103 to go is now 99. (2 conservation = 2 + 2 = 4 steps) | it counts icons; here both come from animals |
| 11 | The end | 14 to go. This tiger brings 8 appeal and 2 conservation. / After 10 conservation, each one is 3 steps. (8 appeal + 2 conservation = 8 + 6 = 14 steps) / Your markers meet! Juniper gets one last turn. / Your secret goal adds 4 conservation. You end 12 past. (4 conservation = 3 + 3 + 3 + 3 = 12 steps) / Juniper is 20 short: you win. If Juniper gets further, you lose. | 2 per point up to 10, then 3 |
| 12 | Now you | Now you: tap First game. | |

Left out on purpose: upgrades, attack cards, donations, spending X-tokens, the extra boxes. The lessons and the rules book have them.
