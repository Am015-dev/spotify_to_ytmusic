/* Gloamwar rules engine. All state in one JSON-safe G (no functions); pending questions are {h, side, d}. Node + page.
   API: newGame(o), validMoves(G), performMove(G, mv), sideToAct(G), checkInvariants(G), vpOf(G, side).
   Sides: 'D' Dawn (free peoples), 'G' the Gloam. Combat lives in combat.js, card effects in effects.js. */
var ENG = {};
function rngNext(G) { var t = G.rs = (G.rs + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function d6(G) { return 1 + Math.floor(rngNext(G) * 6); }
function shuffleG(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rngNext(G) * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function other(s) { return s === 'D' ? 'G' : 'D'; }
function natSide(n) { return NATIONS[n].side; }
function log(G, side, txt, k) { G.log.push({ t: G.turn, s: side, x: txt, k: k || '' }); if (G.log.length > 400) G.log.shift(); G.ev.push({ k: 'log', c: k || '', s: side, x: txt }); }
function ev(G, o) { G.ev.push(o); }
function tale(G, o) { if (G.scn) return; o.t = G.turn; o.d = 0; (G.tale = G.tale || []).push(o); }   // plain facts of this war, for its story at the end; d = how far the move changed the race toward the Empire
function warStory(G, me) {   // {lines: at most five things that really happened, in time order, key: what decided it}
  var T = (G.tale || []), nm = function (r) { return REG[r].n; }, base = { capture: 0.05, death: 0.03, taint: 0, war: 0.02, hero: 0.04, minion: 0.02, road: 0.12 }, say = function (e) {
    switch (e.k) {
      case 'capture': return (e.s === 'D' ? 'The Empire took ' : 'The Court took ') + nm(e.rid) + (e.v ? ', ' + e.v + (e.v === 1 ? ' point.' : ' points.') : '.'); case 'death': return CHARS[e.c].short + (e.w === 'hunt' ? ' fell so that the relic could go on.' : ' fell' + (e.w === 'battle' ? ' in battle.' : '.')); case 'taint': return 'The Watch found the relic: ' + e.n + ' corruption, ' + e.to + ' of ' + TAINT_MAX + '.';
      case 'war': return NATIONS[e.n].n.replace(/^The /, '').replace(/^/, 'The ') + ' went to war.'; case 'hero': return CHARS[e.c].n.replace(/,.*/, '') + (e.c === 'queen' ? ' was crowned in ' : CHARS[e.c].gov ? ' woke at ' : ' rose again at ') + nm(e.rid) + '.'; case 'minion': return CHARS[e.c].n.replace(/^The /, 'The ') + ' entered the war.'; case 'road': return 'The relic set foot on the Furnace Road.';
    } return ''; }, seen = {}, L = T.map(function (e) { return { t: e.t, k: e.k, x: say(e), w: Math.abs(e.d) + (base[e.k] || 0), d: e.d }; }).filter(function (l) { if (!l.x || seen[l.x]) return false; seen[l.x] = 1; return true; });
  var top = L.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 5), sg = G.win && G.win.side === 'G' ? -1 : 1, key = L.filter(function (l) { return l.k !== 'death' && l.k !== 'war'; }).sort(function (a, b) { return b.d * sg - a.d * sg; })[0];
  return { lines: L.filter(function (l) { return top.indexOf(l) >= 0; }), key: key && key.d * sg > 0 ? key : null };
}

// ---------------------------------------------------------------- setup
function newGame(o) {
  o = o || {};
  var G = { v: 2, rs: (o.seed || 1) | 0, turn: 0, phase: 'start', act: 'D', A: {}, IN: {}, N: {}, R: {}, dead: {}, ctl: {}, C: {}, pol: {}, log: [], ev: [], win: null, pend: null,
    F: { loc: ELF_START, prog: 0, hid: true, taint: 0, road: -1, guide: 'orrin', tried: false, moved: 0, declared: false },
    pool: [], drawn: [], spec: { D: [], G: [] }, specIn: [], hb: { g: 0, d: 0 }, retrieved: 0, dice: { D: [], G: [] }, used: { D: [], G: [] }, lamps: { D: 3, G: 0 }, lampUsed: { D: 0, G: 0 },
    deck: {}, hand: { D: [], G: [] }, table: { D: [], G: [] }, disc: [], minionSeen: 0, flags: {}, stats: { battles: 0, hunts: 0, tiles: 0 } };
  if (o.x) { var xb = {}; Object.keys(o.x).forEach(function (k) { if (o.x[k]) xb[k] = o.x[k]; }); if (Object.keys(xb).length) G.x = xb; }   // expansion boxes on (no key at all without boxes)
  useMap(G);
  var SU = setupOf(G), RI = reinfOf(G);
  NAT_ORDER.forEach(function (n) { G.pol[n] = { s: NATIONS[n].pol, a: NATIONS[n].act }; G.R[n] = RI[n].slice(); G.dead[n] = [0, 0, 0]; });
  Object.keys(SU).forEach(function (rid) { G.A[rid] = {}; Object.keys(SU[rid]).forEach(function (n) { G.A[rid][n] = SU[rid][n].slice(); }); });
  if (G.x && G.x.smithy) G.pol.df.a = true;
  Object.keys(CHARS).forEach(function (c) { if (!CHARS[c].x || G.x && G.x[CHARS[c].x]) G.C[c] = CHARS[c].start; });
  G.pool = HUNT_STD.map(function (t, i) { return { i: i, v: t.v, r: t.r || 0 }; });
  ['DC', 'DS', 'GC', 'GS'].forEach(function (k) { G.deck[k] = shuffleG(G, deckIds(G, k)); });
  if (o.mp) mpSetup(G, o.mp); if (G.x && G.x.keepers) kpSetup(G); if (G.x && G.x.peoples) ppSetup(G); if (G.x && G.x.gov) gvSetup(G); if (G.x && G.x.siege) sgSetup(G);
  if (o.deal) o.deal(G);
  startTurn(G); if (G.sp) kpForms(G);
  return G;
}
// a short war: a starting position in the middle of the war (WARS in data.js). Its regions replace SETUP; the reserves are the full totals
// minus what stands on the board minus what is lost (lost goes to G.dead). Both sides draw their starting hand, alternating their two decks.
function warDeal(id) {
  return function (G) {
    var w = null; WARS.forEach(function (x) { if (x.id === id) w = x; });
    if (!w) throw new Error('no short war ' + id);
    G.war = id;
    var tot = {}; NAT_ORDER.forEach(function (n) { tot[n] = REINF[n].slice(); });
    Object.keys(SETUP).forEach(function (r) { Object.keys(SETUP[r]).forEach(function (n) { for (var i = 0; i < 3; i++) tot[n][i] += SETUP[r][n][i]; }); });
    G.A = {}; Object.keys(w.A).forEach(function (r) { G.A[r] = {}; Object.keys(w.A[r]).forEach(function (n) { G.A[r][n] = w.A[r][n].slice(); }); });
    G.IN = {};
    NAT_ORDER.forEach(function (n) {
      var lost = (w.lost && w.lost[n]) || [0, 0, 0];
      G.dead[n] = lost.slice();
      for (var i = 0; i < 3; i++) {
        var on = 0; for (var r in G.A) if (G.A[r][n]) on += G.A[r][n][i];
        G.R[n][i] = tot[n][i] - on - lost[i];
        if (G.R[n][i] < 0) throw new Error('short war ' + id + ': reserves of ' + n + ' below zero');
      }
    });
    G.ctl = {}; Object.keys(w.ctl || {}).forEach(function (r) { G.ctl[r] = w.ctl[r]; });
    NAT_ORDER.forEach(function (n) { if (w.pol[n]) G.pol[n] = { s: w.pol[n][0], a: !!w.pol[n][1] }; });
    Object.keys(CHARS).forEach(function (c) { if (w.C[c]) G.C[c] = w.C[c]; });
    G.F.loc = w.loc; G.F.taint = w.taint; G.minionSeen = w.minionSeen || 0;
    G.lamps = { D: w.lamps.D, G: w.lamps.G };
    fixGuide(G);
    for (var k = 0; k < w.hand; k++) ['D', 'G'].forEach(function (s) { drawCard(G, s, s + (k % 2 ? 'S' : 'C')); });
  };
}
function sideToAct(G) { useMap(G); return G.pend ? G.pend.side : G.act; }

// ---------------------------------------------------------------- army helpers
function units(a) { var u = 0; if (!a) return 0; for (var n in a) u += a[n][0] + a[n][1]; return u; }
function leaders(a) { var l = 0; if (!a) return 0; for (var n in a) l += a[n][2]; return l; }
function leadIn(G, a) { return leaders(a) + (a && a.cv && isOnMap(G, 'vael') ? a.cv[1] : 0) + (G.mp && a && a.sh && isOnMap(G, 'vael') ? a.sh[1] : 0); }   // card hook: with Hierax in play the Cult's cataphracts lead too
function armySide(a) { for (var n in a) if (a[n][0] + a[n][1] + a[n][2] > 0) return natSide(n); return null; }
function armyAt(G, rid, side) { var a = G.A[rid]; return a && armySide(a) === side && units(a) > 0 ? a : null; }
function anyAt(G, rid, side) { var a = G.A[rid]; return a && armySide(a) === side ? a : null; }   // includes lone Gloamriders
function inAt(G, rid) { var a = G.IN[rid]; return a && units(a) + leaders(a) > 0 ? a : null; }
function charsAt(G, rid, side) { var r = []; for (var c in G.C) if (G.C[c] === rid && (CHARS[c].side || 'D') === side && !(G.legion && G.legion.indexOf(c) >= 0)) r.push(c); return r; }   // heroes with the drowned are in no army
function ownerSide(rid) { var r = REG[rid]; return r.nat ? natSide(r.nat) : null; }
function controller(G, rid) { return G.ctl[rid] || ownerSide(rid); }
function isSettle(rid) { var s = REG[rid].set; return s === 'town' || s === 'city' || s === 'strong'; }
function besieged(G, rid) { return !!inAt(G, rid); }
function clean(G, rid) {   // drop empty entries; FP leaders without units die
  ['A', 'IN'].forEach(function (k) {
    var a = G[k][rid]; if (!a) return; var u = units(a);
    for (var n in a) { if (u === 0 && a[n][2] > 0 && natSide(n) === 'D') { G.dead[n][2] += a[n][2]; a[n][2] = 0; } if (a[n][0] + a[n][1] + a[n][2] === 0) delete a[n]; }
    if (!Object.keys(a).length) delete G[k][rid];
  });
  if (G.N[rid] && !armyAt(G, rid, 'D')) { var c = G.N[rid]; delete G.N[rid]; addUnits(G, 'A', rid, 'pt', 0, 0, c); }   // the Empire army is gone: the riders stand in the region again
}
function ridersAt(G, rid) { var a = G.A[rid], b = G.IN[rid]; return (a && a.pt ? a.pt[2] : 0) + (b && b.pt ? b.pt[2] : 0) + (G.N[rid] || 0); }
function putRider(G, rid, k) { if (armyAt(G, rid, 'D')) G.N[rid] = (G.N[rid] || 0) + k; else addUnits(G, 'A', rid, 'pt', 0, 0, k); }
function subArmy(a, b) { var o = {}; for (var n in a || {}) { var x = b && b[n] || [0, 0, 0], y = [a[n][0] - x[0], a[n][1] - x[1], a[n][2] - x[2]]; if (y[0] + y[1] + y[2] > 0) o[n] = y; } return o; }   // a without b
function copyArmy(a) { var o = {}; for (var n in a || {}) if (a[n][0] + a[n][1] + a[n][2] > 0) o[n] = a[n].slice(); return o; }
function hasArmy(a, u) { for (var n in u) for (var i = 0; i < 3; i++) if (!(u[n][i] >= 0) || u[n][i] !== Math.floor(u[n][i]) || u[n][i] > 0 && (!a || !a[n] || a[n][i] < u[n][i])) return false; return true; }   // u is a real part of a
function addArmy(G, k, rid, u) { for (var n in u || {}) addUnits(G, k, rid, n, u[n][0], u[n][1], u[n][2]); }
function releaseSiege(G, rid) {   // a garrison with no besieger left outside comes out of the walls
  var a = G.IN[rid]; if (!a || !units(a) && !leaders(a)) return; var s = armySide(a); if (armyAt(G, rid, other(s))) return;
  delete G.IN[rid]; evictLone(G, rid, s); var d = G.A[rid] || (G.A[rid] = {}); for (var n in a) { var y = d[n] || (d[n] = [0, 0, 0]); y[0] += a[n][0]; y[1] += a[n][1]; y[2] += a[n][2]; }
}   // characters may stand alone (they are ignored by armies)
function addUnits(G, k, rid, n, r, e, l) { var a = G[k][rid] || (G[k][rid] = {}); var x = a[n] || (a[n] = [0, 0, 0]); x[0] += r; x[1] += e; x[2] += l; }
function adj(rid) { return REG[rid].adj; }
function dist(from, maxd, ok, x) {   // BFS distances; ok(rid) = may pass through; x = {rid: [more neighbours]} (cards of a box)
  var d = {}; d[from] = 0; var q = [from];
  while (q.length) { var c = q.shift(); if (d[c] >= maxd) continue; if (c !== from && ok && !ok(c)) continue; (x && x[c] ? adj(c).concat(x[c]) : adj(c)).forEach(function (a) { if (d[a] == null) { d[a] = d[c] + 1; q.push(a); } }); }
  return d;
}
function atWar(G, n) { return G.pol[n].s === 0; }
function canEnter(G, side, rid) { return !armyAt(G, rid, other(side)) && !barred(G, side, rid); }   // free for army movement: no enemy army units
function natsIn(a) { return Object.keys(a || {}).filter(function (n) { return a[n][0] + a[n][1] + a[n][2] > 0; }); }
function mayCross(G, n, to) { var tn = REG[to].nat; return atWar(G, n) || !tn || tn === n; }   // a nation not At War may not cross another nation's border
function belligerentOK(G, a, to) { return natsIn(a).every(function (n) { return n === 'pt' && a[n][0] + a[n][1] === 0 || mayCross(G, n, to); }); }   // riders are always at war
function partFor(G, a, to) { var o = {}; natsIn(a).forEach(function (n) { if (mayCross(G, n, to)) o[n] = a[n].slice(); else if (n === 'pt' && a[n][2]) o[n] = [0, 0, a[n][2]]; }); return o; }   // the part of an army that may go there


// ---------------------------------------------------------------- political track
function wake(G, n, why, src) { if (n === 'va' && tableHas(G, 'tongue') && !(src === 'hero' || src === 'relic' || src === 'hallowmead' || src === 'shieldkeep')) return; if (natSide(n) === 'D' && !G.pol[n].a) { G.pol[n].a = true; log(G, 'D', NATIONS[n].n + ' wakes' + (why ? ' (' + why + ')' : ''), 'pol'); if (G.gv) gvHeal(G, n); } }
function polStep(G, n, k, why) {
  k = k || 1; var p = G.pol[n], p0 = p.s;
  for (var i = 0; i < k; i++) { if (p.s === 0) break; if (p.s === 1 && !p.a) break; if (natSide(n) === 'D' && why === 'dip' && !p.a && tableHas(G, 'bribes')) break; p.s--; if (natSide(n) === 'D' && (why === 'attacked' || why === 'capture' || why === 'hero')) tableDrop(G, 'bribes'); if (p.s === 0) { log(G, natSide(n), NATIONS[n].n + ' goes to war', 'war'); tale(G, { k: 'war', n: n }); } }
  if (G.gv && p.s < p0 && natSide(n) === 'D') gvHeal(G, n);
}
function attackedNations(G, a, why, rid) { natsIn(a).forEach(function (n) { if (a[n][0] + a[n][1] === 0) return; wake(G, n, why, rid); polStep(G, n, 1, why); }); }

// ---------------------------------------------------------------- victory points
function vpOf(G, side) { useMap(G); var v = 0; REGIONS.forEach(function (r) { if (!VP[r.set] || !r.nat) return; if (natSide(r.nat) !== side && G.ctl[r.id] === side) v += VP[r.set]; }); return v; }
function capture(G, rid, side) {
  if (!isSettle(rid) || controller(G, rid) === side) return;
  G.stats['k' + side] = (G.stats['k' + side] || 0) + 1;   // settlements taken (chapter stars)
  var own = ownerSide(rid); if (own === side) delete G.ctl[rid]; else { G.ctl[rid] = side; var n = REG[rid].nat; wake(G, n, 'lost ' + REG[rid].n, rid); polStep(G, n, 1, 'capture'); }
  if (G.mp) { if (own === side) delete G.mp.cap[rid]; else G.mp.cap[rid] = mpLead(G, armyAt(G, rid, side)) || G.mp.lead[side]; }
  log(G, side, (side === 'D' ? 'Empire' : 'Night Court') + ' takes ' + REG[rid].n + (VP[REG[rid].set] ? ' (+' + VP[REG[rid].set] + ' VP)' : ''), 'capture');
  if (G.sp) kpCapture(G, rid, side);
  ev(G, { k: 'capture', rid: rid, s: side }); tale(G, { k: 'capture', rid: rid, s: side, v: VP[REG[rid].set] || 0 });
}
function checkRingWin(G) {
  if (G.win) return true;
  if (G.F.taint > TAINT_MAX) G.F.taint = TAINT_MAX;
  if (G.F.taint >= TAINT_MAX && G.scn && G.scn.goal && G.scn.goal.own && typeof CAMPX !== 'undefined' && !CAMPX.met(G, G.scn.goal, G.scn.side)) G.F.taint = TAINT_MAX - 1;   // a hunting chapter (goal.own): only the player's own hunts can finish the Relic
  if (G.F.taint >= TAINT_MAX) { G.win = { side: 'G', why: 'taint' }; G.phase = 'over'; log(G, 'G', 'Corruption claims the Relic', 'win'); return true; }
  if (G.F.road >= ROAD_STEPS) { G.win = { side: 'D', why: 'kiln' }; G.phase = 'over'; log(G, 'D', 'The Relic is unmade in the Furnace', 'win'); return true; }
  return false;
}
function checkMilitary(G) {
  if (G.win) return true;
  if (vpOf(G, 'G') >= VPWIN.G) { G.win = { side: 'G', why: 'vp' }; G.phase = 'over'; log(G, 'G', 'The Night Court conquers the West', 'win'); return true; }
  if (vpOf(G, 'D') >= VPWIN.D) { G.win = { side: 'D', why: 'vp' }; G.phase = 'over'; log(G, 'D', 'The Empire breaks the Night Court', 'win'); return true; }
  return false;
}

// ---------------------------------------------------------------- turn flow
function diceCount(G, side) { var n = DICE0[side]; for (var c in CHARS) if (CHARS[c].die === side && G.C[c] && G.C[c] !== 'out' && G.C[c] !== 'dead') n++; n = Math.min(n, DICEMAX[side]); if (G.scn && G.scn.xd) n = Math.max(1, n + (G.scn.xd[side] || 0)); return n; }   // a Story chapter's fronts/event can add or take a die (arc.js)
function drawCard(G, side, k) { if (k[1] === 'P') return ppDraw(G, side); var d = G.deck[k]; if (!d.length) return null; var c = d.pop(); G.hand[side].push(c); if (G.mp) G.mp.own[c] = mpDrawer(G, side); return c; }
function startTurn(G) {
  G.turn++; G.phase = 'start';
  G.retrieved = G.hb.d; if (G.sp) kpTurn(G); if (G.gv) gvTurn(G); G.hb = { g: 0, d: 0 }; G.lampUsed = { D: 0, G: 0 }; G.F.tried = false; G.F.moved = 0; G.F.declared = false; G.flags.turn = {};
  if (G.mp) mpStart(G); else ['D', 'G'].forEach(function (s) { drawCard(G, s, s + 'C'); drawCard(G, s, s + 'S'); }); if (G.pp) ['D', 'G'].forEach(function (s) { ppDraw(G, s); });
  log(G, null, 'Round ' + G.turn, 'turn');
  G.phase = 'company'; G.act = 'D';
  if (G.mp) mpGo(G); else handLimit(G, 'D') || handLimit(G, 'G');
}
function handLimit(G, side) { if (G.pp && ppOver(G, side)) { G.pend = { h: 'pdiscard', side: side, d: { back: G.pend } }; if (G.mp) G.pend.d.seat = ppOver(G, side); return true; } if (G.mp) { var ov = mpOver(G, side); if (ov) G.pend = { h: 'discard', side: side, d: { seat: ov, back: G.pend } }; return !!ov; } if (G.hand[side].length > 6) { G.pend = { h: 'discard', side: side, d: { back: G.pend } }; return true; } return false; }
function companions(G) { var o = COMPANIONS.filter(function (c) { return G.C[c] === 'F'; }); if (G.C.tame === 'F') o.push('tame'); return o; }
function huntRange(G) { var mx = Math.max(1, companions(G).length); mx = Math.min(mx, diceCount(G, 'G')); var mn = G.retrieved > 0 ? 1 : 0; if (G.scn && G.scn.hmod) mx = Math.max(mn, Math.min(diceCount(G, 'G'), mx + G.scn.hmod)); return [mn, mx]; }   // a Story chapter's watchtower/event moves the Watch's cap (arc.js)
function rollDice(G) {
  G.phase = 'act';
  var nd = diceCount(G, 'D'), ng = diceCount(G, 'G') - G.hb.g;
  G.dice.D = []; G.dice.G = []; G.used = { D: [], G: [] };
  var fd = G.flags.forceDice && G.turn === 1 ? G.flags.forceDice : null;
  for (var i = 0; i < nd; i++) G.dice.D.push(fd ? fd.D[i % fd.D.length] : FACES.D[d6(G) - 1]);
  var gz = 0; for (var j = 0; j < ng; j++) { var f = fd ? fd.G[j % fd.G.length] : FACES.G[d6(G) - 1]; if (f === 'Y') { G.hb.g++; gz++; } else G.dice.G.push(f); }
  if (G.gv) gvRoll(G); if (G.pp) gz += ppRoll(G);
  G.dice.D.forEach(function () { G.used.D.push(false); }); G.dice.G.forEach(function () { G.used.G.push(false); });
  log(G, null, 'Dice: Empire rolls ' + G.dice.D.length + ', Night Court rolls ' + G.dice.G.length, 'dice');   // critic 7: words, not face letters
  ev(G, { k: 'roll', D: G.dice.D.slice(), G: G.dice.G.slice(), gz: gz }); G.act = 'D'; if (G.sp) { kpRoll(G, nd, ng, gz); return; } if (G.gv && gvAfterRoll(G)) return; nextActor(G, true);
}
function left(G, s) { return G.used[s].filter(function (u) { return !u; }).length; }
function nextActor(G, first) {
  if (G.win) return; if (G.mp) { mpNextActor(G, first); return; }
  var a = first ? 'D' : other(G.act);
  if (left(G, a) === 0) a = other(a);
  if (left(G, a) === 0) { endActions(G); return; }
  G.act = a;
}
function endActions(G) {
  if (G.F.road >= 0 && !G.F.tried) { G.F.taint++; log(G, 'D', 'The Relic lingers on the Furnace Road: +1 corruption', 'taint'); if (checkRingWin(G)) return; }
  tableEndOfTurn(G);
  if (typeof campCheck === 'function' && G.scn && campCheck(G)) return;
  if (checkMilitary(G)) return;
  startTurn(G);
}
function gateDist(rid) { return Math.min(DIST[rid].wraithpass, DIST[rid].blackgate); }
function journey(G) { var d0 = gateDist(ELF_START); if (G.F.road >= 0) return (d0 + G.F.road) / (d0 + ROAD_STEPS); return Math.max(0, d0 - Math.max(0, gateDist(G.F.loc) - G.F.prog)) / (d0 + ROAD_STEPS); }   // share of the Relic's walk done: to a gate, then the Furnace Road
function race(G, s) {   // how near a side is to a win, 0..1: its two routes, the nearer one weighted 0.7 (war-sim and the story use it)
  var a = s === 'D' ? vpOf(G, 'D') / VPWIN.D : vpOf(G, 'G') / VPWIN.G, b = s === 'D' ? journey(G) : G.F.taint / TAINT_MAX;
  return 0.7 * Math.max(a, b) + 0.3 * Math.min(a, b);
}

// ---------------------------------------------------------------- the Lantern
function guideOf(G) { var cs = companions(G); if (!cs.length) return G.C.wretch === 'F' ? 'wretch' : null; return cs.indexOf(G.F.guide) >= 0 ? G.F.guide : cs.sort(function (a, b) { return CHARS[b].lv - CHARS[a].lv; })[0]; }
function fixGuide(G) {
  var cs = companions(G); if (G.C.tame === 'F') { if (cs.length > 1) { G.F.guide = 'tame'; delete G.F.pickGuide; kpLevels(G); return; } G.C.tame = 'dead'; cs = []; }   // the tame wretch always guides; left alone he is the old one again
  if (!cs.length) { if (G.C.wretch === 'out' && G.F.road < 99) { G.C.wretch = 'F'; log(G, 'D', 'The Hollow Wretch creeps in to guide the Relic', 'comp'); } G.F.guide = G.C.wretch === 'F' ? 'wretch' : null; return; }
  var top = Math.max.apply(null, cs.map(function (c) { return CHARS[c].lv; }));
  if (cs.indexOf(G.F.guide) < 0 || CHARS[G.F.guide].lv < top) { var eq = cs.filter(function (c) { return CHARS[c].lv === top; }); G.F.guide = eq[0]; if (eq.length > 1) G.F.pickGuide = 1; }
}
function noRoadStop(rid) { return true; }
function companyDist(G, from, maxd) { return dist(from, maxd, null, G.pp && ppWays(G, 1)); }
function declareTargets(G) {
  if (!G.F.hid || G.F.road >= 0) return [];
  return Object.keys(companyDist(G, G.F.loc, G.F.prog)).filter(function (r) { return r !== G.F.loc || G.F.prog > 0 || dawnHold(G, r) && (G.F.taint > 0 || !G.pol[REG[r].nat].a); });   // staying is a declaration too: a day of rest in a city heals again
}
function dawnHold(G, rid) { var s = REG[rid].set; return (s === 'city' || s === 'strong') && ownerSide(rid) === 'D' && controller(G, rid) === 'D'; }
function declare(G, to) { tableDrop(G, 'lastgates'); 
  var from0 = G.F.loc, walk0 = G.F.prog; G.F.loc = to; G.F.prog = 0; G.F.declared = true; log(G, 'D', 'The Relic is declared at ' + REG[to].n, 'company');
  if (dawnHold(G, to)) { tableDrop(G, 'sorrow'); tableDrop(G, 'crows'); wake(G, REG[to].nat, 'the Relic arrives', 'relic'); if (G.F.taint > 0) { G.F.taint--; log(G, 'D', 'Rest in ' + REG[to].n + ': corruption -1', 'heal'); } }
  ev(G, { k: 'company', rid: to }); thingWakes(G, from0, to, walk0); if (G.sp) kpPath(G, from0, to, walk0, true);
}
function enterRoad(G) {
  G.F.road = 0; G.F.prog = 0; log(G, 'D', 'The Relic sets foot on the Furnace Road', 'company');
  G.drawn.forEach(function (t) { if (t.v === 'eye') G.pool.push(t); }); G.drawn = G.drawn.filter(function (t) { return t.v !== 'eye'; });
  G.specIn.forEach(function (k) { G.pool.push(specialTile(k)); }); G.specIn = [];
  ev(G, { k: 'road' }); tale(G, { k: 'road' });
}
function specialTile(k) { var s = HUNT_SPECIAL[k]; return { sp: k, v: s.v, r: s.r || 0, stop: s.stop || 0 }; }
function addSpecial(G, k) { if (G.F.road >= 0) G.pool.push(specialTile(k)); else G.specIn.push(k); log(G, HUNT_SPECIAL[k].side, 'Watch tile added: ' + HUNT_SPECIAL[k].n, 'hunt'); }
function drawTile(G) {
  if (!G.pool.length) { var back = G.drawn.filter(function (t) { return !t.sp; }); G.drawn = G.drawn.filter(function (t) { return t.sp; }); G.pool = back; log(G, null, 'The bag of watch tiles is refilled', 'hunt'); }
  if (!G.pool.length) return { v: 0, r: 0 };
  var i = Math.floor(rngNext(G) * G.pool.length), t = G.pool.splice(i, 1)[0]; G.drawn.push(t); G.stats.tiles++; return t;
}
function gvHuntPlus(G) { return G.gv && isOnMap(G, 'gvrun') && G.F.road < 0 && DIST[G.C.gvrun][G.F.loc] <= 1 ? 1 : 0; }   // Drakos beside the relic: +1 on every roll again
function rerollReasons(G) {
  var rid = G.F.loc, n = [];
  if (REG[rid].set === 'strong' && controller(G, rid) === 'G') n.push('stronghold');
  if (armyAt(G, rid, 'G') || G.pp && ppWatch(G, rid)) n.push('army');
  if ((ridersAt(G, rid) > 0 || G.C.marshal === rid)) n.push('riders');
  return n;
}
var OWN_CAP = 2;   // hunting chapters: one own hunt counts at most this much corruption toward the goal (goal.cap overrides)
function sentNear(G) { var rr = riderRegions(G), lc = G.F.loc; return Object.keys(G.F.sent || {}).some(function (r) { return rr.indexOf(r) >= 0 && (r === lc || (G.F.road < 0 && DIST[r][lc] <= 1)); }); }
function ownHunt(G) { G.F.hown = (G.hb.own || 0) > 0 && sentNear(G) ? 1 : 0; }   // bookkeeping for hunting chapters: the Night Court's own dice in the Watch + riders it sent (this chapter) to where the Relic was last seen or next to it (on the Furnace Road: at its gate)
function companyMove(G, byCard) {   // one step: hunt roll (or road tile)
  G.F.tried = true;
  var toBox = !byCard && !tableHas(G, 'lastgates') && !(G.sp && !byCard && kpAside(G));   // card hook: ds01 keeps the dice out of the box
  if (G.F.road >= 0) { ownHunt(G); askTile(G, 'road', 0); if (toBox) G.hb.d++; return; }
  G.F.prog++; G.F.moved++; log(G, 'D', 'The Relic moves on (step ' + G.F.prog + ')', 'company');
  huntRoll(G); if (toBox) G.hb.d++;   // the die goes in after the hunt
}
function tileDamage(G, t, why, hits) {
  if (t.v === 'eye') return why === 'road' ? G.hb.g + G.hb.d : why === 'hunt' ? hits : 0;
  if (t.v === 'die') return d6(G);
  return t.v;
}
function tileName(t) { if (t.sp) return HUNT_SPECIAL[t.sp].n; return (t.v === 'eye' ? 'the Watch' : t.v === 'die' ? 'a die' : String(t.v)) + (t.crown ? ' with a diadem' : '') + (t.r ? ' + reveal' : ''); }
function killChar(G, c, why) {
  var was = G.C[c]; G.C[c] = 'dead'; log(G, CHARS[c].side || 'D', CHARS[c].n + ' falls' + (why ? ' (' + why + ')' : ''), 'death'); ev(G, { k: 'death', c: c, rid: was }); tale(G, { k: 'death', c: c, w: why || '' }); if (G.gv) gvDead(G, c);
  if (was === 'F') fixGuide(G); if (G.sp) kpFalls(G, c, was, why);
}
function finishDamage(G) {
  var p = G.pend.d; G.pend = p.back || null; if (p.base < 0 && !p.dead) G.F.taint = Math.max(0, G.F.taint + p.base);
  if (p.dmg > 0) { if (p.own) G.F.oc = (G.F.oc || 0) + Math.min(p.dmg, (G.scn && G.scn.goal && G.scn.goal.cap) || OWN_CAP); G.F.taint = Math.min(TAINT_MAX, G.F.taint + p.dmg); log(G, 'D', '+' + p.dmg + ' corruption (' + G.F.taint + '/12)', 'taint'); tale(G, { k: 'taint', n: p.dmg, to: G.F.taint }); }
  if (checkRingWin(G)) return;
  if (p.step) { G.F.road++; log(G, 'D', 'Furnace Road step ' + G.F.road + ' of ' + ROAD_STEPS, 'company'); if (checkRingWin(G)) return; }
  if (p.reveal && p.why === 'strong') { }   // a stronghold's tile comes with a reveal that already happened
  else if (p.reveal && G.F.road < 0) revealCompany(G); else if (p.reveal) { G.F.hid = false; log(G, 'D', 'The Relic is revealed', 'reveal'); }
  if (G.pend && G.pend.h === 'damage') damageOn(G);
}
function revealTargets(G) {
  var d = companyDist(G, G.F.loc, Math.max(0, G.F.prog));
  var t = Object.keys(d).filter(function (r) { return !dawnHold(G, r); }); if (!t.length) t = [G.F.loc]; return t;
}
function revealCompany(G) { tableDrop(G, 'lastgates'); 
  G.F.hid = false; log(G, 'D', 'The Relic is revealed', 'reveal'); ev(G, { k: 'reveal' });
  var t = revealTargets(G);
  if (t.length === 1 || G.F.prog === 0) { placeRevealed(G, t[0]); return; }
  G.pend = { h: 'reveal', side: 'D', d: { back: G.pend } };
}
function courtStrong(G, x) { return REG[x].set === 'strong' && controller(G, x) === 'G' ? 1 : 0; }
function strongPath(G, from, steps) {   // fewest Night Court strongholds on a path of at most `steps` regions (the start, every region passed and the end count): {rid: n}
  var best = {}, cur = {}; cur[from] = courtStrong(G, from); best[from] = cur[from];
  var X = G.pp && ppWays(G, 1); for (var k = 0; k < steps; k++) { var nx = {}; for (var r in cur) (X && X[r] ? adj(r).concat(X[r]) : adj(r)).forEach(function (a) { var v = cur[r] + courtStrong(G, a); if (nx[a] === undefined || v < nx[a]) nx[a] = v; }); for (var b in nx) if (best[b] === undefined || nx[b] < best[b]) best[b] = nx[b]; cur = nx; }
  return best;
}
function placeRevealed(G, rid) {   // the revealed Embassy moves; one Watch tile for each Court stronghold it leaves, passes or enters (the Empire takes the path with the fewest)
  var from = G.F.loc, walked = G.F.prog, n = strongPath(G, from, Math.max(0, G.F.prog))[rid] || 0;
  G.F.loc = rid; G.F.prog = 0; ev(G, { k: 'company', rid: rid });
  for (var i = 0; i < n && !G.win; i++) { log(G, 'G', 'A stronghold of the Court sees them', 'hunt'); askTile(G, 'strong', 0); }
  if (!G.win) { thingWakes(G, from, rid, walked); if (G.sp) kpPath(G, from, rid, walked); }
}
function separate(G, cs, to) {
  if (cs.indexOf('tame') >= 0) { cs = cs.filter(function (c) { return c !== 'tame'; }); kpTameGoes(G, 'he runs from them'); if (!cs.length) { fixGuide(G); return; } }
  cs.forEach(function (c) { G.C[c] = to; activateByChar(G, c, to); }); fixGuide(G);
  log(G, 'D', cs.map(function (c) { return CHARS[c].short; }).join(' and ') + ' leave the Relic for ' + REG[to].n, 'comp'); ev(G, { k: 'charmove', cs: cs, to: to, from: G.F.loc });
}
function activateByChar(G, c, rid) {
  var r = REG[rid]; if (CHARS[c].still || isAlt(G, c) && c !== 'kestrel' || !r.nat || natSide(r.nat) !== 'D' || !(r.set === 'city' || r.set === 'strong') || controller(G, rid) !== 'D') return;
  var cn = CHARS[c].nat; if (!cn || cn === r.nat) wake(G, r.nat, CHARS[c].short + ' arrives', 'hero');
}
function shut(G, rid, side) { return besieged(G, rid) && armySide(G.IN[rid]) === side; }   // a friendly stronghold under siege: nobody walks in or out
function walk(G, from, n, side) {   // where heroes can walk to: they stop at a rival's stronghold and never enter or leave a friendly one under siege
  if (shut(G, from, side)) return [from];
  var d = dist(from, n, function (x) { return !(REG[x].set === 'strong' && controller(G, x) === other(side)) && !shut(G, x, side); }, G.pp && side === 'D' && ppWays(G));
  return Object.keys(d).filter(function (r) { return !shut(G, r, side) && r !== 'opensea'; });
}
function topLv(cs) { return Math.max.apply(null, cs.map(function (c) { return CHARS[c].lv; })); }
function walkLv(c) { return CHARS[c].walk || CHARS[c].lv; }   // some forms of a box walk farther than their level
function topWalk(cs) { return Math.max.apply(null, cs.map(walkLv)); }
function sepTargets(G, cs) { return cs[0] === 'tame' ? [G.F.loc] : walk(G, G.F.loc, G.F.prog + topWalk(cs), 'D'); }
function groupTargets(G, cs) {   // heroes who stand together may walk together, as far as the best of them
  var from = G.C[cs[0]], lv = topWalk(cs) + (G.pend && G.pend.h === 'charmove' && G.pend.d.plus || 0); if (cs.indexOf('kindled') >= 0 && (cs.length === 1 || cs.length === 2 && (cs.indexOf('pell') >= 0 || cs.indexOf('hobb') >= 0))) lv = Math.max(lv, 4 + (G.pend && G.pend.h === 'charmove' && G.pend.d.plus || 0));
  return walk(G, from, lv, 'D').filter(function (r) { return r !== from; });
}
function charTargets(G, c) {
  if (CHARS[c].lv <= 0 || !isOnMap(G, c) || G.legion && G.legion.indexOf(c) >= 0) return [];
  if (c === 'marshal') return REGIONS.map(function (r) { return r.id; }).filter(function (r) { return r !== G.C[c] && riderOK(G, r); });
  if ((CHARS[c].side || 'D') === 'D') return groupTargets(G, [c]);
  return walk(G, G.C[c], CHARS[c].lv, 'G').filter(function (r) { return r !== G.C[c] && riderOK(G, r); });
}
function riderOK(G, rid) { return !(REG[rid].set === 'strong' && controller(G, rid) === 'D' && !armyAt(G, rid, 'G')); }   // anywhere but an Empire stronghold that no Court army besieges
function evictLone(G, rid, side) {   // an army enters a region where riders stand alone: they stay, untouched, beside it (G.N)
  var a = G.A[rid]; if (!a) return; for (var n in a) if (natSide(n) !== side && a[n][0] + a[n][1] === 0 && a[n][2] > 0) { if (n === 'pt') { G.N[rid] = (G.N[rid] || 0) + a[n][2]; } else G.dead[n][2] += a[n][2]; delete a[n]; }
  if (!Object.keys(a).length) delete G.A[rid];
}

// ---------------------------------------------------------------- recruiting
function recruitSpots(G, side, k, evt) {   // k: 'r' | 'e' | 'l'
  var res = [];
  REGIONS.forEach(function (r) {
    var hand = G.gv && side === 'G' && gvHand(G, r.id); if (!isSettle(r.id) || !r.nat || natSide(r.nat) !== side && !hand || controller(G, r.id) !== side) return;
    var n = hand ? 'cv' : r.nat; if (G.gv && side === 'D' && !evt && gvNoRaise(G, r.id, k)) return; if (!evt && !atWar(G, n)) return; var ki = k === 'r' ? 0 : k === 'e' ? 1 : 2; if (G.R[n][ki] <= 0) return;
    if (r.id === 'silverbough' && besieged(G, r.id) && G.C.abbess === r.id) { if (k === 'l' ? units(G.IN[r.id]) : units(G.IN[r.id]) < 5) res.push(r.id); return; }   // the Mother of Argyra calls her people behind the walls too
    if (!evt && besieged(G, r.id)) return; if (armyAt(G, r.id, other(side))) return;
    if (k === 'l' && n === 'pt' && r.set !== 'strong') return; if (k === 'l' && n !== 'pt' && !units(G.A[r.id])) return;   // a strategos never stands alone
    if (k !== 'l' && units(G.A[r.id]) >= 10) return;
    res.push(r.id);
  });
  return res;
}
function recruit(G, rid, k, nat) {
  var n = nat || (G.gv && gvHand(G, rid) ? 'cv' : REG[rid].nat), ki = k === 'r' ? 0 : k === 'e' ? 1 : 2; if (G.R[n][ki] <= 0) return false;
  if (ki < 2 || n !== 'pt') evictLone(G, rid, natSide(n));
  if (G.mp) mpTouch(G, [n]);
  G.R[n][ki]--; var where = besieged(G, rid) && controller(G, rid) === natSide(n) && !armyAt(G, rid, natSide(n)) ? 'IN' : 'A';
  addUnits(G, where, rid, n, ki === 0 ? 1 : 0, ki === 1 ? 1 : 0, ki === 2 ? 1 : 0);
  log(G, natSide(n), NATIONS[n].short + ' ' + ['regular', 'elite', n === 'pt' ? 'Lamp Wraith' : 'leader'][ki] + ' joins at ' + REG[rid].n, 'recruit');
  ev(G, { k: 'recruit', rid: rid, nat: n, u: k }); return true;
}

// ---------------------------------------------------------------- dice actions
function faceAllows(f, side) {   // which action kinds a face gives
  var m = { C: ['C', 'E0'], A: ['A'], M: ['M'], X: ['A', 'M'], E: ['E'], W: ['C', 'A', 'M', 'E', 'W'] }; return m[f] || [];
}
function playable(G, side, cid, kinds, i) {   // a card from hand is playable with these die kinds
  var c = CARD[cid]; if (!c) return false; if (kinds.indexOf('E') < 0 && kinds.indexOf(c.type) < 0) return false;
  return cardPre(G, side, c, i);
}
function free4(G, rid, d) { return d && d.arr && d.arr[rid] ? subArmy(G.A[rid], d.arr[rid]) : G.A[rid]; }   // what in this region has not marched yet in this action
function moveArmyTargets(G, side, from, needLeader, d) {
  var a = free4(G, from, d); if (!a || armySide(G.A[from]) !== side || units(a) === 0) return [];
  if (needLeader && !(leadIn(G, a) || charsAt(G, from, side).some(function (c) { return CHARS[c].lv > 0; }))) return [];
  return adj(from).filter(function (to) { return canEnter(G, side, to) && units(partFor(G, a, to)) > 0; });
}
function okMarch(G, side, mv, d) {   // any part of an army may march: is this one legal
  var a = free4(G, mv.from, d), cs = mv.cs || []; if (!a || !mv.u || !hasArmy(a, mv.u) || units(mv.u) < 1 || moveArmyTargets(G, side, mv.from, false, d).indexOf(mv.to) < 0) return false;
  if (G.mp && (!mpMarch(G, seatToAct(G), a, mv.u) || mpBar(G, G.A[mv.from], mv.from))) return false;
  if (!belligerentOK(G, mv.u, mv.to) || !cs.every(function (c) { return charsAt(G, mv.from, side).indexOf(c) >= 0 && CHARS[c].lv > 0; })) return false;
  var stay = subArmy(G.A[mv.from], mv.u); if (side === 'D' && !units(stay) && leaders(stay)) return false;
  return !(d && d.lead) || leadIn(G, mv.u) > 0 || cs.length > 0;
}
function hasLeader(G, rid, side) { return leadIn(G, anyAt(G, rid, side)) > 0 || charsAt(G, rid, side).some(function (c) { return CHARS[c].ld > 0; }); }
function armiesOf(G, side) { return Object.keys(G.A).filter(function (r) { return armyAt(G, r, side); }); }
function canAttackFrom(G, side, from) { var a = G.A[from]; return a && armySide(a) === side && units(atWarPart(G, a)) > 0; }
function atWarPart(G, a) { var r = {}; natsIn(a).forEach(function (n) { if (atWar(G, n)) r[n] = a[n].slice(); else if (n === 'pt' && a[n][2]) r[n] = [0, 0, a[n][2]]; }); return r; }   // who may attack; the others stay back as the rearguard
function attackTargets(G, side, from, needLeader) {
  if (!canAttackFrom(G, side, from)) return [];
  if (needLeader && !(leadIn(G, atWarPart(G, G.A[from])) || charsAt(G, from, side).length)) return [];
  var t = adj(from).filter(function (to) { return armyAt(G, to, other(side)) && !barred(G, side, to); });
  if (inAt(G, from) && armySide(G.IN[from]) === other(side) && !barred(G, side, from)) t.push(from);   // siege battle against the garrison
  return t;
}
function sortieTargets(G, side, lead) { return Object.keys(G.IN).filter(function (r) { var w = atWarPart(G, G.IN[r]); return inAt(G, r) && armySide(G.IN[r]) === side && armyAt(G, r, other(side)) && units(w) > 0 && (!lead || leadIn(G, w) || charsAt(G, r, side).length); }); }
var EMPIRE = ['gr', 'df', 'au', 'hl', 'va'];
function minionOK(G, c) {
  if (G.C[c] !== 'out') return null;
  if (c === 'vael') return atWar(G, 'cv') && controller(G, 'corvel') === 'G' ? ['corvel'] : null;
  if (c === 'marshal') { if (!atWar(G, 'pt') || !EMPIRE.some(function (n) { return atWar(G, n); })) return null; var r = REGIONS.map(function (x) { return x.id; }).filter(function (x) { return [G.A[x], G.IN[x]].some(function (a) { return a && a.pt && a.pt[0] + a.pt[1] > 0; }); }); return r.length ? r : null; }
  if (c === 'voice') { if (!(G.F.road >= 0 || EMPIRE.every(function (n) { return atWar(G, n); }))) return null; var s = REGIONS.filter(function (r) { return r.set === 'strong' && r.nat === 'pt' && controller(G, r.id) === 'G'; }).map(function (r) { return r.id; }); return s.length ? s : null; }
  return null;
}
function heroOK(G, c) {
  if (XHERO[c]) return G.C[c] === 'out' ? XHERO[c](G) : null;   // heroes of a box who come by a Levy die (boxes.js)
  if (c === 'queen') { var k = G.C.kestrel; return G.C.queen === 'out' && ['citadel', 'seawatch', 'brinemouth'].indexOf(k) >= 0 && controller(G, k) === 'D' ? [k] : null; }
  if (c === 'kindled') {
    if (G.C.kindled !== 'out' || G.C.orrin === 'F' || !(G.minionSeen || MINIONS.some(function (m) { return G.C[m] !== 'out' && !(m === 'marshal' && isChief(G)); }))) return null;
    var sp = G.C.orrin !== 'dead' ? [G.C.orrin] : ['whisperwood'].concat(['sailhaven', 'lanternvale', 'silverbough', 'oakthrone'].filter(function (r) { return controller(G, r) === 'D'; })); return sp;
  }
  return null;
}
// list the actions a die (or Will face as) allows: returns [{a, ...}]
function dieActions(G, side, i, asFace) {
  var f = asFace || G.dice[side][i], out = [], k = faceAllows(f, side), self = function (o) { o.t = 'die'; o.i = i; if (asFace) o.as = asFace; out.push(o); };
  if (f === 'W' && !asFace) {
    ['C', 'A', 'M', 'E'].forEach(function (x) { dieActions(G, side, i, x).forEach(function (o) { out.push(o); }); });
    ['queen', 'kindled'].forEach(function (c) { var sp = heroOK(G, c); if (sp) sp.forEach(function (r) { self({ a: 'hero', c: c, to: r }); }); });
    dropActs(G, side, 'W').forEach(self); self({ a: 'skip' }); return out;
  }
  if (f === 'C') {
    if (side === 'D') {
      if (G.F.hid) self({ a: 'cmove' }); else self({ a: 'chide' });
      if (G.F.road < 0 && companions(G).length) self({ a: 'csep' });
      if (HEROES.some(function (c) { return isOnMap(G, c) && charTargets(G, c).length; })) self({ a: 'charmove' });
    } else {
      if (riderList(G).length) self({ a: 'nzmove' });
    }
    armiesOf(G, side).forEach(function (r) { if (moveArmyTargets(G, side, r, true).length) self({ a: 'lmove', from: r }); if (attackTargets(G, side, r, true).length) self({ a: 'lattack', from: r }); });
    sortieTargets(G, side, true).forEach(function (r) { self({ a: 'sortie', from: r }); });
  }
  if (k.indexOf('A') >= 0) {
    if (armiesOf(G, side).some(function (r) { return moveArmyTargets(G, side, r).length; })) self({ a: 'amove' });
    armiesOf(G, side).forEach(function (r) { if (attackTargets(G, side, r).length) self({ a: 'attack', from: r }); });
    sortieTargets(G, side).forEach(function (r) { self({ a: 'sortie', from: r }); });
  }
  if (k.indexOf('M') >= 0) {
    NAT_ORDER.forEach(function (n) { if (natSide(n) === side && G.pol[n].s > 0 && !(G.pol[n].s === 1 && !G.pol[n].a) && !(side === 'D' && !G.pol[n].a && tableHas(G, 'bribes'))) self({ a: 'dip', n: n }); });
    if (['r', 'e', 'l'].some(function (u) { return recruitSpots(G, side, u).length; }) || G.sg && sgOpts(G, side, { got: [] }).length) self({ a: 'recruit' });
    if (side === 'D') Object.keys(XHERO).forEach(function (c) { var sp = heroOK(G, c); if (sp) sp.forEach(function (r) { self({ a: 'hero', c: c, to: r }); }); });
    if (side === 'G') MINIONS.forEach(function (c) { var sp = minionOK(G, c); if (sp) sp.forEach(function (r) { self({ a: 'minion', c: c, to: r }); }); });
    if (G.sp && side === 'G') kpEnter(G).forEach(self);
  }
  if (G.sp) kpFace(G, side, f).forEach(self); if (G.gv) gvActs(G, side, i, f, k, asFace).forEach(self); if (G.sg) sgActs(G, side, k, f).forEach(self);
  if (f === 'E') { ['C', 'S'].forEach(function (d) { if (G.deck[side + d].length) self({ a: 'draw', d: side + d }); }); }
  if (G.pp) ppActs(G, side, f, k).forEach(self);
  var kinds = f === 'E' ? ['E'] : f === 'C' ? ['C'] : k;
  heroActs(G, side, i, f, k, asFace).forEach(self);   // card hook: gifts of champions, ending a card on the table
  G.hand[side].forEach(function (cid, hi) { if (playable(G, side, cid, kinds, i)) self({ a: 'card', c: cid }); });
  self({ a: 'skip' });
  return out;
}
function isOnMap(G, c) { var l = G.C[c]; return l && l !== 'F' && l !== 'out' && l !== 'dead'; }
function riderList(G) { return REGIONS.map(function (r) { return r.id; }).filter(function (x) { return ridersAt(G, x) > 0; }).concat(goers(G).filter(function (c) { return isOnMap(G, c); }).map(function (c) { return 'c:' + c; })); }
function goers(G) { var l = G.sp ? ['marshal', 'voice', 'below', 'vardas'] : ['marshal', 'voice']; return G.gv ? l.concat(CAPT) : l; }   // champions who move with the Lamp Wraiths' die

// ---------------------------------------------------------------- moves
function validMoves(G) { var ms = validMovesOf(G); return G.mp ? mpFilter(G, ms) : ms; }   // with three or four players only what this seat may do
function validMovesOf(G) {
  useMap(G); if (G.win) return [];
  var s = sideToAct(G), out = [];
  if (G.pend) return pendMoves(G);
  if (G.phase === 'company') {
    out.push({ t: 'cdone' });
    if (G.sp) kpHomes(G).forEach(function (c) { homesOf(G, c).forEach(function (r) { out.push({ t: 'home', c: c, to: r }); }); });
    if (!G.F.declared) declareTargets(G).forEach(function (r) { out.push({ t: 'declare', to: r }); });
    if (G.F.road < 0 && (G.F.loc === 'wraithpass' || G.F.loc === 'blackgate')) out.push({ t: 'road' });
    if (G.C.tame !== 'F') companions(G).forEach(function (c) { if (c !== G.F.guide && CHARS[c].lv === Math.max.apply(null, companions(G).map(function (x) { return CHARS[x].lv; }))) out.push({ t: 'guide', c: c }); });
    return out;
  }
  if (G.phase === 'hunt') { var hr = huntRange(G); for (var n = hr[0]; n <= hr[1]; n++) out.push({ t: 'hunt', n: n }); return out; }
  if (G.phase === 'act') {
    G.dice[s].forEach(function (f, i) { if (!G.used[s][i]) dieActions(G, s, i).forEach(function (o) { out.push(o); }); });
    if (G.lamps[s] > 0 && !G.lampUsed[s] && !(G.gv && s === 'D' && G.gd.used)) G.dice[s].forEach(function (f, i) { if (!G.used[s][i] && !(G.sp && isSp(G, s, i)) && !PFACE[f]) (s === 'D' ? ['C', 'M', 'X', 'E'] : ['C', 'A', 'M', 'X', 'E', 'Y']).forEach(function (to) { if (to !== f) { if (G.sp && s === 'D') lampsOf(G, 'D').forEach(function (k) { out.push({ t: 'lamp', i: i, f: to, k: k }); }); else out.push({ t: 'lamp', i: i, f: to }); } }); });
    if (G.sp && s === 'G') kpTokens(G).forEach(function (m) { out.push(m); });
    if (G.gv) { (s === 'G' ? gvAims(G) : gvTokens(G)).forEach(function (m) { out.push(m); }); if (s === 'D') out = gvOnly(G, out); if (G.gd.must && s === 'D') return out; }
    if (left(G, s) < left(G, other(s))) out.push({ t: 'pass' });
    return out;
  }
  return out;
}
function pendMoves(G) {
  var p = G.pend, s = p.side, d = p.d, out = [];
  switch (p.h) {
    case 'discard': G.hand[s].forEach(function (c) { out.push({ t: 'discard', c: c }); }); break;
    case 'mpdraw': ['C', 'S'].forEach(function (k) { if (G.deck[s + k].length) out.push({ t: 'mpdraw', d: s + k }); }); break;
    case 'mpgive': out.push({ t: 'mpgive', c: null }); G.phand[s].forEach(function (c) { out.push({ t: 'mpgive', c: c }); }); break;
    case 'mpswap': out.push({ t: 'swap', c: null }); G.hand[s].forEach(function (c) { out.push({ t: 'swap', c: c }); }); break;
    case 'damage': out = damageMoves(G); break;
    case 'tileq': out = tileqMoves(G); break;
    case 'reveal': revealTargets(G).forEach(function (r) { out.push({ t: 'place', to: r }); }); break;
    case 'amove': armiesOf(G, s).forEach(function (r) { if (d.only && r !== d.only || d.nat && !(G.A[r][d.nat])) return; moveArmyTargets(G, s, r, d.lead, d).forEach(function (to) { splits(G, s, r, partFor(G, G.mp ? mpPart(G, seatToAct(G), free4(G, r, d)) : free4(G, r, d), to), d.lead).forEach(function (q) { out.push({ t: 'mv', from: r, to: to, u: q.u, cs: q.cs }); }); }); }); if (d.n > 0 || d.lead) out.push({ t: 'mvdone' }); break;
    case 'attack': attackTargets(G, s, d.from, d.lead).forEach(function (to) { splits(G, s, d.from, atWarPart(G, G.A[d.from]), d.lead).forEach(function (q, i) { out.push(i ? { t: 'atk', to: to, u: q.u, cs: q.cs } : { t: 'atk', to: to }); }); }); out.push({ t: 'cancel' }); break;
    case 'recruit': recruitOpts(G, s, d).forEach(function (o) { out.push(o); }); if (d.got.length) out.push({ t: 'recdone' }); break;
    case 'sep': if (d.cs) { sepTargets(G, d.cs).forEach(function (r) { out.push({ t: 'sep', cs: d.cs, to: r }); }); break; } companions(G).forEach(function (c) { sepTargets(G, [c]).forEach(function (r) { out.push({ t: 'sep', cs: [c], to: r }); }); }); var all = companions(G).filter(function (c) { return c !== 'tame'; }); if (all.length > 1) sepTargets(G, all).forEach(function (r) { out.push({ t: 'sep', cs: all, to: r }); }); break;
    case 'charmove': HEROES.forEach(function (c) { if (isOnMap(G, c) && d.done.indexOf(c) < 0) charTargets(G, c).forEach(function (r) { out.push({ t: 'cm', c: c, to: r }); }); }); heroGroups(G, d.done).forEach(function (cs) { groupTargets(G, cs).forEach(function (r) { out.push({ t: 'cm', cs: cs, to: r }); }); }); if (G.legion && !d.done.length) groupTargets(G, G.legion).concat(G.C[G.legion[0]]).forEach(function (r) { out.push({ t: 'cm', cs: G.legion.slice(), to: r }); }); out.push({ t: 'cmdone' }); break;
    case 'guide': companions(G).filter(function (c) { return CHARS[c].lv === topLv(companions(G)); }).forEach(function (c) { out.push({ t: 'pickguide', c: c }); }); break;
    case 'trim': natsIn(G[d.k][d.rid]).forEach(function (n) { if (G[d.k][d.rid][n][0]) out.push({ t: 'trim', n: n, k: 'r' }); if (G[d.k][d.rid][n][1]) out.push({ t: 'trim', n: n, k: 'e' }); }); break;
    case 'nzmove': nzOpts(G, d).forEach(function (o) { out.push(o); }); out.push({ t: 'nzdone' }); break;
    case 'battle': battleMoves(G).forEach(function (o) { out.push(o); }); break;
    case 'effect': effectMoves(G).forEach(function (o) { out.push(o); }); break;
    case 'pdiscard': G.phand[s].forEach(function (c) { out.push({ t: 'pdiscard', c: c }); }); break;
    default: if (G.gv && GPEND[p.h]) out = gvPendMoves(G); else if (G.sp) out = kpPendMoves(G);
  }
  return out;
}
function heroGroups(G, done) { var by = {}; HEROES.forEach(function (c) { if (isOnMap(G, c) && CHARS[c].lv > 0 && done.indexOf(c) < 0 && !(G.legion && G.legion.indexOf(c) >= 0)) (by[G.C[c]] = by[G.C[c]] || []).push(c); }); return Object.keys(by).map(function (r) { return by[r]; }).filter(function (g) { return g.length > 1; }); }
/* How much of an army marches or attacks. Every part is legal (okMarch, okAttack); this list offers the usual ones: all, all but one, half, one.
   a = the figures that may go. Leaders and heroes go along; when a part stays, skutatoi stay behind first. */
function splits(G, side, rid, a, lead) {
  var n = units(a), tot = units(G.A[rid]), ks = [n, n - 1, Math.ceil(n / 2), 1].filter(function (k, i, l) { return k > 0 && l.indexOf(k) === i; }), ch = charsAt(G, rid, side).filter(function (c) { return CHARS[c].lv > 0; });
  return ks.map(function (k) {
    var u = copyArmy(a), stay = n - k, m;
    [0, 1].forEach(function (ki) { for (m in u) while (stay > 0 && u[m][ki] > 0) { u[m][ki]--; stay--; } });
    if (k === 1 && n > 1 && !lead) for (m in u) u[m][2] = 0;   // a lone guard goes without its leaders
    return { u: copyArmy(u), cs: k === 1 && n > 1 && !lead ? [] : ch };
  }).filter(function (q) { return (!lead || leadIn(G, q.u) || q.cs.length) && !(side === 'D' && units(q.u) === tot && leaders(q.u) < leaders(G.A[rid])); });
}
function okAttack(G, s, d, mv) {   // the attacker may leave any part behind as a rearguard, at least one unit attacks
  if (attackTargets(G, s, d.from, d.lead).indexOf(mv.to) < 0) return false; if (!mv.u) return true; if (G.mp && mpLead(G, mv.u) !== seatToAct(G)) return false;
  var cs = mv.cs || []; return units(mv.u) > 0 && hasArmy(atWarPart(G, G.A[d.from]), mv.u) && cs.every(function (c) { return charsAt(G, d.from, s).indexOf(c) >= 0; }) && (!d.lead || leadIn(G, mv.u) > 0 || cs.length > 0) && (s === 'G' || units(mv.u) < units(G.A[d.from]) || leaders(mv.u) === leaders(G.A[d.from]));
}
function recruitOpts(G, s, d) {   // muster: 1 elite | 2 regulars | 2 leaders | 1 regular + 1 leader, each in a different settlement
  var out = [], got = d.got, kinds = got.length === 0 ? ['e', 'r', 'l'] : got[0].k === 'e' ? [] : got.length >= 2 ? [] : got[0].k === 'r' ? ['r', 'l'] : ['r', 'l'];
  kinds.forEach(function (k) { recruitSpots(G, s, k, d.evt).forEach(function (rid) { if (got.some(function (x) { return x.rid === rid; }) && !d.same) return; out.push({ t: 'rec', rid: rid, k: k }); }); });
  if (G.sg) { if (got.length && /[tc]/.test(got[0].k)) out = out.filter(function (o) { return o.k !== 'e'; }); out = out.concat(sgOpts(G, s, d)); }
  return out;
}
function sentTo(G, rid) { (G.F.sent = G.F.sent || {})[rid] = G.turn; }
function nzOpts(G, d) {
  var out = [], dests = REGIONS.map(function (r) { return r.id; }).filter(function (r) { return riderOK(G, r); });
  riderList(G).forEach(function (x) { if (REG[x] && ridersAt(G, x) - (d.arrived[x] || 0) > 0) dests.forEach(function (to) { if (to !== x) out.push({ t: 'nz', from: x, to: to }); }); });   // one that has landed does not fly again
  (d.only ? ['marshal'] : goers(G)).forEach(function (c) { if (isOnMap(G, c) && d.done.indexOf(c) < 0) charTargets(G, c).forEach(function (to) { out.push({ t: 'cm', c: c, to: to }); }); });
  return out;
}
function useDie(G, s, i) { G.used[s][i] = true; }
function endPend(G) { var b = G.pend && G.pend.d && G.pend.d.back || null; G.pend = b; if (stackAsk(G)) return; resume(G); }
function stackAsk(G) {   // more than 10 units in a region (5 behind walls): the owner says which go back to his reserves
  var ks = ['A', 'IN']; for (var i = 0; i < 2; i++) for (var r in G[ks[i]]) { var a = G[ks[i]][r]; if (units(a) > (i ? 5 : 10 - (G.pp ? ppHuge(G, r) : 0))) { if (natsIn(a).reduce(function (t, n) { return t + (a[n][0] ? 1 : 0) + (a[n][1] ? 1 : 0); }, 0) === 1) { trimOne(G, ks[i], r); i = 0; ks = ['A', 'IN']; return stackAsk(G); } G.pend = { h: 'trim', side: armySide(a), d: { k: ks[i], rid: r, back: G.pend } }; return true; } }
  return false;
}
function trimOne(G, k, rid, n, u) { var a = G[k][rid]; if (!n) { n = natsIn(a).filter(function (m) { return a[m][0] + a[m][1] > 0; })[0]; u = a[n][0] ? 'r' : 'e'; } var i = u === 'r' ? 0 : 1; a[n][i]--; G.R[n][i]++; clean(G, rid); }

function performMove(G, mv) {   // the move, and what it changed in the race (only when something worth telling happened)
  useMap(G); if (G.scn) return doMove(G, mv); var n = (G.tale || []).length; if (G.rd == null) G.rd = race(G, 'D') - race(G, 'G'); doMove(G, mv);
  if (G.tale && G.tale.length > n) { var d = race(G, 'D') - race(G, 'G'); for (var i = n; i < G.tale.length; i++) G.tale[i].d = Math.round((d - G.rd) * 1000) / 1000 / (G.tale.length - n); G.rd = d; if (G.tale.length > 160) G.tale.splice(0, 40); }
  return G;
}
function doMove(G, mv) {
  var s = sideToAct(G); G.ev = []; PPSEL = mv.pp || null;
  if (G.pend) { performPend(G, mv); if (!G.win) tableCheck(G); if (G.gv) gvTrack(G); if (G.sg) sgTrack(G); if (G.mp) mpClean(G); return G; }
  switch (mv.t) {
    case 'cdone': if (G.sp && kpGone(G)) break; G.phase = 'hunt'; G.act = 'G'; if (huntRange(G)[1] === 0) { G.phase = 'act'; rollDice(G); } break;
    case 'declare': declare(G, mv.to); break;
    case 'road': enterRoad(G); break;
    case 'guide': G.F.guide = mv.c; log(G, 'D', CHARS[mv.c].short + ' now guides the Relic', 'comp'); break;
    case 'hunt': G.hb.g = mv.n; G.hb.own = mv.n; log(G, 'G', mv.n + ' ' + (mv.n === 1 ? 'die' : 'dice') + ' to the Watch', 'hunt'); rollDice(G); break;
    case 'pass': log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + ' passes', 'pass'); nextActor(G); break;
    case 'lamp': G.dice[s][mv.i] = mv.f; G.lampUsed[s] = 1; lampGo(G, s, mv.k);
      log(G, s, (s === 'D' ? 'A Imperial Lamp' : 'A Dark Lamp') + ' turns a die to ' + FACE_NAME[mv.f], 'lamp');
      if (mv.f === 'Y') { G.dice.G.splice(mv.i, 1); G.used.G.splice(mv.i, 1); dieGone(G, 'G', mv.i); G.hb.g++; G.hb.own = (G.hb.own || 0) + 1; if (left(G, 'G') === 0) nextActor(G); } break;
    case 'die': doDie(G, s, mv); break;
    case 'home': case 'token': kpMove(G, mv); break;
    case 'corr': if (gvAims(G).some(function (m) { return m.n === mv.n; })) gvCorrupt(G, mv.n); break; case 'gvtok': gvToken(G, mv.n); break;
  }
  if (!G.win) tableCheck(G); if (G.gv) gvTrack(G); if (G.sg) sgTrack(G); if (G.mp) mpClean(G);
  return G;
}
function afterAction(G) {
  if (G.win || G.pend || stackAsk(G)) return; if (G.sp && kpAfter(G)) return; if (G.gv && gvAfter(G)) return; if (G.mp) delete G.mp.tr;
  if (G.F.pickGuide) { delete G.F.pickGuide; var cs = companions(G); if (G.F.road < 99 && cs.filter(function (c) { return CHARS[c].lv === topLv(cs); }).length > 1) { G.pend = { h: 'guide', side: 'D', d: {} }; return; } }
  nextActor(G);
}
function doDie(G, s, mv) {
  useDie(G, s, mv.i); var f = mv.bar ? 'E' : mv.as || G.dice[s][mv.i]; if (mv.bar) G.flags.turn.barad = 1; if (s === 'G' && mv.as === 'A' && G.dice.G[mv.i] === 'M') G.flags.turn.voice = 1; if (G.sp) kpDie(G, s, mv);
  if (G.gv && gvAct(G, s, mv, f) || G.sg && sgAct(G, mv)) { afterAction(G); return; }
  switch (mv.a) {
    case 'skip': log(G, s, 'A die is set aside', 'skip'); break;
    case 'cmove': companyMove(G); break;
    case 'chide': G.F.hid = true; G.F.tried = true; log(G, 'D', 'The Relic hides again', 'company'); break;
    case 'csep': G.pend = { h: 'sep', side: s, d: {} }; break;
    case 'charmove': G.pend = { h: 'charmove', side: s, d: { done: [] } }; break;
    case 'nzmove': G.pend = { h: 'nzmove', side: s, d: { moved: {}, arrived: {}, done: [] } }; break;
    case 'lmove': G.pend = { h: 'amove', side: s, d: { n: 0, max: 1, moved: [], lead: true, only: mv.from } }; break;
    case 'amove': G.pend = { h: 'amove', side: s, d: { n: 0, max: 2, moved: [] } }; break;
    case 'lattack': case 'attack': G.pend = { h: 'attack', side: s, d: { from: mv.from, lead: mv.a === 'lattack' } }; break;
    case 'sortie': startBattle(G, s, mv.from, mv.from, mv.u || null, { sortie: true, cs: mv.u ? mv.cs || [] : null }); break;
    case 'dip': if (G.mp) mpTouch(G, [mv.n]); if (mv.h && isAlt(G, mv.h)) wake(G, mv.n, CHARS[mv.h].short + ' calls', 'hero'); polStep(G, mv.n, 1, mv.h ? 'hero' : 'dip'); if (G.pp && s === 'D' && !mv.h) ppOff(G, 'stone', 'drowned'); log(G, s, 'Envoys stir ' + NATIONS[mv.n].n + ' (' + polText(G, mv.n) + ')', 'pol'); ev(G, { k: 'pol', n: mv.n }); break;
    case 'recruit': G.pend = { h: 'recruit', side: s, d: { got: [] } }; break;
    case 'minion': if (G.sp && kpMinion(G, mv)) break; G.C[mv.c] = mv.to; G.minionSeen = 1; log(G, 'G', CHARS[mv.c].n + ' enters the war at ' + REG[mv.to].n, 'minion'); if (mv.c === 'marshal') EMPIRE.forEach(function (n) { wake(G, n, 'the Wraith-Marshal rides'); }); ev(G, { k: 'char', c: mv.c, rid: mv.to }); tale(G, { k: 'minion', c: mv.c, rid: mv.to }); break;
    case 'dropt': doDrop(G, s, mv); break;
    case 'cult': cultAct(G, mv.k); if (G.pp) ppOff(G, 'eyes', 'wood'); break;
    case 'hero': if (mv.c === 'queen') { G.C.kestrel = 'dead'; if (G.legion) G.legion = G.legion.map(function (c) { return c === 'kestrel' ? 'queen' : c; }); } else if (mv.c === 'kindled') { if (G.C.orrin !== 'F') G.C.orrin = 'dead'; } G.C[mv.c] = mv.to;
      log(G, 'D', CHARS[mv.c].n + ' rises at ' + REG[mv.to].n, 'hero'); tale(G, { k: 'hero', c: mv.c, rid: mv.to }); ev(G, { k: 'char', c: mv.c, rid: mv.to }); activateByChar(G, mv.c, mv.to); break;
    case 'draw': drawCard(G, s, mv.d); log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + ' draws a card', 'draw'); if (handLimit(G, s)) return; break;
    case 'card': if (CARD[mv.c].deck[1] === 'P') ppPlay(G, s, mv.c, f); else playCard(G, s, mv.c, f); break;
    default: if (G.pp && ppAct(G, s, mv, f)) break; if (G.sp) kpAct(G, s, mv); break;
  }
  afterAction(G);
}
function polText(G, n) { var p = G.pol[n]; return p.s === 0 ? 'at war' : p.s + ' from war' + (p.a ? '' : ', asleep'); }
// a decision only takes the answers that belong to it; a stale answer (a staged march landing after the step moved on) is ignored, not thrown
var PEND_OF = { mv: ['amove'], mvdone: ['amove'], rec: ['recruit'], recdone: ['recruit'], cm: ['charmove', 'nzmove'], cmdone: ['charmove', 'nzmove'], nz: ['nzmove'], nzdone: ['nzmove'], atk: ['attack'], sep: ['sep'], discard: ['discard'], trim: ['trim'], pickguide: ['guide'], mpdraw: ['mpdraw'], mpgive: ['mpgive'], swap: ['mpswap'] };
function performPend(G, mv) {
  var p = G.pend, s = p.side, d = p.d;
  if (p.h === 'effect') { effectMove(G, mv); if (!G.pend && !G.win && G.phase === 'act') afterAction(G); return G; }
  if (G.gv && GPEND[p.h]) { gvAnswer(G, mv); return G; } if (KPEND[p.h]) { kpAnswer(G, mv); return G; } if (p.h === 'pdiscard') { ppDiscard(G, mv); return G; }
  if (PEND_OF[mv.t] && PEND_OF[mv.t].indexOf(p.h) < 0) return G;
  switch (mv.t) {
    case 'mpdraw': case 'mpgive': case 'swap': mpAnswer(G, mv); return G;
    case 'discard': G.hand[s].splice(G.hand[s].indexOf(mv.c), 1); G.disc.push(mv.c); log(G, s, 'A card is discarded', 'discard');
      if (G.mp) { mpClean(G); if (mpOver(G, s) === d.seat) return G; G.pend = d.back || null; if (!G.pend && G.phase === 'company') { mpGo(G); return G; } if (handLimit(G, s)) return G; resume(G); if (!G.pend && !G.win && G.phase === 'act') afterAction(G); return G; }
      if (G.hand[s].length <= 6) { G.pend = d.back || null; if (!G.pend && G.phase === 'company') { handLimit(G, 'G'); return G; } resume(G); if (!G.pend && !G.win && G.phase === 'act') afterAction(G); } return G;
    case 'taint': case 'absorb': case 'htab': case 'gsep': case 'gshow': case 'gboth': case 'htrust': damageMove(G, mv); break;
    case 'tq': tileqMove(G, mv); break;
    case 'place': G.pend = d.back || null; var pb = G.pend; placeRevealed(G, mv.to); if (G.pend === pb) resume(G); break;
    case 'trim': if (G.mp) G.mp.tr = { rid: d.rid, seat: seatToAct(G) }; trimOne(G, d.k, d.rid, mv.n, mv.k); endPend(G); break;
    case 'pickguide': G.F.guide = mv.c; log(G, 'D', CHARS[mv.c].short + ' now guides the Relic', 'comp'); endPend(G); break;
    case 'mv': if (!mv.cs) mv.cs = marchers(G, s, mv, d); if (!okMarch(G, s, mv, d)) return G; moveArmy(G, s, mv.from, mv.to, mv.u, mv.cs); d.n++; d.moved.push(mv.to); d.arr = d.arr || {}; d.arr[mv.to] = d.arr[mv.to] || {}; for (var mn in mv.u) { var mx = d.arr[mv.to][mn] || (d.arr[mv.to][mn] = [0, 0, 0]); for (var mi = 0; mi < 3; mi++) mx[mi] += mv.u[mn][mi]; } if (d.n >= d.max || !pendMoves(G).some(function (o) { return o.t === 'mv'; })) endPend(G); break;
    case 'mvdone': endPend(G); break;
    case 'atk': if (!okAttack(G, s, d, mv)) return G; var bk = d.back || null; G.pend = null; startBattle(G, s, d.from, mv.to, mv.u || null, { lead: d.lead, back: bk, evt: d.evt, cs: mv.u ? mv.cs || [] : null }); if (!G.pend) { G.pend = bk; resume(G); } return G;
    case 'cancel': endPend(G); break;
    case 'rec': if (/[tc]/.test(mv.k)) { if (!sgOpts(G, s, d).some(function (o) { return o.rid === mv.rid && o.k === mv.k; })) return G; sgRaise(G, mv.rid, mv.k); } else recruit(G, mv.rid, mv.k); d.got.push({ rid: mv.rid, k: mv.k }); if (mv.k === 'e' || d.got.length >= 2 || !recruitOpts(G, s, d).length) endPend(G); break;
    case 'recdone': endPend(G); break;
    case 'sep': G.pend = d.back || null; separate(G, mv.cs, mv.to); resume(G); break;
    case 'cm': (mv.cs || [mv.c]).forEach(function (c) { moveChar(G, c, mv.to); d.done.push(c); }); if (mv.c === 'marshal') sentTo(G, mv.to); if (p.h === 'charmove' && !pendMoves(G).some(function (o) { return o.t === 'cm'; })) endPend(G); break;
    case 'cmdone': case 'nzdone': endPend(G); break;
    case 'nz': moveRider(G, mv.from, mv.to); sentTo(G, mv.to); d.moved[mv.from] = (d.moved[mv.from] || 0) + 1; d.arrived[mv.to] = (d.arrived[mv.to] || 0) + 1; break;
    default:
      if (p.h === 'battle') { battleMove(G, mv); return G; }
  }
  if (!G.pend && !G.win && G.phase === 'act') afterAction(G);
  return G;
}
function moveChar(G, c, to) { var from = G.C[c]; G.C[c] = to; if (G.legion && G.legion.indexOf(c) >= 0 && !(G.pend && G.pend.d && G.pend.d.leg2)) ppLeave(G); if ((CHARS[c].side || 'D') === 'D') activateByChar(G, c, to); log(G, CHARS[c].side || 'D', CHARS[c].short + ' goes to ' + REG[to].n, 'charmove'); ev(G, { k: 'charmove', cs: [c], from: from, to: to }); }
function moveRider(G, from, to) {
  if (G.N[from]) { if (!--G.N[from]) delete G.N[from]; } else (G.A[from] && G.A[from].pt && G.A[from].pt[2] ? G.A : G.IN)[from].pt[2]--; putRider(G, to, 1); clean(G, from);
  ev(G, { k: 'rider', from: from, to: to }); log(G, 'G', 'A Lamp Wraith flies to ' + REG[to].n, 'rider');
}
function marchers(G, s, mv, d) { var ch = charsAt(G, mv.from, s).filter(function (c) { return CHARS[c].lv > 0; }); return !units(subArmy(G.A[mv.from], mv.u)) || d && d.lead && !leadIn(G, mv.u) ? ch : []; }   // heroes go along when the whole army goes, or when it needs one to lead it
function moveArmy(G, s, from, to, u, cs) {   // u = {nation: [r, e, l]}, cs = the heroes who go along
  cs = cs || marchers(G, s, { from: from, u: u }); if (G.mp) mpTouch(G, natsIn(u), to);
  evictLone(G, to, s); var a = G.A[from], dst = G.A[to] || (G.A[to] = {});
  for (var n in u) { var x = a[n]; if (!x) continue; var r = Math.min(u[n][0], x[0]), e = Math.min(u[n][1], x[1]), l = Math.min(u[n][2], x[2]); x[0] -= r; x[1] -= e; x[2] -= l; var y = dst[n] || (dst[n] = [0, 0, 0]); y[0] += r; y[1] += e; y[2] += l; }
  cs.forEach(function (c) { G.C[c] = to; if (s === 'D') activateByChar(G, c, to); });
  if (G.pp && s === 'G') ppGo(G, from, to, units(u));
  clean(G, from); releaseSiege(G, from);
  var tn = REG[to].nat; if (tn && natSide(tn) !== s) wake(G, tn, 'invaded');
  if (isSettle(to) && controller(G, to) !== s && !inAt(G, to)) capture(G, to, s);
  log(G, s, (s === 'D' ? 'Empire' : 'Night Court') + ' army moves ' + REG[from].n + ' → ' + REG[to].n, 'move');
  ev(G, { k: 'move', from: from, to: to, s: s });
}
function loseUnit(G, n, ki) { if (natSide(n) === 'G') G.R[n][ki]++; else G.dead[n][ki]++; }
function stepDown(G, a, n) {   // a cataphract becomes a skutatos, taken from the fallen or the reserves; with none left the cataphract is simply lost
  a[n][1]--; loseUnit(G, n, 1); var src = G.dead[n][0] > 0 ? G.dead[n] : G.R[n]; if (src[0] > 0) { src[0]--; a[n][0]++; }
}

// ---------------------------------------------------------------- invariants (tests)
function checkInvariants(G) {
  useMap(G); var bad = [];
  var tot = {}; NAT_ORDER.forEach(function (n) { tot[n] = [G.R[n][0] + G.dead[n][0], G.R[n][1] + G.dead[n][1], G.R[n][2] + G.dead[n][2]]; });
  ['A', 'IN'].forEach(function (k) { for (var r in G[k]) { if (!REG[r]) bad.push('bad region ' + r); var a = G[k][r]; if (units(a) > 10 && !G.pend) bad.push('stack>10 ' + r); if (k === 'IN' && units(a) > 5 && !G.pend) bad.push('siege>5 ' + r); for (var n in a) for (var i = 0; i < 3; i++) { if (a[n][i] < 0) bad.push('neg ' + r); tot[n][i] += a[n][i]; } } });
  for (var nr in G.N) tot.pt[2] += G.N[nr]; if (G.hillcv) tot.cv[0] -= G.hillcv; if (G.C.rider && G.C.rider !== 'out') tot.va[2]++;
  for (var bp = G.pend; bp; bp = bp.d && bp.d.back) if (bp.h === 'battle' && bp.d.rear) for (var bn in bp.d.rear) for (var bi = 0; bi < 3; bi++) tot[bn][bi] += bp.d.rear[bn][bi];
  var SUc = setupOf(G), RIc = reinfOf(G);
  NAT_ORDER.forEach(function (n) { var s = SUc, e = [0, 0, 0]; for (var r in s) if (s[r][n]) for (var i = 0; i < 3; i++) e[i] += s[r][n][i]; for (var j = 0; j < 3; j++) { e[j] += RIc[n][j] + (j === 2 && G.gv && G.gv[n] && !G.gv[n].was ? 1 : 0); if (e[j] !== tot[n][j]) bad.push('count ' + n + j + ' ' + tot[n][j] + '!=' + e[j]); } });
  if (G.F.taint < 0 || G.F.taint > 12) bad.push('corruption ' + G.F.taint);
  var h = G.hand.D.length + G.hand.G.length + G.disc.length + G.table.D.length + G.table.G.length + G.deck.DC.length + G.deck.DS.length + G.deck.GC.length + G.deck.GS.length;
  for (var pp = G.pend; pp; pp = pp.d && pp.d.back) if (pp.h === 'battle') { var bc = pp.d.r ? pp.d.r.used : pp.d.cards; h += (bc.att && !CALL[bc.att] ? 1 : 0) + (bc.def && !CALL[bc.def] ? 1 : 0); }
  if (G.pp) { h -= G.table.D.concat(G.table.G).filter(function (c) { return CARD[c].deck[1] === 'P'; }).length; bad = bad.concat(ppBad(G)); }
  var nCards = ['DC', 'DS', 'GC', 'GS'].reduce(function (t, k) { return t + deckIds(G, k).length; }, 0);
  if (h !== nCards + (G.sp && G.sp.back ? 1 : 0)) bad.push('cards ' + h);
  if (G.pool.length + G.drawn.length + G.specIn.length > (G.sp ? 28 : 24) + (G.gv ? 2 : 0)) bad.push('tiles');
  if (G.gv) bad = bad.concat(gvBadState(G)); if (G.sg) bad = bad.concat(sgBad(G));
  if (G.sp) bad = bad.concat(kpBad(G));
  ['A', 'IN'].forEach(function (k) { for (var r in G[k]) { var sd = {}; for (var n in G[k][r]) sd[natSide(n)] = 1; if (Object.keys(sd).length > 1) bad.push('mixed sides ' + k + ' ' + r); } });
  NAT_ORDER.forEach(function (n) { if (G.pol[n].s < 0 || G.pol[n].s > 3) bad.push('pol ' + n); for (var i = 0; i < 3; i++) if (G.R[n][i] < 0 || G.dead[n][i] < 0) bad.push('reserve<0 ' + n); });
  if (G.F.road < -1 || G.F.road > ROAD_STEPS || G.F.prog < 0) bad.push('road ' + G.F.road);
  if (G.lamps.D < 0 || G.lamps.G < 0 || G.lamps.D + G.lamps.G > (G.lampCap || 3)) bad.push('lamps');
  if (G.hb.g < 0 || G.hb.d < 0 || G.hb.g > DICEMAX.G + (G.sp ? 2 : 0) + (G.gv ? 2 : 0)) bad.push('huntbox');
  if (G.dice.D.length !== G.used.D.length || G.dice.G.length !== G.used.G.length) bad.push('dice/used');
  if (G.mp) bad = bad.concat(mpBad(G));
  if (!G.mp && G.hand.D.length > 6 && !(G.pend && /discard$/.test(G.pend.h)) && !G.win) bad.push('hand D ' + G.hand.D.length);
  if (!G.mp && G.hand.G.length > 6 && !(G.pend && /discard$/.test(G.pend.h)) && !G.win && !(G.pend && G.pend.back && G.pend.back.h === 'discard')) bad.push('hand G ' + G.hand.G.length);
  if (!G.win && !validMoves(G).length) bad.push('no legal move in ' + (G.pend ? G.pend.h : G.phase));
  return bad;
}
if (typeof module !== 'undefined') module.exports = {};
