# Wildhaven tutorial films: the script (version 5, two films, after two newcomers saw version 4 and played)

For somebody who has never seen the game. Mute, phone and laptop from the same scenes. One caption = one thing, at most 12 words, on the screen 1 s plus 0.4 s a word (film 2: 1.2 s plus 0.42 s).
Record again: `node games-src/wildhaven/film/make-film.js [film1|film2] [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
Without `--look=3d` the films show the drawn map. The game shown is real: base box, Basic map, Easy, seed 365, you start, one and the same game in both films. The film draws the break track, the conservation track and the enlarged menus itself, with the real words and numbers. The game's own hint line is hidden while filming.

## Deal of film 1
`WH.newGame({ players: 2, seed: 365, map: 'A', first: 0 })`, you against Juniper (easy). The 8 cards: s213 Asia Scout, s235 Hoof Patronage, a456 Rock Macaque, a495 Quill Hunter, s209 Tech Academy, a472 Boulder Monitor, s226 Overseas Institute, a418 Pine Lynx. Kept (what Suggest marks): s213, s235, a495, a472. Actions 1 to 5: Animals, Sponsors, Cards, Association, Build. Secret goals: f009, f002.

## Film 1 "Your first turns" (at most 120 s)
| # | Captions (in brackets: rings and labels) | True because (src/engine.js) |
|--:|---|---|
| 1 | You build a zoo. Juniper is your rival. / Your two markers meet: game over. The zoo that got further wins. | `vpOf`, `endLeft` |
| 2 | Keep 4 of 8 cards. Not sure? Tap Suggest. / 2 animals, 2 sponsors: fine. Sponsors bring you bonuses. / Yellow number: price. Purple number: strength you need. (14 money, pen size 4; needs strength 3) | `H.keep`; cards a495, s235: a sponsor's number is its level |
| 3 | One action each turn. Its number is its strength. | `H.action` |
| 4 | Red line: not yet. This animal needs a size 4 pen. / The new pen must touch your zoo. / It covered a symbol: that pays +1 X-token. | `legalPlacements`, `bonus` x |
| 5 | Used: Build drops to 1. Those before it move up. (5 to 1, 1 to 2 ...) | `moveCard` |
| 6 | All green now. Placing one animal needs Animals at strength 2. / +4 appeal, +1 conservation: your markers come closer. | `ANIM_TBL` side I: 0 at 1, 1 at 2 |
| 7 | Little money? Sponsors: play a sponsor card, or take money. / Drawing cards and taking money fill the break track. (drawn track of 9: Cards +2, 4 money +4, Juniper fills it) | `sbreakPay`, `advanceBreak` |
| 8 | Track full: break! Too many cards? Discard down to 3. / Then payday. More appeal, more money. | `H.break`: hand limit 3 first, then income |
| 9 | Much later. This animal is enough to finish. / Your markers passed. Juniper gets one last turn, then goals count. / You: 7 past. Juniper: 22 short. You win! | the goal pays 1 conservation, 3 steps after the tenth |
| 10 | Now you: tap First game. | |

## Film 2 "Projects, bonuses, helpers" (at most 90 s)
| # | Captions | True because |
|--:|---|---|
| 1 | Association: a helper does one task. | `H.assoc` side I: one task |
| 2 | Reputation: you reach more of the shown cards. / Partner zoo: its animals cost 3 money less. / University: a bigger hand, or research signs. / Project: this one needs 2 Africa signs. You have 2. (the menu enlarged, one task lit, strength 2, 3, 4, 5) | `D.taskCost`; `folderMax`; 3 less per matching sign; universities u1 to u3; `projCount`, p103 level 3 |
| 3 | A project gives one bonus. Some pay again at every break. (two groups: again at every break, once; the film takes a shown card, the bear) / 2 conservation: 4 steps closer. | `H.leftTok`, `INCOME`, `vpOf` |
| 4 | Reach 2, 5 or 8 conservation: you choose a bonus. (track 1 to 3, stars on 2, 5, 8) / Upgrade: one action becomes stronger, until the end. / Helper: one more Association task before every break. | `gainCons`; `H.upgrade`, `hire`; helpers come back in `breakReset` |
| 5 | This sponsor brings a building. Turn it, then Build here. (s245, same game, later) | `sponsorOptions` with `bld` |
| 6 | Some animals give a free extra. Slot 5 is the strongest. (the bear moves Association from 2 to 5) | a408, `BOOST_ASSOCIATION`, `H.slotMove` |
| 7 | Two secret goals. At 10 conservation you keep only one. (one goal enlarged) | f002; `finalDrop`: the first zoo to reach 10 makes everybody drop one |
| 8 | Now you know it all. | |

The kept hand must be what Suggest marks in this deal, and the last game must end 7 to -22 (the recorder stops with a message when that changes).
Left out on purpose: how an X-token is spent, taking cards from the deck, side II in detail, attack cards, donations, the extra boxes. The lessons and the rules book have them.
