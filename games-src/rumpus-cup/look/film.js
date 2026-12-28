/* Rumpus Cup look, part 7: the film (global LOOK): renderer, camera, one picture of a match, the card and figure pages. What happens when is stage.js.
   ?scene=choose | figures, ?t=12.5 (one still), ?still=1 (nothing runs by itself, for tests), ?reduce=1 (simple cuts), ?plain=1 (without the kept picture, to compare). */
var LOOK = (function (RC, RCF, RCS) { 'use strict';
  var T = RC.T, Q = new URLSearchParams(location.search), FPS = 12, $ = function (s) { return document.querySelector(s); };
  var scene = Q.get('scene') || 'match', reduce = Q.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r, S, cam, key, clay, skinMat, wave, set, tall, figs = {}, props = {}, draws = 0, last = -1, W = 0, H = 0, cost = [], tris = 0, calls = 0, small = false, st = RC.stage, blank = st.blank;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, out = function (u) { return 1 - Math.pow(1 - u, 3); };
  function P() { return set.plan; }

  /* the film of the first trial, now a list like any other */
  var FILM = [
    { e: 'bench', id: 'pig', fig: 'pig', side: -1, n: 3, there: 1 }, { e: 'bench', id: 'crab', fig: 'crab', side: 1, n: 4, there: 1 }, { e: 'enter', id: 'cod', fig: 'cod', side: 1, n: 5, how: 'raft', there: 1, text: 'Cod in Wellies holds the raft. Beat 5.' },
    { e: 'enter', id: 'sheep', fig: 'sheep', side: -1, n: 2 }, { e: 'sum', side: -1, got: 2, need: 5, text: 'Shorn Sheep brings 2. Not enough.' }, { e: 'enter', id: 'toaster', fig: 'toaster', side: -1, n: 4 }, { e: 'sum', side: -1, got: 6, need: 5, ok: 1, text: 'Grumpy Toaster adds 4. That makes 6!' },
    { e: 'knock', kind: 'toaster' }, { e: 'bench', id: 'cod', fig: 'cod', side: 1 }, { e: 'raft', id: 'toaster', side: -1, n: 4, text: 'Your Toaster holds the raft with 4.' },
    { e: 'enter', id: 'auntie', fig: 'auntie', side: 1, n: 5 }, { e: 'sum', side: 1, got: 5, need: 4, ok: 1, text: 'The rival plays Auntie Boo: 5. Enough!' }, { e: 'knock', kind: 'auntie' }, { e: 'bench', id: 'toaster', fig: 'toaster', side: -1 }, { e: 'bench', id: 'sheep', fig: 'sheep', side: -1 },
    { e: 'raft', id: 'auntie', side: 1, n: 5, text: 'Auntie Boo holds the raft. Beat 5.' }, { e: 'enter', id: 'intern', fig: 'intern', side: -1, n: 1 }, { e: 'sum', side: -1, got: 1, need: 5, text: 'Moon Intern brings 1. Oh dear.' }, { e: 'enter', id: 'major', fig: 'major', side: -1, n: 5 }, { e: 'sum', side: -1, got: 6, need: 5, ok: 1, text: 'Major Tumble adds 5. That makes 6!' },
    { e: 'knock', kind: 'major' }, { e: 'bench', id: 'auntie', fig: 'auntie', side: 1 }, { e: 'raft', id: 'major', side: -1, n: 5, text: 'Your Major takes the raft.' }, { e: 'won', side: -1, text: 'You win the match!' }];

  /* ---- one picture ---- */
  function now(list, t) { var a = null; list.forEach(function (x) { if (t >= x[0] - 1e-6 && (!a || x[0] >= a[0])) a = x; }); return a; }
  var E = new T.Euler(), V = new T.Vector3(), V2 = new T.Vector3();
  function wear(f, q, at, n, i) {   // put a pose on a figure
    f.g.visible = !!q.on; if (!q.on) return; var shut = !reduce && !q.mid && q.ep === 1 && RCF.blink(f.id, n / FPS + i * .4); q = RCF.habit(f.id, q, n / FPS + i * .7); RCF.detail(f, q.k >= .8); var br = 1 + .012 * Math.sin(n * .5 + i * 1.7), sy = q.sy * br, sx = q.sx * (q.sy === 1 ? 1 : Math.pow(q.sy, -.28)), ax = Math.abs(sx), sz = q.sz * ax;   // sx below 0: the figure mirrored
    f.sq.scale.set(sx, sy, sz); f.g.scale.setScalar(q.k); f.g.rotation.set(q.rx, q.face, q.rz, 'YXZ'); f.g.position.set(q.x, q.y, q.z);
    if (q.mid) { V.set(0, .8 * q.k, 0).applyEuler(f.g.rotation); f.g.position.sub(V); f.g.position.y += .8 * q.k; }
    f.arms[0].rotation.set(-q.fl * .35, 0, -q.fl); f.arms[1].rotation.set(-q.fr * .35, 0, q.fr); f.arms.forEach(function (a) { a.scale.set(1 / ax, sy < .4 ? 1 : 1 / sy, 1 / Math.max(.4, sz)); if (sy < .4) a.rotation.set(0, 0, a === f.arms[0] ? -1.5 : 1.5); }); f.body.receiveShadow = sy > .4;
    if (f.extra) { f.extra.visible = q.ex > -5; f.extra.position.copy(f.extra.userData.home); f.extra.position.y += Math.max(-5, q.ex); f.extra.scale.setScalar(q.es); if (f.id === 'sheep' && q.es > 1) f.extra.position.z -= (q.es - 1) * .1; }
    f.eyes.forEach(function (e, j) {
      var d = f.d.eyes[j]; e.position.set(d[0] * sx, d[1] * sy + (q.sy < .4 ? d[3] * .6 : 0), d[2] * sz + (sz < .6 ? .12 : 0) + q.ez); e.scale.setScalar(q.ep * (1 + .02 * Math.sin(n + j))); if (shut) e.scale.y *= .14;
      V.set(d[0], d[1], d[2]).applyEuler(f.g.rotation).add(f.g.position); V2.copy(at).sub(V); var yaw = Math.atan2(V2.x, V2.z) - q.face, pit = -Math.atan2(V2.y, Math.hypot(V2.x, V2.z)); while (yaw > 3.15) yaw -= 6.283; while (yaw < -3.15) yaw += 6.283;
      e.rotation.set(clamp(pit, -.6, .6) + (j ? .1 : -.06), clamp(yaw, -.72, .72) + (j ? -.16 : .1), 0, 'YXZ'); 
    });
  }
  function boil(n) { var k = n % 3; skinMat.userData.uBoil.value.set(.011 + k * .017, k * .013, k === 1 ? .021 : 0); }
  function badge(m, p, n, s, on) {   // s as in disc()
    m.visible = !!on; if (!on) return; m.geometry = disc(n, s); m.userData.lo = m.geometry; m.position.set(p[0], p[1], p[2]); m.quaternion.copy(cam.quaternion); }
  var discs = {};
  function disc(n, s) {   // s: -1 mine, 1 the rival's, 0 the sum, 2 the sum when it is enough, 3 and 4 the counter on my and the rival's bench, 5 and 6 the number of a small attacker
    var k = n + '/' + s; if (discs[k]) return discs[k]; var tag = s > 2, many = s === 3 || s === 4, big = s === 0 || s === 2, b = new RC.Lump((+n || 1) * 5 + s + 3, big ? .8 : .6), R = big ? .56 : tag ? .27 : .4, c = { '-1': '#fdf0cf', 1: '#6b3a78', 0: '#33403f', 2: '#ffc93a', 3: '#fdf0cf', 4: '#6b3a78', 5: '#fdf0cf', 6: '#6b3a78' }[s], ink = s === -1 || s === 2 || s === 3 || s === 5 ? '#2b1d1a' : '#fff4d8', two = String(n).length > 1;
    b.ball(0, 0, 0, R, R, .1, c, { d: 8, dents: 3, rough: .03 }); b.number(many ? 'x' + n : n, 0, 0, .11, R * (many ? .82 : two ? .92 : 1.22), ink, R * (many ? .11 : two ? .105 : .125)); if (!big && !tag) b.roll([[0, -.36, -.05], [.01, -.62, -.08], [0, -.8, -.1]], .035, '#2b1d1a'); return (discs[k] = b.mesh(clay).geometry);
  }
  function add(g, mat, shade) { var m = new T.Mesh(g, mat); m.castShadow = shade !== false; m.receiveShadow = true; m.visible = false; S.add(m); return m; }
  function figure(id, kind) { var f = figs[id]; if (f && f.id === kind) return f; if (f) S.remove(f.g, f.badge); f = figs[id] = RCF.build(kind, skinMat); f.badge = add(new T.BufferGeometry(), clay); S.add(f.g); return f; }
  function thing(k) {   // a loose thing of a knock, made when first needed. Ring and bucket are the figures' own
    if (!props[k]) { var g, own = { ring: 'pig', bucket: 'bucket' }[k]; if (own) g = RCF.shapes(own, 0).extra; else { var b = new RC.Lump(3, .75); RCS.LOOSE[k](b); g = b.mesh(clay).geometry; } props[k] = add(g, clay, k !== 'puddle' && k !== 'lips'); props[k].userData.lo = own ? RCF.shapes(own, 1).extra : g; } return props[k];
  }
  var THINGS = ['toast', 'tea', 'puddle', 'lips', 'plunger', 'bucket', 'ring'];
  function paint(X, t) {
    var n = Math.round(t * FPS), a = now(X.look, t)[1], hold = now(X.holds, t)[1], q = {}, at = new T.Vector3(), ids = Object.keys(X.cast), boxes = [], cast = [], line; if (reduce) n = 0; boil(n);
    var shade = function (m) { if (m.visible && m.castShadow) cast.push(m); }, low = function (m) { return m && m.userData.lo; };
    ids.forEach(function (id) { q[id] = st.pose(X, id, t); if (!q[id].on) { delete q[id]; if (figs[id]) { figs[id].g.visible = figs[id].badge.visible = false; } } else if (q[id].badge === 1 && id !== String(hold)) line = id; });
    Object.keys(figs).forEach(function (id) { if (!X.cast[id]) figs[id].g.visible = figs[id].badge.visible = false; });
    ids.forEach(function (id, i) {
      if (!q[id]) return; var p = q[id], f = figure(id, X.cast[id].fig), aim = String(a) === id ? (id === String(hold) ? line : hold) : a, o = aim != null && q[aim];
      if (o) at.set(o.x, o.y + 1.1 * o.k * Math.min(1, o.sy), o.z); else at.copy(cam.position); wear(f, p, at, n, i); f.g.updateMatrix();
      var sd = X.cast[id].side, two = p.badge === 2, high = tall && sd > 0 && f.d.badge > 2.25; badge(f.badge, two ? [p.x, p.y + .1, p.z + .4] : [p.x, p.y + (high ? 2.25 : f.d.badge) * Math.min(1.05, p.sy) + .16, p.z + (high ? .45 : 0)], p.n, two ? (sd < 0 ? 5 : 6) : sd, p.badge); f.badge.scale.setScalar((p.pop ? 1.35 : 1) * (two ? (sd > 0 && tall ? 1.3 : 1.12) : 1)); shade(f.badge); f.all.forEach(shade);
      var hi = (f.d.badge + (p.badge ? .7 : 0)) * p.k * Math.max(1, p.sy), wide = 1.05 * p.k * Math.max(1, Math.abs(p.sx), p.es * .5) + (p.rz ? .4 : 0); boxes.push([p.x, p.y - .2 - (p.mid ? .4 : 0), p.y + hi, p.z, wide, p.y, .62 * p.k * Math.max(.8, Math.abs(p.sx))]);
    });
    // splashes, drops, the loose things, counters, the sum, the scoreboard
    for (var c = 0; c < 3; c++) { var w = st.pose(X, 'crown' + c, t); props.crowns[c].forEach(function (m, k) { m.visible = !!w.on && w.f === k; m.position.set(w.x, w.y, w.z); m.scale.setScalar(w.k); shade(m); }); if (w.on) boxes.push([w.x, -.4, 1.9, w.z, 1.9]); }
    var bit = st.pose(X, 'crumbs', t); props.crumbs.forEach(function (m, k) { m.visible = !!bit.on && bit.f === k; m.position.set(bit.x, bit.y, bit.z); m.quaternion.copy(cam.quaternion); });
    var drip = 0; ids.forEach(function (id) { if (!q[id] || !q[id].wet || drip > 1) return; var m = props.drips[drip++]; m.visible = true; m.position.set(q[id].x, q[id].y - .06 * (n % 4), q[id].z); m.scale.setScalar(q[id].k); }); for (; drip < 2; drip++) props.drips[drip].visible = false;
    THINGS.forEach(function (k) {
      var p = X.tracks['p:' + k] ? st.pose(X, 'p:' + k, t) : blank(); if (!p.on || p.to && !q[p.to]) { if (props[k]) props[k].visible = false; return; } var m = thing(k), z = p.to && q[p.to]; m.visible = true; m.rotation.set(p.rx, p.face, p.rz, 'YXZ'); m.scale.set(p.sx * p.k, p.sy * p.k, p.sz * p.k);
      if (z) { var g = figs[p.to].g; V.set(p.o[0] * z.sx, p.o[1] * z.sy, p.o[2] * z.sz + (z.sz < .6 ? .16 : 0)).applyMatrix4(g.matrix); m.position.copy(V); m.quaternion.premultiply(g.quaternion); } else m.position.set(p.x, p.y, p.z); shade(m); if (m.castShadow) boxes.push([m.position.x, m.position.y - .8, m.position.y + .8, m.position.z, .8]);
    });
    var tags = {}; X.tags.forEach(function (g) { if (t >= g[0] - 1e-6) tags[g[1] + '/' + g[2]] = g; }); props.tags.forEach(function (m, i) { var s = i < 6 ? -1 : 1, g = tags[s + '/' + i % 6], on = g && g[3] > 1; badge(m, on ? [g[4][0] - s * .36, g[4][1] + .16, g[4][2] + .42] : null, on ? g[3] : 0, s < 0 ? 3 : 4, on); });
    var m = now(X.sums, t), z = P().sum; badge(props.sum, m && m[1] ? [m[1] < 0 ? z[0] : -z[0], .42 + .04 * Math.sin(n * .6), m[1] < 0 ? z[1] : (tall ? -.45 : z[1])] : null, m ? m[2] : 0, m && m[3] ? 2 : 0, m && m[1]); if (m && m[1]) { props.sum.position.add(V.copy(cam.position).sub(props.sum.position).setLength(2)); props.sum.scale.setScalar(t - m[0] < .17 ? 1.35 : 1); }   // nearer to the lens: nobody stands in front of the sum
    var d = P().board, sc = now(X.scores, t)[1]; [[props.me, -.55, sc[0]], [props.he, .55, sc[1]]].forEach(function (v) { v[0].visible = true; v[0].geometry = tally(v[2]); v[0].position.set(d[0] + v[1], 1.74 + d[2], d[1] + .2); });
    var y = now(X.says, t)[1] || '\u00a0'; if ($('#say').textContent !== y) $('#say').textContent = y;
    show(n >> 1, boxes, cast.filter(low));
  }
  var tallies = {}; function tally(n) { if (!tallies[n]) { var b = new RC.Lump(n + 60); b.number(n, 0, 0, 0, .85, '#fff4d8', .085); tallies[n] = b.mesh(clay).geometry; } return tallies[n]; }
  function show(n, boxes, cast) {
    var a = performance.now(); if (!RC.keep.info()) r.render(S, cam); else RC.keep.picture(n, boxes, cast); draws++; calls = r.info.render.calls; tris = r.info.render.triangles;
    if (Q.has('measure')) r.getContext().readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4)); cost.push(performance.now() - a); if (cost.length > 60) cost.shift();
  }
  var beat = 0, late = 0;   // a weak machine: pictures come later than 8 a second for two seconds -> a coarser picture once, never under 1.5
  function pace() { var n = performance.now(); late = n - beat > 125 && n - beat < 3000 ? late + 1 : 0; beat = n; if (late > 15 && r.getPixelRatio() > 1.5) { small = true; r.setPixelRatio(1.5); r.setSize(W, H, false); keep(); refine(); } }
  function refine() { if (!r || scene !== 'match') return; if (RC.keep.more()) requestAnimationFrame(refine); else st.redraw(); }   // after a new window size: the set gets finer while the match goes on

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
      var e = document.createElement('button'); e.className = 'card'; e.innerHTML = '<b>' + d.name + '</b><span>' + tm.name + '</span>'; e.onclick = function () { picked = i; pickT = performance.now(); last = -1; $('#say').textContent = d.name + ' joins your team.'; props.cards.forEach(function (c, j) { c.btn.setAttribute('aria-pressed', j === i); }); tick(); }; e.setAttribute('aria-pressed', 'false'); $('#over').appendChild(e); g.btn = e;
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
    var ids = Object.keys(RCF.F).slice(0, 10); ids.forEach(function (id, i) { var f = RCF.build(id, skinMat), col = tall ? i >> 1 : i >> 1, x, z; if (tall) { x = i % 2 ? 1.25 : -1.25; z = (col - 2) * 3.1; } else { x = (col - 2) * 4.3 + (i % 2 ? 1 : -1); z = .1; }
      S.add(f.g); figs[id] = f; f.at = [x, .2, z]; f.badge = new T.Mesh(disc(f.d.str, -1), clay); f.badge.castShadow = true; S.add(f.badge); });
  }
  function paintParade() {
    boil(0); Object.keys(figs).forEach(function (id, i) { var f = figs[id], q = blank(), m = figs[Object.keys(figs)[i ^ 1]]; q.on = 1; q.x = f.at[0]; q.y = f.at[1]; q.z = f.at[2]; q.face = i % 2 ? -.25 : .25; V.fromArray(m.at); wear(f, q, new T.Vector3(m.at[0], 1.5, m.at[2] + 1.2), 0, i); badge(f.badge, [q.x, q.y + f.d.badge + .16, q.z], f.d.str, -1, 1); label('n' + id, [q.x, .1, q.z + .55], '<b>' + f.d.name + '</b>' + (i % 2 ? '' : ''), 'name'); });
    for (var k = 0; k < 5 && !tall; k++) { var t = Object.keys(RCF.TEAMS)[k]; label('t' + k, [(k - 2) * 4.3, .1, 2.3], RCF.TEAMS[t].name, 'team'); } show();
  }

  /* ---- running ---- */
  var todo = [], ready = [], turnOn = 0, NEEDS = { toaster: ['toast'], teapot: ['tea', 'puddle'], cod: ['lips'], intern: ['plunger'], bucket: ['bucket'], pig: ['ring'] };
  function warm(list) {   // onto the graphics chip now, not in the middle of a hop
    var g = new T.Scene(), m = new T.MeshBasicMaterial(), to = new T.WebGLRenderTarget(1, 1); list.forEach(function (x) { if (x) { var o = new T.Mesh(x, m); o.frustumCulled = false; g.add(o); } }); r.setRenderTarget(to); r.render(g, cam); r.setRenderTarget(null); to.dispose(); m.dispose();
  }
  function make(k) { [0, 1].forEach(function (l) { var o = RCF.shapes(k, l); warm([o.body, o.extra].concat(o.arms, o.eyes)); }); (NEEDS[k] || []).forEach(function (p) { warm([thing(p).geometry]); }); }
  /* the figures of a match, one a picture so the page never stands still for long; fresh: a new match, what it does not need is thrown away. Returns true when there is something to wait for */
  function load(kinds, fresh, done) {
    kinds = kinds.filter(function (k, i) { return kinds.indexOf(k) === i; });
    if (fresh) {
      Object.keys(figs).forEach(function (id) { S.remove(figs[id].g, figs[id].badge); }); figs = {}; THINGS.forEach(function (k) { if (props[k]) { S.remove(props[k]); props[k].geometry.dispose(); delete props[k]; } });
      Object.keys(discs).forEach(function (k) { discs[k].dispose(); }); discs = {}; RCF.forget(kinds); todo = []; ready = [];
    }
    todo = todo.concat(kinds.filter(function (k) { return todo.indexOf(k) < 0 && !RCF.has(k); })); ready = [done]; if (!todo.length && !(fresh && RC.keep.unfinished())) { done(); return false; }
    var me = ++turnOn, step = function () { if (me !== turnOn || !r) return; if (todo.length) { make(todo[0]); todo.shift(); } if (RC.keep.more() || todo.length) requestAnimationFrame(step); else { st.redraw(); var f = ready; ready = []; f.forEach(function (x) { x(); }); } }; requestAnimationFrame(step); return true;
  }
  function keep() { if (scene === 'match' && !Q.has('plain')) RC.keep.make({ r: r, S: S, cam: cam, key: key, set: set, mats: [clay, skinMat, wave], lake: [P().lake[0] + .9, P().lake[1] + .8], lens: tall ? .19 : .3, n: +Q.get('n') || 24, ms: +Q.get('ms') || 900 }); }
  function clear() { RC.keep.drop(); if (S) S.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); Object.keys(discs).forEach(function (k) { discs[k].dispose(); }); Object.keys(tallies).forEach(function (k) { tallies[k].dispose(); }); discs = {}; tallies = {}; figs = {}; props = {}; }
  function stage() {
    W = innerWidth; H = innerHeight; tall = W < H * 1.05; if (!r) { r = new T.WebGLRenderer({ canvas: $('#film'), antialias: true, powerPreference: 'low-power' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.14; clay = RC.material(2.1, .5); skinMat = RC.material(2.3); wave = RC.material(1.7, .54); }
    clear(); r.shadowMap.autoUpdate = true; r.setPixelRatio(Math.min(small ? 1.5 : 2, devicePixelRatio || 1)); r.setSize(W, H, false);
    S = new T.Scene(); $('#over').innerHTML = ''; key = RCS.lights(S, tall, W > 900 ? 2048 : 1024); var foot = $('#line').offsetHeight + (tall ? 26 : 40);
    set = RCS.build(tall, clay, wave); S.add(set);
    if (scene === 'match') {
      var crowns = [0, 1, 2, 3, 4].map(function (k) { return RCS.crown(new RC.Lump(40 + k, .6), k).mesh(null).geometry; }); props.crumbs = [0, 1, 2].map(function (k) { return add(RCS.crumbs(new RC.Lump(50 + k, .8), k).mesh(null).geometry, skinMat, false); }); props.crowns = [0, 1, 2].map(function () { return crowns.map(function (g) { var m = add(g, skinMat); m.userData.lo = g; return m; }); });
      var dr = RCS.drips(new RC.Lump(8, .6)).mesh(null).geometry; props.drips = [0, 1].map(function () { return add(dr, skinMat, false); }); props.sum = add(new T.BufferGeometry(), clay, false); props.me = add(tally(1), clay, false); props.he = add(tally(1), clay, false); props.tags = []; for (var g = 0; g < 12; g++) props.tags.push(add(new T.BufferGeometry(), clay, false));
      frame(set.plan.dir, tall ? [[-2.95, 0, 5], [2.55, 0, 5], [3.05, 1, -4.4], [-2.95, 0, 0], [-1.85, 2.7, -6.9], [0, 0, 5.2]] : [[-7.75, 0, 1.4], [7.75, 0, 1.4], [0, 2.75, -4.9], [0, 0, 2.2]], tall ? 24 : 22, tall ? [16, 4, foot, 4] : [40, 30, foot, 30]); keep();
    } else if (scene === 'choose') { S.remove(set); set = RCS.build(false, clay, wave); set.position.set(5.7, 0, -.1); S.add(set); cards(); var k = new RC.Lump(9); for (var i = 0; i < 5; i++) k.ball(0, .12, -.7 + i * .52, 4.6, .12, .25, ['#b9783f', '#c98a4b', '#a96a35', '#d29a5c', '#b9783f'][i], { sq: .3, d: 14, dents: 7, rough: .05 }); if (tall) k.ball(.9, 7.4, set.plan.wall + .3, 1, 1, .3, '#ffd95c', { d: 7 }); S.add(k.mesh(clay)); [-.55, .55].forEach(function (x) { var m = add(tally(1), clay); m.visible = true; m.position.set(5.7 + x, 1.74 + set.plan.board[2], set.plan.board[1] + .1); });
      frame([0, .2, 1], [[-3.3, .05, .6], [3.3, .05, .6], [0, 4.4, .1]], 24, tall ? [H * .24, 6, foot + 40, 6] : [70, 260, foot + 20, 260]); $('#say').textContent = 'Pick one for your team.';
    } else { S.remove(set); var gr = new RC.Lump(4), A = [], I = []; for (var y = 0; y <= 40; y++) for (var x = 0; x <= 60; x++) { A.push((x - 30) * .85, .16 + .12 * RC.noise(x * .5, y * .5, 1), (y - 32) * .8); if (x < 60 && y < 40) { var c = y * 61 + x; I.push(c, c + 61, c + 1, c + 1, c + 61, c + 62); } } gr.add(A, I, ['#8dbb4a', '#7fae43'], .05); S.add(gr.mesh(clay)); parade();
      frame([0, tall ? .8 : .42, 1], tall ? [[-2.4, 0, 7.4], [2.4, 0, 7.4], [0, 2.4, -6.4]] : [[-10, 0, 2.7], [10, 0, 2.7], [0, 2.9, 0]], 22, [16, 14, 30, 14]); $('#line').style.display = 'none'; }
    last = -1;
  }
  function tick() {   // the two pages without a match: a picture only when something changed
    if (scene === 'figures') { if (last < 0) { last = 1; paintParade(); } return; }
    var u = picked < 0 ? 0 : reduce ? 1 : Math.min(1, Math.floor((performance.now() - pickT) / 1000 * FPS) / FPS); if (u !== last) { last = u; paintCards(u); } if (picked >= 0 && u < 1) requestAnimationFrame(tick);
  }
  function start(o) {   // o: {score, events, onEvent, onEnd, speed}; without events the film of the first trial runs in a loop
    o = o || {}; var demo = !o.events && scene === 'match', still = Q.has('still') || Q.has('t'); stage(); plaque();
    if (scene === 'match') {
      if (demo) { o.score = [1, 1]; o.onEnd = function () { if (!still) setTimeout(function () { $('#cut').className = reduce ? '' : 'on'; setTimeout(function () { $('#cut').className = ''; st.play(FILM); }, reduce ? 0 : 300); }, 1500); }; }
      st.open({ plan: P, tall: function () { return tall; }, reduced: function () { return reduce; }, paint: paint, pace: pace, load: load, busy: function () { return todo.length > 0 || RC.keep.unfinished(); } }, o); if (still) o.held = true; st.play(o.events || FILM); if (still) { st.pause(); if (Q.has('t')) st.seek(+Q.get('t')); }
    } else tick();
    var w, again = function () { clearTimeout(w); w = setTimeout(function () { stage(); if (scene === 'match') { st.redraw(); if (!todo.length) refine(); } else tick(); }, 150); }; addEventListener('resize', again); $('#film').addEventListener('webglcontextlost', function (e) { e.preventDefault(); }); $('#film').addEventListener('webglcontextrestored', again);
    LOOK.close = function () { removeEventListener('resize', again); clearTimeout(w); st.close(); clear(); RCF.forget(); todo = []; ready = []; r.dispose(); r = S = null; };
  }
  function plaque() {   // the text strip is pressed from the same clay: the skin, lit from the lamp's side
    var s = RC.skin().image, c = document.createElement('canvas'); c.width = c.height = 512; var x = c.getContext('2d'), I = x.createImageData(512, 512); for (var i = 0; i < I.data.length; i += 4) { var l = 1 + (s.data[i] - 128) * .0016 + (s.data[i + 1] - 128) * .0022 + (s.data[i + 2] - 140) * .0006; I.data[i] = 251 * l; I.data[i + 1] = 236 * l; I.data[i + 2] = 203 * l; I.data[i + 3] = 255; } x.putImageData(I, 0, 0); document.documentElement.style.setProperty('--clay', 'url(' + c.toDataURL('image/jpeg', .85) + ')');
  }
  return { start: start, look: function () { return { figs: figs, cam: cam, }; }, info: function () { return r.info; }, film: FILM, seek: st.seek, plan: function () { return set.plan; }, stats: function () { return { draws: draws, ms: cost.reduce(function (a, b) { return a + b; }, 0) / cost.length, calls: calls, tris: tris, keep: RC.keep.info() }; } };
})(RC, RCF, RCS);
