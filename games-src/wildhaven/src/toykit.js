/* Wildhaven, the drawing tools of the picture book (global ZK). Every shape is flat warm colour with ONE soft shadow tone along its lower
   edge, like a painted wooden toy; no outlines, small dot eyes, rosy cheeks. A silhouette is the union of ellipses, capsules and tubes in one
   path, so a whole body is one shape. Used by toyzoo.js (the 128 animals) and toyworld.js (people, buildings, scenes, signs). */
var ZK = (function () {
  'use strict';
  var INK = '#3a2830', N = 0;
  function f(v) { return Math.round(v * 10) / 10; }
  function hex(c) { c = c.slice(1); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { a = hex(a); b = hex(b); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function dk(c, t) { return mix(c, '#4b2450', t == null ? .19 : t); }
  function lt(c, t) { return mix(c, '#fffaf0', t == null ? .3 : t); }
  // ---- path pieces, all clockwise, so they can be joined into one silhouette
  function E(x, y, a, b, r) { b = b == null ? a : b; var q = (r || 0) * Math.PI / 180, c = Math.cos(q) * a, s = Math.sin(q) * a, A = 'A' + f(a) + ' ' + f(b) + ' ' + (r || 0) + ' 1 1 '; return 'M' + f(x + c) + ' ' + f(y + s) + A + f(x - c) + ' ' + f(y - s) + A + f(x + c) + ' ' + f(y + s) + 'z'; }
  function C(x1, y1, r1, x2, y2, r2) {   // tapered capsule
    r2 = r2 == null ? r1 : r2; var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy); if (d <= Math.abs(r1 - r2) + .01) return r1 > r2 ? E(x1, y1, r1) : E(x2, y2, r2);
    var a = Math.atan2(dy, dx), b = Math.acos((r1 - r2) / d), p = function (x, y, r, t) { return f(x + Math.cos(t) * r) + ' ' + f(y + Math.sin(t) * r); };
    return 'M' + p(x2, y2, r2, a - b) + 'A' + f(r2) + ' ' + f(r2) + ' 0 ' + (b > Math.PI / 2 ? 1 : 0) + ' 1 ' + p(x2, y2, r2, a + b) + 'L' + p(x1, y1, r1, a + b) + 'A' + f(r1) + ' ' + f(r1) + ' 0 ' + (b < Math.PI / 2 ? 1 : 0) + ' 1 ' + p(x1, y1, r1, a - b) + 'z';
  }
  function along(P, n) {   // smooth line through [x, y, r] points; n steps between two points; gives [x, y, r, angle]
    var o = []; n = n || 6;
    for (var i = 0; i < P.length - 1; i++) { var a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c;
      for (var k = 0; k < n + (i === P.length - 2 ? 1 : 0); k++) { var t = k / n, q = [0, 1].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); }); o.push([q[0], q[1], b[2] + (c[2] - b[2]) * t]); } }
    o.forEach(function (q, j) { var u = o[j - 1] || q, v = o[j + 1] || q; q[3] = Math.atan2(v[1] - u[1], v[0] - u[0]); }); return o;
  }
  function T(P, n) { var a = along(P, n), s = ''; for (var i = 0; i < a.length - 1; i++) s += C(a[i][0], a[i][1], a[i][2], a[i + 1][0], a[i + 1][1], a[i + 1][2]); return s; }
  function B(P, k) {   // closed soft shape through points
    var A = 0, i, n = P.length; k = k == null ? 1 / 6 : k; for (i = 0; i < n; i++) A += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1]; if (A < 0) P = P.slice().reverse();
    var s = 'M' + f(P[0][0]) + ' ' + f(P[0][1]); for (i = 0; i < n; i++) { var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; s += 'C' + [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k, c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k, c[0], c[1]].map(f).join(' '); } return s + 'z';
  }
  function Y(P) { return B(P, 0); }   // straight corners
  function R(x, y, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); return 'M' + f(x + r) + ' ' + f(y) + 'h' + f(w - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v' + f(h - 2 * r) + 'a' + r + ' ' + r + ' 0 0 1 ' + -r + ' ' + r + 'h' + f(2 * r - w) + 'a' + r + ' ' + r + ' 0 0 1 ' + -r + ' ' + -r + 'v' + f(2 * r - h) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + -r + 'z'; }
  // ---- paint
  function F(d, c, x) { return '<path d="' + d + '" fill="' + c + '"' + (x || '') + '/>'; }
  function P(d, c, inner, sx, sy) { var i = 'z' + (N++).toString(36), k = 'url(#' + i + ')'; sx = sx == null ? -2 : sx; sy = sy == null ? -5 : sy;
    if (!inner) return '<clipPath id="' + i + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + dk(c) + '"/><g clip-path="' + k + '"><path d="' + d + '" fill="' + c + '" transform="translate(' + sx + ' ' + sy + ')"/></g>';
    return '<clipPath id="' + i + '"><path d="' + d + '"/></clipPath><g clip-path="' + k + '"><g id="' + i + 'm"><path d="' + d + '" fill="' + c + '"/>' + inner + '</g><path d="M-400-400H800V800H-400z" fill="#4b2450" opacity=".19"/><g transform="translate(' + sx + ' ' + sy + ')" clip-path="' + k + '"><use href="#' + i + 'm" transform="translate(' + -sx + ' ' + -sy + ')"/></g></g>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + (c || INK) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function G(s, x, y, k, r, flip) { k = k == null ? 1 : k; return '<g transform="translate(' + f(x || 0) + ' ' + f(y || 0) + ')' + (r ? ' rotate(' + r + ')' : '') + (k !== 1 || flip ? ' scale(' + (flip ? -k : k) + ' ' + k + ')' : '') + '">' + s + '</g>'; }
  function eye(x, y, r, m) { r = r || 3.4; if (m === 'z') return L('M' + f(x - r * 1.3) + ' ' + f(y) + 'q' + f(r * 1.3) + ' ' + f(r * 1.4) + ' ' + f(r * 2.6) + ' 0', INK, 2.4); if (m === 'h') return L('M' + f(x - r * 1.3) + ' ' + f(y + r * .6) + 'q' + f(r * 1.3) + ' ' + f(-r * 1.8) + ' ' + f(r * 2.6) + ' 0', INK, 2.6); return F(E(x, y, r, r * 1.12), INK) + F(E(x + r * .32, y - r * .4, r * .36), '#fff'); }
  function big(x, y, r, c, m) { return m === 'z' ? eye(x, y, r * .7, 'z') : F(E(x, y, r), c || '#fff') + F(E(x, y, r * .6, r * .66), INK) + F(E(x + r * .22, y - r * .26, r * .2), '#fff'); }
  function blush(x, y, r) { return F(E(x, y, r || 5, (r || 5) * .7), 'rgba(238,96,92,.32)'); }
  function smile(x, y, w, c) { return L('M' + f(x - w) + ' ' + f(y) + 'q' + f(w / 2) + ' ' + f(w * .7) + ' ' + f(w) + ' 0q' + f(w / 2) + ' ' + f(w * .7) + ' ' + f(w) + ' 0', c || INK, 2); }
  function dots(a, c, k) { return a.map(function (q) { return F(E(q[0], q[1], q[2], q[3] || q[2] * .85, q[4]), c); }).join(''); }

  /* ================= four legs, seen from the side, looking right =================
     x middle, y ground, L half length, H leg height, rh/rm/rs thickness hip/middle/shoulder, w leg, c colour, c2 far legs, hoof colour,
     lc leg colour, add more silhouette (neck, hump), mark painted inside, walk leg swing, pose 'lie'. */
  function quad(o) {
    var g = o.y || 176, x = o.x || 104, L0 = o.L, H = o.H, lie = o.pose === 'lie', hx = x - L0, sx = x + L0, hy = lie ? g - o.rh * .86 : g - H - o.rh * .3, sy = lie ? g - o.rs * .86 : g - (o.Hs || H) - o.rs * .3, w = o.w, k = o.walk || 0, s = '', c = o.c, far = o.c2 || dk(c, .26);
    var foot = function (fx, col) { return o.hoof ? F(R(fx - w * 2, g - (o.hh || 7), w * 4, 12), o.hoof) : ''; };
    var leg = function (tx, ty, fx, col, r) { return P(C(tx, ty, r || w * 1.35, fx, g - w, w), col, foot(fx) + (o.sock ? F(R(fx - 20, g - o.sock[0], 40, 40), o.sock[1]) : ''), -1, -2); };
    if (!lie) s += leg(hx + w * 1.1, hy, hx + w * 1.7 - k, far) + leg(sx + w * .4, sy, sx + w * 1.2 + k, far);
    s += o.tail || '';
    var d = T([[hx, hy, o.rh], [x, (hy + sy) / 2 + (o.sag || 0), o.rm], [sx, sy, o.rs]]) + (o.add || ''), near = '';
    if (lie) { s += P(C(sx - 4, g - w - 5, w, sx + L0 * .5 + 8, g - w - 5, w), far, '', -1, -2); near = P(C(sx - 6, g - w, w, sx + L0 * .5 + 2, g - w, w), o.lc || c, o.hoof ? F(R(sx + L0 * .5 - 1, g - 30, 30, 40), o.hoof) : '', -1, -2) + P(C(hx, g - w, w, hx + L0 * .7, g - w, w), o.lc || c, o.hoof ? F(R(hx + L0 * .7 - 2, g - 30, 30, 40), o.hoof) : '', -1, -2); }
    else if (o.lc) near = leg(hx - w * .3, hy + o.rh * .5, hx - w * .5 + k, o.lc) + leg(sx - w * .5, sy + o.rs * .5, sx - w * .8 - k, o.lc);
    else d += C(hx - w * .3, hy + o.rh * .2, w * 1.5, hx - w * .5 + k, g - w, w) + C(sx - w * .5, sy + o.rs * .2, w * 1.4, sx - w * .8 - k, g - w, w);
    return s + P(d, c, (o.belly ? F(E(x + 4, Math.max(hy, sy) + o.rm * (o.bh || .95), L0 * 1.15, o.rm * .55), o.belly) : '') + (o.mark || '') + (!lie && !o.lc ? (o.sock ? F(R(0, g - o.sock[0], 240, 40), o.sock[1]) : '') + (o.hoof ? F(R(0, g - (o.hh || 7), 240, 12), o.hoof) : '') : '')) + near + (o.thigh === 0 ? '' : L('M' + f(hx + o.rh * .72) + ' ' + f(hy + o.rh * .1) + 'q2 ' + f(o.rh * .5) + ' ' + f(-o.rh * .3) + ' ' + f(o.rh * .85), dk(c, .22), 2.2));
  }
  /* sitting up like a cat or a dog: haunch on the ground, chest up. Head is drawn by the caller near (x + 12, y - h). */
  function sit(o) {
    var g = o.y || 176, x = o.x || 116, c = o.c, r = o.r || 26, h = o.h || 74, w = o.w || 7, far = o.c2 || dk(c, .26);
    return (o.tail || '') + P(C(x + 20, g - h * .55, w * 1.2, x + 25, g - w, w), far, o.sock ? F(R(0, g - o.sock[0], 240, 40), o.sock[1]) : '', -1, -2) + P(T([[x - 12, g - r, r], [x + 4, g - h * .6, r * .78], [x + 12, g - h, r * .6]]) + (o.add || ''), c, (o.belly ? F(E(x + 25, g - h * .55, r * .42, h * .42, -8), o.belly) : '') + (o.mark || ''))
      + P(C(x + 12, g - h * .55, w * 1.35, x + 13, g - w, w), c, (o.sock ? F(R(0, g - o.sock[0], 240, 40), o.sock[1]) : '') + (o.lmark || ''), -1, -2) + P(E(x - 12, g - r * .72, r * .78, r * .72) + C(x - 10, g - w, w, x + 8, g - w, w), c, o.hmark || '', -2, -3);
  }
  /* ---- heads seen from the front, about 60 wide, middle at (0,0) ---- */
  function cat(o) { var c = o.c, e = o.ear || 'round', s = '';
    [-1, 1].forEach(function (q) { s += e === 'round' ? P(E(q * 21, -20, 9.5), o.ec || c, F(E(q * 21, -18, 5.5), o.in || '#f4c6b4'), 0, -2) : P(Y([[q * 8, -20], [q * (e === 'tuft' ? 27 : 26), e === 'tuft' ? -44 : -42], [q * 30, -8]]), o.ec || c, F(Y([[q * 14, -18], [q * 24, -34], [q * 26, -10]]), o.in || '#f4c6b4'), 0, -2) + (e === 'tuft' ? F(Y([[q * 22, -38], [q * 31, -57], [q * 28, -34]]), INK) : ''); });
    return (o.back || '') + s + P(E(0, 0, 31, 26) + (o.ruff ? Y([[-30, -4], [-38, 22], [-14, 22]]) + Y([[30, -4], [14, 22], [38, 22]]) : ''), c, (o.mark || '') + (o.eyew ? F(E(-12, -3, 8, 7), o.eyew) + F(E(12, -3, 8, 7), o.eyew) : ''))
      + F(E(-8, 11, 10.5, 9) + E(8, 11, 10.5, 9) + E(0, 17, 8, 7), o.mz || '#fff4e2') + F(Y([[-5.5, 3], [5.5, 3], [0, 9]]), o.nose || '#c9605a', ' stroke="' + (o.nose || '#c9605a') + '" stroke-width="2.5" stroke-linejoin="round"') + smile(0, 12, 6) + (o.over || '')
      + eye(-13, -3, 3.8, o.m) + eye(13, -3, 3.8, o.m) + blush(-21, 9, 5) + blush(21, 9, 5) + L('M-17 11l-15 -2M-17 14l-14 3M17 11l15 -2M17 14l14 3', 'rgba(58,40,48,.35)', 1.2); }
  function bear(o) { var c = o.c, s = ''; [-1, 1].forEach(function (q) { s += P(E(q * 22, -20, o.er || 10), o.ec || c, F(E(q * 22, -18, (o.er || 10) * .55), o.in || lt(c, .35)), 0, -2); });
    return (o.back || '') + s + P(E(0, 0, o.w || 32, o.h || 28), c, o.mark || '') + F(E(0, 11, o.mw || 15, o.mh || 11), o.mz || lt(c, .5)) + F(E(0, 5, 6.5, 4.6), o.nose || INK) + F(E(-1.8, 3.6, 2, 1.1), 'rgba(255,255,255,.55)') + smile(0, 12, 5) + (o.over || '') + eye(-12, -4, 3.6, o.m) + eye(12, -4, 3.6, o.m) + blush(-21, 8, 5) + blush(21, 8, 5); }
  function dog(o) { var c = o.c, h = o.eh || 40, s = ''; [-1, 1].forEach(function (q) { s += P(B([[q * 6, -16], [q * (o.ew || 20) - q * 6, -h * .85], [q * (o.ew || 20), -h], [q * (o.ew || 20) + q * 8, -h * .7], [q * 27, -4]], .1), o.ec || c, F(B([[q * 12, -16], [q * (o.ew || 20) - q * 1, -h * .84], [q * 23, -8]], .1), o.in || '#f0c4b2') + (o.tip ? F(R(-60, -h - 5, 120, h * .3), o.tip) : ''), 0, -2); });
    return s + P(B([[-31, -2], [-20, -20], [0, -25], [20, -20], [31, -2], [20, 14], [8, 26], [-8, 26], [-20, 14]]), c, (o.mark || '')) + F(B([[-31, 1], [-14, 3], [-6, -4], [0, -8], [6, -4], [14, 3], [31, 1], [19, 15], [8, 25], [-8, 25], [-19, 15]]), o.mz || '#fff4e2') + F(E(0, 12, 5.8, 4.4), INK) + smile(0, 17, 5) + (o.over || '') + eye(-12, -3, 3.6, o.m) + eye(12, -3, 3.6, o.m) + blush(-20, 9, 4.5) + blush(20, 9, 4.5); }
  /* a monkey's head: f face colour, fs face shape 'heart' | 'round' | 'long', ears, hair on top by back/over */
  function monk(o) { var c = o.c, s = '', q; if (o.ear !== 0) for (q = -1; q < 2; q += 2) s += P(E(q * (o.ex || 27), o.ey || 0, o.er || 9), o.ec || o.f, F(E(q * (o.ex || 27), o.ey || 0, (o.er || 9) * .5), dk(o.ec || o.f, .15)), 0, -2);
    var face = o.fs === 'round' ? E(0, 3, 20, 20) : o.fs === 'long' ? E(0, 0, 17, 15) + E(0, 13, 15, 13) : E(-9, -3, 12, 11) + E(9, -3, 12, 11) + E(0, 12, 16, 12);
    return (o.back || '') + s + P(o.hd || E(0, 0, o.w || 28, o.h || 26), c, o.mark || '') + P(face, o.f, o.fm || '', 0, -2) + (o.nz === 0 ? '' : L('M-3 6v.5M3 6v.5', dk(o.f, .5), 2.8)) + (o.mouth === 0 ? '' : smile(0, 14, 5, dk(o.f, .75))) + (o.over || '') + (o.big ? big(-10, -3, o.big, o.ew, o.m) + big(10, -3, o.big, o.ew, o.m) : eye(-9, -3, 3.5, o.m) + eye(9, -3, 3.5, o.m)) + blush(-15, 8, 4) + blush(15, 8, 4); }
  /* a long head from the side, looking right: skull at (0,0), muzzle at (m[0], m[1]) */
  function long(o) { var c = o.c, m = o.m || [27, 12], r = o.r || 15, q = o.q || 9.5, e = o.e || [5, -4];
    return (o.back || '') + (o.ear === 0 ? '' : P(E(-9, -15 - (o.el || 9) * .4, o.ew || 4.5, o.el || 10, o.er == null ? -32 : o.er), dk(o.ec || c, .16), '', 0, -2)) + P(T([[0, 0, r], [m[0] * .5, m[1] * .45, (r + q) / 2 * .98], [m[0], m[1], q]]) + (o.add || ''), c, (o.mark || '') + (o.mz ? F(E(m[0] + 3, m[1] + 2, q * 1.25, q * 1.35), o.mz) : '')) + F(E(m[0] + q * .45, m[1] - q * .3, 1.7, 2.2), dk(o.mz || c, .6)) + L('M' + f(m[0] + q * .7) + ' ' + f(m[1] + q * .45) + 'q-6 4 -12 1', dk(o.mz || c, .6), 2) + (o.ear === 0 ? '' : P(E(-3, -15 - (o.el || 9) * .4, o.ew || 4.5, o.el || 10, o.er == null ? -18 : o.er + 14), o.ec || c, F(E(-2.5, -14 - (o.el || 9) * .4, (o.ew || 4.5) * .5, (o.el || 10) * .65, o.er == null ? -18 : o.er + 14), o.in || '#f0c4b2'), 0, -1.5)) + (o.over || '') + eye(e[0], e[1], o.es || 3.5, o.mood) + blush(e[0] + 4, e[1] + 9, 4.5); }

  /* a sitting monkey from the front: arms / legs / tail given as tubes, belly colour */
  function ape(o) { var g = o.y || 176, x = o.x || 120, c = o.c, r = o.r || 23, h = o.h || 58, w = o.w || 6.5, hc = o.hand || o.f, s = o.tail || '';
    var lg = o.legs || [[[x - 14, g - 22, w * 1.7], [x - 34, g - 34, w * 1.4], [x - 26, g - w, w]], [[x + 14, g - 22, w * 1.7], [x + 34, g - 34, w * 1.4], [x + 26, g - w, w]]], ar = o.arms || [[[x - 14, g - h, w * 1.3], [x - 28, g - h * .62, w * 1.05], [x - 16, g - h * .34, w * .95]], [[x + 14, g - h, w * 1.3], [x + 28, g - h * .62, w * 1.05], [x + 16, g - h * .34, w * .95]]];
    s += P(T([[x, g - r * .92, r], [x, g - h, r * .74]]) + (o.add || ''), c, (o.belly ? F(E(x, g - h * .55, r * .62, h * .42), o.belly) : '') + (o.mark || ''));
    lg.forEach(function (q) { var e = q[q.length - 1]; s += P(T(q), o.lc || c, '', -1, -3) + P(E(e[0], e[1] + 1, w * 1.5, w * .95), o.foot || hc, '', 0, -2); });
    ar.forEach(function (q) { var e = q[q.length - 1]; s += P(T(q), o.ac || c, '', -1, -3) + P(E(e[0], e[1], w * 1.05), hc, '', 0, -2); });
    return s; }

  /* ================= birds: b body tube, n neck tube, h head [x, y, r], bk beak path+colour, wing, tail, legs ================= */
  function toes(x, y, c, w, s) { s = s || 1; return L('M' + f(x - 7 * s) + ' ' + y + 'L' + f(x) + ' ' + f(y - 3 * s) + 'L' + f(x + 10 * s) + ' ' + y + 'M' + f(x) + ' ' + f(y - 3 * s) + 'L' + f(x + 3 * s) + ' ' + y, c, w); }
  function bird(o) { var g = o.y || 176, c = o.c, s = o.back || '', lw = o.lw || 4;
    (o.legs || []).forEach(function (q, i) { s += L('M' + q[0] + ' ' + q[1] + (q[4] != null ? 'L' + q[4] + ' ' + q[5] : '') + 'L' + q[2] + ' ' + (q[3] || g - 2), i ? o.lg : dk(o.lg, .15), lw) + toes(q[2], (q[3] || g - 2), i ? o.lg : dk(o.lg, .15), lw * .9, o.ts); });
    s += (o.tail || '') + (o.nk ? P(T(o.nk), o.nc || c, o.nmark || '', -2, -3) : '') + P(T(o.b) + (o.badd || ''), c, (o.belly ? F(o.belly[0], o.belly[1]) : '') + (o.mark || '')) + (o.wing ? P(B(o.wing), o.wc || dk(c, .12), o.wmark || '', -1, -4) : '') + (o.mid || '');
    var h = o.h; return s + (o.bk0 || '') + P(E(h[0], h[1], h[2], h[3] || h[2]) + (o.hadd || ''), o.hc || c, o.hmark || '', -1, -3) + (o.bk || '') + (o.crest || '') + (o.ring ? F(E(h[0] + h[2] * .3, h[1] - h[2] * .12, o.er ? o.er * 1.9 : 6.4), o.ring) : '') + eye(h[0] + h[2] * .3, h[1] - h[2] * .12, o.er || 3.2, o.m) + (o.bl === 0 ? '' : blush(h[0] + h[2] * .18, h[1] + h[2] * .5, h[2] * .26)) + (o.over || ''); }
  /* an owl from the front */
  function owl(o) { var c = o.c, x = 120, g = 170, s = o.back || '';
    s += P(E(x, g - 42, 34, 44), c, F(E(x, g - 34, 23, 36), o.belly) + (o.mark || '')) + P(B([[x - 24, g - 72], [x - 38, g - 50], [x - 34, g - 16], [x - 22, g - 8], [x - 20, g - 40]]), o.wc || dk(c, .1), o.wml || '', 0, -4) + P(B([[x + 24, g - 72], [x + 38, g - 50], [x + 34, g - 16], [x + 22, g - 8], [x + 20, g - 40]]), o.wc || dk(c, .1), o.wmr || '', 0, -4);
    s += (o.ears || '') + P(o.hd || E(x, g - 88, 35, 28), o.hc || c, o.hmark || '') + (o.disc || F(E(x - 14, g - 87, 15) + E(x + 14, g - 87, 15), o.dc || lt(c, .6))) + big(x - 13, g - 88, o.er || 9.5, o.ew || '#ffc843', o.m) + big(x + 13, g - 88, o.er || 9.5, o.ew || '#ffc843', o.m) + P(Y([[x - 5, g - 82], [x + 5, g - 82], [x, g - 70]]), o.k || '#e8a03a', '', 0, -2) + blush(x - 25, g - 75, 5) + blush(x + 25, g - 75, 5);
    return s + L('M' + (x - 16) + ' ' + g + 'v5M' + (x - 10) + ' ' + g + 'v6M' + (x - 4) + ' ' + g + 'v5M' + (x + 16) + ' ' + g + 'v5M' + (x + 10) + ' ' + g + 'v6M' + (x + 4) + ' ' + g + 'v5', o.lg || '#e8a03a', 5) + (o.over || ''); }

  /* ================= crawling: a lizard from the side, looking right ================= */
  function lizard(o) { var g = o.y || 176, c = o.c, far = dk(c, .28), b = o.b || [[72, g - 22, 9], [104, g - 26, 15], [140, g - 26, 13], [160, g - 32, 10]], t = o.t || [[72, g - 22, 9], [44, g - 12, 6], [20, g - 8, 3.5], [4, g - 18, 1.6]], w = o.w || 5, s = o.back || '';
    var leg = function (x, y, dx, col) { return P(T([[x, y, w * 1.25], [x + dx, y - 2, w], [x + dx * 1.35, g - 4, w * .8]]) + E(x + dx * 1.35 + 5, g - 3, 8, 3.2), col, '', 0, -2); };
    s += leg(b[1][0] - 18, g - 24, -9, far) + leg(b[2][0] + 6, g - 24, 13, far);
    s += P(T(t, 8) + T(b), c, (o.belly ? F(T(b.map(function (q) { return [q[0], q[1] + q[2] * .95, q[2] * .62]; })) + (o.tb ? T(t.map(function (q) { return [q[0], q[1] + q[2], q[2] * .5]; })) : ''), o.belly) : '') + (o.mark || ''));
    s += leg(b[1][0] - 8, g - 20, -13, o.lc || dk(c, .08)) + leg(b[2][0] - 6, g - 20, 12, o.lc || dk(c, .08));
    var h = o.h || [176, g - 40, 13], n = o.sn || [h[0] + 18, h[1] + 5, 7];
    return s + (o.mid || '') + P(C(h[0], h[1], h[2], n[0], n[1], n[2]) + (o.hadd || C(b[3][0], b[3][1], b[3][2], h[0], h[1], h[2] * .8)), o.hc || c, o.hmark || '') + L('M' + f(n[0] + n[2] * .8) + ' ' + f(n[1] + n[2] * .35) + 'Q' + f((h[0] + n[0]) / 2) + ' ' + f(n[1] + n[2]) + ' ' + f(h[0] + 2) + ' ' + f(h[1] + h[2] * .4), dk(o.hc || c, .5), 2) + F(E(n[0] + n[2] * .5, n[1] - n[2] * .3, 1.2), dk(c, .6)) + eye(h[0] + h[2] * .25, h[1] - h[2] * .3, o.er || 3.6, o.m) + blush(h[0] + 1, h[1] + h[2] * .4, 3.6) + (o.over || ''); }
  /* coils of a snake, one ring on the other: [x, y, half width, thickness] from the bottom up; pat(ring) paints the mark */
  function coils(a, c, pat, belly) { return a.map(function (q, i) { var d = C(q[0] - q[2], q[1], q[3], q[0] + q[2], q[1], q[3]); return P(d, c, (belly ? F(R(q[0] - q[2] - q[3], q[1] + q[3] * .45, 2 * (q[2] + q[3]), q[3]), belly) : '') + (pat ? pat(q, i) : ''), 0, -4); }).join(''); }
  function snakeHead(o) { var x = o.x, y = o.y, r = o.r || 12, c = o.c; return L('M' + (x + r * 1.5) + ' ' + (y + 5) + 'q7 1 10 5m-4 -4q5 -2 8 -1', '#d8485a', 2.2) + P(E(x, y, r * 1.05, r * .92) + C(x, y + 1, r * .8, x + r * 1.05, y + 4, r * .55), c, o.mark || '', -1, -3) + L('M' + f(x + r * 1.45) + ' ' + f(y + 6) + 'q' + f(-r) + ' ' + f(r * .45) + ' ' + f(-r * 1.7) + ' -1', dk(c, .5), 2) + eye(x + r * .3, y - r * .28, o.er || 3.4, o.m) + blush(x + r * .1, y + r * .35, 3.4) + (o.over || ''); }
  /* a turtle: sh shell colour, sk skin, scutes */
  function turtle(o) { var g = 176, sk = o.sk, w = o.lw || 11, x = 112, h = o.h || 50, W = o.w || 56, s = '';
    s += P(C(x - 32, g - 22, w, x - 36, g - w * .8, w * .85), dk(sk, .28), '', 0, -2) + P(C(x + 34, g - 22, w, x + 40, g - w * .8, w * .85), dk(sk, .28), '', 0, -2) + P(Y([[x - W + 6, g - 22], [x - W - 12, g - 14], [x - W + 8, g - 12]]), sk) + P(T(o.nk || [[x + 40, g - 26, 11], [x + 62, g - 34, 10], [x + 72, g - 44, 10]]) + E(o.hx || x + 78, o.hy || g - 48, o.hr || 14, (o.hr || 14) * .86), sk, o.nm || '')
      + P(C(x - 24, g - 20, w, x - 26, g - w * .8, w * .9), sk, o.leg || '', 0, -2) + P(C(x + 26, g - 20, w, x + 30, g - w * .8, w * .9), sk, o.leg || '', 0, -2);
    s += P('M' + (x - W) + ' ' + (g - 20) + 'Q' + (x - W * .95) + ' ' + (g - 20 - h * 1.25) + ' ' + x + ' ' + (g - 20 - h * 1.25) + 'Q' + (x + W * .95) + ' ' + (g - 20 - h * 1.25) + ' ' + (x + W) + ' ' + (g - 20) + 'z', o.sh, o.sm || '', -2, -6) + P(R(x - W - 3, g - 26, W * 2 + 6, 11, 5.5), o.rim || dk(o.sh, .15), o.rm || '', 0, -3);
    var hx = o.hx || x + 78, hy = o.hy || g - 48, r = o.hr || 14; return s + eye(hx + 4, hy - 3, 3.2, o.m) + L('M' + (hx + r * .9) + ' ' + (hy + 4) + 'q-6 4 -12 1', dk(sk, .55), 2) + blush(hx, hy + 5, 3.6) + (o.over || ''); }
  return { INK: INK, f: f, mix: mix, dk: dk, lt: lt, E: E, C: C, T: T, B: B, Y: Y, R: R, along: along, F: F, P: P, L: L, G: G, eye: eye, big: big, blush: blush, smile: smile, dots: dots, quad: quad, sit: sit, cat: cat, bear: bear, dog: dog, monk: monk, long: long, ape: ape, toes: toes, bird: bird, owl: owl, lizard: lizard, coils: coils, snakeHead: snakeHead, turtle: turtle };
})();
if (typeof module !== 'undefined') module.exports = ZK;
