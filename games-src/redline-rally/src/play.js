/* The round as people play it: everybody chooses, "Reveal!", then the cars move one by one from the front. Drawing is in table.js. */
var G = null;
var UI = { sel: [], gear: 1, busy: false, seat: 0, vis: [], act: -1, whole: false, stage: null, fast: /[?&]fast=1/.test(location.search), set: { track: 'sunline', laps: 1, opp: 2, hum: 1, diff: 'easy', sup: true, speed: 'calm', f: { track: 'canyon', laps: 0, opp: 3, hum: 1, diff: 'normal', garage: 'regular', cond: true, aut: false } } };
window.ANIM = true; window.AIDELAY = 1;
function setSeed(n) { if (G) G.rs = n >>> 0; }

/* ---------- time: calm (1), fast (0.5) or a stop after each rival; a tap hurries the rest of that car's turn ---------- */
var SPEEDS = { calm: { n: 'Calm', k: 1 }, fast: { n: 'Fast', k: .5 }, tap: { n: 'Wait for my tap', k: 1 } };
function noAnim() { return UI.fast || window.ANIM === false; }
function paceK() { return (window.AIDELAY || 1) * (SPEEDS[UI.set.speed] || SPEEDS.calm).k * (UI.skip && !(G && G.cars[UI.act] && G.cars[UI.act].human) ? .02 : UI.hurry ? .2 : 1); }
function sideB(txt, f) { var b = $('#againB'); b.textContent = txt; b.hidden = false; b.onclick = f; }
function wait(ms) {
  if (noAnim()) return new Promise(function (r) { setTimeout(r, 4); });
  return new Promise(function (r) { var left = ms, t = performance.now(); (function f() { var n = performance.now(), k = paceK(); left -= (n - t) / k; t = n; if (left <= 0) r(); else setTimeout(f, Math.max(4, Math.min(40, left * k))); })(); });
}
document.addEventListener('pointerdown', function (e) { if (UI.busy && !UI.asking && !(e.target.closest && e.target.closest('button,#modal'))) { UI.hurry = true; if (UI.onTap) UI.onTap(); } }, true);

/* ================= start ================= */
function visSync(i) { var c = G.cars[i], v = UI.vis[i]; v.eng = c.eng; v.gear = c.gear; v.deck = c.deck.length; v.disc = c.disc.length; v.top = c.disc[c.disc.length - 1] || null; v.cards = []; v.adr = 0; v.gone = gone(G, c) || (!!c.fin && G.phase !== 'resolve'); if (c.human) v.hand = c.hand.slice(); }
function startGame(o) {
  var s = o || UI.set; UI.stage = (o && o.stage) || null; UI.season = (o && o.season) || null; if (!(o && o.cmp)) UI.cmpDef = null;
  if (s.upg) s = Object.assign({}, s, { full: true, garage: 'regular', n: s.hum + s.opp, humans: s.hum });   /* a journey race with garage cards */
  G = UI.season ? seasonRace(UI.season, { diff: s.diff, legTop: s.legTop, seed: s.seed }) : s.full ? newGame(Object.assign({}, s, { seed: s.seed != null ? s.seed : UI.seedArg })) : newGame({ track: s.track, laps: s.laps, n: s.hum + s.opp, humans: s.hum, diff: s.diff, seed: o && o.seed != null ? o.seed : UI.seedArg, climit: s.climit, lowheat: s.lowheat, cmp: s.cmp, sup: s.sup !== false });
  if (s.hum === 1) { G.cars[0].name = 'You'; G.cars[0].drv = ''; }
  if (UI.stage && UI.stage.setup) UI.stage.setup(G);
  window.G = G; UI.seat = 0; UI.sel = []; UI.busy = false; UI.asking = false; UI.act = -1; UI.whole = false; UI.rtok = (UI.rtok || 0) + 1; UI.rtok0 = UI.rtok; UI.last = null; UI.line = '';
  freshVis(); closeModal(); $('#game').inert = false; $('#game').classList.remove('attract'); $('#title').hidden = true; $('#title').innerHTML = ''; $('#game').hidden = false; $('#againB').hidden = true; $('#skipB').hidden = !UI.stage;
  drawRivals(); drawMat({}); MAP.tags = []; MAP.cam = null; buildMap(); liveStart();
  if (G.full && !UI.fast) return fullIntro(function () { closeModal(); G.cars.forEach(function (c) { visSync(c.i); }); drawRivals(); planFor(needPlans(G)[0]); }); while (G.drafting) { if (G.garage.swap) garageSwap(G, garageTurn(G), null); else garagePick(G, garageTurn(G), G.garage.market[0]); }
  planFor(needPlans(G)[0]);
}
function freshVis() { UI.vis = G.cars.map(function (c) { return { p: c.pos, lane: 0, cards: [] }; }); G.cars.forEach(function (c) { visSync(c.i); }); G.cars.slice().sort(function (a, b) { return a.tie - b.tie; }).forEach(function (c) { UI.vis[c.i].lane = 0; }); lanes(); }
function lanes() { var N = T(G).N, seenAt = {}; G.cars.slice().sort(function (a, b) { return a.tie - b.tie; }).forEach(function (c) { var k = c.pos % N; UI.vis[c.i].lane = seenAt[k] ? 1 : 0; seenAt[k] = 1; }); }
function where() {
  if (!G) return; var c = G.cars[UI.seat], rk = rankList(G).indexOf(c.i) + 1;
  var wb = $('#wxB'); wb.hidden = !G.full; if (G.full) wb.textContent = G.weather ? WEATHERS[G.weather].name : 'This race';
  $('#where').innerHTML = UI.stage ? '<b>First game</b> ' + UI.stage.n + ' of 4' : '<b>' + (G.hot ? esc(nameOf(c.i)) : 'You') + ' ' + ord(rk) + '</b> of ' + G.cars.length + (G.laps > 1 ? ', lap ' + Math.max(1, Math.min(G.laps, Math.floor(c.pos / T(G).N) + 1)) + ' of ' + G.laps : '');
}
function gapLine() {   /* where I am and why it matters, in one short line */
  var rk = rankList(G).filter(function (i) { return !gone(G, G.cars[i]); }), me = G.cars[UI.seat], k = rk.indexOf(me.i), all = rankList(G).indexOf(me.i) + 1; if (rk.length < 2) return '';
  var o = G.cars[rk[k ? k - 1 : 1]], d = Math.abs(o.pos - me.pos), n = nameOf(o.i);
  return k === 0 && all === 1 ? 'You lead, ' + (d ? d + ' ahead of ' + n : 'level with ' + n) + '.' : 'You are ' + ord(all) + (k ? d ? ', ' + d + ' behind ' + n : ', level with ' + n : '') + '.';
}

/* ================= choosing: gear, then cards ================= */
function planFor(ci) {
  if (ci == null) return startRound();
  commitRivals(G);   /* rivals fix their gear and cards now, face down, before they could see mine */
  G.cars.forEach(function (c) { var v = UI.vis[c.i]; v.ready = !c.human && !c.legend && !!c.plan && !UI.stage; });
  UI.seat = ci; UI.sel = []; UI.gear = G.cars[ci].gear; UI.busy = false; UI.act = -1; UI.hint = null; UI.touched = 0; visSync(ci); ringCar(ci); UI.vis.forEach(function (v) { v.mood = ''; }); ghost(null); setTags([]); drawRivals();
  $('#game').classList.remove('moving'); if (UI.last && !UI.stage && !G.hot) sideB('Show again', replay); else $('#againB').hidden = true;
  if (G.hot) { say(''); $('#hand').innerHTML = ''; sheet('<h2>Pass to ' + esc(G.cars[ci].name) + '</h2><p>Only you may see this hand.</p><div class="col"><button class="btn go" id="rdy">Show my cards</button></div>', true); $('#rdy').onclick = function () { closeModal(); drawPlan(); lookAtMe(); }; return; }
  drawPlan(); lookAtMe(G.round === 1);
  clearTimeout(UI.idle); if (UI.stage) UI.idle = setTimeout(idleHelp, 9000);
}
function idleHelp() { if (!G || !UI.stage || UI.busy || G.phase !== 'plan' || UI.touched || !$('#modal').hidden) return; var p = suggestPlan(G, G.cars[UI.seat]); UI.hint = p; drawPlan(); say('Try gear ' + p.gear + ' and the ringed ' + (p.gear > 1 ? 'cards.' : 'card.')); }
function planInfo() {   /* what the cards on my mat would do */
  var c = G.cars[UI.seat]; if (G.full) return planFull(c); var sp = 0, nx = 0, ul = 0; UI.sel.forEach(function (j) { var x = c.hand[j], u = upgId(x); if (u) { sp += UPG[u].sp; ul += UPG[u].lim; } else if (x === 'X') nx++; else sp += +x; });
  var cost = Math.abs(UI.gear - c.gear) === 2 ? 1 : 0, s = Math.round(sp + nx * avgSpeed(c)), a = nx ? 'about ' : '';
  return outcome(c, c.pos, landing(G, c, c.pos + s), s, ul, c.eng - cost, a, { base: sp, nx: nx });
}
function planFull(c) {   /* garage cards: the highest choice of brake cards, the average of every flip; what must be paid counts */
  var xs = UI.sel.map(function (j) { return c.hand[j]; }), r = cardsRange(G, c, xs), nx = r.plus + xs.filter(function (x) { return x === 'X'; }).length, base = xs.reduce(function (a, x) { var u = upgId(x); return a + (u ? UPG[u].sp : x === 'X' ? 0 : +x); }, 0), ch = xs.some(function (x) { return upgId(x) && UPG[upgId(x)].vals; }), s = Math.round(base + nx * avgSpeed(c));
  return outcome(c, c.pos, landing(G, c, c.pos + s), s, r.lim, c.eng - r.heat - (Math.abs(UI.gear - c.gear) === 2 ? 1 : 0), nx ? 'about ' : ch ? 'up to ' : '', { base: base, nx: nx, must: [r.heat ? 'pay ' + r.heat + ' heat' : '', r.scrap ? 'scrap ' + r.scrap : ''].filter(Boolean).join(', ') });
}
function outcome(c, from, to, speed, ul, eng, about, more) {   /* corners on the way with their price, and the place where the car would rest */
  var tk = T(G), ks = cornersIn(G, from, to), left = eng, tags = [], spin = null, paid = 0;
  ks.forEach(function (k) {
    if (spin) return; var need = Math.max(0, speed - k.limit - ul); if (need) need += k.over; var kk = tk.list.filter(function (q) { return q.idx === k.idx; })[0], t = 'Limit ' + (k.limit + ul) + (about ? ', ' + about : ', you go ') + speed + ': ';
    if (need > left) { spin = k; tags.push(cornerTag(kk, t + 'you spin!', 'bad')); } else { left -= need; paid += need; tags.push(cornerTag(kk, t + (need ? need + ' heat' : 'fine'), need ? 'bad' : 'good')); }
  });
  if (!ks.length) { var nc = nextCorner(to), n0 = nextCorner(from); if (nc && n0) { kk = tk.list.filter(function (q) { return q.idx === (from + n0.d) % tk.N; })[0]; tags.push(cornerTag(kk, plural(from + n0.d - 1 - to + 1, 'space') + ' to the corner', 'name')); } }
  return Object.assign({ speed: speed, about: about, to: to, ks: ks, paid: paid, spin: spin, tags: tags, rest: spin ? spin.p - 1 : to, from: from }, more);
}
function hideHeat() { return !!(UI.stage && UI.stage.hide.heat); }
function drawPlan() {
  var c = G.cars[UI.seat], opts = gearOpts(c), need = needCards(c, UI.gear), h = '', full, cost = Math.abs(UI.gear - c.gear) === 2 ? 1 : 0;
  UI.sel = UI.sel.slice(0, need); full = UI.sel.length === need;
  for (var k = 0; k < UI.gear; k++) { var j = UI.sel[k], x = c.hand[j]; h += '<button class="place"' + (j != null ? ' data-back="' + j + '" aria-label="Take back: ' + esc(cardText(x)) + '"' : ' aria-label="Empty card place" tabindex="-1"') + '>' + (j != null ? '<span class="cd back laid">' + pic('back') + '<i>' + (x === 'X' ? '?' : upgId(x) ? valOf(x) : x) + '</i></span>' : '') + '</button>'; }
  var q = UI.sel.length ? planInfo() : null, stall = need < UI.gear;
  drawMat({ gear: UI.gear, from: c.gear, opts: opts, cards: h, sum: q ? (q.nx ? q.base + '+?' : q.speed) : '', paid: cost, acts: '<button class="btn go" id="goB"' + (full ? '' : ' disabled') + '>' + (full ? 'Ready' : 'Lay ' + (need - UI.sel.length) + (UI.sel.length ? ' more' : '')) + '</button>' });
  if (UI.hint) { var hb = $('#gears .g' + UI.hint.gear); if (hb) hb.classList.add('hint'); }
  drawHand({ sel: UI.sel, live: true, hint: UI.hint && UI.hint.idx }); where();
  if (q && full && !stall) { ghost({ i: c.i, from: c.pos, to: q.rest }); setTags(q.tags); peek(c.pos, q.rest); }
  else { ghost(null); var nc = nextCorner(c.pos), kk = nc && T(G).list.filter(function (z) { return z.idx === (c.pos + nc.d) % T(G).N; })[0]; setTags(kk ? [cornerTag(kk, 'Limit ' + nc.limit + ', ' + nc.d + ' ahead', 'name')] : []); }
  if (UI.note) { say(UI.note, 'warn'); UI.note = ''; }
  else if (UI.read) { say(UI.read); UI.read = ''; }
  else if (stall && full) say('Too few cards: you would not move, and drop to gear 1.', 'warn');
  else if (full && q) say('Speed ' + q.about + q.speed + (q.spin ? ': too fast for the corner. You would spin.' : q.paid ? ': you pay ' + q.paid + ' heat in the corner.' : q.ks.length ? ': you take the corner safely.' : ': you stop before the corner.') + (q.must ? ' Also ' + q.must + '.' : ''), q.spin || q.paid ? 'warn' : 'good');
  else say(UI.stage && G.round <= 2 && !UI.sel.length ? UI.stage.say(G.round, UI) : UI.sel.length ? 'Lay ' + plural(need - UI.sel.length, 'more card').replace('more cards', 'more cards') + '.' : UI.touched ? 'Gear ' + UI.gear + ': lay ' + plural(need, 'card') + '.' : [UI.stage ? '' : G.round > 1 ? gapLine() : 'First over the line wins.', (G.round > 1 && newRule(c)) || 'Choose your gear, then lay cards.'].join(' ').trim());
  $('#goB').onclick = commit; wirePlan(c, opts);
}
function once(k) { if (lsGet('rr_t_' + k)) return false; lsSet('rr_t_' + k, '1'); return true; }
function newRule(c) {   /* a card I meet for the first time gets its one sentence, once */
  if (UI.stage && UI.stage.n < 4) return ''; UI.told = UI.told || {}; var r = UI.told.round === G.round && UI.told.G === G ? UI.told.t : '';
  if (!r) { if (c.hand.indexOf('X') >= 0 && once('X')) r = 'A Stress card becomes your next speed card.'; else if (c.hand.indexOf('H') >= 0 && once('H')) r = 'Gear 1 or 2 puts Heat cards back.'; if (r) UI.told = { round: G.round, t: r, G: G }; }
  return r;
}
function wirePlan(c, opts) {
  var setGear = function (g) {
    var o = opts.filter(function (x) { return x.g === g; })[0]; UI.touched = 1; UI.hint = null;
    if (!o) UI.note = Math.abs(g - c.gear) > 2 ? 'The stick moves two gears at most.' : 'Two gears at once costs 1 heat. You have none.'; else { if (g !== UI.gear) sfx('gear'); UI.gear = g; } drawPlan();
  };
  document.querySelectorAll('#gears .gb').forEach(function (b) { b.onclick = function () { setGear(+b.dataset.g); }; });
  var kn = $('#gears .knob'); kn.onpointerdown = function (e) {   /* drag the stick, or tap a gear */
    e.preventDefault(); var box = $('#gears').getBoundingClientRect(); kn.setPointerCapture(e.pointerId); kn.classList.add('drag');
    kn.onpointermove = function (m) { kn.style.left = Math.max(12, Math.min(88, (m.clientX - box.left) / box.width * 100)) + '%'; kn.style.top = Math.max(12, Math.min(88, (m.clientY - box.top) / box.height * 100)) + '%'; };
    kn.onpointerup = kn.onpointercancel = function (m) { kn.onpointermove = null; var r = m.clientX > box.left + box.width / 2, d = m.clientY > box.top + box.height / 2; setGear((r ? 3 : 1) + (d ? 1 : 0)); };
  };
  document.querySelectorAll('#mat .place[data-back]').forEach(function (b) { b.onclick = function () { sfx('card'); UI.sel.splice(UI.sel.indexOf(+b.dataset.back), 1); drawPlan(); }; });
  document.querySelectorAll('#hand .cd').forEach(function (b) { var j = +b.dataset.i; dragCard(b, function () { lay(c, j); }); });
}
function lay(c, j) {
  UI.touched = 1; if (c.hand[j] === 'H') { UI.note = 'Heat cannot be played. Gear 1 or 2 puts it back.'; return drawPlan(); }
  var need = needCards(c, UI.gear), from = rectOf('#hand .cd[data-i="' + j + '"]'); if (UI.sel.length >= need) { if (need === 1) UI.sel = []; else { UI.note = 'Gear ' + UI.gear + ' holds ' + need + '. Tap a laid card to take it back.'; return drawPlan(); } }
  sfx('card'); UI.sel.push(j); if (upgId(c.hand[j]) && UPG[upgId(c.hand[j])].full && UI.sel.length < need) UI.read = UPG[upgId(c.hand[j])].name + ': ' + short(c.hand[j]); drawPlan(); var to = $('#mat .place[data-back="' + j + '"] .cd');
  if (to && !noAnim()) { to.style.visibility = 'hidden'; var x = c.hand[j]; fly(x, UI.dropAt || from, to, UI.dropAt ? 150 : 260).then(function () { if (to.isConnected) to.style.visibility = ''; }); } UI.dropAt = null;
}
function dragCard(b, act) {   /* drag the card onto the mat, or tap it */
  b.onclick = function () { if (b._dr) { b._dr = 0; return; } act(); };
  b.onpointerdown = function (e) {
    if (e.button > 0) return; var x0 = e.clientX, y0 = e.clientY, on = false, m = $('#mat');
    var over = function (q) { var r = m.getBoundingClientRect(); return q.clientY < r.bottom && q.clientY > r.top - 30 && q.clientX > r.left && q.clientX < r.right; };
    b.onpointermove = function (q) { var dx = q.clientX - x0, dy = q.clientY - y0; if (!on && Math.hypot(dx, dy) > 9) { on = true; b.setPointerCapture(e.pointerId); b.classList.add('lift'); } if (on) { b.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; m.classList.toggle('drop', over(q)); } };
    b.onpointerup = b.onpointercancel = function (q) { b.onpointermove = b.onpointerup = b.onpointercancel = null; m.classList.remove('drop'); if (!on) return; b._dr = 1; setTimeout(function () { b._dr = 0; }, 80); var hit = q.type === 'pointerup' && over(q); if (hit) UI.dropAt = b.getBoundingClientRect(); b.classList.remove('lift'); b.style.transform = ''; if (hit) act(); };
  };
}
function commit() {
  if (window.RRL && window.GXST && GXST.active()) RRL.n++;
  var c = G.cars[UI.seat], e = submitPlan(G, c.i, { gear: UI.gear, idx: UI.sel.slice(), boost: false }); if (e) { UI.note = 'Lay the cards your gear asks for.'; return drawPlan(); }
  clearTimeout(UI.idle); sfx('go'); UI.vis[c.i].hand = c.hand.slice(); var nx = needPlans(G)[0]; if (nx != null) planFor(nx); else startRound();
}

/* ================= the round ================= */
async function startRound() {
  var g0 = G, tok = UI.rtok = (UI.rtok || 0) + 1, off = function () { return G !== g0 || UI.rtok !== tok; }, shiftHeat = {};
  UI.busy = true; UI.hurry = false; UI.asking = false; $('#againB').hidden = true; setTags([]); ghost(null); clearTrails();
  G.cars.forEach(function (c) { var g = c.gear, h = c.human ? UI.vis[c.i].hand : null; visSync(c.i); if (h) UI.vis[c.i].hand = h; UI.vis[c.i].ready = false; });
  startResolve(G);
  G.order.forEach(function (i) { var p = G.cars[i].plan; if (!p) return; UI.vis[i].gear = p.gear; UI.vis[i].cards = p.cards.map(function () { return { back: 1 }; }); });   /* everybody's stick and face-down cards, at the same moment */
  UI.last = { vis: JSON.parse(JSON.stringify(UI.vis)), turns: [] };
  if (G.cars.length > 1) { say('Everyone has chosen.'); drawRivals(); drawMat({}); drawHand(); await wait(400); if (off()) return; $('#mapw').insertAdjacentHTML('beforeend', '<div id="reveal"><b>Reveal!</b></div>'); sfx('go'); await wait(600); if ($('#reveal')) $('#reveal').remove(); if (off()) return; cheer(.5); } else { drawMat({}); drawHand(); }
  $('#game').classList.toggle('moving', G.cars.length > 1); UI.turnB = !UI.stage || UI.stage.n > 2; if (UI.turnB) sideB('Skip to my turn', function () { UI.skip = true; UI.hurry = true; $('#againB').hidden = true; }); return driveResolve(null, g0, tok);
}
/* ev0 = the events of a question already answered elsewhere (dev hook, lessons). A newer driver (UI.rtok) retires this one. */
async function driveResolve(ev0, g0, tok) {
  g0 = g0 || G; if (tok == null) tok = UI.rtok = (UI.rtok || 0) + 1; var off = function () { return G !== g0 || UI.rtok !== tok; }, ev;
  if (ev0) { UI.asking = false; await playEvents(ev0, off); if (off()) return; }
  while (G.phase === 'resolve') {
    if (!G.pend) {
      var quiet = [], loud = null;
      while (!loud && G.ri < G.order.length && !G.cars[G.order[G.ri]].human) {
        var o = G.order[G.ri], was = aheadOf(o); ev = resolveNext(G); UI.last.turns.push(ev); var why = matters(o, was, ev); if (why) loud = { ev: ev, why: why }; else quiet.push(ev);
      }
      if (quiet.length) { await playQuiet(quiet, off); if (off()) return; }
      if (loud) { await playLoud(loud.ev, loud.why, off); if (off()) return; }
      else if (!quiet.length) { ev = resolveNext(G); if (ev.length) UI.last.turns.push(ev); await playEvents(ev, off); if (off()) return; }
    }
    while (G.pend) {
      if (G.full) { UI.hurry = false; ev = await fullAsk(); if (off()) return; UI.asking = false; if (typeof ev === 'string') ev = slipChoice(G, false); await playEvents(ev, off); if (off()) return; continue; }
      var t = G.pend.t, a; UI.hurry = false; a = await (t === 'boost' ? askBoost() : t === 'adr' ? askAdr() : t === 'slip' ? askSlip() : askDiscard()); if (off()) return; UI.asking = false;
      ev = t === 'boost' ? boostChoice(G, a) : t === 'adr' ? adrChoice(G, a) : t === 'slip' ? slipChoice(G, a) : discardChoice(G, G.pend.car, a);
      if (typeof ev === 'string') ev = discardChoice(G, G.pend.car, []); await playEvents(ev, off); if (off()) return;
    }
  }
  G.cars.forEach(function (c) { visSync(c.i); if (UI.vis[c.i].gone) placeCar(c.i); }); UI.busy = false; UI.skip = false; UI.hurry = false; UI.act = -1; $('#againB').hidden = true; $('#game').classList.remove('moving'); setTags([]); drawRivals();
  if (UI.stage) { if (UI.stage.after(G)) return; } else if (G.over) { say('The race is over.', 'good'); await wait(1200); if (off()) return; return showResult(); }
  if (window.__noPlan) return; planFor(needPlans(G)[0]);
}

/* ---------- which rivals get a moment of their own: only one who passes me, fills a space ahead of me, or spins ---------- */
function people() { return G.cars.filter(function (c) { return c.human && !gone(G, c); }); }
function aheadOf(i) { var r = rankList(G), k = r.indexOf(i); return people().filter(function (h) { return k < r.indexOf(h.i); }).map(function (h) { return h.i; }); }
function matters(i, was, ev) {   /* the one line said about him, or '' */
  var nm = nameOf(i).split(' ')[0], N = T(G).N, to = G.cars[i].pos, sp = ev.reduce(function (m, e) { return e.speed != null ? e.speed : m; }, 0);
  var spin = ev.filter(function (e) { return e.t === 'spin'; })[0]; if (spin) return nm + ' spins: speed ' + spin.speed + ' in a ' + spin.limit + ' corner.';
  var passed = aheadOf(i).filter(function (h) { return was.indexOf(h) < 0; }); if (passed.length) return nm + ' passes ' + (G.hot ? nameOf(passed[0]) : 'you') + ' with speed ' + sp + '.';
  if (!ev.some(function (e) { return e.t === 'move' && e.to > e.from; })) return '';
  var full = G.cars.filter(function (c) { return !gone(G, c) && c.pos % N === to % N; }).length >= 2;
  return full && people().some(function (h) { var d = to - h.pos; return G.order.indexOf(h.i) >= G.ri && d > 0 && d <= 12; }) ? nm + ' (speed ' + sp + ') fills a space ahead of you.' : '';
}
function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function showCards(ev) {   /* a computer car's gear and cards, put on its mat at once */
  ev.forEach(function (e) {
    var v = UI.vis[e.car]; if (!v) return;
    if (e.t === 'shift') v.gear = e.to;
    else if (e.t === 'play') { v.cards = e.cards.map(function (x) { if (x.flips) { v.deck = Math.max(0, v.deck - x.flips.length); v.disc += x.flips.length; } return { x: x.card, v: x.v }; }); v.sp = e.speed; }
    else if (e.t === 'boost') { v.cards.push({ x: String(e.add), v: e.add }); v.sp = e.speed; }
    else if (e.t === 'adr' && e.used) { v.adr = 1; v.sp++; }
    else if (e.t === 'stall') v.gear = 1; else quietFull(v, e);
  });
}
/* his own moment: point at him, move him, one line, let it rest */
async function playLoud(ev, line, off) {
  var i = ev[0].car, v = UI.vis[i], from = Math.round(v.p), to = G.cars[i].pos, over = / passes /.test(line);
  UI.turn = -1; UI.act = i; UI.hurry = false; ringCar(i); setTags([carTag(i, nameOf(i), 'name')]); if (UI.turnB) $('#againB').hidden = !!UI.skip;
  showCards(ev); sfx('card'); drawRivals(); say(line, 'warn'); await Promise.all([lookAt(from, ev.reduce(function (m, e) { return e.to > m ? e.to : m; }, from)), wait(700)]); if (off()) return;
  for (var k = 0; k < ev.length; k++) {
    var e = ev[k];
    if (e.t === 'spin') { setTags([cornerTag(cornerAt(e.idx), 'Limit ' + e.limit + ', speed ' + e.speed + ': too fast', 'bad flash')]); await spinCar(i, e.to); }
    else if ((e.t === 'move' || e.t === 'slip') && e.to > v.p) { setTags([]); sfx(e.t === 'slip' ? 'slip' : 'engine'); v.slip = e.t === 'slip'; var ms = Math.min(1300, driveMs(e.to - v.p)); lookAt(Math.round(v.p), e.to, ms); await drive(i, e.to, ms); v.slip = false; }
    if (off()) return;
  }
  if (over) { v.mood = 'grin'; drawRivals(); cheer(.8); sfx('cheer'); }
  await payOwed(i); if (off()) return; trail(i, from, Math.round(v.p)); await wait(1500); if (off()) return;
  visSync(i); placeCar(i); setTags([]); drawRivals(); where(); UI.act = -1; await tapToGo();
}
function payOwed(i) { var d = UI.vis[i].eng - G.cars[i].eng; return d > 0 ? payHeat(i, d, 600 / d) : d < 0 ? coolHeat(i, -d) : 0; }

/* the others: cards up together, cars drive together, heat goes where it goes, then they rest */
async function playQuiet(list, off) {
  var cars = list.map(function (ev) { return ev[0].car; }), names = cars.map(function (i) { return nameOf(i).split(' ')[0]; });
  UI.turn = -1; UI.act = -1; UI.hurry = false; ringCar(-1); setTags([]); if (UI.turnB) $('#againB').hidden = !!UI.skip;
  list.forEach(showCards);
  sfx('card'); drawRivals(); say(andList(names) + (cars.length > 1 ? ' drive' : ' drives') + '. Nothing changes for you.'); await wait(500); if (off()) return;
  sfx('engine');
  await Promise.all(list.map(async function (ev) {
    for (var k = 0; k < ev.length; k++) { var e = ev[k]; if ((e.t === 'move' || e.t === 'slip') && e.to > UI.vis[e.car].p) { var from = Math.round(UI.vis[e.car].p); await drive(e.car, e.to, Math.min(1300, driveMs(e.to - from))); if (off()) return; trail(e.car, from, e.to); } }
  })); if (off()) return;
  await Promise.all(cars.map(payOwed)); if (off()) return;
  var done = names.filter(function (n, k) { return G.cars[cars[k]].fin; }); if (done.length) say(andList(done) + (done.length > 1 ? ' cross' : ' crosses') + ' the finish line.');
  await wait(700); if (off()) return; cars.forEach(function (i) { visSync(i); placeCar(i); }); drawRivals(); where();
  await tapToGo();
}
async function tapToGo() { if (UI.set.speed === 'tap' && !UI.skip && !noAnim()) { say('Tap to go on.'); await new Promise(function (r) { UI.onTap = r; }); UI.onTap = null; } }

/* ---------- one car: its cards turn over, it drives, pays its heat, rests ---------- */
function refresh(i) { if (i === UI.seat) { drawMat({}); drawHand(); } else drawRivals(); }
async function payHeat(i, n, ms) {
  var v = UI.vis[i], mine = i === UI.seat; for (var k = 0; k < n && v.eng > 0; k++) { sfx(mine ? 'burn' : 'card'); var H = document.querySelectorAll('#mat .engine .cd'), a = mine && H.length ? H[H.length - 1].getBoundingClientRect() : null, q = carXY(i); v.eng--; puff(q.x, q.y - 14, 5, { c: '#ffffff', r: 6, g: 22 }); refresh(i); if (mine) await fly('H', a, '#mat .pile.disc .cd', ms || 480); else await wait(ms || 300); v.disc++; v.top = 'H'; refresh(i); }
}
async function coolHeat(i, n) {
  var v = UI.vis[i]; for (var k = 0; k < n; k++) { var a = null; if (i === UI.seat) { var j = v.hand.lastIndexOf('H'); if (j >= 0) { a = rectOf('#hand .cd[data-i="' + j + '"]'); v.hand.splice(j, 1); } drawHand(); } sfx('card'); if (a) await fly('H', a, '#mat .engine .heat', 520); v.eng++; refresh(i); }
}
async function playEvents(ev, off) {
  for (var k = 0; k < ev.length; k++) {
    if (off()) return; var e = ev[k]; if (e.car == null) continue;
    var i = e.car, v = UI.vis[i], c = G.cars[i], me = c.human, you = me && !G.hot, nm = nameOf(i), s = function (a, b) { return nm + ' ' + (you ? a : b); };
    if (UI.turn !== i) { UI.turn = i; UI.hurry = false; if (me) UI.seat = i; UI.act = i; ringCar(i); setTags(me && !G.hot ? [] : [carTag(i, nm, 'name')]); drawRivals(); if (me) { drawMat({}); drawHand(); } v.t0 = v.p; if (!me) say(nm + (e.t === 'stall' ? '...' : ' turns the cards over.'));
      var far = ev.reduce(function (m, z) { return z.car === i && (z.t === 'move' || z.t === 'slip') ? Math.max(m, z.to) : m; }, Math.round(v.p) + (me && e.t !== 'stall' ? ev.reduce(function (m, z) { return z.speed || m; }, 0) : 0)); if (UI.turnB) $('#againB').hidden = me || !!UI.skip; await lookAt(Math.round(v.p), far); await wait(350); if (off()) return; }
    if (e.t === 'shift') { v.gear = e.to; if (e.cost) { say(s('shift', 'shifts') + ' two gears: 1 heat.'); await payHeat(i, 1); await wait(500); } }
    else if (e.t === 'play') {
      if (v.cards.length !== e.cards.length) v.cards = e.cards.map(function () { return { back: 1 }; });
      for (var q = 0; q < e.cards.length; q++) { var x = e.cards[q]; v.cards[q] = { x: x.card, v: x.v, fresh: 1 }; if (x.flips) { v.deck = Math.max(0, v.deck - x.flips.length); v.disc += x.flips.length; } sfx('card'); refresh(i); v.cards[q].fresh = 0; await wait(e.cards.length > 1 ? 420 : 300); if (off()) return; }
      say(s('play', 'plays') + ' ' + (e.cards.length > 1 ? e.cards.map(function (x) { return x.v; }).join(' + ') + ': ' : '') + 'speed ' + e.speed + '.'); v.sp = e.speed; await wait(700);
      if (me && G.pend && (G.pend.t === 'boost' || G.pend.t === 'adr')) { var L = landing(G, c, c.pos + e.speed); var w0 = v.p; sfx('engine'); lookAt(Math.round(v.p), L, driveMs(L - v.p)); await drive(i, L, driveMs(L - v.p)); if (off()) return; await myPass(i, w0, off); if (off()) return; }   /* my car drives first, then I may push further */
    }
    else if (e.t === 'cool') { say(s('cool', 'cools') + ' ' + e.n + ' heat back into the engine.', me ? 'good' : ''); await coolHeat(i, e.n); await wait(me ? 700 : 450); }
    else if (e.t === 'boost') { say(s('boost', 'boosts') + (e.free ? ' for free: +' : ' for 1 heat: +') + e.add + '.'); if (!e.free) await payHeat(i, 1); sfx('boost'); var bq = carXY(i); puff(bq.x - Math.cos(bq.a) * 46, bq.y - Math.sin(bq.a) * 32, 16, { c: '#ff9a3c', r: 7, g: 24 }); v.deck = Math.max(0, v.deck - e.flips.length); v.disc += Math.max(0, e.flips.length - 1); v.cards.push({ x: String(e.add), v: e.add, fresh: 1 }); refresh(i); v.cards[v.cards.length - 1].fresh = 0; v.sp = e.speed; await wait(800); }
    else if (e.t === 'adr') { if (e.used) { v.adr = 1; v.sp++; refresh(i); say(s('are', 'is') + ' at the back: +1 speed.'); await wait(700); } }
    else if (e.t === 'move' || e.t === 'slip') {
      if (e.t === 'slip') { sfx('slip'); say(s('slipstream', 'slipstreams') + ' ' + plural(e.to - e.from, 'space') + ' further.'); }
      if (e.to > v.p) { var w1 = v.p; setTags([]); if (e.t === 'move') sfx('engine'); v.slip = e.t === 'slip'; lookAt(Math.round(v.p), e.to, driveMs(e.to - v.p)); await drive(i, e.to, driveMs(e.to - v.p)); v.slip = false; if (off()) return; if (me) await myPass(i, w1, off); if (off()) return; } else if (e.to === e.from) { say(s('are', 'is') + ' boxed in and cannot move.'); await wait(700); }
    }
    else if (e.t === 'corner') { var kk = cornerAt(e.idx); setTags([cornerTag(kk, 'Limit ' + e.limit + ', speed ' + e.speed + ': ' + (e.cost ? e.cost + ' heat' : 'fine'), (e.cost ? 'bad' : 'good') + ' flash')]); if (e.cost) { say(s('pay', 'pays') + ' ' + e.cost + ' heat: ' + e.speed + ' in a ' + e.limit + ' corner.', me ? 'warn' : ''); await payHeat(i, e.cost); await wait(500); } else if (me) { sfx('clean'); cheer(.45); say('Corner ' + e.limit + ' at speed ' + e.speed + ': no heat.', 'good'); await wait(900); } }
    else if (e.t === 'spin') {
      kk = cornerAt(e.idx); setTags([cornerTag(kk, 'Limit ' + e.limit + ', speed ' + e.speed + ': too fast', 'bad flash')]); say(hideHeat() ? 'Too fast! You spin and stop before the corner, gear 1.' : s('spin', 'spins') + ': not enough heat for speed ' + e.speed + '.', 'warn');
      await spinCar(i, e.to); if (off()) return; await payHeat(i, v.eng); v.gear = 1; if (me && !hideHeat()) v.hand = v.hand.concat(c.hand.slice(-(c.hand.filter(function (x) { return x === 'X'; }).length - v.hand.filter(function (x) { return x === 'X'; }).length) || c.hand.length)); refresh(i); if (!hideHeat()) say(s('stop', 'stops') + ' before the corner: gear 1, Stress in hand.', 'warn'); await wait(1100);
    }
    else if (e.t === 'finish') { say(s('cross', 'crosses') + ' the finish line!', 'good'); cheer(1); sfx('cheer'); if (me) $('#game').classList.add('won'); await wait(me ? 1700 : 900); $('#game').classList.remove('won'); }
    else if (e.t === 'discard' && e.n) { say('You throw away ' + plural(e.n, 'card') + '.'); await wait(300); }
    else if (e.t === 'stall') { say(s('have', 'has') + ' too few cards: no move, gear 1.', 'warn'); v.gear = 1; refresh(i); await wait(1200); }
    else if (e.t === 'done') await turnEnd(i, me, off); else if (G.full) await fullEvent(e, i, v, me, s);
  }
}
function passed(i, was) {   /* the rivals my car has just gone past */
  return G.cars.filter(function (c) { return c.i !== i && !UI.vis[c.i].gone && UI.vis[c.i].p >= was && UI.vis[c.i].p < UI.vis[i].p && was <= UI.vis[c.i].p && Math.round(was) < Math.round(UI.vis[i].p); }).filter(function (c) { return !(UI.vis[c.i].p === was && G.cars[i].tie < c.tie); });
}
async function myPass(i, was, off) {   /* going past somebody has its own second: his face, the crowd, one word */
  var a = passed(i, was); if (!a.length || G.hot) return; a.forEach(function (c) { UI.vis[c.i].mood = 'gasp'; }); drawRivals(); cheer(1); sfx('cheer'); setTags([carTag(i, 'Past ' + andList(a.map(function (c) { return nameOf(c.i); })) + '!', 'good flash')]); await wait(1000); if (!off()) setTags([]);
}
function driveMs(d) { return Math.max(800, Math.min(2000, 420 + d * 170)); }
async function spinCar(i, to) { var v = UI.vis[i]; v.mood = 'gasp'; if (i !== UI.seat) drawRivals(); gasp(); sfx('skid'); sfx('gasp'); if (!noAnim()) await new Promise(function (r) { var t0 = performance.now(), T1 = 900 * paceK(); (function f() { var t = Math.min(1, (performance.now() - t0) / T1); v.rot = 720 * t; placeCar(i); if (t < 1) requestAnimationFrame(f); else r(); })(); }); v.rot = 0; await drive(i, to, 600); }
async function turnEnd(i, me, off) {   /* the played cards go to the discard, I draw back to seven */
  var v = UI.vis[i], c = G.cars[i], from = Math.round(v.t0); trail(i, from, Math.round(v.p));
  if (me && !c.fin) {
    var had = v.hand.length, played = v.cards, P = document.querySelectorAll('#table .cd'); setDial(null); if (!noAnim()) { [].forEach.call(P, function (e) { e.style.visibility = 'hidden'; }); await Promise.all(played.map(function (x, k) { return P[k] ? fly(x.x, P[k], hideHeat() ? '#gears, #mat .gate' : '#mat .pile.disc .cd', 420) : 0; })); if (off()) return; }
    if (hideHeat()) noStress(c); visSync(i); var all = v.hand, now = had; drawMat({}); if (all.length > had) { say('You draw back to ' + all.length + ' cards.'); for (now = had; now < all.length; now++) { v.hand = all.slice(0, now + 1); drawHand(); var e = $('#hand .cd[data-i="' + now + '"]'); if (e && !noAnim()) { e.style.visibility = 'hidden'; sfx('card'); await fly(all[now], hideHeat() ? '#mat .gate' : '#mat .pile.deck .cd', e, 260); e.style.visibility = ''; } if (off()) return; } }
    v.hand = all; drawHand(); where(); await wait(500);
  } else { await wait(me ? 800 : 1500); if (off()) return; visSync(i); drawRivals(); where(); if (!me) await tapToGo(); }
  setTags([]); UI.turn = -1;
}

/* ---------- my questions, one at a time, answered on the mat or on the track ---------- */
function ask(o) {   /* o: {say, yes, no, yesSmall, ghost, tags, on (selector that also says yes)} */
  UI.asking = true; say(o.say); ghost(o.ghost || null); setTags(o.tags || []); if (o.ghost) peek(o.ghost.from, o.ghost.to);
  drawMat({ acts: '<button class="btn ' + (o.calm ? 'go' : 'slipq') + '" id="noB">' + o.no + '</button><button class="btn ' + (o.calm ? 'slipq' : 'go') + '" id="' + (o.id || 'yesB') + '">' + o.yes + (o.small ? '<small>' + o.small + '</small>' : '') + '</button>' }); drawHand();
  return new Promise(function (res) {
    var fin = function (x) { ghost(null); setTags([]); drawMat({ acts: '' }); res(x); }, y = $('#' + (o.id || 'yesB')); y.onclick = function () { fin(true); }; $('#noB').onclick = function () { fin(false); };
    if (o.on && $(o.on)) { $(o.on).classList.add('ask'); $(o.on).onclick = y.onclick; } if ($('#ghostCar')) $('#ghostCar').onclick = y.onclick; if (UI.fast) setTimeout(function () { fin(false); }, 10);
  });
}
function pay(from, to, sp, lim, c, extra) { return outcome(c, from, to, sp, lim, c.eng - (extra || 0), ''); }
function askBoost() {
  var c = G.cars[G.pend.car], q = c.pl2, sp = q.speed; if (UI.stage && UI.stage.hide.boost) return Promise.resolve(false);
  var vals = c.deck.filter(isSpeed).map(Number); if (!vals.length) vals = c.disc.filter(isSpeed).map(Number); if (!vals.length) return Promise.resolve(false);
  var bad = vals.filter(function (v) { return cornerCost(G, q.from, landing(G, c, q.from + sp + v), sp + v, q.lim) > c.eng - 1; }).length; if (bad === vals.length) return Promise.resolve(false);   /* every card would spin me: no choice to make */
  var a = Math.round(avgSpeed(c)), L = landing(G, c, q.from + sp + a), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), o = outcome(c, q.from, L, sp + a, q.lim, c.eng - 1, 'about ');
  var pct = Math.round(bad / vals.length * 100), k = bad && (o.spin || o.ks[0]), tags = bad ? [] : o.ks.length ? o.tags : [];   /* risky: one tag with the odds, never a flat "you spin!" */
  if (k) tags = [cornerTag(T(G).list.filter(function (z) { return z.idx === k.idx; })[0], 'Limit ' + (k.limit + q.lim) + ': boost, ' + pct + '% spin', 'bad')];
  return ask({ id: 'boostY', calm: !!bad, say: 'Boost? Your next ' + (bad ? '' : 'speed ') + 'card adds ' + lo + ' to ' + hi + '.', yes: 'Boost', small: bad ? '1 heat, ' + pct + '% spin' : '1 heat', no: 'Stay', on: bad ? null : '#mat .pile.deck', ghost: { i: c.i, from: Math.round(UI.vis[c.i].p), to: Math.max(o.rest, Math.round(UI.vis[c.i].p)), tap: !bad }, tags: tags });
}
function askAdr() {
  var c = G.cars[G.pend.car], q = c.pl2, sp = G.pend.speed, L = landing(G, c, q.from + sp + 1), o = pay(q.from, L, sp + 1, q.lim, c); if (L <= UI.vis[c.i].p) return Promise.resolve(false);
  return ask({ say: 'You are at the back: drive 1 space further?', yes: '1 further', small: 'free', no: 'Stay', ghost: { i: c.i, from: Math.round(UI.vis[c.i].p), to: L, tap: 1 }, tags: o.ks.length ? o.tags : [] });
}
function askSlip() {
  var p = G.pend, c = G.cars[p.car], o = pay(p.from, p.L1, p.speed, p.lim, c), was = cornerCost(G, p.from, p.L0, p.speed, p.lim), n = p.L1 - p.L0; if (o.spin) return Promise.resolve(false);
  if (UI.stage && UI.stage.hide.slip) return Promise.resolve(false);
  return ask({ id: 'slipY', say: o.paid > was ? 'Slipstream: ' + n + ' further, past the corner for ' + (o.paid - was) + ' heat?' : 'You are behind a car: slipstream ' + n + ' further?', yes: plural(n, 'space'), small: o.paid > was ? (o.paid - was) + ' heat' : 'free', no: 'Stay', ghost: { i: c.i, from: p.L0, to: p.L1, tap: 1 }, tags: o.ks.length ? o.tags : [] });
}
function askDiscard() {   /* throw away cards I do not want, then draw back to seven */
  var c = G.cars[G.pend.car]; if (UI.stage && UI.stage.hide.disc) return Promise.resolve([]);
  UI.asking = true; var pick = []; ghost(null); UI.vis[c.i].hand = c.hand.slice();
  return new Promise(function (res) {
    var fin = function () { drawMat({ acts: '' }); drawHand(); res(pick); };
    (function paint(note) {
      say(note || 'Tap cards you do not want. You draw back to 7.', note ? 'warn' : ''); drawMat({ acts: '<button class="btn go slipq" id="discB">' + (pick.length ? 'Throw ' + pick.length + ' away' : 'Keep all') + '</button>' }); drawHand({ sel: pick, raise: true, live: true });
      $('#discB').onclick = fin; document.querySelectorAll('#hand .cd').forEach(function (b) { b.onclick = function () { var j = +b.dataset.i, x = c.hand[j], k = pick.indexOf(j); if (x === 'H' || x === 'X') return paint(cardName(x) + ' cards must stay in your hand.'); sfx('card'); if (k >= 0) pick.splice(k, 1); else pick.push(j); paint(); }; });
    })();
    if (UI.fast) setTimeout(fin, 10);
  });
}
/* "Show again": the last round's rivals drive once more on the table, nothing changes in the game */
async function replay() {
  var keep = UI.vis, L = UI.last, tok = UI.rtok = (UI.rtok || 0) + 1, g0 = G, off = function () { return G !== g0 || UI.rtok !== tok; }; if (!L || UI.busy) return;
  UI.busy = true; UI.hurry = false; UI.turnB = false; $('#againB').hidden = true; ghost(null); setTags([]); clearTrails(); var mine = keep[UI.seat]; UI.vis = JSON.parse(JSON.stringify(L.vis)); UI.vis[UI.seat] = mine; $('#game').classList.add('moving'); G.cars.forEach(function (c) { placeCar(c.i); }); drawMat({}); drawHand(); drawRivals();
  for (var k = 0; k < L.turns.length; k++) if (!G.cars[L.turns[k][0] && L.turns[k][0].car] || !G.cars[L.turns[k][0].car].human) { await playEvents(L.turns[k], off); if (off()) return; }
  UI.vis = keep; UI.last = null; UI.busy = false; UI.act = -1; $('#game').classList.remove('moving'); G.cars.forEach(function (c) { placeCar(c.i); }); drawRivals(); planFor(UI.seat); UI.last = L; sideB('Show again', replay);
}
/* test hooks */
UI.sim = function (n) { for (var i = 0; i < (n || 1); i++) { if (!G || G.over) return; if (G.phase === 'plan') { G.cars.forEach(function (c) { if (!c.plan) c.plan = aiPlan(G, c); }); startResolve(G); } while (G.phase === 'resolve') { if (G.pend) slipChoice(G, true); else resolveNext(G); } } };
window.UI = UI; window.RR = { newGame: newGame, performMove: submitPlan, validMoves: validMoves, sideToAct: sideToAct, checkInvariants: checkInvariants, start: startGame };
