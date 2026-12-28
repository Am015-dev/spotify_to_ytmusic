/* Clockwork Cadets in 3D: a painted tin yard on a workbench. Drawing only: it reads a table G (engine.js) and never writes a rule.
   Loaded on demand as models/yard3d.js = three.js + this file (build.py). The contract (LOOK) stands in ../DESIGN.md, chapter "Looks".
   Everything is modelled here in code. Nothing is drawn while nothing moves. */
window.CCYard = function () { 'use strict';
  var T3 = THREE, V3 = T3.Vector3, HP = Math.PI / 2, TILT = 36 * Math.PI / 180, FOV = 24;
  var EC = { R: '#d2452f', G: '#3f9a4d', Y: '#eab022', B: '#3a78c8' }, INKY = '#3b2a22', BRASS = '#d9a441', DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0];
  var calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  var host, R, scene, cam, sun, G, size = [1, 1], view = null, draws = 0, last = { calls: 0, tris: 0 }, raf = 0, dead = false;
  var suits = [], king = null, heart = null, bugs = null, bugAt = {}, dying = [], fxs = [], glass = [], move = null, runes = null, runeKey = '', bars = [], slag = null, slagAt = 99, ghostG = null, hall = null, M = {};
  var rnd = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var mix = function (a, b, t) { return '#' + new T3.Color(a).lerp(new T3.Color(b), t).getHexString(); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* ---------- a pile of painted parts that becomes one mesh ---------- */
  function Heap() {
    var o = this, P = [], N = [], C = [], c = new T3.Color(), m = new T3.Matrix4(), q = new T3.Quaternion(), e = new T3.Euler();
    o.add = function (g, col, x, y, z, rx, ry, rz, sx, sy, sz) {
      if (g.index) g = g.toNonIndexed(); else g = g.clone();
      e.set(rx || 0, ry || 0, rz || 0); q.setFromEuler(e); m.compose(new V3(x || 0, y || 0, z || 0), q, new V3(sx || 1, sy || sx || 1, sz || sx || 1)); g.applyMatrix4(m);
      var p = g.attributes.position.array, n = g.attributes.normal.array; c.set(col);
      for (var i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); C.push(c.r, c.g, c.b); } g.dispose(); return o;
    };
    o.box = function (col, x, y, z, w, h, d, rx, ry, rz) { return o.add(new T3.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); };
    o.ball = function (col, x, y, z, a, b, d, seg) { return o.add(new T3.SphereGeometry(1, seg || 12, Math.round((seg || 12) * .7)), col, x, y, z, 0, 0, 0, a, b || a, d || a); };
    o.rod = function (col, x, y, z, r0, r1, h, rx, ry, rz, seg) { return o.add(new T3.CylinderGeometry(r0, r1, h, seg || 16), col, x, y, z, rx, ry, rz); };
    o.ring = function (col, x, y, z, r, t, rx, ry, rz, seg) { return o.add(new T3.TorusGeometry(r, t, 7, seg || 18), col, x, y, z, rx, ry, rz); };
    o.plate = function (col, x, y, z, w, h, d, b) { var s = new T3.Shape(), a = w / 2 - b, k = d / 2 - b; s.moveTo(-a, -k); s.lineTo(a, -k); s.lineTo(a, k); s.lineTo(-a, k); return o.add(new T3.ExtrudeGeometry(s, { depth: Math.max(.001, h - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1 }), col, x, y + b, z, -HP); };
    o.size = function () { return P.length; };
    o.geo = function () { var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); return g; };
    o.mesh = function (mat, cast, take) { var a = new T3.Mesh(o.geo(), mat); a.castShadow = !!cast; a.receiveShadow = !!take; return a; };
  }
  function mats() {
    var st = function (o) { return new T3.MeshStandardMaterial(Object.assign({ vertexColors: true }, o)); };
    M.matt = st({ roughness: .82, metalness: 0, envMapIntensity: .35 }); M.tin = st({ roughness: .42, metalness: .18, envMapIntensity: .8 }); M.shiny = st({ roughness: .16, metalness: .3, envMapIntensity: 1.2 });
    M.glow = new T3.MeshBasicMaterial({ vertexColors: true }); M.glass = new T3.MeshStandardMaterial({ color: '#bfe6f2', roughness: .05, metalness: .1, transparent: true, opacity: .42, envMapIntensity: 1.6, depthWrite: false });
    M.chalk = new T3.MeshStandardMaterial({ color: '#ffffff', emissive: '#cfe3ff', emissiveIntensity: .55, roughness: .9, transparent: true, opacity: .62 });
  }
  function sky() {   /* a small bright room, so tin has something to mirror */
    var s = new T3.Scene(), p = new T3.PMREMGenerator(R), b = function (c, x, y, z, w, h, d, k) { var m = new T3.Mesh(new T3.BoxGeometry(w, h, d), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(k || 1), side: T3.DoubleSide })); m.position.set(x, y, z); s.add(m); };
    b('#cdb592', 0, 0, 0, 20, 14, 20); b('#fff6e0', -6, 5, -4, 5, 4, .3, 5); b('#fff6e0', 0, 6.8, 0, 7, .2, 5, 3.2); b('#7a5a40', 0, -6.8, 0, 20, .2, 20); b('#bcd4ff', 8, 3, 2, .3, 5, 6, 1.6);
    var t = p.fromScene(s, .04); p.dispose(); s.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return t.texture;
  }

  /* ---------- signs: one picture sheet for runes and the compass ---------- */
  function sheet() {
    var S = 128, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = S * 4; c.height = S * 2;
    'RGYB'.split('').forEach(function (k, i) { [0, 1].forEach(function (off) {
      g.save(); g.translate(S * i + S / 2, S * off + S / 2); var col = off ? '#a39a8c' : EC[k];
      g.fillStyle = off ? '#7d7468' : mix(EC[k], '#2a1810', .45); g.beginPath(); g.arc(0, 0, 62, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, 53, 0, 7); g.fill();
      g.fillStyle = off ? '#cfc6b8' : '#fff7e2'; g.strokeStyle = g.fillStyle; g.lineJoin = 'round'; g.beginPath();
      if (k === 'R') { g.moveTo(0, -40); g.bezierCurveTo(8, -18, 32, -8, 28, 16); g.bezierCurveTo(24, 40, -24, 40, -28, 16); g.bezierCurveTo(-30, 0, -16, -4, -14, -20); g.bezierCurveTo(-6, -14, -4, -10, -2, -4); g.bezierCurveTo(4, -14, 4, -28, 0, -40); g.fill(); }
      if (k === 'Y') { [[8, -40], [-24, 6], [-3, 6], [-10, 40], [24, -8], [3, -8]].forEach(function (p, n) { n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); }
      if (k === 'G') { for (var a = 0; a < 32; a++) { var r = a % 4 < 2 ? 38 : 27, w = (a - .5) * Math.PI / 16; g.lineTo(Math.cos(w) * r, Math.sin(w) * r); } g.closePath(); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); }
      if (k === 'B') { for (a = 0; a < 10; a++) { var u = a * Math.PI / 5; g.lineTo(Math.cos(u) * 26, Math.sin(u) * 26); g.lineTo(Math.cos(u + .12) * 42, Math.sin(u + .12) * 42); } g.closePath(); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); }
      g.restore(); }); });
    var t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  function discs(L) {   /* [{x, z, y, w, k, off}] -> flat round signs in one mesh */
    var P = [], U = []; L.forEach(function (d) { var i = 'RGYB'.indexOf(d.k), w = d.w / 2, q = [[-w, -w, 0, 1], [-w, w, 0, 0], [w, w, 1, 0], [-w, -w, 0, 1], [w, w, 1, 0], [w, -w, 1, 1]];
      q.forEach(function (p) { P.push(d.x + p[0], d.y, d.z + p[1]); var u = p[2], v = p[3]; if (view && view.turn) { var t = u; if (view.turn === 1) { u = v; v = 1 - t; } else { u = 1 - v; v = t; } } U.push((i + u) / 4, (d.off ? 0 : .5) + v / 2); }); });
    var g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T3.Float32BufferAttribute(P.map(function (_, n) { return n % 3 === 1 ? 1 : 0; }), 3)); return g;
  }
  function paintRunes(force) {
    var key = JSON.stringify(G.rune) + (view ? view.turn : 0) + G.wall; if (key === runeKey && !force) return; runeKey = key; var L = [], king = !!G.boss || Object.keys(G.gate).length;
    G.cell.forEach(function (s, r) { for (var c = 0; c < s.length; c++) if (EC[s[c]] && r < G.wall) L.push({ x: c + .5, z: r + .5, y: .075, w: .84, k: s[c], off: king && !G.rune[s[c]] }); });
    var o = .5; [[G.W / 2, -o], [G.W + o, G.H / 2], [G.W / 2, G.H + o], [-o, G.H / 2]].forEach(function (p, d) { L.push({ x: p[0], z: p[1], y: .1, w: .72, k: G.compass[d] }); });
    if (!M.sign) M.sign = new T3.MeshStandardMaterial({ map: sheet(), transparent: true, alphaTest: .4, roughness: 1, metalness: 0, envMapIntensity: .15 });
    if (runes) { runes.geometry.dispose(); runes.geometry = discs(L); } else { runes = new T3.Mesh(discs(L), M.sign); runes.receiveShadow = true; scene.add(runes); }
    bars.forEach(function (b) { b.want = G.rune[b.c] ? 1 : 0; });
  }

  /* ---------- the yard ---------- */
  var GROUND = ['#dfc48e', '#cfc394', '#dcb98a', '#d2c09a', '#d8c29c', '#cdb486'];
  function yard() {
    var a = new Heap(), t = new Heap(), s = new Heap(), l = new Heap(), W = G.W, H = G.H, i, r, c, at = function (r, c) { return r < 0 || c < 0 || r >= H || c >= W ? ' ' : G.cell[r][c]; };
    for (i = -14; i < 34; i++) { var w0 = mix('#a9713f', i % 3 ? '#8f5a31' : '#bd8550', rnd(i) * .7), z = i * 1.7 - 2; a.box(w0, W / 2, -.62, z, 80, .3, 1.64); for (var k = 0; k < 5; k++) a.box(mix(w0, '#5d3a20', .28), W / 2 + (rnd(i * 9 + k) - .5) * 60, -.468, z + (rnd(i * 5 + k) - .5) * 1.3, 5 + rnd(k + i) * 9, .006, .035); }
    for (var tr = 0; tr < H / 6; tr++) for (var tc = 0; tc < W / 6; tc++) {
      if (at(tr * 6, tc * 6) === ' ' && at(tr * 6 + 3, tc * 6 + 3) === ' ') continue; var gc = GROUND[(tr * 3 + tc * 2) % 6];
      t.plate(mix(gc, '#8a6036', .55), tc * 6 + 3, -.42, tr * 6 + 3, 5.98, .42, 5.98, .05);
      for (r = tr * 6; r < tr * 6 + 6; r++) for (c = tc * 6; c < tc * 6 + 6; c++) { var x = at(r, c); if (x === ' ') continue; var cc = mix(gc, (r + c) % 2 ? '#f6e6c0' : '#b99762', (r + c) % 2 ? .3 : .2 + rnd(r * 31 + c) * .12);
        if (G.school[r + ',' + c]) cc = (r + c) % 2 ? '#f4ead6' : '#c9705a'; if (x === 'P') cc = '#f3ead8'; if (x === 'O') cc = '#57503f'; if (x === 'L') cc = '#7a3420'; a.box(cc, c + .5, x === 'L' ? .0 : .02, r + .5, .95, .06, .95); }
      [[.16, .16], [5.84, .16], [.16, 5.84], [5.84, 5.84]].forEach(function (p) { t.ball(BRASS, tc * 6 + p[0], .055, tr * 6 + p[1], .075, .045, .075, 8); });
    }
    for (r = 0; r < H; r++) for (c = 0; c < W; c++) { var q = at(r, c), X = c + .5, Z = r + .5, n = r * 41 + c;
      if (q === 'O') { s.rod('#2c2a35', X, .062, Z, .47, .47, .03, 0, 0, 0, 20); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) { if (at(r + d[1], c + d[0]) === 'O') s.box('#2c2a35', X + d[0] * .25, .062, Z + d[1] * .25, d[0] ? .54 : .8, .03, d[1] ? .54 : .8); }); s.add(new T3.SphereGeometry(1, 10, 6), '#8f86b8', X - .16, .078, Z - .16, 0, .6, 0, .13, .006, .05); s.add(new T3.SphereGeometry(1, 10, 6), '#5fa8a0', X + .14, .078, Z + .1, 0, .4, 0, .1, .005, .035); }
      if (q === 'P') { t.ring(BRASS, X, .07, Z, .36, .045, HP, 0, 0, 24); t.box('#4d8f96', X, .075, Z, .46, .05, .15); t.box('#4d8f96', X, .075, Z, .15, .05, .46); t.ball(BRASS, X, .1, Z, .06, .04, .06, 8); }
      if (q === 'L') { l.box('#ff8a1f', X, .035, Z, .9, .02, .9); for (k = 0; k < 4; k++) l.add(new T3.CylinderGeometry(1, 1, 1, 7), k % 2 ? '#ffd23f' : '#e2431c', X + (rnd(n + k) - .5) * .6, .05, Z + (rnd(n * 3 + k) - .5) * .6, 0, 0, 0, .1 + rnd(n + k * 7) * .09, .012, .08 + rnd(k + n) * .08); }
      if (q === '#') { if (n % 3 === 0) { t.box('#b57a42', X, .36, Z, .8, .66, .8, 0, (rnd(n) - .5) * .2); [-.3, 0, .3].forEach(function (d) { t.box('#8d5a2e', X, .36 + d * .9, Z, .84, .08, .84, 0, (rnd(n) - .5) * .2); }); t.box('#d3a264', X + .08, .82, Z - .06, .42, .3, .42, 0, .5); }
        else { a.ball('#9a9188', X - .06, .3, Z, .44, .42, .42, 7); a.ball('#b3aba0', X + .2, .24, Z + .2, .26, .28, .24, 6); a.ball('#867d76', X + .1, .6, Z - .1, .25, .2, .24, 6); } }
      if (G.school[r + ',' + c]) for (var d = 0; d < 4; d++) { var a1 = r + DZ[d], b1 = c + DX[d]; if (G.school[a1 + ',' + b1]) continue; var out = at(a1, b1) === ' ', hh = out ? .3 : .13, ex = X + DX[d] * .47, ez = Z + DZ[d] * .47; if (out) { ex = X + DX[d] * .6; ez = Z + DZ[d] * .6; }
        for (k = 0; k < 3; k++) a.box(k % 2 ? '#b5523c' : '#c8654b', ex + (DZ[d] ? (k - 1) * .33 : 0), hh / 2 + .03, ez + (DX[d] ? (k - 1) * .33 : 0), DZ[d] ? .32 : .11, hh, DX[d] ? .32 : .11); }
    }
    var ha = new Heap(), ht = new Heap(); school(ha, ht, at); hall = null; if (ha.size()) { hall = new T3.Group(); hall.add(ha.mesh(M.matt, true, true), ht.mesh(M.tin, true, true)); scene.add(hall); }
    for (var key in G.spike) { var p3 = key.split(',').map(Number), d3 = p3[2]; for (k = 0; k < 4; k++) t.add(new T3.ConeGeometry(.07, .3, 6), '#c9b27a', p3[1] + .5 + DX[d3] * .4 + (DZ[d3] ? (k - 1.5) * .23 : 0), .22, p3[0] + .5 + DZ[d3] * .4 + (DX[d3] ? (k - 1.5) * .23 : 0), -DZ[d3] * .9, 0, DX[d3] * .9); }
    bars = []; var B = {};
    for (key in G.gate) { var g = key.split(',').map(Number); if (g[2] > 1) { if (at(g[0] + DZ[g[2]], g[1] + DX[g[2]]) !== ' ' && G.gate[(g[0] + DZ[g[2]]) + ',' + (g[1] + DX[g[2]]) + ',' + (g[2] + 2) % 4]) continue; } var gx = g[1] + .5 + DX[g[2]] * .5, gz = g[0] + .5 + DZ[g[2]] * .5, hor = DZ[g[2]] !== 0, col = G.gate[key];
      [-.46, .46].forEach(function (o) { t.rod('#6b4a34', gx + (hor ? o : 0), .3, gz + (hor ? 0 : o), .07, .09, .56, 0, 0, 0, 10); t.ball(EC[col], gx + (hor ? o : 0), .62, gz + (hor ? 0 : o), .1, .1, .1, 10); });
      var h1 = B[col] = B[col] || new Heap(); [.2, .42].forEach(function (y) { h1.rod(mix(EC[col], '#ffffff', .2), gx, y, gz, .045, .045, .88, hor ? 0 : HP, 0, hor ? HP : 0, 8); }); }
    for (key in B) { var bm = B[key].mesh(M.glow, true); bm.up = 1; scene.add(bm); bars.push({ m: bm, c: key, want: 1, y: 1 }); }
    around(a, t, W, H);
    [[a, M.matt, 1], [t, M.tin, 1], [s, M.shiny, 0], [l, M.glow, 0]].forEach(function (z) { if (z[0].size()) scene.add(z[0].mesh(z[1], z[2], true)); });
  }
  function school(a, t, at) {   /* the school hall stands outside the board, behind its own floor; low where it would hide a space */
    var L = Object.keys(G.school).map(function (k) { return k.split(',').map(Number); }); if (!L.length) return;
    var w = L.some(function (p) { return p[1] === 0; }) && G.m === 1, n = G.m === 2; if (!w && !n) return;
    var x0 = w ? -2.1 : 9, z0 = w ? 3 : -2.1, turn = w ? HP : 0, put = function (o, col, x, y, z, bw, h, d) { var cx = Math.cos(turn), sx = Math.sin(turn); o.box(col, x0 + x * cx + z * sx, y, z0 - x * sx + z * cx, bw, h, d, 0, turn); };
    var roof = function (x, y, z, r, h) { var cx = Math.cos(turn), sx = Math.sin(turn); t.add(new T3.ConeGeometry(r, h, 4), '#46707a', x0 + x * cx + z * sx, y, z0 - x * sx + z * cx, 0, HP / 2 + turn, 0); };
    put(a, '#d98b66', 0, .35, 0, 5.4, 1.6, 1.5); put(a, '#f0dcb4', 0, 1.2, 0, 5.7, .16, 1.8); put(t, '#46707a', 0, 1.45, 0, 5.4, .36, 1.3); put(t, '#3b606a', 0, 1.7, 0, 5.1, .22, .7);
    [-2.5, 2.5].forEach(function (x) { put(a, '#c8734f', x, .7, 0, 1.3, 2.3, 1.7); put(a, '#f0dcb4', x, 1.9, 0, 1.5, .14, 1.9); roof(x, 2.5, 0, 1.15, 1.1); }); [-1.4, -.5, .5, 1.4].forEach(function (x) { put(t, '#ffe9a6', x, .55, .76, .5, .7, .04); put(a, '#7d4a33', x, .55, .775, .06, .7, .04); });
  }
  function around(a, t, W, H) {   /* the workbench round the yard: big things from a toy maker's day */
    var reel = function (x, z, c) { a.rod('#d9b27c', x, -.38, z, .8, .8, .16, 0, 0, 0, 22); a.rod(c, x, .1, z, .56, .56, .84, 0, 0, 0, 22); for (var i = 0; i < 5; i++) a.ring(mix(c, '#ffffff', .22), x, -.2 + i * .16, z, .565, .02, HP, 0, 0, 20); a.rod('#e6c592', x, .58, z, .8, .8, .16, 0, 0, 0, 22); a.rod('#7d5630', x, .665, z, .2, .2, .02, 0, 0, 0, 12); };
    var pencil = function (x, z, r, c) { var k = Math.cos(r), s = Math.sin(r); a.rod(c, x, -.3, z, .2, .2, 5, HP, r, 0, 6); a.add(new T3.ConeGeometry(.2, .6, 6), '#e8c89a', x - s * 2.8, -.3, z - k * 2.8, -HP, r, 0); a.add(new T3.ConeGeometry(.08, .24, 6), '#3a3230', x - s * 2.99, -.3, z - k * 2.99, -HP, r, 0); t.rod('#cfcac0', x + s * 2.6, -.3, z + k * 2.6, .215, .215, .4, HP, r, 0, 8); a.rod('#e58a8a', x + s * 2.95, -.3, z + k * 2.95, .2, .2, .35, HP, r, 0, 8); };
    var screw = function (x, z, r) { t.rod('#c9c2b4', x, -.32, z, .32, .22, .16, 0, 0, 0, 16); t.box('#77706a', x, -.235, z, .5, .02, .08, 0, r); };
    var gearw = function (x, z, r, c) { t.rod(c, x, -.4, z, r, r, .14, 0, 0, 0, 24); for (var i = 0; i < 10; i++) { var u = i * Math.PI / 5; t.box(c, x + Math.cos(u) * r, -.4, z + Math.sin(u) * r, r * .34, .14, r * .28, 0, -u); } t.rod('#6b4a34', x, -.325, z, r * .3, r * .3, .02, 0, 0, 0, 12); };
    var can = function (x, z) { t.rod('#c98d3a', x, 0, z, .7, .95, .95, 0, 0, 0, 24); t.ring('#8d5a24', x, -.42, z, .95, .05, HP, 0, 0, 26); t.add(new T3.ConeGeometry(.7, .6, 24), '#dca550', x, .75, z); t.rod('#e4b765', x + .55, 1.1, z - .1, .05, .1, 1.5, 0, 0, -.95, 10); t.ring('#8d5a24', x - .85, .25, z, .4, .06, 0, 0, 0, 18); };
    var mug = function (x, z) { t.rod('#4f8f8a', x, .15, z, .75, .7, 1.25, 0, 0, 0, 26); t.ring('#f5ecd8', x, .78, z, .75, .06, HP, 0, 0, 26); a.rod('#5b3a26', x, .7, z, .68, .68, .04, 0, 0, 0, 22); t.ring('#4f8f8a', x + .85, .15, z, .38, .08, 0, 0, 0, 16); };
    var ruler = function (x, z, r, n) { a.box('#e9c56a', x, -.44, z, .75, .07, n, 0, r); for (var i = 0; i < n * 2; i++) { var o = (i + .5) / 2 - n / 2; a.box('#5d4326', x + Math.sin(r) * o + Math.cos(r) * .22, -.4, z + Math.cos(r) * o - Math.sin(r) * .22, i % 2 ? .16 : .28, .01, .03, 0, r); } };
    var block = function (x, z, c, r) { a.box(c, x, -.08, z, .8, .78, .8, 0, r); a.box('#f6e9cb', x, .315, z, .56, .01, .56, 0, r); };
    var L = G.m === 1 ? -5.6 : -2.6, U = G.m === 2 ? -4.6 : -2.4;
    reel(L, H * .2, '#cf5b45'); reel(L - .4, H * .2 + 1.9, '#5b8fb5'); can(W + 2.6, H * .12); mug(L - .3, H * .85 + .4); pencil(W + 2.2, H * .68, .22, '#d9a024'); ruler(W * .32, U - .2, HP + .04, Math.min(9, W * .6)); gearw(W * .82, U - .1, .7, '#b98a48'); gearw(W * .82 + 1.25, U + .35, .5, '#a9a298'); screw(W + 1.5, H * .36, .4); screw(W + 2.3, H * .43, 1.3); block(W + 4.6, H * .3, '#6fa06a', .3); block(W + 4.9, H * .3 + 1.1, '#c96f55', .8);
    gearw(L - 2.4, H * .55, .9, '#b98a48'); reel(W + 5.6, H * .75, '#7a9a5b'); pencil(L - 3.4, H * .3, .5, '#5b7fb0'); block(L - 3.6, H * .95, '#e0b24c', .2); screw(W * .2, H + 1.9, .8); ruler(W + 8, H * .5, .1, 9); mug(W + 9, H * .1); can(L - 5.4, H * .6); screw(W * .62, H + 2.1, .2); gearw(W * .42, H + 2.3, .55, '#a9a298');
  }

  /* ---------- figures. Front = -z, the key sits on the back ---------- */
  var SKIN = { okko: '#f0c29b', dorrit: '#a9704a', fenja: '#f6d2b4', wexley: '#d99f72' }, SUIT = { okko: '#7a4fb5', dorrit: '#f4e6c4', fenja: '#e2589b', wexley: '#47434f' };
  function face3(o, id, y, z, r) {   /* the face looks up a little, so that it is seen from the chair */
    var s = SKIN[id], up = .5, at = function (x, h, d) { return [x * r, y + r * (h * Math.cos(up) + d * Math.sin(up)), z - r * (d * Math.cos(up) - h * Math.sin(up))]; }, b = function (c, x, h, d, a, e, f, n) { var p = at(x, h, d); o.ball(c, p[0], p[1], p[2], a * r, e * r, f * r, n || 8); };
    o.ball(s, 0, y, z, r, r * .96, r * .96, 18); [-1, 1].forEach(function (d) { b('#fffdf6', d * .37, .1, .84, .2, .25, .17, 10); b('#2a1c18', d * .35, .08, .96, .13, .17, .12); b('#ea8a78', d * .6, -.27, .7, .16, .11, .14); }); b(mix(s, '#c9573f', .25), 0, -.1, .97, .1, .09, .1); b('#8c3a30', 0, -.38, .87, .2, .06, .09); }
  function feet(o, c, w) { [-1, 1].forEach(function (d) { o.ball(c, d * w, .1, -.03, .13, .1, .18, 10); o.rod(mix(c, '#000000', .2), d * w, .2, 0, .07, .08, .18, 0, 0, 0, 8); }); }
  function arms(o, c, x, y, h) { [-1, 1].forEach(function (d) { o.rod(c, d * x, y, -.05, .065, .075, .34, .5, 0, d * .5, 8); o.ball(h, d * (x + .1), y - .15, -.16, .085, .085, .085, 8); }); }
  var BUILD = {
    okko: function (o) { var c = SUIT.okko; feet(o, '#4a2f78', .14); o.rod(c, 0, .5, 0, .22, .3, .5); o.ring(BRASS, 0, .3, 0, .29, .035, HP); o.ring('#4a2f78', 0, .72, 0, .2, .045, HP); o.ball(BRASS, 0, .52, -.26, .05, .05, .03, 8); arms(o, c, .3, .55, '#4a2f78'); face3(o, 'okko', .98, 0, .27);
      o.add(new T3.SphereGeometry(1, 16, 8, 0, 6.3, 0, 1.45), mix(c, '#ffffff', .1), 0, 1.0, .03, .62, 0, 0, .3, .3, .3); [-1, 1].forEach(function (d) { o.ring(BRASS, d * .11, 1.27, -.06, .09, .028, -1.15); o.ball('#8fd3e6', d * .11, 1.27, -.06, .075, .04, .075, 8);
        var s = new T3.Shape(); s.moveTo(0, 0); s.lineTo(d * .52, .34); s.lineTo(d * .44, -.16); s.lineTo(d * .16, -.42); o.add(new T3.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), '#b98ae8', d * .06, .72, .26, -.5, d * -.25, 0); o.rod('#fff4d6', d * .3, .82, .24, .015, .015, .62, -.5, 0, d * -1, 5); }); },
    dorrit: function (o) { var c = SUIT.dorrit, k = '#b86a35'; feet(o, k, .2); o.ball(c, 0, .48, 0, .43, .36, .4, 20); [.3, .64].forEach(function (y) { o.ring(k, 0, y, 0, .37, .035, HP, 0, 0, 24); }); o.rod('#c94f3d', 0, .45, -.36, .24, .24, .2, HP, 0, 0, 20); o.rod('#fff6e0', 0, .45, -.465, .21, .21, .02, HP, 0, 0, 20); o.ring(BRASS, 0, .45, -.45, .24, .025, 0, 0, 0, 20); arms(o, c, .42, .56, k); face3(o, 'dorrit', .98, 0, .27);
      o.add(new T3.SphereGeometry(1, 16, 8, 0, 6.3, 0, 1.5), '#3a241c', 0, 1.0, .03, .62, 0, 0, .29, .29, .3); [-1, 1].forEach(function (d) { o.ball('#3a241c', d * .27, 1.12, .08, .13, .13, .13, 10); }); o.ring(k, 0, 1.13, .03, .25, .035, HP + .5, 0, 0, 20); },
    fenja: function (o) { var c = SUIT.fenja; feet(o, '#8f2f63', .17); o.plate(c, 0, .2, 0, .66, .52, .5, .05); o.box('#ffd6e8', 0, .5, -.255, .34, .2, .02); [-.1, 0, .1].forEach(function (x, i) { o.ball(i ? BRASS : '#8f2f63', x, .5, -.27, .035, .035, .02, 6); }); o.rod('#c9c2b4', .42, .52, -.3, .105, .085, .78, HP, 0, 0, 14); o.ring(BRASS, .42, .52, -.68, .1, .03, 0, 0, 0, 14); o.ball(c, .4, .55, .04, .15, .15, .15, 10); o.rod('#3b2a22', .42, .52, -.695, .07, .07, .01, HP, 0, 0, 12); o.rod(c, -.38, .5, -.05, .07, .075, .34, .5, 0, -.5, 8); o.ball('#ffd6e8', -.48, .36, -.14, .085, .085, .085, 8); face3(o, 'fenja', .97, 0, .26);
      o.add(new T3.SphereGeometry(1, 16, 8, 0, 6.3, 0, 1.4), '#e8b23c', 0, 1.0, .03, .62, 0, 0, .29, .3, .3); o.ball('#e8b23c', 0, 1.02, .32, .1, .2, .1, 8); o.ring(BRASS, .1, 1.1, -.215, .08, .02, -.5, 0, 0, 14); o.box(c, 0, 1.25, .08, .34, .1, .3, .35); },
    wexley: function (o) { var c = SUIT.wexley; feet(o, '#2a2730', .16); o.ball(c, 0, .55, 0, .37, .47, .36, 20); o.ring(BRASS, 0, .42, 0, .37, .035, HP, 0, 0, 24); o.rod(BRASS, 0, .5, -.33, .13, .13, .06, HP, 0, 0, 16); o.rod('#ff9a2e', 0, .5, -.365, .09, .09, .02, HP, 0, 0, 14); arms(o, c, .38, .55, BRASS); face3(o, 'wexley', .98, -.03, .26);
      o.ring('#6e6878', 0, 1.18, .08, .2, .05, HP + .25, 0, 0, 20); o.rod('#6e6878', 0, 1.3, .12, .15, .18, .28, .25, 0, 0, 16); o.ring(BRASS, 0, 1.43, .155, .15, .035, HP + .25, 0, 0, 16); o.rod('#1f1c22', 0, 1.435, .156, .12, .12, .01, .25, 0, 0, 14); [-1, 1].forEach(function (d) { o.ball('#c4502e', d * .22, .98, .06, .08, .14, .12, 8); }); }
  };
  function keyGeo() { var k = new Heap(); k.rod(BRASS, 0, 0, .12, .035, .035, .26, HP, 0, 0, 8); [-1, 1].forEach(function (d) { k.ring(BRASS, d * .12, 0, .28, .1, .035, 0, 0, 0, 14); }); return k.geo(); }
  function suit3(s, i) {
    var g = new T3.Group(), o = new Heap(); BUILD[s.id](o); var body = new T3.Group(), b = o.mesh(M.tin, true, true); body.add(b); var k = new T3.Mesh(M.keyG = M.keyG || keyGeo(), M.shiny); k.position.set(0, .52, s.id === 'dorrit' ? .38 : s.id === 'fenja' ? .24 : .3); k.castShadow = true; body.add(k);
    var p = new Heap(), dark = mix(SUIT[s.id], '#2a1810', s.id === 'dorrit' ? .3 : .1); p.rod(dark, 0, .06, 0, .46, .46, .03, 0, 0, 0, 26); p.rod(mix(SUIT[s.id], '#ffffff', .25), 0, .068, 0, .39, .39, .03, 0, 0, 0, 26);
    var a = new T3.Shape(); a.moveTo(0, .74); a.lineTo(.26, .44); a.lineTo(-.26, .44); p.add(new T3.ExtrudeGeometry(a, { depth: .03, bevelEnabled: false }), dark, 0, .055, 0, -HP); a = new T3.Shape(); a.moveTo(0, .68); a.lineTo(.17, .475); a.lineTo(-.17, .475); p.add(new T3.ExtrudeGeometry(a, { depth: .03, bevelEnabled: false }), '#fff1c4', 0, .065, 0, -HP);
    g.add(p.mesh(M.tin, false, true), body); g.scale.setScalar(1.06); scene.add(g); var q = { g: g, body: body, key: k, mesh: b, x: s.c + .5, z: s.r + .5, f: s.f, a: -s.f * HP }; suits[i] = q; put(q); return q;
  }
  function put(q) { q.g.position.set(q.x, 0, q.z); q.g.rotation.y = q.a; q.g.visible = q.z > -.4; }
  function bugGeo() { var o = new Heap(), c = '#b0602c', d = '#8a4720'; [-1, 1].forEach(function (s) { o.add(new T3.SphereGeometry(1, 7, 5, s > 0 ? -HP : HP, Math.PI, 0, HP), c, s * .012, .12, .03, 0, 0, 0, .27, .27, .33); [[.13, .3, -.06], [.17, .23, .16]].forEach(function (p) { o.ball('#3b2018', s * p[0], p[1], p[2], .05, .035, .055, 5); }); o.ball('#fff3cf', s * .09, .2, -.38, .065, .07, .05, 6); o.ball('#241512', s * .09, .2, -.42, .035, .04, .03, 5); o.rod('#3b2018', s * .1, .32, -.4, .012, .016, .2, -.6, 0, s * -.4, 4); o.ball(BRASS, s * .15, .4, -.45, .03, .03, .03, 4);
      [-.16, .03, .22].forEach(function (z) { o.rod('#3b2018', s * .29, .09, z, .02, .026, .2, 0, 0, s * .75, 4); }); });
    o.rod(d, 0, .09, .02, .28, .25, .08, 0, 0, 0, 12); o.ball(d, 0, .17, -.29, .16, .13, .13, 9); o.rod(BRASS, 0, .44, .05, .02, .02, .14, 0, 0, 0, 6); [-1, 1].forEach(function (s) { o.ring(BRASS, s * .065, .52, .05, .055, .02, 0, 0, 0, 9); }); return o.geo(); }
  function king3() { var o = new Heap(), c = '#8e97a3', d = '#66707d', g = new T3.Group(); [-1, 1].forEach(function (s) { o.ball(d, s * .42, .16, -.05, .3, .17, .42, 12); o.rod(d, s * .4, .4, 0, .15, .18, .4); o.ball(c, s * .88, 1.0, 0, .28, .3, .28, 14); o.rod(d, s * .98, .72, -.22, .13, .16, .6, .7, 0, s * .2, 12); o.ball('#a9622f', s * 1.02, .5, -.44, .2, .18, .2, 10); o.ball('#ffdf5a', s * .2, 1.62, -.44, .11, .13, .06, 10); o.ball('#7a1f12', s * .2, 1.6, -.49, .05, .08, .04, 8); o.rod('#3b2018', s * .22, 2.12, -.3, .025, .035, .5, -.5, 0, s * -.5, 6); o.ball(BRASS, s * .36, 2.34, -.43, .07, .07, .07, 8); o.rod('#3b2018', s * .16, 1.36, -.52, .03, .05, .2, -.7, 0, s * .5, 6); });
    o.ball(c, 0, .95, 0, .78, .66, .62, 22); [.72, 1.16].forEach(function (y) { o.ring(BRASS, 0, y, 0, .71, .05, HP, 0, 0, 26); }); o.ball('#c25a3a', 0, .92, -.6, .22, .22, .06, 14); o.ball('#a9622f', 0, 1.6, -.02, .46, .42, .44, 18); o.rod('#e8b93e', 0, 1.98, 0, .36, .33, .16, 0, 0, 0, 18); for (var i = 0; i < 6; i++) { var u = i * Math.PI / 3; o.add(new T3.ConeGeometry(.09, .26, 6), '#e8b93e', Math.sin(u) * .32, 2.16, Math.cos(u) * .32); o.ball('#d2452f', Math.sin(u) * .35, 1.98, Math.cos(u) * .35, .045, .045, .045, 6); }
    var k = new T3.Mesh(M.keyG = M.keyG || keyGeo(), M.shiny); k.position.set(0, 1, .6); k.scale.setScalar(2.1); k.castShadow = true; g.add(o.mesh(M.tin, true, true), k); g.rotation.y = Math.PI; scene.add(g); return { g: g, key: k, x: G.boss.c + 1, z: G.boss.r + 1 }; }
  function heart3() { var g = new T3.Group(), o = new Heap(), i; o.rod('#8d5a24', 0, .1, 0, .4, .44, .14, 0, 0, 0, 22); o.ring(BRASS, 0, .18, 0, .39, .04, HP, 0, 0, 24); for (i = 0; i < 4; i++) { var u = i * HP + HP / 2; o.rod(BRASS, Math.cos(u) * .36, .5, Math.sin(u) * .36, .025, .025, .66, 0, 0, 0, 6); } o.ring(BRASS, 0, .84, 0, .37, .035, HP, 0, 0, 24); o.ball(BRASS, 0, 1.0, 0, .09, .09, .09, 10); o.ring(BRASS, 0, 1.12, 0, .1, .025, 0, 0, 0, 14);
    var h = new Heap(), s = new T3.Shape(); s.moveTo(0, -.26); s.bezierCurveTo(-.36, .02, -.26, .28, -.09, .24); s.bezierCurveTo(-.03, .22, 0, .16, 0, .12); s.bezierCurveTo(0, .16, .03, .22, .09, .24); s.bezierCurveTo(.26, .28, .36, .02, 0, -.26); h.add(new T3.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, bevelSegments: 2 }), '#f0402e', 0, .52, -.07); h.add(new T3.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false }), '#ff9a6a', -.03, .56, .1, 0, 0, 0, .55);
    var inner = h.mesh(M.glow, true); inner.rotation.x = -.5; var b = new T3.Mesh(new T3.SphereGeometry(.37, 20, 14), M.glass); b.position.y = .53; g.add(o.mesh(M.shiny, true, true), inner, b); scene.add(g); return { g: g, inner: inner, x: G.bomb.c + .5, z: G.bomb.r + .5 }; }
  function glass3() { var o = new Heap(), red = G.m === 0 || G.m === 6 || G.m === 10; o.rod(BRASS, 0, .09, 0, .2, .26, .08, 0, 0, 0, 16); if (red) { o.ball('#ff6f8a', -.1, .44, 0, .16, .17, .13, 12); o.ball('#ff6f8a', .1, .44, 0, .16, .17, .13, 12); o.add(new T3.ConeGeometry(.23, .32, 14), '#f2536f', 0, .25, 0, Math.PI, 0, 0, 1, 1, .62); o.ball('#ffd9e0', -.12, .5, -.08, .05, .06, .05, 8); } else { o.add(new T3.OctahedronGeometry(.24), '#6fd6e8', 0, .42, 0, 0, .4, 0, 1, 1.35, 1); o.add(new T3.OctahedronGeometry(.11), '#e6fbff', -.05, .5, .08, 0, .4, 0, 1, 1.4, 1); } var m = o.mesh(M.shiny, true, true); scene.add(m); return m; }

  /* ---------- from one table to the next ---------- */
  var way = function (a, b) { var d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
  function show(N, o) {
    o = o || {}; var ms = o.ms || 0, ev = o.ev; if (dead) return Promise.resolve(); finish(); if (N.cell !== G.cell) { rebuild(N); return Promise.resolve(); } G = N; hideGhost();
    var A = { t: 0, ms: ms, s: [], b: [], walk: 0 };
    N.suits.forEach(function (s, i) { var q = suits[i]; if (!q) q = suit3(s, i); var x = s.c + .5, z = s.r + .5, placed = q.z > -.4; if (!placed) { q.x = x; q.z = z; q.a = -s.f * HP; put(q); q.pop = 1; }
      var a1 = q.a + way(q.a, -s.f * HP), far = Math.abs(x - q.x) + Math.abs(z - q.z); if (far || Math.abs(a1 - q.a) > .01 || q.pop) A.s.push({ q: q, x0: q.x, z0: q.z, x1: x, z1: z, a0: q.a, a1: a1, hop: ev && ev.jump || far > 1.5, pop: q.pop, own: ev && ev.e === 'move' && ev.who === i }); q.pop = 0; });
    if (heart && N.bomb) { var hx = N.bomb.c + .5, hz = N.bomb.r + .5; if (hx !== heart.x || hz !== heart.z) A.s.push({ q: heart, x0: heart.x, z0: heart.z, x1: hx, z1: hz, slide: 1 }); }
    if (king && N.boss) { var kx = N.boss.c + 1, kz = N.boss.r + 1; if (kx !== king.x || kz !== king.z) A.s.push({ q: king, x0: king.x, z0: king.z, x1: kx, z1: kz, hop: ev && ev.jump, big: 1 }); }
    var seen = {}; for (var k in N.bt) { var id = N.bt[k], p = k.split(',').map(Number), b = bugAt[id]; seen[id] = 1; if (!b) { b = bugAt[id] = { x: p[1] + .5, z: p[0] + .5, a: Math.PI + (rnd(id) - .5) * 1.2, s: ms ? 0 : 1, tip: 0, y: 0, id: id }; if (ms) A.b.push({ b: b, born: 1, late: rnd(id * 3) * .4 }); }
      else if (b.x !== p[1] + .5 || b.z !== p[0] + .5) { var dx = p[1] + .5 - b.x, dz = p[0] + .5 - b.z; A.b.push({ b: b, x0: b.x, z0: b.z, x1: p[1] + .5, z1: p[0] + .5, a0: b.a, a1: b.a + way(b.a, Math.atan2(-dx, -dz)), late: rnd(id * 7) * .22 }); } }
    for (id in bugAt) if (!seen[id]) { b = bugAt[id]; delete bugAt[id]; if (ms) dying.push({ b: b, t: 0, ms: calm ? 160 : Math.max(420, Math.min(720, ms * 1.6)), side: rnd(id * 5) > .5 ? 1 : -1 }); }
    if (N.wall !== slagAt) slagTo(N.wall); paintRunes(); gem(); if (ev && ms) effect(ev, ms);
    if (!ms) { A.t = 1; pose(A, 1); bars.forEach(function (b) { b.y = b.want; }); draw(); return Promise.resolve(); }
    return new Promise(function (ok) { A.ok = ok; move = A; go(); });
  }
  function pose(A, t) {
    var e = ease(t); A.s.forEach(function (m) { var q = m.q; q.x = m.x0 + (m.x1 - m.x0) * e; q.z = m.z0 + (m.z1 - m.z0) * e; if (m.a1 !== undefined) q.a = m.a0 + (m.a1 - m.a0) * e;
      if (q.body) { put(q); var sw = calm || t >= 1 ? 0 : Math.sin(t * Math.PI * 4); q.body.rotation.z = m.own ? sw * .13 : 0; q.body.rotation.x = !m.own && !calm && t < 1 && (m.x1 !== m.x0 || m.z1 !== m.z0) ? Math.sin(t * Math.PI) * .2 : 0; q.body.position.y = m.hop ? Math.sin(t * Math.PI) * 1.4 : m.pop ? Math.sin(t * Math.PI) * .5 : m.own ? Math.abs(sw) * .05 : 0; q.key.rotation.z = m.own || m.a0 !== m.a1 ? e * Math.PI : q.key.rotation.z; }
      else { q.g.position.set(q.x, m.hop ? Math.sin(t * Math.PI) * 2.2 : m.big ? Math.abs(Math.sin(t * Math.PI * 2)) * .12 : 0, q.z); q.g.rotation.z = m.big && t < 1 ? Math.sin(t * Math.PI * 2) * .07 : 0; } });
    A.b.forEach(function (m) { var b = m.b, u = Math.max(0, Math.min(1, (t - m.late) / (1 - m.late - (m.born ? .1 : 0)))); if (m.born) { b.s = u < 1 ? Math.min(1.15, u * 1.6) : 1; b.y = Math.sin(u * Math.PI) * .7; } else { var f = ease(u); b.x = m.x0 + (m.x1 - m.x0) * f; b.z = m.z0 + (m.z1 - m.z0) * f; b.a = m.a0 + (m.a1 - m.a0) * Math.min(1, u * 3); b.w = calm || u >= 1 || u <= 0 ? 0 : Math.sin(u * Math.PI * 6) * .2; b.y = calm || u >= 1 ? 0 : Math.abs(Math.sin(u * Math.PI * 6)) * .05; } });
  }
  var MX = null; function bugsTo() {
    MX = MX || { m: new T3.Matrix4(), q: new T3.Quaternion(), e: new T3.Euler(0, 0, 0, 'YXZ'), p: new V3(), s: new V3() }; var n = 0, set = function (b) { MX.e.set(0, b.a, (b.w || 0) + (b.tip || 0)); MX.q.setFromEuler(MX.e); MX.p.set(b.x, .05 + (b.y || 0), b.z); MX.s.setScalar(Math.max(.001, b.s * 1.12)); MX.m.compose(MX.p, MX.q, MX.s); if (n < 160) bugs.setMatrixAt(n++, MX.m); };
    for (var id in bugAt) set(bugAt[id]); dying.forEach(function (d) { set(d.b); }); bugs.count = n; bugs.instanceMatrix.needsUpdate = true;
  }
  function gem() { G.shards.forEach(function (s, n) { var m = glass[n] || (glass[n] = glass3()); m.visible = s.st !== 'gone'; if (s.st === 'carry') { var q = suits[s.by]; if (m.parent !== q.body) q.body.add(m); m.position.set(0, 1.3, 0); m.scale.setScalar(.85); } else { if (m.parent !== scene) scene.add(m); m.position.set(s.c + .5, 0, s.r + .5); m.scale.setScalar(1); } }); }
  function slagTo(w) {
    slagAt = w; if (slag) { scene.remove(slag); slag.geometry.dispose(); slag = null; } if (w > G.H) return; var o = new Heap(), n = 0, z0 = Math.min(w, G.H); o.box('#e8531b', G.W / 2, .2, z0 + (G.H - z0 + 1.4) / 2, G.W + .1, .5, G.H - z0 + 1.4);
    for (var r = z0; r < G.H + 1.4; r++) for (var c = 0; c < G.W; c++) for (var k = 0; k < 3; k++) { n++; o.ball(['#ff8a22', '#ffc43a', '#5a2a20', '#e2431c'][Math.floor(rnd(n) * 4)], c + rnd(n * 3), .42, r + .1 + rnd(n * 5) * .9, .3 + rnd(n * 7) * .16, .14 + rnd(n * 11) * .16, .26 + rnd(n) * .1, 7); } slag = o.mesh(M.glow, true); scene.add(slag);
  }

  /* ---------- hits you can see ---------- */
  function effect(ev, ms) {
    if (ev.e === 'hit' || ev.e === 'kinghit' || ev.e === 'smash') { var q = suits[ev.who], x = ev.c + .5, z = ev.r + .5; if (ev.e === 'kinghit') { x = king.x; z = king.z; } var w = ev.why, o = new Heap(), kind = 'burst';
      if (w === 'fan' || w === 'dash' || w === 'boiler') { kind = 'flame'; [[0, 0, .3, '#ff7a1c'], [-.18, .1, .2, '#ffb52e'], [.18, -.08, .22, '#e2431c'], [0, .02, .17, '#ffe27a']].forEach(function (f, i) { o.add(new T3.ConeGeometry(f[2], f[2] * 2.9, 8), f[3], f[0], f[2] * 1.4 + (i === 3 ? .1 : 0), f[1] + (i === 3 ? .16 : 0)); }); }
      else if (q && (w === 'saw' || w === 'sickle' || w === 'barrage')) { kind = 'fly'; o.rod('#dfe6ee', 0, 0, 0, .28, .28, .04, 0, 0, 0, 18); for (var i = 0; i < 9; i++) o.box('#3a78c8', Math.cos(i * .698) * .3, 0, Math.sin(i * .698) * .3, .12, .04, .12, 0, -i * .698 + .6); }
      else if (q && w === 'dart') { kind = 'fly'; o.ball('#3f9a4d', 0, 0, 0, .1, .1, .26, 10); o.ball('#fff1c4', 0, 0, -.22, .07, .07, .1, 8); }
      else if (q && (w === 'arc' || w === 'coil')) { kind = 'bolt'; var a = new V3(q.x, .8, q.z), b = new V3(x, .3, z), n = 6, p = a; for (i = 1; i <= n; i++) { var t = a.clone().lerp(b, i / n); if (i < n) t.add(new V3((rnd(i + x) - .5) * .5, (rnd(i * 3 + z) - .5) * .4, (rnd(i * 7) - .5) * .5)); var d = t.clone().sub(p), u = new T3.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize()), e = new T3.Euler().setFromQuaternion(u), m = p.clone().add(t).multiplyScalar(.5); o.rod('#ffe45c', m.x, m.y, m.z, .05, .05, d.length() + .04, e.x, e.y, e.z, 5); p = t; } }
      if (kind === 'burst' || !o.size()) star(o); add(o, kind, x, z, q, ms); if (kind !== 'burst') { o = new Heap(); star(o); add(o, 'burst', x, z, q, ms, kind === 'fly' ? .45 : .1); } }
    if (ev.e === 'hurt' && suits[ev.who]) { o = new Heap(); star(o, '#ff5a3a'); add(o, 'burst', suits[ev.who].x, suits[ev.who].z, null, ms); }
  }
  function star(o, c) { for (var i = 0; i < 8; i++) { var u = i * Math.PI / 4; o.add(new T3.ConeGeometry(.07, .34, 4), i % 2 ? c || '#ffd23f' : '#fff7dc', Math.cos(u) * .34, 0, Math.sin(u) * .34, 0, -u, -HP); } }
  function add(o, kind, x, z, q, ms, late) { var m = o.mesh(M.glow); scene.add(m); m.visible = false; fxs.push({ m: m, k: kind, x: x, z: z, x0: q ? q.x : x, z0: q ? q.z : z, t: -(late || 0) * ms, ms: Math.max(260, ms * (kind === 'fly' ? .5 : .95)) }); }
  function fxStep(dt) {
    fxs = fxs.filter(function (f) { f.t += dt; if (f.t < 0) return true; var t = f.t / f.ms; if (t >= 1) { scene.remove(f.m); f.m.geometry.dispose(); return false; } f.m.visible = true;
      if (f.k === 'fly') { f.m.position.set(f.x0 + (f.x - f.x0) * t, .55, f.z0 + (f.z - f.z0) * t); f.m.rotation.y = t * 22; } else if (f.k === 'flame') { f.m.position.set(f.x, 0, f.z); f.m.scale.set(1, .35 + Math.sin(t * Math.PI) * .9, 1); f.m.rotation.y = Math.sin(t * 9) * .4; } else if (f.k === 'burst') { f.m.position.set(f.x, .55, f.z); f.m.scale.setScalar(.5 + t * 1.1); } return true; });
    dying = dying.filter(function (d) { d.t += dt; var t = d.t / d.ms, b = d.b; if (t >= 1) return false; if (t < .3) { b.w = calm ? 0 : Math.sin(t * 90) * .22; b.x += calm ? 0 : Math.sin(t * 70) * .006; } else { var u = Math.min(1, (t - .3) / .35); b.w = 0; b.tip = d.side * Math.PI * ease(u); b.y = Math.sin(u * Math.PI) * .35 + u * .22; if (t > .78) b.s = Math.max(0, 1 - (t - .78) / .22); } return true; });
    bars.forEach(function (b) { if (b.y !== b.want) { var s = dt / 260; b.y = b.y < b.want ? Math.min(b.want, b.y + s) : Math.max(b.want, b.y - s); } b.m.position.y = (b.y - 1) * .6; b.m.visible = b.y > .02; });
  }

  /* ---------- drawing, only while something moves ---------- */
  var tick = 0; function go() { if (!raf && !dead) { tick = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; if (dead) return; var dt = Math.min(60, Math.max(0, now - tick)); tick = now; var ok = null;
    if (move) { move.t = Math.min(1, move.t + dt / move.ms); pose(move, move.t); if (move.t >= 1) { ok = move.ok; move = null; } } fxStep(dt); draw(); if (ok) ok();
    if (move || dying.length || fxs.length || bars.some(function (b) { return b.y !== b.want; })) go();
  }
  function draw() { if (dead || !view) return; bugsTo(); R.info.reset(); R.render(scene, cam); draws++; last = { calls: R.info.render.calls, tris: R.info.render.triangles }; if (window.GXL3 && GXL3.frame) GXL3.frame(); }
  function finish() { if (move) { var m = move; move = null; pose(m, 1); if (m.ok) m.ok(); } }

  /* ---------- the view ---------- */
  function setCam(v) { var W = size[0], H = size[1], d = H / (2 * v.k * Math.tan(FOV * Math.PI / 360)), f = [[0, -1], [-1, 0], [1, 0]][v.turn]; cam.aspect = W / H; cam.near = d * .3; cam.far = d * 3 + 40; cam.position.set(v.x - f[0] * Math.sin(TILT) * d, Math.cos(TILT) * d, v.z - f[1] * Math.sin(TILT) * d); cam.up.set(0, 1, 0); cam.lookAt(v.x, 0, v.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); }
  var PV = new V3(); function project(x, y, z) { PV.set(x, y, z).project(cam); return { x: (PV.x + 1) / 2 * size[0], y: (1 - PV.y) / 2 * size[1] }; }
  function fit(W, H) {
    var v = fitTurn(W, H, 0), w = W > H && G.H > G.W ? fitTurn(W, H, 1) : W < H * 1.3 && G.W > G.H ? fitTurn(W, H, 2) : null; return w && w.k > v.k * 1.08 ? w : v;
  }
  function fitTurn(W, H, turn) {   /* 0: row 0 at the top. 1: row 0 at the right (tall boards on wide screens). 2: the last column at the top (wide boards on the phone) */
    var e = .9, P = [[-e, 0, -e], [G.W + e, 0, -e], [-e, 0, G.H + e], [G.W + e, 0, G.H + e], [0, 1.25, 0], [G.W, 1.25, 0], [0, 1.25, G.H], [G.W, 1.25, G.H]], keep = size, v = { k: 40, x: G.W / 2, z: G.H / 2, turn: turn }; size = [W, H];
    for (var n = 0; n < 14; n++) { setCam(v); var a = 1e9, b = -1e9, c = 1e9, d = -1e9; P.forEach(function (p) { var q = project(p[0], p[1], p[2]); a = Math.min(a, q.x); b = Math.max(b, q.x); c = Math.min(c, q.y); d = Math.max(d, q.y); }); var sx = ((a + b) / 2 - W / 2) / v.k, sy = ((c + d) / 2 - H / 2) / v.k / Math.cos(TILT); if (turn === 1) { v.z -= sx; v.x += sy; } else if (turn === 2) { v.z += sx; v.x -= sy; } else { v.x += sx; v.z += sy; } v.k *= Math.min((W - 4) / (b - a), (H - 4) / (d - c)); }
    setCam(v); if (W < 700) { var low = Math.max(project(0, 0, G.H).y, project(G.W, 0, G.H).y, project(0, 0, 0).y, project(G.W, 0, 0).y), sink = Math.max(0, H - low - 26) * .75 / v.k / Math.cos(TILT); if (turn === 1) v.x -= sink; else if (turn === 2) v.x += sink; else v.z -= sink; }   /* on the phone the board lies near my cards */
    size = keep; if (view) setCam(view); return v;
  }
  function setView(v, W, H) { var t = view ? view.turn : -1; view = v; if (W !== size[0] || H !== size[1]) { size = [W, H]; R.setSize(W, H); } setCam(v); if (hall) hall.scale.y = v.turn === 2 ? .4 : 1; if (t !== v.turn) paintRunes(true); draw(); }
  function light() {
    scene.add(new T3.HemisphereLight('#fff0d8', '#9c7a62', 1.02)); sun = new T3.DirectionalLight('#ffe2b4', 2.05); sun.position.set(G.W / 2 - 9, 17, G.H / 2 - 5); sun.target.position.set(G.W / 2, 0, G.H / 2); sun.castShadow = true; var s = Math.max(G.W, G.H) * .62 + 4, c = sun.shadow.camera; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 1; c.far = 60; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; scene.add(sun, sun.target);
  }
  function rebuild(N) { G = N; clear(); world(); if (view) { setView(fit(size[0], size[1]), size[0], size[1]); } }
  function clear() { scene.traverse(function (o) { if (o.geometry && o.geometry !== M.keyG) o.geometry.dispose(); if (o.shadow && o.shadow.map) o.shadow.map.dispose(); }); scene.clear(); suits = []; king = heart = runes = slag = ghostG = null; runeKey = ''; slagAt = 99; bugAt = {}; dying = []; fxs = []; glass = []; bars = []; }
  function world() {
    light(); yard(); bugs = new T3.InstancedMesh(bugGeo(), M.tin, 160); bugs.frustumCulled = false; bugs.castShadow = true; bugs.receiveShadow = true; scene.add(bugs); G.suits.forEach(suit3); if (G.boss) { king = king3(); king.g.position.set(king.x, 0, king.z); } if (G.bomb) { heart = heart3(); heart.g.position.set(heart.x, 0, heart.z); }
    for (var k in G.bt) { var p = k.split(',').map(Number), id = G.bt[k]; bugAt[id] = { x: p[1] + .5, z: p[0] + .5, a: Math.PI + (rnd(id) - .5) * 1.2, s: 1, id: id }; } gem(); paintRunes(true); if (G.wall <= G.H) slagTo(G.wall); bars.forEach(function (b) { b.y = b.want; b.m.position.y = (b.y - 1) * .6; });
  }
  function hideGhost() { if (ghostG) { scene.remove(ghostG); ghostG.traverse(function (o) { if (o.own) o.geometry.dispose(); }); ghostG = null; } }

  var api = {
    name: '3d',
    mount: function (h, g) { host = h; G = g; R = new T3.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); R.info.autoReset = false; R.setPixelRatio(Math.min(2, Math.max(1, window.devicePixelRatio || 1))); R.outputColorSpace = T3.SRGBColorSpace; R.toneMapping = T3.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap; R.setClearColor('#8f5a31');
      R.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; host.appendChild(R.domElement); R.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (dead) return; dead = true; if (window.GXL3 && GXL3.lost) GXL3.lost(); if (api.onlost) api.onlost(); }); mats(); scene = new T3.Scene(); scene.environment = sky(); cam = new T3.PerspectiveCamera(FOV, 1, 1, 200); world(); },
    fit: fit, setView: setView, project: project, show: show, finish: finish,
    up: function (r, c) { return project(c + .5, 1.3, r + .5); },
    space: function (r, c) { return [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]].map(function (p) { var q = project(p[0], .05, p[1]); return [q.x, q.y]; }); },
    ghost: function (g) { hideGhost(); if (g && suits[g.i]) { ghostG = new T3.Group(); var m = new T3.Mesh(suits[g.i].mesh.geometry, M.chalk); m.position.set(g.c + .5, .02, g.r + .5); m.rotation.y = -g.f * HP; m.scale.setScalar(1.08); m.renderOrder = 3; ghostG.add(m); var o = new Heap(), P = (g.path || []); P.forEach(function (p, i) { o.rod('#ffffff', p[1] + .5, .1, p[0] + .5, .11, .11, .03, 0, 0, 0, 12); var n = P[i + 1]; if (n) for (var k = 1; k < 4; k++) o.rod('#ffffff', p[1] + .5 + (n[1] - p[1]) * k / 4, .1, p[0] + .5 + (n[0] - p[0]) * k / 4, .05, .05, .03, 0, 0, 0, 8); }); if (o.size()) { var t = o.mesh(M.glow); t.own = 1; ghostG.add(t); } var H = g.heart; if (H && H.length > 1) { var e = H[H.length - 1], hg = new Heap(); H.forEach(function (p, i) { var n = H[i + 1]; if (n) for (var k = 0; k < 5; k++) hg.rod('#ffffff', p[1] + .5 + (n[1] - p[1]) * k / 5, .14, p[0] + .5 + (n[0] - p[0]) * k / 5, .07, .07, .03, 0, 0, 0, 8); }); var tr = hg.mesh(M.glow); tr.own = 1; ghostG.add(tr); var ch = heart.g.clone(); ch.traverse(function (o) { if (o.isMesh) o.material = M.chalk; }); ch.position.set(e[1] + .5, .02, e[0] + .5); ch.renderOrder = 3; ghostG.add(ch); } scene.add(ghostG); } draw(); },
    busy: function () { return !!(move || dying.length || fxs.length); },
    stats: function () { return { draws: draws, calls: last.calls, tris: last.tris }; },
    dispose: function () { var was = dead; dead = true; cancelAnimationFrame(raf); if (move && move.ok) move.ok(); move = null; clear(); for (var k in M) if (M[k] && M[k].dispose) { if (M[k].map) M[k].map.dispose(); M[k].dispose(); } if (scene.environment) scene.environment.dispose(); R.dispose(); if (!was) R.forceContextLoss(); R.domElement.remove(); }
  };
  return api;
};
