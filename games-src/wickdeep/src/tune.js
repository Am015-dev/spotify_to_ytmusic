// Measured by balance.js, not by hand: per adventure and party size (2, 3, 4 heroes) how many extra foes our own maps get, so that the computer heroes win about
// 65 % on Normal. Foe values and the adventure's level (half the average hero level, rounded up; Easier -1, Harder +1) are the published ones and are never tuned.
(function (g) {
  'use strict';
  var D = g.WDD;
  D.lvOf = function (id) { var s = D.SCEN[id]; if (s && s.pub) return [1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 5, 5, 6][s.pub - 1] || 4; return !s ? 1 : s.act === 1 ? (id === 4 || id === 5 || id === 25 ? 2 : 1) : s.act === 2 ? 3 : s.act === 3 ? 4 : s.act === 4 ? 6 : 1; };   // the party level it is meant for
  D.extra = function (id) { return (D.TUNE[id] || {}).x; };
  D.TUNE = {
    1: { x: [1, 2, 6] },
    2: { x: [4, 2, 9] },
    3: { x: [0, 1, 2] },
    4: { x: [1, 1, 6] },
    5: { x: [2, 0, 0] },
    6: { x: [2, 5, 5] },
    7: { x: [8, 1, 4] },
    8: { x: [0, 0, 2] },
    9: { x: [0, 0, 4] },
    10: { x: [1, 2, 4] },
    11: { x: [1, 2, 2] },
    12: { x: [5, 6, 5] },
    13: { x: [0, 2, 5] },
    14: { x: [0, 0, 1] },
    15: { x: [1, 2, 7] },
    16: { x: [4, 2, 3] },
    17: { x: [1, 5, 5] },
    18: { x: [0, 0, 0] },
    19: { x: [3, 5, 7] },
    20: { x: [0, 0, 0] },
    21: { x: [0, 0, 0] },
    22: { x: [0, 1, 0] },
    23: { x: [0, 3, 5] },
    24: { x: [0, 0, 0] },
    25: { x: [0, 2, 2] },
    26: { x: [1, 1, 5] },
    27: { x: [1, 7, 9] },
    28: { x: [0, 0, 0] },
    29: { x: [0, 2, 6] },
    30: { x: [0, 0, 0] },
    31: { x: [2, 3, 0] },
    32: { x: [0, 0, 0] },
    33: { x: [0, 0, 0] },
    34: { x: [1, 0, 0] }
  };

  // The printed floor plans of the road (src/maps-a.js, -b, -c: one object WDMAPS by adventure id). They replace our own plan of that adventure, legend and all.
  if (typeof module !== 'undefined' && typeof require === 'function') ['a', 'b', 'c'].forEach(function (n) { try { require('./maps-' + n + '.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } });
  var M = g.WDMAPS || {}; Object.keys(M).forEach(function (id) { var s = D.SCEN[id]; if (s) Object.assign(s, { legend: {}, printed: 1 }, M[id]); });
})(typeof window !== 'undefined' ? window : globalThis);
