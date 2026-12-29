/* REAL WORLD: what stands beside the road in the free city. `?real=0` = without this file (and the two others of that name). Pictures only: no collider, no speed, no rule.
     FILM.world = { on: Float32Array of the passes 1..12 (0 switches one off while the game runs; `?nopass=N` at the start), st: numbers of the last filling }
   TREES   the game's own places and sizes, new crowns: hundreds of small bricks in five tints with gaps and loose leaf plates (models/as.js builds them, its text is changed on its way in)
   GROUND  lawn, dry patches, earth; hills as crowns of trees in layers. Worked out in metres in the shader, fades before it can flicker
   TOWERS  29 Dec, the owner's flickering grid: a picture of 128 points with 40 windows, repeated every 12 m, on a wall 200 m away = many windows in one point of the screen. Now 6 x 7 m windows worked out
           per wall, averaged over the size of a screen point. The torn seam: the upper half of the bank tower was turned by 4 degrees against the lower half. Now it stands straight and wears ledges
   EDGE    kerb stones, a low rail that falls over when touched, blades and flowers   OVER  a gantry, footbridge, pennants or crane every 130 m   GROUPS  people who are there for something */
if (new URLSearchParams(location.search).get('real') !== '0') {
const NOP = +new URLSearchParams(location.search).get('nopass') || 0, RW = FILM.world = { on: new Float32Array(13).fill(1), st: {}, err: null }; if (NOP) RW.on[NOP] = 0;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), hash = (a, b, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };

/* ---------- surfaces ---------- */
{ THREE.ShaderLib.physical.uniforms.uRW = { value: RW.on };
  const C = THREE.ShaderChunk;
  C.fog_pars_fragment += `
#if defined( RW_TURF ) || defined( RW_TOWER ) || defined( RW_PIECE )
uniform float uRW[13]; float rwWin=0.,rwLit=0.;
vec3 rwFive(float h,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){return h<.24?a:h<.48?b:h<.70?c:h<.88?d:e;}
#endif`;
  C.normal_fragment_maps += `
#ifdef RW_TURF
{ vec3 W=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz; vec2 p=W.xz; float px=max(length(dFdx(p)),length(dFdy(p))); vec3 c=diffuseColor.rgb,up=(vec4(normal,0.)*viewMatrix).xyz; float gr=smoothstep(.02,.09,c.g-max(c.r,c.b));
  if(gr>.01){ float lum=dot(c,vec3(.3,.6,.1)),studs=clamp(lum/.24,.78,1.25),hill=smoothstep(9.,20.,W.y); vec3 t;
    float big=fmN(p*.07+3.),mid=fmN(p*.55+7.),sm=mix(.5,fmN(p*3.7),smoothstep(.5,.12,px));
    t=mix(vec3(.050,.105,.018),vec3(.125,.205,.034),smoothstep(.25,.75,big*.6+mid*.4)); t=mix(t,vec3(.215,.265,.050),smoothstep(.52,.80,mid*.55+sm*.45)); t=mix(t,vec3(.330,.245,.085),smoothstep(.60,.80,fmN(p*.16+31.)*.7+sm*.3)*.75); t=mix(t,vec3(.150,.088,.045),smoothstep(.70,.80,fmN(p*.42+57.)*.75+sm*.25)*.8);
    float f=smoothstep(.06,.012,px)*uRW[3]; if(f>0.){ float b=fmN(vec2(p.x*31.+p.y*9.,p.y*7.)),b2=fmN(vec2(p.x*8.,p.y*29.-p.x*11.)); t*=1.+((b-.5)*.9+(b2-.5)*.7)*f; normal=normalize(normal+(viewMatrix*vec4((b-.5)*.55*f,0.,(b2-.5)*.55*f,0.)).xyz); }
    if(hill>.01){ vec2 q=p/6.5+vec2(0.,W.y*.10),i=floor(q),j=vec2(fmH(i+3.),fmH(i+9.))*.5-.25; float h=fmH(i),d=length(q-i-.5-j),v=smoothstep(4.5,1.2,px); vec3 a=rwFive(h,vec3(.028,.072,.022),vec3(.045,.100,.026),vec3(.075,.130,.030),vec3(.125,.150,.034),vec3(.230,.120,.035)); a*=mix(.72,mix(1.25,.30,smoothstep(.12,.62,d)),v)*(.75+.5*fmN(p*.012)); t=mix(t,a,hill); studs=mix(studs,1.,hill); }
    diffuseColor.rgb=mix(c,t*studs,gr*uRW[2]); roughnessFactor=mix(roughnessFactor,.92,gr*uRW[4]); } }
#endif
#ifdef RW_TOWER
{ vec3 up=(vec4(normal,0.)*viewMatrix).xyz; if(abs(up.y)<.5){ vec2 t=normalize(vec2(up.z,-up.x)),q=vec2(dot(vFilm.xz,t),vFilm.y); vec2 S=vec2(6.4,7.2),g=q/S,i=floor(g),e=fract(g)*S,w=max(fwidth(q),vec2(.004)); float far=smoothstep(.35,1.1,max(w.x/S.x,w.y/S.y));
  vec2 lo=vec2(.62,1.25),hi=S-vec2(.62,.55),m=clamp((e-lo)/w+.5,0.,1.)*clamp((hi-e)/w+.5,0.,1.); float win=mix(m.x*m.y,.58,far),bar=clamp((abs(e.x-S.x*.5)-.10)/w.x+.5,0.,1.); win*=mix(bar,1.,far); float h=fmH(i+floor(t*5.)*17.),h2=fmH(i*3.+11.);
  vec3 wall=mix(vec3(.46,.40,.33),diffuseColor.rgb/max(max(diffuseColor.r,diffuseColor.g),max(diffuseColor.b,.05))*.42,.35); float bv=smoothstep(.16,.05,w.y);
  float cell=fmH(floor(q/vec2(1.92,.96)+vec2(mod(floor(q.y/.96),2.)*.5,0.))); wall*=mix(1.,.86+.26*cell,smoothstep(1.,.3,w.y)*uRW[2]); if(bv>0.){ vec2 b=fract(q/vec2(1.92,.96)+vec2(mod(floor(q.y/.96),2.)*.5,0.)); wall*=1.-bv*.35*(step(b.y,.07)+step(b.x,.035)); }
  float run=fmN(vec2(q.x*1.1,q.y*.045))*.6+fmN(vec2(q.x*3.1,q.y*.10+5.))*.4; wall*=1.-uRW[2]*.42*smoothstep(.45,.72,run)*(.5+.5*smoothstep(S.y,0.,e.y)); wall*=.84+.32*fmN(q*.045+9.);
  float blind=h<.3?mix(clamp((e.y-S.y*(.45+h))/w.y+.5,0.,1.),.4,far):0.; vec3 V=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz),R=reflect(V,up); vec3 glass=mix(vec3(.030,.044,.062),mix(vec3(.50,.36,.26),vec3(.10,.17,.34),smoothstep(-.05,.45,R.y+(h-.5)*.12)),.45+.35*h2); glass=mix(glass,vec3(.52,.45,.34),blind*.8);
  glass*=mix(1.,.38+.62*smoothstep(0.,1.5,hi.y-e.y),(1.-far)*uRW[5]);   // the ledge above throws its shade on the pane
  diffuseColor.rgb=mix(wall,glass,win); metalnessFactor=0.; roughnessFactor=mix(.86,mix(.10,.7,blind),win*uRW[4]); rwWin=win; rwLit=step(.45,h2);
  if(far<.9){ vec2 k=(step(lo-.22,e)-step(lo,e))-(step(hi,e)-step(hi+.22,e)); normal=normalize(normal+(viewMatrix*vec4(vec3(t.x,0.,t.y)*k.x*.6*m.y+vec3(0.,k.y*.6*m.x,0.),0.)).xyz*uRW[3]*(1.-far)); }
} else { metalnessFactor=0.; diffuseColor.rgb=vec3(.20,.18,.16)*(.7+.6*fmN(vFilm.xz*.5)); roughnessFactor=.9; } }
#endif
#ifdef RW_PIECE
{ vec3 up=(vec4(normal,0.)*viewMatrix).xyz,dx=dFdx(vFilm),dy=dFdy(vFilm),a=abs(cross(dx,dy)); vec2 u=a.y>a.x&&a.y>a.z?vFilm.xz:a.x>a.z?vFilm.zy:vFilm.xy; float px=max(length(dFdx(u)),length(dFdy(u))),v=smoothstep(.16,.05,px); 
  #ifdef RW_LEAF
  vec2 S=a.y>a.x&&a.y>a.z?vec2(.42):vec2(.42,.33); const float K=.75;
  #else
  vec2 S=vec2(.96,a.y>a.x&&a.y>a.z?.96:.48); const float K=.36;
  #endif
  vec2 rwq=S,g=u/S,i=floor(g),e=fract(g); float h=fmH(i+floor(vFilm.yz*.3)*5.);
  diffuseColor.rgb*=mix(1.,1.-K*.5+K*h,uRW[2]*smoothstep(.8,.2,px)); normal=normalize(normal+(viewMatrix*vec4(fmH(i+5.)-.5,fmH(i+8.)-.5,fmH(i+2.)-.5,0.)).xyz*K*.5*uRW[3]*v); vec2 s=smoothstep(vec2(.055,.10),vec2(0.),e)+smoothstep(vec2(.945,.90),vec2(1.),e); diffuseColor.rgb*=1.-.45*v*uRW[5]*clamp(s.x+s.y,0.,1.);
  float dust=smoothstep(.45,.85,fmN(u*1.3+4.))*(up.y>.5?.55:.28)+smoothstep(.75,.0,vFilm.y)*.0; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.235,.155),dust*uRW[2]*.55);
  float f=smoothstep(.02,.005,px),scr=smoothstep(.74,.80,fmN(vec2(u.x*3.+u.y*41.,u.y*5.-u.x*17.)))*f; diffuseColor.rgb+=scr*.10*uRW[4]; roughnessFactor=mix(.40+.35*dust,.75,scr)*mix(.8,1.2,h); }
#endif`;
  C.emissivemap_fragment += `
#ifdef RW_TOWER
totalEmissiveRadiance=vec3(1.,.72,.42)*max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b))*rwWin*rwLit;
#endif`; }
const mark = (m, d) => { if (m && !(m.defines && d in m.defines)) { m.defines = Object.assign(m.defines || {}, { [d]: '' }); m.needsUpdate = true; } return m; };
function surfaces() { if (CID !== 'fra' || !HUB.M) return; mark(HUB.M.grass, 'RW_TURF'); mark(HUB.M.walk, 'RW_TURF'); mark(HUB.BM && HUB.BM.glass, 'RW_TOWER'); if (HUB.BM && HUB.BM.glass) HUB.BM.glass.envMapIntensity = .5; if (HUB.tauMat) mark(HUB.tauMat, 'RW_TURF');
  scene.traverse(o => { if (o.isMesh && o.userData.gk) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !(m.defines && 'FILM_ROAD' in m.defines)) mark(m, 'RW_TURF'); }); }
ldPrewarm = (f => function () { try { surfaces(); } catch (e) { bad(e); } return f.apply(this, arguments); })(ldPrewarm);
/* the far ring of wood: one flat green until now. Crowns by angle, a paler second row behind, haze at its foot */
TRN_fraRidge = (f => function () { const g = f.apply(this, arguments); g.traverse(o => { if (!o.isMesh) return; const m = o.material; m.onBeforeCompile = sh => { sh.uniforms.uRWr = { value: RW.on }; sh.vertexShader = 'varying vec3 vRg;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRg=position;');
    sh.fragmentShader = `varying vec3 vRg; uniform float uRWr[13]; float rh(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float R=length(vRg.xz); vec2 q=vec2(atan(vRg.x,vRg.z)*95.,vRg.y/R*170.); q.x+=mod(floor(q.y),2.)*.5; vec2 i=floor(q),e=fract(q)-.5; float h=rh(i),l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 a=h<.3?vec3(.62,.90,.50):h<.6?vec3(.85,1.05,.55):h<.82?vec3(1.15,1.2,.55):h<.94?vec3(1.5,1.35,.6):vec3(1.9,1.15,.55); a*=mix(1.2,.55,smoothstep(.15,.6,length(e+vec2(h-.5,0.)*.3))); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(l),diffuseColor.rgb,.45)*a,uRWr[2]); }`); }; m.customProgramCacheKey = () => 'rw ridge'; m.needsUpdate = true; }); return g; })(TRN_fraRidge);
const bad = e => { if (!RW.err) { RW.err = String(e && e.stack || e); console.error('film 84-real-world', e); } };

/* ---------- towers: one straight body, ledges, a roof with something on it ---------- */
lmBuildAll = (f => function (bt, BM) { if (CID !== 'fra') return f.apply(this, arguments); const uv = bxUV, add = bt.add, done = [], box = new THREE.Box3();
  bxUV = function (w, h, d) { const g = uv.apply(this, arguments); if (w === 55 && d === 20) g.rotateY = () => g; return g; };
  bt.add = function (g, m) { if (m === BM.glass) { g.computeBoundingBox(); box.copy(g.boundingBox); if (box.max.y - box.min.y > 60 && g.attributes.position.count <= 36) done.push(box.clone()); } return add.apply(this, arguments); };
  try { return f.apply(this, arguments); } finally { bxUV = uv; bt.add = add;
    for (const b of done) { const w = b.max.x - b.min.x, d = b.max.z - b.min.z, x = (b.max.x + b.min.x) / 2, z = (b.max.z + b.min.z) / 2, put = (W, h, D, y, c, X = x, Z = z) => bt.add(cbox(W, h, D, X, y, Z, c), BM.plain);
      for (let y = Math.ceil((b.min.y + 1) / 21.6) * 21.6; y < b.max.y - 6; y += 21.6) put(w + 1.8, 1.1, d + 1.8, y + .3, '#8b7a66');
      if (!done.some(o => o !== b && Math.abs(o.min.y - b.max.y) < 1)) { put(w + 4.4, 2.6, d + 6.4, b.max.y + .6, '#9a8468'); put(w * .5, 5, d * .55, b.max.y + 4.4, '#6e5f52', x - w * .1); put(w * .16, 3, d * .4, b.max.y + 3.4, '#b2562f', x + w * .33); } } } })(lmBuildAll);

/* ---------- trees ---------- */
/* tints: five of one plant, dark to light. blobs [x, y, z, radius, half height] in the units of the game's own recipe; it is scaled to the same height afterwards */
const T5 = { oak: ['#23441c', '#2f5a22', '#41702a', '#5b8432', '#7f9a3c'], linden: ['#2c5020', '#3d6a26', '#56822c', '#769a36', '#a0ae44'], chest: ['#1f3f1e', '#2a5325', '#396a2c', '#4f7c33', '#e6dfc8'], aut: ['#7a3414', '#a34a18', '#c4661d', '#d98a2a', '#e6b044'], red: ['#5e1a14', '#84261a', '#a8371f', '#c25226', '#d98336'], birch: ['#58741f', '#748c28', '#93a233', '#b4b340', '#d2c350'], fir: ['#122e20', '#1a3d28', '#245030', '#336339', '#4c7842'] };
const FACES = [[1, 0, 0, [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]], [-1, 0, 0, [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [0, 1, 0, [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [0, -1, 0, [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [0, 0, 1, [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [0, 0, -1, [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]]];
function crown(K, blobs, tints, near, seed) { const A = near ? .56 : .84, H = near ? .44 : .66, cl = tints.map(c => new THREE.Color(c)); let y0 = 1e9, y1 = -1e9, R = 0; for (const b of blobs) { y0 = Math.min(y0, b[1] - b[4]); y1 = Math.max(y1, b[1] + b[4]); R = Math.max(R, Math.hypot(b[0], b[2]) + b[3]); }
  const n = Math.ceil(R / A) + 1, m0 = Math.floor(y0 / H) - 1, m1 = Math.ceil(y1 / H) + 1, full = new Map(), key = (i, j, k) => (i + 40) * 10000 + (j + 40) * 100 + k + 40;
  const in_ = (i, j, k) => { const q = key(i, j, k); let r = full.get(q); if (r === undefined) { const x = (i + .5) * A, y = (j + .5) * H, z = (k + .5) * A; let f = -9; for (const b of blobs) f = Math.max(f, 1 - Math.hypot((x - b[0]) / b[3], (y - b[1]) / b[4], (z - b[2]) / b[3])); full.set(q, r = f > -.06 + .24 * hash(i, k, j + seed) ? 1 + f : 0); } return r; };
  const tri = (p, c) => { for (const o of [0, 1, 2, 0, 2, 3]) { K.P.push(...p[o]); K.C.push(c.r, c.g, c.b); } }, c = new THREE.Color();
  for (let j = m0; j <= m1; j++) for (let i = -n; i <= n; i++) for (let k = -n; k <= n; k++) { if (!in_(i, j, k)) continue; const h = hash(i, k, j * 3 + seed), up = (j * H - y0) / (y1 - y0), col = cl[Math.min(4, Math.max(0, Math.floor(h * 3.6 + up * 1.7 - .2)))];
    for (const [a, b, d, q] of FACES) { if (in_(i + a, j + b, k + d)) continue; const over = in_(i + a, j + b + 1, k + d) || in_(i, j + 1, k) && b === 0 && h < .3, s = (.55 + .6 * up) * (b > 0 ? 1.18 : b < 0 ? .42 : 1) * (over ? .66 : 1); c.copy(col).multiplyScalar(s); tri(q.map(e => [(i + e[0]) * A, (j + e[1]) * H, (k + e[2]) * A]), c); }
    if (near && h > .80 && !(in_(i + 1, j, k) && in_(i - 1, j, k) && in_(i, j, k + 1) && in_(i, j, k - 1))) { /* a loose leaf plate that sticks out */ const t = h * 97, x = (i + .5) * A, z = (k + .5) * A, r = Math.hypot(x, z) || 1, ox = x / r, oz = z / r, y = (j + .6) * H, L = A * 1.35, w = A * .42, sx = -oz * w, sz = ox * w, dy = (hash(t, i) - .3) * .5; c.copy(cl[2 + (t | 0) % 3]).multiplyScalar(.7 + .5 * up); const p = [[x - sx, y, z - sz], [x + sx, y, z + sz], [x + ox * L + sx, y + dy, z + oz * L + sz], [x + ox * L - sx, y + dy, z + oz * L - sz]]; tri(p, c); tri([p[3], p[2], p[1], p[0]], c.multiplyScalar(.6)); } } }
const trunk = (K, h, r, forks, c = 'RB') => { const n = K.n ? 7 : 5; for (let i = 0; i < 4; i++) K.seg([0, h * i / 4, 0], [0, h * (i + 1) / 4, 0], r * (1.18 - i * .13), r * (1.12 - i * .13), n, K.col(c, i % 2 ? .62 : .8), K.col(c, i % 2 ? .75 : .95)); for (const [a, l, y] of forks) K.seg([0, h * y, 0], [Math.cos(a) * l, h * y + l * .8, Math.sin(a) * l], r * .55, r * .3, 5, K.col(c, .6), K.col(c, .8), false); };
const round = (t, H, seed, k = 1) => K => { RW.st[t + (K.n ? 'n' : 'm')] = 0; trunk(K, H * .5, .40, [[.5, 1.7, .62], [2.7, 1.9, .7], [4.6, 1.6, .56]]); crown(K, [[0, H * .60, 0, 2.5 * k, 2.3], [1.75 * k, H * .50, .7, 1.7 * k, 1.5], [-1.6 * k, H * .53, .9, 1.8 * k, 1.5], [.1, H * .50, -1.8 * k, 1.7 * k, 1.45], [.3, H * .82, .2, 1.7 * k, 1.75]], T5[t], K.n, seed); RW.st[t + (K.n ? 'n' : 'm')] = K.P.length / 9; };
const TREES = { oak: round('oak', 9, 1, 1.12), linden: round('linden', 10, 2, .95), chestnut: round('chest', 9, 3, 1.1), oakAut: round('aut', 9, 4, 1.08), maple: round('red', 9.6, 5, .92), plane: round('linden', 9.4, 6, 1.15),
  birch: K => { K.seg([0, 0, 0], [0, 6, 0], .2, .14, 5, K.col('W', .85), K.col('W')); crown(K, [[0, 4.4, 0, 1.4, 1.5], [.5, 6.2, .3, 1.35, 1.6], [-.3, 8, -.1, .95, 1.6]], T5.birch, K.n, 7); },
  fir: K => { trunk(K, 2, .34, []); crown(K, [[0, 2.3, 0, 2.9, .8], [0, 3.6, 0, 2.35, .75], [0, 4.8, 0, 1.95, .75], [0, 6, 0, 1.5, .75], [0, 7.2, 0, 1.1, .75], [0, 8.5, 0, .6, 1.0]], T5.fir, K.n, 8); },
  bush: K => crown(K, [[0, .5, 0, 1.0, .75], [.7, .35, .3, .7, .6]], T5.oak, K.n, 9), bushFl: K => crown(K, [[0, .5, 0, 1.0, .75], [-.6, .4, -.3, .7, .6]], ['#2f5a22', '#41702a', '#5b8432', '#d9a0b4', '#f0e2cf'], K.n, 10) };
RW.trees = TREES; RW.leaf = m => mark(mark(m, 'RW_PIECE'), 'RW_LEAF');
{ let J; Object.defineProperty(window, '__ASJ', { configurable: true, get: () => J, set(s) { const a = 'const TR1_low='; J = s; if (!s.includes(a)) { bad(Error('models/as.js has changed: no new trees')); return; } J = s.split('ASSET.mat=ASSET.mat||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0})').join('ASSET.mat=ASSET.mat||FILM.world.leaf(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0}))').replace(a, () => 'if(CID==="fra")Object.assign(TR1_R,FILM.world.trees);\n' + a); } }); }
}
