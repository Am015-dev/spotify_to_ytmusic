/* Redline Rally engine: all state in one JSON-safe G. Cards are strings: '1'..'4' speed, 'H' heat, 'X' stress.
   Round = every car plans (gear + cards + boost), then cars resolve from the leader back. See rules-notes.md. */
function rnd(G) { G.rs = (G.rs + 0x6D2B79F5) >>> 0; var t = G.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function isSpeed(c) { return c >= '1' && c <= '4'; }

function newGame(o) { return fullGame(o || {}); }
function T(G) { return TK[G.track]; }
function climit(G, l) { return Math.max(1, l + (G.cl || 0)); }   /* campaign twist: corner limits shifted for the whole race */
var SLIP = 2;
function total(G) { return G.laps * T(G).N; }

/* ---- deck handling ---- */
function draw(G, c, upto) {
  while (c.hand.length < upto) {
    if (!c.deck.length) { if (!c.disc.length) return; c.deck = shuffle(G, c.disc); c.disc = []; }
    c.hand.push(c.deck.pop());
  }
}
function avgSpeed(c) { var s = 0, n = 0; c.deck.concat(c.disc).forEach(function (x) { if (isSpeed(x)) { s += +x; n++; } }); return n ? s / n : 2.5; }

/* ---- helpers ---- */
function gone(G, c) { return !!c.fin && (!!c.out || c.fin < G.round); }   /* finishers are lifted off the track at the end of the round they cross, a car that is out at once */
function occ(G, p, except) { var N = T(G).N, k = 0; G.cars.forEach(function (c) { if (c !== except && !c.side && !gone(G, c) && c.pos % N === p % N) k += c.across ? 2 : 1; }); return k; }   /* across = a rival that takes the whole space; side = one that stands beside the road (box 4) */
function landing(G, c, target) { var t = target; while (t > c.pos && occ(G, t, c) >= 2) t--; return t; }
function park(G, c) {   /* the inside spot (0) is taken first; a car that comes onto a space where a car already sits inside is the outside car (1) */
  var N = T(G).N; c.spot = G.cars.some(function (o) { return o !== c && !o.side && !gone(G, o) && o.pos % N === c.pos % N && o.spot === 0; }) ? 1 : 0;
}
function cornersIn(G, a, b) {   /* corner lines crossed moving from space a to space b */
  var tk = T(G), out = []; for (var p = a + 1; p <= b && p <= total(G); p++) { var lim = tk.corners[p % tk.N]; if (lim) { var r = roadAt(G, p % tk.N); out.push({ p: p, idx: p % tk.N, limit: climit(G, lim) + (r.lim || 0), over: r.over || 0 }); } } return out;
}
function cornerCost(G, a, b, speed, lim) { var s = 0; cornersIn(G, a, b).forEach(function (k) { var n = speed - k.limit - (lim || 0); if (n > 0) s += n + k.over; }); return s; }
function rankList(G) {   /* car ids, best first: finishers in finishing order (same round: furthest past the line), then the rest by distance */
  return G.cars.map(function (c) { return c.i; }).sort(function (a, b) { var A = G.cars[a], B = G.cars[b];
    if (A.out || B.out) return (!!A.out - !!B.out) || (B.fin - A.fin) || (B.pos - A.pos);   /* out of the race: behind everybody else, the first one out is last */
    if (!!A.fin !== !!B.fin) return A.fin ? -1 : 1;
    if (A.fin) return (A.fin - B.fin) || (B.pos - A.pos) || ((B.side || 0) - (A.side || 0)) || ((A.spot || 0) - (B.spot || 0)) || (A.tie - B.tie);
    return (B.pos - A.pos) || ((B.side || 0) - (A.side || 0)) || ((A.spot || 0) - (B.spot || 0)) || (A.tie - B.tie); });
}
function racing(G) { return rankList(G).filter(function (i) { return !G.cars[i].fin; }); }
function adrenalineFor(G) { if (G.noAdr || G.cars.length < 2) return [];   /* alone on the track nobody is last; noAdr = a first-game part that has not told this rule yet */
    /* last car to move each round gets it; the last two when 5+ cars started (rulebook: counted from starting cars) */
  var r = racing(G); return r.slice(Math.max(0, r.length - (G.cars.length >= 5 ? 2 : 1))).filter(function (i) { return !G.cars[i].legend || (G.leg && G.leg.lvl); });   /* automated rivals count, but get nothing; with box 4 they drive 1 further */
}
/* spaces with something special: key = flood, tunnel. p counts over all laps and may be below 0 on the grid */
function inSpan(G, p, key) { var N = T(G).N, q = ((p % N) + N) % N; return (TRACKDEFS[G.track][key] || []).some(function (s) { return q >= s[0] && q <= s[1]; }); }
function onGravel(G, p, spot) { var g = TRACKDEFS[G.track].gravel, N = T(G).N, q = ((p % N) + N) % N, on = function (a) { return a.some(function (s) { return q >= s[0] && q <= s[1]; }); }; return !!g && (on(g.both) || (spot === 1 && on(g.out))); }
function aggrAt(G, p) { var a = TRACKDEFS[G.track].aggr, N = T(G).N; return a && G.exp.length ? a[((p % N) + N) % N] || 0 : 0; }
function chicOf(G, k) { return (TRACKDEFS[G.track].chic || []).filter(function (q) { return q[0] === k || q[1] === k; })[0]; }   /* the chicane that place k of the corner list belongs to */
function shiftCost(c, g, G) { return (Math.abs(g - c.gear) === 2 ? 1 : 0) + (G && g < c.gear && inSpan(G, c.pos, 'flood') ? 1 : 0); }   /* down while standing on water: 1 more. G is optional: without it, a dry road */
function gearOpts(c, G) { var o = []; for (var g = 1; g <= GEARS; g++) { var k = shiftCost(c, g, G); if (Math.abs(g - c.gear) <= 2 && (!k || c.eng >= k)) o.push({ g: g, cost: k }); } return o; }
function needCards(c, g) { var k = 0; c.hand.forEach(function (x) { if (x !== 'H') k++; }); return Math.min(g, k); }
function planCost(c, plan, G) { return shiftCost(c, plan.gear, G) + (plan.boost ? 1 : 0); }
function planError(c, plan, G) {
  var go = gearOpts(c, G).filter(function (o) { return o.g === plan.gear; })[0]; if (!go) return 'gear';
  if (plan.idx.length !== needCards(c, plan.gear)) return 'count';
  var seen = {}; for (var i = 0; i < plan.idx.length; i++) { var j = plan.idx[i]; if (j < 0 || j >= c.hand.length || seen[j] || c.hand[j] === 'H') return 'card'; seen[j] = 1; }
  if (planCost(c, plan, G) > c.eng) return 'heat';
  return '';
}
function submitPlan(G, ci, plan) {
  var c = G.cars[ci]; if (G.phase !== 'plan' || c.plan) return 'phase'; var e = planError(c, plan, G); if (e) return e;
  var cards = plan.idx.map(function (j) { return c.hand[j]; });
  c.hand = c.hand.filter(function (x, j) { return plan.idx.indexOf(j) < 0; });
  c.plan = { gear: plan.gear, cards: cards, boost: !!plan.boost }; return '';
}
function needPlans(G) { return G.cars.filter(function (c) { return c.human && !c.plan && !c.fin; }).map(function (c) { return c.i; }); }

/* ---- resolving a round ---- */
function rivalPlans(G) {   /* every racing computer car without a plan commits its gear and cards face down (aiPlan); shared by commitRivals and startResolve */
  racing(G).forEach(function (ci) { var c = G.cars[ci]; if (!c.human && !c.legend && !c.plan) c.plan = aiPlan(G, c); });
}
function commitRivals(G) {   /* plan phase: rivals fix gear and cards before the human chooses. Called by the page; not by newGame or endRound */
  if (G.phase !== 'plan' || G.drafting) return;
  G.adr = adrenalineFor(G); rivalPlans(G);   /* aiPlan reads G.adr */
}
function startResolve(G) {
  G.cars.forEach(function (c) { if (c.fin && c.plan) { c.hand = c.hand.concat(c.plan.cards); c.plan = null; } });   /* a finished car does not play */
  G.phase = 'resolve'; G.order = racing(G); G.ri = 0; G.adr = adrenalineFor(G);
  /* simultaneous planning (rulebook steps 1-2): every computer car shifts and commits its cards face down now, from the same
     start-of-round board the human saw, before any car moves or any card is revealed. Boost stays a react choice (afterReact).
     Normally commitRivals has already done this in the plan phase; this is the safety net. */
  rivalPlans(G);
}
function curCar(G) { return G.phase === 'resolve' && G.ri < G.order.length ? G.cars[G.order[G.ri]] : null; }

/* one car's whole turn, front car first. Returns events; stops with G.pend when a person has to choose (see THE FULL RULES) */
function resolveNext(G) {
  if (G.pend || G.phase !== 'resolve') return [];
  var ev = [];
  if (G.ri >= G.order.length) { endRound(G, ev); return ev; }
  var c = G.cars[G.order[G.ri]];
  if (c.legend) return legendTurn(G, c);
  if (!c.plan) c.plan = aiPlan(G, c);   /* safety net only: startResolve has already committed every computer plan */
  var pl = c.plan, from = c.pos, cost;
  /* 1 shift */
  if (pl.gear !== c.gear) { cost = shiftCost(c, pl.gear, G); c.eng -= cost; for (var i = 0; i < cost; i++) c.disc.push('H'); c.stats.heat += cost; ev.push({ t: 'shift', car: c.i, from: c.gear, to: pl.gear, cost: cost }); c.gear = pl.gear; }
  if (pl.cards.length < pl.gear) {   /* not enough playable cards: play them all, fill with heat from the hand, do not move, back to gear 1 */
    var fill = 0; for (var q = c.hand.length - 1; q >= 0 && pl.cards.length + fill < pl.gear; q--) if (c.hand[q] === 'H') { c.hand.splice(q, 1); c.disc.push('H'); fill++; }
    c.disc = c.disc.concat(pl.cards); c.gear = 1; c.plan = null; c.stats.stalls = (c.stats.stalls || 0) + 1; c.pl2 = null; c.played = []; ev.push({ t: 'stall', car: c.i, cards: pl.cards.length, heat: fill }); gravel(G, c, ev); draw(G, c, handSize(G));
    ev.push({ t: 'done', car: c.i }); G.ri++; return ev;
  }
  return ev.concat(fullReveal(G, c));
}
function slipChoice(G, use) {   /* answers any pending question the way a computer driver would; for a slipstream, use = yes or no */
  var p = G.pend; if (!p) return []; if (p.t === 'disc') return discardChoice(G, p.car, []); return fullAnswer(G, use);
}
function discardChoice(G, ci, idxs) {   /* the discard step: chosen non-heat, non-stress cards go to the discard pile, then draw back to 7 */
  var p = G.pend; if (!p || p.t !== 'disc' || p.car !== ci) return 'phase';
  var c = G.cars[ci], seen = {}; idxs = idxs || [];
  for (var i = 0; i < idxs.length; i++) { var j = idxs[i], x = c.hand[j]; if (x === undefined || seen[j] || !mayThrow(G, x)) return 'card'; seen[j] = 1; }
  if (idxs.length > (evFx(G).discmax || 99)) return 'many';
  G.pend = null; var thrown = c.hand.filter(function (x, j) { return seen[j]; });
  c.disc = c.disc.concat(thrown); c.hand = c.hand.filter(function (x, j) { return !seen[j]; });
  return [{ t: 'discard', car: ci, n: thrown.length }].concat(endTurn(G, c));
}
function evFx(G) { return G.event ? EVENTS.filter(function (x) { return x.id === G.event; })[0].fx : {}; }   /* the race's special rule */
function mayThrow(G, x) { return (x !== 'H' && x !== 'X') || evFx(G).disc === x; }
function endTurn(G, c) { return fullEnd(G, c); }
function runOut(G) {   /* computer cars only: play the remaining rounds without animation */
  for (var guard = 0; guard < 400 && racing(G).length; guard++) {
    G.round++; G.phase = 'plan'; startResolve(G);
    for (var k = 0; k < 40 && G.phase === 'resolve' && G.ri < G.order.length; k++) { if (G.pend) slipChoice(G, false); else resolveNext(G); }
    G.cars.forEach(function (c) { c.plan = null; });
  }
  G.phase = 'resolve';
}
function endRound(G, ev) {
  G.cars.forEach(function (c) { c.plan = null; });
  /* the race goes on until every car has finished (finishers leave the track at the end of their round). Once no human is still racing, the computer cars run out the race at once. */
  var left = racing(G), humansLeft = left.some(function (i) { return G.cars[i].human; });
  if (left.length && !humansLeft && G.cars.some(function (c) { return c.fin; }) && !G.noRunOut) runOut(G);
  if (!racing(G).length || G.round > 400) { G.phase = 'over'; G.over = true; G.rank = rankList(G); ev.push({ t: 'over', rank: G.rank }); }
  else { G.round++; G.phase = 'plan'; G.order = []; G.ri = 0; ev.push({ t: 'round', round: G.round }); }
}

/* ---- invariants and move list (for tests and tools) ---- */
function checkInvariants(G) {
  var bad = [], N = T(G).N;
  G.cars.forEach(function (c) {
    if (c.legend) return; fullCheck(G, c, bad);
  });
  var per = {}; G.cars.forEach(function (c) { if (gone(G, c) || c.side) return; var k = c.pos % N; per[k] = (per[k] || 0) + 1; if (per[k] > 2) bad.push('3 cars on space ' + k); });
  return bad;
}
function validMoves(G, ci) {   /* every legal (gear, boost) with the playable cards; the UI picks cards */
  var c = G.cars[ci], out = []; gearOpts(c, G).forEach(function (o) { [false, true].forEach(function (b) { var pl = { gear: o.g, boost: b, idx: [] }; if (planCost(c, pl, G) <= c.eng) out.push({ gear: o.g, boost: b, n: needCards(c, o.g) }); }); }); return out;
}
function sideToAct(G) { if (G.phase === 'plan') return needPlans(G)[0]; if (G.pend) return G.pend.car; var c = curCar(G); return c ? c.i : -1; }

/* ===== THE FULL RULES: garage, weather, road signs, automated rivals, season (published rules, see rules-notes.md) =====
   Every race runs through here; G.full only says that garage, weather, road signs, automated rivals or an event are in it.
   A turn: reveal (choose speeds of brake cards) -> move -> react in ANY order (fullDo) -> slipstream (how far) -> corners -> discard -> come-back cards -> draw.
   Questions (G.pend.t): 'value' 'react' 'slip' 'disc' 'back'. Answers: fullValue, fullDo, fullSlip, discardChoice, fullBack; slipChoice(G) answers any of them like a computer. */
function isFull(o) { return !!(o.garage || o.weather || o.road || o.legends || o.event || o.kit || (o.exp && o.exp.length) || (TRACKDEFS[o.track] || {}).exp); }
function handSize(G) { return G.hand || HAND; }
function heats(c) { return c.hand.filter(function (x) { return x === 'H'; }).length; }
function roadAt(G, idx) { var id = G.roads && G.roads[idx]; return id && !ROADS[id].sector ? ROADS[id] : {}; }
function zoneAt(G, p) {   /* what the sector of space p does: a sign counts from its corner to the next one */
  if (!G.roads) return {}; var tk = T(G), i = ((p % tk.N) + tk.N) % tk.N, k = tk.list[tk.list.length - 1].idx; tk.list.forEach(function (q) { if (q.idx <= i) k = q.idx; });   /* between the two lines of a chicane: the entry line, which never carries a sector sign */
  var r = ROADS[G.roads[k]] || {}; return !r.sector ? {} : r.sky ? (G.weather ? WEATHERS[G.weather].zone : {}) : r;
}
var MIXLVL = { g: 'gentle', e: 'easy', m: 'mild', n: 'normal', h: 'hard' };   /* letters of o.mix: the level of rival car k+1 */
/* the boxes in use, and who drives what: 6 colours in the base box, one more in each added box. Automated rivals need a colour of the base box, the shared rival cards have no others */
function boxes(e) { return (e || []).filter(function (b, i, a) { return EXP_STRESS[b] != null && a.indexOf(b) === i; }).sort(); }
function carBoxes(exp) { return exp.filter(function (b) { return b < 4; }); }   /* box 4 brings no driver */
function seats(n, nl, exp) { var own = 6 + carBoxes(exp).length, riv = exp.indexOf(4) >= 0, cap; nl = Math.max(0, Math.min(riv ? 11 : 5, nl | 0)); cap = riv && nl ? Math.min(own, 12 - nl) : own - nl; return { nl: nl, n: Math.max(nl ? 1 : 2, Math.min(cap, n || 5)) }; }   /* the cards of box 4 have 12 colours */
function carCols(n, nl, exp) { var a = [0, 1, 2, 3, 4, 5], x = carBoxes(exp).map(function (b) { return 5 + b; }); if (n + nl <= 6) return a; if (nl && exp.indexOf(4) >= 0) { x = [0].concat(x, [1, 2, 3, 4, 5]).slice(0, n); return x.concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(function (k) { return x.indexOf(k) < 0; })); } if (!nl) return a.concat(x); a = [0].concat(x, [1, 2, 3, 4, 5]); return a.slice(0, n).concat(a.slice(-nl)); }
function tuneSet(G, ci, up) {   /* event: each driver has 1 heat and 1 stress more, or less. The first in G.tune is asked first; the decks are dealt when the last one has chosen */
  if (!G.tune || G.tune[0] !== ci) return 'turn'; G.tune.shift(); G.cars[ci].tune = up ? 1 : -1; if (!G.tune.length) { G.garage.wait = false; fullDeal(G); } return '';
}
function fullGame(o) {
  var e = o.event ? EVENTS.filter(function (x) { return x.id === o.event; })[0] : null, fx = e ? e.fx : {}, ch = o.season || null, id = e ? e.track : o.track || 'canyon', def = TRACKDEFS[id];
  var exp = typeof EXP_STRESS === 'undefined' ? [] : boxes((o.exp || []).concat(def.exp || [], (e && e.exp) || [])), se = seats(o.n, o.legends, exp), nl = se.nl, n = se.n, tot = n + nl, humans = Math.max(0, Math.min(n, o.humans == null ? 1 : o.humans)), i, k, cols = carCols(n, nl, exp), pool = DRIVERS.concat(carBoxes(exp).map(function (b) { return EXP_DRIVERS[b - 1]; }));
  var G = { v: 1, full: isFull(o), track: id, laps: Math.max(1, (o.laps || def.laps || 2) + (fx.laps || 0)), rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0, cars: [], round: 1, phase: 'plan', pend: null, order: [], ri: 0, adr: [], tick: tot, over: false, rank: [], finN: 0,
    diff: o.diff || 'normal', hot: humans > 1, drafting: false, cl: o.climit || 0, cmp: o.cmp || null, sup: false, hand: HAND + (fx.hand || 0), event: e ? e.id : null, press: e ? e.press.map(function (q) { return TK[id].list[q].idx; }) : [], legTop: exp.indexOf(4) >= 0 ? 0 : o.legTop | 0, soft: exp.indexOf(4) >= 0 ? o.soft | 0 : 0, got: {}, out: !!fx.out, exp: exp };
  if (fx.noadr) G.noAdr = true; if (o.tour) G.tour = true; if (o.less) G.less = Math.max(0, Math.min(2, o.less | 0));   /* tour: gears stay secret until the reveal (the page's job). less: an expert starts with 1 or 2 heat less */
  var di = []; for (i = 0; i < pool.length; i++) di.push(i); shuffle(G, di);
  var rv = o.rival;   /* a journey race: this driver is in it, as car 1, and drives at his own level */
  if (rv) { var rd = DRIVERS.findIndex(function (d) { return d.id === rv.drv; }); di.splice(di.indexOf(rd), 1); di.splice(1, 0, rd);
    if (rv.without) { var no = DRIVERS.findIndex(function (d) { return d.id === rv.without; }); di = [no, rd].concat(di.filter(function (k) { return k !== no && k !== rd; })); } }   /* a driver who stays away from this race: place 0 is mine and never read */
  for (i = 0; i < tot; i++) {
    var row = ch ? ch.rows[i] : null, L = i >= n, dr = row ? pool.filter(function (d) { return d.id === row.drv; })[0] : pool[i < humans ? i : di[i % di.length]];
    G.cars.push({ i: i, col: row && row.col != null ? row.col : cols[i], upg: row ? row.upg.slice() : [], sup: [], xh: 0, name: L ? legendName(i - n) : dr.name, drv: L ? 'legend' + (i - n) : dr.id, human: i < humans, legend: L, deck: [], hand: [], disc: [], played: [], play: [], eng: ENGINE0, gear: 1, pos: 0, plan: null, tie: 0, stats: { heat: 0, spins: 0, slips: 0, boosts: 0, spon: 0 } });
  }
  if (rv) G.cars[1].lvl = rv.lvl;
  /* o.mix: letter k sets the level of car k+1 (g gentle, e easy, m mild, n normal, h hard); it overrides the named rival's level for car 1 */
  if (o.mix) String(o.mix).split('').forEach(function (ch, k) { if (!MIXLVL[ch]) throw Error('mix: ' + ch + ' is not g, e, m, n or h'); var c = G.cars[k + 1]; if (c && !c.legend) c.lvl = MIXLVL[ch]; });
  /* o.styles: every driver plays in his own style (ai.js STY); the style only changes the weights of the computer's choices */
  if (o.styles) G.cars.forEach(function (c) { if (!c.legend && !c.human) c.sty = c.drv; });
  /* grid: pole first. A season lines up by points, everything else by lot */
  var grid = ch && ch.race > 0 ? seasonTable(ch).map(function (r) { return r.i; }) : shuffle(G, G.cars.map(function (c) { return c.i; })), front = def.behind ? -1 : Math.ceil(tot / 2) - 1;
  grid.forEach(function (ci, q) { G.cars[ci].pos = front - Math.floor(q / 2); G.cars[ci].tie = q; G.cars[ci].spot = q % 2; }); G.grid = grid;
  /* weather and road signs come before the garage, so that a driver can build for them */
  if (o.weather) G.weather = WEATHERS[o.weather] ? o.weather : shuffle(G, Object.keys(WEATHERS))[0];
  if (o.road) { var bag = []; Object.keys(ROADS).forEach(function (r) { for (k = 0; k < ROAD_COPIES; k++) bag.push(r); }); shuffle(G, bag); G.roads = {}; T(G).list.forEach(function (q, k) { var ch = chicOf(G, k), id; if (ch && ch[0] === k) return; id = G.roads[q.idx] = bag.pop(); if (ch && !ROADS[id].sector) G.roads[T(G).list[ch[0]].idx] = id; }); }   /* a chicane draws one sign, at its exit; a corner sign counts for both lines */
  if (nl) { G.leg = { deck: [], card: null, round: 0 }; if (exp.indexOf(4) >= 0) { G.leg.lvl = Math.max(1, Math.min(6, o.rlvl | 0 || 2)); G.leg.adeck = []; G.leg.arch = o.arch && G.leg.lvl > 1 ? archRivals(G, ch) : []; } G.leg.deck = legendDeck(G); }
  if (e) { var sp = []; SPONSOR.forEach(function (q) { if (inBox(G, q[4])) for (k = 0; k < SPONSOR_COPIES; k++) sp.push(q[0]); }); if (ch) ch.rows.forEach(function (r) { r.spon.forEach(function (s) { sp.splice(sp.indexOf(s), 1); }); G.cars[r.i].spon0 = r.spon.slice(); }); G.spon = { deck: shuffle(G, sp), used: [] }; }
  if (o.kit) kitDeal(G, o); else if (o.garage) { garageOpen(G, o.garage, ch); garageRun(G); } else { if (!e && o.sup !== false) G.cars.forEach(function (c) { if (!c.legend) c.sup = START_UPG.slice(); }); fullDeal(G); }
  if (o.lowheat) G.cars.forEach(function (c) { if (c.human) { c.eng -= 2; c.disc.push('H', 'H'); } });   /* campaign twist: you start with 4 heat, 2 heat cards already in the discard */
  return G;
}
function inBox(G, b) { return !b || G.exp.indexOf(b) >= 0; }
function stressBox(G) { return G.exp.reduce(function (s, b) { return s + EXP_STRESS[b]; }, STRESS_BOX); }
function fullDeal(G) {   /* builds every deck, sets the engines, deals the hands */
  if (evFx(G).tune && !G.tune) {   /* grid order: computers choose at once, people are asked. Little heat on this circuit: more, else less */
    G.tune = []; G.grid.forEach(function (i) { var c = G.cars[i]; if (c.legend) return; if (c.human) G.tune.push(i); else c.tune = (TRACKDEFS[G.track].eng || ENGINE0) <= ENGINE0 ? 1 : -1; });
    if (G.tune.length) { G.drafting = true; G.garage = G.garage || { order: [], pi: 0 }; G.garage.wait = true; return; }
  }
  var def = TRACKDEFS[G.track], w = G.weather ? WEATHERS[G.weather].set : {}, fx = G.event ? EVENTS.filter(function (x) { return x.id === G.event; })[0] : { fx: {}, spon: 0 };
  G.drafting = false; G.xs = stressBox(G);
  G.cars.forEach(function (c) {
    if (c.legend) return; var d = [], v, k; for (v = 1; v <= 4; v++) for (k = 0; k < 3; k++) d.push(String(v));
    for (k = 0; k < (def.x || 3) + (w.x || 0) + (fx.fx.x || 0) + (c.tune || 0); k++) { (fx.fx.calmstart ? c.disc : d).push('X'); G.xs--; }
    c.eng = (def.eng || ENGINE0) + (w.eng || 0) + (fx.fx.eng || 0) + (c.tune || 0) - (c.human && G.less || 0); c.xh = c.eng - ENGINE0;
    for (k = 0; k < (w.deck || 0) && c.eng > 0; k++) { c.eng--; d.push('H'); } for (k = 0; k < (w.disc || 0) && c.eng > 0; k++) { c.eng--; c.disc.push('H'); }
    c.upg.forEach(function (id) { if (UPG[id].hot) { d.push('H'); c.xh++; } else d.push('u:' + id); });
    if (c.sup.length) { c.sup.forEach(function (id) { d.push('u:' + id); }); d.push('H'); c.xh++; }
    (c.spon0 || []).forEach(function (id) { d.push('u:' + id); });
    c.deck = shuffle(G, d); if (G.spon) sponsor(G, c, fx.spon); draw(G, c, handSize(G));
  });
}
function sponsor(G, c, n) {   /* n sponsor cards straight into the hand; returns how many there were */
  var got = 0, s = G.spon; for (; got < n; got++) { if (!s.deck.length) { s.deck = shuffle(G, s.used); s.used = []; } if (!s.deck.length) break; c.hand.push('u:' + s.deck.pop()); }
  c.stats.spon += got; return got;
}

/* ---- the garage ---- */
function garageCards(set, exp) { var out = []; GARAGE.forEach(function (g) { if (g[3] && (exp || []).indexOf(g[3]) < 0) return; if (set === 'all' || (set === 'advanced') === (g[0] > 17)) for (var k = 0; k < GARAGE_COPIES; k++) out.push('g' + g[0]); }); return out; }
function garageOpen(G, set, ch) {   /* set: 'regular' 'advanced' 'all', or 'deal' = 3 random regular cards for everybody. A season brings its own pile and has one pick */
  var g = G.garage = { pile: shuffle(G, ch ? ch.pool.slice() : garageCards(set === 'deal' ? 'regular' : set, G.exp)), market: [], round: 0, rounds: ch ? 1 : GARAGE_ROUNDS, season: !!ch, order: [], pi: 0, swap: false };
  if (set === 'deal') { G.cars.forEach(function (c) { if (!c.legend) for (var k = 0; k < GARAGE_ROUNDS; k++) c.upg.push(g.pile.pop()); }); g.rounds = 0; }
  else garageRound(G);
}
function garageRound(G) {   /* 1st and 3rd round from the back of the grid to the front, 2nd round from the front */
  var g = G.garage, back = G.grid.filter(function (i) { return !G.cars[i].legend; }).reverse(); g.order = g.round % 2 ? back.reverse() : back; g.pi = 0;
  g.market = []; for (var k = 0; k < g.order.length + GARAGE_EXTRA && g.pile.length; k++) g.market.push(g.pile.pop());
}
function garageTurn(G) { var g = G.garage; return G.drafting && !g.wait ? g.order[g.pi] : -1; }   /* the car that has to pick (or to answer the swap: g.swap) */
function garagePick(G, ci, id) {
  var g = G.garage; if (!G.drafting || g.swap || garageTurn(G) !== ci) return 'turn'; if (g.market.indexOf(id) < 0) return 'pick';
  garageTake(G, ci, id); garageRun(G); return '';
}
function garageTake(G, ci, id) { var g = G.garage; g.market.splice(g.market.indexOf(id), 1); G.cars[ci].upg.push(id); g.pi++; }
function garageSwap(G, ci, give, take) {   /* season only: the last car on the grid may change one of its cards for a leftover. give = null: no swap */
  var g = G.garage; if (!G.drafting || !g.swap || garageTurn(G) !== ci) return 'turn'; var c = G.cars[ci], a = c.upg.indexOf(give), b = g.market.indexOf(take);
  if (give != null) { if (a < 0 || b < 0) return 'pick'; c.upg[a] = take; g.market[b] = give; } garageClose(G); return '';
}
function garageClose(G) { var g = G.garage; g.swap = false; if (g.season) g.pile = shuffle(G, g.pile.concat(g.market)); g.market = []; fullDeal(G); }
function garageBest(G, c, ids) { var z = G.diff === 'easy' ? 4 : G.diff === 'hard' ? 0.3 : 1.5, best = null; ids.forEach(function (id) { var s = garageWorth(G, c, id) + rnd(G) * z; if (!best || s > best.s) best = { s: s, id: id }; }); return best && best.id; }
function garageRun(G) {   /* computer drivers pick at once; stops when a human has to pick; deals when the garage is empty */
  var g = G.garage;
  for (;;) {
    if (!g.rounds) return garageClose(G);
    while (g.pi < g.order.length) { var c = G.cars[g.order[g.pi]]; if (c.human) { G.drafting = true; return; } garageTake(G, c.i, garageBest(G, c, g.market)); }
    if (++g.round < g.rounds) { garageRound(G); continue; }
    if (!g.season || !g.market.length) return garageClose(G);
    var last = G.cars[G.grid.filter(function (i) { return !G.cars[i].legend; }).pop()]; g.order = [last.i]; g.pi = 0; g.swap = true; G.drafting = true; if (last.human) return;
    var up = garageBest(G, last, g.market), low = last.upg.slice().sort(function (a, b) { return garageWorth(G, last, a) - garageWorth(G, last, b); })[0], go = garageWorth(G, last, up) > garageWorth(G, last, low) + 1;
    garageSwap(G, last.i, go ? low : null, up); return;
  }
}

/* o.kit: the human (car 0) brings exactly these 3 garage cards; every computer car draws 3 from the pile of o.kitSet (regular, advanced, all).
   Like a garage race: no start cards, no draft. A kit card leaves one copy in the pile. Then the normal deal. */
function kitDeal(G, o) {
  var kit = o.kit || [], pile = shuffle(G, garageCards(o.kitSet === 'advanced' || o.kitSet === 'all' ? o.kitSet : 'regular'));
  if (kit.length !== 3 || kit.some(function (id) { var u = UPG[id]; return !u || u.once || u.start; })) throw Error('kit: 3 garage card ids expected');
  kit.forEach(function (id) { var q = pile.indexOf(id); if (q >= 0) pile.splice(q, 1); });
  G.cars.forEach(function (c) {
    if (c.legend) return;
    if (c.i === 0) c.upg = kit.slice(); else { c.upg = []; for (var k = 0; k < 3; k++) c.upg.push(pile.pop()); }
  });
  G.drafting = false; fullDeal(G);
}

/* ---- a full turn ---- */
function fullFlip(G, c, flips) {   /* one '+': turn cards until a speed card shows; it lies in the play area, the others go to the discard */
  for (var g = 0; g < 60; g++) { if (!c.deck.length) { if (!c.disc.length) return 0; c.deck = shuffle(G, c.disc); c.disc = []; } var x = c.deck.pop(); flips.push(x); if (isSpeed(x)) { c.play.push(x); return +x; } c.disc.push(x); }
  return 0;
}
function canCool(G, c, more) { return G.weather === 'cloud' && G.roads ? 0 : Math.min(heats(c), c.pl2.cool + (c.pl2.adrCool || 0) + (more || 0)); }
function discHeat(c) { return c.disc.filter(function (x) { return x === 'H'; }).length; }   /* cooling he can surely still do this turn */
function applyCard(G, c, x, shown) {   /* a card counts as revealed: speed, flips, and its symbols go on the turn's list */
  var q = c.pl2, u = upgId(x) ? UPG[upgId(x)] : null, fl = [], v = 0, k, later = function (key) { return (q.next || []).reduce(function (s, y) { return s + (upgId(y) && UPG[upgId(y)][key] || 0); }, 0); };   /* all cards lie open before anything is paid: what the cards after this one cool counts too */
  if (u && u.heat && q.heat + u.heat > c.eng + canCool(G, c, u.cool + later('cool')) + Math.min(q.ice + (u.ice || 0) + later('ice'), discHeat(c))) { c.plan.cards.splice(c.plan.cards.indexOf(x), 1); c.disc.push(x); v = fullFlip(G, c, fl); q.speed += v; q.plus++; shown.push({ card: x, flips: fl, v: v, lost: 1 }); return; }   /* cannot be paid: thrown away, a flip instead */
  if (!u) { if (x === 'X') { v = fullFlip(G, c, fl); q.plus++; } else v = +x; q.speed += v; shown.push(x === 'X' ? { card: x, flips: fl, v: v } : { card: x, v: v }); return; }
  for (k = 0; k < (u.plus || 0); k++) { v += fullFlip(G, c, fl); q.plus++; }
  if (u.vals) q.need.push(u.id); else v += u.sp;
  ['heat', 'scrap', 'cool', 'calm', 'dig', 'gas', 'lim', 'ice', 'again'].forEach(function (f) { q[f] += u[f] || 0; }); if (u.slip) q.slips.push(u.slip); if (u.draft) q.drafts.push(u.draft);
  q.speed += v; shown.push({ card: x, flips: fl, v: v, upg: u.id });
}
function fullReveal(G, c) {
  var last = G.adr.indexOf(c.i) >= 0, shown = []; c.play = [];
  c.pl2 = { from: c.pos, speed: 0, lim: 0, plus: 0, cool: COOL[c.gear], adrCool: last ? 1 : 0, heat: 0, scrap: 0, calm: 0, dig: 0, gas: 0, ice: 0, again: 0, slips: [], drafts: [], need: [], adr: last, boosted: false, zc: false, L0: c.pos };
  c.plan.cards.slice().forEach(function (x, j, a) { c.pl2.next = a.slice(j + 1); applyCard(G, c, x, shown); }); delete c.pl2.next;
  return [{ t: 'play', car: c.i, cards: shown, speed: c.pl2.speed }].concat(fullNeed(G, c));
}
function fullNeed(G, c) {   /* brake cards: the driver sees everything else first, then chooses each speed */
  var q = c.pl2; if (!q.need.length) return fullMove(G, c, q.speed).concat(fullReact(G, c));
  if (c.human) { G.pend = { t: 'value', car: c.i, id: q.need[0], vals: UPG[q.need[0]].vals.slice(), speed: q.speed }; return []; }
  return setValue(G, c, aiValue(G, c));
}
function setValue(G, c, v) { var q = c.pl2, id = q.need.shift(); q.speed += v; return [{ t: 'value', car: c.i, id: id, v: v, speed: q.speed }].concat(fullNeed(G, c)); }
function fullValue(G, v) { var p = G.pend; if (!p || p.t !== 'value') return 'phase'; if (p.vals.indexOf(v) < 0) return 'value'; G.pend = null; return setValue(G, G.cars[p.car], v); }
function fullMove(G, c, v) { var a = c.pos; c.pos = landing(G, c, a + v); return [{ t: 'move', car: c.i, from: a, to: c.pos }]; }
function draftOpt(G, c) {   /* draft: over empty spaces to right behind the next car. {n, use = the symbols it takes (the fewest points that reach)} or null */
  var d = c.pl2.drafts, D = 1, best = null, k, m, s, a; if (!d.length) return null; var max = d.reduce(function (x, y) { return x + y; }, 0);
  while (D <= max + 1 && !occ(G, c.pos + D, c)) D++; if (D < 2 || D > max + 1) return null;
  for (m = 1; m < 1 << d.length; m++) { s = 0; a = []; for (k = 0; k < d.length; k++) if (m >> k & 1) { s += d[k]; a.push(k); } if (s >= D - 1 && (!best || s < best.s)) best = { s: s, use: a }; }
  return { n: D - 1, use: best.use };
}
function reactOpts(G, c) {   /* everything the driver may (or must) do now, in any order. {id, n, must, ok} */
  var q = c.pl2, z = zoneAt(G, c.pos), o = [], cool = q.cool + (z.cool && !q.zc ? z.cool : 0), ad = q.adrCool || 0, hh = heats(c), x = c.hand.filter(function (y) { return y === 'X'; }).length, ice = Math.min(q.ice, discHeat(c)), can = c.eng + (z.nocool ? 0 : Math.min(hh, cool + ad)) + ice, free = can - q.heat, dr = draftOpt(G, c);
  if (ad && hh && !z.nocool) o.push({ id: 'adrcool', n: 1, ok: true });   /* the last car's own extra cool-down: its own option, so the cool option's n stays the gear's */
  if (q.heat) o.push({ id: 'heat', n: Math.min(q.heat, can), must: 1, ok: c.eng >= Math.min(q.heat, can) });   /* never more than can still be paid: a shuffle may have taken the discard away */
  if (q.scrap) o.push({ id: 'scrap', n: q.scrap, must: 1, ok: true });
  if (cool && hh && !z.nocool) o.push({ id: 'cool', n: Math.min(cool, hh), ok: true }); if (q.calm && x && !inSpan(G, c.pos, 'tunnel')) o.push({ id: 'calm', n: Math.min(q.calm, x), ok: true });
  if (ice) o.push({ id: 'ice', n: ice, ok: true }); if (dr) o.push({ id: 'draft', n: dr.n, ok: true });
  if (q.dig && c.disc.length) o.push({ id: 'dig', n: Math.min(q.dig, c.disc.length), ok: true });
  if (!q.boosted && (z.boost || (c.eng >= 1 && free >= 1))) o.push({ id: 'boost', n: z.boost ? 0 : 1, ok: true });
  if (q.adr) o.push({ id: 'adr', n: 1, ok: true }); if (q.gas && q.plus) o.push({ id: 'gas', n: q.plus, ok: true });
  c.hand.forEach(function (y, j) { var u = upgId(y) && UPG[upgId(y)]; if (u && u.now && (u.heat || 0) <= free + Math.min(Math.max(0, hh - cool - ad), u.cool || 0) * (z.nocool ? 0 : 1)) o.push({ id: 'now', j: j, card: y, n: u.sp, ok: true }); });
  return o;
}
function fullReact(G, c) {
  var o = reactOpts(G, c); if (!o.length) return fullSlipAsk(G, c);
  if (c.human) { G.pend = { t: 'react', car: c.i, speed: c.pl2.speed, opts: o, end: !o.some(function (y) { return y.must; }) }; return []; }
  return fullRun(G, c);
}
function act(G, c, id, arg) {   /* one reaction. Returns its events, or an error word */
  var q = c.pl2, o = reactOpts(G, c).filter(function (y) { return y.id === id && (id !== 'now' || y.j === arg); })[0], k, j, ev, z = zoneAt(G, c.pos); if (!o) return 'react'; if (!o.ok) return 'heat';
  if (id === 'heat') { c.eng -= o.n; for (k = 0; k < o.n; k++) c.disc.push('H'); c.stats.heat += o.n; q.heat = 0; return [{ t: 'payheat', car: c.i, n: o.n }]; }
  if (id === 'scrap') { var gone_ = []; for (k = 0; k < o.n; k++) { if (!c.deck.length) { if (!c.disc.length) break; c.deck = shuffle(G, c.disc); c.disc = []; } gone_.push(c.deck.pop()); } c.disc = c.disc.concat(gone_); q.scrap = 0; return [{ t: 'scrap', car: c.i, cards: gone_ }]; }
  if (id === 'cool') { for (k = 0; k < o.n; k++) { c.hand.splice(c.hand.indexOf('H'), 1); c.eng++; } k = o.n; if (z.cool && !q.zc) { q.zc = true; k = Math.max(0, k - z.cool); } q.cool -= k; return [{ t: 'cool', car: c.i, n: o.n }]; }
  if (id === 'adrcool') { c.hand.splice(c.hand.indexOf('H'), 1); c.eng++; q.adrCool = 0; return [{ t: 'cool', car: c.i, n: 1, last: 1 }]; }
  if (id === 'calm') { for (k = 0; k < o.n; k++) { c.hand.splice(c.hand.indexOf('X'), 1); c.disc.push('X'); } q.calm -= o.n; return [{ t: 'calm', car: c.i, n: o.n }]; }
  if (id === 'ice') { for (k = 0; k < o.n; k++) { c.disc.splice(c.disc.indexOf('H'), 1); c.eng++; } q.ice -= o.n; return [{ t: 'ice', car: c.i, n: o.n }]; }
  if (id === 'draft') { var df = draftOpt(G, c), p0 = c.pos; q.drafts = q.drafts.filter(function (y, w) { return df.use.indexOf(w) < 0; }); c.pos += df.n; return [{ t: 'draft', car: c.i, n: df.n, from: p0, to: c.pos }]; }
  if (id === 'dig') {   /* arg = places in the discard pile */
    var idx = (arg || []).slice().sort(function (a, b) { return b - a; }); if (idx.length > o.n || idx.some(function (y, w) { return c.disc[y] === undefined || y === idx[w + 1]; })) return 'card';
    var up = idx.map(function (y) { return c.disc.splice(y, 1)[0]; }); q.dig = 0; c.deck = shuffle(G, c.deck.concat(up)); return [{ t: 'dig', car: c.i, cards: up }];
  }
  if (id === 'boost') { var fl = [], v; if (o.n) { c.eng--; c.disc.push('H'); c.stats.heat++; } c.stats.boosts++; q.boosted = true; q.plus++; v = fullFlip(G, c, fl); q.speed += v; return [{ t: 'boost', car: c.i, flips: fl, add: v, speed: q.speed, free: !o.n }].concat(fullMove(G, c, v)); }
  if (id === 'adr') { q.adr = false; q.speed++; return [{ t: 'adr', car: c.i, used: 1, speed: q.speed }].concat(fullMove(G, c, 1)); }
  if (id === 'gas') { q.gas--; q.speed += o.n; return [{ t: 'gas', car: c.i, add: o.n, speed: q.speed }].concat(fullMove(G, c, o.n)); }
  var x = c.hand.splice(arg, 1)[0], shown = [], s0 = q.speed; c.plan.cards.push(x); applyCard(G, c, x, shown); return [{ t: 'now', car: c.i, cards: shown, speed: q.speed }].concat(fullMove(G, c, q.speed - s0));
}
function fullDo(G, id, arg) {   /* the human's reaction: an option id of G.pend.opts, or 'end' */
  var p = G.pend; if (!p || p.t !== 'react') return 'phase'; var c = G.cars[p.car], ev;
  if (id === 'end') { if (!p.end) return 'must'; G.pend = null; return fullSlipAsk(G, c); }
  ev = act(G, c, id, arg); if (typeof ev === 'string') return ev; G.pend = null; return ev.concat(fullReact(G, c));
}
function fullRun(G, c) { var ev = [], a, r; for (var g = 0; g < 30 && (a = aiReact(G, c)); g++) { r = act(G, c, a[0], a[1]); if (typeof r === 'string') break; ev = ev.concat(r); } return ev.concat(fullSlipAsk(G, c)); }
function slipOpts(G, c) {   /* every length the driver may choose: 2, or 2 plus any of his slipstream symbols and the sector's */
  var z = zoneAt(G, c.pos), N = T(G).N, at = c.pos, fx = evFx(G), sums = [2 - (fx.slipless || 0)], out = []; if (z.noslip || (!c.legend && c.gear < (fx.slipgear || 0))) return out;   /* an automated rival has no gear */
  if (!G.cars.some(function (o) { return o !== c && !gone(G, o) && (o.pos % N === at % N || (o.pos % N === (at + 1) % N && !o.across)); })) return out;
  c.pl2.slips.concat(z.slip ? [z.slip] : []).forEach(function (s) { sums = sums.concat(sums.map(function (y) { return y + s; })); });
  sums.sort(function (a, b) { return a - b; }).forEach(function (n) { if (at + n >= total(G)) return; var L = landing(G, c, at + n); if (L > at && !out.some(function (y) { return y.L === L; })) out.push({ n: n, L: L }); });
  return out;
}
function fullSlipAsk(G, c) {
  var o = slipOpts(G, c), q = c.pl2; if (!q.slipped) q.L0 = c.pos; if (!o.length) return fullCorners(G, c);
  if (c.human) { G.pend = { t: 'slip', car: c.i, from: q.from, L0: c.pos, L1: o[0].L, speed: q.speed, lim: q.lim, opts: o }; return []; }
  var n = aiSlipN(G, c, o); return [{ t: 'slipq', car: c.i, use: !!n }].concat(slipGo(G, c, o, n));
}
function slipGo(G, c, o, n) { var y = o.filter(function (q) { return q.n === n; })[0], ev = []; if (y) { ev.push({ t: 'slip', car: c.i, from: c.pos, to: y.L, n: n }); c.pos = y.L; c.stats.slips++; if (c.pl2.again > 0) { c.pl2.again--; c.pl2.slipped = 1; return ev.concat(fullSlipAsk(G, c)); } } return ev.concat(fullCorners(G, c)); }   /* slipstream again: once more for each symbol, if a car is there again */
function fullSlip(G, n) { var p = G.pend; if (!p || p.t !== 'slip') return 'phase'; if (n && !p.opts.some(function (y) { return y.n === n; })) return 'slip'; G.pend = null; return slipGo(G, G.cars[p.car], p.opts, n || 0); }
function fullCorners(G, c) {
  var q = c.pl2, ev = [], end = c.pos, ks = cornersIn(G, q.from, end), spun = false, press = 0, i, h, fx = evFx(G);
  for (i = 0; i < ks.length && !spun; i++) {
    var k = ks[i], need = Math.max(0, q.speed - k.limit - q.lim); if (need) need += k.over;
    if (need > c.eng) {
      var stop = k.p - 1; while (stop > q.from && occ(G, stop, c) >= 2) stop--; stop = Math.max(stop, q.from);
      for (h = 0; h < (c.gear >= 3 ? 2 : 1) && G.xs > 0; h++) { G.xs--; c.hand.push('X'); } c.stats.heat += c.eng; while (c.eng) { c.eng--; c.disc.push('H'); }
      c.pos = stop; c.gear = 1; c.stats.spins++; spun = true; ev.push({ t: 'spin', car: c.i, idx: k.idx, limit: k.limit, speed: q.speed, to: stop, from: end }); break;
    }
    c.eng -= need; c.stats.heat += need; for (h = 0; h < need; h++) c.disc.push('H');
    if (G.press.indexOf(k.idx) >= 0 && (fx.pressslow ? q.speed < k.limit : k.p > q.L0 || q.speed - k.limit >= 2)) press += fx.press2 ? 2 : 1;   /* the press: over the line by slipstream, or 2 or more above the limit of the corner itself */
    ev.push({ t: 'corner', car: c.i, idx: k.idx, limit: k.limit, speed: q.speed, cost: need, p: k.p });
  }
  if (c.pos !== q.from) { c.tie = G.tick++; park(G, c); }   /* also after a spin: c.pos is final here */
  if (press && !spun && sponsor(G, c, press)) ev.push({ t: 'sponsor', car: c.i, n: press, why: 'press' });
  ev = ev.concat(eventWatch(G, c, q.from, spun ? 0 : q.speed, spun)); if (spun && G.out) { c.out = 1; return ev.concat(fullEnd(G, c)); }
  if (fx.lapheat) { var N = T(G).N, laps = Math.max(0, Math.floor(c.pos / N)) - Math.max(0, Math.floor(q.from / N)), gone1 = 0; for (; laps > 0; laps--) { if (c.eng) c.eng--; else { var from = c.hand.indexOf('H') >= 0 ? c.hand : c.disc, at = from.indexOf('H'); if (at < 0) break; from.splice(at, 1); } c.xh--; gone1++; } if (gone1) ev.push({ t: 'lapheat', car: c.i, n: gone1 }); }
  if (inSpan(G, c.pos, 'tunnel')) return ev.concat(fullEnd(G, c));   /* no card leaves the hand for the discard in a tunnel */
  if (c.human && c.pos < total(G) && c.hand.some(function (x) { return mayThrow(G, x); })) { G.pend = { t: 'disc', car: c.i }; return ev; }
  if (!c.human) { var away = aiDiscard(G, c); if (away.length) { c.disc = c.disc.concat(c.hand.filter(function (x, j) { return away.indexOf(j) >= 0; })); c.hand = c.hand.filter(function (x, j) { return away.indexOf(j) < 0; }); ev.push({ t: 'discard', car: c.i, n: away.length }); } }
  return ev.concat(fullEnd(G, c));
}
function eventWatch(G, c, from, speed, spun) {   /* the race's special rule; automated rivals take a place but no card */
  if (!G.event) return []; var fx = EVENTS.filter(function (x) { return x.id === G.event; })[0].fx, N = T(G).N, n = 0, ev = [], p, k = 0, g = G.got;
  if (fx.lap1 && from < N && c.pos >= N && (g.lap1 || 0) < fx.lap1) { g.lap1 = (g.lap1 || 0) + 1; n = 1; }
  if (fx.fast && speed >= fx.fast) n = 1;
  if (fx.pass && !spun) { for (p = from + 1; p < c.pos; p++) k += G.cars.filter(function (o) { return o !== c && !gone(G, o) && o.pos % N === p % N; }).length; if (k >= fx.pass) n = 1; }   /* cars on the spaces between where the turn began and where it ended */
  if (fx.crossB && !spun) cornersIn(G, from, c.pos).forEach(function (q) { if (q.idx !== T(G).list[fx.crossB.corner].idx) return; var L = 'B' + Math.floor(q.p / N); if ((g[L] || 0) < fx.crossB.n) { g[L] = (g[L] || 0) + 1; n++; } });
  if (n && !c.legend && sponsor(G, c, n)) ev.push({ t: 'sponsor', car: c.i, n: n, why: 'event' }); return ev;
}
function gravel(G, c, ev) { if (c.eng > 0 && c.pos < total(G) && onGravel(G, c.pos, c.spot)) { c.eng--; c.disc.push('H'); c.stats.heat++; ev.push({ t: 'gravel', car: c.i, n: 1 }); } }   /* step 9, also after a turn without a move */
function fullEnd(G, c, backs) {   /* play area away, come-back cards on top of the deck if wanted, draw, finish */
  var ev = [];
  if (!c.legend) {
    var can = c.plan.cards.filter(function (x) { var u = upgId(x); return u && UPG[u].back; });
    if (can.length && !backs) { if (c.human && c.pos < total(G) && !c.out) { G.pend = { t: 'back', car: c.i, cards: can }; return ev; } backs = can; }
    c.plan.cards.forEach(function (x) { var u = upgId(x), k = backs ? backs.indexOf(x) : -1; if (u && UPG[u].once) G.spon.used.push(u); else if (k < 0) c.disc.push(x); });
    c.disc = c.disc.concat(c.play); c.play = []; if (!c.out) gravel(G, c, ev); if (backs && backs.length) { c.deck = c.deck.concat(backs); ev.push({ t: 'back', car: c.i, cards: backs }); }
    c.plan = null; c.pl2 = null; draw(G, c, handSize(G));
  }
  if (c.out) { c.fin = G.round; ev.push({ t: 'out', car: c.i }); }
  if (c.pos >= total(G)) { G.finN++; c.fin = G.round; ev.push({ t: 'finish', car: c.i }); }
  ev.push({ t: 'done', car: c.i }); G.ri++; return ev;
}
function fullBack(G, cards) {   /* cards = those of G.pend.cards that go back on top (may be none) */
  var p = G.pend, left; if (!p || p.t !== 'back') return 'phase'; left = p.cards.slice(); cards = cards || [];
  for (var i = 0; i < cards.length; i++) { var j = left.indexOf(cards[i]); if (j < 0) return 'card'; left.splice(j, 1); } G.pend = null; return fullEnd(G, G.cars[p.car], cards.slice());
}
function fullAnswer(G, use) {   /* answers any open question the way a computer driver would; for a slipstream, use = yes or no */
  var p = G.pend, c = G.cars[p.car]; G.pend = null;
  if (p.t === 'value') return setValue(G, c, aiValue(G, c)); if (p.t === 'react') return fullRun(G, c); if (p.t === 'back') return fullEnd(G, c, p.cards);
  return slipGo(G, c, p.opts, use ? p.opts[0].n : 0);
}
function cardsRange(G, c, cards) {   /* for the preview while planning: lowest and highest speed, and the sum of every symbol */
  var r = { lo: 0, hi: 0, plus: 0 }; SYMBOLS.forEach(function (y) { r[y[0]] = r[y[0]] || 0; });
  cards.forEach(function (x) { var u = upgId(x) && UPG[upgId(x)], a, b; if (x === 'X') { r.lo++; r.hi += 4; return; } if (!u) { r.lo += +x; r.hi += +x; return; } a = u.vals ? u.vals[0] : u.sp; b = u.sp; r.lo += a + (u.plus || 0); r.hi += b + 4 * (u.plus || 0); SYMBOLS.forEach(function (y) { r[y[0]] += +u[y[0]] || 0; }); });
  return r;
}
function legendName(k) { return k < LEGEND_NAMES.length ? LEGEND_NAMES[k] : RIVAL_NAMES[k - LEGEND_NAMES.length]; }
function legendDeck(G) { var g = G.leg, d = []; if (!g.lvl) return shuffle(G, LEGEND_CARDS.map(function (x, i) { return i; })); RIVAL_LEVELS[g.lvl].forEach(function (p) { for (var k = 0; k < 12; k++) d.push(p * 12 + k); }); return shuffle(G, d); }
function rivalOn(G, col) {   /* what the open rival card says for a colour: corner number, top speed, star. G.soft (ours): each step takes 2 off the top speed, and any of them 1 off the corner number */
  var g = G.leg, r, v; if (!g.lvl) { r = LEGEND_CARDS[g.card][col]; return { c: r[0], top: r[1] + G.legTop, star: false }; }
  v = RIVAL_ROWS[g.card % 12][col]; return { c: Math.max(0, (v < 11 ? 0 : v < 15 ? 1 : v < 19 ? 2 : 3) - (G.soft ? 1 : 0)), top: v - 2 * (G.soft || 0), star: g.lvl > 1 && RIVAL_STARS[Math.floor(g.card / 12)].indexOf(v) >= 0 };
}
function archRivals(G, ch) {   /* a race: the two automated rivals in front on the grid. A season: none in race 1, then the two with the most points */
  var a = ch ? (ch.race > 0 ? seasonTable(ch).map(function (r) { return r.i; }) : []) : G.grid; return a.filter(function (i) { return G.cars[i].legend; }).slice(0, 2);
}
function legendTurn(G, c) {   /* automated rival: one card a round for all of them. Past the rival line it takes the corner, before it it drives up to the corner */
  var ev = [], g = G.leg, a = c.pos, tk = T(G), end = total(G), p = a + 1, q, k;
  if (g.round !== G.round) { if (!g.deck.length) g.deck = legendDeck(G); g.card = g.deck.pop(); g.round = G.round; if (g.lvl > 1) { if (!g.adeck.length) { for (k = 0; k < 36; k++) g.adeck.push(k); shuffle(G, g.adeck); } g.ab = g.adeck.pop(); } ev.push({ t: 'legcard', car: c.i, card: g.card, ab: g.ab }); }
  if (g.lvl) return ev.concat(rivalTurn(G, c));
  var d = LEGEND_CARDS[g.card][c.col], top = d[1] + G.legTop, next = cornersIn(G, a, a + 2 * tk.N)[0], to, way = 'top';
  if (!next) to = a + top;
  else {
    k = tk.list.map(function (y) { return y.idx; }).indexOf(next.idx); var legs = TRACKDEFS[G.track].legs, line = next.p - (legs ? legs[k] : LEGEND_LINE);
    if (a >= line) { way = 'corner'; to = a + next.limit + d[0]; q = cornersIn(G, a, to)[1 + aggrAt(G, a)]; if (q) to = q.p - 1; }   /* never over two corner lines in one move; one more for each arrow where it starts */
    else if (a + top < next.p) to = a + top; else { way = 'line'; to = Math.max(a, next.p - 1 - d[0]); }
  }
  to = landing(G, c, to); ev.push({ t: 'play', car: c.i, cards: [{ card: 'L', v: to - a }], speed: to - a, way: way }, { t: 'move', car: c.i, from: a, to: to });
  c.pos = to; if (to !== a) { c.tie = G.tick++; park(G, c); } return ev.concat(eventWatch(G, c, a, 0), fullEnd(G, c));
}
function abilitiesOf(G, c) { var g = G.leg, a = g.lvl > 1 && g.ab != null ? abilityCard(g.ab) : null; return { star: a && rivalOn(G, c.col).star ? a[0] : '', arch: a && g.arch.indexOf(c.i) >= 0 ? a[1] : '' }; }
/* box 4: like the base rival, with abilities. The number first (throttle, speed2 and reckless change it), then the single steps (last car, a star that cannot be used) and the draft
   in the order that brings it furthest, the slipstream at the very end */
function rivalTurn(G, c) {
  var a = c.pos, tk = T(G), r = rivalOn(G, c.col), A = abilitiesOf(G, c), has = function (x) { return A.star === x || A.arch === x; }, next = cornersIn(G, a, a + 2 * tk.N)[0], way = 'top', to, q, k, line, best = null, i, ev, used = [];
  c.across = false; var top = r.top, land = function (t) { return has('nimble') ? t : landing(G, c, t); };
  if (next) { k = tk.list.map(function (y) { return y.idx; }).indexOf(next.idx); var legs = TRACKDEFS[G.track].legs; line = next.p - (legs ? legs[k] : LEGEND_LINE); }
  if (next && a >= line) {
    way = 'corner'; if (has('speed2')) used.push('speed2'); if (has('reckless')) used.push('reckless');
    to = a + next.limit + r.c + (has('speed2') ? 2 : 0); q = cornersIn(G, a, to)[1 + aggrAt(G, a) + (has('reckless') ? 1 : 0)]; if (q) to = q.p - 1;
  } else {
    if (has('throttle')) { used.push('throttle'); top = 20; }
    if (!next || a + top < next.p) to = a + top; else { way = 'line'; to = Math.max(a, next.p - 1 - (has('throttle') ? 0 : r.c)); }
  }
  to = land(to); var help = G.adr.indexOf(c.i) >= 0 ? 1 : 0, lost = A.star === 'throttle' && way === 'corner' ? 1 : 0, spot = c.spot, side = c.side || 0; c.side = 0;   /* off the shoulder, if it stood there */
  for (i = 0; i <= help + lost; i++) {   /* i = single steps before the draft */
    c.pos = to; ev = []; var left = help + lost, one = function (why) { var p = land(c.pos + 1); if (p > c.pos) { ev.push({ t: 'step', car: c.i, why: why, from: c.pos, to: p }); c.pos = p; } }, steps = (help ? ['last'] : []).concat(lost ? ['star'] : []), j = 0;
    for (; j < i; j++) one(steps[j]);
    if (has('draft')) { var D = 1; while (D < 5 && !occ(G, c.pos + D, c)) D++; if (D > 1 && D < 5) { ev.push({ t: 'draft', car: c.i, n: D - 1, from: c.pos, to: c.pos + D - 1 }); c.pos += D - 1; } else if (A.star === 'draft') one('star'); }
    for (; j < left; j++) one(steps[j]);
    if (has('slip')) { c.pl2 = { slips: [] }; var o = slipOpts(G, c); c.pl2 = null; if (o.length) { o = o[o.length - 1]; ev.push({ t: 'slip', car: c.i, from: c.pos, to: o.L, n: o.n }); c.pos = o.L; } else if (A.star === 'slip') one('star'); }
    if (!best || c.pos > best.pos) best = { pos: c.pos, ev: ev };
    if (!has('draft')) break;
  }
  c.pos = best.pos; if (best.ev.some(function (e) { return e.t === 'slip'; })) c.stats.slips++;
  ev = [{ t: 'play', car: c.i, cards: [{ card: 'L', v: to - a }], speed: to - a, way: way }]; used.forEach(function (x) { ev.push({ t: 'abil', car: c.i, id: x }); });
  ev.push({ t: 'move', car: c.i, from: a, to: to }); ev = ev.concat(best.ev);
  if (c.pos !== a) {
    c.tie = G.tick++; var N = tk.N, here = G.cars.filter(function (y) { return y !== c && !gone(G, y) && y.pos % N === c.pos % N; }), full = occ(G, c.pos, c);
    if (has('nimble') && full) {   /* a free spot: the inside one, the other car moves over. None: beside the road */
      c.spot = 0; ev.push({ t: 'abil', car: c.i, id: 'nimble' }); if (full > 1) c.side = 1 + here.reduce(function (m, y) { return Math.max(m, y.side || 0); }, 0); else here.forEach(function (y) { if (!y.side) y.spot = 1; });
    } else park(G, c);
  } else { c.spot = spot; c.side = side; }
  if (has('impede') && !c.side) { c.across = true; ev.push({ t: 'abil', car: c.i, id: 'impede' }); }
  return ev.concat(eventWatch(G, c, a, 0), fullEnd(G, c));
}
function fullCheck(G, c, bad) {
  var all = c.deck.concat(c.disc, c.hand, c.play, c.plan ? c.plan.cards : []), n = function (f) { return all.filter(f).length; };
  if (G.drafting) return; if (c.eng < 0) bad.push('engine negative'); if (c.gear < 1 || c.gear > GEARS) bad.push('gear');
  if (c.eng + n(function (x) { return x === 'H'; }) !== ENGINE0 + c.xh) bad.push('heat not conserved car ' + c.i); if (n(isSpeed) !== 12) bad.push('speed cards car ' + c.i);
  if (n(function (x) { var u = upgId(x); return u && !UPG[u].once; }) !== c.sup.length + c.upg.filter(function (u) { return !UPG[u].hot; }).length) bad.push('garage cards car ' + c.i);
  if (c.i === 0) { var xs = G.xs; G.cars.forEach(function (o) { xs += o.deck.concat(o.disc, o.hand, o.plan ? o.plan.cards : []).filter(function (x) { return x === 'X'; }).length; }); if (xs !== stressBox(G)) bad.push('stress cards ' + xs); }
  if (G.spon && c.i === 0) { var s = G.spon.deck.length + G.spon.used.length; G.cars.forEach(function (o) { s += o.deck.concat(o.disc, o.hand, o.plan ? o.plan.cards : []).filter(function (x) { var u = upgId(x); return u && UPG[u].once; }).length; }); if (s !== SPONSOR.filter(function (q) { return inBox(G, q[4]); }).length * SPONSOR_COPIES) bad.push('sponsor cards ' + s); }
}

/* ---- the season: 3, 3 or 4 races, or 'own' = the four circuits in any order, each with one of its events ---- */
function seasonNew(o) {   /* o: season 1 | 2 | 3 | 'own', n drivers, humans, legends, set 'regular' | 'advanced' | 'all', seed */
  var S = { rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0 }, exp = typeof EXP_STRESS === 'undefined' ? [] : boxes((o.exp || []).concat(o.season > 3 ? o.season - 3 : [])), se = seats(o.n, o.legends, exp), nl = se.nl, n = se.n, hum = o.humans == null ? 1 : o.humans, ids, pool = DRIVERS.concat(carBoxes(exp).map(function (b) { return EXP_DRIVERS[b - 1]; })), di = shuffle(S, pool.slice(hum)), rows = [], cols = carCols(n, nl, exp);
  if (o.season === 'own') ids = shuffle(S, ['canyon', 'moor', 'riviera', 'lagoon'].concat(Object.keys(TRACKDEFS).filter(function (t) { return exp.indexOf(TRACKDEFS[t].exp) >= 0; }))).slice(0, 4).map(function (t) { return shuffle(S, EVENTS.filter(function (e) { return e.track === t && (!e.exp || exp.indexOf(e.exp) >= 0); }))[0].id; });
  else ids = EVENTS.filter(function (e) { return e.season === (o.season || 1); }).map(function (e) { return e.id; });
  for (var i = 0; i < n + nl; i++) { var d = i < hum ? pool[i] : di[i - hum]; rows.push({ i: i, col: cols[i], name: i < n ? d.name : legendName(i - n), drv: i < n ? d.id : 'legend' + (i - n), human: i < hum, legend: i >= n, pts: 0, wins: 0, last: 99, res: [], upg: [], spon: [], before: 0 }); }
  return { full: 1, season: o.season || 1, set: o.set || 'regular', events: ids, race: 0, n: n, humans: hum, legends: nl, rows: rows, pool: garageCards(o.set || 'regular', exp), rs: S.rs, exp: exp, rlvl: o.rlvl, arch: !!o.arch, soft: o.soft };
}
function seasonRace(ch, o) { o = o || {}; return newGame({ event: ch.events[ch.race], season: ch, garage: ch.set, weather: true, road: true, legends: ch.legends, legTop: o.legTop, rlvl: ch.rlvl, arch: ch.arch, soft: ch.soft, exp: ch.exp, n: ch.n, humans: ch.humans, diff: o.diff, seed: o.seed != null ? o.seed : (ch.rs + ch.race * 7919) >>> 0 }); }
function seasonAward(ch, G) {   /* points, then what the drivers keep: garage cards and unused sponsor cards */
  var fx = EVENTS.filter(function (e) { return e.id === G.event; })[0].fx;
  G.rank.forEach(function (ci, k) { var r = ch.rows[ci], c = G.cars[ci]; r.pts += c.out ? 0 : (CHAMP_PTS[k] || 0) + (k === 0 ? fx.win || 0 : 0) + (k < 3 ? fx.podium || 0 : 0); if (!k && !c.out) r.wins++; r.last = k + 1; r.res.push(c.out ? 'out' : k + 1); r.upg = c.upg.slice(); r.spon = c.deck.concat(c.disc, c.hand).map(upgId).filter(function (u) { return u && UPG[u].once; }); });
  ch.pool = G.garage.pile.slice(); ch.race++; return seasonTable(ch);
}
function seasonTable(ch) { return ch.rows.slice().sort(function (a, b) { return (b.pts - a.pts) || (a.last - b.last) || (a.i - b.i); }); }   /* level on points: the better place in the last race */
function seasonOver(ch) { return ch.race >= ch.events.length; }
function seasonNext(ch, season, keep) {   /* the next season with the same drivers: everybody keeps ONE garage card (keep[i] for a human; computers keep their best). before = points of earlier seasons */
  var nx = seasonNew({ season: season, n: ch.n, humans: ch.humans, legends: ch.legends, set: ch.set, seed: ch.rs, exp: ch.exp, rlvl: ch.rlvl, arch: ch.arch, soft: ch.soft });
  nx.rows.forEach(function (r, i) {
    var a = ch.rows[i], w = { upg: [] }; r.name = a.name; r.drv = a.drv; r.before = a.before + a.pts; if (a.legend || !a.upg.length) return;
    var id = keep && a.upg.indexOf(keep[i]) >= 0 ? keep[i] : a.upg.slice().sort(function (x, y) { return garageWorth(null, w, y) - garageWorth(null, w, x); })[0]; r.upg = [id]; nx.pool.splice(nx.pool.indexOf(id), 1);
  }); return nx;
}
