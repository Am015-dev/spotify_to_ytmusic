/* Rolls you can follow (loaded after pace.js; simple play, real speed only). One thing at a time:
   - Action dice: the player taps Roll; the dice tumble 1.3 s, settle and STAY. Each of your dice lights for 0.6 s with what it
     allows, then the tray shows them all with their uses and the rival's dice ("Night Court rolls 4"), and your moves come straight
     after (no Got it). Taps on a freshly swapped button are ignored for 400 ms (ROLL.guard). Instant = the old quick tray.
   - Battle round: attacker's dice roll, settle, each hit lifts with a tick (350 ms apart, counter 1, 2, 3); then the defender's;
     then "Empire deals 3 · Night Court deals 1"; then losses fade one at a time (400 ms apart); then Continue. The hunt: same, one row.
   - Rival moves are said by what they mean for you (pace.js PACE.mean); a card it plays is shown face up during its beat.
   - "What just happened?" replays the last roll with its uses. A Speed chip sits on the dice card.
   Under the fake clock (UI.fast), reduced motion or Speed Instant nothing here runs: the old paths stay. */
var ROLL = { tt: [], last: null, stage: null, key: null, die: null, fresh: false, HOLD: { slow: 1300, normal: 900, fast: 500 }, STEP: 600, TICK: 350, LOSS: 400, gT: 0, gsig: {} };
/* tap guard: a button that just appeared in the place of another (auto-advance, Skip ahead -> Continue) ignores taps for 400 ms */
ROLL.guard = function (el, key) {
  if (!el) return; var b = el.querySelector('.sbtns .sbtn'), sig = b ? (b.getAttribute('data-act') || '') + '|' + (b.getAttribute('data-o') || '') + '|' + b.textContent : '';
  if (sig !== ROLL.gsig[key]) { if (sig) ROLL.gT = Date.now(); ROLL.gsig[key] = sig; }
};
document.addEventListener('click', function (ev) {
  if (typeof UI === 'undefined' || UI.fast || !window.SIMPLE || !SIMPLE.active() || Date.now() - ROLL.gT >= 400) return;
  var b = ev.target && ev.target.closest && ev.target.closest('#sdock .sbtn, #sscene .sbtn, #sdock .stdie');
  if (b) { ev.stopPropagation(); ev.preventDefault(); }
}, true);
ROLL.mode = function () { return window.PACE ? PACE.mode() : 'normal'; };
ROLL.on = function () { return !!(window.PACE && PACE.on() && !PACE.still() && ROLL.mode() !== 'instant'); };
ROLL.sc = function () { return ROLL.mode() === 'fast' ? 0.6 : 1; };
ROLL.clear = function () { ROLL.tt.forEach(clearTimeout); ROLL.tt = []; };
ROLL.at = function (ms, f) { ROLL.tt.push(setTimeout(f, ms)); };
ROLL.tick = function (n) {   // a short wooden tick per counted hit, pitch rises with the count
  if (!SND.on || UI.fast) return;
  try { var C = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()), t = C.currentTime, o = C.createOscillator(), g = C.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(700 + 90 * Math.min(n || 1, 8), t); o.connect(g); g.connect(C.destination);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.start(t); o.stop(t + .1); } catch (e) { }
};
ROLL.SPEEDS = [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']];
ROLL.speedName = function () { var m = ROLL.mode(); return (ROLL.SPEEDS.filter(function (s) { return s[0] === m; })[0] || ['', m])[1]; };
ROLL.cycle = function () { var m = ROLL.mode(), i = ROLL.SPEEDS.map(function (s) { return s[0]; }).indexOf(m), n = ROLL.SPEEDS[(i + 1) % 4][0]; PACE.setMode(n); DICE.setQuick(n === 'fast'); try { sfx('tap'); } catch (e) { } render(); };
// ---------------------------------------------------------------- timeline: events at fixed times; a repaint resumes from the clock
ROLL.run = function (key, ev) {
  if (ROLL.key !== key) { ROLL.key = key; ROLL.t0 = Date.now(); ROLL.fin = false; }
  ROLL.clear(); ROLL.ev = ev;
  var el = ROLL.fin ? Infinity : Date.now() - ROLL.t0;
  ev.sort(function (a, b) { return a.at - b.at; });
  ev.forEach(function (e) { if (e.at <= el) { e.done = true; e.f(false); } else ROLL.at(e.at - el, function () { if (!e.done) { e.done = true; e.f(true); } }); });
};
ROLL.finish = function () { ROLL.fin = true; ROLL.clear(); (ROLL.ev || []).forEach(function (e) { if (!e.done) { e.done = true; e.f(false); } }); };
/* one row of d6 dice in box: tumble, settle (misses dim), then each hit lifts with a tick; returns the time the row is done */
function rRow(ev, box, cap, o, start, sc) {
  var need = o.need || 5, ok = function (v) { return v !== 1 && v >= need; }, du = Math.round(DICE.DU * sc), rr = (o.rr || []).length ? Math.round(220 * sc) : 0;
  var land = start + du + (o.dice.length - 1) * Math.round(45 * sc) + rr, hits = o.dice.filter(ok).length, cubes = [], cnt;
  ev.push({ at: start, f: function (anim) {
    box.innerHTML = ''; box.classList.add('dfill'); box.style.visibility = '';
    o.dice.forEach(function (v, i) {
      var c = DICE.cube('d6', o.side, v, i, { dl: Math.round(i * 45 * sc), du: du }); if (!anim) c.querySelector('.cube').style.animation = 'none';
      if ((o.rr || []).indexOf(i) >= 0) { c.classList.add('rr'); c.insertAdjacentHTML('beforeend', '<em class="rrb">re-roll</em>'); }
      box.appendChild(c); cubes.push(c);
    });
    cnt = mk('b', 'dt-c rc', ''); box.appendChild(cnt);
    if (cap) { cap.textContent = o.label; cap.className = 'rcap on ' + (o.side === 'G' ? 'g' : 'd'); }
    if (anim) DICE.rattle(o.dice.length, du);
  } });
  ev.push({ at: land, f: function () {
    cubes.forEach(function (c, i) { c.classList.add('down'); if (!ok(o.dice[i])) c.classList.add('miss'); });
    if (o.rec) { o.rec.settled = true; o.rec.settleMs = land - start; }   // this row's tumble
    if (!hits) cnt.textContent = 'no hits';
  } });
  var k = 0; o.dice.forEach(function (v, i) {
    if (!ok(v)) return; var n = ++k;
    ev.push({ at: land + 300 + (n - 1) * ROLL.TICK, f: function (anim) { cubes[i].classList.add('hit', 'lift'); cnt.textContent = n + (n === 1 ? ' hit' : ' hits'); cnt.dataset.n = n; if (anim) { ROLL.tick(n); cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump'); } } });
  });
  return land + 300 + Math.max(0, hits - 1) * ROLL.TICK + 450;
}
/* the Continue of a scene is held back while the dice talk: it becomes "Skip ahead" (secondary), then turns back into the lit Continue */
function rHold(el, endAt, ev) {   // every choice of the scene (Continue, or Stand / Retreat after a round) waits behind Skip ahead
  var b = el.querySelector('.sbtns [data-primary]'); if (!b) return;
  var wrap = el.querySelector('.sbtns'), html = wrap.innerHTML;
  wrap.innerHTML = '<button type="button" class="sbtn sec rskip" data-secondary="1"><b>Skip ahead</b><span class="sml">show the result now</span></button>';
  wrap.querySelector('.rskip').onclick = function () { try { sfx('tap'); } catch (e) { } ROLL.finish(); };
  ev.push({ at: endAt, f: function () { if (!wrap.querySelector('.rskip')) return; wrap.innerHTML = html; ROLL.gT = Date.now();
    wrap.querySelectorAll('[data-act]').forEach(function (nb) { nb.onclick = function () { SIMPLE.act(nb.getAttribute('data-act')); }; });
    wrap.querySelectorAll('[data-o]').forEach(function (nb) { nb.onclick = function () { var c = SIMPLE.cur; if (c && c.opts) SIMPLE.choose(c.opts[+nb.getAttribute('data-o')]); }; });
    var pb = wrap.querySelector('[data-primary]'); if (pb) pb.classList.add('rready'); } });
}
// ---------------------------------------------------------------- battle round as a turn-by-turn scene
ROLL.battle = function (el, k, R, sb) {
  var meA = sb.as === UI.side, dv = el.querySelectorAll('.sdr > div'); if (dv.length < 2 || !R.B.ra || !R.B.rd) return;
  var sc = ROLL.sc(), ev = [], aBox = meA ? dv[0] : dv[1], dBox = meA ? dv[1] : dv[0], mid = el.querySelector('.sdr > b'), as = sb.as, ds = sb.ds;
  var rec = { kind: 'battle', key: k, rows: [], t0: performance.now(), settled: false, settleMs: 0 }; DICE.last = rec;
  var ra = { side: as, dice: R.B.ra.r || [], need: R.B.ra.need || 5, rr: R.B.ra.rr, label: sideName(as) + ' rolls ' + (R.B.ra.r || []).length },
    rd = { side: ds, dice: R.B.rd.r || [], need: R.B.rd.need || 5, rr: R.B.rd.rr, label: sideName(ds) + ' rolls ' + (R.B.rd.r || []).length, rec: rec };
  rec.rows = [ra, rd].map(function (o) { return { side: o.side, kind: 'd6', dice: o.dice.slice(), hits: o.dice.filter(function (v) { return v !== 1 && v >= o.need; }).length }; });
  aBox.innerHTML = ''; dBox.innerHTML = ''; dBox.style.visibility = 'hidden';
  if (mid) { mid.textContent = ''; mid.className = 'rcap'; }
  var res = el.querySelector('.sres'), shit = el.querySelectorAll('.shit'), arm = el.querySelectorAll('.sarmy'), aArm = arm[meA ? 0 : 1], dArm = arm[meA ? 1 : 0];
  if (res) res.style.opacity = '0'; shit.forEach(function (x) { x.style.visibility = 'hidden'; });
  var fld = el.querySelector('.sfield'); if (fld) fld.classList.remove('clashed');
  var aEnd = rRow(ev, aBox, mid, ra, 0, sc), dEnd = rRow(ev, dBox, mid, rd, aEnd, sc);
  var deal = mk('p', 'rdeal', '<span class="' + (as === 'G' ? 'g' : 'd') + '">' + sideName(as) + ' deals <b>' + (R.B.hA || 0) + '</b></span><span class="' + (ds === 'G' ? 'g' : 'd') + '">' + sideName(ds) + ' deals <b>' + (R.B.hD || 0) + '</b></span>');
  deal.style.display = 'none'; (res || el.querySelector('.sbtns')).insertAdjacentElement('beforebegin', deal);
  ev.push({ at: dEnd, f: function (anim) { deal.style.display = ''; if (mid) { mid.className = 'rcap'; mid.textContent = ''; } if (anim) { deal.classList.add('pop'); try { sfx('hit'); buzz(25); } catch (x) { } if (fld) fld.classList.add('clash'); } else if (fld) fld.classList.add('clashed'); } });
  // losses: the defender's first (the attacker's hits), then the attacker's; each fades 400 ms after the last
  var lost = [], t = dEnd + 1250;
  [dArm, aArm].forEach(function (A) { if (A) A.querySelectorAll('.uic.plost').forEach(function (u) { u.style.animation = 'none'; u.classList.add('rpend'); lost.push({ u: u, arm: A }); }); });
  arm.forEach(function (a) { var nb = a.querySelector('.snum'), m = a.querySelectorAll('.uic.plost').length; if (nb && nb.firstChild && m) { nb.dataset.n = parseInt(nb.firstChild.nodeValue, 10) || 0; nb.firstChild.nodeValue = (+nb.dataset.n + m) + ''; } });
  lost.forEach(function (L, i) {
    ev.push({ at: t + i * ROLL.LOSS, f: function (anim) {
      L.u.classList.remove('rpend'); L.u.style.animation = anim ? '' : 'none'; if (!anim) L.u.style.display = 'none';
      var nb = L.arm.querySelector('.snum'); if (nb && nb.firstChild) nb.firstChild.nodeValue = Math.max(+nb.dataset.n || 0, (parseInt(nb.firstChild.nodeValue, 10) || 1) - 1) + '';
      var left = L.arm.querySelectorAll('.uic.plost.rpend').length; if (!left) { var s = L.arm.querySelector('.shit'); if (s) { s.style.visibility = ''; if (anim) s.classList.add('pop'); } }
      if (anim) { try { sfx('hit'); } catch (x) { } }
    } });
  });
  var end = t + Math.max(0, lost.length) * ROLL.LOSS + 250;
  ev.push({ at: end, f: function () { if (res) { res.style.transition = 'opacity .2s'; res.style.opacity = '1'; } } });
  rHold(el, end, ev);
  ROLL.run(k, ev);
};
ROLL.hunt = function (el, k, h) {
  var e = h.e, box = el.querySelector('.sdrc > div'); if (!box) return;
  var ev = [], res = el.querySelector('.shunt .sres'), sub = el.querySelectorAll('.shunt .ssub2')[1], rec = { kind: 'hunt', key: k, rows: [{ side: 'G', kind: 'd6', dice: e.rolls.slice(), hits: e.hits }], t0: performance.now(), settled: false, settleMs: 0 };
  DICE.last = rec; if (res) res.style.opacity = '0'; if (sub) sub.style.opacity = '0';
  var cap = mk('b', 'rcap', ''); box.parentNode.insertAdjacentElement('beforebegin', cap);
  var end = rRow(ev, box, cap, { side: 'G', dice: e.rolls, need: e.need, label: 'The hunt rolls ' + e.rolls.length + (e.rolls.length > 1 ? ' dice' : ' die'), rec: rec }, 0, ROLL.sc());
  ev.push({ at: end, f: function (anim) { [res, sub].forEach(function (x) { if (x) { x.style.transition = 'opacity .25s'; x.style.opacity = '1'; } }); if (anim) try { sfx(e.hits ? 'hunt' : 'move'); } catch (x) { } } });
  rHold(el, end + 200, ev);
  ROLL.run(k, ev);
};
var _rScene = SIMPLE.scene;
SIMPLE.scene = function () {
  if (!ROLL.on()) return _rScene();
  var el = document.getElementById('sscene'), R = SIMPLE.roundNow ? SIMPLE.roundNow() : SIMPLE.pending === 'round' ? SIMPLE.round : null, H = SIMPLE.pending === 'hunt' ? SIMPLE.hunt : null, k = null;
  if (H) { k = 'h' + G.turn + ':' + G.log.length + ':' + H.e.rolls.join(''); DICE.seen[k + '|G'] = 1; }   // the old fill paints them settled; we animate
  else if (R && R.B) { var to = G.pend && G.pend.h === 'battle' ? G.pend.d.to : SIMPLE.sb && SIMPLE.sb.to; k = SIMPLE.roundK || 'b' + G.turn + ':' + to + ':' + (R.B.round || 0) + ':' + G.log.length; DICE.seen[k + '|D'] = DICE.seen[k + '|G'] = 1; }
  var r = _rScene();
  if (el && el.classList.contains('on')) ROLL.guard(el, 'scene');
  if (!k || !el.classList.contains('on')) return r;
  if (H) ROLL.hunt(el, k, H); else if (SIMPLE.sb) ROLL.battle(el, k, R, SIMPLE.sb);
  return r;
};
// ---------------------------------------------------------------- action dice: tumble, settle, explain one by one, hold
var _rAD = actionDice;
actionDice = function (e) {
  if (!e.D || !ROLL.on()) return _rAD(e);
  var me = UI.side, them = other(me), rv = sideName(them), list = function (s) { return s === 'G' ? e.G.concat(Array(e.gz || 0).fill('Y')) : e.D; }, mine = list(me), theirs = list(them);
  var eyes = e.gz ? e.gz + ' eye' + (e.gz > 1 ? 's' : '') + ' join the hunt' : '';
  var rows = [{ label: 'You roll ' + mine.length, side: me, dice: mine, note: me === 'G' ? eyes : '' }, { label: rv + ' rolls ' + theirs.length, side: them, dice: theirs, note: them === 'G' ? eyes : '' }];
  ROLL.last = { rows: rows, me: me, turn: G.turn }; ROLL.fresh = true;
  if (G.turn > 1) {   // after turn 1 the cast is a small strip (both rows) under the top bar and your moves follow at once: no big panel, no tap
    rows[0].label = 'You'; rows[1].label = rv; var tm = DICE.roll(rows, { kind: 'act', hold: 1100 }), tg = document.getElementById('dtray'); if (tg) tg.classList.add('mini'); return tm;
  }
  var t = DICE.roll(rows, { kind: 'act', title: 'Turn ' + G.turn + ': the dice are cast', keep: true });
  SIMPLE.pending = 'dice'; ROLL.stage = { done: false, turn: G.turn }; ROLL.clear(); ROLL.key = null;
  var tr = document.getElementById('dtray'); tr.classList.add('hold');
  var x = mk('p', 'dt-x', 'Rolling…'); x.id = 'dtx'; tr.appendChild(x);
  var row0 = tr.querySelector('.dt-row'), cubes = row0 ? row0.querySelectorAll('.d3') : [], step0 = t + 250;
  var say = function (h) { x.innerHTML = h; };
  ROLL.at(t + 30, function () { say('Your dice: one action each'); });
  mine.forEach(function (f, i) { ROLL.at(step0 + i * ROLL.STEP, function () { row0.classList.add('seq'); cubes.forEach(function (c) { c.classList.remove('lit'); }); if (cubes[i]) cubes[i].classList.add('lit'); say('<b>' + DICE.word(f) + ':</b> ' + DICE.use(me, f)); ROLL.tick(i + 1); }); });
  ROLL.at(step0 + mine.length * ROLL.STEP, function () { ROLL.labelled(tr); ROLL.stage.done = true; render(); ROLL.at(ROLL.HOLD[ROLL.mode()] || 600, ROLL.got); });   // then straight to your moves
  return t;
};
ROLL.uses = function (me, dice) {   // one chip per face: Hero ×2 · lantern, heroes
  var n = {}; dice.forEach(function (f) { n[f] = (n[f] || 0) + 1; });
  return '<div class="dt-uses">' + Object.keys(n).map(function (f) { return '<span><b>' + DICE.word(f) + (n[f] > 1 ? ' ×' + n[f] : '') + '</b> ' + DICE.short(me, f) + '</span>'; }).join('') + '</div>';
};
ROLL.labelled = function (tr) {
  var L = ROLL.last; if (!L || !tr) return; var me = L.me, rv = sideName(other(me));
  var row0 = tr.querySelector('.dt-row'); if (row0) { row0.classList.remove('seq'); row0.querySelectorAll('.d3').forEach(function (c) { c.classList.remove('lit'); }); }
  if (row0 && !tr.querySelector('.dt-uses')) row0.insertAdjacentHTML('afterend', ROLL.uses(me, L.rows[0].dice));
  var x = tr.querySelector('.dt-x'); if (x) x.innerHTML = me === 'D' ? 'You act first, then ' + rv + ': one die each, in turn.' : rv + ' acts first, then you: one die each, in turn.';
  tr.classList.add('labelled');
};
ROLL.got = function () {   // the dice stage ends: your moves (the dock's dice tray) come next
  if (SIMPLE.pending !== 'dice') return;
  if (ROLL.stage) ROLL.stage.done = true;
  clearTimeout(ROLL.gt); ROLL.clear(); SIMPLE.pending = null; DICE.hide(); step();
};
// ---------------------------------------------------------------- dock while the dice are shown; the Speed chip; replay
var _rDock = SIMPLE.dock;
SIMPLE.dock = function () {
  if (SIMPLE.pending !== 'dice' || !G) { var r = _rDock.apply(this, arguments); ROLL.guard(document.getElementById('sdock'), 'dock'); return r; }
  var el = document.getElementById('sdock'); if (!el) return;
  var done = ROLL.stage && ROLL.stage.done, md = ROLL.mode();
  el.innerHTML = '<div class="sql"><p class="sq">Your dice this turn</p></div><p class="ssub">' + (done ? 'Your moves are next.' : 'Each die is shown with what it does.') + '</p>'
    + '<div class="sbtns"></div>'   // no button where your first move will appear (a tap must never land on a move)
    + (done ? '' : '<button type="button" class="pspeed" data-act="gotit" data-secondary="1" aria-label="Skip the dice: show my moves">My moves</button>')
    + '<button type="button" class="pspeed" data-act="speed" aria-label="Game speed: ' + ROLL.speedName() + '. Tap to change">Speed: ' + ROLL.speedName() + '</button>';
  el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { SIMPLE.act(b.getAttribute('data-act')); }; });
  ROLL.guard(el, 'dock');
};
var _rAct = SIMPLE.act;
SIMPLE.act = function (a) {
  if (a === 'gotit') { try { sfx('tap'); } catch (e) { } return ROLL.got(); }
  if (a === 'speed') return ROLL.cycle();
  return _rAct(a);
};
var _rWhat = PACE.what;
PACE.what = function () {   // the last thing was a roll: show it again with its uses (tap or 5 s closes it)
  if (!ROLL.fresh || !ROLL.last || SIMPLE.pending) return _rWhat();
  try { sfx('tap'); } catch (e) { }
  DICE.roll(ROLL.last.rows, { kind: 'act', title: 'Turn ' + ROLL.last.turn + ': your dice', still: true, keep: true });
  var tr = document.getElementById('dtray'); ROLL.labelled(tr); tr.classList.add('hold', 'replay');
  var off = function () { tr.className = ''; document.removeEventListener('pointerdown', off, true); };
  setTimeout(function () { document.addEventListener('pointerdown', off, true); }, 0); clearTimeout(ROLL.wt); ROLL.wt = setTimeout(off, 5000);
};
// ---------------------------------------------------------------- the rival says which die it spends; its cards are shown face up
var _rApply = apply;
apply = function (m, byAI, auto) {
  if (G && m && m.t === 'die' && G.dice[sideToAct(G)]) ROLL.die = { s: sideToAct(G), f: G.dice[sideToAct(G)][m.i], turn: G.turn };
  if (G && m && !auto) ROLL.fresh = false;   // a new move: "What just happened?" is about it, not the roll
  return _rApply(m, byAI, auto);
};
var R_BASE = { marches: 'march', takes: 'take', attacks: 'attack', plays: 'play' };
var _rSent = PACE.sentence;
PACE.sentence = function (acc) {
  var t = _rSent(acc), d = ROLL.die; if (!t || !d || d.s !== acc.side || acc.side === UI.side || !G) return t;
  ROLL.die = null; return t;   // no die jargon ("Night Court uses Card: ..."): the beat says what the move means (PACE.mean)
};
var _rBeat = PACE.beat;
PACE.beat = function (acc) {
  var r = _rBeat(acc); if (acc.side !== UI.side) ROLL.die = null; if (!r || !ROLL.on()) return r;
  var c = null; acc.evs.forEach(function (e) { if (e.k === 'card' && e.s !== UI.side && CARD[e.c]) c = e.c; });
  if (c && window.cardHtml) { var old = document.getElementById('rivcard'); if (old) old.remove(); var cd = CARD[c], d = mk('div', '', '<div class="rcb' + (cd.deck[0] === 'G' ? ' g' : '') + '"><span class="rci">' + ico(TYPE_ICON[cd.type], cd.deck[0] === 'G' ? '#f6e3d3' : '#1f1812', 64) + '</span><span class="rct"><em>Rival card</em><b>' + cd.n + '</b><span>' + cd.text + '</span></span></div>'); d.id = 'rivcard'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'Card played: ' + CARD[c].n); document.body.appendChild(d);
    try { document.body.classList.add('rivcard-on'); var bn = document.getElementById('pbeat').getBoundingClientRect(), dk = document.getElementById('dock').getBoundingClientRect(), top = Math.round(bn.bottom + 10), room = (dk.top > top + 120 ? dk.top : innerHeight) - top - 10;   // between the banner and the dock, never over Continue
      d.style.top = top + 'px'; var h = d.offsetHeight; if (h > room) d.style.width = Math.max(120, Math.floor(d.offsetWidth * room / h)) + 'px'; } catch (x) { } }
  return r;
};
var _rUnb = PACE.unbanner;
PACE.unbanner = function () { var c = document.getElementById('rivcard'); if (c) c.remove(); document.body.classList.remove('rivcard-on'); return _rUnb(); };
var _rStart = startGame;
startGame = function (o) { ROLL.clear(); clearTimeout(ROLL.gt); ROLL.stage = null; ROLL.last = null; ROLL.key = null; ROLL.die = null; ROLL.fresh = false; var c = document.getElementById('rivcard'); if (c) c.remove(); return _rStart(o); };
