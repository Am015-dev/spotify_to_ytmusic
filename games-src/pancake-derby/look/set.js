/* Pancake Derby look: the breakfast table. Everything here stands still and is drawn once. */
(function () {
  var PD = window.PD, T = PD.T, at = PD.at, paint = PD.paint, TAU = Math.PI * 2, S = PD.set = {};
  S.TOP = .22;
  /* the ring: 16 slices, 8 in front in the middle, forward runs left to right in front */
  S.ring = function (rx, rz) {
    var n = 720, L = [0], i, a, x, z, px = 0, pz = rz; for (i = 1; i <= n; i++) { a = i / n * TAU; x = rx * Math.sin(a); z = rz * Math.cos(a); L.push(L[i - 1] + Math.hypot(x - px, z - pz)); px = x; pz = z; }
    S.rx = rx; S.rz = rz; S.pos = function (s) { var d = (((s - 8) / 16) % 1 + 1) % 1 * L[n], i = 0; while (L[i + 1] < d) i++; var a = (i + (d - L[i]) / (L[i + 1] - L[i])) / n * TAU; return { x: rx * Math.sin(a), z: rz * Math.cos(a), yaw: Math.atan2(Math.sin(a) / rx, Math.cos(a) / rz) }; };
  };
  function slab(w, h, k, top, edge) { /* a slice of bread: two soft bumps on the outer side */
    var pr = [[0, h], [.5, h * 1.02], [.8, h * 1.0], [.89, h * 1.04], [.96, h * .96], [1, h * .7], [1, h * .3], [.97, .02], [.9, 0]].reverse(), g = PD.lathe0(pr, 40), p = g.attributes.position, i;
    for (i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (!r) continue; var c = x / r, s = z / r, o = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), -.2); o *= 1 + (s > 0 ? .07 : -.02) * Math.pow(Math.abs(s * c) * 2, 2) - (s > .9 ? .05 * (s - .9) * 10 : 0) + .012 * Math.sin(Math.atan2(s, c) * 5 + k); p.setX(i, x * o * w / 2); p.setZ(i, z * o * w / 2); p.setY(i, p.getY(i) + .012 * Math.sin(x * 5 + k) * (p.getY(i) > .1)); }
    g.computeVertexNormals(); var idx = 0, m = pr.length; return paint(g, function (c) { var r = pr[idx++ % m][0], j = m - 1 - (idx - 1) % m; if (j < 3) c.set(top).lerp(PD.C('#c67f34'), PD.ease((r - .45) / .45) * .55); else c.set(j < 5 ? '#b06a28' : edge); });
  }
  function wood(o) { return new T.MeshStandardMaterial(o); }
  function add(sc, g, m, ns) { var q = new T.Mesh(g, m); q.castShadow = !ns; q.receiveShadow = true; sc.add(q); return q; }
  var mat = {};
  function mats() {
    if (mat.bread) return;
    mat.bread = PD.food({ rough: .82, bump: .03, pore: .035, mott: .45, brown: '#b8712e', scale: .42, warm: .06 });
    mat.gloss = PD.gloss(); mat.china = PD.gloss(null, { roughness: .18 });
    mat.metal = new T.MeshStandardMaterial({ color: '#e9e6e0', metalness: 1, roughness: .16 });
    mat.glass = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .03, clearcoat: 1, transparent: true, opacity: .05, envMapIntensity: 2.5, depthWrite: false });
    mat.check = PD.canvas(512, 512, function (c, w) { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, w); c.fillStyle = 'rgba(48,128,196,.52)'; c.fillRect(0, 0, w / 2, w); c.fillRect(0, 0, w, w / 2); for (var i = 0; i < w; i += 4) { c.fillStyle = i % 8 ? 'rgba(255,255,255,.10)' : 'rgba(20,50,90,.05)'; c.fillRect(i, 0, 2, w); c.fillRect(0, i, w, 2); } });
    mat.check.wrapS = mat.check.wrapT = T.RepeatWrapping; mat.check.generateMipmaps = true;
  }
  function cloth(sc) {
    var g = new T.PlaneGeometry(60, 120, 60, 90), p = g.attributes.position, i; g.rotateX(-Math.PI / 2);
    for (i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i); p.setY(i, -.05 + .035 * Math.sin(x * .55 + z * .9) * Math.sin(z * .35 - x * .2 + 1) + .02 * Math.sin(x * 1.7 - z * 1.1)); } g.computeVertexNormals();
    var t = mat.check.clone(); t.repeat.set(40, 80); t.needsUpdate = true; add(sc, g, new T.MeshStandardMaterial({ map: t, roughness: .95, envMapIntensity: .75 }), 1);
  }
  /* window bars that are only seen as shadow */
  function bars(sc, k) { var m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), d = PD.SUN.clone().normalize(); [[0, .28, 60], [1, .28, 60]].forEach(function (b, i) { var q = new T.Mesh(new T.BoxGeometry(i ? b[2] : b[1], .1, i ? b[1] : b[2]), m); q.position.copy(d).multiplyScalar(13).add(new T.Vector3(i ? 0 : k[0], 0, i ? k[1] : 0)); q.castShadow = true; sc.add(q); }); }

  function pot(sc, x, z, s) {
    var c = '#157f7c', G = [], b = PD.lathe([[.02, 0], [.9, 0], [1.06, .1], [1.05, .4], [.92, .95], [.76, 1.4], [.68, 1.6], [.7, 1.68]], 56);
    G.push(paint(b, function (k, x, y) { k.set(c); if (y > .52 && y < .72) k.set('#fff3d6'); if (y > .78 && y < .83) k.set('#fff3d6'); }));
    G.push(paint(PD.lathe([[.7, 1.66], [.66, 1.76], [.4, 1.9], [.12, 1.97], [.02, 1.98]], 48), c), paint(at(PD.ball(.15, 18, 12), 0, 2.08, 0), '#ffcf3f'), paint(at(new T.TorusGeometry(.69, .045, 8, 48), 0, 1.67, 0, Math.PI / 2), '#fff3d6'));
    var sp = PD.tube([[.85, .55, 0], [1.25, .72, 0], [1.38, 1.15, 0], [1.68, 1.5, 0]], .17, 28, 14), p = sp.attributes.position, i; for (i = 0; i < p.count; i++) { var f = Math.floor(i / 15) / 28, cx; f = 1.35 - .75 * f; cx = PD.lerp(.85, 1.68, Math.floor(i / 15) / 28); p.setZ(i, p.getZ(i) * f); } sp.computeVertexNormals(); G.push(paint(sp, c));
    G.push(paint(PD.tube([[-.72, 1.45, 0], [-1.2, 1.6, 0], [-1.55, 1.2, 0], [-1.42, .7, 0], [-1.0, .45, 0]], .11, 32, 12), '#fff3d6'));
    var g = PD.merge(G); at(g, 0, .1, 0, 0, -.35, 0, s); at(g, x, 0, z); add(sc, g, mat.gloss);
    add(sc, at(PD.lathe0([[0, 0], [1.25 * s, 0], [1.28 * s, .05], [1.25 * s, .1], [0, .1]], 48), x, 0, z), wood({ color: '#c98d52', roughness: .7 }));
    S.spout = new T.Vector3(x + 1.6 * s, 1.75 * s, z + .55 * s);
  }
  function jam(sc, x, z, s, col, lid, fruit) {
    add(sc, at(PD.lathe([[.01, .06], [.5, .06], [.58, .14], [.58, .8], [.5, .98], [.01, 1]], 40), x, 0, z, 0, 0, 0, s), new T.MeshPhysicalMaterial({ color: col, roughness: .12, clearcoat: 1, emissive: col, emissiveIntensity: .16 }));
    var gl = add(sc, at(PD.lathe([[.01, .01], [.56, .01], [.66, .1], [.66, .92], [.54, 1.12], [.5, 1.22]], 40), x, 0, z, 0, 0, 0, s), mat.glass, 1); gl.renderOrder = 2;
    var g = PD.lathe([[.01, 1.42], [.45, 1.4], [.55, 1.3], [.57, 1.18], [.78, 1.04]], 72), p = g.attributes.position, uv = g.attributes.uv, i; for (i = 0; i < p.count; i++) { var a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)), k = 1 + PD.clamp((r - .56) / .2) * .13 * Math.sin(a * 13); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); uv.setXY(i, p.getX(i) * 2.6, p.getZ(i) * 2.6); } g.computeVertexNormals();
    var t = mat.check.clone(); t.needsUpdate = true; add(sc, at(g, x, 0, z, 0, 0, 0, s), new T.MeshStandardMaterial({ map: t, color: lid, roughness: .9, side: T.DoubleSide }));
    add(sc, at(new T.TorusGeometry(.56, .035, 6, 40), x, 1.17 * s, z, Math.PI / 2, 0, 0, s), wood({ color: '#c4200f', roughness: .6 }));
    var lb = PD.canvas(256, 160, function (c, w, h) { c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 26); c.fill(); c.lineWidth = 7; c.strokeStyle = '#c4200f'; c.stroke(); c.fillStyle = fruit; for (var i = 0; i < 3; i++) { c.beginPath(); c.arc(w / 2 - 50 + i * 50, h / 2 + (i % 2 ? -8 : 14), 30, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.55)'; for (i = 0; i < 3; i++) { c.beginPath(); c.arc(w / 2 - 60 + i * 50, h / 2 + (i % 2 ? -18 : 4), 8, 0, 7); c.fill(); } });
    add(sc, at(new T.CylinderGeometry(.67, .67, .5, 24, 1, true, -.55, 1.1), x, .52 * s, z, 0, 0, 0, s), new T.MeshStandardMaterial({ map: lb, transparent: true, roughness: .8 }), 1).renderOrder = 3;
  }
  function plate(sc, x, z, r) { add(sc, at(PD.lathe([[.01, .05], [.62, .05], [.72, .1], [.98, .17], [1, .14], [.7, .02], [.01, .01]].reverse(), 48), x, 0, z, 0, 0, 0, r), PD.gloss('#fffaf0')); add(sc, at(new T.TorusGeometry(.955, .014, 6, 72), x, .172 * r, z, Math.PI / 2, 0, 0, r), wood({ color: '#e0563f', roughness: .3 }), 1); }
  function egg(sc, x, y, z, s) { var g = PD.ball(1, 36, 12), p = g.attributes.position, i; for (i = 0; i < p.count; i++) { var a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .14 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * .09, p.getZ(i) * k * .85); } g.computeVertexNormals(); paint(g, function (c, x, yy, z) { c.set('#fffdf5').lerp(PD.C('#d99a4c'), PD.ease((Math.hypot(x, z) - .93) / .16) * .7); }); add(sc, at(g, x, y + .05, z, 0, 0, 0, s), mat.china); add(sc, at(PD.ball(.38, 28, 16), x + .1 * s, y + .1, z, 0, 0, 0, s, s * .6, s), PD.gloss('#ffab0f')); }
  function bacon(sc, x, y, z, ry) { var g = new T.PlaneGeometry(1.9, .42, 50, 8), p = g.attributes.position, i; g.rotateX(-Math.PI / 2); for (i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), .09 * Math.sin(p.getX(i) * 8), p.getZ(i) + .05 * Math.sin(p.getX(i) * 5)); g.computeVertexNormals(); paint(g, function (c, x, yy, z) { c.set(Math.sin(z * 21 + Math.sin(x * 3) * .9) > .25 ? '#f6c08e' : '#a8321f'); }); add(sc, at(g, x, y + .14, z, 0, ry), PD.gloss(null, { side: T.DoubleSide, roughness: .35 })); }
  function butterdish(sc, x, z, s) {
    var G = [paint(at(PD.rbox(2.3, .12, 1.4, .06, 8), 0, .1, 0), '#fffaf0'), paint(at(PD.rbox(2.45, .06, 1.55, .03, 6), 0, .16, 0), '#157f7c')]; add(sc, at(PD.merge(G), x, 0, z, 0, .25, 0, s), mat.china);
    var b = PD.merge([paint(at(PD.rbox(1.15, .55, .72, .07, 8), -.25, .46, 0), '#ffe68a'), paint(at(PD.rbox(.13, .54, .72, .05, 6), .55, .33, .04, 0, 0, -1.05), '#ffe68a'), paint(at(PD.rbox(.13, .54, .72, .05, 6), .72, .28, .1, 0, .2, -1.35), '#ffec9e')]); add(sc, at(b, x, 0, z, 0, .25, 0, s), PD.food({ rough: .38, coat: .5, bump: .006, warm: .16 }));
  }
  function cup(sc, x, z, s) { plate(sc, x, z, .95 * s); var G = [paint(PD.lathe([[.01, .12], [.3, .12], [.42, .3], [.56, .72], [.6, .86], [.55, .85], [.5, .7], [.01, .68]], 48), '#ffcf3f'), paint(PD.tube([[.52, .72, 0], [.85, .75, 0], [.85, .4, 0], [.44, .36, 0]], .055, 18, 8), '#ffcf3f')]; add(sc, at(PD.merge(G), x, 0, z, 0, .7, 0, s), mat.china); add(sc, at(new T.CircleGeometry(.53, 36), x, .76 * s, z, -Math.PI / 2, 0, 0, s), PD.gloss('#5a2f14')); add(sc, at(PD.ball(.2, 24, 8), x - .1 * s, .77 * s, z, 0, 0, 0, s, s * .08, s), PD.gloss('#d9a066')); }
  function juice(sc, x, z, s) { add(sc, at(PD.lathe([[.01, .1], [.36, .1], [.4, .2], [.47, 1.15], [.01, 1.16]], 36), x, 0, z, 0, 0, 0, s), new T.MeshPhysicalMaterial({ color: '#f27c00', roughness: .15, emissive: '#e85a00', emissiveIntensity: .22, clearcoat: 1 })); add(sc, at(PD.lathe([[.01, .02], [.4, .02], [.45, .1], [.54, 1.4], [.52, 1.45]], 36), x, 0, z, 0, 0, 0, s), mat.glass, 1).renderOrder = 2; }
  function spoon(sc, x, z, ry, s) { var b = PD.ball(.34, 24, 12), p = b.attributes.position; for (var i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0 ? -p.getY(i) * .25 : p.getY(i) * .32); b.computeVertexNormals(); at(b, 0, .13, 0, 0, 0, 0, 1, 1, 1.4); var h = PD.tube([[0, .12, .44], [0, .17, .8], [0, .09, 1.5], [0, .07, 2.5]], .06, 24, 8); at(h, 0, 0, 0, 0, 0, 0, 1.3, .75, 1); add(sc, at(PD.merge([b, h]), x, 0, z, 0, ry, 0, s), new T.MeshStandardMaterial({ color: '#e9e6e0', metalness: 1, roughness: .16, side: T.DoubleSide })); }
  function crumbs(sc, list) { var G = []; list.forEach(function (c) { for (var i = 0; i < c[3]; i++) { var a = PD.rnd() * TAU, r = PD.rnd() * c[2], k = .025 + PD.rnd() * PD.rnd() * .07; G.push(paint(at(new T.DodecahedronGeometry(k, 0), c[0] + Math.cos(a) * r, k * .5 - .02, c[1] + Math.sin(a) * r, PD.rnd() * 3, PD.rnd() * 3, 0, 1, .7, 1.2), PD.rnd() > .5 ? '#c98739' : '#e6b567')); } }); add(sc, PD.merge(G), mat.bread); }
  function rack(sc, x, z, n, gap, h, s, toast) { /* wire rack, seen from the front when toast is set, else with its slots towards us */
    var G = [], i, w = gap * n; if (toast) { for (i = 0; i <= n; i++) { var u = -w / 2 + i * gap; G.push(PD.tube([[u, .12, .6], [u, h * .8, .58], [u, h, .3], [u, h, -.3], [u, h * .8, -.58], [u, .12, -.6]], .035, 30, 7)); } G.push(PD.tube([[-w / 2 - .2, .12, .6], [w / 2 + .2, .12, .6]], .05, 4, 7), PD.tube([[-w / 2 - .2, .12, -.6], [w / 2 + .2, .12, -.6]], .05, 4, 7), PD.tube([[-.3, h, 0], [-.2, h + .4, 0], [.2, h + .4, 0], [.3, h, 0]], .04, 14, 7)); }
    else { for (i = 0; i <= n; i++) { u = -w / 2 + i * gap; G.push(PD.tube([[u, .1, .42], [u, h, .3]], .045, 4, 8), at(PD.ball(.085, 12, 8), u, h + .04, .3)); } [.95, h * .6].forEach(function (y) { G.push(PD.tube([[-w / 2, y, .42 - y * .05], [w / 2, y, .42 - y * .05]], .035, 4, 8)); }); G.push(PD.tube([[-w / 2, h, -.75], [w / 2, h, -.75]], .035, 4, 8)); }
    add(sc, at(PD.merge(G), x, 0, z, 0, toast ? .3 : 0, 0, s), mat.metal);
    if (toast) for (i = 0; i < n; i++) if (i !== 1) { var g = slab(1.15, .2, i, '#efc277', '#9c5a22'); at(g, 0, 0, -.1, 0, 0, Math.PI / 2); g.rotateX(-Math.PI / 2); at(g, -w / 2 + (i + .5) * gap - .1, .72, 0); add(sc, at(g, x, 0, z, 0, .3, 0, s), mat.bread); }
  }

  function numbers() { return PD.canvas(1024, 1024, function (c, w) { c.font = '190px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (var i = 0; i < 16; i++) { var x = (i % 4 + .5) * 256, y = ((i >> 2) + .5) * 256 + 8; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,226,160,.85)'; c.lineWidth = 22; c.strokeText(i + 1, x, y); c.fillStyle = '#4a1f08'; c.fillText(i + 1, x, y); } }); }
  function flag(sc, p, txt, bg, dx, dz, dn) { var x = p.x + dx, z = p.z + dz; add(sc, at(new T.CylinderGeometry(.022, .022, 1.15, 6), x, S.TOP + .5 - dn, z), wood({ color: '#d9b27a', roughness: .8 })); var t = PD.canvas(192, 128, function (c, w, h) { c.fillStyle = bg; c.beginPath(); c.moveTo(4, 4); c.lineTo(w - 4, 10); c.lineTo(w - 26, h / 2); c.lineTo(w - 4, h - 10); c.lineTo(4, h - 4); c.fill(); c.fillStyle = '#fff'; c.font = '92px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2 - 10, h / 2 + 5); }); add(sc, at(new T.PlaneGeometry(.72, .48), x + .36, S.TOP + .84 - dn, z, -.35), new T.MeshStandardMaterial({ map: t, alphaTest: .5, side: T.DoubleSide, roughness: .8, emissive: '#fff', emissiveMap: t, emissiveIntensity: .25 })); }

  S.table = function (tall) {
    mats(); PD.seed(11); var sc = new T.Scene(), i, p, N = [], B = []; cloth(sc); bars(sc, tall ? [1.6, -3.4] : [-4.6, -2.6]);
    for (i = 1; i <= 16; i++) { p = S.pos(i); B.push(at(slab(1.36, S.TOP, i * 1.7, i % 3 ? '#efc27c' : '#e6b468', '#9c5a22'), p.x, 0, p.z, 0, p.yaw + (PD.rnd() - .5) * .12)); var g = new T.PlaneGeometry(.78, .78), u = g.attributes.uv, k = i - 1; for (var j = 0; j < 4; j++) u.setXY(j, (k % 4 + u.getX(j)) / 4, 1 - ((k >> 2) + 1 - u.getY(j)) / 4); N.push(at(g, p.x, S.TOP + .03, p.z + .33, -Math.PI / 2)); }
    add(sc, PD.merge(B), mat.bread); add(sc, PD.merge(N), new T.MeshStandardMaterial({ map: numbers(), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }), 1);
    flag(sc, S.pos(10), '+1', '#2f7f3a', .2, 1.25, .42); flag(sc, S.pos(8), '\u22121', '#c9341f', .05, 1.3, .42);
    /* the finish: two cocktail sticks and a ribbon after slice 16 */
    p = S.pos(16.5); var tx = Math.sin(p.yaw), tz = Math.cos(p.yaw), rb = PD.canvas(512, 96, function (c, w, h) { for (var i = 0; i < 16; i++) for (var j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#c4200f' : '#fff8e6'; c.fillRect(i * 32, j * 32, 32, 32); } });
    [-.85, .85].forEach(function (d) { add(sc, at(new T.CylinderGeometry(.035, .035, 1.7, 7), p.x + d, .85, p.z - 1.05), wood({ color: '#d9b27a' })); add(sc, at(PD.ball(.13, 14, 10), p.x + d, 1.75, p.z - 1.05), PD.gloss('#7aa52e')); });
    add(sc, at(new T.PlaneGeometry(1.7, .42), p.x, 1.38, p.z - 1.03), new T.MeshStandardMaterial({ map: rb, side: T.DoubleSide, roughness: .7 }));
    var X = S.rx, Z = S.rz; pot(sc, tall ? .05 : .9, tall ? -Z * .2 : -.1, tall ? 1.02 : .86);
    if (tall) { jam(sc, -X + .1, -Z - .75, 1.0, '#8a0414', '#ffffff', '#d8203a'); jam(sc, X - .3, -Z - 2.3, 1, '#c45a00', '#ffd9d0', '#f59a16'); rack(sc, -.2, -Z - 2.9, 4, .42, 1.35, 1.15, 1); butterdish(sc, X - .1, Z + .9, .62); spoon(sc, -X - .1, Z + .1, .5, .7); cup(sc, -X - .5, -Z - 3.6, 1); crumbs(sc, [[0, 0, Z, 70], [-1.6, Z * .55, 1, 24], [X, Z, 1.6, 22]]); }
    else { jam(sc, -X - 1.1, -Z - .4, 1.15, '#8a0414', '#ffffff', '#d8203a'); jam(sc, X + .8, -Z - .7, 1.05, '#c45a00', '#ffd9d0', '#f59a16'); jam(sc, X + 2.3, -Z - .1, .95, '#1f1266', '#dff0c8', '#3b3aa8'); rack(sc, -1.6, -Z - 2.5, 5, .42, 1.35, 1.2, 1); juice(sc, 2.2, -Z - 2, 1.15); plate(sc, -X - 2.6, 1.5, 1.75); egg(sc, -X - 2.5, .12, 1.2, .85); bacon(sc, -X - 2.6, .1, 2.35, .25); bacon(sc, -X - 2.3, .1, 2.75, .15); cup(sc, X + 2.4, 2.4, 1.15); spoon(sc, X + 3.9, 1.6, -.15, 1); butterdish(sc, X + 2.9, .55, .8); crumbs(sc, [[0, 0, X, 110], [-X - .5, 2, 1.5, 30]]); }
    return light(sc, tall ? 11 : 12);
  };
  function light(sc, s) { sc.add(PD.sun(s, 4096), new T.HemisphereLight('#dcecff', '#ffcf9a', .55)); return sc; }
  S.choose = function (tall) { mats(); PD.seed(5); var sc = new T.Scene(); cloth(sc); bars(sc, [3.2, -4]); rack(sc, 0, 0, 5, 1.26, 2.15, 1, 0); pot(sc, tall ? .7 : -5.6, tall ? -9 : -2.8, tall ? 2 : 1.5); if (tall) jam(sc, -3.2, -14, 2.6, '#8a0414', '#ffffff', '#d8203a'); else jam(sc, 5.4, -2.2, 1.35, '#8a0414', '#ffffff', '#d8203a'); if (tall) { juice(sc, 5.2, -14, 2.4); } else { jam(sc, 7.6, -3, 1.2, '#c45a00', '#ffd9d0', '#f59a16'); juice(sc, 4.6, -5, 1.5); rack(sc, .6, -5.2, 5, .42, 1.35, 1.7, 1); cup(sc, 6.3, 1.9, 1.1); plate(sc, -6.4, 1.9, 1.7); egg(sc, -6.3, .12, 1.8, .85); } crumbs(sc, [[0, 1.5, 4, 50]]); coins(sc, tall); return light(sc, 11); };
  function coins(sc, tall) { var G = [], i; for (i = 0; i < 7; i++) { var x = (i - 3) * .72, z = tall ? 3.15 : 2.75; G.push(at(new T.CylinderGeometry(.33, .33, .1, 40), x, .06, z, .22, 0, PD.rnd() * .1), at(new T.TorusGeometry(.31, .035, 6, 40), x, .12, z + .012, Math.PI / 2 + .22), at(new T.TorusGeometry(.13, .035, 6, 5), x, .115, z + .012, Math.PI / 2 + .22)); } add(sc, PD.merge(G), new T.MeshStandardMaterial({ color: '#ffbf2e', metalness: .85, roughness: .24 })); }
  S.parade = function () { mats(); PD.seed(3); var sc = new T.Scene(); cloth(sc); bars(sc, [-9, -6]); return light(sc, 11); };
  /* one slip: value on top, name below */
  S.slips = function (id, vals) {
    var w = PD.WHO[id], G = [], t = PD.canvas(768, 640, function (c) { [5, 3, 2].forEach(function (v, i) { c.save(); c.translate(i * 256, 0); c.fillStyle = '#fff8e4'; c.beginPath(); c.moveTo(6, 22); for (var k = 0; k <= 12; k++) c.lineTo(6 + k * 244 / 12, k % 2 ? 4 : 20); c.lineTo(250, 636); c.lineTo(6, 636); c.fill(); c.lineWidth = 12; c.strokeStyle = w.ink; c.beginPath(); c.moveTo(12, 636); c.lineTo(12, 26); c.moveTo(244, 26); c.lineTo(244, 636); c.stroke(); c.fillStyle = w.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '215px Lilita'; c.fillText(v, 128, 132); c.fillRect(12, 262, 232, 110); c.fillStyle = '#fff'; c.font = '72px Lilita'; c.fillText(id[0].toUpperCase() + id.slice(1), 128, 322); c.restore(); }); });
    vals.forEach(function (v, k) { var g = new T.PlaneGeometry(1.06, 2.65), u = g.attributes.uv, c = [5, 3, 2].indexOf(v); for (var j = 0; j < 4; j++) u.setX(j, (c + u.getX(j)) / 3); g.translate(0, 1.32, 0); G.push(at(g, (k % 2 ? .03 : -.02), .1 + k * .84, -k * .16, -.12, 0, k % 2 ? -.035 : .025)); });
    return new T.Mesh(PD.merge(G), new T.MeshStandardMaterial({ map: t, alphaTest: .4, side: T.DoubleSide, roughness: .85, emissive: '#fff', emissiveMap: t, emissiveIntensity: .3 }));
  };
})();
