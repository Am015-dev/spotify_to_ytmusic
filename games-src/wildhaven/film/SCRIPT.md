# Wildhaven tutorial films: the script (version 6, two films, after a third newcomer saw version 5)

For somebody who has never seen the game. Mute, phone and laptop from the same scenes. One caption = one thing, at most 12 words, on the screen 1 s plus 0.4 s a word (film 2: 1.1 s plus 0.4 s).
Record again: `node games-src/wildhaven/film/make-film.js [film1|film2] [phone|laptop] [--look=3d] [--stills] [--out=dir]` (the words live in `scenes.js`; keep both the same).
Without `--look=3d` the films show the drawn map. The game shown is real: base box, Basic map, Easy, seed 365, you start, one and the same game in both films. The film draws the break track itself, with the real numbers. The game's own hint line is hidden while filming.

## Deal of film 1
`WH.newGame({ players: 2, seed: 365, map: 'A', first: 0 })`, you against Juniper (easy). The 8 cards: s213 Asia Scout, s235 Hoof Patronage, a456 Rock Macaque, a495 Quill Hunter, s209 Tech Academy, a472 Boulder Monitor, s226 Overseas Institute, a418 Pine Lynx. Kept (what Suggest marks): s213, s235, a495, a472. Actions 1 to 5: Animals, Sponsors, Cards, Association, Build. Secret goals: f009, f002.

## Film 1 "Your first turns" (at most 120 s)
| # | Captions (in brackets: rings and labels) | True because (src/engine.js) |
|--:|---|---|
| 1 | You build a zoo. Juniper is your rival. / Your two markers meet: game over. The zoo that got further wins. | `vpOf`, `endLeft` |
| 2 | Keep 4 of 8 cards. Not sure? Tap Suggest. / 2 animals, 2 sponsors: fine. Sponsors give bonuses. / Yellow number: price. Purple number: strength you need. (14 money, pen size 4; needs strength 3) | `H.keep`; cards a495, s235: a sponsor's number is its level |
| 3 | One action each turn. Its number is its strength. | `H.action` |
| 4 | Red line: not yet. This animal needs a size 4 pen. / Tap Build. / The new pen must touch your zoo. / It covered a symbol: that pays +1 X-token. | `legalPlacements`, `bonus` x |
| 5 | Used: Build drops to 1. Those before it move up. (5 to 1, 1 to 2 ...) | `moveCard` |
| 6 | All green. One animal needs Animals at strength 2. / +4 appeal, +1 conservation: your markers come closer. | `ANIM_TBL` side I: 0 at 1, 1 at 2 |
| 7 | Little money? Sponsors: play a sponsor card, or take money. / Drawing cards and taking money fill the break track. (drawn track of 9: Cards +2, 4 money +4, Juniper fills it) | `sbreakPay`, `advanceBreak` |
| 8 | Track full: break! Discard down to 3 cards. / Then payday. More appeal, more money. | `H.break`: hand limit 3 first, then income |
| 9 | Much later: this animal is enough. (35 appeal, 29 conservation) / Your markers passed. Juniper gets one last turn, then goals count. (41 appeal, 29 conservation) / You: 7 past. Juniper: 22 short. You win! | the goal pays 1 conservation, 3 steps after the tenth |
| 10 | Now you: tap First game. | |

## Film 2 "Cards, partners, projects" (at most 65 s)
| # | Captions | True because |
|--:|---|---|
| 1 | Cards: tap the deck. At strength 4 you draw 2. / At strength 5: or take a shown card. / Two new cards. | `CARDS_TBL` side I; `H.cards`: from 5 on any card of the display |
| 2 | Association: take a partner zoo. Some animals need one. / Now your Africa animals cost 3 money less. (Boulder Monitor 12 to 9) | condition `pz`; `animalCost`: 3 less per matching sign |
| 3 | A project: it needs 2 Africa signs. (the sign at both animals) / Pick one bonus. We take 5 money, again at every break. / It pays 2 conservation. 1 conservation = 2 steps. (4 steps closer) | p103 level 3; `H.leftTok`, `INCOME` im5; `vpOf` up to the tenth |
| 4 | You reached 2 conservation: choose upgrade or helper. (stronger action, one more task) / The bonus paid 5: you have 12 money. | `gainCons`; `H.upgrade`, `hire` |
| 5 | Everything else the game tells you when it comes. | |

The kept hand must be what Suggest marks in this deal, and the last game must end 7 to -22 (the recorder stops with a message when that changes).
Left out on purpose: how an X-token is spent, reputation, universities, sponsors' buildings, moving action cards, choosing between the secret goals, side II, attack cards, donations, the extra boxes. The lessons and the rules book have them.
