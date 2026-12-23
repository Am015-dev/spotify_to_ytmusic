/* cloth.js: the sewing box. Every material of the fabric look comes from here; drawn once into small bitmaps, no picture files, no live filters.

   SHORT HOW-TO (for the journey map and every other new screen)
   CLOTH.on                         true when the fabric look is showing (?look=fabric). Hang your CSS under  html.fab
   CLOTH.piece(g, d, o)             one piece of cloth on a canvas context. d = svg path text (or a list of them). o:
        c colour  m material: cotton linen canvas denim tweed flannel corduroy knit felt leather   p print (see P) with c2 its colour
        h height over the cloth behind (px, default 3)   w stroke width: d is then a ribbon of that width instead of a filled shape
        s stitch colour (none = no stitches)  i distance of the stitches from the edge (0 = on the line itself, for ribbons and embroidery)
        u how big the weave is: device px of one quilt square (default 96)
   CLOTH.thread(g, d, colour, width, len, gap)   embroidery: running stitch along a path
   CLOTH.cross(g,x,y,r,colour,width)   one cross stitch      CLOTH.cord(g, d, colour, width)   a thread lying loose along a path
   CLOTH.button(g, x, y, r, colour, holes, thread)     a sewn-on button
   CLOTH.word(g, text, x, y, size, colours, stitch)    felt letters (only a-z letters listed in ABC below; use real text for everything one has to read)
   CLOTH.patch(cells, unit, pid, turn, noButtons)      canvas of patch pid lying on those cells; unit = device px of one square, the cloth hangs over by CLOTH.PAD units
   CLOTH.art(name, w, h)            canvas of a finished thing (list: CLOTH.things): spool pincushion needle scissors thimble button leather badge hourglass doll:<name> ...
   CLOTH.url(name, w, h)            the same as an address for <img> or CSS; w and h in CSS px, sharp on every screen
   CLOTH.cssVars()                  is called once at the start. After it CSS may use: background-image:var(--cl-felt|--cl-linen|--cl-cotton) over any background-color
        (size 96px, neutral weave) and border-image:var(--cl-st-cream|--cl-st-brown|--cl-st-red|--cl-st-teal) 32 / 16px round  for a sewn border (see .btn::before in fabric.css)
   CLOTH.C                          the colours. Text: ink on cream/oat; cream on teal, plum, berry, navy. Never text on a print.
   One lamp, upper left; shadows fall to the lower right. No outlines: edge, shadow and stitches show the shape. */
var CLOTH = (function () {
  'use strict';
  var C = { ink: '#33261f', cream: '#f7eedb', oat: '#e9dcc0', sand: '#d6c19a', berry: '#a83a4a', madder: '#b9473c', brick: '#c9653f', coral: '#e08d70', saffron: '#e5a83e', mustard: '#cf9a30', butter: '#f1d68c', moss: '#7f9143', sage: '#a3b48a', forest: '#44725a', teal: '#23706b', sea: '#82b7ab', sky: '#93b9d1', denim: '#4f739f', navy: '#3a4f78', plum: '#7b4869', mauve: '#b586a2', rose: '#d6707f', blush: '#efc0b2', cocoa: '#8d6147', leather: '#a56b43', slate: '#6f8290' };
  var PAD = .16, on = false, m = /[?&]look=(\w+)/.exec(location.search); try { on = (m ? m[1] : localStorage.getItem('sw_look')) === 'fabric'; } catch (e) { on = !!m && m[1] === 'fabric'; }   // the player's choice (lookRow in ui3.js); ?look= wins
  if (on) document.documentElement.classList.add('fab');
  var DPR = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), sd = 1;
  function rnd() { return (sd = sd * 16807 % 2147483647) / 2147483647; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function lum(c) { var x = hex(c); return (x[0] * .3 + x[1] * .59 + x[2] * .11) / 255; }
  // ---------- weaves: neutral light and shade, 96 px = one quilt square, laid over any colour
  var N = 96, TAU = Math.PI * 2, tiles = {};
  function noise(sz, seed) { sd = seed; var k = N / sz, a = []; for (var i = 0; i < sz * sz; i++) a.push(rnd()); return function (x, y) { var X = x / k, Y = y / k, x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var q = function (i, j) { return a[(j % sz) * sz + i % sz]; }; return (q(x0, y0) * (1 - fx) + q(x0 + 1, y0) * fx) * (1 - fy) + (q(x0, y0 + 1) * (1 - fx) + q(x0 + 1, y0 + 1) * fx) * fy; }; }
  function threads(n, seed) { sd = seed; var a = []; for (var i = 0; i < n; i++) a.push(rnd() - .5); return a; }
  function plain(t, k, slub, seed) { var n = N / t, a = threads(n, seed), b = threads(n, seed + 9), nz = noise(16, seed + 3); return function (x, y) { var i = x / t | 0, j = y / t | 0, fx = (x % t + .5) / t, fy = (y % t + .5) / t, up = (i + j) % 2, v = up ? Math.sin(fx * Math.PI) * .9 - .35 - Math.abs(fy - .5) * .5 : Math.sin(fy * Math.PI) * .7 - .5 - Math.abs(fx - .5) * .5; return (v + (up ? a[i] : b[j]) * slub) * k + (nz(x, y) - .5) * .06; }; }
  var W = {
    cotton: function () { return plain(4, .17, .45, 11); }, linen: function () { return plain(6, .17, .6, 23); }, canvas: function () { return plain(8, .24, .5, 31); },
    denim: function () { var a = threads(N, 5), z = noise(24, 8); return function (x, y) { var q = (x + y) % 6 / 6; return (Math.sin(q * TAU) * .5 + (q > .78 ? .75 : 0)) * .24 + a[x] * .16 + (z(x, y) - .5) * .16; }; },
    tweed: function () { var z = noise(32, 14), s = noise(48, 15); return function (x, y) { var col = x / 24 | 0, d = col % 2 ? x + y : N - x + y, q = d % 8 / 8, f = s(x, y); return Math.sin(q * TAU) * .2 + (z(x, y) - .5) * .3 + (f > .86 ? .5 : f < .13 ? -.35 : 0); }; },
    flannel: function () { var z = noise(48, 41), y2 = noise(12, 42); return function (x, y) { return Math.sin((x + y) % 4 / 4 * TAU) * .05 + (z(x, y) - .5) * .26 + (y2(x, y) - .5) * .12; }; },
    corduroy: function () { var z = noise(48, 51); return function (x, y) { var f = x % 12 / 12; return Math.sin(f * Math.PI) * .42 - .28 + (z(x, y * .5 | 0) - .5) * .22; }; },
    knit: function () { var z = noise(48, 61); return function (x, y) { var f = (x % 12) / 12, s = f < .5 ? f * 2 : 2 - f * 2, yy = (y + s * 7) % 8 / 8; return Math.sin(yy * Math.PI) * .42 - .24 - (f < .06 || f > .94 ? .22 : 0) - (Math.abs(f - .5) < .05 ? .12 : 0) + (z(x, y) - .5) * .16; }; },
    felt: function () { var a = noise(12, 71), b = noise(32, 72), c = noise(48, 73); return function (x, y) { return (a(x, y) - .5) * .13 + (b(x, y) - .5) * .13 + (c(x, y) - .5) * .16; }; },
    leather: function () { var a = noise(24, 81), b = noise(8, 82); return function (x, y) { var v = a(x, y); return (Math.abs(v - .5) < .07 ? -.22 : (v - .5) * .16) + (b(x, y) - .5) * .22; }; }
  };
  function weave(name) { // three sizes, so that a small patch does not shimmer
    if (tiles[name]) return tiles[name]; var f = W[name](), c = cv(N, N), g = c.getContext('2d'), d = g.createImageData(N, N); for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var v = Math.max(-1, Math.min(1, f(x, y))), i = (y * N + x) * 4; if (v > 0) { d.data[i] = 255; d.data[i + 1] = 248; d.data[i + 2] = 228; } else { d.data[i] = 48; d.data[i + 1] = 22; d.data[i + 2] = 20; } d.data[i + 3] = Math.abs(v) * 255; }
    g.putImageData(d, 0, 0);
    if (name === 'felt' || name === 'flannel') { sd = 99; for (var k = 0; k < 150; k++) { var a = rnd() * N, b = rnd() * N, t = rnd() * TAU, l = 4 + rnd() * 9; g.strokeStyle = rnd() > .5 ? 'rgba(255,250,235,.16)' : 'rgba(50,25,20,.12)'; g.lineWidth = .8; for (var ox = -N; ox <= N; ox += N) for (var oy = -N; oy <= N; oy += N) { g.beginPath(); g.moveTo(a + ox, b + oy); g.quadraticCurveTo(a + ox + Math.cos(t) * l * .5 + 2, b + oy + Math.sin(t) * l * .5, a + ox + Math.cos(t + .5) * l, b + oy + Math.sin(t + .5) * l); g.stroke(); } } }
    var L = [c]; [48, 24].forEach(function (n) { var q = cv(n, n), qg = q.getContext('2d'); qg.imageSmoothingQuality = 'high'; qg.drawImage(L[L.length - 1], 0, 0, n, n); L.push(q); }); return tiles[name] = L;
  }
  // ---------- prints: drawn in c2 (and c3) on a tile of one square; calm on purpose
  function line(g, w, a) { g.lineWidth = w; g.beginPath(); for (var i = 0; i < a.length; i += 4) { g.moveTo(a[i], a[i + 1]); g.lineTo(a[i + 2], a[i + 3]); } g.stroke(); }
  function wrap(g, x, y, f) { for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { g.save(); g.translate(x + i * N, y + j * N); f(g); g.restore(); } }
  function leaf(g, l, w) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0); g.fill(); }
  function flower(g, r, n) { for (var i = 0; i < n; i++) { g.beginPath(); g.arc(Math.cos(i / n * TAU) * r * .62, Math.sin(i / n * TAU) * r * .62, r * .42, 0, TAU); g.fill(); } }
  var P = {
    dots: function (g) { [[24, 24], [72, 24], [0, 72], [48, 72]].forEach(function (p) { wrap(g, p[0], p[1], function () { g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.fill(); }); }); },
    bigdots: function (g) { [[24, 24], [72, 72]].forEach(function (p) { wrap(g, p[0], p[1], function () { g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); }); }); },
    diag: function (g) { for (var i = -96; i < 192; i += 24) line(g, 7, [i, 96, i + 96, 0]); },
    gingham: function (g) { g.globalAlpha *= .55; for (var i = 0; i < 96; i += 48) { g.fillRect(i, 0, 24, 96); g.fillRect(0, i, 96, 24); } },
    ticking: function (g) { for (var i = 12; i < 96; i += 24) { g.fillRect(i - 2, 0, 5, 96); g.globalAlpha *= .7; g.fillRect(i + 6, 0, 2, 96); g.fillRect(i - 7, 0, 2, 96); g.globalAlpha /= .7; } },
    pin: function (g) { for (var i = 8; i < 96; i += 16) g.fillRect(i, 0, 2, 96); },
    plaid: function (g, c3) { var a = g.globalAlpha; g.globalAlpha = a * .5; g.fillRect(10, 0, 34, 96); g.fillRect(0, 10, 96, 34); g.globalAlpha = a * .75; g.fillStyle = c3; g.fillRect(68, 0, 5, 96); g.fillRect(0, 68, 96, 5); g.fillRect(25, 0, 3, 96); g.fillRect(0, 25, 96, 3); },
    pane: function (g) { for (var i = 23; i < 96; i += 48) { g.fillRect(i, 0, 3, 96); g.fillRect(0, i, 96, 3); } },
    chevron: function (g) { g.lineWidth = 6; g.lineJoin = 'miter'; for (var y = -24; y < 120; y += 24) { g.beginPath(); for (var x = -24; x <= 120; x += 24) g.lineTo(x, y + (x / 24 % 2 ? 12 : 0)); g.stroke(); } },
    clam: function (g) { g.lineWidth = 3; for (var j = -1; j < 5; j++) for (var i = -1; i < 4; i++) { g.beginPath(); g.arc(i * 32 + (j % 2 ? 16 : 0) + 16, j * 24 + 24, 16, Math.PI, TAU); g.stroke(); g.beginPath(); g.arc(i * 32 + (j % 2 ? 16 : 0) + 16, j * 24 + 24, 7, Math.PI, TAU); g.stroke(); } },
    argyle: function (g) { g.save(); g.globalAlpha *= .6; [[24, 24], [72, 72]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1] - 24); g.lineTo(p[0] + 24, p[1]); g.lineTo(p[0], p[1] + 24); g.lineTo(p[0] - 24, p[1]); g.fill(); }); g.restore(); g.setLineDash([5, 4]); line(g, 1.6, [0, 48, 48, 96, 0, 48, 48, 0, 48, 0, 96, 48, 48, 96, 96, 48]); g.setLineDash([]); },
    stars: function (g) { [[24, 24], [72, 72]].forEach(function (p) { wrap(g, p[0], p[1], function () { g.beginPath(); for (var i = 0; i < 16; i++) { var r = i % 2 ? 5 : 13; g.lineTo(Math.cos(i / 16 * TAU) * r, Math.sin(i / 16 * TAU) * r); } g.fill(); }); }); },
    plus: function (g) { [[24, 24], [72, 24], [0, 72], [48, 72]].forEach(function (p) { wrap(g, p[0], p[1], function () { line(g, 3.2, [-6, -6, 6, 6, -6, 6, 6, -6]); }); }); },
    sprig: function (g, c3) { [[26, 26, .3], [74, 74, -.5]].forEach(function (p) { wrap(g, p[0], p[1], function () { g.rotate(p[2]); g.fillStyle = c3; g.save(); g.translate(0, 9); g.rotate(.5); leaf(g, 17, 6); g.rotate(2.1); leaf(g, 17, 6); g.restore(); g.fillStyle = g.strokeStyle; flower(g, 12, 5); g.fillStyle = c3; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); }); }); },
    leaves: function (g) { [[14, 24, .7], [62, 72, .7], [62, 24, -2.4], [14, 72, -2.4]].forEach(function (p) { wrap(g, p[0], p[1], function () { g.rotate(p[2]); leaf(g, 30, 9); }); }); },
    vine: function (g) { g.lineWidth = 3; [24, 72].forEach(function (y, k) { g.beginPath(); g.moveTo(-24, y); for (var x = -24; x < 120; x += 48) { g.quadraticCurveTo(x + 12, y - 14, x + 24, y); g.quadraticCurveTo(x + 36, y + 14, x + 48, y); } g.stroke(); for (var i = -1; i < 3; i++) { g.save(); g.translate(i * 48 + 12 + k * 24, y - 4); g.rotate(-1.1); leaf(g, 17, 6); g.restore(); g.save(); g.translate(i * 48 + 36 + k * 24, y + 4); g.rotate(2); leaf(g, 17, 6); g.restore(); } }); }
  };
  var prints = {};
  function print(name, c2, c3) { var k = name + c2 + c3; if (prints[k]) return prints[k]; var c = cv(N * 2, N * 2), g = c.getContext('2d'); g.scale(2, 2); g.fillStyle = g.strokeStyle = c2; P[name](g, c3 || c2); return prints[k] = c; }
  // fill a whole context with one cloth. u = device px of a quilt square, turn = quarter turns of the print, x0 y0 = where the print starts
  function lay(g, w, h, o, x0, y0) {
    var u = o.u || 96, k, p, z = u / N; g.fillStyle = o.c; g.fillRect(0, 0, w, h);
    if (o.p) { p = g.createPattern(print(o.p, o.c2, o.c3), 'repeat'); k = new DOMMatrix().translate(x0 || 0, y0 || 0).rotate((o.turn || 0) * 90).scale(z / 2); p.setTransform(k); g.globalAlpha = o.pa || .85; g.fillStyle = p; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    var L = weave(o.m || 'felt'), q = z > .6 ? 0 : z > .3 ? 1 : 2; p = g.createPattern(L[q], 'repeat'); p.setTransform(new DOMMatrix().translate(x0 || 0, y0 || 0).rotate((o.turn || 0) * 90).scale(z * N / L[q].width)); g.globalAlpha = z > .3 ? 1 : .7; g.fillStyle = p; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  }
  // ---------- the scissors: a shape becomes a piece of cloth with thickness
  function finish(g, M, o, x0, y0, X, Y) { // M = mask canvas, X Y = where it lies on g
    X = X || 0; Y = Y || 0;
    var w = M.width, h = M.height, H = o.h == null ? 3 : o.h, T = cv(w, h), t = T.getContext('2d'), I = cv(w, h), i = I.getContext('2d'); lay(t, w, h, o, x0, y0); t.globalCompositeOperation = 'destination-in'; t.drawImage(M, 0, 0); t.globalCompositeOperation = 'source-atop';
    if (o.paint) o.paint(t);
    i.fillRect(0, 0, w, h); i.globalCompositeOperation = 'destination-out'; i.drawImage(M, 0, 0); var e = o.e == null ? Math.max(1.2, H * .8) : o.e;
    if (e) { t.shadowColor = 'rgba(52,22,18,.55)'; t.shadowBlur = e * 2.2; t.shadowOffsetX = -e * .7; t.shadowOffsetY = -e * .9; t.drawImage(I, 0, 0); t.shadowColor = 'rgba(255,248,228,.62)'; t.shadowBlur = e * 1.3; t.shadowOffsetX = e * .7; t.shadowOffsetY = e * .8; t.drawImage(I, 0, 0); }
    g.save(); if (H) { g.shadowColor = 'rgba(58,32,24,.34)'; g.shadowBlur = H * 2.4; g.shadowOffsetX = H * .8; g.shadowOffsetY = H * 1.3; g.drawImage(T, X, Y); g.shadowColor = 'rgba(58,32,24,.36)'; g.shadowBlur = H * .7; g.shadowOffsetX = H * .25; g.shadowOffsetY = H * .4; } g.drawImage(T, X, Y); g.restore();
  }
  function walk(P) { // a closed list of points behaves like an svg path, only much faster
    var n = P.length, L = [0]; for (var i = 0; i < n; i++) { var a = P[i], b = P[(i + 1) % n]; L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } var k = 0;
    return { getTotalLength: function () { return L[n]; }, getPointAtLength: function (t) { if (t < L[k]) k = 0; while (k < n - 1 && L[k + 1] < t) k++; var a = P[k], b = P[(k + 1) % n], f = L[k + 1] > L[k] ? Math.min(1, (t - L[k]) / (L[k + 1] - L[k])) : 0; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }; } };
  }
  function samples(d) { if (typeof d !== 'string') return walk(d); var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; }
  var gauge = null;
  function bounds(D, A, w) { // box of the paths in device px
    if (!gauge) { var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); sv.setAttribute('aria-hidden', 'true'); gauge = samples('M0 0'); gauge.style.setProperty('transition', 'none', 'important'); /* else 'animations off' (1 ms transitions) answers with the box of the shape before */ sv.appendChild(gauge); document.body.appendChild(sv); }
    gauge.setAttribute('d', D.join('')); var b = gauge.getBBox(), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, h = w / 2; [[b.x - h, b.y - h], [b.x + b.width + h, b.y - h], [b.x - h, b.y + b.height + h], [b.x + b.width + h, b.y + b.height + h]].forEach(function (p) { var X = A.a * p[0] + A.c * p[1] + A.e, Y = A.b * p[0] + A.d * p[1] + A.f; x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); }); return [x0, y0, x1, y1];
  }
  function scaleOf(g) { var a = g.getTransform(); return Math.hypot(a.a, a.b); }
  function piece(g, d, o) {
    o = o || {}; var D = Array.isArray(d) ? d : [d], A = g.getTransform(), k = scaleOf(g), B = bounds(D, A, o.w || 0), X = Math.floor(Math.max(-60, B[0])) - 3, Y = Math.floor(Math.max(-60, B[1])) - 3, W = Math.ceil(Math.min(g.canvas.width + 60, B[2])) + 3 - X, Hh = Math.ceil(Math.min(g.canvas.height + 60, B[3])) + 3 - Y; if (W < 1 || Hh < 1) return; var M = cv(W, Hh), q = M.getContext('2d'); q.setTransform(A.a, A.b, A.c, A.d, A.e - X, A.f - Y); q.lineCap = o.cap || 'round'; q.lineJoin = 'round';
    D.forEach(function (s) { var p = new Path2D(s); if (o.w) { q.lineWidth = o.w; q.stroke(p); } else q.fill(p); });
    var O = Object.assign({}, o, { h: (o.h == null ? 3 : o.h) * k, u: o.u || 60 * k }); if (o.e != null) O.e = o.e * k; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); finish(g, M, O, A.e - X, A.f - Y, X, Y); g.restore();
    if (o.s) D.forEach(function (s) { s.split(/(?=M)/).forEach(function (sub) { if (sub.trim()) thread(g, sub, o.s, o.sw || 1.5, o.sl || 5, o.sg || 3.6, o.i == null ? (o.w ? 0 : 4) : o.i); }); });
  }
  function stitch(g, x1, y1, x2, y2, c, w) { // one stitch lies on the cloth: it sinks at both ends
    g.lineCap = 'round'; g.lineWidth = w * 1.25; g.strokeStyle = 'rgba(48,20,16,.42)'; g.beginPath(); g.moveTo(x1 + w * .3, y1 + w * .5); g.lineTo(x2 + w * .3, y2 + w * .5); g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.lineWidth = w * .3; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(x1 - w * .12, y1 - w * .2); g.lineTo(x2 - w * .12, y2 - w * .2); g.stroke();
  }
  function thread(g, d, c, w, len, gap, inset) { // running stitch along a path; inset > 0 moves it to the inside of a clockwise shape
    var e = samples(d), L = e.getTotalLength(); if (!L) return; len = len || 5; gap = gap || 3.6; w = w || 1.5; var n = Math.max(1, Math.round(L / (len + gap))), st = L / n, r = len / (len + gap), s = 1;
    if (inset) { var ar = 0, P0 = e.getPointAtLength(0); for (var j = 1; j <= 40; j++) { var P1 = e.getPointAtLength(L * j / 40); ar += P0.x * P1.y - P1.x * P0.y; P0 = P1; } s = ar > 0 ? 1 : -1; }
    var at = function (t) { t = (t + L) % L; var p = e.getPointAtLength(t); if (!inset) return p; var a = e.getPointAtLength(Math.max(0, t - .6)), b = e.getPointAtLength(Math.min(L, t + .6)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: p.x - (b.y - a.y) / l * inset * s, y: p.y + (b.x - a.x) / l * inset * s }; };
    for (var i = 0; i < n; i++) { var A = at(i * st + st * (1 - r) / 2), B = at(i * st + st * (1 + r) / 2); if (Math.hypot(A.x - B.x, A.y - B.y) < len * 1.5) stitch(g, A.x, A.y, B.x, B.y, c, w); }
  }
  function cord(g, d, c, w) { var p = new Path2D(d); g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(w * .3, w * .5); g.lineWidth = w * 1.2; g.strokeStyle = 'rgba(48,20,16,.36)'; g.stroke(p); g.translate(-w * .3, -w * .5); g.lineWidth = w; g.strokeStyle = c; g.stroke(p); g.translate(-w * .1, -w * .18); g.lineWidth = w * .28; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke(p); g.restore(); }
  function cross(g, x, y, r, c, w) { stitch(g, x - r, y - r, x + r, y + r, c, w); stitch(g, x + r, y - r, x - r, y + r, c, w); }
  function button(g, x, y, r, c, holes, th) {
    var k = scaleOf(g), G; g.save(); g.shadowColor = 'rgba(48,22,16,.5)'; g.shadowBlur = r * .3 * k; g.shadowOffsetX = r * .1 * k; g.shadowOffsetY = r * .2 * k; g.fillStyle = mix(c, '#3a1c10', .35); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
    G = g.createLinearGradient(x - r, y - r, x + r, y + r); G.addColorStop(0, mix(c, '#fff8e4', .5)); G.addColorStop(.5, c); G.addColorStop(1, mix(c, '#4a2410', .28)); g.fillStyle = G; g.beginPath(); g.arc(x - r * .02, y - r * .04, r * .96, 0, TAU); g.fill();
    G = g.createLinearGradient(x - r * .7, y - r * .7, x + r * .7, y + r * .7); G.addColorStop(0, mix(c, '#4a2410', .3)); G.addColorStop(.55, c); G.addColorStop(1, mix(c, '#fff8e4', .4)); g.fillStyle = G; g.beginPath(); g.arc(x, y, r * .7, 0, TAU); g.fill(); g.fillStyle = mix(c, '#fff8e4', .1); g.beginPath(); g.arc(x, y, r * .62, 0, TAU); g.fill();
    var q = r * .24, H = holes === 2 ? [[-q, 0], [q, 0]] : [[-q, -q], [q, -q], [-q, q], [q, q]]; g.fillStyle = '#54301c'; H.forEach(function (p) { g.beginPath(); g.arc(x + p[0], y + p[1], r * .125, 0, TAU); g.fill(); }); var w = Math.max(r * .13, .6 / k);
    if (th !== null) { th = th || '#fdf6e4'; if (holes === 2) { stitch(g, x - q, y - w * .5, x + q, y - w * .5, th, w); stitch(g, x - q, y + w * .6, x + q, y + w * .6, th, w); } else { stitch(g, x - q, y - q, x + q, y + q, th, w); stitch(g, x + q, y - q, x - q, y + q, th, w); } }
  }
  // ---------- felt letters: centre lines on a 60 x 100 body, base line at 80
  var ABC = { S: [54, 'M46 24C40 14 14 12 12 30C10 48 48 42 47 62C46 82 14 82 8 68'], t: [38, 'M20 18V66Q20 80 34 77', 'M6 38H34'], i: [22, 'M11 42V78', 'M11 21V22'], c: [46, 'M40 48C32 36 8 38 8 59C8 82 34 82 41 70'], h: [48, 'M10 14V78', 'M10 54C16 36 38 36 38 56V78'], w: [66, 'M7 42L19 77L33 46L47 77L59 42'], s: [42, 'M35 47C28 37 9 39 9 50C9 62 35 56 35 68C35 82 12 82 7 72'], e: [48, 'M10 60H40C40 34 10 34 9 59C8 84 32 82 39 73'] };
  function word(g, txt, x, y, size, cols, st) { var k = size / 100, q = 0; txt.split('').forEach(function (ch, i) { var a = ABC[ch]; if (!a) { q += 26; return; } g.save(); g.translate(x + q * k, y); g.scale(k, k); g.translate(a[0] / 2, 50); g.rotate([-.05, .04, -.03, .05, -.02, .04, -.04, .03, -.05, .04][i % 10]); g.translate(-a[0] / 2, -50); piece(g, a.slice(1), { w: 15, c: cols[i % cols.length], m: 'felt', h: 3.2, s: st || '#fdf6e4', sw: 2, sl: 6, sg: 5, u: 70 * k * scaleOf(g) / k }); g.restore(); q += a[0] + 5; }); return q * k; }
  // ---------- the 33 cloths: [material, colour, print, print colour, second print colour, thread]
  var F = [
    ['cotton', '#d6707f', 'dots', '#fbeede'], ['cotton', '#3f8783', 'diag', '#7db8ac'], ['felt', '#e3a63c'], ['cotton', '#f3dccb', 'gingham', '#b9473c', '', '#b9473c'], ['linen', '#a9c6d6', 'ticking', '#3a5a8a', '', '#3a4f78'], ['corduroy', '#8a9a4a'],
    ['linen', '#efc3b0', 'sprig', '#c2524c', '#5f8552', '#a83a4a'], ['denim', '#4f739f', null, null, null, '#eeb868'], ['tweed', '#96694d'], ['cotton', '#4a7a5e', 'leaves', '#8fb387'], ['flannel', '#bd5145', 'plaid', '#7a3044', '#f3dfae'], ['linen', '#7fb7ab', 'pane', '#eef3e0'],
    ['cotton', '#42588a', 'stars', '#f3e2b8'], ['knit', '#d9a338'], ['cotton', '#2f7d86', 'clam', '#9fd0c6'], ['felt', '#83496c'], ['cotton', '#e4e6c4', 'gingham', '#5f8552', '', '#44725a'], ['cotton', '#eab44e', 'vine', '#b9573a', '', '#a8452f'],
    ['tweed', '#7189a0'], ['cotton', '#b9c27e', 'leaves', '#6c7f38', '', '#5a6b2c'], ['corduroy', '#c8653f'], ['linen', '#c096af', 'plus', '#7b4869', '', '#6b3b5a'], ['cotton', '#8fb9d3', 'bigdots', '#f8f1df'], ['knit', '#b83f5a'],
    ['flannel', '#93a35a', 'plaid', '#5c7044', '#f0c55e'], ['cotton', '#e28f70', 'chevron', '#f9dcc4'], ['denim', '#8fadc8', 'pin', '#f4ecd8', '', '#4f739f'], ['tweed', '#4f7a62'], ['cotton', '#9a5d84', 'argyle', '#d3a5c1'], ['cotton', '#f6e3b4', 'gingham', '#dd9a2c', '', '#b8742a'],
    ['felt', '#4d93a6'], ['linen', '#e9d3b8', 'ticking', '#b9473c', '', '#a83a4a'], ['cotton', '#b03f4b', 'sprig', '#f6d9b8', '#e7a54a']
  ];
  function cloth(pid) { var f = F[pid % F.length], o = { m: f[0], c: f[1], th: f[5] || '#fdf3de' }; if (f[2]) { o.p = f[2]; o.c2 = f[3]; o.c3 = f[4] || f[3]; } return o; }
  // ---------- patches: exact outline of the squares, a folded hem, running stitches
  function loops(cells) { // border of a set of squares as closed loops, cloth on the right hand side
    var S = {}, E = {}; cells.forEach(function (c) { S[c[0] + ',' + c[1]] = 1; }); var add = function (a, b, c, d) { var k = a + ',' + b; (E[k] = E[k] || []).push([c, d]); };
    cells.forEach(function (c) { var x = c[0], y = c[1]; if (!S[x + ',' + (y - 1)]) add(x, y, x + 1, y); if (!S[(x + 1) + ',' + y]) add(x + 1, y, x + 1, y + 1); if (!S[x + ',' + (y + 1)]) add(x + 1, y + 1, x, y + 1); if (!S[(x - 1) + ',' + y]) add(x, y + 1, x, y); });
    var out = []; for (var k in E) while (E[k].length) { var L = [], p = k.split(',').map(Number), dir = null; do { var l = E[p[0] + ',' + p[1]], j = 0; if (l.length > 1 && dir) j = l.findIndex(function (q) { return (q[0] - p[0]) === -dir[1] && (q[1] - p[1]) === dir[0]; }); if (j < 0) j = 0; var n = l.splice(j, 1)[0], nd = [n[0] - p[0], n[1] - p[1]]; if (!dir || nd[0] !== dir[0] || nd[1] !== dir[1]) L.push({ x: p[0], y: p[1], d: nd }); dir = nd; p = n; } while (p.join() !== k); if (L.length > 1 && L[0].d.join() === dir.join()) L.shift(); L.forEach(function (v, i) { v.f = L[(i + L.length - 1) % L.length].d; }); out.push(L); } return out;
  }
  function ring(L, i, r) { // svg path of a loop, moved inwards by i, corners of radius r (all in squares)
    var P = L.map(function (v) { return [v.x + (-v.d[1] - v.f[1]) * i, v.y + (v.d[0] + v.f[0]) * i, v]; }), f = function (n) { return +n.toFixed(4); };
    return P.map(function (p, j) { var v = p[2], cw = v.f[0] * v.d[1] - v.f[1] * v.d[0] > 0; return (j ? 'L' : 'M') + f(p[0] - v.f[0] * r) + ' ' + f(p[1] - v.f[1] * r) + 'A' + r + ' ' + r + ' 0 0 ' + (cw ? 1 : 0) + ' ' + f(p[0] + v.d[0] * r) + ' ' + f(p[1] + v.d[1] * r); }).join('') + 'Z';
  }
  function ringPts(L, i, r) { // the same line as points
    var o = []; L.forEach(function (v) { var x = v.x + (-v.d[1] - v.f[1]) * i, y = v.y + (v.d[0] + v.f[0]) * i, a = [x - v.f[0] * r, y - v.f[1] * r], b = [x + v.d[0] * r, y + v.d[1] * r]; for (var j = 0; j <= 4; j++) { var t = j / 4, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * x + t * t * b[0], u * u * a[1] + 2 * u * t * y + t * t * b[1]]); } }); return o;
  }
  var pc = {};
  function patchBtns(cells, n) { // the squares that carry the income buttons: apart from each other, near the middle
    var a = cells.slice(), mx = 0, my = 0; a.forEach(function (c) { mx += c[0] / a.length; my += c[1] / a.length; }); a.sort(function (p, q) { return Math.hypot(p[0] - mx, p[1] - my) - Math.hypot(q[0] - mx, q[1] - my) || p[1] - q[1] || p[0] - q[0]; }); return a.slice(0, n);
  }
  function patch(cells, u, pid, turn, nob, own) {
    u = Math.max(4, Math.round(u)); var key = pid + ':' + u + ':' + (turn || 0) + ':' + (nob ? 1 : 0) + ':' + cells.join(';'), hit = pc[key], w = 0, h = 0; cells.forEach(function (c) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); });
    if (!hit) {
      var o = own || cloth(pid), pad = PAD * u, c = cv(w * u + 2 * pad, h * u + 2 * pad), g = c.getContext('2d'), L = loops(cells), M = cv(c.width, c.height), q = M.getContext('2d'), small = u < 30; q.setTransform(u, 0, 0, u, pad, pad); L.forEach(function (l) { q.fill(new Path2D(ring(l, .022, .1))); });
      if (!small && /tweed|knit|felt|flannel/.test(o.m)) { sd = 7 + pid; q.lineWidth = .012; L.forEach(function (l) { var e = samples(ringPts(l, .022, .1)), T = e.getTotalLength(); for (var t = 0; t < T; t += .035) { var p = e.getPointAtLength(t); q.beginPath(); q.moveTo(p.x, p.y); q.lineTo(p.x + (rnd() - .5) * .07, p.y + (rnd() - .5) * .07); q.stroke(); } }); }
      finish(g, M, Object.assign({}, o, { u: u, turn: turn, h: small ? u * .06 : u * .034, e: u * .03, paint: function (t) {
        t.save(); t.setTransform(u, 0, 0, u, pad, pad);
        cells.forEach(function (k) { var G = t.createRadialGradient(k[0] + .42, k[1] + .4, .05, k[0] + .5, k[1] + .5, .72); G.addColorStop(0, 'rgba(255,250,232,.15)'); G.addColorStop(.6, 'rgba(255,250,232,0)'); G.addColorStop(1, 'rgba(56,24,20,.17)'); t.fillStyle = G; t.fillRect(k[0], k[1], 1, 1); });
        var S = {}; cells.forEach(function (k) { S[k.join()] = 1; }); var seam = function (a, b, x, y) { t.lineWidth = .026; t.strokeStyle = 'rgba(56,24,20,.3)'; t.beginPath(); t.moveTo(a, b); t.lineTo(x, y); t.stroke(); t.lineWidth = .02; t.strokeStyle = 'rgba(255,250,232,.3)'; var n = a === x ? [.022, 0] : [0, .022]; t.beginPath(); t.moveTo(a + n[0], b + n[1]); t.lineTo(x + n[0], y + n[1]); t.stroke(); };
        cells.forEach(function (k) { var x = k[0], y = k[1]; if (S[(x + 1) + ',' + y]) seam(x + 1, y, x + 1, y + 1); if (S[x + ',' + (y + 1)]) seam(x, y + 1, x + 1, y + 1); });
        if (!small) L.forEach(function (l) { t.lineWidth = .1; t.strokeStyle = 'rgba(255,250,235,' + (lum(o.c) > .72 ? .3 : .13) + ')'; t.stroke(new Path2D(ring(l, .075, .06))); t.lineWidth = .014; t.strokeStyle = 'rgba(48,20,16,.34)'; t.stroke(new Path2D(ring(l, .132, .04))); t.lineWidth = .012; t.strokeStyle = 'rgba(255,250,235,.32)'; t.stroke(new Path2D(ring(l, .146, .035))); });
        t.restore(); } }), pad, pad);
      g.setTransform(u, 0, 0, u, pad, pad); if (!small) L.forEach(function (l) { thread(g, ringPts(l, .08, .06), o.th, .03, .115, .085); });
      if (!nob && pid >= 0 && window.PATCHES && PATCHES[pid] && PATCHES[pid].inc) patchBtns(cells, PATCHES[pid].inc).forEach(function (k) { button(g, k[0] + .5, k[1] + .5, small ? .36 : .27, '#e9b24a', 4, '#fff6e0'); });
      hit = pc[key] = c;
    }
    var r = cv(hit.width, hit.height); r.getContext('2d').drawImage(hit, 0, 0); return r;
  }
  // ---------- things and addresses
  var things = {}, urls = {};
  var TH = function (f) { var r = function (g, w, h, a, b) { g.scale(w / 100, w / 100); f(g, a, b, 100 * h / w); }; r.raw = f; return r; }, lay2 = function (g, c) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); lay(g, g.canvas.width, g.canvas.height, { c: c, m: 'linen', u: 70 * DPR }); g.restore(); };   // drawn on a box 100 wide
  function pin(g, x, y, a, l, c) { g.save(); g.translate(x, y); g.rotate(a); stitch(g, 0, 0, 0, -l, '#c9ccd0', 1.8); piece(g, 'M-4.4 ' + -l + 'a4.4 4.4 0 1 1 8.8 0a4.4 4.4 0 1 1 -8.8 0', { c: c, h: 1.2, e: 1 }); g.restore(); }
  things.button = TH(function (g, c, n) { button(g, 48, 47, 42, c ? '#' + c : '#e9b24a', n ? +n : 4, '#fff6e0'); });
  things.spool = TH(function (g, col) { var c = col ? '#' + col : C.teal; piece(g, 'M20 78Q50 71 80 78Q85 92 72 93Q50 97 28 93Q15 92 20 78Z', { c: '#cfa06a', m: 'linen', h: 2.4 }); piece(g, 'M27 24H73Q79 50 73 82Q50 87 27 82Q21 50 27 24Z', { c: c, m: 'felt', h: 1.6, e: 5 }); for (var y = 27; y < 82; y += 5.4) stitch(g, 25, y + 2.4, 75, y - 1, mix(c, '#ffffff', .24), 2.2); piece(g, 'M18 15Q50 5 82 15Q88 28 76 29Q50 33 24 29Q12 28 18 15Z', { c: '#dcb27c', m: 'linen', h: 2.4 }); piece(g, 'M42 17Q50 13 58 17Q58 23 50 23Q42 23 42 17Z', { c: '#7a5236', h: 0, e: 1 }); });
  things.pincushion = TH(function (g) { piece(g, 'M50 24C76 14 94 34 92 58C90 84 70 92 50 90C30 92 10 84 8 58C6 34 24 14 50 24Z', { c: C.madder, m: 'felt', h: 3.4, e: 8 }); [[50, 26, 50, 88, 0], [50, 26, 24, 84, -22], [50, 26, 76, 84, 22]].forEach(function (a) { thread(g, 'M' + a[0] + ' ' + a[1] + 'Q' + (50 + a[4] * 1.5) + ' 54 ' + a[2] + ' ' + a[3], '#f6d9a8', 1.8, 6, 3.4); }); piece(g, 'M50 32L40 41L38 30L24 30L36 22L34 10L46 18L56 8L60 20L74 20L64 29L66 40Z', { c: C.forest, h: 2.2 }); pin(g, 70, 42, .5, 30, '#f1d68c'); pin(g, 30, 46, -.6, 26, '#93b9d1'); });
  things.thimble = TH(function (g) { piece(g, 'M26 30Q28 12 50 12Q72 12 74 30L82 80Q50 94 18 80Z', { c: '#b9bec4', m: 'canvas', h: 3, e: 6 }); piece(g, 'M17 72Q50 86 83 72L85 84Q50 98 15 84Z', { c: C.mustard, h: 1.6, s: '#fdf6e4', i: 5 }); for (var y = 26; y < 68; y += 10) for (var x = 34; x < 72; x += 10) { g.fillStyle = 'rgba(60,50,60,.35)'; g.beginPath(); g.arc(x + (y / 10 % 2 | 0) * 5, y, 1.9, 0, TAU); g.fill(); } });
  things.needle = TH(function (g, c, n, H) { cord(g, 'M52 16C92 6 90 60 60 52C30 44 14 86 46 ' + (H - 14), c ? '#' + c : C.madder, 3.4); piece(g, 'M50 4Q59 4 58 20L51 ' + (H - 4) + 'L49 ' + (H - 4) + 'L42 20Q41 4 50 4Z', { c: '#d3d6da', h: 2.2, e: 2.4 }); piece(g, 'M50 9Q53 9 52.6 24H47.4Q47 9 50 9Z', { c: '#6a5a58', h: 0, e: .6 }); });
  things.scissors = TH(function (g) { piece(g, 'M47 52L80 4Q88 14 82 24L55 58Z', { c: '#ccd1d6', m: 'felt', h: 2.6 }); piece(g, 'M53 52L20 4Q12 14 18 24L45 58Z', { c: '#dfe3e6', m: 'felt', h: 2.6 }); piece(g, ['M56 56C70 60 84 70 80 84C76 96 58 94 57 80C56 72 54 66 52 60', 'M44 56C30 60 16 70 20 84C24 96 42 94 43 80C44 72 46 66 48 60'], { w: 9, c: C.brick, h: 2.6, s: '#fdf6e4', sw: 1.6 }); button(g, 50, 53, 6, '#e9b24a', 2); });
  things.leather = TH(function (g, col) { piece(g, 'M8 10Q9 7 13 7L88 8Q92 8 92 12L93 87Q93 92 88 92L12 93Q7 93 7 88Z', { c: col ? '#' + col : C.leather, m: 'leather', h: 3, e: 5, u: 110, s: '#f3dcb4', sw: 2.8, sl: 9, sg: 6, i: 10 }); cross(g, 50, 50, 15, '#f3dcb4', 5); });
  things.torn = TH(function (g) { piece(g, 'M4 4H96V96H4Z M22 30L34 22L48 28L62 20L78 30L74 46L82 60L72 78L56 74L44 82L28 74L30 58L18 48Z', { c: '#8d7f70', m: 'canvas', h: 2 }); thread(g, 'M22 30L34 22L48 28L62 20L78 30L74 46L82 60L72 78L56 74L44 82L28 74L30 58L18 48Z', '#efe0c0', 2, 3, 5); });
  things.badge = TH(function (g) { piece(g, 'M30 60L20 98L36 90L46 99L54 60Z', { c: C.berry, m: 'cotton', h: 2 }); piece(g, 'M70 60L80 98L64 90L54 99L46 60Z', { c: C.berry, m: 'cotton', h: 2 }); var d = 'M50 4'; for (var i = 0; i < 12; i++) { var a = (i + 1) / 12 * TAU - Math.PI / 2, b = a - TAU / 24; d += 'Q' + (50 + Math.cos(b) * 46).toFixed(1) + ' ' + (42 + Math.sin(b) * 46).toFixed(1) + ' ' + (50 + Math.cos(a) * 38).toFixed(1) + ' ' + (42 + Math.sin(a) * 38).toFixed(1); } piece(g, d + 'Z', { c: C.saffron, h: 3, e: 4 }); piece(g, 'M21 42a29 29 0 1 1 58 0a29 29 0 1 1 -58 0', { c: '#fbf3e0', m: 'cotton', h: 1.6, s: C.berry, sw: 2, i: 4 }); piece(g, 'M37 29H62L47 59', { w: 9, c: C.teal, h: 1.8, s: '#fdf6e4', sw: 1.8 }); });
  things.hourglass = TH(function (g) { piece(g, 'M24 14H76Q74 38 56 50Q74 62 76 86H24Q26 62 44 50Q26 38 24 14Z', { c: '#eef4f2', m: 'cotton', h: 2.4, e: 4 }); piece(g, 'M33 28H67Q62 40 50 47Q38 40 33 28Z', { c: C.saffron, h: 0, e: 1.6 }); piece(g, 'M31 82Q36 66 50 62Q64 66 69 82Z', { c: C.saffron, h: 0, e: 1.6 }); stitch(g, 50, 46, 50, 62, C.saffron, 3); piece(g, 'M16 6H84V18H16Z', { c: C.denim, h: 2, s: '#fdf6e4', i: 6, sw: 2 }); piece(g, 'M16 82H84V94H16Z', { c: C.denim, h: 2, s: '#fdf6e4', i: 6, sw: 2 }); });
  things.disc = TH(function (g, c) { var s = c === 'saffron'; piece(g, 'M6 48a43 43 0 1 1 86 0a43 43 0 1 1 -86 0', { c: s ? '#edb850' : '#fbf3e0', h: 2.4, e: 3, s: s ? '#8a5a1e' : '#b08455', i: 7, sw: 2.6, sl: 8, sg: 6 }); });
  things.result = TH(function (g, k, b, H) { // the judging: bunting, the prize, the winner
    lay2(g, k === 'win' ? '#c9dcd6' : '#dfd3c0'); var F2 = [1, 2, 0, 7, 28, 25, 11, 13, 15, 22, 24], i, y; cord(g, 'M-2 3Q25 9 50 3.4Q75 9 102 3', '#fdf6e4', .4); for (i = 0; i < 14; i++) { var x = i * 7.4 + 1, t = ((x + 2.6) % 50) / 50; y = 3 + Math.sin(t * Math.PI) * 2.6; var q = cloth(F2[i % 11]); piece(g, 'M' + x + ' ' + y + 'H' + (x + 5.4) + 'L' + (x + 2.7) + ' ' + (y + 5.4) + 'Z', { c: q.c, m: q.m, p: q.p, c2: q.c2, c3: q.c3, h: .3, e: .3, u: 5 * scaleOf(g) }); }
    var put = function (n, a, x, y, w) { g.save(); g.translate(x, y); g.scale(w / 100, w / 100); things[n].raw(g, a[0], a[1], 100); g.restore(); }; put('doll', [k === 'win' ? 'you' : 'marden'], 41, 6.4, 18); put('badge', [], 24, 8.6, 13); put(k === 'win' ? 'badge' : 'spool', [], 63, 8.6, 13); put('bloom', ['d6707f'], 8, 9, 14); put('bloom', ['e5a83e'], 79, 9, 14); });
  /* a bud for the ground and the corners */
  things.bloom = TH(function (g, c) { c = c ? '#' + c : C.coral; thread(g, 'M50 96C48 76 52 62 50 46', C.forest, 3, 7, 3); piece(g, ['M50 84C30 84 22 72 20 58C38 60 48 70 50 84Z', 'M51 76C70 74 78 62 80 50C62 52 52 62 51 76Z'], { c: C.moss, h: 1.8, s: '#eaf0cf', sw: 1.4, i: 4 }); for (var i = 0; i < 6; i++) { g.save(); g.translate(50, 30); g.rotate(i * TAU / 6); piece(g, 'M0 -4C-12 -10 -10 -26 0 -26C10 -26 12 -10 0 -4Z', { c: i % 2 ? c : mix(c, '#fff6e4', .18), h: 1.6 }); g.restore(); } button(g, 50, 30, 8, '#e9b24a', 2); });
  // ---------- felt dolls in an embroidery hoop. [ground, skin, hair colour, hair, dress colour, dress print, print colour, extra]
  var DOLL = { you: ['#cfe0d8', '#f0c8a6', '#7a4a2e', 'bob', '#23706b', 'dots', '#f3ead0', ''], wren: ['#d5e4e4', '#f0c8a6', '#c9c4c0', 'bun', '#3f7f90', 'sprig', '#f3e2b8', 'glasses'], poppy: ['#f6e6b6', '#f3cfae', '#d9793f', 'curls', '#e5a83e', 'dots', '#fff4d8', 'flower'], tilly: ['#f4d6da', '#c98f63', '#3f2a22', 'braids', '#d6707f', 'gingham', '#fbeede', 'thimble'], fernsby: ['#dfe6c6', '#f0c8a6', '#efe9df', 'bun', '#7f9143', 'leaves', '#dfe6b8', 'glasses'], odette: ['#e2d6e8', '#8a5a3e', '#2e2024', 'afro', '#8d6aa8', 'argyle', '#d3bfe2', ''], bram: ['#e6d3bd', '#eec09a', '#6b412a', 'beard', '#8d6147', 'plaid', '#d9b27a', 'cap'], marguerite: ['#f1d0cc', '#f3cfae', '#8e2f3a', 'updo', '#a83a4a', 'stars', '#f3dfae', 'pearls'], ivo: ['#cfdfea', '#d9a273', '#3a4f78', 'short', '#4f739f', 'ticking', '#e8f0f2', 'scarf'], hester: ['#f6dcc4', '#f0c8a6', '#e0a24a', 'bob', '#c9653f', 'chevron', '#fbe3c8', 'pinwheel'], tobias: ['#d3e0d4', '#b57c54', '#4a3a34', 'short', '#44725a', 'pane', '#cfe0c0', 'feather'], aurelia: ['#ead2e6', '#f3cfae', '#e7c97a', 'long', '#7b4869', 'stars', '#f1d68c', 'crown'], marden: ['#ead9c0', '#eec09a', '#b9b2aa', 'mustache', '#7a4a4a', 'pin', '#e5c9a0', 'cap'] };
  things.doll = TH(function (g, who, bare) {
    var d = DOLL[who] || DOLL.marden, sk = d[1], hc = d[2], hs = d[3], x = d[7], E = '#33261f'; g.save();
    if (!bare) { piece(g, 'M3 51a47 47 0 1 1 94 0a47 47 0 1 1 -94 0', { c: '#d2a36c', m: 'linen', h: 2.6, e: 2.4 }); piece(g, 'M10 51a40 40 0 1 1 80 0a40 40 0 1 1 -80 0', { c: d[0], m: 'cotton', h: 0, e: 2 }); piece(g, 'M43 1H57V8H43Z', { c: C.mustard, h: 1.4 }); g.beginPath(); g.arc(50, 51, 40, 0, TAU); g.arc(50, 20, 30, Math.PI, TAU); g.clip(); }
    var H = function (p, o) { piece(g, p, Object.assign({ c: hc, m: hs === 'afro' || hs === 'curls' ? 'felt' : 'knit', h: 1.6, u: 70 }, o || {})); };
    if (hs === 'long') H('M24 44C20 14 80 14 76 44C78 66 84 78 80 92H20C16 78 22 66 24 44Z'); if (hs === 'bob') H('M25 44C22 14 78 14 75 44C76 56 78 62 74 70H26C22 62 24 56 25 44Z');
    if (hs === 'braids') { H(['M28 46C18 56 26 66 20 78C18 88 30 90 32 80C36 70 32 60 34 50Z', 'M72 46C82 56 74 66 80 78C82 88 70 90 68 80C64 70 68 60 66 50Z']); button(g, 25, 80, 4, '#e9b24a', 2); button(g, 75, 80, 4, '#e9b24a', 2); }
    if (hs === 'afro' || hs === 'curls') { var q = hs === 'afro' ? 14 : 11; for (var i = 0; i < 11; i++) { var a = Math.PI * (.92 + i * .116), X = 50 + Math.cos(a) * 24, Y = 42 + Math.sin(a) * 22; H('M' + (X - q) + ' ' + Y + 'a' + q + ' ' + q + ' 0 1 1 ' + 2 * q + ' 0a' + q + ' ' + q + ' 0 1 1 ' + -2 * q + ' 0'); } }
    if (hs === 'bun') H('M37 17a13 11 0 1 1 26 0a13 11 0 1 1 -26 0'); if (hs === 'updo') H('M32 26C28 4 72 2 68 26Z');
    piece(g, 'M14 100C14 80 32 74 42 73H58C68 74 86 80 86 100Z', { c: d[4], p: d[5], c2: d[6], c3: d[6], m: 'cotton', u: 46 * scaleOf(g), h: 2, s: '#fdf6e4', i: 4, sw: 1.3 }); piece(g, 'M43 62H57V76Q50 82 43 76Z', { c: mix(sk, '#8a4a30', .16), h: 1 });
    piece(g, ['M27 47a5 6 0 1 1 10 0a5 6 0 1 1 -10 0', 'M63 47a5 6 0 1 1 10 0a5 6 0 1 1 -10 0'], { c: mix(sk, '#a85a40', .14), h: 1 }); piece(g, 'M50 24C68 24 70 38 69 48C68 62 60 70 50 70C40 70 32 62 31 48C30 38 32 24 50 24Z', { c: sk, h: 2, e: 2.6 });
    piece(g, ['M34 54a4.6 3.8 0 1 1 9.2 0a4.6 3.8 0 1 1 -9.2 0', 'M56.8 54a4.6 3.8 0 1 1 9.2 0a4.6 3.8 0 1 1 -9.2 0'], { c: mix(sk, '#d2564e', .42), h: 0, e: .6 });
    if (hs === 'beard') H('M31 48C31 74 42 80 50 80C58 80 69 74 69 48C64 56 60 56 50 55C40 56 36 56 31 48Z', { h: 1.8 });
    [42, 58].forEach(function (X) { piece(g, 'M' + (X - 2.9) + ' 46a2.9 3.2 0 1 1 5.8 0a2.9 3.2 0 1 1 -5.8 0', { c: E, h: .6, e: .5 }); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(X - .9, 44.8, .9, 0, TAU); g.fill(); stitch(g, X - 3.4, 39.6, X + 3.4, 39, mix(hc, '#33261f', .35), 1.3); }); piece(g, 'M47.6 52a2.6 2.3 0 1 1 5.2 0a2.6 2.3 0 1 1 -5.2 0', { c: mix(sk, '#b8553c', .3), h: .7, e: .6 });
    cord(g, hs === 'beard' ? 'M45 60Q50 64 55 60' : 'M43 58.5Q50 65.5 57 58.5', '#a23a3e', 1.7); if (hs === 'mustache') H('M50 55C44 52 36 56 34 63C42 65 48 62 50 58C52 62 58 65 66 63C64 56 56 52 50 55Z', { h: 1.4 });
    if (hs === 'bob' || hs === 'long') H('M50 22C70 22 74 34 71 46C66 42 62 36 60 32C54 38 42 40 32 40C31 44 30 46 29 46C26 34 30 22 50 22Z'); else if (hs === 'braids') H('M50 21C70 21 73 36 70 44C66 36 58 32 50 30C42 32 34 36 30 44C27 36 30 21 50 21Z'); else if (hs === 'bun' || hs === 'updo') H('M50 21C68 21 72 34 70 43C64 38 60 33 50 32C40 33 36 38 30 43C28 34 32 21 50 21Z'); else if (hs === 'afro' || hs === 'curls') H('M50 23C64 23 70 32 69 40C62 34 58 32 50 33C42 32 38 34 31 40C30 32 36 23 50 23Z'); else H('M50 20C68 20 73 32 70 42C68 34 60 31 52 32C44 28 34 32 30 42C27 32 32 20 50 20Z');
    if (x === 'glasses') { cord(g, 'M36 47a6 6 0 1 1 12 0a6 6 0 1 1 -12 0M52 47a6 6 0 1 1 12 0a6 6 0 1 1 -12 0', '#8a5a2c', 1.5); cord(g, 'M48 46H52', '#8a5a2c', 1.5); }
    if (x === 'cap') { piece(g, 'M28 30C26 8 74 8 72 30Z', { c: hs === 'beard' ? C.forest : C.navy, m: 'tweed', h: 2, u: 60 }); piece(g, 'M24 30C34 24 66 24 78 31C80 37 74 37 68 34C56 31 40 32 30 35C24 36 22 33 24 30Z', { c: hs === 'beard' ? '#355c48' : '#2f3f62', m: 'tweed', h: 1.8, s: '#f1d68c', i: 2.6, sw: 1.1 }); button(g, 50, 12, 3.6, '#e9b24a', 2); }
    if (x === 'flower') { g.save(); g.translate(66, 24); g.scale(.36, .36); for (i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); piece(g, 'M0 -4C-14 -10 -12 -30 0 -30C12 -30 14 -10 0 -4Z', { c: C.madder, h: 3 }); g.restore(); } button(g, 0, 0, 10, '#f1d68c', 2); g.restore(); }
    if (x === 'thimble') { piece(g, 'M40 21L42 6Q50 2 58 6L60 21Q50 25 40 21Z', { c: '#b9bec4', m: 'canvas', h: 1.6, u: 60 }); piece(g, 'M38 18Q50 23 62 18V22Q50 28 38 22Z', { c: C.mustard, h: 1 }); }
    if (x === 'scarf') piece(g, 'M32 70Q50 80 68 70Q74 78 66 83L70 100H58L56 85Q40 86 33 80Q29 74 32 70Z', { c: C.madder, m: 'knit', h: 1.8, u: 60, s: '#fdf6e4', i: 2.6, sw: 1.2 }); if (x === 'pearls') for (i = 0; i < 7; i++) button(g, 38 + i * 4, 75 + Math.sin(i / 6 * Math.PI) * 5, 2.2, '#f7f1e6', 2, null);
    if (x === 'pinwheel') for (i = 0; i < 4; i++) { g.save(); g.translate(68, 24); g.rotate(i * Math.PI / 2); piece(g, 'M0 0L0 -12L10 -4Z', { c: i % 2 ? C.teal : C.saffron, h: 1 }); g.restore(); } if (x === 'feather') { piece(g, 'M30 27C28 12 72 12 70 27Q50 20 30 27Z', { c: C.moss, m: 'felt', h: 1.8 }); piece(g, 'M66 24C72 8 84 6 86 4C88 16 80 26 68 28Z', { c: C.madder, h: 1.4, s: '#f6d9a8', i: 3, sw: 1 }); }
    if (x === 'crown') { piece(g, 'M32 26L28 6L40 15L50 2L60 15L72 6L68 26Q50 20 32 26Z', { c: C.saffron, h: 2, s: '#fff6e0', i: 3, sw: 1.2 }); button(g, 50, 16, 3.2, '#a83a4a', 2); }
    g.restore();
  });
  function art(name, w, h) { var a = name.split(':'), f = things[a[0]], z = DPR, c = cv(w * z, (h || w) * z), g = c.getContext('2d'); g.scale(z, z); if (f) f(g, w, h || w, a[1], a[2]); return c; }
  function toUrl(c) { var b = atob(c.toDataURL('image/png').split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: 'image/png' })); }
  function url(name, w, h) { var k = name + '|' + w + '|' + (h || w); return urls[k] || (urls[k] = toUrl(art(name, w, h))); }
  function cssVars() {
    var st = document.documentElement.style; ['felt', 'linen', 'cotton', 'canvas', 'denim'].forEach(function (n) { var c = weave(n)[0]; st.setProperty('--cl-' + n, 'url(' + toUrl(c) + ')'); });
    [['cream', '#fdf6e4'], ['brown', '#a0764c'], ['red', '#b9473c'], ['teal', '#23706b']].forEach(function (s) { var c = cv(96, 96), g = c.getContext('2d'); g.scale(2, 2); for (var i = 0; i < 4; i++) { g.save(); g.translate(24, 24); g.rotate(i * Math.PI / 2); g.translate(-24, -24); /* one repeat of the side = 16 units = two stitches */ stitch(g, 17.6, 4, 22.2, 4, s[1], 1.7); stitch(g, 25.6, 4, 30.2, 4, s[1], 1.7); stitch(g, 9.6, 4.6, 14.2, 4, s[1], 1.7); stitch(g, 4.6, 14.2, 5.6, 9.6, s[1], 1.7); g.restore(); } st.setProperty('--cl-st-' + s[0], 'url(' + toUrl(c) + ')'); });
  }
  return { on: on, C: C, PAD: PAD, DPR: DPR, cv: cv, DOLL: DOLL, mix: mix, rnd: rnd, seed: function (n) { sd = n; }, lay: lay, piece: piece, thread: thread, stitch: stitch, cross: cross, cord: cord, button: button, word: word, loops: loops, ring: ring, cloth: cloth, F: F, patch: patch, patchBtns: patchBtns, things: things, art: art, toUrl: toUrl, url: url, cssVars: cssVars };
})();
