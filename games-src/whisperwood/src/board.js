// board.js: the view (pan, pinch, wheel), the 108 hexes one can touch, their light, the pencil marks, and which look lies below (WWBoard).
(function () { 'use strict';
var Q = WWGeo, S = WWSigns, $ = function (s) { return document.querySelector(s); }, host, ov, L = null, W = 0, H = 0, view = null, fitV = null, scene = null, marks = [], pawnAt = null, dimSet = null, tapFn = null, polys = [], hold = {}, NS = 'http://www.w3.org/2000/svg', liftPx = 0;
var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
function init(onTap) {
  host = $('#board'); ov = $('#ov'); tapFn = onTap;
  var g = el('g', { id: 'hx' }, ov); el('g', { id: 'pen' }, ov);
  for (var h = 0; h < Q.N; h++) polys.push(el('polygon', { 'class': 'hx', 'data-h': h, role: 'button', tabindex: -1 }, g));
  ov.addEventListener('click', function (e) { if (hold.moved) return; var h = e.target.getAttribute && e.target.getAttribute('data-h'); if (tapFn) tapFn(h == null ? null : +h); });
  ov.addEventListener('keydown', function (e) { var h = e.target.getAttribute('data-h'); if (h == null) return; h = +h; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapFn(h); return; } var d = { ArrowRight: [1.5, .2], ArrowLeft: [-1.5, .2], ArrowUp: [0, -Q.R3], ArrowDown: [0, Q.R3] }[e.key]; if (d) { e.preventDefault(); var p = Q.at(h), n = Q.hexAt(p.x + d[0], p.z + d[1] - (d[0] && !(h % 12 & 1) ? 0 : 0)); if (n >= 0) { polys[h].setAttribute('tabindex', -1); polys[n].setAttribute('tabindex', 0); polys[n].focus(); } } });
  polys[40].setAttribute('tabindex', 0);
  gestures(); $('#whole').onclick = function () { view = Object.assign({}, fitV); apply(); };
  new ResizeObserver(size).observe(host);
}
function gestures() { var P = {}, last = null;
  host.addEventListener('pointerdown', function (e) { if (e.target.closest('#whole')) return; if (!Object.keys(P).length) hold.moved = false; P[e.pointerId] = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; last = null; });
  addEventListener('pointermove', function (e) { var p = P[e.pointerId]; if (!p || !L) return; var ids = Object.keys(P), ox = p.x, oy = p.y; p.x = e.clientX; p.y = e.clientY;
    if (ids.length === 2) { hold.moved = true; var a = P[ids[0]], b = P[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = host.getBoundingClientRect(), m = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }; if (last) { zoomAt(m, d / last.d); view.x -= (m.x - last.m.x) / view.k; view.z -= (m.y - last.m.y) / view.k; apply(); } last = { d: d, m: m }; return; }
    if (!hold.moved && Math.hypot(p.x - p.x0, p.y - p.y0) < 9) return; hold.moved = true; if (view.k > fitV.k * 1.02) { view.x -= (p.x - ox) / view.k; view.z -= (p.y - oy) / view.k; apply(); } });
  ['pointerup', 'pointercancel'].forEach(function (t) { addEventListener(t, function (e) { delete P[e.pointerId]; last = null; }); });
  host.addEventListener('wheel', function (e) { if (!L) return; e.preventDefault(); var r = host.getBoundingClientRect(); zoomAt({ x: e.clientX - r.left, y: e.clientY - r.top }, Math.exp(-e.deltaY * .0012)); apply(); }, { passive: false }); }
function zoomAt(m, f) { var a = L.unproject(m.x, m.y); view.k = Math.max(fitV.k, Math.min(fitV.k * 3.2, view.k * f)); L.setView(view, W, H); var b = L.unproject(m.x, m.y); view.x += a.x - b.x; view.z += a.z - b.z; }
function size() { var r = host.getBoundingClientRect(), w = Math.round(host.clientWidth), h = Math.round(host.clientHeight); if (!L || !w || !h || w === W && h === H) return; W = w; H = h; var was = fitV && view.k > fitV.k * 1.02 ? view.k / fitV.k : 1; fitV = L.fit(W, H); L.setView(fitV, W, H); fitV.z -= Math.max(0, H - 1 - L.project(Q.MX, L.id === '3d' ? -.5 : 0, WWFlat.RIM.z1).y) / fitV.k; view = was > 1 ? { k: fitV.k * was, x: view.x, z: view.z } : Object.assign({}, fitV); apply(); }
function apply() { var f = view.k / fitV.k; if (f <= 1.02) view = Object.assign({}, fitV); else { var hw = W / view.k / 2, hh = H / view.k / 2, cx = function (v, a, b, m) { return a > b ? m : Math.max(a, Math.min(b, v)); }; view.x = cx(view.x, Q.X0 - 1 + hw, Q.X1 + 1 - hw, fitV.x); view.z = cx(view.z, Q.Z0 - 1 + hh, Q.Z1 + 1.5 - hh, fitV.z); } $('#whole').hidden = f <= 1.02; L.setView(view, W, H); place(); }
function place() { ov.setAttribute('viewBox', '0 0 ' + W + ' ' + H); for (var h = 0; h < Q.N; h++) { var s = '', y = L.top(h); for (var i = 0; i < 6; i++) { var c = Q.corner(h, i, .95), p = L.project(c.x, y, c.z); s += p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' '; } polys[h].setAttribute('points', s); } pencils(); if (hold.onmove) hold.onmove(); }
var PEN = {};
function pencils() { var g = $('#pen'); g.textContent = ''; Object.keys(PEN).forEach(function (h) { var v = PEN[h]; if (!v) return; var c = Q.at(+h), y = L.top(+h), P = function (dx, dz) { var p = L.project(c.x + dx, y, c.z + dz); return p.x.toFixed(1) + ' ' + p.y.toFixed(1); }, d = ''; if (v === 1) { for (var i = 0; i <= 16; i++) { var a = i / 16 * Math.PI * 2; d += (i ? 'L' : 'M') + P(Math.cos(a) * .5, Math.sin(a) * .5); } } else d = 'M' + P(-.38, -.38) + 'L' + P(.38, .38) + 'M' + P(.38, -.38) + 'L' + P(-.38, .38); el('path', { d: d, 'class': 'pn0' }, g); el('path', { d: d, 'class': 'pn1' }, g); }); }
function useLook(k) { if (L) L.dispose(); L = (k === '3d' ? WWWood : WWFlat).make(); L.onlost = function () { setTimeout(function () { useLook('flat'); }, 0); }; document.documentElement.classList.toggle('w3', k === '3d'); if (!scene) return; L.mount(host, scene); W = 0; var q = view; fitV = null; view = null; size(); marksNow(); if (pawnAt != null) L.pawn(pawnAt); if (dimSet) L.dim(dimSet); }
function marksNow() { if (L && scene) L.setMarks(marks); }
window.WWBoard = {
  init: init, useLook: useLook, look: function () { return L ? L.id : ''; }, get L() { return L; },
  show: function (s) { scene = s; marks = []; pawnAt = null; dimSet = null; PEN = {}; if (!L) useLook('flat'); else { L.mount(host, scene); L.pawn(null); W = 0; fitV = view = null; size(); L.setMarks(marks); }
    polys.forEach(function (p, h) { p.setAttribute('aria-label', s.text(h)); }); },
  setMarks: function (l, drop) { marks = l; return L.setMarks(l, drop == null ? null : { drop: drop }); },
  pawn: function (h) { pawnAt = h; return L.pawn(h); }, dim: function (set) { dimSet = set; L.dim(set); }, get dark() { return dimSet; },
  // lit: hexes I may touch now (law 2), sel: the touched one, ring: what changed since my last step
  state: function (o) { var lit = o.lit, ring = o.ring || []; host.classList.toggle('all', !!o.all); polys.forEach(function (p, h) { var c = 'hx' + (lit && lit.has(h) ? ' lit' : '') + (o.can && o.can.has(h) ? ' can' : '') + (o.sel === h ? ' sel' : '') + (ring.indexOf(h) >= 0 ? ' ring' : ''); if (p.getAttribute('class') !== c) p.setAttribute('class', c); if (lit && lit.has(h) || o.can && o.can.has(h)) p.setAttribute('data-law', 'lit'); else p.removeAttribute('data-law'); }); },
  shown: function () { return marks.length; },
  pulse: function (h) { var p = polys[h]; p.classList.remove('pulse'); void p.getBoundingClientRect(); p.classList.add('pulse'); setTimeout(function () { p.classList.remove('pulse'); }, 1700); },
  pencil: function (m) { PEN = m; if (view) pencils(); }, onmove: function (f) { hold.onmove = f; },
  // the box of a hex on the page
  box: function (h) { var r = polys[h].getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; },
  // the phone drawer comes up: move the board so that this hex stays seen above it
  lift: function (h, y) { var d = 0; if (h != null) d = Math.max(0, this.box(h).b - host.getBoundingClientRect().top + host.offsetTop + 8 - y); liftPx = d; host.style.transform = d ? 'translateY(' + -d + 'px)' : ''; }
};
})();
