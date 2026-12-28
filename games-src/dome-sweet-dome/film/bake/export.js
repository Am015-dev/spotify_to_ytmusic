// The game's own toys as plain numbers for Blender: node film/bake/export.js <folder>. Round parts get twice the segments; colours, poses and print stay.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2], root = path.resolve(__dirname, '../..'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERROR', e.stack.slice(0, 300)));
  await p.route('**/tools/export.html', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(root + '/tools/bake.html', 'utf8').replace('return function (buildings', 'window.EXP = { init: init, icons: ICONS, folk: folk, robot: robot, mesh: mesh, T: T, DS: DS, K: K };\n  return function (buildings') }));
  // flat shapes cut from sheet: soft corners become curves, sharp ones stay
  await p.route('**/src/toys45.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(root + '/src/toys45.js', 'utf8').replace(/function slab\(s, x, y, z, pts, d, col, o\) \{/, m => m + ' pts = window.ROUND(pts);') }));
  await p.addInitScript(() => { window.ROUND = P => { for (let k = 0; k < 3; k++) { const n = P.length, Q = []; P.forEach((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], t = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])); if (t < .06 || t > 1.05) Q.push(p); else Q.push([p[0] - u[0] * .25, p[1] - u[1] * .25], [p[0] + v[0] * .25, p[1] + v[1] * .25]); }); P = Q; } return P; }; });
  await p.goto('file://' + root + '/tools/export.html'); await p.waitForFunction(() => window.EXP); await p.evaluate(() => document.fonts.load('900 20px litho'));
  const ids = JSON.parse(fs.readFileSync(root + '/content/cards.json')); const B = (ids.cards || ids).filter(c => c.kind === 'building').map(c => c.id);
  const res = await p.evaluate(B => {
    const X = window.EXP, DS = X.DS, T = X.T, toys = DS.toys, P = DS.Sheet.prototype; X.init();
    ['turn', 'ball', 'pipe'].forEach(k => { const f = P[k]; P[k] = function (a, o, q) { const i = k === 'pipe' ? q : o, n = Object.assign({}, i || {}); if (k === 'ball') { n.segs = Math.max(16, (n.segs || 8) * 2); n.rows = Math.max(10, (n.rows || 6) * 2); } else if (n.segs >= 7 || (k === 'pipe' && !(n.segs < 5))) n.segs = (n.segs || 8) * 2; return k === 'pipe' ? f.call(this, a, o, n) : f.call(this, a, n); }; });
    const dump = o => { o.updateWorldMatrix(true, true); const R = { p: [], n: [], t: [], c: [], m: [], i: [] }; let base = 0, v = new T.Vector3(), N = new T.Matrix3(), M = new T.Matrix4(), I = new T.Matrix4(), C = new T.Color();
      o.traverse(m => { if (!m.isMesh) return; const g = m.geometry, A = g.attributes; M.copy(m.matrixWorld); C.set('#fff'); if (m.isInstancedMesh) { m.getMatrixAt(0, I); M.multiply(I); m.getColorAt(0, C); } N.getNormalMatrix(M); const e = m.material !== DS.mat() && m.material.color ? m.material.color : new T.Color('#fff'), f = x => Math.round(x * 1e4) / 1e4;
        for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(M); R.p.push(f(v.x), f(v.y), f(v.z)); v.fromBufferAttribute(A.normal, i).applyMatrix3(N).normalize(); R.n.push(f(v.x), f(v.y), f(v.z)); R.t.push(f(A.uv.getX(i)), f(A.uv.getY(i))); const k = A.mr.getZ(i); [['r', 'getX'], ['g', 'getY'], ['b', 'getZ']].forEach(q => R.c.push(f(A.color[q[1]](i) * (1 + k * (C[q[0]] - 1)) * e[q[0]]))); R.m.push(f(A.mr.getX(i)), f(A.mr.getY(i))); }
        for (let i = 0; i < g.index.count; i++) R.i.push(g.index.getX(i) + base); base += A.position.count; }); return R; };
    const O = {}, TINT = [X.K.RED, '#46b3ad', X.K.SUN, '#5b9be0', '#f2efe6'];
    B.forEach(id => { if (id === 'dome') return; O[id] = dump(toys.make(id)); }); Object.keys(X.icons).forEach(k => { O[k] = dump(X.icons[k]()); });
    O.robot = dump(X.robot(false)); O['robot-mad'] = dump(X.robot(true));
    TINT.forEach((c, i) => { [['a', .15, .15, 0], ['b', .2, 2.5, 0], ['c', 2.6, 2.6, 0], ['d', .5, .35, .12]].forEach(q => { const g = X.folk(q[1], q[2]); g.children.forEach(m => m.setColorAt(0, new T.Color(c))); g.rotation.x = q[3]; O['m' + i + q[0]] = dump(g); }); const l = X.icons.leave(); l.children.forEach(m => { if (m.isInstancedMesh) m.setColorAt(0, new T.Color(c)); }); O['m' + i + 'p'] = dump(l); });
    return { O, atlas: DS.mat().map.image.toDataURL('image/png') };
  }, B);
  fs.writeFileSync(out + '/atlas.png', Buffer.from(res.atlas.split(',')[1], 'base64')); fs.writeFileSync(out + '/toys.json', JSON.stringify(res.O)); console.log(Object.keys(res.O).length, 'things', Object.values(res.O).reduce((n, o) => n + o.i.length / 3, 0), 'triangles'); await b.close();
})();
