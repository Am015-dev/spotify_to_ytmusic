/* BASE: light, sky, haze, film curve, DRY road, plastic surface. For the other files:
     FILM.q                          0 best .. 3 weakest; follows the game's own speed control (?fq=0..3 holds it)
     FILM.mat(material, {kind})      'brick' | 'road' | 'metal' | 'glass' | 'rubber'; returns the material. Untagged materials are plain plastic already
     FILM.mood(name)                 'day' | 'evening' | null = as the game's own clock and race say; returns the mood in use
     FILM.pass                       ?pass=0..12: how many of the twelve passes (knowledge/3d-look/17) are built in, to compare; 12 = all
     FILM.light                      { sun: Vector3 to the sun, night: 0..1, wet: 0..1 } of this picture, read only
   How: the changes sit in the shader library's own pieces, so every material of the game gets them, also those that patch themselves.
   Shared numbers are Float32Arrays: the library clones vectors for each material but hands arrays on as they are, so one write reaches all. */
const FILM_PH = matchMedia('(pointer:coarse)').matches && !/[?&]fq=[01]/.test(location.search);   // a phone never shows steps 0 and 1: their code is not even built there (start time)
FILM.x = FILM_PH ? '2.' : 'uFilm.x';   // the step as the shaders read it
const FILM_P = FILM.pass = clamp(+(new URLSearchParams(location.search).get('pass') ?? 12), 0, 12), FILM_IF = (n, a, b = '') => FILM_P >= n ? a : b;
const FILM_U = new Float32Array([FILM_PH ? 2 : 1, 0, 1, 1]);   // quality, wet (only on a track whose theme is rain), sun in the haze, -
for (const k of ['physical', 'basic', 'lambert', 'phong']) THREE.ShaderLib[k].uniforms.uFilm = { value: FILM_U };
{
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex += `
#ifdef STANDARD
varying vec3 vFilm;
#endif`;
  C.fog_vertex += `
#ifdef STANDARD
vFilm = transformed;
#ifdef USE_INSTANCING
vFilm = vFilm * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) + fract(instanceMatrix[3].zxy * .371) * 9.;
#endif
#endif`;
  C.fog_pars_fragment += `
#ifdef STANDARD
varying vec3 vFilm; uniform vec4 uFilm;
#if defined( FILM_FINE ) || defined( FILM_ROAD )
#define FMX ${FILM.x}
#else
#define FMX 2.
#endif
vec3 fmLaid=vec3(0.);   // tilt of this brick, slope at its edges along the wall and up; set where the game draws the joints
float fmH(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
float fmN(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(fmH(i),fmH(i+vec2(1,0)),f.x),mix(fmH(i+vec2(0,1)),fmH(i+vec2(1,1)),f.x),f.y);}
#ifdef FILM_ROAD
uniform sampler2D tFilmPrev; uniform mat4 mFilmPrev; uniform float uFilmMir; float fmPud=0.;
float fmFbm(vec2 p){return fmN(p)*.5+fmN(p*2.13+7.)*.28+fmN(p*4.7+3.)*.15+fmN(p*9.9)*.07;}
float fmTwo(vec2 p){return fmN(p)*.58+fmN(p*2.13+7.)*.42;}   // two waves instead of four, from step 2 on
/* only in rain (FILM_WET, 85-night.js): the last picture, looked up where the mirror ray stands 45 m out. A dry road mirrors nothing */
vec3 fmMirror(vec3 e){
#ifdef FILM_WET
 if(uFilmMir<.5||fmPud<.01)return e; vec3 V=(vec4(-vViewPosition,0.)*viewMatrix).xyz,d=normalize(V); vec3 n=normalize(vec3(fmN(vFilm.xz*2.3)-.5,34.,fmN(vFilm.xz*2.3+9.)-.5)); vec4 q=mFilmPrev*vec4(cameraPosition+V+reflect(d,n)*45.,1.); if(q.w<=0.)return e; vec2 s=q.xy/q.w*.5+.5; vec2 k=smoothstep(vec2(0.),vec2(.08),s)*smoothstep(vec2(0.),vec2(.08),1.-s); return mix(e,min(texture2DLodEXT(tFilmPrev,s,0.).rgb,vec3(6.)),k.x*k.y*fmPud);
#else
 return e;
#endif
 }
#endif
#endif`;
  /* haze: thin near, thick far, warm towards the sun. Alpha of solid things carries how far away they are, for the far blur */
  C.fog_fragment = `#ifdef USE_FOG
	#ifdef FOG_EXP2
	{ float fmD=vFogDepth; vec3 fmC=fogColor;
	#if defined( STANDARD )
		fmD=length(vViewPosition);
		#if NUM_DIR_LIGHTS > 0
			fmC+=directionalLights[0].color*(.075*uFilm.z*pow(max(dot(-vViewPosition/fmD,directionalLights[0].direction),0.),6.));
		#endif
	#endif
	#ifndef OPAQUE
		fmD*=.3;   // signs, markers and rings stay readable
	#endif
	#if defined( STANDARD ) && defined( OPAQUE ) && ! defined( FILM_ROAD )
		gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722))),.30*smoothstep(28.,150.,fmD));   // colour belongs to what is near
	#endif
	gl_FragColor.rgb=mix(gl_FragColor.rgb,fmC,(1.-exp(-fogDensity*fmD))*.94);
	#ifdef OPAQUE
		gl_FragColor.a=1.-clamp((fmD-70.)/420.,0.,1.);
	#endif
	}
	#else
		float fogFactor=smoothstep(fogNear,fogFar,vFogDepth); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
	#endif
#endif`;
  /* surface: runs after colour, roughness and normal are known, before the light */
  C.normal_fragment_maps += `
#if defined( STANDARD ) && defined( FILM_ROAD )
/* road: dry light asphalt. P in metres. The game's picture tells only where the painted lines are; grain, wear and wheel tracks are made here, each fades out before it can shimmer */
{ vec2 fmP=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz,fmPx=dFdx(fmP),fmPy=dFdy(fmP); float px=max(length(fmPx),length(fmPy));
  vec3 c=diffuseColor.rgb; float hi=max(c.r,max(c.g,c.b)),paint=smoothstep(.30,.50,hi); vec3 tar=mix(vec3(1.),c/max(hi,.02),.22)*vec3(.094,.102,.120); vec2 b=vec2(0.);
  ${FILM_IF(2, `float big=fmTwo(fmP*.09+3.),mid=mix(.5,fmN(fmP*7.),smoothstep(.05,.015,px)); tar*=(.84+.32*big)*(.97+.06*mid);
  #ifdef FILM_LANES
  { float du=dFdx(vMapUv.x),dv=dFdy(vMapUv.x),det=fmPx.x*fmPy.y-fmPx.y*fmPy.x,W=abs(det)/max(length(vec2(du*fmPy.y-dv*fmPx.y,dv*fmPx.x-du*fmPy.x)),1e-6);   // width of this road in metres
    if(W>6.&&W<45.){ float n=W<9.?2.:W<24.?4.:6.,q=abs((fract(vMapUv.x*n)-.5)*W/n)-.80,t=exp(-q*q*9.)*smoothstep(.5,.1,px); tar*=1.-t*(.11+.10*fmN(vec2(vMapUv.x*W*3.,vMapUv.y*2.))); } }   // two worn wheel tracks a lane
  #endif
  float fw=smoothstep(.045,.014,px); if(fw>0.)tar*=1.+((fmN(fmP*21.)-.5)*.30+(fmN(fmP*37.+9.)-.5)*.22)*fw;   // coarser grain that still reads beside the car
  float f=smoothstep(.011,.004,px); if(f>0.){ float g=fmN(fmP*62.),h=fmN(fmP*97.+31.); tar*=1.+((g-.5)*.34+smoothstep(.74,.92,h)*.42-smoothstep(.26,.08,h)*.26)*f; ${FILM_IF(3, 'b=(vec2(fmN(fmP*62.+vec2(.35,0.)),fmN(fmP*62.+vec2(0.,.35)))-g)*.55*f;')} }`)}
  diffuseColor.rgb=mix(tar,c*.84,paint); roughnessFactor=${FILM_IF(4, 'mix(.93,.62,paint)', '.6')}; metalnessFactor=0.;
  normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.95)+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz);   // pieces of road lie at slightly different angles: mostly lit as one
  #ifdef FILM_WET
  { float w=uFilm.y*smoothstep(.42,.60,fmTwo(fmP*.16+3.)); diffuseColor.rgb*=1.-.55*w; roughnessFactor=mix(roughnessFactor,.52,w); fmPud=.30*uFilm.y*smoothstep(.62,.68,fmTwo(fmP*.16+3.)); }   // rain: a thin film, no pools
  #endif
}
#endif
#if defined( STANDARD ) && defined( USE_FOG ) && defined( OPAQUE ) && ! defined( FILM_ROAD )
{ vec3 fmUp=(vec4(normal,0.)*viewMatrix).xyz;
  #if ! defined( FILM_RUBBER ) && ! defined( FILM_GLASS ) && ! defined( FILM_METAL )
    roughnessFactor=min(roughnessFactor,fmUp.y>.9?.62:.40);
  #endif
  ${FILM_IF(7, `#if defined( DOUBLE_SIDED ) && NUM_DIR_LIGHTS > 0
    totalEmissiveRadiance+=diffuseColor.rgb*directionalLights[0].color*(.24*max(-dot(normal,directionalLights[0].direction),0.));   // leaves, flags, awnings: sun from behind comes through in their own colour
  #endif`)}
  if(fmLaid!=vec3(0.)){ vec3 fmS=normalize(cross(vec3(0.,1.,0.),fmUp)+vec3(1e-5,0.,0.)); normal=normalize(normal+(viewMatrix*vec4(fmS*(fmLaid.x*.09+fmLaid.y)+vec3(0.,fmLaid.z,0.),0.)).xyz); roughnessFactor=min(roughnessFactor,.30); }
}
#endif`;
  /* the sky in the reflection is wanted, its flat fill is not: the two-colour light does that */
  C.lights_fragment_maps = C.lights_fragment_maps.replace(/iblIrradiance \+= (getIBLIrradiance\([^;]*\));/, 'iblIrradiance += .3 * $1;')
    .replace('#ifdef USE_CLEARCOAT', '#ifdef FILM_ROAD\n\t\tradiance = fmMirror(radiance);\n\t#endif\n\t#ifdef USE_CLEARCOAT');
}
GB_MAT.defines = Object.assign(GB_MAT.defines || {}, { FILM_FINE: '' }); GB_MAT.needsUpdate = true;   // marks everything the garage builds, for 85-night.js
FILM.mat = function (m, o) {
  const k = 'FILM_' + o.kind.toUpperCase(), r = { brick: [.19, 0], road: [.93, 0], metal: [.22, 1], glass: [.05, 0], rubber: [.62, 0] }[o.kind];
  if (!r) throw Error('FILM.mat: unknown kind ' + o.kind);
  if (!m || m.defines && k in m.defines) return m;
  for (const d in m.defines) if (d.startsWith('FILM_')) delete m.defines[d];
  m.defines = Object.assign(m.defines || {}, { [k]: '' }); m.roughness = r[0]; m.metalness = r[1]; if (o.kind === 'road' && m.map && !(HUB.M && m.map === HUB.M.jn)) m.defines.FILM_LANES = '';   // a junction has no lanes
  if (o.kind === 'road') { const f = m.onBeforeCompile, c = m.customProgramCacheKey; m.onBeforeCompile = function (sh, R) { f.call(this, sh, R); Object.assign(sh.uniforms, FILM_MIR); }; m.customProgramCacheKey = function () { return c.call(this) + '|film road'; }; }
  m.needsUpdate = true; return m;
};
const FILM_MIR = { tFilmPrev: { value: null }, mFilmPrev: { value: new THREE.Matrix4() }, uFilmMir: { value: 0 } };
/* the game draws joints on its walls as lines of colour: give the same bricks their own tilt and rounded edges */
BW_code = (f => k => f(k).replace('bwT=(1.+(h-.5)*.07)', '{ vec2 e=vec2(fract(bU),fract(bv)); vec2 fw=vec2(fwidth(bU)*2.,fwidth(bv)); float vis=clamp(1.-fw.y*3.,0.,1.); fmLaid=vec3((h-.5)*vis,(smoothstep(.93,1.,e.x)-smoothstep(.07,0.,e.x))*.45*vis,(smoothstep(.86,1.,e.y)-smoothstep(.14,0.,e.y))*.5*vis); }\n  bwT=(1.+(h-.5)*.07)'))(BW_code);
/* roads: everything that wears one of the game's road pictures. Looked for behind the loading curtain, before the shaders are built */
const FILM_ROADT = new WeakSet(); abTex = (f => function () { const t = f.apply(this, arguments); FILM_ROADT.add(t); return t; })(abTex);
function FILM_roads(root) { const M = HUB.M || {}; for (const t of [M.road && M.road.map, M.jn, M.street && M.street.map, M.resSt && M.resSt.map, MAT.road && MAT.road.map]) if (t) FILM_ROADT.add(t);
  root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.map && m.isMeshStandardMaterial && FILM_ROADT.has(m.map)) FILM.mat(m, { kind: 'road' }); }); }
ldPrewarm = (f => function () { FILM_roads(scene); return f.apply(this, arguments); })(ldPrewarm);
loadTrack = (f => function () { const r = f.apply(this, arguments); if (WORLD) FILM_roads(WORLD); return r; })(loadTrack); if (WORLD) FILM_roads(WORLD);

/* light. Numbers of the trial; the library divides by pi, the trial did not */
const FILM_V = (a, k = 1) => new THREE.Vector3(a[0] * k, a[1] * k, a[2] * k);
const FILM_MOODS = {
  day: { sunC: FILM_V([15.5, 11.6, 7.4]), skyC: FILM_V([1.2, 1.7, 3.0]), gndC: FILM_V([1.0, .80, .62]), fog: FILM_V([.48, .62, .88], .9), mid: FILM_V([.10, .40, .98], .95), top: FILM_V([.015, .14, .66], .95), glow: FILM_V([1, .72, .40], .30), far: .00045, exp: .56, env: .7, bloom: .16, thr: 4.5, n: 0 },
  evening: { sunC: FILM_V([1, .56, .32], 1.5 * Math.PI), skyC: FILM_V([.40, .42, .74], .42 * Math.PI), gndC: FILM_V([.50, .32, .36], .20 * Math.PI), fog: FILM_V([.62, .30, .34], .42), mid: FILM_V([.62, .24, .30], .42), top: FILM_V([.06, .10, .36], .5), glow: FILM_V([1, .42, .30], .16), far: .0011, exp: .98, env: .8, bloom: .16, thr: 2.2, n: 1 },
};
const FILM_L = {}; for (const k in FILM_MOODS.day) { const v = FILM_MOODS.day[k]; FILM_L[k] = v.isVector3 ? v.clone() : v; }
FILM.light = { sun: new THREE.Vector3(0, 1, 0), night: 0, wet: 0 }; TUNE.gfxEl = .44; TUNE.gfxAz = 2.2;   // low sun from the side: long shadows
let FILM_name = null;
FILM.mood = function (name) { if (name !== undefined) { if (name && !FILM_MOODS[name]) throw Error('FILM.mood: unknown mood ' + name); FILM_name = name; ENV_old.push(...ENVC.values()); ENVC.clear(); ENVD = true; } return FILM_name || (FILM.light.night > .5 ? 'evening' : 'day'); };
/* wet only where the place itself is about rain: the storm races and the rain track. The city is always dry */
let FILM_rain = false;
function FILM_wet() { const w = !!WORLD && !RO.on && state !== 'roam' && MOOD.id === 'storm'; if (w === FILM_rain) return; FILM_rain = w; if (WORLD) WORLD.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.defines && 'FILM_ROAD' in m.defines) { if (w) m.defines.FILM_WET = ''; else delete m.defines.FILM_WET; m.needsUpdate = true; } }); }
/* every part of the game that owns light writes its own numbers at its own time, so the film's are written last, before each picture */
function FILM_apply() {
  const n = FILM_name ? FILM_MOODS[FILM_name].n : Math.min(1, MOOD.lamps || 0), A = FILM_MOODS.day, B = FILM_MOODS.evening, L = FILM_L, U = SKYU;
  for (const k in L) if (L[k].isVector3) L[k].lerpVectors(A[k], B[k], n); else L[k] = A[k] + (B[k] - A[k]) * n;
  const set = (c, v) => { const m = Math.max(v.x, v.y, v.z); c.setRGB(v.x / m, v.y / m, v.z / m, THREE.LinearSRGBColorSpace); return m; };
  const own = !FILM_name, grey = own ? MOOD.cloud || 0 : 0;   // storm and fog keep their weather
  moonL.intensity = set(moonL.color, L.sunC) * (1 - .7 * grey); hemi.intensity = set(hemi.color, L.skyC); hemi.groundColor.setRGB(L.gndC.x / hemi.intensity, L.gndC.y / hemi.intensity, L.gndC.z / hemi.intensity, THREE.LinearSRGBColorSpace);
  U.uTop.value.copy(L.top); U.uMid.value.copy(L.mid); U.uHor.value.copy(L.fog); U.uGround.value.copy(L.fog).multiplyScalar(.8); U.uSun.value.copy(L.glow); U.uCloud.value = grey; U.uBand.value = n * .3; U.uMoon.value = clamp(n * 2 - 1, 0, 1); U.uStar.value = U.uMoon.value * .12;
  scene.fog.color.setRGB(L.fog.x, L.fog.y, L.fog.z, THREE.LinearSRGBColorSpace); scene.fog.density = (FILM_P >= 11 ? 1 : .1) * L.far * (own ? clamp(MOOD.fogD / .0004, 1, 4) : 1); scene.environmentIntensity = L.env; bloom.strength = FILM_P >= 12 ? L.bloom : 0; bloom.radius = .45; FX.uniforms.uExp.value = L.exp;
  FILM.light.sun.copy(moonL.position).sub(moonL.target.position).normalize(); FILM.light.night = n; FILM_wet(); FILM.light.wet = FILM_U[1] = FILM_rain ? .6 : 0; FILM_U[2] = 1 - n * .5;
  FILM.q = FILM_Q >= 0 ? FILM_Q : Math.max(FILM_PH ? 2 : 0, FILM_step()); FILM_U[0] = FILM.q;
}
/* the game's speed control steps shadows, distance and size; 3 is for a machine that is still slower than 22 pictures a second at its lowest step */
let FILM_slow = 0, FILM_last = 0;
function FILM_step() { const t = performance.now(), d = t - FILM_last, l = LK_LV.indexOf(LK_lvl()); FILM_last = t; if (l < 3) FILM_slow = 0; else if (d < 1000) FILM_slow = clamp(FILM_slow + (d > 45 ? d : -d / 4), 0, 6000); return l < 3 ? l : FILM_slow > 3000 ? 3 : 2; }
const FILM_Q = +(new URLSearchParams(location.search).get('fq') ?? -1); FILM.q = FILM_PH ? 2 : 1;
Object.defineProperty(bloom, 'threshold', { configurable: true, get() { return FILM_L.thr; }, set() {} });
skyMat.fragmentShader = skyMat.fragmentShader.replace('gl_FragColor=vec4(c,1.)', 'gl_FragColor=vec4(c,0.)'); skyMat.needsUpdate = true;   // the sky is as far as it gets

/* one reflection picture for everything: the film's sky over a street of coloured blocks */
{
  ENVSC.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') o.visible = false; });
  const lit = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }), cols = ['#c8442e', '#e8b23a', '#4f8fd0', '#e9e4d8', '#4c9a4e', '#d9843a'];
  const g = new THREE.Mesh(new THREE.CircleGeometry(95, 32), lit('#8d8a80', .8)); g.rotation.x = -Math.PI / 2; g.position.y = -6; ENVSC.add(g);
  for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * Math.PI * 2; if (Math.abs(Math.sin(a)) < .2) continue; const h = 10 + (i * 7 % 5) * 5, b = new THREE.Mesh(new THREE.PlaneGeometry(16, h), lit(cols[i % 6], 1.1)); b.position.set(Math.cos(a) * 70, h / 2 - 6, Math.sin(a) * 70); b.lookAt(0, b.position.y, 0); ENVSC.add(b); }
  buildEnv = (f => function () { FILM_apply(); return f.apply(this, arguments); })(buildEnv); GFX_room = () => scene.environment; ENV_old.push(...ENVC.values()); ENVC.clear(); ENVD = true;
}

/* finish: bad numbers cleaned first, film curve last (in place of grade and output) */
const FILM_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FILM_quad = { sc: new THREE.Scene(), cam: new THREE.Camera(), me: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)) }; FILM_quad.me.frustumCulled = false; FILM_quad.sc.add(FILM_quad.me);
const FILM_pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: FILM_VS, fragmentShader: fs, uniforms: Object.fromEntries(u.map(k => [k, { value: null }])), depthTest: false, depthWrite: false, toneMapped: false });
/* a full-screen pass is built in the background while the city loads, not in the middle of the first picture, where everything waits for it */
FILM.warm = (ms, rt) => { const old = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.setRenderTarget(rt); for (const k of [THREE.ACESFilmicToneMapping, tm]) { renderer.toneMapping = k; for (const m of ms) { FILM_quad.me.material = m; renderer.compile(FILM_quad.sc, FILM_quad.cam); } } renderer.toneMapping = tm; renderer.setRenderTarget(old); };   // city and menu use different colour curves, each needs its own
const FILM_FAR = {
  enabled: true, needsSwap: true, clear: false, renderToScreen: false, w: 0, h: 0, px: new THREE.Vector2(),
  rt: [2].map(d => { const t = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }); t.div = d; return t; }),
  down: FILM_pass('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;vec4 g(vec2 o){vec4 c=texture2D(t,vUv+o*px);float ok=c.r>=0.&&c.g>=0.&&c.b>=0.?1.:0.;return vec4(min(c.rgb,vec3(20.))*ok,clamp(c.a,0.,1.));}void main(){gl_FragColor=(g(vec2(-.5,-.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5))+g(vec2(.5,.5)))*.25;}', ['t', 'px']),
  mix: FILM_pass('varying vec2 vUv;uniform sampler2D t;void main(){vec4 c=texture2D(t,vUv);c.rgb=vec3(c.r>=0.?min(c.r,256.):0.,c.g>=0.?min(c.g,256.):0.,c.b>=0.?min(c.b,256.):0.);gl_FragColor=vec4(c.rgb,1.);}', ['t']),
  setSize(w, h) { this.w = w; this.h = h; const no = FILM_PH && !(FILM_rain || FILM.night); /* a phone has the small copy only while something mirrors it */ for (const t of this.rt) t.setSize(no ? 1 : Math.max(1, w / t.div | 0), no ? 1 : Math.max(1, h / t.div | 0)); },
  go(R, m, to, u) { for (const k in u) m.uniforms[k].value = u[k]; FILM_quad.me.material = m; R.setRenderTarget(to); R.render(FILM_quad.sc, FILM_quad.cam); },
  render(R, write, read) {   // cleans bad numbers, nothing else: no far blur (owner, 28 Dec: sharp). The small copy of the picture is made only where something mirrors it
    const half = this.rt[0], on = FILM.q < 3 && (FILM_rain || !!FILM.night) && !SP_S.on; if (on && half.width < 2) this.setSize(this.w, this.h); if (on) this.go(R, this.down, half, { t: read.texture, px: this.px.set(1 / this.w, 1 / this.h) });
    this.go(R, this.mix, this.renderToScreen ? null : write, { t: read.texture });
    FILM_MIR.uFilmMir.value = on ? 1 : 0; if (on) { FILM_MIR.tFilmPrev.value = half.texture; FILM_MIR.mFilmPrev.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }
  },
  dispose() { for (const t of this.rt) t.dispose(); },
};
/* the film curve goes into the game's own last effect pass: one full-screen pass less than today. A pass added after it gets finished screen colours */
FX.uniforms.uExp = { value: .82 };
{ const m = FX.material; m.fragmentShader = 'uniform float uExp;\n' + m.fragmentShader.replace('col=grade(col);', '').replace('float ab=(', `k=0.;${matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : 'k=(uSpeed*uSpeed*.13+uBoost*.05)*smoothstep(.40,.95,r)*smoothstep(.62,.40,vUv.y);'}float ab=(`).replace('vec2 o=d*ab;', 'vec2 o=vec2(0.);').replace('col*=1.-.32*smoothstep(.28,1.,r*1.3)-uBoost*.12*smoothstep(.4,1.,r);', 'col*=1.-.10*smoothstep(.45,1.,r);').replace('col+=(h(vUv*vec2(1733.,997.)+uTime)-.5)*.018;gl_FragColor=vec4(col,1.);', `
    col=max(col,0.)*uExp;col=mix(col*vec3(.97,1.,1.05),col,smoothstep(0.,.25,dot(col,vec3(.33))));col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);float fl=dot(col,vec3(.3,.59,.11));
    col=pow(max(mix(vec3(fl),col,1.24),0.),vec3(1./2.2));gl_FragColor=vec4(col+(h(vUv*vec2(1733.,997.)+uTime)-.5)*.007,1.);`); m.needsUpdate = true;
  if (!m.fragmentShader.includes('float fl=') || !m.fragmentShader.includes('k=0.;') || !m.fragmentShader.includes('o=vec2(0.)')) throw Error('the game\'s last pass has changed'); }
setTimeout(() => FILM.warm([FILM_FAR.down, FILM_FAR.mix], FILM_FAR.rt[0]), 0);
composer.passes[composer.passes.indexOf(SCRUB)] = FILM_FAR; GFX_GRADE.enabled = false; composer.passes[composer.passes.length - 1].enabled = false; RZ.w = 0; resize();
composer.render = (f => function () { FILM_apply(); return f.apply(this, arguments); })(composer.render);
/* a computer draws at the window's real points (pixel ratio 1.25 and more included): edges stay smoothed down to its last step but one */
if (matchMedia('(pointer:fine)').matches) {
  window.__BUD = 5.2e6;   // the rest of it: 60-frames.js
  applyQuality = (f => function () { const r = f.apply(this, arguments), n = LK_lvl() === 'min' ? 0 : 4; for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== n) { t.samples = n; t.dispose(); } return r; })(applyQuality); applyQuality();
}
