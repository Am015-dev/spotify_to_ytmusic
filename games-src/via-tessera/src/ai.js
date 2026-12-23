// Via Tessera computer players. A turn = one card play plus its choices. Each candidate turn is simulated on a clone and scored
// by a value function (score now + goods, coins, reach and cards in hand). Levels: easy (shallow, noisy), normal, hard (also plays the next two turns in its head).
(function (root) {
  var VT = root.VT || require('./engine.js'), D = VT.D, GOODS = D.GOODS, PRICE = D.PRICE;
  var VAI = {};
  var W = { easy: { noise: 9, look: 0.6 }, normal: { noise: 1.5, look: 1 }, hard: { noise: 0, look: 1.15 } };

  // a copy to think on: about 1.6 times as fast as VT.clone (JSON), and without the log
  function deepCopy(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) { var a = new Array(o.length); for (var i = 0; i < o.length; i++) a[i] = deepCopy(o[i]); return a; }
    var c = {}; for (var k in o) c[k] = k === 'log' ? [] : deepCopy(o[k]); return c;
  }

  // value of a position for seat pi: final score + what the position is worth for the rest of the game
  VAI.value = function (G, pi, lvl) {
    var p = G.pl[pi], w = W[lvl] || W.normal, s = VT.score(G, pi).total;
    var phase = Math.min(1, (G.turn / G.np) / 24);      // 0 at the start, 1 late
    var future = 0;
    var wealth = p.coins; VT.goodsOf(p).forEach(function (g) { wealth += p.goods[g] * PRICE[g]; });
    if (p.fish) { wealth += p.fish * D.FISH_COINS; future += Math.min(p.fish, 6) * 0.6; }   // fish buy stalls later
    future += Math.min(wealth, 40) * 0.22 + Math.max(0, wealth - 40) * 0.06;   // goods and coins trade at par, so value them as one pile
    future += Math.min(p.goods.brick, 3) * 1.4 + Math.min(p.goods.food, 2) * 0.6 + Math.min(p.goods.tool, 2) * 0.4;   // what houses and new colonists need
    if (p.goods.salt) future += Math.min(p.goods.salt, 3) * 1.5;   // salt fits every bill
    if (p.tiles) p.tiles.forEach(function (id) { future += D.TILES[id].blue ? 6 : D.TILES[id].role === 'end' ? 0 : 2.5; });   // a forum tile in reserve
    future += p.houses.length * 5;
    future += VT.onBoard(p) * 1.5;
    p.houses.forEach(function (cid) { future += PRICE[G.city[cid].g] * 0.3; });
    future += (p.hand.length + p.disc.length - D.HAND(G, pi).length) * (G.deck.length === 0 ? 5 : 3);
    future += VT.nearCities(G, pi).filter(function (cid) { return G.city[cid].h.indexOf(pi) < 0; }).length * 0.5;
    if (VT.room(p) < 2) future -= 1.5;
    var hasTrib = p.hand.some(function (id) { return D.CARDS[id].act === 'trib'; });
    if (!hasTrib) future -= 1.2;
    if (p.hand.length === 0) future -= 6;
    if (G.deck.length === 0) future += needBonus(G, pi);
    if (G.lone && G.lone.mode !== 'third' && pi < G.np) s -= VT.score(G, G.np).total * 0.7;   // against Nemo his points count as well
    return s * (0.6 + 0.4 * phase) + future * (1 - 0.5 * phase) * w.look;
  };

  // all ways to finish the pending action greedily (each sub-choice picks the best next state): returns the final state
  function finish(G, pi, lvl, budget) {
    var guard = 0;
    while (G.phase === 'play' && VT.sideToAct(G) === pi && (G.pend || (G.drop && G.drop.length)) && guard++ < 40) {
      var m = bestStep(G, pi, lvl, budget, true);
      VT.performMove(G, m);
    }
    return G;
  }
  VAI.finish = finish;
  function bestStep(G, pi, lvl, budget, inHead) {   // inHead: an imagined future; forum tiles are only weighed for the real step
    var ms = VT.validMoves(G), pd = G.pend;
    if (inHead && G.forum) ms = ms.filter(function (m) { return m.t !== 'tile'; });
    if (G.drop && G.drop.length) { // drop the cheapest good
      return ms.slice().sort(function (a, b) { return PRICE[a.g] - PRICE[b.g]; })[0];
    }
    if (pd.h === 'merc') { if (ms.some(function (m) { return m.id === 'bazaar'; }) && lvl !== 'easy') return { t: 'tile', id: 'bazaar' }; return { t: 'trade', ops: VAI.trade(G, pi, lvl) }; }
    if (pd.h === 'arch-move') return archMove(G, pi, lvl, ms);
    if (pd.h === 'start') {   // teams: a first town with good towns around it
      var bs = null, bsv = -1; ms.forEach(function (m) { var s = 0; D.ROUTES.forEach(function (r) { var o = r.a === m.c ? r.b : r.b === m.c ? r.a : null; if (o && G.city[o]) s += PRICE[G.city[o].g] + 2; }); s += PRICE[G.city[m.c].g]; if (s > bsv) { bsv = s; bs = m; } }); return bs;
    }
    if (pd.h === 'god') return ms.slice().sort(function (a, b) { return b.pts - a.pts; })[0];
    if (pd.h === 'legat') {   // name the card the partner would do best with
      var c0 = deepCopy(G); VT.performMove(c0, { t: 'done' }); if (VT.sideToAct(c0) !== VT.mate(G, pi) || c0.pend) return { t: 'done' };
      var pm = VAI.choose(c0, 'easy'); return pm && pm.t === 'play' ? { t: 'suggest', i: pm.i } : { t: 'done' };
    }
    var best = null, bv = -1e9;
    ms.forEach(function (m) {
      var c = deepCopy(G); VT.performMove(c, m);
      if (c.pend && VT.sideToAct(c) === pi && budget > 0) finish(c, pi, lvl, budget - 1);
      var v = VAI.value(c, pi, lvl);
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }
  // moves: aim colonists at the best city they can build in this turn or next
  function archMove(G, pi, lvl, ms) {
    var moves = ms.filter(function (m) { return m.t === 'mv' || m.t === 'sail' || m.t === 'prize'; });
    if (!moves.length) return { t: 'mdone' };
    var base = deepCopy(G); base.pend = VT.toBuild(base.pend);
    var bv = buildValue(base, pi, lvl), best = { t: 'mdone' };
    moves.forEach(function (m) {
      var c = deepCopy(G); VT.performMove(c, m); if (c.pend.h === 'buy') VT.performMove(c, VAI.choose(c, lvl)); var c2 = deepCopy(c); c2.pend = VT.toBuild(c2.pend);
      var v = buildValue(c2, pi, lvl) + 0.05 * c.pend.steps + spotValue(c, pi);
      if (v > bv + 0.01) { bv = v; best = m; }
    });
    return best;
  }
  function buildValue(G, pi, lvl) { finish(G, pi, lvl, 0); return VAI.value(G, pi, lvl); }
  // how promising the cities around my colonists are (unbuilt by me, good value, cheap)
  function spotValue(G, pi) {
    var v = 0; VT.nearCities(G, pi).forEach(function (cid) { var c = G.city[cid]; if (c.h.indexOf(pi) < 0) v += 0.35 + PRICE[c.g] * 0.06 - c.h.length * 0.2; });
    if (G.fort) G.pl[pi].cols.forEach(function (c) { if (c.t === 'L' && c.at && c.at.r != null) [VT.ROUTE[c.at.r].a, VT.ROUTE[c.at.r].b].forEach(function (id) { if (G.fort[id]) v += 0.3; }); });   // a marker to fetch with the next Herald
    return v;
  }

  // trading: sell what we can't use, buy what the best build or card needs (at most 2 kinds)
  VAI.trade = function (G, pi, lvl) {
    var p = G.pl[pi], best = [], bv = VAI.value(G, pi, lvl);
    var cands = [];
    GOODS.forEach(function (g) { for (var n = 1; n <= 4; n++) { cands.push([g, n]); if (p.goods[g] >= n) cands.push([g, -n]); } });
    var singles = cands.filter(function (o) { return VT.validTrade(G, pi, [o]); });
    function val(ops) { var c = deepCopy(G); ops.forEach(function (o) { c.pl[pi].goods[o[0]] += o[1]; }); c.pl[pi].coins += VT.tradeCoins(G, pi, ops); return VAI.value(c, pi, lvl) + needBonus(c, pi); }
    bv += needBonus(G, pi);
    singles.forEach(function (a) { var v = val([a]); if (v > bv) { bv = v; best = [a]; } });
    if (lvl !== 'easy') singles.forEach(function (a) { singles.forEach(function (b) { if (a[0] >= b[0]) return; var ops = [a, b]; if (!VT.validTrade(G, pi, ops)) return; var v = val(ops); if (v > bv) { bv = v; best = ops; } }); });
    if (best.length && lvl !== 'easy' && VT.tradeKinds(G, pi) > 2) singles.forEach(function (a) { var ops = best.concat([a]); if (!VT.validTrade(G, pi, ops)) return; var v = val(ops); if (v > bv) { bv = v; best = ops; } });   // Wholesaler, Bazaar
    return best;
  };
  // goods that unlock a build next to my colonists or a market card are worth more than their price
  function needBonus(G, pi) {
    var p = G.pl[pi], b = 0;
    VT.nearCities(G, pi).forEach(function (cid) { if (G.city[cid].h.indexOf(pi) < 0 && VT.built(p) < D.HOUSES && VT.stage(G, VT.CITY[cid].p) < 3) { if (VT.canPay(G, pi, VT.buildCost(G, pi, cid))) b += 1.2; } });
    // late game: the market must empty for the game to end, so the leader wants goods for the last cards
    var lead = G.pl.every(function (q, o) { return o === pi || VT.score(G, pi).total >= VT.score(G, o).total; }), cardB = G.deck.length === 0 ? (lead || G.turn > 80 * G.np ? 4 : 1.5) : 0.5;
    G.disp.forEach(function (id, s) { if (id != null && VT.canBuyCard(G, pi, s, false)) b += cardB; });
    return Math.min(b, G.deck.length === 0 ? 9 : 4);
  }

  // Hard: the two best cards are played on in its head for two more turns, everybody as Normal would; it keeps the one that stands best against the rivals
  function ahead(G, pi) { var r = -1e9; G.pl.forEach(function (q, o) { if (o !== pi) r = Math.max(r, VAI.value(G, o, 'normal')); }); return VAI.value(G, pi, 'normal') - 0.5 * r; }
  function deep(list, pi) {
    var top = list.sort(function (a, b) { return b.v - a.v; }).slice(0, 2);
    if (top.length < 2) return top[0].m;
    top.forEach(function (x) {
      var c = deepCopy(x.c); c.rs = 12345; c.nofish = 1;
      for (var i = c.deck.length - 1; i > 0; i--) { var j = Math.floor(VT.rnd(c) * (i + 1)), t = c.deck[i]; c.deck[i] = c.deck[j]; c.deck[j] = t; }   // it does not know the hidden cards: a made-up order
      if (c.forum) c.forum.stack.sort(function () { return VT.rnd(c) - 0.5; });
      for (var k = 0; k < 2 && c.phase === 'play'; k++) { var p = VT.sideToAct(c); VT.performMove(c, VAI.choose(c, 'normal')); finish(c, p, 'normal', 0); }
      x.d = ahead(c, pi);
    });
    return top[1].d > top[0].d ? top[1].m : top[0].m;
  }

  // what a blue tile is worth as a start, in points: the computer bids up to that
  var RATE = { store: 4, guest: 2, path: 4, guild: 4, crier: 3, kiln: 2, haggle: 4, whole: 3, clerk: 3, tax: 4, spy: 3, broker: 4, taster: 2, errand: 3, short: 2, taste: 3, wine: 2, pawn: 3, veteran: 4 };
  function auction(G, lvl) {
    var a = G.auc, w = function (id) { return RATE[id] - (lvl === 'easy' ? 2 : 0); }, best = 0;
    if (a.k == null) { a.tiles.forEach(function (id, k) { if (w(id) > w(a.tiles[best])) best = k; }); return { t: 'offer', k: best, b: 0 }; }
    var worst = Math.min.apply(null, a.tiles.map(w));   // passing still brings one of the others
    return a.high + 1 <= w(a.tiles[a.k]) - worst ? { t: 'bid', b: a.high + 1 } : { t: 'pass' };
  }

  // teams: the partner's half of the turn is played on, then both positions count
  function withMate(c, pi, lvl) {
    var mate = VT.mate(c, pi), g = 0;
    if (c.phase === 'play' && VT.sideToAct(c) === mate && !c.pend && !(c.drop && c.drop.length)) {   // he has to play a card of his own
      var bv = -1e9, bc = c; VT.validMoves(c).forEach(function (m) { if (m.t !== 'play' || D.CARDS[c.pl[mate].hand[m.i]].act === 'legat') return; var d = deepCopy(c); VT.performMove(d, m); finish(d, mate, lvl, 0); while (d.phase === 'play' && d.pend && [pi, mate].indexOf(VT.sideToAct(d)) >= 0 && g++ < 60) finish(d, VT.sideToAct(d), lvl, 0); var v = VAI.value(d, pi, lvl) + VAI.value(d, mate, lvl); if (v > bv) { bv = v; bc = d; } });
      return bc === c ? VAI.value(c, pi, lvl) + VAI.value(c, mate, lvl) : bv;
    }
    while (c.phase === 'play' && c.pend && [pi, mate].indexOf(VT.sideToAct(c)) >= 0 && g++ < 12) finish(c, VT.sideToAct(c), lvl, 0);
    return VAI.value(c, pi, lvl) + VAI.value(c, mate, lvl);
  }

  // choose the whole next step for the side to act (a 'play' or a sub-choice)
  VAI.choose = function (G, lvl) {
    var pi = VT.sideToAct(G), w = W[lvl] || W.normal;
    if (G.auc) return auction(G, lvl);
    if (G.lone && !G.dice0) { G = deepCopy(G); G.rs = (G.rs ^ 0x5bd1e995) >>> 0; G.dice0 = 1; }   // it does not know Nemo's next dice
    if (G.pend && G.pend.h === 'veto') return { t: 'keep' };
    if (G.pend || (G.drop && G.drop.length)) return bestStep(G, pi, lvl, lvl === 'easy' ? 0 : 1);
    var ms = VT.validMoves(G), best = null, bv = -1e9, seen = {}, list = [], tiles = ms.filter(function (m) { return m.t === 'tile'; });
    if (tiles.length) {   // a forum tile first, if it is worth more used than kept
      var tv = VAI.value(G, pi, lvl) + 0.8, tb = null;
      tiles.forEach(function (m) { var c = deepCopy(G); VT.performMove(c, m); if (c.pend && c.pend.free) finish(c, pi, lvl, 0); var v = VAI.value(c, pi, lvl); if (v > tv) { tv = v; tb = m; } });
      if (tb) return tb;
      ms = ms.filter(function (m) { return m.t !== 'tile'; });
    }
    var stalls = ms.filter(function (m) { return m.t === 'stall'; });
    if (stalls.length) {   // a walk through the fish market first, if it beats keeping the fish
      var fv = VAI.value(G, pi, lvl) + 0.5, fb = null;
      stalls.forEach(function (m) { var c = deepCopy(G); VT.performMove(c, m); finish(c, pi, lvl, 0); var v = VAI.value(c, pi, lvl); if (v > fv) { fv = v; fb = m; } });
      if (fb) return fb;
      ms = ms.filter(function (m) { return m.t !== 'stall'; });
    }
    ms.forEach(function (m) {
      var cd = D.CARDS[G.pl[pi].hand[m.i]], key = cd.act + cd.god + cd.spec + cd.coins; if (seen[key]) return; seen[key] = 1;   // two equal cards: look once
      var c = deepCopy(G); VT.performMove(c, m); finish(c, pi, lvl, lvl === 'easy' || G.team ? 0 : 1);   // teams: the partner's half is looked at as well, so no deeper here
      var v = (G.team ? withMate(c, pi, lvl) : VAI.value(c, pi, lvl)) + (G.tt && G.tt.tip === G.pl[pi].hand[m.i] ? 8 : 0) + (w.noise ? (VT.rnd(c) - 0.5) * w.noise : 0);
      list.push({ m: m, v: v, c: c });
      if (v > bv) { bv = v; best = m; }
    });
    return lvl === 'hard' && !G.team && list.length ? deep(list, pi) : best;
  };
  // the whole plan for a card play (for hints): the moves the computer would make, in order
  VAI.plan = function (G, lvl) {
    var c = deepCopy(G), pi = VT.sideToAct(c), out = [];
    var m = VAI.choose(c, lvl); out.push(m); VT.performMove(c, m);
    var guard = 0;
    while (c.phase === 'play' && VT.sideToAct(c) === pi && (c.pend || (c.drop && c.drop.length)) && guard++ < 40) { m = VAI.choose(c, lvl); out.push(m); VT.performMove(c, m); }
    return out;
  };
  root.VAI = VAI;
  if (typeof module !== 'undefined') module.exports = VAI;
})(typeof window !== 'undefined' ? window : global);
