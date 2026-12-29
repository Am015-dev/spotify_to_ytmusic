/* The round as people play it: everybody chooses, "Reveal!", then the cars move one by one from the front. Drawing is in table.js. */
var G = null;
var UI = { sel: [], gear: 1, busy: false, seat: 0, vis: [], act: -1, whole: false, stage: null, fast: /[?&]fast=1/.test(location.search), set: { track: 'canyon', laps: 0, opp: 3, hum: 1, diff: 'normal', sup: true, speed: 'pack', exp: [1, 2, 3, 4], xv: 2, f: { track: 'canyon', laps: 0, opp: 3, hum: 1, diff: 'normal', garage: 'regular', cond: true, aut: false, rlvl: 2, arch: false } } };
window.ANIM = true; window.AIDELAY = 1;
function setSeed(n) { if (G) G.rs = n >>> 0; }

/* ---------- time: calm (1), fast (0.5) or a stop after each rival; a tap hurries the rest of that car's turn ---------- */
var SPEEDS = { pack: { n: 'Together', k: 1 }, calm: { n: 'One by one', k: 1 }, fast: { n: 'Fast', k: .5 }, tap: { n: 'Wait for my tap', k: 1 } };
function brisk() { return !!UI.stage || UI.set.speed === 'pack' && !G.hot && !G.tour && !G.cars.some(function (c) { return c.legend; }); }   /* all rivals between two moments of mine drive at the same time */
function noAnim() { return UI.fast || window.ANIM === false; }
function paceK() { return (window.AIDELAY || 1) * (SPEEDS[UI.set.speed] || SPEEDS.calm).k * (UI.skip && !(G && G.cars[UI.act] && G.cars[UI.act].human) ? .02 : UI.hurry ? .2 : 1); }
function sideB(txt, f) { var b = $('#againB'), p = phone(), skip = /^Skip/.test(txt); UI.again = skip ? null : f; $(p ? '#line' : '#mapw').append(b); b.textContent = p && skip ? 'Skip' : txt; b.hidden = p && !skip; b.onclick = f; }   /* phone: Skip stands in the line, Show again in the menu */
function wait(ms) {
  if (noAnim()) return new Promise(function (r) { setTimeout(r, 4); });
  return new Promise(function (r) { var left = ms, t = performance.now(); (function f() { if (window.GXR && GXR.isOpen()) { t = performance.now(); return setTimeout(f, 100); } var n = performance.now(), k = paceK(); left -= (n - t) / k; t = n; if (left <= 0) r(); else setTimeout(f, Math.max(4, Math.min(40, left * k))); })(); });
}
function read() { var m = $('#msg'), n = m.textContent.split(' ').filter(function (w) { return /\w/.test(w); }).length; return wait(n < 3 ? 0 : Math.max(0, n * 260 - (performance.now() - (m._at || 0)) / paceK())); }   /* the line on the screen stands as long as it takes to read, about 4 words a second, before the next one wipes it */
document.addEventListener('pointerdown', function (e) { if (UI.busy && !UI.asking && !(e.target.closest && e.target.closest('button,#modal'))) { UI.hurry = true; if (UI.onTap) UI.onTap(); } }, true);

/* ================= start ================= */
function visSync(i) { var c = G.cars[i], v = UI.vis[i]; v.eng = c.eng; v.max = Math.max(v.max || ENGINE0, c.eng); v.gear = c.gear; v.deck = c.deck.length; v.disc = c.disc.length; v.top = c.disc[c.disc.length - 1] || null; v.cards = []; v.adr = v.extra = 0; v.gone = gone(G, c) || (!!c.fin && G.phase !== 'resolve'); if (c.human) v.hand = c.hand.slice(); }
function startGame(o) {
  if (wait3(function () { startGame(o); })) return; if (window.ROAD3D) ROAD3D.hold = false;
  var s = o || UI.set; UI.stage = (o && o.stage) || null; UI.stRound = 1; UI.season = (o && o.season) || null; UI.wasFull = !!(o && o.full); if (!(o && o.cmp)) UI.cmpDef = null;
  if (s.upg) s = Object.assign({}, s, { full: true, garage: 'regular', n: s.hum + s.opp, humans: s.hum });   /* a journey race with garage cards */
  G = UI.season ? seasonRace(UI.season, { diff: s.diff, legTop: s.legTop, seed: s.seed }) : s.full ? newGame(Object.assign({}, s, { seed: s.seed != null ? s.seed : UI.seedArg })) : newGame({ track: s.track, laps: s.laps || undefined, n: s.hum + s.opp, humans: s.hum, diff: s.diff, seed: o && o.seed != null ? o.seed : UI.seedArg, climit: s.climit, lowheat: s.lowheat, cmp: s.cmp, rival: s.rival, sup: s.sup !== false, exp: o || s.hum + s.opp > 6 ? s.exp : undefined, tour: s.tour, less: s.less }); if (UI.season) G.tour = !!UI.season.tour;
  if (s.hum === 1) { G.cars[0].name = 'You'; G.cars[0].drv = ''; }
  if (UI.stage && UI.stage.setup) UI.stage.setup(G);
  window.G = G; UI.seat = 0; UI.sel = []; UI.busy = false; UI.asking = false; UI.act = -1; UI.whole = false; UI.rtok = (UI.rtok || 0) + 1; UI.rtok0 = UI.rtok; UI.last = null; UI.line = '';
  freshVis(); closeModal(); $('#game').inert = false; $('#game').classList.remove('attract'); $('#title').hidden = true; $('#title').innerHTML = ''; $('#game').hidden = false; $('#againB').hidden = true; $('#skipB').hidden = !UI.stage;
  drawRivals(); drawMat({}); now('plan'); MAP.tags = []; MAP.cam = null; buildMap(); liveStart();
  if (G.full && !UI.fast) return fullIntro(function () { closeModal(); G.cars.forEach(function (c) { visSync(c.i); }); drawRivals(); planFor(needPlans(G)[0]); }); while (G.drafting) { if (G.garage.wait) tuneSet(G, G.tune[0], false); else if (G.garage.swap) garageSwap(G, garageTurn(G), null); else garagePick(G, garageTurn(G), G.garage.market[0]); }
  planFor(needPlans(G)[0]);
}
function freshVis() { UI.vis = G.cars.map(function (c) { return { p: c.pos, lane: 0, cards: [] }; }); G.cars.forEach(function (c) { visSync(c.i); }); G.cars.slice().sort(function (a, b) { return a.tie - b.tie; }).forEach(function (c) { UI.vis[c.i].lane = 0; }); lanes(); }
function laneOf(c) { return c.side ? 1 + c.side : c.across ? .5 : c.spot || 0; }   /* 2, 3: beside the road; .5: across it (box 4) */
function lanes() { G.cars.forEach(function (c) { UI.vis[c.i].lane = laneOf(c); UI.vis[c.i].across = !!c.across; }); }
function where() {
  if (!G) return; var c = G.cars[UI.seat], rk = seenRank().indexOf(c.i) + 1;
  var wb = $('#wxB'); wb.hidden = !G.full; if (G.full) wb.textContent = G.weather ? WEATHERS[G.weather].name : 'This race';
  $('#where').innerHTML = UI.stage ? '<b>First game</b> ' + UI.stage.n + ' of 4, you ' + ord(rk) : '<b>' + (G.hot ? esc(nameOf(c.i)) : 'You') + ' ' + ord(rk) + '</b> of ' + G.cars.length + (G.laps > 1 ? ', lap ' + Math.max(1, Math.min(G.laps, Math.floor(Math.round(UI.vis[c.i].p) / T(G).N) + 1)) + ' of ' + G.laps : '');
}
function gapLine() {   /* where I am and why it matters, in one short line */
  var rk = rankList(G).filter(function (i) { return !gone(G, G.cars[i]); }), me = G.cars[UI.seat], k = rk.indexOf(me.i), all = rankList(G).indexOf(me.i) + 1; if (rk.length < 2) return '';
  var o = G.cars[rk[k ? k - 1 : 1]], d = Math.abs(o.pos - me.pos), n = nameOf(o.i);
  if (me.pos + nextCorner(me.pos).d > total(G)) n += '. ' + (total(G) - me.pos) + ' to the finish line';
  return k === 0 && all === 1 ? 'You lead, ' + (d ? d + ' ahead of ' + n : 'level with ' + n) + '.' : 'You are ' + ord(all) + (k ? d ? ', ' + d + ' behind ' + n : ', level with ' + n : '') + '.';
}

/* ================= choosing: gear, then cards ================= */
function planFor(ci) {
  if (ci == null) return startRound();
  if (slipFirst(ci)) return;   /* part 3 of the first game shows its thing first */
  commitRivals(G);   /* rivals fix their gear and cards now, face down, before they could see mine */
  G.cars.forEach(function (c) { var v = UI.vis[c.i]; v.ready = !c.human && !c.legend && !!c.plan; });
  UI.seat = ci; UI.sel = []; UI.places = UI.lost = null; UI.gear = G.cars[ci].gear; UI.busy = false; UI.act = -1; UI.hint = null; UI.touched = 0; UI.keepAll = false; visSync(ci); ringCar(ci); UI.vis.forEach(function (v) { v.mood = ''; }); ghost(null); setTags([]); drawRivals();
  $('#game').classList.remove('moving'); if (UI.last && !UI.stage && !G.hot) sideB('Show again', replay); else { UI.again = null; $('#againB').hidden = true; }
  if (G.hot) { say(''); $('#hand').innerHTML = ''; sheet('<h2>Pass to ' + esc(G.cars[ci].name) + '</h2><p>Only you may see this hand.</p><div class="col"><button class="btn go" id="rdy">Show my cards</button></div>', true); $('#rdy').onclick = function () { closeModal(); drawPlan(); lookAtMe(); }; return; }
  drawPlan(); lookAtMe(G.round === 1);
  clearTimeout(UI.idle); if (UI.stage) UI.idle = setTimeout(idleHelp, 9000);
}
function idleHelp() { if (!G || !UI.stage || UI.busy || G.phase !== 'plan' || UI.touched || !$('#modal').hidden) return; var p = suggestPlan(G, G.cars[UI.seat]); UI.hint = p; drawPlan(); say('Try gear ' + p.gear + ', then lay ' + plural(p.gear, 'card') + '.'); }
function planInfo() {   /* what the cards on my mat would do */
  return planFull(G.cars[UI.seat]);
}
function planFull(c) {   /* garage cards: the highest choice of brake cards, the average of every flip; what must be paid counts */
  var xs = UI.sel.map(function (j) { return c.hand[j]; }), r = cardsRange(G, c, xs), nx = r.plus + xs.filter(function (x) { return x === 'X'; }).length, base = xs.reduce(function (a, x) { var u = upgId(x); return a + (u ? UPG[u].sp : x === 'X' ? 0 : +x); }, 0), ch = xs.some(function (x) { return upgId(x) && UPG[upgId(x)].vals; }), s = Math.round(base + nx * avgSpeed(c));
  /* what I may still cool this turn can pay the corner too: cooling comes before the corner */
  var have = c.eng - r.heat - shiftCost(c, UI.gear, G), cl = (G.weather === 'cloud' && G.roads ? 0 : Math.min(heats(c), COOL[UI.gear] + r.cool + (G.adr.indexOf(c.i) >= 0 ? 1 : 0))) + Math.min(r.ice || 0, c.disc.filter(function (x) { return x === 'H'; }).length);
  var o = outcome(c, c.pos, landing(G, c, c.pos + s), s, r.lim, have + cl, nx ? 'about ' : ch ? 'up to ' : '', { base: base, nx: nx, must: [r.heat ? 'pay ' + r.heat + ' heat' : '', r.scrap ? 'scrap ' + r.scrap : ''].filter(Boolean).join(', ') }); o.short = Math.max(0, o.paid - have); return o;
}
function outcome(c, from, to, speed, ul, eng, about, more) {   /* corners on the way with their price, and the place where the car would rest */
  var tk = T(G), ks = cornersIn(G, from, to), left = eng, tags = [], spin = null, paid = 0;
  ks.forEach(function (k) {
    if (spin) return; var need = Math.max(0, speed - k.limit - ul); if (need) need += k.over; var kk = tk.list.filter(function (q) { return q.idx === k.idx; })[0], t = 'Limit ' + (k.limit + ul) + (about ? ', ' + about : ', you go ') + speed + ': ';
    if (need > left) { spin = k; tags.push(cornerTag(kk, t + 'you spin!', 'bad')); } else { left -= need; paid += need; tags.push(cornerTag(kk, t + (need ? need + ' heat' : 'fine'), need ? 'bad' : 'good')); }
  });
  if (!ks.length) { var nc = nextCorner(to), n0 = nextCorner(from); if (nc && n0 && from + n0.d <= total(G)) { kk = tk.list.filter(function (q) { return q.idx === (from + n0.d) % tk.N; })[0]; tags.push(cornerTag(kk, plural(from + n0.d - 1 - to + 1, 'space') + ' to the corner', 'name')); } }
  return Object.assign({ speed: speed, about: about, to: to, ks: ks, paid: paid, spin: spin, tags: tags, rest: spin ? spin.p - 1 : to, from: from }, more);
}
function drawPlan() {
  var c = G.cars[UI.seat], opts = gearOpts(c, G), need = needCards(c, UI.gear), h = '', full, cost = shiftCost(c, UI.gear, G);
  UI.sel = UI.sel.slice(0, need); full = UI.sel.length === need;
  for (var k = 0; k < UI.gear; k++) { var j = UI.sel[k], x = c.hand[j]; h += '<button class="place"' + (j != null ? ' data-back="' + j + '" aria-label="Take back: ' + esc(cardText(x)) + '"' : ' aria-label="Empty card place" tabindex="-1"') + '>' + (j != null ? phone() ? card(x, 'laid', upgId(x) ? valOf(x) : null) : '<span class="cd back laid">' + pic('back') + '<i>' + (x === 'X' ? '?' : upgId(x) ? valOf(x) : x) + '</i></span>' : '') + '</button>'; }
  var q = UI.sel.length ? planInfo() : null, stall = need < UI.gear;
  drawMat({ gear: UI.gear, from: c.gear, opts: opts, cards: h, sum: q ? (q.nx ? q.base + '+?' : q.speed) : '', acts: '<button class="btn go" id="goB"' + (full ? '' : ' disabled') + '>' + (full ? 'Ready' : UI.sel.length + ' of ' + need + ' laid') + '</button>' });
  now('plan'); $('#mat').classList.toggle('fresh', !UI.touched && !UI.sel.length); if (UI.hint) { var hb = $('#gears .g' + UI.hint.gear); if (hb) hb.classList.add('hint'); }
  drawHand({ sel: UI.sel, live: true, lit: !full }); $('#hand').classList.toggle('later', !UI.touched && !UI.hint && !UI.sel.length); where();   /* one thing at a time: the gears glow, the cards wait in a thin line */
  opts.forEach(function (o) { var b = $('#gears .g' + o.g); if (b) b.classList.toggle('lit', !UI.touched && !UI.hint); });   /* what I can touch now glows: gears and cards first, then the cards still missing, then Ready */
  if (q && full && !stall) { ghost({ i: c.i, from: c.pos, to: q.rest }); setTags(q.tags); peek(c.pos, q.rest); }
  else { ghost(null); var nc = nextCorner(c.pos), kk = nc && T(G).list.filter(function (z) { return z.idx === (c.pos + nc.d) % T(G).N; })[0]; setTags(kk && c.pos + nc.d <= total(G) ? [cornerTag(kk, 'Limit ' + nc.limit + ', ' + plural(nc.d, 'space') + ' ahead', 'name')] : []); }
  if (UI.note) { say(UI.note, 'warn'); UI.note = ''; }
  else if (UI.read) { say(UI.read); UI.read = ''; }
  else if (stall && full) say('Press Ready, or choose a lower gear. Too few cards: you would not move, and drop to gear 1.', 'warn');
  else if (full && q) say('Press Ready, or change your cards. Speed ' + q.about + q.speed + (q.spin ? ': too fast for the corner. You would spin.' : q.paid ? ': you pay ' + q.paid + ' heat in the corner' + (q.short ? '. Take back ' + q.short + ' first, or you spin.' : '.') : q.rest >= total(G) ? ': over the finish line!' : c.pos + nextCorner(c.pos).d > total(G) ? ': ' + (total(G) - q.rest) + ' short of the finish line.' : q.ks.length ? ': you take the corner safely.' : ': you stop before the corner.') + (q.must ? ' Also ' + q.must + '.' : ''), phone() ? q.spin ? 'warn' : '' : q.spin || q.paid ? 'warn' : 'good', q.spin ? 'Change your cards: you would spin.' : q.short ? 'Press Ready, then take back ' + q.short + ' heat.' : 'Press Ready: ' + (q.paid ? 'the corner costs ' + q.paid + ' heat.' : q.rest >= total(G) ? 'you cross the line!' : c.pos + nextCorner(c.pos).d > total(G) ? (total(G) - q.rest) + ' short of the finish.' : q.ks.length ? 'safe through the corner.' : 'you stop before the corner.'));
  else say(UI.sel.length ? 'Lay ' + plural(need - UI.sel.length, 'more card').replace('more cards', 'more cards') + '.' : UI.touched ? (cost && Math.abs(UI.gear - c.gear) > 1 ? 'Two gears at once costs ' + cost + ' heat' : 'Gear ' + UI.gear + (cost ? ' costs ' + cost + ' heat' : '')) + ': lay ' + plural(need, 'card') + '.' : UI.stage ? (UI.stage.say(UI.stRound === G.round, c) + (UI.stRound === G.round ? '' : ' ' + newRule(c))).trim() : ['Choose a gear, then lay that many cards.', !c.eng ? 'No heat left: stay within the limits.' + (heats(c) ? ' Gear 1 takes back up to ' + COOL[1] + ', gear 2 ' + COOL[2] + '.' : ' It comes back with a Heat card in your hand.') : G.round > 1 ? gapLine() : UI.cmpDef ? UI.cmpDef.goal.text : 'First over the line wins.', G.round > 1 && newRule(c)].filter(Boolean).join(' '));
  if (phone() && !UI.touched && !UI.sel.length && /^Choose a gear, then/.test($('#msg').textContent)) $('#msg').textContent = 'Choose a gear, lay that many cards.';
  if (!UI.touched && !UI.sel.length) { var mt = /^Choose a gear,( then)? /.exec($('#msg').textContent), mn = $('#msg').querySelector('span') || $('#msg'), tn = mn.firstChild; if (mt && tn && tn.nodeType === 3) { var rest = tn.splitText(mt[0].length), st = function (n) { var i = document.createElement('i'); i.className = 'st'; i.dataset.n = n; i.setAttribute('aria-hidden', 'true'); return i; }; var bx = document.createElement('span'); mn.insertBefore(bx, tn); bx.append(st(1), tn, st(2), rest); } }   /* the two steps carry the same marks as the stick and the cards */
  $('#goB').onclick = commit; wirePlan(c, opts);
}
function once(k) { if (lsGet('rr_t_' + k)) return false; lsSet('rr_t_' + k, '1'); return true; }
function heatHere(c) { var n = heats(c); return (n > 1 ? n + ' Heat cards fill ' + n : 'Heat fills 1') + ' of ' + handSize(G) + ' places and cannot be played. Gear 1 takes back ' + COOL[1] + ', gear 2 takes back ' + COOL[2] + '.'; }
function newRule(c) {   /* a card I meet for the first time gets its one sentence, once */
  UI.told = UI.told || {}; var r = UI.told.round === G.round && UI.told.G === G ? UI.told.t : '';
  if (!r) { if ((r = newRoad(c))) { } else if (c.hand.indexOf('X') >= 0 && !(UI.stage && heats(c)) && once('X')) r = 'A Stress card becomes your next speed card.'; else if (c.hand.indexOf('H') >= 0 && once('H')) r = heatHere(c); if (r) UI.told = { round: G.round, t: r, G: G }; }
  return r;
}
function newRoad(c) {   /* the added circuits: one sentence when the thing first lies in front of me or under me, once */
  var d = TRACKDEFS[G.track], N = T(G).N, near = function (key) { for (var k = 0; k <= 8; k++) if (inSpan(G, c.pos + k, key)) return true; return false; }, chic = d.chic && d.chic.some(function (q) { var e = T(G).list[q[0]].idx - ((c.pos % N) + N) % N; return e > 0 && e <= 12; });
  if (d.flood && inSpan(G, c.pos, 'flood') && c.gear > 1 && once('flood')) return 'You stand on water: any gear down costs 1 heat more.';
  if (d.tunnel && near('tunnel') && once('tunnel')) return 'In a tunnel you throw no cards away.';
  if (d.gravel && [0, 1, 2, 3, 4, 5, 6, 7, 8].some(function (k) { return onGravel(G, c.pos + k, 1); }) && once('gravel')) return 'End your turn on gravel: 1 heat. The inside is often clean.';
  if (chic && once('chic')) return 'Blue signs: two lines close together. Each one costs heat.';
  return '';
}
function wirePlan(c, opts) {
  var setGear = function (g) {
    var o = opts.filter(function (x) { return x.g === g; })[0]; UI.touched = 1; UI.hint = null;
    if (!o) UI.note = Math.abs(g - c.gear) > 2 ? 'The stick moves two gears at most.' : g < c.gear && inSpan(G, c.pos, 'flood') ? 'Down on water costs 1 heat more. You have too little.' : 'Two gears at once costs 1 heat. You have none.'; else { if (g !== UI.gear) sfx('gear'); UI.gear = g; } drawPlan();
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
  sfx('card'); UI.sel.push(j); if (UI.stage && c.hand[j] === 'X' && UI.sel.length < need) UI.read = 'Stress is a surprise: 1 to 4, turned over when you drive.'; if (upgId(c.hand[j]) && UPG[upgId(c.hand[j])].full && UI.sel.length < need) UI.read = UPG[upgId(c.hand[j])].name + ': ' + short(c.hand[j]); drawPlan(); var to = $('#mat .place[data-back="' + j + '"] .cd');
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
  clearTimeout(UI.idle); sfx('go'); UI.vis[c.i].hand = c.hand.slice(); UI.lost = UI.sel; var nx = needPlans(G)[0]; if (nx != null) planFor(nx); else startRound();
}

/* ================= the round ================= */
async function startRound() {
  var g0 = G, tok = UI.rtok = (UI.rtok || 0) + 1, off = function () { return G !== g0 || UI.rtok !== tok; }, shiftHeat = {};
  UI.busy = true; UI.hurry = false; UI.asking = false; $('#againB').hidden = true; now('drive'); setTags([]); ghost(null); clearTrails();
  G.cars.forEach(function (c) { var g = c.gear, h = c.human ? UI.vis[c.i].hand : null; visSync(c.i); if (h) UI.vis[c.i].hand = h; UI.vis[c.i].ready = false; });
  startResolve(G);
  G.order.forEach(function (i) { var p = G.cars[i].plan; if (!p) return; if (G.tour && i !== UI.seat) { UI.vis[i].ready = true; return; } UI.vis[i].gear = p.gear; UI.vis[i].cards = p.cards.map(function () { return { back: 1 }; }); });   /* everybody's stick and face-down cards, at the same moment; tournament: a gear stays secret until its car turns the cards over */
  UI.last = { vis: JSON.parse(JSON.stringify(UI.vis)), turns: [] };
  if (G.cars.length > 1) { say(brisk() ? '' : 'Everyone has chosen.'); drawRivals(); drawMat({}); drawHand(); await wait(brisk() ? 100 : 400); if (off()) return; $('#mapw').insertAdjacentHTML('beforeend', '<div id="reveal"><b>Reveal!</b></div>'); sfx('go'); await wait(brisk() ? 300 : 600); if ($('#reveal')) $('#reveal').remove(); if (off()) return; cheer(.5); await read(); if (off()) return; } else { drawMat({}); drawHand(); }
  $('#game').classList.toggle('moving', G.cars.length > 1); UI.turnB = true; if (UI.turnB) sideB('Skip to my turn', function () { UI.skip = true; UI.hurry = true; $('#againB').hidden = true; }); return driveResolve(null, g0, tok);
}
/* ev0 = the events of a question already answered elsewhere (dev hook, lessons). A newer driver (UI.rtok) retires this one. */
async function driveResolve(ev0, g0, tok) {
  g0 = g0 || G; if (tok == null) tok = UI.rtok = (UI.rtok || 0) + 1; var off = function () { return G !== g0 || UI.rtok !== tok; }, ev;
  if (ev0) { UI.asking = false; await playEvents(ev0, off); if (off()) return; }
  while (G.phase === 'resolve') {
    if (!G.pend) {
      if (brisk() && G.ri < G.order.length && !G.cars[G.order[G.ri]].human) { var pack = []; while (G.ri < G.order.length && !G.cars[G.order[G.ri]].human) pack.push(resolveNext(G)); UI.last.turns.push.apply(UI.last.turns, pack); await playPack(pack.filter(function (e) { return e.length; }), off); if (off()) return; continue; }
      var quiet = [], loud = null;
      while (!loud && G.ri < G.order.length && !G.cars[G.order[G.ri]].human) {
        var o = G.order[G.ri], was = aheadOf(o); ev = resolveNext(G); UI.last.turns.push(ev); var why = matters(o, was, ev); if (why) loud = { ev: ev, why: why }; else quiet.push(ev);
      }
      if (quiet.length) { await playQuiet(quiet, off); if (off()) return; }
      if (loud) { await playLoud(loud.ev, loud.why, off); if (off()) return; }
      else if (!quiet.length) { ev = resolveNext(G); if (ev.length) UI.last.turns.push(ev); await playEvents(ev, off); if (off()) return; }
    }
    while (G.pend) {
      UI.hurry = false; ev = await fullAsk(); if (off()) return; UI.asking = false; if (typeof ev === 'string') ev = slipChoice(G, false); await playEvents(ev, off); if (off()) return;
    }
  }
  G.cars.forEach(function (c) { visSync(c.i); if (UI.vis[c.i].gone) placeCar(c.i); }); UI.busy = false; UI.skip = false; UI.hurry = false; UI.act = -1; $('#againB').hidden = true; $('#game').classList.remove('moving'); setTags([]); drawRivals();
  if (UI.stage) { if (UI.stage.after(G)) return; } else if (G.over) { say('The race is over.', 'good'); await wait(1200); if (off()) return; return showResult(); }
  if (window.__noPlan) return; if (rivalsHome()) return offerEnd(); planFor(needPlans(G)[0]);
}
function rivalsHome() { return !G.offered && !G.over && !G.hot && !UI.season && !UI.cmpDef && G.cars.length > 1 && G.cars.every(function (c) { return c.i === UI.seat ? !c.fin : !!c.fin || !!c.out; }); }
function offerEnd() {
  G.offered = true; var me = UI.seat;
  sheet('<h2>All rivals are home</h2><p>You are ' + ord(rankList(G).indexOf(me) + 1) + ' of ' + G.cars.length + '. Nobody can change the places now.</p><div class="col"><button class="btn go" id="endR">See the result</button><button class="btn" id="onR">Drive on to the line</button></div>', true);
  $('#endR').onclick = function () { closeModal(); G.phase = 'over'; G.over = true; G.rank = rankList(G); if (UI.stage) { lsSet('rr_first', 'done'); UI.stage = null; $('#skipB').hidden = true; } showResult(); };
  $('#onR').onclick = function () { closeModal(); planFor(needPlans(G)[0]); };
}

/* ---------- which rivals get a moment of their own: only one who passes me, fills a space ahead of me, or spins ---------- */
function people() { return G.cars.filter(function (c) { return c.human && !gone(G, c); }); }
function aheadOf(i) { var r = rankList(G), k = r.indexOf(i); return people().filter(function (h) { return k < r.indexOf(h.i); }).map(function (h) { return h.i; }); }
function matters(i, was, ev) {   /* the one line said about him, or '' */
  var nm = nameOf(i).split(' ')[0], N = T(G).N, to = G.cars[i].pos, sp = ev.reduce(function (m, e) { return e.speed != null ? e.speed : m; }, 0);
  var spin = ev.filter(function (e) { return e.t === 'spin'; })[0]; if (spin) return nm + ' spins: speed ' + spin.speed + ' in a ' + spin.limit + ' corner' + (G.cars[i].out ? ' and is out of the race.' : '.');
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
/* a rival's turn as the book has it: cards up, the car drives, then what he does after it (cool, boost, 1 further, slipstream), then his corner */
async function rivalSteps(i, ev, off, pan) {
  var v = UI.vis[i], nm = nameOf(i);
  for (var k = 0; k < ev.length; k++) {
    var e = ev[k]; if (off()) return; if (!/^(play|shift|slipq|done)$/.test(e.t)) await read(); if (off()) return;
    if (e.t === 'move' || e.t === 'slip' || e.t === 'draft' || e.t === 'step') { if (e.to <= v.p) continue; if (e.t === 'step') say(stepSay(i, e.why)); if (e.t === 'draft') say(nm + ' drafts ' + e.n + ' further.'); var ms = Math.min(1300, driveMs(e.to - v.p)); setTags(MAP.tags.filter(function (t) { return t.spot && v.soon != null; })); sfx(e.t === 'slip' ? 'slip' : 'engine'); v.slip = e.t === 'slip'; if (v.slip) { v.extra = e.to - e.from; drawRivals(); say(nm + ' slipstreams ' + v.extra + ' further.'); } if (pan) lookAt(Math.round(v.p), e.to, ms); await drive(i, e.to, ms); v.slip = false; }
    else if (e.t === 'spin') { setTags([cornerTag(cornerAt(e.idx), 'Limit ' + e.limit + ', speed ' + e.speed + ': too fast', 'bad flash')]); await spinCar(i, e.to); }
    else if (e.t === 'cool') { say(nm + ' takes back ' + e.n + ' heat.'); await coolHeat(i, e.n); await wait(300); }
    else if (e.t === 'boost' || (e.t === 'adr' && e.used)) { showCards([e]); drawRivals(); sfx('boost'); v.fire = LIVE.t; say(e.t === 'boost' ? nm + ' boosts: ' + e.add + ' further.' : nm + ' is last: 1 further.'); if (e.t === 'boost' && !e.free) await payHeat(i, 1, 200); await wait(300); }
    else if (e.t === 'corner' && e.cost) { say(nm + ' pays ' + e.cost + ' heat: speed ' + e.speed + ', limit ' + e.limit + '.'); await payHeat(i, e.cost, 500 / e.cost); await wait(300); }
    else if (e.t === 'legcard' && e.ab != null) await fullEvent(e, i, v);
    else if (e.t === 'abil') { if (e.id === 'impede') { v.across = true; v.lane = .5; placeCar(i); } say(abilSay(i, e.id)); await wait(500); }
    else if (e.t !== 'play' && e.t !== 'shift') { showCards([e]); drawRivals(); }
  }
}
/* his own moment: point at him, move him, one line, let it rest */
async function playLoud(ev, line, off) {
  var i = ev[0].car, v = UI.vis[i], from = Math.round(v.p), over = / passes /.test(line);
  UI.turn = -1; UI.act = i; UI.hurry = false; ringCar(i); if (UI.turnB) $('#againB').hidden = !!UI.skip;
  showCards(ev.filter(function (e) { return e.t === 'play' || e.t === 'shift' || e.t === 'stall'; })); sfx('card'); drawRivals(); say(nameOf(i) + cardsLine(ev)); v.soon = ev.reduce(function (m, e) { return e.to > m ? e.to : m; }, from); if (v.soon - from < .5) delete v.soon; var rest = v.soon != null && !ev.some(function (e) { return e.t === 'spin'; }); setTags([rest ? Object.assign(sp(v.soon, laneFor(i, v.soon)), { txt: nameOf(i) + '\u2019s place', cls: 'name', spot: 1 }) : carTag(i, nameOf(i), 'name')]);   /* the 3D lens goes to him before he drives, and his stopping place is marked */
  await Promise.all([lookAt(from, ev.reduce(function (m, e) { return e.to > m ? e.to : m; }, from)), wait(700)]); if (off()) return;
  await rivalSteps(i, ev, off, true); delete v.soon; if (off()) return; await read(); if (off()) return; say(line, 'warn');
  if (over) { v.mood = 'grin'; drawRivals(); cheer(.8); sfx('cheer'); }
  await payOwed(i); if (off()) return; trail(i, from, Math.round(v.p)); await wait(1500); await read(); if (off()) return;
  visSync(i); placeCar(i); setTags([]); drawRivals(); where(); UI.act = -1; await tapToGo();
}
function stayLine(speed, me, who) { var n = me ? 'You' : who; return me && speed ? 'Both lanes ahead are full: you stay.' : speed === 0 ? 'Speed 0: ' + n + (me ? ' stay' : ' stays') + ' where ' + (me ? 'you are.' : 'it is.') : n + (me ? ' are' : ' is') + ' boxed in and cannot move.'; }
function pickable(x) { var u = upgId(x.card) && UPG[upgId(x.card)]; return !!(u && u.vals); }
function cardSays(x) { return pickable(x) ? UPG[upgId(x.card)].vals.join(' or ') : x.v; }
function cardsLine(ev) { var e = ev.filter(function (x) { return x.t === 'play'; })[0]; return e ? (e.cards.length > 1 ? ' plays ' + e.cards.map(cardSays).join(' + ') : '') + ': speed ' + e.speed + '.' : ': too few cards, no move.'; }
function payOwed(i) { var d = UI.vis[i].eng - G.cars[i].eng; return d > 0 ? payHeat(i, d, 600 / d) : d < 0 ? coolHeat(i, -d) : 0; }

/* a rival who changes nothing for me: the same steps, one car after the other from the front, only shorter and without moving my view */
async function playQuiet(list, off) {
  UI.turn = -1; UI.hurry = false; setTags([]); if (UI.turnB) $('#againB').hidden = !!UI.skip;
  for (var q = 0; q < list.length; q++) {
    var ev = list[q], i = ev[0].car, from = Math.round(UI.vis[i].p); UI.act = i; ringCar(i); showCards(ev.filter(function (e) { return e.t === 'play' || e.t === 'shift' || e.t === 'stall'; })); sfx('card'); drawRivals(); say(nameOf(i) + cardsLine(ev)); await wait(500); if (off()) return;
    await rivalSteps(i, ev, off); if (off()) return; await payOwed(i); if (off()) return; trail(i, from, Math.round(UI.vis[i].p));
    if (G.cars[i].fin) say(nameOf(i) + (G.cars[i].out ? ' is out of the race.' : ' crosses the finish line.')); await wait(G.cars[i].fin ? 1000 : 500); await read(); if (off()) return; visSync(i); placeCar(i); drawRivals(); where();
  }
  UI.act = -1; ringCar(-1); await tapToGo();
}
/* the first game: everybody between two moments of mine drives at the same time, one line says what it means for me */
async function playPack(list, off) {
  if (!list.length) return; var ids = list.map(function (ev) { return ev[0].car; }), me = Math.round(UI.vis[UI.seat].p), was = ids.map(function (i) { return Math.round(UI.vis[i].p); }), N = function (a) { return andList(a.map(nameOf)); };
  UI.turn = UI.act = -1; UI.hurry = false; ringCar(-1); setTags([]); if (UI.turnB) $('#againB').hidden = !!UI.skip; list.forEach(showCards); sfx('card'); drawRivals();
  var spun = list.filter(function (ev) { return ev.some(function (e) { return e.t === 'spin'; }); }).map(function (ev) { return ev[0].car; }), out = ids.filter(function (i) { return G.cars[i].out; }), home = ids.filter(function (i) { return G.cars[i].fin && !G.cars[i].out; }), past = ids.filter(function (i, k) { return was[k] <= me && G.cars[i].pos > me && spun.indexOf(i) < 0 && home.indexOf(i) < 0 && out.indexOf(i) < 0; }), v = function (a, one, many) { return N(a) + (a.length > 1 ? many : one); };
  var fast = past.length === 1 && (list[ids.indexOf(past[0])].filter(function (e) { return e.t === 'play'; })[0] || {}).speed;   /* a car that rolls past without a speed of its own has none to name */
  var line = [out.length ? v(out, ' is', ' are') + ' out of the race.' : '', home.length ? v(home, ' is', ' are') + ' over the line.' + (G.cars[UI.seat].fin || G.cars.some(function (o) { return o.fin && o.fin < G.round; }) ? '' : ' The furthest car this round wins.') : '', spun.length ? v(spun, ' spins', ' spin') + ': too fast for the corner.' : '', past.length ? v(past, ' passes', ' pass') + ' you' + (past.length > 1 || !fast ? '.' : ' at speed ' + fast + '.') : ''].filter(Boolean).slice(0, 2).join(' ') || (ids.every(function (i) { return G.cars[i].pos > me; }) ? v(ids, ' drives', ' drive') + ' on ahead.' : 'You are ' + ord(rankList(G).indexOf(UI.seat) + 1) + ' now.');
  await read(); if (off()) return; say(line, '', line); sfx('engine');
  await Promise.all(list.map(async function (ev) {
    var i = ev[0].car, V = UI.vis[i], from = Math.round(V.p), to = ev.reduce(function (m, e) { return /^(move|slip|draft|step)$/.test(e.t) ? Math.max(m, e.to) : m; }, from), sp = ev.filter(function (e) { return e.t === 'spin'; })[0];
    if (to > from) await drive(i, to, Math.min(1200, driveMs(to - from)) * (past.length || home.length || spun.length ? 1 : .4)); if (sp && !off()) await spinCar(i, sp.to); if (!off()) trail(i, from, Math.round(V.p));
  })); if (off()) return;
  past.forEach(function (i) { UI.vis[i].mood = 'grin'; }); if (past.length || home.length) { cheer(.8); sfx('cheer'); } await read(); if (off()) return;
  ids.forEach(function (i) { visSync(i); placeCar(i); }); drawRivals(); where(); await tapToGo();
}
async function tapToGo() { if (UI.set.speed === 'tap' && !UI.skip && !noAnim()) { say('Tap to go on.'); await new Promise(function (r) { UI.onTap = r; }); UI.onTap = null; } }

function spot(name) { var e = document.createElement('div'); e.id = 'spot'; e.innerHTML = card('back') + '<b>' + name + '</b>'; $('#mapw').append(e); return e; }   /* the pile a card goes to or comes from, shown for this one flight: a phone has no room for it otherwise */
function heatNew(k) { var t = UI.rtok0 + ':' + G.round; if (!UI.stage || UI.shown || noAnim() || UI.heatAt === t || !once('heat' + k)) return false; UI.heatAt = t; return true; }   /* first game: the Heat card on its way is seen slowly, each way once, one way a round */
/* ---------- one car: its cards turn over, it drives, pays its heat, rests ---------- */
function refresh(i) { if (i === UI.seat) { drawMat({}); drawHand(); } else drawRivals(); }
async function payHeat(i, n, ms) {   /* the fire on the car goes out in the moment the number drops. The first time in the first game a line says so, and nothing lies over my car */
  var v = UI.vis[i], mine = i === UI.seat, was = $('#msg').textContent, first = mine && n && v.eng && heatNew('out'), fires = Math.min(n, v.eng);
  if (first) { was = /^Two gears/.test(was) ? 'Two gears: ' : fires + ' heat paid: '; if (!/^Two/.test(was)) await read(); say(was + (fires > 1 ? fires + ' fires on your car go out.' : /^Two/.test(was) ? 'your car loses a fire.' : 'a fire on your car goes out.')); await wait(200); ms = 700; }
  for (var k = 0; k < n && v.eng > 0; k++) { sfx(mine ? 'burn' : 'card'); var H = document.querySelectorAll('#mat .engine .cd'), a = mine ? onCar(i) || H.length && H[H.length - 1].getBoundingClientRect() : null, q = carXY(i); v.eng--; puff(q.x, q.y - 14, 5, { c: '#ffffff', r: 6, g: 22 }); refresh(i); if (mine) await fly('H', a, '#mat .pile.disc .cd', k > 1 ? 220 : ms || 480); else await wait(ms || 300); v.disc++; v.top = 'H'; refresh(i); }
  if (first) await read();
}
function onCar(i) {   /* the stacks of a car as a small place in the window, or null (flat table, Classic look, out of the picture) */
  var c = on3() && window.FILM3 && window.R3 && R3.cars[i]; if (!c || !c.P.hy) return null; var q = new THREE.Vector3(-30, c.P.hy + 6, 0).applyMatrix4(c.lean.matrixWorld).project(R3.camera), b = $('#mapw').getBoundingClientRect(), x = b.left + (q.x + 1) / 2 * MAP.W, y = b.top + (1 - q.y) / 2 * MAP.H; return q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1 ? { left: x - 11, top: y - 15, width: 22, height: 30 } : null;
}
async function iceHeat(i, n) { var v = UI.vis[i]; for (var k = 0; k < n; k++) { var a = i === UI.seat && rectOf('#mat .pile.disc .cd'); v.disc = Math.max(0, v.disc - 1); sfx('card'); if (a) await fly('H', a, '#mat .engine .heat', 520); v.eng++; refresh(i); } v.top = (G.cars[i].disc.slice(-1)[0]) || null; }   /* deep cooling: out of the discard, back into the engine */
async function coolHeat(i, n) {
  var v = UI.vis[i], slow = i === UI.seat && heatNew('home'); for (var k = 0; k < n; k++) { var a = null; if (i === UI.seat) { var j = v.hand.lastIndexOf('H'); if (j >= 0) { a = rectOf('#hand .cd[data-i="' + j + '"]'); v.hand.splice(j, 1); } drawHand(); } sfx('card'); if (i === UI.seat) await fly('H', a || { left: innerWidth / 2 - 22, top: innerHeight - 80, width: 44, height: 60 }, onCar(i) || '#mat .engine .heat', slow ? 1500 : 700); v.eng++; refresh(i); }
}
async function playEvents(ev, off) {
  for (var k = 0; k < ev.length; k++) {
    if (off()) return; var e = ev[k]; if (e.car == null) continue; if (!UI.asking && k && !(e.t === 'move' && e.to > UI.vis[e.car].p)) await read(); if (off()) return;   /* the line stays while the car drives */
    var i = e.car, v = UI.vis[i], c = G.cars[i], me = c.human, you = me && !G.hot, nm = nameOf(i), s = function (a, b) { return nm + ' ' + (you ? a : b); };
    if (UI.turn !== i) { UI.turn = i; UI.hurry = false; if (me) UI.seat = i; UI.act = i; ringCar(i); setTags(me && !G.hot ? [] : [carTag(i, nm, 'name')]); drawRivals(); if (me) { drawMat({}); drawHand(); } v.t0 = v.p; if (!me) say(nm + (e.t === 'stall' ? '...' : ' turns the cards over.'));
      var far = ev.reduce(function (m, z) { return z.car === i && (z.t === 'move' || z.t === 'slip' || z.t === 'draft' || z.t === 'step') ? Math.max(m, z.to) : m; }, Math.round(v.p) + (me && e.t !== 'stall' ? ev.reduce(function (m, z) { return z.speed || m; }, 0) : 0)); if (UI.turnB) $('#againB').hidden = me || !!UI.skip; await lookAt(Math.round(v.p), far); await wait(brisk() ? 100 : 350); if (off()) return; }
    if (e.t === 'shift') { v.gear = e.to; if (e.cost) { say(UI.stage ? 'Two gears at once costs ' + e.cost + ' heat.' : s('shift', 'shifts') + (inSpan(G, c.pos, 'flood') && e.to < e.from ? ' down on water: ' : ' two gears: ') + e.cost + ' heat.'); await payHeat(i, e.cost); await wait(brisk() ? 0 : 500); } }
    else if (e.t === 'play') {
      if (v.cards.length !== e.cards.length) v.cards = e.cards.map(function () { return { back: 1 }; });
      for (var q = 0; q < e.cards.length; q++) { var x = e.cards[q]; v.cards[q] = { x: x.card, v: x.v, fresh: 1 }; if (x.flips) { v.deck = Math.max(0, v.deck - x.flips.length); v.disc += x.flips.length; } sfx('card'); refresh(i); v.cards[q].fresh = 0; await wait(e.cards.length > 1 && !brisk() ? 420 : 300); if (off()) return; }
      say(s('play', 'plays') + ' ' + (e.cards.length > 1 ? e.cards.map(function (x) { return cardSays(x) + (me && x.card === 'X' ? ' (Stress)' : ''); }).join(' + ') + ': ' : e.cards.length && me && e.cards[0].card === 'X' ? 'Stress: ' : '') + 'speed ' + (e.cards.some(pickable) ? e.speed + ' so far' : e.speed) + '.'); v.sp = e.speed; await wait(brisk() ? 100 : 700);
    }
    else if (e.t === 'cool') { say(me ? 'Heat from your hand: ' + (e.n > 1 ? e.n + ' fires burn' : 'a fire burns') + ' again.' : nm + ' takes back ' + e.n + ' heat.', me ? 'good' : ''); await coolHeat(i, e.n); await wait(me ? 700 : 450); }
    else if (e.t === 'boost') { say(s('boost', 'boosts') + (e.free ? ' for free: +' : ' for 1 heat: +') + e.add + '.'); if (!e.free) await payHeat(i, 1); sfx('boost'); v.fire = LIVE.t; var bq = carXY(i); puff(bq.x - Math.cos(bq.a) * 46, bq.y - Math.sin(bq.a) * 32, 16, { c: '#ff9a3c', r: 7, g: 24 }); v.deck = Math.max(0, v.deck - e.flips.length); v.disc += Math.max(0, e.flips.length - 1); v.cards.push({ x: String(e.add), v: e.add, fresh: 1 }); refresh(i); v.cards[v.cards.length - 1].fresh = 0; v.sp = e.speed; await wait(800); }
    else if (e.t === 'adr') { if (e.used) { v.adr = 1; v.sp++; refresh(i); say(s('are', 'is') + ' at the back: +1 speed.'); await wait(700); } }
    else if (e.t === 'move' || e.t === 'slip' || e.t === 'draft' || e.t === 'step') {
      if (e.t === 'step') say(stepSay(i, e.why));
      if (e.t === 'draft') { sfx('slip'); say(s('draft', 'drafts') + ' ' + plural(e.n, 'space') + ' further: no speed.'); }
      if (e.t === 'slip') { sfx('slip'); say(s('slipstream', 'slipstreams') + ' ' + plural(e.to - e.from, 'space') + ' further.'); }
      if (e.to > v.p) { var w1 = v.p; setTags([]); if (e.t === 'move') sfx('engine'); v.slip = e.t === 'slip'; lookAt(Math.round(v.p), e.to, driveMs(e.to - v.p)); await drive(i, e.to, driveMs(e.to - v.p)); v.slip = false; if (off()) return; if (me) await myPass(i, w1, off); if (off()) return; } else if (e.to === e.from) { say(stayLine(v.sp, me, nameOf(i))); await wait(700); }
    }
    else if (e.t === 'corner') { var kk = cornerAt(e.idx); setTags([cornerTag(kk, 'Limit ' + e.limit + ', speed ' + e.speed + ': ' + (e.cost ? e.cost + ' heat' : 'fine'), (e.cost ? 'bad' : 'good') + ' flash')]); if (e.cost) { say(s('pay', 'pays') + ' ' + e.cost + ' heat: ' + e.speed + ' in a ' + e.limit + ' corner.', me ? 'warn' : '', s('pay', 'pays') + ' ' + e.cost + ' heat.'); await payHeat(i, e.cost); await wait(500); } else if (me) { sfx('clean'); cheer(.45); var sl = ev.some(function (z) { return z.t === 'slip'; }); say('Corner ' + e.limit + ' at speed ' + e.speed + ': no heat.' + (sl ? ' Slipstream adds no speed.' : ''), 'good', sl ? 'Slipstream adds no speed: ' + e.speed + ' in a ' + e.limit + ' corner.' : ''); await wait(900); } }
    else if (e.t === 'spin') {
      kk = cornerAt(e.idx); setTags([cornerTag(kk, 'Limit ' + e.limit + ', speed ' + e.speed + ': too fast', 'bad flash')]); var ck = cornersIn(G, e.to, e.from).filter(function (z) { return z.idx === e.idx; })[0], cost = e.speed - e.limit + (ck ? ck.over : 0), had = v.eng, nX = function (h) { return h.filter(function (z) { return z === 'X'; }).length; }, more = nX(c.hand) - nX(v.hand || []); say(you && cost === e.speed - e.limit ? 'Speed ' + e.speed + ' minus limit ' + e.limit + ' is ' + cost + ' heat, you have ' + had + ': you spin.' : s('spin', 'spins') + ': speed ' + e.speed + ' costs ' + cost + ' heat, ' + (you ? 'you have ' : 'only ') + had + (you ? '.' : ' left.'), 'warn');
      await spinCar(i, e.to); if (off()) return; await payHeat(i, v.eng); await read(); if (off()) return; v.gear = 1; if (me) v.hand = v.hand.concat(c.hand.slice(-(c.hand.filter(function (x) { return x === 'X'; }).length - v.hand.filter(function (x) { return x === 'X'; }).length) || c.hand.length)); refresh(i); say(s('stop', 'stops') + ' before the corner: gear 1, Stress in hand.', 'warn'); await wait(1100); if (you && UI.stage && !UI.shown && !noAnim() && once('spin')) await spunSheet(e, cost, had, more); if (off()) return; setTags([]);
    }
    else if (e.t === 'finish') { say(s('cross', 'crosses') + ' the finish line!', 'good'); cheer(1); sfx('cheer'); if (me) $('#game').classList.add('won'); await wait(me ? 1700 : 900); $('#game').classList.remove('won'); }
    else if (e.t === 'out') { say(s('are', 'is') + ' out of the race: 0 points.', 'warn'); await wait(me ? 1700 : 900); }
    else if (e.t === 'discard' && e.n && !UI.swapped) { say('You put ' + plural(e.n, 'card') + ' away and draw new ones.'); await wait(300); }
    else if (e.t === 'stall') { say(s('have', 'has') + ' too few cards: no move, gear 1.', 'warn'); v.gear = 1; refresh(i); await wait(1200); }
    else if (e.t === 'done') await turnEnd(i, me, off); else await fullEvent(e, i, v, me, s);
  }
  await read();
}
function spunSheet(e, cost, had, x) {   /* the first spin of the first game: what it cost and what to do with it, until I go on */
  return new Promise(function (res) { sheet('<h2>You spun</h2><p>Speed ' + e.speed + ' in a ' + e.limit + ' corner costs ' + cost + ' heat. You had ' + had + '.</p><p>You go on from the last space before the corner, in gear 1.</p><p>' + plural(x, 'Stress card') + ' came into your hand. <b>Stress</b> is a surprise: speed 1 to 4, turned over when you drive.</p><div class="col"><button class="btn go" id="nextP">Drive on</button></div>', true); $('#nextP').onclick = function () { closeModal(); res(); }; });
}
function passed(i, was) {   /* the rivals my car has just gone past */
  return G.cars.filter(function (c) { return c.i !== i && !UI.vis[c.i].gone && UI.vis[c.i].p >= was && UI.vis[c.i].p < UI.vis[i].p && was <= UI.vis[c.i].p && Math.round(was) < Math.round(UI.vis[i].p); }).filter(function (c) { return !(UI.vis[c.i].p === was && G.cars[i].tie < c.tie); });
}
async function myPass(i, was, off) {   /* going past somebody has its own second: his face, the crowd, one word */
  var a = passed(i, was); if (!a.length || G.hot) return; a.forEach(function (c) { UI.vis[c.i].mood = 'gasp'; }); drawRivals(); cheer(1); sfx('cheer'); setTags([carTag(i, 'Past ' + andList(a.map(function (c) { return nameOf(c.i); })) + '!', 'good flash')]); await wait(brisk() ? 700 : 1000); if (!off()) setTags([]);
}
function driveMs(d) { return Math.max(800, Math.min(2000, 420 + d * 170)); }
async function spinCar(i, to) { var v = UI.vis[i]; v.mood = 'gasp'; if (i !== UI.seat) drawRivals(); gasp(); sfx('skid'); sfx('gasp'); if (!noAnim()) await new Promise(function (r) { var t0 = performance.now(), T1 = 900 * paceK(); (function f() { var t = Math.min(1, (performance.now() - t0) / T1); v.rot = 720 * t; placeCar(i); if (t < 1) requestAnimationFrame(f); else r(); })(); }); v.rot = 0; await drive(i, to, 600); }
async function turnEnd(i, me, off) {   /* the played cards go to the discard, I draw back to seven */
  var v = UI.vis[i], c = G.cars[i], from = Math.round(v.t0); trail(i, from, Math.round(v.p));
  if (me && !c.fin) {
    var had = v.hand.length, played = v.cards, P = document.querySelectorAll('#table .cd'); setDial(null); if (!noAnim()) { [].forEach.call(P, function (e) { e.style.visibility = 'hidden'; }); await Promise.all(played.map(function (x, k) { return P[k] ? fly(x.x, P[k], '#mat .pile.disc .cd', 420) : 0; })); if (off()) return; }
    visSync(i); var all = v.hand, z = had; now('draw'); drawMat({}); if (all.length > had) { var sw = UI.swapped, sp3 = sw && spot('Draw pile'); UI.swapped = 0; if (!UI.stage) say('You draw ' + plural(all.length - had, 'card') + '.'); for (z = had; z < all.length; z++) { v.hand = all.slice(0, z + 1); drawHand(); var e = $('#hand .cd[data-i="' + z + '"]'); if (e && !noAnim()) { e.style.visibility = 'hidden'; sfx('card'); var back = all[z] === 'H' && heatNew('in'); if (back) { await read(); say('Heat drawn: it blocks 1 place.'); } var sp2 = back && spot('Draw pile'); await fly(all[z], back ? sp2.firstChild : sp3 ? sp3.firstChild : '#mat .pile.deck .cd', e, back ? 1200 : sp3 ? 450 : brisk() ? 150 : 260); if (back) { await read(); sp2.remove(); } e.style.visibility = ''; } if (sp3) { await read(); say('Out: ' + sw + (all.length - had > UI.swapN ? ' and what you played' : '') + ', new: ' + andList(all.slice(had).map(function (x) { return x === 'H' || x === 'X' ? cardName(x) : upgId(x) ? valOf(x) : x; })) + '.'); await read(); sp3.remove(); } if (off()) return; } }
    v.hand = all; drawHand(); where(); await wait(brisk() ? 0 : 500); await read(); if (off()) return; now('drive');
  } else { await wait(me ? 800 : 1500); if (off()) return; visSync(i); drawRivals(); where(); if (!me) await tapToGo(); }
  setTags([]); UI.turn = -1;
}

/* ---------- my questions, one at a time, answered on the mat or on the track ---------- */
function askDiscard(first) {   /* throw away cards I do not want, then draw back to seven */
  var c = G.cars[G.pend.car]; if (UI.keepAll) { UI.keepAll = false; return Promise.resolve([]); }   /* said with Finish */
  var fx = G.event ? EVENTS.filter(function (e) { return e.id === G.event; })[0].fx : {}, may = fx.disc, most = fx.discmax || 99; UI.asking = true; now('throw'); var pick = first ? unfit(c).slice(0, most) : []; if (first) { once('swap'); UI.newAt = { G: G, r: G.round }; } ghost(null); UI.vis[c.i].hand = c.hand.slice();
  var tip1 = null, nx1 = nextCorner(c.pos); if (first && pick.length) { setTags([]); tip1 = document.createElement('div'); tip1.id = 'spot'; tip1.innerHTML = '<b>' + (nx1.d > 7 ? plural(nx1.d - 1, 'free space') + ' ahead: high cards help.' : 'Limit ' + nx1.limit + ' ahead: low cards help.') + '</b><span>Tap any cards to choose others.<br>Heat or Stress may come too.</span>'; $('#mapw').append(tip1); }
  return new Promise(function (res) {
    var fin = async function () { if (tip1) tip1.remove(); if (first && pick.length && !noAnim()) { drawMat({ acts: '' }); await swapOut(c, pick); } UI.vis[c.i].hand = c.hand.filter(function (x, j) { return pick.indexOf(j) < 0; }); now('draw'); drawMat({ acts: '' }); drawHand(); res(pick); };
    (function paint(note) {
      var far = nextCorner(c.pos).d > 7, tip = UI.stage && c.pos < total(G) ? c.hand.some(function (x) { return far ? x === '0' || x === '1' || x === '2' : x === '4' || x === '5'; }) ? (far ? 'Road ahead: tap low cards to swap them.' : 'Corner ahead: tap high cards to swap them.') : (far ? 'Road ahead: your high cards fit.' : 'Corner ahead: your low cards fit.') : ''; say(note || (first && pick.length ? 'The raised cards are too ' + (far ? 'slow for the straight' : 'fast for the corner') + '. Swap them for ' + pick.length + ' from your draw pile, by luck? Tap any card to raise or lower it. Stress and Heat stay.' : tip ? tip + ' You draw new ones for them. Stress and Heat stay.' : most === 1 ? 'Tap one card to throw away, or keep all.' : 'Tap cards you do not want' + (may ? ', ' + cardName(may) + ' too' : '') + '. You draw back to ' + handSize(G) + '.'), note ? 'warn' : '', note ? '' : first && pick.length ? 'Swap these ' + (far ? 'low' : 'high') + ' cards for random ones?' : tip ? tip : most === 1 ? 'Tap one card to swap it.' : 'Tap cards to swap. Stress and Heat stay.'); drawMat({ acts: (first && pick.length ? '<button class="btn" id="keepB">Keep</button>' : '') + '<button class="btn go slipq" id="discB">' + (pick.length ? 'Swap ' + plural(pick.length, 'card') : 'Keep all') + '</button>' }); drawHand({ sel: pick, raise: true, live: true, may: may, lit: !first && !/ fit\.$/.test(tip) });
      $('#discB').onclick = fin; if ($('#keepB')) $('#keepB').onclick = function () { pick = []; fin(); }; document.querySelectorAll('#hand .cd').forEach(function (b) { b.onclick = function () { var j = +b.dataset.i, x = c.hand[j], k = pick.indexOf(j); if ((x === 'H' || x === 'X') && x !== may) return paint(cardName(x) + ' cards must stay in your hand.'); if (k < 0 && pick.length >= most) pick.shift(); sfx('card'); if (k >= 0) pick.splice(k, 1); else pick.push(j); paint(); }; });
    })();
    if (UI.fast) setTimeout(fin, 10);
  });
}
/* "Show again": the last round's rivals drive once more on the table, nothing changes in the game */
async function replay() {
  var keep = UI.vis, L = UI.last, tok = UI.rtok = (UI.rtok || 0) + 1, g0 = G, off = function () { return G !== g0 || UI.rtok !== tok; }; if (!L || UI.busy) return;
  UI.busy = true; UI.hurry = false; UI.turnB = false; $('#againB').hidden = true; ghost(null); setTags([]); clearTrails(); now('drive'); var mine = keep[UI.seat]; UI.vis = JSON.parse(JSON.stringify(L.vis)); UI.vis[UI.seat] = mine; $('#game').classList.add('moving'); G.cars.forEach(function (c) { placeCar(c.i); }); drawMat({}); drawHand(); drawRivals();
  for (var k = 0; k < L.turns.length; k++) if (!G.cars[L.turns[k][0] && L.turns[k][0].car] || !G.cars[L.turns[k][0].car].human) { await playEvents(L.turns[k], off); if (off()) return; }
  UI.vis = keep; UI.last = null; UI.busy = false; UI.act = -1; $('#game').classList.remove('moving'); G.cars.forEach(function (c) { placeCar(c.i); }); drawRivals(); planFor(UI.seat); UI.last = L; sideB('Show again', replay);
}
/* test hooks */
UI.sim = function (n) { for (var i = 0; i < (n || 1); i++) { if (!G || G.over) return; if (G.phase === 'plan') { G.cars.forEach(function (c) { if (!c.plan) c.plan = aiPlan(G, c); }); startResolve(G); } while (G.phase === 'resolve') { if (G.pend) slipChoice(G, true); else resolveNext(G); } } };
window.UI = UI; window.RR = { newGame: newGame, performMove: submitPlan, validMoves: validMoves, sideToAct: sideToAct, checkInvariants: checkInvariants, start: startGame };
