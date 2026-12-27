/* The 3D look, part 2: the scene, the figures and the camera. Drawing only: it reads G and UI and never changes a rule. The camera looks down at one
   fixed angle without perspective, so the flat map's own pan, zoom, taps, rings and point badges (ui.js drawMap) fit on top: only its heights shrink by VK.
   A picture is drawn when something changed; while nothing moves, nothing is computed. */
var VALE3D = (function () {
  var TILT = 60 * Math.PI / 180, SQ = Math.sin(TILT), LEAN = 26 * Math.PI / 180, S = null, dead = false, base = VK, CO = COUNTRY3;
  var calm = function () { return !ANIM || UI.fast || matchMedia('(prefers-reduced-motion:reduce)').matches; };

  // ---------- the animals: the game's own drawings, whole, cut out and set on a foot; and the small round signs of who may live on a tile
  var pa = function (d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; }, el = function (x, y, a, b, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"/>'; }, ln = function (d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
  var head = function (a, x, y, k, r) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ') rotate(' + (r || 0) + ')">' + FACE[a] + '</g>'; };
  var BODY = {   // 120 wide, 180 high, the feet at 174
    bear: el(38, 168, 18, 9, '#6b4226') + el(82, 168, 18, 9, '#6b4226') + pa('M60 74C92 74 106 104 106 130C106 158 88 170 60 170C32 170 14 158 14 130C14 104 28 74 60 74Z', '#7d4f2f') + pa('M60 98C80 98 86 116 86 132C86 152 76 162 60 162C44 162 34 152 34 132C34 116 40 98 60 98Z', '#c99b6d') + ln('M22 108Q14 126 24 140M98 108Q106 126 96 140', '#6b4226', 13) + head('bear', 60, 52, 1.34),
    elk: pa('M36 128H50V170H36ZM70 128H84V170H70Z', '#a8703c') + pa('M34 162H52V175H34ZM68 162H86V175H68Z', '#4a2e18') + pa('M60 78C84 80 94 104 94 122C94 142 80 150 60 150C40 150 26 142 26 122C26 104 36 80 60 78Z', '#c58a4e') + pa('M60 92C74 94 76 112 74 126C72 140 66 146 60 146C54 146 48 140 46 126C44 112 46 94 60 92Z', '#f0d9b5') + head('elk', 60, 60, 1.34),
    fox: pa('M84 150C114 158 122 128 110 104C104 94 96 102 99 112C103 128 92 138 78 138Z', '#ee7e2e') + pa('M110 104C104 94 96 102 99 112C100 117 100 122 98 125L113 122C113 115 112 109 110 104Z', '#fff4e4') + el(44, 170, 13, 7, '#4a2a1a') + el(76, 170, 13, 7, '#4a2a1a') + pa('M60 84C82 84 90 112 90 134C90 158 78 170 60 170C42 170 30 158 30 134C30 112 38 84 60 84Z', '#ee7e2e') + pa('M60 104C72 104 74 120 74 134C74 152 70 162 60 162C50 162 46 152 46 134C46 120 48 104 60 104Z', '#fff4e4') + head('fox', 60, 58, 1.34),
    hawk: ln('M48 160V171M48 171L38 174M48 171L50 175M48 171L58 174M72 160V171M72 171L62 174M72 171L70 175M72 171L82 174', '#f0b02e', 6) + pa('M50 140L38 172L60 163L82 172L70 140Z', '#46546f') + pa('M60 74C90 78 98 108 92 132C88 154 74 163 60 163C46 163 32 154 28 132C22 108 32 78 60 74Z', '#5f6f8e') + pa('M60 90C78 92 80 114 77 130C74 148 67 156 60 156C53 156 46 148 43 130C40 114 42 92 60 90Z', '#f3ead8') + ln('M50 114l5 6l5-6M62 114l5 6l5-6M50 130l5 6l5-6M62 130l5 6l5-6M56 145l5 6l5-6', '#8b7a5f', 3.4) + head('hawk', 54, 54, 1.36),
    salmon: el(60, 164, 50, 13, '#8cc8ec') + el(60, 163, 36, 8, '#dff1fc') + head('salmon', 58, 88, 1.62, 84) + ln('M24 160Q14 146 18 132M96 160Q108 146 103 130M36 162Q30 150 33 142M86 162Q92 150 88 142', '#bfe2f6', 6) + el(60, 168, 40, 9, '#6db3e2') + ln('M34 168q6-5 12 0t12 0t12 0t12 0', '#f3faff', 3.6)
  };
  var AW = 256, AH = 384, CW = 192;
  function atlas(done) {   // five figures in a row, below them the five signs
    var cv = document.createElement('canvas'), c, left = 10; cv.width = AW * 5; cv.height = AH + CW; c = cv.getContext('2d');
    WM.ANI.forEach(function (a, i) {
      var pic = function (box, w, h, body, use) { var im = new Image(); im.onload = function () { use(im); if (!--left) done(cv); }; im.onerror = function () { if (!--left) done(cv); }; im.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + box + '">' + body + '</svg>'); };
      pic('-4 -6 128 192', AW, AH, BODY[a], function (im) {
        var t = document.createElement('canvas'), k; t.width = AW; t.height = AH; k = t.getContext('2d'); k.drawImage(im, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fffaf0'; k.fillRect(0, 0, AW, AH);   // the paper edge of the cut-out
        c.save(); c.beginPath(); c.rect(i * AW + 1, 1, AW - 2, AH - 2); c.clip(); for (var j = 0; j < 20; j++) { var w = j / 20 * 2 * Math.PI; c.drawImage(t, i * AW + Math.cos(w) * 6, Math.sin(w) * 6); } c.drawImage(im, i * AW, 0); c.restore();
      });
      pic('-50 -50 100 100', CW, CW, '<circle r="49" fill="' + FACE_RING[a] + '"/><circle r="43" fill="' + FACE_TINT[a] + '"/><g transform="scale(.8)">' + FACE[a] + '</g>', function (im) { c.drawImage(im, i * CW, AH); });
    });
  }
  function Cards() {   // upright cut-outs; every corner carries its place in the atlas
    var o = this, C = new THREE.Color(); o.p = []; o.u = []; o.c = [];
    o.card = function (at, w, h, lean, uv, shade) {   // at = the middle of the lower edge; lean = how far it leans back
      var sy = Math.cos(lean) * h, sz = -Math.sin(lean) * h, q = [[-w / 2, 0, 0, 0, 0], [w / 2, 0, 0, 1, 0], [w / 2, sy, sz, 1, 1], [-w / 2, sy, sz, 0, 1]]; C.set('#ffffff').multiplyScalar(shade);
      [0, 1, 2, 0, 2, 3].forEach(function (i) { var k = q[i]; o.p.push(at[0] + k[0], at[1] + k[1], at[2] + k[2]); o.u.push(uv[0] + (uv[2] - uv[0]) * k[3], uv[1] + (uv[3] - uv[1]) * k[4]); o.c.push(C.r, C.g, C.b); });
    };
    o.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); return g; };
  }
  var AX = AW * 5, AY = AH + CW, FWD = [0, Math.sin(TILT), Math.cos(TILT)];   // towards the eye: a step along it does not move a thing on the screen, only in front of the hills before it
  function figure(o, foot, a, x, z, y) {
    var i = WM.ANI.indexOf(a), uv = [i * AW / AX, 1 - AH / AY, (i + 1) * AW / AX, 1], H = 48, W = H * AW / AH;
    z += 6; foot.cone(x, z, y - .4, y + 2.6, 15.5, 14.6, FACE_RING[a], 18); foot.disc(x, z, y + 2.6, 14.6, FACE_TINT[a], 18);
    for (var k = 4; k >= 0; k--) { var d = 34 - k * .75; o.card([x, y + .6 + FWD[1] * d, z + 5 + FWD[2] * d], W, H, LEAN, uv, k ? .2 : 1); }
  }
  function signs(o, x, z, y, list) {
    var n = list.length, r = n === 1 ? 15 : n === 2 ? 13 : 12.9, off = n === 1 ? [[0, 0]] : n === 2 ? [[-14, 0], [14, 0]] : [[-13.4, 7.5], [13.4, 7.5], [0, -14]];
    list.forEach(function (a, i) { var k = WM.ANI.indexOf(a), uv = [k * CW / AX, 0, (k + 1) * CW / AX, CW / AY], h = 2 * r; for (var j = 3; j >= 0; j--) { var d = 26 - j * .9; o.card([x + off[i][0], y + FWD[1] * d, z + (off[i][1] / SQ) + r * SQ + FWD[2] * d], h, h, Math.PI / 2 - TILT, uv, j ? .32 : 1); } });
  }
  function guest(o, foot, x, X, Z) { var y = Math.max.apply(null, x.t.map(function (t) { return CO.LEVEL[t]; })) + .5; if (x.tok) figure(o, foot, x.tok, X, Z, y); else if (!x.way) signs(o, X, Z, y, x.a); }

  // ---------- the scene
  function build() {
    var bd = $('#board'), cv = document.createElement('canvas'), r; cv.id = 'vale3d'; cv.setAttribute('aria-hidden', 'true');
    try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { dead = true; return false; }
    cv.addEventListener('webglcontextlost', function (e) { if (!S || S.cv !== cv) return; e.preventDefault(); if (window.GXL3) GXL3.lost(); dead = true; leave(); if (G) render(); });
    cv.removeAttribute('data-engine');   /* three's own mark; the scenarios read it as a number of the game */
    bd.insertBefore(cv, $('#map')); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    var sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000), sun = new THREE.DirectionalLight('#fff3d8', 2.5), sky = new THREE.HemisphereLight('#f4f8ff', '#cdb48c', 1.75), t = sun.target;
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .6; sun.shadow.radius = 3; sc.add(sun, t, sky);
    var land = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cards = new THREE.MeshBasicMaterial({ vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }), plate = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    var table = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({ color: '#3a2208', opacity: .34 })); table.rotation.x = -Math.PI / 2; table.position.y = -9.2; table.receiveShadow = true; sc.add(table);
    var rest = new THREE.Group(), hot = new THREE.Group(), plates = new THREE.Group(), rings = new THREE.Group(); sc.add(plates, rest, hot, rings);
    S = { r: r, cv: cv, sc: sc, cam: cam, sun: sun, land: land, cards: cards, plate: plate, table: table, rest: rest, hot: hot, plates: plates, marks: rings, line: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false }), msig: '', sig: '', psig: '', calls: 0, tris: 0, ms: 0, builds: 0 };
    atlas(function (c) { if (!S || S.cards !== cards) return; var x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; cards.map = x; cards.needsUpdate = true; r.shadowMap.needsUpdate = true; ask(); if (G) render(); });   // the pictures of the tiles need the animals
    document.documentElement.classList.add('wm3d'); VK = SQ; UI.pans = {}; return true;
  }
  function empty(g) { g.children.slice().forEach(function (m) { g.remove(m); m.geometry.dispose(); }); }
  function leave() {
    if (!S) return; var s = S; S = null; cancelAnimationFrame(s.raf); [s.rest, s.hot, s.plates, s.marks].forEach(empty); s.table.geometry.dispose(); s.table.material.dispose(); [s.land, s.cards, s.plate, s.line].forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    s.sun.dispose(); s.r.dispose(); if (!dead) s.r.forceContextLoss(); s.cv.remove(); document.documentElement.classList.remove('wm3d'); VK = base; UI.pans = {}; album.clear();
  }
  function mesh(to, geo, mat, cast, get, order) { if (!geo.attributes.position.count) { geo.dispose(); return; } var m = new THREE.Mesh(geo, mat); m.castShadow = !!cast; m.receiveShadow = !!get; m.frustumCulled = false; m.renderOrder = order || 0; to.add(m); return m; }
  function lay() {   // build what changed: the country, the tile in hand on its spot, the open spots
    var env0 = G.seats[UI.view].env, mine = myTurn(), gh = mine && G.stage === 'tile' && UI.ghost, env = env0, hop = UI.anim && UI.anim.until > Date.now() ? UI.anim : null;
    if (gh) { env = Object.assign({}, env0); env[gh.c] = WM.cell(G.hold.tile, gh.rot); }
    var hot = gh ? gh.c : S.last && env[S.last] && UI.view === S.view ? S.last : null, dim = mine && G.stage === 'tok' && WM.tokSpots(env, G.hold.tok).length > 0, tgt = function (c) { return WM.takes(env, c, G.hold.tok); };
    if (hop) hot = hop.c;
    var sig = JSON.stringify([UI.view, hot, dim && G.hold.tok, Object.keys(env).map(function (c) { var x = env[c]; return [c, x.id, x.rot, x.tok, x.t, x.way]; })]);
    if (sig !== S.sig) {
      S.sig = sig; S.builds++; empty(S.rest); empty(S.hot); S.last = hot; S.view = UI.view;
      var P = CO.land(env, hot, function (c) { return dim && !tgt(c); }), up = new Cards(), hup = new Cards(), foot = new CO.Pile(), hfoot = new CO.Pile(), hp = hot ? pix(hot) : [0, 0]; hfoot.ox = 0;
      Object.keys(env).forEach(function (c) { var h = c === hot, p = h ? [0, 0] : pix(c); guest(h ? hup : up, h ? hfoot : foot, env[c], p[0], p[1]); });
      mesh(S.rest, P.lines.geo(), S.line, 0, 0, 1); mesh(S.hot, P.hotLines.geo(), S.line, 0, 0, 1);
      mesh(S.rest, P.still.geo(), S.land, 1, 1); mesh(S.rest, P.tall.geo(), S.land, 1, 1); mesh(S.rest, foot.geo(), S.land, 0, 1, 2); mesh(S.rest, up.geo(), S.cards, 1, 0, 2);
      S.hot.position.set(hp[0], 0, hp[1]); mesh(S.hot, P.hot.geo(), S.land, 1, 1); S.grow = mesh(S.hot, P.hotTall.geo(), S.land, 1, 1); mesh(S.hot, hfoot.geo(), S.land, 0, 1, 2); S.up = mesh(S.hot, hup.geo(), S.cards, 1, 0, 2);
      var key = gh ? gh.c + '|' + gh.rot : ''; if (gh && key !== S.key && !calm()) { var turn = S.key && S.key.split('|')[0] === gh.c ? ((gh.rot - S.key.split('|')[1] + 9) % 6 - 3) : 0; S.move = { t0: performance.now(), ms: turn ? 300 : 340, turn: turn * Math.PI / 3, from: turn ? 0 : 16, rise: 1 }; }
      if (hop && hop.k === 'drop' && !calm()) S.move = { t0: performance.now(), ms: 260, turn: 0, from: 5, rise: 0 };
      S.key = key; S.gh = !!gh; S.r.shadowMap.needsUpdate = true; S.env = env; light(env);
    }
    if (hop && hop.k === 'hop' && !calm() && S.hopped !== hop.until) { S.hopped = hop.until; S.move = { t0: performance.now(), ms: 320, turn: 0, from: 0, hop: 26 }; }
    marks(env);
    var spots = mine && G.stage === 'tile' ? WM.spotsFor(env0, G.hold.tile).filter(function (c) { return !gh || c !== gh.c; }) : G.over ? [] : WM.spots(env0), open = mine && G.stage === 'tile', ps = JSON.stringify([open, spots, UI.hov]);
    if (ps !== S.psig) { S.psig = ps; empty(S.plates); var o = new CO.Pile(); spots.forEach(function (c) { var p = pix(c), on = open && UI.hov === c, R = [], Q = []; for (var i = 0; i < 6; i++) { var a = (i - .5) * Math.PI / 3; R.push([p[0] + Math.cos(a) * 38, -8.6, p[1] - Math.sin(a) * 38]); Q.push([p[0] + Math.cos(a) * 35, -8.6, p[1] - Math.sin(a) * 35]); } for (i = 0; i < 6; i++) { var j = (i + 1) % 6; o.tri([p[0], -8.6, p[1]], Q[i], Q[j], on ? '#ffe29a' : '#eef3d6', open ? .94 : .34); o.quad(Q[i], R[i], R[j], Q[j], open ? '#6f9143' : '#a9834f', open ? 1 : .4); } }); var m = mesh(S.plates, o.geo(), S.plate); if (m) m.renderOrder = -1; }
  }
  // the rings of the map (its classes say which), laid on the land: over the hills, under the animals
  function marks(env) {
    var L = [], sum = !!$('#map .pvring:not(.brk)'), ask = !!$('#map .hx.tgt');
    $$('#map .hx, #map .ghost').forEach(function (e) {
      var c = e.getAttribute('data-c'), has = function (k) { return e.classList.contains(k); }, x = env[c]; if (!x) return;
      if (e.querySelector('.nwr')) L.push([c, '#1f5f8f', 5, 34]);
      if (has('pvlit') || sum && has('ghost')) L.push([c, '#2f6b36', 3.4, 36]);
      if (has('pvbrk')) L.push([c, '#a83a2a', 3.4, 36, [[0, .24], [.36, .6], [.72, .96]]]);
      if (has('lit') && !ask) L.push([c, '#2f6b36', 3.4, 36]);   // what just scored; not while the line asks for a ringed tile: then only the tiles to tap have rings
      if (has('tgt')) L.push([c, '#fffdf0', 8.4, 34]);   // a ring that asks to be tapped has a white edge, a keystone's rim a dark one
      if (has('tgt') || has('ghost')) L.push([c, '#f0a412', 4.2, has('ghost') && !has('tgt') ? 38 : 34]);
    });
    var sig = JSON.stringify(L); if (sig === S.msig) return; S.msig = sig; empty(S.marks); var o = new CO.Pile();
    L.forEach(function (q) { var p = pix(q[0]); CO.rim(o, p[0], p[1], q[3], 4, q[2], q[1], q[4]); });
    mesh(S.marks, o.geo(), S.line, 0, 0, 1.5);
  }
  function light(env) {   // the sun stands over the valley's upper left; its shadow map holds the whole valley
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; Object.keys(env).forEach(function (c) { var p = pix(c); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); });
    var x = (x0 + x1) / 2, z = (z0 + z1) / 2, d = Math.hypot(x1 - x0, z1 - z0) / 2 + 110, c = S.sun.shadow.camera; S.sun.position.set(x - 210, 470, z + 70); S.sun.target.position.set(x, 0, z); c.left = c.bottom = -d; c.right = c.top = d; c.near = 50; c.far = 520 + d * 2; c.updateProjectionMatrix();
  }
  function view() {   // the same pan and zoom as the map on top
    if (!S) return; var wh = boardWH(), P = UI.pan, w = wh[0] / P.z / 2, h = wh[1] / P.z / 2, x = (wh[0] / 2 - P.tx) / P.z, z = (wh[1] / 2 - P.ty) / P.z / SQ, q = Math.max(1.5, Math.min(2, devicePixelRatio || 1));
    if (S.w !== wh[0] || S.h !== wh[1] || S.q !== q) { S.w = wh[0]; S.h = wh[1]; S.q = q; S.r.setPixelRatio(q); S.r.setSize(wh[0], wh[1], false); }
    lens(x, z, w, h); ask();
  }
  function lens(x, z, w, h) { var c = S.cam; c.left = -w; c.right = w; c.top = h; c.bottom = -h; c.position.set(x, 1500 * Math.sin(TILT), z + 1500 * Math.cos(TILT)); c.lookAt(x, 0, z); c.updateProjectionMatrix(); }
  function ask() { if (S && !S.raf) S.raf = requestAnimationFrame(draw); }
  function draw(now) {
    if (!S) return; S.raf = 0; var m = S.move, g = S.hot, lift = S.gh ? 3 : 0, more = false;
    g.position.y = lift; g.rotation.y = 0; if (S.grow) S.grow.scale.y = 1; if (S.up) { S.up.position.y = 0; }
    if (m) { var k = Math.max(0, Math.min(1, (now - m.t0) / m.ms)), e = 1 - Math.pow(1 - k, 3); g.position.y = lift + m.from * (1 - e) + (m.turn ? Math.sin(k * Math.PI) * 9 : 0); g.rotation.y = -m.turn * (1 - e); if (m.rise && S.grow) S.grow.scale.y = Math.max(.05, k < .35 ? .05 : 1 - Math.pow(1 - (k - .35) / .65, 3)); if (S.up && m.hop) S.up.position.y = m.hop * (1 - k * k); if (S.up && m.turn) S.up.rotation.y = -g.rotation.y; if (k < 1) more = true; else S.move = null; S.r.shadowMap.needsUpdate = true; }
    if (S.up && !m) S.up.rotation.y = 0;
    var t0 = performance.now(); S.r.render(S.sc, S.cam); S.ms = performance.now() - t0; if (window.GXL3) GXL3.frame(); S.calls = S.r.info.render.calls; S.tris = S.r.info.render.triangles; if (more) ask();
  }

  // ---------- small pictures of the same land: the tiles in the market and in my hand, the rival's valley beside mine, my finished valley in the result window
  var album = new Map();
  function photo(env, px) {   // px = pixels per unit of the map; gives [picture, x, y, width, height] in map units, null while the animals are still being drawn
    if (!S || !S.cards.map) return null; var K = Object.keys(env), key = px + JSON.stringify(K.map(function (c) { var x = env[c]; return [c, x.id, x.rot, x.tok, x.t, x.a, x.key, x.way]; })), got = album.get(key); if (got) return got;
    var X = K.map(function (c) { return pix(c)[0]; }), Y = K.map(function (c) { return pix(c)[1] * SQ; }), x0 = Math.min.apply(null, X) - SZ - 2, x1 = Math.max.apply(null, X) + SZ + 2, y0 = Math.min.apply(null, Y) - SZ - 2, y1 = Math.max.apply(null, Y) + SZ + 6, w = x1 - x0, h = y1 - y0;
    var g = new THREE.Group(), P = CO.land(env, null, function () { return false; }), up = new Cards(), foot = new CO.Pile(), all = [S.rest, S.hot, S.plates, S.marks, S.table], r = S.r, c = S.cam, cv = document.createElement('canvas');
    K.forEach(function (c) { var p = pix(c); guest(up, foot, env[c], p[0], p[1]); });
    mesh(g, P.still.geo(), S.land, 1, 1); mesh(g, P.tall.geo(), S.land, 1, 1); mesh(g, P.lines.geo(), S.line, 0, 0, 1); mesh(g, foot.geo(), S.land, 0, 1, 2); mesh(g, up.geo(), S.cards, 1, 0, 2);
    all.forEach(function (o) { o.visible = false; }); S.sc.add(g); light(env); r.setPixelRatio(1); r.setSize(Math.round(w * px), Math.round(h * px), false);
    lens((x0 + x1) / 2, (y0 + y1) / 2 / SQ, w / 2, h / 2); r.shadowMap.needsUpdate = true; r.render(S.sc, c); cv.width = r.domElement.width; cv.height = r.domElement.height; cv.getContext('2d').drawImage(r.domElement, 0, 0);
    S.sc.remove(g); empty(g); all.forEach(function (o) { o.visible = true; }); S.w = 0; light(S.env || env); r.shadowMap.needsUpdate = true; view();
    if (album.size > 60) album.clear(); got = [cv.toDataURL(), x0, y0, w, h]; album.set(key, got); return got;
  }
  function image(q) { return '<image href="' + q[0] + '" x="' + q[1].toFixed(1) + '" y="' + q[2].toFixed(1) + '" width="' + q[3].toFixed(1) + '" height="' + q[4].toFixed(1) + '"/>'; }
  function pic(t, s, rot) {   // one tile, as large as the flat drawing of mkTile
    var q = s !== SZ && photo({ '0,0': WM.cell(t, t.t.length > 1 ? (rot == null ? 1 : rot) : 0) }, 4), w = SZ * SQ3; return q ? '<svg viewBox="' + (-w / 2 - 3) + ' -43 ' + (w + 6) + ' 94" aria-hidden="true">' + image(q) + '</svg>' : '';   // SZ = the rule book's pages, which stay flat like the drawings beside them
  }
  function rival(env, ring, nx) {   // a rival's valley, the cells he changed ringed
    var q = photo(env, 3), b, out = ''; if (!q) return ''; b = [q[1], q[2], q[1] + q[3], q[2] + q[4]]; KY = VK;
    var hex = function (c, cls, s, more) { var p = mpix(c); return '<polygon class="' + cls + '" points="' + poly(p[0], p[1], s, [0, 1, 2, 3, 4, 5]) + '"' + (more || '') + '/>'; };
    if (nx) { var p = mpix(nx); b = [Math.min(b[0], p[0] - 44), Math.min(b[1], p[1] - 44), Math.max(b[2], p[0] + 44), Math.max(b[3], p[1] + 44)]; out += '<g data-c="' + nx + '">' + hex(nx, 'plot3', SZ - 1, ' fill="#fff6df" stroke="#1f5f8f" stroke-width="4"') + '</g>'; }
    out += image(q); Object.keys(env).forEach(function (c) { out += '<g data-c="' + c + '">' + hex(c, 'hit3', SZ - 1, ' fill="transparent"') + (env[c].way ? waySvg(env[c].way, mpix(c)[0], mpix(c)[1] - 3, 26) : '') + (ring.indexOf(c) >= 0 ? hex(c, 'nwr', SZ - 3) : '') + '</g>'; }); KY = 1;
    return '<svg viewBox="' + [b[0], b[1], b[2] - b[0], b[3] - b[1]].map(Math.round).join(' ') + '" aria-hidden="true">' + out + '</svg>';
  }
  function finished() { var v = G && rival(G.seats[meSeat()].env, []); return v ? '<div class="vfin">' + v + '</div>' : ''; }

  var WHEAT = '<path d="M12 23V6M5 23V11M19 23V11" stroke="#8a6414" stroke-width="2.4" stroke-linecap="round"/><path d="M12 1q4 5 0 11q-4-6 0-11ZM5 6q4 5 0 10q-4-5 0-10ZM19 6q4 5 0 10q-4-5 0-10Z" fill="#a87414"/>';   // the flat map's field pattern, cut this small, looks like bricks
  // ---------- the point badge of an open spot, with the reason under it: the land that grows or the animal that scores
  function badge(env, p, best, c) {
    var parts = pvTile(env, G.hold.tile, c, best.rot).parts.filter(function (x) { return x.t || x.a; }).slice(0, 2), d = best.d, k = Math.min(1, 1.25 / (UI.pan.z || 1)); if (!d) return '';
    var t = (d > 0 ? '+' : '−') + Math.abs(d), out = '<g class="pvb spot3' + (d < 0 ? ' dn' : '') + '" data-c="' + c + '" transform="translate(' + p[0].toFixed(1) + ',' + (p[1] + 4).toFixed(1) + ') scale(' + k.toFixed(3) + ')"><text y="-3" text-anchor="middle">' + t + '</text>';
    parts.forEach(function (x, i) { var X = (i - (parts.length - 1) / 2) * 23; out += x.t ? '<polygon points="' + poly(X, 12, 11, [0, 1, 2, 3, 4, 5]) + '" fill="' + TER_FLAT[x.t] + '" stroke="' + TER_BAND[x.t] + '" stroke-width="2.4"/><g transform="translate(' + (X - 7.2) + ',4.4) scale(.6)">' + (x.t === 'meadow' ? WHEAT : TER_PAT[x.t]) + '</g>' : tokenSvg(x.a, X, 12, 11, ' sm'); });
    return out + '</g>';
  }
  var css = document.createElement('style'); css.textContent = '#vale3d{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.wm3d #map .hit3{fill:transparent}.wm3d #map .spot,.wm3d #map .spot.hov,.wm3d #map .plot{fill:transparent;stroke:none}.wm3d #map.dimtok .hx:not(.tgt){opacity:1}.wm3d #map .ring,.wm3d #map .gring,.wm3d #map .nwr,.wm3d #map .pvring{stroke:none}.vfin svg{display:block;margin:6px auto 2px;width:100%;height:min(24vh,300px)}@media(max-width:700px){.vfin{order:9}}.pvb.spot3 text{font:800 21px var(--font);fill:var(--ink);stroke:#f7f8e6;stroke-width:4px;paint-order:stroke;stroke-linejoin:round}.pvb.spot3.dn text{fill:var(--go)}'; document.head.appendChild(css);
  return {
    ready: function () { return !dead && $('#start').hidden && (S || build()); },   // asked by drawMap: true = the country is drawn here
    tile: function (x, y) { return '<polygon class="hit3" points="' + poly(x, y, SZ - 1, [0, 1, 2, 3, 4, 5]) + '"/>'; },
    badge: badge, pic: pic, rival: rival, finished: finished, lay: function () { if (S) lay(); }, view: view, leave: leave, off: function () { leave(); dead = true; if (G) render(); }, S: function () { return S; },
    stats: function () { return S && { calls: S.calls, tris: S.tris, ms: S.ms, q: S.q, builds: S.builds, geo: S.r.info.memory.geometries, tex: S.r.info.memory.textures }; }
  };
})();
(function () {
  if (window.GXL3 && !GXL3.may()) return;
  if (window.GXL3) GXL3.run(function () { VALE3D.off(); }, function () { var s = VALE3D.S(); return !!(s && s.move); });
  new MutationObserver(function () { if (!$('#start').hidden) VALE3D.leave(); }).observe($('#start'), { attributes: true, attributeFilter: ['hidden'] });
  addEventListener('pagehide', function () { VALE3D.leave(); }); addEventListener('pageshow', function (e) { if (e.persisted && G) render(); });
  VALE = VALE3D; if (G && $('#start').hidden) { render(); fitView(true, true); }
})();
