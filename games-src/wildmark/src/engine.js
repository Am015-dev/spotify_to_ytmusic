/* Wildmark rules engine. One JSON-safe state G (no functions). Pointy-top hexes in axial coords "q,r".
   Turn: (optional wipes) -> take a tile+token pair -> place the tile next to your map (any rotation) -> place the token on a matching empty tile or return it.
   API: WM.newGame(opts) WM.moves(G) WM.apply(G, m) WM.score(env) WM.final(G) WM.check(G) WM.text(G) */
(function () {
  var W = window.WM;
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];   // E NE NW W SW SE
  W.DIRS = DIRS;
  function k(q, r) { return q + ',' + r; }
  function pk(s) { var p = s.split(','); return [+p[0], +p[1]]; }
  W.k = k; W.pk = pk;
  function rnd(G) { var t = (G.rs = (G.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  W.rnd = rnd;
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  W.clone = clone;
  // terrain on edge i of a placed tile
  // (two lands: three edges each, or c.n = 4 edges for the first; three lands: two edges each)
  function edgeT(c, i) { if (c.t.length === 1) return c.t[0]; var e = ((i - c.rot) % 6 + 6) % 6; return c.t.length === 3 ? c.t[e >> 1] : e < (c.n || 3) ? c.t[0] : c.t[1]; }
  W.edgeT = edgeT;
  var NB = {};   // the six neighbours of a cell never change: worked out once, never written to
  function nb(key) { if (NB[key]) return NB[key]; var p = pk(key); return (NB[key] = DIRS.map(function (d) { return k(p[0] + d[0], p[1] + d[1]); })); }
  W.nb = nb;
  function drawTok(G) {
    var tot = 0, a; for (a in G.bag) tot += G.bag[a]; if (!tot) return null;
    var x = Math.floor(rnd(G) * tot); for (a in G.bag) { if (x < G.bag[a]) { G.bag[a]--; return a; } x -= G.bag[a]; } return null;
  }
  function an(a) { return (/^[AEIOU]/.test(W.ANI_NAME[a]) ? 'an ' : 'a ') + W.ANI_NAME[a]; }
  function log(G, s) { G.log.push(s); if (G.log.length > 60) G.log.shift(); G.logN = (G.logN || 0) + 1; }
  // a tile as it lies in a valley
  W.cell = function (t, rot) { var c = { id: t.id, t: t.t.slice(), a: t.a.slice(), key: !!t.key, rot: t.t.length === 1 ? 0 : ((rot | 0) % 6 + 6) % 6, tok: null }; if (t.n) c.n = t.n; return c; };
  // the cards that count for a seat as the viewer knows them: limit 6 = the set this seat chose, limit 10 = 'x' for a card another seat still hides
  W.cardsOf = function (G, seat, viewer) {
    var s = G.seats[seat], c = G.cards2 && s.set ? G.cards2 : G.cards; if (G.lim !== 10 || G.over) return c;
    var o = {}; W.ANI.forEach(function (a) { o[a] = c ? c[a] : 'a'; }); G.seats.forEach(function (x, i) { if (i !== viewer && !x.shown) o[x.secret] = 'x'; }); return o;
  };
  W.use = function (G) { W.curCards = W.cardsOf(G, G.cur, G.cur); W.curLim = G.lim || 0; W.curBan = G.lim === 9 && G.hold && G.hold.at || null; };
  W.acornCost = function (G) { return G.lim === 8 ? 2 : 1; };
  W.pickSet = function (G, seat, n) { if (G.lim === 6 && !G.seats[seat].done) G.seats[seat].set = n ? 1 : 0; };
  W.newGame = function (o) {
    o = o || {};
    var X = o.x || {}, big = X.tiles || X.way, np = Math.max(1, Math.min(big ? 6 : 4, o.np || 2)), seed = o.seed != null ? o.seed : Math.floor(Math.random() * 1e9);
    var G = { v: 1, seed: seed, rs: seed | 0, np: np, solo: np === 1, turns: X.quick ? 15 : o.turns || 20, cur: 0, phase: 'pick', stage: 'pick', round: 1, log: [], logN: 0,
      bag: {}, seats: [], market: { tiles: [], toks: [] }, hold: null, used3: false, acornPool: big ? 40 : 25, over: false, winner: -1, res: null,
      opts: { no3: !!o.no3, noAcornHuman: !!o.noAcornHuman }, cards: o.scen ? W.scenCards(o.scen) : o.cards === 'mix' ? W.drawCards(rnd.bind(null, { rs: seed ^ 0x5BD1E995 }), X) : o.cards || null, scen: o.scen || 0, tw: o.twist || null, lastScore: null };
    W.ANI.forEach(function (a) { G.bag[a] = big ? 27 : 20; }); G.per = big ? 27 : 20; if (o.limit) G.lim = o.limit; if (big || X.cards || X.promo || X.duo || X.quick) G.x = { tiles: big ? 1 : 0, cards: X.cards ? 1 : 0, promo: X.promo ? 1 : 0, duo: X.duo ? 1 : 0, way: X.way ? 1 : 0, far: X.way && X.far ? 1 : 0, quick: X.quick ? 1 : 0 };
    var names = o.names || [];
    var starts = big ? W.STARTERS.concat(W.STARTERS2) : W.STARTERS, st = shuffle(G, starts.map(function (x, i) { return i; }));
    for (var s = 0; s < np; s++) {
      var env = {}, tri = G.lim === 7 ? [] : starts[st[s]], pos = [[0, 0], [-1, 1], [0, 1]];
      tri.forEach(function (t, i) { var c = W.cell(t, t.r || 0); c.id = -1 - s * 3 - i; env[k(pos[i][0], pos[i][1])] = c; });
      G.seats.push({ name: names[s] || (s === 0 ? 'You' : W.RIVALS[(s - 1) % W.RIVALS.length]), ai: (o.ai && o.ai[s]) || null, skill: (o.skills && o.skills[s]) || null, env: env, acorns: (o.acorns && o.acorns[s]) || 0, done: 0 });
    }
    var need = (G.solo ? 2 : np) * (X.quick ? 20 : G.turns) + 3 + (X.way ? np : 0);
    var pool = shuffle(G, clone(big ? W.TILES.concat(W.TILES2) : W.TILES));
    if (G.lim === 7) { if (pool.length < need + 2 * np && np > 3) throw new Error('not enough tiles for this limit'); G.seats.forEach(function (x) { x.env['0,0'] = W.cell(pool.pop(), 0); x.env['1,0'] = W.cell(pool.pop(), 0); }); }
    G.supply = pool.slice(0, Math.min(pool.length, need));
    if (G.lim === 6) { var r2 = { rs: seed ^ 0x2545F491 }; if (!G.cards) G.cards = W.sameCards('a'); do G.cards2 = W.drawCards(rnd.bind(null, r2), X); while (W.ANI.some(function (a) { return G.cards2[a] === G.cards[a]; })); G.seats.forEach(function (x) { x.set = x.ai || x.skill ? Math.floor(rnd(r2) * 2) : 0; }); }
    if (G.lim === 10) { var an5 = shuffle({ rs: seed ^ 0x2545F491 }, W.ANI.slice()); G.seats.forEach(function (x, i) { x.secret = an5[i % 5]; x.shown = false; }); }
    if (X.quick) G.seats.forEach(function (x) { x.row = W.ANI.map(function (a) { G.bag[a]--; return { tile: G.supply.pop(), tok: a }; }); });
    if (X.way) W.waySetup(G, o); else deal(G);
    W.use(G);
    log(G, 'A new valley. ' + (G.solo ? 'Solo game.' : np + ' rangers.'));
    return G;
  };
  function slots(G) { return G.lim === 5 ? 3 : 4; }
  function deal(G) { for (var i = 0; i < slots(G); i++) { G.market.tiles.push(G.supply.pop()); G.market.toks.push(drawTok(G)); } overpop(G); }
  // four matching tokens are swept away automatically (repeat until they differ)
  function overpop(G) {
    for (var n = 0; n < 20; n++) {
      var t = G.market.toks; if (!t[0] || t.some(function (x) { return x !== t[0]; }) || t.length < 4) return;
      var back = t.slice(); for (var i = 0; i < 4; i++) t[i] = drawTok(G); back.forEach(function (a) { G.bag[a]++; });
      log(G, 'Four ' + W.ANI_NAME[back[0]] + ' tokens: the market is wiped.'); G.wiped4 = (G.wiped4 || 0) + 1;
    }
  }
  W.triple = function (G) { var c = {}; G.market.toks.forEach(function (a) { if (a) c[a] = (c[a] || 0) + 1; }); for (var a in c) if (c[a] === 3) return a; return null; };
  function canPlace(env, key) { if (env[key]) return false; return nb(key).some(function (n) { return !!env[n]; }); }
  W.spots = function (env) { var o = {}; for (var c in env) nb(c).forEach(function (n) { if (!env[n]) o[n] = 1; }); return Object.keys(o); };
  W.takes = function (env, c, a) { var x = env[c]; return !!x && !x.tok && !x.way && c !== W.curBan && x.a.indexOf(a) >= 0; };   // may animal a go on c?
  W.tokSpots = function (env, a) { var o = []; for (var c in env) if (W.takes(env, c, a)) o.push(c); return o; };
  W.rots = function (tile) { return tile.t.length === 1 ? [0] : [0, 1, 2, 3, 4, 5]; };
  // limits 1 and 2: which ways to turn a tile are allowed on c, and where it fits at all (if it fits nowhere, everything is allowed)
  function fits(env, tile, c, rot) { var x = { t: tile.t, n: tile.n, rot: rot }, same = nb(c).some(function (n, d) { return env[n] && edgeT(env[n], (d + 3) % 6) === edgeT(x, d); }); return W.curLim === 1 ? same : !same; }
  function okRots(env, tile, c) { return W.rots(tile).filter(function (r) { return fits(env, tile, c, r); }); }
  W.limited = function () { return W.curLim === 1 || W.curLim === 2; };
  W.spotsFor = function (env, tile) { var all = W.spots(env); if (!W.limited()) return all; var o = all.filter(function (c) { return okRots(env, tile, c).length; }); return o.length ? o : all; };
  W.rotsAt = function (env, tile, c) { if (!W.limited()) return W.rots(tile); var o = okRots(env, tile, c); return o.length ? o : W.spots(env).some(function (y) { return okRots(env, tile, y).length; }) ? [] : W.rots(tile); };
  // ---------------------------------------------------------------- legal moves for the seat to act
  W.moves = function (G) {
    W.use(G);
    if (G.over) return [];
    var s = G.seats[G.cur], m = [], cost = W.acornCost(G);
    if (G.stage === 'pick') {
      for (var i = 0; i < 4; i++) if (G.market.tiles[i] && G.market.toks[i]) m.push({ t: 'take', i: i });
      if (!G.used3 && !G.opts.no3 && W.triple(G)) m.push({ t: 'wipe3' });
      if (s.acorns >= cost) {
        for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) if (a !== b && G.market.tiles[a] && G.market.toks[b]) m.push({ t: 'free', ti: a, ki: b });
        m.push({ t: 'wipe', idx: G.market.toks.map(function (x, i) { return i; }) });   // any subset is legal; this is the representative one (apply accepts any)
      }
    } else if (G.stage === 'tile') {
      var tl = G.hold.tile; W.spotsFor(s.env, tl).forEach(function (c) { W.rotsAt(s.env, tl, c).forEach(function (r) { m.push({ t: 'place', c: c, rot: r }); }); });
    } else if (G.stage === 'tok') {
      W.tokSpots(s.env, G.hold.tok).forEach(function (c) { m.push({ t: 'tok', c: c }); });
      m.push({ t: 'back' });
      if (G.way) m = m.concat(W.wayMoves(G));
    } else if (G.stage === 'key') G.keys.forEach(function (t, j) { m.push({ t: 'key', i: j }); });
    else if (G.stage === 'row') {   // quick rules, between two turns: one pair of your own row, or an acorn to swap two of its animals
      s.row.forEach(function (x, j) { m.push({ t: 'row', i: j }); if (s.acorns >= cost) for (var h = j + 1; h < s.row.length; h++) m.push({ t: 'swap', i: j, j: h }); }); m.push({ t: 'skip' });
    }
    return m;
  };
  function pay(G, s) { var c = W.acornCost(G); if (s.acorns < c) throw new Error('no acorn'); s.acorns -= c; if (G.acornPool != null) G.acornPool += c; if (G.lim === 10) s.shown = true; }
  W.apply = function (G, m) {
    W.use(G);
    var s = G.seats[G.cur], i;
    if (G.over) throw new Error('game over');
    if (G.stage === 'pick') {
      if (m.t === 'wipe3') {
        var a3 = W.triple(G); if (!a3 || G.used3 || G.opts.no3) throw new Error('no triple');
        for (i = 0; i < G.market.toks.length; i++) if (G.market.toks[i] === a3) G.market.toks[i] = drawTok(G);
        G.bag[a3] += 3; G.used3 = true; log(G, s.name + ' swept away three ' + W.ANI_NAME[a3] + ' tokens.'); overpop(G); return G;
      }
      if (m.t === 'wipe') {
        if (!m.idx || !m.idx.length) throw new Error('nothing to replace');
        pay(G, s); var back = [];
        m.idx.forEach(function (j) { back.push(G.market.toks[j]); G.market.toks[j] = drawTok(G); }); back.forEach(function (a) { if (a) G.bag[a]++; });
        log(G, s.name + ' spent an acorn to replace ' + m.idx.length + ' token' + (m.idx.length > 1 ? 's' : '') + '.'); overpop(G); return G;
      }
      if (m.t === 'take' || m.t === 'free') {
        var ti = m.t === 'take' ? m.i : m.ti, ki = m.t === 'take' ? m.i : m.ki;
        if (!G.market.tiles[ti] || !G.market.toks[ki]) throw new Error('empty slot');
        if (m.t === 'free') { if (ti === ki) throw new Error('free pick needs two columns'); pay(G, s); }
        G.hold = { tile: G.market.tiles[ti], tok: G.market.toks[ki], ti: ti, ki: ki, free: m.t === 'free' };
        G.market.tiles[ti] = null; G.market.toks[ki] = null; G.stage = 'tile'; return G;
      }
      throw new Error('bad move ' + m.t);
    }
    if (G.stage === 'tile') {
      if (m.t !== 'place' || !canPlace(s.env, m.c)) throw new Error('bad place');
      var tl = G.hold.tile, cl = W.cell(tl, m.rot); if (W.limited() && W.rotsAt(s.env, tl, m.c).indexOf(cl.rot) < 0) throw new Error('this limit forbids that place');
      s.env[m.c] = cl; if (G.hold.first) { W.wayKeyDone(G, deal); return G; }
      G.hold.at = m.c; G.stage = 'tok'; W.use(G); return G;
    }
    if (G.stage === 'key') { if (m.t !== 'key' || !G.keys[m.i]) throw new Error('bad keystone'); G.hold = { tile: G.keys.splice(m.i, 1)[0], first: true }; G.stage = 'tile'; return G; }
    if (G.stage === 'row') {
      if (m.t === 'skip') { pass(G); return G; }
      if (m.t === 'swap') { if (!s.row[m.i] || !s.row[m.j] || m.i === m.j) throw new Error('bad swap'); pay(G, s); var tk = s.row[m.i].tok; s.row[m.i].tok = s.row[m.j].tok; s.row[m.j].tok = tk; return G; }
      if (m.t !== 'row' || !s.row[m.i]) throw new Error('bad row pair');
      var rp = s.row.splice(m.i, 1)[0]; G.hold = { tile: rp.tile, tok: rp.tok, row: true }; G.stage = 'tile'; return G;
    }
    if (G.stage === 'tok') {
      if (m.t === 'way') { W.wayTake(G, m); W.use(G); return G; }
      var tok = G.hold.tok, gain = 0;
      if (m.t === 'tok') {
        var c = s.env[m.c]; if (!W.takes(s.env, m.c, tok)) throw new Error('bad token spot');
        c.tok = tok; if (c.key && (G.acornPool == null || G.acornPool > 0)) { s.acorns++; gain = 1; if (G.acornPool != null) G.acornPool--; }   // rules: the supply holds 25 acorns
        log(G, s.name + ' placed ' + an(tok) + (gain ? ' on a keystone and gained an acorn.' : '.'));
      } else if (m.t === 'back') { G.bag[tok]++; log(G, s.name + ' returned ' + an(tok) + ' token.'); }
      else throw new Error('bad token move');
      G.last = { seat: G.cur, tile: G.hold.at, tok: m.t === 'tok' ? m.c : null, acorn: gain };
      if (G.hold.row) { G.hold = null; pass(G); } else endTurn(G); return G;
    }
    throw new Error('bad stage');
  };
  function endTurn(G) {
    var s = G.seats[G.cur]; s.done++; G.hold = null; G.used3 = false; G.stage = 'pick'; W.curBan = null;
    if (G.solo) {   // solo: the stacks sit at the left (slot 1); the remaining tile and token furthest from them (rightmost) leave the game
      for (var i = slots(G) - 1; i >= 0; i--) if (G.market.tiles[i]) { G.market.tiles[i] = null; break; }
      for (i = slots(G) - 1; i >= 0; i--) if (G.market.toks[i]) { G.lostToks = G.lostToks || {}; G.lostToks[G.market.toks[i]] = (G.lostToks[G.market.toks[i]] || 0) + 1; G.market.toks[i] = null; break; }   // rules: removed from the game, not returned to the bag
    }
    // rules: market items never move; the taken tile and token are refilled in place, pairs stay as dealt.
    // solo: the rest slide TOWARD the stacks (left) and the refill enters at the far end (right)
    if (G.solo) ['tiles', 'toks'].forEach(function (f) { var l = G.market[f].filter(function (x) { return x; }); while (l.length < slots(G)) l.push(null); G.market[f] = l; });
    for (i = 0; i < slots(G); i++) { if (!G.market.tiles[i]) G.market.tiles[i] = G.supply.length ? G.supply.pop() : null; if (!G.market.toks[i]) G.market.toks[i] = drawTok(G); }
    overpop(G);
    if (s.row && s.row.length && s.done < G.turns) { G.stage = 'row'; return; }
    pass(G);
  }
  function pass(G) {   // play goes to the next seat
    G.stage = 'pick'; W.curBan = null;
    if (G.seats.every(function (x) { return x.done >= G.turns; })) { finish(G); return; }
    G.cur = (G.cur + 1) % G.np; if (G.cur === 0) G.round++;
  }
  // ---------------------------------------------------------------- scoring
  function comps(env, pred) {   // connected groups of cells holding token pred
    var seen = {}, out = [];
    for (var c in env) if (!seen[c] && pred(env[c])) {
      var g = [], st = [c]; seen[c] = 1;
      while (st.length) { var x = st.pop(); g.push(x); nb(x).forEach(function (n) { if (!seen[n] && env[n] && pred(env[n])) { seen[n] = 1; st.push(n); } }); }
      out.push(g);
    }
    return out;
  }
  function tokAt(env, c, a) { return env[c] && env[c].tok === a; }
  W.scoreAnimal = function (env, a, info, set) {
    if (set === undefined || set === null) set = W.curCards ? W.curCards[a] : 'a';
    if (set === 'x') return 0;
    if (set && set !== 'a' && W.scoreX) return W.scoreX(env, a, set, info);
    var C = W.CARDS[a], pts = C.pts, cells = [], c;
    for (c in env) if (env[c].tok === a) cells.push(c);
    var lit = [], v = 0;
    if (a === 'bear') { var n = 0; comps(env, function (x) { return x.tok === 'bear'; }).forEach(function (g) { if (g.length === 2) { n++; lit = lit.concat(g); } }); v = pts[Math.min(n, 4)]; }
    else if (a === 'hawk') { var h = cells.filter(function (x) { return !nb(x).some(function (y) { return tokAt(env, y, 'hawk'); }); }); lit = h; v = pts[Math.min(h.length, 8)]; }
    else if (a === 'salmon') { comps(env, function (x) { return x.tok === 'salmon'; }).forEach(function (g) { var ok = g.every(function (x) { return nb(x).filter(function (y) { return tokAt(env, y, 'salmon'); }).length <= 2; }); if (ok) { v += pts[Math.min(g.length, 7)]; lit = lit.concat(g); } }); }
    else if (a === 'fox') { cells.forEach(function (x) { var s = {}; nb(x).forEach(function (y) { if (env[y] && env[y].tok) s[env[y].tok] = 1; }); var f = Object.keys(s).length; v += f; if (f) lit.push(x); }); }
    else if (a === 'elk') {   // exact: split the elk into straight lines (3 axes, 1-4 long, each elk in one line) for the highest total
      var left = {}, memo = {}, pick = {}, budget = 40000;
      cells.forEach(function (x) { left[x] = 1; });
      var rec = function (rem) {
        var ks = Object.keys(rem); if (!ks.length) return 0;
        var mk = ks.sort().join('|'); if (memo[mk] != null) return memo[mk];
        if (--budget < 0) return 2 * ks.length;   // safety valve on huge blobs: every elk at least a single
        var first = ks[0], p0 = pk(first), best = -1;
        [0, 1, 5].forEach(function (d) {
          for (var len = 4; len >= 1; len--) for (var off = 0; off < len; off++) {
            var line = [], okL = true;
            for (var q = -off; q < len - off; q++) { var ck = k(p0[0] + q * DIRS[d][0], p0[1] + q * DIRS[d][1]); if (!rem[ck]) { okL = false; break; } line.push(ck); }
            if (!okL || (len === 1 && d !== 0)) continue;
            var nr = {}; ks.forEach(function (x) { if (line.indexOf(x) < 0) nr[x] = 1; });
            var tot = pts[len] + rec(nr); if (tot > best) { best = tot; pick[mk] = { len: len, nr: nr }; }
          }
        });
        return (memo[mk] = best);
      };
      v = rec(left); lit = cells.slice();
      for (var cur = left, ck2 = Object.keys(cur).sort().join('|'); pick[ck2]; ) { if (info) (info.lines = info.lines || []).push(pick[ck2].len); cur = pick[ck2].nr; ck2 = Object.keys(cur).sort().join('|'); }   // line lengths of the best split, for the UI
    }
    if (info) info.lit = lit;
    return v;
  };
  W.landGroups = function (env, t) {   // the joined groups of a land
    var seen = {}, out = [];
    for (var c in env) if (!seen[c] && env[c].t.indexOf(t) >= 0) {
      var g = [], st = [c]; seen[c] = 1;
      while (st.length) { var x = st.pop(); g.push(x); var ns = nb(x);
        for (var d = 0; d < 6; d++) { var n = ns[d]; if (seen[n] || !env[n]) continue; if (edgeT(env[x], d) === t && edgeT(env[n], (d + 3) % 6) === t) { seen[n] = 1; st.push(n); } } }
      out.push(g);
    }
    return out;
  };
  W.corridor = function (env, t, info) {   // points of a land: its largest group, unless a limit counts otherwise
    var best = [], gs = W.landGroups(env, t), L = W.curLim, v; gs.forEach(function (g) { if (g.length > best.length) best = g; });
    if (L === 3) best = gs.filter(function (g) { return g.length === 3; }).reduce(function (x, y) { return x.concat(y); }, []);
    v = L === 2 || L === 4 && best.length < 5 ? 0 : best.length;
    if (info) info.cells = v ? best : [];
    return v;
  };
  W.score = function (env, acorns, cards, way) {
    var r = { ani: {}, hab: {}, aniT: 0, habT: 0, acorns: acorns || 0 }; if (way) { r.way = {}; r.wayT = 0; }
    W.ANI.forEach(function (a) { r.ani[a] = W.scoreAnimal(env, a, null, cards ? cards[a] : undefined); r.aniT += r.ani[a]; });
    W.TER.forEach(function (t) { r.hab[t] = W.corridor(env, t); if (way && way[t]) { r.hab[t] += W.wayMore(env, t, way[t]); r.wayT += r.way[t] = W.wayPts(env, t, way[t], r.acorns, way); } r.habT += r.hab[t]; });
    r.total = r.aniT + r.habT + r.acorns + (r.wayT || 0); return r;
  };
  // majority bonuses for the largest corridor of each terrain (solo: +2 for a corridor of 7 or more)
  W.bonus = function (G, sc) {
    var b = sc.map(function () { return {}; });
    W.TER.forEach(function (t) {
      var v = sc.map(function (s) { return s.hab[t]; });
      if (G.solo) { b[0][t] = v[0] >= 7 ? 2 : 0; return; }
      var top = Math.max.apply(null, v), firsts = [], i;
      for (i = 0; i < v.length; i++) b[i][t] = 0;
      if (top <= 0) return;
      for (i = 0; i < v.length; i++) if (v[i] === top) firsts.push(i);
      if (G.np === 2) { firsts.forEach(function (j) { b[j][t] = firsts.length > 1 ? 1 : 2; }); return; }
      if (firsts.length === 1) {
        b[firsts[0]][t] = 3;
        var rest = v.filter(function (x, j) { return j !== firsts[0]; }), sec = Math.max.apply(null, rest), secs = [];
        if (sec > 0) { for (i = 0; i < v.length; i++) if (i !== firsts[0] && v[i] === sec) secs.push(i); if (secs.length === 1) b[secs[0]][t] = 1; }
      } else if (firsts.length === 2) firsts.forEach(function (j) { b[j][t] = 2; });
      else firsts.forEach(function (j) { b[j][t] = 1; });
    });
    return b;
  };
  W.final = function (G) {
    W.use(G); var sc = G.seats.map(function (s, i) { return W.score(s.env, s.acorns, W.cardsOf(G, i, G.viewer || 0) || W.sameCards('a'), s.way); }), bo = W.bonus(G, sc);
    sc.forEach(function (s, i) { s.bonus = bo[i]; s.bonusT = 0; for (var t in bo[i]) s.bonusT += bo[i][t]; s.total += s.bonusT; });
    return sc;
  };
  function finish(G) {
    G.over = true; G.phase = 'over'; G.stage = 'over'; var sc = W.final(G); G.res = sc;
    var best = -1, w = -1;
    sc.forEach(function (s, i) { var v = s.total * 100 + s.acorns; if (v > best) { best = v; w = i; } });
    var tie = sc.filter(function (s) { return s.total * 100 + s.acorns === best; }).length > 1;
    G.winner = G.solo ? 0 : (tie ? -2 : w);
    log(G, 'The season ends. ' + (G.solo ? 'You scored ' + sc[0].total + '.' : tie ? 'A shared win!' : G.seats[w].name + ' wins with ' + sc[w].total + '.'));
  }
  W.forceEnd = function (G) { G.seats.forEach(function (s) { s.done = G.turns; }); finish(G); };
  // ---------------------------------------------------------------- invariants (component conservation)
  W.check = function (G) {
    var bad = [], tok = { bear: 0, elk: 0, salmon: 0, hawk: 0, fox: 0 }, a, per = G.per || 20;
    for (a in G.bag) { if (G.bag[a] < 0) bad.push('bag<0 ' + a); tok[a] += G.bag[a]; }
    G.market.toks.forEach(function (x) { if (x) tok[x]++; });
    if (G.hold && G.hold.tok && G.stage !== 'over') tok[G.hold.tok]++;
    G.seats.forEach(function (s) { for (var c in s.env) { var x = s.env[c]; if (x.tok) { tok[x.tok]++; if (x.way) bad.push('animal on a waymark'); if (x.a.indexOf(x.tok) < 0) bad.push('token on wrong tile'); } } if (s.acorns < 0) bad.push('acorns<0'); (s.row || []).forEach(function (y) { tok[y.tok]++; }); });
    var lost = G.lostToks || {}; for (a in tok) if (tok[a] + (lost[a] || 0) !== per) bad.push('token count ' + a + '=' + tok[a]);
    var ids = {}; G.seats.forEach(function (s) { for (var c in s.env) { var id = s.env[c].id; if (id >= 0) { if (ids[id]) bad.push('dup tile ' + id); ids[id] = 1; } } });
    G.market.tiles.forEach(function (t) { if (t) { if (ids[t.id]) bad.push('dup tile m' + t.id); ids[t.id] = 1; } });
    G.supply.concat(G.keys || []).forEach(function (t) { if (ids[t.id]) bad.push('dup tile s' + t.id); ids[t.id] = 1; });
    return bad;
  };
  W.text = function (G) {
    return JSON.stringify({ cur: G.cur, stage: G.stage, round: G.round, market: G.market.tiles.map(function (t, i) { return t ? t.t.join('/') + ':' + t.a.join('/') + '+' + G.market.toks[i] : '-'; }),
      seats: G.seats.map(function (s) { return { name: s.name, tiles: Object.keys(s.env).length, acorns: s.acorns, done: s.done, score: W.score(s.env, s.acorns).total }; }), over: G.over, winner: G.winner });
  };
})();
