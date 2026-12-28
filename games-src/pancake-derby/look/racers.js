/* Pancake Derby look: five pancakes, two waffles. Local shape: a disc, face to +Y, top of the head to -Z. */
(function () {
  var PD = window.PD, T = PD.T, R = PD.R = .56, H = PD.H = .42, TAU = Math.PI * 2, lerp = PD.lerp;
  PD.WHO = {
    beryl: { name: 'Beryl Blue', rim: '#8f86e0', top: '#7a6cc9', brown: '#6a4fa0', sauce: '#2a2391', limb: '#3b338f', shoe: '#ffd23f', ink: '#2f2790' },
    rosie: { name: 'Rosie Jam', rim: '#ff9fb0', top: '#f47f93', brown: '#d0604f', sauce: '#b50820', limb: '#b3203c', shoe: '#ffffff', ink: '#c2143a' },
    matcha: { name: 'Mellow Matcha', rim: '#b5d25a', top: '#97b944', brown: '#7d8a2c', sauce: '#5f8f1c', limb: '#4f7a24', shoe: '#e8573a', ink: '#4a7a1c' },
    sid: { name: 'Sour Sid', rim: '#ffe25e', top: '#fbcb3a', brown: '#d58d1f', sauce: '#ffc400', limb: '#c98a00', shoe: '#2f8f8a', ink: '#a06a00' },
    cocoa: { name: 'Big Cocoa', rim: '#8a5231', top: '#6f3c20', brown: '#40200f', sauce: '#32150a', limb: '#4a2413', shoe: '#ff9ec0', ink: '#5a2c14' },
    bert: { name: 'Backward Bert', waffle: 1, rim: '#eeb050', top: '#dc9234', limb: '#a8641c', shoe: '#3f6fd0', ink: '#8c4f10' },
    rita: { name: 'Reverse Rita', waffle: 1, rim: '#d98a4a', top: '#b9632c', limb: '#7e3a16', shoe: '#8d4bb5', ink: '#7e3a16' }
  };
  var ID = PD.ID = Object.keys(PD.WHO);

  /* a fluffy pancake: pale waist, browned top with a pale ring */
  function cake(w, k) {
    var pr = [[0, -.5], [.55, -.5], [.84, -.46], [.97, -.27], [1, 0], [.965, .27], [.85, .43], [.68, .485], [.4, .5], [.0001, .5]].map(function (p) { return [p[0] * R, p[1] * H]; });
    var g = PD.lathe(pr, 48, 20), p = g.attributes.position, i, x, y, z, a, r;
    for (i = 0; i < p.count; i++) { x = p.getX(i); y = p.getY(i); z = p.getZ(i); a = Math.atan2(z, x); r = 1 + .022 * Math.sin(a * 3 + k) + .014 * Math.sin(a * 7 + k * 2.3); p.setXYZ(i, x * r, y * (1 + .05 * Math.sin(a * 2 + k)), z * r); }
    g.computeVertexNormals();
    var rim = PD.C(w.rim), top = PD.C(w.top), br = PD.C(w.brown), pale = rim.clone().lerp(PD.C('#fff3cf'), .35);
    return PD.paint(g, function (c, x, y, z) { var r = Math.hypot(x, z) / R, up = Math.abs(y) / (H * .5); if (up < .72) c.copy(pale).lerp(rim, up); else { c.copy(rim).lerp(top, PD.ease((.98 - r) / .12)); c.lerp(br, .5 * PD.ease((.86 - r) / .1) * PD.ease((r - .5) / .3)); } });
  }
  /* a waffle: rounded square with deep pits */
  function waffle(w) {
    var g = PD.rbox(1.08, H * .86, 1.08, .13, [20, 3, 20]), p = g.attributes.position, i, a = PD.C(w.rim), b = PD.C(w.top), lo = b.clone().multiplyScalar(.62);
    function pit(v) { var q = Math.abs(((v / 1.08 + .5) * 5) % 1 - .5) * 2; return PD.ease((.72 - q) / .22); }
    function dp(x, z) { return Math.max(Math.abs(x), Math.abs(z)) > .5 ? 0 : pit(x) * pit(z); }
    var col = []; for (i = 0; i < p.count; i++) { var d = Math.abs(p.getY(i)) > H * .42 ? dp(p.getX(i), p.getZ(i)) : 0; col.push(d); if (d) p.setY(i, p.getY(i) - Math.sign(p.getY(i)) * d * .11); }
    var nn = g.attributes.normal.clone(); g.computeVertexNormals(); /* keep the round corners smooth */
    for (i = 0; i < p.count; i++) if (!col[i] && Math.abs(nn.getY(i)) < .9) g.attributes.normal.setXYZ(i, nn.getX(i), nn.getY(i), nn.getZ(i));
    var k = 0; return PD.paint(g, function (c, x, y, z) { var d = col[k++]; c.copy(a).lerp(b, Math.min(1, Math.max(Math.abs(x), Math.abs(z)) / .5) * .6).lerp(lo, d * .75); });
  }
  /* sauce: hair over the forehead and a ring that runs down the rim in drops */
  function sauce(w, k) {
    var pr = [[0, .5], [.4, .5], [.68, .485], [.85, .43], [.965, .27], [1, 0], [.97, -.27], [.86, -.44]], n = 60, m = 7, P = [], X = [], c = new T.SplineCurve(pr.map(function (p) { return new T.Vector2(p[0] * R, p[1] * H); })), i, j;
    for (i = 0; i <= n; i++) {
      var a = i / n * TAU, head = PD.ease((-Math.sin(a) - .02) / .5), wav = .5 + .5 * Math.sin(a * 9 + k * 3) * Math.cos(a * 4 + k), r0 = lerp(.5, .27 + .07 * Math.sin(a * 7 + k), head), r1 = .6 + .3 * Math.pow(wav, 1.6);
      for (j = 0; j <= m; j++) { var u = j / m, q = c.getPoint(r0 + (r1 - r0) * u), t = .045 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.0)), .45) * (1 + .7 * u * wav) - .012; var nx = PD.ease((q.x / R - .6) / .4), ny = q.y > 0 ? 1 - nx * .6 : -.2; P.push((q.x * 1.015 + nx * t) * Math.cos(a), q.y + ny * t, (q.x * 1.015 + nx * t) * Math.sin(a)); }
    }
    for (i = 0; i < n; i++) for (j = 0; j < m; j++) { var o = i * (m + 1) + j, b = o + m + 1; X.push(o, b, o + 1, b, b + 1, o + 1); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(X); g.computeVertexNormals();
    var N = g.attributes.normal; for (j = 0; j <= m; j++) { var e = n * (m + 1) + j; N.setXYZ(e, N.getX(j), N.getY(j), N.getZ(j)); }
    return PD.paint(g, w.sauce);
  }
  function berry(x, y, z, r) { var g = PD.ball(r, 12, 9), t = PD.at(new T.TorusGeometry(r * .34, r * .13, 5, 9), 0, r * .93, 0, Math.PI / 2); return [PD.paint(PD.at(g, x, y, z), '#4a4fc4'), PD.paint(PD.at(t, x, y, z), '#20206a')]; }
  function top(id) {
    var w = PD.WHO[id], y = H / 2, L = [], i, a, g;
    if (!w.waffle) L.push(sauce(w, ID.indexOf(id) * 1.7 + .4));
    if (id === 'beryl') [[-.3, .06, -.36, .13], [0, .1, -.47, .16], [.29, .05, -.37, .12], [.13, .24, -.36, .11]].forEach(function (b) { L.push.apply(L, berry(b[0], y + b[1], b[2], b[3])); });
    if (id === 'rosie') { /* one big strawberry, a little to the side */
      g = PD.ball(.23, 18, 14); var p = g.attributes.position; for (i = 0; i < p.count; i++) { var v = p.getY(i) / .23, s = 1 - .35 * PD.ease(-v); p.setXYZ(i, p.getX(i) * s, p.getY(i) * 1.15, p.getZ(i) * s); } g.computeVertexNormals();
      PD.paint(g, function (c, x, yy, z) { c.set('#cc0a22'); c.lerp(PD.C('#ffb0a0'), PD.ease((yy - .17) / .1) * .5); }); g = [g]; for (i = 0; i < 26; i++) { a = i * 2.4; var sy = .19 - i * .0145, sr = Math.sqrt(Math.max(.002, .053 - sy * sy)) * (1 - .35 * PD.ease(-sy / .23)); g.push(PD.paint(PD.at(new T.OctahedronGeometry(.02, 0), Math.cos(a) * sr, sy * 1.15, Math.sin(a) * sr, 0, 0, 0, .8, 1.5, .8), '#ffd97a')); } g = PD.merge(g);
      L.push(PD.at(g, .1, y + .12, -.42, Math.PI * .62, 0, -.35)); for (i = 0; i < 6; i++) { a = i / 6 * TAU; L.push(PD.paint(PD.at(PD.at(PD.ball(.09, 7, 5), .09, 0, 0, 0, a, 0, 1, .22, .5), .19, y + .2, -.64, -.95, 0, -.3), '#4f9a2e')); }
    }
    if (id === 'matcha') { /* whipped cream with a curl */
      [[.27, .08], [.21, .21], [.14, .32], [.07, .42]].forEach(function (q, j) { var t = PD.at(new T.TorusGeometry(q[0] * .62, q[0] * .55, 8, 16), 0, 0, 0, Math.PI / 2, 0, 0); L.push(PD.paint(PD.at(t, j * .02, y + q[1] * .8, -.38 - q[1] * .35, -.5), '#fffaf0')); });
      L.push(PD.paint(PD.at(PD.ball(.075, 8, 6), .07, y + .37, -.56, -.6, 0, .4, 1, 1.4, 1), '#fffaf0')); [-1, 1].forEach(function (s) { L.push(PD.paint(PD.at(PD.ball(.15, 10, 6), .3 * s, y + .1, -.42, -.7, s * .8, s * .4, .55, .2, 1.1), '#5d9b2f')); });
    }
    if (id === 'sid') { /* a slice of lemon, worn as a halo */
      var L2 = [PD.paint(new T.CylinderGeometry(.33, .33, .08, 28), '#ffd400'), PD.paint(PD.at(new T.CylinderGeometry(.295, .295, .09, 24), 0, 0, 0), '#fffbe0')]; for (i = 0; i < 8; i++) { a = (i + .5) / 8 * TAU; L2.push(PD.paint(PD.at(new T.CylinderGeometry(.25, .25, .105, 5, 1, false, a - .32, .64), Math.sin(a) * .025, 0, Math.cos(a) * .025), '#ffe84a')); }
      g = PD.merge(L2); L.push(PD.at(g, -.05, y + .1, -.5, .28, 0, .12));
    }
    if (id === 'cocoa') { /* three slices of banana and a cherry */
      [[-.27, .05, -.38, .3], [.02, .08, -.46, 0], [.3, .05, -.36, -.3]].forEach(function (b) { L.push(PD.paint(PD.at(new T.CylinderGeometry(.155, .155, .08, 18), b[0], y + b[1], b[2], .35, 0, b[3]), '#fff0b8'), PD.paint(PD.at(new T.CylinderGeometry(.06, .06, .09, 8), b[0], y + b[1], b[2], .35, 0, b[3]), '#e9cf82')); });
      L.push(PD.paint(PD.at(PD.ball(.13, 14, 10), .05, y + .24, -.45), '#d4102a'), PD.paint(PD.tube([[.05, y + .34, -.45], [.1, y + .5, -.5], [.22, y + .58, -.5]], .016, 6, 5), '#5c3a16'));
    }
    if (w.waffle) { /* butter for Bert, cream for Rita, syrup in both */
      var sy = PD.ball(.4, 28, 12), q = sy.attributes.position; for (i = 0; i < q.count; i++) { var an = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + .22 * Math.sin(an * 5 + (id === 'bert' ? 0 : 2)); q.setXYZ(i, q.getX(i) * k * 1.15, q.getY(i) * .12, q.getZ(i) * k * .5); } sy.computeVertexNormals(); L.push(PD.paint(PD.at(sy, 0, y - .035, -.36), '#5e2003'));
      if (id === 'bert') L.push(PD.paint(PD.at(PD.rbox(.34, .15, .3, .05, 5), .04, y + .06, -.37, -.1, .35, .06), '#ffe98a')); else { [[.22, .06], [.16, .18], [.09, .28]].forEach(function (c) { L.push(PD.paint(PD.at(new T.TorusGeometry(c[0] * .6, c[0] * .55, 8, 14), 0, y + c[1], -.4, Math.PI / 2), '#fff6ea')); }); L.push(PD.paint(PD.at(PD.ball(.1, 10, 8), 0, y + .38, -.4), '#d4102a')); }
      var mx = id === 'bert' ? -1 : 1; /* the mirror on a stick: how a waffle sees where it goes */
      L.push(PD.paint(PD.tube([[.5 * mx, 0, -.3], [.66 * mx, .04, -.42], [.7 * mx, .1, -.62]], .022, 8, 5), '#6b6b72'), PD.paint(PD.at(new T.CylinderGeometry(.14, .14, .04, 18), .7 * mx, .14, -.72, .15), '#6b6b72'), PD.paint(PD.at(new T.CylinderGeometry(.115, .115, .05, 18), .7 * mx, .145, -.72, .15), '#cfeaff'));
    }
    return PD.merge(L);
  }

  /* all thin and small parts of the seven are drawn together */
  function inst(sc, g, m, n, sh) { var q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = !!sh; q.n = 0; q.instanceMatrix.setUsage(T.DynamicDrawUsage); sc.add(q); return q; }
  PD.Cast = function (scene) {
    var self = this; this.b = {}; this.scene = scene;
    var fm = PD.food({ rough: .62, bump: .016, pore: .012, mott: .3, brown: '#c98a50', scale: .62, warm: .13 }), wm = PD.food({ rough: .5, coat: .25, bump: .012, mott: .3, scale: .7, warm: .1 }), tm = PD.gloss(null, { roughness: .2, envMapIntensity: 1.25 });
    ID.forEach(function (id, i) { var w = PD.WHO[id], G = new T.Group(), a = new T.Mesh(w.waffle ? waffle(w) : cake(w, i * 1.9), w.waffle ? wm : fm), b = new T.Mesh(top(id), tm); a.castShadow = a.receiveShadow = b.castShadow = b.receiveShadow = true; G.add(a, b); G.matrixAutoUpdate = false; G.visible = false; G.top = b; scene.add(G); self.b[id] = G; });
    var lg = new T.CylinderGeometry(1, 1, 1, 7, 1), soft = new T.MeshPhysicalMaterial({ roughness: .5, clearcoat: .4 }), eye = new T.MeshPhysicalMaterial({ color: '#fffdf6', roughness: .12, clearcoat: 1, emissive: '#2c2a26' }), dark = new T.MeshPhysicalMaterial({ color: '#24120c', roughness: .15, clearcoat: 1 });
    this.limb = inst(scene, lg, soft, 70, 1); this.knob = inst(scene, PD.ball(1, 8, 6), soft, 70); this.shoe = inst(scene, PD.at(PD.ball(1, 12, 8), 0, 0, .25, 0, 0, 0, .8, .62, 1.25), soft, 14, 1);
    this.eye = inst(scene, PD.ball(1, 14, 9), eye, 14); this.pup = inst(scene, PD.ball(1, 10, 6), dark, 14);
    this.lid = inst(scene, new T.SphereGeometry(1.1, 14, 5, 0, TAU, 0, Math.PI / 2), soft, 14);
    var sm = new T.Shape(); sm.moveTo(-1, .35); sm.quadraticCurveTo(0, .12, 1, .35); sm.quadraticCurveTo(.75, -.85, 0, -.85); sm.quadraticCurveTo(-.75, -.85, -1, .35);
    var smile = PD.merge([PD.paint(PD.at(new T.ShapeGeometry(sm, 10), 0, 0, 0), '#3a100c'), PD.paint(PD.at(new T.CircleGeometry(.42, 14), .1, -.5, .02, 0, 0, 0, 1.1, .7, 1), '#f0657a')]);
    var oh = PD.merge([PD.paint(PD.at(new T.CircleGeometry(.7, 20), 0, 0, 0, 0, 0, 0, .85, 1.1, 1), '#3a100c'), PD.paint(PD.at(new T.CircleGeometry(.36, 12), 0, -.42, .02, 0, 0, 0, 1.1, .7, 1), '#f0657a')]);
    var gr = PD.paint(PD.tube([[-1, -.2, .05], [-.6, .16, .05], [-.2, -.14, .05], [.2, .16, .05], [.6, -.14, .05], [1, .2, .05]], .15, 24, 6), '#3a100c');
    var mm = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); this.mouth = { smile: inst(scene, smile, mm, 7), oh: inst(scene, oh, mm, 7), groan: inst(scene, gr, mm, 7) };
    this.all = [this.limb, this.knob, this.shoe, this.eye, this.pup, this.lid, this.mouth.smile, this.mouth.oh, this.mouth.groan];
  };
  var M = new T.Matrix4(), M2 = new T.Matrix4(), Q = new T.Quaternion(), QX = new T.Quaternion(), V = function (x, y, z) { return new T.Vector3(x, y, z); }, S = V(), UP = V(0, 1, 0), X1 = V(1, 0, 0), Z1 = V(0, 0, 1), col = new T.Color();
  var P = PD.Cast.prototype;
  P.begin = function () { this.all.forEach(function (q) { q.n = 0; }); for (var k in this.b) this.b[k].visible = false; };
  P.end = function () { this.all.forEach(function (q) { q.count = q.n; q.visible = q.n > 0; q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; }); };
  P.put = function (q, m, c) { if (q.n >= q.instanceMatrix.count) return; if (c) { q.setColorAt(q.n, col.set(c)); } q.setMatrixAt(q.n++, m); };
  P.stick = function (a, b, r, c) { var d = b.clone().sub(a), l = d.length() || .001; Q.setFromUnitVectors(UP, d.divideScalar(l)); M.compose(a.clone().add(b).multiplyScalar(.5), Q, S.set(r, l, r)); this.put(this.limb, M, c); };
  P.dot = function (a, r, c, sy) { M.compose(a, Q.identity(), S.set(r, r * (sy || 1), r)); this.put(this.knob, M, c); };
  P.arm = function (a, b, bend, r, c) { var m = a.clone().add(b).multiplyScalar(.5).add(bend); this.stick(a, m, r, c); this.stick(m, b, r, c); };
  /* o: x,y,z (y = centre of the cake), flat 0..1, load 0..1 (face squeezed out at the rim), ride 0..1 (legs hang), ground y, roll, yaw, sq (squash), run (phase) , mood, look [x,y], wide (eyes), lid 0..1, arms, s */
  P.pose = function (id, o) {
    var w = PD.WHO[id], G = this.b[id], s = o.s || 1, self = this, tilt = lerp(1.08, .04, o.flat), q = new T.Quaternion().setFromAxisAngle(Z1, o.roll || 0).multiply(QX.setFromAxisAngle(UP, o.yaw || 0)).multiply(new T.Quaternion().setFromAxisAngle(X1, tilt)), sq = o.sq || 0, up = 1 - o.flat;
    /* squash is in the direction of the world: on the thickness when flat, on the height when upright */
    G.visible = true; G.matrix.compose(V(o.x, o.y, o.z), q, V(s * (1 + sq * .45), s * (1 - sq * o.flat), s * (1 - sq * up + sq * .3 * o.flat))); G.top.scale.y = 1; G.top.scale.y = lerp(1, .55, o.load); G.top.position.y = lerp(0, H * .2, o.load); G.matrixWorldNeedsUpdate = true;
    var L = function (x, y, z) { return V(x, y, z).applyMatrix4(G.matrix); }, g = o.ground, run = o.run, ro = o.ride;
    /* legs */
    [-1, 1].forEach(function (d, i) {
      var hip = L(.2 * d, lerp(0, -H * .3 * (1 - ro), o.flat), lerp(R * .86, lerp(R * .45, R * .9, ro), o.flat)), ph = run == null ? 0 : run * TAU + i * Math.PI, lift = run == null ? 0 : Math.max(0, Math.sin(ph)) * .2, st = run == null ? 0 : Math.cos(ph) * .24;
      var stand = V(o.x + d * .2 * s + st + (o.lean || 0), g + .075 + lift, o.z + lerp(.16, .3, o.flat)), knee = L(.4 * d, H * .5 + .07 + (o.kick || 0) * Math.max(0, Math.sin((o.kp || 0) * TAU + i * Math.PI)) * .16, R * .84), hang = knee.lerp(L(d * (R + .24), .02, .36), o.load); /* on top: knees up; in the middle: out at the sides, so that every layer is seen */
      if (o.hop) stand.y += o.hop * .1; var f = stand.lerp(hang, ro);
      self.arm(hip, f, V(d * .07 * (1 - ro), .04 + ro * .16 * (1 - o.load), .1 * (1 - ro * .5)), .042 * s, w.limb);
      M.compose(f, Q.setFromAxisAngle(X1, -1.1 * ro).multiply(QX.setFromAxisAngle(UP, d * .35)), S.set(.125 * s, .125 * s, .125 * s)); self.put(self.shoe, M, w.shoe);
    });
    /* arms: hang, up (cheer), rest (behind the head), hold (the load), flail */
    var A = o.arms || 'hang', wave = o.wave || 0;
    [-1, 1].forEach(function (d, i) {
      var a = L(d * R * .93, 0, .1), b, bend = V(d * .1, 0, .06);
      if (A === 'rest') { b = L(d * .3, H * .55, -R * .92); bend = V(d * .26, .06, 0); }
      else if (A === 'up') { b = a.clone().add(V(d * .24, .46 + .08 * Math.sin(wave * TAU + i * 2), .08)); }
      else if (A === 'hold') { b = a.clone().add(V(d * .1, .3, .12)); bend = V(d * .2, -.05, .05); }
      else if (A === 'flail') { b = a.clone().add(V(d * .3, .3 * Math.sin(wave * TAU * 2 + i * 2.6), .16 * Math.cos(wave * TAU * 2 + i))); }
      else if (A === 'cross') { b = L(-d * .16, H * .5 + .15, .47); bend = V(d * .16, -.12, .16); }
      else b = a.clone().add(V(d * .14, -.3 + .1 * Math.sin((run || 0) * TAU + i * Math.PI), .1));
      self.arm(a, b, bend, .036 * s, w.limb); self.dot(b, .085 * s, '#fffaf0');
    });
    /* the face: on top of the cake, or squeezed out at the front rim under a load */
    var ld = o.load, fq = q.clone().multiply(QX.setFromAxisAngle(X1, -Math.PI / 2 + ld * Math.PI / 2 * .8)), look = o.look || [0, 0], big = o.wide ? 1.22 : 1;
    [-1, 1].forEach(function (d, i) {
      var er = (i ? .165 : .195) * s * big * lerp(1, .82, ld), wz = R * (w.waffle ? .97 : .95), e = L(lerp(.185, .2, ld) * d, lerp(H * .5 + .06, .06, ld), lerp(-.03, wz, ld));
      M.compose(e, fq, S.set(er, er * (1 - (o.shut || 0) * .5), er)); self.put(self.eye, M);
      var dir = V(look[0] * .75, .5 + look[1] * .6, .85).normalize(), pr = er * (o.wide ? .42 : .54); M.compose(e.clone().add(dir.clone().multiplyScalar(er * (o.wide ? .92 : .86))), Q.setFromUnitVectors(Z1, dir), S.set(pr, pr, pr * .34)); self.put(self.pup, M);
      if (o.lid) { M.compose(e, Q.setFromAxisAngle(X1, -1.15 + o.lid * 1.2).multiply(QX.setFromAxisAngle(Z1, d * (o.angry || 0) * -.35)), S.set(er, er, er)); self.put(self.lid, M, w.waffle ? w.top : w.rim); }
    });
    var ms = (o.mood === 'smile' ? .19 : o.mood === 'oh' ? .13 : .14) * s * lerp(1, .72, ld), mp = L(.01, lerp(H * .5 + .025 + (w.waffle ? .02 : 0), -.1, ld), lerp(.27, R * 1.03, ld)); if (ld > .5) mp.z += .02;
    M.compose(mp, fq, S.set(ms, ms, ms)); this.put(this.mouth[o.mood || 'smile'], M);
  };
})();
