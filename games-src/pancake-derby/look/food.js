/* Pancake Derby look: the kitchen. One food material, soft shapes, the light. */
(function () {
  var T = THREE, PD = window.PD = { T: T }, s0 = 7;
  PD.rnd = function () { s0 = (s0 * 16807) % 2147483647; return (s0 & 0xfffffff) / 0x10000000; };
  PD.seed = function (n) { s0 = n; };
  var C = PD.C = function (h) { return new T.Color(h); };
  PD.clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  PD.ease = function (x) { x = PD.clamp(x); return x * x * (3 - 2 * x); };
  PD.lerp = function (a, b, k) { return a + (b - a) * k; };

  /* tiling noise: r = soft clouds, g = pores, b = fine crumb */
  function noiseTex() {
    var n = 256, d = new Uint8Array(n * n * 4), i, x, y;
    function layer(f) { var g = []; for (i = 0; i < f * f; i++) g.push(PD.rnd()); return function (x, y) { x = x / n * f; y = y / n * f; var a = x | 0, b = y | 0, u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var A = (a + 1) % f, B = (b + 1) % f; return (g[b * f + a] * (1 - u) + g[b * f + A] * u) * (1 - v) + (g[B * f + a] * (1 - u) + g[B * f + A] * u) * v; }; }
    var L = [5, 11, 23, 47, 90].map(layer), P = []; for (i = 0; i < 150; i++) P.push([PD.rnd() * n, PD.rnd() * n, 2 + PD.rnd() * PD.rnd() * 9]);
    var pore = new Float32Array(n * n);
    P.forEach(function (p) { var r = Math.ceil(p[2]); for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { var q = 1 - Math.sqrt(x * x + y * y) / p[2]; if (q > 0) { i = ((p[1] + y + n) & 255) * n + ((p[0] + x + n) & 255); pore[i] = Math.max(pore[i], Math.min(1, q * 2)); } } });
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { i = (y * n + x); d[i * 4] = 255 * (L[0](x, y) * .5 + L[1](x, y) * .3 + L[2](x, y) * .2); d[i * 4 + 1] = 255 * pore[i]; d[i * 4 + 2] = 255 * (L[3](x, y) * .5 + L[4](x, y) * .5); d[i * 4 + 3] = 255; }
    var t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  /* o: rough, coat, bump, pore, mott (brown clouds), brown (colour), scale, warm (light that goes through) */
  PD.food = function (o) {
    if (!PD.noise) PD.noise = noiseTex();
    var m = new T.MeshPhysicalMaterial({ color: o.color || '#ffffff', vertexColors: o.vc !== false, roughness: o.rough == null ? .7 : o.rough, clearcoat: o.coat || 0, clearcoatRoughness: .12, metalness: 0, map: o.map || null, envMapIntensity: o.env || 1, side: o.side || T.FrontSide });
    var u = { nz: { value: PD.noise }, fp: { value: new T.Vector4(o.scale || .5, o.bump || 0, o.pore || 0, o.mott || 0) }, fb: { value: C(o.brown || '#b06a28') }, fw: { value: o.warm || 0 } };
    m.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 fO,fN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfO=position;fN=normal;\n#ifdef USE_INSTANCING\nfO+=instanceMatrix[3].xyz;\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 fO,fN;uniform sampler2D nz;uniform vec4 fp;uniform vec3 fb;uniform float fw;vec3 fT;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 fw3=pow(abs(normalize(fN)),vec3(4.));fw3/=fw3.x+fw3.y+fw3.z;vec3 fq=fO*fp.x;fT=texture2D(nz,fq.xz).rgb*fw3.y+texture2D(nz,fq.xy+.37).rgb*fw3.z+texture2D(nz,fq.zy+.71).rgb*fw3.x;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*fb*1.6,smoothstep(.42,.72,fT.r)*fp.w);diffuseColor.rgb*=1.-fT.g*.32*step(.001,fp.z);diffuseColor.rgb*=.94+.12*fT.b;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat fh=(fT.b-.5)*fp.y+fT.r*fp.y*1.5-fT.g*fp.z;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(fh)*r1+dFdy(fh)*r2);normal=normalize(max(abs(dt),1e-7)*normal-gr);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*fw*(.6+.9*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.));');
    };
    m.customProgramCacheKey = function () { return 'food'; };
    return m;
  };
  PD.gloss = function (c, o) { return new T.MeshPhysicalMaterial(Object.assign({ color: c || '#fff', vertexColors: !c, roughness: .25, clearcoat: 1, clearcoatRoughness: .06 }, o || {})); };

  /* shapes */
  PD.paint = function (g, f) { var p = g.attributes.position, a = new Float32Array(p.count * 3), c = new T.Color(), i, k = typeof f === 'function' ? null : C(f); for (i = 0; i < p.count; i++) { if (k) c.copy(k); else f(c, p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  PD.at = function (g, x, y, z, rx, ry, rz, sx, sy, sz) { if (sx) g.scale(sx, sy == null ? sx : sy, sz == null ? sx : sz); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x || 0, y || 0, z || 0); return g; };
  PD.merge = function (L) {
    var o = new T.BufferGeometry(), N = 0, ix = [], b = 0; L.forEach(function (g) { N += g.attributes.position.count; });
    [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]].forEach(function (q) { var a = new Float32Array(N * q[1]).fill(q[0] === 'color' ? 1 : 0), k = 0; L.forEach(function (g) { var s = g.attributes[q[0]]; if (s) a.set(s.array.subarray ? s.array.subarray(0, g.attributes.position.count * q[1]) : s.array, k); k += g.attributes.position.count * q[1]; }); o.setAttribute(q[0], new T.BufferAttribute(a, q[1])); });
    L.forEach(function (g) { var n = g.attributes.position.count, i; if (g.index) for (i = 0; i < g.index.count; i++) ix.push(b + g.index.array[i]); else for (i = 0; i < n; i++) ix.push(b + i); b += n; });
    o.setIndex(ix); return o;
  };
  PD.lathe = function (pts, seg, n) { var c = new T.SplineCurve(pts.map(function (p) { return new T.Vector2(p[0], p[1]); })); return new T.LatheGeometry(c.getPoints(n || pts.length * 3), seg || 36); };
  PD.lathe0 = function (pts, seg) { return new T.LatheGeometry(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg || 48); };
  PD.tube = function (pts, r, n, m) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), n || 24, r, m || 8); };
  PD.ball = function (r, a, b) { return new T.SphereGeometry(r, a || 16, b || 10); };
  PD.rbox = function (w, h, d, r, seg) { var g = new T.BoxGeometry(w, h, d, seg && seg[0] || seg || 6, seg && seg[1] || seg || 6, seg && seg[2] || seg || 6), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3(); for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); q.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(q); if (v.lengthSq() > 1e-9) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); } return g; };
  PD.canvas = function (w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  /* the morning: a window to the left, seen in every glossy thing */
  PD.env = function (r) {
    var s = new T.Scene(), room = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true }));
    PD.paint(room.geometry, function (c, x, y) { c.set(y > 0 ? '#b9b3a6' : '#8f8574'); if (y > 0) c.lerp(C('#f2ead8'), y / 20); });
    s.add(room);
    [[-11, 9, -5], [-11, 9, 1.2], [-11, 14, -5], [-11, 14, 1.2]].forEach(function (p) { var m = new T.Mesh(new T.PlaneGeometry(5.4, 4.2), new T.MeshBasicMaterial({ color: C('#fff6e2').multiplyScalar(9), side: T.DoubleSide })); m.position.set(p[0], p[1], p[2]); m.rotation.y = Math.PI / 2; s.add(m); });
    var q = new T.Mesh(new T.PlaneGeometry(14, 5), new T.MeshBasicMaterial({ color: C('#ffe9cf').multiplyScalar(1.6), side: T.DoubleSide })); q.position.set(6, 11, 12); q.lookAt(0, 0, 0); s.add(q);
    var g = new T.PMREMGenerator(r), t = g.fromScene(s, .015).texture; g.dispose(); return t;
  };
  PD.SUN = new T.Vector3(-7, 11, 1.5);
  PD.sun = function (size, res) { var l = new T.DirectionalLight('#ffe7c0', 3.1), c = l.shadow.camera; l.castShadow = true; l.position.copy(PD.SUN).multiplyScalar(1.4); l.shadow.mapSize.set(res, res); c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 45; l.shadow.bias = -.0006; l.shadow.normalBias = .025; l.shadow.radius = 5; return l; };
})();
