/* Wildmark UI: title (Story / Quick game / How to play), the hex map (SVG, pan + pinch + wheel zoom), the market dock, computer turns,
   hot-seat, scoring pops, result screen, save/resume. Journey = campaign.js + place.js + figures.js, tutorial = tutor.js, help + bulb = help.js. */
var G = null, AIDELAY = 650, ANIM = true;
var UI = { view: 0, mode: 'quick', ghost: null, free: null, wipe: null, undo: null, pan: { z: 1, tx: 0, ty: 0 }, panT: null, userPan: 0, lit: null, busy: false, camp: null, humans: 1, cfg: null, prefs: {} };
var SZ = 40, SQ3 = Math.sqrt(3), ZMIN = 47 / (SQ3 * (SZ - 1));   // smallest auto-fit zoom: a hex is 47 px wide (44 px tap rule + margin)
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
try { UI.prefs = JSON.parse(localStorage.getItem('wm-prefs') || '{}') || {}; } catch (e) { UI.prefs = {}; }
// a tap anywhere on the table goes on with the rival's turn; the scoring sheet, the bar and touching an animal never do
function tokAt(e) { var h = e.target.closest && e.target.closest('#map .hx'), x = h && G && G.seats[UI.view].env[h.getAttribute('data-c')]; return !!(x && x.tok); }
document.addEventListener('pointerdown', function (e) {
  if (!e.target.closest || e.target.closest('.gx-bar, .gx-drawer, #whyp, .cc, #line.more, #full, #replayB')) return;
  if (UI.whyA) { UI.whyA = null; UI.eatClick = Date.now() + 500; setTimeout(function () { if (G) render(); }, 0); return; }   // a tap beside the scoring sheet only closes it
  if (UI.aiHold && !e.target.closest('#skipB, #rivv, #seats') && !tokAt(e)) { UI.eatClick = Date.now() + 500; setTimeout(UI.aiHold, 0); }
}, true);
document.addEventListener('click', function (e) { if (!e.target.closest) return; if (e.target.closest('#skipB')) { UI.aiSkip = true; if (UI.aiHold) UI.aiHold(); } else if (e.target.closest('#replayB')) replay(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && UI.whyA && G) { UI.whyA = null; render(); } });
document.addEventListener('click', function (e) { if (UI.eatClick && Date.now() < UI.eatClick) { UI.eatClick = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // the tap that skips the rival summary does nothing else   // tap during a rival turn: play it faster; tap on its summary: go on   // tap during a rival turn: play it faster
function savePrefs() { try { localStorage.setItem('wm-prefs', JSON.stringify(UI.prefs)); } catch (e) { } }
function an(a) { return (/^[AEIOU]/.test(WM.ANI_NAME[a]) ? 'an ' : 'a ') + WM.ANI_NAME[a]; }
function toastPlace(e) {   // in play a toast sits at the bottom of the board, never over the prompt
  var b = $('#board'), st = $('#start'); e.style.top = e.style.bottom = e.style.left = ''; if (!b || !st || !st.hidden || !G) return;
  var r = b.getBoundingClientRect(); e.style.top = 'auto'; e.style.left = Math.round(r.left + r.width / 2) + 'px'; e.style.bottom = Math.round(innerHeight - r.bottom + 10) + 'px';
}
document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('#okB, #backB, #rotB, #mk .pair, #acts .ab'); if (b) { b.classList.add('tapped'); setTimeout(function () { b.classList.remove('tapped'); }, 260); } }, true);   // R107: instant feedback
function toast(t, ms) { if (G && !G.over && !hintsOn() && $('#start').hidden) return; if (G && !G.over && $('#start').hidden && !toast.now) { helper('toast', function () { toast.now = 1; toast(t, ms); toast.now = 0; }, ms || 2200, function () { $('#toast').classList.remove('on'); }, 2500); return; } var e = $('#toast'); if (document.querySelector('.gx-drawer.on, .gx-drawer[aria-hidden="false"]')) return; e.textContent = t; toastPlace(e); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, ms || 2200); }
// ---------------------------------------------------------------- sound (synth; music slots via gx-music when files exist)
var SND = { ctx: null };
function hintsOn() { return UI.mode === 'coach' || UI.prefs.hints !== 0; }   // G5: hints (goal chips + point previews) are on until the player switches them off
function hintsSync() { document.documentElement.classList.toggle('wm-clean', !hintsOn()); }
function sfxVol() { try { var p = GX.pref ? GX.pref() : {}; return (p.master == null ? 1 : p.master) * (p.sfx == null ? 0.8 : p.sfx); } catch (e) { return 0.8; } }
function sfx(kind) {
  if (UI.prefs.mute) return; var v = sfxVol(); if (!v) return;
  try {
    var c = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()), t = c.currentTime;
    var notes = { tap: [[660, 0.05]], place: [[330, 0.08], [440, 0.08]], tok: [[520, 0.07], [780, 0.1]], score: [[660, 0.08], [880, 0.08], [1180, 0.16]], wipe: [[300, 0.06], [240, 0.06], [200, 0.1]], acorn: [[880, 0.06], [1320, 0.12]], end: [[392, 0.15], [523, 0.15], [659, 0.3]] }[kind] || [[440, 0.05]];
    notes.forEach(function (n, i) { var o = c.createOscillator(), g = c.createGain(); o.type = kind === 'wipe' ? 'triangle' : 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1]); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + n[1] + 0.02); t += n[1] * 0.8; });
  } catch (e) { }
}
// ---------------------------------------------------------------- hex geometry
var VALE = null, VK = 1, KY = 1;   // ?look=3d (valley3d.js): VALE draws the country under the map, seen at a slant: heights on the map times VK; KY = the same for corners while drawMap draws
function mpix(c) { var p = pix(c); p[1] *= VK; return p; }   // a cell on my map (pix: everywhere else)
function pix(c) { var p = WM.pk(c); return [SZ * SQ3 * (p[0] + p[1] / 2), SZ * 1.5 * p[1]]; }
function corner(x, y, s, j) { var a = (30 - 60 * j) * Math.PI / 180; return [x + s * Math.cos(a), y - s * KY * Math.sin(a)]; }
function poly(x, y, s, js) { return js.map(function (j) { var p = corner(x, y, s, ((j % 6) + 6) % 6); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
// a hex tile (placed or in the market) as SVG at (x,y), size s
function tileSvg(tile, x, y, s, rot, opt) {
  opt = opt || {}; var out = '', r = rot || 0, six = [0, 1, 2, 3, 4, 5];
  out += '<polygon class="tsh" points="' + poly(x + s * 0.05, y + s * 0.2, s, six) + '" fill="#3a2a14" opacity=".25"/><polygon class="tsd" points="' + poly(x, y + s * 0.13, s, six) + '" fill="#9a7448" stroke="#5e4527" stroke-width="' + (s * 0.035).toFixed(1) + '"/>';
  var N = tile.t.length, parts = N === 1 ? [[0, 6, tile.t[0]]] : N === 3 ? tile.t.map(function (t, i) { return [r + 2 * i, r + 2 * i + 2, t]; }) : [[r, r + (tile.n || 3), tile.t[0]], [r + (tile.n || 3), r + 6, tile.t[1]]], half = N === 2 && !tile.n;   // [first side, one past the last, land], sides numbered as in the engine
  var cj = function (e) { return 1 - e; };   // corner() runs clockwise, the engine's sides run the other way
  parts.forEach(function (p) { var js = []; for (var j = p[0]; j <= p[1]; j++) js.push(cj(j)); out += '<polygon points="' + poly(x, y, s, N === 1 ? six : js) + (N === 1 || half ? '' : ' ' + x.toFixed(1) + ',' + y.toFixed(1)) + '" fill="url(#pt-' + p[2] + ')"/>'; });
  // READ pass (W601): every terrain gets a flat edge band in its legend colour, so where one habitat ends and the next starts is clear at a glance
  (function () {
    var bw = s * 0.12, ap = s * 0.866, rc = (ap - bw / 2) / 0.866;
    parts.forEach(function (hv) { var js = [], j; for (j = hv[0]; j <= hv[1]; j++) js.push(cj(j)); if (hv[1] - hv[0] === 6) js.push(hv[0]);
      out += '<polyline class="tband" points="' + poly(x, y, rc, js) + '" fill="none" stroke="' + terCol(hv[2]) + '" stroke-width="' + bw.toFixed(1) + '" stroke-linejoin="miter" stroke-linecap="butt"/>'; });
    if (N > 1) (half ? [[r, r + 3]] : parts.map(function (p) { return [p[0], null]; })).forEach(function (q) { var a0 = corner(x, y, s, ((cj(q[0]) % 6) + 6) % 6), a1 = q[1] == null ? [x, y] : corner(x, y, s, ((cj(q[1]) % 6) + 6) % 6); out += '<line class="tdiv" x1="' + a0[0].toFixed(1) + '" y1="' + a0[1].toFixed(1) + '" x2="' + a1[0].toFixed(1) + '" y2="' + a1[1].toFixed(1) + '" stroke="#f7f8f3" stroke-width="' + Math.max(2, s * 0.05).toFixed(1) + '" stroke-linecap="round"/>'; });
  })();
  out += '<polygon points="' + poly(x, y, s, [0, 1, 2, 3, 4, 5]) + '" fill="none" stroke="' + (tile.key ? '#e6a52e' : '#2f4638') + '" stroke-width="' + (tile.key ? s * 0.09 : s * 0.03) + '"/>';
  var zr = opt.map && UI.pan && UI.pan.z || 0;   // map only: keep portraits readable at phone zoom (36 px placed, 24 px slots), inside the hex
  if (tile.way) out += waySvg(tile.way, x, y - s * 0.06, s * 0.66);
  else if (opt.tok) out += (opt.hop ? '<g class="hop">' : '') + tokenSvg(opt.tok, x, y, s * 0.62, zr ? ' lbl' : '') + (opt.hop ? '</g>' : '');
  else {   // the animals this tile accepts: small discs
    var n = tile.a.length, rr = s * (n === 1 ? 0.46 : n === 2 ? 0.38 : 0.34), off = n === 1 ? [[0, 0]] : n === 2 ? [[-0.4, 0], [0.4, 0]] : [[-0.36, 0.22], [0.36, 0.22], [0, -0.4]];   // faces as big as fit side by side
    tile.a.forEach(function (a, i) { out += tokenSvg(a, x + off[i][0] * s, y + off[i][1] * s, rr, ' sm' + (zr && !opt.big ? ' slot' : '')); });
  }
  return out;
}
// ---------------------------------------------------------------- game start / save
function seatHuman(i) { return G && !G.seats[i].ai; }
function meSeat() { if (!G) return 0; if (UI.humans > 1) return seatHuman(G.cur) ? G.cur : UI.lastHuman || 0; return 0; }
function newGame(cfg) {
  if (cfg && cfg.fg && cfg.seed == null) return fgStart();   // the first game again
  UI.rivLay = null; UI.aiHold = null; UI.aiRun = false; UI.aiSkip = false; UI.aiKey = null; UI.side = null; UI.turn0 = null; UI.showAI = null; UI.ring = null; UI.rivPick = null; UI.pans = {}; UI.whyA = null; UI.rec = UI.last = UI.replay = null;
  cfg = Object.assign({ np: 2, ai: 'gentle', humans: 1, seed: null, turns: 20 }, cfg || {});
  var ai = [], names = [];
  for (var i = 0; i < cfg.np; i++) { ai.push(i < cfg.humans ? null : (cfg.lvBy && cfg.lvBy[i]) || cfg.ai); names.push(i < cfg.humans ? (cfg.humans > 1 ? 'Ranger ' + (i + 1) : 'You') : (cfg.names && cfg.names[i]) || WM.RIVALS[(i - cfg.humans) % WM.RIVALS.length]); }
  if (cfg.humans === 1) names[0] = 'You';
  G = WM.newGame({ np: cfg.np, seed: cfg.seed, ai: ai, names: names, turns: cfg.turns, acorns: cfg.acorns, skills: cfg.skills, no3: cfg.no3, cards: cfg.cards === 'a' ? null : cfg.cards, scen: cfg.scen, x: cfg.x, limit: cfg.limit }); G.viewer = 0; UI.wayNo = UI.wantTok = UI.rswap = UI.ticked = null;
  UI.aiHold = null; UI.aiRun = false; UI.cfg = cfg; UI.humans = cfg.humans; UI.view = 0; UI.lastHuman = 0; UI.ghost = null; UI.free = null; UI.wipe = null; UI.undo = null; UI.lit = null; UI.userPan = 0; UI.passed = -1;
  $('#start').hidden = true; document.documentElement.classList.remove('wm-title'); $('#rs').hidden = true; try { GX.close(); } catch (e) { }
  fitView(true); render(); step(); save(); musicSync(); goalShow();
  var q = window.CAMPAIGN && CAMPAIGN.quick; if (q && q.intro && UI.mode === 'quick' && !cfg.fg && !UI.fast && !G.way) setTimeout(function () { toast(q.intro[Math.floor(Math.random() * q.intro.length)], 2600); }, 500);   // one-line flavour (text in campaign.json)
  return G;
}
function quickLine() { var q = window.CAMPAIGN && CAMPAIGN.quick; if (!q || UI.mode !== 'quick' || !G) return ''; var t = G.solo ? q.solo : G.winner === -2 ? q.tie : G.winner === 0 ? q.win : q.lose; return t ? '<p class="qline">' + esc(t) + '</p>' : ''; }
function save() { if (!G || UI.mode !== 'quick' || G.over) { if (G && G.over && UI.mode === 'quick') try { localStorage.removeItem('wm-save'); } catch (e) { } return; } try { localStorage.setItem('wm-save', JSON.stringify({ G: G, cfg: UI.cfg })); } catch (e) { } }
function loadSave() { try { var s = JSON.parse(localStorage.getItem('wm-save') || 'null'); return s && s.G && !s.G.over ? s : null; } catch (e) { return null; } }
function resume() { var s = loadSave(); if (!s) return; G = s.G; UI.rec = UI.last = UI.replay = null; UI.aiRun = false; UI.aiHold = null; UI.cfg = s.cfg; UI.humans = s.cfg.humans || 1; UI.mode = 'quick'; UI.view = meSeat(); UI.ghost = UI.free = UI.wipe = UI.undo = null; UI.camp = null; $('#start').hidden = true; fitView(true); render(); step(); musicSync(); }
// ---------------------------------------------------------------- the flow
function step() {
  clearTimeout(UI.aiT);
  if (!G) return;
  if (G.over) { render(); setTimeout(showResult, ANIM ? 450 : 50); return; }
  if (G.seats[G.cur].ai && fg()) G.tutRival = G.seats[G.cur].done % 3 !== 2;   // first game: on two turns of three Bram takes the weakest pair (measured: random taps lose 16 of 16, a thinking player wins)
  if (G.seats[G.cur].ai) { UI.aiT = setTimeout(aiStep, UI.fast ? 30 : G.seats[G.cur].done >= G.turns - 1 ? 200 : AIDELAY); return; }
  if (UI.humans > 1 && UI.passed !== G.cur && (G.stage === 'pick' || G.stage === 'key' || G.hold && G.hold.first)) { showPass(); return; }
  UI.lastHuman = G.viewer = G.cur; if (UI.view !== G.cur) { UI.view = G.cur; fitView(false, true); }
  if (G.stage === 'key' && G.keys.length === 1) WM.apply(G, { t: 'key', i: 0 });   // the last keystone is no choice
  render(); if (G.hold && G.hold.first || G.stage === 'pick' || G.stage === 'key' || G.stage === 'row') fitView(); fgStage(); if (typeof tutFix === 'function') tutFix();   // a new frame, if the valley needs one, only between turns
  autoTok();
}
function autoTok() {   // no legal tile at all: the animal must go back (the only forced case)
  clearTimeout(UI.autoT); if (UI.fast || UI.tut || UI.mode === 'tutorial' || UI.mode === 'coach' || !myTurn() || G.stage !== 'tok' || wayPend()) return;
  var env = G.seats[G.cur].env, sp = WM.tokSpots(env, G.hold.tok);
  if (!sp.length) { var k0 = G.cur + ':' + G.seats[G.cur].done; UI.autoT = setTimeout(function () { if (G && myTurn() && G.stage === 'tok' && G.cur + ':' + G.seats[G.cur].done === k0) act({ t: 'back' }); }, 1100); return; }
  // F3 (rules): with one or more legal tiles the animal is never placed for you: placing it is optional, Skip animal stays one tap away
}
// F3: one helper at a time. The turn banner, the "because" chip, score pops, the move verdict and in-game toasts wait in ONE queue:
// each shows alone for its time, then the next; a message that waited too long is dropped. Bubbles (bulb, tutorial) and the Goal card go first.
var HQ = { q: [], cur: null };
function helper(kind, show, ms, hide, maxWait) {
  if (UI.fast) return;
  if (kind !== 'pop') HQ.q = HQ.q.filter(function (x) { return x.kind !== kind; });   // a newer message of the same kind replaces the waiting one
  HQ.q.push({ kind: kind, show: show, hide: hide, ms: ms, born: Date.now(), wait: maxWait || 5000 }); hqNext();
}
function hqBlocked() { var g = $('#goal'); return !!(document.querySelector('.gxh-bub, .gxt-bub, .gxh-tx') || (g && !g.hidden)); }
function hqNext() {
  if (HQ.cur) return; clearTimeout(HQ.bt);
  if (HQ.q.length && hqBlocked()) { HQ.bt = setTimeout(hqNext, 300); return; }
  while (HQ.q.length) { var it = HQ.q.shift(); if (Date.now() - it.born > it.wait) continue; HQ.cur = it; try { it.show(); } catch (e) { } HQ.t = setTimeout(function () { hqEnd(it); }, it.ms); return; }
}
function hqEnd(it) { if (!it || HQ.cur !== it) return; clearTimeout(HQ.t); try { it.hide && it.hide(); } catch (e) { } HQ.cur = null; setTimeout(hqNext, 120); }
function hqDrop(kind) { HQ.q = HQ.q.filter(function (x) { return x.kind !== kind; }); if (HQ.cur && HQ.cur.kind === kind) hqEnd(HQ.cur); }
function terrText(t) { return t.t.map(function (x) { return WM.TER_NAME[x]; }).join('/'); }
// whose land bonus moved, in one plain line per terrain (the only way a move changes someone else's score)
function bonusWhy(f0, f1) {
  var me = meSeat(), out = [];
  WM.TER.forEach(function (t) {
    var ch = [], top = 0, lead = [];
    G.seats.forEach(function (s, i) { var d = ((f1[i].bonus || {})[t] || 0) - ((f0[i].bonus || {})[t] || 0); if (d) ch.push((i === me ? 'you ' : s.name + ' ') + (d > 0 ? '+' : '−') + Math.abs(d)); top = Math.max(top, f1[i].hab[t]); });
    if (!ch.length || G.np < 2) return;
    G.seats.forEach(function (s, i) { if (f1[i].hab[t] === top) lead.push(i); });
    var tn = WM.TER_NAME[t].toLowerCase(), head = 'Biggest ' + tn + (lead.length > 1 ? ' is tied' : '');
    out.push(head + ': ' + ch.join(', ') + '.');
  });
  return out;
}
// one rest of the rival's turn: shown on the table, said in one line, left there, then it goes on by itself; a tap hurries it
function restMs() { try { return GX.aiDelay(1500); } catch (e) { return 1500; } }   // Menu > Speed
function rivalStep(text, sub, next, last) {
  var g = G, run = true, go = function () { if (!run) return; run = false; if (UI.aiHold === go) UI.aiHold = null; clearTimeout(UI.aiT); if (G === g) next(); };
  if (UI.aiSkip) { UI.aiT = setTimeout(go, 0); return; }
  ['pop', 'verdict', 'why', 'toast'].forEach(hqDrop);
  UI.showAI = { text: text, sub: sub, last: last }; UI.aiHold = go; render();
  var wait = function (ms) { UI.aiT = setTimeout(function () { if (UI.whyA || document.querySelector('.gx-drawer.on, #full')) wait(400); else go(); }, ms); };   // never goes on under an open sheet
  wait(restMs());
}
// Show again: the same moves on a copy of the table as it was; the live game waits and comes back untouched
function replay() {
  var L = UI.last; if (!L || !myTurn() || G.stage !== 'pick') return;
  UI.replay = { live: G, moves: L.moves, i: 0 }; G = WM.clone(L.before); UI.ghost = UI.free = UI.wipe = null; UI.acornMenu = false; aiStep();
}
function endReplay() { if (!UI.replay) return; G = UI.replay.live; UI.replay = null; }
function moving() { return ANIM && !UI.fast && !UI.aiSkip && !matchMedia('(prefers-reduced-motion:reduce)').matches; }
// a piece travels from where it lay (a screen rectangle) to its hex in the rival's small valley: my own board never leaves its place
function flyTo(html, from, c, k, done) {   // k = size as part of a tile
  var to = $('#rivv .act [data-c="' + c + '"] polygon'); to = to && to.getBoundingClientRect();
  if (!from || !from.width || !to || !to.width || !moving()) { done(); return; }
  var w = to.height * k, d = document.createElement('div'), at = function (x, y, k) { return 'translate(' + (x - w / 2) + 'px,' + (y - w / 2) + 'px) scale(' + k + ')'; };
  d.className = 'fly'; d.innerHTML = html; d.style.width = d.style.height = w + 'px'; document.body.appendChild(d);
  d.animate([{ transform: at(from.left + from.width / 2, from.top + from.height / 2, from.width / w) }, { transform: at(to.left + to.width / 2, to.top + to.height / 2, 1) }], { duration: 560, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' });
  setTimeout(function () { d.remove(); done(); }, 570);
}
// the rival's turn: what they take (rest), then tile and animal travel to their valley and score (rest). Tests and hot seat run it straight through.
function aiStep() {
  if (!G || G.over || !G.seats[G.cur].ai || UI.tutor) return;
  if (window.GXR && GXR.isOpen()) { UI.aiT = setTimeout(aiStep, 400); return; }
  var nm = G.seats[G.cur].name, seat = G.cur, me = meSeat(), slow = !UI.fast && UI.humans === 1 && UI.mode !== 'tutorial', g = G;
  if (slow && !UI.replay && !UI.rec && G.stage === 'pick') { UI.rec = { before: WM.clone(G), moves: [], cells: {}, cols: [], said: [] }; UI.last = null; }
  // Show again takes each move's result from the record: working it out a second time drifted from what really happened
  var next = function () { return UI.replay ? UI.replay.moves[UI.replay.i].m : WM.AI.choose(G); };
  var put = function (x) { if (UI.replay) Object.assign(G, WM.clone(UI.replay.moves[UI.replay.i++].after)); else { WM.apply(G, x); if (slow && UI.rec) UI.rec.moves.push({ m: x, after: WM.clone(G) }); } };
  var m = next();
  if (G.stage !== 'pick' && !(slow && G.stage === 'row')) { put(m); render(); step(); return; }
  if (!slow) {
    UI.aiT = setTimeout(function () {
      if (!G || G.over) return;
      try { WM.apply(G, m); } catch (e) { console.error(e); return; }
      if (m.t === 'wipe3' || m.t === 'wipe') { toast(nm + (m.t === 'wipe3' ? ' swept three matching animals.' : ' spent an acorn to replace animals.')); sfx('wipe'); render(); step(); return; }
      var h0 = G.hold; WM.apply(G, WM.AI.choose(G)); var mq = WM.AI.choose(G); while (mq.t === 'way') { WM.apply(G, mq); mq = WM.AI.choose(G); } WM.apply(G, mq);
      toast(nm + (mq.t === 'tok' ? ' placed ' + an(h0.tok) + '.' : ' returned ' + an(h0.tok) + '.')); sfx(G.last && G.last.acorn ? 'acorn' : 'place'); render(); step();
    }, UI.fast ? 10 : Math.round(AIDELAY * 0.8));
    return;
  }
  UI.aiRun = true; if (UI.view !== me) { UI.view = me; fitView(true); }   // the whole rival turn is theirs: no taps reach your market or valley
  var key = seat + ':' + G.seats[seat].done; if (UI.aiKey !== key) { UI.aiKey = key; UI.aiSkip = false; }
  var f0 = WM.final(G), mine = UI.side || ''; UI.side = null;
  var finish = function () {
    UI.aiHold = null; UI.aiRun = false; UI.aiSkip = false; UI.showAI = null; UI.ring = null; UI.rivLay = null; if (UI.view !== me) { UI.view = me; fitView(true); }
    if (UI.replay) { if (G.seats[G.cur].ai && UI.replay.i < UI.replay.moves.length) { aiStep(); return; } endReplay(); render(); return; }
    if (UI.rec && !G.seats[G.cur].ai) { UI.last = UI.rec; UI.rec = null; }
    render(); step();
  };
  var ways = function (x) { UI.rivWay = ''; while (x.t === 'way') { put(x); UI.rivWay = 'Sets a waymark on ' + WM.TER_NAME[x.ter].toLowerCase() + ': ' + WM.wayInfo(x.ter, x.card).title + '. '; x = next(); } return x; };
  if (G.stage === 'row') {   // quick rules: between two turns he may lay a pair of his own
    if (m.t !== 'row') { put(m); finish(); return; }
    put(m); var rt = G.hold.tok, rp = next(); UI.rivLay = { seat: seat, c: rp.c }; put(rp); UI.ring = [rp.c]; sfx('place'); var rk = ways(next()); put(rk); if (rk.t === 'tok') UI.ring.push(rk.c);
    var rf = WM.final(G), rd = rf[seat].total - f0[seat].total; if (!UI.replay && UI.rec) { UI.rec.cells[seat] = (UI.rec.cells[seat] || []).concat(UI.ring); UI.rec.said.push('Own pair: ' + (rd > 0 ? '+' + rd : rd < 0 ? '\u2212' + -rd : 'no points') + '.'); }
    rivalStep(nm + ' lays a pair of his own: ' + (rd > 0 ? '+' + rd : rd < 0 ? '\u2212' + -rd : 'no points'), UI.rivWay + (rk.t === 'tok' ? '' : 'The ' + WM.ANI_NAME[rt] + ' went back to the bag.'), finish, true); return;
  }
  var move = function () {
    if (G !== g) return;
    if (m.t === 'wipe3' || m.t === 'wipe') {   // a sweep is said and shown, then the turn goes on by itself: only the two rests wait
      put(m); sfx('wipe'); UI.showAI = { text: nm + (m.t === 'wipe3' ? ' sweeps three matching animals away' : ' spends an acorn on new animals'), sub: '' }; render(); m = next();
      UI.aiT = setTimeout(move, UI.aiSkip ? 0 : restMs()); return;
    }
    var col = m.t === 'free' ? [m.ti, m.ki] : [m.i, m.i], tile = G.market.tiles[col[0]], a = G.market.toks[col[1]];
    UI.rivPick = col;
    rivalStep(nm + (m.t === 'free' ? ' spends an acorn: ' : ' takes ') + an(a) + ' and a ' + terrText(tile) + ' tile', mine, function () {
      var box = function (q, i) { var e = $('#mk ' + q + '[data-i="' + i + '"] svg'); return e && e.getBoundingClientRect(); }, tr = box('.mt', col[0]), kr = box('.mk', col[1]);
      var s0 = pvScore(G.seats[seat].env), ac0 = G.seats[seat].acorns - (m.t === 'free' ? 1 : 0);
      UI.rivPick = null; put(m); UI.showAI = { text: nm + ' lays the tile', sub: '' }; UI.ring = [];
      var mp = next(); UI.rivLay = { seat: seat, c: mp.c }; render();
      flyTo(mkTile(G.hold.tile, 30, mp.rot), tr, mp.c, 1, function () {
        if (G !== g) return;
        put(mp); UI.ring = [mp.c]; sfx('place'); if (G.hold) UI.showAI = { text: nm + ' settles the ' + WM.ANI_NAME[a], sub: '' }; render();
        var m2 = ways(next()), end = function () {
          if (G !== g) return;
          put(m2); if (m2.t === 'tok') UI.ring.push(m2.c); sfx(G.last && G.last.acorn ? 'acorn' : m2.t === 'tok' ? 'tok' : 'tap');
          var f1 = WM.final(G), d = f1[seat].total - f0[seat].total, ps = pvParts(s0, pvScore(G.seats[seat].env)), ac = G.seats[seat].acorns - ac0, news = bonusWhy(f0, f1);
          if (ac > 0) ps.push({ d: ac });
          var why = UI.rivWay + (m2.t === 'tok' ? '' : 'The ' + WM.ANI_NAME[a] + ' went back to the bag. ') + pvPop(ps, 4) + (ps.length ? '. ' : '') + news.join(' ');
          if (!UI.replay) { UI.rec.cells[seat] = UI.ring.slice(); UI.rec.cols.push(col[0], col[1]); UI.rec.said.push(nm + ' took ' + WM.ANI_NAME[a] + ': ' + (d > 0 ? '+' + d : d < 0 ? '\u2212' + -d : 'no points') + '.'); }
          rivalStep(nm + (d > 0 ? ' scores ' + d : d < 0 ? ' loses ' + -d : ' scores 0') + ', ' + f1[seat].total + ' to your ' + f1[me].total, why.trim(), finish, true);
        };
        if (m2.t !== 'tok') { end(); return; }
        UI.aiT = setTimeout(function () { flyTo(mkTok(a), kr, m2.c, 0.62, end); }, moving() ? 700 : 0);
      });
    });
  };
  move();
}
function showPass() {
  var e = $('#pass'); e.hidden = false; e.innerHTML = '<div class="pbox"><h2>' + esc(G.seats[G.cur].name) + '</h2><p>Your turn. Pass the device.</p><button class="big" id="passB" type="button">I am ' + esc(G.seats[G.cur].name) + '</button></div>';
}
// ---------------------------------------------------------------- human actions
function act(m) {
  var before = G.seats[G.cur], sc0 = pvScore(before.env, before.acorns), at = null;
  WM.apply(G, m);
  if (m.t === 'place') { UI.ghost = null; UI.hov = null; UI.wayNo = null; if (!G.hold) UI.undo = null; sfx('place'); if (ANIM && !UI.fast) UI.anim = { c: m.c, k: 'drop', until: Date.now() + 700 }; var sp = pvScore(before.env, before.acorns), hp = pvParts(sc0, sp); if (pvSum(hp) > 0) { pop(m.c, pvPop(hp), 'hab', [hp.length === 1 && hp[0].t ? '#terr .tc[data-t="' + hp[0].t + '"]' : '#terr', '#terr', '#seats .seat[data-seat="' + G.cur + '"]']); UI.lit = { cells: pvLit(before.env, hp), until: Date.now() + 1600 }; setTimeout(function () { UI.lit = null; drawMap(); }, 1700); } }
  if (m.t === 'tok' || m.t === 'back') {
    UI.undo = null; at = m.c;
    if (UI.mode === 'quick' && !before.ai && (UI.prefs.coachN || 0) < 3) { UI.prefs.coachN = (UI.prefs.coachN || 0) + 1; savePrefs(); }
    if (m.t === 'tok') {
      if (ANIM && !UI.fast) UI.anim = { c: m.c, k: 'hop', until: Date.now() + 700 };
      var sc1 = pvScore(before.env, before.acorns), best = null, tp = pvParts(sc0, sc1);
      WM.ANI.forEach(function (a) { var d = sc1.ani[a] - sc0.ani[a]; if (d && (!best || d > best.d)) best = { a: a, d: d }; });
      var tot = sc1.aniT - sc0.aniT;
      var ta = G.last && G.last.acorn ? ' +1 acorn (keystone).' : '', tk = before.env[m.c] && before.env[m.c].tok;
      if (tot > 0) { UI.lit = { cells: pvLit(before.env, tp), a: best.a, until: Date.now() + 1600 }; pop(m.c, pvPop(tp), 'ani', ['.cc[data-card="' + best.a + '"]', '#seats .seat[data-seat="' + G.cur + '"]']); sfx('score'); setTimeout(function () { UI.lit = null; drawMap(); }, 1700); }
      else if (tot < 0) { pop(m.c, pvPop(tp), 'neg', [tk ? '.cc[data-card="' + tk + '"]' : '#cards', '#seats .seat[data-seat="' + G.cur + '"]']); sfx('tok'); } else sfx('tok');
      // (no extra toast over the board: the one-line verdict says what the move scored)
      if (G.last && G.last.acorn) { setTimeout(function () { pop(m.c, '+1 acorn', 'acorn', ['#acorn']); sfx('acorn'); }, 350); }
    } else sfx('tap');
    if (!before.ai) { var vd = pvTurnEnd(), news = UI.turn0 ? bonusWhy(UI.turn0, WM.final(G))[0] : ''; UI.turn0 = null; UI.side = news || (vd ? 'You: ' + vd.short + '.' : ''); }   // the turn-over beat, right as you finish
    save();
  }
  render(); step();
}
function popAt(list) {   // the first visible chip in the list (score chip, seat chip), else the turn/score pill in the top bar
  popAt.e = null; popAt.r = null;
  (list || []).concat(['#barstat']).some(function (q) { var e = document.querySelector(q); if (!e) return false; var r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).display === 'none') return false; popAt.e = e; popAt.r = r; return true; });
  return popAt.r;
}
function pop(c, text, cls, anchors) { helper('pop', function () { popNow(c, text, cls, anchors); }, 1300, function () { $$('.pop').forEach(function (o) { o.remove(); }); }, 2500); }
function popNow(c, text, cls, anchors) { UI.popAt = Date.now();   // score pops sit ON the score chip they change (never over the tiles) and the chip bumps
  var r = popAt(anchors), el = popAt.e, key = (anchors || []).join(); if (!r) return;
  $$('.pop').forEach(function (o) { if (o.dataset.anc === key) o.parentNode.removeChild(o); });
  var e = document.createElement('div'); e.className = 'pop ' + (cls || ''); e.textContent = text; e.dataset.anc = key; e.style.top = Math.round(r.top + r.height / 2) + 'px';
  document.body.appendChild(e); var hw = e.offsetWidth / 2 + 6, x = r.left + r.width / 2; e.style.left = Math.max(hw, Math.min(innerWidth - hw, x)) + 'px';
  if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); setTimeout(function () { el.classList.remove('bump'); }, 700); }
  setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1300);
}
function tutOK(x) { return typeof tutAct === 'function' ? tutAct(x) : true; }
function myTurn() { return G && !G.over && !G.seats[G.cur].ai && UI.view === G.cur && $('#pass').hidden && !UI.aiHold && !UI.aiRun; }   // F3: not while the rival's summary still shows
function onMarket(kind, i) {
  if (myTurn() && (G.stage === 'key' || G.stage === 'row')) { rowTap(i); return; }
  if (myTurn() && G.stage === 'tile' && UI.undo && G.hold && (G.hold.ti === i || G.hold.ki === i)) { undoTake(); return; }   // tapping the slot you took from puts the pair back
  if (myTurn() && G.stage === 'tile' && UI.undo && !UI.free && !UI.wipe && G.market.tiles[i] && G.market.toks[i]) { if (!tutOK({ what: 'swap', i: i })) return; G = UI.undo; UI.undo = null; UI.ghost = null; }   // changed your mind: tapping another pair swaps the pick (same as Back + pick)
  if (!myTurn() || G.stage !== 'pick') return;
  if (UI.wipe) { if (!G.market.toks[i]) return; if (!tutOK({ what: 'wsel', i: i })) return; var j = UI.wipe.indexOf(i); if (j >= 0) UI.wipe.splice(j, 1); else UI.wipe.push(i); sfx('tap'); render(); return; }
  if (UI.free) {
    if (!tutOK({ what: 'free' + kind, i: i })) return;
    if (kind === 't') UI.free.ti = i; else UI.free.ki = i; sfx('tap');
    if (UI.free.ti != null && UI.free.ki != null) { if (UI.free.ti === UI.free.ki) { UI.free = null; take({ t: 'take', i: i }); return; } var f = UI.free; UI.free = null; take({ t: 'free', ti: f.ti, ki: f.ki }); return; }
    render(); return;
  }
  if (!tutOK({ what: 'take', i: i })) return;
  take({ t: 'take', i: i });
}
function take(m) { UI.last = null; hqDrop('toast'); if (G._plan && JSON.stringify(G._plan.pick) !== JSON.stringify(m)) G._plan = null; UI.undo = WM.clone(G); UI.turn0 = WM.final(G); sfx('tap'); pvTurnStart(m); UI.verdict = null; WM.apply(G, m); UI.ghost = null; render(); fitView(); }
function onCell(c, isSpot) {
  var vx = G && G.seats[UI.view].env[c];
  if (G && myTurn() && quickTarget(c)) { if (!tutOK({ what: 'tok', c: c })) return; sfx('tap'); quickPlace(c); return; }
  if (G && myTurn() && G.stage === 'tile' && UI.ghost && UI.ghost.c === c && quickTok()) { confirmPlace(); return; }   // tap the tile again: put it down (turn it with the buttons)
  if (vx && !isSpot && (!myTurn() || G.stage === 'pick' || (G.stage === 'tile' && !(UI.ghost && UI.ghost.c === c)))) { if (vx.tok) cardWhy(vx.tok); else showBig('tile', vx); return; }
  if (!myTurn()) return;
  if (G.stage === 'tile') {
    if (UI.ghost && UI.ghost.c === c) { rotate(); return; }
    if (!isSpot) return;
    if (!tutOK({ what: 'spot', c: c })) return;
    if (WM.spotsFor(G.seats[G.cur].env, G.hold.tile).indexOf(c) < 0) return; UI.ghost = { c: c, rot: pvSpot(G.seats[G.cur].env, c).rot }; sfx('tap'); render(); return;   // opens turned the way its badge promised

  }
  if (G.stage === 'tok') {
    var x = G.seats[G.cur].env[c]; if (x && !WM.takes(G.seats[G.cur].env, c, G.hold.tok) && !isSpot) { if (x.tok) cardWhy(x.tok); else showBig('tile', x); return; } if (!x || x.tok) { toast(an(G.hold.tok).replace(/^a/, 'A') + ' needs an empty tile showing it.'); return; }
    if (!tutOK({ what: 'tok', c: c })) return;
    act({ t: 'tok', c: c });
  }
}
// F2: 3-tap turn. With the tile shown on a spot, every tile that can take the animal is ringed: one tap puts the tile down AND the animal there.
function quickTok() { return UI.mode !== 'tutorial' && !UI.fast; }   // F3: the guided tutorial teaches the same 3-tap turn as the real game
function ghostTakes() { return !!(UI.ghost && G.hold && G.hold.tile.a.indexOf(G.hold.tok) >= 0 && G.lim !== 9 && !G.hold.first); }
function quickTarget(c) { if (!UI.ghost || !quickTok() || G.stage !== 'tile') return false; if (c === UI.ghost.c) return ghostTakes(); return WM.takes(G.seats[G.cur].env, c, G.hold.tok); }
function quickPlace(c) { var g = UI.ghost; if (!g) return; act({ t: 'place', c: g.c, rot: g.rot }); clearTimeout(UI.autoT); if (G && wayPend()) { UI.wantTok = c; return; } if (G && myTurn() && G.stage === 'tok') act({ t: 'tok', c: c }); }
function rotate(dir) { if (!UI.ghost || !tutOK({ what: 'rot' })) return; if (G.hold.tile.t.length > 1) { var okR = WM.rotsAt(G.seats[G.cur].env, G.hold.tile, UI.ghost.c), n0 = 0; do UI.ghost.rot = (UI.ghost.rot + (dir < 0 ? 5 : 1)) % 6; while (okR.indexOf(UI.ghost.rot) < 0 && n0++ < 6); sfx('tap'); } else toast('One terrain: no need to turn it.'); render(); }
// the point button for one way to turn the ghost: same as rotate, to that way
function setRot(r) { if (!UI.ghost || !tutOK({ what: 'rot' })) return; if (G.hold.tile.t.length > 1 && WM.rotsAt(G.seats[G.cur].env, G.hold.tile, UI.ghost.c).indexOf(r) >= 0) { UI.ghost.rot = r; sfx('tap'); } render(); }
function confirmPlace() { if (!UI.ghost || !tutOK({ what: 'ok' })) return; act({ t: 'place', c: UI.ghost.c, rot: UI.ghost.rot }); }
function undoTake() { if (!UI.undo || !tutOK({ what: 'undo' })) return; G = UI.undo; UI.undo = null; UI.ghost = null; sfx('tap'); render(); fitView(); }
// ---------------------------------------------------------------- pan and zoom
function boardWH() { var b = $('#board'); return [b.clientWidth || 390, b.clientHeight || 500]; }
// the part of the board that is free: the name of a rival's valley takes the top band, on a phone on its side the icons do
function safeRect() { var wh = boardWH(), top = UI.view !== meSeat() ? 46 : innerWidth > innerHeight && innerWidth < 1000 ? $('.gx-bar').getBoundingClientRect().bottom + 4 : 8, r = wh[0] - 8; if (VK < 1) top += 12;   // 3D: room for what stands on the top row
  return { l: 8, t: top, r: r, b: Math.max(top + 120, wh[1] - 8), rw: r, zt: 1e9 }; }
var HEX_MIN = 44;   // px across: faces read, a finger hits; past that the board pans and edge arrows point to spots outside
// The camera holds still: a valley keeps its place and size as long as the whole valley and every open spot are in view. now = no glide; force = frame it afresh.
function fitView(now, force) {
  if (!G) return; var env = G.seats[UI.view].env, cells = Object.keys(env), all = cells.concat(G.over ? [] : WM.spots(env)), sr = safeRect(), hw = SZ * SQ3 / 2, P = UI.pans || (UI.pans = {}), old = P[UI.view];
  function box(list) { var b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; list.forEach(function (c) { var p = mpix(c); b.x0 = Math.min(b.x0, p[0] - hw); b.x1 = Math.max(b.x1, p[0] + hw); b.y0 = Math.min(b.y0, p[1] - SZ); b.y1 = Math.max(b.y1, p[1] + SZ); }); return b; }
  var b = box(all), aw = sr.r - sr.l, ah = sr.b - sr.t, t = old;
  if (!now && !force && UI.userPan) { edgeArrows(); return; }
  if (force || !old || b.x0 * old.z + old.tx < sr.l - 1 || b.x1 * old.z + old.tx > sr.r + 1 || b.y0 * old.z + old.ty < sr.t - 1 || b.y1 * old.z + old.ty > sr.b + 5) {
    var zf = Math.min(aw / (b.x1 - b.x0), ah / (b.y1 - b.y0)), z = Math.max(HEX_MIN / (SZ * SQ3), Math.min(zf, zf * 0.92 < 3 ? (old ? zf * 0.92 : zf) : 3));   // a little air, so the next turns need no new frame
    if (z > zf) b = box(cells);
    t = P[UI.view] = { z: z, tx: sr.l + aw / 2 - (b.x0 + b.x1) / 2 * z, ty: sr.t + ah / 2 - (b.y0 + b.y1) / 2 * z };
  }
  UI.userPan = 0; cancelAnimationFrame(UI.panT);
  if (now || !ANIM || UI.fast) { UI.pan = Object.assign({}, t); drawMap(); edgeArrows(); return; }
  var f = Object.assign({}, UI.pan), t0 = performance.now(), D = 380;
  (function an(n) { var k = Math.max(0, Math.min(1, (n - t0) / D)), e = 1 - Math.pow(1 - k, 3); UI.pan = { z: f.z + (t.z - f.z) * e, tx: f.tx + (t.tx - f.tx) * e, ty: f.ty + (t.ty - f.ty) * e }; applyPan(); if (k < 1) UI.panT = requestAnimationFrame(an); else drawMap(); })(t0);
}
// legal spots that are off screen (or under a chip) get an arrow on that edge; tap it to bring the nearest one into view
function edgeArrows() {
  var bd = $('#board'); if (!bd) return; var host = $('#edgea'); if (!host) { host = document.createElement('div'); host.id = 'edgea'; bd.appendChild(host); }
  var h = ''; if (G && G.stage === 'tile' && UI.view === G.cur && !G.seats[G.cur].ai && !UI.ghost) {
    var sr = safeRect(), p = UI.pan, rr = SZ * p.z * 0.75, side = { l: [], r: [], t: [], b: [] };
    var seen = [], part = [], placed = [];   // spots on screen (and partly on screen): an arrow never sits on one of them, nor on another arrow
    WM.spotsFor(G.seats[UI.view].env, G.hold.tile).forEach(function (c) { var q = mpix(c), x = p.tx + q[0] * p.z, y = p.ty + q[1] * p.z; seen.push([x, y]);
      var hw = SZ * SQ3 / 2 * p.z - 2, hh = SZ * p.z * 0.75;   // any real part of the spot outside the safe area counts as hidden (the pointed tips may touch the edge)
      if (x - hw < sr.l) side.l.push([x, y, c]); else if (x + hw > (y + hh < sr.zt ? sr.rw : sr.r)) side.r.push([x, y, c]); else if (y - hh < sr.t) side.t.push([x, y, c]); else if (y + hh > sr.b) side.b.push([x, y, c]); else seen.push([x, y]); if (x + hw > sr.l && x - hw < sr.r && y + hh > sr.t && y - hh < sr.b) part.push([x, y]); });
    function free(x, y) { return placed.every(function (v) { return v[0] + 46 < x || v[0] > x + 46 || v[1] + 46 < y || v[1] > y + 46; }) && seen.concat(part).every(function (v) { return v[0] < x - rr || v[0] > x + 44 + rr || v[1] < y - rr || v[1] > y + 44 + rr; }); }
    Object.keys(side).forEach(function (k) { var L = side[k]; if (!L.length) return; var a = L[0], cx = (sr.l + sr.r) / 2, cy = (sr.t + sr.b) / 2;
      var x = k === 'l' ? sr.l : k === 'r' ? sr.r - 44 : Math.max(sr.l, Math.min(sr.r - 44, a[0] - 22)), y = k === 't' ? sr.t : k === 'b' ? sr.b - 44 : Math.max(sr.t, Math.min(sr.b - 44, a[1] - 22));
      for (var n = 0, ok = free(x, y); !ok && n < 12; n++) { var d = (n >> 1) * 24 + 24, sg = n % 2 ? -1 : 1; var nx = k === 'l' || k === 'r' ? x : Math.max(sr.l, Math.min(sr.r - 44, x + sg * d)), ny = k === 't' || k === 'b' ? y : Math.max(sr.t, Math.min(sr.b - 44, y + sg * d)); if (free(nx, ny)) { x = nx; y = ny; ok = true; } }
      if (!ok) return; placed.push([x, y]);
      h += '<button type="button" class="ea ea-' + k + '" data-c="' + a[2] + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px" aria-label="' + L.length + ' more spot' + (L.length > 1 ? 's' : '') + ' this way">' + ({ l: '&#9664;', r: '&#9654;', t: '&#9650;', b: '&#9660;' })[k] + '<small>' + L.length + '</small></button>'; });
  }
  host.innerHTML = h; if (h && !UI.fast && hintsOn() && !UI.prefs.seenEdge && UI.mode !== 'coach' && UI.mode !== 'tutorial') { UI.prefs.seenEdge = 1; savePrefs(); toast('Arrow + number: more places to build that way.', 3000); }
}
// F3: a tap that just misses a small hex (late game, zoomed out) goes to the nearest glowing spot / ringed tile within a finger's reach
function nearTarget(x, y) {
  if (!G || !myTurn() || (G.stage !== 'tile' && G.stage !== 'tok')) return null; var env = G.seats[G.cur].env, L = [], spot = false;
  if (G.stage === 'tile' && !UI.ghost) { L = WM.spotsFor(env, G.hold.tile); spot = true; }
  else if (G.stage === 'tile' && quickTok()) L = Object.keys(env).filter(quickTarget).concat(ghostTakes() ? [UI.ghost.c] : []);
  else if (G.stage === 'tok') L = WM.tokSpots(env, G.hold.tok);
  var r = $('#board').getBoundingClientRect(), p = UI.pan, best = null, bd = Math.max(26, SZ * SQ3 * p.z * 0.75);
  L.forEach(function (c) { var q = mpix(c), d = Math.hypot(r.left + p.tx + q[0] * p.z - x, r.top + p.ty + q[1] * p.z - y); if (d < bd) { bd = d; best = c; } });
  return best ? [best, spot] : null;
}
function panTo(c) { var q = mpix(c), sr = safeRect(), p = UI.pan; p.tx = (sr.l + sr.r) / 2 - q[0] * p.z; p.ty = (sr.t + sr.b) / 2 - q[1] * p.z; applyPan(); }
function applyPan() { document.documentElement.classList.toggle('wm-panned', !!UI.userPan); var v = $('#vp'); if (v) v.setAttribute('transform', 'translate(' + UI.pan.tx.toFixed(1) + ',' + UI.pan.ty.toFixed(1) + ') scale(' + UI.pan.z.toFixed(3) + ')'); if (VALE) VALE.view(); clearTimeout(UI.eaT); UI.eaT = setTimeout(edgeArrows, 60);
  gbarPlace(); }
// Turn and Place lie beside the tile, on the side that looks away from the valley: never on a tile I might want to tap
function gbarPlace() {
  var gb = $('#gbar'); if (!gb || !UI.ghost || !G || !gb.firstChild) return; var P = UI.pan, q = mpix(UI.ghost.c), x = q[0] * P.z + P.tx, y = q[1] * P.z + P.ty, R = SZ * P.z, wh = boardWH(), w = gb.offsetWidth, h = gb.offsetHeight;
  var env = G.seats[G.cur].env, C = Object.keys(env).map(function (c) { var p = mpix(c); return [p[0] * P.z + P.tx, p[1] * P.z + P.ty]; });
  if (VK < 1) WM.spotsFor(env, G.hold.tile).forEach(function (c) { var p = mpix(c); if (c !== UI.ghost.c) C.push([p[0] * P.z + P.tx, p[1] * P.z + P.ty]); });   // in 3D the open spots carry their reason too: keep off them
  var best = null; [[x - R - w - 6, y - h / 2], [x + R + 6, y - h / 2], [x - w / 2, y - R - h - 6], [x - w / 2, y + R + 6]].forEach(function (o) {
    var l = Math.max(4, Math.min(wh[0] - w - 4, o[0])), t = Math.max(4, Math.min(wh[1] - h - 4, o[1])), bad = Math.abs(l - o[0]) + Math.abs(t - o[1]);
    C.forEach(function (c) { var dx = Math.max(l - c[0], 0, c[0] - l - w), dy = Math.max(t - c[1], 0, c[1] - t - h), d = Math.hypot(dx, dy); if (d < R * 0.86) bad += R - d; });
    if (!best || bad < best[0] - 0.5) best = [bad, l, t]; });
  gb.style.left = best[1] + 'px'; gb.style.top = best[2] + 'px';
}
function zoomAt(f, cx, cy) { var p = UI.pan, z = Math.max(0.3, Math.min(2.6, p.z * f)); f = z / p.z; p.tx = cx - (cx - p.tx) * f; p.ty = cy - (cy - p.ty) * f; p.z = z; applyPan(); }
(function wirePan() {
  var pts = {}, start = null, moved = false;
  function svgXY(e) { var r = $('#board').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  document.addEventListener('pointerdown', function (e) { if (!e.target.closest || !e.target.closest('#map')) return; pts[e.pointerId] = svgXY(e); moved = false; start = { p: Object.assign({}, UI.pan), pts: JSON.parse(JSON.stringify(pts)) }; });
  document.addEventListener('pointermove', function (e) {
    if (!(e.pointerId in pts) || !start) return; pts[e.pointerId] = svgXY(e); var ids = Object.keys(pts);
    if (ids.length === 1) { var a = start.pts[ids[0]], b = pts[ids[0]]; if (!a) return; var dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true; if (moved) { UI.pan.tx = start.p.tx + dx; UI.pan.ty = start.p.ty + dy; applyPan(); UI.userPan = Date.now(); } }
    else if (ids.length >= 2) { var p0 = start.pts[ids[0]], p1 = start.pts[ids[1]]; if (!p0 || !p1) { start = { p: Object.assign({}, UI.pan), pts: JSON.parse(JSON.stringify(pts)) }; return; } var q0 = pts[ids[0]], q1 = pts[ids[1]];
      var d0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, d1 = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), z = Math.max(0.3, Math.min(2.6, start.p.z * d1 / d0)), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, nx = (q0[0] + q1[0]) / 2, ny = (q0[1] + q1[1]) / 2;
      UI.pan = { z: z, tx: nx - (mx - start.p.tx) * z / start.p.z, ty: ny - (my - start.p.ty) * z / start.p.z }; applyPan(); moved = true; UI.userPan = Date.now(); }
  });
  function up(e) { if (e.pointerId in pts) { delete pts[e.pointerId]; start = Object.keys(pts).length ? { p: Object.assign({}, UI.pan), pts: JSON.parse(JSON.stringify(pts)) } : start; if (!Object.keys(pts).length) setTimeout(function () { start = null; }, 0); } }
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  document.addEventListener('wheel', function (e) { if (!e.target.closest || !e.target.closest('#map')) return; e.preventDefault(); var p = svgXY(e); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, p[0], p[1]); UI.userPan = Date.now(); }, { passive: false });
  // G5: a listener on the map itself marks it tappable, so the browser's touch adjustment never moves a tap near the top chips onto them
  var mp = $('#map'); if (mp) mp.addEventListener('click', function () { });
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('#map'); if (!m) return; if (moved) { moved = false; return; }
    var hx = e.target.closest('[data-c]'); if (!hx) { var nc = nearTarget(e.clientX, e.clientY); if (nc) onCell(nc[0], nc[1]); return; } onCell(hx.getAttribute('data-c'), hx.classList.contains('spot'));
  });
})();
// ---------------------------------------------------------------- rendering
function drawMap() {
  if (!G) return; var V3 = VALE && VALE.ready(); KY = VK; var s = G.seats[UI.view], env = s.env, mine = myTurn(), out = '';
  var lit = UI.lit && UI.lit.until > Date.now() ? UI.lit.cells : [];
  if (UI.whyA) { var wi = {}; WM.scoreAnimal(env, UI.whyA, wi, csetE(env, UI.whyA)); lit = lit.concat(wi.lit || []); }   // the card's scoring groups stay lit while its why is open
  var hon = hintsOn(), pv = mine && hon ? pvNow() : null, pvl = pv ? pv.lit : [], brk = pv && pv.broke || [], bad = '';
  var an1 = UI.anim && UI.anim.until > Date.now() ? UI.anim : null, neg = null;
  var keys = Object.keys(env).sort(function (a, b) { return WM.pk(a)[1] - WM.pk(b)[1]; });
  keys.forEach(function (c) {
    var x = env[c], p = mpix(c), tgt = mine && (G.stage === 'tok' || (G.stage === 'tile' && UI.ghost && quickTok())) && WM.takes(env, c, G.hold.tok), isLast = G.last && G.last.seat === UI.view && (G.last.tile === c);
    if (tgt && hon) { var tq = pvTok(env, c, G.hold.tok), tv = tq.d; if (tv < 0 && (!neg || tv < neg.d)) neg = { d: tv, c: c, parts: tq.parts }; bad += pvBadge(p[0] + SZ * (V3 ? 0.32 : 0.5), p[1] - SZ * 0.55, tv, c); }
    out += '<g class="hx' + (tgt ? ' tgt' : '') + (lit.indexOf(c) >= 0 ? ' lit' : '') + (pvl.indexOf(c) >= 0 ? ' pvlit' : '') + (brk.indexOf(c) >= 0 ? ' pvbrk' : '') + (isLast ? ' last' : '') + (an1 && an1.c === c && an1.k === 'drop' ? ' drop' : '') + '" data-c="' + c + '">' + (V3 ? VALE.tile(p[0], p[1]) + (x.way ? waySvg(x.way, p[0], p[1] - 3, 26) : '') : tileSvg(x, p[0], p[1], SZ - 1, x.rot, { tok: x.tok, map: 1, hop: an1 && an1.c === c && an1.k === 'hop' })) + (tgt ? '<polygon class="ring" points="' + poly(p[0], p[1], SZ - 4, [0, 1, 2, 3, 4, 5]) + '"/>' : '') + (ringed(UI.view).indexOf(c) >= 0 ? '<polygon class="nwr" points="' + poly(p[0], p[1], SZ - 3, [0, 1, 2, 3, 4, 5]) + '"/>' : '') + '</g>';
  });
  if (!(mine && G.stage === 'tile') && !G.over) out = WM.spots(env).map(function (c) { var p = mpix(c); return '<polygon class="plot" points="' + poly(p[0], p[1], SZ - 1, [0, 1, 2, 3, 4, 5]) + '"/>'; }).join('') + out;   // the empty plots around the valley always show
  if (mine && G.stage === 'tile') {
    var sb = {}, open = WM.spotsFor(env, G.hold.tile); if (hon) open.forEach(function (c) { sb[c] = pvSpot(env, c); });
    open.forEach(function (c) { if (UI.ghost && UI.ghost.c === c) return; var p = mpix(c); out += '<polygon class="spot' + (UI.hov === c ? ' hov' : '') + '" data-c="' + c + '" points="' + poly(p[0], p[1], SZ - 1, [0, 1, 2, 3, 4, 5]) + '"/>'; if (hon) if (V3) bad = VALE.badge(env, p, sb[c], c) + bad; else bad += pvBadge(p[0], p[1], sb[c].d, c, 1, 0); });
    if (UI.ghost) { var p = mpix(UI.ghost.c), gt = quickTok() && ghostTakes(); out += '<g class="ghost' + (gt ? ' tgt' : '') + '" data-c="' + UI.ghost.c + '">' + (V3 ? VALE.tile(p[0], p[1]) : tileSvg(G.hold.tile, p[0], p[1], SZ - 1, UI.ghost.rot)) + '<polygon class="gring" points="' + poly(p[0], p[1], SZ + 2, [0, 1, 2, 3, 4, 5]) + '"/>' + (gt ? '<polygon class="ring" points="' + poly(p[0], p[1], SZ - 4, [0, 1, 2, 3, 4, 5]) + '"/>' : '') + '</g>'; }
  }
  var wh = boardWH();
  pvl.forEach(function (c) { var q = mpix(c); bad = '<polygon class="pvring" points="' + poly(q[0], q[1], SZ - 3, [0, 1, 2, 3, 4, 5]) + '"/>' + bad; });
  brk.forEach(function (c) { var q = mpix(c); bad = '<polygon class="pvring brk" points="' + poly(q[0], q[1], SZ - 3, [0, 1, 2, 3, 4, 5]) + '"/>' + bad; });
  if (UI.ghost && mine && hon && G.stage === 'tile') { var gp = mpix(UI.ghost.c); bad += pvBadge(gp[0], gp[1] - SZ * 0.62, pv ? pv.d : 0, UI.ghost.c, 0, 1); }
  $('#map').innerHTML = terrainDefs() + '<rect class="bgr" x="0" y="0" width="' + wh[0] + '" height="' + wh[1] + '" fill="transparent"/><g id="vp">' + out + '<g class="pvbs">' + bad + '</g></g>';
  KY = 1; if (V3) VALE.lay(); UI.negT = neg; renderLine(pv);
  $('#map').setAttribute('viewBox', '0 0 ' + wh[0] + ' ' + wh[1]); applyPan();
  $('#map').classList.toggle('dimtok', mine && G.stage === 'tok' && WM.tokSpots(env, G.hold.tok).length > 0);
  if (UI.tut && typeof tutDraw === 'function') tutDraw();   // the guided tutorial's glow survives map-only redraws
}
function mkTile(t, s, rot) { var v = VALE && VALE.pic(t, s, rot); if (v) return v; var w = s * SQ3, h = s * 2; return '<svg viewBox="' + (-w / 2 - 2) + ' ' + (-h / 2 - 2) + ' ' + (w + 4) + ' ' + (h + 4 + s * 0.2) + '" aria-hidden="true">' + terrainDefs() + tileSvg(t, 0, 0, s, t.t.length > 1 ? (rot == null ? 1 : rot) : 0) + '</svg>'; }
// pattern picture for an animal card: a small hex cluster showing a scoring shape, tokens drawn as on the map
var PAT = {
  bear: [[0, 0, 'bear'], [1, 0, 'bear'], [-1, 1, 0], [0, 1, 0], [2, -1, 0], [1, -1, 0]],
  elk: [[-1, 0, 'elk'], [0, 0, 'elk'], [1, 0, 'elk'], [-1, 1, 0], [0, -1, 0], [1, -1, 0]],
  salmon: [[-1, 0, 'salmon'], [0, 0, 'salmon'], [0, 1, 'salmon'], [1, 1, 'salmon'], [1, -1, 0], [-1, 1, 0]],
  hawk: [[-1, 0, 'hawk'], [1, -1, 'hawk'], [0, 1, 'hawk'], [0, 0, 0], [1, 0, 0], [-1, 1, 0]],
  fox: [[0, 0, 'fox'], [1, 0, 'bear'], [0, -1, 'elk'], [-1, 1, 'salmon'], [-1, 0, 0], [1, -1, 0], [0, 1, 0]]
};
// the same for cards B, C, D and the two shared cards (b = bear, e = elk, s = salmon, h = hawk, x = fox, . = an empty space, ? = the animal itself)
var PATX = {
  bearb: '0,0b 1,0b 0,1b 1,1. 1,-1.', bearc: '-1,0b 1,0b 1,-1b 0,0. 0,-1. 0,1.', beard: '0,0b 1,0b 0,1b 1,-1b -1,1. 2,-1.',
  elkb: '0,0e 1,0e 1,-1e 0,1e -1,1. 2,-1.', elkc: '-1,1e 0,0e 1,0e 1,-1e 0,1e -1,0. 2,-1.', elkd: '0,0. 1,0e 1,-1e 0,-1e 0,1e -1,0. -1,1.',
  salmonb: '-1,1s 0,0s 1,0s 2,-1s 0,1. 1,-1.', salmonc: '-1,0s 0,0s 1,-1s 0,1. 0,-1. 1,0.', salmond: '-1,0s 0,0s 1,-1s 0,1b 1,0x 0,-1.',
  hawkb: '-1,0h 1,0h 0,0. 0,1. 1,-1.', hawkc: '0,0h 2,0h 0,2h 1,0. 0,1. 1,1.', hawkd: '-1,0h 0,0b 1,0e 2,0h 0,1. 1,-1.',
  foxb: '0,0x 1,0b -1,0b 0,-1e 0,1e 1,-1. -1,1.', foxc: '0,0x 1,0s 0,-1s -1,1s 1,-1. -1,0. 0,1.', foxd: '0,0x 1,0x 0,1b 1,-1b -1,0e 2,0e 0,-1. 1,1.',
  bearE: '0,0b 1,0. 1,-1. 0,-1. -1,0. -1,1. 0,1.', bearF: '0,0b 1,0b -1,1b 2,-1x 0,-1s 1,1e 0,1h', bearG: '0,0b 1,0b 1,-1. 0,1. -1,1. 2,-1.', bearP: '-1,0b -1,1b 1,-1b 1,0b 0,0. 0,1. 0,-1.', bearT: '0,0b 1,0s 1,-1. 0,-1. -1,0. -1,1. 0,1.',
  elkE: '0,0e 1,0e 1,1e 0,1. 1,-1. -1,1.', elkF: '0,0e 1,0e 0,1e 2,0s 1,1s -1,1.', elkG: '0,0e 1,0e 1,-1e 0,1e -1,1. 2,-1.',
  salmonE: '-1,1s 0,1s 1,0s 2,0s 0,0. 1,1.', salmonF: '-1,0s 0,0s 1,0s 0,1b 2,-1b 1,-1.', salmonG: '-1,0s 0,0s 1,-1s 0,1. 0,-1. 1,0.', elkP: '-1,0e 0,0e -1,1e 0,1e 1,-1. 2,-1.', salmonP: '-1,0s 0,0s 1,0s 0,-1b 1,-1b -2,1e -1,1e 0,1e',
  hawkE: '-1,0h 1,0h 0,0. 0,1. 1,-1.', hawkF: '-1,0h 1,0x 0,0. 0,1. 1,-1.', hawkG: '-1,0h 0,0. 1,0. 2,0h 0,1. 1,-1.', hawkP: '0,0h 1,0. 1,-1. 0,-1. -1,0. -1,1. 0,1.', hawkT: '-2,0e -1,0. 0,0h 0,-1. 1,-1. 1,-2. 2,-2x 1,0.',
  foxE: '0,0x 1,0b 0,1s 1,-1h 0,-1h -1,0e -1,1s', foxF: '0,0x 1,0b 1,-1b 0,-1b -1,1x 0,1x -1,0.', foxG: '0,0x 1,0. 1,-1. 0,-1. -1,0. -1,1. 0,1.', foxP: '0,0x 1,0b 0,1e -1,1e 1,-1s 0,-1s -1,0s', x: '0,0. 1,0. 0,1. 1,-1.',
  f: '0,0? 1,0? 0,1? 1,-1. -1,1. 1,1.', i: '0,0? 1,0? 0,1? 1,-1? -1,1. 2,-1.'
};
function patOf(a, set) {
  var s = set || cset(a), t = s === 'a' ? null : PATX[a + s] || PATX[s], K = { b: 'bear', e: 'elk', s: 'salmon', h: 'hawk', x: 'fox', '?': a };
  return t ? t.split(' ').map(function (c) { var p = c.slice(0, -1).split(','); return [+p[0], +p[1], K[c.slice(-1)] || 0]; }) : PAT[a];
}
function patSvg(a, set) {
  var s = 13, out = '', xs = [], ys = [];
  patOf(a, set).forEach(function (c) { var x = s * SQ3 * (c[0] + c[1] / 2), y = s * 1.5 * c[1]; xs.push(x); ys.push(y);
    out += '<polygon points="' + poly(x, y, s - 0.6, [0, 1, 2, 3, 4, 5]) + '" fill="' + (c[2] ? 'rgba(243,234,210,.9)' : 'rgba(120,140,110,.22)') + '" stroke="rgba(20,30,20,.55)" stroke-width="1"/>';
    if (c[2]) out += tokenSvg(c[2], x, y, s * 0.62); });
  var x0 = Math.min.apply(null, xs) - s, x1 = Math.max.apply(null, xs) + s, y0 = Math.min.apply(null, ys) - s, y1 = Math.max.apply(null, ys) + s;
  return '<svg class="pat" viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + (x1 - x0).toFixed(1) + ' ' + (y1 - y0).toFixed(1) + '" role="img" aria-label="Example: a scoring ' + esc((set ? WM.cardInfo(a, set) : cinfo(a)).title) + ' shape">' + out + '</svg>';
}
function mkTok(a, plate) { return '<svg viewBox="-12 -12 24 24" aria-hidden="true">' + tokenSvg(a, 0, 0, 11, plate ? ' plate' : '') + '</svg>'; }
function cset(a) { var c = G && WM.cardsOf(G, UI.view, meSeat()); return c && c[a] || 'a'; }
function cinfo(a) { return WM.cardInfo ? WM.cardInfo(a, cset(a)) : WM.CARDS[a]; }
function tileName(t) { return t.t.map(function (x) { return WM.TER_NAME[x]; }).join(' and ') + ' tile' + (t.key ? ' (keystone)' : '') + ', accepts ' + t.a.map(function (a) { return WM.ANI_NAME[a]; }).join(', '); }
function renderDock() {
  var swap = myTurn() && G.stage === 'tile' && !!UI.undo && !UI.free && !UI.wipe, mk = $('#mk'), mine = myTurn() && G.stage === 'pick' || swap, s = G.seats[G.cur], h = '', rp = UI.aiRun && UI.rivPick, own = myTurn() && (G.stage === 'key' ? G.keys.map(function (t) { return { tile: t }; }) : G.stage === 'row' && s.row), num = own ? own.length : Math.max(3, G.market.tiles.length); if (own) mine = true;
  mk.style.gridTemplateColumns = 'repeat(' + num + ',minmax(0,1fr))';
  for (var i = 0; i < num; i++) {
    var t = own ? own[i].tile : G.market.tiles[i], k = own ? own[i].tok : G.market.toks[i], fr = UI.free, sel = fr && (fr.ti === i), selk = fr && fr.ki === i, w = (own ? UI.rswap : UI.wipe) && (own ? UI.rswap : UI.wipe).indexOf(i) >= 0, his = mine && !own && UI.last && UI.last.cols.indexOf(i) >= 0;
    h += '<div class="pair' + (rp && (rp[0] === i || rp[1] === i) ? ' rpick' + (rp[0] === i ? ' rt' : '') + (rp[1] === i ? ' rk' : '') : '') + (mine && !UI.free && !UI.wipe ? ' live' : '') + (his ? ' his' : '') + '" data-i="' + i + '">';
    h += t ? '<button type="button" class="mt' + (sel ? ' sel' : '') + '" data-i="' + i + '" aria-label="' + esc(tileName(t)) + '"' + (mine && !UI.wipe ? '' : ' disabled') + '>' + mkTile(t, 30) + '</button>' : swap && G.hold && G.hold.ti === i ? '<button type="button" class="mt gone back" data-i="' + i + '" aria-label="Put the tile back">' + mkTile(G.hold.tile, 30) + '</button>' : '<span class="mt gone"></span>';
    h += k ? '<button type="button" class="mk' + (selk ? ' sel' : '') + (w ? ' wsel' : '') + '" data-i="' + i + '" aria-label="Column ' + (i + 1) + ': ' + esc(WM.ANI_NAME[k]) + '"' + (mine ? '' : ' disabled') + '>' + mkTok(k) + '<i>' + esc(WM.ANI_NAME[k]) + '</i></button>' : swap && G.hold && G.hold.ki === i ? '<button type="button" class="mk gone back" data-i="' + i + '" aria-label="Put the animal back">' + mkTok(G.hold.tok) + '<i>Put back</i></button>' : '<span class="mk gone"></span>';
    h += '</div>';
  }
  mk.innerHTML = h;
  // the buttons: beside the prompt while you choose a pair, in the tray while you hold one; on a laptop Turn and Place lie at the tile itself
  var a = '', b = '', put = '', wide = innerWidth >= 1000, me = G.seats[G.cur];
  if (UI.aiRun) b = UI.showAI && UI.showAI.last ? '' : '<button type="button" class="ab" id="skipB">Skip</button>';
  else if (myTurn()) {
    if (G.stage === 'row') b = (me.acorns >= WM.acornCost(G) && me.row.length > 1 ? '<button type="button" class="ab" data-act="rowswap">' + (UI.rswap ? 'Cancel' : 'Swap') + '</button>' : '') + '<button type="button" class="ab" data-act="rowskip">Not now</button>';
    else if (G.stage === 'pick') {
      if (UI.wipe) b += '<button type="button" class="ab" id="cancelB">Cancel</button><button type="button" class="ab pri" id="wokB"' + (UI.wipe.length ? '' : ' disabled') + '>Replace ' + UI.wipe.length + '</button>';
      else if (UI.free) b += '<button type="button" class="ab" id="cancelB">Cancel</button>';
      else {
        if (!UI.acornMenu && !G.used3 && !G.opts.no3 && WM.triple(G)) b += '<button type="button" class="ab" id="w3B">Sweep 3 ' + ({ bear: 'bears', hawk: 'hawks', fox: 'foxes' }[WM.triple(G)] || WM.triple(G)) + '</button>';
        if (me.acorns >= WM.acornCost(G)) b += UI.acornMenu ? '<button type="button" class="ab" id="freeB">Free pick</button><button type="button" class="ab" id="wipeB">Swap</button><button type="button" class="ab" id="acornX" aria-label="Cancel">&times;</button>' : '<button type="button" class="ab" id="acornB" aria-label="Use an acorn (' + me.acorns + ' left)">Acorn</button>';
      }
    } else if (G.stage === 'tile') {
      a += '<span class="held">' + mkTile(G.hold.tile, 24, UI.ghost ? UI.ghost.rot : 1) + (G.hold.tok ? mkTok(G.hold.tok) : '') + '</span>';
      var turn = UI.ghost && G.hold.tile.t.length > 1;
      put = (turn ? '<button type="button" class="ab" id="rotB" aria-label="Turn the tile">&#8635; Turn</button>' : '') + (UI.ghost ? '<button type="button" class="ab pri" id="okB">Place</button>' : '');
      if (turn && hintsOn()) a += '<div class="rots" role="group" aria-label="Points for each way to turn it">' + pvSpot(s.env, UI.ghost.c).all.map(function (x) { return '<button type="button" class="rot' + (x.rot === UI.ghost.rot ? ' on' : '') + '" data-rot="' + x.rot + '" aria-pressed="' + (x.rot === UI.ghost.rot ? 'true' : 'false') + '"' + (x.no ? ' disabled' : '') + '>' + (x.d > 0 ? '+' : x.d < 0 ? '\u2212' : '') + Math.abs(x.d) + '</button>'; }).join('') + '</div>';
      a += '<span class="btns">' + (UI.undo ? '<button type="button" class="ab" id="undoB">Back</button>' : '') + (wide ? '' : put) + '</span>';
    } else if (wayPend()) a += wayDock(wayPend());
    else if (G.stage === 'tok') a += '<span class="held">' + mkTok(G.hold.tok) + '</span><span class="btns"><button type="button" class="ab" id="backB" aria-label="Skip the animal: it goes back to the bag">Skip animal</button></span>';
  }
  if (G.stage !== 'pick') UI.acornMenu = false;
  var gb = $('#gbar'); if (!gb) { gb = document.createElement('div'); gb.id = 'gbar'; $('#board').appendChild(gb); }
  gb.innerHTML = wide ? put : '';
  $('#acts').innerHTML = a; $('#tside').innerHTML = b;
  $('#acorn').innerHTML = '<button type="button" class="acn" id="acornCt" aria-label="Acorns: ' + G.seats[UI.view].acorns + '. Tap for what they do">' + mkTok('acorn') + '<b>' + G.seats[UI.view].acorns + '</b></button>';
}
// the one prompt: what to do (bold) and one reason or result
function lineText(pv) {
  var o = function (b, s) { return { b: b, s: s || '' }; }, L0 = UI.lesson, s = G.seats[G.cur], hint = hintsOn() && !UI.tut;
  if (G.over) return o('Season over');
  if (L0 && L0.need && G.hold && G.stage !== 'pick' && G.hold.tok !== L0.need) return o(an(G.hold.tok).replace(/^a/, 'A') + ' ' + L0.cannot, G.stage === 'tile' ? 'Tap Back and take another pair.' : 'Tap Skip animal.');
  if (UI.showAI) return o(UI.showAI.text, UI.showAI.sub);
  if (UI.aiRun || s.ai) return o(s.name + ' is choosing');
  if (UI.view !== G.cur) return o(valleyName(UI.view), 'Tap ' + s.name + ' to go back to your turn.');
  var A = G.hold && G.hold.tok && WM.ANI_NAME[G.hold.tok];
  if (G.stage === 'key') return o('Choose a keystone to start with', 'You lay it next to your valley.');
  if (G.stage === 'row') return UI.rswap ? o('Tap two animals to swap them', 'It costs an acorn.') : o('Lay an own pair?', s.row.length + ' left, ' + (G.turns - s.done) + ' chances.');
  if (G.hold && G.hold.first) return UI.ghost ? o('Place it here') : o('Tap a spot for your extra keystone', xNew('key', 'New: with waymarks everybody adds one first.', 'x-way') || 'It touches your valley.');
  if (wayPend()) return o('Set a waymark here?', xNew('way', 'New: its card scores at the end. One per land.', 'x-way') || 'Take its card. This tile then takes no animal.');
  if (G.stage === 'pick') return UI.wipe ? o('Tap the animals to replace') : UI.free ? o(UI.free.ti == null ? 'Tap any tile' : 'Now tap any animal', 'The acorn joins any two.') : UI.acornMenu ? o('Spend an acorn') : o('Take a tile and its animal', UI.last && !L0 ? UI.last.said.join(' ') : '');
  if (hint && UI.negT && (G.stage === 'tok' || UI.ghost)) var neg = 'The \u2212' + Math.abs(UI.negT.d) + ' spot: ' + pvNegWhy(UI.negT.parts) + '.';
  var nt = G.stage === 'tile' && xNewTile(G.hold.tile); if (nt) return o(UI.ghost ? 'Place it here' : 'Tap a spot for the tile', nt);
  if (G.stage === 'tile') return UI.ghost ? o(quickTok() && (ghostTakes() || WM.tokSpots(s.env, G.hold.tok).length) ? 'Tap Place, or a ringed tile for the ' + A : 'Place it here', hint && pv ? pvReason(pv) : '') : o('Tap a spot for the tile', hint ? pv ? pvReason(pv) : 'The number is what it scores there.' : '');
  return WM.tokSpots(s.env, G.hold.tok).length ? o('Tap a ringed tile for the ' + A, hint && pv ? pvReason(pv) : neg || 'Or skip it: it goes back to the bag.') : o('No tile takes the ' + A, 'It goes back to the bag.');
}
function renderLine(pv) { if (!G) return; UI.xpage = null; var t = lineText(pv), l = $('#line'); l.innerHTML = '<div class="lt"><b>' + esc(t.b) + '</b>' + (t.s ? '<span>' + esc(t.s) + '</span>' : '') + '</div>' + (UI.xpage ? '<button type="button" class="ab xr" data-gxr-open="' + UI.xpage + '">Rule</button>' : ''); l.classList.toggle('xn', !!UI.xpage); l.classList.toggle('more', l.firstChild.scrollHeight > l.firstChild.clientHeight + 1); }
// a cut line opens in full on a tap; the next tap anywhere closes it
document.addEventListener('click', function (e) {
  var f = $('#full'); if (f) { f.remove(); return; }
  var l = e.target.closest && e.target.closest('#line.more'); if (!l) return;
  f = document.createElement('p'); f.id = 'full'; f.innerHTML = l.firstChild.innerHTML; document.body.appendChild(f);
});
function rivalOf(i) { var b = -1, fin = G.over ? G.res : WM.final(G); G.seats.forEach(function (s, j) { if (j !== i && (b < 0 || fin[j].total > fin[b].total)) b = j; }); return b; }
// the values of an animal's card as small steps, the one reached marked
function ladder(a, seat) {
  var P = cinfo(a).pts, n = pvDesc(G.seats[seat].env, a).n;
  if (!P || !pvSetA(a)) return '<span class="ladder"><i class="txt">' + esc(pvSetA(a) ? '1 per kind beside it' : cinfo(a).title) + '</i></span>';
  return '<span class="ladder">' + P.slice(1).map(function (v, i) { return '<i' + (i + 1 === Math.min(n, P.length - 1) ? ' class="now"' : '') + '>' + v + '</i>'; }).join('') + '</span>';
}
function renderTop() {
  var me = meSeat(), fin = G.over ? G.res : WM.final(G), sc = fin[UI.view], ri = rivalOf(me), rv = ri >= 0 ? fin[ri] : null, h = '', away = UI.view !== me, de = document.documentElement;
  WM.ANI.forEach(function (a) { h += '<button type="button" class="cc" data-card="' + a + '" aria-label="' + esc(WM.ANI_NAME[a] + ': ' + cinfo(a).title + ', ' + (away ? G.seats[UI.view].name : 'you') + ' ' + sc.ani[a]) + ' points. Tap for how it scores"><span class="ccf">' + mkTok(a) + '</span><span class="ccn">' + esc(WM.ANI_NAME[a]) + '</span><b>' + sc.ani[a] + '</b><span class="ccp">' + patSvg(a) + '</span>' + ladder(a, UI.view) + '</button>'; });
  $('#cards').innerHTML = h;
  var sb = $('#scenb'); if (G.scen && !sb) { sb = document.createElement('button'); sb.type = 'button'; sb.id = 'scenb'; sb.className = 'ab'; $('#chips').appendChild(sb); }
  if (sb) { sb.hidden = !G.scen || G.over; if (G.scen) { var sl = WM.scenCheck(G, me); sb.textContent = 'Goals ' + sl.filter(function (x) { return x.ok; }).length + ' of ' + sl.length; } }
  $('#terr').innerHTML = WM.TER.map(function (t) { return '<span class="tc" data-t="' + t + '"><span class="tn"><i class="ti" style="background:' + terCol(t) + '"></i>' + WM.TER_NAME[t] + '</span><b>' + fin[me].hab[t] + '</b>' + (rv ? '<i class="rv">' + rv.hab[t] + '</i>' : '') + '</span>'; }).join('');
  $('#terr').setAttribute('aria-label', 'Biggest area of each land' + (rv ? ', your valley then ' + valleyName(ri) : '') + ': open the score sheet');
  $('#seats').innerHTML = G.seats.map(function (s, i) { return '<button type="button" class="seat s' + i + (i === UI.view ? ' on' : '') + (i === G.cur ? ' cur' : '') + '" data-seat="' + i + '" aria-label="' + esc(s.name) + ', ' + fin[i].total + ' points"><i class="dot" aria-hidden="true"></i><span>' + esc(s.name.replace(/^((The|Ward|Elder) )+/, '').split(' ')[0]) + '</span> <b>' + fin[i].total + '</b></button>'; }).join('');
  $('#barstat').innerHTML = '<i>Turn</i> <b>' + Math.min(G.turns, G.seats[G.cur].done + 1) + '/' + G.turns + '</b>';
  de.classList.toggle('wm-rivmat', away); de.classList.toggle('wm-rivrun', !!UI.aiRun);
  $('#vsign').hidden = !away; $('#vsign').textContent = away ? valleyName(UI.view) + ' and numbers' : ''; de.classList.toggle('wm-away', away);
  $('#replayB').hidden = !(UI.last && !UI.replay && myTurn() && G.stage === 'pick' && !UI.lesson);
  waysRender(); chipsRender();
  var te = $('#toast'); if (te && te.classList.contains('on')) toastPlace(te);
}
function render() {
  if (!G) return;
  document.documentElement.classList.toggle('wm-placing', myTurn() && (G.stage === 'tile' || G.stage === 'tok'));   // the tray holds the taken pair instead of the market
  hintsSync(); renderDock(); renderTop(); drawMap(); cardWhyRender(); rivpRender();
  if (window.GXH && GXH.phase) try { GXH.phase($('#goal') && !$('#goal').hidden || window.GXT && GXT.running() || UI.mode === 'quick' || UI.mode === 'coach' ? null : myTurn() ? (G.stage === 'pick' && G.seats[G.cur].acorns > 0 && !UI.prefs.seenAcorn ? 'acorn' : G.stage) : null); } catch (e) { }
  artApply();
  if (typeof coachCheck === 'function') coachCheck();
  fgRender();
}
UI.redraw = function () { if (G) render(); };
// the cells the rival changed: during their turn, and afterwards until my move
function ringed(seat) { if (seat === meSeat()) return []; return (UI.aiRun ? G.cur === seat || G.last && G.last.seat === seat ? UI.ring : null : UI.last && UI.last.cells[seat]) || []; }
// PC side panel: each rival's valley
function rivSvg(seat, ring) {   // a rival's whole valley as one small SVG (new tile + animal ringed)
  var env = G.seats[seat].env, out = '', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, nx = UI.rivLay && UI.rivLay.seat === seat && !env[UI.rivLay.c] ? UI.rivLay.c : null, v = VALE && innerWidth >= 1000 && VALE.rival(env, ring, nx); if (v) return v;   // on a phone the map on the tray is so small that the flat drawing reads better
  if (nx) { var pn = pix(nx); x0 = x1 = pn[0]; y0 = y1 = pn[1]; out += '<g data-c="' + nx + '"><polygon class="plot" points="' + poly(pn[0], pn[1], SZ - 1, [0, 1, 2, 3, 4, 5]) + '" fill="#fff6df" stroke="#1f5f8f" stroke-width="4"/></g>'; }
  Object.keys(env).sort(function (a, b) { return WM.pk(a)[1] - WM.pk(b)[1]; }).forEach(function (c) { var x = env[c], p = pix(c), nw = ring.indexOf(c) >= 0;
    x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    out += '<g data-c="' + c + '">' + tileSvg(x, p[0], p[1], SZ - 1, x.rot, { tok: x.tok }) + (nw ? '<polygon class="nwr" points="' + poly(p[0], p[1], SZ - 3, [0, 1, 2, 3, 4, 5]) + '"/>' : '') + '</g>'; });
  var m = SZ + 4; x0 -= m; y0 -= m; x1 += m; y1 += m;
  return '<svg viewBox="' + x0.toFixed(0) + ' ' + y0.toFixed(0) + ' ' + (x1 - x0).toFixed(0) + ' ' + (y1 - y0).toFixed(0) + '" aria-hidden="true">' + out + '</svg>';
}
// the rivals' valleys, small, at the right edge of a laptop; on a phone the one whose turn it is lies on the tray while he builds. Tap one to see it large
function rivpRender() {
  var e = $('#rivv'), lay = !!(G && UI.aiRun && UI.rivLay); if (!e) return; document.documentElement.classList.toggle('wm-rivlay', lay);
  if (!G || innerWidth < 1000 && !lay || G.np < 2) { e.innerHTML = ''; return; }
  var fin = G.over ? G.res : WM.final(G), h = '';
  G.seats.forEach(function (s, i) { if (i === UI.view) return; var L = ringed(i);
    h += '<button type="button" class="rv1' + (UI.aiRun && G.cur === i || lay && UI.rivLay.seat === i ? ' act' : '') + '" data-seat="' + i + '"><span class="rvh">' + esc(valleyName(i)) + ' <b>' + fin[i].total + '</b></span>' + rivSvg(i, L) + '</button>'; });
  e.innerHTML = h; e.className = 'n' + (G.np - 1);
}
function valleyName(i) { return i === meSeat() ? 'Your valley' : G.seats[i].name + "'s valley"; }
// ---------------------------------------------------------------- drawers: scores, rules, cards
function scoresHTML() {   // every source with its why, you vs the rivals (also the end screen's walk-through)
  var sc = G.over ? G.res : WM.final(G), h = '<table class="st why"><tr><th>Source</th>' + G.seats.map(function (s, i) { return '<th>' + esc(i === meSeat() ? 'You' : s.name) + '</th>'; }).join('') + '</tr>';
  var best = function (vals) { var m = Math.max.apply(null, vals); return function (v) { return v === m && vals.filter(function (x) { return x === m; }).length < vals.length ? ' best' : ''; }; };
  var cell = function (cls, v, why) { return '<td class="n' + cls + '"><b>' + v + '</b><small>' + esc(why) + '</small></td>'; };
  WM.ANI.forEach(function (a) { var bf = best(sc.map(function (x) { return x.ani[a]; }));
    h += '<tr><td class="src">' + mkTok(a) + '<span>' + esc(WM.ANI_NAME[a]) + '<small>' + esc(pvSetA(a) ? PV_TABLE[a] : cinfo(a).rule) + '</small></span></td>' + sc.map(function (x, i) { return cell(bf(x.ani[a]), x.ani[a], pvDesc(G.seats[i].env, a).text); }).join('') + '</tr>'; });
  WM.TER.forEach(function (t) { var bt = best(sc.map(function (x) { return x.hab[t] + (x.bonus[t] || 0); }));
    h += '<tr><td class="src"><i class="sw" style="background:' + terCol(t) + '"></i><span>' + WM.TER_NAME[t] + '<small>1 point per tile in your largest joined area</small></span></td>' + sc.map(function (x) { var b = x.bonus[t] || 0; return cell(bt(x.hab[t] + b), x.hab[t] + b, 'largest area ' + x.hab[t] + (b ? ' + bonus ' + b + (G.solo ? ' (7 or more)' : b === 1 && G.np === 2 ? ' (tied for biggest)' : b === 1 ? ' (second biggest, or a tie)' : ' (biggest)') : '')); }).join('') + '</tr>'; });
  h += '<tr><td class="src"><span>Acorns<small>1 point each at the end</small></span></td>' + sc.map(function (x) { return cell('', x.acorns, pvPl(x.acorns, 'acorn', 'acorns') + ' kept'); }).join('') + '</tr>';
  if (G.way) h += '<tr><td class="src">' + wayIcon('peak') + '<span>Waymarks<small>your cards, one per land</small></span></td>' + sc.map(function (x, i) { return cell('', x.wayT, WM.TER.filter(function (t) { return G.seats[i].way[t]; }).map(function (t) { return WM.TER_NAME[t].toLowerCase() + ' ' + x.way[t]; }).join(', ') || 'none'); }).join('') + '</tr>';
  h += '<tr class="tot"><td>Total</td>' + sc.map(function (x) { return '<td><b>' + x.total + '</b><small>animals ' + x.aniT + ' + land ' + (x.habT + x.bonusT) + ' + acorns ' + x.acorns + (x.wayT ? ' + waymarks ' + x.wayT : '') + '</small></td>'; }).join('') + '</tr></table>';
  return h + '<p class="note">' + (G.solo ? 'Solo: a terrain area of 7 or more tiles earns 2 extra points.' : 'Bonus: the biggest area of a terrain earns ' + (G.np === 2 ? '+2 (a tie +1 each)' : '+3 first, +1 second; tied first: 2 each for two, 1 each for three or more, then no second') + '.') + '</p>';
}
function cardsHTML() {
  var h = '<div class="cards">';
  WM.ANI.forEach(function (a) { var C = cinfo(a), st = cset(a); var mine = G ? (G.over ? G.res : WM.final(G))[meSeat()].ani[a] : null; h += '<div class="card"><div class="cart" data-art="card-' + a + '-' + st + '">' + mkTok(a) + '</div><div><h3>' + esc(WM.ANI_NAME[a]) + ': ' + esc(C.title) + (mine != null ? ' <span class="minep">you: ' + mine + '</span>' : '') + '</h3><p>' + esc(C.rule) + '</p>' + patSvg(a) + '<p class="pts">' + (C.pts ? C.pts.slice(1).map(function (p, i) { return (i + 1) + (i + 2 === C.pts.length && C.pts[C.pts.length - 1] !== 13 ? '+' : '') + ': ' + p; }).join(' &middot; ') : a === 'fox' && st === 'a' ? '0 to 5 per fox' : 'Card ' + st.toUpperCase()) + '</p></div></div>'; });
  return h + '</div>';
}
// ---------------------------------------------------------------- large view: tap a placed tile (when it is not a target) or hold a market tile/token
function tileText(t, tok) {
  var h = '<p><b>' + t.t.map(function (x) { return WM.TER_NAME[x]; }).join(' and ') + '</b> tile' + (t.key ? ', a <b>keystone</b>: an animal placed here earns an acorn.' : (t.t.length > 1 ? '. Each half counts for its own terrain; edges must match to join a habitat.' : '.')) + '</p>';
  h += '<p>Accepts: ' + t.a.map(function (a) { return WM.ANI_NAME[a]; }).join(', ') + '.</p>';
  if (tok) h += '<p>Home to a <b>' + WM.ANI_NAME[tok] + '</b> (' + esc(cinfo(tok).title) + ': ' + esc(cinfo(tok).rule) + ')</p>';
  return h;
}
function showBig(kind, obj, tok) {
  var body = document.createElement('div'); body.className = 'bigv';
  if (kind === 'tile') body.innerHTML = '<div class="bigpic">' + mkTile(obj, 60) + '</div>' + tileText(obj, tok);
  else { var C = cinfo(obj); body.innerHTML = '<div class="bigpic">' + mkTok(obj, 1) + '</div><h3>' + esc(WM.ANI_NAME[obj]) + ' token</h3><p>Scores by <b>' + esc(C.title) + '</b>: ' + esc(C.rule) + '</p>' + patSvg(obj) + '<p class="pts">' + (C.pts ? C.pts.slice(1).map(function (p, i) { return (i + 1) + (i + 2 === C.pts.length && C.pts[C.pts.length - 1] !== 13 ? '+' : '') + ': ' + p; }).join(' &middot; ') : obj === 'fox' && cset(obj) === 'a' ? '0 to 5 per fox' : 'Card ' + cset(obj).toUpperCase()) + '</p>'; }
  GX.drawer('bigd', kind === 'tile' ? 'Habitat tile' : 'Animal token', body, false); GX.show('bigd');
}
(function wireDrag() {   // drag a market column onto the valley: it lifts, snaps to the nearest glowing spot, and drops there (tap still works)
  var d = null, eatUntil = 0, LIFT = 30;
  function spotAt(x, y) {
    if (!G || G.stage !== 'tile') return null;
    var r = $('#board').getBoundingClientRect(); if (y > r.bottom + 10) return null;
    var bx = x - r.left, by = y - r.top, z = UI.pan, best = null, bd = 1e9;
    WM.spotsFor(G.seats[G.cur].env, G.hold.tile).forEach(function (c) { var p = mpix(c), dx = p[0] * z.z + z.tx - bx, dy = p[1] * z.z + z.ty - by, dd = Math.sqrt(dx * dx + dy * dy); if (dd < bd) { bd = dd; best = c; } });
    return bd < SZ * z.z * 1.35 ? best : null;
  }
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('#mk .pair.live .mt, #mk .pair.live .mk');
    if (!b || !myTurn() || G.stage !== 'pick' || UI.wipe || UI.free || !G.market.tiles[+b.dataset.i]) return;
    d = UI.drag = { i: +b.dataset.i, kind: b.classList.contains('mt') ? 't' : 'k', x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  });
  document.addEventListener('pointermove', function (e) {
    if (!d || e.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 14) return;
      d.on = true; eatUntil = Date.now() + 1e6; onMarket(d.kind, d.i);
      if (!G || G.stage !== 'tile' || !G.hold) { d = UI.drag = null; eatUntil = Date.now() + 400; return; }
      var f = document.createElement('div'); f.id = 'dragt'; f.innerHTML = mkTile(G.hold.tile, 30); document.body.appendChild(f); d.f = f;
    }
    if (e.cancelable) e.preventDefault();
    var c = spotAt(e.clientX, e.clientY - LIFT), z = UI.pan;
    if (c) { var r = $('#board').getBoundingClientRect(), p = mpix(c); d.f.style.left = (r.left + p[0] * z.z + z.tx) + 'px'; d.f.style.top = (r.top + p[1] * z.z + z.ty) + 'px'; }
    else { d.f.style.left = e.clientX + 'px'; d.f.style.top = (e.clientY - LIFT) + 'px'; }
    d.f.classList.toggle('snap', !!c);
    if (c !== UI.hov) { UI.hov = c; if (c) sfx('tap'); drawMap(); }
  }, { passive: false });
  function end(e) {
    if (!d || e.pointerId !== d.id) return; var D = d; d = UI.drag = null; if (!D.on) return;
    eatUntil = Date.now() + 80; var c = e.type === 'pointerup' ? spotAt(e.clientX, e.clientY - LIFT) : null; if (D.f && D.f.parentNode) D.f.parentNode.removeChild(D.f); UI.hov = null;
    if (c && G && G.stage === 'tile') onCell(c, true); else if (G) render();
  }
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  document.addEventListener('click', function (e) { if (Date.now() < eatUntil) { eatUntil = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // only the one click the drag gesture itself makes
})();
(function wireHold() {
  var t = null, held = false, sx = 0, sy = 0;
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('#mk .mt, #mk .mk'); if (!b || !G) return; held = false; clearTimeout(t); sx = e.clientX; sy = e.clientY;
    t = setTimeout(function () { if (UI.drag && UI.drag.on) return; var i = +b.dataset.i; held = true; if (b.classList.contains('mt')) { if (G.market.tiles[i]) showBig('tile', G.market.tiles[i]); } else if (G.market.toks[i]) cardWhy(G.market.toks[i]); }, 520); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(t); }, true); });
  document.addEventListener('pointermove', function (e) { if ((UI.drag && UI.drag.on) || Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 10) clearTimeout(t); }, true);   // a drag is not a long press
  document.addEventListener('click', function (e) { if (held && e.target.closest && e.target.closest('#mk')) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#mk')) e.preventDefault(); });
})();
// ---------------------------------------------------------------- result
function whyLine(sc, me) {   // one short line: why you won or lost (the biggest gap between you and the best rival)
  if (G.solo || sc.length < 2) return '';
  var riv = -1; sc.forEach(function (x, i) { if (i !== me && (riv < 0 || x.total > sc[riv].total)) riv = i; });
  var a = sc[me], b = sc[riv], nm = G.seats[riv].name;
  if (a.total === b.total) return '<p class="why">Tied on points' + (G.winner === -2 ? ': a shared win (same acorns too).' : ': ' + (G.winner === me ? 'you win' : esc(nm) + ' wins') + ' on acorns, ' + (G.winner === me ? a.acorns + ' vs ' + b.acorns : b.acorns + ' vs ' + a.acorns) + '.') + '</p>';
  var parts = [
    { k: 'animals', d: a.aniT - b.aniT, t: 'animal cards ' + a.aniT + ' vs ' + b.aniT },
    { k: 'habitats', d: a.habT - b.habT, t: 'habitats ' + a.habT + ' vs ' + b.habT },
    { k: 'bonus', d: a.bonusT - b.bonusT, t: 'habitat bonuses +' + a.bonusT + ' vs +' + b.bonusT },
    { k: 'acorns', d: a.acorns - b.acorns, t: 'acorns ' + a.acorns + ' vs ' + b.acorns }].concat(G.way ? [{ k: 'ways', d: a.wayT - b.wayT, t: 'waymarks ' + a.wayT + ' vs ' + b.wayT }] : []);
  var win = a.total >= b.total; parts.sort(function (x, y) { return win ? y.d - x.d : x.d - y.d; });
  var p = parts[0]; if (!p.d) return '<p class="why">Neck and neck with ' + esc(nm) + ' in every column.</p>';
  var TIP = { animals: 'Try next: take the column with the biggest +N and finish animal patterns.', habitats: 'Try next: match tile edges so each land grows into one big joined area.', bonus: 'Try next: pick one land and grow it past ' + esc(nm) + "'s to win its bonus.", ways: 'Try next: join five tiles of a land early and take the waymark card that fits.', acorns: 'Try next: settle animals on gold keystone tiles for acorns, and keep them.' };
  return '<p class="why">' + (win ? 'You beat ' + esc(nm) + ' most on ' : esc(nm) + ' beat you most on ') + p.t.replace(/^(.*) (\+?\d+) vs (\+?\d+)$/, function (m, w, x, y) { return w + ': you ' + x + ', ' + esc(nm) + ' ' + y; }) + '.</p>' + (win ? '' : '<p class="why tip">' + TIP[p.k] + '</p>');
}
function standHTML(sc, me) {   // final totals up top, winner first
  var ord = sc.map(function (x, i) { return i; }).sort(function (a, b) { return (sc[b].total * 100 + sc[b].acorns) - (sc[a].total * 100 + sc[a].acorns); });
  return '<ol class="stand">' + ord.map(function (i, r) { return '<li class="' + (r === 0 && G.winner !== -2 ? 'w' : '') + (i === me ? ' me' : '') + '"><span>' + esc(i === me ? 'You' : G.seats[i].name) + '</span><b>' + sc[i].total + '</b></li>'; }).join('') + '</ol>';
}
function marginLine(sc) {   // who won, by how much
  if (sc.length < 2 || G.solo || G.winner === -2) return '';
  var o = sc.map(function (x, i) { return i === G.winner ? -1 : x.total; }), d = sc[G.winner].total - Math.max.apply(null, o);
  return '<p class="rmargin">' + (d > 0 ? 'Won by ' + d + ' point' + (d === 1 ? '' : 's') + '.' : 'Won on the acorn tiebreak.') + '</p>';
}
function scenHTML(l) {   // the goals of a scenario with where you stand; need null = a thing that must not happen
  return '<ul class="sgoals live">' + l.map(function (x) { return '<li class="' + (x.ok ? 'ok' : 'no') + '"><i aria-label="' + (x.ok ? 'met' : 'open') + '">' + (x.ok ? '\u2713' : '\u2013') + '</i><span>' + esc(x.text) + '</span><b>' + (x.need === null ? x.now ? x.now + ' wrong' : '' : x.now + ' of ' + x.need) + '</b></li>'; }).join('') + '</ul>';
}
function showResult() {
  if (!G || !G.over || UI.resultShown === G.seed + ':' + G.logN) return; UI.resultShown = G.seed + ':' + G.logN;
  sfx('end'); save(); musicSync(); $('#toast').classList.remove('on');
  var sc = G.res, me = 0, title;
  if (G.solo) { var best = UI.prefs.best || 0; title = 'You scored ' + sc[0].total + (UI.mode === 'quick' && sc[0].total > best ? ': new best!' : best ? ' (best ' + best + ')' : ''); if (UI.mode === 'quick' && sc[0].total > best) { UI.prefs.best = sc[0].total; savePrefs(); } } else if (G.winner === -2) title = 'A shared win'; else title = (G.winner === me && UI.humans === 1 ? 'You win!' : G.seats[G.winner].name + ' wins!');
  var rs = $('#rs'), sg = G.scen ? WM.scenCheck(G, 0) : null, pass = sg && sg.every(function (x) { return x.ok; }); rs.hidden = false;
  if (sg) { title = WM.scenName(G.scen) + (pass ? ' passed!' : ': not yet');  }
  if (G.solo && !sg && WM.soloWord(sc[0].total)) title += '. ' + WM.soloWord(sc[0].total) + '!';
  var camp = UI.mode === 'camp' && window.GXC && GXC.active(), good = camp ? campIsWon(G, camp) : (sg ? pass : G.winner === 0 || G.solo); if (camp && G.solo) title = sc[0].total + ' points: ' + (good ? 'goal reached!' : camp.goal.value + ' were needed');
  rs.innerHTML = '<div class="rbox" data-art="' + (good ? 'result-win' : 'result-lose') + '"><h2 class="rbig">' + esc(title) + '</h2>' + (VALE ? VALE.finished() : '') + (sg ? scenHTML(sg) : '') + marginLine(sc) + standHTML(sc, me) + tickHTML() + quickLine() + (typeof coachFinalHTML === 'function' ? coachFinalHTML() : '') + whyLine(sc, me) + '<div class="rbtn">' + (camp ? '<button type="button" class="big" id="campCont">Continue</button>' : (pass && G.scen < 35 && G.scen !== 15 ? '<button type="button" class="big" id="nextB">Next scenario</button>' : '') + '<button type="button" class="' + (pass && G.scen < 35 && G.scen !== 15 ? 'ab' : 'big') + '" id="againB">Play again</button><button type="button" class="ab" id="titleB">Menu</button>') + '</div><details class="rdet"><summary>Details: how each point was won</summary>' + scoresHTML() + '</details></div>';
  try { if (!camp && window.GNS && GNS.result) GNS.result({ game: 'wildmark', mode: UI.mode === 'tutorial' || UI.mode === 'coach' ? 'tutorial' : G.solo ? 'solo' : 'vs', seats: G.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.ai || undefined }; }), winner: G.winner, scores: sc.map(function (x) { return x.total; }), turns: G.turns }); } catch (e) { }
  if (typeof coachEnd === 'function') coachEnd();
  fgEnd();
}
// ---------------------------------------------------------------- title + setup
function showTitle() {
  clearTimeout(UI.aiT); UI.aiHold = null; UI.aiRun = false; UI.rivLay = null; UI.mode = 'quick'; UI.camp = null; try { GX.close(); } catch (e) { } $('#rs').hidden = true; $('#pass').hidden = true;
  var st = $('#start'), sv = loadSave(), c = UI.setup || (UI.setup = Object.assign({ opp: 1, ai: 'gentle', humans: 1, cards: 'mix', scen: scenNext(), lim: 0, x: {} }, UI.prefs.setup || {})); xStart(c); xFix(c); var seats = [1, 2, 3, 4, 5, 6].slice(0, xMax(c));
  st.hidden = false; st.classList.toggle('front', UI.sv !== 'setup'); document.documentElement.classList.add('wm-title');
  if (UI.sv === 'setup') {
    var seg = function (id, list, cur) { return '<div class="seg" data-k="' + id + '">' + list.map(function (o) { return '<button type="button" class="sg' + (o[0] === cur ? ' on' : '') + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
    st.innerHTML = '<div class="tbox"><h1 class="logo">Wildmark</h1>' + xTop(c) + (c.cards === 'scen' ? '' : xSwitches(c)) +
      '<div class="lbl">Scoring cards</div>' + seg('cards', [['mix', 'Drawn'], ['a', 'First game'], ['f', 'Family'], ['i', 'Middle'], ['scen', 'Scenario']], c.cards).replace('class="seg"', 'class="seg five"') + scenPick(c) + xSetup(c) +
      '<div class="lbl">Rival rangers</div>' + seg('opp', seats.map(function (n) { return [n - 1, n > 1 ? '' + (n - 1) : 'Solo']; }), c.opp) +
      '<div class="lbl">Rival skill</div>' + seg('ai', [['gentle', 'Gentle'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], c.ai) +
      '<div class="lbl">Players on this device</div>' + seg('humans', seats.map(function (n) { return [n, '' + n]; }), c.humans) +
      '<p class="sum">' + esc(setupSum(c)) + '</p><button type="button" class="big" id="goB">Start</button><button type="button" class="ab" id="backT">Back</button></div>';
    return;
  }
  var p = window.GXC ? GXC.progress() : null, n = p && window.CAMPAIGN ? CAMPAIGN.chapters.filter(function (x) { return p.ch[x.id] && p.ch[x.id].beaten; }).length : 0;
  var tb = c.opp + c.humans < 2 ? 1 : c.opp + c.humans;   // "Table for": 1 = solo, 2-4 = you + rivals
  var rv = tb === 1 ? 'solo' : (tb - 1) + ' ' + c.ai + ' rival' + (tb > 2 ? 's' : '') + ', ' + ({ mix: 'drawn cards', a: 'first-game cards', f: 'Family card', i: 'Middle card', scen: WM.scenName(c.scen).toLowerCase() })[c.cards] + xNames(c);
  st.innerHTML = '<div class="tcard"><div class="tban">' + titleTiles() + '</div><h1 class="logo">Wildmark</h1><p class="tag">Grow a wild valley. Settle its animals.</p>' +
    '<div class="tbot">' +
    (sv ? '<button type="button" class="big" id="resumeB">Resume game</button>' : '') +
    (UI.prefs.first ? '' : '<button type="button" class="' + (sv ? 'ab wide tplay' : 'big') + '" id="firstB">First game<small>learn while you play, in 4 stages</small></button>') +
    '<button type="button" class="' + (sv || !UI.prefs.first ? 'ab wide tplay' : 'big') + '" id="playB">Play<small>' + (tb === 1 ? 'solo: beat your best valley' : 'against ' + (tb - 1) + ' computer ranger' + (tb > 2 ? 's' : '')) + (c.cards === 'scen' ? '' : ', ' + xWord(c)) + '</small></button>' +
    (window.GXT ? GXT.menuHTML({ game: 'wildmark', first: !UI.prefs.played, sub: false, cls: 'ab wide tnew', launch: function () { tutStart(); } }) : '') +
    '<div class="trow">' + (UI.prefs.first ? '<button type="button" class="ab" id="firstB">First game<small>in 4 stages</small></button>' : '') + '<button type="button" class="ab tstory" id="storyB">Journey<small>' + (n ? n + ' of ' + CAMPAIGN.chapters.length + ' stops' : 'Where did they all go?') + '</small></button><button type="button" class="ab" data-act="trail">Trail<small>' + WM.trail(trailData()).base.n + ' of 50 steps</small></button><button type="button" class="ab" id="howB">How to play</button></div>' +
    '<div class="tlinks"><button type="button" class="tlink" id="quickB">Game options: ' + rv + ' \u25BE</button><button type="button" class="tlink" data-bx-open>Boxes and cards</button></div></div></div>';
}
// the title shows the game's own pieces: a few land tiles with their animals, on the wooden table
function titleTiles() {
  var w = SZ * SQ3, at = function (t, a, tok, col, row, i) { return tileSvg({ t: t, a: a, key: t.length === 1 }, col * w + row * w / 2, row * SZ * 1.5, SZ - 1, i, { tok: tok }); };
  return '<svg viewBox="' + (-w) + ' ' + (-SZ - 4) + ' ' + 4 * w + ' ' + (SZ * 3.5 + 12) + '" role="img" aria-label="Land tiles with a bear, a salmon, a hawk, an elk and a fox">' + terrainDefs() +
    at(['forest'], ['bear'], 'bear', 0, 0, 0) + at(['river', 'meadow'], ['salmon'], 'salmon', 1, 0, 1) + at(['peak'], ['hawk'], 'hawk', 2, 0, 0) +
    at(['meadow', 'marsh'], ['fox'], 'fox', 0, 1, 2) + at(['forest', 'river'], ['elk'], 'elk', 1, 1, 4) + '</svg>';
}
var CARD_SUM = { mix: 'One card is drawn for each animal.', a: 'The A cards: the easiest set to learn.', f: 'One card for all animals: any group of 1, 2 or 3+ scores 2, 5, 9.', i: 'One card for all animals: a group of 2, 3 or 4+ scores 5, 8, 12.' };
function scenNext() { var d = UI.prefs.scen || {}; for (var i = 1; i < 15; i++) if (!d[i]) return i; return 15; }
function scenGoals(n) { var g = WM.newGame({ np: 1, seed: 1, scen: n, x: WM.scenX(n) }); return WM.scenCheck(g, 0).map(function (x) { return x.text; }); }
function scenPick(c) {   // the 15 scenarios: numbers to choose from, passed ones ticked, and what the chosen one asks
  if (c.cards !== 'scen') return '<p class="sum">' + esc(CARD_SUM[c.cards]) + '</p>';
  var d = UI.prefs.scen || {}, h = '<div class="scens" role="group" aria-label="Scenario">';
  for (var i = 1; i <= 35; i++) h += (i === 16 ? '</div><p class="sum">Far scenarios, with the extras</p><div class="scens" role="group" aria-label="Far scenario">' : '') + '<button type="button" class="sc' + (i === c.scen ? ' on' : '') + '" data-n="' + i + '" aria-pressed="' + (i === c.scen) + '" aria-label="' + WM.scenName(i) + (d[i] ? ', passed' : '') + '">' + (i > 15 ? i - 15 : i) + (d[i] ? '<i>\u2713</i>' : '') + '</button>';
  return h + '</div><ul class="sgoals">' + scenGoals(c.scen).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}
function setupSum(c) { return (c.opp === 0 && c.humans === 1 ? 'Solo: ' + (xOn(c).quick ? 15 : 20) + ' turns, beat your best score.' : (c.humans > 1 ? c.humans + ' players on this device' : 'You') + (c.opp ? ' vs ' + c.opp + ' ' + c.ai + ' rival' + (c.opp > 1 ? 's' : '') : '') + ', ' + (xOn(c).quick ? 15 : 20) + ' turns each.'); }
// ---------------------------------------------------------------- events
document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('button'); if (!t) return;
  var id = t.id;
  if (t.classList.contains('mt')) return onMarket('t', +t.dataset.i);
  if (t.classList.contains('mk')) return onMarket('k', +t.dataset.i);
  if (t.classList.contains('rot') && t.parentNode.classList.contains('rots')) return setRot(+t.dataset.rot);
  if (t.classList.contains('sc') && t.dataset.n) { UI.setup.scen = +t.dataset.n; keepScroll(showTitle); return; }
  if (t.id === 'scenb') { goalShow(1); return; }
  if (t.classList.contains('sg') && !t.dataset.act) { var k = t.parentNode.dataset.k, v = t.dataset.v; UI.setup[k] = k === 'ai' || k === 'cards' ? v : +v; keepScroll(showTitle); return; }
  if (t.classList.contains('ea')) { panTo(t.dataset.c); return; }
  if (t.classList.contains('cc')) { cardWhy(t.getAttribute('data-card')); return; }
  if (t.classList.contains('seat') || t.classList.contains('rv1')) { UI.view = +t.dataset.seat; render(); fitView(false, true); return; }
  switch (id) {
    case 'storyB': storyOpen(); break;
    case 'quickB': UI.sv = 'setup'; showTitle(); break;
    case 'backT': UI.sv = 'title'; showTitle(); break;
    case 'howB': openRules(); break;
    case 'resumeB': resume(); break;
    case 'playB': UI.setup.humans = 1; case 'goB': UI.sv = 'title'; UI.mode = 'quick'; UI.prefs.played = 1; var c = UI.setup; xFix(c); UI.prefs.setup = c; savePrefs(); newGame({ np: c.humans + c.opp, humans: c.humans, ai: c.ai, cards: c.cards, scen: c.cards === 'scen' ? c.scen : 0, x: xOn(c), limit: c.cards === 'scen' ? 0 : c.lim }); break;
    case 'nextB': UI.setup.scen = UI.cfg.scen + 1; newGame(Object.assign({}, UI.cfg, { seed: null, scen: UI.cfg.scen + 1, x: WM.scenX(UI.cfg.scen + 1) })); break;
    case 'againB': if (UI.mode === 'quick' && UI.cfg) newGame(Object.assign({}, UI.cfg, { seed: null })); else showTitle(); break;
    case 'titleB': UI.sv = 'title'; showTitle(); break;
    case 'campCont': $('#rs').hidden = true; try { campDone(G); } catch (er) { console.error(er); } break;
    case 'passB': $('#pass').hidden = true; UI.passed = G.cur; UI.view = G.cur; fitView(true); step(); break;
    case 'w3B': if (!tutOK({ what: 'w3' })) break; WM.apply(G, { t: 'wipe3' }); sfx('wipe'); toast('Three tokens swept away.'); render(); break;
    case 'acornB': if (!tutOK({ what: 'acorn' })) break; UI.acornMenu = true; render(); break;
    case 'acornX': if (!tutOK({ what: 'acornX' })) break; UI.acornMenu = false; render(); break;
    case 'freeB': if (!tutOK({ what: 'freeB' })) break; UI.acornMenu = false; UI.free = { ti: null, ki: null }; UI.prefs.seenAcorn = 1; savePrefs(); render(); break;
    case 'wipeB': if (!tutOK({ what: 'wipeB' })) break; UI.acornMenu = false; UI.wipe = []; UI.prefs.seenAcorn = 1; savePrefs(); render(); break;
    case 'wokB': if (!UI.wipe || !UI.wipe.length || !tutOK({ what: 'wok' })) break; WM.apply(G, { t: 'wipe', idx: UI.wipe.slice() }); UI.wipe = null; sfx('wipe'); render(); break;
    case 'cancelB': if (!tutOK({ what: 'cancel' })) break; UI.free = null; UI.wipe = null; render(); break;
    case 'rotB': rotate(1); break;
    case 'okB': confirmPlace(); break;
    case 'undoB': undoTake(); break;
    case 'backB': if (!tutOK({ what: 'back' })) break; act({ t: 'back' }); break;
    case 'fitB': fitView(false, true); break;
  }
});
document.addEventListener('keydown', function (e) { if (!G || !myTurn()) return; if (e.key === 'r' || e.key === 'R') rotate(); if (e.key === 'Enter' && UI.ghost) confirmPlace(); });
// tap an animal chip: its pattern, your count = points with the table, the rival's line, and your scoring groups lit on the board
function cardWhy(a) { UI.whyA = UI.whyA === a ? null : a; sfx('tap'); render(); }
function cardWhyRender() {
  var e = $('#whyp'); if (!e) { e = document.createElement('div'); e.id = 'whyp'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Why these points'); document.body.appendChild(e); }
  var a = UI.whyA; if (!a || !G || G.over) { e.hidden = true; e.innerHTML = ''; $$('.cc.on').forEach(function (c) { c.classList.remove('on'); }); return; }
  var ri = rivalOf(UI.view), C = cinfo(a), rl = ri >= 0 ? pvCardLine(a, ri) : '';
  if (rl.indexOf(' (') > 0) rl = rl.slice(0, rl.indexOf(' ('));
  var ml = pvCardLine(a, UI.view); if (ml.indexOf(' (') > 0) ml = ml.slice(0, ml.indexOf(' ('));   // rule and table sit just above: one short line each
  var nx = pvNext(a, UI.view);
  e.innerHTML = '<div class="wpat">' + (patSvg(a) || mkTok(a)) + '</div><div class="wtx"><h3>' + esc(WM.ANI_NAME[a] + ': ' + C.title) + '</h3><p>' + esc(C.rule) + '</p>' + (pvSetA(a) ? ladder(a, UI.view) : '') + '<p class="wl me">' + esc(ml) + (nx ? '. ' + esc(nx) : '') + '</p>' + (rl ? '<p class="wl riv">' + esc(rl) + '</p>' : '') + '<button type="button" class="ab" id="whyAll">All cards</button></div><button type="button" class="cx" id="whyX" aria-label="Close">&times;</button>';
  e.hidden = false; $$('.cc').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-card') === a); });
}
document.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('#whyX, #whyAll'); if (!t) return; UI.whyA = null; render(); if (t.id === 'whyAll') openCards(); });
function openCards() { GX.drawer('cardsd', 'Scoring cards', null, false); $('#cardsd .gx-drawer-body').innerHTML = cardsHTML(); artApply($('#cardsd')); GX.show('cardsd'); }
function openRules() { GXR.open(); }
// ---------------------------------------------------------------- music (silent until files exist)
function musicSync() { try { if (window.GXMUS) GXMUS.sync(); } catch (e) { } }
// ---------------------------------------------------------------- boot
function boot() {
  GX.init({ key: 'wm' });
  var sb = document.createElement('div'); sb.id = 'scoresb'; GX.drawer('scored', 'Scores', sb, true);
  GX.onShow = function (id) { if (id === 'scored') $('#scoresb').innerHTML = G ? scoresHTML() : '<p>No game yet.</p>'; };
  try {
    GX.settings({ id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', function () { GX.close(); setTimeout(openRules, 50); }], ['First game', function () { GX.close(); fgStart(); }, !!(G && !G.over)], ['Lessons', function () { GX.close(); tutStart(); }],
        ['New game', function () { GX.close(); if (UI.mode === 'camp' && UI.camp) campStart(UI.camp); else if (UI.cfg && UI.mode === 'quick') newGame(Object.assign({}, UI.cfg, { seed: null })); else { UI.sv = 'setup'; showTitle(); } }, !!(G && !G.over)], ['Leave', function () { GX.close(); UI.sv = 'title'; showTitle(); }]]; },
      game: function (S) { S.appendChild(GX.row('Hints', GX.onoff(hintsOn(), function () { hintsFlip(); }, 'Hints'), 'Point previews and the best pick')); var bx = document.createElement('button'); bx.type = 'button'; bx.className = 'gx-sb'; bx.textContent = 'Boxes and cards'; bx.setAttribute('data-bx-open', ''); S.appendChild(GX.row('Box by box', [bx])); },
      sound: function (S) { S.appendChild(GX.row('Sound effects', GX.onoff(!UI.prefs.mute, function (v) { UI.prefs.mute = !v; savePrefs(); }))); if (window.GXMUS && (window.WM_MUSIC || []).length) { var m = document.createElement('button'); m.type = 'button'; m.className = 'gx-sb'; m.textContent = 'Choose tracks'; m.onclick = function () { GXMUS.open(); }; S.appendChild(GX.row('Music', [m])); } },
      about: { name: 'Wildmark', version: '1.0', text: 'Original names and rules text. Temporary art icons: game-icons.net (Delapouite, Lorc), CC BY 3.0.' } });
    AIDELAY = GX.aiDelay ? GX.aiDelay(650) : 650; if (GX.onPref) GX.onPref(function (k) { if (k === 'ai') AIDELAY = GX.aiDelay(650); });
  } catch (e) { console.error(e); }
  try { if (window.GA) { var mus = {}; (window.WM_MUSIC || []).forEach(function (n) { mus[n] = 'url:music/' + n + '.mp3'; }); GA.init({ sfx: {}, music: mus, key: 'wm' }); if (GX.applyPrefs) GX.applyPrefs(); }
    if (window.GXMUS) GXMUS.init({ key: 'wm', slots: [['menu', 'Title'], ['main', 'Game'], ['victory', 'Victory'], ['defeat', 'Defeat']], loops: ['menu', 'main'], slot: function () { return !G || !$('#start').hidden ? ['menu', 0] : G.over ? [G.winner === 0 || G.solo ? 'victory' : 'defeat', 1] : ['main', 0]; }, on: function () { return !UI.prefs.mute && (window.WM_MUSIC || []).length > 0; } }); } catch (e) { }
  if (typeof helpInit === 'function') helpInit();
  if (typeof campInit === 'function') campInit();
  GX.onResize(function () { if (!G) return; UI.pans = {}; render(); fitView(true); });
  artLoad();
  var q = new URLSearchParams(location.search); if (q.get('fast')) { UI.fast = true; AIDELAY = 30; ANIM = false; }
  if (q.get('scn')) return;
  UI.sv = 'title'; showTitle();
  if (!UI.prefs.played && !UI.prefs.offered && window.GXT && !GXT.isDone('wildmark')) { UI.prefs.offered = 1; savePrefs(); }
}
document.documentElement.style.zoom = '1';   // the table fills a big screen by itself: the shell's big-PC zoom would scale the page between screens
window.addEventListener('DOMContentLoaded', boot);
window.render_game_to_text = function () { return G ? WM.text(G) : 'title'; };
window.UI = UI;
