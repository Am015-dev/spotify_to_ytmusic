/* SLOPES: nobody is ever stuck. `?slopes=0` = without this file. Test: slopes-map.cjs (400 places off the road, 8 directions, 60 / 30 / 13 pictures a second).
   1 clock  2 pull  3 way out  4 nothing before the lens. Causes found 29 Dec: from 28 degrees on the game took all pull away and pushed the car back with 58 m/s2 (6.7 square kilometres of the map are steeper than 30);
   and one picture counted for at most 1/20 s, so at 13 pictures a second everything, the engine too, ran at 65 percent. */
if (!/[?&]slopes=0/.test(location.search)) {
  const SL = FILM.slopes = { up: 8, pull: 8, climb: [.98, 1.13], t: 0, n: 0, shown: false, grass: 0, err: null }, roam = () => state === 'roam', car = () => pl && RO.on && !RO.wk && !RO.frozen && (!RO.foot || RO.foot === 'car');

  /* ---------- 1 clock: a long picture is a long time, in small steps. The robots and every 60 a second player: nothing changes ---------- */
  let seen = last, sub = false;
  HIT_dt = (f => function (dt) { const ms = last - seen; seen = last; if (dt > 0 && ms > 50) dt *= Math.min(ms, 120) / 50; return f.call(this, dt); })(HIT_dt);
  roamHud = (f => function () { if (!sub) return f.apply(this, arguments); })(roamHud);

  /* ---------- 2 pull: grass and hill hold up to 56 degrees; what is steeper is a cliff and lets the car slide back ---------- */
  TR_pre = function (dt) { RO.trSlope = null; const T0 = roamTerr(RO.x, RO.z, RO.y + .3, _rtG); if (RO.y > T0.g + .5 || T0.deck || T0.g < -1.5 || TR_onSlip(RO.x, RO.z)) { RO.trSl = Math.max(0, (RO.trSl || 0) - 12 * dt); return; }
    const [gx, gz] = TR_grad(RO.x, RO.z, 2), th = Math.atan(Math.hypot(gx, gz)), h = RO.vh ?? RO.h, a = gx * Math.sin(h) + gz * Math.cos(h), grip = clamp((SL.climb[1] - th) / (SL.climb[1] - SL.climb[0]), 0, 1); RO.trSlope = { gx, gz, th, a }; RO.trGrip = grip;
    RO.v -= 7.35 * (ESC.E.as > 0 ? .2 : 1) * a / Math.sqrt(1 + a * a) * dt;
    if (grip < 1) { if (a > 0 && RO.v > -2 && CTL && (CTL.thr || CTL.boost)) RO.v -= (1 - grip) * 58 * dt; RO.trSl = Math.min(9, (RO.trSl || 0) + (1 - grip) * 16 * dt); } else RO.trSl = Math.max(0, (RO.trSl || 0) - 12 * dt); };
  roamStep = (f => function (dt) { const v0 = RO.v, nb = SC_S.nb, r = f.apply(this, arguments); if (!roam() || !car() || !(dt > 0)) return r; const c = CTL || {}, s = RO.trSlope;
    /* first gear: up a hill at least 29 km/h, whatever the engine of the car */
    if (s && !pl.air && c.thr && !c.brk && s.a > .1 && RO.trGrip === 1 && SC_S.nb === nb && RO.v < SL.up && !RO.card && !RO.mapOpen) RO.v = Math.max(RO.v, Math.min(SL.up, v0 + SL.pull * dt));
    /* reverse: nose down a hill the car crept forward a little in every picture, and the game's wait for the reverse gear began again each time */
    SL.rev = c.brk && !c.thr && !c.park && !pl.air && RO.v > -.5 && RO.v < 1 ? (SL.rev || 0) + dt : 0; if (SL.rev > .5) RO.v = -1;
    /* wheels throw grass */
    SL.grass -= dt; if (SL.grass <= 0 && s && !pl.air && RO.terr === 'dirt' && c.thr && Math.abs(RO.v) > .5 && (RO.v < 11 || s.a > .25)) { SL.grass = lowGfx ? .08 : .05; const X = Math.sin(RO.h), Z = Math.cos(RO.h), q = SL.side = -(SL.side || 1), k = RO.v < 0 ? -1 : 1; debris(V3(RO.x - X * 1.5 * k + Z * q, RO.y + .3, RO.z - Z * 1.5 * k - X * q), V3(0, 0, 0), 2, GRASS, .45, RO.y); for (const d of DEB ? DEB.list.slice(-2) : []) d.v.set(-X * 6 * k + rr(-1.5, 1.5), rr(3, 6), -Z * 6 * k + rr(-1.5, 1.5)); }
    watch(dt, 2.5); return r; })(roamStep);
  roamStep = (f => function (dt) { const n = Math.ceil(dt * 30 - .05); if (!(n > 1)) return f.call(this, dt); try { for (let i = 1; i <= n && roam(); i++) { sub = i < n; f.call(this, dt / n); } } finally { sub = false; } })(roamStep);   // outermost: all of the above in small steps too
  /* no sinking in: the car lies on the slope under its middle; in a dip its corners were up to half a metre in the ground. Lifted by what the four corners need */
  let lift = 0; roamPose = (f => function (s, dt) { const r = f.apply(this, arguments); if (s !== pl || !roam() || !car()) return r; let need = 0; const N = RO.trN; if (N && !s.air && !RO.trDeck && RO.terr !== 'water') { const X = Math.sin(RO.h), Z = Math.cos(RO.h); for (const a of [-2.1, 2.1]) for (const b of [-1.3, 1.3]) { const x = X * a + Z * b, z = Z * a - X * b; need = Math.max(need, groundY(RO.x + x, RO.z + z) - RO.y + (N.x * x + N.z * z) / N.y); } }
    lift += (Math.min(need, .7) - lift) * Math.min(1, (dt || 0) * 14); if (lift > .01) s.mesh.position.y += lift; SL.lift = lift; return r; })(roamPose);
  const GRASS = ['#3f9a22', '#57b52e', '#6b4a2a'].map(c => new THREE.Color(c));
  /* the game's own lifts push the car back after 1.2 s and take it away without asking after 2.5 s: first the button, they come later */
  SKH.t1 = 4; SKH.t2 = 7; ESC.keep = 9; ESC.pin.t = 6.5; ESC.pin.t2 = 8; ESC.rock.t = 8;

  /* ---------- 3 way out ---------- */
  const st = document.createElement('style'); st.textContent = `#slBack{position:fixed;z-index:57;right:calc(16px + env(safe-area-inset-right,0px));bottom:calc(150px + env(safe-area-inset-bottom,0px));min-width:176px;height:76px;padding:0 20px 0 12px;display:flex;align-items:center;gap:12px;border:3px solid #fff;border-radius:16px;background:#0b57c2;color:#fff;font:900 19px/1.05 system-ui,sans-serif;text-align:left;box-shadow:0 6px 22px rgba(0,0,0,.45);touch-action:none;-webkit-user-select:none;user-select:none;cursor:pointer}
#slBack[hidden]{display:none}#slBack:active{background:#083f8f}#slBack svg{width:48px;height:48px;flex:none}@media (orientation:landscape) and (max-height:520px){#slBack{bottom:calc(128px + env(safe-area-inset-bottom,0px))}}`; document.head.appendChild(st);
  const B = document.createElement('button'); B.id = 'slBack'; B.type = 'button'; B.hidden = true; B.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 5h12l13 38H5z" fill="#fff"/><path d="M24 9v6M24 20v7M24 32v9" stroke="#0b57c2" stroke-width="3.4"/></svg><span>BACK TO<br>ROAD</span>'; document.body.appendChild(B);
  const show = on => { if (SL.shown === on) return; SL.shown = on; B.hidden = !on; };
  const over = () => { const m = pl.mesh.userData.m; return !!m && !pl.air && m.matrixWorld.elements[5] < 0; };
  /* stuck = GAS held and still on the same spot, less way than 6 km/h would make. Not the speed of the moment: the game itself jerks a stuck car to and fro */
  const spot = [0, 0]; function watch(dt, wait) { const c = CTL || {}, r = roam(), x = r ? RO.x : pl.x, z = r ? RO.z : pl.dist, gas = !!(c.thr || c.boost) && !c.brk; if (Math.hypot(x - spot[0], z - spot[1]) > (SL.shown ? 12 : wait * 6 / 3.6)) { spot[0] = x; spot[1] = z; SL.t = 0; show(false); /* it drives: with the gas held the sign stayed for a whole race */ } if (r && RO.sp && RO.sp.cd > 0) SL.t = 0; /* waiting for GO is not stuck */
    SL.t = gas || over() ? Math.min(SL.t + dt, wait + 1) : Math.max(0, SL.t - dt * .3); if (SL.t >= wait) show(true); else if (!SL.t) show(false); }
  /* the game's own search knows streets only: from the hills it went 7 km. Motorways and mountain roads count too */
  function near() { const x = RO.x, z = RO.z; let b = null, bd = 1e9; for (const S of [...abSamples(), ...mtnSamples()]) { const P = S.pts, w = S.r.w || 12; for (let i = 1; i < P.length - 1; i++) { const p = P[i], d = Math.hypot(p.x - x, p.z - z); if (d < bd) { const n = P[i + 1], h = Math.atan2(n.x - p.x, n.z - p.z), o = Math.min(w / 4, 5), q = [p.x - Math.cos(h) * o, p.z + Math.sin(h) * o, h]; if (!roamHit(q[0], q[1], 2.8, groundAt(q[0], q[1], 99)) && !inRiver(q[0], q[1])) { bd = d; b = q; } } } } return b && [b, bd]; }
  const put = q => { TR8_fade(); RO.x = q[0]; RO.z = q[1]; RO.h = RO.vh = q[2]; RO.y = groundAt(q[0], q[1], 99); RO.v = RO.vy = RO.yr = RO.turbo = RO.trSl = 0; RO.inv = Math.max(RO.inv || 0, 1.5); ESC_end(); SKH_reset(); };
  /* streets under 24 m: the game puts the car on the middle line; into the right-hand lane if that is free */
  function lane() { const q = cityAt(RO.x, RO.z), f = fillAt(RO.x, RO.z), w = q && q.d < 1.5 ? q.road.w : f && f.d < 1.5 ? f.r.w : 0, o = Math.min(w / 4, 5), x = RO.x - Math.cos(RO.h) * o, z = RO.z + Math.sin(RO.h) * o; if (w >= 8 && ESC_clear(x, z, groundAt(x, z, RO.y + 1))) { RO.x = x; RO.z = z; RO.y = groundAt(x, z, RO.y + 1); } }
  function back() { if (!SL.shown) return; show(false); SL.t = 0; SL.n++;
    if (roam()) { RO.card = null; $('#roamCard').hidden = true; const q = ESC_spot(), n = near(), d = q ? Math.hypot(q[0] - RO.x, q[1] - RO.z) : 1e9; if (n && n[1] < d * .7) put(n[0]); else if (q) put(q); else return; lane(); pl.air = null; RO.dDir = 0; camSnap = true; say('', 'BACK ON THE ROAD', 1); }
    else if (pl && !(pl.dead > 0)) { TR8_fade(); pl.x = 0; pl.yaw = pl.beta = 0; pl.hbDir = 0; pl.air = null; pl.v = Math.max(pl.v, 6); camSnap = true; } }
  SL.back = back; B.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); back(); }); B.addEventListener('click', back); addEventListener('keydown', e => { if (e.code === 'KeyU' && !roam()) back(); });
  physPlayer = (f => function (s) { const r = f.apply(this, arguments); if (state === 'race' && s === pl && !s.finished && !(s.dead > 0)) watch(H, 2); return r; })(physPlayer);
  drawTraffic = (f => function () { if (SL.shown && !(roam() && car() || state === 'race')) { show(false); SL.t = 0; } return f.apply(this, arguments); })(drawTraffic);

  /* ---------- 4 nothing before the lens: the game's own fading, from 2.5 to 4 m, measured at the place the lens really has (36-drive.js moves it afterwards) ---------- */
  HC.R = 4; const raw = new THREE.Vector3(), off = new THREE.Vector3(); let had = false;
  HC_step = (f => function (dt, x, y, z, ...o) { raw.set(x, y, z); had = true; return f.call(this, dt, x + off.x, y + off.y, z + off.z, ...o); })(HC_step);
  composer.render = (f => function () { if (had) { had = false; off.copy(camera.position).sub(raw); if (off.lengthSq() > 64) off.set(0, 0, 0); } return f.apply(this, arguments); })(composer.render);
}
