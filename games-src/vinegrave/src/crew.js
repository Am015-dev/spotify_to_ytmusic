/* The rival crew of a game played alone: its tiles, what it takes, its climb (night and day temples too), and the goals of the add-on. No goods, no Dread.
   V.crew(E) -> its functions; E = the engine functions it uses, E.ST = the stories (set when they are ready). */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./cards-x8.js') : root.VD;
  V.crew = function (E) {
    var shuf = E.shuf, log = E.log, nm = E.nm, snake = E.snake, setz = E.setz, rival5 = E.rival5, vpAt = E.vpAt, score7 = E.score7, refillRow = E.refillRow, card = E.card, known = E.known, nextRow = E.nextRow, glassVP = E.glassVP;
    // ------------------------------------------------------------ the rival crew (alone): blocks places, takes cards, climbs. No goods, no Dread.
    function rvOf(id) { return V.RIVAL.concat(V.RIVALX).filter(function (c) { return c.id === id; })[0]; }
    function rivalDeal(G) { G.rival.deck = E.ST.on(G) ? E.ST.tiles(G) : shuf(G, V.RIVAL.map(function (c) { return c.id; }).concat(V.bd(G).dark ? 'rv-night' : V.bd(G).day ? 'rv-day' : [])); G.rival.played = []; }
    function rivalTrack(G) { var R = G.rival; return glassVP(G, -2, R.row, R.rs) + (R.lan ? vpAt(G, 'g', R.lan.r, R.lan.n) : 0) + (R.note ? vpAt(G, 'n', R.note, R.ns) : 0); }
    function rivalScore(G) { var R = G.rival; return R.vp + rivalTrack(G) + (V.bd(G).dark ? score7(G, -2).up : 0) + (fierce(R, 'rv-scout') ? R.ni : 0); }
    function fierce(R, id) { return !!R.fierce && R.fierce.indexOf(id) >= 0; }
    // ---- solo add-on: the crew's goals of this round. The first who does the thing turns the card over; the crew takes a tile worth 2 for it
    function goalDeal(G) {
      var D = shuf(G, V.GOALS.map(function (g) { return g.id; })), did = G.goalPre || [], ok = D.filter(function (id) { return did.indexOf(id) < 0; }); G.goals = ok.slice(0, G.goalN).map(function (id, i) { return { id: id, vp: G.goalTop && !i ? 4 : 2, by: null }; }); G.goalPre = null;
    }
    function met(G, s, id) {
      if (!G.goals) return;
      if (id === 'crew') { var n = G.sites.filter(function (x) { return x.occ === s || x.o2 === s; }).length + (s >= 0 && G.p[s].snack ? G.p[s].left.length : 0); if (n < (s === -2 ? 3 : 2)) return; }
      if (s === -2 && !G.goals.length) { G.goalPre = (G.goalPre || []).concat(id); return; }   // the crew's opening turn comes before the cards: such a goal is swapped
      var i = G.goals.findIndex(function (g) { return g.id === id && g.by == null; }); if (i < 0) return; var g = G.goals[i], R = G.rival; G.goals = G.goals.slice(); G.goals[i] = { id: id, vp: g.vp, by: s };
      if (s === -2) { R.vp += g.vp; R.gp = (R.gp || 0) + g.vp; G.twos -= g.vp / 2; if (G.twos < 0) { G.twos += 3; } }   // out of small tiles: three of them become one worth 6
      log(G, s, nm(G, s) + (s === -2 ? ' reaches a goal first: ' + goalOf(id).say + ', +' + g.vp + ' points.' : ' was first: ' + goalOf(id).say + '. The crew gets nothing for it.'), { k: 'goal', goal: id });
    }
    function goalOf(id) { return V.GOALS.filter(function (g) { return g.id === id; })[0]; }
    // rows from the beach up: camps, the lower ruins, the upper ruins, the deep ruins
    function rowOf(G, x) { return x.lvl === 0 ? 0 : x.lvl === 2 ? 3 : G.sites.indexOf(x) - V.CAMP.length < 4 ? 1 : 2; }
    // every tie goes to the left or the right, as the arrow on the back of the next tile says; after the last tile the first used one decides
    function arrow(R) { var id = R.deck.length ? R.deck[0] : R.played[0], t = rvOf(id); return t[fierce(R, id) ? 'f' : R.bold.indexOf(id) >= 0 ? 'b' : 'l']; }
    function rivalTurn(G) {
      var R = G.rival; if (!R.deck.length) return; var id = R.deck.shift(), c = rvOf(id), bold = R.bold.indexOf(id) >= 0, wild = fierce(R, id), a = c.a, said = 'waits', last = G.round >= G.rounds, k = c.k; R.played.push(id);
      var left = arrow(R) === 'left', side = function (L) { return L.length ? L[left ? 0 : L.length - 1] : null; }, row = function (L, f) { var m = f.apply(null, L.map(function (x) { return rowOf(G, x); })); return side(L.filter(function (x) { return rowOf(G, x) === m; })); };
      if (a === 'dig') { var d = row(G.sites.filter(function (x) { return known(x) && x.occ === -1 && V.SITE[x.tile].rew[k] && !E.ST.wary(G, x); }), Math.max); if (d) { d.occ = -2; said = 'digs at ' + V.SITE[d.tile].name; G.ev.push({ s: -2, k: 'dig', site: G.sites.indexOf(d) }); met(G, -2, 'crew'); } else said += E.ST.idle(G); if (E.ST.on(G)) { said += E.ST.digDone(G); if (G.phase === 'over') return; } }
      if (a === 'scout' && (!last || bold)) {   // printed on the tile: which level and whether a guardian wakes, round by round
        var F = V.RIVAL_FIND[wild ? 'fierce' : bold ? 'bold' : 'calm'][Math.min(G.round, V.ROUNDS) - 1] || [2, 0], lv = E.ST.scout(G, R, F[0]); if (typeof lv === 'string') return rivalSaid(G, R, lv, id); var u = row(G.sites.filter(function (x) { return x.lvl === lv && !x.tile && x.occ === -1; }), Math.min), S = lv === 1 ? G.s1 : G.s2;
        if (u && S.length) { u.tile = S.pop(); u.occ = -2; if (u.idol) { var face = V.opText(V.IDOL[u.idol].gift), dup = R.idols.indexOf(face) >= 0; R.vp += dup ? 2 : 3; if (!dup) R.idols.push(face); } if (u.idol2) R.vp += 2; if (E.ST.on(G)) E.ST.found(G, u, G.sites.indexOf(u)); if (R.fierce) R.ni += (u.idol ? 1 : 0) + (u.idol2 ? 1 : 0); u.idol = u.idol2 = null; if (F[1] && G.guards.length) u.guard = G.guards.pop();
          said = 'discovers ' + V.SITE[u.tile].name + (u.guard ? '; ' + V.GUARD[u.guard].name + ' wakes' : ''); G.ev.push({ s: -2, k: 'discover', site: G.sites.indexOf(u), tile: u.tile }); met(G, -2, 'find'); met(G, -2, 'crew'); } else said += E.ST.idle(G);
      }
      if (E.ST.on(G) && (a === 'hunt' || a === 'study')) { var own5 = E.ST.study(G, R, side); if (own5) { if (G.phase === 'over') return; if (a === 'study') { var hm5 = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm5) side(G.helpers.filter(function (x) { return x.length === hm5; })).shift(); } return rivalSaid(G, R, own5, id); } }
      if (a === 'hunt' && (!last || bold)) { if (G.tg && !G.tg.done && (R.row === G.tg.r || R.note === G.tg.r)) { G.tg = Object.assign({}, G.tg, { done: true }); R.vp += V.GUARD_VP; said = 'beats ' + (G.tg.open ? V.GUARD[G.tg.id].name : 'the guardian of the climb'); if (wild) said += rivalNote(G, R, side); return rivalSaid(G, R, said, id); } var gs = row(G.sites.filter(function (x) { return x.guard && x.occ === -2; }), Math.max); if (gs) { said = 'beats ' + V.GUARD[gs.guard].name; R.vp += V.GUARD_VP; G.ev.push({ s: -2, k: 'rivalbeat', site: G.sites.indexOf(gs) }); gs.guard = null; if (wild) said += rivalNote(G, R, side); } else a = 'study'; }
      if (a === 'study' && (!last || bold)) {
        for (var go = c.a === 'study' && wild && last ? 2 : 1, w = []; go > 0; go--) w.push(rivalClimb(G, R, side)); said = w.filter(Boolean).join(' and ') || said; if (c.a === 'hunt' && wild) said += rivalNote(G, R, side);
        if (c.a === 'study') { var hm = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm) side(G.helpers.filter(function (x) { return x.length === hm; })).shift(); }
      }
      if (a === 'altar' || a === 'daytile') return rivalSaid(G, R, a === 'altar' ? crewAltar(G, R, side) : crewTile(G, R, side), id);
      if (a === 'buyi' || a === 'buya') {
        var take = function (want, top) {
          var C = G.row.map(function (x, r) { return r; }).filter(function (r) { return G.row[r] && card(G.row[r]).t === want && !card(G.row[r]).block; }), pv = function (r) { return card(G.row[r]).vp; }; if (!C.length) return null;
          var bv = (top ? Math.max : Math.min).apply(null, C.map(pv)), best = side(C.filter(function (r) { return pv(r) === bv; })), cd = card(G.row[best]); R.vp += cd.vp; R.got = (R.got || []).concat(cd.id); E.ST.crewTook(G, cd.id); G.row[best] = null; G.ev.push({ s: -2, k: 'rivalbuy', r: best }); refillRow(G); met(G, -2, want); return cd.name;
        }, A = a === 'buyi' ? ['item', 'art'] : ['art', 'item'], got = [take(A[0], bold), wild ? take(A[1], false) : null].filter(Boolean);
        if (got.length) said = 'takes ' + got.join(' and ') + ' from the stall';
      }
      rivalSaid(G, R, said, id);
    }
    function rivalClimb(G, R, side) {
      var B = V.bd(G); if (B.day) return crewDay(G, R, side); if (R.row < B.TOP) { if (E.ST.on(G)) E.ST.leftStone(G, R); var nr = nextRow(G, 'g', R.row), nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.rs) >= 0 && x.k !== 'n' && !x.off ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); R.row = nr; R.rs = nx.n; delete G.tiles[R.row + '.' + nx.n]; if (G.pool && G.pool[R.row]) G.pool[R.row].shift(); if (G.z) rival5(G, R.row, nx.n, 'g'); if (snake(G) && R.row === 4 && E.ST.starts(G)) G.rescue.shift(); if (snake(G) && R.row === 7) G.seven.shift(); if (R.row === B.TOP) { G.templeOrder.push(-2); G.tstack.shift(); } met(G, -2, 'glass'); return 'climbs to ' + (R.row === B.TOP ? 'the temple' : 'step ' + R.row); }
      var t6 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t6) { if (!E.ST.six(G)) G.temple[t6]--; R.vp += 6; met(G, -2, 'glass'); return 'takes a temple tile worth 6'; } return '';
    }
    // the fierce hunt: the notebook follows, never above the magnifier; it takes the extras on its way
    function rivalNote(G, R, side) {
      var B = V.bd(G), nr = nextRow(G, 'n', R.note); if (nr == null || nr > Math.max(R.row, R.lan ? R.lan.r : 0) || nr >= B.TOP || !B.TRACK[nr]) return ''; var nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.ns) >= 0 && x.k !== 'g' ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); if (!nx) return '';
      R.note = nr; R.ns = nx.n; delete G.tiles[nr + '.' + nx.n]; if (G.pool && G.pool[nr]) G.pool[nr].shift(); if (G.z) rival5(G, nr, nx.n, 'n'); if (snake(G) && nr === 7) G.seven.shift(); return ' and its notebook climbs to step ' + nr;
    }
    function rivalSaid(G, R, said, id) { log(G, -2, R.name + ' ' + said + '.', { k: 'rival', card: id }); }
    // ---- alone: what the crew's extra tile does, and its climb in the day temple
    function crewAltar(G, R, side) {
      var A = V.X7.ALT[G.round] || [0, 0], B = V.bd(G), did = [], put = function (k, id) { setz(G, { dk: G.z.dk + 1, alt: G.z.alt.map(function (a, i) { return i === k ? { id: id || a.id, n: a.n, rv: a.rv + 1 } : a; }) }); };
      if (A[0] && G.z.dk < 14) { var hi = -1; G.z.alt.forEach(function (a, k) { if (a.id) hi = k; }); if (hi >= 0) { put(hi); did.push('calls altar ' + (hi + 1)); } }
      if (A[1] && G.z.dk < 14) { var lo = G.z.alt.findIndex(function (a) { return !a.id; }), r = side(G.row.map(function (x, i) { return i; }).filter(function (i) { return G.row[i] && card(G.row[i]).t === 'art'; })); if (lo >= 0 && r != null && R.row >= B.ALTAR[lo].r) { var id = G.row[r]; G.row[r] = null; refillRow(G); put(lo, id); did.push('lays ' + card(id).name + ' on altar ' + (lo + 1)); } }
      return did.join(' and ') || 'looks at the altars and waits';
    }
    function crewTile(G, R, side) {
      var K = Object.keys(G.z.tt), lo = Math.min.apply(null, K.map(function (k) { return +k.split('.')[0]; })), k = side(K.filter(function (x) { return +x.split('.')[0] === lo; }).sort()); if (k == null) return 'finds no more day tiles'; var v = G.z.tt[k], q = Object.assign({}, G.z.tt);
      if (v === 10 && G.z.mark !== k) { setz(G, { mark: k }); return 'marks the day tile worth 10 on step ' + lo + '; ' + [rivalClimb(G, R, side), rivalClimb(G, R, side)].filter(Boolean).join(' and '); }
      delete q[k]; setz(G, { tt: q }); R.vp += v; R.tp = (R.tp || 0) + v; return 'takes the day tile worth ' + v + ' from step ' + lo + (v === 1 ? ' and ' + rivalClimb(G, R, side) : '');
    }
    function crewDay(G, R, side) {
      var B = V.bd(G), way = side(['left', 'right']), at = R.lan || { r: R.row, n: R.rs }, w = R.lan ? -1 : B.WAY.findIndex(function (x, i) { return G.z.way[i] && x.r === R.row && x.n === R.rs && x.d === way; });
      if (w >= 0) { setz(G, { way: G.z.way.map(function (o, i) { return i === w ? false : o; }) }); R.vp += B.WAY[w].vp || 3; R.tp = (R.tp || 0) + (B.WAY[w].vp || 0); if (B.WAY[w].idol && G.spare.length) G.spare.pop(); R.lan = { r: 0, n: 0 }; met(G, -2, 'glass'); return 'takes a hidden way in the rock on step ' + R.row; }
      var nr = at.r + 1, nx = nr < B.TOP ? side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(at.n) >= 0 ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)) : null;
      if (!nx) { var t5 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t5 == null) return ''; G.temple[t5]--; R.vp += 5; R.tp = (R.tp || 0) + 5; return 'takes a day tile worth 5 at the temple'; }
      if (R.lan) R.lan = { r: nr, n: nx.n }; else { R.row = nr; R.rs = nx.n; } delete G.tiles[nr + '.' + nx.n]; var P = G.pool && G.pool[nr + '.' + nx.n]; if (P) P.shift(); met(G, -2, 'glass'); return (R.lan ? 'brings its lantern' : 'climbs') + ' to step ' + nr;
    }
    return { rvOf: rvOf, rivalDeal: rivalDeal, rivalTrack: rivalTrack, rivalScore: rivalScore, fierce: fierce, goalDeal: goalDeal, met: met, goalOf: goalOf, rowOf: rowOf, arrow: arrow, rivalTurn: rivalTurn, rivalClimb: rivalClimb, rivalNote: rivalNote, rivalSaid: rivalSaid, crewAltar: crewAltar, crewTile: crewTile, crewDay: crewDay };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);
