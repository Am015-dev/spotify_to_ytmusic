/* Rumpus Cup figures: The Kitchen (ten; Grumpy Toaster is the card "oven" and stays in figures.js). Needs fig-shore.js first: parts, limits and the meaning of "knock" stand there. */
(function (RC, RCF) { 'use strict';
  var INK = RCF.INK, CREAM = RCF.CREAM, K = RCF.kit3, from = K.from, out = K.out, jerk = K.jerk, DARK = '#a92416', DEEP = '#7e1a12', STEEL = '#a9b4c2', GOLD = '#ffc93a', WOOD = '#c98a4b';
  RCF.TEAMS.kitchen = { name: 'The Kitchen', col: '#d8321f' };

  K.add('pickle', { name: 'Sour Pickle', team: 'kitchen', str: 2, badge: 2.35, eyes: [[-.13, 1.42, .29, .13], [.19, 1.38, .28, .17]], arms: [.36, .86, .06], arm: K.arm(DARK, .085, .3, '#76862a', .1),
    body: function (b, c) {   // a bent pickle in a woolly roll-neck, mouth pulled together
      b.roll([[.06, .3, 0], [-.06, .8, 0], [-.02, 1.3, 0], [.16, 1.84, 0]], [.33, .27], ['#7d8c2b', '#66751f'], { n: 14, m: 10, rough: .05 }); [[-.26, 1.66, .12], [.3, 1.72, .14], [.02, 1.74, .27], [-.24, 1.2, .2], [.3, 1.12, .16]].forEach(function (p) { b.ball(p[0], p[1], p[2], .06, .06, .05, '#a3b346'); }); b.roll([[.14, 1.74, 0], [.18, 2.0, 0], [.34, 2.08, 0]], .05, '#55611a');
      K.lathe(b, 0, 0, [[.3, .92], [.38, .86], [.42, .62], [.42, .36], [.34, .22], [0, .18]], c); K.hoop(b, -.02, .93, 0, .34, .33, .09, DARK); K.hoop(b, 0, .56, 0, .43, .43, .045, CREAM); K.legs(b, .18, .3, .08, '#66751f', INK);
      b.ball(.03, 1.18, .31, .07, .06, .05, INK, { rough: 0 }); [-1, 0, 1].forEach(function (i) { b.roll([[.03 + i * .06, 1.2, .33], [.03 + i * .13, 1.2 + (i ? -.02 : .1), .3]], .016, '#4a5516', { rough: 0 }); }); b.roll([[-.28, 1.6, .3], [-.02, 1.52, .36]], .03, INK); b.roll([[.34, 1.6, .28], [.08, 1.53, .36]], .03, INK);
    },
    knock: { say: 'So sour that everybody shrivels!', d: 1.4, hit: .5, fly: [1.5, 7],
      me: function (u, q, s) { if (u < .4) { var a = out(u / .4); q.sx = 1 - .3 * a; q.sy = 1 + .12 * a; q.rx = -.18 * a; } else if (u < .6) { q.sy = .78; q.rz = -s * .3; q.x += s * .3; q.ep = 1.2; } else q.sy = u < 1 ? 1.08 : 1; },
      him: function (u, q) { if (u > .5) { var a = out(from(u, .5, .85)); q.badge = 0; q.sx = q.sz = 1 - .55 * a; q.sy = 1 - .4 * a; q.fl = q.fr = -.5 * a; q.ep = 1 + .25 * a; q.rz = .1 * jerk(u, 22); } } } });

  K.add('pepper', { name: 'Pepper Mill', team: 'kitchen', str: 1, badge: 2.5, eyes: [[-.15, 1.5, .27, .16], [.17, 1.54, .27, .13]], arms: [.3, .86, .06], arm: K.arm(DARK, .055, .34, CREAM, .1),
    body: function (b, c) {   // turned like a chess piece: wide, thin, round, thin, round
      b.ball(0, .4, 0, .42, .24, .4, c, { sq: .7, dents: 4 }); b.ball(0, .76, 0, .25, .34, .24, c); b.ball(0, 1.04, 0, .34, .1, .32, DEEP); K.hoop(b, 0, .4, 0, .43, .41, .045, CREAM); b.ball(0, 1.46, 0, .37, .36, .34, c, { dents: 4 }); b.ball(0, 1.84, 0, .15, .08, .15, STEEL);
      b.roll([[0, 1.9, 0], [.26, 1.95, .02], [.5, 1.92, .04]], .05, STEEL); b.ball(.52, 2.06, .04, .1, .15, .1, INK); K.legs(b, .2, .26, .07, INK, INK);
      b.ball(.01, 1.37, .37, .1, .09, .09, '#f59a86'); b.roll([[-.12, 1.21, .32], [0, 1.25, .35], [.12, 1.2, .32]], .03, INK, { rough: 0 }); [[-.5, .05, .4], [.5, .04, .5], [-.16, .04, .66], [.24, .05, .7]].forEach(function (p) { b.ball(p[0], p[1], p[2], .055, .05, .055, '#39302c'); });
    },
    knock: { say: 'Ah... ah... AH-CHOO!', d: 1.8, hit: .72, fly: [1.4, -8],
      me: function (u, q, s) { q.face += 12.57 * from(u, .05, .45); q.fl = q.fr = u > .05 && u < .45 ? 1.4 : 0; q.x += s * .5 * from(u, 0, .4) * (1 - from(u, .8, 1)); q.rx = u > .1 && u < .45 ? .2 : 0; if (u > .7 && u < 1) { q.sy = .8; q.ep = 1.2; } },
      him: function (u, q, s) { if (u > .4 && u < .72) { var n = u < .5 ? .4 : u < .6 ? .7 : 1; q.rx = -.3 * n; q.sy = 1 + .28 * n; q.ep = 1 + .25 * n; q.fl = q.fr = n; } else if (u >= .72) { q.badge = 0; q.sy = .62; q.rx = .35; q.x += s * .55 * out(from(u, .72, 1)); q.fl = q.fr = -.9; } } } });

  K.add('dishes', { name: 'Dishwasher', team: 'kitchen', str: 2, badge: 2.2, eyes: [[-.27, 1.5, .47, .2], [.26, 1.46, .47, .16]], arms: [.76, .98, 0], arm: K.arm(STEEL, .06, .38, CREAM, .12),
    body: function (b, c) {   // the open door is the jaw, the plates are the teeth
      b.ball(0, 1.42, 0, .72, .34, .46, c, { sq: .3, dents: 5 }); b.ball(0, .78, -.14, .7, .56, .32, DEEP, { sq: .3 }); [-1, 1].forEach(function (s) { b.ball(s * .63, .76, .06, .11, .56, .42, c, { sq: .35 }); b.ball(s * .4, .08, .12, .17, .1, .22, INK, { rough: .02 }); });
      b.ball(0, .24, .5, .7, .1, .44, c, { sq: .35, rot: [.2, 0, 0] }); b.ball(0, .35, .5, .56, .05, .34, '#c93a4c', { sq: .5, rot: [.2, 0, 0] }); b.ball(0, 1.68, .42, .4, .05, .05, CREAM, { sq: .5 }); [-.5, .5].forEach(function (x) { b.ball(x, 1.68, .44, .06, .06, .05, GOLD, { rough: 0 }); });
    },
    extra: function (b) { [-.39, -.13, .13, .39].forEach(function (x, i) { b.ball(x, .62, .4 + (i % 2) * .05, .155, .27, .055, '#fffaf0', { rough: .015 }); b.ball(x, .62, .45 + (i % 2) * .05, .08, .15, .035, i % 2 ? '#8fb7e8' : '#f5b8a8', { rough: .01 }); }); },
    knock: { say: 'Plates out! Mind your nose.', d: 1.3, hit: .58, fly: [1.7, 6],
      me: function (u, q, s) { if (u < .5) { q.rz = .08 * jerk(u, 26); q.y += .06 * (Math.round(u * 26) % 2); q.sy = 1 - .15 * u; } else { q.ex = u < 1 ? -9 : 0; q.sy = u < .75 ? 1.25 : 1; q.x -= s * .25 * (1 - from(u, .75, 1)); q.fl = q.fr = u < 1 ? 1.8 : 0; } },
      him: function (u, q, s) { if (u > .58) { q.badge = 0; var n = Math.floor(from(u, .58, .98) * 4); q.x += s * .16 * n; q.rz = s * (n % 2 ? .3 : -.12); q.sy = n % 2 ? .82 : 1.08; q.ep = 1.3; q.fl = q.fr = n % 2 ? 2 : .8; } } } });

  K.add('dumpling', { name: 'Dumpling', team: 'kitchen', str: 3, badge: 2.05, eyes: [[-.24, 1.02, .52, .14], [.22, 1.05, .52, .17]], arms: [.76, .56, .1], arm: K.arm(DARK, .08, .22, '#f4dcae', .13),
    body: function (b, c) {   // too much dumpling for its basket
      b.ball(0, .34, 0, .8, .26, .66, c, { sq: .5, dents: 5 }); K.hoop(b, 0, .55, 0, .76, .64, .075, DARK, 0, { n: 24 }); K.hoop(b, 0, .2, 0, .76, .64, .05, DARK, 0, { n: 24 }); b.ball(0, .9, 0, .68, .46, .58, '#f6e2b8', { dents: 4 });
      for (var i = 0; i < 7; i++) { var a = i * .8976 + .45; b.roll([[Math.cos(a) * .5, 1.12, Math.sin(a) * .42], [Math.cos(a + .25) * .3, 1.31, Math.sin(a + .25) * .26], [Math.cos(a + .6) * .06, 1.44, Math.sin(a + .6) * .05]], [.085, .06], '#ecd09a'); }
      b.ball(.02, 1.53, 0, .13, .12, .12, '#f6e2b8'); [-1, 1].forEach(function (s) { b.ball(s * .44, .86, .42, .11, .075, .06, '#f2917c'); b.ball(s * .36, .09, .3, .17, .1, .22, INK, { rough: .02 }); }); K.grin(b, 0, .82, .58, .1, .035);
    },
    knock: { say: 'Sat on. Shot out like wet soap.', d: 1.5, hit: .5, fly: [.8, 10],
      me: function (u, q, s) { var a = from(u, .15, .5), z = from(u, .85, 1); if (u < .15) q.sy = .7; q.x += s * 1.7 * a * (1 - z * .3); q.y += 1.5 * 4 * a * (1 - a) * .5 + (a === 1 ? .32 * (1 - from(u, .75, .85)) : 0); if (a === 1 && u < .9) { q.sy = .68; q.sx = 1.15; } if (a > 0 && a < 1) q.fl = q.fr = 2.4; },
      him: function (u, q, s) { if (u > .2) q.ep = 1.3; if (u > .5) { q.badge = 0; q.sy = .24; q.sx = 1.35; q.z += .6; q.fl = q.fr = 1.5; q.x += s * .5 * from(u, .5, .75); } if (u > .78) { q.x += s * .7 * from(u, .78, 1); q.sx = 1.5; q.sz = .7; } } } });

  K.add('pin', { name: 'Rolling Pin', team: 'kitchen', str: 4, badge: 1.9, eyes: [[-.22, .98, .36, .2], [.2, 1.02, .36, .16]], arms: [1.06, .84, .02],
    arm: function (a, s) { a.roll([[-s * .3, 0, 0], [0, 0, 0], [s * .16, 0, 0]], [.1, .13], WOOD, { m: 9 }); a.ball(s * .2, 0, 0, .13, .15, .15, WOOD); a.ball(-s * .02, 0, .06, .1, .17, .15, CREAM); },
    body: function (b, c) {   // a barrel on two legs, both handles are its muscles
      b.roll([[-.84, .84, 0], [0, .86, 0], [.84, .84, 0]], [.4, .4], c, { n: 14, m: 12, rough: .05 }); [-1, 1].forEach(function (s) { b.ball(s * .84, .84, 0, .06, .33, .33, DARK); }); K.legs(b, .32, .5, .1, DARK, INK);
      b.ball(-.62, 1.16, .1, .16, .1, .18, '#f8e8c4', { rough: .04 }); b.ball(-.6, .84, .33, .12, .22, .08, '#f8e8c4', { rough: .04 }); b.ball(.56, 1.2, .1, .16, .06, .14, '#f8e8c4'); K.grin(b, 0, .74, .41, .24, -.05, 1); b.roll([[-.42, 1.26, .3], [-.12, 1.16, .42]], .04, INK); b.roll([[.36, 1.24, .3], [.1, 1.17, .42]], .04, INK);
    },
    knock: { say: 'Rolled out. Add jam.', d: 1.5, hit: .45, fly: [1.1, 8],
      me: function (u, q, s) { var a = from(u, .2, .85); q.mid = a > 0 && a < 1 ? 1 : 0; q.rx = 18.85 * a; if (a === 1) q.rx = 0; q.face = a > 0 && a < 1 ? s * 1.57 : q.face; q.x += s * (u < .2 ? -.25 * u * 5 : -.25 + 2.7 * Math.sin(a * 1.9)); q.y += .25 * Math.sin(a * 3.1416); if (u < .2) q.sy = .8; },
      him: function (u, q) { if (u < .45) { q.ep = 1 + u * .8; return; } var a = from(u, .45, .7); q.badge = 0; q.sy = 1 - .86 * a; q.sx = 1 + .35 * a; q.sz = 1 + .1 * a; q.ep = 1.2; q.fl = q.fr = 1.5; } } });

  K.add('fork', { name: 'Fork Lancer', team: 'kitchen', str: 3, badge: 2.7, eyes: [[-.18, 1.36, .18, .18], [.2, 1.34, .18, .15]], arms: [.22, .9, .06],
    arm: function (a, s, c) { a.roll([[0, 0, 0], [s * .2, -.08, .08], [s * .26, -.14, .2]], .06, DARK); a.ball(s * .27, -.14, .22, .1, .1, .1, CREAM); if (s < 0) { a.ball(-.3, -.16, .32, .32, .34, .06, c, { dents: 2 }); K.hoop(a, -.3, -.16, .36, .27, .29, .035, CREAM, 1); a.ball(-.3, -.16, .4, .09, .09, .07, INK); } },
    body: function (b, c) {   // steel head, red handle, a pea left on the last charge
      K.lathe(b, 0, 0, [[.1, 1.14], [.2, 1.02], [.24, .8], [.25, .5], [.2, .28], [0, .2]], c); [.88, .5].forEach(function (y) { b.ball(0, y, .24, .06, .06, .04, GOLD, { rough: 0 }); });
      b.ball(0, 1.32, 0, .52, .28, .13, STEEL, { sq: .6, dents: 3 }); b.roll([[-.46, 1.5, 0], [0, 1.54, 0], [.46, 1.5, 0]], .1, STEEL); [-.45, -.15, .15, .45].forEach(function (x) { b.roll([[x, 1.42, 0], [x, 1.9, .02], [x * .97, 2.36, .07]], [.085, .05], '#c3ccd8'); });
      b.ball(.44, 2.36, .07, .13, .13, .13, '#8fae2e'); K.legs(b, .15, .32, .07, DARK, INK); K.grin(b, .02, 1.14, .15, .15, -.04, 1);
    },
    knock: { say: 'Charge! Straight in the behind.', d: 1.3, hit: .6, fly: [2.2, 4],
      me: function (u, q, s) { if (u < .3) { q.rz = s * .4 * out(u / .3); q.x -= s * .4 * out(u / .3); } else { var a = from(u, .3, .6), z = from(u, .85, 1); q.rz = -s * (1.15 * a * (1 - z)); q.x += s * (-.4 + .95 * a); q.y += .12 * Math.abs(Math.sin(u * 30)) * (1 - a) + .3 * a * (1 - z); } },
      him: function (u, q, s) { if (u < .3) return; q.face = s * 1.2; if (u > .6) { var a = from(u, .6, 1); q.badge = 0; q.y += 1.5 * out(a); q.sy = 1.35; q.fl = q.fr = 2.9; q.ep = 1.5; q.face = 0; } } } });

  K.add('pan', { name: 'Iron Pan', team: 'kitchen', str: 5, badge: 2.55, eyes: [[-.26, 1.06, .2, .18], [.2, 1.12, .2, .22]], arms: [.74, .72, .05], arm: K.arm(DARK, .08, .34, CREAM, .14),
    body: function (b, c) {   // the fried egg is the face
      b.ball(0, .92, -.04, .8, .76, .15, c, { d: 8, dents: 3 }); b.ball(0, .92, .07, .66, .62, .08, '#39302c', { dents: 0 }); K.hoop(b, 0, .92, .08, .72, .68, .075, c, 1, { n: 28 });
      b.roll([[.44, 1.5, -.04], [.66, 1.84, -.04], [.86, 2.2, -.04]], [.12, .15], INK, { m: 9 }); b.ball(.84, 2.17, .08, .05, .06, .06, CREAM, { rough: 0 });
      b.ball(0, .94, .14, .48, .36, .05, '#fffaf0', { rough: .08, dents: 0 }); b.ball(-.32, .74, .14, .2, .17, .05, '#fffaf0'); b.ball(.34, .76, .14, .18, .2, .05, '#fffaf0'); b.ball(-.02, .84, .2, .17, .16, .12, '#ffb81f'); K.grin(b, 0, .62, .2, .17, -.04, 1); K.legs(b, .3, .26, .1, INK, INK);
    },
    knock: { say: 'BONNNNG!', d: 1.4, hit: .45, fly: [1.9, -7],
      me: function (u, q, s) { if (u < .35) { q.rz = s * .7 * out(u / .35); q.x -= s * .2; } else { var a = from(u, .35, .45), z = from(u, .8, 1); q.rz = s * (.7 - 1.5 * a) * (1 - z); q.x += s * (-.2 + .8 * a); q.rx = u < .8 ? .06 * jerk(u, 40) : 0; } },
      him: function (u, q, s) { if (u > .45) { var w = 1 - from(u, .45, 1) * .5, j = jerk(u * .999, 34); q.badge = 0; q.sx = 1 + .3 * j * w; q.sy = 1 - .2 * j * w; q.x += s * .2 + .06 * j; q.ep = 1.4; q.fl = q.fr = 1.5 + j; } } } });

  K.add('souffle', { name: 'Souffle', team: 'kitchen', str: 5, badge: 2.5, eyes: [[-.21, 1.16, .5, .2], [.2, 1.2, .5, .17]], arms: [.52, .56, .1], arm: K.arm(DARK, .065, .26, CREAM, .1),
    body: function (b, c) {   // holds its breath: a huge soft top on a small dish
      K.lathe(b, 0, 0, [[.54, .76], [.53, .6], [.5, .4], [.45, .2], [0, .16]], c, [13, .07]); K.hoop(b, 0, .76, 0, .54, .54, .065, CREAM, 0, { n: 22 });
      b.ball(0, 1.12, 0, .62, .42, .56, '#f3c263', { dents: 6 }); b.ball(.06, 1.52, -.02, .56, .3, .5, ['#e09a3c', '#c97a26'], { dents: 6, rot: [0, 0, -.14] }); b.ball(.16, 1.78, 0, .3, .16, .27, '#b9691e'); b.ball(0, .97, .55, .055, .045, .04, INK, { rough: 0 }); [-1, 1].forEach(function (s) { b.ball(s * .43, 1.0, .37, .1, .07, .06, '#f08a6a'); b.roll([[s * .3, 1.44, .5], [s * .12, 1.5, .52]], .03, '#7a3f12'); }); K.legs(b, .2, .2, .08, INK, INK);
    },
    knock: { say: 'It rises! Nobody breathe... oh.', d: 1.9, hit: .7, fly: [1.2, 4],
      me: function (u, q, s) { var a = from(u, .1, .7); if (u < .8) { q.sx = 1 + .75 * a; q.sy = 1 + .5 * a; q.ep = 1 + .2 * a; q.x += s * .25 * a; } else if (u < 1) { q.sy = .36; q.sx = 1.05; q.ep = .9; q.fl = q.fr = -.3; } },
      him: function (u, q, s) { var a = from(u, .3, .7); q.ep = 1 + .3 * a; q.x += s * .72 * a; q.sx = 1 - .3 * a; q.rz = -s * .1 * a; if (u > .7) { q.badge = 0; q.rz = -s * .45 * from(u, .7, .95); q.fl = q.fr = 1.6 + Math.sin(u * 60); } } } });

  K.add('bell', { name: 'Dinner Bell', team: 'kitchen', str: 4, badge: 2.55, eyes: [[-.2, 1.14, .4, .16], [.2, 1.1, .42, .21]], arms: [.48, .9, .05], arm: K.arm(DARK, .065, .36, CREAM, .11),
    body: function (b, c) {   // flared bell, the clapper swings between its feet
      K.lathe(b, 0, 0, [[0, 1.6], [.2, 1.57], [.36, 1.46], [.43, 1.25], [.46, 1], [.52, .78], [.66, .54], [.8, .4], [.7, .36], [0, .5]], c); K.hoop(b, 0, .4, 0, .8, .78, .075, GOLD, 0, { n: 26 });
      b.ball(0, 1.6, 0, .16, .08, .16, GOLD); b.roll([[0, 1.62, 0], [.03, 1.84, 0], [0, 2.1, 0]], [.09, .13], INK, { m: 9 }); K.grin(b, 0, .84, .53, .19, .06, 1); K.legs(b, .4, .34, .085, INK, INK, .1);
    },
    extra: function (b) { b.roll([[0, .4, .1], [0, .26, .14]], .05, INK); b.ball(0, .2, .16, .16, .16, .16, GOLD); }, extraAt: [0, .3, .1],
    knock: { say: 'DING! Dinner? The holder runs.', d: 1.7, hit: .3, fly: [.6, -2],
      me: function (u, q) { if (u < .7) { q.rz = .42 * Math.sin(u * 40); q.fl = q.fr = 2.6; q.ex = .06 * Math.abs(Math.sin(u * 40)); } else if (u < 1) { q.sy = .92; q.fl = 2; } },
      him: function (u, q, s) { if (u < .3) { q.ep = 1 + u; } else if (u < .55) { q.badge = 0; q.y += .4 * Math.abs(Math.sin(u * 25)); q.fl = q.fr = 2.6; q.ep = 1.35; } else { var a = from(u, .55, .85); q.badge = 0; q.face = s * 1.4; q.rx = u < .85 ? .3 : 0; q.x += s * 1.35 * a; q.y += .1 * Math.abs(Math.sin(u * 45)); q.fl = 1 + Math.sin(u * 50); q.fr = 1 - Math.sin(u * 50); if (u > .85) { q.face = 0; q.ep = 1.5; q.sy = 1.12; q.y += .1; } } } } });   // runs on over the edge, stops in the air, looks at us

  K.add('stew', { name: 'Stew Pot', team: 'kitchen', str: 7, badge: 2.65, eyes: [[-.3, 1.3, .46, .23], [.24, 1.33, .46, .18]], arms: [.92, .84, .05], arm: K.arm(DARK, .11, .44, INK, .16),
    body: function (b, c) {   // looks out from under its own lid
      b.ball(0, .66, 0, .92, .54, .7, c, { sq: .5, dents: 7 }); b.ball(0, 1.2, -.08, .74, .24, .52, '#3a1a14', { dents: 0 }); K.hoop(b, 0, 1.1, 0, .84, .66, .085, DARK, 0, { n: 28 }); [-1, 1].forEach(function (s) { b.roll([[s * .84, 1.0, 0], [s * 1.1, 1.02, .04], [s * 1.1, .8, .04], [s * .86, .76, 0]], .07, INK); });
      b.ball(.04, 1.62, -.06, .86, .17, .66, c, { rot: [-.12, 0, .09], dents: 4 }); K.hoop(b, .04, 1.57, -.04, .82, .64, .05, CREAM, 0, { n: 28 }); b.ball(.02, 1.84, -.06, .13, .11, .13, INK);
      b.roll([[-.54, 1.14, .3], [-.86, 1.42, .32], [-1.04, 1.66, .3]], [.11, .05], '#f08a24'); b.roll([[-1.03, 1.64, .3], [-1.16, 1.84, .3]], .04, '#7f9a2c'); b.roll([[.6, 1.14, .34], [.84, 1.36, .4], [.98, 1.56, .4]], .06, CREAM); [-1, 1].forEach(function (s) { b.ball(1.02 + s * .06, 1.62 - s * .04, .4, .08, .08, .07, CREAM); });
      K.grin(b, -.02, .72, .71, .3, .07, 1); [-1, 1].forEach(function (s) { b.ball(s * .46, .1, .16, .22, .12, .28, INK, { rough: .02 }); });
    },
    knock: { say: 'Swallowed. Too salty. Spat out.', d: 2, hit: .3, fly: [2, 11],
      me: function (u, q, s) { var a = from(u, .1, .3), z = from(u, .8, 1); q.x += s * 1.35 * a * (1 - z * .3); q.y += .8 * 4 * a * (1 - a) * .6; if (u > .1 && u < .3) { q.sy = 1.3; q.fl = q.fr = 2.4; } else if (u >= .3 && u < .75) { q.sx = 1.16 + .06 * jerk(u, 20); q.sy = .92; q.ep = u > .6 ? 1.4 : .9; } else if (u >= .75 && u < 1) { q.sy = 1.3; q.rz = -s * .3; q.ep = 1.2; } },
      him: function (u, q, s) { if (u < .3) q.ep = 1 + u; else { q.badge = 0; q.on = u < .77 ? 0 : 1; q.y += 1.3; q.x += s * (.2 + .5 * from(u, .77, 1)); q.sx = .7; q.fl = q.fr = 2.4; q.ep = 1.4; q.rz = -s * 1.2 * from(u, .77, 1); } } } });
})(RC, RCF);
