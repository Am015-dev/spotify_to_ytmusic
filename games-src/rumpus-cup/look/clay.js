/* Rumpus Cup look, part 1: the clay (global RC). One bumpy material for everything, and a builder that makes hand-formed lumps:
   balls, blocks, rolled sausages, draped sheets, each with dents and an uneven skin, joined into one mesh per moving part. Drawing only. */
var RC = (function (T) { 'use strict';
  function rand(n) { n = (n * 7919 + 13) % 2147483647 || 1; return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function hash(x, y, z) { var s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
  function noise(x, y, z) {   // smooth value noise, -1 to 1
    var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, m = function (a, b, t) { return a + (b - a) * t; };
    f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); h = h * h * (3 - 2 * h);
    var q = function (c) { return m(m(hash(i, j, c), hash(i + 1, j, c), f), m(hash(i, j + 1, c), hash(i + 1, j + 1, c), f), g); };
    return m(q(k), q(k + 1), h) * 2 - 1;
  }
  /* the skin: a tile of 512 points with finger prints, thumb dents, tool scratches. Red and green hold the slope, blue the height */
  function skin() {
    var N = 512, H = new Float32Array(N * N), R = rand(41), D = new Uint8Array(N * N * 4), x, y, i;
    var wrap = function (v, p) { var c = [], a = Math.floor(v); c[0] = (a % p + p) % p; c[1] = (c[0] + 1) % p; c[2] = v - a; c[2] = c[2] * c[2] * (3 - 2 * c[2]); return c; };
    var tile = function (u, v, p, s) { var a = wrap(u * p, p), b = wrap(v * p, p), h = function (r, t) { return hash(r + s, t, s * 3) * 2 - 1; }, k = h(a[0], b[0]) * (1 - a[2]) + h(a[1], b[0]) * a[2], l = h(a[0], b[1]) * (1 - a[2]) + h(a[1], b[1]) * a[2]; return k * (1 - b[2]) + l * b[2]; };
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) H[y * N + x] = tile(x / N, y / N, 5, 1) * 7 + tile(x / N, y / N, 13, 2) * 3.4 + tile(x / N, y / N, 38, 3) * 1.1 + tile(x / N, y / N, 120, 4) * .5;
    for (i = 0; i < 15; i++) {   // finger prints: arched ridges in a pressed oval
      var cx = R() * N, cy = R() * N, a = R() * 6.28, rx = 34 + R() * 20, ry = rx * 1.4, ca = Math.cos(a), sa = Math.sin(a), w = R() * 9, ox = (R() - .5) * 40, oy = 34 + R() * 34, B = Math.ceil(ry + 6);
      for (y = -B; y <= B; y++) for (x = -B; x <= B; x++) {
        var u = x * ca + y * sa, v = y * ca - x * sa, d = Math.hypot(u / rx, v / ry); if (d > 1.12) continue;
        var m = Math.min(1, Math.max(0, (1.02 - d) * 4)), r = Math.hypot((u - ox) * 1.25, v - oy) + 3 * Math.sin(u * .07 + w) + 2 * Math.sin(v * .09 + w), P = ((Math.round(cy + y) % N + N) % N) * N + (Math.round(cx + x) % N + N) % N;
        H[P] += -5 * m * (1 - d * d * .6) + (d > .9 ? 1.8 * (1 - Math.abs(d - 1) * 9) * (d < 1.1) : 0) + m * 2.1 * Math.sin(r * .62);
      }
    }
    for (i = 0; i < 9; i++) { var px = R() * N, py = R() * N, an = R() * 6.28, L = 50 + R() * 90; for (var s = 0; s < L; s += .5) { an += (R() - .5) * .02; px += Math.cos(an) * .5; py += Math.sin(an) * .5; for (var o = -3; o <= 3; o++) { var X = (Math.round(px - Math.sin(an) * o) % N + N) % N, Y = (Math.round(py + Math.cos(an) * o) % N + N) % N; H[Y * N + X] += (Math.abs(o) < 2 ? -.42 : .16) * Math.min(1, s / 12, (L - s) / 12); } } }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var at = function (p, q) { return H[((q + N) % N) * N + (p + N) % N]; }, gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1); i = (y * N + x) * 4;
      D[i] = Math.max(0, Math.min(255, 128 + gx * 26)); D[i + 1] = Math.max(0, Math.min(255, 128 + gy * 26)); D[i + 2] = Math.max(0, Math.min(255, 140 + H[y * N + x] * 9)); D[i + 3] = 255;
    }
    var t = new T.DataTexture(D, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  var SKIN, WHITE = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), KEPT = { value: WHITE }; WHITE.needsUpdate = true;   // KEPT: the shadows of the still set, made once (still.js)
  function material(bump, few) {   // bump: how deep the prints are; few: on big things only some spots carry prints. uBoil moves on every picture: clay that was touched between two pictures never looks the same
    SKIN = SKIN || skin();
    var m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0 }), U = m.userData = { uSkin: { value: SKIN }, uBoil: { value: new T.Vector3() }, uBump: { value: bump }, uSway: { value: 0 }, uFew: { value: few || 0 }, uKeep: { value: 0 }, uKept: KEPT };   // uKeep: 0 today's one shadow picture, 1 figures + still set, 2 still set only
    m.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uBoil; uniform float uSway; attribute float row; varying vec3 vP; varying vec3 vO;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vO = normal; transformed += normal * .012 * sin(dot(position, vec3(5.1,6.3,4.7)) + uBoil * 40.).x * step(.0001, abs(uBoil.x));\nif (row > 0.) { transformed.x += .16 * sin(uSway + row * 2.4); transformed.y += .045 * sin(uSway * 1.0 + row * 1.3 + position.x * .8); }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSkin; uniform vec3 uBoil; uniform float uBump; uniform float uFew; uniform float uKeep; uniform sampler2D uKept; uniform mat3 normalMatrix; varying vec3 vP; varying vec3 vO; vec3 skinA; vec3 skinB; float skinH;\n' +
        'vec3 tri(vec3 p, vec3 w, out float h){ vec4 a=texture2D(uSkin,p.yz), b=texture2D(uSkin,p.xz), c=texture2D(uSkin,p.xy); h=a.b*w.x+b.b*w.y+c.b*w.z; return (vec3(0.,a.rg-.502)*w.x + vec3(b.r-.502,0.,b.g-.502)*w.y + vec3(c.rg-.502,0.)*w.z); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 oN = normalize(vO), tw = pow(abs(oN), vec3(4.)); tw /= tw.x+tw.y+tw.z; float hA, hB; skinA = tri(vP*.46 + uBoil, tw, hA); skinB = tri(vP*.13 + 3.1 + uBoil*.2, tw, hB); float few = mix(1., smoothstep(uFew, uFew + .14, hB), step(.01, uFew)); skinA *= .25 + .75*few; hA = mix(.55, hA, .35 + .65*few); skinH = hA; diffuseColor.rgb *= (.74 + .44*hA) * (.86 + .26*hB);')
        .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( spotShadowMap\[ i \], ([^:]*)\) : 1\.0/, '( uKeep < 1.5 ? getShadow( spotShadowMap[ i ], $1) : 1.0 ) * ( uKeep > .5 ? getShadow( uKept, $1) : 1.0 ) : 1.0'))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness + (.55 - skinH)*.5, .45, 1.);')
        .replace('#include <normal_fragment_maps>', 'vec3 sg = skinA*uBump + skinB*uBump*.8; sg -= oN*dot(sg,oN); normal = normalize(normalMatrix*(oN - sg));');
    };
    m.customProgramCacheKey = function () { return 'rumpus-clay'; };
    return m;
  }

  /* the hands */
  var icos = {};
  function ico(n) {   // a ball whose points are shared, so the skin stays smooth after pressing
    if (icos[n]) return icos[n]; var g = new T.IcosahedronGeometry(1, n), a = g.attributes.position.array, key = {}, P = [], I = [];
    for (var i = 0; i < a.length; i += 3) { var k = Math.round(a[i] * 5e3) + ',' + Math.round(a[i + 1] * 5e3) + ',' + Math.round(a[i + 2] * 5e3); if (key[k] == null) { key[k] = P.length / 3; P.push(a[i], a[i + 1], a[i + 2]); } I.push(key[k]); }
    return (icos[n] = { p: P, i: I });
  }
  var V = new T.Vector3(), M = new T.Matrix4(), C = new T.Color(), seedNo = 1;
  function Lump(seed, q) { this.q = q || 1;   // q: fineness, 1 as modelled, less = the same shape from fewer triangles
    this.p = []; this.n = []; this.c = []; this.r = []; this.ix = []; this.R = rand(seed || seedNo++); }
  Lump.prototype = {
    add: function (P, I, col, rough, row) {   // rough: how uneven the skin is, in units
      var s = this.R() * 90, base = this.p.length / 3, g = new T.BufferGeometry(), i;
      if (rough) for (i = 0; i < P.length; i += 3) { var x = P[i], y = P[i + 1], z = P[i + 2]; P[i] += rough * noise(x * 2.6 + s, y * 2.6, z * 2.6); P[i + 1] += rough * noise(x * 2.6, y * 2.6 + s, z * 2.6); P[i + 2] += rough * noise(x * 2.6, y * 2.6, z * 2.6 + s); }
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); var N = g.attributes.normal.array, two = Array.isArray(col);
      for (i = 0; i < P.length; i += 3) {
        C.set(two ? (noise(P[i] * 1.7 + s, P[i + 1] * 3.1, P[i + 2] * 1.7) > .12 ? col[1] : col[0]) : col);   // two colours: badly kneaded clay
        var t = 1 + .07 * noise(P[i] * 1.3 + s, P[i + 1] * 1.3, P[i + 2] * 1.3);
        this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(C.r * t, C.g * t, C.b * t); this.r.push(row || 0);
      }
      for (i = 0; i < I.length; i++) this.ix.push(I[i] + base); return this;
    },
    // a ball or block at x,y,z with half sizes a,b,c. o: sq (1 ball, .3 block), rot [x,y,z], dents, rough, d (fineness)
    ball: function (x, y, z, a, b, c, col, o) {
      o = o || {}; var big = Math.max(a, b, c), n = Math.max(1, Math.round(((o.d || (big > .4 ? 7 : big > .2 ? 4 : big > .09 ? 3 : 2)) + 1) * this.q) - 1), S = ico(n), P = S.p.slice(), e = o.sq || 1, R = this.R, D = [], i, k;
      for (k = 0; k < (o.dents == null ? (big > .28 ? 5 : 0) : o.dents); k++) { V.set(R() - .5, R() - .5, R() - .5).normalize(); D.push([V.x, V.y, V.z, .25 + R() * .3, .05 + R() * .07]); }
      M.makeRotationFromEuler(new T.Euler().fromArray(o.rot || [0, 0, 0]));
      for (i = 0; i < P.length; i += 3) {
        var u = P[i], v = P[i + 1], w = P[i + 2], f = 1;
        D.forEach(function (q) { var d = Math.hypot(u - q[0], v - q[1], w - q[2]) / q[3]; if (d < 1.5) f += q[4] * (d < 1 ? -(1 - d * d) : .35 * Math.sin((d - 1) * 6.28)); });
        if (e !== 1) { var h = Math.pow(Math.pow(Math.abs(u), 2 / e) + Math.pow(Math.abs(v), 2 / e) + Math.pow(Math.abs(w), 2 / e), -e / 2); f *= h; }
        V.set(u * a * f, v * b * f, w * c * f).applyMatrix4(M); P[i] = V.x + x; P[i + 1] = V.y + y; P[i + 2] = V.z + z;
      }
      return this.add(P, S.i.slice(), col, o.rough == null ? Math.min(.05, big * .09) : o.rough);
    },
    // a rolled sausage through the points; r one number or [start, end]
    roll: function (pts, r, col, o) {
      o = o || {}; var c = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), !!o.closed), n = Math.max(o.closed ? 9 : 4, Math.round((o.n || Math.max(6, pts.length * 4)) * this.q)), m = Math.max(4, Math.round((o.m || 8) * Math.sqrt(this.q))), P = [], I = [], r0 = r[0] || r, r1 = r[1] || r, L = c.getLength(), fr = c.computeFrenetFrames(n, !!o.closed), fl = o.flat || 1;
      for (var i = 0; i <= n; i++) { var t = i / n; if (!o.closed) t = .5 - .5 * Math.cos(t * Math.PI) * (1 - .0) ; var q = c.getPointAt(t), rr = r0 + (r1 - r0) * t, e = Math.min(t, 1 - t) * L, k = o.closed ? 1 : e < rr ? Math.sqrt(Math.max(.0004, 1 - Math.pow(1 - e / rr, 2))) : 1, f = Math.round(t * n), A = fr.normals[f], B = fr.binormals[f];
        for (var j = 0; j < m; j++) { var a = j / m * 6.2832, ca = Math.cos(a) * rr * k, sa = Math.sin(a) * rr * k; P.push(q.x + A.x * ca + B.x * sa, q.y + (A.y * ca + B.y * sa) * fl, q.z + A.z * ca + B.z * sa); if (i < n) { var j1 = (j + 1) % m; I.push(i * m + j, i * m + j1, (i + 1) * m + j, i * m + j1, (i + 1) * m + j1, (i + 1) * m + j); } } }
      return this.add(P, I, col, o.rough == null ? r0 * .16 : o.rough, o.row);
    },
    // a sheet draped over something: height h, radius r, hem waves w
    sheet: function (x, z, h, r, w, col, o) {
      o = o || {}; var n = Math.round(18 * this.q), m = Math.round(42 * Math.sqrt(this.q)), P = [], I = [];
      for (var i = 0; i <= n; i++) { var t = i / n, y, k; if (t < .4) { var a = t / .4 * 1.5708; y = h - r * .8 * (1 - Math.cos(a)); k = r * .8 * Math.sin(a); } else { var s = (t - .4) / .6; y = (h - r * .8) * (1 - s) + .02; k = r * (.8 + .42 * s * s); }
        for (var j = 0; j < m; j++) { var b = j / m * 6.2832, f = t < .4 ? 0 : Math.pow((t - .4) / .6, 1.4), q = k * (1 + f * .17 * Math.cos(b * w)); P.push(x + Math.cos(b) * q, y + f * .07 * Math.sin(b * w + 1), z + Math.sin(b) * q); if (i < n) { var j1 = (j + 1) % m; I.push(i * m + j, i * m + j1, (i + 1) * m + j, i * m + j1, (i + 1) * m + j1, (i + 1) * m + j); } } }
      return this.add(P, I, col, .045);
    },
    mesh: function (mat) {
      var g = new T.BufferGeometry(); [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['row', this.r, 1]].forEach(function (a) { g.setAttribute(a[0], new T.Float32BufferAttribute(a[1], a[2])); }); g.setIndex(this.ix);
      var m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
    }
  };
  /* numbers rolled out of clay, 1 wide and 1.5 high, bottom left at 0,0 */
  var DIG = { 0: [[[.5, 1.5], [.92, 1.1], [.92, .4], [.5, 0], [.08, .4], [.08, 1.1], [.5, 1.5]]], 1: [[[.2, 1.15], [.42, 1.32], [.58, 1.5]], [[.58, 1.5], [.57, .8], [.58, 0]]], 2: [[[.1, 1.15], [.3, 1.47], [.75, 1.45], [.88, 1.05], [.5, .5], [.1, .03]], [[.1, .03], [.5, .05], [.95, .03]]], 3: [[[.12, 1.35], [.5, 1.52], [.86, 1.2], [.72, .86], [.42, .8]], [[.42, .8], [.8, .7], [.92, .35], [.55, -.02], [.1, .18]]],
    4: [[[.68, 1.5], [.4, .95], [.06, .45]], [[.06, .45], [.5, .46], [1, .45]], [[.7, .95], [.71, .5], [.7, 0]]], 5: [[[.85, 1.47], [.5, 1.47], [.2, 1.47]], [[.2, 1.47], [.17, 1.1], [.14, .82]], [[.14, .82], [.55, .98], [.92, .6], [.65, .05], [.1, .1]]], 6: [[[.78, 1.5], [.35, 1.15], [.1, .55], [.4, .02], [.85, .2], [.85, .65], [.5, .82], [.16, .55]]], 7: [[[.08, 1.47], [.5, 1.46], [.92, 1.47]], [[.92, 1.47], [.6, .8], [.38, 0]]], 8: [[[.5, .82], [.15, 1.12], [.5, 1.5], [.85, 1.12], [.5, .82], [.08, .42], [.5, 0], [.92, .42], [.5, .82]]], 9: [[[.88, .95], [.5, .66], [.12, 1], [.4, 1.48], [.85, 1.3], [.88, .8], [.7, .3], [.45, 0]]] };
  DIG.x = [[[.15, .85], [.5, .45], [.85, .05]], [[.85, .85], [.5, .45], [.15, .05]]];
  Lump.prototype.number = function (n, x, y, z, h, col, r) {
    var s = String(n), k = h / 1.5, w = k * 1.25, me = this; s.split('').forEach(function (c, i) { DIG[c].forEach(function (st) { me.roll(st.map(function (p) { return [x + (p[0] - .5) * k + (i - (s.length - 1) / 2) * w, y + (p[1] - .75) * k, z]; }), r || k * .17, col, { n: Math.max(8, st.length * 5), m: 7, rough: .012 }); }); }); return this;
  };
  return { T: T, rand: rand, noise: noise, material: material, Lump: Lump, KEPT: KEPT, WHITE: WHITE, skin: function () { return SKIN; } };
})(THREE);
