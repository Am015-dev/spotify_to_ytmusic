/* Three and four players: who holds what, whose turn it is, what a seat may do. Rules: plans/party.md. Everything hangs on G.mp; without it nothing here runs.
   Seats: D1 Golden City and Monks, D2 Thrakans, Anatol and Smiths; G1 the Throne with marshal, voice and riders; G2 Cult and Corsairs with the hierophant. Three players: D1 holds the whole Empire.
   G.hand[side] stays one pile for the side, G.mp.own[card] says whose card it is. G.act is still the side; seatToAct(G) the person. */
var MPNAT = { au: 1, gr: 1, va: 2, hl: 2, df: 2, pt: 1, cv: 2, sh: 2 }, MPCHAR = { marshal: 'G1', voice: 'G1', vael: 'G2' };
function mpSetup(G, n) { G.mp = { n: n, lead: { D: 'D1', G: 'G1' }, step: 0, seat: 'D1', own: {}, last: null, now: null, cap: {}, q: [] }; }
function mpSeats(G, s) { return s === 'D' && G.mp.n === 3 ? ['D1'] : [s + '1', s + '2']; }
function mpOther(G, s) { return mpSeats(G, s).filter(function (x) { return x !== G.mp.lead[s]; })[0] || G.mp.lead[s]; }
function mpSeatOf(G, k) { if (!NATIONS[k]) return MPCHAR[k] || null; var s = natSide(k); return s === 'D' && G.mp.n === 3 ? 'D1' : s + MPNAT[k]; }
function mpOwns(G, seat, c) { return (G.mp.own[c] || G.mp.lead[CARD[c].deck[0]]) === seat; }
function mpHand(G, seat) { return G.hand[seat[0]].filter(function (c) { return mpOwns(G, seat, c); }); }
function handOf(G, s) { return G.phand ? evHand(G, s).concat((G.phand[s] || []).filter(function (c) { return !G.mp || !G.mp.me || G.mp.me[0] !== s || mpOwns(G, G.mp.me, c); })) : evHand(G, s); }
function evHand(G, s) { return G.mp && G.mp.me && G.mp.me[0] === s ? mpHand(G, G.mp.me) : G.hand[s] || []; }   // the cards the person at the screen may see
function mpLimit(G, seat) { return mpSeats(G, seat[0]).length > 1 ? 4 : 6; }
function mpLead(G, a) {   // who leads an army: more units, then more elites, then the leading player
  var s = armySide(a || {}), t = {}; if (!s) return null; var se = mpSeats(G, s); if (se.length < 2) return se[0]; se.forEach(function (x) { t[x] = [0, 0]; });
  for (var n in a) { var x = t[mpSeatOf(G, n)]; x[0] += a[n][0] + a[n][1]; x[1] += a[n][1]; }
  var p = t[se[0]], q = t[se[1]]; return p[0] !== q[0] ? se[p[0] > q[0] ? 0 : 1] : p[1] !== q[1] ? se[p[1] > q[1] ? 0 : 1] : G.mp.lead[s];
}
function mpMixed(G, a) { return natsIn(a).map(function (n) { return mpSeatOf(G, n); }).filter(function (x, i, l) { return l.indexOf(x) === i; }).length > 1; }
// ---- whose turn
function seatToAct(G) {
  var m = G.mp, p = G.pend; if (!m) return null; var s = sideToAct(G);
  if (p) {
    if (p.d && p.d.seat) return p.d.seat;
    if (p.h === 'battle') { var ar = bArmies(G, p.d), a = s === p.d.as ? ar.att : ar.def; return a && units(a) ? mpLead(G, a) : m.lead[s]; }
    if (p.h === 'trim') { var t = G[p.d.k][p.d.rid], w = mpOther(G, s), last = m.tr && m.tr.rid === p.d.rid ? m.tr.seat : null; if (last === w) w = m.lead[s]; return natsIn(t).some(function (n) { return mpSeatOf(G, n) === w && t[n][0] + t[n][1]; }) ? w : w === m.lead[s] ? mpOther(G, s) : m.lead[s]; }
    if (/^(damage|reveal|guide|tileq)$/.test(p.h) || p.h === 'sep' && p.d.back && p.d.back.h === 'damage') return m.lead[s];
    return m.seat[0] === s && G.phase === 'act' ? m.seat : m.lead[s];
  }
  return G.phase === 'act' ? m.seat : m.lead[s];
}
function mpOrder(G) { return [mpOther(G, 'D'), mpOther(G, 'G'), G.mp.lead.D, G.mp.lead.G]; }   // three players: D1 stands in both Empire places
function mpNextActor(G, first) {
  var m = G.mp, o = mpOrder(G); if (G.act === 'D' && !first) { m.last = m.now; m.now = null; }
  if (!left(G, 'D') && !left(G, 'G')) { endActions(G); return; }
  m.step = first ? 0 : (m.step + 1) % 4; while (!left(G, o[m.step][0])) m.step = (m.step + 1) % 4;
  m.seat = o[m.step]; G.act = m.seat[0];
}
// ---- the start of a round: cards, limits, one swap; a queue of questions
function mpStart(G) {
  var m = G.mp; m.now = null; m.q = [];
  if (G.turn > 1) ['D', 'G'].forEach(function (s) { m.lead[s] = mpOther(G, s); });
  ['D', 'G'].forEach(function (s) {
    var se = [m.lead[s]].concat(mpSeats(G, s).length > 1 ? [mpOther(G, s)] : []);
    se.forEach(function (x) { if (G.turn === 1 || se.length < 2) { m.dr = x; drawCard(G, s, s + 'C'); drawCard(G, s, s + 'S'); m.dr = null; } else m.q.push({ h: 'mpdraw', side: s, d: { seat: x } }); });
  });
  ['D', 'G'].forEach(function (s) { if (G.pp && mpSeats(G, s).length > 1) m.q.push({ h: 'mpgive', side: s, d: { seat: m.lead[s] } }); m.q.push({ lim: s }); if (mpSeats(G, s).length > 1) m.q.push({ h: 'mpswap', side: s, d: { seat: m.lead[s], a: null } }); });
}
function mpGo(G) {   // the next question of the queue
  var m = G.mp; while (!G.pend && m.q.length) { var x = m.q.shift(); if (x.lim) { handLimit(G, x.lim); if (G.pend) m.q.unshift({ lim: x.lim }); } else if (x.h === 'mpgive' ? G.phand[x.side].some(function (c) { return mpOwns(G, x.d.seat, c); }) : x.h === 'mpdraw' ? G.deck[x.side + 'C'].length + G.deck[x.side + 'S'].length : mpHand(G, x.d.seat).length && mpHand(G, x.d.seat === m.lead[x.side] ? mpOther(G, x.side) : m.lead[x.side]).length) G.pend = x; }
}
function mpDrawer(G, side) { var m = G.mp; if (m.dr) return m.dr; if (G.pend && G.pend.h === 'battle') { var ar = bArmies(G, G.pend.d), a = side === G.pend.d.as ? ar.att : ar.def; if (a && units(a)) return mpLead(G, a); } return G.phase === 'act' && m.seat[0] === side ? m.seat : m.lead[side]; }
function mpOver(G, side) { return mpSeats(G, side).filter(function (x) { return mpHand(G, x).length > mpLimit(G, x); })[0] || null; }
function mpClean(G) { var h = G.hand.D.concat(G.hand.G, G.pp ? G.phand.D.concat(G.phand.G) : []); for (var c in G.mp.own) if (h.indexOf(c) < 0) delete G.mp.own[c]; h.forEach(function (c) { if (!G.mp.own[c]) G.mp.own[c] = G.mp.lead[CARD[c].deck[0]]; }); }
function mpAnswer(G, mv) {   // draw one card, swap one card
  var p = G.pend, d = p.d, s = p.side, m = G.mp;
  if (mv.t === 'mpdraw') { G.pend = null; m.dr = d.seat; drawCard(G, s, mv.d); m.dr = null; log(G, s, mpName(G, d.seat) + ' draws a card', 'draw'); }
  else if (mv.t === 'mpgive') { G.pend = null; if (mv.c) { m.own[mv.c] = mpOther(G, s); log(G, s, mpName(G, d.seat) + ' hands a card of the peoples on', 'draw'); } }
  else if (!mv.c) G.pend = null;
  else if (!d.a) { d.a = mv.c; d.seat = d.seat === m.lead[s] ? mpOther(G, s) : m.lead[s]; return; }
  else { var x = m.own[d.a]; m.own[d.a] = m.own[mv.c]; m.own[mv.c] = x; G.pend = null; log(G, s, 'The two players of the ' + (s === 'D' ? 'Empire' : 'Court') + ' swap a card', 'draw'); }
  mpGo(G);
}
var MPNAMES = { D1: 'The Golden City', D2: 'The Thrakans', G1: 'The Night Throne', G2: 'The Dark Lamp' };
function mpName(G, seat) { return seat === 'D1' && G.mp.n === 3 ? 'The Empire' : MPNAMES[seat]; }
// ---- which seat may use the event half of a card: null = both
function mpOps(l, f) { (l || []).forEach(function (o) { f(o); if (Array.isArray(o.q)) o.q.forEach(function (q) { mpOps(Array.isArray(q) ? q : [q], f); }); }); }
var MPOWN = { tribes: 'cv', forge: 'pt', fleet: 'sh', gonorth: 'pt', command: 'pt' };
// the player's sign printed on a card (au = the tree: monks and city; va = the horse; pt = the eye; cv = the fan); no sign = both
var MPSIGN = {};
(function () { var add = function (k, l) { l.split(' ').forEach(function (i) { MPSIGN[i] = k; }); };
  add('au', 'ds02 ds06 ds13 ds14 ds15 ds18 ds21 ds24 xgov-dc23 xgov-ds24 xkeepers-dc28 xkeepers-ds25');
  add('va', 'ds03 ds04 ds07 ds09 ds16 ds17 ds19 ds20 ds22 ds23 xgov-ds19 xgov-ds22 xgov-ds16 xkeepers-ds26 xsmithy-ds04 xsmithy-ds19 xsmithy-ds22');
  add('pt', 'gc20 gc24 gs12 gs14 gs15 gs18 gs19 gs20 gs22 gs24 xgov-gs18 xgov-gs25 xkeepers-gc28 xkeepers-gc17 xkeepers-gs25 xkeepers-gs26 xsmithy-gs20 xsmithy-gs22 xsiege-gc20');
  add('cv', 'gc21 gc22 gs02 xsiege-gs02 gs10 gs11 gs13 gs16 gs17 gs21'); })();
function mpCard(G, id) {
  if (!/^(p-|call)/.test(id)) return MPSIGN[id] ? mpSeatOf(G, MPSIGN[id]) : null;
  var c = CARD[id], t = {}, add = function (k) { var x = k && mpSeatOf(G, k); if (x) t[x] = 1; };
  mpOps(c.eff, function (o) { add(o.nat); add(o.home); add(MPOWN[o.o]); if (MPCHAR[o.c]) add(o.c); }); String(c.pre).split(':').slice(1).forEach(function (k) { if (NATIONS[k] || MPCHAR[k]) add(k); });
  var l = Object.keys(t); return l.length === 1 ? l[0] : null;
}
// ---- armies
function mpPart(G, seat, a) { if (!a || mpLead(G, a) === seat) return a; var o = {}; natsIn(a).forEach(function (n) { if (mpSeatOf(G, n) === seat) o[n] = a[n].slice(); }); return o; }   // what of this army the seat may march with
function mpMarch(G, seat, a, u) { return mpLead(G, a) === seat ? mpLead(G, u) === seat : units(u) > 0 && natsIn(u).every(function (n) { return mpSeatOf(G, n) === seat; }); }
function mpBar(G, a, rid) {   // the single Empire player never uses the same nation or the same mixed army twice in a row
  var l = G.mp.last; if (G.mp.n !== 3 || !l || armySide(a || {}) !== 'D') return false; var n = natsIn(a); return n.length === 1 ? l.nats.length === 1 && l.nats[0] === n[0] : l.rid === rid;
}
function mpBarN(G, n) { return G.mp.n === 3 && natSide(n) === 'D' && !!G.mp.last && G.mp.last.nats.indexOf(n) >= 0; }
function mpTouch(G, nats, rid) { var m = G.mp; if (!m || m.n !== 3 || G.act !== 'D' || G.phase !== 'act') return; nats = nats.filter(function (n) { return natSide(n) === 'D'; }); if (!nats.length) return; m.now = m.now || { nats: [], rid: null }; nats.forEach(function (n) { if (m.now.nats.indexOf(n) < 0) m.now.nats.push(n); }); if (rid) m.now.rid = rid; }
function mpArmyOK(G, seat, k, rid) { var a = G[k][rid]; return !!a && mpLead(G, a) === seat && !mpBar(G, a, rid); }
function mpCanMarch(G, seat, rid, lead) {
  var a = G.A[rid]; if (!a || armySide(a) !== seat[0] || mpBar(G, a, rid)) return false; var u = mpPart(G, seat, a); if (!units(u)) return false;
  if (lead && u !== a && !(leadIn(G, u) || charsAt(G, rid, seat[0]).some(function (c) { return CHARS[c].lv > 0 && (seat[0] === 'D' || mpSeatOf(G, c) === seat); }))) return false;
  return adj(rid).some(function (t) { return canEnter(G, seat[0], t) && units(partFor(G, u, t)) > 0; });
}
// ---- the moves a seat may choose from
function mpFilter(G, ms) {
  if (G.win || !ms.length) return ms; var seat = seatToAct(G), s = seat[0], p = G.pend, d = p && p.d, own = function (c) { return mpOwns(G, seat, c); };
  var ok = function (m) {
    if (G.gv && !gvSeat(G, seat, m)) return false;
    switch (m.t) {
      case 'die':
        if (s === 'G' && m.as === 'A' && G.dice.G[m.i] === 'M') { if (seat !== 'G1') return false; }
        switch (m.a) {
          case 'card': var w = own(m.c) && mpCard(G, m.c); if (!own(m.c) || w && w !== seat) return false; if (G.mp.n === 3 && s === 'D') { var bar = false; mpOps(CARD[m.c].eff, function (o) { if ((o.o === 'rec' || o.o === 'atwar') && mpBarN(G, o.nat)) bar = true; }); return !bar; } return true;
          case 'dip': return (m.h || mpSeatOf(G, m.n) === seat) && !mpBarN(G, m.n);
          case 'recruit': return ['r', 'e', 'l'].some(function (k) { return recruitSpots(G, s, k).some(function (r) { return mpRaise(G, seat, r); }); }) || !!G.sg && sgOpts(G, s, { got: [] }).some(function (o) { return mpLead(G, G.A[o.rid]) === seat; });
          case 'minion': return mpSeatOf(G, m.c) === seat; case 'cult': return seat === 'G2';
          case 'lmove': return mpCanMarch(G, seat, m.from, true); case 'amove': return armiesOf(G, s).some(function (r) { return mpCanMarch(G, seat, r); });
          case 'attack': case 'lattack': return mpArmyOK(G, seat, 'A', m.from); case 'sortie': return mpArmyOK(G, seat, 'IN', m.from); case 'bomb': return mpArmyOK(G, seat, 'A', m.from);
          case 'dropt': return s === 'D' || ['A', 'C'].every(function (t) { return mpHand(G, seat).some(function (c) { return CARD[c].type === t; }); });
        } return true;
      case 'mv': var a = p.h === 'amove' ? free4(G, m.from, d) : G.A[m.from]; return !!a && mpMarch(G, seat, a, m.u) && !mpBar(G, G.A[m.from], m.from);
      case 'atk': return !m.u || mpLead(G, m.u) === seat; case 'eatk': return mpArmyOK(G, seat, 'A', m.from) && (!m.u || mpLead(G, m.u) === seat);
      case 'rec': return /[tc]/.test(m.k) ? mpLead(G, G.A[m.rid]) === seat : mpRaise(G, seat, m.rid); case 'trim': return mpSeatOf(G, m.n) === seat;
      case 'discard': case 'pdiscard': case 'mpgive': case 'swap': return !m.c || own(m.c); case 'bcard': return !m.c || G.hand[s].indexOf(m.c) < 0 || own(m.c); case 'eplay': return own(m.c) && [null, seat].indexOf(mpCard(G, m.c)) >= 0;
    } return true;
  }, o = ms.filter(ok);
  return o.length ? o : p && p.h === 'effect' ? [{ t: 'eskip' }] : p && p.h === 'amove' ? [{ t: 'mvdone' }] : p && p.h === 'recruit' ? [{ t: 'recdone' }] : ms;
}
function mpRaise(G, seat, rid) { var n = REG[rid].nat; return mpSeatOf(G, n) === seat && !mpBarN(G, n); }
function mpPick(G, ms) {   // the computer's answer to the two questions of the start
  var p = G.pend, d = p.d, s = p.side, C = G.deck[s + 'C'].length, S = G.deck[s + 'S'].length;
  if (p.h === 'mpgive') return ms[ms.length > 3 ? ms.length - 1 : 0];   // the fourth card would be lost: he hands one on
  if (p.h === 'mpdraw') return ms.filter(function (m) { return m.d === s + (C >= S ? 'C' : 'S'); })[0] || ms[0];
  return ms.filter(function (m) { var w = m.c && mpCard(G, m.c); return w && w !== d.seat; })[0] || ms.filter(function (m) { return !m.c; })[0];   // a card only the other can use is worth a swap
}
// ---- who of the winners has won
function mpWinner(G) {
  if (!G.win) return []; var s = G.win.side, se = mpSeats(G, s), v = {}; if (se.length < 2) return se; se.forEach(function (x) { v[x] = 0; });
  REGIONS.forEach(function (r) { var p = VP[r.set], c = G.ctl[r.id]; if (!p || !r.nat || !c) return; if (natSide(r.nat) === s && c !== s) v[mpSeatOf(G, r.nat)] -= p; if (s === 'G' && natSide(r.nat) !== s && c === s && v[G.mp.cap[r.id]] != null) v[G.mp.cap[r.id]] += p; });
  return v[se[0]] === v[se[1]] ? se : [se[v[se[0]] > v[se[1]] ? 0 : 1]];
}
function mpBad(G) {   // for checkInvariants
  var o = [], m = G.mp, h = G.hand.D.concat(G.hand.G, G.pp ? G.phand.D.concat(G.phand.G) : []); h.forEach(function (c) { if (!m.own[c] || m.own[c][0] !== CARD[c].deck[0]) o.push('owner of ' + c); }); for (var c in m.own) if (h.indexOf(c) < 0) o.push('owner without card ' + c);
  if (!G.pend && !G.win) ['D', 'G'].forEach(function (s) { if (mpOver(G, s)) o.push('hand of ' + mpOver(G, s)); }); return o;
}
