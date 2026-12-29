/* The place around the road in three dimensions, for ?look=3d (road3d.js loads it with three.js, never without).
   Everything is one pile of flat faces in the inks of world.js: a face towards the sun glows, one that turns away takes the ink, all baked once.
   Shadows are the same faces laid flat along the light, in one ink. World: x and z are the track's x and y, y is up. */
var LIGHT3 = (function () { var v = [1.05, 1, -.88], n = Math.hypot(v[0], v[1], v[2]); return v.map(function (k) { return k / n; }); })();   /* the sun of world.js, a little lower: evening. Every place turns it to its own hour (light3) */
function light3(v) { var n = Math.hypot(v[0], v[1], v[2]); LIGHT3 = v.map(function (k) { return k / n; }); }
function Pile3(th) {   /* a growing heap of triangles with colours; o.cast = also lay their shadow */
  var o = this, lin = {}; o.p = []; o.c = []; o.w = []; o.s = []; o.cast = false;
  var rgb = function (hex) { if (!lin[hex]) { var k = new THREE.Color(hex); lin[hex] = [k.r, k.g, k.b]; } return lin[hex]; };
  var shade = function (f, s) { s = Math.round(s * 7) / 7; return s > 0 ? mix(f, th.sun, .36 * s) : mix(f, th.ink, .1 - .34 * s); };
  o.tri = function (a, b, c, f, mid) {   /* mid = a point inside the body: the face looks away from it; none = flat paint, no light */
    var k = f, both = false, u, v, n, l, t; {
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; l = Math.hypot(n[0], n[1], n[2]) || 1;
      if (!mid) { if (Math.abs(n[1]) < l * .5) both = true; else if (n[1] < 0) { t = b; b = c; c = t; } }   /* paint on the ground looks up, a cloth has two sides */
      else if (n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0) { l = -l; t = b; b = c; c = t; }
      if (mid && !window.FILM3) k = shade(f, (n[0] * LIGHT3[0] + n[1] * LIGHT3[1] + n[2] * LIGHT3[2]) / l);
    }
    var q = rgb(k), kd = window.FILM3 ? o.kind || FILM3.kind(f, a, b, c) : 0; (both ? [a, b, c, a, c, b] : [a, b, c]).forEach(function (z) { o.p.push(z[0], z[1], z[2]); o.c.push(q[0], q[1], q[2]); o.w.push(o.alive ? o.alive[0] < 0 ? -z[3] : o.alive[0] : 0, o.alive ? o.alive[1] : kd); }); if (o.cast) o.fall(a, b, c);
  };
  o.fall = function () { for (var i = 0; i < 3; i++) { var z = arguments[i]; o.s.push(z[0] - LIGHT3[0] / LIGHT3[1] * z[1], SHADE3Y, z[2] - LIGHT3[2] / LIGHT3[1] * z[1]); } };
  o.quad = function (a, b, c, d, f, mid) { o.tri(a, b, c, f, mid); o.tri(a, c, d, f, mid); };
  o.at = function (fr, u, y, v) { var c = Math.cos(fr.a), s = Math.sin(fr.a); return [fr.x + c * u - s * v, y, fr.z + s * u + c * v]; };   /* a place in a frame: u along, v to the right */
  o.box = function (fr, u0, u1, y0, y1, v0, v1, f, top) {
    var P = function (u, y, v) { return o.at(fr, u, y, v); }, m = P((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2);
    o.quad(P(u0, y0, v0), P(u1, y0, v0), P(u1, y1, v0), P(u0, y1, v0), f, m); o.quad(P(u0, y0, v1), P(u1, y0, v1), P(u1, y1, v1), P(u0, y1, v1), f, m); o.quad(P(u0, y0, v0), P(u0, y0, v1), P(u0, y1, v1), P(u0, y1, v0), f, m); o.quad(P(u1, y0, v0), P(u1, y0, v1), P(u1, y1, v1), P(u1, y1, v0), f, m); o.quad(P(u0, y1, v0), P(u1, y1, v0), P(u1, y1, v1), P(u0, y1, v1), top || f, m);
  };
  o.cone = function (x, y, z, r, h, n, f, r1) { r1 = r1 || 0; for (var i = 0; i < n; i++) { var a = i / n * 6.2832 + x, b = (i + 1) / n * 6.2832 + x, p = [x + Math.cos(a) * r, y, z + Math.sin(a) * r], q = [x + Math.cos(b) * r, y, z + Math.sin(b) * r], m = [x, y - r, z]; if (r1) o.quad(p, q, [x + Math.cos(b) * r1, y + h, z + Math.sin(b) * r1], [x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1], f, [x, y + h / 2, z]); else o.tri(p, q, [x, y + h, z], f, m); } };
  o.ball = function (x, y, z, r, f, ky, n) { n = n || 7; ky = ky || 1; var R = [[1, 0], [.72, .7], [0, 1]], m = [x, y, z]; [1, -1].forEach(function (d) { for (var j = 0; j < 2; j++) for (var i = 0; i < n; i++) { var a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = function (t, q) { return [x + Math.cos(t) * r * q[0], y + d * r * ky * q[1], z + Math.sin(t) * r * q[0]]; }; if (j) o.tri(P(a, R[1]), P(b, R[1]), P(0, R[2]), f, m); else o.quad(P(a, R[0]), P(b, R[0]), P(b, R[1]), P(a, R[1]), f, m); } }); };
  o.disc = function (x, y, z, a, b, f, rot, n) { n = n || 18; var c = Math.cos(rot || 0), s = Math.sin(rot || 0), P = function (i) { var t = i / n * 6.2832, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * c - v * s, y, z + u * s + v * c]; }; for (var i = 0; i < n; i++) o.tri([x, y, z], P(i), P(i + 1), f); };
  o.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); if (o.w.length) g.setAttribute('aw', new THREE.Float32BufferAttribute(o.w, 2)); return g; };
  o.tiles = function (size) {   /* the same heap cut into squares round the road and slices further out, so that only what the camera sees is drawn */
    var B = {}; for (var i = 0; i < o.p.length; i += 9) { var x = (o.p[i] + o.p[i + 3] + o.p[i + 6]) / 3 - 1000, z = (o.p[i + 2] + o.p[i + 5] + o.p[i + 8]) / 3 - 600, wide = Math.max(Math.abs(o.p[i] - o.p[i + 3]), Math.abs(o.p[i] - o.p[i + 6]), Math.abs(o.p[i + 2] - o.p[i + 5]), Math.abs(o.p[i + 2] - o.p[i + 8])) > 420, k = wide ? 'wide' : Math.abs(x) < 1500 && Math.abs(z) < 1100 ? Math.round(x / size) + ',' + Math.round(z / size) : Math.floor(Math.atan2(z, x) / 6.2832 * 7) + (Math.hypot(x, z) > 3000 ? 'far' : 'out'); (B[k] = B[k] || []).push(i); }
    return Object.keys(B).map(function (k) { var g = new THREE.BufferGeometry(); g.out = /[tr]$/.test(k); var m = B[k].length * 9, P = new Float32Array(m), C = new Float32Array(m), W = o.w.length ? new Float32Array(m / 9 * 6) : null, j = 0; if (window.FILM3) B[k].reverse(); /* what lies on top is drawn first: the paint hides the asphalt before that is calculated */ B[k].forEach(function (i) { for (var q = 0; q < 9; q++) { P[j * 9 + q] = o.p[i + q]; C[j * 9 + q] = o.c[i + q]; } if (W) for (q = 0; q < 6; q++) W[j * 6 + q] = o.w[i / 9 * 6 + q]; j++; }); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (W) g.setAttribute('aw', new THREE.BufferAttribute(W, 2)); return g; });
  };
  o.shadow = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.s, 3)); return g; };
}
var SHADE3Y = 2.6;


/* the road may climb: over the place where a circuit crosses itself it stands on a bridge. 0 everywhere else */
function lift3(tk, s) {
  var d = TRACKDEFS[tk.id].over; if (!d) return 0; s = ((s % tk.L) + tk.L) % tk.L; var a = d[0][0] * tk.seg - 40, b = (d[0][1] + 1) * tk.seg + 40, R = 4.3 * tk.seg; if (s > tk.L / 2) s -= tk.L;
  var t = s < a ? 1 - (a - s) / R : s > b ? 1 - (s - b) / R : 1; t = Math.max(0, Math.min(1, t)); return 66 * t * t * (3 - 2 * t);
}
var SEA3 = -16;
/* a painted outline of world.js (an svg path in picture units, commands M L H V l h v q z) as points on the ground */
function path3(d) {
  var P = [], x = 0, y = 0; d.replace(/([MLHVlhvqz])([^MLHVlhvqz]*)/g, function (_, c, a) {
    var n = (a.match(/-?[\d.]+/g) || []).map(Number), x0 = x, y0 = y, i, t; if (c === 'z') return;
    if (c === 'q') { for (i = 1; i <= 9; i++) { t = i / 9; x = x0 + 2 * t * (1 - t) * n[0] + t * t * n[2]; y = y0 + 2 * t * (1 - t) * n[1] + t * t * n[3]; P.push([x, y / K]); } return; }
    if (c === 'M' || c === 'L') { x = n[0]; y = n[1]; } else if (c === 'l') { x += n[0]; y += n[1]; } else if (c === 'H') x = n[0]; else if (c === 'V') y = n[0]; else if (c === 'h') x += n[0]; else y += n[0]; P.push([x, y / K]);
  }); return P;
}

/* ---------- the kit: everything that can stand beside a road. o = the pile, tk = the circuit, th = the colours, signs = what must stay free,
   sky0(x, z, radius) = how high anything may stand there without hiding the road from the camera ---------- */
function Yard3(o, tk, th, signs, sky0) {
  var k = this, D = tk.dense, s = tk.seg, B = {}, C = 100, r = k.r = rng(33), busy = k.busy = signs.map(function (q) { return [q.x, q.z, 62]; }); k.o = o; k.tk = tk; k.th = th; k.sky0 = sky0; k.mills = []; k.dry = function () { return true; };
  D.forEach(function (p, i) { if (i % 2) return; var q = Math.floor(p[0] / C) + ',' + Math.floor(p[1] / C); (B[q] = B[q] || []).push(p); });
  var away = k.away = function (x, z) { var a = Math.floor(x / C), b = Math.floor(z / C), m = 1e9; for (var i = -4; i <= 4; i++) for (var j = -4; j <= 4; j++) { var c = B[(a + i) + ',' + (b + j)]; if (c) for (var n = 0; n < c.length; n++) m = Math.min(m, Math.hypot(c[n][0] - x, c[n][1] - z)); } if (m < 400) return m; for (n = 0; n < D.length; n += 14) m = Math.min(m, Math.hypot(D[n][0] - x, D[n][1] - z)); return m; };
  var free = k.free = function (x, z, pad) { return !busy.some(function (b) { return Math.hypot(b[0] - x, b[1] - z) < b[2] + (pad || 0); }); };
  var side = k.side = function (arc, off) { var q = tk.at(arc); return { x: q.x - Math.sin(q.a) * off, z: q.y + Math.cos(q.a) * off, a: q.a }; };
  /* room for a thing of this radius and height? */
  k.ok = function (x, z, rad, h) { return away(x, z) > 96 + rad && free(x, z, rad) && k.dry(x, z) && k.dry(x + rad, z) && k.dry(x - rad, z) && k.dry(x, z + rad) && k.dry(x, z - rad) && sky0(x, z, rad) >= h; };
  k.fill = function (x0, z0, x1, z1, gap, f) { for (var x = x0; x < x1; x += gap) for (var z = z0; z < z1; z += gap) f(x + r() * gap * .75, z + r() * gap * .75, r); };

  /* ---- ground ---- */
  k.poly = function (P, y, f) { THREE.ShapeUtils.triangulateShape(P.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), []).forEach(function (t) { o.tri([P[t[0]][0], y, P[t[0]][1]], [P[t[1]][0], y, P[t[1]][1]], [P[t[2]][0], y, P[t[2]][1]], f); }); };
  k.wall = function (P, y0, y1, f) { P.forEach(function (a, i) { var b = P[(i + 1) % P.length]; o.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], f); }); };
  k.edge = function (P, w, y, f) {   /* a band along an outline, inside it */
    var n = P.length, sg = 0; P.forEach(function (p, i) { var q = P[(i + 1) % n]; sg += p[0] * q[1] - q[0] * p[1]; }); sg = Math.sign(sg);
    var N = P.map(function (p, i) { var a = P[(i + n - 1) % n], b = P[(i + 1) % n], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [p[0] - z / l * w * sg, p[1] + x / l * w * sg]; }); P.forEach(function (p, i) { var j = (i + 1) % n; o.quad([p[0], y, p[1]], [P[j][0], y, P[j][1]], [N[j][0], y, N[j][1]], [N[i][0], y, N[i][1]], f); });
  };
  k.island = function (d, f, rim, wall) { var P = path3(d); k.poly(P, 0, f); k.wall(P, SEA3, 0, wall); k.edge(P, 20, .12, rim); return P; };
  k.patches = function (n, F, x0, z0, x1, z1, y) { for (var i = 0; i < n; i++) { var x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (k.dry(x, z) && k.dry(x + 130, z) && k.dry(x - 130, z)) o.disc(x, (y || .15) + i * .002, z, 60 + r() * 130, 30 + r() * 60, F[i % F.length], r() * 3, 12); } };
  k.dots = function (n, F, w) { for (var i = 0; i < n; i++) { var x = -300 + r() * 2600, z = -300 + r() * 1800; if (away(x, z) > 96 && k.dry(x, z)) o.disc(x, .6, z, w || 3.6, w || 3.6, F[i % F.length], 0, 5); } };
  k.pond = function (x, z, a, b, rim, w1, w2) { if (away(x, z) < 90 + a) return; busy.push([x, z, a + 30]); o.disc(x, .4, z, a + 14, b + 12, rim); o.disc(x, .5, z, a, b, w1); o.disc(x + a * .12, .6, z - 6, a * .6, b * .5, w2); };
  k.field = function (x, z, w, d, a, f) {   /* a ploughed or sown field in rows */
    var fr = { x: x, z: z, a: a }, g = mix(f, th.ink, .2), n = Math.floor(d / 24), m = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5], [0, 0], [0, .5], [0, -.5], [.5, 0], [-.5, 0]].some(function (q) { var p = o.at(fr, q[0] * w, 0, q[1] * d); return away(p[0], p[2]) < 100 || !k.dry(p[0], p[2]); }); if (m) return;
    o.quad(o.at(fr, -w / 2, .45, -d / 2), o.at(fr, w / 2, .45, -d / 2), o.at(fr, w / 2, .45, d / 2), o.at(fr, -w / 2, .45, d / 2), f); for (var i = 0; i < n; i++) { var v = -d / 2 + 6 + i * 24; o.quad(o.at(fr, -w / 2, .55, v), o.at(fr, w / 2, .55, v), o.at(fr, w / 2, .55, v + 9), o.at(fr, -w / 2, .55, v + 9), g); }
  };
  k.waves = function (n, f, x0, z0, x1, z1) { for (var i = 0; i < n; i++) { var x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!k.dry(x, z)) o.disc(x, SEA3 + .5, z, 22 + r() * 34, 2.4 + r() * 2, f, r() * .5 - .25, 6); } };

  /* ---- people, flags ---- */
  var person = k.person = function (x, y, z, w) { if (window.FILM3) return FILM3.person(o, x, y, z, w, r); o.alive = [1, r() * 6.3]; o.cone(x, y, z, 5 * w, 12 * w, 4, CROWD[Math.floor(r() * CROWD.length)], 3.6 * w); o.ball(x, y + 16 * w, z, 3.7 * w, SKIN[Math.floor(r() * 4)], 1.1, 4); o.alive = null; };
  var flag = k.flag = function (x, y, z, f, h) { if (window.FILM3) return SIDE3.flag(o, x, y, z, f, h, r); o.box({ x: x, z: z, a: 0 }, -1.2, 1.2, y, y + h, -1.2, 1.2, '#4a2a3c'); o.alive = [-1, r() * 6]; var w = h * .9, b = h * .48; for (var i = 0; i < 4; i++) { var u = w * i / 4, v = w * (i + 1) / 4; o.quad([x - u, y + h - b, z, u], [x - v, y + h - b, z, v], [x - v, y + h, z, v], [x - u, y + h, z, u], i % 2 ? mix(f, th.ink, .1) : f); } o.alive = null; };

  /* ---- grandstands: striped foot, steps full of people, an awning in one colour. Beside the road where there is room, else a little further away ---- */
  var stand = k.stand = function (at, sd, w, roof, n, off) {
    if (!off) return stand(at, sd, w, roof, n, 150) || stand(at, sd, w, roof, n, 210) || stand(at, sd, w, roof, n, 280) || stand(at, sd, w, roof, n, 360);
    n = n || 5; var g = side(at * s, sd * off), fr = { x: g.x, z: g.z, a: sd > 0 ? g.a : g.a + Math.PI }, dp = n * 20, P = function (u, y, v) { return o.at(fr, u, y, v); };   /* v runs away from the road */
    for (var u = -w / 2; u <= w / 2; u += 40) for (var v = 0; v <= dp + 20; v += 30) { var q = P(u, 0, v); if (away(q[0], q[2]) < 100 || !k.dry(q[0], q[2]) || !free(q[0], q[2], 12) || sky0(q[0], q[2]) < 72 + n * 14) return false; }
    o.cast = true; o.box(fr, -w / 2, w / 2, 0, 26, 0, dp, '#f7e3bd'); for (var j = 0; j < n; j++) o.box(fr, -w / 2 + 4, w / 2 - 4, 26, 26 + (j + 1) * 14, j * 20 + 3, dp, j % 2 ? '#8a5a3a' : '#9c6a45', '#d9a066');
    var top = 26 + n * 14 + 34; o.quad(P(-w / 2 - 10, top - 10, -14), P(w / 2 + 10, top - 10, -14), P(w / 2 + 10, top + 12, dp + 8), P(-w / 2 - 10, top + 12, dp + 8), roof, P(0, 0, dp / 2)); o.cast = false;
    for (u = 0; u < w / 26 - .5; u++) o.box(fr, -w / 2 + 6 + u * 26, -w / 2 + 20 + u * 26, 0, 20, -1, 0, u % 2 ? '#c93a25' : '#a22d20'); o.box(fr, -w / 2 - 10, w / 2 + 10, top - 17, top - 9, -15, -13, '#fff2d6');
    for (u = -w / 2 - 10; u < w / 2 + 6; u += 20) o.tri(P(u, top - 17, -14.5), P(u + 10, top - 17, -14.5), P(u + 5, top - 27, -14.5), roof); [0, .33, .66, 1].forEach(function (t) { o.box(fr, -w / 2 + (w - 5) * t, -w / 2 + (w - 5) * t + 5, 26, top - 10, -2, 3, '#fff2d6'); });
    for (j = 0; j < n; j++) for (u = -w / 2 + 14; u < w / 2 - 10; u += 13) if (r() > .14) { q = P(u + r() * 4, 0, j * 20 + 14); person(q[0], 26 + (j + 1) * 14, q[2], 1); }
    [0, .33, .66, 1].forEach(function (t, j) { var q = P(-w / 2 + w * t, 0, dp); flag(q[0], top + 10, q[2], ['#e2452b', '#fff2d6', '#1f7f8c', '#f3b63f'][j], 40); }); for (u = -w / 2; u <= w / 2; u += 40) { q = P(u, 0, dp / 2); busy.push([q[0], q[2], dp / 2 + 34]); } if (window.FILM3) FILM3.crowd(o, fr, w, dp, top); return true;
  };
  k.pits = function (at, sd) {   /* pit boxes in the teams' colours */
    var g = side(at * s, sd * 150), fr = { x: g.x, z: g.z, a: sd > 0 ? g.a : g.a + Math.PI }, w = 62, n = 6, u0 = -n * w / 2, i, q; for (i = 0; i <= n; i++) for (var v = 0; v < 60; v += 45) { q = o.at(fr, u0 + i * w, 0, v); if (away(q[0], q[2]) < 100 || !k.dry(q[0], q[2]) || !free(q[0], q[2], 6) || sky0(q[0], q[2]) < 62) return false; }
    o.cast = true; o.box(fr, u0, -u0, 0, 60, 0, 46, '#fbeccb', '#d8b98a'); o.cast = false; for (i = 0; i < n; i++) { var f = COLS[i].hex, u = u0 + i * w; q = o.at(fr, u + 30, 0, 24); o.box(fr, u + 7, u + w - 7, 0, 38, -1, 0, '#3a2a4c'); o.box(fr, u + 3, u + w - 3, 41, 54, -2, 0, f); o.box(fr, u + 34, u + 47, 0, 15, -14, -4, f, '#fff2d6'); flag(q[0], 60, q[2], f, 30); q = o.at(fr, u + 18, 0, -12); person(q[0], 0, q[2], 1.2); busy.push([q[0], q[2], 60]); } return true;
  };
  /* straw where a car would leave the road, white rail along the start, people behind both */
  var row = k.row = function (a, b, off, gap, f) { for (var q = a * s; q < b * s; q += gap) { var g = side(q, off); if (away(g.x, g.z) > Math.abs(off) - 9 && k.dry(g.x, g.z) && free(g.x, g.z, -30) && lift3(tk, q) < 1) f(g, q); } };
  k.straw = function (a, b, sd) { row(a, b, 98 * sd, 29, function (g) { o.cast = true; o.box(g, -12, 12, 0, 15, -6, 6, '#dfa53c', '#ffd875'); o.cast = false; }); };
  k.folk = function (a, b, off, gap) { row(a, b, off, gap || 15, function (g) { if (r() > .3) { person(g.x + r() * 8, 0, g.z + r() * 8, 1.15); if (r() > .5) { var w = off + (off > 0 ? 15 : -15), h = { x: g.x - Math.sin(g.a) * (w - off), z: g.z + Math.cos(g.a) * (w - off) }; if (away(h.x, h.z) > 112 && k.dry(h.x, h.z)) person(h.x, 0, h.z, 1.15); } } }); };
  k.rail = function (a, b, off) { row(a, b, off, 24, function (g) { o.box(g, -1.5, 1.5, 0, 15, -1.5, 1.5, '#fff2d6'); o.box(g, -12, 12, 11, 14, -1, 1, '#fff2d6'); }); };
  k.raceday = function (most) {   /* the same race day on every circuit: stands at the line and at the corners, straw on the outside, people wherever there is a view */
    var N = tk.N, F = ['#e2452b', '#1f8b97', '#f3b63f'], n = 0, put = function (at, sd, w, m) { if (n < (most || 8) && (stand(at, sd, w, F[n % 3], m) || stand(at, -sd, w, F[n % 3], m))) n++; }, L = tk.list;
    put(-2.4, -1, 260, 5); put(-2.4, 1, 260, 5); if (!k.pits(5.5, 1)) k.pits(5.5, -1) || k.pits(9, 1) || k.pits(9, -1) || k.pits(N - 9, 1) || k.pits(N - 9, -1);
    L.forEach(function (c, i) { var out = R3.bend((c.idx + 1.5) * s) > 0 ? -1 : 1, nx = L[i + 1] ? L[i + 1].idx : N; if (!TRACKDEFS[tk.id].tunnel || !inSpan({ track: tk.id }, c.idx, 'tunnel')) { put(c.idx + 1.5, out, 220, 4); k.straw(c.idx - 2, Math.min(c.idx + 4, nx), out); k.folk(c.idx - 2, Math.min(c.idx + 4, nx), 120 * out); } if (nx - c.idx > 9) { put((c.idx + nx) / 2, -1, 200, 4); k.folk(c.idx + 5, nx - 3, i % 2 ? 108 : -108, 24); } });
    [-1, 1].forEach(function (d) { k.rail(-5, 4, 90 * d); k.folk(-5, 4, 108 * d, 13); });
  };

  /* ---- houses ---- */
  k.panes = function (fr, w, d, h, f, gap) { [-1, 1].forEach(function (e) { for (var u = -w / 2 + 9; u < w / 2 - 12; u += gap || 18) for (var y = 12; y < h - 12; y += 22) { var v = e * (d / 2 + .5), P = function (a, b) { return o.at(fr, a, b, v); }; o.quad(P(u, y), P(u + 9, y), P(u + 9, y + 11), P(u, y + 11), r() < (th.lit || .4) ? '#ffe08a' : mix(f, th.ink, .55), o.at(fr, 0, y, 0)); } }); };
  k.house = function (x, z, a, w, d, h, f, roof, kind) {   /* kind: '' a gable, 'flat' a terrace, 'awn' a striped awning over the door */
    var fr = { x: x, z: z, a: a }, P = function (u, y, v) { return o.at(fr, u, y, v); }, m = P(0, h / 2, 0), e = 7, rh = d * .42; o.cast = true; o.box(fr, -w / 2, w / 2, 0, h, -d / 2, d / 2, f, kind === 'flat' ? mix(f, th.sun, .3) : null);
    if (kind === 'flat') { o.box(fr, -w / 2, w / 2, h, h + 5, -d / 2, -d / 2 + 4, f); o.box(fr, -w / 2, w / 2, h, h + 5, d / 2 - 4, d / 2, f); if (r() > .5) o.box(fr, -w / 4, w / 5, h, h + 20, -d / 4, d / 3, f); }
    else { o.tri(P(-w / 2, h, -d / 2), P(-w / 2, h, d / 2), P(-w / 2, h + rh, 0), f, m); o.tri(P(w / 2, h, -d / 2), P(w / 2, h, d / 2), P(w / 2, h + rh, 0), f, m); [-1, 1].forEach(function (g) { o.quad(P(-w / 2 - e, h - 5, g * (d / 2 + e)), P(w / 2 + e, h - 5, g * (d / 2 + e)), P(w / 2 + e, h + rh + 2, 0), P(-w / 2 - e, h + rh + 2, 0), roof, m); }); if (r() > .4) o.box(fr, w * .18, w * .18 + 9, h, h + rh + 14, -14, -5, mix(roof, th.ink, .2)); }
    o.cast = false; k.panes(fr, w, d, h, f); if (kind === 'awn') for (var i = 0; i < 6; i++) o.quad(P(-w / 2 + i * w / 6, 24, d / 2), P(-w / 2 + (i + 1) * w / 6, 24, d / 2), P(-w / 2 + (i + 1) * w / 6, 17, d / 2 + 14), P(-w / 2 + i * w / 6, 17, d / 2 + 14), i % 2 ? '#fff2d6' : '#e2452b'); busy.push([x, z, Math.max(w, d) * .62]);
  };
  k.tower = function (x, z, w, h, f, roof) { o.cast = true; o.box({ x: x, z: z, a: .3 }, -w / 2, w / 2, 0, h, -w / 2, w / 2, f); o.cone(x, h, z, w * .85, w * 1.45, 4, roof); o.cast = false; o.box({ x: x, z: z, a: .3 }, -w * .2, w * .2, h - 34, h - 12, -w / 2 - .6, w / 2 + .6, mix(f, th.ink, .6)); o.box({ x: x, z: z, a: .3 }, -w / 2 - 2, w / 2 + 2, h - 44, h - 40, -w / 2 - 2, w / 2 + 2, mix(f, th.sun, .4)); busy.push([x, z, w * 1.2]); };
  k.lighthouse = function (x, z) { o.cast = true; for (var i = 0; i < 6; i++) o.cone(x, i * 30, z, 30 - i * 2.6, 30, 10, i % 2 ? '#fff2d6' : '#d8402a', 27.4 - i * 2.6); o.cone(x, 180, z, 21, 6, 10, '#2f2745', 21); o.cone(x, 186, z, 10, 20, 8, '#ffe08a', 10); o.cone(x, 206, z, 17, 18, 10, '#d8402a'); o.cast = false; };
  k.crane = function (x, z, a) { var fr = { x: x, z: z, a: a }, f = '#d8402a', g = '#ff7a4c'; o.cast = true; [-1, 1].forEach(function (u) { [-1, 1].forEach(function (v) { o.box(fr, u * 26 - 4, u * 26 + 4, 0, 92, v * 22 - 4, v * 22 + 4, f); }); }); o.box(fr, -32, 32, 92, 102, -28, 28, g); o.box(fr, -18, 18, 102, 130, -16, 16, '#fff2d6'); o.box(fr, -60, 150, 130, 139, -6, 6, f); o.box(fr, -6, 6, 139, 168, -5, 5, g); o.cast = false; o.box(fr, 126, 128, 74, 130, -1, 1, '#2f2745'); o.box(fr, 110, 144, 56, 74, -10, 10, '#c98a4a'); busy.push([x, z, 50]); };
  k.crates = function (x, z, a) { var F = ['#c98a4a', '#e2452b', '#1f7f8c', '#f3b63f', '#e0b06a'], fr = { x: x, z: z, a: a }; o.cast = true; for (var i = 0; i < 3; i++) o.box(fr, -44, 44, 0, 22, -36 + i * 25, -14 + i * 25, F[Math.floor(r() * 5)]); if (r() > .4 && sky0(x, z, 50) > 46) o.box(fr, -40, 44, 22, 44, -34, -12, F[Math.floor(r() * 5)]); o.cast = false; busy.push([x, z, 54]); };
  k.lamp = function (x, z) { o.box({ x: x, z: z, a: 0 }, -1.4, 1.4, 0, 56, -1.4, 1.4, '#2f2745'); o.ball(x, 60, z, 6, '#ffe9a8', 1, 6); };
  k.umbrella = function (x, z, f) { o.box({ x: x, z: z, a: 0 }, -1, 1, 0, 27, -1, 1, '#fff2d6'); for (var i = 0; i < 8; i++) { var a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; o.tri([x, 35, z], [x + Math.cos(a) * 20, 25, z + Math.sin(a) * 20], [x + Math.cos(b) * 20, 25, z + Math.sin(b) * 20], i % 2 ? '#fff6e0' : f, [x, 0, z]); } blot(x, z, 24, 18, 14); };
  k.plane = function (x, z, a, f) { var fr = { x: x, z: z, a: a }, P = function (u, y, v) { return o.at(fr, u, y, v); }; o.cast = true; o.box(fr, -44, 40, 11, 27, -7, 7, f); o.box(fr, -2, 18, 34, 37, -58, 58, mix(f, '#ffffff', .3)); o.box(fr, -4, 16, 10, 13, -52, 52, f); o.box(fr, -46, -34, 21, 24, -20, 20, f); o.cast = false; o.box(fr, -46, -32, 24, 44, -1.4, 1.4, '#fff2d6'); [-34, 34].forEach(function (v) { o.box(fr, 5, 8, 12, 35, v - 1, v + 1, '#2c3a5e'); }); o.box(fr, 40, 45, 15, 23, -4, 4, '#2c3a5e'); o.quad(P(46, 6, -2), P(46, 6, 2), P(46, 33, 2), P(46, 33, -2), '#fffaf0'); busy.push([x, z, 66]); };
  k.hangar = function (x, z, a) { var fr = { x: x, z: z, a: a }, n = 8, P = function (i, u, g) { var t = i / n * Math.PI; return o.at(fr, u, Math.sin(t) * 62 * g + 4, Math.cos(t) * 74 * g); }; o.cast = true; for (var i = 0; i < n; i++) { o.quad(P(i, -80, 1), P(i, 80, 1), P(i + 1, 80, 1), P(i + 1, -80, 1), i % 2 ? '#c93a25' : '#d8513a', [x, 0, z]); [-80, 80].forEach(function (u) { o.tri(P(i, u, 1), P(i + 1, u, 1), o.at(fr, u, 4, 0), '#fbeccb', [x, 20, z]); }); } o.cast = false; [-81, 81].forEach(function (u) { for (i = 0; i < n; i++) o.tri(P(i, u, .74), P(i + 1, u, .74), o.at(fr, u, 4, 0), '#2c3a5e', [x, 20, z]); }); busy.push([x, z, 104]); };
  k.mill = function (x, z, h) { o.cast = true; o.cone(x, 0, z, 26 * h, 96 * h, 8, '#f7e3bd', 17 * h); o.cone(x, 96 * h, z, 21 * h, 26 * h, 8, '#c93a25'); o.cast = false; o.box({ x: x, z: z, a: 0 }, -7, 7, 0, 24, -26 * h, 26 * h, '#7a3b2a'); k.mills.push([x, 92 * h, z, 62 * h]); busy.push([x, z, 70 * h]); };
  k.boat = function (x, z, a, w, f, big) {   /* a hull with a deck; sails, or a cabin and funnels */
    var fr = { x: x, z: z, a: a }, P = function (u, y, v) { return o.at(fr, u * w, SEA3 + y * w, v * w); }, m = P(0, 6, 0), L = big ? 120 : 34, B0 = big ? 24 : 10, H = big ? 24 : 9; [-1, 1].forEach(function (e) { o.quad(P(-L, 0, e * B0 * .8), P(L * .7, 0, e * B0 * .8), P(L * .8, H, e * B0), P(-L, H, e * B0), f, m); o.tri(P(L * .7, 0, e * B0 * .8), P(L * 1.1, H, 0), P(L * .8, H, e * B0), f, m); }); o.quad(P(-L, 0, -B0 * .8), P(-L, 0, B0 * .8), P(-L, H, B0), P(-L, H, -B0), f, m); o.quad(P(-L, H, -B0), P(L * .8, H, -B0), P(L * .8, H, B0), P(-L, H, B0), '#ffd89a', m); o.tri(P(L * .8, H, -B0), P(L * 1.1, H, 0), P(L * .8, H, B0), '#ffd89a', m);
    var q = { x: x, z: z, a: a }, bx = function (u0, u1, y0, y1, v, f) { o.box(q, u0 * w, u1 * w, SEA3 + y0 * w, SEA3 + y1 * w, -v * w, v * w, f); }; if (big) { bx(-80, 50, 24, 40, 18, '#fff6e0'); bx(-60, 26, 40, 54, 14, '#ffe7b8'); [-40, -14, 12].forEach(function (u) { bx(u - 6, u + 6, 54, 84, 6, '#e2452b'); bx(u - 6.5, u + 6.5, 76, 84, 6.5, '#2a2140'); }); } else { bx(0, 2, 9, 78, 1, '#4a2a1c'); o.tri(P(4, 14, 0), P(4, 76, 0), P(30, 14, 4), '#fffaf0'); o.tri(P(-2, 14, 0), P(-2, 66, 0), P(-26, 14, -4), r() > .5 ? '#e2452b' : '#fff2d6'); }
  };

  /* ---- trees and stones ---- */
  k.pine = function (x, z, h, f) { o.box({ x: x, z: z, a: 0 }, -3 * h, 3 * h, 0, 12 * h, -3 * h, 3 * h, '#6d4329'); [[23, 9, 32], [19, 28, 30], [13, 46, 30]].forEach(function (q) { o.cone(x, q[1] * h, z, q[0] * h, q[2] * h, 5, f); }); o.fall([x - 20 * h, 8, z - 12 * h], [x + 20 * h, 8, z + 12 * h], [x, 76 * h, z]); };
  var blot = function (x, z, y, a, b) { var t0 = Math.atan2(LIGHT3[2], LIGHT3[0]), c = Math.cos(t0), e = Math.sin(t0), X = x - LIGHT3[0] / LIGHT3[1] * y, Z = z - LIGHT3[2] / LIGHT3[1] * y; for (var i = 0; i < 9; i++) [null, i, i + 1].forEach(function (j) { var u = j == null ? 0 : Math.cos(j / 9 * 6.2832) * a, v = j == null ? 0 : Math.sin(j / 9 * 6.2832) * b; o.s.push(X + u * c - v * e, SHADE3Y, Z + u * e + v * c); }); };   /* a round shadow */
  k.leaf = function (x, z, h, f) { o.box({ x: x, z: z, a: 0 }, -3 * h, 3 * h, 0, 18 * h, -3 * h, 3 * h, '#7c4a2c'); o.ball(x, 34 * h, z, 21 * h, f, .95, 7); blot(x, z, 30 * h, 26 * h, 17 * h); };
  k.cypress = function (x, z, h, f) { o.cone(x, 4, z, 9 * h, 34 * h, 6, f, 11 * h); o.cone(x, 4 + 34 * h, z, 11 * h, 52 * h, 6, f); o.fall([x - 9 * h, 6, z - 6 * h], [x + 9 * h, 6, z + 6 * h], [x, 84 * h, z]); };
  k.palm = function (x, z, h) { var i, lx = 5 * h, tx = x + lx * 1.6; o.cone(x, 0, z, 4.4 * h, 34 * h, 5, '#a8683c', 3.2 * h); o.quad([x + 3 * h, 33 * h, z - 3 * h], [x - 3 * h, 33 * h, z + 3 * h], [tx - 2 * h, 66 * h, z + 2 * h], [tx + 2 * h, 66 * h, z - 2 * h], '#a8683c'); o.quad([x - 3 * h, 33 * h, z - 3 * h], [x + 3 * h, 33 * h, z + 3 * h], [tx + 2 * h, 66 * h, z + 2 * h], [tx - 2 * h, 66 * h, z - 2 * h], '#c98a4a'); for (i = 0; i < 8; i++) { var a = i / 8 * 6.2832 + x, c = Math.cos(a), e = Math.sin(a), f = i % 2 ? th.leaf : th.leafL, w = 7 * h, A = [tx, 68 * h, z], M1 = [tx + c * 18 * h - e * w, 73 * h, z + e * 18 * h + c * w], M2 = [tx + c * 18 * h + e * w, 73 * h, z + e * 18 * h - c * w], E = [tx + c * 38 * h, 56 * h, z + e * 38 * h]; o.tri(A, M1, M2, f); o.tri(M1, E, M2, f); } blot(x, z, 64 * h, 30 * h, 22 * h); };
  k.cactus = function (x, z, h) { var f = '#4f9a62', fr = { x: x, z: z, a: r() * 3 }; o.cast = true; o.cone(x, 0, z, 6 * h, 58 * h, 6, f, 5.4 * h); o.cone(x, 58 * h, z, 5.4 * h, 5 * h, 6, f); [[-1, 22, 20], [1, 30, 16]].forEach(function (q) { o.box(fr, q[0] > 0 ? 4 * h : -17 * h, q[0] > 0 ? 17 * h : -4 * h, q[1] * h, (q[1] + 6) * h, -3 * h, 3 * h, f); o.box(fr, q[0] * 14 * h - 3 * h, q[0] * 14 * h + 3 * h, q[1] * h, (q[1] + q[2]) * h, -3 * h, 3 * h, f); }); o.cast = false; };
  k.rock = function (x, z, w, h, f) { var n = 6, a, b, i, R = [], T0 = []; for (i = 0; i < n; i++) { a = i / n * 6.2832 + x; b = .75 + r() * .4; R.push([x + Math.cos(a) * w * b, 0, z + Math.sin(a) * w * b]); T0.push([x + Math.cos(a) * w * b * .55, h * (.7 + r() * .3), z + Math.sin(a) * w * b * .55]); } o.cast = true; for (i = 0; i < n; i++) { a = (i + 1) % n; o.quad(R[i], R[a], T0[a], T0[i], f, [x, 0, z]); o.tri(T0[i], T0[a], [x, h, z], f, [x, 0, z]); } o.cast = false; };
  k.bush = function (x, z, h, f) { o.ball(x, 5 * h, z, 10 * h, f, .8, 5); };

  /* ---- what stands far away ---- */
  k.hills = function (n, R0, F, w, flat, skip) { for (var i = 0; i < n; i++) { var a = i / n * 6.283 + r() * .2, R = R0 + r() * 700; if (skip && skip(a)) continue; o.ball(1000 + Math.cos(a) * R, -40, 600 + Math.sin(a) * R * .9, w + r() * w * .5, F[i % F.length], flat + r() * flat * .5, 11); } };
  k.peaks = function (n, R0, hi, F, snow, skip) {
    for (var i = 0; i < n; i++) {
      var a = i / n * 6.283 + r() * .12, R = R0 + (i % 2) * R0 * .2 + r() * 400; if (skip && skip(a)) continue; var h = hi + r() * hi, w = h * (.95 + r() * .3), c = 7, mx = 1000 + Math.cos(a) * R, mz = 600 + Math.sin(a) * R, f = F[i % F.length], pk = [mx + (r() - .5) * 90, h, mz + (r() - .5) * 90], ring = [], cap = [], m = [mx, 0, mz];
      for (var j = 0; j < c; j++) { var t = j / c * 6.283 + i, q = w * (.85 + r() * .3), e = .3 + (j % 2) * .16; ring.push([mx + Math.cos(t) * q, -60, mz + Math.sin(t) * q]); cap.push([pk[0] + (ring[j][0] - pk[0]) * e, h - (h + 60) * e, pk[2] + (ring[j][2] - pk[2]) * e]); }
      for (j = 0; j < c; j++) { t = (j + 1) % c; o.quad(ring[j], ring[t], cap[t], cap[j], f, m); o.tri(cap[j], cap[t], pk, snow || f, m); }
    }
  };
  k.mesa = function (x, z, w, h, F) { var n = 9, y = 0, q = 1; F.forEach(function (f, i) { var y1 = h * (i + 1) / F.length, q1 = q * (i % 2 ? .97 : .84); for (var j = 0; j < n; j++) { var P = function (j, g, y) { var t = (j % n) / n * 6.2832 + x, b = .82 + .3 * Math.abs(Math.sin((j % n) * 2.3 + x)); return [x + Math.cos(t) * w * b * g, y, z + Math.sin(t) * w * b * g]; }; o.quad(P(j, q, y), P(j + 1, q, y), P(j + 1, q1, y1), P(j, q1, y1), f, [x, 0, z]); if (i === F.length - 1) o.tri(P(j, q1, y1), P(j + 1, q1, y1), [x, y1 + 2, z], f, [x, 0, z]); } y = y1; q = q1; }); };
  k.skyline = function (z, x0, x1, F) { for (var x = x0; x < x1; x += 130) { var h = 120 + r() * 330, f = F[Math.floor(r() * F.length)]; o.box({ x: x, z: z + r() * 200, a: 0 }, 0, 118, SEA3, h, 0, 90, f); if (r() > .7) o.box({ x: x, z: z + 40, a: 0 }, 40, 64, h, h + 90, 0, 20, f); } };
}

/* the sky: bands of colour from the haze up, a low sun, long flat clouds. Drawn first, without haze */
function sky3(o, S) {
  var R = 8200, A = [-8, 2, 7, 14, 23, 38, 90], Q = S.sky, n = 28, i, j, a, b, k, P = function (az, el, rr) { var e = el / 57.2958; return [1000 + Math.cos(az) * Math.cos(e) * (rr || R), Math.sin(e) * (rr || R), 600 + Math.sin(az) * Math.cos(e) * (rr || R)]; };
  for (j = 0; j < A.length - 1; j++) for (k = 0; k < 4; k++) { a = A[j] + (A[j + 1] - A[j]) * k / 4; b = A[j] + (A[j + 1] - A[j]) * (k + 1) / 4; var f = mix(Q[j], Q[j + 1], (k + .5) / 4); for (i = 0; i < n; i++) o.quad(P(i / n * 6.2832, a), P((i + 1) / n * 6.2832, a), P((i + 1) / n * 6.2832, b), P(i / n * 6.2832, b), f); }
  var blob = function (az, el, w, h, f, rr) { for (var i = 0; i < 18; i++) { var t = i / 18 * 6.2832, u = (i + 1) / 18 * 6.2832; o.tri(P(az, el, rr), P(az + Math.cos(t) * w / 57.3, el + Math.sin(t) * h, rr), P(az + Math.cos(u) * w / 57.3, el + Math.sin(u) * h, rr), f); } }, sun = Math.atan2(LIGHT3[2], LIGHT3[0]);
  if (S.disc) { blob(sun, 15, 9, 9, S.disc[0], 8100); blob(sun, 15, 6, 6, S.disc[1], 8080); blob(sun, 15, 3.6, 3.6, '#fffdf0', 8060); }
  var r = rng(8), w = S.big || 1; for (i = 0; i < 13; i++) { a = i / 13 * 6.283 + r() * .3; b = 13 + r() * 13; k = (.7 + r() * .8) * w; [[S.cloud[0], -.7, 7900], [S.cloud[1], 0, 7880]].forEach(function (c) { [[0, 0, 9, 1], [-4, 1, 4, 1.2], [2, 1.4, 5, 1.7], [6, .6, 4, 1]].forEach(function (e) { blob(a + e[0] * k / 57.3, b + e[1] * k + c[1] * k, e[2] * k, e[3] * k, c[0], c[2] - e[1]); }); }); }
}
