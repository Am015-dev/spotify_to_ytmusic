/* LIVE CITY: the first 40 seconds of the free city. `?city=0` = without this file. Looks only: no collider, no speed, no rule.
     FILM.city = { on: { birds, marks, shade }, err }   leaf, tower, house and paint are built in at the start: compare them with `?city=0` or `?cityoff=leaf,tower,house,paint,birds,marks,shade`
   LEAF   a crown = a dark heart and two skins of leaves with holes over lumps, near and far alike (first shards, then tiers of plates: both read as firs)   TOWER  the three-sided tower had square ledges from 84-real-world.js: their corners were the brown triangles
   BIRDS  sitting pigeons had the spread wings of 86-real-light.js, almost 4 m wide: the grey shards at the kerb   MARKS  the start arch turned like a wheel (the game adds dt to its rotation) and shone 2.2 times white:
          the cyan ring. Now an arch of bricks that stands; flat rings are paint and stay under the glow's threshold   HOUSE  the kit houses get bricks, joints, rain streaks and panes like the towers
   ROAD   grain, slope and tyre arcs of scanned asphalt (87-scans.js), iron lids, leaves at the kerb, neutral grey   TURF   scanned lawn in place of a tint for every plate and a woven hatch   GOAL   the first event ahead, its way and one line of text
   PAINT  my car mirrors the real sky of the hour, the row of houses at the horizon and the road   SHADE  dark contact under every tyre of my car and of the traffic */
if (!/[?&](city|real)=0/.test(location.search) && FILM.world && FILM.cars && FILM.realCars) {
  const off = (new URLSearchParams(location.search).get('cityoff') || '').split(','), use = k => !off.includes(k), LC = FILM.city = { on: { birds: use('birds'), marks: use('marks'), shade: use('shade') }, err: null, st: {} };
  const bad = e => { if (!LC.err) { LC.err = String(e && e.stack || e); console.error('film 89-live-city', e); } }, C = THREE.ShaderChunk;
  /* a uniform of our own on a surface that already has its own additions */
  const own = (m, U, key) => { const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); Object.assign(sh.uniforms, U); }; m.customProgramCacheKey = function () { return k.call(this) + '|lc ' + key; }; m.needsUpdate = true; return m; };
  const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('live city: a shader has changed: ' + a.slice(0, 60)); return s.replace(a, () => b); };

  /* ---------- LEAF ---------- */
  /* leaves for 2.4 m, without a seam: r how bright, g which way it leans, b is there a leaf */
  const leaves = () => { const Z = 512, cv2 = document.createElement('canvas'), g2 = cv2.getContext('2d'); cv2.width = cv2.height = Z; g2.fillStyle = '#000'; g2.fillRect(0, 0, Z, Z); let sd = 7; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 620; i++) { const x = rn() * Z, y = rn() * Z, a = rn() * 6.283, l = 15 + rn() * 11, w2 = l * (.42 + .16 * rn()), v = Math.round(255 * (.25 + .75 * Math.min(1, i / 520) * (.6 + .4 * rn()))), t = Math.round(rn() * 255); for (const ox of [-Z, 0, Z]) for (const oy of [-Z, 0, Z]) { const X = x + ox, Y = y + oy; if (X < -30 || Y < -30 || X > Z + 30 || Y > Z + 30) continue; g2.save(); g2.translate(X, Y); g2.rotate(a); g2.beginPath(); g2.moveTo(-l, 0); g2.quadraticCurveTo(-l * .2, -w2 * 1.5, l, 0); g2.quadraticCurveTo(-l * .2, w2 * 1.5, -l, 0); g2.fillStyle = `rgb(${v},${t},255)`; g2.fill(); g2.fillStyle = `rgb(${Math.round(v * .72)},${t},255)`; g2.beginPath(); g2.moveTo(-l, 0); g2.quadraticCurveTo(-l * .2, w2 * 1.5, l, 0); g2.fill(); g2.restore(); } }
  return new THREE.CanvasTexture(cv2); }, lt = leaves(); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.anisotropy = 4;
  if (use('leaf')) {
    const T = FILM.world.trees, c = new THREE.Color();
    /* a lump: a dark heart that lets no sky through, then skins of leaves. The holes are cut in the shader (LC leaf); a skin is told from wood by having no blue at all: the game packs these colours into bytes and tints them, a zero stays */
    const ball = (K, b, k, det, seed, put) => { const g = new THREE.IcosahedronGeometry(1, det), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), n = Math.sin(x * 4.1 + seed) * Math.cos(z * 3.7 + seed * 2.3) + Math.sin(y * 5.3 + x * 2.9 + seed * 1.7), r = k * (1 + .10 * n); K.P.push(b[0] + x * b[3] * r, b[1] + y * b[4] * r, b[2] + z * b[3] * r); put(y, n); } g.dispose(); };
    const crown = (K, blobs, tints, size, seed) => { const cl = tints.map(x => new THREE.Color(x)); let y0 = 1e9, y1 = -1e9; for (const b of blobs) { y0 = Math.min(y0, b[1] - b[4]); y1 = Math.max(y1, b[1] + b[4]); }
      blobs.forEach((b, i) => { const s = seed * 7 + i; ball(K, b, .74, K.n ? 1 : 0, s, () => K.C.push(cl[0].r * .30, cl[0].g * .30, Math.max(.012, cl[0].b * .30)));
        for (const [k, dark] of (K.n ? [[.88, .55], [1.0, .82], [1.10, 1]] : [[.90, .62], [1.06, 1]])) ball(K, b, k, K.n ? 2 : 1, s, (y, n) => { const t = clamp((b[1] + y * b[4] - y0) / (y1 - y0), 0, 1), q = clamp(t * 2.4 + n * .7 + .5, 0, 4), m = Math.min(3, Math.floor(q)); c.copy(cl[m]).lerp(cl[m + 1], q - m).multiplyScalar(dark * (.55 + .55 * t)); K.C.push(c.r, c.g, 0); }); }); LC.st[seed + (K.n ? 'n' : 'm')] = K.P.length / 9; };
    const wood = (K, i0) => { for (let i = i0 + 2; i < K.C.length; i += 3) K.C[i] = Math.max(K.C[i], .012); }, trunk = (K, h, r, forks) => { const i0 = K.C.length; const N = K.n ? 7 : 5; for (let i = 0; i < 3; i++) K.seg([0, h * i / 3, 0], [0, h * (i + 1) / 3, 0], r * (1.25 - i * .2), r * (1.05 - i * .2), N, K.col('RB', i % 2 ? .62 : .78), K.col('RB', .85)); for (const [a, l, y] of forks) K.seg([0, h * y, 0], [Math.cos(a) * l, h * y + l * .8, Math.sin(a) * l], r * .55, r * .3, 5, K.col('RB', .6), K.col('RB', .8), false);  wood(K, i0); };
    const TINT = { oak: ['#1e361a', '#294922', '#365d2a', '#486f34', '#5f7f40'], linden: ['#26421d', '#345724', '#456b2d', '#597b39', '#708a45'], chest: ['#1b321a', '#274425', '#33572e', '#426836', '#5b7c43'], aut: ['#532e18', '#714220', '#8f5a29', '#a27235', '#bd8f39'], red: ['#52201a', '#712f22', '#8e432c', '#a35d37', '#c37e3a'], birch: ['#3e5922', '#506d2c', '#627c36', '#959543', '#c1b240'], fir: ['#102315', '#172e1b', '#1f3c24', '#2b4c2e', '#405e3e'] };
    const round = (t, H, seed, k) => K => { trunk(K, H * .5, .42, [[.5, 1.7, .62], [2.7, 1.9, .7], [4.6, 1.6, .56]]); crown(K, [[0, H * .62, 0, 2.3 * k, 2.1], [1.7 * k, H * .52, .7, 1.6 * k, 1.3], [-1.6 * k, H * .55, .9, 1.7 * k, 1.35], [.1, H * .52, -1.8 * k, 1.6 * k, 1.3], [.2, H * .80, .1, 2.15 * k, 1.7]], TINT[t], 1.35, seed, .34); };
    Object.assign(T, { oak: round('oak', 9, 1, 1.12), linden: round('linden', 10, 2, .95), chestnut: round('chest', 9, 3, 1.1), oakAut: round('aut', 9, 4, 1.08), maple: round('red', 9.6, 5, .92), plane: round('linden', 9.4, 6, 1.15),
      birch: K => { K.seg([0, 0, 0], [0, 6.4, 0], .22, .14, 5, K.col('W', .85), K.col('W')); crown(K, [[0, 4.4, 0, 1.35, 1.4], [.5, 6.2, .3, 1.3, 1.5], [-.3, 8, -.1, .9, 1.4]], TINT.birch, .95, 7, .36); },
      fir: K => { trunk(K, 2, .36, []); crown(K, [[0, 2.5, 0, 2.45, 1.35], [0, 3.9, 0, 2.05, 1.3], [0, 5.3, 0, 1.6, 1.25], [0, 6.7, 0, 1.1, 1.2], [0, 8, 0, .6, 1.1]], TINT.fir, 1.25, 8, .5); },
      bush: K => crown(K, [[0, .5, 0, .95, .7], [.7, .35, .3, .65, .55]], TINT.oak, .62, 9, .3), bushFl: K => crown(K, [[0, .5, 0, .95, .7], [-.6, .4, -.3, .65, .55]], ['#2c6422', '#3f7f2a', '#5c9834', '#d9a0b4', '#f0e2cf'], .62, 10, .3) });
    /* the surface for leaves drew cells of .42 m, each with its own tint, shine and joint: that made them blocks */
    let s = swap(C.normal_fragment_maps, 'vec2 S=a.y>a.x&&a.y>a.z?vec2(.42):vec2(.42,.33); const float K=.42;', 'vec2 S=vec2(3.); const float K=0.;'); s = swap(s, '*(.075*smoothstep(-.2,.9,', '*(.15*smoothstep(-.2,.9,'); C.normal_fragment_maps = s + `
#ifdef RW_LEAF
if(vColor.b<.0004){ vec3 lc=vec3(vColor.rg,.28*min(vColor.r,vColor.g)),lw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,ln=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz),la=abs(ln); vec2 lq=la.x>la.y&&la.x>la.z?lw.zy:la.y>la.z?lw.xz:lw.xy; float lp=length(fwidth(lq)); vec3 lf=texture2D(tLCl,lq/2.4).rgb;
  float lk=fmN(lq*.8+3.),lh=fmN(lw.xz*1.7+lw.y*1.3); if(lf.b<mix(.50,.30,smoothstep(.01,.09,lp))||lh>.66&&lf.g>.35||abs(dot(normalize(vNormal),normalize(vViewPosition)))<.20+.30*lf.g)discard;   /* a sheet of leaves seen from its edge is a net */ lc*=(.30+1.15*lf.r)*(.72+.56*lk); lc=mix(lc,lc*vec3(1.35,1.08,.6),step(.86,lf.g)); diffuseColor.rgb=lc; roughnessFactor=.62; metalnessFactor=0.; float ld=lf.g*6.2832; normal=normalize(normalize(vNormal)*(gl_FrontFacing?1.:-1.)+(viewMatrix*vec4(cos(ld),.35,sin(ld),0.)).xyz*.55);
  #if NUM_DIR_LIGHTS > 0
  totalEmissiveRadiance+=lc*vec3(1.,1.1,.5)*directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction)*.7+.25)*.09;   // light through the leaves
  #endif
}
#endif`; C.fog_pars_fragment += '\n#ifdef RW_LEAF\nuniform sampler2D tLCl;\n#endif';
    FILM.world.leaf = (f => function (m) { m = f(m); if (!m.userData.lcLeaf) { m.userData.lcLeaf = 1; own(m, { tLCl: { value: lt } }, 'leaf'); } return m; })(FILM.world.leaf);
  }

  /* ---------- ROAD and TURF: scans. The road had a brown noise of its own; the lawn one tint for every plate (stripes) and a woven hatch ---------- */
  const pic = u => { const t = new THREE.Texture(), i = new Image(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; i.onload = () => { t.image = i; t.needsUpdate = true; }; i.src = u; return { value: t }; };
  if (use('road') || use('turf')) { const S = { tLCa: pic(LC_SCAN.asph), tLCg: pic(LC_SCAN.turf), tLCt: pic(LC_SCAN.arcs), tLCl: { value: lt } };
    C.fog_pars_fragment += '\n#if defined( LC_ROAD ) || defined( LC_TURF )\nuniform sampler2D tLCa,tLCg,tLCt,tLCl; float lcGrey=0.;\n#endif'; let s = C.normal_fragment_maps;
    s = swap(s, 'rough=.95;\n  #ifdef FILM_LANES', `rough=.95;
  #ifdef LC_ROAD
  vec3 s1=texture2D(tLCa,P/3.).rgb,s2=texture2D(tLCa,P.yx/4.3+.37).rgb,sc=mix(s1,s2,smoothstep(.42,.58,a.b)); vec2 sl=(sc.gb-.502)*2.; float arcs=texture2D(tLCt,P/31.+.2).r,arc2=texture2D(tLCt,P.yx/47.+.6).r;
  float deep=(sc.r-.502); tar=vec3(.84,.86,.90)*mix(lum,.115,.5)*(.55+.9*a.b)*(.78+.44*big)*(1.+1.8*deep+.2*grain)*clamp(1.+2.2*(arcs-.5)+1.6*(arc2-.5),.35,1.5); rough=.93-.25*smoothstep(.0,.3,deep); lcGrey=.62*(1.-line)*uRealA.x;
  #endif
  #ifdef FILM_LANES`);
    s = swap(s, 'tar=mix(tar,vec3(.22,.155,.105)*(.7+.6*b.r),dust*.75); line*=1.-.5*dust;', `
      #ifdef LC_ROAD
      tar=mix(tar,vec3(.150,.135,.115)*(.7+.6*sc.r),dust*.55); line*=1.-.5*dust;
      { /* leaves blown to the kerb, a few further in: single leaves, picked by their own number */ vec3 lv=texture2D(tLCl,P/1.5).rgb,l2=texture2D(tLCl,P.yx/2.1+.3).rgb; float many=.34*smoothstep(3.6,.1,e)*smoothstep(.35,.65,fmN(P*.6+4.))+.035*smoothstep(.45,.7,fmN(P*.23+9.)),near=smoothstep(.07,.02,px),is=max(step(.5,lv.b)*step(lv.g,many),step(.5,l2.b)*step(l2.g,many*.7))*near; vec3 lc=mix(vec3(.23,.115,.040),vec3(.30,.215,.065),fract(lv.g*37.))*(.35+.85*max(lv.r,l2.r)); tar=mix(tar,lc,is*.9); rough=mix(rough,.8,is); }
      { /* an iron lid in the lane every 30 m or so */ vec2 cl=floor(P/27.),o=(cl+.25+.5*vec2(fmH(cl),fmH(cl+7.)))*27.-P; float d=length(o); if(d<.62&&e>1.6&&line<.5){ float rim=smoothstep(.035,.02,abs(d-.43)),gap=smoothstep(.022,.008,abs(d-.485)),lid=smoothstep(.49,.475,d); vec2 g=abs(fract(o*7.)-.5); float rib=smoothstep(.16,.24,max(g.x,g.y))*step(d,.40); vec3 iron=vec3(.050,.052,.058)*(.7+.9*rib+1.0*rim)*(.8+.5*sc.r); tar=mix(tar,mix(tar*.62,iron,lid),smoothstep(.62,.50,d)); tar*=1.-.8*gap; rough=mix(rough,.46,lid); sl=mix(sl,normalize(o+1e-4)*rib*.5,lid); } }
      #else
      tar=mix(tar,vec3(.22,.155,.105)*(.7+.6*b.r),dust*.75); line*=1.-.5*dust;
      #endif
     `);
    s = swap(s, 'normal=normalize(normal-vec3(g,0.)*.9*uRealA.x);', `normal=normalize(normal-vec3(g,0.)*.9*uRealA.x);
  #ifdef LC_ROAD
  normal=normalize(normal+(viewMatrix*vec4(sl.x,0.,-sl.y,0.)).xyz*.85*uRealA.x*(1.-line*.6)*smoothstep(.06,.012,px));
  #endif
 `);
    /* the stripes beside the road: every lawn higher than 9 m above the river was drawn as a wood seen from above, in cells of 6.5 m. Only what is far away is a wooded hill */
    s = swap(s, 'hill=smoothstep(9.,20.,W.y);', 'hill=smoothstep(9.,20.,W.y)*smoothstep(260.,620.,length(vViewPosition));');
    s = swap(s, 'if(gr>.01){ float lum=dot(c,vec3(.3,.6,.1))', '\n#ifdef LC_TURF\ngr=max(gr,smoothstep(.25,.45,(min(c.r,c.g)-c.b)/max(max(c.r,c.g),.01)));   /* dry plates were left out: yellow stripes */\n#endif\nif(gr>.01){ float lum=dot(c,vec3(.3,.6,.1))'); s = swap(s, 'float f=smoothstep(.06,.012,px)*uRW[3]; if(f>0.){', `#ifdef LC_TURF
    { vec3 t1=texture2D(tLCg,p/2.3).rgb,t2=texture2D(tLCg,p.yx/3.7+.41).rgb,tt=mix(t1,t2,smoothstep(.42,.58,mid)); tt*=tt; float lo=smoothstep(.3,.7,big*.6+mid*.4),dry=smoothstep(.55,.78,fmN(p*.16+31.)*.7+sm*.3); vec3 av=vec3(.36,.27,.125);
      t=mix(mix(vec3(.052,.098,.022),vec3(.105,.160,.036),lo),vec3(.190,.165,.066),dry*.7)*mix(vec3(1.),pow(tt/av,vec3(1.5)),.85*smoothstep(.35,.06,px)+.10); studs=1.; }
    #endif
    float f=smoothstep(.06,.012,px)*uRW[3];
    #ifdef LC_TURF
    f=0.;
    #endif
    if(f>0.){`); C.normal_fragment_maps = s;
    /* orange sun and violet sky made the same asphalt brown here and blue there: it keeps the light, not the hue */ C.opaque_fragment = '#ifdef LC_ROAD\noutgoingLight=mix(outgoingLight,vec3(1.04,1.,.96)*dot(outgoingLight,vec3(.3,.55,.15)),lcGrey);\n#endif\n' + C.opaque_fragment;
    const dressed = new WeakSet(), wear = (m, d) => { if (!m || dressed.has(m) || !m.isMeshStandardMaterial) return; dressed.add(m); m.defines = Object.assign(m.defines || {}, { [d]: '' }, d === 'LC_TURF' ? { RW_TURF: '' } : {}); own(m, S, d); };
    /* the green strip between the two ways of a wide road: pale plates with studs, known only by its colour */ const strip = (o, m) => { const c = m.vertexColors && !o.isInstancedMesh && m.side === THREE.DoubleSide && o.geometry.attributes.color; return !!c && !!c.array && c.count > 2 && Math.abs(c.getX(0) - .38) < .01 && Math.abs(c.getY(0) - .56) < .01 && Math.abs(c.getZ(0) - .27) < .01; };
    const road = m => use('road') && m && m.defines && 'FILM_ROAD' in m.defines && wear(m, 'LC_ROAD'), all = () => { const g = use('turf') && CID === 'fra' && HUB.M ? new Set([HUB.M.grass, HUB.M.walk, HUB.tauMat]) : new Set(); scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { road(m); if (g.has(m) || g.size && (o.userData.gk || strip(o, m)) && !(m.defines && 'FILM_ROAD' in m.defines)) wear(m, 'LC_TURF'); } }); };
    FILM.mat = (f => function (m, o) { const r = f.apply(this, arguments); if (o.kind === 'road') road(m); return r; })(FILM.mat); LC.turfU = S; LC.ground = all; ldPrewarm = (f => function () { try { all(); } catch (e) { bad(e); } return f.apply(this, arguments); })(ldPrewarm); }

  /* ---------- TOWER ---------- */
  if (use('tower')) lmBuildAll = (f => function (bt, BM) { if (CID !== 'fra') return f.apply(this, arguments); const add = bt.add, L = LM_BY['Commerzbank'], b = new THREE.Box3();
    bt.add = function (g, m) { if (L && m === BM.plain) { g.computeBoundingBox(); b.copy(g.boundingBox); const w = b.max.x - b.min.x, d = b.max.z - b.min.z, h = b.max.y - b.min.y, x = (b.max.x + b.min.x) / 2 - L.x, z = (b.max.z + b.min.z) / 2 - L.z;
        if (Math.abs(x) < 20 && Math.abs(z) < 20 && g.attributes.position.count === 24 && w > 9 && d > 9 && h < 5.5 && Math.max(w / d, d / w) < 2) { LC.st.ledge = (LC.st.ledge || 0) + 1; if (w < 50) return; /* roof blocks of the square kind */ const y = (b.max.y + b.min.y) / 2; g = new THREE.CylinderGeometry(36.6, 36.6, h, 3, 1).rotateY(Math.PI / 3).translate(L.x, y, L.z); colorize(g, new THREE.Color('#5e4c3d')); } }
      return add.call(this, g, m); }; try { return f.apply(this, arguments); } finally { bt.add = add; } })(lmBuildAll);

  /* ---------- HOUSE ---------- */
  if (use('house')) {
    /* towers and houses: one size of brick, and the rain streaks of the towers down to a third: a judge took them for a smeared photo */
    { const a = C.normal_fragment_maps.indexOf('#ifdef RW_TOWER'), b = C.normal_fragment_maps.indexOf('#endif', a); let t = C.normal_fragment_maps.slice(a, b); if (a < 0 || t.split('vec2(1.92,.96)').length !== 3) throw Error('live city: the towers have changed'); t = swap(t.split('vec2(1.92,.96)').join('vec2(2.88,1.2)').split('floor(q.y/.96)').join('floor(q.y/1.2)'), 'uRW[2]*.42*smoothstep(.45,.72,run)', 'uRW[2]*.15*smoothstep(.45,.72,run)');
      /* windows as openings and not as paint: the pane lies .5 m deep, so from the side one sees the cheek of the wall; round it a pale frame, under it a sill with its shade, at every floor a ledge. Up to about 90 m, no triangle more */
      t = swap(t, 'rwWin=win; rwLit=step(.45,h2);', `rwWin=win; rwLit=step(.45,h2);
  { float nr=uRW[2]*(1.-smoothstep(.10,.26,max(w.x,w.y))); if(nr>0.){ vec3 t3=vec3(t.x,0.,t.y),wp=(vec4(-vViewPosition,0.)*viewMatrix).xyz; float along=dot(wp,t3),sg=dFdx(q.x)*dFdx(along)+dFdy(q.x)*dFdy(along)<0.?-1.:1.,vn=max(dot(V,up),.2);
    vec2 pe=e-vec2(dot(V,t3)*sg,V.y)/vn*.5,ia=step(lo,e)*step(e,hi),ib=step(lo,pe)*step(pe,hi); float rev=ia.x*ia.y*(1.-ib.x*ib.y),fd=max(max(lo.x-e.x,e.x-hi.x),max(lo.y-e.y,e.y-hi.y)),fr=step(0.,fd)*(1.-step(.30,fd)),wide=step(lo.x-.5,e.x)*step(e.x,hi.x+.5),sill=wide*step(lo.y-.62,e.y)*step(e.y,lo.y-.14),sh=wide*smoothstep(lo.y-1.25,lo.y-.62,e.y)*(1.-step(lo.y-.62,e.y)),led=step(S.y-.34,e.y),ls=smoothstep(.9,.34,S.y-e.y)*(1.-led);
    vec3 pale=vec3(.40,.34,.26)*(.85+.3*h); vec3 cc=diffuseColor.rgb*(1.-.45*sh)*(1.-.35*ls*(1.-win)); cc=mix(cc,pale*.8,max(led,fr)); cc=mix(cc,pale*1.15,sill); cc=mix(cc,pale*(pe.y>hi.y?.22:pe.y<lo.y?.8:.45),rev); diffuseColor.rgb=mix(diffuseColor.rgb,cc,nr); rwWin*=1.-rev*nr; roughnessFactor=mix(roughnessFactor,.85,nr*max(rev,max(sill,max(led,fr)))); } }`);
      C.normal_fragment_maps = C.normal_fragment_maps.slice(0, a) + t + C.normal_fragment_maps.slice(b); }
    /* the light list of these houses marks a whole ground floor as one pane: in the evening it was a blank white wall. Light only in the fields that have a room behind */ C.fog_pars_fragment += '\n#ifdef LC_HOUSE\nfloat lcPane=1.;\n#endif'; C.emissivemap_fragment = swap(C.emissivemap_fragment, 'totalEmissiveRadiance *= emissiveColor.rgb;', 'totalEmissiveRadiance *= emissiveColor.rgb;\n#ifdef LC_HOUSE\n#ifdef LC_WALL\ntotalEmissiveRadiance=emissive*vec3(1.,.62,.28)*lcPane;\n#else\ntotalEmissiveRadiance*=lcPane;\n#endif\n#endif');
    C.normal_fragment_maps += `
#ifdef LC_HOUSE
{ vec3 up=(vec4(normalize(vNormal)*(gl_FrontFacing?1.:-1.),0.)*viewMatrix).xyz, /* the wall itself, not its bumps: 600 m from the middle of the map a bump moved the joints by metres and every wall was a noise */ W=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,c=diffuseColor.rgb; float hi=max(c.r,max(c.g,c.b));
  
  #ifdef USE_EMISSIVEMAP
  float pane=step(.25,max(texture2D(emissiveMap,vEmissiveMapUv).r,texture2D(emissiveMap,vEmissiveMapUv).g));
  #else
  float pane=0.;   /* the far houses are one body with painted corners: no list of panes */
  #endif
  vec3 stone=vec3(.300,.215,.150);
  #ifdef USE_EMISSIVEMAP
  float LCK=1.;
  #else
  float LCK=mix(.35,1.,smoothstep(.10,.30,hi)); stone*=LCK;
  #endif
 
  if(abs(up.y)<.5){ vec2 t=normalize(vec2(up.z,-up.x)),q=vec2(dot(W.xz,t),W.y),w=max(fwidth(q)*1.3,vec2(.004)),g=q/vec2(2.88,1.2); g.x+=.5*mod(floor(g.y),2.); vec2 i=floor(g),e=fract(g); float near=smoothstep(.55,.14,max(w.x,w.y)),h=fmH(i);
    vec3 wall=mix(stone,c/max(hi,.05)*LCK*mix(.24,.44,smoothstep(.1,.8,hi)),.86); wall*=mix(1.,.80+.36*h,smoothstep(1.3,.3,w.y)); vec2 j=smoothstep(vec2(.045,.09)+w/vec2(2.88,1.2),vec2(.0),min(e,1.-e)); float jo=max(j.x,j.y)*near; wall*=1.-.55*jo;
    float run=fmN(vec2(q.x*1.1,q.y*.045))*.6+fmN(vec2(q.x*3.1,q.y*.10+5.))*.4; wall*=1.-.16*smoothstep(.45,.72,run); wall*=.90+.20*fmN(q*.07+9.); wall=mix(wall,wall*1.45+.02,smoothstep(.70,.80,fmN(q*vec2(.9,1.3)+23.))*near*.5);
    vec2 pc=vec2(2.2,1.7);
  #if ! defined( USE_EMISSIVEMAP ) || defined( LC_WALL )
    /* the plain bodies of the houses had no window at all: brown boxes. One opening every 3.6 m and storey, with a pale frame, a sill and its shade; none in every ninth field. LC_WALL = walls with a painted picture of the game (WALL below: width and storey): this surface evens out the brightness of the paint, so their dark panes were gone */
    {
  #ifdef LC_WALL
    pc=vec2(LC_WALL);
  #else
    pc=vec2(3.6,3.7);
  #endif
    vec2 f=fract(q/pc)*pc,lo=vec2(.264,.27)*pc,hi=vec2(.736,.797)*pc,n=clamp((f-lo)/w+.5,0.,1.)*clamp((hi-f)/w+.5,0.,1.),n2=clamp((f-lo+.24)/w+.5,0.,1.)*clamp((hi+.24-f)/w+.5,0.,1.); float on=step(.11,fmH(floor(q/pc)+13.))*smoothstep(1.6,.8,max(w.x,w.y)),x=step(lo.x-.4,f.x)*step(f.x,hi.x+.4),si=x*step(lo.y-.45,f.y)*step(f.y,lo.y-.12),sd=x*smoothstep(lo.y-1.,lo.y-.45,f.y)*step(f.y,lo.y-.45); pane=n.x*n.y*on; vec3 pale=wall*.4+vec3(.26,.22,.17); wall*=1.-.4*sd*on; wall=mix(wall,pale,on*max(n2.x*n2.y,si)); wall=mix(wall,pale*.75,smoothstep(.30,.22,f.y)*.7); }
  #endif
    vec3 V=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz),R=reflect(V,up); vec3 glass=mix(vec3(.10,.058,.034),vec3(.012,.024,.055),smoothstep(-.05,.45,R.y))*(.5+.8*fmN(q*.4));
    /* a whole ground floor of one mirror looked as if the house stood on nothing: bars every 2.2 m, each field its own tone, some with a room behind */
    { vec2 pg=q/pc,pi=floor(pg),pe=fract(pg),pw=w/pc,pj=smoothstep(vec2(.075,.09)+pw,vec2(.05,.06),min(pe,1.-pe)); float bar=max(pj.x,pj.y)*smoothstep(.9,.3,max(w.x,w.y)),room=step(.62,fmH(pi+3.)); glass=mix(glass*(.55+.9*fmH(pi)),vec3(.23,.125,.05)*(.5+.8*pe.y)*(.7+.6*fmN(q*2.3)),room*.75); glass=mix(glass,vec3(.27,.24,.21),bar); lcPane=mix(1.,(room>.5?.55+.45*pe.y:.05)*(1.-bar),pane);
  #ifdef LC_WALL
    lcPane=pane*(room>.5?.35+.35*pe.y:.0);
  #endif
    pane*=1.-.8*bar; diffuseColor.rgb=mix(wall,glass,clamp(pane*5.,0.,1.)); }
    roughnessFactor=mix(mix(.88,.70,h),.12,pane); metalnessFactor=0.; normal=normalize(normal+(viewMatrix*vec4(vec3(t.x,0.,t.y)*(fmH(i+5.)-.5)*.16+vec3(0.,(e.y>.5?1.:-1.)*j.y*.55,0.),0.)).xyz*near*(1.-pane)); }
  else { diffuseColor.rgb=mix(stone*.75,c,.30)*(.6+.6*fmN(W.xz*.5))*(.8+.4*fmN(W.xz*3.1)); roughnessFactor=.92; } }
#endif`;
    /* each kind of wall its own field: width of a window's place, height of a storey */ const WALL = Object.fromEntries(Object.entries({ office: '3.6,3.7', grund: '3.2,3.5', gable: '2.6,3.0', brick: '3.0,3.3', shop: '4.2,3.7' }).map(([k, v]) => [k, { LC_WALL: v }]));
    const done = new WeakSet(), look = () => { if (CID !== 'fra') return; scene.traverse(o => { const far = o.isMesh && 'wbLod' in o.userData; const m = o.material, solo = o.isMesh && !o.isInstancedMesh && 'tbk' in o.userData && m.defines && 'HR_WIN' in m.defines && !('RW_TOWER' in m.defines) && m.map && m.emissiveMap; /* single houses with a picture of their own were white in the evening */ if (!far && !solo && !(o.isInstancedMesh && 'ks' in o.userData)) return; if (m && !done.has(m) && m.isMeshStandardMaterial && (far || m.map && m.emissiveMap) && (solo || !(HUB.BM && Object.values(HUB.BM).includes(m)))) { done.add(m); m.defines = Object.assign(m.defines || {}, { LC_HOUSE: '' }, solo && HUB.BM && WALL[Object.keys(HUB.BM).find(k => HUB.BM[k] === m)] || {}); m.needsUpdate = true; LC.st[far ? 'far' : 'house'] = (LC.st[far ? 'far' : 'house'] || 0) + 1; } }); }; LC.houses = look;
    ldPrewarm = (f => function () { try { look(); } catch (e) { bad(e); } return f.apply(this, arguments); })(ldPrewarm);
  }

  /* a few street trees came from an older set: stacked green steps. They get the plane tree of this file at their own height */
  let look2 = 0; const steps = () => { const A = window.__as && __as.A, V = A && A.V && A.V.plane; if (look2++ % 40 || !V || !HUB.grp || !use('leaf')) return;
    /* lamps, benches and hydrants share the surface of the trees: black without any blue would count as leaves there */
    for (const k in A.V) if (!(k in FILM.world.trees)) for (const g of [A.V[k].gn, A.V[k].gm]) { if (!g || g.userData.lcBlue) continue; g.userData.lcBlue = 1; const c = g.attributes.color, a = c.array; if (!a) continue; const lo = a instanceof Float32Array ? .012 : 3; for (let i = 2; i < a.length; i += c.itemSize) if (a[i] < lo) a[i] = lo; c.needsUpdate = true; } /* on a computer they come later than the first picture */ HUB.grp.children.forEach(o => { if (o.name !== 'a2_plane' || o.geometry.userData.lc) return; const g = V.gm.clone(); g.computeBoundingBox(); const k = 6.2 / g.boundingBox.max.y; g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.lc = 1; o.geometry = g; o.material = A.mat; }); };

  /* ---------- BIRDS ---------- */
  LV_birdStep = (f => function () { const r = f.apply(this, arguments), B = LV.birds; if (!LC.on.birds || !B || !B.real) return r; const b = B.b.instanceMatrix.array, w = B.w.instanceMatrix.array;
    for (const F of B.fl) if (F.on) { const s = F.gull ? .62 : .46, fold = F.st === 0 ? .20 : 1; for (const { k } of F.b) { const o = k * 16; for (let i = 0; i < 11; i++) { b[o + i] *= s; w[o + i] *= s * (i < 3 ? fold : 1); } for (let i = 12; i < 15; i++) w[o + i] = b[o + i]; } } return r; })(LV_birdStep);

  /* ---------- MARKS ---------- */
  const TONE = new THREE.Color(), arches = new Map(), archOf = col => { let g = arches.get(col); if (g) return g; const L = [], put = (w, h, d, x, y, z, c, a = 0) => { const q = cbox(w, h, d, 0, 0, 0, c); q.rotateZ(a); q.translate(x, y, z); L.push(q); };
    for (const s of [-1, 1]) { put(2.4, .7, 2.2, s * 7, .35, 0, '#77716a'); for (let i = 0; i < 4; i++) put(1.25, 1.0, 1.25, s * 7, 1.2 + i, 0, i % 2 ? '#e9e2d0' : col); } const n = 15; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI; put(1.15, 1.42, 1.15, Math.cos(a) * 7, 4.7 + Math.sin(a) * 5.4, 0, i % 2 ? '#e9e2d0' : col, a); if (i % 2 === 0) put(.34, .34, 1.4, Math.cos(a) * 7, 4.7 + Math.sin(a) * 5.4, 0, '#fff2c8', a); }
    g = mergeG(L); arches.set(col, g); return g; };
  const brick = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }); brick.defines = Object.assign(brick.defines || {}, { RW_PIECE: '' });
  const stand = m => { const a = m.arch89, s = Math.sin(m.h), c = Math.cos(m.h), y0 = m.g.position.y; const R = cityAt(m.x, m.z), k = R && R.road ? clamp((R.road.w / 2 + 1.2) / 7, 1, 1.9) : 1.2; a.scale.set(k, k, 1.25);   /* over the whole road, kerb to kerb */
    let w = 7 * k, l, r; for (let i = 0; i < 4; i++) { l = groundAt(m.x - c * w, m.z + s * w, y0 + 4); r = groundAt(m.x + c * w, m.z - s * w, y0 + 4); w = 7 * k * Math.cos(a.rotation.z = Math.atan2(r - l, w * 2)); } a.position.y = (l + r) / 2 - y0; };
  let marked = null, laid = 0; const marks = () => { if (typeof GROUND !== 'undefined' && RO.marks && GROUND.n !== laid) { laid = GROUND.n; for (const m of RO.marks) { if (Math.abs(m.g.position.y - groundY(m.x, m.z)) < 3) m.g.position.y = groundY(m.x, m.z); if (m.arch89) stand(m); } }   /* the hills are laid later than the marks */ if (!RO.marks || marked === RO.marks && RO.marks.n89 === RO.marks.length) return; marked = RO.marks; RO.marks.n89 = RO.marks.length;
    for (const m of RO.marks) { if (m.kind !== 'otg' || !m.ring || !m.ring.isMesh || m.arch89) continue; const a = m.arch89 = new THREE.Mesh(archOf(m.col), brick); a.rotation.y = m.h; a.rotation.order = 'YZX'; stand(m);    /* both feet on a slope */ a.castShadow = true; m.g.add(a); m.ring.removeFromParent(); m.pane.removeFromParent(); /* the game goes on turning m.ring, out of sight */ }
    RO.grp.traverse(o => { const m = o.isMesh && o.geometry.type === 'TorusGeometry' && o.material; if (!m || !m.isMeshBasicMaterial) return; const k = Math.max(m.color.r, m.color.g, m.color.b); if (k > .8) m.color.multiplyScalar(.8 / k); }); };

  /* ---------- SEAT and LENS: 44-people-sizes.js made the driver as tall as a person and left the seat, so the whole head stood over the wing: the seat goes down into the body. The lens looked down on 5 m of bare road: my car stands lower in the picture now ---------- */
  if (use('seat')) { const open = () => !(FILM.people && FILM.people.fit && FILM.people.fit.drop > 0);   /* under a roof 44- has found the right height itself */
    GB_geo = (f => function () { const r = f.apply(this, arguments), D = r && r.m && r.m.userData.psD; if (D && !D.shut) D.y -= LC.seat; return r; })(GB_geo);   /* my own driver, who moves, is set by this place */
    GB_piece = (f => function (t, c, M, L) { if (!/^drv/.test(t) || !open()) return f.apply(this, arguments); const a = M.length, b = L.length, r = f.apply(this, arguments); for (const [A, i] of [[M, a], [L, b]]) for (let k = i; k < A.length; k++) A[k].translate(0, -LC.seat, 0); return r; })(GB_piece); } LC.seat = 1.15;
  /* 44- hides the driver that is part of the car by sinking him 20 m under the road: the game measures the car for its camera, found it 22 m tall and climbed 13 m up. What is sunk does not count; the lowest point is a tyre's */
  CAM_prof = (f => function (host, F) { const P = f.apply(this, arguments); if (!P || P.g > -3) return P; const B = P.B.filter(q => q[1] > -3), y0 = F ? F.y : RO.y, m = host || pl.mesh.userData.m, v = new THREE.Vector3(); let g = 0; m.traverse(o => { if (!o.userData.r || !o.isMesh) return; o.getWorldPosition(v); g = Math.min(g, v.y - y0 - o.userData.r * o.matrixWorld.getMaxScaleOnAxis()); }); if (!B.length || g < -3) return P; const z0 = Math.max(P.z0, B[0][0] - .25), z1 = Math.min(P.z1, B[B.length - 1][0] + .25); return { z0, z1, g, top: P.top, B, L: z1 - z0, H: P.top - g }; })(CAM_prof);
  if (use('lens') && FILM.realLight) FILM.realLight.cam.pitch = 0;
  if (use('paint') && FILM.realLight) FILM.realLight.on.rim = 2.6;   /* the hero was the plainest thing in the picture: the sun draws its edges */

  /* ---------- PAINT ---------- */
  if (use('paint')) { const FC = FILM.cars, U = { tLCs: SKYU.tReal, uLCt: SKYU.uTop, uLCm: SKYU.uMid, uLCh: SKYU.uHor };
    FC.fp += '\nuniform sampler2D tLCs; uniform vec3 uLCt,uLCm,uLCh;\n#define LC_PAINT\nfloat lcGl=1.;\n';
    /* the glare of a low sun, smeared over the whole lid by its scratches, lay on the mirror like brown dust */ C.lights_fragment_end += '\n#ifdef LC_PAINT\nreflectedLight.directSpecular*=lcGl; reflectedLight.indirectSpecular*=lcGl;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect*=lcGl; clearcoatSpecularIndirect*=lcGl;\n#endif\n#endif';
    FC.fm = swap(FC.fm, 'totalEmissiveRadiance+=mix(lo,hi,sk)*F*fcCoat*clamp(fcKeep,0.,1.)*uRX[8]*mix(.75,.30,smoothstep(.6,.95,(vec4(normal,0.)*viewMatrix).y));', `if(fcCoat>.5){ /* each panel is a little round, so the horizon runs across it */
      vec3 gn=normalize(vNormal)*(gl_FrontFacing?1.:-1.),un=(vec4(gn,0.)*viewMatrix).xyz; /* the clean face, not its scratches: they broke the mirror into noise */ float flat_=vFH.y>0.?clamp(vFP.y/max(vFH.y,.05),-1.,1.):0.; vec3 nn=normalize(gn+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*(1.-abs(un.y))*(.12+.30*flat_)); float lid=smoothstep(.6,.95,un.y); vec2 lie=clamp(vFP.xz/max(vFH.xz,vec2(.05)),-1.,1.); nn=normalize(nn+(vec3(1.,0.,0.)*lie.x*.17+vec3(0.,0.,1.)*(.20+.16*lie.y))*lid); /* a lid is a little round both ways: flat, it was one dull colour */ vec3 Q=(vec4(reflect(-V,nn),0.)*viewMatrix).xyz; vec3 P=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
      vec4 k=texture2D(tLCs,vec2(atan(Q.z,Q.x)*.15915494+.5,max(Q.y,.002))); vec3 sky=mix(uLCh*1.25,mix(uLCm,uLCt,smoothstep(.25,.9,Q.y)),smoothstep(.0,.34,Q.y)); sky=mix(sky,uLCh*1.5+.12,max(k.r*.7,k.g*.8));
      vec2 g=P.xz+Q.xz*min(1.2/max(-Q.y,.01),60.); vec3 road=(hemisphereLights[0].groundColor*.10+uLCh*.12)*(.45+.9*fmN(g*.9))*mix(.55,1.5,smoothstep(-.5,-.04,Q.y)); float az=atan(Q.z,Q.x),roofs=.05+.13*fmH(vec2(floor(az*9.),3.)); vec3 far=mix(uLCh*.16,uLCm*.10,.5);
      vec3 m=mix(road,far,smoothstep(-.035,-.015,Q.y)); m=mix(m,sky,smoothstep(roofs-.01,roofs+.012,Q.y)); sky=mix(vec3(dot(sky,vec3(.3,.59,.11))),sky,.45)*vec3(1.12,.98,.78);   /* a violet sky on red paint is pink */ m=mix(m,sky,smoothstep(roofs-.01,roofs+.012,Q.y)); float f=.13+.87*pow(1.-max(dot(V,nn),0.),4.); f*=clamp(.65+.35*fcKeep,0.,1.)*uRX[8]; f=mix(f,min(.8,f*1.1+.10),lid); lcGl=1.-.88*lid; if(lid>.01){ /* a lid sees one height of the sky only, so it was one even tone, which reads as dust. Here the row of roofs stands across it, upside down as in a real mirror, and runs along with the way driven */
        float wy=(vFP.x+vFH.x)*2.6+dot(P.xz,vec2(.21,.17)),h0=fmN(vec2(wy,5.)),h1=fmN(vec2(wy*2.3,9.)),sk0=-.45+.75*h0+.25*h1,on=smoothstep(sk0-.16,sk0+.16,lie.y); vec3 up2=mix(uLCh*1.5,uLCm*1.4,smoothstep(-.2,1.,lie.y)); m=mix(m,mix(vec3(.004),up2,on),lid); f=mix(f,.42,lid); } diffuseColor.rgb*=1.-mix(.75,.95,lid)*f; totalEmissiveRadiance+=m*f*1.25; }`);
    /* the light edge of 86- is for outlines, but a lid is seen so flat that all of it counted as an edge: orange over red */ C.normal_fragment_maps = swap(C.normal_fragment_maps, '*rmF*rmS*.11*rmK*uRealC.x;', '*rmF*rmS*.11*rmK*uRealC.x*rmF*(1.-.92*smoothstep(.55,.92,(vec4(normal,0.)*viewMatrix).y));');
    const done = new WeakSet(), skin = m => { if (!m || done.has(m) || !m.isMeshStandardMaterial) return m; done.add(m); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); Object.assign(sh.uniforms, U); }; m.customProgramCacheKey = function () { return k.call(this) + '|city'; }; m.needsUpdate = true; return m; };
    FC.patch = (f => function (m) { const had = m && FC.U.has(m), r = f.apply(this, arguments); return had ? r : skin(r); })(FC.patch);
    FC.own = (f => function (m) { const c = f.apply(this, arguments); if (done.has(m)) done.add(c); else skin(c); return c; })(FC.own); for (const m of FC.mats) skin(m); }

  /* the gate ring of an event was one flat colour: blocks in turn coloured and pale, a joint between them, lit by the sun of the hour */
  OG_meshes = (f => function () { const r = f.apply(this, arguments), m = OG.imE.material, b = m.onBeforeCompile; m.onBeforeCompile = function (sh, R) { b.call(this, sh, R); sh.uniforms.uLCsun = { value: FILM.light.sun }; sh.vertexShader = 'varying vec3 vLn;varying vec2 vLu;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLn=mat3(modelMatrix)*mat3(instanceMatrix)*normal;vLu=uv;');
      sh.fragmentShader = 'varying vec3 vLn;varying vec2 vLu;uniform vec3 uLCsun;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float lu=vLu.x*20.,lj=smoothstep(.0,.07,min(fract(lu),1.-fract(lu)));outgoingLight=mix(outgoingLight,vec3(.82,.76,.64),step(.5,fract(lu*.5)));outgoingLight*=mix(.35,1.,lj)*(vec3(.34,.33,.42)+vec3(1.,.82,.60)*max(dot(normalize(vLn),uLCsun),0.));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'lc gate'; return r; })(OG_meshes);
  /* phones leave out houses beyond TUNE.wbLodRt (900 m), but not the roofs of the tall ones: they stood in the sky as triangles */
  let roofs = false; const caps = () => { if (roofs || !(TUNE.wbLodRt > 0) || !HUB.grp) return; for (const o of HUB.grp.children) if (o.isInstancedMesh && o.userData.cv && o.material.emissive && o.material.emissive.getHex() === 0x223344) { roofs = true; const m = o.material; if (m.defines && 'LC_CAP' in m.defines) continue; m.defines = Object.assign(m.defines || {}, { LC_CAP: (TUNE.wbLodRt - 100).toFixed(1) }); m.needsUpdate = true; } };
  C.project_vertex += '\n#if defined( LC_CAP ) && defined( USE_INSTANCING )\nif(distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz)>LC_CAP)gl_Position=vec4(2.,2.,2.,1.);\n#endif';

  /* lit arrows were 3.4 times white: with the glow of a computer they flooded the evening */
  C.normal_fragment_maps = swap(C.normal_fragment_maps, 'vec3(3.4,1.75,.22)*uRW[12]', 'vec3(.85,.45,.05)*uRW[12]');
  /* a dark wall of 84-real-world.js on the very place of a tree: its crown came through the plates. There the wall stays away */
  /* the tall walls beside the road were all of the same orange brick: five kinds, one for each 60 m, so a wall stays one wall */
  const WALL = [[.86, .98, 1.02], [1.22, 1.62, 1.80], [.58, .98, 1.32], [.72, .46, .44], [.98, 1.34, 1.18]].map(c => new THREE.Color(...c)), high = use('walls') && FILM.world.im && FILM.world.im.high; if (high) for (let i = 0; i < high.instanceMatrix.count; i++) high.setColorAt(i, WALL[0]);
  let filled = -1; const clear = () => { const w = FILM.world.im && FILM.world.im.high; if (!w || !HUB.pgrid || w.instanceMatrix.version === filled) return; const a = w.instanceMatrix.array; let n = 0;
    if (high) { for (let i = 0; i < w.count; i++) { const h = Math.sin(Math.round(a[i * 16 + 12] / 60) * 127.1 + Math.round(a[i * 16 + 14] / 60) * 311.7) * 43758.5; high.setColorAt(i, WALL[Math.floor((h - Math.floor(h)) * 5)]); } high.instanceColor.needsUpdate = true; }
    for (let i = 0; i < w.count; i++) { const o = i * 16, x = a[o + 12], z = a[o + 14], kx = Math.floor(x / 16), kz = Math.floor(z / 16); let hit = false; for (let p = -1; p < 2 && !hit; p++) for (let q = -1; q < 2 && !hit; q++) hit = (HUB.pgrid.get((kx + p) * 10000 + kz + q) || []).some(t => /^tree/.test(t.t) && Math.hypot(t.x - x, t.z - z) < 5.2); if (hit) { a.fill(0, o, o + 15); n++; } }
    if (n) w.instanceMatrix.needsUpdate = true; filled = w.instanceMatrix.version; LC.st.walls = n; };

  /* 160 flying cars of the game's first days, bare boxes with a shining plate: over this city they were stray chips in the sky */
  let air = null; const chips = on => { if (!air) { air = []; for (const o of scene.children) if (o.isInstancedMesh && o.instanceMatrix.count === 160 && o.geometry.type === 'BoxGeometry' && /^3(\.1)?,/.test(Object.values(o.geometry.parameters).join())) air.push(o); LC.st.air = air.length; } for (const o of air) if (o.visible === on) o.visible = !on; };

  /* the load of the building crane hung over my lane and filled the top of a phone: the hook has moved to the end of the arm, beside the road */
  let hook = false; const crane = () => { const w = FILM.world.im && FILM.world.im.crane; if (hook || !w) return; hook = true; const a = w.geometry.attributes.position; let n = 0; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); if (x < -9.31 || x > -4.69 || y < 9.7 || y > 17.71 || y > 12.8 && Math.abs(x + 7) > .07) continue; a.setX(i, x - 9.6); n++; } a.needsUpdate = true; w.geometry.computeBoundingSphere(); LC.st.hook = n;
    /* loose blades beside brick trees and studded lawn were a second style */ if (use('turf')) for (const k of ['tuft', 'bloom']) FILM.world.im[k].geometry.setDrawRange(0, 0); };

  /* ---------- GOAL: nothing said what to do. The first event that lies ahead becomes the way point: the game draws its arrows on the road and the line on the map, 46-hud.js names it in its one line. A pin of the player's own or an event ends it ---------- */
  const GO = LC.goal = { m: null, d: 1e9, near: 0, was: null, no: new Set(), wait: 1, n: 0 }, tell = t => FILM.hud && FILM.hud.news ? FILM.hud.news(t, 3, 6000) : feed(t, 0, '#ffd12c');
  const STOP = { otg: 'Through the arch', rival: 'To the flag', sprint: 'To the line', quest: 'To the person', challenge: 'Into the ring' };
  const AIM = { otg: 'the blue arch', rival: 'the flag', sprint: 'the start line', quest: 'the person', challenge: 'the ring' };
  LC.aim = m => FILM.way ? 'the yellow light' : AIM[m.kind] || 'the goal'; const goal = () => { const G = GO, busy = RO.ch || RO.sp || RO.card || RO.mapOpen || RO.story || RO.jOpen || RO.wk || RO.foot && RO.foot !== 'car' || typeof SP_S !== 'undefined' && SP_S.on || CID !== 'fra', far = m => Math.hypot(m.x - RO.x, m.z - RO.z);
    /* it stays the goal until its card was open: driving through the arch at speed cleared it, and nothing said where to go. Another way chosen by the player ends it too */
    if (G.m && RO.card === G.m) G.seen = 1; if (G.m && (RO.ch || RO.sp || G.seen && !RO.card || (RO.wp ? RO.wp !== G.m : far(G.m) > 60 && !RO.card))) { if (RO.wp === G.m && !RO.ch) RO.wp = null; G.was = G.m; G.no.add(G.m); G.m = null; G.wait = 1.5; }
    if (busy) return; if (G.m) { const d = far(G.m); G.d = Math.min(G.d, d); if (!RO.wp) RO.wp = G.m; if (d < 45 && !G.ask) { G.ask = 1; RQ.no.delete(G.m); RQ_offer(G.m); } else if (d > 90 && !RQ.a) G.ask = 0; if (d < 110 && !G.near && !(LC.lead && LC.lead.duel()) && !(FILM.way && FILM.way.words && FILM.way.words())) {   /* a bend before it is said first */ G.near = 1; tell(FILM.way ? 'Into the yellow light, then ' + (TOUCH.on ? 'tap the button' : 'press Enter') : STOP[G.m.kind] + ', then tap OPEN'); } if (d > G.d + 250) { RO.wp = G.m = null; G.wait = 0; } return; }   /* driven past it: another one that lies ahead now */
    if (RO.wp || !HUB.nodes || (G.wait -= 1 / 60) > 0) return; let b = null, bd = 1e9; G.was = null; G.wait = 1.5;
    for (const m of RO.marks) { if (!STOP[m.kind] || m.dyn || G.no.has(m) || markLocked(m) || markDone(m)) continue; const dx = m.x - RO.x, dz = m.z - RO.z, d = Math.hypot(dx, dz), c = (dx * Math.sin(RO.h) + dz * Math.cos(RO.h)) / (d || 1); if (d < 90) continue; const w = d * (c > .3 ? 1.7 - c : 5) * (m.kind === 'otg' ? 1 : 1.4); if (w < bd) { bd = w; b = m; } }
    if (b) { RO.wp = G.m = b; G.d = 1e9; G.near = G.seen = G.ask = 0; G.n++; if (bd < 200 && LC.lead && !off.includes('rival')) return;   /* 89-live-goal.js speaks: a rival waits right here */ tell(FILM.way ? FILM.way.first() : `Follow the yellow arrows to ${AIM[b.kind]}`);   /* the arrows are in the picture at once, the arch is not */ } };
  /* with the step of the game, not with the picture */ if (use('goal')) roamHud = (f => function () { const r = f.apply(this, arguments); if (RO.on) try { goal(); } catch (e) { bad(e); } return r; })(roamHud);

  let ask = 0, lawn = 0;
  /* ---------- SHADE under the tyres: one draw call, flat soft spots that lie on the ground ---------- */
  const MAX = 420, spot = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -24, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 v;varying float f;void main(){v=uv*2.-1.;vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);f=smoothstep(90.,50.,-p.z)*min(1.,length(instanceMatrix[1].xyz));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;void main(){vec2 a=abs(v);float d=pow(pow(a.x,3.)+pow(a.y,3.),.3333),k=max(smoothstep(.60,.44,d),.72*(1.-smoothstep(.30,1.,d)));gl_FragColor=vec4(vec3(.985,.98,.97)*k*f,1.);}' }), MAX);
  spot.frustumCulled = false; spot.renderOrder = 1; spot.name = 'lc_contact'; spot.raycast = () => { }; spot.userData.keep = 1; spot.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const A = new THREE.Vector3(), M = new THREE.Matrix4(), Z = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(); let count = 0;
  const lay = (m, x, y, z, a, b, up) => { if (count >= MAX) return; X.setFromMatrixColumn(m, 0); Y.setFromMatrixColumn(m, 1); Z.setFromMatrixColumn(m, 2); A.set(x, y, z).applyMatrix4(m); let near = 1; if (up !== undefined) { near = clamp(1 - (A.y - up) / .45, 0, 1); /* in the air it fades: a black patch under a hopping car looked cut out */ if (near < .05) return; A.y = up; } A.y += .05; X.multiplyScalar(a); Z.multiplyScalar(b); Y.normalize().multiplyScalar(near); M.makeBasis(X, Y, Z).setPosition(A); spot.setMatrixAt(count++, M); };
  /* two ruts where I drove over the lawn: the last 60 places of both rear tyres, fading out. Without them the car stood on the grass like a sticker */
  const ruts = [], RM = new THREE.Matrix4(); const rut = () => { const v = Math.abs(RO.v || 0), c = cityAt(RO.x, RO.z), q = fillAt(RO.x, RO.z), slip = Math.abs(LC.slip || 0), off_ = !(c && c.d < c.road.w / 2 + .5 || q && q.d < q.r.w / 2 + .5) && RO.y < groundAt(RO.x, RO.z, RO.y + 1) + .4, l = ruts[ruts.length - 1], d = l ? Math.hypot(l.x - RO.x, l.z - RO.z) : 9;
    if ((off_ && v > 1 || slip > .1) && d > .9) { /* on the road only while the tyres slide: two narrow black bands */ const a = l && d < 4 ? Math.atan2(RO.x - l.x, RO.z - l.z) : RO.h; for (const s of [-1, 1]) { const x = RO.x - Math.sin(RO.h) * 1.4 + Math.cos(RO.h) * s * 1.25, z = RO.z - Math.cos(RO.h) * 1.4 - Math.sin(RO.h) * s * 1.25; ruts.push({ x: RO.x, z: RO.z, px: x, pz: z, y: groundAt(x, z, RO.y + 1) + .05, a, road: !off_, k: off_ ? 1 : clamp(slip * 3.2, .5, 1.5) }); } if (ruts.length > 120) ruts.splice(0, ruts.length - 120); }
    ruts.forEach((r, i) => { if (count >= 300) return; const k = .46 * r.k * Math.min(1, (i + 6) / 40), w = r.road ? .17 : .30, n = Math.sin(r.a), m = Math.cos(r.a); RM.set(m * w, 0, n * 1.0, r.px, 0, k, 0, r.y, -n * w, 0, m * 1.0, r.pz, 0, 0, 0, 1); spot.setMatrixAt(count++, RM); }); };
  const shade = () => { count = 0; const ud = pl && pl.mesh && pl.mesh.userData; if (LC.on.shade && ud && pl.mesh.visible && (pl.boatK || 0) < .5) { let bx = 0, bz = 0, bm = null, by = 0;
        for (const w of ud.gbM || []) if (w.userData.r && w.visible && w.parent) { bx = Math.max(bx, Math.abs(w.position.x)); bz = Math.max(bz, Math.abs(w.position.z)); bm = w.parent.matrixWorld; by = Math.max(by, w.userData.r); w.parent.updateWorldMatrix(true, false); const p = w.position, r = w.userData.r, m = w.parent.matrixWorld; A.copy(p).applyMatrix4(m); lay(m, p.x, p.y - r, p.z, r * 1.25, r * 2.0, groundAt(A.x, A.z, A.y + 1)); }
        if (bm) { A.set(0, by, 0).applyMatrix4(bm); lay(bm, 0, 0, 0, bx * 1.55, bz * 1.75, groundAt(A.x, A.z, A.y + 1)); rut(); } }
      if (LC.on.shade) for (const im of HUB.cim || []) { if (FILM.cars.kind.get(im.material) !== 1 || !im.visible) continue; const g = im.geometry; let b = g.boundingBox; if (!b) { if (!g.attributes.position.array) continue; g.computeBoundingBox(); b = g.boundingBox; } const a = im.instanceMatrix.array, r = (b.max.y - b.min.y) / 2;
        for (let i = 0; i < im.count; i++) { const o = i * 16; if (!a[o] && !a[o + 2] || Math.hypot(a[o + 12] - RO.x, a[o + 14] - RO.z) > 85) continue; im.getMatrixAt(i, HM); for (const x of [b.min.x + r * .35, b.max.x - r * .35]) for (const z of [b.min.z + r, b.max.z - r]) lay(HM, x, b.min.y, z, r * 1.0, r * 1.6); } }
      /* what flies or lies loose has a spot under it, fainter the higher it is: without one everything seemed to hang in the air */
      const under = (p, r) => { if (count >= MAX || Math.hypot(p.x - RO.x, p.z - RO.z) > 60) return; const g = groundAt(p.x, p.z, p.y + .4), h = p.y - g, k = .8 * clamp(1 - h / 5, 0, 1); if (k < .05) return; r *= 1 + h * .25; RM.set(r, 0, 0, p.x, 0, k, 0, g + .06, 0, 0, r, p.z, 0, 0, 0, 1); spot.setMatrixAt(count++, RM); };
      if (LC.on.shade) { for (const s of HUB.studFX || []) if (s.alive && s.m.visible) under(s.m.position, .42); if (DEB) for (const d of DEB.list) under(d.p, Math.max(d.s.x, d.s.z) * 1.05); }
      spot.count = count; spot.visible = count > 0; spot.instanceMatrix.needsUpdate = true; LC.st.spots = count; }, HM = new THREE.Matrix4();

  composer.render = (f => function () { try { const on = state === 'roam' && RO.on && !!HUB.grp && HUB.grp.visible; chips(on && CID === 'fra'); if (on) { if (spot.parent !== scene) scene.add(spot); if (LC.on.marks) marks(); steps(); caps(); clear(); crane(); if (LC.ground && !(lawn++ % 90) && lawn < 5400) LC.ground(); /* most of the lawn is laid after the loading, with a surface of its own */ if (LC.houses && !LC.st.far && ask < 7200 && !(ask++ % 60)) LC.houses(); /* the far houses are joined some time after the loading, on a computer later than on a phone */ shade(); } else spot.visible = false; } catch (e) { spot.visible = false; bad(e); } return f.apply(this, arguments); })(composer.render);
}
