// flat.js: the drawn look (WWFlat, the LOOK contract of DESIGN.md) and the painted ground that the 3D wood lies on too (WWFlat.paint).
(function () { 'use strict';
var S = WWSigns, Q = WWGeo, R = Q.rnd, PAD = .38, TAU = Math.PI * 2;
var RIM = { x0: Q.X0 - PAD, x1: Q.X1 + PAD, z0: Q.Z0 - PAD, z1: Q.Z1 + PAD };
function shade(hex, f) { var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))); }); return 'rgb(' + c + ')'; }
function hexPath(c, h, s) { for (var i = 0; i < 6; i++) { var p = Q.corner(h, i, s); c[i ? 'lineTo' : 'moveTo'](p.x, p.z); } c.closePath(); }
function blob(c, x, z, rx, rz, a) { c.beginPath(); c.ellipse(x, z, rx, rz, a || 0, 0, TAU); c.fill(); }
// a point in hex h that keeps the middle free for marks
function rimSpot(h, n, lo, hi) { var a = (n * 2.39996 + R(h, n, 1) * .9), r = lo + (hi - lo) * R(h, n, 2), p = Q.at(h); return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r * .95 }; }
function tree(c, x, z, s, i) { var g = ['#2f5b33', '#3c6d38', '#4d7f3e', '#2a5236'][i % 4]; c.fillStyle = 'rgba(16,24,20,.38)'; blob(c, x + .1 * s, z + .1 * s, .2 * s, .17 * s); c.fillStyle = g; for (var k = 0; k < 7; k++) { var a = k / 7 * TAU; blob(c, x + Math.cos(a) * .1 * s, z + Math.sin(a) * .1 * s, .1 * s, .1 * s); } c.fillStyle = shade(g[0] === '#' ? g : '#3c6d38', 1.22); blob(c, x - .05 * s, z - .06 * s, .1 * s, .09 * s); c.fillStyle = 'rgba(228,232,150,.45)'; blob(c, x - .08 * s, z - .09 * s, .045 * s, .04 * s); }
function peak(c, x, z, s, i) { var w = .36 * s, t = .56 * s; c.fillStyle = 'rgba(30,24,44,.3)'; c.beginPath(); c.moveTo(x - w * .6, z + .06); c.lineTo(x + w * 1.6, z + .1); c.lineTo(x + w * .5, z - t * .5); c.fill();
  c.fillStyle = '#d3cfd0'; c.beginPath(); c.moveTo(x - w, z + .05); c.lineTo(x, z - t); c.lineTo(x + w * .16, z + .1); c.fill(); c.fillStyle = '#77738a'; c.beginPath(); c.moveTo(x + w * .16, z + .1); c.lineTo(x, z - t); c.lineTo(x + w, z + .03); c.fill();
  c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(x, z - t); c.lineTo(x + w * .32, z - t * .62); c.lineTo(x + w * .08, z - t * .7); c.lineTo(x - w * .1, z - t * .56); c.lineTo(x - w * .34, z - t * .62); c.fill(); }

// the map in world units on a context already scaled; ground = without trees and peaks (they stand in 3D)
function paint(c, scene, ground) {
  var C = scene.cells, h, i, n, L = function (q) { return q < 0 ? '' : C[q].land; };
  c.lineJoin = 'round'; c.lineCap = 'round';
  for (h = 0; h < Q.N; h++) { c.fillStyle = shade(S.LAND[C[h].land][1], .95 + .1 * R(h, 3, 9)); c.beginPath(); hexPath(c, h, 1.012); c.fill(); }
  // ground speckle, so no land is one flat colour
  for (h = 0; h < Q.N; h++) for (i = 0; i < 26; i++) { var p = rimSpot(h, i + 40, 0, .86), l = C[h].land; c.fillStyle = i % 2 ? 'rgba(255,248,214,' + (l === 'mere' ? .06 : .13) + ')' : 'rgba(40,28,50,' + (l === 'mere' ? .05 : .11) + ')'; blob(c, p.x, p.z, .05 + .1 * R(h, i, 5), .03 + .06 * R(h, i, 6), R(h, i, 7) * 3); }
  for (h = 0; h < Q.N; h++) {
    var land = C[h].land, m = Q.at(h);
    c.save(); c.beginPath(); hexPath(c, h, 1.002); c.clip();
    for (i = 0; i < 6; i++) { n = Q.nb(h, i); var a = Q.corner(h, i), b = Q.corner(h, i + 1), same = n >= 0 && L(n) === land; if (same || n < 0) continue;
      var shore = land === 'mere'; c.beginPath(); c.moveTo(a.x, a.z); c.lineTo(b.x, b.z);
      if (shore) { c.strokeStyle = 'rgba(203,236,238,.6)'; c.lineWidth = .42; c.stroke(); c.strokeStyle = '#f1e3b6'; c.lineWidth = .16; c.stroke(); } else { c.strokeStyle = L(n) === 'mere' ? 'rgba(241,227,182,.95)' : 'rgba(36,24,30,.26)'; c.lineWidth = L(n) === 'mere' ? .12 : .2; c.stroke(); } }
    if (land === 'mere') { c.strokeStyle = 'rgba(232,248,252,.6)'; c.lineWidth = .045; for (i = 0; i < 4; i++) { p = rimSpot(h, i, .3, .62); c.beginPath(); c.arc(p.x - .12, p.z, .13, Math.PI * 1.1, Math.PI * 1.9); c.arc(p.x + .13, p.z, .13, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    if (land === 'fen') for (i = 0; i < 4; i++) { p = rimSpot(h, i, .38, .6); c.fillStyle = '#8b8a58'; blob(c, p.x, p.z, .27, .16, .2); c.fillStyle = '#23413f'; blob(c, p.x, p.z, .22, .12, .2); c.fillStyle = 'rgba(178,216,206,.55)'; blob(c, p.x - .05, p.z - .03, .09, .025, .2); }
    if (land === 'heath') { c.strokeStyle = 'rgba(166,112,42,.4)'; c.lineWidth = .05; for (i = 0; i < 4; i++) { p = rimSpot(h, i + 9, .2, .7); c.beginPath(); c.moveTo(p.x - .28, p.z); c.quadraticCurveTo(p.x, p.z - .13, p.x + .28, p.z); c.stroke(); } }
    if (land === 'crag') { c.strokeStyle = 'rgba(74,68,92,.4)'; c.lineWidth = .04; for (i = 0; i < 5; i++) { p = rimSpot(h, i + 5, .1, .7); c.beginPath(); c.moveTo(p.x - .15, p.z); c.lineTo(p.x, p.z - .08); c.lineTo(p.x + .16, p.z + .04); c.stroke(); } }
    c.restore();
    if (ground) continue;
    if (land === 'fen') { c.lineWidth = .05; for (i = 0; i < 9; i++) { p = rimSpot(h, i, .45, .72); c.strokeStyle = i % 2 ? '#c9c479' : '#9aa35c'; c.beginPath(); c.moveTo(p.x, p.z); c.lineTo(p.x + .04, p.z - .24 - .1 * R(h, i, 4)); c.stroke(); } }
    if (land === 'heath') for (i = 0; i < 7; i++) { p = rimSpot(h, i, .42, .72); c.fillStyle = 'rgba(50,26,40,.25)'; blob(c, p.x + .04, p.z + .05, .13, .07); c.fillStyle = i % 3 ? '#a865a4' : '#77427f'; blob(c, p.x, p.z, .1, .08); c.fillStyle = '#d59bcb'; blob(c, p.x - .03, p.z - .03, .035, .03); }
  }
  if (!ground) for (h = 0; h < Q.N; h++) { var list = []; if (C[h].land === 'pine') for (i = 0; i < 8; i++) { p = rimSpot(h, i, .5, .74); list.push(p); } if (C[h].land === 'crag') for (i = 0; i < 3; i++) list.push({ x: Q.at(h).x + [-.42, .4, .02][i] + .08 * R(h, i, 3), z: Q.at(h).z + [-.12, -.05, -.36][i] + .06 * R(h, i, 4) }); list.sort(function (a, b) { return a.z - b.z; }); list.forEach(function (p, i) { if (C[h].land === 'pine') tree(c, p.x, p.z, .95 + .35 * R(h, i, 8), i + h); else peak(c, p.x, p.z, .85 + .3 * R(h, i, 8), i); }); }
  // the hex lines, thin on every land
  c.strokeStyle = 'rgba(38,24,22,.5)'; c.lineWidth = .045; c.beginPath(); for (h = 0; h < Q.N; h++) hexPath(c, h, 1); c.stroke();
  // beast grounds: pale dashes for the owl, a rust red line for the deer, just inside the rim of the patch
  ['owl', 'hart'].forEach(function (k) {
    [[.17, k === 'owl' ? '#3b3226' : '#4c170c', []], [.095, k === 'owl' ? '#fff3cf' : '#e2512f', k === 'owl' ? [.2, .17] : []]].forEach(function (st) {
      c.strokeStyle = st[1]; c.lineWidth = st[0]; c.setLineDash(st[2]); c.beginPath();
      for (h = 0; h < Q.N; h++) if (C[h].beast === k) for (i = 0; i < 6; i++) { n = Q.nb(h, i); if (n >= 0 && C[n].beast === k) continue; var s0 = .91, a = Q.corner(h, i, s0), b = Q.corner(h, i + 1, s0), pa = Q.nb(h, (i + 5) % 6), nx = Q.nb(h, (i + 1) % 6);
        if (pa >= 0 && C[pa].beast === k) { var e = Q.corner(h, i), f = Q.corner(h, i + 1), u = .91 * Q.R3 / 2 / (Q.R3 / 2); a = { x: e.x + (a.x - e.x) * .5 + (e.x - f.x) * .045, z: e.z + (a.z - e.z) * .5 + (e.z - f.z) * .045 }; }
        if (nx >= 0 && C[nx].beast === k) { var g = Q.corner(h, i + 1), q = Q.corner(h, i); b = { x: g.x + (b.x - g.x) * .5 + (g.x - q.x) * .045, z: g.z + (b.z - g.z) * .5 + (g.z - q.z) * .045 }; }
        c.moveTo(a.x, a.z); c.lineTo(b.x, b.z); }
      c.stroke(); }); c.setLineDash([]); });
}
// one small beast sign for each patch: the hex of the patch with the freest middle
function beastSigns(scene) { var C = scene.cells, seen = {}, out = []; for (var h = 0; h < Q.N; h++) if (C[h].beast && !seen[h]) { var st = [h], g = []; seen[h] = 1; while (st.length) { var x = st.pop(); g.push(x); Q.near(x).forEach(function (n) { if (C[n].beast === C[h].beast && !seen[n]) { seen[n] = 1; st.push(n); } }); } var free = g.filter(function (x) { return !scene.marks.some(function (m) { return m.h === x; }); }); out.push({ h: free[0] == null ? g[0] : free[0], beast: C[h].beast }); } return out; }
function glyphAt(c, id, x, z, s, col) { c.save(); c.translate(x - s / 2, z - s / 2); c.scale(s / 24, s / 24); c.fillStyle = col; c.fill(new Path2D(S.GLYPH[id]), 'evenodd'); c.restore(); }
function signAt(c, x, z, id) { c.fillStyle = 'rgba(30,18,10,.4)'; blob(c, x + .03, z + .05, .25, .24); c.fillStyle = id === 'owl' ? '#fff3cf' : '#e2512f'; blob(c, x, z, .24, .24); glyphAt(c, id, x, z, .34, id === 'owl' ? '#3b3226' : '#fff5e4'); }
function landmark(c, m) { var p = Q.at(m.h), x = p.x, z = p.z, col = S.HUE[m.hue]; c.save(); c.translate(x, z); c.lineWidth = .06; c.strokeStyle = '#2c1d12';
  var g = c.createRadialGradient(0, 0, .1, 0, 0, .95); g.addColorStop(0, 'rgba(255,226,140,.75)'); g.addColorStop(1, 'rgba(255,226,140,0)'); if (m.kind === 'lantern') { c.fillStyle = g; blob(c, 0, 0, .95, .85); }
  c.fillStyle = 'rgba(26,16,12,.42)'; blob(c, .12, .4, .5, .17);
  if (m.kind === 'lantern') { c.fillStyle = '#2c1d12'; c.beginPath(); c.moveTo(-.42, -.28); c.lineTo(-.24, -.5); c.lineTo(.24, -.5); c.lineTo(.42, -.28); c.fill(); c.beginPath(); c.arc(0, -.52, .12, Math.PI, 0); c.stroke(); c.fillStyle = col; c.beginPath(); c.roundRect(-.35, -.28, .7, .62, .1); c.fill(); c.stroke(); c.fillStyle = '#2c1d12'; c.fillRect(-.42, .32, .84, .13); glyphAt(c, m.hue, 0, .03, .5, '#fff'); }
  else { c.fillStyle = '#8f8b98'; blob(c, 0, .34, .5, .17); c.stroke(); c.fillStyle = '#b0acb6'; blob(c, .03, .15, .4, .15); c.stroke(); c.fillStyle = col; c.beginPath(); c.ellipse(-.01, -.2, .34, .3, 0, 0, TAU); c.fill(); c.stroke(); glyphAt(c, m.hue, -.01, -.2, .42, '#fff'); }
  c.restore(); }
// where the marks of one hex lie: one in the middle, more in a small square; beside a landmark they move down
var CLUSTER = [[[0, 0]], [[-.32, 0], [.32, 0]], [[-.32, -.27], [.32, -.27], [0, .3]], [[-.32, -.28], [.32, -.28], [-.32, .3], [.32, .3]], [[-.36, -.3], [.36, -.3], [-.36, .3], [.36, .3], [0, 0]]];
function layout(marks, hasMark) { var by = {}, out = []; marks.forEach(function (m, i) { (by[m.h] = by[m.h] || []).push(i); }); Object.keys(by).forEach(function (h) { var l = by[h], stop = l.filter(function (i) { return !marks[i].yes; })[0], ys = l.filter(function (i) { return marks[i].yes; }), p = Q.at(+h), lm = hasMark[h];
  // a no closes the hex: it lies in the middle, the yes discs before it stay seen along the lower edge
  if (stop != null) { out[stop] = { x: p.x, z: p.z + (lm ? .42 : ys.length ? -.14 : 0), s: lm ? .82 : 1 }; ys.forEach(function (i, n) { out[i] = { x: p.x + (n - (ys.length - 1) / 2) * .42, z: p.z + .56, s: .62 }; }); }
  else ys.forEach(function (i, n) { var q = CLUSTER[ys.length - 1][n]; out[i] = lm ? { x: p.x + (n - (ys.length - 1) / 2) * .5, z: p.z + .5, s: .75 } : { x: p.x + q[0], z: p.z + q[1], s: ys.length > 1 ? .82 : 1 }; }); }); return out; }
function drawMark(c, m, x, z, s, lift) { var K = S.KEEP[m.look]; c.save(); c.fillStyle = 'rgba(20,12,10,.45)'; blob(c, x + .06 + lift * .3, z + .1 + lift * .5, .36 * s, .3 * s); c.translate(x, z - lift); c.scale(s, s); c.lineWidth = .05; c.strokeStyle = '#20140c';
  if (m.yes) { c.fillStyle = '#fff4cc'; blob(c, 0, 0, .4, .4); c.stroke(); c.fillStyle = K[1]; blob(c, 0, 0, .32, .32); glyphAt(c, K[3], 0, 0, .42, K[2]); }
  else { c.fillStyle = shade(K[1], .62); c.beginPath(); c.moveTo(.3, -.3); c.lineTo(.44, -.42); c.lineTo(.44, .22); c.lineTo(.3, .38); c.closePath(); c.fill(); c.stroke(); c.fillStyle = shade(K[1], 1.25); c.beginPath(); c.moveTo(-.38, -.3); c.lineTo(-.22, -.42); c.lineTo(.44, -.42); c.lineTo(.3, -.3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = K[1]; c.fillRect(-.38, -.3, .68, .68); c.strokeRect(-.38, -.3, .68, .68); c.strokeStyle = m.look ? '#fff6e0' : '#5f2f16'; c.lineWidth = .13; c.beginPath(); c.moveTo(-.23, -.15); c.lineTo(.15, .23); c.moveTo(.15, -.15); c.lineTo(-.23, .23); c.stroke(); }
  c.restore(); }

window.WWFlat = { RIM: RIM, paint: paint, beastSigns: beastSigns, layout: layout, glyphAt: glyphAt, shade: shade, make: function () {
  var cv = document.createElement('canvas'), c = cv.getContext('2d'), sc = null, V = null, W = 0, H = 0, base = null, bk = 0, timer = 0, marks = [], spots = [], drop = null, pawn = null, dimmed = null, st = { draws: 0, frames: 0, calls: 0, tris: 0 }, dead = false, calm = matchMedia('(prefers-reduced-motion: reduce)');
  cv.className = 'lk';
  function bake() { var d = Math.min(2, devicePixelRatio || 1), k = Math.min(V.k * d, 4000 / (RIM.x1 - RIM.x0)); bk = V.k; base = document.createElement('canvas'); base.width = Math.ceil((RIM.x1 - RIM.x0) * k); base.height = Math.ceil((RIM.z1 - RIM.z0) * k); var b = base.getContext('2d'); b.scale(k, k); b.translate(-RIM.x0, -RIM.z0);
    b.fillStyle = '#4b2f1b'; b.beginPath(); b.roundRect(RIM.x0, RIM.z0, RIM.x1 - RIM.x0, RIM.z1 - RIM.z0, .35); b.fill(); b.strokeStyle = 'rgba(255,214,150,.35)'; b.lineWidth = .05; b.stroke(); for (var i = 0; i < 40; i++) { b.strokeStyle = 'rgba(20,10,4,' + (.1 + .2 * R(i, 1, 1)) + ')'; b.lineWidth = .03; var z = RIM.z0 + (RIM.z1 - RIM.z0) * i / 40; b.beginPath(); b.moveTo(RIM.x0, z); b.lineTo(RIM.x1, z + .1); b.stroke(); }
    paint(b, sc, false); beastSigns(sc).forEach(function (s) { var p = Q.at(s.h); signAt(b, p.x, p.z - .52, s.beast); }); sc.marks.forEach(function (m) { landmark(b, m); });
    var g = b.createLinearGradient(RIM.x0, RIM.z0, RIM.x1, RIM.z1); g.addColorStop(0, 'rgba(255,206,120,.2)'); g.addColorStop(.5, 'rgba(255,220,170,0)'); g.addColorStop(1, 'rgba(64,44,110,.24)'); b.fillStyle = g; b.fillRect(RIM.x0, RIM.z0, RIM.x1 - RIM.x0, RIM.z1 - RIM.z0); }
  function draw() { if (dead || !V || !sc || !base) return; st.draws++; var d = Math.min(2, devicePixelRatio || 1); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2); c.scale(V.k, V.k); c.translate(-V.x, -V.z);
    c.save(); c.shadowColor = 'rgba(10,5,2,.6)'; c.shadowBlur = 18 * d; c.shadowOffsetY = 7 * d; c.drawImage(base, RIM.x0, RIM.z0, RIM.x1 - RIM.x0, RIM.z1 - RIM.z0); c.restore();
    if (dimmed) { c.fillStyle = 'rgba(34,26,44,.74)'; c.beginPath(); for (var h = 0; h < Q.N; h++) if (!dimmed.has(h)) hexPath(c, h, 1.01); c.fill(); }
    marks.map(function (m, i) { return i; }).sort(function (a, b) { return spots[a].z - spots[b].z; }).forEach(function (i) { var p = spots[i]; if (dimmed && !dimmed.has(marks[i].h)) c.globalAlpha = .3; drawMark(c, marks[i], p.x, p.z, p.s, drop && drop.i === i ? drop.y : 0); c.globalAlpha = 1; });
    if (pawn) { var x = pawn.x, z = pawn.z; c.fillStyle = 'rgba(20,12,10,.4)'; blob(c, x + .08, z + .05, .26, .12); c.fillStyle = '#f3dfb4'; c.strokeStyle = '#3a2413'; c.lineWidth = .05; c.beginPath(); c.moveTo(x - .24, z + .05); c.quadraticCurveTo(x - .06, z - .2, x - .09, z - .48); c.lineTo(x + .09, z - .48); c.quadraticCurveTo(x + .06, z - .2, x + .24, z + .05); c.closePath(); c.fill(); c.stroke(); blob(c, x, z - .58, .16, .16); c.stroke(); } }
  var seq = {};   // a newer step of the same kind stops the older one
  function run(ms, f, ch) { var my = seq[ch] = (seq[ch] || 0) + 1; if (calm.matches || !ms) { f(1); draw(); return Promise.resolve(); } return new Promise(function (ok) { var t0 = performance.now(); (function step() { if (dead || seq[ch] !== my) return ok(); var t = Math.min(1, (performance.now() - t0) / ms); f(t); draw(); if (t < 1) requestAnimationFrame(step); else ok(); })(); }); }
  return { id: 'flat', cv: cv,
    mount: function (host, scene) { sc = scene; dead = false; base = dimmed = pawn = drop = null; marks = []; if (cv.parentNode !== host) host.insertBefore(cv, host.firstChild); },
    setView: function (v, w, h) { var d = Math.min(2, devicePixelRatio || 1); V = v; if (W !== w || H !== h || cv.width !== Math.round(w * d)) { W = w; H = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); } if (!base) bake(); else if (Math.abs(bk / v.k - 1) > .02) { clearTimeout(timer); timer = setTimeout(function () { if (!dead && Math.abs(bk / V.k - 1) > .02) { bake(); draw(); } }, 160); } draw(); },
    top: function () { return 0; }, project: function (x, y, z) { return { x: W / 2 + (x - V.x) * V.k, y: H / 2 + (z - V.z - y) * V.k }; },
    unproject: function (px, py) { return { x: V.x + (px - W / 2) / V.k, z: V.z + (py - H / 2) / V.k }; },
    fit: function (w, h) { return { k: Math.min(w / (RIM.x1 - RIM.x0 + .1), h / (RIM.z1 - RIM.z0 + .1)), x: Q.MX, z: (RIM.z0 + RIM.z1) / 2 }; },
    setMarks: function (l, o) { seq.marks = (seq.marks || 0) + 1; var has = {}; sc.marks.forEach(function (m) { has[m.h] = 1; }); marks = l; spots = layout(l, has); var i = o && o.drop != null ? o.drop : -1; if (i < 0 || !l[i]) { drop = null; draw(); return Promise.resolve(); } drop = { i: i, y: 2 }; return run(450, function (t) { drop.y = t < .7 ? 2 * (1 - t * t / .49) : .22 * Math.sin((t - .7) / .3 * Math.PI); }, 'marks').then(function () { if (drop && drop.i === i) { drop = null; draw(); } }); },
    pawn: function (h) { seq.pawn = (seq.pawn || 0) + 1; if (h == null) { if (pawn) { pawn = null; draw(); } return Promise.resolve(); } var b = Q.at(h), a = pawn || { x: RIM.x1, z: RIM.z1 }; b = { x: b.x + .55, z: b.z - .12 }; return run(500, function (t) { var e = t * t * (3 - 2 * t); pawn = { x: a.x + (b.x - a.x) * e, z: a.z + (b.z - a.z) * e - Math.sin(t * Math.PI) * .5 }; }, 'pawn'); },
    dim: function (set) { dimmed = set; draw(); }, stats: function () { return st; }, dispose: function () { dead = true; clearTimeout(timer); cv.remove(); } };
} };
})();
