/* The 3D look, part 1: what stands in the landscape. The birds are the game's own drawings, cut out and gently rounded like soft toys; nests, eggs, trees and stones are
   small solid shapes with the same ink line. Part 2 (reserve3d.js) puts them in their places. Loaded only on demand, see look3d.js. */
window.PP3S = function (T) { 'use strict';
var S3 = {}, INK3 = '#2b2135', mats = [], lin = function (h) { return new T.Color(h); };
// ---------- many solid shapes glued into one drawing. The ink line is the same shape a little larger, seen from inside
function Pile() { this.p = []; this.n = []; this.c = []; this.i = []; }
var BASE = { ball: new T.SphereGeometry(1, 12, 8), lump: new T.SphereGeometry(1, 9, 6), cone: new T.ConeGeometry(1, 1, 9), rod: new T.CylinderGeometry(1, 1, 1, 10), drum: new T.CylinderGeometry(1, 1, 1, 32), dome: new T.SphereGeometry(1, 24, 14), stick: new T.CylinderGeometry(1, 1, 1, 5), box: new T.BoxGeometry(1, 1, 1), roof: new T.CylinderGeometry(.42, 1, 1, 4).rotateY(Math.PI / 4) };
var mx = new T.Matrix4(), qx = new T.Quaternion(), ex = new T.Euler(), vx = new T.Vector3(), nx = new T.Vector3(), nm = new T.Matrix3();
Pile.prototype.add = function (kind, col, at, size, rot, line, lcol) {
  var g = typeof kind === 'string' ? BASE[kind] : kind, P = g.attributes.position, N = g.attributes.normal, I = g.index.array, k = this.p.length / 3, c = lin(col), i, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  rot = rot || [0, 0, 0]; mx.compose(new T.Vector3(at[0], at[1], at[2]), qx.setFromEuler(ex.set(rot[0], rot[1], rot[2])), new T.Vector3(size[0], size[1], size[2])); nm.getNormalMatrix(mx);
  for (i = 0; i < P.count; i++) { vx.fromBufferAttribute(P, i).applyMatrix4(mx); nx.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.p.push(vx.x, vx.y, vx.z); this.n.push(nx.x, nx.y, nx.z); this.c.push(c.r, c.g, c.b); ['x', 'y', 'z'].forEach(function (a, j) { lo[j] = Math.min(lo[j], vx[a]); hi[j] = Math.max(hi[j], vx[a]); }); }
  for (i = 0; i < I.length; i++) this.i.push(I[i] + k);
  if (line) { var k2 = this.p.length / 3, l = lin(lcol || INK3); for (i = 0; i < P.count; i++) { for (var j = 0; j < 3; j++) { var m = (lo[j] + hi[j]) / 2, s = Math.max(1e-4, hi[j] - lo[j]); this.p.push(m + (this.p[(k + i) * 3 + j] - m) * (s + 2 * line) / s); } this.n.push(0, 1, 0); this.c.push(l.r, l.g, l.b); } for (i = 0; i < I.length; i += 3) this.i.push(I[i] + k2, I[i + 2] + k2, I[i + 1] + k2); }
  return this; };
// a flat or upright patch: four corners, counter-clockwise as seen
Pile.prototype.quad = function (a, b, c, d, col, n) { var k = this.p.length / 3, q = lin(col), t = this; [a, b, c, d].forEach(function (v) { t.p.push(v[0], v[1], v[2]); t.n.push(n[0], n[1], n[2]); t.c.push(q.r, q.g, q.b); }); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this; };
Pile.prototype.geo = function () { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; };
S3.Pile = Pile;
var gr = new T.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, T.RedFormat); gr.minFilter = gr.magFilter = T.NearestFilter; gr.needsUpdate = true;
S3.toy = new T.MeshToonMaterial({ vertexColors: true, gradientMap: gr }); S3.land = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); mats.push(S3.toy, S3.land);

// ---------- a bird: its drawing without the ground; what swims is cut at the water line
var W3 = 220, H3 = 208, texs = {}, forms = {};
S3.swims = function (id) { var d = toonSpec(id); return !!(d && d.water); }; S3.flies = function (id) { var d = toonSpec(id); return !!d && d.a === 'fly'; };
function cutout(id, mood) { var d = toonSpec(id), log = d.log ? TK.p('M24 152 H176 V182 H24Z', '#b9794a') + TK.l('M40 164 h40 M96 172 h50', 3, '#8a5532') : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W3 * 2 + '" height="' + H3 * 2 + '" viewBox="-10 -20 ' + W3 + ' ' + H3 + '">' + (d.water ? '<clipPath id="w"><path d="M-20 -30H230V' + d.water + 'H-20Z"/></clipPath><g clip-path="url(#w)">' : '<g>') + (log ? '<g stroke="' + INKC + '" stroke-width="4.6">' + log + '</g>' : '') + toonCut(id, mood) + '</g></svg>'; }
var EDGE3 = 9;
// a light rim round the outline, so a dark bird does not sink into wood or water; what swims has none under the water line
function edge(x, w, h, low) { var a = document.createElement('canvas'), b = document.createElement('canvas'), y, i; a.width = b.width = w; a.height = b.height = h; a.getContext('2d').drawImage(x.canvas, 0, 0); y = b.getContext('2d'); y.drawImage(a, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fffaf0'; y.fillRect(0, 0, w, h);
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.save(); if (low) { x.beginPath(); x.rect(0, 0, w, low); x.clip(); } for (i = 0; i < 20; i++) x.drawImage(b, Math.cos(i * .31416) * EDGE3, Math.sin(i * .31416) * EDGE3); x.restore(); x.drawImage(a, 0, 0); }
S3.pic = function (id, mood, done) {   // {t: texture} at once when it is known, else later through done
  var k = id + '|' + (mood || '') + (looksRight(id) ? '|r' : ''), q = texs[k]; if (q) { if (!q.t) q.w.push(done); return q; } q = texs[k] = { t: null, w: [done] };
  var im = new Image(), own = paintURL(id), c = document.createElement('canvas'); c.width = W3 * 2; c.height = H3 * 2;
  im.onload = function () { if (texs[k] !== q) return; var x = c.getContext('2d', { willReadFrequently: true });
    if (own) { x.beginPath(); x.roundRect(40, 20, W3 * 2 - 80, H3 * 2 - 30, 30); x.save(); x.clip(); var s = Math.max((W3 * 2 - 80) / im.naturalWidth, (H3 * 2 - 30) / im.naturalHeight); x.drawImage(im, W3 - im.naturalWidth * s / 2, H3 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); x.restore(); x.lineWidth = 9; x.strokeStyle = INK3; x.stroke(); }   // a painted picture (owner's art) stands there as it is
    else { if (looksRight(id)) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(im, 0, 0, c.width, c.height); edge(x, c.width, c.height, (toonSpec(id).water || 0) * 2 + (toonSpec(id).water ? 40 : 0)); }
    if (!forms[id]) forms[id] = puff(x, c.width, c.height); q.t = new T.CanvasTexture(c); q.t.colorSpace = T.SRGBColorSpace; q.t.anisotropy = 4; q.w.forEach(function (f) { if (f) f(q); }); q.w = []; };
  im.src = own || 'data:image/svg+xml,' + encodeURIComponent(cutout(id, mood)); return q; };
/* the drawing gets a belly: the further from its edge, the nearer to the eye. 1 unit = 200 of the drawing; the feet stand on y = 0 */
function puff(x, w, h) { var gw = 74, gh = 70, a = x.getImageData(0, 0, w, h).data, D = new Float32Array(gw * gh), i, j, bot = 0, R = 13;
  for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) { var on = a[((j + .5) * h / gh | 0) * w * 4 + ((i + .5) * w / gw | 0) * 4 + 3] > 120; D[j * gw + i] = on ? 99 : 0; }
  for (j = h - 1; j >= 0 && !bot; j--) for (i = 0; i < w; i += 2) if (a[(j * w + i) * 4 + 3] > 120) { bot = j; break; }
  var g = function (i, j) { return i < 0 || j < 0 || i >= gw || j >= gh ? 0 : D[j * gw + i]; };
  for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) D[j * gw + i] = Math.min(g(i, j), g(i - 1, j) + 1, g(i, j - 1) + 1, g(i - 1, j - 1) + 1.4, g(i + 1, j - 1) + 1.4);
  for (j = gh - 1; j >= 0; j--) for (i = gw - 1; i >= 0; i--) D[j * gw + i] = Math.min(g(i, j), g(i + 1, j) + 1, g(i, j + 1) + 1, g(i + 1, j + 1) + 1.4, g(i - 1, j + 1) + 1.4);
  var box = { x0: 9, x1: -9, top: 0 }; for (j = 0; j < gh; j++) for (i = 0; i < gw; i++) if (D[j * gw + i] > 0) { var X = ((i + .5) / gw - .5) * W3 / 200; box.x0 = Math.min(box.x0, X); box.x1 = Math.max(box.x1, X); box.top = Math.max(box.top, (bot / h - j / gh) * H3 / 200); }   // what of the drawing can be seen, so it can be fitted into its space
  var nx = 18, ny = 17, P = [], U = [], I = [], live = [], z = function (u, v) { var s = 0, n = 0, m = 0; for (var q = -1; q < 2; q++) for (var p = -1; p < 2; p++) { var d = g(Math.round(u * gw - .5) + p, Math.round(v * gh - .5) + q); m = Math.max(m, d); s += d; n++; } s = Math.min(1, s / n / R); live.push(m > 0); return .17 * Math.sqrt(1 - (1 - s) * (1 - s)); };
  for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { var u = i / nx, v = j / ny; P.push((u - .5) * W3 / 200, (bot / h - v) * H3 / 200, z(u, v)); U.push(u, 1 - v); }
  for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var k = j * (nx + 1) + i; if (live[k] || live[k + 1] || live[k + nx + 1] || live[k + nx + 2]) I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  var q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); q.box3 = box; return q; }
S3.form = function (id) { return forms[id]; };

// ---------- nests: the five homes of the cards, each a tray with a hollow for every egg that fits
S3.spots = function (n) { var one = n < 5, c = one ? n : Math.ceil(n / 2), k = n === 4 ? .8 : 1, o = []; for (var i = 0; i < n; i++) { var b = i >= c, m = b ? n - c : c; o.push([((b ? i - c : i) - (m - 1) / 2) * k, one ? 0 : b ? -.62 : .62]); } return { c: Math.max(c * k, 1), two: !one, at: o }; };   // up to four eggs lie in one row, so none hides another
var nests = {};
S3.nest = function (kind, n) { var key = kind + n; if (nests[key]) return nests[key];   // one egg place = 1 wide; front row first
  var q = S3.spots(n), hw = q.c / 2 + .34, hd = q.two ? 1.36 : .84, p = new Pile(), L = .075, i, a, hollow = { bowl: '#b87a3c', cavity: '#c08d72', ground: '#d3ad68', platform: '#c08546', star: '#e0a820' }[kind] || '#d3ad68';
  if (kind === 'bowl') { p.add('ball', '#d99a55', [0, .16, 0], [hw + .2, .42, hd + .2], null, L); p.add('rod', '#c98a48', [0, .46, 0], [hw + .1, .2, hd + .1], null, L); }
  else if (kind === 'cavity') { p.add('rod', '#b9794a', [0, .3, 0], [hw + .2, .66, hd + .2], null, L); p.add('rod', '#e0b57e', [0, .62, 0], [hw + .06, .06, hd + .06]); p.add('stick', '#8a5532', [-hw * .5, .3, hd + .18], [.05, .4, .05]); p.add('stick', '#8a5532', [hw * .3, .24, hd + .2], [.05, .3, .05]); }
  else if (kind === 'platform') { for (i = -2; i <= 2; i++) p.add('stick', i % 2 ? '#c98a48' : '#d99a55', [0, .18, i * hd / 2.1], [.13, hw * 2 + .7, .13], [0, i * .05, Math.PI / 2], L); for (i = -2; i <= 2; i++) p.add('stick', i % 2 ? '#d99a55' : '#c98a48', [i * hw / 2.1, .4, 0], [.13, hd * 2 + .5, .13], [Math.PI / 2, 0, i * .06], L); }
  else if (kind === 'star') { for (i = 0; i < 5; i++) { a = i * 1.2566 - Math.PI / 2; p.add('cone', '#ffcf3f', [Math.cos(a) * hw * .98, .24, Math.sin(a) * hd * .98], [.5, .8, .3], [Math.PI / 2, 0, a - Math.PI / 2], L); } p.add('rod', '#ffcf3f', [0, .3, 0], [hw + .1, .4, hd + .1], null, L); }
  else { p.add('rod', '#e8c988', [0, .2, 0], [hw + .22, .4, hd + .22], null, L); for (i = 0; i < 10; i++) { a = i * .6283; if (Math.sin(a) < .75) p.add('cone', i % 2 ? '#5fa84c' : '#7cc35c', [Math.cos(a) * (hw + .22), .5, Math.sin(a) * (hd + .2)], [.13, .8, .13], [Math.sin(a) * .3, 0, -Math.cos(a) * .4], .04); } }
  var top = { bowl: .57, cavity: .66, platform: .54, star: .51 }[kind] || .41; q.at.forEach(function (s) { p.add('rod', hollow, [s[0], top + .012, s[1]], [.36, .03, .44]); });
  var g = p.geo(); g.top = top; g.w = hw * 2 + .5; g.d = hd * 2; return nests[key] = g; };
// an egg: 1 = the width of a place
S3.egg = function () { var g = new T.SphereGeometry(.37, 14, 10), P = g.attributes.position; for (var i = 0; i < P.count; i++) { var y = P.getY(i); P.setY(i, y * 1.28); if (y > 0) { var s = 1 - y * .42; P.setX(i, P.getX(i) * s); P.setZ(i, P.getZ(i) * s); } } g.computeVertexNormals(); var p = new Pile(); p.add(g, '#ffffff', [0, .4, 0], [1, 1, 1], null, .075); g.dispose(); return p.geo(); };

// a free place: a pale flat egg with a dashed outline, turned to the eye, so I can count what still fits
S3.hole = function (elev) { var p = new Pile(), n = 9, c = Math.cos(elev), s = Math.sin(elev), at = function (a, k) { var y = .42 + Math.sin(a) * .44 * k, x = Math.cos(a) * .31 * k * (Math.sin(a) > 0 ? 1 - Math.sin(a) * .22 : 1); return [x, y * c + .06, .2 - y * s]; }; for (var i = 0; i < 18; i++) p.quad([0, .42 * c + .06, .19 - .42 * s], at(i * .34907, 1), at((i + 1) * .34907, 1), [0, .42 * c + .06, .19 - .42 * s], '#fff1d0', [0, 1, 0]);
  for (i = 0; i < n; i++) { var a = i / n * 6.2832, b = a + .42; p.quad(at(a, .84), at(a, 1.1), at(b, 1.1), at(b, .84), '#54402f', [0, 1, 0]); } return p.geo(); };

// ---------- plants and things. (x, y, z) = the foot, k = height
S3.tree = function (p, x, y, z, k, n, line) { var st = '#7fa86a', c = [['#b4d99c', '#a5cf8c'], ['#c0e0a8', '#b1d698'], ['#a3cc90', '#94c080']][n % 3];
  p.add('stick', '#d0a878', [x, y + k * .16, z], [k * .055, k * .34, k * .055], null, line, st);
  if (n % 3 === 1) [[.42, .3, .5], [.66, .23, .42], [.87, .15, .3]].forEach(function (q, i) { p.add('cone', c[i % 2], [x, y + k * q[0], z + i * .004], [k * q[1], k * q[2], k * q[1]], [0, i, 0], line, st); });
  else [[-.17, .5, .21], [.17, .52, .2], [0, .74, .25]].forEach(function (q, i) { p.add('lump', c[i > 1 ? 0 : 1], [x + k * q[0], y + k * q[1], z + (i > 1 ? .03 : 0)], [k * q[2], k * q[2] * .95, k * q[2]], null, line, st); }); };
S3.tuft = function (p, x, y, z, k, col) { [-.45, 0, .45].forEach(function (a) { p.add('cone', col, [x + a * k * .5, y + k * .4, z], [k * .1, k * (1 - Math.abs(a) * .5), k * .1], [0, 0, -a * .9]); }); };
S3.bloom = function (p, x, y, z, k, col) { p.add('stick', '#8fb36a', [x, y + k * .4, z], [k * .05, k * .8, k * .05]); p.add('lump', col, [x, y + k * .85, z], [k * .24, k * .2, k * .24], null, k * .06); p.add('lump', '#ffcf3f', [x, y + k * .92, z + k * .16], [k * .1, k * .1, k * .1]); };
S3.shroom = function (p, x, y, z, k) { p.add('rod', '#fff6e2', [x, y + k * .3, z], [k * .14, k * .6, k * .14], null, k * .05); p.add('lump', '#ff8f7a', [x, y + k * .62, z], [k * .42, k * .32, k * .42], null, k * .06); p.add('lump', '#ffffff', [x - k * .12, y + k * .8, z + k * .26], [k * .08, k * .07, k * .05]); };
S3.reed = function (p, x, y, z, k, a) { p.add('stick', '#7fb58a', [x, y + k * .42, z], [k * .022, k * .84, k * .022], [0, 0, a || 0]); p.add('rod', '#c08a58', [x - Math.sin(a || 0) * k * .42, y + k * .86, z], [k * .055, k * .22, k * .055], [0, 0, a || 0], k * .02); };
S3.hay = function (p, x, y, z, k) { p.add('rod', '#ffd97c', [x, y + k * .5, z], [k * .5, k * .9, k * .5], [0, .25, Math.PI / 2], k * .035, '#c79c48'); p.add('rod', '#f1c25e', [x + k * .43, y + k * .5, z + k * .115], [k * .32, k * .08, k * .32], [0, .25, Math.PI / 2]); };
S3.stone = function (p, x, y, z, k) { p.add('lump', '#cfc6d2', [x, y + k * .2, z], [k * .5, k * .34, k * .4], [0, 1, 0], k * .05, '#8f87a3'); };
S3.free = function () { [texs, forms, nests].forEach(function (o) { for (var k in o) { var x = o[k] && (o[k].dispose ? o[k] : o[k].t); if (x) x.dispose(); delete o[k]; } }); for (var b in BASE) BASE[b].dispose(); gr.dispose(); mats.forEach(function (m) { m.dispose(); }); };
return S3; };
