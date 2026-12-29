/* REAL LIGHT: one low warm sun, a sky in layers, a used road, a lower and longer lens (owner, 29 Dec 00:55: "wtf is this"). `?real=0` = without this file (and without 52- and 84-real-*).
     FILM.realLight.on.<part> = 0..1 switches one part while the game runs, for before and after: light sky road smear curve cam birds shadow
     FILM.realLight.G   the numbers of the hour, live
   Daylight only: dawn, dusk and night stay with 75-hours.js, rain and storm with 85-night.js. Road and sky are baked once at start into two pictures of our own, so they cost one or two looks a point and cannot shimmer. */
if (new URLSearchParams(location.search).get('real') !== '0' && FILM.light) {
  const off = (new URLSearchParams(location.search).get('realoff') || '').split(','), RL = FILM.realLight = { on: {}, w: 0, err: null,
    G: { sun: [23, 12.8, 5.6], sky: [3.5, 3.4, 4.9], gnd: [2.8, 2.0, 1.4], hor: [1.12, .64, .46], mid: [.30, .32, .78], top: [.05, .085, .42], glow: [1.1, .55, .20], far: .0014, exp: .46, env: .75, el: .32, turn: 1.15, fogSun: 1.6 },
    cam: { back: 3.2, up: .30, fov: 82, pitch: .12, swing: .55, roll: .075, side: 0 } };
  for (const k of ['light', 'sky', 'road', 'smear', 'curve', 'cam', 'birds', 'rim']) RL.on[k] = off.includes(k) ? 0 : 1;
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, split = () => typeof SP_S !== 'undefined' && SP_S.on, city = () => state === 'roam' && RO.on, C = THREE.ShaderChunk, FU = THREE.ShaderLib.physical.uniforms.uFilm.value;
  const need = (s, a, b) => { if (!s.includes(a)) throw Error('real light: a shader has changed: ' + a.slice(0, 60)); return s.replace(a, () => b); };
  const day = () => split() || FILM.light.wet > 0 ? 0 : city() && FILM.hours ? ss(6.4, 8, FILM.hours.h) * (1 - ss(18.2, 19.5, FILM.hours.h)) : (1 - FILM.light.night) * (1 - (MOOD.cloud || 0));

  /* ---- two pictures of our own, made once on the card ---- */
  const again = RL.bake = () => { for (const f of again.L) f(); }; again.L = [];
  const bake = (w, h, fs, wrap) => { const t = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: wrap, generateMipmaps: wrap === THREE.RepeatWrapping, minFilter: wrap === THREE.RepeatWrapping ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: wrap === THREE.RepeatWrapping ? 8 : 1 });
    const go = () => { const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;float H(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}\n' + fs }), old = renderer.getRenderTarget(), me = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); me.frustumCulled = false; sc.add(me); renderer.setRenderTarget(t); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(old); m.dispose(); me.geometry.dispose(); }; again.L.push(go); go(); return t.texture; };
  /* 24 x 24 m of road, repeats without a seam. r grain, g cracks closed with tar, b old and new asphalt, a how worn the paint is */
  const roadT = bake(1024, 1024, `float N(vec2 u,float n){vec2 p=u*n,i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(H(mod(i,n)),H(mod(i+vec2(1,0),n)),f.x),mix(H(mod(i+vec2(0,1),n)),H(mod(i+vec2(1,1),n)),f.x),f.y);}
void main(){vec2 u=vUv; float g=N(u,512.)*.45+N(u+.31,256.)*.35+N(u+.7,97.)*.2;
  float a=N(u+.13,3.)*.86+N(u+.4,23.)*.10+N(u+.9,71.)*.04,l=1.-smoothstep(.0016,.0042,abs(a-.52)); l*=smoothstep(.62,.74,N(u+.55,5.))*.7;
  float b=N(u,3.)*.5+N(u+.21,8.)*.3+N(u+.63,29.)*.2; vec2 q=u*vec2(6.,4.),i=floor(q),f=fract(q); float r=H(i+7.),in_=step(.84,r)*step(.08,f.x)*step(f.x,.86)*step(.1,f.y)*step(f.y,.93); vec2 e=min(abs(f-vec2(.08,.1)),abs(f-vec2(.86,.93))); b=mix(b,r>.92?.12:.86,in_*.8); l=max(l,in_*step(min(e.x/6.,e.y/4.),.0022));
  gl_FragColor=vec4(g,l,b,N(u+.17,140.)*.45+N(u+.8,37.)*.35+N(u,300.)*.2);}`, THREE.RepeatWrapping);
  /* the sky once round: r high thin streaks, g a low bank */
  const skyT = bake(2048, 512, `float T(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 a=i.xy+i.z*vec2(37.,17.),b=a+vec2(37.,17.);return mix(mix(mix(H(a),H(a+vec2(1,0)),f.x),mix(H(a+vec2(0,1)),H(a+vec2(1,1)),f.x),f.y),mix(mix(H(b),H(b+vec2(1,0)),f.x),mix(H(b+vec2(0,1)),H(b+vec2(1,1)),f.x),f.y),f.z);}
float F(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*T(p);p=p*2.07+11.;a*=.52;}return s;}
void main(){float h=vUv.y,A=vUv.x*6.2831853,r=1./(h+.16);vec3 p=vec3(cos(A)*r,sin(A)*r,2.)+60.; vec3 w=vec3(F(p*.7+3.),F(p*.7+31.),0.); float hi=smoothstep(.50,.72,F(p*vec3(.75,1.9,1.)+w*2.2)); vec3 c=vec3(cos(A)*3.4,sin(A)*3.4,h*13.)+80.; float lo=smoothstep(.45,.56,F(c+w))*smoothstep(.02,.07,h)*smoothstep(.34,.12,h);
  gl_FragColor=vec4(hi,lo,F(c+w+vec3(0.,0.,.5)),1.);}`, THREE.ClampToEdgeWrapping);

  renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(again, 0));   // a phone may take the card away; what was baked is black then

  /* ---- sky ---- */
  const uSky = { value: 0 }; SKYU.tReal = { value: skyT }; SKYU.uReal = uSky;
  skyMat.fragmentShader = need(need(skyMat.fragmentShader, 'uniform vec3 uTop', 'uniform sampler2D tReal;uniform float uReal;uniform vec3 uTop'), 'gl_FragColor=vec4(c,0.)', `if(uReal>.001&&h>0.){ vec4 k=texture2D(tReal,vec2(atan(d.z,d.x)*.15915494+.5,h)); float s=pow(max(dot(d,normalize(vec3(sn.x,.12,sn.z))),0.),4.);
    vec3 warm=uHor*(1.5+1.2*s)+uSun*.4*s,cool=mix(uMid,uHor,.24)*.66; c=mix(c,mix(cool*1.2,warm,.22+.78*s),k.r*.85*uReal*smoothstep(.02,.2,h)); c=mix(c,mix(cool,warm,smoothstep(.62,.36,k.b)*(.45+.55*s)),k.g*.9*uReal); }
  gl_FragColor=vec4(c,0.)`); skyMat.needsUpdate = true;

  /* ---- road: brown, dusty at the edge, tarred cracks, patches, rubber, paint that is driven off ---- */
  const U = new Float32Array(4); THREE.ShaderLib.physical.uniforms.uRealA = { value: U }; THREE.ShaderLib.physical.uniforms.tRealR = { value: null };
  C.fog_pars_fragment += '\n#if defined( STANDARD ) && defined( FILM_ROAD )\nuniform vec4 uRealA; uniform sampler2D tRealR;\n#endif';
  C.normal_fragment_maps += `
#if defined( STANDARD ) && defined( FILM_ROAD )
if(uRealA.x>.01){ vec2 P=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz; vec4 a=texture2D(tRealR,P/24.),b=texture2D(tRealR,P.yx/7.3+.37); float big=texture2D(tRealR,P/131.).b;
  vec3 c=diffuseColor.rgb; float line=smoothstep(.19,.27,max(c.r,max(c.g,c.b))),lum=dot(c,vec3(.3,.59,.11));
  float px=length(dFdx(P))+length(dFdy(P)),grain=(b.r-.5)*1.5*smoothstep(.10,.03,px)+(texture2D(tRealR,P/1.9).r-.5)*1.4*smoothstep(.022,.006,px);
  vec3 tar=mix(vec3(lum),c,.25)*vec3(1.02,.88,.76)*(.45+1.1*a.b)*(.75+.5*big)*(1.+grain); float rough=.95;
  #ifdef FILM_LANES
  { vec2 q=dFdx(P),r=dFdy(P); float du=dFdx(vMapUv.x),dv=dFdy(vMapUv.x),W=abs(q.x*r.y-q.y*r.x)/max(length(vec2(du*r.y-dv*q.y,dv*q.x-du*r.x)),1e-6);
    if(W>6.&&W<45.){ float x=(vMapUv.x-.5)*W,e=W*.5-abs(x); vec4 s=texture2D(tRealR,vec2(x*.115,vMapUv.y*.021)+.13); 
      float rub=smoothstep(.54,.74,s.b)*smoothstep(.35,.6,b.b+.2)*smoothstep(.6,2.2,e); tar*=1.-.50*rub; rough-=.22*rub;
      float dust=smoothstep(2.6,.1,e-1.6*(a.b-.5))*(.35+.65*b.a); tar=mix(tar,vec3(.22,.155,.105)*(.7+.6*b.r),dust*.75); line*=1.-.5*dust; } }
  #endif
  tar*=1.-.62*a.g; rough-=.3*a.g; float worn=smoothstep(.455,.50,a.a*.5+b.a*.5+.16*(a.b-.5)+.012); vec3 paint=c*vec3(1.02,.95,.83)*(.62+.36*b.r);
  diffuseColor.rgb=mix(c,mix(tar,mix(tar*1.5,paint,mix(worn,1.,.25)),line),uRealA.x); roughnessFactor=mix(roughnessFactor,mix(rough,.7,line*worn),uRealA.x);
  vec2 g=vec2(dFdx(b.r),dFdy(b.r))*smoothstep(.05,.012,px); normal=normalize(normal-vec3(g,0.)*.9*uRealA.x); }
#endif`;
  /* the sun draws the edge of the cars: only where a surface turns away from the lens and towards the light */
  C.normal_fragment_maps += `
#if defined( STANDARD ) && defined( USE_FOG ) && ( defined( LAD_CAR ) || defined( FILM_FINE ) ) && ! defined( FILM_RUBBER ) && NUM_DIR_LIGHTS > 0
{ float rmF=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6),rmS=smoothstep(-.35,.6,dot(normal,directionalLights[0].direction)); float rmK=smoothstep(.03,.16,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))); totalEmissiveRadiance+=directionalLights[0].color*rmF*rmS*.11*rmK*uRealC.x; }
#endif`;
  C.fog_pars_fragment += '\n#ifdef STANDARD\nuniform vec4 uRealC;\n#endif'; const UC = new Float32Array(4); THREE.ShaderLib.physical.uniforms.uRealC = { value: UC };
  FILM.mat = (f => function (m, o) { const r = f.apply(this, arguments); if (o.kind === 'road' && m && !m.userData.realR) { m.userData.realR = 1; const g = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (sh, R) { g.call(this, sh, R); sh.uniforms.tRealR = { value: roadT }; }; m.customProgramCacheKey = function () { return k.call(this) + '|real'; }; m.needsUpdate = true; } return r; })(FILM.mat);
  scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.defines && 'FILM_ROAD' in m.defines) FILM.mat(m, { kind: 'road' }); });

  /* ---- light of the hour: written after every other owner of the light, once a picture ---- */
  const lerpC = (c, k, a, w) => { const r = lerp(c.r * k, a[0], w), g = lerp(c.g * k, a[1], w), b = lerp(c.b * k, a[2], w), m = Math.max(r, g, b, 1e-4); c.setRGB(r / m, g / m, b / m, THREE.LinearSRGBColorSpace); return m; };
  const lerpV = (v, a, w) => v.set(lerp(v.x, a[0], w), lerp(v.y, a[1], w), lerp(v.z, a[2], w)), GND = new THREE.Color(), sd = new THREE.Vector3(); let fresh = 0;
  const mood = () => !city() && RL.T || RL.G;   // RL.T: 45-race-town.js gives each circuit its own hour
  function sky(w) { const G = mood(); lerpV(SKYU.uTop.value, G.top, w); lerpV(SKYU.uMid.value, G.mid, w); lerpV(SKYU.uHor.value, G.hor, w); lerpV(SKYU.uGround.value, G.hor.map(x => x * .7), w); lerpV(SKYU.uSun.value, G.glow, w); }
  function light() {
    const w = RL.w = day(), l = w * RL.on.light, G = mood(); uSky.value = w * RL.on.sky; U[0] = FILM.light.wet > 0 ? 0 : RL.on.road; UC[0] = w * RL.on.rim; if (l < .002) return; sky(l);
    GND.copy(hemi.groundColor); const gi = hemi.intensity; moonL.intensity = lerpC(moonL.color, moonL.intensity, G.sun, l); const hi = lerpC(hemi.color, gi, G.sky, l); hemi.groundColor.setRGB(lerp(GND.r * gi, G.gnd[0], l) / hi, lerp(GND.g * gi, G.gnd[1], l) / hi, lerp(GND.b * gi, G.gnd[2], l) / hi, THREE.LinearSRGBColorSpace); hemi.intensity = hi;
    const f = scene.fog; if (f) { f.color.lerp(GND.setRGB(...G.hor.map(x => x * .8), THREE.LinearSRGBColorSpace), l); f.density = lerp(f.density, G.far, l); } FX.uniforms.uExp.value = lerp(FX.uniforms.uExp.value, G.exp, l); scene.environmentIntensity = lerp(scene.environmentIntensity, G.env, l); FU[2] = lerp(FU[2], G.fogSun, l); if (bloom.strength) bloom.strength = lerp(bloom.strength, .34, l);
    if (city() && FILM.hours && FILM.hours.az !== undefined) { const az = FILM.hours.az - G.turn, c = Math.cos(G.el); sd.set(Math.cos(az) * c, Math.sin(G.el), Math.sin(az) * c).lerp(FILM.light.sun, 1 - l).normalize(); moonL.position.copy(moonL.target.position).addScaledVector(sd, 400); moonL.updateMatrixWorld(); FILM.light.sun.copy(sd); if (SKYU.uSunD) SKYU.uSunD.value.set(sd.x, Math.max(sd.y * .55, .05), sd.z).normalize(); }
    else if (!city()) { /* a track keeps the side its sun comes from, only lower: 25 degrees made the road a desert */ sd.copy(moonL.position).sub(moonL.target.position).normalize(); const h = Math.hypot(sd.x, sd.z) || 1, y = lerp(sd.y, Math.sin(G.el), l), c = Math.sqrt(1 - y * y) / h; sd.set(sd.x * c, y, sd.z * c); moonL.position.copy(moonL.target.position).addScaledVector(sd, 400); moonL.updateMatrixWorld(); moonL.intensity *= 1 - .18 * l; FILM.light.sun.copy(sd); if (SKYU.uSunD) SKYU.uSunD.value.set(sd.x, Math.max(sd.y * .55, .05), sd.z).normalize(); }
    /* the far hills know neither light nor haze */
    if (city() && HUB.ridge) HUB.ridge.traverse(o => { const m = o.material; if (!m || !m.color) return; const c = m.userData.hrC || (m.userData.hrC = m.color.clone()); m.color.lerp(GND.setRGB(c.r * .42 + G.hor[0] * .34, c.g * .30 + G.hor[1] * .34, c.b * .42 + G.hor[2] * .50, THREE.LinearSRGBColorSpace), l); });
    if (typeof CLOUDS !== 'undefined' && CLOUDS) CLOUDS.traverse(o => { const m = o.material; if (!m || !m.emissive) return; const c = m.userData.rlE || (m.userData.rlE = m.emissive.clone()); m.emissive.copy(c).lerp(GND.setRGB(.55, .42, .62, THREE.LinearSRGBColorSpace), l); });
  }
  { const f = scene.onBeforeRender; scene.onBeforeRender = function (R, S, cam) { if (f) f.apply(this, arguments); if (fresh && cam === camera) { /* not for the river's mirror: it is drawn before 75-hours.js has written its light */ fresh = 0; try { light(); } catch (e) { if (!RL.err) console.error('film real light', RL.err = e); } } }; }
  ENVSC.onBeforeRender = (f => function () { if (f) f.apply(this, arguments); const w = day() * RL.on.light; if (w > .002) sky(w); })(ENVSC.onBeforeRender);

  /* ---- finish: the edges run past, the car and the road ahead stay sharp; shade turns violet, light warm ---- */
  const uF = FX.uniforms.uRealF = { value: new THREE.Vector4(1, 1, .60, 0) }; { const m = FX.material; m.uniforms.uRealF = uF; let s = m.fragmentShader;
    FX.uniforms.uPunch = { value: 0 }; /* set by 45-race-town.js */
    s = need(s, 'uniform float uExp;', 'uniform float uExp;uniform float uPunch;uniform vec4 uRealF;'); s = need(s, 'vec2 d=vUv-vec2(.5,.47);', 'vec2 d=vUv-vec2(.5,mix(.47,uRealF.z,uRealF.x));');
    s = need(s, 'float ab=(', `if(uRealF.x>.01){vec2 rc=(vUv-vec2(.5,.44))/vec2(.36,.17);k=uRealF.w*smoothstep(.10,.50,length(d*vec2(1.,.8)))*smoothstep(.55,3.2,length(rc))*mix(1.,.35,smoothstep(.02,.22,d.y));}float ab=(`); s = need(s, 'for(int i=0;i<TAPS;i++){', 'for(int i=0;i<10;i++){'); s = need(s, 'col+=vec3(texture2D(tDiffuse,uv+o).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-o).b);}col/=float(TAPS);', 'col+=texture2D(tDiffuse,uv).rgb;}col/=10.;');
    s = need(s, 'float t=float(i)/float(TAPS-1);', 'float t=(float(i)+uRealF.x*(h(vUv*vec2(913.,1571.))-.5)*.9)/9.;');
    s = need(s, 'col=pow(max(mix(vec3(fl),col,1.24),0.),vec3(1./2.2));', 'col=max(mix(vec3(fl),col,1.24+.10*uPunch),0.);/* uPunch = a race by day: cleaner white, less violet in the shade, less dark at the rim */col*=mix(vec3(1.),mix(vec3(.97,.95,1.20),vec3(1.09,1.,.86),smoothstep(.0,.42,fl)),uRealF.y*(1.-.55*uPunch));col=mix(col,col*col*(3.-2.*col),(.42+.18*uPunch)*uRealF.y);col*=1.-uRealF.y*(.36-.20*uPunch)*smoothstep(.55,1.25,length((vUv-vec2(.5,.52))*vec2(1.,1.15))*1.7);col=pow(col,vec3(1./2.2));'); m.fragmentShader = s; m.needsUpdate = true; }

  /* ---- camera: a longer lens further back and lower. Runs after 36-drive.js and gives the camera back to it before the next picture ---- */
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;
  const raw = { p: new THREE.Vector3(), q: new THREE.Quaternion(), f: 0, on: false }, fw = new THREE.Vector3(), eu = new THREE.Euler(0, 0, 0, 'YXZ');
  HIT_dt = (f => function () { if (raw.on) { raw.on = false; camera.position.copy(raw.p); camera.quaternion.copy(raw.q); camera.fov = raw.f; } return f.apply(this, arguments); })(HIT_dt);
  const bend = RL.bend = { t: 0, k: 0 };
  function lens() {
    if (!RL.on.cam || raw.on || !city() || split() || !pl || RO.wk || RO.frozen || RO.foot && RO.foot !== 'car' || M1 && M1.cs || (SET.rcam || 'chase') !== 'chase') return; const K = RL.cam; raw.p.copy(camera.position); raw.q.copy(camera.quaternion); raw.f = camera.fov; raw.on = true;
    camera.getWorldDirection(fw).setY(0).normalize(); const far = K.back * (camera.aspect < .9 ? 1 : .12);   /* a wide screen shows the car small enough already */ let d = far; for (; d > 0; d -= .4) if (!roamHit(camera.position.x - fw.x * d, camera.position.z - fw.z * d, .6, camera.position.y)) break; d = Math.max(d, 0); const k = d / far;
    const p = camera.position; p.addScaledVector(fw, -d); p.y = Math.max(p.y + K.up * k, groundAt(p.x, p.z, p.y + 2) + 1.1); eu.setFromQuaternion(camera.quaternion); eu.x -= K.pitch * (camera.aspect < .9 ? 1 : .35); { const now = performance.now(), dt = clamp((now - bend.t) / 1000, 0, .1), want = clamp((RO.yr || 0) * Math.min(1, Math.abs(RO.v || 0) / 15), -1.2, 1.2); bend.t = now; bend.k += (want - bend.k) * Math.min(1, dt * 3.2); const b = (bend.hold ?? bend.k) * still * fxK(), v = Math.abs(RO.v || 0); eu.z += b * K.roll; bend.way = (bend.way || 0) + v * dt; /* cam.side > 0: a three-quarter view that changes sides slowly. Tried at 1.7 on 29 Dec: a fresh judge read the road worse (6 instead of 7), so it is 0 */ const lean = (K.side * k * (camera.aspect < .9 ? 1 : .8) * Math.cos(bend.way / 170) * (1 - Math.min(1, Math.abs(b) * 1.6)) + b * (K.swing + K.side * .6)), ox = -fw.z * lean, oz = fw.x * lean; if (!roamHit(p.x + ox * 1.5, p.z + oz * 1.5, .5, p.y)) { p.x += ox; p.z += oz; eu.y += lean * .118; } } camera.quaternion.setFromEuler(eu); camera.fov = lerp(raw.f, raw.f * K.fov / 98, k); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  drawTraffic = (f => function () { const r = f.apply(this, arguments); try { lens(); } catch (e) { if (!RL.err) console.error('film real camera', RL.err = e); } return r; })(drawTraffic);

  /* ---- birds: the game draws each as two flat slabs, white specks in the air. Same places, same wing beat, now a body with head, beak and tail and bent wings ---- */
  function birds() { const B = typeof LV !== 'undefined' && LV.birds; if (!B || B.real) return; B.real = 1; const V = [], tri = (...p) => V.push(...p), geo = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V.splice(0), 3)); g.computeVertexNormals(); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return g; };
    const ring = [[-.62, .015, .10], [-.30, .11, .02], [.05, .15, .0], [.30, .09, .05], [.42, .085, .09], [.52, .03, .07], [.64, .004, .05]]; for (let i = 0; i < ring.length - 1; i++) for (let j = 0; j < 6; j++) { const at = (q, a) => [Math.cos(a * Math.PI / 3) * q[1], q[2] + Math.sin(a * Math.PI / 3) * q[1], q[0]], a = at(ring[i], j), b = at(ring[i], j + 1), c = at(ring[i + 1], j + 1), d = at(ring[i + 1], j); tri(...a, ...c, ...b, ...a, ...d, ...c); }
    tri(-.16, .11, -.92, .16, .11, -.92, 0, .10, -.45); const body = geo();
    for (const s of [-1, 1]) { const w = [[0, .06, .24], [0, .06, -.14], [s * .55, .22, .30], [s * .55, .22, -.06], [s * 1.25, .10, -.22]]; for (const [a, b, c] of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) { tri(...w[a], ...w[b], ...w[c]); tri(...w[a], ...w[c], ...w[b]); } } const wing = geo(); B.b.geometry = body; B.w.geometry = wing; }

  composer.render = (f => function () { fresh = 1; if (uF.value.x !== RL.on.smear) uF.value.x = RL.on.smear; if (speedLines && speedLines.mesh) speedLines.mesh.visible = !RL.on.smear;   /* the game's loose white lines stood in the sky like scratches */ uF.value.y = RL.on.curve * Math.max(.35, RL.w); { const v = Math.abs(city() ? RO.v || 0 : pl && state === 'race' ? pl.v : 0); uF.value.w = RL.on.smear * still * fxK() * (.15 * ss(10, 52, v) + .25 * FX.uniforms.uBoost.value); } if (RL.on.birds) birds(); return f.apply(this, arguments); })(composer.render);
  if (FILM.raceTown && FILM.raceTown.surface) FILM.raceTown.surface();   // 45-race-world.js: the road of the circuits, on top of this one
}
