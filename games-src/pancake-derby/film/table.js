/* Pancake Derby: the table of the game (TB), film quality. The table is one path traced picture taken twice, with the sun and without it; where a shadow falls the page shows the
   second one, so shadows have the true colour of the room. Racers, dice, cup, napkins and cards are path traced pictures with alpha in the same light (film/bake).
   Plain 2D drawing, no WebGL. TB.sync(G) lays out any moment; the other calls play one event and give back a promise. */
(function () {
  'use strict';
  var QS = new URLSearchParams(location.search), OFF = +QS.get('pass') || 0, WANT = QS.get('look') || window.PD_LOOK, LIVE = WANT === 'live' && !!window.PD_REAL && !!window.PDLive, REAL = LIVE || WANT === 'real' && !!window.PD_REAL;   // ?look=real: the table made by code only (not passed yet, proof/real/REPORT.md); ?look=live: the same table, the runners drawn live as bodies (real/live.js); ?pass=1..12: one pass of the look switched off
  var A0 = REAL ? window.PD_REAL : window.PD_FILM, SH = A0.sheet, SW = A0.shadow, clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, lerp = function (a, b, u) { return a + (b - a) * u; }, ease = function (u) { u = clamp(u); return u * u * (3 - 2 * u); };
  var BACK = LIVE ? .06 : REAL ? .27 : .20, RS = LIVE ? .71 : A0.rs || .88, HALF = A0.half || .62, CS = A0.cs || 1, DS = A0.ds || 1, VW = A0.view || [33, 42, 37.5], LAY = (LIVE ? .86 : .564) * RS, LEG = .3 * RS, TAU = Math.PI * 2, IMG = {}, P, cv, c, WW, HH, dpr = 1, v = { k: 1, x: 0, y: 0 }, bg, dark, mask, tmp, flat, shown = '', len, raf = 0, last = 0, lastDraw = 0, now = 0, busyTo = 0, idleTo = 0, jobs = [], still = false, frames = 0;
  var A = [], st = {}, go = null, fx = {}, mood = {}, naps = {}, out = [], piles = { first: [], last: [] }, die = null, cup = { x: 0, y: 0, r: 0 }, glow = [], near = false, home = null, bits = [], puff = null, back = [], cards = 0;   // back: racers I hold a ticket for; cards: the race bets are seen until then
  var TB = window.TB = { speed: 1, on: function () { }, flat: false, ready: false, err: '' };
  if (REAL) { document.body.dataset.look = 'real'; for (var fi = 0; fi < 7; fi++) PD_ART[fi] = 'art/real/face-' + fi + '.webp?v=' + PD_RUN_V; window.PD_SEAT = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return 'art/real/seat-' + i + '.webp?v=' + A0.v; }); }
  function ws(s) { return TB.order ? TB.order[s] : s; }   // the journey seats other people: whose napkin, card and face it is
  var SEATS = REAL ? PD_SEAT.map(function (u) { var i = new Image(); i.src = u; return i; }) : [];   // whose card it is: the face over the letter
  var FACES = LIVE ? PD_ART.map(function (u) { var i = new Image(); i.onload = function () { shown = ''; if (TB.ready) wake(.1); }; i.src = u; return i; }) : [];
  function pic(n) { return IMG[n] ? Promise.resolve(IMG[n]) : new Promise(function (ok, no) { var i = new Image(); i.onload = function () { IMG[n] = i; ok(i); }; i.onerror = function () { no(new Error(n)); }; i.src = 'art/' + (A0.dir || '') + n + '.webp?v=' + A0.v; }); }
  function side() { return innerWidth < innerHeight * 1.05 ? 'phone' : 'laptop'; }
  var OFFS = REAL && !LIVE && OFF && A0.passes && A0.passes[OFF] !== undefined;   // the proof: the table and the runners of my turn without this pass (phone only)
  TB.load = function (s) { s = s || side(); return loadAll(s).then(function (r) { if (!OFFS || s !== 'phone') return r; var R = A0.passes[OFF]; return Promise.all(['pass-' + OFF].concat(R ? 'passr-' + OFF : []).map(pic)).then(function () { IMG['phone-sun'] = IMG['pass-' + OFF]; }); }); };
  /* no 3D on this machine: the painted runners take over */
  function runners() { if (!LIVE || PDLive.ready) return LIVE ? null : pic('racers'); PDLive.lost = plain; return PDLive.load('art/real/runners.bin?v=' + PD_RUN_V, PD_RUN).catch(function (e) { TB.why = e.message; return plain(); }); }
  function plain() { var s = P === A0.laptop ? 'laptop' : P ? 'phone' : side(); return Promise.all(['racers', s + '-sun', s + '-shade'].map(pic)).then(function () { LIVE = false; LAY = .564 * RS; A.forEach(function (a) { a.y = a.y0 = a.i * LAY; }); if (TB.box) stage(TB.box); wake(.3); }); }
  function lt() { return LIVE ? '-light' : ''; }   // the live picture takes the light before the film curve
  function loadAll(s) { return Promise.all([s + '-sun' + lt(), s + '-shade' + lt(), 'props'].concat(A0[s].steam ? 'steam' : []).map(pic).concat(runners())); }

  /* ---- places ---- */
  function sq(v) { return Math.sign(v) * Math.pow(Math.abs(v), 2 / (P.e || 2)); } function sn(v) { return Math.sign(v) * Math.pow(Math.abs(v), 2 - 2 / (P.e || 2)); }   // e: how square the ring is, 2 is an ellipse
  function ringed() { var n = 720, i, x0, z0; len = [0]; for (i = 1; i <= n; i++) { var a = i / n * TAU, b = (i - 1) / n * TAU; len[i] = len[i - 1] + Math.hypot(P.rx * (sq(Math.sin(a)) - sq(Math.sin(b))), P.rz * (sq(Math.cos(a)) - sq(Math.cos(b)))); } }
  function pos(s) { var n = 720, d = (((s - 8) / 16) % 1 + 1) % 1 * len[n], i = 0; while (len[i + 1] < d) i++; var a = (i + (d - len[i]) / (len[i + 1] - len[i])) / n * TAU; return { x: P.rx * sq(Math.sin(a)), z: P.rz * sq(Math.cos(a)), yaw: Math.atan2(sn(Math.sin(a)) / P.rx, sn(Math.cos(a)) / P.rz) }; }
  function base(x, y, z) { var C = P.cam, a = y - C.o[1], b = z - C.o[2], d = -(a * C.z[1] + b * C.z[2]); return [C.cx + C.f * (x - C.o[0]) / d, C.cy - C.f * (a * C.y[1] + b * C.y[2]) / d, C.f / d]; }
  function at(x, y, z) { var q = base(x, y, z); return [q[0] * v.k + v.x, q[1] * v.k + v.y, q[2] * v.k]; }   // third: points a unit there
  function spot(s, y) { var p = pos(s); return [p.x, P.top + (y || 0), p.z - BACK]; }

  /* ---- the clock ---- */
  function wake(sec) { busyTo = Math.max(busyTo, now + (sec || .4)); idleTo = performance.now() + 20000; if (!raf && TB.ready) { last = 0; raf = requestAnimationFrame(tick); } }
  TB.wake = wake;
  function job(dur, f) { return new Promise(function (ok) { jobs.push({ t: now, d: still ? .001 : dur, f: f || function () { }, ok: ok }); wake(dur + .1); }); }
  TB.wait = function (sec) { return new Promise(function (ok) { jobs.push({ t: now, d: sec, f: function () { }, ok: ok, w: 1 }); wake(0); }); };
  TB.drop = function () { jobs = []; };
  function tick(t) {
    raf = 0; if (document.hidden) return; var dt = last ? Math.min(.1, (t - last) / 1000) : .016; last = t; now += dt * TB.speed;
    var moving = go || jobs.some(function (j) { return !j.w; }) || now < busyTo;
    jobs.slice().forEach(function (j) { var u = clamp((now - j.t) / j.d); j.f(u); if (u >= 1) { jobs.splice(jobs.indexOf(j), 1); j.ok(); } });
    if (t - lastDraw > (moving ? 15 : still ? 1e9 : 110)) { if (moving && LIVE) pace(t - lastDraw); if (!SKIP || !(steps++ % SKIP)) draw(); lastDraw = t; }
    if (moving || jobs.length || !still && performance.now() < idleTo) raf = requestAnimationFrame(tick);
  }
  /* a weak machine: the live picture is drawn once a little smaller and enlarged, letters stay sharp; still too slow: painted runners. ?q=1 holds the full size */
  var SKIP = +QS.get('draw') || 0, steps = 0;   // ?draw=50: only every 50th picture, for the robots that play whole games
  var slow = [], fine = +QS.get('fine') || 1;
  function pace(ms, test) { if (!test && QS.get('q') || ms > 1500) return; slow.push(ms); if (slow.length < 12) return; ms = slow.sort(function (a, b) { return a - b; })[6]; slow = []; if (ms > 40 && fine > .75) { fine *= .72; lay(); } else if (ms > 110) { TB.why = 'too slow'; plain(); } }
  function lay() { shown = ''; PDLive.stage(P, v, WW, HH, dpr * fine, IMG[(P === A0.phone ? 'phone' : 'laptop') + '-sun-light'], IMG[(P === A0.phone ? 'phone' : 'laptop') + '-shade-light'], Array.from({ length: 16 }, function (_, i) { return pos(i + 1); }), P !== A0.phone); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && TB.ready) { stage(TB.box); wake(jobs.length || go ? 0 : .3); } });

  /* ---- stacks ---- */
  function cur(a) { return still ? a.y : lerp(a.y0, a.y, ease((now - a.T) / .26)); }
  function level(L, up, dy) { L.forEach(function (id, i) { var a = A[id], y = cur(a) + (dy || 0); a.i = i + (up || 0); a.n = L.length + (up || 0); a.y0 = y; a.y = a.i * LAY; a.T = now; }); }
  function put(track) { st = {}; go = null; fx = {}; track.forEach(function (s, slot) { if (!s) return; st[slot] = s.split('').map(Number); st[slot].forEach(function (id, i) { A[id] = { slot: slot, y: i * LAY, y0: i * LAY, T: -9, i: i, n: s.length }; }); }); }

  /* ---- one picture ---- */
  function sprite(img, name, p, s, o) {   // s: size, o: r roll, sq squash, flip, y0 turning point above the ground
    var r = SH[name], u = OFFS && img === 'racers' && A0.passes[OFF][name]; if (u && IMG['passr-' + OFF]) { r = u; img = 'passr-' + OFF; } if (!r) { TB.err = 'no picture ' + name; return; } o = o || {}; var k = p[2] / A0.px * (s || 1), h = (o.y0 || 0) * A0.px, sq = o.sq || 0;
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * p[0], dpr * p[1]); if (o.r) { c.translate(0, -h); c.rotate(o.r); c.translate(0, h); } c.scale((o.flip ? -1 : 1) * (1 + sq * .55), 1 - sq); c.drawImage(IMG[img], r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]);
  }
  function shadow(m, name, x, y, z, yr, s) {   // the outline seen by the sun, laid down on the height yr
    var S = P.sun, r = SW.s[name], b = SW.b, u = SW.u; if (!r) return; s = s || 1;
    function to(p, q) { p *= s; q *= s; var t = (yr - y - q * u[1]) / S[1]; return at(x + p * b[0] + q * u[0] + t * S[0], yr, z + p * b[2] + q * u[2] + t * S[2]); }
    var q0 = at(x, y, z), o = to(0, .6), a = to(.3, .6), e = to(-.3, .6), f = to(0, 1), g = to(0, .2), i = 1 / SW.px, ux = (a[0] - e[0]) / .6 * i, uy = (a[1] - e[1]) / .6 * i, wx = -(f[0] - g[0]) / .8 * i, wy = -(f[1] - g[1]) / .8 * i, j = -.6 * SW.px;
    m.setTransform(ux, uy, wx, wy, o[0] - wx * j, o[1] - wy * j); m.drawImage(IMG.props, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
  }
  function blot(x, y, z, w, a) { if (OFF === 5 || OFF === 6) return; var p = at(x, y, z), g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(38,16,4,' + a + ')'); g.addColorStop(.55, 'rgba(38,16,4,' + a * .6 + ')'); g.addColorStop(1, 'rgba(38,16,4,0)'); c.setTransform(dpr * w * p[2], 0, 0, dpr * w * p[2] * .6, dpr * p[0], dpr * p[1]); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }
  /* neighbours, one of them a pile: every second one steps to the pan, the others outward, so that two piles never read as one tower */
  function aside(a) { var f = function (s) { return (st[s] || []).length; }, s = a.slot, on = s > 1 && s < 16 && f(s) && (f(s - 1) && f(s) + f(s - 1) > 2 || f(s + 1) && f(s) + f(s + 1) > 2) ? (s % 2 ? -.22 : .22) : 0; if (still || a.off === undefined) a.off = on; else a.off += (on - a.off) * Math.min(1, .16 * TB.speed); return a.off; }
  function look(id) {   // where a racer is now and which picture it shows
    var a = A[id], g = go && go.g.indexOf(id) >= 0 ? go : null, i = a.i, n = a.n, y = cur(a), p = pos(g ? g.slot : a.slot), o = { id: id, i: i, x: p.x, z: p.z - BACK, y: P.top + y, s: RS * room4(g ? g.slot : a.slot, n), z0: p.z + (g ? .02 : 0), r: 0, sq: 0, flip: false, dx: 0 }, ld = fx.land, ht = fx.hit, up = mood[id] === 'up' && i === n - 1, dt, sway = 0, t = now;
    if (g) { o.y += g.y + (n > 1 && g.type !== 'slide' ? LEG * (i ? 1 : 0) : 0); var step = g.type === 'slide' ? 0 : (g.u < .5) === (g.odd === 1); sway = g.type === 'stick' ? .12 * Math.sin(t * 26) : g.type === 'slide' ? (LIVE ? -.12 : -.5) * Math.sin(clamp((g.u - .38) / .62) * Math.PI) : .30 * Math.sin(g.u * Math.PI * 2);
      o.p = n === 1 ? (g.type === 'slide' ? 'up' : step ? 'run1' : 'run2') : i === 0 ? (g.type === 'slide' ? 'load' : step ? 'car1' : 'car2') : i === n - 1 ? 'whee' : 'load'; var d = pos(g.slot + .02 * g.dir).x - p.x; o.flip = n > 1 && i ? false : d < 0; if (g.type === 'hop') o.sq = g.u < .2 ? .20 * Math.sin(g.u / .2 * Math.PI) : -.07 * Math.sin((g.u - .2) / .8 * Math.PI); if (n === 1) o.r = (d < 0 ? 1 : -1) * (g.type === 'slide' ? .22 : 0); }
    else {
      o.p = n === 1 ? (up ? 'up' : 'stand') : i < n - 1 ? 'load' : up ? 'whee' : 'ride'; if (LIVE && go && i === n - 1 && (go.dst === a.slot && go.u > .30 || go.src === a.slot && go.u < .35)) o.p = 'load';   // ducks before somebody lands on it
      if (ld && ld.slot === a.slot && !still) { dt = t - ld.T; if (dt < 2.4) { sway = .62 * Math.exp(-2.2 * dt) * Math.sin(dt * 8.2); o.sq = .26 * Math.exp(-6 * dt) * Math.cos(dt * 13 - i * .5); if (n > 1 && i === n - 1 && dt < .9) o.p = 'whee'; } }
      if (ht && ht.slot === a.slot && t - ht.T < .5) o.sq = .24 * Math.exp(-7 * (t - ht.T)) * Math.cos((t - ht.T) * 14 - i * .5);
      if (!still) { o.sq += .010 * Math.sin(t * 2.1 + a.slot * 1.7 + i * .5); sway += (n > 1 ? .03 : .012) * Math.sin(t * 1.6 + a.slot); if (up) { o.y += Math.abs(Math.sin(t * 5)) * .10; } }
    }
    if (LIVE && !g && P === A0.phone) { var w0 = aside(a); o.x += Math.sin(p.yaw) * w0; o.z += Math.cos(p.yaw) * w0; o.z0 += Math.cos(p.yaw) * w0; }
    if (mood[id] === 'down' && !g && i === n - 1) o.r += .07;
    if (!g && ld && ld.slot !== a.slot && !still && (dt = t - ld.T - .02 * Math.abs(ld.slot - a.slot)) > 0 && dt < .34) o.y += .13 / (1 + .35 * Math.abs(ld.slot - a.slot)) * Math.sin(dt / .34 * Math.PI) * ld.w;   // a heavy landing lifts the others for a moment
    o.y = P.top + (o.y - P.top) * (o.s / RS); o.dx = sway * i * .15 + (n > 1 ? (i % 2 ? .045 : -.03) : 0); o.r += sway * (i ? .10 : n === 1 ? .10 : .02); o.v = Math.atan2(P.cam.o[1] - o.y, P.cam.o[2] - o.z) * 57.3 < VW[2] ? VW[0] : VW[1]; if (LIVE) alive(o, a, g); return o;
  }
  /* the body drawn live: which way it turns, where its eyes go, when it blinks, how it breathes. In a stack each one sits a little behind and beside the one below */
  function alive(o, a, g) {
    var t = still ? 0 : now, i = o.i, q = pos(a.slot + .02), p = pos(a.slot), to; if (!g && /load|ride|whee/.test(o.p)) o.z -= .08;  var bl = (t * .31 + o.id * .37) % 1; if (a.n > 1) { o.z -= i * .25 * o.s; o.lean = .38; o.y += .04 * o.s; o.dx += (i % 2 ? .07 : -.05) * o.s; }
    if (g) { var h = pos(g.slot + .05 * g.dir), e = pos(g.slot); o.yaw = Math.max(-1, Math.min(1, Math.atan2(h.x - e.x, h.z - e.z + .0001))) * (a.n > 1 ? .4 : .85); if (g.type === 'slide') o.yaw *= .4; o.ph = (g.odd + g.u) * Math.PI; to = pos(g.slot + g.dir * 1.6); to = [(to.x - o.x) * 1.5, 5, to.z - o.z + 5]; }
    else { o.yaw = (a.n > 1 ? .05 : .16) * (q.x > p.x ? 1 : -1) + (a.n > 1 ? .10 * (i % 2 ? -1 : 1) : 0); if (go) { var m = pos(go.slot); to = [m.x - o.x, go.y + 3 - o.y, m.z - o.z + 3.5]; } else if (die) to = [die.x - o.x, die.y + 2 - o.y, die.z - o.z + 3]; else { var k = Math.floor(t * .22 + o.id * .7) % 3; to = k === 1 ? [-o.x, .2, 3 - o.z * .3] : k === 2 ? [(q.x - p.x) * 40, 5, 6] : [-.15 * o.x, 11, 9]; } }
    var du = /load|car/.test(o.p) ? 1 : 0; a.duck = still || a.duck === undefined || a.dt > now ? du : du + (a.duck - du) * Math.exp(-14 * (now - a.dt)); a.dt = now; o.duck = a.duck;   // down and up again in a few pictures, never at once
    o.yaw += .02 * Math.sin(t * .9 + o.id * 2); o.look = to; o.lid = bl > .972 ? 1.1 : mood[o.id] === 'down' ? .5 : o.id === 5 && !g ? .22 : 0; o.br = Math.sin(t * 2.1 + o.id * 1.7);
  }
  /* a stack that would reach the cards at the top of the page is shown a little smaller */
  function room4(slot, n) { if (n < 2 || !TB.box) return 1; var most = LIVE ? .845 : 1, p = pos(slot), q = at(p.x, P.top, p.z - BACK); return Math.max(.5, Math.min(most, (q[1] - (LIVE && WW > 899 && q[0] > 420 ? 6 : TB.box[1]) + 4) / ((n * LAY + (LIVE ? 1 : .5)) * q[2] * (LIVE ? .90 : .82)))); }
  function draw() {
    frames++; var L = A.map(function (_, id) { return look(id); }), t = now, i; if (LIVE) return whole(L); c = cv.getContext('2d'); var m = mask.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0);
    /* shadows: every outline into one mask, then the picture without sun shows through it */
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mask.width, mask.height); var yr = P.top; if (OFF === 6) m.globalAlpha = 0; else m.globalAlpha = 1;
    L.forEach(function (o) { shadow(m, 's' + (o.id > 4 ? 5 : 0) + '-' + o.p, o.x + o.dx, o.y, o.z, yr, o.s); }); shadow(m, 's-cup', P.cup[0] + cup.x, cup.y, P.cup[1], 0, CS); D().forEach(function (d) { shadow(m, 's-die', d.x, d.y, d.z, 0, d.s * DS); });
    if (P.steam && !REAL) { var ma = at(P.steam[0] - .54, P.steam[1] - .10, P.steam[2]), mb = at(P.steam[0] + .54, .1, P.steam[2]); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.roundRect(ma[0], ma[1] - 4, mb[0] - ma[0], mb[1] - ma[1] + 6, 8); m.fill(); m.globalCompositeOperation = 'source-over'; }   // the mug stands up: a shadow on the cloth does not climb it
    var q = tmp.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(mask, 0, 0, tmp.width, tmp.height); q.globalCompositeOperation = 'source-in'; q.drawImage(dark, 0, 0); c.drawImage(tmp, 0, 0);
    glow.forEach(function (s) { lit(s); }); numbers(); arrows(); var S = []; Object.keys(naps).forEach(function (k) { S.push([pos(naps[k].at).z - .29, function () { nap(naps[k]); }]); });
    if (now < cards) ['first', 'last'].forEach(function (on) { piles[on].slice().sort(function (a, b) { return !a.s - !b.s; }).forEach(function (e, i) { S.push([P[on][1] - .9 + i * .001, function () { raceCard(on, e, i); }]); }); });
    S.push([P.cup[1], function () { blot(P.cup[0], 0, P.cup[1], .55 * CS, .30 * (1 - clamp(cup.y))); sprite('props', 'cup', at(P.cup[0] + cup.x, cup.y, P.cup[1]), CS, { r: cup.r, y0: .45 }); inside(); }]);
    D().forEach(function (d) { S.push([d.z + (d.top ? .4 : 0), function () { if (d.y < .2) blot(d.x, 0, d.z, .42 * d.s * DS, .35); sprite('props', d.pic, at(d.x, d.y, d.z), d.s * DS, { r: d.r || 0 }); }]); });
    L.forEach(function (o) { S.push([o.z0 + o.i * .001 + (go && go.g.indexOf(o.id) >= 0 && go.over ? .5 : 0), function () { if (!o.i) { var h = o.y - P.top, d = 1 - h * 2; if (d > 0) { if (REAL) blot(o.x + .16, P.top, o.z + .05, .74 * o.s, .5 * d); blot(o.x + .05, P.top, o.z + .04, .78 * o.s, .55 * d); if (/stand|up|run|car/.test(o.p)) blot(o.x, P.top, o.z + .05, .42 * o.s, .75 * d); else blot(o.x + .03, P.top, o.z + .10, .70 * o.s, .60 * d); } if (back.some(function (b) { return A[b].slot === A[o.id].slot; }) && !go) lit(A[o.id].slot, 1); } sprite('racers', o.id + '-' + o.p + '-' + o.v, at(o.x + o.dx, o.y, o.z), o.s, { r: o.r, sq: o.sq, flip: o.flip, y0: o.p === 'stand' || o.p === 'up' ? 0 : .2 }); }]); });
    var K = L.filter(function (o) { return o.id < 5; }).sort(function (a, b) { return A[b.id].slot - A[a.id].slot || b.i - a.i; })[0]; if (K && !go) S.push([99, function () { crown(K); }]); if (!go) L.forEach(function (o) { if (o.id > 4) S.push([98, function () { backflag(o); }]); });
    S.push([99, function () { bets(L); }]); if (P.steam) S.push([P.steam[2] + .3, steam]); S.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { s[1](); }); strands(); puffs(); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  /* the live look: what lies flat goes into the picture of light (sent again only when it changed), what flies in front of the runners is drawn over it */
  function whole(L) {
    var dice = D(), low = dice.filter(function (d) { return !d.top; }), mine = go ? [] : back.map(function (b) { return A[b].slot; }), cardsOn = now < cards, slide = go && fx.lift, m;
    var key = JSON.stringify([low, cup, naps, glow, mine, cardsOn && piles, slide && slide.k, die && [die.x, die.y, die.z, die.d], Object.keys(st).filter(function (k) { return st[k].length; }), glow.length || mine.length ? Math.round(now * 12) : 0]), fresh = key !== shown;
    if (fresh) { shown = key; m = mask.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mask.width, mask.height); if (OFF !== 6) { shadow(m, 's-cup', P.cup[0] + cup.x, cup.y, P.cup[1], 0, CS); dice.forEach(function (d) { shadow(m, 's-die', d.x, d.y, d.z, 0, d.s * DS); }); }
      c = flat.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, flat.width, flat.height); glow.forEach(function (s) { lit(s); }); mine.forEach(function (s) { lit(s, 1); }); numbers(); arrows(); if (slide && naps[slide.k].side === 'syrup') run(naps[slide.k].at); var S = [];
      Object.keys(naps).forEach(function (k) { S.push([pos(naps[k].at).z - .29, function () { nap(naps[k]); }]); });
      if (cardsOn) ['first', 'last'].forEach(function (on) { piles[on].slice().sort(function (a, b) { return !a.s - !b.s; }).forEach(function (e, i) { S.push([P[on][1] - .9 + i * .001, function () { raceCard(on, e, i); }]); }); });
      S.push([P.cup[1], function () { blot(P.cup[0], 0, P.cup[1], .55 * CS, .30 * (1 - clamp(cup.y))); sprite('props', 'cup', at(P.cup[0] + cup.x, cup.y, P.cup[1]), CS, { r: cup.r, y0: .45 }); inside(); }]);
      low.forEach(function (d) { S.push([d.z, function () { if (d.y < .2) blot(d.x, 0, d.z, .42 * d.s * DS, .35); sprite('props', d.pic, at(d.x, d.y, d.z), d.s * DS, { r: d.r || 0 }); if (!d.top) whose(d); }]); }); S.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { s[1](); }); if (low.length) { var h = P === A0.phone ? at(low[0].x + .12, .1, low[0].z - .82) : at(P.out[0][0] + .9, .1, low[0].z + 1.72), hk = h[2] * dpr * .0036; c.setTransform(hk, 0, 0, hk, dpr * h[0], dpr * h[1]); c.font = '100px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(16,10,7,.62)'; c.beginPath(); c.roundRect(-262, -62, 524, 118, 40); c.fill(); c.fillStyle = '#0ff'; c.fillText(low.length + ' of 5 ran', 0, 0); } c.setTransform(1, 0, 0, 1, 0, 0); }
    var p = PDLive.draw(L, now, flat, mask, fresh); c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(p, 0, 0, cv.width, cv.height);
    Object.keys(naps).forEach(function (k) { if (!(go && Math.abs(go.slot - naps[k].at) < .6)) tagNap(naps[k]); }); strands(); dice.forEach(function (d) { if (d.top) { if (d.y < .2) blot(d.x, 0, d.z, .42 * d.s * DS, .35); sprite('props', d.pic, at(d.x, d.y, d.z), d.s * DS, { r: d.r || 0 }); } });
    var K = L.filter(function (o) { return o.id < 5; }).sort(function (a, b) { return A[b.id].slot - A[a.id].slot || b.i - a.i; })[0]; if (K && !go) crown(K); if (!go) L.forEach(function (o) { if (o.id > 4) backflag(o); }); bets(L); if (slide) push(naps[slide.k].at, naps[slide.k].side === 'syrup' ? 1 : -1, ease((now - slide.T) / .22)); if (P.steam) steam(); puffs(); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function whose(d) { var i = d.ran != null ? d.ran : d.pic[1] === '5' ? 5 : d.pic[1] === '6' ? 6 : +d.pic[1], f = FACES[i], p = P === A0.phone ? at(d.x + .62, .02, d.z + .12) : at(d.x, .02, d.z + .98), w = .56 * p[2]; if (!f || !f.naturalWidth) return; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(f, p[0] - w / 2, p[1] - w * .8, w, w); }   // the pancake a die ran for
  /* a napkin moves a stack: the card stays flat on its slice, the pack hops off it, lands on the syrup and slides on; arrows on the pan show where to */
  function run(s) { var i, q; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round'; [[.60, 'rgba(60,20,2,.28)', 0], [.50, 'rgba(92,32,3,.62)', 0], [.30, 'rgba(176,80,10,.38)', .04], [.07, 'rgba(255,226,168,.30)', -.13]].forEach(function (l) { c.beginPath(); for (i = 0; i <= 36; i++) { q = pos(s + i / 36); q = at(q.x + .07 * Math.sin(i * .43) + l[2], P.top + .03, q.z + .05); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.lineWidth = q[2] * l[0]; c.strokeStyle = l[1]; c.stroke(); }); }   // the syrup they slide on
  function push(s, d, u) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round'; for (var i = 0; i < 3; i++) { var e = s + d * (.42 + .2 * i), f = function (q) { var g = pos(q); return at(g.x - Math.sin(g.yaw) * 1.34, .2, g.z - Math.cos(g.yaw) * 1.34); }, a = f(e), b = f(e + d * .12), x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, w = a[2] * .17; x *= w / l; y *= w / l; c.globalAlpha = u * (.55 + .45 * Math.sin(now * 14 - i * 1.4)); c.beginPath(); c.moveTo(a[0] - x - y, a[1] - y + x); c.lineTo(a[0] + x * .4, a[1] + y * .4); c.lineTo(a[0] - x + y, a[1] - y - x); c.strokeStyle = '#3a1a05'; c.lineWidth = w * .75; c.stroke(); c.strokeStyle = d > 0 ? '#ffc93c' : '#cfc8ff'; c.lineWidth = w * .42; c.stroke(); } c.globalAlpha = 1; }
  function D() {   // all dice that can be seen
    var L = out.map(function (o, i) { var q = fx.land && !still ? (now - fx.land.T) / .3 : 1; return { x: P.out[i][0], z: P.out[i][1], y: q > 0 && q < 1 ? .10 * fx.land.w * Math.sin(q * Math.PI) : 0, s: .74, pic: face(o), ran: o.ran }; }); if (die) L.push({ x: die.x, y: die.y, z: die.z, s: die.s, r: die.r || 0, top: 1, pic: die.spin >= 0 ? 't' + die.d + '-' + (die.spin | 0) % 5 : face(die) }); return L;
  }
  function inside() {   // the dice that are still in the cup, seen through its mouth
    var u = A0.px, n = 0; c.save(); c.beginPath(); REAL ? c.ellipse(0, -.60 * u, .435 * u, .325 * u, 0, 0, TAU) : c.ellipse(0, -.725 * u, .445 * u, .255 * u, 0, 0, TAU); c.clip();
    [0, 1, 2, 3, 4, 5].forEach(function (d) { if (die && die.d === d || out.some(function (o) { return o.d === d; })) return; var r = SH['t' + d + '-' + (d * 2 + n) % 5], a = n * 2.4 + .6, j = cup.y ? Math.sin(now * 38 + d * 2) * .05 : 0, x = Math.cos(a) * .22 + j, y = (REAL ? -.59 : -.66) + Math.sin(a) * .12 - Math.abs(j) * 1.5, k = .60; c.drawImage(IMG.props, r[0], r[1], r[2], r[3], x * u - r[4] * k, y * u + .10 * u - r[5] * k + .05 * u, r[2] * k, r[3] * k); n++; });
    c.restore();
  }
  function face(o) { return 'd' + (o.d < 5 ? o.d : o.light ? 6 : 5) + '-' + o.n; }
  function napAt(s, up) { var p = pos(s); return at(p.x, P.top + (up || 0), p.z - (REAL ? .34 : .20)); }   /* at the back of its slice */
  function nap(n) { var p = pos(n.at), h = clamp(n.lift || 0); blot(p.x, P.top, p.z - (REAL ? .34 : .20), .60 * HALF / .62, .45 * (1 - h)); sprite('props', 'n' + ws(n.s) + '-' + n.side, napAt(n.at, n.lift), .86 * HALF / .62 * (LIVE ? .85 : 1), { r: h * .12 }); if (REAL && !LIVE) tagNap(n); }   // to the back of its slice: the number stays free
  function tagNap(n) {   // big and flat: what it does to whoever stops here, and whose it is
    var q = napAt(n.at, (n.lift || 0) + .16), k = q[2] * dpr * .0062, f = SEATS[ws(n.s)], on = n.side === 'syrup'; c.setTransform(k, 0, 0, k, dpr * q[0], dpr * q[1]); c.beginPath(); c.roundRect(-100, -38, 200, 76, 20); c.fillStyle = n === naps.ghost ? '#0f5552' : on ? '#8a3c00' : '#33208a'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff6df'; c.stroke(); c.font = '58px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(n === naps.ghost ? '?' : on ? '1 on' : '1 back', 0, 3, 182); if (f && f.naturalWidth) c.drawImage(f, -44, -128, 88, 96); }
  /* the two waffles run the other way round: a small paper flag with an arrow back stands beside each */
  function next(id) { return !out.some(function (d) { return d.d === 5; }) && [true, false].some(function (l) { return +PancakeDerby.inner.waffle(TB.track(), l)[0] === id; }); }   // may this waffle run now? Only then it carries the flag
  /* my own face beside every pancake I bet on, at its height in the pile */
  function bets(L) { var f = SEATS[0]; if (go || near || !f || !f.naturalWidth) return; L.forEach(function (o) { if (back.indexOf(o.id) < 0) return; var q = at(o.x + o.dx - Math.sign(o.x || 1) * .80 * o.s / RS, o.y + (A[o.id].n > 1 ? .26 : .50) * o.s, o.z + .1), w = .46 * q[2]; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); c.arc(q[0], q[1], w * .62, 0, TAU); c.fillStyle = '#171412d9'; c.fill(); c.lineWidth = w * .09; c.strokeStyle = '#ffcf4a'; c.stroke(); c.drawImage(f, q[0] - w * .5, q[1] - w * .56, w, w * 1.09); }); }
  function backflag(o) { if (!next(o.id)) return;   // a paper arrow on a stick, like the flag in a sandwich: its shape is the arrow, so that nobody takes it for a button
    var q = at(o.x + o.dx - Math.sign(o.x || 1) * .60, P.top + (o.y - P.top) * .9 + .30, o.z + .10), k = q[2] * dpr * .0085, d = pos(A[o.id].slot - .25), p = pos(A[o.id].slot), r = Math.atan2(at(d.x, 0, d.z)[1] - at(p.x, 0, p.z)[1], at(d.x, 0, d.z)[0] - at(p.x, 0, p.z)[0]), way = function () { c.beginPath(); [[-26, -10], [6, -10], [6, -20], [30, 0], [6, 20], [6, 10], [-26, 10], [-17, 0]].forEach(function (v, i) { i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }); c.closePath(); };
    c.setTransform(k, 0, 0, k, dpr * q[0], dpr * q[1]); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#5a3a1c'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 42); c.lineTo(0, -36); c.stroke(); c.strokeStyle = '#d2a468'; c.lineWidth = 3.4; c.stroke();
    c.translate(0, -34); c.rotate(r); c.save(); c.shadowColor = 'rgba(20,8,0,.6)'; c.shadowBlur = 5 * k; c.shadowOffsetX = 2 * k; c.shadowOffsetY = 4 * k; way(); c.fillStyle = '#f2e2bd'; c.fill(); c.restore(); way(); c.strokeStyle = '#a3271a'; c.lineWidth = 4; c.stroke(); }
  function cardAt(on) { return REAL && P === A0.phone ? [on === 'first' ? -.78 : .78, P.rz - 2.75] : REAL ? [P[on][0], 2.1] : P[on]; }   // phone: the free near end of the pan, not among the dice
  function raceCard(on, e, i) {   // a race bet: whose it is, and under the pile what it says
    var A1 = cardAt(on), q = at(A1[0] + (i % 3 - 1) * .05, .12 + i * .035 + (e.y || 0), A1[1] - .14 + (i % 2) * .04), f = SEATS[ws(e.s)], h, k; sprite('props', 'c' + ws(e.s), q, 1); if (f && f.naturalWidth) c.drawImage(f, -.27 * A0.px, -.33 * A0.px, .54 * A0.px, .54 * A0.px);
    h = at(A1[0], .1, A1[1] - .80); k = h[2] * dpr * .0036; c.setTransform(k, 0, 0, k, dpr * h[0], dpr * h[1]); c.font = '74px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(16,10,7,.62)'; c.beginPath(); c.roundRect(-196, -128, 392, 176, 36); c.fill(); c.fillStyle = LIVE ? '#0ff' : '#ffe9c4'; var L = piles[on], mine = L.some(function (b) { return !b.s; }); c.fillText(mine ? L.length > 1 ? 'You and ' + (L.length - 1) + ':' : 'You bet:' : PDW.P(L[L.length - 1].s) + (L.length > 1 ? ' too:' : ' bets:'), 0, -80, 370); c.fillText(on === 'first' ? 'who wins' : 'who is last', 0, 0, 370); }
  function crown(o) {   // who leads, seen at a glance
    var high = at(o.x + o.dx, o.y + 1.76 * o.s, o.z)[1] < (TB.box ? TB.box[1] : 60) - 4;
    if (high || A[o.id].i < A[o.id].n - 1) { var b = at(o.x + o.dx - Math.sign(o.x || 1) * .74 * o.s / RS * .8, o.y + .16, o.z + .3); if (LIVE && SH.crown) return sprite('props', 'crown', b, .62, { r: -.10 }); return gold(b); }   // somebody lies on the leader (a waffle): or no room under the score: the crown stands beside its own face
    if (LIVE && SH.crown) return sprite('props', 'crown', at(o.x + o.dx, o.y + (A[o.id].n > 1 ? .98 + PDLive.hi(o.id) : 1.92 + PDLive.hi(o.id) * .5) * o.s + (still ? 0 : .02 * Math.sin(now * 2.2)), o.z), .62, { r: .10 });
    var q = at(o.x + o.dx, o.y + (LIVE && A[o.id].n > 1 ? .95 + PDLive.hi(o.id) : (o.i ? 1.2 : 1.52) + (LIVE ? .30 + PDLive.hi(o.id) * .5 : REAL ? .34 : 0)) * o.s, o.z); gold(q);
  }
  function gold(q) { var k = q[2] * (LIVE ? .155 : .20) * dpr, i; c.setTransform(k, 0, 0, k, dpr * q[0], dpr * (q[1] + (still ? 0 : Math.sin(now * 2.2) * 1.5))); c.beginPath(); [[-1.1, 0], [-1.25, -1.15], [-.55, -.55], [0, -1.45], [.55, -.55], [1.25, -1.15], [1.1, 0]].forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.lineJoin = 'round'; c.lineWidth = .34; c.strokeStyle = '#3a1a05'; c.stroke(); c.fillStyle = '#ffd23f'; c.fill(); c.fillStyle = '#fff2b0'; c.fillRect(-1, -.26, 2, .16);
  }
  function arrows() { if (LIVE) return ways(); if (P !== A0.phone && !REAL) return; for (var i = 0; i < 3; i++) { var x = -.3 + i * .3, z = P.rz - (LIVE ? P === A0.phone ? 2.2 : 1.7 : REAL ? 1.55 : 1.1), a = at(x - .08, .05, z - .14), b = at(x + .08, .05, z), d = at(x - .08, .05, z + .14); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineWidth = b[2] * .07; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = REAL ? '#8f7a62' : '#73819a'; c.stroke(); } }   // this way round
  function ways() { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = c.lineJoin = 'round'; [8, 0].forEach(function (s) { for (var i = -1; i < 2; i++) { var p = pos(s + i * .24), q = pos(s + i * .24 + .1), d = s ? P === A0.phone ? 1.62 : 1.5 : 1.75, l = Math.hypot(q.x - p.x, q.z - p.z), x = (q.x - p.x) / l * .13, z = (q.z - p.z) / l * .13, X = p.x - Math.sin(p.yaw) * d, Z = p.z - Math.cos(p.yaw) * d, a = at(X - x - z, .1, Z - z + x), b = at(X + x, .1, Z + z), e = at(X - x + z, .1, Z - z - x); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e[0], e[1]); c.lineWidth = b[2] * .075; c.strokeStyle = 'rgba(0,255,255,.9)'; c.stroke(); } }); }   // chalk on the pan: the way round, near and far
  function numbers() {   // printed on the sign of every slice; the older look: burnt into slices in use
    for (var s = 1; s <= 16; s++) { var on = (st[s] || []).length || glow.indexOf(s) >= 0; if (!on && !REAL) continue; var q = numAt(s), k = q[2] * dpr; c.setTransform(k, 0, 0, k * (REAL ? .96 : .74), dpr * q[0], dpr * q[1]); c.scale(.01, .01); c.font = (REAL ? 37 : 46) + 'px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = REAL ? '#1d1410' : 'rgba(34,12,3,.88)'; if (s === 1 && (st[17] || []).length) { c.font = '27px Lilita'; c.fillText('goal', 0, 1); } else c.fillText(s, 0, 2); }
  }
  function numAt(s) { if (REAL) { var g = P.tags[s - 1]; return at(g[0], .18, g[1] + .02); } var p = pos(s); return at(p.x, P.top + .02, p.z + .40); }   // REAL: on the enamel sign beside the slice, the same place in every picture (real/plan.py)
  function lit(s, soft) { if (s < 1 || s > 16) return; var p = pos(s), i, j, a = Math.cos(p.yaw), b = Math.sin(p.yaw), w = 1 + .05 * Math.sin(now * 4); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); if (REAL && P.slabs) P.slabs[s - 1].forEach(function (b, i) { var m = 1.05 * w; j = at(p.x + (b[0] - p.x) * m, P.top + .02, p.z + (b[1] - p.z) * m); i ? c.lineTo(j[0], j[1]) : c.moveTo(j[0], j[1]); }); else for (i = 0; i <= 40; i++) { var q = i / 40 * TAU, x = Math.cos(q), z = Math.sin(q), e = Math.pow(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(z), 4), -.25) * HALF * w, u = x * e, l = z * e; j = at(p.x + u * a + l * b, P.top + .02, p.z - u * b + l * a); i ? c.lineTo(j[0], j[1]) : c.moveTo(j[0], j[1]); } c.closePath(); if (soft) { c.shadowColor = '#ffd25a'; c.shadowBlur = 12 * dpr; c.strokeStyle = LIVE ? 'rgba(255,190,70,.45)' : 'rgba(255,214,110,.75)'; c.lineWidth = LIVE ? 5 : 2; c.stroke(); c.shadowBlur = 0; return; } c.globalCompositeOperation = 'overlay'; c.fillStyle = LIVE ? 'rgba(255,190,60,.20)' : 'rgba(255,196,60,.5)'; c.fill(); c.globalCompositeOperation = 'source-over'; c.lineJoin = 'round'; c.shadowColor = '#ffb400'; c.shadowBlur = 16 * dpr; c.strokeStyle = LIVE ? 'rgba(255,205,90,.6)' : '#ffe27a'; c.lineWidth = LIVE ? 4 : 2.5; c.stroke(); if (!LIVE) c.stroke(); c.shadowBlur = 0; }
  function steam() { if (still) return frameOf(5, .8); var t = now * 9, i = Math.floor(t), u = t - i; frameOf(i, 1 - u); frameOf(i + 1, u); }
  function frameOf(i, a) { var F = A0.steam, p = at(P.steam[0], P.steam[1], P.steam[2]), n = ((i % F.n) + F.n) % F.n, h = (REAL ? 4.6 : 1.75) * p[2], w = h * F.w / F.h; c.globalAlpha = a * (LIVE ? .07 : REAL ? .32 : .8); c.setTransform(dpr, 0, 0, dpr, dpr * p[0], dpr * p[1]); c.drawImage(IMG.steam, (n % F.c) * F.w, Math.floor(n / F.c) * F.h, F.w, F.h, -w / 2, -h * .97, w, h); c.globalAlpha = 1; }
  function strands() {   // syrup holds the feet for a moment
    if (!(fx.strand > .03) || !go) return; var f = spot(fx.at), g = spot(go.slot), i; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    for (i = 0; i < 4; i++) { var a = at(f[0] + (i - 1.5) * .22, P.top + .1, f[2] + (i % 2) * .2), b = at(g[0] + (i - 1.5) * .12, g[1] + go.y + .05, g[2] + .1), w = a[2] * .07 * fx.strand; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 4, b[0], b[1]); c.strokeStyle = '#7a3205'; c.lineWidth = w * 1.5; c.stroke(); c.strokeStyle = 'rgba(255,176,70,.85)'; c.lineWidth = w * .45; c.stroke(); }
  }
  function burst(slot, n) { if (still) return; var p = spot(slot), i; for (i = 0; i < n; i++) { var a = i * 2.4, s = .5 + (i * .37 % 1) * .9; bits.push({ x: p[0] + Math.cos(a) * .5, z: p[2] + Math.sin(a) * .45, vx: Math.cos(a) * s, vz: Math.sin(a) * s * .7, vy: 1.4 + (i * .61 % 1) * 1.3, T: now, r: .022 + (i * .29 % 1) * .035, c: ['#c98739', '#e9bd74', '#7d451a'][i % 3] }); } }
  function puffs() { var d = puff && !still ? (now - puff.T) / .7 : 1, q, i, n = REAL ? 11 : 9, z = REAL ? puff && puff.k : 1, al = REAL ? .72 : .42; if (d < 1) for (q = spot(puff.slot), i = 0; i < n; i++) { var g = i / n * TAU + (REAL ? i * i * .7 : 0), e = (.55 + .55 * ease(d)) * z * (REAL ? .9 + .3 * (i * .37 % 1) : 1), u = at(q[0] + Math.cos(g) * e, P.top + .08 + d * (REAL ? .34 : .16) * (REAL ? .5 + i * .61 % 1 : 1), q[2] + Math.sin(g) * e * .8), w = (.16 + .26 * d) * u[2] * z, r = c.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(255,240,212,' + al * (1 - d) * (1 - d) + ')'); r.addColorStop(1, 'rgba(255,240,212,0)'); c.setTransform(dpr * w, 0, 0, dpr * w * (REAL ? .8 : .62), dpr * u[0], dpr * u[1]); c.fillStyle = r; c.fillRect(-1, -1, 2, 2); }
    bits = bits.filter(function (b) { return now - b.T < (b.life || .85); }); c.setTransform(dpr, 0, 0, dpr, 0, 0); bits.forEach(function (b) { var t = now - b.T, y = Math.max(0, (b.up || 0) + b.vy * t - (b.life ? 2.6 : 4.6) * t * t), p = at(b.x + b.vx * t, P.top + y, b.z + b.vz * t); c.globalAlpha = clamp(((b.life || .85) - t) * 5); var w = b.r * p[2], g = c.createRadialGradient(p[0] - w * .4, p[1] - w * .5, 0, p[0], p[1], w * 1.2); g.addColorStop(0, b.life ? b.c : '#ffe2a6'); g.addColorStop(.35, b.c); g.addColorStop(1, b.life ? b.c : '#3a1a08'); c.fillStyle = LIVE ? g : b.c; c.beginPath(); if (LIVE) for (var k = 0; k < 6; k++) { var a = b.T * 7 + t * 9 + k, m = w * (.75 + .4 * Math.abs(Math.sin(k * 2.7 + b.T * 9))); c.lineTo(p[0] + Math.cos(a) * m, p[1] + Math.sin(a) * m * .85); } else c.ellipse(p[0], p[1], w * 1.2, w, b.T + t * 9, 0, TAU); c.fill(); }); c.globalAlpha = 1; }

  /* ---- size: the ring gets the room between the rivals and my side ---- */
  function sheet(o, w, h) { o = o || document.createElement('canvas'); o.width = w; o.height = h; return o; }
  function stage(b) {
    var n = side(), i, X = [1e9, 1e9, -1e9, -1e9], K; if (!IMG[n + '-sun' + lt()]) { if (P) TB.load(n).then(function () { if (TB.box) stage(TB.box); wake(.4); }); n = n === 'phone' ? 'laptop' : 'phone'; }
    P = A0[n]; ringed(); K = P.cam; TB.reach = WW < 900 ? 36 : 60;
    function grow(x, y, z) { var q = base(x, y, z); X = [Math.min(X[0], q[0]), Math.min(X[1], q[1]), Math.max(X[2], q[0]), Math.max(X[3], q[1])]; }
    for (i = 1; i <= 16; i++) { var p = pos(i); grow(p.x - HALF - .04, 0, p.z + HALF); grow(p.x + HALF + .04, 0, p.z + HALF); grow(p.x, 1.6, p.z - .2); }
    v.k = Math.min((b[2] - b[0]) / (X[2] - X[0]), (b[3] - b[1]) / (X[3] - X[1])); v.k = Math.max(v.k, WW / K.w, HH / K.h); v.x = (b[0] + b[2]) / 2 - (X[0] + X[2]) / 2 * v.k; v.y = (b[1] + b[3]) / 2 - (X[1] + X[3]) / 2 * v.k; v.y += REAL ? -13 : Math.max(0, Math.min(30, (b[3] - b[1] - (X[3] - X[1]) * v.k) / 2)); v.x = Math.min(0, Math.max(WW - K.w * v.k, v.x)); v.y = Math.min(0, Math.max(HH - K.h * v.k, v.y));
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (WW * HH))); var w = Math.round(WW * dpr), h = Math.round(HH * dpr); sheet(cv, w, h); mask = sheet(mask, WW, HH); if (LIVE) { flat = sheet(flat, w, h); return lay(); } bg = sheet(bg, w, h); dark = sheet(dark, w, h); tmp = sheet(tmp, w, h);
    [[bg, '-sun'], [dark, '-shade']].forEach(function (e) { var x = e[0].getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(IMG[n + e[1]], v.x * dpr, v.y * dpr, K.w * v.k * dpr, K.h * v.k * dpr); });
  }

  /* ---- what the page asks ---- */
  TB.at = function (slot, h) { var p = pos(slot); return at(p.x, P.top + (h || 0), p.z).slice(0, 2); };
  TB.head = function (id) { var a = A[id]; return TB.at(a.slot, a.i * LAY + 1.2); };
  TB.pileAt = function (on) { return at(P[on][0], 0, P[on][1]).slice(0, 2); };
  TB.pick = function (x, y) { var best = 0, d = TB.reach || 34; for (var i = 1; i <= 16; i++) { var p = TB.at(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; best = i; } } return best; };
  TB.who = function (x, y) { var best = -1, d = 34; A.forEach(function (_, id) { var o = look(id), p = at(o.x + o.dx, o.y + (A[id].n > 1 ? .30 : .62) * o.s, o.z), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; best = id; } }); return best; };
  TB.mine = function (L) { back = L || []; wake(.1); };
  TB.onCup = function (x, y) { var p = at(P.cup[0], .45, P.cup[1]); return Math.hypot(p[0] - x, p[1] - y) < 34; };
  TB.pace = function (ms) { for (var i = 0; i < 12; i++) pace(ms, 1); };   // for the check: twelve pictures that took so long
  TB.numAt = numAt; TB.napAt = napAt; TB.frames = function () { return frames; }; TB.info = function () { return { frames: frames, ratio: dpr, k: v.k, set: P === A0.phone ? 'phone' : 'laptop', live: LIVE, fine: fine, why: TB.why, gl: LIVE ? PDLive.info() : null }; };

  /* ---- what the game calls ---- */
  TB.sync = function (G) { if (home) { near = false; home = null; stage(TB.box); } put(G.track); naps = {}; G.p.forEach(function (p, i) { if (p.nap) naps[i] = { s: i, at: p.nap.at, side: p.nap.side }; }); out = G.out.map(function (o) { return { d: o.d, n: o.n, light: o.light }; }); piles = { first: G.first.map(function (c) { return { s: c.s }; }), last: G.last.map(function (c) { return { s: c.s }; }) }; glow = []; mood = {}; bits = []; puff = null; die = null; cup = { x: 0, y: 0, r: 0 }; wake(.3); };
  TB.light = function (L) { glow = L || []; wake(.1); };
  TB.ghost = function (at, side) { if (at) naps.ghost = { s: 0, at: at, side: side || 'syrup', lift: .12 }; else delete naps.ghost; wake(.1); };
  TB.mood = function (o) { mood = o || {}; wake(1); };
  TB.lay = function (s, at, side) { delete naps.ghost; var n = naps[s] = { s: s, at: at, side: side, lift: 2 }; return job(.45, function (u) { n.lift = 2 * (1 - u * u); }).then(function () { TB.on('cloth'); }); };
  TB.bet = function (on, s) { var c = { s: s, y: 2 }; piles[on].push(c); cards = now + 3.4; return job(.45, function (u) { c.y = 2 * (1 - u * u); }).then(function () { TB.on('card'); }); };
  TB.shake = function (e) {
    var x0 = P.cup[0], z0 = P.cup[1]; TB.on('rattle');
    return job(.95, function (u) { var s = Math.sin(u * Math.PI); cup.y = s * .7; cup.x = Math.sin(u * 32) * .12 * s; cup.r = Math.sin(u * 32 + 1) * .22 * s; }).then(function () {
      var to = P.out[Math.min(5, out.length)]; die = { d: e.die, n: e.n, light: e.face === 'light', x: x0 + .4, y: .9, z: z0, s: .95, spin: 0 }; TB.on('die');
      return job(1.05, function (u) { var tp = Math.sin(clamp(u * 1.15) * Math.PI), f = clamp((u - .12) / .88), g = clamp((f - .2) / .66); cup.r = 1.15 * tp; cup.y = .25 * tp; cup.x = 0; if (!die) return; die.x = lerp(x0 + .4, to[0], Math.pow(f, .8)); die.z = lerp(z0, to[1], Math.pow(f, .8)); die.y = f < .2 ? .9 + 1.2 * f - 28.5 * f * f : .5 * Math.abs(Math.sin(g * Math.PI * 2.5)) * Math.pow(1 - g, 1.3); die.s = .95 + .10 * f; die.spin = f < .86 ? Math.pow(f, .7) * 16 : -1; die.r = f < .86 ? 0 : -.35 * (1 - (f - .86) / .14); });
    });
  };
  /* the waffle die goes to the waffle of its colour, then to the one that really runs */
  TB.point = function (id) { if (!die) return Promise.resolve(); die.ran = id; var o = look(id), a = [die.x, die.y, die.z], b = [o.x - Math.sign(o.x || 1) * 1.15, o.y + .75, o.z + .3]; return job(.5, function (u) { if (!die) return; var e = ease(u); die.x = lerp(a[0], b[0], e); die.y = lerp(a[1], b[1], e) + Math.sin(e * Math.PI) * .7; die.z = lerp(a[2], b[2], e); }); };
  TB.keep = function () { if (!die) return Promise.resolve(); var a = [die.x, die.z], b = P.out[Math.min(5, out.length)], o = { d: die.d, n: die.n, light: die.light, ran: die.ran }; return job(.35, function (u) { if (!die) return; die.x = lerp(a[0], b[0], ease(u)); die.z = lerp(a[1], b[1], ease(u)); die.y = Math.sin(u * Math.PI) * .4; die.s = lerp(1.05, .74, u); }).then(function () { out.push(o); die = null; }); };
  /* one unit runs: hop by hop over the heads of others; syrup = a slide, crumbs = stuck, then back underneath */
  TB.move = function (e) {
    var unit = [e.who].concat(e.carries), L = st[e.from] || [], i = L.indexOf(e.who), g = L.splice(i), y0 = i * LAY, dir = e.to > e.from ? 1 : -1, steps = [], under = e.why === 'crumbs', s = e.from; if (g.length !== unit.length) TB.err = 'unit';
    level(L); level(g, 0, -y0); g.forEach(function (id) { A[id].slot = e.to; });
    if (under) { steps.push(['stick', s, .6, 0]); if ((st[e.to] || []).length) level(st[e.to], g.length); steps.push(['hop', e.to, .5, 0]); }
    else while (s !== e.to) { s += dir; steps.push([e.why === 'syrup' ? 'slide' : 'hop', s, e.why === 'syrup' ? 1.15 : .46, (st[s] || []).length * LAY]); }
    go = { g: g, slot: e.from, y: y0, u: 0, type: 'hop', dir: dir, odd: 0, over: y0 > 0 }; if (e.why !== 'die') TB.on(e.why); fx.at = e.from; fx.lift = null; if (e.why !== 'die') Object.keys(naps).forEach(function (k) { if (naps[k].at === e.from) fx.lift = { k: k, T: now }; });
    var a = e.from, chain = Promise.resolve();
    steps.forEach(function (q, k) { chain = chain.then(function () { var from = a, yf = y0; if (go) { go.src = k ? from : 0; go.dst = q[1]; go.odd = k % 2; go.over = q[3] > 0 || yf > 0; } return job(q[2], function (u) { if (!go) return; go.u = u; go.type = q[0]; var h;
      if (q[0] === 'hop') { h = clamp((u - .12) / .88); go.y = lerp(yf, q[3], h) + Math.sin(h * Math.PI) * (.42 + Math.abs(q[3] - yf) * .45); go.slot = lerp(from, q[1], h); }
      else if (q[0] === 'slide') { var hop = clamp(u / .38), run = clamp((u - .38) / .62); go.slot = lerp(from, q[1], .36 * ease(hop) + .64 * (1 - Math.pow(1 - run, 2))); go.y = Math.sin(hop * Math.PI) * .75 + lerp(0, q[3], ease((run - .35) / .4)); fx.strand = u < .38 ? Math.sin(u / .38 * Math.PI) * .6 : 0; }
      else { h = u < .8 ? ease(u / .7) : 1 - ease((u - .8) / .2); go.slot = from - dir * h * .34; go.y = h * .16 + .02 * Math.sin(now * 60) * h; } }).then(function () { fx.strand = 0; a = q[1]; y0 = q[3]; fx.hit = { slot: a, T: now }; if (REAL && !y0) puff = { slot: a, T: now, k: .6 }; if (!y0) burst(a, 5 + 3 * g.length); TB.on(k === steps.length - 1 ? 'land' : 'hop'); }); }); });
    return chain.then(function () {
      var tgt = st[e.to] || (st[e.to] = []); go = null; fx.lift = null;
      if (under) { st[e.to] = g.concat(tgt); level(st[e.to]); } else { g.forEach(function (id) { var o = A[id], y = cur(o) + y0; o.y = o.y0 = y; o.T = -9; tgt.push(id); }); level(tgt); }
      st[e.to].forEach(function (id) { A[id].slot = e.to; }); fx.land = { slot: e.to, T: now, w: Math.min(1.5, .5 + .25 * st[e.to].length) }; burst(e.to, 8 + 4 * st[e.to].length); puff = { slot: e.to, T: now, k: 1 + .12 * st[e.to].length }; wake(1.6);
    });
  };
  /* the finish: the picture itself comes closer to a slice (k times the usual size), and goes back; only the live table can */
  TB.near = function (slot, k) { if (!LIVE) return Promise.resolve(); near = k > 1; var a = [v.k, v.x, v.y], b, K = P.cam; if (near) { k *= (home || a)[0] / v.k; var p = TB.at(slot, .7); b = [v.k * k, WW / 2 - (p[0] - v.x) * k, HH * (WW < HH ? .38 : .40) - (p[1] - v.y) * k]; b[1] = Math.min(0, Math.max(WW - K.w * b[0], b[1])); b[2] = Math.min(0, Math.max(HH - K.h * b[0], b[2])); home = home || a; } else { b = home; home = null; if (!b) return Promise.resolve(); } return job(near ? .55 : .4, function (u) { var e = ease(u); v.k = lerp(a[0], b[0], e); v.x = lerp(a[1], b[1], e); v.y = lerp(a[2], b[2], e); if (LIVE) lay(); }); };
  TB.party = function (slot, col) { if (still) return; var p = spot(slot); for (var i = 0; i < 70; i++) { var a = i * 2.4, s = .5 + (i * .37 % 1) * 1.9; bits.push({ x: p[0], z: p[2], vx: Math.cos(a) * s, vz: Math.sin(a) * s * .7, vy: 2.6 + (i * .61 % 1) * 2.6, T: now, r: .04 + (i * .29 % 1) * .04, c: [col, '#ffc93c', '#fff6df'][i % 3], life: 1.9, up: .8 }); } wake(2); };
  TB.newleg = function () { out = []; naps = {}; die = null; wake(.5); };
  TB.calm = function (v) { still = v; wake(.2); };
  TB.track = function () { var o = []; for (var i = 0; i < 18; i++) o.push((st[i] || []).join('')); return o; };
  TB.size = function (b) { TB.box = b; WW = innerWidth; HH = innerHeight; stage(b); wake(.5); };
  TB.start = function (o) { cv = o.canvas; cv.hidden = false; o.flat.hidden = true; TB.ready = true; TB.size(o.box); };
})();
