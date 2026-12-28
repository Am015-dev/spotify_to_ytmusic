/* RACE FEEL: weight one can see and rivals who want something, in track races. Looks only: nothing here writes place, speed, damage or a saved value of a car,
   and nothing uses the game's dice. `?feel=0` = without this file. Method and spring numbers: skill film-look, wiki page 2 (after cab-9-chase, MIT, (c) 2026 Ez Jones).
   Works on top of the game's own lean (and of 50-cars.js, which makes that one softer). City courses move their rivals another way and are not touched. */
if (!/[?&]feel=0/.test(location.search)) {
  const FE = FILM.feel = { get calm() { return (matchMedia('(prefers-reduced-motion:reduce)').matches ? .3 : 1) * [.35, 1][+(SET.fx === 'full')]; }, t: 0, ms: 0, hits: 0 }, B = new WeakMap(), fr = mkF(), qa = new THREE.Quaternion(), ea = new THREE.Euler(), va = new THREE.Vector3(), vb = new THREE.Vector3(), white = new THREE.Color(1, 1, 1);
  const soft = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, k) => { const i = Math.floor(x), f = soft(0, 1, x - i); return lerp(hash(i, k), hash(i + 1, k), f) * 2 - 1; };
  let seed = 7; const own = (a, b) => { seed = seed * 48271 % 2147483647; return a + (b - a) * seed / 2147483647; };
  /* s = [place, speed]: a mass on a soft spring */
  const spring = (s, to, w, z, dt) => { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { s[1] += (w * w * (to - s[0]) - 2 * z * w * s[1]) * h; s[0] += s[1] * h; } return s[0]; };
  /* who drives: w = how quick the body answers, z = damping, lead = seconds it leans before the bend */
  const WHO = { me: { w: 7.5, z: .5, lead: .16, roll: .8, dive: 1, yaw: 0 }, blocks: { word: 'BLOCKS', w: 5.4, z: .4, lead: .08, roll: 1.15, dive: .9, yaw: .6 }, outside: { word: 'OUTSIDE', w: 8.4, z: .46, lead: .26, roll: 1, dive: .8, yaw: 1.5 }, late: { word: 'BRAKES LATE', w: 7, z: .32, lead: .15, roll: .9, dive: 1.7, yaw: .8 } };
  const style = { aggressor: 'blocks', showman: 'outside' }, kinds = ['late', 'outside', 'blocks'];
  function body(s) { let b = B.get(s); if (!b) { const i = Math.max(0, ships.indexOf(s)), h = hash(i, 3), who = s.isPlayer ? 'me' : style[s.style] || kinds[i % 3]; b = { i, who, d: WHO[who], w: WHO[who].w * (.9 + .2 * h), react: .03 + .09 * ((i * 3) % 7) * (.85 + .3 * hash(i, 5)) * .75, roll: [0, 0], dive: [0, 0], yaw: [0, 0], off: [0, 0], up: [0, 0], turn: 0, lamp: 0, tap: 0, scare: 9, slip: 0, x: null, lv: 0, dust: 0 }; B.set(s, b); } return b; }
  FE.word = s => body(s).d.word; FE.of = body;
  const alive = s => !(s.dead > 0) && !s.eliminated && s.mesh.visible, racingNow = () => ['countdown', 'race', 'finished'].includes(state) && !!pl;

  /* ---------- crumbs and dust, thrown from a point ---------- */
  function chips(at, v, n, cols, floor, size = 1) { if (!DEB) return; for (let k = 0; k < n; k++) { const i = DEB.next; DEB.next = (DEB.next + 1) % DEB.n; const j = DEB.list.findIndex(o => o.i === i); if (j >= 0) DEB.list.splice(j, 1);
    DEB.list.push({ i, p: at.clone(), v: v.clone().add(va.set(own(-5, 5), own(3, 9), own(-5, 5))), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(own(0, 6), own(0, 6), own(0, 6))), w: new THREE.Vector3(own(-14, 14), own(-14, 14), own(-14, 14)), s: new THREE.Vector3(own(.24, .42), own(.16, .28), own(.24, .42)).multiplyScalar(size), life: own(.9, 1.5), floor }); DEB.im.setColorAt(i, cols[k % cols.length]); } DEB.im.instanceColor.needsUpdate = true; }
  const sandC = new THREE.Color(.62, .55, .45), smokeC = new THREE.Color(.72, .7, .67);
  function dust(at, v, n, c, s0, s1, a) { for (let i = 0; i < n; i++) emitS(SMOKE, va.set(at.x + own(-.3, .3), at.y + own(0, .3), at.z + own(-.3, .3)), new THREE.Vector3(v.x * .35 + own(-1.5, 1.5), own(.6, 2.2), v.z * .35 + own(-1.5, 1.5)), own(.35, .75), c, s0 * own(.8, 1.2), s1 * own(.8, 1.2), a, true); }
  /* the point where two cars touch: half way across, in the middle of the length they share */
  function between(a, b, out) { const f = frameAt(TD, a.dist + tdd(b.dist, a.dist) / 2, fr); return out.copy(f.p).addScaledVector(f.r, (a.x + b.x) / 2).addScaledVector(f.u, .75); }
  function knock(s, side, power) { const b = body(s), p = power * FE.calm; b.roll[1] += side * p * .75; b.yaw[1] += side * p * (s.isPlayer ? .25 : .7); b.up[1] += p * .5; b.tap = Math.max(b.tap, s.isPlayer ? 0 : .22); }
  /* the lighter car is thrown further */ const mass = s => clamp((s.stats && s.stats.hull) || 1, .6, 1.6);
  FE.chips = chips; FE.knock = knock;
  function contacts(dt) { if (state !== 'race' && state !== 'finished') return; for (let i = 0; i < ships.length; i++) for (let j = i + 1; j < ships.length; j++) { const a = ships[i], b = ships[j]; if (!alive(a) || !alive(b) || a.air || b.air) continue; const dd = tdd(b.dist, a.dist), dx = b.x - a.x; if (Math.abs(dd) > 5.5 || Math.abs(dx) > 2.62 || Math.abs(tdd(a.dist, pl.dist)) > 120) continue;
      const A = body(a), C = body(b), L = A.met || (A.met = new Map()), was = L.get(b) ?? -9, fresh = FE.t - was > .4, side = Math.sign(dx) || 1; L.set(b, FE.t); between(a, b, vb); const floor = vb.y - .6, sp = (a.v + b.v) / 2; frameAt(TD, a.dist, fr); const v = new THREE.Vector3().copy(fr.t).multiplyScalar(sp * .62);
      if (fresh) { const pw = clamp(.45 + Math.abs(A.lv - C.lv) * .07 + Math.abs(a.v - b.v) * .04, .45, 1.3), pushed = A.lv * side > -C.lv * side ? b : a; FE.hits++; const ma = mass(a), mb = mass(b); knock(a, -side, pw * (pushed === a ? 1 : .5) * 2 * mb / (ma + mb)); knock(b, side, pw * (pushed === b ? 1 : .5) * 2 * ma / (ma + mb)); if (FE.onHit && (a.isPlayer || b.isPlayer)) FE.onHit(a.isPlayer ? b : a, a.isPlayer ? side : -side, pw); chips(vb, v, Math.round(4 + pw * 5), teamCols(a.team).slice(0, 2).concat(teamCols(b.team).slice(0, 2)), floor); dust(vb, v, 3, sandC, .5, 2.4, .4); A.rub = FE.t + .15; }
      else if (sp > 12 && FE.t > (A.rub || 0)) { A.rub = FE.t + own(.09, .2); dust(vb, v, 1, sandC, .3, 1.5, .3); if (own(0, 1) < .3) chips(vb, v, 1, teamCols((own(0, 1) < .5 ? a : b).team), floor, .8); } } }

  /* ---------- one car, once a picture ---------- */
  function wish(s, b, dt) { const d = b.d, v = s.v, near = Math.abs(tdd(s.dist, pl.dist)), k0 = kAt(TD, s.dist), k1 = kAt(TD, s.dist + v * d.lead), ay = clamp((s.c26lat || 0) + (k1 - k0) * v * v, -30, 30), al = clamp(s.c26aL || 0, -22, 14), go = soft(4, 16, v);
    let roll = clamp(ay * .0042 * d.roll, -.06, .06), dive = clamp(al * .0042 * d.dive, -.075, .036), yaw = clamp(ay * .0046 * d.yaw, -.13, .13) * go, off = 0, lamp = al < -5 ? .85 : 0;
    if (!s.isPlayer) { /* room = nobody beside: only then it uses the road; next to another car it is exactly where the game has it */
      let room = 1; for (const o of ships) if (o !== s && alive(o)) room = Math.min(room, Math.max(soft(5.5, 11, Math.abs(tdd(o.dist, s.dist))), soft(3, 5.5, Math.abs(o.x - s.x)))); b.room = room;
      off = noise(FE.t * (.32 + .2 * hash(b.i, 9)), b.i + 20) * .3; yaw += noise(FE.t * (.7 + .3 * hash(b.i, 11)), b.i + 40) * .018 * go; const kk = kAt(TD, s.dist + v * .5), bend = soft(1 / 420, 1 / 130, Math.abs(kk));
      const back = tdd(s.dist, pl.dist), dx = pl.x - s.x;
      if (b.who === 'blocks' && state === 'race' && back > 2.5 && back < 26 && Math.abs(dx) < 9) { /* closes the door on the player and taps the brake */ const door = Math.sign(dx) * soft(.4, 2.5, Math.abs(dx)); off += door * .7; yaw += door * .055; roll -= door * .02; if (FE.t > (b.next || 0)) { b.tap = .24; b.next = FE.t + own(1.5, 2.6); } }
      if (b.who === 'outside') { off -= Math.sign(kk) * bend * .8; if (bend > .3 && al > -5) lamp = Math.max(lamp, .4); }
      if (b.who === 'late') { lamp = al < -10 ? 1 : 0; if (al < -8) { yaw += Math.sin(FE.t * 8.5 + b.i) * .045; b.lock = FE.t + .1; } }
      off = clamp(s.x + off * go, -MARGIN, MARGIN) - s.x; off *= room; yaw *= .35 + .65 * room; }
    b.hold = 0;
    /* engines on the grid: each its own rhythm; the start: each its own reaction */
    if (state === 'countdown') { const P = .8 + .7 * hash(b.i, 13), u = ((FE.t + hash(b.i, 17) * 3) % P) / P; const rev = u < .4 ? Math.sin(u / .4 * Math.PI) ** 2 : 0; roll += rev * .03 * (s.isPlayer ? .6 : 1); dive += rev * .012; }
    if (state === 'race' && raceT < 2.4 && v > .5) { const late = s.isPlayer ? .05 : b.react, q = soft(late, late + .12, raceT) * (1 - soft(late + .5, late + 1.1, raceT)); dive += q * (s.isPlayer ? .03 : .085); b.hold = s.isPlayer ? 0 : 1 - soft(late, late + .5, raceT); if (q > .4 && v < 26) b.lock = FE.t + .05; }
    b.scare += dt; if (b.scare > b.react && b.scare < b.react + .5) { dive -= .045; lamp = 1; }
    b.tap = Math.max(0, b.tap - dt); if (b.tap > 0) { lamp = 1; if (!s.isPlayer) dive -= .02; } b.near = near;
    return { roll, dive, yaw, off, lamp, ay }; }
  const front = w => w.position.z < -.2;
  function pose(s, dt) { const ud = s.mesh.userData, b = body(s); if (!ud.gbM || !ud.gbM.length || !ud.m) return; if (s.air || (s.boatK || 0) > .5 || Math.abs(tdd(s.dist, pl.dist)) > 260) { b.x = null; for (const q of [b.roll, b.dive, b.yaw, b.off, b.up]) q[0] *= .8, q[1] = 0; return; }
    /* the game pushes touching cars apart in one step; the eye gets the same way in a tenth of a second, my own car never more than 45 cm behind its true place */
    if (b.x != null && dt > 0) { const mv = s.x - b.x, jump = mv - b.lv * dt; if (Math.abs(mv) > 3) b.slip = 0; else { const most = s.isPlayer ? .45 : 1.1, far = Math.abs(jump) > .07; if (far) { const all = b.slip - jump; b.slip = clamp(all, -most, most); if (s.isPlayer) CAM.side = clamp(CAM.side + all - b.slip, -2.4, 2.4); } b.lv += (mv / dt - b.lv) * Math.min(1, dt * (far ? 6 : 14)); } b.slip *= Math.exp(-dt * 13); } b.x = s.x;
    const W = wish(s, b, dt), c = FE.calm, d = b.d, f = frameAt(TD, s.dist, fr); spring(b.roll, W.roll * c, b.w, d.z, dt); spring(b.dive, W.dive * c, b.w * 1.15, d.z, dt); spring(b.yaw, W.yaw * c, b.w * .62, .7, dt); spring(b.off, W.off * c, 2.6 + b.w * .12, .85, dt); b.lamp += (W.lamp - b.lamp) * Math.min(1, dt * 18);
    b.roll[0] = clamp(b.roll[0], -.085, .085); b.dive[0] = clamp(b.dive[0], -.09, .06); b.yaw[0] = clamp(b.yaw[0], -.17, .17);
    /* wheels: they steer, and climb the kerb plates in the bends */
    const sc = ud.m.getWorldScale(va).y || 1, kerbs = !s.dirtMode && Math.max(Math.abs(kAt(TD, s.dist - 14)), Math.abs(kAt(TD, s.dist)), Math.abs(kAt(TD, s.dist + 14))) > 1 / 150, gone = b.off[0] + b.slip; let lift = 0, tilt = 0, n = 0;
    const st = s.isPlayer ? CTL.steer * .34 : clamp(W.ay * .016 + b.yaw[1] * .25 - b.yaw[0] * 1.2, -.42, .42); b.turn += (st - b.turn) * Math.min(1, dt * 13);
    ud.m.position.addScaledVector(f.r, gone); if (ud.shadow) ud.shadow.position.addScaledVector(f.r, gone); if (ud.under) ud.under.position.addScaledVector(f.r, gone); if (ud.shield) ud.shield.position.copy(ud.m.position); ud.m.quaternion.multiply(qa.setFromEuler(ea.set(0, -b.yaw[0], 0)));
    for (const w of ud.gbM) { if (!w.userData.r) continue; if (front(w)) { w.rotation.order = 'YXZ'; w.rotation.y = -b.turn; } n++; if (!kerbs || s.v < 4) continue; const lx = w.position.x * sc, at = s.x + gone + lx + Math.sign(lx) * .15; if (Math.abs(at) < HALF - 1.45 || Math.sign(lx) !== Math.sign(at)) continue;
      const h = .09 + .06 * Math.abs(Math.sin((s.dist - w.position.z * sc) * Math.PI / 2)); w.position.y += h / sc; lift += h; tilt += Math.sign(lx) * h; if (s.v > 14 && FE.t > b.dust) { b.dust = FE.t + own(.05, .1); w.getWorldPosition(vb); vb.y -= w.userData.r * sc * .8; dust(vb, vb.clone().copy(f.t).multiplyScalar(s.v * .5), 1, sandC, .4, 2.2, .42); if (own(0, 1) < .16) chips(vb, f.t.clone().multiplyScalar(s.v * .55), 1, [white, new THREE.Color('#d8302a')], vb.y - .1, .7); } }
    if (n) { spring(b.up, lift / n, 12, .24, dt); b.roll[1] += tilt / n * 9 * dt * b.w; } b.up[0] = clamp(b.up[0], -.06, .16);
    if (b.lock > FE.t && s.v > 6 && FE.t > b.dust) { b.dust = FE.t + .07; const ws = ud.gbM.filter(w => w.userData.r && !front(w)); if (ws.length) { ws[Math.floor(own(0, ws.length))].getWorldPosition(vb); vb.y -= .35; dust(vb, vb.clone().copy(f.t).multiplyScalar(s.v * .4), 1, smokeC, .5, 2.6, .34); } }
    /* the body above its wheels; it rises a little as it rolls, so the low side stays out of the road */
    qa.setFromEuler(ea.set(b.dive[0] - (b.hold || 0) * (s.c26p || 0), 0, b.roll[0])); const up = (b.up[0] + Math.abs(b.roll[0]) * .7 + Math.abs(b.dive[0]) * .8) / sc; for (const o of ud.gbM) if (o.userData.gb && !o.userData.r) { o.position.applyQuaternion(qa); o.quaternion.premultiply(qa); o.position.y += up; } }
  posShip = (f => function (s, dt, snap) { const r = f.apply(this, arguments); if (!racingNow() || !s || !s.mesh || (s.wreck && s.dead > 0)) return r; const t0 = performance.now(); try { if (snap || !dt) { if (snap) B.delete(s); } else pose(s, dt); } catch (e) { FE.err(e); } FE.ms += performance.now() - t0; return r; })(posShip);
  FE.err = e => { if (!FE.e1) { FE.e1 = 1; console.error('film feel', e); } };
  /* a takedown breaks where the two cars met; who drives behind it is startled, each in its own time */
  takedown = (f => function (o) { try { const at = between(pl, o, new THREE.Vector3()), side = Math.sign(o.x - pl.x) || 1; if (Math.abs(tdd(o.dist, pl.dist)) < 12) { frameAt(TD, pl.dist, fr); const v = fr.t.clone().multiplyScalar(pl.v * .6); chips(at, v.clone().addScaledVector(fr.r, side * 5), 16, teamCols(o.team).slice(0, 3), at.y - .65, 1.25); dust(at, v, 6, sandC, .8, 3.6, .45); knock(pl, -side, 1.1); } } catch (e) { FE.err(e); } return f.apply(this, arguments); })(takedown);
  wreckStart = (f => function (s) { try { if (racingNow()) for (const o of ships) { const q = tdd(s.dist, o.dist); if (o !== s && !o.isPlayer && q > 0 && q < 90) body(o).scare = 0; } } catch (e) { FE.err(e); } return f.apply(this, arguments); })(wreckStart);

  /* ---------- the camera in play: calm. A little further back with speed, eyes a little into the bend, no trembling ---------- */
  const CAM = { k: 0, side: 0, back: [0, 0], look: [0, 0] }, side = new THREE.Vector3();
  updateCam = (f => function (dt, snap) { FE.t += dt; if (racingNow()) try { contacts(dt); } catch (e) { FE.err(e); }
    const calm = racingNow() && camMode === 0 && !(typeof SP_S !== 'undefined' && SP_S.on), sh = shake; if (calm) shake = Math.min(shake, .3); const r = f.apply(this, arguments); if (calm) shake = Math.max(sh, shake > .3 ? shake : 0);
    if (!pl || snap || !calm) { CAM.k = CAM.side = 0; CAM.back = [0, 0]; CAM.look = [0, 0]; return r; }
    const on = state === 'race' && !CC && !(pl.dead > 0); CAM.k = clamp(CAM.k + (on ? dt / .9 : -dt / .35), 0, 1); if (!CAM.k) return r; const k = CAM.k * CAM.k * (3 - 2 * CAM.k) * FE.calm, v = clamp(pl.v / pl.stats.top0, 0, 1.2);
    spring(CAM.back, 1.5 * v * v, 2.4, 1, dt); const kk = (kAt(TD, pl.dist + pl.v * .5) + kAt(TD, pl.dist + pl.v * .9)) / 2; spring(CAM.look, clamp(kk * pl.v * .15, -.1, .1), 2.8, 1, dt);
    camera.getWorldDirection(side); camera.position.addScaledVector(side, -CAM.back[0] * k); /* a hard shove: the car is at its place at once, the camera comes after it */ camera.position.addScaledVector(frameAt(TD, pl.dist, fr).r, CAM.side * k); CAM.side *= Math.exp(-dt * 7); camera.rotateY(-CAM.look[0] * k); camera.updateMatrixWorld(); return r; })(updateCam);

  /* brake lamps tell what the driver does; 50-cars.js owns the lamps, here only their strength */
  composer.render = (f => function () { try { const U = FILM.cars && FILM.cars.U; if (U && racingNow()) for (const s of ships) { if (s.isPlayer || !s.fcMine || !alive(s)) continue; const l = body(s).lamp; for (const m of s.fcMine) { const u = U.get(m); if (u) u.uFC.value.z = l; } } } catch (e) { FE.err(e); } return f.apply(this, arguments); })(composer.render);
}
