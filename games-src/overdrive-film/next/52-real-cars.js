/* REAL CARS: my car, rivals, traffic as real toy bricks photographed as if they were large. Looks only, on top of 50-cars.js (its shapes, seams, lamps). `?real=0` = without this file.
     ?norc=N[,M]            leaves out single passes of knowledge/3d-look/17 on the cars, to compare; live: FILM.realCars.x[N] = 0 | 1
       2 dust, tint of each brick   3 scratches, grain, tread as bumps   4 rough and shiny apart, heat on metal   5 dark gaps   6 my car's own sun shadow   8 mirror of the sky   10 light edge   12 lamps
     FILM.realCars.sun      { tex, m, on }: my car seen from the sun (red = depth 0..1), m = world to 0..1; free to use for a shadow on the ground
   One picture of our own (512, made here at the start, no download) holds hair scratches | finger marks | grain | large patches; phones get all of it, only 50-cars.js' costly noise stays off there. */
if (!/[?&](real|cars)=0/.test(location.search) && FILM.cars) {
  const FC = FILM.cars;   // each file has its own block; FC outside is something else of the game
  const RC = FILM.realCars = { x: new Float32Array(13).fill(1), sun: { tex: null, m: new THREE.Matrix4(), on: 0 }, size: 3.6, ms: 0, err: null, v: '' /* another text here = all surfaces are built again, for trying things live */ };
  for (const k of (new URLSearchParams(location.search).get('norc') || '').split(',')) if (+k > 0 && +k < 13) RC.x[+k] = 0;

  /* ---------- the picture with the traces of hands ---------- */
  const N = 512, dice = mul(5203), bake = () => {
    const layer = f => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); f(g); return g.getImageData(0, 0, N, N).data; };
    const wrap = (g, x, y, r, f) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (x + dx > -r && x + dx < N + r && y + dy > -r && y + dy < N + r) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } };
    const hair = layer(g => { g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const a = dice() * 7, l = 14 + dice() ** 2 * 150, b = (dice() - .5) * l * .16, w = i % 9 ? 1 + dice() * .6 : 2.2, s = .25 + dice() * .75; g.strokeStyle = `rgba(255,255,255,${s})`; g.lineWidth = w; wrap(g, dice() * N, dice() * N, l, () => { g.rotate(a); g.beginPath(); g.moveTo(-l / 2, 0); g.quadraticCurveTo(0, b, l / 2, 0); g.stroke(); }); } });
    const hand = layer(g => { for (let i = 0; i < 7; i++) { const a = dice() * 7, s = .8 + dice() * .5, k = .35 + dice() * .5; wrap(g, dice() * N, dice() * N, 60, () => { g.rotate(a); g.scale(s * .72, s); const q = g.createRadialGradient(0, 0, 6, 0, 0, 44); q.addColorStop(0, `rgba(255,255,255,${k * .5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-46, -46, 92, 92); g.strokeStyle = `rgba(255,255,255,${k})`; g.lineWidth = 2; for (let r = 4; r < 40; r += 5) { g.beginPath(); g.ellipse(0, r * .25, r, r * 1.05, 0, .25, 5.9); g.stroke(); } }); } });
    const wave = n => { const v = Array.from({ length: n * n }, dice), at = (x, y) => v[(y % n) * n + x % n], s = t => t * t * (3 - 2 * t); return (x, y) => { x *= n / N; y *= n / N; const i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }; };
    const g1 = wave(128), g2 = wave(256), p = [wave(5), wave(11), wave(23), wave(61)], out = new Uint8Array(N * N * 4);
    for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o += 4) { out[o] = hair[o]; out[o + 1] = hand[o]; out[o + 2] = 255 * (g1(x, y) * .55 + g2(x, y) * .45); out[o + 3] = 255 * clamp((p[0](x, y) * .42 + p[1](x, y) * .28 + p[2](x, y) * .18 + p[3](x, y) * .12 - .5) * 1.7 + .5, 0, 1); }
    const t = new THREE.DataTexture(out, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const U = { tRC: { value: bake() }, uRX: { value: RC.x }, tRS: { value: null }, uRM: { value: RC.sun.m }, uRS: { value: new Float32Array([0]) }, uRL: { value: [new THREE.Vector4(), new THREE.Vector4()] } };

  FC.pMax = .055;   // nose down when braking, but the tail no longer rises off its wheels (was .085)

  /* ---------- the surface ---------- */
  const put = (k, a, b) => { if (FC[k].split(a).length !== 2) throw Error('50-cars.js has changed: ' + a.slice(0, 50)); FC[k] = FC[k].replace(a, () => b); };
  put('vp', 'vFC=vec4(uFC.xyz,fcR(fP.w)); ', 'vFC=vec4(uFC.xyz,fcR(fP.w)+(fP.w>9990.?5.:0.)); ');   // 9999 = the driver
  FC.fp += `
uniform sampler2D tRC; uniform float uRX[13]; uniform sampler2D tRS; uniform mat4 uRM; uniform float uRS[1]; uniform vec4 uRL[2]; float rcSun=1.;
float rcTap(vec2 p,float z){ return smoothstep(-.004,.0015,texture2D(tRS,p).r-z); }
`;
  /* 50's own mottling made each body one even tone and lit it from inside; joints and edges stay */
  put('fm', 'diffuseColor.rgb*=.97+.06*fract(vFC.w*7.31+.17)+.10*vFC.x; diffuseColor.rgb*=mix(.74,1.10,smoothstep(.1,2.2,vFO.y));', 'float rk=fract(vFC.w*7.31+.17); { float m=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)); diffuseColor.rgb=diffuseColor.rgb*mix(1.,.80,smoothstep(.02,.35,m))+.007; } /* real plastic never gives all light back, else each lit face burns to the same red */ diffuseColor.rgb*=mix(1.,.80+.36*rk,uRX[2]); diffuseColor.rgb*=mix(1.,mix(.36,1.18,smoothstep(.2,1.9,vFO.y)),uRX[5]);');
  const a = FC.fm.indexOf('#if ! defined( FC_LITE ) && ! defined( FC_BASE )'), b = FC.fm.indexOf('#endif', a) + 6; if (a < 0 || b < a) throw Error('50-cars.js has changed: scratches');
  FC.fm = FC.fm.slice(0, a) + `
    { vec4 rt=texture2D(tRC,u*.085+fract(vFC.w*vec2(7.31,3.17))),rb=texture2D(tRC,u*.031+vec2(.37,.11)); float rn=smoothstep(.075,.012,px),rh=0.; vec3 rDust=vec3(.50,.41,.30);
      if(rubber>.5){ /* grey dust on the tread and in the letters of the wall, black where it rolls clean */
        float rr=length(vFP.yz)/max(vFH.y,.05),flank=step(.6,an.x),d=mix(.30+.45*rb.a,.10+.70*smoothstep(.55,.95,rr)*rb.a+.35*rt.g,flank); diffuseColor.rgb=mix(vec3(.016,.016,.018),vec3(.085,.080,.074),d*uRX[2]*(.55+.6*rt.a));
        if(vFH.y>.3&&flank<.5){ float w=vFH.x,sg=step(0.,vFP.x),q=fract(atan(vFP.z,vFP.y)*18./6.2832+sg*.5+abs(vFP.x)/w*.55)-.5,gr=max(smoothstep(.07,.035,abs(vFP.x)),smoothstep(.15,.08,abs(q))*step(w*.14,abs(vFP.x))); diffuseColor.rgb*=1.-.85*gr*rn; rh-=gr*.030*uRX[3]; }   // blocks of tread with an arrow
        else if(vFH.y>.3){ float ring=smoothstep(.035,.012,abs(rr-.93))+smoothstep(.03,.01,abs(rr-.70)),mark=smoothstep(.055,.035,abs(rr-.82))*step(.52,fract(atan(vFP.z,vFP.y)*11./6.2832))*step(.35,fract(atan(vFP.z,vFP.y)*2./6.2832)); diffuseColor.rgb+=vec3(.05)*mark*rn*uRX[2]; rh+=(ring*.012+mark*.008)*uRX[3]; }
        roughnessFactor=mix(.6,.95,.4+.6*d); }
      else if(metal>.5){ /* worn chrome: patches gone dull, burnt straw and blue towards the hot end */
        float hot=smoothstep(.1,.95,vFP.z/max(vFH.z,.05))*step(max(vFH.x,vFH.y)*1.5,vFH.z); roughnessFactor=mix(roughnessFactor,clamp(.16+.34*rb.a*rt.a*2.+.35*rt.r,.1,.7),uRX[4]); diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.90,.62,.34),vec3(.42,.44,.66),smoothstep(.45,.9,hot)),hot*.75*uRX[4]*vFC.x); diffuseColor.rgb*=1.-.45*uRX[2]*smoothstep(.45,.8,rb.a)*rt.a; rh-=rt.r*.002*uRX[3]; }
      else { /* plastic */
        float top=smoothstep(.55,.95,fo.y),lowk=smoothstep(1.35,.25,vFO.y)*(1.-top),de=vFH.x>0.?smoothstep(.16,.0,min(min(vFH.x-abs(vFP.x)+step(.6,an.x)*9.,vFH.y-abs(vFP.y)+step(.6,an.y)*9.),vFH.z-abs(vFP.z)+step(.6,an.z)*9.)):0.;
        float dust=(top*(.02+.07*smoothstep(.5,.85,rb.a))*(.4+rt.a)+lowk*(.08+.40*smoothstep(.38,.8,rb.a))*(.45+.9*rt.a)+de*.12*rt.a*(1.-lowk))*(vFC.x>.5?.62:.80); dust=clamp(dust-.30*rt.g*top,0.,.55)*uRX[2];   // a finger wipes the dust away
        diffuseColor.rgb=mix(diffuseColor.rgb,rDust*(.35+.65*max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))),dust);
        if(vFH.x>0.){ float foot=smoothstep(.30,.0,vFP.y+vFH.y)*(1.-top),nook=smoothstep(.10,.0,min(vFH.x-abs(vFP.x)+step(.6,an.x)*9.,vFH.z-abs(vFP.z)+step(.6,an.z)*9.)); diffuseColor.rgb*=1.-uRX[5]*(.42*foot+.30*nook*(1.-foot)+.35*smoothstep(-.3,-.9,fo.y)); }   // each brick stands dark on the one below, light dies in the joints
        float cut=rt.r*rn; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+.045,cut*.70*uRX[4]);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.07,smoothstep(.55,1.,de)*smoothstep(.50,.72,rt.a)*.55*rn*uRX[2]);   // corners rubbed pale by many hands
        roughnessFactor=mix(roughnessFactor,clamp(.17+.20*rt.a*rb.a+.30*cut+.22*rt.g+.9*dust,.1,.85),uRX[4]); fcKeep*=1.-uRX[4]*clamp(.35*cut+.40*rt.g+1.3*dust,0.,.9);
        rh+=((rt.b-.5)*.0003-cut*.0010+rt.g*.0003)*uRX[3];
        /* where the plastic was poured in: a small ring in the middle of a large face, never on studs */
        if(vFH.x>0.&&an.y<.6){ vec2 c=an.x>an.z?vFP.zy:vFP.xy,h=an.x>an.z?vFH.zy:vFH.xy; if(min(h.x,h.y)>.16&&fract(vFC.w*53.7)<.35){ c-=vec2((step(.5,fract(vFC.w*36.55+.85))-.5)*h.x,0.); float r=length(c),g=smoothstep(.018+px*.6,.004,abs(r-.075)); rh-=g*.0024*uRX[3]; } }
#if NUM_DIR_LIGHTS > 0
        { vec3 H=normalize(directionalLights[0].direction+normalize(vViewPosition)); float s=pow(max(dot(normal,H),0.),14.); totalEmissiveRadiance+=directionalLights[0].color*cut*s*.05*uRX[4]*(fract(rt.b*7.)*1.2+.2); }   // scratches round the bright spot catch the sun
#endif
        if(vFC.w>4.5){ /* the driver's print: back of the suit with a yoke, two stripes and a badge; a stripe over the helmet */
          vec2 q=vec2(vFP.x/max(vFH.x,.05),vFP.y/max(vFH.y,.05)); float back=step(.4,vFN.z)*step(q.y,.18),ink=max(smoothstep(.05,.02,abs(abs(q.x)-.34)),smoothstep(.045,.02,abs(q.y-.08))); float rd=length(vec2(vFP.x,vFP.y+.12*vFH.y)); ink=max(ink*step(.17,rd),smoothstep(.15,.13,rd)*(1.-smoothstep(.05,.03,abs(vFP.x+(vFP.y+.12*vFH.y)*.35))*step(rd,.10)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.78,.72),ink*back*.92); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.78,.72),step(.30,q.y)*smoothstep(.10,.075,abs(q.x))*.92); }
        totalEmissiveRadiance-=diffuseColor.rgb*.06*uRX[5];   /* the game lets every brick shine a little from inside: that made them flat */
      }
      if(uRX[3]>.5){ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(rh)*r1+dFdy(rh)*r2)*rn); }
    }` + FC.fm.slice(b);
  /* clear coat: 50 drew a street of houses into it. Now the sky alone, in the colours this hour's light really has, and the dark ground under it */
  const s0 = FC.fm.indexOf('  if(uFK<.5&&vFC.x>.5&&fcCoat>.5){'), s1 = FC.fm.indexOf('  if(uFK<1.5){ float r=1.-abs(dot(normal'); if (s0 < 0 || FILM.pass >= 10 && s1 < s0) throw Error('50-cars.js has changed: coat');
  FC.fm = FC.fm.slice(0, s0) + `
#if NUM_HEMI_LIGHTS > 0
  if(uFK<1.5&&(fcCoat>.5||fcKeep<.99)){ vec3 V=normalize(vViewPosition),R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz; float F=.085+.915*pow(1.-max(dot(V,normal),0.),5.),sk=smoothstep(-.03,.10,R.y); vec3 lo=hemisphereLights[0].groundColor*mix(.05,.38,smoothstep(-.80,-.12,R.y)*smoothstep(-.80,-.12,R.y)),hi=mix(hemisphereLights[0].skyColor*.62+vec3(.35,.26,.18),hemisphereLights[0].skyColor*.38,smoothstep(.0,.55,R.y));
    totalEmissiveRadiance+=mix(lo,hi,sk)*F*fcCoat*clamp(fcKeep,0.,1.)*uRX[8]*mix(.75,.30,smoothstep(.6,.95,(vec4(normal,0.)*viewMatrix).y));
#if NUM_DIR_LIGHTS > 0
    float r=1.-abs(dot(normal,V)); r*=r*r; float sun=max(dot(normal,directionalLights[0].direction)*.7+.3,0.); /* with a low sun ahead the edge towards it glows */ totalEmissiveRadiance+=(directionalLights[0].color*sun*.10+hemisphereLights[0].skyColor*.05)*r*uRX[10]*(1.-.9*smoothstep(.5,.95,(vec4(normal,0.)*viewMatrix).y))*(fcCoat>.5?1.:.25);
#endif
  }
#endif
#ifdef FC_MINE
  for(int i=0;i<2;i++){ vec3 d=vFO-uRL[i].xyz; float g=uRL[i].w*exp(-dot(d,d)*4.5)*uRX[12]; totalEmissiveRadiance+=vec3(.55,.022,.008)*g*(.25+diffuseColor.r); }   // the tail lamps light the plastic round them
  if(uRS[0]>.5&&uRX[6]>.5){ vec3 w=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz+(vec4(normal,0.)*viewMatrix).xyz*.05; vec3 p=(uRM*vec4(w,1.)).xyz; if(p.z<1.&&min(p.x,p.y)>0.&&max(p.x,p.y)<1.){ const float o=.0055; rcSun=(rcTap(p.xy,p.z)*2.+rcTap(p.xy+vec2(o,o*.4),p.z)+rcTap(p.xy+vec2(-o*.4,o),p.z)+rcTap(p.xy+vec2(-o,-o*.4),p.z)+rcTap(p.xy+vec2(o*.4,-o),p.z))/6.; } }
#endif
}
`;
  /* the mirror picture of the library holds coloured houses: weaker below the horizon */
  FC.fl = FC.fl.replace('radiance=mix(', 'radiance*=mix(1.,.45,uRX[8]*(1.-metalnessFactor));\nradiance=mix(').replace('#ifdef USE_CLEARCOAT', '#ifdef USE_CLEARCOAT\nclearcoatRadiance*=mix(1.,.16,uRX[8]);');

  /* ---------- into every material of a vehicle ---------- */
  const DIR = 'getDirectionalLightInfo( directionalLight, directLight );', LB = THREE.ShaderChunk.lights_fragment_begin; if (!LB.includes(DIR)) throw Error('light loop of the library has changed');
  const done = new WeakSet(), skin = m => { if (!m || done.has(m) || !m.isMeshPhysicalMaterial && !m.isMeshStandardMaterial) return m; done.add(m) /* not a mark on the material: finishes are copies and would take it along */; const ob = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) { ob.call(this, sh, r); Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', () => LB.replace(DIR, DIR + '\ndirectLight.color*=rcSun;')); if (this.defines && 'FC_MINE' in this.defines) sh.fragmentShader = '#define FC_MINE\n' + sh.fragmentShader; };
    m.customProgramCacheKey = function () { return pk.call(this) + '|real' + RC.v + (this.defines && 'FC_MINE' in this.defines ? 'M' : ''); }; m.needsUpdate = true; return m; };
  FC.patch = (f => function (m, kind) { const had = m && FC.U.has(m), r = f.apply(this, arguments); return had || kind === 4 ? r : skin(r); })(FC.patch);
  FC.own = (f => function (m, kind) { const c = f.apply(this, arguments); if (done.has(m)) done.add(c); else if (kind !== 4) skin(c); return c; })(FC.own);
  for (const m of FC.mats) if (FC.kind.get(m) !== 4) skin(m);
  FC.brick = (f => function (g, bid, types) { const had = g && g.attributes.fP; f.apply(this, arguments); const P = g && g.attributes.fP; if (!had && P && bid && types) for (let v = 0; v < P.count; v++) if (/^drv/.test(String(types[bid[v / 3 | 0]]))) P.array[v * 4 + 3] = 9999; })(FC.brick);

  /* ---------- my car seen from the sun: wing, driver and pipes throw their shadow on the body ---------- */
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: true, generateMipmaps: false }), cam = new THREE.OrthographicCamera(-RC.size, RC.size, RC.size, -RC.size, 1, 41), sc = new THREE.Scene(), far = new THREE.Color(1, 1, 1), old = new THREE.Color(), at = new THREE.Vector3(), half = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  const dm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);}', toneMapped: false }); const proxy = []; U.tRS.value = RC.sun.tex = rt.texture; sc.matrixWorldAutoUpdate = false;
  const seen = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  RC.look = function () { let n = 0; const ud = pl && pl.mesh && pl.mesh.userData, S = FILM.light && FILM.light.sun, ok = ud && ud.m && seen(pl.mesh) && S && S.y > .05 && (pl.boatK || 0) < .5 && (state === 'roam' || state === 'race' || state === 'countdown' || state === 'finished') && RC.x[6] > .5; RC.sun.on = U.uRS.value[0] = ok ? 1 : 0; if (!ok) return;
    for (const o of [...(ud.gbM || []), ...Object.values(ud.gbV || {}).flatMap(g => g.children)]) { if (!o.isMesh || !o.geometry.attributes.position || o.material.transparent || o.material.isShaderMaterial || o.material.isMeshBasicMaterial || !seen(o)) continue; let p = proxy[n]; if (!p) { p = proxy[n] = new THREE.Mesh(o.geometry, dm); p.matrixAutoUpdate = false; p.frustumCulled = false; sc.add(p); } p.geometry = o.geometry; o.updateWorldMatrix(true, false); p.matrixWorld.copy(o.matrixWorld); p.visible = true; n++; }
    for (let i = n; i < proxy.length; i++) proxy[i].visible = false; if (!n) { U.uRS.value[0] = RC.sun.on = 0; return; }
    at.setFromMatrixPosition(pl.mesh.matrixWorld); at.y += 1; cam.position.copy(at).addScaledVector(S, 20); cam.lookAt(at); cam.updateMatrixWorld(); RC.sun.m.multiplyMatrices(half, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const t = renderer.getRenderTarget(), ac = renderer.autoClear, al = renderer.getClearAlpha(), au = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate; renderer.getClearColor(old); renderer.setRenderTarget(rt); renderer.setClearColor(far, 1); renderer.autoClear = true; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;
    try { renderer.render(sc, cam); } finally { renderer.setRenderTarget(t); renderer.setClearColor(old, al); renderer.autoClear = ac; renderer.shadowMap.autoUpdate = au; renderer.shadowMap.needsUpdate = nu; } };
  const mine = s => { for (const m of s.fcMine || []) if ((m.isMeshPhysicalMaterial || m.isMeshStandardMaterial) && !(m.defines && 'FC_MINE' in m.defines)) { m.defines = Object.assign({}, m.defines, { FC_MINE: '' }); m.needsUpdate = true; } };
  FC.dress = (f => function (s) { const r = f.apply(this, arguments); if (s === pl) mine(s); return r; })(FC.dress);
  composer.render = (f => function () { try { const t = performance.now(); RC.look(); RC.ms = RC.ms * .95 + (performance.now() - t) * .05; } catch (e) { if (!RC.err) console.error('film real cars', RC.err = e); } return f.apply(this, arguments); })(composer.render);

  /* ---------- the tail lamps glow: phones have no glow pass, so each lamp carries a soft halo; one draw call ---------- */
  const hg = new THREE.PlaneGeometry(1, 1), halo = new THREE.InstancedMesh(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;mat4 m=instanceMatrix;gl_Position=projectionMatrix*viewMatrix*vec4((m*vec4(position,1.)).xyz,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float d=length(v),a=max(0.,1.-d);gl_FragColor=vec4((vec3(1.,.09,.03)*a*a*a*.34+vec3(1.,.42,.22)*pow(a,16.)*3.)*k,1.);}' }), 2);
  halo.frustumCulled = false; halo.renderOrder = 3; halo.visible = false; halo.raycast = () => { }; halo.name = 'rc-lamps'; scene.add(halo); const spots = new WeakMap(), hm = new THREE.Matrix4(), hp = new THREE.Vector3(), hs = new THREE.Vector3(), cq = new THREE.Quaternion();
  /* red lamps at the back of the lamp mesh: the outermost left and right one */
  const lampsOf = o => { let r = spots.get(o.geometry); if (r) return r; const P = o.geometry.attributes.position, C = o.geometry.attributes.color, I = FC.lumps(o.geometry), box = new Map(); for (let t = 0; t < I.length; t++) { const v = t * 3; if (!(C.getX(v) > C.getY(v) * 2 && C.getX(v) > C.getZ(v) * 2)) continue; let b = box.get(I[t]); if (!b) box.set(I[t], b = new THREE.Box3()); for (let k = 0; k < 3; k++) b.expandByPoint(hp.fromBufferAttribute(P, v + k)); }
    const L = [...box.values()].map(b => { const c = b.getCenter(new THREE.Vector3()); c.z = b.max.z; return c; }), z = Math.max(...L.map(c => c.z)), B = L.filter(c => c.z > z - 1).sort((a, b) => a.x - b.x); r = B.length > 1 ? [B[0], B[B.length - 1]] : B; spots.set(o.geometry, r); return r; };
  RC.lamps = function () { halo.visible = false; for (const v of U.uRL.value) v.w = 0; const ud = pl && pl.mesh && pl.mesh.userData; if (!ud || !ud.gbM || RC.x[12] < .5 || (pl.boatK || 0) > .5 || !seen(pl.mesh) || !RC.sun.on) return; const o = ud.gbM.find(o => o.visible && o.isMesh && o.material.isMeshBasicMaterial && o.geometry.attributes.color && o.geometry.attributes.position.array && !o.geometry.index); if (!o || !seen(o)) return;
    const L = lampsOf(o); if (!L.length) return; const u = [...(pl.fcMine || [])].map(m => FC.U.get(m)).find(Boolean), br = u ? u.uFC.value.z : 0, k = .6 + 1.1 * br; o.updateWorldMatrix(true, false); const sc = o.matrixWorld.getMaxScaleOnAxis(); camera.getWorldQuaternion(cq); let n = 0; halo.material.uniforms.k.value = k;
    L.forEach((c, i) => { U.uRL.value[i].set(c.x, c.y, c.z, k); hp.copy(c).applyMatrix4(o.matrixWorld); hp.addScaledVector(hs.copy(camera.position).sub(hp).normalize(), .12); halo.setMatrixAt(n++, hm.compose(hp, cq, hs.setScalar(2.6 * sc))); }); halo.count = n; halo.instanceMatrix.needsUpdate = true; if (halo.parent !== scene) scene.add(halo); halo.visible = true; };
  composer.render = (f => function () { try { RC.lamps(); } catch (e) { if (!RC.err) console.error('film real cars', RC.err = e); } return f.apply(this, arguments); })(composer.render);

  /* ---------- traffic keeps its wheels: at quality low (every phone) the game's list saver sorted wheels and glass by what is in view (PC_*), then its car saver (WB_pre) took wheel number j for car number j:
     near cars got the wheels of others or none. WB_pre already leaves out what is not in view, so traffic stays out of PC. Brake lamp, tint and way driven of each car (fI) follow the new order too ---------- */
  PC_scan = (f => function () { const r = f.apply(this, arguments); PC.L = PC.L.filter(C => { if (!C.dyn) return true; const im = C.im; for (const k of ['setMatrixAt', 'getMatrixAt', 'setColorAt', 'getColorAt', 'raycast', 'computeBoundingSphere', 'computeBoundingBox']) delete im[k];
    im.instanceMatrix.array.set(C.src); if (C.col && im.instanceColor) im.instanceColor.array.set(C.col); for (const a of [im.instanceMatrix, im.instanceColor]) if (a) { a.clearUpdateRanges(); a.needsUpdate = true; } im.count = C.n; delete im.userData.pc; return false; }); return r; })(PC_scan);
  const rows = []; WB_pre = (f => function () { const r = f.apply(this, arguments); rows.length = 0; for (const [im, n] of WB.act) { const I = im.userData.fcI, M = WB.bk.get(im.instanceMatrix), m = im.instanceMatrix.array; if (!I || !M) continue; const a = I.array, was = a.slice(); rows.push([I, was]);
    for (let q = 0, j = 0; q < im.count; q++, j++) { while (j < n && (M[j * 16 + 12] !== m[q * 16 + 12] || M[j * 16 + 14] !== m[q * 16 + 14])) j++; if (j >= n) break; for (let k = 0; k < 4; k++) a[q * 4 + k] = was[j * 4 + k]; } I.needsUpdate = true; } return r; })(WB_pre);
  WB_post = (f => function () { for (const [I, was] of rows) I.array.set(was); rows.length = 0; return f.apply(this, arguments); })(WB_post);
}
