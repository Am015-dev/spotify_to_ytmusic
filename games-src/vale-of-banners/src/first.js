/* Vale of Banners first game, the pure part (page: stages.js): one real game for two against the easy neighbour, two seasons of five rounds, in four stages.
   Only what is taught is arranged, by swapping tiles that are in the game anyway: the building on stall 1, two equal crates, and my dice in stages 1 to 3. */
(function (V) {
  var LAST = 3, STAGES = 4, SEASONS = 2;   /* LAST = the last stage that explains something */
  function key() {   /* the first field: the smallest one that touches the castle, so two dice can close it */
    var home = V.CELLS[V.HOME], best = null;
    home.nb.forEach(function (c) { var r = V.REGIONS[V.CELLS[c].reg]; if (V.CELLS[c].col === 'castle') return; if (!best || r.cells.length < V.REGIONS[best.reg].cells.length) best = V.CELLS[c]; });
    return best;
  }
  function newGame(seed, rival) {
    var G = V.newGame({ n: 2, seed: seed, phases: SEASONS, seats: [{ name: 'You', human: true }, { name: rival || 'Tobin', ai: 'easy' }] });
    var a = G.P[0], b = G.P[1], c = key(), w = [a.workers, b.workers].sort(); a.arr = 99; b.arr = Math.min(b.arr, 98); G.order = [0, 1]; G.ti = 0;
    a.workers = w[0]; b.workers = w[1];   /* I begin, so I have the first player's worker */
    var t = G.depots[1][0];   /* stall 1 shows an Inn: it changes places with the one that lay there */
    if (t.k !== 'inn') [G.bag.bld].concat([2, 3, 4, 5, 6].map(function (d) { return G.depots[d]; })).some(function (l) { var i = l.findIndex(function (x) { return x && x.k === 'inn'; }); if (i < 0) return false; G.depots[1][0] = l[i]; l[i] = t; return true; });
    var gs = V.goodsTypes(a); if (gs.length === 3) { var at = G.gbag.indexOf(gs[0]); G.gbag[at] = gs[2]; a.goods[gs[0]]++; delete a.goods[gs[2]]; }   /* two crates of one kind */
    a.dice = [1, c.num]; return G;
  }
  /* ---- what the board offers me now ---- */
  function stall(G, t) { for (var d = 1; d <= 6; d++) if (G.depots[d].some(function (x) { return x && x.t === t; })) return d; return 0; }
  function spots(p, tile) { return V.placeTargets(p, tile, 0).map(function (c) { return V.mapOf(p).CELLS[c]; }); }
  function stored(p, t) { return p.store.find(function (x) { return x.t === t; }); }
  function most(p) { return V.goodsTypes(p).sort(function (x, y) { return p.goods[y] - p.goods[x] || x - y; })[0] || 0; }
  /* my dice at the start of my turn. Nothing to arrange = the real roll stays. turn = my turns already played in this stage */
  function deal(G, stage, turn) {
    var p = G.P[0], c = key(), i, d, s, o; if (stage > LAST || p.used[0] || p.used[1] || G.over) return;
    function set(a, b) { if (a) p.dice[0] = a; if (b) p.dice[1] = b; }
    var inn = G.depots[1].some(function (x) { return x && x.k === 'inn'; });
    if (!p.estate[c.i] && (stored(p, 'bld') || inn) && stage < 3) return set(stored(p, 'bld') ? 0 : 1, c.num);
    if (stage === 1) {   /* one die takes a tile, the other builds it */
      for (i = 0, o = ['mine', 'pas', 'ship', 'know', 'bld']; i < o.length; i++) for (d = 1; d <= 6; d++) for (s = 0; s < G.depots[d].length; s++) {
        var t = G.depots[d][s], n = t && t.t === o[i] && spots(p, t).filter(function (x) { return x.num !== d; })[0]; if (n) return set(d, n.num);
      }
    } else if (stage === 2) {   /* a die for the castle's stall, the other one step from its space */
      var has = stored(p, 'castle'), v = has ? 0 : stall(G, 'castle'), to = spots(p, { t: 'castle' })[0]; if (!to || !has && !v) return;
      var w = p.workers < 1 ? to.num : to.num === 1 ? 2 : to.num - 1; if (w === v && p.workers) w = to.num % 6 + 1; set(v, w);
    } else {   /* a die for my crates, a die for the barge; later also for animals */
      var ship = stored(p, 'ship'), sp = ship && spots(p, ship)[0], b = sp ? sp.num : !ship && stall(G, 'ship'), g = most(p), pas = stall(G, 'pas'); if (turn === 0) set(g, b); else set(b, b === pas ? 0 : pas);
    }
  }
  /* the easy neighbour, but he leaves me the tiles I am about to be taught with */
  function guarded(G, stage) {
    var p = G.P[0], out = [], ships = [], d, s, t, c = key();
    for (d = 1; d <= 6; d++) for (s = 0; s < G.depots[d].length; s++) { t = G.depots[d][s]; if (!t) continue;
      if (stage <= 2 && t.t === 'castle' || stage <= 2 && d === 1 && t.k === 'inn' && !p.estate[c.i] && !stored(p, 'bld')) out.push([d, s]); if (t.t === 'ship') ships.push([d, s]); }
    if (stage <= LAST && ships.length === 1 && !p.pos && !stored(p, 'ship')) out.push(ships[0]);
    return out;
  }
  function rival(G, stage) { var c = V.clone(G); guarded(G, stage || 1).forEach(function (x) { c.depots[x[0]][x[1]] = null; }); return V.aiMove(c, 'easy'); }
  function keeps(p) { return V.keepCells(p).length - 1; }   /* castles I built myself */
  function over(G, stage, turns) { return stage === 1 ? turns >= 2 : stage === 2 ? turns >= 1 && keeps(G.P[0]) > 0 || turns >= 2 : stage === LAST && G.phase > 0; }
  V.FIRST = { LAST: LAST, STAGES: STAGES, key: key, newGame: newGame, deal: deal, rival: rival, guarded: guarded, over: over, keeps: keeps, most: most, stored: stored, spots: spots };
})(VB);
if (typeof module !== 'undefined') module.exports = VB;
