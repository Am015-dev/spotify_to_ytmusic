/* Rumpus Cup look, part 4: the kept picture (RC.keep). The set never moves, so it is drawn once per window size, three times over: lit, without the
   lamp, and its depth. Every picture then starts as a copy, and a figure's shadow is a step from the lit copy towards the unlit one. The lake has 15
   positions; each is drawn when it is first needed and kept too (on a very big window only the last one, to save memory). */
RC.keep = (function (RC) { 'use strict';
  var T = RC.T, SHADE = T.ShaderChunk.shadowmap_pars_fragment, STEPS = 15, LIMIT = 80e6;
  SHADE = SHADE.slice(SHADE.indexOf('float texture2DCompare'), SHADE.indexOf('vec2 cubeToUV')).replace(/vec2 texture2DDistribution[\s\S]*?float getShadow/, 'float getShadow');
  var K = null, V = new T.Vector3(), V2 = new T.Vector3(), HEAD = 'uniform sampler2D lit, unlit, wave, far, near; uniform vec4 lake; ivec2 q; bool wet() { return gl_FragCoord.x > lake.x && gl_FragCoord.y > lake.y && gl_FragCoord.x < lake.x + lake.z && gl_FragCoord.y < lake.y + lake.w; } vec4 base() { return wet() ? texelFetch(wave, q - ivec2(lake.xy), 0) : texelFetch(lit, q, 0); }\n';
  function plate(u, frag, order, n) {
    var g = new T.BufferGeometry(), P = new Float32Array(n * 12), I = []; for (var i = 0; i < n; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); if (n === 1) P.set([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
    var m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: HEAD + frag, depthFunc: T.AlwaysDepth, depthWrite: n === 1, toneMapped: false })); m.frustumCulled = false; m.renderOrder = order; m.visible = false; return m;
  }
  function copy(r, x, y, w, h) { var t = new T.FramebufferTexture(w, h); t.minFilter = t.magFilter = T.NearestFilter; r.copyFramebufferToTexture(V2.set(x, y, 0), t); return t; }
  /* o: r renderer, S scene, cam, key lamp, set, mats [clay, skin, wave], lake [min, max] corners of the water */
  function make(o) {
    drop(); var r = o.r, S = o.S, z = r.getDrawingBufferSize(new T.Vector2()), W = z.x, H = z.y, shy = S.children.filter(function (c) { return c.isMesh || c.isGroup; }), was = shy.map(function (c) { return c.visible; }), depth = function () { var t = new T.WebGLRenderTarget(W, H); t.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); return t; };
    var a = [1, 1, -1, -1]; o.cam.updateMatrixWorld(); [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { V.set(o.lake[0] * (i ? 1 : -1), -.1, o.lake[1] * (j ? 1 : -1)).project(o.cam); a = [Math.min(a[0], V.x), Math.min(a[1], V.y), Math.max(a[2], V.x), Math.max(a[3], V.y)]; }); });
    var x0 = Math.floor(W * Math.max(0, (a[0] + 1) / 2)), y0 = Math.floor(H * Math.max(0, (a[1] + 1) / 2)), x1 = Math.ceil(W * Math.min(1, (a[2] + 1) / 2)), y1 = Math.ceil(H * Math.min(1, (a[3] + 1) / 2 + .02));
    K = { o: o, W: W, H: H, box: [x0, y0, Math.max(1, x1 - x0), Math.max(1, Math.min(H, y1) - y0)], waves: [], many: (x1 - x0) * (y1 - y0) * 4 * STEPS < LIMIT, solid: depth(), all: depth() };
    shy.forEach(function (c) { c.visible = c === o.set; }); o.mats.forEach(function (m) { m.userData.uKeep.value = 0; }); o.set.solid.visible = true; o.set.water.visible = false; r.shadowMap.autoUpdate = true;
    r.render(S, o.cam); K.lit = copy(r, 0, 0, W, H); r.shadowMap.autoUpdate = false; var I = o.key.intensity; o.key.intensity = 0; r.render(S, o.cam); K.unlit = copy(r, 0, 0, W, H);
    r.setRenderTarget(K.solid); r.render(S, o.cam); o.set.water.visible = true; r.setRenderTarget(K.all); r.render(S, o.cam); r.setRenderTarget(null); o.key.intensity = I;
    K.shade = o.key.shadow.map; o.key.shadow.map = null; RC.KEPT.value = K.shade.texture; o.set.solid.visible = false; o.mats.forEach(function (m, i) { m.userData.uKeep.value = i === 2 ? 2 : 1; });
    var u = K.u = { lit: { value: K.lit }, unlit: { value: K.unlit }, wave: { value: null }, far: { value: K.solid.depthTexture }, near: { value: K.all.depthTexture }, lake: { value: new T.Vector4() }, moving: { value: null }, still: { value: K.shade.texture }, size: { value: o.key.shadow.mapSize }, toLamp: { value: new T.Matrix4() }, bias: { value: new T.Vector2(o.key.shadow.bias, o.key.shadow.radius) }, px: { value: new T.Vector2(W, H) }, only: { value: 0 } };
    u.toLamp.value.multiplyMatrices(o.key.shadow.matrix, o.cam.matrixWorld).multiply(o.cam.projectionMatrixInverse);
    K.sheet = plate(u, 'uniform float only; void main() { q = ivec2(gl_FragCoord.xy); gl_FragColor = vec4(base().rgb, 1.); gl_FragDepth = only > 0. ? texelFetch(far, q, 0).r : texelFetch(near, q, 0).r; }', -9, 1);
    // on water there is no unlit copy: shadow on the blue clay is the lit colour times one fixed blue-grey, measured on the still water
    K.shadows = plate(u, '#include <packing>\nuniform sampler2D moving, still; uniform vec2 size, bias, px; uniform mat4 toLamp;\n#ifndef SHADOWMAP_TYPE_PCF_SOFT\n#define SHADOWMAP_TYPE_PCF_SOFT\n#endif\n' + SHADE +
      'void main() { q = ivec2(gl_FragCoord.xy); float d = texelFetch(near, q, 0).r; vec4 c = toLamp * vec4(gl_FragCoord.xy / px * 2. - 1., d * 2. - 1., 1.); float v = getShadow(moving, size, bias.x, bias.y, c); if (v > .998) discard; vec4 a = base(), b = texelFetch(unlit, q, 0); if (texelFetch(far, q, 0).r - d > 1e-6) b = a * mix(vec4(1.), vec4(.36, .52, .72, 1.), getShadow(still, size, bias.x, bias.y, c)); gl_FragColor = vec4(mix(b.rgb, a.rgb, v), 1.); }', -8, 40);
    K.shadows.onBeforeRender = function () { u.moving.value = o.key.shadow.map ? o.key.shadow.map.texture : RC.WHITE; }; S.add(K.sheet, K.shadows);
    // the figures throw the shadow of their simple shape: the picture's list is already made when the lamp's turn comes, so the shapes may be swapped here
    var sh = o.key.shadow; sh.updateMatrices = function (l) { Object.getPrototypeOf(sh).updateMatrices.call(sh, l); (K && K.cast || []).forEach(function (m) { m.geometry = m.userData.lo; }); };
    shy.forEach(function (c, i) { c.visible = was[i]; }); o.set.water.visible = false; return K;
  }
  function lake(n) {   // the water of step n, drawn or taken from the shelf
    var o = K.o, i = ((n % STEPS) + STEPS) % STEPS, B = K.box; if (K.waves[i]) { K.u.wave.value = K.waves[i]; K.u.lake.value.fromArray(B); return; }
    if (!K.many) { K.waves.forEach(function (t) { t.dispose(); }); K.waves = []; }
    var shy = o.S.children.filter(function (c) { return (c.isMesh || c.isGroup) && c !== o.set && c.visible; }); shy.forEach(function (c) { c.visible = false; }); K.u.lake.value.set(0, 0, 0, 0); K.u.only.value = 1; K.sheet.visible = o.set.water.visible = true; o.mats[2].userData.uSway.value = i * Math.PI * 2 / STEPS; o.r.shadowMap.autoUpdate = false;
    o.r.render(o.S, o.cam); K.waves[i] = copy(o.r, B[0], B[1], B[2], B[3]); K.u.only.value = 0; K.u.wave.value = K.waves[i]; K.u.lake.value.fromArray(B); o.set.water.visible = false; shy.forEach(function (c) { c.visible = true; });
  }
  /* boxes: [x, y0, y1, z, half width] of everything that throws a shadow; only there the shadow is worked out */
  function picture(n, boxes, cast) {
    lake(n); var o = K.o, L = o.key.position, P = K.shadows.geometry.attributes.position, c = 0;
    boxes.slice(0, 40).forEach(function (b) {
      var a = [1, 1, -1, -1]; for (var i = 0; i < 8; i++) { V.set(b[0] + (i & 1 ? b[4] : -b[4]), i & 2 ? b[2] : b[1], b[3] + (i & 4 ? b[4] : -b[4])); V2.copy(V).sub(L); var t = Math.max(0, (V.y + .5) / -V2.y); V2.multiplyScalar(t).add(V); [V, V2].forEach(function (p) { p.project(o.cam); a = [Math.min(a[0], p.x), Math.min(a[1], p.y), Math.max(a[2], p.x), Math.max(a[3], p.y)]; }); }
      a = a.map(function (v) { return Math.max(-1, Math.min(1, v)); }); if (a[2] <= a[0] || a[3] <= a[1]) return; P.array.set([a[0], a[1], 0, a[2], a[1], 0, a[2], a[3], 0, a[0], a[3], 0], c++ * 12);
    });
    P.needsUpdate = true; K.shadows.geometry.setDrawRange(0, c * 6); K.sheet.visible = true; K.shadows.visible = c > 0; K.cast = cast; var was = cast.map(function (m) { return m.geometry; }); o.r.shadowMap.autoUpdate = true;
    o.r.render(o.S, o.cam); K.cast = null; cast.forEach(function (m, i) { m.geometry = was[i]; });
  }
  function drop() { if (!K) return; [K.lit, K.unlit, K.solid.depthTexture, K.solid, K.all.depthTexture, K.all, K.shade].concat(K.waves).forEach(function (t) { t.dispose(); }); [K.sheet, K.shadows].forEach(function (m) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); }); if (K.o.key.shadow.map) K.o.key.shadow.map.dispose(); RC.KEPT.value = RC.WHITE; K = null; }
  return { make: make, picture: picture, drop: drop, info: function () { return K && { waves: K.waves.length, many: K.many, box: K.box }; } };
})(RC);
