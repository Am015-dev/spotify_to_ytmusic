/* BASE: light, sky, haze, film curve, far blur, plastic surface. For the other files:
     FILM.q                          0 best .. 3 weakest; follows the game's own speed control (?fq=0..3 holds it)
     FILM.mat(material, {kind})      'brick' | 'road' | 'metal' | 'glass' | 'rubber'; returns the material. Untagged materials are plain plastic already
     FILM.mood(name)                 'day' | 'evening' | null = as the game's own clock and race say; returns the mood in use
     FILM.light                      { sun: Vector3 to the sun, night: 0..1, wet: 0..1 } of this picture, read only
   How: the changes sit in the shader library's own pieces, so every material of the game gets them, also those that patch themselves.
   Shared numbers are Float32Arrays: the library clones vectors for each material but hands arrays on as they are, so one write reaches all. */
const FILM_PH = matchMedia('(pointer:coarse)').matches && !/[?&]fq=[01]/.test(location.search);   // a phone never shows steps 0 and 1: their code is not even built there (start time)
FILM.x = FILM_PH ? '2.' : 'uFilm.x';   // the step as the shaders read it
const FILM_U = new Float32Array([FILM_PH ? 2 : 1, .5, 1, 1]);   // quality, wet, sun in the haze, far blur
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
/* moulded plastic seen close: slow waves, hair scratches, a finger mark here and there. u in studs; fades out before it can shimmer */
void fmSkin(vec2 u,float px,inout vec2 b,inout float r,inout float wear){
  float f0=smoothstep(.5,.1,px); vec2 e=vec2(.22,0.); float a=fmN(u*1.3); b+=vec2(fmN((u+e)*1.3)-a,fmN((u+e.yx)*1.3)-a)*.10*f0;
  float f=smoothstep(.09,.015,px); if(f<=0.)return;
  for(int i=0;i<3;i++){ float t=float(i)*1.17+.35; mat2 m=mat2(cos(t),sin(t),-sin(t),cos(t)); vec2 q=m*u; float s=fmN(vec2(q.x*.9+float(i)*31.,q.y*26.)),g=smoothstep(.86,.93,s)*smoothstep(.45,.7,fmN(q*vec2(.7,1.9)+float(i)*9.)); r+=g*.34*f; wear+=g*f; b+=m[1]*g*.05*f; }
  vec2 c=floor(u/2.6),l=fract(u/2.6)-.5; float k=fmH(c+3.7); if(k>.72){ l=(l-(vec2(fmH(c),fmH(c+9.))-.5)*.5)*2.6; float d=length(l*vec2(1.,.72)),w=smoothstep(.40,.26,d)*(.55+.45*sin(d*78.+3.*fmN(l*5.))); r+=w*.26*f; wear+=w*.35*f; } }
#ifdef FILM_ROAD
uniform sampler2D tFilmPrev; uniform mat4 mFilmPrev; uniform float uFilmMir; float fmPud=0.;
float fmFbm(vec2 p){return fmN(p)*.5+fmN(p*2.13+7.)*.28+fmN(p*4.7+3.)*.15+fmN(p*9.9)*.07;}
float fmTwo(vec2 p){return fmN(p)*.58+fmN(p*2.13+7.)*.42;}   // two waves instead of four, from step 2 on
/* what a puddle shows: the last picture, looked up where the mirror ray stands 45 m out. Outside of that picture the reflection cube stays */
vec3 fmMirror(vec3 e){ if(uFilmMir<.5||fmPud<.01)return e; vec3 V=(vec4(-vViewPosition,0.)*viewMatrix).xyz,d=normalize(V); vec3 n=normalize(vec3(fmN(vFilm.xz*2.3)-.5,34.,fmN(vFilm.xz*2.3+9.)-.5)); vec4 q=mFilmPrev*vec4(cameraPosition+V+reflect(d,n)*45.,1.); if(q.w<=0.)return e; vec2 s=q.xy/q.w*.5+.5; vec2 k=smoothstep(vec2(0.),vec2(.08),s)*smoothstep(vec2(0.),vec2(.08),1.-s); return mix(e,min(texture2DLodEXT(tFilmPrev,s,0.).rgb,vec3(6.)),k.x*k.y*fmPud); }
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
/* road: worn dark tiles of 4 studs, the game's own lines rubbed off in places, water where the ground is low */
{ vec3 fmP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,fmUp=(vec4(normal,0.)*viewMatrix).xyz; vec2 w=fmP.xz/.32,s=vec2(4.),id=floor(w/s),q=w-id*s-s*.5,d=s*.5-abs(q); float px=max(length(dFdx(w)),length(dFdy(w))),f=smoothstep(.9,.15,px),k=fmH(id),big=FMX<1.5?fmFbm(w*.045+3.):fmTwo(w*.045+3.),mid=FMX<1.5?fmFbm(w*.8):.5;
  vec3 c=diffuseColor.rgb; float hi=max(c.r,max(c.g,c.b)),paint=smoothstep(.22,.42,hi)*(FMX<1.5||hi>.22?smoothstep(.80,.45,fmN(w*1.7+11.)*.6+mid*.5):1.);
  vec3 tar=min(c,vec3(.17))*vec3(1.02,.99,.97)*(.72+.42*k)*(.72+.56*mid)*(.8+.4*big); if(k>.95)tar*=1.35; tar*=1.-smoothstep(.06+px*.6,0.,min(d.x,d.y))*.6*mix(.35,1.,f);
  diffuseColor.rgb=mix(tar,c*(.8+.3*mid),paint); roughnessFactor=mix(.42+.18*mid,.34,paint); metalnessFactor=0.;
  vec2 b=(vec2(fmH(id+3.),fmH(id+6.))-.5)*.04; float fmW=0.; if(FMX<.5&&px<.5)fmSkin(w,px,b,roughnessFactor,fmW); b+=sign(q)*smoothstep(.14,0.,d)*.5*smoothstep(.16,.05,px);
  float flat_=smoothstep(.985,.996,fmUp.y),wat=big+(k-.5)*.04+(FMX<1.5?(fmN(w*.9)-.5)*.10:0.),t=mix(.70,.47,uFilm.y)+step(uFilm.y,.01); fmPud=smoothstep(t,t+.025,wat)*flat_; float damp=smoothstep(t-.13,t+.01,wat)*flat_;
  diffuseColor.rgb*=(1.-.4*damp)*(1.-.45*fmPud); roughnessFactor=mix(mix(roughnessFactor,.2,damp*.7),.04,fmPud); normal=normalize(mix(normal+(viewMatrix*vec4(b.x,0.,b.y,0.)).xyz,normal,fmPud)); }
#endif
#if defined( STANDARD ) && defined( USE_FOG ) && defined( OPAQUE ) && ! defined( FILM_ROAD )
{ vec3 fmDx=dFdx(vFilm),fmDy=dFdy(vFilm),fmA=abs(cross(fmDx,fmDy)); vec2 fmu=fmA.y>fmA.x&&fmA.y>fmA.z?vFilm.xz:fmA.x>fmA.z?vFilm.zy:vFilm.xy; fmu/=.32;
  float fmPx=max(length(dFdx(fmu)),length(dFdy(fmu))); vec3 fmUp=(vec4(normal,0.)*viewMatrix).xyz;
  #if ! defined( FILM_RUBBER ) && ! defined( FILM_GLASS ) && ! defined( FILM_METAL )
    roughnessFactor=min(roughnessFactor,fmUp.y>.9?.62:.40);
  #endif
  if(fmLaid!=vec3(0.)){ vec3 fmS=normalize(cross(vec3(0.,1.,0.),fmUp)+vec3(1e-5,0.,0.)); normal=normalize(normal+(viewMatrix*vec4(fmS*(fmLaid.x*.09+fmLaid.y)+vec3(0.,fmLaid.z,0.),0.)).xyz); roughnessFactor=min(roughnessFactor,.30); }
  if(FMX<1.5&&fmPx<.5){ vec2 fmB=vec2(0.); float fmW=0.; fmSkin(fmu,fmPx,fmB,roughnessFactor,fmW); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.8+.13,min(fmW,1.)*.30);
    vec2 fmX=dFdx(fmu),fmY=dFdy(fmu); vec3 fmPX=dFdx(-vViewPosition),fmPY=dFdy(-vViewPosition); float fmDet=fmX.x*fmY.y-fmX.y*fmY.x; vec3 fmT=(fmPX*fmY.y-fmPY*fmX.y)*sign(fmDet),fmBt=(fmPY*fmX.x-fmPX*fmY.x)*sign(fmDet);
    if(dot(fmT,fmT)>1e-20&&dot(fmBt,fmBt)>1e-20)normal=normalize(normal+normalize(fmT)*fmB.x+normalize(fmBt)*fmB.y); }
}
#endif`;
  /* the sky in the reflection is wanted, its flat fill is not: the two-colour light does that */
  C.lights_fragment_maps = C.lights_fragment_maps.replace(/iblIrradiance \+= (getIBLIrradiance\([^;]*\));/, 'iblIrradiance += .3 * $1;')
    .replace('#ifdef USE_CLEARCOAT', '#ifdef FILM_ROAD\n\t\tradiance = fmMirror(radiance);\n\t#endif\n\t#ifdef USE_CLEARCOAT');
}
/* scratches and finger marks only on the own car and the road (28 Dec: every wall carried their code, about 200 programs to build, the owner's strong Windows laptop stood still at the start) */
GB_MAT.defines = Object.assign(GB_MAT.defines || {}, { FILM_FINE: '' }); GB_MAT.needsUpdate = true;
FILM.mat = function (m, o) {
  const k = 'FILM_' + o.kind.toUpperCase(), r = { brick: [.19, 0], road: [.45, 0], metal: [.22, 1], glass: [.05, 0], rubber: [.62, 0] }[o.kind];
  if (!r) throw Error('FILM.mat: unknown kind ' + o.kind);
  if (!m || m.defines && k in m.defines) return m;
  for (const d in m.defines) if (d.startsWith('FILM_')) delete m.defines[d];
  m.defines = Object.assign(m.defines || {}, { [k]: '' }); m.roughness = r[0]; m.metalness = r[1];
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
  day: { sunC: FILM_V([1, .75, .44], 4.1 * Math.PI), skyC: FILM_V([.48, .70, 1], .80 * Math.PI), gndC: FILM_V([.62, .50, .36], .5 * Math.PI), fog: FILM_V([.80, .86, .92], .95), mid: FILM_V([.30, .56, .95], .95), top: FILM_V([.05, .21, .68], .95), glow: FILM_V([1, .75, .44], .22), far: .0008, exp: .82, env: .9, bloom: .16, thr: 4.5, n: 0 },
  evening: { sunC: FILM_V([1, .42, .30], .9 * Math.PI), skyC: FILM_V([.34, .36, .85], .40 * Math.PI), gndC: FILM_V([.50, .32, .36], .20 * Math.PI), fog: FILM_V([.62, .30, .34], .42), mid: FILM_V([.30, .20, .46], .42), top: FILM_V([.045, .06, .22], .5), glow: FILM_V([1, .42, .30], .16), far: .0011, exp: 1.25, env: .9, bloom: .30, thr: 1.1, n: 1 },
};
const FILM_L = {}; for (const k in FILM_MOODS.day) { const v = FILM_MOODS.day[k]; FILM_L[k] = v.isVector3 ? v.clone() : v; }
FILM.light = { sun: new THREE.Vector3(0, 1, 0), night: 0, wet: .5 };
let FILM_name = null;
FILM.mood = function (name) { if (name !== undefined) { if (name && !FILM_MOODS[name]) throw Error('FILM.mood: unknown mood ' + name); FILM_name = name; ENVC.clear(); ENVD = true; } return FILM_name || (FILM.light.night > .5 ? 'evening' : 'day'); };
/* every part of the game that owns light writes its own numbers at its own time, so the film's are written last, before each picture */
function FILM_apply() {
  const n = FILM_name ? FILM_MOODS[FILM_name].n : Math.min(1, MOOD.lamps || 0), A = FILM_MOODS.day, B = FILM_MOODS.evening, L = FILM_L, U = SKYU;
  for (const k in L) if (L[k].isVector3) L[k].lerpVectors(A[k], B[k], n); else L[k] = A[k] + (B[k] - A[k]) * n;
  const set = (c, v) => { const m = Math.max(v.x, v.y, v.z); c.setRGB(v.x / m, v.y / m, v.z / m, THREE.LinearSRGBColorSpace); return m; };
  const own = !FILM_name, grey = own ? MOOD.cloud || 0 : 0;   // storm and fog keep their weather
  moonL.intensity = set(moonL.color, L.sunC) * (1 - .7 * grey); hemi.intensity = set(hemi.color, L.skyC); hemi.groundColor.setRGB(L.gndC.x / hemi.intensity, L.gndC.y / hemi.intensity, L.gndC.z / hemi.intensity, THREE.LinearSRGBColorSpace);
  U.uTop.value.copy(L.top); U.uMid.value.copy(L.mid); U.uHor.value.copy(L.fog); U.uGround.value.copy(L.fog).multiplyScalar(.8); U.uSun.value.copy(L.glow); U.uCloud.value = grey; U.uBand.value = n * .3; U.uStar.value = n; U.uMoon.value = n;
  scene.fog.color.setRGB(L.fog.x, L.fog.y, L.fog.z, THREE.LinearSRGBColorSpace); scene.fog.density = L.far * (own ? clamp(MOOD.fogD / .0004, 1, 4) : 1); scene.environmentIntensity = L.env; bloom.strength = L.bloom; bloom.radius = .45; FX.uniforms.uExp.value = L.exp;
  FILM.light.sun.copy(moonL.position).sub(moonL.target.position).normalize(); FILM.light.night = n; FILM.light.wet = FILM_U[1] = .5 + .45 * Math.min(1, MOOD.wet || 0); FILM_U[2] = 1 - n * .5;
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
  buildEnv = (f => function () { FILM_apply(); return f.apply(this, arguments); })(buildEnv); GFX_room = () => scene.environment; ENVC.clear(); ENVD = true;
}

/* finish: far blur first (in place of the pass that only cleaned bad numbers), film curve last (in place of grade and output) */
const FILM_VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FILM_quad = { sc: new THREE.Scene(), cam: new THREE.Camera(), me: new THREE.Mesh(new THREE.PlaneGeometry(2, 2)) }; FILM_quad.me.frustumCulled = false; FILM_quad.sc.add(FILM_quad.me);
const FILM_pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: FILM_VS, fragmentShader: fs, uniforms: Object.fromEntries(u.map(k => [k, { value: null }])), depthTest: false, depthWrite: false, toneMapped: false });
/* a full-screen pass is built in the background while the city loads, not in the middle of the first picture, where everything waits for it */
FILM.warm = (ms, rt) => { const old = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.setRenderTarget(rt); for (const k of [THREE.ACESFilmicToneMapping, tm]) { renderer.toneMapping = k; for (const m of ms) { FILM_quad.me.material = m; renderer.compile(FILM_quad.sc, FILM_quad.cam); } } renderer.toneMapping = tm; renderer.setRenderTarget(old); };   // city and menu use different colour curves, each needs its own
const FILM_FAR = {
  enabled: true, needsSwap: true, clear: false, renderToScreen: false, w: 0, h: 0, px: new THREE.Vector2(),
  rt: [2, 4, 4].map(d => { const t = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }); t.div = d; return t; }),
  down: FILM_pass('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;vec4 g(vec2 o){vec4 c=texture2D(t,vUv+o*px);float ok=c.r>=0.&&c.g>=0.&&c.b>=0.?1.:0.;return vec4(min(c.rgb,vec3(20.))*ok,clamp(c.a,0.,1.));}void main(){gl_FragColor=(g(vec2(-.5,-.5))+g(vec2(.5,-.5))+g(vec2(-.5,.5))+g(vec2(.5,.5)))*.25;}', ['t', 'px']),
  blur: FILM_pass('varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float first;vec4 g(vec2 o){vec4 c=texture2D(t,vUv+o*px);if(first>.5){float w=1.-c.a;return vec4(c.rgb*w,w);}return c;}void main(){gl_FragColor=g(vec2(0.))*.227+(g(vec2(1.385))+g(vec2(-1.385)))*.316+(g(vec2(3.231))+g(vec2(-3.231)))*.0703;}', ['t', 'px', 'first']),
  mix: FILM_pass('varying vec2 vUv;uniform sampler2D t,far;uniform float k;void main(){vec4 c=texture2D(t,vUv);c.rgb=vec3(c.r>=0.?min(c.r,256.):0.,c.g>=0.?min(c.g,256.):0.,c.b>=0.?min(c.b,256.):0.);if(k>0.){vec4 f=texture2D(far,vUv);float a=1.-clamp(c.a,0.,1.);c.rgb=mix(c.rgb,f.rgb/max(f.a,1e-3),smoothstep(.03,.6,a)*k*step(1e-3,f.a));}gl_FragColor=vec4(c.rgb,1.);}', ['t', 'far', 'k']),
  setSize(w, h) { this.w = w; this.h = h; for (const t of this.rt) t.setSize(Math.max(1, w / t.div | 0), Math.max(1, h / t.div | 0)); },
  go(R, m, to, u) { for (const k in u) m.uniforms[k].value = u[k]; FILM_quad.me.material = m; R.setRenderTarget(to); R.render(FILM_quad.sc, FILM_quad.cam); },
  render(R, write, read) {
    const [half, a, b] = this.rt, on = FILM.q < 3;
    if (on) { this.go(R, this.down, half, { t: read.texture, px: this.px.set(1 / this.w, 1 / this.h) }); this.go(R, this.blur, a, { t: half.texture, px: this.px.set(3 / this.w, 0), first: 1 }); this.go(R, this.blur, b, { t: a.texture, px: this.px.set(0, 3 / this.h), first: 0 }); }
    this.go(R, this.mix, this.renderToScreen ? null : write, { t: read.texture, far: b.texture, k: on ? .6 : 0 });
    FILM_MIR.uFilmMir.value = on && !SP_S.on ? 1 : 0; if (on) { FILM_MIR.tFilmPrev.value = half.texture; FILM_MIR.mFilmPrev.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }
  },
  dispose() { for (const t of this.rt) t.dispose(); },
};
/* the film curve goes into the game's own last effect pass: one full-screen pass less than today. A pass added after it gets finished screen colours */
FX.uniforms.uExp = { value: .82 };
{ const m = FX.material; m.fragmentShader = 'uniform float uExp;\n' + m.fragmentShader.replace('col=grade(col);', '').replace('col+=(h(vUv*vec2(1733.,997.)+uTime)-.5)*.018;gl_FragColor=vec4(col,1.);', `
    col=max(col,0.)*uExp;col=mix(col*vec3(.97,1.,1.05),col,smoothstep(0.,.25,dot(col,vec3(.33))));col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);float fl=dot(col,vec3(.3,.59,.11));
    col=pow(max(mix(vec3(fl),col,1.16),0.),vec3(1./2.2));gl_FragColor=vec4(col+(h(vUv*vec2(1733.,997.)+uTime)-.5)*.022*(1.2-fl),1.);`); m.needsUpdate = true;
  if (!m.fragmentShader.includes('float fl=')) throw Error('the game\'s last pass has changed'); }
setTimeout(() => FILM.warm([FILM_FAR.down, FILM_FAR.blur, FILM_FAR.mix], FILM_FAR.rt[0]), 0);
composer.passes[composer.passes.indexOf(SCRUB)] = FILM_FAR; GFX_GRADE.enabled = false; composer.passes[composer.passes.length - 1].enabled = false; RZ.w = 0; resize();
composer.render = (f => function () { FILM_apply(); return f.apply(this, arguments); })(composer.render);
