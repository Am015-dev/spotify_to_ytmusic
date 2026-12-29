/* RACE TOWN: a real street beside the race instead of rows of boxes. Eight brick houses modelled and baked by games-src/scripts/blender/race-town.py (pictures and plain shapes in 45-race-town-data.js), set in terraces along both walls, with side streets one can look into.
   Pictures only: no collider, no number of the race, own dice. `?rtown=0` = without this file; `?rtoff=` with letters leaves parts out: h houses   w the low wall. Pictures: town-shoot.cjs. Needs 20-track.js; runs before 82-places.js, which reads b.rtCap and b.plOff */
if (FILM.track && FILM.track.tools && FILM.rtownData && !/[?&]rtown=0/.test(location.search)) {
  const T = FILM.track.tools, D = FILM.rtownData, OFF = new URLSearchParams(location.search).get('rtoff') || '', has = k => !OFF.includes(k), RT = FILM.raceTown = { st: {}, err: null }, V = () => new THREE.Vector3(), F1 = mkF(), KC = new THREE.Color(), NIGHT = { value: 0 };
  /* a circuit = which houses stand there (0 toy shop 1 cafe 2 warehouse 3 timber 4 office 5 southern 6 picture house 7 columns), the colours of their walls, how high the boxes behind may grow */
  const SET = { grand: { t: [0, 1, 2, 3, 4, 6, 7, 1, 0, 3], c: [0xf0d9a8, 0xd98a5c, 0xb9523a, 0xe8e2d2, 0xa9c0c4, 0xe8b96a, 0xd9a79a, 0xb8c08a], cap: 26 } };

  /* ---- shapes: each house of the picture as few plain faces; a face takes the picture as seen from the front ---- */
  const shapes = () => D.parts.map((L, i) => { const p = [], n = [], u = [], uv = (x, z) => [((i % 4) + (clamp(x, -4.97, 4.97) + 5) / 10) / 4, (i < 4 ? .5 : 0) + clamp(z, .04, 19.96) / 40];
    const quad = (P, N, U) => { for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...P[k]); n.push(...N); u.push(...uv(...(U ? U[k] : [P[k][0], P[k][1]]))); } }, tri = (P, N, U) => { P.forEach((q, k) => { p.push(...q); n.push(...N); u.push(...uv(...(U ? U[k] : [q[0], q[1]]))); }); };
    const front = (x0, x1, z0, z1, y) => quad([[x0, z0, y], [x1, z0, y], [x1, z1, y], [x0, z1, y]], [0, 0, 1]), roof = (hw, z0, z1, y0, y1) => { const U = [[-4.9, 16.6], [-3.2, 16.6], [-3.2, 19.6], [-4.9, 19.6]], q = Math.hypot(hw, z1 - z0); for (const s of [-1, 1]) { const P = [[s * hw, z0, y1], [s * hw, z0, y0], [0, z1, y0], [0, z1, y1]]; quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], [s * (z1 - z0) / q, hw / q, 0], U); } };
    for (const [k, ...a] of L) {
      if (k === 'm') { const [x0, x1, , z1, y0, y1] = a; front(x0, x1, -5, z1, y1); for (const s of [-1, 1]) { const P = [[s * 5, -5, y1], [s * 5, -5, y0], [s * 5, z1, y0], [s * 5, z1, y1]], U = [[-5, -5], [5, -5], [5, z1], [-5, z1]]; quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], [s, 0, 0], U); } quad([[x0, z1, y1], [x1, z1, y1], [x1, z1, y0], [x0, z1, y0]], [0, 1, 0], [[x0, .1], [x1, .1], [x1, .3], [x0, .3]]); }
      if (k === 'b') { const [x0, x1, z0, z1, y0, y1] = a, e = Math.min(.05, (x1 - x0) / 4); front(x0, x1, z0, z1, y1); for (const [x, s] of [[x0, -1], [x1, 1]]) { const P = [[x, z0, y1], [x, z0, y0], [x, z1, y0], [x, z1, y1]], q = x - s * e, U = [[q, z0], [q - s * e, z0], [q - s * e, z1], [q, z1]]; quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], [s, 0, 0], s > 0 ? U : [U[1], U[0], U[3], U[2]]); } quad([[x0, z1, y1], [x1, z1, y1], [x1, z1, y0], [x0, z1, y0]], [0, 1, 0], [[x0, z1 - .04], [x1, z1 - .04], [x1, z1 - .07], [x0, z1 - .07]]); }
      if (k === 'a') { const [x0, x1, zb, zt, y0, y1, ze] = a, h = zt - ze, q = Math.hypot(h, y1); quad([[x0, ze, y1], [x1, ze, y1], [x1, zt, y0], [x0, zt, y0]], [0, y1 / q, h / q]); front(x0, x1, zb, ze, y1); tri([[x0, ze, y0], [x0, ze, y1], [x0, zt, y0]], [-1, 0, 0]); tri([[x1, ze, y1], [x1, ze, y0], [x1, zt, y0]], [1, 0, 0]); }
      if (k === 'q') { const [x0, x1, z0, z1, y0, y1] = a, h = z1 - z0, d = y0 - y1, q = Math.hypot(h, d); quad([[x0, z0, y0], [x1, z0, y0], [x1, z1, y1], [x0, z1, y1]], [0, d / q, h / q]); for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1, P = [[x, z0, y0], [x, z0, -8], [x, z1, -7], [x, z1, y1]]; quad(s > 0 ? P : [P[1], P[0], P[3], P[2]], [s, 0, 0], [[-4.9, z0], [-4.2, z0], [-4.2, z1], [-4.9, z1]]); } }
      if (k === 'g') { const [hw, z0, z1, y0, y1] = a; tri([[-hw, z0, y1], [hw, z0, y1], [0, z1, y1]], [0, 0, 1]); roof(hw + .25, z0 - .25, z1 + .12, y0, y1 + .3); }
      if (k === 'r') roof(...a);
      if (k === 'c') { const [x, r, z0, z1, y] = a; for (let j = 0; j < 6; j++) { const A = j * Math.PI / 6, B = A + Math.PI / 6, C = (A + B) / 2, f = q => [x - r * Math.cos(q), y + r * Math.sin(q)], [xa, ya] = f(A), [xb, yb] = f(B); quad([[xa, z0, ya], [xb, z0, yb], [xb, z1, yb], [xa, z1, ya]], [-Math.cos(C), 0, Math.sin(C)]); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; });

  /* ---- the surface: baked colour and shade, slope of every brick, glass that mirrors, walls in the colour of the house ---- */
  const pic = (src, srgb) => { const t = new THREE.Texture(), im = new Image(); im.onload = () => { t.needsUpdate = true; }; im.src = src; t.image = im; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = lowGfx ? 4 : 8; KEEP_TEX.add(t); KEEP_TEX.add(t.source); return t; };
  let mat = null, G = null; function surface() { const col = pic(D.col, 1), msk = pic(D.msk); mat = new THREE.MeshStandardMaterial({ map: col, roughness: .8, metalness: 0, envMapIntensity: 1 });
    mat.onBeforeCompile = sh => { sh.uniforms.tRtM = { value: msk }; sh.uniforms.uRtN = NIGHT; sh.fragmentShader = 'uniform sampler2D tRtM;uniform float uRtN;\n' + sh.fragmentShader.replace('#include <color_fragment>', `vec3 rtM=texture2D(tRtM,vMapUv).rgb;float rtG=smoothstep(.72,.92,rtM.b);
      #ifdef USE_INSTANCING_COLOR
      diffuseColor.rgb*=mix(vColor.rgb,vec3(1.),smoothstep(.12,.4,rtM.b));
      #endif`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.72,.07,rtG);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 u=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),t=cross(u,normal);if(dot(t,t)>.1)normal=normalize(normal+(normalize(t)*(rtM.r-.5)+u*(rtM.g-.5))*2.*(1.-rtG));}')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*(rtG*uRtN*2.2+.06);')
        .replace('#include <fog_fragment>', 'vec3 rtC=gl_FragColor.rgb;\n#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,rtC,.35);'); }; mat.customProgramCacheKey = () => 'rtown'; }

  /* ---- where the houses stand ---- */
  const XF = () => HALF + 4.3, W_ = 10.08;
  function plan(S) { const L = TF.L, rnd = mul(45 + TRK.id.length * 7), list = RT.list = [], lanes = RT.lanes = [], used = FILM.track.used || []; let last = [-1, -1, -1];
    const pick = () => { let t; for (let i = 0; i < 9; i++) { t = S.t[rnd() * S.t.length | 0]; if (!last.includes(t)) break; } last = [t, last[0], last[1]]; return t; };
    const put = (s, m, t) => list.push({ s: mod(s, L), m, t, c: S.c[rnd() * S.c.length | 0], x: m.elements[12], z: m.elements[14] });
    const far = (m, a, b) => { const e = m.elements, x = e[12] + e[0] * a + e[8] * b, z = e[14] + e[2] * a + e[10] * b; return nearestTrackDist(x, z, HALF + 30); };
    /* a house at s: its back is the road's away side */ const seat = (s, sd) => { frameAt(TF, s, F1); return new THREE.Matrix4().makeRotationY(Math.atan2(-sd * F1.r.x, -sd * F1.r.z)).setPosition(F1.p.x + F1.r.x * sd * XF(), F1.p.y, F1.p.z + F1.r.z * sd * XF()); };
    for (const sd of [-1, 1]) { let s = 6, run = 0, next = 4; while (s < L - 8) { const x = sd * XF(), f = 1 - kAt(TF, s + 5) * x, ds = W_ / Math.max(.3, f), mid = s + ds / 2;
        const bad = f < .72 || !T.sideFree(mid, sd, ds + 6) || used.some(u => u[1] === sd && Math.abs(mod(u[0] - mid + L / 2, L) - L / 2) < 17 + ds / 2); if (bad) { s += 4; run = 0; continue; }
        const m = seat(mid, sd); if (far(m, 0, -5) < HALF + 6 || far(m, -5, -9) < HALF + 5 || far(m, 5, -9) < HALF + 5 || LANDMARKS.some(l => !l.park && Math.hypot(l.x - m.elements[12], l.z - m.elements[14]) < l.r + 6)) { s += 4; run = 0; continue; }
        if (run >= next && Math.abs(f - 1) < .12 && far(m, 0, -62) > HALF + 40 && far(m, 0, -34) > HALF + 24) { lanes.push({ s: mid, sd, m }); /* a side street: four houses on each side look at each other, one closes it */
          for (const q of [-1, 1]) for (let k = 0; k < 4; k++) { const M = m.clone().multiply(new THREE.Matrix4().makeRotationY(-q * Math.PI / 2).setPosition(q * (W_ / 2 + .4), 0, -8.2 - W_ / 2 - k * W_)); put(mid, M, pick()); }
          put(mid, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -8.6 - 4 * W_)), S.end == null ? 7 : S.end); s += ds + .8 / f; run = 0; next = 5 + (rnd() * 5 | 0); continue; }
        put(mid, m, pick()); s += ds; run++; } } }
  /* the boxes behind: low beside the street, so that the houses and the sky are seen, and none in a side street */
  function behind(S) { const lane = RT.lanes.map(l => ({ i: l.m.clone().invert() })), a = V(); for (const b of CITY) { const d = nearestTrackDist(b.x, b.z, 420), r = Math.max(b.hw, b.hd); if (d < 420) { const k = Math.abs(Math.sin(b.x * 12.9 + b.z * 78.2) * 437.5) % 1; b.rtCap = d < 150 ? 13 + 9 * k : d < 260 ? S.cap * (.8 + .5 * k) : null; }
      if (d < 130) for (const l of lane) { a.set(b.x, l.i.elements ? 0 : 0, b.z).applyMatrix4(l.i); if (Math.abs(a.x) < 16 + r && a.z < 4 + r && a.z > -62 - r) { b.plOff = 1; break; } } } }

  /* ---- drawn: one call for each kind of house, only the 700 m ahead ---- */
  let root = null, IM = [], lane = null, bin = null, clean = 0;
  function build() { RT.st = {}; const S = SET[TRK.id]; if (!S || !WORLD || T.isOpen()) return; const t0 = performance.now(); if (!mat) { surface(); G = shapes(); } plan(S); behind(S);
    root = RT.g = new THREE.Group(); root.name = 'rtown'; const M = new THREE.Matrix4(); IM = G.map((g, t) => { const im = new THREE.InstancedMesh(g, mat, 90); im.setColorAt(0, KC.set(0xffffff)); im.count = 0; im.frustumCulled = false; im.receiveShadow = im.castShadow = true; im.name = 'rtown-' + t; im.userData.tkShared = 1; root.add(im); return im; });
    if (RT.lanes.length) { lane = new THREE.InstancedMesh(new THREE.BoxGeometry(W_ + 1.2, 1, 64).translate(0, -.5, -30), new THREE.MeshStandardMaterial({ color: 0x77716a, roughness: .9 }), RT.lanes.length); RT.lanes.forEach((l, i) => lane.setMatrixAt(i, l.m)); lane.computeBoundingSphere(); lane.name = 'rtown-lanes'; root.add(lane); }
    WORLD.add(root); if (has('w')) low(); bin = null; clean = 0; RT.st = { houses: RT.list.length, lanes: RT.lanes.length, tris: G.map(g => g.attributes.position.count / 3), ms: Math.round(performance.now() - t0) }; }
  /* the wall was 4.8 m high and hid every ground floor: a third of it. The wall that stops the car is a number of the race and stays */
  function low() { if (TRK.city === 'ath') return; const P = TF.P, U = TF.U; WORLD.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return;
      const p = o.geometry.attributes.position; if (p.count !== (TF.N + 1) * 2) return; for (let i = 0; i < p.count; i++) { const k = (i >> 1) % TF.N * 3, y = (p.getX(i) - P[k]) * U[k] + (p.getY(i) - P[k + 1]) * U[k + 1] + (p.getZ(i) - P[k + 2]) * U[k + 2]; if (y > .05) { const q = y * (1 - T.wallTop() / 4.8); p.setXYZ(i, p.getX(i) - U[k] * q, p.getY(i) - U[k + 1] * q, p.getZ(i) - U[k + 2] * q); } } p.needsUpdate = true; }); }
  /* after 82-places.js has hung its boards: no house stands on or before one; what the older dressing put where a house is now goes */
  function tidy() { clean = 1; const e = V(), v = V(); for (const b of (FILM.places && FILM.places.list) || []) { if (!b.at) continue; const [x, , z] = b.at; e.copy(frameAt(TF, b.from + (b.back ? 1 : -1) * 105, F1).p); v.set(x - e.x, 0, z - e.z); const l = v.length(); v.divideScalar(l); RT.list = RT.list.filter(h => { const c = h.m.elements, hx = h.x - c[8] * 4, hz = h.z - c[10] * 4, a = (hx - e.x) * v.x + (hz - e.z) * v.z, q = Math.abs((hx - e.x) * v.z - (hz - e.z) * v.x); return !(a > 0 && a < l + 9 && q < 6 + 13 * a / l && Math.hypot(hx - e.x, hz - e.z) < l + 14); }); }
    const grid = new Map(), key = (x, z) => Math.floor(x / 24) + ',' + Math.floor(z / 24); for (const h of RT.list) { h.i = h.m.clone().invert(); const k = key(h.x, h.z); (grid.get(k) || grid.set(k, []).get(k)).push(h); }
    const inside = (x, y, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const h of grid.get(key(x + a * 24, z + b * 24)) || []) { v.set(x, y, z).applyMatrix4(h.i); if (Math.abs(v.x) < 6 && v.z < 2.2 && v.z > -10) return true; } return false; }; const TG = FILM.track.g; let n = 0;
    if (TG) TG.traverse(o => { if (!o.isInstancedMesh) return; const A = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const j = i * 16; if (inside(A[j + 12], A[j + 13], A[j + 14])) { A[j] = A[j + 1] = A[j + 2] = A[j + 4] = A[j + 5] = A[j + 6] = A[j + 8] = A[j + 9] = A[j + 10] = 0; n++; } } o.instanceMatrix.needsUpdate = true; }); RT.st.houses = RT.list.length; RT.st.cleared = n; }
  function show() { const L = TF.L, at = TD.rev ? mod(L - pl.dist, L) : mod(pl.dist, L), b = Math.floor(at / 30) + (TD.rev ? 'r' : ''); if (b === bin) return; bin = b; const n = IM.map(() => 0); for (const h of RT.list) { let d = mod(TD.rev ? at - h.s : h.s - at, L); if (d > L - 45) d -= L; if (d > 700 || n[h.t] >= 90) continue; const im = IM[h.t], i = n[h.t]++; im.setMatrixAt(i, h.m); im.setColorAt(i, KC.setHex(h.c)); }
    IM.forEach((im, t) => { im.count = n[t]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }); RT.st.drawn = n; }

  const guard = f => function () { try { f.apply(null, arguments); } catch (e) { if (!RT.err) { RT.err = String(e); console.error('film race town', e); } } };
  const start = guard(() => { if (has('h') && root === null) build(); }), tick = guard(() => { if (!root || root.parent !== WORLD || !pl || !TD) return; if (!clean) tidy(); NIGHT.value = FILM.light.night || 0; show(); });
  loadTrack = (f => function () { const r = f.apply(this, arguments); start(); return r; })(loadTrack);
  disposeWorld = (f => function () { if (root && root.parent) { root.parent.remove(root); for (const im of IM) im.dispose(); if (lane) { lane.dispose(); lane.geometry.dispose(); lane.material.dispose(); } } root = lane = null; IM = []; return f.apply(this, arguments); })(disposeWorld);
  updWorld = (f => function () { const r = f.apply(this, arguments); tick(); return r; })(updWorld);
  start();
}
