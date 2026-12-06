/* Gloamwar pacing: the game waits for the player. Each finished rival action is ONE beat: a banner says it in one plain sentence,
   the camera goes there, the change animates (stacks slide, flags rise, clash + shake, taint pulse, lantern glow, cards fly),
   then Continue (Speed: Tap to continue / Slow / Normal / Fast in Menu). "What just happened?" replays the last move.
   Under the fake clock (?fast=1) there are no beats and no motion; reduced motion keeps the beats but drops the motion. */
var PACE = { cur: null, last: null, acc: null, t0: 0, lw: null, won: false, AUTO: { normal: 1600, fast: 950, instant: 450 } };
PACE.mode = function () {
  var v = null; try { v = localStorage.getItem('gw-speed'); } catch (e) { }
  if (v === 'tap') return 'slow';   // old saves: Tap is now Slow
  if (v === 'slow' || v === 'normal' || v === 'fast' || v === 'instant') return v;
  return window.SIMPLE && SIMPLE.chap() > 10 && SIMPLE.chap() < 99 ? 'normal' : 'slow';   // Slow (waits for every tap) for the first 10 chapters
};
PACE.setMode = function (v) { try { localStorage.setItem('gw-speed', v); } catch (e) { } };
PACE.on = function () { return !UI.fast && window.SIMPLE && SIMPLE.active() && !!G; };
PACE.still = function () { try { return UI.fast || document.documentElement.classList.contains('nofx') || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return UI.fast; } };
PACE.ms = function (ms) { return PACE.still() ? 0 : ms; };
// ---------------------------------------------------------------- sentences: one plain line per change, from the names table
function pSide(s) { return s === UI.side ? 'You' : sideName(s); }
PACE.say = function (e) {
  var S = function (s) { return s === UI.side ? 'You' : sideName(s); }, v = function (s, a, b) { return s === UI.side ? a : b; };
  switch (e.k) {
    case 'move': var foe = REG[e.to] && G && (armyAt(G, e.to, other(e.s)) || (inAt(G, e.to) && armySide(G.IN[e.to]) !== e.s)); return S(e.s) + ' ' + v(e.s, 'march', 'marches') + (foe ? ' on ' : ' to ') + rn(e.to);
    case 'capture': return S(e.s) + ' ' + v(e.s, 'take', 'takes') + ' ' + rn(e.rid);
    case 'battle': return S(e.s) + ' ' + v(e.s, 'attack', 'attacks') + ' ' + rn(e.to);
    case 'recruit': return NATIONS[e.nat].n + ' raise troops at ' + rn(e.rid);
    case 'pol': return NATIONS[e.n].n + (G.pol[e.n].s === 0 ? ' go to war' : ' move closer to war');
    case 'card': return S(e.s) + ' ' + v(e.s, 'play', 'plays') + ' ' + CARD[e.c].n;
    case 'hunt': return e.rolls.length ? (e.hits ? 'The hunt finds the lantern' : 'The hunt misses the lantern') : null;
    case 'tile': return e.dmg > 0 ? 'The lantern takes ' + e.dmg + ' danger' : null;
    case 'company': return 'The lantern moves to ' + rn(e.rid);
    case 'rider': return 'A rider flies to ' + rn(e.to);
    case 'char': return CHARS[e.c].short + ' joins at ' + rn(e.rid);
    case 'death': return CHARS[e.c].short + ' falls';
    case 'road': return 'The lantern reaches the Ashen Road';
    case 'reveal': return 'The lantern is revealed';
  }
  return null;
};
var P_RANK = { capture: 9, battle: 8, tile: 7, hunt: 6, death: 6, char: 5, card: 5, move: 4, rider: 4, recruit: 3, pol: 3, company: 2, road: 2, reveal: 2 };
PACE.sentence = function (acc) {
  var best = null, br = -1; acc.evs.forEach(function (e) { var r = P_RANK[e.k] || 0, t = r && PACE.say(e); if (t && r > br) { br = r; best = t; } });
  var ls = acc.lines.filter(function (l) { return !/^Dice:/.test(l); }); if (!best && ls.length) best = ls[ls.length - 1];
  return best ? best.replace(/^./, function (c) { return c.toUpperCase(); }) : null;
};
function pRid(e) { return e.to || e.rid || (e.k === 'company' || e.k === 'tile' || e.k === 'hunt' ? G.F.loc : null); }
// ---------------------------------------------------------------- animations (each 300-900 ms; elements carry .pa-* classes)
function pCtr(rid) { var r = MV.rectOf(rid); return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, w: r.right - r.left }; }
function pEl(cls, html, x, y, life) { var e = mk('div', 'pa ' + cls, html || ''); e.setAttribute('aria-hidden', 'true'); e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, life || 1200); return e; }
PACE.ring = function (rid) { if (!REG[rid] || PACE.still()) return; var c = pCtr(rid), d = Math.max(44, Math.min(120, c.w)); var e = pEl('pa-ring', '', c.x, c.y, 1100); e.style.width = e.style.height = d + 'px'; };
PACE.anim = function (e) {
  if (PACE.still() || !G) return;
  try {
    switch (e.k) {
      case 'move': case 'rider':
        if (!REG[e.from] || !REG[e.to]) break;
        var a = pCtr(e.from), b = pCtr(e.to), s = e.k === 'rider' ? 'G' : e.s, n = e.k === 'rider' ? '' : units(G.A[e.to] && armySide(G.A[e.to]) === s ? G.A[e.to] : {}) || '';
        var g = pEl('pa-move ' + (s === 'G' ? 'g' : 'd'), ico(e.k === 'rider' ? 'wraith' : 'army', '#fff', 22) + (n ? '<b>' + n + '</b>' : ''), a.x, a.y, 1000);
        requestAnimationFrame(function () { requestAnimationFrame(function () { g.style.transform = 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y) + 'px)'; }); });
        setTimeout(function () { PACE.ring(e.to); }, 720); sfx('move'); break;
      case 'capture': var c = pCtr(e.rid); pEl('pa-flag ' + (e.s === 'G' ? 'g' : 'd'), '<i></i><u></u>', c.x, c.y, 1700); sfx('drum'); break;
      case 'round': var r = e.to && REG[e.to] ? pCtr(e.to) : { x: innerWidth / 2, y: innerHeight / 2 }; pEl('pa-clash', '', r.x, r.y, 700); document.body.classList.remove('pa-shake'); void document.body.offsetWidth; document.body.classList.add('pa-shake'); setTimeout(function () { document.body.classList.remove('pa-shake'); }, 420); break;
      case 'tile': if (e.dmg > 0) PACE.taint(); break;
      case 'log': if (e.c === 'taint') PACE.taint(); if (e.c === 'draw') PACE.cardIn(e.s); break;
      case 'company': PACE.lantern(); PACE.ring(e.rid); break;
      case 'recruit': case 'char': case 'pol': PACE.ring(e.rid || null); break;
    }
  } catch (x) { }
};
PACE.taint = function () {   // corruption creeps: a dark pulse at the lantern and on the taint meter
  if (PACE.still()) return; try { if (G.F.road < 0 && REG[G.F.loc]) { var c = pCtr(G.F.loc); pEl('pa-taint', '', c.x, c.y, 1000); }
    var m = document.querySelector('#shero .stnt'); if (m) { var r = m.getBoundingClientRect(), e = pEl('pa-taint pa-tm', '', r.left + r.width / 2, r.top + r.height / 2, 1000); e.style.width = r.width + 'px'; e.style.height = r.height + 'px'; }
    sfx('taint'); } catch (x) { }
};
PACE.lantern = function () { PACE.glow = Date.now(); };   // the hero strip's lantern travels (see render wrapper)
PACE.cardIn = function (s) {   // a drawn card flies from the deck into the hand (the dock)
  if (PACE.still() || UI.mode === 'lesson') return; var d = document.getElementById('dock'), r = d ? d.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight, width: 0 };
  var e = pEl('pa-cardin ' + (s === UI.side ? '' : 'riv'), '<i></i>', innerWidth / 2, innerHeight * 0.35, 900);
  requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transform = 'translate(' + ((s === UI.side ? r.left + r.width / 2 : innerWidth - 40) - innerWidth / 2) + 'px,' + ((s === UI.side ? r.top : 40) - innerHeight * 0.35) + 'px) scale(.5) rotate(-8deg)'; e.style.opacity = '0.2'; }); }); sfx('card');
};
PACE.banner = function (t, s, cls) {
  var b = document.getElementById('pbeat'); if (!b) { b = mk('div', ''); b.id = 'pbeat'; b.setAttribute('role', 'status'); b.setAttribute('aria-live', 'polite'); document.body.appendChild(b); }
  b.textContent = t; b.className = 'pbeat on ' + (s === 'G' ? 'g' : s === 'D' ? 'd' : '') + (cls ? ' ' + cls : ''); PACE.bt = Date.now(); clearTimeout(PACE.bto);
};
PACE.unbanner = function () { var b = document.getElementById('pbeat'); if (b) b.className = 'pbeat'; };
PACE.flashBanner = function (t, s, cls, ms) { PACE.banner(t, s, cls); PACE.bto = setTimeout(PACE.unbanner, Math.max(1300, ms || 1300)); };
// ---------------------------------------------------------------- the beat: show, wait, continue
PACE.beat = function (acc) {
  var text = PACE.sentence(acc); if (!text) return false;
  var rids = []; acc.evs.forEach(function (e) { var r = pRid(e); if (r && REG[r] && rids.indexOf(r) < 0) rids.push(r); });
  PACE.cur = { text: text, side: acc.side, rids: rids, n: (PACE.cur && PACE.cur.turn === G.turn ? PACE.cur.n : 0) + 1, turn: G.turn };
  PACE.last = { text: text, lines: acc.lines.slice(-4), evs: acc.evs.filter(function (e) { return e.k !== 'log'; }), side: acc.side, rids: rids };
  clearTimeout(UI.timer); UI.due = 0; SIMPLE.pending = 'beat'; SIMPLE.cur = null; PACE.said = null;
  PACE.banner(text, acc.side); var dx = document.getElementById('dexp'); if (dx) dx.classList.remove('on');   // the dice card steps aside
  if (rids[0] && !MV.seen(rids[0])) MV.focus(rids[0], innerWidth < 700 ? Math.max(MV.k, 0.9) : 0, true);
  var md = PACE.mode(); clearTimeout(PACE.at);
  if (md !== 'slow') { var t = G.turn; PACE.at = setTimeout(function () { if (SIMPLE.pending === 'beat' && G && G.turn === t) PACE.go(); }, PACE.AUTO[md]); }
  return true;
};
PACE.go = function (skip) {
  if (SIMPLE.pending !== 'beat') return;
  var wait = 1300 - (Date.now() - PACE.bt); if (wait > 0 && !skip) { clearTimeout(PACE.gt); PACE.gt = setTimeout(PACE.go, wait); return; }   // every banner stays at least 1.3 s (gate 1.2 s)
  clearTimeout(PACE.at); clearTimeout(PACE.gt); PACE.unbanner(); SIMPLE.pending = null;
  if (skip) SIMPLE.skip = true;
  step();
};
PACE.what = function () {   // "What just happened?": the last move in one sentence, its animation replayed
  var L = PACE.last; if (!L) return;
  try { sfx('tap'); } catch (e) { }
  if (L.rids[0] && !MV.seen(L.rids[0])) MV.focus(L.rids[0], 0, true);
  setTimeout(function () { L.evs.forEach(PACE.anim); L.rids.forEach(PACE.ring); }, 60);
  PACE.flashBanner(L.text, L.side, 'replay', 1600);
  var old = document.getElementById('pwhatb'); if (old) old.remove();
  var b = mk('div', '', '<p><b>' + L.text + '.</b></p>' + (L.lines.length > 1 ? '<p class="pl">' + L.lines.slice(0, 3).join('. ') + '.</p>' : '')); b.id = 'pwhatb'; b.setAttribute('role', 'status'); document.body.appendChild(b);
  setTimeout(function () { var off = function (ev) { if (!b.contains(ev.target)) { b.remove(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 0);
  setTimeout(function () { b.remove(); }, 4000);
};
// ---------------------------------------------------------------- wrappers (simple play only)
var _pApply = apply, _pPlay = playEvents, _pStep = step, _pRender = render, _pDock = SIMPLE.dock, _pAct = SIMPLE.act, _pStart = startGame;
playEvents = function (evs, byAI) {
  if (PACE.on()) { if (PACE.acc) evs.forEach(function (e) { PACE.acc.evs.push(e); if (e.k === 'log' && e.x) PACE.acc.lines.push(e.x); }); evs.forEach(PACE.anim); }
  return _pPlay(evs, byAI);
};
var _pAi = aiStep;
aiStep = function () {   // the rival never moves within 850 ms of the last change, so every change can be seen
  if (PACE.on() && PACE.lastT) { var w = 850 - (Date.now() - PACE.lastT); if (w > 0) { later(aiStep, w); return; } }
  return _pAi();
};
apply = function (m, byAI, auto) {
  PACE.lastT = Date.now();
  if (!PACE.on()) return _pApply(m, byAI, auto);
  var s = sideToAct(G); if (!PACE.acc || PACE.acc.side !== s || (!byAI && !auto)) PACE.acc = { side: s, evs: [], lines: [] };
  var seenWin = !!G.win;
  _pApply(m, byAI, auto);
  if (!G) return;
  if (G.win && !seenWin) { PACE.acc = null; return; }
  var acc = PACE.acc, ranked = acc.evs.some(function (e) { return P_RANK[e.k] && PACE.say(e); }), done = ranked || acc.lines.some(function (l) { return !/^Dice:/.test(l); }) || !G.pend || human(sideToAct(G)) || sideToAct(G) !== s;
  if (!done) return;
  if (acc.evs.some(function (e) { return e.k === 'roll'; })) { PACE.acc = null; return; }   // the dice moment is its own beat
  PACE.acc = null;
  if (byAI) {
    if (SIMPLE.pending || SIMPLE.skip) { if (SIMPLE.pending === 'round' || SIMPLE.pending === 'hunt') { PACE.last = { text: PACE.sentence(acc) || 'Battle', lines: acc.lines, evs: acc.evs.filter(function (e) { return e.k !== 'log'; }), side: s, rids: [] }; } return; }
    if (G.pend && G.pend.h === 'battle') { var bt = PACE.sentence(acc); if (bt) PACE.flashBanner(bt, s, '', 1400); return; }   // the battle scene is its own beat (Continue per round)
    if (PACE.beat(acc)) render();
  } else {   // our own move: say it once in the prompt line and the chip, ring what changed
    var t = PACE.sentence(acc); if (!t) return;
    var rids = []; acc.evs.forEach(function (e) { var r = pRid(e); if (r && REG[r] && rids.indexOf(r) < 0) rids.push(r); });
    PACE.last = { text: t, lines: acc.lines.slice(-4), evs: acc.evs.filter(function (e) { return e.k !== 'log'; }), side: s, rids: rids };
    PACE.said = t; setTimeout(function () { rids.slice(0, 2).forEach(PACE.ring); }, 50);
  }
};
step = function () {
  if (PACE.on() && G.win && !PACE.won) { PACE.won = true; var me = G.win.side === UI.side; PACE.flashBanner(me ? 'Victory!' : 'Defeat', me ? UI.side : other(UI.side), 'big pa-end', 2200); try { sfx(me ? 'win' : 'lose'); } catch (e) { } }
  var r = _pStep();
  return r;
};
startGame = function (o) { PACE.cur = null; PACE.last = null; PACE.acc = null; PACE.said = null; PACE.won = false; PACE.lw = null; PACE.ck = 0; clearTimeout(PACE.at); PACE.unbanner(); return _pStart(o); };
SIMPLE.act = function (a) {
  if (a === 'beat') { try { sfx('tap'); } catch (e) { } return PACE.go(); }
  if (a === 'go' && SIMPLE.pending === 'beat') return PACE.go();
  if (a === 'bskip') { try { sfx('tap'); } catch (e) { } return PACE.go(true); }
  return _pAct(a);
};
SIMPLE.dock = function () {
  _pDock();
  if (!PACE.on()) return;
  var el = document.getElementById('sdock'); if (!el) return;
  var P = SIMPLE.pending, rival = sideName(other(UI.side));
  if (P === 'beat' && PACE.cur) {
    var md = PACE.mode(), nx = human(sideToAct(G)) ? 'your turn next' : md === 'slow' ? 'next ' + rival + ' move' : 'goes on in a moment';
    el.innerHTML = '<div class="sql"><p class="sq">' + PACE.cur.text + '</p></div><p class="ssub">' + rival + '’s move ' + PACE.cur.n + ' · ' + (md === 'slow' ? 'tap Continue when ready' : 'Speed: ' + md) + '</p>'
      + '<div class="sbtns"><button type="button" class="sbtn pri" data-act="beat" data-primary="1"><b>Continue</b><span class="sml">' + nx + '</span></button>'
      + (human(sideToAct(G)) ? '' : '<div class="ssec"><button type="button" class="sbtn sec" data-act="bskip" data-secondary="1"><b>Skip to my turn</b><span class="sml">play the rest fast</span></button></div>') + '</div>'
      + '<button type="button" class="pwhat" id="pwhat" aria-label="What just happened? Replay the last move">What just happened?</button>';
  } else if (!P && !human(sideToAct(G)) && !G.win && !(G.pend && G.pend.h === 'battle')) {
    el.innerHTML = '<div class="sql"><p class="sq">' + rival + ' is choosing…</p></div><p class="ssub">' + (PACE.last ? 'Last: ' + PACE.last.text : 'Watch the map') + '</p>'
      + '<div class="sbtns"><button type="button" class="sbtn sec" data-act="skip" data-secondary="1"><b>Skip to my turn</b><span class="sml">play the rival’s moves fast</span></button></div>';
  } else {
    if (PACE.said && SIMPLE.cur && SIMPLE.cur.opts) { var q = el.querySelector('.sql'); if (q) q.insertAdjacentHTML('beforebegin', '<p class="psaid">' + PACE.said + '</p>'); }
    var n = el.querySelectorAll('button').length;
    if (PACE.last && n <= 2) el.insertAdjacentHTML('beforeend', '<button type="button" class="pwhat" id="pwhat" aria-label="What just happened? Replay the last move">What just happened?</button>');
  }
  el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { SIMPLE.act(b.getAttribute('data-act')); }; });
  var w = document.getElementById('pwhat'); if (w) w.onclick = PACE.what;
};
render = function () {
  _pRender();
  if (!PACE.on()) return;
  var l = document.querySelector('#shero .slan'); if (!l) return;   // the lantern travels along the Kiln road with a glow
  var nl = l.style.left; if (PACE.lw && PACE.lw !== nl && !PACE.still()) { l.style.transition = 'none'; l.style.left = PACE.lw; l.classList.add('pa-glow'); void l.offsetWidth; l.style.transition = 'left .8s cubic-bezier(.3,.7,.3,1)'; l.style.left = nl; setTimeout(function () { l.classList.remove('pa-glow'); }, 1200); }
  PACE.lw = nl;
};
if (window.DICE && DICE.explain) { var _pEx = DICE.explain; DICE.explain = function (me, list, n) {   // the dice card never covers a rival beat or a window: it waits
  n = n || 0; if (PACE.on() && (SIMPLE.pending === 'beat' || document.body.classList.contains('scr-on') || (document.getElementById('sheet') || {}).className && /\bon\b/.test(document.getElementById('sheet').className))) { if (n < 20) setTimeout(function () { DICE.explain(me, list, n + 1); }, 1000); return; }
  return _pEx.call(this, me, list); }; }
