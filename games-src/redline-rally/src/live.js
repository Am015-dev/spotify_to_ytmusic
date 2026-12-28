/* What moves in the place: cars, smoke, crowd, flags, boats. One canvas over the painted land, drawn from UI.vis.
   A car is a pile of thin slices, so it turns, leans and spins in the round without a single picture. */
var LIVE = { cv: null, c: null, t: 0, raf: 0, cheer: 0, gasp: 0, dust: [], n: 0, odd: 0 };
var CALM = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
var CARP = {};   /* paths, made once */
/* prof = half width along the car from tail to nose; wheels = [rear x, front x, side y, half length] (null: under the bodywork) */
var TEAM = [
  { no: '7', prof: [[-47, 5], [-38, 11], [-12, 14], [14, 12], [36, 8], [49, 3]], top: 15, wheels: [-29, 27, 20, 10], hel: '#fff6e0', two: '#fff2d6', pipes: 1 },
  { no: '3', prof: [[-45, 10], [-36, 19], [-6, 18], [24, 20], [42, 15], [48, 5]], top: 13, wheels: null, hel: '#fff6e0', two: '#fff2d6', roof: 1 },
  { no: '12', prof: [[-47, 16], [-30, 16], [-4, 12], [24, 7], [50, 1.5]], top: 13, wheels: [-27, 22, 21, 11], hel: '#f3b63f', two: '#ffe08a', fin: 1 },
  { no: '9', prof: [[-44, 7], [-34, 14], [0, 15], [30, 15], [44, 13], [47, 9]], top: 17, wheels: [-27, 28, 21, 11], hel: '#e2452b', two: '#7a2d1c', pipes: 1, grille: 1 },
  { no: '21', prof: [[-52, 1.5], [-26, 14], [6, 21], [30, 19], [46, 8], [49, 3]], top: 14, wheels: null, hel: '#fff6e0', two: '#f0dcff', fin: 1 },
  { no: '5', prof: [[-43, 14], [-38, 16], [0, 16], [18, 13], [40, 13], [45, 11]], top: 19, wheels: [-27, 27, 22, 12], hel: '#ff9a4c', two: '#ffb347', blower: 1 },
  { no: '4', prof: [[-46, 9], [-36, 15], [-8, 13], [22, 11], [42, 6], [50, 2.5]], top: 15, wheels: [-28, 28, 21, 12], hel: '#1f7f8c', two: '#fff2d6', fin: 1, pipes: 1 },
  { no: '8', prof: [[-48, 6], [-34, 17], [2, 19], [30, 16], [46, 9], [50, 4]], top: 13, wheels: null, hel: '#ffd35a', two: '#5a2a5c', roof: 1 },
  { no: '11', prof: [[-45, 12], [-32, 15], [2, 14], [28, 11], [45, 7], [49, 4]], top: 16, wheels: [-27, 27, 22, 11], hel: '#e2452b', two: '#c93a25', grille: 1 },   /* the cars of the added boxes */
  { no: '16', prof: [[-47, 8], [-34, 16], [-4, 17], [26, 13], [44, 9], [50, 3]], top: 14, wheels: [-28, 27, 22, 11], hel: '#ffd35a', two: '#fff2d6', roof: 1 }, { no: '2', prof: [[-46, 6], [-34, 12], [-6, 15], [24, 14], [42, 8], [49, 3]], top: 15, wheels: [-29, 28, 21, 11], hel: '#5a2a5c', two: '#fff6e0', pipes: 1 },
  { no: '14', prof: [[-44, 13], [-36, 17], [2, 17], [26, 14], [42, 13], [46, 9]], top: 17, wheels: [-27, 27, 23, 12], hel: '#fff6e0', two: '#e9c48f', blower: 1 }   /* automated rivals of box 4 */
];
function smoothPath(p) {
  var a = p.concat(p.slice().reverse().map(function (q) { return [q[0], -q[1]]; })), P = new Path2D(), n = a.length, m = function (i) { var u = a[i % n], v = a[(i + 1) % n]; return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; }, s = m(n - 1);
  P.moveTo(s[0], s[1]); for (var i = 0; i < n; i++) { var e = m(i); P.quadraticCurveTo(a[i][0], a[i][1], e[0], e[1]); } P.closePath(); return P;
}
function carPath(k) { return CARP[k] || (CARP[k] = smoothPath(TEAM[k].prof)); }
/* draws one car at (X, Y) of the picture, heading a (on the ground). o: lean, steer, roll (wheel turn), hot, look, k */
function drawCar(c, col, X, Y, a, o) {
  o = o || {}; var T1 = TEAM[col % TEAM.length], hex = COLS[col % TEAM.length].hex, body = carPath(col % TEAM.length), k = o.k || 1, ln = o.lean || 0, i, z;
  var at = function (z, f) { c.save(); c.translate(X, Y - z * .72 * k); c.scale(k, k * K); c.rotate(a); c.translate(0, ln * z); f(); c.restore(); }, ink = '#2a2140';
  /* shadow, long and to the lower left like everybody's */
  c.fillStyle = 'rgba(38,24,72,.42)'; c.save(); c.translate(X + SUN[0] * 11 * k, Y + SUN[1] * 11 * k); c.scale(k * 1.04, k * K * 1.04); c.rotate(a); c.fill(body); if (T1.wheels) wheelSet(c, T1, 0); c.restore();
  if (T1.wheels) for (z = 1; z <= 13; z += 2) at(z, function () { c.fillStyle = z > 11 ? '#4b4060' : z === 7 ? '#c9ced0' : ink; wheelSet(c, T1, o.steer || 0, z === 7 ? 2 : 0); c.fillStyle = ink; if (z === 7) wheelSet(c, T1, o.steer || 0, 1); if (z > 11) { c.fillStyle = '#7c7192'; tread(c, T1, o.steer || 0, o.roll || 0); } });
  var top = T1.top, n = 9;
  for (i = 0; i <= n; i++) { var t = i / n; z = 4 + (top - 4) * t; at(z, function () { var f = 1 - .3 * t * t * t; c.scale(1 - .05 * t * t, f); c.fillStyle = t < .25 ? mix(hex, '#2a1840', .55) : t < .6 ? mix(hex, '#2a1840', .3 - t * .3) : t < 1 ? hex : mix(hex, '#ffe7a6', .2); c.fill(body); }); }
  at(top + .5, function () {
    c.save(); c.clip(body); c.fillStyle = T1.two; c.fillRect(-60, -2.6, 120, 5.2); if (T1.pipes) { c.fillRect(-60, -8, 26, 16); } c.restore();
    var nx = T1.roof ? 27 : col % 6 === 4 ? 27 : 20; if (T1.blower) { c.fillStyle = '#c9ced0'; c.fillRect(8, -8, 22, 16); c.fillStyle = ink; for (i = 0; i < 4; i++) c.fillRect(10 + i * 5, -6, 2.4, 12); nx = -30; }
    if (T1.grille) { c.fillStyle = '#fff2d6'; c.fillRect(40, -9, 4, 18); c.fillStyle = ink; c.fillRect(42, -7, 3, 14); }
    c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(nx, 0, 8, 0, 7); c.fill(); c.fillStyle = ink; c.font = '700 12px "Alegreya Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(nx, 0); if (Math.cos(a) < -.2) c.rotate(Math.PI); c.fillText(T1.no, 0, .8); c.restore();
    if (T1.pipes) { c.strokeStyle = '#e4e6e6'; c.lineWidth = 2.6; c.beginPath(); [-1, 1].forEach(function (s) { c.moveTo(18, s * 12); c.lineTo(-30, s * 14.5); }); c.stroke(); }
    c.fillStyle = ink; c.beginPath(); c.ellipse(-9, 0, 11, 8, 0, 0, 7); c.fill();
  });
  if (T1.roof) for (i = 0; i < 6; i++) at(top + 1 + i * 1.6, function () { c.fillStyle = i < 4 ? (i ? '#cfeaf0' : ink) : i === 5 ? mix(hex, '#ffe7a6', .3) : hex; c.beginPath(); c.ellipse(-10, 0, 20 - i * 1.5, 14 - i * .9, 0, 0, 7); c.fill(); });
  else {
    for (i = 0; i < 4; i++) at(top + 1 + i * 1.8, function () { c.strokeStyle = i === 3 ? '#fffdf2' : 'rgba(214,240,240,.85)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(-6, 0, 11 - i * .6, 9, 0, -1.15, 1.15); c.stroke(); });
    if (o.empty) return;   /* parked, nobody in it (the stage of the story) */
    at(top + 3, function () { c.fillStyle = mix(hex, '#2a1840', .45); c.beginPath(); c.ellipse(-11, 0, 6, 8, 0, 0, 7); c.fill(); });
    c.save(); c.translate(X, Y - (top + 10) * .72 * k); c.scale(k, k); var hx = Math.cos(a), hy = Math.sin(a), cx = -11 * hx - Math.sin(a) * ln * 24, cy = (-11 * hy + Math.cos(a) * ln * 24) * K;
    c.fillStyle = mix(T1.hel, '#2a1840', .35); c.beginPath(); c.arc(cx, cy, 7.4, 0, 7); c.fill(); c.fillStyle = T1.hel; c.beginPath(); c.arc(cx + .9, cy - .9, 6.4, 0, 7); c.fill(); c.fillStyle = hex; c.save(); c.translate(cx, cy); c.rotate(Math.atan2(hy * K, hx)); c.fillRect(-6, -1.4, 11, 2.8); c.restore();
    c.fillStyle = ink; c.beginPath(); c.ellipse(cx + hx * 4.6, cy + hy * K * 4.6 + 1, 2.2 + Math.abs(hy) * 2.6, 2.6, 0, 0, 7); c.fill(); c.restore();
  }
  if (T1.fin) for (i = 0; i < 7; i++) at(top + i * 1.9, function () { c.fillStyle = i > 5 ? T1.two : hex; c.fillRect(-46 + i * 1.4, -1.8, 22 - i * 2.2, 3.6); });
}
function wheelSet(c, T1, steer, part) { var w = T1.wheels; [[w[0], 0], [w[1], steer]].forEach(function (q) { [-1, 1].forEach(function (s) { c.save(); c.translate(q[0], s * w[2]); c.rotate(q[1]); if (part === 2) c.fillRect(-w[3] * .5, -5.6, w[3], 11.2); else c.fillRect(-w[3], part === 1 ? -4 : -5, w[3] * 2, part === 1 ? 8 : 10); c.restore(); }); }); }
function tread(c, T1, steer, roll) { var w = T1.wheels; [[w[0], 0], [w[1], steer]].forEach(function (q) { [-1, 1].forEach(function (s) { c.save(); c.translate(q[0], s * w[2]); c.rotate(q[1]); for (var i = 0; i < 3; i++) { var x = ((roll + i * w[3] * .66) % (w[3] * 2) + w[3] * 2) % (w[3] * 2) - w[3]; c.fillRect(x, -4, 1.8, 8); } c.restore(); }); }); }
var ICONS = {};
function carPic(col, a, w) {   /* the same car as a picture for lists and sheets */
  var key = col % TEAM.length + '|' + a; if (ICONS[key]) return ICONS[key]; var cv = document.createElement('canvas'); cv.width = 330; cv.height = 210; var c = cv.getContext('2d'); c.scale(3, 3); drawCar(c, col % TEAM.length, 60, 38, a, { k: .92 }); return (ICONS[key] = cv.toDataURL());
}
function carIcon(col, a) { var u = window.gxExp && gxExp('car-' + COLS[col].id); if (u) return '<img class="ci" alt="" style="object-fit:contain" src="' + u + '">'; return '<img class="ci" alt="" src="' + carPic(col, a == null ? .32 : a) + '">'; }

/* ---------- things that float, wave, cheer ---------- */
function drawBoat(c, b, t) {
  var P = function (a, f) { c.beginPath(); a.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); }, w = Math.sin(t * 1.3 + b.x) * .035; c.save(); c.translate(b.x + (b.dx || 0), b.y + Math.sin(t * 1.1 + b.x) * 1.4); c.scale(b.s, b.s);
  c.fillStyle = 'rgba(20,40,80,.3)'; c.beginPath(); c.ellipse(-12, 7, b.k === 'steam' ? 78 : 34, 7, 0, 0, 7); c.fill(); c.rotate(w);
  if (b.k === 'sail') { P([[-26, -6], [30, -6], [20, 6], [-18, 6]], '#8a4a2c'); P([[-26, -6], [30, -6], [28, -3], [-24, -3]], '#ffd89a'); c.fillStyle = '#4a2a1c'; c.fillRect(1, -66, 2.4, 60); P([[4, -64], [4, -11], [29, -11]], '#fffaf0'); P([[4, -64], [10, -50], [29, -11], [20, -11]], '#ffe7b8'); P([[-1, -56], [-1, -11], [-21, -11]], '#e2452b'); }
  else if (b.k === 'yacht') { P([[-36, -11], [46, -14], [30, 6], [-30, 6]], b.c); P([[-36, -11], [46, -14], [43, -10], [-35, -7]], '#fffdf2'); P([[-18, -24], [14, -24], [22, -12], [-20, -12]], '#a8683c'); P([[-14, -22], [10, -22], [14, -15], [-15, -15]], '#bfe6ea'); c.fillStyle = '#4a2a1c'; c.fillRect(-28, -30, 2, 20); P([[-28, -30], [-40, -27], [-28, -23]], '#e2452b'); }
  else if (b.k === 'row') { P([[-18, -4], [18, -4], [12, 5], [-12, 5]], '#e2452b'); P([[-18, -4], [18, -4], [14, -1], [-14, -1]], '#fff2d6'); c.fillStyle = '#f6cfa6'; c.beginPath(); c.arc(0, -13, 3.6, 0, 7); c.fill(); c.fillStyle = '#1f7f8c'; c.fillRect(-4, -10, 8, 8); }
  else { P([[-84, -16], [92, -20], [76, 8], [-74, 8]], b.c); P([[-84, -16], [92, -20], [89, -14], [-82, -10]], '#e2452b'); P([[-60, -34], [52, -34], [56, -18], [-62, -17]], '#fff6e0'); P([[-44, -46], [30, -46], [34, -34], [-46, -34]], '#ffe7b8'); c.fillStyle = b.c; for (var i = 0; i < 11; i++) c.fillRect(-54 + i * 10, -29, 5, 5); [-26, -2, 22].forEach(function (x) { P([[x, -46], [x + 13, -46], [x + 10, -76], [x - 1, -76]], '#e2452b'); P([[x - 1, -76], [x + 10, -76], [x + 10.6, -69], [x - .8, -69]], '#2a2140'); for (var j = 0; j < 5; j++) { var u = (t * .16 + j / 5 + x * .01) % 1; c.globalAlpha = .5 * (1 - u); c.fillStyle = '#7a6a86'; c.beginPath(); c.arc(x + 5 - u * 74, -80 - u * 24, 5 + u * 15, 0, 7); c.fill(); } c.globalAlpha = 1; }); }
  c.restore();
}
function drawFlag(c, f, t) {
  var w = f.h * .8, h = f.h * .46, y = f.y - f.h; c.strokeStyle = '#4a2a3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x, y); c.stroke();
  c.beginPath(); c.moveTo(f.x, y); for (var i = 1; i <= 5; i++) c.lineTo(f.x - w * i / 5, y + Math.sin(t * 5 + f.x - i * .9) * i * .7 + i * .5); for (i = 5; i >= 0; i--) c.lineTo(f.x - w * i / 5, y + h + Math.sin(t * 5 + f.x - i * .9) * i * .7 + i * .2); c.closePath(); c.fillStyle = f.c; c.fill();
}
var SKIN = ['#f6cfa6', '#c98a5e', '#8a5a3a', '#ffe0bd'];
function drawCrowd(c, box, t) {   /* one path per colour: hundreds of people cost sixteen fills */
  var up = LIVE.cheer, gs = LIVE.gasp, b = CROWD.map(function () { return new Path2D(); }), hd = SKIN.map(function () { return new Path2D(); }), arms = new Path2D(), any = 0;
  WORLD.crowd.forEach(function (p, k) {
    if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3] || MAP.free && MAP.free.some(function (r) { return p.x > r[0] && p.x < r[2] && p.y > r[1] && p.y < r[3]; })) return; var s = p.s, j = up > .02 ? Math.abs(Math.sin(t * 8 + p.p)) * 8 * up : Math.sin(t * .9 + p.p * 7) > .97 ? 2.5 : 0, y = p.y - j - gs * 3;
    b[p.c].moveTo(p.x + 3.6 * s, y); b[p.c].ellipse(p.x, y, 3.6 * s, 5 * s, 0, 0, 7); var h = hd[k % 4]; h.moveTo(p.x + 2.7 * s, y - 6.6 * s); h.arc(p.x, y - 6.6 * s, 2.7 * s, 0, 7);
    if (up > .15 && k % 2 || gs > .2) { any = 1; arms.moveTo(p.x - 3 * s, y - 2 * s); arms.lineTo(p.x - (gs > .2 ? 1 : 5) * s, y - (gs > .2 ? 7 : 11) * s); arms.moveTo(p.x + 3 * s, y - 2 * s); arms.lineTo(p.x + (gs > .2 ? 1 : 5) * s, y - (gs > .2 ? 7 : 11) * s); }
  });
  b.forEach(function (q, k) { c.fillStyle = CROWD[k]; c.fill(q); }); hd.forEach(function (q, k) { c.fillStyle = SKIN[k]; c.fill(q); }); if (any) { c.strokeStyle = SKIN[0]; c.lineWidth = 1.8; c.stroke(arms); }
}
function puff(x, y, n, o) { if (noAnim() || CALM) return; if (on3()) return ROAD3D.puff(x, y, n, o); o = o || {}; for (var i = 0; i < n; i++) LIVE.dust.push({ x: x + (Math.random() - .5) * (o.w || 10), y: y + (Math.random() - .5) * 8, vx: (o.vx || 0) + (Math.random() - .5) * (o.v || 26), vy: (o.vy || -10) - Math.random() * 14, r: (o.r || 5) * (.7 + Math.random() * .7), g: o.g || 14, a: 1, d: o.d || 1, c: o.c || '#fff6e6' }); if (LIVE.dust.length > 260) LIVE.dust.splice(0, LIVE.dust.length - 260); }
function cheer(v) { LIVE.cheer = Math.max(LIVE.cheer, v == null ? 1 : v); }
function gasp() { LIVE.gasp = 1; }

/* ---------- one frame ---------- */
function liveSize() { var cv = LIVE.cv = $('#live'); if (!cv) return; var d = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(MAP.W * d); cv.height = Math.round(MAP.H * d); LIVE.d = d; LIVE.c = cv.getContext('2d'); }
function drawLive(dt) {
  if (on3()) return ROAD3D.frame(dt);
  var c = LIVE.c, m = MAP.cam; if (!c || !m || !G) return; var d = LIVE.d, t = LIVE.t, s = m.s; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, LIVE.cv.width, LIVE.cv.height); c.setTransform(d * s, 0, 0, d * s, (MAP.W / 2 - m.x * s) * d, (MAP.H / 2 - m.y * s) * d);
  var hw = MAP.W / 2 / s, hh = MAP.H / 2 / s, box = [m.x - hw - 20, m.y - hh - 20, m.x + hw + 20, m.y + hh + 30], inb = function (q, r) { return q.x > box[0] - r && q.x < box[2] + r && q.y > box[1] - r && q.y < box[3] + r; };
  var wx = G.weather && $('#title').hidden ? G.weather : '', air = { rain: 'rgba(34,52,96,.2)', storm: 'rgba(28,40,84,.36)', fog: 'rgba(240,240,238,.3)', cloud: 'rgba(60,64,92,.22)', snow: 'rgba(214,230,246,.16)', sun: 'rgba(255,190,60,.12)' }[wx]; if (air) { c.fillStyle = air; c.fillRect(box[0], box[1], box[2] - box[0], box[3] - box[1]); }   /* the light of the day lies over everything */
  c.fillStyle = '#fff3c9'; WORLD.glints.forEach(function (g) { if (!inb(g, 0)) return; var a = Math.sin(t * 1.4 + g.p); if (a > .2) { c.globalAlpha = (a - .2) * .9; c.fillRect(g.x - 9 * a, g.y, 18 * a, 2.2); } }); c.globalAlpha = 1;
  WORLD.boats.forEach(function (b) { if (inb(b, 130)) drawBoat(c, b, t); });
  WORLD.mills.forEach(function (q) { if (!inb(q, 80)) return; c.save(); c.translate(q.x, q.y); c.rotate(t * .5); for (var i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#4a2a3c'; c.fillRect(-1.5, 0, 3, q.r); c.fillStyle = '#fff6e0'; c.fillRect(1.5, 8, q.r * .24, q.r - 10); } c.restore(); });
  drawCrowd(c, box, t); WORLD.flags.forEach(function (f) { if (inb(f, 60)) drawFlag(c, f, t); });
  /* gulls */
  c.strokeStyle = '#fffaf0'; c.lineWidth = 2.6; c.lineCap = 'round'; if (WORLD.gulls) for (var i = 0; i < 4; i++) { var u = t * .11 + i * 1.7, gx = WORLD.gulls[0] + Math.cos(u) * (210 + i * 40), gy = WORLD.gulls[1] + Math.sin(u) * 70 + i * 12, fl = Math.sin(t * 7 + i * 2) * 5; c.beginPath(); c.moveTo(gx - 11, gy - fl); c.quadraticCurveTo(gx - 4, gy - 5, gx, gy); c.quadraticCurveTo(gx + 4, gy - 5, gx + 11, gy - fl); c.stroke(); }
  for (i = LIVE.dust.length - 1; i >= 0; i--) { var p = LIVE.dust[i]; p.a -= dt / p.d; if (p.a <= 0) { LIVE.dust.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.g * dt; c.globalAlpha = Math.min(1, p.a * 1.4) * .5; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  carsLive(c, dt, s);
  if (wx === 'snow' && !CALM) { c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#ffffff'; for (i = 0; i < 80; i++) c.fillRect((i * 97.3 + Math.sin(t + i) * 24 + t * 20) % (MAP.W + 40) - 20, (i * 53.7 + t * 62 + i * i) % (MAP.H + 20) - 10, 3.4, 3.4); }
  if ((wx === 'rain' || wx === 'storm') && !CALM) { c.setTransform(d, 0, 0, d, 0, 0); c.strokeStyle = 'rgba(226,240,250,.75)'; c.lineWidth = 1.7; c.beginPath(); for (i = 0; i < 90; i++) { var rx = (i * 97.3 + t * 260) % (MAP.W + 60) - 30, ry = (i * 53.7 + t * 780 + i * i) % (MAP.H + 40) - 20; c.moveTo(rx, ry); c.lineTo(rx - 5, ry - 17); } c.stroke(); }
}
function carsLive(c, dt, s) {
  var tk = T(G), t = LIVE.t, list = []; UI.vis.forEach(function (v, i) { if (!v.gone) { var q = carXY(i); list.push({ i: i, v: v, x: q.x + (v.ox || 0), y: q.y + (v.oy || 0), a: q.a }); } });
  var k = carK();
  /* the ring under the car whose turn it is */
  list.forEach(function (e) { if (e.i !== MAP.ring) return; c.save(); c.translate(e.x, e.y); c.scale(1, K); c.globalAlpha = .5 + .3 * Math.sin(t * 4); c.strokeStyle = '#fffaf0'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 58 * k, 0, 7); c.stroke(); c.restore(); c.globalAlpha = 1; });
  /* slipstream: the air behind a car that has somebody on its tail */
  list.forEach(function (e) {
    var tail = $('#title').hidden && list.some(function (o) { var dd = e.v.p - o.v.p; return o !== e && dd > .5 && dd < 1.6; }); if (!tail && !e.v.slip) return; c.save(); c.translate(e.x, e.y - 8); c.scale(k, k * K); c.rotate(e.a); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.setLineDash([26, 20]); c.lineDashOffset = -t * -150 * (e.v.slip ? 2 : 1); c.globalAlpha = e.v.slip ? .95 : .6;
    [-20, -8, 8, 20].forEach(function (y) { c.beginPath(); c.moveTo(-50, y); c.quadraticCurveTo(-90, y * .7, -140, y * .35); c.stroke(); }); c.restore(); });
  if (!UI.busy && UI.vis[UI.seat] && !UI.vis[UI.seat].gone) { var me = carXY(UI.seat), bx = me.x + (UI.vis[UI.seat].ox || 0), my = me.y + (UI.vis[UI.seat].oy || 0), z = Math.max(1, 16 / (22 * s)), up = list.some(function (o) { var dy = my - o.y; return o.i !== UI.seat && dy > 4 && dy < 130 * k && Math.abs(o.x - bx) < 100 * k; }) ? -1 : 1, by = my - up * ((up > 0 ? 46 : 38) * k + Math.abs(Math.sin(t * 3)) * 6);   /* a car above mine: the arrow comes from below */
    LIVE.mark = function () { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 13 * z, by - 19 * z * up); c.lineTo(bx + 13 * z, by - 19 * z * up); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#2a2140'; c.lineWidth = 11 * z; c.stroke(); c.strokeStyle = '#fffaf0'; c.lineWidth = 6 * z; c.stroke(); c.fillStyle = COLS[G.cars[UI.seat].col].hex; c.fill(); }; } else LIVE.mark = null;   /* this one is mine */
  if (MAP.ghost) { c.globalAlpha = .55; drawCar(c, G.cars[MAP.ghost.i].col, MAP.ghost.x, MAP.ghost.y, MAP.ghost.a, { k: k }); c.globalAlpha = 1; }
  list.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) {
    var v = e.v, car = G.cars[e.i], bend = tk.bend ? tk.bend((v.p + .5) * tk.seg) : 0, sp = v.spd || 0, hot = !car.legend && v.eng <= 1 , a = e.a + (v.rot || 0) / 57.2958 + bend * .16 * Math.min(1, sp * 90) + (v.across && !sp ? 1.25 : 0), sh = noAnim() ? 0 : Math.sin(t * 38 + e.i * 2) * (sp ? .5 : .28);
    drawCar(c, car.col, e.x, e.y + sh, a, { k: k, lean: Math.max(-.34, Math.min(.34, -bend * sp * 70)), steer: Math.max(-.6, Math.min(.6, bend * 1.3)), roll: v.p * tk.seg });
    var tx = e.x - Math.cos(a) * 46 * k, ty = e.y - Math.sin(a) * 46 * K * k - 8 * k;
    if (sp && !CALM && Math.random() < dt * 34) puff(tx, ty, 1, { r: 4 * k, g: 20, c: '#efe2dc', d: .7, vx: -Math.cos(a) * 40, vy: -Math.sin(a) * 24 });
    if (sp && Math.abs(bend) > .35 && Math.random() < dt * 26) puff(tx, ty + 6, 1, { r: 6 * k, g: 26, c: '#e6c98e', d: .9 });
    if (v.rot && Math.random() < dt * 90) puff(e.x, e.y, 2, { r: 9 * k, g: 34, w: 50, c: '#ffffff', d: 1.3 });
    if (!sp && Math.random() < dt * 2.2) puff(tx, ty, 1, { r: 2.4 * k, g: 8, c: '#e9dfe2', d: .9, vx: -Math.cos(a) * 16 });
    if (hot) {   /* the air trembles over an engine that has nothing left */
      c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.globalAlpha = .7; var nx = e.x + Math.cos(a) * 22 * k, ny = e.y + Math.sin(a) * 22 * K * k - 16 * k; for (var q = -1; q < 2; q++) { c.beginPath(); for (var w = 0; w < 6; w++) c[w ? 'lineTo' : 'moveTo'](nx + q * 9 + Math.sin(t * 9 + w * 1.2 + q) * 3, ny - w * 5); c.stroke(); } c.globalAlpha = 1; if (Math.random() < dt * 5) puff(nx, ny, 1, { r: 4, g: 16, c: '#ffffff', d: 1 });
    }
  });
  if (LIVE.mark && $('#title').hidden) LIVE.mark();
}
function liveOn() { return !!LIVE.raf && !!G && !$('#game').hidden && !noAnim() && !CALM && !document.hidden; }   /* the loop draws: nobody else has to */
var FINE = window.matchMedia && matchMedia('(pointer:fine)').matches;
function liveStart() {
  cancelAnimationFrame(LIVE.raf); var last = performance.now(); (function f(now) {
    LIVE.raf = requestAnimationFrame(f); LIVE.tick = now; if (!G || $('#game').hidden || noAnim() || CALM || document.hidden) { last = performance.now(); return; }
    var busy = UI.busy || LIVE.cheer > .02 || LIVE.dust.length > 12 || on3() && ROAD3D.moving; LIVE.odd ^= 1; if (window.FILM3 && on3()) { if (!busy && now - (LIVE.at || 0) < FILM3.rest) return; LIVE.at = now; LIVE.odd = 0; if (R3.dirty) { R3.dirty = 0; last = performance.now(); ROAD3D.frame(0); return; } } if (!busy && LIVE.odd) return;   /* at rest every second frame is enough */
    var n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; LIVE.t += dt; LIVE.cheer *= Math.pow(.42, dt); LIVE.gasp *= Math.pow(.3, dt); drawLive(dt);
  })();
}
function stillLive() { if (on3()) return ROAD3D.soon(); if (noAnim() || CALM || !LIVE.raf) drawLive(0); }
