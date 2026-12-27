// walls.js: walls that run along the side two touching spaces share. No DOM. Loads after pubrules.js, before engine.js, which asks here for neighbours, distance and sight.
// The map file says it all: `zones` names the room of every space, and two touching spaces of different rooms have a wall between them (a door, ' ' or '0', has none).
// `cross: { from, to, cost }` = marks: any figure may walk from a space marked `from` to one marked `to` for that many moves. `pairs: ['row,col row,col']` = a thing on two spaces (figure: pos and pos2).
(function (g) {
  'use strict';
  var D = g.WDD, W = g.WDR, S3 = Math.sqrt(3), C = {};
  function px(k) { var p = g.WD.P(k); return [S3 * (p[0] + p[1] / 2), 1.5 * p[1]]; }
  // walls never change: worked out once per adventure. { nb: free neighbours by space, cut: 'a>b' both ways, seg: wall lines in map units }
  function walls(G) {
    if (!G.walled) return null; if (C[G.sc]) return C[G.sc];
    var s = D.SCEN[G.sc], E = g.WD, z = {}, w = { nb: {}, cut: {}, seg: [] };
    s.zones.forEach(function (row, r) { for (var c = 0; c < row.length; c++) if (row[c] !== ' ' && row[c] !== '0') z[E.K(c - (r - (r & 1)) / 2, r)] = row[c]; });
    Object.keys(z).forEach(function (a) {
      var l = E.nb(a), free = l.filter(function (b) { return !z[b] || z[b] === z[a]; }); if (free.length === 6) return; w.nb[a] = free;
      l.forEach(function (b) { if (free.indexOf(b) >= 0) return; w.cut[a + '>' + b] = 1; if (a > b) return; var A = px(a), B = px(b), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = (B[1] - A[1]) / (2 * S3), dy = (A[0] - B[0]) / (2 * S3); w.seg.push({ a: a, b: b, l: [mx - dx, my - dy, mx + dx, my + dy] }); });
    });
    return (C[G.sc] = w);
  }
  W.walls = function (G) { var w = walls(G); return w ? w.seg : []; };
  W.nb = function (G, k, l) { var w = walls(G); return (w && w.nb[k] || l).slice(); };
  W.cut = function (G, a, b) { var w = walls(G); return !!(w && w.cut[a + '>' + b]); };
  // does the line from one point to another touch a wall?
  W.crosses = function (G, x1, y1, x2, y2) {
    var w = walls(G); if (!w) return false; var side = function (ax, ay, bx, by, x, y) { return (bx - ax) * (y - ay) - (by - ay) * (x - ax); };
    return w.seg.some(function (s) { var q = s.l; return side(x1, y1, x2, y2, q[0], q[1]) * side(x1, y1, x2, y2, q[2], q[3]) <= 0 && side(q[0], q[1], q[2], q[3], x1, y1) * side(q[0], q[1], q[2], q[3], x2, y2) <= 0; });
  };
  // where a walk may go on from k: the neighbours, and over a marked crossing. back = where it may have come from
  function gaps(G, n) { return Object.keys(G.hex).filter(function (k) { return G.hex[k].gap === n; }); }
  W.steps = function (G, k, back) { var l = g.WD.nb(k, G), h = G.hex[k]; return h && h.gap === (back ? 2 : 1) ? l.concat(gaps(G, back ? 1 : 2)) : l; };
  W.toll = function (G, a, b) { return (G.hex[a] || {}).gap === 1 && G.hex[b].gap === 2 ? D.SCEN[G.sc].cross.cost : 0; };
  // the space of a thing on two spaces that is nearer to k
  W.at = function (G, k, o) { return o.pos2 && k && g.WD.rdist(G, k, o.pos2) < g.WD.rdist(G, k, o.pos) ? o.pos2 : o.pos; };
})(typeof window !== 'undefined' ? window : globalThis);
