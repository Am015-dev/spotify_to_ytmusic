/* Vale of Banners page: one table (DESIGN-TURN.md). The dice are the turn: a die in the hand lights everything it can do, a touch on a lit thing does it.
   Title, quick game, Story (gx-campaign), first game (first.js), lessons (lessons.js), windows, rival's turn step by step, result. */
var G = null;
var UI = { sel: null, die: null, look: null, busy: false, mode: 'quick', mute: false, music: true, fast: false, view: 0, chain: 0, lastHuman: -1, aiT: 0, camp: false, first: null };
var $ = function (s, r) { return (r || document).querySelector(s); };
function h(tag, attrs, kids) {
  var p = tag.split('.'), e = document.createElement(p[0] || 'div'); if (p.length > 1) e.className = p.slice(1).join(' ');
  if (attrs) for (var k in attrs) { if (attrs[k] == null) continue; if (k === 'text') e.textContent = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
  (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return e;
}
try { UI.mute = localStorage.getItem('vob_mute') === '1'; UI.music = localStorage.getItem('vob_music') !== '0'; } catch (e) { }
var QS = new URLSearchParams(location.search); if (QS.get('fast') === '1') UI.fast = true;

/* ---------------- sound: tiny synth, mute-able ---------------- */
var SND = { ctx: null };
function sfx(kind) {
  if (UI.mute || UI.fast) return;
  try {
    if (!SND.ctx) SND.ctx = new (window.AudioContext || window.webkitAudioContext)();
    var up = Math.min(6, UI.chain || 1), c = SND.ctx, t = c.currentTime, seq = { take: [[520, .07]], place: [[330, .06], [494, .09]], score: [[523, .08], [659, .08], [784, .14]], dice: [[200, .04], [260, .04], [180, .05]], chain: [[494 * Math.pow(1.122, up), .07], [622 * Math.pow(1.122, up), .07], [740 * Math.pow(1.122, up), .14]], big: [[523, .1], [659, .1], [784, .1], [1047, .3]], sell: [[700, .06], [940, .1]], coin: [[1175, .05], [1568, .12]], fire: [[180, .1], [240, .12], [420, .2]], boat: [[196, .16], [247, .2]], page: [[880, .05], [660, .08]], end: [[392, .1]], bad: [[150, .15]] }[kind] || [[440, .05]];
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

/* ---------------- pieces ---------------- */
var GCOL = ['', '#f7f4ec', '#f6dc92', '#f3c27e', '#f0b0a0', '#c7dbf2', '#e6e6e6'];
function tlabel(t) { return !t ? '' : t.t === 'know' ? 'Lore' : VB.tileName(t); }   /* one name per tile everywhere: label, card, line, log */
function aName(t) { var n = t.t === 'know' ? 'Lore tile' : VB.tileName(t); return /^\d/.test(n) ? n : (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; }
var TERRAIN = { castle: 'tile-keep-v2', mine: 'tile-mine-v2', ship: 'tile-barge-v2', know: 'tile-know-k3', pas: 'tile-pas-sheep-2', bld: 'tile-bld-hall-v2' };
/* what a tile gives the moment it is built: on its label in the market, in the line and in its card */
var GIVES = { castle: 'free die', mine: 'silver each season', ship: 'loads a stall', pas: 'animals score', know: 'a rule for you', hall: 'build one more', hoist: 'any building', pale: 'white die now', way: 'any colour', wild: 'any colour', dbl: 'two trees', carp: 'take a building', chapel: 'take ' + ['castle', 'mine', 'know'].map(VB.colWord).join('/'), mkt: 'take ' + ['ship', 'pas'].map(VB.colWord).join('/'), inn: '4 workers', mint: '2 silver', tower: '4 points', store: 'sell one kind' };
/* the 26 lore tiles in three or four words, so two of them can be told apart in the market */
var LGIVES = { stackTop: 'level: you are first', buyWk: '1 silver: 2 workers', 'end:pale': '4 a Pale Hall', dupBld: 'same building twice', mineWk: 'mines give workers', saleSil: '2 silver a sale', saleWk: 'worker a sale', ship2: 'loads two stalls', buyAny: 'silver buys anywhere', pasVP: '+1 a herd', wk2: 'workers move 2', 'place:bld': '\u00b11 building a house', 'place:ship': '\u00b11 barge, pasture', 'place:castle': '\u00b11 keep, mine, lore', take1: '\u00b11 when taking', wkSil: 'hire: 1 silver', wk4: 'hire 4 workers', 'end:kinds': '3 a kind sold', 'end:beast': '4 a kind of animal', 'end:sold': '1 a crate sold', 'end:colour': '2 a colour bonus' };
function gives(t) {
  if (t.t === 'know') { var e = VB.KNOWBY[t.k].e; return LGIVES[e] || (VB.BLD[e.slice(4)] ? '4 a ' + VB.BLD[e.slice(4)].name : GIVES.know); }
  return (t.t === 'bld' ? GIVES[t.k] : GIVES[t.t]) || '';
}
function picUrl(stem) { return 'url(' + (window.gxExp && gxExp(stem) || 'media/' + stem + '.webp') + ')'; }   /* a painted exp-<box>-<stem>.webp wins over our drawing */
function hexEl(t, opt) {
  opt = opt || {}; var col = t ? VB.COLHEX[t.t] || (t.t === 'dbl' ? '#7fa04a' : '#f4ecd8') : (opt.col ? VB.COLHEX[opt.col] : '#ccc');
  var e = h('div.hx', { style: 'background-color:' + col + (opt.size ? ';--hex:' + opt.size + 'px' : '') });
  if (t) {
    var stem = VB.tileStem(t); e.setAttribute('data-art', stem);
    if (ART.img[stem]) { e.style.backgroundImage = picUrl(stem); e.classList.add('hasart'); }
    if (t.t === 'pas') e.appendChild(h('span.nn', { text: '×' + t.n })); if (t.t === 'dbl') { e.innerHTML = ''; e.style.backgroundImage = 'none'; e.appendChild(pairEl(t, Math.round((opt.size || 46) * .52))); } if (t.crest) e.appendChild(crestEl(t.crest, 0));
  } else if (opt.col && TERRAIN[opt.col] && ART.img[TERRAIN[opt.col]]) {   /* empty space: the tile art as a faint printed texture */
    e.appendChild(h('span.ter', { 'aria-hidden': 'true', style: 'background-image:url(media/' + TERRAIN[opt.col] + '.webp)' })); e.classList.add('terr');
  }
  return e;
}
function crateEl(g) {   /* goods are one round token everywhere: picture + number */
  var e = h('span.crate', { title: VB.GOODS[g], 'data-g': g, style: 'background-color:' + GCOL[g] }, [h('b', { text: g })]);
  if (ART.img['goods-' + g]) { e.style.backgroundImage = 'url(media/goods-' + g + '.webp)'; e.classList.add('pic'); } return e;
}
function miniDie(v, s, used) { return h('i.md' + (used ? '.used' : ''), { style: '--sc:' + VB.SEATCOL[s], text: String(v) }); }

/* ---------------- the one line ---------------- */
function readMs(txt) { return 4000 + 100 * String(txt || '').split(/\s+/).length; }   /* owner: a message stays 4 s + 1 s per 10 words */
function toast(msg, ms) {   /* in a game the one line says it; on the title and the Story map a small note at the bottom does */
  var map = document.querySelector('.gxc-node'); if (G && !G.over && $('#start').hidden && !(map && map.offsetParent)) return lineSay(msg, ms);
  var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, Math.max(ms || 0, readMs(msg)));
}
function toastOff() { clearTimeout(toast.t); $('#toast').classList.remove('on'); }
function lineSet(t) { var e = $('#say'); if (e) e.textContent = t; }
function lineSay(msg, ms) {   /* a note in the one line for a readable time, then the turn's line again */
  UI.note = msg; lineSet(msg); $('#prompt').classList.add('note'); clearTimeout(lineSay.t);
  lineSay.t = setTimeout(function () { noteOff(); if (G) lineSet(promptText()); if (G && UI.first) FG.point(); }, Math.max(ms || 0, readMs(msg)));
}
function noteOff() { if (!UI.note) return; UI.note = null; clearTimeout(lineSay.t); $('#prompt').classList.remove('note'); }
function setCap(msg) { UI.cap = msg; noteOff(); lineSet(msg); }   /* what is happening now */

/* ---- one step at a time: each rival step (and each new round) rests, a tap hurries it ---- */
var REST = { calm: 1500, fast: 700, wait: 0 };
try { UI.speed = localStorage.getItem('vob_speed'); } catch (e) { }
if (!(UI.speed in REST)) UI.speed = 'calm';
function lesson() { return UI.mode === 'lesson'; }
function still() { return UI.fast || !!QS.get('scn'); }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function hold(ms) { return wait(still() ? 0 : UI.quick ? Math.min(ms, 120) : ms); }
function gateOff() { var g = UI.gate; UI.gate = null; document.body.classList.remove('gated'); if (g) { clearTimeout(g.t); g.go(); } }
function tapOn(stop, ms) {   /* rests, then goes on by itself (a tap hurries). "Wait for my tap" and stop=true need the tap; "Skip to my turn" passes */
  if (still() || UI.quick && !stop) return hold(120);
  var wt = stop || UI.speed === 'wait';
  return new Promise(function (go) { UI.gate = { go: go, at: Date.now() }; if (wt) document.body.classList.add('gated'); else UI.gate.t = setTimeout(gateOff, Math.max(ms || 0, REST[UI.speed])); });
}
function ring(ids) { UI.ring = ids; ids.forEach(function (id) { var e = id && document.getElementById(id); if (e) e.classList.add('aipick'); }); }
function tell(msg, ids, stop) { UI.across = null; UI.cap = msg; UI.ring = ids || null; render(); return tapOn(stop, UI.speed === 'calm' ? 220 * msg.split(' ').length : 0); }

/* ---------------- the rival's turn ---------------- */
function describe(m, s) {
  var n = G.seats[s].name, p = G.P[s], w = m.w ? ', using ' + m.w + ' worker' + (m.w > 1 ? 's' : '') : '', x = m.die === 'x', tp = pend(), free = { castle: ', free from the ' + VB.colWord('castle'), hall: ', free from the ' + VB.BLD.hall.name, store: ', free from the ' + VB.BLD.store.name }[tp && tp.t] || ' for free';
  var bd = boxDescribe(m, n, s); if (bd) return bd;
  if (m.k === 'take' || m.k === 'grab') return n + ' takes ' + aName(G.depots[m.v][m.slot]) + ' from stall ' + m.v + (x || m.k === 'grab' ? free : w);
  if (m.k === 'buy') return n + ' buys ' + aName(VB.buyTile(G, m)) + (m.v ? ' from stall ' + m.v : '') + ' for ' + VB.blackCost(p) + ' silver';
  if (m.k === 'place') return n + ' builds ' + aName(p.store[m.s]) + (x ? free : ' on a ' + VB.mapOf(p).CELLS[m.cell].num + w);
  if (m.k === 'sell') return n + ' sells ' + p.goods[m.v] + ' ' + VB.GOODS[m.v] + (x ? free : ' with a ' + m.v + w);
  if (m.k === 'workers') return n + ' hires workers' + (x ? free : ' with a ' + p.dice[m.die]);
  if (m.k === 'ship') return n + ' loads the goods from stall ' + m.v;
  if (m.k === 'discard') return n + ' throws away ' + aName(p.store[m.s]);
  if (m.k === 'skip') return n + ' skips the free action';
  return n + ' ends the turn';
}
function far(s) { return sideOn() && s !== UI.view; }   /* laptop: the rival's things lie on his own table at the side, with an x before the id */
function pid(s, base) { return (far(s) ? 'x' : '') + base; }
function buyId(m) { return m.v ? 'mt-' + m.v + '-' + m.slot : /^o/.test(m.slot) ? 'os-' + m.slot.slice(1) : 'bl-' + m.slot; }   /* a stall (Market Pass) or the back lane */
function moveIds(m, s) {   /* the pieces a move touches: the die, the thing, where it goes */
  if (s == null) s = VB.actor(G); var P = function (b) { return pid(s, b); }, d = typeof m.die === 'number' ? P('die-' + m.die) : null;
  return m.k === 'take' || m.k === 'grab' ? [d, 'mt-' + m.v + '-' + m.slot] : m.k === 'buy' ? [buyId(m), P('r-silver')] : m.k === 'place' ? [d, P('st-' + m.s), P('ec-' + m.cell)] : m.k === 'sell' ? [d, P('gd-' + m.v)] : m.k === 'ship' ? ['gs-' + m.v] : m.k === 'discard' ? [P('st-' + m.s)] : m.k === 'otake' ? [d, 'or-' + m.slot] : m.k === 'oplace' ? [d, P('st-' + m.s)] : m.k === 'lay' ? [m.v ? 'mt-' + m.v + '-' + m.slot : 'bl-' + m.slot, P('ec-' + m.cell)] : m.k === 'lane' || m.k === 'swap' ? [buyId(m)] : m.k === 'crest' ? ['cr-' + m.id] : [d];
}
function aiPlay(m) {   /* point at it, move it, say it; doMove then lets it rest */
  var s = VB.actor(G), g0 = G;
  if (!UI.replay && !lesson()) { UI.rv = UI.rv || { before: JSON.stringify(G), moves: [] }; UI.rv.moves.push({ m: m, s: s }); }
  if (m.k === 'end' || m.k === 'skip') return doMove(m);
  var first = UI.across !== s; UI.busy = true; UI.across = s; UI.look = m.k === 'take' || m.k === 'grab' || m.k === 'buy' && m.v ? m.v : m.k === 'buy' ? 's' : null; UI.cap = first && !G.P[s].stew ? G.seats[s].name + ' has a ' + rolled(G.P[s]) + '.' : describe(m, s) + '.'; render();
  return (first && !G.P[s].stew ? rollTray(s) : Promise.resolve()).then(function () { if (G !== g0) return; setCap(describe(m, s) + '.'); ring(moveIds(m)); return hold(UI.speed === 'fast' ? 400 : 800); })
    .then(function () { if (G !== g0 || VB.actor(G) !== s) return; UI.busy = false; return doMove(m); });
}
/* after his turn: what he changed stays marked with one summary line until my first move; Show again replays it */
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
    var built = (cells[who[0]] || []).map(function (c) { return aName(G.P[who[0]].estate[c]); })[0] || 'a tile';
    var did = [n.take && 'took ' + n.take + (n.take > 1 ? ' tiles' : ' tile'), n.place && 'built ' + (n.place > 1 ? n.place + ' tiles' : built), n.sell && 'sold goods', n.ship && 'loaded goods', n.workers && 'hired workers'].filter(Boolean).slice(0, 3);
    line = G.seats[who[0]].name + ' ' + (did.join(', ') || 'passed') + (gain[who[0]] ? ': +' + gain[who[0]] + (gain[who[0]] === 1 ? ' point.' : ' points.') : '.');
  }
  return { before: rv.before, moves: rv.moves, ids: ids, cells: cells, gain: gain, line: line };
}
function markLast() {
  var L0 = UI.last; if (!L0 || UI.busy) return;
  L0.ids.forEach(function (id) { var e = document.querySelector('#' + id + ', [data-m="' + id + '"]'); if (e) e.classList.add('rvm'); });
}
function replay() {   /* his moves once more on a copy of the table; the live game comes back untouched */
  var L0 = UI.last; if (!L0 || UI.replay || !myTurn()) return;
  var keep = UI.replay = { g: G, ui: {} };
  ['evs', 'bump', 'chain', 'lastCell', 'die', 'sel', 'look', 'moveSeq'].forEach(function (k) { keep.ui[k] = UI[k]; });
  closeTile(); UI.die = UI.sel = UI.look = null; UI.across = null; UI.bump = {}; G = JSON.parse(L0.before);
  L0.moves.reduce(function (pr, x) { return pr.then(function () {
    if (UI.replay !== keep) return;
    if (x.m.k === 'end') { VB.performMove(G, x.m); return; }
    return aiPlay(x.m);
  }); }, Promise.resolve()).then(function () { if (UI.replay === keep) { replayOff(); render(); } });
}
function replayOff() {
  var k = UI.replay; if (!k) return;
  G = k.g; Object.assign(UI, k.ui); UI.moveSeq = (UI.moveSeq || 0) + 1; UI.replay = null; UI.busy = UI.quick = false; UI.across = null; UI.vpHold = null; UI.ring = null; UI.cap = ''; gateOff(); popsOff();
}

/* ---------------- points by source ---------------- */
var SRC_LBL = { region: 'full fields', colour: 'colour bonus', animals: 'animals', goods: 'goods sold', tower: 'beacons', gift: 'rule of this stop', lore: 'lore', other: 'mines and lore', road: 'road rewards', stones: 'boundary stones', stonebonus: 'all three stones', terrace: 'terraces', card: 'its cards', bought: 'bought points', fetch: 'keeps fetched', e_crest: 'crests', e_trees: 'orchard', e_reserve: 'its reserve', e_cards: 'open cards', e_silver: 'silver left', e_goods: 'crates left', e_workers: 'workers left', e_lore: 'end lore', end: 'end count' };
var SRC_ORDER = ['region', 'colour', 'animals', 'goods', 'tower', 'gift', 'road', 'stones', 'stonebonus', 'terrace', 'card', 'bought', 'lore', 'other', 'e_silver', 'e_goods', 'e_workers', 'e_lore', 'e_crest', 'e_trees', 'e_reserve', 'e_cards', 'end'];
var WHY = { region: 'field closed', colour: 'colour finished', animals: 'animals', goods: 'goods sold', tower: 'beacon', lore: 'lore', road: 'road', stones: 'stones joined', stonebonus: 'all three stones', terrace: 'terrace', card: 'card full', bought: 'bought' };
function pl(n, a) { return n + ' ' + a + (n === 1 ? '' : 's'); }
function srcAdd(s, why, n) { G.src = G.src || {}; var o = G.src[s] = G.src[s] || {}; o[why] = (o[why] || 0) + n; }
function srcOf(s) {   /* the plan, the season card and the result all read this, so they always agree */
  var o = Object.assign({}, (G.src && G.src[s]) || {}), sum = 0; for (var k in o) sum += o[k];
  var p = G.P[s], rest = p.vp - sum;
  if (G.over && p.end && rest > 0) { [['e_silver', 'silver'], ['e_goods', 'goods'], ['e_workers', 'workers'], ['e_lore', 'lore'], ['e_crest', 'crest'], ['e_trees', 'trees'], ['e_reserve', 'reserve'], ['e_cards', 'cards']].forEach(function (x) { var n = Math.min(rest, p.end[x[1]] || 0); if (n > 0) { o[x[0]] = n; rest -= n; } }); }
  if (rest > 0) o[G.over ? 'end' : 'other'] = (o[G.over ? 'end' : 'other'] || 0) + rest; return o;
}
function countUp(tb) {   /* totals tick up from 0 so the result lands as a beat (instant with fast / reduced motion) */
  if (UI.fast || document.documentElement.classList.contains('gx-reduce')) return;
  [].slice.call(tb.querySelectorAll('tr.tot td:not(:first-child)')).forEach(function (td) { var n = +td.textContent, t0 = Date.now(); td.textContent = '0'; (function f() { var k = Math.min(1, (Date.now() - t0) / 900); td.textContent = String(Math.round(n * k)); if (k < 1) requestAnimationFrame(f); })(); });
}

/* ---------------- whose turn, what is in my hand, what it lights ---------------- */
function nRounds() { return G.nRounds || 5; }
function shownSeat() { return G.over || UI.across == null || sideOn() ? UI.view : UI.across; }   /* whose table lies in front of me */
function dockSeat() { return G.P[shownSeat()]; }
function me() { return G.P[UI.view]; }
function isHuman(s) { return G.seats[s] && G.seats[s].human; }
function myTurn() { return G && !G.over && isHuman(VB.actor(G)) && !UI.busy && !tvOpen(); }
function tvOpen() { return !$('#tv').hidden; }
function rolled(p) { return p.dice[0] + ' and a ' + p.dice[1]; }
function rivalNow() { try { return !!G && !G.over && !isHuman(VB.actor(G)); } catch (e) { return false; } }
function animMs(x) { if (UI.fast) return 0; var k = rivalNow() && UI.quick ? 0.15 : 1; try { return Math.round(GX.animMs(x) * k); } catch (e) { return Math.round(x * k); } }
function save() { try { if (UI.first) return FG.save(); if (G && !G.over && !UI.replay && UI.mode === 'quick') localStorage.setItem('vob_save', JSON.stringify(G)); } catch (e) { } }
function hasSave() { try { return /"v":2/.test((localStorage.getItem('vob_save') || '').slice(0, 20)); } catch (e) { return false; } }
function pend() { return G.pend[G.pend.length - 1] || G.wait && G.wait[0] || null; }   /* a question open now, or one of the season end (crests) */
function legalNow() { return VB.validMoves(G); }
function ofDie(m, i) {   /* can this die do it as it lies (worker steps on it included)? Two equal dice are listed once by the engine */
  var p = G.P[VB.actor(G)]; if (typeof m.die !== 'number' || p.used[i]) return false;
  if (m.die !== i && !(p.dice[0] === p.dice[1] && !p.used[m.die])) return false;
  return m.k === 'workers' || (bumpOf(i) ? m.v === effDie(i) : !m.w);
}
function lit() {   /* everything that lights up now, and only that */
  if (!myTurn()) return []; var M = legalNow();
  if (pend()) return M.filter(function (m) { return m.k !== 'skip' && (UI.sel == null || (m.k === 'place' || m.k === 'oplace') && m.s === UI.sel) && (m.k !== 'lay' || !UI.lay || UI.lay.v === m.v && UI.lay.slot === m.slot); });
  if (UI.die === 's') return M.filter(function (m) { return m.k === 'buy'; });
  if (UI.sel != null) return M.filter(function (m) { return (m.k === 'place' || m.k === 'oplace') && m.s === UI.sel && (UI.die == null ? ofDie(m, 0) || ofDie(m, 1) : ofDie(m, UI.die)); });
  if (UI.die != null) return M.filter(function (m) { return ofDie(m, UI.die); });
  return [];
}
function litBy(k, f) { return (UI.litNow || lit()).filter(function (m) { return (k === 'take' ? m.k === 'take' || m.k === 'grab' || (m.k === 'buy' || m.k === 'lay') && m.v : k === 'buy' ? (m.k === 'buy' || m.k === 'lane' || m.k === 'swap' || m.k === 'lay') && !m.v : k === 'place' ? m.k === 'place' || m.k === 'lay' && UI.lay : k === 'sell' ? m.k === 'sell' || m.k === 'give' : m.k === k) && (!f || f(m)); }); }
function canBuy() { return myTurn() && !pend() && legalNow().some(function (m) { return m.k === 'buy'; }); }

/* ---------------- layout ---------------- */
var L = {};
function portraitPhone() { return innerWidth <= 640 && innerHeight > innerWidth; }
function phoneTabs() { var b = $('#bd'); return b.clientWidth <= b.clientHeight * 1.15 || portraitPhone(); }   /* tall window: the market is one row over my hand */
function sideOn() { return innerWidth >= 1200 && innerWidth > innerHeight; }   /* room for the rival's table and my plan beside the board */
/* My hand (line, dice, storage) lies between the stalls and my estate in every window, and the estate is only as large as the hand reaches:
   L.s = (reach - way from the line to the estate) / 10.6 rows. tools/reach-test.js measures it. */
function layout() {
  L.sq = false;
  var b = $('#bd'), W = b.clientWidth, H = b.clientHeight; if (!W || !H) return;
  var side = sideOn(), row = L.row = !side && phoneTabs(), pad = 6, n = VB.depotSize(G), mk = $('#mk'), es = $('#es'), db = $('#dockbody'), les = lesson() && row, oppH = les ? 52 : row ? 36 : 50, lane = !G.noBlack || G.black.some(Boolean);   /* an empty back lane keeps its place: the board never changes size */
  var mp = VB.mapOf(dockSeat()), tall = mp.h * 1.5 + .6 + (bx('x4') ? .8 : 0), wide = mp.w * 1.732 + .4, rows, g, hand, box = boxRowOn(), bc = document.body.classList; bc.toggle('stack', row); bc.toggle('land', !row && !side);
  var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) + g * (a.length - 1); }, px = function (a) { return a.join('px ') + 'px'; };
  var place = function (x, y, w, h2, more) { db.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h2 + 'px;--g:' + g + 'px;--rows:' + px(rows) + ';' + (more || ''); L.hy = y; L.hh = hand; $('#docktitle').style.cssText = 'left:' + x + 'px;top:' + (y - 28) + 'px'; };
  var goals = $('#dock').classList.contains('hasgoals') ? 28 : 0;
  L.orchBeside = false;
  if (row) {
    var small = H < 560; g = 4; rows = small ? [48, 34, 54] : [54, 38, 60]; if (box) rows.unshift(46); hand = sum(rows);
    var mk0 = small ? 78 : 88, reach = Math.max(353, innerHeight * .485) - g * 2 - rows[rows.length - 1] - rows[rows.length - 2] / 2;
    L.s = Math.max(10, Math.min((W - pad * 2 - 4) / wide, reach / 10.6, (H - oppH - mk0 - hand - goals - 3 * g - 8) / tall)); L.eh = Math.floor(L.s * tall + 8);
    var left = H - oppH - hand - goals - L.eh - 3 * g, mh = Math.round(Math.min(left, Math.max(mk0, H * .27))), air = Math.max(0, Math.min(14, (left - mh) / 3)), cw = (W - pad * 2 - 6 * 4) / 7, one = n <= 2;
    var hc = Math.floor(Math.min((mh - 8) / 2.35, one ? cw - 8 : (cw - 5) / 2)), ho = Math.floor(Math.min((mh - 27) / 1.155, one ? 84 : 58));
    var many = G.black.length + (G.way ? 1 : 0) > 4; mk.className = 'row' + (one ? '' : ' four') + (many ? ' lane2' + (mh < 150 ? ' low' : '') : ''); mk.style.cssText = 'left:' + pad + 'px;top:' + oppH + 'px;right:' + pad + 'px;height:' + mh + 'px;--hc:' + hc + 'px;--ho:' + ho + 'px;--h2:' + Math.floor(Math.min(46, ((mh - 14) / 2 - (mh < 150 ? 0 : 18)) / 1.155)) + 'px;--hl:' + Math.floor(Math.min((mh - 8) / 2.35, (cw - 5) / 2)) + 'px';
    L.ew = W - pad * 2; L.ex = pad; var hy = oppH + mh + g + goals + air; place(pad, hy, L.ew, hand); L.ey = hy + hand + g;
  } else if (side) {
    var big = innerWidth > 1800 && innerHeight > 900, st = big ? 232 : 180, dc = big ? 276 : 226, ac = big ? 136 : 104, sh = big ? 20 : 0, cw2 = st + dc + ac + 16; g = big ? 8 : 6; rows = big ? [46, 96] : [36, 74]; if (box) rows.unshift(big ? 56 : 46); hand = sum(rows);
    var R = (big ? 665 : innerWidth * .33) - g * 2 - rows[rows.length - 1] - rows[rows.length - 2] / 2, mk1 = big ? 190 : 128, room = H - oppH - hand - goals - 3 * g;
    L.s = Math.max(10, Math.min(R / 10.6, (room - mk1 - 8) / tall)); L.eh = Math.floor(L.s * tall + 8); L.ew = Math.floor(L.s * wide + 24); L.ex = Math.floor((W - L.ew) / 2);
    var mw = Math.min(W - pad * 2, big ? 1120 : innerWidth * .6), mh2 = Math.min(room - L.eh, big ? 270 : 210), lab = L.lab = mh2 >= 200 ? 58 : 21, hx = Math.floor(Math.min((mw / 6 - 14) / n - 6, (mh2 - 50 - lab) / 1.155)), gap = Math.max(0, (room - L.eh - mh2) / 2), hs = Math.floor(Math.min((mw / 6 - 14) / 2 - 8, ((mh2 - 48) / 2 - 26) / 1.155)), nol = n > 2 && hs <= hx, sq = n > 2; if (nol) hs = Math.floor(Math.min((mw / 6 - 14) / 2 - 8, (mh2 - 42) / 2 / 1.155 - 2)); if (sq) { hx = hs; lab = L.lab = nol ? 0 : 21; }   /* three or four tiles in a stall: two rows, larger pictures; a low screen has no room for their names (a touch tells them) */
    var fl = Math.floor(Math.min(big ? 300 : 220, (W - cw2) / 2 - sh - pad - g)), hy2 = oppH + mh2 + g + goals + gap, rh = big ? 72 : 48, dh = H - hy2 - pad, lc = G.black.length > 4 ? 3 : 2, lr = Math.ceil((G.black.length + (G.way ? 1 : 0)) / lc);
    var lg = L.laneGive = lc < 3 && (dh - rh - 50) / lr > 150 ? 1 : 0, hl = Math.floor(Math.min(L.s * 1.732 + 4, fl / lc - 12, ((dh - rh - 50) / lr - (lg ? 60 : 24)) / 1.155));
    var lh = Math.min(dh - rh - g, 56 + lr * (hl * 1.155 + (lg ? 66 : 26))), dx = (W - cw2) / 2 + sh - fl - g, lo = Math.min(0, L.ex - g - dx - fl), mx = (W - mw) / 2;
    mk.className = 'block line6' + (lab > 30 ? ' two' : '') + (sq ? nol ? ' sq2 nolab' : ' sq2' : ''); mk.style.cssText = 'left:' + mx + 'px;top:' + oppH + 'px;width:' + mw + 'px;height:' + mh2 + 'px;grid-template-columns:repeat(6,minmax(0,1fr));--hc:' + hx + 'px;--ho:' + hx + 'px;--hl:' + hl + 'px;--lx:' + (dx + fl + 2 * g + cw2 - mx) + 'px;--ly:' + (hy2 + rh + g - oppH) + 'px;--lw:' + fl + 'px;--lh:' + lh + 'px;--lc:' + lc;
    place(dx, hy2, cw2 + 2 * (fl + g), hand, '--cols:' + px([st, dc, ac]) + ';--fl:' + fl + 'px;--rh:' + rh + 'px;--lo:' + lo + 'px'); L.ey = hy2 + hand + g;
    if (bx('x13') && fl >= (n > 2 ? 290 : 210)) {   /* six pairs of trees need the width; else the button opens it over my estate */ var oy = hy2 + rh + g + (big ? 220 : 160); if (H - oy - pad >= 240) { L.orchBeside = true; L.ox = dx + lo; L.oy = oy; L.ow = fl; L.oh = H - oy - pad; } }
  } else {   /* lying phone, tablet: stalls, my hand, my estate from left to right */
    var low = H < 480; g = low ? 4 : 8; rows = low ? (box ? [40, 48, 50, 48, 40, 42] : [50, 54, 56, 48, 48]) : (box ? [46] : []).concat([52, 60, 76, 60, 56]); hand = sum(rows);
    L.s = Math.max(10, Math.min((W * .41 - 4) / wide, (H - pad * 2 - 4) / tall)); L.ew = Math.floor(L.s * wide + 4); L.eh = H - pad * 2; L.ex = W - pad - L.ew; L.ey = pad;
    var lw = L.ex - pad * 2, hw = Math.min(lw * (low ? .6 : .5), low ? 244 : 280), mw2 = lw - hw - pad, mh3 = H - oppH - pad, lab2 = H > 640 ? 20 : H > 420 ? 18 : 0;
    var hx2 = Math.max(28, Math.floor(Math.min(((mw2 - 6) / 2 - 10) / n - 6, ((mh3 - (lane ? 34 + lab2 : 0) - 12) / (3 + (lane ? .8 : 0)) - 42 - lab2) / 1.155))); L.lab = lab2; var two = L.sq = !lab2 && n > 2, inLane = G.black.length + (G.way ? 1 : 0); if (two) hx2 = Math.floor(Math.min(((mw2 - 6) / 2 - 8) / 2, ((mh3 - 72) / 3 - 24) / 2.45));   /* three or four tiles in a small stall: two rows */
    mk.className = 'block' + (lab2 ? '' : ' tiny') + (two ? ' sq' : ''); mk.style.cssText = 'left:' + pad + 'px;top:' + oppH + 'px;width:' + mw2 + 'px;height:' + mh3 + 'px;grid-template-columns:repeat(2,minmax(0,1fr));--hc:' + hx2 + 'px;--ho:' + hx2 + 'px;--hl:' + Math.floor(two ? Math.min(20, (mw2 - 40) / Math.ceil(inLane / 2) - 4) : Math.min(hx2 * .8, (mw2 - 20) / Math.max(4, G.black.length) - 14, (mh3 - 3 * (hx2 * 1.155 + lab2 + 48) - 34 - lab2) / 1.155)) + 'px';
    place(pad * 2 + mw2, oppH + goals + Math.max(0, (mh3 - goals - hand) / 2), hw, hand);
  }
  $('#opp').style.cssText = 'left:' + pad + 'px;top:' + (row ? 3 : pad) + 'px;width:' + (row || side ? W - pad * 2 : L.ex - pad * 2) + 'px;height:' + (oppH - 6) + 'px';
  if (!L.orchBeside) { L.ox = L.ex; L.oy = L.ey; L.ow = L.ew; L.oh = L.eh; }
  es.style.cssText = 'left:' + L.ex + 'px;top:' + L.ey + 'px;width:' + L.ew + 'px;height:' + L.eh + 'px;--hex:' + Math.floor(L.s * 1.732 + 1) + 'px;--sc:' + VB.SEATCOL[shownSeat()];
}
function cellXY(c, s, w, hgt) { var x = s * 1.732 * (c.q + c.r / 2 - (c.cx || 0)), y = s * 1.5 * c.r; return { x: w / 2 + x, y: hgt / 2 + y }; }

/* ---------------- render ---------------- */
function render() {
  if (!G) return;
  var a = VB.actor(G); if (!G.over && isHuman(a)) UI.view = a;
  UI.litNow = lit(); var mt = myTurn(), hand = mt && (UI.die != null || UI.sel != null || !!pend());
  UI.wish = mt && !lesson() ? wishes() : {};
  var c = document.body.classList; c.toggle('gx-myturn', !!mt); c.toggle('inhand', !!hand); c.toggle('sideon', sideOn());
  renderDock(); layout(); renderBoxRow(); renderOrchard(); renderBar(); renderStrip(); renderMarket(); renderEstate(); renderSide(); renderPlanWindow();
  markLast(); if (UI.first) FG.point(); document.body.setAttribute('data-first', FG.explains() ? UI.first.stage : 0); if (window.VBPOINT) VBPOINT();
  if (UI.ring) ring(UI.ring);
  UI.litNow = null; ask();
  try { artApply(); } catch (e) { }
}
function wishes() { var k = G.seq + '/' + G.turn; if (wishes.k !== k || wishes.g !== G) { wishes.k = k; wishes.g = G; try { wishes.v = VB.wishes(G); } catch (e) { wishes.v = {}; } } return wishes.v; }
function renderBar() {   /* a score changes only when its points have landed (UI.vpHold) */
  var bc = $('#barchips'); bc.innerHTML = '';
  var seats = G.n <= 2 || sideOn() ? [UI.view].concat(G.order.filter(function (s) { return s !== UI.view; })) : [UI.view, rivalSeat()];
  var vp = UI.vpHold || G.P.map(function (p) { return p.vp; }), top = Math.max.apply(null, vp), tie = vp.filter(function (v) { return v === top; }).length > 1, lab = [];
  seats.forEach(function (s) {
    var up = UI.last && UI.last.gain[s], now = !G.over && VB.actor(G) === s, lead = vp[s] === top && !tie && top > 0;
    lab.push(G.seats[s].name + ' ' + vp[s] + (lead ? ' leading' : ''));
    bc.appendChild(h('span.och' + (now ? '.now' : '') + (lead ? '.lead' : '') + (UI.last && s in UI.last.gain ? '.rvm' : ''), { 'data-seat': s },
      [h('span.oh', {}, [seatMark(s), h('b', { text: innerWidth <= 600 ? G.seats[s].name.split(' ')[0] : G.seats[s].name }), h('span.pts', { text: String(vp[s]) }), lead ? h('span.lead', { text: '\u2605' }) : null]), up ? h('span.up', { text: '+' + up }) : null]));
  });
  bc.setAttribute('aria-label', 'Scores: ' + lab.join(', ') + '. Tap for the plan');
}
function rivalSeat() { if (G.n === 1) return 0; if (!G.over && !isHuman(VB.actor(G))) return VB.actor(G); var best = -1, bs = 1; for (var i = 0; i < G.n; i++) if (i !== UI.view && G.P[i].vp > best) { best = G.P[i].vp; bs = i; } return bs; }
function renderStrip() {   /* whose turn, and the seasons as a road: each season with its rounds and what closing a field pays extra */
  var o = $('#opp'); o.innerHTML = ''; var a = VB.actor(G), mine = !G.over && isHuman(a), nm = G.over ? 'Game over' : mine ? (G.seats.filter(function (x) { return x.human; }).length > 1 ? G.seats[a].name : 'Your turn') : G.seats[a].name + (innerWidth <= 640 ? '' : '\'s turn');
  var tt = h('div', { id: 'tt', class: mine ? 'mine' : '', style: '--sc:' + VB.SEATCOL[G.over ? 0 : a] }, [h('b', { text: nm })]), road = h('div.road', { 'aria-label': VB.PHASES[Math.min(G.phase, 4)] + ', round ' + (G.round + 1) + ' of ' + nRounds() });
  for (var i = 0; i < G.nPhases; i++) {
    if (innerWidth < 1000 && !(innerWidth > 640 && L.row) && i !== G.phase && (i !== G.phase + 1 || innerWidth < 390 || FG.explains() && innerWidth < 420)) continue;   /* a phone shows this season, and the next where it fits */
    var now = i === G.phase && !G.over, seg = h('span.seas' + (now ? '.now' : i < G.phase || G.over ? '.past' : ''), { title: VB.PHASES[i] + ': closing a field pays ' + VB.PHASE_BONUS[i] + ' extra' }, [h('b', { text: now || innerWidth > 640 ? VB.PHASES[i] : 'then' })]);
    if (now) { var r = h('i.rds'); for (var k = 0; k < nRounds(); k++) r.appendChild(h('u' + (k < G.round ? '.p' : k === G.round ? '.n' : ''))); seg.appendChild(r); }
    seg.appendChild(h('em', { text: '+' + VB.PHASE_BONUS[i] })); road.appendChild(seg);
  }
  tt.appendChild(road);
  if (FG.explains() && !G.over && mine) tt.appendChild(h('button.stripb', { type: 'button', id: 'knowB', text: 'I know this', 'aria-label': 'I know this: go to the next stage', onclick: function () { if (!tvOpen() && !UI.busy) FG.know(); } }));
  else if (!FG.explains() && !sideOn() && !lesson()) tt.appendChild(h('button.stripb', { type: 'button', id: 'planB', text: 'Plan', onclick: function () { GX.show('scored'); } }));
  o.appendChild(tt);
}
function tileBtn(id, t, o) {   /* a tile that can be touched: picture, name, on the laptop also what it gives */
  var b = h('button.tilebtn.lab' + (o.glow ? '.glow' : ''), { type: 'button', id: id, 'data-t': t.t, 'data-drag': o.drag || null, 'data-idx': o.idx, 'aria-label': o.aria + (UI.wish[t.id] != null ? ', ' + G.seats[UI.wish[t.id]].name + ' wants it' : ''), onclick: o.tap }, [hexEl(t), h('span.tlab', { text: tlabel(t), 'aria-hidden': 'true' })]);
  if (o.give) b.appendChild(h('span.tgiv', { text: gives(t).replace(/\//g, '/\u200b'), 'aria-hidden': 'true' }));
  if (UI.wish[t.id] != null) b.appendChild(h('span.wish', { style: '--sc:' + VB.SEATCOL[UI.wish[t.id]], title: G.seats[UI.wish[t.id]].name + ' wants this tile' }));
  return b;
}
function renderMarket() {
  var mk = $('#mk'), mt = myTurn(), top = pend(), row = L.row, hand = mt && !top && typeof UI.die === 'number' ? effDie(UI.die) : null; mk.innerHTML = '';
  var a = VB.actor(G), open = UI.look != null ? UI.look : hand != null ? hand : mt && UI.die === 's' ? 's' : null, give = !row && L.lab > 30, lgive = sideOn() ? L.laneGive : give;
  for (var d = 1; d <= 6; d++) (function (d) {
    var any = litBy('take', function (m) { return m.v === d; }).length + litBy('ship', function (m) { return m.v === d; }).length, mineHere = mt && !top && [0, 1].some(function (i) { return !G.P[a].used[i] && effDie(i) === d; });
    var st = h('div.stall' + (row && open === d ? '.open' : '') + (any ? '.on' : ''), { 'data-stall': d });
    var hd = h('div.sth', {}, [h('span.pip' + (mineHere ? '.my' : ''), { text: d, 'aria-label': 'Stall ' + d }), d === G.white ? h('span.wdie', { id: 'wdie', text: d, title: 'The white die: new goods came here this round', 'aria-label': 'White die' }) : null]);
    for (var k = G.ti + (mt ? 1 : 0); k < G.n && !G.over; k++) if (G.order[k] !== UI.view) [0, 1].forEach(function (i) { var q = G.P[G.order[k]]; if (!q.used[i] && q.dice[i] === d && !(row && i && !q.used[0] && q.dice[0] === d)) { var e = miniDie(d, G.order[k]); e.title = G.seats[G.order[k]].name + ' rolled a ' + d; hd.appendChild(e); } });
    var gd = h('div.stgoods' + (litBy('ship', function (m) { return m.v === d; }).length ? '.glow' : ''), { id: 'gs-' + d }); G.goodsAt[d].forEach(function (g) { gd.appendChild(crateEl(g)); });
    if (gd.classList.contains('glow')) { gd.setAttribute('role', 'button'); gd.setAttribute('tabindex', '0'); gd.setAttribute('aria-label', 'Load goods from stall ' + d); }
    if (G.crests) G.crests[d].forEach(function (no) { hd.insertBefore(h('button.crb' + (mt && legalNow().some(function (m) { return m.k === 'crest' && m.id === no && !m.w; }) ? '.glow' : ''), { type: 'button', id: 'cr-' + no, 'aria-label': 'Crest: ' + VB.CRESTS[no][1], onclick: function (e) { if (row && !st.classList.contains('open')) return; e.stopPropagation(); tapCrest(d, no); } }, [crestEl(no, sideOn() ? 34 : 22)]), null); });
    gd.addEventListener('click', function (e) { if (!litBy('ship', function (m) { return m.v === d; }).length) { if (FG.what('goods') && G.goodsAt[d].length && !row) { e.stopPropagation(); lineSay(FG.what('goods')); } return; } e.stopPropagation(); doMove({ k: 'ship', v: d }); });
    hd.appendChild(gd); st.appendChild(hd);
    var tl = h('div.sttiles');
    G.depots[d].forEach(function (t, k) {
      if (!t) { var sc = VB.stallCol(G, d, k), eh = h('div.hx.empty', { 'data-m': 'mt-' + d + '-' + k, style: '--slot:' + VB.COLHEX[sc], 'aria-hidden': 'true' });   /* the printed colour shows what comes here every season */
        tl.appendChild(h('button.tilebtn.lab.gone', { type: 'button', 'aria-label': 'Stall ' + d + ': empty, next season ' + VB.colWord(sc), onclick: function (e) { if (row) return; e.stopPropagation(); if (myTurn()) lineSay('Taken. A new ' + VB.colWord(sc) + ' tile comes here next season.'); } }, [eh, h('span.tlab', { text: VB.COLNAME[sc], 'aria-hidden': 'true' }), give ? h('span.tgiv', { text: 'next season' }) : null])); return; }
      var lg = litBy('take', function (m) { return m.v === d && m.slot === k; });
      tl.appendChild(tileBtn('mt-' + d + '-' + k, t, { glow: lg.length, give: give, idx: d * 10 + k, drag: mt && !top ? 'mtile' : null, aria: 'Stall ' + d + ', ' + VB.tileName(t), tap: function (e) { e.stopPropagation(); tapMarket(d, k); } }));
    });
    st.appendChild(tl); if (row) st.addEventListener('click', function () { tapStall(d); }); if (row && open !== d) closedBtn(st, tl, 'Stall ' + d + ': ' + G.depots[d].map(tnm).join(', ') + '. Touch to open', function () { tapStall(d); }); mk.appendChild(st);
  })(d);
  if (G.noBlack && !G.black.some(Boolean)) { if (row) mk.appendChild(h('div.stall.lane.shut', { id: 'lane' }, [h('div.sth', { text: 'Closed' })])); return; }
  var cost = VB.blackCost(G.P[a] || G.P[0]), buy = litBy('buy').length, lane = h('div.stall.lane' + (row && open === 's' ? '.open' : '') + (buy ? '.on' : ''), { id: 'lane' }), lt = h('div.sttiles');
  lane.appendChild(h('div.sth', {}, [coin(), h('span', { text: row || L.sq && !sideOn() ? String(cost) : 'Back lane: ' + cost + ' silver' + (sideOn() || innerHeight > 560 ? ', no die. Once a turn.' : '') })]));
  G.black.forEach(function (t, k) {
    if (!t) { if (row) lt.appendChild(h('div.hx.empty', { 'aria-hidden': 'true' })); return; }
    lt.appendChild(tileBtn('bl-' + k, t, { glow: litBy('buy', function (m) { return m.slot === k; }).length, give: lgive, aria: VB.tileName(t) + ' in the back lane', tap: function (e) { e.stopPropagation(); tapBlack(k); } }));
  });
  if (G.way) { var wt = tileBtn('bl-w', { id: 'way', t: 'way' }, { glow: litBy('buy', function (m) { return m.slot === 'w'; }).length, give: lgive, aria: 'Waystation beside the back lane, ' + G.way + ' left', tap: function (e) { e.stopPropagation(); tapBlack('w'); } }); if (G.way > 1) wt.appendChild(h('span.nway', { text: '\u00d7' + G.way })); lt.appendChild(wt); }
  if (!row && !G.black.some(Boolean)) lt.appendChild(h('span.tip', { text: 'Sold out until next season.' }));
  if (row) lane.addEventListener('click', function () { tapStall('s'); }); lane.appendChild(lt); mk.appendChild(lane);
  if (row && open !== 's') closedBtn(lane, lt, 'Back lane, ' + cost + ' silver: ' + G.black.map(tnm).concat(G.way ? ['Waystation'] : []).join(', ') + '. Touch to open', function () { tapStall('s'); });
}
function tnm(t) { return t ? VB.tileName(t) : 'empty'; }
function closedBtn(el, tiles, label, fn) {   /* a closed phone stall is one touch target: its miniature tiles are inert, Enter and Space act like a click */
  tiles.setAttribute('inert', ''); el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', label);
  el.addEventListener('keydown', function (e) { if (e.target !== el || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); fn(); });
}
function coin() { return h('span.coin', { 'aria-hidden': 'true', style: ART.img['token-silver'] ? 'background-image:url(media/token-silver.webp)' : null }); }
function renderEstate(box, seat, s) {
  var es = box || $('#es'), who = seat == null ? shownSeat() : seat, p = G.P[who], mp = VB.mapOf(p), S = s || L.s, W = box ? S * mp.w * 1.732 + 4 : L.ew, HH = box ? S * (mp.h * 1.5 + .5) + 4 : L.eh, mine = !box && who === UI.view;
  es.innerHTML = ''; if (p.stew) { es.appendChild(stewEl(p, !!box)); if (box) es.style.cssText = 'background:none;width:auto;height:auto'; return; } if (box) { es.style.width = W + 'px'; es.style.height = HH + 'px'; es.style.setProperty('--hex', Math.floor(S * 1.732 + 1) + 'px'); es.style.setProperty('--sc', VB.SEATCOL[who]); }
  var host = es; if (!box) { host = h('div', { id: 'esin', style: 'width:' + W + 'px;height:' + HH + 'px' }); es.appendChild(host); camClamp(); camApply(host); }
  var E3 = window.EST3 && EST3.ok(p) ? box ? EST3.small(p, mp, W, HH, who) : EST3.fit(mp, W, HH) : null, XY = function (c) { return E3 ? (box ? E3 : EST3).at(c) : cellXY(c, S, W, HH); }; if (E3) S = E3.s; if (!box) es.classList.toggle('est3', !!E3);   /* ?look=3d (estate3d.js): the same spaces, lying in the 3D land */
  var his = box && UI.last && UI.last.cells[seat] || [], glow = {}, xid = box && box.getAttribute('data-x');
  if (mine) litBy('place').forEach(function (m) { glow[m.cell] = 1; });
  VB.mapOf(p).CELLS.forEach(function (c) {
    var xy = XY(c), t = p.estate[c.i], near = c.nb.some(function (n) { return p.estate[n]; });
    var b = h((box ? 'div.cell' : 'button.cell') + '.c-' + c.col + (t ? '.built' : near ? '.near' : '.afar') + (his.indexOf(c.i) >= 0 ? '.rvm' : '') + (glow[c.i] ? '.glow' : ''), { type: box ? null : 'button', id: box ? (xid ? 'xec-' + c.i : null) : 'ec-' + c.i, 'data-ci': c.i, style: 'left:' + xy.x + 'px;top:' + xy.y + 'px', 'aria-label': 'Space ' + (c.i + 1) + ': ' + (t ? VB.tileName(t) : 'empty ' + VB.colWord(c.col) + ', number ' + c.num) + (glow[c.i] ? ', build here' : '') });
    b.appendChild(t ? hexEl(t) : hexEl(null, { col: c.col })); if (t && t.t === 'castle' && !t.crest && bx('x12')) b.appendChild(h('span.fig12', { 'aria-hidden': 'true', html: castleFig(c.i) })); b.appendChild(h('span.num', { text: c.num }));
    if (!box) b.addEventListener('click', function () { tapCell(c.i); });
    host.appendChild(b);
  });
  if (!E3) host.insertAdjacentHTML('beforeend', regionSvg(S, W, HH, p));
  if (bx('x4')) [[-3, -2], [3, -2], [0, 3.62]].forEach(function (q, i) { var hot = (p.link || 0) === 3 || (p.link || 0) === 2 && VB.STONES[i].some(function (c) { return p.estate[c]; }); host.appendChild(h('button.stone' + (hot ? '.on' : ''), { type: 'button', 'aria-label': 'Boundary stone', style: 'left:' + (W / 2 + S * 1.732 * q[0]) + 'px;top:' + (HH / 2 + S * 1.5 * q[1]) + 'px;--z:' + S * 1.1 + 'px', onclick: function () { if (!box) lineSay(p.link === 3 ? 'All three stones are joined.' : 'Join two stones: ' + VB.PHASE_BONUS[Math.min(4, G.phase)] + ' points now. All three: a bonus.'); } })); });
  if (mp.river || mp.links) host.insertAdjacentHTML('afterbegin', riverSvg(mp, S, W, HH)); es.classList.toggle('land', !!(mp.river || mp.links));
  var tags = [];
  if (mine) VB.fields(G, who).forEach(function (f) {   /* a tag on every field I can build in: how far it is and what closing it brings now */
    if (!f.reach) return;
    var at = f.left.map(function (c) { return XY(mp.CELLS[c]); }).sort(function (a, b) { return b.y - a.y || a.x - b.x; })[0];
    var tg = host.appendChild(h('span.ftag' + (f.left.length === 1 ? '.one' : ''), { style: 'left:' + at.x + 'px;top:' + (at.y + S * (E3 ? E3.flat * .42 : .66)) + 'px', title: f.left.length + ' missing. Closed now: ' + f.now + ' points' + (f.next ? ', next season ' + f.next : '') }, [f.size > 1 ? h('i', { text: f.have + '/' + f.size }) : null, h('b', { text: '+' + f.now })]));
    if (E3) { $('#ec-' + at.i).classList.add('tagged'); return; }   /* in 3D the tag lies inside its own space, so it hides nothing and keeps its count */
    tags.forEach(function (o) { if (Math.abs(o.y - at.y) < 20 && Math.abs(o.x - at.x) < (S > 40 ? 92 : 72)) { o.e.classList.add('tight'); tg.classList.add('tight'); } }); tags.push({ x: at.x, y: at.y, e: tg });   /* two tags side by side on small spaces: only the points, so none hides the other */
  });
  if (E3) if (box) E3.put(es); else EST3.show(es, p, mp, W, HH, who, glow);
}
/* ---- my edge of the table: dice, line, storage, crates, silver, workers, one or two buttons ---- */
function dieEl(p, i, seat, mine) {
  var mt = mine && myTurn() && !pend(), used = p.used[i], bk = mine && !used ? bumpOf(i) : 0, v = bk ? wrap6(p.dice[i] + bk) : p.dice[i], inh = mine && UI.die === i;
  var d = h('button.die' + (used ? '.used' : '') + (inh ? '.sel' : '') + (bk ? '.bumped' : '') + (mt && !used && UI.die == null && UI.sel == null ? '.call' : ''), { type: 'button', id: pid(seat, 'die-' + i), 'data-drag': used || !mt ? null : 'die', 'data-idx': i,
    'aria-label': (mine ? 'Your die ' : G.seats[seat].name + '\'s die ') + v + (bk ? ' (rolled ' + p.dice[i] + ', moved by a worker)' : '') + (used ? ', used' : inh ? ', in your hand' : ''), 'aria-pressed': inh ? 'true' : 'false', onclick: mine ? function () { tapDie(i); } : null }, [h('span.dv', { text: used ? '' : v }), bk ? h('span.bk', { text: 'was ' + p.dice[i] }) : null]);
  if (!mine) return d;
  var w = h('div.dw' + (inh ? '.in' : ''), {}, [d]), can = mt && !used && (inh || sideOn()) && (workersLeft() > 0 || bk);
  if (can) { w.insertBefore(h('button.step', { type: 'button', id: 'dn-' + i, text: '\u2212', 'aria-label': 'One worker: turn your ' + v + ' into a ' + wrap6(v - 1), onclick: function () { bump(i, -1); } }), d); w.appendChild(h('button.step', { type: 'button', id: 'up-' + i, text: '+', 'aria-label': 'One worker: turn your ' + v + ' into a ' + wrap6(v + 1), onclick: function () { bump(i, 1); } })); }
  return w;
}
function renderDock() {
  var s = shownSeat(), p = G.P[s], a = VB.actor(G), top = pend(), mt = myTurn(), theirs = s !== UI.view, dk = $('#dock');
  dk.classList.toggle('theirs', theirs); dk.style.setProperty('--sc', VB.SEATCOL[s]); goalChips();
  var pr = $('#prompt'); pr.innerHTML = ''; pr.appendChild(h('span', { id: 'say', text: UI.note || promptText() }));
  if (UI.last && mt && !UI.replay && !UI.undo.length && UI.die == null) pr.appendChild(h('button', { type: 'button', id: 'againB', text: 'Show again', onclick: replay }));
  /* dice: a castle or another chain link lies as a gold die beside them */
  var dr = $('#dicerow'); dr.innerHTML = ''; dr.classList.toggle('linked', !!(mt && top)); p.dice.forEach(function (v, i) { dr.appendChild(dieEl(p, i, s, !theirs)); });
  if (mt && top && top.t !== 'discard' && !G.wait) dr.appendChild(h('div.die.free' + (top.t === 'white' ? '.whit' : ''), { id: 'die-x', 'aria-label': 'Free action' }, [h('span.dv', { text: top.t === 'castle' ? '?' : top.t === 'white' ? G.white : '+' })]));
  if (!theirs && UI.chain > 1 && !FG.explains()) dr.appendChild(h('span.chainn', { id: 'chainN' }, [h('b', { text: UI.chain }), document.createTextNode('in a row')]));
  /* storage */
  var st = $('#store'); st.innerHTML = '';
  var order = [], own, sh; if (G.t9) { own = []; sh = []; p.store.forEach(function (t, i) { (t.sh ? sh : own).push(i); }); while (own.length < 2) own.push(-1); while (sh.length < 2) sh.push(-2); order = own.concat(sh); } else for (var i = 0; i < Math.max(Math.min(VB.cap(p), 3), p.store.length); i++) order.push(i);
  st.classList.toggle('many', order.length > 5); order.forEach(function (i, at) {
    var t = p.store[i], part = G.t9 && (t ? t.sh : i === -2), slot = h('div.slot' + (!theirs && UI.sel === i ? '.sel' : '') + (part ? '.sh' : '')); st.appendChild(slot);
    if (!t) { if (part) slot.appendChild(h('span.tip', { text: 'Shared' })); else if (!p.store.length && at === 0) slot.appendChild(h('span.tip', { text: 'Storage' })); return; }
    var on = !theirs && mt && (top && top.t === 'discard' && legalNow().some(function (m) { return m.s === i; }) || litBy('place', function (m) { return m.s === i; }).length > 0 || litBy('oplace', function (m) { return m.s === i; }).length > 0);
    slot.appendChild(tileBtn('st-' + i, t, { glow: on, idx: i, drag: !theirs && mt && !(top && top.t === 'discard') && canStore(i) ? 'store' : null, aria: 'Storage ' + (at + 1) + ': ' + VB.tileName(t), tap: function () { tapStore(i); } }));
  });
  /* crates */
  var gd = $('#goods'), gt = VB.goodsTypes(p); gd.innerHTML = ''; if (!gt.length) gd.appendChild(h('span.tip', { text: 'No crates' }));
  gt.forEach(function (g) {
    gd.appendChild(h('button.gbtn' + (!theirs && litBy('sell', function (m) { return m.v === g; }).length ? '.glow' : ''), { type: 'button', id: 'gd-' + g, 'aria-label': p.goods[g] + ' ' + VB.GOODS[g] + ', sold by a ' + g, onclick: function () { tapGoods(g); } }, [crateEl(g), h('span.gw', { text: p.goods[g] + ' ' + VB.GOODS[g] })]));
  });
  /* silver, workers */
  var rr = $('#resrow'), wl = Math.max(0, p.workers - (theirs || !mt ? 0 : stepsPaid())); rr.innerHTML = '';
  var sb = canBuy() && !theirs; rr.appendChild(h('button.res' + (UI.die === 's' ? '.sel' : '') + (sb && UI.die == null && UI.sel == null ? '.call' : ''), { type: 'button', id: 'r-silver', 'aria-label': p.silver + ' silver' + (sb ? ', take it in your hand to buy' : ''), 'aria-pressed': UI.die === 's' ? 'true' : 'false', onclick: tapSilver }, [coin(), h('span.rw', {}, [h('b', { text: p.silver }), document.createTextNode(' silver')])]));
  rr.appendChild(h('button.res.meep' + (!theirs && litBy('workers').length ? '.glow' : ''), { type: 'button', id: 'r-workers', 'data-drag': !theirs && mt && !top && wl > 0 ? 'meeple' : null, 'data-idx': 0, 'aria-label': wl + ' workers' + (litBy('workers').length ? ', trade the die for ' + VB.hire(p) + ' more' : ''), onclick: tapWorkers }, [h('i', { html: MEEPLE }), h('span.rw', {}, [h('b', { text: wl }), document.createTextNode(wl === 1 ? ' worker' : ' workers')]), !theirs && litBy('workers').length ? h('span.plus', { text: '+' + VB.hire(p) }) : null]));
  /* buttons */
  var ac = $('#acts'); ac.innerHTML = ''; function add(id, cls, text, f, lab) { ac.appendChild(h('button.btn' + cls, { type: 'button', id: id, text: text, 'aria-label': lab || null, onclick: f })); }
  if (G.over && !UI.busy) { add('resB', '', 'See the result', showResult); return; }
  if (!mt) { if (!G.over && !isHuman(a)) add('skipTurnB', '.alt', sideOn() ? 'Skip to my turn' : 'Skip', function () { UI.quick = true; gateOff(); }); add('goon', '', 'Tap to go on', gateOff); return; }
  if (UI.undo && UI.undo.length && (UI.die == null || sideOn())) { add('undoB', '.alt', '', undoMove, 'Undo'); ac.lastChild.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5L4 9l4 4M4 9h9a6 6 0 0 1 0 12H9"/></svg><span>Undo</span>'; }
  if (top && UI.askOff === G.seq) add('askB', '', 'Choose', function () { UI.askOff = -1; render(); });
  if (top) { if (legalNow().some(function (m) { return m.k === 'skip'; })) add('skipB', '.alt', 'Skip', function () { doMove({ k: 'skip' }); }, 'Skip the free action'); return; }
  if (p.used[0] && p.used[1]) add('endB', '', 'End turn', function () { doMove({ k: 'end' }); });
  else if (sideOn() || UI.die == null && !(UI.undo && UI.undo.length)) add('waitB', '.wait', p.used[0] || p.used[1] ? '1 die left' : '2 dice left', function () { lineSay('Use every die: a die that fits nothing hires ' + VB.hire(p) + ' workers.'); });
}
function canStore(i) { return legalNow().some(function (m) { return (m.k === 'place' || m.k === 'oplace') && m.s === i && (m.die === 'x' || ofDie(m, 0) || ofDie(m, 1)); }); }
function promptText() {   /* the one line: at most 12 words. What the thing in my hand can do, or what is at stake; never which move is best */
  if (UI.cap) return UI.cap; if (G.over) return 'Game over. See how the points add up.';
  var a = VB.actor(G); if (!isHuman(a)) return G.seats[a].name + ' is thinking...';
  var top = pend(), p = G.P[a], M;
  if (top && anyBox()) { var bl = lineOf(top, p); if (bl) return bl; var q = askList(top, p); if (q) return q.title + (q.title.slice(-1) === '?' ? '' : '.'); }
  if (UI.first && !UI.replay) { var fl = FG.line(); if (fl) return fl; }
  if (UI.sel != null && !(top && top.t === 'discard')) return p.store[UI.sel].t === 'dbl' ? 'Touch a lit terrace for your two trees.' : 'Touch a lit space to build your ' + tlabel(p.store[UI.sel]) + '.';
  if (top && top.near) return VB.KNOWBY.k5.name + ': load a neighbouring stall too, or skip.';
  if (top) return { castle: 'Free die from your ' + VB.colWord('castle') + ': touch anything lit, any number.', hall: VB.BLD.hall.name + ': build one more stored tile, any number.', grab: 'Free: take one of the lit tiles.', store: VB.BLD.store.name + ': sell one kind of crates now, any number.', ship: 'Your ' + VB.colWord('ship') + ': touch a lit stall, it loads all crates.', discard: 'Storage is full. Touch an older tile to throw it away.' }[top.t];
  if (UI.die === 's') return 'Silver in hand: touch a lit tile' + (p.know.buyAny ? ' at any stall.' : ' in the back lane.');
  if (typeof UI.die === 'number' && !p.used[UI.die]) {
    M = lit(); var t, v = effDie(UI.die), o = [], n = M.filter(function (m, i) { return m.k === 'place' && M.map(function (x) { return x.k === 'place' ? x.cell : -1; }).indexOf(m.cell) === i; }).length;
    if (M.some(function (m) { return m.k === 'take'; })) o.push('take at stall ' + v); if (n) o.push('build'); if (M.some(function (m) { return m.k === 'sell'; })) o.push('sell ' + VB.GOODS[v]); if (M.some(function (m) { return m.k === 'otake'; })) o.push('trees'); else if (M.some(function (m) { return m.k === 'oplace'; })) o.push('plant');
    if (!o.length) return 'Your ' + v + ' fits nothing now. Trade it for ' + VB.hire(p) + ' workers.';
    t = 'Your ' + v + ': ' + o.join(', ') + ' or hire workers.'; return t.split(' ').length > 12 ? t.replace('take at stall ' + v, 'take a tile') : t;
  }
  if (p.used[0] && p.used[1]) return canBuy() ? 'Both dice used. Silver can still buy, or end your turn.' : 'Both dice used. End your turn.';
  if (UI.last && !p.used[0] && !p.used[1]) { var ln = UI.last.line, go = ' Touch a die.'; if ((ln + go).split(' ').length > 12) ln = ln.replace(/: \+\d+ points?\./, '.'); return (ln + go).split(' ').length > 12 ? ln.replace(/, [^,]*\.$/, '.') + go : ln + go; }
  if (FG.explains()) return 'Touch a die: everything it can do lights up. You choose.';
  return stakeLine();
}
function stakeLine() {   /* one true sentence, kept while I think, another kind the next time */
  var a = VB.actor(G), p = G.P[a], left = (p.used[0] ? 0 : 1) + (p.used[1] ? 0 : 1), key = G.turn + '/' + left + '/' + G.P[a].vp; if (UI.stake && UI.stake.key === key) return UI.stake.text;
  if (!UI.touched) return 'Your turn. Touch a die: everything it can do lights up.';
  var S = VB.stakes(G, a), wish = Object.keys(wishes()), said = UI.said || [];
  if (wish.length) for (var d = 1; d <= 6; d++) G.depots[d].forEach(function (t) { if (t && UI.wish[t.id] != null) S.splice(2, 0, { k: 'wish', t: G.seats[UI.wish[t.id]].name + ' wants the ' + tlabel(t) + ' on stall ' + d + '.' }); });
  var x = S.filter(function (q) { return said.indexOf(q.k) < 0; })[0] || S[0]; UI.said = said.concat(x.k).slice(-3);
  var t = 'Touch a die. ' + x.t; if (t.split(' ').length > 12) t = t.replace('Next to you: a ', 'Near you: '); if (t.split(' ').length > 12) t = 'Touch a die: everything it can do lights up.';
  UI.stake = { key: key, text: t }; return t;
}

/* ---- the plan: fields, colour race, my lore, points by source. Beside the board on a laptop, one touch away on a phone ---- */
function row2(cls, kids) { return h('div.pr' + cls, {}, kids); }
function swatch(col) { return h('i.sw', { style: 'background:' + VB.COLHEX[col] }); }
function planEl(s) {
  var w = h('div.plan'), F = VB.openFields(G, s), rs = G.n > 1 ? rivalSeat() : null;
  if (rs === s) rs = null;
  w.appendChild(h('h3', {}, [document.createTextNode('Fields I can close'), h('em', { text: G.phase + 1 < G.nPhases ? 'now / next season' : 'now' })]));
  var K = VB.goals(G, s);
  F.slice(0, K.length ? 3 : 5).forEach(function (f) {
    var pips = h('span.pips'); for (var k = 0; k < f.size; k++) pips.appendChild(h('u' + (k < f.have ? '.f' : '')));
    w.appendChild(h('button.pr.fld', { type: 'button', 'aria-label': VB.COLNAME[f.col] + ' field: ' + f.left.length + ' missing', onclick: function () { if (GX.open) GX.close(); flashRegion(f.left[0]); }, onmouseenter: function () { markField(f.id, 1); }, onmouseleave: function () { markField(f.id, 0); } },
      [swatch(f.col), h('b', { text: VB.COLNAME[f.col] }), pips, h('span', { text: f.left.length + ' to go' }), h('strong', { text: f.now }), f.next ? h('em', { text: f.next }) : null]));
  });
  if (!F.length) w.appendChild(h('p.tip', { text: 'No open field touches your land.' }));
  w.appendChild(h('h3', {}, [document.createTextNode('Colour race'), h('em', { text: 'first to fill it all' })]));
  var g = h('div.race'); VB.race(G, s).forEach(function (r) {
    g.appendChild(h('div.rc', { title: VB.COLNAME[r.col] }, [swatch(r.col), h('b', { text: r.me }), rs != null ? h('span.rv', { style: '--sc:' + VB.SEATCOL[r.rival.s], text: r.rival.n }) : null, h('span', { text: 'of ' + r.total }), h('strong', { text: r.done ? '\u2713' : r.prize ? '+' + r.prize : '\u2013' })]));
  }); w.appendChild(g);
  var A = srcOf(s), B = rs != null ? srcOf(rs) : {}, sum = function (q) { var e = VB.endBreakdown(G, G.P[q]); return e.silver + e.workers + e.goods + e.lore; }, tb = h('table.ptab');
  tb.appendChild(h('tr', {}, [h('th', { text: 'Points so far' }), h('th', { text: 'You' }), rs != null ? h('th', { text: G.seats[rs].name.split(' ')[0] }) : null]));
  ['region', 'colour', 'goods', 'animals'].concat(['tower', 'gift', 'lore', 'other'].filter(function (k) { return A[k] || B[k]; })).forEach(function (k) { tb.appendChild(h('tr', {}, [h('td', { text: SRC_LBL[k].charAt(0).toUpperCase() + SRC_LBL[k].slice(1) }), h('td', { text: A[k] || 0 }), rs != null ? h('td', { text: B[k] || 0 }) : null])); });
  if (!G.over) tb.appendChild(h('tr.later', {}, [h('td', { text: 'Counted at the end' }), h('td', { text: sum(s) }), rs != null ? h('td', { text: sum(rs) }) : null]));
  w.appendChild(tb);
  if (K.length) { w.appendChild(h('h3', { text: 'My lore' })); K.slice(-4).forEach(function (k) { w.appendChild(row2('.lore', [h('span', { text: k.text.replace(/^Game end: /, 'At the end: ') }), k.val != null ? h('strong', { text: '+' + k.val }) : null])); }); }
  return w;
}
function markField(id, on) { VB.mapOf(me()).REGIONS[id].cells.forEach(function (c) { var e = document.getElementById('ec-' + c); if (e) e.classList.toggle('fmark', !!on); }); }
function renderSide() {   /* laptop: the rival's own table, then my plan */
  var sd = $('#side'); sd.innerHTML = ''; if (!sideOn()) return;
  if (G.n > 1) {
    var s = UI.seen2 != null && UI.seen2 < G.n && UI.seen2 !== UI.view && !rivalNow() ? UI.seen2 : rivalSeat(); if (s === UI.view) s = (UI.view + 1) % G.n; var p = G.P[s], now = !G.over && VB.actor(G) === s;
    var bx = h('div.rvbox' + (now ? '.now' : ''), { style: '--sc:' + VB.SEATCOL[s] }), hd = h('div.rvh', {}, [seatMark(s), h('b', { text: G.seats[s].name })]);
    if (G.n > 2) G.order.forEach(function (q) { if (q !== UI.view && q !== s) hd.appendChild(h('button.rvsw', { type: 'button', style: '--sc:' + VB.SEATCOL[q], text: G.seats[q].name, onclick: function () { UI.seen2 = q; render(); } })); });
    var dc = h('span.rvd'); p.dice.forEach(function (v, i) { dc.appendChild(dieEl(p, i, s, false)); }); hd.appendChild(dc); bx.appendChild(hd);
    if (p.stew) { bx.appendChild(stewEl(p, true)); sd.appendChild(bx); sd.appendChild(planEl(UI.view)); return; }
    var rm = VB.mapOf(p), w = sd.clientWidth - 24, S = Math.min((w * .66) / (rm.w * 1.732 + .4), sd.clientHeight * .27 / (rm.h * 1.5 + .5)), mini = h('div.minies', { 'data-x': '1' }), bd = h('div.rvb', {}, [mini]), hv = h('div.rvhv'), sto = h('div.rvst');
    p.store.forEach(function (t, i) { sto.appendChild(tileBtn('xst-' + i, t, { aria: VB.tileName(t) + ' in ' + G.seats[s].name + '\'s storage', tap: function () { showTile(t, []); } })); }); if (!p.store.length) sto.appendChild(h('span.tip', { text: 'Storage empty' }));
    hv.appendChild(sto); var gs = h('div.rvg'); VB.goodsTypes(p).forEach(function (g) { gs.appendChild(h('span.gmini', { id: 'xgd-' + g }, [crateEl(g), h('b', { text: '×' + p.goods[g] })])); }); hv.appendChild(gs);
    hv.appendChild(h('div.rvr', {}, [h('span', { id: 'xr-silver' }, [coin(), h('b', { text: p.silver })]), h('span', { id: 'xr-workers' }, [h('i', { html: MEEPLE }), h('b', { text: p.workers })])]));
    bd.appendChild(hv); bx.appendChild(bd); sd.appendChild(bx); renderEstate(mini, s, S);
    if (p.road) { var rr = h('button.road8.his', { type: 'button', 'aria-label': 'His road', onclick: function () { roadCard(s); } }); for (var ri = p.roadN; ri < Math.min(p.roadN + 5, p.road.length * 3); ri++) rr.appendChild(roadSpace(p, ri, s)); bx.appendChild(rr); }
  }
  sd.appendChild(FG.side() || planEl(UI.view));
}
function renderPlanWindow() {
  var b = $('#scorebody'); if (!b) return; b.innerHTML = ''; b.appendChild(planEl(UI.view));
  b.appendChild(h('p.tip', { text: 'Turn order next round: ' + G.P.map(function (p, i) { return i; }).sort(function (x, y) { return VB.ahead(G, x, y); }).map(function (s) { return G.seats[s].name; }).join(', ') + '. A ' + VB.colWord('ship') + ' moves you forward.' }));
  G.order.forEach(function (s) { if (s !== UI.view) b.appendChild(h('button.btn.alt', { type: 'button', 'data-seat': s, text: 'See ' + G.seats[s].name + '\'s estate', style: 'margin:4px 6px 0 0', onclick: function () { showSeat(s); } })); });
}

/* ---------------- windows: a tile, a choice ---------------- */
function card(title, kids, acts, close) {
  var tv = $('#tv'); tv.innerHTML = ''; var c = h('div.card', { role: 'dialog', 'aria-label': title }, kids), ac = h('div.acts');
  (acts || []).forEach(function (x) { ac.appendChild(h('button.btn' + (x.alt ? '.alt' : ''), { type: 'button', text: x.label, onclick: function () { closeTile(); x.fn(); } })); });
  if (close !== false) ac.appendChild(h('button.btn.alt', { type: 'button', id: 'tvClose', text: 'Close', onclick: closeTile }));
  c.appendChild(ac); tv.appendChild(c); tv.hidden = false; tv.onclick = function (e) { if (e.target === tv && close !== false) closeTile(); };
  try { artApply(tv); } catch (e) { }
}
function showTile(t, acts, note) {
  card(VB.tileName(t), [h('div.tbig', {}, [hexEl(t, { size: 110 }), h('div', {}, [h('h2', { text: VB.tileName(t).replace(/^Lore: /, '') }), VB.COLNAME[t.t] === VB.tileName(t) ? null : h('p', { text: VB.COLNAME[t.t] })])]),
    h('p', { text: VB.tileText(t) }), note ? h('p.tip', { text: note }) : null].filter(Boolean), acts);
}
function closeTile() { $('#tv').hidden = true; if (G) { render(); schedule(); } }
function dieLabel(m) { return 'with your ' + G.P[VB.actor(G)].dice[m.die] + (m.w ? ' and ' + pl(m.w, 'worker') : ''); }
function optionsFor(list, verb) {   /* one button per die (cheapest first) */
  var by = {}; list.forEach(function (m) { if (!by[m.die] || m.w < by[m.die].w) by[m.die] = m; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return a.w - b.w; }).slice(0, 2).map(function (m) { return { label: verb + ' ' + dieLabel(m), fn: function () { doMove(m); } }; });
}
function needNote(v, kind) {   /* why not now (3.1b) */
  var p = G.P[VB.actor(G)]; if (!isHuman(VB.actor(G))) return 'Not your turn yet.';
  var free = p.dice.filter(function (x, i) { return !p.used[i]; }); if (!free.length) return 'Both dice are used.';
  var c = Math.min.apply(null, free.map(function (x) { return VB.cost(p, x, v, kind); }));
  return 'Needs a ' + v + '. ' + (c ? 'That is ' + pl(c, 'worker') + ' away, you have ' + p.workers + '.' : 'Take that die first.');
}

/* ---------------- touches ---------------- */
function touch() { UI.touched = 1; UI.look = null; }
function inHand() { return UI.die != null || UI.sel != null || !!pend(); }
function tapStall(d) {   /* phone: a stall opens large, so its tiles can be read and touched; again = closed */
  var load = litBy('ship', function (m) { return m.v === d; })[0]; if (load && myTurn()) { touch(); return doMove(load); }   /* a barge asks for the stall itself */
  var mt = myTurn(); if (mt && UI.die === null && d === 's' && canBuy() && !pend()) return tapSilver();
  UI.look = UI.look === d ? null : d; render();
}
function tapMarket(d, k) {
  var t = G.depots[d][k]; if (!t) return; var lg = litBy('take', function (m) { return m.v === d && m.slot === k; });
  if (L.row && !$('#mk .stall[data-stall="' + d + '"]').classList.contains('open')) return tapStall(d);   /* read it first */
  if (lg.length && lg[0].k === 'lay') { UI.lay = UI.lay ? null : { v: d, slot: k }; return render(); }
  if (lg.length) { touch(); return doMove(lg[0]); }
  if (myTurn() && inHand()) return lineSay(pend() ? 'Not this one: only the lit tiles are free.' : 'Stall ' + d + ': ' + needNote(d, 'take'));
  if (FG.what(t.t)) return lineSay(FG.what(t.t));
  var M = myTurn() ? legalNow().filter(function (m) { return m.k === 'take' && m.v === d && m.slot === k; }) : [];
  showTile(t, optionsFor(M, 'Take'), M.length ? null : myTurn() ? needNote(d, 'take') : null);
}
function tapBlack(k) {
  var t = k === 'w' ? G.way && VB.buyTile(G, { slot: 'w' }) : G.black[k]; if (!t) return; var p = G.P[VB.actor(G)], ok = myTurn() && legalNow().some(function (m) { return m.k === 'buy' && !m.v && m.slot === k; });
  if (L.row && !$('#lane').classList.contains('open')) return tapStall('s');
  var fr = litBy('buy', function (m) { return m.slot === k && m.k !== 'buy'; })[0]; if (fr && fr.k === 'lay') { UI.lay = UI.lay ? null : { v: undefined, slot: k }; return render(); } if (fr) { touch(); return doMove(fr); }
  if (ok && UI.die === 's') { touch(); return doMove({ k: 'buy', slot: k }); }
  showTile(t, ok ? [{ label: 'Buy for ' + VB.blackCost(p) + ' silver', fn: function () { doMove({ k: 'buy', slot: k }); } }] : [], ok ? 'No die needed. Once per turn.' : p.bought ? 'You already bought one this turn.' : 'Costs ' + VB.blackCost(p) + ' silver. No die needed.');
}
function tapStore(i) {
  var p = dockSeat(), t = p.store[i], top = pend(); if (!t) return;
  if (myTurn() && top && top.t === 'discard') return legalNow().some(function (m) { return m.s === i; }) ? doMove({ k: 'discard', s: i }) : lineSay('This is the new tile: it stays. Throw away an older one.');
  if (myTurn() && UI.sel === i) { UI.sel = null; return render(); }
  if (myTurn() && !(top && !/^(castle|hall|white)$/.test(top.t)) && (UI.die == null || UI.die === 's' ? canStore(i) : litBy('place', function (m) { return m.s === i; }).length || litBy('oplace', function (m) { return m.s === i; }).length)) { touch(); if (UI.die === 's') UI.die = null; UI.sel = i; sfx('take'); return render(); }
  if (t.t === 'dbl') return treeCard(t, [], 'A die with the number of a free terrace plants them.');
  var c = VB.mapOf(me()).CELLS.filter(function (x) { return (x.col === t.t || t.t === 'way' || t.t === 'wild') && !me().estate[x.i]; });
  showTile(t, [], !c.length ? 'No empty space left for it.' : VB.placeTargets(me(), t, 0).length ? 'Goes on ' + VB.placeTargets(me(), t, 0).map(function (x) { return VB.mapOf(me()).CELLS[x].num; }).filter(function (x, k, a) { return a.indexOf(x) === k; }).sort().join(' or ') + ' next to your land.' : 'No space for it touches your land yet.');
}
function tapCell(ci) {
  var p = dockSeat(), t = p.estate[ci], lg = litBy('place', function (m) { return m.cell === ci; });
  if (lg.length) {
    touch(); if (lg[0].k === 'lay') return doMove(lg[0]); var by = {}; lg.forEach(function (m) { var x = p.store[m.s], k = x.t + (x.k || '') + (x.n || ''); by[k] = by[k] || m; }); var ks = Object.keys(by);
    if (ks.length === 1) return doMove(by[ks[0]]);
    return card('Which tile?', [h('h2', { text: 'Which tile goes here?' })], ks.map(function (k) { var x = p.store[by[k].s]; return { label: VB.tileName(x) + ': ' + gives(x), fn: function () { doMove(by[k]); } }; }));
  }
  if (t && t.crest && !inHand()) return crestCard(t.crest, []);
  if (t && !inHand()) return showTile(t, [], t.home ? 'Your first ' + VB.colWord('castle') + '. Build out from here.' : null);
  if (shownSeat() === UI.view) lineSay(whyNot(ci));
}
function whyNot(ci) {   /* a refused space says its reason */
  var p = me(), c = VB.mapOf(p).CELLS[ci], n = VB.colWord(c.col), t = UI.sel != null && p.store[UI.sel], f = VB.fields(G, UI.view).filter(function (x) { return x.id === c.reg; })[0];
  if (p.estate[ci]) return 'Not there: that space is full.';
  if (!c.nb.some(function (x) { return p.estate[x]; })) return (inHand() ? 'Not there yet: ' : 'A ' + n + ' space. ') + 'It must touch your land.';
  if (t && t.t !== c.col) return 'Not there: this is a ' + n + ' space.';
  if (!inHand()) return 'A ' + c.num + ' builds a ' + n + ' here. The field needs ' + f.left.length + ' for ' + f.now + '.';
  var h0 = p.store.filter(function (x) { return x.t === c.col; }); if (!h0.length) return 'You have no ' + n + ' tile in storage.';
  return h0.some(function (x) { return VB.placeTargets(p, x, 0).indexOf(ci) >= 0; }) ? 'Not there: this space needs a ' + c.num + '.' : 'Not there: this field already has that building.';
}
function tapGoods(g) {
  var lg = litBy('sell', function (m) { return m.v === g; }); if (lg.length) { touch(); return doMove(lg[0]); }
  if (myTurn() && inHand()) return lineSay(VB.GOODS[g] + ': ' + needNote(g, 'sell')); if (FG.what('goods')) return lineSay(FG.what('goods'));
  var p = dockSeat(), n = p.goods[g] || 0, M = myTurn() ? legalNow().filter(function (m) { return m.k === 'sell' && m.v === g; }) : [];
  card(VB.GOODS[g], [h('h2', { text: n + ' ' + VB.GOODS[g] }), h('p', { text: 'A ' + g + ' sells them all: ' + VB.saleVP(G, p, n) + ' points and ' + VB.saleSilver(G, p, n) + ' silver' + (p.know.saleWk ? ' and 1 worker.' : '.') })].concat(M.length ? [] : [h('p.tip', { text: needNote(g, 'sell') })]), optionsFor(M, 'Sell'));
}
function tapDie(i) {
  var p = me(); if (!myTurn()) return; if (pend()) return lineSay('First the free action, or skip it.'); if (p.used[i]) return lineSay('This die is used. It comes back next round.');
  touch(); UI.sel = null; if (UI.die === i) { UI.die = null; delete UI.bump[i]; } else { UI.die = i; UI.bump = {}; } sfx('take'); buzz(8); render();
}
function tapSilver() {
  if (!myTurn() || shownSeat() !== UI.view) return; if (UI.die === 's') { UI.die = null; UI.look = null; return render(); }
  var p = me(), c = VB.blackCost(p);
  if (!canBuy() && FG.what('silver')) return lineSay(FG.what('silver'));
  if (!canBuy()) return lineSay(G.noBlack ? 'Silver: 1 point each at the end.' : pend() ? 'First the free action, or skip it.' : p.bought ? 'You already bought a tile this turn.' : 'The back lane costs ' + c + ' silver, you have ' + p.silver + '.');
  touch(); UI.sel = null; UI.bump = {}; UI.die = 's'; sfx('coin'); render();
}
function tapWorkers() {
  var m = litBy('workers')[0]; if (m && myTurn()) { touch(); return doMove(m); }
  if (myTurn()) lineSay(FG.what('workers') || 'Workers turn a die: take a die, then touch + or \u2212.');
}
function showSeat(s) {
  if (sideOn() && G.n > 1) { UI.seen2 = s; return render(); }
  var d = $('#seatbody'), p = G.P[s]; d.innerHTML = '';
  d.appendChild(h('p', { text: p.vp + ' points, ' + p.silver + ' silver, ' + pl(p.workers, 'worker') + '. Dice: ' + p.dice.map(function (v, i) { return v + (p.used[i] ? ' (used)' : ''); }).join(', ') + '.' }));
  d.appendChild(h('p', { text: 'Crates: ' + (VB.goodsTypes(p).map(function (g) { return p.goods[g] + ' ' + VB.GOODS[g]; }).join(', ') || 'none') + '. Storage: ' + (p.store.map(VB.tileName).join(', ') || 'empty') + '.' }));
  var box = h('div.minies'); d.appendChild(box); renderEstate(box, s, Math.min(460, innerWidth - 60) / (7 * 1.732 + 0.4));
  VB.goals(G, s).forEach(function (k) { d.appendChild(h('p.tip', { text: 'Lore: ' + k.text })); });
  GX.drawer('seatd', s === UI.view ? 'Your estate' : G.seats[s].name + '\'s estate'); GX.show('seatd');
}
/* laptop: the pointer over a thing says in the line what it would do, before I touch it */
function peekText(e) {
  var m; if (!myTurn() || !e) return null; var id = e.id || '';
  if ((m = /^ec-(\d+)$/.exec(id))) { var x = lit().filter(function (q) { return q.k === 'place' && q.cell === +m[1]; })[0]; return x ? placeSay(x) : null; }
  if ((m = /^mt-(\d)-(\d)$/.exec(id))) { var t = G.depots[m[1]][m[2]]; return t ? VB.tileName(t).replace(/^Lore: /, '') + ': ' + (t.t === 'know' ? VB.tileText(t) : 'gives ' + gives(t) + '.') : null; }
  if ((m = /^gd-(\d)$/.exec(id))) return 'A ' + m[1] + ' sells them for ' + VB.saleVP(G, me(), me().goods[m[1]] || 0) + ' points and 1 silver.';
  return null;
}
function placeSay(m) {   /* the result of the build I am holding */
  var c = VB.fclone(G), s = VB.actor(G), t = G.P[s].store[m.s], r = VB.performMove(c, m), n = 0, why = []; if (!r.ok) return null;
  r.ev.forEach(function (ev) { if (ev.e === 'score' && ev.p === s) { n += ev.n; why.push(WHY[ev.why] || ev.why); } });
  var M = VB.mapOf(G.P[s]), R = M.REGIONS[M.CELLS[m.cell].reg]; if (c.pend.some(function (q) { return q.t === 'due'; }) && R.cells.every(function (x) { return c.P[s].estate[x]; })) { n += VB.fieldPts(c.P[s], R) + VB.PHASE_BONUS[Math.min(4, G.phase)]; why.push(WHY.region); }   /* alone: the field pays after the tile's question */
  var f = VB.fields(c, s).filter(function (x) { return x.id === R.id; })[0], g = { castle: 1, ship: 1, bld: 1, know: 1, mine: 1 }[t.t] && t.k !== 'tower' ? ', ' + gives(t) : '';
  return 'Build the ' + tlabel(t) + ' here: ' + (n ? pl(n, 'point') + ', ' + why.join(' and ') : 'field ' + f.have + ' of ' + f.size) + g + '.';
}

/* ---------------- moves, animation ---------------- */
function rectOf(id) { var e = document.getElementById(id); if (!e) return null; var r = e.getBoundingClientRect(); return r.width ? r : null; }
function srcFor(m, s) {
  if (FEEL.from && isHuman(s)) { var fr = FEEL.from; FEEL.from = null; return fr; }
  return rectOf(moveIds(m, s).filter(function (id) { return id && !/^x?(die|r|ec)-/.test(id); })[0]);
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
function popAt(r, txt, cls) { if (!r || UI.fast) return; var n = document.querySelectorAll('.popn').length; var e = h('div.popn' + (cls || ''), { text: txt, style: 'left:' + Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)) + 'px;top:' + Math.max(60, r.top - 26 - n * 34) + 'px' }); document.body.appendChild(e);
  var hw = e.offsetWidth * .54 + 4; e.style.left = Math.max(hw, Math.min(innerWidth - hw, r.left + r.width / 2)) + 'px';   /* a long one stays inside the screen */
  var o = [].slice.call(document.querySelectorAll('.popn')).filter(function (x) { return x !== e; });
  if (o.length) { var hi = Math.min.apply(null, o.map(function (x) { return x.offsetTop; })), lo = Math.max.apply(null, o.map(function (x) { return x.offsetTop + x.offsetHeight; })), y = e.offsetTop;
    if (y + e.offsetHeight + 4 > hi && y < lo + 4) e.style.top = (hi - e.offsetHeight - 6 >= 56 ? hi - e.offsetHeight - 6 : lo + 6) + 'px'; }
  setTimeout(function () { e.remove(); }, 2600); }
function ribbon(a, b) {
  if (!a || !b || UI.fast) return; var x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
  var len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1);
  var e = h('div.ribbon', { style: 'left:' + x1 + 'px;top:' + y1 + 'px;width:' + len + 'px;--a:' + ang + 'rad' }); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 800);
}
function doMove(m) {
  if (!m || UI.busy) return Promise.resolve(); var mine = UI.moveSeq = (UI.moveSeq || 0) + 1; gateOff(); popsOff(); noteOff(); UI.ring = null;
  var s = VB.actor(G), waited = !!G.wait, riv = !isHuman(s); if (!riv) UI.last = null;
  var src = srcFor(m, s), vp0 = G.P.map(function (p) { return p.vp; }), parts = [], won = { n: 0, why: [] }, prevCell = UI.lastCell, sold = !riv && m.k === 'sell' ? [] : null, ord0 = nextFirst();
  if (m.k === 'end') UI.undo = []; else if (!riv && !lesson()) (UI.undo = UI.undo || []).push({ g: JSON.stringify(G), u: JSON.stringify({ bump: UI.bump, chain: UI.chain, lastCell: UI.lastCell, die: UI.die, first: UI.first }) });
  /* two equal dice are one entry in the engine: the die I hold is the one that turns over */
  var want = !riv && typeof m.die === 'number' && typeof UI.die === 'number' && UI.die !== m.die ? UI.die : null, hadPend = !!pend();
  var said = m.k === 'end' || m.k === 'skip' ? '' : describe(m, s).replace(/^You (\w+?)s\b/, 'You $1'), r = VB.performMove(G, m); if (!r.ok) { if (UI.undo) UI.undo.pop(); sfx('bad'); lineSay('That does not fit there.'); render(); return Promise.resolve(); }
  if (want != null) G.P[s].used = [G.P[s].used[1], G.P[s].used[0]];
  r.ev.forEach(function (ev) { if (ev.e === 'score') srcAdd(ev.p, ev.why, ev.n); });
  if (UI.first) FG.after(m, r.ev);
  if (typeof m.die === 'number') { delete UI.bump[want != null ? want : m.die]; UI.die = null; } if (m.k === 'buy') UI.die = null; if (m.k === 'end') { UI.bump = {}; UI.die = null; }
  UI.busy = true; UI.sel = null; UI.lay = null; UI.askOff = -1; if (!riv) UI.look = null; if (/^(otake|oplace)$/.test(m.k)) UI.orch = 1; else if (m.k === 'place' || m.k === 'end') UI.orch = 0;
  if (m.k === 'end') UI.chain = 0; else if (m.k !== 'discard' && m.k !== 'skip') UI.chain = hadPend ? UI.chain + 1 : 1;
  UI.vpHold = vp0;
  render();
  var g0 = G, seq = Promise.resolve(), why0 = m.k === 'sell' ? 'goods sold' : m.k === 'buy' ? 'tile bought' : m.k === 'workers' ? 'hired' : '', built = r.ev.filter(function (ev) { return ev.e === 'place'; })[0];
  function riSay() {   /* what his move brought, in at most 12 words: the reasons go first when it gets long */
    var a = said.replace(/, (using|free) .*$| (on|with) a \d.*$/, '') + ': ', n = won.n ? ['+' + pl(won.n, 'point')] : [], full = a + n.map(function (x) { return x + (won.why.length ? ' (' + won.why.join(', ') + ')' : ''); }).concat(parts).join(', ') + '.';
    setCap(full.split(' ').length <= 12 ? full : a + n.concat(parts).slice(0, 3).join(', ') + '.');
  }
  function gain(id, txt, why) { if (riv) { if (/^-/.test(txt)) return; parts.push(txt); riSay(); } else if (sold) sold.push(txt); else popAt(rectOf(pid(s, id)), txt + (why ? ', ' + why : '')); }
  r.ev.forEach(function (ev) {
    seq = seq.then(function () {
      if (G !== g0) return;   /* a new game started meanwhile */
      if (ev.e === 'die') { var de = document.getElementById(pid(ev.p, 'die-' + (want != null ? want : ev.die))); if (de && de.animate && !UI.fast) de.animate([{ transform: 'rotateY(0) translateY(-8px)' }, { transform: 'rotateY(180deg)' }], { duration: animMs(300) || 1 }); return; }
      var be = boxEvent(ev, riv); if (be) return be;
      if (ev.e === 'take') { sfx('take'); return fly(src, pid(ev.p, 'st-' + G.P[ev.p].store.indexOf(ev.tile)), ev.tile); }
      if (ev.e === 'place') {
        sfx(UI.chain > 1 ? 'chain' : 'place'); why0 = tlabel(ev.tile); UI.lastCell = ev.cell; var dst = pid(ev.p, 'ec-' + ev.cell);
        if (ev.chain && prevCell != null) ribbon(rectOf(pid(ev.p, 'ec-' + prevCell)), rectOf(dst));
        return fly(src || rectOf(pid(ev.p, 'st-0')), dst, ev.tile).then(function () { buzz(10); var el = document.getElementById(dst); el && el.animate && el.animate([{ transform: 'translate(-50%,-50%) scale(1.25)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: animMs(260) || 1 }); return moment(ev, G.P[ev.p]); });
      }
      if (ev.e === 'goods') { sfx('take'); return Promise.all((ev.goods || []).slice(0, 4).map(function (g, k) { return wait(animMs(k * 90)).then(function () { return flyEl(crateEl(g), src && { left: src.left + k * 14, top: src.top, width: 28 }, (function (b) { return b && b.getBoundingClientRect(); })(document.querySelector('#' + pid(ev.p, 'gd-' + g) + ' .crate'))); }); })); }
      if (ev.e === 'sell') { sfx('sell'); return flyEl(crateEl(ev.g), src && { left: src.left, top: src.top, width: 40 }, scoreEl(ev.p) && scoreEl(ev.p).getBoundingClientRect()); }
      if (ev.n < 0) return;   /* what I pay I have just paid with my own hand */
      if (ev.e === 'silver') return gain('r-silver', (ev.n > 0 ? '+' : '') + ev.n + ' silver', why0);
      if (ev.e === 'workers') return gain('r-workers', (ev.n > 0 ? '+' : '') + ev.n + (Math.abs(ev.n) === 1 ? ' worker' : ' workers'), why0);
      if (ev.e === 'track' && nextFirst() !== ord0 && nextFirst() === ev.p) return gain('ec-' + UI.lastCell, riv ? 'now plays first' : 'You play first next round');
      if (ev.e === 'score') {
        sfx(ev.why === 'region' || ev.why === 'colour' ? 'big' : 'score'); var why = '+' + ev.n + (ev.n === 1 ? ' point' : ' points') + (WHY[ev.why] ? ', ' + WHY[ev.why] : ''), at = ev.cell != null && rectOf(pid(ev.p, 'ec-' + ev.cell)) || rectOf('prompt');
        if (ev.why === 'region' && ev.cell != null) { flashRegion(ev.cell, far(ev.p) ? 'x' : '', ev.p); if (!riv && sideOn()) why += ' (' + V_early(ev.n) + ')'; }
        if (riv) { won.n += ev.n; if (WHY[ev.why] && ev.why !== 'goods') won.why.push(WHY[ev.why]); riSay(); } else if (sold) sold.unshift(why.replace(', goods sold', '')); else popAt(ev.why === 'region' && window.EST3 && EST3.under(ev.p, ev.cell) || at, why, ev.why === 'region' || ev.why === 'colour' ? '.bigp' : '');
        return flyPts(at, scoreEl(ev.p), '+' + ev.n).then(function () { UI.vpHold && (UI.vpHold[ev.p] += ev.n); renderBar(); return wait(animMs(250)); });
      }
      if (ev.e === 'end') sfx('end');
    });
  });
  return seq.then(function () {
    if (G !== g0 || mine !== UI.moveSeq) return; UI.vpHold = null;
    if (!pend() && UI.chain >= 3 && m.k !== 'end' && m.k !== 'discard') chainParty(UI.chain, s);
    if (riv && !/^(end|skip|put|stew)$/.test(m.k)) return tapOn();
  }).then(function () {
    if (G !== g0 || mine !== UI.moveSeq) return; UI.busy = false; save(); if (!riv) UI.cap = '';
    if (m.k === 'end' || m.k === 'stew' || waited && !G.wait) return onTurnChange();
    if (G.wait && isHuman(VB.actor(G))) { UI.across = null; UI.quick = false; }
    render(); schedule();
    if (sold && sold.length) lineSay('Sold: ' + sold.join(', ') + '.' + (!myTurn() || pend() || sold.length > 3 ? '' : G.P[VB.actor(G)].used[0] && G.P[VB.actor(G)].used[1] ? ' End your turn.' : ' Touch a die.'));
  });
}
function V_early(n) { var b = VB.PHASE_BONUS[Math.min(4, G.phase)]; return (n - b) + ' for its size, ' + b + ' for ' + VB.PHASES[Math.min(4, G.phase)]; }
function nextFirst() { var b = 0; for (var i = 1; i < G.n; i++) if (VB.ahead(G, i, b) < 0) b = i; return b; }
function undoMove() {
  if (UI.busy || !UI.undo || !UI.undo.length) return; var x = UI.undo.pop();
  G = JSON.parse(x.g); Object.assign(UI, JSON.parse(x.u)); UI.lay = null; UI.askOff = -1; UI.sel = null; UI.look = null; UI.cap = ''; UI.ring = null; UI.stake = null; UI.moveSeq++; popsOff(); noteOff(); closeTile(); save(); render();
}
/* the end of a season is a moment: what it brought both of us, what the mines pay, what the next one is worth */
function seasonCard(ph) {
  return new Promise(function (go) {
    var prev = G.srcAt || {}, rs = G.n > 1 ? rivalSeat() : null, who = [UI.view].concat(rs != null && rs !== UI.view ? [rs] : []), dif = who.map(function (s) { var a = srcOf(s), b = prev[s] || {}, o = {}, t = 0; for (var k in a) { o[k] = a[k] - (b[k] || 0); t += o[k]; } o.sum = t; return o; });
    var tb = h('table.ptab.big'); tb.appendChild(h('tr', {}, [h('th', { text: 'This season' })].concat(who.map(function (s) { return h('th', { text: G.seats[s].name.split(' ')[0] }); }))));
    SRC_ORDER.forEach(function (k) { if (dif.some(function (o) { return o[k] > 0; })) tb.appendChild(h('tr', {}, [h('td', { text: SRC_LBL[k].charAt(0).toUpperCase() + SRC_LBL[k].slice(1) })].concat(dif.map(function (o) { return h('td', { text: '+' + (o[k] || 0) }); })))); });
    tb.appendChild(h('tr.tot', {}, [h('td', { text: 'Total now' })].concat(who.map(function (s) { return h('td', { text: String(G.P[s].vp) }); }))));
    var mines = G.order.map(function (s) { var n = 0; for (var k in G.P[s].estate) if (G.P[s].estate[k].t === 'mine') n++; return n ? G.seats[s].name + ' +' + n : ''; }).filter(Boolean).join(', ');
    var tv = $('#tv'); tv.innerHTML = ''; tv.onclick = null;
    tv.appendChild(h('div.card.seasonc.s' + ph, { role: 'dialog', 'aria-label': VB.PHASES[ph] + ' ends' }, [h('h2', { text: VB.PHASES[ph] + ' ends' }), tb, mines ? h('p', { text: 'Mines pay silver: ' + mines + '.' }) : null,
      h('p.next', {}, [h('b', { text: VB.PHASES[ph + 1] + ': ' }), document.createTextNode('new tiles at the market. Closing a field now pays ' + VB.PHASE_BONUS[ph + 1] + ' extra, before it was ' + VB.PHASE_BONUS[ph] + '.')]),
      h('div.acts', {}, [h('button.btn', { type: 'button', id: 'seasonB', text: 'Start ' + VB.PHASES[ph + 1], onclick: function () { tv.hidden = true; go(); } })])]));
    tv.hidden = false; sfx('big'); countUp(tb);
  });
}
function snapSeason() { G.srcAt = {}; G.P.forEach(function (p, s) { G.srcAt[s] = srcOf(s); }); }
function onTurnChange() {   /* what happens to the table between turns, one thing after the other; then the next seat */
  var a = VB.actor(G), g0 = G, q = [], n = UI.moveSeq, ok = function () { return G === g0 && n === UI.moveSeq; }; UI.busy = true; UI.bump = {}; UI.look = null; UI.chain = 0; UI.lastCell = null;
  if (G.wait) { UI.busy = false; UI.cap = ''; UI.ring = null; if (isHuman(a)) { UI.across = null; UI.quick = false; } render(); schedule(); return Promise.resolve(); }   /* the season ends: crests first */
  if (G.over) q.push(function () { return tell('The last season is over. Time to count the points.'); });
  else if (G.turn % G.n === 0 && G.ti === 0) {
    var gd = G.goodsAt[G.white], crate = gd && gd.length ? gd[gd.length - 1] : 0;
    if (G.round === 0 && G.phase > 0) {
      q.push(function () { UI.across = null; render(); if (FG.over()) return FG.stageEnd(); if (still()) return; return seasonCard(G.phase - 1); });
      q.push(function () { snapSeason(); });
    } else if (FG.over()) q.push(function () { UI.across = null; return FG.stageEnd(); });
    else if (crate && !UI.quick) q.push(function () { return tell(G.lost ? 'Round ' + (G.round + 1) + ': ' + VB.GOODS[crate] + ' comes to stall ' + G.white + ', a tile leaves stall ' + G.lost.v + '.' : 'Round ' + (G.round + 1) + ': the white die brings ' + VB.GOODS[crate] + ' to stall ' + G.white + '.', ['wdie', 'gs-' + G.white]); });
  }
  if (!G.over && isHuman(a) && UI.lastHuman !== a && G.seats.filter(function (s) { return s.human; }).length > 1) q.push(function () { return tell('Pass the device to ' + G.seats[a].name + '.', null, true); });
  return q.reduce(function (pr, f) { return pr.then(function () { if (ok()) return f(); }); }, Promise.resolve()).then(function () {
    if (!ok()) return; UI.busy = false; UI.cap = ''; UI.ring = null;
    if (UI.rv && (isHuman(a) || G.over)) { UI.last = lastOf(UI.rv); UI.rv = null; }
    if (isHuman(a) || G.over) { UI.quick = false; UI.across = null; UI.look = null; UI.lastHuman = a; }
    save(); render(); if (G.over) return gameOver(); if (isHuman(a)) rollTray(a); schedule();
  });
}
function schedule() {
  clearTimeout(UI.aiT); if (!G || G.over || UI.busy || UI.replay || tvOpen() || (window.GXR && GXR.isOpen())) return;
  if (isHuman(VB.actor(G))) return;
  UI.aiT = setTimeout(function () { if (window.GXR && GXR.isOpen() || UI.busy || !G || G.over || isHuman(VB.actor(G))) return; aiPlay(UI.first ? FG.rival() : VB.aiMove(G)); }, UI.fast ? 5 : UI.quick ? 60 : 180);
}

/* ---------------- game start / end ---------------- */
function startGame(o) {
  o = o || {}; clearTimeout(UI.aiT);
  var n = o.n || 2, seats = [];
  for (var i = 0; i < n; i++) seats.push(i === 0 ? { name: o.myName || 'You', human: true } : { name: (o.names && o.names[i]) || VB.SEATNAME[i], human: !!(o.hot && o.hot[i]), ai: o.ai || 'normal', style: o.style || null });
  (o.rivals || []).forEach(function (r, i) { Object.assign(seats[i + 1], r); });   /* journey: every rival has a name, a way of playing and a skill */
  G = o.G || VB.newGame({ n: n, teams: !!o.teams, seed: o.seed, phases: o.phases || 5, rounds: o.rounds, seats: seats, bonus: o.bonus, noBlack: o.noBlack, map: o.map, keep: o.keep, sameMap: o.sameMap, rule: o.rule, box: o.box, maps: o.maps, keeps: o.keeps, target: o.target });
  if (!G.box) G.box = {};   /* a game saved before the add-ons */
  if (UI.gate) { clearTimeout(UI.gate.t); UI.gate = null; document.body.classList.remove('gated'); }
  Object.assign(UI, { view: 0, undo: [], sel: null, lay: null, orch: 0, askOff: -1, die: null, look: null, chain: 0, busy: false, across: null, vpHold: null, ring: null, last: null, rv: null, replay: null, quick: false, cap: '', note: null, bump: {}, stake: null, said: [], first: o.first || null, mode: o.mode || 'quick', lastHuman: -1, seen2: null, touched: !!o.told || UI.touched, lastCell: null, moveSeq: (UI.moveSeq || 0) + 1 });
  UI.camp = UI.mode === 'story'; if (!G.srcAt) snapSeason(); popsOff();
  $('#start').hidden = true; $('#rs').hidden = true; $('#tv').hidden = true; FEEL.cam = { z: 1, x: 0, y: 0 };
  save(); render(); musSync(); if (isHuman(VB.actor(G))) rollTray(VB.actor(G)); schedule();
}
function resume() { var g = null; try { g = JSON.parse(localStorage.getItem('vob_save')); } catch (e) { } if (!g || g.v !== 2) return showTitle(); VB.oldSave(g); startGame({ G: g, told: true }); }
function marginLine(won) {   /* the words match the gap: never 'close one' after a 50-point loss */
  var vs = G.P.map(function (p) { return p.vp; }), n = Math.abs(vs[0] - (won ? Math.max.apply(null, vs.slice(1)) : Math.max.apply(null, vs)));
  if (G.teams) n = Math.abs(G.teamVP[0] - G.teamVP[1]);
  if (n === 0) return won ? 'Tied on points: you win the tie-break.' : 'Tied on points: lost on the tie-break.';
  return (won ? VSTORY.quickWin : VSTORY.quickLose)[n <= 8 ? 'close' : n <= 25 ? 'clear' : 'big'].replace('N', pl(n, 'point'));
}
function decided() {   /* one line on what decided it: the source with the largest gap between the winner and the best other */
  if (G.n < 2 || G.teams) return ''; var w = G.rank[0], l = G.rank[1], A = srcOf(w), B = srcOf(l), k = SRC_ORDER.slice().sort(function (x, y) { return (A[y] || 0) - (B[y] || 0) - (A[x] || 0) + (B[x] || 0); })[0], d = (A[k] || 0) - (B[k] || 0);
  return d > 0 ? 'What decided it: ' + SRC_LBL[k] + ', ' + (A[k] || 0) + ' to ' + (B[k] || 0) + '.' : '';
}
function gameOver() { try { if (UI.first) FG.clear(); else if (UI.mode === 'quick') localStorage.removeItem('vob_save'); } catch (e) { } musSync(); showResult(); }
function showResult() {
  var rs = $('#rs'); toastOff(); rs.innerHTML = ''; var c = h('div.card', { role: 'dialog', 'aria-label': 'Result' });
  var w = G.winner, you = G.seats.filter(function (s) { return s.human; }).length === 1, won = G.teams ? w % 2 === 0 : w === 0; c.classList.add(won || !you ? 'rwin' : 'rlose'); setTimeout(function () { sfx(won ? 'big' : 'bad'); }, 150);
  var ra = won && you ? 'ui-result-win' : 'ui-result-lose'; var fin = window.EST3 && EST3.finished(Math.min(400, innerWidth - 110)); if (fin) c.appendChild(fin); else if (ART.img[ra]) c.appendChild(h('div.rart', { 'data-art': ra }));
  c.appendChild(h('h2', { text: G.solo ? (won ? 'Every space built. You win.' : 'So close: ' + G.soloFilled + ' of ' + VB.mapOf(G.P[0]).CELLS.length + ' spaces') : G.teams ? (won ? 'Your team wins, ' + G.teamVP[0] + ' to ' + G.teamVP[1] : G.seats[1].name + ' and ' + G.seats[3].name + ' win, ' + G.teamVP[1] + ' to ' + G.teamVP[0]) : you ? (w === 0 ? 'You win!' : G.seats[w].name + ' wins this time') : G.seats[w].name + ' wins' }));
  var tb = h('table.rsrc'), SR = G.rank.map(function (s) { return srcOf(s); }), vp = G.teams ? G.teamVP : G.P.map(function (x) { return x.vp; });
  var flag = 'token-banner-' + (w < 0 ? 0 : w), hero = h('div.hero', {}, [ART.img[flag] ? h('div.emb.flag', { 'data-art': flag }) : h('div.emb', { text: (G.solo || w < 0 ? 'Y' : G.teams ? (won ? 'Y' : G.seats[1].name) : G.seats[w].name).charAt(0).toUpperCase() }),
    h('div.hbig', { text: G.x10 ? G.soloFilled + ' of 37 built' : G.solo ? G.P[0].vp + ' points' : vp.join(' \u2013 ') + (G.seats.length === 2 ? ', by ' + Math.abs(vp[0] - vp[1]) : '') })]);
  var mine = SR[G.rank.indexOf(0)] || {}, hl = SRC_ORDER.map(function (k) { return [SRC_LBL[k], mine[k] || 0]; }).filter(function (x) { return x[1] > 0; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 3);
  hero.appendChild(h('ul.hl', {}, hl.map(function (x) { return h('li', { text: x[0] + ' ' + x[1] }); }))); c.appendChild(hero);
  var dl = decided(); if (dl) c.appendChild(h('p.decided', { text: dl }));
  tb.appendChild(h('tr', {}, [''].concat(G.rank.map(function (s) { return G.seats[s].name; })).map(function (x) { return h('th', { text: x }); })));
  SRC_ORDER.forEach(function (k) { if (!SR.some(function (o) { return o[k] > 0; })) return; tb.appendChild(h('tr', {}, [h('td', {}, [document.createTextNode(SRC_LBL[k]), FG.rowWhy(k) ? h('span.rwhy', { text: FG.rowWhy(k) }) : null])].concat(SR.map(function (o) { return h('td', { text: String(o[k] || 0) }); })))); });
  tb.appendChild(h('tr.tot', {}, [h('td', { text: 'Total' })].concat(G.rank.map(function (s) { return h('td', { text: String(G.P[s].vp) }); }))));
  var det = h('details.det', {}, [h('summary', { text: 'All points' })]); if (UI.first) det.open = true; det.appendChild(tb); countUp(tb); c.appendChild(det);
  { var vline = G.solo ? (won ? VSTORY.soloWin : VSTORY.soloLose) : UI.camp ? null : marginLine(won); if (vline) c.appendChild(h('p.voice', { text: vline })); }
  var cd = null; try { cd = UI.camp && GXC.active(); } catch (e) { }
  if (cd) {   /* journey: which goal decided the stop and which of the others were met */
    var M = VBJ.metrics(G), ok0 = false; try { ok0 = M.won && VBJ.testOk(cd.stars[0].test, M); } catch (e) { }
    c.appendChild(h('p', { style: 'font-weight:800;margin:8px 0 2px', text: ok0 ? 'Stop won: ' + cd.goal.text.replace(/\.$/, '') + ' ✓' : 'Not yet: ' + cd.goal.text.replace(/\.$/, '') + (M.won || /^win/i.test(cd.goal.text) ? '.' : ', and win the game.') }));
    var ul = h('ul', { style: 'margin:2px 0;padding-left:20px' }); cd.stars.forEach(function (st, i) { var g = VBJ.testOk(st.test, M); ul.appendChild(h('li', { text: (g ? '★ ' : '☆ ') + st.text + (g ? ', done' : ', not yet') + (i === 0 ? ' (main goal)' : '') })); });
    c.appendChild(ul);
  }
  var ac = h('div.acts', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' });
  if (cd) ac.appendChild(h('button.btn', { type: 'button', id: 'campfin', text: 'Go on', onclick: function () { rs.hidden = true; try { GXC.finish(G); } catch (e) { console.error(e); } } }));
  else if (UI.first) ac.appendChild(h('button.btn', { type: 'button', id: 'fullB', text: 'Play the full game', onclick: FG.full }));
  else ac.appendChild(h('button.btn', { type: 'button', id: 'again', text: 'Play again', onclick: function () { startGame(Object.assign({}, UI.lastOpts)); } }));
  ac.appendChild(h('button.btn.alt', { type: 'button', id: 'lookB', text: 'Look at the board', onclick: function () { rs.hidden = true; } }));
  if (!UI.camp) ac.appendChild(h('button.btn.alt', { type: 'button', id: 'titleB', text: 'Menu', onclick: showTitle }));
  if (UI.first) ac.classList.add('firstacts'); c.appendChild(ac); rs.appendChild(c); rs.hidden = false; try { artApply(rs); } catch (e) { }
  try { if (!UI.camp && !UI.first && window.GNS && GNS.result) GNS.result({ game: 'vale-of-banners', mode: 'quick', won: won, score: G.P[0].vp }); } catch (e) { }
}

/* ---------------- title + quick setup ---------------- */
var SET = { alone: '', stew: 0, deal: '', n: 2, ai: 'normal', hot: 0, teams: 0, map: 1, keep: null, maps: {}, keeps: {} };
function showTitle() {
  if (window.EST3) EST3.free();
  replayOff(); clearTimeout(UI.aiT); UI.moveSeq = (UI.moveSeq || 0) + 1; UI.busy = false; UI.first = null; gateOff(); try { GXST.close(); } catch (e) { } try { GXC.close(); } catch (e) { } GX.close && GX.close();
  var st = $('#start'); st.innerHTML = ''; st.hidden = false; $('#rs').hidden = true; $('#tv').hidden = true;
  var c = h('div.tcard'), known = FG.done(), mid = FG.saved();
  c.appendChild(h('h1', { text: 'Vale of Banners' }));
  c.appendChild(h('p.sub', { text: 'You are the steward of an estate. Close its fields before your neighbour does. Most points after five seasons wins.' }));
  c.appendChild(h('button.btn' + (known ? '.sec' : '.big'), { type: 'button', id: 'tutB', 'data-a': 'tut', text: mid ? 'Go on: first game, stage ' + mid.f.stage + ' of ' + FG.STAGES : 'First game: learn in ' + FG.STAGES + ' stages', onclick: FG.resume }));
  c.appendChild(h('button.btn' + (known ? '.big' : '.sec'), { type: 'button', id: 'quickB', 'data-a': 'start', html: 'Play the full game<small>' + boxLine() + '</small>', onclick: showSetup }));
  if (hasSave()) c.appendChild(h('button.btn.alt', { type: 'button', id: 'resumeB', text: 'Continue saved game', onclick: resume }));
  c.appendChild(h('button.btn.alt', { type: 'button', id: 'storyB', html: 'Journey<small>' + VBJ.line() + '</small>', onclick: VBJ.open }));
  c.appendChild(h('div.tpair', {}, [h('button.btn.alt', { type: 'button', id: 'howB', text: 'Rules', onclick: function () { GX.show('rulesd'); } }), h('button.btn.alt', { type: 'button', id: 'boxesB', 'data-a': 'boxes', text: 'Boxes and cards' })]));
  st.appendChild(c); try { artApply(st); } catch (e) { } musSync();
}
function showSetup() {
  var st = $('#start'); st.innerHTML = ''; var c = h('div.tcard');
  c.appendChild(h('h1', { text: 'Full game' }));
  function seg(label, opts, cur, set) {
    var r = h('div.srow', {}, [h('span', { text: label })]), s = h('div.seg');
    opts.forEach(function (o) { s.appendChild(h('button' + (cur === o[0] ? '.on' : '') + (SET.pulse === label + '|' + o[0] ? '.pulse' : ''), { type: 'button', text: o[1], 'aria-pressed': cur === o[0] ? 'true' : 'false', onclick: function () { if (cur === o[0]) { SET.tick = (SET.tick || 0) + 1; SET.note = label + ': ' + o[1] + (SET.tick % 2 ? ' is already chosen. Tap Start.' : ' is chosen. Tap Start to play.'); SET.pulse = label + '|' + o[0]; showSetup(); return; } SET.note = ''; SET.pulse = ''; set(o[0]); showSetup(); } })); });
    r.appendChild(s); return r;
  }
  c.appendChild(seg('Players', [[1, 'Solo'], [2, '2'], [3, '3'], [4, '4']], SET.n, function (v) { SET.n = v; SET.hot = Math.max(0, Math.min(SET.hot, v - 1)); }));
  if (SET.n === 1) c.appendChild(seg('Alone', [['', 'My estate'], ['x10', 'River land'], ['x14', 'Paper rival']], SET.alone, function (v) { SET.alone = v; }));
  if (SET.n > 1) {
    c.appendChild(seg('Computer players', [['gentle', 'Gentle'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], SET.ai, function (v) { SET.ai = v; }));
    var hs = [[0, 'None']]; for (var i = 1; i < SET.n; i++) hs.push([i, String(i)]);
    c.appendChild(seg('Friends on this device', hs, SET.hot, function (v) { SET.hot = v; }));
    if (SET.n === 4) c.appendChild(seg('Teams', [[0, 'Each alone'], [1, '2 v 2'], [2, '2 v 2, one estate']], SET.teams, function (v) { SET.teams = v; }));
    else c.appendChild(seg('Paper steward', [[0, 'No'], [1, 'One more rival']], SET.stew, function (v) { SET.stew = v; }));
  }
  wayOpts(c, showSetup); var B = boxOn(), alone = SET.n === 1 && B.x10, fixed = B.x9 ? B.x9b ? 32 : 31 : alone ? B.x10b ? 34 : 33 : 0, dealt = boxDeal();
  if (SET.map > 10 && !contestOn(SET.map)) { SET.map = 1; SET.keep = null; }
  for (var q = 0; q <= SET.hot && !dealt && !(fixed && q > 1); q++) (function (q) {
    var no = fixed || (q ? SET.maps[q] || SET.map : SET.map), who = q ? 'Friend ' + q : 'Your';
    c.appendChild(h('button.estrow', { type: 'button', id: q ? 'estB' + q : 'estB', 'aria-label': (q ? who + '\'s' : who) + ' estate: number ' + no + '. Tap to choose another', onclick: function () { showEstates(q, fixed); } },
      [h('span.estpic', { html: estateSvg(no, 84) }), h('span', {}, [h('b', { text: fixed ? alone ? 'Land by the river' : 'One estate for two' : (SET.hot ? (q ? who : 'You') + ': estate ' : 'Estate ') + no }), h('span', { text: fixed ? 'Choose the keep you start from.' : q ? 'Pass the device to choose.' : SET.map === 1 ? 'The first-game estate. Everybody plays it.' : SET.n > 1 ? 'The computer players draw theirs.' : 'Your own choice.' }), h('u', { text: fixed ? 'Choose' : 'Choose from ' + (10 + VB.contestNos(BOXSET).length + (BOXSET.x1 ? 8 : 0) + (BOXSET.x4 ? 8 : 0)) })])]));
  })(q);
  if (dealt) c.appendChild(h('button.estrow', { type: 'button', id: 'estB', onclick: function () { showEstates(0); } }, [h('span', {}, [h('b', { text: { any: 'Estates: surprise me', x1: 'Estates: more estates', x4: 'Estates: boundary stones' }[dealt] }), h('span', { text: dealt === 'any' ? 'Any of the estates that are switched on.' : 'Everybody is dealt one of these eight.' }), h('u', { text: 'Choose' })])]));
  c.appendChild(h('button.estrow.boxrow0', { type: 'button', id: 'boxB', onclick: showBoxes }, [h('span', {}, [h('b', { text: 'Add-ons' }), h('span', { text: boxLine() + '.' }), h('u', { text: 'Choose' })])]));
  c.appendChild(h('p.tip', { text: SET.note ? SET.note : SET.n === 1 && B.x14 ? 'You against a rival played by cards. It is hard to beat.' : SET.n === 1 && B.x10 ? 'Fill the river land in 25 rounds. Very few manage it.' : SET.n === 1 ? 'Solo: 25 rounds. Fill all 37 spaces to win. Very few manage it.' : SET.n === 4 && (SET.teams || B.x9) ? 'You and Saffron against Azure and Violet. Partners share everything.' : SET.hot ? 'Pass the device when it tells you to.' : 'You against ' + (SET.n - 1) + ' computer player' + (SET.n > 2 ? 's' : '') + '.' + (SET.n === 2 ? ' About 25 minutes.' : '') }));
  c.appendChild(h('button.btn.big', { type: 'button', id: 'goB', 'data-a': 'start', text: 'Start', onclick: function () { SET.note = ''; SET.pulse = '';
    var hot = {}, names = {}; for (var k = 1; k <= SET.hot; k++) { hot[k] = true; names[k] = 'Friend ' + k; }
    if (dealt === 'any') { var from = ['map'].concat(BOXSET.x1 ? 'x1' : [], BOXSET.x4 ? 'x4' : []), to = from[Math.floor(Math.random() * from.length)]; B = boxOn(to); }   /* one of the kinds of estates, then one of that kind */
    var anyMap = VB.MAPS.filter(function (m) { return !m.box || contestOn(m.no); });
    UI.lastOpts = { n: SET.n, ai: SET.ai, hot: hot, names: names, teams: SET.n === 4 && !!SET.teams, map: dealt === 'any' ? anyMap[Math.floor(Math.random() * anyMap.length)].no : SET.map, keep: dealt ? null : SET.keep, box: Object.keys(B).length ? B : undefined, target: B.x10 ? B.x10t || 30 : undefined };
    if (SET.hot && !dealt && !fixed) { var ms = [SET.map], kp = [SET.keep]; for (k = 1; k <= SET.hot; k++) { ms[k] = SET.maps[k] || SET.map; kp[k] = SET.keeps[k]; } if (ms.some(function (x) { return x !== 1; }) || kp.some(function (x) { return x != null; })) { UI.lastOpts.maps = ms; UI.lastOpts.keeps = kp; } } if (fixed) UI.lastOpts.keeps = [SET.fkeep, SET.fkeep2];
    startGame(UI.lastOpts);
  } }));
  c.appendChild(h('button.btn.alt', { type: 'button', id: 'backB', text: 'Back', onclick: showTitle }));
  st.appendChild(c);
}

/* contest estates (VB.CONTEST): on when their box is switched on. The one place that knows which box adds which estate */
function contestOn(no) { return VB.contestNos(BOXSET).indexOf(no) >= 0; }
function estateSvg(no, w, keep) {   /* one estate as a small drawn map; keep = show numbers and mark this start keep (big view) */
  var M = VB.MAPS[no - 1], S = (w - 4) / (M.w * 1.732), H = S * (M.h * 1.5 + .7), big = keep != null, out = '';
  M.CELLS.forEach(function (c) {
    var xy = cellXY(c, S, w, H), pts = [30, 90, 150, 210, 270, 330].map(function (a) { a *= Math.PI / 180; return (xy.x + S * Math.cos(a)).toFixed(1) + ',' + (xy.y + S * Math.sin(a)).toFixed(1); }).join(' ');
    out += '<polygon points="' + pts + '" fill="' + VB.COLHEX[c.col] + '" stroke="#f4ecd8" stroke-width="' + (big ? 1 : .5) + '"' + (big && c.col === 'castle' ? (M.STARTS.indexOf(c.i) < 0 ? '' : ' data-keep="' + c.i + '" style="cursor:pointer"') : '') + '/>';
    if (big) out += '<text x="' + xy.x.toFixed(1) + '" y="' + (xy.y + Math.min(6, S * .36)).toFixed(1) + '" text-anchor="middle" font-size="' + Math.min(16, S * 1.05).toFixed(1) + '" font-weight="800" pointer-events="none" fill="' + (/castle|ship|mine/.test(c.col) ? '#fff' : '#2a2014') + '">' + c.num + '</text>';
    if (big && c.i === keep) out += '<circle cx="' + xy.x.toFixed(1) + '" cy="' + xy.y.toFixed(1) + '" r="' + (S * .72).toFixed(1) + '" fill="none" stroke="#ffd23a" stroke-width="4" pointer-events="none"/>';
  });
  return '<svg width="' + w + '" height="' + H + '" viewBox="0 0 ' + w + ' ' + H + '" aria-hidden="true">' + out + '</svg>';
}
function showEstates(q, fixed) {   /* the estates of the box: pick one, then the dark green space to start from. q = which player on this device; fixed = the one estate of a special box */
  q = typeof q === 'number' ? q : 0; var no = fixed || (q ? SET.maps[q] || SET.map : SET.map), kk = fixed ? q ? SET.fkeep2 : SET.fkeep : q ? SET.keeps[q] : SET.keep, put = function (m, k) { if (fixed) { if (q) SET.fkeep2 = k; else SET.fkeep = k; } else if (q) { SET.maps[q] = m; SET.keeps[q] = k; } else { SET.map = m; SET.keep = k; } showEstates(q, fixed); };
  var st = $('#start'); st.innerHTML = ''; var c = h('div.tcard.estc'), M = VB.MAPS[no - 1], keep = kk == null || M.STARTS.indexOf(kk) < 0 ? M.HOME : kk, ph = innerWidth < 600, w = ph ? 258 : 330;
  c.appendChild(h('h1', { text: fixed ? 'Your start keep' : (q ? 'Friend ' + q + ': estate ' : 'Estate ') + no }));
  var big = h('div.estbig', { html: estateSvg(no, w, keep) }); c.appendChild(big);
  big.addEventListener('click', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-keep'); if (k != null) put(no, +k); });
  c.appendChild(h('p.tip', { text: 'The ring is your start keep. Tap another dark green space to start there.' + (no === 1 && !SET.hot ? ' On this one everybody starts alike.' : no === 8 ? ' Many players find this estate the strongest.' : '') }));
  if (!fixed && !q && !SET.hot) { var D = h('div.estdeal'); [['any', 'Surprise me']].concat(BOXSET.x1 ? [['x1', 'Dealt: more estates']] : [], BOXSET.x4 ? [['x4', 'Dealt: boundary stones']] : []).forEach(function (o) { D.appendChild(h('button.btn.alt', { type: 'button', id: 'deal-' + o[0], text: o[1], onclick: function () { SET.deal = o[0]; showSetup(); } })); }); c.appendChild(D); }
  var g = h('div.estgrid'); c.appendChild(g);
  if (!fixed) VB.MAPS.forEach(function (m) { if (m.box && !contestOn(m.no)) return; g.appendChild(h('button' + (m.no === no ? '.on' : ''), { type: 'button', 'aria-label': 'Estate ' + m.no, 'aria-pressed': m.no === no ? 'true' : 'false', html: estateSvg(m.no, ph ? 62 : 78) + '<b>' + m.no + '</b>', onclick: function () { put(m.no, null); } })); });
  c.appendChild(h('button.btn.big', { type: 'button', id: 'estOk', text: 'Take this estate', onclick: function () { SET.deal = ''; showSetup(); } }));
  st.appendChild(c);
}

/* ---------------- rules / plan / menu drawers ---------------- */
function drawers() {
  GX.drawer('scored', 'My plan', h('div', { id: 'scorebody' }));
  GX.drawer('seatd', 'Estate', h('div', { id: 'seatbody' }), true);
  try {
    GX.settings({
      id: 'setd', title: 'Menu',
      menu: function () { return [['Rules', function () { GX.show('rulesd'); }], ['Practise one rule', function () { GX.close(); lessonsOpen(); }], ['Boxes and cards', function () { GX.close(); BXP.open(); }],
        ['New game', function () { GX.close(); if (UI.camp && GXC.active()) startGame(Object.assign({}, UI.lastOpts)); else if (UI.first) FG.start(); else startGame(Object.assign({}, UI.lastOpts)); }, !!(G && !G.over)],
        ['Leave', function () { GX.close(); showTitle(); }]]; },
      sound: function (S) {
        S.appendChild(GX.row('Sound', GX.onoff(!UI.mute, function (v) { UI.mute = !v; try { localStorage.setItem('vob_mute', UI.mute ? '1' : '0'); } catch (e) { } musSync(); })));
        if ((window.VB_MUSIC || []).length) S.appendChild(GX.row('Music', [GX.onoff(UI.music, function (v) { UI.music = v; try { localStorage.setItem('vob_music', v ? '1' : '0'); } catch (e) { } musSync(); }), h('button.btn.alt', { type: 'button', text: 'Songs', onclick: function () { try { GXMUS.open(); } catch (e) { } } })]));
      },
      speed: function (S) { S.appendChild(GX.row('Rival steps', GX.seg([['calm', 'Calm'], ['fast', 'Fast'], ['wait', 'Wait for my tap']], UI.speed, function (v) { UI.speed = v; try { localStorage.setItem('vob_speed', v); } catch (e) { } }, 'Rival steps'), 'The rival moves by itself, or waits for your tap after each move. A tap hurries.')); },
      about: { name: 'Vale of Banners', version: '2.0', text: 'A dice and tiles estate game. Pictures: Kenney, Quaternius, Poly Haven (CC0).' }
    });
  } catch (e) { console.error(e); }
}

/* ---------------- the bulb: advice only when I ask for it ---------------- */
function hintMove() { try { return VB.aiMove(VB.fclone(G), 'normal', null); } catch (e) { return null; } }
function hintInit() {
  try {
    GXH.init({ game: 'vale-of-banners', defaultOn: false, avoid: '#acts button,.glow,.och', steps: {}, rules: [{ title: 'Dice', text: 'A die takes a tile, builds one, sells crates or hires workers.' }, { title: 'Fields', text: 'Close an outlined field to score. Early seasons pay more.' }] });
    GXH.bulb({ el: '#bulbbtn', suggest: function () {
      if (!myTurn()) return null; var m = hintMove(); if (!m) return null; var d = typeof m.die === 'number' ? '#die-' + m.die : null;
      var tb = touchFor(m), tgt = tb ? tb : m.k === 'take' || m.k === 'grab' ? '#mt-' + m.v + '-' + m.slot : m.k === 'place' ? '#ec-' + m.cell : m.k === 'sell' ? '#gd-' + m.v : m.k === 'buy' ? '#' + buyId(m) : m.k === 'end' ? '#endB' : m.k === 'workers' ? '#r-workers' : m.k === 'ship' ? '#gs-' + m.v : m.k === 'discard' ? '#st-' + m.s : '#skipB';
      return { target: $(tgt) || $('#dock'), from: d && $(d), why: hintWhy(m) };
    } });
  } catch (e) { console.error(e); }
}
function hintWhy(m) {
  var bd = boxDescribe(m, 'You', VB.actor(G)); if (bd) return bd.replace(/^You (\w+?)s\b/, 'You $1') + '.'; var p = G.P[VB.actor(G)], w = typeof m.die === 'number' ? 'With your ' + p.dice[m.die] + (m.w ? ' and ' + pl(m.w, 'worker') : '') + ': ' : '', t = m.k === 'buy' ? VB.buyTile(G, m) : m.k === 'take' || m.k === 'grab' ? G.depots[m.v][m.slot] : null;
  if (t) return (m.k === 'buy' ? 'With ' + VB.blackCost(p) + ' silver: buy ' : w + 'take ') + 'the ' + tlabel(t) + ' (' + gives(t) + ').';
  if (m.k === 'place') return w + (placeSay(m) || '').replace(/^Build/, 'build');
  if (m.k === 'sell') return w + 'sell ' + VB.GOODS[m.v] + ' for ' + VB.saleVP(G, p, p.goods[m.v]) + ' points.';
  if (m.k === 'workers') return w + 'hire workers to change later dice.';
  if (m.k === 'ship') return 'Load the crates of stall ' + m.v + '.';
  if (m.k === 'discard') return 'Throw away the ' + tlabel(p.store[m.s]) + '.';
  return m.k === 'end' ? 'Nothing left to do: end your turn.' : 'Skip it: nothing here helps you.';
}
var idleT = 0;
function idleHelp() {   /* first game only (2.6): after 8 quiet seconds the dice, or the lit things, call once */
  clearTimeout(idleT); if (!UI.first || !myTurn()) return;
  idleT = setTimeout(function () { if (!UI.first || !myTurn()) return; [].forEach.call(document.querySelectorAll(inHand() ? '.glow' : '.die.call'), function (e) { e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }); }, 8000);
}
function lessonsOpen() { if (window.VBLESSONS) VBLESSONS.open(); }

/* ---------------- Journey (journey.js) ---------------- */
/* live goals of the stop: chips over the dock (journey only), with counters; the stop's own rule stands beside them */
var GSHORT = { won: 'Win', sales: 'Sold', land: 'Built', score: 'Score', chain: 'Chain', regions: 'Fields', margin: 'Lead', winSales: 'Sold', winChain: 'Chain' };
function goalChips() {
  var d = null, box = $('#docktitle'); try { d = UI.camp && GXC.active(); } catch (e) { } box.innerHTML = ''; $('#dock').classList.toggle('hasgoals', !!d || !!UI.first); if (UI.first) return FG.chips(box); if (!d) return;
  var M = VBJ.metrics(G); VBJ.ruleShort(G).forEach(function (r) { box.appendChild(h('span.gchip.rule', { title: 'Holds for everybody: ' + d.stop.new, text: r })); });
  d.stars.forEach(function (s, i) {
    var t = s.test, k = { winSales: 'sales', winChain: 'chain' }[t.k] || t.k, ok = k !== t.k ? M[k] >= t.v && M.margin > 0 : t.k === 'won' ? M.margin > 0 : VBJ.testOk(t, M);
    var txt = t.k === 'won' ? (ok ? 'Winning' : 'Behind') : (GSHORT[t.k] || 'Goal') + ' ' + Math.max(M[k], t.k === 'margin' ? -99 : 0) + '/' + t.v + (k !== t.k ? ' + win' : '');
    box.appendChild(h('span.gchip' + (ok ? '.ok' : '') + (i === 0 ? '.main' : ''), { title: (i === 0 ? 'Goal: ' : 'Star goal: ') + s.text, text: (ok ? '✓ ' : (i === 0 ? '◆ ' : '☆ ')) + txt }));
  });
}
/* ---------------- boot ---------------- */
function boot() {
  GX.init({ key: 'vob' });
  drawers(); hintInit(); VBJ.init(); musicInit(); feelInit();
  GX.onResize(function () { if (G) render(); });
  addEventListener('resize', function () { if (G) render(); });
  try { artLoad(); } catch (e) { }
  document.addEventListener('pointerdown', function () { try { GA.unlock(); } catch (e) { } musSync(); idleHelp(); }, { once: false });
  document.addEventListener('click', function (e) {   /* not my move: a tap anywhere on the table goes on, and never opens a piece */
    var t = e.target; if (!G || !$('#start').hidden || tvOpen() || !(UI.gate || rivalNow())) return;
    if (!t.closest || !t.closest('.gx-main') || t.closest('#skipTurnB,.stripb,#side')) return;
    e.stopPropagation(); e.preventDefault(); if (UI.gate && Date.now() - UI.gate.at > 250) gateOff();
  }, true);
  document.addEventListener('mouseover', function (e) { if (UI.note || !G || !e.target.closest) return; var x = peekText(e.target.closest('.cell,.tilebtn,.gbtn')); if (x) { UI.peek = 1; lineSet(x); } else if (UI.peek) { UI.peek = 0; lineSet(promptText()); } });
  $('#barchips').addEventListener('click', function (e) { var c = e.target.closest('.och'), s = c && +c.getAttribute('data-seat'); if (c && G && s !== UI.view) { e.stopPropagation(); showSeat(s); } }, true);   /* a rival's score opens the rival's estate */
  if (window.GXS && GXS.on) return;   /* a scenario builds its own state */
  G = null; showTitle();
}
UI.forceEnd = function () { VB.forceEnd(G); render(); gameOver(); };
UI.redraw = function () { if (G) render(); };
window.startGame = startGame; window.showResult = showResult;
boot();
