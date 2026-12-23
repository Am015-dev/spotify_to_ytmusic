// Ochre Horizon computer players: they look one move ahead on a copy of the table and value it in credits: points, income still to come, engine,
// land around their cities, goals in reach. Every rival follows a plan the player can read (OHAI.PLANS) and spoil.
// Levels: easy (misjudges a lot, never funds prizes), normal (misjudges now and then), hard (does not). The advice plays like hard.
(function (root) {
  var OH = root.OH || require('./engine.js');
  var ENV = typeof process !== 'undefined' ? process.env : {}, NOISE = { easy: ENV.OH_EASY ? +ENV.OH_EASY : 85, normal: ENV.OH_NOISE !== undefined ? +ENV.OH_NOISE : 15, hard: 0 }, HARD = { trw: +ENV.H_T || 0, buy: +ENV.H_B || 3.2, vp: +ENV.H_V || 1, act: +ENV.H_A || .8, opp: +ENV.H_O || .5 }, NORM = { trw: 2, buy: 3.2, vp: 1, act: .8, opp: .5 }, K = NORM, FIX = null, HINT = false, SLIP = null;
  // w: what this plan likes. tags, production and tiles in credits on top of their plain worth
  var PLANS = {
    towns: { name: 'Towns and gardens', aim: 'cities with greenery around them', goal: 'cities', prize: 'land', tags: { city: 5, plant: 1 }, prod: { plant: .3, mc: .1 }, city: 7, green: 2 },
    green: { name: 'A green planet', aim: 'plants, greenery and animals', goal: 'greens', prize: 'land', tags: { plant: 2, animal: 1.5, microbe: 1 }, prod: { plant: .4, mc: .1 }, city: 2, green: 4 },
    works: { name: 'Steel and stone', aim: 'building tags paid with steel', goal: 'build', prize: 'mine', tags: { building: 3 }, prod: { steel: .6 }, city: 3, green: 0 },
    sky: { name: 'Ships and comets', aim: 'space cards paid with titanium', goal: 'terra', prize: 'mine', tags: { space: 2, jovian: 2.5, Zohra: 1 }, prod: { ti: .35 }, city: 1, green: 0 },
    lab: { name: 'Science first', aim: 'science tags and many cards', goal: 'hand', prize: 'sci', tags: { science: 2.5 }, prod: { mc: .15 }, city: 0, green: 0 },
    heat: { name: 'Warm the planet', aim: 'energy and heat for the temperature', goal: 'terra', prize: 'heat', tags: { power: 2, building: 1 }, prod: { heat: .35, energy: .3 }, city: 0, green: 0 }
  };
  // the goal and the prize a plan goes for, on the map that lies there
  function fits(l, k, plan) { return l.filter(function (x) { return x.k === k && !x.p || x.p && x.p.indexOf(plan) >= 0; })[0]; }
  function left(G) { return (OH.TEMP_MAX - G.temp) / 2 + (OH.OXY_MAX - G.oxy) + (OH.OCEAN_MAX - G.oceans); }
  function gensLeft(G) {
    if (G.solo) return Math.max(.4, OH.gens() - G.gen + .6);
    return Math.max(.35, (+ENV.OH_G || 11.5) * Math.pow(left(G) / 42, +ENV.OH_P || .9) / Math.pow(G.pl.length / 2, .6));
  }
  // generations until the temperature is full: heat made after that is worth nothing. All heat and energy on the table counts, plus a step now and then from cards
  function warmLeft(G, gl) {
    var steps = (OH.TEMP_MAX - G.temp) / 2, n = 0, stock = 0; if (!steps) return 0;
    G.pl.forEach(function (P) { n += P.prod.heat + P.prod.energy * .6; stock += P.heat; });
    return Math.min(gl, Math.max(.3, steps - stock / 8 * .8) / (n / 8 + .35 * G.pl.length));
  }
  function opsVal(l, c, U, p) { return (l || []).reduce(function (v, o) { return v + opVal(o, c, U, p) * (o.op === 'lose' || o.op === 'useres' ? -1 : 1); }, 0); }
  // steps of the extra cards (x1): a rough worth in credits
  var RARE = { nothing: 0, tuck: 3, tuckmore: 3, wattlook: 4, buywatt: 1, sue: 3, gardencity: 12, camp: 2, campstep: 2.4, showhand: 5, backevents: 6, cathedral: 6, merge: 14, echo: 14, twoacts: 3, twostd: 6, heal: 5, closedown: -6, rivalprod: 6, keepwatt: 0 };
  function opVal(o, c, U, p) {   // rough worth of one step, in credits; lose and useres give the worth of what is paid
    var n = o.n || 1, res = function (k) { return c.vp && c.vp.per === 'res' ? U.vp * (c.vp.n || 1) / (c.vp.every || 1) : k; };
    if (RARE[o.op] !== undefined) return RARE[o.op];
    switch (o.op) {
      case 'gain': case 'lose': return n * U.st[o.r]; case 'steal': return n * U.st[o.r] * 1.4; case 'prod': return n * U.pr[o.r] * U.gl;
      case 'temp': case 'oxy': case 'ocean': case 'tr': return n * U.tr; case 'trper': return n * U.tr * OH.perCount(p, o.per);
      case 'gainper': if (o.per === 'here') return n * U.st[o.r] * Math.min(o.max || 99, OH.G.pl[p].res[c.id] || 0); return n * U.st[o.r] * Math.floor(OH.perCount(p, o.per) / (o.div || 1)); case 'prodper': return n * U.pr[o.r] * U.gl * Math.floor(OH.perCount(p, o.per) / (o.div || 1));
      case 'draw': return n * 3.5; case 'find': return n * 4.2; case 'sister': return Math.min(n, OH.sisSteps(OH.G.sister || 0)) * U.tr; case 'addper': return OH.holders(p, { to: 'any', kind: o.kind, tag: o.tag }, c.id).length ? OH.perCount(p, o.per) * 2 : 0; case 'drop': return -3 * n; case 'rdraw': return -1.5 * n; case 'spend': return -2.5 * n; case 'cashres': return (OH.G.pl[p].res[c.id] || 1) * n * U.st[o.r] * .6; case 'again': return 5; case 'settle': return 9; case 'anyres': return n * 2.6; case 'payany': return -.8; case 'board': return 3; case 'allup': return 4; case 'cashany': return (OH.G.pl[p].res[c.id] || 1) * 2; case 'floorprod': return 12; case 'recess': return 5; case 'govstep': return .5; case 'sellhand': return 2; case 'passnow': return -6; case 'spread': return 4; case 'survey': return 4.5; case 'delegate': return 3 * n; case 'oust': return 1.5; case 'swapdel': return 3; case 'chair': return 1.2 * U.vp; case 'sellprod': return 5; case 'fine': return -n; case 'fleet': return 4 * U.gl; case 'bonuses': return OH.outposts(p) * 2.5; case 'newtile': return 2; case 'freetrade': return 8; case 'markers': return 2; case 'drawper': return 3.5 * Math.floor(OH.perCount(p, o.per) / (o.div || 1)); case 'lowprod': return n * 1.4 * U.gl; case 'openers': return 14; case 'playhand': return o.disc ? 14 : 6; case 'freeprize': return OH.G.solo ? 0 : 2.5 * U.vp; case 'look': return o.pay ? 1.8 : o.keep * 4.5; case 'cycle': return 1.2; case 'reveal': return OH.G.pl[p].res[c.id] ? 0 : .09 * (c.vp.n || 1) * U.vp;
      case 'useres': return n * res(1.5); case 'take': return n * res(1.5) * 1.3; case 'rcard': return n * 3; case 'rprod': return 3; case 'rres': return n * .7;
      case 'addres': return o.to === 'self' ? n * res(1.5) : o.to === 'played' ? 1.5 : Math.max.apply(null, [0].concat(OH.holders(p, o, c.id).map(function (id) { var h = OH.card(id); return h.vp && h.vp.per === 'res' ? n * U.vp / (h.vp.every || 1) : n * 2.5; })));
      case 'choose': return Math.max.apply(null, o.opts.map(function (l) { return opsVal(l, c, U, p); })); case 'iftags': return opsVal(OH.tagCount(p, o.tag) >= o.n ? o.then : o.other, c, U, p);
      case 'swap': return o.what === 'res' ? OH.G.pl[p].prod[o.r] * .5 : 3; case 'copyprod': return 8; case 'claim': return 1.5; case 'next': return 3;
    }
    return 2;
  }
  var OFTEN = { building: .8, space: .6, science: .45, power: .35, earth: .35, jovian: .2, plant: .35, microbe: .25, animal: .2, city: .2, event: .5, wild: .1, Zohra: .35 };   // cards with that tag a player lays down in a generation
  function effVal(x, G, p, U) {   // a lasting effect: its worth in one generation
    var e = x.e, c = OH.card(x.src), N = G.pl.length, w = e.do ? opsVal(e.do, c, U, p) : 0;
    switch (e.e) {
      case 'disc': return e.n * (e.tag === 'req' ? 1 : e.tag ? OFTEN[e.tag] : 1.9); case 'onAdd': return w * .8; case 'onWarm': return w * .6; case 'plantPay': return 1.2; case 'keepWatt': return .5; case 'vermin': return 1; case 'markPay': return 1.5; case 'neighbour': return 1.8; case 'payVictim': return .6; case 'protectPlants': return N > 1 ? .7 : 0; case 'onTag': return w * [].concat(e.tag).reduce(function (n, t) { return n + OFTEN[t]; }, 0) * (e.event ? .4 : 1) * (e.any ? 1 + (N - 1) * .7 : 1);
      case 'onTile': return w * (e.t === 'ocean' ? .7 : .4) * (e.any ? N === 1 ? 1 : 1.7 : 1); case 'steelVal': return .8 + G.pl[p].prod.steel; case 'tiVal': return .8 + G.pl[p].prod.ti; case 'reqSlack': return e.n * 1.2;
      case 'onPay': case 'onStd': return w * .5; case 'onBonus': return w * .25; case 'heatAsMc': return .8 + G.pl[p].prod.heat * .2; case 'protect': return N > 1 ? 1 : 0; case 'pays': return e.n * .5; case 'onStep': return w * 1.2; case 'tradeDisc': return e.n; case 'onLead': return w * .5; case 'onGive': return w * .8; case 'onAct': return w; case 'onTR': return w * 1.8; case 'onTrade': return w; case 'freeGoals': return 2.5; case 'onPlain': return 1.4; case 'onTwo': return 1.4; case 'paysStd': return 0; case 'influence': return 2.5; case 'seaBonus': return 1.2; case 'calm': return 2; case 'tradeStep': return e.n * 1.3; case 'newKind': return 1.5; case 'cardPrice': return (3 - e.n) * 1.6; case 'onSettle': return w * .4; case 'heatFrom': return .8; case 'prodGain': return 2; case 'sisterSlack': return 1; case 'onVP': return w * .9;
    }
    return .8;
  }
  function units(G, p) {
    var gl = FIX || gensLeft(G), vp = (5 + 3 * (1 - Math.min(1, gl / 12))) * K.vp, tr = vp + gl * .95 + K.trw, done = left(G) === 0, plan = PLANS[G.pl[p].plan] || {}, w = plan.prod || {};
    var heat = G.temp < OH.TEMP_MAX ? tr / 8 * .85 : .05, warm = warmLeft(G, gl) / gl, plant = ((G.oxy < OH.OXY_MAX ? tr : 0) + vp * 1.6) / OH.greenCost(p) * .85;
    var st = { mc: done ? .1 : Math.min(1, .35 + gl * .32), steel: gl < 1 ? .5 : 1.7, ti: gl < 1 ? .7 : 2.6, plant: plant, energy: heat * .9, heat: heat };
    var pr = { mc: 1, steel: 1.6 + (w.steel || 0), ti: 2.5 + (w.ti || 0), plant: plant + (w.plant || 0), energy: Math.max(1, heat * warm) + (w.energy || 0) * warm, heat: (heat + (w.heat || 0)) * warm };
    pr.mc += w.mc || 0; return { gl: Math.max(0, gl - .5), vp: vp, tr: tr, st: st, pr: pr, plan: plan };
  }
  function value(G, p) {
    var P = G.pl[p], U = units(G, p), W = U.plan, v = 0, sc = OH.score(p), r;
    v += sc.total * U.vp + sc.tr * (U.gl * .95 + K.trw);
    for (r in U.pr) { v += P.prod[r] * U.pr[r] * U.gl; var cap = { mc: 45, steel: 12, ti: 9, plant: 16, energy: 8, heat: 16 }[r]; v += (Math.min(P[r], cap) + .5 * Math.max(0, P[r] - cap)) * U.st[r]; }
    v += Math.min(P.hand.length, 9) * 2.4 * Math.min(1, U.gl / 2) + Math.max(0, P.hand.length - 9) * (W.goal === 'hand' && !G.solo && !G.x.x2 && G.milestones.hand === undefined ? 2 : .8);
    OH.actionSources(p).forEach(function (id) {
      var c = OH.card(id), b = 0; c.action.forEach(function (a) { var x = opsVal(a.cost, c, U, p) + opsVal(a.do, c, U, p); if (x > b) b = x; });
      v += Math.min(b, 9) * U.gl * K.act;
    });
    OH.effects(p).forEach(function (x) { v += Math.min(12, effVal(x, G, p, U)) * U.gl * .8; });
    for (r in P.res) if (P.res[r]) { var h = OH.card(r); (h.action || []).forEach(function (a) { var use = a.cost.filter(function (o) { return o.op === 'useres'; })[0]; if (use) v += Math.min(P.res[r] / use.n, U.gl + 1) * opsVal(a.do, h, U, p) * .7; }); if (h.id === 'p059') v += Math.min(2, P.res[r]) * 2; }   // what lies there waits for its step
    if (G.co) { var D = G.co.par[G.co.dom], dl = 0; for (var pk in G.co.par) dl += G.co.par[pk].n[p] || 0; v += OH.influence(p) * 1.8 * Math.min(1.5, U.gl) + OH.leads(p) * (.25 + .5 / (1 + U.gl)) * U.vp + (G.co.chair === p ? U.vp * .6 : 0) + (D.lead === p ? U.tr * .6 : 0) + dl * .5; }
    if (G.out) v += OH.outposts(p) * 1.3 * U.gl + ((P.ships || 1) - 1) * 3.5 * U.gl;
    if (P.tuck) for (r in P.tuck) v += 2.4 + Math.min(P.tuck[r], OH.CARDS[r].cost) * .8;   // cards waiting under a machine
    if (P.next) v += P.next.disc ? Math.min(P.next.disc, Math.max.apply(null, [0].concat(P.hand.map(function (id) { return OH.CARDS[id].cost; })))) * .8 : 2;
    if (W.tags) for (r in W.tags) v += Math.min(8, OH.tagCount(p, r)) * W.tags[r] * Math.min(1, U.gl / 3);
    var room = Math.min(1, U.gl / 4), n = 0;
    for (var s in G.tiles) { var T = G.tiles[s]; if (T.o !== p || T.t !== 'city') continue; n++; ((OH.MAP.spaces[s] || {}).adj || []).forEach(function (a) { if (!G.tiles[a] && !OH.MAP.spaces[a].ocean) v += .38 * U.vp * room; }); }
    v += Math.min(n, 4) * (W.city || 0) + Math.min(OH.greeneries(p), 5) * (W.green || 0);
    if (!G.solo) {
      var goal = fits(OH.MAP.MILESTONES, W.goal, P.plan); if (Object.keys(G.milestones).length < 3) OH.MAP.MILESTONES.forEach(function (m) { if (G.milestones[m.k] === undefined) { var q = Math.min(1, OH.mileMetric(p, m.m) / m.need); v += Math.pow(m.m === 'tr' ? Math.max(0, q * 2.33 - 1.33) : m.cost ? 0 : q, 2) * U.vp * (goal === m ? 3 : 1.8); } });
      var A = W.prize && fits(OH.MAP.AWARDS, W.prize, P.plan); if (A) { var mine = OH.awardMetric(p, A.m), top = Math.max.apply(null, OH.others(p).map(function (q) { return OH.awardMetric(q, A.m); })); v += Math.max(-3, Math.min(3, mine - top)) * 1.2; }
    }
    return v;
  }
  function evalState(G, p) {
    var o = OH.others(p), L = left(G);
    if (G.solo) return value(G, p) + (G.opts.goal63 ? Math.min(63, G.pl[p].tr) : 42 - L) * 9;
    if (L < 9) { var d = OH.score(p).total - Math.max.apply(null, o.map(function (q) { return OH.score(q).total; })); return base(G, p, o) + (9 - L) * Math.max(-2, Math.min(4, d * .4)); }   // ahead: finish it; behind: do not hurry
    return base(G, p, o);
  }
  function base(G, p, o) { return value(G, p) - (o.length ? K.opp * Math.max.apply(null, o.map(function (q) { return value(G, q); })) : 0); }
  function strip(G) { var l = G.log, e = G.ev; G.log = []; G.ev = []; var s = JSON.stringify(G); G.log = l; G.ev = e; return s; }
  // run f on a copy of the table; the real one stays untouched
  function onCopy(f) { var G0 = OH.G, G1 = JSON.parse(strip(G0)); if (G1.deck.length > 1) G1.deck.push(G1.deck.splice(Math.floor(Math.random() * G1.deck.length), 1)[0]);   // nobody knows the top card
    OH.G = G1; try { return f(G1); } finally { OH.G = G0; } }
  function settle(p, depth) {
    var G = OH.G, guard = 0;
    while (G.pending && guard++ < 12) {
      var mv = OH.validMoves(); if (!mv.length) break;
      OH.performMove(answer(G, G.pending.p, mv, false) || (mv.length > 1 && depth < 1 ? pickBest(mv, G.pending.p, depth + 1).m : mv[0]));
    }
  }
  function placeScore(G, p, t, s) {
    var S = OH.MAP.spaces[s] || OH.MAP.OFFMAP[s], v = 0, U = units(G, p);
    S.bonus.forEach(function (b) { v += b === 'card' ? 3 : b === 'pole' ? U.tr - 6 : b === 'warm' ? OH.siteCost(p, s) && U.tr - 4 : b === 'post' ? OH.siteCost(p, s) && 4 : b === 'dele' ? G.co ? 3 : 0 : b === 'any' ? 2.6 : U.st[b]; });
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
  // the answer to a question a card asks; null = try the possibilities. real: a true decision, not one inside a look ahead
  function answer(G, p, mv, real) {
    var h = G.pending.h, d = G.pending.d, U, b, bs;
    if (h === 'place') return bestPlace(G, p, mv); if (h === 'target') return bestTarget(G, p, mv);
    var top = function (f) { b = mv[0]; bs = -1e9; mv.forEach(function (m) { var v = f(m); if (v > bs) { bs = v; b = m; } }); return b; };
    if (h === 'copy') { U = units(G, p); return top(function (m) { return m.id === null ? 0 : opsVal(OH.prodOps(p, m.id), OH.card(m.id), U, p); }); }
    if (h === 'rescard') return top(function (m) { if (m.p < 0) return -1e5; var c = OH.card(m.id); return (m.p === p ? -1e6 : OH.score(m.p).total * .2) + (c.vp && c.vp.per === 'res' ? 10 / (c.vp.every || 1) : 1); });
    if (h === 'amount' && d.what === 'keepwatt') return { t: 'amount', n: left(G) && G.temp < OH.TEMP_MAX ? 0 : d.max };
    if (h === 'amount') { var need = 0; if (d.what === 'card') return { t: 'amount', n: OH.card(d.src).vp && !real ? 1 : d.max }; if (d.what === 'buywatt') return { t: 'amount', n: Math.min(d.max, 4) }; if (d.what === 'res') OH.actionSources(p).forEach(function (id) { if (!G.pl[p].used[id]) OH.card(id).action.forEach(function (a) { a.cost.forEach(function (o) { if (o.op === 'lose' && o.r === d.r && G.pl[p][d.r] >= o.n) need += o.n; }); }); }); return { t: 'amount', n: Math.max(1, d.max - need) }; }
    if (h === 'hand') { if (d.must) return top(function (m) { return real ? -cardWorth(p, m.id) : -OH.CARDS[m.id].cost; }); if (!real) return { t: 'hand', id: null }; var w = 0, id = null; G.pl[p].hand.forEach(function (x) { var v = cardWorth(p, x); if (v < w) { w = v; id = x; } }); return { t: 'hand', id: id }; }
    if (h === 'sellhand') { var bad = real ? G.pl[p].hand.filter(function (x) { return cardWorth(p, x) < d.each - 1; }) : []; return { t: 'sellhand', ids: bad.length ? bad : [G.pl[p].hand.slice().sort(function (a, z) { return OH.CARDS[a].cost - OH.CARDS[z].cost; })[0]] }; }
    if (h === 'keep') { if (!real) return d.pay ? { t: 'keep', ids: [] } : mv[0]; var W = {}; d.cards.forEach(function (x) { W[x] = cardWorth(p, x) - d.pay; }); return top(function (m) { return m.ids.reduce(function (n, x) { return n + W[x]; }, 0); }); }
    return null;
  }
  function bestTarget(G, p, mv) { var b = mv[0], bs = -1e9; mv.forEach(function (m) { var s = m.p === p ? -1e6 : m.p < 0 ? -1e5 : OH.score(m.p).total + G.pl[m.p].prod.mc; if (s > bs) { bs = s; b = m; } }); return b; }
  function tryMove(m, p, depth) { return onCopy(function (G) { if (!OH.performMove(m)) return -1e9; settle(p, depth || 0); return evalState(G, p); }); }
  function pickBest(moves, p, depth) { var best = null, bv = -1e9; moves.forEach(function (m) { var v = tryMove(m, p, depth); if (v > bv) { bv = v; best = m; } }); return { m: best, v: bv }; }
  // worth of owning a card: play it on a copy with money topped up; a requirement still far away lowers it
  function cardWorth(p, id) {
    var c = OH.CARDS[id], ok = OH.reqOk(p, c.req), rq = c.req, short = 0, w;
    c.req = null;
    try {
      w = onCopy(function (G) {
        var P = G.pl[p]; P.mc += 80; (c.play || []).forEach(function (o) { if (o.op === 'prod' && o.n < 0 && o.r !== 'mc' && P.prod[o.r] < -o.n) { P.prod[o.r] = -o.n; short = 1; } if (o.op === 'lose' && P[o.r] < o.n) P[o.r] = o.n; });   // power it still lacks can be bought later
        var keep = P.mc, base = evalState(G, p); P.hand.push(id);
        G.phase = 'action'; G.turn = p; G.pending = null; G.q = []; G.acts = 0; P.passed = false;
        if (!OH.playable(p, id) || !OH.performMove({ t: 'play', id: id })) return -20;
        settle(p, 1); P.mc = keep; return evalState(G, p) - base - OH.cardCost(p, id) * units(G, p).st.mc;
      });
    } finally { c.req = rq; }
    if (short && w > 0) w = w * .8 - 2;
    if (!ok) { var far = rq.temp && rq.temp.max !== undefined && OH.G.temp > rq.temp.max || rq.oxy && rq.oxy.max !== undefined && OH.G.oxy > rq.oxy.max ? 99 : 0, g = OH.G; if (rq.temp && rq.temp.min !== undefined) far += Math.max(0, rq.temp.min - g.temp) / 2; if (rq.oxy && rq.oxy.min !== undefined) far += Math.max(0, rq.oxy.min - g.oxy); if (rq.ocean && rq.ocean.min !== undefined) far += Math.max(0, rq.ocean.min - g.oceans); if (rq.tags) far += 3; if (rq.citiesAll || rq.greeneries) far += 3; w = w > 0 ? w * Math.max(.1, .8 - far * .035) - 1 : w; }
    return w;
  }
  // what a head start is worth to me: play it on a copy
  function openerWorth(p, id) { return onCopy(function (G) { var P = G.pl[p], b; P.mc += 40; P.offer = null; G.pl.forEach(function (Q) { Q.openers = []; }); P.openers = [id]; delete G.extra; G.phase = 'openers'; G.turn = p; G.pending = null; G.q = []; b = value(G, p); if (!OH.performMove({ t: 'opener', id: id })) return -99; settle(p, 1); return value(G, p) - b; }); }
  function chooseOpeners(p, ids) { return ids.map(function (id) { return { id: id, w: openerWorth(p, id) }; }).sort(function (a, b) { return b.w - a.w; }).slice(0, 2).map(function (x) { return x.id; }); }
  function chooseBuys(p, ids, budget, level, price) {
    price = price || OH.buyPrice(p);
    var hand = OH.G.pl[p].hand.length, out = [];
    ids.map(function (id) { return { id: id, w: cardWorth(p, id) + (Math.random() - .5) * (level === 'easy' ? 20 : 2) }; }).sort(function (a, b) { return b.w - a.w; }).forEach(function (s) { if (s.w > K.buy + price - 3 + Math.max(0, hand + out.length - 6) * 1.6 && (out.length + 1) * price <= budget) out.push(s.id); });
    return out;
  }
  // the plan that fits company and first cards
  function choosePlan(corp, ids) {
    var best = 'towns', bv = -1, k, C = OH.CORPS[corp];
    for (k in PLANS) { var W = PLANS[k], v = 0; (C.tags || []).forEach(function (t) { v += (W.tags[t] || 0) * 1.5; }); ids.forEach(function (id) { var c = OH.CARDS[id]; (c.tags || []).forEach(function (t) { v += W.tags[t] || 0; }); (c.play || []).forEach(function (o) { if (o.op === 'prod' && o.n > 0) v += (W.prod[o.r] || 0) * 4; if (o.t === 'city') v += W.city * .8; if (o.t === 'greenery') v += W.green * .8; }); }); if (k === 'towns') v *= 1.35; if (v > bv) { bv = v; best = k; } }
    return best;
  }
  // level: easy, normal, hard, or a number: how many credits it may misjudge a move by (the journey's rivals)
  function decide(level) {
    var G = OH.G, p = OH.sideToAct(), num = typeof level === 'number'; if (p < 0) return null; SLIP = num ? level : null; if (num) level = level > 60 ? 'easy' : level < 6 ? 'hard' : 'normal';
    FIX = gensLeft(G); K = level === 'hard' ? HARD : NORM; try { return decide2(G, p, level || 'normal'); } finally { FIX = null; K = NORM; }
  }
  function decide2(G, p, level) {
    var mv = OH.validMoves(), P = G.pl[p]; if (!mv.length) return null;
    if (OH.isBot(p) && !G.pending) return G.phase === 'draft' ? { t: 'draft', id: OH.bot.pick(G.draft.hands[p]) } : mv[mv.length - 1];   // its cards decide, not the look ahead
    if (G.pending) return answer(G, p, mv, true) || pickBest(mv, p, 1).m; if (mv[0].t === 'first') return mv[0];
    if (G.phase === 'openers') return pickBest(mv, p, 0).m;
    if (G.phase === 'setup') {
      var best = null, bv = -1e9, ho = P.offer.openers && chooseOpeners(p, P.offer.openers);
      P.offer.corps.forEach(function (cid) {
        var C = OH.CORPS[cid], keep = P.plan; P.plan = keep || choosePlan(cid, P.offer.cards);
        var buys = chooseBuys(p, P.offer.cards, C.mc - 20, level, OH.buyPrice(p, cid)), back = mv[0].back && (G.out.filter(function (t) { return t.shut; })[0] || G.out[3]).k, v = tryMove({ t: 'setup', corp: cid, buy: buys, openers: ho, back: back }, p, 1), pl = P.plan; P.plan = keep;
        if (v > bv) { bv = v; best = { t: 'setup', corp: cid, buy: buys, plan: pl }; if (ho) best.openers = ho; if (back) best.back = back; }
      });
      if (!HINT && !P.plan) P.plan = best.plan; delete best.plan;
      return best;
    }
    if (G.phase === 'draft') { var bw = -1e9, pick = mv[0]; mv.forEach(function (m) { var w = cardWorth(p, m.id); if (w > bw) { bw = w; pick = m; } }); return pick; }
    if (G.phase === 'research') return { t: 'buy', ids: chooseBuys(p, P.research, Math.max(0, P.mc - 4), level) };
    if (G.phase === 'final') return mv.filter(function (m) { return m.t === 'green'; })[0] || { t: 'done' };
    // a very easy rival of the journey also goes home early now and then
    if (SLIP > 100 && Math.random() < (SLIP - 100) / 500 && mv.some(function (m) { return m.t === 'pass'; })) return { t: 'pass' };
    mv = mv.filter(function (m) { return m.t !== 'sell' && !(level === 'easy' && m.t === 'award'); });
    if (P.hand.length > 11 && PLANS[P.plan] !== PLANS.lab || left(G) === 0 && P.hand.length) mv.push({ t: 'sell', ids: P.hand.filter(function (id) { return left(G) === 0 && !OH.playable(p, id) || cardWorth(p, id) < 0; }).slice(0, 4) });
    // with three boxes and more, and on the cold map of x8, there are many more moves to misjudge: a normal rival slips less there, else the advice wins too often
    var passV = evalState(G, p) + 1, last = left(G) === 0;
    var sc = mv.filter(function (m) { return m.t !== 'sell' || m.ids.length; }).map(function (m) {
      if (m.t === 'pass' || m.t === 'end') return { m: m, v: m.t === 'pass' ? passV - .02 : passV };
      if (m.t === 'award') { var A = OH.MAP.AWARDS.filter(function (a) { return a.k === m.k; })[0], top = Math.max.apply(null, OH.others(p).map(function (q) { return OH.awardMetric(q, A.m); })), me = OH.awardMetric(p, A.m); if (me <= top * 1.25 + 1 && !(last && me > top)) return { m: m, v: -1e9 }; var f = .35 + .65 * (1 - Math.min(1, gensLeft(G) / 9)); return { m: m, v: passV - 1 + 5 * units(G, p).vp * f - OH.AWARD_COST[G.awards.length] }; }
      if (m.t === 'act' && OH.card(m.id).action[m.i].do[0].op === 'reveal') return { m: m, v: passV + (G.pl[p].res[m.id] ? -5 : .8) };   // a guess about a hidden card, never a peek
      if (m.t === 'act' && OH.card(m.id).action[m.i].do[0].op === 'board') return { m: m, v: passV + 1 };   // the head start on top is hidden too
      return { m: m, v: tryMove(m, p, 0) + (Math.random() - .5) * 2 * (SLIP !== null ? SLIP : level === 'normal' && (Object.keys(G.x).length > 2 || G.x.x8 === 'd') ? NOISE.normal * .6 : NOISE[level]) + (m.t === 'mile' ? OH.MAP.MILESTONES.some(function (x) { return x.k === m.k && x.cost; }) ? 4 : 30 : 0) };
    });
    sc.sort(function (a, b) { return b.v - a.v; }); return sc[0].m;
  }
  // the advice a player asks for: how a normal rival would play this seat
  function suggest() { HINT = true; SLIP = null; try { return decide('hard'); } finally { HINT = false; } }
  var AI = root.OHAI = { PLANS: PLANS, choosePlan: choosePlan, suggest: suggest, chooseBuys: chooseBuys, decide: decide, value: value, gensLeft: gensLeft, cardWorth: cardWorth, left: left, placeScore: placeScore };
  if (typeof module !== 'undefined') module.exports = AI;
})(typeof window !== 'undefined' ? window : globalThis);
