/* Clockwork Cadets by night: parts, pictures by code, the town round the yard. Drawing only. Uses window.CCN (night-glsl.js) and THREE. */
(function (N) { 'use strict';
  var T3 = THREE, V3 = T3.Vector3, HP = Math.PI / 2;
  var rnd = N.rnd = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  N.EC = { R: '#ff4a22', G: '#35e06a', Y: '#ffc21f', B: '#2f8dff' };   /* the four signs as light */
  N.lin = function (c, k) { c = new T3.Color(c); return [c.r * (k || 1), c.g * (k || 1), c.b * (k || 1)]; };

  /* a heap of parts that becomes one mesh. skin(kind, rough, metal, wear): 0 worn metal or paint, 1 wall (metal 1 = brick), 2 window (rough = share lit, metal = strength), 3 slates, 4 glows (rough = strength), 5 lit sign */
  N.Heap = function () {
    var o = this, P = [], Q = [], C = [], M = [], U = [], B = [], sk = [0, .4, 0, .3], bone = 0, c = new T3.Color(), m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler(), base = null;
    o.skin = function (a, b, d, w) { sk = [a, b, d, w]; return o; }; o.paint = function (w, r) { return o.skin(0, r || .38, 0, w === undefined ? .3 : w); }; o.brass = function (w) { return o.skin(0, .26, 1, w === undefined ? .22 : w); }; o.iron = function (w) { return o.skin(0, .42, 1, w === undefined ? .3 : w); }; o.glow = function (k) { return o.skin(4, k, 0, 0); };
    o.bone = function (b) { bone = b; return o; }; o.at = function (x, y, z, ry) { base = new T3.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z); return o; }; o.home = function () { base = null; return o; };
    o.add = function (g, col, x, y, z, rx, ry, rz, sx, sy, sz, uv, edge) {
      var gi = g.index ? g.toNonIndexed() : g; e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); m.compose(new V3(x || 0, y || 0, z || 0), q, new V3(sx || 1, sy || sx || 1, sz || sx || 1)); if (base) m.premultiply(base); gi.applyMatrix4(m);
      var p = gi.attributes.position.array, n = gi.attributes.normal.array, w = edge && gi.attributes.edge; c.set(col); for (var i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); Q.push(n[i], n[i + 1], n[i + 2]); C.push(c.r, c.g, c.b); M.push(sk[0], sk[1], sk[2], sk[3] + (w ? w.array[i / 3] * edge : 0)); B.push(bone); if (uv) U.push(uv[i / 3 * 2], uv[i / 3 * 2 + 1]); else U.push(0, 0); }
      gi.dispose(); g.dispose(); return o; };
    o.box = function (col, x, y, z, w, h, d, r, rx, ry, rz) {   /* rounded edges catch the light; the edges carry more wear */
      r = Math.min(r === undefined ? .02 : r, w * .49, h * .49, d * .49); if (o.rough && r < .029) return o.slab(col, x, y, z, w, h, d, rx, ry, rz); var sg = o.rough ? 3 : 5, g = new T3.BoxGeometry(2, 2, 2, sg, sg, sg).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], E = new Float32Array(p.count), K = o.rough ? [-1, 0, 0, 1] : [-1, -.45, 0, 0, .45, 1], a = [0, 0, 0], b = [0, 0, 0];
      for (var i = 0; i < p.count; i++) { a[0] = p.getX(i); a[1] = p.getY(i); a[2] = p.getZ(i); var l = 0; for (var k = 0; k < 3; k++) { var s = Math.round((a[k] + 1) * sg / 2), inn = (H[k] - r) * (s <= sg / 2 ? -1 : 1), off = K[s]; b[k] = off; a[k] = inn; l += off * off; } l = Math.sqrt(l) || 1; E[i] = Math.abs(b[0]) + Math.abs(b[1]) + Math.abs(b[2]) > 1.2 ? 1 : 0; p.setXYZ(i, a[0] + b[0] / l * r, a[1] + b[1] / l * r, a[2] + b[2] / l * r); n.setXYZ(i, b[0] / l, b[1] / l, b[2] / l); }
      g.setAttribute('edge', new T3.BufferAttribute(E, 1)); return o.add(g, col, x, y, z, rx, ry, rz, 1, 1, 1, null, .16); };
    o.slab = function (col, x, y, z, w, h, d, rx, ry, rz) { return o.add(new T3.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); };
    o.ball = function (col, x, y, z, a, b, d, seg, rx, ry, rz) { return o.add(new T3.SphereGeometry(1, seg || 16, Math.round((seg || 16) * .65)), col, x, y, z, rx, ry, rz, a, b || a, d || a); };
    o.rod = function (col, x, y, z, r0, r1, h, rx, ry, rz, seg) { return o.add(new T3.CylinderGeometry(r0, r1, h, seg || 14), col, x, y, z, rx, ry, rz); };
    o.ring = function (col, x, y, z, r, t, rx, ry, rz, seg) { return o.add(new T3.TorusGeometry(r, t, o.rough ? 5 : 8, seg || 22), col, x, y, z, rx, ry, rz); };
    o.lathe = function (col, x, y, z, pts, seg, rx, ry, rz, sx, sy, sz) { return o.add(new T3.LatheGeometry(pts.map(function (p) { return new T3.Vector2(p[0], p[1]); }), seg || 24), col, x, y, z, rx, ry, rz, sx, sy, sz); };
    o.shape = function (col, pts, dep, x, y, z, rx, ry, rz, k) { var s = new T3.Shape(); pts.forEach(function (p, i) { i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]); }); return o.add(new T3.ExtrudeGeometry(s, { depth: dep, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), col, x, y, z, rx, ry, rz, k); };
    o.tube = function (col, pts, r, seg) { var c = new T3.CatmullRomCurve3(pts.map(function (p) { return new V3(p[0], p[1], p[2]); })); return o.add(new T3.TubeGeometry(c, seg || 12, r, o.rough ? 4 : 7), col); };
    o.gear = function (col, x, y, z, r, w, n, rx, ry, rz) { var p = []; for (var i = 0; i < n * 4; i++) { var a = (i - .5) / (n * 4) * Math.PI * 2, k = i % 4 < 2 ? r : r * .78; p.push([Math.cos(a) * k, Math.sin(a) * k]); } return o.shape(col, p, w, x, y, z, rx, ry, rz); };
    o.quad = function (col, x, y, z, w, h, ry, uv, rx) { return o.add(new T3.PlaneGeometry(w, h), col, x, y, z, rx || 0, ry || 0, 0, 1, 1, 1, uv ? [uv[0], uv[3], uv[0], uv[1], uv[2], uv[3], uv[0], uv[1], uv[2], uv[1], uv[2], uv[3]] : null); };
    o.size = function () { return P.length; };
    o.geo = function () { var g = new T3.BufferGeometry(), f = function (n, a, k) { g.setAttribute(n, new T3.Float32BufferAttribute(a, k)); }; f('position', P, 3); f('normal', Q, 3); f('color', C, 3); f('mat', M, 4); f('uv', U, 2); f('bone', B, 1); return g; };
    o.mesh = function (mat) { var a = new T3.Mesh(o.geo(), mat); a.frustumCulled = false; return a; };
  };

  /* four kinds of chance in one small repeating picture */
  N.noise = function () { var S = 256, D = new Uint8Array(S * S * 4), oct = [[4, 5], [8, 5], [32, 3], [16, 4]]; oct.forEach(function (O, ch) { var F = new Float32Array(S * S), amp = 1, sum = 0; for (var k = 0; k < O[1]; k++) { var n = O[0] << k; if (n > S) break; var L = new Float32Array(n * n); for (var i = 0; i < L.length; i++) L[i] = rnd(i * 1.37 + ch * 911 + k * 77.7); for (var y = 0; y < S; y++) { var v = y * n / S, y0 = Math.floor(v), fy = v - y0; fy = fy * fy * (3 - 2 * fy); for (var x = 0; x < S; x++) { var u = x * n / S, x0 = Math.floor(u), fx = u - x0; fx = fx * fx * (3 - 2 * fx); var x1 = (x0 + 1) % n, y1 = (y0 + 1) % n, a = L[y0 * n + x0], b = L[y0 * n + x1], c = L[y1 * n + x0], d = L[y1 * n + x1]; F[y * S + x] += amp * (a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy); } } sum += amp; amp *= .55; }
      for (i = 0; i < F.length; i++) D[i * 4 + ch] = Math.max(0, Math.min(255, ((F[i] / sum - .5) * 1.7 + .5) * 255)); });
    var t = new T3.DataTexture(D, S, S, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  N.icons = function () { var S = 256, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = S * 4; c.height = S; g.fillStyle = '#000'; g.fillRect(0, 0, S * 4, S); 'RGYB'.split('').forEach(function (k, i) { g.save(); g.translate(S * i + S / 2, S / 2); g.scale(2.35, 2.35); g.fillStyle = '#fff'; g.beginPath();
      if (k === 'R') { g.moveTo(0, -42); g.bezierCurveTo(8, -18, 32, -8, 28, 16); g.bezierCurveTo(24, 42, -24, 42, -28, 16); g.bezierCurveTo(-30, 0, -16, -4, -14, -20); g.bezierCurveTo(-6, -14, -4, -10, -2, -4); g.bezierCurveTo(4, -14, 4, -28, 0, -42); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.moveTo(2, 2); g.bezierCurveTo(16, 14, 12, 28, 0, 29); g.bezierCurveTo(-12, 28, -10, 14, 2, 2); g.fill(); }
      if (k === 'Y') { [[8, -42], [-24, 6], [-3, 6], [-10, 42], [24, -8], [3, -8]].forEach(function (p, n) { n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); }
      if (k === 'G') { for (var a = 0; a < 32; a++) { var r = a % 4 < 2 ? 40 : 28, w = (a - .5) * Math.PI / 16; g.lineTo(Math.cos(w) * r, Math.sin(w) * r); } g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); }
      if (k === 'B') { for (a = 0; a < 10; a++) { var u = a * Math.PI / 5; g.lineTo(Math.cos(u) * 26, Math.sin(u) * 26); g.lineTo(Math.cos(u + .12) * 44, Math.sin(u + .12) * 44); } g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); } g.restore(); });
    var t = new T3.CanvasTexture(c); t.anisotropy = 4; return t; };

  /* ---------- a house front, standing at z = 0 looking to +z; x = its middle. seed makes it different ---------- */
  var WALL = ['#8a4a38', '#7b5a48', '#6b5f5a', '#94604a', '#5f6a70', '#8b7a60'], SHOP = ['#2f5a4c', '#6a2f28', '#2d4866', '#6b5224', '#4b3558'];
  function house(h, x, z, ry, w, floors, seed, low) {
    var R = function (n) { return rnd(seed * 17.3 + n); }, brick = R(1) > .4 ? 1 : 0, wall = WALL[Math.floor(R(2) * 6)], fh = 1.75, H = floors * fh + .5, D = 1.4, trim = '#8d8371'; h.at(x, 0, z, ry);
    h.skin(1, 0, brick, 0).slab(wall, 0, H / 2, -D / 2 - .06, w - .05, H, D); h.skin(1, 0, 0, 0).box(trim, 0, H + .02, -.02, w + .1, .2, .42, .05).box(trim, 0, 1.72, .03, w, .13, .26, .04).box('#5b554c', 0, .14, .02, w, .3, .16, .04);
    h.skin(3, 0, 0, 0).slab('#2b3038', 0, H + .5, -D / 2 - .1, w, .16, D + .7, .72);
    var n = Math.max(1, Math.round(w / 1.25)), bay = w / n, f, i, u = Math.floor(R(3) * 50) * 7;
    var sc = SHOP[Math.floor(R(4) * 5)], door = Math.floor(R(5) * n);   /* the shop below: door, panes, blind */
    for (i = 0; i < n; i++) { var bx = -w / 2 + (i + .5) * bay; h.paint(.36).box(sc, bx - bay * .46, .88, .05, .1, 1.5, .13, .02).box(sc, bx + bay * .46, .88, .05, .1, 1.5, .13, .02).box(sc, bx, 1.55, .06, bay * .98, .17, .15, .02);
      if (i === door) { h.box(sc, bx, .74, .02, bay * .5, 1.24, .07, .02); h.skin(2, .9, 1.5, 0).quad('#ffd9a0', bx, .98, .062, bay * .34, .55, 0, [u + 50.02, .05, u + 50.98, .95]); h.brass().ball('#c89a45', bx + bay * .19, .66, .075, .025, .025, .025, 8); h.skin(1, 0, 0, 0).box('#6d675d', bx, .05, .16, bay * .66, .1, .34, .02); }
      else { h.box(sc, bx, .3, .04, bay * .9, .38, .11, .02); h.skin(2, .86, 1.9, 0).quad('#ffcf8a', bx, .99, .035, bay * .84, .94, 0, [u + i, 0, u + i + 1, 1]); h.paint(.4).box(sc, bx, .99, .05, .03, .94, .03, .008).box(sc, bx, 1.2, .05, bay * .84, .03, .03, .008); } }
    if (R(6) > .35) { var bl = ['#8c2f22', '#c9b78c', '#2f5e58', '#8a6a20'][Math.floor(R(7) * 4)], N1 = Math.round(w / .3); h.skin(6, 0, 0, 0); for (i = 0; i < N1; i++) h.slab(i % 2 ? '#a89c80' : bl, -w / 2 + (i + .5) * w / N1, 1.5, .34, w / N1, .03, .66, .5); }
    for (f = 1; f < floors; f++) for (i = 0; i < n; i++) { bx = -w / 2 + (i + .5) * bay; var by = f * fh + .95, ww = Math.min(.66, bay * .56), lit = low ? .4 : .55; h.skin(2, lit, 1.35, 0).quad('#ffd6a0', bx, by, .012, ww, 1, 0, [u + i + f * 20, f, u + i + f * 20 + 1, f + 1]);
      h.skin(1, 0, 0, 0).box(trim, bx, by - .56, .06, ww + .2, .09, .2, .02).box(trim, bx, by + .56, .03, ww + .16, .11, .12, .02); h.paint(.4).box('#2a2622', bx - ww / 2, by, .02, .05, 1, .07, .01).box('#2a2622', bx + ww / 2, by, .02, .05, 1, .07, .01).box('#2a2622', bx, by, .03, .03, 1, .03, .008).box('#2a2622', bx, by + .14, .03, ww, .03, .03, .008);
      if (R(f * 31 + i * 7) > .62) h.paint(.45).box('#3d5a4c', bx - ww * .82, by, .035, ww * .56, 1.02, .04, .01).box('#3d5a4c', bx + ww * .82, by, .035, ww * .56, 1.02, .04, .01); else if (R(f * 13 + i * 11) > .7) { h.iron(.4); for (var k = 0; k < 6; k++) h.rod('#24211f', bx - ww * .6 + k * ww * .24, by - .33, .3, .012, .012, .4, 0, 0, 0, 5); h.box('#24211f', bx, by - .13, .3, ww * 1.3, .03, .03, .008).box('#24211f', bx, by - .53, .18, ww * 1.35, .04, .34, .01); } }
    var px = w / 2 - .12; h.iron(.42).tube('#6e4a2c', [[px, .1, .1], [px, 1.4, .1], [px, H - .2, .1]], .045, 4); for (f = 0; f < floors; f++) h.ring('#4a3524', px, .6 + f * fh, .1, .055, .018, HP, 0, 0, 10);
    if (R(9) > .4) { h.brass(.4).tube('#a86b35', [[-px, .3, .1], [-px, 1.9, .1], [-px + .25, 2.1, .1], [-px + .8, 2.1, .12], [-px + .95, 2.3, .12], [-px + .95, H - .5, .1]], .035, 18); h.ring('#c89a45', -px, .9, .1, .1, .02, 0, 0, 0, 14); }
    h.home();
  }
  N.lampPost = function (h, x, z, hh) { h.iron(.3).lathe('#30343a', x, 0, z, [[.17, 0], [.17, .12], [.09, .2], [.07, .5], [.045, .6], [.04, hh - .35], [.07, hh - .3], [.05, hh - .2]], 12); h.brass().ring('#b98a40', x, .55, z, .06, .02, HP, 0, 0, 14); h.iron().lathe('#25282c', x, hh - .2, z, [[.05, 0], [.12, .04], [.17, .42], [.23, .44], [.05, .62], [.02, .72]], 6); h.glow(15).lathe('#ffb45c', x, hh - .17, z, [[.02, .02], [.085, .03], [.125, .36], [.02, .38]], 6); };

  /* the town round a yard of half width A and half depth B, in the frame of the eye: x right, -z away. side[0..3] = letters at back, right, front, left */
  N.town = function (A, B, side, narrow) {
    var tall = !narrow, h = new N.Heap(), L = [], i, sg = N.EC, zb = -B - 1.75, xs = A + 1.65; h.rough = 1;
    var X = -A - 9, n = 0; while (X < A + 9) { var w = 2.7 + rnd(n * 3.1 + A) * 1.7; house(h, X + w / 2, zb, 0, w, tall ? 4 : 5, n + 3 + A); X += w; n++; }
    [-1, 1].forEach(function (s) { var Z = zb + .2, m = 0; while (Z < B + 9) { var w = 2.6 + rnd(m * 5.7 + s + B) * 1.6; house(h, s * xs, Z + w / 2, -s * HP, w, m ? 2 : 3, m * 7 + s * 11 + 40, 1); Z += w; m++; } });
    /* kerb and gutter round the yard */
    var K = function (x, z, w, d) { h.skin(1, 0, 0, 0).box(['#8b8f98', '#7b7f88', '#969488'][Math.floor(rnd(x * 7 + z) * 3)], x, .03, z, w, .13, d, .03); }; for (i = 0; i < Math.round(A * 2); i++) { K(-A + i + .5, -B - .2, .97, .26); K(-A + i + .5, B + .2, .97, .26); } for (i = 0; i < Math.round(B * 2); i++) { K(-A - .2, -B + i + .5, .26, .97); K(A + .2, -B + i + .5, .26, .97); }
    /* the four lit signs */
    var S = function (k, x, y, z, ry, rx, w, dir) { var j = 'RGYB'.indexOf(k), c = sg[k]; h.at(x, y, z, ry); h.iron(.3).box('#2a2c30', 0, 0, -.09, w + .16, w + .16, .2, .05, rx); h.brass(.25); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { h.ball('#c89a45', p[0] * (w / 2 + .03), p[1] * (w / 2 + .03), .02, .03, .03, .03, 8); }); h.skin(5, 1.2, 0, 0).quad(c, 0, -.115 * Math.sin(rx), -.09 + .115 * Math.cos(rx), w, w, 0, [j / 4, 0, (j + 1) / 4, 1], rx); h.home(); L.push({ p: [x + dir[0] * .45, y, z + dir[2] * .45], c: N.lin(c, 1), n: dir }); };
    S(side[0], 0, 1.42, zb + .82, 0, 0, 1.12, [0, -.25, 1]); S(side[1], xs - .62, 1.75, -B * .1, -HP * .72, 0, 1.2, [-1, -.2, .15]); S(side[3], -xs + .62, 1.75, -B * .1, HP * .72, 0, 1.2, [1, -.2, .15]);
    var fx = A + (tall ? .42 : .95), fz = B + (tall ? .45 : -.35); S(side[2], fx, .42, fz, 0, -.7, .86, [-.7, .3, -.7]); h.iron(.4).box('#2d2f33', fx, .1, fz - .02, 1.2, .3, .5, .04);
    [[xs - .62, 1], [-xs + .62, -1]].forEach(function (p) { h.iron(.3).box('#2a2c30', p[0] + p[1] * .3, 2.45, -B * .1, .7, .05, .06, .01).box('#2a2c30', p[0] + p[1] * .3, 1.05, -B * .1, .7, .05, .06, .01); });
    /* the one hard lamp of the yard: a works floodlight on a lattice mast; its light is the low key light (night.js) */
    var fl = function (x, z) { var y = 3.1, k; h.iron(.35); [[-.16, -.16], [.16, -.16], [-.16, .16], [.16, .16]].forEach(function (p) { h.rod('#3a3d42', x + p[0], y / 2, z + p[1], .035, .05, y, 0, 0, 0, 6); }); for (k = 0; k < 6; k++) { h.box('#4a4e55', x, .3 + k * .5, z + .16, .46, .035, .035, .008, 0, 0, k % 2 ? .8 : -.8); h.box('#4a4e55', x + .16, .3 + k * .5, z, .035, .035, .46, .008, k % 2 ? .8 : -.8); } h.at(x, y + .42, z, 1.13); h.paint(.5).rod('#8a5a1e', 0, 0, 0, .62, .40, .62, HP - .42, 0, 0, 20); h.iron(.3).ring('#2a2c30', 0, -.13, .29, .62, .06, -.42, 0, 0, 24); [-.3, 0, .3].forEach(function (d) { h.box('#2a2c30', d, -.15, .33, .035, 1.16, .03, .008, -.42); }); h.glow(16).rod('#ffcf94', 0, -.12, .27, .56, .56, .02, HP - .42, 0, 0, 24); h.home(); };
    fl(-A - 1.05, -B * .62);
    /* lamps, clutter */
    [[-A - .75, -B - .75], [A + .75, -B - .75]].forEach(function (p) { N.lampPost(h, p[0], p[1], 2.9); L.push({ p: [p[0], 2.95, p[1]], c: [1, .56, .22], lamp: 1 }); }); N.lampPost(h, -A - .85, B + .8, 1.6); N.lampPost(h, A + .85, B + .8, 1.6);
    var barrel = function (x, z, c) { h.paint(.42).lathe(c, x, 0, z, [[.2, 0], [.235, .12], [.25, .28], [.235, .44], [.2, .56], [.17, .56], [.16, .52], [0, .52]], 16); h.iron(.4).ring('#3a3a3c', x, .16, z, .243, .016, HP, 0, 0, 18).ring('#3a3a3c', x, .42, z, .238, .016, HP, 0, 0, 18); }, crate = function (x, z, s, r) { h.paint(.36, .75).box('#6a4a2c', x, s / 2, z, s, s, s, .02, 0, r); [-1, 1].forEach(function (d) { h.box('#8a6238', x, s / 2 + d * s * .42, z, s * 1.05, s * .14, s * 1.05, .012, 0, r); }); };
    barrel(-A - .95, -B - 1.0, '#3c5a55'); barrel(-A - .5, -B - 1.1, '#6d3a2a'); crate(A + .1, -B - 1.05, .5, .3); crate(A + .5, -B - 1.1, .4, 1); crate(A + .25, -B - 1.1, .3, .1); barrel(-A * .55, -B - 1.15, '#4b4f58'); crate(-A * .55 + .5, -B - 1.15, .42, .5); barrel(A + .95, B * .3, '#3c5a55'); crate(-A - .95, B * .7, .46, .2); h.brass(.4).gear('#8a5a2c', A * .5, .32, -B - 1.2, .33, .08, 10, -.25, .3, 0); h.gear('#75797d', A * .5 + .4, .24, -B - 1.1, .24, .07, 9, -.35, -.2, 0);
    for (i = 0; i < 7; i++) h.iron(.4).rod('#23262a', -A + 1 + i * (2 * A - 2) / 6, .3, B + 1.05 + 0, .04, .05, .56, 0, 0, 0, 8).ball('#2f3338', -A + 1 + i * (2 * A - 2) / 6, .6, B + 1.05 + 0, .065, .065, .065, 10);
    return { heap: h, lights: L };
  };
})(window.CCN);
