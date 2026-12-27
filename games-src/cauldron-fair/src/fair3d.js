/* The fair around the pot (?look=3d, joined into models/pot3d.js): tents, stalls, bunting, lanterns and folk, modelled after the painted table
   and inked like it. Everything that stands still is one mesh. Also here: Mold, which glues shapes into one mesh with a dark ink line around each.
   World: x right, y up, z towards the player; one space of the track = 1; the pot's rim lies at y = 0, the ground at GROUND. */
(function () { 'use strict';
var T = THREE, GROUND = -6, INK = new T.Color('#2a1608'), rnd = function (n) { return function () { return (n = n * 16807 % 2147483647) / 2147483647; }; };
var C3 = window.C3 = { GROUND: GROUND, rnd: rnd };

// ---------- Mold: many shapes, one mesh. at = [x, y, z, rx, ry, rz, sx, sy, sz]; o.ink = width of the ink line, o.paint(x, y, z) = a colour per corner of the shape
function Mold() { this.p = []; this.n = []; this.c = []; this.u = []; this.at = new T.Matrix4(); this.cell = [.5, .5]; }
Mold.prototype.add = function (geo, at, col, o) {
  o = o || {}; at = at || []; var g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, box = /^Box/.test(geo.type), i, k, v = new T.Vector3(), w = new T.Vector3(), c = new T.Color(col), cc = new T.Color();
  var m = new T.Matrix4().compose(new T.Vector3(at[0] || 0, at[1] || 0, at[2] || 0), new T.Quaternion().setFromEuler(new T.Euler(at[3] || 0, at[4] || 0, at[5] || 0)), new T.Vector3(at[6] === undefined ? 1 : at[6], at[7] === undefined ? 1 : at[7], at[8] === undefined ? 1 : at[8])).premultiply(this.at), nm = new T.Matrix3().getNormalMatrix(m);
  for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (o.paint) { cc.set(o.paint(v.x, v.y, v.z, i)); } else cc.copy(c); w.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); v.applyMatrix4(m);
    this.p.push(v.x, v.y, v.z); this.n.push(w.x, w.y, w.z); this.c.push(cc.r, cc.g, cc.b); if (o.uv) { var q = o.uv(P.getX(i), P.getY(i), P.getZ(i)); this.u.push(q[0], q[1]); } else this.u.push(this.cell[0], this.cell[1]); }
  if (o.ink) for (i = 0; i < P.count; i += 3) for (k = 2; k >= 0; k--) { v.fromBufferAttribute(P, i + k); if (box) w.set(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)); else w.fromBufferAttribute(N, i + k); w.applyMatrix3(nm).normalize(); if (!(w.lengthSq() > .5)) w.set(0, 0, 0); v.applyMatrix4(m).addScaledVector(w, o.ink * (box ? 1.5 : 1));
    this.p.push(v.x, v.y, v.z); this.n.push(0, 1, 0); this.c.push(INK.r, INK.g, INK.b); this.u.push(this.cell[0], this.cell[1]); }
  return this; };
Mold.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.computeBoundingSphere(); return g; };
C3.Mold = Mold;
C3.turned = function (pts, seg) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 24); };
C3.picture = function (w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
C3.softDot = function (stops) { return C3.picture(64, 64, function (x) { var g = x.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); };

// ---------- the pieces of the fair
var lamps = [];
function tent(m, x, z, r, h, a, b, flag, turn) {
  var n = 18, wall = h * .52, y = GROUND, st = function (px, py, pz, i) { return Math.floor(i / 6) % 2 ? a : b; }, k;   // one stripe = one side of the cone
  m.add(new T.CylinderGeometry(r * .94, r * 1.04, wall, n, 1, true), [x, y + wall / 2, z, 0, turn || 0, 0], a, { paint: st, ink: .07 });
  m.add(new T.CylinderGeometry(.05, r * 1.16, h - wall, n, 1, true), [x, y + wall + (h - wall) / 2, z, 0, turn || 0, 0], a, { paint: st, ink: .07 });
  for (k = 0; k < n; k++) { var an = (turn || 0) + (k + .5) / n * Math.PI * 2; m.add(new T.CircleGeometry(r * .2, 8, Math.PI, Math.PI), [x + Math.sin(an) * r * 1.15, y + wall + .03, z + Math.cos(an) * r * 1.15, 0, an, 0], k % 2 ? a : b); }
  var ao = Math.atan2(-x, 4 - z); m.add(new T.PlaneGeometry(r * .62, wall * .86), [x + Math.sin(ao) * r * 1.03, y + wall * .43, z + Math.cos(ao) * r * 1.03, 0, ao, 0], '#ffcf7a');   // the lit way in, turned to the pot
  m.add(new T.CylinderGeometry(.05, .05, 1.1, 6), [x, y + h + .5, z], '#6b3f1c'); m.add(new T.ConeGeometry(.32, 1, 3), [x + .5, y + h + .82, z, 0, 0, -Math.PI / 2, .7, 1, .12], flag, { ink: .04 }); }
function barrel(m, x, z, s) { m.add(C3.turned([[0, 0], [.42, 0], [.54, .5], [.42, 1], [.36, 1], [.36, .92], [0, .92]], 14), [x, GROUND, z, 0, 0, 0, s, s, s], '#9a6234', { paint: function (X, Y) { return Y > .2 && Y < .8 ? '#a56c3a' : '#6e4322'; }, ink: .05 }); }
function crate(m, x, z, s, fill, ry) { m.add(new T.BoxGeometry(1, .7, 1), [x, GROUND + .35 * s, z, 0, ry || 0, 0, s, s, s], '#a87443', { ink: .05 }); var r = rnd(Math.round(x * 91 + z * 37) + 900); for (var i = 0; i < 9; i++) m.add(new T.IcosahedronGeometry(.19, 1), [x + (r() - .5) * .62 * s, GROUND + .74 * s, z + (r() - .5) * .62 * s, 0, 0, 0, s, s, s], fill, { ink: .03 }); }
function stall(m, x, z, ry, a, b) { var keep = m.at.clone(); m.at.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, GROUND, z));
  m.add(new T.BoxGeometry(4, 1.1, 1.5), [0, .55, 0], '#8a5a32', { ink: .06 }); m.add(new T.BoxGeometry(4.3, .16, 1.8), [0, 1.18, 0], '#b98150', { ink: .05 });
  [[-2, .8], [2, .8], [-2, -.8], [2, -.8]].forEach(function (p) { m.add(new T.BoxGeometry(.16, 3.1, .16), [p[0], 1.55, p[1]], '#6b3f1c', { ink: .04 }); });
  for (var i = 0; i < 8; i++) m.add(new T.BoxGeometry(.56, .09, 1.9), [-1.96 + i * .56, 3.2, .12, .36, 0, 0], i % 2 ? a : b, { ink: .035 });
  var goods = ['#e8862e', '#d6392f', '#3fa04a', '#f2c230', '#8a55c4', '#3b82d6']; for (i = 0; i < 7; i++) { var X = -1.7 + i * .56; if (i % 2) m.add(C3.turned([[0, 0], [.17, 0], [.2, .2], [.08, .36], [.08, .5], [0, .5]], 10), [X, 1.26, .5], goods[i % 6], { ink: .03 }); else m.add(new T.IcosahedronGeometry(.2, 1), [X, 1.44, .45], goods[i % 6], { ink: .03 }); }
  lamp(m, -1.7, 2.6, 1.05); m.at.copy(keep); }
function lamp(m, x, y, z) { m.add(new T.CylinderGeometry(.16, .2, .42, 6), [x, y, z], '#ffd27a', { ink: .05 }); m.add(new T.ConeGeometry(.24, .18, 6), [x, y + .3, z], '#5a3a20', { ink: .03 }); var v = new T.Vector3(x, y, z).applyMatrix4(m.at); lamps.push(v); }
function bunting(m, A, B, sag, seed) { var cols = ['#d6392f', '#f2c230', '#3b6fb6', '#efe0c0'], n = Math.round(A.distanceTo(B) / .85), i, prev = null, at = function (t) { return new T.Vector3().lerpVectors(A, B, t).setY(A.y + (B.y - A.y) * t - Math.sin(Math.PI * t) * sag); }, ang = Math.atan2(-(B.z - A.z), B.x - A.x);
  for (i = 0; i <= n; i++) { var p = at(i / n); if (prev) { var d = prev.distanceTo(p), mid = prev.clone().add(p).multiplyScalar(.5); m.add(new T.CylinderGeometry(.035, .035, d, 4), [mid.x, mid.y, mid.z, 0, ang, Math.atan2(p.y - prev.y, Math.hypot(p.x - prev.x, p.z - prev.z)) - Math.PI / 2], '#4a2f1a');
      if ((i + seed) % 6 === 3) lamp(m, mid.x, mid.y - .4, mid.z); else m.add(new T.ConeGeometry(.3, .72, 3), [mid.x, mid.y - .36, mid.z, Math.PI, ang, 0, 1, 1, .1], cols[(i + seed) % 4], { ink: .035 }); } prev = p; } }
function pole(m, x, z, h) { m.add(new T.CylinderGeometry(.11, .15, h, 8), [x, GROUND + h / 2, z], '#7a4a26', { ink: .05 }); return new T.Vector3(x, GROUND + h - .1, z); }
function groundPicture() { return C3.picture(1024, 1024, function (x, w) { var r = rnd(77), i, blob = function (cx, cy, s, col, a) { x.globalAlpha = a; x.fillStyle = col; x.beginPath(); for (var k = 0; k <= 14; k++) { var q = k / 14 * 6.283, d = s * (.78 + .3 * r()); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(q) * d * 1.3, cy + Math.sin(q) * d); } x.fill(); x.globalAlpha = 1; };
  x.fillStyle = '#6f8a45'; x.fillRect(0, 0, w, w); for (i = 0; i < 70; i++) blob(r() * w, r() * w, 40 + r() * 70, r() > .5 ? '#7d9850' : '#5f7a3c', .45);
  blob(512, 520, 300, '#c9a06a', 1); blob(512, 520, 270, '#d8b27c', .9); for (i = 0; i < 26; i++) { var a = r() * 6.28, d = r() * 330; blob(512 + Math.cos(a) * d, 520 + Math.sin(a) * d * .9, 18 + r() * 46, r() > .4 ? '#e0bf8c' : '#b98d58', .4); }
  x.strokeStyle = '#4c6130'; x.lineWidth = 2.5; x.lineCap = 'round'; for (i = 0; i < 420; i++) { var gx = r() * w, gy = r() * w; if (Math.hypot(gx - 512, gy - 520) < 330) continue; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx - 4 + r() * 8, gy - 9 - r() * 8); x.stroke(); }
  x.strokeStyle = '#9a7244'; for (i = 0; i < 60; i++) { gx = 512 + (r() - .5) * 560; gy = 520 + (r() - .5) * 480; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + 8 + r() * 14, gy + r() * 3); x.stroke(); } }); }

/* the whole fair in a group; wide = laptop: room for stalls and tents beside the pot */
C3.fair = function (wide) {
  lamps = []; var g = new T.Group(), m = new Mold(), mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.FrontSide });
  if (wide) {
    tent(m, -14.2, -7.4, 3.3, 6.4, '#c8412f', '#f3e2c0', '#d6392f', .2); tent(m, -17.2, 1.6, 3.1, 5.8, '#c8412f', '#f3e2c0', '#efe0c0', .5); tent(m, 14.4, -7.2, 3.3, 6.4, '#7f9a34', '#efd766', '#3fa04a', .1); tent(m, 17.4, 1.8, 3.1, 5.8, '#7f9a34', '#efd766', '#f2c230', .3); tent(m, -4.6, -16.5, 3, 6, '#3b6fb6', '#f3e2c0', '#f2c230', .1); tent(m, 6, -17, 3, 6, '#8a55c4', '#f3e2c0', '#d6392f', .4);
    stall(m, -9.6, -10.4, .35, '#3b6fb6', '#8fb4de'); stall(m, 9.8, -10.2, -.35, '#d6392f', '#f3e2c0'); stall(m, -12.6, 7.6, .75, '#d6392f', '#f2c230'); stall(m, 12.8, 7.4, -.75, '#3fa04a', '#f3e2c0');
    barrel(m, -9.5, 9.3, 1.2); barrel(m, -10.6, 10.2, 1.1); crate(m, -13.6, 4.6, 1.2, '#d6392f', .4); barrel(m, 10.2, 9.4, 1.2); crate(m, 14.6, 4.7, 1.2, '#e8862e', -.3); crate(m, 9, 10.4, 1.1, '#3fa04a', .2); barrel(m, 13, -5, 1); crate(m, -11.6, -5.2, 1.1, '#f2c230', .5);
    var a = pole(m, -11.6, -7, 9.4), b = pole(m, 0, -13.5, 9.6), c = pole(m, 11.6, -7, 9.4), d = pole(m, -18.5, 4.5, 8.6), e = pole(m, 18.5, 4.5, 8.6);
    bunting(m, a, b, 1.3, 0); bunting(m, b, c, 1.3, 2); bunting(m, d, a, 1.4, 1); bunting(m, c, e, 1.4, 3);
  } else {
    tent(m, -6.9, -11.6, 2.5, 5.6, '#c8412f', '#f3e2c0', '#d6392f', .2); tent(m, 6.9, -11.4, 2.5, 5.6, '#7f9a34', '#efd766', '#3fa04a', .1); tent(m, 0, -16.5, 2.6, 5.6, '#3b6fb6', '#f3e2c0', '#f2c230', .1); stall(m, -9.4, -5.4, .9, '#d6392f', '#f2c230'); stall(m, 9.4, -5.4, -.9, '#3fa04a', '#f3e2c0');
    var p = pole(m, -8.4, -8.2, 8.4), q = pole(m, 8.4, -8.2, 8.4); bunting(m, p, q, 1.5, 0); barrel(m, 7.6, 6.8, 1.1); crate(m, 9, 7.6, 1.1, '#d6392f', .3);
  }
  var fair = new T.Mesh(m.geo(), mat); fair.castShadow = fair.receiveShadow = true; g.add(fair);
  var gm = new T.Mesh(new T.PlaneGeometry(64, 64), new T.MeshLambertMaterial({ map: groundPicture() })); gm.rotation.x = -Math.PI / 2; gm.position.set(0, GROUND, -1); gm.receiveShadow = true; g.add(gm);
  // folk: one little figure, many coats
  var f = new Mold(), f2 = new Mold(); f.add(C3.turned([[0, 0], [.34, 0], [.3, .3], [.14, .95], [0, .98]], 10), [], '#ffffff', { ink: .04 }); f2.add(new T.SphereGeometry(.24, 12, 9), [0, 1.12, 0], '#f0c79c', { ink: .035 }); f.add(new T.CylinderGeometry(.27, .29, .05, 12), [0, 1.27, -.07, -.3], '#ffffff', { ink: .03 }); f.add(new T.ConeGeometry(.19, .42, 10), [0, 1.46, -.15, -.35], '#ffffff', { ink: .03 }); f2.add(new T.SphereGeometry(.035, 6, 5), [.085, 1.16, .2], '#2a1608'); f2.add(new T.SphereGeometry(.035, 6, 5), [-.085, 1.16, .2], '#2a1608'); f2.add(new T.SphereGeometry(.05, 6, 5), [0, 1.08, .22], '#e59a7a');
  var spots = wide ? [[-9, -2.6], [-9.9, -2], [10.2, -2.2], [-11.4, 2.6], [11.2, 2.9], [10.3, 3.5], [-4.2, -11.4], [3.6, -11.2], [4.6, -10.6], [-8.6, 5.6]] : [[-3.4, -10.4], [-2.4, -10.9], [2.8, -10.6], [7.8, -7.6], [-7.8, -7.2]], coats = ['#3b6fb6', '#d6392f', '#8a55c4', '#3fa04a', '#e8b425'];
  var folk = new T.InstancedMesh(f.geo(), new T.MeshLambertMaterial({ vertexColors: true }), spots.length), o = new T.Object3D(); folk.castShadow = true; folk.frustumCulled = false; spots.forEach(function (s, i) { folk.setColorAt(i, new T.Color(coats[i % 5])); }); g.add(folk); var skin = new T.InstancedMesh(f2.geo(), folk.material.clone(), spots.length); skin.instanceMatrix = folk.instanceMatrix; skin.frustumCulled = false; g.add(skin);
  C3.folk = function (now, jump) { spots.forEach(function (s, i) { var h = Math.abs(Math.sin(now * .0016 + i * 1.7)) * .06 + (jump > 0 ? Math.abs(Math.sin(jump * 9 + i)) * 1.5 * jump : 0); o.position.set(s[0], GROUND + h, s[1]); o.rotation.set(0, Math.atan2(-s[0], -s[1]) + Math.sin(now * .0005 + i) * .4, 0); o.scale.setScalar(1.15 - (i % 3) * .14); o.updateMatrix(); folk.setMatrixAt(i, o.matrix); }); folk.instanceMatrix.needsUpdate = true; }; C3.folk(0, 0);
  var glow = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: C3.softDot([[0, 'rgba(255,214,130,.95)'], [.25, 'rgba(255,170,70,.4)'], [1, 'rgba(255,140,40,0)']]), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), lamps.length); glow.frustumCulled = false; g.add(glow);
  C3.glow = function (cam, s) { glow.visible = s > .02; glow.material.opacity = s; lamps.forEach(function (v, i) { o.position.copy(v); o.quaternion.copy(cam.quaternion); o.scale.setScalar(3.1); o.updateMatrix(); glow.setMatrixAt(i, o.matrix); }); glow.instanceMatrix.needsUpdate = true; };
  return g; };

/* the light of the hour: the first third of the days is morning, then a golden evening, then lantern night */
C3.HOURS = [
  { sky: '#cfe4ff', earth: '#b8936a', hemi: 1.7, sun: '#fff0d0', sunI: 2.1, lamp: 0, back: '#6f8a45' },
  { sky: '#ffdcc4', earth: '#8a627a', hemi: 1.4, sun: '#ffb684', sunI: 1.55, lamp: .55, back: '#5a5238' },
  { sky: '#6a72c8', earth: '#4a3560', hemi: 1.15, sun: '#8a90e8', sunI: .75, lamp: 1, back: '#241d3c' }];
})();
