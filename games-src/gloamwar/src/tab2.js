/* Basileia tabletop 2 (games-src/TABLETOP-SPEC.md, gloamwar/TABLETOP2-CHECK.md). THE TABLE IS THE INTERFACE.
   Loaded last. Presentation and flow only: every move is a legal move from validMoves(G); the engine, AI and campaign stay as they are.
   Screen = the painted board (full screen, whole map, pinch/drag) + the board's printed border tracks (#t2rim: Furnace Road,
   Corruption, Watch box, points, turn track, seat token, rival dice, nations) + the table edge (#t2tray: dice tray, lamps, dish, cup,
   decks, your card fan, the rival's card backs, the scenario card) + 4 icons (#t2top: Menu, Rules, Table view, Undo).
   Flow: tap a die (it lifts) -> its legal uses glow (regions, the relic, a deck, a card, a nation marker, the dish) -> tap one.
   Armies: tap your glowing army, then its glowing destination (gold = march, red = attack). Battles: a battle tray beside the region,
   dice tumble and stay until you tap them. The rival's turn plays as moves on the table, one at a time, no text.
   No turn rail, dock, banners, toasts, coach, odds chips or Continue buttons while T2 is on (?t2=0 turns it off). */
var T2 = { on: true, sel: -1, from: null, lamp: false, lampI: -1, intent: null, bt: null, rc: [], ghostT: 0, snap: null, comp: {}, view: 'all', lastRoll: '', say: '' };
try { T2.on = !/[?&]t2=0/.test(location.search) && localStorage.getItem('gw-t2') !== '0'; } catch (e) { }
T2.active = function () { return !!(T2.on && window.SIMPLE && SIMPLE.active() && G && !document.body.classList.contains('scr-on')); };
T2.me = function () { return UI.side; };
T2.myTurn = function () { return !!G && !G.win && human(sideToAct(G)) && !UI.hold; };
T2.fx = function () { return !UI.fast && !document.documentElement.classList.contains('nofx'); };
T2.speed = function () { var m = window.PACE ? PACE.mode() : 'normal'; return { slow: 1000, normal: 620, fast: 380, instant: 150 }[m] || 620; };
T2.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
// ---------------------------------------------------------------- components on the table (chapters add one each)
T2.chap = function () { return SIMPLE.chap(); };
T2.has = function (k) {   // which components are on the table this chapter
  var c = SIMPLE.cats();
  if (k === 'cards') return !!c.card; if (k === 'nations') return !!c.rally; if (k === 'lamps') return !!c.lamp && G.lamps && G.lamps[T2.me()] > 0;
  if (k === 'heroes') return !!c.heroes; return true;
};
T2.small = function () { return T2.chap() <= 5; };   // chapters 1-5: a smaller table (out-of-play regions folded away)
T2.inPlayMove = function (m) {   // chapters 1-5 use only the Envoy and Legion uses (and Levy when the goal is war)
  if (!T2.small() || !m || m.t !== 'die') return true; var c = sCat(m), ok = SIMPLE.cats();
  if (G.scn && G.scn.calm && G.scn.side === T2.me() && (c === 'attack' || c === 'march' || c === 'rally')) return false;
  return !!ok[c] || c === 'skip';
};
T2.faceInPlay = function (f) { if (!T2.small()) return true; var ok = SIMPLE.cats(); return f === 'C' || f === 'A' || f === 'X' || f === 'W' || (ok.rally && f === 'M'); };
// ---------------------------------------------------------------- building the DOM once
T2.el = function (id, tag, parent, cls) { var e = document.getElementById(id); if (!e) { e = document.createElement(tag || 'div'); e.id = id; if (cls) e.className = cls; parent.appendChild(e); } return e; };
T2.build = function () {
  var app = document.getElementById('app'), board = document.getElementById('board'); if (!app || !board) return false;
  if (!document.getElementById('t2top')) {
    var top = T2.el('t2top', 'div', app); top.setAttribute('data-tbl-chrome', '1');
    var ic = function (id, label, svg) { return '<button type="button" class="t2i" id="' + id + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + svg + '</svg></button>'; };
    top.innerHTML = ic('t2menu', 'Menu', '<path d="M4 6h16M4 12h16M4 18h16"/>') + ic('t2rules', 'Rules', '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h6"/>')
      + '<span class="t2gap"></span>' + ic('t2view', 'Table view', '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 15l5-4 4 3 3-2 6 4"/>') + ic('t2undo', 'Undo', '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>');
    document.getElementById('t2menu').onclick = function () { var b = document.getElementById('menuB'); if (b) b.click(); };
    document.getElementById('t2rules').onclick = function () { try { GXH.rules(phaseId() || undefined); } catch (e) { try { helpMenu(); } catch (x) { } } };
    document.getElementById('t2view').onclick = function () { T2.toggleView(); };
    document.getElementById('t2undo').onclick = function () { T2.undo(); };
  }
  if (!document.getElementById('t2rim')) { var rim = document.createElement('div'); rim.id = 't2rim'; rim.setAttribute('data-tbl', 'rim'); board.parentNode.insertBefore(rim, board); }
  T2.el('t2tray', 'div', app).setAttribute('data-tbl', 'tray');
  var btE = T2.el('t2bt', 'div', board); btE.setAttribute('data-tbl', 'battle'); if (!btE._w) { btE._w = 1; ['pointerdown', 'mousedown', 'touchstart'].forEach(function (k) { btE.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
  T2.el('t2ghost', 'div', document.body).setAttribute('aria-hidden', 'true');
  if (!T2.wired) { T2.wired = true; T2.wire(); }
  document.querySelectorAll('#map svg text[font-style="italic"]:not(.t2hide)').forEach(function (t) { t.classList.add('t2hide'); });   // sea and lake names: too small to read on the whole-board view
  return true;
};
// ---------------------------------------------------------------- targets: what the lifted die (or the pending question) can touch
// T2.tg: { r: {rid: [{m, kind:'go'|'atk'|'from'}]}, relic, deck:{C,S}, card:{cid}, nat:{n}, dish, die (finish), seat, taint, watch:{n}, cup, btok:[...], bdice, wbox }
T2.capOf = function (n) { return TB.cap ? TB.cap(n) : null; };
T2.addR = function (tg, rid, m, kind) { if (!rid || !REG[rid]) return; (tg.r[rid] = tg.r[rid] || []).push({ m: m, kind: kind || 'go' }); };
T2.targets = function () {
  var tg = { r: {}, deck: {}, card: {}, nat: {}, watch: {}, btok: [], n: 0 }, me = T2.me();
  if (!G || G.win) return tg;
  var P = SIMPLE.pending;
  if (P === 'roll') { tg.cup = { roll: 1 }; return tg; }
  if (P === 'round') { tg.bdice = { cont: 1 }; return tg; }
  if (P === 'hunt') { tg.wbox = { cont: 1 }; return tg; }
  if (P === 'check' || !T2.myTurn()) return tg;
  var ms = validMoves(G); if (!ms.length) return tg;
  var p = G.pend;
  if (p && p.h === 'battle') return T2.battleTg(tg, ms);
  if (p) return T2.pendTg(tg, ms, p);
  if (G.phase === 'company') {
    ms.forEach(function (m) { if (m.t === 'cdone') tg.relic = { m: m }; else if (m.t === 'declare') T2.addR(tg, m.to, m); else if (m.t === 'road') tg.road = { m: m }; });
    return tg;
  }
  if (G.phase === 'hunt') { ms.forEach(function (m) { if (m.t === 'hunt') tg.watch[m.n] = { m: m }; }); return tg; }
  if (G.phase !== 'act') return tg;
  if (T2.lamp && T2.lampI < 0) return tg;   // the lamp is lifted: the dice are the targets (drawn by the tray)
  if (T2.lamp && T2.lampI >= 0) return tg;
  if (T2.sel < 0) { var pm = ms.filter(function (m) { return m.t === 'pass'; })[0]; if (pm) tg.seat = { m: pm }; return tg; }
  var f = G.dice[me][T2.sel], idx = [];
  G.dice[me].forEach(function (x, i) { if (x === f && !G.used[me][i]) idx.push(i); });
  var dm = ms.filter(function (m) { return m.t === 'die' && idx.indexOf(m.i) >= 0 && T2.inPlayMove(m); });
  var seenI = {}; dm = dm.filter(function (m) { var k = sJ(Object.assign({}, m, { i: 0 })); if (seenI[k]) return false; seenI[k] = 1; return true; });   // same face, same use: one target
  if (T2.from) return T2.armyTg(tg, dm, T2.from);
  dm.forEach(function (m) {
    var a = m.a;
    if (a === 'cmove' || a === 'chide' || a === 'csep') { if (!tg.relic || a !== 'csep') tg.relic = { m: m }; }
    else if (a === 'charmove') { var hc = COMPANIONS.concat(['queen', 'kindled']).filter(function (c) { return isOnMap(G, c) && charTargets(G, c).length; })[0]; if (hc) T2.addR(tg, G.C[hc], m, 'hero'); }
    else if (a === 'nzmove') { var rl = riderList(G)[0]; if (rl) T2.addR(tg, rl.indexOf('c:') === 0 ? G.C[rl.slice(2)] : rl, m, 'hero'); }
    else if (a === 'amove') armiesOf(G, me).forEach(function (r) { if (moveArmyTargets(G, me, r).length) T2.addR(tg, r, m, 'from'); });
    else if (a === 'lmove' || a === 'lattack' || a === 'attack') T2.addR(tg, m.from, m, 'from');
    else if (a === 'sortie') T2.addR(tg, m.from, m, 'atk');
    else if (a === 'dip') { tg.nat[m.n] = { m: m }; if (!T2.has('nations')) T2.addR(tg, T2.capOf(m.n), m, 'nat'); }
    else if (a === 'recruit') recruitSpots(G, me, 'r').concat(recruitSpots(G, me, 'e'), recruitSpots(G, me, 'l')).forEach(function (r) { if (!tg.r[r]) T2.addR(tg, r, m, 'rec'); });
    else if (a === 'hero' || a === 'minion') T2.addR(tg, m.to, m, 'hero');
    else if (a === 'draw') tg.deck[m.d.slice(1)] = { m: m };
    else if (a === 'card') tg.card[m.c] = { m: m };
    else if (a === 'skip') tg.dish = { m: m };
  });
  return tg;
};
// a lifted army: its marches (gold) and attacks (red)
T2.armyTg = function (tg, dm, r) {
  var me = T2.me();
  dm.forEach(function (m) {
    var a = m.a;
    if ((a === 'amove' && armiesOf(G, me).indexOf(r) >= 0) || (a === 'lmove' && m.from === r)) moveArmyTargets(G, me, r, a === 'lmove').forEach(function (to) { if (!tg.r[to]) T2.addR(tg, to, m, 'go'); });
    if ((a === 'attack' || a === 'lattack') && m.from === r) attackTargets(G, me, r, a === 'lattack').forEach(function (to) { tg.r[to] = (tg.r[to] || []).filter(function (x) { return x.kind !== 'go'; }); T2.addR(tg, to, m, 'atk'); });
  });
  tg.home = r;
  return tg;
};
// a question in the middle of a move (march more, muster where, attack where, the Watch found the relic, a card's effect...)
T2.pendTg = function (tg, ms, p) {
  var froms = {};
  ms.forEach(function (m) {
    var t = m.t;
    if (t === 'mv' || t === 'nz') { if (T2.from) { if (m.from === T2.from && !(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); } else if (!froms[m.from]) { froms[m.from] = 1; T2.addR(tg, m.from, m, 'from'); } }
    else if (t === 'atk' || t === 'eatk') { if (!T2.from || m.from === T2.from || !m.from) { if (t === 'eatk' && !T2.from) { if (!froms[m.from]) { froms[m.from] = 1; T2.addR(tg, m.from, m, 'from'); } } else T2.addR(tg, m.to, m, 'atk'); } }
    else if (t === 'rec' || t === 'erec') { if (!(tg.r[m.rid] || []).length) T2.addR(tg, m.rid, m, 'rec'); }
    else if (t === 'sep' || t === 'place' || t === 'declare') { if (!(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); }
    else if (t === 'cm') { if (!(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); }
    else if (t === 'ehit' || t === 'esortie') T2.addR(tg, m.r, m, 'atk');
    else if (t === 'ekill') T2.addR(tg, G.C[m.c], m, 'atk');
    else if (t === 'ewake' || t === 'epol') tg.nat[m.n] = { m: m };
    else if (t === 'discard') tg.card[m.c] = { m: m, discard: 1 };
    else if (t === 'taint') tg.taint = { m: m };
    else if (t === 'absorb') { if (!tg.relic || m.c !== 'random') tg.relic = { m: m }; }
    else if (t === 'mvdone' || t === 'recdone' || t === 'cmdone' || t === 'nzdone' || t === 'cancel' || t === 'eskip') tg.die = { m: m };
  });
  if (p.h === 'effect') {   // a card's effect with no place on the map: printed tokens beside the tray
    ms.forEach(function (m) { if (m.t !== 'eskip' && !m.to && !m.rid && !m.r && !m.n && !m.c && !m.from) tg.btok.push({ m: m, w: 'Do it', ico: 'raven' }); });
  }
  if (T2.from) tg.home = T2.from;
  return tg;
};
T2.BTOK = { field: ['Fight', 'swords'], walls: ['Walls', 'strong'], cont: ['Fight on', 'swords'], cease: ['Stop', 'broken'], stand: ['Stand', 'shield'], stop: ['Stop', 'broken'], extend: ['Press', 'swords'], stay: ['Stay', 'shield'], adv: ['Advance', 'army'] };
T2.battleTg = function (tg, ms) {
  ms.forEach(function (m) {
    if (m.t === 'bcard') { if (m.c && T2.has('cards')) tg.card[m.c] = { m: m, battle: 1 }; else tg.bdice = { m: m }; }
    else if (m.t === 'retreat') T2.addR(tg, m.to, m, T2.isGoal(G.pend.d.to) ? 'atk' : 'go');
    else if (T2.BTOK[m.t]) tg.btok.push({ m: m, w: T2.BTOK[m.t][0], ico: T2.BTOK[m.t][1] });
  });
  return tg;
};
// the ONE thing that pulses: the computer's own best move for you, mapped onto the table
T2.best = function () {
  if (!T2.myTurn() || SIMPLE.pending) return null; var m = null;
  try { var c = SIMPLE.cur; if (G.phase === 'act' && !G.pend && c && c.opts) { var a = SIMPLE.actOpts(validMoves(G)); m = a && a[0] && a[0].m; SIMPLE.dieF = null; } else m = AI.move(G, 'hard'); } catch (e) { m = null; }
  return m;
};
// ---------------------------------------------------------------- acting
T2.play = function (m, intent) {
  if (!m) return; T2.intent = intent || null;
  if (G.phase === 'act' && !G.pend && m.t === 'die' && ['amove', 'lmove', 'dip', 'recruit', 'hero', 'minion', 'csep', 'charmove', 'skip', 'chide'].indexOf(m.a) >= 0) T2.snap = { g: JSON.stringify(G), t: G.turn };
  else if (!(G.pend && (G.pend.h === 'amove' || G.pend.h === 'recruit' || G.pend.h === 'charmove' || G.pend.h === 'sep'))) T2.snap = null;
  T2.sel = -1; T2.from = null; T2.lamp = false; T2.lampI = -1; T2.zoomClose();
  T2.sfx(m.t === 'die' && (m.a === 'draw' || m.a === 'card') || m.t === 'bcard' ? 'card' : 'clack');
  SIMPLE.choose({ m: m });
};
T2.tapRegion = function (rid) {
  var tg = T2.tg || { r: {} }, acts = tg.r[rid];
  if (!acts || !acts.length) {
    if (T2.from && rid === T2.from) { T2.shake('#t2tray .t2d.up'); return true; }   // the lifted army stays lifted; tap the die to put everything back
    if (T2.sel >= 0 || T2.from) { T2.sfx('knock'); return true; }   // the die stays lifted; tap the die again to put it down
    return false;   // not a target: the board's inspect card opens (long-press is the same)
  }
  var a = acts.filter(function (x) { return x.kind === 'atk'; })[0] || acts[0], m = a.m;
  if (a.kind === 'from') {
    if (G.pend) { T2.from = rid; T2.sfx('lift'); render(); return true; }
    if (m.a === 'amove' || m.a === 'lmove' || m.a === 'attack' || m.a === 'lattack') { T2.from = rid; T2.sfx('lift'); render(); return true; }
  }
  if (G.pend) {
    if (m.t === 'mv') { var mv = validMoves(G).filter(function (x) { return x.t === 'mv' && x.from === m.from && x.to === m.to; })[0] || m; T2.play(mv); return true; }
    T2.play(m); return true;
  }
  if (m.t === 'die' && T2.from) {
    var from = T2.from;
    if (a.kind === 'atk') { var am = m.a === 'attack' || m.a === 'lattack' ? m : null; if (!am) { var dm = validMoves(G).filter(function (x) { return x.t === 'die' && (x.a === 'attack' || x.a === 'lattack') && x.from === from && G.dice[T2.me()][x.i] === G.dice[T2.me()][T2.sel]; }); am = dm[0]; } if (am) T2.play(am, { to: rid, from: from }); return true; }
    T2.play(m, { from: from, to: rid }); return true;
  }
  T2.play(m); return true;
};
T2.pickDie = function (i) {
  var me = T2.me(); if (!(T2.myTurn() && G.phase === 'act' && !G.pend && !SIMPLE.pending) || G.used[me][i]) { T2.shake('.t2d[data-i="' + i + '"]'); return; }
  if (T2.lamp) {   // the lamp turns this die into another face: the faces it can become appear beside it
    T2.lampI = T2.lampI === i ? -1 : i; T2.sfx('lift'); render(); return;
  }
  T2.from = null; T2.sel = T2.sel === i ? -1 : i; T2.sfx(T2.sel >= 0 ? 'lift' : 'knock'); render();
};
T2.undo = function () {
  if (!T2.snap || !T2.myTurn() || T2.snap.t !== G.turn) { T2.shake('#t2undo'); return; }
  try { G = JSON.parse(T2.snap.g); } catch (e) { return; }
  T2.snap = null; T2.sel = -1; T2.from = null; SIMPLE.cur = null; SIMPLE.pending = null; T2.sfx('knock'); clearTimeout(UI.timer); UI.due = 0; UI.hold = false; step();
};
T2.toggleView = function () {
  T2.view = T2.view === 'all' ? 'near' : 'all'; T2.sfx('knock');
  if (T2.view === 'all') T2.fitAll(); else { var r = G && G.F && REG[G.F.loc] ? G.F.loc : null, tg = T2.tg && Object.keys(T2.tg.r)[0]; T2.camOK = true; try { MV.focus(tg || r || (G.scn && G.scn.cam) || 'lanternvale', innerWidth < 700 ? 1.1 : 1.4, true); } finally { T2.camOK = false; } }
};
T2.fitAll = function () {   // the whole board in view under the tilt (measured), pinch or drag to look closer
  var b = document.getElementById('board'), svg = document.querySelector('#map svg'); if (!b || !b.clientWidth || !svg) return; try { if (window.TB && TB.setTilt && document.getElementById('tilt')) TB.setTilt(); } catch (e) { } MV.fit(); MV.k = MV.minK; MV.tx = (b.clientWidth - MAPW * MV.k) / 2; MV.ty = 0; MV.clamp(); MV.apply();
  for (var it = 0; it < 2; it++) {
    var bb = b.getBoundingClientRect(), q = svg.getBoundingClientRect(); if (!q.width || !q.height) break;
    var f = Math.min((bb.width - 8) / q.width, (bb.height - 8) / q.height); MV.k = Math.max(MV.minK * .9, MV.k * f);
    MV.tx = (b.clientWidth - MAPW * MV.k) / 2; MV.clamp(); MV.apply();
    q = svg.getBoundingClientRect(); MV.tx += (bb.left + bb.width / 2) - (q.left + q.width / 2); MV.ty += (bb.top + bb.height / 2) - (q.top + q.height / 2); MV.apply();
  }
  T2.allK = MV.k; try { MV.labels(); } catch (e) { }
};
T2.shake = function (sel) { var e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) return; e.classList.remove('t2no'); void e.offsetWidth; e.classList.add('t2no'); };
// ---------------------------------------------------------------- sound: tabletop sounds, synthesized (Menu > sound mutes them with the rest)
T2.ac = null;
T2.sfx = function (k) {
  try { if (UI.fast || !SND.on) return; if (!T2.ac) T2.ac = new (window.AudioContext || window.webkitAudioContext)(); var c = T2.ac, t = c.currentTime;
    var noise = function (dur, f, q, g, at) { var b = c.createBuffer(1, Math.max(1, c.sampleRate * dur | 0), c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); var s = c.createBufferSource(); s.buffer = b; var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; var gn = c.createGain(); gn.gain.value = g; s.connect(bp); bp.connect(gn); gn.connect(c.destination); s.start(t + (at || 0)); };
    var tone = function (f, dur, g, type, at, f2) { var o = c.createOscillator(), gn = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + (at || 0)); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (at || 0) + dur); gn.gain.setValueAtTime(g, t + (at || 0)); gn.gain.exponentialRampToValueAtTime(0.001, t + (at || 0) + dur); o.connect(gn); gn.connect(c.destination); o.start(t + (at || 0)); o.stop(t + (at || 0) + dur + .02); };
    if (k === 'rattle') { for (var i = 0; i < 9; i++) noise(.04, 2200 + Math.random() * 1800, 6, .35, i * .07 + Math.random() * .03); }
    else if (k === 'clack') { noise(.05, 1700, 4, .6); tone(420, .06, .15, 'triangle'); }
    else if (k === 'lift') { noise(.03, 3000, 5, .25); }
    else if (k === 'card') { noise(.18, 900, .8, .35); }
    else if (k === 'knock') { tone(140, .12, .35, 'sine', 0, 90); noise(.04, 600, 3, .3); }
    else if (k === 'horn') { tone(196, .9, .12, 'sawtooth', 0, 210); tone(294, .7, .06, 'sawtooth', .1); }
    else if (k === 'topple') { noise(.06, 1200, 3, .4); tone(220, .1, .12, 'triangle', .02, 120); }
  } catch (e) { }
};
// ---------------------------------------------------------------- painting
T2.dieHtml = function (f, cls, attrs, size) {
  var s = size || 30;
  return '<span class="t2d f' + f + ' ' + (cls || '') + '" ' + (attrs || '') + '>' + ico(FACE_ICON[f] || 'eye', FACE_INK[f] || '#1f1812', s) + '</span>';
};
T2.pips = function (v, cls, extra) {
  var P = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]] };
  return '<span class="t2p ' + (cls || '') + '" ' + (extra || '') + '>' + (P[v] || []).map(function (q) { return '<i style="left:' + (q[0] * 25) + '%;top:' + (q[1] * 25) + '%"></i>'; }).join('') + '</span>';
};
T2.rimHtml = function () {
  var me = T2.me(), F = G.F, t = SIMPLE.track(), road = '', i, bestT = T2.bestTarget || '';
  for (i = 0; i < t.n; i++) road += '<i class="' + (i < t.w ? 'w' : '') + (i === t.gate ? ' gate' : '') + (i >= t.gate ? ' ash' : '') + '"></i>';
  road += '<i class="kiln">' + ico('fire', '#ffb43a', 14) + '</i>';
  var pawnL = (Math.min(t.w, t.n) + .5) / (t.n + 1) * 100;
  var tr = ''; for (i = 0; i <= 12; i++) tr += '<i class="' + (i <= F.taint && i > 0 ? 'on' : '') + (i === 12 ? ' end' : '') + '"></i>';
  var taintL = (F.taint + .5) / 13 * 100;
  var hb = (G.hb && G.hb.g) || 0, wd = '';
  var H = SIMPLE.pending === 'hunt' && SIMPLE.hunt ? SIMPLE.hunt.e : null;
  if (H) wd = H.rolls.map(function (v, k) { return T2.pips(v, 'g' + (v >= H.need ? ' hit' : ' miss'), 'style="--k:' + k + '"'); }).join('');
  else for (i = 0; i < hb; i++) wd += '<span class="t2wd">' + ico('eye', '#f3c9b5', 12) + '</span>';
  var vd = vpOf(G, 'D'), vg = vpOf(G, 'G'), vp = '';
  var needD = 4, needG = 10; try { if (G.scn && G.scn.goal && G.scn.goal.k === 'vp') { if (G.scn.side === 'D') needD = G.scn.goal.n; else needG = G.scn.goal.n; } } catch (e) { }
  for (i = 0; i <= 10; i++) vp += '<i class="' + (i === needD ? 'gd' : '') + (i === needG ? ' gg' : '') + '">' + (i === vd ? '<b class="cube d"></b>' : '') + (i === vg ? '<b class="cube g"></b>' : '') + '</i>';
  var lim = G.scn && G.scn.lim ? G.scn.lim : Math.max(8, G.turn + 2), tt = '';
  for (i = 1; i <= lim; i++) tt += '<i class="' + (i < G.turn ? 'past' : '') + (i === G.turn ? ' now' : '') + '">' + (i === G.turn ? '<b class="tmark"></b>' : '') + '</i>';
  var act = sideToAct(G), seat = '<span class="t2seat ' + (act === 'D' ? 'd' : 'g') + (T2.myTurn() ? ' mine' : '') + ((T2.tg && T2.tg.seat) ? ' tgt' + (bestT === 'seat' ? ' pulse' : '') : '') + '" id="t2seat" role="img" aria-label="' + (act === me ? 'Your seat acts' : 'The rival acts') + '">' + ico(act === 'D' ? 'crown' : 'eye', '#f6ead0', 16) + '</span>';
  var rs = me === 'D' ? 'G' : 'D', ru = (G.used[rs] || []).map(Boolean), pu = T2.prevRU && T2.prevRU.t === G.turn ? T2.prevRU.u : ru; T2.prevRU = { t: G.turn, u: ru };
  var rd = (G.dice[rs] || []).map(function (f, k) { var just = ru[k] && !pu[k] && T2.fx(); if (just) T2.sfx('clack'); return T2.dieHtml(f, 'r' + (ru[k] ? ' used' : '') + (just ? ' just' : ''), '', 14); }).join('');
  var nat = '';
  if (T2.has('nations')) {
    NAT_ORDER.forEach(function (n) { if (natSide(n) !== me) return; var P = G.pol[n], tg = T2.tg && T2.tg.nat[n], cells = '';
      for (var s = 3; s >= 0; s--) cells += '<i class="' + (P.s === s ? 'on' : '') + (s === 0 ? ' war' : '') + '"></i>';
      nat += '<span class="t2nat' + (tg ? ' tgt' + (bestT === 'nat' + n ? ' pulse' : '') : '') + (P.a ? ' awake' : '') + '" data-n="' + n + '" style="--nc:' + NATIONS[n].col + '" role="button" tabindex="-1" aria-label="' + T2.esc(NATIONS[n].short) + ' track"><b>' + T2.esc(NATIONS[n].short.split(' ')[0]) + '</b><span class="cells">' + cells + '</span></span>'; });
  }
  var rsd = me === 'D' ? 'G' : 'D', rbk = ''; for (var bk = 0; bk < (G.hand[rsd] || []).length; bk++) rbk += '<span class="t2back ' + rsd.toLowerCase() + '"></span>';
  var rpc = T2.rc.length ? T2.rc.slice(-2).map(function (cid) { var c = CARD[cid]; return '<span class="t2card gc flat" data-c="' + cid + '" role="button" tabindex="0" aria-label="Rival card: ' + T2.esc(c.n) + '"><span class="art"' + (window.CARDART && CARDART[cid] ? ' style="background-image:url(' + CARDIMG[CARDART[cid]] + ')"' : '') + '></span></span>'; }).join('') : '';
  return '<div class="t2row r0' + (act !== me && !G.win ? ' acting' : '') + '" aria-label="The rival\'s side of the table"><span class="t2rpc">' + rpc + '</span><span class="t2rh">' + (T2.has('cards') ? rbk : '') + '</span><div class="t2rd" aria-label="Rival dice">' + rd + '</div></div><div class="t2row r1"><div class="t2trk road" aria-label="Furnace Road">' + T2.lb('Furnace Road', 'lantern') + '<span class="cells">' + road + '<b class="pawn' + (bestT === 'relic' ? ' pulse' : '') + ((T2.tg && T2.tg.road) ? ' tgt' + (bestT === 'road' ? ' pulse' : '') : '') + '" style="left:' + pawnL + '%">' + ico('lantern', '#2a1a05', 12) + '</b></span></div>'
    + '<div class="t2trk corr' + ((T2.tg && T2.tg.taint) ? ' tgt' + (bestT === 'taint' ? ' pulse' : '') : '') + '" id="t2corr" aria-label="Corruption">' + T2.lb('Corruption', 'skull') + '<span class="cells">' + tr + '<b class="vial" style="left:' + taintL + '%"></b></span></div></div>'
    + '<div class="t2row r2"><div class="t2box watch' + ((T2.tg && T2.tg.wbox) ? ' tgt' + (bestT === 'wbox' ? ' pulse' : '') : '') + (H ? ' rolled' : '') + '" id="t2watch" aria-label="Watch box">' + T2.lb('Watch', 'eye') + '<span class="wd">' + (wd || '<em></em>') + '</span>' + T2.watchSlots() + '</div>'
    + (T2.small() && !/vp|take|war/.test(G.scn && G.scn.goal && G.scn.goal.k || '') ? '' : '<div class="t2trk vp" aria-label="Points">' + T2.lb('Points', 'laurel') + '<span class="cells">' + vp + '</span></div>')
    + '<div class="t2trk turn" aria-label="Turn track">' + T2.lb('Turn', 'hourglass') + '<span class="cells">' + tt + '</span></div>' + seat
    + '</div>'
    + (nat ? '<div class="t2row r3">' + nat + '</div>' : '');
};
T2.lb = function (t, ic) { return '<span class="t2lb"><em>' + t + '</em><i>' + ico(ic, '#5a3a14', 16) + '</i></span>'; };
T2.watchSlots = function () {
  var tg = T2.tg; if (!tg || !Object.keys(tg.watch).length) return '';
  return '<span class="wslots">' + Object.keys(tg.watch).map(function (n) { return '<b class="ws' + (T2.bestTarget === 'watch' + n ? ' pulse' : '') + '" data-wn="' + n + '" role="button" tabindex="0" aria-label="Send ' + n + ' dice to the Watch">' + n + '</b>'; }).join('') + '</span>';
};
T2.trayHtml = function () {
  var me = T2.me(), tg = T2.tg, dice = G.dice[me] || [], used = G.used[me] || [], bestT = T2.bestTarget || '';
  var actNow = T2.myTurn() && G.phase === 'act' && !G.pend && !SIMPLE.pending;
  var dh = dice.map(function (f, i) {
    var u = used[i], inP = T2.faceInPlay(f), legal = actNow && !u && inP && validMoves(G).some(function (m) { return m.t === 'die' && m.i === i && m.a !== 'skip' && T2.inPlayMove(m); });
    var cls = (u ? 'used' : '') + (!inP ? ' out' : '') + (legal ? ' can' : '') + (T2.sel === i ? ' up' : '') + (T2.lampI === i ? ' up' : '') + (bestT === 'die' + i ? ' pulse' : '') + '' + (T2.lamp && !u && T2.lampI < 0 ? ' tgt' : '');
    return T2.dieHtml(f, cls + (T2.rolling ? ' roll' : ''), 'data-i="' + i + '" role="button" tabindex="0" style="--k:' + i + '" aria-label="' + DICE.word(f) + ' die' + (u ? ', used' : '') + '"', 30);
  }).join('');
  if (T2.lamp && T2.lampI >= 0) {   // the faces this die can become
    var lo = validMoves(G).filter(function (m) { return m.t === 'lamp' && m.i === T2.lampI; });
    dh += '<span class="t2faces">' + lo.map(function (m) { return T2.dieHtml(m.f, 'face tgt', 'data-lf="' + m.f + '" role="button" tabindex="0" aria-label="Turn it into ' + DICE.word(m.f) + '"', 22); }).join('') + '</span>';
  }
  var lamps = '';
  if (T2.has('lamps')) for (var li = 0; li < G.lamps[me]; li++) lamps += '<span class="t2lamp' + (li === 0 && actNow && !G.lampUsed[me] && SIMPLE.lampsOn(true) ? ' can' : '') + (li === 0 && T2.lamp ? ' up' : '') + (li === 0 && bestT === 'lamp' && !T2.lamp ? ' pulse' : '') + '"' + (li === 0 ? ' data-lamp="1" role="button" tabindex="0" aria-label="Lamp: turns a die into any face"' : '') + '>' + ico('lantern', '#8a5a00', 18) + '</span>';
  var dish = '<span class="t2dish' + (tg && (tg.dish || tg.die) ? ' tgt' + (bestT === 'dish' || bestT === 'die' ? ' pulse' : '') : '') + '" id="t2dish" role="button" tabindex="0" aria-label="Set the die aside"></span>';
  var cup = '<span class="t2cup' + (tg && tg.cup ? ' tgt pulse' : '') + '" id="t2cup" role="button" tabindex="0" aria-label="Dice cup: roll">' + ico('hourglass', '#f6ead0', 20) + '</span>';
  // cards: your fan, the rival's backs, the decks, the scenario card
  var hand = '', rh = '', decks = '';
  if (T2.has('cards')) {
    hand = (G.hand[me] || []).map(function (cid, k, all) {
      var c = CARD[cid], t = tg && tg.card[cid], rot = (k - (all.length - 1) / 2) * (innerWidth < 700 ? 5 : 4), img = window.CARDART && CARDART[cid] && CARDIMG[CARDART[cid]];
      return '<span class="t2card' + (c.deck[0] === 'G' ? ' gc' : '') + (t ? ' tgt' + (t.discard ? ' disc' : '') : '') + (bestT === 'card' + cid ? ' pulse' : '') + '" data-c="' + cid + '" role="button" tabindex="0" style="--r:' + rot + 'deg" aria-label="Card: ' + T2.esc(c.n) + '"><span class="art"' + (img ? ' style="background-image:url(' + img + ')"' : '') + '></span><b>' + T2.esc(c.n) + '</b></span>';
    }).join('');
    var rs = me === 'D' ? 'G' : 'D'; for (var k = 0; k < (G.hand[rs] || []).length; k++) rh += '<span class="t2back ' + rs.toLowerCase() + '"></span>';
    ['C', 'S'].forEach(function (d) { var n = (G.deck[me + d] || []).length; decks += '<span class="t2deck d' + d + (tg && tg.deck[d] ? ' tgt' + (bestT === 'deck' + d ? ' pulse' : '') : '') + (n ? '' : ' empty') + '" data-d="' + d + '" role="button" tabindex="0" aria-label="' + (d === 'C' ? 'Character' : 'Strategy') + ' deck">' + (n > 1 ? '<i></i><i></i>' : '') + '<b>' + ico(d === 'C' ? 'char' : 'raven', '#f6ead0', 18) + '</b></span>'; });
  }
  var rc = T2.rc.length ? '<span class="t2rcp" aria-label="Cards the rival played">' + T2.rc.slice(-2).map(function (cid) { var c = CARD[cid]; return '<span class="t2card gc flat" data-c="' + cid + '" role="button" tabindex="0" aria-label="Rival card: ' + T2.esc(c.n) + '"><span class="art"' + (CARDART && CARDART[cid] ? ' style="background-image:url(' + CARDIMG[CARDART[cid]] + ')"' : '') + '></span><b>' + T2.esc(c.n) + '</b></span>'; }).join('') + '</span>' : '';
  var chd = (window.CAMPAIGN && CAMPAIGN.chapters || []).filter(function (c) { return G.scn && c.id === G.scn.id; })[0];
  var fate = T2.fateOk() ? '<span class="t2fate' + (bestT === 'fate' ? ' pulse' : '') + '" id="t2fate" role="button" tabindex="0" aria-label="A fate card was dealt: tap to read it"><b>' + ico('event', '#f6ead0', 22) + '</b></span>' : '';
  var scen = '<span class="t2scen" id="t2scen" role="button" tabindex="0" aria-label="Scenario card: ' + T2.esc(chd ? chd.title : 'the war') + '"><b>' + (chd ? T2.chap() : 'War') + '</b><i>' + ico('event', '#5a3a12', 16) + '</i><em>' + T2.esc(chd ? chd.title : 'Basileia') + '</em></span>';
  var btok = tg && tg.btok && tg.btok.length && !(G.pend && G.pend.h === 'battle') ? '<span class="t2toks">' + tg.btok.map(function (o, k) { return '<span class="t2tok" data-bt="' + k + '" role="button" tabindex="0">' + ico(o.ico, '#2a1a05', 18) + '<b>' + o.w + '</b></span>'; }).join('') + '</span>' : '';
  return '<p class="t2say" aria-live="polite">' + T2.esc(T2.say) + '</p>'
    + '<div class="t2cards">' + scen + fate + '<span class="t2hand" aria-label="Your cards">' + hand + '</span><span class="t2decks">' + decks + '</span></div>'
    + '<div class="t2dice" aria-label="Your dice tray">' + lamps + '<span class="t2dd">' + dh + '</span>' + btok + dish + cup + '</div>';
};
// the one quiet line (max 8 words), only when a choice is required
T2.line = function () {
  var tg = T2.tg, me = T2.me();
  if (G.win) return '';
  if (SIMPLE.pending === 'roll') return 'Tap the cup to roll';
  if (SIMPLE.pending === 'round') return 'Tap the dice to clear them';
  if (SIMPLE.pending === 'hunt') return 'Tap the Watch dice to clear';
  if (!T2.myTurn()) return '';
  if (T2.bestTarget === 'fate') return 'A fate card: tap to read it';
  if (G.pend && G.pend.h === 'battle') { var st = G.pend.d.stage; return st === 'acard' || st === 'dcard' ? (Object.keys(tg.card).length ? 'Play a lit card, or tap the dice' : 'Tap the dice to roll') : st === 'retreat' ? (T2.isGoal(G.pend.d.to) ? 'Retreat gives up a goal town!' : 'Stand, or retreat to a glowing region') : 'Choose a token beside the battle'; }
  if (G.pend) { var h = G.pend.h; if (h === 'damage') return 'Take corruption, or a hero takes the blow'; if (h === 'discard') return 'Too many cards: discard a lit one'; if (T2.from) return 'Tap a glowing destination'; if (tg.die) return 'Tap a glow, or the dish when done'; return 'Tap a glowing place'; }
  if (G.phase === 'company') return Object.keys(tg.r).length ? 'Bank in a lit city or tap relic' : tg.road ? 'Tap the road marker, or the relic' : 'Tap the relic to walk on';
  if (G.phase === 'hunt') return 'How many dice hunt the relic?';
  if (T2.lamp) return T2.lampI < 0 ? 'Lamp lifted: tap a die' : 'Tap the face it becomes';
  if (T2.sel >= 0) { var n = Object.keys(tg.r).length + (tg.relic ? 1 : 0) + Object.keys(tg.deck).length + Object.keys(tg.card).length + Object.keys(tg.nat).length; if (T2.from) return 'Tap a glowing destination'; return n ? DICE.word(G.dice[me][T2.sel]) + ': tap a glowing target' : 'No use: put it in the dish'; }
  return T2.chap() <= 2 && G.turn <= 3 ? 'Pick up a die; long-press reads it' : 'Pick up a die';
};
T2.paint = function () {
  if (!T2.build()) return;
  T2.tg = T2.targets(); T2.bestM = T2.best(); T2.bestTarget = T2.mapBest(T2.bestM); if (T2.fateOk() && T2.sel < 0 && !T2.from) T2.bestTarget = 'fate'; else if (!T2.okBest(T2.bestTarget)) T2.bestTarget = T2.anyTarget(); T2.say = T2.line();
  document.getElementById('t2rim').innerHTML = T2.rimHtml();
  document.getElementById('t2tray').innerHTML = T2.trayHtml();
  T2.board(); T2.battle(); T2.wireDom(); T2.ghost();
  var u = document.getElementById('t2undo'); if (u) u.classList.toggle('off', !(T2.snap && T2.myTurn() && T2.snap.t === G.turn));
  if (T2.rolling) { clearTimeout(T2.rto); T2.rto = setTimeout(function () { T2.rolling = false; document.querySelectorAll('#t2tray .t2d.roll').forEach(function (d) { d.classList.remove('roll'); }); }, 1300); }
};
T2.fateOk = function () { try { return !!(T2.fate && window.ARC && ARC.due(G) && !ARC.showing && T2.myTurn() && !G.pend && !SIMPLE.pending && (G.phase === 'act' || G.phase === 'company')); } catch (e) { return false; } };
T2.okBest = function (k) {
  if (k === 'fate') return T2.fateOk();   // the pulse must sit on something that is a target right now
  var tg = T2.tg; if (!k) return false; if (k === 'cup') return !!tg.cup; if (k === 'bdice') return !!tg.bdice; if (k === 'wbox') return !!tg.wbox;
  if (k.indexOf('r:') === 0) return !!tg.r[k.slice(2)]; if (k === 'relic') return !!tg.relic; if (k === 'dish' || k === 'die') return !!(tg.dish || tg.die);
  if (k.indexOf('deck') === 0) return !!tg.deck[k.slice(4)]; if (k.indexOf('card') === 0) return !!tg.card[k.slice(4)]; if (k.indexOf('nat') === 0) return !!tg.nat[k.slice(3)];
  if (k.indexOf('watch') === 0) return !!tg.watch[k.slice(5)]; if (k.indexOf('btok') === 0) return tg.btok.some(function (o) { return 'btok' + o.m.t === k; });
  if (k === 'taint') return !!tg.taint; if (k === 'road') return !!tg.road; if (k === 'seat') return !!tg.seat;
  if (k.indexOf('die') === 0) { var i = +k.slice(3); return T2.sel < 0 && !T2.lamp && G.phase === 'act' && !G.pend && !G.used[T2.me()][i]; }
  if (k === 'lamp') return T2.sel < 0 && !T2.lamp && SIMPLE.lampsOn(T2.myTurn());
  return false;
};
T2.anyTarget = function () {   // no suggestion fits: the first thing that can be touched
  var tg = T2.tg, me = T2.me(); if (!tg) return '';
  if (tg.cup) return 'cup'; if (tg.bdice) return 'bdice'; if (tg.wbox) return 'wbox'; if (tg.btok.length) return 'btok' + tg.btok[0].m.t;
  var rs = Object.keys(tg.r); if (tg.relic) return 'relic'; if (rs.length) return 'r:' + rs[0];
  var c = Object.keys(tg.card)[0]; if (c) return 'card' + c; var d = Object.keys(tg.deck)[0]; if (d) return 'deck' + d; var n = Object.keys(tg.nat)[0]; if (n) return 'nat' + n;
  var w = Object.keys(tg.watch)[0]; if (w) return 'watch' + w; if (tg.taint) return 'taint'; if (tg.road) return 'road'; if (tg.dish || tg.die) return 'dish';
  if (T2.myTurn() && G.phase === 'act' && !G.pend && T2.sel < 0 && !T2.lamp) { var ms = validMoves(G), i = (G.dice[me] || []).findIndex(function (f, k) { return !G.used[me][k] && ms.some(function (m) { return m.t === 'die' && m.i === k; }); }); if (i >= 0) return 'die' + i; }
  if (tg.seat) return 'seat'; return '';
};
// which table object holds the computer's suggestion (for the one soft pulse)
T2.mapBest = function (m) {
  if (!m || !T2.myTurn()) return SIMPLE.pending === 'roll' ? 'cup' : SIMPLE.pending === 'round' ? 'bdice' : SIMPLE.pending === 'hunt' ? 'wbox' : '';
  var me = T2.me();
  if (G.phase === 'act' && !G.pend) {
    if (m.t === 'pass') return 'seat'; if (m.t === 'lamp') return 'lamp'; if (m.t !== 'die') return '';
    if (T2.sel < 0) { var f = G.dice[me][m.i]; var i0 = G.dice[me].findIndex(function (x, k) { return x === f && !G.used[me][k]; }); return 'die' + i0; }
    if (G.dice[me][m.i] !== G.dice[me][T2.sel]) return '';
    var a = m.a;
    if (a === 'cmove' || a === 'chide' || a === 'csep') return 'relic';
    if (a === 'skip') return 'dish'; if (a === 'draw') return 'deck' + m.d.slice(1); if (a === 'card') return 'card' + m.c; if (a === 'dip') return T2.has('nations') ? 'nat' + m.n : 'r:' + T2.capOf(m.n);
    if (T2.from) { var it = SIMPLE.intent || {}; return ''; }
    if (m.from) return 'r:' + m.from; if (m.to) return 'r:' + m.to; return '';
  }
  if (m.t === 'bcard') return m.c ? 'card' + m.c : 'bdice'; if (m.t === 'taint') return 'taint'; if (m.t === 'absorb' || m.t === 'cdone') return 'relic';
  if (m.t === 'mv' || m.t === 'nz') return 'r:' + (T2.from ? m.to : m.from); if (m.to) return 'r:' + m.to; if (m.rid) return 'r:' + m.rid; if (m.r) return 'r:' + m.r;
  if (/done|cancel|eskip/.test(m.t)) return 'die'; if (m.t === 'road') return 'road'; if (m.t === 'pass') return 'seat'; if (m.n && (m.t === 'ewake' || m.t === 'epol')) return 'nat' + m.n; if (m.t === 'discard') return 'card' + m.c; if (T2.BTOK[m.t]) return 'btok' + m.t; if (m.t === 'hunt') return 'watch' + m.n;
  return '';
};
// glows on the board (in the map svg, under the camera): gold = go here, red = attack, faint = a piece you can lift; out-of-play veil
T2.board = function () {
  var L = TB.layer('t2L'); if (!L) return; var tg = T2.tg, h = '', bestR = (T2.bestTarget || '').indexOf('r:') === 0 ? T2.bestTarget.slice(2) : '';
  var poly = function (rid) { var r = REG[rid]; return r && r.poly ? 'M' + r.poly.map(function (q) { return q[0] + ',' + q[1]; }).join('L') + 'Z' : ''; };
  if (T2.small() && !G.win) { var on = T2.inPlay(); REGIONS.forEach(function (r) { if (!on[r.id]) h += '<path class="t2veil" d="' + poly(r.id) + '"/>'; }); }
  T2.goals().forEach(function (o) { var r = REG[o.rid]; if (!r) return; h += '<g class="t2obj' + (o.ok ? ' ok' : '') + '" transform="translate(' + r.x + ',' + (r.y - 70) + ') scale(1.9)"><path class="pole" d="M-3 40V-34"/><path class="flag" d="M0 -34 L46 -22 L0 -6Z"/><circle class="base" cy="40" r="16"/><circle class="ring" cy="40" r="44"/></g>'; });
  if (tg.home) h += '<path class="t2g home" d="' + poly(tg.home) + '"/>';
  Object.keys(tg.r).forEach(function (rid) { var k = tg.r[rid].some(function (x) { return x.kind === 'atk'; }) ? 'atk' : tg.r[rid].some(function (x) { return x.kind === 'from'; }) ? 'from' : 'go'; h += '<path class="t2g ' + k + (rid === bestR ? ' pulse' : '') + '" data-tap="r:' + rid + '" pointer-events="all" d="' + poly(rid) + '"/>'; });
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
  var co = document.getElementById('company'); if (co) { co.classList.toggle('t2tgt', !!tg.relic); co.classList.toggle('t2pulse', T2.bestTarget === 'relic'); }
  document.body.classList.toggle('t2pick', Object.keys(tg.r).length > 0);
};
T2.goals = function () {   // the chapter's goal places: an objective flag stands on each (blue = yours now, red = not yet / lost)
  var out = [], seen = {}; try { var gi = TB.goalInfo(G); (gi && gi.marks || []).forEach(function (m) { if (m.rid && !seen[m.rid]) { seen[m.rid] = 1; out.push({ rid: m.rid, ok: !!m.ok }); } }); } catch (e) { }
  (G.scn && G.scn.goal && G.scn.goal.rids || []).forEach(function (r) { if (!seen[r] && REG[r]) { seen[r] = 1; out.push({ rid: r, ok: controller(G, r) === T2.me() }); } });
  return out;
};
T2.isGoal = function (rid) { return T2.goals().some(function (o) { return o.rid === rid; }); };
T2.inPlay = function () {   // chapters 1-5: the chapter's own corner of the map (its camera place, goal places and the relic), two steps out
  var key = G.turn + ':' + G.log.length; if (T2._ipk === key) return T2._ip; var on = {}, src = [];
  if (G.scn && G.scn.cam) src.push(G.scn.cam); if (G.scn && G.scn.goal && G.scn.goal.rids) src = src.concat(G.scn.goal.rids);
  if (G.F && REG[G.F.loc] && G.F.road < 0) src.push(G.F.loc);
  (G.scn && G.scn.marks || []).forEach(function (m) { src.push(m.region); });
  var fr = src.filter(function (r) { return REG[r]; }); if (!fr.length) { REGIONS.forEach(function (r) { on[r.id] = 1; }); T2._ipk = key; T2._ip = on; return on; }
  fr.forEach(function (r) { on[r] = 1; });
  for (var d = 0; d < 2; d++) { var nx = []; fr.forEach(function (r) { adj(r).forEach(function (x) { if (!on[x]) { on[x] = 1; nx.push(x); } }); }); fr = nx; }
  armiesOf(G, T2.me()).forEach(function (r) { on[r] = 1; }); T2.goals().forEach(function (o) { on[o.rid] = 1; });
  T2._ipk = key; T2._ip = on; return on;
};
// ---------------------------------------------------------------- the battle tray beside the contested region
T2.battle = function () {
  var el = document.getElementById('t2bt'), B = G.pend && G.pend.h === 'battle' ? G.pend.d : null, R = SIMPLE.roundNow ? SIMPLE.roundNow() : null, tg = T2.tg;
  var to = B ? B.to : R ? R.to : null;
  if (!to || !REG[to]) { el.className = ''; el.innerHTML = ''; T2.bkey = ''; return; }
  var me = T2.me(), last = R ? R.B : (B && B.last && B.round > 0 ? B.last : null), as = B ? B.as : R.as;
  var row = function (r, side, att) { if (!r) return ''; var hits = r.r.filter(function (v) { return v >= r.need; }).length;
    return '<span class="bcrest ' + (side === 'D' ? 'd' : 'g') + (side === me ? ' me' : '') + '">' + ico(side === 'D' ? 'crown' : 'eye', '#f6ead0', 14) + '</span><span class="bneed">' + r.need + '+</span>'
      + r.r.map(function (v, k) { return T2.pips(v, (side === 'D' ? 'd' : 'g') + (v >= r.need ? ' hit' : ' miss'), 'style="--k:' + k + '"'); }).join('')
      + '<span class="bhits">' + (hits ? new Array(hits + 1).join(ico('swords', '#ffd76a', 14)) : '') + '</span>'; };
  var key = to + ':' + (last ? last.round + ':' + last.ra.r.join('') + last.rd.r.join('') : 'x');
  var dd = last ? '<div class="bdr a">' + row(last.ra, as, 1) + '</div><div class="bdr d">' + row(last.rd, as === 'D' ? 'G' : 'D', 0) + '</div>' + (last.takenA != null ? '<div class="bres">' + T2.lossTok(as, last.takenA) + T2.lossTok(as === 'D' ? 'G' : 'D', last.takenD) + '</div>' : '') : '<div class="bdr a">' + T2.pips(5, (as === 'D' ? 'd' : 'g') + ' idle') + T2.pips(3, (as === 'D' ? 'd' : 'g') + ' idle') + '</div><div class="bdr d">' + T2.pips(2, (as === 'D' ? 'g' : 'd') + ' idle') + '</div>';
  var toks = tg && tg.btok && tg.btok.length && B ? '<div class="btoks">' + tg.btok.map(function (o, k) { return '<span class="t2tok' + (T2.bestTarget === 'btok' + o.m.t ? ' pulse' : '') + '" data-bt="' + k + '" role="button" tabindex="0">' + ico(o.ico, '#2a1a05', 18) + '<b>' + o.w + '</b></span>'; }).join('') + '</div>' : '';
  var live = (tg && (tg.bdice)) ? ' tgt' + (T2.bestTarget === 'bdice' ? ' pulse' : '') : '';
  el.className = 'on' + (T2.bkey !== key && last && T2.fx() ? ' fresh' : '');
  el.innerHTML = '<div class="btray' + live + '" id="t2bdice" role="button" tabindex="0" aria-label="Battle dice at ' + T2.esc(rn(to)) + '">' + dd + '</div>' + toks;
  if (T2.bkey !== key && last) { T2.sfx('rattle'); T2.bkey = key; }
  T2.place(el, to);
};
T2.lossTok = function (side, n) { var h = '<span class="bloss ' + (side === 'D' ? 'd' : 'g') + '">' + ico(side === 'D' ? 'crown' : 'eye', '#f6ead0', 12); for (var i = 0; i < n; i++) h += ico('skull', '#f3e2b8', 14); return h + (n ? '' : ico('shield', '#f3e2b8', 14)) + '</span>'; };
T2.place = function (el, rid) {   // beside the region, inside the board, never covering it
  var g = document.getElementById('rg-' + rid), b = document.getElementById('board'); if (!g || !b) return;
  var q = g.getBoundingClientRect(), bb = b.getBoundingClientRect(), w = el.offsetWidth || 150, hh = el.offsetHeight || 90;
  var x = q.right - bb.left + 6, y = q.top - bb.top + q.height / 2 - hh / 2;
  if (x + w > bb.width - 4) x = q.left - bb.left - w - 6;
  if (x < 4) { x = Math.max(4, Math.min(bb.width - w - 4, q.left - bb.left + q.width / 2 - w / 2)); y = q.bottom - bb.top + 6; if (y + hh > bb.height - 4) y = q.top - bb.top - hh - 6; }
  el.style.left = Math.round(Math.max(4, Math.min(bb.width - w - 4, x))) + 'px'; el.style.top = Math.round(Math.max(4, Math.min(bb.height - hh - 4, y))) + 'px';
};
// ---------------------------------------------------------------- teaching: a ghost hand shows the move (chapters 1-2, first turn)
T2.ghost = function () {
  var g = document.getElementById('t2ghost'); if (!g) return;
  var on = T2.fx() && T2.myTurn() && G.turn === 1 && T2.chap() <= 2 && !!T2.bestTarget && !SIMPLE.pending;
  if (!on) { g.className = ''; return; }
  var src = null, dst = null, bt = T2.bestTarget;
  if (bt.indexOf('die') === 0 && bt !== 'die') src = document.querySelector('.t2d[data-i="' + bt.slice(3) + '"]');
  else if (bt === 'relic') src = document.getElementById('company');
  else if (bt.indexOf('r:') === 0) src = document.getElementById('rg-' + bt.slice(2));
  else if (bt === 'dish') src = document.getElementById('t2dish'); else if (bt === 'cup') src = document.getElementById('t2cup');
  if (!src) { g.className = ''; return; }
  var q = src.getBoundingClientRect(); var k = bt + G.log.length;
  g.style.left = (q.left + q.width / 2) + 'px'; g.style.top = (q.top + q.height / 2) + 'px';
  if (g._k !== k) { g._k = k; g.className = ''; void g.offsetWidth; }
  g.className = 'on';
  g.innerHTML = '<svg viewBox="0 0 64 64"><path d="M22 60c-4-6-12-16-12-22 0-3 3-4 5-2l5 5V12c0-3 2-5 4-5s4 2 4 5v16c0-3 2-4 4-4s4 1 4 4v2c0-3 2-4 4-4s4 1 4 4v2c0-2 2-3 3.5-3S50 31 50 33v12c0 7-3 11-6 15z" fill="#fff8e6" stroke="#2a1a05" stroke-width="2.5"/></svg>';
};
// ---------------------------------------------------------------- card zoom (the only overlay allowed besides windows)
T2.zoom = function (html, onPlay) {
  T2.zoomClose(); var z = document.createElement('div'); z.id = 't2zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'Card');
  z.innerHTML = '<div class="zc' + (onPlay ? ' play' : '') + '">' + html + '</div><button type="button" class="zx" aria-label="Close">&times;</button>';
  document.body.appendChild(z);
  z.onclick = function (ev) { var c = ev.target.closest('.zc'); if (c && onPlay) { onPlay(); return; } if (!c || ev.target.closest('.zx')) T2.zoomClose(); };
};
T2.zoomClose = function () { var z = document.getElementById('t2zoom'); if (z) z.remove(); };
T2.cardZoom = function (cid) {
  var tg = T2.tg, t = tg && tg.card[cid], me = T2.me();
  var act = null;
  if (t) act = function () { T2.play(t.m); };
  else if (T2.myTurn() && G.phase === 'act' && !G.pend && (G.hand[me] || []).indexOf(cid) >= 0) {   // no die lifted: play it with a die that allows it
    var m = validMoves(G).filter(function (x) { return x.t === 'die' && x.a === 'card' && x.c === cid; })[0]; if (m) act = function () { T2.play(m); };
  }
  var h = ''; try { h = cardHtml(cid); } catch (e) { h = '<b>' + T2.esc(CARD[cid].n) + '</b><p>' + T2.esc(CARD[cid].text) + '</p>'; }
  T2.zoom(h + (act ? '<p class="zp">' + (t && t.discard ? 'Tap the card to discard it' : 'Tap the card to play it') + '</p>' : ''), act);
};
T2.scenZoom = function () {
  var chd = (window.CAMPAIGN && CAMPAIGN.chapters || []).filter(function (c) { return G.scn && c.id === G.scn.id; })[0], gi = null; try { gi = TB.goalInfo(G); } catch (e) { }
  var h = '<div class="scard"><p class="sk">' + (chd ? 'Chapter ' + T2.chap() : 'The war') + '</p><h3>' + T2.esc(chd ? chd.title : 'Basileia') + '</h3><p>' + T2.esc(G.scn && G.scn.goal ? (window.ARC && ARC.goalLine && ARC.goalLine(G)) || G.scn.goal.text : SIMPLE.goal()) + '</p>'
    + (T2.goals().length ? '<p class="gflags">' + T2.goals().map(function (o) { return '<span class="' + (o.ok ? 'ok' : '') + '">' + T2.esc(rn(o.rid)) + '</span>'; }).join(' ') + '</p>' : '')
    + (gi && gi.parts && gi.parts.length ? '<p class="gp">' + T2.esc(gi.parts.join(' · ')) + '</p>' : '')
    + (chd && chd.stars ? '<ul>' + chd.stars.map(function (s) { return '<li>' + T2.esc(s.text) + '</li>'; }).join('') + '</ul>' : '')
    + '<p class="gt">Turn ' + G.turn + (G.scn && G.scn.lim ? ' of ' + G.scn.lim : '') + '</p></div>';
  T2.zoom(h, null);
};
T2.dieZoom = function (i, side) {
  var f = G.dice[side][i]; T2.zoom('<div class="scard dz">' + T2.dieHtml(f, 'big', '', 54) + '<h3>' + T2.esc(DICE.word(f)) + ' die</h3><p>' + T2.esc(DICE.use(side, f)) + '</p></div>', null);
};
// ---------------------------------------------------------------- input
T2.wireDom = function () {
  var tray = document.getElementById('t2tray'), rim = document.getElementById('t2rim'), bt = document.getElementById('t2bt');
  var lp = function (el, fn) { var t = null; el.addEventListener('pointerdown', function () { t = setTimeout(function () { t = 'done'; fn(); }, 520); }); el.addEventListener('pointerup', function (e) { if (t === 'done') { e.preventDefault(); e.stopPropagation(); el._lp = Date.now(); } else clearTimeout(t); t = null; }); el.addEventListener('pointerleave', function () { if (t !== 'done') clearTimeout(t); t = null; }); };
  var tap = function (el, fn) { var go = function (e) { if (el._lp && Date.now() - el._lp < 400) return; if (el._t && Date.now() - el._t < 450) return; el._t = Date.now(); e.stopPropagation(); fn(e); };
    el.onclick = go; if (el.closest('#t2bt')) { el.addEventListener('pointerdown', function (e) { el._pd = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var d = el._pd; if (d && Math.abs(e.clientX - d[0]) + Math.abs(e.clientY - d[1]) < 12) go(e); }); } el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(ev); } }; };
  tray.querySelectorAll('.t2d[data-i]').forEach(function (d) { var i = +d.getAttribute('data-i'); tap(d, function () { T2.pickDie(i); }); lp(d, function () { T2.dieZoom(i, T2.me()); }); });
  tray.querySelectorAll('[data-lf]').forEach(function (d) { tap(d, function () { var m = validMoves(G).filter(function (x) { return x.t === 'lamp' && x.i === T2.lampI && x.f === d.getAttribute('data-lf'); })[0]; if (m) T2.play(m); }); });
  tray.querySelectorAll('[data-lamp]').forEach(function (d) { tap(d, function () { if (!SIMPLE.lampsOn(T2.myTurn())) { T2.shake(d); return; } T2.lamp = !T2.lamp; T2.lampI = -1; T2.sel = -1; T2.sfx('lift'); render(); }); });
  tray.querySelectorAll('.t2card[data-c]').forEach(function (d) { tap(d, function () { T2.sfx('card'); T2.cardZoom(d.getAttribute('data-c')); }); });
  tray.querySelectorAll('.t2deck').forEach(function (d) { tap(d, function () { var t = T2.tg && T2.tg.deck[d.getAttribute('data-d')]; if (t) T2.play(t.m); else T2.shake(d); }); });
  tray.querySelectorAll('[data-bt]').forEach(function (d) { tap(d, function () { var o = T2.tg && T2.tg.btok[+d.getAttribute('data-bt')]; if (o) T2.play(o.m); }); });
  var dish = document.getElementById('t2dish'); if (dish) tap(dish, function () { var t = T2.tg && (T2.tg.dish || T2.tg.die); if (t) T2.play(t.m); else T2.shake(dish); });
  var cup = document.getElementById('t2cup'); if (cup) tap(cup, function () { if (T2.tg && T2.tg.cup) { T2.sfx('rattle'); T2.rolling = true; SIMPLE.act('roll'); } else T2.shake(cup); });
  var sc = document.getElementById('t2scen'); if (sc) tap(sc, T2.scenZoom);
  var fa = document.getElementById('t2fate'); if (fa) tap(fa, function () { T2.fateTap = true; T2.fate = false; T2.sfx('card'); if (!ARC.evCard()) { T2.fate = true; render(); } });
  var w = document.getElementById('t2watch'); if (w) tap(w, function (e) { var s = e.target.closest && e.target.closest('[data-wn]'); var tg = T2.tg; if (s && tg.watch[s.getAttribute('data-wn')]) { T2.play(tg.watch[s.getAttribute('data-wn')].m); return; } if (tg && tg.wbox) { SIMPLE.act('cont'); return; } T2.shake(w); });
  var ta = document.getElementById('t2corr'); if (ta) tap(ta, function () { if (T2.tg && T2.tg.taint) T2.play(T2.tg.taint.m); else T2.shake(ta); });
  var seat = document.getElementById('t2seat'); if (seat) tap(seat, function () { if (T2.tg && T2.tg.seat) T2.play(T2.tg.seat.m); else T2.shake(seat); });
  var pawn = rim.querySelector('.pawn'); if (pawn) tap(pawn, function () { if (T2.tg && T2.tg.road) T2.play(T2.tg.road.m); else if (T2.tg && T2.tg.relic) T2.play(T2.tg.relic.m); else T2.shake(pawn); });
  rim.querySelectorAll('.t2nat').forEach(function (d) { tap(d, function () { var t = T2.tg && T2.tg.nat[d.getAttribute('data-n')]; if (t) T2.play(t.m); else T2.shake(d); }); });
  rim.querySelectorAll('.t2card[data-c]').forEach(function (d) { tap(d, function () { T2.sfx('card'); T2.cardZoom(d.getAttribute('data-c')); }); });
  rim.querySelectorAll('.t2rd .t2d').forEach(function (d, i) { lp(d, function () { T2.dieZoom(i, T2.me() === 'D' ? 'G' : 'D'); }); });
  var bd = document.getElementById('t2bdice'); if (bd) tap(bd, function () { var tg = T2.tg; if (tg && tg.bdice) { if (tg.bdice.cont) SIMPLE.act('cont'); else T2.play(tg.bdice.m); } else T2.shake(bd); });
  bt.querySelectorAll('[data-bt]').forEach(function (d) { tap(d, function () { var o = T2.tg && T2.tg.btok[+d.getAttribute('data-bt')]; if (o) T2.play(o.m); }); });
};
T2.wire = function () {
  // map taps: a glowing target acts; the relic figure; anything else opens its inspect card (as before)
  var mt = MV.onTap || onMapTap;
  MV.onTap = function (kind, rid, extra, ev, under) {
    if (!T2.active()) return mt(kind, rid, extra, ev, under);
    if ((kind === 'co' || kind === 'c' && G.C[rid] && G.C[rid] === G.F.loc && G.F.road < 0) && T2.tg && T2.tg.relic) { T2.play(T2.tg.relic.m); return; }
    if (kind === 'co' && T2.tg && T2.tg.r[rid]) { T2.tapRegion(rid); return; }
    var r = kind === 'k' ? null : rid;
    if (r && T2.tapRegion(r)) return;
    if (under && under !== r && T2.tapRegion(under)) return;
    if (T2.myTurn() && (T2.sel >= 0 || T2.from || G.pend || T2.lamp || Object.keys((T2.tg || { r: {} }).r).length)) { T2.sfx('knock'); return; }   // mid-move: an off-target tap does nothing (long-press reads a place)
    if (document.querySelector('#t2bt.on')) return;
    return mt(kind, rid, extra, ev, under);
  };
  window.addEventListener('resize', function () { if (T2.active() && T2.view === 'all') { clearTimeout(T2.rfit); T2.rfit = setTimeout(T2.fitAll, 90); } if (T2.active()) setTimeout(function () { var el = document.getElementById('t2bt'), B = G && G.pend && G.pend.h === 'battle' ? G.pend.d : null, R = SIMPLE.roundNow ? SIMPLE.roundNow() : null, to = B ? B.to : R ? R.to : null; if (el && to) T2.place(el, to); }, 60); });
};
// ---------------------------------------------------------------- wiring into the old layers: they keep the rules flow, lose their overlays
(function () {
  if (!window.SIMPLE) return;
  var _paint = SIMPLE.paint, _focus = SIMPLE.focus, _dec = SIMPLE.decide, _render = render, _step = step, _play = playEvents, _toast = toast, _banner = banner, _pop = pop, _float = floatAt, _qb = SIMPLE.qbStart;
  render = function () {
    _render.apply(this, arguments);
    var on = T2.active(); document.body.classList.toggle('t2', on);
    if (on) { if (!T2.fitted) { T2.fitted = true; T2.fitAll(); setTimeout(function () { try { window.dispatchEvent(new Event('resize')); T2.fitAll(); } catch (e) { } }, 30); setTimeout(function () { try { if (T2.view === 'all') T2.fitAll(); } catch (e) { } }, 450); } T2.paint(); }
    else { T2.fitted = false; }
  };
  SIMPLE.paint = function () {
    if (!T2.active()) return _paint();
    if (!SIMPLE.build()) return;
    var sc = document.getElementById('sscene'); if (sc) { sc.classList.remove('on'); sc.innerHTML = ''; }
    SIMPLE.focus();
  };
  SIMPLE.focus = function () {   // no camera jumps: the board stays where the player left it; only the region names of the glows show
    if (!T2.active()) return _focus();
    MV.render(G, { regions: [], tokens: [] }, UI.side);
    SIMPLE.fx = {}; var tg = T2.targets(); Object.keys(tg.r).forEach(function (r) { SIMPLE.fx[r] = 1; });
    document.querySelectorAll('#dyn .tok').forEach(function (g) { var t = (g.getAttribute('data-tap') || '').split(':'), r = g.getAttribute('data-rid') || t[1]; g.classList.toggle('fx', !!SIMPLE.fx[r] || r === T2.from); });
    if (MV.target) MV.setTarget(null, []);
    SIMPLE.labels();
  };
  SIMPLE.decide = function () {
    if (!T2.active()) return _dec();
    var ms = validMoves(G); if (!ms.length) return { auto: null };
    var p = G.pend, it = T2.intent;
    if (p && it) {
      var m = ms.filter(function (x) { return (x.t === 'atk' || x.t === 'eatk') && x.to === it.to && (!x.from || !it.from || x.from === it.from); })[0]
        || ms.filter(function (x) { return (x.t === 'mv' || x.t === 'nz') && x.from === it.from && x.to === it.to; })[0];
      T2.intent = null; if (m) return { auto: m };
    }
    if (p && p.h === 'discard' && !T2.has('cards')) return { auto: AI.move(G, 'hard') };   // no cards on this smaller table: the engine's hand limit sorts itself
    if (p && p.h === 'battle' && !T2.has('cards') && (p.d.stage === 'acard' || p.d.stage === 'dcard')) return { auto: { t: 'bcard', c: null } };
    if (p && p.h === 'battle') { if (ms.length === 1) return { auto: ms[0] }; return { opts: ms.map(function (m) { return { m: m }; }) }; }
    if (G.phase === 'act' && !p) {   // chapters 1-5: dice with no use on this smaller table go back in the box by themselves
      var real = ms.some(function (m) { return (m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m)) || m.t === 'lamp' && T2.has('lamps'); });
      if (!real) { var sk = ms.filter(function (m) { return m.a === 'skip' && !T2.faceInPlay(G.dice[sideToAct(G)][m.i]); })[0]; if (sk) return { auto: sk }; }
      return { opts: ms.map(function (m) { return { m: m }; }) };
    }
    if (ms.length === 1) return { auto: ms[0] };
    return { opts: ms.map(function (m) { return { m: m }; }) };
  };
  SIMPLE.qbStart = function (B) { if (T2.active()) return; return _qb(B); };
  step = function () {
    if (T2.active() && G && !UI.fast) { var sp = T2.speed(); AIDELAY = Math.max(20, sp - 300); }
    return _step.apply(this, arguments);
  };
  playEvents = function (evs, byAI) {
    if (T2.active()) evs.forEach(function (e) {
      if (e.k === 'card' && e.s && !human(e.s)) { T2.rc.push(e.c); T2.sfx('card'); }
      if (e.k === 'roll') { T2.rolling = true; T2.rc = []; T2.sfx('rattle'); }
      if (e.k === 'move' || e.k === 'march') T2.sfx('clack');
      if (e.k === 'war') T2.sfx('horn');
    });
    return _play.apply(this, arguments);
  };
  if (window.cardFly) { var _cf = cardFly; cardFly = function () { if (T2.active()) return; return _cf.apply(this, arguments); }; }
  toast = function () { if (T2.active()) return; return _toast.apply(this, arguments); };
  banner = function () { if (T2.active()) return; return _banner.apply(this, arguments); };
  pop = function () { if (T2.active()) return; return _pop.apply(this, arguments); };
  floatAt = function () { if (T2.active()) return; return _float.apply(this, arguments); };
  if (window.PACE) { var _pon = PACE.on; PACE.on = function () { return !T2.active() && _pon(); }; var _pb = PACE.banner; PACE.banner = function () { if (T2.active()) return; return _pb.apply(this, arguments); }; }
  if (window.ROLL) { var _ron = ROLL.on; ROLL.on = function () { return !T2.active() && _ron.apply(this, arguments); }; }
  if (window.DICE) { var _dr = DICE.roll; DICE.roll = function () { if (T2.active()) return 0; return _dr.apply(this, arguments); }; }
  if (window.ARC && ARC.evCard) { var _ev = ARC.evCard; ARC.evCard = function () { if (!T2.active() || T2.fateTap) { T2.fateTap = false; return _ev.apply(this, arguments); } if (!T2.fate) { T2.fate = true; T2.sfx('card'); setTimeout(render, 0); } return false; }; }
  var _mf = MV.focus; MV.focus = function () { if (T2.active() && !T2.camOK) return; return _mf.apply(this, arguments); };   // no camera jumps on the table: only the player moves it
  var _ms = MV.setTarget; MV.setTarget = function (rid, rids, pan) { if (T2.active() && !T2.camOK) return _ms.call(this, null, []); return _ms.apply(this, arguments); };
  var _start = startGame; startGame = function (o) { T2.sel = -1; T2.from = null; T2.lamp = false; T2.snap = null; T2.rc = []; T2.fate = false; T2.bkey = ''; T2.fitted = false; T2.view = 'all'; return _start.apply(this, arguments); };
})();
