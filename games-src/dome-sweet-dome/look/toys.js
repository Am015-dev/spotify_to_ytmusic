/* Dome Sweet Dome look, part 2: the toys (DS.toys). Buildings are one sheet each and stand on y = 0, front to +z. The robot is a small group of parts. */
DS.toys = (function (DS) { 'use strict';
  var T = DS.T, K = DS.col, PI = Math.PI, sheet = DS.sheet;
  function tabs(s, r, n, col) { for (var i = 0; i < n; i++) { var a = (i + .5) / n * 2 * PI; s.at(Math.sin(a) * r, 0, Math.cos(a) * r, 0, a).box(.13, .035, .1, { e: 0, cell: 'clean', col: col }); } s.at(); }   // the bent tabs that hold every tin toy together
  var DR = .86, HINGE = DR * Math.cos(1);   // where the dome's lid begins
  var B = {
    dome: function (s) {   // a house: a turned dome without its lid
      s.turn([[0, 0], [.98, 0], [.98, 0], [.98, .1], [.98, .1], [.9, .13]], { segs: 24, rep: 4, cell: 'band' }); tabs(s, 1.0, 8, K.CREAM);
      var p = []; for (var i = 0; i <= 6; i++) { var a = i / 6 * 1.0; p.push([DR * Math.cos(a), .12 + DR * Math.sin(a)]); } s.turn(p, { segs: 24, rep: 6, cell: ['domeB', 'dome'] });
      s.turn([[DR * Math.cos(1) - .02, .82], [0, .82]], { segs: 12, cell: 'clean', col: '#ffcf5a' });   // the lamp inside, seen when the lid is open
      s.at(0, .06, .86).box(.42, .5, .24, { cell: 'clean', col: K.CREAM, e: .05 }); s.at(0, .06, .985).box(.27, .4, .03, { cell: 'clean', col: K.INK, e: 0 }); s.at(); return s;
    },
    lid: function (s) {   // its lid, hinged at the back: the origin is the hinge
      var p = []; for (var i = 0; i <= 4; i++) { var a = 1.0 + i / 4 * .5708; p.push([Math.max(0, DR * Math.cos(a)), DR * Math.sin(a) - DR * Math.sin(1)]); } s.at(0, 0, HINGE).turn([[HINGE + .03, -.04]].concat(p), { segs: 18, cell: 'clean', col: K.RED });
      s.turn(p.slice().reverse().map(function (q) { return [q[0] * .99 + (q[0] > .4 ? .03 : 0), q[1] - .03]; }), { segs: 18, cell: 'clean', col: '#8a231b' });
      s.as('brass').at(0, .13, HINGE).ball(.075, { segs: 8, rows: 5, cell: 'brass' }).pipe([[0, 0, 0], [0, .42, 0]], .018, { segs: 5, cell: 'brass' }).as('tin'); s.both([0, .22, 0], [.34, .22, .02], [.34, .43, .02], [0, .43, 0], 'flag'); s.at(); return s;
    },
    soup: function (s) {   // the canteen: a diner with its own dinner on the roof
      s.at().box(1.5, .1, 1.04, { under: 'clean', cell: 'clean', col: K.RED, e: .03 }); for (var i = -1; i < 2; i += 2) s.at(i * .5, 0, .54).box(.14, .04, .12, { e: 0, cell: 'clean', col: K.CREAM });
      s.at(0, .1, 0).box(1.36, .72, .88, { front: 'soup', side: 'soupS', back: 'soupS', top: 'clean', topCol: K.CREAM, col: K.CREAM, edge: K.CREAM, e: .045 });
      s.at(); var q = [[-.74, .69, .68], [.74, .69, .68], [.7, .86, .4], [-.7, .86, .4]]; s.both(q[0], q[1], q[2], q[3], 'stripe');
      s.at(.02, .82, -.02); s.turn([[.2, 0], [.22, .05], [.22, .05], [.44, .2], [.52, .36], [.56, .37], [.56, .4], [.5, .4], [.47, .33]], { segs: 20, cell: 'clean', col: '#3f7fc4', cols: ['#fff', '#fff', '#3f7fc4', '#3f7fc4', '#3f7fc4', '#fff', '#fff', '#fff', '#fff'] }).turn([[0, .335], [.48, .335]].reverse().map(function (v) { return v; }), { segs: 16, cell: 'soupTop' });
      s.as('steel').pipe([[.1, .34, .1], [.42, .62, -.02], [.72, .86, -.1]], [.035, .03, .05], { segs: 6, cell: 'plain' }).at(.76, 1.7, -.13, 0, 0, -.9, [1, .35, 1]).ball(.09, { segs: 8, rows: 4, cell: 'plain' }).as('tin').at(); return s;
    },
    green: function (s) {   // the greenhouse: a pitched roof and one ambitious cabbage
      s.at().box(1.3, .09, .9, { under: 'clean', cell: 'clean', col: '#3b7d43' }).at(0, .09, 0).box(1.16, .5, .76, { front: 'panes', side: 'panes', back: 'panes', top: 'clean', col: K.CREAM });
      s.at().as('satin'); var y = .59, h = 1.05; s.quad([-.64, y, .44], [.64, y, .44], [.6, h, 0], [-.6, h, 0], 'panes').quad([.64, y, -.44], [-.64, y, -.44], [-.6, h, 0], [.6, h, 0], 'panes').quad([.58, y, .38], [.58, y, -.38], [.58, h, 0], [.58, h, 0], 'clean', K.CREAM).quad([-.58, y, -.38], [-.58, y, .38], [-.58, h, 0], [-.58, h, 0], 'clean', K.CREAM); s.pipe([[-.66, h, 0], [.66, h, 0]], .04, { cell: 'clean', col: K.CREAM });
      s.as('satin'); s.at(-.12, h + .16, .02).ball(.24, { segs: 9, rows: 6, cell: 'plain', col: '#7cc866' }); for (var i = 0; i < 5; i++) { var a = i * 1.257; s.at(-.12 + Math.sin(a) * .16, h + .13, .02 + Math.cos(a) * .16, .5 * Math.cos(a), 0, -.5 * Math.sin(a), [1, 1.05, .8]).ball(.17, { segs: 7, rows: 4, cell: 'plain', col: i % 2 ? '#4fa34c' : '#63b757' }); } return s.as('tin').at();
    },
    rocket: function (s) {   // the way in. Nobody has asked about the way out
      for (var i = 0; i < 3; i++) { var a = i * 2.094 + 1.047, c = Math.cos(a), d = Math.sin(a), P = function (r, y) { return [d * r, y, c * r]; }; [1, 0].forEach(function (k) { var o = k ? .035 : -.035, w = function (p) { return [p[0] + c * o, p[1], p[2] - d * o]; }, q = [P(.3, .32), P(.72, 0), P(.72, .3), P(.3, 1.0)].map(w); if (k) q.reverse(); s.quad(q[0], q[1], q[2], q[3], 'clean', K.RED); }); }
      s.turn([[.2, .2], [.34, .34], [.44, .7], [.46, 1.05], [.4, 1.5], [.32, 1.8]], { segs: 20, rep: 4, cell: ['rocket', 'rocket', 'rocketW', 'rocket'] }).turn([[.33, 1.8], [.23, 2.08], [.1, 2.3], [0, 2.38]], { segs: 20, cell: 'clean', col: K.RED });
      s.as('brass').turn([[.35, 1.77], [.36, 1.8], [.35, 1.83]], { segs: 20, cell: 'brass' }).turn([[.26, .08], [.17, .24]], { segs: 14, cell: 'brass' }).at(0, 2.38, 0).ball(.06, { segs: 8, rows: 5, cell: 'brass' }).as('tin').at(); return s;
    }
  };

  /* ---- the robot. Parts: legs, body, arms, head, eyes, key ---- */
  function part(g, fn, x, y, z) { var s = sheet(); fn(s); var m = s.mesh(); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
  function robot() {
    var g = new T.Group(), r = { g: g };
    r.feet = [-1, 1].map(function (i) { return part(g, function (s) { s.at(0, 0, .04).box(.31, .17, .46, { cell: 'clean', col: K.RED, e: .05 }).at(0, .15, 0).box(.2, .24, .2, { cell: 'steel', e: .03, edge: '#aebfca' }); }, i * .21, 0, 0); });
    r.top = new T.Group(); r.top.position.y = .36; g.add(r.top);
    part(r.top, function (s) { s.box(.88, .78, .56, { front: 'chest', side: 'louvre', back: 'louvre', top: 'clean', under: 'clean', col: '#ef7f28', e: .05 }).as('steel').at(0, .76, 0).turn([[.17, 0], [.17, .1]], { segs: 12, cell: 'steel' }); });
    r.arms = [-1, 1].map(function (i) { return part(r.top, function (s) { s.as('steel').at(0, 0, 0, 0, 0, PI / 2).ball(.14, { segs: 10, rows: 5, cell: 'plain', col: '#c3d0d8' }).at().pipe([[0, 0, 0], [i * .1, -.24, .03], [i * .1, -.44, .16]], .062, { segs: 8, cell: 'plain', col: '#c3d0d8' }).as('tin').at(i * .1, -.5, .22, 0, 0, 0); var c = []; for (var k = 0; k <= 8; k++) { var a = .75 + k / 8 * 4.78; c.push([Math.sin(a) * .15, -.02, Math.cos(a) * .15]); } s.pipe(c, [.03, .055, .06, .06, .06, .06, .06, .055, .03], { segs: 6, col: K.RED }).at(); }, i * .53, .6, 0); });
    r.head = new T.Group(); r.head.position.y = .84; r.top.add(r.head);
    part(r.head, function (s) { s.box(.7, .52, .5, { front: 'grin', side: 'steel', back: 'steel', top: 'steel', under: 'steel', col: '#aebfca', e: .06 }); [-1, 1].forEach(function (i) { s.at(i * .35, .26, 0, 0, 0, -i * PI / 2).turn([[.12, 0], [.12, .07], [.12, .07], [0, .07]], { segs: 12, cell: 'clean', col: K.RED }); }); s.as('brass').at(0, .5, 0).pipe([[0, 0, 0], [0, .24, 0]], .022, { segs: 5, cell: 'brass' }).as('tin').at(0, .8, 0).ball(.075, { segs: 10, rows: 6, cell: 'clean', col: K.RED }); });
    r.eyes = [-1, 1].map(function (i) { var m = part(r.head, function (s) { s.as('satin').at(0, 0, 0, PI / 2).turn([[.125, 0], [.12, .04], [.08, .07], [0, .08]], { segs: 14, cell: 'clean' }).as('tin').at(.0, 0, .075, PI / 2).turn([[.045, 0], [.045, .015], [.045, .015], [0, .015]], { segs: 10, cell: 'clean', col: K.INK }); }, i * .154, .33, .245); m.material = DS.mat().clone(); m.material.onBeforeCompile = DS.mat().onBeforeCompile; m.material.emissive = new T.Color(0); return m; });
    r.key = new T.Group(); r.key.position.set(0, .44, -.3); r.top.add(r.key);
    part(r.key, function (s) { s.as('brass').at(0, 0, 0, -PI / 2).turn([[.06, 0], [.06, .34]], { segs: 10, cell: 'brass' }).at(0, 0, -.42); [-1, 1].forEach(function (i) { var c = []; for (var k = 0; k <= 14; k++) { var a = k / 14 * 6.2832; c.push([i * (.27 - .25 * Math.cos(a)), .21 * Math.sin(a), 0]); } s.pipe(c, .062, { segs: 6, cell: 'brass' }); }); s.at(0, 0, -.42).ball(.1, { segs: 8, rows: 5, cell: 'brass' }).at(); });
    return r;
  }
  /* ---- one colonist, .5 high: the body with its head, and one arm (hung at the shoulder) ---- */
  function body(s, arms) {
    s.as('tin', 1).turn([[.1, 0], [.135, .03], [.13, .13], [.085, .22]], { segs: 10, cell: 'suit' }).as('tin').at(0, .345, .005, 0, 0, 0, [1.08, 1, 1]).ball(.158, { segs: 14, rows: 7, cell: 'face' }).as('tin', 1).at(0, .1, -.12).box(.15, .16, .08, { e: .02, cell: 'clean' }).as('brass').at(.08, .47, -.03, 0, 0, -.25).pipe([[0, 0, 0], [0, .1, 0]], .01, { segs: 4, cell: 'brass' }).as('tin').at(.108, .575, -.03).ball(.03, { segs: 6, rows: 4, cell: 'clean', col: K.RED }).at();
    if (arms) [-1, 1].forEach(function (i) { s.at(i * .1, .19, 0, 0, 0, i * (arms === 1 ? .6 : 2.6)); arm(s); }); return s.at();
  }
  function arm(s) { var o = { segs: 5, cell: 'clean' }; return s.as('tin', 1).pipe([[0, 0, 0], [0, -.13, .01]], .033, o).as('tin'); }
  function hand(s) { s.at(0, 0, 0); arm(s); s.at(0, -.155, .01).ball(.04, { segs: 6, rows: 4, cell: 'clean', col: K.CREAM }); return s.at(); }
  function parachute(s) {   // paper, folded in a hurry
    var n = 8, r = .34; s.as('matt'); for (var i = 0; i < n; i++) { var a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, A = [Math.sin(a) * r, .78, Math.cos(a) * r], C = [Math.sin(b) * r, .78, Math.cos(b) * r]; s.both(A, C, [C[0] * .45, 1, C[2] * .45], [A[0] * .45, 1, A[2] * .45], 'clean', i % 2 ? '#fbf4e2' : '#e8574a').both([A[0] * .45, 1, A[2] * .45], [C[0] * .45, 1, C[2] * .45], [0, 1.05, 0], [0, 1.05, 0], 'clean', i % 2 ? '#fbf4e2' : '#e8574a'); if (i % 2) s.pipe([A, [0, .27, 0]], .007, { segs: 3, cell: 'clean', col: '#fff' }); } return s.as('tin');
  }
  function crate(s) {   // packed with care by the robot
    s.as('matt').box(.62, .46, .5, { cell: 'card', col: '#fff', edge: '#c99a5f', e: .012 }); [-1, 1].forEach(function (i) { s.at(i * .31, .455, 0, 0, 0, -i * .5).both(i > 0 ? [0, 0, .24] : [-.28, 0, .24], i > 0 ? [.28, 0, .24] : [0, 0, .24], i > 0 ? [.28, 0, -.24] : [0, 0, -.24], i > 0 ? [0, 0, -.24] : [-.28, 0, -.24], 'clean', '#dcb27b'); });
    s.as('tin').at(0, .23, .262); [-1, 1].forEach(function (i) { s.at(i * .1, .25, .27, 0, 0, i * .35, [1, .62, .5]).ball(.1, { segs: 8, rows: 5, cell: 'clean', col: K.RED }); }); return s.at(0, .22, .27).ball(.045, { segs: 6, rows: 4, cell: 'clean', col: '#a9231c' }).at();
  }
  /* the crack: a jagged strip on the dome's skin, grown by u */
  function crack() { var s = sheet(), way = [[1.0, 0], [.86, .16], [.8, -.05], [.62, .17], [.55, -.02], [.38, .2], [.3, .03], [.12, .22]], p = function (a, b, r) { return [Math.sin(b) * Math.cos(a) * r, .12 + Math.sin(a) * r, Math.cos(b) * Math.cos(a) * r]; }; [[1, .5], [.7, -.75]].forEach(function (w) { for (var i = 0; i < way.length - 1; i++) { var t = .055 * (1 - i / way.length) * w[0], A = way[i], C = way[i + 1], b = function (q) { return q[1] * 1.25 * w[0] + w[1]; }; s.as('matt').both(p(A[0], b(A) - t, .872), p(A[0], b(A) + t, .872), p(C[0], b(C) + t * .8, .872), p(C[0], b(C) - t * .8, .872), 'clean', '#241a2b'); } }); return s.mesh(); }
  return { B: B, make: function (k) { return B[k](sheet()).mesh(); }, robot: robot, body: body, hand: hand, parachute: parachute, crate: crate, crack: crack, HINGE: [0, .12 + DR * Math.sin(1), -DR * Math.cos(1)] };
})(DS);
