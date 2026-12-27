/* The 3D look, part 2: my reserve. Forest, meadow and marsh are three terraces of one slope, drawn exactly behind the spaces of my mat: every space, button, number and tap of
   the table stays where it is, only its painted ground goes away. Reads the table (S(), UI, the classes of its elements), never a rule. The feeder is a small tower: the dice
   fall in at the top and roll out onto its tray. One canvas with two windows, #mat and #fdr. 1 unit = 100 px of the screen in both. Shapes: sprite3d.js. */
(function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
var T = THREE, S3, R3, cv, on3 = false, dead = false, land, tower, mats3 = [], RAD = Math.PI / 180, LEAN3 = 9 * RAD, now = 0, dirty = true, live = 0, last3 = 0, wake3 = 0, life3 = 0, moves3 = false, stat = window.PP3 = {};
var css3 = document.createElement('style'); css3.textContent = [
  '#c3d{position:absolute;z-index:-1;pointer-events:none}.r3 #tb{isolation:isolate}',
  '.r3 #mat{background:none}.r3 #mat .mr{background:none}.r3 #mat .mr.using{box-shadow:inset 0 0 0 4px var(--tom)}',
  '.r3 #mat .pr,.r3 #mat .mhl b{background:rgba(255,253,246,.9);color:var(--ink);border-radius:8px}.r3 #mat .pr{justify-self:center;padding:0 9px}.r3 #mat .pr.px{visibility:hidden}.r3 #mat .mhl b{padding:3px 7px}',
  '.r3 #mat .pc{background:none;border-color:transparent;box-shadow:none;overflow:visible;animation:none}.r3 #mat .up3 .ppic>.art{visibility:hidden}.r3 #mat .pe{display:none}.r3 #mat .palebird{opacity:1}.r3 #mat .palebird .pc{border-color:rgba(43,33,53,.55)}',
  '.r3 #mat .pf{background:none;padding:0;min-height:0;justify-content:center;flex:0 0 auto}.r3 #mat .pn{background:rgba(255,253,246,.92);border-radius:7px;padding:1px 7px 2px}',
  '.r3 #mat .sp:not(.first){background:rgba(255,253,246,.5);border-color:rgba(43,33,53,.2)}.r3 #mat .sp.first{box-shadow:0 3px 0 rgba(43,33,53,.28)}',
  '.r3 #rvl .rr{background:var(--v0) center/100% 100%}.r3 #rvl .rr[data-h="1"]{background-image:var(--v1)}.r3 #rvl .rr[data-h="2"]{background-image:var(--v2)}.r3 #rvl .ri{background:rgba(255,253,246,.82);border-radius:6px}.r3 #rvl .rb.free{background:rgba(255,253,246,.4);border-color:rgba(43,33,53,.2)}.r3 #rvl .cut3{border-color:transparent;background:radial-gradient(closest-side,rgba(43,33,53,.34),transparent) 50% 100%/62% 26% no-repeat;overflow:visible}.r3 #rvl .cut3>.art{visibility:hidden}.r3 #rvl .cut3::before{content:"";position:absolute;inset:-5px 0 1px;background:var(--cut) 50% 100%/contain no-repeat}.r3 #rvl .cut3>b,.r3 #rvl .cut3>em,.r3 #rvl .cut3>u{border:1.5px solid var(--line);border-radius:7px}',
  '.r3 #mat .pc .qstand{visibility:hidden}.r3 #mat .od{left:auto;right:-3px;top:0;transform:none;z-index:3}.r3 #mat .pf{z-index:3}',
  '.r3 #fdr .roof{visibility:hidden}.r3 #fdr .tray5{background:none;border-color:transparent}.r3 .die{background:none;border-color:transparent;box-shadow:none;justify-content:flex-end;animation:none!important}.r3 .die .fi{display:none}.r3 .die.out{background:none}',
  '.r3 .die small{background:rgba(255,253,246,.94);border-radius:7px;padding:0 6px 1px;line-height:1.1}.r3 .die.fall3 small{visibility:hidden}',
  '@media (min-width:1000px){.r3 #fdr .roof{flex:1 1 auto;max-height:none!important;min-height:60px}.r3 #fdr .tray5{flex:0 0 auto}.r3 #mat .pf{position:absolute;left:0;bottom:0}.r3 #mat .pn{overflow:visible}.r3 #mat .pp{left:auto;right:36px}.r3 #fdr{position:relative}.r3 #fdr .sill{position:absolute;left:0;top:4px;padding:0 9px;border-radius:9px;border-width:2px;background:var(--paper);color:var(--ink)}.r3 #fdr .die{height:62px}.r3 #mat .pm{right:2px;bottom:1px;z-index:2}.r3 #mat .ppic{position:static}}',
  '@media (min-width:1000px) and (max-width:1750px),(min-width:1000px) and (max-height:900px){.r3 #fdr{justify-content:flex-end}.r3 #fdr .roof{display:none}.r3 #fdr .tray5{margin:0 0 0 62px;padding:6px;height:100%;box-sizing:border-box;grid-template-rows:1fr 1fr;align-content:stretch}.r3 #fdr .sill{display:none}.r3 #mat .pp{right:32px}.r3 #mat .pm i{padding:0 3px 0 1px}.r3 #mat .pn{padding:0 4px 1px}.r3 #mat .pn.long{letter-spacing:-1.3px}.r3 #fdr .die{height:auto;min-height:0}}',
  '@media (max-width:999px){.r3 #mat .pr,.r3 #mat .mhl b{padding:0 5px}.r3 #fdr{flex-direction:row;align-items:flex-end;justify-content:flex-end}.r3 #fdr .roof,.r3 #fdr .sill{display:none}.r3 #fdr .tray5{width:calc(100% - 96px);margin:0 0 5px;padding:5px;gap:4px}.r3 #fdr .die{height:74px}.r3 .die small{padding:0 3px;letter-spacing:-.3px}.r3 #mat .pp{left:auto;right:0;top:-3px}.r3 #mat .pk{top:20px;right:1px}.r3 #mat .od{top:15px;right:-4px}.r3 #mat .pm{right:-1px;bottom:-4px;z-index:2}.r3 #mat .hr3 .pm{right:auto;left:-1px}.r3 #mat .hr3 .pp{right:auto;left:0}.r3 #mat .hr3 .pk{right:auto;left:1px}}'].join('\n');
var clamp3 = function (v) { return Math.max(0, Math.min(1, v)); }, still = function () { return reduced() || UI.fast; }, rnd3 = function (n) { return function () { return (n = n * 16807 % 2147483647) / 2147483647; }; };
var mat3 = function (m) { mats3.push(m); return m; };

// ---------- a window: a camera that sees one box of the page. at(px, py, y) = where the eye through that dot of the page meets the height y
function Pane(sel, elev, dist) { this.sel = sel; this.e = elev * RAD; this.d = dist; this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(20, 1, 1, 90); this.r = { x: 0, y: 0, w: 1, h: 1 };
  this.scene.add(new T.HemisphereLight(0xffffff, 0xf3dfc0, 2.35)); var s = this.sun = new T.DirectionalLight(0xfff0d0, 1.35); s.castShadow = true; s.shadow.bias = -.0008; s.shadow.normalBias = .02; s.shadow.radius = 4; this.scene.add(s, s.target); }
Pane.prototype.fit = function (o) { var b = $(this.sel).getBoundingClientRect(), r = this.r = { x: b.left - o.left, y: b.top - o.top, w: Math.max(1, b.width), h: Math.max(1, b.height), px: b.left, py: b.top }, c = this.cam, s = this.sun;
  c.fov = 2 * Math.atan(r.h / 200 / this.d) / RAD; c.aspect = r.w / r.h; c.near = this.d - 9; c.far = this.d + 14; c.position.set(0, this.d * Math.sin(this.e), this.d * Math.cos(this.e)); c.rotation.set(-this.e, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  var w = r.w / 200 + .8, h = r.h / 200 + 1.3; s.position.set(-4.5, 11, 6.5); s.target.position.set(0, 0, 0); Object.assign(s.shadow.camera, { left: -w, right: w, top: h, bottom: -h, near: 1, far: 26 }); s.shadow.camera.updateProjectionMatrix(); s.shadow.mapSize.set(w > 3 ? 2048 : 1024, 1024); if (s.shadow.map) { s.shadow.map.dispose(); s.shadow.map = null; } };
Pane.prototype.ray = function (px, py) { return new T.Vector3((px / this.r.w) * 2 - 1, 1 - (py / this.r.h) * 2, .5).unproject(this.cam).sub(this.cam.position); };
Pane.prototype.at = function (px, py, y) { var d = this.ray(px, py), p = this.cam.position, t = (y - p.y) / d.y; return [p.x + d.x * t, y, p.z + d.z * t]; };
Pane.prototype.up = function (py, z) { var d = this.ray(this.r.w / 2, py), p = this.cam.position; return p.y + d.y * (z - p.z) / d.z; };   // how high the eye passes over the line z
Pane.prototype.px = function (p) { var c = this.cam.position; return ((c.y - p[1]) * Math.sin(this.e) + (c.z - p[2]) * Math.cos(this.e)) / this.d * .01; };   // the size of one dot of the page at p
Pane.prototype.box = function (el) { var b = el.getBoundingClientRect(); return { x: b.left - this.r.px, y: b.top - this.r.py, w: b.width, h: b.height }; };

// ================= the reserve
var TOP = ['#c3e4ab', '#fbe3a3', '#aee0f2'], LIP = ['#8fc07a', '#e0b85e', '#e9f8fd'], WALL = ['#d3a878', '#d9ad74', '#7cc4e0'], WALLD = ['#c0925f', '#c4955a', '#5fb0d2'], PAD = ['#a5d08b', '#f0cd7c', '#8fd08a'];
var world3, waves, pads, ring3, cube3, eggs3, holes3, mEgg, birds3 = {}, lay3 = null, C3 = [], m4 = new T.Matrix4(), q4 = new T.Quaternion(), e4 = new T.Euler(), v4 = new T.Vector3(), s4 = new T.Vector3(), c4 = new T.Color();
function setAt(im, i, x, y, z, sx, sy, sz, ry) { q4.setFromEuler(e4.set(0, ry || 0, 0)); im.setMatrixAt(i, m4.compose(v4.set(x, y, z), q4, s4.set(sx, sy, sz))); }
function wavy(x, r) { return Math.sin(x * 1.7 + r * 2) * .035 + Math.sin(x * 4.1 + r) * .018; }
function measure() {   // the terraces follow the rows of my mat: ground, then a bank of a fifth of the row
  var rows = [0, 1, 2].map(function (r) { return land.box($('#mat .mr[data-h="' + r + '"]')); }), gap = (rows[1].y - rows[0].y - rows[0].h) / 2, pitch = rows[1].y - rows[0].y, bank = pitch * .19, L = { rows: rows, pitch: pitch, bank: bank, y: [0, 0, 0], z: [0, 0, 0], cell: [] };
  L.lip = rows.map(function (q) { return q.y + q.h + gap - bank; }); L.z[2] = land.at(0, L.lip[2], 0)[2];
  [1, 0].forEach(function (r) { L.z[r] = land.at(0, L.lip[r] + bank, L.y[r + 1])[2]; L.y[r] = land.up(L.lip[r], L.z[r]); });
  for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) L.cell.push(land.box(cellEl(r, c))); return L; }
function cellAt(r, c) { return lay3.cell[r * 6 + c]; }
function spot3(r, px, py) { return land.at(px, py, lay3.y[r]); }
function scenery3() {
  var L = lay3, p = new S3.Pile(), q = new S3.Pile(), W = land.r.w, x0 = land.at(0, 0, L.y[0])[0] - 1.2, x1 = -x0, r, i, x, P = L.pitch, U = P * .01, rn = rnd3(77), ph = isPhone(), ln = U * .014;
  for (r = 0; r < 3; r++) { var y = L.y[r], z = L.z[r], yb = r < 2 ? L.y[r + 1] : y - 2.5, st = .09;
    for (x = x0; x < x1; x += st) { var a = z + wavy(x, r), b = z + wavy(x + st, r), h = U * .055, s0 = h * (1 + .7 * Math.abs(Math.sin(x * 7))), s1 = h * (1 + .7 * Math.abs(Math.sin((x + st) * 7))), back = r ? L.z[r - 1] - .4 : z - 9;
      p.quad([x, y, a], [x + st, y, b], [x + st, y, back], [x, y, back], TOP[r], [0, 1, 0]);
      p.quad([x, yb, a - .02], [x + st, yb, b - .02], [x + st, y, b - .02], [x, y, a - .02], WALL[r], [0, .55, .83]);
      if (r < 2) p.quad([x, y - s0, a], [x + st, y - s1, b], [x + st, y, b], [x, y, a], LIP[r], [0, .8, .6]); else p.quad([x, y - h * .5, a], [x + st, y - h * .5, b], [x + st, y, b], [x, y, a], LIP[r], [0, .9, .4]); }
    for (i = 0; i < 9 && r < 2; i++) { x = x0 + 1.2 + rn() * (x1 - x0 - 2.4); q.add('lump', WALLD[r], [x, (y + yb) / 2 - U * .03, z + wavy(x, r) - .02], [U * (.05 + rn() * .07), U * .035, U * .03]); } }
  // the brook: from the wood over both banks into the marsh, under the last space of the rows
  var br = cellAt(0, 5), bx = br.x + br.w / 2, bw = br.w * .36;
  for (r = 0; r < 2; r++) { var zf = L.z[r], zb = r ? L.z[0] : zf - 5, y2 = L.y[r] + .006, n = 14, cx = function (z) { return land.at(bx, L.lip[r], L.y[r])[0] + Math.sin(z * 3 + r) * U * .05; }, hw = bw * land.px([0, L.y[r], zf]);
    for (i = 0; i < n; i++) { var za = zb + (zf + .04 - zb) * i / n, zc = zb + (zf + .04 - zb) * (i + 1) / n; [[1.22, LIP[r], 0], [1, '#9ed9ef', .004]].forEach(function (k) { p.quad([cx(zc) - hw * k[0], y2 + k[2], zc], [cx(zc) + hw * k[0], y2 + k[2], zc], [cx(za) + hw * k[0], y2 + k[2], za], [cx(za) - hw * k[0], y2 + k[2], za], k[1], [0, 1, 0]); }); }
    var fx = cx(zf), yf = L.y[r + 1]; p.quad([fx - hw, yf, zf + .09], [fx + hw, yf, zf + .09], [fx + hw, y2, zf + .05], [fx - hw, y2, zf + .05], '#b5e5f6', [0, .6, .8]); [-.55, 0, .5].forEach(function (k) { p.quad([fx + hw * k, yf, zf + .1], [fx + hw * (k + .14), yf, zf + .1], [fx + hw * (k + .14), y2 - .02, zf + .06], [fx + hw * k, y2 - .02, zf + .06], '#ffffff', [0, .7, .7]); });
    [-.8, -.3, .25, .75].forEach(function (k, j) { q.add('lump', '#ffffff', [fx + hw * k, yf + .01, zf + .13], [U * .07, U * (.05 + j % 2 * .02), U * .06], null, U * .01, '#9fcfe0'); }); }
  // the wood stands at the back, pale, so the birds in front keep the attention
  var n2 = Math.round(W / P * 1.9); for (r = 2; r >= 0; r--) for (i = 0; i <= n2; i++) { x = W * (i + (r % 2 ? .5 : 0) + (rn() - .5) * .35) / n2; if (Math.abs(x - bx) < bw * 1.4) continue; var t = land.at(x, L.rows[0].y + P * (.16 - r * .24), L.y[0]); S3.tree(q, t[0], t[1], t[2], U * (.72 + rn() * .2), i * 2 + r, ln * 1.5); }
  // between the spaces, at the back of each terrace and near its edge
  for (i = 0; i < 6; i++) { var g = cellAt(0, i), gx = g.x - (ph ? 1 : 3), w1 = spot3(1, gx, L.rows[1].y + P * .13), w2 = spot3(2, gx, L.rows[2].y + P * .12), f0 = spot3(0, gx, L.lip[0] - P * .07), f1 = spot3(1, gx, L.lip[1] - P * .08);
    if (i && i < 5) { if (i % 2) S3.hay(q, w1[0], w1[1], w1[2], U * .3); else [-1, 0, 1].forEach(function (k) { q.add('box', '#fff3d2', [w1[0] + k * U * .17, w1[1] + U * .14, w1[2]], [U * .06, U * .28, U * .04], null, ln, '#c79c48'); if (k < 1) q.add('box', '#fff3d2', [w1[0] + (k + .5) * U * .17, w1[1] + U * .17, w1[2]], [U * .2, U * .035, U * .03], null, ln, '#c79c48'); }); }
    if (i % 2) S3.shroom(q, f0[0], f0[1], f0[2], U * .13); else S3.tuft(q, f0[0], f0[1], f0[2], U * .15, '#8fc07a');
    if (!ph || i % 2) S3.bloom(q, f1[0], f1[1], f1[2], U * .15, ['#ffb3a0', '#fffdf5', '#c3a1ee'][i % 3]); if (i) S3.tuft(q, f1[0] + U * .13, f1[1], f1[2] - .02, U * .17, '#dcb45c');
    (ph ? i % 2 ? [] : [0, .08] : [-.06, .02, .09]).forEach(function (k, j) { S3.reed(q, w2[0] + U * k, w2[1], w2[2] + (j % 2) * .03, U * (.2 + ((i + j) % 3) * .04), k * -1.4); }); if (i % 2) S3.stone(q, w2[0] + U * .15, w2[1], w2[2] + .05, U * .2); }
  world3 = new T.Mesh(p.geo(), S3.land); world3.receiveShadow = true; var tr = new T.Mesh(q.geo(), S3.toy); tr.castShadow = tr.receiveShadow = true; world3.add(tr); land.scene.add(world3);
  // one round place on the ground for every bird there may be
  var disc = new T.CylinderGeometry(1, 1, 1, 36), pg = new S3.Pile(); pg.add(disc, '#ffffff', [0, .5, 0], [1, 1, 1], null, .035, '#8a8a7a'); disc.dispose(); pads = new T.InstancedMesh(pg.geo(), S3.toy, 15); pads.receiveShadow = true; pads.frustumCulled = false; land.scene.add(pads);
  var wv = new S3.Pile(); for (i = 0; i < 16; i++) { var wx = W * ((i * 37 % 100) / 100), wy = L.rows[2].y + P * (.1 + (i * 29 % 60) / 100), o = spot3(2, wx, wy), k = U * .15; for (var j = -3; j < 3; j++) { var h1 = function (v) { return Math.cos(v * 1.05) * k * .22; }; wv.quad([o[0] + j * k * .4, o[1] + .008, o[2] - h1(j) + k * .16], [o[0] + (j + 1) * k * .4, o[1] + .008, o[2] - h1(j + 1) + k * .16], [o[0] + (j + 1) * k * .4, o[1] + .008, o[2] - h1(j + 1) - k * .02], [o[0] + j * k * .4, o[1] + .008, o[2] - h1(j) - k * .02], '#ffffff', [0, 1, 0]); } }
  waves = new T.Mesh(wv.geo(), S3.land); land.scene.add(waves); }
function clear3(o) { if (!o) return; if (o.parent) o.parent.remove(o); o.traverse(function (k) { if (k.isInstancedMesh) k.dispose(); if (k.geometry && !k.geometry.top) k.geometry.dispose(); }); }

// where a bird, its nest and the cube stand inside a space; wide = laptop: the nest lies beside the bird, else before it
function seats3(r, b, signs) { var wide = b.w / b.h > 1.25, s = Math.min(b.h * (wide ? 1.12 : 1), b.w * 1.1), one = Math.min(b.w, b.h * 1.65);
  // the free frame of the bird: all of it over the nest (phone) or left of it (laptop), never outside its space; the sign for tucked cards lies inside it, clear of the eggs
  var nh = b.h * (wide ? (signs ? .52 : .66) : signs ? .36 : .42), A = wide ? { x: b.x + 1, y: b.y - 2, w: b.w * .55, h: b.h * .82 } : { x: b.x + 1, y: b.y + 1, w: b.w - 2, h: b.h * (signs ? .6 : .69) };
  return { wide: wide, s: s, A: A, nh: nh, bx: b.x + (wide ? b.w / 2 - one * .14 : b.w * .46), by: b.y + b.h * (wide ? .72 : .58), nx: b.x + (wide ? b.w / 2 + one * .27 : b.w / 2), ny: b.y + b.h * (wide ? (signs ? .58 : .7) : signs ? .75 : .85), nw: wide ? one * .52 : b.w * .96, qx: b.x + b.w * (wide ? .05 : .04), qy: b.y + b.h * (wide ? .8 : .97) }; }
function putBird(o) {   // a bird enters: figure and nest
  var B0 = B[o.id]; o.g = new T.Group(); o.mat = mat3(new T.MeshLambertMaterial({ alphaTest: .06, transparent: true, side: T.DoubleSide })); o.nest = B0.e ? new T.Mesh(S3.nest(B0.nest, B0.e), S3.toy) : null; if (o.nest) { o.nest.castShadow = o.nest.receiveShadow = true; land.scene.add(o.nest); } land.scene.add(o.g); }
function dress(o) { S3.pic(o.id, o.mood, function () { dirty = true; }); var q = S3.pic(o.id, o.mood); if (!q.t) return; if (!o.body) { o.body = new T.Mesh(S3.form(o.id), o.mat); o.body.castShadow = true; o.g.add(o.body); if (o.born) o.born = now; } if (o.mat.map !== q.t) { var first = !o.mat.map; o.mat.map = q.t; if (first) o.mat.needsUpdate = true; } }
function dropBird(o) { land.scene.remove(o.g); if (o.nest) land.scene.remove(o.nest); o.mat.dispose(); mats3 = mats3.filter(function (m) { return m !== o.mat; }); }
var MOOD3 = ['joy', 'shock', 'dizzy', 'cross', 'glee', 'shut'];
function moodOf(id, im) { if (!im || im.src === toonURL(id)) return ''; for (var i = 0; i < MOOD3.length; i++) if (TURL[id + '|' + MOOD3[i] + (looksRight(id) ? '|r' : '')] === im.src) return MOOD3[i]; return ''; }
function readMat() {   // the table as it lies now: who stands where, how many eggs, who acts
  var s = S().pl[UI.view], seen3 = {}, L = lay3, i; C3 = [];
  $$('#mat .pc').forEach(function (el) { var r = +el.dataset.h, c = +el.dataset.c, im = el.querySelector('img[data-toon]'), id = im && im.dataset.toon.slice(5), gh = !!el.closest('.palebird'), x = s.board[r][c]; if (!id || seen3[id]) return; seen3[id] = 1;
    var o = birds3[id], b = land.box(el), k = seats3(r, b, !gh && x && x.cache + x.tuck > 0), f3 = S3.form(id), kp = k.s * .92, p, n = spot3(r, k.nx, k.ny), eggs = gh || !x || x.id !== id ? 0 : x.eggs; el.classList.toggle('hr3', looksRight(id));
    if (f3) { var q3 = f3.box3, A = k.A; kp = Math.min(A.w / (q3.x1 - q3.x0), A.h / q3.top, k.s * 1.25); k.bx = A.x + A.w / 2 - (q3.x0 + q3.x1) / 2 * kp; k.by = A.y + A.h; } p = spot3(r, k.bx, k.by);
    if (!o) { o = birds3[id] = { id: id, eggs: eggs, lay: [], born: 0, x: p[0], z: p[2], y: p[1], ph: (r * 5 + c) * 1.3 }; putBird(o); if (readMat.warm && !still()) o.born = now; }
    if (o.ghost && !gh && !still()) o.born = now;   // the pale bird becomes the real one
    while (o.lay.length < eggs) o.lay.push(readMat.warm && !still() ? now + (o.lay.length - o.eggs) * 90 : 0); o.lay.length = eggs; o.eggs = eggs;
    Object.assign(o, { r: r, c: c, ghost: gh, tx: p[0], ty: p[1], tz: p[2], seat: k, k: kp * land.px(p) / Math.cos(land.e - LEAN3), kw: kp * land.px(p), kx: k.s * land.px(p), nat: n, swim: S3.swims(id), fly: S3.flies(id) });
    var act = el.classList.contains('firing'), jump = im.className.match(/rx-(\w+)/); if (act && !o.act) o.hop = now; if (jump && !o.jump && now - (o.hop || 0) > 500) o.hop = now; o.act = act; o.jump = !!jump; o.mood = moodOf(id, im); o.mat.opacity = gh ? .62 : 1;
    if (o.nest) { var one = k.nw * land.px(n), g = o.nest.geometry, w = Math.min(one / (g.w + .3), one / 2.55, k.nh * land.px(n) / ((g.d + .6) * Math.sin(land.e) + (g.top + .3) * Math.cos(land.e))); o.nk = w; o.nest.visible = !gh; o.nest.position.set(n[0], n[1], n[2]); o.nest.scale.set(w, w, w); }
    dress(o); el.classList.toggle('up3', !!o.body); });   // today's picture stays until its bird stands
  for (i in birds3) if (!seen3[i]) { dropBird(birds3[i]); delete birds3[i]; }
  var used = {}; for (i in birds3) used[birds3[i].r + ':' + birds3[i].c] = birds3[i];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) { var o = used[r + ':' + c], b = cellAt(r, c), first = c === s.board[r].length, at = o ? spot3(r, o.seat.bx, o.seat.by) : spot3(r, b.x + b.w / 2, b.y + b.h * .66), under = s.board[r][c] && s.board[r][c].fill, w = (o ? o.kx * .46 : Math.min(b.w * .4, b.h * .55) * land.px(at));
    if (!o || under || r === 2 && o.swim) w = .0001; setAt(pads, r * 5 + c, at[0], at[1] - .004, at[2], w, L.pitch * .0003, w * (o ? .62 : .72)); pads.setColorAt(r * 5 + c, c4.set(o && o.swim ? '#9ed9ef' : first ? '#fff6cf' : PAD[r])); }
  pads.instanceMatrix.needsUpdate = true; pads.instanceColor.needsUpdate = true;
  var q = UI.cube && UI.cube.seat === UI.view ? UI.cube : null;   // on a free space the table's own cube lies on its sign
  if (!cube3.by) { var h = q ? q.h : 0, cc = q ? q.c : -1; cube3.o.visible = cc >= 0 && !!s.board[h][cc]; if (cube3.o.visible) { cube3.p = cubeSpot(h, cc); cube3.key = h + ':' + cc; } }
  $$('#rvl .rb:not(.free) img[data-toon]').forEach(function (im) { var e = im.closest('.rb'), id = im.dataset.toon.slice(5); if (paintURL(id) || e.classList.contains('cut3')) return; e.style.setProperty('--cut', 'url("' + cutURL(id) + '")'); e.classList.add('cut3'); });   // the rival's birds stand on the same land
  readMat.warm = true; }
function cubeSpot(h, c) { var b = cellAt(h, c), k = seats3(h, b), p = spot3(h, k.qx, k.qy); p.k = lay3.pitch * .2 * land.px(p); return p; }
stat.hop = function (seat, to, ms) {   // hook in cubeFly (flow.js): the cube steps from bird to bird on the ground itself. true = no flying picture is needed
  if (!on3 || seat !== UI.view || to.k !== 'cell' || !UI.cube || UI.cube.c < 0 || !cube3.o.visible || to.c >= S().pl[seat].board[to.h].length || still()) return false;
  cube3.by = now3() + aMs(ms); cube3.ms = Math.max(60, aMs(ms)); cube3.from = cube3.p; cube3.to = cubeSpot(to.h, to.c); live = cube3.by + 300; return true; };
function moveMat(t, dt) {   // one picture of the reserve; true = something still moves
  life3 = clamp3(life3 + (t < wake3 ? dt : -dt) / 1.5);
  var busy = false, n = 0, hn = 0, i, calm = still(), act = null;
  for (i in birds3) { var o = birds3[i], u, e = calm ? 1 : 1 - Math.exp(-dt * 9); o.x += (o.tx - o.x) * e; o.y += (o.ty - o.y) * e; o.z += (o.tz - o.z) * e; if (Math.abs(o.tx - o.x) + Math.abs(o.tz - o.z) > .004) busy = true;
    var sy = 1, sx = 1, up = o.fly ? o.k * .04 : 0, turn = 0, lean = 0; if (o.born) { u = clamp3((t - o.born) / 420); if (u < 1) { busy = true; sy = Math.max(.02, 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2)); } else o.born = 0; }
    if (o.hop) { u = (t - o.hop) / 1050; if (u >= 1 || calm) o.hop = 0; else { busy = true; var v = u * 2 % 1, f = Math.sin(v * Math.PI) * (u < .5 ? 1 : .55); up += f * o.k * .3; sy *= 1 + (f - .35) * .16; sx = 1 - (f - .35) * .1; turn = Math.sin(u * Math.PI * 2) * .42; } }
    else if (!calm) { var br = Math.sin(t / 900 + o.ph); sy *= 1 + br * .008 * life3; turn = Math.sin(t / 2300 + o.ph) * .05 * life3; if (o.swim) { up += Math.sin(t / 1100 + o.ph) * .008 * life3; lean = Math.sin(t / 1300 + o.ph) * .02 * life3; } }
    o.g.position.set(o.x, o.y + up, o.z); o.g.scale.set(o.kw * sx, o.k * sy, o.k); o.g.rotation.set(-LEAN3, turn, lean); if (o.act) act = o;
    if (o.nest && !o.ghost) { var q = S3.spots(B[o.id].e), g = o.nest.geometry; o.nest.visible = !o.born || t - o.born > 60; for (var j = 0; j < o.eggs && j < q.at.length && n < 90; j++) { var a = o.lay[j] ? clamp3((t - o.lay[j]) / 380) : 1; if (a < 1) busy = true; else o.lay[j] = 0; if (o.lay[j] && t < o.lay[j]) continue; var fall = (1 - a * a) * 1.6 + (a > .72 && a < 1 ? Math.sin((a - .72) / .28 * Math.PI) * .22 : 0), w = o.nk;
      setAt(eggs3, n, o.nat[0] + q.at[j][0] * w, o.nat[1] + (g.top - .12 + (q.at[j][1] < 0 ? .1 : 0) + fall) * w, o.nat[2] + q.at[j][1] * w, w, w, w); eggs3.setColorAt(n++, c4.set(eggCol(o.id))); }
      if (!o.born) for (j = o.eggs; j < q.at.length && hn < 90; j++) setAt(holes3, hn++, o.nat[0] + q.at[j][0] * o.nk, o.nat[1] + g.top * o.nk, o.nat[2] + q.at[j][1] * o.nk, o.nk, o.nk, o.nk); } }
  holes3.count = hn; holes3.instanceMatrix.needsUpdate = true;
  eggs3.count = n; eggs3.instanceMatrix.needsUpdate = true; if (eggs3.instanceColor) eggs3.instanceColor.needsUpdate = true;
  ring3.visible = !!act; if (act) { u = calm ? 1 : 1 + Math.sin(t / 130) * .05; ring3.position.set(act.tx, act.ty + .03, act.tz); ring3.scale.set(act.kx * .56 * u, 1, act.kx * .42 * u); }
  var p = cube3.p, hy = 0, c = cube3.o; if (cube3.by) { u = clamp3(1 - (cube3.by - t) / cube3.ms); p = [0, 1, 2].map(function (k) { return cube3.from[k] + (cube3.to[k] - cube3.from[k]) * u; }); hy = Math.sin(u * Math.PI) * cube3.from.k * 1.7; busy = true; c.rotation.z = u * Math.PI / 2; if (u >= 1) { cube3.p = cube3.to; cube3.by = 0; cube3.to = null; c.rotation.z = 0; dirty = true; } }
  if (c.visible && p) { var k3 = (cube3.from && cube3.by ? cube3.from.k : cube3.p.k); c.position.set(p[0], p[1] + k3 * .5 + hy, p[2]); c.scale.set(k3, k3, k3); c.rotation.y = .6; }
  if (!calm) waves.position.x = Math.sin(t / 1500) * .05 * life3; return busy; }

// ================= the feeder
var dice3 = [], frame3, facesT, FOOD3 = ['grub', 'seed', 'fish', 'berry', 'rodent', 'gs', 'ns', 'nb', 'nectar'], fallTill = 0, wasDice = '', door3, mouth3;
function facePics() { var c = document.createElement('canvas'), x = c.getContext('2d'), left = 0; c.width = c.height = 512; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 512, 512); facesT = new T.CanvasTexture(c); facesT.colorSpace = T.SRGBColorSpace; facesT.anisotropy = 4;
  FOOD3.forEach(function (f, i) { var im = new Image(); im.onload = function () { if (!facesT) return; x.drawImage(im, i % 4 * 128 + 5, (i >> 2) * 128 + 5, 118, 118); facesT.needsUpdate = true; dirty = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(foodSVG(f).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="208" height="208"')); }); }
function dieForm(f) { var g = new T.BoxGeometry(1, 1, 1), U = g.attributes.uv, me = Math.max(0, FOOD3.indexOf(f)), side = [me + 1, me + 2, me, me + 3, 15, me + 4]; for (var s = 0; s < 6; s++) { var k = side[s] === 15 ? 15 : s === 2 ? me : side[s] % 5; for (var i = 0; i < 4; i++) { var j = s * 4 + i; U.setXY(j, (k % 4 + U.getX(j)) / 4, 1 - ((k >> 2) + 1 - U.getY(j)) / 4); } } return g; }   // the thrown side lies on top; the side towards me stays blank, so nobody reads the wrong food
function rimOf(w, d, t) { var s = new T.Shape(), h = new T.Path(), r = function (q, a, b) { q.moveTo(-a, -b); q.lineTo(a, -b); q.lineTo(a, b); q.lineTo(-a, b); q.closePath(); }; r(s, w / 2, d / 2); r(h, w / 2 - t, d / 2 - t); s.holes.push(h); var g = new T.ExtrudeGeometry(s, { depth: .17, bevelEnabled: false }).rotateX(-Math.PI / 2), n = []; for (var i = 0; i < g.attributes.position.count; i++) n.push(i); g.setIndex(n); return g; }   // the four sides of the tray as one piece: one ink line round it
function buildTower() { clear3(frame3); var p = new S3.Pile(), V = tower, tr = V.box($('#fdr .tray5')), ph = tr.x > 40, b = V.at(tr.x + tr.w - 9, tr.y + tr.h - 9, 0), a = [V.at(tr.x + 9, tr.y + tr.h - 9, 0)[0], 0, V.at(0, tr.y, 0)[2]], w = b[0] - a[0], d = b[2] - a[2], m = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2], o = .025, RIM = '#b9794a';
  p.add('box', '#eec48e', [m[0], -.05, m[1]], [w, .1, d]); p.add(rimOf(w + .1, d + .1, .1), RIM, [m[0], -.04, m[1]], [1, 1, 1], null, o); [[0, -1, w - .1, .02], [0, 1, w - .1, .02], [-1, 0, .02, d - .1], [1, 0, .02, d - .1]].forEach(function (q) { p.add('box', INKC, [m[0] + q[0] * (w / 2 - .05), .003, m[1] + q[1] * (d / 2 - .05)], [q[2], .012, q[3]]); });
  $$('#fdr .tray5>*').forEach(function (e) { var q = V.box(e), c = V.at(q.x + q.w / 2, q.y + q.h * .6, 0), k = Math.min(q.w, q.h) * .0072; p.add('box', '#dcae76', [c[0], .002, c[2]], [k, .012, k]); });
  // the house: as tall as the free part over (phone: beside) the tray
  var hp = ph ? Math.min(V.r.h - 20, tr.x * 1.25) : tr.y - 4, cx = ph ? tr.x / 2 + 2 : V.r.w * .7, ft = V.at(cx, ph ? V.r.h - 9 : tr.y - 1, 0), H = Math.max(.5, hp * .01), bw = Math.min(H * .66, ph ? tr.x * .0059 : 1), bd = bw * .7, vy = Math.cos(V.e), bh = Math.max(.25, (H * .94 - bd * Math.sin(V.e)) / vy * .62), rh = bh * .55, z = ft[2] - bd / 2, x = ft[0];
  if (!ph) p.add('stick', RIM, [x, -.02, z], [bw * .2, .2, bw * .2], null, o); p.add('box', '#eec48e', [x, bh / 2, z], [bw, bh, bd], null, o * 1.2); [.34, .64].forEach(function (k) { p.add('box', '#d9a868', [x, bh * (k + .2), z + bd / 2 + .005], [bw * .96, .018, .012]); });
  p.add('box', RIM, [x, bh * .24, z + bd / 2], [bw * .72, bh * .5, .05], null, o); p.add('box', '#4b2f36', [x, bh * .23, z + bd / 2 + .03], [bw * .54, bh * .4, .03]); p.add('dome', '#fffdf6', [x, bh * .74, z + bd / 2], [bw * .13, bw * .13, .05], null, o); p.add('dome', '#4b2f36', [x, bh * .74, z + bd / 2 + .03], [bw * .08, bw * .08, .04]);
  p.add('roof', '#ff9a80', [x, bh + rh / 2, z], [bw * .92, rh, bd * .98], null, o * 1.3); p.add('drum', '#ffcf3f', [x, bh + rh + .05, z], [bw * .36, .11, bw * .33], null, o); p.add('drum', '#4b2f36', [x, bh + rh + .11, z], [bw * .28, .02, bw * .25]);
  mouth3 = [x, bh + rh + .1, z]; door3 = [x, bh * .2, z + bd / 2 + .05]; frame3 = new T.Mesh(p.geo(), S3.toy); frame3.castShadow = frame3.receiveShadow = true; V.scene.add(frame3); }
function readDice(fall) { var L = $$('#fdr .tray5>*'), key = UI.dice.join(), have = UI.dice.filter(Boolean).length, old = wasDice.split(',').filter(Boolean).length, thrown = fall || wasDice && key !== wasDice && have > old || !wasDice && have === 5 && G.turn < 2; wasDice = key;
  for (var i = 0; i < 5; i++) { var f = UI.dice[i], o = dice3[i], e = L[i]; if (!f || !e || e.classList.contains('gone')) { if (o) o.m.visible = false; if (!f && o) o.f = null; continue; }
    if (!o) { o = dice3[i] = { m: new T.Mesh(dieForm(f), dieMat), f: f }; o.ink = new T.Mesh(inkBox, inkMat); o.m.add(o.ink); o.m.castShadow = true; tower.scene.add(o.m); } else if (o.f !== f) { o.m.geometry.dispose(); o.m.geometry = dieForm(f); o.f = f; }
    var q = tower.box(e), hid = getComputedStyle(e.querySelector('small') || e).display === 'none'; o.k = Math.min(q.w, q.h * (hid ? 1 : .8)) * (hid ? .0088 : .0094); var c = tower.at(q.x + q.w / 2, q.y + q.h * (hid ? .5 : .43), o.k / 2); o.p = [c[0], o.k / 2 + .01, c[2]]; o.m.visible = true;
    if (thrown && !still()) { o.t0 = now + i * 95; fallTill = now + 1500; } } }
var dieMat, inkMat, inkBox;
function moveDice(t) { var busy = false; dice3.forEach(function (o, i) { if (!o || !o.f || !o.p) return; var m = o.m, u = o.t0 ? (t - o.t0) / 1000 : 9, k = o.k, x = o.p[0], y = o.p[1], z = o.p[2], s = 1, r = [0, 0, 0]; if (still()) u = 9;
    if (u < 1) { busy = true; if (u < .3) { var a = clamp3(u / .3); x = mouth3[0]; z = mouth3[2]; y = mouth3[1] + 1.5 * (1 - a * a); r = [u * 14 + i, u * 9, i]; s = u < 0 ? .0001 : .82; } else if (u < .42) s = .0001; else { a = (u - .42) / .58; var e = 1 - (1 - a) * (1 - a); x = door3[0] + (x - door3[0]) * e; z = door3[2] + (z - door3[2]) * e; y = door3[1] * (1 - e) + y + Math.abs(Math.sin(a * Math.PI * 2.5)) * (1 - a) * .32; r = [(1 - e) * -9, (1 - e) * 3, (1 - e) * 7]; s = .7 + .3 * e; } } else o.t0 = 0;
    m.position.set(x, y, z); m.rotation.set(r[0], r[1], r[2]); m.scale.set(k * s, k * s, k * s); });
  $$('#fdr .die').forEach(function (e) { e.classList.toggle('fall3', busy); }); return busy; }

// ================= life of the picture
function begin3() { document.head.appendChild(css3); document.body.classList.add('r3'); S3 = window.PP3S(T); cv = document.createElement('canvas'); cv.id = 'c3d'; cv.setAttribute('aria-hidden', 'true'); $('#tb').insertBefore(cv, $('#tb').firstChild);
  R3 = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFSoftShadowMap; R3.shadowMap.autoUpdate = false; R3.info.autoReset = false; R3.autoClear = false; R3.setClearColor(0, 0); cv.removeAttribute('data-engine');   // the scenario check would read three's label as a number to compare
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (on3) { if (window.GXL3) GXL3.lost(); dead = true; end3(); } });
  land = new Pane('#mat', 36, 22); tower = new Pane('#fdr', 50, 15); land.scene.background = new T.Color('#c3e4ab');
  eggs3 = new T.InstancedMesh(S3.egg(), S3.toy, 90); eggs3.frustumCulled = false; eggs3.castShadow = true; eggs3.count = 0; land.scene.add(eggs3); holes3 = new T.InstancedMesh(S3.hole(land.e), S3.land, 90); holes3.frustumCulled = false; holes3.count = 0; land.scene.add(holes3);
  ring3 = new T.Mesh(new T.RingGeometry(.86, 1.06, 40).rotateX(-Math.PI / 2), mat3(new T.MeshBasicMaterial({ color: '#e8463c' }))); land.scene.add(ring3);
  var col = CUBEC[UI.view % CUBEC.length], p = new S3.Pile().add('box', INKC, [0, 0, 0], [1.1, 1.1, 1.1]); [0, 1, 2].forEach(function (k) { [-.56, .56].forEach(function (v) { var a = [0, 0, 0], z = [.9, .9, .9]; a[k] = v; z[k] = .02; p.add('box', col[k === 1 ? 1 : 0], a, z); }); }); cube3 = { o: new T.Mesh(p.geo(), mat3(new T.MeshToonMaterial({ vertexColors: true, gradientMap: S3.toy.gradientMap }))), by: 0, seat: UI.view }; cube3.o.castShadow = true; cube3.o.visible = false; land.scene.add(cube3.o);
  facePics(); dieMat = mat3(new T.MeshLambertMaterial({ map: facesT })); inkMat = mat3(new T.MeshBasicMaterial({ color: INKC, side: T.BackSide })); inkBox = new T.BoxGeometry(1.1, 1.1, 1.1);
  on3 = stat.on = true; stir3(); size3(); mo3.observe($('#tb'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'src'] }); mo3.observe(document.body, { attributes: true, attributeFilter: ['data-tab', 'class'] }); }
function size3() { var b = $('#tb').getBoundingClientRect(), dpr = window.devicePixelRatio || 1; stat.ratio = Math.min(coarse ? 1.5 : 2, Math.max(1.5, dpr)); var mr = $('#mat').getBoundingClientRect(), fr = $('#fdr').getBoundingClientRect(), o = { left: Math.min(mr.left, fr.left), top: Math.min(mr.top, fr.top) }; o.width = Math.ceil(Math.max(mr.right, fr.right) - o.left); o.height = Math.ceil(Math.max(mr.bottom, fr.bottom) - o.top);
  cv.style.left = o.left - b.left + 'px'; cv.style.top = o.top - b.top + 'px'; cv.style.width = o.width + 'px'; cv.style.height = o.height + 'px'; R3.setPixelRatio(stat.ratio); R3.setSize(o.width, o.height, false); land.fit(o); tower.fit(o); size3.k = sizeKey();
  var rr = function (r, q) { var x = r.x, y = r.y, w = r.w, h = r.h; return 'M' + (x + q) + ' ' + y + 'H' + (x + w - q) + 'A' + q + ' ' + q + ' 0 0 1 ' + (x + w) + ' ' + (y + q) + 'V' + (y + h - q) + 'A' + q + ' ' + q + ' 0 0 1 ' + (x + w - q) + ' ' + (y + h) + 'H' + (x + q) + 'A' + q + ' ' + q + ' 0 0 1 ' + x + ' ' + (y + h - q) + 'V' + (y + q) + 'A' + q + ' ' + q + ' 0 0 1 ' + (x + q) + ' ' + y + 'Z'; };
  cv.style.clipPath = 'path("' + rr(land.r, isPhone() ? 11 : 17) + rr(tower.r, 1) + '")'; clear3(world3); clear3(pads); clear3(waves); lay3 = measure(); scenery3(); views3(); buildTower(); readMat.warm = false; cube3.by = 0; dirty = true; }
function views3() {   // the empty land, once a size: the three rows of the rival's mat are pictures of it
  R3.setPixelRatio(1); R3.setSize(land.r.w, land.r.h, false); var hid = land.scene.children.filter(function (o) { return o.visible && !o.isLight && !o.target && o !== world3 && o !== waves; }); hid.forEach(function (o) { o.visible = false; }); R3.setScissorTest(false); R3.setViewport(0, 0, land.r.w, land.r.h); R3.shadowMap.needsUpdate = true; R3.clear(); R3.render(land.scene, land.cam);
  lay3.rows.forEach(function (q, r) { var c = document.createElement('canvas'), y = q.y - (r ? 0 : 3); c.width = 700; c.height = 90; c.getContext('2d').drawImage(cv, q.x + 60, y, q.w - 60, q.h, 0, 0, 700, 90); document.body.style.setProperty('--v' + r, 'url(' + c.toDataURL('image/jpeg', .85) + ')'); });
  hid.forEach(function (o) { o.visible = true; }); R3.setPixelRatio(stat.ratio); R3.setSize(parseInt(cv.style.width), parseInt(cv.style.height), false); }
function sizeKey() { var b = $('#tb').getBoundingClientRect(), m = $('#mat').getBoundingClientRect(), f = $('#fdr').getBoundingClientRect(); return [b.width, b.height, m.left - b.left, m.top - b.top, m.width, m.height, f.width, f.height].map(Math.round).join(); }
var mo3 = new MutationObserver(function (l) { if (l.some(function (m) { return !(m.target.classList && (m.target.classList.contains('die') && m.attributeName === 'class' && !m.target.classList.contains('rolling'))) || m.type === 'childList'; })) { dirty = true; live = Math.max(live, now3() + 250); } if (l.some(function (m) { return m.target.classList && m.target.classList.contains('rolling'); })) rolled = true; }), rolled = false;
function now3() { return performance.now(); }
function wanted() { return !dead && typeof G !== 'undefined' && G && $('#title').hidden && $('#mat').firstChild && G.pl[UI.view]; }
var away = 0;
var lag3 = 16, seen3t = 0, coarse = false;   // a slow device: the quiet movement gets rarer, then the picture a little coarser (never under 1.5)
function tick3() { requestAnimationFrame(tick3); now = now3(); lag3 += (Math.min(400, now - (seen3t || now)) - lag3) * .06; seen3t = now; if (!wanted()) { if (on3) { away = away || now; if (now - away > 1200) end3(); } return; } away = 0;
  if (document.hidden || !$('#setup').hidden || !$('#result').hidden || !$('#pass').hidden) return;
  if (!on3) { try { begin3(); } catch (e) { if (window.GXL3) GXL3.lost(); dead = true; end3(); return; } }
  if (R3.getContext().isContextLost()) { if (window.GXL3) GXL3.lost(); dead = true; end3(); return; }
  if (!dirty && now > live && (still() || now > wake3 && !life3 || now - last3 < Math.max(48, lag3 * 5))) return; var dt = Math.min(.1, (now - last3) / 1000), moving = false; last3 = now; if (lag3 > 45 && !coarse && stat.ratio > 1.5) { coarse = true; size3(); }
  if (dirty) { dirty = false; if (sizeKey() !== size3.k) size3(); readMat(); if (cube3.seat !== UI.view) { end3(); return; } readDice(rolled); rolled = false; dirty = false; R3.shadowMap.needsUpdate = true; }
  moving = moveMat(now, dt); var fv = getComputedStyle($('#fdr')).visibility === 'visible', m2 = moveDice(now); moves3 = moving || m2; if (moving || m2) { live = Math.max(live, now + 120); R3.shadowMap.needsUpdate = true; }
  R3.info.reset(); R3.setScissorTest(false); R3.clear(); R3.setScissorTest(true); var shad = R3.shadowMap.needsUpdate; [land, fv && tower].forEach(function (V) { if (!V) return; R3.shadowMap.needsUpdate = shad; R3.setViewport(V.r.x, cv.clientHeight - V.r.y - V.r.h, V.r.w, V.r.h); R3.setScissor(V.r.x, cv.clientHeight - V.r.y - V.r.h, V.r.w, V.r.h); R3.render(V.scene, V.cam); });
  stat.calls = R3.info.render.calls; stat.tris = R3.info.render.triangles; if (shad) { stat.maxCalls = Math.max(stat.maxCalls || 0, stat.calls); stat.maxTris = Math.max(stat.maxTris || 0, stat.tris); } stat.frames = (stat.frames || 0) + 1; if (window.GXL3) GXL3.frame(); }
/* the game is left, or the graphics card gives up: today's table is back and everything is released */
function end3() { on3 = stat.on = false; mo3.disconnect(); document.body.classList.remove('r3'); dropEl(css3); $$('.fall3').forEach(function (e) { e.classList.remove('fall3'); }); if (!R3) { dropEl(cv); return; }
  for (var k in birds3) dropBird(birds3[k]); birds3 = {}; [world3, pads, waves, eggs3, holes3, ring3, cube3 && cube3.o, frame3].forEach(clear3); dice3.forEach(function (o) { if (o) { o.m.parent.remove(o.m); o.m.geometry.dispose(); } }); dice3 = []; if (inkBox) inkBox.dispose(); [land, tower].forEach(function (V) { if (V) V.sun.dispose(); });
  mats3.forEach(function (m) { m.dispose(); }); mats3 = []; if (facesT) facesT.dispose(); facesT = null; S3.free(); world3 = pads = waves = frame3 = null; wasDice = ''; readMat.warm = false; R3.dispose(); if (!dead) R3.forceContextLoss(); R3 = null; dropEl(cv); }
// the quiet life (breathing, waves) fades out 20 seconds after my last touch; then nothing is drawn until something changes
function stir3() { wake3 = now3() + 18500; }
stat.rests = function () { return now3() > wake3; };
['pointerdown', 'keydown'].forEach(function (k) { addEventListener(k, stir3, { capture: true, passive: true }); });
if (window.GXL3) GXL3.run(function () { end3(); dead = true; }, function () { return !!UI.busy || moves3; });
addEventListener('resize', function () { dirty = true; live = now3() + 400; }); requestAnimationFrame(tick3);
})();
