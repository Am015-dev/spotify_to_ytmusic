// Wickdeep content pack: every monster type gets its OWN 8-card ability deck (as in the source game), 4 new monster types
// (healer, summoner, burrower, piercer) and a variety pass so each scenario fields 3+ monster types. Loads after data.js + scen.js.
// Card DSL as in engine.js: m+1 move, a-1 attack (relative to the monster's stats), r+1 range, t2 targets, P2 pierce, push/pull,
// s1 shield, R1 retaliate, h2 heal self (h2 r3 = heal the most hurt ally within 3), I:fire infuse, C:fire:+2 consume, sum:rat summon,
// self:inv become hidden. sh: reshuffle the deck at the end of the round (exactly 2 per deck).
(function (g) {
  'use strict';
  var D = g.WDD;

  // ---------- 4 new monster types (stats per scenario level like the others) ----------
  var NEW = {
    nun:    { n: 'Wick Nun', tile: 'dk:cloak', tint: 'rgba(250,240,200,.35)', h0: 4, hs: 0.9, mv: 2, a0: 1, as: 0.35, rng: 2, heal: 1, tip: 'Healer: mends the most hurt monster near her. Kill her first.' },
    mother: { n: 'Rat Mother', tile: 'dk:horde', tint: 'rgba(120,60,30,.35)', h0: 6, hs: 1.2, mv: 1, a0: 2, as: 0.4, sumr: 1, tip: 'Summoner: calls new Mire Rats every few turns.' },
    mole:   { n: 'Grave Mole', tile: 'dk:gnawers', tint: 'rgba(90,70,40,.4)', h0: 5, hs: 1, mv: 3, a0: 2, as: 0.45, bur: 1, tip: 'Burrower: tunnels under rocks and traps, pops up next to you.' },
    lancer: { n: 'Bell Lancer', tile: 'dk:amazon', tint: 'rgba(200,170,90,.3)', h0: 5, hs: 1.1, mv: 2, a0: 3, as: 0.45, pierce: 2, shd: 1, tip: 'Pierce 2: its spear goes through shields. Shield 1.' }
  };
  Object.keys(NEW).forEach(function (k) { D.MON[k] = NEW[k]; });

  // monStats: add pierce, burrow (moves like a flyer: ignores rocks and traps) and the trait tags the Monsters window shows
  var base = D.monStats;
  D.monStats = function (type, L, elite) {
    var s = base(type, L, elite), m = D.MON[type];
    if (m.pierce) s.pierce = m.pierce + (elite ? 1 : 0);
    if (m.bur) s.fly = 1;
    return s;
  };
  D.monTraits = function (type) {
    var m = D.MON[type], t = [];
    if (m.fly) t.push('Flying'); if (m.bur) t.push('Burrower'); if (m.rng) t.push('Ranged ' + m.rng); if (m.shd) t.push('Shield ' + m.shd);
    if (m.ret) t.push('Retaliate ' + m.ret); if (m.poi) t.push('Poisons'); if (m.mud) t.push('Muddles'); if (m.pierce) t.push('Pierce ' + m.pierce);
    if (m.heal) t.push('Healer'); if (m.sumr) t.push('Summoner');
    return t;
  };

  // ---------- one 8-card deck per type ----------
  function c(i, a, sh) { var o = { i: i, a: a }; if (sh) o.sh = 1; return o; }
  var DECK = {
    rat:     [c(8, 'm+1, a-1'), c(12, 'm+0, a+0'), c(19, 'm+2, a-1', 1), c(26, 'm+1, a+0'), c(33, 'm+0, a+0 poi'), c(41, 'm+1, a+1'), c(52, 'm-1, a+1 t2', 1), c(66, 'm+1, a+0, I:earth')],
    bat:     [c(5, 'm+2, a-1 mud'), c(11, 'm+1, a+0'), c(17, 'm+3, a-1', 1), c(23, 'm+1, a-1 t2'), c(30, 'm+2, a+0, I:air'), c(38, 'm+0, a+1 C:air:+1'), c(46, 'm+1, a+0 pull1', 1), c(59, 'm+2, a+0')],
    spider:  [c(9, 'm+1, a-1 poi'), c(18, 'm+0, a+0 imm'), c(25, 'm+1, a+0 poi', 1), c(31, 'm+2, a-1'), c(40, 'm-1, a+1 poi'), c(48, 'm+0, a+0 t2 C:dark:imm'), c(57, 'm+1, a+1', 1), c(70, 'm+0, a+0, I:dark')],
    ooze:    [c(36, 'm+0, a+0 poi'), c(48, 'm+1, a-1'), c(57, 'h2, m+0, a-1'), c(59, 'a+1', 1), c(66, 'm-1, a+1 imm'), c(75, 'm+0, a+0, I:ice'), c(82, 'm+1, a+0 C:ice:+2'), c(94, 's2, a+0', 1)],
    hush:    [c(14, 'm+0, a+0 mud'), c(22, 'self:inv, m+1, a-1'), c(31, 'm+0, a+0 t2 mud', 1), c(43, 'm+1, a-1 C:dark:+2'), c(50, 'm-1, a+1 r+1'), c(61, 'a+0 dis, I:dark'), c(72, 'm+1, a+0 crs', 1), c(85, 'm+0, a+1 stn')],
    monk:    [c(15, 'm+0, a+0 r-1 push1'), c(24, 'm-1, a+1'), c(35, 'h2, m+0, a-1'), c(44, 'm+0, a+0 C:ice:+2', 1), c(53, 'm+1, a-1 t2'), c(62, 'a+1, I:ice'), c(74, 'm+0, a+0 imm', 1), c(86, 'm-1, a+2')],
    wight:   [c(11, 's1, a+0', 1), c(29, 'm+0, a+0'), c(34, 'm+1, a-1, I:fire'), c(47, 'm-1, a+1 C:fire:+2'), c(60, 'm+0, a+0 wnd'), c(68, 'm+1, a+0', 1), c(76, 'm-1, a+1 t2'), c(88, 'a+2 push1')],
    ogre:    [c(37, 'm+0, a+0 push1'), c(50, 'm+1, a-1'), c(58, 'a+2 stn', 1), c(64, 'm-1, a+1 push2'), c(71, 's1, m+0, a+0'), c(78, 'm+0, a+1 t2 C:earth:+2', 1), c(84, 'a+1 all, I:earth'), c(92, 'm+1, a+0')],
    crab:    [c(9, 's1, a+0', 1), c(20, 'R2, m+0, a+0'), c(31, 'm+1, a-1 pull1'), c(42, 's2, m-1, a+0'), c(55, 'm+0, a+1, I:ice'), c(64, 'm+0, a+0 imm', 1), c(73, 'R1, m+1, a+0'), c(85, 'a+1 push1')],
    hound:   [c(4, 'm+2, a-1'), c(13, 'm+1, a+0 wnd'), c(21, 'm+3, a-1', 1), c(29, 'm+1, a+0'), c(39, 'm+2, a+0 C:air:+1'), c(51, 'm+0, a+1'), c(62, 'm+1, a+1', 1), c(77, 'm+0, a+1 push1')],
    mimic:   [c(18, 'R2, a+0'), c(29, 'a+1 wnd'), c(41, 'm+1, a+0', 1), c(52, 's1, a+0 imm'), c(63, 'a+2'), c(70, 'h2, a+0'), c(81, 'm+0, a+1 t2', 1), c(93, 'a+1 pull1')],
    ghoul:   [c(12, 'R2, m+0, a+0'), c(27, 'm+1, a-1 wnd'), c(36, 'm+0, a+0 pull1', 1), c(45, 'm-1, a+1'), c(54, 'm+1, a+0 C:dark:+2'), c(66, 'h2, m+0, a+0'), c(75, 'a+1 t2', 1), c(88, 'm+0, a+1 imm, I:dark')],
    bandit:  [c(6, 'm+1, a-1 mud'), c(16, 'self:inv, m+2'), c(24, 'm+0, a+1', 1), c(32, 'm+1, a+0 wnd'), c(40, 'm+2, a-1 mud'), c(49, 'm+0, a+1 P1'), c(58, 'm-1, a+2', 1), c(71, 'm+1, a+0 t2')],
    archer:  [c(16, 'm+1, a-1'), c(31, 'm+0, a+0'), c(32, 'm+0, a+1 r-1'), c(44, 'm-1, a+1 P1'), c(56, 'm+0, a-1 t2', 1), c(68, 'm+1, a+0, I:air'), c(79, 'a+1 r+1 C:air:+2', 1), c(88, 'm+0, a+0 imm')],
    acolyte: [c(10, 'm+0, a+0, I:fire'), c(23, 'm-1, a+1'), c(33, 'm+0, a+0 C:fire:+2 wnd'), c(45, 'h2, m+1, a-1', 1), c(54, 'm+0, a-1 t2'), c(65, 'a+1 r+1, I:fire'), c(74, 'm+0, a+0 C:fire:stn', 1), c(87, 'm-1, a+2')],
    thrall:  [c(9, 's1, a+0', 1), c(21, 'm+0, a+0'), c(34, 'm+1, a-1, I:ice'), c(46, 's2, m-1, a+0'), c(57, 'm+0, a+1 C:ice:imm'), c(66, 'R1, m+0, a+0', 1), c(78, 'm+1, a+0 push1'), c(89, 'a+1 t2')],
    nun:     [c(19, 'h2 r3, m+0, a-1'), c(28, 'h3 r3'), c(37, 'm+1, a+0, I:light', 1), c(46, 'h2 r3, s1'), c(55, 'm+0, a+0 C:light:+2'), c(64, 'h1 r3, m+0, a+0 crs'), c(73, 'h3 r3, m-1', 1), c(82, 'm+0, a+1')],
    mother:  [c(25, 'sum:rat'), c(39, 'm+0, a+0'), c(47, 'sum:rat, h2', 1), c(56, 'm+1, a+0 poi'), c(63, 'a+1 t2'), c(72, 'sum:rat, s1'), c(80, 'm+0, a+1, I:earth', 1), c(91, 'R1, a+0')],
    mole:    [c(7, 'm+2, a-1'), c(15, 'm+1, a+0 imm'), c(26, 'm+3, a-1', 1), c(35, 'm+1, a+0 C:earth:+2'), c(44, 'm+0, a+1, I:earth'), c(53, 'm+2, a+0 push1'), c(64, 's1, m+1, a+0', 1), c(77, 'm-1, a+2')],
    lancer:  [c(17, 'm+0, a+0'), c(27, 'm+1, a-1 t2'), c(38, 's1, a+0', 1), c(47, 'm+0, a+1 push1'), c(54, 'm+1, a+0 C:light:+2'), c(65, 'm-1, a+1, I:light'), c(76, 'a+2', 1), c(86, 'm+0, a+0 stn')]
  };
  Object.keys(DECK).forEach(function (t) { D.MDECK[t] = DECK[t]; D.MON[t].deck = t; });

  // ---------- 12 more items with their own effects (pierce, condition on hit, push, bless, more elements) ----------
  function it(id, n, slot, cost, use, k, v, text) { return { id: id, n: n, slot: slot, cost: cost, use: use, k: k, v: v, text: text }; }
  [it('i31', 'Lancet Spike', 'hand', 30, 'spent', 'prc', 2, 'Pierce 2 on your next attack'),
   it('i32', 'Viper Fang', 'hand', 25, 'spent', 'cnd', 'poi', 'Your next attack poisons'),
   it('i33', 'Barbed Hook', 'hand', 30, 'spent', 'cnd', 'wnd', 'Your next attack wounds'),
   it('i34', 'Stun Bell', 'small', 25, 'lost', 'cnd', 'stn', 'Your next attack stuns'),
   it('i35', 'Snare Net', 'small', 20, 'lost', 'cnd', 'imm', 'Your next attack pins the foe in place'),
   it('i36', 'Fog Lantern', 'head', 35, 'spent', 'cnd', 'mud', 'Your next attack muddles'),
   it('i37', 'Ram Gauntlet', 'hand', 30, 'spent', 'psh', 2, 'Your next attack pushes 2'),
   it('i38', 'Candle of Grace', 'small', 20, 'lost', 'bls', 1, 'Shuffle a bless card into your deck'),
   it('i39', "Saint's Censer", 'body', 50, 'spent', 'bls', 1, 'Shuffle a bless card into your deck'),
   it('i40', 'Earth Charm', 'small', 15, 'lost', 'inf', 'earth', 'Make Earth strong'),
   it('i41', 'Frost Vial', 'small', 15, 'lost', 'inf', 'ice', 'Make Frost strong'),
   it('i42', 'Wind Whistle', 'small', 15, 'lost', 'inf', 'air', 'Make Wind strong')
  ].forEach(function (x) { D.ITEM.push(x); D.ITEM_BY[x.id] = x; });
  D.SHOP_START.push('i32', 'i35', 'i40');
  var REWARD = { 4: 'i31', 6: 'i36', 8: 'i33', 9: 'i41', 10: 'i34', 11: 'i42', 12: 'i37', 14: 'i38', 16: 'i39' };
  Object.keys(REWARD).forEach(function (id) { var sc = D.SCEN[id]; sc.reward = sc.reward || {}; sc.reward.items = (sc.reward.items || []).concat(REWARD[id]); });

  // ---------- variety pass: add a third monster type to each scenario ----------
  // swap: replace a legend letter's type; add: place a new letter on a floor hex in the deepest room (bottom-most free floor row).
  var MORE = {
    1: { swap: { c: 'bat' } }, 2: { swap: { b: 'mother' } }, 3: { swap: { c: 'lancer' } }, 4: { add: ['mole', 'n', 'n', 'e'] },
    5: { add: ['nun', '-', 'n', 'n'] }, 6: { swap: { m: 'nun' } }, 7: { swap: { b: 'lancer' } }, 8: { add: ['mole', 'n', 'n', 'e'] },
    9: { add: ['crab', 'n', 'n', 'e'] }, 10: { add: ['nun', 'n', 'n', 'e'] }, 11: { add: ['hound', 'n', 'n', 'n'] }, 12: { add: ['lancer', 'n', 'n', 'e'] },
    13: { add: ['mother', 'n', 'n', 'e'] }, 14: { add: ['spider', 'n', 'n', 'e'] }, 15: { add: ['nun', 'n', 'n', 'e'] }, 16: { add: ['mole', 'n', 'n', 'e'] },
    17: { add: ['acolyte', 'n', 'n', 'e'] }, 18: { add: ['spider', 'n', 'n', 'e'] }, 19: { add: ['ghoul', 'n', 'n', 'e'] }, 20: { add: ['mother', 'n', 'n', 'e'] },
    21: { add: ['acolyte', 'n', 'n', 'e'] }, 22: { add: ['lancer', 'n', 'n', 'e'] }, 23: { add: ['hound', 'n', 'n', 'e'] }, 24: { add: ['nun', 'n', 'n', 'e'] },
    25: { add: ['bat', 'n', 'n', 'e'] }
  };
  D.SCEN_LIST.forEach(function (sc) {
    var x = MORE[sc.id]; if (!x) return;
    Object.keys(x.swap || {}).forEach(function (k) { if (sc.legend[k] && sc.legend[k].m) sc.legend[k] = { m: x.swap[k], n: sc.legend[k].n }; });
    if (x.add) {
      var map = sc.map, sRow = -1, dRow = -1, i, j;
      for (i = 0; i < map.length; i++) { if (map[i].indexOf('S') >= 0) sRow = i; if (map[i].indexOf('D') >= 0) dRow = i; }
      for (i = map.length - 1; i > Math.max(sRow, dRow); i--) {
        var row = map[i], spots = [];
        for (j = 1; j < row.length - 1; j++) if (row[j] === '.' && row[j - 1] === '.' && row[j + 1] === '.') spots.push(j);
        if (spots.length) { j = spots[Math.floor(spots.length / 2)]; break; }
      }
      if (i > Math.max(sRow, dRow)) {
        sc.map = map.slice(); sc.map[i] = map[i].slice(0, j) + 'v' + map[i].slice(j + 1);
        sc.legend.v = { m: x.add[0], n: x.add.slice(1) };
      }
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
