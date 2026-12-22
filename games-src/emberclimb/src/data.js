// Emberclimb data: heroes and shared tables. Cards: cards.js, relics / potions / blessings: items.js, events: events.js, foes and decks: foes.js.
// Every number is the number of the table game (SCALE 1). pub flags in the data say what is published and what is ours; the count is in rules-notes.md.
(function () {
  var SCALE = 1, CAPS = { str: 8, blk: 20, en: 6, shiv: 5, poison: 30, deb: 3, mir: 5, orb: { L: 6, F: 6, D: 3 } };
  var rep = function (id, n) { var a = []; while (n--) a.push(id); return a; };
  var H = {
    w: { k: 'w', name: 'Garrick Cinderplate', role: 'Ember Warrior', hp: 10, mech: 'Strength: +1 damage on every hit. Heals 1 after each fight.', art: 'broad-shouldered armoured warrior with a glowing ember-forged greatsword', relic: 'ember-brand', start: rep('w-strike', 5).concat(rep('w-defend', 4), 'w-hammer'), col: '#c8472b' },
    s: { k: 's', name: 'Sable Quillfinger', role: 'Venom Rogue', hp: 9, mech: 'Poison never wears off. Shivs are free 1-damage attacks.', art: 'hooded lithe rogue with throwing knives and a vial of green venom', relic: 'whetstone-ring', start: rep('s-strike', 5).concat(rep('s-defend', 5), 's-pinprick', 's-slip-away'), col: '#3f9b5a' },
    a: { k: 'a', name: 'Cog-9', role: 'Orb Automaton', hp: 9, mech: 'Orbs work every turn. Evoke one for a big effect.', art: 'friendly brass clockwork automaton with three glowing orbs orbiting its chest', relic: 'spark-core', start: rep('a-strike', 4).concat(rep('a-defend', 4), 'a-zap', 'a-dualcast'), col: '#3d8fd0' },
    m: { k: 'm', name: 'Ione Stillwater', role: 'Stance Monk', hp: 9, mech: 'Wrath: +1 damage per hit. Leaving Calm: 2 energy.', art: 'serene barefoot monk in saffron robes with prayer beads, calm and wrathful aura halves', relic: 'prayer-beads', start: rep('m-strike', 4).concat(rep('m-defend', 4), 'm-eruption', 'm-vigilance'), col: '#c9a227' }
  };
  var NODES = { m: 'Monster', e: 'Elite', r: 'Rest', s: 'Shop', v: 'Event', t: 'Treasure', b: 'Boss' };
  // the act boards: rows from the bottom up, each room = type + column (0 to 3). D / L = a dark / light space that gets a shuffled token.
  var MAPS = {
    1: ['m1.5', 'v0.7 v1.5 v2.4', 'v0.3 m1.4 m2.6', 'm0.1 L1.1 v2 v2.9', 'D0.2 m1.2 L2.6', 'L0.4 L1.6 D2.7', 't0.2 t1.4 t2.7', 'm0.3 v1.1 D1.9 m2.8', 'D0.5 L1.7 D2.8', 'L0.2 m1.2 v2.2', 'D0.3 s1.1 D2 v2.9', 'r0.2 r1.1 r2 r2.9'],
    2: ['m1.5', 'm0.6 v1.5 m2.5', 'v0.2 D1.2 v2.7', 'L0.4 m1.5 m2.7', 'D0.1 v1.1 L2.1 D3', 'm0.5 D1.6 L2.7', 't0.3 t1.5 t2.7', 'v0.2 m1.1 m2 D2.9', 'L0.6 D1.7 v2.7', 'D0.3 L1.4 m2.6', 'm0.2 v1.1 s2 D2.9', 'r0.2 r1.1 r2 r2.9'],
    3: ['m1.5', 'v0.7 m1.6 m2.5', 'D0.2 v1.4 L2.7', 'm0.4 D1.5 v2.6', 'v0.1 m1.1 D2 L2.9', 'D0.4 L1.6 m2.7', 't0.2 t1.5 t2.8', 'm0.3 D1.2 v2.1 D3', 'L0.5 m1.6 L2.7', 'D0.2 v1.3 D2.6', 's0.3 D1.1 m2 v2.9', 'r0.2 r1.1 r2 r2.9']
  }, TOKENS = { D: ['e', 'e', 'm', 'm', 'e', 'v'], L: ['r', 's', 'v', 'm', 'r'] };
  var C = EC.CARDSET, I = EC.ITEMS, F = EC.FOES;
  EC.D = { SCALE: SCALE, CAPS: CAPS, CARDS: C.CARDS, ORDER: C.ORDER, H: H, ENEMIES: F.ENEMIES, ENC: F.ENC, IMPS: F.IMPS, RELICS: I.RELICS, POTIONS: I.POTIONS, BLESS: I.BLESS, EVENTS: EC.EVENTSET, NODES: NODES, MAPS: MAPS, TOKENS: TOKENS,
    GENTLE: { hp: 2, pots: 3, pot: 'healing-draught', rest: 6 } };   // Easy, a named choice: double HP, 3 Healing Draughts, Rest heals 6. Foes stay the same.
})();
