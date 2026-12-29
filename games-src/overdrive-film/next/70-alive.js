/* ALIVE: drivers with a character and a street that reacts to me. Free ride only: with a mission, a sprint or a race running everything is as before. `?alive=0` = without this file.
   Four characters from the car's own number: calm (long gap, slow bends, blinks early), hurried (close behind, quick, blinks late), careful (slow, blinks in time),
   show-off (tune as a horn). All of them keep their lane and blink the right side (owner, 29 Dec: "npc drivers drive like drunk"). The game's own rules for right of way, queues and gaps stay in force: a character only asks for a speed, the rules may always lower it. */
if (new URLSearchParams(location.search).get('alive') !== '0') {
  const AL = FILM.alive = { t: 0, who: ['calm', 'hurried', 'lost', 'show-off'], log: [], horns: [], ms: 0, n: 0, only: null }, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let seed = 4711; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rng = (a, b) => a + (b - a) * rnd();
  const free = () => state === 'roam' && RO.on && !RO.ch && !(RO.sp && !RO.sp.done) && !!HUB.cars && !!HUB.nodes;
  const who = c => c.alW ?? (c.alW = (h => h < .32 ? 0 : h < .58 ? 1 : h < .78 ? 2 : 3)(CV_h(c.k, c.j, 11)));
  const gone = c => c.dead > 0 || c.pk || c.tr;

  /* ---------- drivers ---------- */
  const PACE = [.86, 1.28, .82, 1], BEND = [6.5, 0, 5.2, 0], GAP = [1.5, 0, 1, .3];
  /* side of the next turn: -1, 1 or 0 straight on, null not known yet; same sum as the game's own */
  const turn = c => { const N = HUB.nodes, B = N[c.b], n = c.CVr && c.route && c.route.length ? c.route[0] : c.nxa === c.a && c.nxb === c.b ? c.nxp : null, C = n == null ? null : N[n]; if (!B || !C) return null;
    const l = Math.hypot(C.x - B.x, C.z - B.z) || 1, s = ((C.x - B.x) * c.CVhz - (C.z - B.z) * c.CVhx) / l; return Math.abs(s) > .4 ? Math.sign(s) : 0; };
  /* somebody is about to cross my way: seen .4, .8 and 1.2 s ahead. Of two who see each other the one with the higher number waits, 3 s at most, so nobody waits for ever */
  const cross = c => { const G = CV.G, kx = Math.floor(c.x / 16), kz = Math.floor(c.z / 16), hx = c.hdx ?? c.CVhx, hz = c.hdz ?? c.CVhz, id = c.k * 99 + c.j, me = Math.max(4, c.cv || 0); if (!G) return false;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of G.get((kx + a) * 100000 + kz + b) || []) { if (o === c || gone(o) || Math.abs((o.y || 0) - (c.y || 0)) > 3) continue; const ox = o.hdx ?? o.CVhx, oz = o.hdz ?? o.CVhz; if (ox * hx + oz * hz > .8) continue; const rx = o.x - c.x, rz = o.z - c.z, al = rx * hx + rz * hz; if (al < 1 || Math.hypot(rx, rz) < 6) continue;   /* so near already: drive on and clear the place */
      const back = -rx * ox - rz * oz; if (back > 1 && o.k * 99 + o.j > id && !(o.alY > 3)) continue;
      for (const t of [.4, .8, 1.2]) { const qx = rx + (ox * o.cv - hx * me) * t, qz = rz + (oz * o.cv - hz * me) * t; if (Math.abs(qx * hx + qz * hz) < 5.2 && Math.abs(qx * hz - qz * hx) < 2.6) return true; } } return false; };
  /* a crossing belongs to whoever is in it: the next one stops at its edge until it is free, KEEP seconds at most. A crossing is a node with three ways or more; who already stands in it drives on */
  const BOX = AL.box = 11, KEEP = 8, taken = (c, B) => { const G = CV.G; if (!G || B.nb.length < 3) return false; const kx = Math.floor(B.x / 16), kz = Math.floor(B.z / 16); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of G.get((kx + a) * 100000 + kz + b) || []) { if (o === c || gone(o) || o.a === c.a && o.b === c.b || Math.abs((o.y || 0) - (c.y || 0)) > 3) continue; const x = o.x - B.x, z = o.z - B.z, d = Math.hypot(x, z); if (d > BOX) continue; const ox = o.hdx ?? o.CVhx, oz = o.hdz ?? o.CVhz; if (d > 6 && x * ox + z * oz > 0 && (o.cv || 0) > 2) continue; /* on his way out */ if (d > BOX - 1.5 && o.alKs) continue; /* he waits at his own edge */ return true; } return false; };
  function drive(dt) { const N = HUB.nodes;
    for (const c of HUB.cars) { c.alV0 = null; if (gone(c) || !c.CVn || c.CVhx == null) continue; const A = N[c.a], B = N[c.b]; if (!A || !B || A.ab) continue;
      const w = who(c), L = Math.hypot(B.x - A.x, B.z - A.z) || 1, now = c.cv || 0; c.alRem = L * (1 - (c.t || 0)); /* he knows his way 45 m before the corner, so the lamp can tell it in time */ if (c.alRem < 45 && !c.CVr) HT_peek(c, N); const side = turn(c);
      if (c.alE !== c.b) { c.alE = c.b; if (c.alT) { c.alLs = c.alT; c.alL = 5; } c.alT = 0; } if (side != null) c.alT = side; c.alL = Math.max(0, (c.alL || 0) - dt); c.alTn = c.alL > 0 && L - c.alRem < 12;
      const box = c.alRem < 28 || c.CVin; let v = c.v * (box ? Math.min(1, PACE[w]) : PACE[w]);   /* at a crossing nobody is faster than before */
      if (BEND[w] && (side || c.alTn)) v = Math.min(v, Math.sqrt(BEND[w] ** 2 + 4.4 * (c.alTn ? 0 : Math.max(0, c.alRem - 6))));
      const o = c.CVl; if (GAP[w] && o && !(o.dead > 0)) { const al = (o.x - c.x) * c.CVhx + (o.z - c.z) * c.CVhz, lv = o.cv || 0; if (al > 0) v = Math.min(v, Math.max(lv * .85, lv + Math.sqrt(8 * Math.max(0, al - 8.5)) - GAP[w] * 2.2 * Math.min(1, now / 6)), Math.max(lv * .85, (al - 8.5) / GAP[w] + 1.5)); }
      if (c.alCut > AL.t && w !== 1) v = Math.min(v, now * .6);
      if (box && !(c.alY > 3) && cross(c)) { c.alY = (c.alY || 0) + dt; c.alYs = 1; } else { c.alYs = 0; c.alY = c.alY > 3 && c.alY < 7 ? c.alY + dt : 0; }
      c.alKs = 0; if (c.alRem > BOX - 1.5 && c.alRem < BOX + 2 + now * now / 14 && !(c.alK > KEEP) && taken(c, B)) { c.alK = (c.alK || 0) + dt; c.alYs = c.alKs = 1; } else if (c.alRem > 30 || c.alK > 0 && c.alK <= KEEP && !c.alKs && c.alRem < BOX - 1.5) c.alK = 0;
      /* two that have stood in one place for 3 s and that I do not see: one of them goes somewhere else */ c.alSt = now < .3 ? (c.alSt || 0) + dt : 0; if (c.alSt > 3 && !c.route && !c.alYs && Math.hypot(c.x - RO.x, c.z - RO.z) > 60 && HUB.cars.some(o => o !== c && !gone(o) && Math.abs(o.x - c.x) < 4 && Math.abs(o.z - c.z) < 4 && Math.hypot(o.x - c.x, o.z - c.z) < 4 && Math.abs((o.y || 0) - (c.y || 0)) < 3)) { c.alSt = 1; const w0 = [c.a, c.b, c.t, c.x, c.z]; if (!HT_inView(c.x, c.y, c.z) && HT_place(c)) if (HT_inView(c.x, c.y, c.z)) [c.a, c.b, c.t, c.x, c.z] = w0; /* never out of nothing before my eyes */ else { c.alH0 = null; AL.moved = (AL.moved || 0) + 1; continue; } }
      if (c.alYs) c.cv = Math.max(0, now - 10 * dt);
      c.alV0 = c.v; c.v = c.alV = c.alYs ? Math.min(c.v, .01) : Math.max(Math.min(c.v, 1.5), v); } }
  function rest() { for (const c of HUB.cars) if (c.alV0 != null) { if (c.v === c.alV) c.v = c.alV0; c.alV0 = null; } }

  /* blinkers: the game's own yellow blocks, filled here so that each character has its own moment */
  const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
  const SOON = [45, 22, 40, 30], blinks = c => c.alTn && c.alLs ? c.alLs /* first out of this corner, then the lamp for the next */ : c.alT && (c.alRem ?? 99) < SOON[who(c)] ? c.alT : c.CViT > 0 ? c.CVi : 0;
  /* nobody turns on the spot: a car turns only as far as it rolls (a circle of 5.5 m, 3.6 m to turn round). The game turns it at once where a corner has no curve */
  const SX = new THREE.Vector3(), SU = new THREE.Vector3(), SF = new THREE.Vector3();
  CR_susp = (f => function (c, dx, dz, dt, im, M) { if (c.pk || c.tr || c.dead > 0) { c.alH0 = null; return f.apply(this, arguments); } const h = Math.atan2(dx, dz), ds = c.alH0 == null ? 99 : Math.hypot(c.x - c.alX, c.z - c.alZ); c.alX = c.x; c.alZ = c.z; if (ds > 8) { c.alH0 = h; return f.apply(this, arguments); }
    const e = angDiff(h, c.alH0), n = c.alH0 += clamp(e, -ds / (Math.abs(e) > 1.7 ? 3.6 : 5.5), ds / (Math.abs(e) > 1.7 ? 3.6 : 5.5)); if (Math.abs(angDiff(h, n)) < .01) return f.apply(this, arguments);
    const x = Math.sin(n), z = Math.cos(n); c.hdx = x; c.hdz = z; M.makeBasis(SX.set(z, 0, -x), SU.set(0, 1, 0), SF.set(x, 0, z)).setPosition(c.x, c.y, c.z); return f.call(this, c, x, z, dt, im, M); })(CR_susp);
  AL.blinkOf = blinks;
  /* 80-near.js moves the body of a darting car to the side: its lamps go with it */
  const aside = c => FILM.near && c.neT > FILM.near.t - .1 ? [c.neX || 0, c.neZ || 0] : [0, 0];
  function blink(im, dt) { let n = 0; const on = (CV.t * 3 | 0) % 2 === 0, slow = (CV.t * 2.2 | 0) % 2;
    for (const c of HUB.cars) { if (c.CViT > 0) c.CViT -= dt; if (!on || !c.CVn || gone(c) || n >= 158) continue; const s = blinks(c); if (!s) continue; const o = aside(c);
      for (const f of [2.7, -2.7]) { M4.makeTranslation(c.x + o[0] + c.CVhz * s * 1.55 + c.CVhx * f, c.y + 1.1, c.z + o[1] - c.CVhx * s * 1.55 + c.CVhz * f); im.setMatrixAt(n++, M4); } }
    if (L3_ON && slow) for (const c of HUB.cars) { if (!c.pk || c.dead > 0 || (c.j * 5 + c.k) % 3 || n >= 156 || Math.abs(c.x - RO.x) > 150 || Math.abs(c.z - RO.z) > 150) continue; const A = HUB.nodes[c.a], B = HUB.nodes[c.b]; if (!A || !B) continue; const L = Math.hypot(B.x - A.x, B.z - A.z) || 1, hx = (B.x - A.x) / L, hz = (B.z - A.z) / L;
      for (const s of [1, -1]) for (const f of [2.6, -2.6]) { M4.makeTranslation(c.x + hz * s * 1.1 + hx * f, (c.y || 0) + 1.1, c.z - hx * s * 1.1 + hz * f); im.setMatrixAt(n++, M4); } }
    im.count = n; im.instanceMatrix.needsUpdate = true; }

  /* brake lamps that grow with the distance, and the headlamp flash that goes with a horn: one draw call */
  const LN = 240, lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), LN), RED = new THREE.Color(3.4, .12, .06), WHITE = new THREE.Color(4, 3.8, 3); lamps.name = 'alive_lamps'; lamps.frustumCulled = false; lamps.count = 0; lamps.setColorAt(0, RED);
  function lampStep(dt) { let n = 0; for (const c of HUB.cars) { const v = c.cv || 0, a = dt > 0 ? ((c.alP ?? v) - v) / dt : 0; c.alP = v; if (gone(c) || !c.CVn) { c.alB = 0; continue; } c.alB = a > 1.1 || v < .3 ? .4 : Math.max(0, (c.alB || 0) - dt);
      const fl = c.alF > AL.t && ((c.alF - AL.t) * 7 | 0) % 2 === 0; if (!(c.alB > 0) && !fl || n > LN - 4) continue; const hx = c.hdx || c.CVhx, hz = c.hdz || c.CVhz, k = clamp((Math.hypot(c.x - camera.position.x, c.z - camera.position.z) - 30) / 55, 0, 2.6); QQ.setFromAxisAngle(UP, Math.atan2(hx, hz));
      const o = aside(c), put = (f, s, col) => { M4.compose(P3.set(c.x + o[0] + hx * f + hz * s, (c.y || 0) + 1.02, c.z + o[1] + hz * f - hx * s), QQ, S3.set(.42 + .3 * k, .2 + .26 * k, .14)); lamps.setMatrixAt(n, M4); lamps.setColorAt(n++, col); };
      if (c.alB > 0) { put(-2.72, .72, RED); put(-2.72, -.72, RED); } if (fl) { put(2.72, .72, WHITE); put(2.72, -.72, WHITE); } }
    lamps.count = n; lamps.instanceMatrix.needsUpdate = true; lamps.instanceColor.needsUpdate = true; }

  /* a horn when I cut in, or when I stand in the way of somebody in a hurry */
  function horn(c, why) { const w = who(c), d = Math.hypot(c.x - RO.x, c.z - RO.z), A = AU, a = A.a; c.alH = AL.t + 7; c.alF = AL.t + [.3, .9, .3, .6][w]; AL.horns.push([+AL.t.toFixed(1), AL.who[w], why]); if (!a || d > 45) return; const t = a.currentTime + .05, F = A.fx, g = .11 * (1 - d / 55);
    if (w === 0) A.osc(t, 'square', 392, .16, g * .7, F); else if (w === 1) for (const q of [440, 554]) { A.osc(t, 'square', q, .7, g, F); A.osc(t + .85, 'square', q, .3, g, F); }
    else if (w === 2) { A.osc(t + .5, 'square', 330, .1, g * .6, F); A.osc(t + .75, 'square', 330, .1, g * .6, F); } else [523, 659, 784, 659, 1047].forEach((q, i) => A.osc(t + i * .11, 'square', q, .1, g * .8, F)); }
  function cutIn(dt) { const fx = Math.sin(RO.h), fz = Math.cos(RO.h); if (RO.foot && RO.foot !== 'car') return;
    for (const c of HUB.cars) { if (gone(c) || !c.CVn || Math.abs(c.x - RO.x) > 24 || Math.abs(c.z - RO.z) > 24) { c.alIn = 0; c.alWt = 0; continue; } const rx = RO.x - c.x, rz = RO.z - c.z, al = rx * c.CVhx + rz * c.CVhz, lat = Math.abs(rx * c.CVhz - rz * c.CVhx), same = fx * c.CVhx + fz * c.CVhz > .5, was = c.alIn; c.alIn = al > 2 && al < 17 && lat < 1.8 ? 1 : 0;
      if (lat > 2 && lat < 7 && al > -8 && al < 20) c.alSd = AL.t; if (same && c.alIn && !was && AL.t - (c.alSd ?? -9) < 1 && (c.cv || 0) > 1 && !(c.alH > AL.t)) { c.alCut = AL.t + 1.3; horn(c, 'cut in'); }
      c.alWt = who(c) === 1 && c.alIn && Math.abs(RO.v) < 3 && !c.RDy ? (c.alWt || 0) + dt : 0; if (c.alWt > 2.5 && !(c.alH > AL.t)) horn(c, 'in the way'); } }

  /* ---------- the street reacts ---------- one brick, placed many times: one draw call for everything */
  const BN = 170, brick = mergeGeometries([new THREE.BoxGeometry(1, 1, 1), ...[-.25, .25].flatMap(x => [-.25, .25].map(z => new THREE.CylinderGeometry(.13, .13, .16, 8).translate(x, .57, z)))]);
  const bricks = new THREE.InstancedMesh(brick, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35 }), BN); bricks.name = 'alive_bricks'; bricks.frustumCulled = false; bricks.count = 0; bricks.setColorAt(0, RED); let bn = 0;
  const K = Object.fromEntries(Object.entries({ grey: '#8f97a6', dark: '#4a4f5c', beak: '#f0962a', bin: '#2f8f4e', lid: '#23683a', red: '#d8342a', cream: '#fff4dc', wood: '#b0713a', blue: '#4fa9e8', pale: '#cdeaff', deep: '#2b5f96', yell: '#ffc928', orange: '#f27a1f' }).map(([k, v]) => [k, new THREE.Color(v)]));
  const BP = new THREE.Vector3(), BQ = new THREE.Quaternion();                                     /* where the thing stands */
  const at = (p, sc = 1) => { BP.set(p.x, p.y, p.z); BQ.setFromAxisAngle(UP, p.h); BP.sc = sc; };
  const put = (x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0) => { if (bn >= BN) return; Q2.setFromEuler(E3.set(rx, ry, rz)); M4.compose(P3.set(x, y, z).multiplyScalar(BP.sc).applyQuaternion(BQ).add(BP), QQ.multiplyQuaternions(BQ, Q2), S3.set(w, h, d).multiplyScalar(BP.sc)); bricks.setMatrixAt(bn, M4); bricks.setColorAt(bn++, col); };
  /* a thing's own axes: +z along the road the way I drive, +x to the left of it; o = -1 or 1, away from the road */
  const sound = (n, d) => { const a = AU.a; if (!a) return; const t = a.currentTime, g = .3 * clamp(1 - d / 60, 0, 1), F = AU.fx; if (n === 'pigeons') for (let i = 0; i < 9; i++) AU.noise(t + i * .06 + rnd() * .03, .05, g * .5, 900 + rnd() * 700, F, 'bandpass'); else if (n === 'bin') { AU.noise(t + .3, .08, g, 1400, F, 'bandpass'); AU.osc(t + .3, 'triangle', 190, .16, g, F, 90); for (let i = 0; i < 4; i++) AU.noise(t + .4 + i * .07, .03, g * .6, 2600, F, 'bandpass'); } else if (n === 'puddle') AU.noise(t, .4, g * 1.3, 1100, F, 'bandpass'); else if (n === 'awning') for (let i = 0; i < 4; i++) AU.noise(t + i * .16, .1, g * .5, 420, F, 'bandpass'); };
  /* how far ahead a thing must start so that it is seen for 1.4 s before it leaves the picture at the side (a phone held upright sees little to the sides) */
  const lead = (t, lat, v) => t.kind === 'puddle' ? 4.5 : Math.max(14, Math.abs(lat) / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect * .9) - 10 + v * 1.4);
  const KIND = {
    pigeons: { off: 2, make: p => { p.b = Array.from({ length: 9 }, (_, i) => ({ x: rng(-1.3, 1.3), z: rng(-2.6, 2.6), r: rng(-3, 3), d: rng(0, .35), s: rng(3.2, 5.2), a: rng(-.5, .5), f: rng(0, 6), dk: i % 3 })); },
      draw(p) { for (const b of p.b) { const u = p.go ? Math.max(0, p.go - b.d) : 0; let x = b.x, y = .32, z = b.z, r = b.r, peck = 0, flap = 0; if (u) { x += p.o * u * b.s * .3; z += u * (4 + b.s) + b.a * u; y += u * b.s * (.9 + u * .35); r = p.o * .7 + b.a; flap = Math.sin(AL.t * 26 + b.f) * 1.05; if (u > 4) continue; } else peck = Math.max(0, Math.sin(AL.t * 2.3 + b.f) - .35) * .9;
        const c = Math.cos(r), s = Math.sin(r), q = (a, h, e, w, hh, d, col, rx, rz) => put(x + a * c + e * s, y + h, z - a * s + e * c, w, hh, d, col, rx, r, rz); q(0, 0, 0, .34, .34, .62, b.dk ? K.grey : K.cream, u ? -.35 : .1 + peck * .5, 0); q(0, .3 - peck * .3, .34 + peck * .1, .24, .26, .26, b.dk ? K.dark : K.grey, peck, 0);
        if (u) for (const o of [-1, 1]) q(o * .42, .14 + flap * .16, 0, .62, .08, .38, b.dk ? K.grey : K.cream, 0, o * flap * .7); else q(0, -.24, 0, .14, .16, .1, K.beak, 0, 0); } }, life: 4.5 },
    bin: { off: 1.7, make: p => { p.b = Array.from({ length: 8 }, (_, i) => ({ x: rng(-.5, .5), z: rng(1.4, 3.6), h: rng(.6, 1.3), d: rng(.42, .6), r: rng(-3, 3), c: [K.yell, K.red, K.cream, K.blue, K.orange][i % 5] })); },
      draw(p) { const u = p.go || 0, k = u ? Math.min(1, (u / .5) ** 2) : 0, bump = u > .5 ? Math.abs(Math.sin((u - .5) * 9)) * .16 * Math.exp(-(u - .5) * 3) : 0, a = k * 1.571 - bump, c = Math.cos(a), s = Math.sin(a), roll = u > .5 ? .5 * (1 - Math.exp(-(u - .5) * 2)) : 0, ax = p.o * roll;  /* tips over its front lower edge, then rolls a little to the houses */
        const q = (h, w, hh, col) => put(ax, .02 + h * c + .55 * s, roll + .55 * (1 - c) + h * s, w, hh, w, col, a); q(.3, 1.02, .56, K.bin); q(.85, 1.1, .5, K.lid); q(1.35, 1.14, .48, K.bin); if (k < .6) q(1.72, 1.24, .2, K.dark); else { const f = Math.min(1, (u - .38) / .6); put(ax + p.o * .6 * f, .1 + Math.sin(f * 3.14) * .9, 2 + 1.9 * f, 1.24, .2, 1.24, K.dark, f * 6.28, .4); }
        for (const b of p.b) { const f = clamp((u - b.d) / .55, 0, 1); if (f) put(ax + b.x * (1 + f), .16 + Math.sin(f * 3.14) * b.h, 1.6 + b.z * f, .34, .28, .34, b.c, f * b.r * 2, b.r, 0); } }, life: 9 },
    awning: { off: 2.7, make: () => {},
      draw(p) { const u = p.go || 0, o = p.o, sw = u ? Math.sin(u * 7.5) * Math.exp(-u * .75) : Math.sin(AL.t * 1.3) * .03; for (const z of [-1.7, 1.7]) { put(o * .1, 1.2, z, .16, 2.4, .16, K.cream); put(o * 1.5, 1.4, z, .16, 2.8, .16, K.cream); }
        put(o * .8, .45, 0, 1, .9, 3, K.wood); put(o * .8, .95, 0, 1.2, .14, 3.3, K.cream); [[-1, K.orange], [0, K.bin], [1, K.red]].forEach(([z, c]) => put(o * .75, 1.16, z, .7, .3, .8, c));
        for (let i = 0; i < 7; i++) { const l = u ? Math.sin(u * 7.5 - i * .55) * Math.exp(-u * .75) * Math.min(1, u * 5) : sw, a = -.24 + l * .55, z = (i - 3) * .54, c = i % 2 ? K.cream : K.red; put(o * (1.55 - 1.05 * Math.cos(a)), 2.85 + 1.05 * Math.sin(a), z, 2.1, .12, .52, c, 0, 0, -o * a); put(o * (1.55 - 2.1 * Math.cos(a)), 2.66 + 2.1 * Math.sin(a), z, .1, .42, .5, c, 0, 0, o * l * 1.1); } }, life: 6 },
    puddle: { off: 0, make: p => { p.b = Array.from({ length: 30 }, (_, i) => ({ s: i % 2 ? 1 : -1, v: rng(2.5, 6.5), u: rng(3, 5), z: rng(-1, 1.6), f: rng(.75, 1.05), d: rng(0, .3), k: rng(.13, .24), c: i % 3 ? K.pale : K.blue })); },
      draw(p) { [[0, 0, 2, 2.4], [.5, 1.6, 1.5, 1.4], [-.4, -1.7, 1.6, 1.5], [-1.1, .3, .7, 1.2]].forEach(([x, z, w, d], i) => put(x, -.06 + i * .004, z, w, .16, d, i % 2 ? K.blue : K.deep)); if (p.go) for (const b of p.b) { const u = p.go - b.d, y = b.u * u - 9 * u * u; if (u > 0 && y > -.1) put((p.wx || 0) + b.s * (.9 + b.v * u), .12 + y, (p.wz || 0) + b.z + u * p.v * b.f, b.k, b.k, b.k, b.c, u * 9, u * 7); } }, life: 3 } };
  const WAIT = [4.6, 6.4], things = []; let last = '', since = 2, gap = 3, pick = null, tried = 0; const crew = new Map();
  AL.things = things; AL.crew = crew;
  const choose = () => { const L = AL.only || ['people', 'pigeons', 'bin', 'puddle', 'awning'], o = L.filter(k => k !== last && k !== pick); pick = (o.length ? o : L)[rnd() * (o.length || L.length) | 0]; };
  const heard = k => { AL.log.push([+AL.t.toFixed(1), k]); last = k; since = 0; gap = rng(WAIT[0], WAIT[1]); choose(); };
  /* the road at a place: main streets and the small streets between them; null = none, motorway or pedestrians only */
  function road(x, z) { const q = cityAt(x, z); if (q && q.d < 12 && q.road.cls !== 'ped' && !q.road.ab) return { x: q.p.x, z: q.p.z, tx: q.p.tx, tz: q.p.tz, w: q.road.w }; const f = fillAt(x, z); if (!f || f.d > f.r.w / 2 + 8) return null; const r = f.r, t = clamp((x - r.x0) * r.ux + (z - r.z0) * r.uz, 0, r.L); return (r.cross || []).some(c => Math.abs(c[0] - t) < 15) ? null : { x: r.x0 + r.ux * t, z: r.z0 + r.uz * t, tx: r.ux, tz: r.uz, w: r.w }; }
  const onRoad = (x, z) => { const q = cityAt(x, z); if (q && q.d < q.road.w / 2 + .6) return true; const f = fillAt(x, z); return !!f && f.d < f.r.w / 2 + .6; };
  /* a place beside my road, far enough to be small when it appears */
  function stage(kind) { const v = Math.abs(RO.v), fx = Math.sin(RO.h), fz = Math.cos(RO.h), D = clamp(v * 3.2 + 12, 58, 115) + rng(-6, 6), p = RO.onAB ? null : road(RO.x + fx * D, RO.z + fz * D); if (!p) return (AL.noRoad = (AL.noRoad || 0) + 1, false); const s = Math.sign(p.tx * fx + p.tz * fz) || 1, tx = p.tx * s, tz = p.tz * s; if (tx * fx + tz * fz < .85) return false;
    const W = p.w / 2, me = (RO.x - p.x) * tz - (RO.z - p.z) * tx, h = Math.atan2(tx, tz), wet = kind === 'puddle'; if (Math.abs(me) > W + 1) return false;
    if (!wet) for (const J of JUNC) if (Math.hypot(J.x - p.x, J.z - p.z) < J.r + 9) return false;
    const sides = wet ? [0] : me < 0 ? [-1, 1] : [1, -1]; if (kind === 'pigeons') sides.push(sides[0] * 2);   /* 2 = no room on the pavement: at the edge of the road, they are gone before I am there */
    for (const q of sides) { const o = Math.sign(q), edge = Math.abs(q) === 2, lat = wet ? me : edge ? o * (W - 1) : o * (W + KIND[kind].off), x = p.x + tz * lat, z = p.z - tx * lat; if (!wet && !edge && (Math.abs(lat - me) > 17 || onRoad(x + tz * o, z - tx * o))) continue; const y = groundAt(x, z, RO.y + 3); if (!(Math.abs(y - RO.y) < 4)) continue;
      if (!wet && !edge && [[0, 0], [o * 1.6, 0], [o * .8, 2], [o * .8, -2]].some(([a, b]) => roamHit(x + tz * a + tx * b, z - tx * a + tz * b, .5, y + .2))) continue;
      const t = { kind, x, z, y, h, tx, tz, o: o || 1, born: AL.t, go: 0, v }; KIND[kind].make(t); things.push(t); return true; } return false; }
  /* people on the pavement ahead: up to five heads turn */
  function people() { const P = HUB.peds; if (!P || Math.abs(RO.v) < 8) return false; const fx = Math.sin(RO.h), fz = Math.cos(RO.h), L = []; for (const p of P) { if (p.cw || p.ofS || p.rdX || p.jy > 0 || p._x !== p._x || crew.has(p)) continue; const rx = p._x - RO.x, rz = p._z - RO.z, al = rx * fx + rz * fz, lat = rx * fz - rz * fx; if (al > 15 && al < 24 + Math.abs(RO.v) && Math.abs(lat) > 3.4 && Math.abs(lat) < 15 && Math.abs(p.y - RO.y) < 4) L.push([al, p, lat]); }
    if (!L.length) return false; L.sort((a, b) => a[0] - b[0]); for (const [, p, lat] of L.slice(0, 5)) { const s = Math.sign(lat), nx = fz * s, nz = -fx * s, ok = !roamHit(p._x + nx * 1.6, p._z + nz * 1.6, .4, p.y + .3); crew.set(p, { t: -rng(0, .3), x: p._x, z: p._z, nx, nz, step: ok ? 1.15 : .25, end: 0 }); } return true; }
  function react(dt) { const v = Math.abs(RO.v), drv = free() && v > 6 && !RO.wk && (!RO.foot || RO.foot === 'car'); if (drv) { since += dt; if (!pick) choose();
      const wait = things.some(t => !t.go && AL.t - t.born < 9); if (!wait && since > gap - (pick === 'people' ? 0 : Math.min(4.5, 40 / v))) { tried -= dt; if (tried <= 0) { tried = .2; if (pick === 'people') { if (people()) heard('people'); else if (since > gap + .4) choose(); } else if (!stage(pick)) choose(); } } }
    for (let i = things.length; i--;) { const t = things[i], rx = t.x - RO.x, rz = t.z - RO.z, al = rx * t.tx + rz * t.tz, far = Math.hypot(rx, rz); if (t.go) t.go += dt; else if (drv && al > -2) { const lat = rx * t.tz - rz * t.tx; if (al < lead(t, lat, v) && (t.kind !== 'puddle' || Math.abs(lat) < 2.4)) { t.go = 1e-3; t.v = v; t.wx = -lat; t.wz = -al; sound(t.kind, far); heard(t.kind); } }
      if (t.go > KIND[t.kind].life && (al < -14 || far > 70) || !t.go && (al < -14 || far > 130 || Math.abs(rx * Math.cos(RO.h) - rz * Math.sin(RO.h)) > 22) || !free()) things.splice(i, 1); }
    bn = 0; for (const t of things) { at(t, (t.kind === 'pigeons' ? 1.35 : t.kind === 'bin' ? 1.25 : 1) * (still ? 1 : Math.min(1, .2 + (AL.t - t.born) * 2))); KIND[t.kind].draw(t); } bricks.count = bn; bricks.instanceMatrix.needsUpdate = true; bricks.instanceColor.needsUpdate = true; }

  /* a person who looks stands still and is not made to leap by the game's own rule; afterwards it eases back to its own way */
  pedStep = (f => function (dt) { for (const [p, r] of crew) { r.t += dt; const al = (r.x - RO.x) * Math.sin(RO.h) + (r.z - RO.z) * Math.cos(RO.h); if (!r.end && (r.t > 7 || r.t > 1.4 && al < -5 || !free())) r.end = r.t; if (r.end && r.t > r.end + 1.2) { crew.delete(p); continue; } if (!r.end) { p.jy = 1e-9; p.jv = p.kx = p.kz = p.spin = 0; } } const o = f.apply(this, arguments); for (const [p, r] of crew) if (!r.end && p.jy <= 1e-6) p.jy = 0; return o; })(pedStep);
  L3_pose = (f => function (p, i, x, z, h, S2, air, S, d, sp, dt) { const r = crew.get(p); if (!r || air) return f.apply(this, arguments); const u = Math.max(0, r.t), k = r.end ? 1 - clamp((r.t - r.end) / 1.2, 0, 1) : 1, e = k * k * (3 - 2 * k), b = u < .25 ? 0 : clamp((u - .25) / .4, 0, 1), st = r.step * b * (2 - b), X = r.x + r.nx * st, Z = r.z + r.nz * st; const l = p.l3k, y = p.y, g0 = groundY(x, z); x += (X - x) * e; z += (Z - z) * e; p._x = x; p._z = z; p.y += groundY(x, z) - g0; if (r.end) { const o = f.call(this, p, i, x, z, h, S2, air, S, d, sp, dt); p.y = y; return o; }
    p.l3k = 4; p.y += b > 0 && b < 1 && !still ? Math.sin(b * 3.14) * .28 : 0; const o = f.call(this, p, i, x, z, Math.atan2(RO.x - x, RO.z - z), S2, air, S, d, sp, dt * 3);
    if (o && b > 0) { const Q = HUB.pP, a = i % 2 ? -2.5 + Math.sin(AL.t * 9 + i) * .15 : -.9; for (const [s, P, H, q] of [[-1, Q.armL, Q.handL, i % 2 ? a : -.9], [1, Q.armR, Q.handR, a]]) for (const m of [P, H]) { _pA[0] = .86 * s; _pA[1] = 2.78; _pA[2] = 0; _pA[3] = q * Math.min(1, b * 1.5); _pA[4] = 0; _pA[5] = .12 * s; L3_part(m, i); } } p.l3k = l; p.y = y; return o; })(L3_pose);

  /* ---------- once per step ---------- */
  hubTrafficStep = (f => function (dt) { if (!HUB.cars || !HUB.nodes || !HUB.grp) return f.apply(this, arguments); if (lamps.parent !== HUB.grp) HUB.grp.add(lamps, bricks);
    if (!free()) { for (const c of HUB.cars) c.alS = 0; lamps.count = 0; if (things.length || bricks.count) react(dt); return f.apply(this, arguments); }
    const t0 = performance.now(); AL.t += dt; drive(dt); const im = CV.im, t1 = performance.now(); CV.im = null; let r; try { r = f.apply(this, arguments); } finally { CV.im = im; } const t2 = performance.now(); rest(); if (im) blink(im, dt); lampStep(dt); cutIn(dt); react(dt); AL.ms += t1 - t0 + performance.now() - t2; AL.n++; return r; })(hubTrafficStep);
}
