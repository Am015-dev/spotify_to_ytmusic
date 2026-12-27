# Wildhaven tutorial film: the script

For somebody who has never seen the game. Mute, 2.5 minutes at most, phone and laptop from the same scenes.
Afterwards the viewer knows: what wins, what a turn is, why actions grow, what an animal needs, where conservation comes from, what to press first.

Record again: `node games-src/wildhaven/film/make-film.js [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
The game shown is real: base box, Basic map, Easy, seed 365, blue starts. Jumps ("later") are played by the game's own computer player.

| # | Scene | Captions | What is ringed | True because |
|--:|---|---|---|---|
| 1 | Aim | Build a zoo and beat your rival, Juniper. / Appeal: visitors like your zoo. Conservation: you help wild animals. / When one zoo's two markers meet, the game ends. Furthest past wins. | title; both markers; my lane with two arrows | rules-notes "End and score" |
| 2 | The table | Your zoo, five actions, your cards. | map, action row, hand | |
| 3 | A turn | Each turn, play one action. Its number is its strength. | action row | "Turn" |
| 4 | Build | This animal needs size 4. My pen is size 3. / So I build a size 4 pen for 8 money. | card and pen; Build | 2 money per space, size <= strength |
| 5 | Rival | Now Juniper plays one action too. | Juniper's turn card | |
| 6 | The row moves | Build is used: it drops from 5 to 1. / The others moved up. Animals went from 1 to 2. / An action grows stronger the longer you leave it. | the cards, with "5 → 1", "1 → 2" ... | used card goes to slot 1 |
| 7 | An animal | Strength 1 brings no animal. Strength 2 brings one. / It costs 14 money. Size 4 fits my new pen. / 4 appeal, 1 conservation: 114 to go is now 108. | Animals; price, size, button; my lane | strength table, side I; 4 + 2 x 1 = 6 |
| 8 | Other actions | Cards draws cards. Association runs projects. Sponsors can bring money. | the three cards | |
| 9 | Break | Break: every few turns, zoos get paid. More appeal, more money. | my pay line | appeal income table |
| 10 | Conservation | Projects need strength 5. Association has 3, two X-tokens add 2. / This project wants 2 Africa icons. I have 2. / It gives 2 conservation: 101 to go is now 97. | Association and tokens; the project; my lane | Quill Hunter + the Africa partner zoo = 2 icons; 2 spaces per conservation |
| 11 | The end | Only 10 to go. This bear brings 8 appeal. / My markers met! Juniper gets one last turn. / A secret goal took me to 19 past. Juniper is 9 short. / I win. With Juniper ahead, I would have lost. | lane and card; lane; both results | 7 past + 4 conservation x 3 = 19 |
| 12 | Now you | Now you: tap Play. / For a first game: Basic, Base box only and Easy. / Keep four cards. Suggest picks good ones for you. | the buttons | there is no "First game" button here |

Left out on purpose: upgrades, reputation, universities, helpers, attack cards, donations, the left edge, the extra boxes. The lessons and the rules book have them.
