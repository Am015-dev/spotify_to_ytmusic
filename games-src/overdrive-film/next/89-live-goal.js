/* LIVE GOAL: where to go, seen and not read. Works on the way point that 89-live-city.js sets (FILM.city.goal). `?cityoff=start,balloon,coins,rival` = without that part
   START    the very first ride began with its back to the blue arch 45 m away: now 100 m before it, facing it (a saved place is kept)
   BALLOON  a tethered balloon in the yellow of the goal light stands over it, seen over the roofs from far (arrows and the plate with the pay: 91-city-way.js)
   COINS    a line of the game's own studs leads along the way   RIVAL  a driver waits at the kerb before the goal, starts when I come and races me to it; who is first there is said and paid */
if (FILM.city && FILM.city.goal) {
  const LC = FILM.city, G = LC.goal, off = (new URLSearchParams(location.search).get('cityoff') || '').split(','), use = k => !off.includes(k), LG = LC.lead = { err: null, st: {} };
  const bad = e => { if (!LG.err) { LG.err = String(e && e.stack || e); console.error('film 89-live-goal', e); } };
  const right = (q, d) => [q.x - Math.cos(q.h) * d, q.z + Math.sin(q.h) * d];   // d metres to the right of a way with heading h
  /* the way of the game starts at my own place and cuts corners: what stands on the road is measured from the middle of the road */
  const at = (V, s, d) => { const q = qvAt(V.P, V.C, s), c = cityAt(q.x, q.z), p = c && c.road && c.p && c.d < c.road.w / 2 + 2 ? { x: c.p.x, z: c.p.z, h: q.h } : q; return [...right(p, d), q.h]; };

  /* ---------- START ---------- */
  const FIRST = 100;
  if (use('start')) roamPost = (f => function (atMark) { const fresh = CID === 'fra' && !atMark && !RO.arrive && !MODE.back && !roamSave().pos, r = f.apply(this, arguments);
    if (fresh) try { const m = RO.marks.find(q => q.kind === 'otg' && q.ev.id === 'cl3'), p = m && rfSnap(m.x - Math.sin(m.h) * FIRST, m.z - Math.cos(m.h) * FIRST, 40);
      if (p) { const h = Math.abs(angDiff(p[2], m.h)) < 1.57 ? p[2] : p[2] + Math.PI, [x, z] = right({ x: p[0], z: p[1], h }, 2.4); if (!roamHit(x, z, 3)) { RO.x = x; RO.z = z; RO.h = RO.vh = h; RO.y = groundAt(x, z, groundY(x, z)); RO.spawn0 = [x, z, h]; camSnap = true; G.wait = 0; LG.st.start = Math.round(Math.hypot(m.x - x, m.z - z)); } } } catch (e) { bad(e); }
    return r; })(roamPost);
  /* every ride began turned round and 40 m further back than it was set, a saved place too: only the warm-up picture of that step stays */
  if (use('start')) R17_off = (f => function () { if (CID !== 'fra') return f.apply(this, arguments); const t = R17.turn, o = R17.off; R17.turn = false; R17.off = 1e-6; try { return f.apply(this, arguments); } finally { R17.turn = t; R17.off = o; } })(R17_off);

  /* ---------- BALLOON: striped skin, basket, rope; 34 m over the goal, so it clears trees and small houses ---------- */
  const UP = 34, COL = '#ffc400', skins = new Map(), balloon = col => { let g = skins.get(col); if (g) return g; const c = new THREE.Color(), w = new THREE.Color('#efe6d2'), b = new THREE.Color(col).multiplyScalar(.85), s = new THREE.SphereGeometry(8, 32, 20).toNonIndexed(), a = s.attributes.position, C = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i += 3) { const x = (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3, y = (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3, z = (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3; c.copy(y > 1.2 && y < 3.4 || Math.floor((Math.atan2(z, x) / Math.PI + 1) * 8) % 2 === 0 ? b : w); for (let k = 0; k < 3; k++) { C.set([c.r, c.g, c.b], (i + k) * 3); const Y = a.getY(i + k); if (Y < 0) { const q = 1 - .35 * (Y / 8) ** 2; a.setXYZ(i + k, a.getX(i + k) * q, Y * 1.35, a.getZ(i + k) * q); } } }
    s.setAttribute('color', new THREE.BufferAttribute(C, 3)); s.computeVertexNormals(); const L = [s, cbox(2.6, 1.7, 2.6, 0, -14.6, 0, '#6b4526'), cbox(2.9, .35, 2.9, 0, -13.7, 0, '#3d2817')]; for (const i of [-1, 1]) for (const k of [-1, 1]) L.push(ccyl(.05, .05, 4, i * 1.2, -11.8, k * 1.2, '#2a2520', 4)); L.push(ccyl(.07, .07, UP - 15.4, 0, -15.4 - (UP - 15.4) / 2, 0, '#2a2520', 4));
    const parts = L.map(q => { const n = q.index ? q.toNonIndexed() : q; for (const k in n.attributes) if (!/^(position|normal|color)$/.test(k)) n.deleteAttribute(k); return n; }); g = mergeG(parts); g.computeBoundingSphere(); skins.set(col, g); return g; };
  let sign = null; const flag = m => { if (!sign) { sign = new THREE.Mesh(balloon(COL), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 })); sign.name = 'lg_balloon'; sign.castShadow = true; } if (sign.parent !== HUB.grp) HUB.grp.add(sign); sign.visible = true; sign.material.emissive.set(COL).multiplyScalar(.45 * clamp(MOOD.lamps || 0, 0, 1)); /* lit from inside after dark */ sign.geometry = balloon(COL); const [x, z] = right(m, 17); sign.position.set(x, groundY(x, z) + UP, z);   /* beside the road: the column of light of 91-city-way.js stands in the middle */ };

  /* ---------- COINS: 14 of the game's studs, laid anew for every goal ---------- */
  const N = 14; let coins = null; const lay = V => { if (!coins || coins.grp !== RO.grp) { const src = RO.sim && RO.sim[0]; if (!src) return; const im = new THREE.InstancedMesh(src.geometry, src.material, N); im.frustumCulled = false; im.name = 'lg_coins'; RO.grp.add(im); RO.sim.push(im); coins = { grp: RO.grp, L: [] }; for (let i = 0; i < N; i++) { const s = { x: 0, y: -99, z: 0, v: 4, big: false, m: { position: V3(0, -99, 0), rotation: { z: 0 }, visible: false }, alive: false, t: 1e9, im, i, pull: false }; coins.L.push(s); RO.studs.push(s); } }
    const L = V.C[V.C.length - 1], a = 24, b = Math.min(L - 12, a + 11 * (N - 1)), n = Math.min(N, Math.floor((b - a) / 5.5)); LG.st.coins = Math.max(0, n);
    coins.L.forEach((s, i) => { if (i >= n) { s.alive = s.m.visible = false; s.t = 1e9; return; } const [x, z] = at(V, a + (b - a) * i / Math.max(1, n - 1), 4.3 + .8 * Math.sin(i * .8)); s.x = x; s.z = z; s.y = groundAt(x, z, groundY(x, z) + 1) + 1.4; s.m.position.set(s.x, s.y, s.z); s.alive = s.m.visible = true; s.pull = false; s.t = 0; }); };

  /* ---------- RIVAL ---------- */
  const WHO = ['OKAFOR', 'NAKAMURA', 'FERREIRA', 'MOREAU'], WAIT = 82; let R = null, turn = 0; LG.duel = () => use('rival') && (!!R && !R.done || !!G.m && G.m !== m0);   /* a new goal whose way is not known yet may still get one */
  const say1 = t => FILM.hud && FILM.hud.news ? FILM.hud.news(t, 3, 5000) : feed(t, 0, '#ffd12c');
  const put = (V, s) => { const [x, z, qh] = at(V, s, R.lane); R.y = groundAt(x, z, (R.y ?? groundY(x, z)) + 2); R.h = (R.h ?? qh) + angDiff(qh, R.h ?? qh) * R.ease; const g = R.g, f = 1.6, y1 = groundAt(x + Math.sin(R.h) * f, z + Math.cos(R.h) * f, R.y + 1), y0 = groundAt(x - Math.sin(R.h) * f, z - Math.cos(R.h) * f, R.y + 1); g.position.set(x, R.y, z); g.rotation.set(Math.atan2(y1 - y0, 2 * f), R.h + Math.PI, 0, 'YXZ'); const ud = g.userData; ud.m.position.y = self.TK_pY ? TK_pY(g, ud, false) : 1.6; for (const b of ud.ribbons || []) { b.scale.z = 6 + R.v / 8; b.material.uniforms.uT.value = T; } };
  const wait = m => { const V = QV.nav, L = V.C[V.C.length - 1]; if (R) { RO.grp.remove(R.g); OBJ_free(R.g); } R = null; if (L < WAIT - 10) return; const p = WHO[turn++ % WHO.length], g = shipMesh(vehOf(p) || teamOf(PD[p])); g.name = 'lg_rival'; RO.grp.add(g); R = { g, m, name: PD[p].full.split(' ')[0], V: { P: V.P.slice(), C: V.C.slice() }, L, s: L - WAIT, v: 0, lane: 7.3, ease: 1, on: 0, done: 0 }; g.add(tag(R.name)); put(R.V, R.s); if (L < WAIT + 60) say1(`Race ${R.name} to ${LC.aim(m)}`); };
  const tag = name => { const [c, g] = cv(256, 72); g.fillStyle = '#141413'; g.beginPath(); g.roundRect(4, 4, 248, 64, 16); g.fill(); g.fillStyle = '#fff'; g.font = 'italic 900 42px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 128, 39, 232); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false, sizeAttenuation: false })); q.scale.set(.085, .024, 1); q.center.set(.5, 0); q.position.y = 4.6; q.renderOrder = 8; return q; };
  const race = dt => { if (!R) return; const p = R.g.position, d = Math.hypot(p.x - RO.x, p.z - RO.z), me = Math.hypot(R.m.x - RO.x, R.m.z - RO.z), v = Math.abs(RO.v);
    if (!R.on) { if (v > 3 && d < 18 + v * 1.1) { R.on = 1; R.ease = Math.min(1, dt * 5); say1(`Beat ${R.name} to ${LC.aim(R.m)}!`); AU.sfx('go'); } return; }
    const left = R.L - R.s; if (!R.done && (me < 11 || left < 9)) { R.done = me < 11 ? 1 : 2; LG.st.duel = R.done; if (R.done === 1) { say1(`You beat ${R.name}!`); studGain(25, 1); AU.sfx('finish'); } else say1(`${R.name} was first. Next time!`); }
    /* 24 m/s from a standing start is beaten by who keeps the gas down; from a rolling start the rival takes most of my speed */
    const goal = left < 2 ? 0 : Math.min(R.done ? 14 : Math.max(22, v * .94), Math.sqrt(2 * 9 * Math.max(0, left)) + 1); R.v += clamp(goal - R.v, -14 * dt, 7.5 * dt); if (left < .5) R.v = 0; R.s = Math.min(R.L, R.s + R.v * dt); if (R.v > 0) put(R.V, R.s);
    if (d < 4.6 && Math.abs(p.y - RO.y) < 3) { const k = (4.6 - d) / 2; RO.x += (RO.x - p.x) / (d || 1) * k; RO.z += (RO.z - p.z) / (d || 1) * k; RO.v *= .98; if (v > 8) AU.sfx('bump'); } };

  /* building cranes held their arms over the road before a goal, right across the balloon. It has no body in the game, only a picture */
  const clear = m => { const w = FILM.world.im && FILM.world.im.crane; if (!w) return; const a = w.instanceMatrix.array; for (let i = 0; i < w.count; i++) { const x = a[i * 16 + 12], z = a[i * 16 + 14], c = cityAt(x, z); if (Math.hypot(x - m.x, z - m.z) < 120 && c && c.d < c.road.w / 2 + 19) { a.fill(0, i * 16, i * 16 + 15); w.instanceMatrix.needsUpdate = true; LG.st.crane = (LG.st.crane || 0) + 1; } } };

  /* one order at a time: while the rival is to be beaten the line of 46-hud.js says so */
  let told = null; const line = () => { const W = FILM.way; if (!W || told === W) return; told = W; W.line = (f => () => { const t = f(); return t && R && !R.done && R.m === G.m && Math.hypot(R.g.position.x - RO.x, R.g.position.z - RO.z) < 60 ? `Beat ${R.name} to ${LC.aim(R.m)}` : t; })(W.line); };
  let m0 = null, last = 0; const step = () => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; line(); const m = G.m && RO.wp === G.m ? G.m : null, busy = !!(RO.ch || RO.sp);
    if (busy) { if (sign) sign.visible = false; if (R) { RO.grp.remove(R.g); OBJ_free(R.g); R = null; } m0 = null; return; }
    if (m && sign && !sign.visible) sign.visible = true; if (m && m !== m0) { const V = QV.nav; if (use('balloon')) { flag(m); clear(m); } if (V && Math.abs(V.tx - m.x) < 1 && Math.abs(V.tz - m.z) < 1 && V.C.length > 1) { m0 = m; if (use('coins')) lay(V); if (use('rival')) wait(m); } }
    if (sign && sign.visible) { if (!m) sign.visible = false; else { const d = Math.hypot(m.x - RO.x, m.z - RO.z); sign.scale.setScalar(clamp(d / 170, 1, 2.6)); sign.position.y = groundY(sign.position.x, sign.position.z) + UP * sign.scale.y; } }   /* larger from far */
    if (use('rival')) race(dt); };
  composer.render = (f => function () { try { if (state === 'roam' && RO.on && CID === 'fra' && HUB.grp && !RO.frozen) step(); } catch (e) { bad(e); } return f.apply(this, arguments); })(composer.render);
}
