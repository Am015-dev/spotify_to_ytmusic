// ===================== part 1: state, words and pictures, the chart, render =====================
const V = VD, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let G = null;
const UI = { mode: 'vs', humans: [0], view: 0, mv: [], sel: null, busy: false, camp: null, started: false, fast: false, opts: { opp: 1, lvl: 'normal', hot: false, solo: 2 }, prefs: {}, undo: null, seen: [], rung: {}, stall: false, tip: '', want: {}, chain: [] };
const HEX = ['#2bb3a6', '#e9a22a', '#d6493b', '#9a6ad6'], GREY = '#9a9486';
const SAVEKEY = 'vinegrave-save', FIRSTKEY = 'vinegrave-first', PREFKEY = 'vinegrave-prefs';
try { UI.prefs = JSON.parse(localStorage.getItem(PREFKEY) || '{}') || {}; } catch (e) { UI.prefs = {}; }
function savePrefs() { try { localStorage.setItem(PREFKEY, JSON.stringify(UI.prefs)); } catch (e) { } }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sideways = () => innerHeight <= 500 && innerWidth > innerHeight;   // a phone held sideways: my side of the table stands at the right
const phone = () => innerWidth < 760 || innerHeight <= 500 || innerHeight > innerWidth;
const inLesson = () => !!(window.GXST && GXST.active && GXST.active());
// ---------------------------------------------------------------- words
const PL = { idol: 'idols', coin: 'coins', compass: 'compasses', tablet: 'tablets', arrow: 'arrowheads', jewel: 'jewels' };
const rw = (k, n) => Math.abs(n) === 1 ? V.RNAME[k] || k : PL[k];
const resWords = r => Object.keys(r).map(k => r[k] + ' ' + rw(k, r[k])).join(' and ');
const pts = n => n + (Math.abs(n) === 1 ? ' point' : ' points');
const cap1 = t => t.replace(/^./, c => c.toUpperCase());
function who(s) { return s === -2 ? (G.rival ? G.rival.name : 'Rival') : G.p[s].name; }
function short(s) { const n = who(s); if (UI.humans.length === 1 && s === UI.view) return 'You'; const w = n.split(' '); if (w[0] === 'Player') return n; return w[0] === 'Dr' || w[0] === 'Captain' || w[0] === 'The' ? w[w.length - 1] : w[0]; }
const SHORT = { 'Statue Row': 'Statues', 'Star Pool': 'Star Pool' };
const shortName = n => SHORT[n] || n.split(' ').pop();
function siteName(x) { return x.tile ? V.SITE[x.tile].name : x.lvl === 1 ? 'Hidden ruin' : 'Deep ruin'; }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const helpName = id => V.HELP[id].name + ' the ' + V.HELP[id].job;
// ---------------------------------------------------------------- pictures in the page: one token, one sign, one card everywhere
function ic(k, label) {
  const pic = V.RNAME[k] ? PIC.res(k) : V.TNAME[k] ? PIC.trav(k) : k === 'glass' ? PIC.glass('#f2bb3b') : k === 'note' ? PIC.note('#f2bb3b') : k === 'idol' ? PIC.idol('idol-sun') : k === 'guard' ? PIC.guard('temple-cat') : k === 'temple' ? PIC.temple() : k === 'help' ? PIC.help('scout') : SYM(k);
  return `<i class="ic i-${k}" role="img" aria-label="${esc(label || V.RNAME[k] || V.TNAME[k] || k)}">${pic}</i>`;
}
function SYM(k) {
  const d = { card: '<rect x="22" y="12" width="52" height="74" rx="8" fill="#fffaf0"/><path d="M34 34H62M34 48H62M34 62H50" fill="none"/>', bolt: '<path d="M58 4L18 56H46L38 96L82 40H54Z" fill="#f2bb3b"/>', bulb: '<path d="M50 8A32 32 0 0 1 68 66V76H32V66A32 32 0 0 1 50 8Z" fill="#ffe07a"/><path d="M34 86H66M40 95H60" fill="none"/>', star: '<path d="M50 8L62 36L92 39L69 59L76 90L50 73L24 90L31 59L8 39L38 36Z" fill="#f2bb3b"/>', undo: '<path d="M26 40H62Q82 40 82 60T62 80H36M44 22L24 40L44 58" fill="none" stroke-width="9"/>', again: '<path d="M76 34A32 32 0 1 0 82 56M80 14V36H58" fill="none" stroke-width="9"/>' }[k] || '';
  return `<svg class="pi" viewBox="0 0 100 100" aria-hidden="true" stroke="#4b3626" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
}
// what a place does beside its goods, small: a card, a Dread card, or a choice; and the price of a guardian, with the used-up card
const moreHTML = S => S.alt ? `<span class="g"><b>/</b>${ic('card', 'or a free item')}</span>` : S.more.map(o => o.d ? `<span class="g">${phone() ? '' : '<b>+' + o.d + '</b>'}${ic('card', 'draw a card')}</span>` : o.fear ? catPic('dread') : o.better ? `<span class="g"><b>↑</b>${ic('jewel', 'one step up')}</span>` : o.act ? `<span class="g"><b>+</b>${ic('boot', 'the goods of a camp')}</span>` : o.st === 'shrine8' ? `<span class="g"><b>↺</b>${ic('idol', 'an idol out of its shrine')}</span>` : '').join('');
const gPrice = g => price(g.cost) + g.tr.map(t => ic(t)).join('') + (g.use ? ic('card', 'a card from your hand') : ''), gWords = g => [resWords(g.cost)].concat(g.tr.map(t => 'a ' + V.TNAME[t]), g.use ? ['a used-up card'] : []).join(' and ');
const goods = (r, sign) => Object.keys(r).filter(k => r[k]).map(k => `<span class="g"><b>${sign === '-' ? '' : '+'}${r[k]}</b>${ic(k)}</span>`).join('');
const price = r => Object.keys(r).filter(k => r[k]).map(k => `<span class="g"><b>${r[k]}</b>${ic(k)}</span>`).join('');
function effHTML(ops) {   // an effect with the real tokens
  const w = t => `<span class="g wd"><b>${t}</b></span>`, cds = n => `<span class="g"><b>${n > 0 ? '+' + n : '−' + -n}</b>${ic('card', n > 0 ? 'draw a card' : 'use up a card')}</span>`, better = `<span class="g">${ic('tablet')}<b>›</b>${ic('arrow')}<b>›</b>${ic('jewel')}</span>`, one = o => eff8(o, w, one) || (o.say ? w(esc(o.face || o.say)) : boxEff(o, w, one)) || (o.better ? better : o.per ? goods(o.g) + w(o.per === 'out' ? 'each out' : 'per ' + (o.per === 'idol' ? 'idol' : 'guard')) : o.g ? goods(o.g) : o.p ? goods(o.p, '-').replace(/<b>/g, '<b>−') + '<em>:</em>' : o.pt ? w('pay') + o.pt.map(x => ic(x)).join('') + '<em>:</em>' : o.d ? cds(o.d) : o.x ? w('drop 1') : o.u ? cds(-1) + (o.u.length ? '<em>:</em>' + o.u.map(one).join('') : '')
    : o.tv ? o.tv.map(x => ic(x)).join('') : o.r ? `<span class="g"><b>climb</b>${ic('note')}</span>` : o.rd ? w('climb −') + price(o.rd) : o.res ? w('rescue') + ic('help') : o.fear ? catPic('dread') : o.go ? w('go') + o.go.map(x => ic(x)).join('') + (o.cp ? `<span class="g"><b>−${o.cp}</b>${ic('compass')}</span>` : '') : o.own ? w('my place again') : o.bk ? w('1 home') : o.wild ? w('all =') + ic('plane') : o.brave ? w('no') + catPic('dread') : o.cr ? w('send off') + ic('guard') : o.off ? w('back') + ic('idol') : o.sw ? w('swap') + ic('help') : o.look ? w(o.look > 1 ? (o.low ? 'last ' : 'look ') + o.look + ', keep 1' : o.low ? 'last card' : 'draw 1') : o.peek ? w('look') + `<i class="ic">${PIC.hidden(o.peek, 0)}</i>` : o.dug ? w('old item') : o.b ? o.to ? w('item') + w(o.to === 'hand' ? 'to hand' : 'on top') : o.o >= 9 ? w('free ' + (o.b === 'i' ? 'item' : 'artifact')) : w(o.b === 'i' ? 'item' : 'artifact') + w('−' + o.o) : o.fd ? w(o.tw ? 'a camp, twice' : 'free trip') : o.mv != null ? w('move on') : o.act ? w('use') + w(o.act > 1 ? o.act + ' camps' : (o.un ? 'free ' : o.oc ? 'full ' : o.row ? 'near ' : 'any ') + (o.l > 1 ? 'deep ruin' : o.l ? 'ruin' : 'camp')) : o.beat ? w('beat') + ic('guard') : o.as ? w('hire') + ic('help') : o.up ? w('train') + ic('help') : o.rf ? w(o.rf > 1 ? 'wake 2' : 'wake') + ic('help') : o.use ? w('ask') + ic('help') : o.ex ? w('once:') : o.two ? w('pick 2') : o.or ? (o.or.every(x => x[0] && x[0].rd) ? w('climb −') + o.or.map(x => price(x[0].rd)).join('<em>/</em>') : o.or.every(x => x[0] && x[0].look) ? one(o.or[o.or.length - 1][0]) : o.or.map(effHTML).join('<em>/</em>')) : '');
  if (ops && ops.length > 1 && ops[ops.length - 1].end) return w('pass') + ops.slice(0, -1).map(o => o.g ? price(o.g) : one(o)).join('');
  return (ops || []).map(one).join('');
}
function cardHTML(id, o) {
  o = o || {}; const c = V.CARDS[id], cur = c.t === 'item' ? 'coin' : 'compass';
  const lab = c.name + (c.cost ? ', ' + (c.t === 'item' ? 'item' : 'artifact') + ', ' + c.cost + ' ' + rw(cur, c.cost) : '') + '. ' + c.text + ' Pays travel: ' + c.tr.map(x => V.TNAME[o.wild ? 'plane' : x]).join(' and ') + '.';
  return `<button type="button" class="cd ${c.t}${c.box ? ' bx ' + c.box : ''}${o.glow ? ' glow' : ''}${o.sel ? ' sel' : ''}${o.cls ? ' ' + o.cls : ''}" ${o.a ? `data-a="${o.a}"` : ''} ${o.i != null ? `data-i="${o.i}"` : ''} ${o.r != null ? `data-r="${o.r}"` : ''} data-id="${id}" aria-label="${esc(lab)}">
    <span class="top">${o.r != null || o.big ? (c.cost ? `<span class="g cost">${costHTML(c)}</span>` : '<span></span>') : '<span></span>'}<span class="tr">${c.tr.map(x => ic(o.wild ? 'plane' : x)).join('')}</span></span>${c.free ? '<span class="free">' + SYM('bolt') + '</span>' : ''}
    <span class="pic">${PIC.obj(id)}</span><span class="cn">${esc(c.name)}</span>
    <span class="ef">${c.t === 'fear' ? '<span class="g"><b>−1</b>' + ic('star', 'point') + '</span>' : effHTML(c.ops)}</span>${c.vp > 0 || c.box === 'x8' ? `<span class="vp"><b>${String(c.vp).replace('-', '−')}</b>${ic('star', 'points')}</span>` : ''}${o.tag ? `<span class="tag">${esc(o.tag)}</span>` : ''}</button>`;
}
const TOP = () => V.bd(G).TOP;   // the temple step of the climb in play
function pawnHTML(s, cls) { return `<span class="pw ${cls || ''}">${PIC.pawn(s === -2 ? GREY : HEX[s])}</span>`; }
// ---------------------------------------------------------------- whose move, which moves
const isHuman = s => s >= 0 && G && !G.p[s].ai;
function myTurn() { if (!G || G.phase !== 'play' || UI.busy) return false; const s = VG.actor(G); return isHuman(s) && s === UI.view; }
function legal() { return myTurn() ? VG.moves(G) : []; }
function mvIndex(m) { UI.mv.push(m); return UI.mv.length - 1; }
function mvBtn(m, label, cls, id, say1) { return `<button type="button" class="btn ${cls || ''}" ${say1 ? 'aria-label="' + esc(cap1(say1)) + '"' : ''} ${id ? 'id="' + id + '"' : ''} data-a="mv" data-m="${mvIndex(m)}">${label}</button>`; }
const SITEQ = { gift: 1, site: 1, strew: 1, from: 1, to: 1, act: 1, beat: 1, go: 1, own: 1, gfrom: 1, gto: 1, home: 1, pick8: 1 };
function movesFor(k, x) {
  if (!myTurn()) return []; const L = VG.moves(G), q = G.q;
  if (q) return L.filter(m => m.t === 'ans' && (m.v === x || (k === 'site' && siteOfRef(m.v) === x)) && (k === 'site' && SITEQ[q.h] || k === 'row' && (q.h === 'buy' || ROWQ[q.h]) || k === 'hand' && q.h === 'use'));
  if (k === 'site') return L.filter(m => siteOfRef(m.s) === x && (m.t === 'dig' || m.t === 'disc' || m.t === 'beat' || m.t === 'write'));
  if (k === 'row') return L.filter(m => m.t === 'buy' && m.r === x);
  if (k === 'hand') return L.filter(m => m.t === 'play' && m.i === x);
  if (k === 'track') return L.filter(m => m.t === 'res' || m.t === 'temple' || (m.t === 'beat' && (m.s === 't' || String(m.s)[0] === 'b')) || m.t === 'gate' || m.t === 'fog' || m.t === 'back' || m.t === 'altar' || m.t === 'cave');
  if (k === 'chap') return L.filter(m => m.t === 'fog' || m.r === 'y0' || m.r === 'y1' || m.t === 'back' || m.t === 'plane');
  if (k === 'enc') return L.filter(m => m.t === 'enc' && m.k === x && m.of == null); if (k === 'mate') return L.filter(m => m.t === 'dove' || m.of != null); if (k === 'bag') return L.filter(m => m.t === 'buy' && typeof m.r === 'string' && m.r[0] === 'x');
  if (k === 'lead') return L.filter(m => m.t === 'news' || m.t === 'camp' || m.t === 'bird' || (m.t === 'buy' && typeof m.r === 'string' && m.r[0] === 's'));
  if (k === 'idol') return L.filter(m => m.t === 'idol' && m.k === x);
  if (k === 'guard') return L.filter(m => m.t === 'boon' && m.k === x);
  if (k === 'help') return L.filter(m => m.t === 'asst' && m.k === x);
  return [];
}
// ---------------------------------------------------------------- what this turn could become: every state my free actions lead to (cards that draw are left out, nobody knows what comes)
const mkey = m => m.t === 'dig' || m.t === 'disc' ? 's' + m.s : m.t === 'beat' ? 'b' + m.s : m.t === 'buy' ? 'r' + m.r : m.t === 'res' ? m.k + m.n : m.t === 'temple' ? 't' + m.k : m.t === 'altar' ? 'a' + m.k : m.t === 'cave' ? 'c' + m.k : '';
const NEWOP = ['st', 'dark', 'cave', 'xr', 'gr', 'gx', 'unset', 'pick', 'aid', 'bor', 'alone', 'slot', 'swa', 'idf', 'rit', 'so', 'vol', 'mart', 'fb', 'sig', 'load', 'stick', 'ups', 'bare', 'sift', 'gxc', 'ifb', 'plus', 'enc', 'peekg', 'strew', 'twice', 'crate', 'tire', 'feat', 'shove', 'gear', 'cog', 'cham', 'idp', 'hid', 'xa', 'gid', 'act', 'mv', 'beat', 'use'];   // effects of the boxes that ask or uncover something
const draws = ops => (ops || []).some(o => NEWOP.some(k => o[k]) || (o.tier && o.of.some(draws)) || o.d || o.x || o.b || o.look || o.peek || o.dug || o.res || o.rf || o.go || o.sw || o.u || o.r || o.rd || (o.or && o.or.some(draws)));
function reach() {
  const none = { now: {}, by: {}, max: {} }; if (!myTurn() || G.q) return none; const s = UI.view, key = turnKey() + JSON.stringify(G.p[s].res) + G.p[s].hand.join() + G.p[s].trav.join() + G.p[s].helpers.map(h => +h.used).join('') + (G.p[s].lead ? [G.p[s].bird, G.p[s].pile, G.p[s].snack, JSON.stringify(G.p[s].box || 0)].join('/') : '') + G.row.join() + JSON.stringify(G.p[s].z || 0); if (reach.k === key) return reach.v;
  const R = { now: {}, by: {}, max: Object.assign({}, G.p[s].res) }, Q = [{ H: VG.sim(G), q: [] }], late = [], seen = {};   // late: ways that spend an idol, only when nothing cheaper leads there
  for (let n = 0; (Q.length || late.length) && n < 110; n++) {
    const { H, q } = Q.shift() || late.shift(), p = H.p[s]; V.RES.forEach(k => { R.max[k] = Math.max(R.max[k], p.res[k]); });
    const ms = VG.moves(H); ms.forEach(m => { const k = mkey(m); if (k && !H.q && !R.now[k] && !R.by[k]) { if (q.length) R.by[k] = q.concat(m); else R.now[k] = m; } });
    if (q.length < 7) ms.forEach(m => { if (!(m.free || (m.t === 'ans' && m.v != null))) return; const ops = m.t === 'play' ? V.CARDS[p.hand[m.i]].ops : m.t === 'boon' ? (m.alt ? [] : V.GUARD[p.guards[m.k].id].boon) : m.t === 'idol' ? VG.giftsOf(p)[m.sh].ops : m.t === 'bird' ? V.BIRD[m.k].ops : m.t === 'enc' ? V.ENC[(m.of != null ? H.p[m.of] : p).z.enc[m.k]].r : m.t === 'news' ? V.NEWS[p.z.news[m.k].t][p.z.news[m.k].side][m.n].ops : m.t === 'write' ? [{ u: [] }] : m.t === 'asst' ? V.HELP[p.helpers[m.k].id][p.helpers[m.k].gold ? 'g' : 's'] : null; if (ops && draws(ops)) return;
      const N = VG.sim(H); VG.apply(N, m); const P = N.p[s]; if (P.passed || N.round !== G.round || N.phase !== 'play') return; const id = JSON.stringify(P.res) + P.hand.length + P.trav.join() + (P.lead ? [P.bird, P.pile, P.snack, JSON.stringify(P.box || 0)].join('/') : '') + P.helpers.map(h => +h.used).join('') + P.idols.map(h => +h.used).join('') + P.guards.map(h => +h.used).join('') + (N.q ? N.q.h : ''); if (seen[id]) return; seen[id] = 1; (m.t === 'idol' || q.some(z => z.t === 'idol') ? late : Q).push({ H: N, q: q.concat(m) }); });
  }
  reach.k = key; return (reach.v = R);
}
// what is missing for a price, and where to get it now
function lack(cost, tr) { const me = G.p[UI.view], L = {}; Object.keys(cost || {}).forEach(k => { const n = k === 'idol' ? VG.loose(me) : me.res[k]; if (n < cost[k]) L[k] = cost[k] - n; }); if (tr && tr.length && !VG.payPlan(G, UI.view, tr, (cost && cost.coin) || 0)) L.trip = tr; return L; }
function sources(k) {
  if (k === 'idol') return ['a hidden ruin'];   // only one outside a shrine can be paid
  const me = G.p[UI.view], o = [], gives = ops => (ops || []).some(x => (x.g && x.g[k]) || (x.or && x.or.some(gives))); if (me.idols.some(d => !d.used) && VG.freeSlots(me).length && VG.giftsOf(me).some(z => gives(z.ops))) o.push('an idol in a shrine');
  me.hand.forEach(id => { if (gives(V.CARDS[id].ops) && o.indexOf(V.CARDS[id].name) < 0) o.push(V.CARDS[id].name); }); me.helpers.forEach(h => { if (!h.used && gives(V.HELP[h.id][h.gold ? 'g' : 's'])) o.push(V.HELP[h.id].name); });
  if (VG.snacks(G, UI.view).length) G.sites.forEach((x, i) => { if (x.tile && V.SITE[x.tile].rew[k] && VG.freeSite(G, UI.view, i)) o.push('the ' + V.SITE[x.tile].name); }); G.row.forEach(id => { if (id && V.CARDS[id].t === 'art' && gives(V.CARDS[id].ops)) o.push(V.CARDS[id].name + ' at the stall'); });
  return o.slice(0, 2);
}
const planeNow = () => VG.ST.plane(G, G.p[UI.view]), planeWords = () => G.planeCost > 9 ? 'Coins hire no Plane at this stop.' : planeNow() === 1 ? 'This round 1 coin hires a Plane.' : planeNow() + ' coins hire a Plane.';
function lackHTML(L) { const ks = Object.keys(L); if (!ks.length) return ''; return '<div class="lack">' + ks.map(k => k === 'trip' ? `<p><b>You lack a trip: ${esc(list(L.trip.map(t => V.TNAME[t])))}.</b> A card with that sign helps. ${planeWords()}</p>` : (s => `<p><b>You lack ${L[k]} ${rw(k, L[k])}.</b> ${s.length ? 'Look at: ' + esc(s.join(' or ')) + '.' : 'Nothing gives it right now.'}</p>`)(sources(k))).join('') + '</div>'; }
// ---------------------------------------------------------------- the chart: an island drawn at the real size of its frame
/* spots in % of the chart. Shore camps along the beach, ruins behind them, deep ruins at the back, the climb on the right. */
const SPOT = {
  p: { 0: [[8.6, 74], [23.6, 75], [38.6, 74], [53.6, 75], [68.4, 74]], 1: [[10, 53], [28.6, 54], [47.2, 53], [65.8, 54], [10, 32.5], [28.6, 33.5], [47.2, 32.5], [65.8, 33.5]], 2: [[10, 10.5], [28.6, 11.5], [47.2, 10.5], [65.8, 11.5]] },
  l: { 0: [[7.5, 74], [22, 76], [36.5, 74], [51, 76], [65.5, 74]], 1: [[9.5, 53], [27, 54.5], [44.5, 53], [62, 54.5], [12.5, 32.5], [30, 34], [47.5, 32.5], [65, 34]], 2: [[9.5, 11.5], [27, 13], [44.5, 11.5], [62, 13]] } };
const HILL = { p: .755, l: .735 };
const stonesOf = r => V.bd(G).TRACK[r].sp.filter(z => z.same == null).length;   // two bridges can lead to one stone
const stoneAt = (r, n) => { const T = TOP(), N = stonesOf(r), L = CH.o === 'l', y = r === 0 ? 96 : r === T ? (L ? 11 : 9) : 96 - r * (L ? 10.3 : 10.6) * 7 / (T - 1); return [r === T ? 50 : (L ? 42 : 50) + (N === 1 ? 0 : (n - (N - 1) / 2) * (N === 3 ? 27 : 42)) + (r % 2 && N < 3 ? 5 : N < 3 ? -5 : 0), y]; };
const CH = { w: 0, h: 0, o: 'p', sw: 0 };
function spotOf(i) { const x = G.sites[i], n = G.sites.filter((y, j) => j < i && y.lvl === x.lvl).length; return SPOT[CH.o][x.lvl][n] || [35, 40]; }
function drawChart() {
  const c = $('#chart'), w = c.clientWidth, h = c.clientHeight; if (!w || !h || (CH.w === w && CH.h === h)) return;
  CH.w = w; CH.h = h; CH.o = w > h * 1.15 ? 'l' : 'p'; c.classList.toggle('land', CH.o === 'l');
  CH.sw = CH.o === 'l' ? Math.min(w * .118, h * .188) : Math.min(w * .146, h * .148); c.style.setProperty('--sw', CH.sw.toFixed(1) + 'px');
  const C = isNight() ? ['#6f86b8', '#c9b9a6', '#8fa39a', '#74898c', '#5f6f86', '#7d7696', '#9a94b5'] : isDay() ? ['#8fd0dd', '#f3d9a4', '#c4dd9a', '#a8cf8c', '#d79a6c', '#e8c9a8', '#f6efe2'] : G.side === 2 ? ['#8fc9c4', '#f3dfb0', '#e6cf94', '#d3b173', '#bf8f5f', '#c9c0c6', '#e3dbe0'] : ['#a9dcea', '#f7e6b4', '#d3e6a4', '#b7d98c', '#9ccb7c', '#ecd9a6', '#f4e6be']; c.classList.toggle('far', G.side === 2);   // the far shore: red earth and grey rock
  const e = PIC.el, k = PIC.pack, Y = f => (h * f).toFixed(0), X = f => (w * f).toFixed(0), u = CH.sw / 170, shore = CH.o === 'l' ? .85 : .835; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const wob = (y, n, a) => { let d = ''; for (let i = 0; i <= n; i++) { const x = w * i / n, yy = h * y + (i % 2 ? a : -a); d += (i ? `S${(x - w / n * .5).toFixed(0)} ${yy.toFixed(0)} ` : 'L') + `${x.toFixed(0)} ${yy.toFixed(0)}`; } return d; };
  const band = (y, n, a, f, st) => `<path d="M0 -20${wob(y, n, a).replace('L', 'V').replace(/^V0 /, 'L0 ')}V-20Z" fill="${f}" stroke="${st || 'none'}" stroke-width="3"/>`;
  let s = `<rect width="${w}" height="${h}" fill="${C[0]}"/>`;
  for (let i = 0; i < w / 60; i++) { const x = rnd() * w, y = h * (shore + .05 + rnd() * (.95 - shore)); s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q8 -6 16 0t16 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".75"/>`; }
  s += band(shore + .018, 9, 7, '#d8f0f0') + band(shore, 9, 7, C[1], '#d9bf83') + band(shore - .1, 7, 8, C[2]) + band(.635, 8, 9, C[3]) + band(.22, 7, 8, C[4]);
  // trails between the rows, dashed like on a chart; a stream from the hills to the beach
  const P = SPOT[CH.o], ln = (a, b) => `<path d="M${X(a[0] / 100)} ${Y(a[1] / 100)}Q${X((a[0] * .3 + b[0] * .7) / 100)} ${Y((a[1] * .6 + b[1] * .4) / 100)} ${X(b[0] / 100)} ${Y(b[1] / 100)}" fill="none" stroke="#fff6d8" stroke-width="${Math.max(3, 7 * u)}" stroke-dasharray="${2 + 8 * u} ${5 + 12 * u}" stroke-linecap="round" opacity=".95"/>`;
  s += '<g class="trails">'; P[0].forEach((a, i) => { s += ln(a, P[1][Math.min(3, i)]); }); P[1].forEach((a, i) => { s += ln(a, i < 4 ? P[1][i + 4] : P[2][i - 4]); }); s += '</g>';
  // the hill under the climb
  const hx = HILL[CH.o];
  s += `<path d="M${X(hx)} ${Y(1.02)}Q${X(hx - .015)} ${Y(.6)} ${X(hx + .02)} ${Y(.34)}Q${X(hx + .04)} ${Y(-.02)} ${X(1.02)} ${Y(-.04)}V${Y(1.02)}Z" fill="${C[5]}" stroke="#c9ad72" stroke-width="3"/><path d="M${X(hx + .03)} ${Y(1.02)}Q${X(hx + .02)} ${Y(.66)} ${X(hx + .045)} ${Y(.42)}Q${X(hx + .06)} ${Y(.12)} ${X(1.02)} ${Y(.1)}V${Y(1.02)}Z" fill="${C[6]}"/>`;
  // small plants only where no place, plate or step stands
  const all = [].concat(P[0], P[1], P[2]).map(a => [w * a[0] / 100, h * a[1] / 100]); let n = 0;
  for (let t = 0; t < 500 && n < (CH.o === 'l' ? 46 : 16); t++) { const x = rnd() * w * (hx - .02), y = h * (.05 + rnd() * (shore - .16)); if (all.some(a => Math.abs(a[0] - x) < CH.sw * .62 && y > a[1] - CH.sw * .6 && y < a[1] + CH.sw * .95)) continue; n++; const kk = (.16 + .42 * u) * (.8 + rnd() * .5), r = rnd(); s += `<g opacity=".8" stroke="#4b3626" stroke-width="2" stroke-linejoin="round">${r < .45 ? k.tree(x, y, kk, y < h * .32 ? '#5a9d55' : '#79b661') : r < .7 ? k.palm(x, y, kk) : k.fern(x, y, kk * 1.2, '#7cb65c')}</g>`; }
  // the climb: a dotted line under the stepping stones
  const tx = f => X(hx + .012 + (1 - hx - .012) * f / 100); s += '<g class="climbline">'; for (let r = 1; r <= TOP(); r++) V.bd(G).TRACK[r].sp.forEach((z, n) => z.from.forEach(f => { const a = stoneAt(z.k === 'g' ? r - 2 : r - 1, f), b = stoneAt(r, z.same == null ? n : z.same); s += `<path d="M${tx(a[0])} ${Y(a[1] / 100)}L${tx(b[0])} ${Y(b[1] / 100)}" stroke="#b98a52" stroke-width="${Math.max(4, 11 * u)}" stroke-linecap="round" opacity=".6"/>`; })); s += '</g>';
  $('#land').innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
  const tr = $('#track'); tr.style.left = (hx + .012) * 100 + '%'; tr.style.width = (1 - hx - .012) * 100 + '%';
}
const siteGoods = (r, more) => { const K = Object.keys(r); return !phone() || K.length + (more || 0) < 2 ? goods(r) : K.map(k => `<span class="g">${r[k] === 1 ? '' : '<b>' + r[k] + '</b>'}${ic(k)}</span>`).join(''); };   // little room on a phone
function siteHTML(x, i, o) {
  const hid = !x.tile, nm = siteName(x), S = x.tile && V.SITE[x.tile], at = spotOf(i), gd = x.guard && VG.ST.gd(G, x.guard), who1 = x.occ === -1 ? '' : short(x.occ), full = x.occ !== -1 && x.o2 !== -1, cost = VG.digCost(x), w = UI.want[i];
  const lab = nm + '. Travel ' + cost.map(t => V.TNAME[t]).join(' and ') + (hid ? ' and ' + V.DISC[x.lvl] + ' compasses to discover it' + (x.idol ? '. An idol lies here: ' + V.opText(V.IDOL[x.idol].gift) : '') : '. Gives: ' + (S.use ? resWords(S.rew) + ' for a used-up card' : V.siteText(S))) + (gd ? '. Guardian: ' + gd.name + ', price ' + gWords(gd) : '') + (who1 ? '. ' + who1 + ' is here' : '') + (w != null ? '. ' + short(w) + ' wants to go here' : '');
  const n = G.sites.filter((y, j) => j < i && y.lvl === x.lvl).length;
  return `<button type="button" class="site l${x.lvl}${hid ? ' hid' : ''}${x.shut ? ' shut' : ''}${o.glow ? ' glow' : o.soft ? ' soft' : ''}${o.sel ? ' sel' : ''}${full ? ' taken' : ''}${UI.rung['s' + i] ? ' rung' : ''}" data-a="site" data-i="${i}" style="left:${at[0]}%;top:${at[1]}%" aria-label="${esc(lab)}">
    <span class="pic">${hid ? PIC.hidden(x.lvl, x.lvl === 1 ? n : 8 + n) : PIC.site(x.tile)}</span>${plate7(x, i)}
    <span class="cost" aria-hidden="true">${cost.map(t => ic(t)).join('')}</span>
    ${gd ? `<span class="gd" aria-hidden="true">${PIC.guard(x.guard)}</span>` : hid && x.idol ? `<span class="idl${x.idol2 ? ' two' : ''}" aria-hidden="true">${PIC.idol(x.idol)}</span>` : ''}${o.ghost ? pawnHTML(UI.view, 'occ ghost') : who1 ? pawnHTML(x.occ, 'occ') : ''}${x.o2 != null && x.o2 !== -1 ? pawnHTML(x.o2, 'occ b') : ''}
    ${storyPlace(x, i)}
    ${w != null && !full ? `<span class="want" aria-hidden="true">${PIC.pawn(HEX[w])}</span>` : ''}
    <span class="plate"><b class="nm">${esc(hid ? 'Hidden' : phone() ? shortName(nm) : nm)}</b><span class="rew${S && Object.keys(S.rew).reduce((n, k) => n + (S.rew[k] > 1 ? 2 : 1), S.more.length) > 3 ? ' mny' : ''}">${hid ? `<span class="g"><b>−${V.DISC[x.lvl]}</b>${ic('compass')}</span>${x.idol ? '<span class="gift">' + effHTML(V.IDOL[x.idol].gift) + '</span>' : ''}` : (S.use ? '<span class="g"><b>−1</b>' + ic('card', 'card') + '</span>' : '') + siteGoods(S.rew, S.more.length) + moreHTML(S)}</span></span></button>`;
}
// ---------------------------------------------------------------- render
function render() {
  if (!G) return; UI.mv = []; const L = legal(), q = G.q && myTurn() ? G.q : null, me = G.p[UI.view], B = document.body.classList;
  if (UI.sel && (!myTurn() || UI.sel.at !== turnKey())) { UI.sel = null; }
  B.toggle('stall-open', !!UI.stall); B.toggle('vg-mine', myTurn());
  drawChart();
  const S = UI.sel || {}, RC = reach();
  $('#barstat').innerHTML = G.phase === 'over' ? (phone() ? G.rounds : 'The end') : `<span class="rw">Round </span>${G.round}<span class="ofw"> of ${G.rounds}</span>` + campToday(); if (fgOn() && G.phase !== 'over') stBar(); else document.body.classList.remove('fgbar');
  renderScores();
  const gS = {}, gR = {}, sS = {}, sR = {}; L.forEach(m => { if (m.s != null && m.t !== 'ans') gS[siteOfRef(m.s)] = 1; if (m.t === 'buy') gR[m.r] = 1; if (q && m.v != null) { if (SITEQ[q.h]) gS[siteOfRef(m.v)] = 1; if (q.h === 'buy' || ROWQ[q.h]) gR[m.v] = 1; } });
  Object.keys(RC.by).forEach(k => { const n = +k.slice(1); if (k[0] === 's' || k[0] === 'b') sS[n] = 1; if (k[0] === 'r') sR[n] = 1; });
  $('#map').innerHTML = (!phone() ? '' : [2, 1].map(l => G.sites.some(x => x.lvl === l && !x.tile) ? `<span class="reg" style="top:${l > 1 ? 22 : 64}%">${l > 1 ? 'deep ruin' : 'ruin'} ${price({ compass: V.DISC[l] })}${l > 1 && G.sites.some(x => x.lvl > 1 && x.idol && x.idol2) ? ', 2 idols' : ''}</span>` : '').join('')) + G.sites.map((x, i) => siteHTML(x, i, { glow: gS[i], soft: sS[i], sel: S.k === 'site' && S.x === i, ghost: S.k === 'site' && S.x === i && S.go && x.occ === -1 })).join('');
  renderClimb(L, me, S, RC);
  $('#row').innerHTML = G.row.map((id, r) => id ? cardHTML(id, { a: 'row', r, glow: gR[r], sel: S.k === 'row' && S.x === r, tag: stS() && VG.ST.lanes(G).indexOf(r) >= 0 ? 'Convoy' : '', cls: (UI.rung['m' + r] ? 'rung ' : '') + (sR[r] ? 'soft' : '') }) : '<span class="cd none">Sold out</span>').join('');
  { const sh = $('#shore'), to = sideways() ? $('#dock') : $('#chart'); if (sh.parentNode !== to) to.insertBefore(sh, sideways() ? $('#hand') : null); const pw = $('#passw'), at = phone() ? sh : $('#sayr'); if (pw.parentNode !== at) at.appendChild(pw); }
  $('#stallB').classList.toggle('rung', Object.keys(UI.rung).some(k => k[0] === 'm')); $('#stallB').classList.toggle('glow', myTurn() && Object.keys(gR).length + Object.keys(sR).length > 0);
  renderMat(L, q, me, S, RC); renderSay(L, q, me); renderAim(S); renderGoals(S); renderQ(q);
  if (UI.sel) { openSlip(); slipOrder(); } else closeSlip();
}
// the climb: stones, bridges, who stands where; the extra for the first lies on its stone
function renderClimb(L, me, S, RC) {
  const nx = {}, sf = {}, tb = $('#track'), w = tb.clientWidth || 90; ['g', 'n'].forEach(k => VG.steps(G, UI.view, k).forEach(z => { const id = z.r + '.' + z.to; if (RC.now[k + z.n]) nx[id] = 1; else if (RC.by[k + z.n]) sf[id] = 1; })); L.forEach(m => { if (m.t === 'temple') nx[typeof m.k === 'string' ? m.k : TOP() + '.0'] = 1; }); if (L.some(m => m.t === 'beat' && m.s === 't')) nx[G.tg.r + '.0'] = 1; if (stS()) L.forEach(m => { if (m.t === 'beat' && String(m.s)[0] === 'b') { const b = stS().bars[+m.s.slice(1)]; nx[b.r + '.' + (b.n || 0)] = 1; } if (m.t === 'gate') nx[VG.ST.gateAt(G, UI.view) - 1 + '.0'] = 1; });
  const T9 = TOP(), sn = VG.snake(G);
  let h = ''; for (let r = 0; r <= T9; r++) V.bd(G).TRACK[r].sp.forEach((z, n) => {
    const cost = () => Object.keys(z.c).map(k => `<span class="g">${z.c[k] > 1 ? '<b>' + z.c[k] + '</b>' : ''}${ic(k)}</span>`).concat((z.tr || []).map(k => ic(k)), z.use ? ic('card', 'a card from your hand') : [], z.gx ? ic('guard', 'turn down a guardian gift') : [], z.xa ? '<b>−</b>' + ic('card', 'an artifact, for good') : []).join(''), tight = stonesOf(r) < V.bd(G).TRACK[r].sp.length;
    if (z.same != null) { if (!phone()) { const a = stoneAt(r, z.same); h += `<span class="br" style="left:${z.lx || a[0] + 26}%;top:${a[1] + 4.6}%">${cost()}</span>`.replace('class="br"', `class="br${cov5(r, n) ? ' cov' : ''}"`); } return; }
    const at = stoneAt(r, n), id = r + '.' + n, pool = G.pool && (G.pool[r] || G.pool[id]), t = pool ? (pool.length && !V.bd(G).secret ? pool[0] : null) : G.tiles[id], gt = G.tg && G.tg.r === r && !G.tg.done, art = z.k === 'g' && G.mart, mk = G.p.map((p, i) => (p.glass === r && (p.gs === n || r === T9) ? `<i class="mk mg" data-p="${i}">${PIC.glass(HEX[i])}</i>` : '') + (p.note === r && p.ns === n ? `<i class="mk nb" data-p="${i}">${PIC.note(HEX[i])}</i>` : '')).join('') + (G.rival && G.rival.row === r && (G.rival.rs === n || r === T9) ? `<i class="mk mg">${PIC.glass(GREY)}</i>` : '') + (G.rival && G.rival.fierce && G.rival.note === r && G.rival.ns === n ? `<i class="mk nb">${PIC.note(GREY)}</i>` : '') + storyMk(r, n) + marks7(r, n), s5 = storyStep(r, n);
    h += `<span class="st${r === T9 ? ' top' : r === 0 ? ' base' : ''}${s5 ? s5.cls : gt ? ' tg' : art ? ' art' : ''}${nx[id] ? ' nx' : sf[id] ? ' sf' : ''}${UI.rung['r' + id] ? ' rung' : ''}" data-r="${id}" style="left:${at[0]}%;top:${at[1]}%">${r === T9 ? PIC.temple() : s5 ? s5.h : gt ? (G.tg.open ? PIC.guard(G.tg.id) : '<b class="zz">?</b>') : art ? PIC.obj(G.mart) : pool && pool.length && V.bd(G).secret ? '<span class="xt"><b>' + pool.length + '</b></span>' : sn && r === 4 && G.rescue.length ? '<span class="xt">' + PIC.help(V.HELP[G.rescue[0]].job) + '</span>' : sn && r === 7 && G.seven.length ? '<span class="xt">' + tileHTML(V.TILES[G.seven[0]]) + '</span>' : t != null ? '<span class="xt">' + tileHTML(V.TILES[t]) + '</span>' : step5(r, n, z.k) || step7(r, n)}<span class="mks">${mk}</span></span>`;
    if (r && !phone() && !z.off) h += `<span class="br${cov5(r, n) ? ' cov' : ''}" style="left:${z.lx || at[0] - (tight ? 26 : 0)}%;top:${at[1] + (r === T9 ? 7.4 : T9 > 8 ? 4.6 : 5)}%">${cost()}</span>`;
  });
  if (!phone()) for (let r = 1; r <= T9; r++) if (r !== V.bd(G).skip && !(V.bd(G).day && r === T9)) h += `<span class="lv" style="top:${stoneAt(r, 0)[1]}%"><b>${r === T9 ? templeVP() : V.bd(G).GLASS_VP[r]}</b></span>`;
  tb.innerHTML = h + storyBand() + (V.bd(G).x7 ? side7(L) : ''); tb.className = (Object.keys(nx).length ? 'glow' : Object.keys(sf).length ? 'soft' : '') + (S.k === 'track' ? ' sel' : '');
}
const tileHTML = o => o[0].better ? `<span class="g up"><b>↑</b>${ic('jewel', 'change a tablet into an arrowhead or an arrowhead into a jewel')}</span>` : o[0].g ? (phone() ? ic(Object.keys(o[0].g)[0]) : goods(o[0].g)) : o[0].d ? ic('card', 'draw a card') : o[0].x ? catPic('dread') : ic('help', 'wake a helper');
const templeVP = () => V.bd(G).ARRIVE[Math.min(3, G.templeOrder.length)];
const turnKey = () => G.turns + ':' + G.round + ':' + G.p[UI.view].hand.length + ':' + (G.q ? G.q.h : '');
const WHYL = { research: 'climb', temple: 'temple', idols: 'idols', guards: 'guardians', cards: 'cards', fear: 'less Dread' };
const heap = p => V.RES.reduce((a, k) => a + p.res[k], 0);
const SRC = [['research', 'glass', 'Climb'], ['temple', 'temple', 'Temple'], ['idols', 'idol', 'Idols'], ['guards', 'guard', 'Guards'], ['cards', 'card', 'Cards'], ['fear', 'dread', 'Dread']];
function sourcesOf(s) { if (s === -2) { const x = VG.fierce(G.rival, 'rv-scout') ? G.rival.ni : 0; return { research: VG.rivalScore(G) - G.rival.vp - x, temple: 0, idols: x, guards: 0, cards: G.rival.vp, fear: 0 }; } const z = Object.assign({}, VG.score(G, s)); z.idols += z.slots; return z; }
function table() {   // every player with points and the reason of the leader
  const P = G.p.map((p, i) => ({ i, sc: sourcesOf(i), n: VG.score(G, i).total })).concat(G.rival ? [{ i: -2, sc: sourcesOf(-2), n: VG.rivalScore(G) }] : []);
  const top = P.slice().sort((a, b) => b.n - a.n), lead = top[1] && top[0].n > top[1].n ? top[0] : null; let why = '';
  if (lead) { const o = top[1].sc, d = Object.keys(WHYL).map(k => [k, (lead.sc[k] || 0) - (o[k] || 0)]).sort((a, b) => b[1] - a[1])[0]; if (d && d[1] > 0) why = WHYL[d[0]]; }
  return { P, lead, why };
}
// the field journal: where points come from, my page beside the best rival's, the same drawing at the same place. A pencil ring marks who is ahead. A touch says what the next step costs and brings
function renderAim(S) {
  const T = table(), me = T.P.find(x => x.i === UI.view), o = T.P.filter(x => x.i !== UI.view).sort((a, b) => b.n - a.n)[0], n = v => String(v).replace('-', '−'), L = SRC, hue = o && o.i >= 0 ? HEX[o.i] : GREY;
  const cell = (z, x, y) => { const v = x.sc[z[0]], w = y ? y.sc[z[0]] : v; return `<button type="button" class="am${S.k === 'aim' && S.x === z[0] ? ' sel' : ''}${v ? '' : ' nil'}" data-a="aim" data-k="${z[0]}" aria-label="${z[2]}: you ${me.sc[z[0]]}${o ? ', ' + esc(short(o.i)) + ' ' + o.sc[z[0]] : ''} points">${catPic(z[1])}<b class="me${v > w ? ' up1' : ''}">${n(v)}</b>${x === me && o ? `<span class="you${w > v ? ' up1' : ''}" style="--c:${hue}">${n(w)}</span>` : ''}<span class="an">${z[2]}</span></button>`; };
  const page = (x, y, cls) => `<div class="jp ${cls}"><h4><span class="pw">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span>${esc(short(x.i))}</h4><div class="js">${L.map(z => cell(z, x, y)).join('')}</div></div>`;
  $('#aim').innerHTML = page(me, o, 'jm') + (o ? page(o, me, 'jr') : '');
}
// ---------------------------------------------------------------- what is worth going for: three notes on the table with the price in real tokens (solid = I have it) and what it brings.
// The situation, never a move: it says "a ruin", not which one, and all places it could be are lit
function goals(H, s) {
  const me = H.p[s], T = [], tok = (k, n) => Array.from({ length: n }, (x, i) => ({ k, ok: (k === 'idol' ? me.idols.filter(d => !d.used).length : me.res[k]) > i })), cost = c => [].concat.apply([], Object.keys(c).map(k => V.TNAME[k] ? trip([k], c) : tok(k, c[k]))), lacks = g => g.need.filter(z => !z.ok).length;
  const trip = (tr, c) => { const ok = !!VG.payPlan(H, s, tr, c.coin || 0); return tr.map(k => ({ k, ok, trip: 1 })); }, home = VG.snacks(H, s).length, out = home ? [] : [{ k: 'ex', ok: false }];
  let hid = H.sites.map((x, i) => ({ x, i })).filter(z => !z.x.tile); const lv = hid.some(z => z.x.lvl === 1) ? 1 : 2; hid = hid.filter(z => z.x.lvl === lv).map(z => Object.assign(z, { tr: trip(z.x.cost, {}) })); const can = hid.filter(z => z.tr[0].ok);
  if (hid.length) T.push({ k: 'ruin', aim: 'idols', nm: lv === 1 ? 'Ruin' : phone() ? 'Deep' : 'Deep ruin', verb: 'discover a ' + (lv === 1 ? 'ruin' : 'deep ruin'), need: tok('compass', V.DISC[lv]).concat(home ? (can[0] || hid[0]).tr : out), vp: lv === 1 ? 3 : 6, more: '<span class="mo">+ gift</span>', lit: (can.length ? can : hid).map(z => 's' + z.i) });
  const T9 = TOP(), arr = V.bd(G).ARRIVE[Math.min(3, H.templeOrder.length)], P7 = VG.posOf(H, s, 'g');
  if (P7.r < T9) { const Z = VG.steps(H, s, 'g').map(z => ({ z, need: cost(z.cost).concat(trip(z.tr, z.cost), z.use ? [{ k: 'card', ok: me.hand.length > 0, trip: 1 }] : []) })).sort((a, b) => lacks(a) - lacks(b)), r = VG.nextRow(H, 'g', P7.r), B = V.bd(G).GLASS_VP; if (Z[0]) T.push({ k: 'climb', aim: 'research', nm: 'Climb', verb: r === T9 ? 'enter the temple' : 'climb to step ' + r, need: Z[0].need, vp: (r === T9 ? arr : B[r]) - B[P7.r], more: r === T9 || V.bd(G).day ? '' : `<span class="mo">top ${arr}</span>`, lit: Z.map(q => 'r' + r + '.' + q.z.to) }); }
  else { const Z = V.bd(G).TEMPLE.map((t, k) => ({ k, t, need: cost(t.cost) })).filter(q => H.temple[q.k] > 0).sort((a, b) => lacks(a) - lacks(b) || b.t.vp - a.t.vp)[0]; if (Z) T.push({ k: 'climb', aim: 'temple', nm: 'Temple', verb: 'take a temple tile', need: Z.need, vp: Z.t.vp, more: '', lit: ['r' + T9 + '.0'] }); }
  const gd = H.sites.map((x, i) => ({ x, i })).filter(z => z.x.guard && VG.mine(z.x, s)).concat(VG.onStep(H, s) ? [{ x: { guard: H.tg.id }, i: 't' }] : [], VG.ST.refs(H, s).map(z => ({ x: { guard: VG.ST.guardAt(H, z).id }, i: siteOfRef(z) }))).map(z => { const g = V.GUARD[z.x.guard]; return { k: 'guard', aim: 'guards', id: z.x.guard, nm: phone() ? 'Guard' : 'Guardian', verb: 'beat the ' + g.name.replace(/^The /, ''), need: cost(g.cost).concat(trip(g.tr, g.cost), g.use ? [{ k: 'card', ok: me.hand.length > 0, trip: 1 }] : []), vp: V.GUARD_VP, more: '', lit: [z.i === 't' ? 'r' + H.tg.r + '.0' : typeof z.i === 'string' ? 'r6.1' : 's' + z.i] }; }).sort((a, b) => lacks(a) - lacks(b))[0];
  if (gd) T.push(gd);
  else { const R = H.row.map((id, r) => ({ id, r })).filter(z => z.id).map(z => Object.assign(z, { need: cost(VG.cardCost(z.id)) })), ok = R.filter(z => !lacks(z)), c = R.slice().sort((a, b) => lacks(a) - lacks(b) || a.need.length - b.need.length)[0]; if (c) { const P = (ok.length ? ok : [c]).map(z => V.CARDS[z.id].vp), lo = Math.min(...P), hi = Math.max(...P); T.push({ k: 'card', aim: 'cards', nm: 'Stall', verb: 'buy ' + (ok.length > 1 ? 'one of ' + ok.length + ' cards' : 'a card'), need: c.need, vp: lo === hi ? hi : lo + '–' + hi, more: '', lit: (ok.length ? ok : [c]).map(z => 'm' + z.r) }); } }
  T.forEach(g => { g.lack = lacks(g); }); return T;
}
const goalPic = g => g.k === 'ruin' ? PIC.hidden(1, 0) : g.k === 'climb' ? (g.aim === 'temple' ? PIC.temple() : PIC.glass(HEX[UI.view])) : g.k === 'guard' ? PIC.guard(g.id) : PIC.obj('crate');
const tokIc = z => z.k === 'ex' ? `<i class="ic">${PIC.pawn(HEX[UI.view])}</i>` : ic(z.k);
const needWords = g => list(Object.keys(countOf(g.need)).map(k => k === 'ex' ? 'an explorer at home' : k === 'card' ? 'a hand card' : V.TNAME[k] ? 'a ' + V.TNAME[k] : countOf(g.need)[k] + ' ' + rw(k, countOf(g.need)[k])));
const countOf = L => L.reduce((o, z) => { o[z.k] = (o[z.k] || 0) + 1; return o; }, {});
function renderGoals(S) {
  const h = $('#goals'), host = phone() ? $('#dock') : $('#chart'); if (h.parentNode !== host) { if (phone()) host.insertBefore(h, $('#mat')); else host.insertBefore(h, $('#shore')); }
  const show = !inLesson() && UI.humans.length > 0 && G.phase === 'play', L = show ? goals(G, UI.view) : [], face = !!UI.face; $('#dock').classList.toggle('points', !show || face); h.hidden = !show;
  const flip = (t, l) => `<button type="button" class="flip" data-a="flip" aria-label="${l}">${t}</button>`;
  h.innerHTML = L.map(g => { const many = g.need.filter(z => z.k === 'compass').length > 3, me = G.p[UI.view], T = many ? [`<span class="nt${me.res.compass >= 6 ? ' ok' : ''}"><b>${Math.min(6, me.res.compass)}/6</b>${ic('compass')}</span>`].concat(g.need.filter(z => z.k !== 'compass').map(z => `<span class="nt${z.ok ? ' ok' : ''}">${tokIc(z)}</span>`)) : g.need.map(z => `<span class="nt${z.ok ? ' ok' : ''}">${tokIc(z)}</span>`);
    return `<button type="button" class="goal g-${g.k}${g.lack ? '' : ' ready'}${campAim() && campAim().k === g.k ? ' today' : ''}${S.k === 'aim' && S.x === g.aim ? ' sel' : ''}" data-a="aim" data-k="${g.aim}" aria-label="${esc(`${cap1(g.verb)}: needs ${needWords(g)}. ${g.lack ? g.lack + ' missing' : 'You have it all'}. Brings ${g.vp} points.`)}"><span class="gp">${goalPic(g)}</span><span class="gt"><b class="gn">${g.nm}</b><span class="gb"><b>${g.vp}</b>${ic('star', 'points')}</span>${g.more}</span><span class="gw">${T.join('')}</span></button>`; }).join('') + (phone() && show ? flip(ic('star'), 'Show the points') : '');
  $('#aim').querySelectorAll('.flip').forEach(e => e.remove()); if (phone() && show && face) $('#aim').insertAdjacentHTML('beforeend', flip(ic('compass'), 'Show what you can go for'));
  const lit = show && myTurn() && !G.q ? L.filter(g => S.k === 'aim' ? S.x === g.aim : !UI.sel && UI.mode === 'first' && UI.acted !== G.round) : []; $$('.lit').forEach(e => e.classList.remove('lit', 'l-ruin', 'l-climb', 'l-card', 'l-guard'));
  lit.forEach(g => g.lit.forEach(k => { const e = keyEl(k); if (e) e.classList.add('lit', 'l-' + g.k); }));
  const fx = UI.sel ? null : fgNow(legal()); if (fx) fgLight(fx);
}
// after my move: one line that ties it to the aim. a = the table before my turn
function whyLine(a) {
  const s = UI.view, p = G.p[s], o = a.p[s], up = VG.score(G, s).total - VG.score(a, s).total, n = p.idols.length - o.idols.length; if (a.round !== G.round || p.passed) return null;
  if (p.guards.length > o.guards.length) return ['A guardian beaten: 5 points.', 'It cannot hurt you tonight.'];
  if (n > 0) return [n > 1 ? 'Two idols: 6 points.' : 'An idol: 3 points.', G.sites.some(x => x.guard && VG.mine(x, s)) ? 'Beat its guardian for 5 more.' : ''];
  if (p.temple.length > o.temple.length) return ['A temple tile: ' + pts(p.temple[p.temple.length - 1]) + '.', ''];
  if (p.glass > o.glass) return p.glass === TOP() ? ['You are in the temple.', 'Every tile you take there is points.'] : ['Step ' + p.glass + ' of ' + TOP() + '.', 'The temple at the top gives ' + templeVP() + ' points.'];
  if (p.helpers.length > o.helpers.length) return ['A helper joins you.', 'Free work, once every round.'];
  if (p.note > o.note) return ['The notebook is on step ' + p.note + '.', up > 0 ? 'That is ' + pts(up) + ' more.' : ''];
  const own = q => q.deck.concat(q.hand, q.play), had = own(o), nw = own(p).find(id => V.CARDS[id].cost && had.indexOf(id) < 0); if (nw) return [V.CARDS[nw].name + ': ' + pts(V.CARDS[nw].vp) + ' at the end.', 'It comes to your hand in a later round.'];
  const A = goals(a, s), gain = V.RES.filter(k => p.res[k] > o.res[k]), near = goals(G, s).filter(g => { const b = A.find(z => z.k === g.k); return (b && b.verb === g.verb && real(g) < real(b)) || (!g.lack && g.need.some(z => gain.indexOf(z.k) >= 0)); }).sort((x, y) => x.lack - y.lack || (y.k === 'guard') - (x.k === 'guard') || real(x) - real(y))[0];
  if (near) { const c = countOf(near.need.filter(z => !z.ok && z.k !== 'ex' && !z.trip)), tr = near.need.find(z => z.trip && !z.ok), hv = V.RES.filter(k => near.need.some(z => z.k === k && z.ok)).map(k => p.res[k] + ' ' + rw(k, p.res[k])), miss = Object.keys(c).map(k => c[k] + ' ' + rw(k, c[k])).concat(tr ? [tr.k === 'card' ? 'a hand card' : 'a ' + V.TNAME[tr.k]] : []); return [cap1(list(hv)) + ':', miss.length ? list(miss) + ' more and you can ' + near.verb + '.' : (near.need.some(z => z.k === 'ex') ? 'next round' : 'now') + ' you can ' + near.verb + '.']; }
  return gain.length ? ['+' + list(gain.map(k => p.res[k] - o.res[k] + ' ' + rw(k, p.res[k] - o.res[k]))) + '.', { coin: 'Coins buy cards. Two hire a Plane.', compass: 'Compasses find ruins and buy artifacts.', tablet: 'Tablets pay for the climb.', arrow: 'Arrowheads beat guardians and climb.', jewel: 'Jewels climb and buy temple tiles.' }[gain[gain.length - 1]]] : null;
}
const real = g => g.need.filter(z => !z.ok && z.k !== 'ex' && !z.trip).length;   // goods only: a card spent on a trip does not count against me
function renderScores() {
  const T = table(), a = VG.actor(G), n = T.P.length;
  $('#opp').className = 'n' + n;
  $('#opp').innerHTML = T.P.map(x => { const ld = T.lead === x, p = x.i >= 0 && G.p[x.i], out = p && p.passed, sub = out ? 'passed' : ld ? (T.why ? (phone() ? 'by ' : 'leads by ') + T.why : 'leads') : p ? p.ex + (p.ex === 1 ? ' explorer' : ' explorers') : 'crew';
    return `<button type="button" class="op${a === x.i && G.phase === 'play' ? ' now' : ''}${ld ? ' lead' : ''}" data-s="${x.i}" data-a="who" aria-label="${esc(short(x.i))}: ${x.n} points, ${esc(sub)}${x.i === G.first && n > 1 && !G.rival ? ', started this round' : ''}"><span class="pwn">${PIC.pawn(x.i >= 0 ? HEX[x.i] : GREY)}</span><span class="who">${esc(short(x.i))}</span><b class="pt">${x.n}</b><small>${esc(sub)}</small>${x.i === G.first && n > 1 && !G.rival ? '<i class="fst" title="Started this round">1</i>' : ''}</button>`; }).join('');
}
function renderMat(L, q, me, S, RC) {
  const canGo = !q && L.some(m => m.t === 'dig' || m.t === 'disc'), has = (t, k) => L.some(m => m.t === t && m.k === k);
  $('#pawns').innerHTML = `<span class="camp" aria-hidden="true">${PIC.camp()}</span>` + Array.from({ length: VG.expl(me) }, (x, k) => k).map(k => k < me.ex ? `<button type="button" class="pawn mine${canGo ? ' glow' : ''}" data-a="pawn" aria-label="Your explorer. Drag it to a place">${PIC.pawn(HEX[UI.view])}</button>` : `<span class="pawn gone" aria-label="This explorer is out">${PIC.steps()}</span>`).join('');
  $('#myres').innerHTML = V.RES.map(k => { const up = (RC.max[k] || 0) > me.res[k] ? RC.max[k] : 0; return `<button type="button" class="rc" data-a="res" data-k="${k}" aria-label="${me.res[k]} ${rw(k, me.res[k])}${up ? ', up to ' + up + ' this turn' : ''}"><span class="bowl">${PIC.heap(k, me.res[k])}</span><b data-rn="${k}">${me.res[k]}</b></button>`; }).join('');
  $('#deck').innerHTML = `<button type="button" class="pile" data-a="deck" aria-label="Your deck: ${me.deck.length} cards"><i></i><b>${me.deck.length}</b></button>`;
  { const used = me.idols.filter(d => d.used), at = i => me.lead ? used.find(d => d.sl === i) : used[i]; $('#shr').innerHTML = '<button type="button" class="shrs" data-a="shr" aria-label="Your shrines">' + VG.slotsOf(me).map((z, i) => `<span class="nic${z.blue ? ' blue' : ''}">${at(i) ? PIC.idol(at(i).id) : `<b>${z.v}</b>${ic('star', 'points')}`}</span>`).join('') + '</button>'; }
  $('#extra').innerHTML = storyChip(L) + mateChip(L) + darkChip(me) + wantChip() + leadChip(me, L) + find5(me, L) + me.trav.map(t => `<span class="fnd tv" aria-label="${V.TNAME[t]} ready">${ic(t)}</span>`).join('') + me.helpers.map((h, k) => `<button type="button" class="fnd hp${h.used ? ' used' : ''}${has('asst', k) ? ' glow' : ''}" data-a="help" data-k="${k}" aria-label="${esc(helpName(h.id))}${h.gold ? ', gold' : ''}${h.used ? ', rests until next round' : ', ready'}">${PIC.help(V.HELP[h.id].job, h.gold)}</button>`).join('')
    + me.idols.map((d, k) => d.used ? '' : `<button type="button" class="fnd${has('idol', k) ? ' glow' : ''}" data-a="idol" data-k="${k}" aria-label="${esc(V.IDOL[d.id].name)}, not in a shrine yet">${PIC.idol(d.id)}</button>`).join('') + me.guards.map((d, k) => d.used ? '' : `<button type="button" class="fnd${has('boon', k) ? ' glow' : ''}" data-a="guard" data-k="${k}" aria-label="${esc(V.GUARD[d.id].name)}, beaten, gift ready">${PIC.guard(d.id)}</button>`).join('');
  { const n = $('#extra').children.length; $('#extra').classList.toggle('lots', n > 3); $('#extra').classList.toggle('heaps', n > 8); }
  const play = {}, pay = UI.sel && UI.sel.pay || []; L.forEach(m => { if (m.t === 'play') play[m.i] = 1; if (q && q.h === 'use' && m.v != null) play[m.v] = 1; });
  const h = $('#hand'), sl = slotsOf(me.hand), N = Math.max(5, ...sl.map(x => x + 1)); h.style.setProperty('--n', N); h.classList.toggle('many', N > 5);
  h.innerHTML = (me.hand.length ? Array.from({ length: N }, (x, i) => sl.indexOf(i) < 0 ? `<i class="slot" style="--d:${i - (N - 1) / 2}"></i>` : '').join('') : '') + (me.hand.length ? me.hand.map((id, i) => cardHTML(id, { a: 'hand', i, wild: me.wild, glow: play[i], sel: S.k === 'hand' && S.x === i, cls: pay.indexOf(i) >= 0 ? 'paying' : '', tag: UI.fresh && UI.fresh.indexOf(id) >= 0 ? 'New' : pay.indexOf(i) >= 0 ? 'Pays' : '' }).replace('<button', `<button style="--d:${sl[i] - (N - 1) / 2}"`)).join('') : '<span class="empty">Your hand is empty.' + (G.round < G.rounds ? ' You draw 5 cards next round.' : '') + '</span>');
}
// a card keeps its place in the fan for the whole round; a gap stays open until a new card fills it
function slotsOf(hand) {
  const P = UI.slots, key = G.round + ':' + UI.view, lost = UI.lost || []; UI.lost = null; if (!P || P.key !== key) { UI.slots = { key, ids: hand.slice(), at: hand.map((x, i) => i) }; return UI.slots.at; }
  const pool = P.ids.map((id, i) => ({ id, at: P.at[i], l: lost.indexOf(i) >= 0 })).sort((a, b) => a.l - b.l || a.at - b.at), at = hand.map(id => { const j = pool.findIndex(z => z.id === id); return j < 0 ? null : pool.splice(j, 1)[0].at; });
  at.forEach((a, i) => { if (a == null) { let f = 0; while (at.indexOf(f) >= 0) f++; at[i] = f; } }); UI.slots = { key, ids: hand.slice(), at }; return at;
}
function setHeap(k, n) { const b = $(`[data-rn="${k}"]`); if (!b) return; b.textContent = n; b.previousElementSibling.innerHTML = PIC.heap(k, n); }   // the bowl and its number change together
function tell(s) { $('#dock').classList.toggle('tell', s != null); $('#sayp').innerHTML = s == null ? (UI.got || []).slice(-2).map(z => `<button type="button" class="gotc" data-a="gotcard" data-id="${z.id}" style="--c:${z.s >= 0 ? HEX[z.s] : GREY}" aria-label="${esc(short(z.s))} bought ${esc(V.CARDS[z.id].name)}">${PIC.obj(z.id)}</button>`).join('') : PIC.pawn(s === -2 ? GREY : HEX[s]); }   // a move being played: the line fills the ideas' room, with the pawn of who moves
function say(t, sub) { $('#prompt').innerHTML = `<b>${esc(t)}</b>${sub ? ` <span>${esc(sub)}</span>` : ''}`; }
const GOODW = { coin: 'coin', compass: 'compass', tablet: 'tablet', arrowhead: 'arrow', jewel: 'jewel', idol: 'idol', card: 'card', helper: 'help', point: 'star' };
const tokens = t => esc(t).replace(/([+−]\d+) (coin|compass|tablet|arrowhead|jewel|idol|card|helper|point)(?:e?s)?,?/g, (a, n, w) => `<span class="g"><b>${n}</b>${ic(GOODW[w], w)}</span>`);   // the resting line says gains with the pieces themselves
function situation(L, me) {   // one line about the table, never which button to press
  const gi = G.sites.findIndex(x => x.guard && VG.mine(x, UI.view)); const d = UI.humans.length > 1 && UI.said && UI.said[UI.humans.find(h => h !== UI.view)]; if (d && d.r === G.round && d.t.length) return d.t.join(' '); if (UI.tip) return UI.tip; if (UI.lastR) return UI.lastR;
  if (gi >= 0) return V.GUARD[G.sites[gi].guard].name + ' stands beside your explorer.'; const main = L.filter(m => !m.free && m.t !== 'pass').length; if (!me.ex && me.hand.length < 2) return 'Your explorers are out. Spend what you have, then pass.'; return main < 3 ? 'Not much left this round. Goods stay with you.' : 'Any free actions, then one main action.';
}
const forWho = t => UI.humans.length > 1 && t ? who(UI.view) + ': ' + t.charAt(0).toLowerCase() + t.slice(1) : t;   // two or more on one screen: the line names the player
// the order: what I do now, naming only what glows. What the rival did stands beside it, small (#note)
function order(L) {
  const by = Object.keys(reach().by), can = (T, re) => L.some(m => T.indexOf(m.t) >= 0) || by.some(k => re.test(k)), open = !phone() || UI.stall, N = [];
  if (can(['dig', 'disc', 'beat'], /^[sb]/)) N.push('place'); if (can(['res', 'temple'], /^[gnt]/)) N.push('step'); if (L.some(m => m.t === 'play') || (open && can(['buy'], /^r/))) N.push('card'); const px = !N.length && $('#extra .glow'); if (!N.length && open && phone()) return 'Nothing to buy now. Close the stall.'; if (px) return `Touch the glowing ${{ idol: 'idol', guard: 'guardian gift', help: 'helper' }[px.dataset.a] || 'piece'}${phone() ? ' beside Stall' : ' on the beach'}, or pass.`;
  const shop = !open && can(['buy'], /^r/), w = N.length ? 'Touch a glowing ' + (N.length > 1 ? N.slice(0, -1).join(', ') + ' or ' + N[N.length - 1] : N[0]) : '';
  return !w ? shop ? 'Open the stall, or pass.' : 'Nothing glows. Pass this round.' : L.some(m => !m.free && m.t !== 'pass') || by.length ? w + '.' : w + ', or pass.';
}
function slipOrder() {   // a slip is open: the order names its button
  if (!UI.sel || !myTurn() || inLesson() || $('#slip').hidden) return; const B = $$('#slip .go').filter(e => !e.disabled), t = B.length === 1 ? B[0].firstChild.textContent.trim() : '';
  say(UI.sel.k === 'pass' ? 'Pass now, or touch something else.' : B.length > 1 ? 'Press a red button, or touch something else.' : t ? `Press ${t.length < 20 ? '“' + t + '”' : 'the red button'}, or touch something else.` : $('#slip .pickb,#slip .gift:not([disabled])') ? 'Pick one in the note.' : G.q ? 'Not this one. Touch one that glows.' : /glow/.test(order(legal())) ? 'Not now. Touch something that glows.' : 'Not now. Touch something else, or pass.');
}
function renderSay(L, q, me) {
  const over = G.phase === 'over', mine = myTurn(), ps = L.find(m => m.t === 'pass'); let acts = ''; $('#note').textContent = '';
  $('#dock').classList.toggle('mine', mine && !over); const ac = VG.actor(G); tell(mine || over ? null : UI.showing != null ? UI.showing : ac === -1 ? UI.view : ac);
  if (over) { say('The expedition is over.'); acts = '<button type="button" class="btn go" data-a="showres">See the result</button>'; }
  else if (q) say(forWho({ ...say5, pick8: q.d.say, xrow: 'Pick the card of the stall that goes.', ready: 'Pick the gift that is ready again.', tired: 'Pick the gift you turn down.', aid: 'Drop up to two, or keep one.', order: 'Which card comes next?', bor: 'Pick the item you use.', pair: 'Keep one of the two.', give: 'Which artifact leaves your shelf?', take: 'Pick the one that takes its place.', gift: 'Pick the place with the gift.', exile: 'Drop one card for good.', or: q.d.why === 'mix' ? 'How do you pay?' : q.d.two ? 'Pick two, one after the other.' : 'Choose one.', use: 'Use up one card from your hand.', rescue: 'A lost explorer. Who joins you?', look: 'Your own deck. Keep one.', back: 'One may go back on top.', dug: 'Any dropped item, for nothing.', buy: q.d.o >= 9 ? 'Pick a card from the stall. It costs nothing.' : 'Pick a card from the stall. It is cheaper now.', site: q.d.tw ? 'Pick a camp. The trip is free and you get its goods twice.' : 'Pick a free place. This trip costs nothing.', go: 'Pick a glowing place. ' + (q.d.go || []).map(t => V.TNAME[t]).join(' and ') + ' paid' + (q.d.cp ? ', a discovery costs ' + q.d.cp + ' compasses less.' : '.'), own: 'Pick your place to use again.', gfrom: 'Pick the guardian you send off.', gto: 'Pick where it goes. You get the goods there.', home: 'Pick the explorer who comes home.', keep: 'You pass. Which cards do you keep?', mate: 'Which helper leaves?', swap: 'Who comes instead?', from: 'Pick the explorer who moves on.', to: 'Pick where your explorer goes.', act: 'Pick a ' + (q.d.l > 1 ? 'known deep ruin' : q.d.l ? 'known ruin' + (q.d.row ? ' in a row where you stand' : q.d.un ? ' where nobody stands' : '') : q.d.oc ? 'camp where somebody stands' : q.d.un ? 'camp where nobody stands' : 'camp') + '. You get its goods.', beat: 'Pick the guardian you beat.', step: 'Pick a step.', hire: 'Pick your new helper.', skill: 'Whose skill do you use?', up: 'Who gets trained to gold?', wake: 'Who is ready again?', tile: q.d.key ? 'Pick one extra.' : 'You are in the temple. Pick an extra.' }[q.h] || 'Choose.', q.h === 'enc' ? once('enc', 'New: an encounter. A small card with two gifts.') : ''));
  else if (mine) {
    const fx = fgNow(L); say(inLesson() ? 'Your turn.' : forWho(order(L))); const t = situation(L, me); const n = $('#note'), P = t.replace(/: \+/g, ' +').split(/\. (?=[A-Z])/); n.innerHTML = t !== UI.lastR ? esc(t) : tokens(phone() ? P.join('; ') : t);
    while (phone() && t === UI.lastR && P.length > 1 && n.scrollHeight > n.clientHeight + 3) { P.pop(); n.innerHTML = tokens(P.join('; ') + ' …'); }   // two lines: whole items only, Show again plays the rest
    if (fx) fgSay(fx); if (fx && UI.sel && !movesFor(UI.sel.k, UI.sel.x).some(m => fgKind(m) === fx.k)) n.textContent = ''; stTip(L, fx); if (fx && fx.k === 'pass' && !phone()) n.textContent = ''; else if (UI.shrT) n.textContent = UI.shrT;   // the long pass line needs the room
    if (canUndo()) acts += `<button type="button" class="btn sq" data-a="undo" aria-label="Take my last move back" title="Take back">${SYM('undo')}</button>`;
    if (UI.seen.length && !inLesson() && !(canUndo() && innerWidth < 1700)) acts += `<button type="button" class="btn sq" data-a="replay" aria-label="Show the rival's turn again" title="Show again">${SYM('again')}</button>`;
    if (!inLesson()) acts += `<button type="button" class="btn sq" data-a="hint" aria-label="A plan for this round" title="A plan for this round">${SYM('bulb')}</button>`;
    if (fgOn()) acts += `<button type="button" class="btn fgq${innerWidth < 1700 ? ' sq' : ''}" data-a="fgturn" aria-label="What can I do on my turn?" title="What can I do on my turn?">${innerWidth < 1700 ? '?' : 'What can I do?'}</button>`;
  } else if (UI.busy && G.p[UI.view].passed && !inLesson()) acts = '<button type="button" class="btn" data-a="skip">Skip to my turn</button>';
  $('#pacts').innerHTML = acts;
  $('#passw').innerHTML = q && (SITEQ[q.h] || (q.h === 'buy' && !shelfAsk(q)) || q.h === 'use' || ROWQ[q.h]) ? (q.d.top && q.d.shut ? '<button type="button" class="btn alt" data-a="qtop">Stack card</button>' : '') + (L.some(m => m.v === null) ? mvBtn({ t: 'ans', v: null }, 'No thanks', 'alt') : '') : mine && !q && ps ? '<button type="button" class="btn alt pass" id="passbtn" data-a="pass">Pass</button>' : '';
}
