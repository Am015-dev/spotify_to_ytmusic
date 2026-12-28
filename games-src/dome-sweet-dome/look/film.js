/* Dome Sweet Dome look, part 4: the film (global LOOK). A picture is a pure function of the time. The still set is kept as a picture with its depth; only what moves is drawn.
   ?scene=choose | figures, ?t=12.5 one still, ?still=1 nothing runs by itself, ?reduce=1 stills instead of motion. */
var LOOK = (function (DS) { 'use strict';
  var T = DS.T, K = DS.col, toys = DS.toys, set = DS.set, Q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); }, PI = Math.PI, FPS = 24, END = 27.5;
  var scene = Q.get('scene') || 'film', reduce = Q.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r, S, cam, key, M, place, W, H, stat = { frames: 0 }, m = {}, kept = null, sheetQ, bakeKey = '';
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, soft = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); }, span = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  function back(u) { var c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }

  /* ---- the story ---- */
  var SNAP = 4.0, CARD = 9.2, FLIP = 10.1, GONE = 13.4, MAD = 13.5, WHACK = 17.0, UP = 18.2, CALM = 22.6, SHAKE = 26.2;
  var SAYS = [[0, 'A quiet morning. Nobody suspects a thing.'], [4.15, 'The canteen is open. Eight move in.'], [CARD, 'One card for everybody. What could go wrong?'], [FLIP + .5, 'The robot has decided to help.'], [WHACK + .15, 'It has opened a window.'], [UP + .9, 'Five people went out for fresh air.'], [CALM, '27 left. More soup for each.'], [SHAKE - .5, 'Shake well and start again.']];
  var STILLS = [1.5, 6.4, 9.9, 11.8, 15.6, 17.5, 20.2, 24.4];
  var ROCK = [.12, -.72], HOMES = [[-2.15, .7], [-1.6, 1.15], [-1.05, .85], [-1.2, 1.75], [-.62, 1.55], [-.5, 2.2], [.02, 1.72], [.2, 2.3], [.8, 1.95], [1.2, 1.55], [-2.35, -.95], [1.35, -1.5], [2.2, -1.1]], QUEUE = [[1.05, .42], [1.42, .5], [1.8, .44], [2.16, .3], [1.3, .95], [1.7, .98], [2.1, .84], [1.85, 1.42]];
  var TOP = [[-1.25, .5], [-.62, .9], [.05, .62], [.7, .95], [1.3, .45]], CANTEEN = [1.48, -.45], DOME = [-1.45, -.35], TINTS = [K.RED, '#46b3ad', K.SUN, '#5b9be0', '#f2efe6'], ARRIVE = [], LEAVE = [];
  for (var i0 = 0; i0 < 8; i0++) ARRIVE.push(5.0 + i0 * .36); for (i0 = 0; i0 < 5; i0++) LEAVE.push(UP + i0 * .62);
  function counted(t) { var n = 24, i; ARRIVE.forEach(function (a) { n += soft(span(t, a, a + .25)); }); LEAVE.forEach(function (a) { n -= back(span(t, a + .75, a + 1.1)) * (t > a + .75 ? 1 : 0); }); return t > SHAKE + .4 ? 24 : n; }
  var OTHERS = [[29, 24, 18.9], [30, 28, 19.6], [26, 19, 20.4]];

  function folk(t) {   // everybody outside: [x, y, z, face, lean, k, left arm, right arm, tint, on ground]
    var L = [];
    HOMES.forEach(function (h, i) {
      var s = t * .9 + i * 2.3, go = i % 3 ? .10 : .2, walk = Math.max(0, Math.sin(s * .8)), x = h[0] + go * Math.sin(s * .5), z = h[1] + go * .6 * Math.cos(s * .5), hop = Math.abs(Math.sin(t * 9 + i)) * .03 * walk, face = .5 * Math.sin(s * .5 + 1), l = .15, q = .15;
      var shock = t > WHACK && t < WHACK + .55 ? Math.sin((t - WHACK) / .55 * PI) * (.22 + .05 * (i % 3)) : 0, bye = t > UP + .5 && t < CALM ? 1 : 0; if (shock) l = q = 2.6; if (bye && i % 3 !== 2) { q = 2.5 + .45 * Math.sin(t * 11 + i); face = clamp((-x) * .3, -.6, .6); }
      if (t > CALM + .4 && t < SHAKE && i % 2) { l = q = 2.5; hop += Math.abs(Math.sin(t * 6 + i)) * .09; } if (i === 6 && t > 1 && t < 3.4) q = 2.4 + .4 * Math.sin(t * 9);
      L.push([x, set.height(x, z) + hop + shock, z, face, .07 * Math.sin(t * 9 + i) * walk, 1, l, q, i % 5, 1]);
    });
    QUEUE.forEach(function (q, i) { var a = ARRIVE[i], u = span(t, a, a + 1.5); if (t < a) return; var x = mix(ROCK[0], q[0], soft(u)), z = mix(ROCK[1], q[1], soft(u)), mid = Math.sin(u * PI), hop, wait = u >= 1, up = 0, l = 0, shock = t > WHACK && t < WHACK + .55 ? Math.sin((t - WHACK) / .55 * PI) * .25 : 0; z += mid * .75; x -= mid * .1; hop = wait ? 0 : Math.abs(Math.sin(u * 5 * PI)) * .22; if (wait && t < a + 2.1) up = 2.5; if (shock) up = 2.6; if (t > CALM + .4 && t < SHAKE) { hop = Math.abs(Math.sin(t * 6 + i)) * .1; up = 2.5; }
      L.push([x, set.height(x, z) + hop + shock, z, wait ? .35 * Math.sin(t * .7 + i * 2) : Math.atan2(q[0] - ROCK[0], .7), wait ? .04 * Math.sin(t * 3 + i) : .12 * Math.sin(u * 30), Math.min(1, .3 + u * 5), up || .2 + mid, up || .2 + mid, (i + 2) % 5, 1]); });
    TOP.forEach(function (p, i) { var a = LEAVE[i], u = span(t, a, a + 3.0); if (t < a) return; var e = soft(u) * .75 + u * .25, z = p[1], roof = Math.sqrt(8.3 - p[0] * p[0] - z * z) - (i === 2 ? 1.12 : .62), bump = t > a + 3 ? Math.exp(-(t - a - 3) * 2.4) * Math.abs(Math.sin((t - a - 3) * 6)) * .28 : 0, x = mix(DOME[0] + .1 * i - .2, p[0], out(u)) + .16 * Math.sin(u * 9 + i) * (1 - u), y = mix(-.2, roof, e) - bump + (u >= 1 ? .02 * Math.sin(t * 2 + i) : 0), w = 2.5 + .5 * Math.sin(t * 8 + i * 2);
      L.push([x, y, mix(DOME[1], z, soft(span(u, .1, .7))), clamp(-x * .25, -.4, .4), (i % 2 ? 1 : -1) * (.32 * Math.sin(u * 5 + i) * (1 - u * .4) + .1), Math.min(1, .4 + u * 6), i === 2 ? 2.7 : .9 + .3 * Math.sin(t * 3 + i), w, (i * 2 + 1) % 5, 0]); });
    return L;
  }

  /* ---- renderer, lights, the room that the tin mirrors ---- */
  function env() {
    var s = new T.Scene(), b = function (c, x, y, z, w, h, d) { var q = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); q.position.set(x, y, z); s.add(q); return q; }; b('#8f9c94', 0, 0, 0, 20, 12, 20); b('#7a5638', 0, -5.6, 0, 19, .3, 19); var w = b('#fff', -9, 2.4, 3, .2, 5, 5); w.material.color.setRGB(9, 8.6, 7.8); w = b('#fff', -4, 5.8, 5, 6, .2, 3); w.material.color.setRGB(5, 5, 5); w = b('#fff', 9, 1, 4, .2, 3, 1.4); w.material.color.setRGB(3, 3.4, 4);
    var p = new T.PMREMGenerator(r), t = p.fromScene(s, .03).texture; return t;
  }
  function init() {
    r = new T.WebGLRenderer({ canvas: $('#film'), antialias: true, preserveDrawingBuffer: true }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false; DS.material(env());
    $('#film').addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }); $('#film').addEventListener('webglcontextrestored', function () { bakeKey = ''; make(); });
  }
  function lights(s, x) { key = new T.DirectionalLight('#fff1d6', 2.5); key.position.set(-7, 11, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); var c = key.shadow.camera; c.left = -x; c.right = x; c.top = 8; c.bottom = -8; c.near = 1; c.far = 34; key.shadow.bias = -.0006; key.shadow.normalBias = .025; key.shadow.radius = 3; s.add(key, new T.HemisphereLight('#e4f0ff', '#c79a78', 1.25)); }
  function size() { W = innerWidth; H = innerHeight; r.setPixelRatio(Math.min(2, Math.max(1, devicePixelRatio || 1))); r.setSize(W, H, false); }

  function lens() {   // the globe fills the width of a phone, the height of a laptop
    var tall = W < 900, pitch = .31, px = tall ? W * .985 / 6 : (H - 178) / 6.85, fov = 24, dist, cy = tall ? H - 112 - 3.62 * px : 40 + 3 * px; cam = new T.PerspectiveCamera(fov, W / H, 1, 80); dist = H / px / 2 / Math.tan(fov * PI / 360); dist = Math.hypot(dist, 3);
    cam.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, 0, H / 2 - cy, W, H); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    var v = new T.Vector3(), at = function (x, y, z) { v.set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(cam).sub(cam.position); return v.clone().multiplyScalar((z - cam.position.z) / v.z).add(cam.position); }, top = cy - 3.05 * px, hi = tall ? Math.min(128, top + 26 - 10) : 215, foot = tall ? top + 26 : 262;
    return { tall: tall, at: at, px: px, cy: cy, rivals: tall ? [[W * .175, foot, hi], [W * .5, top - 6, Math.min(hi, top - 14)], [W * .825, foot, hi]].map(function (q) { return [q[0], Math.min(foot, top - 6), Math.min(hi, top - 14)]; }) : [[W * .70, foot, hi], [W * .81, foot, hi], [W * .92, foot, hi]] };
  }

  /* ---- the kept picture ---- */
  function bake(k) {
    if (bakeKey === k) return; bakeKey = k; var z = r.getDrawingBufferSize(new T.Vector2()); m.canteen.visible = k === 'b'; M.visible = false; sheetQ.visible = false; if (kept) { kept.lit.dispose(); kept.depth.depthTexture.dispose(); kept.depth.dispose(); }
    r.info.reset(); r.shadowMap.needsUpdate = true; r.render(S, cam); stat.bake = [r.info.render.calls, r.info.render.triangles]; var lit = new T.FramebufferTexture(z.x, z.y); lit.minFilter = lit.magFilter = T.LinearFilter; r.copyFramebufferToTexture(new T.Vector2(), lit); var d = new T.WebGLRenderTarget(z.x, z.y); d.depthTexture = new T.DepthTexture(z.x, z.y, T.UnsignedIntType); r.setRenderTarget(d); r.render(S, cam); r.setRenderTarget(null);
    kept = { lit: lit, depth: d }; sheetQ.material.uniforms.lit.value = lit; sheetQ.material.uniforms.far.value = d.depthTexture; m.glass.material.uniforms.kept.value = lit; m.glass.material.uniforms.px.value.copy(z); M.visible = true; sheetQ.visible = true;
  }
  function film() {
    S = new T.Scene(); lights(S, 9.5); var L = lens(); place = set.build(L); S.add(place.g); place.L = L; var GY = set.GY;
    [['dome', DOME, .28], ['green', [-.98, -1.72], .12], ['rocket', [.25, -1.5], .4]].forEach(function (b) { set.put(place.g, toys.make(b[0]), b[1][0], GY - .02, b[1][1], b[2]); }); m.canteen = set.put(place.g, toys.make('soup'), CANTEEN[0], GY - .02, CANTEEN[1], -.22);
    M = new T.Group(); S.add(M); var add = function (o) { o.traverse(function (c) { c.castShadow = false; }); M.add(o); return o; };
    m.drop = add(toys.make('soup')); m.lid = add(toys.make('lid')); m.lid.rotation.order = 'YXZ'; m.crack = add(toys.crack()); m.robot = toys.robot(); add(m.robot.g); m.robot.g.scale.setScalar(1.12);
    var N = 26, s = DS.sheet(), h = DS.sheet(); toys.body(s); toys.hand(h); m.folk = add(new T.InstancedMesh(s.geo(), DS.mat(), N)); m.arms = add(new T.InstancedMesh(h.geo(), DS.mat(), N * 2)); [m.folk, m.arms].forEach(function (x) { x.frustumCulled = false; x.receiveShadow = true; x.setColorAt(0, new T.Color()); });
    m.chute = add(toys.parachute(DS.sheet()).mesh()); m.chute.material = DS.mat();
    m.blob = add(new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#2b2050', transparent: true, depthWrite: false, opacity: .55, alphaMap: set.canvas(64, 64, function (g) { var q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#999'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }) }), N + 2)); m.blob.frustumCulled = false; m.blob.renderOrder = 1;
    var P = new T.BufferGeometry(); P.setAttribute('position', new T.BufferAttribute(new Float32Array(300 * 3), 3)); P.setAttribute('a', new T.BufferAttribute(new Float32Array(300), 1)); m.dust = add(new T.Points(P, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { k: { value: 1 } }, vertexShader: 'attribute float a; varying float A; uniform float k; void main() { A = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = k * (.6 + .4 * fract(position.x * 7.)); }', fragmentShader: 'varying float A; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., .98, .94, A * (1. - smoothstep(.3, .5, d))); }' }))); m.dust.frustumCulled = false; m.dust.renderOrder = 3; m.dust.material.uniforms.k.value = L.px * .085 * r.getPixelRatio();
    m.glass = add(set.glass(set.R, 1)); card(); add(m.card); [place.wheels].concat(place.rivals).forEach(function (w) { w.parent.updateWorldMatrix(true, false); w.updateWorldMatrix(true, false); var g = w.matrixWorld.clone(); M.add(w); w.matrix.copy(g); w.matrixAutoUpdate = false; });
    sheetQ = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { lit: { value: null }, far: { value: null } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D lit, far; void main() { ivec2 q = ivec2(gl_FragCoord.xy); gl_FragColor = vec4(texelFetch(lit, q, 0).rgb, 1.); gl_FragDepth = texelFetch(far, q, 0).r; }', depthFunc: T.AlwaysDepth, toneMapped: false })); sheetQ.frustumCulled = false; sheetQ.renderOrder = -9; S.add(sheetQ);
  }
  function hideSet(v) { place.g.visible = v; }

  function card() {   // the shared card: a tin plate, printed on both sides
    var w = 2.6, h = 3.5, s = DS.sheet(), g = m.card = new T.Group(), rt = new T.WebGLRenderTarget(512, 480, { samples: 4 }), c = new T.PerspectiveCamera(24, 512 / 480, .1, 30), s2 = new T.Scene(), b = toys.robot(); s2.background = new T.Color('#2a9d98'); s2.add(new T.HemisphereLight('#fff', '#d9b08a', 1.9)); var k = new T.DirectionalLight('#fff', 2.4); k.position.set(-3, 5, 6); s2.add(k); b.g.rotation.y = -.5; b.arms[0].rotation.x = -2.5; b.arms[1].rotation.x = -.5; b.head.rotation.z = .1; s2.add(b.g); c.position.set(0, 1.3, 5.3); c.lookAt(0, 1.1, 0); r.setRenderTarget(rt); r.render(s2, c); r.setRenderTarget(null);
    s.box(w, h, .07, { cell: 'clean', col: K.CREAM, e: .03 }); g.add(s.mesh()); g.children[0].position.y = -h / 2; g.children[0].receiveShadow = false;
    var face = function (z, draw) { var q = new T.Mesh(new T.PlaneGeometry(w - .06, h - .06), new T.MeshBasicMaterial({ map: set.canvas(508, 688, draw) })); q.position.z = z; if (z < 0) q.rotation.y = PI; g.add(q); return q; };
    face(.037, function (x, w, h) { x.fillStyle = K.CREAM; x.fillRect(0, 0, w, h); x.strokeStyle = K.RED; x.lineWidth = 18; x.beginPath(); x.roundRect(20, 20, w - 40, h - 40, 26); x.stroke(); x.textAlign = 'center'; x.fillStyle = K.RED; x.font = '900 74px litho'; x.fillText('Helpful Robot', w / 2, 108, w - 90); x.fillStyle = K.INK; x.font = '900 52px litho'; x.fillText('Everybody', w / 2, 590); x.fillText('loses people', w / 2, 638); });
    face(-.037, function (x, w, h) { x.fillStyle = K.RED; x.fillRect(0, 0, w, h); x.strokeStyle = K.CREAM; x.lineWidth = 12; x.beginPath(); x.roundRect(22, 22, w - 44, h - 44, 26); x.stroke(); x.fillStyle = '#b32a20'; for (var i = 0; i < 9; i++) for (var j = 0; j < 12; j++) { x.beginPath(); x.arc(58 + i * 49 + (j % 2) * 12, 66 + j * 51, 8, 0, 7); x.fill(); } x.fillStyle = K.CREAM; x.beginPath(); x.arc(w / 2, h / 2, 132, 0, 7); x.fill(); var o = DS.setG(x); DS.smile(w / 2, h / 2 + 4, 2.45, K.SUN); DS.setG(o); });
    var q = new T.Mesh(new T.PlaneGeometry(2.14, 2.01), new T.MeshBasicMaterial({ map: rt.texture })); q.position.set(0, .13, .042); g.add(q);
  }

  /* ---- one picture ---- */
  var X = new T.Matrix4(), Y = new T.Matrix4(), QQ = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), V1 = new T.Vector3(), CO = new T.Color(), shown = '';
  function mat(x, y, z, rx, ry, rz, k) { return X.compose(V.set(x, y, z), QQ.setFromEuler(E.set(rx, ry, rz, 'YXZ')), V1.setScalar(k)); }
  function robot(t) {
    var R0 = m.robot, go = soft(span(t, 14.5, 16.3)), home = soft(span(t, 23.2, 24.6)), off = soft(span(t, 17.75, 18.5)), mad = t > MAD && t < CALM - .4, x = mix(.42, -.32, go) + .95 * off, z = mix(.8, .42, go) + .1 * off, walk = t > 14.5 && t < 16.3 || off > 0 && off < 1, sh = mad && t < 14.5 ? Math.sin(t * 60) * .03 : 0, w = walk ? Math.sin(t * 13) : 0, wind = soft(span(t, 16.3, 16.75)) - span(t, 16.86, WHACK), after = span(t, WHACK, WHACK + .5);
    R0.g.position.set(x + sh, set.GY + .03 + Math.abs(w) * .05, z); R0.g.rotation.set(0, mix(-.62, -.95, go) + home * .75, w * .09); R0.feet[0].position.set(-.21, Math.max(0, w) * .13, w * .12); R0.feet[1].position.set(.21, Math.max(0, -w) * .13, -w * .12);
    var hit = t > 16.3 && t < 17.75, wave = span(t, 24.3, 24.6) * (t < SHAKE ? 1 : 0); R0.arms[0].rotation.set(walk ? -w * .6 : mad ? -.6 : -.12 - wave * 2.6, 0, wave * (.3 * Math.sin(t * 9) - .3)); R0.arms[1].rotation.set(hit ? -1.35 - wind * 1.55 + .12 * Math.exp(-after * 5) * Math.sin(after * 40) : walk ? w * .6 : mad ? -.6 : -.12, 0, 0);
    R0.top.rotation.x = hit ? wind * -.22 + (t > 16.86 && t < 17.6 ? .16 * (1 - after) : 0) : 0; R0.head.rotation.set(0, t > 14 && t < 16.2 ? soft(span(t, 13.7, 14.5)) * 2 * PI + .18 * Math.sin(t * 11) : t > WHACK && t < CALM ? -.1 * off : .12 * Math.sin(t * .9), mad ? .09 * Math.sin(t * 21) : t > CALM && t < SHAKE ? .14 : 0); if (t > 13.7 && t <= 14) R0.head.rotation.y = soft(span(t, 13.7, 14.5)) * 2 * PI;
    R0.head.rotation.x = -.3 * off * (1 - soft(span(t, CALM, CALM + .5)));   // it watches them go
    R0.key.rotation.z = -t * .9 - 9 * Math.max(0, Math.min(t, 21.5) - MAD); R0.eyes.forEach(function (e, i) { e.scale.setScalar(mad ? (i ? 1.5 : 1.12) : 1); e.material.color.set(mad ? '#ff4a35' : '#fff'); e.material.emissive.set(mad ? '#4a0602' : '#20524a'); });
  }
  function draw(t) {
    var L = place.L, on = t >= SNAP && t < SHAKE + .55; hideSet(true); bake(on ? 'b' : 'a'); hideSet(false); robot(t);
    var d = span(t, 3.35, SNAP), q = t > SNAP && t < SNAP + .3; m.drop.visible = t > 3.35 && t < SNAP; m.drop.position.set(CANTEEN[0], set.GY - .02 + 2.3 * (1 - d * d), CANTEEN[1]); m.drop.scale.setScalar(Math.min(1, .55 + d * 1.5)); m.drop.rotation.set(0, -.22, .12 * (1 - d));
    var lift = t < WHACK ? 0 : t < SHAKE + .55 ? back(span(t, WHACK + .02, WHACK + .3)) + .05 * Math.sin((t - WHACK) * 16) * Math.exp(-(t - WHACK) * 2) : 0, a = .28, hz = toys.HINGE; m.lid.position.set(DOME[0] + Math.sin(a) * hz[2], set.GY - .02 + hz[1] - .04 * Math.min(1, lift), DOME[1] + Math.cos(a) * hz[2]); m.lid.rotation.set(-1.3 * lift, a, 0);
    m.crack.visible = lift > 0; m.crack.position.set(DOME[0], set.GY - .02, DOME[1]); m.crack.rotation.y = a; m.crack.geometry.setDrawRange(0, Math.ceil(span(t, WHACK, WHACK + .25) * m.crack.geometry.index.count / 12) * 12);
    var F = folk(t), n = 0, b = 0; m.chute.visible = false;
    var blob = function (x, z, y, k) { var g = set.height(x, z), s = k * clamp(1 - (y - g) * .7, 0, 1); if (s > .05) m.blob.setMatrixAt(b++, mat(x + .07 * k, g + .035, z + .02, 0, 0, 0, s)); };
    F.forEach(function (f, i) {
      Y.copy(mat(f[0], f[1], f[2], 0, f[3], f[4], f[5])); m.folk.setMatrixAt(i, Y); CO.set(TINTS[f[8]]); m.folk.setColorAt(i, CO); if (f[9]) blob(f[0], f[2], f[1], .5);
      [-1, 1].forEach(function (s, j) { mat(s * .1, .19, 0, 0, 0, s * f[6 + j], 1); X.premultiply(Y); m.arms.setMatrixAt(n, X); m.arms.setColorAt(n++, CO); }); if (!f[9] && f[8] === 0 && t < SHAKE + .55) { m.chute.visible = true; m.chute.matrixAutoUpdate = false; m.chute.matrix.copy(Y); }
    });
    m.folk.count = F.length; m.arms.count = n; blob(m.robot.g.position.x + .12, m.robot.g.position.z, set.GY, 1.5); if (m.drop.visible) blob(CANTEEN[0], CANTEEN[1] + .2, m.drop.position.y - .6, 2.2); m.blob.count = b; [m.folk, m.arms, m.blob].forEach(function (x) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; });
    /* moon dust: shaken, sinking, and thrown up where something lands */
    var up = Math.max(span(t, SHAKE, SHAKE + .5), 1 - span(t, .2, 3.4)), P = m.dust.geometry.attributes.position, A = m.dust.geometry.attributes.a, i, puffs = [[SNAP, CANTEEN[0], CANTEEN[1] + .3, 1.0], [WHACK, DOME[0] + .1, DOME[1] + .3, .9]];
    for (i = 0; i < 300; i++) { var h1 = (i * .61803) % 1, h2 = (i * .75488) % 1, h3 = (i * .5698) % 1;
      if (i < 230) { var tt = t > SHAKE ? t - END : t, ang = h1 * 6.283 + tt * (1.1 * up + .06), rad = 2.5 * Math.sqrt(h2), yy = mix(-1, 2.4, (h3 - tt * .11 + 9) % 1), lim = Math.sqrt(Math.max(.1, 7.6 - yy * yy)); rad = Math.min(rad, lim); P.setXYZ(i, Math.sin(ang) * rad, yy, Math.cos(ang) * rad); A.setX(i, .95 * clamp(up * 1.6 - h2 * .4, i % 9 ? 0 : .5, 1)); }
      else { var p = puffs[i < 265 ? 0 : 1], u = span(t, p[0], p[0] + .9), an = h1 * 6.283, ra = p[3] * (.75 + out(u) * (.35 + h2 * .5)); P.setXYZ(i, p[1] + Math.sin(an) * ra, set.GY + .1 + h3 * .7 * 4 * u * (1 - u), p[2] + Math.cos(an) * ra * .8); A.setX(i, u > 0 && u < 1 ? 1 - u : 0); } }
    P.needsUpdate = A.needsUpdate = true; var ve = Math.max(soft(span(t, SHAKE, SHAKE + .5)), 1 - soft(span(t, 0, 1.1))); m.glass.material.uniforms.veil.value = ve; m.glass.material.uniforms.turn.value = t > SHAKE ? t - END : t;
    /* counters */
    var set2 = function (w, n, hot) { w.material.uniforms.d.value.set(Math.floor(n / 10) + Math.max(0, n % 10 - 9), n % 10); w.material.uniforms.flash.value = hot; }, c = counted(t), hot = LEAVE.reduce(function (h, a) { return Math.max(h, t > a + .75 ? 1 - span(t, a + .75, a + 1.3) : 0); }, 0); set2(place.wheels, c, hot); stat.people = Math.round(c);
    place.rivals.forEach(function (w, i) { var o = OTHERS[i], u = t > SHAKE + .4 ? 0 : span(t, o[2], o[2] + 1.2); set2(w, mix(o[0], o[1], soft(u)), u > 0 && u < 1 ? 1 : 0); });
    /* the card */
    var inn = back(span(t, CARD - .1, CARD + .3)), bye = soft(span(t, GONE - .35, GONE)), k = m.card; k.visible = t > CARD - .1 && t < GONE; if (k.visible) { var tall = L.tall, wpx = tall ? 236 : 330, at = L.at(tall ? W / 2 : W * .175, tall ? L.cy - 18 : H * .43, 4.4), s = wpx / 2.6 * cam.position.distanceTo(at) * 2 * Math.tan(cam.fov * PI / 360) / H; k.position.copy(at); k.quaternion.copy(cam.quaternion); var fl = soft(span(t, FLIP, FLIP + .45)); k.rotateY(PI * (1 - fl)); k.scale.setScalar(s * inn * (1 - bye * .98) * (1 + .08 * Math.sin(fl * PI))); }
    r.info.reset(); r.render(S, cam); stat.frames++; stat.calls = r.info.render.calls; stat.tris = r.info.render.triangles; var say = SAYS.filter(function (x) { return t >= x[0]; }).pop()[1]; if (say !== shown) { shown = say; $('#say').textContent = say; }
  }

  /* ---- the choice: four tin plates on the desk ---- */
  var PLATES = [{ k: 'dome', name: 'Tin Dome', cost: 3, n: 6, say: 'First to crack', line: 'Tin Dome: pay 3, six move in.' }, { k: 'soup', name: 'Canteen', cost: 4, n: 8, say: 'Nobody leaves hungry', line: 'Canteen: pay 4, eight move in.' }, { k: 'green', name: 'Greenhouse', cost: 2, n: 2, say: 'Saves one from hunger', line: 'Greenhouse: pay 2, two move in.' }, { k: 'rocket', name: 'Rocket', cost: 5, n: 3, say: 'Four can leave in time', line: 'Rocket: pay 5, three move in.' }], pick = -1;
  function choose() {
    S = new T.Scene(); lights(S, W < 900 ? 6 : 10); key.position.set(-6, 7, 13); var tall = W < 900, U = tall ? W / 7.2 : Math.min(W / 17, H / 9.4), h = H / U, w = W / U; cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, 60); cam.position.z = 30; cam.updateMatrixWorld();
    var bg = new T.Mesh(new T.PlaneGeometry(22, 22), set.plain(set.canvas(1024, 1024, set.wood), .55)); bg.receiveShadow = true; S.add(bg); $('#over').innerHTML = '';
    var pw = tall ? 3.3 : 3.75, ph = tall ? Math.min(5.35, (h - 2.65) / 2 - .16) : 6.3, y0 = h / 2 - (tall ? .85 : 1.0); m.plates = PLATES.map(function (p, i) {
      var g = new T.Group(), s = DS.sheet(), x = tall ? (i % 2 ? 1 : -1) * (pw / 2 + .11) : (i - 1.5) * (pw + .3), y = tall ? y0 - ph / 2 - Math.floor(i / 2) * (ph + .18) : y0 - ph / 2, col = [K.TEAL, K.RED, '#4a9a50', '#2d63b5'][i], my = ph / 2 - (tall ? 2.95 : 3.7);
      s.at(0, -ph / 2, .1).box(pw, ph, .16, { cell: 'plain', col: col, e: .07 }).at(0, -ph / 2 + .13, .2).box(pw - .26, ph - .26, .05, { cell: 'clean', col: K.CREAM, e: .02 }).at(0, my - .2, .235).box(pw - .5, tall ? 2.35 : 3.0, .03, { cell: 'clean', col: ['#f3c65b', '#8cc9c0', '#f4d9a2', '#f0a58b'][i], e: .012 }); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) { s.as('steel').at(c[0] * (pw / 2 - .1), c[1] * (ph / 2 - .1), .19, PI / 2).ball(.05, { segs: 7, rows: 4, cell: 'clean' }).as('tin'); });
      s.as('satin').at(-pw / 2 + .52, ph / 2 - .55, .22, PI / 2).turn([[.47, 0], [.47, .1], [.47, .1], [.4, .13], [.39, .1], [0, .1]], { segs: 28, cell: 'brass' }).at(); var a = DS.sheet(); toys.body(a, 2); for (var j = 0; j < a.m.length / 3; j++) if (a.m[j * 3 + 2]) { var q = new T.Color(TINTS[i === 0 ? 0 : i]); a.c[j * 3] *= q.r; a.c[j * 3 + 1] *= q.g; a.c[j * 3 + 2] *= q.b; }
      g.add(s.mesh()); var c = a.mesh(); c.scale.setScalar(1.45); c.position.set(pw / 2 - 1.36, ph / 2 - .93, .35); g.add(c); var b = toys.make(p.k), kk = { dome: 1.12, soup: 1.12, green: 1.34, rocket: .86 }[p.k] * (tall ? 1 : 1.3); if (p.k === 'dome') { var l = toys.make('lid'); l.position.fromArray(toys.HINGE); b.add(l); } b.scale.set(kk, kk, kk * .6); b.rotation.set(.3, -.35, 0); b.position.set(0, my - .02, .55); g.add(b); g.position.set(x, y, 0); g.rotation.z = [.012, -.01, -.014, .012][i]; S.add(g);
      var e = document.createElement('button'), X0 = (x - pw / 2 + w / 2) * U, Y0 = (h / 2 - y - ph / 2) * U; e.className = 'plate'; e.style.cssText = 'left:' + X0 + 'px;top:' + Y0 + 'px;width:' + pw * U + 'px;height:' + ph * U + 'px'; e.setAttribute('aria-pressed', 'false'); e.setAttribute('aria-label', p.name + ', costs ' + p.cost + ', ' + p.n + ' people move in. ' + p.say); e.innerHTML = '<i style="left:' + .52 * U + 'px;top:' + .55 * U + 'px">' + p.cost + '</i><u style="left:' + (pw - .58) * U + 'px;top:' + .55 * U + 'px">+' + p.n + '</u><b>' + p.name + '</b><span>' + p.say + '</span>'; e.onclick = function () { take(i); }; $('#over').appendChild(e); return { g: g, e: e, y: y };
    });
    var d = DS.sheet(); d.as('brass'); for (var i = 0; i < 6; i++) d.at((tall ? .15 : .2) + i * .52, h / 2 - .43, .05, PI / 2).turn([[.24, 0], [.24, .07], [.24, .07], [.19, .1], [.18, .07], [0, .07]], { segs: 18, cell: 'brass' }); S.add(d.mesh()); var p = document.createElement('p'); p.id = 'purse'; p.textContent = 'You have 6'; p.style.cssText = 'right:' + (w / 2 + (tall ? .25 : .35)) * U + 'px;top:' + .43 * U + 'px'; $('#over').appendChild(p); take(-1);
  }
  function take(i) { pick = i; m.plates.forEach(function (p, j) { var on = j === i; p.g.position.z = on ? .8 : 0; p.g.scale.setScalar(on ? 1.03 : 1); p.e.setAttribute('aria-pressed', on); }); $('#say').textContent = i < 0 ? 'Pick one building.' : PLATES[i].line; r.shadowMap.needsUpdate = true; r.info.reset(); r.render(S, cam); stat.frames++; stat.calls = r.info.render.calls; stat.tris = r.info.render.triangles; if (i >= 0) DS.sound.click(); }

  function figures() {   // all of them in a row. &ink=1 in one colour
    S = new T.Scene(); lights(S, 10); S.background = new T.Color(Q.has('ink') ? '#fff' : '#efe3c8'); var w = 14.6, h = w * H / W; cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, 60); cam.position.set(0, 7.2, 22); cam.lookAt(0, .95, 0); var fl = new T.Mesh(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ opacity: .28 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; S.add(fl); var x = -6.1;
    var dye = function (s, c) { var q = new T.Color(c); for (var j = 0; j < s.m.length / 3; j++) if (s.m[j * 3 + 2]) { s.c[j * 3] *= q.r; s.c[j * 3 + 1] *= q.g; s.c[j * 3 + 2] *= q.b; } return s.mesh(); }, put = function (o, x, k, ry, y) { o.position.set(x, y || 0, 0); o.rotation.y = ry || 0; o.scale.setScalar(k); S.add(o); };
    var R0 = toys.robot(); R0.arms[1].rotation.x = -2.5; put(R0.g, x + .3, 1.15, -.6); var s = DS.sheet(); put(dye(toys.body(s, 1), K.RED), -3.75, 2.5); s = DS.sheet(); s.at(); put(dye(toys.body(s, 2), '#46b3ad'), -2.55, 2.5, 0, .75); S.children[S.children.length - 1].rotation.z = .3; var pc = new T.Group(); s = DS.sheet(); pc.add(dye(toys.body(s, 2), '#5b9be0'), toys.parachute(DS.sheet()).mesh()); put(pc, -1.25, 1.9, 0, .5); s = DS.sheet(); var bx = new T.Group(), man = dye(toys.body(s, 2), K.SUN); man.position.y = .2; bx.add(man, toys.crate(DS.sheet()).mesh()); put(bx, .1, 1.7, -.25);
    var dm = toys.make('dome'), l = toys.make('lid'); l.position.fromArray(toys.HINGE); l.rotation.x = -1.6; dm.add(l, toys.crack()); put(dm, 1.7, .95, .1); put(toys.make('soup'), 3.45, .95, -.3); put(toys.make('green'), 5.05, .95, -.25); put(toys.make('rocket'), 6.15, .85, .3); if (Q.has('ink')) { fl.visible = false; S.overrideMaterial = new T.MeshBasicMaterial({ color: '#1c1824', side: T.DoubleSide }); } $('#line').hidden = true; r.shadowMap.needsUpdate = true; r.render(S, cam);
  }

  /* ---- running: three rounds, then it rests until a tap ---- */
  var T0 = 0, last = -1, raf = 0, on = false;
  function tick() { raf = requestAnimationFrame(tick); var n = Math.floor((performance.now() - T0) / 1000 * FPS); if (n === last) return; if (n >= 3 * END * FPS) { draw(24.4); stop(); return; } DS.sound.at(last / FPS % END, n / FPS % END); last = n; draw(n / FPS % END); }
  function play(t) { stop(); on = true; T0 = performance.now() - (t || 0) * 1000; last = -1; tick(); }
  function stop() { on = false; cancelAnimationFrame(raf); }
  function slides() { var i = 0; stop(); draw(STILLS[0]); if (Q.has('still')) return; on = true; LOOK.timer = setInterval(function () { i = (i + 1) % STILLS.length; draw(STILLS[i]); }, 3400); }
  function make() {
    size(); clearInterval(LOOK.timer); bakeKey = ''; if (scene === 'choose') return choose(); if (scene === 'figures') return figures(); film(); if (Q.has('t')) return draw(+Q.get('t')); if (reduce) return slides(); if (Q.has('still')) return draw(0); play(0);
  }
  function start() {
    try { init(); } catch (e) { $('#say').textContent = 'This look needs WebGL.'; return; } make(); var w; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(make, 200); }); var held = 0; document.addEventListener('visibilitychange', function () { if (scene !== 'film' || reduce || Q.has('t') || Q.has('still')) return; if (document.hidden) { held = on ? (performance.now() - T0) / 1000 : -1; stop(); } else if (held >= 0) play(held); });
    $('#film').addEventListener('click', function () { if (scene !== 'film') return; DS.sound.on(); if (!on && !reduce && !Q.has('t') && !Q.has('still')) play(0); }); LOOK.ready = true;
  }
  return { start: start, seek: function (t) { draw(t); }, stop: stop, stat: stat, END: END, take: function (i) { take(i); }, cues: [[SNAP, 'click'], [FLIP, 'card'], [WHACK, 'clank']].concat(ARRIVE.map(function (a) { return [a, 'tick']; }), LEAVE.map(function (a) { return [a + .75, 'tick']; })) };
})(DS);
