/* Rumpus Cup figures: the Orchestra (chocolate). Adds eleven figures, their team, and RCF.kit (parts fig-toybox.js uses too: load this file first).
   RCF.bench(id, mat): the same figure in coarse clay for the bench.
   d.knock = { say, d, hit, me(u, q, s), him(u, q, s) }: u runs 0 to 1 over d seconds, the blow lands at u = hit, s is the way to the victim (1 right, -1 left).
   q is film.js's pose with x, y, z, face already at the standing place: the functions only add to it. At u = 1 film.js lets the victim fly. */
(function (RC, RCF) { 'use strict';
  var T = RC.T, INK = RCF.INK, CREAM = RCF.CREAM, LP = RC.Lump.prototype, low = false;
  function legs(b, w, h, r, col, shoe, z) { [-1, 1].forEach(function (s) { b.roll([[s * w, h, 0], [s * w * 1.1, h * .5, .02], [s * w, .1, 0]], r, col, { n: 6 }); b.ball(s * w * 1.05, .1, .1 + (z || 0), r * 1.5, .11, r * 2.1, shoe, { rough: .02, d: 2 }); }); }
  function arm(col, r, l, hand, hr) { return function (a, s) { a.roll([[0, 0, 0], [s * l * .45, -l * .35, .05], [s * l * .55, -l, .12]], r, col, { n: 8 }); hr = hr || r * 1.5; a.ball(s * l * .55, -l, .13, hr, hr, hr, hand || col, { d: 2 }); }; }
  // an arm to a given hand; more(a, hand) puts something into it
  function reach(col, r, to, hand, hr) { return function (a, s) { var x = s * to[0]; a.roll([[0, 0, 0], [x * .6, to[1] * .35 - .06, to[2] * .5], [x, to[1], to[2]]], r, col, { n: 8 }); a.ball(x, to[1], to[2], hr, hr, hr, hand, { d: 2 }); }; }
  function grin(b, x, y, z, w, up, teeth) { b.roll([[x - w, y + up, z - .03], [x, y - up, z + .02], [x + w, y + up * 1.3, z - .03]], .035, INK, { rough: 0, n: 8, m: 6 }); if (teeth) b.ball(x + w * .25, y - up * .6 - .05, z + .02, .06, .07, .03, '#fff7e2', { sq: .4, rough: .005 }); }
  // clay turned on a wheel: prof = [[radius, height]...] from the foot outward and up (and back down inside a bell), stood at `at` along `dir`
  function turn(b, prof, at, dir, col, o) {
    o = o || {}; var c = new T.SplineCurve(prof.map(function (p) { return new T.Vector2(p[0], p[1]); })), n = o.n || prof.length * 2, m = o.m || 20, P = [], I = [], v = new T.Vector3(), i, j;
    if (low) { n = Math.ceil(n * .7); m = Math.max(4, Math.ceil(m * .6)); }
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3().fromArray(dir || [0, 1, 0]).normalize());
    for (i = 0; i <= n; i++) { var p = c.getPoint(i / n), r = Math.max(.002, p.x); for (j = 0; j < m; j++) { var a = j / m * 6.2832, j1 = (j + 1) % m; v.set(Math.cos(a) * r, p.y, Math.sin(a) * r * (o.deep || 1)).applyQuaternion(q); P.push(v.x + at[0], v.y + at[1], v.z + at[2]); if (i < n) I.push(i * m + j, (i + 1) * m + j, i * m + j1, i * m + j1, (i + 1) * m + j, (i + 1) * m + j1); } }
    return b.add(P, I, col, o.rough == null ? .03 : o.rough);
  }
  function ring(b, x, y, z, rx, ry, r, col, up, o) { var R = []; for (var i = 0; i < 10; i++) { var a = i * .6283, u = Math.cos(a) * rx, v = Math.sin(a) * ry; R.push(up ? [x + u, y, z + v] : [x + u, y + v, z]); } return b.roll(R, r, col, Object.assign({ closed: true, n: 20, m: 6 }, o)); }
  function bench(id, mat) {
    var ball = LP.ball, roll = LP.roll, ZERO = new Number(0); low = true;   // ZERO: a plain 0 would read as "no d given" in clay.js
    LP.ball = function (x, y, z, a, b, c, col, o) { var g = Math.max(a, b, c), d = o && o.d || (g > .4 ? 7 : g > .2 ? 4 : g > .09 ? 3 : 2); return ball.call(this, x, y, z, a, b, c, col, Object.assign({}, o, { d: d > 5 ? 3 : d > 4 ? 2 : d > 1 ? 1 : ZERO })); };
    LP.roll = function (p, r, col, o) { o = o || {}; return roll.call(this, p, r, col, Object.assign({}, o, { n: Math.max(4, Math.round((o.n || Math.max(6, p.length * 4)) * .5)), m: 5 })); };
    try { return RCF.build(id, mat); } finally { LP.ball = ball; LP.roll = roll; low = false; }
  }
  // part of the time: 0 before a, 1 after b
  function part(u, a, b) { return Math.max(0, Math.min(1, (u - a) / (b - a))); }
  function arc(u) { return 4 * u * (1 - u); }
  function shake(u, n) { return u > 0 && u < 1 ? (Math.round(u * n) % 2 ? 1 : -1) : 0; }
  RCF.kit = { legs: legs, arm: arm, reach: reach, grin: grin, turn: turn, ring: ring, part: part, arc: arc, shake: shake }; RCF.bench = bench;

  RCF.TEAMS.orchestra = { name: 'The Orchestra', col: '#7a4527' };
  var DARK = '#4a2817', GOLD = '#e6a532', RED = '#cf3529', SKIN = '#f2b08a', WHITE = '#fff7e2';
  Object.assign(RCF.F, {
    /* a music book whose bookmark is its tongue; it licks its finger and turns the page, with the victim on it */
    pages: { name: 'Page Turner', team: 'orchestra', str: 1, eyes: [[-.2, 1.1, .16, .2], [.2, 1.07, .18, .16]], arms: [.72, .6, .1], badge: 1.85,
      arm: function (a, s) { if (s < 0) return arm(DARK, .06, .3, CREAM, .1)(a, s); a.roll([[0, 0, 0], [.2, -.08, .1], [.3, .12, .18]], .06, DARK, { n: 6 }); a.ball(.3, .22, .18, .17, .15, .13, CREAM, { d: 3 }); a.roll([[.18, .22, .24], [.08, .3, .28], [.04, .4, .28]], .055, CREAM, { n: 5, m: 6 }); a.roll([[.38, .3, .18], [.46, .48, .2], [.4, .62, .24], [.28, .64, .28]], .055, CREAM, { n: 8, m: 7 }); [0, 1].forEach(function (i) { a.roll([[.24 + i * .11, .3, .22], [.23 + i * .11, .26, .32], [.24 + i * .11, .18, .32]], .05, CREAM, { n: 4, m: 6 }); }); },
      body: function (b, c) { [-1, 1].forEach(function (s) { b.ball(s * .43, .66, 0, .5, .5, .08, c, { sq: .25, rot: [0, -s * .42, 0], d: 5, dents: 2 }); b.ball(s * .4, .68, .1, .4, .4, .07, WHITE, { sq: .25, rot: [0, -s * .42, 0], d: 4, dents: 1 }); });
        [[-.52, .8], [-.3, .66], [.5, .78]].forEach(function (p) { b.ball(p[0], p[1] - .1, .28, .075, .06, .04, INK, { rot: [0, 0, .4], d: 1 }); b.roll([[p[0] + .06, p[1] - .1, .28], [p[0] + .06, p[1] + .1, .27]], .022, INK, { n: 4, m: 5 }); });
        b.roll([[0, .56, .1], [.02, .4, .24], [.03, .18, .26], [.08, .1, .34]], .085, RED, { n: 10 }); legs(b, .26, .24, .08, DARK, INK); },
      extra: function (b) { b.ball(.24, .62, .32, .2, .3, .035, '#f4dfae', { sq: .25, rot: [.1, -.75, .06], d: 3 }); },
      knock: { say: 'Page Turner: next page, please!', d: 1.4, hit: .55, me: function (u, q, s) { var w = part(u, 0, .4); q.fr = 1.6 * arc(w); q.ep = 1 + .15 * w; if (u > .45) { q.face += s * 1.2 * arc(part(u, .45, .85)); q.sx = 1 + .3 * arc(part(u, .45, .85)); } }, him: function (u, q, s) { var f = part(u, .5, .8); q.rz -= s * 1.5 * f; q.sz = 1 - .75 * f; q.y += .5 * arc(f); q.ep = 1 + .4 * f; } } },

    /* a grand piano that grins with its keys, lid up like a fringe */
    soloist: { name: 'Soloist', team: 'orchestra', str: 2, eyes: [[-.22, 1.13, .3, .19], [.2, 1.1, .32, .15]], arms: [.7, .72, .1], arm: arm(DARK, .065, .34, CREAM, .13), badge: 2.05,
      body: function (b, c) { b.ball(0, .8, -.05, .72, .24, .44, c, { sq: .35, dents: 4, d: 6 }); b.ball(0, .48, .14, .7, .08, .4, c, { sq: .4, d: 4 }); b.ball(0, .64, .36, .6, .13, .1, INK, { sq: .4, d: 3 });
        for (var i = 0; i < 7; i++) b.ball(-.48 + i * .16, .62, .48, .07, .12, .06, WHITE, { sq: .4, rough: .008, d: 1 }); [0, 1, 3, 4, 5].forEach(function (k) { b.ball(-.4 + k * .16, .68, .54, .035, .075, .035, INK, { sq: .5, rough: 0, d: 1 }); });
        legs(b, .42, .42, .08, DARK, INK); b.ball(-.13, .36, .5, .12, .09, .05, RED, { rot: [0, 0, -.3], d: 2 }); b.ball(.13, .36, .5, .12, .09, .05, RED, { rot: [0, 0, .3], d: 2 }); b.ball(0, .36, .54, .05, .05, .05, RED, { d: 1 }); b.roll([[.56, .98, -.2], [.55, 1.3, -.22], [.5, 1.52, -.24]], .035, GOLD, { n: 5 }); },
      extra: function (b, c) { b.ball(-.04, 1.42, -.2, .8, .07, .42, '#7a4527', { sq: .4, rot: [.12, 0, .42], d: 4, dents: 2 }); },
      knock: { say: 'The Soloist slams the lid. Bravo!', d: 1.5, hit: .55, me: function (u, q, s) { q.x += s * .35 * part(u, .1, .4); q.ex = u < .4 ? .3 * part(u, .1, .4) : u < .55 ? -.42 : .1 * arc(part(u, .55, 1)); q.sy = u > .5 && u < .7 ? .74 : 1; }, him: function (u, q, s) { if (u > .5) { var w = part(u, .5, 1); q.sy = 1 + .5 * arc(w); q.y += 1.5 * w * (2 - w); q.ep = 1.45; q.fl = q.fr = 2.8; } } } },

    /* two huge plates and a small person between them, hair still standing from the last concert */
    cymbals: { name: 'Cymbal Crasher', team: 'orchestra', str: 2, eyes: [[-.15, .98, .34, .19], [.17, .95, .35, .14]], arms: [.36, .72, .1], badge: 1.9,
      arm: function (a, s) { a.roll([[0, 0, 0], [s * .2, -.02, .06], [s * .38, .1, .1]], .07, '#7a4527', { n: 6 }); turn(a, [[.002, -.02], [.3, .0], [.54, .05], [.55, .08], [.3, .06], [.17, .08], [.12, .16], [.002, .18]], [s * .56, .14, .12], [s * .55, .1, .8], GOLD, { m: 18, rough: .02 }); a.ball(s * .64, .15, .3, .08, .08, .06, RED); },
      body: function (b, c) { b.ball(0, .68, 0, .4, .5, .36, c, { dents: 5, d: 6 }); legs(b, .19, .3, .09, c, INK); [-.5, -.2, .12, .42].forEach(function (r, i) { b.roll([[r * .4, 1.08, 0], [r * .7, 1.28, 0], [r * 1.05, 1.46 + (i % 2) * .1, 0]], [.075, .03], DARK, { n: 6, m: 6 }); }); grin(b, 0, .66, .36, .14, .05, 1); b.ball(0, .42, .33, .06, .06, .04, GOLD); },
      knock: { say: 'Crash! The rival is a sandwich.', d: 1.4, hit: .5, me: function (u, q, s) { q.x += s * .75 * part(u, .05, .4); q.fl = q.fr = u < .45 ? .9 * part(u, 0, .4) : .05; if (u > .45) { q.x += s * .3; q.sx = .72; } q.rz = .07 * shake(part(u, .5, .95), 9); q.ep = u > .5 ? 1.3 : 1; }, him: function (u, q) { if (u > .5) { q.sx = .24; q.sy = 1.35; q.ep = 1.3; q.rz = .1 * shake(part(u, .5, .99), 11); q.fl = q.fr = .2; } } } },

    /* bent out of one roll, eyes far apart, a hole for a belly. It goes ting. That is all */
    triangle: { name: 'Triangle', team: 'orchestra', str: 3, eyes: [[-.34, 1.06, .16, .18], [.38, 1.1, .16, .22]], arms: [.66, .58, .04], badge: 2.15,
      arm: function (a, s) { if (s < 0) return arm(DARK, .06, .28, CREAM, .1)(a, s); reach(DARK, .06, [.3, .1, .16], CREAM, .11)(a, s); a.roll([[.38, -.06, .2], [.28, .16, .2], [.14, .5, .22]], .04, GOLD, { n: 6, m: 6 }); a.ball(.13, .52, .22, .08, .08, .08, RED); },
      body: function (b, c) { b.roll([[.36, .36, 0], [-.2, .33, 0], [-.68, .35, 0], [-.77, .5, 0], [-.46, 1.02, 0], [-.1, 1.56, 0], [.03, 1.66, 0], [.16, 1.54, 0], [.5, 1.0, 0], [.78, .56, 0]], .145, c, { n: 44, m: 11, rough: .03 }); legs(b, .24, .28, .07, DARK, INK); grin(b, -.1, .37, .15, .16, .035); ring(b, .03, 1.86, 0, .09, .12, .035, RED); },
      knock: { say: 'Ting.', d: 1.9, hit: .3, me: function (u, q) { q.fr = u < .3 ? 1.2 * part(u, .05, .25) : 0; q.rz = .035 * shake(part(u, .3, .8), 16); q.sy = u > .28 && u < .36 ? 1.08 : 1; }, him: function (u, q, s) { q.ep = 1 + .35 * part(u, .3, .4); if (u > .62) { q.rz -= s * 1.5 * Math.pow(part(u, .72, 1), 2); q.fl = q.fr = .4; } } } },

    /* both arms up, hair in all directions, tails to the ground */
    conductor: { name: 'Conductor', team: 'orchestra', str: 4, eyes: [[-.15, 1.4, .3, .16], [.16, 1.36, .31, .12]], arms: [.42, .92, .02], badge: 2.35,
      arm: function (a, s) { a.roll([[0, 0, 0], [s * .34, .08, .06], [s * .44, .5, .12]], .1, '#7a4527', { n: 8 }); a.ball(s * .44, .56, .13, .12, .13, .11, WHITE, { d: 3 }); if (s > 0) { a.ball(.44, .62, .22, .07, .07, .07, RED); a.roll([[.44, .62, .22], [.6, .9, .24], [.76, 1.2, .24]], [.045, .028], WHITE, { n: 6, m: 6 }); } },
      body: function (b, c) { b.ball(0, .72, 0, .46, .5, .36, c, { dents: 4, d: 5 }); b.ball(0, .78, .2, .24, .38, .2, WHITE, { d: 4 }); [-1, 1].forEach(function (s) { b.roll([[s * .24, .7, -.2], [s * .42, .36, -.28], [s * .52, .06, -.3]], [.2, .1], c, { n: 8 }); b.ball(s * .11, .97, .4, .11, .08, .05, RED, { rot: [0, 0, s * .3], d: 2 }); });
        legs(b, .17, .3, .09, INK, INK); b.ball(0, 1.36, 0, .33, .32, .3, SKIN, { d: 4, dents: 2 }); b.ball(.02, 1.25, .34, .1, .09, .11, '#e2805d'); grin(b, 0, 1.12, .3, .1, -.03);
        [[-.36, 1.4, -.5, 0], [-.35, 1.56, -.44, .26], [-.2, 1.66, -.26, .4], [.02, 1.68, -.02, .4], [.22, 1.66, .28, .36], [.35, 1.56, .46, .22], [.36, 1.4, .46, -.02]].forEach(function (h) { b.roll([[h[0] * .7, h[1] - .05, -.06], [h[0] + h[2] * .4, h[1] + h[3] * .5, -.06], [h[0] + h[2] * .6, h[1] + h[3] * .75, -.02]], [.13, .05], WHITE, { n: 6, m: 7 }); }); },
      knock: { say: 'On the beat: one, two, off!', d: 1.7, hit: .72, me: function (u, q, s) { var b = u < .66 ? Math.sin(u * 19) : 0; q.fl = -.45 * b; q.fr = .45 * b; q.sy = 1 + .06 * b; if (u > .66) { q.fl = q.fr = 1; q.rz = -s * .3 * part(u, .66, .78); q.sy = 1.15; } }, him: function (u, q, s) { if (u < .7) { q.y += .3 * Math.abs(Math.sin(u * 9.5)); q.rz = .25 * Math.sin(u * 19); } else { q.x += s * .5 * part(u, .7, 1); q.rz = -s * .5; q.fl = q.fr = 2.6; q.ep = 1.3; } } } },

    /* bell over the head, slide in front, red cheeks between them */
    trombone: { name: 'Trombone', team: 'orchestra', str: 3, eyes: [[-.16, 1.12, .32, .18], [.18, 1.1, .33, .14]], arms: [.36, .62, .12], badge: 2.15,
      arm: function (a, s) { reach('#7a4527', .08, s > 0 ? [.44, .04, .4] : [.12, .1, .42], CREAM, .12)(a, s); },
      body: function (b, c) { b.ball(0, .76, 0, .44, .58, .38, c, { dents: 5, d: 6 }); legs(b, .2, .3, .1, c, INK); [-1, 1].forEach(function (s) { b.ball(s * .27, .84, .27, .17, .16, .15, '#e2805d'); });
        b.roll([[.02, .84, .44], [.4, .82, .56], [.95, .8, .58], [1.12, .7, .58], [.95, .58, .58], [.3, .56, .58], [-.4, .58, .54], [-.72, .8, .34], [-.72, 1.3, .1], [-.5, 1.58, 0], [-.1, 1.62, 0], [.3, 1.64, 0]], .06, GOLD, { n: 48, m: 7, rough: .012 });
        turn(b, [[.06, 0], [.09, .16], [.17, .32], [.36, .42], [.38, .46], [.33, .45], [.13, .32], [.002, .16]], [.24, 1.64, 0], [.86, .06, .5], GOLD, { m: 18, n: 14 }); b.ball(.02, .84, .43, .09, .09, .07, GOLD); },
      knock: { say: 'The slide needs room. Mind your belly!', d: 1.4, hit: .5, me: function (u, q, s) { q.face += s * .5 * part(u, 0, .3); q.sx = u < .45 ? 1 - .3 * part(u, .1, .4) : 1 + .75 * arc(part(u, .42, .9)); q.ep = 1 + .3 * part(u, .1, .4); }, him: function (u, q, s) { if (u > .5) { q.x += s * .55 * part(u, .5, .75); q.sx = .6; q.rz = s * .3; q.fl = q.fr = 1.7; q.ep = 1.4; } } } },

    /* a copper bowl; whoever steps on its head learns what a trampoline is */
    kettledrum: { name: 'Kettle Drum', team: 'orchestra', str: 4, eyes: [[-.21, .82, .6, .17], [.2, .86, .6, .21]], arms: [.72, .8, .1], badge: 1.95,
      arm: function (a, s) { reach('#7a4527', .075, [.22, .16, .16], CREAM, .11)(a, s); a.roll([[s * .24, .06, .2], [s * .22, .34, .16], [s * .1, .66, .08]], .035, '#c98a4b', { n: 5, m: 6 }); a.ball(s * .08, .7, .06, .15, .13, .15, RED, { d: 3 }); },
      body: function (b, c) { turn(b, [[.002, .26], [.3, .28], [.56, .46], [.71, .76], [.75, 1.08], [.7, 1.12]], [0, 0, 0], null, c, { m: 26, n: 12, deep: .86 }); turn(b, [[.72, 1.05], [.72, 1.13], [.6, 1.17], [.3, 1.2], [.002, 1.2]], [0, 0, 0], null, WHITE, { m: 26, n: 8, deep: .86, rough: .02 }); ring(b, 0, 1.1, 0, .76, .65, .06, GOLD, 1, { n: 26 });
        for (var i = 0; i < 5; i++) { var a = .25 + i * .66; b.ball(Math.cos(a) * .79, 1.0, Math.sin(a) * .68, .06, .12, .05, GOLD, { sq: .6, d: 1 }); } legs(b, .34, .34, .09, DARK, INK); b.ball(0, .56, .54, .11, .07, .05, INK, { rough: 0 }); },
      knock: { say: 'Boing! Kettle Drum has a bouncy head.', d: 1.8, hit: .62, me: function (u, q, s) { q.x += s * .55 * part(u, .05, .3); var h = part(u, .52, .72); q.sy = 1 - .38 * arc(h); q.ep = 1 + .3 * arc(h); q.fl = q.fr = .5 * arc(part(u, 0, .4)); }, him: function (u, q, s) { var a = part(u, .2, .58), k = part(u, .62, 1); q.x -= s * .55 * a * (1 - k); q.y += a < 1 ? 1.15 * a + .9 * arc(a) : 1.15 - .2 * arc(part(u, .56, .68)) + 1.5 * k; q.sy = k > 0 ? 1.35 : a >= 1 ? .55 : 1.1; q.fl = q.fr = 2.4 * Math.max(a, k); q.ep = 1 + .4 * k; } } },

    /* long, sad, on one foot */
    cello: { name: 'Cello', team: 'orchestra', str: 5, eyes: [[-.21, 1.36, .24, .16], [.22, 1.33, .25, .2]], arms: [.42, 1.14, .02], badge: 2.65,
      arm: function (a, s) { if (s < 0) return arm(DARK, .065, .4, CREAM, .11)(a, s); reach(DARK, .065, [.36, -.24, .32], CREAM, .12)(a, s); a.roll([[.62, -.06, .4], [.1, -.32, .46], [-.9, -.74, .44]], .035, GOLD, { n: 8, m: 6 }); a.roll([[.6, -.13, .42], [.1, -.39, .48], [-.88, -.8, .46]], .022, WHITE, { n: 6, m: 5 }); },
      body: function (b, c) { b.ball(0, .72, 0, .6, .42, .25, c, { dents: 4, d: 5 }); b.ball(0, 1.02, 0, .37, .3, .22, c, { d: 3 }); b.ball(0, 1.32, 0, .46, .32, .23, c, { dents: 2, d: 4 }); b.roll([[0, .34, 0], [0, .2, .02], [0, .1, .03]], .055, INK, { n: 4 }); b.ball(0, .09, .1, .2, .1, .24, INK, { d: 3 });
        b.roll([[0, 1.24, .22], [0, 1.6, .14], [0, 1.98, .02]], [.085, .07], INK, { n: 8 }); b.roll([[0, 1.95, 0], [0, 2.14, -.04], [.02, 2.26, .06], [.02, 2.18, .16], [.01, 2.1, .1]], [.1, .06], c, { n: 14 }); [[-1, 1.98], [1, 2.02], [-1, 2.12], [1, 2.15]].forEach(function (p) { b.ball(p[0] * .17, p[1], 0, .11, .045, .045, CREAM, { d: 1 }); });
        [-.045, .045].forEach(function (x) { b.roll([[x, 1.28, .32], [x, .9, .31], [x, .5, .28]], .018, WHITE, { n: 6, m: 5, rough: .004 }); }); b.ball(0, .5, .24, .09, .13, .05, INK, { sq: .6 }); b.ball(0, .84, .26, .17, .05, .05, CREAM, { sq: .5 }); [-1, 1].forEach(function (s) { b.roll([[s * .34, .94, .19], [s * .28, .86, .24], [s * .33, .7, .25], [s * .27, .62, .23]], .032, INK, { n: 8, m: 6, rough: .005 }); b.roll([[s * .1, 1.6, .24], [s * .36, 1.55, .22]], .035, DARK, { n: 4 }); }); },
      knock: { say: 'Cello saws off a very sad note.', d: 1.8, hit: .75, me: function (u, q, s) { var w = part(u, .1, .8); q.x += s * .3 * part(u, 0, .15) + .14 * Math.sin(w * 25); q.rz = -.1 * s + .05 * Math.sin(w * 25); q.fr = .35 * Math.sin(w * 25); }, him: function (u, q, s) { var w = part(u, .15, .78); q.x += .07 * shake(w, 15); q.sx = 1 + .18 * shake(w, 15); q.ep = 1 + .35 * w; if (u > .75) { q.rz = -s * 1.2 * part(u, .75, 1); q.sy = .85; } } } },

    /* a mouth with a singer around it */
    diva: { name: 'Diva', team: 'orchestra', str: 5, eyes: [[-.16, 1.56, .28, .13], [.17, 1.58, .28, .16]], arms: [.34, 1.02, .04], badge: 2.55,
      arm: function (a, s) { reach(SKIN, .085, [.46, .06, .2], '#e8798c', .13)(a, s); if (s > 0) { a.roll([[.46, .1, .22], [.5, .3, .24]], .03, '#4f7a2c', { n: 4, m: 5 }); a.ball(.5, .36, .24, .12, .11, .11, RED, { d: 3 }); } },
      body: function (b, c) { turn(b, [[.6, .02], [.62, .1], [.5, .36], [.36, .66], [.35, .8], [.44, .98], [.36, 1.12], [.16, 1.2]], [0, 0, 0], null, c, { m: 24, n: 12, deep: .85, rough: .045 }); ring(b, 0, .12, 0, .62, .53, .085, '#e8798c', 1, { n: 24, m: 7 }); b.ball(0, 1.42, 0, .37, .36, .31, SKIN, { d: 4, dents: 0 });
        ring(b, 0, 1.1, .06, .25, .27, .05, WHITE, 1, { n: 16 }); turn(b, [[.4, 1.62], [.4, 1.68], [.32, 1.84], [.16, 1.95], [.002, 1.98]], [0, 0, 0], null, GOLD, { n: 8, deep: .86 }); [-1, 1].forEach(function (s) { b.roll([[s * .34, 1.74, 0], [s * .62, 1.82, .02], [s * .66, 2.14, .04]], [.12, .03], WHITE, { n: 10 }); for (var i = 0; i < 4; i++) b.ball(s * (.4 + i * .02), 1.46 - i * .16, .12 + i * .04, .11, .11, .1, '#f4c84a', { d: 1 }); b.ball(s * .47, .84, .28, .08, .07, .06, RED, { d: 1 }); }); },
      extra: function (b) { b.ball(0, 1.28, .3, .19, .2, .08, '#5a1420', { d: 4, rough: .01 }); b.ball(0, 1.18, .36, .11, .07, .05, '#e8798c'); b.ball(0, 1.42, .35, .12, .04, .04, WHITE, { sq: .5 }); }, extraAt: [0, 1.28, .28],
      knock: { say: 'The Diva finds the high note.', d: 1.8, hit: .5, me: function (u, q, s) { var a = part(u, 0, .4), o = u > .42 ? 1 : 0; q.sy = o ? 1.22 : 1 - .2 * a; q.sx = o ? .94 : 1 + .2 * a; q.es = o ? 1.9 + .12 * shake(part(u, .42, .99), 13) : .5; q.fl = q.fr = o ? 1.1 : 0; q.rx = o ? -.12 : .1 * a; }, him: function (u, q, s) { if (u > .45) { var w = part(u, .45, .98); q.x += s * .5 * w + .05 * shake(w, 15); q.rz = -s * .5 * w; q.sx = 1 - .15 * w; q.fl = q.fr = 2.7; q.ep = 1 + .45 * w; } } } },

    /* the biggest thing in the hall. It has been holding its breath since 1690 */
    organ: { name: 'Pipe Organ', team: 'orchestra', str: 10, eyes: [[-.27, 1.02, .5, .2], [.27, 1.05, .5, .16]], arms: [.9, .8, .06], arm: arm('#7a4527', .12, .42, CREAM, .17), badge: 2.75,
      body: function (b, c) { b.ball(0, .66, 0, .86, .5, .46, c, { sq: .35, dents: 5, d: 5 }); [-1, 1].forEach(function (s) { b.ball(s * .74, 1.2, -.02, .18, .62, .24, c, { sq: .45, d: 2, dents: 1 }); b.ball(s * .74, 1.86, -.02, .13, .13, .13, GOLD, { d: 1 }); b.ball(s * .57, .6, .46, .07, .07, .07, RED, { d: 1 }); b.ball(s * .57, .4, .46, .07, .07, .07, RED, { d: 1 }); b.roll([[s * .1, 1.2, .56], [s * .4, 1.34, .54]], .06, DARK, { n: 4 }); });
        b.ball(0, .54, .46, .34, .17, .06, INK, { sq: .6, d: 2, rough: .01 }); [-.2, -.02, .17].forEach(function (x, i) { b.ball(x, .64 - i * .01, .5, .075, .07, .04, WHITE, { sq: .4, rough: .005, d: 1 }); }); legs(b, .46, .24, .15, DARK, INK); },
      extra: function (b) { [-.48, -.32, -.16, 0, .16, .32, .48].forEach(function (x, i) { var h = 2.3 - Math.abs(i - 3) * .17; b.roll([[x, 1.0, .04], [x, 1.6, .04], [x, h, .04]], .088, i % 2 ? '#f0c878' : GOLD, { n: 5, m: 7, rough: .015 }); b.ball(x, h, .04, .105, .05, .105, i % 2 ? GOLD : '#f0c878', { sq: .6, d: 1 }); b.ball(x, 1.36 + Math.abs(i - 3) * .05, .12, .045, .05, .03, INK, { rough: 0, d: 1 }); }); },
      knock: { say: 'The Pipe Organ breathes out at last.', d: 1.9, hit: .55, me: function (u, q) { var a = part(u, 0, .45), o = u > .5; q.sx = o ? .9 : 1 + .25 * a; q.sy = o ? 1.14 : 1 - .06 * a; q.ex = o ? .22 + .12 * shake(part(u, .5, .99), 11) : -.3 * a; q.ep = o ? 1.3 : 1 + .15 * a; q.fl = q.fr = o ? 1.4 : 0; }, him: function (u, q, s) { if (u > .5) { var w = part(u, .5, 1); q.x += s * .6 * w; q.y += .55 * w; q.rz = -s * 1.45 * part(w, 0, .4); q.fl = q.fr = 3; q.ep = 1.4; q.sx = 1 + .05 * shake(w, 9); } } } },

    /* breathes in once: rival gone. Breathes out once: rival gone further */
    tuba: { name: 'Tuba', team: 'orchestra', str: 7, eyes: [[-.24, 1.04, .42, .2], [.2, 1.0, .44, .16]], arms: [.72, .7, .08], arm: arm('#7a4527', .09, .34, CREAM, .14), badge: 2.6,
      body: function (b, c) { ring(b, 0, .8, 0, .55, .44, .23, c, 0, { n: 26, m: 10, rough: .035 }); b.ball(0, .8, .02, .46, .4, .3, DARK, { d: 3, dents: 2 }); turn(b, [[.2, 0], [.22, .22], [.32, .48], [.52, .72], [.74, .84], [.76, .89], [.7, .9], [.48, .78], [.24, .5], [.002, .4]], [.14, 1.12, -.12], [.1, 1, .34], c, { m: 24, n: 18 }); turn(b, [[.68, .84], [.78, .82], [.8, .9], [.7, .93], [.68, .86]], [.14, 1.12, -.12], [.1, 1, .34], GOLD, { m: 24, n: 8 });
        [-.22, 0, .22].forEach(function (x) { b.roll([[x, .5, .3], [x, .52, .46]], .07, GOLD, { n: 4 }); b.ball(x, .52, .48, .09, .09, .05, WHITE, { d: 1 }); }); b.ball(-.02, .76, .38, .12, .09, .08, INK, { rough: .005 }); [-1, 1].forEach(function (s) { b.ball(s * .32, .76, .3, .16, .14, .12, '#e2805d', { d: 2 }); }); legs(b, .3, .3, .13, c, INK); },
      knock: { say: 'Tuba breathes in. Tuba breathes out. Poomp!', d: 2, hit: .75, me: function (u, q, s) { var a = part(u, .1, .45), f = u > .45 && u < .74; q.rz = -s * .3 * a * (u > .74 ? .3 : 1); q.sx = f ? 1.35 : 1; q.sy = u < .45 ? 1 + .15 * a : f ? .9 + .03 * shake(part(u, .45, .74), 7) : 1 + .35 * arc(part(u, .74, 1)); q.ep = f ? 1.35 : 1; }, him: function (u, q, s) { var a = part(u, .15, .45), o = part(u, .74, 1); if (u < .74) { q.x -= s * 1.05 * a; q.y += 1.5 * a + .5 * arc(a); q.k *= 1 - .75 * a; if (a >= 1) q.on = 0; } else { q.on = 1; q.x -= s * 1.05 * (1 - o); q.y += 1.5 + .7 * o; q.k *= .3 + .7 * o; q.rz = -s * 3 * o; q.fl = q.fr = 2.6; q.ep = 1.4; } } } }
  });
})(RC, RCF);
