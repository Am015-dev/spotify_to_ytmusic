/* Vale of Banners page: board-first UI (market + your estate on the board, dice/storage/goods in the dock),
   title (Story / Quick game / How to play), tutorial (gx-tutor), Story (gx-campaign), help (gx-help), music slots (gx-music), synth sfx. */
var G = null;
var UI = { sel: null, die: null, busy: false, mode: 'quick', hints: true, mute: false, music: true, fast: false, view: 0, chain: 0, lastHuman: -1, aiT: 0, camp: false, over: false };
var $ = function (s, r) { return (r || document).querySelector(s); };
function h(tag, attrs, kids) {
  var p = tag.split('.'), e = document.createElement(p[0] || 'div'); if (p.length > 1) e.className = p.slice(1).join(' ');
  if (attrs) for (var k in attrs) { if (attrs[k] == null) continue; if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
try { UI.hintsOn = localStorage.getItem('vob_hints') !== '0'; } catch (e) { UI.hintsOn = true; }   /* hints ON until the player turns them off (R21: a newcomer never found the switch) */
try { UI.mute = localStorage.getItem('vob_mute') === '1'; UI.music = localStorage.getItem('vob_music') !== '0'; } catch (e) { }
var QS = new URLSearchParams(location.search); if (QS.get('fast') === '1') UI.fast = true;

/* ---------------- sound: tiny synth, mute-able ---------------- */
var SND = { ctx: null };
function sfx(kind) {
  if (UI.mute || UI.fast) return;
  try {
    if (!SND.ctx) SND.ctx = new (window.AudioContext || window.webkitAudioContext)();
    var c = SND.ctx, t = c.currentTime, seq = { take: [[520, .07]], place: [[330, .06], [494, .09]], score: [[523, .08], [659, .08], [784, .14]], dice: [[200, .04], [260, .04], [180, .05]], chain: [[587, .07], [740, .07], [880, .07], [1175, .16]], sell: [[700, .06], [940, .1]], end: [[392, .1]], bad: [[150, .15]] }[kind] || [[440, .05]];
    seq.forEach(function (n, i) {
      var o = c.createOscillator(), g = c.createGain(); o.type = kind === 'dice' ? 'square' : 'triangle'; o.frequency.value = n[0];
      var st = t + i * 0.07; g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.12 * (GX.pref ? GX.pref('sfx') * GX.pref('master') : 1) + 0.0001, st + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, st + n[1]);
      o.connect(g); g.connect(c.destination); o.start(st); o.stop(st + n[1] + 0.02);
    });
  } catch (e) { }
}
function musicSlot() { if (!G || $('#start') && !$('#start').hidden) return ['title', 0]; if (G.over) return [G.winner === UI.view ? 'victory' : 'defeat', 1]; return [G.phase >= G.nPhases - 1 ? 'finale' : 'main', 0]; }
function musicInit() {
  try {
    var m = {}; (window.VB_MUSIC || []).forEach(function (n) { m[n] = 'url:music/' + n + '.mp3'; });
    GA.init({ sfx: {}, music: m, key: 'vob' });
    GXMUS.init({ key: 'vob', slots: [['title', 'Title'], ['main', 'Game'], ['finale', 'Last season'], ['victory', 'Victory'], ['defeat', 'Defeat']], loops: ['title', 'main', 'finale'], slot: musicSlot, on: function () { return UI.music && !UI.mute && (window.VB_MUSIC || []).length > 0; } });
    if (GX.applyPrefs) GX.applyPrefs();
  } catch (e) { }
}
function musSync() { try { GXMUS.sync(); } catch (e) { } }

/* ---------------- helpers ---------------- */
var GLYPH = { castle: '', mine: '⛏️', know: '', ship: '⛵', hall: '', carp: '', chapel: '', mkt: '', inn: '', mint: '', tower: '', store: '', sheep: '', goat: '', pig: '', goose: '' };
var GCOL = ['', '#f7f4ec', '#f6dc92', '#f3c27e', '#f0b0a0', '#c7dbf2', '#e6e6e6'];
function tlabel(t) { return !t ? '' : t.t === 'know' ? 'Lore' : VB.tileName(t); }   /* one name per tile everywhere: label, card, line, log */
function labelled(b, t) { b.appendChild(h('span.tlab', { text: tlabel(t), 'aria-hidden': 'true' })); b.classList.add('lab'); return b; }
function glyph(t) { return t.t === 'bld' || t.t === 'pas' ? GLYPH[t.k] : GLYPH[t.t]; }
var TERRAIN = { castle: 'tile-keep', mine: 'tile-mine', ship: 'tile-barge', know: 'tile-know-k3', pas: 'tile-pas-sheep-2', bld: 'tile-bld-hall' };
function hexEl(t, opt) {
  opt = opt || {}; var col = t ? VB.COLHEX[t.t] : (opt.col ? VB.COLHEX[opt.col] : '#ccc');
  var e = h('div.hx', { style: 'background-color:' + col + (opt.size ? ';--hex:' + opt.size + 'px' : '') });
  if (t) {
    var stem = VB.tileStem(t); e.setAttribute('data-art', stem);
    if (ART.img[stem]) { e.style.backgroundImage = 'url(media/' + stem + '.webp)'; e.classList.add('hasart'); }
    e.appendChild(h('span.gl', { 'data-g': glyph(t), 'aria-hidden': 'true' }));
    if (t.t === 'pas') e.appendChild(h('span.nn', { text: '×' + t.n }));
  } else if (opt.col && TERRAIN[opt.col] && ART.img[TERRAIN[opt.col]]) {   /* empty space: the tile art as a faint printed texture */
    e.appendChild(h('span.ter', { 'aria-hidden': 'true', style: 'background-image:url(media/' + TERRAIN[opt.col] + '.webp)' })); e.classList.add('terr');
  }
  return e;
}
function toast(msg, ms) {   /* in a game the one line says it; on the title and the Story map a small note at the bottom does */
  var map = document.querySelector('.gxc-node'); if (G && !G.over && $('#start').hidden && !(map && map.offsetParent)) return lineSay(msg, ms);
  var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, Math.max(ms || 0, readMs(msg)));
}
function popupsOk() { return !!UI.hintsOn && UI.mode !== 'tutorial' && UI.mode !== 'story'; }   /* pop-ups only with Hints on in a Quick game; Learn uses Odo, Play the line */
function lineSay(msg, ms) {   /* a note in the one line for a readable time, then the instruction again */
  var pr = $('#prompt'); if (!pr) return; UI.note = msg; pr.textContent = msg; pr.classList.add('note'); clearTimeout(lineSay.t);
  lineSay.t = setTimeout(function () { noteOff(); if (G) pr.textContent = promptText(); }, Math.max(ms || 0, readMs(msg)));
}
function readMs(txt) { return 4000 + 100 * String(txt || '').split(/\s+/).length; }   /* owner: a message stays 4 s + 1 s per 10 words */
function countUp(tb) {   /* totals tick up from 0 so the result lands as a beat (instant with fast / reduced motion) */
  if (UI.fast || document.documentElement.classList.contains('gx-reduce')) return;
  [].slice.call(tb.querySelectorAll(tb.querySelector('tr.tot') ? 'tr.tot td:not(:first-child)' : 'td:last-child')).forEach(function (td) { var n = +td.textContent, t0 = Date.now(); td.textContent = '0'; (function f() { var k = Math.min(1, (Date.now() - t0) / 900); td.textContent = String(Math.round(n * k)); if (k < 1) requestAnimationFrame(f); })(); });
}
function toastOff() { clearTimeout(toast.t); $('#toast').classList.remove('on'); }
function noteOff() { if (!UI.note) return; UI.note = null; clearTimeout(lineSay.t); $('#prompt').classList.remove('note'); }
function setCap(msg) { UI.cap = msg; noteOff(); var pr = $('#prompt'); if (pr) pr.textContent = msg; }   /* what is happening now, in the one line */
/* ---- one step at a time: each rival step (and each new round) rests until a tap anywhere ---- */
var REST = { calm: 1500, fast: 700, wait: 0 };
try { UI.speed = localStorage.getItem('vob_speed'); } catch (e) { }
if (!(UI.speed in REST)) UI.speed = 'calm';
function lesson() { return UI.mode === 'tutorial' || UI.mode === 'lesson'; }
function still() { return UI.fast || !!QS.get('scn'); }
function hold(ms) { return wait(still() ? 0 : UI.quick ? Math.min(ms, 120) : ms); }
function gateOff() { var g = UI.gate; UI.gate = null; document.body.classList.remove('gated'); if (g) { clearTimeout(g.t); g.go(); } }
function tapOn(stop, ms) {   /* calm / fast: rests, then goes on by itself (a tap hurries). Menu "wait for my tap", lessons and stop=true need the tap; "Skip to my turn" passes */
  if (still() || UI.quick && !stop) return hold(120);
  var wt = stop || lesson() || UI.speed === 'wait';
  return new Promise(function (go) { UI.gate = { go: go, at: Date.now() }; if (wt) document.body.classList.add('gated'); else UI.gate.t = setTimeout(gateOff, Math.max(ms || 0, REST[UI.speed])); });
}
function ring(ids) { UI.ring = ids; ids.forEach(function (id) { var e = id && document.getElementById(id); if (!e) return; e.classList.add('aipick'); var mk = e.closest('#mk.scroll'); if (mk) mk.scrollTop += e.getBoundingClientRect().bottom + 8 > mk.getBoundingClientRect().bottom ? 999 : e.getBoundingClientRect().top < mk.getBoundingClientRect().top ? -999 : 0; }); }
function tell(msg, tab, ids, stop) {   /* one thing happens to the table: go there, say it, let it rest */
  UI.across = null; if (tab) UI.tab = tab; UI.cap = msg; UI.ring = ids || null; render(); return tapOn(stop, UI.speed === 'calm' ? 220 * msg.split(' ').length : 0);
}
function say(text, who) {   /* a character speaks: code-drawn portrait + one line (story beats, reactions) */
  if (!text || UI.fast || QS.get('scn')) return; var c = who || VSTORY.guide, g = $('#guide');   /* test scenarios (?scn=) audit the still board */
  if (!g) { g = h('div', { id: 'guide', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(g); }
  g.innerHTML = ''; g.appendChild(h('span.gp', { 'aria-hidden': 'true', style: '--pc:' + (c.color || '#7a5c3e'), text: c.initial || (c.name || '?')[0] }));
  g.appendChild(h('span.gt', {}, [h('b', { text: c.name + ' ' }), document.createTextNode(text)]));
  g.appendChild(h('button.gx', { type: 'button', 'aria-label': 'Dismiss', text: '×', onclick: function () { g.classList.remove('on'); clearTimeout(say.t); if (UI.cBusy) { clearTimeout(UI.cT); UI.cBusy = false; coachPump(); } } }));
  g.classList.remove('on'); void g.offsetWidth; g.classList.add('on'); clearTimeout(say.t); var dur = readMs((c.name || '') + ' ' + text) + 600; say.until = Date.now() + dur; say.t = setTimeout(function () { g.classList.remove('on'); }, dur);
}
/* ---- coached first game: Odo explains each rule the first time it matters (one bubble at a time, never blocking) ---- */
function coach(id, text) {
  if (UI.mode !== 'tutorial' || !G) return; UI.seen = UI.seen || {}; if (id && UI.seen[id]) return; if (id) UI.seen[id] = 1;
  UI.cq = UI.cq || []; UI.cq.push(text || (VSTORY.coach[id] && VSTORY.coach[id].say)); UI.coachLog = (UI.coachLog || 0) + 1; coachPump();
}
function coachPump() {
  if (UI.cBusy || !UI.cq || !UI.cq.length) return; var t = UI.cq.shift(); if (!t) return coachPump();
  UI.cBusy = true; var tutOn = false; try { tutOn = typeof GXT !== 'undefined' && GXT.active(); } catch (e) { } if (tutOn) lineSay(VSTORY.guide.name + ': ' + t); else say(t); UI.cT = setTimeout(function () { UI.cBusy = false; coachPump(); }, UI.fast ? 0 : readMs(VSTORY.guide.name + ' ' + t) + 900);
}
function coachCheck(m, s, evs) {   /* after a move (m by seat s, events evs) and at turn starts (m null) */
  if (UI.mode !== 'tutorial' || !G || (typeof GXT !== 'undefined' && GXT.running())) return;
  var me0 = isHuman(s), p = G.P[0], top = pend(), vm = !G.over && isHuman(VB.actor(G)) ? VB.validMoves(G) : [];
  (evs || []).forEach(function (ev) {
    if (ev.e === 'score' && ev.why === 'region') { if (ev.p === 0) coach('region'); else { coach('rv-region', VSTORY.coachRival.region); UI.seen.region || coach('region'); } }
    if (ev.e === 'score' && ev.why === 'colour') coach('colour');
    if (ev.e === 'sell' && ev.p !== 0) coach('rv-sell', VSTORY.coachRival.sell);
    if (ev.e === 'place' && ev.p === 0) { var t = ev.tile; if (t.t === 'bld') coach('bld'); if (t.t === 'know') coach('lore'); if (t.t === 'mine') coach('mine'); if (t.t === 'pas') coach('pas'); if (ev.chain) coach('good-chain', VSTORY.coachGood.chain); }
    if (ev.e === 'place' && ev.p !== 0 && ev.chain) coach('rv-chain', VSTORY.coachRival.chain);
  });
  if (m && me0 && m.k === 'workers' && UI.wasBuild) coach('poor-workers', VSTORY.coachPoor.workers);
  if (m && me0 && m.k === 'workers') coach('workers');
  if (top && isHuman(VB.actor(G))) { if (top.t === 'castle') coach('keep'); if (top.t === 'hall') coach('hall'); if (top.t === 'ship') coach('barge'); if (top.t === 'discard') coach('discard'); }
  if (!G.over && !isHuman(VB.actor(G))) coach('rival');
  if (vm.length && !top) {
    var pp = G.P[VB.actor(G)];
    if (vm.some(function (x) { return x.k === 'place'; })) coach('build');
    if (vm.some(function (x) { return x.k === 'sell'; })) coach('sell');
    if (vm.some(function (x) { return x.k === 'take' && x.w > 0; })) coach('bend');
    if (vm.some(function (x) { return x.k === 'buy'; })) coach('back');
    if (VB.goodsTypes(pp).length >= 3) coach('kinds');
    if (G.round >= 1) coach('white');
    if (pp.used[0] && pp.used[1]) coach('end');
    if (vm.some(function (x) { return x.k === 'take' && G.depots[x.v][x.slot] && G.depots[x.v][x.slot].t === 'pas'; })) coach('pas');
  }
  if (G.over) coach('season');
}
function describe(m, s) {
  var n = G.seats[s].name, p = G.P[s], w = m.w ? ', using ' + m.w + ' worker' + (m.w > 1 ? 's' : '') : '', x = m.die === 'x', tp = pend(), free = { castle: ', free from the Keep', hall: ', free from the Moot Hall', store: ', free from the Granary' }[tp && tp.t] || ' for free';
  if (m.k === 'take' || m.k === 'grab') return n + ' takes ' + aName(G.depots[m.v][m.slot]) + ' from stall ' + m.v + (x || m.k === 'grab' ? free : w);
  if (m.k === 'buy') return n + ' buys ' + aName(VB.buyTile(G, m)) + (m.v ? ' from stall ' + m.v : '') + ' for ' + VB.blackCost(p) + ' silver';
  if (m.k === 'place') return n + ' builds ' + aName(p.store[m.s]) + (x ? free : ' on a ' + VB.CELLS[m.cell].num + w);
  if (m.k === 'sell') return n + ' sells ' + p.goods[m.v] + ' ' + VB.GOODS[m.v] + (x ? free : ' with a ' + m.v + w);
  if (m.k === 'workers') return n + ' hires workers' + (x ? free : ' with a ' + p.dice[m.die]);
  if (m.k === 'ship') return n + ' loads the goods from stall ' + m.v;
  if (m.k === 'discard') return n + ' throws away ' + aName(p.store[m.s]);
  if (m.k === 'skip') return n + ' skips the free action';
  return n + ' ends the turn';
}
function buyId(m) { return m.v ? 'mt-' + m.v + '-' + m.slot : 'bl-' + m.slot; }
function moveIds(m) {   /* the pieces a move touches: the die, the thing, where it goes */
  var d = typeof m.die === 'number' ? 'die-' + m.die : null;
  return m.k === 'take' || m.k === 'grab' ? [d, 'mt-' + m.v + '-' + m.slot] : m.k === 'buy' ? [buyId(m), 'r-silver'] : m.k === 'place' ? [d, 'st-' + m.s, 'ec-' + m.cell] : m.k === 'sell' ? [d, 'gd-' + m.v] : m.k === 'ship' ? ['gs-' + m.v] : m.k === 'discard' ? ['st-' + m.s] : [d];
}
function aiPlay(m) {   /* point at it, move it, say it; doMove then lets it rest */
  var s = VB.actor(G), g0 = G;
  if (!UI.replay && !lesson()) { UI.rv = UI.rv || { before: JSON.stringify(G), moves: [] }; UI.rv.moves.push({ m: m, s: s }); }
  if (m.k === 'end' || m.k === 'skip') return doMove(m);
  var first = UI.across !== s; UI.busy = true; UI.across = s; UI.tab = /take|grab|buy|ship/.test(m.k) ? 'market' : 'estate'; UI.cap = first ? G.seats[s].name + ' rolls ' + rolled(G.P[s]) + '.' : describe(m, s) + '.'; render();
  return (first ? rollTray() : Promise.resolve()).then(function () { if (G !== g0) return; setCap(describe(m, s) + '.'); ring(moveIds(m)); return hold(UI.speed === 'fast' ? 400 : 800); })
    .then(function () { if (G !== g0 || VB.actor(G) !== s) return; UI.busy = false; return doMove(m); });
}
/* ---- after his turn: what he changed stays marked with one summary line until my first move; Show again replays it ---- */
function lastOf(rv) {
  var before = JSON.parse(rv.before), ids = [], cells = {}, gain = {}, who = [];
  rv.moves.forEach(function (x) {
    var m = x.m; if (who.indexOf(x.s) < 0) who.push(x.s);
    if (m.k === 'take' || m.k === 'grab') ids.push('mt-' + m.v + '-' + m.slot);
    if (m.k === 'ship') ids.push('gs-' + m.v);
    if (m.k === 'buy') ids.push(m.v ? buyId(m) : 'lane');
  });
  who.forEach(function (s) { gain[s] = G.P[s].vp - before.P[s].vp; cells[s] = Object.keys(G.P[s].estate).filter(function (c) { return !before.P[s].estate[c]; }).map(Number); });
  var line;
  if (who.length > 1) line = who.map(function (s) { return G.seats[s].name + ' +' + gain[s]; }).join(', ') + ' points.';
  else {
    var n = { take: 0, place: 0, sell: 0, ship: 0, workers: 0 }; rv.moves.forEach(function (x) { var k = x.m.k === 'grab' || x.m.k === 'buy' ? 'take' : x.m.k; if (k in n) n[k]++; });
    var built = ''; who.forEach(function (w) { (cells[w] || []).forEach(function (c) { var t = G.P[w].estate[c]; built = built || aName(t); }); }); built = built || 'a tile';
    var did = [n.take && 'took ' + n.take + (n.take > 1 ? ' tiles' : ' tile'), n.place && 'built ' + (n.place > 1 ? n.place : built), n.sell && 'sold goods', n.ship && 'loaded goods', n.workers && 'hired workers'].filter(Boolean).slice(0, 3);
    line = G.seats[who[0]].name + ' ' + (did.join(', ') || 'passed') + (gain[who[0]] ? ': +' + gain[who[0]] + (gain[who[0]] === 1 ? ' point.' : ' points.') : '.');
  }
  return { before: rv.before, moves: rv.moves, ids: ids, cells: cells, gain: gain, line: line };
}
function markLast() {
  var L = UI.last; if (!L || UI.busy) return;
  L.ids.forEach(function (id) {
    var e = document.querySelector('#' + id + ', [data-m="' + id + '"]'); if (e) e.classList.add('rvm');
    var t = e && UI.tab === 'estate' && $('#tab-market'); if (t) t.classList.add('rvm');
  });
}
function replay() {   /* his moves once more on a copy of the table; the live game comes back untouched */
  var L = UI.last; if (!L || UI.replay || !myTurn()) return;
  var keep = UI.replay = { g: G, ui: {} };
  ['evs', 'bump', 'chain', 'lastCell', 'die', 'sel', 'tab', 'moveSeq'].forEach(function (k) { keep.ui[k] = UI[k]; });
  closeTile(); UI.die = UI.sel = null; UI.across = null; UI.bump = {}; G = JSON.parse(L.before);
  L.moves.reduce(function (pr, x) { return pr.then(function () {
    if (UI.replay !== keep) return;
    if (x.m.k === 'end') { VB.performMove(G, x.m); return; }
    return aiPlay(x.m);
  }); }, Promise.resolve()).then(function () { if (UI.replay === keep) { replayOff(); render(); } });
}
function replayOff() {
  var k = UI.replay; if (!k) return;
  G = k.g; Object.assign(UI, k.ui); UI.moveSeq = (UI.moveSeq || 0) + 1; UI.replay = null; UI.busy = UI.quick = false; UI.across = null; UI.vpHold = null; UI.ring = null; UI.cap = ''; gateOff(); popsOff();
}
/* ---------------- scoring you can see (sources, previews, best badges, move rating) ---------------- */
var SRC_LBL = { region: 'regions', colour: 'colours', animals: 'animals', goods: 'goods sold', tower: 'tower', lore: 'lore', other: 'mines & lore', e_silver: 'silver left', e_goods: 'goods left', e_workers: 'workers', e_lore: 'end lore', end: 'end count' };
var SRC_ORDER = ['region', 'colour', 'animals', 'goods', 'tower', 'lore', 'other', 'e_silver', 'e_goods', 'e_workers', 'e_lore', 'end'];
function hints() { return UI.mode === 'tutorial' || !!UI.hintsOn; }   /* PLAY is clean; HINTS (top-bar toggle, off by default) or LEARN TO PLAY show previews, badges, ratings */
function hintSync() {
  var b = $('#hintT'); if (b) { b.setAttribute('aria-pressed', UI.hintsOn ? 'true' : 'false'); b.classList.toggle('on', !!UI.hintsOn); var sp = b.querySelector('span'); if (sp) sp.textContent = UI.hintsOn ? 'Hints on' : 'Hints'; }
  var hm = $('#hintM'); if (hm) hm.textContent = UI.hintsOn ? 'Hints: on' : 'Hints: off';
  var bl = $('#bulbbtn'); if (bl) bl.style.display = hints() ? '' : 'none';
  try { GXH.setEnabled(popupsOk()); } catch (e) { }
}
function hintToggle() { UI.hintsOn = !UI.hintsOn; try { localStorage.setItem('vob_hints', UI.hintsOn ? '1' : '0'); } catch (e) { } PV = { key: '' }; hintSync(); if (G) render(); }
function showGoal() {   /* PLAY: one card before turn 1 with the aim and how points come */
  var tv = $('#tv'); tv.innerHTML = '';
  var c = h('div.card.goal', { role: 'dialog', 'aria-label': 'Goal' });
  c.appendChild(h('h2', { text: 'Most points after ' + G.nPhases + ' season' + (G.nPhases > 1 ? 's' : '') + ' wins' }));
  c.appendChild(h('ol', {}, [h('li', { text: 'Your two dice are two actions a turn.' }), h('li', { text: 'At the market, a die takes a tile from its stall.' }), h('li', { text: 'At home, a die builds that tile on its number.' }), h('li', { text: 'Fill every space inside an outline to score.' })]));
  c.appendChild(h('div.acts', {}, [h('button.btn', { type: 'button', id: 'goalB', text: 'Let\'s play', onclick: function () { closeTile(); rollTray(); } })]));
  tv.appendChild(c); tv.hidden = false; tv.onclick = null;
}
function nRounds() { return G.nRounds || 5; }
function srcAdd(s, why, n) { G.src = G.src || {}; var o = G.src[s] = G.src[s] || {}; o[why] = (o[why] || 0) + n; }
function srcLogAdd(ev) {   /* the last few reasons each player scored, for the score chip explanation */
  G.srcLog = G.srcLog || {}; var l = G.srcLog[ev.p] = G.srcLog[ev.p] || [], txt = '+' + ev.n + (ev.n === 1 ? ' point' : ' points') + (WHY[ev.why] ? ', ' + WHY[ev.why] : '');
  if (ev.why === 'region' && ev.cell != null) { var bz = VB.PHASE_BONUS[Math.min(4, G.phase)]; txt += ' (' + (ev.n - bz) + ' for size, ' + bz + ' early bonus)'; }
  l.push(txt); if (l.length > 4) l.shift();
}
function scoreWhy(s) {
  var p = G.P[s], l = (G.srcLog && G.srcLog[s]) || [], who = s === UI.view && isHuman(s) ? 'You' : G.seats[s].name;
  if (!p.vp) return who + ': no points yet.';
  return who + ': ' + p.vp + ' points. Last: ' + (l.length ? l[l.length - 1].replace(/ \(.*\)/, '') : 'season bonus') + '.';
}
function srcOf(s) {   /* points by source: the score chips and the result table both read this, so they always agree */
  var o = Object.assign({}, (G.src && G.src[s]) || {}), sum = 0; for (var k in o) sum += o[k];
  var p = G.P[s], rest = p.vp - sum;
  if (G.over && p.end && rest > 0) { [['e_silver', 'silver'], ['e_goods', 'goods'], ['e_workers', 'workers'], ['e_lore', 'lore']].forEach(function (x) { var n = Math.min(rest, p.end[x[1]] || 0); if (n > 0) { o[x[0]] = n; rest -= n; } }); }
  if (rest > 0) o[G.over ? 'end' : 'other'] = (o[G.over ? 'end' : 'other'] || 0) + rest; return o;
}
function shownSeat() { return G.over || UI.across == null ? UI.view : UI.across; }   /* whose side of the table is in front of me */
function turnSeat() { return UI.mine != null ? UI.mine : VB.actor(G); }
function trackerEl() {   /* the strip: where I am and when */
  var s = shownSeat(), n = G.seats[s].name, my = isHuman(s) && G.seats.filter(function (x) { return x.human; }).length < 2, est = my ? 'Your estate' : n + '\'s estate';
  var where = G.over ? est : !phoneTabs() ? (UI.across == null ? (isHuman(turnSeat()) && G.seats.filter(function (x) { return x.human; }).length < 2 ? 'Your turn' : G.seats[turnSeat()].name + '\'s turn') : n + '\'s turn, ' + est) : UI.tab === 'market' ? 'The market' + (UI.across == null ? '' : ', ' + n + '\'s turn') : est;
  var mine = !G.over && phoneTabs() && my && UI.across == null && isHuman(turnSeat());
  if (mine) where = 'Your turn: ' + (UI.tab === 'market' ? 'the market' : 'your estate');
  return h('div', { id: 'tt', class: mine ? 'mine' : '', style: '--sc:' + VB.SEATCOL[s] }, [h('b', { text: where }), h('span', { text: G.over ? 'Game over' : VB.PHASES[Math.min(G.phase, 4)] + ', round ' + Math.min(G.round + 1, nRounds()) + ' of ' + nRounds() })]);
}
function sim(m) { var c = VB.fclone(G), s = VB.actor(G), r = VB.performMove(c, m); return r.ok ? { G: c, ev: r.ev, s: s } : null; }
function valOf(m, base) { var r = sim(m); return r ? VB.evalSeat(r.G, r.s) - base : -99; }
var PV = { key: '' };
function pvKey() { return G.seq + ':' + UI.sel + ':' + UI.die + ':' + VB.actor(G); }
function pvReset() { if (PV.key !== pvKey()) PV = { key: pvKey(), base: G.over ? 0 : VB.evalSeat(G, VB.actor(G)), cell: {}, take: null }; return PV; }
function previewPlace(m) {   /* points this build adds right now, region progress, and its value for the best-spot star */
  var P0 = pvReset(), k = m.cell + '/' + m.s + '/' + m.die; if (P0.cell[k]) return P0.cell[k];
  var r = sim(m); if (!r) return null; var n = 0, why = [];
  r.ev.forEach(function (ev) { if (ev.p !== r.s) return; if (ev.e === 'score') { n += ev.n; why.push('+' + ev.n + ' ' + (WHY[ev.why] || 'points')); } if (ev.e === 'silver') why.push('+' + ev.n + ' silver'); if (ev.e === 'workers') why.push('+' + ev.n + ' workers'); if (ev.e === 'track') why.push('banner up the track'); });
  var t = G.P[r.s].store[m.s]; if (t && t.t === 'castle') why.push('a free extra action'); if (t && t.t === 'bld' && t.k === 'hall') why.push('a free extra build');
  var MP = VB.mapOf(G.P[r.s]), reg = MP.REGIONS[MP.CELLS[m.cell].reg], f = reg.cells.filter(function (x) { return r.G.P[r.s].estate[x]; }).length;
  return (P0.cell[k] = { n: n, why: why, f: f, size: reg.cells.length, val: VB.evalSeat(r.G, r.s) - P0.base });
}
function hardMove() {   /* the look-ahead best move for the human (cached per state); drives every ★ and the bulb */
  if (!G || G.over || !myTurn() || UI.mode === 'tutorial') return null;
  var P0 = pvReset(); if (P0.hard !== undefined) return P0.hard;
  try { P0.hard = VB.aiMove(VB.fclone(G), 'normal'); } catch (e) { P0.hard = null; } return P0.hard;
}
function takeValues() {   /* value of every legal take for the best-pick badge */
  var P0 = pvReset(); if (P0.take) return P0.take; var o = {}, best = null;
  VB.validMoves(G).forEach(function (m) { if (m.k !== 'take' && m.k !== 'grab' && m.k !== 'buy') return; if (UI.die != null && m.die != null && m.die !== UI.die) return; var id = m.k === 'buy' ? buyId(m) : 'mt-' + m.v + '-' + m.slot, v = valOf(m, P0.base) - (m.w || 0) * 0.6; if (o[id] == null || v > o[id]) o[id] = v; });
  for (var id in o) if (best == null || o[id] > o[best]) best = id;
  if (UI.mode === 'tutorial') best = null;   /* Learn to play: tutStarPaint puts the star on the coach's target only */
  /* the star follows the look-ahead pick (whole turn), not the one-step greedy value: no star when taking is not the best move */
  var hm = hardMove();
  if (hm) { var hid = hm.k === 'buy' ? buyId(hm) : (hm.k === 'take' || hm.k === 'grab') ? 'mt-' + hm.v + '-' + hm.slot : null;
    if (hid && o[hid] != null) { var top = o[best]; best = hid; o[hid] = Math.max(o[hid], top) + 0.01; }
    else if (UI.die == null || (hm.die != null && hm.die === UI.die)) best = null; }
  return (P0.take = { v: o, best: best });
}
/* move rating: every action of a human turn is compared with the greedy best action at that moment */
function rateBefore(m) {
  if (!myTurn() || m.k === 'end' || m.k === 'skip' || m.k === 'discard') return;
  var s = VB.actor(G), base = VB.evalSeat(G, s), best = -99, bm = null, got = valOf(m, base);
  var hm = hardMove(), fol = !!(hm && ['k', 'v', 'slot', 'cell', 's', 'die'].every(function (f) { return hm[f] === m[f]; })); if (fol) got = 1e9;
  UI.moveN = (UI.moveN || 0) + 1; if (fol) UI.starN = (UI.starN || 0) + 1;   /* the result tip must fit: a ★ follower is not told to follow ★ */   /* following ★ always rates as a best move */
  VB.validMoves(G).forEach(function (x) { if (x.k === 'end' || x.k === 'skip') return; var v = valOf(x, base); if (v > best) { best = v; bm = x; } });
  var R = UI.rate = UI.rate || { got: 0, best: 0, miss: 0, alt: '' };
  if (got >= 1e9) got = best;
  R.got += Math.max(0, got); R.best += Math.max(0, best);
  if (best - got > R.miss) { R.miss = best - got; R.why = whyOf(bm); R.alt = describe(bm, s).replace(G.seats[s].name + ' ', '').replace(/^(\w+?)s\b/, '$1'); }
}
function rateLine() {
  var R = UI.rate; UI.rate = null; if (!R || R.best <= 0.5) return { k: 'okay', t: '' };
  var q = R.got / R.best;
  if (q >= 0.85 || R.miss < 1) return { k: 'good', t: '' };
  if (q >= 0.55) return { k: 'okay', t: '' };
  return { k: 'poor', t: 'Tip: it was better to ' + R.alt + '.' + (R.why ? ' Why: ' + R.why + '.' : '') };
}
function rolled(p) { return p.dice[0] + ' and ' + p.dice[1]; }
function me() { return G.P[UI.view]; }
function isHuman(s) { return G.seats[s] && G.seats[s].human; }
function myTurn() { return G && !G.over && isHuman(VB.actor(G)) && !UI.busy && !tvOpen(); }
function tvOpen() { return !$('#tv').hidden; }
function animMs(x) { if (UI.fast) return 0; var k = rivalNow() && UI.quick ? 0.15 : 1; try { return Math.round(GX.animMs(x) * k); } catch (e) { return Math.round(x * k); } }
function rivalNow() { try { return !!G && !G.over && !isHuman(VB.actor(G)) && !(UI.mode === 'tutorial' && !UI.tutAi); } catch (e) { return false; } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function save() { try { if (G && !G.over && !UI.replay && UI.mode === 'quick') localStorage.setItem('vob_save', JSON.stringify(G)); } catch (e) { } }
function hasSave() { try { return /"v":2/.test((localStorage.getItem('vob_save') || '').slice(0, 20)); } catch (e) { return false; } }
function pend() { return G.pend[G.pend.length - 1] || null; }
var DIEF = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

/* best human move among candidates: fewest workers, then the selected die, then the die that matches exactly */
function pick(list) {
  if (!list.length) return null;
  var p = G.P[VB.actor(G)];
  list.sort(function (a, b) { return (a.w || 0) - (b.w || 0) || ((UI.die === b.die) - (UI.die === a.die)) || ((p.dice[a.die] === a.v ? 0 : 1) - (p.dice[b.die] === b.v ? 0 : 1)); });
  return list[0];
}
function movesWhere(f) { return VB.validMoves(G).filter(function (m) { return f(m) && bumpOk(m) && (UI.die == null || m.die === 'x' || m.die == null || m.die === UI.die || (G.P[VB.actor(G)].dice[0] === G.P[VB.actor(G)].dice[1])); }); }

/* ---------------- layout ---------------- */
var L = {};
function layout() {
  var b = $('#bd'), W = b.clientWidth, H = b.clientHeight; if (!W || !H) return;
  var wide = W > H * 1.15 && !phoneTabs(), pad = 6, n = G ? VB.depotSize(G) : 2;   /* a tall dock must not flip a portrait phone into the landscape layout */
  var mk = $('#mk'), es = $('#es'), les = false; try { les = !!GXST.active(); } catch (e) { }
  L.tabs = !wide && phoneTabs(); if (!UI.tab) UI.tab = 'estate';
  var oppH = L.tabs ? (les ? 52 : 34) : 46; $('#opp').style.cssText = 'left:' + pad + 'px;top:' + (L.tabs ? 3 : pad) + 'px;right:' + pad + 'px;height:' + (oppH - 6) + 'px';   /* a lesson's goal takes the strip */
  mk.className = (wide ? '' : 'ph') + (L.tabs ? ' big' : '') + (n > 2 && !wide ? ' two' : '');
  mk.style.display = L.tabs && UI.tab !== 'market' ? 'none' : ''; es.style.display = L.tabs && UI.tab !== 'estate' ? 'none' : '';
  if (wide) {   /* market as a 3-column block on the left, estate on the right */
    var mw = Math.min(W * 0.4, 470), hexM = Math.max(30, Math.min(120, Math.floor((mw - 24) / 3 - 10), Math.floor((H - oppH - pad * 2 - 130 - 46 * n) / (1.155 * (2 * n + 1)))));
    mk.style.cssText = 'left:' + pad + 'px;top:' + oppH + 'px;width:' + mw + 'px;grid-template-columns:repeat(3,1fr);--hex:' + hexM + 'px';
    var gut = 0; try { gut = W >= 1300 && GXST.active() ? 250 : 0; } catch (e) { }   /* room for the lesson card beside the stalls (lessons.js) */
    L.gut = gut; L.ew = W - mw - gut - pad * 3; L.eh = H - oppH - pad; L.ex = mw + gut + pad * 2; L.ey = oppH;
  } else {
    L.ex = pad; L.ey = oppH; L.ew = W - pad * 2; L.eh = L.mkH = H - oppH - 4;
    var cols = L.tabs ? 3 : 6, cw = (L.ew - (cols - 1) * 5) / cols, hexP = Math.floor(Math.min(62, (L.tabs || n > 2 ? cw / 2 : cw) - 7));
    mk.style.cssText = (mk.style.display ? 'display:none;' : '') + 'left:' + pad + 'px;top:' + oppH + 'px;right:' + pad + 'px;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));--hex:' + hexP + 'px';
    if (!L.tabs) { var used = mk.scrollHeight + 6; L.ey += used; L.eh = Math.max(80, L.eh - used); }
  }
  /* estate hex size: pointy-top, 7 columns, 7 rows => width = 7*sqrt3*s, height = 11*s */
  L.s = Math.max(12, Math.min((L.ew - 4) / (7 * 1.732 + 0.4), (L.eh - 4) / 11.1));
  if (L.tabs) { var free = L.eh - L.s * 11.1 - 8; if (free > 0) { L.ey += free / 2; L.eh -= free; } }
  es.style.cssText = (es.style.display ? 'display:none;' : '') + 'left:' + L.ex + 'px;top:' + L.ey + 'px;width:' + L.ew + 'px;height:' + L.eh + 'px;--hex:' + Math.floor(L.s * 1.732 + 1) + 'px;--sc:' + (G ? VB.SEATCOL[shownSeat()] : '#8a6a3a');
}
function cellXY(c, s, w, hgt) { var x = s * 1.732 * (c.q + c.r / 2), y = s * 1.5 * c.r; return { x: w / 2 + x, y: hgt / 2 + y }; }

/* ---------------- render ---------------- */
function render() {
  if (!G) return;
  document.body.classList.toggle('gx-myturn', !!myTurn()); document.body.classList.toggle('gx-selecting', UI.sel != null && !!myTurn());
  renderDock(); renderMarket(); layout(); fitMarket(); renderBar(); renderOpp(); renderEstate(); renderScores();   /* the dock and stalls first: the board takes what they leave */
  autoZoom();
  try { markBest(); } catch (e) { } try { tutStarPaint(); } catch (e) { }
  markLast();
  if (window.VBPOINT) VBPOINT();
  if (UI.ring) ring(UI.ring);
  try { artApply(); } catch (e) { }
  try { GXH.phase(myTurn() ? helpPhase() : null); } catch (e) { }
}
/* every ★ says why (R21): one short reason line under the prompt, also in the tile card and the bulb */
var TWHY = { castle: 'a free action when built', mine: 'pays silver every season', ship: 'loads goods, banner up the track', pas: 'its animals score when built', know: 'bends one rule for you',
  hall: 'build one more tile at once', carp: 'then take any Building', chapel: 'then take a Keep, Mine or Lore', mkt: 'then take a Barge or Pasture', inn: 'gives 4 workers', mint: 'gives 2 silver', tower: 'scores 4 points', store: 'sell goods with any die' };
function tileWhy(t) { return t ? (t.t === 'bld' ? TWHY[t.k] : TWHY[t.t]) || 'more land' : ''; }
function starWhy(m) {
  if (!m) return ''; if (m.k === 'end') return 'Nothing better left: end your turn.'; if (m.k === 'skip') return 'Skip: nothing here helps you.';
  var r = sim(m); if (!r) return ''; var s = r.s, pts = 0, sil = 0, wk = 0, what = [];
  r.ev.forEach(function (ev) { if (ev.p !== s) return; if (ev.e === 'score') { pts += ev.n; if (WHY[ev.why] && what.indexOf(WHY[ev.why]) < 0) what.push(WHY[ev.why]); } if (ev.e === 'silver' && ev.n > 0) sil += ev.n; if (ev.e === 'workers' && ev.n > 0) wk += ev.n; });
  var cost = m.w ? ', costs ' + m.w + ' worker' + (m.w > 1 ? 's' : '') : '';
  var gain = (pts ? '+' + pts + (pts === 1 ? ' point' : ' points') + (what.length ? ', ' + what.join(', ') : '') : '') + (sil ? (pts ? ', ' : '') + '+' + sil + ' silver' : '');
  if (m.k === 'take' || m.k === 'grab' || m.k === 'buy') {
    var t = m.k === 'buy' ? VB.buyTile(G, m) : G.depots[m.v][m.slot], si = r.G.P[s].store.length - 1;
    var fits = VB.validMoves(r.G).some(function (x) { return x.k === 'place' && x.s === si && !x.w; });
    return (m.k === 'buy' ? 'Buy ' : 'Take ') + VB.tileName(t) + ': ' + tileWhy(t) + cost + '.' + (fits ? ' Fits a space now.' : '');
  }
  if (m.k === 'place') { var q = previewPlace(m), t2 = G.P[s].store[m.s]; return 'Build ' + VB.tileName(t2) + ': ' + (gain || (q ? 'region ' + q.f + ' of ' + q.size + ' filled' : tileWhy(t2))) + (wk ? ', +' + wk + ' workers' : '') + cost + '.'; }
  if (m.k === 'sell') return 'Sell your ' + VB.GOODS[m.v] + ': ' + (gain || 'silver') + cost + '.';
  if (m.k === 'ship') return 'Load these goods: sell them later for points.';
  if (m.k === 'workers') return 'Take workers: change a die by one later.';
  if (m.k === 'discard') return 'Throw away ' + VB.tileName(G.P[s].store[m.s]) + ': least useful now.';
  return gain ? gain + '.' : '';
}
function tutStarPaint() {   /* Learn to play: exactly one star, always on the coach's target (never a second opinion) */
  if (!G || UI.mode !== 'tutorial') return; var id = null;
  try { var st = GXT.current(), e = st && st.target ? st.target() : null; if (e && e.id && /^(mt-|bl-|ec-|st-|gd-|gs-)/.test(e.id)) id = e.id; } catch (e) { }
  [].slice.call(document.querySelectorAll('.bestt,.bestx,.cell.best')).forEach(function (e) { if (e.id !== id) e.classList.remove('bestt', 'bestx', 'best'); });
  [].slice.call(document.querySelectorAll('.bestb,.bestq')).forEach(function (e) { if (!id || !e.parentElement || e.parentElement.id !== id) e.remove(); });
  var el = id && document.getElementById(id); if (!el) return;
  if (/^ec-/.test(id)) { el.classList.add('best'); return; }
  if (!el.querySelector(':scope > .bestq')) { el.classList.add('bestx'); el.appendChild(h('span.bestq', { text: '★', 'aria-hidden': 'true' })); }
}
/* one ★ on every decision, never only on market picks: the look-ahead move is shown on whatever you tap next
   (stored tile, glowing space, goods, worker swap, crates, Skip, End turn), and on the tab that hides it */
function markBest() {
  document.querySelectorAll('.bestx').forEach(function (e) { e.classList.remove('bestx'); var b = e.querySelector(':scope > .bestq'); if (b) b.remove(); });
  if (!hints() || !myTurn() || UI.busy || UI.mode === 'tutorial') return;
  var m = hardMove(); if (!m) return; var p = G.P[VB.actor(G)], top = pend(), id = null;
  if (m.k === 'take' || m.k === 'grab') id = 'mt-' + m.v + '-' + m.slot;
  else if (m.k === 'buy') id = buyId(m);
  else if (m.k === 'place') { if (UI.sel === m.s || (UI.sel == null && UI.die != null && document.querySelector('#es .cell.best'))) return; id = 'st-' + m.s; }
  else if (m.k === 'discard') id = 'st-' + m.s;
  else if (m.k === 'sell') id = 'gd-' + m.v;
  else if (m.k === 'ship') id = 'gs-' + m.v;
  else if (m.k === 'end') id = 'endB';
  else if (m.k === 'skip') id = 'skipB';
  else if (m.k === 'workers') { if (m.die === 'x') id = 'wkxB'; else { var i0 = !p.used[0] && p.dice[0] === p.dice[m.die] ? 0 : m.die; id = $('#wk' + i0) ? 'wk' + i0 : 'die-' + i0;   /* tap the die first, then Hire */ } }
  var el = id && document.getElementById(id); if (!el) return;
  var tab = el.closest('#mk') ? 'market' : el.closest('#es') ? 'estate' : null, tb = tab && document.getElementById('tab-' + tab);
  if (tb && !tb.querySelector('.bestq')) { tb.classList.add('bestx'); tb.appendChild(h('span.bestq', { text: '★', 'aria-hidden': 'true' })); }   /* the ★ sits in the other place: the button that walks there wears it too */
  if (el.querySelector('.bestb')) return;   /* the market already wears its ★ Best badge */
  el.classList.add('bestx'); el.appendChild(h('span.bestq', { text: '★', 'aria-hidden': 'true' }));
  if (tb) return; el.setAttribute('aria-label', (el.getAttribute('aria-label') || el.textContent) .replace(/, best move$/, '') + ', best move');
}
function renderBar() {
  $('#barstat').textContent = G.over ? 'Game over' : (innerWidth <= 640 ? VB.PHASES[Math.min(G.phase, 4)] + ' ' + (G.phase + 1) + '/' + G.nPhases : VB.PHASES[Math.min(G.phase, 4)] + ' · season ' + (G.phase + 1) + ' of ' + G.nPhases);   /* phones: the short form fits the bar, no clipped text */
}
function renderOpp() {   /* the strip, and the score chips in the top bar; a score changes only when its points have landed (UI.vpHold) */
  var o = $('#opp'); o.innerHTML = ''; o.appendChild(trackerEl());
  var bc = $('#barchips'); if (!bc) return; bc.innerHTML = '';
  var seats = G.n <= 2 ? [UI.view].concat(G.order.filter(function (s) { return s !== UI.view; })) : [UI.view, rivalSeat()];
  var vp = UI.vpHold || G.P.map(function (p) { return p.vp; }), top = Math.max.apply(null, vp), tie = vp.filter(function (v) { return v === top; }).length > 1;
  var lab = [];
  seats.forEach(function (s) {
    var up = UI.last && UI.last.gain[s], now = !G.over && VB.actor(G) === s, lead = vp[s] === top && !tie && top > 0;
    lab.push(G.seats[s].name + ' ' + vp[s] + (lead ? ' leading' : ''));
    bc.appendChild(h('span.och' + (now ? '.now' : '') + (lead ? '.lead' : '') + (UI.last && s in UI.last.gain ? '.rvm' : ''), { 'data-seat': s, title: scoreWhy(s) },
      [h('span.oh', {}, [h('span.ban', { style: 'background:' + VB.SEATCOL[s] }), h('b', { text: innerWidth <= 600 ? G.seats[s].name.split(' ')[0] : G.seats[s].name }), h('span.pts', { text: String(vp[s]) }), lead ? h('span.lead', { text: '\u2605' }) : null]), up ? h('span.up', { text: '+' + up }) : null]));
  });
  bc.setAttribute('aria-label', 'Scores: ' + lab.join(', ') + '. Tap for details');
}
function legalTakeFor(d, slot) {
  var top = pend();
  if (top && top.t === 'grab') return VB.validMoves(G).filter(function (m) { return m.k === 'grab' && m.v === d && m.slot === slot; });
  if (top && top.t !== 'castle') return [];
  return movesWhere(function (m) { return m.k === 'take' && m.v === d && m.slot === slot; });
}
function buyFrom(d, k) { return VB.validMoves(G).filter(function (m) { return m.k === 'buy' && m.v === d && m.slot === k; })[0]; }   /* Market Pass */
function renderMarket() {
  var mk = $('#mk'); UI.mkTop = mk.scrollTop; mk.innerHTML = ''; var mt = myTurn(), top = pend();
  /* free picks glow first: a tile that costs workers keeps its cost badge and still works, it just does not call for the tap */
  var mp = G.P[VB.actor(G)] || me(), fitT = function (t) { try { return VB.placeTargets(mp, t, 0).length > 0; } catch (e) { return true; } };
  var fm = mt && !top ? movesWhere(function (m) { return m.k === 'take' && !m.w; }) : [], freeMk = fm.length > 0, fitMk = fm.some(function (m) { return fitT(G.depots[m.v][m.slot]); });
  for (var d = 1; d <= 6; d++) (function (d) {
    var st = h('div.stall', { 'data-stall': d });
    var hd = h('div.sth', {}, [h('span.pip', { text: d, 'aria-label': 'Stall ' + d }), d === G.white ? h('span.wdie', { id: 'wdie', text: d, title: 'The white die: new goods came here this round', 'aria-label': 'White die' }) : null]); st.appendChild(hd);
    var tl = h('div.sttiles');
    G.depots[d].forEach(function (t, k) {
      if (!t) { var sc = VB.stallCol(G, d, k); tl.appendChild(h('div.tilebtn.lab.gone', {}, [h('div.hx.empty', { 'data-m': 'mt-' + d + '-' + k, style: '--slot:' + VB.COLHEX[sc], role: 'img', 'aria-label': 'Empty ' + VB.COLNAME[sc] + ' space', onclick: function () { toast('Taken. A new ' + VB.COLNAME[sc] + ' tile comes here next season.'); } }), h('span.tlab', { text: VB.COLNAME[sc], 'aria-hidden': 'true' })])); return; }   /* the printed colour shows what comes here every season */
      var lg = mt ? legalTakeFor(d, k) : [], pay = mt && buyFrom(d, k), b = h('button.tilebtn' + (pay && !freeMk || lg.length && (!freeMk || lg.some(function (m) { return !m.w; })) && (!fitMk || fitT(t)) ? '.glow' : ''), { type: 'button', id: 'mt-' + d + '-' + k, 'data-drag': lg.length && !pend() ? 'mtile' : null, 'data-idx': d * 10 + k, 'aria-label': 'Stall ' + d + ', ' + VB.tileName(t), onclick: function () { tapMarket(d, k); } }, [hexEl(t)]); labelled(b, t);
      var best = pick(lg.slice()); if (best && best.w) { b.appendChild(h('span.cost', { text: '' + best.w, title: 'Costs ' + best.w + ' worker' + (best.w > 1 ? 's' : '') })); }
      if ((lg.length || pay) && hints() && takeValues().best === 'mt-' + d + '-' + k) { b.classList.add('bestt', 'glow'); b.appendChild(h('span.bestb', { text: '★', title: 'Best pick for you right now' })); }
      tl.appendChild(b);
    });
    st.appendChild(tl);
    var gd = h('div.stgoods' + (mt && top && top.t === 'ship' && G.goodsAt[d].length ? '.glow' : ''), { id: 'gs-' + d });
    G.goodsAt[d].forEach(function (g) { gd.appendChild(crateEl(g)); });
    if (mt && top && top.t === 'ship' && G.goodsAt[d].length) { gd.setAttribute('role', 'button'); gd.setAttribute('tabindex', '0'); gd.setAttribute('aria-label', 'Load goods from stall ' + d); gd.addEventListener('click', function () { doMove({ k: 'ship', v: d }); }); }
    hd.appendChild(gd);
    mk.appendChild(st);
  })(d);
  var lane = h('div.stall.lane', { id: 'lane' }); lane.appendChild(h('div.sth', { text: G.noBlack ? 'Back lane: closed' : 'Back lane: ' + VB.blackCost(G.P[VB.actor(G)] || G.P[0]) + ' silver' }));
  var lt = h('div.sttiles');
  G.black.forEach(function (t, k) {
    if (!t) return; var ok = mt && !top && VB.validMoves(G).some(function (m) { return m.k === 'buy' && !m.v && m.slot === k; });
    lt.appendChild(h('button.tilebtn' + (ok ? '.glow' : '') + (ok && hints() && takeValues().best === 'bl-' + k ? '.bestt' : ''), { type: 'button', id: 'bl-' + k, 'aria-label': VB.tileName(t) + ' in the back lane', onclick: function () { tapBlack(k); } }, [hexEl(t)]));
    labelled(lt.lastChild, t);
  });
  lane.appendChild(lt); mk.appendChild(lane);
}
function crateEl(g) {   /* goods are one round token everywhere: picture + number */
  var e = h('span.crate', { title: VB.GOODS[g], 'data-g': g, style: 'background-color:' + GCOL[g] }, [h('b', { text: g })]);
  if (ART.img['goods-' + g]) { e.style.backgroundImage = 'url(media/goods-' + g + '.webp)'; e.classList.add('pic'); } return e;
}
function placeTargets() {   /* cells glowing for the selected storage tile */
  if (!myTurn() || (UI.sel == null && (UI.die == null || pend()))) return {};
  var o = {}; VB.validMoves(G).forEach(function (m) { if (m.k === 'place' && bumpOk(m) && (UI.sel == null ? m.die === UI.die : m.s === UI.sel && (UI.die == null || m.die === 'x' || m.die === UI.die))) { var c = o[m.cell]; if (!c || (m.w || 0) < (c.w || 0) || ((m.w || 0) === (c.w || 0) && UI.sel == null && previewPlace(m).val > previewPlace(c).val)) o[m.cell] = m; } });
  return o;
}
function renderEstate(box, seat, s) {
  var es = box || $('#es'), p = G.P[seat == null ? shownSeat() : seat], S = s || L.s, W = box ? S * 7 * 1.732 + 4 : L.ew, HH = box ? S * 11 : L.eh;
  es.innerHTML = ''; var tg = box ? {} : placeTargets(), pv = {}, bestC = null;
  if (hints()) Object.keys(tg).forEach(function (ci) { var x = previewPlace(tg[ci]); if (!x) return; x.val -= (tg[ci].w || 0) * 0.6; pv[ci] = x; if (bestC == null || x.val > pv[bestC].val) bestC = ci; });
  if (UI.mode === 'tutorial') bestC = null;
  if (hints() && !box) { var hm2 = hardMove(); if (hm2 && hm2.k === 'place' && pv[hm2.cell] && (UI.sel == null || hm2.s === UI.sel)) bestC = String(hm2.cell); }
  if (box) { es.style.width = W + 'px'; es.style.height = HH + 'px'; es.style.setProperty('--hex', Math.floor(S * 1.732 + 1) + 'px'); }
  var host = es; if (!box) { host = h('div', { id: 'esin', style: 'width:' + W + 'px;height:' + HH + 'px' }); es.appendChild(host); camClamp(); camApply(host); }
  var his = box && UI.last && UI.last.cells[seat] || [], cb = !box && FEEL.combo, freeC = Object.keys(tg).some(function (k) { return !tg[k].w; });
  VB.mapOf(p).CELLS.forEach(function (c) {
    var xy = cellXY(c, S, W, HH), t = p.estate[c.i], m = tg[c.i] || (cb && cb[c.i]);
    var b = h((box ? 'div.cell' : 'button.cell') + (t ? '.built' : '') + (his.indexOf(c.i) >= 0 ? '.rvm' : '') + (m && (!freeC || !m.w || String(c.i) === String(bestC)) ? '.glow' : ''), { type: box ? null : 'button', id: box ? null : 'ec-' + c.i, 'data-ci': c.i, style: 'left:' + xy.x + 'px;top:' + xy.y + 'px', 'aria-label': (t ? VB.tileName(t) : 'Empty ' + VB.COLNAME[c.col] + ' space, number ' + c.num) + (m ? ', build here' : '') });
    var hx = t ? hexEl(t) : hexEl(null, { col: c.col });
    if (!t && !m) hx.style.filter = 'saturate(.7) brightness(1.1)';
    b.appendChild(hx); b.appendChild(h('span.num' + (c.col === 'castle' || c.col === 'ship' || c.col === 'mine' ? '.lt' : ''), { text: c.num }));
    if (m && m.w) b.appendChild(h('span.cost', { text: '' + m.w }));
    var q = pv[c.i]; if (q) { b.classList.add('pv'); if (String(c.i) === String(bestC)) b.classList.add('best');
      b.appendChild(h('span.pvb' + (q.n ? '.pts' : ''), { text: q.n ? '+' + q.n : q.f + '/' + q.size, title: q.why.join(', ') || 'region ' + q.f + ' of ' + q.size + ' filled' }));
      b.setAttribute('aria-label', b.getAttribute('aria-label') + ': ' + (q.n ? 'scores +' + q.n + ' (' + q.why.join(', ') + ')' : 'region ' + q.f + ' of ' + q.size + ' filled' + (q.why.length ? ', ' + q.why.join(', ') : '')) + (String(c.i) === String(bestC) ? ', best spot' : '')); }
    if (!box) b.addEventListener('click', function () { tapCell(c.i); });
    host.appendChild(b);
  });
  host.insertAdjacentHTML('beforeend', regionSvg(S, W, HH, p));
}
function dockSeat() { return G.P[shownSeat()]; }
function renderDock() {   /* the seat in front of me: mat (storage, goods), the one line, the dice tray, two buttons */
  var a = VB.actor(G); if (!G.over && isHuman(a)) UI.view = a;
  var p = dockSeat(), top = pend(), mt = myTurn(), theirs = shownSeat() !== UI.view, dk = $('#dock'); dk.classList.toggle('theirs', theirs); dk.style.setProperty('--sc', VB.SEATCOL[shownSeat()]);
  var gc = !G.over && goalChips(), dt = $('#docktitle'); dt.classList.toggle('goals', !!gc); dk.classList.toggle('hasgoals', !!gc);
  if (gc) { dt.innerHTML = ''; dt.appendChild(gc); } else dt.textContent = G.over ? 'Game over' : isHuman(turnSeat()) ? 'Your turn' : G.seats[a].name + '\'s turn';
  $('#prompt').textContent = UI.note || promptText();
  if (UI.last && mt && !UI.replay) $('#prompt').appendChild(h('button', { type: 'button', id: 'againB', text: 'Show again', onclick: replay }));
  /* storage */
  var st = $('#store'); st.innerHTML = '';
  for (var i = 0; i < Math.max(VB.cap(p), p.store.length); i++) (function (i) {
    var t = p.store[i], slot = h('div.slot' + (!theirs && UI.sel === i ? '.sel' : '')); st.appendChild(slot);
    if (!t) { if (!p.store.length && i === 0) slot.appendChild(h('span.tip', { text: 'Storage' })); return; }
    var ok = mt && storeLegal(i);
    slot.appendChild(h('button.tilebtn' + (ok ? '.glow' : ''), { type: 'button', id: 'st-' + i, 'data-drag': ok && !(top && top.t === 'discard') ? 'store' : null, 'data-idx': i, 'aria-label': VB.tileName(t) + ' in storage', onclick: function () { tapStore(i); } }, [hexEl(t)]));
    labelled(slot.lastChild, t);
  })(i);
  /* goods */
  var gd = $('#goods'), gt = VB.goodsTypes(p); gd.innerHTML = ''; if (!gt.length) gd.appendChild(h('span.tip', { text: 'No goods' }));
  gt.forEach(function (g) {
    var ok = mt && VB.validMoves(G).some(function (m) { return m.k === 'sell' && m.v === g && !m.w; });
    gd.appendChild(h('button.gbtn' + (ok ? '.glow' : ''), { type: 'button', id: 'gd-' + g, 'aria-label': p.goods[g] + ' ' + VB.GOODS[g] + ', sell with a ' + g, onclick: function () { tapGoods(g); } }, [crateEl(g), h('span.gw', { text: p.goods[g] + ' ' + VB.GOODS[g] })]));
  });
  /* the tray: the only dice on the screen */
  var dr = $('#dicerow'); dr.innerHTML = '';
  p.dice.forEach(function (v, i) {
    var bk = !theirs && !p.used[i] && bumpOf(i), v1 = bk ? wrap6(v + bk) : v;
    dr.appendChild(h('button.die' + (p.used[i] ? '.used' : '') + (!theirs && UI.die === i ? '.sel' : '') + (bk ? '.bumped' : ''), { type: 'button', id: 'die-' + i, 'data-drag': p.used[i] || !mt ? null : 'die', 'data-idx': i, 'aria-label': (theirs ? G.seats[shownSeat()].name + '\'s die ' : 'Die ') + v1 + (bk ? ' (rolled ' + v + ', moved by a worker)' : '') + (p.used[i] ? ' used' : ''), 'aria-pressed': !theirs && UI.die === i ? 'true' : 'false', onclick: function () { tapDie(i); } }, [h('span.dv', { text: v1 }), bk ? h('span.bk', { text: (bk > 0 ? '+' : '') + bk }) : null]));
  });
  var rr = $('#resrow'); rr.innerHTML = '';
  var RESTIP = { silver: 'Silver buys back-lane tiles. 1 point each at the end.', workers: 'Drag a worker onto a die to change it by one.' };
  function resTap(k) { return function () { toast(RESTIP[k], 2600); }; }
  rr.appendChild(h('span.res', { id: 'r-silver', title: 'Silver', 'aria-label': RESTIP.silver, onclick: resTap('silver'), 'data-engine': 'dockSeat().silver' }, [h('span.rw', { text: p.silver + ' silver' })]));
  var wl = p.workers - (mt ? bumpUsed() : 0);
  rr.appendChild(h('span.res.meep' + (mt && wl > 0 ? '.can' : ''), { id: 'r-workers', title: 'Workers', 'data-drag': mt && wl > 0 ? 'meeple' : null, 'data-idx': 0, 'aria-label': RESTIP.workers + ' You have ' + wl + '.', onclick: resTap('workers') }, [h('i', { html: MEEPLE }), h('span.rw', { text: wl + (wl === 1 ? ' worker' : ' workers') })]));
  var le = $('#lastev'); le.innerHTML = ''; le.hidden = !(UI.evs || []).length; if (!le.hidden) { le.appendChild(h('h3', { text: 'Last moves' })); le.appendChild(h('ul', {}, UI.evs.slice().reverse().map(function (x) { return h('li', { text: x }); }))); }   /* wide dock only (css) */
  /* two buttons, always the same two places: left walks (or skips the rival), right acts */
  var ac = $('#acts'); ac.innerHTML = ''; function add(id, cls, text, f, lab) { ac.appendChild(h('button.btn' + cls, { type: 'button', id: id, text: text, 'aria-label': lab || null, onclick: f })); }
  if (G.over && !UI.busy) { add('resB', '', 'See the result', showResult); return; }
  if (!mt) { if (!G.over && !isHuman(a)) add('skipTurnB', '.alt', 'Skip to my turn', function () { UI.quick = true; gateOff(); }); add('goon', '', 'Tap to go on', gateOff); return; }
  if (phoneTabs()) { var out = UI.tab === 'market'; add(out ? 'tab-estate' : 'tab-market', '.alt.walk', out ? 'Back to my estate' : 'To the market', function () { UI.tab = out ? 'estate' : 'market'; render(); }); }
  if (UI.undo && UI.undo.length) add('undoB', '.alt', 'Undo', undoMove);
  if (top) {
    if (top.t === 'castle') add('wkxB', '.alt', 'Hire workers', function () { doMove({ k: 'workers', die: 'x', w: 0 }); });
    if (top.t !== 'discard') add('skipB', '.alt', 'Skip', function () { doMove({ k: 'skip' }); });
    return;
  }
  if (p.used[0] && p.used[1]) { add('endB', '', 'End turn', function () { doMove({ k: 'end' }); }); return; }
  var hd = UI.die != null && !p.used[UI.die] ? UI.die : p.used[0] ? 1 : p.used[1] ? 0 : null, hn = VB.hire(p);
  if (hd == null) add('wkB', '.alt.off', 'Hire ' + hn + ' workers', function () { toast('First tap the die you want to swap for workers.'); });
  else add('wk' + hd, '.alt', 'Hire with your ' + p.dice[hd], function () { doMove(pick(VB.validMoves(G).filter(function (m) { return m.k === 'workers' && m.die === hd; }))); }, 'Swap your ' + p.dice[hd] + ' for ' + hn + ' workers');
}
function storeLegal(i) {
  var top = pend();
  if (top && top.t === 'discard') return VB.validMoves(G).some(function (m) { return m.s === i; });   /* the new tile stays: make room among the others */
  return VB.validMoves(G).some(function (m) { return m.k === 'place' && m.s === i && bumpOk(m); });
}
function whyOf(m) {   /* the reason alone, for the guide line and the after-turn tip */
  return m ? (starWhy(m).split(': ')[1] || '').split('. ')[0].replace(/\.$/, '').replace(', goods sold', '').replace(/, costs \d+ workers?/, '') : '';
}
function keepLine() {   /* the free action keeps its reason */
  var m = hints() ? hardMove() : null, p = G.P[VB.actor(G)], why = whyOf(m), what = !m ? '' : m.k === 'take' ? 'take the ' + tlabel(G.depots[m.v][m.slot]) : m.k === 'place' ? 'build the ' + tlabel(p.store[m.s]) : m.k === 'sell' ? 'sell your ' + VB.GOODS[m.v] : '';
  if (!what) return 'Free action from your new Keep. Any number works.';
  var line = 'Keep, free: ' + what + (why ? ': ' + why : '') + '.';
  return line.split(' ').length > 12 ? 'Keep, free: ' + what + '.' : line;
}
function promptText() {   /* the one line: at most 12 words */
  if (UI.cap) return UI.cap; if (G.over) return 'Game over. See how the points add up.';
  var a = VB.actor(G); if (!isHuman(a)) return G.seats[a].name + ' is thinking...';
  var top = pend(), p = G.P[a], far = phoneTabs() && UI.tab !== 'market';
  if (UI.last && !top && UI.die == null && UI.sel == null && !p.used[0] && !p.used[1]) return UI.last.line;
  if (top && top.t === 'castle') return keepLine();
  if (top && top.near) return 'Twin Moorings: load a neighbouring stall too, or skip.';
  if (top) return { hall: 'Moot Hall: build one more stored tile now, any number.', grab: 'Take any lit tile. It is free.', store: 'Granary: sell one kind of goods for free.', ship: 'Barge: tap a lit stall to load its goods.', discard: 'Storage is full. Tap an older tile to throw it away.' }[top.t];
  if (UI.sel != null) return 'Tap a lit space to build your ' + tlabel(p.store[UI.sel]) + '.';
  if (p.used[0] && p.used[1]) {   /* a back lane buy needs no die: never say "end" over it */
    if (!VB.validMoves(G).some(function (x) { return x.k === 'buy'; })) return 'Both dice are used. End your turn.';
    if (!(hints() && (hardMove() || {}).k === 'buy')) return me().know.buyAny ? 'Dice used. Buy a tile with silver, or end your turn.' : 'Dice used. Buy in the back lane, or end your turn.';
  }
  if (UI.die != null && !p.used[UI.die]) {   /* a picked die says everything it can do: the choice stays with the player */
    var v = effDie(UI.die), can = VB.validMoves(G).filter(function (m) { return m.die === UI.die && bumpOk(m) && (bumpOf(UI.die) || !m.w); }), o = [];
    if (can.some(function (m) { return m.k === 'take'; })) o.push('take from stall ' + v); if (can.some(function (m) { return m.k === 'place'; })) o.push('build on a ' + v); if (can.some(function (m) { return m.k === 'sell'; })) o.push('sell ' + VB.GOODS[v]);
    return 'Your ' + v + ' can ' + (o.length ? o.join(', ') + ' or ' : 'only ') + 'hire.';
  }
  var m = hints() ? hardMove() : null, w = m && m.w ? 'A worker helps: ' : '';   /* with hints on, the line names the ★ move */
  var wy = whyOf(m), hint = function (what) { var l = what + (wy ? ': ' + wy : '') + '.'; return l.split(' ').length > 12 ? what + '.' : l; };   /* the reason only when the line stays at 12 words */
  if (m && m.k === 'take') return hint(w ? w + 'take the ' + tlabel(G.depots[m.v][m.slot]) + ' from stall ' + m.v : (far ? 'At the market, your ' + m.v + ' takes the ' : 'Your ' + m.v + ' takes the ') + tlabel(G.depots[m.v][m.slot]));
  if (m && m.k === 'buy') return hint((far ? 'To the market: buy the ' : m.v ? 'Stall ' + m.v + ': buy the ' : 'Back lane: buy the ') + tlabel(VB.buyTile(G, m)) + ' for silver');
  if (m && m.k === 'place') return hint('Tap the ' + tlabel(p.store[m.s]) + ' in storage to build');
  if (m && m.k === 'sell') return hint((w ? w + 'tap' : 'Tap') + ' your ' + VB.GOODS[m.v] + ' to sell');
  if (m && m.k === 'workers') return 'Tap your ' + p.dice[m.die] + ', then swap it for workers to change dice later.';
  return UI.mode === 'lesson' && G.nPhases > 1 ? 'Your turn. The goal is on the lesson card.' : 'Your turn. Tap a die to see what it can do.';
}
function renderScores() {
  var b = $('#scorebody'); if (!b) return; b.innerHTML = '';
  var tb = h('table.rtab'); tb.appendChild(h('tr', {}, ['Player', 'Points', 'Silver', 'Workers', 'Land', 'Track'].map(function (x) { return h('th', { text: x }); })));
  G.order.forEach(function (s) { var p = G.P[s]; tb.appendChild(h('tr', {}, [G.seats[s].name, p.vp, p.silver, p.workers, VB.estateFilled(p) + '/37', p.pos].map(function (x) { return h('td', { text: String(x) }); }))); });
  b.appendChild(tb);
  b.appendChild(h('p.tip', { text: 'Turn order follows the banner track. Barges move you up. Goods still to come this season: ' + (G.rg.filter(Boolean).map(function (g) { return VB.GOODS[g]; }).join(', ') || 'none') + '.' }));
  G.order.forEach(function (s) { b.appendChild(h('p.tip', { text: scoreWhy(s) })); });
  G.order.forEach(function (s) { b.appendChild(h('button.btn.alt', { type: 'button', 'data-seat': s, text: 'See ' + (s === UI.view ? 'your' : G.seats[s].name + '\'s') + ' estate', style: 'margin:4px 6px 0 0', onclick: function () { showSeat(s); } })); });
}

/* ---------------- big tile view (every tile can be read large) ---------------- */
function showTile(t, acts, note) {
  var tv = $('#tv'); tv.innerHTML = '';
  var c = h('div.card', { role: 'dialog', 'aria-label': VB.tileName(t) });
  var big = hexEl(t, { size: 110 });
  c.appendChild(h('div.tbig', {}, [big, h('div', {}, [h('h2', { text: VB.tileName(t) }), t.t === 'know' || VB.COLNAME[t.t] === VB.tileName(t) ? null : h('p', { text: VB.COLNAME[t.t] })])]));
  plainText(t).forEach(function (ln) { c.appendChild(h('p', { text: ln })); });
  if (note) c.appendChild(h('p.tip', { text: note }));
  var ac = h('div.acts');
  (acts || []).forEach(function (x) { ac.appendChild(h('button.btn' + (x.alt ? '.alt' : ''), { type: 'button', text: x.label, onclick: function () { closeTile(); x.fn(); } })); });
  ac.appendChild(h('button.btn.alt', { type: 'button', id: 'tvClose', text: 'Close', onclick: closeTile }));
  c.appendChild(ac); tv.appendChild(c); tv.hidden = false;
  tv.onclick = function (e) { if (e.target === tv) closeTile(); };
  try { artApply(tv); } catch (e) { }
}
var PLAIN = { 'Take one extra action at once, as if you had a die showing any number you like.': 'Take one extra action now. Any number works.',
  'Take all goods from one market stall, and move 1 step up the banner track.': 'Take all goods from one stall. Move 1 step up the track.',
  'Place one more tile from your storage at once, on any free space of its colour next to your land (any number).': 'Build one more stored tile now. Any number works.',
  'Take a Keep, Mine or Lore tile from a market stall into your storage.': 'Take a Keep, Mine or Lore tile from any stall.',
  'Take a Barge or Pasture tile from a market stall into your storage.': 'Take a Barge or Pasture tile from any stall.',
  'A quarter may not hold two of the same Building.': 'No two of the same building in one region.' };
function plainText(t) { return (VB.tileText(t) || '').split(/(?<=[.!?])\s+(?=[A-Z])/).reduce(function (o, s) { var k = Object.keys(PLAIN).filter(function (x) { return s.indexOf(x) === 0; })[0]; o.push(k ? PLAIN[k] : s); return o; }, []); }
function closeTile() { $('#tv').hidden = true; render(); schedule(); }
function dieLabel(m) { return m.die === 'x' ? 'free' : 'die ' + G.P[VB.actor(G)].dice[m.die] + (m.w ? ', ' + m.w + ' worker' + (m.w > 1 ? 's' : '') : ''); }
function optionsFor(list, verb) {   /* one button per die (cheapest first) */
  var by = {}; list.forEach(function (m) { var k = m.die; if (!by[k] || m.w < by[k].w) by[k] = m; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.w - b.w; }).slice(0, 2).map(function (m) { return { label: verb + ' (' + dieLabel(m) + ')', fn: function () { doMove(m); } }; });
}
function needNote(v, kind) {
  var p = G.P[VB.actor(G)]; if (!isHuman(VB.actor(G))) return 'Not your turn yet.';
  var free = p.dice.filter(function (x, i) { return !p.used[i]; });
  if (!free.length) return 'Both dice are used.';
  var c = Math.min.apply(null, free.map(function (x) { return VB.cost(p, x, v, kind); }));
  return 'Needs a ' + v + '. That costs ' + c + ' worker' + (c === 1 ? '' : 's') + ', you have ' + p.workers + '.';
}

/* ---------------- taps ---------------- */
function tutOk(x) { if (typeof GXT === 'undefined' || !GXT.active() || UI.mode !== 'tutorial') return true; return GXT.act(Object.assign({ type: 'tap' }, x)); }
function tapMarket(d, k) {
  var t = G.depots[d][k]; if (!t) return;
  if (!tutOk({ what: 'market', d: d, k: k })) return;
  var lg = myTurn() ? legalTakeFor(d, k) : [], top = pend(), pay = myTurn() && buyFrom(d, k), buy = pay ? [{ label: 'Buy for ' + VB.blackCost(me()) + ' silver', alt: lg.length > 0, fn: function () { doMove(pay); } }] : [];
  if (lg.length && top && top.t === 'grab') { showTile(t, [{ label: 'Take it, free', fn: function () { doMove(lg[0]); } }]); return; }
  if (lg.length && top && top.t === 'castle') { showTile(t, [{ label: 'Take it, free', fn: function () { doMove(lg[0]); } }]); return; }
  if (lg.length && hints() && UI.mode !== 'tutorial') { var hmt = hardMove(), mine0 = hmt && (hmt.k === 'take' || hmt.k === 'grab') && hmt.v === d && hmt.slot === k; return showTile(t, optionsFor(lg, 'Take to storage').concat(buy), mine0 ? '★ ' + starWhy(hmt) : VB.tileName(t) + ': ' + tileWhy(t) + '.' + (hmt ? ' The ★ move is worth more.' : '')); }
  showTile(t, optionsFor(lg, 'Take to storage').concat(buy), lg.length ? null : pay ? 'No die needed. Your Market Pass buys at the stalls, one tile a turn.' : (myTurn() && !top ? (G.P[VB.actor(G)].store.length >= VB.cap(G.P[VB.actor(G)]) ? 'Storage is full, so you would throw one away. ' : '') + needNote(d, 'take') : null));
}
function tapBlack(k) {
  var t = G.black[k]; if (!t) return; if (!tutOk({ what: 'black', k: k })) return; var ok = myTurn() && !pend() && VB.validMoves(G).some(function (m) { return m.k === 'buy' && !m.v && m.slot === k; });
  var p = G.P[VB.actor(G)] || me();
  showTile(t, ok ? [{ label: 'Buy for ' + VB.blackCost(p) + ' silver', fn: function () { doMove({ k: 'buy', slot: k }); } }] : [], ok ? 'No die needed. Once per turn.' : (p.bought ? 'You already bought one this turn.' : 'Costs ' + VB.blackCost(p) + ' silver. No die needed.'));
}
function tapStore(i) {
  var p = G.P[VB.actor(G)], t = p.store[i], top = pend(); if (!t) return;
  if (!tutOk({ what: 'store', s: i })) return;
  if (myTurn() && top && top.t === 'discard') { if (!storeLegal(i)) { toast('This is the new tile: it stays. Throw away an older one.'); return; } showTile(t, [{ label: 'Throw this away', fn: function () { doMove({ k: 'discard', s: i }); } }]); return; }
  var can = myTurn() && storeLegal(i);
  if (can && (UI.sel === i)) { UI.sel = null; render(); return; }
  if (can) { UI.sel = i; UI.tab = 'estate'; UI.pinTab = null; render(); return; }
  var c = VB.mapOf(p).CELLS.filter(function (x) { return x.col === t.t && !p.estate[x.i]; });
  showTile(t, [], !c.length ? 'No empty ' + VB.COLNAME[t.t] + ' space left.' : VB.placeTargets(p, t, 0).length ? 'Goes on a ' + VB.COLNAME[t.t] + ' space touching your land. Use that space\'s number.' : 'No ' + VB.COLNAME[t.t] + ' space touches your land yet.');
}
function tapCell(ci) {
  var p = me(), t = p.estate[ci];
  var tg = placeTargets(); if (tg[ci]) {
    if (!tutOk({ what: 'cell', cell: ci })) return;
    var list = UI.sel == null ? [tg[ci]] : VB.validMoves(G).filter(function (m) { return m.k === 'place' && m.s === UI.sel && m.cell === ci; });
    UI.sel = null; doMove(pick(list)); return;
  }
  if (t && UI.sel != null) toast('Not there: that space is full.');
  else if (t) showTile(t, [], t.home ? 'Your castle. Build out from here.' : null);
  else toast(whyNot(ci));
}
function whyNot(ci) {   /* a refused space says its reason */
  var p = me(), c = VB.mapOf(p).CELLS[ci], n = VB.COLNAME[c.col], t = UI.sel != null && p.store[UI.sel];
  if (!t) return 'A ' + n + ' space. Build a ' + n + ' here with a ' + c.num + '.';
  if (t.t !== c.col) return 'Not there: a ' + tlabel(t) + ' needs a ' + VB.COLNAME[t.t] + ' space.';
  if (!c.nb.some(function (x) { return p.estate[x]; })) return 'Not there: it must touch land you own.';
  return VB.placeTargets(p, t, 0).indexOf(ci) < 0 ? 'Not there: this outline already has a ' + tlabel(t) + '.' : 'Not there: this space needs a ' + c.num + '.';
}
function tapGoods(g) {
  var lg = myTurn() ? movesWhere(function (m) { return m.k === 'sell' && m.v === g; }) : [];
  if (!tutOk({ what: 'goods', g: g })) return;
  var p = G.P[VB.actor(G)] || me(), n = p.goods[g] || 0;
  var tv = $('#tv'); tv.innerHTML = '';
  var c = h('div.card', { role: 'dialog', 'aria-label': VB.GOODS[g] });
  c.appendChild(h('h2', { text: n + ' × ' + VB.GOODS[g] }));
  c.appendChild(h('p', { text: 'Sell them all with a ' + g + ': ' + VB.saleVP(G, p, n) + ' points and ' + (p.know.saleSil ? 2 : 1) + ' silver' + (p.know.saleWk ? ' and 1 worker.' : '.') }));
  var ac = h('div.acts');
  optionsFor(lg, 'Sell').forEach(function (x) { ac.appendChild(h('button.btn', { type: 'button', text: x.label, onclick: function () { closeTile(); x.fn(); } })); });
  if (!lg.length) c.appendChild(h('p.tip', { text: needNote(g, 'sell') }));
  ac.appendChild(h('button.btn.alt', { type: 'button', id: 'tvClose', text: 'Close', onclick: closeTile })); c.appendChild(ac); tv.appendChild(c); tv.hidden = false;
  tv.onclick = function (e) { if (e.target === tv) closeTile(); };
}
function tapDie(i) { var p = me(); if (p.used[i]) return; if (bumpOf(i)) { delete UI.bump[i]; toast('Worker back.'); render(); return; } UI.die = UI.die === i ? null : i; sfx('take'); render(); }
function showSeat(s) {
  var d = $('#seatbody'); if (!d) return; d.innerHTML = ''; var p = G.P[s];
  d.appendChild(h('p.why', { text: scoreWhy(s) }));
  d.appendChild(h('p', { text: p.vp + ' points, ' + p.silver + ' silver, ' + p.workers + (p.workers === 1 ? ' worker.' : ' workers.') }));
  d.appendChild(h('p', { text: 'Goods: ' + (VB.goodsTypes(p).map(function (g) { return p.goods[g] + ' ' + VB.GOODS[g]; }).join(', ') || 'none') + '.' }));
  d.appendChild(h('p', { text: 'Storage: ' + (p.store.map(VB.tileName).join(', ') || 'empty') }));
  var lore = Object.keys(p.estate).map(function (k) { return p.estate[k]; }).filter(function (t) { return t.t === 'know'; }).map(VB.tileName);
  if (lore.length) d.appendChild(h('p', { text: 'Lore: ' + lore.join(', ') }));
  var box = h('div.minies'); d.appendChild(box);
  var w = Math.min(460, innerWidth - 60); renderEstate(box, s, w / (7 * 1.732 + 0.4));
  GX.drawer('seatd', s === 0 && G.seats[0].human ? 'Your estate' : G.seats[s].name + (/s$/i.test(G.seats[s].name) ? "' estate" : "'s estate")); GX.show('seatd');
}

/* ---------------- moves, animation ---------------- */
function rectOf(id) { var e = document.getElementById(id); if (!e) return null; var r = e.getBoundingClientRect(); return r.width ? r : null; }
function srcFor(m, s) {
  if (FEEL.from && isHuman(s)) { var fr = FEEL.from; FEEL.from = null; return fr; }
  return rectOf(moveIds(m).filter(function (id) { return id && !/^(die|r|ec)-/.test(id); })[0]);
}
function flyEl(e, from, to, ms) {   /* any piece slides from here to there */
  ms = animMs(ms || 520); if (!from || !to || !ms) return Promise.resolve();
  e.classList.add('fly'); e.style.left = from.left + 'px'; e.style.top = from.top + 'px'; e.style.transitionDuration = ms + 'ms'; document.body.appendChild(e);
  requestAnimationFrame(function () { e.style.transform = 'translate(' + (to.left - from.left) + 'px,' + (to.top - from.top) + 'px) scale(' + to.width / from.width + ')'; });
  return wait(ms + 40).then(function () { e.remove(); });
}
function fly(from, toId, tile) {   /* a tile: its place stays empty until it lands */
  var el = document.getElementById(toId), to = rectOf(toId), sz = from ? Math.min(from.width, 90) : 60; if (el) el.style.visibility = 'hidden';
  return flyEl(hexEl(tile, { size: Math.round(sz) }), from && { left: from.left, top: from.top, width: sz }, to).then(function () { if (el) el.style.visibility = ''; });
}
function popAt(r, txt) { if (!r || UI.fast) return; var n = document.querySelectorAll('.popn').length; var e = h('div.popn', { text: txt, style: 'left:' + Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)) + 'px;top:' + Math.max(60, r.top - 26 - n * 34) + 'px' }); document.body.appendChild(e);
  var o = [].slice.call(document.querySelectorAll('.popn')).filter(function (x) { return x !== e; });
  if (o.length) { var hi = Math.min.apply(null, o.map(function (x) { return x.offsetTop; })), lo = Math.max.apply(null, o.map(function (x) { return x.offsetTop + x.offsetHeight; })), y = e.offsetTop;
    if (y + e.offsetHeight + 4 > hi && y < lo + 4) e.style.top = (hi - e.offsetHeight - 6 >= 56 ? hi - e.offsetHeight - 6 : lo + 6) + 'px'; }
  setTimeout(function () { e.remove(); }, 2600); }
function ribbon(a, b) {
  if (!a || !b || UI.fast) return; var x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
  var len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
  var e = h('div.ribbon', { style: 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + len + 'px;--a:' + ang + 'rad' }); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 800);
}
var WHY = { region: 'region full', colour: 'colour finished', animals: 'animals', goods: 'goods sold', tower: 'beacon', lore: 'lore' };
function doMove(m) {
  if (!m || UI.busy) return Promise.resolve(); var mine = UI.moveSeq = (UI.moveSeq || 0) + 1; gateOff(); popsOff(); noteOff(); UI.ring = null;
  if (isHuman(VB.actor(G))) UI.last = null;
  var s = VB.actor(G), src = srcFor(m, s), vp0 = G.P.map(function (p) { return p.vp; }), riv = !isHuman(s), parts = [], prevCell = UI.lastCell, sold = !riv && m.k === 'sell' ? [] : null; UI.wasBuild = isHuman(s) && VB.validMoves(G).some(function (x) { return x.k === 'place'; });
  if (m.k === 'end') UI.undo = []; else if (isHuman(s) && (UI.mode === 'quick' || UI.mode === 'story')) (UI.undo = UI.undo || []).push({ g: JSON.stringify(G), u: JSON.stringify({ evs: UI.evs, bump: UI.bump, chain: UI.chain, lastCell: UI.lastCell, die: UI.die }) });
  try { if (hints()) rateBefore(m); } catch (e) { }
  var said = m.k === 'end' || m.k === 'skip' ? '' : describe(m, s).replace(/^You (\w+?)s\b/, 'You $1'), r = VB.performMove(G, m); if (!r.ok) { if (UI.undo) UI.undo.pop(); sfx('bad'); toast('That does not fit there.'); render(); return Promise.resolve(); }
  r.ev.forEach(function (ev) { if (ev.e === 'score') { srcAdd(ev.p, ev.why, ev.n); srcLogAdd(ev); if (UI.tutAi && ev.p !== 0) { var rt = UI.rvTut = UI.rvTut || { pts: 0, region: 0, colour: 0 }; rt.pts += ev.n; if (ev.why === 'region') rt.region++; if (ev.why === 'colour') rt.colour++; } } });
  if (m.k === 'end' && isHuman(s)) { UI.lastRate = rateLine(); if (hints() && UI.lastRate.t) UI.tip = UI.lastRate.t; }
  if (said) { var pt = r.ev.reduce(function (n, ev) { return n + (ev.e === 'score' && ev.p === s ? ev.n : 0); }, 0); UI.evs = (UI.evs || []).concat(said + (pt ? ': +' + pt + (pt === 1 ? ' point' : ' points') : '')).slice(-3); }
  if (UI.die != null && G.P[s].used[UI.die]) UI.die = null;
  if (UI.bump && typeof m.die === 'number' && G.P[s].used[m.die]) delete UI.bump[m.die]; if (m.k === 'end') UI.bump = {};
  UI.busy = true; UI.sel = null;
  if (m.k === 'place') { UI.chain = m.die === 'x' ? UI.chain + 1 : 1; } else if (m.k === 'end') UI.chain = 0;
  UI.vpHold = vp0;
  try { if (UI.mode === 'tutorial' && typeof GXT !== 'undefined' && GXT.active() && isHuman(s)) { GXT.act({ type: 'event', what: m.k }); if (GXT.active()) GXT.act({ type: 'tap', what: 'do-' + m.k }); } } catch (e) { }
  render();
  var g0 = G;
  var seq = Promise.resolve();
  var why0 = m.k === 'sell' ? 'goods sold' : m.k === 'buy' ? 'back lane' : m.k === 'workers' ? 'hired' : '';
  function gain(id, txt, why) { if (riv) { if (/^-/.test(txt)) return; parts.push(txt); var hd = said.replace(/, (using|free) .*$| (on|with) a \d.*$/, '') + ': ', ln = hd + parts.join(', ') + '.'; setCap(ln.split(' ').length > 12 ? hd + parts.slice(0, -1).map(function (x) { return x.split(', ')[0]; }).concat(parts.length > 2 ? txt.split(', ')[0] : txt).join(', ') + '.' : ln); } else if (sold) sold.push(txt); else popAt(rectOf(id), txt + (why ? ', ' + why : '')); }
  r.ev.forEach(function (ev) {
    seq = seq.then(function () {
      if (G !== g0) return;   /* a new game started meanwhile */
      if (ev.e === 'take') { sfx('take'); return fly(src, 'st-' + G.P[ev.p].store.indexOf(ev.tile), ev.tile); }
      if (ev.e === 'place') {
        sfx(ev.chain ? 'chain' : 'place'); why0 = tlabel(ev.tile); UI.lastCell = ev.cell; var dst = 'ec-' + ev.cell;
        if (ev.chain && prevCell != null) ribbon(rectOf('ec-' + prevCell), rectOf(dst));
        return fly(src || rectOf('st-0'), dst, ev.tile).then(function () { buzz(10); var el = document.getElementById(dst); el && el.animate && el.animate([{ transform: 'translate(-50%,-50%) scale(1.25)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: animMs(260) || 1 }); });
      }
      if (ev.e === 'goods') { sfx('take'); return Promise.all((ev.goods || []).slice(0, 4).map(function (g, k) { return wait(animMs(k * 90)).then(function () { return flyEl(crateEl(g), src && { left: src.left + k * 14, top: src.top, width: 28 }, (function (b) { return b && b.getBoundingClientRect(); })(document.querySelector('#gd-' + g + ' .crate'))); }); })); }
      if (ev.e === 'sell') { sfx('sell'); return flyEl(crateEl(ev.g), src && { left: src.left, top: src.top, width: 40 }, { left: innerWidth / 2 - 20, top: -60, width: 40 }); }
      if (ev.e === 'silver') return gain('r-silver', (ev.n > 0 ? '+' : '') + ev.n + ' silver', why0);
      if (ev.e === 'workers') return gain('r-workers', (ev.n > 0 ? '+' : '') + ev.n + (Math.abs(ev.n) === 1 ? ' worker' : ' workers'), ev.n < 0 ? 'die changed' : why0);
      if (ev.e === 'score') {
        sfx('score'); var why = '+' + ev.n + (ev.n === 1 ? ' point' : ' points') + (WHY[ev.why] ? ', ' + WHY[ev.why] : ''), at = ev.cell != null && rectOf('ec-' + ev.cell) || rectOf('prompt');
        if (ev.why === 'region' && ev.cell != null) { var bz = VB.PHASE_BONUS[Math.min(4, G.phase)]; flashRegion(ev.cell); if (!riv) why += ' (' + (ev.n - bz) + ' size, ' + bz + ' early)'; }
        if (riv) gain('', why); else if (sold) sold.unshift(why.replace(', goods sold', '')); else popAt(at, why);
        return flyPts(at, scoreEl(ev.p), '+' + ev.n).then(function () { UI.vpHold && (UI.vpHold[ev.p] += ev.n); renderOpp(); return wait(animMs(250)); });
      }
      if (ev.e === 'end') sfx('end');
    });
  });
  return seq.then(function () {   /* the step rests until the tap; the end of a turn needs none */
    if (G !== g0 || mine !== UI.moveSeq) return; UI.vpHold = null; if (riv && m.k !== 'end' && m.k !== 'skip') return tapOn();
  }).then(function () {
    if (G !== g0 || mine !== UI.moveSeq) return; UI.busy = false; save(); if (!riv) UI.cap = '';
    if (m.k === 'end') return onTurnChange();
    var tp = pend(); if (!riv && tp && (tp.t === 'grab' || tp.t === 'ship')) UI.tab = 'market';   /* this choice can only be made there */
    render(); schedule(); try { coachCheck(m, s, r.ev); } catch (e) { }
    if (sold && sold.length) lineSay('Sold: ' + sold.join(', ') + '.');
  });
}
function undoMove() {
  if (UI.busy || !UI.undo || !UI.undo.length) return; var x = UI.undo.pop();
  G = JSON.parse(x.g); Object.assign(UI, JSON.parse(x.u)); UI.sel = null; UI.cap = ''; UI.ring = null; UI.moveSeq++; popsOff(); noteOff(); closeTile(); save(); render();
}
function onTurnChange() {   /* what happens to the table between turns, one step and one tap each; then the next seat */
  var a = VB.actor(G), g0 = G, q = [], n = UI.moveSeq; UI.busy = true; UI.bump = {};
  if (UI.tip) { q.push([UI.tip, null, null, false, UI.lastHuman]); UI.tip = ''; }   /* my tip: the heading still says it is my turn */
  if (G.over) q.push(['The last season is over. Time to count the points.']);
  else if (G.turn % G.n === 0 && G.ti === 0) {
    var gd = G.goodsAt[G.white], crate = gd && gd.length ? gd[gd.length - 1] : 0;
    if (G.round === 0 && G.phase > 0) {
      var mines = G.order.map(function (s) { var k0 = 0; for (var k in G.P[s].estate) if (G.P[s].estate[k].t === 'mine') k0++; return k0 ? G.seats[s].name + ' +' + k0 : ''; }).filter(Boolean).join(', ');
      q.push([VB.PHASES[G.phase - 1] + ' ends. ' + (mines ? 'Mine silver: ' + mines + '.' : 'Nobody has a Mine, so no silver.'), 'estate']);
      q.push([VB.PHASES[G.phase] + ': new tiles. A full outline now gives ' + VB.PHASE_BONUS[Math.min(4, G.phase)] + ' extra.', 'market']);
    } else if (G.round > 0) q.push(['Round ' + (G.round + 1) + (crate ? ': the white die brings ' + VB.GOODS[crate] + ' to stall ' + G.white + '.' : ' begins. Everyone rolls.'), 'market', ['wdie', 'gs-' + G.white]]);
  }
  if (!G.over && isHuman(a) && UI.lastHuman !== a && G.seats.filter(function (s) { return s.human; }).length > 1) q.push(['Pass the device to ' + G.seats[a].name + '.', 'estate', null, true]);
  q.reduce(function (pr, x) { return pr.then(function () { if (G === g0 && n === UI.moveSeq) UI.mine = x[4] >= 0 ? x[4] : null; return tell(x[0], x[1], x[2], x[3]); }); }, Promise.resolve()).then(function () {
    if (G !== g0 || n !== UI.moveSeq) return; UI.busy = false; UI.cap = ''; UI.ring = null; UI.mine = null;
    if (UI.rv && (isHuman(a) || G.over)) { UI.last = lastOf(UI.rv); UI.rv = null; }
    if (isHuman(a) || G.over) { UI.quick = false; UI.across = null; UI.lastHuman = a; if (!UI.pinTab) UI.tab = 'estate'; }
    render(); if (G.over) return gameOver(); if (isHuman(a)) rollTray(); schedule();
  });
}
function schedule() {
  clearTimeout(UI.aiT); if (!G || G.over || UI.busy || UI.replay || tvOpen()) return;
  if (isHuman(VB.actor(G))) { try { GX.showDock(); } catch (e) { } return; }
  if (UI.mode === 'tutorial' && typeof GXT !== 'undefined' && GXT.active() && !UI.tutAi) return;
  UI.aiT = setTimeout(function () { if (UI.busy || !G || G.over || isHuman(VB.actor(G))) return; aiPlay(VB.aiMove(G)); }, UI.fast ? 5 : UI.quick ? 60 : 180);
}

/* ---------------- game start / end ---------------- */
function startGame(o) {
  o = o || {}; clearTimeout(UI.aiT);
  var n = o.n || 2, seats = [];
  for (var i = 0; i < n; i++) seats.push(i === 0 ? { name: o.myName || 'You', human: true } : { name: (o.names && o.names[i]) || VB.SEATNAME[i], human: !!(o.hot && o.hot[i]), ai: o.ai || 'normal', style: o.style || null });
  G = VB.newGame({ n: n, teams: !!o.teams, seed: o.seed, phases: o.phases || 5, rounds: o.rounds, seats: seats, bonus: o.bonus, noBlack: o.noBlack, map: o.map, keep: o.keep, sameMap: o.sameMap });
  UI.view = 0; UI.undo = []; UI.sel = null; UI.die = null; UI.chain = 0; UI.busy = false; UI.across = null; UI.vpHold = null; UI.ring = null; UI.tip = ''; UI.last = UI.rv = UI.replay = null; UI.mine = null; UI.quick = false; UI.moveSeq = (UI.moveSeq || 0) + 1; gateOff(); if (o.mode !== 'lesson') try { UI.hintsOn = localStorage.getItem('vob_hints') !== '0'; } catch (e) { } UI.autoZ = null; UI.mode = o.mode || 'quick'; UI.camp = UI.mode === 'story'; UI.lastHuman = -1; UI.moveN = 0; UI.starN = 0;
  $('#start').hidden = true; $('#rs').hidden = true; $('#tv').hidden = true;

  UI.quick = false; UI.cap = ''; UI.evs = []; UI.pinTab = null; UI.tab = 'estate'; UI.bump = {}; FEEL.cam = { z: 1, x: 0, y: 0 }; save(); render(); musSync(); sfx('dice'); hintSync(); if (UI.mode === 'quick' && !UI.fast && !QS.get('scn')) showGoal(); else rollTray(); schedule();
}
function resume() { try { G = JSON.parse(localStorage.getItem('vob_save')); } catch (e) { G = null; } if (!G || G.v !== 2) { try { localStorage.removeItem('vob_save'); } catch (e) { } G = null; return showTitle(); } UI.mode = 'quick'; UI.camp = false; UI.busy = false; UI.undo = []; UI.across = null; UI.cap = ''; UI.tab = 'estate'; $('#start').hidden = true; render(); musSync(); schedule(); }
function marginLine(won) {   /* the words match the gap: never 'close one' after a 50-point loss */
  var vs = G.P.map(function (p) { return p.vp; }), me = vs[0], others = vs.slice(1), ref = won ? Math.max.apply(null, others) : Math.max.apply(null, vs);
  var n = Math.abs(me - ref), set = won ? VSTORY.quickWin : VSTORY.quickLose, k = n <= 8 ? 'close' : n <= 25 ? 'clear' : 'big';
  if (G.teams) n = Math.abs(G.teamVP[0] - G.teamVP[1]), k = n <= 8 ? 'close' : n <= 25 ? 'clear' : 'big';
  if (n === 0) return won ? 'Tied on points: you win the tie-break.' : 'Tied on points: lost on the tie-break.';
  var line = set[k].replace('N', n + (n === 1 ? ' point' : ' points'));
  if (!won && (UI.moveN || 0) >= 3 && UI.starN / UI.moveN >= 0.5) line = line.replace(/ ?(Follow the ★ Best hint next time\.|Try a gentler rival, or follow ★ Best\.)/, k === 'big' && !G.seats.some(function (x) { return x.ai === 'gentle'; }) ? ' Try a gentler rival, or build toward regions earlier.' : ' Build toward regions earlier next time.');
  return G.seats.some(function (x) { return x.ai === 'gentle'; }) ? line.replace('Try a gentler rival, or follow', 'Follow') : line;
}
function gameOver() { try { localStorage.removeItem('vob_save'); } catch (e) { } musSync(); showResult(); }
function showResult() {
  var rs = $('#rs'); toastOff(); rs.innerHTML = ''; UI.cq = []; clearTimeout(UI.cT); UI.cBusy = false; var gd0 = $('#guide'); if (gd0) gd0.classList.remove('on'); var c = h('div.card', { role: 'dialog', 'aria-label': 'Result' });
  var w = G.winner, you = G.seats.filter(function (s) { return s.human; }).length === 1, won = G.teams ? w % 2 === 0 : w === 0; c.classList.add(won || !you ? 'rwin' : 'rlose'); setTimeout(function () { sfx(won ? 'score' : 'bad'); }, 150);
  var ra = won && you ? 'ui-result-win' : 'ui-result-lose'; if (ART.img[ra]) c.appendChild(h('div.rart', { 'data-art': ra }));
  c.appendChild(h('h2', { text: G.solo ? (won ? 'Every space built. You win.' : 'So close: ' + G.soloFilled + ' of 37 spaces') : G.teams ? (won ? 'Your team wins, ' + G.teamVP[0] + ' to ' + G.teamVP[1] : G.seats[1].name + ' and ' + G.seats[3].name + ' win, ' + G.teamVP[1] + ' to ' + G.teamVP[0]) : you ? (w === 0 ? 'You win!' : G.seats[w].name + ' wins this time') : G.seats[w].name + ' wins' }));
  var tb = h('table.rsrc'), SR = G.rank.map(function (s) { return srcOf(s); });
  var wn = G.teams ? (won ? 0 : 1) : w, vp = G.teams ? G.teamVP : G.P.map(function (x) { return x.vp; });   /* hero: emblem, the score, at most 3 highlights; the table goes behind Details */
  var hero = h('div.hero', {}, [h('div.emb', { text: (G.teams ? (won ? 'Y' : G.seats[1].name) : G.seats[w].name).charAt(0).toUpperCase() }),
    h('div.hbig', { text: G.solo ? G.P[0].vp + ' points' : G.teams ? vp[0] + ' \u2013 ' + vp[1] : G.seats.map(function (s, i) { return G.P[i].vp; }).join(' \u2013 ') + (G.seats.length === 2 && !G.teams ? ', by ' + Math.abs(G.P[0].vp - G.P[1].vp) : '') })]);
  var hl = SRC_ORDER.map(function (k) { return [SRC_LBL[k], SR[0] ? SR[0][k] || 0 : 0]; }).filter(function (x) { return x[1] > 0; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 3);
  var hul = h('ul.hl', {}, hl.map(function (x) { return h('li', { text: x[0] + ' ' + x[1] }); })); hero.appendChild(hul); c.appendChild(hero);
  tb.appendChild(h('tr', {}, [''].concat(G.rank.map(function (s) { return G.seats[s].name; })).map(function (x) { return h('th', { text: x }); })));
  SRC_ORDER.forEach(function (k) { if (!SR.some(function (o) { return o[k] > 0; })) return; tb.appendChild(h('tr', {}, [h('td', { text: SRC_LBL[k] })].concat(SR.map(function (o) { return h('td', { text: String(o[k] || 0) }); })))); });
  tb.appendChild(h('tr.tot', {}, [h('td', { text: 'Total' })].concat(G.rank.map(function (s) { return h('td', { text: String(G.P[s].vp) }); }))));
  var det = h('details.det', {}, [h('summary', { text: 'Details' })]); det.appendChild(tb); countUp(tb);
  var p0 = G.P[0]; var pl = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  det.appendChild(h('p.tip', { text: 'You filled ' + pl(p0.stat.regions, 'region', 'regions') + ' and sold ' + pl(p0.stat.sales, 'time', 'times') + '.' })); c.appendChild(det);
  if (UI.mode === 'tutorial') {   /* the final count, rule by rule with your real numbers, then what you have not met yet */
    var e0 = G.P[0].end || {}, ul0 = h('ul.walk');
    [['Points during the game', G.P[0].vpPlay], ['Silver, 1 each (' + G.P[0].silver + ')', e0.silver], ['Unsold goods, 1 each', e0.goods], ['Workers, 1 per 2 (' + G.P[0].workers + ')', e0.workers], ['Lore scrolls', e0.lore]].forEach(function (x) { ul0.appendChild(h('li', { text: x[0] + ': ' + (x[1] || 0) })); });
    ul0.appendChild(h('li', { text: 'Total: ' + G.P[0].vp + '. A tie goes to the emptier estate.' }));
    c.appendChild(h('h3', { text: 'How your score adds up' })); c.appendChild(ul0); UI.seen = UI.seen || {}; UI.seen.final = 1; UI.seen.tie = 1;
    c.appendChild(h('p.voice', {}, [h('b', { text: VSTORY.guide.name + ': ' }), document.createTextNode(won ? VSTORY.tut.result.win : VSTORY.tut.result.lose)]));
    try { GXT.markDone('vale-of-banners'); } catch (e) { }
  }
  var vline = UI.mode === 'tutorial' ? null : G.solo ? (won ? VSTORY.soloWin : VSTORY.soloLose) : UI.camp ? null : marginLine(won);
  if (vline) c.appendChild(h('p.voice', { text: vline }));
  var cd = null; try { cd = UI.camp && GXC.active(); } catch (e) { }
  if (cd) {   /* Story: say which goal decided the chapter and which star goals were met */
    var M = metrics(G), ok0 = false; try { ok0 = !!GXC.isWonNow ? GXC.isWonNow(G, cd) : (M.won && testOk(cd.stars[0].test, M)); } catch (e) { }
    c.appendChild(h('p', { style: 'font-weight:800;margin:8px 0 2px', text: ok0 ? 'Chapter won: ' + cd.goal.text.replace(/\.$/, '') + ' ✓' : 'Not yet: ' + cd.goal.text.replace(/\.$/, '') + ' ✗ (win the game too)' }));
    var ul = h('ul', { style: 'margin:2px 0;padding-left:20px' }); cd.stars.forEach(function (st, i) { var g = testOk(st.test, M); ul.appendChild(h('li', { text: (g ? '★ ' : '☆ ') + st.text + (g ? ', done' : ', not yet') + (i === 0 ? ' (main goal)' : '') })); });
    c.appendChild(ul);
    var lo = !ok0 && VSTORY.storyLose[cd.id]; if (lo) { var who = (CAMPAIGN.cast && CAMPAIGN.cast[lo.who]) || {}; c.appendChild(h('p.voice', {}, [h('b', { text: (who.name || 'Odo') + ': ' }), document.createTextNode(lo.text)])); }
  }
  var ac = h('div.acts', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' });
  if (UI.camp && typeof GXC !== 'undefined' && GXC.active()) ac.appendChild(h('button.btn', { type: 'button', id: 'campfin', text: 'Continue the story', onclick: function () { rs.hidden = true; try { GXC.finish(G); } catch (e) { console.error(e); } } }));
  else if (UI.mode === 'tutorial') { ac.appendChild(h('button.btn', { type: 'button', id: 'realB', text: 'Play a real game', onclick: function () { UI.mode = 'quick'; UI.lastOpts = { n: 2, ai: 'gentle' }; startGame(UI.lastOpts); } })); }
  else ac.appendChild(h('button.btn', { type: 'button', id: 'again', text: 'Play again', onclick: function () { startGame(UI.lastOpts || {}); } }));
  ac.appendChild(h('button.btn.alt', { type: 'button', id: 'lookB', text: 'Look at the board', onclick: function () { rs.hidden = true; } }));
  if (!UI.camp) ac.appendChild(h('button.btn.alt', { type: 'button', id: 'titleB', text: 'Menu', onclick: showTitle }));
  c.appendChild(ac); rs.appendChild(c); rs.hidden = false; try { artApply(rs); } catch (e) { }
  try { if (!UI.camp && window.GNS && GNS.result) GNS.result({ game: 'vale-of-banners', mode: 'quick', won: won, score: p0.vp }); } catch (e) { }
}

/* ---------------- title + quick setup ---------------- */
var SET = { n: 2, ai: 'gentle', hot: 0, teams: 0, map: 1, keep: null };
function showTitle() {
  replayOff(); clearTimeout(UI.aiT); UI.moveSeq = (UI.moveSeq || 0) + 1; UI.busy = false; gateOff(); try { GXT.stop(); } catch (e) { } try { GXST.close(); } catch (e) { } try { GXC.close(); } catch (e) { } GX.close && GX.close();
  var st = $('#start'); st.innerHTML = ''; st.hidden = false; $('#rs').hidden = true; $('#tv').hidden = true;
  var c = h('div.tcard');
  c.appendChild(h('h1', { text: 'Vale of Banners' }));
  c.appendChild(h('p.sub', { text: 'Fill your estate with tiles. Most points after five seasons wins.' }));
  c.appendChild(h('button.big.btn', { type: 'button', id: 'quickB', 'data-a': 'start', text: '▶ Play', onclick: showSetup }));
  c.appendChild(h('button.btn.sec', { type: 'button', id: 'tutB', 'data-a': 'tut', text: 'Learn to play', onclick: function () { tutStart(); } }));
  c.appendChild(h('button.btn.alt', { type: 'button', id: 'storyB', text: 'Story', onclick: storyOpen }));
  if (hasSave()) c.appendChild(h('button.btn.alt', { type: 'button', id: 'resumeB', text: 'Continue saved game', onclick: resume }));
  c.appendChild(h('button.btn.alt', { type: 'button', id: 'howB', text: 'Rules', onclick: function () { GX.show('rulesd'); } }));
  st.appendChild(c); try { artApply(st); } catch (e) { } musSync();
}
function showSetup() {
  var st = $('#start'); st.innerHTML = ''; var c = h('div.tcard');
  c.appendChild(h('h1', { text: 'Quick game' }));
  function seg(label, opts, cur, set) {
    var r = h('div.srow', {}, [h('span', { text: label })]), s = h('div.seg');
    opts.forEach(function (o) { s.appendChild(h('button' + (cur === o[0] ? '.on' : '') + (SET.pulse === label + '|' + o[0] ? '.pulse' : ''), { type: 'button', text: o[1], 'aria-pressed': cur === o[0] ? 'true' : 'false', onclick: function () { if (cur === o[0]) { SET.tick = (SET.tick || 0) + 1; SET.note = label + ': ' + o[1] + (SET.tick % 2 ? ' is already chosen. Tap Start.' : ' is chosen. Tap Start to play.'); SET.pulse = label + '|' + o[0]; showSetup(); return; } SET.note = ''; SET.pulse = ''; set(o[0]); showSetup(); } })); });
    r.appendChild(s); return r;
  }
  c.appendChild(seg('Players', [[1, 'Solo'], [2, '2'], [3, '3'], [4, '4']], SET.n, function (v) { SET.n = v; SET.hot = Math.max(0, Math.min(SET.hot, v - 1)); }));
  if (SET.n > 1) {
    c.appendChild(seg('Computer players', [['gentle', 'Gentle'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], SET.ai, function (v) { SET.ai = v; }));
    var hs = [[0, 'None']]; for (var i = 1; i < SET.n; i++) hs.push([i, String(i)]);
    c.appendChild(seg('Friends on this device', hs, SET.hot, function (v) { SET.hot = v; }));
    if (SET.n === 4) c.appendChild(seg('Teams', [[0, 'Each alone'], [1, '2 v 2']], SET.teams, function (v) { SET.teams = v; }));
  }
  c.appendChild(h('button.estrow', { type: 'button', id: 'estB', 'aria-label': 'Your estate: number ' + SET.map + '. Tap to choose another', onclick: showEstates },
    [h('span.estpic', { html: estateSvg(SET.map, 84) }), h('span', {}, [h('b', { text: 'Estate ' + SET.map }), h('span', { text: SET.map === 1 ? 'The first-game estate. Everybody plays it.' : SET.n > 1 ? 'The others get different ones.' : 'Your own choice.' }), h('u', { text: 'Choose from nine' })])]));
  c.appendChild(h('p.tip', { text: SET.note ? SET.note : SET.n === 1 ? 'Solo: 25 rounds. Fill all 37 spaces to win.' : SET.n === 4 && SET.teams ? 'You and Saffron against Azure and Violet. Partners share everything.' : SET.hot ? 'Pass the device when it tells you to.' : 'You against ' + (SET.n - 1) + ' computer player' + (SET.n > 2 ? 's' : '') + '.' }));
  c.appendChild(h('button.btn.big', { type: 'button', id: 'goB', 'data-a': 'start', text: 'Start', onclick: function () { SET.note = ''; SET.pulse = '';
    var hot = {}, names = {}; for (var k = 1; k <= SET.hot; k++) { hot[k] = true; names[k] = 'Friend ' + k; }
    UI.lastOpts = { n: SET.n, ai: SET.ai, hot: hot, names: names, teams: SET.n === 4 && !!SET.teams, map: SET.map, keep: SET.keep }; startGame(UI.lastOpts);
  } }));
  c.appendChild(h('button.btn.alt', { type: 'button', id: 'backB', text: 'Back', onclick: showTitle }));
  st.appendChild(c);
}

function estateSvg(no, w, keep) {   /* one estate as a small drawn map; keep = show numbers and mark this start keep (big view) */
  var M = VB.MAPS[no - 1], S = (w - 4) / (7 * 1.732), H = S * 11.2, big = keep != null, out = '';
  M.CELLS.forEach(function (c) {
    var xy = cellXY(c, S, w, H), pts = [30, 90, 150, 210, 270, 330].map(function (a) { a *= Math.PI / 180; return (xy.x + S * Math.cos(a)).toFixed(1) + ',' + (xy.y + S * Math.sin(a)).toFixed(1); }).join(' ');
    out += '<polygon points="' + pts + '" fill="' + VB.COLHEX[c.col] + '" stroke="#f4ecd8" stroke-width="' + (big ? 1 : .5) + '"' + (big && c.col === 'castle' ? ' data-keep="' + c.i + '" style="cursor:pointer"' : '') + '/>';
    if (big) out += '<text x="' + xy.x.toFixed(1) + '" y="' + (xy.y + 6).toFixed(1) + '" text-anchor="middle" font-size="16" font-weight="800" pointer-events="none" fill="' + (/castle|ship|mine/.test(c.col) ? '#fff' : '#2a2014') + '">' + c.num + '</text>';
    if (big && c.i === keep) out += '<circle cx="' + xy.x.toFixed(1) + '" cy="' + xy.y.toFixed(1) + '" r="' + (S * .72).toFixed(1) + '" fill="none" stroke="#ffd23a" stroke-width="4" pointer-events="none"/>';
  });
  return '<svg width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H + '" aria-hidden="true">' + out + '</svg>';
}
function showEstates() {   /* the nine estates of the box: pick one, then the dark green space to start from */
  var st = $('#start'); st.innerHTML = ''; var c = h('div.tcard.estc'), M = VB.MAPS[SET.map - 1], keep = SET.keep == null ? M.HOME : SET.keep, ph = innerWidth < 600, w = ph ? 258 : 330;
  c.appendChild(h('h1', { text: 'Estate ' + SET.map }));
  var big = h('div.estbig', { html: estateSvg(SET.map, w, keep) }); c.appendChild(big);
  big.addEventListener('click', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-keep'); if (k != null) { SET.keep = +k; showEstates(); } });
  c.appendChild(h('p.tip', { text: 'The ring is your start keep. Tap another dark green space to start there.' + (SET.map === 1 ? ' On this one everybody starts alike.' : SET.map === 8 ? ' Many players find this estate the strongest.' : '') }));
  var g = h('div.estgrid'); c.appendChild(g);
  VB.MAPS.forEach(function (m) { g.appendChild(h('button' + (m.no === SET.map ? '.on' : ''), { type: 'button', 'aria-label': 'Estate ' + m.no, 'aria-pressed': m.no === SET.map ? 'true' : 'false', html: estateSvg(m.no, ph ? 62 : 78) + '<b>' + m.no + '</b>', onclick: function () { SET.map = m.no; SET.keep = null; showEstates(); } })); });
  c.appendChild(h('button.btn.big', { type: 'button', id: 'estOk', text: 'Take this estate', onclick: showSetup }));
  st.appendChild(c);
}

/* ---------------- rules / scores / menu drawers ---------------- */
var RULES_HTML = '<div class="rules"><h3>How a turn works</h3><ol class="howturn">' +
  '<li>You roll two dice. Each die does one thing.</li>' +
  '<li><b>Take</b>: at the market, tap a tile on the stall with your die\'s number.</li>' +
  '<li><b>Build</b>: tap a stored tile, then a lit space.</li>' +
  '<li>The space must match the tile colour and a die.</li>' +
  '<li>It must also touch land you already built.</li>' +
  '<li>No match? Drag a worker onto a die: one up or down.</li>' +
  '<li>Both dice used? Tap End turn.</li></ol>' +
  '<p>You can also drag dice, tiles and workers. Two fingers zoom the estate.</p>' +
  '<h3>Other things a die can do</h3>' +
  '<ul><li><b>Sell</b>: a die sells all your goods with its number. You get points and 1 silver.</li>' +
  '<li><b>Hire</b>: swap any die for 2 workers.</li>' +
  '<li><b>Back lane</b>: once a turn, buy a tile there for 2 silver. No die needed.</li></ul>' +
  '<p>6 and 1 touch. A worker can turn a 6 into a 1.</p>' +
  '<h3>Tiles</h3><ul><li><b>Keep</b> (dark green): one free action, any number.</li><li><b>Mine</b> (grey): 1 silver after every season.</li>' +
  '<li><b>Lore</b> (yellow): changes one rule for you, all game, or gives points at the end. There are 26, all different.</li>' +
  '<li><b>Buildings</b> (tan): work as soon as you build them. No two the same inside one outline. The <b>Moot Hall</b> lets you build again straight away.</li>' +
  '<li><b>Pasture</b> (light green): points for every animal of that kind nearby.</li>' +
  '<li><b>Barge</b> (blue): take one stall\'s goods. Move up the track.</li></ul>' +
  '<h3>Points</h3><p>The light outlines on your estate mark regions. Fill every space in one to score it. Bigger regions pay more: 1 space pays 1, 8 spaces pay 36.</p><p>Season 1 adds 10 extra. Later seasons add 8, 6, 4, 2.</p>' +
  '<p>First to fill every space of one colour gets 5 to 7 points. Second gets 2 to 4.</p>' +
  '<h3>The market</h3><p>Every stall space has a fixed tile colour. Each season the same colours come back: an empty space shows what comes there.</p><p>With 3 players stall 6 offers a Keep in seasons 1, 3 and 5, and a Mine in seasons 2 and 4.</p>' +
  '<p>Each round the white die puts new goods on its stall. You hold at most 3 kinds: a fourth stays on the stall.</p><p>Storage holds 3 tiles. When it is full, throw an older one away to make room.</p>' +
  '<h3>Estates</h3><p>There are nine. Number 1 is the first-game estate: everybody plays it and starts in the middle. Choose another before the game, and the dark green space you start from.</p>' +
  '<p>At the end: +1 per silver, +1 per unsold crate, +1 per 2 workers, plus lore. Most points wins. A tie goes to the emptier estate.</p>' +
  '<h3>Solo and teams</h3>' +
  '<p><b>Solo</b>: 25 rounds. You win only if you build all 37 spaces. <b>Teams</b> (4 players): partners share silver, workers and goods.</p>' +
  '<h3>What is ours</h3><p>All names, words and pictures. Also which 6 of the 26 lore tiles lie only in the back lane, and how many animals each pasture tile shows (2, 3 or 4).</p></div>';
function drawers() {
  var r = h('div', { html: RULES_HTML }); GX.drawer('rulesd', 'How to play', r);
  var tr = h('button.btn.alt', { type: 'button', text: 'Play the lesson game', style: 'margin-top:8px', onclick: function () { GX.close(); tutStart(); } }); r.appendChild(tr);
  GX.drawer('scored', 'Scores', h('div', { id: 'scorebody' }));
  GX.drawer('seatd', 'Estate', h('div', { id: 'seatbody' }), true);
  try {
    GX.settings({
      id: 'setd', title: 'Menu',
      game: function (S) {
        S.appendChild(GX.row('This game', [
          h('button.btn.alt', { type: 'button', id: 'hintM', text: UI.hintsOn ? 'Hints: on' : 'Hints: off', onclick: hintToggle }),
          h('button.btn.alt', { type: 'button', text: 'Rules', onclick: function () { GX.show('rulesd'); } }),
          h('button.btn.alt', { type: 'button', id: 'lessM', text: 'Lessons', onclick: function (e) { var b = e.currentTarget; if (G && !G.over && !b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Leave this game? Tap again'; return; } GX.close(); tutStart(); } }),
          h('button.btn.alt', { type: 'button', text: 'Restart', onclick: function () { GX.close(); if (UI.camp && GXC.active()) { var d = GXC.active(); startChapter(d); } else startGame(UI.lastOpts || {}); } }),
          h('button.btn.alt', { type: 'button', text: 'Title', onclick: function () { GX.close(); showTitle(); } })]));
      },
      sound: function (S) {
        S.appendChild(GX.row('Sound', GX.onoff(!UI.mute, function (v) { UI.mute = !v; try { localStorage.setItem('vob_mute', UI.mute ? '1' : '0'); } catch (e) { } musSync(); })));
        S.appendChild(GX.row('Music', [GX.onoff(UI.music, function (v) { UI.music = v; try { localStorage.setItem('vob_music', v ? '1' : '0'); } catch (e) { } musSync(); }), h('button.btn.alt', { type: 'button', text: 'Songs', onclick: function () { try { GXMUS.open(); } catch (e) { } } })], (window.VB_MUSIC || []).length ? null : 'Songs come in a later update.'));
      },
      speed: function (S) { S.appendChild(GX.row('Rival steps', GX.seg([['calm', 'Calm'], ['fast', 'Fast'], ['wait', 'Wait for my tap']], UI.speed, function (v) { UI.speed = v; try { localStorage.setItem('vob_speed', v); } catch (e) { } }, 'Rival steps'), 'The rival moves by itself, or waits for your tap after each move. A tap hurries.')); },
      help: function (S) { try { var w = h('div'); w.innerHTML = GXH.settingsHTML({ rowClass: 'mrow', btnClass: 'btn alt' }); while (w.firstChild) S.appendChild(w.firstChild); } catch (e) { } },
      about: { name: 'Vale of Banners', version: '1.0', text: 'A dice and tiles estate game. Temporary tile icons: game-icons.net (Delapouite, Lorc, Skoll, Willdabeast), CC BY 3.0.' }
    });
  } catch (e) { console.error(e); }
}

/* ---------------- help (coach bubbles + bulb) ---------------- */
function helpPhase() { var t = pend(); if (t) return 'p-' + t.t; if (UI.sel != null) return 'build'; var p = G.P[VB.actor(G)]; return p.used[0] && p.used[1] ? 'end' : 'dice'; }
function helpInit() {
  try {
    GXH.init({ game: 'vale-of-banners', defaultOn: true, avoid: '#acts button,.glow,.och', steps: {
      'p-castle': { target: function () { return $('#mk'); }, title: 'Free action', text: 'Your keep gives a free action. Any number works.' },
      'p-hall': { target: function () { return $('#store'); }, title: 'Build again', text: 'Moot Hall: build another stored tile now.' },
      'p-ship': { target: function () { return $('#mk'); }, title: 'Barge', text: 'Load all goods from one stall.' }
    }, rules: [{ title: 'Dice', text: 'A die can take, build, sell or hire.' }, { title: 'Regions', text: 'Fill an outlined region. Early pays more.' }] });
    GXH.bulb({ el: '#bulbbtn', suggest: function () {
      if (!myTurn()) return null; var m = hardMove(); if (!m) return null;
      var tgt = m.k === 'take' || m.k === 'grab' ? $('#mt-' + m.v + '-' + m.slot) : m.k === 'place' ? $('#st-' + m.s) : m.k === 'sell' ? $('#gd-' + m.v) : m.k === 'buy' ? $('#' + buyId(m)) : m.k === 'end' ? $('#endB') : m.k === 'workers' ? $('#wk' + m.die) || $('#die-' + m.die) : $('#acts');
      return { target: tgt || $('#dock'), why: starWhy(m) || VB.why(G, m) };
    }, rulesFor: helpPhase });
  } catch (e) { console.error(e); }
}

/* ---------------- lessons: the old dimming first game is retired; Learn to play opens the scenario lessons (lessons.js) ---------------- */
function tutDone() { try { var b = JSON.parse(localStorage.getItem('gxst-vale-of-banners') || '{}').best || {}; return Object.keys(b).length >= 10; } catch (e) { return false; } }
function tutStart() { if (window.VBLESSONS) VBLESSONS.open(); }

/* ---------------- Story (gx-campaign) ---------------- */
function storyOpen() { $('#start').hidden = true; try { GXC.open(); } catch (e) { console.error(e); showTitle(); } }
function startChapter(def) {
  var tw = def.twist, bonus = {}, setup = def.setup || {}, o = def.opponent || {};
  if (tw) {
    if (tw.id === 'boss-silver') bonus[1] = { silver: tw.param || 0 };
    if (tw.id === 'boss-workers') bonus[1] = { workers: tw.param || 0 };
    if (tw.id === 'boss-vp') bonus[1] = { vp: tw.param || 0 };
    if (tw.id === 'boss-first') bonus[1] = { first: true };
    if (tw.id === 'you-workers') bonus[0] = { workers: -(tw.param || 1) };
  }
  var n = setup.players || 2, names = {}; for (var i = 1; i < n; i++) names[i] = i === 1 ? o.name : VB.SEATNAME[i];
  UI.lastOpts = { n: n, phases: setup.phases || 5, ai: o.aiLevel || 'normal', style: o.aiStyle || null, names: names, bonus: bonus, noBlack: tw && tw.id === 'no-black', mode: 'story', hints: !!def.hints, map: setup.map || 1, sameMap: true };
  startGame(UI.lastOpts);
}
function metrics(G) {
  var p = G.P[0], best = 0; G.P.forEach(function (q, i) { if (i) best = Math.max(best, q.vp); });
  return { won: G.winner === 0, score: p.vp, margin: p.vp - best, regions: p.stat.regions, land: VB.estateFilled(p), sales: p.stat.sales, chain: p.stat.chain, silver: p.silver, winSales: G.winner === 0 ? p.stat.sales : 0, winChain: G.winner === 0 ? p.stat.chain : 0 };
}
function testOk(t, M) { if (!t) return true; var v = M[t.k], op = t.op || '>=', x = t.v; if (x == null) return !!v; return op === '>=' ? v >= x : op === '<=' ? v <= x : op === '>' ? v > x : op === '<' ? v < x : v === x; }

/* live chapter goals: chips in the dock title row (Story only), with counters */
var GSHORT = { won: 'Win', sales: 'Sold', land: 'Built', score: 'Score', chain: 'Chain', regions: 'Regions', margin: 'Lead', winSales: 'Sold', winChain: 'Chain' };
function goalChips() {
  var d = null; try { d = UI.camp && GXC.active(); } catch (e) { } if (!d || !G) return null;
  var M = metrics(G), wrap = h('span.gchips', { 'aria-label': 'Chapter goals' });
  d.stars.forEach(function (s, i) {
    var t = s.test, cur = M[t.k], ok = testOk(t, M), lab = GSHORT[t.k] || 'Goal', txt;
    if (t.k === 'won') txt = ok ? 'Winning' : 'Behind'; else { txt = lab + ' ' + Math.max(cur, t.k === 'margin' ? -99 : 0) + '/' + t.v; if (t.k === 'winSales' || t.k === 'winChain') { M = metrics(G); txt = lab + ' ' + (t.k === 'winSales' ? M.sales : M.chain) + '/' + t.v + ' + win'; } }
    var okNow = (t.k === 'winSales' || t.k === 'winChain') ? (M[t.k === 'winSales' ? 'sales' : 'chain'] >= t.v && M.margin > 0) : ok;
    wrap.appendChild(h('span.gchip' + (okNow ? '.ok' : '') + (i === 0 ? '.main' : ''), { title: (i === 0 ? 'Chapter goal: ' : 'Star goal: ') + s.text, text: (okNow ? '✓ ' : (i === 0 ? '◆ ' : '☆ ')) + txt }));
  });
  return wrap;
}
function storyInit() {
  try {
    GXC.init({
      game: 'vale-of-banners', data: window.CAMPAIGN, startChapter: startChapter,
      isWon: function (G, def) { var M = metrics(G), g = def.goal || {}; var base = g.winNotNeeded ? true : M.won;
        /* ONE rule for every chapter: you must win the game AND meet the chapter goal (= first star) */
        if (g.type === 'score') return M.won && M.score >= g.value; if (g.type === 'margin') return M.won && M.margin >= g.value;
        return M.won && testOk(def.stars[0].test, M); },
      metrics: metrics,
      portrait: function (who) { var st = String(who || ''); if (st.indexOf('portrait-') !== 0 && st.indexOf('boss-') !== 0) st = 'portrait-' + st; return ART.img[st] ? 'media/' + st + '.webp' : null; },
      onExit: function () { showTitle(); },
      scores: function (G) { return G.P.map(function (p) { return p.vp; }); },
      seats: function (G) { return G.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.human ? null : s.ai }; }); },
      headButtons: function () { var b = document.createElement('button'); b.type = 'button'; b.className = 'gxc-ib'; b.textContent = 'Tutorial'; b.addEventListener('click', function () { GXC.close(); tutStart(); }); return [b]; }
    });
  } catch (e) { console.error(e); }
}

/* ---------------- boot ---------------- */
function boot() {
  GX.init({ key: 'vob' });
  drawers(); helpInit(); storyInit(); musicInit(); feelInit();
  var ht = $('#hintT'); if (ht) ht.addEventListener('click', hintToggle); hintSync();
  setInterval(function () { if (G && UI.mode === 'tutorial') { try { tutStarPaint(); } catch (e) { } } }, 250);   /* steps change without a render */
  GX.onResize(function () { if (G) render(); });
  addEventListener('resize', function () { if (G) render(); });
  try { artLoad(); } catch (e) { }
  /* Story map: a tap on any chapter or head button always answers (locked chapters say why) */
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.gxc-node,.gxc-ib'); if (!n) return;
    var lab = n.getAttribute('aria-label') || n.textContent || ''; n.setAttribute('data-tapped', '1');
    setTimeout(function () { var m = [].slice.call(document.querySelectorAll('.gxc-node,.gxc-ib')).filter(function (x) { return x.getAttribute('aria-label') === lab || x.textContent === n.textContent; })[0]; if (m) m.setAttribute('data-tapped', String(Date.now() % 100000)); }, 80);
    setTimeout(function () { toast(/lock/i.test(lab) || n.disabled || n.classList.contains('locked') ? 'Win the previous chapter to open this one' : lab.split(',')[0].trim()); }, 30);
  }, true);
  document.addEventListener('pointerdown', function () { try { GA.unlock(); } catch (e) { } musSync(); }, { once: true });
  document.addEventListener('click', function (e) {   /* not my move: a tap anywhere on the table goes on, and never opens a piece */
    var t = e.target; if (!G || !$('#start').hidden || tvOpen() || !(UI.gate || !G.over && !isHuman(VB.actor(G)))) return;
    if (!t.closest || !t.closest('.gx-main') || t.closest('#skipTurnB')) return;
    e.stopPropagation(); e.preventDefault(); if (UI.gate && Date.now() - UI.gate.at > 250) gateOff();
  }, true);
  $('#barchips').addEventListener('click', function (e) { var c = e.target.closest('.och'), s = c && +c.getAttribute('data-seat'); if (c && G && s !== UI.view) { e.stopPropagation(); showSeat(s); } }, true);   /* a rival's score opens the rival's estate */
  if (window.GXS && GXS.on) return;   /* a scenario builds its own state */
  G = null; showTitle();
  if (!tutDone() && !hasSave()) { try { var st = GXT.status('vale-of-banners'); if (!st.seen) { $('#tutB') && $('#tutB').classList.add('glow'); } } catch (e) { } }
}
UI.forceEnd = function () { VB.forceEnd(G); render(); gameOver(); };
UI.redraw = function () { if (G) render(); };
window.startGame = startGame; window.showResult = showResult;
boot();
