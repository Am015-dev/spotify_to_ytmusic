/* Rumpus Cup figures: The Shore (Goose, Team Banner, Fan Ferry, Captain), and the parts of Shore, Kitchen and Attic (RCF.kit3).
   Load order: figures.js, the other workers' fig-*.js, then fig-shore.js, fig-kitchen.js, fig-attic.js LAST: this RCF.bench passes figures that are not ours on to the bench() it finds.
   Key = card id. gooseS uses goose, captainS uses captain; Pool Pig, Cod in Wellies and Sideways Crab stay in figures.js.
   knock, same shape as in fig-orchestra.js: { say, d seconds, hit, me(u, q, s), him(u, q, s), fly: [height, spin] }. u runs 0 to 1, the blow lands at u = hit, s = 1 or -1 is the way from me to him.
   q is a film.js pose that already holds the figure's place (me at the edge, him on the raft, 1.7 away): the functions add to it. At u = 1 he flies: film.js fly() with the two numbers of `fly`, then bath(). */
(function (RC, RCF) { 'use strict';
  var INK = RCF.INK, CREAM = RCF.CREAM, F = RCF.F;
  var fine = 1;   // how fine the clay is pressed right now, see fit()
  var K = RCF.kit3 = {
    legs: function (b, w, h, r, col, shoe, z) { [-1, 1].forEach(function (s) { b.roll([[s * w, h, 0], [s * w * 1.1, h * .5, .02], [s * w, .1, 0]], r, col); b.ball(s * w * 1.05, .1, .1 + (z || 0), r * 1.5, .11, r * 2.1, shoe, { rough: .02 }); }); },
    arm: function (col, r, l, hand, hr) { return function (a, s) { a.roll([[0, 0, 0], [s * l * .45, -l * .35, .05], [s * l * .55, -l, .12]], r, col); a.ball(s * l * .55, -l, .13, hr || r * 1.5, hr || r * 1.5, hr || r * 1.5, hand || col); }; },
    grin: function (b, x, y, z, w, up, teeth) { b.roll([[x - w, y + up, z - .03], [x, y - up, z + .02], [x + w, y + up * 1.3, z - .03]], .035, INK, { rough: 0 }); if (teeth) b.ball(x + w * .25, y - up * .6 - .05, z + .02, .06, .07, .03, '#fff7e2', { sq: .4, rough: .005 }); },
    // a rolled hoop: up = 1 stands like a wheel, else it lies like a belt
    hoop: function (b, x, y, z, rx, ry, r, col, up, o) { var p = []; for (var i = 0; i < 10; i++) { var c = Math.cos(i * .6283) * rx, s = Math.sin(i * .6283) * ry; p.push(up ? [x + c, y + s, z] : [x + c, y, z + s]); } b.roll(p, r, col, Object.assign({ closed: true, n: 20, m: 6 }, o)); },
    // turned on a wheel: [radius, height] from the top down; wob = flutes [how many, how deep]
    lathe: function (b, x, z, prof, col, wob) { var P = [], I = [], m = Math.max(10, Math.round(26 * fine)), n = prof.length - 1; prof.forEach(function (q, i) { for (var j = 0; j < m; j++) { var a = j / m * 6.2832, r = q[0] * (1 + (wob ? wob[1] * Math.cos(a * wob[0]) : 0)); P.push(x + Math.cos(a) * r, q[1], z + Math.sin(a) * r); if (i < n) { var k = (j + 1) % m; I.push(i * m + j, i * m + k, (i + 1) * m + j, i * m + k, (i + 1) * m + k, (i + 1) * m + j); } } }); b.add(P, I, col, .035); },
    out: function (u) { return 1 - Math.pow(1 - u, 3); },
    from: function (u, a, b) { return Math.max(0, Math.min(1, (u - a) / (b - a))); },   // the part of u between a and b, as 0 to 1
    jerk: function (u, n) { return u < 1 ? (Math.round(u * n) % 2 ? 1 : -1) : 0; }
  }, from = K.from, out = K.out, jerk = K.jerk;
  // triangles: a figure added with K.add is pressed coarser, step by step, until it is under the limit (8,000; bench 3,000). The step found is kept.
  var plain = RCF.build;
  function tris(f) { var n = 0; f.g.traverse(function (o) { if (o.geometry) n += o.geometry.index.count / 3; }); return n; }
  function fit(id, mat, max) {
    var d = F[id], L = RC.Lump.prototype, ball = L.ball, roll = L.roll, key = 'q' + max, q = d[key] || 1.25, f;
    L.ball = function (x, y, z, a, b, c, col, o) { var m = Math.max(a, b, c), n = m > .55 ? 5 : m > .3 ? 4 : m > .17 ? 3 : m > .07 ? 2 : 1; if (o && o.d === 5) n = 4; return ball.call(this, x, y, z, a, b, c, col, Object.assign({}, o, { d: Math.max(1, Math.round(n * q)) })); };
    L.roll = function (p, r, col, o) { return roll.call(this, p, r, col, Object.assign({}, o, { n: Math.max(o && o.closed ? 8 : p.length > 2 ? 4 : 3, Math.round((o && o.n || Math.max(6, p.length * 4)) * .75 * q)), m: Math.max(4, Math.round(((r[0] || r) > .12 ? 9 : 7) * q)) })); };
    try { for (;; q *= .9) { fine = Math.min(1, q); f = plain(id, mat); if (tris(f) <= max || q < .15) break; } } finally { L.ball = ball; L.roll = roll; fine = 1; }
    d[key] = q; return f;
  }
  RCF.build = function (id, mat) { return F[id].own ? fit(id, mat, 8000) : plain(id, mat); };
  var bench = RCF.bench; RCF.bench = function (id, mat) { return bench && !F[id].own ? bench(id, mat) : fit(id, mat, 3000); };
  K.add = function (id, d) { d.own = 1; F[id] = d; };
  RCF.TEAMS.shore = { name: 'The Shore', col: '#2fc3a4' };
  var DARK = '#17846f', PALE = '#d3f5e0', ORANGE = '#f08a24', GOLD = '#ffc93a';

  K.add('goose', { name: 'Goose', team: 'shore', str: 3, badge: 2.3, eyes: [[-.5, 1.86, .28, .15], [-.2, 1.88, .3, .19]], arms: [.34, .74, .32],
    arm: function (a, s, c) { a.ball(s * .1, -.1, .06, .27, .17, .09, DARK, { rot: [0, 0, -s * .5] }); a.ball(s * .2, -.22, .1, .15, .08, .06, CREAM, { rot: [0, 0, -s * .7] }); },
    body: function (b, c) {
      b.ball(.14, .66, 0, .64, .42, .42, c, { dents: 6 }); b.ball(.8, .94, 0, .26, .13, .2, c, { rot: [0, 0, .75] }); b.ball(.94, 1.1, 0, .12, .07, .13, CREAM, { rot: [0, 0, .75] }); b.ball(-.1, .54, .16, .42, .26, .3, PALE);
      b.roll([[-.3, .74, .08], [-.6, 1.02, .12], [-.42, 1.32, .12], [-.34, 1.68, .12]], [.21, .15], c, { n: 14, m: 9 }); b.ball(-.34, 1.76, .12, .27, .23, .24, c, { dents: 2 });
      b.ball(-.78, 1.78, .22, .3, .08, .16, ORANGE, { rot: [0, .35, -.28] }); b.ball(-.7, 1.55, .2, .24, .065, .13, '#d86f14', { rot: [0, .35, .42] }); b.ball(-.62, 1.65, .24, .17, .05, .08, '#c23a4b', { rot: [0, .35, .1] });
      [-1, 1].forEach(function (s) { b.roll([[s * .2 + .1, .34, 0], [s * .2 + .1, .1, .02]], .05, ORANGE); b.ball(s * .22 + .08, .06, .14, .17, .055, .2, ORANGE, { rough: .02 }); });
    },
    knock: { say: 'HONK!', d: 1, hit: .5, fly: [1.2, 3],
      me: function (u, q, s) { if (u < .5) { var a = out(u * 2); q.sy = 1 - .4 * a; q.rx = -.2 * a; q.fl = q.fr = .8 * a; } else { q.sy = u < 1 ? 1.45 : 1; q.x += s * (u < 1 ? .35 : 0); q.rz = u < 1 ? -s * .4 + .05 * jerk(u, 16) : 0; q.fl = q.fr = u < 1 ? 2.4 : 0; q.ep = 1.3; } },
      him: function (u, q, s) { if (u > .5) { q.badge = 0; q.sz = .8; q.rz = -s * .5; q.ep = 1.5; q.fl = q.fr = 1.6; q.x += s * .5 * out(from(u, .5, 1)) + .03 * jerk(u, 16); } } } });

  K.add('banner', { name: 'Team Banner', team: 'shore', str: 2, badge: 2.3, eyes: [[-.2, 1.36, .15, .19], [.24, 1.32, .16, .16]], arms: [.8, 1.0, .06], arm: K.arm('#b9783f', .055, .34, CREAM, .11),
    body: function (b, c) {
      [-1, 1].forEach(function (s) { b.roll([[s * .76, .1, 0], [s * .79, .9, 0], [s * .75, 1.8, 0]], .065, '#b9783f'); b.ball(s * .75, 1.86, 0, .11, .11, .11, GOLD); b.ball(s * .78, .1, .1, .15, .11, .21, INK, { rough: .02 }); b.roll([[s * .75 - .09, 1.62, .03], [s * .75, 1.62, .1], [s * .75 + .09, 1.62, .03]], .045, CREAM); });
      b.ball(0, 1.22, 0, .72, .44, .08, c, { sq: .32, dents: 6, rough: .06 }); b.roll([[-.72, 1.62, .03], [0, 1.52, .06], [.72, 1.62, .03]], .055, DARK, { n: 10 });
      ['#d8321f', '#7a4527', '#f7a90f', '#d9d0f2', '#39404f'].forEach(function (k, i) { b.ball((i - 2) * .285, .74 - .03 * (2 - Math.abs(i - 2)), .02, .17, .17, .06, k, { sq: .4, rot: [0, 0, .785], rough: .02 }); });
      b.roll([[-.72, .86, .06], [0, .78, .1], [.72, .86, .06]], .05, DARK, { n: 10 }); K.grin(b, .02, 1.05, .11, .2, .05, 1);
    },
    knock: { say: 'Wrapped up and flicked away!', d: 1.4, hit: .35, fly: [1.9, 9],
      me: function (u, q, s) { var a = from(u, .15, .4), z = from(u, .75, .9); q.x += s * 1.5 * a * (1 - z); q.z += .35 * a * (1 - z); q.face += s * 12.57 * from(u, .35, .75); q.sx = 1 - .5 * a * (1 - z); q.fl = q.fr = u > .75 && u < 1 ? 2.6 : 0; q.sy = u < .15 ? .8 : 1; q.rz = u > .75 && u < 1 ? s * .35 : 0; },
      him: function (u, q) { if (u > .35) { q.badge = 0; q.sx = .62; q.sz = .7; q.sy = 1.12; q.fl = q.fr = -.4; q.ep = 1.35; q.face += 12.57 * from(u, .35, 1); } } } });

  K.add('ferry', { name: 'Fan Ferry', team: 'shore', str: 6, badge: 2.5, eyes: [[-.3, 1.16, .43, .2], [.16, 1.2, .43, .24]], arms: [.92, .66, .2],
    arm: function (a, s) { a.roll([[-s * .1, .2, 0], [s * .16, -.14, .1], [s * .3, -.42, .16]], .045, '#b9783f'); a.ball(s * .34, -.5, .18, .1, .19, .05, '#d29a5c', { rot: [0, 0, s * .5] }); },
    body: function (b, c) {
      b.ball(0, .5, 0, 1.0, .36, .5, c, { sq: .62, dents: 7, d: 8 }); b.ball(.98, .82, 0, .26, .17, .28, c, { rot: [0, 0, .6] }); b.ball(-.95, .8, 0, .22, .13, .3, c, { rot: [0, 0, -.5] });
      b.roll([[-1, .72, .3], [-.5, .74, .5], [.5, .74, .5], [1.05, .82, .26]], .06, CREAM, { n: 12 }); b.ball(-.06, 1.1, 0, .6, .36, .38, CREAM, { sq: .45, dents: 3 }); b.ball(-.06, 1.46, 0, .68, .06, .44, DARK, { sq: .5 });
      b.roll([[.2, 1.44, -.05], [.24, 1.68, -.05], [.3, 1.98, -.05]], .17, '#d8321f', { m: 10, n: 8 }); K.hoop(b, .26, 1.8, -.05, .17, .17, .05, CREAM); b.ball(.3, 1.99, -.05, .11, .03, .11, INK, { rough: 0 });
      [[-.52, 1.62, '#f7a90f', '#7a4527'], [-.2, 1.66, '#f0a47e', '#d8321f']].forEach(function (p) { b.ball(p[0], p[1], .1, .14, .15, .14, p[2], { d: 2 }); b.ball(p[0], p[1] + .14, .08, .1, .06, .1, p[3], { d: 2 }); [-1, 1].forEach(function (s) { b.ball(p[0] + s * .05, p[1] + .02, .23, .022, .03, .02, INK, { rough: 0, d: 0 }); }); });
      K.hoop(b, .66, .44, .5, .15, .15, .055, '#d8321f', 1, { n: 14 }); K.grin(b, -.1, .52, .52, .3, .07, 1); [-1, 1].forEach(function (s) { b.ball(s * .4, .1, .16, .19, .11, .25, INK, { rough: .02 }); });
    },
    knock: { say: 'Toot! This ferry has no brakes.', d: 1.7, hit: .55, fly: [1.3, -3],
      me: function (u, q, s) { if (u < .3) { q.sy = 1 + .14 * jerk(u / .3, 5); q.x -= s * .3 * from(u, 0, .3); } else { var a = from(u, .3, .95); q.x += s * (-.3 + 1.5 * a * (1 - from(u, .97, 1) * .35)); q.y += .05 * Math.abs(Math.sin(u * 22)); q.rz = .06 * Math.sin(u * 22); q.fl = 1.2 + Math.sin(u * 30); q.fr = 1.2 - Math.sin(u * 30); if (u === 1) q.rz = q.fl = q.fr = 0; } },
      him: function (u, q, s) { q.ep = 1 + .4 * from(u, .1, .4); if (u > .55) { q.badge = 0; q.x += s * 1.05 * from(u, .55, .95); q.sx = .72; q.rz = s * .22; q.fl = q.fr = 1.5; } } } });

  K.add('captain', { name: 'Captain', team: 'shore', str: 4, badge: 2.4, eyes: [[-.21, 1.22, .42, .17], [.2, 1.25, .42, .21]], arms: [.6, .82, .12],
    arm: function (a, s, c) { a.ball(s * .16, -.2, .1, .15, .32, .11, c, { rot: [0, 0, s * .5] }); a.ball(s * .02, .08, 0, .18, .08, .17, GOLD); },
    body: function (b, c) {
      b.ball(0, .7, 0, .66, .6, .52, c, { dents: 6 }); b.ball(0, 1.18, .02, .46, .4, .42, c, { dents: 2 }); b.ball(0, .56, .2, .46, .4, .38, PALE); [-1, 1].forEach(function (s) { b.ball(s * .32, .08, .24, .27, .09, .26, DARK, { rot: [0, s * .4, 0], rough: .02 }); });
      [-1, 1].forEach(function (s) { b.ball(s * .15, .98, .46, .21, .15, .16, CREAM, { rot: [0, 0, -s * .2] }); b.roll([[s * .15, .92, .54], [s * .17, .7, .62], [s * .13, .48, .62]], [.075, .035], '#fff7e2'); b.roll([[s * .28, .98, .54], [s * .5, .94, .56], [s * .66, 1.04, .5]], .024, INK, { rough: 0 }); }); b.ball(0, 1.08, .56, .1, .07, .07, INK, { rough: .01 });
      b.ball(0, 1.54, .02, .42, .1, .4, INK, { rough: .02 }); b.ball(0, 1.7, -.02, .56, .14, .5, '#fff7e2', { dents: 3, rot: [.12, 0, .08] }); b.ball(0, 1.5, .4, .32, .045, .2, INK, { rot: [.3, 0, 0], rough: .01 }); b.ball(0, 1.62, .46, .1, .1, .05, GOLD, { rough: .01 });
      [.72, .5, .3].forEach(function (y) { b.ball(.0, y - .04, .58, .045, .045, .03, GOLD, { rough: 0 }); });
    },
    knock: { say: 'Salute. Then the belly.', d: 1.2, hit: .68, fly: [1.6, 5],
      me: function (u, q, s) { if (u < .45) { q.fr = 2.7; q.sy = 1.08; } else { var a = from(u, .45, .7), z = from(u, .8, 1); q.fr = q.fl = 1.8 * (1 - z); q.x += s * 1.05 * a * (1 - z * .5); q.y += 1.2 * a * (1 - a); q.sx = 1 + .3 * a * (1 - z); q.rx = -.25 * a * (1 - z); } },
      him: function (u, q, s) { if (u < .5) { q.fr = u > .2 ? 2.7 : 0; } else if (u > .68) { q.badge = 0; q.fl = q.fr = 2.4; q.sx = .6; q.ep = 1.4; q.x += s * .7 * out(from(u, .68, 1)); } } } });
})(RC, RCF);
