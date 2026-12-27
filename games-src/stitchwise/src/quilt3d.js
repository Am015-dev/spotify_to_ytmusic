/* quilt3d.js: the table of ?look=3d (joined into models/quilt3d.js by build.py). It only draws: it reads G, UI and where the page has put its
   things, and lays cloth there. The page keeps every text, number and button, and every tap goes the way it always went. One still camera stands
   in front of my quilt; 1 unit = 1 css pixel there. Pictures are made only while something moves. Materials: cloth3d.js. */
(function () { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
var T = THREE, K = CLOTH, Q = Q3K, col3 = Q.col3, mat3 = Q.mat3, SK = FAB.skin, RT = document.documentElement, board = $('#board');
var ELEV = 33 * Math.PI / 180, SE = Math.sin(ELEV), CE = Math.cos(ELEV), LIFT = .3, SEAT = [K.C.teal, '#a8452f'], calm = function () { return !amt(1); };
var R = null, scene, cam, sun, cv, W = 0, H = 0, D = 3000, CX = 0, CY = 0, pr = 1, mats, geos, raf = 0, last = 0, slow = 0;
var Q3 = window.QUILT3D = { on: false };

var css = document.createElement('style'); css.textContent = [
  '#c3q{position:absolute;left:0;top:0;width:100%;height:100%;display:none;pointer-events:none}html.q3 #c3q{display:block}html.q3 #board{background:#b3c3b1!important}',
  'html.q3 #board .qframe,html.q3 #board .oppq::before{background:none!important;box-shadow:none!important}html.q3 #board #quilt,html.q3 #board .oppq{background:none!important;transform-origin:0 0}',
  'html.q3 #board .cll,html.q3 #board .clrun,html.q3 #board .cltape{display:none!important}html.q3 #board #ghost{opacity:0!important}html.q3 #board .qc.lg{background:none!important;box-shadow:none!important}html.q3 #board .qc.t2gap{background:none!important}',
  'html.q3 #board #track .tc.tc.tc{background:none!important;box-shadow:none!important}html.q3 #track .tc img.ic:not(.bfin):not([data-stem="icon-bonus"]){opacity:0}html.q3 #track .tk{background:none!important}',
  'html.q3 #dock #offers>.offer,html.q3.fab #dock #offers>.offer.offer.cant{background:none!important}html.q3 #dock #offers>.offer:not(.can):not(.sel){box-shadow:none!important}html.q3 #dock #offers>.offer .clshape{opacity:0}html.q3.lap #dock #offers>.offer{padding-right:16px}html.q3.lap #dock #offers.four>.offer:not(.up){padding-right:14px!important}html.q3.ph #dock #offers>.offer .of{padding-right:3px!important}html.q3 #track .tc.on3 .sn{opacity:0}',
  'html.q3.ph #dock #offers>.offer.cant::after{top:-9px;box-shadow:0 1px 3px #0005}html.q3 #dock #offers>.offer.sel .of small{white-space:nowrap}html.q3.ph #dock #offers>.offer.sel .of b{min-width:20px}',
  '.q3prize{display:flex;justify-content:center;gap:12px;margin:6px 0 0;padding:4px}.q3prize figure{margin:0;flex:1 1 0;max-width:230px;min-width:0;font-weight:700}.q3prize canvas{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}.q3prize figcaption{margin-top:3px;font-size:16px}.q3prize .won canvas{box-shadow:0 0 0 4px #e9b24a}',
  '#qcol{position:relative}#qcol>[data-a=sew]{position:absolute;z-index:6;margin:0;min-height:44px;padding:6px 14px;font-size:16px;line-height:1.1;white-space:nowrap;box-shadow:0 0 0 3px #fff8e8,0 6px 16px #000a}html.lap #qcol>[data-a=sew]{min-height:52px;font-size:20px;padding:8px 20px}'].join('\n'); document.head.appendChild(css);

// ---------- the camera: from a point of the page to the table and back
function camAt() { return [0, D * CE, D * SE]; }
function toTable(px, py, h) { var c = camAt(), x = px - CX, y = CY - py, dy = y * SE - D * CE, dz = -y * CE - D * SE, t = (h - c[1]) / dy; return [x * t, h, c[2] + dz * t]; }
function boxOf(e) { var x = 0, y = 0, w = e.offsetWidth, ht = e.offsetHeight; while (e && e !== board) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; if (e && e !== board) { x += e.clientLeft; y += e.clientTop; } } return { x: x, y: y, w: w, h: ht }; }
function aim() {
  var q = $('#board #quilt'), b = boxOf(q); CX = b.x + b.w / 2; CY = b.y + b.h / 2; D = b.h * 7.2; if (UI.wide) { CX = CX * .55 + W * .5 * .45; D = b.h * 13; }   // a wide table is seen from further away, else the far quilt leans
  var fw = 2 * Math.max(CX, W - CX), fh = 2 * Math.max(CY, H - CY); cam.fov = 2 * Math.atan(fh / 2 / D) * 180 / Math.PI; cam.aspect = fw / fh; cam.near = D * .4; cam.far = D * 2.6; cam.setViewOffset(fw, fh, fw / 2 - CX, fh / 2 - CY, W, H); var c = camAt(); cam.position.set(c[0], c[1], c[2]); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ---------- the two quilts
var slots = {};
function skinOf(v, i, seat) { // the cloth of one square value of the board
  var lk = window.JYLOOK && JYLOOK.look ? JYLOOK.look() : {}; if (v === 101) return { c: SK.OLD[(i * 7) % 8], m: SK.OLDM[i % 4], th: '#fbf3e0' }; if (v === 100 && XT.box()) return { c: XT.leaCol(XT.leaNo(seat, i)), m: 'leather', th: '#f7eedb' }; return v >= 99 ? SK.ONE[v] : K.cloth(v + 33 * (lk.v || 0));
}
function btnCol() { var lk = window.JYLOOK && JYLOOK.look ? JYLOOK.look() : {}; return lk.button || '#e9b24a'; }
function sewnOf(bd, seat, skip) { // what lies on a quilt: [{pid, at, o, turn, x, y}]
  var by = {}, out = []; bd.forEach(function (v, i) { var c = [i % 9, i / 9 | 0]; if (v >= 99) out.push({ pid: v, at: [c], o: skinOf(v, i, seat), turn: 0, x: c[0], y: c[1], i: i }); else if (v >= 0 && !(skip && skip[v])) (by[v] = by[v] || []).push(c); });
  Object.keys(by).forEach(function (p) { var a = by[p], x = 9, y = 9; a.forEach(function (c) { x = Math.min(x, c[0]); y = Math.min(y, c[1]); }); out.push({ pid: +p, at: a, o: skinOf(+p), turn: SK.turnOf(+p, swNorm(a)), x: x, y: y, i: a[0][1] * 9 + a[0][0] }); }); return out;
}
var tmpM = new T.Matrix4(), tmpQ = new T.Quaternion(), tmpE = new T.Euler(), tmpP = new T.Vector3(), tmpS = new T.Vector3(), tmpC = new T.Color();
function place3(mesh, i, x, y, z, ry, sx, sy, sz, c) { mesh.setMatrixAt(i, tmpM.compose(tmpP.set(x, y, z), tmpQ.setFromEuler(tmpE.set(0, ry, 0)), tmpS.set(sx, sy, sz))); if (c) mesh.setColorAt(i, tmpC.set(c)); }
function many(geo, mat, list) { var m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); list.forEach(function (a, i) { place3(m, i, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]); }); m.count = list.length; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; return m; }
function drop3(o) { if (!o) return; if (o.parent) o.parent.remove(o); o.traverse(function (m) { if (m.isInstancedMesh) m.dispose(); else if (m.geometry && !m.geometry.keep) m.geometry.dispose(); if (m.material && m.material.own) { ['map', 'bumpMap'].forEach(function (k) { if (m.material[k]) m.material[k].dispose(); }); m.material.dispose(); } }); }
function clothMat(pair, U) { var m = new T.MeshStandardMaterial({ map: Q.tex3(pair[0], 1), bumpMap: Q.tex3(pair[1]), bumpScale: U * .055, roughness: .96, vertexColors: true }); m.own = 1; return m; }
function stitchesOf(p, y) { var S = {}, out = []; p.at.forEach(function (c) { S[c[0] + ',' + c[1]] = 1; });
  Q.seam3(p.at, .085, .2).forEach(function (s) { out.push([s[0], y + Q.high3(S, s[0], s[1], p.pid + 1) + .008, s[1], -s[2], .135, .04, .046, p.o.th]); });
  if (p.pid === 99 || p.pid === 100) [1, -1].forEach(function (d) { out.push([p.x + .5, y + Q.high3(S, p.x + .5, p.y + .5, p.pid + 1) + .012 + .01 * d, p.y + .5, d * Math.PI / 4, .5, .06, .075, p.o.th]); }); return out; }
function buttonsOf(at, inc, seed) { var S = {}; at.forEach(function (c) { S[c[0] + ',' + c[1]] = 1; }); return K.patchBtns(at, inc).map(function (c) { return [c[0] + .5, Q.high3(S, c[0] + .5, c[1] + .5, seed) + .005, c[1] + .5, (c[0] * 7 + c[1] * 3) % 5 * .3, .27, .27, .27, btnCol()]; }); }
function bindingGeo(bw) { // four strips over the edge of the quilt, mitred, down to the table
  var b = new Q.Bag3(), P = [[-.12, 0], [0, .09], [.22, .17], [.5, .19], [.78, .13], [.96, 0], [1.04, -.14], [1.04, -LIFT]], N = 30, s, i, j, k;
  for (s = 0; s < 4; s++) { k = b.p.length / 3; var ca = [1, 0, -1, 0][s], sa = [0, 1, 0, -1][s]; for (i = 0; i <= N; i++) for (j = 0; j < P.length; j++) { var o = P[j][0] * bw, a = -4.5 - o + (9 + 2 * o) * i / N, z = -4.5 - o, y = P[j][1] * (.55 + bw * 1.6) + (P[j][1] > 0 ? .02 * Q.fold3(a * 2.2, s * 5, 4) : 0); if (j === P.length - 1) y = -LIFT; b.v(a * ca - z * sa + 4.5, y, a * sa + z * ca + 4.5, 0, 1, 0, a / 2, P[j][0] * bw / 2); }
    for (i = 0; i < N; i++) for (j = 0; j < P.length - 1; j++) { var q = k + i * P.length + j; b.i.push(q, q + P.length, q + 1, q + 1, q + P.length, q + P.length + 1); } }
  var g = b.geo(); g.computeVertexNormals(); return g;
}
function bindingStitches(bw) { var out = [], n = 33, s, i; for (s = 0; s < 4; s++) for (i = 0; i < n; i++) { var a = -4.5 + 9 * (i + .5) / n, z = -4.5 - .36 * bw, ca = [1, 0, -1, 0][s], sa = [0, 1, 0, -1][s]; out.push([a * ca - z * sa + 4.5, .185 * (.55 + bw * 1.6) + .012, a * sa + z * ca + 4.5, s % 2 ? Math.PI / 2 : 0, .17, .045, .055, '#fbeed2']); } return out; }
function quiltAt(name, el, seat, skip) {
  var s = slots[name] || (slots[name] = { name: name, g: scene.add(new T.Group()) && scene.children[scene.children.length - 1] }), b = boxOf(el), cs = b.w && (el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2) / 9, l = b.x + el.clientLeft + (el.clientWidth - 9 * cs) / 2, t = b.y + el.clientTop + (el.clientHeight - 9 * cs) / 2, hq = LIFT * cs, e = 9 * cs, front = t + e - .16 * cs;   // the thick front edge stays off the line under the quilt
  var p0 = toTable(l, front, hq), p1 = toTable(l + e, front, hq), p2 = toTable(l, t, hq); s.cs = cs; s.seat = seat; s.x0 = p0[0]; s.z0 = p2[2]; s.sx = (p1[0] - p0[0]) / 9; s.sz = (p0[2] - p2[2]) / 9; s.hq = hq; s.g.position.set(s.x0, hq, s.z0); s.g.scale.set(s.sx, cs, s.sz); s.g.visible = true;
  // the squares of the page lie exactly under the squares of the picture: the same camera as a matrix
  var A = s.x0 - (l - b.x) / cs * s.sx, B = s.sx / cs, E = s.sz / cs, F = s.z0 - (t - b.y) * E - D * SE, ry = hq - D * CE, w0 = (-CE * ry - SE * F) / D, w1 = -SE * E / D, u0 = SE * ry - CE * F, u1 = -CE * E, ox = CX - b.x, oy = CY - b.y;
  el.style.transform = 'matrix3d(' + [B, 0, 0, 0, ox * w1, oy * w1 - u1, 0, w1, 0, 0, 1, 0, A + ox * w0, oy * w0 - u0, 0, w0].map(function (v) { return +v.toFixed(9); }).join() + ')';
  var bd = G.board[seat], lk = window.JYLOOK && JYLOOK.look ? JYLOOK.look() : {}, bw = (el.id === 'quilt' && !UI.wide ? 9 : UI.wide ? 15 : 9) / cs, sig = [seat, cs, pr, JSON.stringify(bd), Object.keys(skip).join(), JSON.stringify(lk)].join('|'); if (sig === s.sig) return s; s.sig = sig;
  s.g.children.slice().forEach(drop3); if (name === 'me') chalk = null; if (s.fresh) s.sewFrom = 1e9; var L = sewnOf(bd, seat, skip), mine = name === 'me', u = Math.min(mine ? 112 : 72, Math.max(32, Math.ceil(cs * pr * 1.15))), bag = new Q.Bag3(), all = [], under = {}; L.sort(function (a, c) { return (s.fresh && s.fresh[a.i] ? 1 : 0) - (s.fresh && s.fresh[c.i] ? 1 : 0); }); L.forEach(function (p) { p.at.forEach(function (c) { under[c[1] * 9 + c[0]] = 1; }); });
  s.tint = []; for (var i = 0; i < 81; i++) { if (bd[i] === -2) continue; var X = i % 9, Y = i / 9 | 0, k = bag.p.length / 3, m, n, q = [0, .07, .3, .7, .93, 1], dk = under[i] ? [.26, .2, .16] : [1, 1, 1]; s.tint.push([i, k]);
    for (n = 0; n < 6; n++) for (m = 0; m < 6; m++) { var up = function (a, c) { var d = Math.min(a, 1 - a, c, 1 - c); return .055 * (1 - Math.exp(-d / .09)) - .03; }, fx = q[m], fy = q[n], gx = (up(Math.min(1, fx + .02), fy) - up(Math.max(0, fx - .02), fy)) / .04, gy = (up(fx, Math.min(1, fy + .02)) - up(fx, Math.max(0, fy - .02))) / .04, l2 = Math.hypot(gx, 1, gy); bag.v(X + fx, up(fx, fy) - (under[i] ? .03 : 0), Y + fy, -gx / l2, 1 / l2, -gy / l2, (X + fx) / 9, 1 - (Y + fy) / 9, dk); }
    for (n = 0; n < 5; n++) for (m = 0; m < 5; m++) { var z = k + n * 6 + m; bag.i.push(z, z + 6, z + 1, z + 1, z + 6, z + 7); } }
  s.under = under; L.forEach(function (p) { Q.sheet3(bag, p.at, p.pid + 1, { w: 9, h: 9, rough: !mine }); if (s.fresh && s.fresh[p.i]) s.sewFrom = Math.min(s.sewFrom, all.length); all = all.concat(stitchesOf(p, 0)); });
  var pair = Q.paint3(9, 9, u, L, '#f2e6cb'), body = new T.Mesh(bag.geo(), clothMat(pair, cs)); body.castShadow = body.receiveShadow = true; s.body = body; s.g.add(body);
  var bc = seat === 0 && lk.border || SEAT[seat], bm = new T.MeshStandardMaterial({ map: Q.tex3(Q.tile3({ c: bc, m: 'cotton', p: 'pin', c2: K.mix(bc, '#ffffff', .3), pa: .5 }, 96), 1, 1), roughness: .9 }); bm.own = 1; var bind = new T.Mesh(bindingGeo(bw), bm); bind.castShadow = bind.receiveShadow = true; s.g.add(bind);
  var edge = bindingStitches(bw); s.sewFrom += edge.length; s.st = many(geos.stitch, mats.thread, edge.concat(all)); s.g.add(s.st); s.path = all.slice(Math.max(0, s.sewFrom - edge.length));
  var bt = []; L.forEach(function (p) { if (p.pid < 99 && PATCHES[p.pid].inc) bt = bt.concat(buttonsOf(p.at, PATCHES[p.pid].inc, p.pid + 1)); }); if (bt.length) { var bs = many(geos.button, mats.glaze, bt); bs.castShadow = true; s.g.add(bs); }
  s.lg = null; return s;
}
function tintQuilt(s, lit) { // the squares where the picked patch can lie shine warm
  var k = JSON.stringify(lit); if (s.lg === k) return; s.lg = k; var a = s.body.geometry.attributes.color; s.tint.forEach(function (t) { var c = s.under[t[0]] ? [.26, .2, .16] : lit[t[0]] ? [1, .9, .66] : [1, 1, 1]; for (var j = 0; j < 36; j++) a.setXYZ(t[1] + j, c[0], c[1], c[2]); }); a.needsUpdate = true;
}

// ---------- patches that are not sewn: on their labels, in my hand, on their way
var loose = {};
function makeLoose(pid, cells, was) {
  var o = was || { pid: pid, g: new T.Group(), turn: new T.Group(), p: null, rot: 0, flip: 0, curl: 0, sway: [0, 0] }, key = JSON.stringify(cells) + pr + btnCol(), bb = bbox(cells); if (o.key === key) return o;
  if (was && o.cells) { var n = JSON.stringify(swNorm(cells)), r = o.cells, f = o.cells.map(function (q) { return [-q[0], q[1]]; }), i; for (i = 1; i < 4; i++) { r = r.map(function (q) { return [-q[1], q[0]]; }); if (JSON.stringify(swNorm(r)) === n) break; } if (i > 1 && JSON.stringify(swNorm(f)) === n) o.flip = Math.PI; else if (i < 4) o.rot += i === 3 ? -Math.PI / 2 : i * Math.PI / 2; }
  o.key = key; o.cells = swNorm(cells); o.w = bb[0]; o.h = bb[1]; o.turn.children.slice().forEach(drop3); if (!o.g.children.length) { o.g.add(o.turn); scene.add(o.g); }
  var u = Math.min(112, Math.max(40, Math.ceil(UI.cs * pr * 1.15))), sk = skinOf(pid), bag = new Q.Bag3(); Q.sheet3(bag, o.cells, pid + 1, { w: o.w, h: o.h, dx: -o.w / 2, dy: -o.h / 2 });
  var m = new T.Mesh(bag.geo(), clothMat(Q.paint3(o.w, o.h, u, [{ at: o.cells, o: sk, turn: SK.turnOf(pid, o.cells), x: 0, y: 0 }]), UI.cs)); m.material.side = T.DoubleSide; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.mesh = m; o.pos0 = Float32Array.from(bag.p); o.nor0 = Float32Array.from(bag.n); o.turn.add(m); o.bend = null;
  o.cord = many(geos.stitch, mats.cord, Q.seam3(o.cells, -.005, .25).map(function (s) { return [s[0] - o.w / 2, .05, s[1] - o.h / 2, -s[2], .34, .1, .1, '#ffffff']; })); o.cord.receiveShadow = false; o.turn.add(o.cord);
  if (PATCHES[pid].inc) { o.bt0 = buttonsOf(o.cells, PATCHES[pid].inc, pid + 1); o.btn = many(geos.button, mats.glaze, o.bt0); o.btn.castShadow = true; o.btn.position.set(-o.w / 2, 0, -o.h / 2); o.turn.add(o.btn); } else o.btn = null; return o;
}
function bendLoose(o) { // cloth hangs from the hand and trails a little behind it; laid down its corners stay up until they are sewn
  var a = [o.curl.toFixed(3), o.sway[0].toFixed(3), o.sway[1].toFixed(3)].join(); if (o.bend === a) return; o.bend = a; var R2 = (o.w * o.w + o.h * o.h) / 4, k = o.curl / R2 * Math.min(1.6, .5 + R2 / 5), sx = o.sway[0], sz = o.sway[1], P = o.mesh.geometry.attributes.position, N = o.mesh.geometry.attributes.normal, p = o.pos0, n = o.nor0;
  var at = function (x, z) { return k * (x * x + z * z) + sx * x + sz * z + .3 * (sx * Math.sin(x * 2.1 + z) + sz * Math.sin(z * 2.1 + x)); };
  for (var i = 0; i < p.length; i += 3) { var x = p[i], z = p[i + 2], gx = 2 * k * x + sx, gz = 2 * k * z + sz, a1 = n[i] - gx * n[i + 1], c1 = n[i + 2] - gz * n[i + 1], l = Math.hypot(a1, n[i + 1], c1); P.array[i + 1] = p[i + 1] + at(x, z); N.array[i] = a1 / l; N.array[i + 1] = n[i + 1] / l; N.array[i + 2] = c1 / l; } P.needsUpdate = N.needsUpdate = true;
  if (o.btn) { o.bt0.forEach(function (b, j) { place3(o.btn, j, b[0], b[1] + at(b[0] - o.w / 2, b[2] - o.h / 2), b[2], b[3], b[4], b[5], b[6]); }); o.btn.instanceMatrix.needsUpdate = true; }
}
function goneLoose(pid) { var o = loose[pid]; if (!o) return; drop3(o.g); delete loose[pid]; }

// ---------- the tape, the labels, the table
var tape = {}, finger = null, held = -1, land = null;
function tapeAt() {
  var t = $('#board #track'), cells = t && $$('.tc', t); if (!cells || !cells.length) { if (tape.g) tape.g.visible = false; return; } var me = viewSeat(), ln = land, B = cells.map(function (c) { var b = boxOf(c); b.i = +c.dataset.i; b.e = c; return b; }), sig = [pr, W, H, CX, CY, D, B[0].x, B[0].y, B[0].w, B[0].h, B[0].i, B.length, cells.map(function (c) { return c.className.replace(' on3', '') + (c.querySelector('img') ? 1 : 0); }).join(), ln, G.pos.join(), btnCol()].join(); if (sig === tape.sig) { tape.g.visible = true; return; }
  if (tape.g) drop3(tape.g); tape = { sig: sig, g: new T.Group() }; scene.add(tape.g); var b0 = B[0], cw = b0.w, th = b0.h, bag = new Q.Bag3(), st = [], bt = [], le = new Q.Bag3(), h0 = 3;
  var pic = K.cv(Math.ceil(cw * pr), Math.ceil(th * pr)), g = pic.getContext('2d'); K.lay(g, pic.width, pic.height, { c: '#f3dc9c', m: 'canvas', u: 60 * pr }); g.scale(pr, pr); g.strokeStyle = 'rgba(70,40,24,.8)'; for (var j = 0; j < 5; j++) { g.lineWidth = j ? 1 : 1.8; g.beginPath(); g.moveTo(cw * j / 5 + 1, 1.5); g.lineTo(cw * j / 5 + 1, j ? 5 : 10); g.stroke(); } g.beginPath(); g.moveTo(1, th - 1.5); g.lineTo(1, th - 6); g.stroke();
  var strip = function (x0, x1, y0, y1, lift, c, uv, open) { // a piece of tape between two page lines, slightly arched, with a front edge
    var k = bag.p.length / 3, n = 4, i; for (i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n; [[y0, 0, 1, c, .12], [y0, .25, 1, c, .12], [(y0 + y1) / 2, .8, .5, c, 0], [y1, .3, 0, c, -.18], [y1 + .5, -1, 0, [c[0] * .45, c[1] * .42, c[2] * .4], -.9]].forEach(function (r) { var p = toTable(x, r[0], lift + r[1] * 2), l = Math.hypot(1, r[4]); bag.v(p[0], r[1] < 0 ? -4 : p[1], p[2], 0, 1 / l, -r[4] / l, uv * i / n, r[2], r[3]); }); }
    for (i = 0; i < n; i++) for (var r = 0; r < 4; r++) { var a = k + i * 5 + r; bag.i.push(a, a + 1, a + 5, a + 5, a + 1, a + 6); } };
  var rows = {}; B.forEach(function (b) { (rows[Math.round(b.y)] = rows[Math.round(b.y)] || []).push(b); }); var ys = Object.keys(rows).map(Number).sort(function (a, b) { return a - b; });
  ys.forEach(function (y, i) { if (i === ys.length - 1) return; var q = rows[y], right = i % 2 === 0, ex = right ? Math.max.apply(null, q.map(function (z) { return z.x; })) : Math.min.apply(null, q.map(function (z) { return z.x; })), dim = q[0].e.classList.contains('past') ? .5 : .66; strip(ex + 5, ex + cw - 5, y + th * .7, ys[i + 1] + th * .3, .6, [dim, dim * .94, dim * .86], .9); });
  B.forEach(function (b) { var e = b.e.classList, c = [1, 1, 1]; if (e.contains('past')) c = [.74, .69, .62]; if (b.i === 0 || b.i === SW.TRACK) c = [c[0] * .94, c[1] * .8, c[2] * .74]; if (b.i === ln) c = [.6, .8, 1.12];
    var o = UI.wide ? 0 : b.i === B[0].i ? 14 : 0, z = UI.wide ? 0 : b.i === B[B.length - 1].i ? 14 : 0; strip(b.x - o - .6, b.x + b.w + z + .6, b.y, b.y + b.h, h0, c, 1);
    var im = b.e.querySelector('img.ic:not(.bfin)'), q = im && !im.matches('[data-stem="icon-bonus"]') ? boxOf(im) : null, past = e.contains('past') ? .72 : 1; if (e.contains('bspot')) { var r = q && q.w > 6 ? q.w * .4 : Math.min(b.w, b.h) * .3, p = toTable(q && q.w > 6 ? q.x + q.w / 2 : b.x + b.w / 2, q && q.w > 6 ? q.y + q.h / 2 + 2 : b.y + b.h / 2, h0 + 2); bt.push([p[0], p[1], p[2], 0, r, r * .95, r / CE, K.mix('#3a2412', btnCol(), past)]); }
    if (e.contains('lspot') && q) { p = toTable(q.x + q.w / 2, q.y + q.h / 2, h0 + 2); var s = q.w * .92, k0 = le.p.length; Q.sheet3(le, [[0, 0]], 5, { w: 1, h: 1, dx: -.5, dy: -.5, rough: 1 }); for (var j = k0; j < le.p.length; j += 3) { le.p[j] = p[0] + le.p[j] * s; le.p[j + 1] = p[1] + (le.p[j + 1] + .06) * s * .7; le.p[j + 2] = p[2] + le.p[j + 2] * s / CE; } [1, -1].forEach(function (d) { st.push([p[0], p[1] + s * .17 + d * .5, p[2], d * Math.PI / 4, s * .5, s * .07, s * .08, '#f3dcb4']); }); } });
  if (ln != null && ln > G.pos[me]) { // a thread shows how far my spool will roll, and round the space where it stops
    var by = {}; B.forEach(function (b) { by[b.i] = b; }); var line = function (x0, y0, x1, y1, c, n, w) { for (var i = 0; i < n; i++) { var a = toTable(x0 + (x1 - x0) * (i + .5) / n, y0 + (y1 - y0) * (i + .5) / n, h0 + 2.6), z = toTable(x0 + (x1 - x0) * (i + .5) / n + (x1 > x0 ? .5 : x1 < x0 ? -.5 : 0), y0 + (y1 - y0) * (i + .5) / n + (y1 > y0 ? .5 : y1 < y0 ? -.5 : 0), h0 + 2.6), L = Math.hypot(x1 - x0, y1 - y0) / n; st.push([a[0], a[1], a[2], -Math.atan2(z[2] - a[2], z[0] - a[0]), L * .66, w * .7, w, c]); } };
    for (var i = G.pos[me]; i < ln; i++) { var a = by[i], b = by[i + 1]; if (!a || !b) continue; if (a.y === b.y) line(a.x + a.w / 2, a.y + a.h - 6, b.x + b.w / 2, b.y + b.h - 6, '#23706b', Math.max(2, Math.round(cw / 14)), 4.6); else { var ex = a.x < B[0].x + 4 * cw ? a.x + 7 : a.x + a.w - 7; line(a.x + a.w / 2, a.y + a.h - 6, ex, a.y + a.h - 6, '#23706b', Math.round(cw / 28), 4.6); line(ex, a.y + a.h - 6, ex, b.y + b.h - 6, '#23706b', Math.round(th / 14), 4.6); line(ex, b.y + b.h - 6, b.x + b.w / 2, b.y + b.h - 6, '#23706b', Math.round(cw / 28), 4.6); } }
    var z = by[ln]; if (z) { var x0 = z.x + 2, x1 = z.x + z.w - 2, y0 = z.y + 2, y1 = z.y + z.h - 3, nx = Math.max(3, Math.round(z.w / 13)), ny = Math.max(3, Math.round(z.h / 13)); line(x0, y0, x1, y0, '#2c5590', nx, 4.6); line(x1, y0, x1, y1, '#2c5590', ny, 4.6); line(x1, y1, x0, y1, '#2c5590', nx, 4.6); line(x0, y1, x0, y0, '#2c5590', ny, 4.6); } }
  var m = new T.MeshStandardMaterial({ map: Q.tex3(pic, 1, 1), roughness: .9, vertexColors: true }); m.own = 1; var body = new T.Mesh(bag.geo(), m); body.castShadow = body.receiveShadow = true; tape.g.add(body); if (bt.length) { var bs = many(geos.button, mats.glaze, bt); bs.castShadow = true; tape.g.add(bs); } if (st.length) tape.g.add(many(geos.stitch, mats.thread, st));
  if (le.i.length) { var lm = new T.MeshStandardMaterial({ map: Q.tex3(Q.tile3({ c: K.C.leather, m: 'leather' }, 64), 1), roughness: .8 }); lm.own = 1; var lx = new T.Mesh(le.geo(), lm); lx.castShadow = lx.receiveShadow = true; tape.g.add(lx); }
}
var labels = {};
function labelsAt(list) {
  var sig = [CX, CY, D].concat(list.map(function (e) { var b = boxOf(e); return [b.x, b.y, b.w, b.h, e.className]; })).join(); if (sig === labels.sig) return; if (labels.m) drop3(labels.m); labels = { sig: sig }; if (!list.length) return; var bag = new Q.Bag3();
  list.forEach(function (e) { var b = boxOf(e), P = [], r = 7, i, c = e.classList.contains('cant') ? [.8, .74, .62] : [1, .97, .9], q = [[b.x + b.w - r, b.y + r, -90], [b.x + b.w - r, b.y + b.h - r, 0], [b.x + r, b.y + b.h - r, 90], [b.x + r, b.y + r, 180]]; q.forEach(function (z) { for (i = 0; i <= 4; i++) { var a = (z[2] + i * 22.5) * Math.PI / 180; P.push([z[0] + Math.cos(a) * r, z[1] + Math.sin(a) * r]); } });
    var o = toTable(b.x + b.w / 2, b.y + b.h / 2, 2.4), k = bag.v(o[0], o[1], o[2], 0, 1, 0, (b.x + b.w / 2) / 64, -(b.y + b.h / 2) / 64, c); P.forEach(function (p) { var a = toTable(p[0], p[1], 2.4); bag.v(a[0], a[1], a[2], 0, 1, 0, p[0] / 64, -p[1] / 64, c); }); for (i = 0; i < P.length; i++) bag.i.push(k, k + 1 + (i + 1) % P.length, k + 1 + i);
    k = bag.p.length / 3; P.concat([P[0]]).forEach(function (p) { var a = toTable(p[0], p[1], 2.4), d = [c[0] * .6, c[1] * .55, c[2] * .5]; bag.v(a[0], a[1], a[2], 0, .3, 1, 0, 0, d); bag.v(a[0], -4, a[2], 0, .3, 1, 0, 0, d); }); for (i = 0; i < P.length; i++) { var z = k + i * 2; bag.i.push(z, z + 2, z + 1, z + 1, z + 2, z + 3); } });
  labels.m = new T.Mesh(bag.geo(), mats.label); labels.m.castShadow = labels.m.receiveShadow = true; scene.add(labels.m);
}
var table = {};
function tableAt() {
  var opp = $('#board .oppwrap'), sig = [W, H, CX, CY, D, opp ? [opp.offsetTop, opp.offsetHeight].join() : ''].join(); if (sig === table.sig) return; if (table.g) drop3(table.g); table = { sig: sig, g: new T.Group() }; scene.add(table.g);
  var a = toTable(-60, -60, 0), b = toTable(W + 60, -60, 0), c = toTable(-60, H + 60, 0), d = toTable(W + 60, H + 60, 0), x0 = Math.min(a[0], c[0]), x1 = Math.max(b[0], d[0]), z0 = a[2], z1 = c[2], nx = 90, nz = 60, bag = new Q.Bag3(), i, j;
  var up = function (x, z) { var k = x / 260 + 3, l = z / 260 + 7; return 2.4 * Q.fold3(k, l, 2) + 2.6 * Math.pow(1 - Math.abs(Q.fold3(k * .62 + l * .5, l * .3 - k * .36, 9)), 7); };
  for (j = 0; j <= nz; j++) for (i = 0; i <= nx; i++) { var x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; bag.v(x, up(x, z) - 4, z, -(up(x + 4, z) - up(x - 4, z)) / 8, 1, -(up(x, z + 4) - up(x, z - 4)) / 8, x / 46, -z / 46); } for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) { var k = j * (nx + 1) + i; bag.i.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  var m = new T.Mesh(bag.geo(), mats.linen); m.receiveShadow = true; table.g.add(m);
  var b2 = new Q.Bag3(), put = function (px, py, s, ry, rx) { var p = toTable(px, py, 0); return mat3(p[0], rx ? s * .75 : -2, p[2], rx || 0, ry || 0, 0, s, s, s / CE); }, bt = [], coin = function (px, py, r, c) { var p = toTable(px, py, 0); bt.push([p[0], -2, p[2], 0, r, r, r / CE, c]); }; // sewing things at the rim, never on a way
  if (UI.wide && innerWidth >= 1600) { Q.flowerBag3(b2, put(W - 96, 78, 44, .4), '#e08d70', 6); Q.flowerBag3(b2, put(W - 196, 56, 30, 2), '#d6707f', 6); Q.scissorsBag3(b2, put(W - 150, H - 88, 46, 1.1)); Q.thimbleBag3(b2, put(W * .7, H - 62, 25, 0, -1.1)); coin(W - 300, H - 40, 13, '#93b9d1'); coin(W - 330, H - 70, 10, '#d6707f'); coin(W * .7 + 74, H - 44, 11, '#e9b24a'); }
  else if (!UI.wide && opp && H - opp.offsetTop > 120 && !G.solo) { var oy = boxOf(opp); Q.scissorsBag3(b2, put(62, oy.y + oy.h - 14, 20, 1.95)); Q.thimbleBag3(b2, put(W - 26, oy.y + oy.h * .8, 11, 0, -1.1)); coin(W - 24, oy.y + oy.h * .4, 7, '#93b9d1'); }
  if (b2.i.length) { var t = new T.Mesh(b2.geo(), mats.thing); t.castShadow = t.receiveShadow = true; table.g.add(t); } if (bt.length) { var bs = many(geos.button, mats.glaze, bt); bs.castShadow = true; table.g.add(bs); }
}
function lamp() { // the window stands at the upper left; its bars fall beside my quilt
  if (!sun.map || sun.wide !== UI.wide) { if (sun.map) sun.map.dispose(); sun.wide = UI.wide; sun.map = Q.tex3(Q.window3(UI.wide ? 28 : 52, 28), 1); }
  var c = toTable(W / 2, H / 2, 0), L = Math.max(W, H) * 3.2, f = Math.hypot(W, H * 1.25) / 2 * 1.04; sun.position.set(c[0] - L * .56, L * .7, c[2] - L * .44); sun.target.position.set(c[0], 0, c[2]); sun.target.updateMatrixWorld(); sun.angle = Math.atan(f / L); sun.shadow.camera.near = L * .4; sun.shadow.camera.far = L * 1.9; sun.shadow.normalBias = .5; sun.shadow.bias = -.0004;
}

// ---------- tokens: my spool rolls along the tape, the pincushion hops
var tok = [];
function tokensAt() {
  var o = board.getBoundingClientRect(); [0, 1].forEach(function (s) { var e = $('#board #track .tk[data-seat="' + s + '"]'), k = tok[s], lk = window.JYLOOK && JYLOOK.look ? JYLOOK.look() : {}, art = s === 0 && lk.token || '';
    if (!k || k.art !== art) { if (k) drop3(k.m); var m; if (art) { var x = new T.MeshStandardMaterial({ map: Q.tex3(K.art(art, 64), 1), alphaTest: .5, side: T.DoubleSide, roughness: 1 }); x.own = 1; m = new T.Mesh(new T.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2 + 1), x); } else { m = new T.Mesh(s ? geos.cushion : geos.spool, mats.thing); } m.castShadow = m.receiveShadow = true; scene.add(m); k = tok[s] = { m: m, art: art }; }
    k.m.visible = !!e; if (!e) return; var b = e.getBoundingClientRect(), w = b.width, r = w * (s ? .4 : .37), p = toTable(b.left - o.left + w / 2, b.top - o.top + w / 2 + (s ? w * .12 : 0), s ? 5 : 5 + r); k.m.scale.set(r, r, r / CE); if (s || art) { k.m.position.set(p[0], 5 + (art ? r : 0) + (k.x != null && Math.abs(k.x - p[0]) + Math.abs(k.z - p[2]) > .4 ? r * .5 : 0), p[2]); } else { k.m.position.set(p[0], 5 + r, p[2]); k.m.rotation.z = -p[0] / r; } k.x = p[0]; k.z = p[2]; });
  var at = $$('#board #track .tk').map(function (e) { return [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2]; }); $$('#board #track .tc').forEach(function (c) { var x = c.offsetLeft, y = c.offsetTop; c.classList.toggle('on3', at.some(function (a) { return a[0] >= x && a[0] < x + c.offsetWidth && a[1] >= y && a[1] < y + c.offsetHeight; })); });   // no number shines through a token
}

// ---------- the basting line: exactly the squares the picked patch would take, seen through the cloth; red with crosses where something is in the way
var chalk = null;
function chalkAt(s, cells, ok) {
  var k = s && cells ? [UI.gx, UI.gy, JSON.stringify(cells), ok, s.sx].join() : ''; if (chalk && chalk.k === k) return; if (chalk) drop3(chalk); chalk = null; if (!k) return; var a = [], bd = G.board[s.seat], c = ok ? '#0f5f59' : '#b3271e', at = cells.map(function (q) { return [q[0] + UI.gx, q[1] + UI.gy]; }), S = Q.seam3(at, .01, .25);
  S.forEach(function (p) { a.push([p[0], .1, p[1], -p[2], .23, .01, .115, '#fff8e6']); }); if (!ok) at.forEach(function (q) { if (bd[q[1] * 9 + q[0]] !== -1) [1, -1].forEach(function (d) { a.push([q[0] + .5, .1, q[1] + .5, d * Math.PI / 4, .78, .01, .2, '#fff8e6']); }); }); S.forEach(function (p) { a.push([p[0], .1, p[1], -p[2], .19, .01, .07, c]); }); if (!ok) at.forEach(function (q) { if (bd[q[1] * 9 + q[0]] !== -1) [1, -1].forEach(function (d) { a.push([q[0] + .5, .1, q[1] + .5, d * Math.PI / 4, .7, .01, .12, c]); }); });
  mats.chalk.depthTest = ok; chalk = many(geos.stitch, mats.chalk, a); chalk.receiveShadow = false; chalk.renderOrder = 9; chalk.k = k; s.g.add(chalk);
}

// ---------- the page has changed: read it, lay the cloth
function sewUp(s) { if (!s.sew) return; s.sew = null; s.fresh = null; if (s.st) s.st.count = s.st.instanceMatrix.count; needle.visible = false; }
var needle, old = null;
function sync() {
  if (!R || !G || !UI.started) return; if (!$('#start').hidden) return stop3(); var bq = $('#board #quilt'), b = [board.clientWidth, board.clientHeight, Math.min(UI.wide ? 1.5 : 2, Math.max(1, devicePixelRatio || 1))]; if (!bq || !b[0]) return;
  if (b[0] !== W || b[1] !== H || b[2] !== pr) { W = b[0]; H = b[1]; pr = b[2]; R.setPixelRatio(pr); R.setSize(W, H, false); Object.keys(slots).forEach(function (n) { slots[n].sig = ''; }); }
  var me = viewSeat(), os = 1 - me, oq = $('#board .oppq[data-seat="' + os + '"]'), jump = !old || old.G !== G || old.me !== me || old.cs !== UI.cs; bq.style.transform = ''; aim(); tableAt(); lamp();
  // what is new on a quilt since the last look: it flies there from its label or from my hand, and is sewn on
  [0, 1].forEach(function (s) { var bd = G.board[s], n = {}, slot = s === me ? slots.me : slots.opp; if (!jump) bd.forEach(function (v, i) { if (v >= 0 && old.b[s][i] !== v && v !== 99) n[v] = (n[v] || []).concat(i); }); var ids = Object.keys(n); if (!slot || !ids.length || ids.length > 2 || calm()) return; sewUp(slot); slot.fresh = {}; slot.sewFrom = 1e9;
    ids.forEach(function (p) { n[p].forEach(function (i) { slot.fresh[i] = 1; }); if (loose[p]) { var c = n[p].map(function (i) { return [i % 9, i / 9 | 0]; }), nc = swNorm(c); makeLoose(+p, nc, loose[p]); loose[p].to = { seat: s, x: Math.min.apply(null, c.map(function (q) { return q[0]; })), y: Math.min.apply(null, c.map(function (q) { return q[1]; })), t: 0 }; } else slot.sew = { t: 0 }; }); });
  if (jump) Object.keys(loose).forEach(function (p) { if (loose[p].to) goneLoose(p); }); old = { G: G, me: me, cs: UI.cs, b: [G.board[0].slice(), G.board[1].slice()] };
  lay3(bq, oq, me, os);
  // the picked patch, the labels
  var off = swOffer(G), p = curPatch(), c = curCells(), hum = !G.over && isHuman(swWho(G)) && UI.peek < 0, seen = {}; held = p && c && hum && !G.pend ? p.id : -1; land = held >= 0 ? Math.min(SW.TRACK, G.pos[me] + p.time) : null; var L = $$('#dock #offers>.offer').filter(function (e) { return e.offsetHeight; }); labelsAt(L);
  L.forEach(function (e) { var pid = off[+e.dataset.k], im = $('.clshape', e); if (pid == null || !im || pid === held) return; var x = boxOf(im), bb = bbox(PATCHES[pid].cells), o = loose[pid] = makeLoose(pid, PATCHES[pid].cells, loose[pid]), a = toTable(x.x + x.w / 2, x.y + x.h / 2, 3); seen[pid] = 1; o.no = e.classList.contains('cant'); o.t = { x: a[0], y: 3.5, z: a[2], sx: x.w / bb[0], sz: x.h / bb[1] / CE, curl: .1 }; o.card = 1; });
  if (held >= 0) { var o = loose[held] = makeLoose(held, c, loose[held]); seen[held] = 1; o.card = 0; o.no = false; }
  Object.keys(loose).forEach(function (q) { loose[q].cord.visible = +q === held; });
  Object.keys(loose).forEach(function (q) { if (!seen[q] && !loose[q].to) goneLoose(q); }); Object.keys(loose).forEach(function (q) { var o = loose[q]; o.mesh.material.color.set(o.no ? '#a59d90' : '#ffffff'); });
  tapeAt(); tokensAt(); touch3();
}
function lay3(bq, oq, me, os) { var sk = {}, a, b; Object.keys(loose).forEach(function (p) { if (loose[p].to) sk[p] = 1; }); a = slots.me ? slots.me.fresh : 0; quiltAt('me', bq, me, sk); if (oq) quiltAt('opp', oq, os, sk); else if (slots.opp) slots.opp.g.visible = false; }
function solid3() { scene.traverse(function (m) { if (m.material && m.castShadow && m.material.shadowSide == null) m.material.shadowSide = T.DoubleSide; }); }
function touch3() { // after every move of the picked patch
  if (!Q3.on || !slots.me) return; var s = slots.me, c = held >= 0 ? curCells() : null, lit = {}, ok = !!c && ghostOk(), bt = $('#quilt>[data-a=sew]', board);
  if (c) { var bb = bbox(c), bd = G.board[s.seat]; makeLoose(held, c, loose[held]); for (var y = 0; y + bb[1] <= 9; y++) for (var x = 0; x + bb[0] <= 9; x++) if (swFits(bd, c, x, y)) c.forEach(function (q) { lit[(y + q[1]) * 9 + x + q[0]] = 1; }); }
  tintQuilt(s, lit); chalkAt(s, c, ok); if (bt) { var b = boxOf(bt), q = $('#qcol'), o = boxOf(q); $$('[data-a=sew]', q).forEach(function (e) { if (e !== bt) e.remove(); }); q.appendChild(bt); bt.style.left = b.x - o.x + 'px'; bt.style.top = b.y - o.y + 'px'; }
  if (c) { var p = curPatch(), m = $('#dock .offer.sel'), f = m && $$('.of small', m), i = G.pos[s.seat], n = SW.BTN_SPOTS.filter(function (v) { return v > i && v <= land; }).length * (G.inc[s.seat] + p.inc); if (f && f.length === 3) { f[0].textContent = G.btn[s.seat] - p.cost + ' left'; f[1].textContent = 'to ' + land; f[2].textContent = n ? '+' + n + ' now' : 'income'; } }   // what it costs and brings, before I let go
  wake();
}

// ---------- movement
function ease(v, t, dt, k) { return v + (t - v) * (1 - Math.exp(-dt / k)); }
function moveLoose(o, dt) {
  var s, t, k = 85, fly = 0; if (o.to) { s = o.to.seat === slots.me.seat ? slots.me : slots.opp; o.to.t += dt; if (!s || !s.g.visible) return 0; t = { x: s.x0 + (o.to.x + o.w / 2) * s.sx, z: s.z0 + (o.to.y + o.h / 2) * s.sz, y: s.hq, sx: s.sx, sz: s.sz, curl: 0 }; k = 75; }
  else if (o.card) { t = o.t; k = 38; } else { s = slots.me; var drag = (DR.on && DR.moved || CD && CD.on) && finger, fx = drag ? finger[0] - Math.floor(finger[0]) - .5 : 0, fy = drag ? finger[1] - Math.floor(finger[1]) - .5 : 0, ok = ghostOk(); if (UI.gx === 0 && fx < 0 || UI.gx + o.w === 9 && fx > 0) fx = 0; if (UI.gy === 0 && fy < 0 || UI.gy + o.h === 9 && fy > 0) fy = 0; t = { x: s.x0 + (UI.gx + fx + o.w / 2) * s.sx, z: s.z0 + (UI.gy + fy + o.h / 2) * s.sz, y: s.hq + (drag ? .8 : .42) * s.cs, sx: s.sx, sz: s.sz, curl: drag ? -.34 : ok ? -.06 : -.2 }; k = drag ? 45 : 85; }
  if (!o.p) { o.p = { x: t.x, y: t.y, z: t.z, sx: t.sx * .8, sz: t.sz * .8 }; o.curl = t.curl; } var p = o.p, x = p.x, z = p.z, dist = Math.hypot(t.x - p.x, t.z - p.z), up = Math.min(1, Math.max(0, dist / UI.cs - .5) / 2.5) * UI.cs * .9; if (dt > 1e5) up = 0;
  p.x = ease(p.x, t.x, dt, k); p.z = ease(p.z, t.z, dt, k); p.y = ease(p.y, t.y + up, dt, 60); p.sx = ease(p.sx, t.sx, dt, 80); p.sz = ease(p.sz, t.sz, dt, 80); o.curl = ease(o.curl, t.curl, dt, 90); o.rot = ease(o.rot, 0, dt, 75); o.flip = ease(o.flip, 0, dt, 85);
  var vx = dt > 1e5 ? 0 : (p.x - x) / Math.max(8, dt) / UI.cs * 6, vz = dt > 1e5 ? 0 : (p.z - z) / Math.max(8, dt) / UI.cs * 6; if (o.card && dist < 1) vx = vz = 0; o.sway[0] = ease(o.sway[0], Math.max(-.16, Math.min(.16, vx)), dt, 90); o.sway[1] = ease(o.sway[1], Math.max(-.16, Math.min(.16, vz)), dt, 90);
  fly = dist > .4 || Math.abs(p.y - t.y) > .4 || Math.abs(p.sx - t.sx) > .15 || Math.abs(o.rot) + Math.abs(o.flip) > .008 || Math.abs(o.sway[0]) + Math.abs(o.sway[1]) > .004 || Math.abs(o.curl - t.curl) > .006;
  if (!fly) { p.x = t.x; p.y = t.y; p.z = t.z; p.sx = t.sx; p.sz = t.sz; o.rot = o.flip = 0; o.sway = [0, 0]; o.curl = t.curl; }
  if (!o.to) o.hand = !o.card; var c = camAt(), f = o.hand ? (p.y - c[1]) / (s.hq - c[1]) : 1;   // in my hand: nearer to the eye on the same line of sight, so it is seen exactly over the squares it will take
  o.g.position.set(p.x * f, p.y + Math.abs(Math.sin(o.flip)) * o.w / 2 * p.sx, c[2] + (p.z - c[2]) * f); o.g.scale.set(p.sx * f, p.sx * f, p.sz * f); o.turn.rotation.set(0, o.rot, o.flip); bendLoose(o); o.still = !fly; if (o.to && (!fly || o.to.t > 620 || dist < 1.2 && o.to.t > 200 && Math.abs(p.y - t.y) < 2)) { o.done = 1; } return fly || o.to;
}
function frame3(now) {
  raf = 0; if (!Q3.on) return; var dt = calm() ? 1e6 : Math.min(60, Math.max(1, now - last)), busy = 0, land1 = 0; if (now - last < 200) slow = slow * .9 + (now - last) * .1; last = now;
  Object.keys(loose).forEach(function (p) { if (moveLoose(loose[p], dt)) busy = 1; }); Object.keys(loose).forEach(function (p) { var o = loose[p]; if (!o.done) return; var s = o.to.seat === slots.me.seat ? slots.me : slots.opp; goneLoose(p); land1 = 1; if (s) s.sew = { t: 0 }; });
  if (land1) { var me = viewSeat(); lay3($('#board #quilt'), $('#board .oppq[data-seat="' + (1 - me) + '"]'), me, 1 - me); tintQuilt(slots.me, slots.me.lg ? JSON.parse(slots.me.lg) : {}); busy = 1; }
  needle.visible = false; ['me', 'opp'].forEach(function (n) { var s = slots[n]; if (!s || !s.sew || !s.path) return; if (dt > 1e5 || !s.path.length) return sewUp(s); s.sew.t += dt; var N = s.path.length, f = s.sew.t / Math.min(900, 260 + N * 11); if (f >= 1) return sewUp(s); busy = 1; var i = Math.min(N - 1, Math.floor(f * N)), a = s.path[i], u = f * N - i; s.st.count = s.sewFrom + i; needle.visible = true; if (needle.parent !== s.g) s.g.add(needle); needle.position.set(a[0] + Math.cos(a[3]) * .3, a[1] + .06 + .1 * Math.sin(u * Math.PI), a[2] - Math.sin(a[3]) * .3); needle.rotation.set(0, a[3], -.24 + .3 * Math.sin(u * Math.PI), 'YXZ'); });
  tokensAt(); if (UI.walks && Object.keys(UI.walks).length || $$('#board #track .tk').some(function (e) { return e.getAnimations && e.getAnimations().some(function (a) { return a.transitionProperty; }); })) busy = 1;
  var r = busy && slow > 30 && pr > 1.5 ? 1.5 : pr; if (R.getPixelRatio() !== r) R.setPixelRatio(r); solid3(); R.shadowMap.needsUpdate = true; R.render(scene, cam); if (window.GXL3) GXL3.frame(); if (busy) wake(); else slow = 0;
}
// the prize: when the fair is over both finished quilts lie on the result card, each one photographed once from the same table
function photo3(s, px) {
  var c = new T.OrthographicCamera(-1, 1, 1, -1, 1, D * 3), w = 9 * s.sx * 1.16, ht = (9 * s.sz * CE + s.hq) * 1.2, x = s.x0 + 4.5 * s.sx, z = s.z0 + 4.5 * s.sz, all = scene.children.filter(function (o) { return o.visible && !o.isLight && o !== s.g && o !== table.g && o !== sun.target; }), pic = K.cv(px, Math.round(px * ht / w));
  c.left = -w / 2; c.right = w / 2; c.top = ht / 2; c.bottom = -ht / 2; c.position.set(x, D * CE, z + D * SE); c.lookAt(x, 0, z); c.updateProjectionMatrix(); all.forEach(function (o) { o.visible = false; });
  var g = pic.getContext('2d'), was = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(pic.width, pic.height, false); R.shadowMap.needsUpdate = true; R.render(scene, c); g.drawImage(cv, 0, 0); all.forEach(function (o) { o.visible = true; }); R.setPixelRatio(was); R.setSize(W, H, false); return pic;
}
function prize3() {
  var b = $('#rs:not([hidden]) .rvban.on'); if (!b || !Q3.on || !G || !G.over || $('.q3prize', b)) return; var e = document.createElement('div'); e.className = 'q3prize';
  [['me', viewSeat()], ['opp', 1 - viewSeat()]].forEach(function (q) { var s = slots[q[0]]; if (!s || !s.g.visible || !s.body) return; sewUp(s); tintQuilt(s, {}); var f = document.createElement('figure'), p = photo3(s, UI.wide ? 460 : 380), n = document.createElement('figcaption'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', 'Finished quilt'); n.textContent = nameOf(q[1]); if (swWinner(G) === q[1]) f.className = 'won'; f.append(p, n); e.append(f); });
  if (e.children.length) b.insertBefore(e, $('.rvt1', b)); wake();
}
function wake() { if (!raf && Q3.on) raf = requestAnimationFrame(frame3); }

// ---------- on and off
function gone3() { Q3.lost = 1; if (window.GXL3) GXL3.lost(); }
function start3() {
  if (R || Q3.lost) return; cv = document.createElement('canvas'); cv.id = 'c3q'; cv.setAttribute('aria-hidden', 'true'); try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); } catch (e) { R = null; gone3(); return; } cv.removeAttribute('data-engine'); board.insertBefore(cv, board.firstChild);
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.setClearColor('#b3c3b1'); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (cv !== this || !Q3.on) return; gone3(); stop3(); if (G) render(); });
  scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, 1, 1e4); sun = new T.SpotLight('#fff5e4', 3.0, 0, .3, .1, 0); sun.castShadow = true; var ms = innerWidth >= 900 ? 4096 : 2048; sun.shadow.mapSize.set(ms, ms); sun.shadow.radius = 2.2; scene.add(sun, sun.target, new T.HemisphereLight('#f2f4ff', '#d8c6a6', 1.62));
  var std = function (o) { return new T.MeshStandardMaterial(o); }; mats = { cord: new T.MeshBasicMaterial(), thread: std({ roughness: .55 }), glaze: std({ roughness: .3, vertexColors: true }), thing: std({ roughness: .5, vertexColors: true }), chalk: new T.MeshBasicMaterial({ depthTest: false, depthWrite: false, transparent: true }), linen: std({ map: Q.tex3(Q.tile3({ c: '#b3c3b1', m: 'linen' }, 92), 1, 1), roughness: 1 }), label: std({ map: Q.tex3(Q.tile3({ c: '#fbf3e0', m: 'cotton' }, 128), 1, 1), roughness: 1, vertexColors: true, side: T.DoubleSide }) };
  geos = { stitch: Q.stitchGeo3(), button: Q.buttonGeo3(), spool: Q.spoolGeo3('#23706b'), cushion: Q.cushionGeo3('#b8402f'), needle: Q.needleGeo3() }; Object.keys(geos).forEach(function (k) { geos[k].keep = 1; });
  needle = new T.Mesh(geos.needle, mats.thing); needle.castShadow = true; needle.visible = false; W = H = 0; Q3.on = true; RT.classList.add('q3');
}
function stop3() { // leaving the table: everything goes back
  if (!R) return; Q3.on = false; RT.classList.remove('q3'); cancelAnimationFrame(raf); raf = 0; [needle, chalk].forEach(drop3); Object.keys(loose).forEach(goneLoose); scene.children.slice().forEach(drop3); Object.keys(geos).forEach(function (k) { geos[k].dispose(); }); Object.keys(mats).forEach(function (k) { if (mats[k].map) mats[k].map.dispose(); mats[k].dispose(); }); if (sun.map) sun.map.dispose(); sun.dispose(); R.dispose(); if (!Q3.lost) R.forceContextLoss(); cv.remove(); $$('#board #quilt,#board .oppq').forEach(function (e) { e.style.transform = ''; }); R = scene = chalk = null; slots = {}; tape = {}; labels = {}; table = {}; tok = []; old = null; held = -1;
}
function guard3(f) { return function () { try { return f.apply(null, arguments); } catch (e) { console.error(e); gone3(); stop3(); if (G) render(); } }; }   // a fault in the picture never stops the game
new MutationObserver(guard3(prize3)).observe($('#rs'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
Q3.sync = guard3(function () { if (!G || !UI.started || !$('#start').hidden) return; start3(); sync(); }); Q3.touch = guard3(touch3); frame3 = guard3(frame3); Q3.off = stop3; Q3.stats = function () { return R ? { calls: R.info.render.calls, tris: R.info.render.triangles, ratio: R.getPixelRatio() } : {}; };
Q3.cellAt = function (ev) { var s = slots.me, r = board.getBoundingClientRect(), p = toTable(ev.clientX - r.left, ev.clientY - r.top, s.hq); finger = [(p[0] - s.x0) / s.sx, (p[2] - s.z0) / s.sz]; return [Math.floor(finger[0]), Math.floor(finger[1])]; };
new MutationObserver(function () { if (!$('#start').hidden) stop3(); }).observe($('#start'), { attributes: true, attributeFilter: ['hidden'] }); addEventListener('pagehide', stop3); addEventListener('pageshow', function (e) { if (e.persisted) Q3.sync(); });
if (window.GXL3) GXL3.run(function () { Q3.lost = 1; stop3(); if (G && UI.started) render(); }, function () { return !!(UI.busy || DR.on && DR.moved || Object.keys(loose).some(function (p) { return loose[p].to; })); });
if (G && UI.started) render();
})();
