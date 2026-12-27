/* Twin Thrones in 3D (?look=3d, loaded by look3d.js): my city left, the rival's right, the war road between the two gates.
   It only looks: it reads TT_UI.U.G and what the table shows right now, and never touches a rule. The pyramid, prices, buttons and texts stay the flat table.
   What it says at one glance: how far the front is from a gate, how many library windows are lit, the points beside each city.
   World: one step of the war track = 1, the road lies on z 0, up = y, my city at -x. The camera never moves. (FLAG: ?look=3d) */
(function () { 'use strict';
  if (!window.TT_UI || !window.TT3P) return;
  var T = THREE, Q = TT3P, UI = TT_UI, U = UI.U, E = UI.E, el = UI.$, ELEV = 38 * Math.PI / 180, SINE = Math.sin(ELEV), DIST = 300;
  var app = document.querySelector('.gx-app'), board = el('board'), on = false, dead = false, S3 = null, dirty = 0, last = 0;
  var still = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof window.AIDELAY === 'number' && window.AIDELAY < 60; };
  var wide = function () { return innerWidth >= 1000; }, soft = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  var css = document.createElement('style'); css.textContent = [
    '#cities3{position:absolute;left:0;z-index:0;display:none;pointer-events:none}.tt3 #cities3{display:block}#lay3{display:none}.tt3 #lay3{display:block;position:absolute;inset:0;z-index:3;pointer-events:none}',
    '.tt3 #board{overflow:visible}.tt3 #bd{z-index:1}.tt3 .gx-bar{background:none!important;border-color:transparent;box-shadow:none;pointer-events:none}.tt3 .gx-bar>*{pointer-events:auto;order:2}.tt3 .gx-bar h1,.tt3 .gx-bar .gx-sp,.tt3 #pts0{order:0}.tt3 .gx-bar h1{color:#fff;text-shadow:0 1px 3px #10240f,0 0 8px #10240f}',
    '.tt3 #bd#bd #mil{background:none!important;box-shadow:none;border-radius:0}.tt3 #mil .cells,.tt3 #mil #pawn,.tt3 #mil .mm{visibility:hidden}.tt3 #bd .strip .scis{display:none}',
    '.tt3 #mil .mend{top:auto!important;bottom:1px;left:0;padding:2px 7px;border-radius:7px;color:#fff!important;text-shadow:none;line-height:16px!important;background:var(--riv)}.tt3 #mil .mend.r{left:auto;right:0;background:var(--you)}.tt3 #mil .tg{top:auto!important;bottom:var(--roady)!important;margin-bottom:-13px;filter:drop-shadow(0 1px 1px rgba(43,29,14,.6))}.tt3 #mil .mend.off3{visibility:hidden}',
    '#war3,.lib3{position:absolute;white-space:nowrap;font-weight:800;line-height:20px;box-sizing:border-box;font-size:14px;color:#2b1d0e;background:#fff8e4;box-shadow:0 0 0 2px #2b1d0e,0 2px 4px rgba(0,0,0,.4)}',
    '#war3{height:20px;padding:0 8px;border-radius:7px;background:#fff8e4}#war3.k0{color:#fff;background:var(--you)}#war3.k1{color:#fff;background:var(--riv)}#war3.near{box-shadow:0 0 0 3px #f2c230,0 2px 6px rgba(0,0,0,.5)}',
    '.lib3{transform:translate(-50%,-50%);display:flex;align-items:center;gap:4px;padding:0 7px 0 4px;height:22px;border-radius:11px;color:#17633a}.lib3 .tkn{--tk:18px;display:inline-flex}.lib3.none .tkn{opacity:.4;filter:grayscale(1)}.lib3.near{background:#17633a;color:#fff;box-shadow:0 0 0 3px #f2c230,0 2px 6px rgba(0,0,0,.5)}',
    '.hot3{position:absolute;pointer-events:auto;cursor:pointer;background:none;border:0;padding:0}.hot3:focus-visible{outline:3px solid #f2c230}',
    '@media (max-width:999px){.tt3 .gx-bar .gx-sp{flex:0 0 0;margin-left:auto}.tt3 #pts1{order:3!important;margin-left:auto}.tt3 #bd#bd #mil{height:112px}.tt3 #bd#bd>#s1 .tab{display:none}.tt3 #bd#bd>#s1{padding:2px 6px;height:42px;min-height:0;box-sizing:border-box}.tt3 #bd#bd>#s1 .plate{min-height:38px;height:38px}}',
    '@media (min-width:1000px){.tt3 #pts1{order:1}.tt3 #bd#bd:not(.drafting){grid-template:"a m b" auto "a p b" minmax(0,1fr) "a l b" auto/minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr)}.tt3 #bd#bd.xg:not(.drafting){grid-template:"a m b" auto "a g b" auto "a p b" minmax(0,1fr) "a l b" auto/minmax(0,1fr) minmax(0,1.6fr) minmax(0,1fr)}',
    '.tt3 #bd#bd>.milrow{display:contents}.tt3 #bd#bd #mil{grid-area:m;height:100px}.tt3 #bd#bd .tokrow{position:absolute;top:-58px;left:50%;transform:translateX(-50%);z-index:3}.tt3 .tokrow .tl{text-shadow:0 1px 3px #10240f,0 0 8px #10240f}.tt3 #bd#bd>.strip{margin-top:var(--c3h)}',
    '.tt3 #mil .mend{font-size:17px!important;line-height:20px!important}#war3{font-size:17px;height:24px;line-height:24px}.lib3{font-size:19px;height:30px;border-radius:15px;padding:0 11px 0 6px}.lib3 .tkn{--tk:26px}}'].join('\n');
  document.head.appendChild(css);

  // ---------- one renderer for as long as a game is on the table
  function open3() {
    var cv = document.createElement('canvas'); cv.id = 'cities3'; cv.setAttribute('aria-hidden', 'true'); board.insertBefore(cv, board.firstChild);
    var r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { cv.remove(); dead = true; return false; }
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor('#5b8f4a');
    var sc = new T.Scene(), sun = new T.DirectionalLight('#fff1d2', 2.7); sc.add(new T.HemisphereLight('#dcecff', '#a08a5c', 1.55), sun, sun.target);
    sun.position.set(-16, 26, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 2.5;
    var lay = document.createElement('div'); lay.id = 'lay3'; lay.innerHTML = [0, 1].map(function (p) { return '<button class="hot3" data-city="' + p + '" aria-label="' + (p ? 'Rival city' : 'Your city') + ': cards built"></button><span class="lib3" id="lib3' + p + '"></span>'; }).join('') + '<span id="war3"></span>';
    el('bd').insertAdjacentElement('afterend', lay);
    S3 = { r: r, cv: cv, sc: sc, sun: sun, lay: lay, cam: new T.PerspectiveCamera(2, 2, DIST - 60, DIST + 80), mat: new T.MeshLambertMaterial({ vertexColors: true }), city: [null, null], moving: [], war: null, at: null, land: null };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (S3 && S3.cv === cv) { dead = true; close3(); } });
    S3.ro = new ResizeObserver(function () { if (S3) S3.fit = ''; }); S3.ro.observe(board); return true;
  }
  function close3() {
    if (!S3) return; var o = S3; S3 = null; on = false; app.classList.remove('tt3'); o.ro.disconnect();
    o.sc.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); if (m.shadow && m.shadow.map) m.shadow.map.dispose(); });
    o.mat.dispose(); o.r.dispose(); if (!dead) o.r.forceContextLoss(); o.cv.remove(); o.lay.remove(); if (U.G && !el('bd').classList.contains('drafting')) UI.renderPyr();
  }
  function solid(g, shade) { var m = new T.Mesh(g, S3.mat); m.castShadow = shade !== 0; m.receiveShadow = true; m.frustumCulled = false; return m; }
  function swap(k, m) { if (S3[k]) { S3.sc.remove(S3[k]); S3[k].geometry.dispose(); } S3[k] = m; S3.sc.add(m); }

  // ---------- where everything stands: read from the flat table, so that a step of the road is a step of the war track
  function fit3() {
    var m = el('mil').getBoundingClientRect(), b = board.getBoundingClientRect(), s0 = el('s0').getBoundingClientRect(), W = wide(), u = m.width / 19, key = [m.left, m.top, m.width, b.width, b.height, s0.width, s0.left].join();
    if (key === S3.fit) return false; S3.fit = key;
    var roadY = m.bottom - (W ? 44 : 34), k = W ? s0.width / u / 9.5 : .985, cx = W ? (m.left + m.width / 2 - s0.left - s0.width / 2) / u : 4.72, z0 = W ? 4.9 * k + 1 : -1.62;
    var H = W ? Math.min(roadY + (z0 + 1.05 * k) * u * SINE, b.top + b.height * .42) : m.bottom + 4; S3.L = { u: u, k: k, cx: cx, z0: z0, W: W };
    app.style.setProperty('--roady', (m.bottom - roadY) + 'px'); app.style.setProperty('--c3h', Math.round(H - b.top - 6) + 'px');
    S3.cv.style.top = -b.top + 'px'; S3.cv.style.width = b.width + 'px'; S3.cv.style.height = H + 'px'; S3.top = b.top; S3.W = b.width; S3.H = H;
    S3.r.setPixelRatio(Math.max(1.5, Math.min(2, devicePixelRatio || 1))); S3.r.setSize(b.width, H, false);
    var c = S3.cam; c.aspect = b.width / H; c.fov = 2 * Math.atan(H / u / 2 / DIST) * 180 / Math.PI; c.position.set(0, DIST * SINE, DIST * Math.cos(ELEV)); c.lookAt(0, 0, 0); c.setViewOffset(b.width, H, b.width / 2 - (m.left - b.left + m.width / 2), H / 2 - roadY, b.width, H); c.updateMatrixWorld(); c.updateProjectionMatrix();
    var far = b.width / u / 2 + 2, h = S3.sun.shadow.camera; h.left = -far; h.right = far; h.top = 15; h.bottom = -15; h.near = 1; h.far = 80; h.updateProjectionMatrix();
    var at = function (e, x, z, w, d) { var a = spot3(x - w / 2, 0, z - d / 2), q = spot3(x + w / 2, 0, z + d / 2); e.style.left = a.x + 'px'; e.style.top = Math.max(2, a.y - S3.top) + 'px'; e.style.width = q.x - a.x + 'px'; e.style.height = q.y - S3.top - Math.max(2, a.y - S3.top) + 'px'; };
    S3.lay.querySelectorAll('.hot3').forEach(function (e, p) { at(e, (p ? 1 : -1) * cx, z0 - 2.6 * k, 9 * k, 7.2 * k); });
    [0, 1].forEach(function (p) { var q = spot3((p ? 1 : -1) * (cx + LIBX * k), 1.62 * k, z0 - 2.98 * k), e = el('lib3' + p); e.style.left = q.x + 'px'; e.style.top = q.y - S3.top + 'px'; });
    S3.city.forEach(function (c) { if (c) { S3.sc.remove(c.all, c.win); c.all.geometry.dispose(); c.win.geometry.dispose(); } }); S3.city = [null, null]; S3.moving.forEach(function (q) { S3.sc.remove(q.m); q.m.geometry.dispose(); }); S3.moving = [];
    country(); dirty = 2; return true;
  }
  function spot3(x, y, z) { var v = new T.Vector3(x, y, z).project(S3.cam); return { x: (v.x + 1) / 2 * S3.W, y: (1 - v.y) / 2 * S3.H }; }

  // ---------- the land: hexes, the road with its nineteen steps, a river under the middle, woods and hills behind
  var GREENS = ['#a9b83c', '#b4c247', '#9fae36', '#adbd45'], SANDS = ['#e6cf9c', '#ecd8aa', '#dfc790'], ROADR = ['#e9a896', '#f0b7a6'], ROADB = ['#9cc0ea', '#aecbee'];
  function chance(n) { return function () { n = n * 16807 % 2147483647; return n / 2147483647; }; }
  function inTown(x, z) { var L = S3.L, a = Math.abs(Math.abs(x) - L.cx), d = z - L.z0; return a < 4.75 * L.k && d > -6.1 * L.k && d < 1.02 * L.k; }
  function country() {
    var S = Q.piece(), L = S3.L, r = chance(77), R = .8, w = R * 1.732, x1 = S3.W / L.u / 2 + 3, zb = -(S3.H / L.u) / SINE - 3, zf = (L.W ? L.z0 + 3 * L.k : 3), i, j, z;
    Q.box(S, 0, -.6, (zb + zf) / 2, 2 * x1 + 6, .5, zf - zb + 6, '#86983a');
    var river = function (z) { return Math.sin(z * .55) * .8; };
    for (j = 0, z = zb; z < zf; j++, z += R * 1.5) for (i = -Math.ceil(x1 / w); i <= x1 / w; i++) {
      var x = i * w + (j & 1 ? w / 2 : 0), t = r(), wet = Math.abs(x - river(z)) < 1.15, c = wet ? (t < .5 ? '#4fa3cc' : '#5cb0d6') : inTown(x, z) ? SANDS[t * 3 | 0] : GREENS[t * 4 | 0];
      Q.drum(S, 6, x, -.4, z, R * .995, R * .97, wet ? .28 : .4, c, 0, 1, 1);
      if (wet || inTown(x, z) || inTown(x, z - .9) || Math.abs(z) < 2 || z > 1) continue; var q = r(), far = z < -6 || L.W && z < -2.4;
      if (q < (far ? .72 : .3)) { Q.stand(S, x, 0, z, 1 + r() * .7); Q.fir(S, 0, 0, 2.1, r() < .5 ? '#3a9a55' : '#2f8450'); if (far && r() < .6) Q.fir(S, .5, .3, 1.6, '#3a9a55'); }
      else if (q < (far ? .86 : .36)) { Q.stand(S, x, 0, z, 1 + r()); Q.boulder(S, 0, 0, 2.4, '#a3a8ae'); } Q.stand(S, 0, 0, 0);
    }
    for (i = -9; i <= 9; i++) { var e = Math.abs(i) === 9, col = i === 0 ? '#fff8e6' : e ? (i < 0 ? '#1f66b5' : '#bb3527') : (i < 0 ? ROADR : ROADB)[Math.abs(i) & 1]; Q.box(S, i, -.1, 0, .95, .17, 1.62, col); }
    [-.98, .98].forEach(function (z) { Q.box(S, 0, -.1, z, 19.2, .24, .16, '#b9ad93'); });
    var g = [S, Q.gate(-9.02, 0, Q.KIND.blue), Q.gate(9.02, 1, Q.KIND.red)];
    swap('land', solid(Q.join(g)));
    if (!S3.squad) { S3.squad = ['#2f74c0', '#c9372c'].map(function (c) { var m = new T.InstancedMesh(Q.join([Q.soldier(c)]), S3.mat, 14); m.castShadow = true; m.frustumCulled = false; S3.sc.add(m); return m; }); S3.front = ['#2f74c0', '#c9372c', '#fff4d6'].map(function (c) { var m = solid(Q.join([Q.front(c)])); S3.sc.add(m); return m; }); }
    S3.at = null;
  }

  // ---------- a city: wonders behind, the library beside them, then the built cards; a card keeps its place for the whole game
  var LIBX = 0, WX = [-3.85, -1.3, 1.3, 3.85], WXP = [-3.8, -1.95, 1.95, 3.8], PLOTS = [], NEAR = { red: [0, 2], yellow: [2.2, 2], blue: [3, 1], green: [4.5, 0], purple: [5, 1], senate: [5, 2], brown: [6, 1], grey: [6, 2] };
  for (var gy = 0; gy < 3; gy++) for (var gx = 0; gx < 7; gx++) if (gy || gx < 2 || gx > 4) PLOTS.push([gx, gy]);
  // the plots run from the gate's side outward; red stands near the gate, goods at the far edge
  function plotOf(c, col) { var w = NEAR[col] || [3, 1], best = -1, bd = 1e9; PLOTS.forEach(function (q, i) { if (c.used[i]) return; var d = Math.abs(q[0] - w[0]) + 1.2 * Math.abs(q[1] - w[1]) + i * .001; if (d < bd) { bd = d; best = i; } }); return best; }
  function placeOf(p, i, W) { var L = S3.L, s = p ? 1 : -1, over = i < 0 || i >= PLOTS.length, q = over ? [(-i * 1.9) % 6 + .5, 2.62] : PLOTS[i], out = W ? q[0] : 6 - q[0]; return [s * (L.cx + (out - 3) * 1.33 * L.k), L.z0 + (q[1] - 2) * 1.42 * L.k, L.k * (over ? .9 : 1.22)]; }
  function want3(p) { var G = U.G, P = G.players[p], cap = E.cap(G); return { cards: P.cards.slice(), won: P.wonders.map(function (w) { return w.id + (w.card ? '*' : G.built >= cap ? '-' : ''); }), sci: Object.keys(E.sciCounts(G, p)).slice(0, 6) }; }
  function city3(p, now) {
    var w = want3(p), sig = JSON.stringify(w), c = S3.city[p], L = S3.L, s = p ? 1 : -1; if (c && c.sig === sig && c.G === U.G) return;
    var fresh = !c || c.G !== U.G, quick = fresh || still(); if (fresh) { if (c) { S3.sc.remove(c.all, c.win); c.all.geometry.dispose(); c.win.geometry.dispose(); S3.moving = S3.moving.filter(function (q) { if (q.p !== p) return true; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); } c = S3.city[p] = { G: U.G, used: {}, spot: {}, piece: {}, all: null }; c.lib = Q.library(s * (L.cx + LIBX * L.k), L.z0 - 2.98 * L.k, 1.02 * L.k); }
    var keep = {};
    w.won.forEach(function (t, i) { var id = t.replace(/[*-]$/, ''), up = /\*$/.test(t), k = 'w' + i + t; keep[k] = 1; if (c.piece[k]) return; var x = s * (L.cx + (L.W ? WX : WXP)[i % 4] * L.k), z = L.z0 - (4.85 - (i > 3 ? 1 : 0)) * L.k, sz = (L.W ? 1.18 : 1) * L.k;
      if (up) { c.piece[k] = Q.wonder(id, x, z, sz); if (!quick) c.piece[k].forEach(function (S, n) { rise3(p, S, now + 420 + n * 620, 560, n ? 1.1 * sz : .8 * sz, k); }); } else c.piece[k] = [Q.plinth(Q.piece(), x, z, sz, /-$/.test(t) ? 2 : 1)]; });
    var over = 0; w.cards.forEach(function (id) { var d = UI.BY[id], k = 'c' + id; keep[k] = 1; if (c.piece[k]) return; var i = plotOf(c, d.col); if (i < 0) i = -1 - over++; else c.used[i] = 1; c.spot[k] = i; var q = placeOf(p, i, L.W); c.piece[k] = [Q.card(d, q[0], q[1], q[2])]; if (!quick) rise3(p, c.piece[k][0], now + 480, 620, 1.15 * q[2], k); });
    Object.keys(c.piece).forEach(function (k) { if (keep[k]) return; if (c.spot[k] >= 0) delete c.used[c.spot[k]]; delete c.piece[k]; delete c.spot[k]; S3.moving = S3.moving.filter(function (q) { if (q.p !== p || q.k !== k) return true; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); });
    c.sig = sig; c.sci = w.sci; settle3(p); windows3(p); el('lib3' + p).innerHTML = UI.tkn('sci-' + (w.sci[w.sci.length - 1] || 'scale')) + w.sci.length + '/6'; UI.fillArt(el('lib3' + p)); el('lib3' + p).classList.toggle('near', w.sci.length >= 4); el('lib3' + p).classList.toggle('none', !w.sci.length); dirty = 2;
  }
  function rise3(p, S, t, ms, h, k) { var m = solid(Q.join([S])); m.position.y = -h * 1.4; m.visible = false; S3.sc.add(m); S3.moving.push({ p: p, S: S, m: m, t: t, ms: ms, h: h * 1.4, k: k }); }
  // everything that stands still is one drawing
  function settle3(p) { var c = S3.city[p], busy = S3.moving.map(function (q) { return q.S; }), l = [c.lib]; Object.keys(c.piece).forEach(function (k) { c.piece[k].forEach(function (S) { if (busy.indexOf(S) < 0) l.push(S); }); }); if (c.all) { S3.sc.remove(c.all); c.all.geometry.dispose(); } c.all = solid(Q.join(l)); S3.sc.add(c.all); }

  // ---------- the library windows: the pictures of the symbols, dark until the city owns one
  var ORDER = ['wheel', 'scale', 'quill', 'mortar', 'sundial', 'globe', 'law'];
  function sheet3() { if (S3.pics) return S3.pics; var cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 1024; cv.height = 256; var t = S3.pics = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    for (var i = 0; i < 8; i++) { g.fillStyle = i === 7 ? '#163526' : '#ffd65c'; g.fillRect(i * 128, 0, 128, 256); if (i < 7) { g.fillStyle = '#ffe996'; g.fillRect(i * 128 + 12, 12, 104, 232); } }
    ORDER.forEach(function (k, i) { var u = TTA.url('sci-' + k); if (!u) return; var im = new Image(); im.onload = function () { if (!S3 || S3.pics !== t) return; g.drawImage(im, i * 128 + 2, 66, 124, 124); t.needsUpdate = true; dirty = 2; }; im.src = u; }); return t; }
  function windows3(p) { var c = S3.city[p], L = S3.L, P = [], V = [], k = 1.02 * L.k, x0 = (p ? 1 : -1) * (L.cx + LIBX * L.k), z = L.z0 - 2.98 * L.k + .27 * k; if (c.win) { S3.sc.remove(c.win); c.win.geometry.dispose(); }
    for (var i = 0; i < 6; i++) { var n = c.sci[i] ? ORDER.indexOf(c.sci[i]) : 7, a = x0 + (-1.5 + i * .51) * k, b = a + .45 * k, y = .43 * k, t = 1.25 * k; if (n < 0) n = 6; P.push(a, y, z, b, y, z, b, t, z, a, y, z, b, t, z, a, t, z); var l = n / 8 + .002, r = l + .121; V.push(l, 0, r, 0, r, 1, l, 0, r, 1, l, 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(V), 2)); c.win = new T.Mesh(g, S3.glass || (S3.glass = new T.MeshBasicMaterial({ map: sheet3() }))); c.win.frustumCulled = false; S3.sc.add(c.win); }

  // ---------- the front: both squads stand at the field mark; who leads has more men and has marched further
  var mat4 = new T.Matrix4(), rot3 = new T.Quaternion(), UPY = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), s3 = new T.Vector3();
  function squads(x, walk, now) {
    S3.front.forEach(function (m, i) { m.position.set(x, .08, -.1); m.visible = i === (Math.abs(x) < .5 ? 2 : x > 0 ? 0 : 1); }); [0, 1].forEach(function (p) { var s = p ? 1 : -1, lead = -s * x, n = Math.round(Math.max(2, Math.min(12, 4 + lead * (lead > 0 ? .9 : .3)))), m = S3.squad[p]; m.count = n; s3.setScalar(1.12);
      for (var i = 0; i < n; i++) { var col = i / 2 | 0, bob = walk ? Math.abs(Math.sin(now / 90 + i * 1.7)) * .14 : 0; rot3.setFromAxisAngle(UPY, -s * .5); v3.set(x + s * (.62 + col * .47), .07 + bob, (i & 1 ? .42 : -.34) + (col & 1 ? .12 : 0)); m.setMatrixAt(i, mat4.compose(v3, rot3, s3)); } m.instanceMatrix.needsUpdate = true; });
  }
  function warWords(v) {
    var e = el('war3'), G = U.G, ns = G.rule && G.rule.noSudden, n = 9 - Math.abs(v), k = v > 0 ? 0 : 1, mine = U.mode === 'cpu', m = el('mil').getBoundingClientRect(), W = S3.L.W;
    e.textContent = v === 0 ? (ns ? 'The front is in the middle' : '9 steps to each gate') : ns ? Math.abs(v) + (Math.abs(v) === 1 ? ' step' : ' steps') + ' forward' : n + (n === 1 ? ' step' : ' steps') + (v > 0 ? (mine ? ' to win' : ' to the red gate') : mine ? ' to your gate' : ' to the blue gate');
    e.className = (v === 0 ? '' : 'k' + k) + (n <= 4 && !ns ? ' near' : ''); var w = e.offsetWidth, x = m.left + m.width * (v + 9.5) / 19 - w / 2; x = Math.max(m.left + 2, Math.min(m.right - w - 2, x)); e.style.left = x + 'px'; e.style.top = m.bottom - S3.top - (W ? 25 : 21) + 'px';
    [].forEach.call(document.querySelectorAll('#mil .mend'), function (q) { var r = q.getBoundingClientRect(); q.classList.toggle('off3', r.right > x - 6 && r.left < x + w + 6); });
  }
  function front3(now) {
    var d = U.disp, v = d && d.mil != null ? d.mil : U.G.mil; if (S3.warG !== U.G || S3.at == null || still()) { S3.warG = U.G; if (S3.at !== v || S3.goal !== v) { S3.at = S3.goal = v; squads(v, 0, now); warWords(v); dirty = 2; } return; }
    if (S3.goal !== v) { S3.goal = v; S3.from = S3.at; S3.t0 = now; warWords(v); }
    if (S3.at !== v) { var t = (now - S3.t0) / (500 + 420 * Math.abs(v - S3.from)); S3.at = t >= 1 ? v : S3.from + (v - S3.from) * soft(t); squads(S3.at, t < 1, now); dirty = 1; }
  }

  function tick3() {
    requestAnimationFrame(tick3); var now = performance.now(), G = U.G, bd = el('bd');
    var go = !!G && !dead && el('start').hidden && el('mil') && !U.tut && !bd.classList.contains('drafting') && !bd.classList.contains('tour') && innerHeight >= 600 && (wide() || innerWidth < innerHeight);
    if (!go) { if (S3 && !el('start').hidden) close3(); else if (on) { on = false; app.classList.remove('tt3'); if (G && !bd.classList.contains('drafting') && el('mil')) UI.renderPyr(); } return; }
    if (!S3 && !open3()) return; if (!on) { on = true; app.classList.add('tt3'); S3.fit = ''; fit3(); UI.renderPyr(); UI.dock(); }
    if (now - last > 120 || S3.moving.length) { last = now; fit3(); city3(0, now); city3(1, now); }
    front3(now);
    if (S3.moving.length) { var done = {}; S3.moving = S3.moving.filter(function (q) { var t = (now - q.t) / q.ms; q.m.visible = t > 0; q.m.position.y = -q.h * (1 - soft(t)); if (t < 1) return true; done[q.p] = 1; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); Object.keys(done).forEach(function (p) { settle3(+p); }); dirty = 2; }
    if (dirty) { S3.r.shadowMap.needsUpdate = true; S3.r.render(S3.sc, S3.cam); dirty--; }
  }
  window.TT3D = { info: function () { return S3 && { calls: S3.r.info.render.calls, tris: S3.r.info.render.triangles, geo: S3.r.info.memory.geometries, tex: S3.r.info.memory.textures, h: S3.H }; }, on: function () { return on; }, moving: function () { return S3 ? S3.moving.length + (S3.at !== S3.goal ? 1 : 0) : 0; }, lose: function () { S3.r.forceContextLoss(); }, close: close3 };
  requestAnimationFrame(tick3);
})();
