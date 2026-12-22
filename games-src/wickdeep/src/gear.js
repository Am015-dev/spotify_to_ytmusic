// Wickdeep things to wear and carry: the 36 published items (52 cards with the copies) by function, slot, price and use. Names and words are ours.
// use: spent (back after a long rest), lost (once per adventure), always (works by itself).
// k: what it does. run = an action text the hero performs (engine.js runItem); the rest rides on the attack, the move or the hit it is used on.
// on: which attack it fits: r ranged, m melee; s = only an attack on a single foe. one: only the first foe of the attack. n = copies in the box.
(function (g) {
  'use strict';
  var D = g.WDD;
  function it(id, n, slot, cost, cnt, use, k, v, text, o) { return Object.assign({ id: id, n: n, slot: slot, cost: cost, cnt: cnt, use: use, k: k, v: v, text: text }, o); }
  D.ITEM = [
    it('i01', 'Polished Lens', 'head', 30, 2, 'spent', 'adv', 1, 'Your whole attack draws two, best counts'),
    it('i02', 'Bell-Iron Cap', 'head', 20, 2, 'always', 'cap', 1, 'A x2 card drawn against you counts as +0'),
    it('i03', 'Deepmail', 'body', 30, 2, 'spent', 'run', 's1', 'Shield 1 this round'),
    it('i04', 'Waxed Coat', 'body', 25, 2, 'spent', 'duck', 1, 'When attacked: they draw two, worse counts, and you have Shield 1'),
    it('i05', 'Wading Boots', 'legs', 15, 2, 'spent', 'mov', 1, '+1 on one move'),
    it('i06', 'Frog Boots', 'legs', 15, 2, 'spent', 'jmp', 1, 'Your whole move is a jump'),
    it('i07', 'Small Buckler', 'hand', 20, 2, 'spent', 'rsh', 1, 'When hurt by an attack: Shield 1 against it'),
    it('i08', 'Stun Bell', 'hand', 30, 2, 'lost', 'cnd', 'stn', 'A ranged attack also stuns one foe', { on: 'r', one: 1 }),
    it('i09', 'Rusty Shiv', 'hand', 20, 2, 'spent', 'cnd', 'poi', 'A melee attack also poisons one foe', { on: 'm', one: 1 }),
    it('i10', 'Boat Hook', 'hand', 20, 2, 'spent', 'rch', 2, 'A melee attack on one foe reaches 2 hexes', { on: 'ms' }),
    it('i11', 'Hot Broth', 'small', 10, 2, 'lost', 'run', 'h3 self', 'Heal yourself 3'),
    it('i12', 'Smelling Salts', 'small', 10, 2, 'lost', 'run', 'rec:1', 'Take one played card back into your hand'),
    it('i13', 'Lamp Spirit', 'small', 10, 2, 'lost', 'atk', 1, '+1 on your whole attack'),
    it('i14', 'Jar of Weather', 'small', 10, 2, 'lost', 'run', 'I:any', 'Call any one element'),
    it('i15', 'Saint’s Medal', 'head', 20, 1, 'spent', 'run', 'h1 self', 'Heal yourself 1'),
    it('i16', 'Weather Cloak', 'body', 40, 1, 'spent', 'evo', 1, 'Use up any element: +1 on your whole attack'),
    it('i17', 'Old Slippers', 'legs', 30, 1, 'always', 'slp', 3, 'Your plain Move 2 is a Move 3'),
    it('i18', 'Cellar Axe', 'hand', 25, 1, 'lost', 'swp', 'pair', 'A melee attack on one foe hits two hexes side by side', { on: 'ms' }),
    it('i19', 'Tallow Doll', 'hand', 40, 1, 'spent', 'cnd', 'crs', 'A ranged attack also curses one foe', { on: 'r', one: 1 }),
    it('i20', 'Pepper Pot', 'small', 20, 2, 'lost', 'cnd', 'stn', 'An attack also stuns one foe', { one: 1 }),
    it('i21', 'Lantern Hood', 'head', 20, 1, 'spent', 'rng', 1, '+1 range on your whole ranged attack', { on: 'r' }),
    it('i22', 'Thornleather', 'body', 45, 1, 'spent', 'rsh', 2, 'When hurt by an attack: Shield 2 against it, and it hurts them for 2', { back: 2 }),
    it('i23', 'Spring Greaves', 'legs', 30, 1, 'spent', 'mov', 2, '+2 on one move'),
    it('i24', 'Bottle of Trouble', 'hand', 40, 1, 'lost', 'swp', 'tri', 'A ranged attack on one foe hits three hexes', { on: 'rs' }),
    it('i25', 'Rope and Hook', 'hand', 30, 1, 'spent', 'pll', 2, 'A ranged attack also pulls one foe 2', { on: 'r', one: 1 }),
    it('i26', 'Acorn on a String', 'small', 30, 2, 'lost', 'run', 'd0 bls friend me r5', 'Bless yourself or a friend within 5'),
    it('i27', 'Wrong-Way Compass', 'small', 25, 1, 'lost', 'run', 'fmove:2 r3', 'Walk a foe within 3 up to 2 hexes'),
    it('i28', 'Moth-Eaten Blanket', 'body', 10, 1, 'always', 'dul', 99, 'Foes choose their target as if your number were 99'),
    it('i29', 'Cellar Door', 'hand', 40, 1, 'spent', 'rsh', 2, 'When hurt by an attack: Shield 2 against it'),
    it('i30', 'Second Hand', 'small', 40, 1, 'lost', 'hst', 1, 'End of your turn: play one more card from your hand, its bottom half'),
    it('i31', 'Iron Thumb', 'small', 40, 1, 'lost', 'run', 'self:str', 'Get Strong'),
    it('i32', 'Kind Locket', 'small', 40, 1, 'lost', 'run', 'h3 r5', 'Heal 3, you or a friend within 5'),
    it('i33', 'Lucky Horseshoe', 'small', 30, 1, 'lost', 'rsh', 4, 'When hurt by an attack: Shield 4 against it'),
    it('i34', 'Barbed Hook', 'hand', 40, 1, 'lost', 'cnd', 'wnd', 'Your whole attack also wounds'),
    it('i35', 'Foreman’s Coat', 'body', 40, 1, 'spent', 'run', 'give:2 r1', 'A friend next to you attacks for 2'),
    it('i36', 'Firecracker Heels', 'legs', 30, 1, 'spent', 'hop', 1, '+1 on one move, and it is a jump')
  ];
  D.ITEM_BY = {}; D.ITEM.forEach(function (x) { D.ITEM_BY[x.id] = x; });
  // the shop: 13 things after the second adventure, more after the 9th and the 15th (published); the rest is found or earned
  function ids(a, b) { return D.ITEM.slice(a - 1, b).map(function (x) { return x.id; }); }
  D.POTIONS = ids(11, 14);
  D.SHOP_START = ids(1, 13); D.SHOP_AT = { 9: ids(15, 20), 15: ids(21, 26) };
  var found = ['i14'].concat(ids(27, 36)), n = 0;
  // our maps name things of the old list in their chests and rewards: each gets one of the published finds, in order
  D.SCEN_LIST.forEach(function (s) {
    (s.treasure || []).forEach(function (t) { if (t.item) t.item = found[n++ % found.length]; });
    if (s.reward) { delete s.reward.items; if (D.SHOP_AT[s.id]) s.reward.items = D.SHOP_AT[s.id].slice(); }
  });
})(typeof window !== 'undefined' ? window : globalThis);
