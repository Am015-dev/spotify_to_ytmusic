/* Rumpus Cup look, part 5: ten knocks (RC.KNOCKS), one joke each, and the joke is in the thing itself. A knock gets k = {a attacker, b who is knocked, v +1 or -1: the
   way it flies, t start, hold [x,y,z] where b stands, m the timeline tools of stage.js} and returns {hit: the moment, land: in the water, say, at: other place to land}. */
RC.KNOCKS = (function (RC) { 'use strict';
  var out = function (u) { return 1 - Math.pow(1 - u, 3); }, mix = function (a, b, u) { return a + (b - a) * u; }, buzz = function (u, n) { return Math.round(u * n) % 2 ? 1 : -1; };
  function edge(k, dx, d, o) { var p = [k.hold[0] - k.v * dx, .24, k.dz || .2]; k.m.hop(k.a, k.t, d || .7, k.m.pos[k.a], p, o && o.n || 1, o && o.h || 1.2, { face: o && o.face != null ? o.face : k.v * .85, badge: 0 }); k.m.pos[k.a] = p; return k.t + (d || .7); }
  function fly(k, t, d, from, h, spin, o) { k.m.fly(k.b, t, d, from, k.m.wet(k.v), h, spin, o); return t + d; }
  return {
    toaster: function (k) {   // two slices, right in the face
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.74), F = m.faceOf(k.b), A = m.pos[k.a];
      m.seg(k.a, g, .75, function (u, q) { q.sy = 1 - .34 * out(u); q.rz = u < 1 ? .05 * buzz(u, 9) * (.4 + u) : 0; q.ex = -.42 * Math.min(1, u * 2); q.fl = q.fr = -.5; }); m.seg(k.a, g + .75, .5, function (u, q) { q.sy = u < .5 ? 1.32 : 1; q.ex = -9; q.fl = q.fr = u < 1 ? 2.6 : 0; q.rz = 0; });
      m.seg(k.b, g + .1, .6, function (u, q) { q.ep = 1 + .3 * u; q.rx = -.12 * u; }); m.sound(g + .75, 'pop');
      m.seg('p:toast', g + .75, .15, function (u, q) { q.on = 1; q.x = mix(A[0], B[0] + v * .1, u); q.y = 1.6 + .5 * Math.sin(u * 3); q.z = .3; q.face = .9 * u; q.rz = u * 2; });
      m.seg('p:toast', g + .9, 0, function (u, q) { q.to = k.b; q.o = F; q.face = 0; q.rz = .2; });
      m.seg(k.b, g + .9, .45, function (u, q) { q.sz = .3; q.sy = 1.12; q.x = B[0] + v * .35; q.badge = 0; q.rx = -.1; q.fl = q.fr = 1.6; q.ep = 1.35; }); m.sound(g + .9, 'pat');
      var land = fly(k, g + 1.35, .85, [B[0] + v * .35, .3, B[2]], 1.7, function (u, q) { q.rz = -v * u * 5.2; }, { sz: .45 }); m.drift('p:toast', land); return { hit: g + .9, land: land, say: 'Toast to the face!' };
    },
    teapot: function (k) {   // pours itself out; the other one dances in hot tea and slips
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.8, .7, { face: 0 }), A = m.pos[k.a];
      m.seg(k.a, k.t, 0, function (u, q) { q.sx = v; }); m.seg(k.a, g, .4, function (u, q) { q.rz = -v * .4 * out(u); q.sy = 1 + .18 * out(u); q.y = .24 + .12 * u; q.fl = q.fr = .8; }); m.sound(g + .35, 'squash');
      m.seg('p:tea', g + .35, .1, function (u, q) { q.on = 1; q.x = A[0] + v * 1.46; q.y = 1.2; q.z = A[2] + .08; q.sx = v * u; q.sy = 1.12 * u; }); m.seg('p:tea', g + .45, 1.15, function (u, q, t) { q.sx = v * (1 + .12 * Math.sin(t * 40)); q.on = u < 1 ? 1 : 0; });
      m.seg('p:puddle', g + .5, 1, function (u, q) { q.on = 1; q.x = B[0] + v * .1; q.y = .3; q.z = B[2] + .15; q.sx = q.sz = .3 + .75 * out(u); }); m.off('p:puddle', g + 3.6);
      [0, 1, 2, 3].forEach(function (i) { m.seg(k.b, g + .55 + i * .25, .25, function (u, q) { q.badge = 0; q.y = .24 + .5 * 4 * u * (1 - u); q.rz = (i % 2 ? .22 : -.22); q.fl = i % 2 ? 2.8 : 1.2; q.fr = i % 2 ? 1.2 : 2.8; q.ep = 1.4; q.sy = u > .1 && u < .9 ? 1.15 : .8; }); m.sound(g + .55 + i * .25, 'pat'); });
      m.seg(k.b, g + 1.55, .45, function (u, q) { q.y = .24 + .3 * Math.sin(u * 3); q.x = B[0] + v * .8 * u; q.rz = v * 1.45 * out(u); q.sy = 1; q.fl = q.fr = 2.6; q.ep = 1.5; }); m.seg(k.a, g + 1.7, .3, function (u, q) { q.rz = -v * .4 * (1 - u); q.sy = 1; q.y = .24; q.fl = q.fr = 0; });
      var land = fly(k, g + 2, .7, [B[0] + v * .8, .3, B[2]], .9, function (u, q) { q.rz = v * (1.45 + u * 2.4); }); return { hit: g + .95, land: land, say: 'Hot tea. Hot feet!' };
    },
    auntie: function (k) {   // makes herself small and says boo
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.74, .9, { h: .5, face: v * .8 }), A = m.pos[k.a];
      m.seg(k.b, k.t, 0, function (u, q) { q.face = v * .7; });   // looks the wrong way
      m.seg(k.a, g, .8, function (u, q) { q.sy = 1 - .42 * out(u); q.x = A[0] + v * .2 * u; q.rz = u < 1 ? .03 * buzz(u, 10) : 0; q.fl = q.fr = .4; q.es = .5; });
      m.seg(k.a, g + .8, .85, function (u, q) { var on = u < .85; q.sy = on ? 1.42 : 1; q.sx = on ? 1.12 : 1; q.fl = q.fr = u < 1 ? 2.9 : 0; q.es = on ? 3 : 1; q.ep = on ? 1.35 : 1; q.rx = on ? .14 : 0; q.rz = 0; }); m.sound(g + .8, 'boo');
      m.seg(k.b, g + .85, .6, function (u, q) { q.badge = 0; q.y = B[1] + 4.8 * u * (1 - u); q.sy = u < 1 ? 1.5 : .2; q.sx = u < 1 ? .85 : 1.45; q.face = v * .3; q.fl = q.fr = 2.9; q.ep = 1.5; q.ex = u < 1 ? .55 : 0; }); m.sound(g + 1.45, 'squash'); m.seg(k.b, g + 1.45, .4, function (u, q) { q.sy = .2; q.sx = 1.45; q.y = B[1]; q.ex = 0; });
      var land = fly(k, g + 1.85, .8, B, 1.6, function (u, q) { q.rz = -v * u * 6.6; q.sy = mix(.3, .9, u); q.sx = mix(1.4, 1, u); }); return { hit: g + .8, land: land, say: 'Boo!' };
    },
    bucket: function (k) {   // lights out: walks on, over the edge, and stands on air
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.7), A = m.pos[k.a], h = m.headOf(k.b), w = m.wet(v), end = [w[0], .24, w[2]], s = 1.5;
      m.seg(k.a, g, .3, function (u, q) { q.ex = .55 * out(u); q.fl = q.fr = 2.8; }); m.seg(k.a, g + .3, .1, function (u, q) { q.ex = -9; q.fl = q.fr = 1; });
      m.seg('p:bucket', g + .3, .4, function (u, q) { q.on = 1; q.k = mix(1, s, u); q.x = mix(A[0], B[0], u); q.z = mix(A[2], B[2], u); q.y = mix(1.8, .24 + h, u) + 3 * u * (1 - u); q.rz = -v * u * 6.283; }); m.seg('p:bucket', g + .7, 0, function (u, q) { q.to = k.b; q.o = [0, h, .04]; q.rz = 0; q.k = s; }); m.sound(g + .7, 'pat');
      m.seg(k.b, g + .7, .45, function (u, q) { q.badge = 0; q.sy = u < .4 ? .72 : 1; q.rz = u < 1 ? .1 * buzz(u, 6) : 0; q.fl = q.fr = 1.5; q.ez = -.5; }); var P = function (u) { return [mix(B[0], end[0], u), .24, mix(B[2], end[2], u)]; };
      for (var i = 0; i < 4; i++) { m.hop(k.b, g + 1.2 + i * .28, .28, P(i / 4), P((i + 1) / 4), 1, .22, { face: v * 1.1, fl: 1.6, fr: 1.6 }); m.sound(g + 1.2 + i * .28, 'pat'); }
      m.seg(k.b, g + 2.32, .55, function (u, q) { q.face = v * .2; q.fl = q.fr = u < .5 ? 0 : 2.8; q.sy = u < .5 ? 1 : 1.12; q.rz = 0; });   // on air. notices
      m.seg(k.b, g + 2.87, .25, function (u, q) { q.y = mix(.24, -1.5, u * u); q.sy = 1.3; if (u >= 1) q.on = 0; }); m.drift('p:bucket', g + 3.12); m.seg(k.a, g + 3.3, .3, function (u, q) { q.ex = 1.2 * (1 - out(u)); }); return { hit: g + .7, land: g + 3.12, say: 'Who turned out the lights?' };
    },
    crab: function (k) {   // comes sideways, pinches: straight up, hangs in the air for a moment, down
      var m = k.m, v = k.v, B = k.hold, w = m.wet(v), g; m.seg(k.a, k.t, 0, function (u, q) { q.sx = v; }); g = edge(k, 1.45, 1.1, { n: 5, h: .12, face: 0 }); var A = m.pos[k.a];
      m.seg(k.a, g, .25, function (u, q) { q.rz = v * .12 * u; q.fr = .7 * u; q.fl = 0; }); m.seg(k.a, g + .25, .5, function (u, q) { q.x = A[0] + v * .22; q.rz = -v * .16; q.fr = -.35; q.ep = .8; }); m.sound(g + .25, 'pop');
      m.seg(k.b, g + .25, .5, function (u, q) { q.badge = 0; q.sy = 1.32; q.sx = .9; q.ep = 1.7; q.fl = q.fr = 2.9; q.rz = v * .1; q.y = .3; q.ex = .3; });
      var top = m.tall ? 3.3 : 2; m.seg(k.b, g + .75, .3, function (u, q) { q.y = .3 + top * out(u); q.sy = u < 1 ? 1.45 : 1; q.sx = .85; q.rz = 0; }); m.seg(k.b, g + 1.05, .6, function (u, q, t) { q.x = mix(B[0], w[0], u); q.z = mix(B[2], w[2], u); q.fl = 2 + Math.sin(t * 30); q.fr = 2 - Math.sin(t * 30); }); m.sound(g + .75, 'boing'); m.seg(k.a, g + .8, .3, function (u, q) { q.rz = 0; q.x = A[0]; q.fr = 1.4; q.fl = 1; q.ep = 1.1; });
      m.seg(k.b, g + 1.65, .4, function (u, q) { q.on = u < 1; q.x = w[0]; q.z = w[2]; q.y = mix(.3 + top, -.6, u * u); q.mid = 1; q.rz = 3.14; q.sy = 1.25; q.sx = 1; q.ex = 0; q.ep = 1.4; }); return { hit: g + .25, land: g + 2.05, say: 'Pinched! Up it goes.' };
    },
    cod: function (k) {   // one big wet fishy kiss; the other goes stiff as a board
      var m = k.m, v = k.v, B = k.hold, F = m.faceOf(k.b), g = edge(k, 1.3, .7, { face: v * .6, h: .6 }), A = m.pos[k.a];
      m.seg(k.b, g - .2, .6, function (u, q) { q.rz = -v * .24 * u; q.ep = 1 + .45 * u; q.badge = 0; q.fl = q.fr = .9 * u; });
      m.seg(k.a, g, .5, function (u, q) { q.rz = -v * .2 * out(u); q.x = A[0] + v * .2 * u; q.sy = 1 + .1 * u; q.ep = 1 - .3 * u; }); m.seg(k.a, g + .5, .6, function (u, q) { q.x = A[0] + v * .48; q.rz = -v * .27; q.fl = q.fr = 1.6; q.ep = .5; q.sy = 1.04 + .05 * buzz(u, 6); }); m.seg(k.b, g + .5, .6, function (u, q) { q.sx = .86; q.ep = 1.35; q.fl = q.fr = 2.7; }); m.sound(g + .5, 'squash');
      m.seg(k.a, g + 1.1, .3, function (u, q) { q.x = mix(A[0] + v * .48, A[0], u); q.rz = v * .1; q.ep = 1; q.fl = q.fr = 0; q.sy = 1; }); m.sound(g + 1.1, 'pop'); m.seg('p:lips', g + 1.1, 0, function (u, q) { q.on = 1; q.to = k.b; q.o = F; q.rz = .25; q.k = 1.25; });
      m.seg(k.b, g + 1.1, .75, function (u, q) { q.sx = 1; q.sy = 1.1; q.fl = q.fr = .05; q.ep = .62; q.face = -v * .15; q.rz = .035 * buzz(u, 9); }); m.seg(k.b, g + 1.85, .45, function (u, q) { q.rz = -v * 1.5 * u * u; q.x = B[0] + v * .25 * u; q.fl = q.fr = .05; });
      var from = [B[0] + v * .9, -.25, B[2]]; m.sound(g + 2.3, 'pat'); var land = fly(k, g + 2.3, .55, from, .5, function (u, q) { q.rz = -v * 1.5; }, { fl: .05, fr: .05, ep: .62 }); m.off('p:lips', land + 2.6); return { hit: g + 1.1, land: land, say: 'A big wet fishy kiss.' };
    },
    major: function (k) {   // the moon jump
      var m = k.m, v = k.v, B = k.hold, A = m.pos[k.a], g = k.t, top = m.tall ? 2.7 : 2.5, H = [B[0], .24, B[2]];
      m.seg(k.a, g, .35, function (u, q) { q.sy = 1 - .4 * u; q.fl = q.fr = -.6; q.badge = 0; }); m.seg(k.a, g + .35, .8, function (u, q) { var e = out(u); q.x = mix(A[0], H[0], e); q.z = mix(A[2], H[2], e); q.y = mix(A[1], top, e); q.sy = 1.1; q.fl = q.fr = 1.5; q.face = -v * .1; }); m.sound(g + .35, 'boing');
      m.seg(k.a, g + 1.15, .55, function (u, q) { q.y = top + .06 * Math.sin(u * 12); q.fl = 1.6 + Math.sin(u * 25); q.fr = 1.6 - Math.sin(u * 25); q.ep = 1.25; q.sy = 1; });   // hangs, notices
      m.seg(k.b, g + .6, 1, function (u, q) { q.rx = -.1; q.ep = 1 + .3 * u; q.sy = 1 - .08 * u; }); m.seg(k.a, g + 1.7, .17, function (u, q) { q.y = mix(top, .42, u * u); q.fl = q.fr = 2.8; }); m.sound(g + 1.87, 'squash');
      m.seg(k.a, g + 1.87, .3, function (u, q) { q.y = .4; q.sy = u < 1 ? .72 : 1; q.ep = 1; q.fl = q.fr = u < 1 ? 1.4 : 0; }); m.seg(k.b, g + 1.84, .45, function (u, q) { q.badge = 0; q.sy = .16; q.sx = 1.15; q.rx = 0; q.ep = 1.2; q.es = 1; q.fl = q.fr = 1.5; });
      var land = fly(k, g + 2.3, .85, B, 1.1, function (u, q) { q.face = v * u * 12; q.rz = -v * .35; q.sy = .16; q.sx = 1.15; }); m.seg(k.a, g + 2.35, .3, function (u, q) { q.y = mix(.4, .24, u); }); m.pos[k.a] = H; return { hit: g + 1.84, land: land, say: 'Splat. Flat as a bedsheet.' };
    },
    intern: function (k) {   // plunger on the nose, pull, plop
      var m = k.m, v = k.v, B = k.hold, F = m.faceOf(k.b), g = edge(k, 1.75, .7), A = m.pos[k.a], y = .24 + F[1];
      m.seg(k.a, g, .25, function (u, q) { q.rz = v * .2 * u; q.fr = q.fl = 1.4; }); m.seg(k.a, g + .25, .1, function (u, q) { q.ex = -9; q.rz = -v * .2; });
      m.seg('p:plunger', g + .25, .12, function (u, q) { q.on = 1; q.x = mix(A[0] + v * .8, B[0] - v * .42, u); q.y = mix(.9, y, u); q.z = B[2] + .42; q.sx = v; q.rz = 0; }); m.sound(g + .37, 'pat');
      m.seg(k.b, g + .37, .3, function (u, q) { q.badge = 0; q.sx = .8; q.ep = 1.5; q.rz = -v * .1; q.fl = q.fr = 1.8; });
      m.seg(k.a, g + .6, 1, function (u, q) { q.x = A[0] - v * .12 * u + .03 * buzz(u, 12); q.rz = v * .42 * u; q.fl = q.fr = 1.5; q.ep = .8; }); m.seg('p:plunger', g + .6, 1, function (u, q) { q.x = B[0] - v * (.42 + .22 * u); q.sx = v * (1 + .22 * u); q.y = y + .02 * buzz(u, 12); });
      m.seg(k.b, g + .6, 1, function (u, q) { q.sx = 1 + .55 * u; q.sy = 1 - .16 * u; q.x = B[0] - v * .12 * u; q.rz = v * .2 * u; q.ep = 1.6; q.fl = q.fr = 2.4 + .3 * buzz(u, 12); }); m.sound(g + .7, 'squash'); m.sound(g + 1.6, 'pop');
      m.seg(k.a, g + 1.6, .3, function (u, q) { q.rz = v * (.42 + .95 * out(u)); q.y = .24 + .25 * Math.sin(u * 3.1); q.ep = 1.3; q.fl = q.fr = 2.6; }); m.seg(k.a, g + 2.35, .3, function (u, q) { q.rz = v * 1.37 * (1 - u); q.fl = q.fr = 0; q.ep = 1; });
      m.seg('p:plunger', g + 1.6, 0, function (u, q) { q.to = k.b; q.o = [F[0], F[1], F[2] + .08]; q.sx = 1; q.face = 1.57; q.rz = 0; q.y = 0; });
      var land = fly(k, g + 1.6, .85, [B[0], .3, B[2]], 1.3, function (u, q) { q.rz = -v * u * 6.3; q.face = 0; }, { sx: 1, sy: 1 }); m.drift('p:plunger', land); m.seg(k.a, land + .4, .3, function (u, q) { q.ex = 0; }); return { hit: g + 1.6, land: land, say: 'Plunger. Pull. Plop!' };
    },
    sheep: function (k) {   // shivers, and all the wool grows back at once
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.5, .7, { face: v * .3, h: .8 }), A = m.pos[k.a];
      m.seg(k.a, g, .65, function (u, q) { q.sy = 1 - .2 * u; q.rz = .07 * buzz(u, 9); q.ep = 1 - .4 * u; q.es = 1 - .1 * u; }); m.sound(g + .65, 'boing');
      m.seg(k.a, g + .65, .17, function (u, q) { q.rz = 0; q.sy = 1.06; q.es = 1.4 + 1.7 * u; q.ep = 1.35; q.ez = .75; }); m.seg(k.a, g + .82, 1.1, function (u, q) { q.es = 3.1 + .1 * Math.sin(u * 20); });
      m.seg(k.b, g + .68, .2, function (u, q) { q.badge = 0; q.x = B[0] + v * .85 * u; q.sx = 1 - .5 * u; q.sy = 1 + .22 * u; q.ep = 1.5; q.fl = q.fr = 2.7; q.rz = -v * .16; }); m.seg(k.b, g + .88, .75, function (u, q) { q.x = B[0] + v * .85; q.fl = 2.7 + .4 * buzz(u, 9); q.fr = 2.7 - .4 * buzz(u, 9); q.rz = -v * (.16 + .1 * u); }); m.sound(g + .72, 'squash'); m.sound(g + 1.63, 'pop');
      var land = fly(k, g + 1.63, .65, [B[0] + v * .85, .3, B[2]], .8, function (u, q) { q.rz = -v * (.3 + u * 3.6); q.sx = .6 + .4 * u; q.sy = 1.15; }); m.seg(k.a, g + 2.2, .4, function (u, q) { q.es = mix(3.1, 1, u); q.sy = 1; q.ez = .75 * (1 - u); q.ep = 1; }); return { hit: g + .7, land: land, say: 'The wool grew back. All of it.' };
    },
    pig: function (k) {   // throws the ring over the other one: far too tight. Like a cork
      var m = k.m, v = k.v, B = k.hold, g = edge(k, 1.7), A = m.pos[k.a], mid = m.waistOf(k.b);
      m.seg(k.a, g, .3, function (u, q) { q.ex = .9 * u; q.fl = q.fr = 2.9; }); m.seg(k.a, g + .3, .1, function (u, q) { q.ex = -9; q.fl = q.fr = 1.8; });
      m.seg('p:ring', g + .3, .4, function (u, q) { q.on = 1; q.x = mix(A[0], B[0], u); q.z = mix(A[2], B[2], u); q.y = mix(1.7, 1.5, u) + 4 * .7 * u * (1 - u); q.rx = .5 * (1 - u); }); m.seg('p:ring', g + .7, .2, function (u, q) { q.rx = 0; q.y = mix(1.6, .24 + mid, u); }); m.sound(g + .9, 'pat');
      m.seg(k.b, g + .7, .2, function (u, q) { q.badge = 0; q.ep = 1.2; q.fl = q.fr = 2.9; }); m.seg('p:ring', g + .9, .85, function (u, q) { q.k = .95 - .2 * out(u); q.rz = .06 * buzz(u, 10); q.y = .24 + mid; }); m.sound(g + 1, 'squash');
      m.seg(k.b, g + .9, .85, function (u, q) { q.sx = 1 - .42 * out(u); q.sy = 1 + .5 * out(u); q.ep = 1.2 + .6 * u; q.fl = q.fr = 2.9; q.rz = .05 * buzz(u, 10); q.ex = .25 * u; }); m.sound(g + 1.75, 'pop');
      m.seg('p:ring', g + 1.75, .5, function (u, q) { q.k = 1; q.rz = 0; q.y = mix(.24 + mid, .42, u); q.face = u * 6; }); m.off('p:ring', g + 3.1);
      var land = fly(k, g + 1.75, 1.05, [B[0], .6, B[2]], 2.3, function (u, q) { q.rz = -v * u * 9; q.sx = .75 + .25 * u; q.sy = 1.25 - .25 * u; }, { ex: 0 }); m.seg(k.a, g + 3.1, .3, function (u, q) { q.ex = 1 - out(u); }); return { hit: g + .9, land: land, say: 'Too tight. Like a cork!' };
    }
  };
})(RC);

/* The knocks of the fig files, one form for all: { say, hit, d seconds (1.4), fly: [height, spin], me or a, him or it or b }. u runs 0 to 1, the blow lands at u = hit, at u = 1 the flight begins.
   me and him add to a pose that holds the figure's place already; a and b (weather, garden, driftwood) count from their own place. */
RC.ownKnock = function (kn) { 'use strict';
  var low = !!kn.a, me = kn.me || kn.a, him = kn.him || kn.it || kn.b, d = kn.d || 1.4, h = kn.fly || [1.6, 5];
  return function (k) {
    var m = k.m, v = k.v, B = k.hold, A = [B[0] - v * 1.74, .24, .2], g = k.t + .7, hit = g + d * kn.hit, end = g + d;
    function act(fn, P, u, q) { if (low) q.x = q.y = q.z = 0; fn(u, q, v); var under = q.y - (low ? 0 : P[1]) < -.05; if (low) { q.x += P[0]; q.y += P[1]; q.z += P[2]; }
      if (!q.mid && !under) q.y = Math.max(q.y, P[1] + q.k * (.6 * Math.abs(Math.sin(q.rz)) + 1.6 * q.sy * Math.max(0, -Math.cos(q.rz))));   // tilted: it lies on the raft, not in it
      if (fn === him) { if (u >= kn.hit) q.badge = 0; if (q.sy < .4) { q.sx = Math.min(q.sx, 1.5 * Math.pow(q.sy, .28)); q.x = Math.max(-.45, Math.min(.45, q.x)); } }   // rolled flat: as wide as the raft, no wider
      return q; }
    function last(fn, P, face) { return act(fn, P, 1, Object.assign(m.blank(), { on: 1, x: P[0], y: P[1], z: P[2], face: face })); }
    m.hop(k.a, k.t, .7, m.pos[k.a], A, 1, 1.2, { face: v * .85, badge: 0 });
    m.seg(k.a, g, d, function (u, q) { act(me, A, u, q); }); m.seg(k.b, g, d, function (u, q) { act(him, B, u, q); }); m.sound(hit, kn.sound || 'pat');
    var a = last(me, A, v * .85), b = last(him, B, -v * .75), land = end + .8;
    m.fly(k.b, end, .8, [b.x, b.y, b.z], m.wet(v), h[0], function (u, q) { q.rz -= v * u * h[1]; });
    var p = m.pos[k.a] = [Math.max(-1.4, Math.min(1.4, a.x)), .24, a.z]; m.seg(k.a, land, 0, function (u, q) { var n = q.n; Object.assign(q, m.blank(), { on: 1, n: n, x: p[0], y: p[1], z: p[2], face: v * .85 }); });
    return { hit: hit, land: land, say: kn.say };
  };
};
