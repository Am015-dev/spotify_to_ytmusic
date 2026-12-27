/* Vale of Banners: what the player plans with. Facts only, never the best move (playbook 3.12, 3.13). Pure functions on G; node + page.
   fields = open regions, race = colours, goals = my lore tiles, wishes = tiles a rival would take after me, stakes = the sentence of the turn. */
(function (V) {
  V.colWord = function (c) { return V.COLNAME[c].toLowerCase(); };
  V.colN = function (c, n) { return V.colWord(c) + (c === 'know' ? n === 1 ? ' tile' : ' tiles' : n === 1 ? '' : 's'); };   /* 1 mine, 2 mines, 2 lore tiles */
  /* every region that still has empty spaces: what is missing, what closing it brings now and next season */
  V.fields = function (G, s) {
    var p = G.P[s], ph = Math.min(4, G.phase);
    var M = V.mapOf(p); return M.REGIONS.map(function (r) {
      var left = r.cells.filter(function (c) { return !p.estate[c]; }), size = r.cells.length, base = V.fieldPts(p, r);
      return { id: r.id, col: r.col, size: size, have: size - left.length, left: left, now: base + V.PHASE_BONUS[ph], next: G.phase + 1 < G.nPhases ? base + V.PHASE_BONUS[ph + 1] : 0,
        reach: left.some(function (c) { return M.CELLS[c].nb.some(function (n) { return p.estate[n]; }); }) };
    }).filter(function (f) { return f.left.length; });
  };
  /* the fields worth talking about: I can build there now; fewest missing first, then most points */
  V.openFields = function (G, s) {
    return V.fields(G, s).filter(function (f) { return f.reach; }).sort(function (a, b) { return a.left.length - b.left.length || b.now - a.now; });
  };
  V.race = function (G, s) {
    var bonus = V.COLOUR_BONUS[Math.max(2, G.n)];
    var all = V.mapOf(G.P[s]).COLCOUNT; return Object.keys(all).map(function (col) {
      var n = function (q) { if (G.P[q].stew) return G.P[q].stew.board[col].length; var k = 0; for (var c in G.P[q].estate) if (V.mapOf(G.P[q]).CELLS[c].col === col) k++; return k; }, riv = null;
      for (var i = 0; i < G.n; i++) if (i !== s && !(G.t9 && i % 2 === s % 2)) { var k = n(i); if (!riv || k > riv.n) riv = { s: i, n: k }; }
      return { col: col, total: all[col], me: n(s), rival: riv, prize: G.x10 ? 0 : bonus[G.colTaken[col] || 0] || 0, done: !!G.P[s].colDone[col] };
    });
  };
  /* my lore tiles: what each does, and for the end scrolls what it is worth on the table as it lies */
  V.goals = function (G, s) {
    var p = G.P[s], all = V.endBreakdown(G, p).lore, out = [];
    for (var c in p.estate) {
      var t = p.estate[c]; if (t.t !== 'know') continue; var e = V.KNOWBY[t.k].e, val = null;
      if (e.indexOf('end:') === 0) { var know = Object.assign({}, p.know); delete know[e]; val = all - V.endBreakdown(G, Object.assign({}, p, { know: know })).lore; }
      out.push({ t: t, text: V.KNOWBY[t.k].text, val: val });
    }
    return out;
  };
  /* rivals who play after me this round have rolled already: the tiles they would take if I leave everything as it is. {tileId: seat} */
  V.wishes = function (G) {
    var out = {}; if (G.over) return out;
    for (var k = G.ti + 1; k < G.n; k++) {
      var s = G.order[k], c = V.fclone(G), n = 0; if (G.P[s].stew) continue; c.ti = k; c.pend = [];
      while (!c.over && V.actor(c) === s && n++ < 12) {
        var m = V.aiMove(c, 'normal'); if (!m || m.k === 'end') break;
        var t = m.k === 'take' || m.k === 'grab' ? c.depots[m.v][m.slot] : m.k === 'buy' ? V.buyTile(c, m) : null; if (t && out[t.id] == null) out[t.id] = s;
        V.performMove(c, m);
      }
    }
    return out;
  };
  function pts(n) { return n + (n === 1 ? ' point' : ' points'); }
  /* true sentences about what is at stake now, most pressing first; k = kind, so the next turn can pick another one */
  V.stakes = function (G, s) {
    var L = [], p = G.P[s], add = function (k, t) { L.push({ k: k, t: t }); }, last = G.nRounds || 5, F = V.openFields(G, s);
    if (G.phase === G.nPhases - 1 && G.round >= last - 1) add('last', 'Last round. Silver, crates and workers count now.');
    F.filter(function (f) { return f.left.length === 1; }).slice(0, 2).forEach(function (f) { add('one' + f.id, 'One more ' + V.colN(f.col, 1) + ' closes a field for ' + pts(f.now) + '.'); });
    if (G.phase < G.nPhases - 1 && G.round >= last - 2) add('season', 'A full field pays ' + V.PHASE_BONUS[G.phase] + ' extra now, ' + V.PHASE_BONUS[G.phase + 1] + ' next season.');
    V.race(G, s).forEach(function (r) {
      if (!r.prize || r.done || !r.rival) return; var a = r.total - r.me, b = r.total - r.rival.n;
      if (b > 0 && b <= 2 && a > 0) add('race' + r.col, G.seats[r.rival.s].name + ' needs ' + b + ' more ' + V.colN(r.col, b) + ' for the colour bonus.');
      else if (a > 0 && a <= 2) add('race' + r.col, 'You need ' + a + ' more ' + V.colN(r.col, a) + ' for the colour bonus.');
    });
    V.goodsTypes(p).forEach(function (g) { if (p.goods[g] >= 2) add('sell' + g, 'A ' + g + ' sells your ' + p.goods[g] + ' ' + V.GOODS[g] + ' for ' + pts(V.saleVP(G, p, p.goods[g])) + '.'); });
    F.filter(function (f) { return f.left.length === 2; }).slice(0, 2).forEach(function (f) { add('two' + f.id, 'Two more ' + V.colN(f.col, 2) + ' close a field for ' + pts(f.now) + '.'); });
    if (p.store.length >= V.cap(p)) add('full', 'Your storage is full: build before you take.');
    F.filter(function (f) { return f.left.length > 2 && f.have; }).slice(0, 1).forEach(function (f) { add('big' + f.id, 'The big ' + V.colWord(f.col) + ' field pays ' + f.now + ', ' + f.left.length + ' tiles missing.'); });
    F.filter(function (f) { return f.left.length > 2 && !f.have; }).slice(0, 1).forEach(function (f) { add('new' + f.id, 'Next to you: a ' + V.colWord(f.col) + ' field of ' + f.size + ' for ' + pts(f.now) + '.'); });
    if (!L.length) add('sum', 'Close fields early: the season bonus shrinks.');
    return L;
  };
})(VB);
if (typeof module !== 'undefined') module.exports = VB;
