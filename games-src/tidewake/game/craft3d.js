/* The pieces of the 3D sea (?look=3d): junks and leviathans, modelled after the drawings of chart.js, in the same colours, with the same ink line.
   Loaded only with sea3d.js (models/sea3d.js, joined by build.py). Drawing only. One unit = one square, y up, a junk sails towards +x, a leviathan looks at +z. */
var CRAFT3 = (function () { 'use strict';
  var T = THREE, INK3D = '#10262d', M4 = function () { return new T.Matrix4(); };
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }   /* plain screen colours: the shaders below write them as they are */
  function blend(a, b, k) { var p = rgb(a), q = rgb(b); return '#' + p.map(function (v, i) { return ('0' + Math.round((v + (q[i] - v) * k) * 255).toString(16)).slice(-2); }).join(''); }

  /* clay: shapes with their colour and their ink line in ONE geometry (the line is the same shape, a little larger, turned inside out) */
  function Clay() { var o = this; o.p = []; o.n = []; o.c = []; o.i = []; }
  Clay.prototype.add = function (geo, hex, m, ink) {
    var o = this, P = geo.attributes.position, N = geo.attributes.normal, I = geo.index ? geo.index.array : null, n = P.count, v = new T.Vector3(), w = new T.Vector3(), nm = new T.Matrix3(), flip = 0, i;
    m = m || M4(); nm.getNormalMatrix(m); flip = m.determinant() < 0; if (!I) { I = []; for (i = 0; i < n; i++) I.push(i); } ink = ink == null ? .014 : ink;
    for (var pass = 0; pass < (ink ? 2 : 1); pass++) { var base = o.p.length / 3, col = rgb(pass ? INK3D : hex), turn = !!pass !== !!flip;
      for (i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); w.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); if (pass) v.addScaledVector(w, ink); o.p.push(v.x, v.y, v.z); if (pass) o.n.push(0, 0, 0); else o.n.push(w.x, w.y, w.z); o.c.push(col[0], col[1], col[2]); }
      for (i = 0; i < I.length; i += 3) turn ? o.i.push(base + I[i], base + I[i + 2], base + I[i + 1]) : o.i.push(base + I[i], base + I[i + 1], base + I[i + 2]); }
    geo.dispose(); return o; };
  Clay.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; };
  function at(x, y, z, sx, sy, sz, rx, ry, rz) { return M4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx, sy == null ? sx : sy, sz == null ? sx : sz)); }
  function ball(a, b) { return new T.SphereGeometry(1, a || 14, b || 10); }
  function pipe(pts, r0, r1, n) {   /* a tube along a curve, thinner towards its end */
    var cv = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), g = new T.TubeGeometry(cv, n || 12, 1, 9), P = g.attributes.position, N = g.attributes.normal, k = 0, s = n || 12;
    for (var i = 0; i <= s; i++) { var c = cv.getPointAt(i / s), r = r0 + (r1 - r0) * i / s; for (var j = 0; j <= 9; j++, k++) P.setXYZ(k, c.x + N.getX(k) * r, c.y + N.getY(k) * r, c.z + N.getZ(k) * r); } return g; }

  /* one light, three flat tones; an ink line has no normal and stays as it is */
  function toon(o) { o = o || {}; return new T.ShaderMaterial({ transparent: !!o.ghost, depthWrite: true, uniforms: { uA: { value: o.ghost || 1 }, uTint: { value: new T.Vector4(1, 1, 1, 0) } },
    vertexShader: 'attribute vec3 color;varying vec3 vC,vN;void main(){vC=color;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vC,vN;uniform float uA;uniform vec4 uTint;void main(){float n=length(vN),l=n>.01?dot(vN/n,normalize(vec3(-.45,.8,.5))):.5;float k=mix(.7,.9,smoothstep(-.12,-.06,l));k=mix(k,1.05,smoothstep(.42,.48,l));gl_FragColor=vec4(mix(vC*k,uTint.rgb,uTint.a),uA);}' }); }

  /* ---------- the junk: a hull of planks; mast, sails and pennant are the game's own drawing (chart.js junkArt), bellied by the wind ---------- */
  function hullOf(wood, sail) {
    var c = new Clay(), n = 16, m = 8, p = [], idx = [], X = function (t) { return -.4 + t * .82; };
    var W = function (t) { return .155 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .62) * (t > .97 ? .25 : 1); }, top = function (t) { return .115 + .1 * Math.pow(Math.abs(t - .45) / .55, 2.4); }, low = function (t) { return -.07 + .1 * Math.pow(Math.max(0, t - .55) / .45, 2); };
    for (var i = 0; i <= n; i++) for (var j = 0; j <= m; j++) { var t = i / n, a = j / m * Math.PI; p.push(X(t), top(t) - (top(t) - low(t)) * Math.pow(Math.sin(a), .7), -W(t) * Math.cos(a)); }
    for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var q = i * (m + 1) + j, r = q + m + 1; idx.push(q, q + 1, r, r, q + 1, r + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); c.add(g, wood[0], null, .016);
    p = []; idx = []; for (i = 0; i <= n; i++) { t = i / n; p.push(X(t), top(t) - .03, -W(t) * .93, X(t), top(t) - .03, W(t) * .93); if (i < n) { q = i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); c.add(g, blend(wood[0], '#ffe9bd', .42), null, 0);
    [-1, 1].forEach(function (s) { var L = []; for (i = 0; i <= 10; i++) { t = i / 10; L.push([X(t), top(t), s * W(t)]); } c.add(pipe(L, .016, .016, 16), sail, null, .008); });
    c.add(new T.BoxGeometry(.13, .09, .19), wood[1], at(-.31, .2, 0, 1), .012); c.add(new T.BoxGeometry(.17, .025, .24), sail, at(-.31, .255, 0, 1), .01);   /* the stern house, its roof in the captain's colour */
    return c.geo(); }
  function bowOf(sail) { return new Clay().add(new T.ConeGeometry(.1, .17, 3), sail, at(.56, .03, 0, 1, 1, .5, 0, 0, -Math.PI / 2), .02).geo(); }   /* the pointer in front of the junk, as on the chart: it alone turns with the course */
  function rigOf() {   /* a sheet for the upper part of the drawing: x -.46 .. .46, y .1 (deck) .. -.5 (mast top) */
    var g = new T.PlaneGeometry(.92, .62, 10, 6), P = g.attributes.position, U = g.attributes.uv; for (var i = 0; i < P.count; i++) { var x = P.getX(i), y = P.getY(i) + .19; U.setXY(i, x / .92 + .5, (y + .42) / .92); P.setXYZ(i, x, y + .12, .07 * Math.cos((x - .02) * 4.2) * Math.sin(Math.max(0, y + .12) * 4.6)); }
    return g; }
  function rigTex(color, look, done) {
    var a = TWLOOK.junkArt(color, look), k = a.indexOf('<path d="M-.4 .02L'); if (k > 0) a = a.slice(0, k);
    return picture(a, -.46, -.5, .92, 256, done); }
  /* any drawing of the game (SVG, as a string) as a texture */
  function picture(body, x, y, w, px, done) {
    var c = document.createElement('canvas'), t = new T.CanvasTexture(c), im = new Image(); c.width = c.height = px; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    im.onload = function () { c.getContext('2d').drawImage(im, 0, 0, px, px); t.needsUpdate = true; if (done) done(); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="' + [x, y, w, w].join(' ') + '">' + body + '</svg>'); return t; }

  /* ---------- the ten leviathans: kind of head, body, belly (the colours of chart.js LK) ---------- */
  var KIN = [[0, '#3a3470', '#7d78bd'], [1, '#7a2f55', '#c98aa4'], [0, '#1f4b4d', '#6fa79a'], [1, '#3a3470', '#7d78bd'], [1, '#1f4b4d', '#6fa79a'], [0, '#7a2f55', '#c98aa4'], [1, '#5b3a1f', '#c39a63'], [0, '#5b3a1f', '#c39a63'], [2, '#235a5e', '#8fc0a8'], [0, '#1c1a24', '#77708a']];
  var beasts = {};
  function beastGeo(id) {
    if (beasts[id]) return beasts[id]; var k = KIN[id] || KIN[0], b = blend(k[1], k[2], .16), p = k[2], c = new Clay(), head = at(0, .3, .02, 1, 1, 1, -.62), h = function (m) { return head.clone().multiply(m); };   /* the face is lifted towards the eye that looks down on it */
    [-1, 1].forEach(function (s) {   /* the back comes up on both sides, fins on it */
      c.add(pipe([[s * .17, -.2, -.02], [s * .2, .1, -.04], [s * .3, .2, -.05], [s * .4, .1, -.03], [s * .44, -.2, .02]], .095, .07, 14), b);
      [[.24, .27, .3], [.33, .275, -.1], [.41, .2, -.65]].forEach(function (f) { c.add(new T.ConeGeometry(.045, .12, 4), p, at(s * f[0], f[1], -.05, 1, 1, .5, 0, 0, s * f[2]), .01); }); });
    c.add(pipe([[0, -.25, -.06], [0, .05, -.05], [0, .32, -.02]], .17, .14, 8), b);
    if (k[0] === 2) {   /* the old turtle with one great eye */
      c.add(ball(18, 12), b, h(at(0, .1, 0, .29, .3, .22))); c.add(ball(16, 12), '#fff3c8', h(at(0, .14, .13, .155, .155, .11))); c.add(ball(10, 8), INK3D, h(at(0, .14, .225, .075, .075, .03)), 0); c.add(ball(6, 5), '#ffffff', h(at(-.03, .175, .25, .024, .024, .012)), 0);
      c.add(pipe([[-.18, -.07, .13], [0, -.13, .2], [.18, -.07, .13]], .014, .014, 8), INK3D, head, 0); c.add(pipe([[-.17, .34, .06], [0, .41, .06], [.17, .34, .06]], .026, .026, 8), p, head); [[-.2, .25], [.21, .22], [-.23, .02]].forEach(function (q) { c.add(ball(8, 6), p, h(at(q[0], q[1], .11, .035, .035, .02)), 0); });
    } else {
      c.add(ball(18, 12), b, h(at(0, .1, 0, .245, .22, .2))); c.add(ball(16, 10), p, h(at(0, -.015, .14, .155, .105, .13)));
      c.add(ball(12, 8), INK3D, h(at(0, -.045, .2, .11, .035, .075)), 0); [-.07, -.024, .024, .07].forEach(function (x) { c.add(new T.ConeGeometry(.02, .05, 4), '#ffffff', h(at(x, -.055, .262 - Math.abs(x) * .3, 1, 1, 1, Math.PI)), 0); });
      [-1, 1].forEach(function (s) {
        c.add(ball(6, 5), INK3D, h(at(s * .05, .045, .25, .015)), 0);
        c.add(ball(12, 8), '#ffcb3a', h(at(s * .115, .135, .155, .075, .05, .04, 0, s * .45, s * .42)), .012); c.add(ball(8, 6), INK3D, h(at(s * .105, .128, .193, .025, .032, .014, 0, s * .4, 0)), 0);
        c.add(new T.BoxGeometry(.17, .035, .06), b, h(at(s * .115, .195, .165, 1, 1, 1, 0, s * .4, s * .42)), .01); });
      if (id === 9) [-.27, -.16, -.055, .055, .16, .27].forEach(function (x, i) { c.add(new T.ConeGeometry(.055, i % 2 ? .22 : .17, 4), '#d8604a', h(at(x, .33 - Math.abs(x) * .45, 0, 1, 1, .6, 0, 0, -x * 2)), .012); });
      else if (k[0] === 0) [-1, 1].forEach(function (s) { c.add(pipe([[s * .13, .24, 0], [s * .25, .29, 0], [s * .33, .4, .02], [s * .33, .52, .06]], .062, .008, 10), '#f3e3b8', head, .012); });
      else [-.3, -.2, -.1, 0, .1, .2, .3].forEach(function (x, i) { c.add(new T.ConeGeometry(.06, i % 2 ? .15 : .24, 4), p, h(at(x * .86, .34 - x * x * 2.1, 0, 1, 1, .45, 0, 0, -x * 3)), .012); });
    }
    return beasts[id] = c.geo(); }
  return { rgb: rgb, blend: blend, Clay: Clay, at: at, ball: ball, pipe: pipe, toon: toon, hull: hullOf, bow: bowOf, rig: rigOf, rigTex: rigTex, picture: picture, beast: beastGeo, ink: INK3D, free: function () { for (var k in beasts) beasts[k].dispose(); beasts = {}; } };
})();
