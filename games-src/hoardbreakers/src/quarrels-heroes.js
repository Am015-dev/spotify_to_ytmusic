/* Hoardbreakers data: the five heroes of the fourth box and their 50 powers. Keys ('d' + key) and numbers are those of content/box-d.json; names and words are ours. What the new words do: quarrelheroes.js.
   numb = a hit monster misses its next turn, eye = who gets a good eye (one other / one / all on my tile), off = not at a monster next to me, stays = the card is not turned over */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./quarrels.js') : root.HBD, k;
var H = D.Q.HEROES = {
  logger: { nm: 'Thea', role: 'Logger', ac: 17, hp: 10, sp: 6, sv: 5, cards: ['df-axe', 'df-great-axe', 'df-sweep', 'df-second-wind', 'df-challenge'], more: ['df-dirk', 'df-feint', 'df-lunge', 'df-cool-head', 'df-shield'], own: ['df-axe'], ab: 'Knows where it falls', abt: '18 or more on her die does 1 more damage.' },
  beekeeper: { nm: 'Ambros', role: 'Beekeeper', ac: 16, hp: 8, sp: 5, sv: 4, cards: ['dc-hammer', 'dc-crossbow', 'dc-mighty-blow', 'dc-mend', 'dc-lantern'], more: ['dc-hallowed-mace', 'dc-halo', 'dc-dawn', 'dc-spirit-axe', 'dc-flare'], own: ['dc-hammer'], ab: 'Honey', abt: 'Whenever he uses a card for once, one hero on his tile heals 1.' },
  falconer: { nm: 'Silke', role: 'Falconer', ac: 15, hp: 8, sp: 6, sv: 4, cards: ['dr-longbow', 'dr-twin-blades', 'dr-quick-shot', 'dr-quarry', 'dr-berries'], more: ['dr-giant-killer', 'dr-thorns', 'dr-arrow-rain', 'dr-sixth-sense', 'dr-pathfinder'], own: ['dr-longbow', 'dr-twin-blades'], ab: 'That one is mine', abt: '1 more damage at monsters whose card she holds.' },
  tailor: { nm: 'Florian', role: 'Tailor', ac: 14, hp: 8, sp: 5, sv: 4, cards: ['dg-steady-hands', 'dg-short-sword', 'dg-knives', 'dg-flurry', 'dg-unseen'], more: ['dg-thin-blade', 'dg-hunting-bow', 'dg-pounce', 'dg-execution', 'dg-tinker'], own: ['dg-steady-hands', 'dg-short-sword'], ab: 'Quick fingers', abt: 'One more action in every move of his, but not a blow.' },
  weatherwoman: { nm: 'Ottilie', role: 'Weather woman', ac: 14, hp: 6, sp: 6, sv: 3, cards: ['dw-jolt', 'dw-grave-hand', 'dw-fan-of-flame', 'dw-great-hand', 'dw-sure-aim'], more: ['dw-fire-bolt', 'dw-fumes', 'dw-green-ray', 'dw-leech', 'dw-door-step'], own: ['dw-jolt'], ab: 'It costs a little', abt: 'Once in her move, after a hit: she may lose 1 to do 1 more.' }
};
var P = {
  'dc-hallowed-mace': { nm: 'The Smoking Can', use: 'will', rg: 'adj', atk: 6, dmg: 1, eye: 'other', txt: 'A monster next to you. If it hits, another hero on your tile has a good eye.' },
  'dc-crossbow': { nm: 'The Queen\'s Sting', use: 'will', rg: 2, atk: 6, dmg: 1, txt: 'Reaches 2 tiles.' },
  'dc-hammer': { nm: 'Hive Tool', use: 'will', rg: 'adj', atk: 6, dmg: 1, nudge: 1, txt: 'A monster next to you. If it hits, you may send it 1 tile away.' },
  'dc-halo': { nm: 'The Whole Swarm', use: 'day', rg: 'adj', atk: 6, dmg: 3, miss: 1, eyes: 1, txt: 'A miss does 1. Every hero on your tile has a good eye.' },
  'dc-mighty-blow': { nm: 'First Honey, Then This', use: 'day', rg: 'adj', atk: 6, dmg: 2, miss: 1, salve: 3, txt: 'A hero on your tile heals 3. Then strike a monster next to you. A miss does 1.' },
  'dc-dawn': { nm: 'A Morning in June', use: 'day', rg: 0, atk: 6, dmg: 2, miss: 1, area: 1, balm: 1, txt: 'Every hero on your tile heals 1. Then strike every monster there. A miss does 1.' },
  'dc-spirit-axe': { nm: 'Two Scouts', use: 'day', rg: 1, atk: 6, dmg: 2, miss: 1, n: 2, txt: 'Up to two monsters within 1 tile. A miss does 1.' },
  'dc-mend': { nm: 'Lindenblossom', use: 'help', when: 'hero', heals: 3, txt: 'You or a hero next to you heals 3.' },
  'dc-lantern': { nm: 'Beeswax Candle', use: 'help', when: 'hero', lamp: 1, txt: 'All traps on your tile are turned up. Or: no hero on your tile has a poor eye any more.' },
  'dc-flare': { nm: 'Over There, Please', use: 'help', when: 'hero', hands: 1, txt: 'The hero on your right takes over a monster of yours. Not a villain, and not a kind that hero has.' },
  'df-axe': { nm: 'The Good Axe', use: 'will', rg: 'adj', atk: 6, dmg: 1, steps: 2, txt: 'A monster next to you. Then you may walk up to 2 spaces.' },
  'df-dirk': { nm: 'Bark Knife', use: 'will', rg: 'adj', atk: 10, dmg: 1, txt: 'A monster next to you. It hardly ever misses.' },
  'df-great-axe': { nm: 'The Big Axe', use: 'will', rg: 'adj', atk: 6, dmg: 1, held: 1, txt: '1 more damage if you began your move next to it.' },
  'df-feint': { nm: 'Look, a Squirrel', use: 'day', rg: 'adj', atk: 8, dmg: 2, miss: 1, numb: 1, txt: 'If it hits, the monster misses its next turn. A miss does 1.' },
  'df-lunge': { nm: 'Timber!', use: 'day', rg: 'adj', pre: 'walk', atk: 6, dmg: 3, miss: 1, chips: 1, txt: 'Walk, then strike a monster next to you. If it hits, every other one next to you loses 1. A miss does 1.' },
  'df-sweep': { nm: 'Clearing', use: 'day', rg: 'adj', atk: 8, dmg: 2, miss: 1, round: 1, eye: 'one', txt: 'Every monster next to you. A miss does 1. Then one hero on your tile has a good eye.' },
  'df-second-wind': { nm: 'Spit in Your Hands', use: 'help', when: 'hero', more1: 1, txt: 'One more action in this move. It may be a blow.' },
  'df-cool-head': { nm: 'Not Impressed', use: 'help', when: 'card', cool: 1, txt: 'You would turn over an encounter: you do not.' },
  'df-challenge': { nm: 'Who Wants Some?', use: 'help', when: 'hero', herd: 3, txt: 'Up to three monsters within 1 tile stand next to you.' },
  'df-shield': { nm: 'Let Me Through', use: 'help', when: 'hero', trade: 1, txt: 'Trade places with a hero within 1 tile.' },
  'dr-longbow': { nm: 'The Long Bow', use: 'will', rg: 2, atk: 8, dmg: 1, off: 1, txt: 'Reaches 2 tiles, but not a monster next to you.' },
  'dr-twin-blades': { nm: 'Beak and Claw', use: 'will', rg: 'adj', atk: 6, dmg: 1, n: 2, txt: 'One monster next to you, then a different one next to you.' },
  'dr-giant-killer': { nm: 'From Very High Up', use: 'day', rg: 2, atk: 8, dmg: 4, miss: 2, txt: 'Reaches 2 tiles. A miss does 2.' },
  'dr-thorns': { nm: 'Jesses and Bells', use: 'day', rg: 2, atk: 6, dmg: 2, miss: 1, numb: 1, txt: 'Reaches 2 tiles. If it hits, the monster misses its next turn. A miss does 1.' },
  'dr-quick-shot': { nm: 'On the Run', use: 'day', rg: 2, pre: 'walk', atk: 8, dmg: 2, miss: 1, txt: 'Walk, then shoot at a monster within 2 tiles. A miss does 1.' },
  'dr-arrow-rain': { nm: 'All Birds at Once', use: 'day', rg: 2, atk: 6, dmg: 2, miss: 1, area: 1, txt: 'Every monster on one tile within 2. A miss does 1.' },
  'dr-sixth-sense': { nm: 'She Hears It First', use: 'help', when: 'card', cool: 1, txt: 'You would turn over an encounter: you do not.' },
  'dr-berries': { nm: 'Blackberries', use: 'help', when: 'hero', picnic: 1, txt: 'Every hero on your tile heals 1.' },
  'dr-quarry': { nm: 'Off the Glove', use: 'help', when: 'hero', quarry: 1, txt: 'You have a good eye. Choose a monster: every hero next to it has one too.' },
  'dr-pathfinder': { nm: 'I Know a Way', use: 'help', when: 'hero', path: 1, txt: 'A trap on your tile is gone. Or: walk, past monsters too.' },
  'dg-thin-blade': { nm: 'The Long Needle', use: 'will', rg: 'adj', atk: 7, dmg: 1, eye: 'one', txt: 'A monster next to you. If it hits, one hero on your tile has a good eye.' },
  'dg-short-sword': { nm: 'The Big Shears', use: 'will', rg: 'adj', atk: 5, dmg: 1, backed: 1, txt: '1 more damage if the monster stands next to another hero.' },
  'dg-hunting-bow': { nm: 'Buttonhole at 40 Paces', use: 'will', rg: 2, atk: 5, dmg: 1, off: 1, txt: 'Reaches 2 tiles, but not a monster next to you.' },
  'dg-knives': { nm: 'A Paper of Pins', use: 'will', rg: 1, atk: 5, dmg: 1, n: 2, txt: 'Up to two different monsters within 1 tile.' },
  'dg-pounce': { nm: 'From Both Sides', use: 'day', rg: 'adj', atk: 5, dmg: 2, pinch: 2, txt: 'Hit or miss: 2 more damage if it stands next to another hero.' },
  'dg-flurry': { nm: 'Three Stitches', use: 'day', duel: 3, txt: 'Three blows in a row with your every-turn cards.' },
  'dg-execution': { nm: 'Now That We Are Alone', use: 'day', rg: 'adj', atk: 5, dmg: 2, lone: 2, txt: 'Hit or miss: 2 more damage if no other monster is on its tile.' },
  'dg-steady-hands': { nm: 'A Steady Hand', use: 'help', when: 'hero', stays: 1, steady: 1, txt: 'Every turn, for one action: a trap on your tile is gone, or you have a good eye.' },
  'dg-unseen': { nm: 'I Was Never Here', use: 'help', when: 'spawn', txt: 'A new tile brings you a monster: the hero on your left takes it. Not a kind that hero has.' },
  'dg-tinker': { nm: 'Give Me That Button', use: 'help', when: 'hero', stays: 1, tinker: 1, txt: 'As often as you like: give up a treasure, and a monster on your tile loses 1.' },
  'dw-grave-hand': { nm: 'First Frost', use: 'will', rg: 1, atk: 5, dmg: 1, numb: 1, txt: 'A monster within 1 tile. If it hits, it misses its next turn.' },
  'dw-fire-bolt': { nm: 'Heat Lightning', use: 'will', rg: 2, atk: 7, dmg: 1, txt: 'Reaches 2 tiles.' },
  'dw-fumes': { nm: 'Ground Fog', use: 'will', rg: 0, atk: 5, dmg: 1, area: 1, txt: 'Every monster on your tile.' },
  'dw-jolt': { nm: 'Static', use: 'will', rg: 'adj', atk: 7, dmg: 1, goOn: 1, txt: 'A monster next to you. Then you may go 1 tile.' },
  'dw-fan-of-flame': { nm: 'A Hot Dry Wind', use: 'day', rg: 1, atk: 7, dmg: 3, miss: 1, area: 1, txt: 'Every monster on one tile within 1. A miss does 1.' },
  'dw-green-ray': { nm: 'The Green Flash', use: 'day', rg: 1, atk: 7, dmg: 4, miss: 2, txt: 'A monster within 1 tile. A miss does 2.' },
  'dw-leech': { nm: 'Low Pressure', use: 'day', rg: 'adj', atk: 7, dmg: 2, miss: 1, drink: 1, txt: 'You heal as much as it loses. A miss does 1.' },
  'dw-great-hand': { nm: 'A Very Small Tornado', use: 'help', when: 'hero', gust: 2, txt: 'For one action: a monster on your tile lands 2 tiles away and misses its next turn.' },
  'dw-door-step': { nm: 'Suddenly Elsewhere', use: 'help', when: 'hero', anywhere: 1, txt: 'You stand on any space you like.' },
  'dw-sure-aim': { nm: 'It Clears Up', use: 'help', when: 'hero', clear: 1, txt: 'Every hero on your tile has a good eye.' }
};
var STRONG = { logger: ['df-axe', 'df-great-axe', 'df-sweep', 'df-second-wind', 'df-cool-head'], beekeeper: ['dc-hammer', 'dc-crossbow', 'dc-mighty-blow', 'dc-mend', 'dc-flare'], falconer: ['dr-longbow', 'dr-twin-blades', 'dr-giant-killer', 'dr-sixth-sense', 'dr-berries'], tailor: ['dg-steady-hands', 'dg-short-sword', 'dg-knives', 'dg-flurry', 'dg-unseen'], weatherwoman: ['dw-jolt', 'dw-grave-hand', 'dw-green-ray', 'dw-great-hand', 'dw-sure-aim'] };
for (k in P) { P[k].box = 'd'; D.POW[k] = P[k]; }
for (k in H) { H[k].box = 'd'; H[k].all = H[k].cards.concat(H[k].more); H[k].extra = []; H[k].strong = STRONG[k]; H[k].own.forEach(function (c) { D.POW[c].mine = 1; }); D.HEROES[k] = H[k]; }
D.CREW.d = Object.keys(H);
if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
