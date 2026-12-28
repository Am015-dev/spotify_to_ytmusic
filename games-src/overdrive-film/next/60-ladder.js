/* LADDER: six named steps on top of BASE, `?step=0..6` (default 6, 0 = without this file).
   `FILM.ladder.step = n` switches while the game runs: same place, same second.
   1 geometry: finds the bare flat parts of the house walls near the player and puts doors, frames, ledges, balconies, signs and bricks on them. */
const LAD = FILM.ladder = { step: clamp(+(new URLSearchParams(location.search).get('step') ?? 6), 0, 6), st: { walls: 0, boxes: 0, scans: 0, ms: 0, max: 0 } };

/* ---- 1: detailed geometry ---- one block with cut edges and no back (18 triangles), placed many times: one draw call for everything, one more in the shadow map */
const LAD_WORDS = ['PLINSEL', 'KRUMPEL & CO', 'NOPPENHOF', 'WACKELWERK', 'TÜFTELEI', 'SCHNURPS', 'CAFÉ ZIPFEL', 'MURMELBAR', 'RADAU', 'KNETTEL', 'HOPPSA', 'FLITZGUMMI', 'NUDELOTTO', 'BRUMMEL', 'QUIRLIG', 'SOCKENEI'];
function LAD_block() {
  const P = [], C = [], N = [], f = [[-1, -1], [1, -1], [1, 1], [-1, 1]], v = (p, c, n) => { P.push(...p); C.push(...c); N.push(...n); };
  const quad = (a, b, c, d) => { for (const q of [a, b, c, a, c, d]) v(...q); };
  const F = f.map(([x, y]) => [[x / 2, y / 2, 1], [-x, -y, 0], [0, 0, 1]]); quad(...F);
  for (let i = 0; i < 4; i++) { const a = f[i], b = f[(i + 1) % 4], n = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], m = [n[0] * .7071, n[1] * .7071, .7071];
    const at = (q, z, cx, cz, nn) => [[q[0] / 2, q[1] / 2, z], [cx ? -q[0] : 0, cx ? -q[1] : 0, cz], nn];
    quad(at(a, 0, 0, 0, n), at(b, 0, 0, 0, n), at(b, 1, 0, -1, n), at(a, 1, 0, -1, n)); quad(at(a, 1, 0, -1, m), at(b, 1, 0, -1, m), at(b, 1, 1, 0, m), at(a, 1, 1, 0, m)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCut', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const LAD_U = { uLadEye: { value: new THREE.Vector3() }, uLadNight: { value: 0 }, tLadSign: { value: null } };
function LAD_signs() {
  const [c, g] = cv(1024, 1024), col = [['#c8342a', '#fff4dc'], ['#1f5fa8', '#ffe07a'], ['#f2b52c', '#4a2a14'], ['#2f8a48', '#fff4dc'], ['#f4efe2', '#c8342a'], ['#3a3550', '#ffd9a0']];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  LAD_WORDS.forEach((w, i) => { const x = i % 2 * 512, y = (i >> 1) * 128, [b, t] = col[i * 5 % 6]; g.fillStyle = b; g.fillRect(x, y, 512, 128); g.strokeStyle = t; g.lineWidth = 7; g.strokeRect(x + 12, y + 12, 488, 104); g.fillStyle = t; let s = 76; do g.font = `900 ${s}px system-ui, sans-serif`; while (g.measureText(w).width > 440 && (s -= 4)); g.fillText(w, x + 256, y + 68); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const LAD_vert = sh => { Object.assign(sh.uniforms, LAD_U); sh.vertexShader = 'attribute vec3 aCut,aDim; attribute vec2 aKind; uniform vec3 uLadEye; varying vec4 vLad;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
  float ladC=min(.045,.22*min(aDim.x,min(aDim.y,aDim.z))),ladK=1.-smoothstep(aKind.y*.8,aKind.y,distance(instanceMatrix[3].xyz,uLadEye));
  vec3 transformed=(position*aDim+aCut*ladC)*ladK; vLad=vec4(position.xy+.5,aKind.x,normal.z);`); };
const LAD_mat = () => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }); m.name = 'ladder';
  m.onBeforeCompile = sh => { LAD_vert(sh); sh.fragmentShader = 'varying vec4 vLad; uniform sampler2D tLadSign; uniform float uLadNight;\n' + sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
  bool ladGlass=vLad.z>.5&&vLad.z<1.5; vec3 ladGlow=vec3(0.);
  if(vLad.z>9.5&&vLad.w>.9){ float i=floor(vLad.z-10.+.5); diffuseColor.rgb=texture2D(tLadSign,vec2((mod(i,2.)+vLad.x)*.5,1.-(floor(i/2.)+1.-vLad.y)/8.)).rgb; ladGlow=diffuseColor.rgb*uLadNight*1.2; }
  if(ladGlass){ float h=fract(sin(dot(floor(vLad.zz*991.)+diffuseColor.rg*77.,vec2(12.99,78.2)))*4375.5),c=step(abs(vLad.x-.5),.5-.16*step(.45,h)); diffuseColor.rgb=mix(vec3(.62,.50,.36),diffuseColor.rgb*(.45+.7*vLad.y),c); ladGlow=vec3(1.,.62,.28)*uLadNight*step(.35,h)*(.5+.5*c); }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  if(ladGlass)roughnessFactor=.07;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance+=ladGlow;'); };
  m.customProgramCacheKey = () => 'ladder'; return m; };

/* bare parts of one shape's walls, in metres of the placed thing. A flat upright area of ONE colour with nothing before it and no hole in it; kept as a table of cells of 40 cm */
const LAD_C = .4;
function* LAD_scan(g, sc, sy, mat, paint) {
  const P = g.attributes.position, I = g.index, T = (I ? I.count : P.count) / 3 | 0, uv = !paint && mat.map && g.attributes.uv, col = g.attributes.color, G = new Map(), A = new Float32Array(T * 9);
  for (let t = 0; t < T; t++) {
    let u0 = 9, u1 = -9, w0 = 9, w1 = -9, cs = 0;
    for (let k = 0; k < 3; k++) { const i = I ? I.getX(t * 3 + k) : t * 3 + k; A[t * 9 + k * 3] = P.getX(i) * sc; A[t * 9 + k * 3 + 1] = P.getY(i) * sy; A[t * 9 + k * 3 + 2] = P.getZ(i) * sc; if (uv) { const x = uv.getX(i), y = uv.getY(i); u0 = Math.min(u0, x); u1 = Math.max(u1, x); w0 = Math.min(w0, y); w1 = Math.max(w1, y); } if (col && !k) cs = (col.getX(i) * 31 | 0) * 1024 + (col.getY(i) * 31 | 0) * 32 + (col.getZ(i) * 31 | 0); }
    const o = t * 9, ax = A[o + 3] - A[o], ay = A[o + 4] - A[o + 1], az = A[o + 5] - A[o + 2], bx = A[o + 6] - A[o], by = A[o + 7] - A[o + 1], bz = A[o + 8] - A[o + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz); if (l < .05 || Math.abs(ny) > .05 * l) continue;
    if (uv && Math.min(u1 - u0, w1 - w0) > .02) continue;   // a painted picture, not a plain wall (colour strips run in one direction)
    const d = (nx * A[o] + nz * A[o + 2]) / l, dk = Math.round(d / .06), key = q => mod(Math.round(Math.atan2(nx, nz) * 28.648), 180) + '|' + q + '|' + cs + (uv ? '|' + (u0 * 16 | 0) + '|' + (w0 * 4 | 0) : '');
    let e = G.get(key(dk)) || G.get(key(dk - 1)) || G.get(key(dk + 1)); if (!e) G.set(key(dk), e = { nx: nx / l, nz: nz / l, d, a: 0, L: [], uv: uv ? [u0, w0] : null, i: I ? I.getX(t * 3) : t * 3 }); e.a += l / 2; e.L.push(t);
    if (!(t & 4095) && t) yield;
  }
  const out = [];
  for (const e of [...G.values()].filter(e => e.a > 14).sort((a, b) => b.a - a.a).slice(0, 160)) {
    const tx = e.nz, tz = -e.nx; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const t of e.L) for (let k = t * 9; k < t * 9 + 9; k += 3) { const u = A[k] * tx + A[k + 2] * tz, v = A[k + 1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    if (u1 - u0 < 2.8 || v1 - v0 < 2.8 || u1 - u0 > 400) continue;
    const w = Math.round((u1 - u0) / LAD_C), h = Math.min(Math.round((v1 - v0) / LAD_C), 180), B = new Uint8Array(w * h);
    const fill = (t, val) => { const o = t * 9, x = [0, 3, 6].map(k => (A[o + k] * tx + A[o + k + 2] * tz - u0) / LAD_C), y = [1, 4, 7].map(k => (A[o + k] - v0) / LAD_C);
      const bw = Math.max(...x) - Math.min(...x), bh = Math.max(...y) - Math.min(...y), solid = !val && (bw < 3 || bh < 3), D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (!solid && Math.abs(D) < 1e-6) return;
      for (let j = Math.max(0, Math.floor(Math.min(...y))); j < Math.min(h, Math.ceil(Math.max(...y))); j++) for (let i = Math.max(0, Math.floor(Math.min(...x))); i < Math.min(w, Math.ceil(Math.max(...x))); i++) {
        if (!solid) { const px = i + .5, py = j + .5, a = ((x[1] - px) * (y[2] - py) - (x[2] - px) * (y[1] - py)) / D, b = ((x[2] - px) * (y[0] - py) - (x[0] - px) * (y[2] - py)) / D; if (a < -.001 || b < -.001 || a + b > 1.001) continue; } B[j * w + i] = val; } };
    for (const t of e.L) fill(t, 1);
    const own = new Set(e.L);
    for (let t = 0; t < T; t++) { const o = t * 9, a = A[o] * e.nx + A[o + 2] * e.nz - e.d, b = A[o + 3] * e.nx + A[o + 5] * e.nz - e.d, c = A[o + 6] * e.nx + A[o + 8] * e.nz - e.d, hi = Math.max(a, b, c), lo = Math.min(a, b, c);
      if (lo > 1.3 || hi < -.012 || own.has(t) || hi < .012 && lo < -.012) continue; fill(t, 0); if (!(t & 16383) && t) yield; }
    const S = new Int32Array((w + 1) * (h + 1)); let n = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { n += B[j * w + i]; S[(j + 1) * (w + 1) + i + 1] = B[j * w + i] + S[j * (w + 1) + i + 1] + S[(j + 1) * (w + 1) + i] - S[j * (w + 1) + i]; }
    if (n * LAD_C * LAD_C > 10) for (let k = Math.ceil(w / 65), q = 0; q < k; q++) { const o = Math.round(w * q / k); out.push({ nx: e.nx, nz: e.nz, d: e.d, u0: u0 + o * LAD_C, v0, w: Math.round(w * (q + 1) / k) - o, h, S, o, row: w + 1, uv: e.uv, i: e.i, paint }); }   // a long wall becomes a row of houses, each on its own ground
    yield;
  }
  return out;
}
const LAD_free = (W, a, b, c, d) => { const w = W.row, o = W.o; let i0 = Math.floor((a - W.u0) / LAD_C + .02), i1 = Math.ceil((b - W.u0) / LAD_C - .02); const j0 = Math.floor((c - W.v0) / LAD_C + .02), j1 = Math.ceil((d - W.v0) / LAD_C - .02); if (i0 < 0 || j0 < 0 || i1 > W.w || j1 > W.h || i1 <= i0 || j1 <= j0) return false; i0 += o; i1 += o; return W.S[j1 * w + i1] - W.S[j0 * w + i1] - W.S[j1 * w + i0] + W.S[j0 * w + i0] === (i1 - i0) * (j1 - j0); };
/* is there a house (one of the game's own solid boxes) at this place? */
function LAD_house(x, z, y) { const L = HUB.grid && HUB.grid.get(Math.floor(x / 40) * 10000 + Math.floor(z / 40)); if (L) for (const b of L) { if ((b.h ?? b.rt ?? 999) < y) continue; let dx = x - b.x, dz = z - b.z; if (b.c != null) { const q = dx * b.c - dz * b.s; dz = dx * b.s + dz * b.c; dx = q; } if (Math.abs(dx) < b.hw + .1 && Math.abs(dz) < b.hd + .1) return true; } return false; }
const LAD_pix = new Map();
function LAD_colour(mat, g, W) {   // the wall's own colour, to choose trimmings that stand out from it
  const c = mat.color.clone(); if (g.attributes.color) { const a = g.attributes.color; c.multiply(new THREE.Color(a.getX(W.i), a.getY(W.i), a.getZ(W.i))); }
  const im = W.uv && mat.map.image; if (im && im.width) { try { let D = LAD_pix.get(im); if (!D) { const [k, x] = cv(im.width, im.height); x.drawImage(im, 0, 0); LAD_pix.set(im, D = x.getImageData(0, 0, im.width, im.height)); } const x = Math.min(D.width - 1, mod(W.uv[0], 1) * D.width + 1 | 0), y0 = mod(W.uv[1], 1), y = clamp((mat.map.flipY ? 1 - y0 : y0) * D.height | 0, 0, D.height - 1), o = (y * D.width + x) * 4; c.multiply(new THREE.Color().setRGB(D.data[o] / 255, D.data[o + 1] / 255, D.data[o + 2] / 255, THREE.SRGBColorSpace)); } catch (e) { } }
  return c;
}
const LAD_ACC = ['#c8342a', '#f2b52c', '#1f5fa8', '#2f8a48', '#e07a2c', '#7a4a9a'].map(c => new THREE.Color(c)), LAD_WHITE = new THREE.Color('#f1ece0'), LAD_DARK = new THREE.Color('#3c4048'), LAD_GLASS = new THREE.Color('#27465e'), LAD_WOOD = new THREE.Color('#7a4c2a');
/* one bare wall of one placed house -> list of blocks. m = its place in the world (turned round the upright only) */
function LAD_dress(W, m, base) {
  const e = m.elements, k = Math.hypot(e[0], e[1], e[2]), cs = e[0] / k, sn = -e[2] / k, nx = W.nx * cs + W.nz * sn, nz = -W.nx * sn + W.nz * cs, tx = nz, tz = -nx, ox = e[12] + nx * W.d, oz = e[14] + nz * W.d, oy = e[13];
  const at = (u, out = 0) => [ox + tx * u + nx * out, oz + tz * u + nz * out], u1 = W.u0 + W.w * LAD_C, v1 = W.v0 + W.h * LAD_C, wid = u1 - W.u0, um = (W.u0 + u1) / 2;
  const gy = u => { const q = at(u, .6); return groundY(q[0], q[1]) - oy; }, gs = [gy(W.u0 + .3), gy(um), gy(u1 - .3)], g0 = Math.max(Math.min(...gs), W.v0), g1 = Math.max(...gs, W.v0);   // a house on its own base starts at the base
  if (v1 - g1 < 4 || W.v0 > g1 + 40) return null;
  const mid = Math.max(W.v0 + 1, g1 + 1); if (![.2, .5, .8].some(f => { const q = at(W.u0 + wid * f, -.7); return LAD_house(q[0], q[1], oy + mid); })) return null;
  const open = u => { const q = at(u, .9); return !LAD_house(q[0], q[1], oy + g1 + 2); };
  const seed = Math.abs(Math.round(ox * 7.3 + oz * 13.7 + nx * 31)) | 0, r = mul(seed + 1), lum = base.r * .3 + base.g * .59 + base.b * .11, trim = lum > .42 ? base.clone().multiplyScalar(.42) : LAD_WHITE, frame = lum > .55 ? LAD_DARK : LAD_WHITE, acc = LAD_ACC[(r() * 6) | 0], acc2 = LAD_ACC[(r() * 6) | 0], tone = f => base.clone().multiplyScalar(f);
  const M = [], D = [], K = [], C = [], X = new THREE.Matrix4(), R = new THREE.Matrix4();
  const put = (u, v, w, h, d, c, o = 0, far = 150, kind = 0, tilt = 0) => { X.set(tx, 0, nx, ox + tx * u + nx * o, 0, 1, 0, oy + v, tz, 0, nz, oz + tz * u + nz * o, 0, 0, 0, 1); if (tilt) X.multiply(R.makeRotationX(tilt)); M.push(...X.elements); D.push(w, h, d); K.push(kind, far); C.push(c.r, c.g, c.b); };
  const runs = (a, b, min) => { const o = []; let s = null; for (let i = 0; i <= W.w; i++) { const u = W.u0 + i * LAD_C, f = i < W.w && LAD_free(W, u, u + LAD_C, a, b); if (f && s == null) s = u; if (!f && s != null) { if (u - s >= min) o.push([s, u]); s = null; } } return o; };
  const win = (u, v, w, h, c, rich, o = 0) => { put(u, v, w + .36, h + .36, .13, c, o, 260); put(u, v, w, h, .17, LAD_GLASS, o, 260, 1); put(u, v - h / 2 - .2, w + .7, .2, .42, c, o);
    if (rich) { put(u, v, .12, h, .25, c, o, 85); put(u, v + h * .16, w, .12, .25, c, o, 85); put(u, v + h / 2 + .26, w + .6, .24, .32, trim, o); } };
  /* ground floor and the bays above it */
  const G = 4.2, F = 3.9, n = Math.max(1, Math.round(wid / 4.3)), bw = wid / n, bal = (r() * n) | 0, sty = (r() * 3) | 0; let door = 0, sign = 0;
  if (W.paint) for (const [a, b] of runs(g1, g1 + G, 3)) if (open((a + b) / 2)) put((a + b) / 2, (g0 + g1 + G) / 2, b - a, G + g1 - g0, .07, tone(.8), 0, 260);   // painted halls: a real ground floor over the painted one
  for (let i = 0; i < n; i++) { const u = W.u0 + bw * (i + .5); if (!open(u)) continue; const g = Math.max(gy(u), W.v0);
    if (LAD_free(W, u - 1.35, u + 1.35, g + .1, g + 3.3)) { const q = r();
      if (!door && i >= (n - 1) / 3 || q < .14) { door++;   // door: step, frame, two leaves with panes, lamp, roof on brackets
        put(u, g + .12, 2.9, .5, .95, LAD_DARK); put(u, g + 1.75, 2.4, 3.0, .22, frame); put(u, g + 1.6, 1.96, 2.7, .28, acc);
        for (const s of [-1, 1]) { put(u + s * .5, g + 2.15, .68, 1.1, .32, LAD_GLASS, 0, 90, 1); put(u + s * .5, g + .95, .68, .8, .33, acc.clone().multiplyScalar(.75), 0, 80); put(u + s * .1, g + 1.5, .07, .5, .42, LAD_WHITE, 0, 60); put(u + s * 1.5, g + 2.55, .26, .42, .36, LAD_WHITE, 0, 110, 2); }
        put(u, g + 3.42, 3.1, .28, 1.35, trim);
      } else if (q < .62) { const w = Math.min(bw - .7, 3.4);   // shop: low wall, wide pane, bars, striped awning
        put(u, g + .4, w + .3, .8, .3, acc2); put(u, g + 1.72, w + .3, 1.95, .14, frame); put(u, g + 1.72, w, 1.7, .18, LAD_GLASS, 0, 150, 1); for (const f of [-.25, .25]) put(u + w * f, g + 1.72, .1, 1.7, .26, frame, 0, 85);
        const s = 5, a = q < .4 ? acc : acc2; for (let j = 0; j < s; j++) put(u + (j - 2) * (w + .5) / s, g + 3.12, (w + .5) / s, .12, 1.45, j % 2 ? LAD_WHITE : a, .02, 150, 0, .42); put(u, g + 3.24, w + .6, .2, .3, trim);
      } else if (q < .78) { put(u, g + 1.5, 3.0, 3.0, .16, trim); for (let j = 0; j < 6; j++) put(u, g + .3 + j * .46, 2.6, .42, .24, LAD_WHITE, 0, 120);   // roller gate
      } else { win(u, g + 1.95, 1.7, 1.9, frame, true); put(u, g + .72, 1.9, .42, .55, LAD_WOOD); for (const f of [-.6, 0, .6]) put(u + f, g + 1.05, .42, .4, .42, r() < .5 ? LAD_ACC[3] : acc, .06, 80); }   // window with a flower box
    }
    if (W.paint) { const t = v1 - .9, v = g1 + G + .5; if ((i + seed) % 2 || t - v < 3 || !LAD_free(W, u - 1.7, u + 1.7, v, t)) continue;   // and bay windows, one storey over the other
      put(u, (v + t) / 2, 3.3, t - v, .6, tone(1.12), 0, 260); put(u, v - .1, 3.6, .3, .8, trim); put(u, t, 3.7, .3, .85, trim); for (let y = v + 1.7, j = 0; y + 1.4 < t; y += 3.3, j++) win(u, y, 2.3, 1.9, frame, j < 2, .6); continue; }
    for (let j = 0; j < 15; j++) { const v = g1 + G + F * (j + .5); if (v + 1.6 > v1) break; if (v - 1.3 < W.v0 || !LAD_free(W, u - 1.35, u + 1.35, v - 1.5, v + 1.5)) continue; const rich = j < 3;
      if ((i === bal || i === n - 1 - bal) && LAD_free(W, u - 1.6, u + 1.6, v - 1.7, v + 1.5)) {   // balcony
        win(u, v, 2.1, 2.5, frame, false); put(u, v - 1.55, 3.3, .26, 1.3, trim); if (rich) for (let s = -3; s <= 3; s++) put(u + s * .47, v - .92, .13, .82, .13, LAD_WHITE, 1.1, 100); else put(u, v - .92, 3, .82, .1, acc, 1.15); put(u, v - .48, 3.1, .14, .2, acc, 1.08); for (const s of [-1.5, 1.5]) put(u + s, v - .48, .14, .14, 1.2, acc, 0, 110);
      } else { win(u, v, sty === 2 ? 2.5 : sty ? 1.7 : 2.0, sty === 1 ? 2.3 : 2.1, frame, rich); if (rich && sty === 1) for (const s of [-1, 1]) put(u + s * 1.32, v, .5, 2.3, .16, acc); if (rich && r() < .13) { put(u, v - .62, .95, .6, .75, LAD_WHITE); put(u, v - .62, .5, .42, .79, LAD_DARK, 0, 90); } }
    } }
  /* bands: plinth, ledge over the ground floor, thin ledges, cornice */
  const band = (v, h, d, c, min = 3) => { if (v - h / 2 < W.v0 || v + h / 2 > v1) return; for (const [a, b] of runs(v - h / 2, v + h / 2, min)) if (open((a + b) / 2)) put((a + b) / 2, v, b - a, h, d, c, 0, 170); };
  for (const [a, b] of runs(g1, g1 + .4, 2)) if (open((a + b) / 2)) put((a + b) / 2, (g0 + g1) / 2, b - a, g1 - g0 + 1, .16, tone(.45), 0, 170);
  band(g1 + G, .4, .42, trim); band(g1 + G - .3, .2, .24, frame); for (let j = 1; j < 15; j++) if (W.paint ? g1 + G + F * j < v1 - 2 : sty !== 1 || j % 3 === 0) band(g1 + G + F * j, .22, .2, j % 3 ? tone(.7) : trim); { band(v1 - .25, .4, .5, trim); band(v1 - .6, .2, .28, frame); }
  /* corner bricks, rain pipe, single proud bricks, boards with words */
  for (const s of [0, 1]) for (let v = Math.max(W.v0, g1), j = 0; v + .96 < Math.min(v1, g1 + 32); v += .96, j++) { const w = j % 2 ? 1.28 : .8, a = s ? u1 - w : W.u0; if (LAD_free(W, a, a + w, v, v + .96)) put(a + w / 2, v + .48, w, .92, .13, tone(j % 2 ? .7 : 1.2), 0, 130); }
  { const u = W.u0 + 1.75; if (wid > 9 && open(u) && LAD_free(W, u - .2, u + .2, Math.max(W.v0, g1), Math.min(v1, g1 + G - .5))) { const t = Math.min(v1, g1 + 22); put(u, (g1 + t) / 2, .2, t - g1, .34, LAD_DARK, 0, 110); for (let v = g1 + 1; v < t; v += 3.3) put(u, v, .42, .16, .4, LAD_WHITE, 0, 80); } }
  for (let j = 0, N = Math.min(70, wid * Math.min(v1 - g1, 24) / 9); j < N; j++) { const u = W.u0 + .5 + Math.floor(r() * (wid - 1) / .64) * .64, v = g1 + .24 + Math.floor(r() * Math.min(v1 - g1 - .5, 24) / .48) * .48; if (LAD_free(W, u - .5, u + .5, v - .3, v + .3)) put(u, v, .92, .44, .09, tone(r() < .5 ? .72 : 1.22), 0, 75); }
  for (let i = 0; i < 2 && wid > 7; i++) { const w = Math.min(5, wid * .5), u = W.u0 + wid * (i ? .78 : .3), v = g1 + G + .28, a = 10 + ((r() * 16) | 0); if (i && wid < 18 || !open(u) || !LAD_free(W, u - w / 2, u + w / 2, v - .6, v + .6)) continue; put(u, v, w, w / 4, .62, trim, 0, 170, a); sign++; }
  for (let i = 0; i < Math.min(3, wid / 12); i++) { const u = W.u0 + bw * Math.round((i + .5) / Math.min(3, Math.ceil(wid / 12)) * n), v = g1 + G + 2.6; if (u < W.u0 + 1 || u > u1 - 1 || !open(u) || !LAD_free(W, u - .3, u + .3, v - 1, v + 1)) continue;   // stands out from the wall: read while driving along the street
    put(u, v + .75, .14, .14, 1.9, LAD_DARK); const a = 10 + ((r() * 16) | 0); for (const s of [-1, 1]) { const q = X.set(nx * -s, 0, tx * s, ox + tx * u + nx * 1.55, 0, 1, 0, oy + v, nz * -s, 0, tz * s, oz + tz * u + nz * 1.55, 0, 0, 0, 1); M.push(...q.elements); D.push(2.6, 1, .1); K.push(a, 150); C.push(trim.r, trim.g, trim.b); } }
  const N = K.length / 2; if (!N) return null; const I = [...Array(N).keys()].sort((a, b) => K[b * 2 + 1] - K[a * 2 + 1]), pick = (A, s) => { const o = new Float32Array(N * s); I.forEach((i, j) => { for (let q = 0; q < s; q++) o[j * s + q] = A[i * s + q]; }); return o; };   // what is seen from farthest comes first
  return { city: HUB.grp, t: 0, x: ox + tx * um, z: oz + tz * um, nx, nz, r: wid / 2, n: N, M: pick(M, 16), D: pick(D, 3), K: pick(K, 2), C: pick(C, 3) };
}
/* the game's halls are boxes with painted windows, all in a few big shapes whose numbers it throws away after loading: note place and colour of each box before that */
const LAD_BOX = [];
SM_upload = (f => function () { if (LAD.step > 0 && HUB.grp) HUB.grp.traverse(o => { const k = o.isMesh && !o.isInstancedMesh && HUB.BM && Object.keys(HUB.BM).find(k => HUB.BM[k] === o.material), P = o.geometry && o.geometry.attributes.position; if (!k || k === 'glass' || k === 'roof' || k === 'plain' || !P || !P.array || o.geometry.index || P.count % 36) return;
  const C = o.geometry.attributes.color, p = P.array.slice(), c = C && C.array.slice(); o.updateMatrixWorld();
  for (let i = 0; i < P.count; i += 36) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p.subarray(i * 3, i * 3 + 108), 3)); if (c) q.setAttribute('color', new THREE.BufferAttribute(c.subarray(i * 3, i * 3 + 108), 3)); q.computeBoundingSphere(); const s = q.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); LAD_BOX.push({ g: q, x: s.x, z: s.z, r: q.boundingSphere.radius, o, w: null }); } }); return f.apply(this, arguments); })(SM_upload);
/* keeps the set round the player: a few milliseconds a picture */
const LAD_G = { shapes: new WeakMap(), done: new Map(), hosts: [], hostT: -1e9, on: [], job: null, im: null, cx: 1e9, cz: 0, MAX: 7000 };
function LAD_hosts() { const L = []; const bad = o => { const u = o.userData; return u.sky || u.keep || o === LAD_G.im; };
  (HUB.grp || scene).traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || bad(o)) return; const m = o.material, g = o.geometry; if (!m || !m.isMeshStandardMaterial || m.transparent || !g.attributes.position || g.attributes.position.count > 90000) return; if (!g.boundingSphere) { if (!MEMF_ha(g)) return; g.computeBoundingSphere(); } if (!g.boundingSphere) return; L.push(o); }); return L; }
function* LAD_look() {
  const x = RO.x, z = RO.z, R = 260, on = [], m = new THREE.Matrix4(), t0 = performance.now(); let k = 0;
  if (t0 - LAD_G.hostT > 6000) { LAD_G.hosts = LAD_hosts(); LAD_G.hostT = t0; yield; }
  for (const o of LAD_G.hosts) { if (!(++k & 255)) yield; let q = o; while (q && q.visible) q = q.parent; if (q || !o.parent) continue; const g = o.geometry, s = g.boundingSphere, N = o.isInstancedMesh ? o.count : 1;
    for (let i = 0; i < N; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
      const e = m.elements, sc = Math.hypot(e[0], e[1], e[2]), sy = e[5], r = s.radius * Math.max(sc, sy); if (r < 5.5 || sy <= 0 || Math.abs(e[1]) + Math.abs(e[4]) + Math.abs(e[6]) > .01 * sc || Math.abs(Math.hypot(e[8], e[9], e[10]) - sc) > .02 * sc) continue;
      const c = s.center, cx = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12] - x, cz = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14] - z; if (cx * cx + cz * cz > (R + r) * (R + r)) continue;
      const key = g.id + '|' + Math.round(e[12] * 4) + '|' + Math.round(e[13] * 4) + '|' + Math.round(e[14] * 4); let w = LAD_G.done.get(key);
      if (!w) { if (!MEMF_ha(g)) continue; const mm = m.clone(); let S = LAD_G.shapes.get(g); if (!S) LAD_G.shapes.set(g, S = {}); const sk = sc.toFixed(2) + '|' + sy.toFixed(1); if (!S[sk]) { S[sk] = yield* LAD_scan(g, sc, sy, o.material); LAD.st.scans++; }
        w = []; for (const W of S[sk]) { const b = LAD_dress(W, mm, LAD_colour(o.material, g, W)); if (b) w.push(b); yield; } LAD_G.done.set(key, w); }
      for (const b of w) { b.t = t0; on.push(b); } } }
  for (const b of LAD_BOX) { if (!(++k & 1023)) yield; if (b.r < 5 || Math.hypot(b.x - x, b.z - z) > R + b.r || b.o.parent !== HUB.grp) continue; if (!b.w) { b.w = []; const S = yield* LAD_scan(b.g, 1, 1, b.o.material, true); for (const W of S) { const d = LAD_dress(W, b.o.matrixWorld, LAD_colour(b.o.material, b.g, W)); if (d) b.w.push(d); } yield; } for (const d of b.w) { d.t = t0; on.push(d); } }
  for (const b of LAD_G.on) if (b.t !== t0 && t0 - b.t < 20000 && b.city === HUB.grp && Math.hypot(b.x - x, b.z - z) < R + b.r) on.push(b);   // the game hides what is behind the camera: its walls keep their things for a while
  LAD_G.on = on;
}
function LAD_pack() {   // nearest walls first, until the list of blocks is full
  const x = RO.x, z = RO.z, im = LAD_G.im, a = im.geometry.attributes, max = [7000, 5500, 4000, 2200][FILM.q] || 4000; let n = 0, w = 0;
  for (const b of LAD_G.on) b.q = Math.hypot(b.x - x, b.z - z) - b.r; LAD_G.on.sort((p, q) => p.q - q.q);
  for (const b of LAD_G.on) { if ((x - b.x) * b.nx + (z - b.z) * b.nz < -25) continue; let c = b.n; while (c && b.K[c * 2 - 1] < b.q - 20) c--; if (!c) continue; c = Math.min(c, max - n); if (c <= 0) break;   // walls that look away and blocks too small at this distance stay out
    im.instanceMatrix.array.set(b.M.subarray(0, c * 16), n * 16); im.instanceColor.array.set(b.C.subarray(0, c * 3), n * 3); a.aDim.array.set(b.D.subarray(0, c * 3), n * 3); a.aKind.array.set(b.K.subarray(0, c * 2), n * 2); n += c; w++; }
  for (const q of [im.instanceMatrix, im.instanceColor, a.aDim, a.aKind]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; } im.count = n; LAD.st.walls = w; LAD.st.boxes = n;
}
function LAD_tick() {
  const G = LAD_G, on = state === 'roam' && RO.on && HUB.grp && LAD.step > 0; if (G.im) G.im.visible = !!on; if (!on) return;
  if (!G.im) { const N = G.MAX, g = LAD_block(); g.setAttribute('aDim', new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2)); LAD_U.tLadSign.value = LAD_signs();
    const im = G.im = new THREE.InstancedMesh(g, LAD_mat(), N); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.name = 'ladder'; im.userData.keep = 1; im.raycast = () => { };
    im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); im.customDepthMaterial.onBeforeCompile = LAD_vert; }
  if (G.im.parent !== scene) scene.add(G.im);
  LAD_U.uLadEye.value.copy(camera.position); LAD_U.uLadNight.value = FILM.light.night;
  const t0 = performance.now(), lim = G.on.length ? 3 : 12;
  if (!G.job && (Math.hypot(RO.x - G.cx, RO.z - G.cz) > 14 || t0 - G.t > 2500)) { G.job = LAD_look(); G.cx = RO.x; G.cz = RO.z; }
  if (G.job) { while (performance.now() - t0 < lim) if (G.job.next().done) { G.job = null; G.t = performance.now(); LAD_pack(); break; } const d = performance.now() - t0; LAD.st.ms = LAD.st.ms * .95 + d * .05; LAD.st.max = Math.max(LAD.st.max, d); }
}
LAD.reset = () => { LAD_G.done.clear(); for (const b of LAD_BOX) b.w = null; LAD_G.job = null; LAD_G.cx = 1e9; };
if (LAD.step > 0) composer.render = (f => function () { try { LAD_tick(); } catch (e) { if (!LAD.err) console.error('film ladder', LAD.err = e); } return f.apply(this, arguments); })(composer.render);
