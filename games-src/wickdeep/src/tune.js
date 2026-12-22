// Measured by balance.js, not by hand: per scenario and party size (2, 3, 4 heroes) a factor on foe HP (h; hd on Harder) and how many of the
// extra foes come (x), so that the computer heroes win about 65 % on Normal and 42 % on Harder. The scenario level is the published rule
// (half the average hero level, rounded up; Easier -1, Harder +1) and is never tuned. Easier also takes 10 % HP off.
(function (g) {
  'use strict';
  var D = g.WDD;
  D.lvOf = function (id) { var s = D.SCEN[id]; return !s ? 1 : s.act === 1 ? (id === 4 || id === 5 || id === 25 ? 2 : 1) : s.act === 2 ? 3 : s.act === 3 ? 4 : s.act === 4 ? 6 : 1; };   // the party level it is meant for
  // Parties with the Bellringer won 10 to 25 points more often than the others: on Normal one more foe comes for them (all 11 parties measured, 55 to 58 %
  // for the computer heroes). Not where one foe tips the fight (7, 10, 14), not in the first adventure, not in the Old Well, which has its own numbers.
  D.extra = function (id, party, diff) {
    var x = (D.TUNE[id] || {}).x, more = !diff && id < 200 && [1, 7, 10, 14].indexOf(id) < 0 && party.some(function (h) { return h.cls === 'ringer'; });
    return more && x ? x.map(function (n) { return n + 1; }) : x;
  };
  D.TUNE = {
    1: { h: [0.9, 1, 0.82], hd: [1.14, 1.1, 0.9], x: [1, 5, 7] },
    2: { h: [1, 1.15, 1.15], hd: [1.45, 0.9, 0.98], x: [2, 4, 5] },
    3: { h: [0.82, 1, 1], hd: [0.82, 0.9, 0.94], x: [0, 1, 4] },
    4: { h: [1, 1, 1], hd: [1.14, 0.82, 0.82], x: [1, 2, 5] },
    5: { h: [1, 1, 1], hd: [1.45, 0.98, 1.29], x: [2, 9, 4] },
    6: { h: [1, 0.82, 0.9], hd: [0.82, 0.67, 0.74], x: [2, 6, 6] },
    7: { h: [0.82, 0.66, 0.78], hd: [0.67, 0.98, 0.98], x: [2, 0, 0] },
    8: { h: [0.66, 1, 1], hd: [0.67, 0.82, 0.98], x: [0, 0, 1] },
    9: { h: [1, 1, 1.48], hd: [0.98, 0.82, 0.98], x: [1, 3, 3] },
    10: { h: [1.48, 1, 1.15], hd: [0.82, 0.67, 0.9], x: [1, 3, 3] },
    11: { h: [0.82, 1.1, 1.15], hd: [0.9, 0.94, 0.98], x: [0, 1, 1] },
    12: { h: [1, 1, 0.98], hd: [0.67, 0.74, 0.67], x: [5, 7, 9] },
    13: { h: [1.3, 1, 1], hd: [0.98, 0.67, 0.82], x: [1, 5, 7] },
    14: { h: [1.64, 0.9, 0.82], hd: [1.52, 0.82, 0.74], x: [0, 1, 0] },
    15: { h: [0.82, 0.74, 1.15], hd: [0.98, 0.43, 0.98], x: [0, 0, 1] },
    16: { h: [0.82, 1, 0.9], hd: [0.98, 0.98, 0.9], x: [0, 1, 2] },
    17: { h: [0.82, 1.06, 0.9], hd: [0.67, 0.82, 0.74], x: [0, 1, 4] },
    18: { h: [1.15, 1, 1.15], hd: [1.29, 0.98, 0.98], x: [1, 0, 0] },
    19: { h: [0.74, 1.19, 1], hd: [0.74, 1.14, 0.98], x: [0, 0, 2] },
    20: { h: [1.72, 0.82, 0.82], hd: [1.29, 0.98, 1.29], x: [9, 0, 0] },
    21: { h: [1, 0.9, 1], hd: [1.06, 0.98, 0.94], x: [0, 0, 1] },
    22: { h: [0.58, 1, 0.9], hd: [0.51, 0.82, 0.59], x: [0, 0, 0] },
    23: { h: [1, 1.23, 1], hd: [1.14, 1.29, 0.98], x: [1, 5, 7] },
    24: { h: [0.66, 1, 1], hd: [0.67, 1.45, 1.56], x: [0, 1, 1] },
    25: { h: [1, 1, 1.15], hd: [0.98, 1.1, 0.98], x: [3, 7, 8] },
    26: { h: [0.82, 1, 1], hd: [0.98, 0.98, 0.74], x: [2, 3, 3] },
    27: { h: [1, 1, 1.27], hd: [0.98, 0.74, 0.98], x: [4, 9, 9] },
    28: { h: [1, 0.9, 1], hd: [1.29, 0.98, 1.52], x: [1, 2, 4] },
    29: { h: [1, 1.23, 1], hd: [0.98, 1.06, 0.9], x: [0, 2, 4] },
    30: { h: [0.9, 1.15, 0.9], hd: [0.98, 1.14, 0.67], x: [0, 5, 1] },
    31: { h: [0.82, 1.48, 1], hd: [0.98, 1.14, 0.74], x: [3, 5, 8] },
    32: { h: [1, 0.82, 0.82], hd: [1.29, 0.9, 1.29], x: [0, 0, 1] },
    33: { h: [0.66, 1, 1], hd: [0.98, 0.98, 1.52], x: [0, 4, 5] },
    34: { h: [0.58, 0.66, 0.58], hd: [0.98, 0.98, 0.98], x: [0, 0, 1] }
  };
})(typeof window !== 'undefined' ? window : globalThis);
