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
  var N = 512;
  function wrap(v, p) { var a = Math.floor(v), f = v - a; return [(a % p + p) % p, ((a + 1) % p + p) % p, f * f * (3 - 2 * f)]; }
  function tile(u, v, p, s) { var a = wrap(u * p, p), b = wrap(v * p, p), h = function (r, t) { return hash(r + s, t, s * 3) * 2 - 1; }, k = h(a[0], b[0]) * (1 - a[2]) + h(a[1], b[0]) * a[2], l = h(a[0], b[1]) * (1 - a[2]) + h(a[1], b[1]) * a[2]; return k * (1 - b[2]) + l * b[2]; }
  function plate(H, A, k) {   // heights become a picture: red and green the slope, blue the height, alpha the specks
    var D = new Uint8Array(N * N * 4), x, y, i, c = function (v) { return Math.max(0, Math.min(255, v)); }, at = function (p, q) { return H[((q + N) % N) * N + (p + N) % N]; };
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { i = (y * N + x) * 4; D[i] = c(128 + (at(x + 1, y) - at(x - 1, y)) * k); D[i + 1] = c(128 + (at(x, y + 1) - at(x, y - 1)) * k); D[i + 2] = c(140 + H[y * N + x] * 9); D[i + 3] = A ? A[y * N + x] : 0; }
    var t = new T.DataTexture(D, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  /* the skin: clay that was pushed into place with a thumb, dab over dab, then crumbs, tool lines, specks of other clay and a hair. No finger prints here: a tile repeats, a print must not */
  function skin() {
    var H = new Float32Array(N * N), A = new Uint8Array(N * N), R = rand(41), x, y, i, o, s, I = function (x, y) { return ((Math.round(y) % N + N) % N) * N + (Math.round(x) % N + N) % N; };
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) H[y * N + x] = tile(x / N, y / N, 4, 1) * 6 + tile(x / N, y / N, 11, 2) * 2.4;
    for (i = 0; i < 150; i++) {   // a dab: flat, a little tilted, with clay pushed up at its far end
      var cx = R() * N, cy = R() * N, a = R() * 6.28, rx = 20 + R() * R() * 60, ry = rx * (.55 + R() * .35), ca = Math.cos(a), sa = Math.sin(a), tl = (R() - .3) * 3.4, B = Math.ceil(rx * 1.15), h0 = H[I(cx, cy)] * .7 - 1.2 * R(), hold = .45 + R() * .5;
      for (y = -B; y <= B; y++) for (x = -B; x <= B; x++) {
        var u = (x * ca + y * sa) / rx, v = (y * ca - x * sa) / ry, d = Math.hypot(u, v) + .09 * Math.sin(u * 5 + i) * Math.sin(v * 4 + i); if (d > 1.14) continue;
        var m = Math.min(1, Math.max(0, (1 - d) * 4.5)), P = I(cx + x, cy + y); m = m * m * (3 - 2 * m) * hold; H[P] += (h0 + tl * u + .8 * (u * u + v * v) - H[P]) * m + (u > 0 ? 1.5 * u * hold * Math.max(0, 1 - Math.abs(d - 1) * 8) : 0);
      }
    }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) H[y * N + x] += tile(x / N, y / N, 47, 3) * .55 + tile(x / N, y / N, 128, 4) * .34 + (hash(x, y, 9) - .5) * .16;
    for (i = 0; i < 6; i++) { var px = R() * N, py = R() * N, an = R() * 6.28, L = 40 + R() * 110; for (s = 0; s < L; s += .5) { an += (R() - .5) * .02; px += Math.cos(an) * .5; py += Math.sin(an) * .5; for (o = -3; o <= 3; o++) H[I(px - Math.sin(an) * o, py + Math.cos(an) * o)] += (Math.abs(o) < 2 ? -.5 : .2) * Math.min(1, s / 12, (L - s) / 12); } }
    for (i = 0; i < 46; i++) { var qx = R() * N, qy = R() * N, r = .9 + R() * R() * 3, up = R() < .55; for (y = -5; y <= 5; y++) for (x = -5; x <= 5; x++) { var e = Math.max(0, 1 - Math.hypot(x, y * (1 + (i % 3) * .3)) / r); if (!e) continue; if (up) H[I(qx + x, qy + y)] += 2.6 * Math.sqrt(e); else A[I(qx + x, qy + y)] = Math.max(A[I(qx + x, qy + y)], 255 * Math.min(1, e * 2)); } }
    for (i = 0; i < 2; i++) { var fx = R() * N, fy = R() * N, fa = R() * 6.28, bend = (R() - .5) * .03; for (s = 0; s < 90; s += .5) { fa += bend + (R() - .5) * .05; fx += Math.cos(fa) * .5; fy += Math.sin(fa) * .5; A[I(fx, fy)] = 190; H[I(fx, fy)] += .25; } }
    return plate(H, A, 26);
  }
  /* four single marks, a quarter of the picture each: a thumb, a finger tip, a nail and a cloth. The shader puts one here and there, turned, never twice alike */
  function prints() {
    var H = new Float32Array(N * N), n = N / 2, x, y, q, S = function (a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    for (q = 0; q < 4; q++) for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var u = (x - n / 2) / 64, v = (y - n / 2) / 84, d = Math.hypot(u, v), h = 0, w = 0, P = (y + (q >> 1) * n) * N + x + (q & 1) * n, no = tile(x / n, y / n, 7, 11 + q);
      if (q < 2) { if (q) { u *= 1.35; v *= 1.3; d = Math.hypot(u, v); } w = 1 - S(.72, 1.05, d + no * .12); var r = q ? Math.hypot(u * 30, v * 84 + 150) : Math.hypot(u * 64 * (1.25 + .3 * v), v * 84 - 16 + u * u * 26); h = -9 * w * (1 - d * d * .5) + 2.4 * Math.max(0, 1 - Math.abs(d - 1.04) * 9) * (v > 0 ? 1 : .3) + w * (1.05 + .5 * no) * Math.sin(r * .74 + no * 1.6) * S(-.5, .1, no + .45 - d * .3); }
      else if (q === 2) { var a = Math.abs(Math.hypot(x - 128, y - 190) - 72), k = Math.max(0, 1 - Math.abs(x - 128) / 52); h = -11 * Math.max(0, 1 - a / 6) * Math.sqrt(k) * (y < 175 ? 1 : 0) + 4 * Math.max(0, 1 - Math.abs(a - 9) / 7) * k * (y < 118 ? 1 : 0); }
      else { w = (1 - S(.6, 1.1, Math.hypot((x - 128) / 104, (y - 128) / 92) + no * .28)); h = -2.5 * w + w * 1.5 * Math.sin(x * .72 + no) * Math.sin(y * .72 + no * 1.4) * (Math.sin((x + y) * .36) > 0 ? 1 : .55); }
      H[P] = h;
    }
    return plate(H, null, 20);
  }
  var SKIN, PRINTS, WHITE = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1), KEPT = { value: WHITE }; WHITE.needsUpdate = true;   // KEPT: the shadows of the still set, made once (still.js)
  /* bump: how deep the hands went; few: big things carry a print only now and then. uBoil moves on every picture: clay that was touched between two pictures never looks the same.
     seed (one number for each lump): every lump was made by itself, so its skin begins somewhere else, and there is a seam where two meet; below 0: wiped clean (eyes, numbers) */
  function material(bump, few) {
    SKIN = SKIN || skin(); PRINTS = PRINTS || prints();
    var m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0 }), U = m.userData = { uSkin: { value: SKIN }, uPrints: { value: PRINTS }, uBoil: { value: new T.Vector3() }, uBump: { value: bump }, uSway: { value: 0 }, uFew: { value: few || 0 }, uKeep: { value: 0 }, uKept: KEPT };   // uKeep: 0 today's one shadow picture, 1 figures + still set, 2 still set only
    m.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uBoil; uniform float uSway; attribute float row; attribute float seed; varying vec3 vP; varying vec3 vO; varying float vS;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vO = normal; vS = seed; transformed += normal * .012 * sin(dot(position, vec3(5.1,6.3,4.7)) + uBoil * 40.).x * step(.0001, abs(uBoil.x));\nif (row > 0.) { transformed.x += .16 * sin(uSway + row * 2.4); transformed.y += .045 * sin(uSway * 1.0 + row * 1.3 + position.x * .8); }');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uSkin, uPrints, uKept; uniform vec3 uBoil; uniform float uBump, uFew, uKeep; uniform mat3 normalMatrix; varying vec3 vP; varying vec3 vO; varying float vS; vec3 skinA, skinB, mark; float skinH, pit;
vec3 tri(vec3 p, vec3 w, out float h, out float k){ vec4 a=texture2D(uSkin,p.yz), b=texture2D(uSkin,p.xz), c=texture2D(uSkin,p.xy); h=a.b*w.x+b.b*w.y+c.b*w.z; k=a.a*w.x+b.a*w.y+c.a*w.z; return (vec3(0.,a.rg-.502)*w.x + vec3(b.r-.502,0.,b.g-.502)*w.y + vec3(c.rg-.502,0.)*w.z); }
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
vec3 hand(vec3 p, vec3 n, out float h){ vec3 a=abs(n); float big=max(a.x,max(a.y,a.z)); vec2 g=(a.x==big?p.yz:a.y==big?p.xz:p.xy)*1.7, c=floor(g), f; vec3 r=h3(c+floor(vS*91.)+(a.x==big?7.:a.y==big?19.:41.)); h=.55; if(r.x>mix(.36,.1,step(.01,uFew))) return vec3(0.);
 float t=r.y*6.283, q=floor(r.z*3.999), z=.85+.3*fract(r.z*37.); mat2 R=mat2(cos(t),-sin(t),sin(t),cos(t)); f=R*(g-c-.5)*z; vec2 dx=R*dFdx(g)*.5*z, dy=R*dFdy(g)*.5*z; vec4 s=textureGrad(uPrints,(clamp(f+.5,.01,.99)+vec2(mod(q,2.),floor(q*.5)))*.5,dx,dy);
 vec2 e=(s.rg-.502)*R*smoothstep(.62,.8,big)*step(abs(f.x),.49)*step(abs(f.y),.49); h=mix(.55,s.b,smoothstep(.62,.8,big)); return a.x==big?vec3(0.,e):a.y==big?vec3(e.x,0.,e.y):vec3(e,0.); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
vec3 oN = normalize(vO), tw = pow(abs(oN), vec3(5.)), hP = vP + abs(vS)*vec3(7.3,3.1,5.7); tw /= tw.x+tw.y+tw.z; float hA, hB, kA, kB, hM, wiped = step(vS, -.0001); skinA = tri(hP*.46 + uBoil, tw, hA, kA); skinB = tri(hP*.13 + 3.1 + uBoil*.2, tw, hB, kB); mark = hand(hP + uBoil*.3, oN, hM);
skinA *= mix(1., .3, wiped); mark *= 1. - wiped; hM = mix(hM, .55, wiped); skinH = hA; pit = clamp((hA - .55)*1.5 + (hM - .55)*1.1 + (hB - .55)*.8, -.5, .5);
diffuseColor.rgb *= mix(vec3(.60,.52,.55), vec3(1.16,1.15,1.12), .5 + pit*mix(1.,.35,wiped)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13,.07,.05), kA*.5*(1. - wiped));`)
        .replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( spotShadowMap\[ i \], ([^:]*)\) : 1\.0/, '( uKeep < 1.5 ? getShadow( spotShadowMap[ i ], $1) : 1.0 ) * ( uKeep > .5 ? getShadow( uKept, $1) : 1.0 ) : 1.0') + `
#if NUM_SPOT_LIGHTS > 0
{ vec3 toL = normalize(spotLights[0].position - geometryPosition); float nl = dot(normalize(normalMatrix*oN), toL), inside = smoothstep(-.42, .08, nl)*(1. - smoothstep(.08, .5, nl)), cone = getSpotAttenuation(spotLights[0].coneCos, spotLights[0].penumbraCos, dot(toL, spotLights[0].direction));
reflectedLight.directDiffuse += inside*cone*.10*spotLights[0].color*pow(material.diffuseColor, vec3(.8,1.15,1.3))*RECIPROCAL_PI*vec3(1.5,.8,.62); }
#endif
`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness - (hM < .5 ? .16 : 0.) + (.55 - skinH)*.55 - wiped*.2, .4, 1.);')
        .replace('#include <normal_fragment_maps>', 'vec3 sg = skinA*uBump + skinB*uBump*.9 + mark*uBump*.75; sg -= oN*dot(sg,oN); normal = normalize(normalMatrix*(oN - sg));');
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
    this.p = []; this.n = []; this.c = []; this.r = []; this.s = []; this.ix = []; this.clean = 0; this.R = rand(seed || seedNo++); }
  /* where two lumps meet no light gets in: the shapes are written into a grid of small boxes, and every point looks around for walls close by. Pressed into the colour once, free afterwards */
  function nooks(L) {
    var p = L.p, n = L.n, I = L.ix, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], i, j, k, S = [0, 0, 0]; for (i = 0; i < p.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p[i]); hi[i % 3] = Math.max(hi[i % 3], p[i]); }
    var e = Math.max(.05, Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 240); for (i = 0; i < 3; i++) { lo[i] -= e; S[i] = Math.ceil((hi[i] - lo[i]) / e) + 2; } var G = new Uint8Array(S[0] * S[1] * S[2]), at = function (x, y, z) { x = (x - lo[0]) / e | 0; y = (y - lo[1]) / e | 0; z = (z - lo[2]) / e | 0; return x < 0 || y < 0 || z < 0 || x >= S[0] || y >= S[1] || z >= S[2] ? -1 : (z * S[1] + y) * S[0] + x; };
    for (i = 0; i < I.length; i += 3) { var a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, m = Math.ceil(Math.max(Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), Math.hypot(p[a] - p[c], p[a + 1] - p[c + 1], p[a + 2] - p[c + 2]), Math.hypot(p[c] - p[b], p[c + 1] - p[b + 1], p[c + 2] - p[b + 2])) / e) + 1; for (j = 0; j <= m; j++) for (k = 0; k <= m - j; k++) { var u = j / m, v = k / m, w = 1 - u - v, q = at(p[a] * w + p[b] * u + p[c] * v, p[a + 1] * w + p[b + 1] * u + p[c + 1] * v, p[a + 2] * w + p[b + 2] * u + p[c + 2] * v); if (q >= 0) G[q] = 1; } }
    var FAR = [1.3, 2.6, 4.6], HOW = [1, .75, .42], out = new Float32Array(p.length / 3);
    for (i = 0; i < p.length; i += 3) {
      var nx = n[i], ny = n[i + 1], nz = n[i + 2], tx = Math.abs(ny) < .9 ? -nz : 0, ty = Math.abs(ny) < .9 ? 0 : nz, tz = Math.abs(ny) < .9 ? nx : -ny, tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl; var bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, sum = 0;
      for (j = 0; j < 9; j++) { var g = j * .7854, cs = j < 8 ? Math.cos(g) * .82 : 0, sn = j < 8 ? Math.sin(g) * .82 : 0, up = j < 8 ? .57 : 1, dx = tx * cs + bx * sn + nx * up, dy = ty * cs + by * sn + ny * up, dz = tz * cs + bz * sn + nz * up; for (k = 0; k < 3; k++) { var h = at(p[i] + (nx * 1.15 + dx * FAR[k]) * e, p[i + 1] + (ny * 1.15 + dy * FAR[k]) * e, p[i + 2] + (nz * 1.15 + dz * FAR[k]) * e); if (h >= 0 && G[h]) { sum += HOW[k]; break; } } }
      out[i / 3] = sum / 9;
    }
    return out;
  }
  Lump.prototype = {
    add: function (P, I, col, rough, row) {   // rough: how uneven the skin is, in units
      var s = this.R() * 90, sd = this.clean ? -.001 : .02 + (s * 7.13 % 1), base = this.p.length / 3, g = new T.BufferGeometry(), i;
      if (rough) for (i = 0; i < P.length; i += 3) { var x = P[i], y = P[i + 1], z = P[i + 2]; P[i] += rough * noise(x * 2.6 + s, y * 2.6, z * 2.6); P[i + 1] += rough * noise(x * 2.6, y * 2.6 + s, z * 2.6); P[i + 2] += rough * noise(x * 2.6, y * 2.6, z * 2.6 + s); }
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); var N = g.attributes.normal.array, two = Array.isArray(col);
      for (i = 0; i < P.length; i += 3) {
        C.set(two ? (noise(P[i] * 1.7 + s, P[i + 1] * 3.1, P[i + 2] * 1.7) > .12 ? col[1] : col[0]) : col);   // two colours: badly kneaded clay
        var t = 1 + .07 * noise(P[i] * 1.3 + s, P[i + 1] * 1.3, P[i + 2] * 1.3);
        this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(C.r * t, C.g * t, C.b * t); this.r.push(row || 0); this.s.push(sd);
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
    mesh: function (mat, open) {   // open: nothing stands close on it (the water), so nobody looks for nooks
      var g = new T.BufferGeometry(), O = open ? [] : nooks(this), i; for (i = 0; i < O.length; i++) { var o = Math.min(1, O[i] * 1.5), c = this.c; c[i * 3] *= 1 - .62 * o; c[i * 3 + 1] *= 1 - .74 * o; c[i * 3 + 2] *= 1 - .7 * o; }
      [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['row', this.r, 1], ['seed', this.s, 1]].forEach(function (a) { g.setAttribute(a[0], new T.Float32BufferAttribute(a[1], a[2])); }); g.setIndex(this.ix);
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
