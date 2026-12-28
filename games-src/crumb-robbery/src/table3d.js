/* The live 3D table (global CrumbTable3D). The still set is drawn once with its depth and blurred like through a small lens (from look/film.js);
   after that only figures and loot are drawn over it. One context; given back by close(). */
window.CrumbTable3D = function (host, lost) { 'use strict';
  var K = CK, T = K.T, r, S, cam, P, tall, W, H, back, room3, mat, figs = [], cat, toks = {}, props = {}, V, pad, slot = {}, tslot = {}, level = 0, slow = 0, now0 = 0, dead = false, V3 = new T.Vector3(), nowB = -1, shadowFloor;
  var LOOKS = { hush: 'pip', ledger: 'sackville', dimple: 'dumpling', quickpaw: 'hattie', upshot: 'toots', kickback: 'lank' };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, ease = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); };
  var canvas = document.createElement('canvas'); canvas.className = 'stage'; canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas);
  r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!dead) lost(); });
  /* ---- the set, once ---- */
  function ratio() { return Math.min(devicePixelRatio || 1, [2.5, 1.6, 1.15, .85][level], Math.sqrt([3.2e6, 1.8e6, 1.1e6, .7e6][level] / (W * H))); }
  function frame(dir, pts, fov) {
    cam = new T.PerspectiveCamera(fov, W / H, 4, 120); var V = new T.Vector3(), c = new T.Vector3(), d = new T.Vector3().fromArray(dir).normalize(), D = 30, i;
    pts.forEach(function (p) { c.add(V.fromArray(p)); }); c.divideScalar(pts.length);
    for (i = 0; i < 40; i++) {
      cam.position.copy(c).addScaledVector(d, D); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); var a = 9, b = -9, e = 9, f = -9;
      pts.forEach(function (p) { V.fromArray(p).project(cam); a = Math.min(a, V.x); b = Math.max(b, V.x); e = Math.min(e, V.y); f = Math.max(f, V.y); });
      var y0 = -1 + 2 * pad[1] / H, y1 = 1 - 2 * pad[0] / H, h = Math.tan(fov * Math.PI / 360) * D, k = Math.max((b - a) / 2, (f - e) / (y1 - y0));
      V.set(1, 0, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, (a + b) / 2 * h * cam.aspect); V.set(0, 1, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, ((e + f) - (y0 + y1)) / 2 * h); D *= mix(1, k, .8);
    }
  }
  var FLAT = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  function still(world) {
    var pr = Math.min(2, r.getPixelRatio()), w = Math.round(W * pr), h = Math.round(H * pr), A = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }), B = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false });
    r.setRenderTarget(A); r.render(world, cam); var lo = 1e9, hi = 0, V = new T.Vector3(); P.C.forEach(function (c) { [-1.7, 1.7].forEach(function (x) { [[0, 1.25], [2.5, -.9]].forEach(function (y) { V.set(c[0] + x, c[1] + y[0], c[2] + y[1]).applyMatrix4(cam.matrixWorldInverse); lo = Math.min(lo, -V.z); hi = Math.max(hi, -V.z); }); }); });
    var q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: A.texture }, d: { value: A.depthTexture }, px: { value: new T.Vector2(1 / w, 1 / h) }, nf: { value: new T.Vector2(cam.near, cam.far) }, fo: { value: new T.Vector2(lo, hi) }, R: { value: (tall ? 13 : 24) * pr } }, vertexShader: FLAT, fragmentShader: [
      'varying vec2 vU;uniform sampler2D c,d;uniform vec2 px,nf,fo;uniform float R;', 'float Z(vec2 u){float z=texture2D(d,u).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}', 'float coc(float z){return z>fo.y?min(1.,(z-fo.y)/8.)*R:min(1.,max(0.,fo.x-z)/3.5)*R;}',
      'void main(){float z=Z(vU),s=coc(z);vec3 sum=texture2D(c,vU).rgb;float n=1.;for(int i=1;i<110;i++){float f=float(i),ra=sqrt(f/110.)*R,a=f*2.39996;vec2 u=vU+vec2(cos(a),sin(a))*ra*px;float z2=Z(u),k=coc(z2);if(z2>z)k=min(k,s*1.6);float w=smoothstep(ra-1.5,ra+1.5,k);sum+=min(texture2D(c,u).rgb,vec3(9.))*w;n+=w;}gl_FragColor=vec4(sum/n,1.);}'].join('\n') }));
    q.frustumCulled = false; var one = new T.Scene(); one.add(q); r.setRenderTarget(B); r.render(one, cam); r.setRenderTarget(null);
    back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthFunc: T.AlwaysDepth, uniforms: { c: { value: B.texture }, d: { value: A.depthTexture } }, vertexShader: FLAT, fragmentShader: 'varying vec2 vU;uniform sampler2D c,d;void main(){vec2 p=vU-.5;gl_FragColor=vec4(texture2D(c,vU).rgb*(1.-.95*dot(p,p)),1.);gl_FragDepth=texture2D(d,vU).r;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    back.frustumCulled = false; back.renderOrder = -9; back.userData.rt = [A, B]; q.material.dispose(); q.geometry.dispose(); return back;
  }
  function room() {   // what the tin reflects: a dark room, one lamp, one window
    var s = new T.Scene(), b = function (x, y, z, w, h, d, c, k) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); o.position.set(x, y, z); s.add(o); }; b(0, 0, 0, 30, 20, 30, '#3a4d80', .5); b(-6, 8, 6, 5, 1, 5, '#fff0d0', 14); b(9, 3, 6, .5, 5, 4, '#9cc4ff', 5); b(0, -8, 0, 30, 1, 30, '#8a5a38', .5);
    var g = new T.PMREMGenerator(r), t = g.fromScene(s, .03).texture; g.dispose(); return t;
  }
  function one(fn, shadow) { var b = new K.Kit(); fn(b); var o = new T.Mesh(b.geo(), mat); o.castShadow = !!shadow; S.add(o); return o; }
  function drop(o) { o.traverse(function (x) { if (x.geometry) x.geometry.dispose(); if (x.skeleton) x.skeleton.dispose(); if (x.material && x.material !== mat) x.material.dispose(); }); }
  function free() { if (!S) return; drop(S); back.userData.rt.forEach(function (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }); mat.dispose(); S = null; }
  // the loot: a paper bag, a candied cherry on its stalk, a round cake tin
  var MAKE = {
    bag: function (b) { CC.bag(b, 0, .22, 0, .94); },
    cherry: function (b) { b.stuff = 1; b.ball(0, .17, 0, .19, .17, .18, '#e0203c', { glow: .3 }); b.ball(-.06, .25, .12, .05, .035, .03, '#ffd9dc', { lo: 1, glow: .7 }); b.stuff = 6; b.tube([[0, .3, 0], [.03, .42, 0], [.12, .52, 0]], .018, '#6f8f34', { m: 5 }); b.ball(.17, .5, 0, .09, .03, .05, '#7fb23c', { lo: 1, rz: .4 }); b.stuff = 5; for (var i = 0; i < 9; i++) b.ball(.17 * Math.cos(i * 2.4), .06 + .02 * i, .15 * Math.sin(i * 2.4) + .03, .018, .018, .018, '#fff', { lo: 1, glow: .6 }); },
    tin: function (b) { b.stuff = 1; b.can(0, .15, 0, .31, .31, .3, '#3aa7c9', { n: 26 }); b.can(0, .32, 0, .33, .33, .08, '#ffd24a', { n: 26 }); b.ring(0, .08, 0, .312, .018, '#fff4da', { rx: 1.5708, n: 24 }); b.ball(0, .4, 0, .06, .05, .06, '#c8402f'); for (var i = 0; i < 7; i++) b.ball(.31 * Math.sin(i * .9 - 2.7), .17, .31 * Math.cos(i * .9 - 2.7), .035, .035, .02, '#fff4da', { lo: 1, ry: i * .9 - 2.7 }); }
  };
  function build(v, box) {   // a new train, a new window size or a new sharpness
    V = v; pad = box; W = host.clientWidth; H = host.clientHeight; tall = W < H * 1.05; var hold = figs.map(function (f) { return f.fun; }); free(); mat = K.material();
    r.setPixelRatio(ratio()); r.setSize(W, H, false); S = new T.Scene(); var world = new T.Scene(), set = CS.build(tall, mat, V.cars); P = set.P; if (!room3) room3 = room(); S.environment = world.environment = room3;
    world.add(set.m); CS.lights(world, P, true, level > 1 ? 1024 : 2048); CS.lights(S, P, false, W > 900 && !level ? 2048 : 1024); r.shadowMap.enabled = true; frame(P.dir, P.fit, tall ? 20 : 22); S.add(still(world)); set.m.geometry.dispose(); r.shadowMap.enabled = level < 3;
    figs = V.b.map(function (b, i) { var f = CC.build(LOOKS[b.who], K.material()); S.add(f.m); f.i = i; f.fun = hold[i] || null; f.k = Math.min(.92, 1.5 / (f.tall * f.d.big)); return f; });
    cat = CC.build('cat', K.material()); S.add(cat.m); cat.k = .9; cat.i = 'cat'; toks = {}; Object.keys(V.kind).forEach(function (t) { toks[t] = one(MAKE[V.kind[t]], 1); toks[t].castShadow = true; });
    props.stars = one(function (b) { for (var i = 0; i < 5; i++) { var a = i * 1.2566, s = new T.Shape(); for (var j = 0; j < 10; j++) { var R = j % 2 ? .055 : .125; s[j ? 'lineTo' : 'moveTo'](Math.sin(j * .6283) * R, Math.cos(j * .6283) * R); } b.glow = .5; b.stuff = 1; b.add(new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }), Math.cos(a) * .48, .06 * (i % 2), Math.sin(a) * .48, '#ffd23e', { ry: 1.57 - a }); } });
    props.cork = one(function (b) { b.stuff = 5; b.can(0, 0, 0, .19, .16, .36, '#e2b06c', { n: 12, glow: .25 }); }, 1);
    props.puff = one(function (b) { b.stuff = 5; [[0, 0, .28], [.24, .1, .2], [-.2, .14, .2], [.05, -.2, .18], [.1, .28, .17]].forEach(function (p) { b.lump(p[0], p[1], 0, p[2], p[2], p[2], '#fff', .15, 2, { glow: .2 }); }); });
    props.down = one(function (b) { var R = K.rand(9); for (var i = 0; i < 16; i++) b.ball((R() - .5) * 1.5, (R() - .5) * 1.1, (R() - .5) * .8, .075, .028, .05, '#fffdf5', { lo: 1, rz: R() * 3, glow: .25 }); });
    props.arrow = one(function (b) { b.stuff = 1; b.glow = .7; b.can(0, .17, 0, .2, .02, .3, '#ffd24a', { n: 4 }); b.can(0, .42, 0, .07, .07, .22, '#ffd24a', { n: 4 }); });
    ['stars', 'cork', 'puff', 'down', 'arrow'].forEach(function (k) { props[k].visible = false; });
    var ca = new K.Kit(), fl = new T.PlaneGeometry(1, 1); P.C.forEach(function (c, i) { var e = i ? 0 : .72; ca.add(fl, c[0] + e, c[1] + .54, c[2], '#000', { rx: -1.5708, sx: i ? 3 : 1.6, sy: 1.4 }); ca.add(fl, c[0] + e, c[1] + 2.205, c[2], '#000', { rx: -1.5708, sx: i ? 3.2 : 1.8, sy: 1.6 }); }); shadowFloor = new T.Mesh(ca.geo(), new T.ShadowMaterial({ opacity: .5, color: '#1a0f24' })); shadowFloor.receiveShadow = true; S.add(shadowFloor);
    sync(V);
  }
  /* ---- places ---- */
  function key(c, up) { return c * 2 + (up ? 1 : 0); }
  function seatOf(map, id, k, n) { var m = map[id]; if (m && m.k === k) return m.s; var used = {}; for (var j in map) if (map[j].k === k && j !== String(id)) used[map[j].s] = 1; var s = 0; while (used[s] && s < n) s++; map[id] = { k: k, s: s }; return s; }
  function home(i) { var b = V.b[i], s = seatOf(slot, i, key(b.car, b.roof), 5); return CS.place(P, b.car, b.roof, s); }
  function catHome() { var s = seatOf(slot, 'cat', key(V.insp, false), 5); return CS.place(P, V.insp, false, V.insp ? s : 2); }
  function tokHome(t) { var p = V.spot[t]; if (p === 'side') { var c = P.C[0]; return [c[0] - .35, c[1] + .16, c[2] + (tall ? .86 : 1.15)]; } return CS.lay(P, p[0], p[1], seatOf(tslot, t, key(p[0], p[1]), 10)); }
  function near(p) { return P.C.reduce(function (a, b) { return Math.hypot(b[0] - p[0], b[1] + .9 - p[1]) < Math.hypot(a[0] - p[0], a[1] + .9 - p[1]) ? b : a; }); }
  function sync(v) {
    V = v; slot = {}; tslot = {}; figs.forEach(function (f, i) { f.at = home(i); f.face = f.at[0] > near(f.at)[0] ? -.3 : .3; f.fun = null; }); cat.at = catHome(); cat.face = .25; cat.fun = null;
    for (var t in toks) { var on = !!V.spot[t]; toks[t].visible = on; toks[t].scale.setScalar(1); toks[t].rotation.set(0, 0, 0); if (on) toks[t].position.fromArray(tokHome(t)); } for (var k in props) props[k].visible = false; LOOP.poke();
  }
  /* ---- one picture ---- */
  function draw(now, idle) {
    if (!S || dead) return; var t = Math.floor(now / 125) * .125, all = figs.concat(cat);
    all.forEach(function (f, i) {
      var q = CC.pose(), c = near(f.at), live = LOOP.still ? 0 : 1; q.x = f.at[0]; q.y = f.at[1]; q.z = f.at[2]; q.face = f.face; q.tail = .09 * Math.sin(t * 1.7 + i * 2) * live; q.head = .12 * Math.sin(t * .6 + i * 1.9) * live; q.sy = 1 + .012 * Math.sin(t * 2.3 + i) * live; if (Math.sin(t * .9 + i * 2.4) > .985) q.eyes = .15;
      if (f.fun) f.fun(q); q.warm = q.y - c[1] < 1.1 && q.z - c[2] < .7 ? .16 : .03; CC.wear(f, q); f.m.scale.multiplyScalar(f.k * (f.big || 1)); f.q = q;
    });
    if (nowB >= 0 && figs[nowB]) { var a = figs[nowB]; props.arrow.visible = true; props.arrow.position.set(a.q.x, a.q.y + (a.tall + .12) * a.d.big * a.k + .06 * Math.sin(t * 5), a.q.z); props.arrow.rotation.y = t * 1.6; } else props.arrow.visible = false;
    var t0 = performance.now(); r.render(S, cam);
    if (!idle && now0) { var g = now - now0; if (g < 700) { slow = slow * .9 + g * .1; if (slow > 62 && level < 3 && !stepping) stepping = true; } } now0 = idle ? 0 : now; if (window.GXL3) GXL3.frame(); if (api.after) api.after();
  }
  var stepping = false;
  function calm() { if (stepping) { stepping = false; slow = 0; level++; r.setPixelRatio(ratio()); r.setSize(W, H, false); if (level > 2) { r.shadowMap.enabled = false; shadowFloor.visible = false; figs.concat(cat).forEach(function (f) { f.m.material.needsUpdate = true; }); } } }   // steps down only between two plan cards
  /* ---- moves ---- */
  function act(f, ms, fn) { return LOOP.run(LOOP.still ? Math.min(ms, 260) : ms, function (u) { f.fun = u < 1 ? function (q) { fn(q, u); } : null; }); }
  function hop(f, to, ms, h, n, bulge, o) {   // toys move in hops: flat before, long in the air, flat after
    var a = f.at, sign = Math.sign(to[0] - a[0]); return act(f, ms, function (q, u) { var v = Math.min(.9999, u) * n, k = v % 1, air = clamp((k - .12) / .76), e = (Math.floor(v) + ease(air)) / n; q.x = mix(a[0], to[0], e); q.y = mix(a[1], to[1], e) + h * 4 * air * (1 - air); q.z = mix(a[2], to[2], e) + (bulge || 0) * 4 * e * (1 - e); q.sy = air > 0 && air < 1 ? 1.1 : .8; q.al = q.ar = air > 0 && air < 1 ? 1.1 : .1; if (sign) q.face = sign * .85; if (o) o(q, u); }).then(function () { f.at = to; f.face = to[0] > near(to)[0] ? -.3 : .3; });
  }
  function go(f, to, ms) {   // to another place: in front of the walls inside, over the gaps on the roofs
    var a = f.at, d = Math.hypot(to[0] - a[0], (to[1] - a[1]) * .8), rows = Math.abs(to[1] - a[1]) > 1.4 && Math.abs(to[0] - a[0]) < 3.6; if (d < .05) return Promise.resolve(); if (rows) return hop(f, to, ms || 700, .7, 1, 1.5);
    var up = a[1] - near(a)[1] > 1.4; return hop(f, to, ms || Math.min(1300, 420 + d * 130), up ? .5 : .22, Math.max(1, Math.round(d / (up ? 3.2 : 1.3))), d > 1.6 && !up ? .75 : up ? .1 : .3);
  }
  async function climb(f, to, down) {
    var c = V.b[f.i].car; if (!c) return hop(f, to, 620, .9, 1, .9); var C = P.C[c], lo = [C[0] + 1.33, C[1] + .45, C[2] + 1.2], hi = [lo[0], C[1] + CS.ROOF - .25, lo[2]], A = down ? hi : lo, B = down ? lo : hi;
    await hop(f, A, 380, .3, 1, .1); f.at = B; await act(f, 640, function (q, u) { var s = Math.sin(u * 22); q.x = A[0]; q.z = A[2]; q.y = mix(A[1], B[1], u); q.face = 2.75; q.sy = 1 + .06 * s; q.al = 2.2 + .5 * s; q.ar = 2.2 - .5 * s; q.tail = .35 * s; q.rz = .08 * s; }); await hop(f, to, 380, .4, 1);
  }
  function stars(f, ms) { var st = props.stars; st.visible = true; return act(f, ms, function (q, u) { var s = Math.min(1, u * 5); q.sy = mix(1.1, .72, s); q.sit = s; q.al = q.ar = .5 + .7 * (1 - s); q.tilt = .2 * Math.sin(u * 22); q.eyes = 1.25; st.position.set(f.at[0], f.at[1] + f.tall * f.d.big * f.k * .8, f.at[2]); st.rotation.y = u * 7; }).then(function () { st.visible = false; }); }
  function fly(o, a, b, ms, h, spin) { o.visible = true; return LOOP.run(ms, function (u) { o.position.set(mix(a[0], b[0], u), mix(a[1], b[1], u) + h * 4 * u * (1 - u), mix(a[2], b[2], u)); o.rotation.z = (spin || 0) * (1 - u); }); }
  function burst(o, p, ms, k) { o.visible = true; return LOOP.run(ms, function (u) { o.position.set(p[0], p[1] + .25 * out(u) - (o === props.down ? .8 * u * u : 0), p[2]); o.scale.setScalar(k * (.35 + .75 * out(u) - (o === props.puff ? .9 * u * u : 0))); }).then(function () { o.visible = false; o.scale.setScalar(1); }); }
  function chest(f, z) { return [f.at[0], f.at[1] + .72 * f.k, f.at[2] + (z || .3)]; }
  async function play(e, v) {   // v already stands as it is AFTER the event; everybody finds the way there
    V = v; calm(); var f = typeof e.b === 'number' ? figs[e.b] : null, x = typeof e.at === 'number' ? figs[e.at] : null, dir;
    if (e.e === 'dash' || e.e === 'slide') return go(f, home(e.b), e.e === 'slide' ? 640 : 0);
    if (e.e === 'climb') return climb(f, home(e.b), !e.roof);
    if (e.e === 'flee') { f.big = 1; await act(f, 260, function (q, u) { q.eyes = 1.5; q.sy = 1 + .1 * u; q.al = q.ar = .9; }); return hop(f, home(e.b), 620, 1.0, 1, f.at[1] < near(f.at)[1] + 1 ? .85 : .1, function (q) { q.fl = q.fr = 1.8; q.eyes = 1.5; }); }
    if (e.e === 'inspector') { var w = f && act(f, 700, function (q, u) { q.fl = q.fr = 2.3; q.nod = -.25; q.y += .14 * Math.abs(Math.sin(u * 9.4)); }); await LOOP.wait(f ? 420 : 100); await go(cat, catHome(), 900); return w; }
    if (e.e === 'grab') { var o = toks[e.tok], a = o.position.toArray(), s = Math.sign(a[0] - f.at[0]) || 1; await act(f, 300, function (q, u) { q.sy = 1 - .25 * u; q.nod = .35 * u; q.face = s * .5; q[s > 0 ? 'fr' : 'fl'] = 1.1 * u; }); act(f, 780, function (q, u) { q.al = q.ar = 2.5; q.y += .13 * Math.abs(Math.sin(u * 9.4)); q.eyes = 1.2; }); await fly(o, a, [f.at[0], f.at[1] + f.tall * f.k * f.d.big + .1, f.at[2] + .2], 380, .25); await LOOP.wait(260); await LOOP.run(180, function (u) { o.scale.setScalar(1 - .9 * u); }); o.visible = false; o.scale.setScalar(1); delete tslot[e.tok]; return; }
    if (e.e === 'pop') {
      dir = Math.sign(x.at[0] - f.at[0]) || 1; var tr = f.id === 'toots', yaw = Math.abs(x.at[0] - f.at[0]) < .8 ? dir * .3 : dir * 1.25, aim = function (q, u) { q.face = yaw; if (tr) { q.puff = 1 + .25 * u; q.fl = q.fr = 1.2; } else { q.gun = 1.9; q.fr = 1.5; } q.eyes = 1 - .4 * u; q.sy = 1 + .08 * u; };
      await act(f, 460, aim); var m = chest(f, .35); m[0] += dir * .5; burst(props.puff, m, 380, 1); act(f, 420, function (q, u) { aim(q, 1 - u); q.x -= dir * .16 * (1 - u); }); var far = Math.hypot(x.at[0] - f.at[0], x.at[1] - f.at[1]); await fly(props.cork, m, chest(x), 300 + 60 * far, .14 * far, 9); props.cork.visible = false; return stars(x, 820);
    }
    if (e.e === 'shove') { dir = Math.sign(x.at[0] - f.at[0]) || 1; await act(f, 420, function (q, u) { q.pillow = 1.6 * Math.min(1, u * 3); q.ar = 1.2 + 1.5 * out(u); q.face = dir * .7; q.rz = dir * -.12 * u; }); act(f, 520, function (q, u) { q.pillow = 1.6; q.ar = mix(2.7, .7, Math.min(1, u * 4)); q.face = dir * (.7 + .4 * u); q.sy = 1.05; }); await LOOP.wait(110); burst(props.down, chest(x, .4), 800, 1); return act(x, 300, function (q, u) { q.rz = -dir * .35 * u; q.eyes = 1.4; q.al = q.ar = 1.3; }); }
    if (e.e === 'drop') { var d = toks[e.tok]; d.scale.setScalar(1); return fly(d, chest(f, .3), tokHome(e.tok), 480, .7, 6.28); }
    if (e.e === 'tin') { var tn = toks[e.tok], p = tokHome(e.tok); return fly(tn, tn.position.toArray(), p, 900, 1.6, 0); }
    if (e.e === 'nothing' && f) { if (e.k === 'shove' || e.k === 'pop') { dir = f.i % 2 ? 1 : -1; await act(f, 900, function (q, u) { if (e.k === 'shove') q.pillow = 1.25; else if (f.id !== 'toots' && e.why !== 'no corks left') q.gun = 1.5; q.ar = q.al = 1.4; q.face = dir * 12.57 * out(u); q.eyes = 1.3; }); } return act(f, 620, function (q, u) { q.head = .5 * Math.sin(u * 9); q.nod = .25; q.sy = .94; q.al = q.ar = .5; }); }
    if (e.e === 'tip') return act(f, 700, function (q, u) { q.al = q.ar = 2.4; q.y += .13 * Math.abs(Math.sin(u * 9.4)); });
    if (e.e === 'ticket' || e.e === 'fine') return act(f, 520, function (q, u) { q.nod = .4; q.head = .35 * Math.sin(u * 12); q.sy = .94; });
  }
  function px(p) { V3.fromArray(p).project(cam); return [(V3.x + 1) * W / 2, (1 - V3.y) * H / 2]; }
  var api = {
    flat: false, canvas: canvas, build: build, sync: sync, draw: draw, play: play, now: function (i) { nowB = i; LOOP.poke(); },
    plate: function (car) { var c = P.C[car], p = px([c[0] + (car ? -1.2 : .02), c[1] + .4, c[2] + .8]); return { x: p[0], y: p[1] }; }, place: function (car, up) { var c = P.C[car], a = car ? -1.5 : -.05, b = car ? 1.5 : 1.55, y = c[1] + (up ? CS.ROOF : CS.FLOOR), h = up ? 1.25 : 1.6, p = px([c[0] + a, y + h, c[2] + .5]), q = px([c[0] + b, y - .02, c[2] + .5]); return { x: p[0], y: p[1], w: q[0] - p[0], h: q[1] - p[1] }; },
    fig: function (i) { var f = i === 'cat' ? cat : figs[i], h = f.tall * f.d.big * f.k, o = f.fun && f.q ? [f.q.x, f.q.y, f.q.z] : f.at, a = px(o), b = px([o[0], o[1] + h, o[2]]); return { x: a[0], y: b[1], h: a[1] - b[1] }; },
    stats: function () { return { level: level, ratio: r.getPixelRatio(), calls: r.info.render.calls, tris: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures }; },
    close: function () { dead = true; free(); if (room3) room3.dispose(); r.dispose(); r.forceContextLoss(); canvas.remove(); }
  }; return api;
};
