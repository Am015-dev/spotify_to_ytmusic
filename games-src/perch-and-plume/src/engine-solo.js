// What the solo rival does with the add-on boxes, as printed: its token on the pair map (box x3), its cards for the garden and its goal counts (box x6).
// Facts: content/x3-solo.json; tests/solo-printed.js compares every number here with that file.
(function (root) {
  'use strict';
  var PAIR = { r: ['D+', 'E2-', 'P-', 'P+'] };   // the action card that joins its deck on the pair map
  // the map card, one line per round. c = the start corner, t = food, nest or other, h = the habitat; by the marks + - K, 0 = no mark
  var MAPCARD = [
    { c: { '+': 'top left', K: 'top right', 0: 'bottom left', '-': 'bottom right' }, t: { '+': 'food', '-': 'nest', K: 'other', 0: 'other' }, h: { '+': 'F', '-': 'G', K: 'W', 0: 'W' } },
    { c: { 0: 'top left', '+': 'top right', '-': 'bottom left', K: 'bottom right' }, t: { '+': 'other', '-': 'food', K: 'nest', 0: 'nest' }, h: { '+': 'W', '-': 'F', K: 'G', 0: 'G' } },
    { c: { '-': 'top left', 0: 'top right', K: 'bottom left', '+': 'bottom right' }, t: { '+': 'nest', '-': 'food', K: 'other', 0: 'other' }, h: { '+': 'G', '-': 'W', K: 'F', 0: 'F' } },
    { c: { K: 'top left', '-': 'top right', '+': 'bottom left', 0: 'bottom right' }, t: { '+': 'nest', '-': 'other', K: 'food', 0: 'food' }, h: { '+': 'G', '-': 'F', K: 'W', 0: 'W' } }];
  // the garden cards: [from, to] for each round, 1 = the space on the left, 0 = rain
  var GARDEN = { h01: [[5, 2]], h02: [[5, 4], [4, 3]], h03: [[1, 2], [1, 3], [1, 5]], h04: [[3, 1], 0, [4, 5], [2, 4]], h05: [0, [2, 5], 0, [5, 2]], h06: [[4, 3], [2, 1], [5, 1], 0], h07: [[4, 2], 0, [1, 4], [4, 1]],
    h08: [0, [2, 3], [5, 3], [3, 5]], h09: [[3, 4], [3, 2], [2, 1], [5, 1]], h10: [0, 0, 0, 0], 'h09-easy': [0, 0, 0, 0], 'h10-hard': [[3, 5], [2, 4], [4, 2], [1, 3]] };
  // its count for the goals of box x6; null = not known, such a goal is never drawn for that round
  var GOALS = { 'odd-points': [1, null, 4, null], 'even-points': [1, null, 4, null], 't-bee': [1, null, 4, null], 't-mango': [1, null, 4, null], 't-emerald': [1, null, 4, null], 't-topaz': [1, null, 4, null], 't-brilliant': [1, null, 4, null],
    't-points': [-1, null, 11, null], 'all-values': [1, null, 3, null], 'nest-room': [8, null, 20, null] };
  function goalOk(gid, r) { return !GOALS[gid] || GOALS[gid][r] != null; }
  function mark(s) { return /\+/.test(s) ? '+' : /-/.test(s) ? '-' : /K/.test(s) ? 'K' : 0; }   // a section the card does not have shows no mark
  function look(r, round, act) {   // the marks of the three other rounds, from the top: corner, then kind and habitat (after a draw only)
    var m = [0, 1, 2, 3].filter(function (k) { return k !== round; }).map(function (k) { return mark(r[k] || ''); }), c = MAPCARD[round], o = { corner: c.c[m[0]] };
    if (act === 'D') { o.type = c.t[m[1]]; o.hab = c.h[m[2]]; } return o;
  }
  function scan(corner) { var o = [], up = /bottom/.test(corner), left = /right/.test(corner); for (var y = 0; y < 6; y++) for (var x = 0; x < 6; x++) o.push((up ? 5 - y : y) * 6 + (left ? 5 - x : x)); return o; }
  function kindOf(k) { return /^(grub|seed|fish|berry|rodent)$/.test(k) ? 'food' : /^(bowl|cavity|ground|platform)$/.test(k) ? 'nest' : 'other'; }
  function token(G, seat, r, act, H) {   // where its token goes: {corner, type, hab, i}, i = -1 when nothing fits
    var o = look(r, G.round, act), m = G.pair.m, free = scan(o.corner).filter(function (j) { return m[j] == null; }), k = H.goal, fits;
    if (act === 'D') fits = function (j) { return H.PMAP[j][0] === o.hab && kindOf(H.PMAP[j][1]) === o.type; };
    else { var now = H.mapCount(G, seat, k); fits = function (j) { m[j] = seat; var v = H.mapCount(G, seat, k); m[j] = null; return k === 'fewBonus' ? v === now : v > now; }; }
    free = H.mapMine(G, seat).length < 15 ? free.filter(fits) : []; o.i = free.length ? free[0] : -1; return o;
  }
  function garden(lvl, round) {   // the 10 cards of this level that are still in its deck
    return ['h01', 'h02', 'h03'].slice(round).concat(['h04', 'h05', 'h06', 'h07', 'h08', lvl === 'easy' ? 'h09-easy' : 'h09', lvl === 'hard' ? 'h10-hard' : 'h10']);
  }
  function hum(G, p, H) {   // after each of its turns one garden card: a bird moves and its token goes up, once more on a marked step; a full track passes to the next
    var a = p.auto; if (!a.hd || !a.hd.length) a.hd = H.shuffle(G, garden(p.lvl, G.round));   // also for a game saved before these cards
    var l = GARDEN[a.hd.shift()][G.round] || null, gar = G.hb.gar, id = l && gar[l[0] - 1].pop(); if (!id) return { line: l };
    gar[l[1] - 1].push(id); if (!gar[l[0] - 1].length) H.fillGarden(G);
    var i = H.GROUPS.indexOf(H.B[id].g), pos = p.trk.pos, more = true, last = i;
    while (more && pos.some(function (n) { return n < 8; })) { while (pos[i] >= 8) i = (i + 1) % 5; pos[i]++; last = i; more = H.TRKS[p.trk.side][i].indexOf(pos[i]) >= 0; }
    return { line: l, id: id, g: H.GROUPS[last], to: pos[last] };
  }
  var S = { PAIR: PAIR, GARDEN: GARDEN, GOALS: GOALS, goalOk: goalOk, look: look, scan: scan, token: token, garden: garden, hum: hum };
  root.PPSOLO = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
