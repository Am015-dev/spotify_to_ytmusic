// ===================== part 1: globals, helpers, table model, scoring hints =====================
var ANIM = 1, AIDELAY = 650;
var G = null;
var UI = { started: false, mode: 'vs', cfg: null, holder: -1, sel: [], twin: false, pop: null, cards: [], fz: null, busy: false, seq: 0, rec: null, noRec: false, over: null,
  coach: { level: 'full', seen: {}, turn: '' }, prefs: { hint: true, tap2: null, grab1: true, sound: true, music: true, gfx: 'auto' }, enter: '', land: null, tm: null, pend: null, rq: [] };
const D = KK.DATA;
const KIT = KKKit;
const TY = KIT.TYPES;
const ORDER = KIT.ORDER;
// painted art: KK_ART (data URIs made by build.py) -> blob URLs so the many card <svg>s only carry a short link. Without blob URLs
// (old browsers, jsdom) the kit keeps its own vector drawings.
(function () {
  try {
    if (typeof KK_ART === 'undefined' || /jsdom/i.test(navigator.userAgent || '') || !window.URL || !URL.createObjectURL || !window.Blob || !window.atob) return;
    const m = {};
    for (const k in KK_ART) { const p = KK_ART[k].split(','), mime = (/data:([^;]+)/.exec(p[0]) || [0, 'image/webp'])[1], bin = atob(p[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); m[k] = URL.createObjectURL(new Blob([u], { type: mime })); }
    KIT.setArt(m);
  } catch (e) { }
})();
const $ = s => /^#[\w-]+$/.test(s) ? document.getElementById(s.slice(1)) : document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PN = KIT.PLAYERS.map(p => p.name);
// two people sit down only on the journey: chef 5 and 6
const GUESTS = { 5: { id: 'suzu', name: 'Suzu', c: '#b5452a', d: '#7a2a18', t: '#f3cdb8' }, 6: { id: 'ume', name: 'Ume', c: '#7d5a86', d: '#4f3558', t: '#e2d2e8' } };
const chefP = c => GUESTS[c] || KIT.PLAYERS[c % 5];
const faceSVG = (c, size) => GUESTS[c] ? `<svg xmlns="http://www.w3.org/2000/svg" class="kk-avatar" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${GUESTS[c].name}"><circle cx="50" cy="50" r="46" fill="${GUESTS[c].t}"/><image href="${KK_FIG.head(GUESTS[c].id)}" x="4" y="4" width="92" height="92"/><circle cx="50" cy="50" r="46" fill="none" stroke="${GUESTS[c].c}" stroke-width="6"/></svg>` : KIT.avatarSVG(c % 5, { size });
const DEF = { np: 3, level: 'easy', lv: ['easy', 'easy', 'easy', 'easy'], seats: [2, 3] };   // easy chefs until the player has won once (bench-newplayer.js)
const DEF_WON = { level: 'normal', lv: ['hard', 'normal', 'normal', 'easy'] };
const NIG = KK._.NIGIRI;   // the engine's own table, so a house rule shows in every number
const ICONS = { roll1: 1, roll2: 2, roll3: 3 };
const tkey = id => KK.cardKey(id);
const cname = id => KK.cardName(id);
// tiny element builder: h('div.cls#id', {attr:..}, ...kids)
function h(sel, at) {
  const m = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i.exec(sel) || [0, 'div', ''];
  const e = document.createElement(m[1] || 'div');
  const cls = []; (m[2] || '').replace(/([.#])([\w-]+)/g, (_, k, v) => { if (k === '#') e.id = v; else cls.push(v); });
  if (cls.length) e.className = cls.join(' ');
  let i = 2;
  if (at && typeof at === 'object' && !(at instanceof Node) && !Array.isArray(at)) { for (const k in at) { const v = at[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); } } else i = 1;
  for (; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(e, k) { if (k == null || k === false) return; if (Array.isArray(k)) k.forEach(x => add(e, x)); else e.appendChild(k instanceof Node ? k : document.createTextNode(String(k))); }
function svgEl(s) { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; }
// ---- cached art strings
const _art = new Map();
function cached(key, fn) { let v = _art.get(key); if (v === undefined) { v = fn(); _art.set(key, v); } return v; }
const _nodes = new Map();
function artNode(key, strFn) { let t = _nodes.get(key); if (!t) { t = svgEl(strFn()); _nodes.set(key, t); } return t.cloneNode(true); }
const plateN = (type, d, on) => artNode('p|' + type + '|' + d + '|' + (on || ''), () => KIT.plateSVG(type, on ? { d, on } : { d }));
// seat -> diner (chef portrait / colour). Local games may seat any of the chefs; online games use the seat number.
const chefOf = s => UI.chefs && UI.chefs[s] != null ? UI.chefs[s] : s;
const avC = (c, size) => artNode('a|' + c + '|' + size, () => faceSVG(c, size));
const avN = (i, size) => G && G.players[i] && G.players[i].dummy ? h('span.thirdav', { html: KIT.clocheImg({ w: size }) }) : avC(chefOf(i), size);   // nobody sits at the third table: a covered dish
const backN = w => artNode('b|' + w, () => KIT.backSVG({ w }));
const plateS = (type, d, on) => cached('p|' + type + '|' + d + '|' + (on || ''), () => KIT.plateSVG(type, on ? { d, on } : { d }));
const avatarC = (c, size) => cached('a|' + c + '|' + size, () => faceSVG(c, size));
const avatarS = (i, size) => avatarC(chefOf(i), size);
// the painted portrait of chef c (media/camp-<name>.webp) inside el; el keeps the drawn avatar until the picture has loaded
function campPic(el, c) { const im = new Image(); im.alt = ''; im.className = 'campp'; im.decoding = 'async'; im.onload = () => { el.replaceChildren(im); }; im.src = 'media/camp-' + PN[c % 5].toLowerCase() + '.webp'; return el; }
const iconS = (name, size, type) => cached('i|' + name + '|' + size + '|' + (type || ''), () => KIT.iconSVG(name, type ? { size, type } : { size }));
const counterURL = s => { const seat = chefOf(s); return KIT.ART.counter ? 'linear-gradient(180deg,rgba(42,18,12,.16),rgba(42,18,12,0) 22%),linear-gradient(0deg,' + chefP(seat).c + ' 6px,transparent 6px),url("' + KIT.ART.counter + '") 0 0/auto 100% repeat-x' : cached('c|' + seat, () => 'url("' + KIT.dataURL(KIT.counterSVG({ w: 360, h: 120, seat, standalone: true }).replace('<svg ', '<svg preserveAspectRatio="none" ')) + '") center/100% 100%'); };
// x1: while colours count, every dish wears a dot of its colour (kit drawings and the canvas table)
const SOY_TAGS = {}; for (const k in D.colour) SOY_TAGS[k] = D.colourHex[D.colour[k]];
let soyOn = false;
function soyTags() { const on = !!(G && G.soy); if (on === soyOn) return; soyOn = on; KIT.tags(on ? SOY_TAGS : null); _art.clear(); _nodes.clear(); const b = $('#belt'); if (b) b.replaceChildren(); }
const soyWanted = () => lsGet('kk_x1v2') !== '0';   // on by default; the key is new so that an old stored 'off' does not count
const colN = n => n + (n === 1 ? ' colour' : ' colours');
function cardNode(type, w, on) { return KIT.cardEl(type, on ? { w, variant: 'nigiri', on } : { w }); }
function cardDiv(type, w, on) { const d = h('div.cd'); d.style.width = w + 'px'; d.style.height = Math.round(w * 1.4) + 'px'; d.appendChild(cardNode(type, w, on)); return d; }
// a small row of cards (one per dish, each w px wide), e.g. the Seaweed Rolls on a counter
function dishRow(keys, w) { return h('div.dishrow', { style: 'display:flex;gap:4px;justify-content:center;align-items:flex-start;flex-wrap:wrap' }, keys.map(k => cardDiv(k, w))); }
// ---- game helpers
const humans = () => G ? G.players.map((p, i) => p.ai || p.dummy ? -1 : i).filter(i => i >= 0) : [];
const hotSeat = () => !!G && !NET.on && humans().length > 1;
const watching = () => !!G && humans().length === 0;
function viewSeat() { if (!G) return -1; if (NET.on) return NET.mySeat; if (hotSeat()) return UI.holder; const hs = humans(); return hs.length ? hs[0] : -1; }
const pname = s => G && G.players[s] ? G.players[s].name : '?';
const pcol = s => chefP(chefOf(s));
const nameList = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
// the tables as displayed: a frozen copy during the reveal sequence, otherwise the real ones
function tables() { return UI.fz && UI.fz.tables ? UI.fz.tables : G.players.map(p => p.table); }
function pudCounts() {
  // custards kept (banked) + custards on the table this round
  const tab = tables();
  return G.players.map((p, i) => {
    let banked = p.pud.length;
    if (UI.fz && UI.fz.tables && UI.fz.pudSub) banked -= UI.fz.pudSub[i];
    return banked + tab[i].filter(e => tkey(e.id) === 'pudding').length;
  });
}
function dispHand() {
  const v = viewSeat(); if (v < 0 || !G) return [];
  if (UI.fz && UI.fz.hand) return UI.fz.hand;
  const p = G.players[v], pk = p.picked && p.pick ? p.pick : [];
  return p.hand.filter(id => pk.indexOf(id) < 0);
}
const mySeatPicked = () => { const v = viewSeat(); return v >= 0 && G && G.players[v].picked; };
function canPick() { const v = viewSeat(); return !!G && G.phase === 'pick' && v >= 0 && !G.players[v].picked && !UI.busy && !UI.cards.length && !UI.fz && !(NET.on && !NET.hostPeer && isClient()) && !(NET.on && NET.pend === G.round * 100 + G.turn && Date.now() - NET.pendT < 2500); }
function mkey(m) { return m && m.pick ? m.pick.join(',') : ''; }
// ---- scoring model for the table (works on any displayed tables)
function liveScores(tab) { return KK.roundScores({ players: tab.map(t => ({ table: t })) }); }
function makiRank(icons) {
  // -> array of 0 (none) / 1 (most) / 2 (second) per seat, and points via KK.makiPoints
  const pts = KK.makiPoints(icons); let max = 0; icons.forEach(x => { if (x > max) max = x; });
  return icons.map((x, i) => x <= 0 ? 0 : x === max ? 1 : pts[i] > 0 ? 2 : 0).map((r, i) => ({ rank: r, pts: pts[i] }));
}
const ORD = ['', '1st', '2nd'];
const ptsT = n => '+' + n;   // points read the same on every tag: +5
// group descriptors for one seat: what the counter shows (grouped by type, with live hints)
function groupsOf(s, tab, sc) {
  const t = tab[s], c = KK.tableCounts(t), out = [];
  const mk = (k, o) => out.push(Object.assign({ k, seat: s }, o));
  if (c.tempura) { const n = c.tempura, p = Math.floor(n / 2) * 5; mk('tempura', { type: 'tempura', n, pts: p, hint: p ? ptsT(p) : '1 of 2', cls: p ? 'ok' : 'wait', tip: n + ' Crispy Prawn' + (n > 1 ? 's' : '') + '. Each pair scores 5.' + (n % 2 ? ' One more makes a pair.' : '') }); }
  if (c.sashimi) { const n = c.sashimi, p = Math.floor(n / 3) * 10, r = n % 3; mk('sashimi', { type: 'sashimi', n, pts: p, hint: p ? ptsT(p) : r + ' of 3', cls: p ? 'ok' : 'wait', tip: n + ' Fish Slice' + (n > 1 ? 's' : '') + '. Three score 10.' + (r ? ' ' + (3 - r) + ' more for a set.' : '') }); }
  if (c.dumpling) { const n = c.dumpling, p = KK.dumplingPts(n); mk('dumpling', { type: 'dumpling', n, pts: p, hint: ptsT(p), cls: 'ok', tip: n + ' Steam Bun' + (n > 1 ? 's' : '') + ' = ' + p + ' points.' + (n < 5 ? ' Next bun: ' + KK.dumplingPts(n + 1) + '.' : ' That is the top.') }); }
  if (c.icons) { const rk = sc.mk[s], rd = t.map(e => tkey(e.id)).filter(k => ICONS[k]), dishes = rd.length > 3 ? [...new Set(rd)] : rd; mk('roll', { type: 'roll2', dishes, n: c.icons, pts: rk.pts, hint: rk.rank ? ORD[rk.rank] + ' ' + ptsT(rk.pts) : '+0', cls: rk.rank ? 'ok' : 'wait', tip: c.icons + ' roll icons. ' + (rk.rank === 1 ? 'Most right now: ' + rk.pts + ' points.' : rk.rank === 2 ? 'Second right now: ' + rk.pts + ' points.' : 'Most scores 6, second 3.') + (rk.rank && sc.rs.filter(r => r.icons === c.icons).length > 1 ? ' Tied, so points split.' : '') }); }
  const by = { salmon: [0, 0], squid: [0, 0], egg: [0, 0] };
  for (const e of t) { const k = tkey(e.id); if (NIG[k]) by[k][e.w >= 0 ? 1 : 0]++; }
  for (const k of ['salmon', 'squid', 'egg']) {
    if (by[k][0]) mk('n-' + k, { type: k, n: by[k][0], pts: NIG[k] * by[k][0], hint: ptsT(NIG[k] * by[k][0]), cls: 'ok', tip: by[k][0] + ' ' + TY[k].name + ': ' + NIG[k] + ' point' + (NIG[k] > 1 ? 's' : '') + ' each.' });
    if (by[k][1]) mk('pn-' + k, { type: 'wasabi', on: k, n: by[k][1], pts: 3 * NIG[k] * by[k][1], hint: ptsT(3 * NIG[k] * by[k][1]), cls: 'ok', tip: by[k][1] + ' ' + TY[k].name + ' on Fire Paste: tripled to ' + 3 * NIG[k] + ' each.' });
  }
  if (c.wasabiUnused) mk('wasabi', { type: 'wasabi', n: c.wasabiUnused, pts: 0, hint: 'next ×3', cls: 'wait', pulse: true, tip: c.wasabiUnused + ' Fire Paste waiting. Your next nigiri scores triple.' });
  if (c.chop) mk('chop', { type: 'chop', n: c.chop, pts: 0, hint: 'take 2', cls: 'ok', tip: 'Twin Sticks: later, take two dishes in one turn.' });
  if (c.soy) { const p = sc.rs[s].soy, top = Math.max(...sc.rs.map(r => r.colours)); mk('soy', { type: 'soy', n: c.soy, pts: p, hint: p ? ptsT(p) : c.colours + ' of ' + top, cls: p ? 'ok' : 'wait', tip: colN(c.colours) + ' on this counter; the most at the table is ' + top + '. Each bowl scores 4 for the most.' }); }
  const pud = t.filter(e => tkey(e.id) === 'pudding').length;
  if (UI.fz && UI.fz.roundEnd) for (const g of out) if (!g.pts) { g.hint = '+0'; g.cls = 'wait'; g.pulse = false; }   // the count: what is not finished scores nothing (short tags, so the whole tray fits)
  return { list: out, pudNow: pud };
}
function seatScoreInfo(tab) {
  const rs = liveScores(tab), mk = makiRank(rs.map(r => r.icons));
  return { rs, mk };
}
// what would serving these cards score right now (round points only)
function gainOf(seat, ids) {
  try {
    const tab = tables().map(t => t.map(e => ({ id: e.id, w: e.w })));
    const base = liveScores(tab)[seat].total;
    const me = tab[seat];
    if (ids.length === 2) { const ci = me.findIndex(e => tkey(e.id) === 'chop'); if (ci >= 0) me.splice(ci, 1); }
    const holder = { table: me };
    for (const id of KK.placeOrder(ids)) KK._.place(holder, id);
    return liveScores(tab)[seat].total - base;
  } catch (e) { return 0; }
}
function whyPick(ids) {
  const v = viewSeat(), g = gainOf(v, ids), k = ids.map(tkey);
  const t = tables()[v], c = KK.tableCounts(t);
  if (k.includes('wasabi') && k.some(x => NIG[x])) return 'Fire Paste and a nigiri together: the nigiri scores triple.';
  if (k.length === 2) return 'Twin Sticks: two plates for one turn' + (g > 0 ? ', worth +' + g + ' right now.' : '.');
  const x = k[0];
  if (x === 'tempura') return c.tempura % 2 ? 'This finishes a pair of prawns: +5.' : 'The start of a prawn pair (5 points once you have two).';
  if (x === 'sashimi') return c.sashimi % 3 === 2 ? 'This finishes a set of fish slices: +10.' : 'Fish slices only score in sets of three.';
  if (x === 'dumpling') return 'Each extra bun is worth more: now ' + KK.dumplingPts(c.dumpling) + ' after, then ' + KK.dumplingPts(c.dumpling + 1) + '.';
  if (ICONS[x]) return 'Roll icons race for the most this round (6 points, second 3).';
  if (NIG[x]) return c.wasabiUnused ? 'Your Fire Paste is waiting: this nigiri scores triple (+' + NIG[x] * 3 + ').' : 'A nigiri is worth ' + NIG[x] + ' point' + (NIG[x] > 1 ? 's' : '') + ' straight away.';
  if (x === 'soy') return 'At the end of the round: 4 points if your counter has the most colours.';
  if (x === 'wasabi') return 'Fire Paste triples the next nigiri you serve.';
  if (x === 'chop') return 'Twin Sticks let you serve two plates on a later turn.';
  if (x === 'pudding') return 'Custard is kept to the end of the game: most scores +' + D.puddingMost + ', fewest loses ' + D.puddingFewest + '.';
  return '';
}
function logSince(i) { return G.log.filter(x => x.i > i).map(x => x.t); }
// a message stays 4 s plus 1 s per 10 words, or until tapped; a new one replaces the old (one at a time)
function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 4000 + Math.ceil(String(t).trim().split(/\s+/).length / 10) * 1000); }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function loadPrefs() { try { if (lsGet('kk_won')) Object.assign(DEF, { level: DEF_WON.level, lv: DEF_WON.lv.slice() }); const p = JSON.parse(lsGet('kk_prefs') || '{}'); Object.assign(UI.prefs, p); if (p.speed) AIDELAY = p.speed; } catch (e) { } }
function savePrefs() { lsSet('kk_prefs', JSON.stringify(Object.assign({}, UI.prefs, { speed: AIDELAY }))); }
// UI.fast: the player tapped the table to hurry this reveal / pass along
const PACE = .34;   // default pause scale: a pick -> reveal -> pass cycle is about 2 s; tap the table to skip the rest
const wait = ms => ANIM ? new Promise(r => setTimeout(r, ms * PACE * (AIDELAY > 0 ? Math.max(.35, AIDELAY / 650) : .35) * (UI.fast ? .3 : 1))) : Promise.resolve();
// a pause the player reads in: real time (not scaled by PACE), stretched or cut by the speed setting; a tap (UI.fast) cuts what is left to a quarter
async function hold(ms) {
  if (!ANIM) return; let left = ms * (AIDELAY > 0 ? Math.max(.35, AIDELAY / 650) : .35);
  while (left > 0) { const t0 = performance.now(), d = Math.min(50, left); await new Promise(r => setTimeout(r, d)); left -= (performance.now() - t0) * (UI.fast ? 4 : 1); }
}
const say = m => { if (UI.fz) UI.fz.msg = m; renderDock(); };
const dishes = n => n + (n === 1 ? ' dish' : ' dishes');
// the diner whose step is playing: their row is lit
function markCur(s) {
  if (s !== undefined) UI.cur = s; const c = UI.cur == null ? -1 : UI.cur;
  for (const e of $$('#tbl .seat')) e.classList.toggle('kkcur', +e.dataset.seat === c);
  if (PX.on) { PX.dirty = true; pxDirty(); }
}
// ---- "what just happened": after every reveal, one line per diner with the score change and its cause
const CATN = { maki: 'roll race', tempura: 'a pair of prawns', sashimi: 'a set of three fish', dumpling: 'each bun is worth more', nigiri: 'a nigiri scores at once', wasabi: 'tripled by Fire Paste', soy: 'the colour count' };
function buildNews(before, after, picks, scored) {
  const a = liveScores(before), b = liveScores(after), mkA = makiRank(a.map(r => r.icons)), mkB = makiRank(b.map(r => r.icons));
  const lines = picks.map(pk => {
    const s = pk.seat, d = b[s].total - a[s].total, keys = pk.cards.map(c => c.key), why = [];
    const served = pk.cards.map(c => TY[c.key].name + (NIG[c.key] && c.w >= 0 ? ' on Fire Paste' : '')).join(' + ');
    const plays = keys.some(k => ICONS[k]);
    for (const k of ['tempura', 'sashimi', 'dumpling', 'nigiri', 'wasabi', 'soy']) { const x = b[s][k] - a[s][k]; if (x) why.push((x > 0 ? '+' : '−') + Math.abs(x) + ' ' + CATN[k]); }
    const mx = b[s].maki - a[s].maki;
    if (mx) why.push((mx > 0 ? '+' : '−') + Math.abs(mx) + ' roll race' + (mkB[s].rank === 1 ? ': most rolls' : mkB[s].rank === 2 ? ': second most rolls' : ': overtaken'));
    const notes = [];
    if (keys.includes('wasabi') && !pk.cards.some(c => NIG[c.key])) notes.push('the Fire Paste waits to triple ' + (s === viewSeat() ? 'your' : 'their') + ' next nigiri');
    if (keys.includes('chop') && keys.length === 1) notes.push('Twin Sticks: two plates on a later turn');
    if (keys.length === 2 && G.players[s]) notes.push('used Twin Sticks to serve two');
    if (keys.includes('pudding')) notes.push('custard is counted at the end of the game');
    if (!d && !why.length && keys.some(k => k === 'tempura' || k === 'sashimi')) notes.push('scores when the set is complete');
    return { s, d, served, why, notes };
  });
  return { t: Date.now(), round: scored ? (G.phase === 'over' ? (G.len || D.rounds) : G.round - 1) : G.round, turn: G.turn, lines };
}
function newsDelta(s) { const n = UI.news; if (!n || Date.now() - n.t > 2600) return 0; const l = n.lines.find(x => x.s === s); return l ? l.d : 0; }
function newsSig(s) { const d = newsDelta(s); return d ? UI.news.t + ':' + d : ''; }
function newsEl() {
  const n = UI.news; if (!n) return null;
  const box = h('div.news');
  n.lines.forEach((l, i) => box.appendChild(h('div.nl', i ? null : h('span.nh', n.round !== G.round ? 'Last turn of round ' + n.round + ': ' : 'Last turn: '), h('span.nn', { style: 'color:' + pcol(l.s).c }, pname(l.s)), ' ', h('span.nd' + (l.d > 0 ? '.up' : l.d < 0 ? '.down' : ''), l.d > 0 ? '+' + l.d : l.d < 0 ? '−' + -l.d : '±0'), ' ' + l.served + (l.why.length ? ' · ' + l.why.join(', ') : '') + (l.notes.length ? ' · ' + l.notes.join('; ') : ''))));
  return box;
}
// ---- story wording (story.js) used by the turn line
const ST = KK.STORY;
const nextNm = () => { const v = viewSeat(); return G ? pname(KK.nextSeat(G, v >= 0 ? v : 0)) : ''; };
const rivalNm = () => { if (!G) return ''; const v = viewSeat(), pend = KK.pending(G).filter(s => s !== v); const s = pend.length ? pend[0] : (v === 0 ? 1 : 0); return pname(s % G.np); };
function sayT(k) { return (ST.say[k] || '').replace(/%N/g, nextNm()).replace(/%R/g, rivalNm()); }
