/* Pancake Derby: the table of the game (TB), film quality. The table is one path traced picture taken twice, with the sun and without it; where a shadow falls the page shows the
   second one, so shadows have the true colour of the room. Racers, dice, cup, napkins and cards are path traced pictures with alpha in the same light (film/bake).
   Plain 2D drawing, no WebGL. TB.sync(G) lays out any moment; the other calls play one event and give back a promise. */
(function () {
  'use strict';
  var A0 = window.PD_FILM, W = window.PDW, SH = A0.sheet, SW = A0.shadow, clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, lerp = function (a, b, u) { return a + (b - a) * u; }, ease = function (u) { u = clamp(u); return u * u * (3 - 2 * u); };
  var BACK = .30, LAY = .564, LEG = .3, TAU = Math.PI * 2, IMG = {}, P, cv, c, WW, HH, dpr = 1, v = { k: 1, x: 0, y: 0 }, bg, dark, mask, tmp, tint = {}, len, raf = 0, last = 0, lastDraw = 0, now = 0, busyTo = 0, idleTo = 0, jobs = [], still = false, frames = 0;
  var A = [], st = {}, go = null, fx = {}, mood = {}, naps = {}, out = [], piles = { first: [], last: [] }, die = null, cup = { x: 0, y: 0, r: 0 }, glow = [], bits = [];
  var TB = window.TB = { speed: 1, on: function () { }, flat: false, ready: false, err: '' };
  function pic(n) { return IMG[n] ? Promise.resolve(IMG[n]) : new Promise(function (ok, no) { var i = new Image(); i.onload = function () { IMG[n] = i; ok(i); }; i.onerror = function () { no(new Error(n)); }; i.src = 'art/' + n + '.webp?v=' + A0.v; }); }
  function side() { return innerWidth < innerHeight * 1.05 ? 'phone' : 'laptop'; }
  TB.load = function (s) { s = s || side(); return Promise.all([s + '-sun', s + '-shade', 'racers', 'props', 'steam'].map(pic)); };

  /* ---- places ---- */
  function ringed() { var n = 720, i, x0, z0; len = [0]; for (i = 1; i <= n; i++) { var a = i / n * TAU, b = (i - 1) / n * TAU; len[i] = len[i - 1] + Math.hypot(P.rx * (Math.sin(a) - Math.sin(b)), P.rz * (Math.cos(a) - Math.cos(b))); } }
  function pos(s) { var n = 720, d = (((s - 8) / 16) % 1 + 1) % 1 * len[n], i = 0; while (len[i + 1] < d) i++; var a = (i + (d - len[i]) / (len[i + 1] - len[i])) / n * TAU; return { x: P.rx * Math.sin(a), z: P.rz * Math.cos(a), yaw: Math.atan2(Math.sin(a) / P.rx, Math.cos(a) / P.rz) }; }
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
    if (t - lastDraw > (moving ? 15 : still ? 1e9 : 110)) { draw(); lastDraw = t; }
    if (moving || jobs.length || !still && performance.now() < idleTo) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && TB.ready) wake(jobs.length || go ? 0 : .3); });

  /* ---- stacks ---- */
  function cur(a) { return still ? a.y : lerp(a.y0, a.y, ease((now - a.T) / .26)); }
  function level(L, up, dy) { L.forEach(function (id, i) { var a = A[id], y = cur(a) + (dy || 0); a.i = i + (up || 0); a.n = L.length + (up || 0); a.y0 = y; a.y = a.i * LAY; a.T = now; }); }
  function put(track) { st = {}; go = null; fx = {}; track.forEach(function (s, slot) { if (!s) return; st[slot] = s.split('').map(Number); st[slot].forEach(function (id, i) { A[id] = { slot: slot, y: i * LAY, y0: i * LAY, T: -9, i: i, n: s.length }; }); }); }

  /* ---- one picture ---- */
  function sprite(img, name, p, s, o) {   // s: size, o: r roll, sq squash, flip, y0 turning point above the ground
    var r = SH[name]; if (!r) { TB.err = 'no picture ' + name; return; } o = o || {}; var k = p[2] / A0.px * (s || 1), h = (o.y0 || 0) * A0.px, sq = o.sq || 0;
    c.setTransform(dpr * k, 0, 0, dpr * k, dpr * p[0], dpr * p[1]); if (o.r) { c.translate(0, -h); c.rotate(o.r); c.translate(0, h); } c.scale((o.flip ? -1 : 1) * (1 + sq * .55), 1 - sq); c.drawImage(IMG[img], r[0], r[1], r[2], r[3], -r[4], -r[5], r[2], r[3]);
  }
  function shadow(m, name, x, y, z, yr, s) {   // the outline seen by the sun, laid down on the height yr
    var S = P.sun, r = SW.s[name], b = SW.b, u = SW.u; if (!r) return; s = s || 1;
    function to(p, q) { p *= s; q *= s; var t = (yr - y - q * u[1]) / S[1]; return at(x + p * b[0] + q * u[0] + t * S[0], yr, z + p * b[2] + q * u[2] + t * S[2]); }
    var q0 = at(x, y, z), o = to(0, .6), a = to(.3, .6), e = to(-.3, .6), f = to(0, 1), g = to(0, .2), i = 1 / SW.px, ux = (a[0] - e[0]) / .6 * i, uy = (a[1] - e[1]) / .6 * i, wx = -(f[0] - g[0]) / .8 * i, wy = -(f[1] - g[1]) / .8 * i, j = -.6 * SW.px;
    m.setTransform(ux, uy, wx, wy, o[0] - wx * j, o[1] - wy * j); m.drawImage(IMG.props, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
  }
  function blot(x, y, z, w, a) { var p = at(x, y, z), g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(38,16,4,' + a + ')'); g.addColorStop(.55, 'rgba(38,16,4,' + a * .6 + ')'); g.addColorStop(1, 'rgba(38,16,4,0)'); c.setTransform(dpr * w * p[2], 0, 0, dpr * w * p[2] * .6, dpr * p[0], dpr * p[1]); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }
  function look(id) {   // where a racer is now and which picture it shows
    var a = A[id], g = go && go.g.indexOf(id) >= 0 ? go : null, i = a.i, n = a.n, y = cur(a), p = pos(g ? g.slot : a.slot), o = { id: id, i: i, x: p.x, z: p.z - BACK, y: P.top + y, z0: p.z + (g ? .02 : 0), r: 0, sq: 0, flip: false, dx: 0 }, ld = fx.land, ht = fx.hit, up = mood[id] === 'up' && i === n - 1, dt, sway = 0, t = now;
    if (g) { o.y += g.y + (n > 1 && g.type !== 'slide' ? LEG * (i ? 1 : 0) : 0); var step = g.type === 'slide' ? 0 : (g.u < .5) === (g.odd === 1); sway = g.type === 'stick' ? .12 * Math.sin(t * 26) : g.type === 'slide' ? -.5 * Math.sin(g.u * Math.PI) : .30 * Math.sin(g.u * Math.PI * 2);
      o.p = n === 1 ? (g.type === 'slide' ? 'up' : step ? 'run1' : 'run2') : i === 0 ? (g.type === 'slide' ? 'load' : step ? 'car1' : 'car2') : i === n - 1 ? 'whee' : 'load'; var d = pos(g.slot + .02 * g.dir).x - p.x; o.flip = n > 1 && i ? false : d < 0; if (g.type === 'hop') o.sq = g.u < .2 ? .20 * Math.sin(g.u / .2 * Math.PI) : -.07 * Math.sin((g.u - .2) / .8 * Math.PI); if (n === 1) o.r = (d < 0 ? 1 : -1) * (g.type === 'slide' ? .22 : 0); }
    else {
      o.p = n === 1 ? (up ? 'up' : 'stand') : i < n - 1 ? 'load' : up ? 'whee' : 'ride';
      if (ld && ld.slot === a.slot && !still) { dt = t - ld.T; if (dt < 2.4) { sway = .62 * Math.exp(-2.2 * dt) * Math.sin(dt * 8.2); o.sq = .26 * Math.exp(-6 * dt) * Math.cos(dt * 13 - i * .5); if (n > 1 && i === n - 1 && dt < .9) o.p = 'whee'; } }
      if (ht && ht.slot === a.slot && t - ht.T < .5) o.sq = .24 * Math.exp(-7 * (t - ht.T)) * Math.cos((t - ht.T) * 14 - i * .5);
      if (!still) { o.sq += .010 * Math.sin(t * 2.1 + a.slot * 1.7 + i * .5); sway += (n > 1 ? .03 : .012) * Math.sin(t * 1.6 + a.slot); if (up) { o.y += Math.abs(Math.sin(t * 5)) * .10; } }
    }
    if (mood[id] === 'down' && !g && i === n - 1) o.r += .07;
    o.dx = sway * i * .15; o.r += sway * (i ? .10 : n === 1 ? .10 : .02); o.v = Math.atan2(P.cam.o[1] - o.y, P.cam.o[2] - o.z) * 57.3 < 37.5 ? 33 : 42; return o;
  }
  function draw() {
    frames++; c = cv.getContext('2d'); var L = A.map(function (_, id) { return look(id); }), m = mask.getContext('2d'), t = now, i;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(bg, 0, 0);
    /* shadows: every outline into one mask, then the picture without sun shows through it */
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, mask.width, mask.height); var yr = P.top * .6;
    L.forEach(function (o) { shadow(m, 's' + (o.id > 4 ? 5 : 0) + '-' + o.p, o.x + o.dx, o.y, o.z, yr); }); shadow(m, 's-cup', P.cup[0] + cup.x, cup.y, P.cup[1], 0); D().forEach(function (d) { shadow(m, 's-die', d.x, d.y, d.z, 0, d.s); });
    var ma = at(P.steam[0] - .54, P.steam[1] - .10, P.steam[2]), mb = at(P.steam[0] + .54, .1, P.steam[2]); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.roundRect(ma[0], ma[1] - 4, mb[0] - ma[0], mb[1] - ma[1] + 6, 8); m.fill(); m.globalCompositeOperation = 'source-over';   // the mug stands up: a shadow on the cloth does not climb it
    var q = tmp.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(mask, 0, 0, tmp.width, tmp.height); q.globalCompositeOperation = 'source-in'; q.drawImage(dark, 0, 0); c.drawImage(tmp, 0, 0);
    glow.forEach(lit); for (var k in naps) nap(naps[k]);
    var S = [];
    ['first', 'last'].forEach(function (on) { piles[on].forEach(function (e, i) { S.push([P[on][1] - .9 + i * .001, function () { sprite2(card(e.s), at(P[on][0] + (i % 3 - 1) * .05, .12 + i * .035 + (e.y || 0), P[on][1] - .10 + (i % 2) * .04), 'card', ((i * 1.7) % 1 - .5) * .25); }]); }); });
    S.push([P.cup[1], function () { blot(P.cup[0], 0, P.cup[1], .55, .30 * (1 - clamp(cup.y))); sprite('props', 'cup', at(P.cup[0] + cup.x, cup.y, P.cup[1]), 1, { r: cup.r, y0: .45 }); }]);
    D().forEach(function (d) { S.push([d.z + (d.top ? .4 : 0), function () { if (d.y < .2) blot(d.x, 0, d.z, .42 * d.s, .35); sprite('props', d.pic, at(d.x, d.y, d.z), d.s); }]); });
    L.forEach(function (o) { S.push([o.z0 + o.i * .001 + (go && go.g.indexOf(o.id) >= 0 && go.over ? .5 : 0), function () { if (!o.i) { var h = o.y - P.top; if (h < .5) blot(o.x, P.top, o.z + .05, .74, .42 * (1 - h * 2)); } sprite('racers', o.id + '-' + o.p + '-' + o.v, at(o.x + o.dx, o.y, o.z), 1, { r: o.r, sq: o.sq, flip: o.flip, y0: o.p === 'stand' || o.p === 'up' ? 0 : .2 }); }]); });
    S.push([P.steam[2] + .3, steam]); S.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (s) { s[1](); }); strands(); puffs(); c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function D() {   // all dice that can be seen
    var L = out.map(function (o, i) { return { x: P.out[i][0], z: P.out[i][1], y: 0, s: .84, pic: face(o) }; }); if (die) L.push({ x: die.x, y: die.y, z: die.z, s: die.s, top: 1, pic: die.spin >= 0 ? 't' + die.d + '-' + (die.spin | 0) % 5 : face(die) }); return L;
  }
  function face(o) { return 'd' + (o.d < 5 ? o.d : o.light ? 6 : 5) + '-' + o.n; }
  function light(col, u) { return '#' + [1, 3, 5].map(function (i) { return Math.round(lerp(parseInt(col.substr(i, 2), 16), 255, u)).toString(16).padStart(2, '0'); }).join(''); }
  function dye(name, col) {   // white cloth or paper in the colour of its owner
    var key = name + col; if (tint[key]) return tint[key]; var r = SH[name], k = document.createElement('canvas'), x = k.getContext('2d'); k.width = r[2]; k.height = r[3]; x.drawImage(IMG.props, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); x.globalCompositeOperation = 'color-dodge'; x.fillStyle = '#484848'; x.fillRect(0, 0, r[2], r[3]); x.globalCompositeOperation = 'multiply'; x.fillStyle = light(col, .12); x.fillRect(0, 0, r[2], r[3]); x.globalCompositeOperation = 'destination-in'; x.drawImage(IMG.props, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return tint[key] = k;
  }
  function card(s) { return dye('card', W.SEAT[s].c); }
  function sprite2(img, p, name, r) { var q = SH[name], k = p[2] / A0.px; c.setTransform(dpr * k, 0, 0, dpr * k, dpr * p[0], dpr * p[1]); if (r) { c.scale(1, .62); c.rotate(r); c.scale(1, 1 / .62); } c.drawImage(img, -q[4], -q[5]); }
  function nap(n) { var p = pos(n.at), y = P.top + (n.lift || 0), q = at(p.x, y, p.z); blot(p.x, P.top, p.z, .78, .4 * (1 - clamp(n.lift || 0))); sprite2(dye('nap', W.SEAT[n.s].c), q, 'nap'); sprite('props', n.side, q);
    /* whose it is and what it does, lying on the cloth */
    var a = at(p.x - .5, y + .12, p.z), b = at(p.x + .5, y + .12, p.z), e = at(p.x, y + .12, p.z - .5), f = at(p.x, y + .12, p.z + .5), o = at(p.x, y + .12, p.z), g = n.side === 'syrup'; c.setTransform(dpr * (b[0] - a[0]) / 100, dpr * (b[1] - a[1]) / 100, dpr * (f[0] - e[0]) / 100, dpr * (f[1] - e[1]) / 100, dpr * o[0], dpr * o[1]); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(40,16,4,.45)'; c.beginPath(); c.roundRect(-33, -10, 70, 58, 16); c.fill(); c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(-35, -14, 70, 58, 16); c.fill(); c.fillStyle = g ? '#1c6b2c' : '#b3200c'; c.font = '56px Lilita'; c.fillText(g ? '+1' : '\u22121', 0, 18); c.fillStyle = '#fff'; c.font = '34px Lilita'; c.fillText(W.P(n.s)[0], 0, -31); }
  function lit(s) { var p = pos(s), i, j, a = Math.cos(p.yaw), b = Math.sin(p.yaw), w = 1 + .05 * Math.sin(now * 4); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); for (i = 0; i <= 40; i++) { var q = i / 40 * TAU, x = Math.cos(q), z = Math.sin(q), e = Math.pow(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(z), 4), -.25) * .70 * w, u = x * e, l = z * e; j = at(p.x + u * a + l * b, P.top + .02, p.z - u * b + l * a); i ? c.lineTo(j[0], j[1]) : c.moveTo(j[0], j[1]); } c.closePath(); c.fillStyle = 'rgba(255,214,70,.30)'; c.fill(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(70,30,0,.75)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#ffd43b'; c.lineWidth = 3.5; c.stroke(); }
  function steam() { if (still) return frameOf(5, .8); var t = now * 9, i = Math.floor(t), u = t - i; frameOf(i, 1 - u); frameOf(i + 1, u); }
  function frameOf(i, a) { var F = A0.steam, p = at(P.steam[0], P.steam[1], P.steam[2]), n = ((i % F.n) + F.n) % F.n, h = 2.5 * p[2], w = h * F.w / F.h; c.globalAlpha = a; c.setTransform(dpr, 0, 0, dpr, dpr * p[0], dpr * p[1]); c.drawImage(IMG.steam, (n % F.c) * F.w, Math.floor(n / F.c) * F.h, F.w, F.h, -w / 2, -h * .97, w, h); c.globalAlpha = 1; }
  function strands() {   // syrup holds the feet for a moment
    if (!(fx.strand > .03) || !go) return; var f = spot(fx.at), g = spot(go.slot), i; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round';
    for (i = 0; i < 4; i++) { var a = at(f[0] + (i - 1.5) * .22, P.top + .1, f[2] + (i % 2) * .2), b = at(g[0] + (i - 1.5) * .12, g[1] + go.y + .05, g[2] + .1), w = a[2] * .07 * fx.strand; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 4, b[0], b[1]); c.strokeStyle = '#7a3205'; c.lineWidth = w * 1.5; c.stroke(); c.strokeStyle = 'rgba(255,176,70,.85)'; c.lineWidth = w * .45; c.stroke(); }
  }
  function burst(slot, n) { if (still) return; var p = spot(slot), i; for (i = 0; i < n; i++) { var a = i * 2.4, s = .5 + (i * .37 % 1) * .9; bits.push({ x: p[0] + Math.cos(a) * .5, z: p[2] + Math.sin(a) * .45, vx: Math.cos(a) * s, vz: Math.sin(a) * s * .7, vy: 1.4 + (i * .61 % 1) * 1.3, T: now, r: .022 + (i * .29 % 1) * .035, c: ['#c98739', '#e9bd74', '#7d451a'][i % 3] }); } }
  function puffs() { bits = bits.filter(function (b) { return now - b.T < .85; }); c.setTransform(dpr, 0, 0, dpr, 0, 0); bits.forEach(function (b) { var t = now - b.T, y = Math.max(0, b.vy * t - 4.6 * t * t), p = at(b.x + b.vx * t, P.top + y, b.z + b.vz * t); c.globalAlpha = clamp((.85 - t) * 5); c.fillStyle = b.c; c.beginPath(); c.ellipse(p[0], p[1], b.r * p[2] * 1.2, b.r * p[2], b.T + t * 9, 0, TAU); c.fill(); }); c.globalAlpha = 1; }

  /* ---- size: the ring gets the room between the rivals and my side ---- */
  function sheet(o, w, h) { o = o || document.createElement('canvas'); o.width = w; o.height = h; return o; }
  function stage(b) {
    var n = side(), i, X = [1e9, 1e9, -1e9, -1e9], K; if (!IMG[n + '-sun']) { if (P) TB.load(n).then(function () { if (TB.box) stage(TB.box); wake(.4); }); n = n === 'phone' ? 'laptop' : 'phone'; }
    P = A0[n]; ringed(); K = P.cam; TB.reach = WW < 900 ? 36 : 60;
    function grow(x, y, z) { var q = base(x, y, z); X = [Math.min(X[0], q[0]), Math.min(X[1], q[1]), Math.max(X[2], q[0]), Math.max(X[3], q[1])]; }
    for (i = 1; i <= 16; i++) { var p = pos(i); grow(p.x - .66, 0, p.z + .62); grow(p.x + .66, 0, p.z + .62); grow(p.x, 1.6, p.z - .2); } ['first', 'last'].forEach(function (o) { grow(P[o][0] - .5, 0, P[o][1] + .6); grow(P[o][0] + .5, 0, P[o][1] + .6); });
    v.k = Math.min((b[2] - b[0]) / (X[2] - X[0]), (b[3] - b[1]) / (X[3] - X[1])); v.k = Math.max(v.k, WW / K.w, HH / K.h); v.x = (b[0] + b[2]) / 2 - (X[0] + X[2]) / 2 * v.k; v.y = (b[1] + b[3]) / 2 - (X[1] + X[3]) / 2 * v.k; v.x = Math.min(0, Math.max(WW - K.w * v.k, v.x)); v.y = Math.min(0, Math.max(HH - K.h * v.k, v.y));
    dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (WW * HH))); var w = Math.round(WW * dpr), h = Math.round(HH * dpr); sheet(cv, w, h); bg = sheet(bg, w, h); dark = sheet(dark, w, h); tmp = sheet(tmp, w, h); mask = sheet(mask, WW, HH);
    [[bg, '-sun'], [dark, '-shade']].forEach(function (e) { var x = e[0].getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(IMG[n + e[1]], v.x * dpr, v.y * dpr, K.w * v.k * dpr, K.h * v.k * dpr); });
  }

  /* ---- what the page asks ---- */
  TB.at = function (slot, h) { var p = pos(slot); return at(p.x, P.top + (h || 0), p.z).slice(0, 2); };
  TB.head = function (id) { var a = A[id]; return TB.at(a.slot, a.i * LAY + 1.2); };
  TB.pileAt = function (on) { return at(P[on][0], 0, P[on][1]).slice(0, 2); };
  TB.pick = function (x, y) { var best = 0, d = TB.reach || 34; for (var i = 1; i <= 16; i++) { var p = TB.at(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; best = i; } } return best; };
  TB.onCup = function (x, y) { var p = at(P.cup[0], .45, P.cup[1]); return Math.hypot(p[0] - x, p[1] - y) < 34; };
  TB.frames = function () { return frames; }; TB.info = function () { return { frames: frames, ratio: dpr, k: v.k, set: P === A0.phone ? 'phone' : 'laptop' }; };

  /* ---- what the game calls ---- */
  TB.sync = function (G) { put(G.track); naps = {}; G.p.forEach(function (p, i) { if (p.nap) naps[i] = { s: i, at: p.nap.at, side: p.nap.side }; }); out = G.out.map(function (o) { return { d: o.d, n: o.n, light: o.light }; }); piles = { first: G.first.map(function (c) { return { s: c.s }; }), last: G.last.map(function (c) { return { s: c.s }; }) }; glow = []; mood = {}; bits = []; die = null; cup = { x: 0, y: 0, r: 0 }; wake(.3); };
  TB.light = function (L) { glow = L || []; wake(.1); };
  TB.ghost = function (at, side) { if (at) naps.ghost = { s: 0, at: at, side: side || 'syrup', lift: .12 }; else delete naps.ghost; wake(.1); };
  TB.mood = function (o) { mood = o || {}; wake(1); };
  TB.lay = function (s, at, side) { delete naps.ghost; var n = naps[s] = { s: s, at: at, side: side, lift: 2 }; return job(.45, function (u) { n.lift = 2 * (1 - u * u); }).then(function () { TB.on('cloth'); }); };
  TB.bet = function (on, s) { var c = { s: s, y: 2 }; piles[on].push(c); return job(.45, function (u) { c.y = 2 * (1 - u * u); }).then(function () { TB.on('card'); }); };
  TB.shake = function (e) {
    var x0 = P.cup[0], z0 = P.cup[1]; TB.on('rattle');
    return job(.95, function (u) { var s = Math.sin(u * Math.PI); cup.y = s * .7; cup.x = Math.sin(u * 32) * .12 * s; cup.r = Math.sin(u * 32 + 1) * .22 * s; }).then(function () {
      die = { d: e.die, n: e.n, light: e.face === 'light', x: x0, y: .6, z: z0, s: 1.5, spin: 0 }; TB.on('die');
      return job(.8, function (u) { var tp = Math.sin(clamp(u * 1.15) * Math.PI), f = clamp((u - .12) / .88), b = Math.abs(Math.cos(Math.pow(f, .8) * Math.PI * 2.5)) * (1 - f); cup.r = 1.15 * tp; cup.y = .25 * tp; cup.x = 0; if (!die) return; die.x = lerp(x0 + .35, x0 + 1.45, ease(f * .9 + .1)); die.z = lerp(z0, z0 + .55, f); die.y = b * 1.1; die.spin = f < .8 ? f * 14 : -1; });
    });
  };
  TB.keep = function () { if (!die) return Promise.resolve(); var a = [die.x, die.z], b = P.out[Math.min(5, out.length)], o = { d: die.d, n: die.n, light: die.light }; return job(.35, function (u) { if (!die) return; die.x = lerp(a[0], b[0], ease(u)); die.z = lerp(a[1], b[1], ease(u)); die.y = Math.sin(u * Math.PI) * .4; die.s = lerp(1.5, .84, u); }).then(function () { out.push(o); die = null; }); };
  /* one unit runs: hop by hop over the heads of others; syrup = a slide, crumbs = stuck, then back underneath */
  TB.move = function (e) {
    var unit = [e.who].concat(e.carries), L = st[e.from] || [], i = L.indexOf(e.who), g = L.splice(i), y0 = i * LAY, dir = e.to > e.from ? 1 : -1, steps = [], under = e.why === 'crumbs', s = e.from; if (g.length !== unit.length) TB.err = 'unit';
    level(L); level(g, 0, -y0); g.forEach(function (id) { A[id].slot = e.to; });
    if (under) { steps.push(['stick', s, .6, 0]); if ((st[e.to] || []).length) level(st[e.to], g.length); steps.push(['hop', e.to, .5, 0]); }
    else while (s !== e.to) { s += dir; steps.push([e.why === 'syrup' ? 'slide' : 'hop', s, e.why === 'syrup' ? .75 : .46, (st[s] || []).length * LAY]); }
    go = { g: g, slot: e.from, y: y0, u: 0, type: 'hop', dir: dir, odd: 0, over: y0 > 0 }; if (e.why !== 'die') TB.on(e.why); fx.at = e.from;
    var a = e.from, chain = Promise.resolve();
    steps.forEach(function (q, k) { chain = chain.then(function () { var from = a, yf = y0; if (go) { go.odd = k % 2; go.over = q[3] > 0 || yf > 0; } return job(q[2], function (u) { if (!go) return; go.u = u; go.type = q[0]; var h;
      if (q[0] === 'hop') { h = clamp((u - .12) / .88); go.y = lerp(yf, q[3], h) + Math.sin(h * Math.PI) * (.42 + Math.abs(q[3] - yf) * .45); go.slot = lerp(from, q[1], h); }
      else if (q[0] === 'slide') { go.slot = lerp(from, q[1], Math.pow(u, .8)); go.y = lerp(0, q[3], ease((u - .35) / .5)) + Math.sin(clamp((u - .3) / .7) * Math.PI) * .5; fx.strand = u < .5 ? Math.sin(u * 2 * Math.PI) * .6 : 0; }
      else { h = u < .8 ? ease(u / .7) : 1 - ease((u - .8) / .2); go.slot = from - dir * h * .34; go.y = h * .16 + .02 * Math.sin(now * 60) * h; } }).then(function () { fx.strand = 0; a = q[1]; y0 = q[3]; fx.hit = { slot: a, T: now }; if (!y0) burst(a, 5 + 3 * g.length); TB.on(k === steps.length - 1 ? 'land' : 'hop'); }); }); });
    return chain.then(function () {
      var tgt = st[e.to] || (st[e.to] = []); go = null;
      if (under) { st[e.to] = g.concat(tgt); level(st[e.to]); } else { g.forEach(function (id) { var o = A[id], y = cur(o) + y0; o.y = o.y0 = y; o.T = -9; tgt.push(id); }); level(tgt); }
      st[e.to].forEach(function (id) { A[id].slot = e.to; }); fx.land = { slot: e.to, T: now }; wake(1.6);
    });
  };
  TB.newleg = function () { out = []; naps = {}; die = null; wake(.5); };
  TB.calm = function (v) { still = v; wake(.2); };
  TB.track = function () { var o = []; for (var i = 0; i < 18; i++) o.push((st[i] || []).join('')); return o; };
  TB.size = function (b) { TB.box = b; WW = innerWidth; HH = innerHeight; stage(b); wake(.5); };
  TB.start = function (o) { cv = o.canvas; cv.hidden = false; o.flat.hidden = true; TB.ready = true; TB.size(o.box); };
})();
