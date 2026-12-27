// Wickdeep foes: 13 kinds and 4 bosses with the published values per level and the published 8-card decks. Names, pictures and tips are ours.
// Checked against the public data by test/published.js. Loads after data.js + scen.js.
// Card language: engine.js parse + craft.js. sh: shuffle the deck at the end of the round.
(function (g) {
  'use strict';
  var D = g.WDD;
  D.MON = {
    rat:     { n: 'Mire Rat', tile: 'dk:hellmouse', cnt: 10, tip: 'Quick and weak. Comes in packs and steals coins.' },
    spider:  { n: 'Loom Spider', tile: 'dk:hatmuncher', cnt: 10, tip: 'Leaps, and every bite poisons. Worse with friends beside you.' },
    bandit:  { n: 'Saltknife', tile: 'dk:heist', cnt: 6, tip: 'A smuggler. Its card each round says what it does.' },
    acolyte: { n: 'Ash Acolyte', tile: 'dk:wizard', cnt: 6, tip: 'Burns and curses, close up and from range. Drinks back what it hurts.' },
    hush:    { n: 'Hush', tile: 'dk:cloak', cnt: 10, tip: 'A small floating silence. Slow, poisons from range.' },
    bat:     { n: 'Bell Bat', tile: 'dk:poser', cnt: 10, tip: 'Shrieks from range: every hit muddles.' },
    ooze:    { n: 'Ink Ooze', tile: 'dk:pyramid', cnt: 6, tip: 'Slow and shielded. Spits, and sometimes needs no reach at all.' },
    ghoul:   { n: 'Chain Ghoul', tile: 'dk:gnawers', cnt: 6, tip: 'Bursts when it falls and hurts everybody next to it.' },
    mother:  { n: 'Rat Mother', tile: 'dk:horde', tint: 'rgba(120,60,30,.35)', cnt: 10, tip: 'Swollen. Bursts when it falls and hurts everybody next to it.' },
    thrall:  { n: 'Tide Thrall', tile: 'dk:stubby', cnt: 4, tip: 'Fast and strong. Uses up every element you leave in the air.' },
    wight:   { n: 'Tallow Wight', tile: 'dk:rattle', cnt: 6, tip: 'A body of old candle wax. Slow, hits hard.' },
    monk:    { n: 'Drowned Monk', tile: 'dk:toads', cnt: 4, tip: 'Hard to hurt, throws brine from range.' },
    ogre:    { n: 'Quarry Ogre', tile: 'dk:troll', cnt: 6, tip: 'Stone skin. Slow, and its big blows cost it blood.' }
  };
  // a foe's note at a level: the burst number comes from its stat line, so it is never written by hand
  D.monTip = function (t, L) { var tip = D.MON[t].tip, n = D.monStats(t, L, false).boom, e = D.monStats(t, L, true).boom; return t === 'ghoul' && n ? 'Bursts when it falls: ' + n + ' damage' + (e !== n ? ' (elite ' + e + ')' : '') + ' to everybody next to it.' : tip; };
  // our own maps were drawn with seven more kinds: until the published maps are in, the nearest published kind stands there
  D.MON_AS = { crab: 'ooze', hound: 'rat', mimic: 'ogre', archer: 'bandit', nun: 'acolyte', mole: 'mother', lancer: 'thrall' };
  Object.keys(D.SCEN).forEach(function (id) {
    var s = D.SCEN[id]; Object.keys(s.legend || {}).forEach(function (c) { var L = s.legend[c]; ['m', 'at'].forEach(function (p) { if (typeof L[p] === 'string' && D.MON_AS[L[p]]) L[p] = D.MON_AS[L[p]]; }); });
    (s.ev || []).forEach(function (e) { (e.do || []).forEach(function (a) { if (a[0] === 'spawn' && D.MON_AS[a[1]]) a[1] = D.MON_AS[a[1]]; }); });
  });

  // per level 0..7: hit points, move, attack, then what it always has (shdN shield, poi / wnd / mud on every hit,
  // adv its attacks draw two and keep the better, hard whoever attacks it draws two and keeps the worse, boomN damage around it when it dies). First normal, then elite.
  var T = {
    rat: ['2 3 1 / 3 3 1 / 3 3 2 / 5 3 2 / 6 3 3 / 8 3 3 / 10 4 3 / 13 4 3',
      '4 3 2 / 5 3 2 / 5 4 3 / 7 4 3 / 8 4 4 / 11 4 4 / 13 5 4 / 17 5 4'],
    spider: ['2 2 1 poi / 3 2 1 poi / 4 3 1 poi / 4 3 2 poi / 6 3 2 poi / 7 3 3 poi / 8 4 3 poi / 10 4 3 poi',
      '3 2 2 poi / 5 2 2 poi / 7 3 2 poi / 8 3 3 poi / 11 3 3 poi / 13 4 3 poi / 14 4 4 poi / 18 4 4 poi'],
    bandit: ['4 1 2 / 5 1 2 / 9 2 2 / 11 3 2 / 12 3 3 / 15 3 3 / 17 4 3 / 19 4 4',
      '8 1 2 / 10 1 2 / 14 3 3 / 16 3 4 / 19 4 4 / 23 4 4 / 27 4 5 / 31 4 6'],
    acolyte: ['4 2 2 / 6 2 2 / 7 3 3 / 8 3 3 wnd / 10 3 3 wnd / 12 4 3 wnd / 14 4 4 wnd / 16 4 5 wnd',
      '7 2 3 / 8 2 3 wnd / 11 3 3 wnd / 13 3 4 wnd / 17 3 4 wnd / 18 4 5 wnd / 22 4 6 wnd / 26 4 7 wnd'],
    hush: ['3 1 1 / 4 1 1 poi / 5 1 1 poi / 5 1 2 poi / 7 1 2 poi / 9 1 2 poi / 10 1 3 poi / 13 1 3 poi',
      '4 1 2 poi / 6 1 2 poi / 8 1 2 poi / 8 1 3 hard poi / 11 1 3 hard poi / 14 1 3 hard poi / 15 1 4 hard poi / 19 1 4 hard poi'],
    bat: ['3 2 1 / 4 2 1 mud / 5 3 1 mud / 5 3 2 mud / 7 3 2 mud / 8 4 2 mud / 9 4 3 mud / 12 4 3 mud',
      '4 2 2 mud / 6 2 2 mud / 7 3 2 mud / 10 3 2 mud / 11 3 3 mud / 13 4 3 mud / 17 4 3 mud / 21 4 4 mud'],
    ooze: ['4 1 2 / 5 1 2 shd1 / 7 1 2 shd1 / 8 1 3 shd1 / 9 2 3 shd1 / 10 2 3 poi shd1 / 12 2 4 poi shd1 / 16 2 4 poi shd1',
      '8 1 2 / 9 1 2 shd1 / 11 1 3 shd1 / 11 2 3 poi shd1 / 13 2 4 poi shd1 / 15 3 4 poi shd1 / 16 3 4 poi shd2 / 18 3 5 poi shd2'],
    ghoul: ['7 2 2 boom1 / 9 2 2 boom2 / 10 2 3 boom2 / 12 3 3 boom3 / 12 3 3 boom3 shd1 / 13 3 4 boom3 shd1 / 17 3 4 boom3 shd1 / 20 3 5 boom4 shd1',
      '12 2 3 boom1 / 12 2 3 boom3 shd1 / 15 2 4 boom3 shd1 / 18 3 4 boom4 shd1 / 18 3 4 boom4 shd2 / 20 3 5 boom5 shd2 / 23 3 6 boom5 shd2 / 23 3 6 boom5 shd3'],
    mother: ['4 1 1 boom1 / 4 1 2 boom1 / 5 2 2 boom1 / 6 2 3 boom2 / 8 2 3 boom2 / 10 3 3 boom2 / 12 3 3 boom3 / 12 3 4 boom3',
      '6 1 2 boom1 / 7 1 2 adv boom2 / 8 1 3 adv boom2 / 10 2 3 adv boom2 / 12 2 3 adv boom3 / 13 2 4 adv boom3 / 14 3 4 adv boom3 / 16 3 5 adv boom4'],
    thrall: ['7 3 2 mud / 8 3 3 mud / 11 3 3 mud / 12 3 4 mud / 15 4 4 mud / 16 4 5 mud / 20 4 5 mud / 22 4 6 mud',
      '10 4 3 mud / 12 4 4 mud / 14 4 5 mud / 18 5 5 mud / 21 5 6 mud / 26 5 6 mud / 30 5 7 mud / 35 5 8 mud'],
    wight: ['5 1 3 / 7 1 3 / 9 1 3 / 10 1 4 / 11 2 4 / 13 2 4 / 14 2 4 poi / 16 2 5 poi',
      '10 1 3 / 11 1 4 / 14 1 4 / 14 2 5 / 16 2 5 poi / 18 2 6 poi / 23 2 6 poi / 29 2 6 poi'],
    monk: ['3 2 2 shd1 / 4 2 2 shd1 / 5 3 2 shd1 / 6 3 3 shd1 / 6 3 3 shd2 / 8 3 3 shd2 / 9 3 4 shd2 / 12 3 4 shd2',
      '5 3 3 shd1 / 5 3 3 shd2 / 7 4 3 shd2 / 8 4 4 shd2 / 8 4 4 shd3 / 11 4 4 shd3 / 13 4 5 shd3 / 17 4 5 shd3'],
    ogre: ['10 1 3 / 10 1 3 shd1 / 11 1 4 shd1 / 11 1 4 shd2 / 12 2 4 shd2 / 13 2 5 shd2 / 16 2 5 shd2 / 16 2 5 shd3',
      '10 2 4 shd1 / 11 2 4 shd2 / 13 2 5 shd2 / 14 2 5 shd3 / 16 2 6 shd3 / 18 3 6 shd3 / 20 3 7 shd3 / 21 3 7 shd4']
  };
  D.STAT = {};
  Object.keys(T).forEach(function (k) {
    D.STAT[k] = T[k].map(function (s) { return s.split(' / ').map(function (r) {
      var p = r.split(' '), o = { hp: +p[0], mv: +p[1], atk: +p[2] }; p.slice(3).forEach(function (x) { var m = /^([a-z]+)(\d*)$/.exec(x); o[m[1]] = m[2] ? +m[2] : 1; }); return o; }); });
  });
  D.monStats = function (type, L, elite) { return Object.assign({ shd: 0, ret: 0, rng: 0, pierce: 0, tg: 1 }, D.STAT[type][elite ? 1 : 0][Math.max(0, Math.min(7, L))]); };
  D.statTraits = function (s) {
    var t = [], C = D.COND_NAME; if (s.shd) t.push('Shield ' + s.shd); ['poi', 'wnd', 'mud'].forEach(function (c) { if (s[c]) t.push({ poi: 'Poisons', wnd: 'Wounds', mud: 'Muddles' }[c]); });
    if (s.adv) t.push('Draws two, best counts'); if (s.hard) t.push('Attackers draw two, worse counts'); if (s.boom) t.push('Bursts for ' + s.boom); return t;
  };

  function c(i, a, sh) { var o = { i: i, a: a }; if (sh) o.sh = 1; return o; }
  var imp = [c(5, 's5, h1, I:any'), c(37, 'm+0, a+0 r3'), c(37, 'm+0, a+0 r3'), c(42, 'm+1, h2 r3', 1), c(42, 'm+0, a-1 r3 t2 poi', 1), c(76, 'm-1, a+1 r3'), c(42, 'm+0, a-1 r3 t2 crs'), c(24, 'd0 str all friend me r2, d0 mud all r2')],
    lump = [c(39, 'm+0, a+0'), c(60, 'm-1, a+1'), c(52, 'm+0, a+1, d1 self ifatk', 1), c(21, 'm+1, a-1 W:pal:+1'), c(21, 'm+1, a-1 W:pal:+1'), c(34, 'm+0, a+0 mud'), c(9, 'm+1, rnd:thorn:2', 1), c(74, 'm+0, d1 self, a+1 all')];
  D.MDECK = {
    rat: [c(29, 'm-1, a-1 r3'), c(40, 'm+1, a-1'), c(53, 'm+0, a+0'), c(53, 'm-2, a+0 r3 poi'), c(69, 'm-1, a+1'), c(92, 'a+2 poi', 1), c(78, 'a-1 r4 t2'), c(40, 'j+1, L1', 1)],
    spider: [c(33, 'j+1, a+0 t2'), c(18, 'j+1, a-1, rnd:dis:1'), c(58, 'm-1, a+1'), c(43, 'j+1, a-1 all'), c(32, 'm+0, a+0 W:pal:+2', 1), c(32, 'm+0, a+0 W:pal:+2', 1), c(11, 's1, a+0'), c(23, 'm-1, a-1 imm, a-1')],
    bandit: [c(85, 'd0 push1 all, a+1 r2', 1), c(36, 'm+0, a-1 r4'), c(59, 'a+0 r3 t2'), c(50, 'm+0, a+0'), c(30, 'm+1, h3', 1), c(70, 'm+0, a-1 dis'), c(77, 'm-1, a+0 r3 wnd'), c(20, 'a+0 r4, trap3')],
    acolyte: [c(50, 'm+0, a+0'), c(35, 'm+1, a-1'), c(65, 'm-1, a+1'), c(27, 'm+0, a-1 r2 leech, I:dark', 1), c(46, 'a-1 r2 t2 mud C:fire:+2r'), c(77, 'm-1, a-1 aoe:pair poi C:air:+1'), c(19, 'j+1, a-1 crs, I:air'), c(82, 'a+1 r3, I:fire', 1)],
    hush: imp, bat: imp,
    ooze: [c(36, 'm+1, a-1 r3'), c(57, 'm+0, a+0 r2'), c(57, 'a+0 r2 t2 poi C:earth:+1t'), c(66, 'm-1, a+1 r3'), c(66, 'm+0, L1, h2 C:dark:+1'), c(85, 'd0 push1 poi all, a+1 r2'), c(85, 'eye, h1, I:dark', 1), c(85, 'eye, h1, I:earth', 1)],
    ghoul: lump, mother: lump,
    thrall: [c(13, 'm-1, a+0 aoe:pair, rnd:thorn:2 N:ice'), c(1, 'm+1, a-1 r3 C:fire:wnd'), c(67, 'm-2, a+1 push2 C:earth:aoe=pair'), c(20, 'm+0, a-1 r2 aoe:tri, s2 N:air'), c(41, 'm+0, a+0 adv, h4 N:light'), c(52, 'm-1, a+1 C:dark:ring1'),
      c(76, 'm+0, a+0, I:fire, I:ice, I:air, I:earth, I:light, I:dark', 1), c(98, 'm-1, a-1 C:any:dis', 1)],
    wight: [c(21, 'm+1, d0 mud imm C:earth:+2'), c(47, 'm+1, a-1'), c(68, 'm+0, a+0', 1), c(68, 'm+0, a+0', 1), c(81, 'm-1, a+1'), c(91, 'm+2, d1 self ifmv'), c(71, 'm+0, a+1, d0 poi all, I:earth'), c(32, 'a+2 push1, d1 self ifatk')],
    monk: [c(22, 'm-1, a-1 r4 mud', 1), c(33, 'm+0, a-1 r2 all', 1), c(48, 'm+0, a+0 r3'), c(48, 'm+0, a+0 r3'), c(61, 'a+0 r3 t2'), c(75, 'm-1, a+1 r3, h1, I:ice'), c(55, 'm+0, d0 crs all r3, I:ice'), c(67, 'm-1, a+1 r3 C:ice:dis')],
    ogre: [c(10, 'rnd:thorn:3'), c(28, 'm+1, a+0, d1 self ifmv'), c(51, 'm+1, a-1', 1), c(64, 'm+0, a+0'), c(72, 'a+1 r3, d2 self ifatk'), c(90, 'm-1, a+1', 1), c(83, 'm+0, a-1 all'), c(28, 'm+1, a-2 r3 pull2 imm')],
    boss: [c(11, 'sp2'), c(14, 'sp2'), c(17, 'sp2', 1), c(85, 'sp1', 1), c(79, 'sp1'), c(73, 'sp1'), c(36, 'm+0, a+0'), c(54, 'm-1, a-1 r3 t2')]
  };
  Object.keys(D.MON).forEach(function (t) { D.MON[t].deck = t; });
  // bosses: hit points are per hero. atk: 'C' = number of heroes
  D.BOSS = {
    matron: { n: 'Wax Matron', tile: 'dk:pharaoh', deck: 'ogre', imm: [], tip: 'Mother of the tallow dead. A hard crust of wax.',
      hp: [10, 11, 13, 14, 16, 18, 20, 21], mv: [2, 2, 2, 2, 2, 3, 3, 3], atk: [4, 4, 5, 5, 6, 6, 7, 7], shd: [1, 2, 2, 3, 3, 3, 3, 4] },
    engine: { n: 'Knell Engine', tile: 'dk:primordial', deck: 'boss', imm: ['dis', 'mud', 'stn'], tip: 'A bell machine. Never moves, and mends itself.',
      hp: [7, 10, 12, 15, 17, 20, 23, 28], mv: '-', atk: ['C-1', 'C', 'C', 'C+1', 'C+1', 'C+2', 'C+2', 'C+3'],
      sp: [{ text: 'Mends itself', a: 'h*' }, { text: 'Mends every other foe', a: 'h# all', n: [2, 2, 3, 3, 4, 4, 5, 5] }] },
    abbot: { n: 'Drowned Abbot', tile: 'dk:tentacles', deck: 'boss', imm: ['dis', 'imm', 'mud', 'stn'], tip: 'He leads the drowned choir. His dead do not stay down.',
      hp: [7, 10, 12, 15, 17, 20, 23, 28], mv: [3, 3, 4, 4, 5, 5, 5, 5], atk: ['C-1', 'C', 'C', 'C+1', 'C+1', 'C+2', 'C+3', 'C+4'], raise: 'acolyte',
      sp: [{ text: 'Leaps to the farthest dead brother and raises him, or to the farthest hero and strikes', a: 'leap' }, { text: 'Strikes, then every dead brother in the room gets up', a: 'm+0, a+0, raise' }] },
    unlit: { n: 'The Unlit', tile: 'dk:dread', deck: 'boss', imm: ['dis', 'imm', 'mud', 'stn', 'crs'], tip: 'The dark that ate the abbey.',
      hp: [10, 14, 17, 20, 24, 28, 32, 36], mv: [2, 2, 2, 2, 3, 3, 3, 3], atk: [3, 4, 4, 5, 5, 6, 7, 8],
      sp: [{ text: 'Snuffs out: 2 damage to everybody within 2, and it calls Hush', a: 'd2 all r2, sum:hush, sum2:hush' }, { text: 'Three blows, each jumping on to the next hero', a: 'a+0, a-1 r2 rico, a-2 r2 rico' }] }
  };
  function at(x, L, C) { var v = Array.isArray(x) ? x[Math.max(0, Math.min(7, L))] : x; if (v === '-') return null; return typeof v === 'string' ? C + (+(v.slice(1) || 0)) : v; }
  D.bossHp = function (b, L, C) { return at(D.BOSS[b].hp, L) * C; };
  D.bossStats = function (b, L, C) { var x = D.BOSS[b]; return { mv: at(x.mv, L), atk: at(x.atk, L, C), shd: at(x.shd || 0, L), rng: 0, tg: 1 }; };
})(typeof window !== 'undefined' ? window : globalThis);
