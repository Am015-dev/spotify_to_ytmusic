/* The comic birds. One hand draws all 170: thick ink outline round the whole bird, flat colour with one shadow tone, big eyes.
   toonSVG(id, mood) = the whole square picture (200 x 200, the ground runs on past the square). TOON[species] = body, colours, face and joke;
   TVAR[species] = the three birds of one species: [name, body, wing, belly, head, face]. New bird: one line in TOON (and its data in data.js). */
var INKC = '#2b2135';
var TK = (function () {
  var f = function (n) { return Math.round(n * 10) / 10; }, rad = function (d) { return d * Math.PI / 180; };
  // absolute paths only (M L Q C Z, pairs of numbers): placed by x, y, scale, turn, so the ink line keeps its width
  function tf(d, x, y, s, rot, sy) {
    var r = rad(rot || 0), co = Math.cos(r), si = Math.sin(r); s = s == null ? 1 : s; sy = sy == null ? s : sy;
    return d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, function (_, a, b) { a = a * s; b = b * sy; return f(x + a * co - b * si) + ' ' + f(y + a * si + b * co); });
  }
  function mix(h, t, k) { var a = parseInt(h.slice(1), 16), b = parseInt(t.slice(1), 16), o = 0; [16, 8, 0].forEach(function (s) { var x = a >> s & 255, y = b >> s & 255; o = o << 8 | Math.round(x + (y - x) * k); }); return '#' + ('00000' + o.toString(16)).slice(-6); }
  function dk(h) { return mix(h, '#3a1f5c', .24); }
  function lid(h) { var v = parseInt(h.slice(1), 16), y = (.3 * (v >> 16) + .59 * (v >> 8 & 255) + .11 * (v & 255)) / 255; return y < .5 ? mix(h, '#ffffff', .34) : dk(h); }   // a closed eye must show its line, also on a dark head
  function p(d, fill, x) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (x || '') + '/>'; }
  function n(d, fill) { return p(d, fill, ' stroke="none"'); }                      // a patch without a line
  function l(d, w, col) { return '<path d="' + d + '" fill="none" stroke-width="' + (w || 4) + '"' + (col ? ' stroke="' + col + '"' : '') + '/>'; }
  function ll(d, w, col) { return l(d, w + 6) + l(d, w, col); }                     // a coloured line with an ink edge
  function c(x, y, r, fill, x2) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (x2 || '') + '/>'; }
  function e(x, y, rx, ry, fill, rot, x2) { return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (rot ? ' transform="rotate(' + rot + ' ' + f(x) + ' ' + f(y) + ')"' : '') + (x2 || '') + '/>'; }
  var NS = ' stroke="none"';
  function g(s, x, y, sc, rot) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + (sc && sc !== 1 ? ' scale(' + sc + ')' : '') + '">' + s + '</g>'; }
  // the part of a circle above a line: t = how far down (0 to 1), tilt in degrees
  function seg(x, y, r, t, tilt) { var q = -1 + 2 * t, w = Math.sqrt(Math.max(0, 1 - q * q)); return tf('M' + (-w) + ' ' + q + ' L' + w + ' ' + q, x, y, r, tilt).replace(' L', ' A' + f(r) + ' ' + f(r) + ' 0 ' + (t > .5 ? 1 : 0) + ' 1 ') + 'Z'; }
  return { f: f, tf: tf, mix: mix, dk: dk, lid: lid, p: p, n: n, l: l, ll: ll, c: c, e: e, g: g, seg: seg, NS: NS };
})();
/* ---- faces: near eye and far eye, lids give the feeling */
var FACE = {   // pupil size, lid, tilt (+ angry, - sad), look [x, y], extra
  wide: [.34, 0, 0, [-.2, 0]], calm: [.5, .2, 0, [-.3, .05]], keen: [.5, .24, 14, [-.35, .1]], smug: [.46, .5, 0, [-.35, .25]], angry: [.4, .42, 24, [-.3, .3]], sad: [.52, .36, -24, [-.2, .25]],
  sleepy: [.46, .7, 0, [-.1, .55]], side: [.46, .28, 0, [.48, -.1]], up: [.46, .12, -8, [.05, -.45]], down: [.46, .34, -6, [-.35, .42]], cross: [.42, 0, 0, null], glee: [.56, 0, 0, [-.2, -.1]],
  shut: 'shut', joy: 'joy', dizzy: 'dizzy', proud: 'proud', shock: [.2, 0, 0, [-.1, 0]]
};
function toonEyes(x, y, r, mood, lid, front) {
  var K = TK, F = FACE[mood] || FACE.calm, o = '', ey = front ? [[x - r * 1.04, y, r, 1], [x + r * 1.04, y, r, -1]] : [[x - r * 1.5, y - r * .06, r * .86, 1], [x, y, r, -1]];
  ey.forEach(function (q) {
    var ex = q[0], yy = q[1], R = q[2], s = q[3];
    if (F === 'shut') { o += K.c(ex, yy, R, lid) + K.l(K.tf('M-.75 .1 Q0 .75 .75 .1', ex, yy, R), 3.6); return; }
    if (F === 'proud') { o += K.c(ex, yy, R, lid) + K.l(K.tf('M-.75 .25 Q0 .55 .75 .05', ex, yy, R), 3.6); return; }
    if (F === 'joy') { o += K.c(ex, yy, R, lid) + K.l(K.tf('M-.7 .3 Q0 -.75 .7 .3', ex, yy, R), 4); return; }
    o += K.c(ex, yy, R, '#ffffff', ' stroke-width="3.6"');
    if (F === 'dizzy') { o += K.l(K.tf('M0 0 Q.25 -.2 .3 .1 Q.2 .45 -.2 .35 Q-.6 .1 -.4 -.35 Q0 -.75 .55 -.4 Q.75 0 .6 .3', ex, yy, R), 2.6); return; }
    var lk = F[3] || [s > 0 ? .5 : -.5, .2], pr = R * F[0], px = ex + lk[0] * (R - pr) * 1.25, py = yy + lk[1] * (R - pr) * 1.25;
    o += K.c(px, py, pr, INKC, K.NS) + K.c(px - pr * .32, py - pr * .36, Math.max(1.3, pr * .34), '#ffffff', K.NS);
    if (F[1]) o += K.p(K.seg(ex, yy, R, F[1], F[2] * s), lid, ' stroke-width="3.6"');
  });
  return o;
}
/* ---- beaks: drawn pointing left from (0,0), 1 = head radius */
var BEAK = {
  thin: ['M.1 -.26 Q-.6 -.26 -1.05 .1 Q-.5 .34 .1 .3Z', 'M-1 .1 Q-.5 .1 -.05 .02'], tiny: ['M.1 -.22 Q-.35 -.24 -.6 .06 Q-.3 .3 .1 .26Z', 'M-.55 .06 L-.05 .02'],
  cone: ['M.12 -.42 Q-.6 -.46 -.95 .14 Q-.5 .5 .12 .44Z', 'M-.9 .14 Q-.45 .02 -.05 .06'], huge: ['M.16 -.6 Q-.86 -.66 -1.2 .16 Q-.7 .66 .16 .56Z', 'M-1.14 .16 Q-.55 0 -.05 .06'],
  stout: ['M.1 -.36 Q-.9 -.42 -1.35 .2 Q-.6 .42 .1 .36Z', 'M-1.28 .19 Q-.6 .02 -.05 .04'], hook: ['M.12 -.4 Q-.72 -.52 -.92 .06 Q-.96 .4 -.8 .56 Q-.66 .3 -.5 .3 Q-.2 .4 .12 .34Z', 'M-.6 .26 Q-.4 .1 -.02 .06'],
  bighook: ['M.16 -.5 Q-.96 -.7 -1.24 .06 Q-1.3 .5 -1.06 .76 Q-.9 .4 -.66 .4 Q-.2 .5 .16 .42Z', 'M-.74 .34 Q-.5 .1 -.02 .08'], gull: ['M.1 -.34 Q-.9 -.34 -1.3 -.06 Q-1.5 .2 -1.3 .52 Q-1.1 .3 -.8 .34 Q-.3 .44 .1 .36Z', 'M-1.1 .2 Q-.6 .06 -.02 .06'],
  parrot: ['M.14 -.5 Q-.7 -.56 -.8 .16 Q-.78 .56 -.62 .74 Q-.5 .36 -.3 .36 Q-.1 .5 .14 .42Z', 'M-.42 .32 Q-.3 .16 0 .1'], dagger: ['M.1 -.3 Q-1.2 -.24 -2.1 .24 Q-1 .4 .1 .34Z', 'M-1.95 .22 Q-1 .08 -.04 .04'],
  needle: ['M.06 -.16 L-2.2 .02 L.06 .2Z', ''], straight: ['M.08 -.22 L-2.35 .2 Q-2.4 .34 -2.3 .4 L.08 .28Z', 'M-2.25 .28 L-.04 .04'], upturn: ['M.08 -.2 Q-1.2 .3 -2.3 -.62 Q-1.4 .62 .08 .26Z', ''], uptiny: ['M.08 -.24 Q-.7 .1 -1.3 -.3 Q-.7 .42 .08 .3Z', ''],
  downturn: ['M.08 -.24 Q-1.9 -.3 -2.4 1.5 Q-1.6 .22 .08 .28Z', ''], downthin: ['M.08 -.2 Q-1.2 -.3 -1.8 .72 Q-1.1 .16 .08 .24Z', ''], flat: ['M.12 -.4 Q-.5 -.3 -.9 -.02 Q-1.5 -.08 -1.62 .2 Q-1.5 .5 -.7 .46 Q-.2 .5 .12 .4Z', 'M-1.5 .24 Q-.8 .2 -.02 .1'],
  saw: ['M.1 -.26 Q-1 -.2 -1.8 0 Q-2.05 .16 -1.86 .36 Q-.8 .36 .1 .3Z', 'M-1.8 .14 L-1.6 .2 L-1.4 .1 L-1.2 .18 L-1 .08 L-.8 .16 L-.6 .06 L-.04 .06'], puffin: ['M.2 -.72 Q-.76 -.8 -1.06 .16 Q-.6 .72 .2 .7Z', 'M-1 .14 Q-.5 .02 0 .04'],
  opened: ['M.1 -.34 Q-.6 -.62 -1.1 -.5 Q-.66 -.06 .06 .06 Q-.4 .24 -.8 .72 Q-.2 .8 .14 .4Z', ''], bawl: ['M.14 -.5 Q-.7 -1 -1.3 -.8 Q-.9 -.2 -.1 .1 Q-.5 .4 -.9 1.1 Q-.2 1.2 .16 .5Z', '']
};
function toonBeak(x, y, r, d, rot) {
  var K = TK, b = BEAK[d.bk] || BEAK.thin, o = '';
  if (d.bk === 'spoon') return K.p(K.tf('M.1 -.24 Q-.9 -.2 -1.7 .1 Q-2.1 -.3 -2.6 0 Q-2.8 .5 -2.4 .72 Q-1.9 .8 -1.66 .44 Q-.8 .3 .1 .3Z', x, y, r, rot), d.k) + K.l(K.tf('M-2.3 .2 Q-2.1 .4 -1.8 .28', x, y, r, rot), 2.6);
  if (d.bk === 'pouch') return K.p(K.tf('M.1 .1 Q-.4 1.9 -1.6 1.9 Q-2.6 1.6 -2.9 .3Z', x, y, r, rot), d.pouch || '#ffc45e') + (d.inbill || '') + K.p(K.tf('M.1 -.3 Q-1.6 -.2 -2.9 .1 Q-3.1 .3 -2.86 .44 Q-1.4 .4 .1 .26Z', x, y, r, rot), d.k);
  if (d.bk === 'opened' || d.bk === 'bawl') { var B = d.bk === 'bawl' ? 1.25 : 1; o += K.p(K.tf('M0 -.2 L-.8 -.45 Q-.7 .2 -.6 .6 L0 .3Z', x, y, r * B, rot), '#b5344a') + K.n(K.tf('M-.05 .22 Q-.4 .1 -.62 .5 L-.2 .5Z', x, y, r * B, rot), '#ff8f9c') + K.p(K.tf(d.bk === 'bawl' ? 'M.14 -.4 Q-.7 -.86 -1.2 -.62 Q-.7 -.24 .04 -.02Z' : 'M.12 -.34 Q-.6 -.62 -1.05 -.42 Q-.6 -.14 .04 0Z', x, y, r, rot), d.k) + K.p(K.tf(d.bk === 'bawl' ? 'M.06 .16 Q-.4 .5 -.9 .98 Q-.1 1.1 .16 .4Z' : 'M.06 .14 Q-.4 .3 -.8 .7 Q-.1 .76 .14 .36Z', x, y, r, rot), d.k); return o; }
  o = K.p(K.tf(b[0], x, y, r, rot), d.k);
  if (d.bk === 'puffin') o += K.n(K.tf('M.18 -.66 Q-.2 -.74 -.42 -.66 L-.36 .64 L.18 .64Z', x, y, r, rot), '#4a6a94') + K.l(K.tf('M-.46 -.62 L-.4 .6', x, y, r, rot), 4, '#ffd34d') + K.p(K.tf(b[0], x, y, r, rot), 'none');
  if (d.tipk) o += K.n(K.tf(d.tipk, x, y, r, rot), d.tipc || INKC);
  if (b[1]) o += K.l(K.tf(b[1], x, y, r, rot), 2.6);
  return o;
}
/* ---- the bird. Every measure can be set by the species; the seven stances are the starting points: b = body [x, y, half length, half height, turn], h = head [x, y, radius] */
var STANCE = {
  song: { b: [114, 112, 43, 36, 24], h: [80, 74, 33], floor: 172, tl: 'long' }, round: { b: [110, 116, 48, 42, 6], h: [76, 78, 32], floor: 172, tl: 'short' }, tall: { b: [122, 96, 37, 26, 10], h: [68, 44, 22], neck: 13, floor: 176, tl: 'short', lw: 4.6 },
  swim: { b: [116, 128, 56, 30, -4], h: [70, 76, 28], neck: 20, floor: 150, tl: 'short', swim: 1 }, up: { b: [110, 110, 35, 47, 14], h: [92, 62, 32], floor: 172, tl: 'short' }, front: { b: [100, 118, 44, 48, 0], h: [100, 82, 44], floor: 172, tl: '', front: 1 },
  fly: { b: [112, 112, 38, 25, 14], h: [76, 94, 29], floor: 0, tl: 'fork', fly: 1 }
};
var TAILS = {
  short: 'M-10 -10 L24 -12 Q32 0 24 12 L-10 10Z|M0 0 L22 0', stub: 'M-10 -9 L12 -9 Q20 0 12 9 L-10 9Z|', long: 'M-10 -9 L50 -12 Q58 0 50 12 L-10 9Z|M4 -1 L48 -2', vlong: 'M-10 -8 L78 -10 Q86 0 76 10 L-10 8Z|M4 0 L74 0', fork: 'M-10 -8 Q30 -12 56 -26 Q44 -4 32 0 Q44 6 54 24 Q28 12 -10 8Z|',
  fan: 'M-8 -8 L34 -32 Q42 -30 42 -20 Q52 -14 48 -4 Q54 6 46 14 Q46 28 34 30 L-8 8Z|M2 -4 L38 -18 M4 0 L44 0 M2 4 L38 18', pin: 'M-10 -9 L22 -10 L70 -4 Q72 0 70 2 L22 10 L-10 9Z|M10 0 L60 -1', wedge: 'M-10 -11 L34 -16 L50 0 L34 16 L-10 11Z|M4 0 L42 0', plume: 'M-8 -8 Q40 -40 92 -34 Q60 -14 40 6 Q20 14 -8 9Z|M26 -18 L32 -4 M44 -26 L50 -8 M62 -31 L66 -18'
};
function toonArm(x0, y0, x1, y1, w, col) {   // a wing used as an arm, three feather fingers at the end
  var K = TK, L = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, sg = x1 < x0 ? -1 : 1;
  return K.p(K.tf('M0 -1 Q.45 -1.35 .78 -.92 Q1 -1.05 1.02 -.5 Q1.16 -.3 1.05 .08 Q1.1 .62 .9 .6 Q.62 1.35 .3 1.2 Q-.06 1 0 -1Z'.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, u, v) { return u + ' ' + (v * sg * w / L).toFixed(3); }), x0, y0, L, a), col) + K.l(K.tf('M.8 -.35 L.98 -.42 M.8 .12 L1 .1'.replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, u, v) { return u + ' ' + (v * sg * w / L).toFixed(3); }), x0, y0, L, a), 2.6);
}
var WFOLD = 'M-24 -12 Q12 -30 50 6 Q42 12 34 8 Q34 18 22 15 Q16 24 4 18 Q-26 18 -24 -12Z', WFLD = 'M8 4 Q20 8 34 8 M0 10 Q10 15 22 15';
var WUP = 'M-14 8 Q-18 -34 22 -74 Q32 -80 34 -68 Q48 -72 47 -57 Q61 -56 55 -42 Q68 -38 59 -26 Q64 -16 50 -8 Q38 10 14 14Z', WUPL = 'M8 -18 Q20 -44 34 -66 M18 -10 Q32 -32 47 -55 M28 -4 Q42 -18 55 -40';
function toonBird(d) {
  var K = TK, st = STANCE[d.a || 'song'], D = {}, k; for (k in st) D[k] = st[k]; for (k in d) D[k] = d[k];
  var b = D.b, h = D.h, fr = D.front, r = b[4] * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), bc = D.c1, wc = D.c2, lc = D.c3, hc = D.c4 || bc, at = function (u, v) { return [b[0] + u * b[2] * co - v * b[3] * si, b[1] + u * b[2] * si + v * b[3] * co]; };
  var o = '', back = '', q;
  // tail
  if (D.tl) { q = at(.82, .05); var T = (TAILS[D.tl] || TAILS.short).split('|'), ta = b[4] + (D.ta || 0), ts = D.ts || 1; back += K.p(K.tf(T[0], q[0], q[1], ts, ta), D.tc || wc) + (T[1] ? K.l(K.tf(T[1], q[0], q[1], ts, ta), 2.6) : '') + (D.tailx ? D.tailx(q, ta) : ''); }
  // far wing
  if (D.fly) back += K.p(K.tf(WUP, b[0] - 4, b[1] - 8, (D.ws || 1) * .86, D.wa2 == null ? -36 : D.wa2), K.dk(wc)); if (D.arm2) { q = at(-.35, -.2); back += toonArm(D.arm2[2] || q[0], D.arm2[3] || q[1], D.arm2[0], D.arm2[1], D.aw || 11, K.dk(wc)); }
  // legs
  var lg = ''; if (D.floor && !D.swim && D.legs !== 0) (D.legs || [[b[0] - 9, b[0] - 13], [b[0] + 11, b[0] + 9]]).forEach(function (L) {
    var y0 = b[1] + b[3] * .72, x = L[1], y = L[2] || D.floor, kx = L[3] != null ? L[3] : (L[0] + x) / 2 + (D.neck ? 5 : 0), ky = L[4] || (y0 + y) / 2, w = D.lw || 5.4, fs = D.foot || 1, line = 'M' + K.f(L[0]) + ' ' + K.f(y0) + ' Q' + K.f(kx) + ' ' + K.f(ky) + ' ' + x + ' ' + y, ft = K.tf('M0 0 L-13 3 M0 0 L-4 6 M0 0 L10 3', x, y, fs, L[5] || 0);
    lg += K.l(line, w + 5) + K.l(ft, w + 4) + K.l(line, w, D.g) + K.l(ft, w - .8, D.g); });
  // silhouette: everything once in ink, then the colours, so one line runs round the whole bird
  var hx = h[0], hy = h[1], hr = h[2], nk = '', nw = D.neck, nb = at(-.62, -.35), S1 = '', S2 = '';
  if (nw) { var nq = D.nq || [nb[0] - 26, (nb[1] + hy) / 2 + 14], np = 'M' + K.f(nb[0] + 4) + ' ' + K.f(nb[1] + 5) + ' Q' + K.f(nq[0]) + ' ' + K.f(nq[1]) + ' ' + hx + ' ' + hy; S1 = K.l(np, nw + 9); S2 = K.l(np, nw, D.nc || hc); }
  else { var ang = Math.atan2(b[1] - hy, b[0] - hx), pa = ang + Math.PI / 2, br = b[3] * .94, m = at(-.1, 0), pt = function (x, y, R, s) { return K.f(x + Math.cos(pa) * R * s) + ' ' + K.f(y + Math.sin(pa) * R * s); }; nk = 'M' + pt(hx, hy, hr * .97, 1) + ' L' + pt(m[0], m[1], br, 1) + ' L' + pt(m[0], m[1], br, -1) + ' L' + pt(hx, hy, hr * .97, -1) + 'Z'; S1 = K.p(nk, INKC); S2 = K.n(nk, D.nc || bc); }
  var LW = ' stroke-width="9.5"';
  o += '<g' + LW + '>' + K.e(b[0], b[1], b[2], b[3], INKC, b[4]) + (nw ? '' : S1) + K.c(hx, hy, hr, INKC) + '</g>' + (nw ? S1 : '') + (D.crest ? D.crest(hx, hy, hr, hc, D) : '');
  q = at(-.05, -.07); o += K.e(b[0], b[1], b[2], b[3], K.dk(bc), b[4], K.NS) + S2 + K.e(q[0], q[1], b[2] * .9, b[3] * .9, bc, b[4], K.NS);
  if (lc) { q = fr ? at(0, .26) : at(-.24, .2); var q2 = fr ? at(0, .2) : at(-.27, .14); o += K.e(q[0], q[1], b[2] * .69, b[3] * .69, K.dk(lc), b[4], K.NS) + K.e(q2[0], q2[1], b[2] * .64, b[3] * .62, lc, b[4], K.NS); }
  if (D.bodyx) o += D.bodyx(at, D);
  o += K.c(hx, hy, hr, nw ? K.dk(hc) : hc, K.NS) + (nw || hc !== bc ? K.c(hx - hr * .05, hy - hr * .06, hr * .92, hc, K.NS) : '');
  if (D.bib) o += K.n(K.seg(hx, hy, hr, D.bibt || .3, D.bibr == null ? 205 : D.bibr), D.bib);
  if (D.cap) o += K.n(K.seg(hx, hy, hr, D.capt || .34, D.capr == null ? 14 : D.capr), D.cap);
  if (D.headx) o += D.headx(hx, hy, hr, D);
  // near wing
  var wing = ''; q = at(.12, -.08); var sh = at(-.2, -.1);
  if (D.fly) wing = K.p(K.tf(WUP, b[0] + 4, b[1] - 4, D.ws || 1, D.wa == null ? 12 : D.wa), wc) + K.l(K.tf(WUPL, b[0] + 4, b[1] - 4, D.ws || 1, D.wa == null ? 12 : D.wa), 2.6) + (D.wingx ? D.wingx(b[0] + 4, b[1] - 4) : '');
  else if (D.arm) wing = toonArm(D.arm[2] || sh[0], D.arm[3] || sh[1], D.arm[0], D.arm[1], D.aw || 13, wc);
  else if (fr) wing = D.wing === 0 ? '' : [-1, 1].map(function (s) { return K.p(K.tf('M' + (.84 * s) + ' -.36 Q' + (1.36 * s) + ' .1 ' + (1.02 * s) + ' .78 Q' + (.86 * s) + ' .72 ' + (.84 * s) + ' .6 Q' + (.62 * s) + ' .2 ' + (.84 * s) + ' -.36Z', b[0], b[1], b[2], 0, b[3]), wc); }).join('');
  else if (D.wing !== 0) wing = K.p(K.tf(WFOLD, q[0], q[1], b[2] / 43 * (D.ws || 1), b[4] + (D.wa || 0), b[3] / 36 * (D.ws || 1)), wc) + K.l(K.tf(WFLD, q[0], q[1], b[2] / 43 * (D.ws || 1), b[4] + (D.wa || 0), b[3] / 36 * (D.ws || 1)), 2.6) + (D.wingx ? D.wingx(q[0], q[1]) : '');
  // face
  var er = (D.er || (nw ? .47 : .42)) * hr, face, ex = hx - hr * (D.ex == null ? .06 : D.ex), ey = hy - hr * (D.ey == null ? .16 : D.ey), bx = fr ? hx : hx - hr * (D.bx == null ? .56 : D.bx), by = fr ? ey + er * .8 : hy + hr * (D.by == null ? .24 : D.by), bs = hr * (D.bs || 1);
  var bk = fr && !D.sidebeak ? K.p(K.tf('M-.2 -.18 Q0 -.34 .2 -.18 Q.16 .2 0 .36 Q-.16 .2 -.2 -.18Z', bx, by, bs * 1.1), D.k) : toonBeak(bx, by, bs, D, D.br || 0), ys = toonEyes(ex, ey, er, D.mood || 'calm', K.lid(D.lid || hc), fr);
  face = D.over ? ys + bk : bk + ys;
  var bird = (D.pre || '') + back + (D.legsfront ? '' : lg) + o + (D.wingfirst ? wing + face : face + wing) + (D.legsfront ? lg : '');
  if (D.turn) bird = '<g transform="rotate(' + D.turn + ' 100 100)">' + bird + '</g>';
  bird += D.post || '';
  return (D.behind || '') + (D.dx || D.dy ? '<g transform="translate(' + (D.dx || 0) + ' ' + (D.dy || 0) + ')">' + bird + '</g>' : bird);
}
/* ---- the picture round the bird: a calm light ground per habitat, one shade per species so neighbours differ */
var TGROUND = { F: ['#dff0d2', '#cbe5ba', '#b3d69f', '#9cc587'], G: ['#fff1c9', '#fde3a0', '#f3d07c', '#dcb45c'], W: ['#dcf1f8', '#c4e6f2', '#a5d6ea', '#7fc0dc'] };
function toonScene(hab, d, sid) {
  var K = TK, T = TGROUND[hab] || TGROUND.F, k = sid.length % 3, o = '<rect x="-400" y="-400" width="1000" height="1000" fill="' + T[0] + '" stroke="none"/>', wy = d.water, fy = (STANCE[d.a || 'song'].floor || 0), fly = d.a === 'fly';
  o += k === 0 ? K.c(104, 92, 84, '#fffdf5', K.NS) : k === 1 ? K.n('M20 60 Q30 14 84 16 Q150 0 176 46 Q206 96 170 138 Q120 176 60 156 Q4 130 20 60Z', '#fffdf5') : K.n('M14 104 Q8 40 62 24 Q120 4 164 34 Q202 74 184 128 Q150 168 90 162 Q26 160 14 104Z', '#fffdf5');
  if (fly) return o + K.n('M-400 186 Q-40 170 60 184 Q150 196 260 178 L600 186 V600 H-400Z', T[1]) + K.p('M150 176 Q144 160 160 160 Q168 146 182 154 Q200 150 200 166 Q206 178 192 178Z', '#ffffff', ' stroke="' + T[2] + '"');
  if (wy) return o;
  var tr = hab === 'F' ? K.n('M-400 150 Q-60 150 -20 146 Q-10 110 14 118 Q24 96 44 112 Q60 128 52 152 L150 152 Q146 122 166 124 Q178 98 200 112 Q220 120 214 150 L600 150 V600 H-400Z', T[1]) : hab === 'G' ? K.n('M-400 146 Q-40 152 40 142 Q120 130 220 146 L600 140 V600 H-400Z', T[1]) : K.n('M-400 146 L600 146 V600 H-400Z', T[1]);
  o += tr + K.n('M-400 168 Q-20 162 60 166 Q150 172 220 164 L600 168 V600 H-400Z', T[2]);
  o += hab === 'F' ? K.l('M8 186 q2 -10 6 -12 M16 186 q0 -8 -3 -12 M184 184 q2 -9 6 -10', 3.4, T[3]) : hab === 'G' ? K.l('M10 188 l4 -14 M18 188 l-1 -17 M24 188 l5 -12 M176 186 l3 -13 M184 186 l4 -15', 3.4, T[3]) : K.l('M10 186 h22 M150 188 h30', 3.4, '#ffffff');
  return o;
}
function toonSpec(id) {
  var b = PP.B[id]; if (!b) return null;
  var w = b.n.split(' '), sp = b.mini ? 'Hummingbird' : w.pop(), t = TOON[sp]; if (!t) return null;
  var d = {}, k, first = id.split('-')[0], own = false; for (k in t) d[k] = t[k];
  (TVAR[sp] || []).forEach(function (v) { if (v[0].toLowerCase() === first && !b.box) { own = true; d.c1 = v[1]; d.c2 = v[2]; d.c3 = v[3]; d.c4 = v[4]; d.mood = v[5]; } });
  if (b.mini) { var gc = TMINI[b.g], q = id.length % 3; own = true; d.c1 = d.c4 = gc[0]; d.bib = gc[1]; d.c3 = TK.mix(gc[0], '#ffffff', .78); d.c2 = ['#b8e0ee', '#f4e2c8', '#d8d0f0'][q]; d.mood = ['glee', 'side', 'keen'][q]; d.post = ''; }
  if (!own && !t.fix && (b.box || b.ln || !d.c1)) {   // the birds of the boxes: colour by first name, so two birds of a kind never look alike
    var h = 0, i; for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    var x = TINT[w[0]] || Object.keys(TINT).map(function (q) { return TINT[q]; })[h % 38], keep = d.c4 && d.c4 !== d.c1; d.c1 = x; d.c2 = TK.mix(x, '#2b2135', .32); d.c3 = TK.mix(x, '#ffffff', h % 3 ? .72 : .5); if (!keep) d.c4 = h % 4 === 1 ? TK.mix(x, '#ffffff', .55) : h % 4 === 2 ? TK.mix(x, '#2b2135', .4) : x; else if (t.nc === t.c1) d.nc = x; if (!t.nc && d.neck) d.nc = d.c4;
    if (!t.mood || h % 2) d.mood = ['calm', 'glee', 'proud', 'side', 'keen', 'wide', 'smug', 'joy'][h % 8];
  }
  d.hab = (b.h || 'F').charAt(0); return d;
}
function toonSVG(id, mood) {
  var d = toonSpec(id); if (!d) return '';
  if (mood) d.mood = mood;
  if (d.cap === 1) d.cap = d.c2;
  var wat = '', sc = toonScene(d.hab, d, d.id);
  if (d.water) wat = TK.p('M-400 ' + d.water + ' H0 Q12 ' + (d.water - 7) + ' 25 ' + d.water + ' T50 ' + d.water + ' T75 ' + d.water + ' T100 ' + d.water + ' T125 ' + d.water + ' T150 ' + d.water + ' T175 ' + d.water + ' T200 ' + d.water + ' H600 V600 H-400Z', '#9ed8ee') + (d.under || TK.l('M22 ' + (d.water + 18) + ' h26 M92 ' + (d.water + 26) + ' h34 M152 ' + (d.water + 15) + ' h22', 4, '#ffffff'));
  if (d.log) sc += TK.p('M-400 152 H600 V182 H-400Z', '#b9794a') + TK.l('M10 164 h50 M90 172 h60', 3, '#8a5532');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 0 196 186" preserveAspectRatio="xMidYMid meet" style="overflow:visible"><g stroke="' + INKC + '" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round">' + sc + toonBird(d) + wat + '</g></svg>';
}
if (typeof module !== 'undefined') module.exports = { toonSVG: toonSVG, TK: TK };
