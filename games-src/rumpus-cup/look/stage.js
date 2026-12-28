/* Rumpus Cup look, part 6: the stage (RC.stage). It turns a list of events into one timeline and plays it: 1x, 2x, pause, skip, jump to any event. A picture is a
   pure function of the time, so a jump always shows the right one. The events are listed in STAGE.md; the drawing is film.js. */
RC.stage = (function (RC, RCF) { 'use strict';
  var FPS = 12, JOKE = .62, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, mix = function (a, b, u) { return a + (b - a) * u; }, soft = function (u) { return u * u * (3 - 2 * u); }, out = function (u) { return 1 - Math.pow(1 - u, 3); };
  function blank() { return { on: 0, x: 0, y: 0, z: 0, face: 0, rx: 0, rz: 0, mid: 0, sx: 1, sy: 1, sz: 1, k: 1, fl: 0, fr: 0, ex: 0, es: 1, ep: 1, ez: 0, badge: 0, n: 0, pop: 0, wet: 0, f: 0, to: null, o: null }; }

  /* ---- a list of events becomes tracks: per figure or thing pieces [from, to, what it does to the pose] ---- */
  function build(list, plan, tall, score) {
    var X = { tracks: {}, look: [[0, null]], says: [[0, '']], hits: [], sums: [], holds: [[0, null]], tags: [], sounds: [], scores: [[0, score.slice()]], start: [], still: [], cast: {}, end: 0 }, m = { pos: {}, tall: tall, wet: wet }, t = 0, line = [], hold = null, under = [], bench = [[], []], free = {}, afloat = {}, small = {};
    function seg(id, a, d, fn) { (X.tracks[id] = X.tracks[id] || []).push([a, a + d, fn]); }
    function hop(id, a, d, from, to, n, h, o) {   // n hops, flat before and after each, long in the air
      n = n || 1; seg(id, a, d, function (u, q) {
        var w = Math.min(.9999, u) * n, f = w % 1, i = Math.floor(w), air = clamp((f - .15) / .7, 0, 1), e = (i + soft(air)) / n, up = air > 0 && air < 1; q.on = 1;
        q.x = mix(from[0], to[0], e); q.z = mix(from[2], to[2], e); q.y = mix(from[1], to[1], e) + (h || 1) * 4 * air * (1 - air); q.sy = up ? 1.16 : .76; q.fl = q.fr = up ? 1.5 : .2; if (u >= 1) { q.x = to[0]; q.y = to[1]; q.z = to[2]; q.sy = 1; q.fl = q.fr = 0; } Object.assign(q, o || {});
      }); m.pos[id] = to; for (var i = 1; i <= n; i++) sound(a + d * i / n, 'pat');
    }
    function fly(id, a, d, from, to, h, spin, o) { seg(id, a, d, function (u, q) { q.on = u < 1; q.x = mix(from[0], to[0], u); q.z = mix(from[2], to[2], u); q.y = mix(from[1], to[1] - .5, u) + h * 4 * u * (1 - u); q.mid = 1; q.badge = 0; q.fl = q.fr = 2.4; q.ep = 1.25; Object.assign(q, o || {}); spin(u, q); }); }
    function sound(a, k) { X.sounds.push([a, k]); }
    function say(a, s) { if (s) X.says.push([a, s]); }
    function eye(a, id) { X.look.push([a, id]); }
    function off(id, a) { seg(id, a, 0, function (u, q) { q.on = 0; }); }
    function drift(id, a) { var w = m.lastWet; seg(id, a, 0, function (u, q) { q.on = 0; }); seg(id, a + .6, 2.6, function (u, q, now) { Object.assign(q, { on: u < 1 ? 1 : 0, to: null, x: w[0] + .75, y: .03 * Math.sin(now * 6), z: w[2] + .35, rx: -1.15, face: .3, rz: .1 * Math.sin(now * 5), sx: 1, sy: 1, sz: 1, k: 1 }); }); }
    function gate(s) { var c = plan.in[s < 0 ? 0 : 1]; return [c[0], .2, c[1]]; }
    function jetty(s) { return s < 0 ? plan.my : plan.his; }
    function spot(s, i) { var c = jetty(s), p = [[1.92, .25], [.72, .25], [1.32, -.62], [2.25, -.62], [.42, -.62]][Math.min(i, 4)]; return [c[0] - s * p[0] + (i > 4 ? .12 * (i - 4) : 0), .2, c[1] + p[1]]; }
    function seat(s, i) { var c = jetty(s), back = i < 3, col = i % 3; return [c[0] + s * (back ? 2.18 - col * .98 : 1.9 - col * .98), back ? 1.02 : .56, c[1] + (back ? -.5 : .4)]; }
    function centre(s) { return [s * .62, .24, .05]; }
    function lie(s, i) { var p = [[1.42, -.72], [1.45, .78], [.72, -.95], [.7, .98], [1.5, 0]][i % 5]; return [s * (p[0] - (i > 4 ? .3 : 0)), .24, p[1]]; }
    function wet(s, i) { var c = plan.splash[s < 0 ? 0 : 1], w = [c[0] + s * (i || 0) * (tall ? .25 : .5), -.35, c[1] + ((i || 0) % 2 ? .45 : 0)]; m.lastWet = w; return w; }
    function row(s, i, n) { var c = jetty(s), L = s < 0 ? 4 : 2.7, w = Math.min(.78, L / Math.max(1, n - 1)); return [c[0] + s * (2.2 - i * w), .2, c[1] + .78]; }   // the older attackers, small, along the front edge, each with its number
    m.blank = blank; m.seg = seg; m.hop = hop; m.fly = fly; m.sound = sound; m.off = off; m.drift = drift;
    /* weight for every knock, laid over the joke it has: the attacker leans back and goes through with it, the other one's body is squashed and rings like jelly, crumbs jump off, and the bench has seen it.
       It only changes what the knock itself does, so no knock gets longer */
    function accent(a, b, v, r) {
      var h = r.hit, ring = function (s, w, z) { return Math.exp(-s * z) * Math.cos(s * w); }, B = m.pos[b], s = -v;
      seg(a, h - .3, .3, function (u, q) { if (u >= 1) return; var w = Math.sin(Math.min(1, u * 1.5) * 1.5708) * (u > .8 ? .4 : 1); q.rz += v * .2 * w; q.x -= v * .14 * w; q.sy *= 1 - .13 * w; });
      seg(a, h, .55, function (u, q) { if (u >= 1) return; var w = ring(u * .55, 13, 7); q.rz -= v * .24 * w; q.x += v * .16 * w; q.sy *= 1 + .12 * w; });
      seg(b, h, .5, function (u, q) { if (u >= 1) return; var w = ring(u * .5, 21, 6); q.sx *= 1 - .3 * w; q.sy *= 1 + .16 * w; q.rz -= v * .2 * w; q.ep *= 1 + .25 * Math.abs(w); if (!q.fl) q.fl = q.fr = 1.9 * Math.abs(w); });
      seg('crumbs', h, .34, function (u, q) { q.on = u < 1; q.f = Math.min(2, Math.floor(u * 3)); q.x = B[0] - v * .42; q.y = B[1] + m.headOf(b) + .1; q.z = B[2] + .5; });
      [s, -s].forEach(function (g) { bench[g < 0 ? 0 : 1].forEach(function (p, i) {
        var id = p && p.ids[0], z = h + .12 + i * .06; if (!id || free[id] > h || !m.pos[id]) return; var y = m.pos[id][1];
        if (g === X.cast[a].side) seg(id, z, .85, function (u, q) { var j = Math.abs(Math.sin(u * 6.283)); q.y = u < 1 ? y + .34 * j : y; q.fl = q.fr = u < 1 ? 2.6 : 0; q.sy = u < 1 ? .9 + .2 * j : 1; });
        else seg(id, z, .7, function (u, q) { q.sy = u < 1 ? .84 : 1; q.ep = u < 1 ? 1.3 : 1; q.fl = q.fr = u < 1 ? 2.2 : 0; });
      }); });
    }
    // the tools of a knock with its clock running a little faster: the joke stays whole, only shorter
    function brisk(t0) { var w = Object.create(m), z = function (a) { return t0 + (a - t0) * JOKE; }; w.seg = function (id, a, d, fn) { seg(id, z(a), d * JOKE, fn); }; w.hop = function (id, a, d, f, to, n, h, o) { hop(id, z(a), d * JOKE, f, to, n, h, o); }; w.fly = function (id, a, d, f, to, h, sp, o) { fly(id, z(a), d * JOKE, f, to, h, sp, o); }; w.sound = function (a, k) { sound(z(a), k); }; w.off = function (id, a) { off(id, z(a)); }; w.drift = function (id, a) { drift(id, z(a)); }; return w; }
    var eyes = function (id) { return RCF.F[X.cast[id].fig].eyes; };
    m.faceOf = function (id) { var e = eyes(id); return [0, (e[0][1] + e[1][1]) / 2 - .16, Math.max(e[0][2], e[1][2]) + .12]; }; m.headOf = function (id) { var e = eyes(id); return (e[0][1] + e[1][1]) / 2 - .2; }; m.waistOf = function (id) { return Math.max(.42, m.headOf(id) * .62); };
    function fresh(e, a) { if (!RCF.F[e.fig]) throw new Error('stage: no figure called ' + e.fig); var c = X.cast[e.id] = X.cast[e.id] || { id: e.id, order: Object.keys(X.cast).length }; c.fig = e.fig; c.side = e.side; small[e.id] = 0; seg(e.id, a, 0, function (u, q) { Object.assign(q, blank(), { n: e.n || 0 }); }); m.pos[e.id] = gate(e.side); free[e.id] = a; afloat[e.id] = null; }
    function gone(id) { bench.forEach(function (b) { b.forEach(function (p, i) { if (p && p.ids.indexOf(id) >= 0) { p.ids.splice(p.ids.indexOf(id), 1); if (!p.ids.length) b[i] = null; } }); }); line = line.filter(function (x) { return x !== id; }); under = under.filter(function (x) { return x !== id; }); if (hold === id) hold = null; }
    function tag(a, s, i) { var p = bench[s < 0 ? 0 : 1][i]; X.tags.push([a, s, i, p ? p.ids.length : 0, seat(s, i)]); }
    function splash(id, a, w, i) {   // splash, gone, bobs up and waits for its bench place
      seg('crown' + i % 3, a, .75, function (u, q) { q.on = u < 1; q.x = w[0]; q.z = w[2]; q.f = u < .1 ? 0 : u < .23 ? 1 : u < .56 ? 2 : u < .78 ? 3 : 4; q.y = u > .78 ? -.3 : -.2; q.k = i ? .7 : 1; }); sound(a, 'splash');
      seg(id, a, 0, function (u, q) { var n = q.n; Object.assign(q, blank(), { n: n }); }); seg(id, a + .5, .7, function (u, q, now) { q.on = 1; q.x = w[0]; q.z = w[2]; q.y = -1.15 + .5 * out(u) + .1 * Math.sin(now * 12); q.fl = q.fr = 2.6; q.ep = 1.2; }); m.pos[id] = w; afloat[id] = w; free[id] = a + 1.2;
    }
    function sit(id, s, key, now) {   // to its place on the bench: from the water, from the raft or fresh from the gate
      var b = bench[s < 0 ? 0 : 1], i = b.findIndex(function (p) { return p && p.key === key; }), a = Math.max(t, free[id] || 0), first; if (i < 0) { i = b.indexOf(null); if (i < 0) i = b.length; if (i > 5) return a; b[i] = { key: key, ids: [] }; first = true; } b[i].ids.push(id);
      var to = seat(s, i), o = { k: .58, face: -s * .5, rz: 0, badge: 0 }, w = afloat[id];
      if (now) { seg(id, a, 0, function (u, q) { q.on = 1; q.x = to[0]; q.y = to[1]; q.z = to[2]; Object.assign(q, o); }); m.pos[id] = to; }
      else if (w) {
        var at = [to[0], w[1], tall ? (s < 0 ? 2.5 : -2.35) : (s < 0 ? 1.75 : 1.3)]; seg(id, a, 1.1, function (u, q) { q.x = mix(w[0], at[0], u); q.z = mix(w[2], at[2], u); q.y = -.68 + .1 * Math.sin(u * 19); q.rz = .22 * Math.sin(u * 19); q.fl = 1.5 + Math.sin(u * 19) * 1.3; q.fr = 1.5 - Math.sin(u * 19) * 1.3; q.ep = 1; q.face = at[0] > w[0] ? .8 : -.8; });
        hop(id, a + 1.1, .7, [at[0], -.7, at[2]], to, 1, .7, o); seg(id, a + 1.8, 0, function (u, q) { q.wet = 1; }); seg(id, a + 1.9, .8, function (u, q) { q.rz = u < 1 ? .16 * Math.sin(u * 38) : 0; }); seg(id, a + 4.5, 0, function (u, q) { q.wet = 0; }); a += 1.8;   // shakes like a dog
      } else { hop(id, a, .9, m.pos[id], to, 2, .5, o); a += .9; }
      afloat[id] = null; if (!first) off(id, a += w ? .9 : 0); free[id] = a; tag(a, s, i); return a;   // the same card again: one figure, a counter
    }
    function leave(id, s, a) {   // goes home or back into the cards
      a = Math.max(a, free[id] || 0); var b = bench[s < 0 ? 0 : 1], i = b.findIndex(function (p) { return p && p.ids.indexOf(id) >= 0; }), from = m.pos[id], w = afloat[id];
      gone(id); if (i >= 0) { if (b[i]) a = Math.max(a, free[b[i].ids[0]]); tag(a, s, i); if (b[i]) { var next = b[i].ids[0], to = seat(s, i); seg(next, a, 0, function (u, q) { Object.assign(q, { on: 1, x: to[0], y: to[1], z: to[2], k: .58, rz: 0, wet: 0, face: -s * .5 }); }); } }
      if (w) seg(id, a, 1, function (u, q) { q.on = u < 1; q.y = mix(-.6, -2.2, u * u); q.fl = q.fr = 2.9; }); else { var k = i >= 0 ? .58 : small[id] ? .5 : 1; hop(id, a, .8, from, gate(s), 2, .7, { k: k, badge: 0 }); off(id, a + .8); } free[id] = a + 1; afloat[id] = null; m.pos[id] = gate(s); return a + .8;
    }

    var DO = {
      enter: function (e) {
        var raft = e.how === 'raft', to; fresh(e, t); if (raft) { hold = e.id; under = []; to = centre(e.side); X.holds.push([t + (e.there ? 0 : 1), e.id]); } else {   // the two newest stand in front, large; from the third on the older ones step into the row
          var i = line.length, old = line[i - 2]; to = spot(e.side, i % 2); if (i > 1) line.slice(0, i - 1).forEach(function (id, j) { var p = row(e.side, j, i - 1), was = m.pos[id]; if (id !== old && Math.abs(p[0] - was[0]) < .01) return; if (e.there) seg(id, t, 0, function (u, q) { Object.assign(q, { x: p[0], y: p[1], z: p[2], k: .5, badge: 2 }); }); else hop(id, t, .5, was, p, 1, .3, { k: .5, badge: 2 }); m.pos[id] = p; small[id] = 1; }); line.push(e.id);
        } var o = { face: -e.side * (raft ? .75 : .55), badge: 1 }; eye(t, e.id); say(t, e.text);
        if (e.there) { seg(e.id, t, 0, function (u, q) { Object.assign(q, { on: 1, x: to[0], y: to[1], z: to[2] }, o); }); m.pos[e.id] = to; return raft ? 1.3 : 0; } hop(e.id, t, raft ? 1 : .65, gate(e.side), to, 2, 1, o); return raft ? 1.3 : .55;
      },
      add: function (e) { say(t, e.text); eye(t, e.id); seg(e.id, t, 0, function (u, q) { q.n = e.n; }); seg(e.id, t, .5, function (u, q) { q.pop = u < .4 ? 1 : 0; q.sy = u < 1 ? 1 + .2 * Math.sin(u * 6.3) : 1; q.ep = u < 1 ? 1.15 : 1; }); sound(t, 'pop'); return e.text ? 1.1 : .45; },
      sum: function (e) { X.sums.push([t, e.side, e.got, e.ok]); say(t, e.text); sound(t, 'pat'); return e.ok ? .45 : .75; },
      knock: function (e) {
        var id = hold, s = X.cast[id].side, a = line[line.length - 1], v = s, kind = RCF.F[e.kind] ? e.kind : X.cast[a].fig, all = under.slice();
        ['toast', 'tea', 'puddle', 'lips', 'plunger', 'bucket', 'ring'].forEach(function (p) { seg('p:' + p, t, 0, function (u, q) { Object.assign(q, blank()); }); }); wet(v); eye(t, a);
        var r = (RC.KNOCKS[kind] || RC.ownKnock(RCF.F[kind].knock))({ a: a, b: id, v: v, t: t, hold: m.pos[id], m: brisk(t) }); r.hit = t + (r.hit - t) * JOKE; r.land = t + (r.land - t) * JOKE; X.hits.push([r.hit, e.text || r.say]); say(r.hit, e.text || r.say); eye(r.hit, id); accent(a, id, v, r); X.sums.push([r.hit, 0, 0]); X.holds.push([r.hit, null]); var over = (X.tracks[a] || []).reduce(function (n, q) { return Math.max(n, q[1]); }, 0); splash(id, r.land, wet(v), 0);
        all.forEach(function (h, i) { var w = wet(v, i + 1), p = m.pos[h], z = r.hit + .25 + i * .2; fly(h, z, .7, p, w, 1.1, function (u, q) { q.rz = -v * u * 5; q.k = .6; }); splash(h, z + .7, w, i + 1); });
        wet(v); X.still[X.still.length - 1] = r.hit + .15; hold = null; under = []; X.lastKnock = { hit: r.hit, land: r.land, kind: kind }; return Math.min(r.land + .2, Math.max(r.hit + .7, Math.min(over, r.hit + .9))) - t;
      },
      bench: function (e) { var on = X.cast[e.id] && (afloat[e.id] || m.pos[e.id]) && !e.fresh, was = on && (line.indexOf(e.id) >= 0 || under.indexOf(e.id) >= 0); if (!on) fresh(e, t); if (was) gone(e.id); say(t, e.text); var w = afloat[e.id], z = sit(e.id, e.side, e.place || e.fig || e.id, e.there); return e.there ? 0 : w && !e.text ? 0 : Math.min(1.2, z - t + .1); },
      raft: function (e) {
        var id = e.id, s = e.side, c = centre(s), p = m.pos[id]; gone(id); X.tracks[id] = X.tracks[id].filter(function (q) { return q[0] < t; }); hop(id, t, .4, p, c, 1, .35, { face: -s * .75, badge: 1, sx: 1, rz: 0, rx: 0, ep: 1, es: 1, ez: 0, ex: 0 }); if (e.n != null) seg(id, t, 0, function (u, q) { q.n = e.n; });
        under = line.slice(); line = []; under.forEach(function (h, i) { hop(h, t + .1 * i, .8, m.pos[h], lie(s, i), 2, .6, { k: .6, badge: 0, face: -s * .3 }); }); hold = id; X.holds.push([t, id]); eye(t + .1, id); say(t, e.text); return .62;
      },
      leave: function (e) { say(t, e.text); if (!X.cast[e.id]) return e.text ? 1.2 : 0; var z = leave(e.id, e.side, t); return z - t + .2; },
      effect: function (e) { say(t, e.text); if (e.id != null && X.cast[e.id] && m.pos[e.id]) { eye(t, e.id); seg(e.id, Math.max(t, free[e.id] || 0), .5, function (u, q) { q.sy = u < 1 ? 1 + .22 * Math.sin(u * 6.3) : 1; q.fl = q.fr = u < 1 ? 1.8 : 0; }); sound(t, 'pop'); } return 1.2; },
      won: function (e) {
        say(t, e.text); var c = X.scores[X.scores.length - 1][1].slice(); c[e.side < 0 ? 0 : 1]++; X.scores.push([t, c]); X.sums.push([t, 0, 0]); eye(t + .4, hold); sound(t, 'pop');
        Object.keys(X.cast).forEach(function (id, i) { if (X.cast[id].side !== e.side || (id !== String(hold) && !bench[e.side < 0 ? 0 : 1].some(function (p) { return p && String(p.ids[0]) === id; }))) return; var y = m.pos[id][1], a = Math.max(t + .2 + i % 3 * .1, free[id] || 0); seg(id, a, 1.7, function (u, q) { var j = Math.abs(Math.sin(u * 9.42)); q.y = y + (u < 1 ? .35 * j : 0); q.fl = q.fr = u < 1 ? 2.7 : 0; q.sy = u < 1 ? .88 + .2 * j : 1; }); }); return 2.2;
      }
    };
    list.forEach(function (e, i) { X.start[i] = t; X.still.push(null); if (!DO[e.e]) throw new Error('stage: no event called ' + e.e); var d = DO[e.e](e, i); if (X.still[i] == null) X.still[i] = t + Math.max(0, d - .05); t += d; });
    Object.keys(free).forEach(function (id) { X.end = Math.max(X.end, free[id]); }); X.end = Math.ceil(Math.max(t, X.end + (list.length ? 1 : 0)) * FPS) / FPS;
    Object.keys(X.tracks).forEach(function (k) { X.tracks[k].forEach(function (s, i) { s[3] = i; }); X.tracks[k].sort(function (a, b) { return a[0] - b[0] || a[3] - b[3]; }); }); X.look.sort(function (a, b) { return a[0] - b[0]; }); X.says.sort(function (a, b) { return a[0] - b[0]; });
    return X;
  }
  function pose(X, id, t) { var q = blank(); (X.tracks[id] || []).some(function (s) { if (t < s[0] - 1e-6) return true; s[2](s[1] > s[0] ? clamp((t - s[0]) / (s[1] - s[0]), 0, 1) : 1, q, t); }); return q; }

  /* ---- the player ---- */
  var EV = [], X = null, O = {}, at = 0, real = 0, speed = 1, going = false, last = null, frame = 0, seen = -1, F = null;
  function line() { X = build(EV, F.plan(), F.tall(), O.score || [0, 0]); }
  function index(t) { var i = -1; while (i + 1 < X.start.length && X.start[i + 1] <= t + 1e-6) i++; return i; }
  function draw() {
    var t = at; if (F.reduced()) { var i = index(at); t = i < 0 ? 0 : at >= X.end ? X.end : X.still[i]; } if (t !== last) { last = t; F.paint(X, t); }
    var n = index(at); if (n !== seen) { seen = n; if (O.onEvent && n >= 0) O.onEvent(n, EV[n]); }
  }
  function turn() {   // called on every page frame; draws 12 times a second and stops for good when the list is over
    frame = 0; if (!going) return; var n = performance.now(), k = Math.floor((n - real) * FPS / 1000); if (document.hidden) { real = n; } else if (k > 0) {
      real += k * 1000 / FPS; var was = at; at = Math.min(X.end, Math.round((at + Math.min(k, 24) * speed / FPS) * 1e4) / 1e4); draw(); F.pace();
      var heard = {}; if (O.onHit) X.hits.forEach(function (s) { if (s[0] > was + 1e-6 && s[0] <= at + 1e-6) O.onHit(s[1]); });
      X.sounds.forEach(function (s) { if (s[0] > was + 1e-6 && s[0] <= at + 1e-6 && !heard[s[1]]) { heard[s[1]] = 1; RC.sound.play(s[1]); } });
      if (at >= X.end) { going = false; if (O.onEnd) O.onEnd(); return; }
    } wake();
  }
  function wake() { if (!frame && going) frame = requestAnimationFrame(turn); }
  function go() { if (going || !X || at >= X.end) return; going = true; real = performance.now(); wake(); }
  function kinds(list) { return list.map(function (e) { return e.fig; }).filter(Boolean); }
  function begin() { if (!X) return; if (at === 0) draw(); if (!O.held) go(); }
  function stop() { going = false; if (frame) cancelAnimationFrame(frame); frame = 0; }
  function seek(t) { at = clamp(Math.round(t * FPS) / FPS, 0, X.end); real = performance.now(); last = null; draw(); }
  return {
    open: function (film, o) { F = film; O = o || {}; EV = []; at = 0; last = null; seen = -1; speed = O.speed || 1; line(); },
    // figs: all figures of the two decks (RC.adapter.crew); they are made before the first hop, one a picture, and those of the match before go
    play: function (list, figs) { stop(); O.held = false; EV = list.slice(); at = 0; last = null; seen = -1; line(); F.paint(build([], F.plan(), F.tall(), O.score || [0, 0]), 0); F.load(kinds(list).concat(figs || []), true, begin); },
    add: function (list) { EV = EV.concat(list); line(); last = null; if (F.load(kinds(list), false, begin)) stop(); },   // more of the same match, after the player has answered
    speed: function (v) { speed = v === 2 ? 2 : 1; return speed; }, pause: function () { O.held = true; stop(); }, resume: function () { O.held = false; go(); },
    skip: function () { stop(); seek(X.end); if (O.onEnd) O.onEnd(); },
    jump: function (i) { stop(); seek(i < 0 ? 0 : i >= EV.length ? X.end : (X.start[i + 1] == null ? X.end : Math.max(X.start[i], X.start[i + 1] - 1 / FPS))); if (!O.held) go(); },   // the picture at the end of event i
    seek: function (t) { stop(); seek(t); }, redraw: function () { if (!X) return; line(); at = Math.min(at, X.end); last = null; draw(); },
    state: function () { return { t: at, end: X.end, event: index(at), events: EV.length, playing: going, ready: !F.busy(), start: X.start, still: X.still, speed: speed }; }, list: function () { return EV; }, close: function () { stop(); X = null; EV = []; RC.sound.close(); },
    build: build, pose: pose, blank: blank, FPS: FPS
  };
})(RC, RCF);
