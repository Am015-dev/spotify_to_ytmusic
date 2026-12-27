// Floor plans of road adventures 1 to 9, read from the printed boards (source: photo); merged over src/pub.js by src/tune.js.
// Same letters as pub.js. A foe letter is one printed spot: n = [2, 3, 4 heroes], 'n' normal, 'e' elite, '-' nobody. zones (same shape as map) names each
// space's room: a printed wall runs between two touching spaces of different rooms (walls.js; every such side checked on the board pictures). The foe table of pub.js stays as the list of what each room holds.
(function (g) {
  'use strict';
  var S = g.WDD.SCEN;
  function P(id, keep, more) { var o = {}; keep.split(' ').forEach(function (k) { if (k) o[k] = S[id].legend[k]; }); return Object.assign(o, more); }
  Object.assign(g.WDMAPS = g.WDMAPS || {}, {
    // 1 The Causeway
    301: { legend: P(301, '', { F: { m: 'bandit', n: ['n', 'n', 'n'] }, G: { m: 'bandit', n: ['-', 'n', 'e'] }, H: { m: 'bandit', n: ['e', 'e', 'e'] }, I: { m: 'bandit', n: ['n', 'n', 'e'] } }),
      map: ['  SSS', '  .S', '  o..', '  F.', '  ...', '....', '....G', 'Hoo...', '.F..oo.', '.....o', '.G....I'],
      zones: ['  111', '  11', '  111', '  11', '  111', '1111', '11111', '111111', '1111111', '111111', '1111111'] },
    // 2 Under the Wall
    302: { legend: P(302, 't', { F: { m: 'bandit', n: ['n', 'n', 'n'] }, G: { m: 'bandit', n: ['-', 'n', 'n'] }, H: { m: 'bandit', n: ['n', 'n', 'e'] }, I: { m: 'bandit', n: ['-', '-', 'n'] }, J: { m: 'bandit', n: ['n', 'e', 'e'] } }),
      map: ['      S', '     SS', '     $.S', '    GF.', 'H.oG  .F', '.o..I$^', '.o^.D...', '...^o.^', 't$F.  .J'],
      zones: ['      1', '     11', '     111', '    111', '2222  11', '2222111', '22220111', '2222111', '2222  11'] },
    // 3 The Leaking Ship
    303: { legend: P(303, 't', { F: { m: 'acolyte', n: ['n', 'n', 'n'] }, G: { m: 'acolyte', n: ['n', 'e', 'e'] }, H: { m: 'acolyte', n: ['-', '-', 'n'] }, I: { m: 'spider', n: ['n', 'n', 'n'] }, J: { m: 'spider', n: ['n', 'n', 'n'], t: 'diff' }, K: { m: 'acolyte', n: ['-', 'n', 'e'] }, M: { m: 'spider', n: ['e', 'e', 'e'] } }),
      map: [' ....SS', 'oGF.SS', '  D', ' ..oo', ' :..:F', ' :^::', ' .::..', ' I::H', ' tKJ..', ' .:^$', '   D', '  ::.', '  :o.F', '  MK$'],
      zones: [' 111111', '111111', '  0', ' 2222', ' 22222', ' 2222', ' 22222', ' 2222', ' 22222', ' 2222', '   0', '  333', '  3333', '  333'] },
    // 4 Four Stones
    304: { legend: P(304, 't g', { F: { m: 'acolyte', n: ['n', 'e', 'e'] }, G: { m: 'ogre', n: ['-', 'n', 'n'] }, H: { m: 'acolyte', n: ['n', 'n', 'n'] }, I: { m: 'acolyte', n: ['e', 'e', 'e'] }, J: { m: 'acolyte', n: ['-', '-', 'n'] }, K: { m: 'ogre', n: ['n', 'n', 'n'] }, M: { m: 'acolyte', n: ['-', '-', 'e'] } }),
      map: ['   .C:F', '  ..:g$', ' .A...:.', '..^.t^..', '..:$.o.....$G', 'K:g:JI...Hg:', ' .....:...::.', ' B.o.:g^....', '   ...$:M.oSS', '        ..SS', '        ...SS'],
      zones: ['   1111', '  11111', ' 1111111', '11111111', '1111111111111', '111111111111', ' 111111111111', ' 11111111111', '   1111111111', '        1111', '        11111'] },
    // 5 The First Engine
    305: { legend: P(305, 't W', { q: { t: 'trap', tc: 'mud', tc2: 'poi', td: 0 }, F: { m: 'thrall', n: ['n', 'n', 'n'] }, G: { m: 'thrall', n: ['-', 'n', 'e'] }, H: { m: 'acolyte', n: ['n', 'n', 'e'] }, I: { m: 'thrall', n: ['n', 'n', 'e'] }, J: { m: 'acolyte', n: ['e', 'e', 'e'] }, K: { m: 'acolyte', n: ['n', 'e', 'e'] }, M: { m: 'thrall', n: ['-', 'n', 'n'] } }),
      map: [' SSS', 'qSS', '..q', 'q.', '..F', '..o', ' G..', ' .qq', '  FD.', '  ^^.', '   o..   ....', '   ^^I....H..', '    t^.JD..W.', '     M....K..', '         ....'],
      zones: [' 111', '111', '111', '11', '111', '111', ' 111', ' 111', '  102', '  222', '   222   3333', '   2222233333', '    222203333', '     22233333', '         3333'] },
    // 6 The Apothecary
    306: { legend: P(306, 'g', { F: { m: 'mother', n: ['n', 'n', 'n'] }, G: { m: 'mother', n: ['-', '-', 'e'] }, H: { m: 'mother', n: ['-', 'e', 'e'] }, I: { m: 'mother', n: ['e', 'e', 'e'] }, J: { m: 'ooze', n: ['n', 'e', 'e'] }, K: { m: 'ooze', n: ['n', 'n', 'e'] }, M: { m: 'mother', n: ['n', 'n', 'e'] }, N: { m: 'mother', n: ['-', 'n', 'n'] }, Q: { m: 'mother', n: ['-', '-', 'n'] } }),
      map: ['.SSSS.', 'o.....', '.oFGFo', 'g...o.', '.o.H..', 'ooI.og', '..ogoo', '.Jgo..', '....K.', '  D', '  ....', ' o..Mo', ' .oN.og', ' Q...J', ' K...I.', ' go.o.', '  o.go'],
      zones: ['111111', '111111', '111111', '111111', '111111', '111111', '111111', '111111', '111111', '  0', '  2222', ' 22222', ' 222222', ' 22222', ' 222222', ' 22222', '  2222'] },
    // 7 The Engine under the Market
    307: { legend: P(307, 't W', { F: { m: 'acolyte', n: ['n', 'e', 'e'] }, G: { m: 'acolyte', n: ['n', 'n', 'e'] }, H: { m: 'rat', n: ['-', '-', 'n'] }, I: { m: 'acolyte', n: ['-', 'n', 'e'] }, J: { m: 'acolyte', n: ['e', 'e', 'e'] }, K: { m: 'rat', n: ['n', 'n', 'e'] }, M: { m: 'rat', n: ['-', 'e', 'e'] }, N: { m: 'rat', n: ['n', 'n', 'n'] }, Q: { m: 'rat', n: ['e', 'e', 'e'] } }),
      map: ['  ...', ' G..F', ' ..W..', ' ....', '  ...', '  D', ' FG', ':::', ' ::', '.KHJI:H.', ' :.D::..', 'N:.:oMoS', ' M: .Q.S', 'tQ:NH.SS'],
      zones: ['  333', ' 3333', ' 33333', ' 3333', '  333', '  0', ' 22', '222', ' 22', '22211111', ' 2201111', '22211111', ' 22 1111', '22211111'] },
    // 8 The Engine on the Quay
    308: { legend: P(308, 't W', { F: { m: 'thrall', n: ['-', '-', 'n'] }, G: { m: 'thrall', n: ['n', 'n', 'n'] }, H: { m: 'acolyte', n: ['-', 'n', 'e'] }, I: { m: 'acolyte', n: ['n', 'n', 'e'] }, J: { m: 'thrall', n: ['-', 'n', 'n'] }, K: { m: 'acolyte', n: ['n', 'e', 'e'] }, M: { m: 'acolyte', n: ['e', 'e', 'e'] } }),
      map: [' F.o.SSS', ' ....SS', ' ..ooooo', ' HoG..o', ' ...I..$', ' $.Joo.', ' ooooo..', ' o....G', ' K....oo', ' o..oo$', ' ..M...t', '  D', 'K....I', '..W..', '......'],
      zones: [' 1111111', ' 111111', ' 1111111', ' 111111', ' 1111111', ' 111111', ' 1111111', ' 111111', ' 1111111', ' 111111', ' 1111111', '  0', '222222', '22222', '222222'] },
    // 9 What Was Inside
    309: { legend: P(309, 't W', { F: { m: 'acolyte', n: ['n', 'n', 'e'] }, G: { m: 'acolyte', n: ['n', 'n', 'n'] }, H: { m: 'acolyte', n: ['n', 'e', 'e'] }, I: { m: 'acolyte', n: ['-', 'n', 'n'] }, J: { m: 'acolyte', n: ['-', '-', 'n'] }, K: { m: 'acolyte', n: ['e', 'e', 'e'] } }),
      map: ['  ..^F.SS..', ' G.D^..S.W', ' ...^H.SS..', '^^I', ' D', '... .Jo.', ' ..J.....', ' .KD...F', '  I.o....', '    .IK.', '    ..o.t'],
      zones: ['  221111111', ' 220111111', ' 2221111111', '222', ' 0', '333 4444', ' 33344444', ' 3304444', '  3344444', '    4444', '    44444'] }
  });
})(typeof window !== 'undefined' ? window : globalThis);
