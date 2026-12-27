/* Vale of Banners: the paper steward (add-on x14), a neighbour that plays by cards. Its whole turn is one move. Rules: EXPANSION-RULES.md x14; cards and board: boxes.js. */
(function (V) {
  var LET = { C: 'castle', M: 'mine', K: 'know', B: 'bld', P: 'pas', S: 'ship' };
  function cardOf(no) { return V.SCARDS[no > 9 ? no - 8 : no]; }
  V.stewCard = function (no) { var c = cardOf(no); return { no: no, spaces: c[0].split('').map(function (l) { return LET[l]; }), pts: c[1], crest: c[2], stone: c[3], sell: c[4], trees: V.STREES[no] || [] }; };
  function open(c) { return c.on.map(function (t, i) { return t ? -1 : i; }).filter(function (i) { return i >= 0; }); }
  V.stewSetup = function (G, p, shuffle) {
    var B = G.box, deck = shuffle(G, B.x13 ? [1, 10, 11, 12, 13, 14, 15, 16, 17] : [1, 2, 3, 4, 5, 6, 7, 8, 9]), k = deck.findIndex(function (n) { return V.stewCard(n).spaces.indexOf('castle') >= 0; }), a = deck.splice(k, 1)[0], b = deck.pop();
    var make = function (n) { return { no: n, on: V.stewCard(n).spaces.map(function () { return null; }) }; };
    p.stew = { tier: B.x14p || 0, cards: [make(a), make(b)], deck: deck, board: {}, res: { wild: [] }, crests: [], stones: 0, sales: 0 };
    V.SKINDS.forEach(function (q) { p.stew.board[q] = []; p.stew.res[q] = []; }); p.nolim = true; p.store = [];
    var hk = G.bag.castle.pop(); hk.home = true; p.stew.cards[0].on[V.stewCard(a).spaces.indexOf('castle')] = hk;
    for (var g = 1; g <= 6; g++) { G.gbag.splice(G.gbag.indexOf(g), 1); p.goods[g] = 1; }   /* one crate of every kind */
  };
  V.stewStart = function (G) {
    var s = G.n - 1, p = G.P[s], S = p.stew; p.workers = 0; p.silver = 1; p.arr = G.box.x14c ? 99 : -1; G.seats[s].name = 'Paper steward'; G.seats[s].human = false;
    if (G.box.x14a) [['bld', 2], ['pas', 1], ['ship', 1], ['know', 1]].forEach(function (x) { for (var i = 0; i < x[1]; i++) S.board[x[0]].push(turned(G.bagB.pop())); });
    if (G.box.x14b) ['bld', 'mine', 'castle'].forEach(function (k) { var i = G.bagB.findIndex(function (t) { return t.t === k; }); if (i >= 0) S.board[k].push(G.bagB.splice(i, 1)[0]); });
  };
  function turned(t) { return { id: t.id, t: 'wild' }; }
  function tiles(p) { var S = p.stew, L = []; V.SKINDS.forEach(function (k) { L = L.concat(S.board[k]); }); S.cards.forEach(function (c) { if (c) L = L.concat(c.on.filter(Boolean)); }); return L; }   /* what stands, turned tiles included */
  V.stewTiles = tiles;
  V.stewLore = function (p) { return tiles(p).filter(function (t) { return t.t === 'know'; }).map(function (t) { return V.KNOWBY[t.k].e; }); };
  V.stewSeason = function (p) { p.silver += tiles(p).filter(function (t) { return t.t === 'mine'; }).length; };
  /* the first stall from v on, clockwise, that has a tile passing f: {v, slot, tile} */
  function seek(G, v, f) { for (var k = 0; k < 6; k++) { var d = (v - 1 + k) % 6 + 1, i = G.depots[d].findIndex(function (t) { return t && f(t); }); if (i >= 0) return { v: d, slot: i, tile: G.depots[d][i] }; } return null; }
  function pull(G, x) { G.depots[x.v][x.slot] = null; return x.tile; }

  V.stewTurn = function (G, s, ev, FX) {
    var p = G.P[s], S = p.stew, sel = G.white <= 4 ? 0 : 1, die = FX.die(G), done = []; p.dice = [die, G.white]; p.used = [true, true]; ev.push({ e: 'stewdie', p: s, v: die, card: S.cards[sel] ? sel : 0 });
    if (!S.cards[sel]) sel = 0; if (!S.cards[0]) { ev.push({ e: 'stewidle', p: s }); buyLane(); return; }
    function score(n, why) { if (n) { p.vp += n; ev.push({ e: 'score', p: s, n: n, why: why }); } }
    function silver(n) { p.silver += n; ev.push({ e: 'silver', p: s, n: n }); }
    function sell() {
      S.sales++; var L = Object.keys(p.goods).filter(function (g) { return p.goods[g] > 0; }).sort(function (a, b) { return p.goods[b] - p.goods[a] || a - b; }); if (!L.length) return; var g = +L[0], n = p.goods[g]; delete p.goods[g]; p.sold += n;
      ev.push({ e: 'sell', p: s, g: g, n: n }); silver(1); score(n * Math.max(2, G.n) + (G.box.x8 ? 1 : 0), 'goods');
    }
    function reserve(t, x) { S.res[t.t === 'wild' ? 'wild' : t.t].push(t); ev.push({ e: 'stewres', p: s, tile: t, from: x ? 'd' + x.v : 'black', slot: x && x.slot }); }
    function toReserve(kinds) { for (var i = 0; i < kinds.length; i++) { var x = seek(G, G.white, function (t) { return t.t === kinds[i]; }); if (x) { reserve(pull(G, x), x); return; } } }
    function put(ci, i, t, from) { S.cards[ci].on[i] = t; ev.push({ e: 'stewput', p: s, card: ci, i: i, tile: t, from: from ? 'd' + from.v : 'res', slot: from && from.slot }); done.push([S.cards[ci].no, i]); }
    /* one take: a tile of a stall that fits the first open space; else the reserve; else a turned tile; else 2 silver */
    function choose(ci, v, bonus) {
      var c = S.cards[ci], C = V.stewCard(c.no), O = open(c), i, k, d;
      for (k = 0; k < 6; k++) { d = (v - 1 + k) % 6 + 1; for (i = 0; i < O.length; i++) { var at = G.depots[d].findIndex(function (t) { return t && t.t === C.spaces[O[i]]; }); if (at >= 0) { var x = { v: d, slot: at, tile: G.depots[d][at] }; pull(G, x); put(ci, O[i], x.tile, x); effect(x.tile); return; } } }
      for (i = 0; i < O.length; i++) if (S.res[C.spaces[O[i]]].length) { var t = S.res[C.spaces[O[i]]].pop(); put(ci, O[i], t); effect(t); return; }
      if (S.res.wild.length) { put(ci, O[0], S.res.wild.pop()); return; }
      at = G.black.findIndex(Boolean); if (at >= 0) { var b = turned(G.black[at]); G.black[at] = null; reserve(b); ev[ev.length - 1].slot = at; return; }
      silver(2);
    }
    function again(ci) {   /* a second take with the white die: this card, else the other one, else a sale */
      if (S.cards[ci] && open(S.cards[ci]).length) return choose(ci, G.white, 1); if (S.cards[1 - ci] && open(S.cards[1 - ci]).length) return choose(1 - ci, G.white, 1); sell();
    }
    function effect(t) {
      if (t.t === 'castle' || t.k === 'hoist') return again(sel);
      if (t.t === 'pas') {
        var by = {}, all = tiles(p); all.forEach(function (x) { if (x.t === 'pas') by[x.k] = (by[x.k] || 0) + x.n; });
        return score(t.k === 'flock' ? 2 + Math.max.apply(null, [0].concat(Object.keys(by).filter(function (k) { return k !== 'flock'; }).map(function (k) { return by[k]; }))) : by[t.k] + (by.flock || 0), 'animals');
      }
      if (t.t === 'ship') {
        var best = 0, n = 0; for (var k = 0; k < 6; k++) { var d = (G.white - 1 + k) % 6 + 1; if (G.goodsAt[d].length > n) { n = G.goodsAt[d].length; best = d; } }
        if (best) { var L = G.goodsAt[best].splice(0); L.forEach(function (g) { p.goods[g] = (p.goods[g] || 0) + 1; }); ev.push({ e: 'goods', p: s, from: best, goods: L, lost: 0, left: 0 }); } p.pos++; p.arr = ++G.arrc; ev.push({ e: 'track', p: s, pos: p.pos }); return;
      }
      if (t.t !== 'bld') return;
      switch (t.k) {
        case 'mint': return silver(2); case 'inn': return score(2, 'tower'); case 'tower': return score(4, 'tower'); case 'carp': return toReserve(['bld']); case 'chapel': return toReserve(['castle', 'mine', 'know']); case 'mkt': return toReserve(['ship', 'pas']); case 'store': return sell();
        case 'pale': var y = seek(G, G.white, function (q) { return !S.res[q.t].length; }) || seek(G, G.white, Boolean); return y ? reserve(pull(G, y), y) : silver(1);
        case 'hall':   /* the fullest pile of the reserve that fits a card, the chosen card first */
          for (var o = 0; o < 2; o++) { var ci = o ? 1 - sel : sel, c = S.cards[ci]; if (!c) continue; var C = V.stewCard(c.no), fit = open(c).filter(function (i) { return S.res[C.spaces[i]].length; }).sort(function (a, b) { return S.res[C.spaces[b]].length - S.res[C.spaces[a]].length || a - b; })[0]; if (fit != null) { var z = S.res[C.spaces[fit]].pop(); put(ci, fit, z); return effect(z); } }
      }
    }
    function signs() { var L = done; done = []; L.forEach(function (x) { var C = V.stewCard(x[0]); if (C.sell === x[1]) sell(); if (C.trees.indexOf(x[1]) >= 0 && G.orow) { var n = G.orow.length, k0 = n === 6 ? G.white - 1 : Math.floor((G.white - 1) / 2); for (var k = 0; k < n; k++) { var q = (k0 + k) % n; if (G.orow[q]) { G.orow[q] = null; p.trees++; ev.push({ e: 'stewtree', p: s, from: 'row', slot: q }); break; } } } }); }
    function spot(kind, len) {   /* where on the board the newest tile of a row lies: the tiles laid at the start have their own places */
      var pre = (G.box.x14a && V.SPREa[kind] || []).concat(G.box.x14b && V.SPREb[kind] || []), free = []; for (var i = 0; i < V.SSPACES[kind]; i++) if (pre.indexOf(i) < 0) free.push(i); return free[len - 1 - pre.length];
    }
    function finish() {   /* full cards score, their tiles move to the board; a colour filled there takes its bonus */
      for (var guard = 0; guard < 6; guard++) {
        var ci = [0, 1].filter(function (i) { return S.cards[i] && !open(S.cards[i]).length; })[0]; if (ci == null) return;
        var c = S.cards[ci], C = V.stewCard(c.no), extra = 0; ev.push({ e: 'stewcard', p: s, no: c.no }); score(C.pts[S.tier], 'card');
        c.on.forEach(function (t, i) { var kind = C.spaces[i], L = S.board[kind]; L.push(t);
          if (G.box.x14d && (V.SFREE[kind] || []).indexOf(spot(kind, L.length)) >= 0) extra++;
          if (L.length === V.SSPACES[kind]) { var r = G.colTaken[kind] || 0; G.colTaken[kind] = r + 1; score(V.COLOUR_BONUS[Math.max(2, G.n)][r] || 0, 'colour'); } });
        if (C.stone && G.box.x4) { S.stones++; if (S.stones === 2) score(V.PHASE_BONUS[Math.min(4, G.phase)], 'stones'); if (S.stones === 3) { var k3 = G.stoneTaken = (G.stoneTaken || 0) + 1; score(V.COLOUR_BONUS[Math.max(2, G.n)][k3 - 1] || 0, 'stonebonus'); } }
        if (C.crest && G.crests) for (var k = 0; k < 6; k++) { var d = (G.white - 1 + k) % 6 + 1; if (G.crests[d].length) { var id = Math.min.apply(null, G.crests[d]); G.crests[d].splice(G.crests[d].indexOf(id), 1); S.crests.push(id); ev.push({ e: 'crest', p: s, id: id, from: d }); break; } }
        S.cards[ci] = null; var next = S.deck.pop(), fresh = next ? { no: next, on: V.stewCard(next).spaces.map(function () { return null; }) } : null;
        if (ci === 0) { S.cards[0] = S.cards[1]; S.cards[1] = null; sel = 0; }
        for (; extra > 0; extra--) again(0); signs();   /* free turns go to the card that is left, before a new one comes */
        if (!S.cards[0]) S.cards[0] = fresh; else S.cards[1] = fresh;
      }
    }
    function buyLane() {
      if (p.silver < 2) return; var at;
      if (G.ostore && G.ostore.some(Boolean)) { var n = G.ostore.length, k0 = n > 1 ? Math.floor((G.white - 1) / 2) : 0; for (var k = 0; k < n; k++) { at = (k0 + k) % n; if (G.ostore[at]) { G.ostore[at] = null; p.trees++; silver(-2); ev.push({ e: 'stewtree', p: s, from: 'store', slot: at }); return; } } }
      at = -1; V.SKINDS.concat('').some(function (kind) { if (kind && S.res[kind].length) return false; at = G.black.findIndex(function (t) { return t && (!kind || t.t === kind); }); return at >= 0; }); if (at < 0) return;
      var t = G.black[at]; G.black[at] = null; silver(-2); reserve(t); ev[ev.length - 1].slot = at;
    }
    choose(sel, die); signs(); finish(); buyLane();
  };
  /* its last count: 4 a lore tile, 1 a crate, silver and reserve tile, 2 a tile on an open card, crests and trees by number */
  V.stewEnd = function (G, p) {
    var S = p.stew, b = { silver: p.silver, workers: 0, goods: 0, lore: 4 * V.stewLore(p).length, reserve: S.res.wild.length, cards: 0 }; V.goodsTypes(p).forEach(function (g) { b.goods += p.goods[g]; }); V.SKINDS.forEach(function (k) { b.reserve += S.res[k].length; });
    S.cards.forEach(function (c) { if (c) b.cards += 2 * c.on.filter(Boolean).length; }); if (G.crests) b.crest = [0, 8, 15, 25, 40][Math.min(4, S.crests.length)]; if (G.orow) b.trees = V.TREEPTS[Math.min(13, p.trees)]; return b;
  };
})(VB);
if (typeof module !== 'undefined') module.exports = VB;
