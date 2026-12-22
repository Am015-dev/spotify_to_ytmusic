// ===================== part 1: state, words and pictures, the chart, render =====================
const V = VD, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let G = null;
const UI = { mode: 'vs', humans: [0], view: 0, mv: [], sel: null, busy: false, camp: null, started: false, fast: false, opts: { opp: 1, lvl: 'normal', hot: false }, prefs: {}, undo: null, seen: [], rung: {}, stall: false, tip: '' };
const HEX = ['#2bb3a6', '#e9a22a', '#d6493b', '#9a6ad6'], GREY = '#9a9486';
const SAVEKEY = 'vinegrave-save', FIRSTKEY = 'vinegrave-first', PREFKEY = 'vinegrave-prefs';
try { UI.prefs = JSON.parse(localStorage.getItem(PREFKEY) || '{}') || {}; } catch (e) { UI.prefs = {}; }
function savePrefs() { try { localStorage.setItem(PREFKEY, JSON.stringify(UI.prefs)); } catch (e) { } }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const phone = () => innerWidth < 760 || innerHeight > innerWidth;
const gate = () => (G && G.gate) || 4;                        // first game: what is on the table so far
const inLesson = () => !!(window.GXST && GXST.active && GXST.active());
// ---------------------------------------------------------------- words
const PL = { coin: 'coins', compass: 'compasses', tablet: 'tablets', arrow: 'arrowheads', jewel: 'jewels' };
const rw = (k, n) => Math.abs(n) === 1 ? V.RNAME[k] : PL[k];
const resWords = r => Object.keys(r).map(k => r[k] + ' ' + rw(k, r[k])).join(' and ');
const pts = n => n + (Math.abs(n) === 1 ? ' point' : ' points');
const cap1 = t => t.replace(/^./, c => c.toUpperCase());
function who(s) { return s === -2 ? (G.rival ? G.rival.name : 'Rival') : G.p[s].name; }
function short(s) { const n = who(s); if (UI.humans.length === 1 && s === UI.view) return 'You'; const w = n.split(' '); return w[0] === 'Dr' || w[0] === 'Captain' || w[0] === 'The' ? w[w.length - 1] : w[0]; }
const SHORT = { 'Statue Row': 'Statues', 'Star Pool': 'Star Pool' };
const shortName = n => SHORT[n] || n.split(' ').pop();
function siteName(x) { return x.tile ? V.SITE[x.tile].name : x.lvl === 1 ? 'Hidden ruin' : 'Deep ruin'; }
// ---------------------------------------------------------------- pictures in the page: one token, one sign, one card everywhere
function ic(k, label) {
  const pic = V.RNAME[k] ? PIC.res(k) : V.TNAME[k] ? PIC.trav(k) : k === 'glass' ? PIC.glass('#f2bb3b') : k === 'note' ? PIC.note('#f2bb3b') : k === 'idol' ? PIC.idol('idol-sun') : k === 'guard' ? PIC.guard('temple-cat') : k === 'temple' ? PIC.temple() : SYM(k);
  return `<i class="ic i-${k}" role="img" aria-label="${esc(label || V.RNAME[k] || V.TNAME[k] || k)}">${pic}</i>`;
}
function SYM(k) {
  const d = { card: '<rect x="22" y="12" width="52" height="74" rx="8" fill="#fffaf0"/><path d="M34 34H62M34 48H62M34 62H50" fill="none"/>', star: '<path d="M50 8L62 36L92 39L69 59L76 90L50 73L24 90L31 59L8 39L38 36Z" fill="#f2bb3b"/>', undo: '<path d="M26 40H62Q82 40 82 60T62 80H36M44 22L24 40L44 58" fill="none" stroke-width="9"/>', again: '<path d="M76 34A32 32 0 1 0 82 56M80 14V36H58" fill="none" stroke-width="9"/>' }[k] || '';
  return `<svg class="pi" viewBox="0 0 100 100" aria-hidden="true" stroke="#4b3626" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
}
const goods = (r, sign) => Object.keys(r).filter(k => r[k]).map(k => `<span class="g"><b>${sign === '-' ? '' : '+'}${r[k]}</b>${ic(k)}</span>`).join('');
const price = r => Object.keys(r).filter(k => r[k]).map(k => `<span class="g"><b>${r[k]}</b>${ic(k)}</span>`).join('');
function effHTML(ops) {   // a card's effect with the real tokens
  const one = o => o.g ? goods(o.g) : o.p ? `<span class="g"><b>pay</b></span>${price(o.p)}` : o.d ? `<span class="g"><b>draw ${o.d}</b></span>` : o.x ? '<span class="g"><b>drop 1</b></span>' : o.r ? `<span class="g"><b>climb</b>${ic(o.r === 'g' ? 'glass' : 'note')}</span>` : o.b ? `<span class="g"><b>buy for ${o.o} less</b></span>` : o.fd ? '<span class="g"><b>free trip</b></span>' : o.or ? o.or.map(x => x.map(one).join('')).join('<em>or</em>') : '';
  return (ops || []).map(one).join('');
}
function cardHTML(id, o) {
  o = o || {}; const c = V.CARDS[id], cur = c.t === 'item' ? 'coin' : 'compass';
  const lab = c.name + (c.cost ? ', ' + (c.t === 'item' ? 'item' : 'artifact') + ', ' + c.cost + ' ' + rw(cur, c.cost) : '') + '. ' + c.text + ' Pays travel: ' + V.TNAME[c.tr] + '.';
  return `<button type="button" class="cd ${c.t}${o.glow ? ' glow' : ''}${o.sel ? ' sel' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.a ? `data-a="${o.a}"` : ''} ${o.i != null ? `data-i="${o.i}"` : ''} ${o.r != null ? `data-r="${o.r}"` : ''} data-id="${id}" aria-label="${esc(lab)}">
    <span class="top">${o.r != null || o.big ? (c.cost ? `<span class="g cost"><b>${c.cost}</b>${ic(cur)}</span>` : '<span></span>') : '<span></span>'}<span class="tr">${ic(c.tr)}</span></span>
    <span class="pic">${PIC.obj(id)}</span><span class="cn">${esc(c.name)}</span>
    <span class="ef">${c.t === 'fear' ? '<span class="g"><b>−1</b>' + ic('star', 'point') + '</span>' : effHTML(c.ops)}</span>${c.vp > 0 ? `<span class="vp"><b>${c.vp}</b>${ic('star', 'points')}</span>` : ''}${o.tag ? `<span class="tag">${esc(o.tag)}</span>` : ''}</button>`;
}
function pawnHTML(s, cls) { return `<span class="pw ${cls || ''}">${PIC.pawn(s === -2 ? GREY : HEX[s])}</span>`; }
// ---------------------------------------------------------------- whose move, which moves
const isHuman = s => s >= 0 && G && !G.p[s].ai;
function myTurn() { if (!G || G.phase !== 'play' || UI.busy) return false; const s = VG.actor(G); return isHuman(s) && s === UI.view; }
function legal() { return myTurn() ? VG.moves(G) : []; }
function mvIndex(m) { UI.mv.push(m); return UI.mv.length - 1; }
function mvBtn(m, label, cls, id) { return `<button type="button" class="btn ${cls || ''}" ${id ? 'id="' + id + '"' : ''} data-a="mv" data-m="${mvIndex(m)}">${label}</button>`; }
function movesFor(k, x) {
  if (!myTurn()) return []; const L = VG.moves(G), q = G.q;
  if (q) return L.filter(m => m.t === 'ans' && m.v === x && (k === 'site' && q.h === 'site' || k === 'row' && q.h === 'buy'));
  if (k === 'site') return L.filter(m => m.s === x && (m.t === 'dig' || m.t === 'disc' || m.t === 'beat'));
  if (k === 'row') return L.filter(m => m.t === 'buy' && m.r === x);
  if (k === 'hand') return L.filter(m => m.t === 'play' && m.i === x);
  if (k === 'track') return L.filter(m => m.t === 'res' || m.t === 'temple');
  if (k === 'idol') return L.filter(m => m.t === 'idol' && m.k === x);
  if (k === 'guard') return L.filter(m => m.t === 'boon' && m.k === x);
  return [];
}
// ---------------------------------------------------------------- the chart: an island drawn at the real size of its frame
/* spots in % of the chart. Shore camps along the beach, ruins behind them, deep ruins at the back, the climb on the right. */
const SPOT = {
  p: { 0: [[10.2, 67], [26.6, 69], [42.8, 67.5], [59, 69.5], [75.4, 67]], 1: [[9.4, 42], [25.4, 40], [42, 42.5], [58.6, 40], [75.2, 42]], 2: [[16, 14], [34, 16], [52, 13.5], [70, 16]] },
  l: { 0: [[8.5, 70], [24.5, 73], [40.5, 70.5], [56.5, 73], [72, 70]], 1: [[7.5, 43], [23.5, 40.5], [39.5, 44], [55.5, 41], [71, 43.5]], 2: [[15, 14.5], [32, 16.5], [49, 14], [66, 16.5]] } };
const STEP = { p: [[30, 95], [70, 88], [30, 80], [70, 72], [30, 64], [70, 56], [30, 48], [70, 40], [50, 15]], l: [[26, 95], [62, 90], [80, 81], [40, 76], [16, 67], [46, 59], [78, 52], [52, 42], [50, 16]] };
const CH = { w: 0, h: 0, o: 'p', sw: 0 };
function spotOf(i) { const x = G.sites[i], n = G.sites.filter((y, j) => j < i && y.lvl === x.lvl).length; return SPOT[CH.o][x.lvl][n] || [50, 50]; }
function drawChart() {
  const c = $('#chart'), w = c.clientWidth, h = c.clientHeight; if (!w || !h || (CH.w === w && CH.h === h)) return;
  CH.w = w; CH.h = h; CH.o = w > h * 1.15 ? 'l' : 'p'; c.classList.toggle('land', CH.o === 'l');
  CH.sw = CH.o === 'l' ? Math.min(w * .13, h * .238) : Math.min(w * .163, h * .165); c.style.setProperty('--sw', CH.sw.toFixed(1) + 'px');
  const e = PIC.el, k = PIC.pack, Y = f => (h * f).toFixed(0), X = f => (w * f).toFixed(0), u = CH.sw / 170, shore = CH.o === 'l' ? .85 : .835; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wob = (y, n, a) => { let d = ''; for (let i = 0; i <= n; i++) { const x = w * i / n, yy = h * y + (i % 2 ? a : -a); d += (i ? `S${(x - w / n * .5).toFixed(0)} ${yy.toFixed(0)} ` : 'L') + `${x.toFixed(0)} ${yy.toFixed(0)}`; } return d; };
  const band = (y, n, a, f, st) => `<path d="M0 -20${wob(y, n, a).replace('L', 'V').replace(/^V0 /, 'L0 ')}V-20Z" fill="${f}" stroke="${st || 'none'}" stroke-width="3"/>`;
  let s = `<rect width="${w}" height="${h}" fill="#a9dcea"/>`;
  for (let i = 0; i < w / 60; i++) { const x = rnd() * w, y = h * (shore + .05 + rnd() * (.95 - shore)); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q8 -6 16 0t16 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".75"/>`; }
  s += band(shore + .018, 9, 7, '#d8f0f0') + band(shore, 9, 7, '#f7e6b4', '#d9bf83') + band(shore - .115, 7, 8, '#d3e6a4') + band(CH.o === 'l' ? .575 : .555, 8, 9, '#b7d98c') + band(CH.o === 'l' ? .3 : .285, 7, 8, '#9ccb7c');
  // trails between the rows, dashed like on a chart; a stream from the hills to the beach
  const P = SPOT[CH.o], ln = (a, b) => `<path d="M${X(a[0] / 100)} ${Y(a[1] / 100)}Q${X((a[0] * .3 + b[0] * .7) / 100)} ${Y((a[1] * .6 + b[1] * .4) / 100)} ${X(b[0] / 100)} ${Y(b[1] / 100)}" fill="none" stroke="#fff6d8" stroke-width="${Math.max(3, 7 * u)}" stroke-dasharray="${2 + 8 * u} ${5 + 12 * u}" stroke-linecap="round" opacity=".95"/>`;
  s += '<g class="trails">'; P[0].forEach((a, i) => { s += ln(a, P[1][i]); }); P[1].forEach((a, i) => { s += ln(a, P[2][Math.min(3, Math.max(0, i - (i > 2 ? 1 : 0)))]); }); s += '</g>';
  // the hill under the climb
  const hx = CH.o === 'l' ? .805 : .845;
  s += `<path d="M${X(hx)} ${Y(1.02)}Q${X(hx - .015)} ${Y(.6)} ${X(hx + .02)} ${Y(.34)}Q${X(hx + .04)} ${Y(-.02)} ${X(1.02)} ${Y(-.04)}V${Y(1.02)}Z" fill="#ecd9a6" stroke="#c9ad72" stroke-width="3"/><path d="M${X(hx + .03)} ${Y(1.02)}Q${X(hx + .02)} ${Y(.66)} ${X(hx + .045)} ${Y(.42)}Q${X(hx + .06)} ${Y(.12)} ${X(1.02)} ${Y(.1)}V${Y(1.02)}Z" fill="#f4e6be"/>`;
  // small plants only where no place, plate or step stands
  const all = [].concat(P[0], P[1], P[2]).map(a => [w * a[0] / 100, h * a[1] / 100]); let n = 0;
  for (let t = 0; t < 500 && n < (CH.o === 'l' ? 46 : 16); t++) { const x = rnd() * w * (hx - .02), y = h * (.05 + rnd() * (shore - .16)); if (all.some(a => Math.abs(a[0] - x) < CH.sw * .62 && y > a[1] - CH.sw * .6 && y < a[1] + CH.sw * .95)) continue; n++; const kk = (.16 + .42 * u) * (.8 + rnd() * .5), r = rnd(); s += `<g opacity=".8" stroke="#4b3626" stroke-width="2" stroke-linejoin="round">${r < .45 ? k.tree(x, y, kk, y < h * .32 ? '#5a9d55' : '#79b661') : r < .7 ? k.palm(x, y, kk) : k.fern(x, y, kk * 1.2, '#7cb65c')}</g>`; }
  // round 1 and 2 of the first game: wild forest and clouds stand where ruins and the climb will be
  const W2 = (x, y, z) => `<g stroke="#4b3626" stroke-width="2" stroke-linejoin="round" transform="translate(${x} ${y}) scale(${z.toFixed(2)})">${k.tree(-34, 6, .95, '#6cab58')}${k.tree(34, 2, 1.05, '#5a9d55')}${k.palm(4, 14, 1)}${k.fern(-14, 22, .8)}${k.fern(26, 22, .8)}</g>`;
  s += '<g class="wild">' + P[1].concat(P[2]).map(a => W2(X(a[0] / 100), Y(a[1] / 100), .35 + u * .75)).join('') + '</g>';
  s += '<g class="fog">' + [[.3, .2], [.6, .42], [.35, .64], [.65, .84]].map(a => `<g transform="translate(${X(hx + (1 - hx) * a[0])} ${Y(a[1])}) scale(${(.45 + u * .9).toFixed(2)})" stroke="#c9b98f" stroke-width="2">${e.P('M-40 14Q-54 -4 -34 -10Q-30 -30 -8 -24Q8 -38 24 -20Q46 -20 42 0Q50 14 34 14Z', '#fffdf6')}</g>`).join('') + '</g>';
  if (CH.o === 'l') s += `<g transform="translate(${X(.56)} ${Y(.935)}) scale(${(.45 + u * .35).toFixed(2)})" stroke="#4b3626" stroke-width="3">${e.C(0, 0, 40, '#fff6e0')}${e.star(0, 0, 36, 9, 4, '#4a9ad6', 2)}${e.p('M0 -36L8 -8L0 0L-8 -8Z', '#dc5844')}</g>`;
  // the climb: a dotted line under the stepping stones
  const T0 = STEP[CH.o], tx = f => X(hx + .012 + (1 - hx - .012) * f / 100); s += `<path class="climbline" d="${T0.map((a, i) => (i ? 'L' : 'M') + tx(a[0]) + ' ' + Y((a[1]) / 100)).join('')}" fill="none" stroke="#b98a52" stroke-width="${Math.max(4, 12 * u)}" stroke-linejoin="round" stroke-linecap="round" opacity=".55"/>`;
  $('#land').innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
  const tr = $('#track'); tr.style.left = (hx + .012) * 100 + '%'; tr.style.width = (1 - hx - .012) * 100 + '%';
}
function siteHTML(x, i, o) {
  const hid = !x.tile, nm = siteName(x), S = x.tile && V.SITE[x.tile], at = spotOf(i), gd = x.guard && V.GUARD[x.guard], occ = x.occ === -1 ? '' : short(x.occ);
  const lab = nm + '. Travel ' + x.cost.map(t => V.TNAME[t]).join(' and ') + (hid ? ' and ' + V.DISC[x.lvl] + ' compasses to discover it' : '. Gives ' + resWords(S.rew)) + (gd ? '. Guardian: ' + gd.name + ', costs ' + resWords(gd.cost) : '') + (occ ? '. ' + occ + ' is here' : '');
  const n = G.sites.filter((y, j) => j < i && y.lvl === x.lvl).length;
  return `<button type="button" class="site l${x.lvl}${hid ? ' hid' : ''}${o.glow ? ' glow' : ''}${o.sel ? ' sel' : ''}${occ ? ' taken' : ''}${UI.rung['s' + i] ? ' rung' : ''}" data-a="site" data-i="${i}" style="left:${at[0]}%;top:${at[1]}%" aria-label="${esc(lab)}">
    <span class="pic">${hid ? PIC.hidden(x.lvl, x.lvl === 1 ? n : 5 + n) : PIC.site(x.tile)}</span>
    <span class="cost" aria-hidden="true">${x.cost.map(t => ic(t)).join('')}</span>
    ${gd ? `<span class="gd" aria-hidden="true">${PIC.guard(x.guard)}</span>` : ''}${o.ghost ? pawnHTML(UI.view, 'occ ghost') : occ ? pawnHTML(x.occ, 'occ') : ''}
    ${o.flag ? flagHTML(o.flag) : ''}
    <span class="plate"><b class="nm">${esc(hid ? 'Hidden' : phone() ? shortName(nm) : nm)}</b><span class="rew">${hid ? `<span class="g"><b>−${V.DISC[x.lvl]}</b>${ic('compass')}</span>` : goods(S.rew)}</span></span></button>`;
}
const flagHTML = k => `<span class="flag f-${k}" aria-hidden="true">${k === 'go' ? PIC.pawn(HEX[UI.view]) : k === 'step' ? PIC.glass(HEX[UI.view]) : SYM('card')}</span>`;
// ---------------------------------------------------------------- render
function render() {
  if (!G) return; UI.mv = []; const L = legal(), q = G.q && myTurn() ? G.q : null, me = G.p[UI.view], g = gate(), B = document.body.classList;
  if (UI.sel && (!myTurn() || UI.sel.at !== turnKey())) { UI.sel = null; }
  B.toggle('no-stall', g < 2); B.toggle('no-ruins', g < 3); B.toggle('no-climb', g < 4); B.toggle('stall-open', UI.stall && g >= 2); B.toggle('vg-mine', myTurn());
  drawChart();
  const S = UI.sel || {}, ideas = q || inLesson() ? [] : ideasNow(), flagOf = (k, x) => { const d = ideas.find(d => d.sel.k === k && d.sel.x === x); return d && d.k; };
  $('#barstat').innerHTML = G.phase === 'over' ? (phone() ? '5' : 'The end') : `<span class="rw">Round </span>${G.round}<span class="ofw"> of ${G.rounds}</span>`;
  renderScores();
  const gS = {}, gR = {}; L.forEach(m => { if (m.s != null && m.t !== 'ans') gS[m.s] = 1; if (m.t === 'buy') gR[m.r] = 1; if (q && m.v != null) { if (q.h === 'site') gS[m.v] = 1; if (q.h === 'buy') gR[m.v] = 1; } });
  $('#map').innerHTML = G.sites.map((x, i) => x.lvl && g < 3 ? '' : siteHTML(x, i, { glow: gS[i], sel: S.k === 'site' && S.x === i, ghost: S.k === 'site' && S.x === i && S.go && x.occ === -1, flag: flagOf('site', i) })).join('');
  // the climb: a token lies on each step you can still reach; markers of every player
  const trG = L.some(m => m.t === 'res' || m.t === 'temple'), pos = STEP[CH.o], tb = $('#track'); let tr = '';
  for (let r = 0; r <= V.TOP; r++) {
    const T = V.TRACK[r], first = V.FIRST[r] && !(G.firstTaken || {})[r], mk = G.p.map((p, i) => (p.glass === r ? `<i class="mk mg" data-p="${i}">${PIC.glass(HEX[i])}</i>` : '') + (p.note === r ? `<i class="mk nb" data-p="${i}">${PIC.note(HEX[i])}</i>` : '')).join('') + (G.rival && Math.min(V.TOP, G.rival.rows) === r ? `<i class="mk mg">${PIC.glass(GREY)}</i>` : '');
    const nx = L.some(m => m.t === 'res' && (m.k === 'g' ? me.glass : me.note) + 1 === r) || (r === V.TOP && L.some(m => m.t === 'temple'));
    tr += `<span class="st${r === V.TOP ? ' top' : ''}${nx ? ' nx' : ''}${UI.rung['r' + r] ? ' rung' : ''}" data-r="${r}" style="left:${pos[r][0]}%;top:${pos[r][1]}%">${r === V.TOP ? PIC.temple() : r === 0 ? '<b class="go0"></b>' : ic(Object.keys(T.bonus)[0])}${first ? '<b class="fst" aria-label="extra for the first"></b>' : ''}<span class="mks">${mk}</span>${r && r < V.TOP ? '<span class="sp" aria-label="price">' + price(T.cost) + '</span>' : ''}</span>`;
  }
  tb.innerHTML = tr + (flagOf('track') ? flagHTML('step') : ''); tb.className = (trG ? 'glow' : '') + (S.k === 'track' ? ' sel' : '');
  $('#row').innerHTML = G.row.map((id, r) => id ? cardHTML(id, { a: 'row', r, glow: gR[r], sel: S.k === 'row' && S.x === r, cls: UI.rung['m' + r] ? 'rung' : '' }).replace('</button>', (flagOf('row', r) ? flagHTML('card') : '') + '</button>') : '<span class="cd none">Sold out</span>').join('');
  const sb = $('#stallB'); sb.innerHTML = `Stall${ideas.some(d => d.sel.k === 'row') ? flagHTML('card') : ''}`; sb.classList.toggle('rung', Object.keys(UI.rung).some(k => k[0] === 'm'));
  renderMat(L, q, me, S, flagOf); renderSay(L, q, me); renderIdeas(ideas); renderQ(q);
  if (UI.sel) openSlip(); else closeSlip();
}
const turnKey = () => G.turns + ':' + G.round + ':' + G.p[UI.view].hand.length + ':' + (G.q ? G.q.h : '');
const WHYL = { research: 'climb', temple: 'temple', idols: 'idols', slots: 'shrines', guards: 'guardians', cards: 'cards', fear: 'less Dread' };
const heap = p => V.RES.reduce((a, k) => a + p.res[k], 0);
function table() {   // every player with points (first round of the first game: goods brought home) and the reason of the leader
  const home = gate() === 1, P = G.p.map((p, i) => ({ i, sc: VG.score(G, i), n: home ? heap(p) : VG.score(G, i).total })).concat(G.rival ? [{ i: -2, sc: { cards: G.rival.vp, research: V.GLASS_VP[Math.min(V.TOP, G.rival.rows)] }, n: VG.rivalScore(G) }] : []);
  const top = P.slice().sort((a, b) => b.n - a.n), lead = top[1] && top[0].n > top[1].n ? top[0] : null; let why = '';
  if (lead && !home) { const o = top[1].sc, d = Object.keys(WHYL).map(k => [k, (lead.sc[k] || 0) - (o[k] || 0)]).sort((a, b) => b[1] - a[1])[0]; if (d && d[1] > 0) why = WHYL[d[0]]; }
  return { P, lead, why, home };
}
function renderScores() {
  const T = table(), a = VG.actor(G), n = T.P.length;
  $('#opp').className = 'n' + n;
  $('#opp').innerHTML = T.P.map(x => { const ld = T.lead === x, p = x.i >= 0 && G.p[x.i], out = p && p.passed, sub = out ? 'passed' : ld ? (T.why ? (phone() ? 'by ' : 'leads by ') + T.why : 'leads') : T.home ? 'goods' : p ? p.ex + (p.ex === 1 ? ' explorer' : ' explorers') : 'crew';
    return `<button type="button" class="op${a === x.i && G.phase === 'play' ? ' now' : ''}${ld ? ' lead' : ''}" data-s="${x.i}" data-gx="scored" aria-label="${esc(short(x.i))}: ${x.n} ${T.home ? 'goods' : 'points'}, ${esc(sub)}"><span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span><span class="who">${esc(short(x.i))}</span><b class="pt">${x.n}</b><small>${esc(sub)}</small></button>`; }).join('');
}
function renderMat(L, q, me, S, flagOf) {
  const canGo = !q && L.some(m => m.t === 'dig' || m.t === 'disc');
  $('#pawns').innerHTML = [0, 1].map(k => k < me.ex ? `<button type="button" class="pawn mine${canGo ? ' glow' : ''}" data-a="pawn" aria-label="Your explorer. Drag it to a place">${PIC.pawn(HEX[UI.view])}</button>` : '<span class="pawn gone" aria-label="This explorer is out"></span>').join('');
  $('#myres').innerHTML = V.RES.map(k => `<button type="button" class="rc${me.res[k] ? '' : ' zero'}" data-a="res" data-k="${k}" aria-label="${me.res[k]} ${rw(k, me.res[k])}">${ic(k)}<b data-rn="${k}">${me.res[k]}</b></button>`).join('');
  $('#deck').innerHTML = `<button type="button" class="pile" data-a="deck" aria-label="Your deck: ${me.deck.length} cards"><i></i><b>${me.deck.length}</b></button>`;
  { const used = me.idols.filter(d => d.used); $('#shr').innerHTML = gate() < 3 ? '' : '<button type="button" class="shrs" data-a="shr" aria-label="Your four shrines">' + V.IDOL_SLOT_VP.map((v, i) => `<span class="nic">${used[i] ? PIC.idol(used[i].id) : `<b>${v}</b>${ic('star', 'points')}`}</span>`).join('') + '</button>'; }
  $('#extra').innerHTML = me.idols.map((d, k) => `<button type="button" class="fnd${d.used ? ' used' : ''}${L.some(m => m.t === 'idol' && m.k === k) ? ' glow' : ''}" data-a="idol" data-k="${k}" aria-label="${esc(V.IDOL[d.id].name)}${d.used ? ', in a shrine' : ''}">${PIC.idol(d.id)}</button>`).join('') + me.guards.map((d, k) => `<button type="button" class="fnd${d.used ? ' used' : ' glow'}" data-a="guard" data-k="${k}" aria-label="${esc(V.GUARD[d.id].name)}, beaten${d.used ? '' : ', gift ready'}">${PIC.guard(d.id)}</button>`).join('');
  const play = {}, pay = UI.sel && UI.sel.pay || []; L.forEach(m => { if (m.t === 'play') play[m.i] = 1; });
  const h = $('#hand'); h.style.setProperty('--n', Math.max(5, me.hand.length)); h.classList.toggle('many', me.hand.length > 5);
  h.innerHTML = me.hand.length ? me.hand.map((id, i) => cardHTML(id, { a: 'hand', i, glow: play[i] && !q, sel: S.k === 'hand' && S.x === i, cls: pay.indexOf(i) >= 0 ? 'paying' : '', tag: UI.fresh && UI.fresh.indexOf(id) >= 0 ? 'New' : pay.indexOf(i) >= 0 ? 'Pays' : '' }).replace('</button>', (flagOf('hand', i) ? flagHTML('card') : '') + '</button>')).join('') : '<span class="empty">Your hand is empty. You draw 5 cards next round.</span>';
}
function tell(s) { $('#dock').classList.toggle('tell', s != null); $('#sayp').innerHTML = s == null ? '' : PIC.pawn(s === -2 ? GREY : HEX[s]); }   // a move being played: the line fills the ideas' room, with the pawn of who moves
function say(t, sub) { $('#prompt').innerHTML = `<b>${esc(t)}</b>${sub ? ` <span>${esc(sub)}</span>` : ''}`; }
function renderSay(L, q, me) {
  const over = G.phase === 'over', mine = myTurn(), ps = L.find(m => m.t === 'pass'); let acts = '';
  const dry = mine && !q && !inLesson() && !L.some(m => m.t !== 'pass');   // no move left at all but passing
  $('#dock').classList.toggle('mine', mine && !over); const ac = VG.actor(G); tell(mine || over ? null : UI.showing != null ? UI.showing : ac === -1 ? UI.view : ac);
  if (over) { say('The expedition is over.'); acts = '<button type="button" class="btn go" data-a="showres">See the result</button>'; }
  else if (q) say({ exile: 'Drop one card for good.', or: 'Choose one.', buy: 'Pick a card from the stall. It is cheaper now.', site: 'Pick a free place. This trip costs nothing.' }[q.h] || 'Choose.');
  else if (mine) {
    const none = !L.some(m => m.t !== 'pass' && !m.free);
    const idle = !dry && mine && !inLesson() && !evalMoves().length;   // only free extras are left
    say(dry ? 'Nothing useful left.' : idle ? 'Only free extras are left.' : none ? 'Nothing left to do. Pass.' : 'Your turn.', dry ? 'Pass: you keep your goods.' : idle ? 'Use one, or pass.' : none ? '' : UI.tip || (UI.lastR ? UI.lastR : 'One move, then the rival goes.'));
    if (canUndo()) acts += `<button type="button" class="btn sq" data-a="undo" aria-label="Take my last move back" title="Take back">${SYM('undo')}</button>`;
    if (UI.seen.length && !inLesson()) acts += `<button type="button" class="btn sq" data-a="replay" aria-label="Show the rival's turn again" title="Show again">${SYM('again')}</button>`;
  } else if (UI.busy && G.p[UI.view].passed && !inLesson()) acts = '<button type="button" class="btn" data-a="skip">Skip to my turn</button>';
  $('#pacts').innerHTML = acts;
  $('#passw').innerHTML = q && (q.h === 'site' || q.h === 'buy') ? mvBtn({ t: 'ans', v: null }, 'No thanks', 'alt') : mine && !q && ps ? mvBtn(ps, 'Pass', 'alt pass' + (L.some(m => m.t !== 'pass' && !m.free) ? '' : ' go'), 'passbtn') : '';
}
// ---------------------------------------------------------------- at most three good ideas, always of different kinds (a place, a card, a step)
function ideasNow() {
  if (!myTurn()) return [];
  const E = evalMoves(), kind = m => m.t === 'dig' || m.t === 'disc' || m.t === 'beat' ? 'site' : m.t === 'play' ? 'hand' : m.t === 'buy' ? 'row' : 'track', out = [];
  const now0 = VAI.value(G, UI.view, 'hard'), E1 = E.filter((e, i) => !i || e.v > now0 + .15);   // a trade that leaves me where I was is no idea
  E1.forEach(e => { const k = kind(e.m); if (out.length < 3 && E[0].v - e.v < 7 && !out.some(o => o.kind === k)) out.push({ kind: k, e }); });
  E1.forEach(e => { const k = kind(e.m), id = x => x.s != null ? 's' + x.s : k + (x.i != null ? G.p[UI.view].hand[x.i] : x.r); if (out.length < 3 && k !== 'track' && E[0].v - e.v < 5 && !out.some(o => o.e === e || (o.kind === k && id(o.e.m) === id(e.m)))) out.push({ kind: k, e }); });   // fewer kinds on the table yet: another place or card
  return out.map(o => Object.assign(ideaOf(o.e), { e: o.e }));
}
function ideaOf(e) {
  const m = e.m, me = G.p[UI.view], x = m.s != null && G.sites[m.s];
  if (m.t === 'dig' || m.t === 'disc') { const pl = VG.payPlan(G, UI.view, x.cost), signs = pl.cards.map(i => ic(V.CARDS[me.hand[i]].tr)).join('') + (pl.coins ? price({ coin: pl.coins }) : '');
    return m.t === 'dig' ? { k: 'go', t: 'Dig: ' + shortName(siteName(x)), get: goods(V.SITE[x.tile].rew), pay: signs, sel: { k: 'site', x: m.s }, why: 'Goods now, for one explorer' } : { k: 'go', t: 'Find a ruin', get: '<span class="g"><b>+3</b>' + ic('star', 'points') + '</span>' + ic('idol'), pay: price({ compass: V.DISC[x.lvl] }) + signs, sel: { k: 'site', x: m.s }, why: 'An idol and loot. A guardian wakes' }; }
  if (m.t === 'beat') return { k: 'go', t: 'Beat it', get: '<span class="g"><b>+5</b>' + ic('star', 'points') + '</span>', pay: price(V.GUARD[x.guard].cost), sel: { k: 'site', x: m.s }, why: '5 points, and no Dread tonight' };
  if (m.t === 'play') { const c = V.CARDS[me.hand[m.i]]; return { k: 'card', t: 'Play: ' + shortName(c.name), get: effHTML(c.ops), pay: c.t === 'art' ? price({ tablet: 1 }) : ic('card', 'the card'), sel: { k: 'hand', x: m.i }, why: 'But then it cannot pay a trip' }; }
  if (m.t === 'buy') { const c = V.CARDS[G.row[m.r]]; return { k: 'card', t: 'Buy: ' + shortName(c.name), get: effHTML(c.ops), pay: price(VG.cardCost(c.id)), sel: { k: 'row', x: m.r }, why: c.t === 'item' ? 'Comes back to your hand later' : 'Works at once' }; }
  if (m.t === 'temple') return { k: 'step', t: 'Temple tile', get: '<span class="g"><b>+' + V.TEMPLE[m.k].vp + '</b>' + ic('star', 'points') + '</span>', pay: price(V.TEMPLE[m.k].cost), sel: { k: 'track' }, why: 'Points for the end' };
  const r = (m.k === 'g' ? me.glass : me.note) + 1, T = V.TRACK[r], VP = m.k === 'g' ? V.GLASS_VP : V.NOTE_VP, d = VP[r] - VP[r - 1];
  return { k: 'step', t: 'Climb', get: goods(T.bonus) + (d ? '<span class="g"><b>+' + d + '</b>' + ic('star', 'points') + '</span>' : ''), pay: price(T.cost), sel: { k: 'track' }, why: 'Higher steps are worth more' };
}
function renderIdeas(D) {
  const e = $('#ideas'); $('#dock').classList.toggle('noidea', !D.length);
  if (phone()) D.forEach(d => { if (d.t.length > 11) d.t = d.t.split(': ').pop(); });
  e.innerHTML = D.map((d, i) => `<button type="button" class="idea" data-a="idea" data-n="${i}" aria-label="Idea: ${esc(d.t)}. ${esc(d.why)}">${flagHTML(d.k)}<b class="it">${esc(d.t)}</b><span class="ig">${d.get}</span><span class="ip"><em>costs</em>${d.pay || '<b>nothing</b>'}</span><small class="iw">${esc(d.why)}</small></button>`).join(''); UI.ideas = D;
}
