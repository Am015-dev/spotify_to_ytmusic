/* The place around the road: one drawn landscape per circuit, painted once into a canvas (what moves in it is drawn in live.js).
   The ground is seen tilted: a world point (x, y) lies on the picture at (x, y * K). Heights go straight up. Everything here is in picture units.
   One light: the sun stands upper right. Right sides glow, every shadow falls to the lower left, all in one ink. */
var K = .7, SUN = [-.85, .5];
var WORLD = { x0: -420, y0: -330, w: 2840, h: 1560, id: '', flags: [], crowd: [], boats: [], glints: [], mills: [] };
function hex3(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
function mix(a, b, t) { var p = hex3(a), q = hex3(b); return '#' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
function rng(n) { return function () { n = n * 16807 % 2147483647; return n / 2147483647; }; }

/* ---------- the kit of parts. c = canvas context, th = the land's colours ---------- */
function Kit(c, tk, th) {
  var o = this, things = [], shade = [];
  o.c = c; o.tk = tk; o.th = th;
  var dk = function (a, t) { return mix(a, th.ink, t); }, lt = function (a, t) { return mix(a, th.sun, t); }; o.dk = dk; o.lt = lt;
  var P = o.P = function (a, f) { c.beginPath(); a.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); };
  var R = o.R = function (x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); };
  var E = o.E = function (x, y, a, b, f, rot) { c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, 7); c.fillStyle = f; c.fill(); };
  var L = o.L = function (a, s, w) { c.beginPath(); a.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  o.S = function (d, f, w) { var p = new Path2D(d); if (w) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } else { c.fillStyle = f; c.fill(p); } };
  o.clip = function (d, f) { c.save(); c.clip(new Path2D(d)); f(); c.restore(); };
  o.add = function (y, f) { things.push([y, f]); };
  /* shadows are collected and laid down in one pass, so two of them never get darker than one */
  o.sh = function (a) { var s = 0; a.forEach(function (p, i) { var q = a[(i + 1) % a.length]; s += p[0] * q[1] - q[0] * p[1]; }); shade.push(s < 0 ? a.slice().reverse() : a); };
  o.shBox = function (x, y, w, d, h) { var e = d * .5, X = SUN[0] * h, Y = SUN[1] * h; o.sh([[x, y], [x + X, y + Y], [x + w + X, y + Y], [x + w, y]]); o.sh([[x, y], [x + X, y + Y], [x + d + X, y - e + Y], [x + d, y - e]]); o.sh([[x + X, y + Y], [x + w + X, y + Y], [x + w + d + X, y - e + Y], [x + d + X, y - e + Y]]); };
  o.shDisc = function (x, y, h, r) { var a = [], b = []; for (var i = 0; i < 12; i++) { var t = i / 12 * 6.283; a.push([x + SUN[0] * h + Math.cos(t) * r, y + SUN[1] * h + Math.sin(t) * r * .62]); } o.sh(a); o.sh([[x - 3, y], [x + 3, y], [x + SUN[0] * h + 3, y + SUN[1] * h], [x + SUN[0] * h - 3, y + SUN[1] * h]]); };
  o.layShade = function () { c.beginPath(); shade.forEach(function (a) { a.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); }); c.fillStyle = th.shade; c.fill(); shade = []; };
  o.stand = function () { things.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (t) { t[1](); }); things = []; };

  /* what must stay free: the road and the limit signs */
  var pts = []; for (var i = 0; i < tk.dense.length; i++) pts.push([tk.dense[i][0], tk.dense[i][1] * K]);
  var zones = tk.list.map(function (k) { var s = signXY(tk, k); return [s.x - 44, s.y - 92, s.x + 44, s.y + 10]; });
  o.clear = function (x0, y0, x1, y1, mx, my) { mx = mx == null ? 84 : mx; my = my == null ? 60 : my; return !pts.some(function (q) { return q[0] > x0 - mx && q[0] < x1 + mx && q[1] > y0 - my && q[1] < y1 + my; }) && !zones.some(function (z) { return x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]; }); };
  o.side = function (arc, off) { var q = tk.at(arc); return [q.x - Math.sin(q.a) * off, (q.y + Math.cos(q.a) * off) * K, q.a]; };

  /* ---- houses ---- */
  o.box = function (x, y, w, h, d, f, roof) { var e = d * .5; P([[x + w, y], [x + w + d, y - e], [x + w + d, y - e - h], [x + w, y - h]], lt(f, .45)); R(x, y - h, w, h, f); P([[x, y - h], [x + w, y - h], [x + w + d, y - h - e], [x + d, y - h - e]], roof || lt(f, .6)); };
  o.panes = function (x, y, w, h, f, r) { var n = Math.max(2, Math.round(w / 15)), m = Math.max(1, Math.floor((h - 8) / 19)), g = w / n; for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) { R(x + g * i + g * .27, y - h + 8 + j * 19, g * .46, 10, r() < (th.lit || .12) ? '#ffe08a' : dk(f, .55)); if (r() > .55) R(x + g * i + g * .12, y - h + 8 + j * 19, g * .14, 10, th.shut || '#3f8f86'); } };
  o.house = function (x, y, w, h, d, f, roof, r, extra) {
    o.shBox(x, y, w, d, h + 10);
    o.add(y, function () {
      var e = d * .5, rh = 14 + w * .12, ov = 3; o.box(x, y, w, h, d, f); o.panes(x, y, w, h, f, r);
      if (roof === 'flat') { P([[x + 5, y - h - 2], [x + w - 2, y - h - 2], [x + w + d - 6, y - h - e + 3], [x + d - 1, y - h - e + 3]], lt(f, .25)); }
      else { var a = [x + w + d / 2, y - h - e / 2 - rh], b = [x + d / 2, y - h - e / 2 - rh]; P([[x + w + ov, y - h], [x + w + d + ov, y - h - e], a], lt(f, .55)); P([[x - ov, y - h + 2], [x + w + ov, y - h + 2], a, b], roof); P([b, a, [x + w + ov, y - h + 2], [x + w - 7, y - h + 2]], lt(roof, .4)); c.globalAlpha = .22; for (var i = 1; i < w / 9; i++) L([[x - ov + i * 9, y - h + 1], [b[0] + i * 9 - 1, b[1] + 1]], th.ink, 1); c.globalAlpha = 1; }
      if (extra === 'awn') { var n = Math.round(w / 9); for (var k = 0; k < n; k++) P([[x + k * w / n, y - 23], [x + (k + 1) * w / n, y - 23], [x + (k + 1) * w / n - 1, y - 12], [x + k * w / n - 1, y - 12]], k % 2 ? '#fff2d6' : '#e2452b'); R(x + 3, y - 12, w - 6, 12, dk(f, .6)); R(x + w * .3, y - 12, 8, 12, '#ffe08a'); }
      if (extra === 'chim') { R(x + w * .25, y - h - rh - 8, 7, 16, dk(roof === 'flat' ? f : roof, .2)); R(x + w * .25 + 5, y - h - rh - 8, 3, 16, lt(f, .4)); }
    });
  };
  o.tower = function (x, y, w, h, f, roof) { o.shBox(x, y, w, w * .7, h + 20); o.add(y, function () { var d = w * .7; o.box(x, y, w, h, d, f); R(x + w * .3, y - h + 12, w * .4, 20, dk(f, .6)); E(x + w * .5, y - h + 12, w * .2, w * .2, dk(f, .6)); R(x - 3, y - h + 40, w + 3, 4, lt(f, .5)); var t = [x + w * .5 + d * .5, y - h - d * .25 - w * 1.1]; P([[x - 3, y - h], [x + w + 1, y - h], t], roof); P([[x + w + 1, y - h], [x + w + d + 2, y - h - d * .5], t], lt(roof, .45)); L([t, [t[0], t[1] - 14]], th.ink, 2); }); };

  /* ---- trees ---- */
  o.palm = function (x, y, k) { o.shDisc(x, y, 62 * k, 20 * k); o.add(y, function () { var t = [x + 7 * k, y - 62 * k]; c.beginPath(); c.moveTo(x - 3 * k, y); c.quadraticCurveTo(x - 2 * k, y - 34 * k, t[0] - 1 * k, t[1]); c.lineTo(t[0] + 3 * k, t[1]); c.quadraticCurveTo(x + 5 * k, y - 32 * k, x + 4 * k, y); c.fillStyle = '#a8683c'; c.fill(); L([[x + 3 * k, y], [x + 4 * k, y - 28 * k], [t[0] + 2 * k, t[1]]], '#e9ae68', 1.8 * k);
    [[-30, 8, 0], [-26, -9, 0], [28, 12, 1], [-13, 20, 0], [31, -4, 1], [14, 22, 1], [-10, -20, 0], [16, -18, 1]].forEach(function (f) { c.beginPath(); c.moveTo(t[0], t[1]); c.quadraticCurveTo(t[0] + f[0] * .5 * k, t[1] + (f[1] - 20) * k, t[0] + f[0] * k, t[1] + f[1] * k); c.quadraticCurveTo(t[0] + f[0] * .55 * k, t[1] + (f[1] - 7) * k, t[0], t[1] + 4 * k); c.fillStyle = f[2] ? th.leafL : th.leaf; c.fill(); }); E(t[0], t[1] + 2 * k, 4 * k, 3.4 * k, '#8a4a26'); }); };
  o.tree = function (x, y, k, f) { f = f || th.leaf; o.shDisc(x, y, 34 * k, 16 * k); o.add(y, function () { R(x - 2.5 * k, y - 14 * k, 5 * k, 14 * k, '#7c4a2c'); E(x, y - 26 * k, 17 * k, 16 * k, dk(f, .22)); E(x + 3 * k, y - 28 * k, 14 * k, 13.5 * k, f); E(x + 7 * k, y - 32 * k, 8 * k, 7.5 * k, lt(f, .35)); }); };
  o.cypress = function (x, y, k) { o.shDisc(x, y, 50 * k, 7 * k); o.add(y, function () { c.beginPath(); c.moveTo(x, y - 62 * k); c.quadraticCurveTo(x + 13 * k, y - 18 * k, x + 5 * k, y); c.lineTo(x - 5 * k, y); c.quadraticCurveTo(x - 13 * k, y - 18 * k, x, y - 62 * k); c.fillStyle = dk(th.leaf, .3); c.fill(); c.beginPath(); c.moveTo(x, y - 62 * k); c.quadraticCurveTo(x + 13 * k, y - 18 * k, x + 5 * k, y); c.quadraticCurveTo(x + 5 * k, y - 26 * k, x, y - 62 * k); c.fillStyle = lt(th.leaf, .18); c.fill(); }); };
  o.pine = function (x, y, k, snow) { o.shDisc(x, y, 46 * k, 12 * k); o.add(y, function () { R(x - 2 * k, y - 8 * k, 4 * k, 8 * k, '#6d4329'); [[17, -6, -32], [14, -20, -46], [10, -34, -60]].forEach(function (s) { P([[x - s[0] * k, y + s[1] * k], [x + s[0] * k, y + s[1] * k], [x, y + s[2] * k]], dk(th.leaf, .25)); P([[x + 2 * k, y + s[1] * k], [x + s[0] * k, y + s[1] * k], [x, y + s[2] * k]], snow ? '#f4f8f4' : lt(th.leaf, .2)); }); }); };

  /* ---- race day ---- */
  function room(x, y, w, h) {   /* a circuit that borrows another one's land: the nearest free place beside the road for a stand or the pits, or none */
    if (!TRACKDEFS[tk.id].land) return [x, y]; var best = null, sea = TRACKDEFS[tk.id].wet; for (var dx = -900; dx <= 900; dx += 50) for (var dy = -500; dy <= 160; dy += 30) { var m = Math.abs(dx) + 2 * Math.abs(dy); if ((!best || m < best[2]) && y + dy > 80 && x + dx > 60 && x + dx + w < 1940 && !(sea && x + dx < sea[2] && x + dx + w > sea[0] && y + dy > sea[1] && y + dy < sea[3]) && o.clear(x + dx, y + dy - h, x + dx + w, y + dy + 6, 66, 46)) best = [x + dx, y + dy, m]; } return best;
  }
  o.stand4 = function (x, y, w, n, roof) {   /* a grandstand with a crowd; the people themselves live in live.js */
    var at = room(x, y, w, n * 18 + 40); if (!at) return; x = at[0]; y = at[1];
    var st = 13, d = n * st, h = 34; zones.push([x - 12, y - h - d - 60, x + w + 28, y + 60]); o.shBox(x, y, w, d * .3, h + 66);
    o.add(y, function () {
      R(x, y - h, w, h, '#f7e3bd'); for (var i = 0; i < w / 26; i++) R(x + 6 + i * 26, y - h + 9, 14, h - 9, i % 2 ? '#c93a25' : '#a22d20'); R(x, y - h, w, 5, '#fff6e0');
      for (var r = 0; r < n; r++) { R(x + 4, y - h - (r + 1) * st, w - 8, st, r % 2 ? '#8a5a3a' : '#9c6a45'); R(x + 4, y - h - (r + 1) * st, w - 8, 2.5, '#d9a066'); }
      P([[x + w, y], [x + w + 16, y - 10], [x + w + 16, y - h - d - 34], [x + w, y - h - d]], '#ffd89a');
      var ry = y - h - d - 30; [0, .25, .5, .75, 1].forEach(function (t) { L([[x + 5 + (w - 10) * t, y - h - d], [x + 5 + (w - 10) * t, ry]], '#fff2d6', 4); }); P([[x - 10, ry + 9], [x + w + 8, ry + 9], [x + w + 26, ry - 13], [x + 10, ry - 13]], roof); P([[x - 10, ry + 9], [x + w + 8, ry + 9], [x + w + 8, ry + 15], [x - 10, ry + 15]], '#fff2d6'); for (var q = 0; q < w / 20; q++) P([[x - 10 + q * 20, ry + 15], [x + q * 20, ry + 15], [x - 5 + q * 20, ry + 22]], roof);
    });
    var rn = rng(Math.round(x + w)); for (var r = 0; r < n; r++) for (var X = x + 12; X < x + w - 10; X += 9.5) if (rn() > .1) WORLD.crowd.push({ x: X + rn() * 3, y: y - h - r * st - 5, c: Math.floor(rn() * CROWD.length), p: rn() * 6.3, s: 1 });
    [0, .33, .66, 1].forEach(function (t, k) { WORLD.flags.push({ x: x + 16 + (w - 14) * t, y: y - h - d - 42, h: 34, c: ['#e2452b', '#fff2d6', '#1f7f8c', '#f3b63f'][k] }); });
  };
  o.pits = function (x, y, n) {   /* pit boxes, each with its team's colour */
    var at = room(x, y, n * 60, 60); if (!at) return; x = at[0]; y = at[1];
    var w = 62; zones.push([x - 10, y - 80, x + n * w + 28, y + 60]); o.shBox(x, y, n * w, 20, 66);
    o.add(y, function () { o.box(x, y, n * w, 56, 24, '#fbeccb', '#d8b98a'); for (var i = 0; i < n; i++) { var f = COLS[i % 6].hex; R(x + i * w + 7, y - 36, w - 14, 36, '#3a2a4c'); R(x + i * w + 7, y - 36, w - 14, 6, '#241a33'); R(x + i * w + 3, y - 52, w - 6, 13, f); E(x + i * w + 20, y - 7, 7, 7, '#1f1830'); E(x + i * w + 20, y - 7, 3, 3, '#fbeccb'); R(x + i * w + 34, y - 15, 13, 15, f); R(x + i * w + 34, y - 15, 13, 3, '#fff2d6'); } R(x, y - 60, n * w, 5, '#fff6e0'); });
    for (var i = 0; i < n; i++) { WORLD.flags.push({ x: x + i * w + w / 2 + 10, y: y - 64, h: 24, c: COLS[i % 6].hex }); WORLD.crowd.push({ x: x + i * w + 52, y: y + 3, c: i % CROWD.length, p: i, s: 1.25 }); }
  };
  o.bales = function (a, b, off) { for (var s = a; s < b; s += 25) { var q = o.side(s, off); if ((o.dry && !o.dry(q[0], q[1])) || !o.clear(q[0] - 3, q[1] - 6, q[0] + 3, q[1], 72, 50)) continue; (function (q) { o.shBox(q[0] - 10, q[1] + 5, 19, 9, 13); o.add(q[1] + 5, function () { o.box(q[0] - 10, q[1] + 5, 19, 12, 9, '#dfa53c', '#ffd875'); R(q[0] - 10, q[1] - 2, 19, 1.6, '#a86f22'); }); })(q); } };
  o.people = function (a, b, off, gap) { var r = rng(Math.round(a + off + 900)); for (var s = a; s < b; s += gap || 13) for (var j = 0; j < 2; j++) { if (r() < .28) continue; var q = o.side(s + r() * 6, off + (off > 0 ? 1 : -1) * j * 14); if (o.dry && !o.dry(q[0], q[1])) continue; WORLD.crowd.push({ x: q[0], y: q[1], c: Math.floor(r() * CROWD.length), p: r() * 6.3, s: 1.15 }); } };
  o.fence = function (a, b, off) { var l = []; for (var s = a; s <= b; s += 22) l.push(o.side(s, off)); o.add(-1e4, function () { l.forEach(function (q) { L([[q[0], q[1]], [q[0], q[1] - 13]], '#fff2d6', 2.4); }); L(l.map(function (q) { return [q[0], q[1] - 11]; }), '#fff2d6', 2.6); }); };
  o.umbrella = function (x, y, f) { o.shDisc(x, y, 22, 14); o.add(y, function () { L([[x, y], [x + 2, y - 24]], '#fff2d6', 2); for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + 2, y - 30); c.ellipse(x + 2, y - 23, 16, 8, 0, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.fillStyle = i % 2 ? '#fff6e0' : f; c.fill(); } E(x + 2, y - 23, 16, 3.4, dk(f, .15)); }); };
  o.lamp = function (x, y, h) { h = h || 46; o.shDisc(x, y, h, 4); o.add(y, function () { L([[x, y], [x, y - h]], '#2f2745', 3); L([[x, y - h], [x + 10, y - h - 3]], '#2f2745', 2.4); E(x + 11, y - h, 4.6, 4, '#ffe9a8'); }); };
  o.lighthouse = function (x, y, k) { o.shBox(x - 14 * k, y, 28 * k, 8, 130 * k); o.add(y, function () { E(x, y, 40 * k, 14 * k, '#b98a62'); E(x, y - 6 * k, 38 * k, 12 * k, '#e8bd85'); for (var i = 0; i < 5; i++) { var a = (20 - i * 2) * k, b = (18 - i * 2) * k, y0 = y - (8 + i * 22) * k, y1 = y0 - 22 * k; P([[x - a, y0], [x + a, y0], [x + b, y1], [x - b, y1]], i % 2 ? '#fff2d6' : '#d8402a'); P([[x + a * .3, y0], [x + a, y0], [x + b, y1], [x + b * .3, y1]], i % 2 ? '#fffdf2' : '#ff7a4c'); } var t = y - 118 * k; R(x - 14 * k, t - 4 * k, 28 * k, 6 * k, '#2f2745'); R(x - 8 * k, t - 20 * k, 16 * k, 16 * k, '#ffe08a'); P([[x - 12 * k, t - 20 * k], [x + 12 * k, t - 20 * k], [x, t - 36 * k]], '#d8402a'); }); };
  o.crane = function (x, y, k, f) { o.shBox(x - 24 * k, y, 48 * k, 10, 120 * k); o.add(y, function () { var m = function (v) { return x + v * k * f; }; L([[m(-22), y], [m(-9), y - 100 * k]], '#d8402a', 7 * k); L([[m(22), y], [m(9), y - 100 * k]], '#ff7a4c', 7 * k); L([[m(-18), y - 30 * k], [m(13), y - 66 * k]], '#d8402a', 4 * k); L([[m(18), y - 30 * k], [m(-13), y - 66 * k]], '#d8402a', 4 * k); L([[m(-40), y - 104 * k], [m(100), y - 128 * k]], '#d8402a', 7 * k); L([[m(0), y - 140 * k], [m(96), y - 128 * k]], '#ff7a4c', 3 * k); R(x - 15 * k, y - 122 * k, 30 * k, 22 * k, '#fff2d6'); R(x - 8 * k, y - 117 * k, 12 * k, 9 * k, '#2f2745'); L([[m(84), y - 124 * k], [m(84), y - 70 * k]], '#2f2745', 2); R(m(84) - 13 * k, y - 70 * k, 26 * k, 14 * k, '#c98a4a'); }); };
  o.rows = function (x, y, w, h, f) { P([[x, y], [x + w, y], [x + w + h * .5, y - h], [x + h * .5, y - h]], f); c.globalAlpha = .4; for (var i = 1; i < h / 9; i++) L([[x + i * 4.5, y - i * 9], [x + w + i * 4.5, y - i * 9]], dk(f, .45), 2.4); c.globalAlpha = 1; };
  /* fill an area with things: far to near, each only where nothing important is hidden */
  o.fill = function (poly, dx, dy, seed, make) { var r = rng(seed), xs = poly.map(function (p) { return p[0]; }), ys = poly.map(function (p) { return p[1]; }), n = 0;
    for (var y = Math.min.apply(null, ys); y <= Math.max.apply(null, ys); y += dy, n++) for (var x = Math.min.apply(null, xs) + (n % 2) * dx * .5; x < Math.max.apply(null, xs); x += dx) { var X = x + (r() - .5) * dx * .25, Y = y + (r() - .5) * dy * .25; if (inPoly(poly, X, Y)) make(X, Y, r); } };
}
function inPoly(a, x, y) { var s = false; for (var i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) s = !s; return s; }
var CROWD = ['#e2452b', '#fff2d6', '#f3b63f', '#1f7f8c', '#f6cfa6', '#7b3f6a', '#ffffff', '#3f8f5a'];

/* ---------- the road: asphalt, kerbs, racing line, tyre marks, painted spaces ---------- */
function drawRoad(o, bridge) {
  var c = o.c, tk = o.tk, th = o.th, n = 420, L = tk.L, cur = [], i, r = rng(5);
  for (i = 0; i < n; i++) { var a = tk.at(i / n * L - 70).a, b = tk.at(i / n * L + 70).a, d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; cur.push(d); }
  var bend = function (arc) { var s = 0; for (var k = -9; k <= 9; k++) s += cur[((Math.round(arc / L * n) + k) % n + n) % n]; return s / 19; }; tk.bend = bend;
  var line = function (s0, s1, off, st, w, dash) { c.beginPath(); for (var s = s0, k = 0; s <= s1 + .1; s += 9, k++) { var q = tk.at(s), f = typeof off === 'function' ? off(s) : off; c[k ? 'lineTo' : 'moveTo'](q.x - Math.sin(q.a) * f, q.y + Math.cos(q.a) * f); } c.setLineDash(dash || []); c.strokeStyle = st; c.lineWidth = w; c.stroke(); c.setLineDash([]); };
  var ideal = function (s) { return 34 * Math.tanh(bend(s) * 2.4) - 20 * Math.tanh((bend(s - 190) + bend(s + 190)) * 1.4); };
  c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
  if (bridge) {   /* the road crosses the water on stone arches */
    c.save(); c.lineCap = 'butt'; bridge.forEach(function (g) { var a = g[0] * tk.seg, b = g[1] * tk.seg, top = [], e; for (var s = a; s <= b; s += 9) { var q = tk.at(s); top.push([q.x, q.y * K + 47]); } e = top.slice().reverse().map(function (p) { return [p[0], p[1] + 52]; }); o.P(top.concat(e), '#c99a6a'); o.P(top.concat(top.slice().reverse().map(function (p) { return [p[0], p[1] + 9]; })), '#ffe2ae');
      var st = 6, m = Math.floor(top.length / st); for (var k = 0; k < m; k++) { var p = top[k * st + 3]; if (!p) break; c.beginPath(); c.moveTo(p[0] - 19, p[1] + 56); c.lineTo(p[0] - 19, p[1] + 34); c.arc(p[0], p[1] + 34, 19, Math.PI, 0); c.lineTo(p[0] + 19, p[1] + 56); c.fillStyle = mix(th.sea, th.ink, .45); c.fill(); } }); c.restore();
  }
  c.scale(1, K);
  line(0, L, 0, th.verge, 176); line(0, L, 0, '#fff2d6', 140); line(0, L, 0, th.road, 128);
  /* worn asphalt: patches, the dark racing line, rubber */
  for (i = 0; i < 80; i++) { var s0 = r() * L, of = (r() - .5) * 100; line(s0, s0 + 30 + r() * 80, of, r() > .5 ? mix(th.road, '#ffffff', .05) : mix(th.road, th.ink, .06), 4 + r() * 12); }
  c.globalAlpha = .3; line(0, L, ideal, th.ink, 40); c.globalAlpha = .28; line(0, L, function (s) { return ideal(s) - 11; }, th.ink, 7); line(0, L, function (s) { return ideal(s) + 11; }, th.ink, 7); c.globalAlpha = 1;
  tk.list.forEach(function (k) { for (var j = 0; j < 3; j++) { var s1 = (k.idx - 1.6 + r() * 2) * tk.seg, o1 = (r() - .5) * 60, dr = (r() - .5) * 60; c.globalAlpha = .13; [-9, 9].forEach(function (w) { line(s1, s1 + 90 + r() * 70, function (s) { return o1 + w + dr * Math.pow((s - s1) / 130, 2); }, th.ink, 5); }); } c.globalAlpha = 1; });
  /* kerbs on both sides wherever the road bends; none on the inside of a hairpin that is tighter than the road is wide */
  var tight = function (s) { var d = tk.at(s + 40).a - tk.at(s - 40).a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d / 80 * 92; };
  for (i = 0; i < n; i++) if (Math.abs(bend(i / n * L)) > .24) { var j0 = i; while (i < n && Math.abs(bend(i / n * L)) > .2) i++; [-66, 66].forEach(function (w) { for (var a0 = j0; a0 < i; a0++) { if (tight(a0 / n * L) * Math.sign(w) > 1) continue; for (var a1 = a0; a1 < i && tight(a1 / n * L) * Math.sign(w) <= 1;) a1++; line(a0 / n * L, a1 / n * L, w, '#fff2d6', 15); line(a0 / n * L, a1 / n * L, w, '#dd3f28', 15, [20, 20]); a0 = a1; } }); }
  /* the added circuits: water on the road, gravel on a lane, tunnels with the roof taken off, blue kerbs where two corner lines belong together */
  var def = TRACKDEFS[tk.id], span = function (g, f) { (g || []).forEach(function (q) { f(q[0] * tk.seg, (q[1] + 1) * tk.seg); }); };
  span(def.flood, function (a, b) {
    line(a, b, function (s) { return 5 * Math.sin(s / 23); }, '#2f7f9c', 118); line(a + 6, b - 6, function (s) { return 4 * Math.sin(s / 31) - 4; }, '#4fa9c4', 98);
    for (var s = a + 12; s < b - 20; s += 17) { var w = (r() - .5) * 84; line(s, s + 12 + r() * 16, w, r() > .4 ? '#a9dfe8' : '#e9fbff', 3); }
  });
  var stones = function (a, b, off, w) { line(a, b, off, '#a8713c', w); line(a, b, off, '#c08a4e', w - 14); for (var s = a; s < b - 4; s += 2.2) { var q = tk.at(s), f = off + (r() - .5) * (w - 6), k = 1.6 + r() * 2.6; c.fillStyle = ['#7a4c26', '#e3bd84', '#d39a58', '#8f5f33'][Math.floor(r() * 4)]; c.fillRect(q.x - Math.sin(q.a) * f, q.y + Math.cos(q.a) * f, k * 1.5, k); } };
  if (def.gravel) { span(def.gravel.both, function (a, b) { stones(a, b, 0, 122); }); span(def.gravel.out, function (a, b) { stones(a, b, 31, 60); }); }
  span(def.tunnel, function (a, b) {
    line(a, b, 0, '#4a4358', 150); line(a, b, 0, '#2c2542', 122); [-71, 71].forEach(function (w) { line(a, b, w, '#8d8598', 9); });
    for (var s = a + tk.seg / 2; s < b; s += tk.seg) { var q = tk.at(s); c.fillStyle = 'rgba(255,224,138,.16)'; c.beginPath(); c.arc(q.x, q.y, 46, 0, 7); c.fill(); [-62, 62].forEach(function (f) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(q.x - Math.sin(q.a) * f, q.y + Math.cos(q.a) * f, 5, 0, 7); c.fill(); }); }
    [a, b].forEach(function (s) { var q = tk.at(s); c.save(); c.translate(q.x, q.y); c.rotate(q.a); for (var m = 0; m < 9; m++) { c.fillStyle = m % 2 ? '#c9b9a4' : '#a8967f'; c.fillRect(-9, -86 + m * 19.2, 18, 18.2); } c.restore(); });
  });
  (def.chic || []).forEach(function (q) { var a = (tk.list[q[0]].idx - 1) * tk.seg, b = (tk.list[q[1]].idx + 1) * tk.seg; [-66, 66].forEach(function (w) { line(a, b, w, '#fff2d6', 15); line(a, b, w, '#2f7be0', 15, [20, 20]); }); });
  /* one painted bracket per space and lane: a car stops with its nose at the bar */
  c.strokeStyle = '#fff2d6'; c.lineWidth = 3.4; c.lineCap = 'round';
  var bars = function (i) { c.strokeStyle = '#fff2d6'; c.lineWidth = 3.4; c.lineCap = 'round'; for (var ln = 0; ln < 2; ln++) { var q = tk.at((i + 1) * tk.seg - 3), f = ln ? 27 : -27; c.save(); c.translate(q.x - Math.sin(q.a) * f, q.y + Math.cos(q.a) * f); c.rotate(q.a); c.globalAlpha = .8; c.beginPath(); c.moveTo(-17, -20); c.lineTo(0, -20); c.lineTo(0, 20); c.lineTo(-17, 20); c.stroke(); c.restore(); } };
  for (i = 0; i < tk.N; i++) bars(i);
  /* corner lines and the finish */
  tk.list.forEach(function (k) { var q = tk.at(k.idx * tk.seg); c.save(); c.translate(q.x, q.y); c.rotate(q.a); for (var m = 0; m < 8; m++) { c.fillStyle = m % 2 ? '#fff2d6' : '#dd3f28'; c.fillRect(-7, -64 + m * 16, 14, 16); } c.restore(); });
  span(def.over, function (a, b) {   /* one road crosses the other on a bridge: its shadow, its deck, its walls */
    c.lineCap = 'butt'; line(a - 30, b + 30, 16, 'rgba(38,24,72,.42)', 168); line(a - 40, b + 40, 0, '#c99a6a', 158); line(a - 60, b + 60, 0, th.road, 132); c.globalAlpha = .3; line(a - 60, b + 60, ideal, th.ink, 40); c.globalAlpha = 1; [-74, 74].forEach(function (w) { line(a - 40, b + 40, w, '#ffe2ae', 10); });
    for (var k = Math.floor(a / tk.seg) - 1; k <= b / tk.seg; k++) bars((k + tk.N) % tk.N);
  });
  var q = tk.at(0); c.save(); c.translate(q.x, q.y); c.rotate(q.a); for (i = 0; i < 10; i++) for (var m = 0; m < 3; m++) { c.fillStyle = (i + m) % 2 ? '#fffaf0' : '#2a2138'; c.fillRect(m * 12.8 - 19, -64 + i * 12.8, 12.8, 12.8); } c.restore();
  c.restore();
}

/* ---------- the lands ---------- */
function sky(o, hz, top, mid, low, sx) {   /* sky, a big low sun, long flat clouds */
  var c = o.c, g = c.createLinearGradient(0, WORLD.y0, 0, hz); g.addColorStop(0, top); g.addColorStop(.55, mid); g.addColorStop(1, low); o.R(WORLD.x0, WORLD.y0, WORLD.w, hz - WORLD.y0 + 2, g);
  if (sx != null) { c.globalAlpha = .28; o.E(sx, hz - 34, 120, 120, '#fff6d8'); c.globalAlpha = .4; o.E(sx, hz - 34, 84, 84, '#fff6d8'); c.globalAlpha = 1; o.E(sx, hz - 34, 56, 56, '#fffbe8'); }
}
function cloud(o, x, y, k, f) { [[0, 0, 80, 9], [-34, -9, 34, 11], [14, -13, 44, 15], [50, -5, 36, 9]].forEach(function (e) { o.E(x + e[0] * k, y + e[1] * k, e[2] * k, e[3] * k, f); }); }
var LAND = {
  sunline: {
    ink: '#33265a', sun: '#ffe7a6', shade: 'rgba(52,34,92,.34)', road: '#7b7185', verge: '#d9b45c', sea: '#1c8391', leaf: '#4c8a4a', leafL: '#a9bd4c', shut: '#2f8a86',
    draw: function (o) {
      var c = o.c, P = o.P, R = o.R, E = o.E, S = o.S, r = rng(21), hz = -34, x, y, i;
      sky(o, hz, '#2f8fa3', '#f6c37a', '#ffe39d', 1590); [[1130, -196, 1.3], [1880, -150, 1], [760, -150, .9], [240, -205, 1.2], [2120, -218, 1.1]].forEach(function (q) { cloud(o, q[0], q[1], q[2], '#fff0cb'); cloud(o, q[0] - 6, q[1] + 6, q[2] * .86, '#f9b27a'); });
      /* the sea with the sun's path on it */
      var g = c.createLinearGradient(0, hz, 0, 620); g.addColorStop(0, '#f0c987'); g.addColorStop(.07, '#5fb0a6'); g.addColorStop(.35, '#1f8b97'); g.addColorStop(1, '#14697f'); R(WORLD.x0, hz, WORLD.w, 1400, g);
      S('M1700 -34q120 -34 260 -20t300 -26t260 46z', '#8aa79a'); S('M1900 -34q150 -18 300 -6t320 6z', '#6d9490');
      c.globalAlpha = .75; for (i = 0; i < 80; i++) { y = hz + 3 + Math.pow(r(), 1.7) * 330; x = 1590 + (r() - .5) * (46 + (y - hz) * 1.05); R(x, y, 14 + r() * 34, 2 + (y - hz) * .012, '#ffe7a6'); } c.globalAlpha = 1;
      for (i = 0; i < 90; i++) { x = 1150 + r() * 1270; y = 0 + r() * 1100; c.globalAlpha = .35; o.L([[x, y], [x + 9, y - 4], [x + 18, y], [x + 27, y - 4], [x + 36, y]], '#8fd6d0', 2.4); } c.globalAlpha = 1;
      /* land: the town hill and the infield, the cape on the right; the harbour basin lies between them */
      var main = 'M-420 -62H1060q70 26 96 74q30 52 118 74q66 18 78 66q6 40 -30 66q-120 16 -230 44q-126 26 -150 84q-14 70 90 92q170 34 420 24q170 -12 216 -76q26 -70 -46 -110q-60 -26 -58 -78q8 -58 86 -58q160 -8 270 60q120 80 110 230q-4 170 -120 250q-60 60 -90 160V1300H-420z';
      S(main, '#7a4c46', 0); c.save(); c.translate(0, -15); S(main, '#ffe0a0'); S(main, '#fff4d2', 7); c.restore();
      var grass = 'M-420 -90H1040q66 26 90 78q30 60 116 80q50 16 58 44q0 26 -36 40q-140 20 -226 50q-120 36 -140 100q-6 84 110 108q170 36 430 22q196 -14 246 -96q28 -84 -52 -130q-44 -26 -36 -52q12 -26 66 -28q146 0 240 58q100 76 92 206q-8 160 -118 232q-66 60 -96 168V1300H-420z';
      S(grass, '#b9b04c');
      o.dry = function (x, y) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); var k = c.isPointInPath(new Path2D(main), x, y); c.restore(); return k; };
      o.clip(grass, function () {
        S('M-420 -90H1060V70q-300 40 -600 10t-880 60z', '#8f9f4a'); S('M-420 -90H700q-200 90 -500 80t-620 90z', '#77934a');
        [[-60, 60, 260, 84, '#a3a548'], [900, 60, 150, 60, '#c9b04a'], [1586, 640, 120, 46, '#8d9c45'], [1600, 560, 104, 50, '#d0a94a'], [1700, 210, 130, 40, '#c9b04a']].forEach(function (f) { o.rows(f[0], f[1], f[2], f[3], f[4]); });
        c.globalAlpha = .5; for (i = 0; i < 46; i++) E(-300 + r() * 2300, -40 + r() * 1100, 40 + r() * 90, 10 + r() * 22, r() > .5 ? '#d2c25a' : '#a3a247'); c.globalAlpha = 1;
        S('M-420 420q200 -40 330 20t420 0q150 -40 330 6l210 60v70l-300 40q-300 20 -560 0t-430 30z', '#e3c274'); S('M330 250q120 -34 300 -10q140 20 190 70l-40 210q-120 50 -330 40q-140 -10 -150 -120z', '#ecd092');
        o.L([[430, 300], [620, 280], [780, 330]], '#fff0c4', 15); o.L([[380, 430], [600, 420], [800, 450]], '#fff0c4', 15); o.L([[590, 270], [600, 600]], '#fff0c4', 13);
      });
      /* the quay of the basin */
      S('M1074 243q-140 34 -160 104q-12 78 98 100q170 34 424 22q176 -12 230 -90', '#fff0c4', 11); S('M1074 249q-140 34 -160 104q-12 78 98 100q170 34 424 22q176 -12 230 -90', '#b9825a', 4);
      [[1050, 462], [1170, 474], [1290, 476], [1410, 472], [1520, 460]].forEach(function (q) { P([[q[0] - 7, q[1] - 6], [q[0] + 9, q[1] - 6], [q[0] + 27, q[1] - 52], [q[0] + 11, q[1] - 52]], '#8f5a3e'); P([[q[0] - 7, q[1] - 10], [q[0] + 9, q[1] - 10], [q[0] + 27, q[1] - 56], [q[0] + 11, q[1] - 56]], '#f0c589'); });
      /* pit lane */
      R(388, 662, 430, 24, '#8d8390'); for (x = 396; x < 812; x += 26) R(x, 673, 13, 2.6, '#fff2d6');
      drawRoad(o, TRACKDEFS[o.tk.id].bridge || [[23.2, 26.6]]);
      var own = o.tk.id === 'sunline', off = function (x, y, w, h) { return own || o.clear(x - 6, y - h, x + w, y + 4, 72, 52); };   /* a circuit that borrows this land has its road elsewhere: nothing may stand on it */
      /* the town on the hill and round the harbour square */
      var WALL = ['#f9e2b8', '#eea27c', '#f3c062', '#fff0d2', '#e58767', '#f4cfa0'], ROOF = ['#cc4a2e', '#b83f2b', '#d8613a', '#c25034'];
      var home = function (hi, only) { return function (x, y, r) { var w = 40 + r() * 26, h = hi(x, y) * (.7 + r() * .7), d = 20, a = r(), f = WALL[Math.floor(r() * 6)]; if (o.clear(x - 4, y - h - 40, x + w + d + 4, y + 6)) o.house(x, y, w, h, d, f, a > .86 ? 'flat' : ROOF[Math.floor(r() * 4)], r, r() > .72 ? 'awn' : r() > .5 ? 'chim' : ''); else if (o.clear(x, y - 40, x + 24, y + 4)) (r() > .5 ? o.cypress : o.tree)(x + 12, y, .7 + r() * .3); }; };
      o.fill([[-420, -40], [560, -46], [470, 40], [170, 120], [90, 260], [70, 520], [-420, 560]], 64, 46, 31, home(function (x, y) { return y < 60 ? 38 : 52; }));
      o.fill([[600, -48], [980, -48], [1010, -16], [600, -20]], 84, 30, 14, home(function () { return 30; }));
      o.fill([[352, 300], [560, 262], [800, 300], [850, 420], [790, 560], [360, 560]], 66, 52, 8, home(function () { return 50; }));
      if (off(536, 356, 40, 118)) o.tower(536, 356, 32, 118, '#fbe6bd', '#cc4a2e'); o.tower(214, 4, 26, 84, '#f3c08a', '#b83f2b');
      o.fill([[-420, 600], [110, 560], [110, 1000], [-420, 1000]], 58, 44, 77, function (x, y, r) { if (o.clear(x - 14, y - 50, x + 24, y + 5)) (r() > .6 ? o.cypress : o.tree)(x, y, .85 + r() * .4, r() > .6 ? '#7f9a3e' : null); });
      /* race day */
      o.pits(400, 655, 6); o.stand4(884, 652, 300, 5, '#e2452b'); o.stand4(1214, 652, 270, 5, '#1f8b97'); o.stand4(690, 60, 200, 3, '#f3b63f');
      var s = tk0(o); [[16.5, 22.8], [27, 31], [32, 39.5], [40, 47.8]].forEach(function (q) { o.bales(q[0] * s, q[1] * s, 100); o.people(q[0] * s, q[1] * s, 122); o.people(q[0] * s, q[1] * s, -100); });  o.fence(.4 * s, 16 * s, 88); o.people(.6 * s, 17 * s, 104, 12);
      /* promenade palms, parasols, lamps */
      for (x = 880; x < 1560; x += 74) if (off(x - 16, 540, 36, 60)) o.palm(x, 540 + Math.sin(x) * 6, .92 + (x % 3) * .06); [[905, 505, '#e2452b'], [1000, 512, '#1f8b97'], [1090, 508, '#f3b63f'], [1180, 516, '#e2452b'], [1420, 512, '#1f8b97'], [1500, 508, '#e2452b']].forEach(function (q) { if (off(q[0] - 14, q[1], 32, 30)) o.umbrella(q[0], q[1], q[2]); }); [960, 1140, 1320, 1470].forEach(function (x) { if (off(x, 500, 12, 44)) o.lamp(x, 500, 44); });
      [[1660, 470, 1], [1700, 560, 1.1], [1640, 600, 1], [1740, 430, .8], [1590, 560, .9], [1960, 330, 1], [1996, 610, 1.1], [1010, 100, .9], [1130, 60, .9], [330, 600, .9], [860, 250, .9], [1180, 285, .8]].forEach(function (q) { if (o.clear(q[0] - 20, q[1] - 20, q[0] + 20, q[1] + 4, 60, 44)) o.palm(q[0], q[1], q[2]); });
      if (off(1700, 262, 70, 60)) o.house(1700, 262, 46, 30, 20, '#fff0d2', '#cc4a2e', r, 'chim'); if (off(1846, 250, 60, 50)) o.house(1846, 250, 40, 26, 18, '#f3c062', '#b83f2b', r); o.tree(1770, 268, .8); o.tree(1800, 262, .7, '#7f9a3e'); o.cypress(1684, 266, .7);
      o.lighthouse(2085, 250, 1.05); [[2060, 262], [2110, 266], [2030, 254]].forEach(function (q) { o.tree(q[0], q[1], .5); });
      WORLD.boats.push({ k: 'steam', x: 1300, y: 24, s: 1.05, c: '#2a2140' }, { k: 'sail', x: 1830, y: 60, s: 1 }, { k: 'sail', x: 2000, y: 10, s: .7 }, { k: 'sail', x: 1200, y: 392, s: 1.15 }, { k: 'yacht', x: 1360, y: 402, s: 1.05, c: '#fff2d6' }, { k: 'yacht', x: 1050, y: 372, s: .85, c: '#e2452b' }, { k: 'sail', x: 1490, y: 372, s: .95 }, { k: 'sail', x: 2230, y: 420, s: 1.2 }, { k: 'yacht', x: 2180, y: 640, s: 1.1, c: '#f3b63f' }, { k: 'row', x: 1130, y: 334, s: 1 }, { k: 'row', x: 1600, y: 300, s: .9 });
      for (i = 0; i < 60; i++) WORLD.glints.push(i < 36 ? { x: 1590 + (r() - .5) * 260, y: hz + 8 + r() * 210, p: r() * 6 } : { x: 960 + r() * 620, y: 310 + r() * 110, p: r() * 6 });
    }
  },
  /* the mountain: morning, cool shadows, every leg of the road on its own terrace */
  hairpin: {
    ink: '#1f3560', sun: '#fff0c0', shade: 'rgba(24,48,104,.34)', road: '#777c90', verge: '#cdbb8a', sea: '#3f9fb8', leaf: '#2f7a5c', leafL: '#9cc25a', shut: '#c93a25',
    draw: function (o) {
      var c = o.c, P = o.P, E = o.E, S = o.S, r = rng(33), x, y, i; sky(o, 20, '#6fb4d6', '#bfe0e4', '#fff1cf', 1720); [[420, -210, 1.3], [1130, -238, 1], [2050, -190, 1.2]].forEach(function (q) { cloud(o, q[0], q[1], q[2], '#ffffff'); });
      var peak = function (x, y, w, h, f) { P([[x - w, y], [x, y - h], [x + w, y]], mix(f, '#1f3560', .28)); P([[x, y - h], [x + w, y], [x + w * .1, y], [x - w * .12, y - h * .52]], f); var s = .4; P([[x, y - h], [x - w * s, y - h * (1 - s)], [x - w * .2, y - h * .68], [x - w * .08, y - h * .55], [x + w * .05, y - h * .7], [x + w * .22, y - h * .57], [x + w * s, y - h * (1 - s)]], '#dfeaf2'); P([[x, y - h], [x + w * .05, y - h * .7], [x + w * .22, y - h * .57], [x + w * s, y - h * (1 - s)]], '#ffffff'); };
      [[-220, 60, 330, 250, '#8fa9c4'], [620, 50, 300, 230, '#9cb4cc'], [1240, 60, 360, 270, '#8fa9c4'], [2120, 60, 380, 250, '#9cb4cc']].forEach(function (q) { peak.apply(null, q); }); [[180, 80, 330, 280, '#a7b2bf'], [900, 74, 280, 220, '#b2bcc6'], [1620, 78, 300, 200, '#a7b2bf'], [2360, 90, 260, 210, '#b2bcc6']].forEach(function (q) { peak.apply(null, q); });
      S('M-420 44q300 -60 620 -24t700 -8t640 6t880 -20V1300H-420z', '#5f9a66'); S('M-420 84q320 -50 700 -10t760 -10t1380 0V1300H-420z', '#7fb05c');
      var terr = [['M-420 210q400 -46 900 -14t760 -30t1180 20', '#8fbb5e'], ['M-420 392q360 -30 760 -8t800 -30t1280 10', '#9cc25a'], ['M-420 600q420 -26 900 -2t700 -24t1240 6', '#aecb62']];
      terr.forEach(function (t) { c.save(); c.translate(0, -20); S(t[0] + 'V1300H-420z', '#8b8f9c'); c.restore(); S(t[0] + 'V1300H-420z', t[1]); c.save(); c.globalAlpha = .35; S(t[0], '#4e566e', 3); c.restore(); });
      c.globalAlpha = .4; for (i = 0; i < 60; i++) E(-300 + r() * 2600, 110 + r() * 900, 30 + r() * 80, 8 + r() * 18, r() > .5 ? '#c3d873' : '#79a856'); c.globalAlpha = 1; for (i = 0; i < 260; i++) E(-400 + r() * 2800, 120 + r() * 900, 2.4, 2, ['#ffffff', '#f3b63f', '#e58ab0'][i % 3]);
      /* a brook from the snow, a tarn in the crook of the hairpin */
      S('M1206 40q-30 60 10 96q50 60 -20 130q-60 60 20 120q40 50 380 146', '#5fb6cc', 17); S('M1206 40q-30 60 10 96q50 60 -20 130q-60 60 20 120q40 50 380 146', '#c9f0f2', 5); E(1610, 604, 96, 30, '#e6d9a0'); E(1610, 604, 86, 24, '#2f93ad'); E(1626, 598, 54, 12, '#5fb6cc'); E(820, 398, 118, 30, '#e6d9a0'); E(820, 398, 106, 24, '#2f93ad');
      o.dry = function (x, y) { return Math.hypot((x - 1610) / 110, (y - 604) / 36) > 1 && Math.hypot((x - 820) / 126, (y - 398) / 36) > 1; };
      drawRoad(o, null); var s = tk0(o);
      /* chalets: dark wood, wide roofs */
      var W = ['#a8683c', '#8a4f2e', '#c98a52', '#fbeccb'], RF = ['#7a3b2a', '#c93a25', '#5d6478']; [[60, 250], [30, 360], [60, 470], [-60, 300], [-80, 420], [470, 650], [560, 662], [700, 656], [1640, 332], [1720, 316], [1900, 250], [1960, 330], [1990, 470], [1930, 590], [1990, 690], [380, 380], [1240, 360], [700, 220], [1120, 190], [560, 226]].forEach(function (q, k) { var w = 48 + r() * 18; if (o.clear(q[0] - 6, q[1] - 66, q[0] + w + 24, q[1] + 6, 70, 48)) o.house(q[0], q[1], w, 30 + r() * 12, 24, W[k % 4], RF[k % 3], r, 'chim'); });
      o.tower(1580, 338, 26, 74, '#fff6e0', '#5d6478');
      o.stand4(1096, 668, 190, 3, '#1f8b97'); o.stand4(1306, 668, 170, 3, '#e2452b'); o.pits(390, 668, 6);
      [[14, 20], [21, 26], [30, 37], [47, 55], [56, 63]].forEach(function (q) { o.bales(q[0] * s, q[1] * s, 98); o.people(q[0] * s, q[1] * s, 118); }); o.fence(.4 * s, 13 * s, 88); o.people(.6 * s, 13 * s, 104, 12); o.people(38 * s, 46 * s, -104, 15);
      o.fill([[-420, 110], [2420, 110], [2420, 1000], [-420, 1000]], 66, 44, 5, function (x, y, r) { if (o.clear(x - 16, y - 58, x + 20, y + 5, 66, 46) && r() > .22 && o.dry(x, y) && o.dry(x, y - 12)) r() > .16 ? o.pine(x, y, .8 + r() * .5) : o.tree(x, y, .8, '#c9a83e'); });
      o.fill([[-420, 40], [2420, 40], [2420, 100], [-420, 100]], 40, 26, 9, function (x, y, r) { if (o.clear(x - 14, y - 54, x + 16, y + 4, 66, 46)) o.pine(x, y, .55 + r() * .3, y < 66); });
      for (i = 0; i < 26; i++) WORLD.glints.push({ x: (i % 2 ? 1610 : 820) + (r() - .5) * 130, y: (i % 2 ? 604 : 398) + (r() - .5) * 34, p: r() * 6 }); WORLD.boats.push({ k: 'row', x: 1636, y: 602, s: .7 }, { k: 'row', x: 800, y: 400, s: .7 });
    }
  },
  /* the docks: clear noon by the water, brick, cranes and big ships */
  harbour: {
    ink: '#25304f', sun: '#fff3cf', shade: 'rgba(28,40,84,.32)', road: '#74778a', verge: '#c9b48c', sea: '#23809a', leaf: '#3f8a58', leafL: '#a9c45c', shut: '#25304f',
    draw: function (o) {
      var c = o.c, P = o.P, R = o.R, E = o.E, S = o.S, r = rng(12), hz = -30, x, y, i, s = tk0(o); sky(o, hz, '#58a9c4', '#a9dcdc', '#f8f0cf', 420); [[900, -190, 1.3], [1500, -215, 1.1], [2150, -170, 1.2], [60, -215, 1]].forEach(function (q) { cloud(o, q[0], q[1], q[2], '#ffffff'); });
      for (x = -420; x < 2420; x += 46) { y = 20 + r() * 60; R(x, hz - y, 42, y + 4, r() > .5 ? '#8fb9c6' : '#a3c8cf'); if (r() > .7) R(x + 14, hz - y - 26, 8, 28, '#8fb9c6'); }
      var g = c.createLinearGradient(0, hz, 0, 900); g.addColorStop(0, '#9ad4d2'); g.addColorStop(.12, '#3f9fb0'); g.addColorStop(1, '#17627e'); R(WORLD.x0, hz, WORLD.w, 1400, g); c.globalAlpha = .4; for (i = 0; i < 150; i++) { x = -400 + r() * 2800; y = r() * 1100; o.L([[x, y], [x + 9, y - 4], [x + 18, y], [x + 27, y - 4], [x + 36, y]], '#a9e0dc', 2.4); } c.globalAlpha = 1;
      /* quays: thick slabs with a dark wall; the basin in the middle and the open water on the right cut into them */
      var slab = 'M-420 330H60q30 0 44 -50l40 -130q30 -90 190 -128h1080q200 0 330 40q170 60 130 170q-30 60 -200 60q-160 10 -230 40v40h140q260 -10 380 60q90 60 70 260q-10 130 -140 200V1300H-420z', basin = 'M360 330q0 -60 120 -70h390q90 0 90 60v120q0 90 -110 100H500q-140 -6 -140 -90z', cut = 'M470 262l-90 -200h170l40 200z';
      c.save(); c.translate(0, 24); S(slab, '#4e5670'); c.restore(); S(slab, '#cdbd98'); S(slab, '#f7ecd0', 6); S('M-420 420H90q40 90 60 220q40 110 160 160H1500q330 0 380 -160l100 -40V1300H-420z', '#d9caa4'); S('M-420 830H2000V1300H-420z', '#a9b866');
      c.globalAlpha = .3; for (x = -400; x < 2050; x += 58) o.L([[x, 860], [x + 330, 60]], '#a8956e', 1.6); for (y = 80; y < 860; y += 44) o.L([[-420, y], [2060, y]], '#a8956e', 1.6); c.globalAlpha = 1;
      var hole = function (d) { S(d, '#f7ecd0', 9); S(d, '#4e5670'); c.save(); c.clip(new Path2D(d)); c.translate(0, 22); S(d, '#23809a'); c.restore(); }; hole(basin); c.save(); c.clip(new Path2D(cut)); S(cut, '#4e5670'); c.translate(10, 14); S(cut, '#3f9fb0'); c.restore(); S('M486 286l-20 -30h110l8 30z', '#23809a');
      var br = 0, bd = 1e9; for (i = 0; i < o.tk.N * 4; i++) { var q = o.tk.at(i / 4 * s), d = Math.hypot(q.x - 505, q.y * K - 140); if (d < bd) { bd = d; br = i / 4; } } drawRoad(o, [[br - 1.1, br + 1.1]]);
      var pd = [slab, basin, cut].map(function (q) { return new Path2D(q); }); o.dry = function (x, y) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); var k = c.isPointInPath(pd[0], x, y) && !c.isPointInPath(pd[1], x, y) && !c.isPointInPath(pd[2], x, y); c.restore(); return k; };
      /* brick warehouses with saw-tooth roofs, chimneys */
      var BR = ['#b5523a', '#c9714a', '#9c4434', '#d9956a'], ware = function (x, y, w, h) { if (o.clear(x - 4, y - h - 26, x + w + 30, y + 6, 70, 48)) o.house(x, y, w, h, 32, BR[Math.floor(r() * 4)], r() > .5 ? '#5d6478' : '#7a3b2a', r, r() > .6 ? 'chim' : ''); };
      [[-300, 420], [-180, 420], [-50, 430], [-320, 520], [-200, 524], [-60, 530], [-300, 620], [-180, 630], [-50, 640], [-320, 730], [-190, 740], [-40, 750], [1130, 560], [1250, 566], [1370, 560], [1490, 552], [1590, 540], [1160, 320], [1050, 250], [760, 236], [870, 236], [1010, 180], [1880, 470], [1890, 580], [1880, 690]].forEach(function (q) { ware(q[0], q[1], 74 + r() * 30, 44 + r() * 26); });
      [[-120, 330], [1660, 560]].forEach(function (q) { if (o.clear(q[0] - 10, q[1] - 130, q[0] + 20, q[1])) { o.shBox(q[0], q[1], 16, 8, 120); o.add(q[1], function () { P([[q[0], q[1]], [q[0] + 18, q[1]], [q[0] + 14, q[1] - 124], [q[0] + 4, q[1] - 124]], '#9c4434'); P([[q[0] + 11, q[1]], [q[0] + 18, q[1]], [q[0] + 14, q[1] - 124], [q[0] + 10, q[1] - 124]], '#d9956a'); R(q[0] + 3, q[1] - 124, 12, 9, '#fff2d6'); }); } });
      [[430, 575, .8, 1], [700, 575, .85, 1], [990, 560, .7, -1], [1560, 300, .8, 1], [1920, 330, .9, 1]].forEach(function (q) { if (o.clear(q[0] - 30, q[1] - 110 * q[2], q[0] + 30, q[1] + 4, 60, 44)) o.crane(q[0], q[1], q[2], q[3]); });
      o.fill([[340, 560], [960, 560], [960, 596], [340, 596]], 34, 20, 3, function (x, y, r) { var f = ['#c98a4a', '#e2452b', '#1f7f8c', '#f3b63f'][Math.floor(r() * 4)]; if (r() > .35) { o.shBox(x, y, 20, 10, 14); o.add(y, function () { o.box(x, y, 20, 14, 10, f); if (y < 575) o.box(x + 5, y - 14, 18, 12, 9, '#c98a4a'); }); } });
      [[[1330, 250], [1960, 170], [2000, 330], [1560, 340]], [[640, 200], [1300, 196], [1180, 270], [640, 280]], [[-420, 340], [110, 340], [170, 830], [-420, 830]], [[1100, 470], [1700, 480], [1660, 640], [1500, 640], [1130, 600]], [[60, 210], [300, 90], [200, 300], [100, 330]], [[1900, 420], [2140, 440], [2100, 700], [1900, 760]]].forEach(function (a, k) { o.fill(a, 64, 40, 40 + k, function (x, y, r) { if (r() < .4 || !o.dry(x, y) || !o.dry(x + 40, y - 10) || !o.clear(x - 4, y - 40, x + 50, y + 6, 66, 46)) return; var f = ['#c98a4a', '#e2452b', '#1f7f8c', '#f3b63f', '#c98a4a'][Math.floor(r() * 5)], n = r() > .5; if (!n) { o.tree(x + 14, y, .7 + r() * .3); return; } o.shBox(x, y, 40, 12, 26); o.add(y, function () { o.box(x, y, 24, 16, 12, f); o.box(x + 25, y, 18, 13, 11, '#c98a4a'); o.box(x + 7, y - 16, 20, 13, 10, '#e0b06a'); }); }); });
      o.stand4(880, 660, 250, 4, '#1f8b97'); o.stand4(1160, 660, 250, 4, '#e2452b'); o.pits(440, 658, 6); o.lighthouse(2160, 220, 1);
      [[13, 20], [31, 36], [37, 44], [47, 55]].forEach(function (q) { o.bales(q[0] * s, q[1] * s, 98); o.people(q[0] * s, q[1] * s, 118); }); o.fence(.4 * s, 13 * s, 88); o.people(.6 * s, 13 * s, 104, 12); o.people(21 * s, 30 * s, -106, 14); for (x = 400; x < 1000; x += 100) o.lamp(x, 252, 40);
      o.fill([[-420, 850], [2000, 850], [2000, 1200], [-420, 1200]], 80, 46, 6, function (x, y, r) { o.tree(x, y, .9 + r() * .3); });
      WORLD.boats.push({ k: 'steam', x: 660, y: 400, s: 1.3, c: '#25304f' }, { k: 'steam', x: 1560, y: 6, s: .9, c: '#7a2d1c' }, { k: 'yacht', x: 470, y: 490, s: .9, c: '#f3b63f' }, { k: 'sail', x: 880, y: 480, s: 1 }, { k: 'sail', x: 2200, y: 60, s: .9 }, { k: 'sail', x: 160, y: 60, s: .8 }, { k: 'row', x: 790, y: 512, s: 1 }, { k: 'yacht', x: 2270, y: 470, s: 1.2, c: '#fff2d6' }, { k: 'sail', x: 2210, y: 700, s: 1.2 }, { k: 'steam', x: -190, y: 130, s: 1.1, c: '#1f5f58' }); for (i = 0; i < 40; i++) WORLD.glints.push({ x: i < 24 ? 400 + r() * 520 : 2060 + r() * 300, y: i < 24 ? 360 + r() * 160 : 100 + r() * 700, p: r() * 6 });
    }
  },
  /* the practice loop: a country airfield, fields, a windmill, a fresh sky */
  practice: {
    ink: '#2c3a5e', sun: '#fff2bf', shade: 'rgba(38,54,110,.3)', road: '#7a7b8c', verge: '#d9c48a', sea: '#4aa3b8', leaf: '#4c9358', leafL: '#b3cc5c', shut: '#c93a25',
    draw: function (o) {
      var c = o.c, P = o.P, R = o.R, E = o.E, S = o.S, r = rng(8), x, y, i, s = tk0(o), hz = 40; sky(o, hz, '#6cbbd8', '#b9e3e2', '#fdf3cd', 1750); [[260, -180, 1.4], [980, -215, 1.2], [1480, -160, 1], [2150, -200, 1.3]].forEach(function (q) { cloud(o, q[0], q[1], q[2], '#ffffff'); });
      S('M-420 50q300 -70 700 -30t760 -20t1380 10V200H-420z', '#8fc08a'); S('M-420 70q420 -40 900 0t1940 -20V1300H-420z', '#a3c65c');
      [[-400, 190, 300, 90, '#d9c04f'], [-60, 170, 220, 70, '#8fb552'], [260, 128, 260, 60, '#e3cf68'], [620, 110, 240, 48, '#8fb552'], [980, 110, 280, 50, '#d9b04a'], [1400, 130, 260, 56, '#9cc05a'], [1800, 190, 260, 80, '#e3cf68'], [2080, 300, 300, 80, '#8fb552'], [-400, 470, 420, 110, '#9cc05a'], [2040, 560, 340, 110, '#d9c04f'], [-400, 700, 430, 100, '#e3cf68'], [500, 640, 330, 90, '#b9d06a'], [1180, 380, 330, 60, '#d9c04f']].forEach(function (q) { o.rows.apply(null, q); });
      S('M540 560L1430 330', '#d9cf9a', 74); S('M540 560L1430 330', '#cfc78e', 60); o.L([[600, 545], [1380, 343]], '#fffaf0', 4); E(1340, 560, 170, 44, '#e0cf90'); E(1340, 560, 156, 36, '#3f97ae'); E(1370, 552, 96, 17, '#7cc4cf');
      drawRoad(o, null);
      var own = o.tk.id === 'practice', plane = function (x, y, k, f) { if (!own && !o.clear(x - 50 * k, y - 60 * k, x + 50 * k, y + 14 * k)) return; o.shBox(x - 44 * k, y, 88 * k, 6, 16 * k); o.add(y, function () { o.L([[x - 8 * k, y], [x - 4 * k, y - 12 * k]], '#2c3a5e', 3 * k); o.L([[x + 18 * k, y - 2], [x + 14 * k, y - 12 * k]], '#2c3a5e', 3 * k); P([[x - 40 * k, y - 22 * k], [x + 30 * k, y - 24 * k], [x + 42 * k, y - 16 * k], [x + 30 * k, y - 8 * k], [x - 36 * k, y - 17 * k]], f); P([[x - 40 * k, y - 22 * k], [x - 46 * k, y - 38 * k], [x - 34 * k, y - 38 * k], [x - 26 * k, y - 22 * k]], mix(f, '#ffffff', .25)); P([[x - 6 * k, y - 14 * k], [x + 14 * k, y - 15 * k], [x - 8 * k, y + 12 * k], [x - 26 * k, y + 12 * k]], mix(f, '#2c3a5e', .2)); P([[x - 10 * k, y - 34 * k], [x + 18 * k, y - 35 * k], [x + 44 * k, y - 58 * k], [x + 20 * k, y - 57 * k]], mix(f, '#ffffff', .35)); o.L([[x + 4 * k, y - 34 * k], [x + 4 * k, y - 20 * k]], '#2c3a5e', 2); E(x + 43 * k, y - 16 * k, 2.4 * k, 15 * k, '#fffaf0'); }); };
      plane(700, 540, 1.1, '#e2452b'); plane(880, 492, 1, '#1f8b97'); plane(1060, 446, 1, '#f3b63f');
      var hangar = function (x, y) { if (!own && !o.clear(x, y - 100, x + 160, y + 4)) return; o.shBox(x, y, 130, 40, 60); o.add(y, function () { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 30); c.quadraticCurveTo(x + 65, y - 90, x + 130, y - 30); c.lineTo(x + 130, y); c.closePath(); c.fillStyle = '#fbeccb'; c.fill(); P([[x + 130, y], [x + 160, y - 16], [x + 160, y - 46], [x + 130, y - 30]], '#fff6dc'); c.beginPath(); c.moveTo(x, y - 30); c.quadraticCurveTo(x + 65, y - 90, x + 130, y - 30); c.lineTo(x + 160, y - 46); c.quadraticCurveTo(x + 95, y - 106, x + 30, y - 46); c.closePath(); c.fillStyle = '#c93a25'; c.fill(); R(x + 18, y - 38, 94, 38, '#2c3a5e'); R(x + 18, y - 38, 94, 7, '#f3b63f'); }); }; hangar(470, 400); hangar(650, 352);
      var mill = function (x, y, k) { if (!own && !o.clear(x - 62 * k, y - 140 * k, x + 62 * k, y + 4)) return; o.shBox(x - 18 * k, y, 36 * k, 10, 100 * k); o.add(y, function () { P([[x - 22 * k, y], [x + 22 * k, y], [x + 14 * k, y - 78 * k], [x - 14 * k, y - 78 * k]], '#f7e3bd'); P([[x + 6 * k, y], [x + 22 * k, y], [x + 14 * k, y - 78 * k], [x + 4 * k, y - 78 * k]], '#fffaf0'); P([[x - 17 * k, y - 76 * k], [x + 17 * k, y - 76 * k], [x, y - 102 * k]], '#c93a25'); R(x - 6 * k, y - 20 * k, 12 * k, 20 * k, '#7a3b2a'); }); WORLD.mills.push({ x: x, y: y - 74 * k, r: 58 * k }); }; mill(1720, 105, .9); mill(-90, 300, 1.2); mill(2130, 420, 1.2);
      var barn = function (x, y) { o.house(x, y, 70, 40, 32, '#c93a25', '#6d4a3a', r); }; [[60, 118], [1960, 250], [2030, 730], [-120, 640], [1130, 100], [1010, 330]].forEach(function (q) { if (o.clear(q[0], q[1] - 70, q[0] + 100, q[1] + 4)) barn(q[0], q[1]); });
      o.fill([[470, 600], [840, 560], [840, 636], [470, 640]], 50, 34, 4, function (x, y, r) { if (r() > .4) { o.shDisc(x, y, 14, 12); o.add(y, function () { E(x, y - 8, 13, 11, '#d9a53c'); E(x + 3, y - 11, 9, 7, '#ffd875'); }); } });
      o.stand4(980, 632, 210, 3, '#1f8b97'); [[7.4, 12.5], [13, 17], [18, 22.5], [23, 29]].forEach(function (q) { o.bales(q[0] * s, q[1] * s, 98); o.people(q[0] * s, q[1] * s, 120, 19); }); o.fence(.4 * s, 7 * s, 88); o.people(.6 * s, 7 * s, 104, 16);
      o.fill([[-420, 90], [2420, 90], [2420, 1100], [-420, 1100]], 108, 62, 15, function (x, y, r) { if (r() > .45 && o.clear(x - 18, y - 48, x + 26, y + 5) && !(x > 420 && x < 1560 && y > 260 && y < 660)) o.tree(x, y, .85 + r() * .6, r() > .7 ? '#c9b23e' : null); }); [[1190, 590], [1500, 590], [1440, 520], [1220, 520]].forEach(function (q) { o.tree(q[0], q[1], .9); });
      for (i = 0; i < 16; i++) WORLD.glints.push({ x: 1340 + (r() - .5) * 230, y: 560 + (r() - .5) * 44, p: r() * 6 }); WORLD.boats.push({ k: 'row', x: 1330, y: 560, s: .9 });
    }
  }
};
function tk0(o) { return o.tk.seg; }

/* paint the place once; q = pixels per unit */
function paintWorld(cv, tk, q) {
  var W = WORLD, th = LAND[tk.id] || LAND[TRACKDEFS[tk.id].land] || LAND.sunline; W.id = tk.id; W.flags = []; W.crowd = []; W.boats = []; W.glints = []; W.mills = []; W.gulls = tk.id === 'sunline' ? [1500, 150] : tk.id === 'harbour' ? [1500, 60] : null;
  cv.width = Math.round(W.w * q); cv.height = Math.round(W.h * q); var c = cv.getContext('2d'); c.setTransform(q, 0, 0, q, -W.x0 * q, -W.y0 * q);
  var o = new Kit(c, tk, th), guest = TRACKDEFS[tk.id].exp;
  if (guest) ['house', 'tower'].forEach(function (k) { var f = o[k]; o[k] = function (x, y, w, h) { if (o.clear(x - 6, y - h - 30, x + w + 24, y + 4, 72, 52)) f.apply(o, arguments); }; });   /* a borrowed land: no building on the road */
  th.draw(o); o.layShade(); o.stand(); if (guest) W.boats = W.boats.filter(function (b) { return o.clear(b.x - 40, b.y - 50, b.x + 40, b.y + 6, 62, 46); });
  W.crowd = W.crowd.filter(function (p) { return p.s === 1 || o.clear(p.x - 2, p.y - 2, p.x + 2, p.y, 68, 47); }).sort(function (a, b) { return a.y - b.y; });
}
