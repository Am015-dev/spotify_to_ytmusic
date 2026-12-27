/* Hoardbreakers data: the five heroes of the fifth box and their 65 powers. Keys and numbers are those of content/box-f.json; names and words are ours. What the new words do: peakheroes.js.
   lv = armour, hit points, speed, surge value for levels 1 to 3 (level 3 = the printed marker on top of level 2: +2 hit points, +1 surge value). Level 4 is not in the game: no source we can read shows its numbers. use 'master' = a card for heroes of level 3. stays = the card is not turned over */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./peak.js') : root.HBD, k;
var H = D.F.HEROES = {
  drummer: { nm: 'Walburga', role: 'Drummer', ac: 17, hp: 10, sp: 5, sv: 5, lv: [[17, 10, 5, 5], [18, 12, 5, 6], [18, 14, 5, 7]], cards: ['f2-hot-answer', 'f2-sword-shield', 'f2-double-blow', 'f2-taunt', 'f2-old-hand'], more: ['f2-thrown-dirk', 'f2-precise-cut', 'f2-parry', 'f2-command', 'f2-lucky', 'f2-wall-of-will', 'f2-extra-swing', 'f2-lead-strike'], own: ['f2-hot-answer'], ab: 'Everybody together', abt: 'Whenever she heals or uses a surge, every other hero on her tile heals 1 and has a good eye.' },
  gravedigger: { nm: 'Konrad', role: 'Gravedigger', ac: 16, hp: 8, sp: 5, sv: 4, lv: [[16, 8, 5, 4], [17, 10, 6, 5], [17, 12, 6, 6]], cards: ['c2-stakes', 'c2-stone-throw', 'c2-grave-mark', 'c2-ill-word', 'c2-borrowed-vigour'], more: ['c2-spinning-spear', 'c2-leech', 'c2-insects', 'c2-surging-power', 'c2-ask-dead', 'c2-revive', 'c2-soul-keeper', 'c2-withering'], own: ['c2-stakes'], ab: 'Not yet', abt: 'When a hero within 1 tile drops to exactly 0, a die is thrown: with 11 or more 1 hit point is left.' },
  kitemaker: { nm: 'Lorenz', role: 'Kite maker', ac: 16, hp: 6, sp: 6, sv: 3, lv: [[16, 6, 6, 3], [15, 8, 6, 4], [15, 10, 6, 5]], cards: ['so-wellspring', 'so-jolt', 'so-boom-leap', 'so-storm-heart', 'so-long-reach'], more: ['so-boom-ring', 'so-lightning', 'so-chain-spark', 'so-stronger-spells', 'so-guard-winds', 'so-great-gust', 'so-storm-wrath', 'so-wind-walk'], own: ['so-wellspring'], ab: 'Light on his feet', abt: 'Before or after every blow of his he may walk 2 spaces.' },
  porter: { nm: 'Agathe', role: 'Porter', ac: 17, hp: 10, sp: 5, sv: 5, lv: [[17, 10, 5, 5], [18, 12, 5, 6], [18, 14, 5, 7]], cards: ['pa2-heavy-weapon', 'pa2-ring-cut', 'pa2-hunter', 'pa2-challenge', 'pa2-health'], more: ['pa2-rush', 'pa2-courage', 'pa2-watch-out', 'pa2-faith-shield', 'pa2-healing-hands', 'pa2-aura', 'pa2-cleanse', 'pa2-smite'], own: ['pa2-heavy-weapon'], ab: 'Let me carry that', abt: 'When a hero next to her loses hit points, she may lose them instead.' },
  ratcatcher: { nm: 'Till', role: 'Rat catcher', ac: 14, hp: 8, sp: 6, sv: 4, lv: [[14, 8, 6, 4], [15, 10, 6, 5], [15, 12, 6, 6]], cards: ['r2-club', 'r2-mop-up', 'r2-turn-aside', 'r2-slippery', 'r2-sharp-eye'], more: ['r2-probe', 'r2-keen-eye', 'r2-bide', 'r2-bait', 'r2-careful-fingers', 'r2-weak-spot', 'r2-fortune', 'r2-slip-away'], own: ['r2-club'], ab: 'I know that one', abt: 'A trap token he stops that turns out to be empty does not cost him his action.' }
};
var P = {
  'c2-spinning-spear': { nm: 'The Long Spade', use: 'will', rg: 'adj', atk: 7, dmg: 1, guard1: 1, txt: 'A monster next to you. Hit or miss: +1 armour until your next move.' },
  'c2-stakes': { nm: 'Fence Posts', use: 'will', rg: 'adj', atk: 8, dmg: 1, dead: 1, txt: 'A monster next to you. 1 more damage to the dead.' },
  'c2-stone-throw': { nm: 'A Clod of Earth', use: 'will', rg: 0, atk: 3, dmg: 2, txt: 'A monster on your tile.' },
  'c2-grave-mark': { nm: 'Taking Measurements', use: 'day', mark2: 1, txt: 'Instead of a blow: a monster within 1 tile. Until your next move blows do it double damage.' },
  'c2-leech': { nm: 'You Owe Me That', use: 'day', rg: 'adj', atk: 7, dmg: 2, miss: 1, drink: 1, txt: 'You heal as much as it loses. A miss does 1.' },
  'c2-insects': { nm: 'Beetles', use: 'day', bees: 2, txt: 'Instead of a blow: two marks on a tile within 1. At the end of every move of yours up to two of them go away, and every monster there loses 1 for each.' },
  'c2-surging-power': { nm: 'Second Shovelful', use: 'day', stays: 1, surge18: 1, txt: 'Stays up: 18 or more on your die does 1 more damage.' },
  'c2-borrowed-vigour': { nm: 'Two Candles', use: 'help', when: 'hero', false2: 2, txt: 'You have 2 extra hit points, until they are lost.' },
  'c2-ask-dead': { nm: 'He Would Know', use: 'help', when: 'hero', askdead: 1, txt: 'Give up a monster card of our experience: an encounter you have just turned over does not happen, or all traps on your tile are turned up.' },
  'c2-ill-word': { nm: 'A Black Look', use: 'help', when: 'hero', glare: 3, txt: 'Up to three monsters within 1 tile have a poor eye.' },
  'c2-revive': { nm: 'Get Up, It Is Not Your Turn', use: 'master', when: 'surge', txt: 'Another hero within 1 tile would need a surge: that hero gets up without it.' },
  'c2-soul-keeper': { nm: 'Nothing Goes to Waste', use: 'master', when: 'beaten', stays: 1, txt: 'Stays up. Once a turn, when a monster is beaten on your tile: a hero there heals 1, and its card is put away instead of counting as experience.' },
  'c2-withering': { nm: 'Autumn', use: 'master', rg: 2, atk: 12, dmg: 4, miss: 2, wither: 1, txt: 'A monster within 2 tiles, a miss does 2. Nothing at all to the dead and to things made of metal.' },
  'f2-sword-shield': { nm: 'Stick and Drum', use: 'will', rg: 'adj', atk: 8, dmg: 1, cover: 1, txt: 'A monster next to you. Hit or miss: encounters do you 1 less until your next move.' },
  'f2-thrown-dirk': { nm: 'The Other Stick', use: 'will', rg: 1, atk: 7, dmg: 1, txt: 'A monster within 1 tile.' },
  'f2-precise-cut': { nm: 'On the Beat', use: 'will', rg: 'adj', atk: 8, dmg: 1, surely: 1, txt: 'A monster next to you. Hits without fail if you have a good eye or it has a poor one.' },
  'f2-hot-answer': { nm: 'Boom', use: 'day', rg: 0, atk: 8, dmg: 3, miss: 1, area: 1, txt: 'Every monster on your tile. A miss does 1.' },
  'f2-parry': { nm: 'Out of Time', use: 'day', when: 'hit', txt: 'You or a hero next to you is hit: the die is thrown again, two of them, and the worse one counts.' },
  'f2-command': { nm: 'A Long Rest', use: 'day', when: 'villain', txt: 'The monsters\' turn of another hero within 1 tile is about to begin: it does not.' },
  'f2-double-blow': { nm: 'Left, Right', use: 'day', duo2: 1, rg: 'adj', atk: 8, dmg: 2, miss: 1, txt: 'One monster next to you, then again one next to you, the same one or another. A miss does 1.' },
  'f2-old-hand': { nm: 'She Knows Somebody', use: 'help', when: 'start', txt: 'At the beginning of the adventure you get a thing from the treasures. It goes back at the end.' },
  'f2-taunt': { nm: 'Over Here!', use: 'help', when: 'hero', loud: 1, txt: 'Until your next move every monster takes you for the nearest hero.' },
  'f2-lucky': { nm: 'Never on a One', use: 'help', when: 'always', stays: 1, txt: 'Stays up: you throw every 1 of yours again.' },
  'f2-wall-of-will': { nm: 'We Do Not Hear You', use: 'master', when: 'card', tok: 2, txt: 'Twice in an adventure: an encounter of a hero within 1 tile does not happen.' },
  'f2-extra-swing': { nm: 'Encore', use: 'master', when: 'hero', tok: 2, swing: 1, free: 1, txt: 'Twice in an adventure, once in a move: one more blow.' },
  'f2-lead-strike': { nm: 'All Together Now', use: 'master', rg: 'adj', atk: 13, dmg: 3, miss: 1, order1: 1, txt: 'A monster next to you, a miss does 1. Then another hero within 1 tile strikes at once.' },
  'pa2-heavy-weapon': { nm: 'The Trunk', use: 'will', rg: 'adj', atk: 8, dmg: 1, over2: 1, txt: 'A monster next to you. You throw a 1 or a 2 again.' },
  'pa2-ring-cut': { nm: 'Turn Round with a Ladder', use: 'will', rg: 'adj', atk: 3, dmg: 1, round: 1, txt: 'Every monster next to you.' },
  'pa2-rush': { nm: 'Coming Through', use: 'will', leapto: 1, rg: 1, atk: 7, dmg: 1, txt: 'You stand next to a monster within 1 tile and strike it.' },
  'pa2-courage': { nm: 'Chin Up', use: 'day', when: 'hero', chin: 1, free: 1, txt: 'Every hero within 1 tile loses one condition.' },
  'pa2-watch-out': { nm: 'Mind Your Step', use: 'day', when: 'trap', txt: 'Another hero on your tile sets off a trap: you do it instead.' },
  'pa2-hunter': { nm: 'Express Delivery', use: 'day', rg: 'adj', pre: 'walk', atk: 6, dmg: 3, miss: 1, sweeps: 1, txt: 'Walk, then strike a monster next to you. Traps you step on on the way are simply gone. A miss does 1.' },
  'pa2-faith-shield': { nm: 'Nothing to Declare', use: 'day', when: 'hurt', txt: 'You would lose hit points: you do not, and you lose none until your next move.' },
  'pa2-challenge': { nm: 'Next, Please', use: 'help', when: 'hero', flock: 8, txt: 'Up to eight monsters within 2 tiles stand next to you.' },
  'pa2-healing-hands': { nm: 'A Hot Water Bottle', use: 'help', when: 'hero', bottle: 2, txt: 'Every hero within 1 tile whose hit points are at or below the surge value heals 2.' },
  'pa2-health': { nm: 'A Good Sleep', use: 'help', when: 'hero', sleep2: 2, txt: 'You lose one condition and heal 2.' },
  'pa2-aura': { nm: 'She Is Behind You', use: 'master', when: 'always', stays: 1, txt: 'Stays up: every other hero on your tile has a good eye before each blow.' },
  'pa2-cleanse': { nm: 'A Clean Handkerchief', use: 'master', when: 'hero', stays: 1, wipe: 1, free: 1, txt: 'Stays up. Once in every move: a hero next to you loses one condition.' },
  'pa2-smite': { nm: 'The Piano', use: 'master', rg: 'adj', atk: 8, dmg: 4, miss: 2, crit8: 1, txt: 'A monster next to you, a miss does 2. A 20 does 8.' },
  'r2-club': { nm: 'The Rat Club', use: 'will', leapto: 1, rg: 0, atk: 7, dmg: 1, dim1: 1, txt: 'You go next to a monster on your tile and strike it. If it hits, it has a poor eye.' },
  'r2-probe': { nm: 'Knock First', use: 'will', rg: 'adj', atk: 7, dmg: 1, eyeme: 1, txt: 'A monster next to you. Hit or miss: you have a good eye.' },
  'r2-mop-up': { nm: 'While It Looks at You', use: 'will', mop: 1, txt: 'Instead of a blow: a monster on your tile that stands next to another hero loses 1. No die.' },
  'r2-keen-eye': { nm: 'Now!', use: 'day', rg: 'adj', atk: 6, dmg: 2, miss: 1, keen: 1, txt: 'A monster next to you, a miss does 1. With a good eye 1 more, hit or miss.' },
  'r2-bide': { nm: 'Patience', use: 'day', when: 'always', stays: 1, txt: 'Stays up: whenever a monster strikes at you and misses, you have a good eye.' },
  'r2-bait': { nm: 'Cheese', use: 'day', rg: 'adj', atk: 7, dmg: 1, keep: 1, bait: 1, txt: 'A monster next to you. If it hits, all trap tokens on your tile go off under it: their damage is added. After a miss the card stays up.' },
  'r2-turn-aside': { nm: 'Not Me, Him', use: 'day', when: 'hit', txt: 'A monster hits you: it hits a monster within 1 tile instead.' },
  'r2-careful-fingers': { nm: 'Gloves Off', use: 'help', when: 'always', stays: 1, txt: 'Stays up: you throw two dice to stop a trap, and the better one counts.' },
  'r2-sharp-eye': { nm: 'Seen, Seen, Seen', use: 'help', when: 'hero', seen3: 1, txt: 'All trap tokens on your tile that lie face down go away.' },
  'r2-slippery': { nm: 'Where Was I', use: 'help', when: 'turn', txt: 'At the beginning of your turn: you lose one condition before it does anything.' },
  'r2-weak-spot': { nm: 'Kick It While It Is Down', use: 'master', when: 'always', stays: 1, txt: 'Stays up: 1 more damage to a monster with any condition except a good eye.' },
  'r2-fortune': { nm: 'His Own Dice', use: 'master', when: 'die', txt: 'After a throw of yours: it shows what you want.' },
  'r2-slip-away': { nm: 'Never There', use: 'master', when: 'always', stays: 1, txt: 'Stays up: attacks of encounters always miss you.' },
  'so-boom-ring': { nm: 'Clap', use: 'will', rg: 0, atk: 6, dmg: 1, area: 1, lone1: 1, txt: 'Every monster on your tile. If there is only one and it is hit, it is dazed.' },
  'so-jolt': { nm: 'A Wet String', use: 'will', rg: 'adj', atk: 7, dmg: 1, goOn: 1, txt: 'A monster next to you. Then you may go 1 tile.' },
  'so-wellspring': { nm: 'More String', use: 'will', when: 'flip', stays: 1, txt: 'Three times in an adventure: a card you would turn over, for once or a help, stays up.' },
  'so-lightning': { nm: 'Sparks on the Line', use: 'day', rg: 1, atk: 7, dmg: 2, miss: 1, n: 3, txt: 'One to three monsters within 1 tile. A miss does 1.' },
  'so-boom-leap': { nm: 'Gone with a Bang', use: 'day', rg: 0, atk: 7, dmg: 3, miss: 1, area: 1, blink: 1, txt: 'Every monster on your tile, a miss does 1. Then you stand on any space.' },
  'so-chain-spark': { nm: 'A Very Long Tail', use: 'day', rg: 3, atk: 6, dmg: 3, miss: 1, area: 1, txt: 'Every monster on one tile within 3. A miss does 1.' },
  'so-stronger-spells': { nm: 'Stiff Breeze', use: 'day', when: 'always', stays: 1, txt: 'Stays up: hits with your cards for once do 1 more damage.' },
  'so-storm-heart': { nm: 'It Crackles', use: 'help', when: 'always', stays: 1, txt: 'Stays up: whenever you use a card for once, every monster next to you loses 1.' },
  'so-guard-winds': { nm: 'Headwind', use: 'help', when: 'always', stays: 1, txt: 'Stays up: monsters that are not on your tile strike at you as if with a poor eye.' },
  'so-long-reach': { nm: 'Longer Than It Looks', use: 'help', when: 'always', stays: 1, txt: 'Stays up: your cards for once reach 1 tile farther.' },
  'so-great-gust': { nm: 'Autumn Gale', use: 'master', rg: 4, atk: 9, dmg: 4, miss: 2, area: 1, txt: 'Every monster on one tile within 4. A miss does 2.' },
  'so-storm-wrath': { nm: 'Do Not Touch', use: 'master', when: 'always', stays: 1, txt: 'Stays up: a monster next to you that hits you loses 1.' },
  'so-wind-walk': { nm: 'Everybody Hold On', use: 'master', when: 'hero', stays: 1, drift5: 1, free: 1, txt: 'Stays up. Once in every move: you and every hero next to you go 1 tile. They land next to you.' }
};
var STRONG = { drummer: ['f2-hot-answer', 'f2-precise-cut', 'f2-double-blow', 'f2-old-hand', 'f2-lucky'], gravedigger: ['c2-stakes', 'c2-stone-throw', 'c2-leech', 'c2-ill-word', 'c2-borrowed-vigour'], kitemaker: ['so-wellspring', 'so-jolt', 'so-lightning', 'so-storm-heart', 'so-guard-winds'], porter: ['pa2-heavy-weapon', 'pa2-ring-cut', 'pa2-faith-shield', 'pa2-healing-hands', 'pa2-health'], ratcatcher: ['r2-club', 'r2-probe', 'r2-keen-eye', 'r2-slippery', 'r2-sharp-eye'] };
for (k in P) { P[k].box = 'f'; D.POW[k] = P[k]; }
for (k in H) { H[k].box = 'f'; H[k].all = H[k].cards.concat(H[k].more); H[k].extra = []; H[k].strong = STRONG[k]; H[k].own.forEach(function (c) { D.POW[c].mine = 1; }); D.HEROES[k] = H[k]; }
D.CREW.f = Object.keys(H);
if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
