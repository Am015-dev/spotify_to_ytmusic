/* Hoardbreakers data: the five heroes of the second box and their powers. Keys and numbers are those of content/b.json (powers); names and words are ours.
   What the new words do: heropowers.js. */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./dusk.js') : root.HBD, k;
var H = D.B.HEROES = {
  ferry: { nm: 'Oskar', role: 'Ferryman', ac: 17, hp: 10, sp: 5, sv: 5, cards: ['f-breath', 'f-trap', 'f-cleave', 'f-precise', 'f-guard'], more: ['f-push', 'f-come', 'f-brute', 'f-leap', 'f-second'], ab: 'Broad back', abt: 'Other heroes on his tile have +1 armour.' },
  midwife: { nm: 'Nela', role: 'Midwife', ac: 16, hp: 8, sp: 5, sv: 4, cards: ['c-word', 'c-lance', 'c-mend', 'c-beacon', 'c-shield'], more: ['c-flare', 'c-advance', 'c-column', 'c-ground', 'c-bless'], ab: 'Busy hands', abt: 'A move without a blow: one other hero on her tile heals 1.' },
  hunter: { nm: 'Runa', role: 'Poacher', ac: 15, hp: 8, sp: 6, sv: 4, cards: ['r-hunt', 'r-hitrun', 'r-split', 'r-parry'], more: ['r-careful', 'r-twin', 'r-run', 'r-bound', 'r-yield', 'r-aid'], ab: 'Sharp ears', abt: 'She may open any open edge of her tile from where she stands.' },
  sweep: { nm: 'Pim', role: 'Chimney sweep', ac: 14, hp: 8, sp: 6, sv: 4, cards: ['o-sneak', 'o-deft', 'o-snipe', 'o-barrage', 'o-stealth'], more: ['o-back', 'o-riposte', 'o-deep', 'o-spring', 'o-leap'], ab: 'Small fingers', abt: '+5 on the die to stop a trap.' },
  clock: { nm: 'Ulrich', role: 'Clockmaker', ac: 14, hp: 6, sp: 6, sv: 3, cards: ['w-step', 'w-missile', 'w-burst', 'w-ball', 'w-shield'], more: ['w-wave', 'w-cloud', 'w-bolt', 'w-dispel', 'w-crowd'], ab: 'Good advice', abt: 'Other heroes on his tile have +1 on the die when they strike.' }
};
// the hand that wins most (8,000 games with random hands, two or three heroes of both boxes)
var STRONG = { ferry: ['f-breath', 'f-push', 'f-cleave', 'f-come', 'f-second'], midwife: ['c-word', 'c-lance', 'c-mend', 'c-column', 'c-shield'], hunter: ['r-hitrun', 'r-hunt', 'r-run', 'r-aid'], sweep: ['o-sneak', 'o-snipe', 'o-back', 'o-riposte', 'o-stealth'], clock: ['w-step', 'w-wave', 'w-missile', 'w-bolt', 'w-dispel'] };
// only = exactly rg tiles away. draw: a monster on another tile that is missed comes 1 tile closer. sure = no die. start = before anything else in my move. hop = instead of a walk, onto a chosen space
var P = {
  'f-breath': { nm: 'Foghorn', use: 'day', mine: 1, rg: 0, atk: 4, dmg: 1, area: 1, free: 1, txt: 'Hits every monster on your tile. You may still attack.' },
  'f-precise': { nm: 'No Hurry', use: 'day', rg: 'adj', atk: 11, dmg: 2, keep: 1, txt: 'A monster next to you. If it misses, you keep the card.' },
  'f-come': { nm: 'All Aboard', use: 'day', rg: 1, at: 1, atk: 6, dmg: 1, gather: 1, round: 1, txt: 'Pull all monsters of a tile within 1 next to you. Then strike each one next to you.' },
  'f-leap': { nm: 'Long Stride', use: 'help', when: 'hero', rg: 'adj', hop: 1, near: 1, txt: 'Instead of a walk: stand next to a monster within 2 tiles.' },
  'f-guard': { nm: 'Behind My Back', use: 'help', when: 'struck', txt: 'When another hero within 1 tile is hit: it misses, and you two trade places.' },
  'f-second': { nm: 'Cold Tea', use: 'help', when: 'hero', start: 1, txt: 'At the start of your move: heal 2.' },
  'f-trap': { nm: 'Boat Hook', use: 'will', rg: 1, atk: 8, dmg: 1, pull: 1, txt: 'Pulls a monster within 1 tile next to you, then hits it.' },
  'f-push': { nm: 'Off You Go', use: 'will', rg: 'adj', atk: 8, dmg: 1, away: 1, txt: 'If it hits: it goes to a tile within 1. Then stand anywhere on your tile.' },
  'f-cleave': { nm: 'Both Banks', use: 'will', rg: 'adj', atk: 6, dmg: 1, second: 1, txt: 'If it hits: another monster on your tile loses 1, and you stand next to it.' },
  'f-brute': { nm: 'The Whole Oar', use: 'day', rg: 'adj', atk: 5, dmg: 4, keep: 1, txt: 'A monster next to you. If it misses, you keep the card.' },
  'r-careful': { nm: 'Sure Hand', use: 'will', rg: 'adj', dmg: 1, sure: 1, txt: 'No die: a monster next to you loses 1.' },
  'r-twin': { nm: 'Two Strings', use: 'will', rg: 1, atk: 4, dmg: 1, n: 2, txt: 'Two monsters within 1 tile.' },
  'r-hunt': { nm: 'On the Trail', use: 'will', rg: 2, atk: 6, dmg: 1, draw: 1, txt: 'Reaches 2 tiles. Missed on another tile, it comes 1 tile closer.' },
  'r-split': { nm: 'Pair of Hares', use: 'day', rg: 2, atk: 6, dmg: 2, miss: 1, n: 2, same: 1, draw: 1, txt: 'Two monsters on one tile within 2. A miss does 1. Missed on another tile, they come 1 closer.' },
  'r-run': { nm: 'Past the Fence', use: 'day', rg: 'adj', atk: 4, dmg: 2, miss: 1, pre: 'run', txt: 'Walk, then strike two monsters you passed next to. A miss does 1. You may still walk as well.' },
  'r-bound': { nm: 'Over the Ditch', use: 'day', rg: 'adj', atk: 6, dmg: 3, miss: 1, pre: 'bound', txt: 'Jump onto a tile within 1, then strike a monster next to you. A miss does 1.' },
  'r-yield': { nm: 'Gone Already', use: 'help', when: 'struck', txt: 'When a monster damages you: walk up to your speed.' },
  'r-aid': { nm: 'A Little Lower', use: 'help', when: 'miss', txt: 'After another hero has thrown the die: +4 on it.' },
  'r-parry': { nm: 'Back in the Bush', use: 'help', when: 'struck', txt: 'When a monster next to you hits you: it misses, and goes to a tile within 1.' },
  'r-hitrun': { nm: 'Strike and Step', use: 'will', rg: 'adj', atk: 6, dmg: 2, step: 1, txt: 'Hit or miss: then stand anywhere on your tile.' },
  'o-stealth': { nm: 'Nobody Home', use: 'help', when: 'spawn', txt: 'When you have drawn a monster: it goes away, and its card too.' },
  'o-sneak': { nm: 'Soot and Silence', use: 'help', mine: 1, when: 'hero', start: 1, sneak: 1, txt: 'At the start of your move: +4 on the die and 1 more damage until your next move.' },
  'o-spring': { nm: 'Up the Flue', use: 'help', when: 'card', txt: 'When another hero turns over an encounter: first you go to a tile 2 away.' },
  'o-riposte': { nm: 'Right Back', use: 'day', when: 'struck', rg: 'adj', atk: 7, dmg: 2, keep: 1, txt: 'After a monster next to you has struck at you: strike it. If you miss, you keep the card.' },
  'o-barrage': { nm: 'Bag of Soot', use: 'day', rg: 1, atk: 7, dmg: 2, miss: 1, area: 1, txt: 'Hits every monster on one tile within 1. A miss does 1.' },
  'o-deep': { nm: 'Both Brushes', use: 'day', rg: 'adj', atk: 7, dmg: 2, pinch: 2, txt: 'Hit or miss: next to another hero too, it loses 2 as well.' },
  'o-deft': { nm: 'Quick Feet', use: 'will', rg: 'adj', atk: 7, dmg: 1, pre: 'two', txt: 'Walk 2 spaces first, then strike a monster next to you.' },
  'o-snipe': { nm: 'Loose Brick', use: 'will', rg: 1, atk: 7, dmg: 1, farPlus: 2, txt: 'Reaches 1 tile. +2 on the die if it is 1 tile away.' },
  'o-back': { nm: 'From Behind', use: 'will', rg: 'adj', atk: 7, dmg: 1, backed: 1, txt: '1 more damage if it stands next to another hero.' },
  'o-leap': { nm: 'Over the Roofs', use: 'help', when: 'hero', hop: 2, txt: 'Instead of a walk: stand anywhere on a tile within 2.' },
  'c-lance': { nm: 'Lantern Beam', use: 'will', rg: 1, atk: 6, dmg: 1, dead: 1, txt: 'Reaches 1 tile. Undead lose 1 more.' },
  'c-mend': { nm: 'Now Breathe', use: 'will', rg: 'adj', atk: 8, dmg: 1, nurse: 1, txt: 'If it hits, a hero within 1 tile heals 1.' },
  'c-flare': { nm: 'Cold Cloth', use: 'will', rg: 0, atk: 6, dmg: 1, wash: 1, txt: 'A monster on your tile. If it hits, a hero there shakes off one condition.' },
  'c-advance': { nm: 'Come Along Now', use: 'day', rg: 'adj', atk: 5, dmg: 3, miss: 1, along: 1, txt: 'A miss does 1. Hit or miss: every other hero may go 1 tile.' },
  'c-column': { nm: 'Broad Daylight', use: 'day', rg: 2, atk: 6, dmg: 3, miss: 1, area: 1, txt: 'Hits every monster on one tile within 2. A miss does 1.' },
  'c-beacon': { nm: 'Lit Window', use: 'day', rg: 1, atk: 6, dmg: 2, area: 1, lit: 1, txt: 'Hits every monster on one tile within 1. Heroes there heal 1.' },
  'c-word': { nm: 'Up, Up, Up', use: 'help', mine: 1, when: 'hero', surge: 1, txt: 'One hero, near or far, heals one surge value. No surge is spent.' },
  'c-shield': { nm: 'Not on My Watch', use: 'help', when: 'struck', txt: 'When you or a hero on your tile is hit: it misses. Heroes within 1 tile: +2 armour until your next move ends.' },
  'c-ground': { nm: 'Clean Floor', use: 'help', when: 'hero', rg: 1, at: 1, clean: 1, txt: 'Instead of a blow: a tile within 1 loses its trap or hazard. The next one that would lie there goes away.' },
  'c-bless': { nm: 'You Can Do This', use: 'help', when: 'hero', cheer: 2, txt: 'Heroes within 1 tile: +2 on the die until your next move ends.' },
  'w-step': { nm: 'Minute Hand', use: 'help', mine: 1, when: 'hero', hop: 1, free: 1, txt: 'Stand anywhere on a tile within 1. You may still walk.' },
  'w-shield': { nm: 'Brass Plate', use: 'help', when: 'struck', txt: 'When a monster hits you: it misses. +2 armour until your next move ends.' },
  'w-dispel': { nm: 'Wind It Back', use: 'help', when: 'card', txt: 'When you turn over an encounter: it does nothing.' },
  'w-wave': { nm: 'Pendulum', use: 'will', rg: 0, atk: 7, dmg: 1, area: 1, brush: 1, txt: 'Hits every monster on your tile. Who still stands there goes to a tile within 1.' },
  'w-missile': { nm: 'Flying Spring', use: 'will', rg: 3, atk: 8, dmg: 1, draw: 1, txt: 'Reaches 3 tiles. Missed on another tile, it comes 1 tile closer.' },
  'w-burst': { nm: 'Striking Hour', use: 'will', rg: 1, only: 1, atk: 7, dmg: 1, area: 1, txt: 'Hits every monster on one tile 1 away, not on your own.' },
  'w-ball': { nm: 'Midnight', use: 'day', rg: 1, only: 1, atk: 7, dmg: 3, miss: 1, area: 1, txt: 'Hits every monster on one tile 1 away, not on your own. A miss does 1.' },
  'w-cloud': { nm: 'Hot Steam', use: 'day', rg: 1, at: 1, steam: 3, txt: 'A tile 1 away where nothing lies: all monsters there lose 1 after this move and your next two.' },
  'w-crowd': { nm: 'Standing Room Only', use: 'help', when: 'hero', mob: 1, txt: 'A crowd of paper people on any tile where nothing lies. Put every monster on that tile or next to it. The crowd counts as a hero: armour 14, 1 hit point.' },
  'w-bolt': { nm: 'Three Sparks', use: 'day', rg: 1, atk: 7, dmg: 2, miss: 1, n: 3, txt: 'Up to three monsters within 1 tile. A miss does 1.' }
};
for (k in P) { P[k].box = 'b'; D.POW[k] = P[k]; }
for (k in H) { H[k].box = 'b'; H[k].all = H[k].cards.concat(H[k].more); H[k].extra = []; H[k].strong = STRONG[k]; D.HEROES[k] = H[k]; }
D.CREW = { a: Object.keys(D.HEROES).filter(function (h) { return !D.HEROES[h].box; }), b: Object.keys(H) };   // who came in which box
if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
