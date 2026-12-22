/* Hoardbreakers data: ids shared with the pictures, numbers, texts. No drawing, no rules. Published or ours: see ../rules-notes.md */
(function (root) { 'use strict';
var D = {};
// ---- heroes: [armour, hit points, speed, surge value]
D.HEROES = {
  fighter: { nm: 'Berta', role: 'Miner', ac: 17, hp: 8, sp: 5, sv: 4, cards: ['sure', 'rush', 'grit', 'again', 'lunch'], more: ['double', 'vault', 'hook', 'forme', 'ready'], extra: ['shove', 'twice', 'circle', 'crash', 'feet'], ab: 'Iron stomach', abt: '+5 on the die to shake off poison.' },
  cleric: { nm: 'Anselm', role: 'Priest', ac: 16, hp: 8, sp: 5, sv: 4, cards: ['glow', 'ward', 'thunder', 'hymn', 'word'], more: ['onward', 'thorns', 'sermon', 'shelter', 'bargain'], extra: ['stern', 'mercy', 'dawn', 'candles', 'carry'], ab: 'Kind hands', abt: 'Whoever is healed on his tile also stops being poisoned or dazed.' },
  paladin: { nm: 'Isaude', role: 'Guard', ac: 17, hp: 8, sp: 6, sv: 4, cards: ['stand', 'dare', 'oath', 'palm', 'clear'], more: ['steady', 'scythe', 'relief', 'courage', 'onme'], extra: ['bash', 'lance', 'verdict', 'vow', 'behind'], ab: 'Steady heart', abt: 'A surge spent on her tile heals 1 more.' },
  rogue: { nm: 'Fitch', role: 'Lock mender', ac: 14, hp: 8, sp: 6, sv: 4, cards: ['lucky', 'jab', 'whirl', 'roll', 'fury'], more: ['dance', 'tumble', 'castle', 'lure', 'nose'], extra: ['flank', 'dart', 'ribs', 'sand', 'hands'], ab: 'Second wind', abt: 'A 20 on his tile turns Fury face up again.' },
  wizard: { nm: 'Sefa', role: 'Star reader', ac: 14, hp: 6, sp: 6, sv: 3, cards: ['arc', 'frost', 'ball', 'mirror', 'ember'], more: ['strings', 'comet', 'hurl', 'unseen', 'peep'], extra: ['gust', 'torch', 'sleep', 'places', 'page'], ab: 'Far hand', abt: 'She opens doors from anywhere on the tile.' }
};
// ---- powers. use: will (every turn), day (once), help (once, no attack). rg: 'adj' or tiles away. when: hero | miss | struck | hit
D.POW = {
  sure: { nm: 'Sure Swing', use: 'will', rg: 'adj', atk: 11, dmg: 1, txt: 'Hits a monster next to you.' },
  rush: { nm: 'Rush In', use: 'will', rg: 'adj', atk: 8, dmg: 1, run: 1, txt: 'Move up to your speed, then hit. You may still move as well.' },
  grit: { nm: 'Last Laugh', use: 'day', rg: 'adj', atk: 7, dmg: 2, heal: 2, keep: 1, txt: 'If it hits, you heal 2. If it misses, you keep the card.' },
  again: { nm: 'Try Again', use: 'help', when: 'miss', keep: 1, txt: 'When any hero misses: roll again. Misses again, card stays.' },
  lunch: { nm: 'Second Lunch', use: 'help', when: 'hero', move: 1, self: 4, txt: 'Instead of a move: heal 4.' },
  glow: { nm: 'Candle Flame', use: 'will', rg: 1, atk: 6, dmg: 1, tileHeal: 1, txt: 'Reaches 1 tile. If it hits, a hero on your tile heals 1.' },
  ward: { nm: 'Warding Blow', use: 'will', rg: 'adj', atk: 6, dmg: 1, ward: 2, txt: 'Hit or miss: a hero on your tile gets +2 armour until you do this again.' },
  thunder: { nm: 'Bell Stroke', use: 'day', rg: 'adj', atk: 6, dmg: 3, miss: 1, hand: 1, txt: 'A miss does 1. Then a monster on your tile goes over to the hero on your right.' },
  hymn: { nm: 'Old Hymn', use: 'help', when: 'hero', song: 2, txt: 'You and another hero on your tile heal 2.' },
  word: { nm: 'Go Away', use: 'help', when: 'hero', rg: 0, send: 2, txt: 'Send a monster on your tile to a tile within 2.' },
  stand: { nm: 'Stand Firm', use: 'will', rg: 'adj', atk: 8, dmg: 1, crowd: 1, txt: '+1 on the die for each monster next to you.' },
  dare: { nm: 'Come Here', use: 'will', rg: 1, atk: 8, dmg: 1, pull: 1, txt: 'Pulls a monster within 1 tile next to you, then hits it.' },
  oath: { nm: 'Oath Blow', use: 'day', rg: 'adj', atk: 9, dmg: 3, miss: 1, song: 1, txt: 'Hit or miss: everyone on your tile heals 1. A miss does 1.' },
  palm: { nm: 'Warm Palm', use: 'help', when: 'hero', next: 2, txt: 'A hero next to you heals 2.' },
  clear: { nm: 'Clear Head', use: 'help', when: 'hero', cure: 1, txt: 'A hero next to you stops being poisoned or dazed.' },
  lucky: { nm: 'Coin Toss', use: 'will', rg: 1, atk: 7, dmg: 1, even: 1, txt: 'Reaches 1 tile. An even number on the die does 1 more.' },
  jab: { nm: 'Jab and Run', use: 'will', rg: 'adj', atk: 7, dmg: 1, after: 1, shove: 1, txt: 'A hit moves the monster 1 space. Then move up to your speed for free.' },
  whirl: { nm: 'Four Knives', use: 'day', rg: 0, atk: 7, dmg: 1, times: 4, step: 1, txt: 'Four throws at monsters on your tile. Then stand anywhere on it.' },
  roll: { nm: 'Not There', use: 'help', when: 'struck', txt: 'When a monster hits you: it misses, and you roll to the next tile.' },
  fury: { nm: 'Fury', use: 'help', when: 'hit', txt: 'When you hit: 1 more damage.' },
  arc: { nm: 'Forked Spark', use: 'will', rg: 1, atk: 7, dmg: 1, n: 2, txt: 'Hits up to two monsters within 1 tile.' },
  frost: { nm: 'Cold Star', use: 'will', rg: 2, atk: 7, dmg: 1, txt: 'Reaches 2 tiles.' },
  ball: { nm: 'Storm Ball', use: 'day', rg: 2, atk: 9, dmg: 2, miss: 1, area: 1, txt: 'Hits every monster on one tile within 2 tiles. A miss does 1.' },
  mirror: { nm: 'Three of Me', use: 'help', when: 'hero', images: 3, txt: '+6 armour. Every miss takes 2 of it away.' },
  ember: { nm: 'Ember Breath', use: 'day', rg: 2, atk: 5, dmg: 1, area: 1, free: 1, txt: 'Hits every monster on one tile within 2. You may still attack.' },
  // the other five of each hero: chosen before the adventure, or won at level 2. at: a tile is chosen, reach in rg. pre: what comes before the blow. No atk = a card that waits (when) or helps
  onward: { nm: 'Walk With Me', use: 'will', rg: 'adj', atk: 6, dmg: 1, lead: 2, txt: 'Hit or miss: a hero on your tile walks 2 spaces.' },
  thorns: { nm: 'Five Thorns', use: 'day', rg: 2, at: 1, lay: 5, txt: 'Lay five thorns on one tile within 2. A monster that stops on one loses 1.' },
  sermon: { nm: 'Loud Sermon', use: 'day', rg: 1, at: 1, plus: 2, flee: 2, txt: 'A tile within 1: other heroes next to a monster there strike, +2. Then those monsters run.' },
  shelter: { nm: 'Not Yet', use: 'help', rg: 2, when: 'acts', txt: 'Before the dungeon acts: a hero within 2 tiles vanishes. Back on any tile next turn.' },
  bargain: { nm: 'We Know This One', use: 'help', when: 'card', txt: 'Any encounter: buying it off costs 1 less for each hero on your tile.' },
  double: { nm: 'Left and Right', use: 'will', rg: 'adj', atk: 4, dmg: 1, blows: 2, txt: 'Two blows at the same monster.' },
  vault: { nm: 'Here I Am', use: 'day', rg: 'adj', atk: 7, dmg: 3, miss: 1, pre: 'jump', txt: 'Jump next to a hero within 2 tiles, then strike. A miss does 1.' },
  hook: { nm: 'Come and Get It', use: 'day', rg: 2, atk: 8, dmg: 3, miss: 1, pre: 'walk', pull: 1, txt: 'Walk, then pull a monster within 2 tiles next to you and strike it. A miss does 1.' },
  forme: { nm: 'Leave It to Me', use: 'help', when: 'card', txt: 'When another hero turns over an encounter: it is yours instead.' },
  ready: { nm: 'On Your Feet', use: 'help', when: 'spawn', txt: 'When a new monster appears: you and a hero on your tile may walk.' },
  steady: { nm: 'Long Look', use: 'will', rg: 'adj', atk: 8, dmg: 1, held: 1, txt: 'Does 1 more if you began your turn next to it.' },
  scythe: { nm: 'Wide Blow', use: 'day', rg: 'adj', atk: 9, dmg: 3, miss: 1, n: 2, txt: 'One or two monsters next to you. A miss does 1.' },
  relief: { nm: 'Change of Guard', use: 'day', rg: 'adj', atk: 8, dmg: 3, miss: 1, pre: 'swap', far: 2, txt: 'Trade places with a hero within 2 tiles, then strike. A miss does 1.' },
  courage: { nm: 'Step Forward', use: 'help', rg: 1, when: 'acts', txt: 'When a monster within 1 tile acts: stand next to it and heal 1.' },
  onme: { nm: 'Only Me', use: 'help', when: 'acts', txt: 'When a monster strikes at you and others: it strikes only you, as if with a 20.' },
  dance: { nm: 'Dance With Me', use: 'will', rg: 2, atk: 7, dmg: 1, set: 1, txt: 'Reaches 2 tiles. Hit or miss: put the monster on your tile or the next one.' },
  tumble: { nm: 'Somersault', use: 'day', rg: 'adj', atk: 7, dmg: 2, miss: 1, leap: 2, txt: 'A miss does 1. Then stand on any tile within 2 and strike again with an every-turn card.' },
  castle: { nm: 'Swap and Stab', use: 'day', rg: 2, atk: 7, dmg: 3, miss: 1, pre: 'swap', far: 1, txt: 'Trade places with a hero within 1 tile, then strike within 2 tiles. A miss does 1.' },
  lure: { nm: 'Psst, Over Here', use: 'help', rg: 3, when: 'hero', send: 1, txt: 'A monster within 3 tiles goes to a tile next to its own.' },
  nose: { nm: 'Good Nose', use: 'help', when: 'struck', txt: 'A trap or attack card hits you: it misses. A trap you may try to stop at once.' },
  strings: { nm: 'On Strings', use: 'will', rg: 1, atk: 9, dmg: 1, send: 1, flat: 1, txt: 'Move a monster within 1 tile by 1 tile. It strikes another one next to it there.' },
  comet: { nm: 'Rolling Fire', use: 'day', rg: 1, at: 1, fire: 3, txt: 'Fire on a tile within 1, rolls instead of you. Three times, after a move: 1 to all monsters there.' },
  hurl: { nm: 'Big Push', use: 'day', rg: 2, atk: 9, dmg: 3, miss: 1, fling: 2, txt: 'Reaches 2 tiles. A miss does 1. Hit or miss: it lands up to 2 tiles away.' },
  unseen: { nm: 'Nobody Here', use: 'help', when: 'hero', hide: 1, txt: 'Until your next turn you are never the nearest hero. Blows at all still hit you.' },
  peep: { nm: 'Paper Eye', use: 'help', rg: 1, when: 'hero', at: 1, look: 1, txt: 'An eye on a tile within 1. It goes 1 tile instead of you. You can open tiles from there.' },
  // our own 25, not published: the named extra pack (D.EXTRA), off by default
  shove: { nm: 'Shoulder', use: 'will', rg: 'adj', atk: 8, dmg: 1, push: 1, txt: 'If it still stands, it is pushed onto the next tile.' },
  twice: { nm: 'Two Tries', use: 'will', rg: 'adj', atk: 6, dmg: 1, best: 1, txt: 'Throw two dice. The better one counts.' },
  circle: { nm: 'Full Circle', use: 'day', rg: 'adj', atk: 8, dmg: 2, round: 1, txt: 'Hits every monster next to you.' },
  crash: { nm: 'Pick and Shovel', use: 'day', rg: 'adj', atk: 10, dmg: 3, miss: 1, txt: 'Both hands, all you have. A miss does 1.' },
  feet: { nm: 'Set Feet', use: 'help', when: 'hero', brace: 3, txt: '+3 armour until your next turn.' },
  stern: { nm: 'Stern Word', use: 'will', rg: 1, atk: 6, dmg: 1, stun: 1, txt: 'Reaches 1 tile. If it still stands, it misses its next move. Not villains.' },
  mercy: { nm: 'Mercy Blow', use: 'will', rg: 'adj', atk: 7, dmg: 1, cureHit: 1, txt: 'If it hits, a hero on your tile stops being poisoned or dazed.' },
  dawn: { nm: 'First Light', use: 'day', rg: 1, atk: 6, dmg: 2, miss: 1, area: 1, txt: 'Hits every monster on one tile within 1. A miss does 1.' },
  candles: { nm: 'Ring of Candles', use: 'day', rg: 'adj', atk: 8, dmg: 2, song: 2, txt: 'Hit or miss: everyone on your tile heals 2.' },
  carry: { nm: 'Get Up', use: 'help', when: 'hero', lift: 3, txt: 'A hero within 2 tiles heals 3.' },
  bash: { nm: 'Shield Bash', use: 'will', rg: 'adj', atk: 7, dmg: 1, stun: 1, txt: 'If it still stands, it misses its next move. Not villains.' },
  lance: { nm: 'Thrown Spear', use: 'will', rg: 1, atk: 8, dmg: 1, txt: 'Reaches 1 tile.' },
  verdict: { nm: 'Verdict', use: 'day', rg: 'adj', atk: 7, dmg: 4, miss: 1, txt: 'The heaviest blow there is. A miss does 1.' },
  vow: { nm: 'Nobody Falls', use: 'day', rg: 'adj', atk: 8, dmg: 2, heal: 4, txt: 'If it hits, you heal 4.' },
  behind: { nm: 'Behind Me', use: 'help', when: 'hero', brace: 2, all: 1, txt: 'You and all heroes on your tile: +2 armour until your next turn.' },
  flank: { nm: 'Two Sides', use: 'will', rg: 'adj', atk: 7, dmg: 1, flank: 3, txt: '+3 on the die if another hero is next to it too.' },
  dart: { nm: 'Long Throw', use: 'will', rg: 2, atk: 6, dmg: 1, txt: 'Reaches 2 tiles.' },
  ribs: { nm: 'Between the Ribs', use: 'day', rg: 'adj', atk: 9, dmg: 3, after: 1, txt: 'After the blow, move up to your speed for free.' },
  sand: { nm: 'Sand in the Eyes', use: 'day', rg: 0, atk: 8, dmg: 1, area: 1, stun: 1, txt: 'Hits every monster on your tile. Who still stands misses its next move.' },
  hands: { nm: 'Quick Hands', use: 'help', when: 'hero', loot: 1, txt: 'You find a treasure.' },
  gust: { nm: 'Push of Air', use: 'will', rg: 1, atk: 7, dmg: 1, push: 1, txt: 'Reaches 1 tile. If it still stands, it is pushed onto the next tile.' },
  torch: { nm: 'Old Flame', use: 'will', rg: 1, atk: 5, dmg: 1, area: 1, txt: 'Hits every monster on one tile within 1.' },
  sleep: { nm: 'Heavy Eyes', use: 'day', rg: 2, atk: 8, dmg: 1, area: 1, stun: 1, txt: 'Every monster on one tile within 2. Who still stands misses its next move.' },
  places: { nm: 'Trade Places', use: 'help', when: 'hero', swap: 1, txt: 'You and another hero trade places, however far away.' },
  page: { nm: 'Second Page', use: 'help', when: 'hero', refresh: 1, txt: 'Turn your used once-only blow up again.' }
};
['lunch', 'hymn', 'palm', 'fury', 'ember'].forEach(function (p) { D.POW[p].mine = 1; });   // the personal card: always in the hand
for (var hero in D.HEROES) D.HEROES[hero].all = D.HEROES[hero].cards.concat(D.HEROES[hero].more);   // the published ten
// ---- monsters. o = orders, the first that fits: at (adj|tile|1|2), do (hit|step|all|open), then the blow [bonus, damage, miss, condition]
D.MON = {
  newt: { nm: 'Tunnel Newt', ac: 16, hp: 1, xp: 1, fam: 'scale', watch: 1, o: [{ at: 'adj', do: 'hit', b: [7, 1], t: 'Next to a hero: stabs. +7, 1 damage' }, { at: 'edge', do: 'open', t: 'Alone at an open edge: lets a friend in' }] },
  archer: { nm: 'Tusk Archer', ac: 13, hp: 1, xp: 1, fam: 'tusk', o: [{ at: 'adj', do: 'hit', b: [6, 1], t: 'Next to a hero: punches. +6, 1 damage' }, { at: 2, do: 'hit', b: [6, 2, 1], shot: 1, t: 'Within 2 tiles: shoots. +6, 2 damage, miss 1' }] },
  brute: { nm: 'Tusk Brute', ac: 15, hp: 2, xp: 2, fam: 'tusk', o: [{ at: 1, do: 'step', b: [9, 1], t: 'Within 1 tile: steps up and clubs. +9, 1 damage' }] },
  cultist: { nm: 'Red Hood', ac: 14, hp: 1, xp: 1, fam: 'hood', o: [{ at: 1, do: 'step', b: [6, 1, 0, 'poison'], t: 'Within 1 tile: steps up, wet knife. +6, 1 damage, poison' }] },
  digger: { nm: 'Deep Digger', ac: 16, hp: 2, xp: 2, fam: 'deep', watch: 1, o: [{ at: 'adj', do: 'hit', b: [8, 1], t: 'Next to a hero: hammers. +8, 1 damage' }, { at: 'edge', do: 'open', t: 'Alone at an open edge: lets a friend in' }] },
  jelly: { nm: 'Drift Jelly', ac: 15, hp: 2, xp: 2, fam: 'odd', o: [{ at: 'adj', do: 'hit', b: [7, 1, 1, 'poison'], t: 'Next to a hero: stings. +7, 1 damage, poison, miss 1' }, { at: 1, do: 'step', b: [7, 1, 0, 'daze'], t: 'Within 1 tile: floats up and grabs. +7, 1 damage, dazed' }] },
  murmur: { nm: 'Murmur', ac: 14, hp: 2, xp: 3, fam: 'odd', o: [{ at: 1, do: 'all', b: [8, 1, 0, 'daze'], t: 'Within 1 tile: babbles at all heroes. +8, 1 damage, dazed' }] },
  fiend: { nm: 'Ember Fiend', ac: 16, hp: 1, xp: 3, fam: 'deep', trio: 1, o: [{ at: 1, do: 'step', b: [11, 1], t: 'Comes as three. Within 1 tile: steps up and cuts. +11, 1 damage' }] },
  bear: { nm: 'Cave Bear', ac: 14, hp: 2, xp: 2, fam: 'beast', o: [{ at: 'tile', do: 'all', b: [6, 2], t: 'On a hero\'s tile: claws at all there. +6, 2 damage' }, { at: 1, do: 'step', b: [8, 2, 0, 'daze'], t: 'Within 1 tile: leaps. +8, 2 damage, dazed' }] },
  viper: { nm: 'Coal Viper', ac: 13, hp: 1, xp: 1, fam: 'scale', o: [{ at: 1, do: 'step', b: [7, 0, 0, 'poison'], t: 'Within 1 tile: slides up and bites. +7, poison' }] },
  // villains, armour, hit points, experience and orders as printed. most = walks to (or strikes) the hero with most hit points, all others go to the closest. A blow's 6th word moves the hero who is hit
  chief: { nm: 'Chief Skrit', ac: 17, hp: 6, xp: 5, fam: 'scale', villain: 1, most: 1, o: [{ at: 'adj', do: 'hit', b: [8, 2], slip: 1, t: 'Next to a hero: stabs and slips away. +8, 2 damage' }, { at: 1, do: 'step', b: [8, 2], t: 'Within 1 tile: steps up and stabs. +8, 2 damage' }] },
  captain: { nm: 'Captain Morrow', ac: 16, hp: 8, xp: 5, fam: 'deep', villain: 1, o: [{ at: 'adj', do: 'hit', b: [8, 1, 0, '', '', 'push'], t: 'Next to a hero: shield first. +8, 1 damage, pushed 1 tile away' }, { at: 1, do: 'hit', b: [8, 1, 0, 'poison'], shot: 1, then: 1, t: 'Within 1 tile: throws a wet knife, then steps up. +8, 1 damage, poison' }] },
  statue: { nm: 'The Stone King', the: 1, ac: 13, ac2: 15, hp: 10, xp: 5, fam: 'deep', villain: 1, rage: 4, walk2: 2, o: [{ at: 'adj', do: 'hit', b: [8, 1, 0, '', '', 'push'], t: 'Next to a hero: a slow fist. +8, 1 damage, pushed 1 tile away' }, { at: 1, do: 'step', b: [10, 1, 0, 'daze'], t: 'Within 1 tile: steps up. +10, 1 damage, dazed. Cracks at 4 hit points: armour 15, and faster' }],
    o2: [{ at: 1, do: 'step', b: [10, 2, 0, '', '', 'push2'], sweep: 1, t: 'Cracked, within 1 tile: steps up, sweeps at all next to him. +10, 2 damage, thrown 2 tiles' }, { at: 2, do: 'step', b: [12, 3, 0, 'daze'], t: 'Cracked, within 2 tiles: runs up. +12, 3 damage, dazed' }] },
  dragon: { nm: 'The Red One', the: 1, ac: 16, hp: 12, xp: 6, fam: 'scale', villain: 1, big: 1, most: 1, o: [{ at: 'adj', do: 'all', many: 1, b: [10, 1, 0, '', '', 'push'], t: 'Next to more than one hero: its tail, at each. +10, 1 damage, pushed 1 tile away' }, { at: 1, do: 'hit', far: 1, b: [10, 1, 0, 'daze', '', 'pull'], t: 'Within 1 tile: bites the farthest hero there. +10, 1 damage, dazed, pulled next to it' }] },
  caller: { nm: 'Kite Harrow', ac: 14, hp: 7, xp: 5, fam: 'tusk', villain: 1, o: [{ at: 1, do: 'crowd', b: [8, 1, 0, '', '', 'blow'], shot: 1, t: 'Two or more heroes on a tile within 1: wind at each. +8, 1 damage, blown 1 tile along the arrow' }, { at: 1, do: 'hit', b: [8, 1], shot: 1, t: 'One hero within 1 tile: lightning. +8, 1 damage' }] },
  eye: { nm: 'Madame Blink', ac: 17, hp: 9, xp: 6, fam: 'odd', villain: 1, o: [{ at: 'adj', do: 'ray', slip: 1, t: 'Next to a hero: a die picks one of five looks, then she flutters off' }, { at: 3, do: 'ray', shot: 1, most: 1, t: 'Within 3 tiles: a die picks one of five looks for the hero with most hit points' }] },
  maw: { nm: 'Old Gulp', ac: 14, hp: 10, xp: 5, fam: 'odd', villain: 1, o: [{ at: 'adj', do: 'hit', most: 1, b: [12, 3, 1], t: 'Next to a hero: bites the one with most hit points. +12, 3 damage, miss 1' }, { at: 2, do: 'hit', b: [10, 2, 0, 'daze', '', 'pull'], shot: 1, t: 'Within 2 tiles: his tongue. +10, 2 damage, dazed, pulled next to him' }] },
  // three villains of our own, for our own places only. o2 = the orders from `rage` hit points down. big = stands on 2 x 2 spaces
  ogre: { nm: 'Grub', ac: 14, hp: 8, xp: 6, fam: 'tusk', villain: 1, ours: 1, o: [{ at: 'tile', do: 'all', b: [7, 2], t: 'On a hero\'s tile: swings at all there. +7, 2 damage' }, { at: 1, do: 'step', b: [9, 2], t: 'Within 1 tile: steps up and grabs. +9, 2 damage' }] },
  witch: { nm: 'Mother Sallow', ac: 15, hp: 6, xp: 6, fam: 'hood', villain: 1, ours: 1, o: [{ at: 'adj', do: 'hit', b: [7, 1, 0, 'poison'], slip: 1, t: 'Next to a hero: hot ladle, then slips away. +7, 1 damage, poison' }, { at: 2, do: 'hit', b: [8, 2, 1], shot: 1, t: 'Within 2 tiles: throws a jar. +8, 2 damage, miss 1' }] },
  shade: { nm: 'The Man Without a Lamp', the: 1, ac: 15, hp: 7, xp: 7, fam: 'odd', villain: 1, ours: 1, o: [{ at: 'tile', do: 'all', b: [7, 1, 0, 'daze'], t: 'On a hero\'s tile: touches all there. +7, 1 damage, dazed' }, { at: 1, do: 'hit', b: [8, 2], shot: 1, t: 'Within 1 tile: calls a name. +8, 2 damage' }] }
};
D.CLOSER = 'Else: 1 tile closer';
// the five looks of Madame Blink: up to = the highest die that picks it
D.RAYS = [{ to: 4, b: [8, 1, 0, '', '', 'drop'], t: 'the hungry look: +8, 1 damage, and a treasure is gone' }, { to: 8, b: [8, 2, 1], t: 'the burning look: +8, 2 damage, miss 1' }, { to: 12, b: [8, 1, 0, 'daze'], t: 'the sleepy look: +8, 1 damage, dazed' }, { to: 16, b: [8, 1, 0, 'poison'], t: 'the green look: +8, 1 damage, poison' }, { to: 20, b: [8, 1, 0, '', '', 'push'], t: 'the hard look: +8, 1 damage, pushed 1 tile away' }];
// ---- tiles, drawn with the arrow side at the bottom (S is always open). a: b = black arrow (an encounter comes with it)
var T = function (id, ex, a, mark, walls, pillars, nm, o) { return Object.assign({ id: id, exits: ex, arrow: a === 'b' ? 'black' : a === 'w' ? 'white' : '', mark: mark, walls: walls || [], pillars: pillars || [], name: nm || '', dir: 'S', markKind: +id.slice(1) % 2 ? 'bones' : 'mushroom' }, o); };
// t01 to t20 plain, t21 and t22 long halls (one more tile is laid behind them), t23 to t40 special: two gates with five rooms each, three ways in, two ways out, the vault.
// door: 1 = a door can stand on it. Counts as published; layouts, names and the share of black arrows are ours
D.TILES = [
  T('t01', 'NESW', 'w', [1, 1], [], [[2, 2]], 'Crossroads'), T('t02', 'NS', 'w', [2, 1], [[0, 0], [0, 3]], [], 'Narrow way', { door: 1 }), T('t03', 'ESW', 'b', [2, 1], [], [], 'Long gallery'),
  T('t04', 'NES', 'w', [1, 2], [[0, 0]], [], 'Mushroom bend'), T('t05', 'NSW', 'b', [2, 1], [[3, 3]], [], 'Dripping cave'), T('t06', 'ES', 'w', [1, 1], [[0, 0], [3, 3]], [], 'Tight corner', { door: 1 }),
  T('t07', 'SW', 'b', [2, 1], [[3, 0]], [], 'Old camp'), T('t08', 'NESW', 'b', [2, 2], [[1, 1]], [], 'Broken pillar'), T('t09', 'NS', 'b', [1, 1], [], [[3, 2]], 'Cart track', { door: 1 }),
  T('t10', 'NES', 'b', [2, 2], [[3, 0]], [], 'Warm stones'), T('t11', 'NSW', 'w', [1, 1], [], [], 'Quiet hall', { door: 1 }), T('t12', 'NESW', 'w', [2, 1], [[0, 0], [3, 3]], [], 'Four winds'),
  T('t13', 'ESW', 'w', [1, 2], [], [[1, 0]], 'Salt vein'), T('t14', 'NES', 'w', [2, 1], [], [], 'Rope bridge', { door: 1 }), T('t15', 'NSW', 'b', [1, 2], [[0, 3]], [], 'Ember crack'),
  T('t16', 'NES', 'w', [1, 1], [[3, 3]], [], 'Old stove', { door: 1 }), T('t17', 'NSW', 'b', [2, 2], [[0, 0]], [], 'Bone heap'), T('t18', 'NESW', 'w', [2, 1], [], [[1, 2]], 'Dry well'),
  T('t19', 'ES', 'b', [2, 2], [[0, 0]], [], 'Hidden steps', { door: 1 }), T('t20', 'NSW', 'w', [1, 2], [[3, 0], [3, 3]], [], 'Soft sand'),
  T('t21', 'NS', 'w', [1, 1], [[0, 1]], [], 'Long hall', { long: 1 }), T('t22', 'NS', 'b', [2, 2], [[3, 1]], [], 'Long drop', { long: 1 }),
  T('t23', 'NESW', 'w', [1, 1], [], [[0, 0], [3, 0]], 'Iron gate', { kind: 'gate', set: 'iron' }), T('t24', 'S', '', [1, 1], [[0, 0]], [], 'Guard room', { kind: 'room', set: 'iron' }), T('t25', 'ES', '', [1, 1], [[0, 0]], [], 'Armoury', { kind: 'room', set: 'iron' }),
  T('t26', 'SW', '', [2, 1], [[3, 0]], [], 'Drill hall', { kind: 'room', set: 'iron' }), T('t27', 'NS', '', [2, 2], [], [[0, 1]], 'Mess hall', { kind: 'room', set: 'iron' }), T('t28', 'NESW', '', [1, 1], [], [], 'Iron throne hall', { kind: 'room', set: 'iron', large: 1 }),
  T('t29', 'NESW', 'w', [2, 1], [], [[0, 0], [3, 0]], 'Bone gate', { kind: 'gate', set: 'bone' }), T('t30', 'S', '', [1, 1], [[3, 0]], [], 'Old shrine', { kind: 'room', set: 'bone' }), T('t31', 'ES', '', [1, 1], [[0, 0]], [], 'Ash pit', { kind: 'room', set: 'bone' }),
  T('t32', 'SW', '', [2, 1], [[3, 0]], [], 'Cold kitchen', { kind: 'room', set: 'bone' }), T('t33', 'NS', '', [1, 2], [], [[3, 1]], 'Cracked vault', { kind: 'room', set: 'bone' }), T('t34', 'NESW', '', [1, 1], [], [], 'Dragon hall', { kind: 'room', set: 'bone', large: 1 }),
  T('t35', 'NESW', '', [2, 0], [], [], 'Old battlefield', { kind: 'start', room: 'start', feat: [['stairs', 3, 1]] }), T('t36', 'NESW', '', [2, 0], [], [], 'Iron stair', { kind: 'start', room: 'start', feat: [['stairs', 3, 1]] }), T('t37', 'NESW', '', [2, 0], [], [], 'Bone stair', { kind: 'start', room: 'start', feat: [['stairs', 3, 1]] }),
  T('t38', 'S', 'w', [2, 2], [[0, 0]], [], 'Tunnel out', { kind: 'exit' }), T('t39', 'S', 'w', [1, 2], [[3, 0]], [], 'Safe door', { kind: 'exit' }), T('t40', 'ESW', 'w', [1, 1], [], [], 'Deep vault', { kind: 'vault', feat: [['gold', 2, 0]] })
];
D.TILE = {}; D.TILES.forEach(function (t) { D.TILE[t.id] = t; });
D.TILE['start-a'] = { id: 'start-a', exits: 'NESW', arrow: '', mark: [1, 1], walls: [], pillars: [], name: 'Way in', room: 'start', dir: 'S', feat: [['stairs', 3, 1]] };
D.TILE['start-b'] = { id: 'start-b', exits: 'NESW', arrow: '', mark: [2, 1], walls: [], pillars: [], name: 'Way in', room: 'start', dir: 'S', feat: [['stairs', 0, 1]] };
D.TILE.bell = { id: 'bell', exits: 'ESW', arrow: 'white', mark: [2, 1], walls: [], pillars: [[0, 0], [3, 0]], name: 'Bell cave', room: 'hoard', dir: 'S', feat: [['gold', 2, 0]] };
// ---- encounters. k: attack | event | curse | env | hazard | trap. who: me | tile | near (within 1) | all. b as above, 5th = condition on a miss
var C = function (id, k, nm, txt, o) { o = o || {}; o.id = id; o.k = k; o.nm = nm; o.txt = txt; return o; };
D.ENC = [
  C('bomb', 'attack', 'Flash Pot', 'All heroes within 1 tile: +8, dazed. Then every guard goes 1 tile towards an open edge.', { who: 'near', b: [8, 0, 0, 'daze'], then: 'guards' }),
  C('bolt', 'attack', 'Out of the Dark', 'You: +10, 1 damage.', { who: 'me', b: [10, 1] }),
  C('blast', 'attack', 'Foul Air Burns', 'All on your tile: +8, 2 damage, miss 1. Then you are thrown one tile on.', { who: 'tile', b: [8, 2, 1], then: 'throw' }),
  C('tremor', 'attack', 'Loose Ceiling', 'All heroes: +8, 1 damage.', { who: 'all', b: [8, 1] }),
  C('quake', 'attack', 'The Mountain Turns', 'All heroes: +6, 2 damage and dazed, miss 1.', { who: 'all', b: [6, 2, 1, 'daze'] }),
  C('spores', 'attack', 'Puffball', 'All heroes within 1 tile: +8, dazed and poisoned.', { who: 'near', b: [8, 0, 0, 'daze+poison'] }),
  C('lurker', 'attack', 'Something Followed You', 'You: +8, 1 damage and poison. A monster steps onto your tile.', { who: 'me', b: [8, 1, 0, 'poison'], then: 'here' }),
  C('grasp', 'attack', 'Arms in the Wall', 'All on your tile: +4, 3 damage and dazed, miss 1.', { who: 'tile', b: [4, 3, 1, 'daze'] }),
  C('arrow', 'attack', 'Loose Floor Stone', 'You: +8, 2 damage and poison, miss 1.', { who: 'me', b: [8, 2, 1, 'poison'] }),
  C('steam', 'attack', 'Steam Crack', 'All on your tile: +8, 2 damage, miss 1.', { who: 'tile', b: [8, 2, 1] }),
  C('reek', 'attack', 'Yellow Smoke', 'All on your tile: +8, 1 damage and poison, miss: poison.', { who: 'tile', b: [8, 1, 0, 'poison', 'poison'] }),
  C('wire', 'attack', 'Thin Wire', 'You: +10, poison. A monster comes to the nearest open edge.', { who: 'me', b: [10, 0, 0, 'poison'], then: 'edge' }),
  C('spray', 'attack', 'Fire Spray', 'All on your tile: +6, 3 damage, miss 1.', { who: 'tile', b: [6, 3, 1] }),
  C('dream', 'attack', 'Dream With Open Eyes', 'You: +8, 1 damage and dazed.', { who: 'me', b: [8, 1, 0, 'daze'] }),
  C('ghost', 'event', 'A Friendly Ghost', 'Turn one used daily card up again. Then draw another card.', { fx: 'ghost', more: 1 }),
  C('fester', 'event', 'Bad Blood', 'Every poisoned hero loses 1. Then draw another card.', { fx: 'fester', more: 1 }),
  C('leap', 'event', 'Leap', 'A monster on your tile does 2 damage to you. None there: one comes to the nearest open edge.', { fx: 'leap' }),
  C('heat', 'event', 'Unbearable Heat', 'Every hero loses 1.', { fx: 'heat' }),
  C('stray', 'event', 'Footsteps', 'A monster comes to the nearest open edge.', { fx: 'stray' }),
  C('swap', 'event', 'Where Was I?', 'Every hero passes one monster card on. Then draw another card.', { fx: 'swap', more: 1 }),
  C('hurry', 'event', 'They Hurry', 'The nearest monster not on a hero\'s tile comes 1 tile closer. Then draw another card.', { fx: 'hurry', more: 1 }),
  C('mend', 'event', 'Second Breath', 'A wounded monster heals 1.', { fx: 'mend' }),
  C('thief', 'event', 'Quick Fingers', 'You lose a treasure.', { fx: 'thief' }),
  C('lost', 'event', 'All Tunnels Look Alike', 'The bottom tile of the stack goes on top.', { fx: 'lost' }),
  C('call-deep', 'event', 'Hammers Below', 'Five monster cards: the deep folk among them come next.', { fx: 'call', fam: 'deep' }),
  C('call-tusk', 'event', 'War Drums', 'Five monster cards: the tusked among them come next.', { fx: 'call', fam: 'tusk' }),
  C('call-scale', 'event', 'Scales on Stone', 'Five monster cards: the scaled among them come next.', { fx: 'call', fam: 'scale' }),
  C('call-odd', 'event', 'It Smells Wrong Here', 'Five monster cards: the odd ones among them come next.', { fx: 'call', fam: 'odd' }),
  C('scream', 'event', 'A Cry for Help', 'The monster nearest to you opens a new tile. A monster stands on it.', { fx: 'scream' }),
  C('seen', 'event', 'Seen!', 'A new tile opens at the edge nearest to you. A guard stands on it if one is near.', { fx: 'seen' }),
  C('pack', 'event', 'Somebody\'s Pack', 'It lies on a tile without a hero. Who ends a move there finds a treasure. Then draw another card.', { fx: 'pack', more: 1 }),
  C('lair', 'event', 'Somebody Lives Here', 'The bottom tile opens at the edge nearest to you. A monster stands on it, and a treasure lies there.', { fx: 'lair' }),
  C('strap', 'curse', 'Torn Strap', '-4 armour. Stand still for a whole turn to mend it.', {}),
  C('jinx', 'curse', 'Black Cat', 'You draw one more encounter each turn. After it, 10 or more on the die ends this.', {}),
  C('rage', 'curse', 'Red Mist', 'You lose 1 at the start of your turn. Beat a monster to end this.', {}),
  C('dread', 'curse', 'Dread', 'You lose 1 when you walk onto another tile. 10 or more at the end of your move ends this.', {}),
  C('shakes', 'curse', 'The Shakes', '-4 on your attacks. 10 or more at the end of your move ends this.', {}),
  C('marked', 'curse', 'Marked', 'Each turn the nearest monster on another tile jumps next to you. 10 or more ends this.', {}),
  C('cage', 'curse', 'The Cage', '-2 armour, and you cannot walk. You or a hero on your tile opens it: 10 or more instead of a blow.', {}),
  C('hours', 'curse', 'Lost Hours', 'You vanish. A monster stands where you stood. At the start of your next turn you come back on any tile.', {}),
  C('snipers', 'env', 'Eyes in the Dark', 'End your move on a tile without another hero: lose 1.', {}),
  C('alarm', 'env', 'Alarm', 'After each turn the hero passes one monster card on.', {}),
  C('ring', 'env', 'Surrounded', 'A hero with no monster card after exploring draws one. It comes to the nearest open edge.', {}),
  C('glowwall', 'env', 'Glowing Walls', 'End your move next to a wall: lose 1.', {}),
  C('oiled', 'env', 'Oiled Springs', '-4 when you try to stop a trap.', {}),
  C('poor', 'env', 'Slim Pickings', 'Whoever finds a treasure draws two and keeps the cheaper one.', {}),
  C('cavein', 'hazard', 'Cave-In', 'All on your tile: +9, 2 damage, miss 1.', { b: [9, 2, 1], once: 1 }),
  C('vapour', 'hazard', 'Green Vapour', 'Lies on your tile. Whoever walks in or starts there is poisoned.', { lies: 1 }),
  C('pit', 'hazard', 'Deep Pit', 'All on your tile: +10, 2 damage, and down into the pit. Start of a turn: 10 or more gets you out, else no move.', { b: [10, 2, 0, 'pit'], lies: 1 }),
  C('darts', 'trap', 'Dart Wall', 'Lies on your tile. Each turn, all there: +8, 2 damage and poison, miss 1.', { b: [8, 2, 1, 'poison'] }),
  C('boulder', 'trap', 'Rolling Boulder', 'Each turn it rolls 1 tile to the nearest hero. All there lose 2.', { roll: 1 }),
  C('blades', 'trap', 'Spinning Blades', 'Each turn it comes 1 tile closer. All there: +8, 2 damage, miss 1.', { roll: 1, b: [8, 2, 1] }),
  C('lava', 'trap', 'Creeping Lava', 'Each turn it creeps onto one more tile next to it. All on its tiles lose 1. Stopping it clears them all.', { creep: 1 })
];
// our own cards, not published: a named extra pack, off by default (newGame: extra). Encounters, treasures and five power cards a hero
D.EXTRA = { nm: 'The Attic Box', txt: '36 cards of our own: 6 encounters, 5 treasures, 25 hero cards.', enc: [
  C('trade', 'event', 'A Fair Trade', 'You lose your newest treasure and draw a new one. Without a treasure nothing happens.', { fx: 'trade' }),
  C('lead', 'curse', 'Heavy Legs', '-2 speed. 10 or more at the end of your move ends this.', {}),
  C('loud', 'curse', 'Loud Boots', 'You cannot buy off encounters. 10 or more at the end of your move ends this.', {}),
  C('lamps', 'env', 'Lamps Out', '-2 on every blow at a monster on another tile.', {}),
  C('floor', 'hazard', 'Rotten Floor', 'Lies on your tile. Whoever ends a move there throws: under 10 he loses 1.', { lies: 1 }),
  C('pipe', 'trap', 'Hissing Pipe', 'Lies on your tile. Each turn, all there: +8, 1 damage and dazed.', { b: [8, 1, 0, 'daze'] })
], items: [] };   // items: below, with the others
// things that lie on a tile, one a tile, shown like a trap. work = what a hero can do there instead of a blow (doors: see the engine)
D.THINGS = [C('packed', 'thing', 'Somebody\'s Pack', 'End your move here: a treasure is in it.'), C('carpet', 'thing', 'Grandmother\'s Carpet', 'Instead of a walk, its owner lets it fly 1 tile, with everybody on it.'), C('door', 'thing', 'Shut Door', 'Stand next to it and try it. It may be open, locked, or worse.')];
D.E = {}; D.ENC.concat(D.EXTRA.enc, D.THINGS).forEach(function (c) { D.E[c.id] = c; });
D.DOORS = ['open', 'open', 'open', 'trap', 'trap', 'lock', 'lock', 'lock'];   // 8 as published, the mix is ours
// ---- chamber cards, turned over when a gate is found. foe: a villain, add: figures that stand there, each: monsters every hero draws. win: the foe, or all that stand there
var R = function (id, nm, txt, o) { return Object.assign({ id: id, nm: nm, txt: txt, add: [], each: 1, win: o.foe ? 'foe' : 'all' }, o); };
D.ROOMS = [
  R('hoard', 'The Hoard', 'The Red One lies on the gold. Beat it.', { foe: 'dragon' }), R('den-chief', 'Skrit\'s Den', 'Chief Skrit hides behind his guards. Beat him.', { foe: 'chief' }), R('den-captain', 'The Captain\'s Table', 'Captain Morrow is at dinner. Beat him.', { foe: 'captain' }),
  R('den-caller', 'The Windy Hall', 'Kite Harrow flies a kite indoors. Beat him.', { foe: 'caller' }), R('den-maw', 'The Old Kettle', 'Something large sits in it and swallows. Beat Old Gulp.', { foe: 'maw' }), R('den-statue', 'The Stone Throne', 'The King of stone gets up. Beat him.', { foe: 'statue' }),
  R('den-eye', 'The Room That Looks', 'Five eyes open, one after the other. Beat Madame Blink.', { foe: 'eye' }), R('horde', 'No End of Them', 'Every hero draws two monsters. Beat all who stand here.', { each: 2 }), R('cells', 'The Cells', 'A Digger holds the keys. Beat all who stand here.', { add: ['digger'] }),
  R('camp', 'War Camp', 'Tusks round a fire. Beat all who stand here.', { add: ['brute', 'archer'] }), R('bears', 'Bear Den', 'It smells of honey and worse. Beat all who stand here.', { add: ['bear', 'bear'] }), R('choir', 'The Choir', 'Red Hoods sing to the dragon. Beat all who stand here.', { add: ['cultist', 'cultist'] }),
  R('nest', 'Cold Nest', 'The floor moves. Beat all who stand here.', { add: ['viper', 'viper'] }), R('spoils', 'The Spoils', 'Something mumbles on the treasure. Beat all who stand here.', { add: ['murmur'] })
];
D.ROOM = {}; D.ROOMS.forEach(function (r) { D.ROOM[r.id] = r; });
// ---- treasures. n = copies. atk/ac = lasting bonus (only the best counts)
var I = function (id, nm, txt, o) { o = o || {}; o.id = id; o.nm = nm; o.txt = txt; o.n = o.n || 1; return o; };
D.ITEMS = [
  I('sword1', 'Keen Sword', '+1 on the die against monsters next to you.', { atk: 1 }), I('sword2', 'Old Kings\' Sword', '+2 on the die against monsters next to you.', { atk: 2 }),
  I('amulet', 'Lucky Amulet', '+1 armour.', { ac: 1 }), I('banner', 'Shield of the Watch', '+2 armour for you and all heroes on your tile.', { ac: 2, tile: 1 }), I('buckler', 'Small Shield', '+1 armour.', { ac: 1 }),
  I('boots', 'Good Boots', '+1 speed.', { sp: 1 }), I('bracers', 'Bracers', 'Once: take 1 less damage.', { when: 'hurt', flip: 1 }), I('gloves', 'Heavy Gloves', '+1 damage to monsters next to you.', { dmg: 1 }),
  I('hammer', 'Smith\'s Hammer', '+1 on the die next to you, +3 if you did not move.', { atk: 1, still: 3 }), I('charm', 'Rabbit\'s Foot', 'Once, after any throw: throw the die again.', { when: 'miss', n: 2 }),
  I('pearl', 'Black Pearl', 'Once: turn a used card or treasure up again.', { when: 'hero', fx: 'flip', things: 1, flip: 1 }), I('salve', 'Healing Salve', 'Once: you or a hero next to you heals 2.', { when: 'hero', fx: 'heal', n: 3 }),
  I('salts', 'Smelling Salts', 'Once, at any time: you or a hero next to you stops being poisoned or dazed.', { when: 'hero', fx: 'cure', n: 2 }), I('tonic', 'Morning Tonic', 'Once: turn a used card up again.', { when: 'hero', fx: 'flip' }),
  I('swift', 'Quick Broth', 'Once: move up to your speed for free.', { when: 'hero', fx: 'run' }), I('ringstar', 'Ring of Sparks', 'Once: +8, 1 damage within 2 tiles. You may still attack.', { when: 'hero', fx: 'bolt', flip: 1, atkp: { rg: 2, atk: 8, dmg: 1, free: 1 } }),
  I('staff', 'Storm Staff', '+2 on the die against monsters within 1 tile.', { atk: 2, far: 1 }), I('book', 'Book of Deeds', 'Once: go up to level 2.', { when: 'hero', fx: 'level' }),
  I('edge', 'Whisper Blade', '+2 on the die next to you. 18 or more on the die does 1 more.', { atk: 2, crit: 18 }), I('fang', 'Fang Pick', '+1 on the die next to you. 19 or more does 1 more.', { atk: 1, crit: 19 }),
  I('picks', 'Lock Picks', '+4 when you try to stop a trap or open a lock.', { trap: 4 }),
  I('discus', 'Round Thrower', '+2 armour. Every turn: throw it, +6, 1 damage within 2 tiles. You may still attack.', { ac: 2, when: 'hero', fx: 'bolt', turn: 1, atkp: { rg: 2, atk: 6, dmg: 1, free: 1 } }),
  I('frogs', 'Wand of Frogs', 'Instead of a blow, once: a monster within 2 tiles turns into another one. Not villains.', { when: 'hero', fx: 'frogs', flip: 1 }), I('tacks', 'Box of Tacks', 'Once: lay three tacks on your tile. A monster that stops on one loses 1.', { when: 'hero', fx: 'tacks' }),
  I('carpet', 'Grandmother\'s Carpet', 'Lay it on any tile. Instead of a walk it flies 1 tile, with everybody on it.', { when: 'hero', fx: 'carpet', stay: 1 }), I('letter', 'Letter on Strings', 'Once: a monster of your turn does not act. You move it within 1 tile, and it strikes another one next to it, +9, 1 damage.', { when: 'acts', atkp: { rg: 1, atk: 9, dmg: 1, flat: 1 } }),
  I('bow', 'Quick Crossbow', 'Instead of a walk: +4, 1 damage within 1 tile.', { when: 'hero', fx: 'bolt', stay: 1, atkp: { rg: 1, atk: 4, dmg: 1, walk: 1 } }),
  I('boo', 'Wand of Boo', 'Instead of a blow, once: all monsters on a tile within 1 run up to 2 tiles away from you.', { when: 'hero', fx: 'boo', flip: 1 }), I('hood', 'Cloak of Leaves', 'Before you draw a monster for a new tile: the next hero draws and keeps it instead.', { when: 'spawn' })
];
D.EXTRA.items = [
  I('flask', 'Fire Flask', 'Once: +8, 2 damage to every monster on one tile within 1. You may still attack.', { when: 'hero', fx: 'bolt', atkp: { rg: 1, atk: 8, dmg: 2, area: 1, free: 1 } }),
  I('cloak', 'Grey Cloak', 'Once: when a monster hits you, it misses.', { when: 'struck' }),
  I('rug', 'Flying Rug', '+2 speed.', { sp: 2 }),
  I('helm', 'Miner\'s Helm', '+1 armour, and +2 on the die to shake off poison.', { ac: 1, save: 2 }),
  I('horn', 'Old Horn', 'Once: every hero on your tile heals 1.', { when: 'hero', fx: 'horn' })
];
// price in gold: which find is the poorer one, and what a market will ask
D.GOLD = { sword1: 1000, sword2: 1500, amulet: 1000, banner: 2000, boots: 1000, tacks: 1000, bracers: 1000, fang: 1500, hammer: 1500, gloves: 2000, charm: 600, pearl: 2000, salve: 600, salts: 300, tonic: 1000, swift: 300, ringstar: 2000, buckler: 1000, staff: 1500, picks: 600, discus: 2000, book: 1500, edge: 2000, frogs: 1500, bow: 2000, hood: 600, carpet: 1000, letter: 2000, boo: 1500, flask: 1000, cloak: 600, rug: 1000, helm: 1000, horn: 600 };
D.ITEM = {}; D.ITEMS.concat(D.EXTRA.items).forEach(function (c) { D.ITEM[c.id] = c; c.gp = D.GOLD[c.id]; });
// ---- levels: surges are the published dial, everything else that differs stands in the adventure (tune)
D.LEVELS = { easy: { nm: 'Easy', surges: 3 }, normal: { nm: 'Normal', surges: 2 }, hard: { nm: 'Hard', surges: 1 } };
// ---- the four encounters that only their adventure brings. sure = cannot be bought off (as published)
D.ENCA = [
  C('comes', 'event', 'Wings Over Us', 'The dragon lands on the tile with an open edge nearest to you. Then draw another card.', { fx: 'comes', sure: 1, more: 1 }),
  C('song', 'event', 'They Sing Louder', 'One hour less at the gate. The last one gone: all is lost. Draw another card. This one comes every time.', { fx: 'song', sure: 1, more: 1, back: 'top' }),
  C('flare', 'event', 'The Gate Flares', 'One of the odd ones steps out beside the gate. This card is soon back.', { fx: 'flare', sure: 1, back: 3 }),
  C('breath', 'event', 'Hot Wind', 'All within 1 tile of the dragon: +9, 3 damage, miss 1. This card is soon back.', { fx: 'breath', b: [9, 3, 1], sure: 1, back: 3 })
];
D.ENCA.forEach(function (c) { D.E[c.id] = c; });
// things that adventures put on tiles. load = carried away by whoever ends a move there with no monster left; need = the die for working on it instead of a blow
[C('miner', 'thing', 'Lost Miner', 'End a move here with no monster left on the tile: he comes along.', { load: 1 }), C('sack', 'thing', 'Sack of Brew', 'End a move here with no monster left on the tile: you carry it.', { load: 1 }), C('gold', 'thing', 'Morrow\'s Gold', 'End a move here with no monster left on the tile: you take it.', { load: 1 }),
  C('fire', 'thing', 'Kettle Fire', 'Instead of a blow: 8 or more on the die puts it out.', { need: 8 }), C('seal', 'thing', 'Stone Seal', 'Instead of a blow: 8 or more on the die breaks it.', { need: 8 }), C('lamp', 'thing', 'Old Lamp', 'Instead of a blow: you light it. No die.', { need: 0, to: 'lit' }), C('lit', 'thing', 'Burning Lamp', 'He can be struck on this tile and 1 tile around it.'),
  C('rift', 'thing', 'The Red Gate', 'First beat all who guard it. Then, instead of a blow: 10 or more on the die closes it a little.', { need: 10 }), C('smoke', 'thing', 'Smoke', 'End a move here: lose 1.')].forEach(function (c) { D.THINGS.push(c); D.E[c.id] = c; });
// ---- the thirteen adventures, one story. Arrays of five = for 1 to 5 heroes. Goals, rules and texts are ours.
// win: beat (the foe) | hunt (n monsters) | bring (n loads to the stairs) | gather (n loads in hand) | out (all on the way out, with n loads) | work (n times) | last (n rounds)
// size = tiles, the way in included; tile = the special one, at = where it lies in the stack (first, last); strew = the numbers of the laid tiles on which the thing lies
D.ADV = {
  bell: { no: 1, nm: 'The Stolen Bell', where: 'The upper mine', goal: 'Find the bell. Beat Chief Skrit.', rule: ['He guards what he stole', 'Skrit stands where the bell lies, and slips away after every stab.'], size: 13, tile: 'bell', win: 'beat', foe: 'chief',
    tune: { easy: { at: [4, 6], hp: [3, 3, 6, 9, 11] }, normal: { at: [5, 7], hp: [3, 4, 6, 9, 11] }, hard: { at: [6, 8], hp: [3, 3, 6, 9, 11] } },
    before: ['The bell of Emberhold warned of the dragon.', 'Last night Chief Skrit stole it.'], after: 'The bell hangs again, and Skrit swears that somebody paid him.', lost: 'Below, somebody rings the bell and laughs.',
    ask: { q: 'What happens to Skrit?', a: [{ id: 'skrit-free', t: 'Let him run' }, { id: 'skrit-jail', t: 'Lock him up' }] } },
  tails: { no: 2, nm: 'A Price on Tails', where: 'The mine road', goal: 'Beat {n} monsters.', rule: ['They hunt in pairs', 'On a tile with a black arrow stand two monsters.'], size: 16, pairs: 1, win: 'hunt',
    tune: { easy: { n: [6, 9, 12, 16, 20] }, normal: { n: [8, 10, 13, 18, 22] }, hard: { n: [8, 11, 15, 19, 24] } },
    before: ['Odile, the mayor, pays for every tail.', 'The road must be safe before the snow comes.'], after: 'The road is quiet, but some miners did not come home.', lost: 'Odile keeps her purse shut, and the road stays empty.' },
  miners: { no: 3, nm: 'Three Lamps Below', where: 'The old shafts', goal: 'Bring {n} miners to the stairs.', rule: ['Tired legs', 'A hero is 1 slower for every miner who walks with him.'], size: 13, thing: 'miner', slow: 1, win: 'bring',
    tune: { easy: { n: [2, 3, 4, 4, 5], strew: [2, 4, 7, 8, 9] }, normal: { n: [2, 3, 4, 4, 5], strew: [3, 5, 8, 9, 10] }, hard: { n: [2, 3, 4, 4, 5], strew: [4, 7, 9, 10, 11] } },
    before: ['The father of little Tam is below, and not alone.', 'Find them and bring them up.'], after: 'Tam has his father back, and he says: Captain Morrow locked us in.', lost: 'Tam sits on the stairs and waits.',
    ask: { q: 'What do the miners do now?', a: [{ id: 'miners-rest', t: 'Rest at home' }, { id: 'miners-dig', t: 'Dig towards the vault' }] } },
  toll: { no: 4, nm: 'The Captain\'s Toll', where: 'The iron doors', goal: 'Find the Iron Gate. Beat Captain Morrow.', rule: ['Doors', 'Some ways are shut. Stand beside a door and try it: open, trapped or locked.'], size: 12, start: 't36', tile: 't23', room: 'den-captain', doors: 1, win: 'beat', foe: 'captain',
    tune: { easy: { at: [4, 5], hp: [4, 5, 6, 7, 9] }, normal: { at: [5, 6], hp: [4, 5, 6, 7, 10] }, hard: { at: [5, 7], hp: [4, 5, 6, 8, 10] } },
    before: ['Captain Morrow sits behind iron doors and takes a toll from everybody.', 'Go down and do not pay.'], after: 'In his coat is a letter from Mother Sallow: the dragon must wake by spring.', lost: 'Morrow counts your coins and sends you home.' },
  kettle: { no: 5, nm: 'The Kettle', where: 'The warm caves', goal: 'Beat Mother Sallow. Her fires heal her.', rule: ['Fires', 'As long as a fire burns, she heals 1 after every round. 8 or more puts a fire out.'], size: 12, tile: 't32', thing: 'fire', brew: 1, win: 'beat', foe: 'witch',
    tune: { easy: { at: [3, 4], strew: [1], hp: [3, 4, 6, 8, 9] }, normal: { at: [3, 5], strew: [2], hp: [3, 4, 7, 9, 10] }, hard: { at: [4, 5], strew: [1, 3], hp: [3, 3, 6, 8, 10] } },
    before: ['Mother Sallow cooks the brew that wakes the dragon.', 'Put out her fires, then stop her.'], after: 'She laughs: half of the brew is already in the larder.', lost: 'It smells of soup and sulphur, all the way up to Emberhold.',
    ask: { q: 'What about her kettle?', a: [{ id: 'kettle-take', t: 'Take it along' }, { id: 'kettle-break', t: 'Break it' }] } },
  larder: { no: 6, nm: 'Out of the Larder', where: 'Grub\'s larder', goal: 'Sacks to take: {n}. Then everybody out through the tunnel.', rule: ['Grub hunts', 'Grub comes in the third round. Beaten, he only sleeps for two moves and gets up again.'], size: 12, start: 't37', tile: 't38', thing: 'sack', hunter: 3, win: 'out', foe: 'ogre',
    tune: { easy: { at: [3, 4], n: [1, 2, 2, 2, 2], strew: [1, 2], hp: [3, 3, 5, 7, 8], hunter: 5 }, normal: { at: [4, 6], n: [1, 2, 2, 2, 2], strew: [1, 3, 5], hp: [3, 4, 6, 8, 8], hunter: 4 }, hard: { at: [5, 7], n: [1, 2, 2, 2, 2], strew: [2, 4, 5], hp: [3, 4, 7, 9, 9], hunter: 3 } },
    before: ['The sacks with the brew lie in Grub\'s larder.', 'Carry them out, and do not stay for dinner.'], after: 'The brew burns in the yard, and its smoke goes down, not up.', lost: 'Grub has not had such good company for years.' },
  smoke: { no: 7, nm: 'Smoke in the Shafts', where: 'The deep shafts', goal: 'Get everybody to the Safe Door.', rule: ['Smoke', 'It comes from the stairs, tile by tile. Whoever ends a move in it loses 1.'], size: 20, tile: 't39', smoke: [3, 1], win: 'out',
    tune: { easy: { at: [7, 9], smoke: [4, 1] }, normal: { at: [9, 10], smoke: [3, 1], twice: 7 }, hard: { at: [10, 11], smoke: [3, 1], twice: 7 } },
    before: ['The shafts fill with smoke, and the stairs are gone.', 'There is one safe door. Find it together.'], after: 'Behind the safe door a king of stone sits on the only way down.', lost: 'The smoke goes home. You do not.' },
  king: { no: 8, nm: 'The Stone King', where: 'The old battlefield', goal: 'Seals to break: {n}. Then beat the Stone King.', rule: ['Seals', 'He sleeps and cannot be hurt until the seals are broken. 8 or more breaks one.'], size: 12, start: 't35', thing: 'seal', sleeper: 1, win: 'beat', foe: 'statue',
    tune: { easy: { n: [1, 1, 2, 2, 2], strew: [1, 3], hp: [4, 4, 5, 7, 8] }, normal: { n: [1, 2, 2, 2, 2], strew: [1, 2, 4], hp: [4, 3, 4, 6, 6] }, hard: { n: [2, 2, 2, 3, 3], strew: [1, 3, 5], hp: [3, 4, 5, 6, 7] } },
    before: ['The Stone King sleeps on the only stair down.', 'Seals hold him there: break them and beat him.'], after: 'Under his throne the stair goes on, and gold glitters below.', lost: 'He sits down again. He has time.' },
  vault: { no: 9, nm: 'The Open Vault', where: 'Morrow\'s vault', goal: 'Take {n} heaps of gold.', rule: ['Every coin has a guard', 'Whoever takes gold wakes a monster on that tile.'], size: 16, tile: 't40', thing: 'gold', greed: 1, win: 'gather',
    tune: { easy: { at: [5, 7], n: [3, 3, 4, 4, 5], strew: [1, 3, 5, 6, 8, 9, 11] }, normal: { at: [6, 8], n: [3, 4, 5, 5, 6], strew: [1, 3, 5, 7, 8, 10, 12] }, hard: { at: [6, 8], n: [3, 4, 5, 6, 7], strew: [2, 4, 6, 8, 10, 11, 12, 13] } },
    before: ['Morrow\'s vault stands open.', 'Take enough to pay for the last way down.'], after: 'Odile counts it twice, and then she smiles.', lost: 'The gold stays where it is. It always does.',
    ask: { q: 'What is the gold for?', a: [{ id: 'gold-walls', t: 'Walls for Emberhold' }, { id: 'gold-gear', t: 'Better gear for you' }] } },
  lamp: { no: 10, nm: 'The Man Without a Lamp', where: 'The unlit rooms', goal: 'Light the lamps. Beat the Man Without a Lamp.', rule: ['Only in the light', 'He can be struck only on the tile of a burning lamp and 1 tile around it.'], size: 13, thing: 'lamp', dark: 3, win: 'beat', foe: 'shade',
    tune: { easy: { strew: [2, 4, 5], hp: [3, 5, 6, 8, 9], dark: 5 }, normal: { strew: [3, 4, 6], hp: [3, 5, 6, 7, 7], dark: 4 }, hard: { strew: [3, 5, 7], hp: [3, 5, 6, 7, 7], dark: 4 } },
    before: ['Down here a man without a lamp calls the miners by name.', 'Light the old lamps, or you will not hit him.'], after: 'He leaves one lamp behind, and it never goes out.', lost: 'Now he knows your names too.',
    ask: { q: 'Where does his lamp go?', a: [{ id: 'lamp-us', t: 'With you' }, { id: 'lamp-gate', t: 'Down to the gate' }] } },
  gate: { no: 11, nm: 'The Red Gate', where: 'The Bone Gate', goal: 'Beat the guards, then push the Red Gate shut. Pushes needed: {n}.', rule: ['It stands open', 'Every {every} rounds a monster comes through. The gate has {time} hours, and a card takes one each time.'], size: 11, tile: 't29', room: ['cells', 'camp', 'bears', 'choir', 'nest', 'spoils'], thing: 'rift', rift: 1, enca: ['flare'], win: 'work',
    tune: { easy: { surge: 1, at: [2, 3], n: [1, 1, 1, 2, 3], every: 9, time: [16, 16, 18, 22, 26], deep: [14, 14, 16, 18, 20], room: ['cells', 'choir'] }, normal: { surge: 1, at: [2, 3], n: [1, 1, 1, 2, 3], every: 8, time: [14, 14, 16, 20, 24], deep: [13, 13, 15, 18, 20], room: ['cells', 'camp', 'choir', 'nest'] }, hard: { at: [2, 3], n: [1, 1, 2, 3, 3], every: 6, time: [12, 12, 15, 18, 22], deep: [10, 10, 13, 16, 18] } },
    before: ['Red Hoods hold a gate open for the dragon\'s guards.', 'Clear the hall and close it.'], after: 'The gate is shut, and far above you the bell is ringing.', lost: 'The gate stands open, and more are coming.' },
  night: { no: 12, nm: 'The Long Night', where: 'Emberhold', goal: 'Hold the yard for {n} rounds.', rule: ['No way on', 'No tiles tonight. Every turn a monster climbs in, from round {wave} on two. Every second turn an encounter comes too.'], size: 0, laid: [['0,-1', 't16', 0], ['1,-1', 't04', 0], ['0,1', 't11', 2], ['1,1', 't03', 2]], siege: 1, win: 'last',
    tune: { easy: { n: [10, 7, 6, 6, 6], wave: [5, 5, 5, 6, 6] }, normal: { n: [11, 7, 6, 6, 6], wave: [5, 5, 5, 6, 6] }, hard: { n: [11, 7, 6, 5, 5], wave: [5, 5, 5, 5, 5] } },
    before: ['All that still walks is at the walls of Emberhold.', 'Hold the yard until morning.'], after: 'The sun comes up, and the mountain opens one eye.', lost: 'The bell rings on, but nobody hears it.' },
  dragon: { no: 13, nm: 'The Hoard', where: 'The heart of the mountain', goal: 'Find the Bone Gate. Beat the Red One.', rule: ['Noise', 'Every encounter is a noise. At {noise} noises the dragon wakes and comes to you.'], size: 13, tile: 't29', room: 'hoard', enca: ['comes'], win: 'beat', foe: 'dragon',
    tune: { easy: { at: [3, 5], noise: 10, hp: [4, 4, 6, 7, 8] }, normal: { at: [3, 5], noise: 9, hp: [5, 5, 6, 7, 8] }, hard: { at: [4, 6], noise: 8, hp: [4, 5, 6, 7, 8] } },
    before: ['The Red One turns in its sleep, and every noise counts.', 'Go down and end it, before it comes up.'], after: 'The bell rings over Emberhold, and this time nobody is afraid.', lost: 'It goes back to sleep. For now.' }
};
// ---- the voices of each place: who tells it before we go in, and what is said once in the rooms (first step, third tile, first thing, half way, the tile we look for, the villain)
D.FOLK = { odile: 'Odile, the mayor', tam: 'Tam', miner: 'Tam\'s father' };
D.ADV.bell.says = { teller: 'odile', in: ['hero', 'The tower is so quiet without it.'], mid: ['hero', 'Scratches on the floor. Somebody dragged a heavy thing this way.'], foe: ['chief', 'Mine! The man in the good coat paid me to take it.'] };
D.ADV.tails.says = { teller: 'odile', in: ['odile', 'One silver for a tail. I count them myself.'], mid: ['hero', 'Cart tracks, down to the old shafts. None come back.'], half: ['odile', 'Halfway. My purse can feel it.'] };
D.ADV.miners.says = { teller: 'tam', in: ['tam', 'My father hums when he works. Listen for it.'], mid: ['hero', 'This door was barred from outside. Somebody wanted them to stay.'], thing: ['miner', 'Tam sent you? Then I can still walk.'] };
D.ADV.toll.says = { teller: 'odile', in: ['captain', 'Everybody pays. Heroes pay twice.'], mid: ['hero', 'His book: forty names, all miners, all crossed out.'], foe: ['captain', 'You broke my doors. That goes on the bill.'] };
D.ADV.kettle.says = { teller: 'odile', in: ['hero', 'It smells of soup. Why does soup need sulphur?'], mid: ['witch', 'Come closer, dears. The brew wants salt.'], foe: ['witch', 'The captain paid for my pots. The dragon pays for the rest.'] };
D.ADV.larder.says = { teller: 'odile', in: ['hero', 'Softly. He hears a crumb fall.'], thing: ['hero', 'This sack is still warm. It is the brew.'], foe: ['ogre', 'Grub smells visitors. Visitors are dinner.'] };
D.ADV.smoke.says = { teller: 'miner', in: ['hero', 'The stairs are gone. Keep together, keep low.'], mid: ['hero', 'Old marks on the wall: an arrow and a bell.'], place: ['hero', 'I see the iron door. Count heads!'] };
D.ADV.king.says = { teller: 'miner', in: ['hero', 'He sits on the only stair. Let him sleep as long as you can.'], thing: ['hero', 'The seal breaks, and one eyelid moves.'], foe: ['statue', 'WHO COUNTS MY SEALS?'] };
D.ADV.vault.says = { teller: 'odile', in: ['hero', 'Every heap has a name on it. These are the miners\' wages.'], thing: ['hero', 'Something under the gold has opened an eye.'], half: ['hero', 'Half of it. My back says all of it.'] };
D.ADV.lamp.says = { teller: 'tam', in: ['shade', 'I know your names. Come without a light.'], thing: ['hero', 'He was a miner once. His name is on this lamp.'], foe: ['shade', 'Who lit my lamp?'] };
D.ADV.gate.says = { teller: 'miner', in: ['hero', 'The Red Hoods sing, and the gate listens.'], mid: ['hero', 'They feed it the toll money. A whole winter of it.'], thing: ['hero', 'It moves! Once more!'] };
D.ADV.night.says = { teller: 'odile', in: ['odile', 'The whole village stands behind you. So does my kitchen.'], mid: ['tam', 'There are more of them behind the fence!'], half: ['tam', 'The sky is getting grey!'] };
D.ADV.dragon.says = { teller: 'odile', in: ['hero', 'Quiet now. It counts noises in its sleep.'], mid: ['hero', 'Old shields on the wall, melted on one side.'], foe: ['dragon', 'You are the ones who rang that bell.'] };
D.STOPS = Object.keys(D.ADV).sort(function (a, b) { return D.ADV[a].no - D.ADV[b].no; });
// ---- what a choice brings later: adv = where it comes back, add = added to the numbers there. The six boons are gifts you can hold; the others change the place
D.GIFTS = {
  'skrit-jail': { adv: 'toll', boon: 'Skrit\'s Tip', add: { hp: -1 }, t: 'Skrit talks: the captain favours his left leg. Morrow has 1 hit point less.' }, 'skrit-free': { adv: 'larder', add: { at: -1 }, t: 'Skrit has not forgotten you. The tunnel lies 1 tile nearer.' },
  'miners-rest': { adv: 'night', add: { salve: 1 }, t: 'The miners stand on the wall with you. Every hero has a Healing Salve.' }, 'miners-dig': { adv: 'vault', boon: 'The First Chest', add: { items: 1 }, t: 'The miners have dug up a chest. Every hero has one more treasure.' },
  'kettle-take': { adv: 'lamp', boon: 'The Good Kettle', add: { salve: 1 }, t: 'You cooked something better in her kettle. Every hero has a Healing Salve.' }, 'kettle-break': { adv: 'king', add: { hp: -1 }, t: 'A shard of her kettle has cracked the King. He has 1 hit point less.' },
  'gold-walls': { adv: 'night', boon: 'Odile\'s Wall', add: { surge: 1 }, t: 'The new wall holds. One more surge.' }, 'gold-gear': { adv: 'dragon', boon: 'Paid in Full', add: { items: 1 }, t: 'The smith was paid. Every hero has one more treasure.' },
  'lamp-us': { adv: 'dragon', boon: 'The Lamp', add: { noise: 2 }, t: 'His lamp shows you where to step. The dragon sleeps 2 noises longer.' }, 'lamp-gate': { adv: 'gate', add: { every: 2 }, t: 'His lamp burns at the gate. Monsters come through 2 rounds less often.' }
};
D.BOONS = Object.keys(D.GIFTS).filter(function (k) { return D.GIFTS[k].boon; });
if (typeof module !== 'undefined') module.exports = D; else root.HBD = D;
})(typeof window !== 'undefined' ? window : globalThis);
