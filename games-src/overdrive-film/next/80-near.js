/* NEAR: what one sees from close by. Three parts, each with its own switch: `?habit=0`, `?people=0`, `?dark=0`; `?near=0` = without this file. Looks only: place, speed, rules and dice of a car are never written.
   HABITS: each of the four drivers of 70-alive.js moves its car about ONE axis of its own, so big that the outline tells who it is: calm hardly moves, a small slow sway, hurried DARTS from side to side, lost SHAKES its head, show-off does WHEELIES. The same four in track races.
   PEOPLE: fewer, larger, in small groups at the kerb of MY road; they wave, and step back if I come near.   DARK: soft dark spots on the ground under and round what stands there: one draw call, no pass over the whole picture. */
{ const q = new URLSearchParams(location.search), has = k => q.get('near') !== '0' && q.get(k) !== '0';
  const NE = FILM.near = { habit: has('habit'), people: has('people'), dark: has('dark') && FILM.pass >= 5, who: ['SWAYS', 'DARTS', 'SHAKES', 'WHEELIE'], fans: [], ms: 0, n: 0, t: 0 };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches ? .3 : 1, soft = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const free = () => state === 'roam' && RO.on && !RO.ch && !(RO.sp && !RO.sp.done) && !!HUB.cars && !!HUB.nodes;
  const E3 = new THREE.Euler(), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), fr = mkF();
  let seed = 90210; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---------- habits ---------- up = nose up, roll, yaw in radians, side in metres; g = how much of it (0..1) */
  const H = { up: 0, roll: 0, yaw: 0, side: 0 };
  function habit(w, t, g) { H.up = H.roll = H.yaw = H.side = 0; g *= calm;
    if (w === 0) { H.roll = .15 * Math.sin(t * 1.6) * g; }
    else if (w === 1) { const s = Math.sin(t * 5.6), c = Math.cos(t * 5.6), k = Math.tanh(s * 2.6); H.side = 1.7 * k * g; H.yaw = .42 * c * (1 - k * k) * 1.6 * g; H.roll = -.06 * c * g; }
    else if (w === 2) { const u = t % 3.4, e = soft(0, .25, u) * (1 - soft(2.3, 2.7, u)); H.yaw = 1.1 * Math.sin(u * 5.46) * e * g; H.up = -.1 * e * g; }
    else { const u = t % 3; H.up = (.78 * soft(0, .32, u) * (1 - soft(1.35, 1.62, u)) + (u > 1.62 ? -.07 * Math.sin((u - 1.62) * 14) * Math.exp(-(u - 1.62) * 4) : u > .3 ? .04 * Math.sin(u * 13) * (1 - soft(1.2, 1.35, u)) : 0)) * g; }
    return H; }
  if (NE.habit) {
    /* city traffic: between the seat on the road and the drawing of body and wheels */
    FX19_seat = (f => function (c, dx, dz, im, M) { const r = f.apply(this, arguments); if (c.alW == null || c.pk || c.tr || c.dead > 0 || !free()) return r; const d = Math.hypot(c.x - RO.x, c.z - RO.z); if (d > 110) return r;
      const B = im.userData.fxWB, l = B ? B.l : 1.3, wide = B ? B.w : .8, near = soft(5, 9, d);   /* beside me a car is where the game has it */
      habit(c.alW, NE.t + (c.j * 7 + c.k * 3) * .37, .5 + .5 * soft(.5, 5, c.cv || 0)); H.side *= near; H.yaw *= .4 + .6 * near; c.neX = H.side * dz; c.neZ = -H.side * dx; c.neT = NE.t;
      M4.makeRotationFromEuler(E3.set(-H.up, H.yaw, H.roll)).setPosition(H.side, Math.abs(Math.sin(H.up)) * l + Math.abs(Math.sin(H.roll)) * wide, 0); M.multiply(M4); return r; })(FX19_seat);
    /* rivals on a circuit: on top of 35-race-feel.js */
    const kind = s => s.neW ?? (s.neW = (i => i % 4 === 0 ? 0 : ({ blocks: 1, late: 2, outside: 3 })[FILM.feel ? FILM.feel.of(s).who : ''] ?? i % 4)(Math.max(0, ships.indexOf(s)))); NE.kind = kind;
    posShip = (f => function (s, dt, snap) { const r = f.apply(this, arguments); if (!s || s.isPlayer || snap || !dt || !pl || (state !== 'race' && state !== 'finished') || !s.mesh || s.air || (s.boatK || 0) > .5 || s.dead > 0 || s.eliminated || typeof SP_S !== 'undefined' && SP_S.on) return r; const ud = s.mesh.userData, m = ud.m; if (!m || !ud.gbM || !ud.gbM.length || Math.abs(tdd(s.dist, pl.dist)) > 150) return r;
      let room = 1; for (const o of ships) if (o !== s && !(o.dead > 0) && !o.eliminated) room = Math.min(room, Math.max(soft(5.5, 10, Math.abs(tdd(o.dist, s.dist))), soft(3, 5.5, Math.abs(o.x - s.x))));
      const k = s.neR = (s.neR ?? 1) + (room - (s.neR ?? 1)) * Math.min(1, dt * 5), i = ships.indexOf(s), sc = m.scale.y || 1; if (!s.neL) { s.neL = 1.3; s.neB = .8; for (const w of ud.gbM) if (w.userData.r) { s.neL = Math.max(s.neL, w.position.z * sc); s.neB = Math.max(s.neB, Math.abs(w.position.x) * sc); } }
      habit(kind(s), raceT + i * 1.37, soft(4, 14, s.v)); H.side = clamp(s.x + H.side * k, -MARGIN, MARGIN) - s.x; H.yaw *= (.25 + .75 * k) * .6; H.roll *= .5 + .5 * k;
      const F = frameAt(TD, s.dist, fr); m.position.addScaledVector(F.r, H.side).addScaledVector(F.u, Math.sin(Math.abs(H.up)) * s.neL + Math.abs(Math.sin(H.roll)) * s.neB); if (ud.shadow) ud.shadow.position.addScaledVector(F.r, H.side);
      m.quaternion.multiply(Q4.setFromEuler(E3.set(H.up, H.yaw, H.roll))); return r; })(posShip); }

  /* ---------- people ---------- */
  const crew = new Map(); NE.crew = crew;
  function road(x, z) { const a = cityAt(x, z); if (a && a.d < 12 && a.road.cls !== 'ped' && !a.road.ab) return { x: a.p.x, z: a.p.z, tx: a.p.tx, tz: a.p.tz, w: a.road.w }; const f = fillAt(x, z); if (!f || f.d > f.r.w / 2 + 6) return null; const r = f.r, t = clamp((x - r.x0) * r.ux + (z - r.z0) * r.uz, 0, r.L); return (r.cross || []).some(c => Math.abs(c[0] - t) < 13) ? null : { x: r.x0 + r.ux * t, z: r.z0 + r.uz * t, tx: r.ux, tz: r.uz, w: r.w }; }
  let wait = 0, turn = 0;
  function invite() { const fx = Math.sin(RO.h), fz = Math.cos(RO.h), v = Math.abs(RO.v), P = HUB.peds, PN = LV_pn(P.length); if (NE.fans.length >= 4 || RO.onAB) return;
    for (const D of [clamp(v * 3 + 22, 34, 95), clamp(v * 3 + 52, 64, 125)]) { const p = road(RO.x + fx * D, RO.z + fz * D); if (!p) continue; const s = Math.sign(p.tx * fx + p.tz * fz) || 1, tx = p.tx * s, tz = p.tz * s; if (tx * fx + tz * fz < .9 || NE.fans.some(g => Math.hypot(g.x - p.x, g.z - p.z) < 30) || JUNC.some(J => Math.hypot(J.x - p.x, J.z - p.z) < J.r + 6)) continue;
      const me = (RO.x - p.x) * tz - (RO.z - p.z) * tx, W = p.w / 2; if (Math.abs(me) > W + 2) continue; const o = (me < 0 ? -1 : 1) * (p.w < 15 && turn++ % 2 ? -1 : 1), g = { x: p.x, z: p.z, tx, tz, o, W, n: 0 }, L = [];
      for (let i = 0; i < PN && L.length < 3; i++) { const q = P[i]; if (q.cw || q.ofS || crew.has(q) || FILM.alive && FILM.alive.crew.has(q)) continue; const rx = q._x - RO.x, rz = q._z - RO.z, al = rx * fx + rz * fz; if (al < -12 || Math.hypot(rx, rz) > 130 || q._x !== q._x) L.push([i, q]); }
      if (L.length < 2) return; L.forEach(([i, q], k) => { const lat = o * (W - .3 + (k % 2) * .5), a = (k - (L.length - 1) / 2) * 1.75, x = p.x + tz * lat + tx * a, z = p.z - tx * lat + tz * a; const c = cityAt(x, z), f = fillAt(x, z); if (c && c.road.cls !== 'ped' && c.d < c.road.w / 2 - .8 || f && f.d < f.r.w / 2 - .8 || roamHit(x, z, .5, groundAt(x, z, RO.y + 3) + .3)) return;   /* never in the lane of another road */ q.ofS = { x, z, h: Math.atan2(-o * tz, o * tx), near: 1 }; q._x = x; q._z = z; q.yc = 0; q.y = RO.y + 1; q.jx = q.jz = 0; crew.set(q, { g, lat, a, k, b: 0, hop: 0, h: 0, off: 0 }); g.n++; });
      if (g.n) { NE.fans.push(g); return; } } }
  const leave = q => { crew.delete(q); q.ofS = null; q.jy = q.jv = q.spin = 0; LV_pedPut(q); };
  function meet(dt) { const on = free() && (!RO.foot || RO.foot === 'car') && !RO.wk; if (on && (wait -= dt) <= 0) { wait = .3; invite(); }
    for (const g of [...NE.fans]) { const al = (g.x - RO.x) * g.tx + (g.z - RO.z) * g.tz, far = Math.hypot(g.x - RO.x, g.z - RO.z); if (!on || al < -14 || far > 150) { for (const [q, r] of crew) if (r.g === g) leave(q); NE.fans.splice(NE.fans.indexOf(g), 1); } }
    for (const [q, r] of crew) { const g = r.g, al = (g.x - RO.x) * g.tx + (g.z - RO.z) * g.tz + r.a, v = Math.max(6, Math.abs(RO.v)), me = (RO.x - g.x) * g.tz - (RO.z - g.z) * g.tx, gap = g.o * (r.lat - me), close = al < v * 1.5 + 5 && al > -7;
      const need = close ? clamp(gap < 5.2 ? 1.5 : 0, 0, 9) + Math.max(0, 1.4 - gap) : 0, wave = close || al < v * 3 + 12 ? 1 : 0; r.b += clamp(need - r.b, -dt * 1.6, dt * 7); r.h += (wave - r.h) * Math.min(1, dt * 7); r.back = need > .1; q.jy = 1e-9; q.jv = q.kx = q.kz = q.spin = 0; } }
  if (NE.people) { SC_K.ped *= 1.5;
    LV_walk = (f => function () { return Math.round(f.apply(this, arguments) * .6); })(LV_walk);
    pedStep = (f => function (dt) { const t0 = performance.now(); try { if (HUB.peds) meet(dt); } catch (e) { NE.err(e); } NE.ms += performance.now() - t0; const o = f.apply(this, arguments); for (const q of crew.keys()) if (q.jy <= 1e-6) q.jy = 0; return o; })(pedStep);
    const part = (m, i, x, y, a, b, c) => { _pA[0] = x; _pA[1] = y; _pA[2] = 0; _pA[3] = a; _pA[4] = b; _pA[5] = c; L3_part(m, i); };
    L3_pose = (f => function (p, i, x, z, h, S2, air, S, d, sp, dt) { const r = crew.get(p); if (!r) return f.apply(this, arguments); const Q = HUB.pP, g = r.g, t = NE.t * 1 + i * 1.7, b = r.b, going = r.back && b < 1.4 ? 1 : 0, hop = r.back ? 0 : Math.abs(Math.sin(t * 6)) * .3 * r.h * calm, X = x + g.tz * g.o * b, Z = z - g.tx * g.o * b, face = Math.atan2(RO.x - X, RO.z - Z), leg = going ? Math.sin(t * 16) * .8 : 0;
      p._x = X; p._z = Z; _pq.setFromAxisAngle(_hup, h + clamp(angDiff(face, h), -1.1, 1.1)); _pB.compose(_pv.set(X, p.y + hop, Z), _pq, _ps.set(S2, S2, S2));
      const lean = r.back ? -.16 * Math.min(1, b) : 0, up = r.h, sw = Math.sin(t * 10) * .45 * up, aL = r.back ? -1.5 * up : r.k % 2 ? -2.9 * up : -.1, aR = r.back ? -1.5 * up : -2.9 * up, oL = r.back ? -.5 : r.k % 2 ? -.12 - sw : -.12, oR = r.back ? .5 : .12 + sw;
      part(Q.legL, i, -.3, 1.25, leg, 0, 0); part(Q.legR, i, .3, 1.25, -leg, 0, 0); part(Q.hip, i, 0, 1.36, 0, 0, 0); part(Q.tor, i, 0, 2.22, lean, 0, 0); part(Q.armL, i, -.86, 2.78, aL, 0, oL); part(Q.handL, i, -.86, 2.78, aL, 0, oL); part(Q.armR, i, .86, 2.78, aR, 0, oR); part(Q.handR, i, .86, 2.78, aR, 0, oR); part(Q.head, i, 0, 3.32, lean, 0, 0); part(Q.hair, i, 0, 3.62, lean, 0, 0); return true; })(L3_pose); }

  /* ---------- dark corners ---------- one flat square a thing; its four corners follow the ground; dark inside the foot, fading out over `m` metres */
  if (NE.dark) { const N = 620, g = new THREE.InstancedBufferGeometry(), at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1]), 3)); g.setIndex([0, 2, 1, 1, 2, 3]); const aP = at('aP', 4), aS = at('aS', 4), aH = at('aH', 4);   /* P: x z heading strength, S: half width, half length, fade, 1 = kerb, 3 = foot of a wall: strips without fade at their ends; 2 = a thing on the grass, which is drawn up to 27 cm above the height one drives on, H: heights */
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,   /* the scene's alpha is the distance for the far blur */
      vertexShader: 'attribute vec4 aP,aS,aH;varying vec2 v;varying vec3 h;varying float k;void main(){vec2 e=vec2(aS.x+aS.z,aS.y+(mod(aS.w,2.)>.5?0.:aS.z));v=position.xz*e;h=vec3(aS.xy,mod(aS.w,2.)>.5?-aS.z:aS.z);float c=cos(aP.z),s=sin(aP.z);vec2 u=position.xz*.5+.5;float y=mix(mix(aH.x,aH.y,u.x),mix(aH.z,aH.w,u.x),u.y);vec4 p=viewMatrix*vec4(aP.x+v.x*c+v.y*s,y+(aS.w>1.5?.3:.11),aP.y-v.x*s+v.y*c,1.);k=aP.w*smoothstep(95.,60.,-p.z);gl_Position=projectionMatrix*p;}',
      fragmentShader: 'varying vec2 v;varying vec3 h;varying float k;void main(){vec2 q=max(abs(v)-h.xy,0.);float d=h.z<0.?q.x/-h.z:length(q)/h.z;d=max(0.,1.-d);gl_FragColor=vec4(0.,0.,0.,k*d*d);}' });
    const im = new THREE.Mesh(g, mat); im.name = 'near_dark'; im.frustumCulled = false; im.raycast = () => { }; im.renderOrder = 1; im.userData.keep = 1; NE.mesh = im; let n = 0, still = 0, cx = 1e9, cz = 1e9, props = null, grid = null;
    const put = (x, z, h, k, w, l, m, strip, a, b, c, d) => { if (n >= N) return; aP.setXYZW(n, x, z, h, k); aS.setXYZW(n, w, l, m, strip); aH.setXYZW(n++, a, b, c, d); };
    const hts = new WeakMap(), foot = (o, x, z, h, k, w, l, m, strip, y0) => { let q = hts.get(o); if (!q) { const c = Math.cos(h), s = Math.sin(h), X = w + m, Z = l + (strip % 2 ? 0 : m), y = (a, b) => groundAt(x + a * c + b * s, z - a * s + b * c, y0 + 1.5); hts.set(o, q = [y(-X, -Z), y(X, -Z), y(-X, Z), y(X, Z)]); q.ok = Math.max(...q) - Math.min(...q) < 1 + (X + Z) * .3; } if (q.ok) put(x, z, h, k, w, l, m, strip, ...q); };
    const FOOT = { lamp: [.16, .75, .7], tree: [.35, 1.5, .62], tree2: [.35, 1.5, .62], tree3: [.35, 1.5, .62], bush: [.5, .7, .55], bench: [.7, .5, .6], bin: [.3, .5, .65], planter: [.7, .5, .6], dumpster: [.9, .7, .65], post: [.1, .45, .6], hydrant: [.2, .4, .6], sign: [.12, .5, .6], crate: [.5, .5, .6], car: [.85, .7, .75], car2: [.85, .7, .75], car3: [.85, .7, .75], car4: [.85, .7, .75], tlight: [.16, .7, .7], clight: [.16, .7, .7], stop: [.8, .7, .6], container: [1.2, 1, .7] };
    /* a wall: pieces of 7 m on the sides that look at me */
    const sides = new WeakMap(), walls = o => { const c = o.c ?? 1, s = o.s ?? 0, dx = RO.x - o.x, dz = RO.z - o.z, lx = dx * c - dz * s, lz = dx * s + dz * c; let W = sides.get(o); if (!W) sides.set(o, W = {});
      for (const [k, nx, nz, half, off, near] of [[0, 1, 0, o.hd, o.hw, lx], [1, -1, 0, o.hd, o.hw, -lx], [2, 0, 1, o.hw, o.hd, lz], [3, 0, -1, o.hw, o.hd, -lz]]) { if (near < off) continue; const m = Math.max(1, Math.round(half / 3.5)), l = half / m;
        for (let i = 0; i < m; i++) { const u = -half + l * (2 * i + 1), ax = nx ? nx * off : u, az = nx ? u : nz * off, x = o.x + ax * c + az * s, z = o.z - ax * s + az * c; if (n > 230 || Math.hypot(x - RO.x, z - RO.z) > 60) continue; foot(W[k * 100 + i] || (W[k * 100 + i] = {}), x, z, Math.atan2(s, c) + (nx ? 0 : Math.PI / 2), .72, .15, l, .8, 3, RO.y + 1); } } };
    const R0 = 72, ends = new Map();
    function around() { if (props !== HUB.props) { props = HUB.props; grid = new Map(); for (const p of props || []) { if (!FOOT[p.t]) continue; const k = Math.floor(p.x / 40) * 10000 + Math.floor(p.z / 40); let L = grid.get(k); if (!L) grid.set(k, L = []); L.push(p); } }
      n = 0; const kx = Math.floor(RO.x / 40), kz = Math.floor(RO.z / 40), seen = new Set();
      for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const k = (kx + a) * 10000 + kz + b;
        for (const o of HUB.grid && HUB.grid.get(k) || []) { if (seen.has(o) || o.rh !== undefined && o.rh < 1.3 || o.y0 != null && !bFloor(o, o.y0)) continue; seen.add(o); walls(o); }
        for (const p of grid.get(k) || []) { if (p.dead || p.hid || Math.hypot(p.x - RO.x, p.z - RO.z) > R0 || n > 400) continue; const f = FOOT[p.t]; foot(p, p.x, p.z, p.ry || 0, f[2], f[0], f[0], f[1], 2, p.y ?? RO.y); } }
      const gx = Math.floor(RO.x / 64), gz = Math.floor(RO.z / 64);
      const other = (x, z, r) => { const c = cityAt(x, z), f = fillAt(x, z); return !!(c && c.road !== r && c.d < c.road.w / 2 + .5 || f && f.r !== r && f.d < f.r.w / 2 + .5); };   // where a side street opens there is no kerb
      const strip = (id, x0, z0, x1, z1, w, road) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < .5 || L > 40) return; const h = Math.atan2(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (Math.hypot(mx - RO.x, mz - RO.z) > R0 || JUNC.some(J => Math.hypot(J.x - mx, J.z - mz) < J.r + 3)) return; for (const s of [-1, 1]) { const key = id + s; let o = ends.get(key); if (!o) { ends.set(key, o = {}); o.no = [-.45, 0, .45].some(k => other(mx + tz * s * w / 2 + tx * L * k, mz - tx * s * w / 2 + tz * L * k, road)); } if (o.no) continue; if (n < 500) foot(o, mx + tz * s * w / 2, mz - tx * s * w / 2, h, .5, .08, L / 2, .4, 1, RO.y); } };
      if (ends.size > 4000) ends.clear();
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = (gx + a) * 100000 + gz + b, L = CITY_G.get(k) || []; for (let j = 0; j < L.length; j += 2) { const S = CITY_S[L[j]], p = S.pts[L[j + 1]], e = S.pts[L[j + 1] + 1]; if (e && S.r.cls !== 'ped' && !S.r.ab) strip(L[j] + '.' + L[j + 1] + '.', p.x, p.z, e.x, e.z, S.r.w, S.r); }
        for (const r of FILL_G && FILL_G.get(k) || []) { if (seen.has(r)) continue; seen.add(r); for (let t = 0; t < r.L - 1; t += 10) { const e = Math.min(r.L, t + 10); if ((r.cross || []).some(c => Math.abs(c[0] - (t + e) / 2) < 9)) continue; strip('f' + r.x0.toFixed() + '.' + r.z0.toFixed() + '.' + t + '.', r.x0 + r.ux * t, r.z0 + r.uz * t, r.x0 + r.ux * e, r.z0 + r.uz * e, r.w, r); } } }
      still = n; }
    /* moving things, each picture */
    const under = (x, y, z, h, w, l, m, k, hx = 0) => put(x, z, h, k, w, l, m, 0, y - hx, y - hx, y + hx, y + hx);
    function dark() { const city = state === 'roam' && RO.on && HUB.grp && HUB.grp.visible, race = !city && ['countdown', 'race', 'finished'].includes(state) && !!pl; im.visible = !!(city || race) && !(typeof SP_S !== 'undefined' && SP_S.on); if (!im.visible) return; if (im.parent !== scene) scene.add(im);
      if (city) { if (Math.hypot(RO.x - cx, RO.z - cz) > 10 || props !== HUB.props) { cx = RO.x; cz = RO.z; around(); } n = still; if (Math.abs(RO.y - groundAt(RO.x, RO.z, RO.y + 1)) < .35 && (pl.boatK || 0) < .5 && (!RO.foot || RO.foot === 'car') && !RO.wk) { const s = Math.sin(RO.h) * 2.5, c = Math.cos(RO.h) * 2.5; under(RO.x, RO.y, RO.z, RO.h, .75, 1.75, .75, .85, (groundAt(RO.x + s, RO.z + c, RO.y + 1) - groundAt(RO.x - s, RO.z - c, RO.y + 1)) / 2); }
        for (const c of HUB.cars) { if (c.dead > 0 || c.x == null || Math.abs(c.x - RO.x) > 70 || Math.abs(c.z - RO.z) > 70 || n > 560) continue; const e = c.neT > NE.t - .1; under(c.x + (e ? c.neX : 0), c.y || 0, c.z + (e ? c.neZ : 0), Math.atan2(c.hdx ?? c.CVhx ?? 0, c.hdz ?? c.CVhz ?? 1), .65, 1.6, .65, .8, 2.2 * Math.sin(-(c.fsk ? c.fpt : 0))); }
        for (const p of HUB.peds || []) if (n < N && p._x === p._x && Math.abs(p._x - RO.x) < 45 && Math.abs(p._z - RO.z) < 45) under(p._x, p.y, p._z, 0, .15, .15, .55, p.jy > 0 ? .25 : .7); }
      else { n = 0; cx = 1e9; for (const s of ships) { if (!s.mesh.visible || s.air || s.dead > 0 || (s.boatK || 0) > .5 || Math.abs(tdd(s.dist, pl.dist)) > 90) continue; const F = frameAt(TD, s.dist, fr); V3.copy(F.p).addScaledVector(F.r, s.x); const h = Math.atan2(F.t.x, F.t.z), a = F.r.y, b = F.t.y; put(V3.x, V3.z, h, .8, 1, 2, .8, 0, V3.y - 1.8 * a - 2.8 * b, V3.y + 1.8 * a - 2.8 * b, V3.y - 1.8 * a + 2.8 * b, V3.y + 1.8 * a + 2.8 * b); } }
      g.instanceCount = n; NE.dots = n; aP.needsUpdate = aS.needsUpdate = aH.needsUpdate = true; }
    NE.draw = dark;   // the game's own soft blobs under cars and things go: these spots do their work, and theirs were cut in half by every junction
    composer.render = (f => function () { const t0 = performance.now(); try { dark(); if (im.visible) for (const o of [SHB.im, ART6.p]) if (o && o.isInstancedMesh) o.visible = false; } catch (e) { NE.err(e); im.visible = false; } NE.ms += performance.now() - t0; return f.apply(this, arguments); })(composer.render);
    }

  NE.err = e => { if (!NE.e1) { NE.e1 = 1; console.error('film near', e); } };
  hubTrafficStep = (f => function (dt) { NE.t += dt; NE.n++; return f.apply(this, arguments); })(hubTrafficStep);
}
/* DRY AND CLEAN (owner, 28 Dec: "enough with the wet roads", "dark muddy cars"): takes back what 60-ladder.js lays over the road, the walls and the picture. Its houses, dark corners and glow stay */
if (FILM.ladder && FILM.ladder.step > 0 && FILM.pass >= 1) { const C = THREE.ShaderChunk, need = (s, a, b) => { if (!s.includes(a)) throw Error('near: 60-ladder.js has changed: ' + a.slice(0, 50)); return s.replace(a, () => b); };
  let s = C.normal_fragment_maps; const a = s.indexOf('  vec2 w=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz; float dry'), b = s.indexOf('#else', a); if (a < 0 || b < 0) throw Error('near: the ladder\'s road has changed');
  s = s.slice(0, a) + s.slice(b);   // slabs, oil and brown dust on the road
  s = need(s, 'pale*=.25; dirt*=.6;', 'pale=dirt=0.;'); C.normal_fragment_maps = need(s, 'diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l)', 'pale*=.4; dirt*=.18; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l)');   // streaks down the walls: a hint
  const m = FX.material; m.fragmentShader = need(m.fragmentShader, 'if(uLadF>.5){', 'if(uLadF>9.){'); m.needsUpdate = true;   // a second film curve on top of BASE's: darker shadows, yellow lights
  /* depth is read in the middle of a point: read on the edge between two it drew fine lines and a grey veil over every road */
  const L = composer.passes.find(p => p.half), F = composer.passes.find(p => p.mix && p.down); if (!L || !F) throw Error('near: the dark corners of 60-ladder.js have moved');
  L.half.fragmentShader = need(need(need(L.half.fragmentShader, 'if(uStep>3.5){', 'if(uStep>9.){'), 'vec3 P(vec2 uv){', 'vec3 P(vec2 uv){uv=(floor(uv/px*2.+.01)+.5)*px*.5;'), '-.08)', '-.12)');   // no low dust, no rays: they lay a beige veil over the street
  F.mix.fragmentShader = need(need(F.mix.fragmentShader, 'mix(.25,1.,h.r)', FILM.pass < 5 ? '1.' : 'mix(.42,1.,h.r)'), 'vec3(.004,.004,.012)*(1.-h.r)', FILM.pass < 5 ? 'vec3(0.)' : 'vec3(.010,.016,.034)*(1.-h.r)').replace('if(uStep>3.5)', 'if(uStep>9.)'); L.half.needsUpdate = F.mix.needsUpdate = true;
  let puff = 0; composer.render = (f => function () { if (!puff) scene.traverse(o => { if (o.name === 'ladder' && o.isInstancedMesh && o.material.uniforms && o.material.uniforms.c) { o.count = 0; puff = 1; } }); return f.apply(this, arguments); })(composer.render);   // brown puffs behind the wheels of a car on clean asphalt
}
/* the game draws every car a second time, pressed flat, as its shadow. Where the real sun shadow works that is a double: grey stubs beside the blue shadow, and dozens of drawings a picture */
{ let L = [], n = 0, off = false; composer.render = (f => function () { const now = RO.shadowOn && moonL.castShadow && state === 'roam' && !(typeof SP_S !== 'undefined' && SP_S.on);
  if (now || off) { if (n++ % 30 === 0 || now !== off) { L = [...ART8.ims]; for (const s of ART8.cars) if (s.mesh) s.mesh.traverse(o => { if (o.userData.a8s) L.push(o); }); } for (const o of L) o.visible = !now; off = now; } return f.apply(this, arguments); })(composer.render); }
