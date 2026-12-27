# Wildhaven tutorial films: the script (version 4, two films, after two newcomers saw version 3 and played)

For somebody who has never seen the game. Mute, phone and laptop from the same scenes. One caption = one thing, at most 12 words, on the screen 1 s plus 0.4 s a word.
Record again: `node games-src/wildhaven/film/make-film.js [film1|film2] [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
Without `--look=3d` the films show the drawn map. The game shown is real: base box, Basic map, Easy, seed 365, you start (the sponsor's building: seed 386). The game's own hint line is hidden while filming.

## Deal of film 1
`WH.newGame({ players: 2, seed: 365, map: 'A', first: 0 })`, you against Juniper (easy). The 8 cards: s213 Asia Scout, s235 Hoof Patronage, a456 Rock Macaque, a495 Quill Hunter, s209 Tech Academy, a472 Boulder Monitor, s226 Overseas Institute, a418 Pine Lynx. Kept (what Suggest marks): s213, s235, a495, a472. Actions 1 to 5: Animals, Sponsors, Cards, Association, Build. Secret goals: f009, f002.

## Film 1 "Your first turns" (at most 120 s)
| # | Captions (in brackets: rings and labels) | True because (src/engine.js) |
|--:|---|---|
| 1 | You build a zoo. Juniper is your rival. / Your two markers meet: game over. The zoo that got further wins. | `vpOf`, `endLeft` |
| 2 | Keep 4 of 8 cards. Not sure? Tap Suggest. / 2 animals, 2 sponsors: fine. Sponsors bring you bonuses. | `H.keep`; cards s213, s235 |
| 3 | One action each turn. Its number is its strength. | `H.action` |
| 4 | Red line: not yet. This animal needs a size 4 pen. / The new pen must touch your zoo. / Covered symbol: +1 X-token. Spend it later for +1 strength. | `legalPlacements`, `bonus` x |
| 5 | Used: Build drops to 1. The other four grow. (5 to 1, 1 to 2 ...) | `moveCard`; Build stood on 5, so all others move |
| 6 | All green now. Placing one animal needs Animals at strength 2. / Now tap the pen. / +4 appeal, +1 conservation: your markers come closer. | `ANIM_TBL` side I: 0 at 1, 1 at 2 |
| 7 | Little money? Sponsors: play a sponsor card, or take money. / Drawing cards and taking money fill the break track. (drawn track of 9: Cards +2, 4 money +4, Juniper fills it) | `sbreakPay`, `advanceBreak` |
| 8 | Track full: break! Too many cards? Discard down to 3. / Then payday. More appeal, more money. | `H.break`: hand limit 3 first, then income |
| 9 | Much later. This animal is enough to finish. / Your markers passed each other. Juniper gets one last turn. (4 past) / Your secret goal adds 3. You got further: you win! (4 + 3 = 7) | the goal pays 1 conservation, 3 steps after the tenth |
| 10 | Now you: tap First game. | |

## Film 2 "Projects, bonuses, helpers" (at most 90 s)
| # | Captions | True because |
|--:|---|---|
| 1 | Association: a helper does one task. | `H.assoc` side I: one task |
| 2 | Reputation: more of the cards on display come within reach. (strength 2) / Partner zoo: animals from there cost 3 money less. (3) / University: research signs some cards need, or hand limit 5. (4) | `folderMax`, `inRange`; 3 less per matching sign; universities u1 to u3 |
| 3 | Project: this one counts Africa signs. You have two. (the sign at both animals, strength 5) | `projCount`, p103 level 3 |
| 4 | Pick one bonus. These four pay again at every break. / These three pay only once. / +2 conservation. Each is 2 steps; after the tenth, 3. | `H.leftTok`, `INCOME`, `vpOf` |
| 5 | Upgrade: one action becomes stronger, until the end. / Helper: one more Association task before every break. | `H.upgrade`, `hire`; all helpers come back in `breakReset` |
| 6 | Some sponsors bring a building. Tap its place. / Turn it as you like. Then tap Build here. | `sponsorOptions` with `bld` |
| 7 | Cards: tap the deck to draw. / With strength 5 you may take a shown card. | `H.cards`: from 5 on side I, any card of the display |
| 8 | Two secret goals. At 10 conservation you keep only one. | `finalDrop`: the first zoo to reach 10 makes everybody drop one |
| 9 | Now you know it all. | |

The kept hand must be what Suggest marks in this deal, and the last game must end 7 to -22 (the recorder stops with a message when that changes).
Left out on purpose: side II in detail, attack cards, donations, the extra boxes. The lessons and the rules book have them.
