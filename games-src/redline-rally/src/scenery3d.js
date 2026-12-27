/* The place around the road in three dimensions, for ?look=3d (road3d.js loads it with three.js, never without).
   Everything is one pile of flat faces in the inks of world.js: a face towards the sun glows, one that turns away takes the ink, all baked once.
   Shadows are the same faces laid flat along the light, in one ink. World: x and z are the track's x and y, y is up. */
var LIGHT3 = (function () { var v = [1.05, 1, -.88], n = Math.hypot(v[0], v[1], v[2]); return v.map(function (k) { return k / n; }); })();   /* the sun of world.js, a little lower: evening */
function Pile3(th) {   /* a growing heap of triangles with colours; o.cast = also lay their shadow */
  var o = this, lin = {}; o.p = []; o.c = []; o.w = []; o.s = []; o.cast = false;
  var rgb = function (hex) { if (!lin[hex]) { var k = new THREE.Color(hex); lin[hex] = [k.r, k.g, k.b]; } return lin[hex]; };
  var shade = function (f, s) { s = Math.round(s * 7) / 7; return s > 0 ? mix(f, th.sun, .36 * s) : mix(f, th.ink, .1 - .34 * s); };
  o.tri = function (a, b, c, f, mid) {   /* mid = a point inside the body: the face looks away from it; none = flat paint, no light */
    var k = f, both = false, u, v, n, l, t; {
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; l = Math.hypot(n[0], n[1], n[2]) || 1;
      if (!mid) { if (Math.abs(n[1]) < l * .5) both = true; else if (n[1] < 0) { t = b; b = c; c = t; } }   /* paint on the ground looks up, a cloth has two sides */
      else if (n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0) { l = -l; t = b; b = c; c = t; }
      if (mid) k = shade(f, (n[0] * LIGHT3[0] + n[1] * LIGHT3[1] + n[2] * LIGHT3[2]) / l);
    }
    var q = rgb(k); (both ? [a, b, c, a, c, b] : [a, b, c]).forEach(function (z) { o.p.push(z[0], z[1], z[2]); o.c.push(q[0], q[1], q[2]); if (o.alive) o.w.push(o.alive[0] < 0 ? -z[3] : o.alive[0], o.alive[1]); }); if (o.cast) o.fall(a, b, c);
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
  o.tiles = function (size) {   /* the same heap cut into squares of land, so that only what the camera sees is drawn */
    var B = {}; for (var i = 0; i < o.p.length; i += 9) { var k = Math.round((o.p[i] + o.p[i + 3] + o.p[i + 6]) / 3 / size) + ',' + Math.round((o.p[i + 2] + o.p[i + 5] + o.p[i + 8]) / 3 / size); (B[k] = B[k] || []).push(i); }
    return Object.keys(B).map(function (k) { var g = new THREE.BufferGeometry(), m = B[k].length * 9, P = new Float32Array(m), C = new Float32Array(m), W = o.w.length ? new Float32Array(m / 9 * 6) : null, j = 0; B[k].forEach(function (i) { for (var q = 0; q < 9; q++) { P[j * 9 + q] = o.p[i + q]; C[j * 9 + q] = o.c[i + q]; } if (W) for (q = 0; q < 6; q++) W[j * 6 + q] = o.w[i / 9 * 6 + q]; j++; }); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (W) g.setAttribute('aw', new THREE.BufferAttribute(W, 2)); return g; });
  };
  o.shadow = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.s, 3)); return g; };
}
var SHADE3Y = 2.6;

/* the whole place. o = pile of still things, live = pile of what waves and jumps; returns nothing, both are filled */
function land3(o, live, tk, th, signs, sky0) {   /* sky0(x, z, radius) = how high anything may stand there without hiding the road from the camera */
  var r = rng(33), s = tk.seg, D = tk.dense, busy = signs.map(function (q) { return [q.x, q.z, 62]; }), i, x, z;
  var away = function (x, z) { var m = 1e9; for (var i = 0; i < D.length; i += 2) m = Math.min(m, Math.hypot(D[i][0] - x, D[i][1] - z)); return m; };
  var free = function (x, z, pad) { return !busy.some(function (b) { return Math.hypot(b[0] - x, b[1] - z) < b[2] + (pad || 0); }); };
  var side = function (arc, off) { var q = tk.at(arc); return { x: q.x - Math.sin(q.a) * off, z: q.y + Math.cos(q.a) * off, a: q.a }; };

  /* ground: meadow, light and dark patches, flowers, two tarns with sand round them */
  o.disc(1000, -1, 600, 7600, 7600, '#8fbb5e', 0, 30); o.disc(1000, -.6, 600, 1700, 1250, '#9cc25a', 0, 40);
  for (i = 0; i < 90; i++) { x = -700 + r() * 3400; z = -600 + r() * 2400; o.disc(x, -.3 + i * .002, z, 60 + r() * 130, 30 + r() * 60, r() > .5 ? '#a9cb62' : '#86b356', r() * 3, 12); }
  [[640, 760, 0, 0], [930, 545, 70, 34], [1500, 545, 80, 46]].forEach(function (q) { if (!q[2] || away(q[0], q[1]) < 90 + q[2]) return; busy.push([q[0], q[1], q[2] + 30]); o.disc(q[0], .1, q[1], q[2] + 14, q[3] + 12, '#e6d9a0'); o.disc(q[0], .3, q[1], q[2], q[3], '#2f93ad'); o.disc(q[0] + 10, .5, q[1] - 6, q[2] * .6, q[3] * .5, '#5fb6cc'); });
  for (i = 0; i < 520; i++) { x = -300 + r() * 2600; z = -300 + r() * 1800; if (away(x, z) > 96) o.disc(x, .6, z, 3.6, 3.6, ['#ffffff', '#f3b63f', '#e58ab0'][i % 3], 0, 5); }

  /* people: a coat and a head; they jump when there is something to cheer */
  var person = function (x, y, z, k) { live.alive = [1, r() * 6.3]; var f = CROWD[Math.floor(r() * CROWD.length)], m = [x, y + 6 * k, z]; live.cone(x, y, z, 5 * k, 12 * k, 5, f, 3.6 * k); live.ball(x, y + 16 * k, z, 3.7 * k, SKIN[Math.floor(r() * 4)], 1.1, 5); live.alive = null; };
  var flag = function (x, y, z, f, h) { o.box({ x: x, z: z, a: 0 }, -1.2, 1.2, y, y + h, -1.2, 1.2, '#4a2a3c'); live.alive = [-1, r() * 6]; var w = h * .9, b = h * .48; for (var i = 0; i < 4; i++) { var u = w * i / 4, v = w * (i + 1) / 4; live.quad([x - u, y + h - b, z, u], [x - v, y + h - b, z, v], [x - v, y + h, z, v], [x - u, y + h, z, u], i % 2 ? mix(f, th.ink, .1) : f); } live.alive = null; };

  /* grandstands: striped foot, steps full of people, an awning in one colour */
  var stand = function (at, sd, w, roof, n, off) {   /* beside the road where there is room, else a little further away */
    if (!off) return stand(at, sd, w, roof, n, 150) || stand(at, sd, w, roof, n, 210) || stand(at, sd, w, roof, n, 280) || stand(at, sd, w, roof, n, 360);
    n = n || 5; var g = side(at * s, sd * off), fr = { x: g.x, z: g.z, a: sd > 0 ? g.a : g.a + Math.PI }, dp = n * 20, P = function (u, y, v) { return o.at(fr, u, y, v); };   /* v runs away from the road */
    for (var u = -w / 2; u <= w / 2; u += 40) for (var v = 0; v <= dp + 20; v += 30) { var q = P(u, 0, v); if (away(q[0], q[2]) < 100 || !free(q[0], q[2], 12) || sky0(q[0], q[2]) < 72 + n * 14) return false; }
    o.cast = true; o.box(fr, -w / 2, w / 2, 0, 26, 0, dp, '#f7e3bd'); for (var k = 0; k < n; k++) o.box(fr, -w / 2 + 4, w / 2 - 4, 26, 26 + (k + 1) * 14, k * 20 + 3, dp, k % 2 ? '#8a5a3a' : '#9c6a45', '#d9a066');
    var top = 26 + n * 14 + 34; o.quad(P(-w / 2 - 10, top - 10, -14), P(w / 2 + 10, top - 10, -14), P(w / 2 + 10, top + 12, dp + 8), P(-w / 2 - 10, top + 12, dp + 8), roof, P(0, 0, dp / 2)); o.cast = false;
    for (u = 0; u < w / 26 - .5; u++) o.box(fr, -w / 2 + 6 + u * 26, -w / 2 + 20 + u * 26, 0, 20, -1, 0, u % 2 ? '#c93a25' : '#a22d20'); o.box(fr, -w / 2 - 10, w / 2 + 10, top - 17, top - 9, -15, -13, '#fff2d6');
    for (u = -w / 2 - 10; u < w / 2 + 6; u += 20) o.tri(P(u, top - 17, -14.5), P(u + 10, top - 17, -14.5), P(u + 5, top - 27, -14.5), roof); [0, .33, .66, 1].forEach(function (t) { o.box(fr, -w / 2 + (w - 5) * t, -w / 2 + (w - 5) * t + 5, 26, top - 10, -2, 3, '#fff2d6'); });
    for (k = 0; k < n; k++) for (u = -w / 2 + 14; u < w / 2 - 10; u += 13) if (r() > .14) { q = P(u + r() * 4, 0, k * 20 + 14); person(q[0], 26 + (k + 1) * 14, q[2], 1); }
    [0, .33, .66, 1].forEach(function (t, k) { var q = P(-w / 2 + w * t, 0, dp); flag(q[0], top + 10, q[2], ['#e2452b', '#fff2d6', '#1f7f8c', '#f3b63f'][k], 40); }); for (u = -w / 2; u <= w / 2; u += 40) { q = P(u, 0, dp / 2); busy.push([q[0], q[2], dp / 2 + 34]); } return true;
  };
  stand(2.2, -1, 280, '#e2452b'); stand(5.4, -1, 170, '#1f8b97', 4); stand(-3.4, -1, 260, '#f3b63f'); stand(8.5, -1, 200, '#f3b63f', 4); stand(11.6, -1, 240, '#1f8b97'); stand(17.2, -1, 200, '#e2452b', 4); stand(31.5, -1, 240, '#e2452b'); stand(35.6, -1, 200, '#f3b63f', 4); stand(47, 1, 240, '#1f8b97'); stand(56, -1, 220, '#e2452b'); stand(60, -1, 220, '#1f8b97', 4);

  /* pit boxes in the teams' colours */
  (function () { var g = side(22.4 * s, -150), fr = { x: g.x, z: g.z, a: g.a + Math.PI }, w = 62, n = 6, u0 = -n * w / 2; o.cast = true; o.box(fr, u0, -u0, 0, 60, 0, 46, '#fbeccb', '#d8b98a'); o.cast = false; for (var i = 0; i < n; i++) { var f = COLS[i].hex, u = u0 + i * w, q = o.at(fr, u + 30, 0, 24); o.box(fr, u + 7, u + w - 7, 0, 38, -1, 0, '#3a2a4c'); o.box(fr, u + 3, u + w - 3, 41, 54, -2, 0, f); o.box(fr, u + 34, u + 47, 0, 15, -14, -4, f, '#fff2d6'); flag(q[0], 60, q[2], f, 30); q = o.at(fr, u + 18, 0, -12); person(q[0], 0, q[2], 1.2); busy.push([q[0], q[2], 60]); } })();

  /* straw where a car would leave the road, white rail along the start, people behind both */
  var row = function (a, b, off, gap, f) { for (var q = a * s; q < b * s; q += gap) { var g = side(q, off); if (away(g.x, g.z) > Math.abs(off) - 9 && free(g.x, g.z, -30)) f(g, q); } }, bale = function (g) { o.cast = true; o.box(g, -12, 12, 0, 15, -6, 6, '#dfa53c', '#ffd875'); o.cast = false; }, folk = function (a, b, off, gap) { row(a, b, off, gap || 15, function (g) { if (r() > .3) { person(g.x + r() * 8, 0, g.z + r() * 8, 1.15); if (r() > .5) { var k = off + (off > 0 ? 15 : -15), h = side(tk.L * 0 + 0, 0); h = { x: g.x - Math.sin(g.a) * (k - off), z: g.z + Math.cos(g.a) * (k - off) }; if (away(h.x, h.z) > 112) person(h.x, 0, h.z, 1.15); } } }); };
  [[8, 14, -1], [26, 34, -1], [44, 51, 1], [54, 60, -1], [62, 66, -1]].forEach(function (q) { row(q[0], q[1], 98 * q[2], 29, bale); folk(q[0], q[1], 120 * q[2]); }); folk(1, 9, 106); folk(15, 25, -108, 24); folk(36, 44, 108, 22); folk(51, 54, 108, 20);
  row(.5, 8, 90, 24, function (g) { o.box(g, -1.5, 1.5, 0, 15, -1.5, 1.5, '#fff2d6'); o.box(g, -12, 12, 11, 14, -1, 1, '#fff2d6'); });

  /* chalets with wide roofs, a chapel */
  var W = ['#a8683c', '#8a4f2e', '#c98a52', '#fbeccb'], RF = ['#7a3b2a', '#c93a25', '#5d6478'], house = function (x, z, a, w, d, h, f, roof) {
    var fr = { x: x, z: z, a: a }, P = function (u, y, v) { return o.at(fr, u, y, v); }, m = P(0, h / 2, 0), e = 7, rh = d * .42; o.cast = true; o.box(fr, -w / 2, w / 2, 0, h, -d / 2, d / 2, f); o.tri(P(-w / 2, h, -d / 2), P(-w / 2, h, d / 2), P(-w / 2, h + rh, 0), f, m); o.tri(P(w / 2, h, -d / 2), P(w / 2, h, d / 2), P(w / 2, h + rh, 0), f, m);
    [-1, 1].forEach(function (k) { o.quad(P(-w / 2 - e, h - 5, k * (d / 2 + e)), P(w / 2 + e, h - 5, k * (d / 2 + e)), P(w / 2 + e, h + rh + 2, 0), P(-w / 2 - e, h + rh + 2, 0), roof, m); }); o.box(fr, w * .18, w * .18 + 9, h, h + rh + 14, -14, -5, mix(roof, th.ink, .2)); o.cast = false;
    [-1, 1].forEach(function (k) { for (var u = -w / 2 + 9; u < w / 2 - 12; u += 18) for (var y = 12; y < h - 12; y += 22) o.box(fr, u, u + 9, y, y + 11, k * (d / 2 + .6) - .2, k * (d / 2 + .6) + .2, r() > .55 ? '#ffe08a' : mix(f, th.ink, .55)); }); busy.push([x, z, Math.max(w, d) * .75]);
  };
  [[120, 330], [-60, 420], [-30, 640], [40, 1010], [-120, 880], [250, 1230], [620, 1260], [1240, 1300], [1650, 1260], [1990, 1080], [2060, 860], [2000, 640], [2080, 420], [1960, 250], [2120, 180], [420, -90], [250, 40], [960, -110], [1820, -40], [700, 860], [610, 880], [1520, 860], [1450, 330], [1560, 430]].forEach(function (q, k) { if (away(q[0], q[1]) > 142 && free(q[0], q[1], 50) && sky0(q[0], q[1], 50) > 85) house(q[0], q[1], r() * 3, 62 + r() * 22, 48 + r() * 10, 36 + r() * 18, W[k % 4], RF[k % 3]); });
  if (away(1580, 520) > 110 && free(1580, 520, 20) && sky0(1580, 520, 20) > 130) { o.cast = true; o.box({ x: 1580, z: 520, a: .3 }, -15, 15, 0, 84, -15, 15, '#fff6e0'); o.cone(1580, 84, 520, 25, 44, 4, '#5d6478'); o.cast = false; busy.push([1580, 520, 46]); }

  /* woods: thick outside, thin and low between the legs, so that no tree hides the road ahead */
  var pine = function (x, z, k, f) { o.box({ x: x, z: z, a: 0 }, -3 * k, 3 * k, 0, 12 * k, -3 * k, 3 * k, '#6d4329'); [[23, 9, 32], [19, 28, 30], [13, 46, 30]].forEach(function (q) { o.cone(x, q[1] * k, z, q[0] * k, q[2] * k, 6, f); }); o.fall([x - 20 * k, 8, z - 20 * k * .6], [x + 20 * k, 8, z + 20 * k * .6], [x, 76 * k, z]); };
  var leaf = function (x, z, k, f) { o.box({ x: x, z: z, a: 0 }, -3 * k, 3 * k, 0, 18 * k, -3 * k, 3 * k, '#7c4a2c'); o.ball(x, 34 * k, z, 21 * k, f, .95, 7); o.disc(x - LIGHT3[0] / LIGHT3[1] * 30 * k, SHADE3Y - .2, z - LIGHT3[2] / LIGHT3[1] * 30 * k, 26 * k, 17 * k, '#648d63', Math.atan2(LIGHT3[2], LIGHT3[0]), 9); };
  for (x = -900; x < 2900; x += 84) for (z = -900; z < 2050; z += 84) {
    var X = x + r() * 64, Z = z + r() * 64, d = away(X, Z), out = X < 60 || X > 1940 || Z < 40 || Z > 1160; if (d < 108 || !free(X, Z, 14) || r() > (out ? d > 700 ? .5 : .8 : .52)) continue;
    var k = (.72 + r() * .45) * (d < 200 ? .72 : d < 340 ? .95 : 1.35); var up = sky0(X, Z, 20 * k) / 84; if (up < k) { if (up < .4) continue; k = up; } if (r() > .88) leaf(X, Z, k, r() > .4 ? '#c9a83e' : '#d58a3a'); else pine(X, Z, k, r() > .5 ? th.leaf : '#3b8a62');
  }

  /* hills behind the woods, then the mountains with the evening on their snow */
  for (i = 0; i < 26; i++) { var a = i / 26 * 6.283 + r() * .2, R = 2500 + r() * 700; o.ball(1000 + Math.cos(a) * R, -40, 600 + Math.sin(a) * R * .9, 520 + r() * 260, ['#6fa85f', '#5f9a66', '#7fb05c'][i % 3], .28 + r() * .14, 11); }
  for (i = 0; i < 30; i++) {
    a = i / 30 * 6.283 + r() * .12; R = 4300 + (i % 2) * 900 + r() * 400; var h = 620 + r() * 620, w = h * (.95 + r() * .3), n = 7, mx = 1000 + Math.cos(a) * R, mz = 600 + Math.sin(a) * R, f = ['#8fa9c4', '#a7b2bf', '#9cb4cc', '#b2bcc6'][i % 4], pk = [mx + (r() - .5) * 90, h, mz + (r() - .5) * 90], ring = [], cap = [], m = [mx, 0, mz];
    for (var j = 0; j < n; j++) { var t = j / n * 6.283 + i, q = w * (.85 + r() * .3), e = .3 + (j % 2) * .16; ring.push([mx + Math.cos(t) * q, -60, mz + Math.sin(t) * q]); cap.push([pk[0] + (ring[j][0] - pk[0]) * e, h - (h + 60) * e, pk[2] + (ring[j][2] - pk[2]) * e]); }
    for (j = 0; j < n; j++) { t = (j + 1) % n; o.quad(ring[j], ring[t], cap[t], cap[j], f, m); o.tri(cap[j], cap[t], pk, '#f4f3ee', m); }
  }
}

/* the sky: bands of colour from the haze up, a low sun, long flat clouds. Drawn first, without haze */
function sky3(o) {
  var R = 8200, B = [[-8, '#ffe9bd'], [2, '#ffe9bd'], [7, '#fbdcae'], [14, '#e6dcc0'], [23, '#b6dbe0'], [38, '#83c0db'], [90, '#5aa6cd']], n = 28, i, j, P = function (az, el, rr) { var e = el / 57.2958; return [1000 + Math.cos(az) * Math.cos(e) * (rr || R), Math.sin(e) * (rr || R), 600 + Math.sin(az) * Math.cos(e) * (rr || R)]; };
  for (j = 0; j < B.length - 1; j++) for (var k = 0; k < 4; k++) { var a = B[j][0] + (B[j + 1][0] - B[j][0]) * k / 4, b = B[j][0] + (B[j + 1][0] - B[j][0]) * (k + 1) / 4, f = mix(B[j][1], B[j + 1][1], (k + .5) / 4); for (i = 0; i < n; i++) o.quad(P(i / n * 6.2832, a), P((i + 1) / n * 6.2832, a), P((i + 1) / n * 6.2832, b), P(i / n * 6.2832, b), f); }
  var blob = function (az, el, w, h, f, rr) { for (var i = 0; i < 18; i++) { var t = i / 18 * 6.2832, u = (i + 1) / 18 * 6.2832; o.tri(P(az, el, rr), P(az + Math.cos(t) * w / 57.3, el + Math.sin(t) * h, rr), P(az + Math.cos(u) * w / 57.3, el + Math.sin(u) * h, rr), f); } }, sun = Math.atan2(LIGHT3[2], LIGHT3[0]);
  blob(sun, 15, 9, 9, '#fdeac4', 8100); blob(sun, 15, 6, 6, '#fff3d6', 8080); blob(sun, 15, 3.6, 3.6, '#fffdf0', 8060);
  var r = rng(8); for (i = 0; i < 13; i++) { a = i / 13 * 6.283 + r() * .3; b = 13 + r() * 13; k = .7 + r() * .8; [['#f3c9a0', -.7, 7900], ['#fff6e4', 0, 7880]].forEach(function (c) { [[0, 0, 9, 1], [-4, 1, 4, 1.2], [2, 1.4, 5, 1.7], [6, .6, 4, 1]].forEach(function (e) { blob(a + e[0] * k / 57.3, b + e[1] * k + c[1] * k, e[2] * k, e[3] * k, c[0], c[2] - e[1]); }); }); }
}
