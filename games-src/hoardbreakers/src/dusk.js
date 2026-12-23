/* Hoardbreakers data of the second box, Duskholm. Everything here carries box: 'b' and never mixes with the mountain. Spec and sources: ../BOXES.md 5. Published function and numbers, our names. */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./data.js') : root.HBD, B = {};
// ---- monsters, three figures of each. New words: near = at all on the tile of the nearest hero; mob = goes onto that tile first; 'pack' = 1 damage for each monster on its tile
// walk: 2 = two tiles closer; still = never walks; wail = when it is beaten every hero on its tile loses 1; dead = undead
B.MON = {
  cinder: { nm: 'Cinder Bones', ac: 13, hp: 2, xp: 2, fam: 'dead', o: [{ at: 1, do: 'near', b: [7, 2, 1], shot: 1, t: 'Within 1 tile: throws a ball of embers at all on the nearest hero\'s tile. +7, 2 damage, miss 1' }] },
  gargoyle: { nm: 'Gutter Gargoyle', ac: 16, hp: 2, xp: 3, fam: 'stone', still: 1, o: [{ at: 1, do: 'mob', b: [8, 2, 1, 'web'], t: 'Within 1 tile: drops onto the nearest hero\'s tile, at all there. +8, 2 damage and slowed, miss 1' }] },
  ghoul: { nm: 'Grave Eater', ac: 16, hp: 1, xp: 2, fam: 'dead', o: [{ at: 'adj', do: 'hit', b: [9, 3], t: 'Next to a hero: bites. +9, 3 damage' }, { at: 1, do: 'step', b: [7, 1, 0, 'held'], t: 'Within 1 tile: steps up and holds on. +7, 1 damage, held' }] },
  spearling: { nm: 'Moor Spearling', ac: 13, hp: 1, xp: 1, fam: 'scale', o: [{ at: 1, do: 'hit', b: [9, 1], shot: 1, t: 'Within 1 tile: throws a spear at the nearest hero. +9, 1 damage' }] },
  rats: { nm: 'Cellar Rats', ac: 12, hp: 1, xp: 1, fam: 'beast', o: [{ at: 1, do: 'mob', b: [7, 1], t: 'Within 1 tile: pour onto the nearest hero\'s tile, at all there. +7, 1 damage' }] },
  rattler: { nm: 'Old Soldier', ac: 16, hp: 1, xp: 2, fam: 'dead', o: [{ at: 'adj', do: 'hit', b: [7, 1], t: 'Next to a hero: pokes. +7, 1 damage' }, { at: 1, do: 'step', b: [9, 2], t: 'Within 1 tile: charges and cuts. +9, 2 damage' }] },
  spider: { nm: 'Attic Spider', ac: 15, hp: 1, xp: 2, fam: 'beast', walk: 2, o: [{ at: 'adj', do: 'hit', b: [6, 2, 1], t: 'Next to a hero: bites. +6, 2 damage, miss 1' }, { at: 1, do: 'hit', b: [11, 1, 0, 'web'], shot: 1, then: 1, t: 'Within 1 tile: spits a web, then lands beside him. +11, 1 damage and slowed' }] },
  wolf: { nm: 'Moor Wolf', ac: 14, hp: 1, xp: 1, fam: 'beast', walk: 2, o: [{ at: 'adj', do: 'hit', b: [9, 2], t: 'Next to a hero: bites. +9, 2 damage' }, { at: 2, do: 'step', b: [7, 1, 0, 'web'], t: 'Within 2 tiles: jumps up. +7, 1 damage and slowed' }] },
  wraith: { nm: 'Cold Draught', ac: 15, hp: 2, xp: 3, fam: 'dead', wail: 1, o: [{ at: 1, do: 'step', b: [6, 3, 1], t: 'Within 1 tile: blows through you. +6, 3 damage, miss 1. Beaten: all heroes on its tile lose 1' }] },
  zombie: { nm: 'Sleepwalker', ac: 11, hp: 1, xp: 1, fam: 'dead', o: [{ at: 1, do: 'step', b: [5, 'pack'], t: 'Within 1 tile: steps up. +5, 1 damage for each monster on its tile' }] }
};
for (var k in B.MON) { B.MON[k].box = 'b'; D.MON[k] = B.MON[k]; }
// ---- 45 treasures: 20 things that stay with a hero, 20 pieces of luck (at once, then gone) and 5 blessings (for all, until the end of the finder's next move). Two cards are the same in both boxes and are shared: Rabbit's Foot, Lock Picks
// use = instead of a blow. luck, bless = duskrules.js. gp = how much we want it (no price is printed in this box)
var loot = function (id, nm, txt, gp, o) { return Object.assign({ id: 'q' + id, nm: nm, txt: txt, gp: gp, n: 1, box: 'b' }, o); };
B.ITEMS = [
  loot('medal', 'Father Quill\'s Medal', '+1 armour.', 900, { ac: 1 }), loot('post', 'Postman\'s Boots', '+1 speed.', 700, { sp: 1 }), loot('globe', 'Fortune-teller\'s Globe', 'Instead of a blow: look at the next card of the encounters, monsters or treasures, or at the next tile.', 300, { when: 'hero', fx: 'globe', use: 1, stay: 1 }),
  loot('soup', 'Very Hot Soup', 'Once: +4, 1 damage to every monster on your tile. You may still attack.', 700, { when: 'hero', fx: 'bolt', atkp: { rg: 0, atk: 4, dmg: 1, area: 1, free: 1 } }), loot('chalk', 'Chalk Sign', 'Instead of a blow, once: a sign on your tile. The first monster that comes there loses 1.', 400, { when: 'hero', fx: 'chalk', use: 1 }),
  loot('water', 'Bottle from the Font', 'Instead of a blow, once: an undead within 1 tile loses 1.', 600, { when: 'hero', fx: 'water', use: 1 }), loot('blessed', 'The Sexton\'s Sword', '+1 on the die against monsters next to you, +3 against undead.', 1500, { atk: 1, dead: 3 }), loot('smith', 'Plain Good Sword', '+1 on the die against monsters next to you.', 1000, { atk: 1 }),
  loot('crackers', 'String of Firecrackers', 'Instead of a blow, once: +5, 1 damage to every monster on a tile next to yours.', 700, { when: 'hero', fx: 'bolt', atkp: { rg: 1, atk: 5, dmg: 1, area: 1, off: 1 } }), loot('syrup', 'Cough Syrup', 'Once: you or a hero next to you heals 2.', 600, { when: 'hero', fx: 'heal', n: 2 }), loot('coffee', 'Wenna\'s Coffee', 'Once: turn a used card up again.', 900, { when: 'hero', fx: 'flip' }),
  loot('thimblering', 'Marksman\'s Ring', '+1 on the die against monsters that are not next to you.', 900, { atkFar: 1 }), loot('mossring', 'Ring of Moss', 'When you would find a treasure, you may heal 1 instead.', 500, { moss: 1 }), loot('ticket', 'Night Coach Ticket', 'Once: you and the heroes on your tile ride to any tile.', 600, { when: 'hero', fx: 'ticket' }),
  loot('fan', 'The Lady\'s Fan', 'Instead of a blow, once: all monsters of a tile within 1 are fanned to a tile within 3.', 700, { when: 'hero', fx: 'fan', use: 1 })
];
B.LUCK = [
  loot('burst', 'One More Breath', 'Strike once more, or walk once more.', 0, { luck: 'burst' }), loot('bread', 'A Piece of Bread', 'You heal 1.', 0, { luck: 'bread', n: 3 }), loot('sprint', 'Down the Banister', 'Walk once more, for free.', 0, { luck: 'sprint' }), loot('steps', 'Steps in the Hall', 'The next three monsters: the weakest comes first.', 0, { luck: 'steps' }), loot('window', 'An Open Window', 'The environment goes away.', 0, { luck: 'window' }),
  loot('yawn', 'It Yawns', 'The worst monster on the board misses its next move.', 0, { luck: 'yawn' }), loot('peek', 'Through the Keyhole', 'The top tile is laid at the nearest open edge, with a monster and no encounter.', 0, { luck: 'peek' }), loot('cards', 'Wenna Reads the Cards', 'The next three encounters: the mildest comes first.', 0, { luck: 'cards' }), loot('lesson', 'A Lesson Learned', 'Counts as 1 experience.', 0, { luck: 'lesson', n: 2 }),
  loot('roar', 'A Good Loud Roar', 'Put a monster on a tile 2 tiles from its own.', 0, { luck: 'roar' }), loot('master', 'Old Master\'s Notes', 'Spend 5 experience now to go up to level 2.', 0, { luck: 'master' }), loot('drawer', 'The Second Drawer', 'Draw three treasures and keep the best.', 0, { luck: 'drawer', n: 2 }), loot('quiet', 'A Quiet Minute', 'The next encounter does not happen.', 0, { luck: 'quiet' }),
  loot('shake', 'Shake Yourself', 'One hero loses a condition.', 0, { luck: 'shake' }), loot('nap', 'Ten Minutes\' Sleep', 'A used card turns up again.', 0, { luck: 'nap', n: 2 }),
  loot('courage', 'Blessing of the Brave', 'All heroes: + on the die for each monster on their tile.', 0, { bless: 1 }), loot('hand', 'Blessing of the Sure Hand', 'All heroes: +2 on every blow.', 0, { bless: 1 }), loot('blood', 'Blessing of Warm Blood', 'All heroes: every hit heals 1.', 0, { bless: 1 }), loot('wind', 'Blessing of the Wind', 'All heroes: +2 speed.', 0, { bless: 1 }), loot('friends', 'Blessing of Good Company', 'All heroes: + on the die for each hero on their tile.', 0, { bless: 1 })
];
B.ITEMS.concat(B.LUCK).forEach(function (i) { D.ITEM[i.id] = i; });
B.SHARED = [['charm', 3], ['picks', 1]];
D.E.holylamp = { id: 'holylamp', k: 'thing', nm: 'The Chapel Lamp', txt: 'Stand next to it and take it.', box: 'b' };
D.E.qlead = { id: 'qlead', k: 'offer', nm: 'Hand in Hand', txt: 'Kasper comes with you and stands next to you.' };
D.E.qdeal = { id: 'qdeal', k: 'offer', nm: 'The Collector\'s Offer', txt: 'At a white arrow: give your cheapest treasure and take one of your unused power cards.' };
D.E.qsign = { id: 'qsign', k: 'thing', nm: 'Chalk Sign', txt: 'The first monster that comes onto this tile loses 1.' };
// ---- villains, act at the start of every villain phase. Their plans are in duskrules.js (E.PLAN); the lines here are what the card says, in that order
B.BOSS = {
  host: { nm: 'The Host', the: 1, ac: 19, hp: 12, xp: 6, fam: 'dead', villain: 1, walk: 2, o: [{ do: 'mist', t: 'Once, at 5 hit points or less: turns to mist and is back in his crypt' }, { at: 1, do: 'step', b: [8, 2], heal: 1, t: 'Within 1 tile of the hero with most hit points: steps up and bites. +8, 2 damage, he heals 1' }, { at: 1, do: 'stalk', b: [8, 2, 1], t: 'Within 1 tile of another hero: 1 tile towards the strongest, then at all on the nearest hero\'s tile. +8, 2 damage, miss 1' }, { do: 'call', t: 'At 5 hit points or less: calls a new monster to his tile' }], far: 'Else: 2 tiles towards the hero with most hit points' },
  thimble: { nm: 'Doctor Thimble', ac: 14, hp: 6, xp: 5, fam: 'hood', villain: 1, o: [{ at: 'edge', do: 'open', t: 'At an open edge: opens a tile, with a monster' }, { at: 'tile', do: 'all', b: [8, 1, 0, '', '', 'push'], t: 'On a hero\'s tile: throws a flask at all there. +8, 1 damage, thrown 1 tile' }, { do: 'wind', t: 'On a monster\'s tile: winds it up, and it acts at once' }], far: 'Else: jumps to the nearest tile with an open edge' },
  kasper: { nm: 'Kasper, Turned', ac: 16, hp: 8, xp: 5, fam: 'dead', villain: 1, o: [{ at: 'adj', do: 'hit', b: [8, 2], t: 'Next to a hero: bites. +8, 2 damage, he heals 1 and runs 1 tile along the arrow' }, { at: 1, do: 'all', b: [6, 2, 0, '', '', 'deep'], t: 'Two or more heroes within 1 tile: +6 on all of them, 2 damage, and sends them 1 tile deeper' }, { do: 'home', t: 'By the stairs of the way in: the hero whose turn it is loses 1' }], far: 'Else: 1 tile along the arrow' },
  mould: { nm: 'Old Mould', ac: 13, hp: 13, xp: 5, fam: 'dead', villain: 1, o: [{ at: 'tile', do: 'all', b: [7, 1, 0, 'web', '', 'push'], t: 'On a hero\'s tile: coughs at all there. +7, 1 damage, slowed, thrown 1 tile' }, { at: 1, do: 'step', b: [7, 2], t: 'Within 1 tile: steps up and bites. +7, 2 damage' }], far: 'Else: 1 tile closer' },
  rattle: { nm: 'Rattlewing', ac: 14, hp: 20, xp: 6, fam: 'dead', villain: 1, big: 1, most: 1, o: [{ at: 1, do: 'all', b: [8, 3, 1], t: 'Once, with two or more heroes within 1 tile: cold breath on all of them. +8, 3 damage, miss 1' }, { at: 1, do: 'hit', b: [8, 2, 0, '', '', 'blow'], t: 'Within 1 tile: bites the nearest. +8, 2 damage, blown 1 tile along the arrow' }, { at: 3, do: 'all', b: [8, 1], t: 'Within 3 tiles: 1 tile towards the hero with most hit points, then +8 on all on the nearest hero\'s tile, 1 damage' }], far: 'Else: 1 tile towards the hero with most hit points' },
  boy: { nm: 'Kasper', ac: 99, hp: 1, xp: 0, villain: 1, obj: 1, calm: 'That is only Kasper. He is one of ours.', o: [{ t: 'Monsters leave him alone. Stand next to him when your turn begins, and he can follow you. Alone, or with a monster on his tile, he turns' }] },
  heart: { nm: 'The Jar with the Heart', the: 1, ac: 0, hp: 1, xp: 0, villain: 1, obj: 1, aim: 1, o: [{ t: 'Any blow from next to it breaks it. Then Rattlewing loses 10' }] },
  machine: { nm: 'The Machine', the: 1, ac: 15, hp: 5, xp: 0, villain: 1, obj: 1, o: [] }
};
for (k in B.BOSS) { B.BOSS[k].box = 'b'; D.MON[k] = B.BOSS[k]; }
B.ROOMS = [{ id: 'lab', nm: 'The Laboratory', txt: 'Doctor Thimble has built something. Beat him, and break it.', g: 'Beat Doctor Thimble and break his machine.', win: 'foe+thing', foe: 'thimble', obj: 'machine', add: [], each: 0 }, { id: 'fountain', nm: 'The Black Fountain', txt: 'Five times a hero must end his move here with Kasper. From now on every move brings a monster.', win: 'all', add: [], each: 0 }, { id: 'heart', nm: 'It Beats Somewhere Else', txt: 'Rattlewing keeps his heart in a jar in the laboratory. Break it, and he loses 10.', win: 'all', add: [], each: 0 }, { id: 'chapel', nm: 'The Chapel', txt: 'They have moved into the chapel. Beat all who stand here.', g: 'Beat all in the chapel and take the lamp.', win: 'all', add: [], each: 0 }];
B.ROOMS.forEach(function (r) { r.box = 'b'; D.ROOM[r.id] = r; });
// ---- 60 encounters: 30 events of 26 kinds, 15 attacks of 14 kinds, 8 environments, 7 traps. n = copies. No curses and no hazards in this box. fx = duskrules.js. b as in data.js, [6th word] = what the blow does to where he stands
var C = function (id, k, nm, txt, o) { o = o || {}; o.id = 'q' + id; o.k = k; o.nm = nm; o.txt = txt; o.n = o.n || 1; o.box = 'b'; return o; };
B.ENC = [
  C('gather', 'event', 'They Smell You', 'Every monster goes 1 tile closer to you.', { fx: 'gather' }),
  C('trapdoor', 'event', 'Trapdoor', 'You land on a tile next to yours. Die: 1 to 15 a monster comes there, more: a used card turns up again.', { fx: 'trapdoor' }),
  C('march', 'event', 'Footsteps Ahead', 'The bottom tile opens at the nearest edge. The nearest monster and a new one go there.', { fx: 'march' }),
  C('wrongdoor', 'event', 'The Wrong Door', 'A new tile with two monsters, and you stand on it. The others may follow.', { fx: 'wrongdoor' }),
  C('frenzy', 'event', 'Full Moon', 'Your monsters act twice this turn.', { fx: 'frenzy', n: 2 }),
  C('doubt', 'event', 'Doubt', 'A strong or helping card you have not used is turned down. None left: lose 1.', { fx: 'doubt' }),
  C('quick', 'event', 'Too Quick for You', 'One monster on a tile with a hero acts at once.', { fx: 'quick' }),
  C('mirrors', 'event', 'Hall of Mirrors', 'You change places with the monster farthest from you.', { fx: 'mirrors' }),
  C('coffer', 'event', 'A Lid Creaks', 'Die: 11 or more, you find a treasure. Less: a monster on your tile.', { fx: 'coffer' }),
  C('roots', 'event', 'Cold Hands', 'A die for every hero: 1 to 5, he loses 1 and is held.', { fx: 'roots' }),
  C('behind', 'event', 'Something Behind You', 'A new tile with a monster opens at the edge nearest the way in.', { fx: 'behind', n: 2 }),
  C('eyes', 'event', 'They Are Watching', 'Every hero loses 1 for each monster card he holds.', { fx: 'eyes', n: 2 }),
  C('panic', 'event', 'Run!', 'All heroes run 2 tiles towards the way in. Where a monster stands, they are slowed.', { fx: 'panic' }),
  C('chill', 'event', 'The Fire Goes Out', 'Every hero loses 1.', { fx: 'chill', n: 2 }),
  C('toll', 'event', 'The Toll', 'You give up a treasure.', { fx: 'toll' }),
  C('guest', 'event', 'A Late Guest', 'The hero with the fewest monster cards brings one in, at any open edge.', { fx: 'guest' }),
  C('knock', 'event', 'Somebody Knocks', 'A new tile with a monster opens at the edge nearest to you.', { fx: 'knock' }),
  C('lull', 'event', 'It Is Too Quiet', 'Every hero may walk. Then whoever stands on a tile without a monster loses 1.', { fx: 'lull' }),
  C('mark', 'event', 'The Strongest First', 'The hero with most hit points loses 1 and is held.', { fx: 'mark' }),
  C('coach', 'event', 'The Black Coach', 'You and the two monsters nearest to you are carried to the farthest tile. Fewer than two: a new one rides along.', { fx: 'coach' }),
  C('whisper', 'event', 'It Knows Your Name', 'You walk onto the tile within 1 with the most monsters. None there: lose 1.', { fx: 'whisper' }),
  C('puppet', 'event', 'Not My Hands', 'You stand next to the nearest hero and strike him with an every-turn card.', { fx: 'puppet' }),
  C('shoulder', 'event', 'At Your Shoulder', 'A monster stands next to you.', { fx: 'shoulder' }),
  C('slide', 'event', 'The Floor Tilts', 'You and all monsters on your tile slide to the farthest tile.', { fx: 'slide' }),
  C('chest', 'event', 'The Biting Chest', 'Die: 1 to 10 lose 2. 11 to 15 lose 1, but you find a treasure. More: only the treasure.', { fx: 'chest' }),
  C('hunt', 'event', 'The Hunt Is On', 'From your left, every other hero lets one of his monsters act. The first who has none brings one in.', { fx: 'hunt' }),
  C('fog', 'attack', 'Grey Fog', 'All on your tile: +8, slowed. Then a monster comes there.', { who: 'tile', b: [8, 0, 0, 'web'], then: 'here', n: 2 }),
  C('gas', 'attack', 'Grave Gas', 'All on your tile: +7, 3 damage, miss 1.', { who: 'tile', b: [7, 3, 1] }),
  C('bats', 'attack', 'Bats', 'All on your tile: +6, 2 damage, miss 1.', { who: 'tile', b: [6, 2, 1] }),
  C('dirge', 'attack', 'The Old Dirge', 'All on your tile: +8, 2 damage, miss 1. Undead there heal 1.', { who: 'tile', b: [8, 2, 1], then: 'undead' }),
  C('hook', 'attack', 'The Collector', 'You: +8, 3 damage, miss 1. A hit takes a treasure too, by lot.', { who: 'me', b: [8, 3, 1, '', '', 'lose'] }),
  C('gust', 'attack', 'Greedy Gust', 'All on your tile: +6, 2 damage, miss 1. Are you hit, you lose a treasure by lot.', { who: 'tile', b: [6, 2, 1], mine: 'lose' }),
  C('mud', 'attack', 'Grave Mud', 'All on your tile: +6, 2 damage and slowed, miss 1.', { who: 'tile', b: [6, 2, 1, 'web'] }),
  C('stare', 'attack', 'The Portrait Stares', 'All on your tile: +9, 2 damage. A hero may turn down a strong card instead.', { who: 'tile', b: [9, 2], shield: 1 }),
  C('organ', 'attack', 'The Organ Plays', 'All on your tile: +8, 2 damage, miss 1. Then all are thrown apart.', { who: 'tile', b: [8, 2, 1], then: 'throw' }),
  C('crypt', 'attack', 'Dragged Below', 'You: three times +8, 1 damage. Then you are gone until your next turn, and come back where you like.', { who: 'me', b: [8, 1], times: 3, then: 'below' }),
  C('storm', 'attack', 'Thunder Over the Castle', 'Every hero: +7, 2 damage, miss 1. Then every monster without a hero on its tile goes 1 tile closer to one.', { who: 'all', b: [7, 2, 1], then: 'prowl' }),
  C('chute', 'attack', 'The Laundry Chute', 'You: +9, 1 damage. Then you lie on a new tile, with a monster.', { who: 'me', b: [9, 1], then: 'chute' }),
  C('net', 'attack', 'The Bed Curtains', 'You: +4, held. A miss: slowed.', { who: 'me', b: [4, 0, 0, 'held', 'web'] }),
  C('glass', 'attack', 'The Window Bursts', 'All within 1 tile of you: +6, 3 damage, miss 1.', { who: 'near', b: [6, 3, 1] }),
  C('dusk', 'env', 'No Moon', 'A blow at another tile throws two dice. The worse one counts.', {}),
  C('blood', 'env', 'Blood on the Moon', 'A 17 or more on the die does 1 more damage, for both sides.', {}),
  C('price', 'env', 'Everything Has Its Price', 'Using a strong or helping card costs you 1.', {}),
  C('mire', 'env', 'Knee-deep', 'Every hero walks 1 space less.', {}),
  C('suspicion', 'env', 'Nobody Trusts Nobody', 'End your move on a tile with another hero: lose 1.', {}),
  C('bells', 'env', 'The Dead Bell', 'Undead have +2 on every blow.', {}),
  C('pack', 'env', 'The Bigger One', 'Draw two monsters each time. The one worth more comes.', {}),
  C('greed', 'env', 'Mine, Mine, Mine', 'Whoever loses or throws away a treasure loses 1.', {}),
  C('grave', 'trap', 'Open Grave', 'Each turn a monster comes at the nearest open edge.', { calls: 1 }),
  C('scythes', 'trap', 'Swinging Scythes', 'Each turn, all within 1 tile: +8, 2 damage, miss 1.', { b: [8, 2, 1], wide: 1 }),
  C('snares', 'trap', 'Snares', 'Each turn, all there: +6, 2 damage and held, miss 1.', { b: [6, 2, 1, 'held'] }),
  C('spikes', 'trap', 'Spikes in the Floor', 'Each turn, all there: +8, 2 damage, miss 1.', { b: [8, 2, 1] }),
  C('press', 'trap', 'The Wine Press', 'Each turn, all there lose 2.', {}),
  C('roundabout', 'trap', 'The Turning Room', 'Each turn a die sends every hero there to a tile next to it. A wall costs 1.', { spin: 1 }),
  C('fireplace', 'trap', 'The Hungry Fireplace', 'Each turn, all within 1 tile: +6, 3 damage, miss 1.', { b: [6, 3, 1], wide: 1 })
];
B.ENC.forEach(function (c) { D.E[c.id] = c; });
// ---- 40 tiles beside the start (kinds, arrows and skulls as seen on pictures of the tiles: 22 black, 18 white, 20 with a name; walls and the ways out of the named ones: ours). corner = the die that means this crypt
// An adventure takes the tiles it needs out of the stack (tile, tile2, laid, aside); all others lie in it, and there their name means nothing
var lane = function (n, ex, a, mark, walls, nm, o) { return Object.assign({ id: 'q' + (n < 10 ? '0' : '') + n, box: 'b', exits: ex, arrow: a === 'b' ? 'black' : 'white', mark: mark, walls: walls || [], pillars: [], name: nm, dir: 'S', markKind: o && o.skull ? 'bones' : 'mushroom', theme: 'dusk' }, o); };   // a skull tile shows a skull as its mark
B.TILES = [
  lane(1, 'ES', 'w', [1, 2], [[0, 0]], 'Secret stair', { room: 'stair', feat: [['spiral', 2, 0]] }), lane(2, 'ESW', 'w', [2, 2], [], 'The Host\'s crypt', { skull: 1, room: 'hostcrypt', feat: [['blackcoffin', 1, 1]] }), lane(3, 'NS', 'b', [1, 2], [[0, 0], [3, 3]], 'The king\'s crypt', { skull: 1, room: 'kingcrypt', feat: [['kingcoffin', 2, 1]] }), lane(4, 'ES', 'b', [2, 2], [[0, 0]], 'The brother\'s crypt', { skull: 1, room: 'brothercrypt', feat: [['swordcoffin', 1, 1]] }),
  lane(5, 'NESW', 'w', [2, 2], [], 'The chapel', { skull: 1, room: 'chapel', feat: [['holylamp', 1, 1]] }), lane(6, 'NSW', 'w', [1, 2], [], 'The laboratory', { skull: 1, room: 'lab', feat: [['retort', 2, 1]] }), lane(7, 'NESW', 'w', [2, 2], [], 'The fountain', { room: 'fountain', feat: [['basin', 1, 1]] }), lane(8, 'NESW', 'b', [2, 2], [], 'The magic circle', { skull: 1, room: 'circle', feat: [['ring', 1, 1]] }),
  lane(9, 'ES', 'w', [2, 2], [[0, 0]], 'The wolf\'s den', { skull: 1, room: 'den', feat: [['lair', 1, 1]] }), lane(10, 'NSW', 'w', [1, 1], [[3, 3]], 'The bone nook', { room: 'nook', feat: [['bones', 2, 2]] }), lane(11, 'NES', 'w', [1, 2], [], 'The workshop', { room: 'workshop', feat: [['sewing', 2, 1]] }),
  lane(12, 'ES', 'w', [2, 2], [[0, 0]], 'North crypt', { corner: 5, room: 'corner', feat: [['coffin', 1, 1]] }), lane(13, 'SW', 'w', [1, 2], [[3, 0]], 'East crypt', { corner: 10, room: 'corner', feat: [['coffin', 2, 1]] }), lane(14, 'ES', 'b', [2, 2], [[0, 0]], 'South crypt', { corner: 15, room: 'corner', feat: [['coffin', 1, 1]] }), lane(15, 'SW', 'b', [1, 2], [[3, 0]], 'West crypt', { corner: 20, room: 'corner', feat: [['coffin', 2, 1]] }),
  lane(16, 'NSW', 'b', [1, 1], [[3, 3]], 'The gardener\'s crypt', { room: 'crypt', feat: [['coffin', 2, 1]] }), lane(17, 'NES', 'b', [2, 2], [[0, 0]], 'The lady\'s crypt', { skull: 1, room: 'crypt', feat: [['coffin', 1, 1]] }), lane(18, 'NS', 'b', [1, 2], [[3, 0]], 'The queen\'s crypt', { skull: 1, room: 'crypt', feat: [['coffin', 1, 1]] }), lane(19, 'SW', 'b', [2, 2], [[0, 0]], 'The lonely crypt', { skull: 1, room: 'crypt', feat: [['coffin', 2, 1]] }), lane(20, 'NSW', 'b', [2, 1], [], 'The page\'s crypt', { room: 'crypt', feat: [['coffin', 1, 2]] }),
  // 20 without a name on the board: 7 straight, 7 with three ways, 6 with four
  lane(21, 'NS', 'b', [1, 1], [[3, 1]], 'Long gallery'), lane(22, 'NS', 'b', [2, 2], [[0, 2]], 'Low arch'), lane(23, 'NS', 'b', [2, 1], [[0, 0]], 'Cold cellar'), lane(24, 'NS', 'b', [1, 2], [[3, 3]], 'Barrel passage'), lane(25, 'NS', 'w', [1, 1], [[3, 3]], 'Torn curtains', { skull: 1 }), lane(26, 'NS', 'w', [2, 2], [[0, 0]], 'Whispering hall'), lane(27, 'NS', 'w', [2, 1], [], 'Portrait hall'),
  lane(28, 'NES', 'b', [1, 2], [], 'Dusty stairs', { skull: 1 }), lane(29, 'NSW', 'b', [2, 1], [[0, 3]], 'Damp vault'), lane(30, 'ESW', 'w', [1, 1], [], 'Rusty gate', { skull: 1 }), lane(31, 'NES', 'w', [2, 2], [[3, 3]], 'Old library', { skull: 1 }), lane(32, 'NSW', 'w', [2, 1], [], 'Cobweb hall', { skull: 1 }), lane(33, 'ESW', 'w', [2, 1], [], 'Wine cellar', { skull: 1 }), lane(34, 'NES', 'w', [1, 1], [], 'Name plates', { skull: 1 }),
  lane(35, 'NESW', 'b', [2, 1], [[0, 0]], 'Four doors', { skull: 1 }), lane(36, 'NESW', 'b', [2, 2], [[3, 0]], 'Broken pillars', { skull: 1 }), lane(37, 'NESW', 'b', [1, 2], [], 'Crossing of the dead', { skull: 1 }), lane(38, 'NESW', 'b', [1, 1], [[3, 3]], 'Wall of urns', { skull: 1 }), lane(39, 'NESW', 'b', [2, 1], [], 'Dry moat', { skull: 1 }), lane(40, 'NESW', 'b', [1, 2], [[0, 3]], 'Ash pit', { skull: 1 })
];
B.TILES.forEach(function (t) { D.TILE[t.id] = t; });
// ---- the adventures. Published goal, set-up and special rule (BOOK, see BOXES.md 5e); story and names ours. pub counts in this box. Two surges, one treasure each, all other tiles in the stack
// at = where the goal tile lies (9 to 12: after the 8th, shuffled with 3 others; "with 4" 9 to 13). sun = steps until dark, one for every white arrow. laid: two straight halls beside the way in
var HALLS = [['0,-1', 'q26', 0], ['1,-1', 'q27', 0]];
B.ROADS = {
  checkout: { pub: 1, max: 1, nm: 'Checking Out', where: 'The Host\'s own crypt', goal: 'Find the secret stair and be on it when your turn begins.', rule: ['Before sunset', 'One hero only. Every white arrow moves the sun one step. At the fifth he wakes, right behind you.'], start: 'q02', tile: 'q01', at: [11, 11], win: 'stair', foe: 'host', sun: 5,
    before: ['The bed was very soft, and the lid was very heavy.', 'It is still light outside. Not for long.'], after: 'You settle the bill by the back door. In the crypt somebody counts his guests, and is one short.', lost: 'Breakfast is served at sunset.',
    says: { teller: 'wenna', in: ['hero', 'This is not the room I paid for.'], mid: ['hero', 'The light under the doors is getting red.'], foe: ['host', 'Leaving? You have not tried the soup.'] } },
  chapel: { pub: 2, nm: 'The Lamp in the Chapel', where: 'The old chapel', goal: 'Find the chapel. Beat all who stand there and take the lamp.', rule: ['They hear you', 'In the chapel a monster waits for each hero. From then on every turn brings an encounter.'], laid: HALLS, tile: 'q05', at: [9, 12], win: 'fetch', late: 1,
    before: ['Father Quill has kept one lamp burning for forty years.', 'Last night somebody carried it up to the castle.'], after: 'The lamp stands in the village again, and for one night nobody bolts the door.', lost: 'The chapel is dark now, and it hums.',
    says: { teller: 'quill', in: ['quill', 'It is only a small lamp. But they cannot bear it.'], mid: ['hero', 'Candle wax, and somebody has scratched it off.'], place: ['hero', 'There it burns. And they all sit around it, very angry.'], thing: ['hero', 'Warm! Come, home with it.'] } },
  machine: { pub: 3, nm: 'Doctor Thimble\'s Machine', where: 'The laboratory', goal: 'Find the laboratory. Beat Doctor Thimble and break his machine.', rule: ['He has made it cheap', 'Buying off an encounter costs 1 experience. At a white arrow you may give a treasure for a new power card.'], tile: 'q06', at: [9, 13], win: 'room', foe: 'thimble', buy: 1, deal: 1,
    before: ['Three village clocks have stopped, and the smith\'s bellows breathe by themselves.', 'Doctor Thimble needed parts.'], after: 'The clocks go again. All of them backwards, but they go.', lost: 'Behind you something draws its first breath.',
    says: { teller: 'wenna', in: ['wenna', 'He was such a quiet lodger. He only took the spoons.'], mid: ['hero', 'My spoon! With my name on it!'], place: ['thimble', 'Do not touch anything! Touch THAT, and hold it.'] } },
  robbing: { pub: 4, nm: 'Robbing the Host', where: 'The whole castle', goal: 'Carry 12 treasures out by the stairs.', rule: ['Before sunset', 'Every white arrow moves the sun. After the seventh every turn brings an encounter. What is used up does not count.'], win: 'haul', n: 12, sun: 7,
    before: ['The Host is a collector. He has never paid for anything.', 'He sleeps until sunset.'], after: 'On the market in Duskholm everybody finds something that was grandmother\'s.', lost: 'You are part of the collection now.',
    says: { teller: 'wenna', in: ['wenna', 'If you see a blue teapot: mine.'], mid: ['hero', 'He has labelled everything. Neatly.'], half: ['hero', 'This is getting heavy. I like it.'] } },
  boy: { pub: 5, nm: 'The Boy Who Sleeps Badly', where: 'The black fountain', goal: 'Bring Kasper to the fountain. End five moves there with him.', rule: ['Never leave him alone', 'Alone, or with a monster on his tile, Kasper turns and bites. Clear his tile and stand there: he wakes up. Beat him, and you have lost.'], tile: 'q07', at: [9, 13], win: 'heal', n: 5,
    before: ['Kasper is eleven and has not cast a shadow since Tuesday.', 'Father Quill knows a fountain that washes such things off.'], after: 'Kasper sleeps through until noon. His shadow lies next to the bed, a little creased.', lost: 'Tonight somebody small taps at the windows of Duskholm.',
    says: { teller: 'quill', in: ['quill', 'Hold his hand. Even when it gets cold.'], mid: ['kasper', 'I am not hungry. I am NOT hungry.'], place: ['kasper', 'I can see myself in the water. Nearly.'], half: ['hero', 'He has a bit of a shadow again!'] } },
  jar: { pub: 6, nm: 'A Heart in a Jar', where: 'The magic circle', goal: 'Find the magic circle and beat Rattlewing.', rule: ['His heart is elsewhere', 'When he wakes, his heart beats in a jar in the laboratory, far away. Any blow from next to it breaks it, and he loses 10.'], tile: 'q08', at: [9, 12], aside: ['q06'], win: 'beat', foe: 'rattle',
    before: ['The Host collects bones. This spring he had enough for a dragon.', 'He called it Rattlewing, and it answered.'], after: 'It rains bones for a moment. Then it is quiet, and the dogs of Duskholm are very happy.', lost: 'He adds your bones where some were missing.',
    says: { teller: 'wenna', in: ['wenna', 'All summer he bought bones. For soup, he said.'], mid: ['hero', 'Do you hear that? Like dice in a cup.'], foe: ['hero', 'That is not a cup.'] } },
  shutout: { pub: 7, nm: 'The Way Out Is Shut', where: 'The secret stair', goal: 'Find the secret stair. Everybody must leave by it.', rule: ['Fog, and an old friend', 'Beaten undead do not buy off encounters here. In the bone nook, on the way, Old Mould is waiting.'], laid: HALLS, tile: 'q10', at: [6, 10], tile2: 'q01', at2: [11, 14], win: 'leave', exits: ['q01'], nodead: 1, mix: ['qblood', 'qmire', 'qbells', 'qfrenzy', 'qroots', 'qeyes', 'qguest', 'qbats', 'qdirge', 'qorgan'],
    before: ['The front door has fallen shut, and it has no handle on this side.', 'But the baker swears there is a stair behind the pantry.'], after: 'You come out in the bakery. Nobody asks. There is warm bread.', lost: 'The fog comes up to the ceiling.',
    says: { teller: 'kasper', in: ['kasper', 'I know the way! I walked it asleep.'], mid: ['hero', 'It smells of old dragon. Is there such a thing?'], place: ['hero', 'There is such a thing.'] } }
};
Object.keys(B.ROADS).forEach(function (k, i) { var A = B.ROADS[k]; A.box = 'b'; A.no = i + 1; D.ADV[k] = A; });
B.STOPS = Object.keys(B.ROADS);
D.FOLK.quill = 'Father Quill'; D.FOLK.wenna = 'Wenna, the innkeeper'; D.FOLK.kasper = 'Kasper';
D.B = B; if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
