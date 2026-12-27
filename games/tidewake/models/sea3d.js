/* The pieces of the 3D sea (the normal look): junks and leviathans, modelled after the drawings of chart.js, in the same colours, with the same ink line.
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
    var cv = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), g = new T.TubeGeometry(cv, n || 12, 1, 6), P = g.attributes.position, N = g.attributes.normal, k = 0, s = n || 12;
    for (var i = 0; i <= s; i++) { var c = cv.getPointAt(i / s), r = r0 + (r1 - r0) * i / s; for (var j = 0; j <= 6; j++, k++) P.setXYZ(k, c.x + N.getX(k) * r, c.y + N.getY(k) * r, c.z + N.getZ(k) * r); } return g; }

  /* one light, three flat tones; an ink line has no normal and stays as it is */
  function toon(o) { o = o || {}; return new T.ShaderMaterial({ transparent: !!o.ghost, depthWrite: true, uniforms: { uA: { value: o.ghost || 1 }, uTint: { value: new T.Vector4(1, 1, 1, 0) } },
    vertexShader: 'attribute vec3 color;varying vec3 vC,vN;void main(){vC=color;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vC,vN;uniform float uA;uniform vec4 uTint;void main(){float n=length(vN),l=n>.01?dot(vN/n,normalize(vec3(-.45,.8,.5))):.5;float k=mix(.7,.9,smoothstep(-.12,-.06,l));k=mix(k,1.05,smoothstep(.42,.48,l));gl_FragColor=vec4(mix(vC*k,uTint.rgb,uTint.a),uA);}' }); }

  /* ---------- the junk: a hull of planks; mast, sails and pennant are the game's own drawing (chart.js junkArt), bellied by the wind ---------- */
  function hullOf(wood, sail) {
    var c = new Clay(), n = 12, m = 6, p = [], idx = [], X = function (t) { return -.4 + t * .82; };
    var W = function (t) { return .155 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .62) * (t > .97 ? .25 : 1); }, top = function (t) { return .115 + .1 * Math.pow(Math.abs(t - .45) / .55, 2.4); }, low = function (t) { return -.07 + .1 * Math.pow(Math.max(0, t - .55) / .45, 2); };
    for (var i = 0; i <= n; i++) for (var j = 0; j <= m; j++) { var t = i / n, a = j / m * Math.PI; p.push(X(t), top(t) - (top(t) - low(t)) * Math.pow(Math.sin(a), .7), -W(t) * Math.cos(a)); }
    for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var q = i * (m + 1) + j, r = q + m + 1; idx.push(q, q + 1, r, r, q + 1, r + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); c.add(g, wood[0], null, .016);
    p = []; idx = []; for (i = 0; i <= n; i++) { t = i / n; p.push(X(t), top(t) - .03, -W(t) * .93, X(t), top(t) - .03, W(t) * .93); if (i < n) { q = i * 2; idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); c.add(g, blend(wood[0], '#ffe9bd', .42), null, 0);
    [-1, 1].forEach(function (s) { var L = []; for (i = 0; i <= 10; i++) { t = i / 10; L.push([X(t), top(t), s * W(t)]); } c.add(pipe(L, .016, .016, 10), sail, null, .008); });
    c.add(new T.BoxGeometry(.13, .09, .19), wood[1], at(-.31, .2, 0, 1), .012); c.add(new T.BoxGeometry(.17, .025, .24), sail, at(-.31, .255, 0, 1), .01);   /* the stern house, its roof in the captain's colour */
    return c.geo(); }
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
      c.add(pipe([[s * .17, -.2, -.02], [s * .2, .1, -.04], [s * .3, .2, -.05], [s * .4, .1, -.03], [s * .44, -.2, .02]], .095, .07, 9), b);
      [[.24, .27, .3], [.33, .275, -.1], [.41, .2, -.65]].forEach(function (f) { c.add(new T.ConeGeometry(.045, .12, 4), p, at(s * f[0], f[1], -.05, 1, 1, .5, 0, 0, s * f[2]), .01); }); });
    c.add(pipe([[0, -.25, -.06], [0, .05, -.05], [0, .32, -.02]], .17, .14, 5), b);
    if (k[0] === 2) {   /* the old turtle with one great eye */
      c.add(ball(12, 8), b, h(at(0, .1, 0, .29, .3, .22))); c.add(ball(10, 7), '#fff3c8', h(at(0, .14, .13, .155, .155, .11))); c.add(ball(8, 6), INK3D, h(at(0, .14, .225, .075, .075, .03)), 0); c.add(ball(5, 4), '#ffffff', h(at(-.03, .175, .25, .024, .024, .012)), 0);
      c.add(pipe([[-.18, -.07, .13], [0, -.13, .2], [.18, -.07, .13]], .014, .014, 6), INK3D, head, 0); c.add(pipe([[-.17, .34, .06], [0, .41, .06], [.17, .34, .06]], .026, .026, 6), p, head); [[-.2, .25], [.21, .22], [-.23, .02]].forEach(function (q) { c.add(ball(6, 5), p, h(at(q[0], q[1], .11, .035, .035, .02)), 0); });
    } else {
      c.add(ball(12, 8), b, h(at(0, .1, 0, .245, .22, .2))); c.add(ball(10, 7), p, h(at(0, -.015, .14, .155, .105, .13)));
      c.add(ball(8, 6), INK3D, h(at(0, -.045, .2, .11, .035, .075)), 0); [-.07, -.024, .024, .07].forEach(function (x) { c.add(new T.ConeGeometry(.02, .05, 4), '#ffffff', h(at(x, -.055, .262 - Math.abs(x) * .3, 1, 1, 1, Math.PI)), 0); });
      [-1, 1].forEach(function (s) {
        c.add(ball(5, 4), INK3D, h(at(s * .05, .045, .25, .015)), 0);
        c.add(ball(8, 6), '#ffcb3a', h(at(s * .115, .135, .155, .075, .05, .04, 0, s * .45, s * .42)), .012); c.add(ball(6, 5), INK3D, h(at(s * .105, .128, .193, .025, .032, .014, 0, s * .4, 0)), 0);
        c.add(new T.BoxGeometry(.17, .035, .06), b, h(at(s * .115, .195, .165, 1, 1, 1, 0, s * .4, s * .42)), .01); });
      if (id === 9) [-.27, -.16, -.055, .055, .16, .27].forEach(function (x, i) { c.add(new T.ConeGeometry(.055, i % 2 ? .22 : .17, 4), '#d8604a', h(at(x, .33 - Math.abs(x) * .45, 0, 1, 1, .6, 0, 0, -x * 2)), .012); });
      else if (k[0] === 0) [-1, 1].forEach(function (s) { c.add(pipe([[s * .13, .24, 0], [s * .25, .29, 0], [s * .33, .4, .02], [s * .33, .52, .06]], .062, .008, 7), '#f3e3b8', head, .012); });
      else [-.3, -.2, -.1, 0, .1, .2, .3].forEach(function (x, i) { c.add(new T.ConeGeometry(.06, i % 2 ? .15 : .24, 4), p, h(at(x * .86, .34 - x * x * 2.1, 0, 1, 1, .45, 0, 0, -x * 3)), .012); });
    }
    return beasts[id] = c.geo(); }
  return { rgb: rgb, blend: blend, Clay: Clay, at: at, ball: ball, pipe: pipe, toon: toon, hull: hullOf, rig: rigOf, rigTex: rigTex, picture: picture, beast: beastGeo, ink: INK3D, free: function () { for (var k in beasts) beasts[k].dispose(); beasts = {}; } };
})();

;
/* The normal look (flat: ?look=flat): the chart as a living sea at the edge of the world. Drawing only: it reads the kit's state (TWKit._S), G and UI, and writes no rule.
   What the player decides: which tile, which turn. What the eye needs for it: where that carries MY junk, and what stands around that spot.
   So: 1 the camera stands still, high enough that all 49 squares stay countable. 2 a laid tile is deep water and its lines are foam; lines that meet are ONE wake
   and flow one way, towards the junk that rode them. 3 the tile in hand lies on its square; the way is one thick gold line that ends in one gold dot,
   drawn over everything. With room (not on a phone) small dots show where the same tile, turned, would bring me (a red cross = sinks; facts, no advice). 4 leviathans stand up out of the water with their order
   number, rise from a dark shadow, swim to the next square. 5 the rim is a waterfall: a line that runs off the chart runs over it, and so does a junk.
   Flat stay: tiles in the hand, dice, buttons, texts. The flat chart keeps running unseen below (taps, tests, screen readers); lost context = it is simply shown again. */
var SEA3D = { on: false, dead: false, q: 0 };
(function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
  var T = THREE, K = TWKit._K, S = TWKit._S, R = TWKit.R2, C3 = CRAFT3, H = 3.5, INK = C3.ink, GOLD = '#ffc53d', BAD = '#ff6a42', TAU = Math.PI * 2;
  var MATE8 = [5, 4, 7, 6, 1, 0, 3, 2], P8 = [[1 / 3, 0], [2 / 3, 0], [1, 1 / 3], [1, 2 / 3], [2 / 3, 1], [1 / 3, 1], [0, 2 / 3], [0, 1 / 3]], N8 = [[0, 1], [0, 1], [-1, 0], [-1, 0], [0, -1], [0, -1], [1, 0], [1, 0]], D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var board = document.getElementById('board'), fb = document.getElementById('fb'), cv, r, scene, cam, U, t = 0, first = 1, raf3 = 0, sig = {}, W = 0, Hh = 0, figs = {}, crew = {}, born = {}, laid = new Float32Array(49), M = {}, camUp = new T.Vector3(), old = {}, perf = { n: 0, ms: 0, last: 0, low: 2 }, tmp = new T.Object3D(), V = new T.Vector3(), stir = { touch: -1e9, any: 0, pace: 1, sig: '', look: 0 };
  var still = function () { return typeof calmMotion === 'function' && calmMotion(); }, clamp3 = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mix3 = function (a, b, k) { return a + (b - a) * k; }, vec = function (h) { var c = C3.rgb(h); return new T.Vector3(c[0], c[1], c[2]); };
  function swell(x, z) { var k = t; return .020 * Math.sin(x * 2.1 + k * 1.1) + .016 * Math.sin(z * 2.6 - k * .9 + x * .7) + .008 * Math.sin((x + z) * 4.3 + k * 1.7); }
  var WAVE = 'uniform float uT;float swell(vec2 p){return .020*sin(p.x*2.1+uT*1.1)+.016*sin(p.y*2.6-uT*.9+p.x*.7)+.008*sin((p.x+p.y)*4.3+uT*1.7);}';

  /* ---------- small textures, drawn once ---------- */
  function netTex() {   /* the net of light on shallow water: distance between the two nearest of 26 points, tileable */
    var n = 192, c = new Uint8Array(n * n * 4), P = [], s = 7, rnd = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, i, x, y;
    for (i = 0; i < 26; i++) P.push([rnd(), rnd()]);
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { var a = 9, b = 9; for (i = 0; i < 26; i++) { var dx = Math.abs(P[i][0] - x / n), dy = Math.abs(P[i][1] - y / n); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); var d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } i = (y * n + x) * 4; c[i] = 255 * Math.max(0, 1 - (b - a) * 11); c[i + 1] = 255 * Math.min(1, a * 5); c[i + 3] = 255; }
    var tx = new T.DataTexture(c, n, n); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.magFilter = T.LinearFilter; tx.minFilter = T.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.needsUpdate = true; return tx; }
  /* the signs that lie on or stand over the water, all in one picture */
  var CELL = {}, AX = 8, AY = 5;
  function signTex() {
    var z = 96, c = document.createElement('canvas'), x = c.getContext('2d'), n = 0; c.width = AX * z; c.height = AY * z;
    var cell = function (k, f) { CELL[k] = n; x.save(); x.translate((n % AX + .5) * z, (Math.floor(n / AX) + .5) * z); f(); x.restore(); n++; };
    var disc = function (k, fill, ink, s) { cell(k, function () { x.beginPath(); x.arc(0, 0, 41, 0, 7); x.fillStyle = fill; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); x.fillStyle = ink; x.font = '700 ' + (s.length > 1 ? 46 : 62) + 'px "Alegreya Sans",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(s, 0, s.length > 1 ? 15 : 20); }); };
    ['1', '2', '3', '4', '5'].forEach(function (s) { disc('g' + s, '#f3c957', INK, s); disc('b' + s, '#2f66bd', '#fff', s); }); ['3·4', '6'].forEach(function (s) { disc('g' + s, '#f3c957', INK, s); disc('b' + s, '#2f66bd', '#fff', s); });
    cell('mark', function () { x.beginPath(); x.moveTo(-34, 30); x.lineTo(34, 30); x.lineTo(0, -34); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 11; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); });
    cell('cross', function () { x.lineCap = 'round'; [[22, INK], [11, '#fff']].forEach(function (q) { x.beginPath(); x.moveTo(-24, -24); x.lineTo(24, 24); x.moveTo(24, -24); x.lineTo(-24, 24); x.lineWidth = q[0]; x.strokeStyle = q[1]; x.stroke(); }); });
    cell('dotg', function () { x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fillStyle = GOLD; x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke(); }); cell('dotw', function () { x.beginPath(); x.arc(0, 0, 36, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke(); });
    cell('dotx', function () { x.beginPath(); x.arc(0, 0, 41, 0, 7); x.fillStyle = BAD; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); });
    for (var i = 0; i < 8; i++) cell('bow' + i, function () { x.beginPath(); x.moveTo(-34, 30); x.lineTo(34, 30); x.lineTo(0, -34); x.closePath(); x.fillStyle = TWKit.SHIP_COLORS[i].sail; x.fill(); x.lineWidth = 11; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); });   /* where a junk sails */
    cell('arrow', function () { x.beginPath(); [[-15, 42], [-15, -2], [-38, -2], [0, -42], [38, -2], [15, -2], [15, 42]].forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); x.fillStyle = GOLD; x.fill(); x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = INK; x.stroke(); });
    var tx = new T.CanvasTexture(c); tx.anisotropy = 4; return tx; }

  /* ---------- the water: one sheet for the 49 squares, one for the four falls ---------- */
  function shader(v, f, o) { return new T.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: WAVE + v, fragmentShader: f }, o || {})); }
  var PICK = 'uniform float uRl;uniform sampler2D uMap,uNet,uRose;uniform vec3 cSea,cSea2,cShoal,cTile,cTile2,cGrid,cInk,cWake;uniform float uT,uPulse;vec4 cel(vec2 c){if(c.x<0.||c.y<0.||c.x>6.5||c.y>6.5)return vec4(-1.);return texelFetch(uMap,ivec2(c),0);}';
  function water() {
    var g = new T.PlaneGeometry(7, 7, 28, 28); g.rotateX(-Math.PI / 2);
    var m = new T.Mesh(g, shader('varying vec2 vP;varying float vH;void main(){vP=position.xz;vH=swell(vP);gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,vH,position.z,1.);}', PICK +
      'varying vec2 vP;varying float vH;float bx(vec2 p,vec2 c,float h){vec2 q=abs(p-c)-h;return length(max(q,0.))+min(max(q.x,q.y),0.);}' +
      'void main(){vec2 p=vP+3.5,id=clamp(floor(p),0.,6.),f=p-id;float px=fwidth(p.x)+fwidth(p.y);px*=.6;vec4 me=cel(id);' +
      'float ring=step(.5,max(abs(id.x-3.),abs(id.y-3.))-2.),e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));vec3 c=cTile;' +
      'float a=texture2D(uNet,p*.37+vec2(uT*.017,uT*.010)).r,b=texture2D(uNet,p*.29+vec2(.4-uT*.014,uT*.016)).r,net=smoothstep(.45,1.05,a*.62+b*.62);' +
      /* how far to the shore of the laid water: minus inside, plus outside; only the square itself and the three next to this corner of it can be near enough */
      'float sd=9.;bool full=me.r>=.99;vec2 sg=vec2(f.x<.5?-1.:1.,f.y<.5?-1.:1.);for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 n=id+vec2(i,j)*sg;vec4 k=cel(n);if(full){if(k.r>=0.&&k.r<.99)sd=min(sd,bx(p,n+.5,.5));}else if(k.r>.01)sd=min(sd,bx(p,n+.5,.5*k.r));}if(full)sd=-sd;' +
      'float deep=1.-smoothstep(-px,0.,sd);if(deep<1.){c=mix(mod(id.x+id.y,2.)<.5?cSea:cSea2,cShoal,ring);vec2 q=(vP+2.65)/4.3;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 o=textureLod(uRose,vec2(q.x,1.-q.y)+net*.004,uRl);c=mix(c,o.rgb,o.a*.34);}' +
      'c*=mix(vec3(1.),vec3(.78,.95,.96),.55+.45*smoothstep(.02,-.035,vH));c=mix(c,vec3(1.),net*.42);' +
      'c=mix(c,cGrid,.8*(1.-smoothstep(.011,.011+px,e)));' +
      'float d5=max(abs(vP.x),abs(vP.y))-2.5,run=abs(vP.x)>abs(vP.y)?vP.y:vP.x;c=mix(c,cInk,(1.-smoothstep(.018,.018+px,abs(d5)))*step(mod(run+3.,.22),.12));c=mix(c,cInk,.28*(1.-smoothstep(0.,.10,sd))*(1.-deep));}' +
      'if(deep>0.){vec3 dc=mix(cTile,cTile2,.35+.35*sin(vP.x*1.3+uT*.3)*sin(vP.y*1.1-uT*.25));dc=mix(dc,mix(cTile,cWake,.13),smoothstep(.6,1.05,a*.62+b*.62));dc=mix(dc,cTile2,.75*(1.-smoothstep(.008,.008+px,e)));c=mix(c,dc,deep);}' +
      'c=mix(c,cInk,1.-smoothstep(.014,.014+px,abs(sd)));' +
      'if(me.a>0.){float s=sin((ring>=0.?(me.a>.75?vP.x:vP.y):0.)*5.-uT*4.);c=mix(c,vec3(.18,.5,.77),.34);c=mix(c,vec3(1.),smoothstep(.86,.98,s)*.5);}' +
      'if(me.g>0.){float w=smoothstep(.10+px,.10,e)*step(.02,e);c=mix(c,vec3(1.),(.30+.18*uPulse)*(1.-deep*.6));c=mix(c,vec3(.79,.54,0.),w);}' +
      'if(me.b>0.){float w=step(e,.085);c=mix(c,me.b>.75?vec3(1.,.77,.24):vec3(1.),w*(me.b>.75?1.:.45));if(me.b>.75)c=mix(c,cInk,1.-smoothstep(.014,.014+px,abs(e-.09)));}' +
      'c*=1.+vH*1.6;float lip=3.5-max(abs(vP.x),abs(vP.y));c=mix(c,vec3(1.),(1.-smoothstep(.0,.02+.05*b,lip))*.85);gl_FragColor=vec4(c,1.);}'));
    m.frustumCulled = false; return m; }
  function falls() {   /* the rim: over the lip and down, on all four sides, until the mist takes it */
    var out = [], P = [], A = [], I = [], prof = [[0, 0], [.04, .008], [.085, .035], [.125, .09], [.16, .19], [.2, .4], [.24, .75], [.27, 1.2], [.3, 1.8], [.32, 2.6]], i, j, s = 0, rc = .05, n = 14;
    [[-1, -1, 0], [1, -1, 1], [1, 1, 2], [-1, 1, 3]].forEach(function (c, k) { var a0 = Math.PI + k * Math.PI / 2; for (var j = 0; j <= 5; j++) { var a = a0 + j / 5 * Math.PI / 2; out.push([c[0] * (H - rc) + Math.cos(a) * rc, c[1] * (H - rc) + Math.sin(a) * rc, Math.cos(a), Math.sin(a)]); } var a2 = a0 + Math.PI / 2, d = [-Math.sin(a2 - 0), Math.cos(a2)], o = out[out.length - 1]; for (j = 1; j < n; j++) out.push([o[0] + d[0] * (2 * (H - rc)) * j / n, o[1] + d[1] * (2 * (H - rc)) * j / n, Math.cos(a2), Math.sin(a2)]); });
    out.push(out[0]); for (i = 0; i < out.length; i++) { var o = out[i]; if (i) s += Math.hypot(o[0] - out[i - 1][0], o[1] - out[i - 1][1]); for (j = 0; j < prof.length; j++) { P.push(o[0] + o[2] * prof[j][0], -prof[j][1], o[1] + o[3] * prof[j][0]); A.push(s, prof[j][1], o[2]); if (i && j) { var q = i * prof.length + j; I.push(q - prof.length - 1, q - prof.length, q, q - prof.length - 1, q, q - 1); } } }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(A, 3)); g.setIndex(I);
    var m = new T.Mesh(g, shader('attribute vec3 aF;varying vec3 vF;varying vec2 vP;void main(){vF=aF;vP=clamp(position.xz,-3.49,3.49);vec3 p=position;p.y+=swell(vP)*exp(-aF.y*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', PICK +
      'varying vec3 vF;varying vec2 vP;void main(){float v=vF.y;vec2 id=floor(vP+3.5);float L=max(0.,cel(id).r);vec3 c=mix(mix(cSea,cTile,.26)*vec3(.92,1.02,1.03),cTile,L);' +
      'float sv=sqrt(v+.01),a=texture2D(uNet,vec2(vF.x*1.9,sv*.13-uT*.060)).r,b=texture2D(uNet,vec2(vF.x*.95+.3,sv*.17-uT*.095)).r,g=texture2D(uNet,vec2(vF.x*1.3,sv*.10-uT*.075)).g;c=mix(c,mix(c,cTile,.6),smoothstep(.45,.75,g)*smoothstep(.0,.2,v));' +
      'c=mix(c,vec3(1.,1.,.985),clamp(smoothstep(.40,.72,a)*.85+smoothstep(.45,.8,b)*.75,0.,.95)*smoothstep(.02,.22,v));c=mix(c,vec3(1.),(1.-smoothstep(.0,.012+.02*b,v))*.6+smoothstep(.75,1.4,v+g*.3)*.6);b=g;' +
      'c*=1.-.10*abs(vF.z);float al=1.-smoothstep(.85,2.0,v+(b-.4)*.8);gl_FragColor=vec4(mix(vec3(.985,.955,.87),c,smoothstep(0.,.8,al)),al);}', { transparent: true, side: T.DoubleSide }));
    m.frustumCulled = false; m.renderOrder = 0; return m; }
  function mist() {   /* the clouds the falls end in */
    var P = [], O = [], I = [], n = 0, s = 3, rnd = function () { s = s * 16807 % 2147483647; return s / 2147483647; }, add = function (x, y, z, w) { for (var k = 0; k < 4; k++) { P.push(x, y, z); O.push(k & 1 ? 1 : -1, k & 2 ? 1 : -1, w, rnd() * .001 + (n % 9) / 9); } I.push(n * 4, n * 4 + 1, n * 4 + 3, n * 4, n * 4 + 3, n * 4 + 2); n++; };
    for (var i = 0; i < 15; i++) add(-4.3 + i * 8.6 / 14, -1.55 - rnd() * .35, 4.0 + rnd() * .4, .55 + rnd() * .4); [-1, 1].forEach(function (d) { for (i = 0; i < 9; i++) add(d * (4.05 + rnd() * .3), -1.6 - rnd() * .3, -3.4 + i * .85, .5 + rnd() * .35); });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aO', new T.Float32BufferAttribute(O, 4)); g.setIndex(I);
    var m = new T.Mesh(g, shader('attribute vec4 aO;varying vec3 vO;void main(){vO=vec3(aO.xy,aO.w);vec4 p=modelViewMatrix*vec4(position,1.);p.xy+=aO.xy*aO.z*vec2(1.25,.8)+vec2(sin(uT*.35+aO.w*40.)*.10,sin(uT*.5+aO.w*23.)*.04);gl_Position=projectionMatrix*p;}',
      'varying vec3 vO;void main(){float d=length(vO.xy);gl_FragColor=vec4(1.,.975,.90,.62*smoothstep(1.,.25,d));}', { transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1; return m; }

  /* ---------- wakes: every line of a tile is a strip; strips that meet are laid end to end, so the foam runs through ---------- */
  function curve(c, rr, a, b, n) { var p = P8[a], q = P8[b], u = N8[a], w = N8[b], k = clamp3(Math.hypot(p[0] - q[0], p[1] - q[1]) * .55, .17, .5), o = []; for (var i = 0; i <= n; i++) { var s = i / n, m = 1 - s, A = m * m * m, B = 3 * m * m * s, D = 3 * m * s * s, E = s * s * s; o.push([c - H + A * p[0] + B * (p[0] + u[0] * k) + D * (q[0] + w[0] * k) + E * q[0], rr - H + A * p[1] + B * (p[1] + u[1] * k) + D * (q[1] + w[1] * k) + E * q[1]]); } return o; }
  function Strip() { this.p = []; this.a = []; this.i = []; }
  Strip.prototype.add = function (pts, w, y, bornAt, ks) {   /* pts: [x,z] or [x,z,dy] */
    var s = 0, n = pts.length, b0 = this.p.length / 3; for (var i = 0; i < n; i++) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, q = pts[i]; if (i) s += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1], (q[2] || 0) - (pts[i - 1][2] || 0));
      for (var d = -1; d < 2; d += 2) { this.p.push(q[0] - dz / L * w * d, y + (q[2] || 0), q[1] + dx / L * w * d); this.a.push(s, d, bornAt ? bornAt[i] : -99, ks ? ks[i] : 0); } if (i) { var o = b0 + i * 2; this.i.push(o - 2, o - 1, o, o, o - 1, o + 1); } } return s; };
  Strip.prototype.into = function (m) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(this.a, 4)); g.setIndex(this.i); m.geometry.dispose(); m.geometry = g; m.visible = this.i.length > 0; };
  var SV = 'attribute vec4 aS;varying vec4 vS;void main(){vS=aS;vec3 p=position;if(p.y>-.02)p.y+=swell(clamp(p.xz,-3.5,3.5));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
  function stripMesh(frag, order, extra) { var m = new T.Mesh(new T.BufferGeometry(), shader(SV, 'uniform sampler2D uNet;uniform float uT;uniform vec3 cWake,cTile2,cTile,cInk;varying vec4 vS;' + frag, Object.assign({ transparent: true, depthWrite: false, side: T.DoubleSide }, extra || {}))); m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); return m; }
  var FOAM = 'void main(){float n=texture2D(uNet,vec2(vS.x*.55-uT*FLOW,vS.y*.10+vS.x*.02)).g,v=abs(vS.y)+(n-.45)*.16,w=fwidth(vS.y);if(vS.w>(uT-vS.z)*2.6)discard;' +
    'vec3 c=mix(cWake,cTile2,smoothstep(.52-w,.52+w,v));float s=fract(vS.x*1.5-uT*.42*FL2+vS.y*vS.y*.28);c=mix(c,mix(cWake,cTile,.42),(1.-smoothstep(.0,.42,v))*smoothstep(.62,.72,s)*(1.-smoothstep(.86,.96,s)));gl_FragColor=vec4(c,ALPHA*(1.-smoothstep(1.-w*1.5,1.,abs(vS.y))));}';
  function chains() {   /* every line once, joined to its neighbours; the foam runs towards the junk at its end */
    var seen = {}, out = [], ends = {}, id; for (id in S.ships) { var s = S.ships[id]; if (s.alive) ends[s.c + ',' + s.r + ',' + s.port] = 1; }
    var line = function (key, p) { var L = S.tiles[key]; if (!L) return null; for (var i = 0; i < 4; i++) { if (L.paths[i][0] === p) return [i, L.paths[i][1]]; if (L.paths[i][1] === p) return [i, L.paths[i][0]]; } return null; };
    var walk = function (c, rr, p) { var o = [], g = 0; while (g++ < 200) { var key = c + ',' + rr, l = line(key, p); if (!l || seen[key + ':' + l[0]]) break; seen[key + ':' + l[0]] = 1; o.push({ c: c, r: rr, from: p, to: l[1] }); var d = D4[l[1] >> 1]; c += d[0]; rr += d[1]; p = MATE8[l[1]]; } return o; };
    for (var key in S.tiles) { var L = S.tiles[key]; for (var i = 0; i < 4; i++) { if (seen[key + ':' + i]) continue; var a = L.paths[i][0], fwd = walk(L.c, L.r, a), d = D4[a >> 1], back = walk(L.c + d[0], L.r + d[1], MATE8[a]); back = back.reverse().map(function (s) { return { c: s.c, r: s.r, from: s.to, to: s.from }; }); fwd = back.concat(fwd); var f = fwd[0]; if (ends[f.c + ',' + f.r + ',' + f.from]) fwd = fwd.reverse().map(function (s) { return { c: s.c, r: s.r, from: s.to, to: s.from }; }); out.push(fwd); } }
    return out; }
  function follow(steps, n) { var o = [], b = [], k = []; steps.forEach(function (s, i) { var q = curve(s.c, s.r, s.from, s.to, n), at = born[s.c + ',' + s.r]; if (at == null) at = -99; q.forEach(function (p, j) { if (i && !j) return; o.push(p); b.push(at); k.push(j / n); }); }); return { p: o, b: b, k: k }; }
  function layWakes() { var st = new Strip(); chains().forEach(function (c) { var f = follow(c, 12); st.add(f.p, .082, .012, f.b, f.k); }); st.into(M.wakes); }

  /* ---------- signs: numbers, marks, buoys, arrows: one mesh, written anew when something changes ---------- */
  function Signs(mesh) { var o = { p: [], u: [], a: [], i: [] }; o.add = function (k, x, y, z, w, flat, al) {   /* flat: angle of its top on the water, else it faces the eye */
    var n = CELL[k], u0 = n % AX / AX, v0 = 1 - Math.floor(n / AX) / AY, b = o.p.length / 3, ux, uy; if (n == null) return; if (flat != null) { ux = [Math.cos(flat), 0, Math.sin(flat)]; uy = [Math.sin(flat), 0, -Math.cos(flat)]; } else { ux = [1, 0, 0]; uy = [camUp.x, camUp.y, camUp.z]; }
    var h = w.length ? w[1] : w; w = w.length ? w[0] : w; [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(function (q) { o.p.push(x + ux[0] * q[0] * w / 2 + uy[0] * q[1] * h / 2, y + ux[1] * q[0] * w / 2 + uy[1] * q[1] * h / 2, z + ux[2] * q[0] * w / 2 + uy[2] * q[1] * h / 2); o.u.push(u0 + (q[0] + 1) / 2 / AX, v0 - (1 - q[1]) / 2 / AY); o.a.push(al == null ? 1 : al); }); o.i.push(b, b + 2, b + 1, b, b + 3, b + 2); };
    o.done = function () { var g = mesh.geometry, same = g.index && g.index.count === o.i.length; if (same) { g.attributes.position.array.set(o.p); g.attributes.uv.array.set(o.u); g.attributes.aA.array.set(o.a); g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.attributes.aA.needsUpdate = true; return; } g.dispose(); g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); g.setAttribute('aA', new T.Float32BufferAttribute(o.a, 1)); g.setIndex(o.i); mesh.geometry = g; mesh.visible = o.i.length > 0; }; return o; }
  function signMesh(order, top) { var m = new T.Mesh(new T.BufferGeometry(), M.signMat || (M.signMat = new T.ShaderMaterial({ uniforms: { uTex: { value: M.signT = signTex() } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float aA;varying float vA;varying vec2 vU;void main(){vU=uv;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D uTex;varying float vA;varying vec2 vU;void main(){vec4 c=texture2D(uTex,vU);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb,c.a*vA);}' }))); if (top) { m.material = M.signMat.clone(); m.material.uniforms = M.signMat.uniforms; m.material.depthTest = false; } m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m; }
  function rimSigns() {
    var s = Signs(M.rim); for (var i = 0; i < 7; i++) [1 / 3, 2 / 3].forEach(function (k) { var u = i + k - H, y = .05; s.add('mark', u, y, -H - .06, .17, Math.PI); s.add('mark', u, y, H + .07, .17, 0); s.add('mark', -H - .07, y, u, .17, Math.PI / 2); s.add('mark', H + .07, y, u, .17, -Math.PI / 2); });
    [[-2, '1'], [-1, '2'], [0, '3·4'], [1, '5'], [2, '6']].forEach(function (q) { s.add('g' + q[1], q[0], .12, -H - .34, .4); s.add('b' + q[1], -H - .33, .12, -q[0], .4); }); s.done(); }

  /* ---------- foam: rings and shadows on the water, spray in the air ---------- */
  var RN = 40, SN = 170, spray = [], rings = [];
  function foamMeshes() {
    var g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.setAttribute('aK', new T.InstancedBufferAttribute(new Float32Array(RN * 3), 3));
    M.ring = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'attribute vec3 aK;varying vec3 vK;varying vec2 vU;void main(){vU=uv*2.-1.;vK=aK;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D uNet;uniform float uT;varying vec3 vK;varying vec2 vU;void main(){float r=length(vU),a=atan(vU.y,vU.x),n=texture2D(uNet,vec2(a*.318+vK.z,uT*.05+vK.z)).g;vec4 c;if(vK.x<.5){c=vec4(.03,.17,.21,.62*smoothstep(1.,.35,r));}else if(vK.x<1.5){float w=r+(n-.45)*.34;c=vec4(1.,1.,.97,smoothstep(.96,.88,w)*mix(.35,1.,smoothstep(.5,.62,w)));}else{float w=abs(r-.84);c=vec4(vK.x<2.5?vec3(1.,.77,.24):vec3(1.,.42,.26),1.-smoothstep(.075,.11,w));if(w>.06)c.rgb=vec3(.06,.15,.18);}gl_FragColor=vec4(c.rgb,c.a*vK.y);}' }), RN); M.ring.frustumCulled = false; M.ring.renderOrder = 4; scene.add(M.ring);
    M.spray = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.ShaderMaterial({ vertexShader: 'varying vec3 vN;void main(){vN=normalize(position);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vN;void main(){gl_FragColor=vec4(mix(vec3(.72,.87,.86),vec3(1.,1.,.98),smoothstep(-.1,.1,vN.y)),1.);}' }), SN); M.spray.frustumCulled = false; scene.add(M.spray); }
  function drop3(x, y, z, vx, vy, vz, life, s) { if (still()) return; if (spray.length >= SN) spray.shift(); spray.push([x, y, z, vx, vy, vz, 0, life, s]); }
  function splash3(x, z, s) { ripple3(x, z, s); for (var i = 0; i < 20; i++) { var a = Math.random() * TAU, v = (.3 + Math.random() * .7) * s; drop3(x + Math.cos(a) * .14 * s, .03, z + Math.sin(a) * .14 * s, Math.cos(a) * v, (1.2 + Math.random() * 1.5) * Math.sqrt(s), Math.sin(a) * v, .9, (.022 + Math.random() * .035) * s); } }
  function ripple3(x, z, s) { if (!still()) rings.push([x, z, 0, s]); if (rings.length > 9) rings.shift(); }
  function flowFoam(dt) {
    var n = 0, i, p; for (i = spray.length - 1; i >= 0; i--) { p = spray[i]; p[6] += dt; if (p[6] > p[7] || p[1] < -2.5) { spray.splice(i, 1); continue; } p[4] -= 5.5 * dt; p[0] += p[3] * dt; p[1] += p[4] * dt; p[2] += p[5] * dt; if (p[1] < .01 && Math.max(Math.abs(p[0]), Math.abs(p[2])) < H) { p[1] = .01; p[4] = 0; p[3] *= .9; p[5] *= .9; } }
    spray.forEach(function (p) { var k = p[6] / p[7], s = p[8] * Math.sin(Math.PI * Math.min(1, .25 + k * .75)); tmp.position.set(p[0], p[1], p[2]); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(Math.max(.0001, s)); tmp.updateMatrix(); M.spray.setMatrixAt(n++, tmp.matrix); }); M.spray.count = n; M.spray.instanceMatrix.needsUpdate = true;
    n = 0; var K3 = M.ring.geometry.attributes.aK, put = function (kind, x, z, w, d, al, seed, rot) { if (n >= RN) return; tmp.position.set(x, swell(x, z) + (kind ? .022 : .018), z); tmp.rotation.set(0, rot || 0, 0); tmp.scale.set(w, 1, d); tmp.updateMatrix(); M.ring.setMatrixAt(n, tmp.matrix); K3.setXYZ(n, kind, al, seed || 0); n++; };
    for (var id in figs) { var f = figs[id], g = f.g.position; put(0, g.x, g.z + .05, 1.0, .72, f.shade); if (f.up > .3) put(1, g.x, g.z + .06, .98, .6, .95 * Math.min(1, f.up), +id * .13); }
    for (id in crew) { var s = crew[id]; if (s.hide || s.over > 0) continue; if (s.mine && !M.end && !M.busy3) put(2, s.x, s.z, .92, .92, .95 * (1 - s.sunk)); put(1, s.x, s.z, .86, .44, .9 * (1 - s.sunk), s.seed, -s.yaw); }
    if (M.end) put(2, M.end[0], M.end[1], .8, .8, 1);
    for (i = rings.length - 1; i >= 0; i--) { p = rings[i]; p[2] += dt; if (p[2] > 1) { rings.splice(i, 1); continue; } var w = p[3] * (.3 + 1.5 * Math.sqrt(p[2])); put(1, p[0], p[1], w, w, .8 * (1 - p[2]), p[0]); }
    M.ring.count = n; M.ring.instanceMatrix.needsUpdate = K3.needsUpdate = true; }

  /* ---------- the junks ---------- */
  function lookOf(s, me) { return me ? { me: 1, wood: TWLOOK.wood, sail: TWLOOK.sail, uid: 'g3' + s.id } : { uid: 'g3' + s.id }; }
  function shipFig(s, ghost) {
    var me = false; try { me = s.id === 's' + youSeat() && !hotSeat(); } catch (e) { } var look = lookOf(s, me), wood = TWLOOK.WOODS[look.wood] || TWLOOK.WOODS.oak, g = new T.Group(), f = { g: g, mine: me, seed: s.color * .17, ah: .24, yaw: 0, face: 1, sunk: 0, over: 0, h: s.h, x: s.x, z: s.z, col: s.color };
    f.hull = new T.Mesh(C3.hull(wood, TWKit.SHIP_COLORS[s.color % 8].sail), C3.toon({ ghost: ghost })); f.turn = new T.Group(); f.turn.rotation.order = 'YZX'; f.turn.add(f.hull); g.add(f.turn);
    f.tex = C3.rigTex(s.color, look, function () { sig.kick = 1; }); f.rig = new T.Mesh(C3.rig(), new T.MeshBasicMaterial({ map: f.tex, transparent: true, alphaTest: .25, side: T.DoubleSide, opacity: ghost || 1, toneMapped: false })); f.lean = new T.Group(); f.lean.add(f.rig); g.add(f.lean); f.rig.scale.set(1.06, 1.3, 1);
    if (ghost) { f.hull.renderOrder = 6; f.rig.renderOrder = 7; f.rig.material.alphaTest = .1; } scene.add(g); return f; }
  function toss(f) { scene.remove(f.g); f.g.traverse(function (o) { if (o.geometry && !o.keep) o.geometry.dispose(); if (o.material && o.material !== M.beastMat) o.material.dispose(); }); if (f.tex) f.tex.dispose(); }
  function setShip(f, x, y, z, h, roll, pitch, scale, dt) {   /* the sails swing round the mast so that the captain's sign is always turned to the eye */
    var c = Math.cos(h), a = h, face; if (Math.abs(c) > .3 || !f.set) f.face = c < 0 ? -1 : 1; face = f.face; a = face < 0 ? h - Math.PI : h; a = Math.atan2(Math.sin(a), Math.cos(a)); a = clamp3(a, -.34, .34); f.yaw = f.set && dt ? mix3(f.yaw, a, Math.min(1, dt * 7)) : a; f.set = 1;
    f.g.position.set(x, y, z); f.g.scale.setScalar(scale * .92); f.turn.rotation.set(roll, f.over > 0 ? -h : face < 0 ? Math.PI - f.yaw : -f.yaw, pitch); f.lean.rotation.set(-.5 + roll * .5 * face, -f.yaw, -pitch * face, 'XYZ'); f.lean.scale.x = face; f.lean.position.set(c * -.02, 0, Math.sin(h) * -.02); }
  function sailAll(dt) {
    var front = S.ghost && UI.route && UI.sel ? 's' + UI.sel.s : '', id; for (id in crew) if (!S.ships[id]) { toss(crew[id]); delete crew[id]; }
    for (id in S.ships) { var s = S.ships[id], f = crew[id], look = s.color + (s.id === 's' + youSeat() ? TWLOOK.wood + TWLOOK.sail : '') + hotSeat(); if (f && f.look !== look) { toss(f); f = null; } if (!f) { f = crew[id] = shipFig(s); f.look = look; }
      f.hide = !s.alive && s.sink >= 1; f.g.visible = !f.hide; if (f.hide) continue; var met = !!S.levs[s.c + ',' + s.r], ah = met ? -.3 : id === front ? -.1 : .24; f.ah = dt && !still() ? mix3(f.ah, ah, Math.min(1, dt * 8)) : ah; f.rig.material.depthTest = !met; f.rig.renderOrder = met ? 8 : 0;
      var c = Math.cos(s.h), n = Math.sin(s.h), x = s.x + (s.dx || 0) + c * f.ah, z = s.z + (s.dy || 0) + n * f.ah, edge = s.sink > 0 && Math.max(Math.abs(s.x), Math.abs(s.z)) > H - .06 && (Math.abs(s.x) > Math.abs(s.z) ? s.x * c : s.z * n) > 1.5, k = s.sink, bob = still() ? 0 : Math.sin(t * 1.5 + s.phase) * .035;
      f.over = edge ? k : 0; f.sunk = k; f.x = x; f.z = z; f.h = s.h;
      if (edge) { setShip(f, x + c * (.1 + k * .32), .02 - 2.6 * k * k, z + n * (.1 + k * .32), s.h, 0, -1.25 * Math.min(1, k * 2.2), 1, dt); if (k > .02 && k < .7) drop3(x + c * .3 + (Math.random() - .5) * .4, -.1 - k, z + n * .3 + (Math.random() - .5) * .4, c * .3, .5, n * .3, .7, .05); }
      else { setShip(f, x, .015 + swell(x, z) + s.y * .9 - k * .75, z, s.h, s.roll + bob, s.pitch + bob * .6, Math.max(.01, s.scale), dt); if (s.moving && dt) { f.puff = (f.puff || 0) + dt; while (f.puff > .035) { f.puff -= .035; drop3(x - c * .36 + (Math.random() - .5) * .12, .03, z - n * .36 + (Math.random() - .5) * .12, -c * .12 + (Math.random() - .5) * .25, .15, -n * .12 + (Math.random() - .5) * .25, 1.1, .035 + Math.random() * .025); } } } } }

  /* ---------- the leviathans: a shadow first, then the water breaks ---------- */
  function monsters(dt) {
    var now = {}, id, key, f; for (key in S.levs) { var L = S.levs[key], a = L.node && L.node.getAttribute('data-lev'); id = a == null ? key : a; now[id] = 1; f = figs[id];
      if (!f) { f = figs[id] = { g: new T.Group(), up: !first && UI.busy && !still() ? -1 : 1, shade: 0, ph: (+id || 0) * 1.7, id: +id || 0, hit: 0 }; f.m = new T.Mesh(C3.beast(f.id), M.beastMat); f.m.keep = 1; f.g.add(f.m); scene.add(f.g); if (f.up > 0) f.shade = 1; f.lv = LEV[f.id]; }
      if (f.L !== L) { f.L = L; f.g.position.set(L.c - 3, 0, L.r - 3); L.group = f.g; f.gone = 0; } }   /* the game's own swim (slideMon) moves L.group */
    for (id in figs) { f = figs[id]; if (!now[id]) { f.gone = 1; if (still() || first || (f.up -= dt * 1.5) < -.3) { scene.remove(f.g); delete figs[id]; continue; } } else if (f.up < 1) { var u0 = f.up; f.up = Math.min(1, f.up + dt * 1.1); if (u0 < 0 && f.up >= 0) splash3(f.g.position.x, f.g.position.z, 1.25); if (f.up > 0 && f.up < .7 && Math.random() < dt * 22) { var an = Math.random() * TAU; drop3(f.g.position.x + Math.cos(an) * .36, .02, f.g.position.z + Math.sin(an) * .24, 0, 1 + Math.random(), 0, .7, .04); } }
      f.shade = clamp3(f.up < 0 ? 1 + f.up : 1, 0, 1); var e = clamp3(f.up, 0, 1), k = 1 - Math.pow(1 - e, 3), over = Math.sin(Math.PI * e) * .16, q = f.g.position, sw = f.px == null || !UI.busy ? 0 : Math.hypot(q.x - f.px, q.z - f.pz) / Math.max(.001, dt || 1); f.px = q.x; f.pz = q.z; f.sw = mix3(f.sw || 0, Math.min(1, sw), Math.min(1, dt * 6));
      f.hit = Math.max(0, f.hit - dt); var ro = Math.sin(Math.PI * f.hit), tt = still() ? 0 : t; f.m.position.set(0, -.95 + .95 * k + over + swell(q.x, q.z) + Math.sin(tt * 1.3 + f.ph) * .018, 0); f.m.rotation.set(ro * .35 + f.sw * .12 * Math.sin(tt * 9), Math.sin(tt * .7 + f.ph) * .10, Math.sin(tt * 1.1 + f.ph) * .035 + f.sw * .10 * Math.sin(tt * 7), 'YXZ'); f.m.scale.setScalar(1.12 + ro * .22); f.m.visible = e > 0;
      if (f.sw > .3 && Math.random() < dt * 30) drop3(q.x + (Math.random() - .5) * .7, .02, q.z + (Math.random() - .5) * .3, 0, .7, 0, .6, .04); } }

  /* ---------- what I am about to do ---------- */
  function whatIf() {   /* where each of the four turns of the tile in hand would bring my junk: the engine's own answer, the same one the buttons use */
    var d = sideToAct(), s = UI.sel, c = s && d >= 0 && G.hands[d][s.t]; if (!s || !isCur(c)) return []; var k = knowledge(d), o = [], B = G.ships[s.s]; for (var i = 1; i < 4; i++) { var A = analyse(k, d, { a: 'place', t: s.t, r: (s.r + i) % 4, s: s.s }), q = routeDesc(A, B); if (q) o.push({ n: i, x: q.stop[0], z: q.stop[1], bad: q.bad, st: A.st }); } return o; }
  function plan3() {
    var g = S.ghost, w = g && UI.route, st = new Strip(), gw = new Strip(), sg = Signs(M.now); M.end = null; M.busy3 = w; M.dots = 0; if (M.pale) M.pale.g.visible = false;
    var start = null; if (PH.pop === 'start' && PH.pd && PH.pd.e != null && G.phase === 'setup') { var d = sideToAct(); if (d >= 0) start = d; }
    var pale = function (color, seat, x, z, h) { var key = color + ':' + seat + TWLOOK.wood + TWLOOK.sail; if (!M.pale || M.pale.key !== key) { if (M.pale) toss(M.pale); M.pale = shipFig({ id: 's' + seat, color: color, h: h, x: x, z: z }, .72); M.pale.key = key; } M.pale.at = [x, z, h]; M.pale.set = 0; M.pale.g.visible = true; };
    var tone = function (i) { return TWKit._S.ships['s' + i] ? S.ships['s' + i].color : colOf(i) ? TWKit.SHIP_COLORS.findIndex(function (q) { return q.id === colOf(i).id; }) : i; };
    if (g) g.paths.forEach(function (p) { gw.add(curve(g.c, g.r, p[0], p[1], 12), .082, .02); });
    if (w && g.trace && g.trace.length) {
      var f = follow(g.trace, 12), l = g.trace[g.trace.length - 1], o = D4[l.to >> 1], e = f.p[f.p.length - 1], edge = l.c + o[0] < 0 || l.r + o[1] < 0 || l.c + o[0] > 6 || l.r + o[1] > 6;
      if (w.bad && edge) [[.06, -.0], [.14, -.05], [.21, -.2], [.26, -.42], [.3, -.72]].forEach(function (q) { f.p.push([e[0] + o[0] * q[0], e[1] + o[1] * q[0], q[1] + .03]); }); else f.p.push([mix3(e[0], w.stop[0], w.bad ? .55 : .02), mix3(e[1], w.stop[1], w.bad ? .55 : .02)], [mix3(e[0], w.stop[0], w.bad ? .7 : .04) + o[0] * .02, mix3(e[1], w.stop[1], w.bad ? .7 : .04) + o[1] * .02]);
      st.add(f.p, W < 520 ? .15 : .13, .036); M.way.material.uniforms.uBad.value = w.bad ? 1 : 0; var z = f.p[f.p.length - 1];
      if (w.bad) { if (edge && o[1] < 0) z = [e[0], e[1] - .05, 0]; sg.add('dotx', z[0], (z[2] || 0) + .16, z[1] + .06, .42); sg.add('cross', z[0], (z[2] || 0) + .165, z[1] + .065, .36); } else sg.add('dotg', w.stop[0], .16, w.stop[1], .5);
      var at = {}, mine = w.stop; if (W >= 520) whatIf().forEach(function (q) { var kx = q.x.toFixed(2) + ',' + q.z.toFixed(2); at[kx] = q; });
      for (var kx in at) { var q = at[kx], X = clamp3(q.x, -3.42, 3.42), Z = clamp3(q.z, -3.42, 3.42); if (Math.hypot(q.x - mine[0], q.z - mine[1]) < .2) continue; M.dots = 1; if (q.bad) sg.add('dotx', X, .09, Z, .34), sg.add('cross', X, .095, Z, .3); else sg.add('dotw', X, .09, Z, .2); } }
     if (start != null) { var P = pw(PH.pd.x, PH.pd.y, PH.pd.e), n = N8[PH.pd.e]; startInfo(start).forEach(function (o) { if (o.m.x === PH.pd.x && o.m.y === PH.pd.y) sg.add(o.m.e === PH.pd.e ? 'dotg' : 'dotw', o.w[0], .06, o.w[1], .3, 0); }); M.end = [P[0] + n[0] * .34, P[1] + n[1] * .34, 0]; pale(tone(start), start, M.end[0], M.end[1], Math.atan2(n[1], n[0])); }
    if (UI.arrow) { var a = UI.arrow.a, b = UI.arrow.b, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L) sg.add('arrow', mix3(a[0], b[0], .74), .08, mix3(a[1], b[1], .74), [.62, .72], Math.atan2(b[0] - a[0], a[1] - b[1])); }
    st.into(M.way); gw.into(M.held); sg.done(); }
  function badges() { var s = Signs(M.badge), n = 0; for (var id in figs) { var f = figs[id]; if (f.lv && f.up > .55) { var p = f.g.position; s.add((f.lv.gold ? 'g' : 'b') + f.lv.order, p.x + .36, .52 + f.m.position.y * .5, p.z + .3, .36); n++; } }
    var bow = function (col, x, z, h) { x += Math.cos(h) * .52; z += Math.sin(h) * .52; s.add('bow' + col % 8, x, .07 + swell(x, z), z, .25, h + Math.PI / 2); n++; };   /* a flat, full triangle in front of each junk, as on the chart */
    for (id in crew) { f = crew[id]; if (!f.hide && !(f.over > 0) && f.sunk < .3) bow(f.col, f.x, f.z, f.h); } if (M.pale && M.pale.g.visible) bow(M.pale.col, M.pale.at[0], M.pale.at[1], M.pale.at[2]);
    if (n || M.badge.visible) s.done(); M.badge.visible = n > 0; }

  /* ---------- gate, whirlpool, rogue wave: the chart's own drawings, laid on the water; what turns there turns here ---------- */
  function decals() {
    var src = R.gSpecial ? [].concat([].slice.call(R.gSpecial.children), [].slice.call(R.gWave.children)) : [], html = src.map(function (n) { return n.outerHTML; }).join(''); if (html === sig.special) return; sig.special = html; M.dec.children.slice().forEach(function (g) { M.dec.remove(g); g.traverse(function (o) { if (o.material) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } }); });
    src.forEach(function (nd) { var k = nd.getAttribute('data-id') || '', c = nd.cloneNode(true), q = /translate\(([-\d.e]+)[ ,]+([-\d.e]+)\)(?:\s*scale\(([\d.]+)\))?/.exec(nd.getAttribute('transform') || ''); if (!q) return; var g = new T.Group(), part = ['', '', ''], at = 0; [].forEach.call(c.children, function (e) { if (e.classList.contains('tw-spin')) { part[1] += e.outerHTML; at = 2; } else part[at] += e.outerHTML; });   /* under, turning, over */
      part.forEach(function (body, i) { if (!body) return; var pl = new T.Mesh(new T.PlaneGeometry(1.4, 1.4), new T.MeshBasicMaterial({ map: C3.picture(body, -.7, -.7, 1.4, 256, function () { sig.kick = 1; }), transparent: true, depthWrite: false, toneMapped: false })); pl.rotation.x = -Math.PI / 2; pl.position.y = .035 + i * .004; pl.renderOrder = 5; if (k[0] === 'w') { pl.renderOrder = 8; pl.material.depthTest = false; } if (i === 1) g.spin = pl; g.add(pl); });
      g.position.set(+q[1], 0, +q[2]); g.scale.setScalar(+(q[3] || 1)); M.dec.add(g); var h = k[0] === 'm' && S.mael[k.slice(1)]; if (h) h.g = g; }); }

  /* ---------- the picture of all squares ---------- */
  function squares(dt) {
    var d = M.map.image.data, i, c, rr, hot = {}, foc = {}, ch = 0; S.legal.forEach(function (s) { hot[s.r * 7 + s.c] = 1; }); if (S.hover) foc[S.hover.r * 7 + S.hover.c] = 120; (OV.descs || []).forEach(function (o) { if (o.k === 'ring') foc[Math.round(o.wz + 3) * 7 + Math.round(o.wx + 3)] = 255; });
    for (rr = 0; rr < 7; rr++) for (c = 0; c < 7; c++) { i = rr * 7 + c; var key = c + ',' + rr, want = S.tiles[key] ? 1 : 0; if (S.ghost && S.ghost.c === c && S.ghost.r === rr) want = 1; var v = first || still() || !dt || !UI.busy && !S.ghost ? want : clamp3(laid[i] + (want ? dt * 3.2 : -dt * 2.4), 0, 1); laid[i] = v; var q = [Math.round(255 * (1 - Math.pow(1 - v, 2))), S.ghost && hot[i] ? 0 : hot[i] ? 255 : 0, S.ghost && S.ghost.c === c && S.ghost.r === rr ? 255 : foc[i] || 0, S.line && (S.line.row === rr || S.line.col === c) ? S.line.row != null ? 255 : 128 : 0]; for (var j = 0; j < 4; j++) if (d[i * 4 + j] !== q[j]) { d[i * 4 + j] = q[j]; ch = 1; } }
    if (ch) M.map.needsUpdate = true; }
  function sync(dt) {
    var k = '', key; for (key in S.tiles) { var L = S.tiles[key]; if (L._b3 == null) { L._b3 = 1; born[key] = first || !UI.busy || still() ? -99 : t + .12; } k += key + ':' + L.paths.join('/') + ';'; } for (key in S.ships) { var s = S.ships[key]; k += s.alive ? s.c + '' + s.r + s.port : ''; } if (k !== sig.tiles) { sig.tiles = k; layWakes(); }
    k = TWLOOK.chart; if (k !== sig.chart) { sig.chart = k; var c = TWLOOK.CHARTS[k] || TWLOOK.CHARTS.old; [['cSea', 'sea'], ['cSea2', 'sea2'], ['cShoal', 'shoal'], ['cTile', 'tile'], ['cTile2', 'tile2'], ['cGrid', 'grid'], ['cInk', 'ink'], ['cWake', 'wake']].forEach(function (q) { U[q[0]].value = vec(c[q[1]]); }); fb.style.background = c.paper; }
    decals(); monsters(dt); sailAll(dt); squares(dt);
    k = [G && G.logN, S.ghost ? S.ghost.c + ',' + S.ghost.r + S.ghost.paths.join() : '', UI.route && UI.route.bad, UI.sel ? UI.sel.t + ',' + UI.sel.r + ',' + UI.sel.s : '', PH.pop, PH.pd && PH.pd.x + ',' + PH.pd.y + ',' + PH.pd.e, UI.arrow ? UI.arrow.a + ',' + UI.arrow.b : '', G && G.phase].join('|'); if (k !== sig.plan && G) { sig.plan = k; try { plan3(); } catch (e) { console.error(e); } }
    if (M.pale && M.pale.g.visible) { var a = M.pale.at; setShip(M.pale, a[0], .03 + swell(a[0], a[1]), a[1], a[2], 0, 0, 1, 0); }
    M.dec.children.forEach(function (g) { if (g.spin) g.spin.rotation.z = still() ? 0 : t * .9; }); badges(); flowFoam(dt); var note = document.getElementById('sea3note'), say3 = !G || !UI.started ? '' : M.dots && !UI.busy ? 'Dots: where your other turns end' : G.opts.noMon ? '' : 'Outer ring: no leviathan rises here'; if (note && note.textContent !== say3) note.textContent = say3; first = 0; }

  /* ---------- the eye: it stands still; high enough to count squares, low enough to see the falls ---------- */
  function aim() {
    var a = (W < 520 ? 70 : 64) * Math.PI / 180, dir = new T.Vector3(0, Math.sin(a), Math.cos(a)), look = new T.Vector3(0, 0, 0), d = 30, pts = [[-3.5, .1, -4.05], [3.7, 0, -3.8], [-4.02, 0, 2.2], [3.72, 0, 3.7], [-3.72, 0, 3.7], [0, -1.1, 3.7]]; cam.aspect = W / Hh; cam.updateProjectionMatrix();
    for (var i = 0; i < 14; i++) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); var x0 = 9, x1 = -9, y0 = 9, y1 = -9; pts.forEach(function (p) { V.set(p[0], p[1], p[2]).project(cam); x0 = Math.min(x0, V.x); x1 = Math.max(x1, V.x); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y); }); var h = Math.tan(cam.fov * Math.PI / 360) * d; camUp.set(0, 1, 0).applyQuaternion(cam.quaternion); look.x += (x0 + x1) / 2 * h * cam.aspect; look.addScaledVector(camUp, (y0 + y1) / 2 * h); d *= Math.max((x1 - x0) / 2, (y1 - y0) / 2) / .985; } }
  function sharp3(q) { if (q === SEA3D.q) return; SEA3D.q = q; r.setPixelRatio(q); r.setSize(W, Hh, false); }
  function best3(high) { return Math.min(high || W >= 520 ? 2 : 1.5, window.devicePixelRatio || 1); }   /* a phone gets 1.5: nearly half the points to draw */
  function fit3() { var w = fb.clientWidth, h = fb.clientHeight; if (!w || !h) return; cv.style.left = fb.offsetLeft + 'px'; cv.style.top = fb.offsetTop + 'px'; cv.style.width = w + 'px'; cv.style.height = h + 'px'; document.getElementById('sea3note').style.fontSize = Math.max(17, w * .034) + 'px'; if (w === W && h === Hh) return; W = w; Hh = h; perf.low = best3(); SEA3D.q = 0; sharp3(best3()); aim(); rimSigns(); sig.plan = sig.kick = 1; try { OV.sig = ''; ovUpdate(); } catch (e) { } }
  function project3() { if (!SEA3D.on) return old.proj(); var B = board.getBoundingClientRect(), q = cv.getBoundingClientRect(); if (!q.width) return null; return function (x, y, z) { V.set(x, y, z).project(cam); return V.z > 1 ? null : [q.left - B.left + (V.x + 1) / 2 * q.width, q.top - B.top + (1 - V.y) / 2 * q.height]; }; }
  function toSea(x, y) {   /* a finger on a head or a sail means that piece, not the square behind it */
    var q = cv.getBoundingClientRect(), u = (x - q.left) / q.width * 2 - 1, v = 1 - (y - q.top) / q.height * 2, hit = null, near = .30, one = 2 / q.width, cell; V.set(1, 0, 0).project(cam); cell = V.x; V.set(0, 0, 0).project(cam); cell -= V.x;
    var test = function (px, pz, up, wx, wz) { V.set(px, up, pz).project(cam); var d = Math.hypot(V.x - u, (V.y - v) / cam.aspect) / cell; if (d < near) { near = d; hit = [wx, wz]; } }; for (var id in crew) { var f = crew[id], s = S.ships[id]; if (s && s.alive) test(f.x, f.z, .25, s.x, s.z); } for (id in figs) { var p = figs[id].g.position; if (!figs[id].gone) { test(p.x, p.z, .42, p.x, p.z); test(p.x, p.z, .15, p.x, p.z); } }
    if (hit) return hit; V.set(u, v, .5).unproject(cam).sub(cam.position); var k = -cam.position.y / V.y; return [cam.position.x + V.x * k, cam.position.z + V.z * k]; }

  /* ---------- rest: after 2 seconds the sea only drifts, 20 seconds after the last touch it stands still ---------- */
  function touch3(e) { stir.touch = performance.now(); if (e.type !== 'pointermove') stir.any = stir.touch; }
  function hear3(f) { ['pointerdown', 'pointermove', 'keydown', 'wheel'].forEach(function (k) { document[f](k, touch3, { capture: true, passive: true }); }); }
  function moving() { if (UI.busy || spray.length || rings.length) return true; for (var id in figs) if (figs[id].gone || figs[id].up < 1) return true; if (S.ghost) for (var i = 0; i < 49; i++) if (laid[i] > 0 && laid[i] < 1) return true; return false; }
  function restSig() {   /* all that can change the picture without a touch */
    var g = S.ghost, a = [UI.busy, UI.started, G && [G.logN, G.turn, G.phase, G.seed], g && [g.c, g.r, g.paths], UI.route && UI.route.bad, UI.sel && [UI.sel.t, UI.sel.r, UI.sel.s], PH.pop, PH.pd && [PH.pd.x, PH.pd.y, PH.pd.e], UI.arrow && [UI.arrow.a, UI.arrow.b], S.legal.map(function (s) { return [s.c, s.r]; }), S.hover && [S.hover.c, S.hover.r], S.line, (OV.descs || []).filter(function (o) { return o.k === 'ring'; }).map(function (o) { return [o.wx, o.wz]; }), TWLOOK.wood, TWLOOK.sail, TWLOOK.chart, G && [youSeat(), hotSeat()], Object.keys(S.tiles).length, Object.keys(S.levs), R.gSpecial && [R.gSpecial.childElementCount, R.gWave.childElementCount], fb.clientWidth, fb.clientHeight];
    for (var id in S.ships) { var s = S.ships[id]; a.push([id, s.alive, s.c, s.r, s.port], [s.x, s.z, s.h, s.y, s.scale, s.sink, s.roll, s.pitch, s.dx || 0, s.dy || 0].map(function (v) { return (+v).toFixed(3); })); } return JSON.stringify(a); }
  function frame3(now) {
    if (!SEA3D.on) return; raf3 = requestAnimationFrame(frame3); if (document.hidden) { perf.last = 0; return; } if (fb.hidden) return leave3(false);
    if (sig.kick || moving()) stir.any = now; else if (now - stir.any > 100 && now - stir.look >= 100) { stir.look = now; var is = restSig(); if (is !== stir.sig) { stir.sig = is; stir.any = now; } }
    var want = now - stir.any < 800 ? 1 : !still() && now - stir.touch < 18000 ? .4 : 0; if (!stir.pace && !want) { perf.last = 0; return; }   /* at rest: nothing is drawn until something changes */
    var gap = perf.last ? now - perf.last : 16; if (want < 1 && stir.pace <= .4 ? gap < 48 : still() && gap < 30) return;   /* the calm sea: 20 pictures a second */
    perf.last = now; fit3(); if (!W) return; var dt = Math.min(.1, gap / 1000); stir.pace = still() || want > stir.pace ? want : Math.max(want, stir.pace - gap / 1000); if (!still()) t += dt * stir.pace * Math.min(3, Math.max(1, UI.speed || 1));   /* it slows down and never stops with a jerk */ sig.kick = 0; if (M.rose.image) U.uRl.value = Math.max(0, Math.log2(M.rose.image.width / (W * SEA3D.q * .56))); U.uT.value = t; U.uPulse.value = still() ? .5 : .5 + .5 * Math.sin(t * 4); sync(dt); r.info.reset(); if (!SEA3D.hold) { r.render(scene, cam); if (window.GXL3) GXL3.frame(); } SEA3D.calls = r.info.render.calls; SEA3D.tris = r.info.render.triangles;
    var own = null; try { own = localStorage.getItem('tw_gfx'); } catch (e) { } if (own === 'high' || SEA3D.pin) return sharp3(best3(1)); if (stir.pace < 1) return; if (gap < 400) perf.ms = perf.ms * .9 + gap * .1; if (++perf.n > 30 && perf.ms > 45 && perf.low > Math.min(best3(), W < 520 ? 1.5 : 1)) { perf.low = Math.max(W < 520 ? 1.5 : 1, perf.low - .25); perf.n = 0; perf.ms = 30; sharp3(perf.low); } }

  function enter3() {
    cv = document.createElement('canvas'); cv.id = 'sea3'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;z-index:1;pointer-events:none;display:block'; r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); cv.removeAttribute('data-engine');   /* three's own mark; the scenarios read it as a number of the game */ r.setClearColor(0, 0); r.info.autoReset = false; r.outputColorSpace = T.SRGBColorSpace;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(9, 1, 15, 120); M.map = new T.DataTexture(new Uint8Array(196), 7, 7); M.map.needsUpdate = true; M.net = netTex(); M.rose = new T.Texture(); var im = new Image(); im.onload = function () { if (SEA3D.on) { M.rose.image = im; M.rose.needsUpdate = true; sig.kick = 1; } }; im.src = 'media/compass-rose.webp';
    U = { uT: { value: 0 }, uPulse: { value: 0 }, uMap: { value: M.map }, uNet: { value: M.net }, uRose: { value: M.rose }, uRl: { value: 0 } }; ['cSea', 'cSea2', 'cShoal', 'cTile', 'cTile2', 'cGrid', 'cInk', 'cWake'].forEach(function (k) { U[k] = { value: new T.Vector3() }; });
    scene.add(M.water = water(), M.falls = falls(), M.mist = mist()); M.beastMat = C3.toon(); M.wakes = stripMesh(FOAM.replace('FLOW', '.16').replace('FL2', '1.').replace('ALPHA', '1.'), 2); M.held = stripMesh(FOAM.replace('FLOW', '.0').replace('FL2', '0.').replace('ALPHA', '.92'), 3);
    M.way = stripMesh('uniform float uBad;void main(){float w=fwidth(vS.y),s=fract(vS.x*2.2-uT*.9+abs(vS.y)*.32);vec3 g=mix(vec3(1.,.77,.24),vec3(1.,.42,.26),uBad);g=mix(g,vec3(1.,.96,.78),smoothstep(.55,.65,s)*(1.-smoothstep(.8,.9,s))*.45);gl_FragColor=vec4(mix(g,cInk,smoothstep(.58-w,.58+w,abs(vS.y))),1.-smoothstep(1.-w*1.5,1.,abs(vS.y)));}', 7, { depthTest: false }); M.way.material.uniforms = Object.assign({ uBad: { value: 0 } }, U);
    M.dec = new T.Group(); scene.add(M.dec); M.rim = signMesh(5); M.now = signMesh(8, 1); M.badge = signMesh(9); foamMeshes();
    fb.insertAdjacentElement('afterend', cv); var css = document.createElement('style'); css.id = 'sea3css'; css.textContent = '#board.sea3 #fb svg{opacity:0}#board.sea3 #ov .oring{display:none}#sea3note{position:absolute;z-index:1;left:0;right:0;bottom:4px;width:fit-content;margin:auto;padding:0 12px;border-radius:99px;background:rgba(243,229,193,.88);pointer-events:none;color:' + INK + ';font:500 17px/1.25 var(--fb)}#sea3note:empty{display:none}html.sk-frame.ph-w #sea3note{bottom:36px}'; document.head.appendChild(css); board.classList.add('sea3');
    var note = document.createElement('div'); note.id = 'sea3note'; cv.insertAdjacentElement('afterend', note);
    old.proj = ovMakeProj; old.sea = R.toWorld; ovMakeProj = project3; R.toWorld = function (x, y) { return SEA3D.on ? toSea(x, y) : old.sea(x, y); };
    old.hear = function (n, d) { if (!SEA3D.on) return; if (n === 'place') { if (!d.leviathan && UI.busy) splash3(d.c - 3, d.r - 3, .9); } else if (n === 'destroy') { splash3(d.c - 3, d.r - 3, 1.3); } else if (n === 'collide') splash3(d.x, d.z, 1.4); else if (n === 'sink') { if (Math.max(Math.abs(d.x), Math.abs(d.z)) < H - .06) splash3(d.x, d.z, 1.1); } else if (n === 'spawn') splash3(d.x, d.z, .8); else if (n === 'roar') { for (var id in figs) { var L = figs[id].L; if (L && L.c === d.c && L.r === d.r) figs[id].hit = 1; } } else if (n === 'cannon' && d.to && d.to.c != null) setTimeout(function () { if (SEA3D.on) splash3(d.to.c - 3, d.to.r - 3, 1.5); }, 900 / (UI.speed || 1)); }; TWKit.on('*', old.hear);
    cv.addEventListener('webglcontextlost', function () { if (window.GXL3 && SEA3D.on) GXL3.lost(); SEA3D.dead = true; leave3(false); }); addEventListener('pagehide', function (e) { if (!e.persisted) leave3(true); });
    hear3('addEventListener'); stir.any = performance.now(); SEA3D.on = true; try { OV.sig = ''; ovUpdate(); } catch (e) { } raf3 = requestAnimationFrame(frame3); }
  function leave3(lose) {   /* everything goes back; the flat chart was there all the time */
    if (!SEA3D.on) return; SEA3D.on = false; hear3('removeEventListener'); cancelAnimationFrame(raf3); ovMakeProj = old.proj; R.toWorld = old.sea; TWKit.off('*', old.hear); board.classList.remove('sea3'); ['sea3css', 'sea3note'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); }); cv.remove();
    for (var k in S.levs) delete S.levs[k].group; for (k in crew) if (crew[k].tex) crew[k].tex.dispose(); if (M.pale) M.pale.tex.dispose(); scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); [M.map, M.net, M.rose, M.signT].forEach(function (x) { x.dispose(); }); C3.free(); r.dispose(); if (lose && !SEA3D.dead) r.forceContextLoss(); crew = {}; figs = {}; scene = null; try { OV.sig = ''; ovUpdate(); } catch (e) { } }
  SEA3D.leave = leave3; SEA3D.draw = function () { if (r && scene) r.render(scene, cam); }; SEA3D.stats = function () { return { calls: SEA3D.calls, tris: SEA3D.tris, q: SEA3D.q, rest: !stir.pace, geo: r.info.memory.geometries, tex: r.info.memory.textures }; };
  if (K.mode === '2d') try { enter3(); } catch (e) { console.warn('3D sea not started', e); if (SEA3D.on) leave3(false); else { board.classList.remove('sea3'); if (cv) cv.remove(); } }
  if (window.GXL3) GXL3.run(function () { leave3(true); }, function () { return !!UI.busy; });
})();
