/* LADDER: six named steps on top of BASE, `?step=0..6` (default 6, 0 = without this file).
   `FILM.ladder.step = n` switches while the game runs: same place, same second.
   1 geometry: finds the bare flat parts of the house walls near the player and puts doors, frames, ledges, balconies, signs and bricks on them.
   2 wear: patches of a metre and more, dirt streaks down the walls, worn and fresh bricks, mended road slabs, oil and dust. Big enough to be seen while driving.
   3 contact: dark corners and dark ground where things stand (worked out from the depth picture at half size).
   4 light on its way: rays past houses and trees towards the sun, low dust in the street, dust behind the wheels.
   5 mirrors: only in puddles and on the own car; dry road, walls and grass stop shining.
   6 glow: lamps, neon and boost glow, the film curve lets the brightest parts run out softly. */
const LAD = FILM.ladder = { step: clamp(+(new URLSearchParams(location.search).get('step') ?? 6), 0, 6), st: { walls: 0, boxes: 0, scans: 0, ms: 0, max: 0 } };

/* ---- 2, 5, 6 in the shader library, after BASE's own pieces ---- one array for all materials: step, -, night, - */
const LAD_S = new Float32Array([LAD.step, 0, 0, 0]);
if (LAD.step > 0) {
  for (const k of ['physical', 'basic']) THREE.ShaderLib[k].uniforms.uLad = { value: LAD_S };
  const C = THREE.ShaderChunk; C.fog_pars_fragment += '\nuniform vec4 uLad;';
  C.normal_fragment_maps += `
#if defined( STANDARD ) && defined( USE_FOG ) && defined( OPAQUE ) && ! defined( FILM_GLASS )
if(uLad.x>1.5){
#ifdef FILM_ROAD
  vec2 w=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz; float dry=1.-fmPud; vec2 c=floor(w/vec2(3.84,5.12)); float h=fmH(c+7.),b,e; if(FMX<1.5){ b=fmFbm(w*.31+17.); e=fmFbm(w*.17+41.); }else{ b=fmN(w*.26+17.)*.74+.13; e=1.-b; }
  float slab=h>.84?1.5:h<.15?.62:1.,oil=smoothstep(.57,.63,b),dust=smoothstep(.50,.66,e);
  diffuseColor.rgb*=mix(1.,slab,dry); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.225,.165),dust*.42*dry); diffuseColor.rgb*=1.-dry*oil*.52;
  roughnessFactor=mix(roughnessFactor,mix(mix(roughnessFactor,.78,dust*.8),.20,oil*.8),dry);
#else
  #ifdef LADDER
  if(vLad.z<.5)
  #endif
  { vec3 dx=dFdx(vFilm),dy=dFdy(vFilm),a=abs(cross(dx,dy)),up=(vec4(normal,0.)*viewMatrix).xyz; vec2 u=a.y>a.x&&a.y>a.z?vFilm.xz:a.x>a.z?vFilm.zy:vFilm.xy; float px=max(length(dFdx(u)),length(dFdy(u))),f=FMX<1.5?smoothstep(.9,.2,px):smoothstep(.4,.15,px),wall=step(abs(up.y),.4); if(f>.01){
    bool fine=FMX<1.5; float big=fine?fmN(u*.31+3.)*.62+fmN(u*1.05+9.)*.38:fmN(u*.42+3.)*.85+.08,run=wall<.5?.5:fine?fmN(vec2(u.x*2.1,u.y*.13)+5.)*.6+fmN(vec2(u.x*5.3,u.y*.42))*.4:fmN(vec2(u.x*2.6,u.y*.16)+5.)*.85+.08,pale=smoothstep(.57,.61,big)*mix(.3,1.,wall),dirt=smoothstep(.55,.63,mix(1.-big,run,wall*.7))*mix(.6,1.,wall),l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),br=fmH(floor(u/vec2(1.92,.96))+3.);
    #ifdef LAD_CAR
    pale*=.25; dirt*=.6;   // the own car stays the cleanest and warmest thing
    #endif
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l),diffuseColor.rgb,.8)*1.22+.02,pale*.75*f); diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.50,.44),dirt*.8*f); if(wall>.5&&br>.86)diffuseColor.rgb*=mix(1.,br>.93?1.22:.74,f*smoothstep(.45,.15,px));
    roughnessFactor=mix(roughnessFactor,mix(mix(.16,.72,pale),.85,dirt),f*.8); } }
#endif
}
#endif
#if defined( STANDARD ) && defined( USE_FOG ) && defined( OPAQUE )
float ladEnv=1.;
if(uLad.x>4.5){
#if defined( FILM_ROAD )
  ladEnv=mix(.12,1.7,fmPud); roughnessFactor=mix(max(roughnessFactor,.7),.03,fmPud); diffuseColor.rgb*=1.-.35*fmPud;
#elif defined( LAD_CAR )
  ladEnv=2.1; roughnessFactor=min(roughnessFactor,.09);
#elif ! defined( FILM_GLASS )
  #ifdef LADDER
  if(vLad.z<.5)
  #endif
  { ladEnv=.35; roughnessFactor=max(roughnessFactor,.55); }
#endif
}
#endif`;
  C.normal_fragment_maps = C.normal_fragment_maps.replace('big=fmFbm(w*.045+3.)', 'big=FMX<1.5?fmFbm(w*.045+3.):fmN(w*.045+3.)*.62+fmN(w*.13+7.)*.38').replace('(fmN(w*.9)-.5)*.10', '(FMX<1.5?(fmN(w*.9)-.5)*.10:0.)').replace('fmN(w*1.7+11.)*.6', '(FMX<1.5?fmN(w*1.7+11.):fmH(floor(w)))*.6');   // BASE's puddles in two sizes instead of four at quality 2 and 3: pays for the wear
  C.lights_fragment_maps += `
#if defined( RE_IndirectSpecular ) && defined( STANDARD ) && defined( USE_FOG ) && defined( OPAQUE )
  radiance*=ladEnv;
#endif`;
  C.fog_fragment = `#if ! defined( STANDARD )
  if(uLad.x>5.5){ float ladM=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)); gl_FragColor.rgb*=1.+(1.2+1.6*uLad.z)*smoothstep(1.45-.4*uLad.z,2.2,ladM); }
#endif
` + C.fog_fragment;
}

/* ---- 1: detailed geometry ---- one block with cut edges and no back (18 triangles), placed many times: one draw call for everything, one more in the shadow map */
const LAD_WORDS = ['PLINSEL', 'KRUMPEL & CO', 'NOPPENHOF', 'WACKELWERK', 'TÜFTELEI', 'SCHNURPS', 'CAFÉ ZIPFEL', 'MURMELBAR', 'RADAU', 'KNETTEL', 'HOPPSA', 'FLITZGUMMI', 'NUDELOTTO', 'BRUMMEL', 'QUIRLIG', 'SOCKENEI'];
function LAD_block() {
  const P = [], C = [], N = [], I = [], f = [[-1, -1], [1, -1], [1, 1], [-1, 1]], v = (p, c, n) => { P.push(...p); C.push(...c); N.push(...n); };
  const quad = (...q) => { const n = P.length / 3; for (const a of q) v(...a); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const F = f.map(([x, y]) => [[x / 2, y / 2, 1], [-x, -y, 0], [0, 0, 1]]); quad(...F);
  for (let i = 0; i < 4; i++) { const a = f[i], b = f[(i + 1) % 4], n = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], m = [n[0] * .7071, n[1] * .7071, .7071];
    const at = (q, z, cx, cz, nn) => [[q[0] / 2, q[1] / 2, z], [cx ? -q[0] : 0, cx ? -q[1] : 0, cz], nn];
    quad(at(a, 0, 0, 0, n), at(b, 0, 0, 0, n), at(b, 1, 0, -1, n), at(a, 1, 0, -1, n)); quad(at(a, 1, 0, -1, m), at(b, 1, 0, -1, m), at(b, 1, 1, 0, m), at(a, 1, 1, 0, m)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aCut', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const LAD_U = { uLadEye: { value: new THREE.Vector3() }, uLadNight: { value: 0 }, uLadNear: { value: 1 }, tLadSign: { value: null } };
function LAD_signs() {
  const [c, g] = cv(1024, 1024), col = [['#c8342a', '#fff4dc'], ['#1f5fa8', '#ffe07a'], ['#f2b52c', '#4a2a14'], ['#2f8a48', '#fff4dc'], ['#f4efe2', '#c8342a'], ['#3a3550', '#ffd9a0']];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  LAD_WORDS.forEach((w, i) => { const x = i % 2 * 512, y = (i >> 1) * 128, [b, t] = col[i * 5 % 6]; g.fillStyle = b; g.fillRect(x, y, 512, 128); g.strokeStyle = t; g.lineWidth = 7; g.strokeRect(x + 12, y + 12, 488, 104); g.fillStyle = t; let s = 76; do g.font = `900 ${s}px system-ui, sans-serif`; while (g.measureText(w).width > 440 && (s -= 4)); g.fillText(w, x + 256, y + 68); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const LAD_vert = sh => { Object.assign(sh.uniforms, LAD_U); sh.vertexShader = 'attribute vec3 aCut,aDim; attribute vec2 aKind; uniform vec3 uLadEye; uniform float uLadNear; varying vec4 vLad;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
  float ladC=min(.045,.22*min(aDim.x,min(aDim.y,aDim.z))),ladK=1.-smoothstep(aKind.y*.8,aKind.y,distance(instanceMatrix[3].xyz,uLadEye)/uLadNear);
  vec3 transformed=(position*aDim+aCut*ladC)*ladK; vLad=vec4(position.xy+.5,aKind.x,normal.z);`); };
const LAD_mat = () => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }); m.name = 'ladder'; m.defines.LADDER = '';
  m.onBeforeCompile = sh => { LAD_vert(sh); sh.fragmentShader = 'varying vec4 vLad; uniform sampler2D tLadSign; uniform float uLadNight;\n' + sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
  bool ladGlass=vLad.z>.5&&vLad.z<1.5; vec3 ladGlow=vec3(0.);
  if(vLad.z>9.5&&vLad.w>.9){ float i=floor(vLad.z-10.+.5); diffuseColor.rgb=texture2D(tLadSign,vec2((mod(i,2.)+vLad.x)*.5,1.-(floor(i/2.)+1.-vLad.y)/8.)).rgb; ladGlow=diffuseColor.rgb*uLadNight*1.2; }
  if(ladGlass){ float h=fract(sin(dot(floor(vLad.zz*991.)+diffuseColor.rg*77.,vec2(12.99,78.2)))*4375.5),c=step(abs(vLad.x-.5),.5-.16*step(.45,h)); diffuseColor.rgb=mix(vec3(.62,.50,.36),diffuseColor.rgb*(.45+.7*vLad.y),c); ladGlow=mix(vec3(1.,.47,.13),vec3(1.,.66,.34),fract(h*7.))*uLadNight*step(.35,h)*(.30+.45*c)*(.55+.6*vLad.y); diffuseColor.rgb*=1.-.7*uLadNight; }`)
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
const LAD_BOX = LAD.box = [];
SM_upload = (f => function () { if (LAD.step > 0 && HUB.grp) HUB.grp.traverse(o => { const k = o.isMesh && !o.isInstancedMesh && HUB.BM && Object.keys(HUB.BM).find(k => HUB.BM[k] === o.material), P = o.geometry && o.geometry.attributes.position; if (!k || k === 'glass' || k === 'roof' || k === 'plain' || !P || !P.array || o.geometry.index || P.count % 36) return;
  const C = o.geometry.attributes.color, p = P.array.slice(), c = C && C.array.slice(); o.updateMatrixWorld();
  for (let i = 0; i < P.count; i += 36) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p.subarray(i * 3, i * 3 + 108), 3)); if (c) q.setAttribute('color', new THREE.BufferAttribute(c.subarray(i * 3, i * 3 + 108), 3, C.normalized)); q.computeBoundingSphere(); const s = q.boundingSphere.center.clone().applyMatrix4(o.matrixWorld); LAD_BOX.push({ g: q, x: s.x, z: s.z, r: q.boundingSphere.radius, o, w: null }); } }); return f.apply(this, arguments); })(SM_upload);
/* keeps the set round the player: a few milliseconds a picture */
const LAD_G = { shapes: new WeakMap(), done: new Map(), hosts: [], hostT: -1e9, on: [], job: null, im: null, cx: 1e9, cz: 0, fx: 0, fz: 0, MAX: 7000 };
FILM.ladder.walls = () => LAD_G.on;   // 85-night.js hangs its signs on these walls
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
function LAD_pack() {   // nearest walls first. Phone: when the list would run over, every wall gives up its small things before a wall further on loses its windows (15 walls used up all 1,000, the 16th stood bare)
  const x = RO.x, z = RO.z, im = LAD_G.im, a = im.geometry.attributes, max = [7000, 5000, 1700, 1000][FILM.q] || 1700, near = LAD_U.uLadNear.value = FILM.q > 1 ? .7 : 1, steps = FILM.q > 1 ? [84, 100, 120, 150, 170, 260] : [0], see = [], e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1, fx = -e[8] / l, fz = -e[10] / l, side = Math.tan(camera.fov / 114.6) * camera.aspect * 1.15; let n = 0, w = 0; LAD_G.fx = fx; LAD_G.fz = fz;
  for (const b of LAD_G.on) b.q = Math.hypot(b.x - x, b.z - z) - b.r; LAD_G.on.sort((p, q) => p.q - q.q);
  for (const b of LAD_G.on) { if ((x - b.x) * b.nx + (z - b.z) * b.nz < -25) continue; const dx = b.x - e[12], dz = b.z - e[14], go = dx * fx + dz * fz; if (go < -b.r || Math.abs(dx * fz - dz * fx) - b.r - 10 > Math.max(0, go + b.r) * side) continue; b.c = b.n; see.push(b); }   // walls that look away or stand outside the view stay out
  for (const least of steps) { let all = 0; for (const b of see) { let c = b.c; while (c && (b.K[c * 2 - 1] * near < b.q - 20 || b.K[c * 2 - 1] < least)) c--; all += b.c = c; } if (all <= max) break; }   // blocks too small at this distance stay out; the list of a wall begins with what is seen from farthest
  for (const b of see) { const c = Math.min(b.c, max - n); if (!c) continue;
    im.instanceMatrix.array.set(b.M.subarray(0, c * 16), n * 16); im.instanceColor.array.set(b.C.subarray(0, c * 3), n * 3); a.aDim.array.set(b.D.subarray(0, c * 3), n * 3); a.aKind.array.set(b.K.subarray(0, c * 2), n * 2); n += c; w++; }
  for (const q of [im.instanceMatrix, im.instanceColor, a.aDim, a.aKind]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * q.itemSize); q.needsUpdate = true; } im.count = n; LAD.st.walls = w; LAD.st.boxes = n;
}
function LAD_tick() {
  const now = performance.now(), dt = Math.min(.05, (now - (LAD.t || now)) / 1000); LAD.t = now; LAD_S[0] = LAD.step; LAD_S[2] = FILM.light.night; FX.uniforms.uLadF.value = LAD.step >= 6 ? 1 : 0; LAD_finish(); LAD_mark(); LAD_dust(dt);
  const G = LAD_G, on = state === 'roam' && RO.on && HUB.grp && LAD.step > 0; if (G.im) G.im.visible = !!on; if (!on) return;
  if (!G.im) { const N = G.MAX, g = LAD_block(); g.setAttribute('aDim', new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aKind', new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2)); LAD_U.tLadSign.value = LAD_signs();
    const im = G.im = new THREE.InstancedMesh(g, LAD_mat(), N); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); im.count = 0; im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.name = 'ladder'; im.userData.keep = 1; im.raycast = () => { };
    im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); im.customDepthMaterial.onBeforeCompile = LAD_vert; }
  if (G.im.parent !== scene) scene.add(G.im);
  LAD_U.uLadEye.value.copy(camera.position); LAD_U.uLadNight.value = FILM.light.night;
  const t0 = performance.now(), lim = G.on.length ? 3 : 40;
  if (!G.job && (Math.hypot(RO.x - G.cx, RO.z - G.cz) > 14 || t0 - G.t > 2500)) { G.job = LAD_look(); G.cx = RO.x; G.cz = RO.z; }
  { const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; if (G.on.length && (-e[8] * G.fx - e[10] * G.fz) / l < .985) LAD_pack(); }   // the view has turned 10 degrees
  if (G.job) { while (performance.now() - t0 < lim) if (G.job.next().done) { G.job = null; G.t = performance.now(); LAD_pack(); break; } const d = performance.now() - t0; LAD.st.ms = LAD.st.ms * .95 + d * .05; LAD.st.max = Math.max(LAD.st.max, d); }
}

/* ---- 3 and 4: one picture of half size holds the dark corners (r), the rays towards the sun (g) and the low dust (b); BASE's own full size pass (far blur) lays them over the scene: a square of their own cost the size of the screen three times (four samples a point, then two copies) ---- */
const LAD_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LAD_fs = (fs, u) => new THREE.ShaderMaterial({ vertexShader: LAD_VS, fragmentShader: fs, uniforms: Object.fromEntries(u.map(k => [k, { value: null }])), depthTest: false, depthWrite: false, toneMapped: false });
const LAD_FAR = composer.passes.find(p => p.mix && p.down).mix;   // BASE's far blur, its full size square
const LAD_POST = {
  enabled: false, needsSwap: false, clear: false, renderToScreen: false, sc: new THREE.Scene(), cam: new THREE.Camera(), me: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), rt: new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }), px: new THREE.Vector2(), sun: new THREE.Vector3(), n: new THREE.Vector3(12, 8, 4), c: new THREE.Vector3(), t: 0,
  half: LAD_fs(`varying vec2 vUv; uniform sampler2D tD; uniform mat4 uInv,uCam; uniform vec2 uPrj,px; uniform vec3 uSunV,uSun; uniform float uStep,uT,uGround; uniform vec3 uN;
float H(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
vec3 P(vec2 uv){vec4 q=uInv*vec4(vec3(uv,texture2DLodEXT(tD,uv,0.).r)*2.-1.,1.);return q.xyz/q.w;}
void main(){ vec3 p=P(vUv); float z=-p.z,ao=1.,ray=0.,dust=0.,j=(mod((mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))*7.,16.)+.5)/16.;   // sixteen places in a square of four: the blur below takes them out again
  if(z<95.){ 
#if TAPS > 5
    vec3 a=P(vUv+vec2(px.x,0.))-p,b=p-P(vUv-vec2(px.x,0.)),c=P(vUv+vec2(0.,px.y))-p,d=p-P(vUv-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
#else
    vec3 n=normalize(cross(P(vUv+vec2(px.x,0.))-p,P(vUv+vec2(0.,px.y))-p));
#endif
    float o=0.;
    for(int i=0;i<TAPS;i++){ if(float(i)>=uN.x)break; float k=(float(i)+.5+j*.5)/uN.x,g=(float(i)*2.4+j*6.283); float R=mix(.12,1.3,k*k); vec2 s=vec2(cos(g),sin(g))*min(R/z*uPrj*.5,vec2(.045)); vec3 v=P(vUv+s)-p; float l=length(v); o+=max(0.,dot(n,v)/(l+.05)-.08)*smoothstep(1.7,.6,l); }
    ao=1.-min(1.,o/uN.x*5.2)*smoothstep(95.,50.,z); }
  if(uStep>3.5){ vec3 w=(uCam*vec4(p,1.)).xyz,e=uCam[3].xyz,v=w-e; float L=min(length(v),95.); v=normalize(v); vec3 A=normalize(cross(uSun,vec3(0.,1.,0.))),B=cross(A,uSun);
    if(uSunV.z<0.){ vec2 s=uSunV.xy/-uSunV.z*uPrj*.5+.5,q=(s-vUv); q*=min(1.,.75/max(length(q),1e-4)); float m=0.; for(int i=0;i<RAYS;i++){ if(float(i)>=uN.y)break; float k=(float(i)+j)/uN.y; vec2 t=vUv+q*k; m+=step(.99995,texture2DLodEXT(tD,clamp(t,0.,1.),0.).r)*(1.-k*.6); } ray=m/uN.y*pow(max(dot(v,uSun),0.),3.); }
    for(int i=0;i<DUST;i++){ if(float(i)>=uN.z)break; float t=L*(float(i)+j)/uN.z; vec3 q=e+v*t; vec2 b=vec2(dot(q,A),dot(q,B)); dust+=smoothstep(26.,2.,q.y-uGround)*smoothstep(.53,.62,BEAM)*smoothstep(13.,36.,t); } dust*=(.25+.75*L/95.)/uN.z*(.8+1.4*pow(max(dot(v,uSun),0.),2.)); }   // the pattern lies across the sunlight, so it stands in the air as beams
  gl_FragColor=vec4(ao,ray,dust,1.); }`, ['tD', 'uInv', 'uCam', 'uPrj', 'px', 'uSunV', 'uSun', 'uStep', 'uT', 'uGround', 'uN']),
  setSize(w, h) { this.rt.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.px.set(1 / Math.max(1, w >> 1), 1 / Math.max(1, h >> 1)); },
  go(R, m, to, u) { for (const k in u) m.uniforms[k].value = u[k]; this.me.material = m; R.setRenderTarget(to); R.render(this.sc, this.cam); },
  fit() { const q = FILM.q > 1 ? 5 : 12, d = this.half.defines; if (d.TAPS !== q) { d.TAPS = q; d.RAYS = Math.min(q, 8); d.DUST = q > 5 ? 4 : 3; d.BEAM = q > 5 ? 'N(b*.15+uT*.02)*.75+N(b*.5-uT*.03)*.25' : 'N(b*.15+uT*.02)*.86+.07'; this.half.needsUpdate = true; } },
  render(R, write, read) {
    this.fit();
    const d = this.half.defines, e = camera.projectionMatrix.elements, s = this.sun.copy(FILM.light.sun).transformDirection(camera.matrixWorldInverse), L = moonL.color, k = moonL.intensity * .16;
    this.go(R, this.half, this.rt, { tD: read.depthTexture, uInv: camera.projectionMatrixInverse, uCam: camera.matrixWorld, uPrj: new THREE.Vector2(e[0], e[5]), px: this.px, uSunV: s, uSun: FILM.light.sun, uStep: LAD.step, uT: this.t = performance.now() / 1000 % 1000, uGround: RO.on ? RO.y : camera.position.y - 4, uN: this.n.set(FILM.save.n >= 3 ? 5 : d.TAPS, FILM.save.n >= 2 ? Math.min(4, d.RAYS) : d.RAYS, FILM.save.n >= 2 ? 2 : d.DUST) });
const u = LAD_FAR.uniforms; u.tH.value = this.rt.texture; u.px.value = this.px; u.uC.value = this.c.set(L.r * k, L.g * k, L.b * k); u.uStep.value = LAD.step; u.uK.value = state === 'roam' ? 1 : .45;   // a race: the next corner comes first
  },
  dispose() { this.rt.dispose(); },
};
if (LAD.step > 0) { const m = LAD_FAR, was = m.fragmentShader; for (const [k, v] of Object.entries({ tH: null, px: LAD_POST.px, uC: new THREE.Vector3(), uStep: 0, uK: 1, uOn: 0 })) m.uniforms[k] = { value: v };
  m.fragmentShader = 'uniform sampler2D tH;uniform vec2 px;uniform vec3 uC;uniform float uStep,uK,uOn;\n' + was.replace('gl_FragColor=vec4(c.rgb,1.);', `if(uOn>.5){ vec2 u=(floor(vUv/px-.5)+1.)*px; vec3 h=(texture2D(tH,u-px).rgb+texture2D(tH,u+px*vec2(1.,-1.)).rgb+texture2D(tH,u+px*vec2(-1.,1.)).rgb+texture2D(tH,u+px).rgb)*.25;
  float a=mix(.25,1.,h.r); vec3 l=vec3(.004,.004,.012)*(1.-h.r); if(uStep>3.5){ float b=min(.7,h.b*1.9)*.55*uK; a*=1.-b; l+=uC*(b*.62+h.g*.5*uK); } c.rgb=c.rgb*a+l; } gl_FragColor=vec4(c.rgb,1.);`); if (m.fragmentShader.length < was.length + 200) throw Error('BASE\'s far pass has changed'); m.needsUpdate = true; }
/* near and small only: samples far from the point drew every edge several times, streaks over trees and walls (owner, 28 Dec: "horrible resolution") */
LAD_POST.half.defines = { TAPS: 12, RAYS: 8, DUST: 4, BEAM: 'N(b*.15+uT*.02)' }; LAD_POST.me.frustumCulled = false; LAD_POST.sc.add(LAD_POST.me);
function LAD_finish() {   // depth as a picture: only while the step is on
  const on = LAD.step >= 3 && !FILM_split(); if (on === LAD_POST.enabled) return; LAD_POST.enabled = on; if (LAD_FAR.uniforms.uOn) LAD_FAR.uniforms.uOn.value = on ? 1 : 0;
  for (const t of [composer.renderTarget1, composer.renderTarget2]) { if (t.depthTexture) t.depthTexture.dispose(); t.depthTexture = on ? new THREE.DepthTexture(t.width, t.height, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat) : null; t.dispose(); }
}
const FILM_split = () => typeof SP_S !== 'undefined' && SP_S.on;
if (LAD.step >= 3) setTimeout(() => { LAD_POST.fit(); FILM.warm([LAD_POST.half], LAD_POST.rt); }, 0);
if (LAD.step > 0) { composer.passes.splice(1, 0, LAD_POST); RZ.w = 0; resize(); }
/* only the buffer the scene is drawn into needs four samples a point; the other one gets finished squares (far blur, glow), each cost four times the writing and one more copy */
{ let S = -1; const f = composer.render; composer.render = function () { const A = composer.renderTarget1, B = composer.renderTarget2; if (S < 0) S = Math.max(A.samples, B.samples);
  if (S > 0 && !FILM_split()) { if (B !== composer.readBuffer) composer.swapBuffers(); if (A.samples) { A.samples = 0; A.dispose(); } } else if (S > 0 && !A.samples) { A.samples = S; A.dispose(); } return f.apply(this, arguments); }; }

/* dust behind the wheels: 40 soft spots, one draw call */
const LAD_D = { n: 40, i: 0, a: 0, L: [], im: null };
function LAD_dust(dt) {
  if (!LAD_D.im) { const g = new THREE.PlaneGeometry(1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'attribute vec4 aP;attribute float aA;varying vec2 v;varying float a;void main(){v=uv-.5;vec4 p=viewMatrix*vec4(aP.xyz,1.);a=aA*smoothstep(7.,16.,-p.z);p.xy+=position.xy*aP.w*vec2(1.25,.8);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec2 v;varying float a;void main(){float d=length(v)*2.;gl_FragColor=vec4(c,a*pow(max(0.,1.-d),1.5));}' });
    const im = LAD_D.im = new THREE.InstancedMesh(g, m, LAD_D.n); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(LAD_D.n * 4), 4)); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(LAD_D.n), 1)); im.frustumCulled = false; im.name = 'ladder'; FILM.named.puffs = im; im.userData.keep = 1; im.raycast = () => { }; im.renderOrder = 3; for (let i = 0; i < LAD_D.n; i++) LAD_D.L.push({ t: 9 }); }
  const D = LAD_D, on = LAD.step >= 4 && state === 'roam' && RO.on, v = Math.abs(RO.v || 0); D.im.visible = on; if (!on) return; if (D.im.parent !== scene) scene.add(D.im);
  D.a += dt * Math.min(34, Math.max(0, v - 5) * 1.6) * (Math.abs((RO.y || 0) - groundAt(RO.x, RO.z, RO.y + .3)) < .4 ? 1 : 0);
  while (D.a > 1) { D.a--; const o = D.L[D.i = (D.i + 1) % D.n], s = D.i % 2 ? 1 : -1, c = Math.cos(RO.h), n = Math.sin(RO.h); o.t = 0; o.x = RO.x - n * 2.1 + c * s * 1.05; o.z = RO.z - c * 2.1 - n * s * 1.05; o.y = RO.y + .3; o.vx = n * v * .3 + c * s * 1.4; o.vz = c * v * .3 - n * s * 1.4; }
  const P = D.im.geometry.attributes.aP, A = D.im.geometry.attributes.aA; D.L.forEach((o, i) => { o.t += dt; const k = o.t / 1.1; if (k >= 1) { A.array[i] = 0; return; } o.x += o.vx * dt; o.z += o.vz * dt; o.y += .7 * dt; o.vx *= 1 - 2 * dt; o.vz *= 1 - 2 * dt; P.setXYZW(i, o.x, o.y, o.z, .7 + 2.1 * k); A.array[i] = .34 * (1 - k) * Math.min(1, o.t * 9); });
  P.needsUpdate = A.needsUpdate = true; D.im.material.uniforms.c.value.setRGB(.86, .74, .58).multiplyScalar(1.5 - FILM.light.night);
}

/* 5: the own car is told apart from the rest. 6: glow and the end of the film curve */
let LAD_car = null, LAD_last = 0;
function LAD_mark() { const c = pl && pl.mesh; if (!c || LAD_car === c && LAD_last++ % 90) return; LAD_car = c; c.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && !m.transparent && m.defines && !('LAD_CAR' in m.defines) && m.roughness < .5) { m.defines.LAD_CAR = ''; m.needsUpdate = true; } }); }
if (LAD.step > 0) {
  let str = bloom.strength; const thr = Object.getOwnPropertyDescriptor(bloom, 'threshold');
  Object.defineProperty(bloom, 'strength', { configurable: true, get() { return LAD.step >= 6 ? str * (1.5 + FILM.light.night) : str; }, set(v) { str = v; } });
  if (thr && thr.get) Object.defineProperty(bloom, 'threshold', { configurable: true, get() { const t = thr.get.call(bloom); return LAD.step >= 6 ? Math.min(t, 3.4) : t; }, set() { } });
  const m = FX.material; FX.uniforms.uLadF = { value: 0 }; m.fragmentShader = 'uniform float uLadF;\n' + m.fragmentShader.replace('col=max(col,0.)*uExp;', 'col=max(col,0.)*uExp;if(uLadF>.5){float L=dot(col,vec3(.2126,.7152,.0722));col=mix(col,vec3(L),smoothstep(.9,4.,L)*.55);col*=mix(.80,1.,smoothstep(0.,.32,L));col*=mix(vec3(.94,1.,1.08),vec3(1.05,1.,.93),smoothstep(.08,.7,L));}'); m.needsUpdate = true;
}
LAD.reset = () => { LAD_G.done.clear(); for (const b of LAD_BOX) b.w = null; LAD_G.job = null; LAD_G.cx = 1e9; };
if (LAD.step > 0) composer.render = (f => function () { try { LAD_tick(); } catch (e) { if (!LAD.err) console.error('film ladder', LAD.err = e); } return f.apply(this, arguments); })(composer.render);
