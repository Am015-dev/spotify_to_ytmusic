/* Wildmark scoring card sets B, C and D (set A lives in engine.js). G.cards = {bear:'a'|'b'|'c'|'d', ...}; WM.scoreAnimal(env, a, info, set).
   Patterns follow the rulebook summaries; B-D point tables were all checked (see rules-notes.md). */
(function () {
  var W = window.WM, DIRS = W.DIRS, k = W.k, pk = W.pk, nb = W.nb;
  W.SETS = ['a', 'b', 'c', 'd'];
  W.CARDSX = {
    bear: { b: { title: 'Bear Trios', rule: 'Each group of exactly 3 bears scores 10.' }, c: { title: 'Mixed Dens', rule: 'Groups of 1, 2 or 3 bears score 2, 5, 8; +3 for one of each size.' }, d: { title: 'Big Dens', rule: 'Groups of 2, 3 or 4 bears score 5, 8, 13.' },
      E: { title: 'Edge Bears', rule: 'Each bear with no bear beside it and a free space beside it scores 3.' }, F: { title: 'Bear Court', rule: 'Each group of 3 or more bears that touches all four other animals scores 12.' }, G: { title: 'Forest Dens', rule: 'Pairs of bears, one of them on forest. 1 to 4 pairs score 5, 12, 20, 29.' },
      P: { title: 'Same Size', rule: 'Groups of 1, 2, 3 or 4 bears score 2, 5, 9, 13 each. Only your best group size counts.' }, T: { title: 'Lone Fisher', rule: 'Bears beside a salmon and beside no other bear: 1 to 7 score 3, 6, 9, 13, 17, 22, 27.' } },
    elk: { P: { title: 'Matched Pairs', rule: 'Pairs of elk that all lie the same way (you get the best of the three directions). 1, 2, 3, 4 pairs score 5, 12, 20, 29.' }, b: { title: 'Elk Herds', rule: 'Shapes of 1, 2, 3 (triangle) or 4 (diamond) elk score 2, 5, 9, 13.' }, c: { title: 'Elk Meadow', rule: 'Any connected group of elk scores by size: 2, 4, 7, 10, 14, 18, 23, 28.' }, d: { title: 'Elk Rings', rule: 'Elk side by side around one space score by number: 2, 5, 8, 12, 16, 21.' },
      E: { title: 'Half Rings', rule: 'Groups of exactly 3 elk in a half ring. 1, 2, 3 groups score 10, 21, 33.' }, F: { title: 'Quiet Threes', rule: 'Each triangle of 3 elk scores 13, less 1 for each animal beside it.' }, G: { title: 'Meadow Herds', rule: 'Shapes of 1, 2, 3 (triangle) or 4 (diamond) elk with one on meadow score 3, 6, 10, 14.' } },
    salmon: { b: { title: 'Short Runs', rule: 'Salmon runs (each touching at most 2 salmon) of 1-5+: 2, 4, 9, 11, 17.' }, c: { title: 'Long Runs', rule: 'Only runs of 3, 4 or 5+ salmon score: 10, 12, 15.' }, d: { title: 'Busy Rivers', rule: 'Each run of 3 or more salmon scores 1 per salmon plus 1 per other animal touching it.' },
      E: { title: 'Zigzag Runs', rule: 'Runs in a zigzag of 1 to 6 salmon score 2, 5, 9, 13, 17, 21.' }, F: { title: 'Bear Runs', rule: 'Runs of 1 to 7 score 1, 3, 7, 10, 13, 17, 22, plus 1 for each bear beside the run.' }, G: { title: 'Home Water', rule: 'Runs of 1 to 5 score 2, 4, 7, 10, 14, plus 1 for each salmon on river.' },
      P: { title: 'Company', rule: 'Runs of 3 or more. Each group of another animal beside the run scores 1, 3, 5 for 1, 2, 3 of them.' } },
    hawk: { b: { title: 'Watching Hawks', rule: 'Lone hawks that see another hawk in a straight line: 2-8+ score 5, 9, 12, 16, 20, 24, 28. Only a hawk blocks the view.' }, c: { title: 'Sight Lines', rule: 'Each straight line between two hawks scores 3. Only another hawk blocks it.' }, d: { title: 'Hawk Pairs', rule: 'Pairs of hawks in line score 4, 7, 9 for 1, 2, 3+ kinds of animals between them.' },
      E: { title: 'Only You', rule: 'Each pair of hawks that see only each other, with a gap, scores 7.' }, F: { title: 'Fox Watch', rule: 'Hawks that see a fox over a gap. 1 to 7 score 2, 5, 8, 10, 16, 18, 25.' }, G: { title: 'Wide View', rule: 'Pairs of hawks with 3 or more lands between them. 1 to 4 pairs score 7, 14, 22, 30.' },
      P: { title: 'Open Sky', rule: 'Free spaces beside your hawks: 3, 6, 9, 12, 16, 20, 25, 30 score 2, 4, 7, 10, 14, 18, 22, 27.' }, T: { title: 'Two in Sight', rule: 'Hawks that see both an elk and a fox in a straight line: 1 to 7 score 3, 6, 9, 13, 17, 22, 27. Only a hawk blocks the view.' } },
    fox: { b: { title: 'Fox Pairs Seen', rule: 'Each fox: 3, 5, 7 for 1, 2, 3 kinds of animal pairs next to it (not foxes).' }, c: { title: 'Fox Favourite', rule: 'Each fox: 1 point per animal of the most common kind next to it (not foxes).' }, d: { title: 'Fox Dens', rule: 'Each pair of foxes: 5, 7, 9, 11 for 1-4 kinds of animal pairs around it (not foxes).' },
      E: { title: 'In the Crowd', rule: 'Each fox: 4 with animals on all six sides, 2 with four or five.' }, F: { title: 'Two Friends', rule: 'Each fox with exactly two kinds of animals beside it scores 4 (foxes count).' }, G: { title: 'Many Lands', rule: 'Each fox: 1 for each land that touches its tile.' },
      P: { title: 'One, Two, Three', rule: 'Each fox: 1 for a single animal beside it, 2 for a pair, 2 for three of a kind (not foxes). Four or more of a kind score nothing.' } }
  };
  // one shared card for all five animals: every connected group scores by size (f = family, i = the step between family and the normal cards)
  W.SHARED = { f: { title: 'Family Card', rule: 'Each group of the same animal scores 2, 5 or 9 for 1, 2 or 3+.', pts: [0, 2, 5, 9] }, i: { title: 'Middle Card', rule: 'Each group of the same animal scores 5, 8 or 12 for 2, 3 or 4+.', pts: [0, 0, 5, 8, 12] } };
  W.cardInfo = function (a, set) { return set === 'x' ? { title: 'Secret card', rule: 'A rival knows this card. It opens when that rival uses an acorn, or at the end.' } : !set || set === 'a' ? W.CARDS[a] : W.SHARED[set] || W.CARDSX[a][set]; };
  W.drawCards = function (rnd, X) { var o = {}; W.ANI.forEach(function (a) { var d = 'abcd' + (X && X.cards ? 'EFG' : '') + (X && X.promo && W.CARDSX[a].P ? 'P' : '') + (X && X.duo && W.CARDSX[a].T ? 'T' : ''); o[a] = d[Math.floor(rnd() * d.length)]; }); return o; };   // the normal game: one of the four cards per animal, extras join the draw
  W.sameCards = function (x) { var o = {}; W.ANI.forEach(function (a) { o[a] = x; }); return o; };
  function cells(env, a) { var o = []; for (var c in env) if (env[c].tok === a) o.push(c); return o; }
  function groups(env, a) { var seen = {}, out = []; cells(env, a).forEach(function (c) { if (seen[c]) return; var g = [], st = [c]; seen[c] = 1; while (st.length) { var x = st.pop(); g.push(x); nb(x).forEach(function (n) { if (!seen[n] && env[n] && env[n].tok === a) { seen[n] = 1; st.push(n); } }); } out.push(g); }); return out; }
  W.groups = groups;
  function tokAt(env, c, a) { return env[c] && env[c].tok === a; }
  function runs(env) { return groups(env, 'salmon').filter(function (g) { return g.every(function (x) { return nb(x).filter(function (y) { return tokAt(env, y, 'salmon'); }).length <= 2; }); }); }
  function sight(env, c) {   // hawks visible in straight lines (blocked only by the first hawk), with every cell passed (missing or not) in between
    var p = pk(c), out = [], hs = cells(env, 'hawk').map(pk);
    for (var d = 0; d < 6; d++) {   // the nearest hawk that lies on this line; only then the cells in between are listed
      var D = DIRS[d], far = 0;
      hs.forEach(function (h) { var n = D[0] ? (h[0] - p[0]) / D[0] : (h[1] - p[1]) / D[1]; if (n > 0 && n <= 30 && p[0] + n * D[0] === h[0] && p[1] + n * D[1] === h[1] && (!far || n < far)) far = n; });
      if (far) { var between = []; for (var s = 1; s < far; s++) between.push(k(p[0] + s * D[0], p[1] + s * D[1])); out.push({ c: k(p[0] + far * D[0], p[1] + far * D[1]), between: between }); }
    }
    return out;
  }
  function pairKinds(env, around, excl) {   // kinds with 2+ tokens among the cells
    var n = {}; around.forEach(function (y) { var t = env[y] && env[y].tok; if (t && t !== excl) n[t] = (n[t] || 0) + 1; }); return Object.keys(n).filter(function (t) { return n[t] >= 2; }).length;
  }
  // the best set of pairs in which every animal is used once: pairs [{a, b, v}] -> {v, pairs}
  function bestPairs(pairs) {
    var memo = {}, budget = 20000;
    var rec = function (rest) {
      if (!rest.length) return { v: 0, pairs: [] };
      var key = rest.map(function (x) { return x.a + '-' + x.b; }).join('|'); if (memo[key]) return memo[key];
      var x = rest[0], w = rec(rest.filter(function (y) { return y !== x && y.a !== x.a && y.b !== x.a && y.a !== x.b && y.b !== x.b; }));
      var best = { v: w.v + x.v, pairs: [x].concat(w.pairs) };
      if (--budget > 0) { var o = rec(rest.slice(1)); if (o.v > best.v) best = o; }   // past the budget: the best pair first (greedy)
      return (memo[key] = best);
    };
    return rec(pairs.filter(function (x) { return x.v > 0; }).sort(function (x, y) { return y.v - x.v; }));
  }
  // cards E, F, G (box x3), P (box x1) and T (box x2), in capitals: a small f is the Family card. Each returns points and fills lit
  function land(env, c, t) { return env[c].t.indexOf(t) >= 0; }
  function around(env, g) { var o = []; g.forEach(function (x) { nb(x).forEach(function (y) { if (env[y] && env[y].tok && g.indexOf(y) < 0 && o.indexOf(y) < 0) o.push(y); }); }); return o; }   // animals beside a group, each once
  function dirOf(a, b) { return nb(a).indexOf(b); }
  function zigzag(env, g) {   // the run bends left and right in turn by one step
    if (g.length < 3) return true; var ends = g.filter(function (x) { return nb(x).filter(function (y) { return g.indexOf(y) >= 0; }).length === 1; }); if (ends.length !== 2) return false;
    var p = [ends[0]], d = []; while (p.length < g.length) { var y = nb(p[p.length - 1]).filter(function (z) { return g.indexOf(z) >= 0 && p.indexOf(z) < 0; })[0]; d.push(dirOf(p[p.length - 1], y)); p.push(y); }
    return ((d[1] - d[0] + 6) % 6 === 1 || (d[0] - d[1] + 6) % 6 === 1) && d.every(function (x, i) { return x === d[i % 2]; });
  }
  function herds(g, val) {   // the best split of a group into single, pair, triangle, diamond; val(cells) = points
    var memo = {}, left = 20000, adj = function (x, y) { return dirOf(x, y) >= 0; };
    var go = function (rest) {
      if (!rest.length) return 0; var key = rest.join('|'); if (memo[key] != null) return memo[key]; if (--left < 0) return 0;
      var x = rest[0], o = rest.slice(1), minus = function (l) { return o.filter(function (z) { return l.indexOf(z) < 0; }); }, best = Math.max(0, val([x])) + go(o);
      o.forEach(function (y, i) { if (adj(x, y)) best = Math.max(best, val([x, y]) + go(minus([y])));
        o.slice(i + 1).forEach(function (z, j) { var t3 = adj(x, y) && adj(x, z) && adj(y, z); if (t3) best = Math.max(best, val([x, y, z]) + go(minus([y, z])));
          o.slice(i + j + 2).forEach(function (w) { var c4 = [x, y, z, w], n = 0; c4.forEach(function (p, a) { c4.slice(a + 1).forEach(function (q) { if (adj(p, q)) n++; }); }); if (n === 5) best = Math.max(best, val(c4) + go(minus([y, z, w]))); }); }); });
      return (memo[key] = best);
    };
    return go(g.slice().sort());
  }
  function seesFox(env, c) { var p = pk(c); return DIRS.some(function (D) { for (var s = 1; s <= 30; s++) { var y = env[k(p[0] + s * D[0], p[1] + s * D[1])]; if (y && y.tok === 'hawk') return false; if (y && y.tok === 'fox') return s > 1; } return false; }); }
  function sees(env, c, a) { var p = pk(c); return DIRS.some(function (D) { for (var s = 1; s <= 30; s++) { var y = env[k(p[0] + s * D[0], p[1] + s * D[1])]; if (y && y.tok === a) return true; if (y && y.tok === 'hawk') return false; } return false; }); }   // also right beside it
  var DUO = [0, 3, 6, 9, 13, 17, 22, 27];
  var EXTRA = {
    bearP: function (env, lit) { var by = {}, v = 0, best = 0; groups(env, 'bear').forEach(function (g) { (by[g.length] = by[g.length] || []).push(g); }); [2, 5, 9, 13].forEach(function (p, i) { var n = (by[i + 1] || []).length * p; if (n > v) { v = n; best = i + 1; } }); (by[best] || []).forEach(function (g) { g.forEach(function (c) { lit.push(c); }); }); return v; },
    bearT: function (env, lit) { var n = 0; cells(env, 'bear').forEach(function (c) { var y = nb(c); if (y.some(function (z) { return tokAt(env, z, 'salmon'); }) && !y.some(function (z) { return tokAt(env, z, 'bear'); })) { n++; lit.push(c); } }); return T(DUO, n); },
    hawkT: function (env, lit) { var h = cells(env, 'hawk').filter(function (c) { return sees(env, c, 'elk') && sees(env, c, 'fox'); }); h.forEach(function (c) { lit.push(c); }); return T(DUO, h.length); },
    bearE: function (env, lit) { var v = 0; cells(env, 'bear').forEach(function (c) { if (!nb(c).some(function (y) { return tokAt(env, y, 'bear'); }) && nb(c).some(function (y) { return !env[y]; })) { v += 3; lit.push(c); } }); return v; },
    bearF: function (env, lit) { var v = 0; groups(env, 'bear').forEach(function (g) { var o = {}; if (g.length < 3) return; around(env, g).forEach(function (y) { o[env[y].tok] = 1; }); if (Object.keys(o).length === 4) { v += 12; g.forEach(function (c) { lit.push(c); }); } }); return v; },
    bearG: function (env, lit) { var n = 0; groups(env, 'bear').forEach(function (g) { if (g.length === 2 && g.some(function (c) { return land(env, c, 'forest'); })) { n++; lit.push(g[0], g[1]); } }); return T([0, 5, 12, 20, 29], n); },
    elkE: function (env, lit) { var n = 0; groups(env, 'elk').forEach(function (g) { if (g.length !== 3) return; var m = g.filter(function (x) { return g.every(function (y) { return x === y || dirOf(x, y) >= 0; }); }); if (m.length !== 1) return;
      var o = g.filter(function (x) { return x !== m[0]; }), d = Math.abs(dirOf(m[0], o[0]) - dirOf(m[0], o[1])); if (d === 2 || d === 4) { n++; g.forEach(function (c) { lit.push(c); }); } }); return T([0, 10, 21, 33], n); },
    elkF: function (env, lit) { var v = 0; groups(env, 'elk').forEach(function (g) { var p = herds(g, function (l) { return l.length === 3 ? Math.max(0, 13 - around(env, l).length) : -99; }); if (p) { v += p; g.forEach(function (c) { lit.push(c); }); } }); return v; },
    elkG: function (env, lit) { var v = 0; groups(env, 'elk').forEach(function (g) { var p = herds(g, function (l) { return l.some(function (c) { return land(env, c, 'meadow'); }) ? [0, 3, 6, 10, 14][l.length] : -99; }); if (p) { v += p; g.forEach(function (c) { lit.push(c); }); } }); return v; },
    salmonE: function (env, lit) { var v = 0; runs(env).forEach(function (g) { if (zigzag(env, g)) { v += T([0, 2, 5, 9, 13, 17, 21], g.length); g.forEach(function (c) { lit.push(c); }); } }); return v; },
    salmonF: function (env, lit) { var v = 0; runs(env).forEach(function (g) { v += T([0, 1, 3, 7, 10, 13, 17, 22], g.length) + around(env, g).filter(function (y) { return env[y].tok === 'bear'; }).length; g.forEach(function (c) { lit.push(c); }); }); return v; },
    salmonG: function (env, lit) { var v = 0; runs(env).forEach(function (g) { v += T([0, 2, 4, 7, 10, 14], g.length) + g.filter(function (c) { return land(env, c, 'river'); }).length; g.forEach(function (c) { lit.push(c); }); }); return v; },
    salmonP: function (env, lit) { var v = 0; runs(env).forEach(function (g) { if (g.length < 3) return; var ar = around(env, g), seen = {}, p = 0;
      ar.forEach(function (c) { if (seen[c]) return; var n = 0, st = [c]; seen[c] = 1; while (st.length) { var x = st.pop(); n++; nb(x).forEach(function (y) { if (!seen[y] && ar.indexOf(y) >= 0 && env[y].tok === env[c].tok) { seen[y] = 1; st.push(y); } }); } p += T([0, 1, 3, 5], n); });
      if (p) { v += p; g.forEach(function (c) { lit.push(c); }); } }); return v; },
    hawkE: function (env, lit) { var v = 0, see = {}; cells(env, 'hawk').forEach(function (c) { see[c] = sight(env, c).filter(function (s) { return s.between.length; }).map(function (s) { return s.c; }); });
      for (var c in see) if (see[c].length === 1 && see[see[c][0]].length === 1 && c < see[c][0]) { v += 7; lit.push(c, see[c][0]); } return v; },
    hawkF: function (env, lit) { var h = cells(env, 'hawk').filter(function (c) { return seesFox(env, c); }); h.forEach(function (c) { lit.push(c); }); return T([0, 2, 5, 8, 10, 16, 18, 25], h.length); },
    hawkG: function (env, lit) { var ps = []; cells(env, 'hawk').forEach(function (x) { sight(env, x).forEach(function (s) { if (x > s.c) return; var o = {}; s.between.forEach(function (y) { if (env[y]) env[y].t.forEach(function (t) { o[t] = 1; }); }); if (Object.keys(o).length >= 3) ps.push({ a: x, b: s.c, v: 1 }); }); });
      var b = bestPairs(ps); b.pairs.forEach(function (x) { lit.push(x.a, x.b); }); return T([0, 7, 14, 22, 30], b.v); },
    hawkP: function (env, lit) { var o = {}; cells(env, 'hawk').forEach(function (c) { nb(c).forEach(function (y) { if (!env[y]) { o[y] = 1; if (lit.indexOf(c) < 0) lit.push(c); } }); }); var n = Object.keys(o).length, v = 0; [[3, 2], [6, 4], [9, 7], [12, 10], [16, 14], [20, 18], [25, 22], [30, 27]].forEach(function (x) { if (n >= x[0]) v = x[1]; }); return v; },
    foxE: function (env, lit) { var v = 0; cells(env, 'fox').forEach(function (c) { var n = around(env, [c]).length, p = n === 6 ? 4 : n >= 4 ? 2 : 0; if (p) { v += p; lit.push(c); } }); return v; },
    foxF: function (env, lit) { var v = 0; cells(env, 'fox').forEach(function (c) { var o = {}; around(env, [c]).forEach(function (y) { o[env[y].tok] = 1; }); if (Object.keys(o).length === 2) { v += 4; lit.push(c); } }); return v; },
    foxG: function (env, lit) { var v = 0; cells(env, 'fox').forEach(function (c) { var n = W.foxLands(env, c); if (n) { v += n; lit.push(c); } }); return v; },
    elkP: function (env, lit) {   // disjoint neighbouring pairs, all along one of the three directions; the best direction
      var best = [];
      [0, 1, 2].forEach(function (d) {
        var used = {}, got = [];
        cells(env, 'elk').forEach(function (c) { if (tokAt(env, nb(c)[d + 3], 'elk')) return; for (var x = c; tokAt(env, x, 'elk'); x = nb(x)[d]) { var y = nb(x)[d]; if (!used[x] && tokAt(env, y, 'elk')) { used[x] = used[y] = 1; got.push([x, y]); } } });
        if (got.length > best.length) best = got;
      });
      best.slice(0, 4).forEach(function (p) { lit.push(p[0], p[1]); });
      return T([0, 5, 12, 20, 29], best.length);
    },
    foxP: function (env, lit) { var v = 0; cells(env, 'fox').forEach(function (c) { var o = {}, h = {}; around(env, [c]).forEach(function (y) { if (env[y].tok !== 'fox') o[env[y].tok] = (o[env[y].tok] || 0) + 1; }); for (var a in o) h[o[a]] = 1; var p = (h[1] ? 1 : 0) + (h[2] ? 2 : 0) + (h[3] ? 2 : 0); if (p) { v += p; lit.push(c); } }); return v; }
  };
  W.foxLands = function (env, c) { var o = {}; nb(c).forEach(function (y, d) { if (env[y]) o[W.edgeT(env[y], (d + 3) % 6)] = 1; }); return Object.keys(o).length; };
  var T = function (tab, i) { return tab[Math.max(0, Math.min(i, tab.length - 1))]; };
  W.scoreX = function (env, a, set, info) {
    var v = 0, lit = [];
    if (EXTRA[a + set]) v = EXTRA[a + set](env, lit);
    else if (W.SHARED[set]) groups(env, a).forEach(function (g) { var p = T(W.SHARED[set].pts, g.length); if (p) { v += p; lit = lit.concat(g); } });
    else if (a === 'bear') {
      var gs = groups(env, 'bear'), sz = {};
      gs.forEach(function (g) { var n = g.length, p = 0;
        if (set === 'b' && n === 3) p = 10; if (set === 'c' && n <= 3) { p = [0, 2, 5, 8][n]; sz[n] = 1; } if (set === 'd' && n >= 2 && n <= 4) p = [0, 0, 5, 8, 13][n];
        if (p) { v += p; lit = lit.concat(g); } });
      if (set === 'c' && sz[1] && sz[2] && sz[3]) v += 3;
    } else if (a === 'elk') {
      groups(env, 'elk').forEach(function (g) {
        var n = g.length, p = 0;
        if (set === 'c') p = T([0, 2, 4, 7, 10, 14, 18, 23, 28], n);
        else if (set === 'b') {   // exact: split the group into singles / pairs / triangles / diamonds for the best total
          var tab = [0, 2, 5, 9, 13], bm = {}, adj = function (x, y) { return nb(x).indexOf(y) >= 0; }, bb = 20000;
          var bestB = function (rest) {
            if (!rest.length) return 0; var key = rest.join('|'); if (bm[key] != null) return bm[key];
            if (--bb < 0) return rest.length * 2;
            var x = rest[0], others = rest.slice(1), best = tab[1] + bestB(others), minus = function (arr, set2) { return arr.filter(function (z) { return set2.indexOf(z) < 0; }); };
            others.forEach(function (y) { if (!adj(x, y)) return; best = Math.max(best, tab[2] + bestB(minus(others, [y])));
              others.forEach(function (z) { if (z === y || !adj(x, z) || !adj(y, z)) return; best = Math.max(best, tab[3] + bestB(minus(others, [y, z])));
                others.forEach(function (w) { if (w === y || w === z || [x, y, z].filter(function (m) { return adj(m, w); }).length < 2) return; best = Math.max(best, tab[4] + bestB(minus(others, [y, z, w]))); }); }); });
            return (bm[key] = best);
          };
          p = bestB(g.slice().sort());
        } else if (set === 'd') {   // the largest set of the group's elk that all touch one common space
          // exact: a formation is 1-6 elk side by side on the ring around one space; every elk is in one formation
          var dt = [0, 2, 5, 8, 12, 16, 21], dm = {}, left = 20000;
          var arcs = function (x, has) {   // every formation that holds elk x
            var out = [[x]], px = pk(x);
            for (var d = 0; d < 6; d++) {   // the centre lies in direction d of x; walk the ring from x both ways
              var cx = px[0] + DIRS[d][0], cy = px[1] + DIRS[d][1], at = function (n) { var e = DIRS[((d + 3 + n) % 6 + 6) % 6]; return k(cx + e[0], cy + e[1]); }, f = 0, b = 0;
              while (f < 5 && has[at(f + 1)]) f++; while (b < 5 && has[at(-b - 1)]) b++;
              for (var i0 = 0; i0 <= b; i0++) for (var i1 = 0; i1 <= f && i0 + i1 < 6; i1++) if (i0 + i1) { var arc = []; for (var n0 = -i0; n0 <= i1; n0++) arc.push(at(n0)); out.push(arc); }
            }
            return out;
          };
          var bestD = function (rest) {
            if (!rest.length) return 0; var key = rest.join('|'); if (dm[key] != null) return dm[key]; if (--left < 0) return rest.length * 2;
            var has = {}, best = 0; rest.forEach(function (y) { has[y] = 1; });
            arcs(rest[0], has).forEach(function (arc) { best = Math.max(best, dt[arc.length] + bestD(rest.filter(function (y) { return arc.indexOf(y) < 0; }))); });
            return (dm[key] = best);
          };
          p = bestD(g.slice().sort());
        }
        if (p) { v += p; lit = lit.concat(g); }
      });
    } else if (a === 'salmon') {
      runs(env).forEach(function (g) { var n = g.length, p = 0;
        if (set === 'b') p = T([0, 2, 4, 9, 11, 17], n); if (set === 'c') p = n >= 3 ? T([0, 0, 0, 10, 12, 15], n) : 0;
        if (set === 'd' && n >= 3) { var ad = {}; g.forEach(function (x) { nb(x).forEach(function (y) { if (env[y] && env[y].tok && env[y].tok !== 'salmon') ad[y] = 1; }); }); p = n + Object.keys(ad).length; }
        if (p) { v += p; lit = lit.concat(g); } });
    } else if (a === 'hawk') {
      var hs = cells(env, 'hawk');
      if (set === 'b') { var q = hs.filter(function (x) { return !nb(x).some(function (y) { return tokAt(env, y, 'hawk'); }) && sight(env, x).some(function (s) { return s.between.length > 0; }); }); lit = q; v = q.length >= 2 ? T([0, 0, 5, 9, 12, 16, 20, 24, 28], q.length) : 0; }
      if (set === 'c') { var seen = {}; hs.forEach(function (x) { sight(env, x).forEach(function (s) { var key = [x, s.c].sort().join('|'); if (!seen[key] && s.between.length) { seen[key] = 1; v += 3; lit.push(x, s.c); } }); }); }
      if (set === 'd') { var pairs = []; hs.forEach(function (x) { sight(env, x).forEach(function (s) { if (x < s.c && s.between.length) { var kinds = {}; s.between.forEach(function (y) { var t = env[y] && env[y].tok; if (t) kinds[t] = 1; }); pairs.push({ a: x, b: s.c, v: T([0, 4, 7, 9], Object.keys(kinds).length) }); } }); });
        var bp = bestPairs(pairs); v = bp.v; bp.pairs.forEach(function (x) { lit.push(x.a, x.b); }); }
    } else if (a === 'fox') {
      var fx = cells(env, 'fox');
      if (set === 'b' || set === 'c') fx.forEach(function (x) { var p = 0, ar = nb(x);
        if (set === 'b') p = T([0, 3, 5, 7], pairKinds(env, ar, 'fox'));
        else { var n = {}; ar.forEach(function (y) { var t = env[y] && env[y].tok; if (t && t !== 'fox') n[t] = (n[t] || 0) + 1; }); for (var t in n) p = Math.max(p, n[t]); }
        if (p) { v += p; lit.push(x); } });
      if (set === 'd') { var fp = []; fx.forEach(function (x) { nb(x).forEach(function (y) { if (x < y && tokAt(env, y, 'fox')) { var ar = nb(x).concat(nb(y)).filter(function (z) { return z !== x && z !== y; }); ar = ar.filter(function (z, i) { return ar.indexOf(z) === i; }); fp.push({ a: x, b: y, v: T([0, 5, 7, 9, 11], pairKinds(env, ar, 'fox')) }); } }); });
        var bf = bestPairs(fp); v = bf.v; bf.pairs.forEach(function (x) { lit.push(x.a, x.b); }); }
    }
    if (info) info.lit = lit;
    return v;
  };
})();
