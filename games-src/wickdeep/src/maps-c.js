// Floor plans of road adventures 18 to 25, read from the printed boards (source: photo). Same letters as src/pub.js; merged by src/tune.js.
// The printed hexes are flat-topped: each plan is the board turned a quarter turn (not mirrored), so every neighbour stays a neighbour.
// zones: the room of every space (walls run along the sides of spaces of different rooms: walls.js; every such side checked on the board pictures).
// Foes stand where the board shows them: f(kind, 'xyz') = for 2, 3, 4 heroes: n normal, e elite, - none. A rule or goal given here replaces the one of pub.js.
(function (g) {
  'use strict';
  function f(m, c) { return { m: m, n: c.split('') }; }
  function obj(n, tag, hp, more) { return { obj: Object.assign({ n: n, tag: tag, hp: hp }, more || {}) }; }
  var pillar = obj('Pillar', 'pillar', function (L, C) { return L + C; });
  function box(id) { return { lot: id }; }   // a lettered space: floor that is looted like a coin
  var nest = obj('Nest', 'nest', function (L, C) { return (1 + L) * C; }, { hides: 99 }), ward = obj('Ward lamp', 'ward', function (L) { return 2 * L + 4; }, { ours: 1 });
  var table = obj('Table', 'table', function (L, C) { return 2 * C - 1; }, { bang: 1 });   // 1 damage to everybody beside it when it breaks
  var P = { t: 'trap', tc: 'poi', tc2: 'wnd', td: 0 };
  Object.assign(g.WDMAPS = g.WDMAPS || {}, {
    318: { gate: 1,   // the way out is the four start spaces
      map: ['     U.$ .F', '     $. $$o', '     .oo .o', '     b. $a.', '     .oo o.', '     .. ..o', '      D  D', 'W$.. ....l.S', ' $.o...o..o.S', '..d.D.o..o.S', '$o........r.S', '$...   D', '     $o.c.$$.', '     $..o$V$'],
      legend: { F: { tr: 7 }, U: { tr: 6 }, V: { tr: 2 }, W: { tr: 13 }, a: { mark: 'a7' }, b: { mark: 'a6' }, c: { mark: 'a2' }, d: { mark: 'a13' }, l: { mark: 'left' }, r: { mark: 'right' } },
      zones: ['     333 22', '     33 222', '     333 22', '     33 222', '     333 22', '     33 222', '          ', '4444 1111111', ' 444411111111', '4444 1111111', '4444411111111', '4444    ', '     55555555', '     5555555'],
      foes: {},
      rules: [['a7', 7], ['a6', 6], ['a2', 2], ['a13', 13]].map(function (x) { return { if: function (Q) { return Q.opened(x[1]); }, do: function (Q) { Q.place('ogre 1e', x[0]); } }; }).concat([
        { say: 'The gate guards wake as well. Run.', if: function (Q) { return Q.chests() >= Q.C; }, do: function (Q) { Q.place('ogre 1n / 1e / 1e', 'left'); Q.place('ogre 1n / 1n / 1e', 'right'); } }]) },
    319: {
      map: ['cb.a.SS', 'edc.SS', ' D', '..b', 'f.f.', 'ih.g', 'g.je', '...', '  D  .ho', ' kh jkg', ' ..kD.fh', 'le.b j.', ' glj'],
      zones: ['1111111', '111111', '  ', '222', '2222', '2222', '2222', '222', '     444', ' 33 444', ' 333 444', '3333 44', ' 333'],
      legend: { a: f('rat', 'nee'), b: f('rat', '-ne'), c: f('rat', '--n'), d: f('rat', 'eee'), e: f('bandit', 'nnn'), f: f('mother', 'nee'), g: nest, h: f('mother', 'eee'), i: f('rat', '--e'), j: f('mother', '-ne'), k: f('mother', 'nne'), l: f('rat', 'nee') },
      foes: {} },
    320: {
      map: ['G....SS', 'H...SS', 'ooo.ooo', 'I.a..N', 'ooo.ooo', 'J....Q', 'ooo.ooo', '..b...', 'K...ooR', '.oo.oo', '.oMo...', 'oV.ocU', 'oo...Wo'],
      legend: { a: f('thrall', 'nnn'), b: f('thrall', '--n'), c: f('thrall', 'nee'), G: box('A'), H: box('B'), I: box('C'), J: box('D'), K: box('E'), M: { lot: 'F', once: 1 }, V: box('G'), N: box('H'), Q: box('J'), R: box('K'), U: box('L'), W: box('M') },
      foes: {},
      win: function (Q) { return Q.goods() >= 5 && !Q.foes(); } },
    321: { note: 'A table that breaks hurts everybody beside it for 1. One thrall hides until the last one is broken. One hardens its spiders. In the big store every step hurts while its thrall lives.',
      pairs: ['0,1 1,0', '0,5 0,4', '1,4 1,3', '2,1 3,0', '3,3 3,2'],
      map: [' g...g', '....g', ' g....', '...g.', '  D', '.pp', ' ..', '...', ' S.', 'SS..oo.d', ' S.D.o..', '....o.o.', ' .. ..o.', '.pp..oo.', '  D    D', '...e ...', ' .ooo...', 'i.h. .f.', ' ooo.t..', 'k..j'],
      legend: { g: table, p: P, t: { tr: 11 }, d: f('thrall', 'nne'), e: f('spiderA', '-ee'), f: f('thrall', 'nee'), h: f('spiderA', 'eee'), i: f('spiderA', 'eee'), j: f('spiderA', '--e'), k: f('thrall', 'nne') },
      zones: [' 11111', '11111', ' 11111', '11111', '   ', '222', ' 22', '222', ' 22', '22233333', ' 22 3333', '22233333', ' 22 3333', '22233333', '        ', '4444 555', ' 4444555', '4444 555', ' 4444555', '4444'],
      foes: {},
      rules: [{ say: 'The last table breaks. It was hiding there.', if: function (Q) { return Q.open(1) && !Q.left('table'); }, do: function (Q) { Q.place('thrall 1n / 1e / 1e', '#last'); } },
        { say: 'The spiders lose their hard shells.', if: function (Q) { return Q.open(4) && !Q.foesIn('thrall', 4, 1); }, do: function (Q) { Q.become('spiderA', 'spider'); } }],
      steps: function (Q) { return Q.open(3) && (!Q.open(5) || Q.foesIn('thrall', 5, 1)) ? { room: 3, dmg: Math.floor(Q.L / 2) } : null; } },
    322: {
      map: ['.SSSS.', '.....', '......', 'ocdco', 'bo..oa', 'o...o', '......', '..Y..', '..fe..'],
      legend: { a: f('banditB', 'nne'), b: f('banditB', 'nee'), c: f('spider', '-nn'), d: f('spider', 'ene'), e: f('spider', '-ne'), f: f('spider', 'eee'), Y: { boss: 'matron' } },
      foes: {}, goal: { t: 'pub', text: 'Destroy the golem' }, win: function (Q) { return Q.killed('matron') > 0; } },
    323: {
      map: ['  e..f', ' ..o.^', ' U.....', ' VoWoZ', ' U.....', ' ..o.^', '  e..f', ' ooooo', 'F.F..F.F', '..SSS..', ' F.FF.F'],
      legend: { F: { fan: 1 }, Z: { me: 1 }, e: f('mother', 'eee'), f: f('mother', 'nnn'), U: { mark: 'B' }, V: { mark: 'C' }, W: { mark: 'D' } },
      foes: {}, arena: 8,
      rules: [{ on: 'start', say: 'Second round!', if: function (Q) { return !Q.foes(); }, do: function (Q) { Q.place('spider 2n', 'B'); Q.place('bandit 1e', 'C'); Q.fans(2); } },
        { on: 'start', say: 'Last round. It is made of stone.', if: function (Q) { return Q.fired(0) && !Q.now(0) && !Q.foes(); }, do: function (Q) { Q.place('ogre 1e', 'D'); Q.fans(0); } }] },
    324: {
      map: ['..YWY..', '..dd..', '...e...', 'V....V', 'Ub...cU', 'a....a', '.......', '..o...', '.g.g.go', '......', 'oSSSSS.'],
      legend: { g: ward, a: f('hush', 'nnn'), b: f('hush', '-nn'), c: f('hush', '--n'), d: f('thrall', 'nnn'), e: f('thrall', '-ne'), U: { mark: 'A' }, V: { mark: 'B' }, W: { mark: 'C' }, Y: { mark: 'E' } },
      foes: {}, sand: 6 },
    325: {
      map: ['SSSS', '.g..', '....', '.g..', 'a..k', ' D', '..h.', '....', 'hbb.', 'cdc.r..', '...h i.', '...D.s.', 'qhfe i.', 'u...t..', '      D', 'w.jvj..', ' y...x.', '..jvj.z', ' D', 'XXXX', 'XXXXX'],
      legend: { g: pillar, h: pillar, i: pillar, j: pillar, a: f('monk', 'nnn'), k: f('monk', '-nn'), b: f('rat', 'nnn'), c: f('rat', '-ne'), d: f('rat', 'ene'), e: f('bandit', 'nnn'), f: f('bandit', '-nn'), q: f('monk', 'nnn'), u: f('monk', '--n'), r: f('monk', '--n'), s: f('monk', 'eee'), t: f('monk', '-nn'), x: f('rat', 'eee'), v: f('rat', 'nee'), y: f('rat', '-ne'), z: f('monk', 'nnn'), w: f('monk', '--n') },
      zones: ['1111', '1111', '1111', '1111', '1111', '  ', '2222', '2222', '2222', '2222333', '2222 33', '222 333', '2222 33', '2222333', '       ', '4444444', ' 444444', '4444444', '  ', '5555', '55555'],
      foes: {},
      rules: [1, 2, 3, 4].map(function (n) { return { on: 'end', say: 'The room gives way!', if: function (Q) { return Q.open(n) && !Q.leftIn('pillar', n); }, do: function (Q) { if (n === 4) Q.openRoom(5); Q.collapse(n, 10); } }; }) }
  });
})(typeof window !== 'undefined' ? window : globalThis);
