/* Redline Rally engine: all state in one JSON-safe G. Cards are strings: '1'..'4' speed, 'H' heat, 'X' stress.
   Round = every car plans (gear + cards + boost), then cars resolve from the leader back. See rules-notes.md. */
function rnd(G) { G.rs = (G.rs + 0x6D2B79F5) >>> 0; var t = G.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function isSpeed(c) { return c >= '1' && c <= '4'; }

function newGame(o) {
  o = o || {}; if (isFull(o)) return fullGame(o); var trk = TK[o.track || 'sunline'], n = Math.max(2, Math.min(6, o.n || 5));
  var G = { v: 1, track: trk.id, laps: o.laps || 2, rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0, cars: [], round: 1, phase: 'plan', pend: null, order: [], ri: 0, adr: [], tick: 0, over: false, rank: [], finN: 0, diff: o.diff || 'normal', hot: o.humans > 1, upg: !!o.upg, drafting: false, pool: null, cl: o.climit || 0, cmp: o.cmp || null, wx: WEATHER[o.wx] ? o.wx : 'dry', sup: !!o.sup };
  var humans = Math.max(0, Math.min(n, o.humans == null ? 1 : o.humans));
  var di = []; for (var d = 0; d < DRIVERS.length; d++) di.push(d); shuffle(G, di);
  var tot = n;
  for (var i = 0; i < n; i++) {
    var deck = []; for (var v = 1; v <= 4; v++) for (var k = 0; k < 3; k++) deck.push(String(v)); deck.push('X', 'X', 'X');
    var dr = DRIVERS[i < humans ? i : di[i % 6]];
    if (G.sup) { START_UPG.forEach(function (id) { deck.push('u:' + id); }); for (var sh = 0; sh < START_HEAT; sh++) deck.push('H'); }
    var c = { i: i, col: i, upg: [], sup: G.sup ? START_UPG.slice() : [], xh: G.sup ? START_HEAT : 0, name: dr.name, drv: dr.id, human: i < humans, deck: shuffle(G, deck), hand: [], disc: [], played: [], eng: ENGINE0, gear: 1, pos: 0, plan: null, tie: 0, stats: { heat: 0, spins: 0, slips: 0, boosts: 0 } };
    G.cars.push(c);
  }
  /* grid: two cars per row, pole at the front. Humans start mid-pack-ish: seat order is the grid order shuffled. */
  var grid = []; for (i = 0; i < tot; i++) grid.push(i); shuffle(G, grid);
  grid.forEach(function (ci, k) { G.cars[ci].pos = Math.ceil(tot / 2) - 1 - Math.floor(k / 2); G.cars[ci].tie = k; });
  G.tick = tot;
  if (o.lowheat) G.cars.forEach(function (c) { if (c.human) { c.eng = ENGINE0 - 2; c.disc.push('H', 'H'); } });   /* campaign twist: you start with 4 heat, 2 heat cards already in the discard */
  if (WEATHER[G.wx].eng) G.cars.forEach(function (c) { for (var w = 0; w < -WEATHER[G.wx].eng && c.eng > 0; w++) { c.eng--; c.disc.push('H'); } });   /* heatwave */
  if (G.upg) {   /* upgrade draft: humans pick first (the UI calls draftPick / draftDone), then the computer drivers, then the decks are shuffled and dealt */
    G.pool = {}; UPG_IDS.forEach(function (id) { G.pool[id] = UPG_COPIES; });
    if (humans > 0) { G.drafting = true; return G; }
    draftDone(G); return G;
  }
  G.cars.forEach(function (c) { draw(G, c, HAND); });
  return G;
}
function draftPick(G, ci, id) {
  var c = G.cars[ci]; if (!G.drafting || !G.pool || !(G.pool[id] > 0) || c.upg.length >= DRAFT_PICKS) return 'pick';
  G.pool[id]--; c.upg.push(id); return '';
}
function aiDraft(G, c) {
  var W = { rocket: 3, tuned: 2.6, grip: 2.2, coolant: 2, brakes: 1.7, pit: 1 }, noise = G.diff === 'easy' ? 3 : G.diff === 'hard' ? 0.2 : 1.2;
  while (c.upg.length < DRAFT_PICKS) {
    var best = null; UPG_IDS.forEach(function (id) { if (G.pool[id] < 1) return; var s = W[id] - (c.upg.indexOf(id) >= 0 ? 1.5 : 0) + rnd(G) * noise; if (!best || s > best.s) best = { s: s, id: id }; });
    if (!best) return; G.pool[best.id]--; c.upg.push(best.id);
  }
}
function draftDone(G) {   /* computer picks, then every deck gets its upgrades, is shuffled and a hand is dealt */
  G.drafting = false;
  G.cars.forEach(function (c) { if (!c.human) aiDraft(G, c); });
  G.cars.forEach(function (c) { c.deck = shuffle(G, c.deck.concat(c.upg.map(function (id) { return 'u:' + id; }))); c.hand = []; draw(G, c, HAND); });
}
function T(G) { return TK[G.track]; }
function climit(G, l) { var w = G.wx ? WEATHER[G.wx].cl : 0; return Math.max(1, l + (G.cl || 0) + (l > 2 ? w : 0)); }   /* campaign twist + weather (rain never takes a corner below 2) */   /* campaign twist: corner limits shifted for the whole chapter */
function slipN(G) { return WEATHER[G.wx || 'dry'].slip; }
function total(G) { return G.laps * T(G).N; }

/* ---- deck handling ---- */
function draw(G, c, upto) {
  while (c.hand.length < upto) {
    if (!c.deck.length) { if (!c.disc.length) return; c.deck = shuffle(G, c.disc); c.disc = []; }
    c.hand.push(c.deck.pop());
  }
}
function flipSpeed(G, c, flips) {   /* reveal until a speed card shows; others go to the discard. Returns its value (0 if the deck is empty) */
  for (var guard = 0; guard < 60; guard++) {
    if (!c.deck.length) { if (!c.disc.length) return 0; c.deck = shuffle(G, c.disc); c.disc = []; }
    var x = c.deck.pop(); flips.push(x); c.disc.push(x);
    if (isSpeed(x)) return +x;
  }
  return 0;
}
function avgSpeed(c) { var s = 0, n = 0; c.deck.concat(c.disc).forEach(function (x) { if (isSpeed(x)) { s += +x; n++; } }); return n ? s / n : 2.5; }

/* ---- helpers ---- */
function gone(G, c) { return !!c.fin && c.fin < G.round; }   /* finishers are lifted off the track at the end of the round they cross */
function occ(G, p, except) { var N = T(G).N, k = 0; G.cars.forEach(function (c) { if (c !== except && !gone(G, c) && c.pos % N === p % N) k++; }); return k; }
function landing(G, c, target) { var t = target; while (t > c.pos && occ(G, t, c) >= 2) t--; return t; }
function cornersIn(G, a, b) {   /* corner lines crossed moving from space a to space b */
  var tk = T(G), out = []; for (var p = a + 1; p <= b && p <= total(G); p++) { var lim = tk.corners[p % tk.N]; if (lim) { var r = roadAt(G, p % tk.N); out.push({ p: p, idx: p % tk.N, limit: climit(G, lim) + (r.lim || 0), over: r.over || 0 }); } } return out;
}
function cornerCost(G, a, b, speed, lim) { var s = 0; cornersIn(G, a, b).forEach(function (k) { var n = speed - k.limit - (lim || 0); if (n > 0) s += n + k.over; }); return s; }
function rankList(G) {   /* car ids, best first: finishers in finishing order (same round: furthest past the line), then the rest by distance */
  return G.cars.map(function (c) { return c.i; }).sort(function (a, b) { var A = G.cars[a], B = G.cars[b];
    if (!!A.fin !== !!B.fin) return A.fin ? -1 : 1;
    if (A.fin) return (A.fin - B.fin) || (B.pos - A.pos) || (A.tie - B.tie);
    return (B.pos - A.pos) || (A.tie - B.tie); });
}
function racing(G) { return rankList(G).filter(function (i) { return !G.cars[i].fin; }); }
function adrenalineFor(G) { if (G.noAdr || G.cars.length < 2) return [];   /* alone on the track nobody is last; noAdr = a first-game part that has not told this rule yet */
    /* last car to move each round gets it; the last two when 5+ cars started (rulebook: counted from starting cars) */
  var r = racing(G); return r.slice(Math.max(0, r.length - (G.cars.length >= 5 ? 2 : 1))).filter(function (i) { return !G.cars[i].legend; });   /* automated rivals count, but get nothing */
}
function gearOpts(c) { var o = []; for (var g = 1; g <= GEARS; g++) { var d = Math.abs(g - c.gear); if (d <= 2 && (d < 2 || c.eng >= 1)) o.push({ g: g, cost: d === 2 ? 1 : 0 }); } return o; }
function needCards(c, g) { var k = 0; c.hand.forEach(function (x) { if (x !== 'H') k++; }); return Math.min(g, k); }
function planCost(c, plan) { return (Math.abs(plan.gear - c.gear) === 2 ? 1 : 0) + (plan.boost ? 1 : 0); }
function planError(c, plan) {
  var go = gearOpts(c).filter(function (o) { return o.g === plan.gear; })[0]; if (!go) return 'gear';
  if (plan.idx.length !== needCards(c, plan.gear)) return 'count';
  var seen = {}; for (var i = 0; i < plan.idx.length; i++) { var j = plan.idx[i]; if (j < 0 || j >= c.hand.length || seen[j] || c.hand[j] === 'H') return 'card'; seen[j] = 1; }
  if (planCost(c, plan) > c.eng) return 'heat';
  return '';
}
function submitPlan(G, ci, plan) {
  var c = G.cars[ci]; if (G.phase !== 'plan' || c.plan) return 'phase'; var e = planError(c, plan); if (e) return e;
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

/* returns events; may set G.pend = {t:'slip', car, from, L0, L1} (human choice): then call slipChoice() */
function resolveNext(G) {
  if (G.pend || G.phase !== 'resolve') return [];
  var ev = [];
  if (G.ri >= G.order.length) { endRound(G, ev); return ev; }
  var c = G.cars[G.order[G.ri]];
  if (c.legend) return legendTurn(G, c);
  if (!c.plan) c.plan = aiPlan(G, c);   /* safety net only: startResolve has already committed every computer plan */
  var pl = c.plan, from = c.pos, cost;
  if (pl.cards.length < pl.gear) {   /* not enough playable cards: play them all, fill with heat from the hand, do not move, back to gear 1 */
    var fill = 0; for (var q = c.hand.length - 1; q >= 0 && pl.cards.length + fill < pl.gear; q--) if (c.hand[q] === 'H') { c.hand.splice(q, 1); c.disc.push('H'); fill++; }
    c.disc = c.disc.concat(pl.cards); c.gear = 1; c.plan = null; c.stats.stalls = (c.stats.stalls || 0) + 1; c.pl2 = null; c.played = []; draw(G, c, handSize(G));
    ev.push({ t: 'stall', car: c.i, cards: pl.cards.length, heat: fill }, { t: 'done', car: c.i }); G.ri++; return ev;
  }
  /* 1 shift */
  if (pl.gear !== c.gear) { cost = Math.abs(pl.gear - c.gear) === 2 ? 1 : 0; c.eng -= cost; for (var i = 0; i < cost; i++) c.disc.push('H'); c.stats.heat += cost; ev.push({ t: 'shift', car: c.i, from: c.gear, to: pl.gear, cost: cost }); c.gear = pl.gear; }
  if (G.full) return ev.concat(fullReveal(G, c));
  /* 3 play the cards */
  var speed = 0, shown = [], lim = 0, coolX = 0, addX = 0;
  pl.cards.forEach(function (x) { var u = upgId(x); if (u) { var ud = UPG[u]; speed += ud.sp; lim += ud.lim; coolX += ud.cool; addX += ud.stress; shown.push({ card: x, v: ud.sp, upg: u }); } else if (x === 'X') { var fl = []; var v = flipSpeed(G, c, fl); speed += v; shown.push({ card: 'X', flips: fl, v: v }); } else { speed += +x; shown.push({ card: x, v: +x }); } });
  ev.push({ t: 'play', car: c.i, cards: shown, speed: speed });
  if (coolX) { var m2 = 0; for (var j2 = c.hand.length - 1; j2 >= 0 && m2 < coolX; j2--) if (c.hand[j2] === 'H') { c.hand.splice(j2, 1); c.eng++; m2++; } if (m2) ev.push({ t: 'cool', car: c.i, n: m2 }); }
  /* 4 react: cooldown (heat cards in hand go back to the engine), then boost */
  var cool = COOL[c.gear] + (G.adr.indexOf(c.i) >= 0 ? 1 : 0), moved = 0;
  for (var j = c.hand.length - 1; j >= 0 && moved < cool; j--) if (c.hand[j] === 'H') { c.hand.splice(j, 1); c.eng++; moved++; }
  if (moved) ev.push({ t: 'cool', car: c.i, n: moved });
  c.pl2 = { speed: speed, from: from, lim: lim, addX: addX };
  /* boost is decided in the react step, after the cards are revealed: a human is asked now (G.pend boost -> boostChoice) */
  if (c.human && c.eng >= 1) { G.pend = { t: 'boost', car: c.i, speed: speed }; return ev; }
  return ev.concat(afterReact(G, c, aiBoost(G, c)));   /* computer boost: decided now, in its own react step, from its revealed speed */
}
function boostChoice(G, use) { var p = G.pend; if (!p || p.t !== 'boost') return []; G.pend = null; return afterReact(G, G.cars[p.car], !!use); }
function afterReact(G, c, boost) {   /* react step: boost, played cards to the discard, then the adrenaline question (a human) or the automatic rule (a computer car) */
  var ev = [], pl = c.plan, q = c.pl2, speed = q.speed, from = q.from, lim = q.lim, addX = q.addX;
  if (boost && c.eng >= 1) { c.eng--; c.disc.push('H'); c.stats.heat++; c.stats.boosts++; var fb = []; var bv = flipSpeed(G, c, fb); speed += bv; ev.push({ t: 'boost', car: c.i, flips: fb, add: bv, speed: speed }); }
  c.disc = c.disc.concat(pl.cards);   /* played cards reach the discard only now: a boost flip must not reshuffle them into the deck */
  for (var sx = 0; sx < addX; sx++) c.disc.push('X');
  c.pl2 = { speed: speed, from: from, lim: lim };   /* JSON-safe state for the adrenaline answer (adrChoice) */
  if (G.adr.indexOf(c.i) < 0) return ev.concat(afterAdr(G, c, speed));
  if (c.human) { G.pend = { t: 'adr', car: c.i, speed: speed }; return ev; }   /* the +1 speed is optional for a human: adrChoice(G, use) */
  var use = adrAuto(G, c, speed); ev.push({ t: 'adr', car: c.i, used: use ? 1 : 0 });
  return ev.concat(afterAdr(G, c, speed + (use ? 1 : 0)));
}
function adrAuto(G, c, speed) {   /* the automatic adrenaline rule: take the +1 unless it costs more corner heat (it counts at corners) */
  var q = c.pl2, cNo = cornerCost(G, q.from, landing(G, c, q.from + speed), speed, q.lim), cYes = cornerCost(G, q.from, landing(G, c, q.from + speed + 1), speed + 1, q.lim);
  return cYes <= cNo;
}
function adrChoice(G, use) {   /* answers a pending adrenaline question: +1 speed when use, then landing, move, slipstream offer */
  var p = G.pend; if (!p || p.t !== 'adr') return [];
  G.pend = null; var c = G.cars[p.car], took = !!use;
  return [{ t: 'adr', car: c.i, used: took ? 1 : 0 }].concat(afterAdr(G, c, c.pl2.speed + (took ? 1 : 0)));
}
function afterAdr(G, c, speed) {   /* landing, move, slipstream offer. speed is final (adrenaline already decided) */
  var ev = [], q = c.pl2, from = q.from, lim = q.lim;
  var L0 = landing(G, c, from + speed);
  c.pl2 = { speed: speed, from: from, L0: L0, lim: lim };
  /* 5 slipstream offer */
  var L1 = L0 + slipN(G) >= total(G) ? L0 : landing(G, c, L0 + slipN(G)), N = T(G).N;   /* slipstream may not carry a car across the finish line */
  var near = L1 > L0 && G.cars.some(function (o) { return o !== c && !gone(G, o) && (o.pos % N === L0 % N || o.pos % N === (L0 + 1) % N); });
  ev.push({ t: 'move', car: c.i, from: from, to: L0 });
  if (near) {
    if (c.human) { G.pend = { t: 'slip', car: c.i, from: from, L0: L0, L1: L1, speed: speed, lim: lim }; return ev; }
    var use = aiSlip(G, c, from, L0, L1, speed, lim); ev.push({ t: 'slipq', car: c.i, use: use }); return ev.concat(finishMove(G, c, use, ev));
  }
  return ev.concat(finishMove(G, c, false, ev));
}
function slipChoice(G, use) {   /* answers a slipstream question; any other pending question gets its default (no boost, keep every card) */
  var p = G.pend; if (!p) return []; if (G.full && p.t !== 'disc') return fullAnswer(G, use);
  if (p.t === 'boost') return boostChoice(G, false);
  if (p.t === 'adr') return adrChoice(G, adrAuto(G, G.cars[p.car], p.speed));   /* generic answer: the automatic adrenaline rule */
  if (p.t === 'disc') return discardChoice(G, p.car, []); G.pend = null; var c = G.cars[p.car]; return finishMove(G, c, !!use, []);
}
function finishMove(G, c, slip, evSoFar) {
  var ev = [], q = c.pl2, from = q.from, speed = q.speed, L = q.L0;
  if (slip) { L = landing(G, c, q.L0 + slipN(G)); ev.push({ t: 'slip', car: c.i, from: q.L0, to: L }); c.stats.slips++; }
  /* corners crossed on the way, in order */
  var ks = cornersIn(G, from, L), spun = false;
  for (var i = 0; i < ks.length && !spun; i++) {
    var k = ks[i], need = Math.max(0, speed - k.limit - (q.lim || 0));
    if (need > c.eng) {   /* spin out: stop behind this corner line, gear 1, stress card */
      var stop = k.p - 1; while (stop > from && occ(G, stop, c) >= 2) stop--; if (stop < from) stop = from;
      var nst = c.gear >= 3 ? 2 : 1; for (var sk = 0; sk < nst; sk++) c.hand.push('X');
      if (c.eng) { for (var hh = 0; hh < c.eng; hh++) c.disc.push('H'); c.stats.heat += c.eng; c.eng = 0; }   /* spin out pays ALL engine heat */
      c.pos = stop; c.gear = 1; c.stats.spins++; spun = true; c.tie = G.tick++;
      ev.push({ t: 'spin', car: c.i, idx: k.idx, limit: k.limit, speed: speed, to: stop, from: L }); break;
    }
    if (need) { c.eng -= need; for (var h = 0; h < need; h++) c.disc.push('H'); c.stats.heat += need; }
    ev.push({ t: 'corner', car: c.i, idx: k.idx, limit: k.limit, speed: speed, cost: need, p: k.p });
  }
  if (!spun) { c.pos = L; if (L !== from) c.tie = G.tick++; }
  c.plan = null; c.pl2 = null; c.played = [];
  /* discard step (rulebook step 8): a human may throw away speed cards right after moving, before drawing back to 7 */
  if (c.human && c.pos < total(G) && c.hand.some(function (x) { return x !== 'H' && x !== 'X'; })) { G.pend = { t: 'disc', car: c.i }; return ev; }
  return ev.concat(endTurn(G, c));
}
function discardChoice(G, ci, idxs) {   /* the discard step: chosen non-heat, non-stress cards go to the discard pile, then draw back to 7 */
  var p = G.pend; if (!p || p.t !== 'disc' || p.car !== ci) return 'phase';
  var c = G.cars[ci], seen = {}; idxs = idxs || [];
  for (var i = 0; i < idxs.length; i++) { var j = idxs[i], x = c.hand[j]; if (x === undefined || seen[j] || x === 'H' || x === 'X') return 'card'; seen[j] = 1; }
  G.pend = null; var thrown = c.hand.filter(function (x, j) { return seen[j]; });
  c.disc = c.disc.concat(thrown); c.hand = c.hand.filter(function (x, j) { return !seen[j]; });
  return [{ t: 'discard', car: ci, n: thrown.length }].concat(endTurn(G, c));
}
function endTurn(G, c) {
  if (G.full) return fullEnd(G, c);
  var ev = [];
  draw(G, c, HAND);
  if (c.pos >= total(G)) { G.finN++; c.fin = G.round;   /* finishing round: cars finishing in the same round rank by distance past the line (rankList) */ ev.push({ t: 'finish', car: c.i }); }
  ev.push({ t: 'done', car: c.i }); G.ri++;
  return ev;
}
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
    if (c.legend) return; if (G.full) { fullCheck(G, c, bad); return; }
    var heatCards = c.deck.concat(c.disc, c.hand).filter(function (x) { return x === 'H'; }).length;
    if (c.eng + heatCards !== ENGINE0 + (c.xh || 0)) bad.push('heat not conserved car ' + c.i + ' eng ' + c.eng + ' cards ' + heatCards);
    if (c.eng < 0) bad.push('engine negative'); if (c.gear < 1 || c.gear > GEARS) bad.push('gear');
    var spd = c.deck.concat(c.disc, c.hand, c.plan ? c.plan.cards : []).filter(isSpeed).length; if (spd !== 12) bad.push('speed cards ' + spd + ' car ' + c.i);
    if (c.hand.length > HAND + 3) bad.push('hand too big');
    if (!G.drafting) { var ups = c.deck.concat(c.disc, c.hand, c.plan ? c.plan.cards : []).filter(function (x) { return upgId(x); }).length; if (ups !== c.upg.length + (c.sup ? c.sup.length : 0)) bad.push('upgrade cards ' + ups + ' car ' + c.i); }
  });
  var per = {}; G.cars.forEach(function (c) { if (gone(G, c)) return; var k = c.pos % N; per[k] = (per[k] || 0) + 1; if (per[k] > 2) bad.push('3 cars on space ' + k); });
  return bad;
}
function validMoves(G, ci) {   /* every legal (gear, boost) with the playable cards; the UI picks cards */
  var c = G.cars[ci], out = []; gearOpts(c).forEach(function (o) { [false, true].forEach(function (b) { var pl = { gear: o.g, boost: b, idx: [] }; if (planCost(c, pl) <= c.eng) out.push({ gear: o.g, boost: b, n: needCards(c, o.g) }); }); }); return out;
}
function sideToAct(G) { if (G.phase === 'plan') return needPlans(G)[0]; if (G.pend) return G.pend.car; var c = curCar(G); return c ? c.i : -1; }

/* ---- championship (HOUSE VALUES: CHAMP_PTS per place; ties on points: more wins, then the better place in the last race) ---- */
function champNew(names) { return { race: 0, tracks: CHAMP_TRACKS.slice(), rows: names.map(function (n, i) { return { i: i, name: n, pts: 0, wins: 0, last: 99, res: [] }; }) }; }
function champAward(ch, rank) {   /* rank = car ids best first (G.rank); car id = row index */
  rank.forEach(function (ci, k) { var r = ch.rows[ci]; if (!r) return; r.pts += CHAMP_PTS[k] || 0; if (k === 0) r.wins++; r.last = k + 1; r.res.push(k + 1); });
  ch.race++; return champTable(ch);
}
function champTable(ch) { return ch.rows.slice().sort(function (a, b) { return (b.pts - a.pts) || (b.wins - a.wins) || (a.last - b.last) || (a.i - b.i); }); }
function champOver(ch) { return ch.race >= ch.tracks.length; }

/* ===== THE FULL RULES: garage, weather, road signs, automated rivals, season (published rules, see rules-notes.md) =====
   newGame hands over to fullGame when one of these options is set; the basic race above never comes here.
   A turn: reveal (choose speeds of brake cards) -> move -> react in ANY order (fullDo) -> slipstream (how far) -> corners -> discard -> come-back cards -> draw.
   Questions (G.pend.t): 'value' 'react' 'slip' 'disc' 'back'. Answers: fullValue, fullDo, fullSlip, discardChoice, fullBack; slipChoice(G) answers any of them like a computer. */
function isFull(o) { return !!(o.garage || o.weather || o.road || o.legends || o.event); }
function handSize(G) { return G.hand || HAND; }
function heats(c) { return c.hand.filter(function (x) { return x === 'H'; }).length; }
function roadAt(G, idx) { var id = G.roads && G.roads[idx]; return id && !ROADS[id].sector ? ROADS[id] : {}; }
function zoneAt(G, p) {   /* what the sector of space p does: a sign counts from its corner to the next one */
  if (!G.roads) return {}; var tk = T(G), i = ((p % tk.N) + tk.N) % tk.N, k = tk.list[tk.list.length - 1].idx; tk.list.forEach(function (q) { if (q.idx <= i) k = q.idx; });
  var r = ROADS[G.roads[k]] || {}; return !r.sector ? {} : r.sky ? (G.weather ? WEATHERS[G.weather].zone : {}) : r;
}
function fullGame(o) {
  var e = o.event ? EVENTS.filter(function (x) { return x.id === o.event; })[0] : null, fx = e ? e.fx : {}, ch = o.season || null, id = e ? e.track : o.track || 'canyon', def = TRACKDEFS[id];
  var nl = Math.max(0, Math.min(5, o.legends | 0)), n = Math.max(nl ? 1 : 2, Math.min(6 - nl, o.n || 5)), tot = n + nl, humans = Math.max(0, Math.min(n, o.humans == null ? 1 : o.humans)), i, k;
  var G = { v: 1, full: true, track: id, laps: Math.max(1, (o.laps || def.laps || 2) + (fx.laps || 0)), rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0, cars: [], round: 1, phase: 'plan', pend: null, order: [], ri: 0, adr: [], tick: tot, over: false, rank: [], finN: 0,
    diff: o.diff || 'normal', hot: humans > 1, upg: false, drafting: false, pool: null, cl: 0, cmp: null, wx: 'dry', sup: false, hand: HAND + (fx.hand || 0), event: e ? e.id : null, press: e ? e.press.map(function (q) { return TK[id].list[q].idx; }) : [], legTop: o.legTop | 0, got: {} };
  var di = []; for (i = 0; i < DRIVERS.length; i++) di.push(i); shuffle(G, di);
  for (i = 0; i < tot; i++) {
    var row = ch ? ch.rows[i] : null, L = i >= n, dr = row ? DRIVERS.filter(function (d) { return d.id === row.drv; })[0] : DRIVERS[i < humans ? i : di[i % 6]];
    G.cars.push({ i: i, col: i, upg: row ? row.upg.slice() : [], sup: [], xh: 0, name: L ? LEGEND_NAMES[i - n] : dr.name, drv: L ? 'legend' + (i - n) : dr.id, human: i < humans, legend: L, deck: [], hand: [], disc: [], played: [], play: [], eng: ENGINE0, gear: 1, pos: 0, plan: null, tie: 0, stats: { heat: 0, spins: 0, slips: 0, boosts: 0, spon: 0 } });
  }
  /* grid: pole first. A season lines up by points, everything else by lot */
  var grid = ch && ch.race > 0 ? seasonTable(ch).map(function (r) { return r.i; }) : shuffle(G, G.cars.map(function (c) { return c.i; })), front = def.behind ? -1 : Math.ceil(tot / 2) - 1;
  grid.forEach(function (ci, q) { G.cars[ci].pos = front - Math.floor(q / 2); G.cars[ci].tie = q; }); G.grid = grid;
  /* weather and road signs come before the garage, so that a driver can build for them */
  if (o.weather) G.weather = WEATHERS[o.weather] ? o.weather : shuffle(G, Object.keys(WEATHERS))[0];
  if (o.road) { var bag = []; Object.keys(ROADS).forEach(function (r) { for (k = 0; k < ROAD_COPIES; k++) bag.push(r); }); shuffle(G, bag); G.roads = {}; T(G).list.forEach(function (q) { G.roads[q.idx] = bag.pop(); }); }
  if (nl) G.leg = { deck: shuffle(G, LEGEND_CARDS.map(function (x, q) { return q; })), card: null, round: 0 };
  if (e) { var sp = []; SPONSOR.forEach(function (q) { for (k = 0; k < SPONSOR_COPIES; k++) sp.push(q[0]); }); if (ch) ch.rows.forEach(function (r) { r.spon.forEach(function (s) { sp.splice(sp.indexOf(s), 1); }); G.cars[r.i].spon0 = r.spon.slice(); }); G.spon = { deck: shuffle(G, sp), used: [] }; }
  if (o.garage) { garageOpen(G, o.garage, ch, fx.picks || 1); garageRun(G); } else { if (!e && o.sup !== false) G.cars.forEach(function (c) { if (!c.legend) c.sup = START_UPG.slice(); }); fullDeal(G); }
  return G;
}
function fullDeal(G) {   /* builds every deck, sets the engines, deals the hands */
  var w = G.weather ? WEATHERS[G.weather].set : {}, fx = G.event ? EVENTS.filter(function (x) { return x.id === G.event; })[0] : { fx: {}, spon: 0 };
  G.drafting = false; G.xs = STRESS_BOX;
  G.cars.forEach(function (c) {
    if (c.legend) return; var d = [], v, k; for (v = 1; v <= 4; v++) for (k = 0; k < 3; k++) d.push(String(v));
    for (k = 0; k < 3 + (w.x || 0) + (fx.fx.x || 0); k++) { d.push('X'); G.xs--; }
    c.eng = ENGINE0 + (w.eng || 0) + (fx.fx.eng || 0); c.xh = c.eng - ENGINE0;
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
function garageCards(set) { var out = []; GARAGE.forEach(function (g) { if (set === 'all' || (set === 'advanced') === (g[0] > 17)) for (var k = 0; k < GARAGE_COPIES; k++) out.push('g' + g[0]); }); return out; }
function garageOpen(G, set, ch, picks) {   /* set: 'regular' 'advanced' 'all', or 'deal' = 3 random regular cards for everybody. A season brings its own pile and has one pick (some events: two) */
  var g = G.garage = { pile: shuffle(G, ch ? ch.pool.slice() : garageCards(set === 'deal' ? 'regular' : set)), market: [], round: 0, rounds: ch ? picks : GARAGE_ROUNDS, season: !!ch, order: [], pi: 0, swap: false };
  if (set === 'deal') { G.cars.forEach(function (c) { if (!c.legend) for (var k = 0; k < GARAGE_ROUNDS; k++) c.upg.push(g.pile.pop()); }); g.rounds = 0; }
  else garageRound(G);
}
function garageRound(G) {   /* 1st and 3rd round from the back of the grid to the front, 2nd round from the front */
  var g = G.garage, back = G.grid.filter(function (i) { return !G.cars[i].legend; }).reverse(); g.order = g.round % 2 ? back.reverse() : back; g.pi = 0;
  g.market = []; for (var k = 0; k < g.order.length + GARAGE_EXTRA && g.pile.length; k++) g.market.push(g.pile.pop());
}
function garageTurn(G) { var g = G.garage; return G.drafting ? g.order[g.pi] : -1; }   /* the car that has to pick (or to answer the swap: g.swap) */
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

/* ---- a full turn ---- */
function fullFlip(G, c, flips) {   /* one '+': turn cards until a speed card shows; it lies in the play area, the others go to the discard */
  for (;;) { if (!c.deck.length) { if (!c.disc.length) return 0; c.deck = shuffle(G, c.disc); c.disc = []; } var x = c.deck.pop(); flips.push(x); if (isSpeed(x)) { c.play.push(x); return +x; } c.disc.push(x); }
}
function canCool(G, c, more) { return G.weather === 'cloud' && G.roads ? 0 : Math.min(heats(c), c.pl2.cool + (more || 0)); }   /* cooling he can surely still do this turn */
function applyCard(G, c, x, shown) {   /* a card counts as revealed: speed, flips, and its symbols go on the turn's list */
  var q = c.pl2, u = upgId(x) ? UPG[upgId(x)] : null, fl = [], v = 0, k;
  if (u && u.heat && q.heat + u.heat > c.eng + canCool(G, c, u.cool)) { c.plan.cards.splice(c.plan.cards.indexOf(x), 1); c.disc.push(x); v = fullFlip(G, c, fl); q.speed += v; q.plus++; shown.push({ card: x, flips: fl, v: v, lost: 1 }); return; }   /* cannot be paid: thrown away, a flip instead */
  if (!u) { if (x === 'X') { v = fullFlip(G, c, fl); q.plus++; } else v = +x; q.speed += v; shown.push(x === 'X' ? { card: x, flips: fl, v: v } : { card: x, v: v }); return; }
  for (k = 0; k < (u.plus || 0); k++) { v += fullFlip(G, c, fl); q.plus++; }
  if (u.vals) q.need.push(u.id); else v += u.sp;
  ['heat', 'scrap', 'cool', 'calm', 'dig', 'gas', 'lim'].forEach(function (f) { q[f] += u[f] || 0; }); if (u.slip) q.slips.push(u.slip);
  q.speed += v; shown.push({ card: x, flips: fl, v: v, upg: u.id });
}
function fullReveal(G, c) {
  var last = G.adr.indexOf(c.i) >= 0, shown = []; c.play = [];
  c.pl2 = { from: c.pos, speed: 0, lim: 0, plus: 0, cool: COOL[c.gear] + (last ? 1 : 0), heat: 0, scrap: 0, calm: 0, dig: 0, gas: 0, slips: [], need: [], adr: last, boosted: false, zc: false, L0: c.pos };
  c.plan.cards.slice().forEach(function (x) { applyCard(G, c, x, shown); });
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
function reactOpts(G, c) {   /* everything the driver may (or must) do now, in any order. {id, n, must, ok} */
  var q = c.pl2, z = zoneAt(G, c.pos), o = [], cool = q.cool + (z.cool && !q.zc ? z.cool : 0), hh = heats(c), x = c.hand.filter(function (y) { return y === 'X'; }).length, free = c.eng + (z.nocool ? 0 : Math.min(hh, cool)) - q.heat;
  if (q.heat) o.push({ id: 'heat', n: q.heat, must: 1, ok: c.eng >= q.heat }); if (q.scrap) o.push({ id: 'scrap', n: q.scrap, must: 1, ok: true });
  if (cool && hh && !z.nocool) o.push({ id: 'cool', n: Math.min(cool, hh), ok: true }); if (q.calm && x) o.push({ id: 'calm', n: Math.min(q.calm, x), ok: true });
  if (q.dig && c.disc.length) o.push({ id: 'dig', n: Math.min(q.dig, c.disc.length), ok: true });
  if (!q.boosted && (z.boost || (c.eng >= 1 && free >= 1))) o.push({ id: 'boost', n: z.boost ? 0 : 1, ok: true });
  if (q.adr) o.push({ id: 'adr', n: 1, ok: true }); if (q.gas && q.plus) o.push({ id: 'gas', n: q.plus, ok: true });
  c.hand.forEach(function (y, j) { var u = upgId(y) && UPG[upgId(y)]; if (u && u.now && (u.heat || 0) <= free + Math.min(Math.max(0, hh - cool), u.cool || 0) * (z.nocool ? 0 : 1)) o.push({ id: 'now', j: j, card: y, n: u.sp, ok: true }); });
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
  if (id === 'calm') { for (k = 0; k < o.n; k++) { c.hand.splice(c.hand.indexOf('X'), 1); c.disc.push('X'); } q.calm -= o.n; return [{ t: 'calm', car: c.i, n: o.n }]; }
  if (id === 'dig') {   /* arg = places in the discard pile */
    var idx = (arg || []).slice().sort(function (a, b) { return b - a; }); if (idx.length > o.n || idx.some(function (y, w) { return c.disc[y] === undefined || y === idx[w + 1]; })) return 'card';
    var up = idx.map(function (y) { return c.disc.splice(y, 1)[0]; }); q.dig = 0; c.deck = shuffle(G, c.deck.concat(up)); return [{ t: 'dig', car: c.i, cards: up }];
  }
  if (id === 'boost') { var fl = [], v; if (o.n) { c.eng--; c.disc.push('H'); c.stats.heat++; } c.stats.boosts++; q.boosted = true; q.plus++; v = fullFlip(G, c, fl); q.speed += v; return [{ t: 'boost', car: c.i, flips: fl, add: v, speed: q.speed, free: !o.n }].concat(fullMove(G, c, v)); }
  if (id === 'adr') { q.adr = false; q.speed++; return [{ t: 'adr', car: c.i, used: 1 }].concat(fullMove(G, c, 1)); }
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
  var z = zoneAt(G, c.pos), N = T(G).N, at = c.pos, sums = [2], out = []; if (z.noslip) return out;
  if (!G.cars.some(function (o) { return o !== c && !gone(G, o) && (o.pos % N === at % N || o.pos % N === (at + 1) % N); })) return out;
  c.pl2.slips.concat(z.slip ? [z.slip] : []).forEach(function (s) { sums = sums.concat(sums.map(function (y) { return y + s; })); });
  sums.sort(function (a, b) { return a - b; }).forEach(function (n) { if (at + n >= total(G)) return; var L = landing(G, c, at + n); if (L > at && !out.some(function (y) { return y.L === L; })) out.push({ n: n, L: L }); });
  return out;
}
function fullSlipAsk(G, c) {
  var o = slipOpts(G, c), q = c.pl2; q.L0 = c.pos; if (!o.length) return fullCorners(G, c);
  if (c.human) { G.pend = { t: 'slip', car: c.i, from: q.from, L0: c.pos, L1: o[0].L, speed: q.speed, lim: q.lim, opts: o }; return []; }
  var n = aiSlipN(G, c, o); return [{ t: 'slipq', car: c.i, use: !!n }].concat(slipGo(G, c, o, n));
}
function slipGo(G, c, o, n) { var y = o.filter(function (q) { return q.n === n; })[0], ev = []; if (y) { ev.push({ t: 'slip', car: c.i, from: c.pos, to: y.L, n: n }); c.pos = y.L; c.stats.slips++; } return ev.concat(fullCorners(G, c)); }
function fullSlip(G, n) { var p = G.pend; if (!p || p.t !== 'slip') return 'phase'; if (n && !p.opts.some(function (y) { return y.n === n; })) return 'slip'; G.pend = null; return slipGo(G, G.cars[p.car], p.opts, n || 0); }
function fullCorners(G, c) {
  var q = c.pl2, ev = [], end = c.pos, ks = cornersIn(G, q.from, end), spun = false, press = 0, i, h;
  for (i = 0; i < ks.length && !spun; i++) {
    var k = ks[i], need = Math.max(0, q.speed - k.limit - q.lim); if (need) need += k.over;
    if (need > c.eng) {
      var stop = k.p - 1; while (stop > q.from && occ(G, stop, c) >= 2) stop--; stop = Math.max(stop, q.from);
      for (h = 0; h < (c.gear >= 3 ? 2 : 1) && G.xs > 0; h++) { G.xs--; c.hand.push('X'); } c.stats.heat += c.eng; while (c.eng) { c.eng--; c.disc.push('H'); }
      c.pos = stop; c.gear = 1; c.stats.spins++; spun = true; ev.push({ t: 'spin', car: c.i, idx: k.idx, limit: k.limit, speed: q.speed, to: stop, from: end }); break;
    }
    c.eng -= need; c.stats.heat += need; for (h = 0; h < need; h++) c.disc.push('H');
    if (G.press.indexOf(k.idx) >= 0 && (k.p > q.L0 || q.speed - k.limit >= 2)) press++;   /* the press: over the line by slipstream, or 2 or more above the limit of the corner itself */
    ev.push({ t: 'corner', car: c.i, idx: k.idx, limit: k.limit, speed: q.speed, cost: need, p: k.p });
  }
  if (c.pos !== q.from) c.tie = G.tick++;
  if (press && !spun && sponsor(G, c, press)) ev.push({ t: 'sponsor', car: c.i, n: press, why: 'press' });
  ev = ev.concat(eventWatch(G, c, q.from, spun ? 0 : q.speed));
  if (c.human && c.pos < total(G) && c.hand.some(function (x) { return x !== 'H' && x !== 'X'; })) { G.pend = { t: 'disc', car: c.i }; return ev; }
  if (!c.human) { var away = aiDiscard(G, c); if (away.length) { c.disc = c.disc.concat(c.hand.filter(function (x, j) { return away.indexOf(j) >= 0; })); c.hand = c.hand.filter(function (x, j) { return away.indexOf(j) < 0; }); ev.push({ t: 'discard', car: c.i, n: away.length }); } }
  return ev.concat(fullEnd(G, c));
}
function eventWatch(G, c, from, speed) {   /* the race's special rule; automated rivals take a place but no card */
  if (!G.event) return []; var fx = EVENTS.filter(function (x) { return x.id === G.event; })[0].fx, N = T(G).N, n = 0, ev = [], l, g = G.got;
  if (fx.lap1 && from < N && c.pos >= N && (g.lap1 || 0) < fx.lap1) { g.lap1 = (g.lap1 || 0) + 1; n = 1; }
  if (fx.fast && !g.fast && !c.legend && speed >= fx.fast) { g.fast = 1; n = 2; }
  if (fx.laplead) for (l = 1; l < G.laps; l++) if (from < l * N && c.pos >= l * N && !g['l' + l]) { g['l' + l] = 1; n++; }
  if (n && !c.legend && sponsor(G, c, n)) ev.push({ t: 'sponsor', car: c.i, n: n, why: 'event' }); return ev;
}
function fullEnd(G, c, backs) {   /* play area away, come-back cards on top of the deck if wanted, draw, finish */
  var ev = [];
  if (!c.legend) {
    var can = c.plan.cards.filter(function (x) { var u = upgId(x); return u && UPG[u].back; });
    if (can.length && !backs) { if (c.human && c.pos < total(G)) { G.pend = { t: 'back', car: c.i, cards: can }; return ev; } backs = can; }
    c.plan.cards.forEach(function (x) { var u = upgId(x), k = backs ? backs.indexOf(x) : -1; if (u && UPG[u].once) G.spon.used.push(u); else if (k < 0) c.disc.push(x); });
    c.disc = c.disc.concat(c.play); c.play = []; if (backs && backs.length) { c.deck = c.deck.concat(backs); ev.push({ t: 'back', car: c.i, cards: backs }); }
    c.plan = null; c.pl2 = null; draw(G, c, handSize(G));
  }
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
function legendTurn(G, c) {   /* automated rival: one card a round for all of them. Past the rival line it takes the corner, before it it drives up to the corner */
  var ev = [], g = G.leg, a = c.pos, tk = T(G), end = total(G), p = a + 1, q, k;
  if (g.round !== G.round) { if (!g.deck.length) g.deck = shuffle(G, LEGEND_CARDS.map(function (x, i) { return i; })); g.card = g.deck.pop(); g.round = G.round; ev.push({ t: 'legcard', card: g.card }); }
  var d = LEGEND_CARDS[g.card][c.col], top = d[1] + G.legTop, next = cornersIn(G, a, a + 2 * tk.N)[0], to, way = 'top';
  if (!next) to = a + top;
  else {
    k = tk.list.map(function (y) { return y.idx; }).indexOf(next.idx); var legs = TRACKDEFS[G.track].legs, line = next.p - (legs ? legs[k] : LEGEND_LINE);
    if (a >= line) { way = 'corner'; to = a + next.limit + d[0]; q = cornersIn(G, a, to)[1]; if (q) to = q.p - 1; }   /* never over two corner lines in one move */
    else if (a + top < next.p) to = a + top; else { way = 'line'; to = Math.max(a, next.p - 1 - d[0]); }
  }
  to = landing(G, c, to); ev.push({ t: 'play', car: c.i, cards: [{ card: 'L', v: to - a }], speed: to - a, way: way }, { t: 'move', car: c.i, from: a, to: to });
  if (to !== a) c.tie = G.tick++; c.pos = to; return ev.concat(eventWatch(G, c, a, 0), fullEnd(G, c));
}
function fullCheck(G, c, bad) {
  var all = c.deck.concat(c.disc, c.hand, c.play, c.plan ? c.plan.cards : []), n = function (f) { return all.filter(f).length; };
  if (G.drafting) return; if (c.eng < 0) bad.push('engine negative'); if (c.gear < 1 || c.gear > GEARS) bad.push('gear');
  if (c.eng + n(function (x) { return x === 'H'; }) !== ENGINE0 + c.xh) bad.push('heat not conserved car ' + c.i); if (n(isSpeed) !== 12) bad.push('speed cards car ' + c.i);
  if (n(function (x) { var u = upgId(x); return u && !UPG[u].once; }) !== c.sup.length + c.upg.filter(function (u) { return !UPG[u].hot; }).length) bad.push('garage cards car ' + c.i);
  if (c.i === 0) { var xs = G.xs; G.cars.forEach(function (o) { xs += o.deck.concat(o.disc, o.hand, o.plan ? o.plan.cards : []).filter(function (x) { return x === 'X'; }).length; }); if (xs !== STRESS_BOX) bad.push('stress cards ' + xs); }
  if (G.spon && c.i === 0) { var s = G.spon.deck.length + G.spon.used.length; G.cars.forEach(function (o) { s += o.deck.concat(o.disc, o.hand, o.plan ? o.plan.cards : []).filter(function (x) { var u = upgId(x); return u && UPG[u].once; }).length; }); if (s !== SPONSOR.length * SPONSOR_COPIES) bad.push('sponsor cards ' + s); }
}

/* ---- the season: 3, 3 or 4 races, or 'own' = the four circuits in any order, each with one of its events ---- */
function seasonNew(o) {   /* o: season 1 | 2 | 3 | 'own', n drivers, humans, legends, set 'regular' | 'advanced' | 'all', seed */
  var S = { rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0 }, nl = Math.max(0, Math.min(5, o.legends | 0)), n = Math.max(nl ? 1 : 2, Math.min(6 - nl, o.n || 5)), hum = o.humans == null ? 1 : o.humans, ids, di = shuffle(S, DRIVERS.slice(hum)), rows = [];
  if (o.season === 'own') ids = shuffle(S, ['canyon', 'moor', 'riviera', 'lagoon']).map(function (t) { return shuffle(S, EVENTS.filter(function (e) { return e.track === t; }))[0].id; });
  else ids = EVENTS.filter(function (e) { return e.season === (o.season || 1); }).map(function (e) { return e.id; });
  for (var i = 0; i < n + nl; i++) { var d = i < hum ? DRIVERS[i] : di[i - hum]; rows.push({ i: i, name: i < n ? d.name : LEGEND_NAMES[i - n], drv: i < n ? d.id : 'legend' + (i - n), human: i < hum, legend: i >= n, pts: 0, wins: 0, last: 99, res: [], upg: [], spon: [], before: 0 }); }
  return { full: 1, season: o.season || 1, set: o.set || 'regular', events: ids, race: 0, n: n, humans: hum, legends: nl, rows: rows, pool: garageCards(o.set || 'regular'), rs: S.rs };
}
function seasonRace(ch, o) { ch.rs = (ch.rs + 7919) >>> 0; o = o || {}; return newGame({ event: ch.events[ch.race], season: ch, garage: ch.set, weather: true, road: true, legends: ch.legends, legTop: o.legTop, n: ch.n, humans: ch.humans, diff: o.diff, seed: o.seed != null ? o.seed : ch.rs }); }
function seasonAward(ch, G) {   /* points, then what the drivers keep: garage cards and unused sponsor cards */
  var fx = EVENTS.filter(function (e) { return e.id === G.event; })[0].fx;
  G.rank.forEach(function (ci, k) { var r = ch.rows[ci], c = G.cars[ci]; r.pts += (CHAMP_PTS[k] || 0) + (k === 0 ? fx.win || 0 : 0); if (!k) r.wins++; r.last = k + 1; r.res.push(k + 1); r.upg = c.upg.slice(); r.spon = c.deck.concat(c.disc, c.hand).map(upgId).filter(function (u) { return u && UPG[u].once; }); });
  ch.pool = G.garage.pile.slice(); ch.race++; return seasonTable(ch);
}
function seasonTable(ch) { return ch.rows.slice().sort(function (a, b) { return (b.pts - a.pts) || (a.last - b.last) || (a.i - b.i); }); }   /* level on points: the better place in the last race */
function seasonOver(ch) { return ch.race >= ch.events.length; }
function seasonNext(ch, season, keep) {   /* the next season with the same drivers: everybody keeps ONE garage card (keep[i] for a human; computers keep their best). before = points of earlier seasons */
  var nx = seasonNew({ season: season, n: ch.n, humans: ch.humans, legends: ch.legends, set: ch.set, seed: ch.rs });
  nx.rows.forEach(function (r, i) {
    var a = ch.rows[i], w = { upg: [] }; r.name = a.name; r.drv = a.drv; r.before = a.before + a.pts; if (a.legend || !a.upg.length) return;
    var id = keep && a.upg.indexOf(keep[i]) >= 0 ? keep[i] : a.upg.slice().sort(function (x, y) { return garageWorth(null, w, y) - garageWorth(null, w, x); })[0]; r.upg = [id]; nx.pool.splice(nx.pool.indexOf(id), 1);
  }); return nx;
}
