/* Hoardbreakers data: ids shared with art.js, numbers, texts. No drawing, no rules. Published or ours: see ../rules-notes.md */
(function (root) { 'use strict';
var D = {};
// ---- heroes: [armour, hit points, speed, surge value]
D.HEROES = {
  fighter: { nm: 'Berta', role: 'Miner', ac: 17, hp: 8, sp: 5, sv: 4, cards: ['sure', 'rush', 'grit', 'again', 'lunch'], more: ['shove', 'twice', 'circle', 'crash', 'feet'], ab: 'Iron stomach', abt: '+5 on the die to shake off poison.' },
  cleric: { nm: 'Anselm', role: 'Priest', ac: 16, hp: 8, sp: 5, sv: 4, cards: ['glow', 'ward', 'thunder', 'hymn', 'word'], more: ['stern', 'mercy', 'dawn', 'candles', 'carry'], ab: 'Kind hands', abt: 'Whoever is healed on his tile also stops being poisoned or dazed.' },
  paladin: { nm: 'Isaude', role: 'Guard', ac: 17, hp: 8, sp: 6, sv: 4, cards: ['stand', 'dare', 'oath', 'palm', 'clear'], more: ['bash', 'lance', 'verdict', 'vow', 'behind'], ab: 'Steady heart', abt: 'A surge spent on her tile heals 1 more.' },
  rogue: { nm: 'Fitch', role: 'Lock mender', ac: 14, hp: 8, sp: 6, sv: 4, cards: ['lucky', 'jab', 'whirl', 'roll', 'fury'], more: ['flank', 'dart', 'ribs', 'sand', 'hands'], ab: 'Second wind', abt: 'A 20 on his tile turns Fury face up again.' },
  wizard: { nm: 'Sefa', role: 'Star reader', ac: 14, hp: 6, sp: 6, sv: 3, cards: ['arc', 'frost', 'ball', 'mirror', 'ember'], more: ['gust', 'torch', 'sleep', 'places', 'page'], ab: 'Far hand', abt: 'She opens doors from anywhere on the tile.' }
};
// ---- powers. use: will (every turn), day (once), help (once, no attack). rg: 'adj' or tiles away. when: hero | miss | struck | hit
D.POW = {
  sure: { nm: 'Sure Swing', use: 'will', rg: 'adj', atk: 11, dmg: 1, txt: 'Hits a monster next to you.' },
  rush: { nm: 'Rush In', use: 'will', rg: 'adj', atk: 8, dmg: 1, run: 1, txt: 'Move up to your speed, then hit. You may still move as well.' },
  grit: { nm: 'Last Laugh', use: 'day', rg: 'adj', atk: 7, dmg: 2, heal: 2, keep: 1, txt: 'If it hits, you heal 2. If it misses, you keep the card.' },
  again: { nm: 'Try Again', use: 'help', when: 'miss', keep: 1, txt: 'When any hero misses: roll again. Misses again, card stays.' },
  lunch: { nm: 'Second Lunch', use: 'help', when: 'hero', move: 1, self: 4, txt: 'Instead of a move: heal 4.' },
  glow: { nm: 'Candle Flame', use: 'will', rg: 1, atk: 6, dmg: 1, tileHeal: 1, txt: 'Reaches 1 tile. If it hits, the most hurt hero on your tile heals 1.' },
  ward: { nm: 'Warding Blow', use: 'will', rg: 'adj', atk: 6, dmg: 1, ward: 2, txt: 'Hit or miss: the most hurt hero on your tile gets +2 armour until you do this again.' },
  thunder: { nm: 'Bell Stroke', use: 'day', rg: 'adj', atk: 6, dmg: 3, miss: 1, txt: 'A great blow. Even a miss does 1.' },
  hymn: { nm: 'Old Hymn', use: 'help', when: 'hero', song: 2, txt: 'You and another hero on your tile heal 2.' },
  word: { nm: 'Go Away', use: 'help', when: 'hero', shoo: 1, txt: 'Send one monster on your tile 2 tiles away.' },
  stand: { nm: 'Stand Firm', use: 'will', rg: 'adj', atk: 8, dmg: 1, crowd: 1, txt: '+1 on the die for each monster next to you.' },
  dare: { nm: 'Come Here', use: 'will', rg: 1, atk: 8, dmg: 1, pull: 1, txt: 'Pulls a monster within 1 tile next to you, then hits it.' },
  oath: { nm: 'Oath Blow', use: 'day', rg: 'adj', atk: 9, dmg: 3, miss: 1, song: 1, txt: 'Hit or miss: everyone on your tile heals 1. A miss does 1.' },
  palm: { nm: 'Warm Palm', use: 'help', when: 'hero', next: 2, txt: 'A hero next to you heals 2.' },
  clear: { nm: 'Clear Head', use: 'help', when: 'hero', cure: 1, txt: 'A hero next to you stops being poisoned or dazed.' },
  lucky: { nm: 'Coin Toss', use: 'will', rg: 1, atk: 7, dmg: 1, even: 1, txt: 'Reaches 1 tile. An even number on the die does 1 more.' },
  jab: { nm: 'Jab and Run', use: 'will', rg: 'adj', atk: 7, dmg: 1, after: 1, txt: 'After the blow, move up to your speed for free.' },
  whirl: { nm: 'Four Knives', use: 'day', rg: 0, atk: 7, dmg: 1, times: 4, txt: 'Four throws at monsters on your tile.' },
  roll: { nm: 'Not There', use: 'help', when: 'struck', txt: 'When a monster hits you: it misses, and you roll to the next tile.' },
  fury: { nm: 'Fury', use: 'help', when: 'hit', txt: 'When you hit: 1 more damage.' },
  arc: { nm: 'Forked Spark', use: 'will', rg: 1, atk: 7, dmg: 1, n: 2, txt: 'Hits up to two monsters within 1 tile.' },
  frost: { nm: 'Cold Star', use: 'will', rg: 2, atk: 7, dmg: 1, txt: 'Reaches 2 tiles.' },
  ball: { nm: 'Storm Ball', use: 'day', rg: 2, atk: 9, dmg: 2, miss: 1, area: 1, txt: 'Hits every monster on one tile within 2 tiles. A miss does 1.' },
  mirror: { nm: 'Three of Me', use: 'help', when: 'hero', images: 3, txt: '+6 armour. Every miss takes 2 of it away.' },
  ember: { nm: 'Ember Breath', use: 'day', rg: 2, atk: 5, dmg: 1, area: 1, free: 1, txt: 'Hits every monster on one tile within 2. You may still attack.' },
  // the other five of each hero: chosen before the adventure, or won at level 2. Kinds as published, numbers and texts ours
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
for (var hero in D.HEROES) D.HEROES[hero].all = D.HEROES[hero].cards.concat(D.HEROES[hero].more);   // all ten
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
  chief: { nm: 'Chief Skrit', ac: 17, hp: 6, xp: 5, fam: 'scale', villain: 1, o: [{ at: 'adj', do: 'hit', b: [8, 2], slip: 1, t: 'Next to a hero: stabs and slips away. +8, 2 damage' }, { at: 1, do: 'step', b: [8, 2], t: 'Within 1 tile: steps up and stabs. +8, 2 damage' }] }
};
D.CLOSER = 'Else: 1 tile closer';
// ---- tiles, drawn with the arrow side at the bottom (S is always open). a: b = black arrow (an encounter comes with it)
var T = function (id, ex, a, mark, walls, pillars, nm) { return { id: id, exits: ex, arrow: a === 'b' ? 'black' : 'white', mark: mark, walls: walls || [], pillars: pillars || [], name: nm || '', dir: 'S', markKind: +id.slice(1) % 2 ? 'bones' : 'mushroom' }; };
D.TILES = [
  T('t01', 'NESW', 'w', [1, 1], [], [[2, 2]], 'Crossroads'), T('t02', 'NS', 'w', [2, 1], [[0, 0], [0, 3]], [], 'Narrow way'), T('t03', 'ESW', 'b', [2, 1], [], [], 'Long gallery'),
  T('t04', 'NES', 'w', [1, 2], [[0, 0]], [], 'Mushroom bend'), T('t05', 'NSW', 'b', [2, 1], [[3, 3]], [], 'Dripping cave'), T('t06', 'ES', 'w', [1, 1], [[0, 0], [3, 3]], [], 'Tight corner'),
  T('t07', 'SW', 'b', [2, 1], [[3, 0]], [], 'Old camp'), T('t08', 'NESW', 'b', [2, 2], [[1, 1]], [], 'Broken pillar'), T('t09', 'NS', 'b', [1, 1], [], [[3, 2]], 'Cart track'),
  T('t10', 'NES', 'b', [2, 2], [[3, 0]], [], 'Warm stones'), T('t11', 'NSW', 'w', [1, 1], [], [], 'Quiet hall'), T('t12', 'NESW', 'w', [2, 1], [[0, 0], [3, 3]], [], 'Four winds'),
  T('t13', 'ESW', 'w', [1, 2], [], [[1, 0]], 'Salt vein'), T('t14', 'NES', 'w', [2, 1], [], [], 'Rope bridge'), T('t15', 'NSW', 'b', [1, 2], [[0, 3]], [], 'Ember crack')
];
D.TILE = {}; D.TILES.forEach(function (t) { D.TILE[t.id] = t; });
D.TILE['start-a'] = { id: 'start-a', exits: 'NESW', arrow: '', mark: [1, 1], walls: [], pillars: [], name: 'Way in', room: 'start', dir: 'S', feat: [['stairs', 3, 1]] };
D.TILE['start-b'] = { id: 'start-b', exits: 'NESW', arrow: '', mark: [2, 1], walls: [], pillars: [], name: 'Way in', room: 'start', dir: 'S', feat: [['stairs', 0, 1]] };
D.TILE.bell = { id: 'bell', exits: 'ESW', arrow: 'white', mark: [2, 1], walls: [], pillars: [[0, 0], [3, 0]], name: 'Bell cave', room: 'hoard', dir: 'S', feat: [['gold', 2, 0]] };
// ---- encounters. k: attack | event | curse | env | hazard | trap. who: me | tile | near (within 1) | all. b as above, 5th = condition on a miss
var C = function (id, k, nm, txt, o) { o = o || {}; o.id = id; o.k = k; o.nm = nm; o.txt = txt; return o; };
D.ENC = [
  C('bomb', 'attack', 'Flash Pot', 'All heroes within 1 tile: +8, dazed.', { who: 'near', b: [8, 0, 0, 'daze'] }),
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
  C('strap', 'curse', 'Torn Strap', '-4 armour. Stand still for a whole turn to mend it.', {}),
  C('jinx', 'curse', 'Black Cat', 'You draw one more encounter each turn. After it, 10 or more on the die ends this.', {}),
  C('rage', 'curse', 'Red Mist', 'You lose 1 at the start of your turn. Beat a monster to end this.', {}),
  C('dread', 'curse', 'Dread', 'You lose 1 when you walk onto another tile. 10 or more at the end of your move ends this.', {}),
  C('shakes', 'curse', 'The Shakes', '-4 on your attacks. 10 or more at the end of your move ends this.', {}),
  C('marked', 'curse', 'Marked', 'Each turn the nearest monster on another tile jumps next to you. 10 or more ends this.', {}),
  C('snipers', 'env', 'Eyes in the Dark', 'End your move on a tile without another hero: lose 1.', {}),
  C('alarm', 'env', 'Alarm', 'After each turn the hero passes one monster card on.', {}),
  C('ring', 'env', 'Surrounded', 'A hero with no monster card after exploring draws one. It comes to the nearest open edge.', {}),
  C('glowwall', 'env', 'Glowing Walls', 'End your move next to a wall: lose 1.', {}),
  C('oiled', 'env', 'Oiled Springs', '-4 when you try to stop a trap.', {}),
  C('cavein', 'hazard', 'Cave-In', 'All on your tile now and each turn: +9, 2 damage, miss 1. Then it is over.', { b: [9, 2, 1], once: 1 }),
  C('vapour', 'hazard', 'Green Vapour', 'Lies on your tile. Whoever walks in or starts there is poisoned.', {}),
  C('darts', 'trap', 'Dart Wall', 'Lies on your tile. Each turn, all there: +8, 2 damage and poison, miss 1.', { b: [8, 2, 1, 'poison'] }),
  C('boulder', 'trap', 'Rolling Boulder', 'Each turn it rolls 1 tile to the nearest hero. All there lose 2.', { roll: 1 }),
  C('blades', 'trap', 'Spinning Blades', 'Each turn it comes 1 tile closer. All there: +8, 2 damage, miss 1.', { roll: 1, b: [8, 2, 1] })
];
D.E = {}; D.ENC.forEach(function (c) { D.E[c.id] = c; });
// ---- treasures. n = copies. atk/ac = lasting bonus (only the best counts)
var I = function (id, nm, txt, o) { o = o || {}; o.id = id; o.nm = nm; o.txt = txt; o.n = o.n || 1; return o; };
D.ITEMS = [
  I('sword1', 'Keen Sword', '+1 on the die against monsters next to you.', { atk: 1 }), I('sword2', 'Old Kings\' Sword', '+2 on the die against monsters next to you.', { atk: 2 }),
  I('amulet', 'Lucky Amulet', '+1 armour.', { ac: 1 }), I('banner', 'Shield of the Watch', '+2 armour for you and all heroes on your tile.', { ac: 2, tile: 1 }), I('buckler', 'Small Shield', '+1 armour.', { ac: 1 }),
  I('boots', 'Good Boots', '+1 speed.', { sp: 1 }), I('bracers', 'Bracers', 'Once: take 1 less damage.', { when: 'hurt', flip: 1 }), I('gloves', 'Heavy Gloves', '+1 damage to monsters next to you.', { dmg: 1 }),
  I('hammer', 'Smith\'s Hammer', '+1 on the die next to you, +3 if you did not move.', { atk: 1, still: 3 }), I('charm', 'Rabbit\'s Foot', 'Once: throw a die again.', { when: 'miss', n: 2 }),
  I('pearl', 'Black Pearl', 'Once: turn a used card up again.', { when: 'hero', fx: 'flip', flip: 1 }), I('salve', 'Healing Salve', 'Once: you or a hero next to you heals 2.', { when: 'hero', fx: 'heal', n: 3 }),
  I('salts', 'Smelling Salts', 'Once: you or a hero next to you stops being poisoned or dazed.', { when: 'hero', fx: 'cure', n: 2 }), I('tonic', 'Morning Tonic', 'Once: turn a used card up again.', { when: 'hero', fx: 'flip' }),
  I('swift', 'Quick Broth', 'Once: move up to your speed for free.', { when: 'hero', fx: 'run' }), I('ringstar', 'Ring of Sparks', 'Once: +8, 1 damage within 2 tiles. You may still attack.', { when: 'hero', fx: 'bolt', flip: 1, atkp: { rg: 2, atk: 8, dmg: 1, free: 1 } }),
  I('staff', 'Storm Staff', '+2 on the die against monsters within 1 tile.', { atk: 2, far: 1 }), I('book', 'Book of Deeds', 'Once: go up to level 2.', { when: 'hero', fx: 'level' }),
  I('edge', 'Whisper Blade', '+2 on the die next to you. 18 or more on the die does 1 more.', { atk: 2, crit: 18 }), I('fang', 'Fang Pick', '+1 on the die next to you. 19 or more does 1 more.', { atk: 1, crit: 19 }),
  I('picks', 'Lock Picks', '+4 when you try to stop a trap.', { trap: 4 })
];
D.ITEM = {}; D.ITEMS.forEach(function (c) { D.ITEM[c.id] = c; });
// ---- levels: surges are the published dial. The adventure is ours: at = where the bell tile lies in the stack (first, last), chief = his hit points for 1 to 5 heroes
D.LEVELS = { easy: { nm: 'Easy', surges: 3, at: [4, 6] }, normal: { nm: 'Normal', surges: 2, at: [5, 7] }, hard: { nm: 'Hard', surges: 1, at: [6, 8] } };
D.ADV = { bell: { nm: 'The Stolen Bell', goal: 'Find the bell. Beat Chief Skrit.', size: 13, chief: [3, 4, 7, 9, 10] } };
if (typeof module !== 'undefined') module.exports = D; else root.HBD = D;
})(typeof window !== 'undefined' ? window : globalThis);
