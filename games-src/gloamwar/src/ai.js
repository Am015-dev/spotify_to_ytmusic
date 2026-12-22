/* Gloamwar computer players. aiMove(G, level) returns one legal move for sideToAct(G).
   Top level: each die action gets a heuristic score (company risk, battle odds, politics, cards). Sub-choices (army moves, recruits, targets)
   are scored by cloning G, applying the move and evaluating the position (posVal). level: 'easy' | 'normal' | 'hard'. */
var AI = {};
var DIST = (function () { var D = {}; REGIONS.forEach(function (r) { D[r.id] = dist(r.id, 99); }); return D; })();
var GATES = ['blackgate', 'wraithpass'], SETTLE_BY_SIDE = {};
var RING2 = (function () { var R = {}; REGIONS.forEach(function (r) { var l = []; r.adj.forEach(function (x) { adj(x).forEach(function (y) { if (y !== r.id && r.adj.indexOf(y) < 0) l.push(y); }); }); R[r.id] = l; }); return R; })();   // second ring, with repeats (same weights as walking it)
function gateDist(rid) { return Math.min(DIST[rid].blackgate, DIST[rid].wraithpass); }
// Dawn armies of 2+ units standing next to a Gloam city/stronghold: each pulls one die home from the hunt (at most 2)
function armyThreats(G) {
  var n = 0; armiesOf(G, 'D').forEach(function (r) { if (units(G.A[r]) < 2) return; if (adj(r).some(function (a) { var s = REG[a].set; return (s === 'city' || s === 'strong') && controller(G, a) === 'G'; })) n++; });
  return Math.min(2, n);
}
function aiClone(G) { var l = G.log, e = G.ev; G.log = []; G.ev = []; var c = JSON.parse(JSON.stringify(G)); G.log = l; G.ev = e; return c; }
function aiRand(G) { AI.s = ((AI.s || 12345) * 1103515245 + 12345) & 0x7fffffff; return AI.s / 0x7fffffff; }
function strengthOf(a) { if (!a) return 0; var s = 0; for (var n in a) s += a[n][0] + a[n][1] * 1.6 + a[n][2] * 0.5; return s; }
function settleVal(rid) { var s = REG[rid].set; return s === 'strong' ? 2 : s === 'city' ? 1 : s === 'town' ? 0.35 : s === 'fort' ? 0.3 : 0; }
function posVal(G, s) {   // position value for side s (higher = better for s)
  if (G.win) return G.win.side === s ? 1e5 : -1e5;
  var o = other(s), v = 0;
  v += (vpOf(G, s) - vpOf(G, o)) * 14;
  var mil = 0, threat = 0;
  REGIONS.forEach(function (r) {
    var a = armyAt(G, r.id, s) ? G.A[r.id] : null, b = armyAt(G, r.id, o) ? G.A[r.id] : null, ia = inAt(G, r.id);
    if (a) mil += strengthOf(a); if (b) mil -= strengthOf(b);
    if (ia) { if (armySide(G.IN[r.id]) === s) mil += strengthOf(G.IN[r.id]); else mil -= strengthOf(G.IN[r.id]); }
    var sv = settleVal(r.id); if (!sv || !r.nat) return;
    var mine = natSide(r.nat) === s ? controller(G, r.id) === s : false, theirs = natSide(r.nat) === o && controller(G, r.id) === o;
    if (!mine && !theirs) return;
    var def = strengthOf(armyAt(G, r.id, mine ? s : o) ? G.A[r.id] : null) + strengthOf(ia && armySide(G.IN[r.id]) === (mine ? s : o) ? G.IN[r.id] : null) * 1.5 + (r.set === 'strong' ? 2 : r.set === 'city' ? 0.8 : 0);
    var near = 0; r.adj.concat([r.id]).forEach(function (x) { var e = G.A[x]; if (e && armySide(e) === (mine ? o : s) && units(e)) near += strengthOf(e); });
    var nearAll = near; RING2[r.id].forEach(function (y) { var e = G.A[y]; if (e && armySide(e) === (mine ? o : s) && units(e)) nearAll += strengthOf(e) * 0.35; });
    var press = Math.max(0, nearAll - def);
    if (mine) { threat -= press * (sv + 0.2) * (s === 'G' ? 3 : 2.2); var gu = units(armyAt(G, r.id, s) ? G.A[r.id] : null) + units(ia && armySide(G.IN[r.id]) === s ? G.IN[r.id] : null); threat += Math.min(gu, 4) * sv * 0.7 + (gu > 0 ? sv * 1.2 : 0); }
    else threat += press * (sv + 0.2) * 1.6;
  });
  v += mil * 1.0 + threat;
  // armies drift toward enemy settlements they can beat
  Object.keys(G.A).forEach(function (rid) {
    var a = G.A[rid]; if (!units(a)) return; var as = armySide(a), sign = as === s ? 1 : -1, st = strengthOf(a), best = 0;
    if (!natsIn(a).some(function (n) { return atWar(G, n); })) return;
    (SETTLE_BY_SIDE[as] || (SETTLE_BY_SIDE[as] = REGIONS.filter(function (r) { return settleVal(r.id) && r.nat && natSide(r.nat) !== as; }))).forEach(function (r) { var sv = settleVal(r.id); if (!sv || !r.nat || natSide(r.nat) === as || controller(G, r.id) === as) return; var d = DIST[rid][r.id]; if (d > 6) return; var def = strengthOf(G.A[r.id]) + strengthOf(G.IN[r.id]) + (r.set === 'strong' ? 3 : 1); var k = (sv + 0.3) * Math.min(2, st / Math.max(1, def)) * (7 - d) * 0.22; if (k > best) best = k; });
    v += sign * best * (as === 'G' ? 1 : 0.7);
  });
  // politics
  NAT_ORDER.forEach(function (n) { var p = G.pol[n], w = (3 - p.s) * 1.2 + (p.a ? 0.6 : 0); v += natSide(n) === s ? w : -w; });
  // the Lantern
  var F = G.F, ring = 0;
  var road = F.road >= 0 ? (ROAD_STEPS - F.road) : ROAD_STEPS + Math.max(0, gateDist(F.loc) - F.prog * 0.7);
  ring -= road * 3.2; ring -= F.taint * 2.3 + (F.taint >= 9 ? (F.taint - 8) * 4 : 0);
  ring += companions(G).length * 0.5 + (F.hid ? 1.5 : -2);
  v += s === 'D' ? ring : -ring;
  v += (G.hand[s].length - G.hand[o].length) * 0.4;
  ['queen', 'kindled', 'vael', 'marshal', 'voice'].forEach(function (c) { if (isOnMap(G, c)) v += (CHARS[c].side || 'D') === s ? 3 : -3; });
  return v + goalVal(G, s);
}
// a campaign chapter's goal, seen by both computer players: the chapter's side pushes it, the rival fights it (AI.gw by level; same
// information the human has: the goal is on screen)
AI.GW = { easy: 0.6, normal: 1.2, hard: 1.6, expert: 1.6 };
AI.OWNW = 1; AI.OWNW2 = { taint: 5, kill: 3 };   // own-hunt chapters: Watch dice the chapter side keeps in, before / after its riders are in place (tuned)
function goalProg(G) {
  var sc = G.scn;
  if (sc.paths && sc.paths.length) return sc.paths.reduce(function (a, p) { return a + (p.shut ? 0 : goalProg1(G, p.goal)); }, 0);   // three ways to win: every open way counts
  return goalProg1(G, sc.goal);
}
function goalProg1(G, g) {
  var sc = G.scn, me = sc.side, o = other(me);
  switch (g.k) {
    case 'take': if (g.k === 'take') { var mass = g.rids.reduce(function (a, r) { if (controller(G, r) === me) return a; return a + adj(r).reduce(function (b, x) { return Math.max(b, armyAt(G, x, me) ? strengthOf(G.A[x]) : 0); }, 0) * 0.6; }, 0); return mass + g.rids.reduce(function (a, r) { var c = controller(G, r) === me ? 1 : 0, d = strengthOf(armyAt(G, r, me) ? G.A[r] : null) - strengthOf(armyAt(G, r, o) ? G.A[r] : null); return a + c * 14 + Math.max(-6, Math.min(6, d)) * 0.8; }, 0); }
    /* falls through */
    case 'hold': return g.rids.reduce(function (a, r) { var c = controller(G, r) === me ? 1 : 0, d = strengthOf(armyAt(G, r, me) ? G.A[r] : null) - strengthOf(armyAt(G, r, o) ? G.A[r] : null); return a + c * 14 + Math.max(-6, Math.min(6, d)) * 0.8 + (g.gar && g.k === 'hold' ? Math.min(g.gar, CAMPX.gar(G, r, me)) * 3 : 0); }, 0);
    case 'clear': return -strengthOf(armyAt(G, g.rid, o) ? G.A[g.rid] : null) * 3 + (g.occ && armyAt(G, g.rid, me) ? 10 : 0);
    case 'war': return (g.nats || [g.nat]).reduce(function (a, n) { return a + (3 - G.pol[n].s) * 7 + (G.pol[n].a ? 2 : 0); }, 0) + (g.env ? Math.min(g.env, sc.env || 0) * 9 : 0);
    case 'walk': return ((sc.walk || 0) + (G.F.moved || 0)) * 6 - G.F.taint * (g.t ? 3 : 1.5) - (g.t && G.F.taint > g.t ? 30 : 0);
    case 'road': return Math.max(0, G.F.road + 1) * 7 - Math.max(0, gateDist(G.F.loc) - G.F.prog) * 3 - G.F.taint * 1.5;
    case 'safe': return -G.F.taint * 4 - (G.F.hid ? 0 : 2) + (g.w ? Math.min(g.w, CAMPX.walked(G)) * 5 : 0);   // a safe walk (goal.w): the steps count too
    case 'taint': return g.own ? (G.F.oc || 0) * 6 + G.F.taint * 0.5 + (G.F.hid ? 0 : 2) : G.F.taint * 5 + (G.F.hid ? 0 : 2);
    case 'vp': return vpOf(G, me) * 8;
    case 'kill': return g.own ? (G.F.ok || 0) * 12 + (G.F.oc || 0) * 1.5 : COMPANIONS.filter(function (c) { return G.C[c] === 'dead'; }).length * 12 + G.F.taint * 1.5;
    case 'catch': var rr = riderRegions(G), dmin = rr.reduce(function (a, r) { var d = DIST[r] && DIST[r][G.F.loc]; return d == null ? a : Math.min(a, d); }, 9); return (sc.cg || 0) * 12 + (G.F.road < 0 ? (6 - Math.min(6, dmin)) * 2 : 0);
  }
  return 0;
}
// the towns a take goal (or take path) on screen names, for the chapter's own side only
function takeRids(G, s) {
  var sc = G.scn; if (!sc || s !== sc.side) return [];
  var gs = sc.paths ? sc.paths.filter(function (p) { return !p.shut; }).map(function (p) { return p.goal; }) : [sc.goal];
  return gs.reduce(function (a, g) { return g.k === 'take' ? a.concat(g.rids.filter(function (r) { return controller(G, r) !== s; })) : a; }, []);
}
function goalVal(G, s) {
  if (!G.scn || !G.scn.goal) return 0;
  var w = AI.GW[AI._lv || 'normal'] || 1; if (!w) return 0;
  return (s === G.scn.side ? 1 : -1) * w * goalProg(G);
}
function riskOfMove(G) {
  if (G.F.road >= 0) return 1;
  var n = Math.min(5, G.hb.g); if (!n) return 0; var need = Math.max(2, 6 - G.hb.d), p = (7 - need) / 6, rr = rerollReasons(G).length;
  var miss = Math.pow(1 - p, n), pr = Math.pow(1 - p, Math.min(rr, n)); return 1 - miss * pr;
}
function battleOdds(G, s, from, to) {   // rough strength ratio of an attack
  var a = from === to ? (inAt(G, to) && armySide(G.IN[to]) === s ? G.IN[to] : G.A[to]) : G.A[from], d = from === to ? (inAt(G, to) && armySide(G.IN[to]) !== s ? G.IN[to] : G.A[to]) : G.A[to];
  var siege = from === to && inAt(G, to) && armySide(G.IN[to]) !== s, fort = !siege && (REG[to].set === 'city' || REG[to].set === 'fort');
  var sa = Math.min(5, units(atWarPart(G, a))) * (1 + Math.min(leaders(a), 3) * 0.12) * (siege ? 0.55 : fort ? 0.85 : 1);
  var sd = Math.min(5, units(d)) * (1 + Math.min(leaders(d), 3) * 0.12) + (REG[to].set === 'strong' && controller(G, to) !== s && !siege ? 1.5 : 0);
  return { r: sa / Math.max(0.5, sd), ua: units(a), ud: units(d), stA: strengthOf(a), stD: strengthOf(d) };
}
function cardVal(G, s, cid) {
  var c = CARD[cid], v = 2.5;
  c.eff.forEach(function (o) {
    switch (o.o) {
      case 'cmove': v += G.F.road >= 0 ? 6 : 4 - riskOfMove(G) * 3; break; case 'hide': v += G.F.hid ? 0 : 4; break; case 'heal': v += Math.min(o.n, G.F.taint) * 2; break;
      case 'taint': v += 4; break; case 'tile': v += 2; break; case 'draw': v += 1.2; break; case 'pol': v += (o.n ? 2.5 : 0) + (o.wake && !G.pol[o.nat].a ? 1.5 : 0); break;
      case 'discardOpp': v += o.n * 1.2; break; case 'hunttile': v += 4; break; case 'reveal': v += 3; break; case 'kill': v += 6; break;
      case 'charmove': case 'nzmove': v += 1; break; case 'move': v += 1.5 * o.n; break; case 'attack': v += 3; break; case 'sortie': v += 2; break;
      case 'rec': v += o.u.length * 1.7; break; case 'recHere': case 'recComp': v += 2; break; case 'recWar': case 'recRiders': v += 2.5; break;
      case 'hitsNear': case 'hitsNearG': case 'hitsIn': case 'hitsRider': case 'hitsDawnNear': v += 2.5; break; case 'wakeAny': v += 2; break; case 'polAny': v += 4; break; case 'killLone': v += 5; break;
    }
  });
  if (c.tab) v += 2;
  return v;
}
function scoreTop(G, s, m, L) {
  var F = G.F, cs = companions(G);
  switch (m.t) {
    case 'pass': return 1.5;
    case 'lamp': if (s === 'D' && m.f === 'C' && (F.road >= 0 || F.hid && riskOfMove(G) < 0.35) && !G.dice.D.some(function (f, i) { return !G.used.D[i] && (f === 'C' || f === 'W'); })) return 7; if (s === 'G' && m.f === 'Y' && F.road >= 0 && G.dice.G[m.i] === 'E') return 5; return -9;
  }
  if (m.t !== 'die') return 0;
  var f = m.as || G.dice[s][m.i], waste = m.as ? -0.6 : 0;   // Will of the Dawn is precious
  switch (m.a) {
    case 'skip': return -1;
    case 'cmove': if (F.road >= 0) return 11 + waste; var risk = riskOfMove(G), gd = gateDist(F.loc) - F.prog; if (gd <= 0) return -2; return 8.6 - risk * (F.taint >= 7 ? 11 : 6) - F.moved * 1.6 + waste;
    case 'chide': return (F.road >= 0 ? 11 : 6.5) + waste;
    case 'csep': if (cs.length < 3 || G.turn < 2) return 0; return 2.8 + (cs.length - 3) * 0.6 + waste;
    case 'charmove': return 2 + waste;
    case 'nzmove': var rr = riderRegions(G).indexOf(F.loc) >= 0; return (F.road < 0 && !rr && F.hid ? 7.4 : 1.2);
    case 'dip': var p = G.pol[m.n]; return (s === 'G' ? 6 : 5) + (p.s === 1 ? 2.5 : 0) - (natSide(m.n) === 'D' && !p.a ? 1 : 0) + (m.n === 'sh' || m.n === 'au' ? 0.7 : 0) + waste;
    case 'recruit': var res = 0; NAT_ORDER.forEach(function (n) { if (natSide(n) === s && atWar(G, n)) res += G.R[n][0] + G.R[n][1]; }); return 4.2 + (s === 'G' ? 1.2 + Math.min(2.5, res / 10) : Math.min(1.5, res / 12)) + waste;
    case 'minion': return 10;
    case 'hero': return 10.5;
    case 'draw': return G.hand[s].length >= 6 ? 0.5 : 3.2 - G.hand[s].length * 0.2 + waste;
    case 'card': return cardVal(G, s, m.c) + waste;
    case 'amove': case 'lmove': return amoveGain(G, s, m) + waste;
    case 'attack': case 'lattack': case 'sortie':
      if (G.scn && G.scn.calm && s !== G.scn.side) return -99;   // a teaching chapter (c01 setup.calm): the rival never attacks
      var best = -9, ts = m.a === 'sortie' ? [m.from] : attackTargets(G, s, m.from, m.a === 'lattack');
      ts.forEach(function (to) { if (to === m.from && inAt(G, to) && armySide(G.IN[to]) !== s) { var ua = units(atWarPart(G, G.A[to])), ud = units(G.IN[to]); var ss = 2.5 + settleVal(to) * 2.5 + (ua - ud) * 0.6 - (ua < ud + 1 ? 4 : 0); if (ss > best) best = ss; return; }
        var o = battleOdds(G, s, m.from, to); var sc = (o.r - 1.35) * 6 + (o.r >= 1.2 ? settleVal(to) * 3 : 0) + (o.ud <= 1 ? 1 : 0) - (settleVal(to) === 0 ? 1 : 0); if (sc > best) best = sc; });
      return best + 2.5 + waste;
  }
  return 0;
}
function amoveGain(G, s, m) {   // greedy: best single move gain (memo per decision: every die with the same option scores the same)
  var mk = m.a + ':' + (m.a === 'lmove' ? m.from : ''); if (AI._memo && AI._memo[mk] != null) return AI._memo[mk];
  var base = posVal(G, s), best = -9, armies = m.a === 'lmove' ? [m.from] : armiesOf(G, s);
  armies.forEach(function (r) { moveArmyTargets(G, s, r, m.a === 'lmove').forEach(function (to) { splits(G, s, r, partFor(G, G.A[r], to), m.a === 'lmove').forEach(function (q) { var c = aiClone(G); moveArmy(c, s, r, to, q.u, q.cs); var g = posVal(c, s) - base; if (g > best) best = g; }); }); });
  var out = Math.min(7.5, 1.5 + best * 0.8); if (AI._memo) AI._memo[mk] = out; return out;
}
function pickBest(list, L, G) {
  if (!list.length) return null;
  var noise = L === 'easy' ? 3.2 : L === 'normal' ? 0.7 : L === 'expert' ? 0 : 0.15;
  list.forEach(function (x) { x.v += (aiRand(G) - 0.5) * noise; });
  list.sort(function (a, b) { return b.v - a.v; });
  return list[0].m;
}
function evalMoves(G, s, ms, L) {   // exact one-step lookahead on a clone
  return pickBest(ms.map(function (m) { var c = aiClone(G); try { performMove(c, m); } catch (e) { return { m: m, v: -1e6 }; } return { m: m, v: posVal(c, s) }; }), L, G);
}
AI.move = function (G, L) { var pl = AI._lv; AI._lv = L || 'normal'; var m; try { m = aiPick(G, L); } finally { AI._lv = pl; } if (m) { var c = {}; for (var k in m) if (k[0] !== '_') c[k] = m[k]; return c; } return m; };
function aiPick(G, L) {
  L = L || 'normal'; var s = sideToAct(G), ms = validMoves(G); if (!ms.length) return null; if (ms.length === 1) return ms[0];
  if (WAR.on(G)) return WAR.pick(G, s, ms, L);
  var F = G.F;
  if (G.pend) return pendChoice(G, s, ms, L);
  if (G.phase === 'company') {
    var road = ms.filter(function (m) { return m.t === 'road'; })[0]; if (road && F.taint < 11) return road;
    var decl = ms.filter(function (m) { return m.t === 'declare'; });
    if (decl.length) { decl.forEach(function (m) { m._v = -gateDist(m.to) * 2 + (dawnHold(G, m.to) && F.taint > 0 ? 2.5 : 0) - (REG[m.to].set === 'strong' && controller(G, m.to) === 'G' ? 1 : 0); }); decl.sort(function (a, b) { return b._v - a._v; }); if (decl[0]._v > -gateDist(F.loc) * 2 + 0.1) return decl[0]; }
    return { t: 'cdone' };
  }
  if (G.phase === 'hunt') {
    var hr = huntRange(G), want = F.road >= 0 ? 9 : gateDist(F.loc) - F.prog <= 4 ? Math.max(3, companions(G).length - 1) : 2; if (companions(G).length >= 5 && G.turn >= 3) want++; if (L === 'easy') want = Math.max(1, want - 1); else if (G.scn && G.scn.side === 'D' && s === 'G' && /^(walk|road|safe)$/.test(G.scn.goal.k)) want++; if (L !== 'easy' && G.scn && G.scn.side === 'D' && s === 'G' && G.scn.paths && G.scn.paths.some(function (p) { return p.goal.k === 'walk' && !p.shut; })) want++; if (G.scn && G.scn.goal.own && G.scn.side === s && (F.road < 0 || !sentNear(G))) want = Math.min(want, sentNear(G) ? AI.OWNW2[G.scn.goal.k] || 3 : AI.OWNW);   /* own-hunt chapter (goal.own): a few dice in the Watch, the rest free to send riders (on the road: until riders hold the gate) */   /* (a Relic path is open: the Watch hunts harder, above) */ if (G.turn === 1) want = Math.max(hr[0], 1); if (G.scn && G.scn.huntMax) want = Math.min(want, G.scn.huntMax);   // a teaching chapter caps the rival's hunt so the Lantern can walk
    if (F.road < 0 && G.turn > 1) want -= armyThreats(G);   // armies at the gates keep dice home to guard
    return { t: 'hunt', n: Math.max(hr[0], Math.min(hr[1], want)) };
  }
  // action phase
  if (G.scn && /^c0[1-3]$/.test(G.scn.id || '') && G.scn.side && s !== G.scn.side && G.log.some(function (l) { return l.t === G.turn && l.s === s && l.k === 'battle'; })) {   // the starter chapters (1-3): the rival attacks at most once per turn (challenge pass: the rest of act 1 fights for real)
    var calm = ms.filter(function (m) { return !(m.t === 'die' && (m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie')); }); if (calm.length) ms = calm; }
  if (G.scn && G.scn.side === 'G' && s === 'D' && !G.scn.goal.own && riskOfMove(G) >= 0.35) {   // a hunting chapter: the rival Relic-bearer does not walk into a big hunt (own-hunt chapters, goal.own: the bearer keeps walking)
    var safe = ms.filter(function (m) { return !(m.t === 'die' && m.a === 'cmove'); }); if (safe.length) ms = safe; }
  if (G.scn && s === G.scn.side && typeof CAMPX !== 'undefined' && CAMPX.envGoal) {   // an envoy goal (on screen): envoys go to the next nation in its order
    var eg = CAMPX.envGoal(G.scn), nx = eg && CAMPX.envNext(G, eg);
    if (nx) { var ord = ms.filter(function (m) { return !(m.t === 'die' && m.a === 'dip' && m.n !== nx); }); if (ord.length) ms = ord; } }
  AI._memo = {};
  var bi = AI.bias && AI.bias[s];   // a strategy bot (tools/arc-sim.js) leans toward one plan
  var ownR = G.scn && G.scn.side === s && G.scn.goal.own && !sentNear(G);   // own-hunt chapter (goal.own): the chapter side's AI sends riders to the Relic first (AI only; simple play's ranking does not get this)
  var sc = ms.map(function (m) { return { m: m, v: scoreTop(G, s, m, L) + (bi && m.t === 'die' ? bi[m.a] || 0 : 0) + (ownR && m.t === 'die' && m.a === 'nzmove' ? 9 : 0) + (ownR && m.t === 'lamp' && m.f === 'C' && s === 'G' && G.scn.goal.k === 'taint' && G.dice.G[m.i] !== 'C' && !G.dice.G.some(function (f, i) { return !G.used.G[i] && f === 'C'; }) ? 17 : 0) }; });   // ... and turns a die to Character with a Dark Lamp when none is left
  if (L === 'expert') return expertPick(G, s, sc);
  return pickBest(sc, L, G);
};
// expert: the best few top-level moves are played out on a copy (follow-ups by the hard player) and judged by the position after
function expertPick(G, s, sc) {
  sc.sort(function (a, b) { return b.v - a.v; });
  var base = posVal(G, s), top = sc.slice(0, 5), best = null;
  top.forEach(function (x) {
    var c = aiClone(G), k = 0;
    try { performMove(c, x.m); while (!c.win && c.pend && sideToAct(c) === s && k++ < 30) { var f = aiPick(c, 'hard'); if (!f) break; performMove(c, f); } } catch (e) { return; }
    var v = (posVal(c, s) - base) + x.v * 0.6;
    if (!best || v > best.v) best = { m: x.m, v: v };
  });
  return best ? best.m : sc[0].m;
}
function pendChoice(G, s, ms, L) {
  var p = G.pend, F = G.F, d = p.d;
  switch (p.h) {
    case 'discard': var worst = null, wv = 1e9; ms.forEach(function (m) { var v = cardVal(G, s, m.c) + (cardPre(G, s, CARD[m.c]) ? 1 : 0); if (v < wv) { wv = v; worst = m; } }); return worst;
    case 'damage':
      var ab = ms.filter(function (m) { return m.t === 'absorb'; });
      if (ab.length && (F.taint + d.dmg >= 11 || d.dmg >= 3 && F.taint + d.dmg >= 9 || F.road >= 0 && d.dmg >= 3 && F.taint + d.dmg >= 8)) { var g = ab.filter(function (m) { return m.c !== 'random' && CHARS[m.c].lv <= d.dmg; })[0]; return g || ab[ab.length - 1]; }
      return { t: 'taint' };
    case 'reveal': var bestR = null, bv = 1e9; ms.forEach(function (m) { var v = gateDist(m.to) + (armyAt(G, m.to, 'G') ? 1.5 : 0) + (REG[m.to].set === 'strong' && controller(G, m.to) === 'G' ? 3 : 0); if (v < bv) { bv = v; bestR = m; } }); return bestR;
    case 'sep':
      var sc = ms.map(function (m) { var c = m.cs[0], v = m.cs.length > 1 ? -5 : 0, home = { darian: 'citadel', sylwen: 'silverbough', brokk: 'hammerdeep', kestrel: 'citadel', pell: 'hallowmead', hobb: 'hallowmead', orrin: 'hallowmead' }[c];
        if (c === guideOf(G) && companions(G).length > 1) v -= 3; if (home) v -= DIST[m.to][home] * 1.2; if (dawnHold(G, m.to) && !G.pol[REG[m.to].nat].a) v += 4; v -= CHARS[c].lv * 0.5; return { m: m, v: v }; });
      return pickBest(sc, L, G);
    case 'charmove':
      var cm = ms.filter(function (m) { return m.t === 'cm' && m.c; }).map(function (m) { var to = m.to, v = 0; if (dawnHold(G, to) && !G.pol[REG[to].nat].a && (!CHARS[m.c].nat || CHARS[m.c].nat === REG[to].nat)) v += 5; var a = armyAt(G, to, 'D'); if (a) v += strengthOf(a) * 0.4; if (m.c === 'kestrel' && ['citadel', 'seawatch', 'brinemouth'].indexOf(to) >= 0) v += 6; v -= DIST[to].citadel * 0.15; return { m: m, v: v }; });
      if (!cm.length) return ms[0]; var bc = pickBest(cm, L, G); var cur = 0; return bc;
    case 'nzmove':
      var nz = ms.filter(function (m) { return m.t === 'nz' || m.t === 'cm'; });
      var done = ms.filter(function (m) { return m.t === 'nzdone'; })[0];
      var ownG = G.scn && G.scn.goal.own && G.scn.side === s, rid = ownG && F.road < 0 && gateDist(F.loc) === 1 ? GATES.filter(function (g) { return DIST[F.loc][g] === 1; })[0] : F.loc, inLoc = ownG ? sentNear(G) : riderRegions(G).indexOf(rid) >= 0;   // own-hunt chapter: next to a gate, wait for the Relic at the gate
      if (!inLoc && (F.road < 0 || (G.scn && G.scn.goal.own && G.scn.side === 'G'))) { var to = nz.filter(function (m) { return m.to === rid && m.t === 'nz'; }); if (to.length) return to[0]; }
      var tgt = nz.filter(function (m) { return m.t === 'nz' && armyAt(G, m.to, 'G') && !armyAt(G, m.from, 'G') && (G.A[m.to].pt || {})[2] === undefined; });
      return tgt[0] || done;
    case 'guide': return ms[0]; case 'trim': return trimPick(ms);
    case 'amove': case 'recruit': return evalMoves(G, s, ms, L);
    case 'attack': var tg = takeRids(G, s); var at = ms.filter(function (m) { return m.t === 'atk'; }).map(function (m) { var o = battleOdds(G, s, d.from, m.to); return { m: m, v: o.r * 3 + settleVal(m.to) + (tg.indexOf(m.to) >= 0 ? 6 : 0) }; }); return pickBest(at, L, G) || ms[0];
    case 'battle': return battleChoice(G, s, ms, L);
    case 'effect': return effectChoice(G, s, ms, L);
  }
  return ms[0];
}
function casPick(ms) { return ms.filter(function (m) { return m.k === 'r'; })[0] || ms.filter(function (m) { return m.k === 'e'; })[0] || ms[0]; }   // keep the cataphracts: skutatoi fall first
function trimPick(ms) { return ms.filter(function (m) { return m.k === 'r'; })[0] || ms[0]; }
function battleChoice(G, s, ms, L) {
  var B = G.pend.d, ar = bArmies(G, B), me = s === B.as ? ar.att : ar.def, foe = s === B.as ? ar.def : ar.att, r = units(me) / Math.max(1, units(foe));
  switch (B.stage) {
    case 'choose': return { t: units(foe) >= units(me) * 1.3 || units(me) <= 3 ? 'walls' : 'field' };
    case 'acard': case 'dcard':
      var cards = ms.filter(function (m) { return m.c; }); if (!cards.length || L === 'easy' && aiRand(G) < 0.5) return { t: 'bcard', c: null };
      cards.forEach(function (m) { m._v = 3 - cardVal(G, s, m.c) + ({ hit: 2, cancel: 1.5, shield: 1.4, plus: 1.6, dice: 1.2, reroll: 1.3, lead: 0.8, minus: 1.4, nolead: 1, charge: 1.2, stop: s === B.ds && r < 0.8 ? 2.5 : -2, siege: 2 }[CARD[m.c].cb.op] || 0); });
      cards.sort(function (a, b) { return b._v - a._v; }); return cards[0]._v > 0.5 || units(foe) >= 4 ? cards[0] : { t: 'bcard', c: null };
    case 'cont': return { t: units(me) > 0 && (B.round || 0) < 12 && (r >= 0.9 || units(foe) <= 1) ? 'cont' : 'cease' };   // leaders only, or 12 rounds without a result: stop, or the battle can go on for ever
    case 'retreat': var rt = ms.filter(function (m) { return m.t === 'retreat'; }); var w = ms.filter(function (m) { return m.t === 'walls'; })[0]; if (r < 0.6 && w) return w; if (r < 0.5 && rt.length && settleVal(B.to) < 1) return rt[0]; return { t: 'stand' };
    case 'cas': return casPick(ms);
    case 'extend': return units(me) >= units(foe) + 2 && ms.filter(function (m) { return m.t === 'extend'; })[0] || { t: 'stop' };
    case 'advance': if (inAt(G, B.to) && armySide(G.IN[B.to]) !== s && units(me) >= units(G.IN[B.to]) + 1) return { t: 'adv' }; return evalMoves(G, s, ms, 'hard');
  }
  return ms[0];
}
function effectChoice(G, s, ms, L) {
  var real = ms.filter(function (m) { return m.t !== 'eskip'; }); if (!real.length) return ms[0];
  if (real[0].t === 'eatk') { var at = real.map(function (m) { var o = battleOdds(G, s, m.from, m.to); return { m: m, v: (o.r - 1.1) * 4 + settleVal(m.to) }; }); var b = pickBest(at, L, G); return b; }
  return evalMoves(G, s, real, L);
}
// ================================================================ the war player: both sides of the free war (no chapter, no stage)
// One unit everywhere: 10 = the war is won. So a Court point is 1, an Empire point 2.5, a relic step about 1, a corruption about 0.8.
// Armies march on places worth points and guard places in danger; every march is scored by the difference it makes to the two regions it touches.
var WAR = { memo: {}, odd: {} };
WAR.on = function (G) { return !G.scn; };
WAR.W = { step: 1.75, taint: 0.9, hide: 1.3, unit: { D: 0.36, G: 0.13 }, off: { D: 0.44, G: 1 }, def: { D: 0.75, G: 1 }, pol: 0.4, raise: { D: 1, G: 0.6 }, draw: 0.52, die: 2.1, tile: 0.55, lamp: 0.8, reach: 0.72, walls: 0.7, hunt: 3.2, loyal: 1.6, front: 2.6, press: 1.6, noise: { easy: 6, normal: 0.22, hard: 0.04, expert: 0 } };
WAR.PLAN = { D: { relic: { step: 1.35, off: 0.75, def: 0.8 }, war: { step: 0.95, off: 1.4, def: 0.9 }, mix: { step: 1, off: 1, def: 1 } } };
WAR.FRONTS = { au: ['citadel', 'seawatch', 'brinemouth'], va: ['shieldkeep', 'hallowmead'], west: ['lanternvale', 'sailhaven', 'thistledown'], north: ['silverbough', 'oakthrone', 'hammerdeep', 'brightwater'] };
WAR.SPOTS = REGIONS.filter(function (r) { return VP[r.set] && r.nat; }).map(function (r) { return r.id; });
WAR.point = function (rid, s) { return VP[REG[rid].set] * (ownerSide(rid) === 'D' ? 1 : 2.5); };   // what a place is worth to whoever takes or loses it
WAR.plan = function (G, s) { return (G.plan && G.plan[s] && G.plan[s].k) || (s === 'D' ? 'mix' : ''); };
WAR.mul = function (G, s, k) { return (s === 'D' ? WAR.PLAN.D[WAR.plan(G, 'D')][k] : 1) * (k === 'off' && WAR.press(G, s) ? WAR.W.press : 1); };
WAR.press = function (G, s) { var c = WAR._p || (WAR._p = {}); return c[s] != null ? c[s] : c[s] = vpOf(G, s) >= VPWIN[s] * 0.6; };   // more than half of the points: now the rest is worth more
WAR.bonus = function (G, s, rid) { var f = s === 'G' && WAR.FRONTS[WAR.plan(G, 'G')]; return f ? f.indexOf(rid) >= 0 ? WAR.W.front : 1 : s === 'D' && G.plan && G.plan.D && G.plan.D.at === rid ? 1.5 : 1; };
WAR.st = function (G, a, all) { var t = 0; for (var n in a || {}) if (all || G.pol[n].s === 0) t += a[n][0] + a[n][1] * 1.7 + Math.min(3, a[n][2]) * 0.4; return t; };
WAR.f = function (x) { return x <= 0.35 ? 0 : x >= 1.45 ? 1 : (x - 0.35) / 1.1; };
WAR.def = function (G, rid) {   // how strong a place is against its attacker
  var o = controller(G, rid), a = G.A[rid], i = G.IN[rid], t = a && armySide(a) === o ? WAR.st(G, a, 1) : 0, set = REG[rid].set; if (i && armySide(i) === o) t += WAR.st(G, i, 1) * 1.2;
  return t + (set === 'strong' ? 2.6 : set === 'city' ? 1.2 : 0);
};
WAR.near = function (rid) { return WAR._n[rid] || (WAR._n[rid] = WAR.SPOTS.filter(function (r) { return DIST[rid][r] <= 6; }).map(function (r) { return { r: r, p: WAR.point(r), k: Math.pow(WAR.W.reach, DIST[rid][r]) }; })); }; WAR._n = {};
WAR.army = function (G, s, rid, a) {   // what an army can still win from where it stands
  var st = WAR.st(G, a), best = 0, D = WAR._d || (WAR._d = {}); if (st < 1) return 0;
  for (var L = WAR.near(rid), i = 0; i < L.length; i++) {
    var x = L[i], r = x.r; if (controller(G, r) === s) continue; if (D[r] == null) D[r] = WAR.def(G, r);
    var v = x.p * WAR.f(st / D[r]) * x.k; if (!v) continue; v *= WAR.bonus(G, s, r); if (v > best) best = v;
  }
  return best * WAR.W.off[s] * WAR.mul(G, s, 'off');
};
WAR.danger = function (G, s, rid) {   // what I may lose at this place if the enemy next to it strikes
  if (!VP[REG[rid].set] || controller(G, rid) !== s) return 0; var o = other(s), t = 0, a = G.A[rid]; if (a && armySide(a) === o) t += WAR.st(G, a);
  REG[rid].adj.forEach(function (x) { var e = G.A[x]; if (e && armySide(e) === o) t += WAR.st(G, e); }); RING2[rid].forEach(function (x, i) { var e = G.A[x]; if (e && armySide(e) === o && RING2[rid].indexOf(x) === i) t += WAR.st(G, e) * 0.45; });
  return t ? WAR.point(rid) * WAR.f(t / Math.max(1, WAR.def(G, rid))) * WAR.W.def[s] * WAR.mul(G, s, 'def') : 0;
};
WAR.swap = function (G, ch, fn) { var o = {}, k, r; for (k in ch) { o[k] = G.A[k]; G.A[k] = ch[k]; } var d = WAR._d; WAR._d = null; r = fn(); WAR._d = d; for (k in ch) if (o[k]) G.A[k] = o[k]; else delete G.A[k]; return r; };   // look at the board with other armies in some places
WAR.march = function (G, s, from, to, u) {   // the difference a march makes
  var a = G.A[from], b = armyAt(G, to, s) ? G.A[to] : null, na = {}, nb = {}, n, v0 = WAR.army(G, s, from, a) + (b ? WAR.army(G, s, to, b) : 0) - WAR.danger(G, s, from) - WAR.danger(G, s, to);
  for (n in a) na[n] = a[n].slice(); for (n in b || {}) nb[n] = b[n].slice(); for (n in u) { nb[n] = nb[n] || [0, 0, 0]; for (var i = 0; i < 3; i++) { na[n][i] -= u[n][i]; nb[n][i] += u[n][i]; } }
  var ch = {}, d = WAR._d; ch[from] = na; ch[to] = nb; var g = 0;
  if (isSettle(to) && controller(G, to) !== s && !inAt(G, to)) g += VP[REG[to].set] ? WAR.point(to) : 0.12;
  var v1 = WAR.swap(G, ch, function () { WAR._d = d; return WAR.army(G, s, from, na) + WAR.army(G, s, to, nb) - WAR.danger(G, s, from) - WAR.danger(G, s, to); });
  return v1 - v0 + g;
};
WAR.marches = function (G, s, o) {   // the best marches, best first; o: {only, lead, nat, moved}
  o = o || {}; var key = 'm' + (o.only || '') + (o.lead ? 1 : 0) + (o.nat || '') + (o.d ? 'd' + o.d.n : ''), out = []; if (WAR.memo[key]) return WAR.memo[key];
  armiesOf(G, s).forEach(function (r) { if (o.only && r !== o.only || o.nat && !G.A[r][o.nat]) return; moveArmyTargets(G, s, r, o.lead, o.d).forEach(function (to) { splits(G, s, r, partFor(G, free4(G, r, o.d), to), o.lead).forEach(function (q) { out.push({ from: r, to: to, u: q.u, cs: q.cs, v: WAR.march(G, s, r, to, q.u) }); }); }); });
  return WAR.memo[key] = out.sort(function (a, b) { return b.v - a.v; });
};
// ---------------------------------------------------------------- odds: 240 fights with their own dice (never the game's), remembered by their numbers
WAR.fight = function (A, D, n1, n2, storm, C) {   // A, D = [regular, elite, leaders, extra dice]; storm = one round, one more for each elite that steps down (2 = one round only); C = what the cards do in the first round (cardOps)
  var key = A.join() + '|' + D.join() + '|' + n1 + n2 + (storm ? 's' : '') + (C ? JSON.stringify(C) : ''), m = WAR.odd[key]; if (m) return m;
  var q = 7, i, rnd = function () { q = (q * 48271) % 2147483647; return q % 6 + 1; }; for (i = 0; i < key.length; i++) q = (q * 31 + key.charCodeAt(i)) % 2147483647; q = q || 1;
  var roll = function (x, need) { var n = Math.min(5, x[0] + x[1] + (x[3] || 0)), l = Math.min(5, x[2]), h = 0; while (n-- > 0) { var ok = rnd() >= need; if (!ok && l > 0) { l--; ok = rnd() >= need; } if (ok) h++; } return h; };
  var carded = function (x, c, need) { return roll([x[0], x[1], c.nolead ? 0 : c.reroll ? 5 : x[2] + c.lead, (x[3] || 0) + c.dice], Math.max(2, need - c.plus + c.minus)); };
  var hit = function (x, h) { while (h-- > 0) if (x[0] > 0) x[0]--; else if (x[1] > 0) { x[1]--; x[0]++; } }, N = C ? 1200 : 240, win = 0, la = 0, ld = 0, ua = A[0] + A[1], ud = D[0] + D[1];
  for (i = 0; i < N; i++) {
    var a = A.slice(), d = D.slice(), k = 0;
    while (k++ < 12) { var ha, hd; if (C && k === 1) { ha = carded(a, C.att, C.att.siege ? 5 : n1); hd = carded(d, C.def, 5); var sa = Math.max(0, hd + C.def.hit - C.att.shield); hd = sa; ha = Math.max(0, ha + C.att.hit - C.def.shield); } else { ha = roll(a, k === 1 ? n1 : n2); hd = roll(d, 5); } hit(a, hd); hit(d, ha); var na = a[0] + a[1], nd = d[0] + d[1]; if (!na || !nd || C && k === 1 && (C.att.stop || C.def.stop)) break; if (storm) { if (storm !== 2 && a[1] > 0 && na > nd) { a[1]--; a[0]++; } else break; } else if (na < nd * 0.6) break; }
    if (!(d[0] + d[1]) && a[0] + a[1]) win++; la += ua - a[0] - a[1]; ld += ud - d[0] - d[1];
  }
  return WAR.odd[key] = { p: win / N, la: la / N, ld: ld / N, ua: ua, ud: ud };
};
WAR.side = function (G, rid, a, side, warOnly) {
  var x = [0, 0, 0, 0]; for (var n in a || {}) { if (!warOnly || G.pol[n].s === 0) { x[0] += a[n][0]; x[1] += a[n][1]; } if (!warOnly || G.pol[n].s === 0 || n === 'pt') x[2] += a[n][2]; }
  charsAt(G, rid, side).forEach(function (c) { x[2] += CHARS[c].ld; if (c === 'orrin' || c === 'kestrel' || c === 'queen') x[3] = 1; }); x[2] = Math.min(5, x[2]); return x;
};
WAR.odds = function (G, s, from, to) {   // an attack from the board as it lies: {p, la, ld, ua, ud, siege, walls}
  var siege = from === to, def = siege ? G.IN[to] : G.A[to], held = controller(G, to) !== s, set = REG[to].set; if (siege && !(def && armySide(def) !== s)) { siege = 0; }
  if (from === to && !siege) { var so = WAR.fight(WAR.side(G, to, G.IN[to], s, 1), WAR.side(G, to, G.A[to], other(s)), 5, 5); return Object.assign({ siege: false, walls: false }, so); }
  var o = WAR.fight(WAR.side(G, from, G.A[from], s, 1), WAR.side(G, to, def, other(s)), siege || set === 'city' || set === 'fort' ? 6 : 5, siege ? 6 : 5, siege);
  return Object.assign({ siege: siege, walls: !siege && held && set === 'strong' && !inAt(G, to) }, o);
};
WAR.attack = function (G, s, from, to) {   // the worth of an attack
  var k = 'a' + from + to; if (WAR.memo[k] != null) return WAR.memo[k]; var o = WAR.odds(G, s, from, to), U = WAR.W.unit, pts = VP[REG[to].set] && controller(G, to) !== s ? WAR.point(to) * WAR.bonus(G, s, to) * WAR.mul(G, s, 'off') : 0;
  var v = o.ld * U[other(s)] - o.la * U[s]; if (o.siege) v += pts * (o.p + 0.55 * (1 - o.p) * Math.min(1, o.ld / Math.max(1, o.ud))); else if (o.walls) v += pts * o.p * WAR.W.walls; else v += pts * o.p + (isSettle(to) && !pts ? 0.1 * o.p : 0);
  if (from !== to && armyAt(G, to, other(s))) {   // the danger that goes away with that army
    var near = [to].concat(REG[to].adj, RING2[to]).filter(function (r, i, a) { return a.indexOf(r) === i && VP[REG[r].set] && controller(G, r) === s; }), sum = function () { return near.reduce(function (t, r) { return t + WAR.danger(G, s, r); }, 0); }, ch = {}; ch[to] = {};
    if (near.length) v += (sum() - WAR.swap(G, ch, sum)) * o.p * 0.7;
  }
  return WAR.memo[k] = v;
};
WAR.bestAttack = function (G, s, op) { var b = null; attackers(G, s, op || {}).forEach(function (r) { attackTargets(G, s, r).forEach(function (to) { var v = WAR.attack(G, s, r, to); if (!b || v > b.v) b = { from: r, to: to, v: v }; }); }); return b; };
// ---------------------------------------------------------------- nations, troops, heroes, the relic, cards
WAR.nation = function (G, n) {   // what a nation adds the day it goes to war
  var k = 'n' + n; if (WAR.memo[k] != null) return WAR.memo[k]; var s = natSide(n), p = G.pol[n].s, t = 0; if (!p) return WAR.memo[k] = 0;
  var sum = function () { var x = 0, m = 0; Object.keys(G.A).forEach(function (r) { if (!G.A[r][n]) return; var v = WAR.army(G, s, r, G.A[r]); x += v; if (v > m) m = v; }); return m + (x - m) * 0.3; }, a = sum(); G.pol[n].s = 0; t = sum() - a; G.pol[n].s = p;
  WAR.SPOTS.forEach(function (r) { if (REG[r].nat === n) t += WAR.danger(G, s, r) * 0.35; }); return WAR.memo[k] = t + 0.5;
};
WAR.call = function (G, n) { var p = G.pol[n]; return WAR.nation(G, n) * (p.s === 1 ? 1 : p.s === 2 ? 0.62 : 0.42) * (p.a || p.s > 1 && natSide(n) === 'G' ? 1 : 0.4) * WAR.W.pol * 1.7 * WAR.mul(G, natSide(n), 'off'); };
WAR.raise1 = function (G, s, rid, k, n) {   // one troop more at this place
  n = n || REG[rid].nat; var a = G.A[rid] && armySide(G.A[rid]) === s ? G.A[rid] : null, b = {}, m; for (m in a || {}) b[m] = a[m].slice(); b[n] = b[n] || [0, 0, 0]; b[n][k === 'r' ? 0 : k === 'e' ? 1 : 2]++;
  var v0 = (a ? WAR.army(G, s, rid, a) : 0) - WAR.danger(G, s, rid), ch = {}, d = WAR._d; ch[rid] = b; return WAR.swap(G, ch, function () { WAR._d = d; return WAR.army(G, s, rid, b) - WAR.danger(G, s, rid); }) - v0 + (k === 'e' ? 0.3 : k === 'r' ? 0.17 : 0.1);
};
WAR.raise = function (G, s, evt, d) {   // the best muster: {v, k}
  var best = { v: -1 }; ['e', 'r', 'l'].forEach(function (k) { var x = recruitSpots(G, s, k, evt).map(function (r) { return WAR.raise1(G, s, r, k); }).sort(function (a, b) { return b - a; }), v = (x[0] || 0) + (k === 'e' ? 0 : x[1] || 0); v *= WAR.W.raise[s]; if (x.length && v > best.v) best = { v: v, k: k }; }); return best;
};
WAR.taint = function (G) { return WAR.W.taint * (0.75 + G.F.taint / 12); };
WAR.walk = function (G, free) {
  var F = G.F, W = WAR.W, m = WAR.mul(G, 'D', 'step'); if (F.road >= 0) return 2.2 * m; if (gateDist(F.loc) - F.prog <= 0) return -2;
  return W.step * m * (1 + Math.max(0, 5 - gateDist(F.loc) + F.prog) * 0.05) - riskOfMove(G) * (1.75 * WAR.taint(G) + 0.35) + (free ? 0.15 : 0);
};
WAR.post = function (G, c, to) {   // what a hero does at a place
  if (to === 'F' || !REG[to]) return 0; var v = 0, n = REG[to].nat, h = dawnHold(G, to), a = armyAt(G, to, 'D'); if (h && !G.pol[n].a && (!CHARS[c].nat || CHARS[c].nat === n)) v += 0.5 + WAR.nation(G, n) * 0.35;
  if (c === 'kestrel' && G.C.queen === 'out' && ['citadel', 'seawatch', 'brinemouth'].indexOf(to) >= 0 && controller(G, to) === 'D') v += 1.5; if (c === 'orrin' && G.C.kindled === 'out') v += 0.9; if (a) v += Math.min(6, WAR.st(G, a)) * 0.05; else if (!h) v -= 0.3; return v;
};
WAR.send = function (G) { var cs = companions(G), b = null; if (cs.length < 3) return { v: -1 }; cs.forEach(function (c) { sepTargets(G, [c]).forEach(function (to) { var v = WAR.post(G, c, to) - 0.45 - (6 - cs.length) * 0.12 - (c === guideOf(G) ? 0.35 : 0); if (!b || v > b.v) b = { v: v, c: c, to: to }; }); }); return b || { v: -1 }; };
WAR.moveHero = function (G, done) { var b = null; COMPANIONS.concat(['queen', 'kindled']).forEach(function (c) { if (!isOnMap(G, c) || done && done.indexOf(c) >= 0) return; var v0 = WAR.post(G, c, G.C[c]); charTargets(G, c).forEach(function (to) { var v = WAR.post(G, c, to) - v0; if (!b || v > b.v) b = { v: v, c: c, to: to }; }); }); return b || { v: -1 }; };
WAR.wraith = function (G) { var F = G.F; return F.road < 0 && F.hid && riderRegions(G).indexOf(F.loc) < 0 ? 0.25 + 0.22 * G.hb.g : 0.1; };
WAR.card = function (G, s, cid) {
  var c = CARD[cid], F = G.F, v = c.tab ? 0.6 : 0, t = WAR.taint(G), x;
  c.eff.forEach(function (o) {
    switch (o.o) {
      case 'cmove': v += WAR.walk(G, 1); break; case 'hide': v += F.hid ? 0 : WAR.W.hide; break; case 'heal': v += Math.min(o.n, F.taint) * t; break; case 'taint': v += t * 1.1; break; case 'tile': v += WAR.W.tile; break; case 'hunttile': v += 1.4 * t; break; case 'reveal': v += 0.8; break;
      case 'draw': v += 0.42; break; case 'discardOpp': v += 0.35 * o.n; break; case 'kill': v += 0.8; break; case 'killLone': v += 0.8; break; case 'pol': x = WAR.nation(G, o.nat); v += (o.n && G.pol[o.nat].s ? WAR.call(G, o.nat) : 0) + (o.wake && !G.pol[o.nat].a ? 0.2 + x * 0.25 : 0); break;
      case 'polAny': v += 1.1; break; case 'wakeAny': v += 0.6; break; case 'charmove': v += Math.max(0, WAR.moveHero(G).v); break; case 'nzmove': v += WAR.wraith(G); break;
      case 'move': x = WAR.marches(G, s, { nat: o.nat }); v += Math.max(0, x[0] ? x[0].v : 0) + (o.n > 1 && x[1] ? Math.max(0, x[1].v) * 0.6 : 0); break; case 'attack': x = WAR.bestAttack(G, s, o); v += x ? x.v : -1; break; case 'sortie': v += 0.3; break;
      case 'rec': (o.at || []).slice(0, o.u.length).forEach(function (r) { v += controller(G, r) === s && !armyAt(G, r, other(s)) ? WAR.raise1(G, s, r, o.u[0], o.nat) * (o.at.length === 1 || o.same ? o.u.length : 1) * 0.9 : 0; }); break;
      case 'recWar': v += 0.5; break; case 'recHere': case 'recComp': v += 0.5; break; case 'recRiders': v += 0.4; break; case 'hitsNear': case 'hitsNearG': case 'hitsIn': case 'hitsRider': case 'hitsDawnNear': v += WAR.W.unit[other(s)] * 1.6 + 0.1; break;
    }
  });
  return v - 0.22;
};
WAR.keep = function (G, s, cid) { return WAR.card(G, s, cid) + (cardPre(G, s, CARD[cid]) ? 0.2 : 0); };
WAR.score = function (G, s, m) {   // one die action
  var x;
  switch (m.a) {
    case 'skip': return -0.3; case 'cmove': return WAR.walk(G); case 'chide': return WAR.W.hide * WAR.mul(G, 'D', 'step') * (left(G, 'D') > 1 || G.F.road >= 0 ? 1 : 0.8) + (G.F.road >= 0 ? 0.6 : 0); case 'csep': return WAR.send(G).v; case 'charmove': return WAR.moveHero(G).v; case 'nzmove': return WAR.wraith(G);
    case 'dip': return WAR.call(G, m.n); case 'recruit': return (WAR.memo.raise = WAR.memo.raise || WAR.raise(G, s)).v; case 'minion': return WAR.W.die; case 'hero': return WAR.W.die + 0.3; case 'draw': return WAR.W.draw - G.hand[s].length * 0.07; case 'card': x = 'c' + m.c; return WAR.memo[x] != null ? WAR.memo[x] : WAR.memo[x] = WAR.card(G, s, m.c);
    case 'amove': case 'lmove': x = WAR.marches(G, s, m.a === 'lmove' ? { only: m.from, lead: 1 } : {}); return x[0] ? x[0].v + (m.a === 'amove' && x[1] ? Math.max(0, x.filter(function (y) { return y.from !== x[0].from; }).slice(0, 1).reduce(function (t, y) { return t + y.v; }, 0)) * 0.6 : 0) : -1;
    case 'attack': case 'lattack': return Math.max.apply(null, attackTargets(G, s, m.from, m.a === 'lattack').map(function (to) { return WAR.attack(G, s, m.from, to); })); case 'sortie': return WAR.attack(G, s, m.from, m.from);
  }
  return 0;
};
WAR.fresh = function () { WAR.memo = {}; WAR._d = null; WAR._p = null; };
WAR.rank = function (G, s, ms) { WAR.fresh(); return ms.filter(function (m) { return m.t === 'die'; }).map(function (m) { return { m: m, v: WAR.score(G, s, m) - (m.as ? 0.12 : 0) }; }).sort(function (a, b) { return b.v - a.v; }); };
WAR.lamp = function (G, s, ms, R) {   // a lamp pays when my poorest die becomes much better
  var L = ms.filter(function (m) { return m.t === 'lamp'; }); if (!L.length) return null; var per = {}; R.forEach(function (x) { if (per[x.m.i] == null || x.v > per[x.m.i]) per[x.m.i] = x.v; }); var low = Object.keys(per).sort(function (a, b) { return per[a] - per[b]; })[0], f0 = G.dice[s][low], best = null;
  L.forEach(function (m) { if (String(m.i) !== low) return; if (m.f === 'Y') { var y = G.F.road < 0 && WAR.plan(G, 'G') === 'hunt' && G.hb.g < 4 ? 0.7 : 0; if (!best || y > best.v) best = { m: m, v: y }; return; } G.dice[s][low] = m.f; dieActions(G, s, +low).forEach(function (a) { var v = WAR.score(G, s, a); if (!best || v > best.v) best = { m: m, v: v }; }); G.dice[s][low] = f0; });
  return best && best.v - per[low] > WAR.W.lamp ? best.m : null;
};
// ---------------------------------------------------------------- the Court's plan for the round: one front, or the relic
WAR.front = function (G, k) { return WAR.FRONTS[k].reduce(function (t, r) { if (controller(G, r) === 'G') return t; var b = 0, d = WAR.def(G, r); Object.keys(G.A).forEach(function (x) { if (armySide(G.A[x]) !== 'G' || DIST[x][r] > 6) return; b = Math.max(b, WAR.f(WAR.st(G, G.A[x]) / d) * Math.pow(0.78, DIST[x][r])); }); return t + VP[REG[r].set] * b; }, 0); };
WAR.think = function (G) {
  var P = G.plan = G.plan || {}, old = P.G && P.G.k, v = {}, best = '', F = G.F, done = F.road >= 0 ? 0.6 + F.road * 0.1 : 1 - Math.min(1, Math.max(0, gateDist(F.loc) - F.prog) / 7);
  for (var k in WAR.FRONTS) v[k] = WAR.front(G, k); v.hunt = WAR.W.hunt * Math.pow(0.5 * F.taint / 12 + 0.55 * done, 1.3); if (old) v[old] *= WAR.W.loyal; for (k in v) if (!best || v[k] > v[best]) best = k;
  if (best !== old) P.G = { k: best, t: G.turn, from: old || '', why: best === 'hunt' ? 'relic' : old && old !== 'hunt' && WAR.FRONTS[old].every(function (r) { return controller(G, r) === 'G'; }) ? 'taken' : 'better' };
};
WAR.aim = function (G) {   // the Empire's one target: the Court's place it can take soonest
  var b = null, bv = 0, P = G.plan = G.plan || {}; WAR.SPOTS.forEach(function (r) { if (controller(G, r) !== 'G') return; var d = WAR.def(G, r), v = 0; armiesOf(G, 'D').forEach(function (x) { if (DIST[x][r] <= 5) v += WAR.f(WAR.st(G, G.A[x]) / d) * Math.pow(0.7, DIST[x][r]); }); v *= WAR.point(r) * (P.D && P.D.at === r ? 1.2 : 1); if (v > bv) { bv = v; b = r; } }); P.D = P.D || { k: 'mix' }; P.D.at = b;
};
// ---------------------------------------------------------------- questions inside a move
WAR.here = function (G, B, s, card, once) { var ar = bArmies(G, B), A = WAR.side(G, B.siege || B.sortie ? B.to : B.from, ar.att, B.as, !B.evt), D = WAR.side(G, B.to, ar.def, B.ds); var first = !B.siege && !B.sortie && B.round < 2 && !/cont|retreat|cas/.test(B.stage) && /^(city|fort)$/.test(REG[B.to].set), C = null;
  if (card !== undefined) { C = {}; if (card) C[s === B.as ? 'att' : 'def'] = card; C = cardOps(G, { as: B.as, ds: B.ds, round: /cont|retreat/.test(B.stage) ? B.round + 1 : 1, cards: C }); } return WAR.fight(A, D, B.siege || first ? 6 : 5, B.siege ? 6 : 5, B.siege && once ? 2 : B.siege, C); };   // the odds of the battle from here; card (or null) = what side s plays in the next round: the finer count for the screen
WAR.storm = function (G, s, from, to, la) {   // after a won field battle the defenders may hold the walls (five at most): what the throw of one storm would do
  var A = WAR.side(G, from, G.A[from], s, 1), D = WAR.side(G, to, G.A[to], other(s)), n = Math.round(la || 0); while (n-- > 0 && A[0] + A[1] > 1) if (A[0]) A[0]--; else { A[1]--; A[0]++; }
  D[1] = Math.min(5, D[1]); D[0] = Math.min(5 - D[1], D[0]); return WAR.fight(A, D, 6, 6, 2);
};
WAR.battle = function (G, s, ms, L) {
  var B = G.pend.d, o = WAR.here(G, B), pts = VP[REG[B.to].set] || 0, ar = bArmies(G, B), me = units(s === B.as ? ar.att : ar.def), foe = units(s === B.as ? ar.def : ar.att);
  switch (B.stage) {
    case 'choose': return { t: o.p > 0.4 || foe > me ? 'walls' : 'field' };
    case 'acard': case 'dcard': var cards = ms.filter(function (m) { return m.c; }); if (!cards.length || L === 'easy' && aiRand(G) < 0.5 || !(pts || Math.min(me, foe) > 1)) return { t: 'bcard', c: null };
      var w = { hit: 2, cancel: 1.2, shield: 1.4, plus: 1.6, dice: 1.2, reroll: 1.3, lead: 0.8, minus: 1.4, nolead: 0.8, charge: 1.2, stop: s === B.ds && o.p > 0.5 ? 2.2 : -2, siege: 2.4 }; cards.forEach(function (m) { m._v = (w[CARD[m.c].cb.op] || 0) * (pts ? 0.75 : 0.45) - Math.max(0, WAR.keep(G, s, m.c)); }); cards.sort(function (a, b) { return b._v - a._v; }); return cards[0]._v > 0.25 ? { t: 'bcard', c: cards[0].c } : { t: 'bcard', c: null };
    case 'cont': return { t: me > 0 && B.round < 12 && (o.p > (pts ? 0.33 : 0.45) || foe <= 1 && me > 1) ? 'cont' : 'cease' };
    case 'retreat': var rt = ms.filter(function (m) { return m.t === 'retreat'; }), wl = ms.some(function (m) { return m.t === 'walls'; }); if (wl && o.p > 0.4) return { t: 'walls' }; if (!pts && o.p > 0.7 && rt.length) { WAR.fresh(); return rt.map(function (m) { var a = WAR.st(G, ar.def, 1); return { m: m, v: (armyAt(G, m.to, s) ? 1 : 0) + (dawnHold(G, m.to) ? 1 : 0) - adj(m.to).filter(function (x) { return armyAt(G, x, other(s)); }).length * 0.4 + a * 0 }; }).sort(function (a, b) { return b.v - a.v; })[0].m; } return { t: 'stand' };
    case 'cas': return casPick(ms); case 'extend': return me > foe && foe <= 2 && o.p > 0.2 && ms.filter(function (m) { return m.t === 'extend'; })[0] || { t: 'stop' };
    case 'advance': if (inAt(G, B.to) && armySide(G.IN[B.to]) !== s) return { t: me < units(G.IN[B.to]) ? 'stay' : 'adv' }; WAR.fresh(); var ba = null, bv = 0; if (!canEnter(G, s, B.to)) return { t: 'stay' };
      ms.forEach(function (m) { if (m.t !== 'adv') return; var v = WAR.march(G, s, B.from, B.to, m.u || copyArmy(G.A[B.from])); if (v > bv) { bv = v; ba = m; } }); return ba || { t: 'stay' };
  }
  return ms[0];
};
WAR.pend = function (G, s, ms, L) {
  var p = G.pend, d = p.d, F = G.F, by = function (f) { var b = null, bv = -1e9; ms.forEach(function (m) { var v = f(m) + WAR.noise(G, L) * 0.4; if (v > bv) { bv = v; b = m; } }); return b; }, x, end = function (t) { return ms.filter(function (m) { return m.t === t; })[0]; }; WAR.fresh();
  switch (p.h) {
    case 'guide': return ms[0]; case 'trim': return trimPick(ms);
    case 'discard': return by(function (m) { return -WAR.keep(G, s, m.c); });
    case 'damage': var ab = ms.filter(function (m) { return m.t === 'absorb'; }), g = ab.filter(function (m) { return m.c !== 'random'; })[0]; if (ab.length && (F.taint + d.dmg >= 9 || d.dmg >= 2 && F.taint + d.dmg >= 4)) return g && (CHARS[g.c].lv <= d.dmg || F.taint + d.dmg >= 11) ? g : ab[ab.length - 1]; return { t: 'taint' };   // the heroes are there to spare the bearer
    case 'reveal': x = strongPath(G, F.loc, F.prog); return by(function (m) { return -gateDist(m.to) - (x[m.to] || 0) * 1.6 - (armyAt(G, m.to, 'G') ? 0.4 : 0); });
    case 'sep': x = WAR.send(G); return ms.filter(function (m) { return m.cs.length === 1 && m.cs[0] === x.c && m.to === x.to; })[0] || ms[0];
    case 'charmove': x = WAR.moveHero(G, d.done); return x.v > 0.05 && ms.filter(function (m) { return m.t === 'cm' && m.c === x.c && m.to === x.to; })[0] || end('cmdone') || ms[0];
    case 'nzmove': if (F.road < 0 && riderRegions(G).indexOf(F.loc) < 0) { x = ms.filter(function (m) { return m.t === 'nz' && m.to === F.loc; })[0]; if (x) return x; } x = ms.filter(function (m) { return m.t === 'nz' && armyAt(G, m.to, 'G') && !armyAt(G, m.from, 'G') && m.from !== F.loc && !ridersAt(G, m.to); })[0]; return x || end('nzdone') || ms[0];
    case 'amove': x = WAR.marches(G, s, { only: d.only, lead: d.lead, nat: d.nat, d: d.n ? d : null }); x = x[0]; if (x && (x.v > 0.04 || !end('mvdone'))) { x = ms.filter(function (m) { return m.from === x.from && m.to === x.to && JSON.stringify(m.u) === JSON.stringify(x.u); })[0]; if (x) return x; } return end('mvdone') || ms[0];
    case 'recruit': x = WAR.raise(G, s, d.evt); return by(function (m) { return m.t === 'recdone' ? 0 : WAR.raise1(G, s, m.rid, m.k) + (!d.got.length && m.k === x.k ? 5 : 0); });
    case 'attack': return by(function (m) { return m.t === 'cancel' ? -50 : WAR.attack(G, s, d.from, m.to) - (m.u ? 5 : 0); });
    case 'battle': return WAR.battle(G, s, ms, L);
    case 'effect': return by(function (m) {
      switch (m.t) { case 'eskip': return 0; case 'eatk': return 1 + WAR.attack(G, s, m.from, m.to); case 'mv': return WAR.march(G, s, m.from, m.to, m.u); case 'erec': case 'rec': return m.rid && m.k ? WAR.raise1(G, s, m.rid, m.k, m.n || m.nat) : 1; case 'epol': return 0.5 + WAR.call(G, m.n); case 'ewake': return 0.5 + WAR.nation(G, m.n); case 'ehit': var r = String(m.r).replace('in:', ''); return 0.5 + (VP[REG[r].set] || 0) * 0.3 - units(G.A[r]) * 0.02; case 'cm': return WAR.post(G, m.c, m.to) - WAR.post(G, m.c, G.C[m.c]); case 'esortie': return 0.3; }
      return 0.1; });
  }
  return ms[0];
};
WAR.noise = function (G, L) { return (aiRand(G) - 0.5) * 2 * WAR.W.noise[L]; };
WAR.pick = function (G, s, ms, L) {
  var F = G.F; if (G.pend) return WAR.pend(G, s, ms, L);
  if (G.phase === 'company') {
    WAR.aim(G); var road = ms.filter(function (m) { return m.t === 'road'; })[0], now = gateDist(F.loc) - F.prog, dc = ms.filter(function (m) { return m.t === 'declare'; }), rest = F.taint >= 3 && dc.filter(function (m) { return dawnHold(G, m.to) && gateDist(m.to) <= Math.max(0, now) + 1; }).sort(function (a, b) { return gateDist(a.to) - gateDist(b.to); })[0];
    if (road && (F.taint <= 9 || !rest)) return road; if (now > 0 && rest) return rest; if (now <= 0 && !road) { var g = dc.filter(function (m) { return gateDist(m.to) === 0; })[0]; if (g) return g; } return { t: 'cdone' };
  }
  if (G.phase === 'hunt') {
    WAR.think(G); var hr = huntRange(G), n = diceCount(G, 'G'), want = F.road >= 0 ? 3 : WAR.plan(G, 'G') === 'hunt' ? 4 : F.taint >= 7 || gateDist(F.loc) - F.prog <= 2 ? 3 : 2; if (L === 'easy') want--; return { t: 'hunt', n: Math.max(hr[0], Math.min(hr[1], Math.floor(n / 2), want)) };
  }
  var R = WAR.rank(G, s, ms), lamp = L === 'easy' ? null : WAR.lamp(G, s, ms, R); if (lamp) return lamp; R.forEach(function (x) { x.v += WAR.noise(G, L); }); var ps = ms.filter(function (m) { return m.t === 'pass'; })[0]; if (ps) R.push({ m: ps, v: 0.12 });
  R.sort(function (a, b) { return b.v - a.v; }); return L === 'hard' && !WAR.deep && aiRand(G) < WAR.AH.often ? WAR.ahead(G, s, R) : R[0].m;
};
WAR.AH = { often: 0.3, n: 2, k: 4, gap: 1.2, turns: 1 };
WAR.ahead = function (G, s, R) {   // the hard player tries his best few moves on copies, to the end of the next round; the other hand, the decks and all dice to come are dealt anew, so he knows no more than a person
  var top = [], seen = {}, A = WAR.AH; R.forEach(function (x) { var k = JSON.stringify(Object.assign({}, x.m, { i: 0 })); if (!seen[k] && top.length < A.n && x.v > R[0].v - A.gap) { seen[k] = 1; top.push(x); } }); if (top.length < 2) return R[0].m;
  var o = other(s), sd = AI.s, best = null, lv = AI._lv; WAR.deep = 1;
  try { top.forEach(function (x) {
    var t = 0; for (var j = 0; j < A.k; j++) {
      var c = aiClone(G), n = 0; c.rs = (sd * 31 + j * 7919) | 0; ['C', 'S'].forEach(function (d) { var h = c.hand[o].filter(function (q) { return CARD[q].deck === o + d; }), p = shuffleG(c, c.deck[o + d].concat(h)); c.hand[o] = c.hand[o].filter(function (q) { return h.indexOf(q) < 0; }).concat(p.splice(0, h.length)); c.deck[o + d] = p; shuffleG(c, c.deck[s + d]); }); AI.s = 77 + j * 13;
      performMove(c, x.m); while (!c.win && c.turn <= G.turn + A.turns && n++ < 260) performMove(c, AI.move(c, 'normal')); t += c.win ? c.win.side === s ? 1.5 : -1.5 : race(c, s) - race(c, o);
    } t = t / A.k + x.v * 0.03; if (!best || t > best.t) best = { t: t, m: x.m };
  }); } finally { WAR.deep = 0; AI.s = sd; AI._lv = lv; WAR.fresh(); } return best.m;
};
// ---------------------------------------------------------------- the situation for a person: what threatens, two or three plans with gain and risk (never ranked), advice only when asked
WAR.pc = function (x) { return Math.max(1, Math.min(99, Math.round(x * 100))) + ' in 100'; };
WAR.threats = function (G, s) {   // enemy armies that can strike a place of mine worth points with their next march: [{from, to, p, vp}], worst first
  var o = other(s), out = []; WAR.SPOTS.forEach(function (r) { if (controller(G, r) !== s) return; var b = null; if (inAt(G, r) && armySide(G.IN[r]) === s) { if (armyAt(G, r, o)) b = { from: r, to: r, p: WAR.odds(G, o, r, r).p }; }
    else adj(r).forEach(function (x) { if (!canAttackFrom(G, o, x)) return; var p = armyAt(G, r, s) ? WAR.odds(G, o, x, r).p : 1; if (!b || p > b.p) b = { from: x, to: r, p: p }; }); if (b && b.p >= 0.15) { b.vp = VP[REG[r].set]; out.push(b); } });
  return out.sort(function (a, b) { return b.p * b.vp - a.p * a.vp; });
};
WAR.PLAN_TEXT = { hunt: 'Hunts the relic', au: 'Marches on the Golden City', va: 'Marches on the Thrakans', west: 'Marches on the west', north: 'Marches on the north', relic: 'Slips the relic to the Furnace', war: 'Strikes at your strongholds', mix: 'Walks and strikes' };
WAR.plans = function (G, s, ms) {
  ms = (ms || validMoves(G)).filter(function (m) { return m.t === 'die' && m.a !== 'skip'; }); WAR.fresh(); var out = [], F = G.F, n = function (r) { return REG[r].n; }, u = function (r) { var a = armyAt(G, r, other(s)) || inAt(G, r); return a ? units(a) : 0; };
  var pick = function (f) { return ms.filter(f); }, dice = function (l) { return l.map(function (m) { return m.i; }).filter(function (x, i, a) { return a.indexOf(x) === i; }); }, plain = function (l) { return l.slice().sort(function (a, b) { return 'XCAMEW'.indexOf(G.dice[s][a.i]) - 'XCAMEW'.indexOf(G.dice[s][b.i]); })[0]; }, add = function (o) { out.push(o); };
  var walk = pick(function (m) { return m.a === 'cmove' || m.a === 'chide'; }), T = WAR.threats(G, s), M = WAR.marches(G, s), lead = pick(function (m) { return m.a === 'lmove'; }), army = pick(function (m) { return m.a === 'amove'; }), goer = function (x) { return army.concat(lead.filter(function (m) { return m.from === x.from; })); };
  if (walk.length && (walk[0].a === 'chide' || F.road >= 0 || gateDist(F.loc) - F.prog > 0)) {   // at the gate a further step gains nothing
    var d = dice(walk), r1 = riskOfMove(G), hb = G.hb.d; G.hb.d++; var r2 = riskOfMove(G); G.hb.d = hb; var hide = walk[0].a === 'chide', left0 = F.road >= 0 ? ROAD_STEPS - F.road : ROAD_STEPS + Math.max(0, gateDist(F.loc) - F.prog);
    add({ k: 'relic', v: 9, t: hide ? 'Hide the relic' : F.road >= 0 ? 'Climb the Furnace Road' : 'Slip the relic on', gain: hide ? 'Then it can walk again' : left0 + (left0 === 1 ? ' step' : ' steps') + ' to go, you can walk ' + Math.min(d.length, left0), risk: hide ? 'Costs one die' : F.road >= 0 ? 'A tile is drawn at every step' : r1 ? 'Found ' + WAR.pc(r1) + (d.length > 1 ? ', then ' + Math.round(r2 * 100) : '') : 'No die hunts it now', dice: d, steps: [{ k: hide ? 'hide' : 'walk', m: plain(walk) }] });
  }
  var hold = null; T.slice(0, 4).forEach(function (t) {   // the place in most danger that one action helps
    if (t.from === t.to) return; var a = G.A[t.to], have = armyAt(G, t.to, s) ? units(a) : 0, tryA = function (b) { var ch = {}; ch[t.to] = b; return WAR.swap(G, ch, function () { return WAR.odds(G, other(s), t.from, t.to).p; }); }, put = function (p, st, k, l) { var v = (t.p - p) * t.vp * (s === 'D' ? 1 : 2.5); if (t.p - p >= 0.08 && (!hold || v > hold.v)) hold = { v: v, t: t, p: p, st: st, now: have, k: k, l: l }; };
    M.forEach(function (x) { if (x.to !== t.to) return; var l = goer(x); if (!l.length) return; var b = {}, q; for (q in a || {}) b[q] = a[q].slice(); for (q in x.u) { b[q] = b[q] || [0, 0, 0]; for (var i = 0; i < 3; i++) b[q][i] += x.u[q][i]; } put(tryA(b), { k: 'march', m: plain(l), from: x.from, to: x.to, u: x.u }, have + units(x.u), l); });
    var rc = pick(function (m) { return m.a === 'recruit'; }); if (rc.length) ['e', 'r'].forEach(function (k) { if (recruitSpots(G, s, k).indexOf(t.to) < 0) return; var b = {}, q; for (q in a || {}) b[q] = a[q].slice(); q = REG[t.to].nat; b[q] = b[q] || [0, 0, 0]; b[q][k === 'r' ? 0 : 1]++; put(tryA(b), { k: 'raise', m: plain(rc), to: t.to, u: k }, have + 1, rc); });
  });
  if (hold) add({ k: 'hold', v: 2 + hold.v, t: 'Hold ' + n(hold.t.to), gain: hold.k + (hold.k === 1 ? ' defender' : ' defenders') + ' instead of ' + hold.now, risk: 'They win ' + WAR.pc(hold.t.p) + ' now, ' + Math.max(1, Math.round(hold.p * 100)) + ' after', dice: dice(hold.l), steps: [hold.st] });
  var at = []; pick(function (m) { return m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie'; }).forEach(function (m) { (m.a === 'sortie' ? [m.from] : attackTargets(G, s, m.from, m.a === 'lattack')).forEach(function (to) { var e = at.filter(function (x) { return x.from === m.from && x.to === to; })[0]; if (e) e.l.push(m); else at.push({ from: m.from, to: to, l: [m], v: WAR.attack(G, s, m.from, to) }); }); });
  at.sort(function (a, b) { return b.v - a.v; }); var seen = {}, hits = at.filter(function (x) { if (x.v < 0.12 || seen[x.to] || WAR.odds(G, s, x.from, x.to).p < 0.2) return false; seen[x.to] = 1; return true; }).slice(0, s === 'G' ? 2 : 1);
  hits.forEach(function (x, i) { var o = WAR.odds(G, s, x.from, x.to), pts = VP[REG[x.to].set] && controller(G, x.to) !== s ? VP[REG[x.to].set] : 0; add({ k: i ? 'strike2' : 'strike', v: 1.5 + x.v, t: (o.siege ? 'Storm ' : 'Strike ') + n(x.to), gain: pts ? pts + (pts === 1 ? ' point' : ' points') + (o.walls ? ' once the walls fall, you have ' : ', you have ') + vpOf(G, s) + ' of ' + VPWIN[s] : 'Breaks the army of ' + o.ud + ' there', risk: o.walls ? 'Field ' + WAR.pc(o.p) + ', then the walls ' + Math.max(1, Math.min(99, Math.round(WAR.storm(G, s, x.from, x.to, o.la).p * 100))) : (o.siege ? 'Your throw breaks in ' + WAR.pc(WAR.here(G, { as: s, ds: other(s), from: x.from, to: x.to, siege: true, stage: '' }, s, null, 1).p) : 'You win ' + WAR.pc(o.p)) + ', costs about ' + Math.round(o.la), dice: dice(x.l), steps: [{ k: 'attack', m: plain(x.l), from: x.from, to: x.to }] }); });
  if (hits.length < 1) { var g = M.filter(function (x) { return x.v > 0.05 && goer(x).length && natsIn(G.A[x.from]).some(function (q) { return atWar(G, q); }) && !(hold && hold.st.to === x.to); })[0]; if (g) { var tg = WAR.SPOTS.filter(function (r) { return controller(G, r) !== s; }).sort(function (a, b) { return DIST[g.to][a] - DIST[g.to][b] || VP[REG[b].set] - VP[REG[a].set]; })[0], dd = tg ? DIST[g.to][tg] : 9, free = dd === 0; add({ k: 'strike', v: 1.2 + g.v, t: free ? 'Take ' + n(tg) : 'March on ' + n(tg), gain: free ? VP[REG[tg].set] + (VP[REG[tg].set] === 1 ? ' point' : ' points') + ', nobody guards it' : dd === 1 ? 'You stand before it, then you can strike' : dd + ' marches away after this one', risk: free ? 'They may come back for it' : 'You bring ' + units(g.u) + ', it holds ' + u(tg), dice: dice(goer(g)), steps: [{ k: 'march', m: plain(goer(g)), from: g.from, to: g.to, u: g.u }] }); } }
  var hr = pick(function (m) { return m.a === 'hero' || m.a === 'minion'; }); if (hr.length) add({ k: 'raise', v: 3, t: 'Call ' + CHARS[hr[0].c].short, gain: 'One more die every round', risk: 'Costs one die now', dice: dice(hr), steps: [{ k: 'hero', m: plain(hr), to: hr[0].to }] });
  var dp = pick(function (m) { return m.a === 'dip'; }).map(function (m) { return { m: m, v: WAR.call(G, m.n) }; }).sort(function (a, b) { return b.v - a.v; })[0]; if (dp) { var nn = dp.m.n, p = G.pol[nn], cap = WAR.SPOTS.filter(function (r) { return REG[r].nat === nn; })[0]; add({ k: 'wake', v: 1 + dp.v, t: 'Call the ' + NATIONS[nn].short.replace(/^The /, ''), gain: p.s === 1 ? 'They go to war at once' : (p.s - 1) + (p.s === 2 ? ' step' : ' steps') + ' from war after this', risk: p.a || p.s > 2 ? 'No risk, nothing moves yet' : 'Asleep: only a hero or an attack wakes them', dice: dice(pick(function (m) { return m.a === 'dip' && m.n === nn; })), steps: [{ k: 'levy', m: plain(pick(function (m) { return m.a === 'dip' && m.n === nn; })), to: cap, n: nn }] }); }
  var cd = pick(function (m) { return m.a === 'card'; }).map(function (m) { return { m: m, v: WAR.card(G, s, m.c) }; }).sort(function (a, b) { return b.v - a.v; })[0]; if (cd && cd.v > 0.5) add({ k: 'card', v: 1.3 + cd.v, t: 'Play ' + CARD[cd.m.c].n, gain: CARD[cd.m.c].text.split('. ')[0].replace(/\.$/, ''), risk: 'Then the card is gone', dice: dice(pick(function (m) { return m.a === 'card' && m.c === cd.m.c; })), steps: [{ k: 'card', m: plain(pick(function (m) { return m.a === 'card' && m.c === cd.m.c; })), c: cd.m.c }] });
  if (s === 'G' && G.F.road < 0) { var nz = pick(function (m) { return m.a === 'nzmove'; }); if (nz.length) add({ k: 'hunt', v: 1.5 + WAR.wraith(G), t: 'Hunt the relic', gain: 'Wraiths beside it search a second time', risk: 'They no longer lead your armies', dice: dice(nz), steps: [{ k: 'hunt', m: plain(nz), to: G.F.loc }] }); }
  var rec = pick(function (m) { return m.a === 'recruit'; }); if (out.length < 3 && rec.length) add({ k: 'raise', v: 1, t: 'Raise troops', gain: 'Two foot soldiers or one cataphract', risk: 'They come up in your own cities', dice: dice(rec), steps: [{ k: 'raise', m: plain(rec) }] });
  var dr = pick(function (m) { return m.a === 'draw'; }); if (out.length < 2 && dr.length) add({ k: 'draw', v: 0.5, t: 'Draw a card', gain: 'You hold ' + G.hand[s].length + ' of 6', risk: 'Costs the die, changes nothing yet', dice: dice(dr), steps: [{ k: 'draw', m: plain(dr) }] });
  var ord = ['relic', 'hunt', 'hold', 'strike', 'strike2', 'raise', 'wake', 'card', 'draw']; return out.sort(function (a, b) { return b.v - a.v; }).slice(0, 3).sort(function (a, b) { return ord.indexOf(a.k) - ord.indexOf(b.k); });
};
WAR.hint = function (G, ms) {   // asked for: what the strong player would do now, and where
  var s = sideToAct(G), x = WAR.rank(G, s, ms || validMoves(G))[0], n = function (r) { return REG[r].n; }; if (!x) return null; var m = x.m, b;
  switch (m.a) {
    case 'cmove': return { t: 'I would walk the relic.', rid: G.F.loc }; case 'chide': return { t: 'I would hide the relic.', rid: G.F.loc }; case 'dip': return { t: 'I would call the ' + NATIONS[m.n].short + '.' }; case 'card': return { t: 'I would play ' + CARD[m.c].n + '.' }; case 'draw': return { t: 'I would draw a card.' };
    case 'recruit': return { t: 'I would raise troops.' }; case 'hero': case 'minion': return { t: 'I would call ' + CHARS[m.c].short + '.', rid: m.to }; case 'csep': b = WAR.send(G); return { t: 'I would send ' + CHARS[b.c].short + ' to ' + n(b.to) + '.', rid: b.to }; case 'charmove': b = WAR.moveHero(G); return { t: 'I would move ' + CHARS[b.c].short + ' to ' + n(b.to) + '.', rid: b.to };
    case 'amove': case 'lmove': b = WAR.marches(G, s, m.a === 'lmove' ? { only: m.from, lead: 1 } : {})[0]; return { t: 'I would march from ' + n(b.from) + ' to ' + n(b.to) + '.', rid: b.to }; case 'sortie': return { t: 'I would break out of ' + n(m.from) + '.', rid: m.from };
    case 'attack': case 'lattack': b = attackTargets(G, s, m.from, m.a === 'lattack').sort(function (p, q) { return WAR.attack(G, s, m.from, q) - WAR.attack(G, s, m.from, p); })[0]; return { t: 'I would strike ' + n(b) + (b !== m.from ? ' from ' + n(m.from) : '') + '.', rid: b };
  }
  return { t: 'I would keep this die.' };
};
function aiMove(G, L) { return AI.move(G, L); }
