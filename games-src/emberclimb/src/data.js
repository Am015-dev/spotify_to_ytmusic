// Emberclimb data: heroes and shared tables. Cards: cards.js, relics / potions / blessings: items.js, events: events.js, foes and decks: foes.js.
// Every number is the number of the table game (SCALE 1). pub flags in the data say what is published and what is ours; the count is in rules-notes.md.
(function () {
  var SCALE = 1, CAPS = { str: 8, blk: 20, en: 6, shiv: 5, poison: 30, deb: 3, mir: 5, status: 36, daze: 10, orb: { L: 6, F: 6, D: 3 } };
  var rep = function (id, n) { var a = []; while (n--) a.push(id); return a; };
  var H = {
    w: { k: 'w', name: 'Garrick Cinderplate', role: 'Ember Warrior', hp: 10, mech: 'Strength: +1 damage on every hit. Heals 1 after each fight.', art: 'broad-shouldered armoured warrior with a glowing ember-forged greatsword', relic: 'ember-brand', start: rep('w-strike', 5).concat(rep('w-defend', 4), 'w-hammer'), col: '#c8472b' },
    s: { k: 's', name: 'Sable Quillfinger', role: 'Venom Rogue', hp: 9, mech: 'Poison never wears off. Shivs are free 1-damage attacks.', art: 'hooded lithe rogue with throwing knives and a vial of green venom', relic: 'whetstone-ring', start: rep('s-strike', 5).concat(rep('s-defend', 5), 's-pinprick', 's-slip-away'), col: '#3f9b5a' },
    a: { k: 'a', name: 'Cog-9', role: 'Orb Automaton', hp: 9, mech: 'Orbs work every turn. Evoke one for a big effect.', art: 'friendly brass clockwork automaton with three glowing orbs orbiting its chest', relic: 'spark-core', start: rep('a-strike', 4).concat(rep('a-defend', 4), 'a-zap', 'a-dualcast'), col: '#3d8fd0' },
    m: { k: 'm', name: 'Ione Stillwater', role: 'Stance Monk', hp: 9, mech: 'Wrath: +1 damage per hit. Leaving Calm: 2 energy.', art: 'serene barefoot monk in saffron robes with prayer beads, calm and wrathful aura halves', relic: 'prayer-beads', start: rep('m-strike', 4).concat(rep('m-defend', 4), 'm-eruption', 'm-vigilance'), col: '#c9a227' }
  };
  var NODES = { m: 'Monster', e: 'Elite', r: 'Rest', s: 'Shop', v: 'Event', t: 'Treasure', b: 'Boss' };
  // the act boards as printed, rows from the bottom up: type + the rooms of the next row it leads to. D / L = a dark / light space that gets a shuffled token.
  // Act 1 has two boards, one is drawn. The links are the board's; COLS only spreads the rooms of a row over the width (0 to 3).
  var MAPS = {
    1: [['m012', 'v0 v1 v2', 'm01 m12 v3', 's0 L1 v2 m3', 'D0 m01 L12 L23', 'v0 D01 m12 D23', 't01 t1 t2 t2', 'm01 D12 D23', 'L0 v1 L23 L3', 'm0 L12 v2 D3', 'v0 D1 D2 v3', 'r r r r'],
      ['m012', 'v0 v1 v2', 'v0 m12 m23', 'm01 L12 v2 v3', 'D0 m01 D1 L2', 'L01 L12 D2', 't0 t12 t23', 'm0 v01 D1 m2', 'D01 L12 D3', 'L0 m1 v2 L23', 'D0 s1 D2 v3', 'r r r r']],
    2: [['m012', 'm0 v1 v2', 's01 L12 m23', 'D0 D01 m12 L23', 'L01 L1 D2 D23', 'D0 D12 L23 L3', 'v0 L01 v23 v3', 'D0 m1 v2 e3', 'r r r r']],
    3: [['m012', 'v0 v12 m3', 'L0 L01 D2 v3', 'D01 v01 L2 L23', 'm01 L12 D23 D34', 'L0 D1 m12 L23 v3', 'D0 s1 D2 D3', 'r r r r']]
  }, COLS = { 1: [1.5], 3: [0.5, 1.5, 2.5], 4: [0.2, 1.1, 2, 2.9], 5: [0, 0.75, 1.5, 2.25, 3] }, TOKENS = { D: ['m', 'm', 'm', 'e', 'e', 'e', 'v', 'v'], L: ['r', 'r', 'r', 's', 's', 't', 't'] };
  var C = EC.CARDSET, I = EC.ITEMS, F = EC.FOES;
  EC.D = { SCALE: SCALE, CAPS: CAPS, CARDS: C.CARDS, ORDER: C.ORDER, H: H, ENEMIES: F.ENEMIES, ENC: F.ENC, IMPS: F.IMPS, RELICS: I.RELICS, POTIONS: I.POTIONS, BLESS: I.BLESS, EVENTS: EC.EVENTSET, EVDECK: EC.EVENTDECK, NODES: NODES, MAPS: MAPS, COLS: COLS, TOKENS: TOKENS,
    GENTLE: { hp: 2, pots: 3, pot: 'healing-draught', rest: 6, foe: [90, 75, 65, 65] } };   // Easy, a named choice: double HP, 3 Healing Draughts, Rest heals 6, foes have 90 / 75 / 65 % of their HP in act 1 / 2 / 3.
})();
