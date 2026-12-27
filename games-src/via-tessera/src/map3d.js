/* map3d: puts the relief of relief3d.js under the map (the normal look, loaded by look3d.js). It only looks: the rules, the taps, names, numbers and
   prices stay the ones of today's map. Every sign and every place to tap is moved to where the camera sees its spot, always upright and full size. */
(function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
var T = THREE, Q = RELIEF, S = null, dead = false, LAND = Q.LAND, TILT = .55, SI = Math.sin(TILT), CO = Math.cos(TILT), WAVE = matchMedia('(prefers-reduced-motion: reduce)');
var GOLD = '#ffc21f', base = {}, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, now = function () { return performance.now(); };
var strip = function (p) { return p.y > 458 && (D.M.TRACK || D.M.SEAS && p.x < 466); };

// ---------- the camera: the same view as the flat map (UI.view), seen from the south ----------
function aim() {
  var v = UI.view, bb = boardBox(); if (!v || !S) return;
  if (S.W !== bb.w || S.H !== bb.h) { S.W = bb.w; S.H = bb.h; S.r.setPixelRatio(clamp(devicePixelRatio || 1, 1.5, 2)); S.r.setSize(bb.w, bb.h, false); S.f = 4.4 * bb.h; fit(); }
  var far = clamp((v.w - 520) / (containW() - 520), 0, 1);   // the whole table in view: a little closer, so that the tilted map fills the board
  S.k = v.w / bb.w; S.m = wideTable() ? 1 + (S.fm - 1) * far : 1; S.cx = v.x + v.w / 2; S.cy = v.y + v.h / 2 + (wideTable() ? S.fo * far : 0); S.ux = S.cx; S.uy = v.y + v.h / 2; S.d = S.f * S.k / S.m; if (!wideTable()) for (var n = 0; n < 3; n++) { var top = see(S.cx, 0, 9).y - v.y - 2; if (top > 0) S.cy += top / CO; }   // a phone: no empty table above the map
  var c = S.cam; c.fov = 2 * Math.atan(bb.h / 2 / S.f) * 180 / Math.PI; c.aspect = bb.w / bb.h; c.near = Math.max(10, S.d - 900); c.far = S.d + 900; c.position.set(S.cx, S.d * CO, S.cy + S.d * SI); c.lookAt(S.cx, 0, S.cy); c.updateProjectionMatrix(); S.dirty = true;
}
function fit() {   // the largest scale at which all four corners stay on the board, and the middle that goes with it
  var bb = boardBox(), k = containW() / bb.w, m, o; S.fm = .8; S.fo = 0;
  for (m = .8; m < 1.4; m += .01) for (o = -40; o <= 40; o += 4) { var d = S.f * k / m, ok = [[0, 0], [980, 0], [0, 600], [980, 600]].every(function (p) { var X = p[0] - 490, Y = p[1] - 300 - o, z = d - Y * SI - 9 * CO; return Math.abs(S.f * X / z) < bb.w / 2 - 2 && Math.abs(S.f * (Y * CO - 9 * SI) / z) < bb.h / 2 - 2; }); if (ok && m > S.fm) { S.fm = m; S.fo = o; } }
}
// a spot of the map (and a height over it) -> where it is seen, in the units of the flat view
function see(x, y, h) { var X = x - S.cx, Y = y - S.cy, z = S.d - Y * SI - h * CO, q = S.f * S.k / z; return { x: S.ux + X * q, y: S.uy + (Y * CO - h * SI) * q }; }
// the flat strip along the lower edge (ship track, camp and prizes) keeps its shape: one stretch for all of it
function flatY(y) { return see(490, y, 2).y; }
function flatten() { var a = flatY(462), b = flatY(596), q = (see(980, 530, 2).x - see(0, 530, 2).x) / 980, x0 = see(0, 530, 2).x; return { q: q, x: x0, s: (b - a) / 134, y: a - 462 * (b - a) / 134 }; }
function place(x, y, h) { if (strip({ x: x, y: y })) { var f = S.flat; return { x: f.x + x * f.q, y: f.y + y * f.s }; } return see(x, y, h == null ? LAND : h); }
function put(g, p, x, y) { g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + S.m.toFixed(3) + ')' + (x == null ? '' : ' translate(' + -x + ' ' + -y + ')')); }

// ---------- signs, names, stops and places to tap ----------
function signs() {
  if (!S || !UI.view || !L.cities) return; S.flat = flatten(); var v = UI.view, m = S.m, F = S.flat;
  L.strip.setAttribute('transform', 'translate(' + F.x.toFixed(1) + ' ' + F.y.toFixed(1) + ') scale(' + F.q.toFixed(4) + ' ' + F.s.toFixed(4) + ')');
  var b = $('#board').getBoundingClientRect(), z = document.querySelector('.zoom').getBoundingClientRect(), k = v.w / (b.width || 1), zx = v.x + (z.left - b.left) * k, zy = v.y + (z.top - b.top) * k, zX = zx + z.width * k, zY = zy + z.height * k;
  var under = function (x, y, w, h) { return z.width && x + w > zx && x - w < zX && y + h > zy && y - h < zY; };
  L.cities.querySelectorAll('.city').forEach(function (g) {
    var c = VT.CITY[g.getAttribute('data-c')], p = place(c.x, c.y, c.water ? 1 : LAND + 2); put(g, p); g.classList.toggle('f3', !!strip(c)); if (strip(c)) return;
    g.querySelectorAll('.house').forEach(function (h) { var q = plot(+h.getAttribute('data-own')), t = see(c.x + q.x, c.y + q.y, LAND + 21 * q.s / 41); h.setAttribute('transform', 'translate(' + ((t.x - p.x) / m).toFixed(1) + ' ' + ((t.y - p.y) / m).toFixed(1) + ')'); });
  });
  L.lbl.querySelectorAll('.lab').forEach(function (t, i) {
    var c = D.CITIES[i], q = LPOS[c.id], at = place(c.x, c.y), o = S.name[c.id], p = o ? { x: at.x + o[0] * m, y: at.y + o[1] * m } : place(q.x, q.y, c.water ? 1 : LAND), w3 = S.sea[c.id]; if (w3) { p.x += w3[0] * m; p.y += w3[1] * m; } if (!t.textContent) return; if (!t._w) t._w = t.getComputedTextLength();
    var hw = (t._w / 2 + 3) * m, x = clamp(p.x, v.x + hw, v.x + v.w - hw); if (o && Math.abs(x - p.x) > 6 && o[1] < 20) { p.y = at.y + 32 * m; x = clamp(at.x, v.x + hw, v.x + v.w - hw); } t.setAttribute('x', q.x); put(t, { x: x, y: p.y }, q.x, q.y);
    t.style.visibility = at.x < v.x || at.x > v.x + v.w || p.y - 10 < v.y || p.y + 10 > v.y + v.h || under(x, p.y, hw, 9 * m) ? 'hidden' : '';
  });
  L.provs.querySelectorAll('.prov').forEach(function (g) {
    var id = g.getAttribute('data-p'), q = PPOS[id], p = place(q.x, q.y), e = S.sign[id] || [0, 0], pv = D.PROVS.filter(function (x) { return x.id === id; })[0], w = (plaqueW(pv) / 2 + 4) * m, glow = g.classList.contains('glow'), x = clamp(p.x += e[0] * m, v.x + w, v.x + v.w - w), y = clamp(p.y += e[1] * m, v.y + 20 * m, v.y + v.h - 20 * m), off = Math.abs(x - p.x) > (glow ? 60 : 12) || Math.abs(y - p.y) > (glow ? 24 : 12);
    put(g, off ? p : { x: x, y: y }); g.style.visibility = off || !glow && under(x, y, w, 16 * m) ? 'hidden' : '';
  });
  L.slots.querySelectorAll('.slotg').forEach(function (g) { var c = g.firstChild, x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); put(g, place(x, y, ground(x, y)), x, y); });
  L.cols.querySelectorAll('.col').forEach(function (g) { var a = S.go[g.getAttribute('data-key')], p = a ? a.at : g._p; if (p) put(g, place(p.x, p.y, strip(p) ? 0 : ground(p.x, p.y) + 9)); });
  rings();
}
// where the signs of the regions and the names of the towns stand: once a game, clear of towns, house plots, stops and each other, so nothing jumps
function names() {
  var id = S.id + S.W + 'x' + S.H, was = UI.view, w0 = wideTable() ? containW() : was.w, h0 = w0 * S.H / S.W; if (S.named === id) return; S.named = id;
  UI.view = { x: 490 - w0 / 2, y: 300 - h0 / 2, w: w0, h: h0 }; aim(); S.flat = flatten(); var m = S.m; S.name = {}; S.sign = {}; S.sea = {};
  var box = [], add1 = function (p, w, h, f) { var b = boxAt(p.x, p.y, w * m, h * m); b.f = f || 2; box.push(b); };
  var best = function (at, w, h, l, own, town, land) { var r = null; l.forEach(function (o) { var b = boxAt(at.x + o[0] * m, at.y + o[1] * m, w * m, h * m), s = (o[2] || 0) * m * m; box.forEach(function (q) { s += hitArea(b, q) * q.f; }); if (b[1] < see(490, 0, 9).y + 8 * m) s += 1e5; if (b[0] < see(0, own.y, 0).x + 8 || b[2] > see(980, own.y, 0).x - 8) s += 3e3; if (land && !D.M.legend) { var nr = null; D.CITIES.forEach(function (c) { if (!c.p) return; var p = place(c.x, c.y), d = Math.hypot(p.x - at.x - o[0] * m, p.y - at.y - o[1] * m); if (!nr || d < nr.d) nr = { d: d, p: c.p }; }); if (nr.p !== land) s += 900; } if (town) D.CITIES.forEach(function (c) { if (c === own || c.water || strip(c)) return; var p = place(c.x, c.y); if (Math.hypot((p.x - at.x - o[0] * m) / 1.6, p.y - at.y - o[1] * m) < Math.hypot(o[0] / 1.6, o[1]) * m + 6) s += 1500; }); if (!r || s < r.s) r = { s: s, o: o, b: b }; }); r.b.f = 9; box.push(r.b); return r.o; };
  D.CITIES.forEach(function (c) {
    var at = place(c.x, c.y), i; if (strip(c) || c.harbour) return; if (isCap(c)) { add1({ x: at.x, y: at.y - 6 * m }, 64, 66); for (i = 0; i < seats(); i++) ['L', 'S'].forEach(function (t) { var q = capSpot(i, t); add1(place(c.x + q.x, c.y + q.y), 46, 40, 7); }); return; }
    if (c.water) { add1(at, 100, 60); return; } add1({ x: at.x, y: at.y + 1 * m }, 54, 48, 9); if (G.city[c.id]) for (i = 0; i < seats(); i++) { var q = plot(i), p = see(c.x + q.x, c.y + q.y, LAND + 12); add1(p, q.s * .72, q.s * .74, 5); }
  });
  D.ROUTES.forEach(function (r) { var g = GEO[r.id]; if (!g) return; var p = place(g.mx, g.my); if (r.t === 'sea') add1({ x: p.x, y: p.y - 7 * m }, 42, 46, 8); else { add1(p, 38, 34, 2); Q.trail(g, 16).forEach(function (t) { add1(place(t.x, t.y), 12, 12, 1.2); }); } });
  D.PROVS.forEach(function (pv) { var l = []; if (D.M.legend) l = [[0, 0]]; else for (var a = 0; a < 16; a++) [0, -8, 8, -16, 16, -24, 24, -34, 34, 44, 54, 66].forEach(function (y) { [0, -1, 1].forEach(function (x) { l.push([x * a * 9, y, Math.abs(x * a * 9) * 5 + Math.abs(y) * 7]); }); }); S.sign[pv.id] = best(place(PPOS[pv.id].x, PPOS[pv.id].y), plaqueW(pv) + 14, 40, l, PPOS[pv.id], 0, pv.id); });
  D.CITIES.forEach(function (c) { if (!c.water) return; var l = []; [0, -14, 14, -28, 28].forEach(function (y) { [0, -20, 20, -42, 42].forEach(function (x) { l.push([x, y, Math.abs(x) * 9 + Math.abs(y) * 12]); }); }); S.sea[c.id] = best(place(LPOS[c.id].x, LPOS[c.id].y, 1), c.n.length * 9, 19, l, LPOS[c.id]); });
  L.lbl.querySelectorAll('.lab').forEach(function (t, i) {
    var c = D.CITIES[i], cap = isCap(c); if (!t.textContent || c.water || strip(c)) return; var w = t.getComputedTextLength() + 4, r = cap ? 39 : 31, d = cap ? 42 : 35;
    S.name[c.id] = best(place(c.x, c.y), w, 19, [[0, d], [w / 4, d + 1, 60], [-w / 4, d + 1, 60], [w / 2, d - 2, 150], [-w / 2, d - 2, 150], [r + w / 2, 6, 190], [-r - w / 2, 6, 190], [0, -d - 6, 300], [r + w / 2 - 4, -14, 260], [-r - w / 2 + 4, -14, 260], [0, d + 8, 90], [w / 2 + 14, d + 2, 200], [-w / 2 - 14, d + 2, 200], [r + w / 2, 20, 160], [-r - w / 2, 20, 160], [w / 2, -d - 4, 260], [-w / 2, -d - 4, 260]], c, 1);
  });
  UI.view = was; aim();
}
// the price of a house: beside its town, clear of what stands there now
function prices() {
  var m = S.m, box = [], add1 = function (x, y, w, h) { box.push(boxAt(x, y, w * m, h * m)); }, all = L.cities.querySelectorAll('.cost'); if (!all.length) return;
  D.CITIES.forEach(function (c) { if (strip(c) || c.harbour) return; var at = place(c.x, c.y), n = S.name[c.id], cap = isCap(c), st = G.city[c.id]; add1(at.x, at.y, cap ? 64 : 46, cap ? 66 : 44); if (n) add1(at.x + n[0] * m, at.y + n[1] * m, c.n.length * 9, 19); if (st && st.h) st.h.forEach(function (i) { var q = plot(i), p = see(c.x + q.x, c.y + q.y, LAND + 12); add1(p.x, p.y, q.s * .75, q.s * .8); }); });
  D.PROVS.forEach(function (pv) { var p = place(PPOS[pv.id].x, PPOS[pv.id].y), e = S.sign[pv.id] || [0, 0]; add1(p.x + e[0] * m, p.y + e[1] * m, plaqueW(pv), 32); });
  L.cols.querySelectorAll('.col').forEach(function (g) { var p = place(g._p.x, g._p.y); add1(p.x, p.y - 8 * m, 40, 32); });
  all.forEach(function (g) {
    var c = VT.CITY[g.parentNode.getAttribute('data-c')], at = place(c.x, c.y), w = +g.firstChild.getAttribute('width'), r = null;
    [[0, -46], [w / 2 + 28, 0], [-w / 2 - 28, 0], [0, 40], [w / 2 + 6, -40], [-w / 2 - 6, -40], [w / 2 + 6, 36], [-w / 2 - 6, 36], [0, -66], [0, 60]].forEach(function (o, n) { var b = boxAt(at.x + o[0] * m, at.y + o[1] * m, w * m, 32 * m), s = n * 20; box.forEach(function (q) { s += hitArea(b, q); }); if (b[1] < see(490, 0, 9).y + 6 || b[0] < see(0, c.y, 0).x || b[2] > see(980, c.y, 0).x) s += 1e4; if (!r || s < r.s) r = { s: s, o: o, b: b }; });
    box.push(r.b); g.setAttribute('transform', 'translate(' + r.o[0] + ' ' + (r.o[1] - 2) + ')'); g.parentNode.parentNode.appendChild(g.parentNode);
  });
}
function rings() { if (S && S.flat) L.over.querySelectorAll('.focus').forEach(function (c) { var x = +c.getAttribute('cx'), y = +c.getAttribute('cy'), p = place(x, y); D.PROVS.forEach(function (q) { var e = S.sign[q.id]; if (e && PPOS[q.id].x === x && PPOS[q.id].y === y) { p.x += e[0] * S.m; p.y += e[1] * S.m; } }); put(c, p, x, y); }); }
function ground(x, y) { return S.gr ? Math.max(S.gr.at(x, y) > LAND ? LAND : S.gr.at(x, y), 0) : LAND; }

// ---------- building the table ----------
function begin() {
  if (dead || !G) return;
  if (!S) {
    var cv = document.createElement('canvas'), r; cv.id = 'map3'; cv.setAttribute('aria-hidden', 'true');
    try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { dead = true; return; }
    r.outputColorSpace = T.SRGBColorSpace; r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; $('#board').insertBefore(cv, $('#map'));
    S = { r: r, cv: cv, scene: new T.Scene(), cam: new T.PerspectiveCamera(20, 1, 10, 5000), go: {}, born: {}, pieces: {}, was: {}, from: {}, lit: [], name: {}, sign: {}, sea: {}, frames: 0, ms: 0 };
    var sun = new T.DirectionalLight('#fff3dc', 2.35), t = sun.target; sun.position.set(490 - 330, 620, 300 + 260); t.position.set(490, 0, 300); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -590, right: 590, top: 420, bottom: -420, near: 100, far: 1500 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .8; sun.shadow.radius = 3;
    S.scene.add(sun, t, new T.HemisphereLight('#fffaf0', '#d8c4a4', 1.75)); S.mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); S.sun = sun;
    cv.addEventListener('webglcontextlost', function () { if (!S || S.cv !== cv) return; if (window.GXL3) GXL3.lost(); dead = true; end(); flat(); });
    document.body.classList.add('v3');
  }
  S.W = 0; S.key = ''; S.gr = null; S.go = {}; S.was = {}; S.first = true; S.lit = D.PROVS.map(function () { return 0; }); S.pulse = {}; aim();
  ['landM', 'seaM', 'sceneM', 'townM', 'glowM'].forEach(wipe); wipePieces();
  var id = G.seed + D.map + seats(), im = new Image(); S.id = id;
  im.onload = function () { if (S && S.id === id) { land(im); if (UI.view) refresh(); } }; im.src = mosaic();
  if (!S.raf) S.raf = requestAnimationFrame(tick);
}
function wipe(k) { var o = S[k]; S[k] = null; if (!o) return; S.scene.remove(o); o.geometry.dispose(); if (o.material !== S.mat) o.material.dispose(); }
function wipePieces() { for (var k in S.pieces) { var o = S.pieces[k]; S.scene.remove(o); o.geometry.dispose(); o.dispose(); } S.pieces = {}; }
function add(k, geo, mat, cast) { wipe(k); var o = S[k] = new T.Mesh(geo, mat || S.mat); o.receiveShadow = true; o.castShadow = !!cast; o.frustumCulled = false; S.scene.add(o); return o; }
function land(im) {
  var cv = document.createElement('canvas'), W = cv.width = im.naturalWidth, H = cv.height = im.naturalHeight, x = cv.getContext('2d', { willReadFrequently: true }), i, j; x.drawImage(im, 0, 0);
  var gr = S.gr = new Q.Ground(D, GEO, PPOS, LPOS, x.getImageData(0, 0, W, H).data, W);
  // the sea gets deeper away from the shore, and every stone a lit and a shaded edge
  var NX = Q.NX, NY = Q.NY, dist = new Float32Array(NX * NY).fill(99); for (var pass = 0; pass < 2; pass++) for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = pass ? NX - 1 - i : i, b = pass ? NY - 1 - j : j, o = b * NX + a, s = pass ? 1 : -1; if (!gr.sea[o]) { dist[o] = 0; continue; } if (a + s >= 0 && a + s < NX) dist[o] = Math.min(dist[o], dist[o + s] + 1); if (b + s >= 0 && b + s < NY) dist[o] = Math.min(dist[o], dist[o + s * NX] + 1); }
  for (j = 2; j < NY - 2; j++) for (i = 2; i < NX - 2; i++) { var n = j * NX + i, q = Q.rnd(i, j, 9), X = i * 12, Y = j * 12; if (gr.sea[n]) { x.fillStyle = 'rgba(32,98,138,' + (clamp((dist[n] - 1) / 9, 0, 1) * .5 + q * .07).toFixed(3) + ')'; x.fillRect(X, Y, 12, 12); } else { x.fillStyle = q < .5 ? 'rgba(255,250,235,' + (.16 * (1 - q * 2)).toFixed(3) + ')' : 'rgba(96,62,28,' + (.13 * (q * 2 - 1)).toFixed(3) + ')'; x.fillRect(X, Y, 12, 12); } x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X, Y, 12, 1); x.fillRect(X, Y, 1, 12); x.fillStyle = 'rgba(50,34,18,.17)'; x.fillRect(X, Y + 11, 12, 1); x.fillRect(X + 11, Y, 1, 12); }
  regions3(gr, x, W);
  if (S.tex) S.tex.dispose(); var tx = S.tex = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = Math.min(8, S.r.capabilities.getMaxAnisotropy()); tx.generateMipmaps = true;
  if (S.glowT) S.glowT.dispose(); S.cells = new Uint8Array(NX * NY * 4); S.glowT = new T.DataTexture(S.cells, NX, NY); S.glowT.magFilter = S.glowT.minFilter = T.NearestFilter; S.glowT.needsUpdate = true;
  S.near = new Float32Array(NX * NY); for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var e = 999; if (gr.reg[j * NX + i] >= 0) D.CITIES.forEach(function (c) { if (c.p) e = Math.min(e, Math.hypot(c.x - i * 6, c.y - j * 6)); }); S.near[j * NX + i] = e; }
  S.time = { value: 0 };
  add('landM', gr.geo(), ground3(tx, false), true); var sea = new T.PlaneGeometry(980, 600).rotateX(-Math.PI / 2).translate(490, 0, 300); add('seaM', sea, ground3(tx, true)); add('sceneM', Q.scenery(D, GEO, gr), null, true);
  S.r.shadowMap.needsUpdate = true;
}
// one region, one colour: every stone leans to the full colour of its region, and where two regions meet each side has a double row of dark stones in its own colour
function regions3(gr, x, W) {
  var NX = Q.NX, NY = Q.NY, px = x.getImageData(0, 0, W, NY * 12).data, sum = {}, i, j, o, r;
  for (j = 2; j < NY - 2; j++) for (i = 2; i < NX - 2; i++) { r = gr.reg[j * NX + i]; if (r < 0) continue; o = ((j * 12 + 6) * W + i * 12 + 6) * 4; var s = sum[r] || (sum[r] = [0, 0, 0, 0]); s[0] += px[o]; s[1] += px[o + 1]; s[2] += px[o + 2]; s[3]++; }
  var ink = {}; for (r in sum) { var q = sum[r], c = [q[0] / q[3], q[1] / q[3], q[2] / q[3]], g = (c[0] + c[1] + c[2]) / 3, f = function (k, d) { return c.map(function (v) { return Math.round(clamp((g + (v - g) * k) * d, 0, 255)); }).join(); }; ink[r] = ['rgba(' + f(2.3, .97) + ',.55)', 'rgba(' + f(3, .6) + ',.86)', 'rgba(' + f(2.7, .8) + ',.7)']; }
  var reg = function (a, b) { return a < 0 || b < 0 || a >= NX || b >= NY ? -1 : gr.reg[b * NX + a]; };
  for (j = 2; j < NY - 2; j++) for (i = 2; i < NX - 2; i++) { r = reg(i, j); if (r < 0) continue; var n = 2; for (var d = 2; d > 0; d--) if ([[d, 0], [-d, 0], [0, d], [0, -d]].some(function (e) { var t = reg(i + e[0], j + e[1]); return t >= 0 && t !== r; })) n = d - 1; x.fillStyle = ink[r][n === 0 ? 1 : n === 1 ? 2 : 0]; x.fillRect(i * 12 + 1, j * 12 + 1, 10, 10); if (n < 2) x.fillRect(i * 12, j * 12, 12, 12); }
}
// the mosaic under the light: regions glow or lie in the shade (one byte a stone), the sea twinkles stone by stone
function ground3(tx, sea) {
  var m = new T.MeshLambertMaterial({ map: tx, vertexColors: !sea }), time = S.time, cells = { value: S.glowT };
  m.onBeforeCompile = function (p) {
    p.uniforms.uT = time; p.uniforms.uC = cells; p.fragmentShader = 'uniform float uT;uniform sampler2D uC;\n' + p.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (sea ?
      'vec2 q=floor(vec2(vMapUv.x*980.,(1.-vMapUv.y)*600.)/6.);float w=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);diffuseColor.rgb+=vec3(.5,.6,.6)*smoothstep(.93,1.,sin(uT*.7+w*6.2832+q.x*.05))*.16;' :
      'vec4 l=texture2D(uC,vec2(vMapUv.x*980./984.,(1.-vMapUv.y)));float y=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(y)*vec3(.74,.7,.64),l.g);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.12,.62)+vec3(.2,.1,0.),l.r);'));
  }; m.customProgramCacheKey = function () { return sea ? 'vt-sea' : 'vt-land'; }; return m;
}

// ---------- after every drawing of the flat map ----------
function refresh() {
  if (!S || !G) return; read(); aim(); signs(); names(); prices(); signs(); if (!S.gr) return;
  var tg = targets(), me = VT.sideToAct(G), sig = D.CITIES.map(function (c) { var s = G.city[c.id]; return s ? s.g + s.h.join('') : ''; }).join() + JSON.stringify([G.fort, G.vol && G.vol.n]);
  if (sig !== S.key) { S.key = sig; towns(); }
  S.lit = D.PROVS.map(function (p) { var st = G.prov[p.id]; if (!tg.prov[p.id]) return Object.keys(tg.prov).length ? [0, .55] : [0, st.up || G.mk ? 0 : .3]; var mine = D.CITIES.some(function (c) { return c.p === p.id && G.city[c.id].h.indexOf(me) >= 0; }); return UI.selProv === p.id ? [1, 0] : mine ? [.72, 0] : [.3, 0]; });
  paint(); glow(tg, me); pieces(); S.first = false; S.dirty = true;
}
function read() {   // the pieces as the flat map has just drawn them
  var seen = {}; L.cols.querySelectorAll('.col').forEach(function (g) {
    var a = g.getAttribute('data-pk').split(':'), pi = +a[0], col = G.pl[pi].cols[+a[1]]; g._p = colPos(col, pi); g._pi = pi; g._k = +a[1]; g.toggleAttribute('data-flat', !!strip(g._p)); var key = g.getAttribute('data-ks').split(' ').map(function (k) { return pi + ':' + k; }); g.setAttribute('data-key', key.filter(function (k) { return S.go[k]; })[0] || key[0]);
  });
  G.pl.forEach(function (p, i) { p.cols.forEach(function (c, k) { var id = i + ':' + k, a = JSON.stringify(c.at || null); seen[id] = 1; if (S.was[id] !== a) { S.from[id] = S.was[id] && JSON.parse(S.was[id]); S.was[id] = a; } }); });
}
function towns() {
  var k = new Q.Kit(), many3 = many(), cs = [];
  D.CITIES.forEach(function (c) {
    var st = G.city[c.id], g = L.cities.querySelector('.city[data-c="' + c.id + '"]'); if (isPort(c) || c.harbour || c.sq || strip(c)) return;
    if (c.fort) { Q.fort(k, c); return; } if (c.gate) { Q.gateway(k, c); return; } if (isCap(c)) { Q.capital(k, c); return; }
    if (st) { Q.town(k, c, GOOD_COL[st.g], st.h.length, many3); st.h.forEach(function (pi) { var id = c.id + pi; cs.push(id); if (!S.born[id]) S.born[id] = S.first || still() ? 1 : now(); }); }
  });
  for (var id in S.born) if (cs.indexOf(id) < 0) delete S.born[id];
  if (G.vol) { var v = ['hadrania', 'tauromena', 'katania'].map(function (i) { return VT.CITY[i]; }); Q.volcano(k, (v[0].x + v[1].x + v[2].x) / 3, (v[0].y + v[1].y + v[2].y) / 3, Math.max.apply(null, Object.keys(G.vol.n).map(function (r) { return G.vol.n[r]; }))); }
  add('townM', k.geo(), null, true); S.r.shadowMap.needsUpdate = true;
}
// regions: the light runs out from its towns over the stones
function paint() {
  if (!S.cells) return; var t = now(), c = S.cells, reg = S.gr.reg, live = false, P = D.PROVS.map(function (p) { var a = S.pulse[p.id]; if (a == null) return null; a = (t - a) / 1000; if (a > 3) { delete S.pulse[p.id]; return null; } live = true; return a; });
  for (var i = 0; i < reg.length; i++) { var r = reg[i]; if (r < 0) continue; var l = S.lit[r], a = P[r], on = l[0]; if (a != null) on = Math.max(on, clamp((a * 130 - S.near[i]) / 20, 0, 1) * clamp((3 - a) / 1.2, 0, 1) * (.85 + .15 * Math.sin(i))); c[i * 4] = on * 255; c[i * 4 + 1] = a != null && a < 2 ? 0 : l[1] * 255; }
  S.glowT.needsUpdate = true; S.dirty = true; return live;
}
// where one can go: the road itself is lit up to every stop, a gold square lies under towns, pieces and stops in question
function glow(tg, me) {
  var k = new Q.Kit(), n = 0, disc = function (x, y, r, h, col) { k.at(x, y, h); k.round(0, 0, 0, r, r, .4, 28, col || GOLD); n++; }, pi = UI.selCol, on = {};
  for (var c in tg.city) { var q = VT.CITY[c]; if (!strip(q)) disc(q.x, q.y, isCap(q) ? 43 : 33, LAND + .9); }
  var own = pi != null && me >= 0 && G.pl[me].cols[pi];
  if (own && own.at) for (var r in tg.slot) { way(own.at, { r: r }, own.t).forEach(function (s) { var id = s.g ? s.id + s.a + s.b : 0; if (!id || on[id]) return; on[id] = 1; ribbon3(k, s, own.t); n++; }); }
  L.cols.querySelectorAll('.col').forEach(function (g) { if (strip(g._p) || !(g.classList.contains('glow') || g.classList.contains('sel'))) return; var sel = g.classList.contains('sel'); disc(g._p.x, g._p.y, 23, ground(g._p.x, g._p.y) + 1.3, sel ? '#ffffff' : GOLD); if (sel) disc(g._p.x, g._p.y, 19, ground(g._p.x, g._p.y) + 1.8, GOLD); });
  if (n) add('glowM', k.geo(), null); else wipe('glowM');
}
function ribbon3(k, s, t) { k.at(0, 0, 0); Q.ribbon(k, Q.trail(s.g, 8, s.a, s.b), t === 'L' ? 3.4 : 2.6, function (p) { return ground(p.x, p.y) + (t === 'L' ? 1.3 : 1.4); }, GOLD); }

// ---------- the way a wagon or ship takes: along its roads or lanes, never across the land ----------
function way(from, to, t) {
  var E = D.ROUTES.filter(function (r) { return r.t === (t === 'L' ? 'land' : 'sea'); }), q = [], seen = {}, leg = function (rid, a, b) { return { g: GEO[rid], id: rid, a: a, b: b }; };
  if (D.M.SEAS) {   // from sea to sea
    if (!from.s) return []; q = [[from.s, []]]; seen[from.s] = 1; while (q.length) { var s = q.shift(); if (s[0] === (to.s || to.r)) return s[1]; VT.CITY[s[0]].adj.forEach(function (o) { if (seen[o]) return; seen[o] = 1; var A = VT.CITY[s[0]], B = VT.CITY[o], b = SEABEND[s[0] + '-' + o] || SEABEND[o + '-' + s[0]]; q.push([o, s[1].concat({ g: { A: A, B: B, cx: b ? b[0] : (A.x + B.x) / 2, cy: b ? b[1] : (A.y + B.y) / 2 }, id: s[0] + o, a: 0, b: 1 })]); }); } return [];
  }
  if (to.r == null || !GEO[to.r]) return [];
  if (from.r != null) { var r = VT.ROUTE[from.r]; if (!r) return []; q.push([r.a, [leg(r.id, .5, 0)]], [r.b, [leg(r.id, .5, 1)]]); seen[r.a] = seen[r.b] = 1; } else if (from.c) { q.push([from.c, []]); seen[from.c] = 1; } else return [];
  while (q.length) {
    var n = q.shift(), last = VT.ROUTE[to.r]; if (last.a === n[0]) return n[1].concat(leg(to.r, 0, .5)); if (last.b === n[0]) return n[1].concat(leg(to.r, 1, .5));
    E.forEach(function (e) { var o = e.a === n[0] ? e.b : e.b === n[0] ? e.a : null; if (!o || seen[o]) return; seen[o] = 1; q.push([o, n[1].concat(leg(e.id, e.a === n[0] ? 0 : 1, e.a === n[0] ? 1 : 0))]); });
  }
  return [];
}
function travel(k, pi, src) {
  var id = pi + ':' + k, col = G.pl[pi].cols[k], to = colPos(col, pi), from = S.from[id], P = [src], L0 = 0; if (!from || strip(src) || strip(to)) return false;
  way(from, col.at, col.t).forEach(function (s) { P = P.concat(Q.trail(s.g, 6, s.a, s.b).slice(1)); }); P.push(to); P[0].l = 0; P = P.map(function (p) { return { x: p.x, y: p.y }; });
  P.forEach(function (p, i) { if (i) L0 += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); p.l = L0; });
  if (L0 < 2) return false; S.go[id] = { P: P, L: L0, t: now(), ms: clamp(500 + L0 * 5, 900, 1700), at: src, yaw: 0, left: to.x < src.x }; read(); signs(); pieces(); return true;
}
function step(a, t) {
  var u = clamp((t - a.t) / a.ms, 0, 1), w = (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)) * a.L, i = 1; while (i < a.P.length - 1 && a.P[i].l < w) i++;
  var p = a.P[i - 1], q = a.P[i], f = q.l > p.l ? (w - p.l) / (q.l - p.l) : 1; a.at = { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f }; var e = a.P[Math.min(a.P.length - 1, i + 2)], dx = e.x - p.x, dy = e.y - p.y;
  if (Math.abs(dx) > 2) a.left = dx < 0; a.yaw = lean(dx, dy, a.left, 1); a.hop = Math.abs(Math.sin(w * .22)) * 1.2; return u < 1;
}
// a piece follows its road, but always shows its side: that is how one tells a wagon from a ship
function lean(dx, dy, left, most) { var y = clamp(Math.atan2(-dy, Math.abs(dx) + .01), -most, most); return left ? Math.PI - y : y; }
function pieces() {
  if (!S || !S.gr) return; var all = {}, put1 = function (kind, pi, x, y, h, yaw, s) { var k = kind + pi; (all[k] = all[k] || []).push([x, y, h, yaw, s]); }, t = now(), busy = false;
  D.CITIES.forEach(function (c) { var st = G.city[c.id]; if (!st || !st.h || strip(c)) return; st.h.forEach(function (pi) { var q = plot(pi), b = S.born[c.id + pi], u = b > 1 ? clamp((t - b) / 700, 0, 1) : 1; if (u < 1) busy = true; put1('house', pi, c.x + q.x, c.y + q.y, LAND + (1 - u) * (1 - u) * 60, 0, q.s / 41); }); });
  L.cols.querySelectorAll('.col').forEach(function (g) {
    if (!g._p) return; var pi = g._pi, col = G.pl[pi].cols[g._k], a = S.go[g.getAttribute('data-key')], p = a ? a.at : g._p; if (strip(p)) return;
    var kind = col.t === 'L' ? 'cart' : 'ship', yaw = a ? a.yaw : 0, s = col.at.c && many() || col.at.s ? .85 : col.at.c ? kind === 'ship' ? 1.02 : 1.05 : kind === 'ship' ? 1.1 : 1.22; if (!a && col.at.r != null && GEO[col.at.r].A) { var e = GEO[col.at.r]; yaw = lean(e.B.x - e.A.x, e.B.y - e.A.y, false, .3); if (S.face && S.face[g.getAttribute('data-key')]) yaw = Math.PI - lean(e.A.x - e.B.x, e.B.y - e.A.y, false, .3); }
    put1(kind, pi, p.x, p.y, ground(p.x, p.y) + (kind === 'cart' ? 1.8 : 1.2) + (a ? a.hop : 0), yaw, s);
  });
  var M = new T.Matrix4(), E = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), k;
  for (k in all) { var l = all[k], o = S.pieces[k]; if (!o || o.instanceMatrix.count < l.length) { if (o) { S.scene.remove(o); o.geometry.dispose(); o.dispose(); } var pi = +k.slice(-1); o = S.pieces[k] = new T.InstancedMesh(Q.piece(k.slice(0, -1), PCOL[pi], PDARK[pi]), S.mat, l.length + 4); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; S.scene.add(o); }
    o.count = l.length; l.forEach(function (q, i) { M.compose(new T.Vector3(q[0], q[2], q[1]), E.setFromAxisAngle(Y, q[3]), new T.Vector3(q[4], q[4], q[4])); o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; o.visible = true; }
  for (k in S.pieces) if (!all[k]) S.pieces[k].visible = false;
  S.r.shadowMap.needsUpdate = true; S.dirty = true; return busy;
}

// ---------- the clock: pictures only when something moves; the sea twinkles at a calm pace ----------
function tick(t) {
  if (!S) return; S.raf = requestAnimationFrame(tick); if (!S.gr || !S.landM || document.hidden || !$('#start').hidden) return;
  var n = now(), live = false, k; for (k in S.go) { live = true; var more = step(S.go[k], n); if (!more) { S.face = S.face || {}; S.face[k] = S.go[k].left; delete S.go[k]; } }
  if (live) { pieces(); signs(); } else if (S.busy) S.busy = pieces(); for (k in S.born) if (S.born[k] > 1) { if (n - S.born[k] < 800) S.busy = true; else S.born[k] = 1; }
  if (Object.keys(S.pulse).length) paint();
  if (!S.dirty && (WAVE.matches || n - (S.last || 0) < 90)) return;
  S.last = n; S.dirty = false; S.time.value = WAVE.matches ? 0 : n / 1000; var a = performance.now(); S.r.render(S.scene, S.cam); S.ms += performance.now() - a; S.frames++; if (window.GXL3) GXL3.frame();
}
function end() {
  if (!S) return; cancelAnimationFrame(S.raf); ['landM', 'seaM', 'sceneM', 'townM', 'glowM'].forEach(wipe); wipePieces(); [S.tex, S.glowT, S.mat, S.sun.shadow.map].forEach(function (o) { if (o) o.dispose(); });
  S.r.dispose(); if (!dead) S.r.forceContextLoss(); S.cv.remove(); S = null; document.body.classList.remove('v3');
}
function flat() { if (!G) return; base.buildMap(); if (UI.view) base.setView(UI.view); }   // today's map again

function titleArt() { if (dead) return; var t = document.querySelector('#start .title-art'); if (t && mapNow() === 'small') { var im = new Image(); im.onload = function () { t.style.backgroundImage = 'url(' + im.src + ')'; t.style.backgroundPosition = '50% 40%'; }; im.src = 'models/title3d.webp'; } }   // the finished 3D map as a picture (tools/title3d.js), only for the map it shows

// ---------- hooks: the flat map does its work first, then the relief follows ----------
function after(name, f) { base[name] = window[name]; window[name] = function () { var r = base[name].apply(this, arguments); f.apply(this, arguments); return r; }; }
after('renderMap', refresh); after('mark', rings); after('fitLabels', signs); after('showTitle', function () { if (S) { end(); flat(); } titleArt(); });
// ---------- the end: the winner's houses come down on their towns once more, one region after the other lights up, then the sheet with the points
var endT = 0;
after('showResult', function () {
  if (!S || !S.gr) return; var r = $('#result'), w = VT.winner(G), n = now(), seen = {}, k = 0; clearTimeout(endT); r.classList.add('v3end'); if (still() || WAVE.matches) return;
  D.CITIES.forEach(function (c) { if (c.p && G.city[c.id] && G.city[c.id].h.indexOf(w) >= 0) { if (!seen[c.p]) S.pulse[c.p] = n + 300 + k++ * 260; seen[c.p] = 1; S.born[c.id + w] = n + 300 + (k - 1) * 260; } }); S.busy = true;
  if (wideTable()) return; r.classList.add('v3scene'); r.setAttribute('data-win', r.querySelector('h2').textContent); var on = function () { clearTimeout(endT); r.classList.remove('v3scene'); r.removeEventListener('click', on, true); }; r.addEventListener('click', on, true); endT = setTimeout(on, 1500 + k * 260);
});
after('setView', function () { if (S) { aim(); signs(); } });
base.buildMap = window.buildMap; window.buildMap = function () { if (S) { S.gr = null; S.go = {}; S.id = ''; } base.buildMap(); begin(); };   // another map: nothing of the old one is asked any more
base.scr = window.scr; window.scr = function (p) { if (!S || !S.flat) return base.scr(p); return base.scr(place(p.x, p.y)); };
base.showMove = window.showMove; window.showMove = function (m, pi, before, src) { if (S && m.t === 'prov' && !still()) S.pulse[m.p] = now(); if (S && S.gr && m.t === 'mv' && src && !still() && travel(m.k, pi, src)) { sfx('step'); return; } return base.showMove.apply(this, arguments); };
addEventListener('pagehide', end); addEventListener('pageshow', function (e) { if (e.persisted && G && $('#start').hidden) { buildMap(); render(); } });
document.head.appendChild(document.createElement('style')).textContent = '#map3{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.v3 #map{position:relative;overflow:visible}.v3 #map>image,.v3 .ly-routes,.v3 .ly-provs>.volc{opacity:0}' +
  '.v3 .city:not(.f3) .disc,.v3 .city:not(.f3)>circle:not(.ring):not(.hit):not([stroke="#e2b44f"]),.v3 .city:not(.f3)>use,.v3 .city:not(.f3)>rect:not(.ring),.v3 .city:not(.f3)>path,.v3 .city:not(.f3)>.ring,.v3 .ly-cols .halo,.v3 .city:not(.f3) .house>use,.v3 .city:not(.f3) .house>ellipse{opacity:0}.v3 .city:not(.f3)>g:not(.pc):not(.cost){translate:0 4px}' +
  '#result.v3end{background:linear-gradient(rgba(27,18,10,.18),rgba(27,18,10,.42));transition:background .4s}#result.v3end .panel{transition:transform .45s cubic-bezier(.2,.8,.2,1)}#result.v3scene{background:none}#result.v3scene .panel{transform:translateY(120vh)}#result.v3scene::before{content:attr(data-win);position:absolute;top:47%;left:50%;transform:translateX(-50%);padding:10px 22px;border-radius:12px;border:3px solid #e2b44f;background:#fbf5e6;color:#8f3516;font:700 26px var(--serif);white-space:nowrap;box-shadow:0 8px 24px rgba(27,18,10,.45)}@media(min-width:900px){#result.v3end{justify-content:flex-end;background:none;padding-right:16px}#result.v3end .panel{width:min(392px,100%)}}' +
  '.v3 #lbl .lab{stroke-width:5.5px;stroke:#fffaee}.v3 .prov .mk{filter:drop-shadow(0 2px 1.5px rgba(40,25,10,.45))}.v3 .col:not([data-flat]) .pc>use,.v3 .col:not([data-flat]) .pc>ellipse{opacity:0}.v3 .slot{stroke-width:3}.v3 .col[data-t="S"]:not([data-flat]) .pc>path{translate:-14px -13px}';
if (window.GXL3) GXL3.run(function () { end(); dead = true; flat(); }, function () { return !!(UI.busy || S && Object.keys(S.go).length > 0); });
window.LAND3D = { stats: function () { if (!S) return { on: false }; S.r.info.autoReset = false; S.r.info.reset(); S.r.shadowMap.needsUpdate = true; S.r.render(S.scene, S.cam); var i = S.r.info; i.autoReset = true; return { map: D.map, calls: i.render.calls, tris: i.render.triangles, ms: +(S.ms / Math.max(1, S.frames)).toFixed(1), px: S.r.getPixelRatio() }; }, state: function () { return S; }, draw: function () { if (S && S.landM) S.r.render(S.scene, S.cam); }, end: end, begin: begin };
if (G && $('#start').hidden) { buildMap(); if (UI.view) setView(UI.view); render(); } else if (!$('#start').hidden) showTitle();
})();
