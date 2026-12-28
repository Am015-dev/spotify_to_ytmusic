/* Movement with weight, for our games. Ideas and most formulas after cab-9-chase (MIT, (c) 2026 Ez Jones, see LICENSE-cab-9-chase), rewritten for the browser.
   Everything is a pure function of time: bake tables once, then read any moment. Self-test: node motion.js */
var FILM = (function () { 'use strict';
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, mix = function (a, b, t) { return a + (b - a) * t; };
  function hash(a, b) { a = (Math.imul(a | 0, 0x9e3779b9) + (b | 0) * 0x7feb352d) | 0; a = Math.imul(a ^ a >>> 16, 0x7feb352d); a = Math.imul(a ^ a >>> 15, 0x846ca68b); return ((a ^ a >>> 16) >>> 0) / 4294967296; }
  function rng(seed) { var n = 0; return function () { return hash(seed, ++n); }; }
  // smooth noise in -1..1, the same every time: hand tremble, drifting
  function noise1(x, seed) { var i = Math.floor(x), f = x - i; f = f * f * f * (f * (f * 6 - 15) + 10); return mix(hash(i, seed) * 2 - 1, hash(i + 1, seed) * 2 - 1, f); }
  // rows [time, value]: a smooth curve through all of them that never overshoots (monotone cubic)
  function track(k, t) { var n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; var i = 0; while (t > k[i + 1][0]) i++;
    function sl(a) { return (k[a + 1][1] - k[a][1]) / (k[a + 1][0] - k[a][0]); }
    function tan(a) { if (a === 0 || a === n - 1) return 0; var l = sl(a - 1), r = sl(a); if (l * r <= 0) return 0; var h0 = k[a][0] - k[a - 1][0], h1 = k[a + 1][0] - k[a][0], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; return (w0 + w1) / (w0 / l + w1 / r); }
    var h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * k[i][1] + (u3 - 2 * u2 + u) * h * tan(i) + (3 * u2 - 2 * u3) * k[i + 1][1] + (u3 - u2) * h * tan(i + 1); }
  function smooth(a, sigma) { if (sigma < .3) return a.slice(); var r = Math.ceil(sigma * 3), w = [], s = 0, n = a.length, o = new Array(n), i, j; for (j = 0; j <= r; j++) { w[j] = Math.exp(-.5 * j * j / (sigma * sigma)); s += w[j] * (j ? 2 : 1); }
    for (i = 0; i < n; i++) { var v = a[i] * w[0]; for (j = 1; j <= r; j++) v += (a[Math.max(0, i - j)] + a[Math.min(n - 1, i + j)]) * w[j]; o[i] = v / s; } return o; }
  // speed along a path: curve[i] = curvature at step i of ds; brakes before corners, pulls away after. Returns speed per step.
  function drive(curve, ds, o) { var n = curve.length, v = curve.map(function (c) { return Math.min(o.top, Math.sqrt(o.grip / Math.max(Math.abs(c), 1e-4))); }), i; if (o.from != null) v[0] = Math.min(v[0], o.from); if (o.to != null) v[n - 1] = Math.min(v[n - 1], o.to);
    for (i = 1; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * o.throttle * ds)); for (i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * o.brake * ds)); return v; }
  // distance after every 1/hz second from speeds per step
  function clock(v, ds, hz) { var d = [], s = 0, n = v.length, end = (n - 1) * ds, guard = 0; while (s < end - 1e-3 && guard++ < 1e5) { d.push(s); s += Math.max(v[Math.min(n - 1, Math.floor(s / ds))], .02 * ds * hz) / hz; } d.push(end); return d; }
  // a mass on a soft spring follows a wish: w = how quick (rad/s), z = damping below 1 rocks once. lead = seconds it leans BEFORE
  function spring(wish, hz, w, z, lead) { var n = wish.length, l = Math.round((lead || 0) * hz), x = wish[0], v = 0, o = new Array(n); for (var i = 0; i < n; i++) { v += (w * w * (wish[Math.min(n - 1, i + l)] - x) - 2 * z * w * v) / hz; x += v / hz; o[i] = x; } return o; }
  // a hit at time 0. knock: pushed away and back, begins .06 s before. wobble: rocks and dies away. kick: for a shake in films
  function knock(t) { var u = (t + .06) / .19; return u > 0 ? u * u * .25 * Math.exp(2 - u) : 0; }
  function wobble(t) { return t > 0 ? 1.35 * (1 - Math.exp(-t * 11)) * Math.exp(-t * 1.9) * Math.sin(t * 5.6) : 0; }
  function kick(t, seed) { return t > 0 && t < 1.6 ? Math.exp(-t * 5.2) * (Math.sin(2 * Math.PI * 5.6 * t) + .4 * noise1(t * 19, seed || 1)) : 0; }
  // all sparks of a hit at time t since the hit: [x,y,z, x2,y2,z2, heat 1..0, size]. vel = speed of the thing that was hit, out = direction away from the contact
  function sparks(o, t, shutter) { var res = [], n = Math.round((o.n || 600) * (o.power || 1)), sc = o.scale || 1, g = 9.8 * sc, drag = 2.4; shutter = shutter || 1 / 60;
    for (var i = 0; i < n; i++) { var r = rng(i * 7 + (o.seed || 1)), born = -.02 + (o.scrape || .16) * Math.pow(r(), 1.4), q = r(), life = .16 + .95 * q * q, age = t - born; if (age <= 0 || age > life) continue;
      var k = .8 + .2 * r(), e = r(), f = (3 + 21 * e * e * (o.power || 1)) * sc, dx = o.out[0] + (r() * 2 - 1) * .75, dy = o.out[1] + (r() * 2 - 1) * .75, dz = o.out[2] + (r() * 2 - 1) * .75, l = Math.hypot(dx, dy, dz) || 1, v = [o.vel[0] * k + dx / l * f, o.vel[1] * k + dy / l * f, o.vel[2] * k + dz / l * f];
      var at = function (a) { var m = (1 - Math.exp(-drag * a)) / drag; return [o.at[0] + o.vel[0] * born + v[0] * m, o.at[1] + o.vel[1] * born + v[1] * m - .5 * g * a * a, o.at[2] + o.vel[2] * born + v[2] * m]; }, a = at(Math.max(0, age - shutter / 2)), b = at(Math.min(life, age + shutter / 2));
      res.push(a.concat(b, [1 - age / life, .55 + .85 * r()])); } return res; }
  // heat 1..0 -> colour: white-yellow, orange, dark red
  function heatColor(h) { var q = 1 - h; return q < .35 ? [mix(34, 20, q / .35), mix(29.2, 11.2, q / .35), mix(19.7, 3.6, q / .35)] : [mix(20, 1.35, (q - .35) / .65), mix(11.2, .18, (q - .35) / .65), mix(3.6, .03, (q - .35) / .65)]; }
  // CHECK before drawing: actors {name: f(t) -> [x,y,z]}; boxes [{name, lo, hi}]
  function check(actors, dur, boxes, o) { o = o || {}; var names = Object.keys(actors), e = o.step || 1 / 48, D = 1 / 60, rep = { jerk: {}, turn: {}, near: [], wall: {} };
    var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, len = function (a) { return Math.hypot(a[0], a[1], a[2]); };
    names.forEach(function (nm) { var f = actors[nm], w = 0, wt = 0, tw = 0, tt = 0; for (var t = e; t < dur - 2 * e; t += D) { var a = f(t - e), b = f(t), c = f(t + e), d = f(t + 2 * e), j = [0, 1, 2].map(function (k) { return d[k] - 3 * c[k] + 3 * b[k] - a[k]; }), m = len(j) / (e * e); if (m > w) { w = m; wt = t; }
        var p = sub(b, a), q = sub(c, b), lp = len(p), lq = len(q); if (lp > 1e-4 && lq > 1e-4) { var an = Math.acos(clamp((p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / lp / lq, -1, 1)) * 180 / Math.PI / e; if (an > tw) { tw = an; tt = t; } } }
      rep.jerk[nm] = [+w.toFixed(2), +wt.toFixed(2)]; rep.turn[nm] = [Math.round(tw), +tt.toFixed(2)];
      (boxes || []).forEach(function (B) { var best = 1e9, at = 0; for (var t = 0; t < dur; t += D) { var p = f(t), dd = len([0, 1, 2].map(function (k) { return Math.max(B.lo[k] - p[k], p[k] - B.hi[k], 0); })); if (dd < best) { best = dd; at = t; } } rep.wall[nm + ' / ' + B.name] = [+best.toFixed(2), +at.toFixed(2)]; }); });
    for (var i = 0; i < names.length; i++) for (var j = i + 1; j < names.length; j++) { var best = 1e9, at = 0; for (var t = 0; t < dur; t += D) { var d = len(sub(actors[names[i]](t), actors[names[j]](t))); if (d < best) { best = d; at = t; } } rep.near.push([names[i], names[j], +best.toFixed(2), +at.toFixed(2)]); }
    return rep; }
  return { hash: hash, rng: rng, noise1: noise1, track: track, smooth: smooth, drive: drive, clock: clock, spring: spring, knock: knock, wobble: wobble, kick: kick, sparks: sparks, heatColor: heatColor, check: check };
})();
if (typeof module !== 'undefined') { module.exports = FILM;
  if (require.main === module) { var ok = 0, bad = 0, t = function (n, c) { c ? ok++ : (bad++, console.log('FAIL', n)); };
    var k = [[0, 0], [1, 10], [2, 10], [3, 4]]; t('track hits its rows', k.every(function (r) { return Math.abs(FILM.track(k, r[0]) - r[1]) < 1e-9; }));
    var mx = -1e9, mn = 1e9; for (var x = 0; x <= 3; x += .01) { var v = FILM.track(k, x); mx = Math.max(mx, v); mn = Math.min(mn, v); } t('track never overshoots', mx <= 10 + 1e-9 && mn >= -1e-9);
    var c = []; for (var i = 0; i < 400; i++) c[i] = i > 180 && i < 240 ? 1 / 20 : 0; var s = FILM.drive(c, .5, { top: 60, grip: 43, throttle: 26, brake: 34, from: 0, to: 0 });
    t('slow in the corner', s[210] < 30 && s[100] > 40); t('brakes before it', s[170] < s[140]); t('stands at both ends', s[0] === 0 && s[399] === 0);
    var d = FILM.clock(s, .5, 60); t('clock runs forward to the end', d.every(function (q, i) { return !i || q >= d[i - 1]; }) && d[d.length - 1] === 199.5);
    var w = []; for (i = 0; i < 600; i++) w[i] = i > 200 ? 1 : 0; var o = FILM.spring(w, 120, 4.6, .46, .24); t('leans before', o[195] > .02); t('rocks over once', Math.max.apply(0, o) > 1.05 && Math.max.apply(0, o) < 1.35); t('settles', Math.abs(o[599] - 1) < .02);
    t('knock starts early and ends', FILM.knock(-.03) > 0 && FILM.knock(2.5) < .01); t('sparks same every time', JSON.stringify(FILM.sparks({ at: [0, 0, 0], vel: [10, 0, 0], out: [0, 1, 0] }, .2)) === JSON.stringify(FILM.sparks({ at: [0, 0, 0], vel: [10, 0, 0], out: [0, 1, 0] }, .2)));
    t('sparks die', FILM.sparks({ at: [0, 0, 0], vel: [0, 0, 0], out: [0, 1, 0] }, 1.6).length === 0 && FILM.sparks({ at: [0, 0, 0], vel: [0, 0, 0], out: [0, 1, 0] }, .1).length > 200);
    var r = FILM.check({ calm: function (t) { return [t, 0, 0]; }, jolt: function (t) { return [t < 1 ? t : t + .3, 0, 2]; } }, 2, [{ name: 'wall', lo: [1.9, -1, -1], hi: [3, 1, 1] }]); t('check finds the jolt', r.jerk.jolt[0] > 100 * (r.jerk.calm[0] + .01) && Math.abs(r.jerk.jolt[1] - 1) < .05); t('check finds the near miss', r.near[0][2] <= 2.03 && r.wall['calm / wall'][0] === 0);
    console.log(ok + ' ok, ' + bad + ' failed'); process.exit(bad ? 1 : 0); } }
