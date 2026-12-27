/* Twin Thrones in 3D (loaded by look3d.js): my city left, the rival's right, the war road between the two gates.
   It only looks: it reads TT_UI.U.G and what the table shows right now, and never touches a rule. The pyramid, prices, buttons and texts stay the flat table.
   What it says at one glance: how far the front is from a gate, and what each city is made of (one quarter a colour). It takes the place of the war track only:
   the score, the symbols and both rows of built cards stay where today's table has them.
   World: one step of the war track = 1, the road lies on z 0, up = y, my city at -x. The camera never moves. (FLAG: DEFAULT_3D in look3d.js) */
(function () { 'use strict';
  if (!window.TT_UI || !window.TT3P || window.GXL3 && !GXL3.may()) return;
  var T = THREE, Q = TT3P, UI = TT_UI, U = UI.U, E = UI.E, el = UI.$, ELEV, SINE, DIST = 300;
  var app = document.querySelector('.gx-app'), board = el('board'), on = false, dead = false, S3 = null, dirty = 0, last = 0, draws = 0;
  var still = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || typeof window.AIDELAY === 'number' && window.AIDELAY < 60; };
  var wide = function () { return innerWidth >= 1000; }, soft = function (t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  var css = document.createElement('style'); css.textContent = [
    '#cities3{position:absolute;left:0;z-index:0;display:none;pointer-events:none}.tt3 #cities3{display:block}#lay3{display:none}.tt3 #lay3{display:block;position:absolute;inset:0;z-index:3;pointer-events:none}',
    '.tt3 #board{overflow:visible}.tt3 #bd{z-index:1}.tt3 .gx-bar{background:none!important;border-color:transparent;box-shadow:none;pointer-events:none}.tt3 .gx-bar>*{pointer-events:auto}.tt3 .gx-bar h1,.tt3 .tokrow .tl{color:#fff!important;text-shadow:0 1px 3px #10240f,0 0 8px #10240f,0 0 3px #10240f}',
    '.tt3 #bd#bd #mil{height:84px;background:none!important;box-shadow:none;border-radius:0}.tt3 #mil .cells,.tt3 #mil #pawn,.tt3 #mil .mm{visibility:hidden}',
    '.tt3 #mil .mend{top:auto!important;bottom:0;left:0;padding:1px 7px;border-radius:7px;color:#fff!important;text-shadow:none;line-height:16px!important;background:var(--riv)}.tt3 #mil .mend.r{left:auto;right:0;background:var(--you)}.tt3 #mil .tg{top:auto!important;bottom:var(--roady)!important;margin-bottom:-13px;filter:drop-shadow(0 1px 1px rgba(43,29,14,.6))}.tt3 #mil .mend.off3{visibility:hidden}',
    '#war3{position:absolute;white-space:nowrap;font-weight:800;box-sizing:border-box;font-size:14px;color:#2b1d0e;box-shadow:0 0 0 2px #2b1d0e,0 2px 4px rgba(0,0,0,.4);height:18px;line-height:18px;padding:0 8px;border-radius:7px;background:#fff8e4}#war3.k0{color:#fff;background:var(--you)}#war3.k1{color:#fff;background:var(--riv)}#war3.near{box-shadow:0 0 0 3px #f2c230,0 2px 6px rgba(0,0,0,.5)}',
    '.hot3{position:absolute;pointer-events:auto;cursor:pointer;background:none;border:0;padding:0}.hot3:focus-visible{outline:3px solid #f2c230}',
    '#res .end3{display:block;width:100%;border-radius:10px}#res:has(.end3) .rcity{display:none}',
    /* the pyramid keeps the height it needs to show every price */ '@media (max-width:999px){.tt3 #bd#bd #mil{height:77px;margin-bottom:-4px}.tt3 #bd#bd>#s1{padding:2px 6px;gap:1px;margin-bottom:-3px}.tt3 #bd#bd>#s1 .tab{min-height:38px;height:38px}}',
    /* the laptop: the cards of the pyramid are never smaller than on the flat table; the order's place, the gaps and the land above the road give the height */
    '@media (min-width:1000px){.tt3 #bd#bd:not(.drafting){row-gap:6px;padding-bottom:6px}.tt3 #bd#bd:not(.drafting)>#slip{height:134px;padding-bottom:4px}.tt3 #bd#bd:not(.drafting)>#instr{height:48px;min-height:48px;margin-top:4px}.tt3 #zoom#zoom .lift.lift{padding:4px 12px}.tt3 #zoom#zoom .zb3 .zb{min-height:56px!important;height:56px!important}.tt3 #zoom#zoom .zhd>.zone,.tt3 #zoom#zoom .zhd>.zone.long{font-size:17px;line-height:1.15}.tt3 #zoom .zone>b{font-size:18px}.tt3 #zoom#zoom .zhd>span:not([class]){font-size:18px;line-height:1.15}}',
    '@media (min-width:1000px) and (max-height:900px){.tt3 #bd#bd:not(.drafting){row-gap:4px;padding-bottom:4px}.tt3 #bd#bd:not(.drafting)>#slip{height:118px}.tt3 #bd#bd:not(.drafting)>#instr{height:44px;min-height:44px}.tt3 #zoom#zoom .zb3 .zb{min-height:52px!important;height:52px!important}.tt3 #zoom#zoom .zhd>.zone,.tt3 #zoom#zoom .zhd>.zone.long{font-size:16px;line-height:1.12}.tt3 #zoom .zone>b{font-size:17px}.tt3 #zoom#zoom .zhd>span:not([class]){font-size:16px}}',
    '@media (min-width:1000px){.tt3 #bd#bd #mil{height:94px}.tt3 #mil .mend{font-size:17px!important;line-height:20px!important}#war3{font-size:17px;height:22px;line-height:22px}}',
    '@media (min-width:1000px) and (max-height:900px){.tt3 #bd#bd #mil{height:64px}}'].join('\n');
  document.head.appendChild(css);

  // ---------- one renderer for as long as a game is on the table
  function open3() {
    var cv = document.createElement('canvas'); cv.id = 'cities3'; cv.setAttribute('aria-hidden', 'true'); board.insertBefore(cv, board.firstChild);
    var r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { cv.remove(); if (window.GXL3) GXL3.lost(); dead = true; return false; }
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.setClearColor('#5d7a48');
    var sc = new T.Scene(), sun = new T.DirectionalLight('#fff1d2', 2.7); sc.add(new T.HemisphereLight('#dcecff', '#a08a5c', 1.55), sun, sun.target);
    sun.position.set(-16, 26, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 2.5;
    var lay = document.createElement('div'); lay.id = 'lay3'; lay.innerHTML = [0, 1].map(function (p) { return '<button class="hot3" data-city="' + p + '" aria-label="' + (p ? 'Rival city' : 'Your city') + ': cards built"></button>'; }).join('') + '<span id="war3"></span>';
    el('bd').insertAdjacentElement('afterend', lay);
    S3 = { r: r, cv: cv, sc: sc, sun: sun, lay: lay, cam: new T.PerspectiveCamera(2, 2, DIST - 60, DIST + 80), mat: new T.MeshLambertMaterial({ vertexColors: true }), city: [null, null], moving: [], war: null, at: null, land: null };
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (S3 && S3.cv === cv) { if (window.GXL3) GXL3.lost(); dead = true; close3(); } });
    S3.ro = new ResizeObserver(function () { if (S3) S3.fit = ''; }); S3.ro.observe(board); return true;
  }
  function close3() {
    if (!S3) return; var o = S3; S3 = null; on = false; app.classList.remove('tt3'); o.ro.disconnect();
    o.sc.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); if (m.shadow && m.shadow.map) m.shadow.map.dispose(); });
    o.mat.dispose(); o.r.dispose(); if (!o.r.getContext().isContextLost()) o.r.forceContextLoss(); o.cv.remove(); o.lay.remove(); if (U.G && !el('bd').classList.contains('drafting')) UI.renderPyr();
  }
  function solid(g, shade) { var m = new T.Mesh(g, S3.mat); m.castShadow = shade !== 0; m.receiveShadow = true; m.frustumCulled = false; return m; }
  function swap(k, m) { if (S3[k]) { S3.sc.remove(S3[k]); S3[k].geometry.dispose(); } S3[k] = m; S3.sc.add(m); }

  // ---------- where everything stands: read from the flat table, so that a step of the road is a step of the war track
  function fit3() {
    var m = el('mil').getBoundingClientRect(), b = board.getBoundingClientRect(), W = wide(), u = m.width / 19, key = [m.left, m.top, m.width, b.width, b.height].join();
    if (key === S3.fit) return false; S3.fit = key; ELEV = (W ? 25 : 32) * Math.PI / 180; SINE = Math.sin(ELEV);
    var roadY = m.bottom - (W ? innerHeight > 900 ? 42 : 38 : 28), H = m.bottom + (W ? 3 : 1), low = W ? Math.min(1, H / u / 3) : 1;   /* low: less land above the road, lower houses */ S3.L = { u: u, W: W, f: W ? .62 : 1, z1: W ? -1.25 + (1 - low) * .6 : -1.7, zw: W ? -2.45 + (1 - low) * 2.2 : -3.35, kc: W ? .78 * low : 1.22, kw: W ? .66 * low : 1 };   /* f: how big a man, a gate and the road's width are; quarters and wonders stand in two rows behind the road */
    app.style.setProperty('--roady', (m.bottom - roadY) + 'px');
    S3.cv.style.top = -b.top + 'px'; S3.cv.style.width = b.width + 'px'; S3.cv.style.height = H + 'px'; S3.top = b.top; S3.W = b.width; S3.H = H;
    S3.r.setPixelRatio(Math.max(1.5, Math.min(2, devicePixelRatio || 1))); S3.r.setSize(b.width, H, false);
    look3(b.width, H, H / u, b.width / 2 - (m.left - b.left + m.width / 2), H / 2 - roadY, 0, 0);
    var far = b.width / u / 2 + 2, h = S3.sun.shadow.camera; h.left = -far; h.right = far; h.top = 15; h.bottom = -15; h.near = 1; h.far = 80; h.updateProjectionMatrix();
    var at = function (e, x, z, w, d) { var a = spot3(x - w / 2, 0, z - d / 2), q = spot3(x + w / 2, 0, z + d / 2); e.style.left = a.x + 'px'; e.style.top = Math.max(2, a.y - S3.top) + 'px'; e.style.width = q.x - a.x + 'px'; e.style.height = q.y - S3.top - Math.max(2, a.y - S3.top) + 'px'; };
    S3.lay.querySelectorAll('.hot3').forEach(function (e, p) { at(e, (p ? 1 : -1) * 4.7, (S3.L.z1 + S3.L.zw) / 2 - .3, 7.8, S3.L.z1 - S3.L.zw + 1); });
    S3.city.forEach(function (c) { if (c) { S3.sc.remove(c.all); c.all.geometry.dispose(); } }); S3.city = [null, null]; S3.moving.forEach(function (q) { S3.sc.remove(q.m); q.m.geometry.dispose(); }); S3.moving = [];
    country(); dirty = 2; return true;
  }
  // the eye: far away and still; tall = how many steps of the road fit into the height
  function look3(w, h, tall, dx, dy, x, y) { var c = S3.cam; c.aspect = w / h; c.fov = 2 * Math.atan(tall / 2 / DIST) * 180 / Math.PI; c.position.set(x, y + DIST * SINE, DIST * Math.cos(ELEV)); c.lookAt(x, y, 0); c.setViewOffset(w, h, dx, dy, w, h); c.updateMatrixWorld(); c.updateProjectionMatrix(); }
  function spot3(x, y, z) { var v = new T.Vector3(x, y, z).project(S3.cam); return { x: (v.x + 1) / 2 * S3.W, y: (1 - v.y) / 2 * S3.H }; }

  // ---------- the land: hexes, the road with its nineteen steps, a river under the middle, woods and hills behind
  var GREENS = ['#8c9d4a', '#95a652', '#839445', '#90a14e'], SANDS = ['#e6cf9c', '#ecd8aa', '#dfc790'], ROADR = ['#e9a896', '#f0b7a6'], ROADB = ['#9cc0ea', '#aecbee'];
  function chance(n) { return function () { n = n * 16807 % 2147483647; return n / 2147483647; }; }
  function inTown(x, z) { var L = S3.L, a = Math.abs(x); return a > .7 && a < 8.9 && z > L.zw - .9 && z < -.6; }
  function country() {
    var S = Q.piece(), L = S3.L, r = chance(77), R = .8, w = R * 1.732, x1 = S3.W / L.u / 2 + 3, zb = Math.min(-13, -(S3.H / L.u) / SINE - 3), zf = 3, i, j, z;
    Q.box(S, 0, -.6, (zb + zf) / 2, 2 * x1 + 6, .5, zf - zb + 6, '#6f8040');
    var river = function (z) { return Math.sin(z * .55) * .8; };
    for (j = 0, z = zb; z < zf; j++, z += R * 1.5) for (i = -Math.ceil(x1 / w); i <= x1 / w; i++) {
      var x = i * w + (j & 1 ? w / 2 : 0), t = r(), wet = Math.abs(x - river(z)) < 1.15, c = wet ? (t < .5 ? '#4fa3cc' : '#5cb0d6') : inTown(x, z) ? SANDS[t * 3 | 0] : GREENS[t * 4 | 0];
      Q.drum(S, 6, x, -.4, z, R * .995, R * .97, wet ? .28 : .4, c, 0, 1, 1);
      if (wet || inTown(x, z) || inTown(x, z - .9) || Math.abs(z) < 1.6 || z > 1) continue; var q = r(), far = z < L.zw - .8;
      if (q < (far ? .5 : .2)) { Q.stand(S, x, 0, z, 1 + r() * .7); Q.fir(S, 0, 0, 2.1, r() < .5 ? '#3a9a55' : '#2f8450'); if (far && r() < .6) Q.fir(S, .5, .3, 1.6, '#3a9a55'); }
      else if (q < (far ? .6 : .24)) { Q.stand(S, x, 0, z, 1 + r()); Q.boulder(S, 0, 0, 2.4, '#a3a8ae'); } Q.stand(S, 0, 0, 0);
    }
    for (i = -9; i <= 9; i++) { var e = Math.abs(i) === 9, col = i === 0 ? '#fff8e6' : e ? (i < 0 ? '#1f66b5' : '#bb3527') : (i < 0 ? ROADR : ROADB)[Math.abs(i) & 1]; Q.box(S, i, -.1, 0, .95, .17, 1.62 * (L.W ? .74 : 1), col); }
    [-.98, .98].forEach(function (z) { Q.box(S, 0, -.1, z * (L.W ? .74 : 1), 19.2, .24, .16, '#b9ad93'); });
    swap('land', solid(Q.join([S])));
    if (!S3.gate) S3.gate = [Q.gate(0, 0, Q.KIND.blue), Q.gate(0, 1, Q.KIND.red)].map(function (g) { var m = solid(Q.join([g])); S3.sc.add(m); return m; }); S3.gate.forEach(function (m, p) { m.position.x = p ? 9.02 : -9.02; m.scale.setScalar(L.f); });
    if (!S3.squad) { S3.squad = ['#2f74c0', '#c9372c'].map(function (c) { var m = new T.InstancedMesh(Q.join([Q.soldier(c)]), S3.mat, 14); m.castShadow = true; m.frustumCulled = false; S3.sc.add(m); return m; }); S3.front = ['#2f74c0', '#c9372c', '#fff4d6'].map(function (c) { var m = solid(Q.join([Q.front(c)])); S3.sc.add(m); return m; }); }
    S3.at = null;
  }

  // ---------- a city: wonders behind, in front of them one quarter a colour; a quarter shows its three newest cards, so every card that is built rises somewhere
  var QUARTER = { red: 0, yellow: 1, blue: 2, green: 3, purple: 4, senate: 4, brown: 5, grey: 5 }, IN3 = [[0, 0, 1], [-.36, -.62, .8], [.36, -.62, .8]];
  function placeOf(p, q, n) { var L = S3.L, s = p ? 1 : -1, w = IN3[n], k = L.W ? .9 : 1; return [s * (7.95 - q * 1.32) + w[0], L.z1 + w[1] * k, L.kc * w[2]]; }
  function want3(p) { var G = U.G, P = G.players[p], cap = E.cap(G); return { cards: P.cards.slice(), won: P.wonders.map(function (w) { return w.id + (w.card ? '*' : G.built >= cap ? '-' : ''); }) }; }
  function city3(p, now) {
    var w = want3(p), sig = JSON.stringify(w), c = S3.city[p], L = S3.L, s = p ? 1 : -1; if (c && c.sig === sig && c.G === U.G) return;
    var fresh = !c || c.G !== U.G, quick = fresh || still(); if (fresh) { if (c) { S3.sc.remove(c.all); c.all.geometry.dispose(); S3.moving = S3.moving.filter(function (q) { if (q.p !== p) return true; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); } c = S3.city[p] = { G: U.G, piece: {}, all: null }; }
    var keep = {};
    w.won.forEach(function (t, i) { var id = t.replace(/[*-]$/, ''), up = /\*$/.test(t), k = 'w' + i + t; keep[k] = 1; if (c.piece[k]) return; var x = s * (7.35 - (i % 4) * 1.95), z = L.zw + (i > 3 ? .8 : 0), sz = L.kw;
      if (up) { c.piece[k] = Q.wonder(id, x, z, sz); if (!quick) c.piece[k].forEach(function (S, n) { rise3(p, S, now + 420 + n * 620, 560, n ? 1.1 * sz : .8 * sz, k); }); } else c.piece[k] = [Q.plinth(Q.piece(), x, z, sz, /-$/.test(t) ? 2 : 1)]; });
    var has = [0, 0, 0, 0, 0, 0], now3 = {}; w.cards.forEach(function (id) { var q = QUARTER[UI.BY[id].col]; if (q == null) q = 4; now3[q + '.' + has[q]++ % 3] = id; });
    Object.keys(now3).forEach(function (at) { var id = now3[at], k = 'c' + id; keep[k] = 1; if (c.piece[k]) return; var q = placeOf(p, +at[0], +at[2]); c.piece[k] = [Q.card(UI.BY[id], q[0], q[1], q[2])]; if (!quick) rise3(p, c.piece[k][0], now + 480, 620, 1.15 * q[2], k); });
    Object.keys(c.piece).forEach(function (k) { if (keep[k]) return; delete c.piece[k]; S3.moving = S3.moving.filter(function (q) { if (q.p !== p || q.k !== k) return true; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); });
    c.sig = sig; settle3(p); dirty = 2;
  }
  function rise3(p, S, t, ms, h, k) { var m = solid(Q.join([S])); m.position.y = -h * 1.4; m.visible = false; S3.sc.add(m); S3.moving.push({ p: p, S: S, m: m, t: t, ms: ms, h: h * 1.4, k: k }); }
  // everything that stands still is one drawing
  function settle3(p) { var c = S3.city[p], busy = S3.moving.map(function (q) { return q.S; }), l = []; Object.keys(c.piece).forEach(function (k) { c.piece[k].forEach(function (S) { if (busy.indexOf(S) < 0) l.push(S); }); }); if (c.all) { S3.sc.remove(c.all); c.all.geometry.dispose(); } c.all = solid(Q.join(l)); S3.sc.add(c.all); }

  // ---------- the front: both squads stand at the field mark; who leads has more men and has marched further
  var mat4 = new T.Matrix4(), rot3 = new T.Quaternion(), UPY = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), s3 = new T.Vector3();
  function squads(x, walk, now) {
    var f = S3.L.f; S3.front.forEach(function (m, i) { m.scale.setScalar(f); m.position.set(x, .08, -.1); m.visible = i === (Math.abs(x) < .5 ? 2 : x > 0 ? 0 : 1); }); [0, 1].forEach(function (p) { var s = p ? 1 : -1, lead = -s * x, n = Math.round(Math.max(2, Math.min(12, 4 + lead * (lead > 0 ? .9 : .3)))), m = S3.squad[p]; m.count = n; s3.setScalar(1.12 * f);
      for (var i = 0; i < n; i++) { var col = i / 2 | 0, bob = walk ? Math.abs(Math.sin(now / 90 + i * 1.7)) * .14 : 0; rot3.setFromAxisAngle(UPY, -s * .5); v3.set(x + s * (.62 + col * .47) * f, .07 + bob * f, ((i & 1 ? .42 : -.34) + (col & 1 ? .12 : 0)) * f); m.setMatrixAt(i, mat4.compose(v3, rot3, s3)); } m.instanceMatrix.needsUpdate = true; });
  }
  function warWords(v) {
    var e = el('war3'), G = U.G, ns = G.rule && G.rule.noSudden, n = 9 - Math.abs(v), k = v > 0 ? 0 : 1, mine = U.mode === 'cpu', m = el('mil').getBoundingClientRect(), W = S3.L.W;
    e.textContent = v === 0 ? (ns ? 'The front is in the middle' : '9 steps to each gate') : ns ? Math.abs(v) + (Math.abs(v) === 1 ? ' step' : ' steps') + ' forward' : !n ? 'The gate has fallen' : n + (n === 1 ? ' step' : ' steps') + (v > 0 ? (mine ? ' to win' : ' to the red gate') : mine ? ' to your gate' : ' to the blue gate');
    e.className = (v === 0 ? '' : 'k' + k) + (n <= 4 && !ns ? ' near' : ''); var w = e.offsetWidth, x = m.left + m.width * (v + 9.5) / 19 - w / 2; x = Math.max(m.left + 2, Math.min(m.right - w - 2, x)); e.style.left = x + 'px'; e.style.top = m.bottom - S3.top - (W ? 22 : 18) + 'px';
    [].forEach.call(document.querySelectorAll('#mil .mend'), function (q) { var r = q.getBoundingClientRect(); q.classList.toggle('off3', r.right > x - 6 && r.left < x + w + 6); });
  }
  function front3(now) {
    var d = U.disp, v = d && d.mil != null ? d.mil : U.G.mil; if (S3.warG !== U.G || S3.at == null || still()) { S3.warG = U.G; if (S3.at !== v || S3.goal !== v) { S3.at = S3.goal = v; squads(v, 0, now); gates3(v); warWords(v); dirty = 2; } return; }
    if (S3.goal !== v) { S3.goal = v; S3.from = S3.at; S3.t0 = now; warWords(v); }
    if (S3.at !== v) { var t = (now - S3.t0) / (500 + 420 * Math.abs(v - S3.from)); S3.at = t >= 1 ? v : S3.from + (v - S3.from) * soft(t); squads(S3.at, t < 1, now); gates3(S3.at); dirty = 1; }
  }
  // the army stands in the gate: the gate falls outward
  function gates3(v) { S3.gate.forEach(function (m, p) { var t = soft((p ? v : -v) * 2 - 17); m.rotation.z = (p ? -1 : 1) * 1.3 * t; }); }

  // ---------- the end: a picture of the winner's finished city, or of the gate that fell, on the result card
  function end3() {
    var card = el('rcity'), G = U.G, war = G.reason === 'military', p = G.winner < 0 ? 0 : G.winner; if (!card || card.nextElementSibling.className === 'end3') return;
    var w = 1000, h = 500, side = war ? 1 - p : p, L = S3.L, im = document.createElement('img'), old = ELEV, sun = S3.sun.shadow.camera; ELEV = 27 * Math.PI / 180; SINE = Math.sin(ELEV); S3.r.setPixelRatio(1); S3.r.setSize(w, h, false);
    var span = war ? L.W ? 6.8 : 8.5 : L.W ? 8.4 : 9; look3(w, h, span / 2, 0, 0, (side ? 1 : -1) * (war ? 7.6 : 4.7), war ? .75 : L.W ? 1.25 : 1.45); S3.r.shadowMap.needsUpdate = true; S3.r.render(S3.sc, S3.cam);
    im.className = 'end3'; im.alt = war ? 'The gate has fallen' : 'The finished city'; im.src = S3.cv.toDataURL('image/jpeg', .9); card.insertAdjacentElement('afterend', im); ELEV = old; SINE = Math.sin(old); S3.fit = ''; }
  // there is no pawn here: the words speak of the army
  var PAWN = /\b(?:war |conflict )?pawn\b/gi;
  function words3(n) { if (n.nodeType === 3) { if (/pawn/i.test(n.data)) n.data = n.data.replace(PAWN, function (w) { return w[0] < 'a' ? 'Army' : 'army'; }); } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName) && /pawn/i.test(n.textContent)) n.childNodes.forEach(words3); }
  function room3() { return innerHeight >= 600 && (wide() || innerWidth < innerHeight); }   // else the flat table stays
  if (room3()) words3(document.body);   // the list of lessons and the title too
  new MutationObserver(function (l) { if (!dead && room3()) l.forEach(function (m) { if (m.type === 'characterData') words3(m.target); else m.addedNodes.forEach(words3); }); }).observe(document.body, { childList: true, characterData: true, subtree: true });

  function tick3() {
    requestAnimationFrame(tick3); var now = performance.now(), G = U.G, bd = el('bd');
    var go = !!G && !dead && el('start').hidden && el('mil') && !bd.classList.contains('drafting') && room3();
    if (!go) { if (S3 && !el('start').hidden) close3(); else if (on) { on = false; app.classList.remove('tt3'); if (G && !bd.classList.contains('drafting') && el('mil')) UI.renderPyr(); } return; }
    if (!S3 && !open3()) return; if (!on) { on = true; app.classList.add('tt3'); S3.fit = ''; fit3(); UI.renderPyr(); UI.dock(); words3(document.body); }
    if (now - last > 120 || S3.moving.length) { last = now; fit3(); city3(0, now); city3(1, now); }
    front3(now);
    if (S3.moving.length) { var done = {}; S3.moving = S3.moving.filter(function (q) { var t = (now - q.t) / q.ms; q.m.visible = t > 0; q.m.position.y = -q.h * (1 - soft(t)); if (t < 1) return true; done[q.p] = 1; S3.sc.remove(q.m); q.m.geometry.dispose(); return false; }); Object.keys(done).forEach(function (p) { settle3(+p); }); dirty = 2; }
    if (G.over && !el('res').hidden && S3.at === S3.goal && !S3.moving.length) end3();
    if (dirty) { S3.r.shadowMap.needsUpdate = true; S3.r.render(S3.sc, S3.cam); dirty--; draws++; if (window.GXL3) GXL3.frame(); }
  }
  function moving3() { return S3 ? S3.moving.length + (S3.at !== S3.goal ? 1 : 0) : 0; }
  if (window.GXL3) GXL3.run(function () { dead = true; close3(); }, function () { return !!(U.busy || moving3()); });
  window.TT3D = { info: function () { return S3 && { draws: draws, calls: S3.r.info.render.calls, tris: S3.r.info.render.triangles, geo: S3.r.info.memory.geometries, tex: S3.r.info.memory.textures, h: S3.H }; }, on: function () { return on; }, moving: moving3, stir: function () { dirty = 1; }, lose: function () { S3.r.forceContextLoss(); }, close: close3 };
  requestAnimationFrame(tick3);
})();
