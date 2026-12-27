/* Hoardbreakers data of the third box, the Hollow Range. Everything here carries box: 'c'. Numbers, copies and effects are those of content/c.json (photos of the printed pieces, both printed books); names and words are ours.
   What the new words do: hollowrules.js. n = copies, early = how many of them lie among the first hundred cards (all that stops 1 to 4 use). */
(function (root) { 'use strict';
var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./dusk-heroes.js') : root.HBD, C = {}, k;
// ---- monsters. least = walks to the hero with fewest hit points; els = what it does when no line fits; on = passed to the right after acting; pale = the people of the deep
C.MON = {
  fencer: { nm: 'Pale Fencer', ac: 16, hp: 1, xp: 2, n: 3, early: 2, fam: 'pale', o: [{ at: 1, do: 'step', go: 'duel', b: [9, 1], t: 'Within 1 tile: steps up and strikes twice, each time at any hero next to him. +9, 1 damage' }] },
  conjurer: { nm: 'Pale Conjurer', ac: 16, hp: 2, xp: 3, n: 1, early: 1, fam: 'pale', o: [{ do: 'all', b: [8, 2, 1], t: 'Is suddenly on the tile with the most heroes. Fire at all there. +8, 2 damage, miss 1' }] },
  halfspider: { nm: 'The Eight-Legged Clerk', the: 1, ac: 16, hp: 3, xp: 4, n: 1, early: 1, fam: 'pale', most: 1, walk: 2, on: 1, o: [{ at: 2, do: 'step', b: [8, 2], t: 'Within 2 tiles: runs up and cuts. +8, 2 damage. After every move his card goes to the hero on your right' }], far: 'Else: 2 tiles towards the hero with most hit points' },
  troll: { nm: 'Moss Troll', ac: 12, hp: 4, xp: 4, n: 2, early: 1, fam: 'odd', big: 1, least: 1, on: 1, els: 'mossy', o: [{ at: 1, do: 'step', b: [8, 3, 0, '', '', 'any2'], t: 'Within 1 tile: steps up and claws. +8, 3 damage, moved 2 tiles. After every move its card goes to the hero on your right' }], far: 'Else: heals everything, 1 tile towards the hero with fewest hit points' },
  bowman: { nm: 'Grubber Bowman', ac: 12, hp: 1, xp: 1, n: 3, early: 2, fam: 'tusk', least: 1, o: [{ at: 'adj', do: 'cower', go: 'cower', t: 'Next to a hero: cowers and does nothing' }, { at: 2, do: 'hit', b: [7, 2, 1], shot: 1, t: 'Within 2 tiles: shoots at the nearest. +7, 2 damage, miss 1' }], far: 'Else: 1 tile towards the hero with fewest hit points' },
  grubchief: { nm: 'Grubber Foreman', ac: 16, hp: 2, xp: 3, n: 1, early: 1, fam: 'tusk', o: [{ at: 'adj', do: 'hit', b: [8, 2, 1], away: 1, t: 'Next to a hero: a large axe, then off to the nearest tile without heroes. +8, 2 damage, miss 1' }, { at: 2, do: 'step', b: [8, 2, 1], t: 'Within 2 tiles: runs up. +8, 2 damage, miss 1' }] },
  cutter: { nm: 'Grubber Cutter', ac: 12, hp: 1, xp: 1, n: 3, early: 2, fam: 'tusk', least: 1, o: [{ at: 1, do: 'step', b: [7, 1], t: 'Within 1 tile: steps up and stabs. +7, 1 damage' }], far: 'Else: 1 tile towards the hero with fewest hit points' },
  runner: { nm: 'Runner Lizard', ac: 14, hp: 1, xp: 1, n: 3, early: 2, fam: 'scale', least: 1, walk: 2, o: [{ at: 1, do: 'step', b: [8, 1], t: 'Within 1 tile: steps up and bites. +8, 1 damage' }], far: 'Else: 2 tiles towards the hero with fewest hit points' },
  hummer: { nm: 'The Humming Lady', the: 1, ac: 14, hp: 1, xp: 1, n: 3, early: 2, fam: 'dead', els: 'hum', o: [{ at: 1, do: 'mob', b: [6, 1], t: 'Within 1 tile: floats onto the nearest hero\'s tile and howls at all there. +6, 1 damage' }], far: 'Else: the nearest hero walks 2 tiles towards her' },
  swarm: { nm: 'Ten Thousand Legs', ac: 12, hp: 1, xp: 2, n: 3, early: 2, fam: 'beast', o: [{ at: 'tile', do: 'itch', go: 'itch', t: 'On a tile with a poisoned hero: every poisoned hero there loses 1' }, { at: 1, do: 'mob', b: [7, 0, 0, 'poison'], t: 'Within 1 tile: pour onto the nearest hero\'s tile, at all there. +7, poison' }] },
  wellspirit: { nm: 'Well Spirit', ac: 12, hp: 2, xp: 2, n: 3, early: 2, fam: 'odd', o: [{ at: 'adj', do: 'hit', b: [8, 2], t: 'Next to a hero: a slap of water. +8, 2 damage' }, { at: 1, do: 'mob', b: [8, 1], t: 'Within 1 tile: a wave over all on the nearest hero\'s tile. +8, 1 damage' }] },
  hstone: { nm: 'Only a Stone', ac: 0, hp: 0, xp: 0, n: 2, early: 2, fam: 'stone', event: 1, o: [{ t: 'No monster comes.' }] },
  hparty: { nm: 'They Hunt Together', ac: 0, hp: 0, xp: 0, n: 2, early: 0, fam: 'stone', event: 1, o: [{ t: 'Two more monsters come instead of one.' }] }
};
// ---- villains, all worth 5. big 3 = stands on 3 x 3 spaces, only the middle one must be floor. close = only from its own tile
C.BOSS = {
  quietman: { nm: 'The Quiet Man', the: 1, ac: 15, hp: 8, o: [{ at: 'adj', do: 'hit', b: [8, 2], heal: 1, t: 'Next to one hero and no more: a thirsty dagger. +8, 2 damage. A hit heals him 1' }, { at: 1, do: 'step', b: [8, 1], t: 'Within 1 tile: steps up, a heavy blade. +8, 1 damage' }], far: 'Else: 1 tile towards the nearest hero with fewest hit points' },
  broker: { nm: 'The Broker', the: 1, ac: 16, hp: 8, fam: 'pale', o: [{ at: 'adj', do: 'hit', b: [7, 2], t: 'Next to a hero: a thin blade. +7, 2 damage. A hit takes him to a tile next to his' }, { do: 'call', t: 'No monster on his tile: he whistles, and one comes' }] },
  matron: { nm: 'Grandmother Pale', ac: 14, hp: 9, fam: 'pale', o: [{ at: 'adj', do: 'hit', b: [8, 1, 0, 'poison'], t: 'Next to a hero: a wet dagger, then 1 tile any way. +8, 1 damage, poison' }, { at: 1, do: 'near', b: [8, 2, 1, '', '', 'any'], shot: 1, t: 'Within 1 tile: fire at all on the nearest hero\'s tile. +8, 2 damage and moved 1 tile, miss 1' }], far: 'Else: the hero whose turn it is draws an encounter' },
  thinker: { nm: 'Professor Hush', ac: 12, hp: 10, o: [{ at: 'adj', do: 'all', b: [8, 2, 1, '', '', 'offhe'], t: 'Next to a hero: thinks very loudly at all within 1 tile. +8, 2 damage and moved 1 tile away, miss 1' }, { do: 'wind', t: 'On a tile with a monster: it acts at once' }, { do: 'seek', t: 'Another monster somewhere: 1 tile towards the nearest one' }], far: 'Else: a new monster comes to his tile' },
  furnace: { nm: 'Old Furnace', ac: 14, hp: 14, big: 3, o: [{ at: 'adj', do: 'all', b: [8, 2, 1], t: 'Next to a hero: a burning blade at each next to it, then 1 tile any way. +8, 2 damage, miss 1' }, { at: 1, do: 'hit', b: [8, 1, 0, '', '', 'pull'], shot: 1, t: 'Within 1 tile: a whip of fire. +8, 1 damage, pulled next to it' }] },
  gloom: { nm: 'The Dim One', the: 1, ac: 15, hp: 12, big: 1, close: 1, o: [{ at: 'tile', do: 'all', b: [8, 2, 1], t: 'Two or more heroes on its tile: breathes out the light. +8, 2 damage, miss 1. Only from its own tile can it be struck' }, { at: 1, do: 'hit', b: [8, 1, 0, '', '', 'offhe'], t: 'Within 1 tile: goes onto the nearest hero\'s tile and claws. +8, 1 damage, put 1 tile away' }] },
  maid: { nm: 'The Silk Maid', the: 1, ac: 13, hp: 10, turnAt: 5, o: [{ do: 'turn', t: 'At 5 hit points or less: drops the pretty face, and acts as what is under it' }, { at: 1, do: 'hit', b: [8, 1, 0, 'poison'], shot: 1, t: 'Within 1 tile: a drop of venom at the nearest. +8, 1 damage, poison' }], far: 'Else: the hero whose turn it is draws an encounter',
    o2: [{ at: 'adj', do: 'all', b: [8, 2, 0, '', '', 'nudge'], t: 'Turned, next to a hero: many arms, at each next to it. +8, 2 damage, moved 1 space away' }, { at: 1, do: 'step', b: [6, 1, 0, 'held'], t: 'Turned, within 1 tile: steps up, a web over all on that tile. +6, 1 damage, held' }], far2: 'Else: 1 tile closer' },
  prison: { nm: 'The Crystal', the: 1, ac: 11, hp: 3, xp: 0, big: 1, obj: 1, aim: 1, o: [{ t: 'Somebody sits in it. Any blow counts' }] }
};
for (k in C.MON) { C.MON[k].box = 'c'; D.MON[k] = C.MON[k]; }
for (k in C.BOSS) { Object.assign(C.BOSS[k], { box: 'c', villain: 1, xp: C.BOSS[k].xp === undefined ? 5 : 0, fam: C.BOSS[k].fam || 'odd' }); D.MON[k] = C.BOSS[k]; }
// ---- allies: stand like heroes for monsters, act first of the cards of the hero they belong to
C.ALLY = {
  cat: { i: 20, nm: 'Soot', ac: 16, hp: 2, txt: 'Lisk\'s cat, rather large. A monster within 1 tile: next to it, +8, 1 damage. Else 2 tiles towards Lisk.' },
  boar: { i: 21, nm: 'Trudi', ac: 12, hp: 3, txt: 'Urs\'s sow. A monster within 1 tile: next to it, then +5, 1 damage at every monster next to her. Else 2 tiles towards Urs.' },
  bodo: { i: 22, nm: 'Bodo', ac: 12, hp: 6, like: 1, hero: 'smith', txt: 'He was in the crystal. A monster within 1 tile: +4, 2 damage. Else 1 tile towards the nearest monster. Encounters and helping cards take him for a hero.' }
};
// ---- 42 encounters: 20 early ones and 22 later ones
var E = function (id, k, nm, txt, n, early, o) { return Object.assign({ id: 'h' + id, k: k, nm: nm, txt: txt, n: n, early: early, box: 'c' }, o); };
C.ENC = [
  E('mark', 'curse', 'Grandmother\'s Mark', 'It lies on you. Every hero with a curse loses 1 now. At the end of your move you may lose 1 to be rid of it.', 8, 5),
  E('ring', 'event', 'Elbows Everywhere', 'Every hero loses 1 for each monster next to him.', 1, 1, { fx: 'hring' }), E('shadow', 'event', 'Out of the Wall', 'A monster comes to the tile of the hero with fewest hit points.', 1, 1, { fx: 'hshadow' }),
  E('astray', 'event', 'We Were Here Before', 'The bottom tile of the stack goes on top.', 1, 1, { fx: 'lost' }), E('overrun', 'event', 'From All Sides', 'Every hero loses 1 for each monster card he holds.', 1, 1, { fx: 'eyes' }),
  E('burst', 'event', 'The Chimneys Burst', 'Every hero on a tile with a red crack loses 2.', 4, 2, { fx: 'hburst' }), E('spatter', 'event', 'Red Rain', 'Every hero within 1 tile of a red crack loses 1.', 4, 2, { fx: 'hspatter' }),
  E('acid', 'attack', 'It Drips Green', 'All on your tile: +6, 2 damage, miss 1.', 1, 1, { who: 'tile', b: [6, 2, 1] }), E('spore', 'attack', 'Do Not Step on Those', 'All on your tile: +11, poison.', 1, 1, { who: 'tile', b: [11, 0, 0, 'poison'] }),
  E('birds', 'attack', 'Birds Without Eyes', 'All on your tile: +9, 2 damage, miss 1.', 1, 1, { who: 'tile', b: [9, 2, 1] }), E('quick', 'attack', 'What Was That?', 'You: +8, 2 damage, miss 1.', 1, 1, { who: 'me', b: [8, 2, 1] }),
  E('web', 'attack', 'Threads', 'All on your tile: +8, held.', 2, 2, { who: 'tile', b: [8, 0, 0, 'held'] }), E('stale', 'attack', 'Used-Up Air', 'Every hero: +8, 1 damage.', 1, 1, { who: 'all', b: [8, 1] }),
  E('cavein', 'event', 'The Roof Is Loose', 'You may bring it down: every hero and monster on your tile loses 3. If not, you lose 1.', 1, 0, { fx: 'hcavein' }), E('fisher', 'event', 'On the Hook', 'The bottom tile opens at the edge nearest to you. A monster stands there, and you too, held.', 1, 0, { fx: 'hfisher' }),
  E('disguise', 'event', 'That Is Not Lisk', 'A monster stands on your tile, and you wake up at the way in, on any space.', 1, 0, { fx: 'hdisguise' }), E('cracks', 'event', 'Gone in a Crack', 'You are gone until your next move and come back at the way in. Until then no encounters for you.', 1, 0, { fx: 'hcracks' }),
  E('pursuit', 'event', 'They Have Our Trail', 'A monster comes at the way in.', 2, 0, { fx: 'hpursuit' }), E('slide', 'event', 'The Slope Moves', 'All heroes on your tile go 1 tile along the arrow. Then every hero there loses 1.', 1, 0, { fx: 'hslide' }),
  E('device', 'attack', 'An Old Machine Wakes', 'Choose a hero. All on that tile, monsters too: +7, 3 damage, miss 1.', 1, 0, { who: 'pick', b: [7, 3, 1] }), E('volley', 'attack', 'Somebody Pulled a Lever', 'Choose a hero. All on that tile, monsters too: +7, 1 damage.', 1, 0, { who: 'pick', b: [7, 1] }),
  E('force', 'trap', 'The Pushing Stone', 'Each turn, all heroes within 1 tile lose 1 and go 1 tile along the arrow of their tile.', 1, 0, { hollow: 'force' }), E('snare', 'trap', 'Grubber Rope', 'Each turn, all heroes there: +2, held.', 1, 0, { b: [2, 0, 0, 'held'] }),
  E('arrows', 'trap', 'Wet Needles', 'Each turn, all heroes within 1 tile are poisoned.', 1, 0, { hollow: 'needles' }), E('shock', 'trap', 'Blue Spike', 'Each turn, all heroes there: +5, 3 damage, miss 1.', 1, 0, { b: [5, 3, 1] }),
  E('press', 'trap', 'The Rolling Press', 'Each turn, all heroes and monsters there lose 1. Then it rolls 1 tile towards the hero with most hit points.', 1, 0, { hollow: 'press' }), E('fault', 'trap', 'A New Red Crack', 'Its tile has a red crack now. Each turn, all heroes within 1 tile of any red crack lose 1.', 1, 0, { hollow: 'fault' })
];
C.ENC.forEach(function (c) { D.E[c.id] = c; });
// ---- 36 treasures: 26 early ones and 10 later ones. luck = works at once. gp = the printed price
var TR = function (id, nm, txt, gp, n, early, o) { return Object.assign({ id: 'h' + id, nm: nm, txt: txt, gp: gp, n: n, early: early, box: 'c' }, o); };
C.ITEMS = [
  TR('belt', 'The Smith\'s Belt', 'Once, when you hit a monster next to you: 2 more damage.', 1500, 1, 1, { when: 'hit', flip: 1 }), TR('brooch', 'Tin Brooch', 'Once, when you take damage: 1 less.', 600, 1, 1, { when: 'hurt', flip: 1 }),
  TR('headband', 'Cat\'s Eye Band', '+2 on the die against monsters that are not on your tile.', 1500, 1, 1, { atkOff: 2 }), TR('cure', 'Black Elder Wine', 'Once: you or a hero next to you heals 1 and loses one condition.', 600, 1, 1, { when: 'hero', fx: 'hcure' }),
  TR('oil', 'Can of Lamp Oil', 'Instead of a blow, once: +4, 1 damage to every monster on a tile next to yours.', 300, 2, 2, { when: 'hero', fx: 'bolt', atkp: { rg: 1, atk: 4, dmg: 1, area: 1, off: 1 } }), TR('cloak', 'Very Wide Coat', 'Once, before a blow at more than one hero: it misses you.', 1000, 1, 1, { when: 'struck' }),
  TR('mask', 'Somebody Else\'s Face', 'Once, when a monster of another tile acts: you are not the nearest hero.', 300, 1, 1, { when: 'acts', flip: 1 }), TR('necklace', 'Quicksilver Chain', '+2 speed.', 1500, 1, 1, { sp: 2 }), TR('potion', 'Honey Drops', 'Once: you or a hero next to you heals 2.', 600, 2, 2, { when: 'hero', fx: 'heal' }),
  TR('bone', 'Carved Fish Bone', 'Once, after any throw: throw the die again.', 1000, 3, 2, { when: 'miss', flip: 1 }), TR('webmask', 'Mask Against Threads', 'Once, when you are held: you are not.', 600, 1, 1, { when: 'hero', fx: 'hfree', flip: 1 }),
  TR('acidwand', 'Green Stick', 'Instead of a blow, once: +5, 2 damage within 1 tile.', 1000, 1, 1, { when: 'hero', fx: 'bolt', flip: 1, atkp: { rg: 1, atk: 5, dmg: 2, blow: 1 } }), TR('missiles', 'Black Stick', 'Instead of a blow, once: a monster within 3 tiles loses 1. No die.', 1500, 1, 1, { when: 'hero', fx: 'bolt', flip: 1, atkp: { rg: 3, atk: 0, dmg: 1, sure: 1, blow: 1 } }),
  TR('bracers', 'Quick Cuffs', 'Every turn, after an every-turn blow at a monster next to you: one more such blow.', 2000, 1, 0, { when: 'after' }), TR('map', 'Yellow Map', 'Once: after your move the top tile is laid at any open edge as well, with a monster. No encounter this turn.', 600, 1, 0, { when: 'hero', fx: 'hmap' }),
  TR('boltwand', 'Stick of Thunder', 'Instead of a blow, once: up to three monsters within 1 tile. +6, 1 damage.', 1000, 1, 0, { when: 'hero', fx: 'hthree', flip: 1, use: 1, atkp: { rg: 1, atk: 6, dmg: 1 } })
];
C.LUCK = [
  TR('promotion', 'You Have Grown', 'You go up to level 2. If you are there, another hero does.', 0, 1, 1, { luck: 'hgrow' }), TR('rest', 'Five Quiet Minutes', 'Heal 1, and one used card or thing turns up again.', 0, 2, 2, { luck: 'hrest' }), TR('cheer', 'A Kind Word', 'One hero heals 1, or loses one condition.', 0, 3, 3, { luck: 'hcheer' }),
  TR('through', 'And One for You', 'A monster on your tile loses 1.', 0, 1, 1, { luck: 'hthrough' }), TR('lesson', 'So That Is How', 'Counts as 1 experience.', 0, 2, 1, { luck: 'lesson' }), TR('scare', 'Boo to You Too', 'A monster goes 1 tile, wherever you say.', 0, 1, 1, { luck: 'hscare' }), TR('respite', 'Nobody There', 'The next encounter, or the next monster, does not come.', 0, 1, 1, { luck: 'quiet' }),
  TR('camp', 'A Dry Spot', 'A camp fire on any tile. One hero there may put it out instead of an encounter.', 0, 1, 0, { luck: 'hcamp' }), TR('lift', 'Holy Soap', 'One curse is washed off.', 0, 1, 0, { luck: 'hlift' }), TR('strike', 'Now!', 'One hero strikes at once, with any card.', 0, 1, 0, { luck: 'hstrike' }), TR('tunnel', 'Two Rabbit Holes', 'Two holes on any two spaces. End your move on one, and you may stand next to the other.', 0, 1, 0, { luck: 'htunnel' }), TR('hope', 'It Passes', 'A curse, a trap or an environment goes away.', 0, 1, 0, { luck: 'hhope' })
];
C.ITEMS.concat(C.LUCK).forEach(function (i) { D.ITEM[i.id] = i; });
// ---- 32 tiles, three double ones (two halves each) and the way in. narrow: -4 armour for all there. calm: no encounters for who is there. vent = a red crack. gap = no floor, but a large one may lean over it
var hole = function (n, ex, a, mark, walls, nm, o) { return Object.assign({ id: 'h' + (n < 10 ? '0' : '') + n, box: 'c', exits: ex, arrow: a === 'b' ? 'black' : 'white', mark: mark, walls: walls, pillars: [], name: nm, dir: 'S', markKind: 'mushroom', theme: 'hollow' }, o); };
C.TILES = [
  hole(1, 'NS', 'w', [1,0], [[0,0],[3,0],[0,1],[1,1],[3,1],[0,2],[1,2],[3,2],[0,3],[3,3]], 'Wooden bridge over the water', { gap: [[1,2],[1,1]], room: 'hriver' }),
  hole(2, 'ESW', 'b', [2,2], [[0,0],[1,0],[2,0],[3,0],[0,3],[3,3]], 'Hot chimney', { vent: 1 }),
  hole(3, 'NS', 'w', [1,1], [[0,0],[3,0],[0,1],[2,1],[3,1],[0,2],[2,2],[3,2],[0,3],[3,3]], 'Squeeze through', { narrow: 1 }),
  hole(4, 'NS', 'w', [2,1], [[0,0],[3,0],[0,1],[1,1],[3,1],[0,2],[1,2],[3,2],[0,3],[3,3]], 'Breathe in', { narrow: 1 }),
  hole(5, 'S', 'w', [1,2], [[0,0],[1,0],[2,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3]], 'The dry cave', { calm: 1, room: 'hcave' }),
  hole(6, 'NS', 'w', [1,0], [[0,0],[3,0],[0,1],[1,1],[3,1],[0,2],[1,2],[3,2],[0,3],[3,3]], 'The bridge over nothing', { gap: [[1,2],[1,1]], room: 'hchasm' }),
  hole(7, 'ESW', 'w', [2,2], [[0,0],[1,0],[2,0],[3,0]], 'The sitting stone', { room: 'hstatue' }),
  hole(8, 'NSW', 'b', [0,3], [[0,0],[3,0],[3,1],[3,2],[3,3]], 'Mushroom hall'),
  hole(9, 'NESW', 'w', [0,2], [[0,3],[3,3]], 'The sign on the floor', { room: 'hglyph' }),
  hole(10, 'ESW', 'b', [0,3], [[0,0],[1,0],[2,0],[3,0]], 'Red crack', { vent: 1 }),
  hole(11, 'ES', 'w', [2,2], [[0,0],[1,0],[2,0],[3,0],[0,1],[0,2],[0,3]], 'Blind corner'),
  hole(12, 'NS', 'w', [1,1], [[0,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3]], 'Straight drift'),
  hole(13, 'ESW', 'w', [2,2], [[0,0],[1,0],[2,0],[3,0],[0,3],[3,3]], 'The crystal cave', { room: 'hcrystal' }),
  hole(14, 'NESW', 'b', [2,2], [[0,0],[3,0]], 'Four echoes'),
  hole(15, 'ES', 'b', [2,2], [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[0,2],[0,3]], 'Ash corner', { vent: 1 }),
  hole(16, 'NES', 'b', [2,1], [[0,0],[0,1],[0,2],[0,3]], 'Glowing wall', { vent: 1 }),
  hole(17, 'NSW', 'b', [1,2], [[3,0],[3,1],[3,2],[3,3]], 'Warm breath', { vent: 1 }),
  hole(18, 'SW', 'w', [2,2], [[0,0],[1,0],[2,0],[3,0],[3,1],[1,2],[3,2],[0,3],[3,3]], 'Tight elbow', { narrow: 1 }),
  hole(19, 'NES', 'b', [3,3], [[0,0],[3,0],[0,1],[0,2],[0,3]], 'Leaning wall'),
  hole(20, 'NES', 'b', [2,1], [[0,0],[0,1],[0,2],[0,3],[3,3]], 'Grey ledge'),
  hole(21, 'NESW', 'b', [2,1], [[0,0],[0,3]], 'Old lookout'),
  hole(22, 'ESW', 'w', [2,1], [[0,0],[1,0],[2,0],[3,0]], 'Wide floor'),
  hole(23, 'NESW', 'b', [1,1], [[3,0],[3,3]], 'Broken teeth'),
  hole(24, 'SW', 'w', [1,2], [[0,0],[1,0],[2,0],[3,0],[2,1],[3,1],[3,2],[3,3]], 'Short cut'),
  hole(25, 'NS', 'b', [2,0], [[0,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3]], 'Cinder shelf', { vent: 1 }),
  hole(26, 'SW', 'b', [0,2], [[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3]], 'Smoky lane', { vent: 1 }),
  hole(27, 'NESW', 'b', [1,2], [[0,0],[3,0],[0,3],[3,3]], 'Crossing of drips'),
  hole(28, 'ESW', 'w', [1,2], [[0,0],[1,0],[2,0],[3,0]], 'The standing stone', { room: 'hstatue' }),
  hole(29, 'NS', 'b', [1,0], [[0,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3]], 'Ember nook', { vent: 1 }),
  hole(30, 'NSW', 'b', [1,1], [[3,0],[3,1],[3,2],[0,3],[3,3]], 'Low ledge'),
  hole(31, 'ES', 'w', [1,2], [[0,0],[1,0],[2,0],[3,0],[0,1],[0,2],[2,2],[0,3],[3,3]], 'Sideways', { narrow: 1 }),
  hole(32, 'NESW', 'w', [1,0], [[0,0],[3,0],[0,3],[3,3]], 'The broken door', { room: 'hdoor' })
];
var half = function (id, ex, mark, walls, nm, o) { return Object.assign({ id: id, box: 'c', exits: ex, arrow: 'white', mark: mark, walls: walls, pillars: [], name: nm, dir: 'S', markKind: 'mushroom', theme: 'hollow', half: 1 }, o); };
C.HALVES = [
  half('hlair2', 'NESW', [2,2], [[0,3],[3,3]], "On the way to the Dim One's bed", { room: 'hlair2' }),
  half('hlair', 'ESW', [0,3], [[0,0],[1,0],[2,0],[3,0]], "The Dim One's bed", { stone: [[1,1],[2,1],[1,2],[2,2]], room: 'hlair' }),
  half('hhollow2', 'NS', [1,1], [[0,0],[2,0],[3,0],[0,1],[2,1],[3,1],[0,2],[2,2],[3,2],[0,3],[3,3]], "On the way to the hollow under the sky", { narrow: 1, room: 'hhollow2' }),
  half('hhollow', 'S', [1,3], [[0,0],[1,0],[2,0],[3,0],[0,1],[3,1],[0,2],[3,2],[0,3],[3,3]], "The hollow under the sky", { stairs: [[1,1],[2,1],[1,2],[2,2]], room: 'hhollow' }),
  half('hthrone2', 'NESW', [2,1], [[0,0],[3,0],[0,2],[3,2]], "On the way to the cold throne", { room: 'hthrone2' }),
  half('hthrone', 'ESW', [0,3], [[0,0],[1,0],[2,0],[3,0],[1,1],[2,1]], "The cold throne", { seat: [[1,1],[2,1]], around: [[0,1],[3,1],[0,2],[1,2],[2,2],[3,2]], room: 'hthrone' })
];
D.TILE['start-ha'] = half('start-ha', 'ESW', [1, 2], [[0, 0], [1, 0], [2, 0], [3, 0], [3, 3]], 'Way in', { room: 'start', arrow: '', toward: 'E' });
D.TILE['start-hb'] = half('start-hb', 'NEW', [3, 0], [[0, 0], [0, 3], [1, 3], [2, 3], [3, 3]], 'Way in', { room: 'start', arrow: '', toward: 'W', feat: [['stairs', 1, 2]], stairs: [[1, 2]] });
C.TILES.concat(C.HALVES).forEach(function (t) { D.TILE[t.id] = t; });
// ---- the nine adventures for one team, in the numbers of the book (5, 6, 9 and 11 are played against each other: not built). first100 = only the first hundred cards. large = the large tile behind the found one
C.ROADS = {
  longway: { pub: 1, max: 1, nm: 'The Long Way Up', where: 'The bridge over the water', goal: 'Find the water, and behind it the hollow. End your move under the sky.', rule: ['One lamp, one surge', 'One hero only. Behind the bridge lies the hollow, and two monsters wait in it.'], first100: 1, surge: -1, tile: 'h01', at: [9, 9], large: 'hhollow', win: 'leave', exits: ['hhollow'],
    before: ['The pale people under the Range do not like it when one of them asks questions.', 'Lisk has asked one too many.'], after: 'The sky is very large. Lisk sits down under it and sharpens a knife, just to hear something she knows.', lost: 'Below nobody asks questions any more.',
    says: { teller: 'grinder', in: ['hero', 'Up is where the water comes from.'], mid: ['hero', 'I smell rain. What is rain?'], place: ['hero', 'There! That is not a lamp, that is a star.'] } },
  throne: { pub: 2, min: 2, nm: 'The Cold Throne', where: 'Behind the broken door', goal: 'Find the broken door. Beat the Quiet Man and take the crown.', rule: ['He walks behind you', 'When the door is found, the Quiet Man comes in by the stairs. The crown lies on the throne: end a move next to it.'], first100: 1, tile: 'h32', at: [9, 12], large: 'hthrone', win: 'throne', foe: 'quietman',
    before: ['Grete\'s family brewed beer in these halls, until something moved in.', 'Her grandfather\'s crown is still down there. So is the good kettle.'], after: 'The crown is too big. Grete wears it all the same, and pours for everybody.', lost: 'Somebody very quiet hangs up his coat.',
    says: { teller: 'brewer', in: ['brewer', 'Third cellar on the left. It was all cellars.'], mid: ['hero', 'Did you hear that? No? That is the bad kind.'], place: ['hero', 'The door! What is left of it.'], foe: ['quietman', 'Do not turn round.'] } },
  dimone: { pub: 3, min: 2, nm: 'The Dim One', where: 'The bridge over nothing', goal: 'Find the bridge over nothing and beat the Dim One.', rule: ['Get close', 'Only a hero on its own tile can strike it. Two on its tile, and it breathes.'], first100: 1, tile: 'h06', at: [9, 12], large: 'hlair', win: 'beat', foe: 'gloom',
    before: ['Lamps go out in the brewery, one after the other, always at the same time.', 'Something down there eats the light.'], after: 'All the lamps go on again at once. It is quite embarrassing how the brewery looks.', lost: 'It is dark, and it is comfortable. For somebody else.',
    says: { teller: 'brewer', in: ['brewer', 'Bring your own light. It has eaten ours.'], mid: ['hero', 'My lamp is flickering.'], place: ['hero', 'A bridge. I cannot see what is under it.'], foe: ['hero', 'It is lying on something. It is lying on LAMPS.'] } },
  whosign: { pub: 4, min: 2, nm: 'Who Drew the Sign?', where: 'The sign on the floor', goal: 'Find the sign on the floor and beat whoever comes.', rule: ['One of five', 'When the sign is found, more tiles open round it. Who waits there is drawn by lot, and everybody brings a monster.'], first100: 1, tile: 'h09', at: [9, 12], win: 'beat', lot: ['quietman', 'broker', 'thinker', 'matron', 'maid'],
    before: ['Three brewers have not come back from the tunnels, and the grubbers have new boots.', 'On the walls there is a sign that nobody has drawn.'], after: 'The brewers are back, a little pale. Their boots too.', lost: 'There is a new sign, right behind you.',
    says: { teller: 'brewer', in: ['brewer', 'Eight legs, it had. I counted twice.'], mid: ['hero', 'Chalk. Still wet.'], place: ['hero', 'It glows. Signs should not glow.'] } },
  fourrifts: { pub: 7, min: 2, nm: 'Four Cracks in the Wall', where: 'The tunnels round the way in', goal: 'Close the four cracks. Beat Grandmother Pale and all that is left.', rule: ['It pours out of the walls', 'Before every new turn of the dark a die says which crack sends a monster. Stand at a crack and close it a little instead of a walk. After the second one, she comes herself.'], built: 1, win: 'cracks', foe: 'matron', nostack: 1,
    before: ['The pale people have found the brewery. All of them.', 'They come through four cracks, and cracks can be closed.'], after: 'Behind the walls somebody old says a word that Lisk does not translate.', lost: 'They were many, and they had an appointment.',
    says: { teller: 'grinder', in: ['grinder', 'Close two and she will come. She hates it when doors shut.'], mid: ['hero', 'The next one is there! No, there!'], foe: ['matron', 'Lisk, child. You have not eaten.'], half: ['hero', 'Two to go!'] } },
  crystal: { pub: 8, min: 2, max: 4, not: 'smith', nm: 'Bodo in the Crystal', where: 'The crystal cave', goal: 'Find the crystal cave. Break the crystal and beat Old Furnace.', rule: ['He is still in there', 'The crystal has armour 11 and 3 hit points. When it breaks, Bodo fights along. Monsters and encounters take him for one of you.'], tile: 'h13', at: [9, 12], large: 'hlair', win: 'crystal', foe: 'furnace',
    before: ['Bodo went down to look for iron and did not come back. That was two winters ago.', 'Now somebody has seen his beard. In a stone.'], after: 'Bodo asks what day it is, and whether anybody has fed the fire at home.', lost: 'The stone has room for more.',
    says: { teller: 'brewer', in: ['brewer', 'He owes me for eleven barrels. Bring him back.'], mid: ['hero', 'It is getting warm. In a cave full of ice.'], place: ['hero', 'Something is burning in front of the ice, and it is looking at us.'], foe: ['furnace', 'MINE.'] } },
  walls: { pub: 10, min: 2, nm: 'The Walls Are Walking', where: 'The broken door', goal: 'Find the broken door. Everybody must get out over the hollow.', rule: ['One way less', 'Instead of every encounter a wall closes an open edge, and you say which. 5 experience hold it back. No open edge left before the hollow lies there: lost.'], surge: -1, tile: 'h32', at: [9, 12], large: 'hhollow', win: 'leave', exits: ['hhollow'], closing: 1, handon: 1,
    before: ['Yesterday this tunnel was longer.', 'The mountain is closing its mouth, and you are in it.'], after: 'Behind you the rock goes shut, with a small wet sound.', lost: 'In a thousand years somebody will find you and write a book about it.',
    says: { teller: 'founder', in: ['founder', 'Stone moves, if you give it time. This one is in a hurry.'], mid: ['hero', 'That was a door a moment ago.'], place: ['hero', 'Air! From up there! Run!'] } },
  howdeep: { pub: 12, min: 2, nm: 'How Deep?', where: 'All the way down', goal: 'Lay {n} tiles or more before the last surge is gone and a hero falls.', rule: ['It ends when it ends', 'Nobody gets to the bottom. When a hero falls and no surge is left, the tiles are counted: 15 or more, and you have won. The best number stays on the map.'], surge: -1, win: 'deep', n: 15,
    before: ['Nobody knows how deep the Range is. There is a bet on it in the brewery.', 'Valentin holds the money.'], after: 'Deep enough. Valentin pays, and looks as if it hurt.', lost: 'Not deep enough. Valentin keeps the money.',
    says: { teller: 'pedlar', in: ['pedlar', 'I have a little list here. Nobody has got past fourteen.'], mid: ['hero', 'I think I can hear the middle.'], half: ['hero', 'Eight. My feet say eighty.'] } },
  twobowls: { pub: 13, min: 2, nm: 'Two Bowls of Water', where: 'The throne of the deep', goal: 'Beat two Well Spirits, set their bowls on the throne, and beat Old Furnace.', rule: ['Water on fire', 'When the broken door is found, a Well Spirit rises at each of the two stone figures. Who beats one has its bowl. End a move next to the throne to set it down. Both there: Old Furnace loses 5.'], tile: 'h32', at: [9, 12], large: 'hthrone', statues: ['h07', 'h28'], win: 'bowls', foe: 'furnace',
    before: ['The floor of the brewery is warm. In winter that was nice.', 'Now it is spring, and the beer boils.'], after: 'It hisses for an hour. Then the floor is cold again, and Grete is content.', lost: 'The Range has a new chimney. It is where the brewery was.',
    says: { teller: 'brewer', in: ['brewer', 'It hates water. Who does not, if there is beer.'], mid: ['hero', 'That stone figure blinked.'], place: ['hero', 'It sits on the throne. It IS the throne, nearly.'], foe: ['furnace', 'THIRSTY?'], half: ['hero', 'One bowl! Do not spill it!'] } }
};
C.OFF = [[5, 'The Fifth One', 'one of five heroes is secretly the villain'], [6, 'Two Teams, One Way Out', 'two teams'], [9, 'Who Brings More Home?', 'every hero alone'], [11, 'The First at the Door', 'two teams']];   // printed, played against each other
C.STOPS = Object.keys(C.ROADS).sort(function (a, b) { return C.ROADS[a].pub - C.ROADS[b].pub; });
C.STOPS.forEach(function (q) { var A = C.ROADS[q]; A.box = 'c'; A.no = A.pub; D.ADV[q] = A; });
C.QUEST = {   // what the rules of this box ask: a name and a line for the card that asks
  hcgo: ['Which Way?', 'It goes one tile. You say where to.'], hpush: ['Pushed Around', 'The hero is moved. You say where to.'], hwall: ['The Wall Comes', 'Choose the open edge that is closed for good.'], hhold: ['Hold It Back?', 'A wall wants to close an open edge.'], hcrack: ['She Comes', 'Two cracks are equally wide. At which one does she step out?'], hfalls: ['Whose Tile?', 'Choose a hero.'], hglance: ['One Quick Look', 'After the new tile: up to 2 spaces.'], hbutt: ['Hard Head', 'Lose 1: a monster next to you loses 1.'], htwo: ['Nobody Notices Him', 'Two monsters are drawn. You keep one.'], hturn: ['Step Aside', 'It may stand on any tile with an open edge.'], hknock: ['Off Balance', 'It stumbles 1 space.'], hcrown: ['Set It Down', 'The bowl stands on the throne.'], hlot: ['A New Tile', 'Where is it laid?'], hhole: ['Rabbit Hole', 'You may come out next to the other hole.'], hwhom: ['Two Blades', 'Whom does he strike?'], hstart: ['The Way In', 'Where do you stand?']
};
for (k in C.QUEST) D.E[k] = { id: k, k: 'offer', nm: C.QUEST[k][0], txt: C.QUEST[k][1], box: 'c' };
D.E.hcampfire = { id: 'hcampfire', k: 'thing', nm: 'A Dry Spot', txt: 'A hero who would draw an encounter here may put the fire out instead.', box: 'c' };
D.E.hbowl = { id: 'hbowl', k: 'thing', nm: 'A Bowl of Deep Water', txt: 'Set it on the throne.', box: 'c' };
D.E.hcrownt = { id: 'hcrownt', k: 'thing', nm: 'The Crown of the Brewers', txt: 'End a move next to the throne: it is yours.', box: 'c' };
D.E.hwallp = { id: 'hwallp', k: 'thing', nm: 'Closed for Good', txt: 'No tile can be laid here any more.', box: 'c' };
D.E.hriftp = { id: 'hriftp', k: 'thing', nm: 'A Crack in the Wall', txt: 'Monsters come out of it. End a walk at this edge: instead of a walk you close it by 1. The number says how often.', box: 'c' };
D.E.hholep = { id: 'hholep', k: 'thing', nm: 'A Rabbit Hole', txt: 'End your move on it, and you may stand next to the other one.', box: 'c' };
D.E.hglowp = { id: 'hglowp', k: 'thing', nm: 'Purple Glow', txt: '4 less armour until it is beaten. At most four such marks lie on the table.', box: 'c' };
D.C = C; if (typeof module !== 'undefined' && typeof require !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
