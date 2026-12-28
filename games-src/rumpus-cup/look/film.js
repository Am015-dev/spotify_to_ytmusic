/* Rumpus Cup look, part 4: the film (global LOOK). A match is a pure function of time: pose(t). Time runs in steps of 1/12 second and a picture is
   drawn only when a step changes something, so the figures move like clay in a film while the page stays free.
   ?scene=choose | figures, ?t=12.5 (one still), ?still=1 (nothing runs by itself, for tests), ?reduce=1 (simple cuts). */
var LOOK = (function (RC, RCF, RCS) { 'use strict';
  var T = RC.T, Q = new URLSearchParams(location.search), FPS = 12, LEN = 27.5, $ = function (s) { return document.querySelector(s); };
  var scene = Q.get('scene') || 'match', reduce = Q.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r, S, cam, clay, skinMat, wave, set, tall, figs = {}, tracks = {}, props = {}, look = [], says = [], sums = [], draws = 0, last = -1, held = null, W = 0, H = 0, cost = [];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, soft = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); };
  var CAST = { cod: 1, crab: 1, auntie: 1, pig: -1, sheep: -1, toaster: -1, intern: -1, major: -1 };   // 1 the rival's (right, back), -1 mine (left, front)

  /* ---- places ---- */
  function P() { return set.plan; }
  function spot(s, i) { var c = s < 0 ? P().my : P().his; return [c[0] - s * (s > 0 ? .55 : i ? .72 : 1.92), .2, c[1] + .25]; }
  function seat(s, i) { var c = s < 0 ? P().my : P().his; return [c[0] + s * ((s > 0 ? 1.8 : 2.05) - i * .92), .62, c[1] - .22]; }
  function gate(s) { var c = P().in[s < 0 ? 0 : 1]; return [c[0], .2, c[1]]; }
  function onRaft(s) { return [s * .62, .24, .05]; }
  function edge(s) { return [s * 1.12, .24, .25]; }
  function wet(s) { var c = P().splash[s < 0 ? 0 : 1]; return [c[0], -.35, c[1]]; }

  /* ---- the timeline ---- */
  function seg(id, a, d, fn) { (tracks[id] = tracks[id] || []).push([a, a + d, fn]); }
  function put(id, a, p, o) { seg(id, a, 0, function (u, q) { q.on = 1; q.x = p[0]; q.y = p[1]; q.z = p[2]; Object.assign(q, o || {}); }); }
  function hop(id, a, d, from, to, n, h, o) {   // n hops, flat before and after each, long in the air
    n = n || 1; seg(id, a, d, function (u, q) {
      var w = Math.min(.9999, u) * n, f = w % 1, i = Math.floor(w), e = (i + soft(clamp((f - .15) / .7, 0, 1))) / n, air = clamp((f - .15) / .7, 0, 1); q.on = 1;
      q.x = mix(from[0], to[0], e); q.z = mix(from[2], to[2], e); q.y = mix(from[1], to[1], e) + (h || 1) * 4 * air * (1 - air); q.sy = air > 0 && air < 1 ? 1.16 : .76; q.fl = q.fr = air > 0 && air < 1 ? 1.5 : .2; if (u >= 1) { q.x = to[0]; q.y = to[1]; q.z = to[2]; q.sy = 1; q.fl = q.fr = 0; } Object.assign(q, o || {});
    });
  }
  function fly(id, a, d, from, to, h, spin, o) {
    seg(id, a, d, function (u, q) { q.x = mix(from[0], to[0], u); q.z = mix(from[2], to[2], u); q.y = mix(from[1], to[1] - .5, u) + h * 4 * u * (1 - u); q.mid = 1; q.fl = q.fr = 2.4; q.ep = 1.25; Object.assign(q, o || {}); spin(u, q); if (u >= 1) q.on = 0; });
  }
  function bath(id, a, s, n) {   // splash, gone, bobs up, swims, climbs onto the bench
    var w = wet(s), b = seat(s, n), sh = P(), zz = set.tall ? (s < 0 ? 2.5 : -2.35) : (s < 0 ? 1.75 : 1.3), at = [b[0], w[1], zz];
    seg('crown', a, .75, function (u, q) { q.on = u < 1; q.x = w[0]; q.z = w[2]; q.f = u < .22 ? 0 : u < .7 ? 2 : 1; q.y = u > .85 ? -.45 : -.2; });
    seg(id, a, .5, function (u, q) { Object.assign(q, { on: 0, mid: 0, rx: 0, rz: 0, sy: 1, sz: 1, fl: 0, fr: 0, ep: 1 }); });
    seg(id, a + .5, .7, function (u, q) { q.on = 1; q.x = w[0]; q.z = w[2]; q.y = -1.15 + .5 * out(u) + .1 * Math.sin(u * 9); q.fl = q.fr = 2.6; q.ep = 1.2; q.face = 0; });
    seg(id, a + 1.2, 1.1, function (u, q) { q.x = mix(w[0], at[0], u); q.z = mix(w[2], at[2], u); q.y = -.68 + .1 * Math.sin(u * 19); q.rz = .22 * Math.sin(u * 19); q.fl = 1.5 + Math.sin(u * 19) * 1.3; q.fr = 1.5 - Math.sin(u * 19) * 1.3; q.ep = 1; q.face = at[0] > w[0] ? .8 : -.8; });
    hop(id, a + 2.3, .7, [at[0], -.7, at[2]], b, 1, .7, { rz: 0, k: .86 });
    seg(id, a + 3, .01, function (u, q) { q.face = -s * .5; q.wet = 1; });
    seg(id, a + 3.1, .8, function (u, q) { q.rz = u < 1 ? .16 * Math.sin(u * 38) : 0; });   // shakes like a dog
    seg(id, a + 6, .01, function (u, q) { q.wet = 0; });
  }
  function sit(id, a, d, s, i, n) { hop(id, a, d, spot(s, i), seat(s, n), 2, .5, { k: .9, face: -s * .5 }); }
  function say(t, txt, me) { says.push([t, txt, me]); }
  function eye(t, id) { look.push([t, id]); }
  function sum(t, s, n, ok) { sums.push([t, s, n, ok]); }

  function script() {
    tracks = {}; look = []; says = []; sums = []; var A1, B1, A2, B2, A3, B3;
    put('cod', 0, onRaft(1), { face: -.75, badge: 1 }); put('pig', 0, seat(-1, 0), { k: .9, face: .5 }); put('crab', 0, seat(1, 0), { k: .9, face: -.5 });
    say(0, 'Cod in Wellies holds the raft. Beat 5.'); eye(0, 'cod');
    // first knock: toast in the face
    hop('sheep', 1.3, 1.1, gate(-1), spot(-1, 0), 2, 1, { face: .55, badge: 1 }); eye(1.2, 'sheep'); say(2.4, 'Shorn Sheep brings 2. Not enough.'); sum(2.4, -1, 2);
    hop('toaster', 3.7, 1.1, gate(-1), spot(-1, 1), 2, 1, { face: .55, badge: 1 }); eye(3.7, 'toaster'); say(4.8, 'Grumpy Toaster adds 4. That makes 6!'); sum(4.8, -1, 6, 1);
    A1 = edge(-1); hop('toaster', 5.6, .7, spot(-1, 1), A1, 1, 1.2, { face: .85, badge: 0 });
    seg('toaster', 6.3, .75, function (u, q) { q.sy = 1 - .34 * out(u); q.rz = u < 1 ? .05 * (Math.round(u * 9) % 2 ? 1 : -1) * (.4 + u) : 0; q.ex = -.42 * Math.min(1, u * 2); q.fl = q.fr = -.5; }); eye(6.3, 'toaster');
    seg('toaster', 7.05, .5, function (u, q) { q.sy = u < .5 ? 1.32 : 1; q.ex = -9; q.fl = q.fr = u < 1 ? 2.6 : 0; q.rz = 0; });
    seg('cod', 6.4, .6, function (u, q) { q.ep = 1 + .3 * u; q.rx = -.12 * u; });
    B1 = onRaft(1); seg('cod', 7.2, .45, function (u, q) { q.sz = .22; q.sy = 1.12; q.x = B1[0] + .35; q.badge = 0; q.rx = -.1; q.fl = q.fr = 1.6; q.ep = 1.35; }); eye(7.1, 'cod'); say(7.2, 'Toast to the face!');
    fly('cod', 7.65, .85, [B1[0] + .35, .3, .05], wet(1), 1.7, function (u, q) { q.rz = -u * 5.2; }, { sz: .4 }); bath('cod', 8.5, 1, 1);
    seg('toaster', 8.7, .01, function (u, q) { q.x = -.62; q.z = .05; q.badge = 1; q.face = .5; }); hop('sheep', 8.7, .9, spot(-1, 0), seat(-1, 1), 2, .5, { k: .9, face: .5, badge: 0 });
    seg('toaster', 9.3, .35, function (u, q) { q.ex = -.42 * (1 - out(u)); q.sy = 1 + .14 * (1 - u); }); say(8.9, 'Your Toaster holds the raft with 4.'); eye(9.4, 'toaster');
    // second knock: BOO
    A2 = edge(1); hop('auntie', 10.2, 1.2, gate(1), spot(1, 1), 1, .8, { face: -.55, badge: 1 }); eye(10.2, 'auntie'); say(11.4, 'The rival plays Auntie Boo: 5. Enough!'); sum(11.4, 1, 5, 1);
    hop('auntie', 12.3, .9, spot(1, 1), A2, 1, .5, { face: -.8, badge: 0 });
    seg('toaster', 12.2, .01, function (u, q) { q.face = -.7; }); eye(12.2, 'pig');   // looks the wrong way
    seg('auntie', 13.2, .8, function (u, q) { q.sy = 1 - .42 * out(u); q.x = A2[0] - .2 * u; q.rz = u < 1 ? .03 * (Math.round(u * 10) % 2 ? 1 : -1) : 0; q.fl = q.fr = .4; q.es = .5; });
    seg('auntie', 14, .85, function (u, q) { q.sy = u < .85 ? 1.42 : 1; q.sx = u < .85 ? 1.12 : 1; q.fl = q.fr = u < 1 ? 2.9 : 0; q.es = u < .85 ? 3 : 1; q.ep = u < .85 ? 1.35 : 1; q.rx = u < .85 ? .14 : 0; q.rz = 0; }); eye(13.9, 'auntie'); say(14, 'Boo!');
    B2 = onRaft(-1); seg('toaster', 14.05, .6, function (u, q) { q.badge = 0; q.y = B2[1] + 1.5 * 4 * u * (1 - u) * .8; q.sy = u < 1 ? 1.5 : .2; q.sx = u < 1 ? .85 : 1.45; q.face = -.3; q.fl = q.fr = 2.9; q.ep = 1.5; q.ex = u < 1 ? .55 : 0; }); eye(14.2, 'toaster');
    seg('toaster', 14.65, .4, function (u, q) { q.sy = .2; q.sx = 1.45; q.y = B2[1]; q.ex = 0; });
    fly('toaster', 15.05, .8, B2, wet(-1), 1.6, function (u, q) { q.rz = u * 6.6; q.sy = mix(.3, .9, u); q.sx = mix(1.4, 1, u); }); bath('toaster', 15.85, -1, 2); say(15.3, 'The Toaster jumped out of its own slot.');
    seg('auntie', 16, .01, function (u, q) { q.x = .62; q.z = .05; q.badge = 1; q.face = -.5; }); eye(17, 'auntie'); say(16.9, 'Auntie Boo holds the raft. Beat 5.');
    // third knock: the moon jump
    hop('intern', 17.2, 1, gate(-1), spot(-1, 0), 2, .9, { face: .55, badge: 1 }); eye(17.3, 'intern'); say(18.2, 'Moon Intern brings 1. Oh dear.'); sum(18.2, -1, 1);
    hop('major', 18.9, 1, gate(-1), spot(-1, 1), 2, 1.1, { face: .5, badge: 1 }); eye(18.9, 'major'); say(19.9, 'Major Tumble adds 5. That makes 6!'); sum(19.9, -1, 6, 1);
    A3 = spot(-1, 1); B3 = onRaft(1); var top = set.tall ? 2.7 : 2.5;
    seg('major', 20.6, .35, function (u, q) { q.sy = 1 - .4 * u; q.fl = q.fr = -.6; q.badge = 0; });
    seg('major', 20.95, .8, function (u, q) { var e = out(u); q.x = mix(A3[0], B3[0], e); q.z = mix(A3[2], B3[2], e); q.y = mix(A3[1], top, e); q.sy = 1.1; q.fl = q.fr = 1.5; q.face = .1; });
    seg('major', 21.75, .55, function (u, q) { q.y = top + .06 * Math.sin(u * 12); q.fl = 1.6 + Math.sin(u * 25); q.fr = 1.6 - Math.sin(u * 25); q.ep = 1.25; q.sy = 1; });   // hangs, notices
    seg('auntie', 21.2, 1, function (u, q) { q.rx = -.1; q.ep = 1 + .3 * u; q.sy = 1 - .08 * u; }); eye(21, 'major');
    seg('major', 22.3, .17, function (u, q) { q.y = mix(top, .42, u * u); q.fl = q.fr = 2.8; }); say(22.45, 'Splat. Flat as a bedsheet.');
    seg('major', 22.47, .3, function (u, q) { q.y = .4; q.sy = u < 1 ? .72 : 1; q.sx = 1; q.ep = 1; q.fl = q.fr = u < 1 ? 1.4 : 0; });
    seg('auntie', 22.44, .45, function (u, q) { q.badge = 0; q.sy = .16; q.sx = 1.15; q.rx = 0; q.ep = 1.2; q.es = 1; q.fl = q.fr = 1.5; }); eye(22.4, 'auntie');
    fly('auntie', 22.9, .85, B3, wet(1), 1.1, function (u, q) { q.face = u * 12; q.rz = -.35; q.sy = .16; q.sx = 1.15; }); seg('major', 22.95, .3, function (u, q) { q.y = mix(.4, .24, u); });
    bath('auntie', 23.75, 1, 2); say(23.6, 'Your Major takes the raft. You win the match!'); eye(24.2, 'major');
    seg('major', 23.6, .01, function (u, q) { q.x = -.3; q.badge = 1; q.face = .15; }); seg('major', 23.8, 1.6, function (u, q) { var j = Math.abs(Math.sin(u * 9.4)); q.y = .24 + (u < 1 ? .4 * j : 0); q.fl = q.fr = u < 1 ? 2.7 : 0; q.sy = u < 1 ? .88 + .2 * j : 1; });
    seg('pig', 23.8, 1.6, function (u, q) { q.y = .62 + (u < 1 ? .28 * Math.abs(Math.sin(u * 12)) : 0); q.fl = q.fr = u < 1 ? 2.6 : 0; }); seg('sheep', 23.9, 1.6, function (u, q) { q.y = .62 + (u < 1 ? .24 * Math.abs(Math.sin(u * 11)) : 0); });
    [7.3, 14.9, 22.6].forEach(function (k) { sum(k, 0, 0); });
    Object.keys(tracks).forEach(function (k) { tracks[k].sort(function (a, b) { return a[0] - b[0]; }); });
  }
  var CUTS = [[0, 1], [2.4, 2.5], [4.8, 5], [7.2, 7.4], [8.9, 12], [11.4, 11.6], [14, 14.3], [16.9, 19.5], [18.2, 18.3], [19.9, 20], [22.45, 22.7], [23.6, 25], [26.3, 27]];   // reduced motion: from, and the still that stands for it

  /* ---- one picture ---- */
  function blank() { return { on: 0, x: 0, y: 0, z: 0, face: 0, rx: 0, rz: 0, mid: 0, sx: 1, sy: 1, sz: 1, k: 1, fl: 0, fr: 0, ex: 0, es: 1, ep: 1, badge: 0, wet: 0, f: 0 }; }
  function poseOf(id, t) { var q = blank(); (tracks[id] || []).forEach(function (s) { if (t >= s[0] - 1e-6) s[2](s[1] > s[0] ? clamp((t - s[0]) / (s[1] - s[0]), 0, 1) : 1, q); }); return q; }
  function now(list, t) { var a = null; list.forEach(function (x) { if (t >= x[0] - 1e-6 && (!a || x[0] >= a[0])) a = x; }); return a; }
  var E = new T.Euler(), V = new T.Vector3(), V2 = new T.Vector3();
  function wear(f, q, at, n, i) {   // put a pose on a figure
    f.g.visible = !!q.on; if (!q.on) return; var br = 1 + .012 * Math.sin(n * .5 + i * 1.7), sy = q.sy * br, sx = q.sx * (q.sy === 1 ? 1 : Math.pow(q.sy, -.28)), sz = q.sz * sx;
    f.sq.scale.set(sx, sy, sz); f.g.scale.setScalar(q.k); f.g.rotation.set(q.rx, q.face, q.rz, 'YXZ'); f.g.position.set(q.x, q.y, q.z);
    if (q.mid) { V.set(0, .8 * q.k, 0).applyEuler(f.g.rotation); f.g.position.sub(V); f.g.position.y += .8 * q.k; }
    f.arms[0].rotation.set(-q.fl * .35, 0, -q.fl); f.arms[1].rotation.set(-q.fr * .35, 0, q.fr); f.arms.forEach(function (a) { a.scale.set(1 / sx, sy < .4 ? 1 : 1 / sy, 1 / Math.max(.4, sz)); if (sy < .4) a.rotation.set(0, 0, a === f.arms[0] ? -1.5 : 1.5); }); f.body.castShadow = sy > .4; f.body.receiveShadow = sy > .4;
    if (f.extra) { f.extra.visible = q.ex > -5; f.extra.position.copy(f.extra.userData.home); f.extra.position.y += Math.max(-5, q.ex); f.extra.scale.setScalar(q.es); }
    f.eyes.forEach(function (e, j) {
      var d = f.d.eyes[j]; e.position.set(d[0] * sx, d[1] * sy + (q.sy < .4 ? d[3] * .6 : 0), d[2] * sz + (sz < .6 ? .12 : 0)); e.scale.setScalar(q.ep * (1 + .02 * Math.sin(n + j)));
      V.set(d[0], d[1], d[2]).applyEuler(f.g.rotation).add(f.g.position); V2.copy(at).sub(V); var yaw = Math.atan2(V2.x, V2.z) - q.face, pit = -Math.atan2(V2.y, Math.hypot(V2.x, V2.z)); while (yaw > 3.15) yaw -= 6.283; while (yaw < -3.15) yaw += 6.283;
      e.rotation.set(clamp(pit, -.6, .6) + (j ? .1 : -.06), clamp(yaw, -.72, .72) + (j ? -.16 : .1), 0, 'YXZ'); e.visible = !((n + i * 13) % 37 < 2 && q.ep === 1 && j < 2 && q.sy === 1 && false);
    });
  }
  function boil(n) { var k = n % 3; skinMat.userData.uBoil.value.set(.011 + k * .017, k * .013, k === 1 ? .021 : 0); wave.userData.uSway.value = (n >> 1) * .42; }
  function badge(m, p, n, s, on) { m.visible = !!on; if (!on) return; if (m.userData.k !== n + '/' + s) { m.geometry = disc(n, s); m.userData.k = n + '/' + s; } m.position.set(p[0], p[1], p[2]); m.quaternion.copy(cam.quaternion); }
  var discs = {};
  function disc(n, s) {   // s: -1 mine, 1 the rival's, 0 the sum, 2 the sum when it is enough
    var k = n + '/' + s; if (discs[k]) return discs[k]; var b = new RC.Lump(n * 5 + s + 3), big = s === 0 || s === 2, R = big ? .56 : .4, c = { '-1': '#fdf0cf', 1: '#6b3a78', 0: '#33403f', 2: '#ffc93a' }[s], ink = s === -1 || s === 2 ? '#2b1d1a' : '#fff4d8';
    b.ball(0, 0, 0, R, R, .1, c, { d: 8, dents: 3, rough: .03 }); b.number(n, 0, 0, .11, R * 1.22, ink, R * .125); if (!big) b.roll([[0, -.36, -.05], [.01, -.62, -.08], [0, -.8, -.1]], .035, '#2b1d1a'); var m = b.mesh(clay); return (discs[k] = m.geometry);
  }
  function paint(t) {
    var n = Math.round(t * FPS), a = now(look, t), q = {}, at = new T.Vector3(), i = 0; boil(reduce ? 0 : n);
    Object.keys(CAST).forEach(function (id) { q[id] = poseOf(id, t); });
    var hold = Object.keys(CAST).filter(function (id) { return q[id].badge && Math.abs(q[id].z - .05) < .02 && Math.abs(q[id].x) < 1; })[0];
    Object.keys(CAST).forEach(function (id) {
      var aim = a[1] === id ? (id === hold || !hold ? (id === 'cod' ? 'toaster' : null) : hold) : a[1], o = aim && q[aim] && q[aim].on ? q[aim] : null;
      if (o) at.set(o.x, o.y + 1.1 * o.k * Math.min(1, o.sy), o.z); else at.copy(cam.position); wear(figs[id], q[id], at, reduce ? 0 : n, i++);
      var f = figs[id], p = q[id]; badge(f.badge, [p.x, p.y + f.d.badge * Math.min(1.05, p.sy) + .16, p.z], f.d.str, CAST[id], p.on && p.badge);
    });
    // splash, drops, the toast, the sum, the scoreboard
    var c = poseOf('crown', t); props.crowns.forEach(function (m, k) { m.visible = !!c.on && c.f === k; m.position.set(c.x, c.y, c.z); });
    var w = Object.keys(CAST).filter(function (id) { return q[id].wet; })[0]; props.drips.visible = !!w; if (w) { props.drips.position.set(q[w].x, q[w].y - .06 * (n % 4), q[w].z); props.drips.scale.setScalar(q[w].k); }
    var b = props.toast, cd = figs.cod.g; b.visible = t >= 7.05;
    if (t < 7.2) { var u = clamp((t - 7.05) / .15, 0, 1), e = edge(-1); b.position.set(mix(e[0], .8, u), 1.6 + .5 * Math.sin(u * 3), .25); b.rotation.set(0, .9 * u, u * 2); }
    else if (t < 8.5) { V.set(0, 1.12 - .8, .3).applyEuler(cd.rotation); b.position.copy(cd.position).add(V); V.set(0, .8, 0).applyEuler(cd.rotation); b.position.add(V); b.rotation.copy(cd.rotation); b.rotation.z += .2; }
    else { var s = wet(1); b.position.set(s[0] + .75, .0 + .03 * Math.sin(n * .5), s[2] + .35); b.rotation.set(-1.15, .3, .1 * Math.sin(n * .4)); b.visible = t > 9; }
    var m = now(sums, t), z = P().sum; badge(props.sum, m && m[1] ? [m[1] < 0 ? z[0] : -z[0], .42 + .04 * Math.sin(n * .6), m[1] < 0 ? z[1] : (set.tall ? -.45 : z[1])] : [0, 0, 0], m ? m[2] : 0, m && m[3] ? 2 : 0, m && m[1]); if (m && m[1]) props.sum.position.add(V.copy(cam.position).sub(props.sum.position).setLength(2));   // nearer to the lens: nobody stands in front of the sum
    if (m && m[1]) props.sum.scale.setScalar(m && t - m[0] < .17 ? 1.35 : 1);
    var d = P().board; [[props.me, -.55, t >= 23.6 ? 2 : 1, -1], [props.he, .55, 1, 1]].forEach(function (v) { v[0].geometry = tally(v[2]); v[0].position.set(d[0] + v[1], 1.74, d[1] + .2); });
    var y = now(says, t); $('#say').textContent !== y[1] && ($('#say').textContent = y[1]);
    $('#cut').className = !reduce && t > LEN - .3 ? 'on' : '';   // the cut back to the first picture
    show();
  }
  var tallies = {}; function tally(n) { if (!tallies[n]) { var b = new RC.Lump(n + 60); b.number(n, 0, 0, 0, .85, '#fff4d8', .085); tallies[n] = b.mesh(clay).geometry; } return tallies[n]; }
  function show() { var a = performance.now(); r.render(S, cam); draws++; if (Q.has('measure')) r.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4)); cost.push(performance.now() - a); if (cost.length > 60) cost.shift(); }
  var beat = 0, late = 0;   // a weak machine: pictures come later than 8 a second for two seconds -> a coarser picture once, never under 1.5
  function pace() { var n = performance.now(); late = n - beat > 125 && n - beat < 3000 ? late + 1 : 0; beat = n; if (late > 15 && r.getPixelRatio() > 1.5) { r.setPixelRatio(1.5); r.setSize(W, H, false); } }

  /* ---- camera: stands still. It is set once so that every point in the list is inside the free part of the window ---- */
  function frame(dir, pts, fov, pad) {
    cam = new T.PerspectiveCamera(fov, W / H, 1, 90); var c = new T.Vector3(), d = new T.Vector3().fromArray(dir).normalize(), D = 30, i;
    pts.forEach(function (p) { c.add(V.fromArray(p)); }); c.divideScalar(pts.length);
    for (i = 0; i < 30; i++) {
      cam.position.copy(c).addScaledVector(d, D); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); var a = 9, b = -9, e = 9, f = -9;
      pts.forEach(function (p) { V.fromArray(p).project(cam); a = Math.min(a, V.x); b = Math.max(b, V.x); e = Math.min(e, V.y); f = Math.max(f, V.y); });
      var x0 = -1 + 2 * pad[3] / W, x1 = 1 - 2 * pad[1] / W, y0 = -1 + 2 * pad[2] / H, y1 = 1 - 2 * pad[0] / H, h = Math.tan(fov * Math.PI / 360) * D, k = Math.max((b - a) / (x1 - x0), (f - e) / (y1 - y0));
      V.set(1, 0, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, ((a + b) - (x0 + x1)) / 2 * h * cam.aspect); V.set(0, 1, 0).applyQuaternion(cam.quaternion); c.addScaledVector(V, ((e + f) - (y0 + y1)) / 2 * h); D *= mix(1, k, .8);
    }
  }
  function label(id, p, html, cls) { var e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = cls; e.innerHTML = html; $('#over').appendChild(e); } V.fromArray(p).project(cam); e.style.left = (V.x + 1) * W / 2 + 'px'; e.style.top = (1 - V.y) * H / 2 + 'px'; return e; }

  /* ---- the still scene: three clay cards on the jetty ---- */
  var HAND = ['toaster', 'crab', 'intern'], picked = -1, pickT = 0;
  function cards() {
    HAND.forEach(function (id, i) {
      var g = new T.Group(), d = RCF.F[id], tm = RCF.TEAMS[d.team], b = new RC.Lump(200 + i), f = RCF.build(id, skinMat);
      b.ball(0, 1.85, 0, .98, 1.85, .13, '#fbeed0', { sq: .22, d: 11, dents: 6, rough: .035 }); b.ball(0, 2.62, .13, .87, .94, .07, tm.col, { sq: .24, d: 9, dents: 2, rough: .025 }); b.ball(0, 2.62, .19, .74, .81, .06, d.team === 'attic' ? '#8fb7e8' : '#fff3cf', { sq: .26, d: 9, dents: 2, rough: .02 });
      [-1, 1].forEach(function (s) { b.ball(s * .72, .06, .1, .16, .11, .24, '#a96a35', { d: 5 }); }); g.add(b.mesh(clay));
      f.g.position.set(0, 1.86, .32); f.g.scale.set(.78, .78, .48); g.add(f.g); g.f = f; var n = new T.Mesh(disc(d.str, -1), clay); n.castShadow = n.receiveShadow = true; n.position.set(-.64, 3.4, .3); n.scale.set(1.05, 1.05, 1); n.geometry.computeBoundingBox(); g.add(n);
      g.position.set((i - 1) * 2.16, .24, .1); g.rotation.set(-.07, (1 - i) * .05, (i - 1) * -.015); S.add(g); (props.cards = props.cards || []).push(g);
      var e = document.createElement('button'); e.className = 'card'; e.innerHTML = '<b>' + d.name + '</b><span>' + tm.name + '</span>'; e.onclick = function () { picked = i; pickT = performance.now(); held = null; last = -1; $('#say').textContent = d.name + ' joins your team.'; props.cards.forEach(function (c, j) { c.btn.setAttribute('aria-pressed', j === i); }); tick(); }; e.setAttribute('aria-pressed', 'false'); $('#over').appendChild(e); g.btn = e;
    });
  }
  function paintCards(u) {   // u: seconds since the pick
    var n = Math.round(u * FPS); boil(reduce ? 0 : n);
    props.cards.forEach(function (g, i) { var on = i === picked, a = clamp(u / .5, 0, 1); if (reduce) a = 1; g.position.y = .24 + (on ? .28 * out(a) + .5 * 4 * a * (1 - a) : 0); g.position.z = .1 + (on ? .7 * out(a) : 0); g.rotation.x = picked < 0 || on ? -.07 : mix(-.07, -.3, out(a));
      var q = blank(); q.on = 1; q.fl = q.fr = on ? 2.4 : 0; q.ep = on ? 1.15 : 1; var f = g.f, at = picked >= 0 && !on ? props.cards[picked].position.clone().add(new T.Vector3(0, 2, 2)) : new T.Vector3((i - 1) * -1.2, 2.4, 7); at.sub(g.position).y -= 1.2; wear(f, q, at, 0, i); f.g.position.set(0, 1.86, .32); f.g.scale.set(.78, .78, .48);
      V.set(-1, .05, .15).add(g.position).project(cam); var x0 = (V.x + 1) * W / 2, y1 = (1 - V.y) * H / 2; V.set(1, 3.75, .15).add(g.position).project(cam); var x1 = (V.x + 1) * W / 2, y0 = (1 - V.y) * H / 2; Object.assign(g.btn.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' }); });
    show();
  }
  /* ---- all ten with names ---- */
  function parade() {
    var ids = Object.keys(RCF.F); ids.forEach(function (id, i) { var f = RCF.build(id, skinMat), col = tall ? i >> 1 : i >> 1, x, z; if (tall) { x = i % 2 ? 1.25 : -1.25; z = (col - 2) * 3.1; } else { x = (col - 2) * 4.3 + (i % 2 ? 1 : -1); z = .1; }
      S.add(f.g); figs[id] = f; f.at = [x, .2, z]; f.badge = new T.Mesh(disc(f.d.str, -1), clay); f.badge.castShadow = true; S.add(f.badge); });
  }
  function paintParade() {
    boil(0); Object.keys(figs).forEach(function (id, i) { var f = figs[id], q = blank(), m = figs[Object.keys(figs)[i ^ 1]]; q.on = 1; q.x = f.at[0]; q.y = f.at[1]; q.z = f.at[2]; q.face = i % 2 ? -.25 : .25; V.fromArray(m.at); wear(f, q, new T.Vector3(m.at[0], 1.5, m.at[2] + 1.2), 0, i); badge(f.badge, [q.x, q.y + f.d.badge + .16, q.z], f.d.str, -1, 1); label('n' + id, [q.x, .1, q.z + .55], '<b>' + f.d.name + '</b>' + (i % 2 ? '' : ''), 'name'); });
    for (var k = 0; k < 5 && !tall; k++) { var t = Object.keys(RCF.TEAMS)[k]; label('t' + k, [(k - 2) * 4.3, .1, 2.3], RCF.TEAMS[t].name, 'team'); } show();
  }

  /* ---- running ---- */
  function stage() {
    W = innerWidth; H = innerHeight; tall = W < H * 1.05; if (!r) { r = new T.WebGLRenderer({ canvas: $('#film'), antialias: true, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.14; clay = RC.material(2.1, .5); skinMat = RC.material(2.3); wave = RC.material(1.7, .54); }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(W, H, false); if (S) S.traverse(function (o) { if (o.geometry && !discs[o.userData.k]) o.geometry.dispose(); }); discs = {}; tallies = {};
    S = new T.Scene(); figs = {}; props = {}; $('#over').innerHTML = ''; RCS.lights(S, tall, W > 900 ? 2048 : 1024);
    var add = function (m) { m.castShadow = m.receiveShadow = true; S.add(m); return m; }, foot = $('#line').offsetHeight + (tall ? 26 : 40);
    set = RCS.build(tall, clay, wave); S.add(set);
    if (scene === 'match') {
      Object.keys(CAST).forEach(function (id) { var f = figs[id] = RCF.build(id, skinMat); S.add(f.g); f.badge = add(new T.Mesh(new T.BufferGeometry(), clay)); }); script();
      props.crowns = [.35, .8, 1.25].map(function (k, i) { return add(RCS.crown(new RC.Lump(40 + i), k).mesh(skinMat)); }); props.drips = add(RCS.drips(new RC.Lump(8)).mesh(skinMat)); props.sum = add(new T.Mesh(new T.BufferGeometry(), clay)); props.sum.castShadow = false; props.me = add(new T.Mesh(tally(1), clay)); props.he = add(new T.Mesh(tally(1), clay));
      var b = new RC.Lump(3); b.ball(0, 0, 0, .34, .3, .06, '#8a4a1c', { sq: .5 }); b.ball(0, 0, .03, .27, .23, .06, '#e9b768', { sq: .5 }); props.toast = add(b.mesh(clay));
      frame(set.plan.dir, tall ? [[-2.95, 0, 5], [2.55, 0, 5], [3.05, 1, -4.4], [-2.95, 0, 0], [-1.85, 2.7, -6.9], [0, 0, 5.2]] : [[-7.75, 0, 1.4], [7.75, 0, 1.4], [0, 2.75, -4.9], [0, 0, 2.2]], tall ? 24 : 22, tall ? [16, 4, foot, 4] : [40, 30, foot, 30]);
    } else if (scene === 'choose') { S.remove(set); set = RCS.build(false, clay, wave); set.position.set(5.7, 0, -.1); S.add(set); cards(); var k = new RC.Lump(9); for (var i = 0; i < 5; i++) k.ball(0, .12, -.7 + i * .52, 4.6, .12, .25, ['#b9783f', '#c98a4b', '#a96a35', '#d29a5c', '#b9783f'][i], { sq: .3, d: 14, dents: 7, rough: .05 }); if (tall) k.ball(.9, 7.4, set.plan.wall + .3, 1, 1, .3, '#ffd95c', { d: 7 }); S.add(k.mesh(clay)); [-.55, .55].forEach(function (x) { add(new T.Mesh(tally(1), clay)).position.set(5.7 + x, 1.74, set.plan.board[1] + .1); });
      frame([0, .2, 1], [[-3.3, .05, .6], [3.3, .05, .6], [0, 4.4, .1]], 24, tall ? [H * .24, 6, foot + 40, 6] : [70, 260, foot + 20, 260]); $('#say').textContent = 'Pick one for your team.';
    } else { S.remove(set); var gr = new RC.Lump(4), A = [], I = []; for (var y = 0; y <= 40; y++) for (var x = 0; x <= 60; x++) { A.push((x - 30) * .85, .16 + .12 * RC.noise(x * .5, y * .5, 1), (y - 32) * .8); if (x < 60 && y < 40) { var c = y * 61 + x; I.push(c, c + 61, c + 1, c + 1, c + 61, c + 62); } } gr.add(A, I, ['#8dbb4a', '#7fae43'], .05); S.add(gr.mesh(clay)); parade();
      frame([0, tall ? .8 : .42, 1], tall ? [[-2.4, 0, 7.4], [2.4, 0, 7.4], [0, 2.4, -6.4]] : [[-10, 0, 2.7], [10, 0, 2.7], [0, 2.9, 0]], 22, [16, 14, 30, 14]); $('#line').style.display = 'none'; }
    last = -1;
  }
  var t0 = 0, pause = Q.has('still') || Q.has('t');
  function clock() { if (held != null) return held; var t = ((performance.now() - t0) / 1000) % LEN; if (reduce) return now(CUTS, t)[1]; return Math.floor(t * FPS) / FPS; }
  function tick() {   // called on every page frame, draws at most 12 times a second and not at all when nothing changed
    if (scene === 'figures') { if (last < 0) { last = 1; paintParade(); } return; }
    if (scene === 'choose') { var u = picked < 0 ? 0 : Math.min(1, Math.floor((performance.now() - pickT) / 1000 * FPS) / FPS); if (u !== last) { last = u; paintCards(u); } return; }
    var t = clock(); if (t !== last) { last = t; paint(t); if (held == null && !reduce) pace(); }
  }
  function loop() { if (!document.hidden) tick(); requestAnimationFrame(loop); }
  function start() {
    var d = RC.skin; stage(); plaque(); held = Q.has('t') ? +Q.get('t') : pause ? 0 : null; t0 = performance.now(); if (!pause || scene !== 'match') requestAnimationFrame(loop); else tick();
    var w; addEventListener('resize', function () { clearTimeout(w); w = setTimeout(function () { stage(); tick(); }, 150); });
  }
  function plaque() {   // the text strip is pressed from the same clay: the skin, lit from the lamp's side
    var s = RC.skin().image, c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'), I = x.createImageData(512, 512); for (var i = 0; i < I.data.length; i += 4) { var l = 1 + (s.data[i] - 128) * .0016 + (s.data[i + 1] - 128) * .0022 + (s.data[i + 2] - 140) * .0006; I.data[i] = 251 * l; I.data[i + 1] = 236 * l; I.data[i + 2] = 203 * l; I.data[i + 3] = 255; } x.putImageData(I, 0, 0); document.documentElement.style.setProperty('--clay', 'url(' + c.toDataURL('image/jpeg', .85) + ')');
  }
  return { start: start, seek: function (t) { held = Math.round(t * FPS) / FPS; last = -1; tick(); }, len: LEN, fps: FPS, stats: function () { return { draws: draws, ms: cost.reduce(function (a, b) { return a + b; }, 0) / cost.length, calls: r.info.render.calls, tris: r.info.render.triangles }; } };
})(RC, RCF, RCS);
