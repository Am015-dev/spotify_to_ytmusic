/* HOURS: the free ride's own hours of the day. `?hours=0` = without this file, `?hour=0..23.99` holds an hour (tests), otherwise the game's own clock rules.
     FILM.hours = { hold: null | hour, h: hour now, n: lamps on 0..1, win: share of streets with lit windows 0..1, fx: 0 = without lamp light and far cars (to measure) }
   Light: a table of moods by hour, written after 10-base.js has written its two (its q, haze and film curve go on working). Races on their own tracks keep their light.
   Near lamps, signs, shops, my head and tail lamps light the surfaces inside the material shaders (no lights of the library, no extra drawing).
   Far cars: one set of points, one draw call. */
if (new URLSearchParams(location.search).get('hours') !== '0' && FILM.light) {
  const ask = new URLSearchParams(location.search).get('hour'), HR = FILM.hours = { hold: ask === null || !isFinite(+ask) ? null : mod(+ask, 24), h: 12, n: 0, win: 0, pts: 0, lit: 0, fx: 1 };
  FL_time = (f => function () { const t = f.apply(this, arguments); return HR.hold === null ? t : HR.hold / 24; })(FL_time);
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  /* the game's own lamp value (head lamps, bulbs, glow of windows) follows: off at five, on at half past seven */
  const lampsAt = h => h > 12 ? ss(17.3, 19.4, h) : 1 - ss(5.6, 7, h);
  FL_at = (f => function (t) { const m = f.apply(this, arguments); m.lamps = lampsAt(t * 24); return m; })(FL_at);

  /* ---- moods. sun, sky, ground: colour x strength; el: height of the sun; turn: its side as seen from the driver (0 ahead, 1 the game's place behind) ---- */
  const P = Math.PI, K = [
    // h     sun                    sky                     ground                 fog                 mid                 top                   glow round the sun  far    exp  env  bloom thr  el   turn stars haze to the sun
    [4.6, [.36, .34, .40], [.34, .33, .48], [.22, .17, .13], [.075, .085, .16], [.030, .042, .12], [.008, .013, .05], [0, 0, 0], .0011, 1.3, .30, .30, 1.1, .75, .3, 1, 0],
    [6.2, [1.9, 1.0, .72], [.52, .56, .92], [.42, .34, .32], [.74, .52, .46], [.40, .42, .64], [.07, .13, .38], [.5, .26, .14], .0014, 1.0, .6, .22, 2, .16, .8, 0, 1],
    [8.0, [13.0, 9.0, 5.2], [1.0, 1.35, 2.3], [.8, .62, .46], [.66, .72, .86], [.13, .40, .92], [.018, .14, .62], [.34, .22, .11], .0010, .58, .7, .16, 4.5, .36, .62, 0, 1],
    [10, [14.0, 10.6, 6.9], [.95, 1.35, 2.4], [.8, .64, .50], [.59, .71, .88], [.14, .45, .95], [.020, .17, .68], [.28, .20, .11], .0017, .57, .7, .16, 4.5, .46, .62, 0, 1],
    [15, [14.0, 10.6, 6.9], [.95, 1.35, 2.4], [.8, .64, .50], [.59, .71, .88], [.14, .45, .95], [.020, .17, .68], [.28, .20, .11], .0017, .57, .7, .16, 4.5, .46, .62, 0, 1],
    [17, [14.5, 9.4, 5.2], [1.35, 1.55, 2.6], [1.0, .74, .56], [.74, .47, .27], [.40, .43, .62], [.05, .19, .58], [.55, .30, .10], .0009, .60, .55, .18, 3.2, .27, .13, 0, 1.3],
    [18.4, [7.4, 4.0, 2.1], [.80, .90, 1.60], [.60, .44, .42], [.88, .40, .19], [.56, .33, .33], [.085, .12, .36], [.80, .30, .10], .0014, .88, .42, .20, 2.4, .16, .11, 0, 2.6],
    [19.5, [.80, .50, .32], [.74, .72, 1.08], [.42, .31, .24], [.44, .22, .14], [.085, .13, .30], [.012, .040, .16], [.34, .13, .04], .0012, 1.2, .5, .32, 1.1, .3, .11, .25, 1],
    [21, [.36, .34, .40], [.34, .33, .48], [.22, .17, .13], [.075, .085, .16], [.030, .042, .12], [.008, .013, .05], [0, 0, 0], .0011, 1.3, .30, .30, 1.1, .75, .3, 1, 0]];
  K.push([K[0][0] + 24, ...K[0].slice(1)]);
  const M = K[3].map(v => Array.isArray(v) ? v.slice() : v), filmU = THREE.ShaderLib.physical.uniforms.uFilm;
  function moodAt(h) { if (h < K[0][0]) h += 24; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); for (let j = 1; j < a.length; j++) if (Array.isArray(a[j])) for (let q = 0; q < 3; q++) M[j][q] = lerp(a[j][q], b[j][q], k); else M[j] = lerp(a[j], b[j], k); }
  const riding = () => state === 'roam' && RO.on && FILM.mood() && !SP_S.on;
  const paint = (c, v) => { const m = Math.max(v[0], v[1], v[2], 1e-4); c.setRGB(v[0] / m, v[1] / m, v[2] / m, THREE.LinearSRGBColorSpace); return m; }, sd = new THREE.Vector3();
  function sky_() { const U = SKYU; U.uHor.value.fromArray(M[4]); U.uGround.value.fromArray(M[4]).multiplyScalar(.8); U.uMid.value.fromArray(M[5]); U.uTop.value.fromArray(M[6]); U.uSun.value.fromArray(M[7]); U.uMoon.value = M[15]; U.uStar.value = M[15] * .3 /* read as snow */; U.uBand.value = M[15] * .3; }
  function light_() {
    const night = M[15]; sky_(); moonL.intensity = paint(moonL.color, M[1]); hemi.intensity = paint(hemi.color, M[2]); hemi.groundColor.setRGB(M[3][0] / hemi.intensity, M[3][1] / hemi.intensity, M[3][2] / hemi.intensity, THREE.LinearSRGBColorSpace);
    scene.fog.color.setRGB(...M[4], THREE.LinearSRGBColorSpace); scene.fog.density = (FILM.pass >= 11 ? 1 : .1) * M[8] * clamp((MOOD.fogD || .0004) / .0004, 1, 4); FX.uniforms.uExp.value = M[9]; scene.environmentIntensity = M[10]; bloom.strength = FILM.pass >= 12 ? M[11] : 0;
    /* the game turns its sun slowly after the driver (GFX.az = 2.8 behind the view); late in the day it walks round to the front */
    if (GFX.az !== undefined) HR.az = GFX.az + TUNE.gfxAz; const az = (HR.az ?? 0) - lerp(.40, 2.8, M[14]), c = Math.cos(M[13]); sd.set(Math.cos(az) * c, Math.sin(M[13]), Math.sin(az) * c);
    moonL.position.copy(moonL.target.position).addScaledVector(sd, 400); moonL.updateMatrixWorld(); if (SKYU.uSunD) SKYU.uSunD.value.set(sd.x, Math.max(sd.y * .55, .05), sd.z).normalize();
    /* the far hills know neither light nor haze: they sink into the colour of the hour */
    if (HUB.ridge) HUB.ridge.traverse(o => { const m = o.material; if (!m || !m.color) return; const c = m.userData.hrC || (m.userData.hrC = m.color.clone()), k = lerp(1, .07, clamp((M[9] - .82) / .48, 0, 1)); m.color.setRGB(c.r * lerp(k, M[4][0], .25), c.g * lerp(k, M[4][1], .25), c.b * lerp(k, M[4][2], .25), THREE.LinearSRGBColorSpace); });
    FILM.light.sun.copy(sd); if (filmU) filmU.value[2] = M[16];
  }
  let due = 0; { const f = scene.onBeforeRender; scene.onBeforeRender = function () { if (f) f.apply(this, arguments); if (due) { due = 0; light_(); } }; }
  /* the reflection picture is kept by the game for each of its moods; ours change inside one of them, so it is drawn anew five times a day */
  ENVSC.onBeforeRender = (f => function () { if (f) f.apply(this, arguments); if (riding()) sky_(); })(ENVSC.onBeforeRender);
  const EDGE = [4.8, 8, 16.4, 17.8, 18.9, 20.4]; let part = -1;
  function env_(h) { let p = 0; for (const e of EDGE) if (h >= e) p++; p %= EDGE.length; if (p === part) return; const first = part < 0; part = p; const id = MOOD.id, o = ENVC.get(id); if (first && !o) return; ENVC.delete(id); buildEnv(); if (!o || o === scene.environment) return; scene.traverse(q => { for (const m of [].concat(q.material || [])) if (m && m.envMap === o) m.envMap = scene.environment; }); for (const m of GFX.pm) if (m.envMap === o) m.envMap = scene.environment; if (GFX.room === o) GFX.room = scene.environment; const rt = o.userData.rt; rt ? rt.dispose() : o.dispose(); }

  /* ---- light on surfaces ---- */
  const N = 10, U = { uHr: new Float32Array(4), uHrG: new Float32Array(4), uHrL: new Float32Array(N * 4), uHrC: new Float32Array(N * 4) };   // uHr: on, share of lit streets, my head lamps; uHrG: car x y z, heading; L: place, strength; C: colour, fall-off
  for (const k in U) THREE.ShaderLib.physical.uniforms[k] = { value: U[k] };
  THREE.ShaderChunk.fog_pars_fragment += `
#ifdef STANDARD
uniform vec4 uHr,uHrG,uHrL[${N}],uHrC[${N}];
float hrH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
#endif`;
  THREE.ShaderChunk.emissivemap_fragment += `
#if defined( STANDARD ) && defined( USE_FOG )
if(uHr.x>.002){ vec3 hrV=(vec4(-vViewPosition,0.)*viewMatrix).xyz,hrP=cameraPosition+hrV,hrN=(vec4(normal,0.)*viewMatrix).xyz;
  #ifdef HR_WIN
  { float hrS=.88*hrH(floor(hrP.xz/75.)); totalEmissiveRadiance*=vec3(1.,.74,.44)*mix(.12,1.,smoothstep(hrS,hrS+.12,uHr.y)); }   // street by street
  #endif
  float hrD=dot(hrV,hrV);
  if(hrD<8100.){ vec3 hrE=vec3(0.),hrG=vec3(0.); float hrY=hrP.y-uHrG.y;
    #ifdef FILM_WET
      vec3 hrR=normalize(hrV); hrR.y=abs(hrR.y); float hrW=.10+.9*max(fmPud,smoothstep(.40,.2,roughnessFactor)*.6);
    #endif
    if(hrY<11.){
    #pragma unroll_loop_start
    for ( int i = 0; i < ${N}; i ++ ) {
      if(uHrL[ i ].w>.01){ vec3 d=uHrL[ i ].xyz-hrP; float q=dot(d,d);
        if(q<700.)hrE+=uHrC[ i ].rgb*(uHrL[ i ].w*max(dot(hrN,d)*inversesqrt(q+.01)*.8+.2,0.)*(1.-q/700.)/(1.+q*uHrC[ i ].a));
        #ifdef FILM_WET
          float s=dot(d,hrR); if(s>0.){ vec3 e=d-hrR*s; float k=(dot(e.xz,e.xz)+e.y*e.y*.10)/(.035+s*s*.0006); if(k<5.)hrG+=uHrC[ i ].rgb*(uHrL[ i ].w*exp(-k)); }   // rain only: the lamp stands in the wet road, drawn out upright; a dry one just takes its light
        #endif
      }
    }
    #pragma unroll_loop_end
    }
    vec2 a=hrP.xz-uHrG.xz,w=vec2(sin(uHrG.w),cos(uHrG.w)); float f=dot(a,w),l=a.x*w.y-a.y*w.x; if(f>2.&&f<52.)hrE+=vec3(1.,.88,.68)*(uHr.z*smoothstep(2.,8.,f)*smoothstep(52.,12.,f)*exp(-l*l/(3.+f*f*.06)-hrY*hrY*.12));
    if(abs(hrN.y)<.5)hrE+=vec3(1.,.60,.28)*(uHr.x*.30*exp(-max(hrY,0.)*.38)*step(.4,hrH(floor(hrP.xz/7.))));   // shop fronts and doors warm the foot of the walls
    totalEmissiveRadiance+=diffuseColor.rgb*hrE;
    #ifdef FILM_WET
      totalEmissiveRadiance+=hrG*hrW*.55;
    #endif
  } }
#endif`;
  /* windows = materials of the city whose glow has its own picture (boards glow with their picture and stay as they are). Marked behind the loading curtain */
  ldPrewarm = (f => function () { const mark = m => { if (m && m.isMeshStandardMaterial && !(m.defines && 'HR_WIN' in m.defines)) { m.defines = Object.assign(m.defines || {}, { HR_WIN: '' }); m.needsUpdate = true; } };
    if (HUB.grp) HUB.grp.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.emissiveMap && m.emissiveMap !== m.map) mark(m); }); for (const k of ['com', 'sub']) if (KMM[k]) mark(KMM[k]); return f.apply(this, arguments); })(ldPrewarm);

  /* ---- who gives light: 6 lamp posts, 2 signs or shop windows, my 2 tail lamps ---- */
  let lampOf = null, lamps = [], near = [], signs = [], lookT = -1;
  const SIGN = ['#c8342a', '#1f5fa8', '#f2b52c', '#2f8a48', '#f4efe2', '#5a50a0'].map(c => new THREE.Color(c).lerp(new THREE.Color('#ffb060'), .45));
  function look() {   // four times a second: the nearest, a little more those ahead
    if (lampOf !== HUB.props) { lampOf = HUB.props; lamps = (HUB.props || []).filter(p => p.t === 'lamp').map(p => ({ p, x: p.x + Math.cos(p.ry) * 1.2, y: p.y + 6.6, z: p.z - Math.sin(p.ry) * 1.2, w: 0 })); }
    const fx = Math.sin(RO.h) * 14, fz = Math.cos(RO.h) * 14, dist = o => Math.hypot(o.x - RO.x - fx, o.z - RO.z - fz), pick = (L, n, far) => { const A = []; for (const o of L) { const d = dist(o); if (d < far) { o.d = d; A.push(o); } } A.sort((a, b) => a.d - b.d); const end = A.length > n ? A[n].d : far; A.length = Math.min(n, A.length); for (const o of A) o.k = clamp((end - o.d) / 8, 0, 1); return A; };   // the last one comes in softly
    near = pick(lamps.filter(o => Math.abs(o.x - RO.x) < 90 && Math.abs(o.z - RO.z) < 90 && o.p.alive !== false), 6, 80);
    const im = scene.getObjectByName('ladder'), S = []; if (im && im.visible && im.count) { const a = im.geometry.attributes, m = im.instanceMatrix.array; for (let i = 0; i < im.count; i++) { const kd = a.aKind.array[i * 2], w = a.aDim.array[i * 3]; if (!(kd >= 10 || kd === 1 && w > 2.2 && m[i * 16 + 13] < RO.y + 4)) continue; const o = i * 16, x = m[o + 12], z = m[o + 14]; if (Math.abs(x - RO.x) > 60 || Math.abs(z - RO.z) > 60) continue; S.push({ x: x + m[o + 8] * 1.6, y: m[o + 13] - .5, z: z + m[o + 10] * 1.6, c: kd >= 10 ? SIGN[(kd - 10) * 5 % 6] : null }); } }
    if (!S.length) for (const p of HUB.props || []) if ((p.t === 'awning' || p.t === 'stall') && Math.abs(p.x - RO.x) < 60 && Math.abs(p.z - RO.z) < 60) S.push({ x: p.x + Math.sin(p.ry), y: p.y + 2.2, z: p.z + Math.cos(p.ry), c: null });
    const apart = []; for (const o of S.sort((a, b) => dist(a) - dist(b))) { if (apart.length > 3) break; if (apart.every(q => Math.hypot(q.x - o.x, q.z - o.z) > 6)) apart.push(o); } signs = pick(apart, 2, 60);
  }
  function lit_() {
    const n = HR.n, L = U.uHrL.fill(0), C = U.uHrC; let j = 0; const put = (x, y, z, w, r, g, b, a) => { L.set([x, y, z, w], j * 4); C.set([r, g, b, a], j++ * 4); };
    const s = Math.sin(RO.h), c = Math.cos(RO.h), br = CTL.brk > .05 ? 2.2 : 1; for (const q of [-.8, .8]) put(RO.x - s * 2.9 + c * q, RO.y + .95, RO.z - c * 2.9 - s * q, n * .8 * br, 1, .07, .03, 1.1);
    for (const o of near) put(o.x, o.y, o.z, n * o.k * 5, 1, .64, .30, .035);
    for (const o of signs) o.c ? put(o.x, o.y, o.z, n * o.k * 1.5, o.c.r, o.c.g, o.c.b, .12) : put(o.x, o.y, o.z, n * o.k * 1.5, 1, .60, .27, .12);
    U.uHr.set([n, HR.win, n * 1.0, j]); U.uHrG.set([RO.x, RO.y, RO.z, RO.h]); HR.lit = j;
  }

  /* ---- far cars: white when they come, red when they go ---- */
  const MAXP = 460, gp = new Float32Array(MAXP * 3), gc = new Float32Array(MAXP * 4); let dots = null, flow = [], flowAt = [1e9, 0], flowOf = null;
  /* alpha of the picture says how near a thing is: 1 keeps the lamps out of the far blur */
  const dotMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false, uniforms: { uPx: { value: 1 }, uFog: { value: 0 } },
    vertexShader: 'attribute vec4 aC;varying vec3 vC;uniform float uPx,uFog;void main(){vec4 p=viewMatrix*vec4(position,1.);float d=-p.z;p.xyz*=.985;gl_Position=projectionMatrix*p;gl_PointSize=clamp(uPx*1.4/max(d,1.),uPx*.0115,uPx*.022);vC=aC.rgb*aC.a*exp(-uFog*d*.45);}',
    fragmentShader: 'varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;gl_FragColor=vec4(vC*(smoothstep(.6,.2,r)*4.5+.5*max(1.-r,0.)),smoothstep(1.,.5,r));}' });
  function flows() {   // streets 230 to 1500 m away where cars drive that the game does not hold: always the same for the same place
    const NN = HUB.nodes; flow = []; if (!NN) return; const cand = []; for (let i = 0; i < NN.ng; i++) { const a = NN[i], d = Math.hypot(a.x - RO.x, a.z - RO.z); if (d < 230 || d > 1500) continue; for (const k of a.nb) { const b = NN[k]; if (!b || k >= NN.ng) continue; const l = Math.hypot(b.x - a.x, b.z - a.z); if (l < 45 || a.y == null && b.y == null && l > 400) continue; cand.push([mod(Math.sin(i * 12.99 + k * 78.2) * 43758.5, 1) * (.4 + d / 1500), a, b, l]); } }
    cand.sort((p, q) => p[0] - q[0]); const yOf = a => a.y ?? groundY(a.x, a.z); for (const [r, a, b, l] of cand.slice(0, 150)) flow.push({ a, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, ya: yOf(a), yb: yOf(b), l, off: Math.min(6, (Math.min(a.w || 14, b.w || 14)) * .22), ph: mod(r * 97.3, 1), v: 11 + mod(r * 31.7, 1) * 7 });
  }
  function dots_() {
    if (!dots) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(gp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aC', new THREE.BufferAttribute(gc, 4).setUsage(THREE.DynamicDrawUsage)); dots = new THREE.Points(g, dotMat); dots.frustumCulled = false; dots.renderOrder = 3; dots.name = 'film-far-cars'; dots.userData.keep = 1; dots.raycast = () => { }; }
    if (dots.parent !== scene) scene.add(dots); dots.visible = HR.n > .05 && !!HR.fx; if (!dots.visible) return;
    if (flowOf !== HUB.nodes || Math.hypot(RO.x - flowAt[0], RO.z - flowAt[1]) > 160) { flowOf = HUB.nodes; flowAt = [RO.x, RO.z]; flows(); }
    const e = camera.position; let j = 0; const pair = (x, y, z, dx, dz, k) => { if (j + 2 > MAXP || k < .02) return; const vx = e.x - x, vz = e.z - z, d = Math.hypot(vx, vz), come = vx * dx + vz * dz > 0, f = come ? 2.3 : -2.3, w = Math.max(.72, d * .0052); for (const s of [-w, w]) { gp.set([x + dx * f - dz * s, y + .9, z + dz * f + dx * s], j * 3); gc.set(come ? [1, .86, .62, k * HR.n] : [1, .07, .03, k * HR.n], j++ * 4); } };
    for (const c of HUB.cars || []) { if (c.dead > 0) continue; const im = HUB.cim[c.k]; if (!im) continue; const d = Math.hypot(c.x - RO.x, c.z - RO.z); if (d < 50 || d > 1500) continue; im.getMatrixAt(c.j, FL_hm); const m = FL_hm.elements, l = Math.hypot(m[8], m[10]) || 1; if (m[0] * m[0] + m[2] * m[2] < .01) continue; pair(m[12], m[13], m[14], m[8] / l, m[10] / l, clamp((d - 50) / 40, 0, 1)); }
    for (const f of flow) { const t = mod(T * f.v / f.l + f.ph, 1), x = f.a.x + f.dx * f.l * t - f.dz * f.off, z = f.a.z + f.dz * f.l * t + f.dx * f.off, d = Math.hypot(x - RO.x, z - RO.z); pair(x, lerp(f.ya, f.yb, t) + .1, z, f.dx, f.dz, clamp(Math.min(t, 1 - t) * f.l / 18, 0, 1) * clamp((d - 200) / 60, 0, 1)); }   // comes out of a side street, goes into one
    dots.geometry.setDrawRange(0, HR.pts = j); for (const k of ['position', 'aC']) { const a = dots.geometry.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, j * a.itemSize); a.needsUpdate = true; }
    dotMat.uniforms.uPx.value = composer.readBuffer.height; dotMat.uniforms.uFog.value = scene.fog.density;
  }

  function hours_() {
    if (!riding()) { due = 0; U.uHr[0] = 0; if (dots) dots.visible = false; return; }
    const h = HR.h = mod(FL_time() * 24, 24); moodAt(h); HR.n = lampsAt(h); HR.win = h > 12 ? ss(17.4, 20.6, h) * (1 - .3 * ss(21.8, 23.5, h)) : h < 7.5 ? .7 - .45 * ss(0, 2, h) + .4 * ss(5, 6, h) * (1 - ss(6.2, 7.2, h)) : 0;
    env_(h); if (HR.n > .002) { const t = performance.now(); if (t - lookT > 250 || t < lookT) { lookT = t; look(); } lit_(); if (!HR.fx) U.uHr[3] = U.uHr[2] = U.uHr[0] = 0; } else U.uHr[0] = 0; dots_(); due = 1;
  }
  composer.render = (f => function () { try { hours_(); } catch (e) { due = 0; U.uHr[0] = 0; if (!HR.err) console.error('film hours', HR.err = e); } return f.apply(this, arguments); })(composer.render);
}
