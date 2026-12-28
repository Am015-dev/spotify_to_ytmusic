/* Hoardbreakers data: the five heroes of the forest box and their 54 powers. Numbers are those of content/box-e.json (a card is 'e-' + its key there); names and words are ours. What the new words do: fernheroes.js.
   lv = armour, hit points, speed, surge value for levels 1 and 2 (this box has no third). frost = one of the five cards of the ice seller's second set. stays = the card is not turned over */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./fern.js') : root.HBD, k;
var H = D.FERN.HEROES = {
  iceseller: { nm: 'Gesine', role: 'Ice seller', ac: 15, hp: 8, sp: 6, sv: 4, lv: [[15, 8, 6, 4], [16, 10, 6, 5]], cards: ['rg-mark', 'rg-aimed-shot', 'rg-turning-blade', 'rg-quick-hands', 'rg-leap', 'fr-cold-fan', 'fr-ice-fist'], more: ['rg-creep-strike', 'rg-storm-arrow', 'rg-reckless-blow', 'rg-no-trail', 'fr-ice-death', 'fr-hail', 'fr-frost-spider'], ab: 'Fresh ice', abt: 'She has two more cards for once, and they are cold.' },
  balloonist: { nm: 'Albrecht', role: 'Balloonist', ac: 14, hp: 6, sp: 6, sv: 3, lv: [[14, 6, 6, 3], [15, 8, 6, 4]], cards: ['wz-acid-drops', 'wz-colour-ball', 'wz-three-rays', 'wz-spell-coat', 'wz-sticky-web'], more: ['wz-hex-bolt', 'wz-acid-arrow', 'wz-drowse', 'wz-flame-guard', 'wz-hasten'], ab: 'Up we go', abt: 'For 2 of his spaces he flies 1 tile, as often as he likes.' },
  puppeteer: { nm: 'Moritz', role: 'Puppeteer', ac: 15, hp: 8, sp: 5, sv: 4, lv: [[15, 8, 5, 4], [16, 10, 5, 5]], cards: ['br-rousing-song', 'br-quick-blade', 'br-resting-song', 'br-old-tales', 'br-unweave'], more: ['br-darts', 'br-showy-blade', 'br-flourish', 'br-swirl', 'br-many-talents'], ab: 'Light fingers', abt: 'When he steps on a trap a die is thrown: with 5 or more it does not go off.' },
  lockkeeper: { nm: 'Barbara', role: 'Lock keeper', ac: 17, hp: 10, sp: 5, sv: 5, lv: [[17, 10, 5, 5], [18, 12, 5, 6]], cards: ['pa-oath-blade', 'pa-twin-cuts', 'pa-heavy-blow', 'pa-inner-calm', 'pa-hold-fast'], more: ['pa-lunge', 'pa-challenge', 'pa-holy-blow', 'pa-war-cloak', 'pa-brave-heart'], ab: 'Nothing sticks to her', abt: 'At the beginning of her move one condition goes away before it does anything.' },
  gardener: { nm: 'Veit', role: 'Gardener', ac: 16, hp: 8, sp: 6, sv: 4, lv: [[16, 8, 6, 4], [17, 10, 6, 5]], cards: ['dr-cudgel', 'dr-palm-fire', 'dr-storm-bolts', 'dr-long-legs', 'dr-bark-hide'], more: ['dr-bramble-lash', 'dr-ape-form', 'dr-cat-form', 'dr-croc-form', 'dr-berries'], ab: 'Kohlrabi', abt: 'Instead of a blow he calls Kohlrabi, who fights beside him until it falls.' }
};
var CARDS6 = {
  'br-rousing-song': { nm: 'Mister Punch', use: 'will', rg: 'adj', atk: 4, dmg: 1, cheer2: 2, txt: 'A monster next to you. Hit or miss: up to two other heroes on your tile have a good eye.' },
  'br-quick-blade': { nm: 'The Wooden Sword', use: 'will', rg: 'adj', atk: 7, dmg: 1, hi18: 1, txt: 'A monster next to you. 18 or more on the die: 1 more damage.' },
  'br-darts': { nm: 'Hat Pins', use: 'will', rg: 1, atk: 6, dmg: 1, dim18: 1, txt: 'A monster within 1 tile. 18 or more on the die: it has a poor eye.' },
  'br-resting-song': { nm: 'The Interval', use: 'day', rest: 1, txt: 'Instead of a blow: every other hero within 1 tile turns up a help card, or heals 2.' },
  'br-showy-blade': { nm: 'With a Bow', use: 'day', rg: 'adj', atk: 7, dmg: 2, miss: 1, dimall: 1, txt: 'A monster next to you, a miss does 1. Then every monster on your tile has a poor eye.' },
  'br-flourish': { nm: 'The Big Finish', use: 'day', rg: 'adj', atk: 6, dmg: 3, keep: 1, dimmiss: 1, txt: 'A monster next to you. After a miss it has a poor eye, and the card stays up.' },
  'br-swirl': { nm: 'Look at the Strings', use: 'day', lull: 3, txt: 'Instead of a blow: every monster on a tile within 3 is dazed.' },
  'br-many-talents': { nm: 'He Can Do That Too', use: 'help', when: 'flip', txt: 'A hero turns over a help card: it stays up, and this one is turned over.' },
  'br-old-tales': { nm: 'Old Stories', use: 'help', when: 'beaten', stays: 1, txt: 'Stays up: for a monster you beat you draw two things, keep one and put the other under the pile.' },
  'br-unweave': { nm: 'Cut the String', use: 'help', when: 'card', txt: 'An encounter has been turned over: it does not happen.' },
  'dr-cudgel': { nm: 'The Rake', use: 'will', rg: 'adj', atk: 9, dmg: 1, txt: 'A monster next to you.' },
  'dr-palm-fire': { nm: 'Burning Weeds', use: 'will', rg: 1, atk: 7, dmg: 1, txt: 'A monster within 1 tile.' },
  'dr-bramble-lash': { nm: 'The Long Thorn', use: 'will', rg: 1, atk: 5, dmg: 1, reel: 1, txt: 'A monster within 1 tile. If it hits, you may pull it next to you.' },
  'dr-storm-bolts': { nm: 'Rain Is Coming', use: 'day', rg: 3, atk: 7, dmg: 2, miss: 1, n: 3, sky: 1, txt: 'Only under the open sky: one to three monsters within 3 tiles. A miss does 1.' },
  'dr-ape-form': { nm: 'Large and Hairy', use: 'day', start: 1, shape: 'ape', txt: 'At the beginning of your move you are an ape: armour 12, 3 hit points, speed 5, two blows of +4, 2 damage, no other card. At 0 you are yourself again, and lose 2.' },
  'dr-cat-form': { nm: 'Striped and Fast', use: 'day', start: 1, shape: 'cat', txt: 'At the beginning of your move you are a great cat: armour 12, 2 hit points, speed 7, +6, 1 damage. After 4 spaces in a straight line 1 more, and a poor eye for it. At 0 you are yourself again, and lose 1.' },
  'dr-croc-form': { nm: 'A Log with Eyes', use: 'day', start: 1, shape: 'croc', txt: 'At the beginning of your move you are a crocodile: armour 12, 3 hit points, speed 4, +4, 2 damage, miss 1. What you hit cannot walk any more. At 0 you are yourself again, and lose 2.' },
  'dr-long-legs': { nm: 'Garden Boots', use: 'help', when: 'always', stays: 1, txt: 'Stays up: you walk 1 space more under the open sky.' },
  'dr-bark-hide': { nm: 'Bark', use: 'help', when: 'always', txt: '+1 armour. A monster strikes at you with 18 or more on the die: turn it over.' },
  'dr-berries': { nm: 'Gooseberries', use: 'help', when: 'hero', berry: 1, txt: 'Every hero on your tile heals 1.' },
  'pa-oath-blade': { nm: 'The Boat Hook', use: 'will', rg: 'adj', atk: 9, dmg: 1, dead: 1, txt: 'A monster next to you. 1 more damage to the dead.' },
  'pa-twin-cuts': { nm: 'Port and Starboard', use: 'will', duo2: 1, rg: 'adj', atk: 4, dmg: 1, txt: 'A monster next to you, then again one next to you, the same one or another.' },
  'pa-lunge': { nm: 'Two Steps and Hook', use: 'will', rg: 'adj', atk: 8, dmg: 1, lunge: 2, txt: 'You may go up to 2 spaces in a straight line, not over traps. Then a monster next to you.' },
  'pa-heavy-blow': { nm: 'The Lock Gate', use: 'day', rg: 'adj', atk: 8, dmg: 4, keep: 1, txt: 'A monster next to you. After a miss the card stays up.' },
  'pa-challenge': { nm: 'You Come Here', use: 'day', rg: 1, pull: 1, atk: 10, dmg: 3, miss: 1, txt: 'You pull a monster within 1 tile next to you and strike it. A miss does 1.' },
  'pa-holy-blow': { nm: 'Heave, All Together', use: 'day', rg: 'adj', atk: 8, dmg: 3, miss: 1, hail1: 1, txt: 'First every hero on your tile has a good eye. Then a monster next to you, a miss does 1.' },
  'pa-war-cloak': { nm: 'The Big Bell', use: 'day', start: 1, cloak: 1, free: 1, txt: 'At the beginning of your move: until your next one hits of all heroes on your tile do 1 more damage.' },
  'pa-inner-calm': { nm: 'Still Water', use: 'help', when: 'draw', txt: 'You would draw a monster: you do not.' },
  'pa-hold-fast': { nm: 'Not Yet', use: 'help', when: 'surge', txt: 'You are about to use a surge: you heal 1 instead.' },
  'pa-brave-heart': { nm: 'Chin High', use: 'help', when: 'hero', heart: 1, txt: 'A hero next to you gets the brave heart: 1 extra hit point, or he gives it up to lose a condition.' },
  'rg-mark': { nm: 'Chalk on the Block', use: 'will', rg: 'adj', atk: 6, dmg: 1, up19: 1, txt: 'A monster next to you. 19 or 20 on the die: a used help card of yours turns up.' },
  'rg-aimed-shot': { nm: 'Ice Cube', use: 'will', rg: 2, only: 1, atk: 10, dmg: 1, txt: 'A monster within 2 tiles, but not on yours.' },
  'rg-creep-strike': { nm: 'From Behind the Cart', use: 'will', leapto: 1, off1: 1, rg: 1, atk: 5, dmg: 1, txt: 'You stand next to a monster on a tile 1 away and strike it.' },
  'rg-storm-arrow': { nm: 'It Splinters', use: 'day', rg: 2, atk: 6, dmg: 2, miss: 1, spray: 1, txt: 'A monster within 2 tiles, a miss does 1. Hit or miss: every monster next to it loses 1.' },
  'rg-reckless-blow': { nm: 'With the Whole Block', use: 'day', rg: 'adj', atk: 8, dmg: 3, miss: 1, dizzy: 1, txt: 'A monster next to you, a miss does 1. Then you have a poor eye.' },
  'rg-turning-blade': { nm: 'The Ice Saw', use: 'day', rg: 'adj', atk: 7, dmg: 4, keep: 1, txt: 'A monster next to you. After a miss the card stays up.' },
  'rg-quick-hands': { nm: 'Next Customer', use: 'help', when: 'after', txt: 'After a card you can always use: you have a poor eye, and use it again at once.' },
  'rg-leap': { nm: 'Slippery Floor', use: 'help', when: 'hero', slide: 2, txt: 'You or a hero next to you slides up to 2 tiles.' },
  'rg-no-trail': { nm: 'Only a Puddle', use: 'help', when: 'hero', ghost1: 1, txt: 'Until your next move all heroes on your tile walk through monsters and set off no traps.' },
  'fr-cold-fan': { nm: 'Open the Icebox', use: 'day', rg: 1, only: 1, area: 1, atk: 7, dmg: 3, miss: 1, frost: 1, txt: 'Every monster on a tile 1 away. A miss does 1.' },
  'fr-ice-death': { nm: 'Quite Still Now', use: 'day', rg: 1, atk: 0, dmg: 0, keep: 1, freeze: 4, frost: 1, txt: 'A monster within 1 tile that brings 4 experience or less: a hit beats it. After a miss the card stays up.' },
  'fr-hail': { nm: 'The Whole Cart', use: 'day', rg: 4, area: 1, atk: 6, dmg: 2, miss: 1, frost: 1, txt: 'Every monster on one tile within 4. A miss does 1.' },
  'fr-ice-fist': { nm: 'Cold Shoulder', use: 'day', rg: 3, atk: 8, dmg: 3, keep: 1, numb1: 1, frost: 1, txt: 'A monster within 3 tiles. If it hits, it is dazed. After a miss the card stays up.' },
  'fr-frost-spider': { nm: 'Something in the Icebox', use: 'day', call: 'e-frost-spider', frost: 1, txt: 'Instead of a blow: the Cold Spider stands next to you and fights beside you until it falls.' },
  'wz-acid-drops': { nm: 'A Leaky Bag', use: 'will', rg: 1, atk: 8, dmg: 1, near2: 1, txt: 'One monster within 1 tile, or two that stand next to each other.' },
  'wz-colour-ball': { nm: 'A Bag of Paint', use: 'will', rg: 2, atk: 3, dmg: 2, txt: 'A monster within 2 tiles.' },
  'wz-hex-bolt': { nm: 'Sandbag', use: 'will', rg: 1, atk: 6, dmg: 1, hex: 1, txt: 'A monster within 1 tile. The one it hit in your last move it hits again, without a die.' },
  'wz-acid-arrow': { nm: 'It Goes On Dripping', use: 'day', rg: 2, atk: 7, dmg: 3, miss: 1, drip: 1, txt: 'A monster within 2 tiles, a miss does 1. Hit or miss: after its next turn it loses 1 more.' },
  'wz-three-rays': { nm: 'Three Sandbags', use: 'day', rg: 3, atk: 7, dmg: 1, rays: 3, txt: 'Three blows, one after the other, at monsters within 3 tiles.' },
  'wz-drowse': { nm: 'Thin Air', use: 'day', doze: 2, txt: 'Instead of a blow: every monster within 1 tile that brings 2 experience or less is dazed.' },
  'wz-flame-guard': { nm: 'Close to the Burner', use: 'day', flames: 4, txt: 'You have four sparks. A monster next to you hits you: spend one, and it loses 1.' },
  'wz-hasten': { nm: 'A Good Wind', use: 'help', when: 'end', txt: 'A hero on your tile has ended his move: turn over one more card of yours, and he moves once more. Then he has a poor eye.' },
  'wz-spell-coat': { nm: 'Balloon Silk', use: 'help', when: 'hero', coat: 1, txt: 'You or a hero next to you has +1 armour, 16 at most, until a monster throws 17 or more at him.' },
  'wz-sticky-web': { nm: 'All the Ropes', use: 'help', when: 'hero', web3: 3, txt: 'Three threads on a tile 1 away. A monster that wants to leave it takes one away instead.' }
};
var SHAPE = D.FERN.SHAPE = { ape: { id: 'e-shape-ape', nm: 'Ape', ac: 12, hp: 3, sp: 5, back: 2 }, croc: { id: 'e-shape-croc', nm: 'Crocodile', ac: 12, hp: 3, sp: 4, back: 2 }, cat: { id: 'e-shape-cat', nm: 'Great Cat', ac: 12, hp: 2, sp: 7, back: 1 } };
var S = { 'shape-ape': { nm: 'Both Fists', use: 'will', duo2: 1, rg: 'adj', atk: 4, dmg: 2, txt: 'A monster next to you, then again one next to you.' }, 'shape-croc': { nm: 'Snap', use: 'will', rg: 'adj', atk: 4, dmg: 2, miss: 1, clamp: 1, txt: 'A monster next to you, a miss does 1. If it hits, it cannot walk while you are a crocodile.' }, 'shape-cat': { nm: 'Pounce', use: 'will', rg: 'adj', atk: 6, dmg: 1, dash: 1, txt: 'A monster next to you. After 4 spaces in a straight line 1 more damage, and it has a poor eye.' } };
var STRONG = { iceseller: ['rg-mark', 'rg-aimed-shot', 'rg-turning-blade', 'rg-quick-hands', 'rg-no-trail', 'fr-cold-fan', 'fr-ice-fist'], balloonist: ['wz-acid-drops', 'wz-hex-bolt', 'wz-three-rays', 'wz-spell-coat', 'wz-sticky-web'], puppeteer: ['br-rousing-song', 'br-quick-blade', 'br-resting-song', 'br-old-tales', 'br-unweave'], lockkeeper: ['pa-oath-blade', 'pa-twin-cuts', 'pa-heavy-blow', 'pa-inner-calm', 'pa-hold-fast'], gardener: ['dr-cudgel', 'dr-palm-fire', 'dr-storm-bolts', 'dr-bark-hide', 'dr-berries'] };
var pre6 = function (c) { return 'e-' + c; }; for (k in CARDS6) { CARDS6[k].box = 'e'; D.POW['e-' + k] = CARDS6[k]; } for (k in S) { S[k].box = 'e'; S[k].form = 1; D.POW['e-' + k] = S[k]; }
for (k in H) { H[k].box = 'e'; H[k].cards = H[k].cards.map(pre6); H[k].all = H[k].cards.concat(H[k].more.map(pre6)); delete H[k].more; H[k].extra = []; H[k].strong = STRONG[k].map(pre6); H[k].own = [H[k].cards[0]]; D.POW[H[k].cards[0]].mine = 1; D.HEROES[k] = H[k]; }
D.CREW.e = Object.keys(H);
if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
