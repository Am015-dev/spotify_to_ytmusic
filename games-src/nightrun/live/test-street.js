/* Nightrun live: the shape of the data every part shares, and a test street of plain boxes in exactly that shape.
   LIVE.world(gl) -> { len: 120, atlas: 2048, meshes: [mesh, ...] }        metres, x right, y up, z forward; the avenue runs z 0..len, house fronts near x = -17 and +17, road surface at y = 0
   mesh = { name, lod: 0 near | 1 far stand-in, cut: metres where 0 gives way to 1 (none = always drawn), mirror: false = left out of the wet mirror,
            pos Float32Array 3 a corner, nor 3, tan 4 (w = side), uv 2 (metres / LIVE.TILE of the layer), uv2 2 (0..1 in the light atlas; x < 0 = too small for the atlas, lit by the points in the air),
            layer 1 (index in LIVE.LAYERS), emit 3 (linear light it gives, 0 = none; same for the whole triangle), idx Uint32Array }
   Plain arrays: draw.js puts them on the card, bake reads the same ones. LIVE.Pack below lays rectangles into the atlas; use it or your own. */
window.LIVE = window.LIVE || {};
LIVE.LAYERS = ['concrete', 'brick', 'plaster', 'paint', 'rust', 'asphalt', 'glass', 'emit'];
LIVE.Pack = class {   // shelves; per = light points a metre; one free point round every rectangle
  constructor(size = 2048, per = 6) { this.n = size; this.per = per; this.y = 0; this.open = {}; }
  rect(w, h) { const f = v => Math.max(2, Math.ceil(v * this.per)) + 1, a = f(w), b = f(h), k = Math.ceil(Math.log(b + 2) / Math.log(1.15)), n = this.n; let s = this.open[k];
    if (!s || s.x + a + 2 > n) { const t = Math.ceil(1.15 ** k); s = this.open[k] = { x: 0, y: this.y }; this.y += t; if (this.y > n) throw Error('light atlas full'); }
    const r = [(s.x + 1.5) / n, (s.y + 1.5) / n, (s.x + a + .5) / n, (s.y + b + .5) / n]; s.x += a + 2; return r; }
};
LIVE.Build = class {   // rectangles and boxes -> one mesh
  constructor(name, pack, o = {}) { Object.assign(this, { name, pack, lod: 0, o, P: [], N: [], T: [], U: [], W: [], L: [], E: [], I: [] }); Object.assign(this, o); }
  // corner a, sides u and v; the face looks along u x v
  quad(a, u, v, layer, emit = [0, 0, 0], small = false) {
    const l = q => Math.hypot(...q), lu = l(u), lv = l(v), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = l(n), tall = lv > lu, r = small ? [-1, -1, -1, -1] : tall ? this.pack.rect(lv, lu) : this.pack.rect(lu, lv), b = this.P.length / 3, m = (LIVE.TILE || {})[LIVE.LAYERS[layer]] || 3;
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { this.P.push(a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t, a[2] + u[2] * s + v[2] * t); this.N.push(n[0] / k, n[1] / k, n[2] / k); this.T.push(u[0] / lu, u[1] / lu, u[2] / lu, 1); this.U.push(s * lu / m, t * lv / m); this.W.push(r[0] + (r[2] - r[0]) * (tall ? t : s), r[1] + (r[3] - r[1]) * (tall ? s : t)); this.L.push(layer); this.E.push(...emit); }
    this.I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  box([x0, y0, z0], [x1, y1, z1], layer, emit, small, skip = '') { const X = x1 - x0, Y = y1 - y0, Z = z1 - z0, q = (c, ...a) => skip.includes(c) || this.quad(...a, layer, emit, small);
    q('b', [x1, y0, z0], [-X, 0, 0], [0, Y, 0]); q('f', [x0, y0, z1], [X, 0, 0], [0, Y, 0]); q('l', [x0, y0, z0], [0, 0, Z], [0, Y, 0]); q('r', [x1, y0, z1], [0, 0, -Z], [0, Y, 0]); q('t', [x0, y1, z1], [X, 0, 0], [0, 0, -Z]); q('d', [x0, y0, z0], [X, 0, 0], [0, 0, Z]); }
  done() { const F = a => new Float32Array(a); return { name: this.name, lod: this.lod, cut: this.cut, mirror: this.mirror, pos: F(this.P), nor: F(this.N), tan: F(this.T), uv: F(this.U), uv2: F(this.W), layer: F(this.L), emit: F(this.E), idx: new Uint32Array(this.I) }; }
};
LIVE.testWorld = () => {
  const p = new LIVE.Pack(2048, 5), G = new LIVE.Build('ground', p), H = new LIVE.Build('houses', p), S = new LIVE.Build('lamps', p); let s = 7; const r = (a = 0, b = 1) => a + (b - a) * ((s = Math.imul(s, 1103515245) + 12345 >>> 0) / 4294967296);
  for (let z = -20; z < 160; z += 30) { G.quad([-11, 0, z + 30], [22, 0, 0], [0, 0, -30], 5); for (const k of [-1, 1]) { G.quad([k < 0 ? -17.5 : 11, .16, z + 30], [6.5, 0, 0], [0, 0, -30], 0); k < 0 ? G.quad([-11, 0, z + 30], [0, 0, -30], [0, .16, 0], 0) : G.quad([11, 0, z], [0, 0, 30], [0, .16, 0], 0); } }
  for (const k of [-1, 1]) for (let z = -20, i = 0; z < 160; i++) { const w = r(12, 20), h = r(24, 62), d = r(0, 1.6), x = 17.3 - d * .5, lay = [1, 0, 2, 1, 3][Math.floor(r(0, 5))], b = (x0, x1, y0, y1, z0, z1, l, e, sm, sk) => H.box([k < 0 ? -x1 : x0, y0, z0], [k < 0 ? -x0 : x1, y1, z1], l, e, sm, sk);
    b(x, x + 12, 0, h, z, z + w - .4, lay, undefined, false, k < 0 ? 'dl' : 'dr');
    for (let y = 5; y < h - 3; y += 3.6) { b(x - .35, x, y - .5, y - .2, z, z + w - .4, 0, undefined, false, k < 0 ? 'l' : 'r'); for (let q = z + 1; q < z + w - 2.6; q += 2.9) { const on = r() < .22, c = r() < .6 ? [1, .55, .22] : [.55, .8, 1], g = r(.25, 1.1); b(x - .06, x + .02, y, y + 2, q, q + 1.6, on ? 7 : 6, on ? c.map(v => v * g) : [0, 0, 0], true); } }
    b(x - .1, x + .05, .4, 3.4, z + 1, z + w - 2, 7, r() < .6 ? [1.6, 1.0, .5] : [.3, .3, .35], true);
    if (i % 2 === (k > 0 ? 1 : 0)) { const c = [[9, .35, 1.1], [.4, 4.2, 8], [9, 2.6, .5]][Math.floor(r(0, 3))], y = r(9, 16); b(x - 1.6, x - .3, y, y + 7, z + 3, z + 3.35, 7, c, true); }
    z += w; }
  for (let z = -10; z < 160; z += 22) for (const k of [-1, 1]) { S.box([k * 11.8 - .09, 0, z - .09], [k * 11.8 + .09, 8.6, z + .09], 4, undefined, true); S.box([Math.min(k * 11.8, k * 8.8), 8.6, z - .1], [Math.max(k * 11.8, k * 8.8), 8.75, z + .1], 4, undefined, true); S.box([k * 9.2 - .5, 8.5, z - .18], [k * 9.2 + .5, 8.6, z + .18], 7, [38, 21, 8], true); }
  return { len: 120, atlas: 2048, meshes: [G.done(), H.done(), S.done()] };
};
