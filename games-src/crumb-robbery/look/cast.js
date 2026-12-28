/* The Great Crumb Robbery look, part 2 (global CC): six robbers, the guard, the loot. One mesh and one draw call each: hard bones, no bending. */
var CC = (function (K) { 'use strict';
  var T = K.T, FUR = '#9aa0b0', LIGHT = '#f1ece2', DARK = '#262633', INK = '#14141c', BRASS = '#e9b23c';
  // bones: 0 base, 1 body, 2 head, 3 eyes, 4 left arm, 5 right arm, 6 tail, 7 pillow, 8 cork gun, 9 cookie bag, 10 the robber's own thing
  var F = {
    hattie: { name: 'Hattie', col: '#e8352b', w: 1, h: 1, big: 1 },
    dumpling: { name: 'Dumpling', col: '#ff7fb6', w: 1.62, h: 1.02, big: 1.1 },
    sackville: { name: 'Sackville', col: '#2f8ff0', w: .95, h: .95, big: .98 },
    toots: { name: 'Toots', col: '#ffc21f', w: 1.05, h: 1, big: 1 },
    lank: { name: 'Lank', col: '#46b84a', w: .8, h: 1.55, big: .92 },
    pip: { name: 'Pip', card: '#c9703a', col: '#f7f1df', w: .95, h: .7, big: .72 },
    cat: { name: 'Guard Pudding', col: '#26407e', w: 1.35, h: 1.15, big: 1.12 }
  };
  function build(id, mat) {
    var d = F[id], b = new K.Kit(), cat = id === 'cat', fur = cat ? '#f08a2c' : FUR, bh = .56 * d.h, neck = .16 + bh, hy = neck + .2, w = d.w, sh = neck - .12, ax = .23 * w + .03, i, s;
    b.can(0, .03, 0, .33 * Math.max(1, w * .85), .36 * Math.max(1, w * .85), .06, d.col, { n: 20 });   // the coin he is glued on
    b.bone = 1; [-1, 1].forEach(function (s) { b.limb(s * .12 * w, .14, .03, .075, .08, DARK); b.ball(s * .13 * w, .09, .1, .09, .05, .13, DARK, { lo: 1 }); });
    b.ball(0, .16 + bh * .5, 0, .27 * w, bh * .6, .24 * Math.max(1, w * .85), d.col); b.ball(0, .16 + bh * .34, 0, .275 * w, bh * .4, .245 * Math.max(1, w * .85), d.col);
    if (cat) { b.ball(0, .16 + bh * .5, .06, .2, bh * .5, .24, '#f7efe0'); b.ball(-.17, .16 + bh * .5, .04, .2, bh * .6, .27, d.col); b.ball(.17, .16 + bh * .5, .04, .2, bh * .6, .27, d.col); for (i = 0; i < 3; i++) b.ball(-.05, .3 + i * .14, .305 - i * .015, .028, .028, .02, BRASS, { lo: 1 }); }
    else [.24, .47, .7].forEach(function (u) { var k = Math.sqrt(1 - Math.pow(Math.max(0, u - .5) / .6, 2)); b.ring(0, .16 + bh * u, 0, .262 * w * k, .03, DARK, { rx: 1.5708, sy: .24 * Math.max(1, w * .85) / (.27 * w), n: 14 }); });   // a burglar's jumper
    // head
    b.bone = 2; b.ball(0, hy, 0, .335, .265, .27, fur); [-1, 1].forEach(function (s) {
      if (cat) { b.can(s * .21, hy + .25, 0, .005, .11, .24, fur, { n: 6, rz: -s * .25 }); b.can(s * .205, hy + .235, .05, .005, .065, .16, '#ffc6a8', { n: 6, rz: -s * .25 }); for (i = -1; i < 2; i++) b.box(s * .34, hy - .07 + i * .045, .19, .2, .012, .012, LIGHT, { rz: s * i * .2, lo: 1 }); for (i = 0; i < 2; i++) b.box(s * .29, hy + .02 + i * .08, .13, .09, .03, .1, '#b95716', { lo: 1 }); }
      else { b.ball(s * .22, hy + .22, -.02, .11, .125, .06, DARK); b.ball(s * .22, hy + .215, .03, .065, .075, .035, LIGHT, { lo: 1 }); b.ball(s * .27, hy - .07, .06, .13, .1, .12, LIGHT); b.ball(s * .15, hy + .02, .165, .155, .115, .11, DARK, { rz: -s * .3 }); b.ball(s * .15, hy + .125, .175, .12, .04, .07, LIGHT, { rz: -s * .28, lo: 1 }); }
    });
    b.ball(0, hy - .1, .235, .125, .085, .11, LIGHT); b.ball(0, hy - .06, .335, .05, .038, .035, cat ? '#d9586a' : INK);
    b.bone = 3; [-1, 1].forEach(function (s) { b.glow = .25; b.ball(s * .125, hy + .035, .255, .082, .085, .05, '#fffdf4'); b.glow = 0; b.ball(s * .11, hy + .03, .298, .038, cat ? .055 : .042, .018, INK, { lo: 1 }); });
    if (cat) { b.bone = 2;[-1, 1].forEach(function (s) { b.ball(s * .13, hy + .095, .25, .1, .05, .075, fur, { rz: s * .32 }); }); }
    // arms hang from the shoulder; hands dark
    [[4, -1], [5, 1]].forEach(function (a) { b.bone = a[0]; s = a[1]; b.limb(s * ax, sh - .13, .03, .07, .2, d.col, { rz: s * .12 }); b.ball(s * (ax + .025), sh - .29, .04, .078, .078, .078, cat ? '#f7efe0' : DARK, { lo: 1 }); });
    // tail: rings, always seen beside the body
    b.bone = 6; if (cat) { b.tube([[.15, .22, -.12], [.4 * w, .24, -.12], [.47 * w, .6, -.12], [.4 * w, .98, -.12], [.5 * w, 1.25, -.12]], .07, fur, { n: 14 }); b.ball(.5 * w, 1.25, -.12, .085, .1, .085, LIGHT, { lo: 1 }); }
    else for (i = 0; i < 7; i++) { var u = i / 6; b.ball(.1 + .24 * (w - 1) + .42 * Math.sin(u * 1.75), .26 + .56 * u * u + .1 * u, -.22 + .04 * u, .115 + .03 * Math.sin(u * 3), .1, .11, i % 2 ? DARK : '#c3c6cf', { rz: -.9 + u * 1.5, lo: 1 }); }
    // three things for a hand, hidden until needed
    var hx = ax + .03, hyy = sh - .29;
    b.bone = 7; b.box(hx, hyy - .34, .06, .4, .52, .2, '#fff7ea'); b.box(hx, hyy - .34, .06, .41, .07, .205, '#8fc3ff');
    b.bone = 8; b.box(hx, hyy + .02, .06, .1, .2, .08, '#a8642e'); b.can(hx, hyy - .22, .06, .06, .06, .34, '#d64530', { n: 12 }); b.can(hx, hyy - .4, .06, .085, .07, .08, BRASS, { n: 12 }); b.can(hx, hyy - .47, .06, .05, .045, .12, '#d9a566', { n: 10 });
    b.bone = 9; bag(b, -hx, hyy - .24, .1, .8);
    // the one big thing that makes the outline
    b.bone = 2; var top = hy + .22;
    if (id === 'hattie') { b.can(0, top + .01, -.02, .36, .37, .045, d.col, { n: 24 }); b.can(0, top + .25, -.02, .25, .2, .46, d.col, { n: 24 }); b.can(0, top + .08, -.02, .213, .208, .1, DARK, { n: 20 }); }
    if (id === 'dumpling') { b.ball(0, top + .02, 0, .27, .12, .23, '#fff4da'); [[-.14, .13], [.13, .14], [0, .2]].forEach(function (p) { b.ball(p[0], top + p[1], 0, .16, .13, .15, '#fff4da', { lo: 1 }); }); }   // cook's hat
    if (id === 'sackville') { b.ball(0, top - .02, -.02, .3, .13, .26, d.col); b.box(0, top - .04, .27, .34, .035, .2, d.col); b.bone = 10; b.ball(-.36, .66, -.27, .42, .46, .3, '#c99a5b'); b.can(-.24, 1.13, -.24, .13, .07, .16, '#c99a5b', { n: 10 }); b.ring(-.26, 1.06, -.25, .09, .03, '#7a4a22', { rx: 1.57 }); b.box(-.42, .72, .01, .22, .2, .03, '#e6c48c', { rz: .2 }); }
    if (id === 'toots') { b.ball(0, top - .01, -.02, .27, .1, .24, d.col); b.ball(0, top + .1, -.02, .05, .05, .05, d.col, { lo: 1 }); b.bone = 10; b.tube([[.0, hy - .12, .33], [.0, hy - .1, .62], [0, hy - .06, .9]], .04, BRASS); b.ring(0, hy - .19, .6, .09, .028, BRASS, { ry: 1.5708 }); b.can(0, hy, 1.06, .27, .045, .34, BRASS, { rx: 1.45, n: 22 }); b.can(0, hy + .02, 1.225, .235, .235, .02, '#8a5310', { rx: 1.45, n: 22 }); }
    if (id === 'lank') { b.ball(0, top - .02, -.03, .24, .1, .2, DARK); b.bone = 1; b.ring(0, neck - .03, 0, .17, .085, d.col, { rx: 1.5708 }); b.ring(0, neck + .04, .01, .16, .07, '#fff4da', { rx: 1.5708 }); b.bone = 10; for (i = 0; i < 6; i++) b.box(-.17 - i * .145, neck - .02 + .045 * Math.sin(i * 1.1), -.12, .175, .19, .07, i % 2 ? '#fff4da' : d.col, { rz: -.32 * Math.cos(i * 1.1) }); }
    if (id === 'pip') { b.can(0, top - .02, -.01, .62, .66, .05, '#c9703a', { n: 22 }); b.ring(0, top + .01, -.01, .62, .045, '#c9703a', { rx: 1.5708 }); b.can(0, top + .13, -.01, .17, .25, .3, '#c9703a', { n: 18 }); b.can(0, top + .05, -.01, .245, .255, .07, '#f7f1df', { n: 18 }); }
    if (cat) { b.can(0, top + .06, .0, .29, .23, .13, d.col, { n: 22, rx: .12 }); b.box(0, top - .01, .25, .36, .035, .2, INK, { rx: .25 }); b.ball(0, top + .06, .26, .05, .05, .02, BRASS, { lo: 1 }); }
    var g = b.geo(1), B = [], at = [[0, 0, 0], [0, .08, 0], [0, neck, 0], [0, hy + .03, .25], [-ax, sh, .03], [ax, sh, .03], [.12, .28, -.2], [hx, hyy, .06], [hx, hyy, .06], [-hx, hyy, .1], id === 'toots' ? [0, hy - .1, .3] : id === 'lank' ? [-.18, neck, -.1] : [-.2, .5, -.2]], up = [-1, 0, 1, 2, 1, 1, 1, 5, 5, 4, id === 'toots' ? 2 : 1];
    at.forEach(function (p, i) { var o = new T.Bone(), q = up[i] < 0 ? [0, 0, 0] : at[up[i]]; o.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (up[i] >= 0) B[up[i]].add(o); B.push(o); });
    var m = new T.SkinnedMesh(g, mat); m.add(B[0]); m.updateMatrixWorld(true); m.bind(new T.Skeleton(B)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    return { m: m, B: B, d: d, id: id, tall: hy + .3 };
  }
  function bag(b, x, y, z, k) {   // a paper bag of cookies
    b.box(x, y, z, .42 * k, .46 * k, .3 * k, '#e2b377'); b.box(x, y + .02 * k, z + .01, .43 * k, .13 * k, .31 * k, '#d8412f');
    [[-.1, .27, .3], [.1, .29, -.2], [0, .36, .05]].forEach(function (p, i) { b.can(x + p[0] * k, y + p[1] * k, z, .13 * k, .13 * k, .06 * k, '#c47a35', { rx: 1.4, rz: p[2], n: 12 }); [[-.05, .02], [.05, -.03], [.01, .07]].forEach(function (c) { b.ball(x + (p[0] + c[0]) * k, y + (p[1] + c[1]) * k, z + .035 * k, .022 * k, .022 * k, .015 * k, '#4a2412', { lo: 1 }); }); });
  }
  function gem(b, x, y, z, k, col) { b.glow = .35; b.add(new T.CylinderGeometry(.13 * k, .21 * k, .1 * k, 6).toNonIndexed(), x, y + .24 * k, z, col); b.add(new T.CylinderGeometry(.21 * k, .01, .22 * k, 6).toNonIndexed(), x, y + .08 * k, z, col); b.glow = 0; }
  function cheese(b, x, y, z, k) { var s = new T.Shape(); s.moveTo(-.45, 0); s.lineTo(.45, 0); s.lineTo(.45, .48); s.closePath(); var g = new T.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }); b.add(g, x, y, z - .2 * k, '#ffc62b', { sx: k, sy: k, sz: k, glow: .18 }); [[.25, .14, .07], [.05, .1, .05], [.3, .32, .055], [-.12, .07, .035]].forEach(function (h) { b.ball(x + h[0] * k, y + h[1] * k, z + .25 * k, h[2] * k, h[2] * k, .02 * k, '#c98310', { lo: 1 }); }); }
  function pose() { return { on: 1, x: 0, y: 0, z: 0, face: 0, rx: 0, rz: 0, mid: 0, sy: 1, sit: 0, head: 0, nod: 0, tilt: 0, eyes: 1, al: 0, ar: 0, fl: 0, fr: 0, tail: 0, pillow: 0, gun: 0, bag: 0, own: 1, puff: 1, warm: 0, dizzy: 0 }; }
  function wear(f, q) {   // al/ar: arm sideways up; fl/fr: arm forward up
    var B = f.B, s = f.d.big, w = Math.pow(q.sy, -.45); f.m.visible = !!q.on; if (!q.on) return;
    f.m.position.set(q.x, q.y, q.z); f.m.rotation.set(q.rx, q.face, q.rz, 'YXZ'); f.m.scale.setScalar(s); if (q.mid) { var v = new T.Vector3(0, .5 * s, 0).applyEuler(f.m.rotation); f.m.position.sub(v); f.m.position.y += .5 * s; }
    B[1].scale.set(w, q.sy, w); B[1].rotation.set(-q.sit * .22, 0, 0); B[1].position.y = .08 - q.sit * .1;
    B[2].rotation.set(q.nod, q.head, q.tilt, 'YXZ'); B[3].scale.set(q.eyes, q.eyes, 1); B[4].rotation.set(-q.fl, 0, -q.al); B[5].rotation.set(-q.fr, 0, q.ar); B[6].rotation.z = q.tail;
    [[7, q.pillow], [8, q.gun], [9, q.bag]].forEach(function (p) { B[p[0]].scale.setScalar(p[1] || .0001); }); if (f.id === 'lank') B[10].rotation.y = .3 * Math.sin(q.tail * 9); else B[10].scale.setScalar(q.puff); f.m.material.userData.warm.value = q.warm;
  }
  return { F: F, build: build, bag: bag, gem: gem, cheese: cheese, pose: pose, wear: wear };
})(CK);
