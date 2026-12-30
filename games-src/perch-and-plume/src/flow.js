// ===================== flow.js: a move is played on the table step by step. The engine tells its steps (G.fx), each with the table as it lies after
// it (e.s); here every step is shown: the cube walks, things fly from where they were to where they belong, one line says it. Then turns, undo, save. =====================
var SAVE_KEY = 'pp-save';
UI.tok = 0; UI.speed = 1;
function wait(ms) {   // a step's time; a tap ends it. After stopTimers() an old chain never goes on.
  var tok = UI.tok;
  return new Promise(function (r) {
    var t = 0, fin = function () { clearTimeout(t); if (bookOpen()) { t = setTimeout(fin, 200); UI.timers.push(t); return; } if (UI.wake === fin) UI.wake = null; if (tok === UI.tok) r(); };
    t = setTimeout(fin, ms); UI.timers.push(t); UI.wake = ms > 60 ? fin : null;
  });
}
function bookOpen() { return !!(window.GXR && GXR.isOpen()); }   // the rival waits while the rules are read
function reduced() { try { return GX.reduced(); } catch (e) { return false; } }
// ---------------- where a thing lies (its box on the screen). On the phone a thing on another page is where its page's button is.
function boxOf(q) {
  var me = q.seat === UI.view, el = null, tab = null;
  if (q.k === 'die') { el = $('.die[data-p="' + q.i + '"]'); tab = 'fdr'; } else if (q.k === 'fdr') { el = $('#fdr .tray5'); tab = 'fdr'; }
  else if (q.k === 'tray') { el = $('#pick .bird[data-i="' + q.i + '"]'); if (!seen(el)) el = $('#shop .bird[data-i="' + q.i + '"]'); tab = 'shop'; } else if (q.k === 'deck') { el = $('#pick .deck'); if (!seen(el)) el = $('#shop .deck'); tab = 'shop'; }
  else if (q.k === 'gar') { el = $('#humbig .gdn>[data-g="' + q.g + '"]'); if (!seen(el)) el = $('#garden .gdn>[data-g="' + q.g + '"]'); tab = 'garden'; }
  else if (q.k === 'mini') { el = me ? $('#mat .mini[data-h="' + q.h + '"]') : UI.rv === q.seat ? $('#rvl .rr[data-h="' + q.h + '"] .ri') : $('#rvl .rp[data-s="' + q.seat + '"]'); tab = me ? null : 'rvl'; }
  else if (q.k === 'space') { el = $('#mapbig .ms[data-i="' + q.i + '"]'); if (!seen(el)) el = $('#goals .ms[data-i="' + q.i + '"]'); tab = 'goals'; }
  else if (q.k === 'ebox') el = seen($('#ebox')) ? $('#ebox') : $('#mat .mhd[data-h="1"]');
  else if (q.k === 'place') { el = $('#goals .gr[data-r="' + q.r + '"] .gp'); tab = 'goals'; } else if (q.k === 'pad') { el = $('#pad td[data-s="' + q.seat + '"]'); tab = 'pad'; }
  else if (me) el = q.k === 'food' ? $('#foods .fp[data-f="' + q.f + '"]') : q.k === 'cell' ? cellEl(q.h, q.c) : q.k === 'heap' ? $('#heap') : q.k === 'head' ? $('#mat .mhd[data-h="' + q.h + '"] .us') : q.k === 'phead' ? $('#mat .mhl .us') : q.id ? $('#hand .bird[data-id="' + q.id + '"]') : $('#hand .bird:last-child') || $('#hand');
  else { tab = 'rvl'; if (q.seat === UI.rv) el = q.k === 'food' ? $('#rvl .fq[data-f="' + q.f + '"]') || $('#rvl .rf') : q.k === 'cell' ? $('#rvl .rb[data-h="' + q.h + '"][data-c="' + q.c + '"]') || $('#rvl .rr[data-h="' + q.h + '"]') : q.k === 'heap' ? $('#rvl .rq') : q.k === 'head' ? $('#rvl .rr[data-h="' + q.h + '"] .ri') : q.k === 'phead' ? $('#rvl .rh') : $('#rvl .rc'); else el = $('#rvl .rp[data-s="' + q.seat + '"]'); }
  if (!seen(el)) el = tab && $('#tabs [data-t="' + tab + '"]'); if (!seen(el)) return null;
  var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, el: el };
}
// things fly together; the step goes on when they have landed. m = {from, to, html, w, h, size of the thing, card: true keeps a card's shape}
function flyAll(list, ms) {
  list = list.map(function (m) { return { m: m, a: boxOf(m.from), b: boxOf(m.to) }; }).filter(function (x) { return x.a && x.b; });
  if (!list.length || UI.fast || reduced()) return wait(aMs(list.length ? 250 : 0));
  var els = [], T = aMs(ms || 620);
  list.forEach(function (x, i) {
    var m = x.m, d = document.createElement('div'), w = m.w || 40, h = m.h || w, ax = x.a.x + x.a.w / 2, ay = x.a.y + x.a.h / 2, bx = x.b.x + x.b.w / 2, by = x.b.y + x.b.h / 2, k = m.to.k === 'cell' && m.card ? Math.min(1, x.b.h / h) : m.end || 1;
    if (m.to.k === 'hand' && !m.to.id && m.to.seat === UI.view) bx = Math.min(innerWidth - w / 2, x.b.x + x.b.w + w / 2);   // it comes to lie after the last card
    d.className = 'fly' + (m.card ? ' card1' : ''); d.innerHTML = m.html; d.setAttribute('data-volatile', ''); d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'left:' + (ax - w / 2) + 'px;top:' + (ay - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'; document.body.appendChild(d); els.push(d);
    if (m.hide !== false && x.a.el && !x.a.el.closest('#tabs') && /^(die|tray|hand)$/.test(m.from.k)) x.a.el.classList.add('gone');
    var dx = bx - ax, dy = by - ay, lift = Math.min(70, 20 + Math.hypot(dx, dy) * .12);
    d.animate([{ transform: 'translate(0,0) scale(' + (m.start || 1) + ')' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - lift) + 'px) scale(' + (1 + k) * .54 + ')', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' }], { duration: Math.max(60, T - 40 * Math.min(i, 5)), delay: Math.min(60, T / 10) * Math.min(i, 5), easing: 'cubic-bezier(.35,.1,.25,1)', fill: 'both' });
  });
  return wait(T).then(function () { els.forEach(dropEl); });
}
// everything that changed place between two pictures of the table, as flights
function movesOf(A, Z, e) {
  var out = [], big = isPhone() ? 30 : 46, cw = isPhone() ? 78 : 150, ch = cw * 1.25;
  Z.pl.forEach(function (b, s) {
    var a = A.pl[s]; if (b.auto) return; var mine = s === UI.view, at = e.h != null && e.seat === s ? { k: 'cell', seat: s, h: e.h, c: e.c } : null;
    var lost = a.hand.filter(function (id) { return b.hand.indexOf(id) < 0; }), got = b.hand.filter(function (id) { return a.hand.indexOf(id) < 0; });
    var back = function (from, to) { return { from: from, to: to, html: artHTML('card-back'), card: 1, w: cw * .6, h: ch * .6 }; };
    lost.forEach(function (id) {
      var to = null; b.board.forEach(function (r, h) { r.forEach(function (x, c) { if (x.id === id) to = { k: 'cell', seat: s, h: h, c: c }; }); });
      if (to) out.push({ from: mine ? { k: 'hand', seat: s, id: id } : { k: 'hand', seat: s }, to: to, html: birdHTML(id, ''), card: 1, w: cw, h: ch }); else out.push(Object.assign(back({ k: 'hand', seat: s, id: mine ? id : null }, e.tuck && at ? at : { k: 'deck' })));
    });
    got.forEach(function (id) { var i = A.tray.indexOf(id); out.push(i >= 0 && Z.tray[i] !== id ? { from: { k: 'tray', i: i }, to: { k: 'hand', seat: s }, html: birdHTML(id, ''), card: 1, w: cw, h: ch, end: mine ? 1 : .3 } : Object.assign(back({ k: 'deck' }, { k: 'hand', seat: s }), mine ? {} : { end: .4 })); });
    PP.PURSE.forEach(function (f) {
      var n = (b.food[f] || 0) - (a.food[f] || 0), src = e.k === 'food' && e.die != null && e.seat === s && !Z.own ? { k: 'heap', seat: s } : e.k === 'food' && e.die != null && e.seat === s ? { k: 'die', i: placeOf(e.die) } : Z.feeder.length < A.feeder.length || !at ? { k: 'fdr' } : at;
      for (var i = 0; i < Math.min(4, Math.abs(n)); i++) out.push(n > 0 ? { from: src, to: { k: 'food', seat: s, f: f }, html: foodIcon(f), w: big } : { from: { k: 'food', seat: s, f: f }, to: { k: 'fdr' }, html: foodIcon(f), w: big, end: .6 });
    });
    b.board.forEach(function (r, h) { r.forEach(function (x, c) {
      var o = null; a.board.forEach(function (q) { q.forEach(function (y) { if (y.id === x.id) o = y; }); }); if (!o) return;
      var here = { k: 'cell', seat: s, h: h, c: c }, n = x.eggs - o.eggs, i;
      for (i = 0; i < Math.abs(n); i++) out.push({ from: n > 0 ? { k: 'ebox' } : here, to: n > 0 ? here : { k: 'ebox' }, html: eggIcon('', eggCol(x.id)), w: big * .8, h: big });
      if (x.cache > o.cache) out.push({ from: { k: 'fdr' }, to: here, html: foodIcon(e.f && PP.PURSE.indexOf(e.f) >= 0 ? e.f : 'any'), w: big });
      if (x.tuck > o.tuck && !lost.length) for (i = 0; i < x.tuck - o.tuck; i++) out.push(back({ k: 'deck' }, here));
    }); });
  });
  if (e.k === 'refill') Z.tray.forEach(function (id, i) { if (id && A.tray[i] !== id) out.push({ from: { k: 'deck' }, to: { k: 'tray', i: i }, html: artHTML('card-back'), card: 1, w: cw * .8, h: ch * .8 }); });
  return out;
}
function placeOf(n) { for (var i = 0, k = -1; i < 5; i++) if (UI.dice[i] && ++k === n) return i; return 0; }
// ---------------- the cube
function cubeFrom(seat) { var c = UI.cube; return c && c.seat === seat && c.c >= 0 ? { k: 'cell', seat: seat, h: c.h, c: Math.min(c.c, seat === UI.view ? 5 : 4) } : { k: 'heap', seat: seat }; }
function cubeFly(seat, to, ms) { if (window.PP3 && PP3.hop && PP3.hop(seat, to, ms || 480)) return wait(aMs(ms || 480)); $$('.qstand').forEach(function (x) { if (UI.cube && UI.cube.seat === seat) x.classList.add('gone'); }); return flyAll([{ from: cubeFrom(seat), to: to, html: cube(seat), w: isPhone() ? 26 : 44 }], ms || 480); }
function cubeTo(seat, h, c) {   // it steps left over the birds
  if (UI.cube && UI.cube.seat === seat && UI.cube.h === h && UI.cube.c === c) return Promise.resolve();
  return cubeFly(seat, { k: 'cell', seat: seat, h: h, c: c }, 420).then(function () { UI.cube = { seat: seat, h: h, c: c }; render(); });
}
function cubeHome(seat) { var q = UI.cube; if (!q || q.seat !== seat) { UI.cube = null; return Promise.resolve(); } return cubeFly(seat, { k: 'head', seat: seat, h: q.h }, 420).then(function () { UI.cube = null; render(); }); }
// ---------------- words of a step: mine in my line, the rival's on the rival's mat, a power's at its bird
function say(seat, t) { if (seat === UI.view) { UI.cap = t; UI.capB = ''; drawLine(); } else { UI.rvcap[seat] = t; var l = $('#rvline'); if (l && UI.rv === seat) l.textContent = t; } }
function slotEl(seat, h, c) { return seat === UI.view ? $('#mat .pc[data-h="' + h + '"][data-c="' + c + '"]') : UI.rv === seat ? $('#rvl .rb[data-h="' + h + '"][data-c="' + c + '"]') : null; }
function powerSay(e) {
  var t = e.txt || '';
  if (e.faces && e.faces.length) return 'throws ' + e.faces.map(function (f) { return foodIcon(f); }).join('') + ' ' + (e.f ? 'and stores 1 ' + e.f : 'and gets nothing');
  if (e.faces2) return 'throws ' + e.faces2.map(function (f) { return foodIcon(f); }).join('') + ' ' + esc(e.txt);
  if (e.seen) return 'turns up ' + esc(B[e.seen].n) + ', ' + B[e.seen].ws + ' cm: ' + (e.tuck ? 'small enough, tucked' : 'too big');
  return esc(t.replace('cached', 'stored').replace(/^\+(\d+) (egg)$/, 'lays 1 egg here').replace(/^\+(\d+) (\w+)$/, function (_, n, f) { return PP.PURSE.indexOf(f) >= 0 ? 'takes ' + n + ' ' + f : '+' + n + ' ' + f; }).replace(/^skipped$/, 'not used'));
}
function bubble(el, html, cls) {
  $$('.pwb').forEach(dropEl); if (!seen(el) || UI.fast) return;
  var d = document.createElement('div'); d.className = 'pwb ' + (cls || ''); d.innerHTML = html; d.setAttribute('data-volatile', ''); d.setAttribute('role', 'status'); document.body.appendChild(d);
  var r = el.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, y = r.top - h - 6; if (y < 54) y = r.bottom + 6;
  d.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; d.style.top = y + 'px';
}
function show(Z, die) { UI.V = Z; syncDice(Z.feeder, die); render(); }
function bump(sel) { $$(sel).forEach(function (x) { x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); }); }
// on a phone the rival's mat is put away after its turn: my line keeps what it did until I act
function told(seat, t) { if (UI.last && UI.last.seat === seat) UI.last.sum = t; }
// ---------------- one step
function step(e, A) {
  var Z = e.s, me = e.seat === UI.view, n = e.seat == null ? '' : me ? 'You' : G.pl[e.seat].name, rest = function (ms) { return wait(aMs(ms)); };
  $$('.pwb').forEach(dropEl);
  var fly = function (ms, die) { return flyAll(movesOf(A, Z, e), ms).then(function () { show(Z, die); }); };
  switch (e.k) {
    case 'action': {
      sfx('act'); var c = Z.pl[e.seat].board[e.h].length, w = e.h === 0 ? 'take ' + e.n + ' food' : e.h === 1 ? 'lay ' + pl(e.n, 'egg') : 'take ' + pl(e.n, 'card');
      var msg = me ? 'This space gives ' + e.n + ' ' + gainWord(e.h, e.n) + '.' : n + ' uses the ' + HABN[e.h] + ' row: ' + w + '.'; say(e.seat, msg); if (!me) told(e.seat, msg); UI.cube = null;
      return cubeFly(e.seat, { k: 'cell', seat: e.seat, h: e.h, c: me ? c : Math.min(c, 4) }, 560).then(function () { UI.cube = { seat: e.seat, h: e.h, c: me ? c : Math.min(c, 4) }; show(Z); return rest(me ? 260 : 900); });
    }
    case 'xstep': return fly(520).then(function () { return rest(me ? 120 : 500); });
    case 'chainStart': say(e.seat, me ? 'Now the cube walks left over your birds.' : n + "'s birds use their powers, right to left."); return rest(me ? 350 : 700);
    case 'pwAsk': return e.seat === UI.actor && UI.cube ? cubeTo(e.seat, e.h, e.c) : null;
    case 'pw': {
      return (e.seat === UI.actor && !e.pink && !e.white && UI.cube ? cubeTo(e.seat, e.moved ? UI.cube.h : e.h, e.moved ? UI.cube.c : e.c) : Promise.resolve()).then(function () {
        var el = slotEl(e.seat, e.h, e.c), t = powerSay(e); sfx(e.pink ? 'pink' : 'chirp'); if (el) el.classList.add('firing');
        bubble(el, '<b>' + esc(B[e.id].n) + '</b> ' + t, me ? 'me' : ''); say(e.seat, B[e.id].n + (e.pink ? ' reacts: ' : ': ') + (e.txt || '').replace('cached', 'stored').replace(/!$/, '') + (/!$/.test(e.txt || '') ? '!' : '.'));
        return rest(350).then(function () { return fly(); }).then(function () { var f = slotEl(e.seat, e.h, e.c); if (f) { f.classList.add('firing'); stepFace(e, f); } return rest(me ? 800 : 1000); });
      });
    }
    case 'play': {
      sfx('play'); var pts = pl(B[e.id].p, 'point'); UI.cube = null;
      var paid = e.paid ? ', ' + pl(e.paid, 'egg') + ' paid' : ''; var put = n + (me ? ' play ' : ' plays ') + B[e.id].n + ': ' + pts + paid + '.'; say(e.seat, put); if (!me) told(e.seat, put);
      var held = !me && !isPhone() ? holdUp(e.id) : null;
      return Promise.resolve(held).then(function () { return flyAll(movesOf(A, Z, e).concat(A.pl[e.seat].spent[3] !== Z.pl[e.seat].spent[3] ? [{ from: { k: 'heap', seat: e.seat }, to: { k: 'phead', seat: e.seat }, html: cube(e.seat), w: isPhone() ? 26 : 44 }] : []), 700); })
        .then(function () { show(Z); var f = slotEl(e.seat, e.h, e.c); if (f) { f.classList.add('landed'); stepFace(e, f); } bubble(f, '+' + pts, 'pts'); bump(me ? '#mine .me0 em' : '#rvl .rp.on em'); return rest(me ? 800 : 1100); });
    }
    case 'food': sfx('act'); say(e.seat, n + (me ? ' take 1 ' : ' takes 1 ') + e.f + ' from the feeder.'); return fly(620, Z.own ? e.die : null).then(function () { bump(me ? '#foods .fp[data-f="' + e.f + '"]' : '#rvl .rf'); return rest(me ? 120 : 850); });
    case 'egg': { var b = Z.pl[e.seat].board[e.h][e.c]; sfx('egg'); say(e.seat, n + (me ? ' lay 1 egg on ' : ' lays 1 egg on ') + B[b.id].n + ': 1 point.'); return fly(560).then(function () { var f = slotEl(e.seat, e.h, e.c); if (f) stepFace(e, f); return rest(me ? 120 : 800); }); }
    case 'card': {
      var i = e.from === 'tray' && Z.own ? e.i : -1, id = i >= 0 ? A.tray[i] : null; sfx('act');
      say(e.seat, n + (me ? ' take ' : ' takes ') + (id ? B[id].n : e.from === 'fan' ? B[e.id].n : '1 card from the deck') + '.'); return fly(640).then(function () { return rest(me ? 150 : 850); });
    }
    case 'bonusTrade': say(e.seat, n + (me ? ' trade' : ' trades') + ' for one more.'); return fly(560).then(function () { return rest(me ? 100 : 900); });
    case 'refill': return flyAll(movesOf(A, Z, e), 420).then(function () { show(Z); });
    case 'roll': {
      if (!Z.own) break;   // the other group's dice
      sfx('dice'); show(Z); say(UI.actor == null ? UI.view : UI.actor, e.why ? 'All 5 dice are thrown again.' : 'The feeder is empty: all 5 dice are thrown again.');
      $$('#fdr .die').forEach(function (d, k) { d.style.animationDelay = k * 50 + 'ms'; d.classList.add('rolling'); }); return rest(900).then(function () { $$('#fdr .rolling').forEach(function (d) { d.classList.remove('rolling'); }); return rest(600); });
    }
    case 'humIn': case 'humOut': { var g0 = { k: 'gar', g: e.g }, m0 = { k: 'mini', seat: e.seat, h: e.h }, inn = e.k === 'humIn', hw = isPhone() ? 40 : 84; sfx('chirp'); say(e.seat, n + (me ? (inn ? ' attract ' : ' return ') : inn ? ' attracts ' : ' returns ') + B[e.id].n + (inn ? ': it ' + GIFT[B[e.id].ben] : '') + '.');
      return flyAll([{ from: inn ? g0 : m0, to: inn ? m0 : g0, html: miniHTML(e.id, ''), w: hw, h: hw * 1.25 }], 620).then(function () { show(Z); return rest(me ? 350 : 800); }); }
    case 'step': show(Z); sfx('goal'); say(e.seat, (me ? 'Your ' : n + "'s ") + e.g + ' token goes up to ' + PP.TRKPTS[e.n] + '.'); if (me) bump('.trk .tl[data-k="' + e.g + '"] .tok'); return rest(me ? 500 : 700);
    case 'moved': show(Z); say(e.seat, B[e.id].n + ' moves to the ' + HABN[e.h] + '.'); UI.cube = { seat: e.seat, h: e.h, c: e.c }; render(); return rest(700);
    case 'mark': if (e.i < 0) { show(Z); say(e.seat, n + (me ? ' keep' : ' keeps') + ' the token for new dice or new birds.'); return rest(900); }
      sfx('play'); return flyAll([{ from: { k: 'heap', seat: e.seat }, to: { k: 'space', i: e.i }, html: tokenSVG(e.seat), w: isPhone() ? 28 : 44 }], 560).then(function () { show(Z); say(e.seat, n + (me ? ' put' : ' puts') + ' a token on the map.'); bump('.pmap .ms[data-i="' + e.i + '"]'); return rest(me ? 450 : 900); });
    case 'left': say(e.seat, B[e.id].n + ' moves away.'); return flyAll(e.to >= 0 ? [{ from: { k: 'cell', seat: e.seat, h: e.h, c: e.c }, to: { k: 'cell', seat: e.to, h: e.th, c: Math.max(0, Z.pl[e.to].board[e.th].length - 1) }, html: birdHTML(e.id, ''), card: 1, w: 120, h: 150 }] : [], 760).then(function () { show(Z); return rest(700); });
    case 'goal': return goalStep(e, A);
    case 'round': return roundStep(e, A);
    case 'auto': say(e.seat, cap1(e.txt) + '.'); show(Z); if (!e.solo) return rest(1700);
      showSoloCard(e.solo); return rest(2600).then(function () { $$('#flockcard').forEach(dropEl); });
  }
  show(Z); return null;
}
function holdUp(id) {   // the rival holds the bird up over the rival's own mat, for all to see
  var r = $('#rvl').getBoundingClientRect(), d = document.createElement('div'), h = r.height, w = Math.min(h * .95, r.width * .5); if (!r.width) return null;
  d.className = 'fly card1 held'; d.setAttribute('data-volatile', ''); d.innerHTML = birdHTML(id, ''); d.style.cssText = 'left:' + (r.left + r.width * .52) + 'px;top:' + r.top + 'px;width:' + w + 'px;height:' + h + 'px'; document.body.appendChild(d);
  return wait(aMs(1700)).then(function () { dropEl(d); });
}
// the round's goal is counted on the goal board: who has how many, a cube on the place, then the points
function goalStep(e, A) {
  var res = e.res, cnt = res.cnt.map(function (v, i) { return whoIs(i) + ' ' + v; }).join(', '); UI.need = 'goals'; UI.counting = true; sfx('goal'); render();
  var row = $('#goals .gr[data-r="' + e.r + '"]'); if (row) row.classList.add('count');
  var none = PP.GOL[res.gid].test.t === 'none'; UI.capB = ''; UI.cap = 'Round ' + (e.r + 1) + ' is over. ' + (none ? 'No goal: the cubes come home.' : PP.GOL[res.gid].n + ': ' + cnt + '.' + (!G.pair && res.pts.some(function (v, i) { return v > 0 && res.cnt.filter(function (c) { return c === res.cnt[i]; }).length > 1; }) ? ' Tie: points shared.' : '')); if (G.pair && isPhone()) UI.mapUp = false; drawLine();
  return wait(aMs(2200)).then(function () {
    return flyAll(res.pts.map(function (v, i) { return i; }).filter(function (i) { return res.pts[i] > 0 && G.goalSide !== 'blue'; }).map(function (i) { return { from: { k: 'phead', seat: i }, to: { k: 'place', r: e.r }, html: cube(i), w: 40 }; }), 700);
  }).then(function () {
    show(e.s); var row2 = $('#goals .gr[data-r="' + e.r + '"]'); if (row2) row2.classList.add('count');
    UI.capB = ''; UI.cap = none ? 'Every later round has 1 more turn.' : 'Goal points: ' + res.pts.map(function (v, i) { return whoIs(i) + ' +' + v; }).join(', ') + '. A cube marks the place.'; drawLine(); bump('#pad tr[data-k="goals"]'); bump('#mine .me0 em');
    return wait(aMs(2400));
  });
}
function roundStep(e, A) {   // the other cubes come home, one fewer than before; new birds are laid out
  var f = [], n = G.cubes[e.r]; UI.counting = false;
  A.pl.forEach(function (p, s) { if (!p.auto) p.spent.forEach(function (k, h) { for (var i = 0; i < Math.min(k, 4); i++) f.push({ from: h === 3 ? { k: 'phead', seat: s } : { k: 'head', seat: s, h: h }, to: { k: 'heap', seat: s }, html: cube(s), w: isPhone() ? 24 : 38 }); }); });
  UI.capB = ''; UI.cap = 'Round ' + (e.r + 1) + ': the cubes come back' + (PP.GOL[G.goals[e.r - 1]] && PP.GOL[G.goals[e.r - 1]].test.t === 'none' ? '' : ', one stays on the goal') + '. You have ' + n + ' turns.'; drawLine(); sfx('goal');
  return flyAll(f, 900).then(function () { show(e.s); bump('#heap'); return wait(aMs(2000)); }).then(function () { UI.need = null; });
}
// ---------------- play the steps of one move in order
function playSteps(list, A, seat, ended) {
  var at = A, home = !ended, chain = Promise.resolve(); UI.actor = seat;
  if (UI.fast) { UI.cube = null; return wait(0); }
  list.forEach(function (e) {
    chain = chain.then(function () { if (!home && (/^(refill|goal|round|over)$/.test(e.k) || e.pink)) { home = true; $$('.pwb').forEach(dropEl); return cubeHome(seat); } })
      .then(function () { return step(e, at); }).then(function () { at = e.s; UI.V = e.s; });
  });
  return chain.then(function () { if (!home) return cubeHome(seat); }).then(function () { $$('.pwb').forEach(dropEl); });
}
function human(m) { UI.sel = null; if (m.t !== 'egg') UI.eggAll = false; apply(m, UI.view); }
function apply(m, s) {
  var A = snap(G), hum = isHuman(s), turn = G.turn, rng = G.rng, dk = G.deck.length, bk = G.bdeck.length, was = hum && G.phase === 'play' ? JSON.stringify({ G: G, ord: UI.ord, cube: UI.cube, dice: UI.dice }) : null;
  PP.setWatch(UI.fast || A.phase === 'setup' ? null : snap);
  var r; try { r = PP.performMove(G, m, s); } finally { PP.setWatch(null); }
  if (!r.ok) { toast('Not allowed: ' + r.err); render(); return false; }
  var fx = G.fx.slice(), ended = G.turn !== turn || G.phase === 'over'; G.fx = [];
  if (hum) { if (was && G.rng === rng && G.deck.length === dk && G.bdeck.length === bk) UI.undo.push(was); else UI.undo = []; }   // what was hidden is seen, or dice are thrown: no way back
  UI.mover = s; UI.sel = null; $$('.tip').forEach(dropEl);
  if (A.phase === 'setup') { UI.cube = null; save(); render(); pump(); return true; }
  if (!hum && UI.last && UI.last.seat === s) UI.last.parts.push({ A: A, fx: fx, ended: ended });
  UI.busy = true; UI.V = UI.fast ? null : A; save(); render();
  playSteps(fx, A, s, ended).then(function () { UI.V = null; UI.busy = false; UI.cap = null; UI.need = null; UI.counting = false; if (ended) UI.cube = null; render(); pump(); });
  return true;
}
function undoMove() {
  if (!UI.undo.length || UI.busy && !UI.handing) return;
  var w = JSON.parse(UI.undo.pop()); UI.tok++; UI.wake = null; UI.timers.forEach(clearTimeout); UI.timers = []; $$('.fly,.pwb').forEach(dropEl);
  G = w.G; UI.ord = w.ord; UI.cube = w.cube; UI.dice = w.dice; UI.V = null; UI.busy = false; UI.handing = false; UI.cap = null; UI.sel = null; UI.eggAll = false; UI.turnKey = G.turn; save(); render(); pump();
}
// "Show again": the rival's last turn once more, on the rival's mat; nothing changes by it
function replayRival() {
  var L = UI.last; if (!L || UI.busy || !L.parts.length) return; var cap = UI.rvcap[L.seat];
  UI.busy = true; UI.rvOn = true; UI.sel = null; UI.rv = L.seat; UI.mark = {}; UI.cube = null; UI.dice = [];
  L.parts.reduce(function (ch, p) { return ch.then(function () { show(p.A); return playSteps(p.fx.filter(function (e) { return !/^(goal|round|over)$/.test(e.k); }), p.A, L.seat, p.ended); }); }, wait(aMs(200)))
    .then(function () { UI.V = null; UI.busy = false; UI.rvOn = false; UI.cap = null; UI.cube = null; UI.dice = []; UI.rvcap[L.seat] = cap; render(); });
}

// ---------------- turns
function autoStep(s) {   // a step without a choice plays itself; powers I switched off in the Menu are passed by
  var Q = G.q; if (!Q || Q.seat !== s || humans().length !== 1) return null;
  if (Q.h === 'pwMay' && Q.d.good && !askOpt() && !(PPX.K[Q.d.k] && (PPX.K[Q.d.k].cost || PPX.K[Q.d.k].shared))) return { t: 'use' };
  if (!askOpt() && Q.h === 'renew') return { t: 'skip' };
  if (!askOpt() && /^(pwTuck|pwTrade|bonus)$/.test(Q.h)) return Q.h === 'bonus' ? { t: 'bonus', yes: false } : { t: 'skip' };
  if (Q.h === 'egg' && UI.mode !== 'first') { var mv = PP.validMoves(G, s).filter(function (m) { return m.t !== 'done'; }); if (mv.length === 1) return mv[0]; }
  return null;
}
function askOpt() { try { return localStorage.getItem('pp-askopt') !== '0'; } catch (e) { return true; } }
function setAsk(v) { try { localStorage.setItem('pp-askopt', v ? '1' : '0'); } catch (e) { } }
function pump() {
  clearTimeout(UI.pumpT);
  if (!G || UI.busy || FG.due()) return;
  if (G.phase === 'over') { gameOver(); return; }
  var s = PP.sideToAct(G);
  if (G.phase === 'setup') { if (isHuman(s)) { if (humans().length > 1 && s !== UI.view) { askPass(s, function () { showKeep(s); }); return; } UI.view = s; showKeep(s); return; } apply(PPAI.setup(G, s), s); return; }
  if (UI.turnKey !== G.turn) { newTurn(s); return; }
  if (isHuman(s)) {
    if (s !== UI.view) { if (humans().length > 1) { askPass(s, function () { UI.view = s; }); return; } UI.view = s; }
    if (UI.eggAll) { var em = eggPick(); if (em) { apply(em, s); return; } UI.eggAll = false; }
    var au = autoStep(s); if (au) { apply(au, s); return; }
    UI.qT = Date.now(); render(); return;
  }
  UI.pumpT = setTimeout(function () { if (bookOpen()) { pump(); return; } if (!G || UI.busy || PP.sideToAct(G) !== s || G.phase !== 'play') return; apply(PPAI.choose(G, s, G.pl[s].lvl), s); }, UI.fast ? 20 : 40);
}
// a new turn: my own move lies there for a moment (Undo still works), then the rival begins; before my turn, what changed at the rival's is ringed
function newTurn(s) {
  var mine = UI.mover != null && isHuman(UI.mover) && UI.mover !== s, go1 = function () {
    UI.handing = false; UI.turnKey = G.turn; UI.cap = null; UI.undo = []; UI.busy = false;
    if (isHuman(s)) { UI.speed = 1; UI.rvOn = false; UI.tab = null; UI.score0 = PP.scoreOf(G, s).total; markRival(); if (humans().length === 1 || s === UI.view) { render(); try { coachTurn(); } catch (e) { } } pump(); return; }
    if (UI.fast) { pump(); return; }
    UI.last = { seat: s, parts: [], A: snap(G) }; UI.rvOn = true; UI.rv = s; UI.mark = {}; UI.rvcap[s] = G.pl[s].name + "'s turn."; UI.busy = true; render(); wait(aMs(700)).then(function () { UI.busy = false; pump(); });
  };
  if (!mine || UI.fast) { go1(); return; }
  UI.busy = true; UI.handing = true; var got = PP.scoreOf(G, UI.view).total - (UI.score0 || 0); UI.cap = (got > 0 ? 'You made ' + pl(got, 'point') + '. ' : 'Done. ') + (isHuman(s) ? '' : 'Now ' + G.pl[s].name + ' plays.'); UI.capB = UI.undo.length ? aBtn('undo', 'Undo') : ''; render();
  wait(aMs(UI.undo.length ? 1500 : 500)).then(go1);
}
function markRival() {
  UI.mark = {}; var L = UI.last; if (!L || !L.A) return; var s = L.seat, m = UI.mark[s] = {}, old = {};
  L.A.pl[s].board.forEach(function (r) { r.forEach(function (x) { old[x.id] = JSON.stringify(x); }); });
  G.pl[s].board.forEach(function (r, h) { r.forEach(function (x, c) { if (old[x.id] !== JSON.stringify({ id: x.id, eggs: x.eggs, cache: x.cache, tuck: x.tuck }) && !(old[x.id] && JSON.parse(old[x.id]).eggs === x.eggs && JSON.parse(old[x.id]).cache === x.cache && JSON.parse(old[x.id]).tuck === x.tuck)) m[h + ':' + c] = 1; }); });
  var gain = PP.scoreOf(G, s).total - L.A.pl[s].score.total; if (gain && !/point/.test(UI.rvcap[s] || '')) UI.rvcap[s] = (UI.rvcap[s] || '').replace(/ \([+-]?\d+ points?\)$/, '') + ' (' + (gain > 0 ? '+' : '') + pl(gain, 'point') + ')';
}
function askPass(s, then) {
  UI.passing = true; var el = $('#pass'); UI.sel = null;
  el.innerHTML = '<h2>Pass to ' + esc(G.pl[s].name) + '</h2><p>Hand the device over. Your cards stay hidden until you tap.</p><div class="tmenu"><button type="button" class="btn big primary" id="passgo">I am ' + esc(G.pl[s].name) + '</button></div>';
  el.hidden = false; render();
  $('#passgo').onclick = function () { el.hidden = true; UI.passing = false; UI.view = s; UI.rv = null; UI.last = null; then(); render(); pump(); };
}
// ---------------- save, start, stop
function save() {
  if (!G || (window.GXS && GXS.on)) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ G: G, mode: UI.mode, camp: UI.camp ? UI.camp.id : null, ord: UI.ord, cube: UI.cube, told: UI.told || null })); } catch (e) { }
  try { if (window.GNS) GNS.saved('perch-and-plume', G.phase !== 'over'); } catch (e) { }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } try { if (window.GNS) GNS.saved('perch-and-plume', false); } catch (e) { } }
function loadSave() { try { var s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.G && s.G.phase !== 'over' && !s.camp ? s : null; } catch (e) { return null; } }
function stopTimers() {
  UI.tok++; UI.timers.forEach(clearTimeout); clearTimeout(UI.pumpT); $$('.fly,.pwb,.tip,.nopefx,.aimtag').forEach(dropEl);
  Object.assign(UI, { timers: [], wake: null, busy: false, handing: false, V: null, cube: null, sel: null, gsDie: null, eggAll: false, undo: [], last: null, mark: {}, rvcap: {}, rvOn: false, need: null, counting: false, cap: null, turnKey: null, mover: null, speed: 1, passing: false, tab: null });
}
function hideScreens() { ['title', 'setup', 'result', 'pass', 'pop'].forEach(function (id) { $('#' + id).hidden = true; }); try { GX.close(); } catch (e) { } }
// o: {seats:[{name, kind, lvl, face}], mode, seed, twist, camp, hands, goals, first, prep, hold: the first turn waits}
function startGame(o) {
  stopTimers();
  G = PP.newGame({ seats: o.seats, seed: o.seed, twist: o.twist, hands: o.hands, cubes: o.cubes, rounds: o.rounds, goals: o.goals, goalSide: o.goalSide, first: o.first, box: o.box });
  if (o.prep) o.prep(G);
  G.pl.forEach(function (p, i) { p.face = o.seats[i].face || (p.kind === 'human' ? 'you' : null); });
  UI.mode = o.mode || 'vs'; UI.camp = o.camp || null; UI.view = Math.max(0, humans()[0] || 0); UI.started = Date.now(); UI.ord = {}; UI.dice = []; UI.rv = null; UI.told = null; UI.keep = null;
  hideScreens(); render(); save(); musicSync(); if (!o.hold) pump();
}
function resume(s) {
  stopTimers(); G = s.G; UI.mode = s.mode === 'first' ? 'first' : s.mode || 'vs'; UI.camp = null; UI.view = Math.max(0, humans()[0] || 0); UI.ord = s.ord || {}; UI.cube = s.cube || null; UI.dice = []; UI.rv = null; UI.told = s.told || null;
  G.pl.forEach(function (p) { if (!p.spent) p.spent = [0, 0, 0, Math.max(0, (G.cubes[G.round] || 0) - p.cubes)]; }); G.fx = [];
  hideScreens(); if (G.phase === 'play') { UI.turnKey = G.turn; UI.score0 = PP.scoreOf(G, UI.view).total; } render(); musicSync(); pump();
}
// the shared Menu's section chips only scroll: mark the chosen one so the tap shows
document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.gx-set-nav .gx-chip'); if (!c) return; $$('.gx-set-nav .gx-chip').forEach(function (x) { if (x !== c) x.removeAttribute('data-on'); }); c.setAttribute('data-on', ''); }, true);
