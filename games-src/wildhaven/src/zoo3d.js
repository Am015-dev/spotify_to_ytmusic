/* Wildhaven in 3D, part 2: the zoo map as a model (the normal look, loaded by look3d.js). Drawing only: it reads the state, the plan and the drawn map that
   table.js hands over in mapInto(), and never writes a rule. The drawn map stays where it is, unseen, stretched to the same view: every tap, lesson
   ring and tooltip goes the way it always went. The camera is straight and still: no perspective, no flights; a space is where it is.
   WH3.tall(h) = the height the model needs for a map of height h; WH3.show(...) = draw this board now. Placing a building: place3d.js. */
(function (W3) { 'use strict'; if (window.GXL3 && !GXL3.may()) return;
  var T = W3.T, S = .8, C = .6, HEAD = 10, FOOT = 5, HR = 23, HH = HR * Math.sqrt(3), root = document.getElementById('wht') || document.body;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = null, scene, cam, sun, box = null, cv = null, over = null, now = 0, cur = null, frames = 0, slowN = 0, slow = false, raf = 0, shade = true, dead = false, seen = {}, live = null, asks = [], still = {}, beat = 0;
  var MEAD = [['#b4dc88', '#8fc266'], ['#f6cf8c', '#e0ad5c'], ['#d9c8ec', '#b49cd3'], ['#b0e0d4', '#7cc0b0']];
  var mats = {}, statics = {}, houses = {}, bills = null, crowd = null, glow = null, spot = null, cab = null, ghost3 = null, view3 = { x: 0, z: 0, w: 1, h: 1, k: 1 };

  // ---- the light and the paints: three flat steps, the shadow a soft plum, as in the drawings
  function paints(mats) {
    var n = 64, d = new Uint8Array(n * 4), i, q, v, st = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (i = 0; i < n; i++) { q = i / (n - 1) * 2 - 1; v = Math.round(255 * (.5 * st(.02, .16, q) + .5 * st(.52, .64, q))); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    var ramp = new T.DataTexture(d, n, 1); ramp.minFilter = ramp.magFilter = T.LinearFilter; ramp.needsUpdate = true;
    var toon = function (o) { return new T.MeshToonMaterial(Object.assign({ vertexColors: true, gradientMap: ramp, side: T.DoubleSide }, o || {})); };
    mats.clay = toon(); mats.glass = toon({ transparent: true, opacity: .34, depthWrite: false });
    mats.yes = toon({ transparent: true, opacity: .95, color: '#e2ffd8' }); mats.no = toon({ transparent: true, opacity: .8, color: '#ff8f80' });
    mats.glow = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide });
    mats.spot = mats.glow.clone(); mats.foot = new T.MeshBasicMaterial({ color: '#4b2450', transparent: true, opacity: .2, depthWrite: false });
    mats.ramp = ramp; return mats;
  }
  function start3() {
    cv = document.createElement('canvas'); cv.className = 'wh3-cv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (window.GXL3) GXL3.lost(); dead = true; leave(); if (window.WHP && WHP.game()) WHP.render(); });
    scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 2000);
    sun = new T.DirectionalLight(new T.Color(.31, .35, .26), Math.PI); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0012; sun.shadow.normalBias = .5; sun.shadow.radius = 3; scene.add(sun, sun.target);
    scene.add(new T.HemisphereLight(new T.Color(.7, .66, .75), new T.Color(.54, .47, .58), Math.PI));
    paints(mats); bills = boards3(); crowd = people3(); over = document.createElement('div'); over.className = 'wh3-over'; over.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:3';
    if (!document.getElementById('wh3-css')) { var st = document.createElement('style'); st.id = 'wh3-css'; st.textContent = '.wh3-on .wht-board>svg,.wh3-on .wht-rmap>svg{opacity:0}.wh3-on>.wht-board,.wh3-on>.wht-rmap{z-index:2}.wh3-walks .wht-walker{opacity:0!important}.wh3-over .wht-tok{position:absolute;pointer-events:auto;white-space:nowrap;box-shadow:0 3px 8px rgba(75,36,80,.35)!important;border:2px solid #fffaf0!important;outline:0!important;animation:none!important;min-width:0!important;min-height:44px!important;height:44px!important;touch-action:manipulation}.wh3-over .wht-prim{background:#358241!important;color:#fffaf0!important;font-size:var(--t2)!important;font-weight:800!important;border-radius:12px!important;padding:0 11px!important}.wh3-over .wht-second{background:#fdf0dc!important;color:#4a3540!important;font-size:var(--t2)!important;font-weight:700!important;border-radius:12px!important;padding:0 9px!important;display:grid;place-content:center;line-height:1.05}.wh3-over .wht-second small{font-size:var(--t1)!important;color:#4a3540!important}.wht-ph .wh3-over .wht-tok{font-size:var(--t1)!important}.wh3-tag{position:absolute;transform:translate(-50%,-50%);padding:6px 12px;border-radius:12px;background:#b3372a;color:#fffaf0;font-weight:800;font-size:var(--t2);white-space:nowrap;box-shadow:0 3px 8px rgba(75,36,80,.35);border:2px solid #fffaf0}.wh3-tag svg{display:inline-block!important;width:16px;height:16px;vertical-align:-2px;margin-right:6px}.wh3-puts{touch-action:none;cursor:grab}.wh3-seat{position:relative}.wh3-still{position:absolute;inset:0;width:100%;height:100%;opacity:0}.wh3-still.wh3-ok{opacity:1}.wh3-seat:has(.wh3-ok)>svg{opacity:0}.wh3-end canvas{display:block;margin:0 auto}#wh-final.wh3-ends{gap:36px}.wh3-endw{flex:none;padding:14px 18px;border-radius:26px;background:#fffaf0;border:4px solid #f7c23c;box-shadow:0 16px 50px rgba(110,70,80,.23)}.wh3-end:not(.wh3-endw){margin:0 -10px 2px}@media(max-width:1023px){.wh3-ends .wh-fk{display:none}.wh3-ends .wh-rhl{display:none!important}  .wh3-ends .wh-rtitle{font-size:var(--t3)!important}.wh3-ends .wh-fstory{margin:0 0 6px!important}}'; document.head.appendChild(st); }
    raf = requestAnimationFrame(turn3);
  }
  function leave() {   // everything goes when the table goes
    cancelAnimationFrame(raf); raf = 0; if (!R) return; Object.keys(statics).forEach(function (k) { statics[k].geometry.dispose(); }); Object.keys(houses).forEach(function (k) { scrap(houses[k].g); });
    [glow, spot, cab].forEach(function (m) { if (m) m.geometry.dispose(); }); if (ghost3) scrap(ghost3); bills.off(); crowd.off(); Object.keys(mats).forEach(function (k) { mats[k].dispose(); });
    sun.dispose(); var r = R; R = null; r.dispose(); if (!dead) r.forceContextLoss(); if (cv.parentNode) cv.parentNode.classList.remove('wh3-on', 'wh3-walks', 'wh3-puts'); cv.remove(); over.remove(); statics = {}; houses = {}; seen = {}; mats = {}; glow = spot = cab = ghost3 = box = cur = live = null; asks = []; still = {}; [].forEach.call(document.querySelectorAll('.wh3-seat'), function (m) { m.classList.remove('wh3-seat'); var c = m.querySelector('canvas'); if (c) c.remove(); });
  }
  function scrap(g) { g.traverse(function (m) { if (m.geometry) m.geometry.dispose(); }); if (g.parent) g.parent.remove(g); }
  function solid3(c, mat, cast) { var m = new T.Mesh(c.geo(), mat || mats.clay); m.castShadow = cast !== false; m.receiveShadow = true; return m; }

  // ---- the land of one map: the board with its hedge and gate, the water, the rock, the grass plots with paths between them
  function land3(I, seat, cells, fr) {
    var c = new W3.Clay(), rings = W3.rings, cs = W3.hexes(I, cells), at = {}, grp = function (re) { var left = cells.filter(function (k) { return re.test(I.cells[k].t); }), out = []; while (left.length) { var g = [], st = [left.pop()]; while (st.length) { var x = st.pop(); g.push(x); I.nb[x].forEach(function (n) { var j = left.indexOf(n); if (j >= 0) { left.splice(j, 1); st.push(n); } }); } out.push(g); } return out; };
    cs.forEach(function (q) { at[q.k] = q; }); var rnd = W3.rand(seat * 31 + I.id.charCodeAt(0)), X0 = fr[0], Z0 = fr[1], X1 = X0 + fr[2], Z1 = Z0 + fr[3], holes = [], isles = [], cu = 9;
    var rect = [[X0 + cu, Z0], [X1 - cu, Z0], [X1, Z0 + cu], [X1, Z1 - cu], [X1 - cu, Z1], [X0 + cu, Z1], [X0, Z1 - cu], [X0, Z0 + cu]];
    grp(/[WO]/).forEach(function (g) { rings(g.map(function (k) { return at[k]; })).forEach(function (r) { if (W3.area(r) > 0) holes.push(W3.inset(r, 1.4)); else isles.push(W3.inset(r, 1.4).reverse()); }); });
    c.slab(rect, -7, 0, '#fbe6bd', '#e6c08c', 0, holes);
    isles.forEach(function (r) { c.slab(r, -7, 0, '#fbe6bd', '#e6c08c', 0); });
    holes.forEach(function (h) { c.slab(h, -6, -2.4, '#86cbe8', '#86cbe8'); c.ribbon(h, 2.2, -2.3, '#b7e4f3'); });
    grp(/[RTK]/).forEach(function (g) { var rs = rings(g.map(function (k) { return at[k]; })); if (rs.length > 1) g.forEach(function (k) { c.slab(W3.inset(rings([at[k]])[0], .2), -.5, 2, '#d9d0d0', '#b9adb4', .5); }); else c.slab(W3.inset(rs[0], 1.6), -.5, 2, '#d9d0d0', '#b9adb4', .7); });
    var gr = MEAD[seat] || MEAD[0], fl = ['#fffaf0', '#f7a8bc', '#f7d25c'];
    cs.forEach(function (q) { var t = I.cells[q.k].t, i, a, d;
      if (/[.\d]/.test(t)) { c.slab(W3.inset(rings([q])[0], 1.7), -.5, 1.9, W3.tone(gr[0], (rnd() - .5) * .07), gr[1], .7); for (i = 0; i < 4; i++) { a = i * 1.57 + rnd() * 1.2; d = 13 + rnd() * 3; if (i < 3) c.tuft(q.x + Math.cos(a) * d, 1.9, q.z + Math.sin(a) * d * .9, gr[1]); else c.flower(q.x + Math.cos(a) * d, 1.9, q.z + Math.sin(a) * d * .9, fl[(q.x + i) % 3 | 0]); } }
      else if (t === 'W') [[-7, -5], [6, 6]].forEach(function (w) { [[-6.4, 0], [-3.2, -2], [0, 0], [3.2, 2], [6.4, 0]].reduce(function (u, v) { c.quad([q.x + w[0] + u[0], -2.2, q.z + w[1] + u[1] - .9], [q.x + w[0] + v[0], -2.2, q.z + w[1] + v[1] - .9], [q.x + w[0] + v[0], -2.2, q.z + w[1] + v[1] + .9], [q.x + w[0] + u[0], -2.2, q.z + w[1] + u[1] + .9], '#f2fbfe'); return v; }); });
      else if (t === 'R') { a = rnd() * 6; c.stone(q.x - 5, 3, q.z - 3, 11, 11 + rnd() * 3, '#a99ca6', a).stone(q.x + 8, 2.4, q.z + 1, 9, 8 + rnd() * 3, '#c4b9c0', a + 2).stone(q.x - 3, 2, q.z + 9, 5.5, 4, '#d6ccd2', a + 4); if (rnd() < .45) c.pine(q.x + 12, 2, q.z - 9, .62); }
      else if (t === 'T') { c.stone(q.x - 9, 2, q.z + 6, 6, 5, '#c4b9c0', 1); [-1, 1].forEach(function (u) { [-1, 1].forEach(function (v) { c.beam([q.x + u * 6, 2, q.z + v * 5], [q.x + u * 4, 21, q.z + v * 3.4], .8, '#8a6244'); }); }); c.box(q.x, 19, q.z, 13, 6.4, 10, '#edd19c').cyl(q.x, 26.5, q.z, 9.6, 7, '#d46a54', 0, 4); [-4, 0, 4].forEach(function (u) { c.box(q.x + u, 21, q.z + 5, 1.6, 3.6, .5, '#6b5468'); }); }
      else if (t === 'K') { c.house(q.x, 2, q.z, 23, 11, 13, '#f3e3bd', '#65a95e', 7, 6).cyl(q.x - 5, 6.4, q.z + 6.4, 2.6, .1, '#fff', 1, 10).ball(q.x - 5, 7.4, q.z + 6.6, 2.8, '#fffaf0', 2.8, .5); }
      else if (t === 'O') { [-9, 9].forEach(function (u) { c.box(q.x + u, -2, q.z, 2.4, 14, 2.4, '#8a6244'); }); c.beam([q.x - 10, 12, q.z], [q.x, 17, q.z], 1.2, '#8a6244').beam([q.x, 17, q.z], [q.x + 10, 12, q.z], 1.2, '#8a6244').box(q.x - 6, -1, q.z + 2.6, 6, 9, .8, '#e7c183', .5).box(q.x + 6, -1, q.z + 2.6, 6, 9, .8, '#e7c183', -.5); }
      else if (t === 'H') { c.slab(W3.inset(rings([q])[0], 2), -.5, 1.6, '#fbeccb', '#e6c08c', .5).box(q.x - 4, 1.6, q.z, 2.6, 23, 2.6, '#6b5468').beam([q.x - 4, 23, q.z], [q.x + 12, 20, q.z + 2], 1, '#6b5468').beam([q.x + 11, 20, q.z + 2], [q.x + 11, 12, q.z + 2], .3, '#6b5468').box(q.x + 11, 5, q.z + 2, 7, 7, 7, '#dca25b', .3).box(q.x - 12, 1.6, q.z + 6, 6, 5, 6, '#dca25b', .2); }
      else if (t === 'I') { c.slab(W3.inset(rings([q])[0], 2), -.5, 1.6, '#fbeccb', '#e6c08c', .5).house(q.x, 1.6, q.z, 21, 11, 13, '#dfe7ec', '#8a78c4', 7, 0).ball(q.x, 15.5, q.z + 6.6, 1.8, '#5b4a6e', 1.8, .6); [-7, -2.4, 2.4, 7].forEach(function (u) { c.box(q.x + u, 1.6, q.z + 6.8, 1.4, 10, 1.2, '#fffaf0'); }); } });
    // the hedge with the gate at the front, small trees at its corners
    var hw = 4, gx = (X0 + X1) / 2, gw = 22, gy = Z1 - 3, hedge = function (x, z, w, d) { c.box(x, 0, z, w, 4.4, d, '#7cb65c'); };
    hedge(gx, Z0 + hw / 2 + .5, X1 - X0 - 16, hw); hedge(X0 + hw / 2 + .5, (Z0 + Z1) / 2, hw, Z1 - Z0 - 16); hedge(X1 - hw / 2 - .5, (Z0 + Z1) / 2, hw, Z1 - Z0 - 16);
    var side = (X1 - X0 - 16) / 2 - gw - 1; [-1, 1].forEach(function (u) { hedge(gx + u * (gw + 1 + side / 2), gy, side, hw); });
    for (var a1 = X0 + 9; a1 <= X1 - 8; a1 += 13) { c.bush(a1, 2, Z0 + 2.5, 3.4, '#6fa552'); if (Math.abs(a1 - gx) > gw + 4) c.bush(a1, 2, gy, 3.2, '#6fa552'); }
    for (var b1 = Z0 + 16; b1 <= Z1 - 12; b1 += 13) { c.bush(X0 + 2.5, 2, b1, 3.2, '#6fa552'); c.bush(X1 - 2.5, 2, b1, 3.2, '#6fa552'); }
    c.box(gx, .1, gy - 3, 30, .3, 14, '#fff3da'); [-1, 1].forEach(function (u) { var px = gx + u * 18; c.box(px, 0, gy, 6, 13, 5, '#f3dcb0').box(px, 13, gy, 8, 1.8, 7, '#e2684c').cyl(px, 14.8, gy, 4.2, 4, '#5f9f6a', 0, 4); });
    [[-17, 13], [-9, 17], [0, 18.4], [9, 17], [17, 13]].reduce(function (p, q) { c.beam([gx + p[0], p[1], gy], [gx + q[0], q[1], gy], 1.3, '#b98558', 7); return q; }); c.ball(gx, 17.6, gy + .6, 5, '#fffaf0', 5, 1.4).ball(gx, 16.6, gy + 1.6, 2, '#b98558', 1.6, .8, 7); [-2.6, 0, 2.6].forEach(function (u) { c.ball(gx + u, 19.6 - Math.abs(u) * .3, gy + 1.7, .85, '#b98558', 1, .6, 6); });
    (I.m.zones ? Object.keys(WH_PLOTS.zones(I.id)) : []).forEach(function (z) { var zc = WH_PLOTS.zones(I.id)[z].filter(function (k) { return at[k]; }); if (zc.length) rings(W3.hexes(I, zc)).forEach(function (r) { c.ribbon(W3.inset(r, -.6), 1.8, 2.7, { afr: '#f0a43c', ame: '#d8604c', asi: '#c98bd0', aus: '#3f9fb0', eur: '#5b7fd0', 1: '#d8604c', 2: '#5b7fd0', 3: '#c98bd0', 4: '#f0a43c' }[z] || '#f0a43c'); }); });
    var m = solid3(c); m.name = 'land'; return m;
  }

  // ---- drawn figures standing up: one picture sheet, one mesh for all animals and signs
  function boards3() {
    var N = 2048, U = 256, sheet = document.createElement('canvas'); sheet.width = sheet.height = N; var g = sheet.getContext('2d'), tex = new T.CanvasTexture(sheet); tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.anisotropy = 4; tex.premultiplyAlpha = false;
    var pics = {}, wait = 0, slot = {}, nb = 0, ns = 0, gen = 0, list = [], MAX = 160, pos = new Float32Array(MAX * 12), uv = new Float32Array(MAX * 8), ix = [], i;
    for (i = 0; i < MAX; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(ix);
    var mat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .3, side: T.DoubleSide }), mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.castShadow = true;
    mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tex, alphaTest: .4, side: T.DoubleSide }); mesh.customDepthMaterial.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if (vMapUv.y < .25) discard;'); }; scene.add(mesh);   // the printed signs (lower quarter of the sheet) throw no shadow
    function slotOf3(key, small) {
      if (slot[key]) return slot[key]; if (small ? ns >= 32 : nb >= 48) { slot = {}; nb = ns = 0; gen++; g.clearRect(0, 0, N, N); }   // full: the sheet starts again with what stands on the board now
      var n = small ? ns++ : nb++, u = small ? 128 : U, s = small ? { x: n % 16 * u, y: 1536 + (n >> 4) * u } : { x: n % 8 * u, y: (n >> 3) * u }; s.u = u; s.a = 1; return (slot[key] = s);
    }
    function paint3(key, url, small, w, h) {   // w x h = the shape of the drawing
      var had = slot[key], s = slotOf3(key, small); if (had) return s; var my = gen, im = pics[url], neu = !im, p = 4, k = Math.min((s.u - 2 * p) / w, (s.u - 2 * p) / h); s.w = w * k; s.h = h * k;
      var lay = function () { if (my !== gen || !R) return; g.clearRect(s.x, s.y, s.u, s.u); g.drawImage(im, s.x + p, s.y + p, s.w, s.h); tex.needsUpdate = true; shade = true; };
      if (neu) { im = pics[url] = new Image(); wait++; im.onerror = function () { wait--; }; im.addEventListener('load', function () { wait--; }); im.src = url; } if (im.complete && im.naturalWidth) lay(); else im.addEventListener('load', lay); return s;
    }
    return { mesh: mesh, paint: paint3, get wait() { return wait; }, get full() { return nb > 40; }, reset: function () { slot = {}; nb = ns = 0; gen++; g.clearRect(0, 0, N, N); },
      set: function (l) { list = l.slice(0, MAX); this.lay(); },
      lay: function () {   // from the back to the front, so soft edges lie right
        list.forEach(function (b) { b.Z = b.pz == null ? b.z : b.pz; }); list.sort(function (a, b) { return a.Z - b.Z; });
        list.forEach(function (b, n) { var s = b.s, px = b.px == null ? b.x : b.px, y = b.y + (b.up || 0), h = b.h / C * (b.q || 1), w = b.w / 2 * (2 - (b.q || 1)), j = n * 12, f = b.flip ? -1 : 1, e = n * 8, z = b.Z;
          pos[j] = px - w; pos[j + 1] = y; pos[j + 2] = z; pos[j + 3] = px + w; pos[j + 4] = y; pos[j + 5] = z; pos[j + 6] = px + w; pos[j + 7] = y + h; pos[j + 8] = z; pos[j + 9] = px - w; pos[j + 10] = y + h; pos[j + 11] = z;
          var u0 = (s.x + 4) / N, u1 = (s.x + 4 + s.w) / N, v1 = 1 - (s.y + 4) / N, v0 = 1 - (s.y + 4 + s.h) / N; if (f < 0) { var t = u0; u0 = u1; u1 = t; } uv[e] = u0; uv[e + 1] = v0; uv[e + 2] = u1; uv[e + 3] = v0; uv[e + 4] = u1; uv[e + 5] = v1; uv[e + 6] = u0; uv[e + 7] = v1; });
        geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; geo.setDrawRange(0, list.length * 6); },
      get list() { return list; }, off: function () { geo.dispose(); mat.dispose(); mesh.customDepthMaterial.dispose(); tex.dispose(); } };
  }
  function animal3(id, x, y, z, half, top, flip) {   // one drawn animal, half = half its width at most, top = its height at most
    var stem = /^a/.test(id) ? 'c-' + id.replace(/^a|w$/g, '') : id, bx = WH_WORLD.box(stem.slice(2)) || [0, 0, 100, 100], url = WHART.url(stem); if (!url) return null;
    top = Math.min(top, (z - view3.top) * S + HEAD - 3 + y * C); var k = Math.min(half * 2 / bx[2], top / bx[3]), s = bills.paint(stem, url, false, bx[2] + 6, bx[3] + 6); return { s: s, x: x, y: y, z: z, w: (bx[2] + 6) * k, h: (bx[3] + 6) * k, flip: flip, live: 1, id: id };
  }
  function sign3(e) {   // a printed mark of the flat map (bonus, lock, zone sign, cave ...) as it is drawn there, standing upright
    var c = e.getAttribute('data-up').split(',').map(Number), n = e.cloneNode(true); [].forEach.call(n.querySelectorAll('title'), function (t) { t.remove(); }); var zone = e.classList.contains('wh-zsign'), r = zone ? 25 : 19.5, key = '';
    n.removeAttribute('data-up'); n.removeAttribute('transform'); [].forEach.call(n.querySelectorAll('image'), function (im) { key += im.getAttribute('href'); });
    var tx = [].map.call(n.querySelectorAll('text'), function (t) { t.setAttribute('font-family', 'Arial Rounded MT Bold,Nunito,Helvetica,Arial,sans-serif'); return t.textContent; }).join(), svg = new XMLSerializer().serializeToString(n);
    key = e.getAttribute('class') + '|' + tx + '|' + key + (svg.match(/#[0-9a-f]{3,6}/g) || []).join('') + svg.replace(/-?\d+(\.\d+)?/g, '').length;
    var put = function (s) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [c[0] - r, c[1] - r, 2 * r, 2 * r].join(' ') + '" width="256" height="256">' + s + '</svg>'); }, imgs = n.querySelectorAll('image'), s;
    if (imgs.length) { [].forEach.call(imgs, function (im) { var u = im.getAttribute('href'); Object.keys(WH_DATA.zoos ? { afr: 1, ame: 1, asi: 1, aus: 1, eur: 1 } : {}).forEach(function (z) { if (WHART.icon(z) === u) im.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(WH_WORLD.svg({ afr: 'ui-cont-africa', ame: 'ui-cont-americas', asi: 'ui-cont-asia', aus: 'ui-cont-australia', eur: 'ui-cont-europe' }[z]))); }); }); svg = new XMLSerializer().serializeToString(n); }
    s = bills.paint(key, put(svg), true, 100, 100); return { s: s, x: c[0], y: 1.9, z: c[1] + (r - 3) / S, w: 2 * r, h: 2 * r };
  }

  // ---- visitors: small pale peg dolls that stroll only between the buildings, never on open land or beside a sign: life, not pieces
  function people3() {
    var MAX = 14, prof = [[2.9, 0], [3.3, 1], [3.1, 3.4], [1.9, 7.6], [0, 7.8]].map(function (p) { return new T.Vector2(p[0], p[1]); }), geos = [new T.LatheGeometry(prof, 9), new T.SphereGeometry(2.6, 9, 7), new T.SphereGeometry(2.85, 9, 5, 0, 7, 0, 1.45), new T.CircleGeometry(3.8, 10)], col = new T.Color();
    var mk = function (g, m) { if (g.attributes.color == null) { var w = new Float32Array(g.attributes.position.count * 3).fill(1); g.setAttribute('color', new T.BufferAttribute(w, 3)); } var k = new T.InstancedMesh(g, m, MAX); k.count = 0; k.frustumCulled = false; k.castShadow = false; k.receiveShadow = true; scene.add(k); return k; };
    geos[1].translate(0, 9.6, 0); geos[2].rotateX(-.35); geos[2].translate(0, 9.9, -.1); geos[3].rotateX(-Math.PI / 2); geos[3].translate(.8, .3, .4); var ms = [mk(geos[0], mats.clay), mk(geos[1], mats.clay), mk(geos[2], mats.clay), mk(geos[3], mats.foot)];
    var SH = ['#4a90c2', '#ee7a9c', '#f2a63c', '#5fae7c', '#8a78c4', '#e2684c', '#38a09a', '#f7c23c'], SK = ['#f3c9a5', '#e3ab80', '#c98f68', '#a8714c'], HA = ['#54382c', '#8a5a3a', '#c9693a', '#3a2a2a', '#e0a03c', '#d9d3d8'], who = [], net = {}, keys = [], home = '', mt = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(), up = new T.Vector3(0, 1, 0), rnd = W3.rand(5);
    for (var i = 0; i < MAX; i++) { var pale = function (c, k) { return W3.tone('#fff0d6', 0).lerp(col.set(c), k); }; ms[0].setColorAt(i, pale(SH[(i * 5 + (i >> 3)) % 8], .42)); ms[1].setColorAt(i, pale(SK[i * 7 % 4], .9)); ms[2].setColorAt(i, pale(HA[i * 5 % 6], .72)); }
    function step3(p) {   // the next corner: onwards, turning back only at a dead end; now and then a stop to look
      var from = p.b, n = net[from]; if (!n || !n.to.length) { from = p.b = home; n = net[home]; if (!n) return; } var o = n.to.filter(function (k) { return k !== p.a; }); if (!o.length) o = n.to; p.a = from; p.b = o[rnd() * o.length | 0]; p.t = 0; p.wait = n.look && rnd() < .3 ? 2 + rnd() * 4 : 0; if (p.wait) p.dir = Math.atan2(n.look[0] - n.x, n.look[1] - n.z); }
    return {
      paths: function (I, cells, owner, busy, gate, signs) {   // corners of the spaces, joined along every edge that has a path
        net = {}; var key = function (x, z) { return Math.round(x / 2 + .13) + '/' + Math.round(z / 2 + .13); }, ed = {};
        W3.hexes(I, cells).forEach(function (c) { for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, b = a + Math.PI / 3, p = [c.x + HR * Math.cos(a), c.z + HR * Math.sin(a)], q = [c.x + HR * Math.cos(b), c.z + HR * Math.sin(b)], ka = key(p[0], p[1]), kb = key(q[0], q[1]), id = ka < kb ? ka + '|' + kb : kb + '|' + ka; [[ka, p], [kb, q]].forEach(function (w) { if (!net[w[0]]) net[w[0]] = { x: w[1][0], z: w[1][1], to: [] }; if (busy[c.k]) net[w[0]].look = [c.x, c.z]; }); (ed[id] = ed[id] || []).push(c); } });
        Object.keys(ed).forEach(function (id) { var s = ed[id], w = id.split('|'), dry = s.some(function (c) { return owner[c.k] != null; }) && !s.some(function (c) { return signs[c.k]; }); if (!dry || (s.length === 2 && owner[s[0].k] != null && owner[s[0].k] === owner[s[1].k])) return; net[w[0]].to.push(w[1]); net[w[1]].to.push(w[0]); });
        keys = Object.keys(net).filter(function (k) { return net[k].to.length; }).sort(); home = keys.slice().sort(function (a, b) { return Math.hypot(net[a].x - gate[0], net[a].z - gate[1]) - Math.hypot(net[b].x - gate[0], net[b].z - gate[1]); })[0]; net.gate = { x: gate[0], z: gate[1], to: [home] };
        if (!keys.length) { who = []; return; } who.forEach(function (p) { if (!net[p.a] || !net[p.b] || net[p.a].to.indexOf(p.b) < 0) { p.a = keys[rnd() * keys.length | 0]; p.b = net[p.a].to[0]; p.t = rnd(); } }); },
      crowd: function (n, fresh) { n = keys.length ? Math.min(MAX, n) : 0; if (fresh) who = []; while (who.length > n) who.pop(); while (who.length < n) { var p = { v: 5.4 + rnd() * 3, wait: 0, t: rnd(), k: who.length % 5 === 4 ? .62 : .84, side: rnd() - .5 }; p.a = keys[rnd() * keys.length | 0]; p.b = net[p.a].to[0]; who.push(p); } this.go(0); },
      go: function (dt) {
        who.forEach(function (p, i) { var a = net[p.a], b = net[p.b]; if (!a || !b) { step3(p); a = net[p.a]; b = net[p.b]; if (!a || !b) return; }
          if (p.wait > 0) p.wait -= dt; else { p.t += p.v * dt / Math.max(4, Math.hypot(b.x - a.x, b.z - a.z)); if (p.t >= 1) { step3(p); a = net[p.a]; b = net[p.b]; } }
          var t = Math.max(0, Math.min(1, p.t)), dir = Math.atan2(b.x - a.x, b.z - a.z), hop = p.wait > 0 || calm ? 0 : Math.abs(Math.sin(now * 7 + i)) * .7, d; if (p.dir == null) p.dir = dir; if (!(p.wait > 0)) { d = Math.atan2(Math.sin(dir - p.dir), Math.cos(dir - p.dir)); p.dir += d * Math.min(1, dt * 6); }
          q.setFromAxisAngle(up, p.dir); one.setScalar(p.k); v.set(a.x + (b.x - a.x) * t + p.side * 2, hop + .2, a.z + (b.z - a.z) * t); mt.compose(v, q, one); ms[0].setMatrixAt(i, mt); ms[1].setMatrixAt(i, mt); ms[2].setMatrixAt(i, mt); v.y = .1; mt.compose(v, q.identity(), one); ms[3].setMatrixAt(i, mt); });
        ms.forEach(function (m) { m.count = who.length; m.instanceMatrix.needsUpdate = true; }); },
      get n() { return who.length; }, hide: function (h) { ms.forEach(function (m) { m.visible = !h; }); }, off: function () { ms.forEach(function (m) { m.geometry.dispose(); m.dispose(); }); } };
  }

  // ---- one board: what changed is built anew, the rest stays
  function rings4(I, sets, y, w, edge, fill) { var c = new W3.Clay(); sets.forEach(function (cells) { W3.rings(W3.hexes(I, cells)).forEach(function (r) { var o = W3.inset(r, .7); if (fill) c.slab(W3.inset(o, w), y - .02, y - .01, fill, fill); c.ribbon(o, w, y, edge); }); }); return c; }
  function show(host, svg, G, seat, P) {
    var center = host.closest('.wht-center'); if (dead || !center || !host.parentNode) return;   // only the board in the middle of the table is a model; thumbnails and the laptop's other zoo stay flat
    if (!R) start3(); var bx = host.parentNode, p = G.pl[seat], I = WH.MAP.info(p.map); if (box !== bx) { if (box) box.classList.remove('wh3-on', 'wh3-walks', 'wh3-puts'); box = bx; }
    if (cv.parentNode !== bx) { bx.insertBefore(cv, bx.firstChild); } bx.appendChild(over); over.textContent = ''; bx.classList.add('wh3-on');
    // the view: the whole board, straight; the drawn map is stretched to exactly the same view
    var vb = svg.getAttribute('viewBox').split(' ').map(Number), bw = bx.clientWidth || 1, bh = bx.clientHeight || 1, hs = tall3(vb[3]), sideR = innerWidth >= 1024 && bx.querySelector('.whm-edge') ? 300 : 0, k = Math.min((bw - sideR) / vb[2], bh / hs), w = bw / k, h = bh / k, x0 = vb[0] + vb[2] / 2 - w / 2, z0 = vb[1] - (HEAD + (h - hs) / 2) / S;
    svg.setAttribute('viewBox', [x0, z0, w, h / S].map(function (v) { return v.toFixed(2); }).join(' ')); svg.setAttribute('preserveAspectRatio', 'none');
    live = { host: host, svg: svg, G: G, seat: seat, P: P, vb: vb, bw: bw, bh: bh, x0: x0, z0: z0, w: w, h: h, k: k }; aim3(live);
    var q = Math.min(2, devicePixelRatio || 1), choose = !!(P && P.hex && Object.keys(P.hex).length); if (slow && !choose && !W3.pin) q = Math.min(q, 1.5); if (R.getPixelRatio() !== q) R.setPixelRatio(q); if (cv.width !== Math.floor(bw * q) || cv.height !== Math.floor(bh * q)) R.setSize(bw, bh, false);
    build3(live, true); if (W3.place) W3.place(cur); shade = true; draw3(0); others3(G);
  }
  function aim3(o) {
    var vb = o.vb, x0 = o.x0, z0 = o.z0, w = o.w, h = o.h, k = o.k, seat = o.seat;
    view3 = { top: vb[1], x: x0, z: z0, w: w, h: h, k: k, seat: seat }; cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2; var cx = x0 + w / 2, cz = z0 + h / 2 / S; cam.position.set(cx, 600 * S, cz + 600 * C); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix();
    sun.position.set(cx - 130, 300, cz + 90); sun.target.position.set(cx, 0, cz); var sc = sun.shadow.camera, sr = Math.max(vb[2], vb[3]) * .62; sc.left = -sr; sc.right = sr; sc.top = sr; sc.bottom = -sr; sc.near = 40; sc.far = 620; sc.updateProjectionMatrix();
  }
  function build3(o, on) {   // on = the live board: things may arrive, visitors walk
    var svg = o.svg, G = o.G, seat = o.seat, P = o.P, vb = o.vb, p = G.pl[seat], I = WH.MAP.info(p.map);
    // land
    var cells = I.keys.filter(function (c) { var e = svg.querySelector('.wh-hex[data-cell="' + c + '"]'); return e && !e.classList.contains('wht-covered'); }), lk = [seat, p.map, cells.length, vb.join()].join('|'), fresh = !cur || cur.G !== G.seed + '|' + G.n;
    if (fresh) { Object.keys(houses).forEach(function (x) { scrap(houses[x].g); }); houses = {}; seen = {}; bills.reset(); }
    if (on && bills.full) bills.reset();
    if (!statics[lk]) { Object.keys(statics).forEach(function (x) { if (x.split('|')[0] === String(seat) || fresh) { statics[x].geometry.dispose(); scene.remove(statics[x]); delete statics[x]; } }); statics[lk] = land3(I, seat, cells, vb); scene.add(statics[lk]); }
    Object.keys(statics).forEach(function (x) { statics[x].visible = x === lk; });
    if (!on) fresh = true; var news = 0; p.bld.forEach(function (b) { if (!seen[seat + '|' + b.cells.join(' ')]) news++; (b.an || []).forEach(function (aid) { if (!seen[seat + '|' + aid]) news++; }); }); if (news > 3) fresh = true;   // another game or a jump: no parade, they stand there
    // buildings, each one mesh
    var owner = {}, busy = {}, list = [], use = {}, gate = [vb[0] + vb[2] / 2, vb[1] + vb[3] - 2]; cab = cab || null; var cable = null;
    p.bld.forEach(function (b, bi) { b.cells.forEach(function (c) { owner[c] = bi; if ((b.an || []).length) busy[c] = 1; }); });
    p.bld.forEach(function (b, bi) {
      if (!b.cells.length || !cells.length) return; var an = b.an || [], id = seat + '|' + b.type + '|' + b.cells.join(' ') + '|' + (b.blocked ? 1 : 0) + '|' + Math.min(an.length, b.cells.length), old = houses[id], first = !old; use[id] = 1;
      if (first) { var m = WH3.model(b.type, I, b.cells, { blocked: b.blocked, an: an }), gr = new T.Group(), slots = m.slots || []; if (slots.length > an.length && m.grow) slots.slice(m.enc && !an.length ? 1 : an.length).forEach(function (c, j) { m.grow(c, bi + j); }); if (m.enc && !an.length) paw3(m.c, m.cs[0], m.y); gr.add(solid3(m.c)); if (m.g.p.length) { var gl = solid3(m.g, mats.glass, false); gl.renderOrder = 3; gl.receiveShadow = false; gr.add(gl); } scene.add(gr); old = houses[id] = { g: gr, m: m }; m.c = m.g = null;
        var mine = seat + '|' + b.cells.join(' '); if (!fresh && !calm && seen[seat] && !seen[mine]) old.t0 = now; if (on) seen[mine] = 1; shade = true; }
      old.g.visible = true; var M = old.m; if (M.cable) cable = M.cable;
      M.s.forEach(function (v) { var bx2 = WH_WORLD.box(v[0].slice(2)); var a = bx2 && animal3(v[0], v[1], v[2], v[3], 40, v[4], v[5]); if (a) list.push(a); });
      if (b.blocked) return; var sl = M.slots, per = Math.max(1, Math.ceil(an.length / Math.max(1, sl.length)));
      an.forEach(function (aid, j) { var c = sl[Math.floor(j / per) % Math.max(1, sl.length)] || M.cs[0], sub = j % per, rr = per > 1 ? 10.5 : M.enc && M.cs.length > 3 ? 28 : M.enc && M.cs.length > 1 ? 21.5 : 17, a = animal3(aid, c.x + (per === 1 ? 0 : (sub - (per - 1) / 2) * 19), M.y, c.z + 9 + sub * 1.5, rr, rr * 1.75, (bi + j) % 2); if (!a) return;
        a.key = seat + '|' + aid; a.ph = (bi * 3 + j) * 1.7; if (!fresh && !calm && seen[seat] && !seen[a.key]) { a.t0 = now + .2; a.from = gate; } if (on) seen[a.key] = 1; var was = bills.list.filter(function (o) { return o.key === a.key; })[0]; if (was && was.t0) { a.t0 = was.t0; a.from = was.from; } list.push(a); });
    });
    if (on) seen[seat] = 1; Object.keys(houses).forEach(function (x) { if (use[x]) return; if (x.split('|')[0] === String(seat)) { scrap(houses[x].g); delete houses[x]; shade = true; } else if (houses[x].g.visible) { houses[x].g.visible = false; } });
    if (!o.people) [].forEach.call(svg.querySelectorAll('[data-up]'), function (e) { if (/wh-(acell|bpic|prop|empty|feat)/.test(e.getAttribute('class') || '')) return; if (e.closest('.wht-covered')) return; list.push(sign3(e)); });
    bills.set(list); box.classList.toggle('wh3-walks', true);
    if (cab) { cab.geometry.dispose(); scene.remove(cab); cab = null; } if (cable) { var cc = new W3.Clay(); cc.box(0, -9, 0, 9, 7, 6, '#dd5a44').box(0, -6.4, 0, 9.3, 2.8, 6.3, '#d6f0f6').box(0, -2, 0, 8, 1, 5, '#c9432f').beam([0, -2, 0], [0, 0, 0], .4, '#6b5468'); cab = solid3(cc); cab.line = cable; scene.add(cab); ride3(); }
    // people
    var signs = {}; cells.forEach(function (c) { if (owner[c] == null && (/\d/.test(I.cells[c].t) || I.cells[c].bonus && !(p.got && p.got[c]))) signs[c] = 1; });
    if (on) { crowd.paths(I, cells, owner, busy, gate, signs); crowd.crowd(2 + Math.round(p.appeal * .16), fresh || !cur || cur.seat !== seat); }
    // what can be touched now shines; what a rival just changed has a gold ring
    [glow, spot].forEach(function (m) { if (m) { m.geometry.dispose(); scene.remove(m); } }); glow = spot = null; var hx = (P && P.hex) || {}, lit = Object.keys(hx).filter(function (c) { return cells.indexOf(c) >= 0; }), gh = (P && P.ghost) || [];
    if (lit.length) { var done = {}, sets = []; lit.forEach(function (c) { if (gh.indexOf(c) >= 0 && owner[c] == null) return; if (owner[c] == null) sets.push([c]); else if (!done[owner[c]]) { done[owner[c]] = 1; sets.push(p.bld[owner[c]].cells); } }); if (sets.length) { var gc = rings4(I, sets, 3, 2.4, '#f7c22e', '#ffe680'); glow = new T.Mesh(gc.geo(), mats.glow); glow.renderOrder = 1; scene.add(glow); } }
    var ch = (P && P.changed) || []; ch = ch.filter(function (c) { return cells.indexOf(c) >= 0; }); if (ch.length) { spot = new T.Mesh(rings4(I, [ch], 3.4, 2.8, '#f7c22e').geo(), mats.spot); spot.renderOrder = 1; scene.add(spot); }
    if (on) cur = { G: G.seed + '|' + G.n, seat: seat, I: I, cells: cells, owner: owner, svg: svg, P: P || {}, state: G };
  }

  // ---- still pictures of a zoo beside the live one: the rival's board on a laptop, my finished zoo at the end. Drawn by the same renderer, copied to a flat canvas
  function picture3(o) {   // o = {svg, G, seat, P, vb, bw, bh, q, cv, people}
    var hs = tall3(o.vb[3]); o.k = Math.min(o.bw / o.vb[2], o.bh / hs); o.w = o.bw / o.k; o.h = o.bh / o.k; o.x0 = o.vb[0] + o.vb[2] / 2 - o.w / 2; o.z0 = o.vb[1] - (HEAD + (o.h - hs) / 2) / S;
    var keep = bills.list.slice(), g0 = ghost3 && ghost3.visible, q0 = R.getPixelRatio(); aim3(o); if (ghost3) ghost3.visible = false; crowd.hide(!o.people); build3(o, false);
    bills.lay(); R.setPixelRatio(1); R.setSize(Math.round(o.bw * o.q), Math.round(o.bh * o.q), false); R.shadowMap.needsUpdate = true; mats.glow.opacity = .7; mats.spot.opacity = 1; R.render(scene, cam);
    o.cv.width = cv.width; o.cv.height = cv.height; o.cv.getContext('2d').drawImage(cv, 0, 0);
    if (ghost3) ghost3.visible = g0; crowd.hide(false); R.setPixelRatio(q0); R.setSize(live.bw, live.bh, false); bills.set(keep); aim3(live); build3(live, true); shade = true; draw3(0); return !bills.wait;
  }
  function edge3(svg) { var v = svg.getAttribute('viewBox').split(' ').map(Number); return [v[0] - 8, v[1] - 8, v[2] + 16, v[3] + 24]; }   // the drawn map without a frame: room for the hedge and the gate
  function wants3(o) { o.tries = 0; asks = asks.filter(function (a) { return a.name !== o.name; }); asks.push(o); }
  function asks3() {   // one picture per beat; again while drawings of animals are still on their way
    if (!asks.length || W3.busy || ++beat % 4) return; var o = asks[0]; if (!o.cv.isConnected) { asks.shift(); return; } if (picture3(o) || ++o.tries > 12) { asks.shift(); o.cv.classList.add('wh3-ok'); if (o.done) o.done(); } else { asks.push(asks.shift()); }
  }
  function others3(G) {
    [].forEach.call(document.querySelectorAll('#wht .wht-seatmap'), function (m) { var svg = m.querySelector('.wh-mapsvg'), b = m.closest('[data-seat]'), bw = m.clientWidth, bh = m.clientHeight; if (!svg || !b || bw < 160 || bh < 100) return;
      var s = +b.getAttribute('data-seat'), p = G.pl[s], ch = [].map.call(svg.querySelectorAll('.wh-changed'), function (e) { return e.getAttribute('data-cell'); }), sig = [G.seed, s, p.map, JSON.stringify(p.bld), JSON.stringify(p.got || 0), ch.join(), bw, bh].join('|'), was = still[s];
      if (!was) { was = still[s] = { cv: document.createElement('canvas') }; was.cv.className = 'wh3-still'; was.cv.setAttribute('aria-hidden', 'true'); } m.classList.add('wh3-seat'); m.appendChild(was.cv); if (was.sig === sig) return; was.sig = sig;
      wants3({ name: 'seat' + s, svg: svg, G: G, seat: s, P: { changed: ch }, vb: edge3(svg), bw: bw, bh: bh, q: 2, cv: was.cv }); });
  }
  W3.end = function (ov, G, seat) {   // the result: the zoo I built stands beside the card (laptop) or on top of it (phone)
    if (dead || !R || !live) return; try { var wide = innerWidth >= 1024, card = ov.querySelector('.wh-fcard'), h = document.createElement('div'), c = document.createElement('canvas'), svg = WHR.map(G, seat, {}); h.className = 'wh3-end' + (wide ? ' wh3-endw' : ''); h.setAttribute('role', 'img'); h.setAttribute('aria-label', 'Your finished zoo'); h.appendChild(c); if (wide) ov.insertBefore(h, card); else card.insertBefore(h, card.firstChild); ov.classList.add('wh3-ends');
      var vb = edge3(svg), ar = vb[2] / tall3(vb[3]), bw = wide ? Math.min(innerWidth - 700, 1300, (innerHeight - 80) * ar) : Math.min(card.clientWidth - 24, 190 * ar), bh = bw / ar; c.style.width = bw + 'px'; c.style.height = bh + 'px';
      wants3({ name: 'end', svg: svg, G: G, seat: seat, P: {}, vb: vb, bw: bw, bh: bh, q: Math.min(2, 2048 / bw), cv: c, people: 1 }); } catch (e) { console.error(e); }
  };
  function paw3(c, q, y) { [[0, 3, 5.4, 4.4], [-6.4, -3.6, 2.3, 2.7], [-2.3, -7.4, 2.3, 2.7], [2.3, -7.4, 2.3, 2.7], [6.4, -3.6, 2.3, 2.7]].forEach(function (v) { c.ball(q.x + v[0], y, q.z + v[1], v[2], '#fffdf6', .35, v[3], 12); }); }
  function ride3() { var a = cab.line[0], b = cab.line[1], t = calm ? .5 : (1 - Math.cos(now * .22)) / 2; t = .06 + t * .88; cab.position.set(a[0] + (b[0] - a[0]) * t, a[1] - .4, a[2] + (b[2] - a[2]) * t); }
  function tall3(h) { return h * S + HEAD + FOOT; }

  // ---- the piece in hand: the building itself, lifted a little, on a green (fits) or red (does not fit) outline
  function piece3(type, cells, spots, ok) {
    if (ghost3) { scrap(ghost3); ghost3 = null; } if (!cells) return; var I = cur.I, g = new T.Group(), inM = cells.every(function (k) { return I.cells[k]; });
    var m = inM ? WH3.model(type, I, cells, { an: [] }) : null; if (m) { (m.slots || []).forEach(function (c, j) { if (m.enc ? j : 1) m.grow(c, j); }); if (m.enc) paw3(m.c, m.cs[0], m.y); var a = solid3(m.c, ok ? mats.yes : mats.no); a.renderOrder = 4; g.add(a); a.position.y = ok ? 3 : 5; }
    var c = new W3.Clay(), col = ok ? '#2f9e4f' : '#d23b2c'; W3.rings(spots).forEach(function (r) { c.ribbon(W3.inset(r, -4), 5, 3.3, col); if (!m) c.slab(W3.inset(r, 2), 3, 3.2, '#ff9a8a', '#ff9a8a'); }); var o = new T.Mesh(c.geo(), mats.clay); o.renderOrder = 1; g.add(o); scene.add(g); ghost3 = g; g.lift = m && g.children[0]; shade = true;
  }
  // screen pixels inside the box <-> ground of the map
  function ground3(x, y) { var r = box.getBoundingClientRect(); return [view3.x + (x - r.left) / view3.k, view3.z + (y - r.top) / view3.k / S]; }
  function pixel3(x, z, y) { return [(x - view3.x) * view3.k, ((z - view3.z) * S - (y || 0) * C) * view3.k]; }

  // ---- the clock
  function draw3(dt) {
    if (!R || !cur) return; var moved = false, casting = false;
    bills.list.forEach(function (b) { if (!b.live) return; if (b.t0) { var t = Math.max(0, Math.min(1, (now - b.t0) / 1.5)), e = t * t * (3 - 2 * t); b.px = b.from[0] + (b.x - b.from[0]) * e; b.pz = b.from[1] + (b.z - b.from[1]) * e; b.up = Math.abs(Math.sin(t * 15)) * 2.4 * (1 - t); casting = moved = true; if (t >= 1) { b.t0 = 0; b.px = b.pz = null; b.up = 0; } } else if (!calm) { b.q = 1 + Math.sin(now * 1.9 + (b.ph || b.x)) * .014; moved = true; } });
    if (moved) bills.lay(); if (cab && !calm) ride3(); if (!calm && dt) crowd.go(dt);
    Object.keys(houses).forEach(function (k) { var h = houses[k]; if (h.t0 == null) return; var t = Math.min(1, (now - h.t0) / .55), e = 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); h.g.scale.y = Math.max(.02, e); casting = true; if (t >= 1) { h.g.scale.y = 1; h.t0 = null; } });
    var pu = calm ? 1 : .5 + .5 * Math.sin(now * 3.2); mats.glow.opacity = (ghost3 ? .42 : .55) + .2 * pu; mats.spot.opacity = .55 + .45 * pu; if (ghost3 && ghost3.lift && !calm) ghost3.lift.position.y = 3.2 + pu * .8;
    if (shade || casting) { R.shadowMap.needsUpdate = true; shade = false; } R.render(scene, cam);
  }
  var last = 0;
  function turn3(t) {
    raf = requestAnimationFrame(turn3); if (!R) return; var dt = Math.min(.1, (t - last) / 1000 || 0), hid = document.getElementById('wht'); if (!hid || hid.hidden) { if (!box) return; leave(); return; }
    if (!box || !box.isConnected || !box.offsetWidth) return; var busy = W3.busy || bills.list.some(function (b) { return b.t0; }); if (!busy && t - last < 30) return; if (innerWidth < 1024 && document.querySelector('.gx-drawer.on')) { last = t; return; }   // 30 pictures a second are plenty for a stroll
    asks3(); last = t; now += dt; if (calm && !busy && !shade && !W3.busy) return; draw3(dt); if (window.GXL3) GXL3.frame();
    if (dt && ++frames > 12) { slowN = dt > .05 ? slowN + 1 : Math.max(0, slowN - 1); if (slowN > 25) slow = true; }
  }
  W3.tall = tall3; W3.takes = function (host) { return !dead && !!host.closest('.wht-center'); }; W3.show = function () { try { show.apply(null, arguments); } catch (e) { console.error(e); dead = true; var s = arguments[1]; leave(); s.removeAttribute('preserveAspectRatio'); setTimeout(function () { WHP.render(); }, 0); } };
  W3.paints = function () { return paints({}); }; W3.piece = piece3; W3.ground = ground3; W3.pixel = pixel3; W3.leave = leave; Object.defineProperty(W3, 'cur', { get: function () { return cur; } }); Object.defineProperty(W3, 'box', { get: function () { return box; } }); Object.defineProperty(W3, 'over', { get: function () { return over; } });
  if (window.GXL3) GXL3.run(function () { leave(); dead = true; if (window.WHP && WHP.game()) WHP.render(); }, function () { return !!(W3.busy || bills.list.some(function (b) { return b.t0; })); });
  W3.redraw = function () { shade = true; draw3(0); }; W3.info = function () { return { calls: R.info.render.calls, tris: R.info.render.triangles, people: crowd.n, ratio: R.getPixelRatio() }; }; W3.R = function () { return { r: R, scene: scene, cam: cam }; };
  if (window.WHP && WHP.game()) WHP.render();
})(WH3);
