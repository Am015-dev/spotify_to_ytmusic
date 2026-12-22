// Ochre Horizon computer players: they look one move ahead on a copy of the table and value it in credits: points, income still to come, engine,
// land around their cities, goals in reach. Every rival follows a plan the player can read (OHAI.PLANS) and spoil.
// Levels: easy (misjudges a lot, never funds prizes), normal (misjudges now and then), hard (does not). The advice plays like hard.
(function (root) {
  var OH = root.OH || require('./engine.js');
  var ENV = typeof process !== 'undefined' ? process.env : {}, NOISE = { easy: ENV.OH_EASY ? +ENV.OH_EASY : 85, normal: ENV.OH_NOISE !== undefined ? +ENV.OH_NOISE : 19, hard: 0 }, HARD = { trw: +ENV.H_T || 0, buy: +ENV.H_B || 3.2, vp: +ENV.H_V || 1, act: +ENV.H_A || .8, opp: +ENV.H_O || .5 }, NORM = { trw: 2, buy: 3.2, vp: 1, act: .8, opp: .5 }, K = NORM, FIX = null, HINT = false;
  // w: what this plan likes. tags, production and tiles in credits on top of their plain worth
  var PLANS = {
    towns: { name: 'Towns and gardens', aim: 'cities with greenery around them', goal: 'cities', prize: 'land', tags: { city: 5, plant: 1 }, prod: { plant: .3, mc: .1 }, city: 7, green: 2 },
    green: { name: 'A green planet', aim: 'plants, greenery and animals', goal: 'greens', prize: 'land', tags: { plant: 3, animal: 3, microbe: 2 }, prod: { plant: .7 }, city: 1, green: 5 },
    works: { name: 'Steel and stone', aim: 'building tags paid with steel', goal: 'build', prize: 'mine', tags: { building: 3 }, prod: { steel: .6 }, city: 3, green: 0 },
    sky: { name: 'Ships and comets', aim: 'space cards paid with titanium', goal: 'terra', prize: 'mine', tags: { space: 2, jovian: 2.5 }, prod: { ti: .35 }, city: 1, green: 0 },
    lab: { name: 'Science first', aim: 'science tags and many cards', goal: 'hand', prize: 'sci', tags: { science: 2.5 }, prod: { mc: .15 }, city: 0, green: 0 },
    heat: { name: 'Warm the planet', aim: 'energy and heat for the temperature', goal: 'terra', prize: 'heat', tags: { power: 2, building: 1 }, prod: { heat: .35, energy: .3 }, city: 0, green: 0 }
  };
  function left(G) { return (OH.TEMP_MAX - G.temp) / 2 + (OH.OXY_MAX - G.oxy) + (OH.OCEAN_MAX - G.oceans); }
  function gensLeft(G) {
    if (G.solo) return Math.max(.4, OH.SOLO_GENS - G.gen + .6);
    return Math.max(.35, (+ENV.OH_G || 11.5) * Math.pow(left(G) / 42, +ENV.OH_P || .9) / Math.pow(G.pl.length / 2, .6));
  }
  function opVal(o, c, U) {   // rough worth of one step of an action, in credits
    var n = o.n || 1;
    if (o.op === 'gain' || o.op === 'lose') return n * U.st[o.r]; if (o.op === 'prod') return n * U.pr[o.r] * U.gl;
    if (o.op === 'temp' || o.op === 'oxy' || o.op === 'ocean' || o.op === 'tr') return n * U.tr; if (o.op === 'draw') return n * 3.5;
    if (o.op === 'addres' || o.op === 'useres') { var v = c.vp && c.vp.per === 'res' ? U.vp / (c.vp.every || 1) : 1.5; return n * v; }
    if (o.op === 'rprod') return 3; if (o.op === 'gainper') return n * 3; return 2;
  }
  function units(G, p) {
    var gl = FIX || gensLeft(G), vp = (5 + 3 * (1 - Math.min(1, gl / 12))) * K.vp, tr = vp + gl * .95 + K.trw, done = left(G) === 0, plan = PLANS[G.pl[p].plan] || {}, w = plan.prod || {};
    var heat = G.temp < OH.TEMP_MAX ? tr / 8 * .85 : .05, plant = ((G.oxy < OH.OXY_MAX ? tr : 0) + vp * 1.6) / OH.greenCost(p) * .85;
    var st = { mc: done ? .1 : Math.min(1, .35 + gl * .32), steel: gl < 1 ? .5 : 1.7, ti: gl < 1 ? .7 : 2.6, plant: plant, energy: heat * .9, heat: heat };
    var pr = { mc: 1, steel: 1.6 + (w.steel || 0), ti: 2.5 + (w.ti || 0), plant: plant + (w.plant || 0), energy: Math.max(1, heat) + (w.energy || 0), heat: heat + (w.heat || 0) };
    pr.mc += w.mc || 0; return { gl: Math.max(0, gl - .5), vp: vp, tr: tr, st: st, pr: pr, plan: plan };
  }
  function value(G, p) {
    var P = G.pl[p], U = units(G, p), W = U.plan, v = 0, sc = OH.score(p), r;
    v += sc.total * U.vp + sc.tr * (U.gl * .95 + K.trw);
    for (r in U.pr) { v += P.prod[r] * U.pr[r] * U.gl; var cap = { mc: 45, steel: 12, ti: 9, plant: 16, energy: 8, heat: 16 }[r]; v += (Math.min(P[r], cap) + .5 * Math.max(0, P[r] - cap)) * U.st[r]; }
    v += Math.min(P.hand.length, 9) * 2.4 * Math.min(1, U.gl / 2) + Math.max(0, P.hand.length - 9) * (W.goal === 'hand' && !G.solo && G.milestones.hand === undefined ? 2 : .8);
    OH.actionSources(p).forEach(function (id) {
      var c = OH.card(id), b = 0; c.action.forEach(function (a) { var x = 0; a.do.forEach(function (o) { x += opVal(o, c, U); }); a.cost.forEach(function (o) { x -= opVal(o, c, U); }); if (x > b) b = x; });
      v += Math.min(b, 9) * U.gl * K.act;
    });
    v += OH.effects(p).length * 1.8 * U.gl;
    if (W.tags) for (r in W.tags) v += Math.min(8, OH.tagCount(p, r)) * W.tags[r] * Math.min(1, U.gl / 3);
    var room = Math.min(1, U.gl / 4), n = 0;
    for (var s in G.tiles) { var T = G.tiles[s]; if (T.o !== p || T.t !== 'city') continue; n++; ((OH.MAP.spaces[s] || {}).adj || []).forEach(function (a) { if (!G.tiles[a] && !OH.MAP.spaces[a].ocean) v += .38 * U.vp * room; }); }
    v += Math.min(n, 4) * (W.city || 0) + Math.min(OH.greeneries(p), 5) * (W.green || 0);
    if (!G.solo) {
      if (Object.keys(G.milestones).length < 3) OH.MAP.MILESTONES.forEach(function (m) { if (G.milestones[m.k] === undefined) { var q = Math.min(1, OH.mileMetric(p, m.m) / m.need); v += Math.pow(m.k === 'terra' ? Math.max(0, q * 2.33 - 1.33) : q, 2) * U.vp * (W.goal === m.k ? 3 : 1.8); } });
      if (W.prize) { var A = OH.MAP.AWARDS.filter(function (a) { return a.k === W.prize; })[0], mine = OH.awardMetric(p, A.m), top = Math.max.apply(null, OH.others(p).map(function (q) { return OH.awardMetric(q, A.m); })); v += Math.max(-3, Math.min(3, mine - top)) * 1.2; }
    }
    return v;
  }
  function evalState(G, p) {
    var o = OH.others(p), L = left(G);
    if (G.solo) return value(G, p) + (42 - L) * 9;
    if (L < 9) { var d = OH.score(p).total - Math.max.apply(null, o.map(function (q) { return OH.score(q).total; })); return base(G, p, o) + (9 - L) * Math.max(-2, Math.min(4, d * .4)); }   // ahead: finish it; behind: do not hurry
    return base(G, p, o);
  }
  function base(G, p, o) { return value(G, p) - (o.length ? K.opp * Math.max.apply(null, o.map(function (q) { return value(G, q); })) : 0); }
  function strip(G) { var l = G.log, e = G.ev; G.log = []; G.ev = []; var s = JSON.stringify(G); G.log = l; G.ev = e; return s; }
  // run f on a copy of the table; the real one stays untouched
  function onCopy(f) { var G0 = OH.G, G1 = JSON.parse(strip(G0)); OH.G = G1; try { return f(G1); } finally { OH.G = G0; } }
  function settle(p, depth) {
    var G = OH.G, guard = 0;
    while (G.pending && guard++ < 12) {
      var mv = OH.validMoves(); if (!mv.length) break;
      OH.performMove(G.pending.h === 'place' ? bestPlace(G, G.pending.p, mv) : G.pending.h === 'target' ? bestTarget(G, G.pending.p, mv) : mv.length > 1 && depth < 1 ? pickBest(mv, G.pending.p, depth + 1).m : mv[0]);
    }
  }
  function placeScore(G, p, t, s) {
    var S = OH.MAP.spaces[s] || OH.MAP.OFFMAP[s], v = 0, U = units(G, p);
    S.bonus.forEach(function (b) { v += b === 'card' ? 3 : U.st[b]; });
    S.adj.forEach(function (a) {
      var T = G.tiles[a], A = OH.MAP.spaces[a];
      if (!T) { if (t === 'city') v += A.ocean ? .8 : .38 * U.vp; if (t === 'greenery' && !A.ocean) v += .3; return; }
      if (T.t === 'ocean') v += 2;
      if (t === 'greenery' && T.t === 'city') v += T.o === p ? U.vp : -U.vp * .6;
      if (t === 'city' && T.t === 'greenery') v += U.vp * (T.o === p ? 1 : 1.1);
      if (t === 'ocean' && T.o >= 0) v += T.o === p ? .8 : -.8;
      if (t === 'special' && T.t === 'city' && T.o !== p && T.o >= 0) v += 1.5;
    });
    return v;
  }
  function bestPlace(G, p, mv) { var t = G.pending.d.t, b = mv[0], bs = -1e9; mv.forEach(function (m) { var s = placeScore(G, p, t, m.s); if (s > bs) { bs = s; b = m; } }); return b; }
  function bestTarget(G, p, mv) { var b = mv[0], bs = -1e9; mv.forEach(function (m) { var s = m.p === p ? -1e6 : OH.score(m.p).total + G.pl[m.p].prod.mc; if (s > bs) { bs = s; b = m; } }); return b; }
  function tryMove(m, p, depth) { return onCopy(function (G) { if (!OH.performMove(m)) return -1e9; settle(p, depth || 0); return evalState(G, p); }); }
  function pickBest(moves, p, depth) { var best = null, bv = -1e9; moves.forEach(function (m) { var v = tryMove(m, p, depth); if (v > bv) { bv = v; best = m; } }); return { m: best, v: bv }; }
  // worth of owning a card: play it on a copy with money topped up; a requirement still far away lowers it
  function cardWorth(p, id) {
    var c = OH.CARDS[id], ok = OH.reqOk(p, c.req), rq = c.req, w;
    c.req = null;
    try {
      w = onCopy(function (G) {
        var P = G.pl[p]; P.mc += 80; var keep = P.mc, base = evalState(G, p); P.hand.push(id);
        G.phase = 'action'; G.turn = p; G.pending = null; G.q = []; G.acts = 0; P.passed = false;
        if (!OH.playable(p, id) || !OH.performMove({ t: 'play', id: id })) return -20;
        settle(p, 1); P.mc = keep; return evalState(G, p) - base - OH.cardCost(p, id) * units(G, p).st.mc;
      });
    } finally { c.req = rq; }
    if (!ok) { var far = rq.temp && rq.temp.max !== undefined && OH.G.temp > rq.temp.max || rq.oxy && rq.oxy.max !== undefined && OH.G.oxy > rq.oxy.max ? 99 : 0, g = OH.G; if (rq.temp && rq.temp.min !== undefined) far += Math.max(0, rq.temp.min - g.temp) / 2; if (rq.oxy && rq.oxy.min !== undefined) far += Math.max(0, rq.oxy.min - g.oxy); if (rq.ocean && rq.ocean.min !== undefined) far += Math.max(0, rq.ocean.min - g.oceans); if (rq.tags) far += 3; w = w > 0 ? w * Math.max(.1, .8 - far * .035) - 1 : w; }
    return w;
  }
  function chooseBuys(p, ids, budget, level) {
    var hand = OH.G.pl[p].hand.length, out = [];
    ids.map(function (id) { return { id: id, w: cardWorth(p, id) + (Math.random() - .5) * (level === 'easy' ? 20 : 2) }; }).sort(function (a, b) { return b.w - a.w; }).forEach(function (s) { if (s.w > K.buy + Math.max(0, hand + out.length - 6) * 1.6 && (out.length + 1) * 3 <= budget) out.push(s.id); });
    return out;
  }
  // the plan that fits company and first cards
  function choosePlan(corp, ids) {
    var best = 'towns', bv = -1, k, C = OH.CORPS[corp];
    for (k in PLANS) { var W = PLANS[k], v = 0; (C.tags || []).forEach(function (t) { v += (W.tags[t] || 0) * 1.5; }); ids.forEach(function (id) { var c = OH.CARDS[id]; (c.tags || []).forEach(function (t) { v += W.tags[t] || 0; }); (c.play || []).forEach(function (o) { if (o.op === 'prod' && o.n > 0) v += (W.prod[o.r] || 0) * 4; if (o.t === 'city') v += W.city * .8; if (o.t === 'greenery') v += W.green * .8; }); }); if (k === 'towns') v *= 1.35; if (v > bv) { bv = v; best = k; } }
    return best;
  }
  function decide(level) {
    var G = OH.G, p = OH.sideToAct(); if (p < 0) return null;
    FIX = gensLeft(G); K = level === 'hard' ? HARD : NORM; try { return decide2(G, p, level || 'normal'); } finally { FIX = null; K = NORM; }
  }
  function decide2(G, p, level) {
    var mv = OH.validMoves(), P = G.pl[p]; if (!mv.length) return null;
    if (G.pending) return G.pending.h === 'place' ? bestPlace(G, p, mv) : G.pending.h === 'target' ? bestTarget(G, p, mv) : pickBest(mv, p, 1).m;
    if (G.phase === 'setup') {
      var best = null, bv = -1e9;
      P.offer.corps.forEach(function (cid) {
        var C = OH.CORPS[cid], keep = P.plan; P.plan = keep || choosePlan(cid, P.offer.cards);
        var buys = chooseBuys(p, P.offer.cards, C.mc - 20, level), v = tryMove({ t: 'setup', corp: cid, buy: buys }, p, 1), pl = P.plan; P.plan = keep;
        if (v > bv) { bv = v; best = { t: 'setup', corp: cid, buy: buys, plan: pl }; }
      });
      if (!HINT && !P.plan) P.plan = best.plan; delete best.plan;
      return best;
    }
    if (G.phase === 'draft') { var bw = -1e9, pick = mv[0]; mv.forEach(function (m) { var w = cardWorth(p, m.id); if (w > bw) { bw = w; pick = m; } }); return pick; }
    if (G.phase === 'research') return { t: 'buy', ids: chooseBuys(p, P.research, Math.max(0, P.mc - 4), level) };
    if (G.phase === 'final') return mv.filter(function (m) { return m.t === 'green'; })[0] || { t: 'done' };
    mv = mv.filter(function (m) { return m.t !== 'sell' && !(level === 'easy' && m.t === 'award'); });
    if (P.hand.length > 11 && PLANS[P.plan] !== PLANS.lab || left(G) === 0 && P.hand.length) mv.push({ t: 'sell', ids: P.hand.filter(function (id) { return left(G) === 0 && !OH.playable(p, id) || cardWorth(p, id) < 0; }).slice(0, 4) });
    var passV = evalState(G, p) + 1, last = left(G) === 0;
    var sc = mv.filter(function (m) { return m.t !== 'sell' || m.ids.length; }).map(function (m) {
      if (m.t === 'pass' || m.t === 'end') return { m: m, v: m.t === 'pass' ? passV - .02 : passV };
      if (m.t === 'award') { var A = OH.MAP.AWARDS.filter(function (a) { return a.k === m.k; })[0], top = Math.max.apply(null, OH.others(p).map(function (q) { return OH.awardMetric(q, A.m); })), me = OH.awardMetric(p, A.m); if (me <= top * 1.25 + 1 && !(last && me > top)) return { m: m, v: -1e9 }; var f = .35 + .65 * (1 - Math.min(1, gensLeft(G) / 9)); return { m: m, v: passV - 1 + 5 * units(G, p).vp * f - OH.AWARD_COST[G.awards.length] }; }
      return { m: m, v: tryMove(m, p, 0) + (Math.random() - .5) * 2 * NOISE[level] + (m.t === 'mile' ? 30 : 0) };
    });
    sc.sort(function (a, b) { return b.v - a.v; }); return sc[0].m;
  }
  // the advice a player asks for: how a normal rival would play this seat
  function suggest() { HINT = true; try { return decide('hard'); } finally { HINT = false; } }
  var AI = root.OHAI = { PLANS: PLANS, choosePlan: choosePlan, suggest: suggest, chooseBuys: chooseBuys, decide: decide, value: value, gensLeft: gensLeft, cardWorth: cardWorth, left: left, placeScore: placeScore };
  if (typeof module !== 'undefined') module.exports = AI;
})(typeof window !== 'undefined' ? window : globalThis);
