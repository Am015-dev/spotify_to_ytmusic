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
  /* a photograph: the same picture taken many times with the lamp and the lens a little elsewhere each time, and added up. A lamp as large as a plate gives shadows that are sharp at the foot
     and soft far away, a lens as large as a coin a sharp raft and soft trees, and every edge is clean. o: r, S, cam, key, at (sharpest point), lens (its radius), dark (a second one, without the lamp). step() takes one more; the first two are sharp, so a weak machine that stops there has a plain picture and no ghosts */
  function photo(o) {
    var r = o.r, z = r.getDrawingBufferSize(new T.Vector2()), W = z.x, H = z.y, opt = { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }, one = new T.WebGLRenderTarget(W, H, opt), sum = [new T.WebGLRenderTarget(W, H, Object.assign({ depthBuffer: false }, opt))]; if (o.dark) sum.push(sum[0].clone());
    var add = new T.ShaderMaterial({ uniforms: { a: { value: one.texture } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D a; void main() { gl_FragColor = min(texelFetch(a, ivec2(gl_FragCoord.xy), 0), vec4(12.)); }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, depthTest: false, depthWrite: false }), quad = new T.Mesh(new T.PlaneGeometry(2, 2), add), Q = new T.Scene(), C = new T.Camera(); quad.frustumCulled = false; Q.add(quad);
    var p = o.cam.position.clone(), q = o.cam.quaternion.clone(), L = o.key.position.clone(), I = o.key.intensity, X = new T.Vector3(1, 0, 0).applyQuaternion(q), Y = new T.Vector3(0, 1, 0).applyQuaternion(q), d0 = o.at.clone().sub(p).normalize(), d1 = new T.Vector3(), turn = new T.Quaternion(), LX = new T.Vector3(0, 1, 0).cross(L).normalize(), LY = L.clone().cross(LX).normalize(), px = new Uint8Array(4), i = 0, f = function (v) { return v - Math.floor(v); };
    sum.forEach(function (t) { r.setRenderTarget(t); r.setClearColor(0, 0); r.clear(); });
    r.setRenderTarget(null);
    function step() {
      var t0 = performance.now(), auto = r.shadowMap.autoUpdate, clear = r.autoClear, wide = i < 2 ? 0 : 1, a = f(.5 + i * .7549) * 6.283, b = Math.sqrt(f(.5 + i * .5698)) * o.lens * wide, c = f(.3 + i * .8192) * 6.283, e = Math.sqrt(f(.1 + i * .6711)) * 1.7 * wide;
      o.cam.position.copy(p).addScaledVector(X, Math.cos(a) * b).addScaledVector(Y, Math.sin(a) * b); d1.copy(o.at).sub(o.cam.position).normalize(); o.cam.quaternion.copy(q).premultiply(turn.setFromUnitVectors(d0, d1)); o.cam.setViewOffset(W, H, f(i * .618) - .5, f(.5 + i * .382 * 1.7) - .5, W, H); o.cam.updateMatrixWorld(); o.key.position.copy(L).addScaledVector(LX, Math.cos(c) * e).addScaledVector(LY, Math.sin(c) * e);
      sum.forEach(function (t, j) { o.key.intensity = j ? 0 : I; r.shadowMap.autoUpdate = !j; r.setRenderTarget(one); r.autoClear = true; r.render(o.S, o.cam); r.setRenderTarget(t); r.autoClear = false; r.render(Q, C); });
      r.setRenderTarget(null); r.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px); i++;   // waits for the chip, so that the clock is honest
      o.cam.clearViewOffset(); o.cam.position.copy(p); o.cam.quaternion.copy(q); o.cam.updateMatrixWorld(); o.key.position.copy(L); o.key.intensity = I; r.shadowMap.autoUpdate = auto; r.autoClear = clear; return performance.now() - t0;
    }
    var dev = new T.ShaderMaterial({ uniforms: { a: { value: null }, n: { value: 1 } }, vertexShader: add.vertexShader, fragmentShader: 'uniform sampler2D a; uniform float n; void main() { vec4 c = texelFetch(a, ivec2(gl_FragCoord.xy), 0) / n; gl_FragColor = vec4(c.rgb / max(c.a, .001), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor *= c.a; }', depthTest: false, depthWrite: false, blending: T.NoBlending });
    return { step: step, n: function () { return i; }, show: function (j) { var clear = r.autoClear; dev.uniforms.a.value = sum[j].texture; dev.uniforms.n.value = i; quad.material = dev; r.autoClear = false; r.setRenderTarget(null); r.render(Q, C); r.autoClear = clear; quad.material = add; }, drop: function () { one.dispose(); sum.forEach(function (t) { t.dispose(); }); add.dispose(); dev.dispose(); quad.geometry.dispose(); } };
  }
  /* o: r renderer, S scene, cam, key lamp, set, mats [clay, skin, wave], lake [min, max] corners of the water */
  function make(o) {
    drop(); var r = o.r, S = o.S, z = r.getDrawingBufferSize(new T.Vector2()), W = z.x, H = z.y, shy = S.children.filter(function (c) { return c.isMesh || c.isGroup; }), was = shy.map(function (c) { return c.visible; }), depth = function () { var t = new T.WebGLRenderTarget(W, H); t.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); return t; };
    var a = [1, 1, -1, -1]; o.cam.updateMatrixWorld(); [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { V.set(o.lake[0] * (i ? 1 : -1), -.1, o.lake[1] * (j ? 1 : -1)).project(o.cam); a = [Math.min(a[0], V.x), Math.min(a[1], V.y), Math.max(a[2], V.x), Math.max(a[3], V.y)]; }); });
    var x0 = Math.floor(W * Math.max(0, (a[0] + 1) / 2)), y0 = Math.floor(H * Math.max(0, (a[1] + 1) / 2)), x1 = Math.ceil(W * Math.min(1, (a[2] + 1) / 2)), y1 = Math.ceil(H * Math.min(1, (a[3] + 1) / 2 + .02));
    K = { o: o, W: W, H: H, box: [x0, y0, Math.max(1, x1 - x0), Math.max(1, Math.min(H, y1) - y0)], waves: [], extra: 0, many: (x1 - x0) * (y1 - y0) * 4 * STEPS < LIMIT, solid: depth(), all: depth() };
    shy.forEach(function (c) { c.visible = c === o.set; }); o.mats.forEach(function (m) { m.userData.uKeep.value = 0; }); o.set.solid.visible = o.set.water.visible = true; r.shadowMap.autoUpdate = true;
    var F = photo({ r: r, S: S, cam: o.cam, key: o.key, at: V.set(0, .4, 0).clone(), lens: o.lens, dark: 1 }), I = o.key.intensity; K.F = F; K.spent = F.step() + F.step(); develop();
    o.set.water.visible = false; r.setRenderTarget(K.solid); r.render(S, o.cam); r.shadowMap.autoUpdate = false; o.set.water.visible = true; r.setRenderTarget(K.all); r.render(S, o.cam); r.setRenderTarget(null); o.key.intensity = I;
    K.shade = o.key.shadow.map; o.key.shadow.map = null; RC.KEPT.value = K.shade.texture; o.set.solid.visible = false; o.mats.forEach(function (m, i) { m.userData.uKeep.value = i === 2 ? 2 : 1; });
    var u = K.u = { lit: { value: K.lit }, unlit: { value: K.unlit }, wave: { value: null }, far: { value: K.solid.depthTexture }, near: { value: K.all.depthTexture }, lake: { value: new T.Vector4() }, moving: { value: null }, still: { value: K.shade.texture }, size: { value: o.key.shadow.mapSize }, toLamp: { value: new T.Matrix4() }, bias: { value: new T.Vector2(o.key.shadow.bias, o.key.shadow.radius) }, px: { value: new T.Vector2(W, H) }, only: { value: 0 }, toWorld: { value: new T.Matrix4().multiplyMatrices(o.cam.matrixWorld, o.cam.projectionMatrixInverse) }, feet: { value: Array.from({ length: 24 }, function () { return new T.Vector4(0, -99, 0, 1); }) }, lamp: { value: new T.Vector4(o.key.shadow.camera.near, o.key.shadow.camera.far, Math.tan(o.key.angle), 1.7) } };
    u.toLamp.value.multiplyMatrices(o.key.shadow.matrix, o.cam.matrixWorld).multiply(o.cam.projectionMatrixInverse);
    K.sheet = plate(u, 'uniform float only; void main() { q = ivec2(gl_FragCoord.xy); gl_FragColor = vec4(base().rgb, 1.); gl_FragDepth = only > 0. ? texelFetch(far, q, 0).r : texelFetch(near, q, 0).r; }', -9, 1);
    // on water there is no unlit copy: shadow on the blue clay is the lit colour times one fixed blue-grey, measured on the still water
    K.shadows = plate(u, '#include <packing>\nuniform sampler2D moving, still; uniform vec2 size, bias, px; uniform mat4 toLamp;\n#ifndef SHADOWMAP_TYPE_PCF_SOFT\n#define SHADOWMAP_TYPE_PCF_SOFT\n#endif\n' + SHADE +
      `uniform mat4 toWorld; uniform vec4 feet[24], lamp; float far1(float z) { return lamp.x * lamp.y / (lamp.y - z * (lamp.y - lamp.x)); }
// how far the thing that throws the shadow is from where it falls decides how soft it is: hard under the foot, soft at the head
float plateLamp(vec4 c) { c.xyz /= c.w; if (min(c.x, c.y) < 0. || max(c.x, c.y) > 1.) return 1.; float zr = far1(c.z), wide = lamp.w / (2. * zr * lamp.z), t = 6.283 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), n = 0., z = 0., v = 0.; vec2 p;
for (int i = 0; i < 10; i++) { float a = t + float(i) * 2.4, r = sqrt((float(i) + .5) / 10.); float b = unpackRGBAToDepth(texture2D(moving, c.xy + vec2(cos(a), sin(a)) * r * wide * .16)); if (b < c.z - .0008) { z += far1(b); n++; } } if (n < .5) return 1.; z /= n;
float s = clamp(wide * (zr - z) / z, 1.2 / size.x, wide * .3); for (int i = 0; i < 18; i++) { float a = t + float(i) * 2.4, r = sqrt((float(i) + .5) / 18.); v += texture2DCompare(moving, c.xy + vec2(cos(a), sin(a)) * r * s, c.z - .0007); } return v / 18.; }
void main() { q = ivec2(gl_FragCoord.xy); float d = texelFetch(near, q, 0).r; vec4 n = vec4(gl_FragCoord.xy / px * 2. - 1., d * 2. - 1., 1.), c = toLamp * n, w = toWorld * n; float v = plateLamp(c), foot = 1.; w /= w.w;
for (int i = 0; i < 24; i++) { vec4 f = feet[i]; if (f.y < -50.) break; vec2 e = (w.xz - f.xz) / f.w; float up = f.y - w.y; foot *= 1. - .72 * exp(-dot(e, e) * 3.) * (1. - smoothstep(.1, 1.1, up)) * smoothstep(-.3, -.02, up); }
if (v > .998 && foot > .995) discard; vec4 a = base(), b = texelFetch(unlit, q, 0); if (texelFetch(far, q, 0).r - d > 1e-6) b = a * mix(vec4(1.), vec4(.30, .42, .62, 1.), getShadow(still, size, bias.x, bias.y, c)); gl_FragColor = vec4(mix(b.rgb, a.rgb, v) * mix(vec3(.34, .22, .26), vec3(1.), foot), 1.); }`, -8, 40);
    K.shadows.onBeforeRender = function () { u.moving.value = o.key.shadow.map ? o.key.shadow.map.texture : RC.WHITE; }; S.add(K.sheet, K.shadows);
    // the figures throw the shadow of their simple shape: the picture's list is already made when the lamp's turn comes, so the shapes may be swapped here
    var sh = o.key.shadow; sh.updateMatrices = function (l) { Object.getPrototypeOf(sh).updateMatrices.call(sh, l); (K && K.cast || []).forEach(function (m) { m.geometry = m.userData.lo; }); };
    shy.forEach(function (c, i) { c.visible = was[i]; }); o.set.water.visible = false; return K;
  }
  function develop() { var F = K.F, r = K.o.r; [K.lit, K.unlit].forEach(function (t) { if (t) t.dispose(); }); F.show(1); K.unlit = copy(r, 0, 0, K.W, K.H); F.show(0); K.lit = copy(r, 0, 0, K.W, K.H); K.n = F.n(); }
  function unfinished() { return !!(K && K.F); }
  /* one more picture of the set, between two page frames. When there are enough, or the time is up, the finer photograph takes the place of the first. Returns true while there is more to do */
  function more() {
    if (!unfinished()) return false; var o = K.o, sh = o.key.shadow, shy = o.S.children.filter(function (c) { return (c.isMesh || c.isGroup) && c !== o.set; }), was = shy.map(function (c) { return c.visible; }), keeps = o.mats.map(function (m) { return m.userData.uKeep.value; }), map = sh.map, sway = o.mats[2].userData.uSway.value;
    if (K.n + K.extra < (o.n || 24) && K.spent < (o.ms || 900)) {
      shy.forEach(function (c) { c.visible = false; }); o.set.visible = o.set.solid.visible = o.set.water.visible = true; o.mats.forEach(function (m) { m.userData.uKeep.value = 0; }); o.mats[2].userData.uSway.value = 0; RC.KEPT.value = RC.WHITE; sh.map = K.mapF || null;
      K.spent += K.F.step(); K.extra++; K.mapF = sh.map; sh.map = map; RC.KEPT.value = K.shade.texture; o.mats.forEach(function (m, i) { m.userData.uKeep.value = keeps[i]; }); o.mats[2].userData.uSway.value = sway; o.set.solid.visible = o.set.water.visible = false; shy.forEach(function (c, i) { c.visible = was[i]; }); return true;
    }
    if (K.extra) { develop(); K.u.lit.value = K.lit; K.u.unlit.value = K.unlit; K.waves.forEach(function (t) { t.dispose(); }); K.waves = []; } done(); return false;
  }
  function done() { if (K.F) K.F.drop(); K.F = null; if (K.mapF) K.mapF.dispose(); K.mapF = null; }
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
    var ft = K.u.feet.value, nf = 0; boxes.forEach(function (b) { if (b[5] != null && nf < 24) ft[nf++].set(b[0], b[5], b[3], b[6]); }); if (nf < 24) ft[nf].y = -99;
    P.needsUpdate = true; K.shadows.geometry.setDrawRange(0, c * 6); K.sheet.visible = true; K.shadows.visible = c > 0; K.cast = cast; var was = cast.map(function (m) { return m.geometry; }); o.r.shadowMap.autoUpdate = true;
    o.r.render(o.S, o.cam); K.cast = null; cast.forEach(function (m, i) { m.geometry = was[i]; });
  }
  function drop() { if (!K) return; done(); [K.lit, K.unlit, K.solid.depthTexture, K.solid, K.all.depthTexture, K.all, K.shade].concat(K.waves).forEach(function (t) { t.dispose(); }); [K.sheet, K.shadows].forEach(function (m) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); }); if (K.o.key.shadow.map) K.o.key.shadow.map.dispose(); RC.KEPT.value = RC.WHITE; K = null; }
  return { more: more, unfinished: unfinished, photo: photo, make: make, picture: picture, drop: drop, info: function () { return K && { waves: K.waves.length, photos: K.n, many: K.many, box: K.box }; } };
})(RC);
