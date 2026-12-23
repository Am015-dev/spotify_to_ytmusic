// Meadowfold UI: title + setup, the valley board (SVG, tap a glowing hex), the token pockets, your hand, animal cards (yours + the row),
// the rival's turn played out step by step, scores, rules + every card, results with suns in solo. Board-first, phone portrait first.
var UI = { mode: 'quick', sel: null, view: 0, busy: false, undo: [], tab: 'row', fast: false, cfg: null, prefs: { mute: false }, aiT: null, flash: null, hintMove: null };
var ANIM = true, AIDELAY = 650;
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var R3 = Math.sqrt(3);

// ---------- sound: soft paper sounds (WebAudio, no files) ----------
var SND = (function () {
  var ac = null;
  function vol() { if (UI.prefs.mute) return 0; try { var p = GX.pref ? GX.pref() : {}; return (p.master == null ? 1 : p.master) * (p.sfx == null ? .8 : p.sfx); } catch (e) { return .8; } }
  function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function rustle(t0, len, f, g) { var a = ctx(); if (!a) return; var n = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = n.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); var s = a.createBufferSource(); s.buffer = n; var bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2; var gn = a.createGain(); gn.gain.value = g * vol(); s.connect(bp); bp.connect(gn); gn.connect(a.destination); s.start(a.currentTime + t0); }
  function tone(t0, f, len, g) { var a = ctx(); if (!a) return; var o = a.createOscillator(), gn = a.createGain(); o.type = 'triangle'; o.frequency.value = f; gn.gain.setValueAtTime(0, a.currentTime + t0); gn.gain.linearRampToValueAtTime(g * vol(), a.currentTime + t0 + .01); gn.gain.exponentialRampToValueAtTime(.0001, a.currentTime + t0 + len); o.connect(gn); gn.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + len + .05); }
  return {
    take: function () { if (!vol()) return; rustle(0, .12, 2400, .5); rustle(.06, .1, 1800, .35); },
    place: function () { if (!vol()) return; rustle(0, .07, 1200, .6); tone(0, 330, .18, .12); },
    card: function () { if (!vol()) return; rustle(0, .18, 3200, .4); },
    animal: function () { if (!vol()) return; tone(0, 523, .35, .16); tone(.09, 659, .35, .14); tone(.18, 784, .5, .12); },
    bad: function () { if (!vol()) return; tone(0, 196, .2, .1); },
    end: function () { if (!vol()) return; [523, 659, 784, 1046].forEach(function (f, i) { tone(i * .12, f, .6, .12); }); }
  };
})();

// ---------- geometry ----------
function hexXY(k, r) { var p = E.cells(G.side).pos[k]; return colXY(p[0], p[1], r); }
function colXY(c, row, r) { return [r + c * 1.5 * r, r * R3 / 2 + r * R3 * (row + (c & 1 ? .5 : 0))]; }
function boardWH(r) { var cols = MF.BOARDS[G.side], st = MF.START[G.side] || []; var maxH = 0; cols.forEach(function (n, c) { maxH = Math.max(maxH, (n + (st[c] || 0) + (c & 1 ? .5 : 0))); }); return [r * 2 + (cols.length - 1) * 1.5 * r, r * R3 * maxH]; }

// ---------- new game / flow ----------
function newGame(o) {
  clearTimeout(UI.aiT); UI.go = UI.next = UI.say = UI.look = UI.recap = null; UI.said = ''; o = Object.assign({ np: 2, humans: 1, ai: 'normal', side: 'A', spirits: false }, o || {});
  if (o.seed != null && window.GXS && GXS.seed) GXS.seed(o.seed);
  UI.cfg = o; UI.sel = null; UI.undo = []; UI.busy = false; UI.tab = 'row'; UI.hintMove = null;
  E.newGame(o); UI.view = firstHuman(); hideOverlays(); document.documentElement.classList.add('mf-play');
  render(); save(); nextActor();
  return G;
}
function firstHuman() { for (var i = 0; i < G.np; i++) if (!G.seats[i].ai) return i; return 0; }
function humans() { return G.seats.filter(function (s) { return !s.ai; }).length; }
function hideOverlays() { ['#start', '#rs', '#pass', '#jy'].forEach(function (s) { var e = $(s); if (e) e.hidden = true; }); try { GX.close(); } catch (e) { } if (window.JY) JY.home(); }
function nextActor() {
  if (!G || G.over) { if (G && G.over) setTimeout(showResults, UI.fast ? 0 : 500); return; }
  var s = E.seat();
  if (s.ai) { UI.view = wide() && humans() ? firstHuman() : G.cur; render(); UI.aiT = setTimeout(runAI, UI.fast ? 0 : AIDELAY); return; }
  UI.view = G.cur;
  if (humans() > 1 && !UI.fast && UI.mode !== 'tut') { showPass(); return; }
  render(); if (s.offer) showSpiritPick();
}
function act(m, how) {   // a human move
  if (UI.busy || !G || G.over) return false;
  if (UI.mode === 'tut' && window.tutAllow && !tutAllow(m)) { SND.bad(); return false; }
  var before = JSON.stringify(G), me = E.seat(), mi = G.cur, b0 = E.score(me), fx = m.t === 'cube' ? cubeInfo(me, m) : null, col = m.t === 'place' ? G.turn.hand[m.h] : null, src = how === 'drop' ? null : sourceOf(m), toks = m.t === 'take' ? (G.central[m.i] || []).slice() : null;
  if (!E.apply(m)) { SND.bad(); return false; }
  if (fx) UI.justCard = fx.id;
  if (m.t !== 'end') UI.undo.push(before); else UI.undo = [];
  UI.recap = null; UI.hintMove = null; UI.said = '';
  var ex = m.k && !G.over ? explain(me, b0, E.score(me), m.k, fx ? { name: E.card(fx.id).name.split(' ').pop() } : null) : [];
  if (ex.length) UI.said = gainText(ex);
  if (m.t === 'take') { SND.take(); UI.fresh = true; UI.sel = { kind: 'tok', h: 0 }; }
  if (m.t === 'place') { SND.place(); if (src) UI.flash = m.k; buzz(8); var T = G.turn; UI.sel = T.hand.length ? { kind: 'tok', h: Math.min(m.h, T.hand.length - 1) } : null; }
  if (m.t === 'card') { SND.card(); UI.tab = 'mine'; UI.sp = (E.active(me) - 1) >> 1; UI.said = E.card(me.cards[me.cards.length - 1].id).name + ' joins your cards.'; if (UI.pp) { UI.pp = null; document.documentElement.removeAttribute('data-pp'); } }
  if (m.t === 'cube') { SND.animal(); UI.flash = m.k; buzz([10, 40, 10]); UI.sel = null; if (fx && fx.done) UI.said = 'Card finished! ' + (UI.said || ''); }
  if (m.t === 'spirit') UI.tab = 'mine';
  if (m.t === 'refuge') { SND.card(); UI.tab = 'mine'; UI.sp = (E.active(me) - 1) >> 1; UI.said = E.tile(me.ref[me.ref.length - 1].id).name + ' joins your cards.'; if (UI.pp) { UI.pp = null; document.documentElement.removeAttribute('data-pp'); } }
  if (m.t === 'place' && !G.over) { var rn = E.refAt(me, m.k); if (rn) { if (rn.done) { UI.justRef = m.k; SND.end(); buzz([10, 40, 10]); } UI.said = rn.done ? E.tile(rn.id).name + ' is finished!' + (UI.said ? ' ' + UI.said : '') : E.tile(rn.id).name + ': next ' + A1[E.tile(rn.id).st[me.board[m.k].length]] + '.'; } }
  if (m.t !== 'end' && G.turn.took >= 0 && !G.turn.hand.length && E.moves().some(function (x) { return x.t === 'cube'; })) { UI.tab = 'mine'; UI.sp = 0; }   // the card to tap is on screen
  render();
  if (toks) flyHand(src, toks);
  if (col) flyTok(col, src, hexTop(m.k, '#map'), FLY);
  if (ex.length) flyGains(me, mi, m.k, ex, '#map', fx ? 1100 : FLY);
  if (fx) settleFx(m.k, fx, me, '#map');
  if (window.tutAfter) tutAfter(m);
  if (m.t === 'end') { UI.sel = null; UI.tab = 'row'; UI.sp = 0; save(); nextActor(); }
  return true;
}
function undo() { if (!UI.undo.length || UI.busy) return; G = JSON.parse(UI.undo.pop()); UI.sel = G.turn.hand.length ? { kind: 'tok', h: 0 } : null; render(); }
// The rival's turn, one event at a time: say it and point at the source, then move the piece, then wait for Continue. Skip plays the rest quickly up to the result.
function beat(ms, fn) { clearTimeout(UI.aiT); var go1 = function () { if (window.GXR && GXR.isOpen()) { UI.next = go1; UI.aiT = setTimeout(go1, 200); return; } UI.next = null; fn(); };   // the rival waits while the rules are read
  UI.next = go1; UI.aiT = setTimeout(go1, UI.fast ? 0 : !ANIM ? 60 : UI.skip ? 450 : ms * Math.max(1, AIDELAY / 650)); }
// the result rests, then the player decides when the next step starts
function noWait() { return UI.fast || !ANIM || !!(window.GXST && GXST.active && GXST.active()); }   // a lesson judges the player's move: the rival does not hold it up
function waitGo(ms, fn) { beat(ms, noWait() || UI.skip ? fn : function () { UI.go = fn; renderSide(); }); }
function goOn() { var f = UI.go; UI.go = null; if (f) f(); }
function skipTurn() { UI.skip = true; if (UI.go) goOn(); else hurry(); }
function hurry() { var f = UI.next; if (f) { clearTimeout(UI.aiT); UI.next = null; f(); } }
function words(a) { var m = {}, o = []; a.forEach(function (x) { m[x] = (m[x] || 0) + 1; }); Object.keys(m).forEach(function (k) { o.push(m[k] > 1 ? m[k] + ' ' + PLURAL[k] : ONE[k]); }); return o.join(', '); }
function runAI() {
  if (!G || G.over) return; var s = E.seat(); if (!s.ai) return nextActor();
  UI.busy = true; UI.skip = false; UI.rivalMark = {}; UI.lastAI = G.cur; UI.sel = null; UI.tab = 'mine'; UI.sp = 0;
  var si = G.cur, plan = AI.plan(s.ai), i = 0, start = E.score(s), n = 0;
  (function stepAI() {
    if (!G || G.over || i >= plan.length) { UI.busy = false; UI.look = UI.say = null; return nextActor(); }
    var m = plan[i++];
    if (!E.legal(m)) { m = { t: 'end' }; if (!E.legal(m)) { var ms = E.moves(); m = ms.find(function (x) { return x.t === 'place'; }) || ms[0]; } }
    if (m.t === 'end') return endAI();
    var b0 = E.score(s), fx = m.t === 'cube' ? cubeInfo(s, m) : null, col = m.t === 'place' ? G.turn.hand[m.h] : null, toks = m.t === 'take' ? G.central[m.i].slice() : null;
    UI.look = m;
    if (m.t === 'take') UI.say = { b: s.name + ' takes a pocket', s: words(toks) };
    if (m.t === 'place') UI.say = { b: s.name + ' places ' + A1[col], s: 'Token ' + (++n) + ' of ' + (n + G.turn.hand.length - 1) };
    if (m.t === 'card') { UI.tab = 'row'; UI.sp = m.i >> 1; UI.say = { b: s.name + ' invites ' + E.card(G.row[m.i]).name, s: 'It goes to ' + s.name + '\'s cards.' }; }
    if (m.t === 'cube') { UI.tab = 'mine'; UI.sp = m.ci === 'S' ? 0 : (m.ci + (s.spirit && !s.spirit.placed ? 1 : 0)) >> 1; UI.say = { b: s.name + ': ' + E.card(fx.id).name + ' moves in', s: E.refAt(s, m.k) ? 'Its last block goes on the refuge.' : 'Its habitat is ready.' }; }
    if (m.t === 'refuge') { UI.tab = 'refuge'; UI.sp = m.i >> 1; UI.say = { b: s.name + ' takes ' + E.tile(E.refTiles()[m.i]).name, s: 'A refuge: it goes to ' + s.name + '\'s cards.' }; }
    if (m.t === 'spirit') UI.say = { b: s.name + ' keeps a spirit card', s: '' };
    render();
    beat(m.t === 'place' ? 750 : 1400, function () {
      var src = sourceOf(m); E.apply(m); UI.look = null;
      if (m.k) { UI.rivalMark[m.k] = 1; if (moving()) UI.flash = m.k; }
      if (fx) UI.justCard = fx.id;
      if (m.t === 'card' || m.t === 'refuge') { UI.tab = 'mine'; UI.sp = (E.active(s) - 1) >> 1; }
      var ex = m.k ? explain(s, b0, E.score(s), m.k, fx ? { name: E.card(fx.id).name.split(' ').pop() } : null) : [];
      if (ex.length) UI.say.s = gainText(ex);
      if (toks) UI.fresh = true;
      SND[{ take: 'take', place: 'place', cube: 'animal' }[m.t] || 'card'](); render();
      if (toks) flyHand(src, toks);
      if (col) flyTok(col, src, hexTop(m.k, '#map'), FLY);
      if (ex.length) flyGains(s, si, m.k, ex, '#map', fx ? 1100 : FLY);
      if (fx) settleFx(m.k, fx, s, '#map');
      waitGo(m.t === 'cube' ? 2400 : ex.length ? 1900 : 1200, stepAI);
    });
  })();
  function endAI() {   // the result in words; it stays until Continue
    E.apply({ t: 'end' });
    var sc = E.score(s), d = sc.total - start.total, why = cats().map(function (c) { return [c[1].toLowerCase(), (sc[c[0]] || 0) - (start[c[0]] || 0)]; }).filter(function (q) { return q[1]; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).slice(0, 3).map(function (q) { return q[0] + ' ' + (q[1] > 0 ? '+' : '\u2212') + Math.abs(q[1]); }).join(', ');
    UI.recap = s.name + (d > 0 ? ' scored ' + d + ': ' + why + '.' : d < 0 ? ' lost ' + (-d) + ' points.' : ' scored no points.'); UI.look = null;
    save(); if (UI.fast || G.over) { UI.busy = false; UI.say = null; UI.tab = 'row'; return nextActor(); }
    SND.card(); UI.say = { b: d > 0 ? s.name + ' scored ' + d + ' this turn' : UI.recap.replace(/\.$/, ''), s: d > 0 ? why : 'Its new pieces are ringed in blue.', done: 1 };
    UI.go = function () { UI.busy = false; UI.rivalMark = null; UI.say = null; UI.tab = 'row'; UI.sp = 0; UI.view = G.cur; nextActor(); };
    clearTimeout(UI.aiT); render(); if (noWait()) UI.aiT = setTimeout(goOn, 600);
  }
}
// ---------- pieces travel: from the pocket to the hand, from the hand to the hex ----------
var FLY = 480;
function moving() { return ANIM && !UI.fast && !UI.skip && !window.matchMedia('(prefers-reduced-motion:reduce)').matches; }
function tokSVG(c) { return '<svg viewBox="0 0 40 44" aria-hidden="true">' + ART.token(c, 20, 18.5, 17) + '</svg>'; }
var PXY = [[19.5, 50], [56.5, 50], [38, 19]];   // the 3 places in a pocket (76 x 78 drawing)
function sourceOf(m) {   // where the piece lies now: [x, y, disc width], or one per token of a pocket
  if (!moving()) return null; var e, r;
  if (m.t === 'take') { e = $('#central [data-pocket="' + m.i + '"] svg'); if (!e) return null; r = e.getBoundingClientRect(); return PXY.map(function (p) { return [r.left + p[0] / 76 * r.width, r.top + p[1] / 78 * r.height, r.width * 36 / 76]; }); }
  if (m.t === 'place') return handXY(m.h);
  return null;
}
function handXY(h) { var e = $('#central .htok[data-t="' + h + '"] svg'); if (!e) return null; var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 18.5 / 44, r.width * 34 / 40]; }
function hexTop(k, sel) { var p = hexScreen(k, sel); if (!p) return null; var st = G.seats[UI.view].board[k] || []; return [p[0], p[1] + ART.topY(st, 0, 40) * p[2], 40 * .68 * 2 * p[2]]; }
function flyHand(src, toks) { if (src) toks.forEach(function (c, j) { flyTok(c, src[j], handXY(j), FLY, j * 90); }); }
function flyTok(c, a, b, ms, wait) {
  if (!a || !b || !moving()) return; wait = wait || 0;
  var d = document.createElement('div'), w = b[2] * 40 / 34, q = a[2] / b[2]; d.className = 'flytok'; d.style.width = w + 'px'; d.style.height = w * 1.1 + 'px'; d.innerHTML = tokSVG(c); if (!d.animate) return;
  var at = function (x, y, k) { return 'translate(' + (x - w / 2) + 'px,' + (y - w * 1.1 * 18.5 / 44) + 'px) scale(' + k + ')'; };
  document.body.appendChild(d);
  d.animate([{ transform: at(a[0], a[1], q) }, { transform: at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 30, 1.18), offset: .55 }, { transform: at(b[0], b[1], 1) }], { duration: ms, delay: wait, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'both' });
  setTimeout(function () { d.remove(); }, ms + wait);
}
function buzz(p) { try { if (GX.buzz) GX.buzz(p); } catch (e) { } }

// ---------- rendering ----------
window.addEventListener('resize', function () { if (G) render(); });
function render() {
  if (!G) return;
  renderBar(); renderCentral(); renderEnd(); if (window.JY) JY.strip(); renderMap(); renderRail(); renderScorep(); renderDock(); renderLine(); placeRail();
  if (window.tutRender) tutRender();
}
// phones: the three panel buttons sit in a column beside the valley (not in the top row); wide screens keep the right-hand rail
function placeRail() {
  var r = $('#rail'), m = $('#mapw'); if (!r || !m) return;
  if (window.matchMedia('(max-width:759px) and (orientation:portrait)').matches) { r.style.top = r.style.left = ''; return; }   // portrait phones: the rail is a grid column
  var ph = window.matchMedia('(max-width:759px), (orientation:landscape) and (max-height:520px)').matches;
  if (!ph) { r.style.top = r.style.left = ''; return; }
  r.style.left = (m.offsetLeft + 6) + 'px'; r.style.top = (m.offsetTop + 8) + 'px';
}
window.addEventListener('resize', function () { if (G) placeRail(); }); window.addEventListener('orientationchange', function () { setTimeout(function () { if (G) { render(); } }, 250); });
function myTurn() { return G && !G.over && !E.seat().ai && UI.view === G.cur && !UI.busy; }
var SEATC = ['#e8907e', '#3f7fb0', '#5d9c58', '#e3b23c'];
function renderBar() {
  var h = '';
  G.seats.forEach(function (s, i) {
    var sc = E.score(s).total;
    var up = UI.lastSc && UI.lastSc[i] != null && sc > UI.lastSc[i];
    h += '<button type="button" class="pill' + (i === G.cur && !G.over ? ' cur' : '') + (i === UI.view ? ' view' : '') + '" data-seat="' + i + '" style="--sc:' + SEATC[i % 4] + '" aria-label="' + esc(s.name) + ' ' + sc + ' points"><i class="stab" aria-hidden="true"></i><span>' + esc(s.name) + '</span><b class="badge' + (up ? ' tick' : '') + '" data-engine="E.score(G.seats[' + i + ']).total">' + sc + '</b></button>';
  });
  UI.lastSc = G.seats.map(function (s) { return E.score(s).total; });
  $('#barstat').innerHTML = h;
}

// ---------- panels: info the player opens, reads while deciding and closes (X, tap outside, Esc). Nothing closes by itself. ----------
UI.pp = null;
function openPanel(id, tab) {
  if (tab) UI.tab = tab;
  $('#toast').classList.remove('on'); UI.pp = id; if (id === 'dock') renderDock(); if (id === 'scorep') renderScorep();
  document.documentElement.setAttribute('data-pp', id); syncPanels();
}
function closePanel() { if (!UI.pp) return; UI.pp = null; document.documentElement.removeAttribute('data-pp'); syncPanels(); if (G) render(); }
function syncPanels() {
  ['dock', 'scorep'].forEach(function (id) { var e = document.getElementById(id); if (e) e.classList.toggle('on', UI.pp === id); });
  $$('#rail [data-pp]').forEach(function (b) { var on = UI.pp === (b.dataset.pp === 'score' ? 'scorep' : 'dock') && (b.dataset.pp === 'score' || UI.tab === b.dataset.pp); b.classList.toggle('on', on); b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  var t = $('#ppt'); if (t) t.textContent = UI.tab === 'mine' ? 'My animal cards' : UI.tab === 'refuge' ? 'Refuges' : 'Animals to invite';
}
function renderRail() {
  if (!G) return; var s = G.seats[firstHuman()], act = E.active(s), cs = E.seat();
  var ready = !s.ai && (s.cards.some(function (c) { return Object.keys(E.cubeSpots(s, c.id)).length; }) || (s.spirit && !s.spirit.placed && Object.keys(E.cubeSpots(s, s.spirit.id)).length > 0));
  var canTake = myTurn() && !G.turn.tookCard && !G.turn.swapped && E.active(cs) < 4;
  var rr = $('#railRow svg'); if (rr && G.row.length) { var an = E.card(G.row[0]).an; if (rr.dataset.an !== an) { rr.dataset.an = an; rr.setAttribute('viewBox', '0 0 30 30'); rr.setAttribute('class', 'an'); rr.innerHTML = ART.defs('rr') + ART.animal(an, 15, 15, 27, '#7a5a44', 'rr'); } }
  var a = $('#bdRow'), b = $('#bdMine');
  if (a) { a.textContent = canTake ? '1' : ''; a.hidden = !canTake; }
  if (b) { var go = ready && myTurn(); b.textContent = go ? '!' : act + '/4'; b.className = 'bd' + (go ? ' go' : ''); b.hidden = !act && !go; }
  syncPanels();
}
function ladder(a) { return a.map(function (x) { return '<span class="lad"><b>' + x[0] + '</b>' + x[1] + '</span>'; }).join(''); }
function renderScorep() {
  var b = $('#scorebody'); if (!b || !G || UI.pp !== 'scorep') return;
  var ei = endInfo(), SC = G.seats.map(function (x) { return E.score(x); }), col = function (q) { return SC.map(function (o, i) { return '<td class="n' + (i ? ' foe' : '') + '">' + o[q] + '</td>'; }).join(''); };
  var rows = {
    trees: ['A tree is leaves on 0-2 trunks.', G.side === 'D' ? ladder([['1 high', '2'], ['2 high', '4'], ['3 high', '9']]) + '<em>0 on a dry hex. Water next to it wakes it up.</em>' : ladder([['1 high', '1'], ['2 high', '3'], ['3 high', '7']]) + '<em>Bare trunks score 0.</em>'],
    mounts: ['Grey tokens stack up to 3.', ladder([['1 high', '1'], ['2 high', '3'], ['3 high', '7']]) + '<em>Only when touching another mountain.</em>'],
    fields: ['Yellow fields never stack.', ladder([['group of 2+', G.side === 'D' ? '6' : '5']]) + (G.side === 'D' ? '<em>One hex of the group must not be dry.</em>' : '<em>A lone field scores 0.</em>')],
    builds: ['A red building sits on one grey, trunk or red.', G.side === 'C' ? ladder([['4+ colours touch it', '8']]) : ladder([['3+ colours touch it', '5']])],
    water: G.side !== 'B' ? ['Blue water: your longest river counts.', ladder([['2', '2'], ['3', '5'], ['4', '8'], ['5', '11'], ['6', '15'], ['+1', '+4']])] : ['Water splits your valley into islands.', ladder([['each island', '5']]) + '<em>Empty hexes count as land.</em>'],
    animals: ['Each animal card scores its highest number showing.', '<em>Settle animals to uncover bigger numbers.</em>'],
    spirit: ['Your spirit card scores its own bonus once settled.', '<em>See it under My cards.</em>'],
    echo: ['Each echo block on your board scores.', ladder([['alone', '2'], ['with an animal or spirit', '5']])],
    refuge: ['A finished refuge scores its neighbours.', ladder([['each neighbour in its 2 colours', '3']]) + '<em>Only the token on top counts.</em>']
  };
  var h = '<div class="endbox ' + (ei && ei.last ? 'last' : '') + '"><h3>When the game ends</h3><p>' + (ei ? esc(ei.t) + ' ' : '') + 'It ends when the pouch cannot refill a pocket, or a player finishes a turn with 2 or fewer empty hexes. The round always finishes, so turns stay equal.</p></div>';
  h += '<table class="sctab"><tr><th></th><th></th>' + G.seats.map(function (x) { return '<th class="n">' + esc(x.name) + '</th>'; }).join('') + '</tr>';
  cats().forEach(function (c) { var r = rows[c[0]]; h += '<tr><td class="ic">' + catIcon(c, 'sp' + c[0]) + '</td><td><b>' + c[1] + '</b><div class="sl">' + r[0] + '</div><div class="sd">' + r[1] + '</div></td>' + col(c[0]) + '</tr>'; });
  h += '<tr class="tot"><td></td><td><b>Total</b></td>' + col('total') + '</tr></table>';
  b.innerHTML = h;
}
function renderCentral() {
  renderSide(); if ((myTurn() || UI.busy) && G.turn.took >= 0) return renderHand();
  var T = G.turn, can = myTurn() && T.took < 0 && !E.seat().offer, h = '';
  G.central.forEach(function (sp, i) {
    var can1 = can && (UI.mode !== 'tut' || !window.tutAllow || tutAllow({ t: 'take', i: i }));
    var taken = (T.took === i), HM = UI.look || UI.hintMove, hint = HM && HM.t === 'take' && HM.i === i;
    h += '<button type="button" class="pocket' + (can1 && sp.length ? ' glow' : '') + (taken ? ' taken' : '') + (hint ? ' hint' : '') + '" data-pocket="' + i + '"' + (can1 && sp.length ? '' : ' disabled') + ' aria-label="Pocket ' + (i + 1) + ': ' + sp.map(function (c) { return ART.NAME[c]; }).join(', ') + '">' +
      '<svg viewBox="0 0 76 78" aria-hidden="true">' + sp.map(function (c, j) { return ART.token(c, PXY[j][0], PXY[j][1], 18); }).join('') + '</svg></button>';
  });
  $('#central').innerHTML = h;
}
// beside the instruction: what is left in the pouch, or Undo after an early card, or how to move the rival's turn along
function renderSide() {
  var e = $('#tside'); if (!e) return;
  e.innerHTML = UI.busy ? (UI.say && UI.say.done || UI.skip ? '' : '<button type="button" class="btn ghostb" id="skipB" aria-label="Skip to the end of this turn">Skip</button>') + (UI.go ? '<button type="button" class="btn primary" id="goOn">Continue</button>' : '') : myTurn() && G.turn.took < 0 && UI.undo.length ? undoBtn() :
    '<span class="pouch" title="Tokens left in the pouch"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1.5 3h-3zM7.5 8.5C4 11 3.5 20 12 20s8-9 4.5-11.5z"/></svg><span><b>' + E.bagCount() + '</b> left</span></span>';
}
function phone() { return window.matchMedia('(max-width:759px)').matches; }
function wide() { return false; }   // one layout everywhere: the board is the screen, info lives in panels
// one valley drawing for the big board and the small rival boards. o: glow{k:1|2}, gain{k:n}, ghost, hint, plan{k:label}, marks{k:1}, f (filter id prefix)
function valleySVG(s, o) {
  o = o || {}; var r = 40, wh = boardWH(r), pad = 12, f = o.f || 'm', glow = o.glow || {}, gain = o.gain || {}, plan = o.plan || {}, hp = o.hint;
  var top = r * .3, bot = r * .25;   // room for the lift of a stack above the top row and the board's thickness below the last
  var W = wh[0] + pad * 2, H = wh[1] + pad * 2 + 4 + top + bot, C = E.cells(G.side);
  var h = ART.defs(f);
  h += '<g filter="url(#' + f + 'sh2)">' + C.list.map(function (k) { var xy = hexXY(k, r); return '<polygon points="' + ART.hexPts(xy[0], xy[1] + 8, r + 9) + '" class="edge"/>'; }).join('') + '</g>';
  h += '<g>' + C.list.map(function (k) { var xy = hexXY(k, r); return '<polygon points="' + ART.hexPts(xy[0], xy[1], r + 9) + '" class="plate"/>'; }).join('') + '</g>';
  Object.keys(MF.HOLES[G.side] || {}).forEach(function (k) { var p = k.split(','), xy = colXY(+p[0], +p[1], r); h += ART.pit(xy[0], xy[1], r); });
  var gh = '';   // the +N pills: drawn after every hex so no token covers them
  C.list.slice().sort(function (a, b) { return hexXY(a, r)[1] - hexXY(b, r)[1]; }).forEach(function (k) {
    var xy = hexXY(k, r), st = s.board[k] || [], g = glow[k], cls = 'hx' + (g ? (o.still ? ' fitk' : ' glow') + (g === 2 ? ' home' : '') : '') + (o.flash === k ? ' land' : '') + (o.aim === k ? ' aim' : '') + (hp && hp.k === k ? ' hint' : '') + (plan[k] ? ' plan' : '') + (E.dry(s, k) ? ' dry' : '') + (o.ref && o.ref[k] ? ' refg' : '');
    h += '<g class="' + cls + '"' + (o.still ? '' : ' data-k="' + k + '"') + (plan[k] ? ' data-need="' + esc(plan[k].t) + '"' : '') + (g && !o.still ? ' data-legal="1"' : '') + '>';
    h += '<polygon points="' + ART.hexPts(xy[0], xy[1], r - 2) + '" class="cell"/>' + (E.dry(s, k) ? ART.cracks(xy[0], xy[1], r) : '');
    if (g) h += '<polygon points="' + ART.hexPts(xy[0], xy[1], r - 4) + '" class="ring"/>';
    if (plan[k]) h += '<g class="ghost">' + ART.terrain(st.concat(plan[k].add), xy[0], xy[1], r, f) + '</g>';
    if (o.marks && o.marks[k]) h += '<polygon points="' + ART.hexPts(xy[0], xy[1], r - 4) + '" class="rmark"/>';
    var rf = E.refAt(s, k); if (rf) h += ART.refRing(xy[0], xy[1], r, rf.done);
    h += ART.terrain(st, xy[0], xy[1], r, f, false, o.z);
    if (rf && rf.cubes.length) h += '<g class="cub">' + rf.cubes.slice(-3).map(function (id, i, a) { var q = r * (a.length > 1 ? .62 : .9); return ART.cube(E.card(id).an, xy[0] + (i - (a.length - 1) / 2) * r * .6, ART.topY(st, xy[1], r), q, '#ffe3b3', f); }).join('') + '</g>';
    if (s.cubes[k]) { var cv = s.cubes[k], an = typeof cv === 'number' ? E.card(cv).an : E.card(+String(cv).slice(1)).an; h += '<g class="cub">' + (typeof cv !== 'number' && E.on('gift') ? ART.pawn(an, xy[0], ART.topY(st, xy[1], r), r * .9, f) : ART.cube(an, xy[0], ART.topY(st, xy[1], r), r * .9, typeof cv === 'number' ? '#ffe3b3' : '#e6d3fb', f)) + '</g>'; }
    if (s.echo && s.echo[k]) h += '<g class="cub">' + ART.cube('echo', xy[0] + (s.cubes[k] ? r * .4 : 0), ART.topY(st, xy[1], r) + (s.cubes[k] ? r * .28 : 0), r * (s.cubes[k] ? .62 : .8), '#a5e3dc', f) + '</g>';
    if (plan[k]) h += '<polygon points="' + ART.hexPts(xy[0], xy[1], r - 4) + '" class="pring"/>';
    if (g === 2 && o.ghost) h += '<g class="ghost">' + ART.animal(o.ghost, xy[0], ART.topY(st, xy[1], r) - r * .05, r * .62, '#6b4e3a', f) + '</g>';
    h += '</g>';
    if (g && gain[k]) { var cy = st.length ? xy[1] + r * .87 : xy[1] + r * .3 + 11; gh += '<g class="gain" transform="translate(' + xy[0] + ',' + cy + ') scale(' + (o.z || 1) + ') translate(' + -xy[0] + ',' + -cy + ')"><rect x="' + (xy[0] - 18) + '" y="' + (cy - 11) + '" width="36" height="22" rx="11"/><text x="' + xy[0] + '" y="' + (cy + 5.5) + '">' + (gain[k] > 0 ? '+' + gain[k] : '\u2212' + (-gain[k])) + '</text></g>'; }
  });
  return { vb: (-pad) + ' ' + (-pad - top) + ' ' + W + ' ' + H, html: h + gh };
}
function renderMap() {
  var s = G.seats[UI.view], svg = $('#map');
  var mine = myTurn() && UI.view === G.cur, glow = {}, ghost = null, plan = null;
  if (mine && window.GXST && GXST.active && GXST.active() && !UI.sel && G.turn.hand.length) UI.sel = { kind: 'tok', h: 0 };   // lessons start with the first token picked, so the glowing hexes show
  var sel = UI.sel;
  if (mine && sel && sel.kind === 'tok' && G.turn.hand[sel.h]) E.spots(s, G.turn.hand[sel.h]).forEach(function (k) { if (UI.mode !== 'tut' || !window.tutAllow || tutAllow({ t: 'place', h: sel.h, k: k })) glow[k] = 1; });
  if (mine && sel && sel.kind === 'card') { var id = sel.ci === 'S' ? s.spirit.id : (s.cards[sel.ci] || {}).id; if (id) { ghost = E.card(id).an; Object.keys(E.cubeSpots(s, id)).forEach(function (k) { glow[k] = 2; }); if (!Object.keys(glow).length) { var pl = planFor(s, id); if (pl) plan = pl.labels; } } }
  var refs = {}, gain = {}, base = (mine && sel) ? E.score(s).total : 0;
  if (mine && sel && Object.keys(glow).length) Object.keys(glow).forEach(function (k) {
    var c = JSON.parse(JSON.stringify({ board: s.board, cubes: s.cubes, cards: s.cards, done: s.done, spirit: s.spirit, ref: s.ref, echo: s.echo }));
    if (glow[k] === 1) { var hc = G.turn.hand[sel.h], rr = E.refAt(c, k) || (!E.plain(c, k, hc) && E.refOpen(c, k, hc)); if (rr) { refs[k] = 1; rr.k = k; if ((c.board[k] || []).length === 3) rr.done = true; } }
    if (glow[k] === 1) (c.board[k] = c.board[k] || []).push(G.turn.hand[sel.h]);
    else if (sel.ci === 'S') { c.cubes[k] = 'S' + c.spirit.id; c.spirit.placed = true; } else if (E.card(c.cards[sel.ci].id).echo) { c.echo[k] = 1; c.cards[sel.ci].left--; } else { if (!E.refAt(c, k)) c.cubes[k] = 1; c.cards[sel.ci].left--; }
    gain[k] = E.score(c).total - base;
  });
  var gv = Object.keys(gain).map(function (k) { return gain[k]; }), low = Math.min.apply(null, gv), all = Object.keys(gain).length;
  if (all > 3) Object.keys(gain).forEach(function (k) { if (gain[k] === low && low >= 0) delete gain[k]; });   // calm board: only the hexes that score more than the rest carry a number
  var wh = boardWH(40), box = $('#mapw').getBoundingClientRect(), sc = Math.min(box.width / (wh[0] + 24), box.height / (wh[1] + 50));   // small boards (short phones, 4 players): numbers keep 14 px
  var v = valleySVG(s, { z: sc > 0 ? Math.min(1.7, Math.max(1, 14.4 / 18 / sc)) : 1, glow: glow, ref: refs, gain: gain, ghost: ghost, aim: UI.look && UI.look.k, hint: UI.hintMove, plan: plan, marks: G.seats[UI.view].ai || UI.view !== firstHuman() ? UI.rivalMark : null, flash: UI.flash, f: 'm' });
  svg.setAttribute('viewBox', v.vb); svg.innerHTML = v.html; UI.flash = null;
  $$('[data-k]', svg).forEach(function (g) { g.onclick = function () { }; });   // iOS Safari sends no click for plain SVG shapes: a handler makes hex taps work
  svg.setAttribute('aria-label', (UI.view === firstHuman() && !s.ai ? 'Your' : s.name + '\'s') + ' valley');
  var vb = $('#vbanner'), other = UI.view !== firstHuman() && humans() === 1;
  vb.hidden = !other || G.over || phone();   // phones say it in the card header
  if (other) vb.innerHTML = '<b>' + esc(s.name) + '\'s valley</b>' + (UI.busy || s === E.seat() && s.ai ? '' : '<button type="button" class="btn" id="backB">Back to mine</button>');
}
// the small boards beside yours on a PC: every rival, live, with its score chips and cards
function renderRivals() {
  var p = $('#rivalp'); if (!p || !wide()) return;
  var h = '';
  G.seats.forEach(function (s, i) {
    if (i === UI.view) return;
    var playing = i === G.cur && !G.over && (UI.busy || s.ai);
    var v = valleySVG(s, { marks: playing || (UI.recap && UI.rivalMark && i === UI.lastAI) ? UI.rivalMark : null, flash: i === UI.miniFlash ? UI.flashK : null, f: 'r' + i, still: true });
    h += '<section class="rv1' + (playing ? ' on' : '') + '" data-rv="' + i + '"><div class="rvh"><b>' + esc(s.name) + (s.name === 'You' ? '' : '\'s valley') + '</b><span class="rvs">' + E.score(s).total + '</span>' + (playing ? '<em>playing</em>' : '') + '</div>' +
      '<svg class="mini" id="mini' + i + '" viewBox="' + v.vb + '" role="img" aria-label="' + esc(s.name) + ' valley">' + v.html + '</svg>' +
      chipRow(s, i, 'rvc') + '<div class="rvcards">' + (s.spirit && !s.spirit.placed ? cardHTML(s.spirit.id, { attr: 'data-rc="' + i + ':S"' }) : '') + s.cards.map(function (c, j) { return cardHTML(c.id, { attr: 'data-rc="' + i + ':' + j + '"', left: c.left }); }).join('') + (s.cards.length ? '' : '<span class="hn">No animal cards yet.</span>') + '</div>' +
      (s.done.length ? '<span class="donec">' + s.done.length + ' card' + (s.done.length > 1 ? 's' : '') + ' finished</span>' : '') + '</section>';
  });
  p.innerHTML = h; UI.miniFlash = null;
}
// ---------- score chips: every landscape for you and a rival, always on screen ----------
var CATS = [['trees', 'Trees', 'leaf'], ['mounts', 'Mountains', 'mount'], ['fields', 'Fields', 'field'], ['builds', 'Buildings', 'build'], ['water', 'River', 'water'], ['animals', 'Animals', 'an'], ['spirit', 'Spirit', 'sp'], ['refuge', 'Refuges', 'ref'], ['echo', 'Echoes', 'echo']];
function cats() { return CATS.filter(function (c) { return c[0] === 'spirit' ? G.spirits : c[0] === 'refuge' ? !!G.refuge : c[0] === 'echo' ? E.on('echo') : true; }).map(function (c) { return c[0] === 'water' && G.side === 'B' ? ['water', 'Islands', 'water'] : c; }); }
function catIcon(c, f) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (c[2] === 'echo' ? ART.cube('echo', 12, 13, 19, '#a5e3dc', f) : c[2] === 'an' ? ART.cube('fox', 12, 13, 19, null, f) : c[2] === 'ref' ? ART.pileIcon(['mount', 'mount', 'water', 'water'], f) : c[2] === 'sp' ? ART.cube('lion', 12, 13, 19, '#e6d3fb', f) : ART.defs(f) + ART.token(c[2], 12, 10.5, 9.8)) + '</svg>'; }
function chipRow(s, i, cls) { var sc = E.score(s); return '<div class="' + cls + '">' + cats().map(function (c) { return '<span class="chip1" data-chip="' + c[0] + '" data-cs="' + i + '" title="' + c[1] + '">' + catIcon(c, 'q' + i + c[0]) + '<b>' + sc[c[0]] + '</b></span>'; }).join('') + '</div>'; }
function chipFoe() { var me = firstHuman(); if (UI.view !== me) return UI.view; var best = -1, bv = -1; G.seats.forEach(function (s, i) { if (i === me) return; var v = E.score(s).total; if (v > bv) { bv = v; best = i; } }); return best; }
function renderChips() {
  var me = firstHuman(), foe = G.np > 1 ? chipFoe() : -1, a = E.score(G.seats[me]), b = foe >= 0 ? E.score(G.seats[foe]) : null;
  var h = '<div class="clg"><span class="lme">' + (humans() > 1 ? esc(G.seats[me].name) : 'You') + '</span>' + (b ? '<span class="lfoe">' + esc(G.seats[foe].name) + '</span>' : '') + '</div>';
  cats().forEach(function (c) { h += '<span class="chip" data-chip="' + c[0] + '" title="' + c[1] + '">' + catIcon(c, 'c' + c[0]) + '<span class="cv"><b data-cs="' + me + '">' + a[c[0]] + '</b>' + (b ? '<i data-cs="' + foe + '">' + b[c[0]] + '</i>' : '') + '</span></span>'; });
  $('#chips').innerHTML = h;
}
// why a score changed: one short reason per landscape
function explain(s, b0, b1, k, mv) {
  var out = [], st = k ? (s.board[k] || []) : [], hgt = st.length, nm = function (c) { return c[1].toLowerCase(); };
  cats().forEach(function (c) {
    var d = (b1[c[0]] || 0) - (b0[c[0]] || 0); if (!d) return;
    var why = '';
    if (c[0] === 'trees') why = G.side === 'D' && st[hgt - 1] === 'water' ? 'water reached it' : st[hgt - 1] === 'leaf' ? 'tree ' + hgt + ' tall' : 'taller tree';
    if (c[0] === 'mounts') why = d > 0 ? 'peaks touching' : 'peak changed';
    if (c[0] === 'fields') why = G.side === 'D' && st[hgt - 1] === 'water' ? 'water reached them' : d > 0 ? 'a group of 2+' : 'two groups joined';
    if (c[0] === 'builds') why = (G.side === 'C' ? 4 : 3) + ' colours touch it';
    if (c[0] === 'water') why = G.side !== 'B' ? 'river ' + b1.river + ' long' : b1.islands + ' island' + (b1.islands > 1 ? 's' : '');
    if (c[0] === 'animals') why = (mv && mv.name ? mv.name + ' moved in' : 'animal moved in');
    if (c[0] === 'spirit') why = 'spirit bonus';
    if (c[0] === 'echo') why = d === 2 ? 'alone, 5 with an animal' : 'shares its hex';
    if (c[0] === 'refuge') why = 'its neighbours';
    out.push({ c: c[0], d: d, why: why, label: c[1] });
  });
  return out;
}
function gainText(ex) { return ex.slice().sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); }).slice(0, 2).map(function (e) { return (e.d > 0 ? '+' : '\u2212') + Math.abs(e.d) + ' ' + e.label.toLowerCase() + ' (' + e.why + ')'; }).join(', ') + '.'; }
function flyGains(s, si, k, ex, svgSel, wait) {
  if (!moving()) return;
  var d = ex.reduce(function (t, e) { return t + e.d; }, 0), p = hexScreen(k, svgSel), tgt = $('.pill[data-seat="' + si + '"] b'); if (!d || !p || !tgt) return;
  // start over a free neighbour: up, upper right, upper left, lower right, lower left, down (centres sqrt(3)*r apart, board units)
  var C = E.cells(G.side), r = 40, xy = hexXY(k, r), at = function (o) { var x = xy[0] + o[0], y = xy[1] + o[1]; return C.list.filter(function (q) { var h2 = hexXY(q, r); return Math.abs(h2[0] - x) < .5 && Math.abs(h2[1] - y) < .5; })[0]; };
  var nb = [[0, -R3 * r], [1.5 * r, -R3 * r / 2], [-1.5 * r, -R3 * r / 2], [1.5 * r, R3 * r / 2], [-1.5 * r, R3 * r / 2], [0, R3 * r]].filter(function (o) { var q = at(o); return !q || !(s.board[q] || []).length; });
  var o = nb.length ? nb[0] : [0, -R3 * r], x = Math.min(Math.max(p[0] + o[0] * p[2], 24), innerWidth - 24), y = Math.min(Math.max(p[1] + o[1] * p[2], 24), innerHeight - 24);
  var tb = tgt.getBoundingClientRect(), e = document.createElement('div'); e.className = 'flyn' + (d < 0 ? ' neg' : '') + (s.ai ? ' rv' : ''); e.textContent = (d > 0 ? '+' : '\u2212') + Math.abs(d);
  e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.animationDelay = wait + 'ms';
  document.body.appendChild(e);
  // the bubble rests lifted 130% of its height (mffly): anchor it so that resting centre is (x, y)
  var top = y + e.offsetHeight * .8; e.style.top = top + 'px'; e.style.setProperty('--dx', (tb.left + tb.width / 2 - x) + 'px'); e.style.setProperty('--dy', (tb.top + tb.height / 2 - top) + 'px');
  setTimeout(function () { e.remove(); }, 1300 + wait);
}
// ---------- planning: how far a card is from your valley ----------
function needFor(st, n, cube) {   // tokens to add so this hex shows n, or null if it can't any more
  var h = st.length;
  if (E.shows(st, n)) return [];
  if (cube) return null;
  if (n === 'trunk1' || n === 'red1') return h ? null : needStack(n);
  if (n === 'water' || n === 'field') return h ? null : [n];
  if (n.indexOf('mount') === 0) { var N = +n[5]; return st.every(function (x) { return x === 'mount'; }) && h < N ? Array(N - h).fill('mount') : null; }
  if (n.indexOf('tree') === 0) { var T = +n[4]; if (!st.every(function (x) { return x === 'trunk'; }) || h > T - 1) return null; var a = Array(T - 1 - h).fill('trunk'); a.push('leaf'); return a; }
  if (n === 'build') { if (!h) return ['mount', 'build']; if (h === 1 && /mount|trunk|build/.test(st[0])) return ['build']; return null; }
  return null;
}
function planFor(s, id) {   // cheapest way to build this card's habitat on s: {cost, labels{k:'+1 grey'}, add{colour:n}}
  var pat = E.card(id).pat, best = null;
  E.ways(G.side, id).forEach(function (w) {
      var k, cost = 0, ok = true, adds = {};
      for (var i = 0; i < pat.length; i++) {
        k = w.ks[i];
        var nd = needFor(s.board[k] || [], pat[i].n, !!s.cubes[k] || !!(s.echo && s.echo[k]));
        if (pat[i].cube && (E.card(id).echo ? s.echo && s.echo[k] : s.cubes[k])) nd = null;
        if (!nd) { ok = false; break; }
        if (nd.length) { adds[k] = nd; cost += nd.length; }
      }
      if (ok && (!best || cost < best.cost)) best = { cost: cost, adds: adds };
  });
  if (!best) return null;
  var labels = {}, tot = {};
  Object.keys(best.adds).forEach(function (k) { var c = {}; best.adds[k].forEach(function (x) { c[x] = (c[x] || 0) + 1; tot[x] = (tot[x] || 0) + 1; }); labels[k] = Object.keys(c).map(function (x) { return c[x] + ' ' + (c[x] > 1 ? PLURAL[x] : ONE[x]); }).join(', '); labels[k] = { t: labels[k], add: best.adds[k] }; });
  return { cost: best.cost, labels: labels, tot: tot };
}
function planText(pl) { return Object.keys(pl.tot).map(function (x) { return pl.tot[x] + ' ' + (pl.tot[x] > 1 ? PLURAL[x] : ONE[x]); }).join(', '); }
var ONE = { water: 'water', mount: 'mountain', trunk: 'trunk', leaf: 'leaf', field: 'field', build: 'building' };
var A1 = { water: 'water', mount: 'a mountain', trunk: 'a trunk', leaf: 'leaves', field: 'a field', build: 'a building' };
var PLURAL = { water: 'water', mount: 'mountains', trunk: 'trunks', leaf: 'leaves', field: 'fields', build: 'buildings' };
function turnsLeft(s) {   // rough turns before this valley or the pouch ends the game
  var e = E.empties(s), v = e <= 2 ? 0 : Math.ceil((e - 2) / 3), p = Math.floor(E.bagCount() / (G.solo ? 9 : 3) / Math.max(1, G.np)) + 1;
  return Math.min(v, p);
}
function endInfo() {   // the countdown line, or null while the end is far
  if (G.over || G.np < 1) return null;
  if (G.last) { var fin = E.seat(); return { last: true, t: 'Last round! ' + (fin.ai ? fin.name + ' plays its final turn.' : 'This is your final turn.') }; }
  var bi = -1, bt = 99, be = 0; G.seats.forEach(function (s, i) { var e = E.empties(s), t = e <= 2 ? 0 : Math.ceil((e - 2) / 3); if (t < bt) { bt = t; bi = i; be = e; } });
  var pt = Math.floor(E.bagCount() / (G.solo ? 9 : 3) / Math.max(1, G.np)) + 1;
  if (pt < bt && pt <= 3) return { t: 'Pouch almost empty: about ' + pt + ' turn' + (pt > 1 ? 's' : '') + ' left.' };
  if (bt > 3) return null;
  var who = G.seats[bi], nm = who.ai || humans() > 1 ? who.name + ' has' : 'you have';
  return { t: (bt <= 1 ? 'Could end next turn' : '~' + bt + ' turns left') + ': ' + nm + ' ' + be + ' empty hexes. End at 2.' };
}
function renderEnd() { var e = $('#endw'), i = endInfo(); e.hidden = !i; if (i) { var c = i.t.indexOf(':'); e.innerHTML = c < 0 ? esc(i.t) : '<b>' + esc(i.t.slice(0, c)) + '</b><span class="ed">' + esc(i.t.slice(c)) + '</span>'; e.title = i.t; e.classList.toggle('last', !!i.last); } }
function cardSVG(id, left, big) {
  var c = E.card(id), pat = c.pat, rr = big ? 15 : 9.5, pts = [], q = 0, ar = 0;
  pat.forEach(function (p, i) { if (i) { var d = E.DIRS[p.d]; q += d[0]; ar += d[1]; } pts.push([1.5 * q * rr, R3 * (ar + q / 2) * rr, p]); });
  var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
  var w = maxx - minx + rr * 2.1, h = maxy - miny + rr * 2.3, f = 'k' + id + (big ? 'b' : ''), o = '<svg class="pat" viewBox="' + (minx - rr * 1.05) + ' ' + (miny - rr * 1.35) + ' ' + w + ' ' + h + '" aria-hidden="true">' + ART.defs(f);
  pts.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p) { var st = needStack(p[2].n); o += '<polygon points="' + ART.hexPts(p[0], p[1], rr * .97) + '" class="cell"/>'; });
  pts.forEach(function (p) { var st = needStack(p[2].n); o += ART.terrain(st, p[0], p[1], rr, f, true); if (p[2].cube) { var ty = p[1] - (st.length - 1) * rr * .204; o += '<circle cx="' + p[0] + '" cy="' + ty + '" r="' + rr * .5 + '" fill="' + (c.echo ? '#a5e3dc' : '#ffe3b3') + '" stroke="#7a4d22" stroke-width="' + rr * .1 + '"/>' + ART.animal(c.an, p[0], ty, rr * .78, '#3a2513', f); } });
  pts.forEach(function (p) { var n = needStack(p[2].n).length; if (n > 1) o += ART.badge(n, p[0] + rr * .72, p[1] + rr * .5, big ? rr * .34 : Math.max(rr * .5, Math.max(w, h) / 68 * 8.6)); });   // on top of every disc: the height must read on a phone
  return o + '</svg>';
}
function needStack(n) { if (n === 'trunk1') return ['trunk']; if (n === 'red1') return ['build']; if (n === 'water' || n === 'field') return [n]; if (n === 'build') return ['mount', 'build']; if (n.indexOf('mount') === 0) return Array(+n[5]).fill('mount'); var h = +n[4], a = Array(h - 1).fill('trunk'); a.push('leaf'); return a; }
function trackHTML(id, left) {
  var c = E.card(id); if (c.echo) return '<div class="track ek">' + [0, 1].map(function (i) { var used = left != null && i < 2 - left; return '<span class="slot' + (used ? ' open' : '') + '">' + (used ? '\u2713' : '<i>\u25cf</i>') + '</span>'; }).join('') + '<b>2/5</b></div>';
  if (!c.pts) return '<div class="track sp">' + spiritText(c.sc) + '</div>';
  var n = c.pts.length - (left == null ? c.pts.length : left), h = '<div class="track">';
  c.pts.forEach(function (v, i) { h += '<span class="slot' + (i < n ? ' open' : '') + (i === n - 1 ? ' now' : '') + '">' + (i < n ? v : '<i>' + v + '</i>') + '</span>'; });
  return h + '</div>';
}
function spiritText(k) { return { fieldsBig: 'Fields: 2 each, 10 if 3+', fieldsAll: 'Every field group: 5', trees23: 'Trees 2-3 high: +4 each', trees331: 'Trees: 3 / 3 / 1 by height', buildGroups: 'Building groups: +4 each', buildGroups2: 'Groups of 2+ buildings: +6', mount23: 'Peaks 2-3 high: +4 each', mount331: 'Peaks: 3 / 3 / 1 by height', waterGroups: 'Water groups of 2+: +7', waterEach: 'Every water token: +2', friends: 'Animals beside it: +2 each' }[k]; }
function planBadge(pl) { if (!pl) return '<span class="rdy nob">No room</span>'; if (!pl.cost) return '<span class="rdy fitb">Fits now</span>'; return '<span class="rdy farb">Needs ' + pl.cost + '<i> token' + (pl.cost > 1 ? 's' : '') + '</i></span>'; }
function cardHTML(id, o) {
  o = o || {}; var c = E.card(id);
  return '<button type="button" class="acard' + (c.pts || c.echo ? '' : ' spirit') + (c.echo ? ' ekc' : id > 50 ? ' box3' : '') + (o.sel ? ' sel' : '') + (o.ready ? ' ready' : '') + (o.hint ? ' hint' : '') + (o.dim ? ' dim' : '') + (o.can || o.ready ? ' playable' : '') + '" ' + (o.attr || '') + ' aria-label="' + esc(c.name) + (c.echo ? ', echo card' : c.pts ? ', animal card' : ', spirit card') + (o.ready ? ', home ready' : '') + '">' +
    '<span class="ahead"><svg viewBox="0 0 30 30" aria-hidden="true">' + ART.defs('a' + id) + ART.animal(c.an, 15, 15, 28, c.echo ? '#1d6f68' : c.pts ? '#4a3020' : '#6a4496', 'a' + id) + '</svg><span class="nm">' + esc(c.name.replace(/^Spirit of the /, '')) + '</span></span>' +
    cardSVG(id) + trackHTML(id, o.left) + (o.ready ? '<span class="rdy">Ready</span>' : o.fit ? '<span class="rdy fitb">Fits now</span>' : o.showPlan ? planBadge(o.plan) : '') + '</button>';
}
// a refuge tile: its stack to build, its 2 colours, how far it is
function tileHTML(id, o) {
  o = o || {}; var t = E.tile(id), n = o.r && o.r.k ? (o.s.board[o.r.k] || []).length : 0;
  return '<button type="button" class="acard tile' + (o.can ? ' playable' : '') + (o.hint ? ' hint' : '') + '" ' + o.attr + ' aria-label="' + esc(t.name) + ', refuge: ' + t.st.map(function (c) { return ART.NAME[c]; }).join(', then ') + '"><span class="ahead"><span class="nm">' + esc(t.name) + '</span></span>' +
    '<svg class="pat" viewBox="0 0 60 56" aria-hidden="true">' + ART.pileIcon(t.st, 'tl' + id, true) + '</svg><div class="track rf"><b>3</b>' + t.cols.map(function (c) { return dotSVG(c); }).join('') + '</div>' + (o.r ? '<span class="rdy farb">' + (n ? n + ' of 4' : 'Not begun') + '</span>' : '') + '</button>';
}
function dotSVG(c) { return '<svg class="dot" viewBox="0 0 24 26" aria-hidden="true">' + ART.token(c, 12, 11, 10) + '</svg>'; }
function undoBtn() { var can = UI.undo.length > 0 && !UI.busy; return '<button type="button" class="btn ghostb" id="undoB" aria-label="Undo last action" title="Undo last action"' + (can ? '' : ' disabled aria-disabled="true"') + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M4 12h10a5 5 0 0 1 0 10h-3"/></svg><span>Undo</span></button>'; }
function renderHand() {
  var T = G.turn, mine = myTurn(), HM = UI.look || UI.hintMove, h = '<div class="handrow">';
  T.hand.forEach(function (c, i) { var on = mine ? UI.sel && UI.sel.kind === 'tok' && UI.sel.h === i : HM && HM.t === 'place' && HM.h === i, hint = mine && HM && HM.t === 'place' && HM.h === i;
    h += '<button type="button" class="htok' + (UI.fresh && moving() ? ' fresh' : '') + (on ? ' sel' : '') + (hint ? ' hint' : '') + '" data-t="' + i + '"' + (mine ? ' data-h="' + i + '"' : ' disabled') + ' aria-label="' + (mine ? 'Place ' : '') + ART.NAME[c] + ', token ' + (i + 1) + ' of ' + T.hand.length + '">' + tokSVG(c) + '<span>' + ART.NAME[c] + '</span></button>'; });
  UI.fresh = false;
  if (mine) { var canEnd = E.legal({ t: 'end' }); h += '<span class="sp"></span>' + undoBtn() + '<button type="button" class="btn primary' + (canEnd ? ' go' : '') + '" id="endB"' + (canEnd ? '' : ' aria-disabled="true"') + '>End turn</button>'; }
  $('#central').innerHTML = h + '</div>';
}
function renderStrip(rowH, mineH, rowL, mineL, refH, refL) {   // the cards on the table; phone: pages of 2 cards (no sideways overflow)
  var sp = $('#strip'); if (!sp) return;
  var cut = function (h) { return h.split(/(?=<button type="button" class="acard)|(?=<span class="(?:hn|donec)")/).filter(Boolean); };
  var grp = function (cls, l, a) { return '<div class="sgrp ' + cls + '"><h3>' + l + '</h3><div class="srow">' + a.join('') + '</div></div>'; };
  if (!window.matchMedia('(max-width:759px)').matches) { sp.innerHTML = grp('sg-row', rowL, cut(rowH)) + grp('sg-mine', mineL, cut(mineH)) + (refH ? grp('sg-ref', refL, cut(refH)) : ''); return; }
  // phones: one tab at a time, two cards to a page. While a rival's valley is on screen the header says whose it is.
  var foe = UI.view !== firstHuman() && humans() === 1, vs = G.seats[UI.view], row = UI.tab === 'row' && (!foe || UI.busy), rfT = UI.tab === 'refuge' && refH && (!foe || UI.busy), items = cut(row ? rowH : rfT ? refH : mineH), n = Math.max(1, Math.ceil(items.length / 2));
  UI.sp = ((UI.sp || 0) % n + n) % n;
  var tab = function (id, l) { return '<button type="button" role="tab" class="tab' + (UI.tab === id ? ' on' : '') + '" data-tab="' + id + '" aria-selected="' + (UI.tab === id) + '">' + l + '</button>'; };
  var ready = myTurn() && !row ? false : myTurn() && E.moves().some(function (m) { return m.t === 'cube'; });
  sp.innerHTML = (foe ? '<div class="shead foe"><b>' + (row ? 'Animals to invite' : rfT ? 'Refuges' : esc(vs.name) + '\'s valley and cards') + '</b>' + (UI.busy || E.seat().ai ? '' : '<button type="button" class="btn" id="backB">Back to mine</button>') + '</div>' :
    '<div class="shead' + (refH ? ' four' : '') + '" role="tablist">' + tab('row', 'Animals') + (refH ? tab('refuge', 'Refuges') : '') + tab('mine', 'My cards <em' + (ready ? ' class="rd"' : '') + '>' + (ready ? 'Ready' : E.active(vs) + '/4') + '</em>') + '<button type="button" class="tab sc" data-pp="score" aria-expanded="false">Scoring</button></div>') +
    '<div class="srow">' + items.slice(UI.sp * 2, UI.sp * 2 + 2).join('') + (n > 1 && row ? '<button type="button" class="spg all" id="spAll" aria-label="Compare all ' + items.length + ' animals"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><b>All ' + items.length + '</b></button>' : n > 1 ? '<button type="button" class="spg" id="spNext" aria-label="More cards, page ' + (UI.sp + 1) + ' of ' + n + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><b>' + (UI.sp + 1) + '/' + n + '</b></button>' : '') + '</div>';
}
function renderDock() {
  var T = G.turn, s = G.seats[UI.view], mine = myTurn(), h = '', cs = E.seat(), both = false, HM = UI.look || UI.hintMove;
  var act = E.active(s);
  var canTake = mine && !T.tookCard && !T.swapped && E.active(cs) < 4;
  var rowL = 'Animals to invite' + (canTake ? ' <em>take 1</em>' : ''), mineL = (s.name === 'You' ? 'Your' : esc(s.name) + '\'s') + ' cards <em>' + act + '/4</em>' + (!both && UI.tab === 'row' && mine && s.cards.some(function (c) { return Object.keys(E.cubeSpots(s, c.id)).length; }) ? ' <em class="rd">home ready</em>' : '');
  var rowH = '', mineH = '', ps = cs.ai ? G.seats[firstHuman()] : cs;
  G.row.forEach(function (id, i) { var hint = HM && HM.t === 'card' && HM.i === i, pl = planFor(ps, id); rowH += cardHTML(id, { attr: 'data-row="' + i + '"', hint: hint, dim: !canTake, can: canTake, fit: pl && pl.cost === 0, plan: pl, showPlan: true }); });
  if (!G.row.length) rowH += '<span class="hn">No animals left to invite.</span>';
  if (s.spirit && !s.spirit.placed) { var rs = mine && Object.keys(E.cubeSpots(s, s.spirit.id)).length; mineH += cardHTML(s.spirit.id, { attr: 'data-ci="S"', sel: UI.sel && UI.sel.ci === 'S', ready: rs }); }
  s.cards.forEach(function (c, i) { var ready = mine && Object.keys(E.cubeSpots(s, c.id)).length, hint = HM && HM.t === 'cube' && HM.ci === i, pl = !ready ? planFor(s, c.id) : null; mineH += cardHTML(c.id, { attr: 'data-ci="' + i + '"' + (UI.justCard === c.id ? ' data-just="1"' : ''), left: c.left, sel: UI.sel && UI.sel.kind === 'card' && UI.sel.ci === i, ready: ready, hint: hint, plan: pl, showPlan: !ready && !s.ai }); });
  if (s.ref) s.ref.forEach(function (r, i) { if (!r.done) mineH += tileHTML(r.id, { attr: 'data-myref="' + i + '"', r: r, s: s }); });
  var refH = '', canRef = mine && E.moves().some(function (m) { return m.t === 'refuge'; }), nref = (s.ref || []).filter(function (r) { return r.done; }).length;
  if (G.refuge) { E.refTiles().forEach(function (id, i) { if (id) refH += tileHTML(id, { attr: 'data-refuge="' + i + '"', can: canRef, hint: HM && HM.t === 'refuge' && HM.i === i }); }); if (!refH) refH = '<span class="hn">No refuges left.</span>'; }
  if (!act) mineH += '<span class="hn">No cards yet.' + (s.ai ? '' : ' Invite an animal.') + '</span>';
  if (s.done.length || nref || (s.spirit && s.spirit.placed)) mineH += '<span class="donec">' + (s.done.length || !nref ? s.done.length + ' done' : '') + (nref ? (s.done.length ? ' + ' : '') + nref + ' refuge' + (nref > 1 ? 's' : '') : '') + (s.spirit && s.spirit.placed ? ' + spirit' : '') + '</span>';
  if (both) h = '<h2 class="dh">' + mineL + '</h2><div class="cards">' + mineH + '</div><h2 class="dh">' + rowL + '</h2><div class="cards">' + rowH + '</div>';
  else h = '<div class="tabs" role="tablist"><button type="button" role="tab" class="tab' + (UI.tab === 'row' ? ' on' : '') + '" data-tab="row" aria-selected="' + (UI.tab === 'row') + '">' + rowL + '</button>' +
    '<button type="button" role="tab" class="tab' + (UI.tab === 'mine' ? ' on' : '') + '" data-tab="mine" aria-selected="' + (UI.tab === 'mine') + '">' + mineL + '</button>' + (refH ? '<button type="button" role="tab" class="tab' + (UI.tab === 'refuge' ? ' on' : '') + '" data-tab="refuge" aria-selected="' + (UI.tab === 'refuge') + '">Refuges</button>' : '') + '</div><div class="cards">' + (UI.tab === 'row' ? rowH : UI.tab === 'refuge' && refH ? refH : mineH) + '</div>';
  $('#dockbody').innerHTML = h;
  renderStrip(rowH, mineH, 'Animals to invite' + (canTake ? ' <em>take 1</em>' : ''), mineL, refH, 'Refuges' + (canRef ? ' <em>take 1</em>' : ''));
  UI.justCard = null;
}
function tokenTip(c) { return G.side === 'C' && c === 'build' ? 'On grey, trunk or red. 4 colours around: 8.' : G.side === 'D' && c === 'water' ? 'It wakes the dry hexes around it.' : G.side === 'D' && c === 'field' ? 'A group of 2 or more scores 6, not on dry land only.' : G.side === 'D' && c === 'leaf' ? 'Trees score 2, 4 or 9, but 0 on dry land.' : TOKEN_TIP[c]; }
var TOKEN_TIP = { water: 'A longer river scores more.', mount: 'Stack up to 3, beside another mountain.', trunk: 'Leaves go on top of it later.', leaf: 'On trunks it makes a taller tree.', field: 'Each group of 2 or more scores 5.', build: 'On grey, trunk or red. 3 colours around: 5.' };
// the first time (once per device) a new kind of piece from an extra can be taken: one short line, kept for that turn
function newExtra() {
  if (!G) return '';
  var key = G.turn && JSON.stringify([G.cur, G.seats[G.cur].board]);
  if (UI.newX && UI.newX.key === key) return UI.newX.t;
  var seen = {}; try { seen = JSON.parse(localStorage.getItem('mf_seen_extras') || '{}'); } catch (e) { }
  var k = G.refuge && !seen.refuge ? 'refuge' : !seen.echo && E.on('echo') && G.row.some(function (id) { return id && E.card(id).echo; }) ? 'echo' : '';
  if (!k) return '';
  seen[k] = 1; try { localStorage.setItem('mf_seen_extras', JSON.stringify(seen)); } catch (e) { }
  UI.newX = { key: key, t: k === 'refuge' ? 'New: refuge tiles. Build one for more points.' : 'New: echo cards. 5 points beside an animal.' };
  return UI.newX.t;
}
function renderLine() {   // one instruction (bold) and one short reason; during a rival's turn: what it does, then the result
  var b = '', t = '', T = G.turn, s = E.seat(), c = T.hand[UI.sel && UI.sel.kind === 'tok' ? UI.sel.h : 0] || T.hand[0], nw = !s.ai && UI.mode !== 'journey' && UI.mode !== 'tut' && !UI.say && T.took < 0 ? newExtra() : '';
  if (G.over) b = 'The valley is finished';
  else if (UI.say) { b = UI.say.b; t = UI.say.s; }
  else if (s.ai) b = s.name + '\'s turn';
  else if (UI.view !== G.cur) { b = 'You are looking at ' + G.seats[UI.view].name; t = 'Tap Back to mine to play.'; }
  else if (s.offer) b = 'Keep one spirit card';
  else if (UI.sel && UI.sel.kind === 'card') { var gl = $$('#map .glow').length, pl = $$('#map .plan').length; b = gl ? 'Tap a yellow hex to move in' : pl ? 'This habitat is not ready' : 'This habitat no longer fits'; t = pl && !gl ? 'Build the faded tokens first.' : ''; }
  else if (T.took < 0) { b = 'Tap a pocket: take 3 tokens'; t = UI.said || nw || UI.recap || (E.active(s) >= 4 ? '' : !T.tookCard ? G.refuge && !T.tookRefuge ? 'You may also invite an animal and take a refuge.' : 'You may also invite one animal.' : ''); }
  else if (T.hand.length) { b = 'Place ' + A1[c] + ' on a yellow hex'; t = $$('#map .refg').length ? 'The hex with the blue ring builds your refuge.' : UI.said || tokenTip(c); }
  else if (E.moves().some(function (m) { return m.t === 'cube'; })) { b = 'An animal can move in'; t = 'Tap the card marked Ready.'; }
  else { b = 'All placed. End your turn'; t = UI.said; }
  $('#line').innerHTML = '<b>' + esc(b) + '</b>' + (t ? ' <span>' + esc(t) + '</span>' : ''); $('#tray').classList.toggle('rv', !!((UI.busy || s.ai) && !G.over));
  $('#board').classList.toggle('rivalv', !!(G.seats[UI.view] && G.seats[UI.view].ai && !G.over));
}
function hexScreen(k, sel) {
  var svg = $(sel || '#map'); if (!svg) return null; var xy = hexXY(k, 40), b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, sc = Math.min(b.width / vb.width, b.height / vb.height);
  return [b.left + (b.width - vb.width * sc) / 2 + (xy[0] - vb.x) * sc, b.top + (b.height - vb.height * sc) / 2 + (xy[1] - vb.y) * sc, sc];
}
function cubeInfo(s, m) { if (m.ci === 'S') return s.spirit ? { id: s.spirit.id, spirit: true, done: true } : null; var c = s.cards[m.ci]; return c ? { id: c.id, done: c.left === 1, n: E.size(c.id) - c.left + 1 } : null; }
// the payoff: the animal hops out big, then settles into its hex; a finished card gets its own short banner
function settleFx(k, fx, s, sel) {
  var c = E.card(fx.id);
  if (!ANIM || UI.fast) return; var p = hexScreen(k, sel); if (!p) return;
  var d = document.createElement('div'); d.className = 'settlefx'; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px';
  d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + ART.defs('sf') + '<circle cx="50" cy="50" r="42" fill="#fffaf0" filter="url(#sfsh2)"/>' + ART.animal(c.an, 50, 50, 64, '#6b4e3a', 'sf') + '</svg>';
  document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1300);
  if (fx.done && !(s && s.ai)) setTimeout(function () { SND.end(); }, 900);
}
function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove('on'); }, 2200); }

// ---------- input ----------
function onTap(e) {
  var t = e.target;
  var xb = t.closest('[data-ppx]'); if (xb) { closePanel(); return; }
  var rb = t.closest('button[data-pp]');
  if (rb) { if (!G) return; var w = rb.dataset.pp, id = w === 'score' ? 'scorep' : 'dock', same = UI.pp === id && (id === 'scorep' || UI.tab === w); if (same) closePanel(); else openPanel(id, id === 'dock' ? w : null); return; }
  if (UI.pp && !t.closest('.pp') && !t.closest('.gx-drawer') && !t.closest('#tbub') && !t.closest('[data-k],.pocket,.htok,#endB,#undoB,.pill')) { closePanel(); return; }
  if (UI.dragged && Date.now() - UI.dragged < 400) return;
  if (t.closest('#goOn')) { goOn(); return; }
  if (t.closest('#skipB')) { skipTurn(); return; }
  if (UI.busy && UI.next && !t.closest('.gx-drawer,.gx-bar')) { hurry(); return; }   // a tap during a move finishes that move
  if (t.closest('#backB')) { UI.view = firstHuman(); UI.sel = null; render(); return; }
  var rc = t.closest('[data-rc]'); if (rc) { var pr = rc.dataset.rc.split(':'), so = G.seats[+pr[0]], rid = pr[1] === 'S' ? so.spirit.id : (so.cards[+pr[1]] || {}).id; if (rid) bigCard(null, rid, +pr[0]); return; }
  var seatB = t.closest('[data-seat]'); if (seatB) { if (UI.mode === 'tut' && TUT) { toast('Finish the lesson first.'); return; } var v = +seatB.dataset.seat; if (v === UI.view) { toast(v === firstHuman() ? 'This is your valley.' : 'Showing ' + G.seats[v].name + '.'); return; } UI.view = v; UI.sel = null; render(); toast(v === G.cur || v === firstHuman() ? 'Back to your valley.' : 'Showing ' + G.seats[v].name + '. Tap your name to return.'); return; }
  if (!G) return;
  var p = t.closest('[data-pocket]'); if (p) { if (myTurn()) act({ t: 'take', i: +p.dataset.pocket }); return; }
  var ht = t.closest('[data-h]'); if (ht && myTurn()) { UI.sel = { kind: 'tok', h: +ht.dataset.h }; SND.card(); render(); return; }
  var tb = t.closest('[data-tab]'); if (tb) { var same = UI.tab === tb.dataset.tab; UI.tab = tb.dataset.tab; UI.sp = 0; render(); if (same) bump('[data-tab="' + UI.tab + '"]'); return; }
  if (t.closest('#spAll')) { openPanel('dock', 'row'); return; }   // every offered animal side by side
  if (t.closest('#spNext')) { UI.sp = (UI.sp || 0) + 1; render(); return; }
  var rw = t.closest('[data-row]'); if (rw) { bigCard(+rw.dataset.row); return; }
  var rfb = t.closest('[data-refuge]'); if (rfb) { bigRefuge(+rfb.dataset.refuge); return; }
  var mrf = t.closest('[data-myref]'); if (mrf) { bigRefuge(null, G.seats[UI.view].ref[+mrf.dataset.myref]); return; }
  var ci = t.closest('[data-ci]'); if (ci && myTurn()) { var v = ci.dataset.ci === 'S' ? 'S' : +ci.dataset.ci; UI.sel = (UI.sel && UI.sel.kind === 'card' && UI.sel.ci === v) ? null : { kind: 'card', ci: v }; if (UI.sel && UI.pp === 'dock') { UI.pp = null; document.documentElement.removeAttribute('data-pp'); syncPanels(); } render(); if (UI.sel && !$$('#map .glow').length) { var pl = planFor(G.seats[UI.view], ci.dataset.ci === 'S' ? G.seats[UI.view].spirit.id : G.seats[UI.view].cards[v].id); toast(pl ? 'Needs ' + planText(pl) + '. The faded tokens show where.' : 'This habitat no longer fits.'); } return; }
  if (ci) { var sv = G.seats[UI.view], cid = ci.dataset.ci === 'S' ? sv.spirit.id : (sv.cards[+ci.dataset.ci] || {}).id; if (cid) bigCard(null, cid); return; }
  var hx = t.closest('[data-k]');
  if (hx && myTurn()) {
    var k = hx.dataset.k;
    if (UI.sel && UI.sel.kind === 'tok') { if (!act({ t: 'place', h: UI.sel.h, k: k })) { shake(hx); toast(whyNot(G.seats[UI.view], k, G.turn.hand[UI.sel.h])); } return; }
    if (UI.sel && UI.sel.kind === 'card') { if (!act({ t: 'cube', ci: UI.sel.ci, k: k })) { shake(hx); var lb = hx.dataset.need; toast(lb ? 'This hex still needs ' + lb + '.' : 'The animal can\'t live here. Try a yellow hex.'); } return; }
    if (G.turn.took < 0 && !(E.seat().board[k] || []).length) { toast('First tap a pocket of tokens.'); flashPockets(); return; }
  }
  if (hx) { toast(describe(G.seats[UI.view], hx.dataset.k)); return; }
  if (t.id === 'endB') { if (!E.legal({ t: 'end' })) { toast(G.turn.took < 0 ? 'Take a pocket first.' : 'Place all your tokens first.'); return; } act({ t: 'end' }); return; }
  if (t.id === 'undoB') { undo(); return; }
}
// drag a hand token onto a glowing hex (a tap on the token, then on a hex, works too)
function dragInit() {
  var d = null;
  document.addEventListener('pointerdown', function (e) {
    var ht = e.target.closest('[data-h]'); if (!ht || !myTurn()) return;
    var h = +ht.dataset.h; UI.sel = { kind: 'tok', h: h };
    d = { h: h, x: e.clientX, y: e.clientY, el: null, moved: false };
  });
  document.addEventListener('pointermove', function (e) {
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10) return;
    if (!d.moved) { d.moved = true; render(); d.el = document.createElement('div'); d.el.className = 'dragtok'; d.el.innerHTML = tokSVG(G.turn.hand[d.h]); document.body.appendChild(d.el); }
    d.el.style.left = e.clientX + 'px'; d.el.style.top = (e.clientY - 26) + 'px';
    $$('#map .hx.over').forEach(function (x) { x.classList.toggle('over', false); });
    var u = document.elementFromPoint(e.clientX, e.clientY - 26), hx = u && u.closest && u.closest('#map [data-legal]'); if (hx) hx.classList.add('over');
  });
  function up(e) {
    if (!d) return; var dd = d; d = null; if (!dd.moved) return;
    if (dd.el && dd.el.parentNode) dd.el.parentNode.removeChild(dd.el); UI.dragged = Date.now();
    var u = document.elementFromPoint(e.clientX, e.clientY - 26), hx = u && u.closest && u.closest('#map [data-k]');
    if (hx && hx.getAttribute('data-legal')) act({ t: 'place', h: dd.h, k: hx.dataset.k }, 'drop'); else render();
  }
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
}
function bump(sel) { var e = $(sel); if (!e) return; e.classList.add('bump'); setTimeout(function () { e.classList.toggle('bump', false); }, 350); }
// tap a piece on any valley: what it is and what it is worth
function describe(s, k) {
  var rf = E.refAt(s, k); if (rf) { var rt = E.tile(rf.id); return rt.name + ': ' + (rf.done ? E.refPts(s, rf) + ' points now, 3 for each ' + twoCols(rt) + ' next to it.' : 'a refuge, next ' + A1[rt.st[s.board[k].length]] + '.'); }
  var st = s.board[k] || [], h = st.length, top = st[h - 1], cv = s.cubes[k], v = [0, 1, 3, 7][h], t, dry = E.dry(s, k);
  if (!h) return dry ? 'A dry hex: trees here score 0 until water lies next to it.' : 'An empty hex.';
  if (top === 'leaf') t = 'A tree ' + h + ' high: worth ' + (G.side !== 'D' ? v : dry ? '0 on dry land. Put water next to it' : [0, 2, 4, 9][h]) + '.';
  if (top === 'mount') t = 'A mountain ' + h + ' high: ' + (E.nb(G.side, k).some(function (y) { var q = s.board[y] || []; return q[q.length - 1] === 'mount'; }) ? 'worth ' + v + '.' : 'worth ' + v + ' once it touches another.');
  if (top === 'trunk') t = (h > 1 ? 'Two trunks' : 'A trunk') + ': worth 0 until leaves go on top.';
  if (top === 'water') t = G.side !== 'B' ? 'Water: your longest river scores.' : 'Water: it splits land into islands, 5 each.';
  if (top === 'field') t = G.side === 'D' ? 'A field: a group of 2 or more scores 6, if one of its hexes is not dry.' : 'A field: each group of 2 or more scores 5.';
  if (top === 'build') t = h > 1 ? (G.side === 'C' ? 'A building: 8 when 4 colours touch it.' : 'A building: 5 when 3 colours touch it.') : 'A red token: it needs one more red to be a building.';
  if (s.echo && s.echo[k]) t += cv ? ' An echo shares this hex: 5.' : ' An echo rests here: 2, or 5 once an animal joins it.';
  return t + (cv ? ' ' + E.card(typeof cv === 'number' ? cv : +String(cv).slice(1)).name.replace(/^Spirit/, 'The Spirit') + ' lives here.' : '');
}
function whyNot(s, k, c) {
  var st = s.board[k] || [], top = st[st.length - 1], n = ART.NAME[c];
  var rf = E.refAt(s, k); if (rf) return rf.done ? 'This refuge is finished. Nothing goes on top.' : E.tile(rf.id).name + ' needs ' + A1[E.tile(rf.id).st[st.length]] + ' next.';
  if (s.echo && s.echo[k] && !s.cubes[k]) return 'An echo rests there. Nothing stacks on it.';
  if (s.cubes[k]) return 'An animal lives there. Nothing stacks on it.';
  if (c === 'water' || c === 'field') return n.charAt(0).toUpperCase() + n.slice(1) + ' only goes on an empty hex.';
  if (top === 'water' || top === 'field') return 'Nothing stacks on ' + ART.NAME[top] + '.';
  if (top === 'leaf') return 'Nothing goes on top of leaves.';
  if (top === 'build') return 'Nothing goes on a building.';
  if (c === 'mount') return st.length >= 3 ? 'Mountains are 3 high at most.' : 'Mountains stack only on grey.';
  if (c === 'trunk') return 'Trunks: two at most, on trunks only.';
  if (c === 'leaf') return 'Leaves go on trunks, or alone.';
  if (c === 'build') return 'Buildings go on one grey, trunk or red.';
  return 'That hex does not fit.';
}
function shake(el) { SND.bad(); el.classList.add('no'); setTimeout(function () { el.classList.remove('no'); }, 400); }
function flashPockets() { $$('#central .pocket').forEach(function (p) { p.classList.add('hint'); setTimeout(function () { p.classList.remove('hint'); }, 900); }); }
function bigCard(i, idOnly, owner) {
  var id = idOnly || G.row[i], c = E.card(id), s = owner != null ? G.seats[owner] : idOnly ? G.seats[UI.view] : E.seat(), T = G.turn, mine = myTurn() && !idOnly;
  if (!idOnly && s.ai) s = G.seats[firstHuman()];
  var can = mine && E.legal({ t: 'card', i: i }) && (UI.mode !== 'tut' || !window.tutAllow || tutAllow({ t: 'card', i: i })), fits = Object.keys(E.cubeSpots(s, id)).length;
  var why = idOnly ? '' : !mine ? 'Wait for your turn.' : (UI.mode === 'tut' && TUT && !can) ? 'Follow the lesson first.' : T.tookCard ? 'One animal per turn.' : T.swapped ? 'You swapped a card this turn.' : E.active(s) >= 4 ? 'You hold 4 cards: finish one first.' : '';
  var pl = fits ? null : planFor(s, id), left = turnsLeft(s), need = pl ? Math.ceil(pl.cost / 3) : 0, warn = '', planH = '';
  var whose = s.ai ? s.name + '\'s valley' : 'your valley';
  if (fits) planH = '<p class="fit ok">Fits ' + whose + ' now: ' + fits + (fits > 1 ? ' homes.' : ' home.') + '</p>';
  else if (!pl) { planH = '<p class="fit no">Can\'t be built on ' + whose + ': the spots are taken.</p>'; warn = 'no'; }
  else {
    planH = '<p class="fit">Needs ' + planText(pl) + ': about ' + need + ' turn' + (need > 1 ? 's' : '') + '. The faded tokens show where.</p>';
    if (!idOnly && need > Math.max(1, left)) { planH += '<p class="why">Your valley may fill up before it is built.</p>'; warn = 'late'; }
  }
  var mv = valleySVG(s, { plan: pl ? pl.labels : null, glow: fits ? (function () { var g = {}; Object.keys(E.cubeSpots(s, id)).forEach(function (k) { g[k] = 2; }); return g; })() : null, ghost: c.an, f: 'pv', still: true });
  var b = document.createElement('div'); b.className = 'bigc';
  b.innerHTML = '<div class="bigtop"><svg viewBox="0 0 60 60" aria-hidden="true">' + ART.defs('bg') + ART.animal(c.an, 30, 30, 54, c.echo ? '#1d6f68' : c.pts ? '#4a3020' : '#6a4496', 'bg') + '</svg><div><h3>' + esc(c.name) + '</h3>' + trackHTML(id, c.echo ? 2 : c.pts ? c.pts.length : 0) + '</div></div>' +
    planH +
    (why ? '<p class="why">' + why + '</p>' : '') +
    '<div class="bigacts">' + (can ? '<button type="button" class="btn ' + (warn ? 'ghostb' : 'primary') + '" id="takeB">' + (warn ? 'Invite anyway' : c.echo ? 'Take this echo' : 'Invite this animal') + '</button>' : '') + (mine && G.solo && E.legal({ t: 'swap', i: i }) ? '<button type="button" class="btn ghostb" id="swapB">Swap for a new card</button>' : '') + '</div>' +
    '<div class="bigrow"><figure>' + cardSVG(id, null, true) + '<figcaption>Habitat to build</figcaption></figure><figure><svg class="pvmap" viewBox="' + mv.vb + '" role="img" aria-label="Where it fits on ' + whose + '">' + mv.html + '</svg><figcaption>Where it fits</figcaption></figure></div>' +
    '<p class="trk">' + (c.echo ? 'Take it instead of an animal. Each of its 2 blocks scores 2 alone, or <b>5 on a hex with an animal or spirit block</b>, whichever came first.' : c.pts ? 'The animal lives where its picture is. Turn the habitat any way' + (id > 50 ? ' or mirror it' : '') + '. Each animal you settle uncovers the next number; you score the highest one.' : 'Settle the spirit once. Its bonus counts at the end.') + '</p>';
  GX.drawer('bigd', c.echo ? 'Echo card' : c.pts ? 'Animal card' : 'Spirit card', b, false); GX.show('bigd'); if (window.tutRender) tutRender();
  $$('#board .glow, #dock .playable').forEach(function (e) { e.classList.toggle('glow', false); e.classList.toggle('playable', false); });   // the sheet covers them; glows return on close
  var tk = $('#takeB'); if (tk) tk.onclick = function () { GX.close(); act({ t: 'card', i: i }); };
  var sw = $('#swapB'); if (sw) sw.onclick = function () { GX.close(); act({ t: 'swap', i: i }); };
}
function twoCols(t) { return t.cols.map(function (c) { return ONE[c]; }).join(' or '); }
function bigRefuge(i, r) {   // a refuge up close: the stack from the ground up, what it does, Take
  var id = r ? r.id : E.refTiles()[i], t = E.tile(id), s = E.seat(), can = !r && myTurn() && E.legal({ t: 'refuge', i: i }), n = r && r.k ? G.seats[UI.view].board[r.k].length : 0;
  var why = r || can ? '' : !myTurn() ? 'Wait for your turn.' : G.turn.tookRefuge ? 'One refuge per turn.' : E.active(s) >= 4 ? 'You hold 4 cards: finish one first.' : '';
  var b = document.createElement('div'); b.className = 'bigc bigref';
  b.innerHTML = '<div class="bigtop"><svg viewBox="0 0 60 56" aria-hidden="true">' + ART.pileIcon(t.st, 'bt', true) + '</svg><div><h3>' + esc(t.name) + '</h3><p>' + (r ? n ? n + ' of 4 tokens lie. Next: ' + A1[t.st[n]] + '.' : 'Not begun yet.' : 'You may build this one stack, once.') + '</p></div></div>' +
    (why ? '<p class="why">' + why + '</p>' : '') + '<div class="bigacts">' + (can ? '<button type="button" class="btn primary" id="takeB">Take this refuge</button>' : '') + '</div>' +
    '<ol class="rfs">' + t.st.map(function (c, j) { return '<li' + (j < n ? ' class="on"' : '') + '><i>' + (j + 1) + '</i>' + dotSVG(c) + '<span>' + ART.NAME[c] + '</span></li>'; }).join('') + '</ol>' +
    '<p class="trk">Build it from the ground up on one hex. Finished, it scores <b>3 for each ' + twoCols(t) + '</b> next to it. The last block of a ' + twoCols(t) + ' animal card may move in, habitat or not.</p>';
  GX.drawer('bigd', 'Refuge', b, false); GX.show('bigd');
  $$('#board .glow, #dock .playable').forEach(function (e) { e.classList.toggle('glow', false); e.classList.toggle('playable', false); });
  var tk = $('#takeB'); if (tk) tk.onclick = function () { GX.close(); act({ t: 'refuge', i: i }); };
}
function showSpiritPick() {
  var s = E.seat(); if (!s.offer) return;
  var b = document.createElement('div'); b.className = 'spick';
  b.innerHTML = '<p>Keep one spirit. Settle it for its bonus.</p><div class="cards">' + s.offer.map(function (id, i) { return cardHTML(id, { attr: 'data-sp="' + i + '"' }); }).join('') + '</div>';
  GX.drawer('spd', 'Choose your spirit', b, false); GX.show('spd');
  $$('[data-sp]', b).forEach(function (el) { el.onclick = function () { GX.close(); act({ t: 'spirit', i: +el.dataset.sp }); }; });
}
function showPass() {
  var p = $('#pass'); p.hidden = false;
  p.innerHTML = '<div class="passc"><h2>' + esc(E.seat().name) + '</h2><p>Your turn. Pass the phone.</p><button type="button" class="btn primary" id="passB">I\'m ready</button></div>';
  $('#passB').onclick = function () { p.hidden = true; render(); if (E.seat().offer) showSpiritPick(); };
}
function hint() {
  if (!myTurn()) return;
  var plan = AI.plan('hard'), m = plan.find(function (x) { return x.t !== 'end' && x.t !== 'swap'; });
  if (!m) { UI.hintMove = { t: 'end' }; toast('Nothing left to do: tap End turn.'); render(); return; }
  if (m.t === 'spirit') { showSpiritPick(); return; }
  UI.hintMove = m;
  if (m.t === 'place') UI.sel = { kind: 'tok', h: m.h };
  if (m.t === 'cube') { UI.sel = { kind: 'card', ci: m.ci }; UI.tab = 'mine'; }
  if (m.t === 'card') { UI.tab = 'row'; UI.sp = m.i >> 1; }   // the hinted card is on screen
  if (m.t === 'refuge') { UI.tab = 'refuge'; UI.sp = m.i >> 1; }
  render();
  toast({ refuge: 'Take the glowing refuge.', take: 'Try the glowing pocket.', place: 'Try the glowing hex.', card: 'Invite the glowing animal.', cube: 'Settle the animal on the glowing hex.' }[m.t]);
}

// ---------- results, scores (the rules book is rules.js) ----------
function scoreRows(s) { var sc = E.score(s); return [['Trees', sc.trees], ['Mountains', sc.mounts], ['Fields', sc.fields], ['Buildings', sc.builds], [G.side !== 'B' ? 'River (' + sc.river + ')' : 'Islands (' + sc.islands + ')', sc.water], ['Animals', sc.animals], ['Spirit', sc.spirit]].concat(G.refuge ? [['Refuges', sc.refuge]] : [], E.on('echo') ? [['Echoes', sc.echo]] : [], [['Total', sc.total]]); }
function scoresHTML() {
  var rows = scoreRows(G.seats[0]).map(function (r, j) { if (j === 6 && !G.spirits) return ''; return '<tr' + (r[0] === 'Total' ? ' class="tot"' : '') + '><th>' + r[0].replace(/ \(.*/, '') + '</th>' + G.seats.map(function (s) { return '<td>' + scoreRows(s)[j][1] + '</td>'; }).join('') + '</tr>'; }).join('');   // no Spirit row when spirits are off
  return '<table class="sct"><tr><th></th>' + G.seats.map(function (s) { return '<th>' + esc(s.name) + '</th>'; }).join('') + '</tr>' + rows + '</table><p class="small">' + (G.side !== 'B' ? 'River: longest line of water.' : 'Islands: land split by water.') + '</p>';
}
function whyWin() {   // one line: where the game was won or lost
  if (G.solo || G.np < 2) return '';
  var me = firstHuman(), R = G.result, a = R.scores[me], o = R.scores.filter(function (r) { return r.i !== me; }).sort(function (x, y) { return y.total - x.total; })[0];
  var d = a.total - o.total, nm = G.seats[o.i].name, diffs = cats().map(function (c) { return [c[1].toLowerCase(), a.sc[c[0]] - o.sc[c[0]]]; });
  var best = diffs.slice().sort(function (x, y) { return y[1] - x[1]; })[0], worst = diffs.slice().sort(function (x, y) { return x[1] - y[1]; })[0];
  var t = d > 0 ? 'You won by ' + d + '. Your ' + best[0] + ' made the difference (+' + best[1] + ').' : d < 0 ? nm + ' won by ' + (-d) + '. Its ' + worst[0] + ' beat yours by ' + (-worst[1]) + '.' : 'Tied on points: most animals settled wins.';
  return '<p class="whyw">' + esc(t) + '</p>';
}
function showResults() {
  if (!G || !G.over || !G.result) return;
  if (window.JY) { JY.housed(); if (UI.mode === 'journey') return JY.result(); }
  var endEl = $('#endw'); if (endEl) endEl.hidden = true;   // no stale countdown pill behind the result panel
  var R = G.result, win = R.winners, me = firstHuman(), t;
  if (G.solo) t = R.suns.total + ' sun' + (R.suns.total === 1 ? '' : 's') + '!';
  else if (win.length > 1) t = 'A shared win!';
  else t = (G.seats[win[0]].ai ? G.seats[win[0]].name + ' wins' : (humans() > 1 ? G.seats[win[0]].name + ' wins!' : 'You win!'));
  SND.end();
  var p = $('#rs'); p.hidden = false;
  p.innerHTML = '<div class="rsc"><h2>' + esc(t) + '</h2>' + (G.solo ? '<p class="suns">' + '☀'.repeat(Math.min(10, R.suns.total)) + '</p><p class="small">' + R.scores[0].total + ' points: ' + R.suns.base + ' suns, +' + R.suns.bonus + ' bonus.</p>' : '') +
    whyWin() + scoresHTML() + '<div class="bigacts"><button type="button" class="btn primary" id="againB">Play again</button><button type="button" class="btn ghostb" id="lookB">See the valleys</button><button type="button" class="btn ghostb" id="titleB">Title</button></div></div>';
  $('#againB').onclick = function () { newGame(Object.assign({}, UI.cfg, { seed: null })); };
  $('#lookB').onclick = function () { p.hidden = true; render(); };
  $('#titleB').onclick = function () { showTitle(); };
  try { localStorage.removeItem('mf_save'); } catch (e) { }
}
// ---------- title ----------
function showTitle() {
  clearTimeout(UI.aiT); UI.go = UI.next = UI.say = UI.look = UI.recap = null; UI.said = ''; UI.busy = false; hideOverlays(); document.documentElement.classList.remove('mf-play');
  var st = $('#start'); st.hidden = false; var hasSave = false; try { hasSave = !!localStorage.getItem('mf_save'); } catch (e) { }
  var c = UI.setup || (UI.setup = Object.assign({ mode: 'quick', ai: 'easy', np: 2 }, boxesLoad()));
  var deco = '<svg class="tdeco" viewBox="0 0 360 170" aria-hidden="true">' + ART.defs('t') +
    '<path d="M0,120 C60,80 120,130 180,95 C240,60 300,110 360,80 L360,170 L0,170Z" fill="#cfe5c4" filter="url(#tsh2)"/>' +
    '<path d="M0,140 C80,115 150,150 220,125 C280,105 320,135 360,120 L360,170 L0,170Z" fill="#a9d39a" filter="url(#tsh2)"/>' +
    ART.terrain(['mount', 'mount', 'mount'], 62, 104, 42, 't') + ART.terrain(['trunk', 'trunk', 'leaf'], 300, 104, 42, 't') + ART.terrain(['mount', 'build'], 226, 118, 38, 't') + ART.terrain(['water'], 146, 122, 38, 't') +
    ART.cube('heron', 104, 146, 34, null, 't') + ART.cube('fox', 186, 150, 34, null, 't') + '</svg>';
  var seg = function (name, vals, cur) { return '<div class="seg" role="group" aria-label="' + name + '">' + vals.map(function (v) { return '<button type="button" data-set="' + name + '" data-v="' + v[0] + '" class="' + (String(cur) === String(v[0]) ? 'on' : '') + '">' + v[1] + '</button>'; }).join('') + '</div>'; };
  var ex = extrasOf(c), nxTxt = ex.length ? 'with ' + ex.length + ' extra' + (ex.length > 1 ? 's' : '') : 'base box only';
  st.innerHTML = '<div class="tcard">' + deco + '<h1>Meadowfold</h1><p class="sub">Build a valley. Invite its animals.</p>' +
    '<div class="tbtns"><button type="button" class="btn primary big" id="tutB">Learn to play (2 min)</button>' + (hasSave ? '<button type="button" class="btn big" id="resB">Continue game</button>' : '') + '<div class="twob"><button type="button" class="btn big" id="goB">Play now<small>' + nxTxt + '</small></button>' + (window.JY ? '<button type="button" class="btn big" id="joB">Journey<small>' + JY.where() + '</small></button>' : '') + '</div></div>' +
    '<details class="opts"' + (UI.optOpen ? ' open' : '') + '><summary>Game options: ' + esc(optSum(c)) + '</summary><div class="setup">' +
    '<div class="xsum"><p>' + esc(ex.length ? 'With ' + ex.length + ' extra' + (ex.length > 1 ? 's' : '') + ': ' + ex.join(', ') : 'Base box only') + '</p><div class="xbtns"><button type="button" class="btn" id="baseB">Base box only</button><button type="button" class="btn" id="allB">All extras</button></div></div>' +
    '<label>Players</label>' + seg('mode', [['quick', 'Vs computer'], ['solo', 'Solo'], ['hot', 'Pass & play']], c.mode) +
    (c.mode === 'quick' ? '<label>Computer</label>' + seg('ai', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], c.ai) + '<label>Rivals</label>' + seg('np', [[2, '1'], [3, '2'], [4, '3']], c.np) : '') +
    (c.mode === 'hot' ? '<label>Players</label>' + seg('np', [[2, '2'], [3, '3'], [4, '4']], c.np) : '') +
    '<label>Board side</label>' + seg('side', [['A', 'A: river'], ['B', 'B: islands'], ['C', 'C: city'], ['D', 'D: dry land'], ['S', 'Surprise me']], c.side) +
    '<label>Spirit cards</label>' + seg('spirits', [['false', 'Off'], ['true', 'On']], c.spirits) +
    '<h3 class="xh">Extra boxes</h3>' + BOXES.map(function (b) { return '<label>' + b.name + '</label>' + seg(b.k, b.opts, c[b.k] || b.opts[0][0]); }).join('') +
    '</div></details></div>';
  $$('[data-set]', st).forEach(function (b) { b.onclick = function () { var k = b.dataset.set, v = b.dataset.v, same = b.classList.contains('on'); c[k] = k === 'np' ? +v : k === 'spirits' ? v === 'true' : v; if (k === 'gift' && v) c.spirits = true; if (k === 'spirits' && !c.spirits) c.gift = ''; boxesSave(c); if (k === 'mode') c.np = v === 'hot' ? Math.max(2, c.np) : c.np; UI.optOpen = true; showTitle(); if (same) bump('[data-set="' + k + '"][data-v="' + v + '"]'); }; });
  var setAll = function (on) { BOXES.forEach(function (b) { c[b.k] = on ? '1' : ''; }); c.spirits = on; boxesSave(c); UI.optOpen = true; showTitle(); };
  $('#baseB').onclick = function () { setAll(false); };
  $('#allB').onclick = function () { setAll(true); };
  $('#goB').onclick = function () { startFromSetup(); };
  if (window.JY) $('#joB').onclick = function () { JY.map(); };
  $('#tutB').onclick = function () { if (window.GXST) GXST.picker(); };
  var rb = $('#resB'); if (rb) rb.onclick = function () { if (!load()) newGame(); };
}
function optSum(c) { var m = { quick: 'vs computer', solo: 'solo', hot: 'pass & play' }[c.mode]; return m + (c.mode === 'quick' ? ', ' + c.ai.toLowerCase() + ', ' + (c.np - 1) + (c.np > 2 ? ' rivals' : ' rival') : c.mode === 'hot' ? ', ' + c.np + ' players' : '') + ', side ' + (c.side === 'S' ? 'surprise' : c.side) ; }
// the extra boxes: one switch each. On by default; the whole choice (spirits and side too) is remembered once the player changes a switch.
var BOXES = [{ k: 'three', name: 'Three-colour homes', short: 'three-colour homes', opts: [['', 'Off'], ['1', 'On: 10 animals']] },
  { k: 'refuge', name: 'Refuges', short: 'refuges', opts: [['', 'Off'], ['1', 'On: 10 tiles']] },
  { k: 'echo', name: 'Echo cards', short: 'echoes', opts: [['', 'Off'], ['1', 'On: 10 cards']] },
  { k: 'gift', name: 'Launch gift', short: 'launch gift', opts: [['', 'Off'], ['1', 'On: 1 more spirit']] }];
var BOX_DEF = { three: '1', refuge: '1', echo: '1', gift: '1', spirits: true, side: 'A' };
// what is on, in the order the summary lists it: the four boxes, then spirit cards
function extrasOf(c) { var on = []; if (c.three) on.push('three-colour homes'); if (c.refuge) on.push('refuges'); if (c.echo) on.push('echoes'); if (c.gift) on.push('launch gift'); if (c.spirits) on.push('spirits'); return on; }
function boxesOn(c) { var o = {}; BOXES.forEach(function (b) { if (c[b.k]) o[b.k] = true; }); return o; }
function boxesLoad() { var o = Object.assign({}, BOX_DEF); try { var d = JSON.parse(localStorage.getItem('mf_boxes2') || 'null'); if (d && typeof d === 'object') { BOXES.forEach(function (b) { if (d[b.k] === '' || d[b.k] === '1') o[b.k] = d[b.k]; }); if (typeof d.spirits === 'boolean') o.spirits = d.spirits; if (/^[ABCDS]$/.test(d.side)) o.side = d.side; } } catch (e) { } return o; }
function boxesSave(c) { var o = { spirits: !!c.spirits, side: c.side }; BOXES.forEach(function (b) { o[b.k] = c[b.k] ? '1' : ''; }); try { localStorage.setItem('mf_boxes2', JSON.stringify(o)); } catch (e) { } }
function startFromSetup() {
  var c = UI.setup, side = c.side === 'S' ? 'ABCD'.charAt(Math.floor(Math.random() * 4)) : c.side; UI.mode = c.mode;
  if (c.mode === 'solo') return newGame(Object.assign(boxesOn(c), { np: 1, humans: 1, side: side, spirits: c.spirits }));
  if (c.mode === 'hot') return newGame(Object.assign(boxesOn(c), { np: c.np, humans: c.np, side: side, spirits: c.spirits, seats: Array.apply(null, Array(c.np)).map(function (x, i) { return { name: 'Player ' + (i + 1), ai: null }; }) }));
  var names = ['You', 'Wren', 'Basil', 'Juniper'];
  return newGame(Object.assign(boxesOn(c), { np: c.np, humans: 1, ai: c.ai, side: side, spirits: c.spirits, seats: names.slice(0, c.np).map(function (n, i) { return { name: c.np === 2 && i ? 'Rival' : n, ai: i ? c.ai : null }; }) }));
}
function saveKey(m) { return m === 'journey' ? 'mf_save_j' : 'mf_save'; }   // a journey game never overwrites a normal one
function save() { if (!G || G.over || UI.mode === 'tut' || UI.fast) return; try { localStorage.setItem(saveKey(UI.mode), JSON.stringify({ G: G, cfg: UI.cfg, mode: UI.mode })); } catch (e) { } }
function load(mode) { try { var d = JSON.parse(localStorage.getItem(saveKey(mode))); if (!d || !d.G) return false; G = d.G; UI.cfg = d.cfg; UI.mode = d.mode; UI.undo = []; UI.sel = null; hideOverlays(); document.documentElement.classList.add('mf-play'); UI.view = firstHuman(); render(); nextActor(); return true; } catch (e) { return false; } }

// ---------- boot ----------
function boot() {
  GX.init({ key: 'mf' });
  var sb = document.createElement('div'); sb.id = 'scoresb'; GX.drawer('scored', 'Scores', sb, true);
  var oc = GX.onClose; GX.onClose = function (id) { if (oc) oc(id); if (id === 'bigd' && G) render(); };
  GX.onShow = function (id) { if (id === 'scored') $('#scoresb').innerHTML = G ? scoresHTML() : '<p>No game yet.</p>'; };
  try {
    GX.settings({ id: 'setd', title: 'Menu',
      game: function (S) { var a = document.createElement('button'); a.type = 'button'; a.className = 'gx-sb'; a.textContent = 'Title screen'; a.onclick = function () { GX.close(); showTitle(); };
        var rs = document.createElement('button'); rs.type = 'button'; rs.className = 'gx-sb'; rs.textContent = 'Restart'; rs.onclick = function () { GX.close(); if (UI.mode === 'tut' && window.GXST) GXST.picker(); else newGame(Object.assign({}, UI.cfg, { seed: null })); };
        S.appendChild(GX.row('This game', [rs, a])); },
      sound: function (S) { S.appendChild(GX.row('Sound effects', GX.onoff(!UI.prefs.mute, function (v) { UI.prefs.mute = !v; try { localStorage.setItem('mf_prefs', JSON.stringify(UI.prefs)); } catch (e) { } }))); },
      help: function (S) { var r = document.createElement('button'); r.type = 'button'; r.className = 'gx-sb'; r.textContent = 'Rules'; r.onclick = function () { GX.close(); GXR.open(); }; var tu = document.createElement('button'); tu.type = 'button'; tu.className = 'gx-sb'; tu.textContent = 'Tutorial'; tu.onclick = function () { GX.close(); if (window.GXST) GXST.picker(); }; S.appendChild(GX.row('Read', [r, tu])); },
      about: { name: 'Meadowfold', version: '1.0', text: 'Paper art drawn in code. Animal silhouettes: game-icons.net (CC BY 3.0).' } });
    AIDELAY = GX.aiDelay ? GX.aiDelay(650) : 650; if (GX.onPref) GX.onPref(function (k) { if (k === 'ai') AIDELAY = GX.aiDelay(650); });
    if (GX.applyPrefs) GX.applyPrefs();
  } catch (e) { }
  try { UI.prefs = Object.assign(UI.prefs, JSON.parse(localStorage.getItem('mf_prefs') || '{}')); } catch (e) { }
  document.addEventListener('click', onTap); dragInit();
  (function lessonsIcon() { var q = $('.gx-bar .gxst-q'); if (q && !q.querySelector('svg')) { q.textContent = ''; q.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/></svg>'; } else if (!q) setTimeout(lessonsIcon, 400); })();
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && UI.pp && !(window.GX && GX.open)) closePanel(); });
  $('#hintB').onclick = hint;
  GX.onResize(function () { });
  if (window.GXV) GXV.watch(function () { });
  if (!(window.GXS && GXS.on)) showTitle();
}
window.render_game_to_text = function () { if (!G) return 'title'; var s = G.seats[G.cur]; return JSON.stringify({ cur: G.cur, over: G.over, took: G.turn.took, hand: G.turn.hand, scores: G.seats.map(function (x) { return E.score(x).total; }), line: ($('#line') || {}).textContent }); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
