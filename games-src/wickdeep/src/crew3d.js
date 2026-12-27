/* crew3d.js (window.WD3F): heroes, foes and things to break as standing figures for ?look=3d (crypt3d.js). A figure is the game's own picture of it (WD_DK),
   cut out along art/cuts3d.png, with a rim in the colour of its side (tokRim: hero's own, red foe, gold elite), on a wooden foot. A picture without a cut stands as a whole card with a round top.
   Labels (HP, number, conditions) stay flat on top: ui1.drawFig. Nothing here knows a rule. */
(function () { 'use strict';
var T = THREE, SMALL = innerWidth < 700, LIGHT = SMALL ? 1.5 : 1.3, LEAN = .36, PX = 320, CUTS = {}, SHEET = null, TEX = {}, FOOT = {}, BODY = {};
var CUTN = 'amazon cleric cloak dread elf gnawers hatmuncher heist hellmouse horde pharaoh poser primordial pyramid rattle stubby tentacles thief toads troll warrior wizard'.split(' ');
CUTN.forEach(function (n, i) { CUTS[n] = [i % 8 * 160, (i / 8 | 0) * 160]; });
function cutSheet(done) { var i = new Image(); i.onload = function () { var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = i.width; c.height = i.height; g.drawImage(i, 0, 0); var d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (var j = 0; j < a.length; j += 4) a[j + 3] = a[j]; g.putImageData(d, 0, 0); SHEET = c; done(); }; i.onerror = function () { done(); }; i.src = window.WD3_CUT; }
/* the cut picture with its rim, trimmed to what is there */
function cutOut(tile, tint, rim) {
  var key = tile + '|' + tint + '|' + rim; if (TEX[key]) return TEX[key]; var name = String(tile).replace('dk:', '').replace('!open', ''), im = DK[name]; if (!im || !im.complete || !im.naturalWidth) return null;
  var cv = function () { var c = document.createElement('canvas'); c.width = c.height = PX; return c; }, a = cv(), g = a.getContext('2d', { willReadFrequently: true }), m = CUTS[name], pad = 20, s = PX - pad * 2; g.imageSmoothingQuality = 'high'; g.drawImage(im, pad, pad, s, s); if (tint) { g.fillStyle = tint; g.fillRect(0, 0, PX, PX); } g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,244,220,.5)'; g.fillRect(0, 0, PX, PX);
  g.globalCompositeOperation = 'destination-in'; if (m && SHEET) g.drawImage(SHEET, m[0], m[1], 160, 160, pad, pad, s, s); else { g.beginPath(); g.arc(PX / 2, PX * .5, s * .42, Math.PI, 0); g.lineTo(PX / 2 + s * .42, PX - pad); g.lineTo(PX / 2 - s * .42, PX - pad); g.closePath(); g.fill(); }
  var d = g.getImageData(0, 0, PX, PX).data, x0 = PX, x1 = 0, y0 = PX, y1 = 0, x, y; for (y = 0; y < PX; y += 2) for (x = 0; x < PX; x += 2) if (d[(y * PX + x) * 4 + 3] > 130) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  var o = cv(), q = o.getContext('2d'), sil = function (col) { var c = cv(), z = c.getContext('2d'); z.drawImage(a, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, PX, PX); return c; }, r1 = sil('#1d1008'), r2 = sil(rim), i; (SMALL ? [[r1, 15], [r2, 12], [r1, 3]] : [[r1, 11], [r2, 8.5], [r1, 2.5]]).forEach(function (l) { for (i = 0; i < 20; i++) q.drawImage(l[0], Math.cos(i * Math.PI / 10) * l[1], Math.sin(i * Math.PI / 10) * l[1]); }); q.drawImage(a, 0, 0);
  x0 = Math.max(0, x0 - 16); x1 = Math.min(PX, x1 + 16); y0 = Math.max(0, y0 - 16); y1 = Math.min(PX, y1 + 8); var t = new T.CanvasTexture(o); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  var w = (x1 - x0) / PX, h = (y1 - y0) / PX, k = Math.min(1.58 / h, 1.62 / w), g3 = new T.BufferGeometry(), P = [], U = [], C = [], I = [], L = 4, W = w * k / 2, H = h * k; for (i = L; i >= 0; i--) { var b = P.length / 3, z = -i * .022, v = i ? .12 : 1; P.push(-W, 0, z, W, 0, z, W, H, z, -W, H, z); U.push(x0 / PX, 1 - y1 / PX, x1 / PX, 1 - y1 / PX, x1 / PX, 1 - y0 / PX, x0 / PX, 1 - y0 / PX); C.push(v, v, v, v, v, v, v, v, v, v, v, v); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  g3.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g3.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g3.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g3.setIndex(I); g3.computeVertexNormals(); return TEX[key] = { t: t, g: g3, h: H }; }
function footOf(sh, rim) { var key = sh + rim; if (FOOT[key]) return FOOT[key]; var n = sh === 'round' ? 22 : sh === 'square' ? 4 : 6, k = new WD3P.Heap(), r = sh === 'square' ? .66 : .56; k.place(0, 0, 0, sh === 'square' ? Math.PI / 4 : Math.PI / 6); k.C(r, r, .06, 0, 0, 0, '#5a3820', n).C(r, r * .94, .06, 0, .06, 0, rim, n); k.line = 0; k.C(r * .76, r * .76, .012, 0, .118, 0, '#3a2414', n); return FOOT[key] = k.geo(); }
function bodyOf(art) { return BODY[art] || (BODY[art] = WD3P.put(new WD3P.Heap(), art, {}).geo()); }

window.WD3F = function (K) {
  var crew = {}, down = [], solid = new T.MeshLambertMaterial({ vertexColors: true }), now = function () { return performance.now(); }, still3 = function () { return calm() || !ANIM; };
  function make(f) {
    var g = new T.Group(), rim = tokRim(f), art = f.kind === 'obj' && (THINGS[f.name] || 'boulder'), foot = new T.Mesh(footOf(tokShape(f), rim), solid), r = { g: g, key: kin3(f), hop: 0, side: 0, off: 0, big: f.kind === 'boss' ? 1.32 : SMALL ? 1.1 : 1 }; foot.receiveShadow = true; g.add(foot);
    if (art && WD3P.MODEL[art]) { r.up = new T.Mesh(bodyOf(art), solid); r.up.position.y = .1; r.solid = 1; r.up.castShadow = true; }
    else { var c = cutOut(figTile(f), figTint(f), rim); if (!c) { r.key = ''; c = { g: new T.PlaneGeometry(.01, .01), t: null }; } r.mat = new T.MeshBasicMaterial({ map: c.t, vertexColors: true, alphaTest: .35, transparent: true, side: T.DoubleSide }); r.up = new T.Mesh(c.g, r.mat); r.up.renderOrder = 3; r.up.castShadow = true; r.up.position.set(0, .1, .04); r.up.scale.y = 1 / Math.cos(K.ELEV - LEAN); r.up.rotation.x = -LEAN; }
    g.add(r.up); g.scale.setScalar(r.big); K.scene.add(g); return r; }
  function kin3(f) { return [f.kind, f.type || f.cls, f.elite, f.ours, f.tag, f.name].join(); }
  /* who stands in front of another in the next row steps aside a little, and the other the other way: every face stays free */
  function apart(list) { var l = list.filter(function (f) { return crew[f.id] && !f.dxy && !f.pos2; }).map(function (f) { return crew[f.id]; }); Object.keys(crew).forEach(function (id) { crew[id].side = 0; }); l.forEach(function (a) { var s = 0; l.forEach(function (b) { var dx = a.x - b.x, dz = Math.abs(a.z - b.z); if (dz > 1 && dz < 2 && Math.abs(dx) > .1 && Math.abs(dx) < 1.2) s += dx > 0 ? .2 : -.2; }); a.side = Math.max(-.24, Math.min(.24, s)); }); }
  function leave3(r) { K.scene.remove(r.g); if (r.mat) r.mat.dispose(); }
  return {
    /* list: the figures the board shows now; soft: a move is being played, so who leaves falls and who comes rises */
    sync: function (list, soft) { var seen = {}, t = now(), moved = false;
      list.forEach(function (f) { if (!f.pos || f.hp <= 0 && !soft || !E.seen(G, f.pos)) return; seen[f.id] = 1; var r = crew[f.id], p = K.spot(f); if (!r || r.key !== kin3(f)) { if (r) leave3(r); r = crew[f.id] = make(f); r.born = soft ? t : 0; moved = true; if (f.pos2) { var a = hexWorld(f.pos), b = hexWorld(f.pos2); r.g.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x); r.g.scale.x = 1.9; } }
        if (r.x !== p.x || r.z !== p.z) moved = true; r.walk = f.dxy ? 1 : 0; if (f.dxy && Math.abs(p.x - r.x) + Math.abs(p.z - r.z) > .001) r.hop += .5; r.x = p.x; r.y = p.y; r.z = p.z; r.flash = f.flash; r.hid = f.cond && f.cond.inv; });
      apart(list);
      Object.keys(crew).forEach(function (id) { if (seen[id]) return; var r = crew[id]; delete crew[id]; moved = true; if (soft) { r.fall = t; down.push(r); } else leave3(r); });
      return moved; },
    /* one step of the clock: true while something moves */
    step: function (t) { var busy = false; Object.keys(crew).forEach(function (id) { var r = crew[id]; if (r.off !== r.side) { r.off = still3() ? r.side : r.off + Math.max(-.03, Math.min(.03, r.side - r.off)); busy = true; } var x = r.x + r.off, z = r.z, y = r.y, s = r.big, q; r.up.rotation.z = r.walk ? Math.sin(r.hop) * .09 : 0;
        if (r.hit) { q = Math.max(0, (t - r.hit.t) / r.hit.ms); if (q >= 1) r.hit = null; else { busy = true; var w = r.hit.back ? Math.sin(q * Math.PI) * .22 : q < .3 ? -.12 * q / .3 : Math.sin((q - .3) / .7 * Math.PI) * .62; x += r.hit.x * w; z += r.hit.z * w; if (!r.solid) r.up.rotation.x = -LEAN + (r.hit.back ? -.3 : .16) * Math.sin(q * Math.PI); if (r.hit.back) r.up.rotation.z = Math.sin(q * 18) * .1 * (1 - q); } } else if (!r.solid) r.up.rotation.x = -LEAN;
        if (r.born) { q = (t - r.born) / 320; if (q >= 1) r.born = 0; else { busy = true; s *= .25 + .75 * (1 - Math.pow(1 - q, 3)); } } r.g.position.set(x, y, z); if (r.g.scale.y !== s) { r.g.scale.y = r.g.scale.z = s; if (r.g.scale.x !== 1.9) r.g.scale.x = s; }
        if (r.mat) { r.mat.color.setScalar(r.flash ? 2.8 : LIGHT); r.mat.opacity = r.hid ? .6 : 1; r.mat.alphaTest = r.hid ? .2 : .35; } });
      down = down.filter(function (r) { var q = (t - r.fall) / 1000; if (q >= 1) { leave3(r); return false; } busy = true; var a = Math.min(1, q / .36); a = a * a * (1 + .1 * Math.sin(q * 14) * (1 - q)); r.g.rotation.z = -(r.way || 1) * a * 1.42; r.g.position.set(r.x - (r.way || 1) * a * .5, r.y + a * .3, r.z); if (r.mat) r.mat.color.setScalar(LIGHT * (1 - a * .45)); if (q > .7) r.g.scale.setScalar(Math.max(.01, r.big * (1 - (q - .7) / .3))); return true; });
      return busy; },
    strike: function (a, t) { var A = crew[a], B = crew[t], n = now(); if (!B) return; var dx = A && A !== B ? B.x - A.x : 0, dz = A && A !== B ? B.z - A.z : 0, l = Math.hypot(dx, dz) || 1; if (A && A !== B) A.hit = { t: n, ms: 420, x: dx / l, z: dz / l }; if (dx) B.way = dx > 0 ? 1 : -1; B.hit = { t: n + 90, ms: 380, x: dx / l, z: dz / l, back: 1 }; },
    aside: function (id) { return crew[id] ? crew[id].side : 0; },
    lamps: function () { return Object.keys(crew).filter(function (id) { return !crew[id].solid && (E.fig(G, id) || {}).kind === 'hero'; }).map(function (id) { return crew[id]; }); },
    clear: function () { Object.keys(crew).forEach(function (id) { leave3(crew[id]); }); crew = {}; down.forEach(leave3); down = []; },
    free: function () { this.clear(); [TEX, FOOT, BODY].forEach(function (o) { Object.keys(o).forEach(function (k) { if (o[k].t) o[k].t.dispose(); (o[k].g || o[k]).dispose(); delete o[k]; }); }); },
    count: function () { return Object.keys(crew).length; }
  };
};
window.WD3F.load = cutSheet;
})();
