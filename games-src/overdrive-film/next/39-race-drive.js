/* RACE DRIVE: a race is won by driving. Track races of cars (race, elimination, time attack, duel); arena, zone, junction, two players and the city keep the game's own rules. `?raced=0` = without this file.
   Nobody steers, brakes or lifts for the player; a wall costs 30 to 50 % of the speed and turns nobody. SLIDE (BRAKE + turn) > TANK > BOOST (one tap = one boost, a third of the tank). The tank starts empty and fills only by driving.
   All in the fixed steps of the rules (H), so 17 and 60 pictures a second drive the same. Robots: robots.cjs. Numbers: proof/feel/TABLE.md */
if (!/[?&]raced=0/.test(location.search)) {
  const RD = FILM.rd = { n: {}, mu: 21, side: 13, cost: 33, len: 1.6, up: .25, slideFill: 5 /* was 13: slides alone kept the tank full, so box, ramp and slipstream bought nothing. A slide pays at once, with its own push */, tiers: [.45, 1, 1.7], airTurn: .55 /* was .22: seven jumps land in a bend of 100 to 180 m, nobody could turn in time, and the faster the car came the harder it met the wall */ }, hit = k => { RD.n[k] = (RD.n[k] || 0) + 1; };
  /* the road is 30 m wide, was 38: the edges pass close, a bend asks for a line. The two wide open courses stay */ RD.w = 30; R15_trackW = d => d.w15 || RD.w;
  const on = () => !!RC && !!pl && ['race', 'elim', 'tt', 'duel'].includes(RC.type) && !SP_S.on; RD.on = on;
  /* steering help in races: a choice, off; on by itself in the very first race */
  RD.first = !store.get('mho_rdl', 0); RD.help = () => SET.rhelp === 'on' || SET.rhelp !== 'off' && RD.first;
  RD.grip = s => RD.mu * (s.stats.han || 1) * cls.mul / .86 * (s.boatMode ? .85 : s.dirtMode ? .85 : 1);
  RD.turn = s => Math.min(1.5, RD.grip(s) / Math.max(1, s.v)) * { low: .88, normal: 1, high: 1.12 }[SET.steer];
  /* how tight a slide goes, against the tyres' own 1: steering in, finger off, steering against */ RD.slideAt = q => q > 0 ? .95 + .55 * q : .95 + .85 * q;
  const PH = matchMedia('(pointer:coarse)').matches, I = { u: 0, tap: 0, d: 0, bo: 0 };
  /* a tap that begins and ends between two pictures still counts: at 17 pictures a second that is one tap in three */ { const b = document.querySelector('#tN'); if (b) for (const e of ['touchstart', 'pointerdown']) b.addEventListener(e, () => { I.bo = 1; }, { capture: true, passive: true }); }
  /* thumbs, keys, pad: what the player says, nothing added. Answers in the next step, full after .25 s, straight again after .1 s */
  ctlPlayer = (f => function () { const c = f.apply(this, arguments); if (state !== 'race' || !on()) return c; const pad = CTL_pad(), th = TOUCH.on && TOUCH.used; let d = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0); if (th && TOUCH.kick) { I.d = TOUCH.kick; I.tap = .07; TOUCH.kick = 0; } if (th) d = TOUCH.dir || (I.tap > 0 ? I.d : d); I.tap -= H; if (pad.x) d = pad.x; if (mirror) d = -d;
    if (!d) I.u -= clamp(I.u, -10 * H, 10 * H); else { if (I.u * d < .3 * Math.abs(d)) I.u = .3 * d; I.u += clamp(d - I.u, -2.8 * H, 2.8 * H); }
    const bo = I.bo; I.bo = 0; const brk = K.ArrowDown || K.KeyS || th && TOUCH.brake || pad.b ? 1 : 0, hb = K.KeyX || K.ControlLeft || th && TOUCH.hb ? 1 : 0, gas = K.ArrowUp || K.KeyW || (th || PH) && (TOUCH.gas || thrEff() === 'auto') || pad.g ? 1 : 0;
    return { steer: I.u, raw: d, brk, hb, thr: brk && !hb ? 0 : gas, gas, boost: K.ShiftLeft || K.ShiftRight || th && (TOUCH.boost || bo) || pad.n ? 1 : 0, abL: 0, abR: 0, park: false }; })(ctlPlayer);
  function CTL_pad() { const p = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null; if (!p) return {}; const a = p.axes[0] || 0; return { x: Math.abs(a) > .12 ? a : 0, g: p.buttons[7]?.value > .2, b: p.buttons[6]?.value > .2, n: p.buttons[1]?.pressed }; }

  const fill = (s, n, why, col) => { s.bm = Math.min(100, s.bm + n); if (why) { hit(why); feed(why, Math.round(n * 10), col || '#4ceaff'); } }; RD.fill = fill;
  /* what the push is for, said with what it brings. Same words everywhere */
  RD.words = { slide1: 'SLIDE', slide2: 'BIG SLIDE', slide3: 'HUGE SLIDE', line: 'INSIDE LINE', tow: 'SLIPSTREAM', hit: 'GOOD HIT', block: 'BLOCKED', turbo: 'TURBO', plate: 'PUSH PLATE', box: 'BOX' };
  /* gold studs of 43-race-fun.js: every one is a little top speed, a wall costs two */ RD.gold = s => 1 + .008 * (s.gold || 0);
  RD.go = (s, k, t, why) => { const b = s.rb || (s.rb = {}), left = b.t || 0, was = b.to || 0; b.t = b.len = t; b.at = 0; b.v0 = s.v; b.to = Math.max(s.v, Math.min(s.stats.top * RD.gold(s) * (1.07 + k), Math.max(s.v * (1 + k), s.v + 78 * k))); b.k = left > 0 ? Math.max(k, b.k) : k; b.why = why; hit(why);
    /* pushes add up in time: before, a small one cut off a larger one that still ran, so a clean landing cost time. Skill after skill = a chain */ if (left > 0) { b.t = b.len = Math.min(4, left + t); b.to = Math.max(b.to, was); }
    if (s === pl && RD.words[why] && RD.pop && b.to - b.v0 > 3) RD.pop(`${RD.words[why]} +${Math.round((b.to - b.v0) * (SET.units === 'mph' ? 2.237 : 3.6))} ${SET.units === 'mph' ? 'mph' : 'km/h'}`, '#5dffb0'); };
  physPlayer = (f => function (s, c) { if (state !== 'race' || !on() || s !== pl) return f.apply(this, arguments);
    if (CRSM.b) { CRSM.b.age += H; CRSM_try(); } const st = s.stats; frameAt(TD, s.dist, F); const k = F.k, stretch = Math.max(.35, 1 - k * s.x), px = s.x, b = s.rb || (s.rb = { t: 0, at: 9, k: 0 }), vr = Math.min(1.2, s.v / st.top0), wasAir = !!s.air; s.aab = s.asst = 0;
    /* boost */
    if (c.boost && !s.bPrev && !s.air) { if (s.bm >= RD.cost) { s.bm -= RD.cost; RD.go(s, RD.up, RD.len, 'boost'); AU.sfx('nitro'); } else { hit('empty'); RD.empty = raceT; } } s.bPrev = !!c.boost;
    if (!s.air) b.t = Math.max(0, b.t - H); /* a push waits while the car flies: in the air nothing pushes */ b.at += H; if (c.brk && !c.raw) b.t = 0; s.nitro = b.t > 0; s.wasNitro = s.nitro;
    /* slide: brake and turn together; let go of the brake = the boost it earned, at once */
    const want = (c.brk || c.hb) && !s.air && s.v > st.top0 * .3; if (!c.brk && !c.hb) s.slLock = 0; if (want && !s.hbDir && !s.slLock && Math.abs(c.raw) > .3) { s.hbDir = Math.sign(c.raw); s.hbT = 0; s.tier = 0; AU.sfx('roll'); hit('slide'); }
    if (s.hbDir) { s.tier = RD.tiers.filter(t => s.hbT > t).length; if (!want) { const t = s.tier; if (t && !s.air) { RD.go(s, [0, .08, .13, .2][t], [0, .5, .75, 1.1][t], 'slide' + t); AU.sfx('boost'); s.style += 250 * t * t; } s.hbDir = 0; s.hbT = 0; s.tier = 0; } }
    /* turning: the way of the car turns, the nose shows it. The tyres hold so much sideways and no more: the faster, the wider */
    const into = s.hbDir ? clamp(c.steer * s.hbDir, -1, 1) : 0, g = RD.grip(s); let w = s.air ? c.steer * RD.airTurn : s.hbDir ? s.hbDir * Math.min(1.7, g * RD.slideAt(into) / Math.max(1, s.v)) : c.steer * RD.turn(s);
    if (s.v < 6) w *= s.v / 6; if (RD.help() && !s.hbDir && !s.air) w += clamp(k * s.v / stretch, -g / Math.max(8, s.v), g / Math.max(8, s.v)) * .6;
    /* a held button never throws the car across the road: across it goes at most RD.side m/s, in a slide at most .5 rad */
    const wr = k * s.v / stretch, sg = s.hbDir || Math.sign(c.raw), most = s.hbDir ? .5 : clamp(RD.side / Math.max(20, s.v), .12, .45); if (sg && !s.air) { const cap = wr * sg + (most - s.beta * sg) * 6; if (w * sg > cap) w = Math.max(cap, -g / Math.max(8, s.v)) * sg; }
    /* finger off on a straight: the car comes parallel to the road by itself, without swinging. In a bend it does not */
    if (!c.raw && !s.hbDir && !s.air && Math.abs(s.beta) < .4) w -= clamp(s.beta * 5, -.8, .8) * clamp((1 / 170 - Math.abs(k)) * 340, 0, 1);
    s.yawRate += (w - s.yawRate) * Math.min(1, H * (s.hbDir ? 9 : 16)); s.slip = s.slip || 0; const sl = s.hbDir ? s.hbDir * (.3 + .16 * into + .16 * Math.min(1, s.hbT)) : clamp(s.yawRate * .14, -.1, .1); s.slip += (sl - s.slip) * Math.min(1, H * (s.hbDir ? 7 : 9)); s.c26lat = s.yawRate * s.v;
    if (s.hbDir) { s.hbT += H * (.75 + .5 * Math.max(0, into)); s.bm = Math.min(100, s.bm + RD.slideFill * clamp(vr, .4, 1) * H); }
    /* engine, brake, air */
    const top = st.top * RD.gold(s) * (s.turbo > 0 ? 1.2 : 1) * (s.boost > 0 ? 1.1 : 1) * (s.r15k || 1) * (s.hbDir ? .92 : 1), v0 = s.v; c.brk = s.hbDir ? 0 : c.brk; c.thr = s.hbDir ? c.gas : c.thr; C26_ramp(s, { thr: c.thr, brk: c.brk }, H * 2); let a = 0;
    if (s.air) a = -.004 * s.v; else { a += st.acc * s.thA * Math.max(0, 1 - Math.pow(s.v / top, 3)); if (s.v > top && !s.nitro) a -= (s.v - top) * .8; a -= 19 * cls.mul / .86 * s.bkA; if (s.turbo > 0) a += 4.5 * cls.mul; if (s.boost > 0) a += 6 * cls.mul; if (s.hbDir) a -= 2 + 4 * Math.max(0, into); else a -= Math.abs(c.steer) * 1.6 * vr; if (!c.gas) a -= .05 * s.v; a -= .01 * s.v;
      if (s.nitro) a = (s.v < b.to ? Math.max(a, 0) * .3 + (b.at < .4 ? (b.to - b.v0) / .36 : 9) : Math.max(s.v < st.top ? a : 0, b.k > .12 && s.v < Math.min(b.to * 1.07, st.top * 1.4) ? 3.2 : 0)) - (s.hbDir ? 2 : 0); }
    s.v = Math.max(0, s.v + a * H); s.maxSpeed = Math.max(s.maxSpeed, s.v); s.c26aL = (s.v - v0) / H;
    /* way */
    s.beta += s.yawRate * H; const ds = s.v * Math.cos(s.beta) * H / stretch; s.x += s.v * Math.sin(s.beta) * H + (s.push || 0) * H; s.push = (s.push || 0) * (1 - 7 * H); s.dist += ds; s.beta = clamp(s.beta - k * ds, -1.55, 1.55); s.yaw = clamp(s.beta + s.slip, -1.6, 1.6);
    /* side ram */
    s.rollCd = Math.max(0, s.rollCd - H); if (s.crSR && s.rollT <= 0) s.crSR = 0; if (pressed.roll && s.rollCd <= 0 && s.rollT <= 0 && !s.air) { s.rollDir = mirror ? -pressed.roll : pressed.roll; s.rollT = ROLL_T; s.rollCd = 1; s.rollHit = false; AU.sfx('roll'); CR_lgFx(s); if (CRSM.b) { CRSM.b = null; CRSM_fired(); } } pressed.roll = 0; if (s.rollT > 0) { s.rollT -= H; if (s.rollT > ROLL_T - .32 && !s.air && !s.crSR) s.x = R15_cx(s, s.x + s.rollDir * CR_LGV * H); } s.holdX = s.x;
    wall(s, st, px); s.latV = (s.x - px) / H; if (Math.cos(s.yaw) < -.1) s.wrong += H; else s.wrong = 0; around(s); if (RD.stacks) RD.stacks(s); const bm = s.bm; waterStep(s); airStep(s);
    if (s.air) s.bm = bm; else if (wasAir && !(s.dead > 0)) { if (Math.abs(s.yaw) < .14) { fill(s, 66, 'CLEAN LANDING', '#5dffb0'); RD.go(s, .2, .9, 'jump'); if (RD.did) RD.did('jump'); if (RD.pop) RD.pop('CLEAN LANDING +2 BOOSTS', '#5dffb0'); /* two boosts for the tank, to be spent where I like: a long push at once ended in the next bend and brought nothing */ } }
    B2K.hopReq = false; })(physPlayer);

  /* a wall takes speed and leaves the nose where it is: who does not steer away stays on it */
  function wall(s, st, px) { const B = R15_b(s, px); s.wall = Math.max(0, s.wall - H); if (s.x <= B[1] && s.x >= B[0]) return; const sg = s.x > B[1] ? 1 : -1, sin = Math.sin(s.beta) * sg; s.x = sg > 0 ? B[1] : B[0]; if (s.air) return; const fresh = raceT > (s.wlT ?? -9) + .7; s.wlT = raceT; s.wall = .1;
    if (fresh) { const loss = .3 + .2 * clamp(sin / .35, 0, 1); hit('wall'); damage(s, (4 + 26 * loss * clamp(sin / .3, 0, 1)) / st.hull); s.v *= 1 - loss; s.push = -sg * (3 + 5 * loss); if (s.rb) s.rb.t = 0; s.hbDir = 0; s.hbT = 0; s.slLock = 1; AU.sfx('crash'); shake = Math.min(1, .3 + loss); frameAt(TD, s.dist, F2); const at = V3().copy(F2.p).addScaledVector(F2.r, sg * (Math.abs(s.x) + 1)).addScaledVector(F2.u, 1); burst(SPARK, at, 24, 26, .5, new THREE.Color(2, 1.4, .6)); debris(at, F2.t.clone().multiplyScalar(s.v * .5), 5, teamCols(s.team), .8, F2.p.y + .2); }
    else if (sin > 0) { const m = st.top0 * .34 * Math.cos(s.beta) ** 2; if (s.v > m) s.v -= Math.min(s.v - m, 16 * H); damage(s, 1.2 * H); if (R() < .3) { frameAt(TD, s.dist, F2); emit(SPARK, V3().copy(F2.p).addScaledVector(F2.r, sg * (Math.abs(s.x) + 1)).addScaledVector(F2.u, .8), V3(rr(-4, 4), rr(2, 8), rr(-4, 4)).addScaledVector(F2.t, -s.v * .4), .35, new THREE.Color(2, 1.5, .7)); } } }

  /* what fills the tank besides slides: the tow behind a car, a close pass */
  function around(s) { if (s.air || s.v < 15) return; let tow = false; for (const o of ships) { if (o === s || o.dead > 0 || o.eliminated || o.finished || o.air) continue; const d = tdd(o.dist, s.dist), dx = Math.abs(o.x - s.x); if (d > 5 && d < 30 && dx < 2.8) tow = true; const was = o.rdA; o.rdA = d; if (was > 0 && d <= 0 && d > -4 && dx < 5.4 && s.v - o.v > 2.5 && raceT > 4 /* on the grid everybody is close */ && raceT > (o.rdC || 0)) { o.rdC = raceT + 3; fill(s, 9, 'CLOSE PASS'); } } if (tow && !FILM.pays && !s.nitro && s.v > s.stats.top0 * .7) s.bm = Math.min(100, s.bm + 9 * H); /* with 47-pays.js the slipstream pays with a push */ s.tow = tow; }

  buildSettings = (f => function () { const r = f.apply(this, arguments), B = $('#setBody'), at = [...B.children].find(e => /^Steering assist/.test(e.textContent)); if (at) { at.firstChild.textContent = 'Steering assist (city)'; const el = document.createElement('div'); el.className = 'seg'; el.innerHTML = '<span>Steering help in races</span>'; for (const [v, l] of [['on', 'On'], ['auto', 'First race'], ['off', 'Off']]) { const b = document.createElement('button'); b.textContent = l; b.setAttribute('aria-pressed', (SET.rhelp || 'auto') === v); b.onclick = () => { SET.rhelp = v; saveSet(); buildSettings(); }; el.appendChild(b); } at.after(el); } return r; })(buildSettings);
  setupRace = (f => function () { const r = f.apply(this, arguments); if (TRK.open) { const g = pl && pl.x < 0 ? -1 : 1; for (const s of ships) s.x = s.holdX = g * (s === pl ? 5.2 : s.x * g > 0 ? .8 : -4.4); } /* two lanes and a free one for me: a perfect start ran into the car right ahead; three rubbed against each other and cost 11 km/h in the first second. the tar of the two wide courses is 14 m wide: the grid stood at 8 m, in the grass, and fell from 68 to 28 km/h in the first second */; if (pl && on()) { pl.bm = 0; pl.rb = { t: 0, at: 9, k: 0 }; pl.slip = 0; I.u = 0; RD.n = {}; } return r; })(setupRace);
  finishPlayer = (f => function () { if (on()) store.set('mho_rdl', 1), RD.first = false; return f.apply(this, arguments); })(finishPlayer);
}
