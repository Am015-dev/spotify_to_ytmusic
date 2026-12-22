// ===================== turnui.js: what to do now + how you score (phone first) =====================
// Turn tracker (round x of y, action tokens, why the round ends), the 4 big action buttons with what you'd get right now,
// one short plain power sentence per bird, value previews + "Best" badges, the score breakdown (you vs rival, leader marked)
// and a one-line good / okay / poor rating after each of your turns. Values come from ONE estimate (actVal) so badges,
// previews and ratings always agree.
var FOODW = { seed: 'seed', fish: 'fish', berry: 'berry', grub: 'grub', rodent: 'rodent', any: 'any food' };
var NESTW = { cup: 'cup', bowl: 'bowl', cavity: 'hole', ground: 'ground', platform: 'platform', star: 'any', wild: 'any', none: 'no' };
// the power as one short sentence: "When played: draw 1 card."
function shortPower(id) {
  var pw = PP.power(id), k = pw.k, x = pw.x || [];
  if (!k) return { col: 'none', when: '', txt: 'No power. Just points.' };
  var f = FOODW[x[0]] || x[0], hab = function (c) { return PP.HABS['FGW'.indexOf(c)] || 'row'; };
  var T = {
    gainF: 'take 1 ' + f + (x[1] ? ' or ' + x[1] : '') + ' from the feeder.', gainS: 'gain 1 ' + f + '.', cacheS: 'store 1 ' + f + ' here (1 point).',
    cacheF: 'take 1 ' + f + ' from the feeder, keep it or store it here (1 point).', tuckDraw: 'tuck a card here, then draw 1.', tuckEgg: 'tuck a card here, then lay 1 egg.',
    tuckFood: 'tuck a card here, then gain 1 ' + f + (x[1] ? ' or ' + x[1] : '') + '.', laySelf: 'lay 1 egg on this bird.',
    draw1: 'draw 1 card.', hunt: 'maybe tuck the top deck card (1 point).',
    huntDie: 'roll for ' + f + ', maybe store 1 here.', allFood: 'everyone gains 1 ' + f + '.', allDraw: 'everyone draws 1 card.', trade: 'pay 1 egg to draw 2 cards.',
    roam: 'if last in its row, it may move to another habitat.', echo: x[0] === 'hunt' ? 'one hunter in this row hunts again.' : 'use another brown power in this row again.',
    share: 'everyone takes 1 die. You pick who starts.', fewest: 'fewest birds in the ' + hab(x[0]) + (x[1] === 'card' ? ': draw 1 card.' : ': take 1 die.'), swap: 'swap 1 food for any other.',
    eggFood: 'pay 1 egg to gain any ' + x[0] + ' food.', payTuck: 'pay 1 ' + f + ' to tuck 2 cards here (2 points).', wFan: 'turn up 1 card per player plus 1. All pick 1, you get 2.', sift: 'draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + ', discard 1 when your turn ends.',
    layAll: 'everyone lays 1 egg on a ' + (NESTW[x[0]] || x[0]) + ' nest, you lay 2.', layAny: 'lay 1 egg on any bird.', pHunt: 'when a rival\'s hunt succeeds, take 1 die.',
    wDraw: 'draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + '.', wFood: 'gain ' + x[1] + ' ' + (FOODW[x[0]] || x[0]) + '.',
    wLayNest: 'lay 1 egg on each ' + (NESTW[x[0]] || x[0]) + '-nest bird.', wBonus: 'pick 1 of 2 bonus cards.', wFeeder: 'take every ' + f + ' in the feeder.',
    wPlay: 'play another bird in ' + (x[0] === '*' ? 'the same row.' : 'your ' + hab(x[0]) + '.'), pEgg: 'when a rival lays eggs, lay 1 on another ' + (NESTW[x[0]] || x[0]) + ' nest.', pPlay: 'when a rival plays in their ' + hab(x[0]) + ', gain 1 ' + x[1] + '.', pCache: 'when a rival gathers any ' + f + ', store 1 here (1 point).',
    pTuck: 'when a rival plays in their ' + hab(x[0]) + ', you may tuck 1 hand card here.'
  };
  var when = pw.col === 'white' ? 'When played' : pw.col === 'pink' ? "On a rival's turn" : 'When its row is used';
  var solo = typeof G !== 'undefined' && G && G.pl && G.pl.some(function (q) { return q.auto; });
  if (solo && pw.col === 'pink') return { col: pw.col, when: 'Solo', txt: 'fires when the Rival Flock wakes your pink powers.' };   // solo: pinks fire only on the Flock's pink icon
  return { col: pw.col, when: when, txt: T[k] || pw.txt };
}
var HABW = { F: 'Forest', G: 'Grassland', W: 'Wetland' };
// ---------------- the value estimate (points now, plus a little for what an action sets up)
function eggRoom(p) { return PP.birds(p).reduce(function (a, x) { return a + Math.max(0, x.b.e - x.s.eggs); }, 0); }
// the Best hint = the hard computer's choice for this exact moment (look-ahead over engines, the round goal and bonus cards),
// cached per decision so the badge does not jump between renders
var HINT = { k: null, m: null };
function hintMove() {
  if (!G || G.phase === 'over' || !hintsOn() || (typeof coachOn === 'function' && coachOn())) return null;
  return hintAny();
}
function hintAny() {   // the one hint source: the Best badge and the bulb bubble both read this, so they always name the same move
  if (!G || G.phase === 'over' || !myTurn() || !window.PPAI || !PPAI.hint) return null;
  var p = G.pl[UI.view], k = JSON.stringify([G.turn, G.round, G.q, p.cubes, p.hand, p.food, p.board.map(function (r) { return r.map(function (x) { return x.eggs; }); }), G.feeder, G.tray]);
  if (HINT.k !== k) { HINT.k = k; try { HINT.m = PPAI.hint(G, UI.view); } catch (e) { HINT.m = null; } }
  return HINT.m;
}
function markBest() {   // Best badge on the sub-choice the hint picks (die, egg nest, tray card, deck, tuck) and on the space to play into
  $$('.bestx').forEach(function (e) { e.parentNode.removeChild(e); }); $$('.bestt').forEach(function (e) { e.classList.remove('bestt'); });
  if (!bestOn()) return;
  var m = hintMove(); if (!m) return;
  var el = null;
  if (G.q && m.t === 'die' && UI.gsDie != null) el = UI.gsDie === m.i ? $$('#acts [data-a="mv"]').filter(function (x) { try { return JSON.parse(x.dataset.m).f === m.f; } catch (e) { return false; } })[0] : null;   // grub-or-seed die: Best moves to the right button
  else if (G.q && /^(die|egg|trade|tray|deck|tuck|toss)$/.test(m.t)) el = moveTarget(m);
  else if (G.q && m.t === 'bonus' && m.yes && m.i != null) el = $('#hand .bc[data-i="' + m.i + '"]');
  else if (G.q && m.t === 'bonus' && m.yes && m.h != null) el = $('.bc[data-a="bird"][data-h="' + m.h + '"][data-c="' + m.c + '"]');
  else if (G.q) el = $$('#acts [data-a="mv"]').filter(function (x) {   // a button choice (No thanks, Pay food, Skip, Reroll, a bonus card): the button whose move matches
    try { var b = JSON.parse(x.dataset.m); return b.t === m.t && ['yes', 'f', 'i', 's', 'h'].every(function (k) { return m[k] == null || b[k] === m[k]; }) && (m.yes !== false || b.yes === false); } catch (e) { return false; }
  })[0] || null;
  else if (m.t === 'play' && UI.sel === m.i && !UI.pend) el = $('.row[data-h="' + m.h + '"] .slot.next');
  if (!el) return;
  el.classList.add('bestt');
  var b = document.createElement('em'); b.className = 'bestb bestx'; b.textContent = 'Best'; el.appendChild(b);
}
// the Best target is always on screen, even after you picked another bird: scroll it into view (hand strip, panel or page)
function bestInView() {
  if (!hintMove()) return;
  var idle = document.body.classList.contains('idle4');   // choosing an action: Best is one of the 4 action buttons, never a hand card below them
  var el = idle ? $('.a4.best') : UI.sel != null && $('.slot.bestt') ? $('.slot.bestt') : ($('#hand .bc.bestc') || $('.bestt')); if (!el) return;
  var r = el.getBoundingClientRect(), pr = $('#prompt'), top = 0;
  var db = $('#dockbody'); if (db && db.contains(el) && pr && pr.offsetHeight) top = Math.max(0, pr.getBoundingClientRect().bottom);
  if (r.top >= top && r.left >= 0 && r.bottom <= window.innerHeight && r.right <= window.innerWidth && bestHit(el)) return;
  var h = $('#hand'); if (h && h.contains(el) && (r.left < 0 || r.right > window.innerWidth)) h.scrollLeft += r.left - h.getBoundingClientRect().left - 4;
  r = el.getBoundingClientRect();
  if (db && db.contains(el) && db.scrollHeight > db.clientHeight) { var d = db.getBoundingClientRect(), lim = Math.max(d.top, top); if (r.bottom > d.bottom) db.scrollTop += Math.min(r.bottom - d.bottom + 4, r.top - lim - 4); else if (r.top < lim) db.scrollTop += r.top - lim - 4; r = el.getBoundingClientRect(); }
  if (r.top < 0 || r.bottom > window.innerHeight || !bestHit(el)) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (!bestHit(el)) el.scrollIntoView({ block: 'center', inline: 'nearest' });
}
function bestHit(el) {   // the target is really what a finger lands on (not clipped by the panel edge or under the sticky prompt)
  var r = el.getBoundingClientRect(), ys = [r.top + Math.min(r.height / 2, 24), r.bottom - 6];
  return ys.every(function (y) { var t = document.elementFromPoint(r.left + r.width / 2, y); return !!t && (t === el || el.contains(t)); });
}
function bestPlay(G, s) {
  var p = G.pl[s], best = null;
  PP.playable(G, s).forEach(function (x) { var v = B[p.hand[x.i]].p - ((x.inf && x.inf.eggs) || 0); if (!best || v > best.v) best = { i: x.i, v: v, id: p.hand[x.i], pts: B[p.hand[x.i]].p }; });
  return best;
}
function actInfo(G, s) {
  var p = G.pl[s], out = {};
  var yf = PP.rowYield(p, 0), ye = PP.rowYield(p, 1), yd = PP.rowYield(p, 2);
  var room = eggRoom(p), lay = Math.min(ye.n, room), bp = bestPlay(G, s), nPl = PP.playable(G, s).reduce(function (a, x) { a[x.i] = 1; return a; }, {}); nPl = Object.keys(nPl).length;
  var stuck = p.hand.length - nPl;   // birds you hold but cannot afford yet
  out.food = { h: 0, ok: true, v: Math.min(yf.n, 3) * (stuck > 0 ? .9 : .35), what: 'take ' + yf.n + ' from the feeder', gain: '+' + yf.n + ' food' };
  out.eggs = { h: 1, ok: lay > 0, v: lay, plain: '+' + lay + (lay === 1 ? ' egg' : ' eggs') + ' on your birds', what: '+' + lay + (lay === 1 ? ' egg' : ' eggs') + ' = +' + lay + ' pts', gain: '+' + lay + ' pts', why: room ? '' : 'No room for eggs' };
  if (lay > 0 && lay < ye.n) out.eggs.what = '+' + lay + ' pts, nests full';
  var cardsCan = G.deck.length + G.tray.filter(Boolean).length > 0;
  out.cards = { h: 2, ok: cardsCan, v: yd.n * (p.hand.length <= 2 ? .8 : p.hand.length >= 6 ? .1 : .4), what: '+' + yd.n + (yd.n === 1 ? ' card' : ' cards'), gain: '+' + yd.n + ' cards', why: cardsCan ? '' : 'No cards left' };
  out.play = { h: -1, ok: nPl > 0, plain: 'can pay for ' + nPl, v: bp ? bp.v + (p.cubes > 1 ? 1 : 0) : 0, what: bp ? 'up to +' + bp.pts + (bp.pts === 1 ? ' pt' : ' pts') + (nPl === 1 ? ' (1 bird you can play)' : ' (' + nPl + ' birds you can play)') : '', gain: bp ? '+' + bp.pts + ' pts' : '',
    why: p.hand.length ? 'Get food first' : 'Draw birds first' };
  var best = null; Object.keys(out).forEach(function (k) { if (out[k].ok && (!best || out[k].v > out[best].v)) best = k; });
  var hm = s === UI.view && !G.q ? hintMove() : null;   // Best follows the strong player's plan (engines, round goal, bonus card), not this quick estimate
  if (hm && hm.t === 'act' && out[hm.a] && out[hm.a].ok) best = hm.a; else if (hm && hm.t === 'play' && out.play.ok) best = 'play';
  out.food.s = 'take ' + yf.n; out.eggs.s = lay > 0 ? 'lay ' + lay : 'no room'; out.cards.s = cardsCan ? 'take ' + yd.n : 'none left'; out.play.s = nPl ? nPl + ' ready' : p.hand.length ? 'need food' : 'no birds';   // the two-word phone label
  out.best = best;
  return out;
}
// ---------------- the 4 big action buttons
var ACTDEF = [
  { k: 'play', ic: 'play', t: 'Play a bird' },
  { k: 'food', ic: 'food', t: 'Get food' },
  { k: 'eggs', ic: 'eggs', t: 'Lay eggs' },
  { k: 'cards', ic: 'cards', t: 'Draw birds' }
];
function actIcon(k) {
  if (k === 'food') return foodIcon('any');
  if (k === 'eggs') return eggIcon();
  if (k === 'cards') return '<svg class="ai4" viewBox="0 0 24 24"><rect x="4" y="5" width="11" height="15" rx="2" fill="#3f8193" stroke="#fff" stroke-width="1.4"/><rect x="9" y="3" width="11" height="15" rx="2" fill="#f6eedb" stroke="#2a2116" stroke-width="1.4"/></svg>';
  return '<svg class="ai4" viewBox="0 0 24 24"><path d="M4 18c4-1 7-4 9-9 1-2 3-4 6-4-1 3-1 6-3 8-2 3-6 5-12 5z" fill="#e3b75a" stroke="#2a2116" stroke-width="1.2"/></svg>';
}
function act4HTML() {
  var inf = actInfo(G, UI.view), tp = tutPoint();
  return '<div id="act4" role="group" aria-label="Choose one action">' + ACTDEF.map(function (d) {
    var a = inf[d.k], best = !tp && bestOn() && inf.best === d.k, txt = a.ok ? (hintsOn() ? a.what : a.plain || a.what) : a.why;
    return '<button type="button" class="a4 a4-' + d.k + (best ? ' best' : '') + (tp === d.k ? ' tutpoint' : '') + '" data-a="a4" data-k="' + d.k + '"' + (a.ok ? '' : ' aria-disabled="true"') + ' data-val="' + a.v.toFixed(2) + '">' +
      '<span class="a4i" aria-hidden="true">' + actIcon(d.k) + '</span><span class="a4t"><b>' + d.t + '</b><span>' + esc(txt) + '</span><i class="a4s">' + esc(a.s) + '</i></span>' +
      (best ? '<em class="bestb">Best</em>' : '') + '</button>';
  }).join('') + '</div>';
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a="a4"]'); if (!t || !G || !myTurn() || G.q) return;
  var k = t.dataset.k, inf = actInfo(G, UI.view)[k];
  if (!inf.ok) { toast(inf.why, 0, 1); return; }
  if (k === 'play') { UI.pickBird = true; UI.hix = 0; render(); handGo(0); return; }   // the instruction bar already says what to tap; no pill over the food
  if (!tutGate({ type: 'tap', what: 'ract', h: inf.h })) return;
  UI.sel = null; UI.pickBird = false; human({ t: 'act', a: k });
});
// ---------------- hand carousel: one big card at a time
function handGo(i) {
  var h = $('#hand'); if (!h) return; var n = h.querySelectorAll('.bc').length; if (!n) return;
  i = Math.max(0, Math.min(n - 1, i)); UI.hix = i;
  try { var db = $('#dockbody'), pr = $('#prompt'); if (db && db.contains(h) && db.scrollHeight > db.clientHeight) db.scrollTop += h.getBoundingClientRect().top - (db.getBoundingClientRect().top + (pr ? pr.offsetHeight : 0) + 2); } catch (e) { }   // the hand starts right under the sticky prompt
  var c = h.querySelectorAll('.bc')[i]; if (c) h.scrollTo({ left: c.offsetLeft - h.offsetLeft - 6, behavior: UI.fast ? 'auto' : 'smooth' });
  handPager();
}
function handFade() { var h = $('#hand'); if (!h) return; var r = h.scrollWidth - h.clientWidth - h.scrollLeft > 6, l = h.scrollLeft > 6; h.classList.toggle('more-r', r); h.classList.toggle('more-l', l); }
function handPager() {
  handFade(); var pg = $('#hpg'); if (!pg) return; var n = G.pl[UI.view].hand.length;
  pg.innerHTML = n > 1 ? '<button type="button" class="hpb" data-a="hprev" aria-label="Previous bird"' + (UI.hix <= 0 ? ' disabled' : '') + '>&#8249;</button><span>Bird ' + (UI.hix + 1) + ' of ' + n + '</span><button type="button" class="hpb" data-a="hnext" aria-label="Next bird"' + (UI.hix >= n - 1 ? ' disabled' : '') + '>&#8250;</button>' : '';
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a="hprev"],[data-a="hnext"]'); if (!t) return; e.stopPropagation();
  handGo((UI.hix || 0) + (t.dataset.a === 'hnext' ? 1 : -1));
}, true);
function handScrollSync() {
  var h = $('#hand'); if (!h || h.dataset.sync) return; h.dataset.sync = '1';
  h.addEventListener('scroll', function () { handFade(); clearTimeout(h._t); h._t = setTimeout(function () { var cs = h.querySelectorAll('.bc'); if (!cs.length) return; var w = cs[0].offsetWidth + 16; var i = Math.round(h.scrollLeft / w); if (i !== UI.hix) { UI.hix = i; handPager(); } }, 80); }, { passive: true });
}
// ---------------- turn tracker + score breakdown (top of the board)
function trackerHTML() {
  if (!G) return '';
  var cur = UI.show != null ? UI.show : PP.sideToAct(G), me = UI.view, p = G.pl[me], total = G.cubes[Math.min(G.round, G.cubes.length - 1)] || p.cubes;
  if (G.phase === 'over') return '<div class="trk"><b>Game over</b></div>';
  var tok = ''; for (var k = 0; k < total; k++) tok += '<i class="cube' + (k < p.cubes ? ' on' : '') + '"></i>';
  var whoT = isHuman(cur) ? (humans().length > 1 ? G.pl[cur].name + "'s turn" : 'Your turn') : G.pl[cur].name + "'s turn";
  var last = G.round + 1 >= G.rounds;
  if (UI.mode === 'tutfree') return '<div class="trk trk-l" role="status"><span class="tr-c"><span class="cubes" aria-hidden="true">' + tok + '</span><span><b>' + p.cubes + '</b> of ' + total + ' turns left</span></span><span class="tr-w' + (isHuman(cur) ? ' me' : '') + '">' + esc(whoT) + '</span></div>';
  return '<div class="trk" role="status" aria-label="Round ' + (G.round + 1) + ' of ' + G.rounds + ', ' + p.cubes + ' actions left">' +
    '<span class="tr-r"><b>Round ' + (G.round + 1) + ' of ' + G.rounds + '</b><span class="tr-w' + (isHuman(cur) ? ' me' : '') + '">' + esc(whoT) + '</span></span>' +
    '<span class="tr-c"><span class="cubes" aria-hidden="true">' + tok + '</span><span>' + p.cubes + (p.cubes === 1 ? ' action' : ' actions') + ' left</span></span>' +
    trGoalHTML() + '<span class="tr-why">' + (last ? 'Game ends when all actions are used.' : 'Round ends when all actions are used. Next round: ' + (G.cubes[G.round + 1] || total) + ' actions.') + '</span></div>';
}
// the round goal, always on screen during play, with the live count for you and each rival (scored when the round ends)
function trGoalHTML() {
  var gid = G.goals && G.goals[G.round], g = gid && PP_DATA.goals.filter(function (x) { return x.id === gid; })[0]; if (!g) return '';
  var me = UI.view, cnt = G.pl.map(function (p, i) { return (i === me ? 'you ' : p.name + ' ') + PP.goalCount(G, i, gid); });
  cnt.unshift(cnt.splice(me, 1)[0]);
  return '<span class="tr-g" data-a="trgoal"><b>Goal at round end:</b> ' + esc(g.n) + ' · ' + esc(cnt.join(', ')) + '</span>';
}
function goalLineHTML() {   // phones: the round and its goal, beside the scores
  if (UI.mode === 'tutfree' || G.phase === 'over' || !G.goals || !G.goals[G.round]) return '';
  var gid = G.goals[G.round], me = UI.view, cnt = G.pl.map(function (p, i) { return (i === me ? 'you ' : p.name + ' ') + PP.goalCount(G, i, gid); }); cnt.unshift(cnt.splice(me, 1)[0]);
  if (cnt.length > 2) cnt = [cnt[0], 'best rival ' + Math.max.apply(null, G.pl.map(function (p, i) { return i === me ? 0 : PP.goalCount(G, i, gid); }))];
  return '<button type="button" class="goalln" data-gx="goalsd"><b>Round ' + (G.round + 1) + ' of ' + G.rounds + ' goal: ' + esc(cnt.join(', ')) + '</b><span>' + esc(PP.GOL[gid].n) + '</span></button>';
}
function scoreHTML() {   // F2: real points now, in plain words ("You 32 · Fern 28"); tap a name: you = how it adds up, a rival = their board
  var sc = G.pl.map(function (p, i) { return PP.scoreOf(G, i).total; }), me = UI.view, ord = G.pl.map(function (p, i) { return i; });
  ord.splice(ord.indexOf(me), 1); ord.unshift(me);
  var lbl = G.pl.map(function (p, i) { return i === me && humans().length === 1 ? 'You' : p.name; });
  return '<div class="scb" role="group" aria-label="Score now: ' + esc(ord.map(function (i) { return lbl[i] + ' ' + sc[i]; }).join(', ')) + '">' +
    ord.map(function (i) { return '<button type="button" class="sr2' + (i === me ? ' me' : ' opp') + '" data-a="' + (i === me ? 'mysc' : 'opp') + '" data-s="' + i + '" aria-label="' + esc(lbl[i] + ' ' + sc[i] + ' points now' + (i === me ? ', tap for how it adds up' : ', tap to see their board')) + '">' +
      '<span>' + esc(lbl[i]) + '</span><b>' + sc[i] + '</b>' + (i === me ? '' : '<small>board</small>') + '</button>'; }).join('') +
    '<span class="scnow" title="Round and actions left">' + (G.phase === 'over' ? 'Game over' : UI.mode === 'tutfree' ? '' : 'Round ' + (G.round + 1) + '/' + G.rounds + ' · ' + G.pl[me].cubes + (G.pl[me].cubes === 1 ? ' action' : ' actions') + ' left') + '</span>' + goalLineHTML() + '</div>';
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a="mysc"]'); if (!t || !G) return;
  var s = PP.scoreOf(G, UI.view);
  showScore(); return; toast('Birds ' + s.birds + ' + eggs ' + s.eggs + ' + goals ' + s.goals + ' + bonus ' + s.bonus + ' + stored food ' + s.cache + ' + tucked ' + s.tuck + ' = ' + s.total, 4200);
});
// ---------------- the rating after each of your turns
var RATE = { k: null };
function rateStart() {   // called when your turn begins (no question pending)
  if (!G || !myTurn() || G.q) return;
  var key = UI.view + ':' + G.round + ':' + G.pl[UI.view].cubes; if (RATE.k === key) return;
  // the goal now sits on the starting-hand screen: no pop-up here, so the first tap of the game always lands on what you tap
  dockTurnTop(); [0, 120, 400].forEach(function (ms) { setTimeout(dockTurnTop, ms); });   // a new turn opens on the tracker and all 4 actions, even after late re-renders
  RATE.last = null; RATE.k = key; RATE.seat = UI.view; RATE.s0 = PP.scoreOf(G, UI.view); RATE.sc = RATE.s0.total; RATE.point = null; RATE.inf = actInfo(G, UI.view); RATE.cubes = G.pl[UI.view].cubes; RATE.round = G.round; RATE.choice = null;
}
// R27: at turn start the dock shows the 4 actions in full (and as much of the tracker above them as fits), unless you scrolled it yourself
var DOCKT = { k: null, touched: false };
function dockTurnTop() {
  try {
    var db = $('#dockbody'), ac = $('#act4') || $('#acts'), k = RATE.k; if (!db || !ac || !myTurn() || G.q || !document.body.classList.contains('idle4')) return;
    if (DOCKT.k !== k) { DOCKT.k = k; DOCKT.touched = false; } if (DOCKT.touched) return;
    var dk = $('#dock'); if (dk) dk.scrollTop = 0;
    db.scrollTop = 0; var r = db.getBoundingClientRect(), a = ac.getBoundingClientRect(), pr = $('#prompt'), lim = r.top + (pr && pr.offsetHeight ? pr.offsetHeight : 0);
    if (a.bottom > r.bottom) db.scrollTop += Math.min(a.bottom - r.bottom + 4, a.top - lim);
  } catch (e) { }
}
['touchstart', 'wheel'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest('#dockbody')) DOCKT.touched = true; }, { passive: true }); });
function rateChoice(m) { if (RATE.k && m && (m.t === 'act' || m.t === 'play') && RATE.choice == null) { RATE.choice = m.t === 'play' ? 'play' : m.a; RATE.point = tutPoint(); } }
function rateEnd() {   // after the turn is over: compare with the best-value estimate made at its start
  if (!RATE.k || RATE.choice == null || !G) return;
  var s = RATE.seat, p = G.pl[s];
  if (G.phase !== 'over' && G.round === RATE.round && p.cubes === RATE.cubes) return;   // not finished yet
  var inf = RATE.inf, ch = RATE.choice, gain = PP.scoreOf(G, s).total - RATE.sc, best = inf.best, v = inf[ch] ? inf[ch].v : 0, bv = best ? inf[best].v : 0;
  var nm = { play: 'playing a bird', food: 'getting food', eggs: 'laying eggs', cards: 'drawing birds' };
  var grade = bv <= 0 || v >= bv * .85 ? 'good' : v >= bv * .45 ? 'okay' : 'poor';
  var s1 = PP.scoreOf(G, s), parts = [];   // where the points came from (and what was spent)
  [['birds', 'bird'], ['eggs', 'egg'], ['cache', 'stored food'], ['tuck', 'tucked'], ['goals', 'goal']].forEach(function (k) { var d = s1[k[0]] - RATE.s0[k[0]]; if (d) parts.push((d > 0 ? '+' : '') + d + ' ' + k[1] + (k[0] === 'eggs' && d < 0 ? ' spent' : '')); });
  var pts = (gain > 0 ? '+' + gain : gain) + (Math.abs(gain) === 1 ? ' point' : ' points') + (parts.length > 1 || (parts.length && gain === 0) ? ' (' + parts.join(', ') + ')' : '');
  if (RATE.point && ch === RATE.point) grade = 'good';
  var line = RATE.point && ch === RATE.point ? 'Good: ' + pts + '. Lesson learned!' : grade === 'good' ? 'Good: ' + pts + (ch === best ? ', the best move this turn.' : '.')
    : (grade === 'okay' ? 'Okay: ' : 'Poor: ') + pts + '. ' + cap1(nm[best]) + ' was worth more (' + inf[best].gain + ').';
  if ((ch === 'food' || ch === 'cards') && gain <= 0 && grade === 'poor') line = 'Okay: ' + (ch === 'food' ? 'food' : 'new birds') + ' now, birds to play next turn.';   // a setup move scores later, so it is never "Poor: 0 points"
  if (ch === 'cards' && gain === 0 && grade === 'good') line = 'Good: fills your hand for next turn.';
  if (ch === 'food' && gain === 0 && grade === 'good') line = 'Good: food now lets you play birds next turn.';
  RATE.k = null; RATE.last = { g: grade, t: line };
  showRate();
  try { coachRate(grade, ch); } catch (e) { }
}
function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
function cap1(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
function showRate() {
  var el = $('#rate'); if (!el) return;
  if (!RATE.last || !G || G.phase === 'over' || !bestOn()) { el.hidden = true; return; }
  el.hidden = false; el.className = 'rate r-' + RATE.last.g; el.innerHTML = '<b>' + ({ good: '&#10003;', okay: '~', poor: '!' })[RATE.last.g] + '</b><span>' + esc(RATE.last.t) + '</span>';
}
// the tutorial's pointer: which big button Ottilie points at right now (coach.js sets COACH.point)
function tutPoint() { try { return coachOn() ? COACH.point || null : null; } catch (e) { return null; } }

// ---------------- Addendum 7: three modes. PLAY is clean (board, hand, tracker, one score line, a Goal card, short pops);
// HINTS (top-bar toggle, on by default since R19) adds previews, Best badges, the turn rating, toasts and "What should I do?";
// LEARN TO PLAY (tutfree) is the coached game and always shows them.
function hintsPref() { try { return localStorage.getItem('pp-hints') === '1'; } catch (e) { return false; } }   // on by default (R19): a newcomer sees Best; the bulb turns it off
function hintsOn() { return !!(UI.mode === 'tutfree' || UI.hintPref); }
function bestOn() { return !!(UI.hintPref && UI.mode !== 'tutfree'); }   // Best badges, the glow and move ratings: only with the hints bulb on, never in the guided game (Ottilie is its one helper)
UI.hintPref = hintsPref();
function hintsBtn() { var b = $('#bulbbtn'); if (!b) return; var on = hintsOn(); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', 'Hints: ' + (on ? 'on' : 'off')); b.classList.toggle('on', on); var t = b.querySelector('.hst'); if (t) t.textContent = on ? 'on' : 'off'; }
document.addEventListener('click', function (e) {
  if (!e.target.closest('#bulbbtn')) return;
  if (UI.mode === 'tutfree') { toast('Learn to play always shows hints.', 0, 1); return; }
  UI.hintPref = !UI.hintPref; try { localStorage.setItem('pp-hints', UI.hintPref ? '1' : '0'); } catch (x) { }
  render(); var hm = UI.hintPref ? hintMove() : null, why = ''; try { why = hm ? ' Best: ' + PPAI.why(G, UI.view, hm) : ''; } catch (x) { }
  toast(UI.hintPref ? 'Hints on.' + why : 'Hints off.', 0, 1);
});
// one compact score line: you vs the rival(s), leader starred; tap = the score drawer
function scoreLineHTML() { return scoreHTML(); }
// the score drawer: every number's why, for every player
function showScore() {
  var rows = [['birds', 'Birds', 'points printed on birds played'], ['eggs', 'Eggs', '1 point each'], ['goals', 'Round goals', 'judged at each round end'], ['bonus', 'Bonus card', 'your secret card'], ['cache', 'Stored food', '1 point each'], ['tuck', 'Tucked cards', '1 point each']];
  var sc = G.pl.map(function (p, i) { return PP.scoreOf(G, i); });
  var h = '<div class="card scored" role="dialog" aria-label="How the score adds up"><h3>How the score adds up</h3><table class="sctab"><tr><th></th>' + G.pl.map(function (p, i) { return '<th>' + esc(i === UI.view ? 'You' : p.name) + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr><td><b>' + r[1] + '</b><small>' + r[2] + '</small></td>' + sc.map(function (s) { return '<td>' + s[r[0]] + '</td>'; }).join('') + '</tr>'; }).join('') +
    '<tr class="tot"><td><b>Total</b></td>' + sc.map(function (s) { return '<td>' + s.total + '</td>'; }).join('') + '</tr></table>' +
    '<div class="acts"><button type="button" class="btn pri" data-a="popx">Close</button></div></div>';
  var el = $('#pop'); el.innerHTML = h; el.hidden = false;
}
// before turn 1 of a Play game: one card with the aim and how points are earned
function goalCard() {
  if (!G || UI.mode === 'tutfree' || UI.goalShown === G.seed + ':' + UI.started || UI.fast) return;
  UI.goalShown = G.seed + ':' + UI.started;
  var el = $('#pop');
  el.innerHTML = '<div class="card goalc" role="dialog" aria-label="Goal"><h3>Goal: have the most points after ' + G.rounds + ' rounds</h3><ul>' +
    '<li><b>Birds</b> score the points printed on them. Play birds by paying their food.</li>' +
    '<li><b>Eggs</b> are 1 point each. Lay them on your birds.</li>' +
    '<li><b>Round goals</b> and your secret <b>bonus card</b> add more.</li></ul>' +
    '<p>Each turn you do one thing. Tap the score line any time to see how it adds up.</p>' +
    '<div class="acts"><button type="button" class="btn pri" data-a="popx">Start</button></div></div>';
  el.hidden = false;
}
