/* The things that stand on my estate in 3D, for ?look=3d (joined with three.js and estate3d.js into models/estate3d.js, never loaded without).
   Shapes and colours follow the game's own tile pictures: grey stone, red roofs, orange timber, the blue hall, the green mill cap.
   A space is a hexagon of radius 1 with a point to the front; x right, z to the player, y up. Every model stands on y = 0. */
var VBM3 = (function () {
  var PI3 = Math.PI, RED = '#cf2f2b', DRED = '#a5241f', STONE = '#8f9a93', PALE = '#b3bdb4', DARK = '#5d6863', WOOD = '#9a5230', LOG = '#b9683a', DWOOD = '#6b3a22', WALL = '#f0e3c8', BLUE = '#3c93c4', GOLD = '#f2b632', SILV = '#a9bcc0';
  var C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), raw = {};
  function base(key, make) { if (!raw[key]) { var g = make(), n = g.index ? g.toNonIndexed() : g; raw[key] = n.attributes.position.array.slice(); if (n !== g) n.dispose(); g.dispose(); } return raw[key]; }
  function Heap() {   /* a growing pile of flat faces with colours */
    var o = this; o.p = []; o.n = []; o.c = [];
    o.lay = function (arr, col, x, y, z, rx, ry, rz, sx, sy, sz) {
      C.set(col); M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0, 'YXZ')), S.set(sx, sy, sz)); var e = M.elements, w = [], i;
      for (i = 0; i < arr.length; i += 3) { var a = arr[i], b = arr[i + 1], c = arr[i + 2]; w.push(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]); }
      for (i = 0; i < w.length; i += 9) {
        var ux = w[i + 3] - w[i], uy = w[i + 4] - w[i + 1], uz = w[i + 5] - w[i + 2], vx = w[i + 6] - w[i], vy = w[i + 7] - w[i + 1], vz = w[i + 8] - w[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue;
        for (var k = 0; k < 9; k += 3) { o.p.push(w[i + k], w[i + k + 1], w[i + k + 2]); o.n.push(nx / l, ny / l, nz / l); o.c.push(C.r, C.g, C.b); }
      } return o;
    };
    o.box = function (w, h, d, col, x, y, z, ry, rz, rx) { return o.lay(base('box', function () { return new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); }), col, x || 0, y || 0, z || 0, rx, ry, rz, w, h, d); };
    o.cyl = function (r0, r1, h, n, col, x, y, z, ry, rz, rx) { return o.lay(base('cyl' + n + '/' + (r1 / r0).toFixed(3), function () { return new THREE.CylinderGeometry(r1 / r0, 1, 1, n).translate(0, .5, 0); }), col, x || 0, y || 0, z || 0, rx, ry, rz, r0, h, r0); };
    o.ball = function (r, col, x, y, z, sx, sy, sz, rough) { return o.lay(base('ball' + (rough ? 0 : 1), function () { return new THREE.IcosahedronGeometry(1, rough ? 0 : 1); }), col, x, y, z, 0, rough || 0, 0, r * (sx || 1), r * (sy || 1), r * (sz || 1)); };
    o.roof = function (w, h, d, col, x, y, z, ry) {   /* a gable along z */
      return o.lay(base('roof', function () { var a = [-.5, 0, .5], b = [.5, 0, .5], c = [0, 1, .5], d2 = [-.5, 0, -.5], e = [.5, 0, -.5], f = [0, 1, -.5], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(a, b, c, e, d2, f, b, e, f, b, f, c, d2, a, c, d2, c, f, d2, e, b, d2, b, a), 3)); return g; }), col, x, y, z, 0, ry, 0, w, h, d);
    };
    o.tri = function (a, b, c, col) { return o.lay([].concat(a, b, c, a, c, b), col, 0, 0, 0, 0, 0, 0, 1, 1, 1); };   /* cloth: two sides */
    o.put = function (q, x, y, z, ry, s, tint) {   /* another heap, set down here */
      var c = Math.cos(ry || 0), t = Math.sin(ry || 0), k = tint ? new THREE.Color(tint) : null; s = s || 1;
      for (var i = 0; i < q.p.length; i += 3) { var a = q.p[i], d = q.p[i + 2], nx = q.n[i], nz = q.n[i + 2]; o.p.push(x + s * (c * a + t * d), y + s * q.p[i + 1], z + s * (c * d - t * a)); o.n.push(c * nx + t * nz, q.n[i + 1], c * nz - t * nx); if (k) o.c.push(q.c[i] + (k.r - q.c[i]) * .62, q.c[i + 1] + (k.g - q.c[i + 1]) * .62, q.c[i + 2] + (k.b - q.c[i + 2]) * .62); else o.c.push(q.c[i], q.c[i + 1], q.c[i + 2]); }
      return o;
    };
    o.geo = function () { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); return g; };
  }

  /* ---------- parts used more than once ---------- */
  function battle(o, r, y, x, z, col, n) { n = n || 6; for (var i = 0; i < n; i++) { var a = i / n * 6.283; o.box(r * .5, r * .4, r * .3, col, x + Math.sin(a) * r * .88, y, z + Math.cos(a) * r * .88, a); } }
  function turret(o, x, z, r, h, roof) { o.cyl(r * 1.12, r, h, 8, STONE, x, 0, z); o.cyl(r * 1.05, r * 1.28, r * .5, 8, PALE, x, h, z); o.cyl(r * 1.35, 0, r * 2.5, 8, roof, x, h + r * .5, z); }
  function door(o, x, z, w, h, col) { o.box(w * 1.35, h * 1.15, .05, DARK, x, 0, z); o.box(w, h, .08, col || WOOD, x, 0, z); }
  function barrel(o, r, l, x, y, z, ry) { o.put(new Heap().cyl(r * .86, r, l / 2, 12, LOG, 0, 0, -l / 2, 0, 0, Math.PI / 2).cyl(r, r * .86, l / 2, 12, LOG, 0, 0, 0, 0, 0, Math.PI / 2).cyl(r * 1.02, r * 1.02, l * .12, 12, SILV, 0, 0, -l * .36, 0, 0, Math.PI / 2).cyl(r * 1.02, r * 1.02, l * .12, 12, SILV, 0, 0, l * .24, 0, 0, Math.PI / 2).cyl(r * .7, r * .7, .02, 12, WOOD, 0, 0, l / 2, 0, 0, Math.PI / 2), x, y, z, ry); }
  function crate(o, s, x, y, z, ry) { o.box(s, s, s, '#d49a5b', x, y, z, ry); o.box(s * 1.06, s * .18, s * 1.06, WOOD, x, y + s * .8, z, ry); }
  function house(o, w, d, h, rh, x, z, ry, roof, wall) { var q = new Heap(); q.box(w * 1.08, .07, d * 1.08, STONE); q.box(w, h, d, wall || WALL, 0, .05, 0); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { q.box(.06, h, .06, WOOD, a * w / 2, .05, b * d / 2); }); }); q.box(w + .04, .05, d + .04, WOOD, 0, h, 0); q.roof(w * 1.3, rh, d * 1.22, roof, 0, h + .04, 0); q.roof(w * .98, rh * .76, d * 1.24, wall || WALL, 0, h + .04, 0); q.box(w * .2, h * .6, .04, DWOOD, 0, .05, d / 2 + .01); o.put(q, x, 0, z, ry); }

  /* ---------- one model per tile ---------- */
  var MK = {
    castle: function (o) {
      o.cyl(.62, .56, .16, 8, DARK, 0, 0, -.06, .39); o.cyl(.4, .37, .46, 8, STONE, 0, .12, -.1, .39); battle(o, .4, .58, 0, -.1, PALE, 8);
      o.cyl(.25, .22, .52, 8, STONE, 0, .55, -.12); o.cyl(.24, .3, .1, 8, PALE, 0, 1.03, -.12); o.cyl(.32, 0, .42, 8, RED, 0, 1.13, -.12); o.box(.07, .13, .04, '#3a2a2a', 0, .78, .1);
      turret(o, -.42, .12, .14, .46, RED); turret(o, .42, .12, .14, .46, RED); turret(o, 0, .38, .13, .3, RED); o.box(.09, .15, .05, RED, -.42, .24, .27); o.box(.09, .15, .05, RED, .42, .24, .27); door(o, 0, .515, .13, .17);
    },
    mine: function (o) {
      [[0, -.3, .46, .95], [-.36, -.14, .34, .85], [.38, -.16, .33, .8], [-.1, -.42, .36, 1.35], [.24, -.38, .3, 1.25], [-.52, .12, .2, .8], [.56, .14, .19, .8]].forEach(function (q, i) { o.ball(q[2], i % 3 === 1 ? '#a3aca6' : i % 3 ? '#8d9791' : '#98a29b', q[0], q[2] * .45, q[1], 1, q[3], 1, i + .5); });
      o.box(.4, .36, .3, '#6f7a75', 0, 0, .08); o.box(.24, .27, .06, '#2b2320', 0, 0, .22); [-1, 1].forEach(function (s) { o.box(.07, .33, .09, RED, s * .15, 0, .24); }); o.box(.46, .08, .11, RED, 0, .31, .24);
      for (var i = 0; i < 4; i++) o.box(.26, .025, .04, WOOD, 0, .005, .34 + i * .09); [-1, 1].forEach(function (s) { o.box(.025, .035, .44, SILV, s * .08, .015, .47); });
      o.box(.24, .13, .2, DWOOD, 0, .06, .5); o.ball(.1, '#dfe9ea', -.03, .2, .5, 1, .8, 1, .3); o.ball(.07, '#c5d3d6', .06, .2, .52, 1, .8, 1, .9); crate(o, .15, -.4, 0, .42, .4); o.ball(.09, '#dfe9ea', .4, .04, .42, 1, .8, 1, .5);
    },
    ship: function (o) {
      var b = [[-.62, .2], [-.4, 0], [.4, 0], [.64, .24]], w = .24, y = .02;   /* hull from the side, then its width */
      o.box(.82, .16, .4, LOG, 0, y, 0); o.box(.86, .05, .46, WOOD, 0, y + .15, 0);
      [[-1, .2], [1, .2]].forEach(function (s) { o.lay([0, 0, -.2, .28, .14, 0, 0, 0, .2, 0, .2, -.23, 0, .2, .23, .32, .24, 0, 0, 0, .2, .28, .14, 0, 0, .2, .23, .28, .14, 0, .32, .24, 0, 0, .2, .23, 0, 0, -.2, 0, .2, -.23, .28, .14, 0, .28, .14, 0, 0, .2, -.23, .32, .24, 0], s[0] < 0 ? LOG : LOG, s[0] * .41, y, 0, 0, s[0] < 0 ? Math.PI : 0, 0, 1, 1, 1); });
      o.box(.78, .02, .32, DWOOD, 0, y + .19, 0); o.cyl(.03, .025, 1.06, 6, DWOOD, 0, y + .15, 0); o.tri([-.05, .42, 0], [-.05, 1.14, 0], [-.5, .42, -.16], RED); o.tri([.05, .36, 0], [.05, 1.2, 0], [.55, .36, .24], '#fffaf0');
      crate(o, .17, -.26, y + .19, .04, .1); crate(o, .17, .28, y + .19, .02, -.2);
    },
    hall: function (o) {
      o.box(1, .08, .8, DARK, 0, 0, -.04); o.box(.8, .46, .58, STONE, 0, .05, -.05); o.box(.62, .06, .44, PALE, 0, .5, -.05); o.roof(.5, .24, .62, BLUE, 0, .52, -.05);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { var x = s[0] * .38, z = -.05 + s[1] * .28; o.box(.25, .64, .25, s[1] > 0 ? '#9ba69f' : STONE, x, .04, z); o.box(.3, .06, .3, PALE, x, .66, z); o.cyl(.23, 0, .26, 4, BLUE, x, .72, z, Math.PI / 4); if (s[1] > 0) o.box(.08, .16, .03, BLUE, x, .34, z + .13); });
      door(o, 0, .27, .2, .26, WOOD); o.box(.5, .05, .16, PALE, 0, 0, .42);
    },
    carp: function (o) {
      house(o, .56, .5, .36, .42, .1, -.18, .5, RED); o.box(.2, .52, .2, LOG, -.34, 0, -.26); o.cyl(.24, 0, .22, 4, '#e8803a', -.34, .52, -.26, Math.PI / 4);
      [[-.18, 0], [.02, 0], [-.08, .13]].forEach(function (q) { o.cyl(.075, .075, .66, 8, LOG, -.3, q[1] + .075, .44 + q[0], 0, -Math.PI / 2); o.cyl(.055, .055, .67, 8, '#f0c48a', -.305, q[1] + .075, .44 + q[0], 0, -Math.PI / 2); });
      o.cyl(.17, .17, .025, 12, SILV, .5, .19, .3, 0, 0, Math.PI / 2); o.box(.3, .15, .12, WOOD, .5, 0, .32);
    },
    chapel: function (o) { house(o, .46, .62, .42, .42, .16, -.08, 0, RED); o.box(.34, .74, .34, WALL, -.28, 0, -.06); [-1, 1].forEach(function (a) { o.box(.05, .74, .05, WOOD, -.28 + a * .16, 0, .1); }); o.box(.12, .18, .03, RED, -.28, .44, .115); o.box(.38, .06, .38, WOOD, -.28, .72, -.06); o.cyl(.32, 0, .5, 4, RED, -.28, .78, -.06, Math.PI / 4); o.cyl(.02, .02, .2, 5, SILV, -.28, 1.24, -.06); o.ball(.05, SILV, -.28, 1.38, -.06); o.box(.4, .05, .2, STONE, .16, 0, .36); },
    inn: function (o) { o.box(.92, .08, .72, STONE, 0, 0, -.06); o.box(.74, .32, .5, WALL, 0, .06, -.08); [-1, 0, 1].forEach(function (a) { o.box(.06, .34, .06, WOOD, a * .36, .06, .18); }); o.box(.86, .06, .62, WOOD, 0, .37, -.08); barrel(o, .33, .62, -.1, .72, -.08, .35); o.roof(.34, .26, .4, RED, .36, .42, -.06, 0); door(o, -.12, .18, .14, .24); barrel(o, .1, .2, .42, .1, .42, 1.2); o.box(.2, .1, .14, WOOD, -.36, 0, .42); },
    mkt: function (o) {
      house(o, .5, .42, .42, .3, .02, -.36, Math.PI / 2, RED); [-1, 1].forEach(function (a) { o.box(.05, .4, .05, WOOD, a * .5, 0, .28); }); for (var i = 0; i < 6; i++) o.box(.185, .025, .5, i % 2 ? '#fffaf0' : RED, -.46 + i * .185, .4, .12, 0, 0, .42);
      o.box(1.0, .14, .24, WOOD, 0, .02, .34); for (i = 0; i < 5; i++) o.ball(.08, ['#f2b632', '#7fae3a', '#d8432f', '#f6e7bf', '#8a4b9c'][i], -.38 + i * .19, .2, .34, 1, .8, 1); crate(o, .15, -.56, 0, .5, .3); crate(o, .13, .52, 0, .52, -.3);
    },
    mint: function (o) { o.ball(.42, STONE, .16, .06, -.1, 1, 1, 1); o.cyl(.45, .43, .14, 12, DARK, .16, 0, -.1); o.cyl(.13, .1, .46, 8, PALE, .2, .4, -.14); o.cyl(.14, .14, .07, 8, DARK, .2, .84, -.14); o.box(.18, .2, .08, '#2b2320', .16, 0, .31); o.box(.1, .11, .1, '#ff8a2a', .16, .02, .31); house(o, .36, .4, .28, .26, -.42, -.12, Math.PI / 2, GOLD); [[-.3, 0], [-.3, .045], [-.3, .09], [-.1, 0], [-.1, .045]].forEach(function (q) { o.cyl(.11, .11, .04, 12, '#cfdcde', q[0] - .1, q[1], .44); }); },
    store: function (o) {
      o.cyl(.44, .4, .14, 8, STONE, 0, 0, -.1); o.cyl(.36, .25, .66, 8, LOG, 0, .13, -.1); [.3, .56].forEach(function (y) { o.cyl(.35 - y * .13, .345 - y * .14, .05, 8, WOOD, 0, y, -.1); }); o.cyl(.31, .06, .3, 8, '#2f8f5a', 0, .79, -.1); o.box(.14, .24, .06, DWOOD, 0, .1, .28);
      var hub = new Heap(); for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2 + .5; hub.box(.05, .56, .03, DWOOD, 0, 0, 0, 0, a); hub.box(.17, .36, .02, i % 2 ? '#f0dcb0' : '#fff3d4', -Math.sin(a) * .18, Math.cos(a) * .18, .015, 0, a); } hub.ball(.07, DWOOD, 0, 0, .03); o.put(hub, 0, .78, .2, 0, 1); crate(o, .16, .46, 0, .34, .4); crate(o, .13, -.46, 0, .36, .1);
    },
    tower: function (o) { o.cyl(.34, .3, .12, 8, DARK, 0, 0, -.08); o.cyl(.27, .22, .68, 8, STONE, 0, .1, -.08); o.cyl(.24, .32, .12, 8, PALE, 0, .76, -.08); battle(o, .32, .87, 0, -.08, STONE, 6); o.cyl(.2, .27, .14, 7, '#ff7a1f', 0, .9, -.08); o.cyl(.27, 0, .44, 7, '#ff8f26', 0, 1.03, -.08, .3); o.cyl(.17, 0, .34, 6, '#ffd84a', .06, 1.02, .06, .5); o.cyl(.14, 0, .3, 6, '#ff5a1a', -.17, .98, -.04, .2); door(o, 0, .19, .14, .22); o.box(.07, .13, .03, GOLD, 0, .46, .165); },
    hoist: function (o) { [-1, 1].forEach(function (s) { o.box(.08, .92, .08, WOOD, s * .3 - .1, 0, .04, 0, s * .3); }); o.box(.08, .9, .08, DWOOD, -.1, 0, -.3, 0, 0, .3); o.box(1.1, .08, .08, LOG, .12, .92, .02, 0, .3); o.cyl(.15, .15, .1, 10, LOG, -.1, .3, .14, 0, 0, Math.PI / 2); o.box(.02, .5, .02, '#3a2a1a', .58, .56, .02); crate(o, .24, .58, .3, .02, .2); crate(o, .2, -.5, 0, .4, .3); },
    pale: function (o) { var q = new Heap(); MK.hall(q); o.put(q, 0, 0, 0, 0, 1, '#e4eef2'); },
    way: function (o) { MK.inn(o); ['#2f5d3a', '#8b9097', '#e3c64a', '#c9a273', '#8fbf5a', '#4f86c6'].forEach(function (c, i) { o.box(.12, .05, .1, c, -.32 + i * .128, 0, .62); }); },
    wild: function (o) { o.cyl(.05, .045, .9, 6, WOOD, 0, 0, -.1); o.tri([.03, .56, -.1], [.03, .88, -.1], [.46, .72, 0], RED); }
  };
  /* four animals nobody mixes up: white wool, horns, a pink pig with a dark back, a grey goose with a long neck. They stand sideways */
  var BEAST = {
    sheep: function (o) { o.ball(.19, '#fdf8ea', 0, .24, 0, 1.18, .95, .9); o.ball(.09, '#4a4038', .24, .3, .03, 1.1, 1, .9); o.ball(.07, '#fdf8ea', .2, .37, .02); [-.1, .1].forEach(function (x) { [-.07, .07].forEach(function (z) { o.box(.045, .13, .045, '#4a4038', x, 0, z); }); }); },
    goat: function (o) { o.ball(.17, '#d9b98a', 0, .25, 0, 1.35, .8, .78); o.ball(.12, '#f6ead0', -.02, .19, 0, 1.4, .8, .9); o.cyl(.075, .06, .22, 7, '#d9b98a', .17, .27, 0, 0, -.45); o.ball(.08, '#f6ead0', .3, .47, 0, 1.35, .85, .85); o.cyl(.028, 0, .1, 4, '#8a6a4a', .34, .43, 0, 0, PI3); [-1, 1].forEach(function (s) { o.cyl(.032, .01, .2, 5, '#3f2c20', .24, .52, s * .045, 0, .7); }); [-.13, .13].forEach(function (x) { [-.06, .06].forEach(function (z) { o.box(.042, .17, .042, '#6d4c34', x, 0, z); }); }); },
    pig: function (o) { o.ball(.19, '#f4a493', 0, .22, 0, 1.3, .84, .84); o.ball(.175, '#41302d', -.05, .235, 0, .5, .93, .97); o.ball(.12, '#f4a493', .25, .22, 0, 1, .95, .9); o.cyl(.065, .065, .08, 8, '#e07a6a', .33, .19, 0, 0, -PI3 / 2); [-1, 1].forEach(function (s) { o.cyl(.045, 0, .1, 4, '#e07a6a', .23, .3, s * .07, 0, -.3); }); [-.13, .13].forEach(function (x) { [-.07, .07].forEach(function (z) { o.box(.05, .09, .05, '#c97767', x, 0, z); }); }); o.box(.09, .025, .025, '#e07a6a', -.27, .27, 0, 0, -.6); },
    goose: function (o, white) { var b = white ? '#ffffff' : '#7b838c', n = white ? '#ffffff' : '#2e3338'; o.ball(.17, b, 0, .19, 0, 1.25, .82, .8); o.cyl(.09, 0, .18, 5, b, -.16, .2, 0, 0, 1.1); o.cyl(.05, .04, .3, 6, n, .15, .22, 0, 0, -.12); o.ball(.065, n, .2, .54, 0, 1.15, 1, .9); o.cyl(.03, 0, .1, 4, '#f08a24', .25, .54, 0, 0, -1.57); if (!white) o.ball(.045, '#ffffff', .19, .5, .03); [-.03, .05].forEach(function (x, i) { o.box(.03, .08, .03, '#f08a24', x, 0, i ? .05 : -.05); }); }
  };
  var HERD = { 2: [[-.34, .0, 0], [.34, .2, Math.PI]], 3: [[-.38, -.1, 0], [.38, -.04, Math.PI], [-.02, .42, 0]], 4: [[-.4, -.14, 0], [.36, -.18, Math.PI], [-.32, .38, 0], [.4, .32, Math.PI]] };
  function herd(o, kind, n) {
    (HERD[n] || HERD[4]).forEach(function (q, i) { var a = new Heap(); (kind === 'flock' ? function (x) { BEAST.goose(x, true); } : BEAST[kind])(a); o.put(a, q[0], 0, q[1], q[2] + (i % 2 ? .3 : -.3), n > 3 ? 1.3 : 1.5); });
    for (var i = 0; i < 5; i++) o.box(.1, .2 + (i % 2) * .03, .04, LOG, -.68 + i * .155, 0, -.33 - i * .098, .56); o.box(.86, .045, .03, WOOD, -.37, .1, -.51, .56);
    [[.5, -.42, .3], [.2, -.62, .24]].forEach(function (t) { o.cyl(t[2] * .16, t[2] * .13, .12, 5, DWOOD, t[0], 0, t[1]); o.cyl(t[2] * .72, t[2] * .2, t[2] * .9, 7, '#1f7a4c', t[0], .1, t[1]); o.cyl(t[2] * .55, 0, t[2] * .95, 7, '#279159', t[0], .1 + t[2] * .75, t[1]); });
  }
  function meeple(o, x, z, s) { var q = new Heap(); q.ball(.13, RED, 0, .53, 0); q.box(.44, .13, .13, RED, 0, .3, 0); q.box(.22, .3, .13, RED, 0, .14, 0); [-1, 1].forEach(function (a) { q.box(.13, .22, .14, DRED, a * .1, 0, 0, 0, a * -.2); }); o.put(q, x, 0, z, 0, s || 1); }
  function coins(o, x, z, n) { for (var i = 0; i < n; i++) o.cyl(.2, .2, .06, 14, i % 2 ? '#dfeaec' : '#b9cacd', x + i * .03, i * .07, z); }
  function token(o, x, y, z) { o.put(new Heap().cyl(.25, .25, .08, 14, '#b9783f', 0, .25, 0, 0, 0, Math.PI / 2 - .3).cyl(.18, .18, .1, 14, '#e6b578', 0, .25, .005, 0, 0, Math.PI / 2 - .3), x, y, z); }
  /* lore: the same signs as on the tile pictures: what the rule is about stands on the yellow ground, its number is the little label of the page */
  var LORE = { k1: [['inn', -.36, -.1, .6], ['inn', .36, .06, .6]], k2: [['mine', -.16, -.08, .8]], k5: [['ship', -.3, -.16, .62], ['ship', .28, .3, .62]], k6: [['mkt', -.12, -.14, .76]], k9: [['chapel', .14, -.1, .82]], k10: [['ship', .12, -.26, .72]], k11: [['castle', .16, -.12, .8]], k12: [['mkt', .12, -.1, .78]], k16: 'store', k17: 'tower', k18: 'carp', k19: 'chapel', k20: 'mkt', k21: 'inn', k22: 'mint', k23: 'hall', k29: 'chapel' };
  function lore(o, k) {
    var L = LORE[k], one = function (id, x, z, s, tint) { var q = new Heap(); MK[id](q); o.put(q, x, 0, z, 0, s, tint); }; if (typeof L === 'string') one(L, 0, -.18, .84, k === 'k29' ? '#f2eaea' : null); else if (L) L.forEach(function (q) { one(q[0], q[1], q[2], q[3]); });
    var beast = function (id, x, z, r) { var q = new Heap(); BEAST[id](q); o.put(q, x, 0, z, r || 0, 1); };
    if (k === 'k2') meeple(o, .5, .34, .62); if (k === 'k3') { token(o, -.28, 0, -.1); coins(o, .3, .16, 2); } if (k === 'k4') { token(o, -.28, 0, -.1); meeple(o, .32, .12, .9); } if (k === 'k6') coins(o, .42, .42, 2);
    if (k === 'k7') { beast('sheep', -.24, -.1); beast('goat', .3, .1, Math.PI); } if (k === 'k8') meeple(o, 0, -.08, 1.15); if (k === 'k10') { beast('sheep', -.32, .34); beast('goat', .4, .36, Math.PI); }
    if (k === 'k13') { meeple(o, -.4, -.08, .85); meeple(o, -.02, .06, .85); coins(o, .42, .2, 1); } if (k === 'k28') { coins(o, -.4, .1, 1); meeple(o, .06, -.06, .85); meeple(o, .44, .12, .85); }
    if (k === 'k14') [[-.42, -.2], [.06, -.24], [-.1, .26], [.42, .16]].forEach(function (q) { meeple(o, q[0], q[1], .82); }); if (k === 'k15' || k === 'k25') { token(o, -.32, 0, 0); token(o, .32, 0, 0); token(o, 0, k === 'k25' ? .4 : .1, -.2); }
    if (k === 'k24') { beast('sheep', -.36, -.36); beast('goose', .34, -.34); beast('goat', -.36, .12); beast('pig', .34, .14, Math.PI); }
    if (k === 'k26') ['#2f5d3a', '#8b9097', '#ffe27a', '#c9a273', '#8fbf5a', '#4f86c6'].forEach(function (c, i) { var x = -.55 + i * .21, z = i % 2 ? .06 : -.24; o.cyl(.022, .02, .8, 5, DWOOD, x, 0, z); o.tri([x, .52, z], [x, .8, z], [x + .25, .66, z + .06], c); });
    if (k === 'k27') { o.cyl(.03, .025, 1, 5, DWOOD, -.24, 0, 0); o.tri([-.22, .6, 0], [-.22, .98, 0], [.22, .79, .08], RED); o.cyl(.025, .02, .66, 5, DWOOD, .34, 0, 0); o.tri([.35, .4, 0], [.35, .64, 0], [.62, .52, .05], '#2e6fb8'); }
  }
  var TAG = { k7: '+1', k8: '\u00b12', k9: '\u00b11', k10: '\u00b11', k11: '\u00b11', k12: '\u00b11', k15: '+3', k24: '+4', k25: '+1', k26: '+2', k29: '+4' }; ['k16', 'k17', 'k18', 'k19', 'k20', 'k21', 'k22', 'k23'].forEach(function (k) { TAG[k] = '+4'; });

  return {
    Heap: Heap,
    key: function (t) { return t.t + (t.k || '') + (t.n || ''); },
    tile: function (o, t) { if (t.t === 'pas') return herd(o, t.k, t.n); if (t.t === 'know') return lore(o, t.k); var q = new Heap(); (MK[t.t === 'bld' ? t.k : t.t] || MK.wild)(q); o.put(q, 0, 0, t.t === 'castle' ? .06 : .03, 0, t.t === 'castle' ? .74 : t.t === 'ship' ? .92 : .84); },   /* low enough to leave the row behind in sight */
    tag: function (t) { return t.t === 'know' ? TAG[t.k] || '' : ''; },
    /* an empty space shows in low marks what will stand there; the number lies in the middle and stays free */
    mark: function (o, col, x, y, z, tint) {
      var i; if (col === 'castle') [[-.62, -.2], [.62, -.2], [0, -.72], [-.42, .52], [.42, .52]].forEach(function (q) { o.box(.17, .12, .17, tint, x + q[0], y, z + q[1], .4); });
      if (col === 'mine') [[-.5, -.4, .17], [-.26, -.56, .13], [.5, -.36, .15], [.56, .3, .1], [-.58, .28, .1]].forEach(function (q, k) { o.ball(q[2], tint, x + q[0], y + .03, z + q[1], 1, .8, 1, k + .4); });
      if (col === 'pas') for (i = 0; i < 4; i++) { o.box(.05, .17, .05, tint, x - .68 + i * .2, y, z - .34 - i * .115); if (i < 3) o.box(.22, .035, .025, tint, x - .58 + i * .2, y + .09, z - .4 - i * .115, .52); }
      if (col === 'bld') { [[-.6, -.26], [.6, -.26], [-.6, .3], [.6, .3]].forEach(function (q) { o.box(.055, .17, .055, tint, x + q[0], y, z + q[1]); }); [-1, 1].forEach(function (s) { o.box(.02, .02, .56, tint, x + s * .6, y + .11, z + .02); }); o.box(1.2, .02, .02, tint, x, y + .11, z - .26); }
      if (col === 'know') [-1, 1].forEach(function (s) { o.box(.25, .04, .32, tint, x + s * .125, y + .05, z - .6, 0, s * .22); });
      if (col === 'ship') { [[-.52, -.46], [.52, -.46]].forEach(function (q) { o.cyl(.055, .05, .24, 6, tint, x + q[0], y, z + q[1]); }); }
    }
  };
})();
