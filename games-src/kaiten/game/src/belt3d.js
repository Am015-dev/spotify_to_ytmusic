/* The conveyor belt restaurant in 3D (?look=3d). Drawing only: it reads the boxes the page has laid out (PX.objs, PX.seats, the reveal stage) and never
   writes a rule. Loaded on demand as models/belt3d.js = three.js + dishes3d.js + this file (build.py).
   One fixed camera, a diner's view: my counter in front, the belt behind it, the rivals across the belt. Every dish stands exactly in the box of its button:
   spot() finds the place in the room that lies under a point of the screen, so names, points and touch stay where they are. */
var BELT3D = { on: false, dead: false, calls: 0, tris: 0, stats: function () { return { on: BELT3D.on, calls: BELT3D.calls, tris: BELT3D.tris, pr: K3.r ? K3.r.getPixelRatio() : 0, ms: Math.round(K3.ms || 0) }; } };
var K3 = { r: null, ride: null, bx: 0, sig: '', pods: null, t: 0 };
(function () {
  if (window.GXL3 && !GXL3.may()) return;
  var FOV = 21, TILT = 57 * Math.PI / 180, S = Math.sin(TILT), C = Math.cos(TILT), LEAN = -27 * Math.PI / 180, CAP = 90;
  var H = { table: 0, seat: 12, belt: 22, stage: 74 };   // how high things stand, in px
  var root = document.documentElement, V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  /* ---------- the room under a point of the screen ---------- */
  var foc = function () { return K3.h / 2 / Math.tan(FOV * Math.PI / 360); };
  function spot(x, y, h) {   // screen px -> place at height h, and how big one px is there
    var f = foc(), a = x - K3.w / 2, b = K3.h / 2 - y;                       // the ray: a right, b up, f ahead
    var dy = b * C - f * S, dz = -b * S - f * C, t = (h - f * S) / dy;
    return { x: a * t, y: h, z: f * C + dz * t, k: t };
  }

  /* ---------- pictures ---------- */
  function canvasTex(w, h, paint, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function planks(x, w, h) {   // the restaurant's long table: dark, quiet wood, so that plates and trays stand out
    var n = 4, rnd = function (i) { var v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
    for (var i = 0; i < n; i++) {
      var y = i * h / n, l = 25 + rnd(i) * 5; x.fillStyle = 'hsl(21,42%,' + l + '%)'; x.fillRect(0, y, w, h / n);
      for (var j = 0; j < 26; j++) { x.strokeStyle = 'hsla(18,45%,' + (rnd(i * 50 + j) > .5 ? l - 7 : l + 5) + '%,.35)'; x.lineWidth = 1 + rnd(j) * 1.6; var yy = y + rnd(i * 9 + j * 3) * h / n, b = rnd(j + i) * 7 - 3; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(w * .3, yy + b, w * .7, yy - b, w, yy); x.stroke(); }
      x.fillStyle = 'rgba(24,9,4,.75)'; x.fillRect(0, y, w, 3);
    }
  }
  function belt6(x, w, h) {   // six links, each with one of the painted dishes of today's belt, pale like an old print: the belt is never a bare grey field
    var im = PX.img.belt, l = w / 6; for (var i = 0; i < 6; i++) { x.save(); x.beginPath(); x.rect(i * l, 0, l, h); x.clip(); x.translate(i * l, 0); slats(x, l, h); x.restore(); }
    if (!im) return; var q = im.height / 256, c = document.createElement('canvas'), y = c.getContext('2d'); c.width = c.height = 128; x.globalAlpha = .2;
    [170, 490, 782, 1072, 1378, 1700].forEach(function (m, i) { y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, 128, 128); y.drawImage(im, (m - 128) * q, 4 * q, 256 * q, 248 * q, 0, 2, 128, 124); y.globalCompositeOperation = 'destination-in'; var g = y.createRadialGradient(64, 64, 30, 64, 64, 62); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = g; y.fillRect(0, 0, 128, 128); x.drawImage(c, i * l + l * .12 - (i % 2 ? 0 : l * .1), h * (i % 2 ? .54 : .1), l * .72, l * .72); });
    x.globalAlpha = 1;
  }
  function slats(x, w, h) {   // one link of the belt: two flat plates with a fine straight joint, quiet behind the dishes
    for (var s = 0; s < 2; s++) {
      var ox = s * w / 2, g = x.createLinearGradient(ox, 0, ox + w / 2, 0); g.addColorStop(0, '#5f5852'); g.addColorStop(.5, '#5a534d'); g.addColorStop(1, '#544e48'); x.fillStyle = g; x.fillRect(ox, 0, w / 2 + 1, h);
      x.fillStyle = 'rgba(24,17,14,.38)'; x.fillRect(ox, 0, 1.5, h); x.fillStyle = 'rgba(255,240,220,.1)'; x.fillRect(ox + 1.5, 0, 1.5, h);
    }
  }
  function metal(x, w, h) {   // what polished steel mirrors, seen as a ball (matcap)
    var g = x.createLinearGradient(0, 0, 0, h); [[0, '#e9edf0'], [.2, '#d3d8dc'], [.4, '#a4abb3'], [.52, '#686d77'], [.6, '#8a8683'], [.8, '#cbbba6'], [1, '#53453c']].forEach(function (s) { g.addColorStop(s[0], s[1]); });
    x.fillStyle = g; x.fillRect(0, 0, w, h); g = x.createRadialGradient(w * .34, h * .26, 0, w * .34, h * .26, w * .2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  // the painted plate without its food: where the food stood, the colour the plate has at the same distance from its middle
  function emptyPlate(ty, im) {
    var N = 256, d = DISH3D[ty], cx = d.c[0] * N, cy = d.c[1] * N, R = d.c[2] * N;
    return canvasTex(N, N, function (x) {
      x.drawImage(im, 0, 0, N, N); var P = x.getImageData(0, 0, N, N), p = P.data, m = document.createElement('canvas'); m.width = m.height = N; var y = m.getContext('2d');
      y.lineWidth = 9; y.lineJoin = 'round';
      d.p.forEach(function (q) { y.beginPath(); for (var i = 0; i < q.length; i += 2) y.lineTo(cx + q[i] * R / 1000, cy - q[i + 1] * R / 1000); y.closePath(); y.fill(); y.stroke(); });
      var M = y.getImageData(0, 0, N, N).data, rings = [], i, j, k, r;
      for (i = 0; i < N * N; i++) { r = Math.round(Math.hypot(i % N - cx, (i / N | 0) - cy)); if (r <= R && !M[i * 4 + 3] && p[i * 4 + 3] > 250) (rings[r] = rings[r] || []).push(i); }
      var col = [], last = null;
      for (r = Math.ceil(R); r >= 0; r--) { var g = rings[r]; if (g && g.length > r * 2.2) { last = [0, 1, 2].map(function (c) { var a = g.map(function (q) { return p[q * 4 + c]; }).sort(function (u, v) { return u - v; }); return a[a.length >> 1]; }); } col[r] = last || [200, 190, 175]; }
      for (i = 0; i < N * N; i++) { r = Math.hypot(i % N - cx, (i / N | 0) - cy); k = i * 4; if (r > R + 1 || M[k + 3] || p[k + 3] < 250) { j = col[Math.min(Math.ceil(R) - 1, Math.round(r))] || col[0]; p[k] = j[0]; p[k + 1] = j[1]; p[k + 2] = j[2]; p[k + 3] = 255; } }
      x.putImageData(P, 0, 0);
    });
  }

  /* ---------- shapes, all one plate radius big ---------- */
  function plateShape(d) {
    var g = new THREE.LatheGeometry([[0, .05], [.6, .05], [.68, .075], [.96, .165], [1, .155], [.985, .125], [.62, .02], [.56, 0], [0, 0]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 40), P = g.attributes.position, U = g.attributes.uv;
    for (var i = 0; i < P.count; i++) U.setXY(i, d.c[0] + P.getX(i) * d.c[2] * .985, 1 - d.c[1] - P.getZ(i) * d.c[2] * .985);
    return g;
  }
  // the food: the painting cut out along its outline and puffed up like a little clay figure, standing on the plate and leaning back a bit
  function foodShape(d) {
    var pos = [], uv = [], idx = [], ys = [].concat.apply([], d.p).filter(function (_, i) { return i % 2; }), low = Math.min.apply(null, ys), K = Math.min(1.15, 1040 / (Math.max.apply(null, ys) - low));   // tall food stays under its tag
    d.p.forEach(function (q, pi) {
      var n = q.length / 2, mx = 0, my = 0, i, r, RG = [1, .93, .8, .58, .3], b = pos.length / 3; for (i = 0; i < n; i++) { mx += q[2 * i] / n; my += q[2 * i + 1] / n; }
      var half = 0; for (i = 0; i < n; i++) half += Math.hypot(q[2 * i] - mx, q[2 * i + 1] - my) / n; var D = half / 1000 * .5;
      [1, -1].forEach(function (side) {
        var b0 = pos.length / 3;
        RG.forEach(function (k) { for (i = 0; i < n; i++) { var x = mx + (q[2 * i] - mx) * k, y = my + (q[2 * i + 1] - my) * k; put(x, y, side * D * Math.pow(1 - Math.pow(k, 3), .5)); } });
        put(mx, my, side * D);
        for (r = 0; r < RG.length; r++) for (i = 0; i < n; i++) {
          var a = b0 + r * n + i, e = b0 + r * n + (i + 1) % n, c = r === RG.length - 1 ? b0 + RG.length * n : a + n, f = c + (r === RG.length - 1 ? 0 : (i + 1) % n - i);
          var T = r === RG.length - 1 ? [[a, e, c]] : [[a, e, c], [e, f, c]]; T.forEach(function (t) { idx.push(t[0], side > 0 ? t[2] : t[1], side > 0 ? t[1] : t[2]); });
        }
      });
      function put(x, y, z) { pos.push(x / 1000 * K, (y - low) / 1000 * K, z + (pi ? .02 * pi : 0)); uv.push(d.c[0] + x / 1000 * d.c[2], 1 - d.c[1] + y / 1000 * d.c[2]); }
    });
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    g.rotateX(LEAN); g.translate(0, .06, .4); return g;
  }
  function inst(g, m, n, cast) { var o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = cast !== 0; o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); K3.scene.add(o); return o; }

  /* ---------- start and end ---------- */
  function open() {
    if (K3.r || BELT3D.dead) return !!K3.r;
    try {
      var cv = document.createElement('canvas'); cv.id = 'k3c'; cv.setAttribute('aria-hidden', 'true');
      var r = K3.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = false;
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (K3.cv !== cv) return; gone(); if (G && UI.started) render(); });
      cv.removeAttribute('data-engine'); PX.cv.parentNode.insertBefore(cv, PX.cv); K3.cv = cv;
      var s = K3.scene = new THREE.Scene(); s.background = new THREE.Color('#3a2016'); K3.cam = new THREE.PerspectiveCamera(FOV, 1, 50, 9000);
      s.add(new THREE.HemisphereLight('#fff6ea', '#b98f70', 2.1)); var sun = K3.sun = new THREE.DirectionalLight('#fff0d8', 1.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = 1.5; sun.shadow.bias = -.0006; s.add(sun, sun.target);
      K3.tx = { planks: canvasTex(1024, 512, planks, 1), slats: canvasTex(768, 256, belt6, 1), metal: canvasTex(128, 128, metal) };
      var ct = K3.tx.cloth = new THREE.Texture(PX.img.counter); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = THREE.MirroredRepeatWrapping; ct.anisotropy = 8; ct.needsUpdate = true;
      K3.room = new THREE.Group(); s.add(K3.room); K3.dish = {};
      var steel = K3.steel = new THREE.MeshMatcapMaterial({ matcap: K3.tx.metal });
      var dome = [[1, 0], [1, .05], [.93, .08], [.91, .4], [.8, .72], [.58, .96], [.3, 1.09], [.1, 1.12], [.07, 1.17], [.16, 1.25], [.16, 1.34], [.08, 1.41], [0, 1.42]].map(function (p) { return new THREE.Vector2(p[0], p[1]); });
      K3.lid = inst(new THREE.LatheGeometry(dome, 32), steel, 24); K3.lid.receiveShadow = false;
      K3.dotW = inst(new THREE.CircleGeometry(.2, 20).rotateX(TILT - Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fffaf0' }), CAP * 2, 0); K3.dot = inst(new THREE.CircleGeometry(.155, 20).rotateX(TILT - Math.PI / 2), new THREE.MeshBasicMaterial(), CAP * 2, 0);
      K3.sig = ''; K3.w = K3.sized = 0; root.classList.add('k3d'); BELT3D.on = true; layers(false); return true;
    } catch (e) { console.warn('3D table off:', e); gone(); return false; }
  }
  function layers(v) { if (PX.L.seat) ['seat', 'belt', 'plate', 'hand'].forEach(function (k) { PX.L[k].visible = v; }); }
  function drop(o) { o.traverse(function (m) { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } if (m.isInstancedMesh) m.dispose(); }); }
  function gone() { BELT3D.dead = true; if (window.GXL3) GXL3.lost(); shut(); }
  function shut() {   // everything back: today's table draws itself again
    BELT3D.on = false; root.classList.remove('k3d', 'k3ride'); layers(true); if (!K3.r) return;
    var cv = K3.cv; K3.cv = null; try { drop(K3.scene); for (var k in K3.tx) K3.tx[k].dispose(); K3.r.dispose(); K3.r.forceContextLoss(); } catch (e) { }
    if (cv) cv.remove(); K3.r = K3.scene = null; K3.ride = null; PX.dirty = true;
  }

  /* ---------- the room: the long table, the belt, one tray for every diner ---------- */
  function box(x0, x1, y0, y1, z0, z1, m, cast) { var o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.receiveShadow = true; o.castShadow = cast !== 0; K3.room.add(o); return o; }
  function sheet(x0, x1, y, z0, z1, m, ru, rv, ou) { var g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), u = g.attributes.uv; for (var i = 0; i < 4; i++) u.setXY(i, u.getX(i) * ru + (ou || 0), u.getY(i) * rv); var o = new THREE.Mesh(g, m); o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); o.receiveShadow = true; K3.room.add(o); }
  function build() {
    K3.room.children.slice().forEach(function (o) { K3.room.remove(o); o.geometry.dispose(); [].concat(o.material).forEach(function (m) { if (m !== K3.steel) m.dispose(); }); });
    var w = K3.w, h = K3.h, f = foc(), cam = K3.cam, wide = w * 2.2, L = function (o) { return new THREE.MeshLambertMaterial(o); };
    cam.aspect = w / h; cam.position.set(0, f * S, f * C); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    var a = Math.max(w, h * 1.3) * .75; K3.sun.position.set(-.45 * a, 1.5 * a, .5 * a); var sc = K3.sun.shadow.camera; sc.left = sc.bottom = -a; sc.right = sc.top = a; sc.near = 10; sc.far = 4 * a; sc.updateProjectionMatrix();
    var q = Math.max(420, h * .55); sheet(-wide, wide, 0, -h * 1.6, h * 1.3, L({ map: K3.tx.planks }), 2 * wide / (2 * q), 2.9 * h / q);
    // the belt runs right through, from the previous diner to the next
    var B = PX.beltR, Z = PX.beltZ; if (B) {
      var zb = spot(w / 2, B.y + 10, H.belt).z, ze = spot(w / 2, B.y + B.h - 4, H.belt).z, r = Math.max(7, Math.min(13, w / 90));
      K3.link = (ze - zb) * 3; sheet(-wide, wide, H.belt, zb, ze, L({ map: K3.tx.slats }), 2 * wide / K3.link, 1);
      [zb - r * .5, ze + r * .5].forEach(function (z) {   // red lacquer sides with a steel rail on top
        box(-wide, wide, 0, H.belt + 2, z - r * .7, z + r * .7, L({ color: '#a03423' })); var o = new THREE.Mesh(new THREE.CylinderGeometry(r * .42, r * .42, 2 * wide, 12).rotateZ(Math.PI / 2), K3.steel); o.position.set(0, H.belt + 3, z); o.castShadow = true; K3.room.add(o);
      });
    }
    PX.seats.forEach(function (o, s) {
      var R = o.ctr; if (!R) return; var A = spot(R.x + R.w / 2, R.y + 3, H.seat), E = spot(R.x + R.w / 2, R.y + R.h - (s === viewSeat() ? 20 : 9), H.seat), k = A.k * .3 + E.k * .7, x = A.x / A.k * k, hw = R.w / 2 * k, col = pcol(s).c, d = E.z - A.z;
      var wood = L({ color: '#7a4a2b' }), top = L({ map: K3.tx.cloth, color: '#e6dccd', emissive: '#fff0d6', emissiveIntensity: .16 }); sheet(x - hw, x + hw, H.seat, A.z, E.z, top, 2 * hw / (d * 4), 1, s * .37);
      var me = o.me = s === viewSeat(), lip = L({ color: col, emissive: col, emissiveIntensity: .25 }); box(x - hw - 5, x + hw + 5, 0, H.seat + 3, E.z, E.z + 8, lip); box(x - hw - 5, x + hw + 5, 0, H.seat + 5, A.z - 6, A.z, wood);
      box(x - hw - 6, x - hw, 0, H.seat + 5, A.z, E.z, wood); box(x + hw, x + hw + 6, 0, H.seat + 5, A.z, E.z, wood);
    });
    var st = K3.stR; if (st) {   // the reveal: a lacquered board above the belt
      var p = spot(w / 2, st.y + 4, H.stage), n = spot(w / 2, st.y + st.h - 10, H.stage), g = 14 * n.k; box(-w / 2 * p.k + g, w / 2 * p.k - g, H.stage - 12, H.stage, p.z, n.z, L({ color: '#5b1d14' })); sheet(-w / 2 * p.k + g, w / 2 * p.k - g, H.stage + .5, p.z, n.z, L({ map: K3.tx.planks, color: '#ff8a70' }), w / 700, .5); box(-w / 2 * p.k + g, w / 2 * p.k - g, H.stage - 12, H.stage + 5, n.z, n.z + 7, L({ color: '#c08a3a' }));
    }
  }

  /* ---------- the dishes ---------- */
  function dishOf(ty) {
    var o = K3.dish[ty]; if (o) return o; var d = DISH3D[ty], im = PX.img[ty]; if (!d || !im) return null;
    var pt = emptyPlate(ty, im), ft = new THREE.Texture(im); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 4; ft.needsUpdate = true;
    o = K3.dish[ty] = { p: inst(plateShape(d), new THREE.MeshPhongMaterial({ map: pt, specular: '#5a5248', shininess: 60, side: THREE.DoubleSide }), CAP), f: inst(foodShape(d), new THREE.MeshLambertMaterial({ map: ft, emissive: '#fff', emissiveMap: ft, emissiveIntensity: .3 }), CAP) };
    if (ty === 'pudding') { var pale = function (m) { return new THREE.MeshLambertMaterial({ map: m, transparent: true, opacity: .42, depthWrite: false }); }; o.gp = inst(plateShape(d), pale(pt), 8, 0); o.gf = inst(foodShape(d), pale(ft), 8, 0); o.gf.renderOrder = 1; }   // the place of a dish nobody has yet: the whole custard, pale
    return o;
  }
  var MX = null, Q0 = null, QQ = null, VP = null, VS = null, CO = null;
  function put(o, x, y, z, s, yaw, tint) { if (!o || o.count >= o.instanceMatrix.count) return; QQ.setFromAxisAngle(VP.set(0, 1, 0), yaw || 0); MX.compose(VP.set(x, y, z), QQ, VS.set(s, s, s)); o.setMatrixAt(o.count, MX); if (tint !== 0) o.setColorAt(o.count, CO.set(tint || '#ffffff')); o.count++; }
  // a dish in the square box x, y, d (px) at height h; up lifts it off the ground there
  function dish(ty, x, y, d, h, o) {
    o = o || {}; var p = spot(x + d / 2, y + d * .6, h + (o.up || 0)), s = d * .5 * p.k * (o.s == null ? 1 : o.s), D = dishOf(ty); if (!D || s < 1) return; var tint = o.dim ? '#b9b1a6' : '#ffffff', py = p.y + s * (o.rise || 0);
    if (o.ghost) { put(D.gp, p.x, py, p.z, s); put(D.gf, p.x, py, p.z, s); return; }
    put(D.p, p.x, py, p.z, s, o.yaw, tint); if (!o.bare) put(D.f, p.x, py, p.z, s, o.yaw, tint);
    if (soyOn && !o.bare && !o.nodot) { var a = s * (o.left ? -.8 : .8), b = s * .62; put(K3.dotW, p.x + a, py + s * .3, p.z - b, s, 0); put(K3.dot, p.x + a, py + s * .32, p.z - b + s * .02, s, 0, SOY_TAGS[ty.replace('-nigiri', '')]); }
  }
  function lid(x, y, d, h, up, s) { var p = spot(x + d / 2, y + d * .62, h); put(K3.lid, p.x, p.y + (up || 0) * d, p.z, d * .47 * p.k * (s == null ? 1 : s), 0, 0); }

  function each(k, f) { ['p', 'f', 'gp', 'gf'].forEach(function (q) { if (K3.dish[k][q]) f(K3.dish[k][q]); }); }
  function fill(now) {
    var B = PX.B, k, i; for (k in K3.dish) { each(k, function (m) { m.count = 0; }); } K3.lid.count = K3.dot.count = K3.dotW.count = 0;
    var st = document.getElementById('stage'), dx = 0, R = K3.ride;
    if (R) { var u = Math.min(1, (now - R.t0) / R.ms), e = R.out ? u * u : u * (2 - u); dx = R.out ? -R.d * e : R.d * (1 - e); K3.bx = R.b0 - R.d * e; if (u >= 1 && !R.out) { K3.ride = null; root.classList.remove('k3ride'); } }
    PX.objs.forEach(function (o) {
      if (o.kind === 'card') {
        if (o.detached || o.a < .5 || R && R.out && !R.cards) return; if (st) return;
        var kk = R ? spot(PX.w / 2, o.y + o.w * .56, H.belt).k : 1, x = o.x + dx / kk; if (x < -o.w * 2 || x > K3.w + o.w * 2) return;
        if (o.back) { dish('soy', x, o.y, o.w, H.belt, { bare: 1 }); lid(x, o.y, o.w, H.belt); } else dish(o.type, x, o.y, o.w, H.belt, { up: 26 * (o.lift || 0), dim: o.locked && !R });
      } else if (o.kind === 'plate') {
        if (o.vis === 0) return; if (o.dim) { dish('pudding', o.x, o.y, o.w, H.seat, { ghost: 1 }); return; } var ty = o.type === 'wasabi' && o.on ? 'wasabi-nigiri' : o.type, n = Math.max(1, o.layers - (o.hideTop ? 1 : 0)), d = o.w, step = (d < 46 ? .42 : .68) * d, sc = (o.s == null ? 1 : o.s) * (o.a == null ? 1 : o.a);
        for (var j = 0; j < n; j++) if (o.dishes) dish(o.dishes[Math.min(j, o.dishes.length - 1)], o.x + j * step, o.y + (n > 2 ? (j % 2 ? .13 : -.09) * d : 0), d, H.seat, { s: sc, rise: j * .07, nodot: j > 0, left: n > 1 }); else dish(ty, o.x + j * 1.5, o.y + d * .06, d * .97, H.seat, { s: sc, rise: j * .16, bare: j < n - 1, left: n > 1 });
      }
    });
    // covered picks beside the trays
    if (!(UI.fz && UI.fz.slots)) PX.seats.forEach(function (o, s) { if (o.slot && G.phase === 'pick' && G.players[s] && G.players[s].picked) { var d = Math.min(o.slot.w * 1.15, o.slot.h * .9), x = o.slot.x + o.slot.w / 2 - d / 2, y = o.slot.y + o.slot.h / 2 - d * .6; dish('soy', x, y, d, H.table, { bare: 1 }); lid(x, y, d * .98, H.table); } });
    // the reveal: every diner's dish on the board, the lids go up together
    if (st && K3.pods) {
      var hosts = st.querySelectorAll('.pod'); for (i = 0; i < hosts.length; i++) {
        var ks = K3.pods[i]; if (!ks) continue; var ds = hosts[i].querySelectorAll('.sdish'), host = hosts[i].querySelector('.shost'), cov = !!hosts[i].querySelector('.kk-cloche'), done = hosts[i].classList.contains('done');
        if (done && !K3.up[i]) K3.up[i] = now; var lv = K3.up[i] ? pxRM() ? 1 : Math.min(1, (now - K3.up[i]) / 520) : 0, away = host.style.visibility === 'hidden';
        for (var c = 0; c < ds.length; c++) { var b = ds[c].getBoundingClientRect(); if (!b.width) continue; var bx = b.left - B.left, by = b.top - B.top; if (cov && !K3.up[i]) dish('soy', bx, by, b.width, H.stage, { bare: 1 }); else if (!away) dish(ks[c], bx, by, b.width, H.stage, { nodot: cov && lv < .9 }); if (cov && lv < 1) lid(bx + b.width * .06, by + b.width * .12, b.width * .88, H.stage, lv * (1.6 - lv) * .95, lv < .6 ? 1 : 1 - (lv - .6) / .4); }
        hosts[i].classList.toggle('k3name', !cov || lv >= .9); var cur = hosts[i].classList.contains('cur'); if (cur) K3.now = ks;
      }
      var fl = document.querySelector('.flyc.serve'); if (fl && K3.now) for (i = 0; i < fl.children.length; i++) { var q = fl.children[i].getBoundingClientRect(); dish(K3.now[i], q.left - B.left, q.top - B.top, q.width, H.stage + 24); }
    }
    var dr = document.getElementById('dragc'); if (dr) { var g = dr.getBoundingClientRect(), hid = document.querySelector('#belt .hc.dragging'); if (hid) dish(tkey(+hid.dataset.id), g.left - B.left, g.top - B.top, g.width, H.belt + 60); }
    var all = [K3.lid, K3.dot, K3.dotW]; for (k in K3.dish) each(k, function (m) { all.push(m); });
    all.forEach(function (m) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
  function draw() {
    if (!BELT3D.on || !PX.B || !G || !UI.started) return; var now = performance.now();
    if (!MX) { MX = new THREE.Matrix4(); QQ = new THREE.Quaternion(); VP = V(0, 0, 0); VS = V(1, 1, 1); CO = new THREE.Color(); }
    var st = document.getElementById('stage'), R = st && st.getBoundingClientRect(); K3.stR = R ? { y: R.top - PX.B.top, h: R.height } : null;
    var want = Math.max(1, Math.min(2, window.devicePixelRatio || 1)), pr = K3.slow > 12 && want > 1.5 && moves() ? 1.5 : want;
    if (!K3.sized || K3.w !== PX.w || K3.h !== PX.h || K3.r.getPixelRatio() !== pr) { K3.sized = 1; K3.w = PX.w; K3.h = PX.h; K3.r.setPixelRatio(pr); K3.r.setSize(PX.w, PX.h, false); K3.sig = ''; }
    var sig = [K3.stR && Math.round(K3.stR.y) + ',' + Math.round(K3.stR.h), PX.beltR && [Math.round(PX.beltR.y), Math.round(PX.beltR.h)]].concat(Array.from(PX.seats.entries()).map(function (e) { var c = e[1].ctr; return [e[0], chefOf(e[0]), c && [c.x, c.y, c.w, c.h].map(Math.round)]; })).join('|');
    if (sig !== K3.sig) { K3.sig = sig; build(); }
    fill(now); if (K3.link) K3.tx.slats.offset.x = -(K3.bx / K3.link) % 1;
    K3.r.info.reset(); K3.r.render(K3.scene, K3.cam); BELT3D.calls = K3.r.info.render.calls; BELT3D.tris = K3.r.info.render.triangles; if (window.GXL3) GXL3.frame();
    if (K3.last && now - K3.last < 400) { K3.ms = (K3.ms || 16) * .9 + (now - K3.last) * .1; K3.slow = Math.max(0, Math.min(30, (K3.slow || 0) + (now - K3.last > 40 ? 1 : -.5))); } K3.last = now;
  }
  var moves = function () { var st = document.getElementById('stage'); return !!(K3.ride || st && !st.querySelector('.goon') || document.getElementById('dragc') || document.querySelector('.flyc.serve')); };

  /* ---------- hand over: the same calls the painted table gets ---------- */
  var S0 = { sync: pxSync, frame: pxFrame, clear: pxClear, belt: pxDrawBelt, stage: stageReveal, clr: stageClear, pass: passAlong, over: dragOver, go: tapToGoOn };
  // where things lie: the rivals' trays, the belt, my tray. The page keeps its own order, both parts only change places
  function place() {
    var me = document.querySelector('#tbl .seat.me'), z = $('#beltz'), bw = $('#beltw'), bd = $('#bd'); if (!z || !bd) return; var on = me && z.offsetHeight > 0;
    K3.w = K3.w || PX.w; K3.h = K3.h || PX.h; bd.style.setProperty('--k3z', on ? z.offsetHeight + 4 + 'px' : '0px'); bd.style.setProperty('--k3m', on ? -(me.offsetHeight + 6) + 'px' : '0px'); root.style.setProperty('--k3n', on && isPh() ? -(me.offsetHeight + 6) + 'px' : '0px'); if (bw) bd.style.setProperty('--k3w', bw.offsetHeight + 'px'); if (bw) root.style.setProperty('--k3t', z.getBoundingClientRect().top + 1 + 'px');
  }
  function ride(out, ms, cards) { if (!ANIM || pxRM()) { K3.ride = null; return 0; } K3.ride = { out: out, t0: performance.now(), ms: ms, d: spot(K3.w, PX.beltR ? PX.beltR.y + PX.beltR.h / 2 : K3.h / 2, H.belt).x * 2.3, b0: K3.bx, cards: cards }; root.classList.add('k3ride'); PX.dirty = true; return ms; }
  pxSync = function () {
    if (!PX.on || !G || !UI.started || BELT3D.dead) { if (BELT3D.on) shut(); return S0.sync(); }
    if (!open()) return S0.sync(); place(); var ent = UI.pxEnter || ''; S0.sync(); PX.belt.visible = false; PX.handMask.clear(); PX.handMask.rect(0, 0, 1, 1).fill(0xffffff);
    PX.seats.forEach(function (o) { o.choose = false; });
    if (ent) { PX.objs.forEach(function (o) { if (o.kind === 'card' && !o.detached) { o.x = o.tx; o.y = o.ty; o.w = o.tw; o.delay = o.flip = o.rot = 0; o.a = 1; } }); ride(false, 750 * pace()); }
  };
  var pace = function () { return AIDELAY > 0 ? Math.max(.4, Math.min(1.4, AIDELAY / 650)) : .4; };
  pxClear = function () { if (BELT3D.on) shut(); return S0.clear(); };
  pxDrawBelt = function () { if (!BELT3D.on) return S0.belt.apply(null, arguments); if (PX.beltBg) { PX.beltBg.clear(); PX.beltShade.clear(); } };
  pxFrame = function (ts) { if (BELT3D.on && moves()) PX.dirty = true; if (BELT3D.on && !PX.k3r) { var r = PX.app.renderer, f = r.render; PX.k3r = 1; r.render = function (x) { try { draw(); } catch (e) { console.error(e); gone(); } return f.call(r, x); }; } S0.frame(ts); if (BELT3D.on && moves()) PX.dirty = true; };
  tapToGoOn = async function () { await S0.go.apply(null, arguments); PX.dirty = true; };   // the table rests while it waits for the tap
  stageReveal = function (picks) {
    if (BELT3D.on) { var f = focusSeat(); K3.pods = []; K3.up = []; K3.now = null; for (var k = 0; k < G.np; k++) { var p = picks.find(function (q) { return q.seat === (f + k) % G.np; }); if (p) K3.pods.push(p.cards.map(function (c) { return c.key; })); } }
    var r = S0.stage.apply(null, arguments); PX.dirty = true; return r;
  };
  stageClear = function () { S0.clr(); PX.dirty = true; };
  dragOver = function (s, e) { if (!BELT3D.on) return S0.over(s, e); var w = $('#beltw'), r = w.getBoundingClientRect(); return e.clientY < r.top - 4 || e.clientY > r.bottom + 4; };
  // the belt starts and takes my dishes along to the next diner; the hand that comes from the other side rides in with the next pxSync
  passAlong = async function (sizes) {
    if (!BELT3D.on || !ANIM || pxRM()) return S0.pass.apply(null, arguments);
    var me = viewSeat() >= 0 && !hotSeat(), f = focusSeat(), nx = KK.nextSeat(G, f), pv = KK.prevSeat(G, f), ms = 1100 * pace(); UI.fast = false; snd('pass');
    say('Hands pass|' + (!me ? 'Every hand moves one diner on.' : nx === pv ? 'You and ' + pname(nx) + ' swap hands.' : 'Yours goes to ' + pname(nx) + ', ' + pname(pv) + '\u2019s comes to you.'));
    ride(true, ms, 1); await new Promise(function (r) { setTimeout(r, ms); });
    PX.objs.forEach(function (o) { if (o.kind === 'card') pxKill(o); }); if (K3.ride) K3.ride.cards = 0;
  };
  var css = document.createElement('style'); css.textContent = '#k3c{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0;display:block}'
    + 'html.k3d #tbl .seat.me{transform:translateY(var(--k3z,0px))}html.k3d #beltz{transform:translateY(var(--k3m,0px))}'
    + 'html.k3d .seat,html.k3d .seat.me,html.k3d .seat.me.choose{background:transparent!important;box-shadow:none!important;border-color:transparent!important}'
    + 'html.k3d #stage{background:none!important;height:var(--k3w)!important}html.k3d #stage .sdish>*,html.k3d #stage .kk-cloche,html.k3d .flyc.serve>*,html.k3d #dragc>*{visibility:hidden!important}'
    + 'html.k3d #stage .pod:not(.k3name) .slab{visibility:hidden}html.k3d .slot .sbox:not(.two)>*{visibility:hidden}html.k3d .grp.shelf{background:none!important}html.k3d:not(.ph) .seat.me:not(.wrap) .ctr{flex-wrap:nowrap}html.k3d #belt:not(.two) .hc .gn{top:-30px}html.k3d #belt:not(.two) .hc .hl{top:76%!important}html.k3d.ph #belt.few{align-items:center!important;align-content:center!important}html.k3d.ph #toast{top:var(--k3t,52px)!important;bottom:auto!important;box-sizing:border-box;width:max-content;max-width:calc(100vw - 12px);padding:5px 12px;font-size:15px;text-wrap:balance}'   // a message lies on the line between the counters and the belt, never on a counter
    + 'html.k3ride .hc .hl,html.k3ride .hc .gn,html.k3ride .hc .rc{opacity:0;transition:none!important}html.k3ride #belt{pointer-events:none}html.k3d #rs:not(.kkfin) .rsbox.bar{transform:translateY(var(--k3n,0px))}html.k3d #bd:has(#stage) #belt .hc{visibility:hidden}'
    + 'html.k3d.kkend #bd .grp .pl>svg{visibility:hidden!important}html.k3d.kkend .ctr{background:none!important;border-color:transparent!important}html.k3d.kkend #beltz{background:none!important;border-color:transparent!important}'
    + 'html.k3d .slot .st{background:#fff8e6;color:#1f5a28;border-radius:7px;padding:0 5px}';
  document.head.appendChild(css);
  addEventListener('pagehide', function () { if (BELT3D.on) shut(); });
  if (window.GXL3) GXL3.run(function () { BELT3D.dead = true; shut(); if (G && UI.started) render(); }, function () { return !!(UI.busy || moves()); });
  pxDirty();
})();
