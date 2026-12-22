/* Wildmark scoring card sets B, C and D (set A lives in engine.js). G.cards = {bear:'a'|'b'|'c'|'d', ...}; WM.scoreAnimal(env, a, info, set).
   Patterns follow the rulebook summaries; B-D point tables were all checked (see rules-notes.md). */
(function () {
  var W = window.WM, DIRS = W.DIRS, k = W.k, pk = W.pk, nb = W.nb;
  W.SETS = ['a', 'b', 'c', 'd'];
  W.CARDSX = {
    bear: { b: { title: 'Bear Trios', rule: 'Each group of exactly 3 bears scores 10.' }, c: { title: 'Mixed Dens', rule: 'Groups of 1, 2 or 3 bears score 2, 5, 8; +3 for one of each size.' }, d: { title: 'Big Dens', rule: 'Groups of 2, 3 or 4 bears score 5, 8, 13.' } },
    elk: { b: { title: 'Elk Herds', rule: 'Shapes of 1, 2, 3 (triangle) or 4 (diamond) elk score 2, 5, 9, 13.' }, c: { title: 'Elk Meadow', rule: 'Any connected group of elk scores by size: 2, 4, 7, 10, 14, 18, 23, 28.' }, d: { title: 'Elk Rings', rule: 'Elk side by side around one space score by number: 2, 5, 8, 12, 16, 21.' } },
    salmon: { b: { title: 'Short Runs', rule: 'Salmon runs (each touching at most 2 salmon) of 1-5+: 2, 4, 9, 11, 17.' }, c: { title: 'Long Runs', rule: 'Only runs of 3, 4 or 5+ salmon score: 10, 12, 15.' }, d: { title: 'Busy Rivers', rule: 'Each run of 3 or more salmon scores 1 per salmon plus 1 per other animal touching it.' } },
    hawk: { b: { title: 'Watching Hawks', rule: 'Lone hawks that see another hawk in a straight line: 2-8+ score 5, 9, 12, 16, 20, 24, 28. Only a hawk blocks the view.' }, c: { title: 'Sight Lines', rule: 'Each straight line between two hawks scores 3. Only another hawk blocks it.' }, d: { title: 'Hawk Pairs', rule: 'Pairs of hawks in line score 4, 7, 9 for 1, 2, 3+ kinds of animals between them.' } },
    fox: { b: { title: 'Fox Pairs Seen', rule: 'Each fox: 3, 5, 7 for 1, 2, 3 kinds of animal pairs next to it (not foxes).' }, c: { title: 'Fox Favourite', rule: 'Each fox: 1 point per animal of the most common kind next to it (not foxes).' }, d: { title: 'Fox Dens', rule: 'Each pair of foxes: 5, 7, 9, 11 for 1-4 kinds of animal pairs around it (not foxes).' } }
  };
  // one shared card for all five animals: every connected group scores by size (f = family, i = the step between family and the normal cards)
  W.SHARED = { f: { title: 'Family Card', rule: 'Each group of the same animal scores 2, 5 or 9 for 1, 2 or 3+.', pts: [0, 2, 5, 9] }, i: { title: 'Middle Card', rule: 'Each group of the same animal scores 5, 8 or 12 for 2, 3 or 4+.', pts: [0, 0, 5, 8, 12] } };
  W.cardInfo = function (a, set) { return !set || set === 'a' ? W.CARDS[a] : W.SHARED[set] || W.CARDSX[a][set]; };
  W.drawCards = function (rnd) { var o = {}; W.ANI.forEach(function (a) { o[a] = 'abcd'[Math.floor(rnd() * 4)]; }); return o; };   // the normal game: one of the four cards per animal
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
  var T = function (tab, i) { return tab[Math.max(0, Math.min(i, tab.length - 1))]; };
  W.scoreX = function (env, a, set, info) {
    var v = 0, lit = [];
    if (W.SHARED[set]) groups(env, a).forEach(function (g) { var p = T(W.SHARED[set].pts, g.length); if (p) { v += p; lit = lit.concat(g); } });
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
