/* Basileia tabletop 2 (games-src/TABLETOP-SPEC.md, gloamwar/TABLETOP2-CHECK.md). THE TABLE IS THE INTERFACE.
   Loaded last. Presentation and flow only: every move is a legal move from validMoves(G); the engine, AI and campaign stay as they are.
   Screen = the painted board (full screen, whole map, pinch/drag) + the board's printed border tracks (#t2rim: Furnace Road,
   Corruption, Watch box, points, turn track, seat token, rival dice, nations) + the table edge (#t2tray: dice tray, lamps, dish, cup,
   decks, your card fan, the rival's card backs, the scenario card) + 4 icons (#t2top: Menu, Rules, Table view, Undo).
   Flow: tap a die (it lifts) -> its legal uses glow (regions, the relic, a deck, a card, a nation marker, the dish) -> tap one.
   Armies: tap your glowing army, then its glowing destination (gold = march, red = attack). Battles: a battle tray beside the region,
   dice tumble and stay until you tap them. The rival's turn plays as moves on the table, one at a time, no text.
   No turn rail, dock, banners, toasts, coach, odds chips or Continue buttons while T2 is on (?t2=0 turns it off). */
var T2 = { on: true, sel: -1, from: null, lamp: false, intent: null, bt: null, rc: [], ghostT: 0, snap: null, comp: {}, view: 'all', lastRoll: '', say: '' };
T2.on = !/[?&]t2=0/.test(location.search);   // one game: the table is the only screen (?t2=0 = developer view of the old screen)
try { ['pe1', 'pe_ed', '-t2'].forEach(function (k) { localStorage.removeItem('gw' + k); }); } catch (e) { }   // saves of the archived side game are dropped cleanly
T2.active = function () { return !!(T2.on && window.SIMPLE && SIMPLE.active() && G && !document.body.classList.contains('scr-on')); };
T2.me = function () { return UI.side; };
T2.myTurn = function () { return !!G && !G.win && human(sideToAct(G)) && !UI.hold; };
T2.fx = function () { return !UI.fast && !document.documentElement.classList.contains('nofx'); };
T2.speed = function () { var m = window.PACE ? PACE.mode() : 'normal'; return { tap: 500, calm: 500, fast: 320 }[m] || 500; };
T2.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
// ---------------------------------------------------------------- components on the table (chapters add one each)
T2.chap = function () { return SIMPLE.chap(); };
T2.has = function (k) {   // which components are on the table this chapter
  var c = SIMPLE.cats();
  if (k === 'cards') return !!c.card; if (k === 'nations') return false; if (k === 'lamps') return !!c.lamp && G.lamps && G.lamps[T2.me()] > 0;
  if (k === 'heroes') return !!c.heroes; return true;
};
T2.small = function () { return T2.chap() <= 5; };   // chapters 1-5: a smaller table (out-of-play regions folded away)
T2.closeCam = function () { return T2.small() && !matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)').matches; };   // critic 7: the PC shows the whole map in every chapter (the walk area is always in it); only phones zoom to the chapter corner
T2.inPlayMove = function (m) {   // chapters 1-5 use only the Envoy and Legion uses (and Levy when the goal is war)
  if (!T2.small() || !m || m.t !== 'die') return true; var c = sCat(m), ok = SIMPLE.cats();
  if (G.scn && G.scn.calm && G.scn.side === T2.me() && (c === 'attack' || c === 'march' || c === 'rally')) return false;
  return !!ok[c] || c === 'skip';
};
T2.faceInPlay = function (f) { if (!T2.small()) return true; var ok = SIMPLE.cats(); return f === 'C' || f === 'A' || f === 'X' || f === 'W' || (ok.rally && f === 'M') || (ok.card && f === 'E'); };
// ---------------------------------------------------------------- building the DOM once
T2.el = function (id, tag, parent, cls) { var e = document.getElementById(id); if (!e) { e = document.createElement(tag || 'div'); e.id = id; if (cls) e.className = cls; parent.appendChild(e); } return e; };
T2.build = function () {
  var app = document.getElementById('app'), board = document.getElementById('board'); if (!app || !board) return false;
  if (!document.getElementById('t2top')) {
    var top = T2.el('t2top', 'div', app); top.setAttribute('data-tbl-chrome', '1');
    var ic = function (id, label, svg) { return '<button type="button" class="t2i" id="' + id + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + svg + '</svg></button>'; };
    top.innerHTML = ic('t2menu', 'Menu', '<path d="M4 6h16M4 12h16M4 18h16"/>') + ic('t2rules', 'Rules', '<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M8 8h6M8 12h6"/>')
      + '<span id="t2turnw"></span>' + ic('t2view', 'The war: how you win, what threatens you', '<path d="M6 21V4h13l-3.5 4L19 12H6"/>') + ic('t2undo', 'Undo', '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>');
    document.getElementById('t2menu').onclick = function () { var b = document.getElementById('menuB'); if (b) b.click(); };
    document.getElementById('t2rules').onclick = function () { if (window.BOOK) BOOK.open(T2.PAGE[T2.STEPS[T2.phase().i][0]] || 'turn'); else T2.guideZoom(); };
    document.getElementById('t2view').onclick = function () { T2.sfx('card'); T2.statusZoom(); };
    var ub = document.getElementById('t2undo'), ut = null; ub.onclick = function () { if (ub._lp && Date.now() - ub._lp < 500) return; T2.undo(); };
    ub.addEventListener('pointerdown', function () { ut = setTimeout(function () { ut = null; ub._lp = Date.now(); T2.replay(); }, 520); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { ub.addEventListener(k, function () { clearTimeout(ut); }); });
    ub.setAttribute('aria-label', 'Undo (long-press: replay the last move)');
  }
  if (!document.getElementById('t2rim')) { var rim = document.createElement('div'); rim.id = 't2rim'; rim.setAttribute('data-tbl', 'rim'); rim.setAttribute('data-art', 'track'); board.appendChild(rim); ['pointerdown', 'mousedown', 'touchstart'].forEach(function (k) { rim.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
  var mE = T2.el('t2mat', 'div', app); mE.setAttribute('data-tbl', 'mat'); mE.setAttribute('data-art', 'table');   /* the wooden table edge itself: printed surface, never an indicator */
  var tE = T2.el('t2tray', 'div', app); tE.setAttribute('data-tbl', 'tray'); tE.setAttribute('data-art', 'table');
  var tp2 = document.getElementById('t2top'); if (tp2) tp2.setAttribute('data-art', 'table');
  var btE = T2.el('t2bt', 'div', board); btE.setAttribute('data-tbl', 'battle'); if (!btE._w) { btE._w = 1; ['pointerdown', 'mousedown', 'touchstart'].forEach(function (k) { btE.addEventListener(k, function (e) { e.stopPropagation(); }, { passive: true }); }); }
  T2.el('t2ghost', 'div', document.body).setAttribute('aria-hidden', 'true');
  if (!T2.wired) { T2.wired = true; T2.wire(); }
  document.querySelectorAll('#map svg text[font-style="italic"]:not(.t2hide)').forEach(function (t) { t.classList.add('t2hide'); });   // sea and lake names: too small to read on the whole-board view
  return true;
};
// ---------------------------------------------------------------- targets: what the lifted die (or the pending question) can touch
// T2.tg: { r: {rid: [{m, kind:'go'|'atk'|'from'}]}, relic, deck:{C,S}, card:{cid}, nat:{n}, dish, die (finish), seat, taint, watch:{n}, cup, btok:[...], bdice, wbox }
T2.KINDS = ['army', 'raise', 'nation', 'hero', 'call'];
T2.kindOf = function (m) { return { cmove: 'relic', chide: 'relic', csep: 'hero', charmove: 'hero', nzmove: 'hero', amove: 'army', lmove: 'army', attack: 'army', lattack: 'army', sortie: 'army', dip: 'nation', recruit: 'raise', minion: 'call', hero: 'call', draw: 'draw', card: 'card' }[m.a] || 'skip'; };
T2.auto = function () { return !!(window.PH && PH.on && !SIMPLE.cur && !SIMPLE.pending && (G.pend || G.phase === 'act')); };   // my order runs through a step that has only one answer: nothing to tap
T2.capOf = function (n) { return TB.cap ? TB.cap(n) : null; };
T2.addR = function (tg, rid, m, kind) { if (!rid || !REG[rid]) return; (tg.r[rid] = tg.r[rid] || []).push({ m: m, kind: kind || 'go' }); };
T2.targets = function () {
  var tg = { r: {}, deck: {}, card: {}, nat: {}, watch: {}, btok: [], n: 0 }, me = T2.me();
  if (!G || G.win) return tg;
  var P = SIMPLE.pending;
  if (P === 'roll') { tg.cup = { roll: 1 }; return tg; }
  if (P === 'round') { tg.bdice = { cont: 1 }; return tg; }
  if (P === 'hunt') { tg.wbox = { cont: 1 }; return tg; }
  if (!T2.myTurn() || T2.auto()) return tg;
  if (T2.split && T2.split.length) { tg.home = T2.split[0].from; T2.addR(tg, T2.split[0].to, T2.split[0], 'go'); return tg; }   // only how many is still open
  var ms = validMoves(G); if (!ms.length) return tg;
  var p = G.pend;
  if (p && p.h === 'battle') return T2.battleTg(tg, ms);
  if (p) return T2.pendTg(tg, ms, p);
  if (G.phase === 'company') {
    ms.forEach(function (m) { if (m.t === 'cdone') tg.relic = { m: m }; else if (m.t === 'declare') T2.addR(tg, m.to, m); else if (m.t === 'road') tg.road = { m: m }; });
    return tg;
  }
  if (G.phase === 'hunt') { ms.forEach(function (m) { if (m.t === 'hunt') tg.watch[m.n] = { m: m }; }); tg.cup = { hunt: 1 }; tg.wb2 = 1; return tg; }
  if (G.phase !== 'act') return tg;
  if (T2.lamp) return tg;   // the lamp is lifted: its faces are the targets (drawn by the tray)
  if (T2.sel < 0) { var pm = ms.filter(function (m) { return m.t === 'pass'; })[0]; if (pm) tg.seat = { m: pm };
    else if (!ms.some(function (m) { return m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m) && T2.faceInPlay(G.dice[me][m.i]); })) { var sk = ms.filter(function (m) { return m.t === 'die' && m.a === 'skip'; })[0]; if (sk) tg.die = { m: sk }; }   // only dice this chapter hides are left: Done spends one (an empty tray was a dead end)
    return tg; }
  var f = G.dice[me][T2.sel], idx = [];
  G.dice[me].forEach(function (x, i) { if (x === f && !G.used[me][i]) idx.push(i); });
  var dm = ms.filter(function (m) { return m.t === 'die' && idx.indexOf(m.i) >= 0 && T2.inPlayMove(m); });
  if (f === 'W') {   // the Any die: first which face it is, then what that face does
    tg.faces = ['C', 'A', 'M', 'E'].filter(function (x) { return dm.some(function (m) { return m.as === x && m.a !== 'skip'; }); });
    if (dm.some(function (m) { return m.a === 'hero'; })) tg.faces.push('W');
    if (!T2.as) { dm.forEach(function (m) { if (m.a === 'skip') tg.dish = { m: m }; }); return tg; }
    dm = dm.filter(function (m) { return m.a === 'skip' || (T2.as === 'W' ? m.a === 'hero' : m.as === T2.as); });
  }
  tg.kinds = T2.KINDS.filter(function (k) { return dm.some(function (m) { return T2.kindOf(m) === k; }); });   // one kind of thing is lit at a time, so a tap can only mean one thing
  tg.kind = tg.kinds.indexOf(T2.kind) >= 0 ? T2.kind : tg.kinds[0]; dm = dm.filter(function (m) { var k = T2.kindOf(m); return T2.KINDS.indexOf(k) < 0 || k === tg.kind; });
  var seenI = {}; dm = dm.filter(function (m) { var k = sJ(Object.assign({}, m, { i: 0 })); if (seenI[k]) return false; seenI[k] = 1; return true; });   // same face, same use: one target
  if (T2.from) return T2.armyTg(tg, dm, T2.from);
  dm.forEach(function (m) {
    var a = m.a;
    if (a === 'cmove' || a === 'chide') tg.relic = { m: m };
    else if (a === 'csep') { tg.sep = { m: m }; T2.addR(tg, G.F.loc, m, 'hero'); }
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
  var froms = {}, uniq = function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); };
  tg.recK = uniq(ms.map(function (m) { return m.t === 'rec' ? m.k : 0; })); if (tg.recK.indexOf(T2.recK) < 0) T2.recK = tg.recK.indexOf('r') >= 0 ? 'r' : tg.recK[0];   // which troops: two foot, one armoured or strategoi
  tg.who = uniq(ms.map(function (m) { return m.t === 'sep' && m.cs.length === 1 ? m.cs[0] : 0; })); if (tg.who.length && tg.who.indexOf(T2.who) < 0) T2.who = tg.who.filter(function (c) { return c !== G.F.guide; })[0] || tg.who[0];   // which hero leaves the relic
  var mv = uniq(ms.map(function (m) { return m.t === 'cm' ? m.c : 0; })); if (T2.cm && mv.indexOf(T2.cm) < 0) T2.cm = null; if (mv.length === 1) T2.cm = mv[0]; tg.cm = mv;
  if (mv.length && !T2.cm) mv.forEach(function (c) { T2.addR(tg, G.C[c], { t: 'pickcm', c: c }, 'from'); });
  ms.forEach(function (m) {
    var t = m.t; if (t === 'rec' && m.k !== T2.recK || t === 'sep' && (m.cs.length > 1 || m.cs[0] !== T2.who) || t === 'cm' && m.c !== T2.cm) return;
    if (t === 'mv' || t === 'nz') { if (T2.from) { if (m.from === T2.from && !(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); } else if (!froms[m.from]) { froms[m.from] = 1; T2.addR(tg, m.from, m, 'from'); } }
    else if (t === 'atk' || t === 'eatk') { if (!T2.from || m.from === T2.from || !m.from) { if (t === 'eatk' && !T2.from) { if (!froms[m.from]) { froms[m.from] = 1; T2.addR(tg, m.from, m, 'from'); } } else T2.addR(tg, m.to, m, 'atk'); } }
    else if (t === 'rec' || t === 'erec') { if (!(tg.r[m.rid] || []).length) T2.addR(tg, m.rid, m, 'rec'); }
    else if (t === 'sep' || t === 'place' || t === 'declare') { if (!(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); }
    else if (t === 'cm') { if (!(tg.r[m.to] || []).length) T2.addR(tg, m.to, m, 'go'); }
    else if (t === 'ehit' || t === 'esortie') T2.addR(tg, m.r, m, 'atk');
    else if (t === 'ekill') T2.addR(tg, G.C[m.c], m, 'atk');
    else if (t === 'ewake' || t === 'epol') { tg.nat[m.n] = { m: m }; T2.addR(tg, T2.capOf(m.n), m, 'nat'); }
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
T2.CAS = { r: ['Lose 1 skutatos', 'army', 'One foot soldier fewer'], e: ['Unhorse 1 cataphract', 'shield', 'He fights on as a skutatos'], E: ['Lose 1 cataphract', 'broken', 'He takes both hits'] };
T2.battleTg = function (tg, ms) {
  ms.forEach(function (m) {
    if (m.t === 'bcard') { if (m.c && T2.has('cards')) tg.card[m.c] = { m: m, battle: 1 }; else tg.bdice = { m: m }; }
    else if (m.t === 'retreat') T2.addR(tg, m.to, m, T2.isGoal(G.pend.d.to) ? 'atk' : 'go');
    else if (m.t === 'cas') tg.btok.push({ m: m, w: T2.CAS[m.k][0], ico: T2.CAS[m.k][1], s: T2.CAS[m.k][2] });   // the owner picks each casualty (the losses token beside the battle)
    else if (T2.BTOK[m.t]) tg.btok.push({ m: m, w: T2.BTOK[m.t][0], ico: T2.BTOK[m.t][1] });
  });
  return tg;
};
// the ONE thing that pulses: the computer's own best move for you, mapped onto the table
T2.best = function () {
  if (!T2.myTurn() || SIMPLE.pending) return null; var m = null;
  if (G.turn > 2 && !(UI.mode === 'tut' || UI.mode === 'lesson')) return null;   // challenge pass: the pulse is the 2-turn demo only; after that every legal target glows the same and nothing marks the best
  try { var c = SIMPLE.cur; if (G.phase === 'act' && !G.pend && c && c.opts) { var a = SIMPLE.actOpts(validMoves(G)); m = a && a[0] && a[0].m; SIMPLE.dieF = null; } else m = AI.move(G, 'hard'); } catch (e) { m = null; }
  try { var hg = G.scn && G.scn.goal && G.scn.goal.k === 'hold' ? G.scn.goal.rids || [] : []; if (m && m.t === 'mv' && hg.indexOf(m.from) >= 0) { var alt = validMoves(G).filter(function (x) { return !(x.t === 'mv' && hg.indexOf(x.from) >= 0); }); m = alt.filter(function (x) { return x.t === 'mvdone'; })[0] || alt[0] || m; } } catch (e) { }   // casual pass: the demo glow never marches the garrison out of a town the chapter says to hold (c02 was lost on turn 1 by following it)
  return m;
};
// ---------------------------------------------------------------- acting
T2.play = function (m, intent) {
  if (!m) return; T2.intent = intent || null;
  if (!G.pend && (G.phase === 'act' || G.phase === 'company')) T2.snap = { g: JSON.stringify(G), t: G.turn, rs: G.rs, rv: T2.rvKey(), dk: T2.deckKey() };
  T2.sel = -1; T2.from = null; T2.split = null; T2.lamp = false; T2.as = null; T2.kind = null; T2.recK = null; T2.who = null; T2.cm = null; T2.zoomClose();
  T2.sfx(m.t === 'die' && (m.a === 'draw' || m.a === 'card') || m.t === 'bcard' ? 'card' : 'clack');
  SIMPLE.choose({ m: m });
};
T2.tapRegion = function (rid) {
  var tg = T2.tg || { r: {} }, acts = tg.r[rid];
  if (!acts || !acts.length) {
    if (tg.relic && G.F && G.F.road < 0 && rid === G.F.loc) { T2.play(tg.relic.m); return true; }   // a tap beside the lit relic, on its own region, is a tap on the relic
    if (T2.from && rid === T2.from) { T2.shake('#t2tray .t2d.up'); return true; }   // the lifted army stays lifted; tap the die to put everything back
    if (T2.sel >= 0 || T2.from) { T2.sfx('knock'); return true; }   // the die stays lifted; tap the die again to put it down
    return false;   // not a target: the board's inspect card opens (long-press is the same)
  }
  var a = acts.filter(function (x) { return x.kind === 'atk'; })[0] || acts[0], m = a.m;
  if (a.kind === 'from') {
    if (m.t === 'pickcm') { T2.cm = m.c; T2.sfx('lift'); render(); return true; }
    if (G.pend) { T2.from = rid; T2.sfx('lift'); render(); return true; }
    if (m.a === 'amove' || m.a === 'lmove' || m.a === 'attack' || m.a === 'lattack') { T2.from = rid; T2.sfx('lift'); render(); return true; }
  }
  if (G.pend) {
    if (m.t === 'mv') { var sp = validMoves(G).filter(function (x) { return x.t === 'mv' && x.from === m.from && x.to === m.to; }); if (sp.length > 1) { T2.split = sp; T2.sfx('lift'); render(); return true; } T2.play(sp[0] || m); return true; }   // more than one way to split the army: tokens with the number that marches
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
  var me = T2.me(); if (!(T2.myTurn() && G.phase === 'act' && !G.pend && !SIMPLE.pending) || G.used[me][i]) { T2.dieZoom(i, me); return; }
  var f0 = G.dice[me][i], why0 = !T2.faceInPlay(f0) ? DICE.word(f0) + ' die: not used in this chapter yet' : !validMoves(G).some(function (m) { return m.t === 'die' && m.i === i && m.a !== 'skip' && T2.inPlayMove(m); }) ? DICE.word(f0) + ' die: nothing it can do now' : '';
  if (why0) { T2.sfx('knock'); T2.dieZoom(i, me); return; }
  T2.lamp = false;
  T2.res = null; T2.from = null; T2.split = null; T2.as = null; T2.kind = null; T2.sel = T2.sel === i ? -1 : i; T2.sfx(T2.sel >= 0 ? 'lift' : 'knock'); render();
};
T2.rvKey = function () { var r = other(T2.me()); return JSON.stringify([G.used[r], G.hand[r].length, G.hb.g]); };
T2.deckKey = function () { var n = 0; for (var k in G.deck) n += G.deck[k].length; return n; };
T2.lampDie = function () {   // the die the lamp turns: the one I lifted, else the one that is worth least to me now
  if (T2.sel >= 0) return T2.sel; var me = T2.me(), best = {}, i0 = -1; try { WAR.rank(G, me, validMoves(G)).forEach(function (x) { if (best[x.m.i] == null || x.v > best[x.m.i]) best[x.m.i] = x.v; }); } catch (e) { }
  G.dice[me].forEach(function (f, i) { if (!G.used[me][i] && (i0 < 0 || (best[i] || 0) < (best[i0] || 0))) i0 = i; }); return i0;
};
T2.canUndo = function () {   // my last move, as long as no die was rolled, no card was drawn and the rival has not answered
  var s = T2.snap; return !!(s && G && !G.win && s.t === G.turn && s.rs === G.rs && s.dk === T2.deckKey() && s.rv === T2.rvKey() && s.g !== JSON.stringify(G) && (!SIMPLE.pending || SIMPLE.pending === 'roll'));
};
T2.undo = function () {
  if (!T2.canUndo()) { T2.sfx('card'); T2.zoom('<div class="scard"><h3>Nothing to take back</h3><p>Undo takes back your last move, until dice are rolled, a card is drawn or the rival has moved.</p></div>', null); return; }
  var g = JSON.parse(T2.snap.g); if (window.DIR) DIR.drop(); G = g;
  T2.snap = null; T2.sel = -1; T2.from = null; T2.split = null; T2.as = null; T2.kind = null; T2.recK = null; T2.who = null; T2.cm = null; SIMPLE.cur = null; SIMPLE.pending = null; if (G.phase === 'company') SIMPLE.rollT = G.turn - 1; T2.sfx('knock'); clearTimeout(UI.timer); UI.due = 0; UI.hold = false; T2.lastSig = null; step();
};
T2.toggleView = function () {
  T2.view = T2.view === 'all' ? 'whole' : 'all'; T2.sfx('knock'); T2.fitAll();
};
T2.corners = function () {   // the map's 4 corners on screen (the tilt makes the far edge narrower than the bounding box)
  var L = TB.layer('t2P'); if (!L) return null;
  if (!L.firstChild) L.innerHTML = [[0, 0], [MAPW - 1, 0], [0, MAPH - 1], [MAPW - 1, MAPH - 1]].map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="1" height="1" fill="none"/>'; }).join('');
  var q = [].map.call(L.children, function (r) { var o = r.getBoundingClientRect(); return { x: o.left, y: o.top }; });
  return { tl: q[0], tr: q[1], bl: q[2], br: q[3], l: Math.max(q[0].x, q[2].x), r: Math.min(q[1].x, q[3].x), t: Math.max(q[0].y, q[1].y), b: Math.min(q[2].y, q[3].y) };
};
T2.fitAll = function () {
  T2.topExtra = 0;   // the board fills its place on the table edge to edge (a little tilt); Table view shows the whole map. Pinch or drag to look around
  var b = document.getElementById('board'), svg = document.querySelector('#map svg'); if (!b || !b.clientWidth || !svg) return; try { if (window.TB && TB.setTilt && document.getElementById('tilt')) TB.setTilt(); } catch (e) { }
  var whole = !T2.closeCam(), twa = document.getElementById('twActs'), th = matchMedia('(min-width: 900px) and (min-aspect-ratio: 1/1)').matches ? 0 : Math.max(60, twa && !twa.hidden ? twa.offsetHeight : 0); /* phone: the action strip covers the board's bottom 60px */ MV.kf = 1; MV.fit(); var k1 = MV.minK;   /* INDICATOR-DIET: the whole board is always in view (no edge arrows needed); the small chapters zoom to their corner */ MV.k = MV.minK; MV.tx = (b.clientWidth - MAPW * MV.k) / 2; MV.ty = (b.clientHeight - MAPH * MV.k) / 2; MV.apply();
  for (var it = 0; it < 3; it++) {
    var bb = b.getBoundingClientRect(), q = svg.getBoundingClientRect(), c = T2.corners(); if (!q.width || !q.height || !c) break;
    var f = whole ? Math.min((bb.width - 24) / (c.r - c.l), (bb.height - (th ? 60 : 104) - th) / (c.b - c.t)) : Math.min(Math.max(bb.width / (c.r - c.l), bb.height / (c.b - c.t)) * 1.01, 1.5 * k1 / MV.k);   /* N1: small chapters never zoom past ~1.5x the whole map */
    MV.k = Math.max(MV.minK * (whole ? .5 : .9), Math.min(MV.maxK || 3, MV.k * f)); if (whole) { MV.kf = Math.min(1, MV.k / k1); MV.minK = MV.k; } MV.tx = (b.clientWidth - MAPW * MV.k) / 2; MV.ty = (b.clientHeight - MAPH * MV.k) / 2; MV.apply();
    q = svg.getBoundingClientRect(); MV.tx += (bb.left + bb.width / 2) - (q.left + q.width / 2); MV.ty += (bb.top + (bb.height - th) / 2) - (q.top + q.height / 2); MV.apply();
  }
  if (whole) { MV.kf = Math.min(1, MV.k / k1); MV.minK = MV.k; MV.ty += th ? 14 : 22; MV.apply(); }
  T2.wholeCam = whole ? { k: MV.k, tx: MV.tx, ty: MV.ty, w: b.clientWidth, h: b.clientHeight } : null;   // G3: the tilted clamp re-centres by the flat formula and pushed the map's foot under the screen edge   // the printed tracks run along the board's top edge
  if (!whole) {   // centre on where this chapter is played (its corner, the relic), then keep the map edge to edge
    if (T2.closeCam()) {   // the smaller table: zoom to the chapter's corner (up to twice), so its pieces are big
      var on = T2.core(), u = null; Object.keys(on).forEach(function (r) { var e = document.getElementById('rg-' + r); if (!e) return; var o = e.getBoundingClientRect(); u = u ? { l: Math.min(u.l, o.left), t: Math.min(u.t, o.top), r: Math.max(u.r, o.right), b: Math.max(u.b, o.bottom) } : { l: o.left, t: o.top, r: o.right, b: o.bottom }; });
      var co = document.getElementById('company'), cq = co && co.getBoundingClientRect(); if (u && cq && cq.width) { u.l = Math.min(u.l, cq.left); u.r = Math.max(u.r, cq.right); u.t = Math.min(u.t, cq.top); u.b = Math.max(u.b, cq.bottom); }   /* N1: the hero, its ? marker and every lit region stay in frame */
      if (u) { var bz = b.getBoundingClientRect(), fz = Math.max(1, Math.min(1.6, 1.5 * k1 / MV.k, Math.min(bz.width / (u.r - u.l), bz.height / (u.b - u.t)) * .96));   /* never more than ~1.5x the whole-map view */ if (fz > 1.02) { var cx = (u.l + u.r) / 2 - bz.left, cy = (u.t + u.b) / 2 - bz.top; MV.tx = cx - (cx - MV.tx) * fz; MV.ty = cy - (cy - MV.ty) * fz; MV.k *= fz; MV.apply(); MV.tx += bz.width / 2 - cx; MV.ty += bz.height / 2 - cy; MV.apply(); T2.keepIn(); MV.apply(); T2.headroom(); T2.allK = MV.k; try { MV.labels(); } catch (e) { } return; } }
    }
    var fr = T2.focusRid(), g = fr && document.getElementById('rg-' + fr);
    if (g) { var gq = g.getBoundingClientRect(), bb2 = b.getBoundingClientRect(); MV.tx += (bb2.left + bb2.width / 2) - (gq.left + gq.width / 2); MV.ty += (bb2.top + bb2.height / 2) - (gq.top + gq.height / 2); }
    T2.keepIn(); MV.apply(); T2.headroom();
  }
  T2.allK = MV.k; try { MV.labels(); } catch (e) { }
};
T2.headroom = function () {   // N1: the relic's ? marker (60px above the hero) is never cut by the board's top edge; a strip of table wood is better than a cropped marker
  var b = document.getElementById('board'), co = document.getElementById('company'), q = co && co.getBoundingClientRect(); if (!b || !q || !q.width) return;
  var rim = document.getElementById('t2rim'), rq = rim && rim.getBoundingClientRect(), top = Math.max(b.getBoundingClientRect().top, rq && rq.height ? rq.bottom : 0) + 6;   // below the printed tracks
  var need = top - q.top; if (need > 0) { T2.topExtra = (T2.topExtra || 0) + need; MV.ty += need; MV.apply(); }
};
T2.keepIn = function () {   // no wood inside the board: the map's projected corners stay outside the board's edges
  var b = document.getElementById('board'); if (!b) return;
  for (var it = 0; it < 2; it++) { MV.apply(); var bb = b.getBoundingClientRect(), c = T2.corners(); if (!c) return;
    if (c.r - c.l >= bb.width - 1) { if (c.l > bb.left) MV.tx -= c.l - bb.left; else if (c.r < bb.right) MV.tx += bb.right - c.r; }
    if (c.b - c.t >= bb.height - 1) { var ex = T2.topExtra || 0; if (c.t > bb.top + ex) MV.ty -= c.t - bb.top - ex; else if (c.b < bb.bottom) MV.ty += bb.bottom - c.b; } }
};
T2.core = function () {   // the heart of a small chapter: its camera place, goals, marks and the relic, one step out
  var on = {}, src = [];
  if (G.scn && G.scn.cam) src.push(G.scn.cam); if (G.scn && G.scn.goal && G.scn.goal.rids) src = src.concat(G.scn.goal.rids); if (G.scn && G.scn.goal && G.scn.goal.rid) src.push(G.scn.goal.rid);
  if (G.F && REG[G.F.loc] && G.F.road < 0) src.push(G.F.loc); (G.scn && G.scn.marks || []).forEach(function (m) { src.push(m.region); });
  src.filter(function (r) { return REG[r]; }).forEach(function (r) { on[r] = 1; adj(r).forEach(function (x) { on[x] = 1; }); });
  return Object.keys(on).length ? on : T2.inPlay();
};
T2.focusRid = function () {
  if (T2.small()) { var on = T2.inPlay(), ids = Object.keys(on).filter(function (r) { return REG[r]; }); if (ids.length && ids.length < REGIONS.length) { var x = 0, y = 0; ids.forEach(function (r) { x += REG[r].x; y += REG[r].y; }); x /= ids.length; y /= ids.length; var best = null, bd = 1e12; ids.forEach(function (r) { var d = (REG[r].x - x) * (REG[r].x - x) + (REG[r].y - y) * (REG[r].y - y); if (d < bd) { bd = d; best = r; } }); return best; } }
  return G && G.F && REG[G.F.loc] ? G.F.loc : (G && G.scn && REG[G.scn.cam] ? G.scn.cam : null);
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
// ---------------------------------------------------------------- the 3 printed tracks (#t2rim): Furnace Road, Corruption, the chapter goal
T2.rival = function () { return T2.me() === 'D' ? 'Night Court' : 'The Empire'; };
T2.goalNum = function () {   // the chapter goal as a have/need count with its icon (same counts as the win test, table.js TB.goalInfo)
  var g = G.scn && G.scn.goal, me = T2.me(), o = { ico: 'laurel', have: vpOf(G, me), need: (window.VPWIN && VPWIN[me]) || (me === 'D' ? 4 : 10), w: 'Points' };
  if (!g) return o;
  try {
    switch (g.k) {
      case 'take': case 'hold': o.ico = 'city'; o.w = g.k === 'take' ? 'Towns taken' : 'Towns held'; o.need = g.n || g.rids.length; o.have = g.rids.filter(function (r) { return controller(G, r) === me; }).length; break;
      case 'war': var ns = g.nats || [g.nat]; o.ico = 'bell'; o.w = 'At war'; o.need = ns.length; o.have = ns.filter(function (n) { return G.pol[n].s === 0; }).length; break;
      case 'walk': o.ico = 'boot'; o.w = 'Relic steps'; o.need = g.n; o.have = Math.min(g.n, window.CAMPX ? CAMPX.walked(G) : (G.scn.walk || 0) + (G.F.moved || 0)); break;
      case 'road': o.ico = 'fire'; o.w = 'Road steps'; o.need = g.n || ROAD_STEPS; o.have = Math.max(0, G.F.road); break;
      case 'taint': o.ico = 'skull'; o.w = g.own ? 'Your hunts' : 'Corruption'; o.need = g.n; o.have = CAMPX.tv(G, g); break;
      case 'safe': o.ico = 'shield'; o.w = 'Survive turns'; o.need = G.scn.lim || 0; o.have = Math.min(G.turn, o.need); break;
      case 'vp': o.ico = 'laurel'; o.w = 'Points'; o.need = g.n; o.have = vpOf(G, me); break;
      case 'kill': o.ico = 'skull'; o.w = g.own ? 'Your hunts struck' : 'Struck down'; o.need = g.n; o.have = CAMPX.kv(G, g); break;
      case 'catch': o.ico = 'skull'; o.w = 'Caught'; o.need = g.n; o.have = (G.scn && G.scn.cg) || 0; break;   // hunting chapters (challenge pass 2)
      case 'clear': o.ico = 'swords'; o.w = 'Army driven out'; o.need = 1; o.have = armyAt(G, g.rid, other(me)) ? 0 : 1; break;
    }
  } catch (e) { }
  return o;
};
T2.bar = function (n, v, cls, extra) { var h = ''; for (var i = 0; i < n; i++) h += '<i class="' + (i < v ? 'on' : '') + (extra ? extra(i) : '') + '"></i>'; return '<span class="bar ' + cls + '">' + h + '</span>'; };
T2.wboxHtml = function () {   // the Watch box beside the relic road: the dice the Night Court sent to find the relic (dark), the Empire's walking dice (ivory)
  var hn = T2.huntNow && T2.huntNow(), g = hn ? T2.huntN() : (G.hb && G.hb.g) || 0, d = hn ? 0 : (G.hb && G.hb.d) || 0, h = '';
  for (var i = 0; i < Math.min(g, 6); i++) h += '<i class="wd g"></i>'; for (var j = 0; j < Math.min(d, 4); j++) h += '<i class="wd d"></i>';
  return '<span class="t2wbox' + (hn ? ' tgt' + (T2.bestTarget === 'wb2' ? ' pulse' : '') : '') + (T2.wbT > Date.now() ? ' ring' : '') + '" id="t2wbox" role="button" tabindex="0" aria-label="Watch box">' + ico('eye', '#f6ead0', 22) + h + '</span>';
};
T2.rimHtml = function () {   // INDICATOR-DIET: the three tracks are printed on the board's border, flat, no numbers (tap = the Table view window; lit only when a move uses them)
  var t = SIMPLE.track(), F = G.F, gn = T2.goalNum(), tg = T2.tg || {}, bt = T2.bestTarget || '', max = window.TAINT_MAX || 12;
  var sq = function (n, v, mark) { var h = ''; for (var i = 0; i < n; i++) h += '<i class="' + (i < v ? 'on' : '') + (mark ? mark(i) : '') + '"></i>'; return h; };
  var pw = Math.min(Math.max(0, t.w), t.n - 1);
  return '<span class="t2tr road' + (tg.road ? ' tgt' + (bt === 'road' ? ' pulse' : '') : '') + '" id="t2road" role="button" tabindex="0" aria-label="Furnace Road track">' + ico('lantern', '#5a3a14', 14) + '<em><u>Relic</u> road</em><span class="sq">' + sq(t.n, t.w, function (i) { return (i === pw ? ' pawn' : '') + (i === t.gate ? ' gate' : ''); }) + '</span><b class="tn">' + Math.max(0, t.w) + '/' + t.n + '</b></span>'
    + '<span class="t2tr corr' + (tg.taint ? ' tgt' + (bt === 'taint' ? ' pulse' : '') : '') + '" id="t2corr" role="button" tabindex="0" aria-label="Corruption track">' + ico('skull', '#6f1d1a', 14) + '<em>Corrupt<u>ion</u></em><span class="sq">' + sq(max, F.taint) + '</span><b class="tn">' + F.taint + '/' + max + '</b></span>'
    + '<span class="t2tr goal" id="t2goal" role="button" tabindex="0" aria-label="Goal track">' + ico(gn.ico, '#1d4fb8', 14) + '<em>Goal</em><span class="sq">' + sq(Math.min(gn.need, 12), Math.min(gn.have, 12)) + '</span><b class="tn">' + gn.have + '/' + gn.need + '</b></span>';
};
T2.statusZoom = function () {   // the ONE status window (Table view icon): every number the table used to show, read-only
  var me = T2.me(), rs = me === 'D' ? 'G' : 'D', t = SIMPLE.track(), gn = T2.goalNum(), max = window.TAINT_MAX || 12, ph = T2.phase(), st = T2.STEPS[ph.i];
  var vp = function (s) { try { return vpOf(G, s); } catch (e) { return 0; } }, need = function (s) { return (window.VPWIN && VPWIN[s]) || (s === 'D' ? 4 : 10); };
  var row = function (a, b) { return '<tr><th>' + a + '</th><td>' + b + '</td></tr>'; };
  var nats = '';
  try { nats = NAT_ORDER.map(function (n) { var p = G.pol[n]; return '<span class="nat' + (p.s === 0 ? ' war' : '') + '">' + T2.esc(NATIONS[n].n) + ': ' + (p.s === 0 ? 'at war' : p.s + ' step' + (p.s > 1 ? 's' : '') + ' from war' + (p.a ? '' : ', asleep')) + '</span>'; }).join(''); } catch (e) { }
  var rd = (G.dice[rs] || []).map(function (f, k) { return T2.dieHtml(f, 'r' + ((G.used[rs] || [])[k] ? ' used' : ''), '', 20); }).join('');
  var hand = (G.hand[me] || []).map(function (cid) { return '<button type="button" class="zcard" data-zc="' + cid + '">' + T2.esc(CARD[cid].n) + '</button>'; }).join('');
  var chd = (window.CAMPAIGN && CAMPAIGN.chapters || []).filter(function (c) { return G.scn && c.id === G.scn.id; })[0];
  var h = '<div class="scard tstat"><p class="sk">Table view</p><h3>' + T2.esc(chd ? 'Chapter ' + T2.chap() + ': ' + chd.title : 'The war') + '</h3>'
    + '<p>' + T2.esc(G.scn && G.scn.goal ? (window.ARC && ARC.goalLine && ARC.goalLine(G)) || G.scn.goal.text : SIMPLE.goal()) + '</p>'
    + '<table>' + row('Goal', T2.esc(gn.w) + ': ' + gn.have + ' of ' + gn.need) + row('Turn', G.turn + (G.scn && G.scn.lim ? ' of ' + G.scn.lim : ''))
    + row('Now', (ph.s === me ? 'Your turn' : T2.rival() + '\'s turn') + ' &middot; ' + st[3]) + row('Victory points', 'Empire ' + vp('D') + ' of ' + need('D') + ' &middot; Night Court ' + vp('G') + ' of ' + need('G'))
    + row('Relic', 'Furnace Road ' + t.w + ' of ' + t.n + ' steps &middot; Corruption ' + F_taint() + ' of ' + max) + row('Watch box', ((G.hb && G.hb.g) || 0) + ' Night Court dice')
    + row(T2.esc(T2.rival()), (G.hand[rs] || []).length + ' cards &middot; dice: ' + (rd || 'none yet')) + '</table>'
    + (hand ? '<p class="zh">Your cards (tap to read)</p><p class="zcards">' + hand + '</p>' : '')
    + (nats ? '<p class="zh">Nations</p><p class="znats">' + nats + '</p>' : '')
    + '<p class="zh">This phase</p><p>' + T2.esc(st[3]) + ': ' + T2.esc(T2.STEXT[st[0]]) + '</p>'
    + (chd && chd.stars ? '<p class="zh">Star goals</p><ul>' + chd.stars.map(function (s) { return '<li>' + T2.esc(s.text) + '</li>'; }).join('') + '</ul>' : '')
    + '<p class="zbs"><button type="button" class="zbtn" id="t2zrules">Rules for this phase</button></p></div>';
  function F_taint() { return G.F.taint; }
  T2.zoom(h, null);
  document.querySelectorAll('#t2zoom [data-zc]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); T2.cardZoom(b.getAttribute('data-zc')); }; });
  var zr = document.getElementById('t2zrules'); if (zr) zr.onclick = function (e) { e.stopPropagation(); T2.zoomClose(); if (window.BOOK) BOOK.open(T2.PAGE[st[0]] || 'turn'); else T2.guideZoom(); };
};
// ---------------------------------------------------------------- the turn mat (#t2mat): the turn's 5 steps, a gold disc on the current one, the seat, the one line
T2.STEPS = [['recover', 'raven', 'Recover', 'Recover dice, draw'], ['embassy', 'lantern', 'Embassy', 'Move the relic'], ['hunt', 'eye', 'Watch', 'Dice to the Watch'], ['roll', 'die', 'Roll', 'Roll the dice'], ['act', 'hand', 'Actions', 'Use dice in turn'], ['victory', 'laurel', 'Victory', 'Check victory']];
T2.STEXT = { recover: 'your dice come back to the tray and each side draws a card.', embassy: 'the Empire walks the relic on its road, or rests it in a city.', hunt: 'the Night Court puts dice in the Watch box to find the relic.',
  roll: 'both sides roll all their remaining action dice.', act: 'take turns, one die each: walk the relic, march, raise troops, play cards.', victory: 'the victory markers move: did anyone reach the goal? Then a new turn.' };
T2.RULE = { recover: 'Recover: dice back to the tray, draw cards', embassy: 'Embassy: walk the relic on, or rest it', hunt: 'Watch: dice in the Watch box find the relic',
  roll: 'Roll: all remaining dice are rolled together', act: 'Actions: one die each, in turn', victory: 'Victory: the markers move, then a new turn' };   // the plain rule of each phase (the caption when nothing else is said)
T2.PAGE = { recover: 'turn', embassy: 'relic', hunt: 'watch', roll: 'dice', act: 'dice', victory: 'victory' };   // mat step -> rulebook page
T2.phase = function () {   // which phase of the real turn the table is in, and whose disc sits on it (engine phase -> mat step; rules-notes.md 'Turn')
  if (!G) return { i: 1, s: 'D' };
  var P = SIMPLE.pending, me = T2.me();
  if (G.win) return { i: 5, s: G.win.side };
  if (G.phase === 'start') return { i: 0, s: me };
  if (P === 'roll') return { i: 3, s: me };
  if (G.phase === 'company') return { i: 1, s: sideToAct(G) };
  if (G.phase === 'hunt') return { i: 2, s: sideToAct(G) };
  return { i: 4, s: sideToAct(G) };   // actions: battles, Watch rolls and card effects all happen while the dice are used
};
T2.stIco = function (k) {
  if (k === 'die') return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#fff8e6" stroke="#3a2410" stroke-width="2"/><circle cx="8" cy="8" r="1.8" fill="#3a2410"/><circle cx="16" cy="16" r="1.8" fill="#3a2410"/><circle cx="12" cy="12" r="1.8" fill="#3a2410"/></svg>';
  if (k === 'hand') return '<svg viewBox="0 0 64 64" width="22" height="22" aria-hidden="true"><path d="M22 60c-4-6-12-16-12-22 0-3 3-4 5-2l5 5V12c0-3 2-5 4-5s4 2 4 5v16c0-3 2-4 4-4s4 1 4 4v2c0-3 2-4 4-4s4 1 4 4v2c0-2 2-3 3.5-3S50 31 50 33v12c0 7-3 11-6 15z" fill="#fff8e6" stroke="#3a2410" stroke-width="3.5"/></svg>';
  return ico(k, '#3a2410', 22);
};
T2.turnHtml = function () {   // the turn mat (CAMERA mission 10 Dec): the six steps of a turn as icons (INDICATOR-DIET: no extra words), the current one on a disc in the acting side's colour, the next one outlined; ONE button = the current step's rule page
  if (!G) return '';
  var ph = T2.phase(), me = T2.me(), sd = ph.s === me ? 'me' : ph.s === 'G' ? 'g' : 'd';
  return '<div class="t2turn" id="t2turn" role="button" tabindex="0" data-side="' + sd + '" data-pg="' + (T2.PAGE[T2.STEPS[ph.i][0]] || 'turn') + '" aria-label="Turn step ' + (ph.i + 1) + ' of 6: ' + T2.STEPS[ph.i][3] + '. Tap for the rules" onclick="T2.turnTap(this)">' + T2.STEPS.map(function (st, i) {
    return '<span class="tt' + (i < ph.i ? ' past' : i === ph.i ? ' now' : i === (ph.i + 1) % 6 ? ' nx' : '') + '"><i>' + T2.stIco(st[1]) + '</i><small class="tl">' + st[2] + '</small></span>' + (i < 5 ? '<b class="ta"></b>' : ''); }).join('') + '</div>'
    + '<p class="t2tcap" data-art="track" role="button" tabindex="0" onclick="T2.turnTap(document.getElementById(\'t2turn\'))" aria-label="Turn step: tap for the rules">' + (ph.s === me ? 'You' : T2.esc(T2.rival())) + ' &middot; ' + T2.esc(T2.STEPS[ph.i][2]) + ' <i>' + (ph.i + 1) + '/6</i></p>';   // the mat's printed caption (wide screens): whose step and which of the six
};
T2.turnTap = function (e) { if (window.BOOK) BOOK.open(e.getAttribute('data-pg') || 'turn'); else T2.guideZoom(); };
T2.matHtml = function () {   // INDICATOR-DIET: the turn mat is gone; ONE sentence names the phase in the player's words (tap = its rulebook page)
  var ph = T2.phase();
  return '<p class="t2say" id="t2say" role="button" tabindex="0" aria-live="polite" data-ph="' + T2.STEPS[ph.i][0] + '" data-side="' + ph.s + '" data-pg="' + (T2.PAGE[T2.STEPS[ph.i][0]] || 'turn') + '">' + T2.esc(T2.say) + '</p>';
};
// ---------------------------------------------------------------- the one line: what to do now and why, 4-9 words, never blank
T2.w9 = function (a, b) { return String(a).trim().split(/\s+/).length <= 9 ? a : b; };
T2.USE = { cmove: 'walk the relic', chide: 'hide the relic', csep: 'send a hero off', charmove: 'move a hero', nzmove: 'fly a Lamp Wraith', amove: 'march an army', lmove: 'march an army',
  attack: 'attack the enemy', lattack: 'attack the enemy', sortie: 'break the siege', dip: 'stir a nation', recruit: 'raise new troops', hero: 'bring a hero', minion: 'bring a strategos', draw: 'draw a card', card: 'play a card' };
T2.usesOf = function (tg) {   // what the lifted die can do, from its glowing targets
  var u = [], add = function (s) { if (u.indexOf(s) < 0) u.push(s); };
  if (tg.relic) add(T2.USE[tg.relic.m && tg.relic.m.a] || 'walk the relic');
  Object.keys(tg.r).forEach(function (r) { tg.r[r].forEach(function (x) { var a = x.m && x.m.a; if (x.kind === 'rec') add('raise troops'); else if (x.kind === 'from') add('move troops'); else if (x.kind === 'hero') add(a === 'nzmove' ? 'fly a Wraith' : 'move a hero'); else if (x.kind === 'nat') add('stir a nation'); else if (x.kind === 'atk') add('attack'); else add(T2.USE[a] || 'act there'); }); });
  if (Object.keys(tg.nat).length) add('stir a nation'); if (Object.keys(tg.deck).length) add('draw a card'); if (Object.keys(tg.card).length) add('play a card');
  return u.slice(0, 2).join(' or ');
};
T2.caption = function () {   // the one sentence: 4-10 words, names the current phase and what to do (tools/diet-audit.js maps every engine phase to it)
  var ph = T2.phase(), k = T2.STEPS[ph.i][0], me = T2.me();
  if (G.win) return T2.line();
  if (SIMPLE.pending === 'round' || SIMPLE.pending === 'hunt') return T2.line();   // battle and Watch results are read by both sides
  if (ph.s !== me) return T2.rival() + ' is acting';
  if (k === 'victory') return 'Victory check: nobody has won yet';
  if (k === 'recover') return 'New turn: your dice come back';
  return T2.line();
};
T2.line = function () {
  var tg = T2.tg || { r: {}, deck: {}, card: {}, nat: {}, watch: {}, btok: [] }, me = T2.me(), rv = T2.rival(), P = SIMPLE.pending;
  if (G.win) return G.win.side === me ? 'You won this chapter: well played!' : rv + ' won this time: try again';
  if (P === 'roll') return 'Roll your dice: tap the tray';
  if (P === 'round') { var R0 = SIMPLE.roundNow && SIMPLE.roundNow(), L0 = R0 && R0.B; if (L0 && L0.takenA != null) { var ia = R0.as === me, ml = ia ? L0.takenA : L0.takenD, tl = ia ? L0.takenD : L0.takenA;   /* review 11: a battle always says how it went */
      return (tl > ml ? 'You won the round: ' : tl < ml ? 'You lost the round: ' : 'Even round: ') + 'they lost ' + (tl ? T2.num(tl) : 'none') + ', you ' + (ml ? T2.num(ml) : 'none'); } return 'Battle over: tap the battle dice'; }
  if (P === 'hunt') { var H = SIMPLE.hunt && SIMPLE.hunt.e; if (H && H.road) return T2.bagHeld() ? 'One step up the road: draw a tile' : 'The Furnace Road'; return H && H.hits ? 'The Watch found the relic: tap its dice' : 'The Watch missed the relic: tap its dice'; }
  if (!T2.myTurn()) {
    return rv + ' is acting';
  }
  if (T2.bestTarget === 'fate' && T2.sel < 0) return 'A fate card was dealt: tap to read it';
  if (G.pend) {
    var p = G.pend, h = p.h;
    if (h === 'battle') { var st = p.d.stage, ks = tg.btok.map(function (o) { return o.m.t; }).join(' ');
      if (st === 'acard' || st === 'dcard') return Object.keys(tg.card).length ? 'Battle! Play a glowing card, or roll' : 'Battle! Tap the battle dice to roll';
      if (st === 'retreat') return T2.isGoal(p.d.to) ? 'Retreat loses a goal town: better stand firm' : 'Stand and fight on, or retreat to a glow';
      if (st === 'cas') return 'Hits! Choose which of your troops fall';
      if (/cont|cease/.test(ks)) return 'Fight on for another round, or stop';
      if (/field|walls/.test(ks)) return 'Fight in the field, or hide behind walls';
      if (/extend/.test(ks)) return 'Press the attack, or stop here';
      if (/adv|stay/.test(ks)) return 'Advance into the region, or stay put';
      return 'Choose a token beside the battle'; }
    if (h === 'damage') { var dm = (G.pend.d && G.pend.d.dmg) || 0; return tg.taint && !Object.keys(tg.r).length ? 'Found! +' + dm + ' Corruption: tap the track' : 'Found! +' + dm + ': tap Corruption, or a hero'; }
    if (h === 'reveal') return 'The Watch saw the relic: place it on a glow';
    if (h === 'discard') return 'Too many cards: discard one glowing card';
    if ((h === 'amove' || h === 'lmove') && T2.split) return 'How many march? Tap a token';
    if (h === 'amove' || h === 'lmove') return T2.from ? 'Tap a gold region to march there' : tg.die ? 'March another army, or tap Done' : 'Tap a glowing army to march it';
    if (h === 'recruit') return tg.die ? 'Raise more troops, or tap Done' : 'Tap a glowing city to raise troops';
    if (h === 'charmove' || h === 'sep' || h === 'place') return 'Tap a glowing region to move your hero';
    if (tg.btok.length) return 'Tap Do it to use the card';
    if (T2.from) return 'Tap a glowing destination to move there';
    return tg.die ? 'Tap a glowing place, or tap Done' : 'Tap a glowing place to finish the move';
  }
  if (G.phase === 'company') return tg.road ? 'Tap the road track to enter the Furnace Road' : Object.keys(tg.r).length ? 'Tap the relic to walk, or a city to rest' : 'Tap the relic to start this turn';
  if (G.phase === 'hunt') return T2.huntN() ? 'Drag more Watch dice in, or tap Done' : 'Put Watch dice in the Watch box';
  if (T2.lamp) return true ? 'Tap the face a die turns to' : '';
  var hg = G.scn && G.scn.goal && G.scn.goal.k === 'hold' ? G.scn.goal.rids || [] : [];
  if (T2.from && hg.indexOf(T2.from) >= 0 && REG[T2.from] && !REG[T2.from].set) return 'Careful: leaving this goal town can lose the chapter';   // review 11: warn before the hold is lost
  if (T2.sel >= 0) {
    if (T2.from) return Object.keys(tg.r).some(function (r) { return tg.r[r].some(function (x) { return x.kind === 'atk'; }); }) ? 'Tap gold to march, or red to attack' : 'Tap a gold region to march there';
    var u = T2.usesOf(tg); return u ? T2.w9('This die can: ' + u, 'This die can: ' + u.split(' or ')[0]) : 'No use now: tap Done to set it aside';
  }
  var bt = T2.bestTarget || '', bm = T2.bestM;
  if (bt.indexOf('die') === 0 && bt !== 'die') { var f = G.dice[me][+bt.slice(3)], why = bm && bm.t === 'die' && T2.USE[bm.a]; return T2.w9('Pick up the ' + DICE.word(f) + ' die to ' + (why || 'use it'), 'Pick up the ' + DICE.word(f) + ' die'); }
  if (bt === 'lamp') return 'Pick up the Lamp: it changes a die';
  if (bt === 'seat' || tg.seat) return 'No dice left: tap Done';
  return 'Pick up a glowing die to act';
};
// ---------------------------------------------------------------- what just happened: a gold ring on every changed piece, a result line for 3 s
T2.rings = {};
T2.sig = function () {
  var me = T2.me(), o = { r: {}, t: G.F.taint, road: SIMPLE.track().w, goal: T2.goalNum().have, hand: (G.hand[me] || []).length, n: G.log.length };
  REGIONS.forEach(function (R) { var a = G.A[R.id]; o.r[R.id] = (a ? JSON.stringify(a) : '') + '|' + controller(G, R.id); });
  for (var c in G.C) { var l = G.C[c]; if (REG[l]) o.r[l] += '|' + c; }
  if (REG[G.F.loc] && (me === 'D' || !G.F.hid)) o.r[G.F.loc] += '|F';
  return o;
};
T2.byName = function (n) { if (!T2._bn) { T2._bn = {}; REGIONS.forEach(function (r) { T2._bn[r.n] = r.id; }); } return T2._bn[String(n).trim()]; };
T2.movesOf = function (ents) { var out = []; ents.forEach(function (e) { if (e.k !== 'move') return; var m = e.x.match(/moves (.+) → (.+)$/); if (m && T2.byName(m[1]) && T2.byName(m[2])) out.push({ from: T2.byName(m[1]), to: T2.byName(m[2]) }); }); return out; };
T2.sum1 = function (e) {   // one log line in the player's words (<= 9 words), or '' to skip it
  var me = T2.me(), x = String(e.x || ''), who = e.s === me ? 'You' : e.s ? T2.rival() : '', whose = e.s === me ? 'Your' : T2.rival() + '\'s', tail = function (re) { var m = x.match(re); return m ? m[1].replace(/\s*\(.*\)$/, '') : ''; };
  switch (e.k) {
    case 'move': return whose + ' army marched to ' + tail(/→ (.+)$/);
    case 'battle': return who + ' attacked ' + tail(/(?:attacks|walls of|sallies out at) (.+)$/);
    case 'round': var m = x.match(/: (Empire|Night Court) (\d+) hits?, (Empire|Night Court) (\d+)/); if (!m) return ''; var mine = me === 'D' ? 'Empire' : 'Night Court', a = m[1] === mine ? m[2] : m[4], b = m[1] === mine ? m[4] : m[2]; return 'Battle round: you hit ' + T2.num(a) + ', they hit ' + T2.num(b);
    case 'capture': return who + ' took ' + tail(/takes (.+)$/);
    case 'company': if (/moves on/.test(x)) return 'The relic walked one step on'; if (/Road step/.test(x)) return 'The relic walked a step down the road'; if (/hides again/.test(x) || /hides$/.test(x)) return 'The relic hid from the Watch'; if (/declared/.test(x)) return 'The relic rested at ' + tail(/at (.+)$/); if (/sets foot/.test(x)) return 'The relic reached the Furnace Road!'; return '';
    case 'reveal': return 'The Watch spotted the relic: it is revealed';
    case 'hunt': if (/finds them/.test(x)) return 'The Watch found the relic!'; if (/misses|finds nothing/.test(x)) return 'The Watch missed the relic'; if (/to the Watch/.test(x)) return T2.rival() === who || e.s !== me ? T2.rival() + ' sent dice to the Watch' : 'You sent dice to the Watch'; if (/sees them/.test(x)) return 'A stronghold spotted the relic'; return '';
    case 'taint': var n = x.match(/\+(\d+)/); return n ? 'The relic gained ' + T2.num(n[1]) + ' corruption' : 'The relic gained corruption';
    case 'heal': return 'The relic rested: corruption went down by one';
    case 'card': return T2.w9(who + ' played ' + tail(/plays (.+)$/), who + ' played a card');
    case 'draw': return who ? who + ' drew a card' : '';
    case 'pass': return who + ' passed';
    case 'pol': if (/wakes/.test(x)) return tail(/^(.+?) wakes/) + ' woke for war'; if (/steps toward war/.test(x)) return T2.w9(tail(/^(.+) steps toward war/) + ' stepped toward war', 'A nation stepped toward war'); return T2.w9(who + ' stirred ' + tail(/stir (.+)$/), who + ' stirred a nation');
    case 'war': return T2.w9(tail(/^(.+) goes to war/) + ' went to war!', 'A nation went to war!');
    case 'recruit': return who + ' raised troops at ' + tail(/joins at (.+)$/);
    case 'hit': return T2.w9(tail(/^(.+) takes/) + ' was hit', 'A town was hit');
    case 'death': return T2.w9(tail(/^(.+) falls/) + ' fell', 'A hero fell');
    case 'hero': case 'minion': return T2.w9(tail(/^(.+?) (?:rises|enters)/) + ' joined at ' + tail(/at (.+)$/), 'A new hero joined');
    case 'charmove': return T2.w9(tail(/^(.+) goes to/) + ' went to ' + tail(/goes to (.+)$/), 'A hero moved');
    case 'rider': return T2.w9(x, 'A Lamp Wraith moved');
    case 'retreat': return 'Defenders retreated to ' + tail(/retreat to (.+)$/);
    case 'siege': return 'Defenders fell back behind the walls';
    case 'lamp': return who + ' used a Lamp on a die';
    case 'skip': return who + ' set a die aside';
    case 'win': return T2.w9(x, 'The chapter is over');
    case 'turn': return '';
  }
  return '';
};
T2.num = function (n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][+n] || String(n); };   // the line spells small numbers: the tracks carry the figures
T2.PRI = { win: 9, capture: 8, war: 7, death: 7, reveal: 6, hunt: 6, taint: 5, round: 5, battle: 4, company: 4, card: 4, recruit: 3, move: 3, pol: 3, hit: 3, retreat: 3, siege: 3, heal: 3, hero: 3, minion: 3, charmove: 2, rider: 2, lamp: 1, draw: 1, pass: 1, skip: 1 };
T2.summary = function (ents) { var best = '', bp = -1; ents.forEach(function (e) { var s = ''; try { s = T2.sum1(e); } catch (x) { } s = s && T2.w9(s.replace(/\s+/g, ' ').trim(), ''); var p = T2.PRI[e.k] || 0; if (s && s.split(' ').length >= 3 && p >= bp) { bp = p; best = s; } }); return best; };
T2.track = function () {   // diff the table against the last paint: ring what changed, say what happened
  var s = T2.sig(), p = T2.lastSig, now = Date.now(); T2.lastSig = s;
  var who = G.win ? '' : T2.phase().s; if (p && T2.lastWho && who && who !== T2.lastWho) { T2.seatT = now + 1600; if (T2.lastWho === T2.me()) T2.handover = now + 2200; } T2.lastWho = who;
  if (!p) return;
  var ch = Object.keys(s.r).filter(function (r) { return s.r[r] !== p.r[r]; }), fl = {};
  if (s.t !== p.t) fl.corr = 1; if (s.road !== p.road) fl.road = 1; if (s.goal !== p.goal) fl.goal = 1; if (s.hand !== p.hand) fl.hand = 1;
  var ents = s.n > p.n ? G.log.slice(p.n) : [], res = ents.length ? T2.summary(ents) : '';
  if (!ch.length && !Object.keys(fl).length && !res) return;
  var mv = T2.movesOf(ents), one = mv.length ? mv[mv.length - 1].to : ch[ch.length - 1];   // INDICATOR-DIET: ONE soft gold pulse (2 s) on the thing that just changed; no labels, no result text
  T2.rings = {}; T2.lbl = {}; if (one) T2.rings[one] = now + 2000;
  if (Object.keys(fl).length) { T2.flash = fl; T2.flashT = now + 2000; }
  T2.last = { rids: one ? [one] : [], fl: fl, moves: mv, res: res || (T2.last && T2.last.res) || '' };
  T2.later(2050);
};
T2.later = function (ms) { setTimeout(function () { if (T2.active()) { T2.paint(); } }, ms); };
T2.replay = function () {   // long-press Undo: the last move again, slowly
  var L = T2.last; if (!L) { T2.shake('#t2undo'); return; }
  var now = Date.now(); T2.lbl = {}; T2.rings = {}; L.rids.forEach(function (r) { T2.rings[r] = now + 2000; }); T2.flash = L.fl; T2.flashT = now + 2000;
  T2.sfx('knock'); T2.glide(L.moves); T2.paint(); T2.later(3100); T2.later(3600);
};
T2.glide = function (mv) {
  var lay = TB.layer('t2M'); if (!lay) return;
  lay.innerHTML = mv.map(function (m) { var a = REG[m.from], b = REG[m.to]; return '<path class="t2arrow" d="M' + a.x + ',' + a.y + 'L' + b.x + ',' + b.y + '"/>'; }).join('');
  clearTimeout(T2.gto); T2.gto = setTimeout(function () { lay.innerHTML = ''; }, 3200);
};
// ---------------------------------------------------------------- the table edge (#t2tray): your cards (card chapters), your dice tray
T2.trayHtml = function () {   // INDICATOR-DIET: only what you can touch now. Big dice (no captions), the Watch box in the Watch phase, cards only when one can be played, ONE gold Done button when finishing is legal
  var me = T2.me(), tg = T2.tg || { r: {}, deck: {}, card: {}, nat: {}, watch: {}, btok: [] }, dice = G.dice[me] || [], used = G.used[me] || [], bestT = T2.bestTarget || '', P = SIMPLE.pending;
  if (P === 'roll' && !dice.length) dice = Array.apply(null, Array(diceCount(G, me))).map(function () { return 'C'; });   // before the first roll of a full game the dice are not set yet: blank dice to tap (was an empty tray, a stall)
  var sh = window.DIR && DIR.cur, left = sh ? dice.map(function (f, i) { return used[i] || !T2.faceInPlay(f) ? '' : sh.roll ? '<span class="t2d f' + f + ' can' + (T2.rolling && sh.roll === 1 ? ' roll' : '') + '" data-i="' + i + '" style="--k:' + i + '" aria-label="' + DICE.word(f) + ' die">' + ico(FACE_ICON[f] || 'eye', FACE_INK[f] || '#1f1812', 40) + '</span>' : T2.dieHtml(f, '', '', 24); }).join('') : '';
  if (sh && sh.roll) return '<div class="t2dice"><span class="t2dd">' + left + '</span></div>' + (sh.roll === 2 ? '<div class="t2rvrow big show' + (T2.rolling ? ' cast' : '') + '">' + T2.rivalHtml(true) + '</div>' : '');   // the roll: my dice, then the rival's beside them
  if (sh) return left && '<div class="t2rvrow mine show"><b class="t2rvl">Your dice</b>' + left + '</div>';   // what I rolled stays in front of me while the rival moves
  if (G.win) return ''; if (!(T2.myTurn() || P === 'roll')) { var rv0 = T2.rivalHtml(true); return rv0 ? '<div class="t2rvrow big">' + rv0 + '</div>' : ''; }   // the rival thinks: its dice at the table edge, the spent ones dim
  if (T2.myTurn() && G.phase === 'act' && G.pend && !P && !(window.FG && FG.on())) { var rest = dice.map(function (f, i) { return used[i] ? '' : T2.dieHtml(f, '', '', 24); }).join(''); return rest && '<div class="t2rvrow mine show"><b class="t2rvl">Dice left</b>' + rest + '</div>'; }   // in the middle of a move: the dice I still have
  var actNow = T2.myTurn() && G.phase === 'act' && !G.pend && !P, ms = actNow ? validMoves(G) : [], roll = P === 'roll';
  var nLegal = 0, dh = (actNow || roll) ? dice.map(function (f, i) {
    if (!roll && (used[i] || !T2.faceInPlay(f))) return '';   // spent dice and dice this chapter does not use leave the tray
    var legal = actNow && ms.some(function (m) { return m.t === 'die' && m.i === i && m.a !== 'skip' && T2.inPlayMove(m); }); if (legal) nLegal++;
    var cls = (roll ? 'blank' : '') + (legal ? ' can' : '') + (T2.sel === i ? ' up' : '') + (bestT === 'die' + i && !T2.rolling ? ' pulse' : '');
    return '<span class="t2d f' + f + ' ' + cls + (T2.rolling ? ' roll' : '') + '" ' + (roll ? '' : 'data-i="' + i + '" role="button" tabindex="0" ') + 'style="--k:' + i + '" aria-label="' + (roll ? 'Die to roll' : DICE.word(f) + ' die') + '">' + (roll ? ico(FACE_ICON[FACES[me][i % FACES[me].length]], '#1f1812', 40) : ico(FACE_ICON[f] || 'eye', FACE_INK[f] || '#1f1812', 40)) + '</span>';
  }).join('') : '';
  if (roll) dh = dh + '<b class="t2rlab">Tap to roll</b>';   // G3: the roll tray shows pips and says what to do (was a blank slab)
  if (T2.lamp && actNow) {   // the faces the lamp can make: one tap turns the die
    var li = T2.lampDie(); dh += '<span class="t2faces">' + validMoves(G).filter(function (m) { return m.t === 'lamp' && m.i === li; }).map(function (m) { return '<span class="lf">' + T2.dieHtml(m.f, 'face tgt', 'data-lf="' + m.f + '" role="button" tabindex="0" aria-label="Turn a die into ' + DICE.word(m.f) + '"', 30) + '<em>' + DICE.word(m.f) + '</em></span>'; }).join('') + '</span>';
  }
  var lamp = T2.has('lamps') && actNow && !G.lampUsed[me] && SIMPLE.lampsOn(true) ? '<span class="t2lamp can' + (T2.lamp ? ' up' : '') + (bestT === 'lamp' && !T2.lamp ? ' pulse' : '') + '" data-lamp="1" role="button" tabindex="0" aria-label="Lamp: turns a die into any face">' + ico('lantern', '#8a5a00', 26) + '</span>' : '';
  var doneOk = tg.die || (tg.seat && !nLegal) || (tg.dish && T2.sel >= 0), hunt = tg.cup && tg.cup.hunt;
  var done = hunt ? '<button type="button" class="t2done' + (bestT === 'cup' ? ' pulse' : '') + '" id="t2cup">Done</button>'
    : doneOk ? '<button type="button" class="t2done' + (/^(dish|die|seat)$/.test(bestT) ? ' pulse' : '') + '" id="t2dish">Done</button>' : '';
  var hr0 = T2.huntNow && T2.huntNow() ? T2.huntRange() : null, wt = '';
  if (hr0) wt = '<span class="t2hds">' + Array.apply(null, Array(Math.min(6, Math.max(0, hr0[1] - T2.huntN())))).map(function (x, k) { return '<span class="t2hd' + (bestT === 'hd' && k === 0 ? ' pulse' : '') + '" role="button" tabindex="0" aria-label="Watch die: drag it into the Watch box">' + ico('eye', '#f6ead0', 30) + '</span>'; }).join('') + '</span>' + T2.wboxHtml();
  else if (T2.split && T2.split.length) wt = '<span class="t2toks">' + T2.split.map(function (m, k) { var n = units(m.u); return '<span class="t2tok ws' + (k === 0 && T2.bestTarget === 'split' ? ' pulse' : '') + '" data-sp="' + k + '" role="button" tabindex="0" aria-label="' + n + ' march">' + ico('regular', '#2a1a05', 18) + T2.pips(Math.min(6, n), 'd') + (n > 6 ? T2.pips(n - 6, 'd') : '') + '</span>'; }).join('') + '</span>';
  else if (Object.keys(tg.watch || {}).length) wt = '<span class="t2toks">' + Object.keys(tg.watch).map(function (n) { return '<span class="t2tok ws' + (bestT === 'watch' + n ? ' pulse' : '') + '" data-wn="' + n + '" role="button" tabindex="0" aria-label="Send ' + n + ' dice to the Watch">' + (+n ? T2.pips(Math.min(6, +n), 'g') + (+n > 6 ? T2.pips(+n - 6, 'g') : '') : ico('broken', '#2a1a05', 18)) + '</span>'; }).join('') + '</span>';
  var fate = T2.fateOk() ? '<span class="t2fate' + (bestT === 'fate' ? ' pulse' : '') + '" id="t2fate" role="button" tabindex="0" aria-label="A fate card was dealt: tap to read it"><b>' + ico('event', '#f6ead0', 26) + '</b></span>' : '';
  var cards = '', cids = Object.keys(tg.card || {}), decks = '';
  if (cids.length) cards = '<span class="t2hand" aria-label="Cards you can play">' + cids.map(function (cid, k, all) {
    var c = CARD[cid], t = tg.card[cid], rot = (k - (all.length - 1) / 2) * 4, img = window.CARDART && CARDART[cid] && CARDIMG[CARDART[cid]];
    return '<span class="t2card' + (c.deck[0] === 'G' ? ' gc' : '') + ' tgt' + (t.discard ? ' disc' : '') + (bestT === 'card' + cid ? ' pulse' : '') + '" data-c="' + cid + '" role="button" tabindex="0" style="--r:' + rot + 'deg" aria-label="Card: ' + T2.esc(c.n) + '"><span class="art"' + (img ? ' style="background-image:url(' + img + ')"' : '') + '></span><b>' + T2.esc(c.n) + '</b><em>' + T2.esc(c.text) + '</em></span>';
  }).join('') + '</span>';
  ['C', 'S'].forEach(function (d) { if (tg.deck && tg.deck[d]) decks += '<span class="t2deck d' + d + ' tgt' + (bestT === 'deck' + d ? ' pulse' : '') + '" data-d="' + d + '" role="button" tabindex="0" aria-label="' + (d === 'C' ? 'Character' : 'Strategy') + ' deck: draw">' + '<i></i><i></i><b>' + ico(d === 'C' ? 'char' : 'raven', '#f6ead0', 24) + '</b></span>'; });
  var top = cards || decks ? '<div class="t2cards">' + cards + (decks ? '<span class="t2decks">' + decks + '</span>' : '') + '</div>' : '';
  var body = fate + lamp + (dh ? '<span class="t2dd">' + dh + '</span>' : '') + wt + done, rvh = hr0 || roll ? '' : T2.rivalHtml(false);
  if (!body && !top) return '';
  return top + (!body && !roll ? '' : '<div class="t2dice' + (actNow ? ' now' : '') + (roll ? ' tgt pulse' : '') + '"' + (roll ? ' id="t2roll" role="button" tabindex="0" aria-label="Your dice tray: tap to roll"' : '') + '>' + body + '</div>') + (rvh ? '<div class="t2rvrow">' + rvh + '</div>' : '');
};
T2.rivalHtml = function (big) {   // the rival's action dice (dark; spent ones tipped over) and the Watch box with the dice the Night Court put in it: read-only parts of the table
  var rs = T2.me() === 'D' ? 'G' : 'D', d = G.dice[rs] || [], u = G.used[rs] || [], left = d.filter(function (f, k) { return !u[k]; }).length, w = (G.hb && G.hb.g) || 0, h = '';
  if (d.length) h += '<span class="t2rv' + (big ? ' big' : '') + '" role="button" tabindex="0" onclick="event.stopPropagation();T2.seatZoom()" aria-label="' + T2.esc(T2.rival()) + ' dice: ' + left + ' of ' + d.length + ' left"><b class="t2rvl">' + T2.esc(T2.rival()) + '</b>' + d.map(function (f, k) { return T2.dieHtml(f, 'r' + (u[k] ? ' used' : ''), '', big ? 24 : 16); }).join('') + '</span>';
  if (w) h += '<span class="t2wbx" role="button" tabindex="0" onclick="event.stopPropagation();if(window.BOOK)BOOK.open(\'watch\');else T2.seatZoom()" aria-label="Watch box: ' + w + ' dice hunt the relic">' + ico('eye', '#f6ead0', big ? 20 : 16) + '<b class="t2rvl">Watch</b>' + new Array(Math.min(w, 8) + 1).join('<i class="wd"></i>') + '</span>';
  return h;
};
// ---------------------------------------------------------------- inspect cards for the tracks, the rival's seat, the turn guide (Rules icon)
T2.trackZoom = function (k) {
  var t = SIMPLE.track(), h;
  if (k === 'road') h = '<div class="scard"><p class="sk">Track</p><h3>Furnace Road</h3><p>The relic has walked <b>' + t.w + ' of ' + t.n + '</b> steps. Walk it all the way to the Furnace to unmake it and win.</p><p>Each step it takes, the Watch may roll to find it' + ((G.hb && G.hb.g) ? ' (' + G.hb.g + ' Watch dice are out now)' : '') + '.</p></div>';
  else h = '<div class="scard"><p class="sk">Track</p><h3>Corruption</h3><p>The relic carries <b>' + G.F.taint + ' of ' + (window.TAINT_MAX || 12) + '</b> corruption. At ' + (window.TAINT_MAX || 12) + ' the relic is lost.</p><p>When the Watch finds the relic it adds corruption. Resting in a friendly city heals one.</p></div>';
  T2.zoom(h, null);
};
T2.seatZoom = function () {
  var rs = T2.me() === 'D' ? 'G' : 'D', d = (G.dice[rs] || []).map(function (f, k) { return T2.dieHtml(f, 'r' + (G.used[rs][k] ? ' used' : ''), '', 22); }).join('');
  var ph = T2.phase(), now = T2.STEPS[ph.i];
  T2.zoom('<div class="scard"><p class="sk">' + (ph.s === T2.me() ? 'Your turn' : T2.rival() + '\'s turn') + '</p><h3>' + now[3] + '</h3><p>Now: ' + T2.STEXT[now[0]] + '</p><p><b>' + T2.rival() + '</b> has ' + (G.hand[rs] || []).length + ' cards in hand and these dice (dim = used):</p><p class="sdice">' + (d || 'none yet') + '</p></div>', null);
};
T2.guideZoom = function () {
  var h = '<div class="scard tguide"><p class="sk">Rules</p><h3>How a turn works</h3><ol>' + T2.STEPS.map(function (s) { return '<li><b>' + s[3] + '</b>: ' + T2.STEXT[s[0]] + '</li>'; }).join('') + '</ol><p>The gold disc on the mat shows the step you are in; the line under it says what to do. The three plaques at the top: the road of the relic to the Furnace, its corruption (12 loses it), and your chapter goal. Tap any of them to read it.</p>'
    + '<p class="zbs"><button type="button" class="zbtn" id="t2showme">Show me the next move</button><button type="button" class="zbtn ghost" id="t2fullr">Full rules</button></p></div>';
  T2.zoom(h, null);
  var sm = document.getElementById('t2showme'), fr = document.getElementById('t2fullr');
  if (sm) sm.onclick = function (e) { e.stopPropagation(); T2.zoomClose(); T2.showMe = Date.now() + 7000; render(); T2.later(7100); };
  if (fr) fr.onclick = function (e) { e.stopPropagation(); T2.zoomClose(); try { GXH.rules(phaseId() || undefined); } catch (x) { try { helpMenu(); } catch (y) { } } };
};
T2.paint = function () {
  if (!T2.build()) return;
  T2.tg = T2.targets(); T2.bestM = T2.best(); T2.bestTarget = T2.mapBest(T2.bestM); if (T2.fateOk() && T2.sel < 0 && !T2.from) T2.bestTarget = 'fate'; else if (!T2.okBest(T2.bestTarget)) T2.bestTarget = T2.anyTarget(); if (T2.sel >= 0 && T2.bestTarget === 'dish') { var at = T2.anyTarget(); if (at && at !== 'dish') T2.bestTarget = at; }   /* a lifted die points at a real use before the dish */ if (T2.split && T2.split.length) T2.bestTarget = 'split'; T2.track(); T2.say = T2.caption();
  document.getElementById('t2rim').innerHTML = T2.rimHtml(); document.getElementById('t2mat').innerHTML = T2.matHtml();
  document.getElementById('t2tray').innerHTML = T2.trayHtml(); var tw = document.getElementById('t2turnw'); if (tw) tw.innerHTML = T2.turnHtml();
  var phI = T2.phase().i; if (phI === 0 && T2.recovTurn !== G.turn) { T2.recovTurn = G.turn; var dd = document.querySelector('#t2tray .t2dice'); if (dd) dd.classList.add('recov'); document.querySelectorAll('#t2tray .t2hand .t2card').forEach(function (c, k, all) { if (k >= all.length - 2) c.classList.add('drawn'); }); T2.sfx('rattle'); }   // recover: the dice fly back to the tray
  T2.board(); T2.battle(); T2.wireDom(); T2.camGuard(); T2.seeTarget(); T2.ghost(); T2.seeBattle(); T2.edges();
  var u = document.getElementById('t2undo'); if (u) u.classList.toggle('off', !T2.canUndo());
  if (T2.rolling && !T2.rto) { T2.rto = setTimeout(function () { T2.rto = 0; T2.rolling = false; document.querySelectorAll('#t2tray .roll, #t2tray .cast').forEach(function (d) { d.classList.remove('roll', 'cast'); }); var bd = T2.bestTarget && T2.bestTarget.indexOf('die') === 0 && document.querySelector('#t2tray .t2d[data-i="' + T2.bestTarget.slice(3) + '"]'); if (bd && !(window.DIR && DIR.cur)) bd.classList.add('pulse'); }, 1000); }
};
T2.edges = function () { var E = document.getElementById('t2edge'); if (E) E.remove(); };
T2.camGuard = function () {   // review 11: other layers (story camera, focus on a rival move) may move the map; unless the player moved it, the board snaps back to the table view
  var b = document.getElementById('board'); if (!b) return; if (!b._cg) { b._cg = 1; ['wheel', 'touchmove', 'pointermove'].forEach(function (k) { b.addEventListener(k, function (e) { if (k !== 'pointermove' || e.buttons) T2.userCam = Date.now(); }, { passive: true }); }); }
  if (T2.userCam && Date.now() - T2.userCam < 20000) return; if (T2.closeCam()) { T2.keepIn(); T2.headroom(); MV.apply(); return; }
  var c = T2.corners(), bq = b.getBoundingClientRect(); if (!c) return;
  if (c.l < bq.left - 4 || c.r > bq.right + 4 || c.t < bq.top - 4 || c.b > bq.bottom + 4 || Math.abs(MV.k - (T2.allK || MV.k)) > .01) T2.fitAll();
};
T2.seeTarget = function () {   // the ONE lit thing is always on the visible board: if it sits outside the view, the camera glides to it (no edge arrows)
  var bt = T2.bestTarget || ''; if (!T2.myTurn() || !bt || !T2.closeCam()) return;
  var el = bt === 'relic' ? document.getElementById('company') : bt.indexOf('r:') === 0 ? document.getElementById('rg-' + bt.slice(2)) : null, b = document.getElementById('board'); if (!el || !b) return;
  var q = el.getBoundingClientRect(), bb = b.getBoundingClientRect(); if (!q.width) return;
  var cx = q.left + q.width / 2, cy = q.top + q.height / 2, m = 30; if (cx > bb.left + m && cx < bb.right - m && cy > bb.top + m + 20 && cy < bb.bottom - m) return;
  MV.tx += (bb.left + bb.width / 2) - cx; MV.ty += (bb.top + bb.height / 2) - cy; MV.apply(); T2.keepIn(); MV.apply();   // review 11: never park the map half off the board
};   // INDICATOR-DIET: no edge arrows (the board always shows the whole map)
T2.seeBattle = function () {   // a battle wholly off the board view glides into view once (the only time the table moves the camera)
  var to = G.pend && G.pend.h === 'battle' ? G.pend.d.to : null; if (!to || T2._sb === to + G.turn) return; T2._sb = to + G.turn;
  var g = document.getElementById('rg-' + to), b = document.getElementById('board'); if (!g || !b) return; var q = g.getBoundingClientRect(), bq = b.getBoundingClientRect();
  if (q.right > bq.left + 20 && q.left < bq.right - 20 && q.bottom > bq.top + 20 && q.top < bq.bottom - 20) return;
  var dx = (bq.left + bq.width / 2) - (q.left + q.width / 2), dy = (bq.top + bq.height / 2) - (q.top + q.height / 2), m = document.getElementById('map');
  if (m && T2.fx()) { m.style.transition = 'transform .7s ease'; setTimeout(function () { m.style.transition = ''; }, 750); }
  MV.tx += dx; MV.ty += dy; MV.clamp(); MV.apply(); setTimeout(function () { if (T2.active()) { var el = document.getElementById('t2bt'); if (el && el.className) T2.place(el, to); try { MV.labels(); } catch (e) { } } }, 760);
};
T2.fateOk = function () { try { return !!(T2.fate && window.ARC && ARC.due(G) && !ARC.showing && T2.myTurn() && !G.pend && !SIMPLE.pending && !SIMPLE.round && !SIMPLE.qb && !document.querySelector('#sscene.on') && (G.phase === 'act' || G.phase === 'company')); } catch (e) { return false; } };
T2.okBest = function (k) {
  if (k === 'fate') return T2.fateOk();   // the pulse must sit on something that is a target right now
  var tg = T2.tg; if (!k) return false; if (k === 'cup') return !!tg.cup; if (k === 'hd') return !!(T2.huntNow() && T2.huntN() < T2.huntRange()[1]); if (k === 'wb2') return !!(T2.huntNow() && T2.huntN() > T2.huntRange()[0]); if (k === 'bdice') return !!tg.bdice; if (k === 'wbox') return !!tg.wbox;
  if (k.indexOf('r:') === 0) return !!tg.r[k.slice(2)]; if (k === 'relic') return !!tg.relic; if (k === 'dish' || k === 'die') return !!(tg.dish || tg.die);
  if (k.indexOf('deck') === 0) return !!tg.deck[k.slice(4)]; if (k.indexOf('card') === 0) return !!tg.card[k.slice(4)]; if (k.indexOf('nat') === 0) return !!tg.nat[k.slice(3)];
  if (k.indexOf('watch') === 0) return !!tg.watch[k.slice(5)]; if (k.indexOf('btok') === 0) return tg.btok.some(function (o) { return 'btok' + o.m.t === k; });
  if (k === 'taint') return !!tg.taint; if (k === 'road') return !!tg.road; if (k === 'seat') return !!tg.seat;
  if (k.indexOf('die') === 0) { var i = +k.slice(3); return T2.sel < 0 && !T2.lamp && G.phase === 'act' && !G.pend && !G.used[T2.me()][i] && T2.faceInPlay(G.dice[T2.me()][i]) && validMoves(G).some(function (m) { return m.t === 'die' && m.i === i && m.a !== 'skip' && T2.inPlayMove(m); }); }
  if (k === 'lamp') return T2.sel < 0 && !T2.lamp && SIMPLE.lampsOn(T2.myTurn());
  return false;
};
T2.anyTarget = function () {   // no suggestion fits: the first thing that can be touched
  var tg = T2.tg, me = T2.me(); if (!tg) return '';
  if (tg.cup) return 'cup'; if (tg.bdice) return 'bdice'; if (tg.wbox) return 'wbox'; if (tg.btok.length) return 'btok' + tg.btok[0].m.t;
  var rs = Object.keys(tg.r); if (tg.relic) return 'relic'; if (rs.length) return 'r:' + rs[0];
  var c = Object.keys(tg.card)[0]; if (c) return 'card' + c; var d = Object.keys(tg.deck)[0]; if (d) return 'deck' + d; var n = Object.keys(tg.nat)[0]; if (n) return 'nat' + n;
  var w = Object.keys(tg.watch)[0]; if (w) return 'watch' + w; if (tg.taint) return 'taint'; if (tg.road) return 'road'; if (tg.dish || tg.die) return 'dish';
  if (T2.myTurn() && G.phase === 'act' && !G.pend && T2.sel < 0 && !T2.lamp) { var ms = validMoves(G), i = (G.dice[me] || []).findIndex(function (f, k) { return !G.used[me][k] && T2.faceInPlay(f) && ms.some(function (m) { return m.t === 'die' && m.i === k && m.a !== 'skip' && T2.inPlayMove(m); }); }); if (i >= 0) return 'die' + i; }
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
  if (/done|cancel|eskip/.test(m.t)) return 'die'; if (m.t === 'road') return 'road'; if (m.t === 'pass') return 'seat'; if (m.n && (m.t === 'ewake' || m.t === 'epol')) return 'r:' + T2.capOf(m.n); if (m.t === 'discard') return 'card' + m.c; if (T2.BTOK[m.t]) return 'btok' + m.t; if (m.t === 'hunt') { var hn = T2.huntN(); return hn < m.n ? 'hd' : hn > m.n ? 'wb2' : 'cup'; }
  return '';
};
// glows on the board (in the map svg, under the camera): gold = go here, red = attack, faint = a piece you can lift; out-of-play veil
T2.board = function () {
  var L = TB.layer('t2L', 'dyn'); if (!L) return; var tg = T2.tg, h = '', bestR = (T2.bestTarget || '').indexOf('r:') === 0 ? T2.bestTarget.slice(2) : '';
  var poly = function (rid) { var r = REG[rid]; return r && r.poly ? 'M' + r.poly.map(function (q) { return q[0] + ',' + q[1]; }).join('L') + 'Z' : ''; };
  if (T2.small() && !G.win) { var on = T2.inPlay(); REGIONS.forEach(function (r) { if (!on[r.id]) h += '<path class="t2veil" d="' + poly(r.id) + '"/>'; }); }
  T2.goals().forEach(function (o) { var r = REG[o.rid]; if (!r) return; h += '<g class="t2obj' + (o.ok ? ' ok' : '') + '" data-tap="goal:' + o.rid + '" pointer-events="all" transform="translate(' + r.x + ',' + (r.y - 50) + ') scale(1.25)"><path class="pole" d="M-3 40V-34"/><path class="flag" d="M0 -34 L46 -22 L0 -6Z"/><circle class="base" cy="40" r="16"/></g>'; });
  if (tg.home) h += '<path class="t2g home" d="' + poly(tg.home) + '"/>';
  Object.keys(tg.r).forEach(function (rid) { var k = tg.r[rid].some(function (x) { return x.kind === 'atk'; }) ? 'atk' : tg.r[rid].some(function (x) { return x.kind === 'from'; }) ? 'from' : 'go'; h += '<path class="t2g ' + k + (rid === bestR ? ' pulse' : '') + '" data-tap="r:' + rid + '" pointer-events="all" d="' + poly(rid) + '"/>'; });
  if (L._h !== h) { L._h = h; L.innerHTML = h; }
  var bB = G.pend && G.pend.h === 'battle' ? G.pend.d.to : (SIMPLE.roundNow && SIMPLE.roundNow() ? SIMPLE.roundNow().to : null);
  var RL = TB.layer('t2R'), now = Date.now(), rh = '', fs = Math.round(Math.max(18, Math.min(60, 15 / (MV.k || .5)))), nm = function (r) { var n = REG[r].n, w = Math.round(n.length * fs * .56 + fs * .8); return '<g aria-hidden="true"><rect class="t2rp" x="' + (-w / 2) + '" y="' + 90 + '" width="' + w + '" height="' + Math.round(fs * 1.35) + '" rx="' + Math.round(fs * .3) + '"/><text class="t2rn" y="' + Math.round(90 + fs * 1.02) + '" font-size="' + fs + '">' + T2.esc(n) + '</text></g>'; };
   // what just changed: a pulsing gold ring for 2 s (own layer, so other glows never restart it)
  if (RL) { Object.keys(T2.rings).forEach(function (r) { if (T2.rings[r] < now || !REG[r]) { delete T2.rings[r]; return; } rh += '<g class="t2ring" data-r="' + r + '" transform="translate(' + REG[r].x + ',' + REG[r].y + ')"><circle r="66"/></g>'; }); if (RL._h !== rh) { RL._h = rh; RL.innerHTML = rh; } }
  var co = document.getElementById('company'); if (co) { co.classList.toggle('t2tgt', !!tg.relic); co.classList.toggle('t2pulse', T2.bestTarget === 'relic'); }
  document.body.classList.toggle('t2pick', Object.keys(tg.r).length > 0);
};
T2.goals = function () {   // the chapter's goal places: an objective flag stands on each (blue = yours now, red = not yet / lost)
  var out = [], seen = {}; try { var gi = TB.goalInfo(G); (gi && gi.marks || []).forEach(function (m) { if (m.rid && !seen[m.rid]) { seen[m.rid] = 1; out.push({ rid: m.rid, ok: !!m.ok }); } }); } catch (e) { }
  (G.scn && G.scn.goal && G.scn.goal.rids || []).forEach(function (r) { if (!seen[r] && REG[r]) { seen[r] = 1; out.push({ rid: r, ok: controller(G, r) === T2.me() }); } });
  var rv = T2.me() === 'D' ? 'G' : 'D'; out.forEach(function (o) { if (o.ok) try { o.threat = adj(o.rid).some(function (x) { return !!armyAt(G, x, rv); }); } catch (e) { } });   // an enemy army next door: the flag's ring pulses red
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
// ---------------------------------------------------------------- a battle of mine is played in one large scene: both armies, the walls, the odds, my cards, my throw
T2.sceneB = function (B, R) {   // the battle on the table as {as, ds, from, to, siege, sortie}; before the first round the engine has none yet
  if (B) return B; if (!R || !REG[R.to]) return null; var from = R.from || R.to, st = from === R.to, my = st && inAt(G, R.to) && armySide(G.IN[R.to]) === R.as;
  return { as: R.as, ds: other(R.as), from: from, to: R.to, siege: st && !my, sortie: st && my, round: R.B ? R.B.round : 1, stage: '' };
};
T2.figs = function (side, a, dead, flip) {   // one figure per troop, the fallen lie down
  var P = TB.pieces(side, a || {}).all, u = P.filter(function (f) { return f.k !== 'lead'; }).length, max = PH.wide() ? 10 : 8, show = P.slice(-max), n = show.length, per = Math.ceil(n / (n > 5 ? 2 : 1)) || 1, W = Math.max(3, per) * 46 + 14, h = '';
  show.forEach(function (f, i) { var two = n > 5, row = two ? Math.floor(i / per) : 0, x = 28 + (i % per) * 46 + (row ? 10 : 0), y = two && !row ? 70 : two ? 134 : 78, fell = i >= n - dead; h += '<g transform="translate(' + (flip ? W - x : x) + ',' + y + ')' + (flip ? ' scale(-1,1)' : '') + '"><g class="bf' + (fell ? ' fell' : '') + '"><use href="#fg-' + f.t + '" style="color:' + f.c + '"/>' + (f.k === 'elite' ? '<path d="M-5,-62l5,-7l5,7l-5,5z" fill="#ffcf3f" stroke="#1b130c"/>' : '') + '</g></g>'; });
  return '<svg class="bfigs" viewBox="0 0 ' + W + ' ' + (n > 5 ? 144 : 88) + '" aria-hidden="true">' + h + '</svg>' + (P.length > max ? '<i class="bmore">and ' + (P.length - max) + ' more</i>' : '');
};
T2.BSAY = { cont: function (B, o) { return 'Wins ' + o + ' in 100 from here'; }, cease: function () { return 'Your army stays where it is'; }, stand: function () { return 'Another round in the open'; }, walls: function () { return 'Then only a 6 hits you'; }, field: function () { return 'They hit on 5 or 6'; }, extend: function () { return 'One cataphract steps down for it'; }, stop: function () { return 'The city stays shut in'; }, stay: function () { return 'Your army keeps its place'; },
  adv: function (B) { var v = VP[REG[B.to].set], e = B.from !== B.to && REG[B.from].set && controller(G, B.from) === T2.me() ? '. ' + rn(B.from) + ' is left empty' : ''; var ia = inAt(G, B.to); return (ia && armySide(ia) !== T2.me() ? 'Shut them in behind their walls' : ia ? 'Join your garrison there' : v && controller(G, B.to) !== T2.me() ? 'Take it: ' + v + (v === 1 ? ' point' : ' points') : 'Your army moves there') + e; } };
T2.BWORD = { cont: 'Press on', cease: 'Call it off', stand: 'Stand', walls: 'Behind the walls', field: 'Fight in the open', extend: 'Storm again', stop: 'Hold the siege', stay: 'Stay outside', adv: 'March in' };
T2.scene = function (el, B0, R) {
  var B = window.PH && PH.on && !(window.FG && FG.on()) ? T2.sceneB(B0, R) : null, me = T2.me(); if (!B || B.as !== me && B.ds !== me || G.win && !DIR.cur || !DIR.on()) { T2.bs = null; return false; }
  var hold = R && R.hold, ask = !hold && T2.myTurn() && !SIMPLE.pending && !DIR.cur && B0, L = hold ? null : R ? R.B : B0 && B0.last && B0.round > 0 ? B0.last : null; if (!R && !ask) { T2.bs = null; return false; }
  var shut = B0 && B0.stage === 'advance' && inAt(G, B.to) && armySide(G.IN[B.to]) === B.ds, ar = bArmies(G, B), cp = function (a) { return JSON.parse(JSON.stringify(a || {})); }, rk = L ? B.to + L.round + L.ra.r.join('') + '/' + L.rd.r.join('') : '', S = T2.bs;
  if (shut) ar = { att: ar.att, def: G.IN[B.to] };
  if (!S || S.to !== B.to) S = T2.bs = { to: B.to, A: cp(ar.att), D: cp(ar.def) };
  if (R && !hold && S.rk !== rk) { S.rk = rk; if (window.DIR && DIR.bprev || !S.A) { S.A = cp(ar.att); S.D = cp(ar.def); } } else if (ask || hold) { S.A = cp(ar.att); S.D = cp(ar.def); }
  var done = R && !hold && !(window.DIR && DIR.bprev), fa = done ? L.takenA || 0 : 0, fd = done ? L.takenD || 0 : 0, r = REG[B.to], own = controller(G, B.to), v = VP[r.set], wall = r.set && r.set !== 'town' && (own === B.ds || B.siege);
  var p = null, ok = units(S.A) && units(S.D) && units(ar.att) && units(ar.def) && !(ask && /^(advance|cas)$/.test(B.stage)); if (ok && (ask || hold)) { var pk = G.log.length + B.stage + units(ar.att) + units(ar.def); if (S.pk !== pk) { S.pk = pk; S.p = Math.round(WAR.here(G, B).p * 100); } p = Math.max(1, Math.min(99, B.as === me ? S.p : 100 - S.p)); }
  var army = function (side, a, dead, att) { var n = units(a), ns = natsIn(a).map(function (x) { return NATIONS[x].short; }).join(', '); return '<div class="bs ' + (att ? 'l' : 'rt') + ' ' + side.toLowerCase() + '"><p><b>' + (side === me ? 'You' : T2.rival()) + '</b> <em>' + (att ? 'attack' : B.siege || shut ? 'behind the walls' : 'defend') + '</em></p><div class="bfield' + (wall && !att ? ' wall' + (B.siege || shut ? ' in' : '') : '') + '">' + T2.figs(side, a, dead, !att) + '</div><p class="bn"><strong>' + Math.max(0, n - dead) + '</strong> ' + (n - dead === 1 ? 'troop' : 'troops') + (dead ? ' <u>' + dead + ' fell</u>' : '') + '<small>' + T2.esc(ns) + '</small></p></div>'; };
  var row = function (x, side) { var hits = x.r.filter(function (q) { return q !== 1 && q >= x.need; }).length; return '<b class="bwho">' + (side === me ? 'You' : T2.rival()) + ' <em>' + x.need + (x.need < 6 ? ' or 6 hits' : ' hits').replace('5 or 6', 'or 6') + '</em></b><span class="bdd">' + x.r.map(function (q, k) { return T2.pips(q, (side === 'D' ? 'd' : 'g') + (q !== 1 && q >= x.need ? ' hit' : ' miss'), 'style="--k:' + k + '"'); }).join('') + '</span><span class="bhits">' + (hits ? hits + (hits === 1 ? ' hit' : ' hits') : 'No hit') + '</span>'; };
  var mid = B.stage === 'advance' ? '<p class="bwait big">' + (shut ? 'They fell back behind the walls. ' + units(G.IN[B.to]) + (units(G.IN[B.to]) === 1 ? ' troop holds' : ' troops hold') + ' out.' : B.as === me ? 'The field is yours.' : 'The field is theirs.') + '</p>' : L ? '<div class="bdr a">' + row(L.ra, B.as) + '</div><div class="bdr d">' + row(L.rd, B.ds) + '</div>' : '<p class="bwait">Each troop throws a die, five at most.' + (wall && !B.sortie ? ' The walls help: ' + (B.siege || r.set === 'strong' ? B.siege ? 'the attacker needs a 6.' : 'the defender can fall back behind them.' : 'the attacker needs a 6 at first.') : ' 5 or 6 hits.') + '</p>';
  var odds = p == null ? '' : '<p class="bodds">' + (B.siege ? (B.as === me ? 'This storm takes it ' + p : 'This storm breaks in ' + (100 - p)) : 'You win ' + p) + ' in 100</p>', tg = T2.tg || {}, act = [], cs = '';
  if (ask) {
    Object.keys(tg.card || {}).forEach(function (c) { var i = window.CARDART && CARDART[c] && CARDIMG[CARDART[c]]; cs += '<button type="button" class="bcd" data-bc="' + c + '"><i' + (i ? ' style="background-image:url(' + i + ')"' : '') + '></i><b>' + T2.esc(CARD[c].cb.t) + '</b><em>' + T2.esc(CARD[c].cb.text) + '</em></button>'; });
    (tg.btok || []).forEach(function (o) { var t = o.m.t; act.push({ t: T2.BWORD[t] || o.w, s: T2.BSAY[t] ? T2.BSAY[t](B, p) : o.s || '', go: function () { T2.play(o.m); }, gold: /^(cont|adv|extend)$/.test(t) }); });
    if (tg.bdice) act.push({ t: tg.bdice.cont ? 'Go on' : 'Throw your dice', s: cs ? 'Without a card' : '', gold: 1, go: function () { if (tg.bdice.cont) SIMPLE.act('cont'); else T2.play(tg.bdice.m); } });
    if (B.stage === 'retreat' && Object.keys(tg.r || {}).length) cs += '<p class="bret">Or tap a lit place on the map to fall back to it.</p>';
  } else if (hold) act.push({ t: 'Throw your dice', s: '', gold: 1 });
  else if (SIMPLE.pending === 'round' && !DIR.busy()) { act.push({ t: 'Go on', s: '', gold: 1, go: function () { SIMPLE.act('cont'); } }); var R0 = SIMPLE.round; clearTimeout(T2.goT); T2.goT = setTimeout(function () { if (SIMPLE.pending === 'round' && SIMPLE.round === R0 && !DIR.busy()) SIMPLE.act('cont'); }, 1500); }   // both rolls were shown already: the scene closes by itself
  var side = ask && B.stage === 'retreat' && Object.keys(tg.r || {}).length, h = '<div class="bscene' + (L ? ' rolled' : '') + '"><header><b>' + T2.esc(rn(B.to)) + '</b>' + (v ? '<span>' + (own === me ? 'your ' : '') + v + (v === 1 ? ' point' : ' points') + (own === me ? ' at stake' : ' to win') + '</span>' : '') + '<em>Round ' + Math.max(1, L ? L.round : (B.round || 0) + (hold ? 0 : 1)) + '</em></header>' + army(B.as, S.A, fa, 1) + '<div class="bmid" id="t2bdice">' + odds + mid + '</div>' + army(B.ds, S.D, fd, 0)
    + (cs ? '<div class="bcds">' + cs + '</div>' : '') + (act.length ? '<div class="bact">' + act.map(function (x, k) { return '<button type="button" class="bbt' + (x.gold ? ' gold' : '') + '" data-ba="' + k + '"><b>' + T2.esc(x.t) + '</b>' + (x.s ? '<em>' + T2.esc(x.s) + '</em>' : '') + '</button>'; }).join('') + '</div>' : '') + '</div>';
  document.body.classList.toggle('bsc', true); el.classList.add('on'); el.classList.remove('hunt', 'fresh'); el.classList.toggle('side', !!side); if (!R || hold) el.classList.remove('dirb', 'b1', 'b2', 'b3', 'b4');
  if (el._sh !== h || !el.querySelector('.bscene')) { el._sh = h; el.innerHTML = h; }
  el.querySelectorAll('[data-ba]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); if (DIR.busy()) return; var x = act[+b.getAttribute('data-ba')]; if (x.go) x.go(); }; });
  el.querySelectorAll('[data-bc]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); if (DIR.busy()) return; T2.play(tg.card[b.getAttribute('data-bc')].m); }; });
  if (!el._bs) { el._bs = 1; ['pointerdown', 'pointerup', 'click', 'touchstart'].forEach(function (k) { el.addEventListener(k, function (e) { if (el.querySelector('.bscene')) e.stopPropagation(); }); }); }
  T2.bkey = 'scene'; T2.placeScene(el); return true;
};
T2.placeScene = function (el) {   // over the middle of the map (phone: just above my edge); beside the lit places while I may fall back
  var f = function () { if (!el.querySelector('.bscene')) return; var V = PH.view(), w = el.offsetWidth, h = el.offsetHeight, s = el.classList.contains('side'); el.style.left = Math.round(s ? V.l + 6 : V.l + (V.w - w) / 2) + 'px'; el.style.top = Math.round(s ? V.t + 6 : PH.wide() ? V.t + Math.max(6, (V.h - h) / 2) : Math.max(V.t + 4, V.b - h - 6)) + 'px'; }; f(); requestAnimationFrame(f);
};
// ---------------------------------------------------------------- the battle tray beside the contested region
T2.battle = function () {
  var el = document.getElementById('t2bt'), B = G.pend && G.pend.h === 'battle' ? G.pend.d : null, R = SIMPLE.roundNow ? SIMPLE.roundNow() : null, tg = T2.tg;
  var to = B ? B.to : R ? R.to : null, H = SIMPLE.pending === 'hunt' && SIMPLE.hunt ? SIMPLE.hunt.e : null;
  if (!to && H && REG[G.F.loc]) return T2.huntTray(el, H);
  if (T2.scene(el, B, R)) return; document.body.classList.remove('bsc');
  if (!to || !REG[to]) { el.className = ''; el.innerHTML = ''; T2.bkey = ''; return; }
  var me = T2.me(), last = R ? R.B : (B && B.last && B.round > 0 ? B.last : null), as = B ? B.as : R.as;
  var row = function (r, side, att) { if (!r) return ''; var hits = r.r.filter(function (v) { return v >= r.need; }).length;
    return '<b class="bwho">' + (side === me ? 'You' : T2.rival()) + ' <em>' + r.need + (r.need < 6 ? ' or more hits' : ' hits') + '</em></b><span class="bdd">' + r.r.map(function (v, k) { return T2.pips(v, (side === 'D' ? 'd' : 'g') + (v >= r.need ? ' hit' : ' miss'), 'style="--k:' + k + '"'); }).join('')
      + '</span><span class="bhits">' + (hits ? hits + (hits === 1 ? ' hit' : ' hits') : 'No hit') + '</span>'; };
  if (!last || window.DIR && !DIR.cur && T2.myTurn() && !SIMPLE.pending) { el.className = ''; el.innerHTML = ''; T2.bkey = ''; return; }   // nothing rolled yet: no tray of made-up dice
  var key = to + ':' + (last ? last.round + ':' + last.ra.r.join('') + last.rd.r.join('') : 'x');
  var dd = last ? '<div class="bdr a">' + row(last.ra, as, 1) + '</div><div class="bdr d">' + row(last.rd, as === 'D' ? 'G' : 'D', 0) + '</div>' + (last.takenA != null ? '<div class="bres">' + T2.lossTok(as, last.takenA) + T2.lossTok(as === 'D' ? 'G' : 'D', last.takenD) + '</div>' : '') : '';
  var toks = tg && tg.btok && tg.btok.length && B ? '<div class="btoks">' + tg.btok.map(function (o, k) { return '<span class="t2tok' + (T2.bestTarget === 'btok' + o.m.t ? ' pulse' : '') + '" data-bt="' + k + '" role="button" tabindex="0">' + ico(o.ico, '#2a1a05', 18) + '<b>' + o.w + '</b></span>'; }).join('') + '</div>' : '';
  var live = (tg && (tg.bdice)) ? ' tgt' + (T2.bestTarget === 'bdice' ? ' pulse' : '') : '';
  el.className = 'on' + (T2.bkey !== key && last && T2.fx() ? ' fresh' : '') + (B && B.stage === 'retreat' && T2.myTurn() ? ' thru' : '');   // choosing a retreat: the tray lets taps (and the glow) through to the regions under it
  el.innerHTML = '<div class="btray' + live + '" id="t2bdice" role="button" tabindex="0" aria-label="Battle dice at ' + T2.esc(rn(to)) + '">' + dd + '</div>' + toks;
  if (T2.bkey !== key && last) { T2.sfx('rattle'); T2.bkey = key; }
  T2.place(el, to);
};
T2.bagHeld = function () { var h = SIMPLE.pending === 'hunt' && SIMPLE.hunt; return !!(h && h.t && !h.drawn && T2.me() === 'D' && !(window.FG && FG.on()) && T2.active()); };   // the Watch found my relic: the tile lies in the bag until I draw it
T2.bagDraw = function () { SIMPLE.hunt.drawn = 1; T2.sfx('card'); try { buzz(20); } catch (e) { } T2.bkey = ''; render(); };
T2.bagHtml = function () {
  var h = SIMPLE.hunt, t = h.t, n = h.bag; if (T2.bagHeld()) return '<button type="button" class="bagtile" id="t2bag"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M42,34C10,52 6,112 34,114H88C114,112 110,52 78,34Z" fill="#7b5a34" stroke="#24140a" stroke-width="4"/><path d="M40,34Q60,44 80,34L88,14Q74,22 60,14Q46,22 32,14Z" fill="#94703f" stroke="#24140a" stroke-width="4"/><path d="M38,35Q60,48 82,35" fill="none" stroke="#ffd76a" stroke-width="6"/><path d="M30,70Q34,56 44,50M88,64Q92,82 86,98" fill="none" stroke="#5d4122" stroke-width="4"/></svg><b>Draw a tile</b><em>' + n[0] + ' tiles in the bag, ' + n[1] + (n[1] === 1 ? ' deals 3' : ' deal 3') + '</em></button>';
  var d = h.dmg, seen = t.r && !G.F.hid || G.pend && G.pend.h === 'damage' && G.pend.d.reveal, w = d > 0 ? T2.num(d) + ' corruption' : d < 0 ? 'heals ' + T2.num(-d) : 'nothing';
  return '<div class="btile' + (d >= 3 ? ' bad' : d <= 0 ? ' ok' : '') + '"><span>' + (t.v === 'eye' ? ico('eye', '#8a1f16', 58) : t.v === 'die' ? '?' : t.v) + '</span><b>' + DIR.up(w) + (seen ? ', and they saw you' : d > 0 ? '' : '. The road is quiet') + '</b>' + (t.sp ? '<em>' + T2.esc(tileName(t).replace(' + reveal', '')) + '</em>' : t.v === 'eye' ? '<em>The eye counts every hit</em>' : '') + '</div>';
};
T2.huntTray = function (el, H) {   // the Watch rolls beside the relic: eyes that hit are lit, the corruption it costs below
  var hits = H.rolls.filter(function (v) { return v >= H.need; }).length, dmg = (SIMPLE.hunt && SIMPLE.hunt.dmg) || 0, key = 'h' + G.log.length + H.rolls.join('');
  var row = '<b class="bwho">The Watch <em>' + H.need + (H.need < 6 ? ' or more finds it' : ' finds it') + '</em></b><span class="bdd">' + H.rolls.map(function (v, k) { return T2.pips(v, 'g' + (v >= H.need ? ' hit' : ' miss'), 'style="--k:' + k + '"'); }).join('');
  row += '</span>'; var res = '<div class="bres"><span class="bloss d">' + (hits ? dmg > 0 ? 'Found: +' + dmg + ' corruption' : 'Found, but no corruption' : 'The relic stays hidden') + '</span></div>';
  var bag = SIMPLE.hunt && SIMPLE.hunt.t && T2.me() === 'D' && !FG.on() && hits + (H.road ? 1 : 0) > 0; if (bag) { res = T2.bagHtml(); if (H.road) row = ''; }
  el.className = 'on hunt' + (bag ? ' hasbag' : '') + (T2.bkey !== key && T2.fx() ? ' fresh' : '');
  el.innerHTML = '<div class="btray' + (T2.tg && T2.tg.wbox ? ' tgt' + (T2.bestTarget === 'wbox' ? ' pulse' : '') : '') + '" id="t2bdice" role="button" tabindex="0" aria-label="The Watch dice">' + (row ? '<div class="bdr">' + row + '</div>' : '') + res + '</div>';
  if (T2.bkey !== key) { T2.sfx('rattle'); T2.bkey = key; }
  T2.place(el, FG.on() ? STAGES.at(G) : G.F.loc);
};
T2.lossTok = function (side, n) { return '<span class="bloss ' + (side === 'D' ? 'd' : 'g') + '">' + (side === T2.me() ? 'You lose ' : T2.rival() + ' loses ') + (n || 'none') + '</span>'; };
T2.place = function (el, rid) {   // beside the region, inside the board, never covering it
  var g = document.getElementById('rg-' + rid), b = document.getElementById('board'); if (!g || !b) return;
  var q = g.getBoundingClientRect(), bb = b.getBoundingClientRect(), w = el.offsetWidth || 150, hh = el.offsetHeight || 90;
  var x = q.right - bb.left + 6, y = q.top - bb.top + q.height / 2 - hh / 2;
  if (x + w > bb.width - 4) x = q.left - bb.left - w - 6;
  if (x < 4) { x = Math.max(4, Math.min(bb.width - w - 4, q.left - bb.left + q.width / 2 - w / 2)); y = q.bottom - bb.top + 6; if (y + hh > bb.height - 4) y = q.top - bb.top - hh - 6; }
  el.style.left = Math.round(Math.max(4, Math.min(bb.width - w - 4, x))) + 'px'; el.style.top = Math.round(Math.max(4, Math.min(bb.height - hh - 4, y))) + 'px';
};
// ---------------------------------------------------------------- teaching: a ghost hand shows the move (chapters 1-2, first turn)
T2.elOf = function (bt) {   // the table object that holds a target key
  if (!bt) return null;
  if (bt.indexOf('die') === 0 && bt !== 'die') return document.querySelector('#t2tray .t2d[data-i="' + bt.slice(3) + '"]');
  if (bt.indexOf('r:') === 0) return document.getElementById('rg-' + bt.slice(2));
  if (bt === 'hd') return document.querySelector('#t2tray .t2hd'); if (bt === 'wb2') return document.getElementById('t2wbox');
  if (bt === 'relic' && G.phase === 'company') return document.querySelector('#twActs .gold');
  var m = { relic: '#company', dish: '#t2dish', die: '#t2dish', cup: SIMPLE.pending === 'roll' ? '#t2roll' : '#t2cup', seat: '#t2dish', fate: '#t2fate', road: '#t2road', taint: '#t2corr', bdice: '#t2bdice', wbox: '#t2bdice', lamp: '#t2tray [data-lamp]' }[bt];
  if (m) return document.querySelector(m);
  if (bt.indexOf('card') === 0) return document.querySelector('#t2tray .t2card[data-c="' + bt.slice(4) + '"]');
  if (bt.indexOf('deck') === 0) return document.querySelector('.t2deck[data-d="' + bt.slice(4) + '"]');
  if (bt.indexOf('watch') === 0) return document.querySelector('[data-wn="' + bt.slice(5) + '"]');
  if (bt.indexOf('btok') === 0) return document.querySelector('.t2tok.pulse');
  if (bt === 'split') return document.querySelector('[data-sp="0"]');
  return null;
};
T2.dropEl = function (m) {   // where a die move is dropped on the table (the ghost hand's drag demonstration)
  if (!m || m.t !== 'die') return null; var a = m.a, me = T2.me(), id = function (r) { return r && document.getElementById('rg-' + r); };
  if (a === 'cmove' || a === 'chide' || a === 'csep') { var co = document.getElementById('company'); return co && (co.querySelector('circle') || co); }
  if (a === 'skip') return document.getElementById('t2dish'); if (a === 'draw') return document.querySelector('.t2deck[data-d="' + m.d.slice(1) + '"]'); if (a === 'card') return document.querySelector('#t2tray .t2card[data-c="' + m.c + '"]');
  if (a === 'dip') return id(T2.capOf(m.n)); if (a === 'recruit') return id(recruitSpots(G, me, 'r').concat(recruitSpots(G, me, 'e'))[0]);
  if (a === 'amove') return id(armiesOf(G, me).filter(function (r) { return moveArmyTargets(G, me, r).length; })[0]);
  return id(m.from || m.to);
};
T2.ghost = function () {   // teaching: a ghost hand shows the move (chapters 1-3, or 'Show me' from the Rules icon)
  var g = document.getElementById('t2ghost'); if (!g) return;
  var on = T2.fx() && T2.myTurn() && !!T2.bestTarget && (T2.chap() <= 3 || T2.showMe > Date.now()) && !document.getElementById('t2zoom');
  var src = on ? T2.elOf(T2.bestTarget) : null; if (src && src.id === 'company') src = src.querySelector('circle') || src;
  if (!src) { g.className = ''; return; }
  var q = src.getBoundingClientRect(), k = T2.bestTarget + G.log.length; if (!q.width && !q.height) { g.className = ''; return; }
  g.style.left = (q.left + q.width / 2) + 'px'; g.style.top = (q.top + q.height / 2) + 'px';
  if (g._k !== k) { g._k = k; g.className = ''; void g.offsetWidth; }
  var dst = T2.bestTarget.indexOf('die') === 0 && T2.bestTarget !== 'die' ? T2.dropEl(T2.bestM) : null, dq = dst && dst.getBoundingClientRect();   // a die to use: the hand carries it to where it goes
  if (dq && dq.width) { g.style.setProperty('--dx', (dq.left + dq.width / 2 - q.left - q.width / 2) + 'px'); g.style.setProperty('--dy', (dq.top + dq.height / 2 - q.top - q.height / 2) + 'px'); g.className = 'on drag'; }
  else g.className = 'on';
  g.innerHTML = '<svg viewBox="0 0 64 64"><path d="M22 60c-4-6-12-16-12-22 0-3 3-4 5-2l5 5V12c0-3 2-5 4-5s4 2 4 5v16c0-3 2-4 4-4s4 1 4 4v2c0-3 2-4 4-4s4 1 4 4v2c0-2 2-3 3.5-3S50 31 50 33v12c0 7-3 11-6 15z" fill="#fff8e6" stroke="#2a1a05" stroke-width="2.5"/></svg>';
};
// ---------------------------------------------------------------- card zoom (the only overlay allowed besides windows)
T2.zoom = function (html, onPlay) {
  T2.zoomClose(); var z = document.createElement('div'); z.id = 't2zoom'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', 'Card');
  z.innerHTML = '<div class="zc' + (onPlay ? ' play' : '') + '">' + html + '</div><button type="button" class="zx" aria-label="Close">&times;</button>';
  document.body.appendChild(z);
  z.onclick = function (ev) { var c = ev.target.closest('.zc'); if (c && onPlay) { onPlay(); return; } if (!c || ev.target.closest('.zx')) { if (window.PH) PH.zx = PH.st; T2.zoomClose(); } };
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
  var f = G.dice[side][i], why = '';
  if (side === T2.me()) { var ok = T2.myTurn() && G.phase === 'act' && !G.pend && !SIMPLE.pending;
    if (G.used[side][i]) why = 'Already used this turn.'; else if (!T2.faceInPlay(f)) why = 'Not used in this chapter yet: it is set aside by itself.'; else if (!ok) why = T2.myTurn() ? 'Finish the current move first.' : 'Wait for your turn.';
    else if (!validMoves(G).some(function (m) { return m.t === 'die' && m.i === i && m.a !== 'skip' && T2.inPlayMove(m); })) why = 'Nothing it can do right now: tap Done to set it aside.'; }
  T2.zoom('<div class="scard dz">' + T2.dieHtml(f, 'big', '', 54) + '<h3>' + T2.esc(DICE.word(f)) + ' die</h3><p>' + T2.esc(DICE.use(side, f)) + '</p>' + (why ? '<p class="why">' + why + '</p>' : '') + '</div>', null);
};
// ---------------------------------------------------------------- input
T2.wireDom = function () {
  var tray = document.getElementById('t2tray'), rim = document.getElementById('t2rim'), bt = document.getElementById('t2bt'), mat = document.getElementById('t2mat');
  var lp = function (el, fn) { var t = null; el.addEventListener('pointerdown', function () { t = setTimeout(function () { if (!el.isConnected || (T2.drag && T2.drag.on)) { t = null; return; } t = 'done'; fn(); }, 520); });   /* a drag is not a long-press */ el.addEventListener('pointerup', function (e) { if (t === 'done') { e.preventDefault(); e.stopPropagation(); el._lp = Date.now(); } else clearTimeout(t); t = null; }); el.addEventListener('pointerleave', function () { if (t !== 'done') clearTimeout(t); t = null; }); };
  var tap = function (el, fn) { var go = function (e) { if (el._lp && Date.now() - el._lp < 400) return; if (el._t && Date.now() - el._t < 450) return; el._t = Date.now(); e.stopPropagation(); fn(e); };
    el.onclick = go; if (el.closest('#t2bt')) { el.addEventListener('pointerdown', function (e) { el._pd = [e.clientX, e.clientY]; }); el.addEventListener('pointerup', function (e) { var d = el._pd; if (d && Math.abs(e.clientX - d[0]) + Math.abs(e.clientY - d[1]) < 12) go(e); }); } el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(ev); } }; };
  tray.querySelectorAll('.t2d[data-i]').forEach(function (d) { var i = +d.getAttribute('data-i'); tap(d, function () { T2.pickDie(i); }); lp(d, function () { T2.dieZoom(i, T2.me()); }); });
  tray.querySelectorAll('[data-lf]').forEach(function (d) { tap(d, function () { var li = T2.lampDie(), m = validMoves(G).filter(function (x) { return x.t === 'lamp' && x.i === li && x.f === d.getAttribute('data-lf'); })[0]; if (!m) return; T2.play(m); if (TW.mine() && G.dice[T2.me()][li] === m.f) { T2.sel = li; render(); } }); });
  tray.querySelectorAll('[data-lamp]').forEach(function (d) { tap(d, function () { if (!SIMPLE.lampsOn(T2.myTurn())) { T2.shake(d); return; } T2.lamp = !T2.lamp; T2.sfx('lift'); render(); }); });
  tray.querySelectorAll('.t2card[data-c]').forEach(function (d) { tap(d, function () { T2.sfx('card'); T2.cardZoom(d.getAttribute('data-c')); }); });
  tray.querySelectorAll('.t2deck').forEach(function (d) { tap(d, function () { var t = T2.tg && T2.tg.deck[d.getAttribute('data-d')]; if (t) T2.play(t.m); else T2.shake(d); }); });
  tray.querySelectorAll('[data-bt]').forEach(function (d) { tap(d, function () { var o = T2.tg && T2.tg.btok[+d.getAttribute('data-bt')]; if (o) T2.play(o.m); }); });
  var dish = document.getElementById('t2dish'); if (dish) tap(dish, function () { var t = T2.tg && (T2.tg.die || T2.tg.seat || T2.tg.dish); if (t) T2.play(t.m); else T2.shake(dish); });
  var rl = document.getElementById('t2roll'); if (rl) tap(rl, function () { if (T2.tg && T2.tg.cup) { T2.sfx('rattle'); T2.rolling = true; SIMPLE.act('roll'); } else T2.shake(rl); });
  var cup = document.getElementById('t2cup'); if (cup) tap(cup, function () { if (T2.tg && T2.tg.cup && T2.tg.cup.hunt) T2.huntGo(); else if (T2.tg && T2.tg.cup) { T2.sfx('rattle'); T2.rolling = true; SIMPLE.act('roll'); } else T2.shake(cup); });
  tray.querySelectorAll('[data-sp]').forEach(function (d) { tap(d, function () { var m = T2.split && T2.split[+d.getAttribute('data-sp')]; if (m) T2.play(m); else T2.shake(d); }); });
  tray.querySelectorAll('[data-wn]').forEach(function (d) { tap(d, function () { var t = T2.tg && T2.tg.watch[d.getAttribute('data-wn')]; if (t) T2.play(t.m); else T2.shake(d); }); });
  var fa = document.getElementById('t2fate'); if (fa) tap(fa, function () { T2.fateTap = true; T2.fate = false; T2.sfx('card'); if (!ARC.evCard()) { T2.fate = true; render(); } });
  var rd = document.getElementById('t2road'); if (rd) tap(rd, function () { if (T2.tg && T2.tg.road) T2.play(T2.tg.road.m); else { T2.sfx('card'); T2.statusZoom(); } });
  var ta = document.getElementById('t2corr'); if (ta) tap(ta, function () { if (T2.tg && T2.tg.taint) T2.play(T2.tg.taint.m); else { T2.sfx('card'); T2.statusZoom(); } });
  var gl = document.getElementById('t2goal'); if (gl) tap(gl, function () { T2.sfx('card'); T2.statusZoom(); });
  if (mat && !FG.on()) mat.querySelectorAll('#t2say').forEach(function (d) { tap(d, function () { if (window.BOOK) BOOK.open(d.getAttribute('data-pg')); else T2.guideZoom(); }); });
  var bd = document.getElementById('t2bdice'); if (bd) tap(bd, function () { var tg = T2.tg; if (tg && tg.bdice) { if (tg.bdice.cont) SIMPLE.act('cont'); else T2.play(tg.bdice.m); } else if (tg && tg.wbox) SIMPLE.act('cont'); else T2.shake(bd); });
  bt.querySelectorAll('[data-bt]').forEach(function (d) { tap(d, function () { var o = T2.tg && T2.tg.btok[+d.getAttribute('data-bt')]; if (o) T2.play(o.m); }); });
};
T2.wire = function () {
  // map taps: a glowing target acts; the relic figure; anything else opens its inspect card (as before)
  var mt = MV.onTap || onMapTap;
  MV.onTap = function (kind, rid, extra, ev, under) {
    if (!T2.active()) return mt(kind, rid, extra, ev, under);
    if (kind === 'goal') { if (T2.tapRegion(rid)) return; T2.sfx('card'); T2.scenZoom(); return; }
    if ((kind === 'co' || kind === 'c' && G.C[rid] && G.C[rid] === G.F.loc && G.F.road < 0) && T2.tg && T2.tg.relic) { T2.play(T2.tg.relic.m); return; }
    if (kind === 'co' && T2.tg && T2.tg.r[rid]) { T2.tapRegion(rid); return; }
    var r = kind === 'k' ? null : rid;
    if (r && T2.tapRegion(r)) return;
    if (under && under !== r && T2.tapRegion(under)) return;
    if (T2.myTurn() && (T2.sel >= 0 || T2.from || G.pend || T2.lamp || Object.keys((T2.tg || { r: {} }).r).length)) { T2.sfx('knock'); return; }   // mid-move: an off-target tap does nothing (long-press reads a place)
    if (document.querySelector('#t2bt.on')) return;
    return mt(kind, rid, extra, ev, under);
  };
  window.addEventListener('resize', function () { if (T2.active()) { clearTimeout(T2.rfit); T2.rfit = setTimeout(T2.fitAll, 90); } if (T2.active()) setTimeout(function () { var el = document.getElementById('t2bt'), B = G && G.pend && G.pend.h === 'battle' ? G.pend.d : null, R = SIMPLE.roundNow ? SIMPLE.roundNow() : null, to = B ? B.to : R ? R.to : null; if (el && to) T2.place(el, to); }, 60); });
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
    document.querySelectorAll('#dyn .tok').forEach(function (g) { var t = (g.getAttribute('data-tap') || '').split(':'), r = g.getAttribute('data-rid') || t[1]; g.classList.toggle('fx', !!SIMPLE.fx[r] || r === T2.from); g.classList.toggle('t2n', !!T2.from && (r === T2.from || !!(tg.r[r] && tg.r[r].some(function (x) { return x.kind === 'atk'; })))); });   // troop numbers only for the lifted army and what it may attack (long-press reads any)
    if (MV.target) MV.setTarget(null, []);
    SIMPLE.labels();
  };
  SIMPLE.decide = function () {
    if (!T2.active()) return _dec();
    var ms = validMoves(G); if (!ms.length) return { auto: null };
    var p = G.pend, it = T2.intent;
    if (p && it) {
      var sp = ms.filter(function (x) { return x.t === 'mv' && x.from === it.from && x.to === it.to; });
      if (sp.length > 1 && !ms.some(function (x) { return (x.t === 'atk' || x.t === 'eatk') && x.to === it.to; })) { T2.intent = null; T2.split = sp; return { opts: ms.map(function (x) { return { m: x }; }) }; }   // the player picks how many march
      var m = ms.filter(function (x) { return (x.t === 'atk' || x.t === 'eatk') && x.to === it.to && (!x.from || !it.from || x.from === it.from); })[0]
        || ms.filter(function (x) { return (x.t === 'mv' || x.t === 'nz') && x.from === it.from && x.to === it.to; })[0];
      T2.intent = null; if (m) return { auto: m };
    }
    if (p && p.h === 'discard' && !T2.has('cards')) return { auto: AI.move(G, 'hard') };   // no cards on this smaller table: the engine's hand limit sorts itself
    if (p && p.h === 'battle' && !T2.has('cards') && (p.d.stage === 'acard' || p.d.stage === 'dcard')) return { auto: { t: 'bcard', c: null } };
    if (p && p.h === 'battle') { if (ms.length === 1) return { auto: ms[0] }; return { opts: ms.map(function (m) { return { m: m }; }) }; }
    if (G.phase === 'act' && !p) {   // chapters 1-5: dice with no use on this smaller table go back in the box by themselves
      var real = ms.some(function (m) { return (m.t === 'die' && m.a !== 'skip' && T2.inPlayMove(m)) || m.t === 'lamp' && T2.has('lamps'); });
      if (!real) { var sk = ms.filter(function (m) { return m.a === 'skip'; })[0]; if (sk) return { auto: sk }; }   // no die has a use on this table: they go back in the box by themselves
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
  if (window.DICE) { var _dr = DICE.roll; DICE.roll = function () { if (T2.active()) return 0; return _dr.apply(this, arguments); }; }
  if (window.ARC && ARC.evCard) { var _ev = ARC.evCard; ARC.evCard = function () { if (!T2.active() || T2.fateTap) { T2.fateTap = false; return _ev.apply(this, arguments); } if (!T2.fate) { T2.fate = true; T2.sfx('card'); setTimeout(render, 0); } return false; }; }
  var _mf = MV.focus; MV.focus = function () { if (T2.active() && !T2.camOK) return; return _mf.apply(this, arguments); };   // no camera jumps on the table: only the player moves it
  var _ms = MV.setTarget; MV.setTarget = function (rid, rids, pan) { if (T2.active() && !T2.camOK) return _ms.call(this, null, []); return _ms.apply(this, arguments); };
  var _mc = MV.clamp; MV.clamp = function () { var want = MV.ty; _mc.apply(this, arguments); if (T2.topExtra && want > MV.ty) MV.ty = Math.min(want, MV.ty + T2.topExtra);   /* N1: room above the map for the relic's ? marker */ var wc = T2.wholeCam, bd = document.getElementById('board'); if (wc && bd && MV.k < wc.k * 1.1 && bd.clientWidth === wc.w && bd.clientHeight === wc.h) { MV.k = wc.k; MV.tx = wc.tx; MV.ty = wc.ty; } if (T2.active() && T2.view === 'all' && T2.fitted && !T2.inKeep) { T2.inKeep = true; try { T2.keepIn(); } finally { T2.inKeep = false; } } };
  if (window.TB && TB.ANG) { var _ang = TB.ANG; TB.ANG = function () { return T2.active() ? (innerWidth < 900 ? 14 : 18) : _ang(); }; }
  var _start = startGame; startGame = function (o) { T2.lastSig = null; T2.rings = {}; T2.res = null; T2.last = null; T2.flash = null; T2.showMe = 0; T2.sel = -1; T2.from = null; T2.split = null; T2.lamp = false; T2.as = null; T2.kind = null; T2.recK = null; T2.who = null; T2.cm = null; T2.snap = null; T2.rc = []; T2.fate = false; T2.bkey = ''; T2.fitted = false; T2.view = 'all'; return _start.apply(this, arguments); };
})();
