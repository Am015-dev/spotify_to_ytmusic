/* Basileia card effects: conditions, the event half of each card, cards that stay on the table, the watch-tile questions cards and champions ask.
   The battle halves are at the end (cbNeed, cbSteps); combat.js runs the rounds. What each card must do: CARDS.md.
   A played card queues its ops in G.pend = {h:'effect', side: who decides now, d:{s: who played it, cid, q, i, cur, got, back}}. OPS[o].opts lists the answers
   (none = the op runs by itself), OPS[o].take applies one. Actions of a card are mandatory: 'eskip' is offered only where the card says "may". */
var EMP = ['gr', 'df', 'au', 'hl', 'va'], COURT = ['pt', 'cv', 'sh'], SMALL = ['pell', 'hobb'];
function at1(k) { var a = AT[k]; return typeof a === 'string' ? a : k; }
function landOf(rid) { return REG[rid] ? REG[rid].nat : null; }
function tableHas(G, key) { return ['D', 'G'].some(function (s) { return G.table[s].some(function (c) { return CARD[c].tab === key; }); }); }
function tableDrop(G, key) { ['D', 'G'].forEach(function (s) { G.table[s] = G.table[s].filter(function (c) { if (CARD[c].tab === key) { (CARD[c].deck[1] === 'P' ? G.pdisc[s] : G.disc).push(c); log(G, s, CARD[c].n + ' leaves the table', 'table'); return false; } return true; }); }); }
function tableCard(G, key) { var on = G.table.D.concat(G.table.G).filter(function (c) { return CARD[c].tab === key; })[0]; return on || CARDS.concat(XCARDS).filter(function (c) { return c.tab === key; })[0].id; }
function tableEndOfTurn(G) { tableCheck(G); }
function tableCheck(G) {   // a card whose condition has ended leaves the table at once
  if (G.pp) ppCheck(G);
  if (!G.table.D.length && !G.table.G.length) return; var F = function (c) { return G.C[c] === 'F'; };
  var gone = { axes: !F('sylwen') && !F('brokk'), horn: !F('darian'), staff: !F('orrin'), seer: !isOnMap(G, 'vael'), tongue: !isOnMap(G, 'vael') || G.pol.va.a, folly: !(inAt(G, 'citadel') && armySide(G.IN.citadel) === 'D'), despair: G.C.wretch === 'F' };
  for (var k in gone) if (gone[k] && tableHas(G, k)) tableDrop(G, k);
}
function anyArmy(G, r, s) { return !!(armyAt(G, r, s) || G.IN[r] && armySide(G.IN[r]) === s && units(G.IN[r]) > 0); }
function barred(G, side, rid) { return side === 'G' && (tableHas(G, 'vigil') && ['silverbough', 'lanternvale', 'sailhaven'].indexOf(rid) >= 0 || tableHas(G, 'oldman') && AT.wold.indexOf(rid) >= 0); }
function compOnMap(G) { return HEROES.filter(function (c) { return isOnMap(G, c) && (c !== 'oak' || oakHome(G.C.oak)); }); }
function enemyNear(G, rid, side) { return [rid].concat(adj(rid)).filter(function (r) { return armyAt(G, r, other(side)); }); }
function heir(G) { return isOnMap(G, 'queen') ? 'queen' : isOnMap(G, 'kestrel') ? 'kestrel' : null; }
function wraithsAt(G, r) { var a = G.A[r]; return (a && a.pt ? a.pt[2] : 0) + (G.C.marshal === r ? 1 : 0); }   // the Marshal counts as a Lamp Wraith
function riderRegions(G) { return REGIONS.map(function (r) { return r.id; }).filter(function (r) { return ridersAt(G, r) > 0; }).concat(isOnMap(G, 'marshal') ? [G.C.marshal] : []); }
function relicOut(G) { var l = G.F.loc; return G.F.road >= 0 || !(isSettle(l) && ownerSide(l) === 'D'); }
function allWar(G, s) { return (s === 'D' ? EMP : COURT).every(function (n) { return atWar(G, n); }); }
function dRoll(G, n) { var r = []; for (var i = 0; i < n; i++) r.push(d6(G)); G.lastRoll = r; ev(G, { k: 'cardroll', r: r.slice() }); return r; }
function hitsOf(r, need) { return r.filter(function (x) { return x >= need; }).length; }
// ---- armies an event may hit: keys are region ids, 'in:' + id for a garrison
function keyArmy(G, k) { return k.indexOf('in:') === 0 ? G.IN[k.slice(3)] : G.A[k]; }
function armyKeys(G, s) { var o = armiesOf(G, s); Object.keys(G.IN).forEach(function (r) { if (inAt(G, r) && armySide(G.IN[r]) === s && units(G.IN[r])) o.push('in:' + r); }); return o; }
function keyRid(k) { return k.replace('in:', ''); }
function hitArmy(G, k, h, s) {   // hits from an event: strategoi fall with the last unit, champions and Lamp Wraiths stay (rule book, events causing casualties)
  var a = keyArmy(G, k), r = keyRid(k), foe = other(s); if (!a || h <= 0) { log(G, s, REG[r].n + ': no hit', 'hit'); return; }
  takeHits(G, a, h, foe === 'G', null, { evt: true }, false); log(G, s, REG[r].n + ' takes ' + h + ' hit' + (h > 1 ? 's' : ''), 'hit'); ev(G, { k: 'hit', rid: r, n: h });
  var ins = k !== r; clean(G, r); if (ins && !inAt(G, r) && armyAt(G, r, s)) capture(G, r, s); if (!ins) releaseSiege(G, r);
}
function hitTargets(G, side, op) {
  var foe = other(side), ks = armyKeys(G, foe);
  if (op.at === 'mixed') return ks.filter(function (k) { var a = keyArmy(G, k); return Object.keys(a).filter(function (n) { return a[n][0] + a[n][1] > 0; }).length > 1; });
  var at = (op.at || []).map(at1); return ks.filter(function (k) { return at.indexOf(keyRid(k)) >= 0; });
}
// ---- attacks a card allows: [{from, to}]
function cardAttacks(G, side, op) {
  var out = [], push = function (f, t) { out.push({ t: 'eatk', from: f, to: t }); };
  armiesOf(G, side).forEach(function (r) {
    if (op.c && G.C[op.c] !== r) return; if (op.wraith && !wraithsAt(G, r)) return; if (op.nat && !(G.A[r][op.nat] && G.A[r][op.nat][0] + G.A[r][op.nat][1])) return;
    attackTargets(G, side, r).forEach(function (t) {
      if (op.siege && t !== r || op.to && t !== op.to) return; if (op.relief && !(t !== r && G.IN[t] && armySide(G.IN[t]) === side && units(G.IN[t]))) return; push(r, t); });
  }); return out;
}
// ---- marches over several regions: the way must be free, nobody joins on the way
function farWays(G, s, from, steps, u) {   // {to: [regions passed]}
  var a = u || G.A[from], prev = {}, d = {}, q = [from]; d[from] = 0; prev[from] = null;
  while (q.length) { var c = q.shift(); if (d[c] >= steps) continue; adj(c).forEach(function (t) { if (d[t] != null || !canEnter(G, s, t) || !belligerentOK(G, a, t)) return; d[t] = d[c] + 1; prev[t] = c; q.push(t); }); }
  var out = {}; Object.keys(d).forEach(function (t) { if (t === from) return; var w = [], x = prev[t]; while (x && x !== from) { w.unshift(x); x = prev[x]; } out[t] = w; }); return out;
}
function farOpts(G, s, op, d) {
  var out = []; armiesOf(G, s).forEach(function (r) {
    if ((d.moved || []).indexOf(r) >= 0) return; var go = op.comp ? charsAt(G, r, 'D').filter(function (c) { return CHARS[c].lv > 0; }) : null; if (go && !go.length) return;
    splits(G, s, r, G.A[r]).forEach(function (q) { var u = q.u, w = farWays(G, s, r, op.steps, u); Object.keys(w).forEach(function (t) { if (op.join && !armyAt(G, t, s)) return; if (units(G.A[t]) + units(u) > 10) return; out.push({ t: 'mv', from: r, to: t, u: u, cs: go || q.cs }); }); });
  }); return out;
}
function farGo(G, s, m, steps) {
  var w = farWays(G, s, m.from, steps, m.u)[m.to] || []; w.forEach(function (r) { var n = REG[r].nat; if (n && natSide(n) !== s) wake(G, n, 'invaded'); if (isSettle(r) && controller(G, r) !== s && !inAt(G, r)) capture(G, r, s); });
  moveArmy(G, s, m.from, m.to, m.u, m.cs);
}
function sepxTo(G, op, list, from) { var lv = op.lvl || Math.max.apply(null, list.map(function (c) { return charLv(G, c, list); })) + (op.extra || 0); return from === 'F' ? walkFrom(G, G.F.loc, G.F.prog + lv, op.siege) : walkFrom(G, from, lv, op.siege); }
function cardMarchOK(G, m) {   // a march ordered by a card with any part of the army: the way is one the card offers, and nobody is left who may not stay
  var p = G.pend, s = p.side, op = p.d.cur, a = G.A[m.from], u = m.u, cs = m.cs || []; if (!a || !u || !units(u) || !hasArmy(a, u) || !effectMoves(G).some(function (o) { return o.t === 'mv' && o.from === m.from && o.to === m.to; })) return false;
  var rest = subArmy(a, u); if (s === 'D' && !units(rest) && leaders(rest) || !belligerentOK(G, u, m.to) || op.o !== 'ride' && units(G.A[m.to]) + units(u) > 10) return false; if (!cs.every(function (c) { return charsAt(G, m.from, s).indexOf(c) >= 0 && CHARS[c].lv > 0; })) return false;
  if (op.o === 'keel' && units(u) > 2 * ppHere(G, 'ships', m.from)) return false;
  if (op.o === 'armygo' && op.c && cs.indexOf(op.c) < 0) return false;
  return op.comp ? cs.length > 0 : op.o === 'ride' ? cs.indexOf('marshal') >= 0 || !op.c && !!(u.pt && u.pt[2]) : true;
}
function groupsAt(G, r) { return compOnMap(G).filter(function (c) { return G.C[c] === r && CHARS[c].lv > 0; }); }
function walkFrom(G, from, n, siege) {   // like walk() of the engine; siege: the card lets them end in a besieged stronghold of ours
  if (shut(G, from, 'D')) return [from]; var d = dist(from, n, function (x) { return !(REG[x].set === 'strong' && controller(G, x) === 'G') && !shut(G, x, 'D'); }); return Object.keys(d).filter(function (r) { return siege || !shut(G, r, 'D'); });
}
// ---- conditions ("only if"): unmet = the card cannot be played
function cardPre(G, side, c, die) {
  if (c.tab && tableHas(G, c.tab)) return false; if (!c.pre) return true;
  var F = G.F, k = c.pre.split(':'), a = k[1], cs = companions(G), h = heir(G), free = function (s) { return G.dice[s].map(function (f, i) { return { f: f, i: i }; }).filter(function (x) { return !G.used[s][x.i] && x.i !== die && !(G.sp && isSp(G, s, x.i)); }); };
  switch (k[0]) {
    case 'inF': return a.split(',').some(function (x) { return G.C[x] === 'F'; });
    case 'comp': return cs.length > 0 && F.road < 0;
    case 'dieC': return free('D').some(function (x) { return x.f === 'C'; });
    case 'dieG': return free('G').length > 0;
    case 'heirArmy': return !!h && anyArmy(G, G.C[h], 'D') && ['au', 'va'].indexOf(landOf(G.C[h])) >= 0;
    case 'heirUp': return !!h && anyArmy(G, G.C[h], 'D');
    case 'heirVa': return !!h && landOf(G.C[h]) === 'va';
    case 'anyComp': return cs.length > 0 && F.road < 0 || compOnMap(G).length > 0;
    case 'eagles': return eagleTargets(G).length > 0;
    case 'wood': return isOnMap(G, 'kindled') && compOnMap(G).some(function (c) { return G.C[c] === 'whisperwood'; });
    case 'darianAu': return isOnMap(G, 'darian') && landOf(G.C.darian) === 'au';
    case 'lastgates': return isOnMap(G, 'queen') && anyArmy(G, G.C.queen, 'D') && !(landOf(G.C.queen) && natSide(landOf(G.C.queen)) === 'D');
    case 'mixedG': return hitTargets(G, side, { at: 'mixed' }).length > 0;
    case 'gAt': return hitTargets(G, side, { at: a.split(',') }).length > 0 || anyArmy(G, 'crossing', 'D');
    case 'anyPol': return EMP.some(function (n) { return G.pol[n].s > 0; });
    case 'awake': return G.pol[a].a;
    case 'war': return atWar(G, a);
    case 'warArmy': return atWar(G, a) && armiesOf(G, side).length > 0;
    case 'allWar': return allWar(G, side);
    case 'allWarMove': return allWar(G, side) && armiesOf(G, side).some(function (r) { return moveArmyTargets(G, side, r).length; });
    case 'relief': return cardAttacks(G, side, { relief: 1 }).length > 0;
    case 'woses': return atWar(G, 'va') && OPS.woses.opts(G, 'D').length > 0;
    case 'compArmyMove': return farOpts(G, side, { steps: 2, comp: 1 }, {}).length > 0;
    case 'coast': return atWar(G, 'gr') && AT.coast.some(function (r) { return anyArmy(G, r, 'D'); });
    case 'freeSet': return REGIONS.some(function (r) { return r.nat === a && isSettle(r.id) && controller(G, r.id) === side && !armyAt(G, r.id, other(side)); });
    case 'relicOut': return relicOut(G);
    case 'prog1': return F.road < 0 && F.prog >= 1;
    case 'revealed': return !F.hid;
    case 'songs': return songTargets(G).length > 0;
    case 'ram': return (a !== 'cv' || isOnMap(G, 'vael')) && cardAttacks(G, side, a === 'cv' ? { siege: 1, nat: 'cv' } : { siege: 1, c: a }).some(function (m) { return ownerSide(m.to) === 'D'; });
    case 'minion': return isOnMap(G, a);
    case 'tongue': return isOnMap(G, 'vael') && !G.pol.va.a;
    case 'riders': return riderRegions(G).length > 0;
    case 'monkhold': return REGIONS.some(function (r) { return r.set === 'strong' && r.nat === 'gr' && controller(G, r.id) === 'G'; });
    case 'siegeAt': return !!inAt(G, a) && armySide(G.IN[a]) === 'D' && !!armyAt(G, a, 'G');
    case 'crow': return crowNats(G).length > 0;
    case 'joinG': return farOpts(G, side, c.eff[0], {}).length > 0;
    case 'fleet': return atWar(G, 'sh') && fleetOpts(G).length > 0;
    case 'tribes': return atWar(G, 'cv') && tribeSpots(G).length > 0;
    case 'forge': return atWar(G, 'pt') && forgeSpots(G).length > 0;
    case 'queen': return isOnMap(G, 'queen');
    case 'pp': return ppPre(G, side, k); case 'holdcap': return controller(G, 'citadel') === 'G' || !!G.gv && gvBad(G, 'au'); case 'gvking': return isOnMap(G, 'queen') || !!G.gv && gvAwake(G, 'au');
    case 'gv': return gvPre(G, k[1]);
    case 'tame': return G.C.tame === 'F'; case 'mask': return riderKeys(G).length > 0;
    case 'captain': return isOnMap(G, 'marshal') && G.C.wretch !== 'F';
    case 'black': return ridersAt(G, a) > 0 || G.C.marshal === a;
    case 'east': return atWar(G, 'sh') && recSpots(G, side, { at: 'east', nat: 'sh' }).length > 0;
  }
  return true;
}
function eagleTargets(G) {
  var home = armyKeys(G, 'D').map(keyRid).filter(function (r) { return charsAt(G, r, 'D').length; });
  return armiesOf(G, 'G').filter(function (r) { return G.A[r].pt && G.A[r].pt[2] > 0 && home.some(function (h) { return h === r || adj(h).indexOf(r) >= 0; }); });
}
function songSources(G, k) { var r = keyRid(k); return [r].concat(adj(r)).filter(function (x) { return armyAt(G, x, 'G') && wraithsAt(G, x) && (x === r || k.indexOf('in:') || 1); }); }
function songTargets(G) { return armyKeys(G, 'D').filter(function (k) { return songSources(G, k).length; }); }
function crowNats(G) { var at = compOnMap(G).map(function (c) { return G.C[c]; }); if (G.F.road < 0) at.push(G.F.loc); var o = []; at.forEach(function (r) { var n = landOf(r); if (n && natSide(n) === 'D' && !atWar(G, n) && o.indexOf(n) < 0) o.push(n); }); return o; }
function fleetOpts(G) {
  var a = G.A[AT.umbar], o = []; if (!armyAt(G, AT.umbar, 'G')) return o;
  splits(G, 'G', AT.umbar, a).forEach(function (q, i) { var u = q.u; AT.coastAu.forEach(function (t) { if (armyAt(G, t, 'D')) { if (!i && units(atWarPart(G, a))) o.push({ t: 'eatk', from: AT.umbar, to: t }); } else if (units(G.A[t]) + units(u) <= 10 && belligerentOK(G, u, t)) o.push({ t: 'mv', from: AT.umbar, to: t, u: u, cs: q.cs }); }); }); return o;
}
function tribeSpots(G) { var o = {}; ['nbrass', 'sbrass'].forEach(function (t) { adj(t).forEach(function (r) { if (!armyAt(G, r, 'D') && !(isSettle(r) && controller(G, r) !== 'G') && units(G.A[r]) < 10) o[r] = 1; }); }); return Object.keys(o); }
function forgeSpots(G) { return G.R.pt[1] > 0 ? armyKeys(G, 'G').filter(function (k) { var a = keyArmy(G, k); return a.pt && a.pt[0] > 0; }) : []; }
// ---- playing a card
function playCard(G, s, cid, face) {
  var c = CARD[cid]; G.hand[s].splice(G.hand[s].indexOf(cid), 1); G.stats['c' + s] = (G.stats['c' + s] || 0) + 1;   // cards played (chapter stars)
  log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + ' plays ' + c.n, 'card'); ev(G, { k: 'card', c: cid, s: s });
  var q = c.eff.slice(); if (face === 'E' && (s === 'D' || tableHas(G, 'seer'))) q.push({ o: 'drawafter' });
  if (G.sp) kpPlay(G, s, c, face, q);
  if (c.tab) G.table[s].push(cid); else G.disc.push(cid);
  G.pend = { h: 'effect', side: s, d: { s: s, cid: cid, q: q, i: 0, cur: null, back: G.pend, got: [] } };
  runEffects(G);
}
function runEffects(G) {
  var guard = 0;
  while (G.pend && G.pend.h === 'effect' && guard++ < 90) {
    var p = G.pend, d = p.d; if (G.win) return;
    if (d.i >= d.q.length) { G.pend = d.back || null; resume(G); return; }
    var op = d.q[d.i], X = OPS[op.o]; d.cur = op; p.side = X.foe ? other(d.s) : d.s;
    if (X.run) { d.i++; d.got = []; X.run(G, d.s, op, d); if (G.pend !== p) return; continue; }
    var o = X.opts(G, d.s, op, d);
    if (!o.length) { d.i++; d.got = []; if (X.end) { X.end(G, d.s, op, d); if (G.pend !== p) return; } continue; }
    if (o.length === 1 && !may(op, X, d) && !X.ask) { X.take(G, d.s, op, d, o[0]); if (G.pend !== p) return; continue; }
    return;
  }
}
function may(op, X, d) { return typeof X.may === 'function' ? X.may(op, d) : !!X.may; }
function resume(G) { var p = G.pend; if (!p || G.win) return; if (p.h === 'effect') runEffects(G); else if (p.h === 'damage') { damageOn(G); if (G.pend !== p) resume(G); } else if (p.h === 'battle' && p.d.late) { var g = p.d.late; p.d.late = null; cbFinish(G, p.d, g); } }   // go on with whatever waited below
function effectMoves(G) { var p = G.pend, d = p.d, op = d.cur, X = OPS[op.o], o = X.opts(G, d.s, op, d); if (may(op, X, d) || !o.length) o.push({ t: 'eskip' }); return o; }
function nextOp(d) { d.i++; d.got = []; d.x = null; }
function effectMove(G, mv) {
  var p = G.pend, d = p.d, op = d.cur, X = OPS[op.o];
  if (mv.t === 'mv' && !cardMarchOK(G, mv)) return;   // not a march this card allows: the question stays
  if ((mv.t === 'sep' || mv.t === 'cm') && op.o === 'sepx' && sepxTo(G, op, mv.cs, mv.t === 'sep' ? 'F' : G.C[mv.cs[0]]).indexOf(mv.to) < 0) return;
  if (mv.t === 'eskip') { nextOp(d); if (X.end) X.end(G, d.s, op, d); } else X.take(G, d.s, op, d, mv);
  if (G.pend === p) runEffects(G);
}
// ---- raising troops by card: also for nations not at war and inside a siege, never where the enemy stands or rules
function recSpots(G, side, op) {
  var at = op.at === 'east' ? AT.east : (op.at || []).map(at1);
  if (op.hero) at = isOnMap(G, op.hero) ? [G.C[op.hero]] : [];
  if (op.army) at = armyKeys(G, side).map(keyRid);
  if (op.near) at = adj(op.near).concat(armyAt(G, op.near, side) ? [op.near] : []);   // the regions round a place, the place itself only beside an own army
  if (op.withC) at = at.filter(function (r) { return compOnMap(G).some(function (c) { return G.C[c] === r; }); });
  if (op.coast) at = AT.coast.filter(function (r) { return anyArmy(G, r, side); });
  if (op.home) at = REGIONS.filter(function (r) { return r.nat === op.home && isSettle(r.id) && (!op.strong || r.set === 'strong'); }).map(function (r) { return r.id; });
  if (op.comp) at = at.concat(compOnMap(G).map(function (c) { return G.C[c]; }).filter(function (r) { return landOf(r) === op.comp && at.indexOf(r) < 0; }));
  return at.filter(function (r, i) {
    if (!REG[r] || at.indexOf(r) !== i) return false; var inside = inAt(G, r) && armySide(G.IN[r]) === side; if (armyAt(G, r, other(side)) && !inside) return false;
    if (isSettle(r) && controller(G, r) !== side) return false; return inside ? units(G.IN[r]) < 5 : units(G.A[r]) < 10; });
}
function recOpts(G, s, op, d) {
  var got = d.got, n = op.nat, R = G.R[n], out = [], sp = recSpots(G, s, op);
  if (op.pairs) { if (got.length >= op.pairs || R[0] <= 0) return []; return sp.filter(function (r) { return got.indexOf(r) < 0; }).map(function (r) { return { t: 'erec', rid: r, nat: n, k: op.u[0], n: op.u.length }; }); }
  while (d.x == null || d.x < op.u.length) { var u = op.u[d.x || 0]; if (u === 'u' ? R[0] + R[1] > 0 : R[u === 'r' ? 0 : u === 'e' ? 1 : 2] > 0) break; d.x = (d.x || 0) + 1; }   // none left of this kind: go on with the next
  if ((d.x || 0) >= op.u.length) return []; var w = op.u[d.x || 0];
  if (got.length) sp = (w === 'l' ? got.slice(0, 1) : sp.filter(function (r) { return r === got[0]; }));   // a card's troops arrive together
  sp.forEach(function (r) { (w === 'u' ? ['r', 'e'] : [w]).forEach(function (k) { if (R[k === 'r' ? 0 : k === 'e' ? 1 : 2] > 0) out.push({ t: 'erec', rid: r, nat: n, k: k }); }); }); return out;
}
function putIn(G, s, r, n, k) {   // one unit by card; inside the walls when they are besieged
  var ki = k === 'r' ? 0 : k === 'e' ? 1 : 2, inside = inAt(G, r) && armySide(G.IN[r]) === s; if (G.R[n][ki] <= 0) return false; if (ki < 2 && units(inside ? G.IN[r] : G.A[r]) >= (inside ? 5 : 10)) return false;
  if (G.mp) mpTouch(G, [n]);
  G.R[n][ki]--; if (n === 'pt' && ki === 2 && !inside) putRider(G, r, 1); else { if (!inside) evictLone(G, r, s); addUnits(G, inside ? 'IN' : 'A', r, n, ki === 0 ? 1 : 0, ki === 1 ? 1 : 0, ki === 2 ? 1 : 0); }
  if (!inside) clean(G, r); log(G, s, NATIONS[n].short + ' ' + ['skutatos', 'cataphract', n === 'pt' ? 'Lamp Wraith' : 'strategos'][ki] + ' joins at ' + REG[r].n, 'recruit'); ev(G, { k: 'recruit', rid: r, nat: n, u: k }); return true;
}
function toWar(G, n, why) { G.pol[n].a = true; polStep(G, n, 3, why); }
function pickW(c) { return CHARS[c].short; }
function taintUp(G, n) { if (!n) return; G.F.taint = Math.min(TAINT_MAX, G.F.taint + n); log(G, 'G', '+' + n + ' corruption (' + G.F.taint + ')', 'taint'); tale(G, { k: 'taint', n: n, to: G.F.taint }); checkRingWin(G); }
var OPS = {
  tile: { run: function (G, s, op) { addSpecial(G, op.k); } },
  heal: { run: function (G, s, op) { if (op.at && !(G.F.loc === op.at && G.F.road < 0)) return; var n = Math.min(G.F.taint, op.wretch && guideOf(G) === 'wretch' ? op.wretch : op.n); if (!n) return; G.F.taint -= n; log(G, 'D', 'Corruption -' + n + ' (' + G.F.taint + ')', 'heal'); } },
  healroll: { run: function (G, s, op) { var h = hitsOf(dRoll(G, op.n), guideOf(G) === op.who ? op.need2 : op.need), n = Math.min(h, G.F.taint); G.F.taint -= n; log(G, 'D', 'Dice ' + G.lastRoll.join(' ') + ': corruption -' + n + ' (' + G.F.taint + ')', 'heal'); } },
  taintroll: { run: function (G, s, op) { var h = hitsOf(dRoll(G, op.n), guideOf(G) === 'wretch' ? op.need2 : op.need); log(G, 'G', 'Dice ' + G.lastRoll.join(' ') + ': ' + h + ' corruption', 'taint'); taintUp(G, h); } },
  wound: { run: function (G) { taintUp(G, G.F.taint <= 3 ? 2 : 1); } },
  draw: { run: function (G, s, op) { for (var i = 0; i < (op.n || 1); i++) drawCard(G, s, op.d); handLimit(G, s); } },
  drawafter: { ask: 1, opts: function (G, s, op, d) {
    if (s === 'D') { if (guideOf(G) === 'orrin' && !(G.form && G.form.orrin === 'third')) { drawCard(G, 'D', CARD[d.cid].deck); log(G, 'D', CHARS.orrin.short + ' finds another card', 'draw'); d.lim = 1; } op.o = 'limit'; return []; }
    return ['GC', 'GS'].concat(G.pp ? ['GP'] : []).filter(function (k) { return k === 'GP' || G.deck[k].length; }).map(function (k) { return { t: 'eopt', v: k, w: k === 'GC' ? 'Character card' : k === 'GP' ? 'A card of the peoples' : 'Strategy card' }; }); }, take: function (G, s, op, d, m) { nextOp(d); drawCard(G, s, m.v); handLimit(G, s); }, end: function (G, s) { handLimit(G, s); } },
  limit: { run: function (G, s) { handLimit(G, s); } },
  pol: { run: function (G, s, op) { if (op.wake) wake(G, op.nat, 'card'); if (op.n) polStep(G, op.nat, op.n, 'card'); ev(G, { k: 'pol', n: op.nat }); } },
  atwar: { run: function (G, s, op) { toWar(G, op.nat, 'card'); ev(G, { k: 'pol', n: op.nat }); } },
  polpick: { opts: function (G, s, op, d) { return EMP.filter(function (n) { return G.pol[n].s > 0; }).map(function (n) { return { t: 'epol', n: n }; }); }, take: function (G, s, op, d, m) { nextOp(d); wake(G, m.n, 'card'); polStep(G, m.n, 1, 'card'); log(G, s, NATIONS[m.n].n + ' steps toward war', 'pol'); ev(G, { k: 'pol', n: m.n }); } },
  'if': { run: function (G, s, op, d) { var cs = op.who === 'any' ? compOnMap(G) : op.who; if (cs.some(function (c) { return op.at.map(at1).indexOf(G.C[c]) >= 0; })) d.q.splice.apply(d.q, [d.i, 0].concat(op.q)); } },
  ifwise: { run: function (G, s, op, d) { if (isOnMap(G, 'kindled') && (G.C.kindled === 'whisperwood' || landOf(G.C.kindled) === 'va')) d.q.splice.apply(d.q, [d.i, 0].concat(op.q)); } },
  ifarmy: { run: function (G, s, op, d) { if (anyArmy(G, op.at, s)) d.q.splice.apply(d.q, [d.i, 0].concat(op.q)); } },
  ifwraith: { run: function (G, s, op, d) { if (riderRegions(G).indexOf(G.F.loc) >= 0) d.q.splice.apply(d.q, [d.i, 0].concat(op.q)); } },
  reveal: { run: function (G) { if (G.F.hid) revealCompany(G); } },
  hunttile: { run: function (G, s, op) { askTile(G, 'card', 0, { mode: op.mode || '', ev: 1 }); } },
  wretchgo: { may: true, opts: function (G) { if (guideOf(G) !== 'wretch') return []; return G.F.hid ? [{ t: 'eopt', v: 'move', w: 'Move the Relic' }] : [{ t: 'eopt', v: 'hide', w: 'Hide the Relic' }]; }, take: function (G, s, op, d, m) { nextOp(d); if (m.v === 'hide') { G.F.hid = true; G.F.tried = true; log(G, 'D', 'The Relic hides', 'company'); } else companyMove(G, true); } },
  // one companion or a group, away from the Relic or (map) already on the board; 'epick' adds one more to the group
  sepx: { opts: function (G, s, op, d) {
    var out = [], F = G.F, cs = companions(G).filter(function (c) { return c !== 'tame'; }), g = d.got, go = function (list, from) { return sepxTo(G, op, list, from); };
    if (F.road < 0 && cs.length) {
      if (!g.length || g[0].at === 'F') { var ids = g.map(function (x) { return x.c; }); (g.length ? [ids] : cs.map(function (c) { return [c]; }).concat(cs.length > 1 ? [cs] : [])).forEach(function (l) { go(l, 'F').forEach(function (r) { out.push({ t: 'sep', cs: l, to: r }); }); }); if (cs.length > 2) cs.forEach(function (c) { if (ids.indexOf(c) < 0) out.push({ t: 'epick', c: c, at: 'F', w: (g.length ? 'And ' : 'Group with ') + pickW(c) }); }); }
    }
    if (op.map) compOnMap(G).forEach(function (c) { if (CHARS[c].lv <= 0) return; var at = G.C[c], mates = groupsAt(G, at); if (g.length) { if (g[0].at !== at || g[0].c !== c) return; var l = g.map(function (x) { return x.c; }); go(l, at).forEach(function (r) { if (r !== at) out.push({ t: 'cm', c: c, cs: l, to: r }); }); mates.forEach(function (x) { if (l.indexOf(x) < 0) out.push({ t: 'epick', c: x, at: at, w: 'And ' + pickW(x) }); }); return; }
      go([c], at).forEach(function (r) { if (r !== at) out.push({ t: 'cm', c: c, cs: [c], to: r }); }); if (mates.length > 1) out.push({ t: 'epick', c: c, at: at, w: 'Group with ' + pickW(c) }); });
    return out; },
    take: function (G, s, op, d, m) { if (m.t === 'epick') { d.got.push({ c: m.c, at: m.at }); return; } nextOp(d); if (m.t === 'sep') separate(G, m.cs, m.to); else (m.cs || [m.c]).forEach(function (c) { moveChar(G, c, m.to); }); } },
  charmove: { run: function (G, s, op, d) { if (compOnMap(G).some(function (c) { return charTargets(G, c).length; })) G.pend = { h: 'charmove', side: s, d: { done: [], back: G.pend } }; } },
  nzmove: { run: function (G, s, op) { if (riderList(G).length) G.pend = { h: 'nzmove', side: s, d: { moved: {}, arrived: {}, done: [], only: op.only, back: G.pend } }; } },
  willdie: { run: function (G) { for (var i = 0; i < G.dice.D.length; i++) if (G.dice.D[i] === 'C' && !G.used.D[i] && !(G.sp && isSp(G, 'D', i))) { G.dice.D[i] = 'W'; log(G, 'D', 'An Envoy die turns to Any', 'lamp'); return; } } },
  eyes: { may: true, opts: function (G, s, op, d) { return d.got.length >= op.n ? [] : G.dice.G.map(function (f, i) { return { f: f, i: i }; }).filter(function (x) { return !G.used.G[x.i] && !(G.sp && isSp(G, 'G', x.i)); }).map(function (x) { return { t: 'eopt', v: x.i, w: FACE_NAME[x.f] + ' die to the Watch' }; }); },
    take: function (G, s, op, d, m) { d.got.push(1); G.dice.G.splice(m.v, 1); G.used.G.splice(m.v, 1); dieGone(G, 'G', m.v); if (G.sp && G.sp.eye > m.v) G.sp.eye--; G.hb.g++; log(G, 'G', 'A die goes to the watch box', 'hunt'); } },
  challenge: { run: function (G) {
    var ts = [], h = heir(G); while (ts.length < 3 && G.pool.length) ts.push(G.pool.splice(Math.floor(rngNext(G) * G.pool.length), 1)[0]); var eyes = ts.filter(function (t) { return t.v === 'eye'; });
    log(G, 'D', 'Tiles drawn: ' + ts.map(tileName).join(', '), 'tile'); if (ts.length === 3 && eyes.length === 3) { G.pool = G.pool.concat(ts); killChar(G, h, 'challenge'); return; }
    G.pool = G.pool.concat(ts.filter(function (t) { return t.v !== 'eye'; })); G.gone = (G.gone || 0) + eyes.length; if (eyes.length) log(G, 'D', eyes.length + ' Watch tile' + (eyes.length > 1 ? 's leave' : ' leaves') + ' the game', 'tile'); } },
  eagles: { ask: 1, opts: function (G) { return eagleTargets(G).map(function (r) { return { t: 'ehit', r: r }; }); }, take: function (G, s, op, d, m) {
    nextOp(d); var p = G.A[m.r].pt, n = Math.min(5, p[2]), h = Math.min(p[2], hitsOf(dRoll(G, n), 5)); p[2] -= h; G.R.pt[2] += h; log(G, 'D', 'The eagles strike: ' + h + ' Lamp Wraith' + (h === 1 ? '' : 's') + ' gone', 'hit'); ev(G, { k: 'hit', rid: m.r, n: h }); if (p[2]) d.q.splice(d.i, 0, { o: 'roost', from: m.r }); } },
  roost: { opts: function (G) { return REGIONS.filter(function (r) { return r.set === 'strong' && r.nat === 'pt' && controller(G, r.id) === 'G'; }).map(function (r) { return { t: 'eopt', rid: r.id, w: r.n }; }); }, take: function (G, s, op, d, m) { nextOp(d); var p = G.A[op.from] && G.A[op.from].pt; if (!p) return; var n = p[2]; if (op.from !== m.rid) for (var i = 0; i < n; i++) moveRider(G, op.from, m.rid); } },
  wood: { run: function (G, s) { var oak = isOnMap(G, 'oak'), k = armyAt(G, 'corvel', 'G') ? 'corvel' : G.IN.corvel && armySide(G.IN.corvel) === 'G' && units(G.IN.corvel) ? 'in:corvel' : null; if (oak) oakWakes(G);
    if (k) { var roll = dRoll(G, 3); if (oak) for (var i = 0; i < 3; i++) if (roll[i] < 4) { roll[i] = d6(G); log(G, 'D', CHARS.oak.short + ' strikes again: ' + roll[i], 'hit'); break; } hitArmy(G, k, hitsOf(roll, 4), s); } if (isOnMap(G, 'vael') && !anyArmy(G, 'corvel', 'G')) killChar(G, 'vael', 'the wood'); } },
  freecard: { may: true, opts: function (G, s) { return G.hand[s].filter(function (c) { return CARD[c].type === 'C' && cardPre(G, s, CARD[c]); }).map(function (c) { return { t: 'eplay', c: c, w: CARD[c].n }; }); }, take: function (G, s, op, d, m) { nextOp(d); playCard(G, s, m.c, ''); } },
  legion: { ask: 1, opts: function (G, s, op, d) { var h = heir(G); if (!h) return []; var cs = groupsAt(G, G.C[h]).filter(function (c) { return d.got.indexOf(c) < 0; }), o = ['tomb', 'field', 'brinemouth'].map(at1).map(function (r) { return { t: 'cm', c: h, cs: cs, to: r }; }); cs.forEach(function (c) { if (c !== h) o.push({ t: 'epick', c: c, w: pickW(c) + ' stays' }); }); return o; },
    take: function (G, s, op, d, m) {
      if (m.t === 'epick') { d.got.push(m.c); return; } nextOp(d); d.leg = m.to; m.cs.forEach(function (c) { moveChar(G, c, m.to); });
      if (armyAt(G, m.to, 'G')) { var h = dRoll(G, 1)[0]; hitArmy(G, m.to, h, s); if (armyAt(G, m.to, 'G')) d.q.splice(d.i, 0, { o: 'flee', at: m.to }); else legionEnd(G, m.to); } } },
  flee: { foe: 1, opts: function (G, s, op) { var a = G.A[op.at], o = adj(op.at).filter(function (r) { return !armyAt(G, r, 'D') && !(isSettle(r) && controller(G, r) === 'D') && units(G.A[r]) + units(a) <= 10; }); if (!o.length && armyAt(G, op.at, 'G')) { hitArmy(G, op.at, 99, s); legionEnd(G, op.at); } return armyAt(G, op.at, 'G') ? o.map(function (r) { return { t: 'eopt', rid: r, w: 'Flee to ' + REG[r].n }; }) : []; },
    take: function (G, s, op, d, m) { nextOp(d); var a = G.A[op.at], u = {}; for (var n in a) u[n] = a[n].slice(); moveArmy(G, 'G', op.at, m.rid, u, charsAt(G, op.at, 'G').filter(function (c) { return CHARS[c].lv > 0; })); } },
  legionrec: { run: function (G, s, op, d) { var r = d.leg; if (!r || armyAt(G, r, 'G')) return; var n = 0; while (n < 3 && putIn(G, 'D', r, 'au', 'r')) n++; if (n && controller(G, r) !== 'D') capture(G, r, 'D'); } },
  upgrade: { opts: function (G, s, op) { var h = heir(G), r = h && G.C[h], a = r && (armyAt(G, r, 'D') || G.IN[r]); if (!a) return []; return natsIn(a).filter(function (n) { return a[n][0] > 0 && G.R[n][1] > 0; }).map(function (n) { return { t: 'eopt', v: n, w: NATIONS[n].short }; }); },
    take: function (G, s, op, d, m) { nextOp(d); var r = G.C[heir(G)], a = armyAt(G, r, 'D') || G.IN[r]; a[m.v][0]--; loseUnit(G, m.v, 0); a[m.v][1]++; G.R[m.v][1]--; log(G, 'D', 'A cataphract of ' + NATIONS[m.v].n + ' takes the place of a skutatos', 'recruit'); ev(G, { k: 'recruit', rid: r, nat: m.v, u: 'e' }); } },
  rec: { opts: recOpts, take: function (G, s, op, d, m) { d.got.push(m.rid); if (op.pairs) { for (var i = 0; i < m.n; i++) putIn(G, s, m.rid, op.nat, m.k); return; } d.x = (d.x || 0) + 1; putIn(G, s, m.rid, op.nat, m.k); }, end: function (G, s, op, d) { d.x = null; } },
  either: { ask: 1, opts: function (G, s, op) { return op.w.map(function (w, i) { return { t: 'eopt', v: i, w: w }; }); }, take: function (G, s, op, d, m) { nextOp(d); d.q.splice.apply(d.q, [d.i, 0].concat(op.q[m.v])); } },   // the player takes one half of the card
  forge: { opts: function (G, s, op, d) { return d.got.length >= op.n ? [] : forgeSpots(G).map(function (k) { return { t: 'erec', rid: keyRid(k), at: k, nat: 'pt', k: 'e' }; }); }, take: function (G, s, op, d, m) { d.got.push(m.rid); var a = keyArmy(G, m.at).pt; a[0]--; a[1]++; G.R.pt[0]++; G.R.pt[1]--; log(G, 'G', 'A Throne cataphract is armed at ' + REG[m.rid].n, 'recruit'); ev(G, { k: 'recruit', rid: m.rid, nat: 'pt', u: 'e' }); } },
  hitroll: { opts: function (G, s, op) { return hitTargets(G, s, op).map(function (k) { return { t: 'ehit', r: k }; }); }, take: function (G, s, op, d, m) { nextOp(d); hitArmy(G, m.r, hitsOf(dRoll(G, op.n), op.need), s); } },
  songs: { opts: function (G) { return songTargets(G).map(function (k) { return { t: 'ehit', r: k }; }); }, take: function (G, s, op, d, m) { nextOp(d); var n = Math.max.apply(null, songSources(G, m.r).map(function (r) { return wraithsAt(G, r); })); hitArmy(G, m.r, hitsOf(dRoll(G, Math.min(5, n)), 5), s); } },
  sail: { run: function (G, s) { REGIONS.forEach(function (r) { var a = r.set === 'strong' && r.nat === 'gr' && !inAt(G, r.id) && armyAt(G, r.id, 'D'); if (!a || !a.gr) return; var n = Math.min(5, a.gr[0] + a.gr[1]); if (n) hitArmy(G, r.id, hitsOf(dRoll(G, n), 6), s); }); } },
  killlead: { run: function (G, s, op) { var a = G.IN[op.at]; for (var n in a || {}) if (a[n][2] > 0) { a[n][2]--; G.dead[n][2]++; log(G, 'G', 'A strategos falls at ' + REG[op.at].n, 'death'); return; } } },
  dawnless: { run: function (G) { var n = 0; G.dice.D.forEach(function (f, i) { if (f === 'W' && !G.used.D[i]) { G.used.D[i] = true; n++; } }); log(G, 'G', n + ' Any ' + (n === 1 ? 'die is' : 'dice are') + ' lost', 'skip'); } },
  crow: { opts: function (G) { return crowNats(G).map(function (n) { return { t: 'epol', n: n }; }); }, take: function (G, s, op, d, m) { nextOp(d); G.pol[m.n].s = Math.min(3, G.pol[m.n].s + 1); log(G, 'G', NATIONS[m.n].n + ' steps back from war', 'pol'); ev(G, { k: 'pol', n: m.n }); d.q.splice(d.i, 0, { o: 'loseone', nat: m.n }); } },
  loseone: { foe: 1, opts: function (G, s, op) { var o = []; armyKeys(G, 'D').forEach(function (k) { var x = keyArmy(G, k)[op.nat]; if (!x) return; ['Skutatos', 'Cataphract', 'Strategos'].forEach(function (w, i) { if (x[i] > 0 && !(op.army && i === 2)) o.push({ t: 'eopt', rid: keyRid(k), at: k, v: i, w: w + ', ' + REG[keyRid(k)].n }); }); }); return o; },
    take: function (G, s, op, d, m) { nextOp(d); keyArmy(G, m.at)[op.nat][m.v]--; G.dead[op.nat][m.v]++; log(G, 'D', NATIONS[op.nat].n + ' lose a ' + ['skutatos', 'cataphract', 'strategos'][m.v] + ' at ' + REG[m.rid].n, 'hit'); clean(G, m.rid); var ins = m.at !== m.rid; if (ins && !inAt(G, m.rid) && armyAt(G, m.rid, 'G')) capture(G, m.rid, 'G'); } },
  lure: { run: function (G, s, op, d) { if (guideOf(G) === 'wretch') { taintUp(G, 1); return; } var cs = companions(G); if (!cs.length) return; var c = cs[Math.floor(rngNext(G) * cs.length)]; log(G, 'G', 'The Relic calls ' + CHARS[c].short, 'hunt'); d.q.splice(d.i, 0, { o: 'lured', c: c }); } },
  lured: { foe: 1, ask: 1, opts: function (G, s, op) { return [{ t: 'eopt', v: 'taint', w: CHARS[op.c].lv + ' corruption' }, { t: 'eopt', v: 'fall', c: op.c, w: CHARS[op.c].short + ' falls' }]; }, take: function (G, s, op, d, m) { nextOp(d); if (m.v === 'taint') taintUp(G, CHARS[op.c].lv); else fallF(G, op.c); } },
  breakup: { run: function (G, s, op, d) { if (guideOf(G) === 'wretch') { taintUp(G, 1); return; } askTile(G, 'breakup', 0, { ev: 1, only: 1 }); } },
  leave: { foe: 1, opts: function (G, s, op, d) { return d.got.length >= op.n ? [] : companions(G).map(function (c) { return { t: 'eopt', c: c, v: c, w: CHARS[c].short + ' leaves' }; }); }, take: function (G, s, op, d, m) { d.got.push(m.v); if (G.F.road >= 0) killChar(G, m.v, 'the Furnace Road'); else separate(G, [m.v], G.F.loc); } },
  frost: { opts: function (G) { return adj(G.F.loc).map(function (r) { return { t: 'eopt', rid: r, w: REG[r].n }; }); }, take: function (G, s, op, d, m) { nextOp(d); G.F.loc = m.rid; log(G, 'G', 'The Relic is driven to ' + REG[m.rid].n, 'company'); ev(G, { k: 'company', rid: m.rid }); } },
  strike: { ask: 1, opts: function (G) { return [{ t: 'eopt', v: 'hunt', w: 'Roll for the Watch' }].concat(G.table.D.filter(function (c) { return CARD[c].type === 'C' && CARD[c].tab !== 'sea'; }).map(function (c) { return { t: 'eopt', v: c, w: 'Discard ' + CARD[c].n }; })); }, take: function (G, s, op, d, m) { nextOp(d); if (m.v === 'hunt') huntRoll(G); else tableDrop(G, CARD[m.v].tab); } },
  attack: { opts: cardAttacks, take: function (G, s, op, d, m) { nextOp(d); startBattle(G, s, m.from, m.to, m.u || null, { cs: m.u ? m.cs || [] : null, back: G.pend, rounds: op.rounds, nod: op.rounds || op.nod ? 1 : 0, less: op.relief ? units(G.IN[m.to]) : 0 }); } },
  move: { run: function (G, s, op) { if (armiesOf(G, s).some(function (r) { return moveArmyTargets(G, s, r).length; })) G.pend = { h: 'amove', side: s, d: { n: 0, max: op.n, moved: [], back: G.pend } }; } },
  far: { ask: 1, opts: farOpts, take: function (G, s, op, d, m) { nextOp(d); farGo(G, s, m, op.steps); (d.moved = d.moved || []).push(m.to); } },
  woses: { ask: 1, opts: function (G, s) { var o = [], sg = !!inAt(G, 'citadel'); armiesOf(G, 'D').filter(function (r) { return landOf(r) === 'va'; }).forEach(function (r) { splits(G, 'D', r, G.A[r]).forEach(function (q) { var u = q.u; (sg ? adj('citadel').filter(function (t) { return !armyAt(G, t, 'G') && !(isSettle(t) && controller(G, t) === 'G'); }) : ['citadel']).forEach(function (t) { if (t !== r && units(G.A[t]) + units(u) <= 10 && belligerentOK(G, u, t)) o.push({ t: 'mv', from: r, to: t, u: u, cs: q.cs }); }); }); }); return o; }, take: function (G, s, op, d, m) { nextOp(d); moveArmy(G, s, m.from, m.to, m.u, m.cs); } },
  ride: { may: true, opts: function (G, s, op, d) { var o = [], ok = function (r) { return op.c ? G.C[op.c] === r : wraithsAt(G, r); }; if (d.got.length >= op.n) return []; armiesOf(G, s).filter(ok).forEach(function (r) { if (d.got.indexOf(r) >= 0) return; moveArmyTargets(G, s, r).forEach(function (t) { splits(G, s, r, partFor(G, G.A[r], t)).forEach(function (q) { var led = q.cs.indexOf('marshal') >= 0; if (op.c ? led : led || q.u.pt && q.u.pt[2]) o.push({ t: 'mv', from: r, to: t, u: q.u, cs: q.cs }); }); }); }); return d.got.length ? o : o.concat(cardAttacks(G, s, op.c ? { c: op.c } : { wraith: 1 })); },
    take: function (G, s, op, d, m) { if (m.t === 'eatk') { nextOp(d); startBattle(G, s, m.from, m.to, m.u || null, { cs: m.u ? m.cs || [] : null, back: G.pend }); return; } moveArmy(G, s, m.from, m.to, m.u, m.cs); d.got.push(m.to); } },
  command: { ask: 1, opts: function (G) { var o = [{ t: 'eopt', v: 'fly', w: 'Move the Lamp Wraiths' }]; if (G.R.pt[2] > 0) o.unshift({ t: 'eopt', v: 'raise', w: 'Place 2 Lamp Wraiths' }); return o; }, take: function (G, s, op, d, m) { nextOp(d); if (m.v === 'raise') { putIn(G, 'G', G.C.marshal, 'pt', 'l'); putIn(G, 'G', G.C.marshal, 'pt', 'l'); } else d.q.splice(d.i, 0, { o: 'nzmove', only: 1 }); } },
  gonorth: { run: function (G) { if (G.C.marshal !== AT.frost) moveChar(G, 'marshal', AT.frost); } },
  fleet: { ask: 1, opts: function (G) { return fleetOpts(G); }, take: function (G, s, op, d, m) { nextOp(d); if (m.t === 'eatk') startBattle(G, s, m.from, m.to, null, { back: G.pend, toEnd: 1 }); else moveArmy(G, s, m.from, m.to, m.u, m.cs); } },
  tribes: { opts: function (G) { return tribeSpots(G).map(function (r) { return { t: 'erec', rid: r, nat: 'cv', k: 'r', n: 2 }; }); }, take: function (G, s, op, d, m) { nextOp(d); putIn(G, s, m.rid, 'cv', 'r'); putIn(G, s, m.rid, 'cv', 'r'); d.q.splice(d.i, 0, { o: 'follow', to: m.rid }); } },
  follow: { may: true, opts: function (G, s, op, d) { var o = []; if (d.got.length >= 4 || units(G.A[op.to]) >= 10) return o; ['nbrass', 'sbrass'].forEach(function (r) { var a = r !== op.to && armyAt(G, r, 'G'), x = a && a.cv; if (x) ['r', 'e'].forEach(function (k, i) { if (x[i] > 0) o.push({ t: 'eopt', rid: r, v: k, w: (i ? 'Cataphract' : 'Skutatos') + ' from ' + REG[r].n }); }); }); return o; },
    take: function (G, s, op, d, m) { d.got.push(1); moveArmy(G, s, m.rid, op.to, { cv: [m.v === 'r' ? 1 : 0, m.v === 'e' ? 1 : 0, 0] }); } },
  pay: { opts: function (G, s, op) { return G.hand[s].filter(function (c) { return (!op.type || CARD[c].type === op.type) && (!G.mp || mpOwns(G, seatToAct(G), c)); }).map(function (c) { return { t: 'discard', c: c }; }); }, ask: 1, take: function (G, s, op, d, m) { nextOp(d); G.hand[s].splice(G.hand[s].indexOf(m.c), 1); G.disc.push(m.c); log(G, s, 'A card is discarded', 'discard'); } },
  droptab: { run: function (G, s, op) { tableDrop(G, op.k); } }
};
function legionEnd(G, r) { charsAt(G, r, 'G').forEach(function (c) { killChar(G, c, 'the legion'); }); var a = G.A[r]; if (a && a.pt && a.pt[2]) { G.R.pt[2] += a.pt[2]; a.pt[2] = 0; clean(G, r); } }   // a Court army that cannot flee is lost with its wraiths and minions
// ---- cards on the table that a die can end: [{card key, side who may end it, dice that do it}]
function dropActs(G, side, face) {
  var o = [], h = function (t) { return G.hand.G.some(function (c) { return CARD[c].type === t; }); };
  if (side === 'G') ['vigil', 'oldman'].forEach(function (k) { if (tableHas(G, k) && h('A') && h('C')) o.push({ a: 'dropt', c: tableCard(G, k) }); });
  else { if (tableHas(G, 'seer')) { if (face === 'W') o.push({ a: 'dropt', c: tableCard(G, 'seer') }); if (G.lamps.D > 0 && !G.lampUsed.D) o.push({ a: 'dropt', c: tableCard(G, 'seer'), lamp: 1 }); }
    if (tableHas(G, 'folly') && (face === 'W' || ['orrin', 'kindled', 'queen'].some(function (c) { return G.C[c] === 'citadel'; }))) o.push({ a: 'dropt', c: tableCard(G, 'folly') }); }
  if (G.sp && side === 'D') o = o.concat(kpDrops(G, face)); if (G.pp) o = o.concat(ppDrops(G, side, face));
  return o;
}
function doDrop(G, s, mv) {
  var k = CARD[mv.c].tab; if (mv.lamp) { lampGo(G, 'D'); G.lampUsed.D = 1; }
  if (s === 'G' && k === 'glory') { G.pend = { h: 'effect', side: s, d: { s: s, cid: mv.c, q: [{ o: 'pay' }, { o: 'pay' }, { o: 'droptab', k: k }], i: 0, cur: null, back: G.pend, got: [] } }; runEffects(G); }
  else if (s === 'G') { G.pend = { h: 'effect', side: s, d: { s: s, cid: mv.c, q: [{ o: 'pay', type: 'A' }, { o: 'pay', type: 'C' }, { o: 'droptab', k: k }], i: 0, cur: null, back: G.pend, got: [] } }; runEffects(G); } else tableDrop(G, k);
}

// ================================================================ watch tiles: what cards on the table and guides may answer
// Order of the book: 1 one card on the table, 2 the guide's gift, 3 one casualty, 4 the rest is corruption, 5 the reveal. G.pend 'damage' = {t tile, base damage, cut, tab, cas, show, mode, why, back}.
// mode 'taint': all of it is corruption; 'random': a random companion must fall. o.ev: drawn by a card, the Watch and Empire tiles do nothing.
function askTile(G, why, hits, o) { if (G.pp && atSea(G)) { log(G, 'D', 'At sea nobody can draw a watch tile', 'hunt'); return; } if (tableHas(G, 'staff') && G.C.orrin === 'F') { G.pend = { h: 'tileq', side: 'D', d: { k: 'staff', why: why, hits: hits, o: o || {}, back: G.pend } }; return; } goTile(G, why, hits, o || {}); }
function goTile(G, why, hits, o, t, st) {   // t, st: a tile already drawn goes on from question st (keepers.js)
  t = t || drawTile(G); if (G.sp) { t = kpTile(G, why, hits, o, t, st || 0); if (!t) return; } if (o.eye0 && t.v === 'eye') { log(G, 'G', 'Watch tile: ' + tileName(t) + ', no effect', 'tile'); ev(G, { k: 'tile', t: t, dmg: 0, why: why }); return; } if (o.ev && idleTile(t)) { log(G, 'G', 'Watch tile: ' + tileName(t) + ', no effect', 'tile'); ev(G, { k: 'tile', t: t, dmg: 0, why: why }); return; }
  if (o.only) { var n = t.v === 'die' ? d6(G) : t.v, p = G.pend; log(G, 'G', 'Watch tile: ' + tileName(t), 'tile'); ev(G, { k: 'tile', t: t, dmg: n, why: why }); if (p && p.h === 'effect' && n > 0) p.d.q.splice(p.d.i, 0, { o: 'leave', n: n }); return; }
  resolveTile(G, t, why, hits, o);
}
function idleTile(t) { return t.v === 'eye' || !!t.sp && HUNT_SPECIAL[t.sp].side === 'D'; }
function resolveTile(G, t, why, hits, o) {
  o = o || {}; var d = { t: t, base: tileDamage(G, t, why, hits), hits: hits, cut: 0, why: why, mode: o.mode || '', ev: o.ev || 0, own: (why === 'hunt' || why === 'road') && G.F.hown ? 1 : 0, back: G.pend };
  G.pend = { h: 'damage', side: 'D', d: d }; tileSay(G, d); damageOn(G);
}
function tileSay(G, d) {
  d.dmg = Math.max(0, d.base); d.reveal = tileReveals(G, d); d.step = d.why === 'road' && !d.t.stop; ev(G, { k: 'tile', t: d.t, dmg: d.base, why: d.why });
  log(G, 'G', 'Watch tile: ' + tileName(d.t) + (d.base ? ' (' + (d.base > 0 ? d.base + ' corruption' : 'heal ' + -d.base) + ')' : ''), 'tile');
}
function tileReveals(G, d) {   // the Wretch as guide hides from the reveal mark of the ordinary numbered tiles; nothing is revealed when the Relic was just declared in an Empire city or stronghold
  if (d.show) return true; if (d.trust) return false; var t = d.t; if (!t) return !!d.reveal; if (!t.r || d.dead) return false; if (guideOf(G) === 'wretch' && typeof t.v === 'number' && !t.sp) return false; return !(G.F.declared && dawnHold(G, G.F.loc) && G.F.prog === 0 && G.F.road < 0); }
function damageMoves(G) {
  var d = G.pend.d, out = [], cs = companions(G), g = guideOf(G), n = d.dmg, soft = d.mode !== 'taint';
  if (!(d.mode === 'random' && n > 0 && cs.length && !d.cas)) out.push({ t: 'taint' });
  if (n > 0 && cs.length && !d.cas && soft) { if (d.mode !== 'random') out.push({ t: 'absorb', c: g }); out.push({ t: 'absorb', c: 'random' }); }
  if (!d.tab && !d.gd && !d.cas) G.table.D.forEach(function (c) { var k = CARD[c].tab; if (k === 'mail' && (n > 0 || d.reveal || d.t && d.t.stop && d.why === 'road') || (k === 'axes' || k === 'horn') && n > 0 && soft) out.push({ t: 'htab', c: c, w: CARD[c].n }); });
  if (n > 0 && soft && (isAlt(G, g) ? g !== 'kestrel' && SMALL.indexOf(g) < 0 : SMALL.indexOf(g) >= 0)) out.push({ t: 'gsep', c: g, w: CHARS[g].short + (G.F.road >= 0 ? ' falls: 1 less' : ' leaves: 1 less') });
  if ((n > 0 || d.reveal) && soft && !d.t.sp && SMALL.indexOf(g) >= 0 && SMALL.every(function (c) { return G.C[c] === 'F' && isAlt(G, c); })) out.push({ t: 'gboth', w: CHARS.pell.short + ' and ' + CHARS.hobb.short + ' fall: this tile does nothing' });
  if (G.pp && d.reveal && d.t && d.t.r && d.why !== 'strong' && tableHas(G, 'trust')) out.push({ t: 'htrust', w: CARD[tableCard(G, 'trust')].n + ': nobody sees them' });
  if (n > 0 && soft && g === 'wretch' && G.F.hid && !d.reveal) out.push({ t: 'gshow', w: 'Reveal the Relic: 1 less' });
  return out;
}
function damageOn(G) { var d = G.pend.d; d.reveal = tileReveals(G, d); if (d.dmg <= 0 && damageMoves(G).length < 2) finishDamage(G); }
function damageMove(G, mv) {
  var p = G.pend, d = p.d, less = function (k) { d.dmg = Math.max(0, d.dmg - k); };
  switch (mv.t) {
    case 'taint': finishDamage(G); resume(G); return;
    case 'htab': var k = CARD[mv.c].tab; d.tab = 1; tableDrop(G, k); if (k !== 'mail') { less(1); break; }
      var old = d.t, t = drawTile(G); if (G.sp) t = kpTame(G, t); G.drawn = G.drawn.filter(function (x) { return x !== old; }); G.pool.push(old); d.t = t; d.dead = d.ev && idleTile(t) ? 1 : 0; d.base = d.dead ? 0 : tileDamage(G, t, d.why, d.hits); tileSay(G, d); break;
    case 'gsep': d.gd = 1; less(1); if (G.F.road >= 0) killChar(G, mv.c, 'hunt'); else sendOff(G, [mv.c]); break;
    case 'gboth': d.gd = 1; d.dead = 1; d.dmg = 0; SMALL.forEach(function (c) { killChar(G, c, 'hunt'); }); break;
    case 'htrust': d.trust = 1; tableDrop(G, 'trust'); break;
    case 'gshow': d.gd = 1; d.show = 1; less(1); break;
    case 'absorb': var cs = companions(G), c = mv.c === 'random' ? cs[Math.floor(rngNext(G) * cs.length)] : mv.c; d.cas = 1; if (d.own) G.F.ok = (G.F.ok || 0) + 1; less(CHARS[c].lv);
      if (tableHas(G, 'sorrow') && (G.table.D.some(isCharCard) || G.hand.D.some(isCharCard))) G.pend = { h: 'tileq', side: 'G', d: { k: 'sorrow', back: G.pend } };
      fallF(G, c); break;
  }
  if (G.pend === p) damageOn(G); if (G.pend !== p) { if (!G.pend || G.pend.h === 'effect') resume(G); }
}
function isCharCard(c) { return CARD[c].type === 'C'; }
function sendOff(G, cs) { G.pend = { h: 'sep', side: 'D', d: { cs: cs, back: G.pend } }; }
function fallF(G, c) {   // a companion beside the Relic is lost; the two hill boys are only taken: they leave as if separated, except on the Furnace Road
  if (SMALL.indexOf(c) >= 0 && G.F.road < 0 && !isAlt(G, c)) { log(G, 'D', CHARS[c].short + ' slips away alive', 'comp'); tale(G, { k: 'away', c: c }); sendOff(G, [c]); } else killChar(G, c, 'hunt'); }
// questions around a tile: staff (no tile at all), crows (+1 on the watch roll), thing (one more tile), sorrow (the Empire loses a card)
function tileqMoves(G) {
  var d = G.pend.d, y = function (w, n) { return [{ t: 'tq', v: 1, w: w }, { t: 'tq', v: 0, w: n }]; }; if (KPQ[d.k]) return kpTileq(G, d, y);
  if (d.k === 'sorrow') return G.table.D.filter(isCharCard).map(function (c) { return { t: 'tq', v: c, w: CARD[c].n }; }).concat(G.hand.D.some(isCharCard) ? [{ t: 'tq', v: 'hand', w: 'A random card from the hand' }] : [], [{ t: 'tq', v: 0, w: 'Nothing' }]);
  return d.k === 'staff' ? y('Use the staff: no tile', 'Let them draw') : d.k === 'crows' ? y('Use the omens: +1', 'Keep them') : y('Wake the Thing: 1 tile', 'Let it sleep');
}
function tileqMove(G, mv) {
  var d = G.pend.d; G.pend = d.back || null; if (KPQ[d.k]) { kpTileA(G, d, mv); if (!G.win) resume(G); return; }
  if (d.k === 'staff') { if (mv.v) { tableDrop(G, 'staff'); log(G, 'D', 'No watch tile is drawn', 'hunt'); if (d.why === 'road') { G.F.road++; checkRingWin(G); } } else goTile(G, d.why, d.hits, d.o); }
  else if (d.k === 'crows') { if (mv.v) tableDrop(G, 'crows'); huntRoll(G, d.need - (mv.v ? 1 : 0), 1); }
  else if (d.k === 'thing') { if (mv.v) { tableDrop(G, 'thing'); askTile(G, 'strong', 0, { ev: 1 }); } }
  else if (d.k === 'sorrow' && mv.v) { if (mv.v === 'hand') { var h = G.hand.D.filter(isCharCard), c = h[Math.floor(rngNext(G) * h.length)]; G.hand.D.splice(G.hand.D.indexOf(c), 1); G.disc.push(c); log(G, 'G', 'The Empire loses a character card', 'discard'); } else tableDrop(G, CARD[mv.v].tab); }
  resume(G);
}
function huntRoll(G, need, asked) {   // the Watch looks for the Relic: one die per Court die in the box, at most five
  var n = Math.min(5, G.hb.g), hits = 0, rolls = []; need = need == null ? 6 - G.hb.d : need; if (G.gv && G.gd.hush && !asked) { need++; G.gd.hush = 0; }
  if (n > 0 && !asked && tableHas(G, 'crows')) { G.pend = { h: 'tileq', side: 'G', d: { k: 'crows', need: need, back: G.pend } }; return; }
  if (n > 0) { var rr = rerollReasons(G).length; for (var i = 0; i < n; i++) { var r = d6(G), ok = r !== 1 && r >= need; if (!ok && rr > 0) { rr--; r = d6(G); ok = r !== 1 && r + gvHuntPlus(G) >= need; } rolls.push(r); if (ok) hits++; } G.stats.hunts++; }
  ev(G, { k: 'hunt', rolls: rolls, need: need, hits: hits });
  if (hits > 0) { ownHunt(G); log(G, 'G', 'The Watch finds them (' + hits + ' hit' + (hits > 1 ? 's' : '') + ')', 'hunt'); askTile(G, 'hunt', hits); } else if (n > 0) log(G, 'D', 'The Watch misses', 'hunt');
}
function thingWakes(G, from, to, steps) {   // the walk goes into, out of or through the Thing's halls: no way around them of that length
  if (!tableHas(G, 'thing') || from === to) return; var m = AT.mine, d = dist(from, steps, function (r) { return r !== m; });
  if (from === m || to === m || d[to] == null) G.pend = { h: 'tileq', side: 'G', d: { k: 'thing', back: G.pend } }; }
function charLv(G, c, list) { return c === 'kindled' && ((list || [c]).length === 1 || list.length === 2 && list.some(function (x) { return SMALL.indexOf(x) >= 0; })) ? 4 : walkLv(c); }
function tableHuntMods(G, t, dmg) { return dmg; }

// ================================================================ the battle halves: one round, from the open cards to the end of the losses
// Order = the initiative numbers: 0 cancel, 1 before anything, 2 first attacks, 3 changes to the combat roll, (roll) 4 changes to the re-roll, (re-roll) 5 more hits, 6 before the losses, (losses) 7 after them.
// On equal numbers the defender's card goes first. A step that needs an answer sets B.stage 'cbq' and waits; cbAnswer goes on. B.r = what this round has collected so far.
function inBattle(G, B, side) {   // the units of a side that fight (the rearguard is out of G.A while the battle lasts)
  var ar = bArmies(G, B), a = side === B.as ? ar.att : ar.def, x = { r: 0, e: 0, l: 0, pt: 0, cv: 0, cvE: 0, shE: 0, grE: a && a.gr ? a.gr[1] : 0 };
  for (var n in a || {}) { x.r += a[n][0]; x.e += a[n][1]; if (n === 'pt') x.pt += a[n][2]; else x.l += a[n][2]; if (n === 'cv') { x.cv += a[n][0] + a[n][1]; x.cvE = a[n][1]; } if (n === 'sh') x.shE += a[n][1]; }
  if (side === 'D' && B.deed) x.l = Math.max(0, x.l - B.deed.l); x.u = x.r + x.e; return x;
}
function bMute(B, c) { return B.r && B.r.mute === c; }
function bComps(G, B) { return bChars(G, B, 'D').filter(function (c) { return !bMute(B, c); }); }
function wraithLead(G, B) { if (B.white) return 0; var x = inBattle(G, B, 'G'), w = x.pt + (bChars(G, B, 'G').indexOf('marshal') >= 0 ? CHARS.marshal.ld : 0); return Math.max(0, w - (B.r ? B.r.restW : 0)); }
function leadOf(G, B, side) {   // leadership now: leaders, wraiths, champions, and the Cult's cataphracts while Hierax is in play
  var x = inBattle(G, B, side), r = B.r || { restC: {}, restW: 0 };
  if (side === 'D' && r.lcut) { var lc = r.lcut, full; r.lcut = 0; full = leadOf(G, B, 'D'); r.lcut = lc; return Math.max(0, full - lc); }
  if (side === 'D') return x.l + (G.sp && x.grE && bChars(G, B, 'D').indexOf('abbot') >= 0 ? x.grE : 0) + bComps(G, B).reduce(function (t, c) { return t + (r.restC[c] || c === 'kindled' && B.white ? 0 : CHARS[c].ld); }, 0) + (G.gv ? gvLead(G, B) : 0);
  return x.l + wraithLead(G, B) + bChars(G, B, 'G').reduce(function (t, c) { return t + (c === 'marshal' || r.restC[c] ? 0 : CHARS[c].ld); }, 0) + (isOnMap(G, 'vael') ? (x.cvE || 0) + (G.mp ? x.shE || 0 : 0) : 0);
}
var CAPTAINS = ['orrin', 'kestrel', 'darian', 'sylwen', 'brokk', 'queen'];   // +1 combat strength each
function diceOf(G, B, side) { return Math.min(5, inBattle(G, B, side).u + (side === 'D' ? bComps(G, B).filter(function (c) { return isAlt(G, c) && c !== 'kestrel' ? altHome(c, B.to) : CAPTAINS.indexOf(c) >= 0 || c === 'oak' && inWood(B); }).length : G.sp && bChars(G, B, 'G').indexOf('below') >= 0 ? 2 : 0) + (G.pp && side === 'G' ? ppStrong(G, B) : 0)); }
function baseNeed(G, B, side) { return side === B.as && (B.siege || B.round === 1 && !B.sortie && (REG[B.to].set === 'city' || REG[B.to].set === 'fort')) ? 6 : 5; }   // storming walls, or the first throw at a city or fortification
function inWood(B) { return landOf(B.to) === 'va' || B.to === 'whisperwood' || B.to === 'corvel'; }
function cbNeed(G, B, side, k) {   // may this battle half be played now
  var x = inBattle(G, B, side), cs = side === 'D' ? bChars(G, B, 'D').filter(function (c) { return c !== 'oak' || oakHome(G.C.oak); }) : [], ld = side === 'D' && (x.l > 0 || cs.length > 0), w = side === 'G' ? wraithLead(G, B) : 0;
  switch (k) {
    case 'shine': case 'dark': return G.F.loc === B.to && G.F.road < 0;
    case 'blade': return cs.some(function (c) { return SMALL.indexOf(c) >= 0; }); case 'holy': return cs.indexOf('orrin') >= 0 || cs.indexOf('kindled') >= 0; case 'sword': return cs.indexOf('kestrel') >= 0 || cs.indexOf('queen') >= 0;
    case 'mighty': case 'defy': case 'brave': return cs.length > 0; case 'death': case 'fate': case 'sudden': return ld;
    case 'roots': case 'dusk': case 'thorn': return inWood(B); case 'ground': return !!landOf(B.to) && natSide(landOf(B.to)) === 'D'; case 'charge': case 'valour': case 'kill': return x.e > 0;
    case 'cruel': return w >= 2; case 'dread': case 'terror': case 'stench': return w >= 1; case 'breath': case 'words': return wraithsIn(G, B) > 0;
    case 'bane': return dist(B.to, 2)[AT.mine] != null; case 'engine': return x.cv > 0 && B.siege;   // the defender is inside a stronghold
    case 'beasts': return x.shE > 0;
    case 'banner': return cs.indexOf('queen') >= 0 || !!G.gv && !!gvBanner(G, cs); case 'vain': return w >= 1; case 'gvgod': return gvInBattle(G, B, true).length > 0; case 'gvhope': return gvInBattle(G, B).length > 0; case 'gvwax': return !!G.gv && govs(G).some(function (n) { return gvReg(G, n) === B.to; }); case 'withdraw': return ld && !B.siege; case 'masters': return bChars(G, B, 'G').length > 0; case 'servant': return leadersG(G, B).length > 0; case 'bane2': return dist(B.to, 2)[AT.mine] != null || bChars(G, B, 'G').indexOf('below') >= 0;
  }
  return true;
}
function wraithsIn(G, B) { return inBattle(G, B, 'G').pt + (bChars(G, B, 'G').indexOf('marshal') >= 0 ? 1 : 0); }
function combatOK(G, B, side, cid) {
  var c = CARD[cid]; if (!c || c.deck[0] !== side) return false;
  if (side === 'G' && B.glory) return false; if (CALL[cid]) return !(side === 'D' && (B.to === 'citadel' && tableHas(G, 'folly') || B.nod && B.round <= 1 && !bChars(G, B, 'D').length)) && ppCall(G, B, cid);
  if (side === 'D' && (B.to === 'citadel' && tableHas(G, 'folly') || tableHas(G, 'folly2') && (B.to === 'citadel' || B.to === gvReg(G, 'au')) || B.nod && B.round <= 1 && !bChars(G, B, 'D').length)) return false;
  return cbNeed(G, B, side, c.cb.op);
}
function battleCards(G, B, side) { var h = G.hand[side].slice(); if (side === 'G' && tableHas(G, 'thing')) h.push(tableCard(G, 'thing')); if (G.pp) for (var k in CALL) h.push(k); return h.filter(function (c) { return combatOK(G, B, side, c); }); }   // the Thing may fight from the table
function takeBattleCard(G, side, c) { if (CALL[c]) return; var h = G.hand[side], i = h.indexOf(c); if (i >= 0) h.splice(i, 1); else G.table[side].splice(G.table[side].indexOf(c), 1); }
function roleOf(B, side) { return side === B.as ? 'att' : 'def'; }
function cbQ(G, B, side, k, opts) { B.stage = 'cbq'; B.q = { k: k, side: side, o: opts }; G.pend.side = side; return true; }
function cbMoves(G, B) { return B.q.o.map(function (o) { return { t: 'cbq', k: B.q.k, v: o.v, w: o.w }; }); }
function cbLose(G, B, side, n) { B.hits = { att: 0, def: 0 }; B.hits[roleOf(B, side)] = n; casualties(G, B); }   // losses in the middle of a round; casualties comes back through cbNext
function cbHurt(G, B, side, n, what) { log(G, other(side), what + ': ' + n + ' hit' + (n === 1 ? '' : 's'), 'round'); if (!n) return false; B.r.x[other(side)] += n; cbLose(G, B, side, n); return true; }
function cbRound(G, B) {
  B.r = { i: 0, op: {}, cancel: {}, x: { D: 0, G: 0 }, restC: {}, restW: 0, mute: null, plus: { D: 0, G: 0 }, lplus: { D: 0, G: 0 }, less: { D: 0, G: B.less || 0 }, max: { D: 5, G: 5 }, nolead: { D: 0, G: 0 }, auto: { D: 0, G: 0 }, hit: { D: 0, G: 0 }, cut: { D: 0, G: 0 } };
  ['att', 'def'].forEach(function (r) { if (B.cards[r]) B.r.op[r === 'att' ? B.as : B.ds] = CARD[B.cards[r]].cb.op; }); B.r.used = { att: B.cards.att || null, def: B.cards.def || null }; if (/^(roots|dusk|thorn)$/.test(B.r.op.D) && isOnMap(G, 'oak')) oakWakes(G);
  B.last = null; if (G.gv && gvRound(G, B)) return; cbGo(G, B);
}
function cbNext(G, B) { B.r.i++; cbGo(G, B); }
function cbSteps(B) { var a = B.ds, b = B.as, s = []; s.push(['white']); [0, 1, 2, 3].forEach(function (i) { s.push([i, a], [i, b]); }); s.push(['roll']); s.push([4, a], [4, b]); s.push(['reroll']); if (B.sg) s.push(['doom'], ['deed']); s.push([5, a], [5, b], [6, a], [6, b]); s.push(['loss'], [7, a], [7, b], [8, a], [8, b]); return s; }
function cbGo(G, B) {
  var S = cbSteps(B), guard = 0;
  while (guard++ < 40) {
    if (B.r.i >= S.length || !inBattle(G, B, B.as).u || !units(bArmies(G, B).def)) { if (G.pp && ppWind(G, B)) return; cbEnd(G, B); return; }   // an army that is gone ends the round
    var st = S[B.r.i], wait = typeof st[0] === 'string' ? CBSTEP[st[0]](G, B) : cbOp(G, B, st[0], st[1]); if (wait) return; B.r.i++;
  }
}
function cbEnd(G, B) {
  var u = B.r.used, r1 = B.round === 1, g = B.gone || 'cas'; if (!B.last) cbShow(G, B); ['att', 'def'].forEach(function (r) { if (u[r] && !CALL[u[r]]) G.disc.push(u[r]); }); B.cards = {}; B.r = null; B.q = null; B.gone = null;
  var c = u[roleOf(B, 'G')]; if (r1 && c && !CALL[c] && !isChief(G) && G.C.marshal === (B.as === 'G' && !B.siege && !B.sortie ? B.from : B.to)) {   // the Marshal in a battle: a battle card in the first round draws a card from its deck
    drawCard(G, 'G', CARD[c].deck); log(G, 'G', 'The Marshal draws a card', 'draw'); if (handLimit(G, 'G')) { B.late = g; return; } }
  cbFinish(G, B, g);
}
function cbFinish(G, B, g) { if (g === 'cas') afterCas(G, B); else if (g === 'walls') intoWalls(G, B); else cbLeave(G, B, g); }
function cbLeave(G, B, to) {   // 'scouts': the army slips away before the throw
  if (B.ds === 'D') { retreatArmy(G, B, to); return; }
  var fr = B.siege || B.sortie ? B.to : B.from, k = B.sortie ? 'IN' : 'A', cs = charsAt(G, fr, 'D').filter(function (c) { return !B.rearC || B.rearC.indexOf(c) < 0; }); if (k === 'A') { var u = {}, a = G.A[fr]; for (var n in a) u[n] = a[n].slice(); rearBack(G, B); /* first: else a Court army in the walls comes out onto the rearguard */ moveArmy(G, 'D', fr, to, u, cs); } endBattle(G, B, 'retreat');
}
var CBSTEP = {
  white: function (G, B) { if (B.round > 1 || B.white != null || bChars(G, B, 'D').indexOf('kindled') < 0 || !wraithsIn(G, B)) return false; return cbQ(G, B, 'D', 'white', [{ v: 1, w: 'Silence the Lamp Wraiths' }, { v: 0, w: CHARS.kindled.short + ' leads' }]); },
  roll: function (G, B) {
    var r = B.r; ['D', 'G'].forEach(function (s) { var n = Math.min(r.max[s], diceOf(G, B, s)); if (r.less[s]) n = Math.max(1, n - r.less[s]); var d = []; for (var i = 0; i < n; i++) d.push(d6(G)); r['d' + s] = d; r['n' + s] = baseNeed(G, B, s); r['u' + s] = inBattle(G, B, s).u; }); return false; },
  reroll: function (G, B) {
    var r = B.r; ['D', 'G'].forEach(function (s) {
      var d = r['d' + s], need = r['n' + s], ok = function (x, p) { return x === 6 || x !== 1 && x + p >= need; }, panic = s === 'G' && r.op.D === 'panic' && !r.cancel.D, hits = d.map(function (x) { return ok(x, r.plus[s]); }), ones = panic ? d.filter(function (x) { return x === 1; }).length : 0;
      for (var a = 0, j = 0; j < d.length && a < r.auto[s]; j++) if (!hits[j] && !(panic && d[j] === 1)) { hits[j] = 2; a++; }   // a miss turned into a hit
      var L = r.nolead[s] ? 0 : Math.min(5, leadOf(G, B, s) + (B.sg && s === 'G' ? sgTowers(G, B) : 0)), rr = [], rh = 0; for (var k = 0; k < d.length && L > 0; k++) if (!hits[k] && !(panic && d[k] === 1)) { d[k] = d6(G); rr.push(k); L--; if (ok(d[k], r.lplus[s])) { hits[k] = 1; rh++; } }
      if (B.luck === s) { d = r['d' + s] = d.map(function () { return 6; }); hits = d.map(function () { return 1; }); rr = []; } else if (B.luck && !r.masters) { var seen = 0; hits.forEach(function (x, q) { if (x && ++seen > 1) { hits[q] = false; d[q] = 2; } }); }   // the player's first battle of all (set by the screen only)
      if (r.masters && s === 'D') { var six = d.filter(function (x) { return x === 6; }).length; r.hit.D += six; if (six) log(G, 'D', CB.masters.t + ': ' + six + ' more hit' + (six > 1 ? 's' : '') + ' on the Court', 'round'); }
      r['h' + s] = hits.filter(Boolean).length; r['rr' + s] = rr; r['rh' + s] = rh; r['lead' + s] = r.nolead[s] ? 0 : Math.min(5, leadOf(G, B, s) + (B.sg && s === 'G' ? sgTowers(G, B) : 0)); if (ones) { r.hit.D += ones; log(G, 'D', CB.panic.t + ': ' + ones + ' die' + (ones > 1 ? 's' : '') + ' hit the Court', 'round'); } }); return false; },
  doom: function (G, B) { var n = sgOnes(G, B); if (!n) return false; var o = []; for (var i = n; i >= 0; i--) o.push({ v: i, w: i ? 'Spend ' + i + ': ' + (i > 1 ? i + ' ones become sixes' : 'a 1 becomes a 6') : 'Keep the markers' }); return cbQ(G, B, 'G', 'doom', o); },
  deed: function (G, B) { return B.deed ? sgDeedRoll(G, B) : false; },
  loss: function (G, B) {
    var r = B.r, hD = r.hD + r.hit.D, hG = r.hG + r.hit.G; cbShow(G, B, hD, hG); B.hits = { att: 0, def: 0 }; B.hits[roleOf(B, 'G')] = Math.max(0, hD - r.cut.G); B.hits[roleOf(B, 'D')] = Math.max(0, hG - r.cut.D); B.last.takenA = B.hits.att; B.last.takenD = B.hits.def;
    ev(G, { k: 'round', B: JSON.parse(JSON.stringify(B.last)), to: B.to, from: B.from, as: B.as }); casualties(G, B); return true; }
};
function cbShow(G, B, hD, hG) {   // B.last: what the screen shows of this round
  var r = B.r, one = function (s) { return { r: (r['d' + s] || []).slice(), hits: r['h' + s] || 0, need: Math.max(2, (r['n' + s] || 5) - r.plus[s]), rr: r['rr' + s] || [] }; }, pk = function (s) { return { u: r['u' + s] != null ? r['u' + s] : inBattle(G, B, s).u, dice: (r['d' + s] || []).length, lead: r['lead' + s] || 0 }; }, h = { D: hD || 0, G: hG || 0 };
  B.last = { round: B.round, ra: one(B.as), rd: one(B.ds), hA: h[B.as], hD: h[B.ds], takenA: 0, takenD: 0, cards: r.used, A: pk(B.as), D: pk(B.ds) };
  log(G, null, 'Round ' + B.round + ': Empire ' + h.D + ' hit' + (h.D === 1 ? '' : 's') + ', Night Court ' + h.G, 'round');
}
function scoutWays(G, B) {   // 'scouts': free regions next to the army, or behind its walls
  var fr = B.ds === 'D' || B.siege || B.sortie ? B.to : B.from, a = B.ds === 'D' ? bArmies(G, B).def : bArmies(G, B).att; if (B.sortie && B.as === 'D' || B.siege && B.ds === 'D') return [];   // already behind the walls
  var o = adj(fr).filter(function (r) { return !armyAt(G, r, 'G') && !(isSettle(r) && controller(G, r) === 'G') && units(G.A[r]) + units(a) <= 10 && !(B.as === 'D' && !belligerentOK(G, a, r)); }).map(function (r) { return { v: r, w: 'To ' + REG[r].n }; });
  if (B.ds === 'D' && REG[fr].set === 'strong' && controller(G, fr) === 'D' && !inAt(G, fr)) o.push({ v: 'walls', w: 'Behind the walls' }); return o;
}
function cbOp(G, B, step, s) {   // the card of side s at this step; true = waits for an answer
  var r = B.r, k = r.op[s], f = other(s), c = CB[k]; if (!k || r.cancel[s] || k !== 'pcall' && c.i !== step && c.i2 !== step) return false;
  var x = inBattle(G, B, s), nums = function (from, to, w) { var o = []; for (var i = from; i <= to; i++) o.push({ v: i, w: w(i) }); return o; }, first = function (n, need) { return cbHurt(G, B, f, hitsOf(dRoll(G, n), need), c.t); };
  switch (k) {
    case 'defy': bChars(G, B, 'D').forEach(function (h) { r.restC[h] = 1; }); r.cancel.G = 1; log(G, 'D', c.t + ': the Court\'s card is cancelled', 'round'); return false;
    case 'bats': if (r.op.D) { if (!r.cancel.D) r.cancel.D = 1; } else r.lplus.G++; return false;
    case 'scouts': var w = scoutWays(G, B); return w.length ? cbQ(G, B, 'D', k, w) : false;
    case 'words': var cs = bChars(G, B, 'D'); if (cs.length === 1) { r.mute = cs[0]; return false; } return cs.length ? cbQ(G, B, 'G', k, cs.map(function (h) { return { v: h, w: CHARS[h].short }; })) : false;
    case 'sudden': return first(Math.min(5, leadOf(G, B, 'D')), baseNeed(G, B, 'D')); case 'charge': return first(Math.min(5, x.e), baseNeed(G, B, 'D')); case 'bane': case 'bane2': return first(3, 4);
    case 'gvred': case 'gvbat': case 'gvrun': return gvFight(G, B, k);
    case 'gvgod': var gl = gvInBattle(G, B, true); return gl.length ? first(Math.max.apply(null, gl.map(function (n) { return n === 'va' && B.round === 1 ? 3 : CHARS[GOV[n].c].ld; })), 3) : false;
    case 'gvhope': var gh = gvInBattle(G, B); if (gh.length && G.gv[gh[0]].st === 'up') gvWake(G, gh[0], gvReg(G, gh[0])); r.lplus[s]++; return false;
    case 'gvwax': (govs(G).some(function (n) { return gvReg(G, n) === B.to && gvBad(G, n); }) && s === 'G' ? [s] : [s, f]).forEach(function (q) { r.plus[q]++; r.lplus[q]++; }); return false;
    case 'banner': var bc = bChars(G, B, 'D'); r.restC[bc.indexOf('queen') >= 0 && !(G.gv && gvBanner(G, bc)) ? 'queen' : G.gv && gvBanner(G, bc) || 'queen'] = 1; r.nolead.G = 1; return false; case 'vain': var vw = Math.min(5, wraithLead(G, B)); return vw ? cbQ(G, B, 'G', k, nums(1, vw, function (i) { return i + ' of leadership'; })) : false;
    case 'masters': r.nolead.G = 1; r.plus.G += 2; r.masters = 1; return false;
    case 'servant': var sv = leadersG(G, B); if (sv.length > 1) return cbQ(G, B, 'G', k, sv.map(function (h) { return { v: h, w: CHARS[h].short + ' rests: ' + CHARS[h].ld + ' Empire ' + (CHARS[h].ld > 1 ? 'dice' : 'die') + ' less' }; })); serve(G, B, sv[0]); return false;
    case 'pcall': return ppFight(G, B, step, s, r.used[roleOf(B, s)], x);
    case 'withdraw': if (r.hG + r.hit.G - r.cut.D > 0) { r.cut.D++; B.must = 1; } return false;
    case 'shine': case 'dark': case 'despair': r.plus[s]++; r.lplus[s]++; if (k === 'despair') { r.plus[f]++; r.lplus[f]++; } return false;
    case 'strife': [s, f].forEach(function (q) { r.plus[q] += 2; r.lplus[q] += 2; }); return false;
    case 'holy': case 'valour': case 'engine': r.plus[s]++; return false; case 'roots': r.plus[s] += 2; return false;
    case 'brave': r.less.G += bChars(G, B, 'D').length; return false; case 'dusk': r.max.G = 2; return false; case 'day': r.max.G = 3; return false; case 'ground': r.plus.G--; return false;
    case 'cruel': if (wraithLead(G, B) >= 2) { r.restW += 2; r.plus.G++; } return false;
    case 'terror': if (wraithLead(G, B) >= 1) { r.restW++; r.lplus.G++; } return false;
    case 'dread': return wraithLead(G, B) ? cbQ(G, B, 'G', k, nums(1, wraithLead(G, B), function (i) { return i + ' of leadership'; })) : false;
    case 'stench': if (wraithLead(G, B) >= leadOf(G, B, 'D') && wraithLead(G, B)) r.nolead.D = 1; return false;
    case 'relent': return cbQ(G, B, s, k, nums(0, Math.min(2, x.u + x.e), function (i) { return i ? 'Take ' + i + ', +' + i : 'Take none'; }));
    case 'beasts': if (step === 3) r.plus.G++; else if (r.hG + r.hit.G + r.x.G > r.hD + r.hit.D + r.x.D) r.hit.G++; return false;
    case 'mighty': var m = bComps(G, B).filter(function (h) { return CHARS[h].ld && !r.restC[h] && !(h === 'kindled' && B.white); }); if (!m.length) return false; if (m.length > 1) return cbQ(G, B, 'D', k, m.map(function (h) { return { v: h, w: CHARS[h].short + ' strikes' }; })); r.restC[m[0]] = 1; r.auto.D++; return false;
    case 'sword': var hh = bComps(G, B).indexOf('queen') >= 0 ? 'queen' : bComps(G, B).indexOf('kestrel') >= 0 ? 'kestrel' : null; if (hh) { r.restC[hh] = 1; r.auto.D += hh === 'queen' ? 2 : 1; } return false;
    case 'quarter': if (r.hD > 0) r.hit.D++; return false; case 'thorn': if (r.hD > 0) r.hit.D += 2; return false;
    case 'wall': if (r.hG + r.hit.G >= 2) r.cut.D++; return false;
    case 'blade': var mi = bChars(G, B, 'G'); return r.rhD > 0 && mi.length ? cbQ(G, B, 'D', k, mi.map(function (h) { return { v: h, w: CHARS[h].short + ' falls' }; }).concat([{ v: '', w: 'Keep the hit' }])) : false;
    case 'fate': var o = []; if (r.rhD >= 1 && x && inBattle(G, B, 'G').pt) o.push({ v: 'wraith', w: 'A Lamp Wraith' }); if (r.rhD >= 2) bChars(G, B, 'G').forEach(function (h) { o.push({ v: h, w: CHARS[h].short }); }); if (o.length === 1) { cbTake(G, B, k, o[0].v); return false; } return o.length ? cbQ(G, B, 'D', k, o) : false;
    case 'death': if (r.hG + r.hit.G - r.cut.D <= 0) return false; var q = [{ v: '', w: 'Nobody' }]; if (x.l) q.push({ v: 'l', w: 'A strategos, 1 hit' }); bChars(G, B, 'D').forEach(function (h) { q.push({ v: h, w: CHARS[h].short + ', ' + bLv(h) + ' hit' + (bLv(h) > 1 ? 's' : '') }); }); return cbQ(G, B, 'D', k, q);
    case 'breath': if (!r.rhG) return false; var b = []; if (inBattle(G, B, 'D').l) b.push({ v: 'l', w: 'A strategos' }); bChars(G, B, 'D').forEach(function (h) { if (bLv(h) <= r.rhG) b.push({ v: h, w: CHARS[h].short }); }); if (b.length === 1) { cbTake(G, B, k, b[0].v); return false; } return b.length ? cbQ(G, B, 'G', k, b) : false;
    case 'onslaught': return cbQ(G, B, s, k, nums(0, Math.min(4, x.u + x.e), function (i) { return i ? 'Take ' + i + ', throw ' + i : 'Take none'; }));
    case 'host': return inBattle(G, B, 'G').u >= 2 * inBattle(G, B, 'D').u ? cbHurt(G, B, 'D', 1, c.t) : false;
    case 'kill': return x.e ? first(Math.min(5, x.e), 5) : false;
  }
  return false;
}
function leaderFalls(G, B, side) { var ar = bArmies(G, B), a = side === B.as ? ar.att : ar.def; for (var n in a) if (n !== 'pt' && a[n][2] > 0) { a[n][2]--; loseUnit(G, n, 2); log(G, side, 'A strategos falls', 'death'); return; } }
function cbTake(G, B, k, v) {
  if (!v) return;
  if (v === 'wraith') { var ar = bArmies(G, B), a = B.as === 'G' ? ar.att : ar.def; if (a.pt && a.pt[2]) { a.pt[2]--; G.R.pt[2]++; log(G, 'D', 'A Lamp Wraith is driven off', 'death'); } }
  else if (v === 'l') { leaderFalls(G, B, 'D'); if (k === 'death') B.r.cut.D++; } else { if (k === 'death') B.r.cut.D += bLv(v); if (k === 'blade') B.r.cut.G++; killChar(G, v, 'battle'); }
}
function cbAnswer(G, B, mv) {
  var q = B.q, r = B.r, v = mv.v, s = q.side; B.q = null; B.stage = 'round';
  if (q.k === 'gvcapt' || q.k === 'gvstop') { gvRoundA(G, B, q, v); if (!gvRound(G, B)) cbGo(G, B); return; }
  switch (q.k) {
    case 'doom': sgSpend(G, B, v); break; case 'deedfall': sgFall(G, B, v); if (B.deed && B.r.falls && sgDeedRoll(G, B)) return; break;
    case 'white': B.white = v ? 1 : 0; break; case 'scouts': B.gone = v; cbEnd(G, B); return; case 'words': r.mute = v; break;
    case 'vain': r.restW += v; r.lcut = v; break; case 'servant': serve(G, B, v); break; case 'pcall': if (ppFightA(G, B, v)) return; break;
    case 'dread': r.restW += v; r.less.D += v; break; case 'mighty': r.restC[v] = 1; r.auto.D++; break;
    case 'relent': r.plus[s] += v; if (v) { cbLose(G, B, s, v); return; } break;
    case 'onslaught': if (v) { r.ons = v; r.back = 1; cbLoseThen(G, B, s, v); return; } break;
    default: cbTake(G, B, q.k, v);
  }
  cbNext(G, B);
}
function cbLoseThen(G, B, s, n) {   // 'onslaught': first throw for the hits one takes, then both sides count them off (the hits I take are inflicted whatever the dice say)
  var h = hitsOf(dRoll(G, n), 4), f = other(s); log(G, s, CB.onslaught.t + ': takes ' + n + ', hits ' + h, 'round'); B.hits = { att: 0, def: 0 }; B.hits[roleOf(B, s)] = n; B.hits[roleOf(B, f)] = h; casualties(G, B); }
function cbPick(G, B, L) {   // a sound answer for the computer player
  var q = B.q, o = q.o, r = B.r, me = inBattle(G, B, q.side).u, foe = inBattle(G, B, other(q.side)).u, hi = o[o.length - 1], byLv = function (l) { return l.slice().sort(function (a, b) { return (CHARS[b.v] ? CHARS[b.v].lv + CHARS[b.v].ld : 0) - (CHARS[a.v] ? CHARS[a.v].lv + CHARS[a.v].ld : 0); }); }, v;
  switch (q.k) {
    case 'gvcapt': case 'gvstop': v = gvCbPick(G, B, q); break; case 'doom': v = o[0].v; break; case 'deedfall': var dh = r.hG + r.hit.G - r.cut.D, du = inBattle(G, B, 'D'); v = dh >= du.r + 2 * du.e || dh >= 2 && o.some(function (x) { return x.v === 'l'; }) ? o[1].v : ''; break;
    case 'white': v = wraithLead(G, B) >= 2 ? 1 : 0; break; case 'scouts': v = (o.filter(function (x) { return x.v === 'walls'; })[0] || o.filter(function (x) { return armyAt(G, x.v, 'D') || dawnHold(G, x.v); })[0] || o[0]).v; break;
    case 'dread': v = Math.min(3, hi.v); break; case 'relent': v = me >= foe + 3 ? hi.v : me > foe ? Math.min(1, hi.v) : 0; break; case 'onslaught': v = me >= foe + 2 ? Math.min(hi.v, foe * 2, me - foe) : 0; break;
    case 'death': var hits = r.hG + r.hit.G - r.cut.D, u = inBattle(G, B, 'D'); v = hits >= u.r + 2 * u.e && o.length > 1 ? byLv(o.filter(function (x) { return x.v && x.v !== 'l'; }))[0] || o[1] : o.filter(function (x) { return x.v === 'l'; })[0] && u.l > 1 ? { v: 'l' } : o[0]; v = v.v; break;
    case 'breath': case 'words': v = byLv(o)[0].v; break; case 'blade': v = byLv(o.filter(function (x) { return x.v; }))[0].v; break; case 'fate': v = (byLv(o.filter(function (x) { return x.v !== 'wraith'; }))[0] || o[0]).v; break; default: v = o[0].v;
  }
  return { t: 'cbq', k: q.k, v: v, w: o.filter(function (x) { return x.v === v; })[0].w };
}
// ================================================================ gifts of champions that use a die
var GIFT = { darian: 'au', sylwen: 'gr', brokk: 'df' };   // in a city or stronghold of his own nation any die calls it one step toward war
function giftAt(G, c, l) { return G.x && G.x.smithy && c === 'brokk' ? (l === 'ironreach' || l === 'westdelve') && controller(G, l) === 'D' : landOf(l) === GIFT[c] && dawnHold(G, l); }
function heroActs(G, side, i, f, kinds, asFace) {
  var o = []; if (PFACE[f]) return o;   // the die of the peoples is never "any die"
  if (side === 'D') {
    if (!G.F.hid && guideOf(G) === 'kestrel' && f !== 'C' && !asFace) o.push({ a: 'chide' });
    if (G.sp) o = o.concat(kpGifts(G, kinds, asFace));
    if (kinds.indexOf('M') < 0 && !asFace) for (var c in GIFT) { if (isAlt(G, c)) continue; var n = GIFT[c], l = G.C[c]; if (isOnMap(G, c) && giftAt(G, c, l) && G.pol[n].s > 0 && (G.pol[n].a || G.pol[n].s > 1)) o.push({ a: 'dip', n: n, h: c }); }
  } else {
    if (isOldVoice(G)) { if ((f === 'M' || f === 'X') && !asFace && isOnMap(G, 'voice') && !G.flags.turn.voice) dieActions(G, side, i, 'C').forEach(function (m) { if (/^(lmove|lattack|sortie)$/.test(m.a) && m.from === G.C.voice) o.push(m); }); }
    else if (f === 'M' && isOnMap(G, 'voice') && !G.flags.turn.voice) dieActions(G, side, i, 'A').forEach(function (m) { if (m.a !== 'skip' && m.a !== 'dropt') o.push(m); });
    if (kinds.indexOf('M') >= 0 && isOnMap(G, 'vael') && controller(G, 'corvel') === 'G') { if (cultSpots(G).length) o.push({ a: 'cult', k: 'all' }); var a = G.A.corvel; if (a && a.cv && a.cv[0] > 0 && G.R.cv[1] > 0 && !inAt(G, 'corvel')) o.push({ a: 'cult', k: 'arms' }); }
  }
  return asFace ? o : o.concat(dropActs(G, side, f));
}
function cultSpots(G) { return G.R.cv[0] > 0 ? REGIONS.filter(function (r) { return r.nat === 'cv' && isSettle(r.id) && controller(G, r.id) === 'G' && !armyAt(G, r.id, 'D') && !inAt(G, r.id) && units(G.A[r.id]) < 10; }).map(function (r) { return r.id; }) : []; }
function cultAct(G, k) {   // Hierax: one skutatos in each settlement of the Cult, or two skutatoi of his tower become cataphracts
  if (k === 'all') { cultSpots(G).forEach(function (r) { putIn(G, 'G', r, 'cv', 'r'); }); return; }
  var a = G.A.corvel.cv; for (var i = 0; i < 2 && a[0] > 0 && G.R.cv[1] > 0; i++) { a[0]--; a[1]++; G.R.cv[0]++; G.R.cv[1]--; } log(G, 'G', 'Hierax arms cataphracts at ' + REG.corvel.n, 'recruit'); ev(G, { k: 'recruit', rid: 'corvel', nat: 'cv', u: 'e' });
}
// ================================================================ estimates: for the odds on the screen and for the computer players
var CBEST = {   // a battle half as plain numbers for my side / the foe (an average where it depends on the dice)
  shine: { plus: 1 }, dark: { plus: 1 }, holy: { plus: 1 }, valour: { plus: 1 }, engine: { plus: 1 }, cruel: { plus: 1 }, beasts: { plus: 1 }, roots: { plus: 2 }, mighty: { hit: 0.7 }, sword: { hit: 0.7 }, quarter: { hit: 0.8 }, thorn: { hit: 1.6 }, fate: { hit: 0.3 }, blade: { hit: 0.2 },
  sudden: { hit: 0.5 }, charge: { hit: 0.6 }, bane: { hit: 1.5 }, kill: { hit: 0.6 }, host: { hit: 0.8 }, onslaught: { hit: 0.4 }, relent: { plus: 1, own: 1 }, wall: { shield: 0.6 }, death: { shield: 1 }, terror: { lead: 1 }, breath: { hit: 0.3 },
  brave: { foe: { dice: -1 } }, day: { foe: { dice: -1.5 } }, dusk: { foe: { dice: -2.5 } }, dread: { foe: { dice: -1 } }, ground: { foe: { minus: 1 } }, stench: { foe: { nolead: 1 } }, words: { foe: { lead: -1 } }, panic: { hit: 0.7 }, strife: { plus: 2, foe: { plus: 2 } }, despair: { plus: 1, foe: { plus: 1 } }, defy: {}, bats: { lead: 1 }, scouts: { stop: 1 }, withdraw: { shield: 1 }, masters: { plus: 2, nolead: 1, foe: { hit: 0.8 } }, servant: { foe: { dice: -1.5 } }, banner: { foe: { nolead: 1 } }, vain: { foe: { lead: -2 } }, bane2: { hit: 1.5 } };
function blankM() { return { plus: 0, dice: 0, lead: 0, shield: 0, hit: 0, minus: 0, nolead: 0, reroll: 0, stop: 0, siege: 0 }; }
function cardOps(G, B) {   // what the open cards are worth in the next throw
  var m = { att: blankM(), def: blankM() }, c = B.cards || {}, k = function (r) { return c[r] && CARD[c[r]].cb.op; }; ['def', 'att'].forEach(function (r) { var o = k(r), f = r === 'att' ? 'def' : 'att', x = o && CBEST[o]; if (!x || k(f) === 'defy' || k(f) === 'bats') return;
    ['plus', 'dice', 'lead', 'shield', 'hit', 'minus', 'nolead', 'stop'].forEach(function (q) { if (x[q]) m[r][q] += x[q]; if (x.foe && x.foe[q]) m[f][q] += x.foe[q]; }); }); ['att', 'def'].forEach(function (r) { m[r].dice = Math.round(m[r].dice); }); return m;
}
function armyStrength(G, B, side, a, mods) { var d = diceOf(G, B, side) + ((mods && mods.dice) || 0); return { u: units(a), dice: Math.max(1, Math.min(5, d)), lead: mods && mods.nolead ? 0 : Math.min(5, leadOf(G, B, side)) }; }
function cbWorth(G, B, side, k) {   // how good is this battle half right now, about 0 to 3
  var me = inBattle(G, B, side), foe = inBattle(G, B, other(side)), big = me.u >= 4 ? 1 : 0.6, x = CBEST[k];
  switch (k) {
    case 'pcall': return 1.2;
    case 'scouts': return side === B.ds && foe.u >= me.u * 1.6 && scoutWays(G, B).length ? 2.4 : -1; case 'defy': case 'bats': return B.cards.att ? 1.8 : k === 'bats' ? 0.5 : 0.2; case 'strife': return me.u >= foe.u * 1.5 ? 1.6 : me.u * 1.6 < foe.u ? -1 : 0.4; case 'despair': return me.u >= foe.u * 1.5 ? 0.9 : 0;
    case 'host': return me.u >= 2 * foe.u ? 2 : 0; case 'onslaught': return me.u >= foe.u + 2 ? 1.2 : 0; case 'relent': return me.u >= foe.u + 2 ? 1 : 0.1; case 'sudden': return leadOf(G, B, side) * 0.7; case 'charge': return Math.min(5, me.e) * 0.7; case 'kill': return Math.min(5, me.e) * 0.6; case 'bane': case 'bane2': return 2.2; case 'withdraw': return side === B.as ? 0.3 : 0.6; case 'masters': return leadOf(G, B, 'G') <= 1 ? 1.6 : 0.5; case 'brave': return bChars(G, B, 'D').length * 0.7; }
  if (!x) return 0; var f = x.foe || {}; return ((x.plus || 0) * 1.3 + (x.hit || 0) * 1.5 + (x.shield || 0) * 1.2 + (x.lead || 0) * 0.5 - (f.dice || 0) * 0.6 + (f.minus || 0) * 1.2 + (f.nolead ? 1 : 0)) * big;
}
function raiseWorth(G, op) { var n = (op.u || []).length * (op.pairs || 1); return n * (natSide(op.nat) === 'D' ? 0.42 : 0.16); }
function cardWorth(G, s, cid) {   // what the event half is worth now, in the units of the war player (10 = the war)
  var c = CARD[cid], v = c.tab ? ({ mail: 0.7, axes: 0.7, horn: 0.7, staff: 1.2, lastgates: 1.5, vigil: 0.6, oldman: 0.2, sorrow: 0.4, crows: 0.6, thing: 0.5, seer: 1.6, tongue: 0.7, folly: 1.2, bribes: 0.7, noreturn: 1, lore: 0.6, gates: 0.9, despair: 0.8, stone: 0.7, door: 0.3, lines: 0.9, eyes: 0.7, sails: 0.9, armed: 0.6, huge: 0.6, sea: 0.8, glory: 0.7, trust: 0.8, nobody: 0.7, guard: 0.7 }[c.tab] || 0.5) : 0, t = WAR.taint(G), F = G.F, w = guideOf(G) === 'wretch', x;
  c.eff.forEach(function (o) {
    switch (o.o) {
      case 'tile': v += WAR.W.tile; break; case 'heal': v += Math.min(w && o.wretch || o.n, F.taint) * t * (o.at ? 0.1 : 1); break; case 'healroll': v += Math.min(F.taint, guideOf(G) === o.who ? 2 : 1) * t; break; case 'draw': v += 0.42 * (o.n || 1); break; case 'willdie': v += 0.3; break;
      case 'wretchgo': v += w ? Math.max(0.3, F.hid ? WAR.walk(G, 1) : WAR.W.hide) : 0; break; case 'sepx': x = WAR.send(G); v += Math.max(0, x.v, compOnMap(G).length ? WAR.moveHero(G).v : 0); break; case 'charmove': v += Math.max(0, WAR.moveHero(G).v); break; case 'nzmove': v += WAR.wraith(G); break;
      case 'pol': v += (o.n && G.pol[o.nat].s ? WAR.call(G, o.nat) : 0); break; case 'polpick': v += 0.9; break; case 'if': o.q.forEach(function (q) { if (q.o === 'atwar') v += o.at.some(function (r) { return compOnMap(G).some(function (h) { return G.C[h] === at1(r); }); }) ? 0.9 : 0; }); break;
      case 'rec': v += raiseWorth(G, o) * Math.min(1, recSpots(G, s, o).length); break; case 'ifarmy': v += anyArmy(G, o.at, s) ? 0.7 : 0; break; case 'legionrec': v += 1; break; case 'legion': v += 1; break; case 'upgrade': v += 0.3; break; case 'forge': v += 0.35; break; case 'tribes': v += 0.4; break; case 'gonorth': v -= 0.2; break;
      case 'hitroll': case 'songs': x = hitTargets(G, s, o); v += (o.o === 'songs' ? 1 : x.length ? o.n * 0.33 : 0) * WAR.W.unit[other(s)]; break; case 'eagles': v += 0.5; break; case 'wood': v += 2.4; break; case 'challenge': v += 0.4; break; case 'sail': v += 0.8; break; case 'killlead': v += 0.3; break;
      case 'attack': x = cardAttacks(G, s, o).map(function (m) { return WAR.attack(G, s, m.from, m.to); }); v += x.length ? Math.max.apply(null, x) + (o.rounds ? 0.8 : 0) : -1; break; case 'move': x = WAR.marches(G, s, {}); v += x.slice(0, o.n).reduce(function (q, y) { return q + Math.max(0, y.v) * 0.6; }, 0); break;
      case 'far': case 'woses': v += 0.35; break; case 'ride': v += 0.4; break; case 'command': v += 0.4; break; case 'fleet': x = fleetOpts(G).filter(function (m) { return m.t === 'eatk'; }).map(function (m) { return WAR.attack(G, s, m.from, m.to); }); v += x.length ? Math.max(0.3, Math.max.apply(null, x)) : 0.6; break;
      case 'hunttile': v += t * (o.mode === 'taint' ? 1.5 : 1.2); break; case 'taintroll': v += t * (w ? 0.5 : 1.5); break; case 'wound': v += t * (F.taint <= 3 ? 2 : 1); break; case 'lure': v += 1.2 * t; break; case 'breakup': v += 0.7; break; case 'frost': v += 0.4; break; case 'eyes': v += F.road >= 0 ? 0.6 : 0.2; break; case 'dawnless': v += G.dice.D.filter(function (f, i) { return f === 'W' && !G.used.D[i]; }).length * 1.1 - 0.3; break; case 'crow': v += 0.8; break;
      case 'glass': v += 0.7; break; case 'sgarm': v += 0.8; break; case 'mask': v += 0.42 + Math.max.apply(null, [0].concat(riderKeys(G).map(function (k) { return riderBest(G, k); }))); break; case 'spyhand': v += G.hand.D.length ? 0.6 : -1; break; case 'anydraw': if (!G.pp) v += 0.42; break;
      default: if (G.gv) v += gvWorth(G, s, o); if (G.sp) v += kpWorth(G, s, o); if (G.pp) v += ppWorth(G, s, o);
    }
  }); return v - 0.22;
}
function cardAnswer(G, s, ms) {   // the computer player's answer to a question a card or a guide asks; null = not one of mine
  var p = G.pend, d = p.d, F = G.F, val = function (l) { return CHARS[l].lv + CHARS[l].ld; }, best = function (f) { var b = null, bv = -1e9; ms.forEach(function (m) { var v = f(m) + aiRand(G) * 0.01; if (v > bv) { bv = v; b = m; } }); return b; };
  if (G.gv) { var gq = gvPick(G, s, ms, best); if (gq) return gq; } if (G.sp) { var kq = kpPick(G, s, ms, best); if (kq) return kq; } if (G.pp) { var pq = ppPick(G, s, ms, best); if (pq) return pq; }
  if (p.h === 'effect' && G.x && G.x.glass && /^(glass1|glass2|spyhand|anydraw)$/.test(d.cur.o)) return best(function (m) { return CARD[m.v] ? cardWorth(G, CARD[m.v].deck[0], m.v) : 0; });
  if (p.h === 'battle' && d.stage === 'cbq') return cbPick(G, d);
  if (p.h === 'battle' && (d.stage === 'acard' || d.stage === 'dcard')) { var pts = VP[REG[d.to].set] || 0, me = inBattle(G, d, s).u, foe = inBattle(G, d, other(s)).u, low = AI._lv === 'easy' ? 0.5 : 0; if (low && aiRand(G) < low) return { t: 'bcard', c: null }; var worth = function (m) { return !m.c ? 0.3 : (CALL[m.c] ? ppCallWorth(G, d, s, m.c) : cbWorth(G, d, s, CARD[m.c].cb.op)) * (pts ? 0.8 : 0.5) - Math.max(0, cardWorth(G, s, m.c) + (cardPre(G, s, CARD[m.c]) ? 0.2 : -0.3)) * 0.7 - (me + foe < 3 ? 0.6 : 0); }; if (G.sg) { var dp = s === 'D' && sgDeedPick(G, d, ms, Math.max.apply(null, ms.filter(function (m) { return m.t === 'bcard'; }).map(worth))); if (dp) return dp; ms = ms.filter(function (m) { return m.t !== 'deed'; }); } return best(worth); }
  if (p.h === 'tileq') { if (d.k === 'staff') return ms[d.why === 'road' || F.taint >= 3 ? 0 : 1]; return d.k === 'sorrow' ? ms[0] : ms[0]; }
  if (p.h === 'damage') {
    var has = function (t) { return ms.filter(function (m) { return m.t === t; })[0]; }, tb = ms.filter(function (m) { return m.t === 'htab'; }), soft = tb.filter(function (m) { return CARD[m.c].tab !== 'mail'; })[0], mail = tb.filter(function (m) { return CARD[m.c].tab === 'mail'; })[0];
    if (d.dmg > 0 && soft && (d.dmg === 1 || F.taint >= 4 || F.road >= 0)) return soft; if (mail && (d.dmg >= 3 || F.road >= 0 && (d.dmg >= 2 || d.t.stop))) return mail; if (has('gsep') && F.road < 0) return has('gsep'); if (has('gshow') && (F.road >= 0 || F.taint >= 8)) return has('gshow'); if (has('gsep') && F.taint + d.dmg >= 9) return has('gsep');
    var ab = ms.filter(function (m) { return m.t === 'absorb'; }), g = ab.filter(function (m) { return m.c !== 'random'; })[0]; if (!has('taint')) return ab[ab.length - 1]; if (ab.length && (F.taint + d.dmg >= 9 || d.dmg >= 3 && F.taint >= 4)) return g && (CHARS[g.c].lv <= d.dmg || F.taint + d.dmg >= 11) ? g : ab[ab.length - 1]; return has('taint');
  }
  if (p.h === 'sep' && d.cs) return best(function (m) { return WAR.post(G, m.cs[0], m.to); });
  if (p.h !== 'effect') return null; var op = d.cur, o = op.o; WAR.fresh();
  return best(function (m) {
    if (m.t === 'eskip') return 0; if (m.t === 'epick') return -5;
    switch (m.t) {
      case 'sep': return m.cs.length > 1 ? -3 : WAR.post(G, m.cs[0], m.to) - (m.cs[0] === guideOf(G) ? 0.4 : 0); case 'cm': return WAR.post(G, m.c, m.to) - (isOnMap(G, m.c) ? WAR.post(G, m.c, G.C[m.c]) : 0) - ((m.cs || []).length > 1 ? 0.1 : 0);
      case 'mv': return WAR.march(G, s, m.from, m.to, m.u); case 'eatk': return WAR.attack(G, s, m.from, m.to) - (X_may(op, d) ? 0.1 : 0); case 'erec': return (m.k === 'r' ? 0 : 0.3) + WAR.raise1(G, s, m.rid, m.k, m.nat); case 'epol': return 1 + (natSide(m.n) === s ? WAR.call(G, m.n) : G.pol[m.n].s === 1 ? 1 : 0.5);
      case 'ehit': return (VP[REG[keyRid(m.r)].set] || 0) * 0.5 - units(keyArmy(G, m.r)) * 0.03 + (o === 'eagles' ? G.A[m.r].pt[2] : 0); case 'eplay': return cardWorth(G, s, m.c); case 'discard': return -cardWorth(G, s, m.c);
      case 'eopt': if (o === 'mask') return riderBest(G, m.v) + WAR.raise1(G, s, m.rid, 'l', 'va'); if (o === 'sgarm') return sgWorth(G, m.rid, m.v.split(':')[1]); if (o === 'eyes') return F.road < 0 && F.hid && G.dice.G.length > 3 && d.got.length < 2 ? 0.2 : F.road >= 0 ? 0.5 : -0.5; if (o === 'frost') return gateDist(m.rid); if (o === 'strike') return m.v === 'hunt' ? G.hb.g * 0.5 : 0.6; if (o === 'lured') return m.v === 'taint' ? -CHARS[op.c].lv * (F.taint >= 7 ? 2 : 0.8) : -val(op.c) * 0.7; if (o === 'leave') return -val(m.v); if (o === 'loseone') return m.v === 0 ? 1 : m.v === 2 ? 0.6 : 0; if (o === 'wretchgo') return m.v === 'hide' ? 1 : WAR.walk(G, 1); if (o === 'command') return m.v === 'raise' ? 0.5 : WAR.wraith(G); if (o === 'follow') return m.v === 'e' ? 0.3 : 0.1; if (o === 'flee') return armyAt(G, m.rid, 'G') ? 1 : 0.5; if (o === 'roost') return -(DIST[m.rid][F.loc] || 0); return m.v === 'GS' ? 0.1 : 0;
    } return 0;
  });
}
function X_may(op, d) { return may(op, OPS[op.o], d); }
