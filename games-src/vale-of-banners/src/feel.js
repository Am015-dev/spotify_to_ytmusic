/* Vale of Banners: table feel. Drag dice, tiles and workers like real pieces; region outlines; estate pinch-zoom; the moment of every tile,
   the chain, points that fly, dice that tumble. Rules stay in engine.js: every drop becomes a legal move. */
var FEEL = { drag: null, cam: { z: 1, x: 0, y: 0 }, eat: 0, from: null };
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { } }
function wrap6(v) { return ((v - 1) % 6 + 6) % 6 + 1; }
function bumpOf(i) { return (UI.bump && UI.bump[i]) || 0; }
function effDie(i) { return wrap6(G.P[VB.actor(G)].dice[i] + bumpOf(i)); }
function stepsPaid() { var p = G.P[VB.actor(G)], n = 0; [0, 1].forEach(function (i) { if (bumpOf(i)) n += VB.cost(p, p.dice[i], effDie(i)); }); return n; }
function workersLeft() { return Math.max(0, G.P[VB.actor(G)].workers - stepsPaid()); }
var MEEPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a3.6 3.6 0 0 1 3.6 3.6c0 1-.4 1.9-1 2.5 3 .5 6.6 1.6 6.6 3.6 0 1.3-1.6 1.6-3.4 1.4l2.4 6.9c.2.6-.2 1-.8 1h-4.2L12 17l-3.2 4.5H4.6c-.6 0-1-.4-.8-1l2.4-6.9C4.4 13.8 2.8 13.5 2.8 12.2c0-2 3.6-3.1 6.6-3.6-.6-.6-1-1.5-1-2.5A3.6 3.6 0 0 1 12 2.5z" fill="#c0392b" stroke="#2a1208" stroke-width="1.2"/></svg>';

/* ---------- drag: the same as touching, with the hand. A piece in the hand lights what it can do; dropped on a lit thing it does it ---------- */
function ghostDraw(d) {
  var o = $('#ghost'); if (o) o.remove(); var g = d.g = h('div', { id: 'ghost', 'aria-hidden': 'true' });
  if (d.kind === 'die') g.appendChild(h('span.die.gdie', { text: effDie(d.idx) }));
  else if (d.kind === 'store') g.appendChild(hexEl(G.P[VB.actor(G)].store[d.idx], { size: 64 }));
  else if (d.kind === 'mtile') g.appendChild(hexEl(G.depots[Math.floor(d.idx / 10)][d.idx % 10], { size: 64 }));
  else g.innerHTML = MEEPLE;
  try { artApply(g); } catch (e) { } document.body.appendChild(g); ghostAt(d);
}
function ghostAt(d) { if (d.g) d.g.style.transform = 'translate(' + (d.x - 32) + 'px,' + (d.y - 64) + 'px)'; }
function mtileMove(d) { var v = Math.floor(d.idx / 10), k = d.idx % 10; return legalNow().filter(function (m) { return m.k === 'take' && m.v === v && m.slot === k && (UI.die == null ? ofDie(m, 0) || ofDie(m, 1) : ofDie(m, UI.die)); })[0]; }
function dragStart(d) {
  if (d.kind === 'mtile' && !mtileMove(d)) { FEEL.drag = null; return; }
  d.on = true; d.prev = { die: UI.die, sel: UI.sel }; document.body.classList.add('dragging', 'drag-' + d.kind); touch();
  if (d.kind === 'die') { if (UI.die !== d.idx) UI.bump = {}; UI.die = d.idx; UI.sel = null; }
  if (d.kind === 'store') UI.sel = d.idx;
  render(); ghostDraw(d); sfx('take');
}
function dropAt(d) {   /* the lit thing under the finger */
  var e = document.elementFromPoint(d.x, d.y); if (!e) return null;
  if (d.kind === 'die') return e.closest('#mk .tilebtn.glow') || e.closest('#es .cell.glow') || e.closest('#goods .gbtn.glow') || e.closest('#r-workers.glow');
  if (d.kind === 'store') return e.closest('#es .cell.glow');
  if (d.kind === 'mtile') return e.closest('#mk') ? null : e.closest('#store') || e.closest('#es') || e.closest('#dock');
  return e.closest('#dicerow .die:not(.used):not(.free)');
}
function dragMove(d) {
  ghostAt(d); [].forEach.call(document.querySelectorAll('.hov'), function (e) { e.classList.remove('hov'); });
  var e = dropAt(d); if (e) { e.classList.add('hov'); var x = peekText(e); if (x) lineSet(x); }
}
function dragEnd(d) {
  var e = dropAt(d), done = null, m; FEEL.from = d.g ? d.g.getBoundingClientRect() : null; document.body.classList.remove('dragging', 'drag-' + d.kind);
  if (e) {
    if (d.kind === 'mtile') { m = mtileMove(d); done = m && function () { doMove(m); }; }
    else if (d.kind === 'meeple') { var i = +e.id.replace('die-', ''), r = e.getBoundingClientRect(), k = d.x < r.left + r.width / 2 ? -1 : 1; done = function () { bump(i, k); }; }
    else if (/^mt-/.test(e.id)) { var q = e.id.split('-'); done = function () { doMove(litBy('take', function (x) { return x.v === +q[1] && x.slot === +q[2]; })[0]); }; }
    else if (/^ec-/.test(e.id)) { var ci = +e.id.slice(3); done = function () { tapCell(ci); }; }
    else if (/^gd-/.test(e.id)) { var g = +e.id.slice(3); done = function () { tapGoods(g); }; }
    else if (e.id === 'r-workers') done = tapWorkers;
  }
  var g0 = d.g; if (g0) { if (done) { g0.classList.add('snap'); setTimeout(function () { g0.remove(); }, 160); } else { g0.classList.add('back'); setTimeout(function () { g0.remove(); }, 260); } }
  if (done) { buzz(14); done(); } else { UI.die = d.prev.die; UI.sel = d.prev.sel; FEEL.from = null; render(); }
}
function bump(i, k) {   /* a worker steps onto the die: it turns one up or down */
  var p = G.P[VB.actor(G)], was = UI.bump[i]; if (UI.die !== i) UI.bump = {};
  UI.bump[i] = (UI.bump[i] || 0) + k; if (wrap6(p.dice[i] + UI.bump[i]) === p.dice[i]) delete UI.bump[i];
  if (stepsPaid() > p.workers && !legalNow().some(function (m) { return typeof m.die === 'number' && m.v === effDie(i) && (m.die === i || p.dice[0] === p.dice[1]) && m.k !== 'workers'; })) {   /* a lore tile's free step may still reach it */ if (was) UI.bump[i] = was; else delete UI.bump[i]; sfx('bad'); return lineSay('No worker left for that. A die can hire 2.'); }
  touch(); UI.die = i; UI.sel = null; noteOff(); sfx('dice'); render(); var de = $('#die-' + i); if (de && de.animate) de.animate([{ transform: 'rotate(' + k * 24 + 'deg) scale(1.15)' }, { transform: 'none' }], { duration: animMs(260) || 1 });
}
function feelDrag() {
  document.addEventListener('pointerdown', function (e) {
    var src = e.target.closest && e.target.closest('[data-drag]'); if (!src || !myTurn() || e.button > 0) return;
    FEEL.drag = { src: src, kind: src.getAttribute('data-drag'), idx: +src.getAttribute('data-idx'), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId };
  });
  addEventListener('pointermove', function (e) {
    var d = FEEL.drag; if (!d || e.pointerId !== d.pid) return; d.x = e.clientX; d.y = e.clientY;
    if (!d.on) { if (Math.hypot(d.x - d.x0, d.y - d.y0) < 9 || !myTurn()) return; dragStart(d); if (!FEEL.drag) return; }
    dragMove(d); e.preventDefault();
  }, { passive: false });
  addEventListener('pointerup', function (e) { var d = FEEL.drag; if (!d || e.pointerId !== d.pid) return; FEEL.drag = null; if (d.on) { FEEL.eat = Date.now(); dragEnd(d); } });
  addEventListener('pointercancel', function () { var d = FEEL.drag; FEEL.drag = null; if (d && d.on) { d.x = -9; d.y = -9; dragEnd(d); } });
  document.addEventListener('click', function (e) { if (FEEL.eat && Date.now() - FEEL.eat < 450) { e.stopPropagation(); e.preventDefault(); FEEL.eat = 0; } }, true);
}

/* ---------- estate: region outlines, zoom, camera ---------- */
var DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];   /* axial neighbours at 0, 60, ... 300 degrees (y down) */
function regionSvg(S, W, HH, p) {
  var key = {}, MP = VB.mapOf(p); MP.CELLS.forEach(function (c) { key[c.q + ',' + c.r] = c; });
  var plain = [], full = [];
  MP.CELLS.forEach(function (c) {
    var xy = cellXY(c, S, W, HH), done = MP.REGIONS[c.reg].cells.every(function (x) { return p.estate[x]; });
    DIRS.forEach(function (dv, k) {
      var n = key[(c.q + dv[0]) + ',' + (c.r + dv[1])]; if (n && n.reg === c.reg) return;
      var a1 = (k * 60 - 30) * Math.PI / 180, a2 = (k * 60 + 30) * Math.PI / 180, R = S * 1.0;
      var seg = 'M' + (xy.x + R * Math.cos(a1)).toFixed(1) + ' ' + (xy.y + R * Math.sin(a1)).toFixed(1) + 'L' + (xy.x + R * Math.cos(a2)).toFixed(1) + ' ' + (xy.y + R * Math.sin(a2)).toFixed(1);
      (done ? full : plain).push(seg);
    });
  });
  var sw = Math.max(2.2, S * 0.11);
  return '<svg class="regs" width="' + W + '" height="' + HH + '" viewBox="0 0 ' + W + ' ' + HH + '" aria-hidden="true">' +
    '<path d="' + plain.join('') + '" stroke="#1d140a" stroke-width="' + (sw * 1.9) + '" stroke-linecap="round" fill="none"/>' +
    '<path d="' + plain.join('') + '" stroke="#f4ecd8" stroke-width="' + sw + '" stroke-linecap="round" fill="none"/>' +
    '<path d="' + full.join('') + '" stroke="#ffd23a" stroke-width="' + (sw * 1.3) + '" stroke-linecap="round" fill="none"/></svg>';
}
function camApply(el, smooth) {
  var c = FEEL.cam, w = el || $('#esin'); if (!w) return;
  w.style.transition = smooth && !UI.fast ? 'transform ' + (animMs(420) / 1000) + 's cubic-bezier(.2,.8,.2,1)' : 'none';
  w.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px) scale(' + c.z + ')';
  var f = $('#zfit'); if (f) f.hidden = c.z <= 1.02; if (window.EST3) EST3.zoom(smooth ? 450 : 0);
}
function camClamp() { var c = FEEL.cam, W = L.ew, H = L.eh; c.z = Math.max(1, Math.min(2.6, c.z)); c.x = Math.min(0, Math.max(W - W * c.z, c.x)); c.y = Math.min(0, Math.max(H - H * c.z, c.y)); if (c.z <= 1.001) { c.z = 1; c.x = 0; c.y = 0; } }
function camTo(ci, z) {   /* glide so cell ci is in view; returns a promise when settled */
  if (UI.fast || !L.ew) return Promise.resolve(); var c = FEEL.cam, cell = VB.mapOf(dockSeat()).CELLS[ci], xy = cellXY(cell, L.s, L.ew, L.eh);
  var zz = z || c.z; if (zz <= 1.01 && !z) return Promise.resolve();
  c.z = zz; c.x = L.ew / 2 - xy.x * zz; c.y = L.eh / 2 - xy.y * zz; camClamp(); camApply(null, true); return wait(animMs(380));
}
function camReset(smooth) { FEEL.cam = { z: 1, x: 0, y: 0 }; camApply(null, smooth); }
function feelZoom() {
  var es = $('#es'), P = {}, st = null;
  var fit = h('button', { id: 'zfit', type: 'button', hidden: true, text: 'Fit', 'aria-label': 'Zoom out to the whole estate', onclick: function () { camReset(true); } });
  $('#bd').appendChild(fit);
  es.addEventListener('pointerdown', function (e) {
    if (FEEL.drag && FEEL.drag.on) return; P[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(P);
    if (ids.length === 2) { var a = P[ids[0]], b = P[ids[1]], r = es.getBoundingClientRect(); st = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: FEEL.cam.z, x: FEEL.cam.x, y: FEEL.cam.y, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top }; FEEL.drag = null; }
    else if (ids.length === 1 && FEEL.cam.z > 1) st = { pan: 1, x0: e.clientX, y0: e.clientY, x: FEEL.cam.x, y: FEEL.cam.y, moved: false };
  });
  es.addEventListener('pointermove', function (e) {
    if (!P[e.pointerId] || !st) return; P[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(P), c = FEEL.cam;
    if (ids.length === 2 && !st.pan) { var a = P[ids[0]], b = P[ids[1]], k = Math.hypot(a.x - b.x, a.y - b.y) / st.d; c.z = st.z * k; c.x = st.cx - (st.cx - st.x) * (c.z / st.z); c.y = st.cy - (st.cy - st.y) * (c.z / st.z); camClamp(); camApply(); FEEL.eat = Date.now(); }
    else if (st.pan && !(FEEL.drag && FEEL.drag.on)) { var dx = e.clientX - st.x0, dy = e.clientY - st.y0; if (!st.moved && Math.hypot(dx, dy) < 8) return; st.moved = true; c.x = st.x + dx; c.y = st.y + dy; camClamp(); camApply(); FEEL.eat = Date.now(); }
  });
  var up = function (e) { delete P[e.pointerId]; if (!Object.keys(P).length) st = null; };
  es.addEventListener('pointerup', up); es.addEventListener('pointercancel', up);
  es.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.altKey) return; e.preventDefault(); var r = es.getBoundingClientRect(), c = FEEL.cam, z0 = c.z, cx = e.clientX - r.left, cy = e.clientY - r.top; c.z = z0 * (e.deltaY < 0 ? 1.15 : 0.87); c.x = cx - (cx - c.x) * (c.z / z0); c.y = cy - (cy - c.y) * (c.z / z0); camClamp(); camApply(); }, { passive: false });
}

/* ---------- moments: every kind of tile answers in its own way; chains; region flash; points that fly; dice ---------- */
function spark(from, to, el, ms, d) { return wait(animMs(d || 0)).then(function () { return flyEl(el, from, to || from, ms || 560); }); }
function box(r, w) { return r && { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - w / 2, width: w }; }
function moment(ev, p) {   /* after the tile has landed on its space, before its points and gains are counted */
  if (window.EST3) EST3.land(ev);
  if (UI.fast) return; var t = ev.tile, r = rectOf(pid(ev.p, 'ec-' + ev.cell)), k = t.t === 'bld' ? t.k : t.t, P = function (id) { return rectOf(pid(ev.p, id)); }, kids = [], i; if (!r) return;
  var cell = document.getElementById(pid(ev.p, 'ec-' + ev.cell)); if (cell) cell.classList.add('m-' + k);
  if (k === 'castle') { sfx('chain'); return spark(box(r, 44), box(P('die-0'), 44), h('span.die.free.fdie', { text: '?' }), 620); }
  if (k === 'mine') { sfx('coin'); return spark(box(r, 34), { left: r.left + r.width / 2 - 17, top: r.top - 40, width: 34 }, coin(), 620); }
  if (k === 'inn') { for (i = 0; i < 4; i++) kids.push(spark(box(r, 30), box(P('r-workers'), 30), h('i.fmeep', { html: MEEPLE }), 520, i * 110)); sfx('take'); return Promise.all(kids); }
  if (k === 'mint') { for (i = 0; i < 2; i++) kids.push(spark(box(r, 32), box(P('r-silver'), 32), coin(), 520, i * 140)); sfx('coin'); return Promise.all(kids); }
  if (k === 'tower') { sfx('fire'); return wait(animMs(420)); }
  if (k === 'ship') { sfx('boat'); return spark(box(r, 70), box(rectOf('mk'), 70), hexEl(t, { size: 70 }), 800); }
  if (k === 'know') { sfx('page'); if (isHuman(ev.p)) popCard(t); return wait(animMs(isHuman(ev.p) ? 1500 : 300)); }
  if (k === 'pas') {   /* the meadow counts itself: each herd of the kind jumps and says its number */
    var MP = VB.mapOf(p), extra = p.know.pasVP ? 1 : 0, herd = MP.REGIONS[MP.CELLS[ev.cell].reg].cells.filter(function (c) { var x = p.estate[c]; return x && x.t === 'pas' && x.k === t.k; });
    return herd.reduce(function (pr, c) { return pr.then(function () { var e = document.getElementById(pid(ev.p, 'ec-' + c)); if (!e) return; e.classList.add('hop'); if (window.EST3) EST3.hop(ev.p, c); e.appendChild(h('span.cnt', { text: '+' + (p.estate[c].n + extra) })); sfx('take'); return wait(animMs(300)); }); }, Promise.resolve());
  }
  sfx('page'); return wait(animMs(250));   /* the halls that hand on the action: what they opened lights up right after */
}
function popCard(t) { var e = h('div.lorepop', {}, [hexEl(t, { size: 74 }), h('div', {}, [h('b', { text: VB.tileName(t).replace(/^Lore: /, '') }), h('span', { text: VB.tileText(t) })])]); try { artApply(e); } catch (x) { } document.body.appendChild(e); setTimeout(function () { e.remove(); }, 3400); }
function chainParty(n, s) {
  if (UI.fast) return; sfx('big'); buzz(30); var e = h('div.party', { 'aria-live': 'polite' }, [h('b', { text: n + ' in a row' }), h('span', { text: (isHuman(s) ? 'One die, ' : G.seats[s].name + ': one die, ') + n + ' actions' })]);
  for (var i = 0; i < 18; i++) e.appendChild(h('i', { style: '--x:' + Math.round(Math.cos(i * .7) * (90 + i * 9)) + 'px;--y:' + Math.round(Math.sin(i * 1.3) * 90 - 60) + 'px;--c:' + ['#d9a21b', '#c0392b', '#2f5d3a', '#4f86c6'][i % 4] + ';animation-delay:' + i * 15 + 'ms' }));
  document.body.appendChild(e); setTimeout(function () { e.remove(); }, 1900);
}
function flashRegion(ci, x, s) {
  if (window.EST3) EST3.done(s, ci); if (UI.fast) return; var MP = VB.mapOf(G.P[s == null ? UI.view : s]);
  MP.REGIONS[MP.CELLS[ci].reg].cells.forEach(function (c, k) { var e = document.getElementById((x || '') + 'ec-' + c); if (e) { e.classList.remove('rflash'); void e.offsetWidth; e.style.setProperty('--fd', k * 60 + 'ms'); e.classList.add('rflash'); } });
}
function flyPts(from, toEl, txt) {
  if (UI.fast || !from || !toEl) return Promise.resolve(); var to = toEl.getBoundingClientRect(); if (!to.width) return Promise.resolve();
  var e = h('div.ptfly', { text: txt, style: 'left:' + (from.left + from.width / 2) + 'px;top:' + (from.top + from.height / 2) + 'px' }); document.body.appendChild(e);
  var ms = animMs(650); requestAnimationFrame(function () { requestAnimationFrame(function () { e.style.transition = 'transform ' + ms / 1000 + 's cubic-bezier(.5,0,.3,1),opacity .2s ' + (ms * .85) / 1000 + 's'; e.style.transform = 'translate(' + (to.left + to.width / 2 - from.left - from.width / 2) + 'px,' + (to.top + to.height / 2 - from.top - from.height / 2) + 'px) translate(-50%,-50%) scale(.7)'; e.style.opacity = '0'; }); });
  return wait(ms).then(function () { e.remove(); toEl.classList.remove('ptbump'); void toEl.offsetWidth; toEl.classList.add('ptbump'); });
}
function scoreEl(seat) { return $('.och[data-seat="' + seat + '"] .pts') || $('#barchips'); }
function popsOff() { [].forEach.call(document.querySelectorAll('.popn,.lorepop'), function (e) { e.remove(); }); }
function rollTray(s) {   /* the dice tumble, then rest on the rolled numbers until used */
  if (still() || !G) return Promise.resolve(); sfx('dice'); var p = G.P[s], t0 = Date.now(), ms = animMs(700), g0 = G;
  return new Promise(function (ok) { (function f() {
    var k = (Date.now() - t0) / (ms || 1); if (G !== g0) return ok();
    p.dice.forEach(function (v, i) { var e = document.getElementById(pid(s, 'die-' + i)), n = e && e.querySelector('.dv'); if (!e || p.used[i]) return; n.textContent = k < 1 ? 1 + Math.floor(Math.random() * 6) : s === UI.view && isHuman(s) ? wrap6(v + bumpOf(i)) : v; e.style.transform = k < 1 ? 'translateY(' + -Math.abs(Math.sin(k * 9)) * 14 * (1 - k) + 'px) rotate(' + (1 - k) * 200 * (i ? 1 : -1) + 'deg)' : ''; });
    if (k < 1) requestAnimationFrame(f); else ok();
  })(); });
}
function feelInit() { feelDrag(); feelZoom(); }
