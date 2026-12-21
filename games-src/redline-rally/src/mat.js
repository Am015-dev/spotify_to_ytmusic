/* Redline Rally player mat and step pacing. The mat (gear stick, table, deck, discard, engine heat) stays on screen in every phase and keeps its height;
   cards and heat tokens travel between its parts. UI.vis[i] holds what the table SHOWS for car i (the engine resolves a whole turn at once, the
   screen catches up one step at a time). Loaded after ui.js and race.js. */

/* ---------- pacing: every pause and move goes through paceK(). Speed setting: Relaxed (default) or Fast; a tap hurries the rest of this car's turn ---------- */
var SPEEDS = { relaxed: { n: 'Relaxed', k: 1 }, fast: { n: 'Fast', k: 0.5 } }, HURRY = 0.2;
function noAnim() { return UI.fast || window.ANIM === false; }
function calmMotion() { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
function paceK() { return (window.AIDELAY || 1) * (SPEEDS[UI.set.speed] || SPEEDS.relaxed).k * (UI.skipStep ? HURRY : 1); }
function wait(ms) {   /* a tap in the middle of a pause shortens what is left of it */
  if (noAnim()) return new Promise(function (r) { setTimeout(r, Math.min(ms, 8)); });
  return new Promise(function (r) { var left = ms, t = performance.now(); (function f() { var n = performance.now(), k = paceK(); left -= (n - t) / k; t = n; if (left <= 0) r(); else setTimeout(f, Math.max(4, Math.min(40, left * k))); })(); });
}
function setSpeed(v) { UI.set.speed = v; lsSet('rr_set', JSON.stringify(UI.set)); }
function speedLabel() { return 'Speed: ' + (SPEEDS[UI.set.speed] || SPEEDS.relaxed).n; }

/* ---------- what the table shows ---------- */
function visSync(i) { var c = G.cars[i], v = UI.vis[i]; if (!v) return; v.eng = c.eng; v.gear = c.gear; v.deck = c.deck.length; v.disc = c.disc.length; v.top = c.disc[c.disc.length - 1] || null; }
function shEng(c) { var v = UI.vis[c.i]; return UI.busy && v && v.eng != null ? v.eng : c.eng; }
function shGear(c) { var v = UI.vis[c.i]; return UI.busy && v && v.gear != null ? v.gear : c.gear; }
function cardStem(x) { var u = upgId(x); return u ? 'card-upgrade-' + u : x === 'H' ? 'card-heat' : x === 'X' ? 'card-stress' : 'card-speed-' + x; }

/* ---------- parts of the mat ---------- */
function gearsHtml(c, gear, opts) {   /* opts = the legal gears while you plan; null = the stick only shows the gear you are in */
  var h = '<div id="gears" data-art="ui-gear-dial"' + (opts ? '' : ' class="still"') + '><i class="stick"></i><span class="gl"><i class="ic hud f-gear" data-art="icon-gear"></i>Gear</span>';
  for (var g = 1; g <= GEARS; g++) {
    var o = opts && opts.filter(function (x) { return x.g === g; })[0], on = gear === g;
    h += '<button class="gb' + (on ? ' on' : '') + (opts && !o ? ' off' : '') + '" data-g="' + g + '" ' + (o ? '' : 'disabled') + ' aria-label="Gear ' + g + ': play ' + g + ' card' + (g > 1 ? 's' : '') + (o && o.cost ? ', costs 1 heat' : '') + '"><b>' + g + '</b><small>' + (o && o.cost ? '-1 heat' : g + (g > 1 ? ' cards' : ' card')) + '</small></button>';
  }
  return h + '</div>';
}
function stickTo(gear, from) {   /* the gear stick slides from the old gear to the new one */
  var box = $('#gears'), st = box && box.querySelector('.stick'), b = box && box.querySelector('.gb[data-g="' + gear + '"]'), a = box && box.querySelector('.gb[data-g="' + from + '"]'); if (!st || !b) return;
  st.style.cssText = 'left:' + b.offsetLeft + 'px;top:' + b.offsetTop + 'px;width:' + b.offsetWidth + 'px;height:' + b.offsetHeight + 'px';
  if (a && a !== b && !noAnim() && !calmMotion() && st.animate) st.animate([{ transform: 'translate(' + (a.offsetLeft - b.offsetLeft) + 'px,' + (a.offsetTop - b.offsetTop) + 'px)' }, { transform: 'none' }], { duration: 420 * Math.min(1, paceK()), easing: 'cubic-bezier(.3,0,.2,1)' });
}
function pileHtml(id, name, n, stem) { return '<div class="pile" id="' + id + '" aria-label="' + name + ': ' + n + ' cards"><i' + (stem ? ' data-art="' + stem + '"' : ' class="none"') + '><b>' + n + '</b></i><small>' + name + '</small></div>'; }
function actsHtml(c, mid) { var v = UI.vis[c.i]; return '<div id="acts">' + pileHtml('pDeck', 'Deck', v.deck, 'card-back') + mid + pileHtml('pDisc', 'Discard', v.disc, v.top ? cardStem(v.top) : '') + '</div>'; }
function engineHtml(c) {   /* the engine: one slot per heat card; a paid heat leaves its slot empty and lies in the discard pile */
  var eng = shEng(c), cap = Math.max(ENGINE0 + (c.xh || 0), eng), pips = '', dead = c.hand.filter(function (x) { return x === 'H'; }).length;
  for (var q = 0; q < cap; q++) pips += '<i class="pip' + (q < eng ? ' on' : '') + '"></i>';
  return '<div class="chips tray" ' + (hintsOn() ? 'id="tray" ' : '') + 'onclick="posChip.click()"><span class="eng" title="Engine heat: your fuel. Corners burn it."><em>Engine heat</em><span class="pips">' + pips + '</span><b class="engN"' + (UI.busy ? '' : ' data-engine="G.cars[' + c.i + '].eng"') + '>' + eng + '</b></span>' + (UI.busy || !dead ? '' : '<span title="Heat cards stuck in your hand. Gear 1 or 2 cools them back."><em>Dead heat in hand</em> <b>' + dead + '</b></span>') + '</div>';
}
function matC() { return G.cars[UI.seat] || G.cars[0]; }
/* the mat while cars move: your gear stick, piles and engine stay; the table in the middle shows the cards of the car on the move */
function matShow(table, mid) {
  var c = matC(), p = $('#panel'), g = shGear(c); if (UI.vis[c.i].deck == null) visSync(c.i);
  p.innerHTML = gearsHtml(c, g, null) + '<div id="table">' + (table || '') + '</div>' + actsHtml(c, '<span class="hurry">' + (mid || '') + '</span>') + engineHtml(c); artApply(p); stickTo(g, g);
}
function tableWho(c) {
  return '<span class="tw" style="--cc:' + COLS[c.col].hex + '"><b>' + esc(c.human && !G.hot ? 'You' : c.name.split(' ')[0]) + '</b>' + (c.legend ? '' : '<small>Gear <i id="twG">' + shGear(c) + '</i></small><small>Heat <i id="twH">' + shEng(c) + '</i></small>') + '</span>';
}
function tableCards(n) { var h = ''; for (var k = 0; k < n; k++) h += '<span class="cd back" data-art="card-back"></span>'; return '<span class="tc">' + h + '</span>'; }
function tableFace(x) { var u = x.upg, s = x.card === 'X' ? 'card-stress' : u ? 'card-upgrade-' + u : 'card-speed-' + x.card; return '<span class="cd flip ' + (u ? 'U' : x.card === 'X' ? 'X' : 's' + x.card) + '" data-art="' + s + '"><span class="v">' + x.v + '</span></span>'; }
function tableSum(n) { return '<span class="ts"><b id="tsN">' + n + '</b><small>speed</small></span>'; }
function setSum(n) { var e = $('#tsN'); if (e) { e.textContent = n; e.parentNode.classList.remove('bump'); void e.offsetWidth; e.parentNode.classList.add('bump'); } }
function matNum() {   /* refresh the numbers in place, so nothing on the mat is rebuilt while cards are in the air */
  var c = matC(), v = UI.vis[c.i], n = $('.engN'), set = function (id, k, stem) { var e = $(id + ' i'); if (!e) return; e.firstChild.textContent = k; if (stem) { e.classList.remove('none'); e.setAttribute('data-art', stem); } };
  set('#pDeck', v.deck); set('#pDisc', v.disc, v.top ? cardStem(v.top) : ''); if ($('#pDisc')) artApply($('#pDisc'));
  if (n) n.textContent = v.eng; document.querySelectorAll('.tray .pip').forEach(function (e, q) { e.classList.toggle('on', q < v.eng); });
  var f = G.cars[UI.focus]; if ($('#twG') && f) $('#twG').textContent = shGear(f); if ($('#twH') && f) $('#twH').textContent = shEng(f);
}

/* ---------- a card in the air ---------- */
function boxOf(x) { var e = typeof x === 'string' ? $(x) : x; if (!e) return null; var r = e.getBoundingClientRect ? e.getBoundingClientRect() : e; return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; }
function fly(from, to, stem, ms) {
  var a = boxOf(from), b = boxOf(to); if (!a || !b || noAnim() || calmMotion()) return Promise.resolve();
  var d = document.createElement('div'), W = 40, H = 56; d.className = 'flyc'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'left:' + (a.x - W / 2) + 'px;top:' + (a.y - H / 2) + 'px;width:' + W + 'px;height:' + H + 'px'; if (ART.img[stem]) d.style.backgroundImage = 'url(media/' + stem + '.webp)'; document.body.appendChild(d);
  var dx = b.x - a.x, dy = b.y - a.y, lift = Math.max(24, Math.abs(dx) * 0.18), T = ms * paceK();
  if (d.animate) d.animate([{ transform: 'none' }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - lift) + 'px) scale(1.18) rotate(' + (dx > 0 ? 7 : -7) + 'deg)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)' }], { duration: T, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
  setTimeout(function () { d.remove(); }, T + 20); return wait(ms);
}
async function flyMany(n, from, to, stem, each) {   /* one after another, each lands before its number changes */
  for (var k = 0; k < n; k++) { sfx('card'); await fly(typeof from === 'function' ? from(k) : from, to, stem, 420); if (each) { each(k); matNum(); } }
}
function lastPip() { var a = document.querySelectorAll('.tray .pip.on'); return a[a.length - 1] || $('.tray'); }
async function payHeat(c, n) {   /* heat leaves the engine and lands in the discard pile, one card at a time */
  var v = UI.vis[c.i];
  if (c.i !== matC().i) { v.eng -= n; v.disc += n; matNum(); return; }
  await flyMany(n, lastPip, '#pDisc', 'card-heat', function () { v.eng--; v.disc++; v.top = 'H'; });
}
async function coolHeat(c, n) {
  var v = UI.vis[c.i]; if (c.i !== matC().i) { v.eng += n; matNum(); return; }
  await flyMany(n, '#table', '.tray .pips', 'card-heat', function () { v.eng++; });
}

/* ---------- one car's turn, one step at a time ---------- */
function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
async function turnStart(c, you, down) {   /* down = how many cards this car has face down on the table */
  UI.skipStep = false; UI.pops = []; UI.path = UI.hitCorner = null; UI.turn = { car: c.i, speed: 0, lim: 0, seen: {}, spun: false }; var nm = carName(c.i);
  if (c.human) { if (UI.seat !== c.i) UI.seat = c.i; }
  matShow(tableWho(c) + tableCards(down), 'Tap: faster'); capCar(c);
  banner(you && !G.hot ? 'Your move' : nm + "'s turn", c.col, 'turn'); setMsg(you && !G.hot ? 'Your turn: turn your cards up.' : nm + "'s turn.");
  await wait(you ? 700 : 400);
}
function capCar(c) { var m = $('#msg'); m.style.setProperty('--cc', c ? COLS[c.col].hex : 'transparent'); }
async function showPlay(e, c, you, who) {
  if (!$('#table')) matShow('', 'Tap: faster');   /* the planning panel is still up (a game swapped in mid-turn) */
  var T0 = $('#table'), sum = 0, f = e.cards.map(function (x) { return x.v; }).join(' + ');
  T0.innerHTML = tableWho(c) + tableCards(e.cards.length) + tableSum(0); artApply(T0);
  e.cards.forEach(function (x) { if (x.upg) UI.turn.lim += UPG[x.upg].lim; }); UI.turn.speed = e.speed;
  setMsg(who + (who === 'You' ? ' play ' : ' plays ') + (e.cards.length > 1 ? f + ': speed ' + e.speed : 'speed ' + e.speed) + '.');
  for (var k = 0; k < e.cards.length; k++) {   /* the cards turn over one by one and the total grows */
    await wait(you ? 380 : 90); var b = T0.querySelector('.cd.back'); if (!b) return; b.outerHTML = tableFace(e.cards[k]); artApply(T0); sum += e.cards[k].v; setSum(sum); if (you) sfx('card');
  }
  await wait(you ? 900 : 450);
}
/* the car drives space by space and stops at every corner line it crosses: the check, the heat and the spin happen there, in view */
async function drive(e, c, you, who, ms, gone) {
  var t = UI.turn, i = c.i, v = UI.vis[i], ks = e.to > e.from ? cornersIn(G, e.from, e.to) : []; UI.path = { car: i, to: e.to };
  for (var q = 0; q < ks.length; q++) {
    var k = ks[q], need = Math.max(0, t.speed - k.limit - t.lim), spin = need > v.eng, stop = spin ? k.p - 1 : k.p; if (t.seen[k.p]) continue; t.seen[k.p] = 1;
    await tween(i, Math.max(v.p, stop), ms * Math.max(0, stop - v.p)); if (gone()) return; UI.hitCorner = k.idx;
    if (spin) { t.spun = true; UI.path = null; setMsg('Speed ' + t.speed + ' in a ' + k.limit + ': too little heat!', 'warn'); await wait(you ? 900 : 450); return; }
    if (need) {
      if (you) sfx('burn'); setMsg((who === 'You' ? 'You burn ' : who + ' burns ') + need + ' heat: ' + t.speed + ' in a ' + k.limit + '.', 'warn'); pop('-' + need + ' heat', v.p, '#ff6a3a', 'fx-heat-flame');
      await payHeat(c, need); await wait(you ? 700 : 350);
    } else if (you) { sfx('clean'); setMsg('Corner limit ' + k.limit + ': speed ' + t.speed + ' is safe.', 'good'); pop('Safe', v.p, '#8cf0b4'); await wait(700); }
    if (gone()) return; UI.hitCorner = null;
  }
  if (!t.spun) await tween(i, e.to, ms * Math.abs(e.to - v.p)); UI.hitCorner = null; UI.path = null;
}
async function playEvents(ev) {
  var gP = G, gone = function () { return G !== gP; };
  for (var k = 0; k < ev.length; k++) {
    if (gone()) return; var e = ev[k]; if (e.car == null) continue; var c = G.cars[e.car]; if (!c) return;
    var v = UI.vis[e.car], nm = carName(e.car), you = c.human, who = you && !G.hot ? 'You' : nm, y = who === 'You', d;
    UI.focus = e.car;
    if (UI.mode === 'tutorial') coachEvent(e, you);
    if (e.car !== UI.lastCar) { UI.lastCar = e.car; var pe = ev.filter(function (x) { return x.t === 'play' && x.car === e.car; })[0]; await turnStart(c, you, pe ? pe.cards.length : 0); if (gone()) return; }
    var t = UI.turn;
    if (you && !G.hot) { var ph = { shift: 'shift', play: 'play', move: 'move', cool: 'react', boost: 'react', slip: 'react', corner: 'react', spin: 'react', done: 'discard', stall: 'discard' }[e.t]; if (ph) RACE.ph = ph; } tracker();
    if (e.t === 'play' || e.t === 'boost') RACE.spdT = e.speed; else if (e.t === 'done') RACE.spdT = 0;

    if (e.t === 'shift') {
      setMsg(who + (y ? ' shift' : ' shifts') + ' to gear ' + e.to + (e.cost ? ': costs 1 heat.' : '.')); var old = v.gear; v.gear = e.to; matNum();
      if (you) { sfx('gear'); document.querySelectorAll('.gb').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-g') === e.to); }); stickTo(e.to, old); if (e.cost) await payHeat(c, e.cost); await wait(800); }
    }
    else if (e.t === 'play') { if (!you) sfx('card'); await showPlay(e, c, you, who); }
    else if (e.t === 'cool') {
      if (you) { setMsg('You cool ' + e.n + ' heat back into the engine.', 'good'); await coolHeat(c, e.n); await wait(700); } else await coolHeat(c, e.n);
    }
    else if (e.t === 'boost') {
      t.speed = e.speed; sfx('boost'); setMsg(who + (y ? ' boost' : ' boosts') + ': pay 1 heat, add ' + e.add + '.'); await payHeat(c, 1);
      if (you) { await fly('#pDeck', '#table', 'card-back', 420); v.deck = Math.max(0, v.deck - e.flips.length); v.disc += e.flips.length; matNum(); }
      var tc = $('#table .tc'); if (tc && e.flips.length) { tc.insertAdjacentHTML('beforeend', tableFace({ card: e.flips[e.flips.length - 1], v: e.add })); artApply(tc); } setSum(e.speed); pop('Boost +' + e.add, v.p, '#ffd24a', 'fx-boost-flare'); await wait(you ? 900 : 450);
    }
    else if (e.t === 'adr') {
      if (e.used) { t.speed++; setSum(t.speed); RACE.spdT = t.speed; } if (you) { setMsg(e.used ? 'Adrenaline for being last: +1 speed.' : 'Adrenaline: cool 1 more, no extra speed.'); pop(e.used ? 'Adrenaline +1' : 'Adrenaline: cool +1', v.p, '#ffd24a'); await wait(1000); }
      else if (e.used) { setMsg(nm + ' is last: adrenaline, +1 speed.'); await wait(450); }
    }
    else if (e.t === 'move') {
      d = Math.abs(e.to - e.from); if (d) { setMsg(who + (y ? ' drive ' : ' drives ') + plural(d, 'space') + '.'); sfx('engine'); await drive(e, c, you, who, you ? 280 : Math.max(110, Math.min(350, 1250 / d)), gone); if (gone()) return; if (!t.spun) await wait(you ? 350 : 100); }
      else { setMsg(who + (y ? ' stay' : ' stays') + ' on this space.'); await wait(500); }
    }
    else if (e.t === 'slip') {
      if (!t.spun) { sfx('slip'); d = e.to - e.from; setMsg(who + (y ? ' slipstream: ' : ' slipstreams: ') + d + ' free spaces.'); pop('Slipstream +' + d, v.p, '#8ce6ff', 'fx-slipstream-streaks'); await drive(e, c, you, who, you ? 420 : 300, gone); if (gone()) return; if (!t.spun) await wait(you ? 500 : 150); }
    }
    else if (e.t === 'corner') { if (!t.seen[e.p]) { v.eng = Math.max(0, v.eng - e.cost); matNum(); } }   /* already played at the corner line, in drive() */
    else if (e.t === 'spin') {
      sfx('spin'); setMsg(y ? 'You spin out: all heat gone, gear 1.' : nm + ' spins out: back to gear 1.', 'warn'); pop('SPIN OUT', e.to, '#ff4d3a', 'fx-spinout-smoke'); raceSpin(e); v.rot = 1; await tween(e.car, e.to, 500); await wait(you ? 700 : 400); v.rot = 0;
      if (you) { await payHeat(c, v.eng); var gw = v.gear; v.gear = 1; matNum(); stickTo(1, gw); document.querySelectorAll('.gb').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === '1'); }); await wait(700); }
    }
    else if (e.t === 'finish') { setMsg(who + (y ? ' cross' : ' crosses') + ' the finish line!', 'good'); banner(nm + ' crosses the line!', c.col, 'turn'); await wait(1100); }
    else if (e.t === 'discard') { if (e.n) { setMsg('You throw away ' + plural(e.n, 'card') + '.'); await flyMany(e.n, '#hand', '#pDisc', 'card-back', function () { v.disc++; }); } }
    else if (e.t === 'stall') { setMsg(who + (y ? ' have' : ' has') + ' too few cards: no move, gear 1.', 'warn'); pop('No move', v.p, '#ff8f7a'); await wait(you ? 1600 : 900); }
    else if (e.t === 'done') await turnEnd(c, you, y, nm);
    if (gone()) return;
  }
  UI.redraw();
}
async function turnEnd(c, you, y, nm) {   /* played cards go to the discard pile, new ones come from the deck; then the numbers are the real ones again */
  var v = UI.vis[c.i], g0 = G;
  if (you && !c.fin) {
    var up = document.querySelectorAll('#table .tc .cd'), got = v.deck - c.deck.length;
    if (up.length) { $('#table .tc').style.visibility = 'hidden'; await Promise.all([].map.call(up, function (e) { return fly(e, '#pDisc', 'card-back', 480); })); }
    if (G !== g0) return; if (!$('#table')) matShow(tableWho(c), 'Tap: faster');
    setMsg(got > 0 ? 'You draw ' + plural(got, 'card') + '.' : 'Deck empty: the discard is shuffled in.'); $('#table').innerHTML = tableWho(c) + '<span class="tc"></span>';
    for (var k = 0; k < Math.min(4, got > 0 ? got : 3); k++) { sfx('card'); await fly('#pDeck', '#table', 'card-back', 260); if (G !== g0) return; if ($('#table .tc')) { $('#table .tc').insertAdjacentHTML('beforeend', '<span class="cd back" data-art="card-back"></span>'); artApply($('#table')); } }
    await wait(350);
  }
  if (G !== g0) return; visSync(c.i); matNum(); hud(); tracker();
  if (you) { var pl = rankList(G).indexOf(c.i) + 1; setMsg((y ? 'You are' : nm + ' is') + ' ' + ord(pl) + ' of ' + G.cars.length + '.'); await wait(700); } else await wait(200);
}
async function roundEnd(n) {   /* a breath between rounds: the camera comes home to your car before you plan */
  var c = matC(); UI.focus = c.i; UI.pops = []; UI.skipStep = false; UI.hitCorner = UI.path = null; if (c.fin || noAnim()) return;
  matShow('<span class="rend"><b>Round ' + n + ' done</b><small>' + rankList(G).slice(0, 6).map(function (i, k) { return '<i style="--cc:' + COLS[G.cars[i].col].hex + '">' + (k + 1) + ' ' + esc(G.cars[i].human && !G.hot ? 'You' : G.cars[i].name.split(' ')[0]) + '</i>'; }).join('') + '</small></span>', '');
  capCar(c); setMsg(G.hot ? 'End of round ' + n + '.' : 'End of round ' + n + ': you are ' + ord(rankList(G).indexOf(c.i) + 1) + '.'); await wait(1500);
}

/* ---------- canvas: the car on the move is a lifted playing piece; dots show the spaces still to drive ---------- */
function pathDraw(now) {
  var p = UI.path; if (!UI.busy || !p || !UI.vis[p.car]) return; var tk = T(G), c = G.cars[p.car], v = UI.vis[p.car], ln = laneOf(p.car), q;
  cx.fillStyle = 'rgba(255,255,255,.85)'; for (var s = Math.floor(v.p + .5) + 1; s < p.to; s++) { q = tk.space(s, ln); cx.beginPath(); cx.arc(q.x, q.y, 7, 0, 7); cx.fill(); }
  q = tk.space(p.to, ln); cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); cx.lineWidth = 6; cx.strokeStyle = COLS[c.col].hex; cx.fillStyle = 'rgba(255,255,255,.22)'; rr(-tk.seg / 2 + 6, -23, tk.seg - 12, 46, 8); cx.fill(); cx.stroke(); cx.restore();
}
function carBase(c, p) {   /* under every car: a piece's shadow; under the car on the move also a ring in its colour. Returns the lift scale */
  var v = UI.vis[c.i], act = UI.busy && UI.focus === c.i, L = v.lift || 0; v.lift = L + ((v.go ? 1 : 0) - L) * .2;
  if (act) { cx.save(); cx.lineWidth = 6; cx.strokeStyle = COLS[c.col].hex; cx.fillStyle = 'rgba(255,255,255,.20)'; cx.beginPath(); cx.ellipse(p.x, p.y, 54, 34, p.a, 0, 7); cx.fill(); cx.stroke(); cx.restore(); }
  cx.save(); cx.fillStyle = 'rgba(0,0,0,' + (.42 - .14 * L) + ')'; cx.translate(p.x + 4 + 9 * L, p.y + 6 + 14 * L); cx.rotate(p.a); rr(-40, -18, 80, 36, 14); cx.fill(); cx.restore();
  return 1 + .14 * L;
}
