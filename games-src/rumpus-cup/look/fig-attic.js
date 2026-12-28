/* Rumpus Cup figures: The Attic (nine; Auntie Boo is the card "cousin" and stays in figures.js). Needs fig-shore.js first: parts, limits and the meaning of "knock" stand there. */
(function (RC, RCF) { 'use strict';
  var INK = RCF.INK, CREAM = RCF.CREAM, K = RCF.kit3, from = K.from, out = K.out, jerk = K.jerk, SHADE = '#a99bd6', DEEP = '#3d2a63', PINK = '#e85d8a', WOOD = '#8a5a34', GOLD = '#ffc93a', STEEL = '#8b97a8';

  K.add('hanger', { name: 'Coat Hanger', team: 'attic', str: 2, badge: 2.6, eyes: [[-.19, 1.5, .14, .15], [.17, 1.52, .14, .19]], arms: [.6, 1.1, .02],
    arm: function (a, s, c) { a.roll([[-s * .1, .06, 0], [s * .1, -.3, .06], [s * .14, -.72, .14]], [.15, .17], c, { m: 9 }); K.hoop(a, s * .14, -.74, .14, .14, .14, .045, SHADE); },   // empty sleeves
    body: function (b, c) {   // nobody in the coat
      b.roll([[-.05, 1.62, 0], [0, 1.94, 0], [.2, 2.12, 0], [.32, 1.94, 0], [.2, 1.82, 0]], .05, STEEL, { n: 18 }); b.roll([[-.76, 1.16, 0], [-.4, 1.4, 0], [0, 1.6, 0], [.4, 1.4, 0], [.76, 1.16, 0]], .1, WOOD, { n: 14 });
      K.lathe(b, 0, 0, [[.2, 1.36], [.46, 1.22], [.5, 1], [.44, .76], [.52, .5], [.6, .28], [.3, .3]], c, [5, .07]); [-1, 1].forEach(function (s) { b.roll([[s * .08, 1.3, .34], [s * .26, 1.14, .47], [s * .05, .86, .5]], [.1, .05], SHADE); b.ball(s * .27, .52, .46, .13, .09, .06, SHADE, { sq: .5 }); });
      [.72, .5].forEach(function (y) { b.ball(0, y, .5, .05, .05, .04, DEEP, { rough: 0 }); }); K.legs(b, .2, .34, .04, INK, INK, .06);
    },
    knock: { say: 'Hung out to dry.', d: 1.7, hit: .4, fly: [1.6, -5],
      me: function (u, q, s) { var a = from(u, .15, .4), z = from(u, .85, 1); q.x += s * 1.0 * a * (1 - z * .4); q.y += .5 * Math.sin(a * 3.14); if (u > .4 && u < .85) { q.sy = 1.18; q.fl = q.fr = .3; q.rz = -s * .12 + .08 * Math.sin(u * 30); } },
      him: function (u, q, s) { if (u > .4) { q.badge = 0; var a = out(from(u, .4, .55)); q.y += 1.05 * a; q.sx = .72; q.sy = 1.2; q.rz = .28 * Math.sin(u * 26) * a; q.fl = q.fr = -.3; q.ep = 1.3; q.x += s * .1; } } } });

  K.add('broom', { name: 'Broom', team: 'attic', str: 1, badge: 2.65, eyes: [[-.14, 1.06, .24, .16], [.17, 1.1, .24, .13]], arms: [.24, 1.0, .06], arm: K.arm(SHADE, .05, .3, CREAM, .09),
    body: function (b, c) {   // the bristles are one enormous moustache
      b.roll([[0, 1.1, 0], [.02, 1.7, 0], [-.03, 2.4, 0]], [.075, .06], WOOD); b.ball(-.03, 2.38, 0, .09, .1, .09, PINK); b.ball(0, 1.08, 0, .28, .3, .24, c, { dents: 2 });
      for (var i = 0; i < 9; i++) { var x = (i - 4) / 4; b.roll([[x * .16, .94, .1 - Math.abs(x) * .06], [x * .42, .62, .2 - Math.abs(x) * .1], [x * .7, .1 + Math.abs(x) * .06, .14]], [.085, .12], i % 2 ? '#e3b95a' : c); } for (i = 0; i < 5; i++) { x = (i - 2) / 2; b.roll([[x * .14, .92, -.06], [x * .55, .14, -.12]], [.1, .14], i % 2 ? c : '#c99a3c'); }
      b.roll([[-.3, .86, .2], [0, .82, .3], [.3, .86, .2]], .05, PINK); b.roll([[-.38, .66, .24], [0, .62, .35], [.38, .66, .24]], .045, PINK); b.ball(.02, .97, .28, .07, .07, .07, PINK); b.ball(-.18, 1.32, .02, .2, .08, .19, SHADE, { rot: [0, 0, .3] });
    },
    knock: { say: 'Swept off with the crumbs.', d: 1.4, hit: .5, fly: [.35, 12],
      me: function (u, q, s) { if (u < .3) { q.rz = s * .75 * out(u / .3); q.x -= s * .3 * (u / .3); } else { var a = from(u, .3, .6), z = from(u, .85, 1); q.rz = s * (.75 - 1.75 * a) * (1 - z); q.x += s * (-.3 + 1.1 * a); q.sx = 1.1; } },
      him: function (u, q, s) { if (u > .5) { var a = out(from(u, .5, 1)); q.badge = 0; q.mid = 1; q.rz = -s * 1.5 * Math.min(1, a * 2); q.y -= .3; q.x += s * .9 * a; q.fl = q.fr = 2.6; q.ep = 1.3; } } } });

  K.add('moth', { name: 'Moth', team: 'attic', str: 3, badge: 2.35, eyes: [[-.18, 1.2, .3, .2], [.2, 1.24, .3, .17]], arms: [.26, 1.0, -.04],
    arm: function (a, s, c) {   // the arms are the wings
      a.ball(s * .48, .16, 0, .52, .4, .06, c, { rot: [0, 0, s * .45], dents: 3 }); a.ball(s * .36, -.38, .01, .32, .3, .055, SHADE, { rot: [0, 0, -s * .4] }); a.ball(s * .56, .22, .06, .19, .19, .03, PINK); a.ball(s * .56, .22, .085, .1, .1, .025, DEEP, { rough: 0 }); a.ball(s * .38, -.42, .06, .11, .11, .025, CREAM); a.ball(s * .88, .5, .04, .07, .08, .03, DEEP); },
    body: function (b, c) {
      b.ball(0, .66, 0, .25, .42, .25, SHADE, { dents: 3 }); [.5, .68].forEach(function (y) { K.hoop(b, 0, y, 0, .25, .25, .045, DEEP); }); b.ball(0, 1.14, .02, .33, .3, .3, c); for (var i = 0; i < 8; i++) { var a = i * .7854; b.ball(Math.cos(a) * .26, .92 + (i % 2) * .04, Math.sin(a) * .24, .13, .11, .13, CREAM); }
      [-1, 1].forEach(function (s) { b.roll([[s * .12, 1.38, .04], [s * .24, 1.66, .06], [s * .46, 1.8, .06]], .03, DEEP); for (var j = 0; j < 2; j++) b.roll([[s * (.2 + j * .1), 1.58 + j * .08, .06], [s * (.13 + j * .1), 1.74 + j * .07, .06]], .028, DEEP, { n: 4 }); }); K.legs(b, .11, .3, .04, DEEP, DEEP);
      b.ball(.12, .56, .38, .12, .2, .08, '#d8321f', { rot: [0, 0, .3], sq: .8 }); b.ball(.0, .38, .42, .16, .09, .1, '#d8321f'); b.ball(.02, 1.03, .33, .06, .05, .03, DEEP, { rough: 0 });   // a sock for lunch
    },
    knock: { say: 'You look like a lamp. Bonk. Bonk.', d: 1.8, hit: .77, fly: [1.3, 5],
      me: function (u, q, s) { var n = u < .9 ? Math.abs(Math.sin(u * 3.49 * 3)) : 0, a = from(u, 0, .12) * (1 - from(u, .92, 1)); q.y += (.75 + .15 * Math.sin(u * 40)) * a; q.x += s * 1.0 * n; q.fl = q.fr = a * (.6 + .7 * Math.sin(u * 55)); q.rz = -s * .3 * n; },
      him: function (u, q, s) { var n = u < .17 ? 0 : u < .47 ? 1 : u < .77 ? 2 : 3; q.x += s * .2 * n; q.ep = 1 + .1 * n; if (n) { q.rz = -s * .1 * n; } if (n === 3) { q.badge = 0; q.rz = -s * .6; q.fl = q.fr = 2.4; } } } });

  K.add('radio', { name: 'Old Radio', team: 'attic', str: 3, badge: 2.35, eyes: [[-.22, 1.2, .34, .19], [.22, 1.24, .34, .15]], arms: [.62, .7, 0], arm: K.arm(SHADE, .06, .34, CREAM, .11),
    body: function (b, c) {   // round top like a church window, the loudspeaker is a mouth that sings
      b.ball(0, .68, 0, .62, .5, .32, c, { sq: .3, dents: 4 }); b.ball(0, 1.12, 0, .62, .56, .32, c, { dents: 3, sq: .85 }); var R = []; for (var i = 0; i < 9; i++) { var a = Math.PI * i / 8; R.push([Math.cos(a) * .62, 1.12 + Math.sin(a) * .54, .2]); } b.roll([[.63, .3, .2]].concat(R, [[-.63, .3, .2]]), .065, WOOD, { n: 24 }); b.ball(0, .24, .02, .72, .09, .38, WOOD, { sq: .4 });
      b.ball(0, .68, .3, .3, .25, .06, DEEP, { rough: .01 }); K.hoop(b, 0, .68, .34, .31, .26, .05, GOLD, 1, { n: 20 }); b.ball(0, .56, .35, .18, .1, .04, PINK, { rough: .01 }); [-1, 1].forEach(function (s) { b.ball(s * .47, .46, .34, .1, .1, .08, WOOD); b.roll([[s * .47, .46, .43], [s * .5, .53, .43]], .02, CREAM, { rough: 0, n: 3 }); b.ball(s * .4, .1, .1, .17, .1, .22, INK, { rough: .02 }); });
      b.roll([[-.3, 1.56, -.1], [-.5, 1.9, -.1], [-.36, 2.02, -.1], [-.62, 2.3, -.1]], .032, STEEL); b.ball(-.62, 2.32, -.1, .08, .08, .08, '#d8321f'); b.roll([[.2, 1.58, -.1], [.52, 1.98, -.1]], .032, STEEL); b.ball(.53, 2.0, -.1, .06, .06, .06, '#d8321f');
    },
    knock: { say: 'Awful song. The feet obey.', d: 2, hit: .15, fly: [1.2, 9],
      me: function (u, q) { if (u < 1) { q.sy = 1 + .14 * Math.sin(u * 50); q.sx = 1 - .08 * Math.sin(u * 50); q.fl = 1.4 + Math.sin(u * 25); q.fr = 1.4 - Math.sin(u * 25); q.rz = .1 * Math.sin(u * 25); } },
      him: function (u, q, s) { if (u < .15) return; var a = from(u, .15, .95), n = Math.floor(a * 7); q.badge = 0; q.x += s * 1.0 * a; q.y += .25 * Math.abs(Math.sin(a * 22)); q.rz = n % 2 ? .3 : -.3; q.fl = n % 2 ? 2.8 : .3; q.fr = n % 2 ? .3 : 2.8; q.face = u < 1 ? s * a * 6.28 : 0; q.ep = 1.2; } } });

  K.add('draught', { name: 'Cold Draught', team: 'attic', str: 1, badge: 2.2, eyes: [[-.2, 1.34, .4, .15], [.2, 1.38, .4, .19]], arms: [.46, 1.0, .12],
    arm: function (a, s, c) { a.roll([[0, 0, 0], [s * .3, .04, .06], [s * .46, .22, .1], [s * .32, .32, .1], [s * .26, .2, .1]], [.1, .05], c, { n: 14 }); },   // two curls of wind
    body: function (b, c) {   // a gust with a runny nose, turning on its own tail
      b.ball(0, 1.22, 0, .52, .44, .44, c, { dents: 3 }); [-1, 1].forEach(function (s) { b.ball(s * .3, 1.08, .28, .21, .19, .18, '#eee9fb'); }); b.ball(0, 1.02, .46, .1, .1, .1, SHADE); b.ball(0, 1.02, .54, .055, .055, .04, DEEP, { rough: 0 }); b.ball(.02, 1.21, .47, .1, .09, .09, PINK); b.ball(.03, 1.1, .54, .03, .06, .03, '#8fcdf0', { rough: 0 });
      var P = []; for (var i = 0; i <= 16; i++) { var a = i * .98, r = .44 * (1 - i / 17) + .05; P.push([Math.cos(a) * r + .1 * Math.sin(i * .35), .86 - i * .05, Math.sin(a) * r]); } b.roll(P, [.16, .04], [c, '#b9a9e6'], { n: 46, m: 8 });
      b.ball(-.06, 1.6, 0, .4, .2, .36, '#5b7fc4', { dents: 0, rot: [0, 0, .16] }); K.hoop(b, -.02, 1.5, 0, .43, .39, .075, CREAM, 0, { n: 22 }); b.ball(-.14, 1.86, 0, .14, .14, .14, CREAM); [-.36, .34].forEach(function (x, i) { b.ball(x, .84 + i * .02, .2, .035, .13, .035, '#c4e4f7', { rough: 0 }); });
    },
    knock: { say: 'Phooo! Who left the window open?', d: 1.7, hit: .45, fly: [.5, 14],
      me: function (u, q, s) { if (u < .4) { var a = out(u / .4); q.sx = 1 + .45 * a; q.sy = 1 + .15 * a; q.rx = -.2 * a; q.ep = 1 + .2 * a; } else if (u < 1) { q.sx = .8; q.x += s * .25; q.rz = -s * .28; q.fl = q.fr = .8 + .3 * jerk(u, 26); q.ep = .85; } },
      him: function (u, q, s) { if (u > .45) { var a = from(u, .45, 1); q.badge = u < .7 ? q.badge : 0; q.rz = -s * (.4 + .9 * a * a); q.x += s * .85 * a * a; q.y += .25 * a * a; q.fl = q.fr = 1.6 + .3 * jerk(u, 30); q.ep = 1.35; q.sx = .85; } } } });

  K.add('chest', { name: 'Travel Chest', team: 'attic', str: 5, badge: 2.15, eyes: [[-.3, 1.34, .46, .21], [.26, 1.38, .46, .17]], arms: [.9, .66, .05], arm: K.arm(WOOD, .09, .3, CREAM, .14),
    body: function (b, c) {   // a trunk that will not close: too much luggage
      b.ball(0, .5, 0, .86, .36, .5, c, { sq: .3, dents: 6 }); b.ball(0, .92, -.06, .76, .12, .42, DEEP, { sq: .4, dents: 0 }); b.ball(0, 1.24, -.1, .88, .34, .52, c, { sq: .5, rot: [-.16, 0, .03], dents: 5 });
      [-1, 1].forEach(function (s) { b.roll([[s * .54, .16, .48], [s * .55, .5, .53], [s * .54, .82, .48]], .075, WOOD); b.roll([[s * .56, 1.06, .44], [s * .56, 1.4, .36], [s * .55, 1.62, .0]], .075, WOOD); b.ball(s * .8, .22, .42, .13, .12, .13, GOLD, { sq: .5 }); b.ball(s * .8, .78, .42, .13, .1, .13, GOLD, { sq: .5 }); b.ball(s * .52, .08, .2, .2, .1, .26, INK, { rough: .02 }); });
      b.ball(0, .8, .53, .16, .17, .07, GOLD, { sq: .5 }); b.ball(0, .78, .6, .045, .07, .03, INK, { rough: 0 }); b.roll([[-.3, .94, .3], [-.34, .9, .56], [-.36, .52, .6], [-.3, .3, .62]], [.11, .09], '#d8321f'); b.ball(-.24, .27, .66, .15, .09, .13, '#d8321f'); b.roll([[-.45, .5, .62], [-.26, .5, .69]], .04, CREAM); b.ball(.7, .5, .5, .1, .1, .03, PINK);
    },
    knock: { say: 'Folded. Packed. Posted.', d: 1.6, hit: .4, fly: [2.1, 13],
      me: function (u, q, s) { if (u < .2) q.sy = .75; else { var a = from(u, .2, .4), z = from(u, .85, 1); q.x += s * .8 * a * (1 - z * .4); q.y += Math.sin(a * 3.14) * .7; if (u > .4 && u < .8) { q.sy = 1 - .22 * (Math.floor((u - .4) * 15) % 2); q.fl = q.fr = q.sy < 1 ? .2 : 2; } if (u >= .8 && u < 1) { q.rz = s * .25; q.sy = 1.2; } } },
      him: function (u, q, s) { if (u > .4) { var n = Math.min(3, Math.floor(from(u, .4, .8) * 3) + 1); q.badge = 0; q.sy = [1, .75, .55, .45][n]; q.sx = [1, .85, .65, .55][n]; q.sz = 1; q.fl = q.fr = -.4; q.ep = 1.2; q.x += s * .45 * from(u, .4, 1); } } } });

  K.add('clock', { name: 'Grandfather Clock', team: 'attic', str: 4, badge: 2.85, eyes: [[-.16, 1.72, .27, .13], [.17, 1.75, .27, .17]], arms: [.42, 1.12, 0], arm: K.arm(SHADE, .06, .42, CREAM, .1),
    body: function (b, c) {   // ten to two: the hands are a moustache
      b.ball(0, .3, 0, .46, .2, .32, SHADE, { sq: .35 }); b.ball(0, .86, 0, .36, .52, .25, c, { sq: .3, dents: 4 }); b.ball(0, 1.62, 0, .5, .42, .28, c, { sq: .4, dents: 3 }); b.ball(0, 2.04, 0, .58, .09, .33, WOOD, { sq: .5 }); [-1, 1].forEach(function (s) { b.roll([[s * .52, 2.08, .05], [s * .3, 2.18, .05], [s * .1, 2.32, .05]], .07, WOOD); b.ball(s * .27, .08, .12, .18, .1, .24, INK, { rough: .02 }); }); b.ball(0, 2.36, .05, .1, .11, .1, GOLD);
      b.ball(0, 1.62, .25, .39, .37, .06, CREAM, { dents: 0 }); K.hoop(b, 0, 1.62, .27, .4, .38, .05, GOLD, 1, { n: 24 }); [-1, 1].forEach(function (s) { b.roll([[0, 1.51, .36], [s * .15, 1.5, .37], [s * .34, 1.64, .33]], [.06, .025], INK); b.ball(s * .3, 1.62, .3, .02, .035, .02, INK); }); b.ball(0, 1.54, .37, .06, .06, .06, PINK); b.ball(0, 1.34, .32, .025, .045, .02, INK); b.ball(0, .86, .2, .24, .4, .07, DEEP, { sq: .4, dents: 0 });
    },
    extra: function (b) { b.roll([[0, 1.18, .28], [.03, .92, .3], [.07, .7, .3]], .03, GOLD); b.ball(.08, .66, .31, .13, .13, .06, GOLD); }, extraAt: [0, 1.18, .28],
    knock: { say: 'Tick. Tock. TIMBER!', d: 1.9, hit: .66, fly: [.9, -9],
      me: function (u, q, s) { if (u < .45) { q.rz = (u < .15 ? .14 : u < .3 ? -.14 : .2) * s; } else { var a = from(u, .45, .7), z = from(u, .85, 1); q.rz = s * (.2 - 1.6 * a * a) * (1 - z); q.ep = a < 1 ? .6 : 1.2; q.y += .2 * Math.sin(a * 3.14); } },
      him: function (u, q, s) { if (u > .3) q.ep = 1 + .4 * from(u, .3, .6); if (u > .45 && u < .66) { q.fl = q.fr = 2.8; q.sy = .85; } if (u >= .66) { q.badge = 0; q.sy = .3; q.sx = 1.25; q.fl = q.fr = 1.5; q.x += s * .7 * out(from(u, .7, 1)); } } } });

  K.add('duster', { name: 'Feather Duster', team: 'attic', str: 5, badge: 2.75, eyes: [[-.17, 1.02, .28, .15], [.17, 1.05, .28, .18]], arms: [.24, .66, .06], arm: K.arm(PINK, .05, .32, PINK, .09),
    body: function (b, c) {   // all hairdo, and it knows
      K.lathe(b, 0, 0, [[.1, 1], [.13, .8], [.1, .66], [.18, .5], [.17, .32], [0, .24]], PINK); K.hoop(b, 0, .78, 0, .14, .14, .05, GOLD); b.ball(0, 1.02, .02, .3, .27, .27, '#f4c9d6'); K.legs(b, .11, .3, .05, PINK, DEEP);
      b.ball(0, 1.7, -.08, .5, .44, .4, SHADE, { dents: 4 }); for (var i = 0; i < 11; i++) { var a = i * .5712 - .2, up = Math.sin(a) > 0 ? 1.12 : 1; b.ball(Math.cos(a) * .6, 1.66 + Math.sin(a) * .5 * up, -.06, .34, .18, .14, i % 2 ? c : '#eee9fb', { rot: [0, 0, a - .25] }); } for (i = 0; i < 6; i++) { a = i * 1.0472; b.ball(Math.cos(a) * .3, 1.7 + Math.sin(a) * .25, .28, .27, .15, .11, i % 2 ? '#eee9fb' : c, { rot: [0, 0, a - .3] }); }
      [-1, 1].forEach(function (s) { [0, 1].forEach(function (j) { b.roll([[s * (.2 + j * .08), 1.17 - j * .05, .38], [s * (.3 + j * .08), 1.27 - j * .08, .42]], .02, INK, { rough: 0, n: 3 }); }); }); b.ball(-.04, .87, .28, .06, .035, .04, '#c22f5a', { rough: 0 }); b.ball(.04, .87, .28, .06, .035, .04, '#c22f5a', { rough: 0 }); b.ball(.14, .9, .27, .02, .02, .02, INK, { rough: 0 });
    },
    knock: { say: 'Tickled right off the raft.', d: 1.8, hit: .28, fly: [1.5, 6],
      me: function (u, q, s) { var a = from(u, .1, .3), z = from(u, .85, 1); q.x += s * .75 * a * (1 - z * .5); q.rz = -s * (.7 + .2 * jerk(u, 30)) * a * (1 - z); q.fl = a && u < 1 ? .5 : 0; },
      him: function (u, q, s) { if (u > .28) { var a = from(u, .28, 1), j = jerk(u * .999, 28); q.badge = u < .6 ? q.badge : 0; q.sy = 1 + .1 * j; q.rz = .16 * j - s * .35 * a; q.x += s * .6 * a * a; q.fl = 1.9 + .7 * j; q.fr = 1.9 - .7 * j; q.ep = .85; } } } });

  K.add('wardrobe', { name: 'Wardrobe', team: 'attic', str: 7, badge: 2.95, eyes: [[-.4, 1.52, .5, .24], [.4, 1.48, .5, .19]], arms: [.9, 1.0, 0], arm: K.arm(SHADE, .11, .5, CREAM, .17),
    body: function (b, c) {   // far too wide for the raft, and something lives inside
      b.ball(0, 1.14, -.06, .88, .92, .42, SHADE, { sq: .26, dents: 6 }); b.ball(0, 1.12, .28, .1, .76, .06, DEEP, { sq: .4 }); [-1, 1].forEach(function (s) { b.ball(s * .45, 1.12, .34, .37, .78, .09, c, { sq: .28, dents: 3, rot: [0, -s * .12, 0] }); b.ball(s * .47, .7, .43, .22, .24, .04, SHADE, { sq: .4 }); b.ball(s * .15, 1.06, .48, .06, .09, .07, GOLD); b.ball(s * .66, .14, .1, .2, .15, .28, WOOD, { rough: .02 }); });
      b.ball(0, 2.08, -.02, 1.0, .12, .54, WOOD, { sq: .4 }); b.roll([[-.6, 2.14, .3], [0, 2.4, .3], [.6, 2.14, .3]], .08, WOOD); b.ball(0, 2.3, .34, .13, .12, .08, GOLD); b.ball(0, .26, 0, .94, .1, .5, WOOD, { sq: .4 });
      b.roll([[0, .5, .34], [.06, .42, .56], [.0, .2, .62]], [.12, .1], PINK); b.ball(-.01, .14, .66, .13, .08, .12, PINK); [-1, 0, 1].forEach(function (i) { b.ball(i * .08 - .01, .1, .77, .04, .04, .05, CREAM, { rough: 0 }); }); [-1, 1].forEach(function (s) { b.roll([[s * .62, 1.82, .44], [s * .24, 1.7, .5]], .05, DEEP); });   // a paw between the doors, angry brows
    },
    knock: { say: 'Sat down. The raft did the rest.', d: 1.8, hit: .55, fly: [1.7, 12],
      me: function (u, q, s) { var a = from(u, .2, .55); if (u < .2) { q.sy = .82; q.fl = q.fr = .4; } else if (u < .55) { q.y += 2.2 * 4 * a * (1 - a) * .6; q.fl = q.fr = 2.6; q.sy = 1.08; } else if (u < .75) q.sy = .7; q.x += s * .45 * a; if (u > .55 && u < 1) q.rz = s * .1; },
      him: function (u, q, s) { if (u > .15) q.ep = 1 + .4 * from(u, .15, .5); if (u > .55) { var a = out(from(u, .55, 1)); q.badge = 0; q.y += 1.9 * a; q.x += s * .35 * a; q.sy = 1.4; q.fl = q.fr = 2.9; q.rz = -s * .4 * a; } } } });
})(RC, RCF);
