/* NIGHT: free ride and city races at night in the rain. Only with `?night=1`; without it this file does nothing at all.
     FILM.night = { st: numbers of the last picture, rain, fog, wet: 0..1 may be changed while the game runs }
   Light of all lamps, signs, shop windows, head and tail lamps is painted from above into ONE small picture of the ground round the player (one draw call, no lights of the library).
   Every surface looks its light up there: at its own place (road, grass), a step out from the wall (houses, cars), along the mirror ray (wet paint). Fog and rain take their colour from the same picture.
   The wet road also looks into the last picture at five distances: lamps stand in it as long streaks. 16 lamps are also counted one by one: for those the streak stays when the lamp itself is out of view.
   Own programs: ground light, glow, rain, signs. Rooms behind the glass, damp air and rain after cab-9-chase (MIT, 2026 Ez Jones), rewritten. */
if (new URLSearchParams(location.search).get('night') === '1' && FILM.hours && FILM.light) {
  const HR = FILM.hours, NI = FILM.night = { st: {}, rain: 1, fog: 1, wet: 1 }, PU = THREE.ShaderLib.physical.uniforms, C = THREE.ShaderChunk, phone = matchMedia('(pointer:coarse)').matches; HR.hold = 23;
  const L16 = 16, SIZE = 224, U = { uNi: new Float32Array([0, 1, L16, 0]), uNiM: new Float32Array(4), uNiL: new Float32Array(L16 * 4), uNiC: new Float32Array(L16 * 4) };   // uNi: on, wet, lamps in the list, time; uNiM: middle x z, size, height of the ground
  for (const k in U) PU[k] = { value: U[k] };
  const rt = new THREE.WebGLRenderTarget(phone ? 224 : 320, phone ? 224 : 320, { type: THREE.HalfFloatType, depthBuffer: false }); rt.texture.isTexture = false;   // the library clones textures for each material, but hands anything else on as it is
  PU.tNi = { value: rt.texture };

  /* ---------- surfaces ---------- */
  const cut = (s, a, b) => { if (!s.includes(a)) throw Error('night: not found: ' + a.slice(0, 60)); return s.replace(a, () => b); };
  C.fog_pars_fragment += `
#ifdef STANDARD
uniform vec4 uNi,uNiM,uNiL[${L16}],uNiC[${L16}]; uniform sampler2D tNi;
vec3 niAt(vec2 p){ vec2 u=(p-uNiM.xy)/uNiM.z+.5,e=min(u,1.-u); return texture2D(tNi,u).rgb*smoothstep(0.,.06,min(e.x,e.y)); }
float niPt=0.; vec3 niW=vec3(0.),niV=vec3(0.,0.,1.),niN=vec3(0.,1.,0.);
#endif`;
  /* the old lamp light of 75-hours.js goes, its windows stay */
  { const s = C.emissivemap_fragment, a = s.indexOf('  float hrD=dot(hrV,hrV);'), b = s.indexOf('totalEmissiveRadiance+=hrG*hrW*.55;'); if (a < 0 || b < 0) throw Error('night: 75-hours.js has changed');
    C.emissivemap_fragment = cut(s.slice(0, a) + s.slice(s.indexOf('} }', b) + 2), 'totalEmissiveRadiance*=vec3(1.,.74,.44)*mix(.12,1.,smoothstep(hrS,hrS+.12,uHr.y));', `if(uNi.x<.5)totalEmissiveRadiance*=vec3(1.,.74,.44)*mix(.12,1.,smoothstep(hrS,hrS+.12,uHr.y));
    else{ vec3 q=floor((hrP-hrN*.3)/vec3(3.1,3.3,3.1)); float h=hrH(q.xz+q.y*17.3),g=fract(h*57.3),on=step(h,.52+.3*step(hrS,.5)); vec3 c=mix(vec3(1.,.50,.17),vec3(1.,.72,.40),g); totalEmissiveRadiance*=c*mix(.05,.30+1.1*g*g,on); }`) + `
#if defined( STANDARD ) && defined( USE_FOG )
if(uNi.x>.5){ 
  #ifdef LADDER
  if(ladGlass){ float h=hrH(floor(niW.xz/2.3)+floor(niW.y/3.)*7.1); ladGlow*=h<.38?vec3(.05,.05,.07):h<.5?vec3(.35,.9,2.2):h<.8?vec3(1.,.8,.6):vec3(1.9,1.7,1.3); } else ladGlow*=2.2;
  #endif
  float d2=dot(niV,niV),hy=max(niW.y-uNiM.w,0.); vec3 rd=normalize(niV),R=reflect(rd,niN),e=vec3(0.),g=vec3(0.); float nv=max(-dot(rd,niN),0.),fr=pow(1.-nv,5.);
  if(d2<14400.){ float up=max(niN.y,0.),low=exp(-max(hy-3.5,0.)*.17); vec2 out_=normalize(niN.xz+1e-4)*(1.-up);
    #if defined( LAD_CAR )
    e=niAt(niW.xz+out_*3.2)*.30+niAt(niW.xz+out_*7.5)*1.3*(1.-up);
    #else
    e=(niAt(niW.xz+out_*1.5)*.75+niAt(niW.xz+out_*4.5)*.55*(1.-up))*low;
    #endif
    { float wl=1.-smoothstep(.2,.6,abs(niN.y)),h=hrH(floor(niW.xz/8.)); e+=mix(vec3(1.,.50,.20),vec3(1.,.72,.45),fract(h*9.))*(wl*1.3*exp(-hy*.28)*step(.35,h)*step(.6,hy+.6)); }   // shop fronts and doors warm the foot of the walls
    e/=1.+.42*max(e.r,max(e.g,e.b));
    #ifdef FILM_ROAD
    g+=diffuseColor.rgb*niPt*vec3(.24,.23,.21);   // paint for wet nights throws light back
    #else
      #if defined( LAD_CAR ) || defined( FILM_FINE )
      e+=vec3(.03,.03,.04)*(.5+.5*niN.y); g+=(niAt(niW.xz+R.xz*3.)*.55+niAt(niW.xz+R.xz*9.)*.75)*(.05+.95*fr)*1.5*smoothstep(-.5,.3,R.y+.35)+vec3(.07,.085,.15)*pow(1.-nv,4.);
      #else
      g+=(niAt(niW.xz+R.xz*5.)*(.02+.5*fr)*low+vec3(.060,.066,.10)*pow(1.-nv,3.)*step(-.3,niN.y))*(1.-up);
      #endif
    #endif
    #if defined( FILM_ROAD ) || defined( LAD_CAR ) || defined( FILM_FINE )
    { vec3 r=R; r.y=abs(r.y);
    #pragma unroll_loop_start
    for ( int i = 0; i < ${L16}; i ++ ) {
      if(uNiL[ i ].w>.01){ vec3 d=uNiL[ i ].xyz-niW; float s=dot(d,r);
        if(s>0.){ vec3 q=d-r*s;
          #ifdef FILM_ROAD
            float k=(dot(q.xz,q.xz)+q.y*q.y*.05)/(.05+s*s*.0011); if(k<6.)g+=uNiC[ i ].rgb*(uNiL[ i ].w*exp(-k)*(.10+.9*fr)*(.35+.65*fmPud));
          #else
            float k=dot(q,q)/(.02+s*s*.0025); if(k<6.)g+=uNiC[ i ].rgb*(uNiL[ i ].w*exp(-k)*(.25+fr)*1.5/(1.+s*.12));
          #endif
        } }
    }
    #pragma unroll_loop_end
    }
    #endif
  }
  totalEmissiveRadiance+=diffuseColor.rgb*e+g; }
#endif`; }
  /* wet: darker, smoother; dirt runs down the walls; the ground stands in puddles with rings of rain */
  C.normal_fragment_maps += `
#if defined( STANDARD ) && defined( USE_FOG )
if(uNi.x>.5){ niV=(vec4(-vViewPosition,0.)*viewMatrix).xyz; niW=cameraPosition+niV; niN=normalize((vec4(normal,0.)*viewMatrix).xyz); float near_=smoothstep(3600.,400.,dot(niV,niV));
  #if defined( FILM_ROAD )
    float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)); niPt=smoothstep(.16,.30,hi); diffuseColor.rgb*=mix(.42,1.,niPt); normal=normalize(mix(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.75)); niN=normalize(mix(niN,vec3(0.,1.,0.),.75)); roughnessFactor=mix(.24,.03,fmPud);
    { float a=fmN(niW.xz*.7+3.)-.5,b=fmN(niW.xz*.7+31.)-.5; niN=normalize(niN+vec3(a,0.,b)*mix(.10,.018,fmPud));
      vec2 q=niW.xz*1.9,c=floor(q),f=fract(q)-.5; float t=uNi.w*1.4+fmH(c)*7.; vec2 o=(vec2(fmH(c+floor(t)),fmH(c+floor(t)+9.))-.5)*.5; float r=length(f-o),w=fract(t)*.42; niN=normalize(niN+vec3((f-o)/max(r,.01),0.).xzy*(sin((r-w)*46.)*exp(-abs(r-w)*26.)*(1.-fract(t))*.16*near_)); }
  #elif defined( LAD_CAR ) || defined( FILM_FINE )
    { float m=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)),l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=max(mix(vec3(l),diffuseColor.rgb,1.15),0.)*.46/(1.+1.5*m); } roughnessFactor=min(roughnessFactor,.14);
    { vec2 q=(abs(niN.y)>.6?vFilm.xz:abs(niN.x)>abs(niN.z)?vFilm.zy:vFilm.xy)*15.,c=floor(q); float h=fmH(c); vec2 f=fract(q)-.5-(vec2(fmH(c+5.),fmH(c+8.))-.5)*.4; float d=length(f); if(h<.3&&d<.25)niN=normalize(niN+vec3(f.x,.0,f.y)*.7*near_); }
  #else
    float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),wall=1.-smoothstep(.2,.6,abs(niN.y)); vec2 q=vec2((niW.x+niW.z)*1.3,niW.y*.11); float run=fmN(q*vec2(1.,1.)+7.)*.6+fmN(q*vec2(3.7,2.1))*.4,spot=fmN(vec2(niW.x+niW.z,niW.y)*.55+niW.zx*.2);
    diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,mix(1.1,.86,wall))/(1.+.9*l*(1.-wall))*mix(.40,mix(.34,.52,smoothstep(.30,.62,run))*mix(.88,1.06,smoothstep(.35,.6,spot)),wall); diffuseColor.rgb*=mix(1.,.62,wall*smoothstep(2.2,0.,niW.y-uNiM.w)); roughnessFactor=mix(.95,mix(roughnessFactor,.42,.6),wall);
  #endif
}
#endif`;
  /* the mirror in the road: the last picture, where the mirror ray stands at five distances. A near lamp and its far light make one long streak */
  C.fog_pars_fragment = cut(C.fog_pars_fragment, 'vec3 fmMirror(vec3 e){', `uniform vec4 uNi; vec3 niMirror(vec3 e); vec3 fmMirror(vec3 e){ if(uNi.x>.5)return niMirror(e);`);
  C.fog_pars_fragment = cut(C.fog_pars_fragment, 'uniform vec4 uNi,uNiM', '#ifndef FILM_ROAD\nuniform vec4 uNi;\n#endif\nuniform vec4 uNiM') + `
#if defined( STANDARD ) && defined( FILM_ROAD )
vec3 niMirror(vec3 e){ if(uFilmMir<.5)return e; vec3 d=normalize(niV); d=reflect(d,normalize(mix(niN,vec3(0.,1.,0.),.35))); d.y=abs(d.y); vec3 s=vec3(0.); float w=0.,g=1.;
  #if FMX_N > 3
  for(int i=0;i<5;i++){ float t=5.*pow(2.15,float(i)+.0);
  #else
  for(int i=0;i<3;i++){ float t=8.*pow(3.1,float(i));
  #endif
    vec4 q=mFilmPrev*vec4(niW+d*t,1.); if(q.w>0.){ vec2 u=q.xy/q.w*.5+.5; vec2 k=smoothstep(vec2(0.),vec2(.05),u)*smoothstep(vec2(0.),vec2(.05),1.-u); float a=k.x*k.y; vec3 c=min(texture2DLodEXT(tFilmPrev,u,0.).rgb,vec3(5.)); s+=c*a*g; w+=g; } g*=1.15; }
  s/=max(w,1.); s*=s/(s+.10); return mix(e*.5,s*1.25,step(.01,w)); }
#endif`;
  C.fog_pars_fragment = C.fog_pars_fragment.replace('#if FMX_N > 3', phone ? '#if 0' : '#if 1');
  C.lights_fragment_maps += `
#if defined( RE_IndirectSpecular ) && defined( FILM_ROAD )
  if(uNi.x>.5){ float f=1.-max(dot(normal,normalize(vViewPosition)),0.); f*=f; f*=f*f; radiance*=mix(mix(6.5,1.7,fmPud),.62,smoothstep(.12,.62,f))*(1.-.6*niPt); }
#endif`;
  /* damp air: thicker than by day, thinner with height, lit by the lamps it hangs between */
  C.fog_fragment = cut(C.fog_fragment, 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fmC,(1.-exp(-fogDensity*fmD))*.94);', `
	#if defined( STANDARD )
	if(uNi.x>.5){ float h=max((niW.y+cameraPosition.y)*.5-uNiM.w,0.); fmC=mix(fmC,fmC*vec3(.55,.62,.95),smoothstep(0.,60.,niW.y-uNiM.w))+niAt(mix(cameraPosition.xz,niW.xz,.8))*.10*exp(-h*.12); fmD*=.35+.65*exp(-h*.02); }
	#endif
	gl_FragColor.rgb=mix(gl_FragColor.rgb,fmC,(1.-exp(-fogDensity*fmD))*.94);`);
  /* markers and rings are read at night without being lamps */
  THREE.ShaderLib.basic.uniforms.uNiB = { value: U.uNi };
  C.fog_fragment = `#if ! defined( STANDARD ) && ! defined( NI_FREE )
	if(uLad.y>.5){ float m=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)); if(m>.8)gl_FragColor.rgb*=mix(.8,mix(1.25,3.,smoothstep(.04,.012,gl_FragCoord.w)),smoothstep(.8,4.,m))/m; }
#endif
` + C.fog_fragment;
  const LADS = PU.uLad && PU.uLad.value;

  /* ---------- who gives light ---------- */
  const MAX = 420, quad = [-1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, 1], inst = (n, at) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(quad), 3)); g.setIndex([0, 2, 1, 1, 2, 3]); for (const [k, s] of at) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0; return g; };
  const ADD = { transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
  /* aP: x z, half width, half length; aC: colour; aK: heading, kind (0 lamp above, 1 head lamps ahead) */
  const gl = inst(MAX, [['aP', 4], ['aC', 3], ['aK', 2]]), uM = { value: new THREE.Vector4() }, gm = new THREE.ShaderMaterial({ ...ADD, depthTest: false, side: THREE.DoubleSide, uniforms: { uM },
    vertexShader: 'attribute vec4 aP;attribute vec3 aC;attribute vec2 aK;uniform vec4 uM;varying vec2 v;varying vec3 c;varying float k;void main(){v=position.xz;c=aC;k=aK.y;vec2 q=v*aP.zw;if(k>.5)q.y+=aP.w;float s=sin(aK.x),o=cos(aK.x);vec2 p=aP.xy+vec2(q.x*o+q.y*s,-q.x*s+q.y*o);gl_Position=vec4((p-uM.xy)/uM.z*2.,0.,1.);}',
    fragmentShader: 'varying vec2 v;varying vec3 c;varying float k;void main(){float a;if(k>.5){float f=v.y*.5+.5,w=.16+.84*f,l=v.x/w;a=smoothstep(0.,.10,f)*exp(-l*l*2.2)*(1.-f)*(1.-f)*1.6/(.35+f);}else{float r=dot(v,v);a=max(1.-r,0.);a=a*a/(1.+7.*r);}gl_FragColor=vec4(c*a,0.);}' });
  const gmesh = new THREE.Mesh(gl, gm), gsc = new THREE.Scene(), gcam = new THREE.Camera(); gmesh.frustumCulled = false; gsc.add(gmesh); let gn = 0;
  const splat = (x, z, w, l, r, g, b, h = 0, k = 0) => { if (gn >= MAX) return; const a = gl.attributes; a.aP.array.set([x, z, w, l], gn * 4); a.aC.array.set([r, g, b], gn * 3); a.aK.array.set([h, k], gn++ * 2); };
  /* glow in the wet air. aP: place, size; aQ: colour, kind (0 ball, 1 cone under a street lamp, 2 beam along the ground, 3 spray); aD: heading, stretch */
  const GN = 360, gg = inst(GN, [['aP', 4], ['aQ', 4], ['aD', 2]]), glow = new THREE.Mesh(gg, new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { uT: { value: 0 } },
    vertexShader: `attribute vec4 aP,aQ;attribute vec2 aD;varying vec2 v;varying vec4 c;varying float n;void main(){v=position.xz;c=aQ;n=aD.x;vec4 p;
      if(aQ.w>1.5&&aQ.w<2.5){vec3 d=vec3(sin(aD.x),-.045,cos(aD.x)),m=aP.xyz+d*(v.y*.5+.5)*aD.y,s=normalize(cross(d,cameraPosition-m));p=viewMatrix*vec4(m+s*v.x*aP.w*(.12+.88*(v.y*.5+.5)),1.);}
      else if(aQ.w>.5&&aQ.w<1.5){vec3 s=normalize(cross(vec3(0.,1.,0.),cameraPosition-aP.xyz)),m=aP.xyz;p=viewMatrix*vec4(m+s*v.x*aP.w*(.10+.45*(1.-v.y))+vec3(0.,(v.y*.5-.5)*aD.y,0.),1.);}
      else{p=viewMatrix*vec4(aP.xyz,1.);p.xy+=v*aP.w*vec2(aD.y,1.);}
      float d=-p.z;c.rgb*=smoothstep(.6,3.,d)*exp(-d*.004);p.xyz*=.99;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform float uT;varying vec2 v;varying vec4 c;varying float n;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float a,r=length(v);if(c.w>2.5){a=max(1.-r,0.);a*=a*(.35+1.3*N(v*2.3+n*9.));}else if(c.w>1.5){float f=v.y*.5+.5;a=pow(max(1.-abs(v.x),0.),1.5)*(1.-f)*(1.-f)*smoothstep(0.,.04,f);}else if(c.w>.5){float f=.5-v.y*.5;a=pow(max(1.-abs(v.x),0.),1.3)*exp(-f*2.2)*(1.-f);}else{r=max(1.-r,0.);a=r*r*r*.55+smoothstep(.80,.95,r)*2.2;}gl_FragColor=vec4(c.rgb*a,0.);}` })); let pn = 0;
  const puff = (x, y, z, s, r, g, b, k = 0, h = 0, st = 1) => { if (pn >= GN) return; const a = gg.attributes; a.aP.array.set([x, y, z, s], pn * 4); a.aQ.array.set([r, g, b, k], pn * 4); a.aD.array.set([h, st], pn++ * 2); };
  /* rain: thin streaks in a box that travels with the camera, along the way a drop goes for the eye; lit by the picture of the ground light */
  const RN = phone ? 700 : 1500, rg = inst(RN, [['aR', 4]]); { const a = rg.attributes.aR.array; for (let i = 0; i < a.length; i++) a[i] = Math.random(); }
  const rain = new THREE.Mesh(rg, new THREE.ShaderMaterial({ ...ADD, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uV: { value: new THREE.Vector3() }, uM, tNi: { value: rt.texture }, uP: { value: 1 } },
    vertexShader: `attribute vec4 aR;uniform float uT,uP;uniform vec3 uV;uniform vec4 uM;uniform sampler2D tNi;varying vec2 v;varying vec3 c;void main(){v=position.xz;vec3 B=vec3(26.,15.,26.),w=vec3(1.6,-15.-5.*aR.w,.8);vec3 q=aR.xyz*B+w*uT;q=mod(q-cameraPosition+B*.5,B)-B*.5+cameraPosition;
      vec3 d=(w-uV)*.022;vec3 m=q+d*v.y*.5,s=normalize(cross(d,cameraPosition-m));float z=distance(m,cameraPosition);m+=s*v.x*max(.005,z*uP);vec3 l=texture2D(tNi,(q.xz-uM.xy)/uM.z+.5).rgb*exp(-max(q.y-uM.w-4.,0.)*.2);c=(vec3(.15,.16,.21)+l*.6)*smoothstep(1.2,3.5,z)*smoothstep(13.,8.,z)/(1.+length(d)*1.2);gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
    fragmentShader: 'varying vec2 v;varying vec3 c;void main(){gl_FragColor=vec4(c*(1.-abs(v.x))*(1.-v.y*v.y),0.);}' }));

  /* signs: upright boards with letters on the house walls and on every second lamp post, tubes on house corners. One draw call. aS: half sizes, kind; aW: word, dice */
  const WORDS = ['KNETT', 'RADAU', 'HOPPSA', 'BAR', 'ZIPFEL', 'MURMEL', 'NUDEL', 'KINO'], COL = ['#ff5a1f', '#ff2f5e', '#ffb43a', '#a05cff', '#ff4fa8', '#ffe3b0'].map(c => new THREE.Color(c)), SKY_N = phone ? 44 : 70, SN = (phone ? 90 : 160) + SKY_N;
  const tex = (() => { const [c, g] = cv(1024, 1024); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; WORDS.forEach((w, i) => { const s = 118; [...w].forEach((ch, j) => { g.font = `900 ${s}px system-ui,sans-serif`; g.fillStyle = '#fff'; g.fillText(ch, i * 128 + 64, 512 + (j - (w.length - 1) / 2) * 121); }); }); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; })();
  const box = new THREE.BoxGeometry(2, 2, 2), sg = new THREE.InstancedBufferGeometry(); sg.index = box.index; for (const k of ['position', 'normal', 'uv']) sg.setAttribute(k, box.attributes[k]); for (const [k, s] of [['aP', 4], ['aS', 4], ['aC', 4]]) sg.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(SN * s), s).setUsage(THREE.DynamicDrawUsage)); sg.instanceCount = 0;
  const signs = new THREE.Mesh(sg, new THREE.ShaderMaterial({ toneMapped: false, uniforms: { t: { value: tex }, uF: { value: new THREE.Vector4() } },
    vertexShader: 'attribute vec4 aP,aS,aC;varying vec2 v,e;varying vec3 c,n;varying float w,d,k,L;void main(){v=uv;n=normal;c=aC.rgb;w=aC.w;L=floor(aS.w/10.+.01);k=aS.w-L*10.;e=(abs(n.z)>.5?aS.xy:abs(n.x)>.5?aS.zy:aS.xz);vec3 q=position*aS.xyz;float s=sin(aP.w),o=cos(aP.w);vec4 p=viewMatrix*vec4(aP.x+q.x*o+q.z*s,aP.y+q.y,aP.z-q.x*s+q.z*o,1.);d=length(p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform sampler2D t;uniform vec4 uF;varying vec2 v,e;varying vec3 c,n;varying float w,d,k,L;void main(){vec3 o;if(k>2.5&&k<3.5){vec2 q=v*e/vec2(3.6,3.4),f=fract(q);float h=fract(sin(dot(floor(q)+w*7.,vec2(12.99,78.23)))*43758.5),g=fract(h*71.);o=uF.rgb*.34+step(h,.17)*step(.22,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.8)*mix(vec3(1.,.52,.2),vec3(.8,.85,1.),step(.8,g))*(.25+g*.5);o=mix(uF.rgb*.8,o,c.r*smoothstep(0.,.45,v.y+c.g));gl_FragColor=vec4(o,0.);return;}if(k>3.5)o=c;else if(k>1.5)o=c*2.6;else if(abs(n.z)<.5)o=c*.35;else{vec2 q=(1.-abs(v*2.-1.))*e;float b=min(q.x,q.y),l=texture2D(t,vec2((floor(w+.5)+.06+v.x*.88)/8.,.5+(v.y-.5)*(L+.7)*.1182)).r,tube=smoothstep(.10,.05,abs(b-.11));if(k<.5)o=c*c*.05+c*(l*2.4+tube*1.8)+vec3(.5)*l;else o=mix(c*(.75+.25*sin(v.y*40.)*.2),c*c*.03,l)*1.25+c*tube;}
      gl_FragColor=vec4(mix(uF.rgb,o,exp(-uF.w*d*.7)),1.-clamp((d-70.)/420.,0.,1.));}` }));
  for (const [m, n, o] of [[glow, 'night-glow', 6], [rain, 'night-rain', 7], [signs, 'night-signs', 0]]) { m.name = n; m.frustumCulled = false; m.userData.keep = 1; m.raycast = () => { }; m.renderOrder = o; m.visible = false; scene.add(m); }

  const riding = () => state === 'roam' && RO.on && FILM.mood() && !SP_S.on;
  let spans = [], of = null, lampAll = [], still = [], posts = [], ladder = null, lookT = -1e9, lx = 1e9, lz = 1e9;
  const h1 = (x, z) => mod(Math.sin(x * 12.99 + z * 78.23) * 43758.5, 1), WARM = [1, .52, .17], COLD = [.62, .80, 1];
  /* four times a second: lamps, signs and shop windows round me. still: [x, y, z, r, g, b, reach, strength, kind] */
  function look() {
    if (of !== HUB.props) { of = HUB.props; lampAll = (of || []).filter(p => p.t === 'lamp').map(p => ({ p, x: p.x, y: p.y + 5.9, z: p.z, h: h1(p.x, p.z), street: h1(Math.floor(p.x / 240), Math.floor(p.z / 240)) })); }
    const cx = U.uNiM[0], cz = U.uNiM[1], R = SIZE / 2; still = []; let n = 0; const A = sg.attributes, board = (x, y, z, h, a, b, d, k, c, w) => { if (n >= SN - SKY_N) return; A.aP.array.set([x, y, z, h], n * 4); const L = WORDS[w].length; if (k < 1.5) a = b / (L + .7) * 1.08; A.aS.array.set([a, b, d, k + L * 10], n * 4); A.aC.array.set([c.r, c.g, c.b, w], n++ * 4); };
    spans = []; const strung = []; for (const l of lampAll) { const dx = Math.abs(l.x - cx), dz = Math.abs(l.z - cz); if (dx > R || dz > R || l.p.alive === false) continue; const c = l.street > .72 ? COLD : WARM; still.push([l.x, l.y, l.z, c[0], c[1], c[2], 18, 5.2, 0]);
      if (dx + dz < 210 && spans.length < 12) { const q = span(l); if (q && strung.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 24)) { strung.push(q); spans.push(q); const dark = { r: .03, g: .03, b: .04 }; for (const [px, pz] of [[l.p.x, l.p.z], [q.ex, q.ez]]) board(px, l.p.y + 4.7, pz, 0, .09, 4.7, .09, 4, dark, 0); const w = WORDS.length, i = (l.h * 7919 | 0) % w; if (l.h < .25) { board(q.x, q.y - 3.1, q.z, q.h + Math.PI / 2, 0, 1.7, .08, 0, q.c, i); still.push([q.x, q.y - 3, q.z, q.c.r, q.c.g, q.c.b, 13, 1.8, 1]); } else still.push([q.x, q.y - 1, q.z, 1, .6, .26, 13, 1.6, 3]); } }
      if (l.h < .75 && dx + dz < 170) { const i = l.h * 997 | 0, q = COL[i % 6], y = l.p.y + 4.35, sx = l.p.x - Math.cos(l.p.ry) * .72, sz = l.p.z + Math.sin(l.p.ry) * .72; board(sx, y, sz, l.p.ry, 0, 1.75, .07, i % 3 ? 0 : 1, q, i % 8); still.push([sx, y, sz, q.r, q.g, q.b, 12, 2.4, 1]); } }
    if (!ladder || ladder.parent !== scene) ladder = scene.children.find(o => o.isInstancedMesh && o.geometry.attributes.aKind);
    if (ladder && ladder.visible) { const a = ladder.geometry.attributes, m = ladder.instanceMatrix.array; for (let i = 0, last = null; i < ladder.count && still.length < 260; i++) { const kd = a.aKind.array[i * 2], w = a.aDim.array[i * 3]; if (!(kd >= 10 || kd === 1 && w > 2.2 && m[i * 16 + 13] < RO.y + 5)) continue; const o = i * 16, x = m[o + 12] + m[o + 8] * 1.6, z = m[o + 14] + m[o + 10] * 1.6; if (Math.abs(x - cx) > R || Math.abs(z - cz) > R) continue; const q = kd >= 10 ? COL[(kd - 10) % 6] : null; still.push([x, m[o + 13], z, ...(q ? [q.r, q.g, q.b] : [1, .62, .30]), 10, q ? 1.6 : 2.2, 2]); } }
    const took = []; for (const W of FILM.ladder && FILM.ladder.walls ? FILM.ladder.walls() : []) { if (W.r < 3.4) continue; if (!W.top) { let t = 0; for (let i = 13; i < W.M.length; i += 16) t = Math.max(t, W.M[i]); W.top = t; } const g = RO.y, H = W.top - g; if (H < 9 || Math.hypot(W.x - cx, W.z - cz) > 135 || took.some(o => o.nx === W.nx && Math.hypot(o.x - W.x, o.z - W.z) < 13)) continue; took.push(W); const q = h1(W.x, W.z), i = q * 997 | 0, c = COL[i % 6], s = q < .5 ? -1 : 1, u = (W.r - 1.1) * s, hh = Math.min(H - 6.5, 7 + 4 * q) / 2, x = W.x + W.nz * u + W.nx * 1.25, z = W.z - W.nx * u + W.nz * 1.25, y = W.top - H + 5.2 + hh, a = Math.atan2(W.nx, W.nz) + Math.PI / 2;
      board(x, y, z, a, 0, hh, .12, i % 3 ? 0 : 1, c, i % 8); still.push([x, Math.min(y, g + 6), z, c.r, c.g, c.b, 17, 3.8, 1]); if (q > .35 && q < .75) { const e = -u * 1.0 - Math.sign(u) * .9; board(W.x + W.nz * e + W.nx * .3, g + 3 + (H - 3) / 2, W.z - W.nx * e + W.nz * .3, a, .07, (H - 3) / 2, .07, 2, COL[(i + 3) % 6], 0); } }
    for (let i = n; i < SN - SKY_N; i++) A.aS.array.fill(0, i * 4, i * 4 + 4); skyline(); sg.instanceCount = SN; for (const k of ['aP', 'aS', 'aC']) A[k].needsUpdate = true; NI.st.boards = n; NI.st.still = still.length;
  }
  /* a string of lamps from a lamp post across the road: closes the street overhead, comes past, stands in the wet road */
  const span = l => { if (l.span !== undefined) return l.span; l.span = null; if (l.h > .62) return null; const c0 = cityAt(l.p.x, l.p.z); if (!c0) return null; const a = { d: c0.d, road: c0.road, p: { x: c0.p.x, z: c0.p.z } }; if ( a.d > a.road.w / 2 + 7 || a.road.w > 34 || a.road.ab || a.road.cls === 'ped') return null; const ex = a.p.x + (a.p.x - l.p.x), ez = a.p.z + (a.p.z - l.p.z), out = 1 + 1.2 / Math.max(1, Math.hypot(ex - a.p.x, ez - a.p.z)), onRoad = (x, z) => { const c = cityAt(x, z), f = fillAt(x, z); return c && c.road.cls !== 'ped' && c.d < c.road.w / 2 - .2 || f && f.d < f.r.w / 2 - .2; }; const Ex = a.p.x + (ex - a.p.x) * out, Ez = a.p.z + (ez - a.p.z) * out; if (onRoad(Ex, Ez)) return null;   // never a mast in a lane
    const dx = a.p.x - l.p.x, dz = a.p.z - l.p.z, d = Math.hypot(dx, dz) || 1, len = d * 2, y = l.p.y + 9.2, q = []; for (let i = 0; i <= 12; i++) { const u = i / 12; q.push(l.p.x + dx / d * len * u, y - Math.sin(u * Math.PI) * 1.3, l.p.z + dz / d * len * u); } return l.span = { q, x: a.p.x, z: a.p.z, y, d, h: Math.atan2(dx, dz), ex: Ex, ez: Ez, c: l.h < .25 ? COL[(l.h * 997 | 0) % 6] : new THREE.Color(1, .60, .26) }; };
  /* the town goes on behind the last house: towers that stand still while I turn and come nearer very slowly (12 %) */
  function skyline() { const A = sg.attributes; let n = SN - SKY_N; for (let i = 0; i < SKY_N; i++) { const q = h1(i * 3.7, 1.3), p = h1(i * 1.9, 7.7), a = (i + q * .8) / SKY_N * Math.PI * 2, d = 430 + 380 * p, w = 13 + 15 * h1(i, 4.4), h = (60 + 170 * q * q) * (.75 + .5 * p) / 2; const x = RO.x * .88 + Math.sin(a) * d, z = RO.z * .88 + Math.cos(a) * d, bx = RO.x + mod(x - RO.x + 900, 1800) - 900, bz = RO.z + mod(z - RO.z + 900, 1800) - 900, far = Math.hypot(bx - RO.x, bz - RO.z), k = far < 300 ? 0 : 1;
      A.aP.array.set([bx, RO.y - 12 + h * k, bz, Math.floor(q * 4) * .4], n * 4); A.aS.array.set([w * k, h * k, w * k, 3], n * 4); A.aC.array.set([(.9 - .6 * clamp((far - 420) / 480, 0, 1)) * clamp((far - 300) / 130, 0, 1), .1, 0, i], n++ * 4); } }
  const spray = []; const sparks = [], calm = !matchMedia('(prefers-reduced-motion:reduce)').matches; let hit0 = 0, sprayA = 0, lastT = 0, ps = 0; for (let i = 0; i < 46; i++) spray.push({ t: 9, k: i * .37 });
  function lamps(dt) {
    gn = pn = 0; const e = camera.position, near = []; const fx = Math.sin(RO.h), fz = Math.cos(RO.h), v = Math.abs(RO.v || 0);
    for (const s of still) { const [x, y, z, r, g, b, R, w, k] = s; splat(x, z, R, R, r * w, g * w, b * w); const d = Math.hypot(x - e.x, z - e.z); if (k === 0) { puff(x, y, z, 2.6, r * .75, g * .75, b * .75); if (d < 85) puff(x, y, z, 5.2, r * .16, g * .16, b * .16, 1, 0, 6.6); } else if (k === 1) puff(x, y, z, R * .36, r * .10, g * .10, b * .10); if (k !== 2 && d < 80) near.push([d - ((x - e.x) * fx + (z - e.z) * fz) * .35, x, y, z, r, g, b, k ? 1.5 : 3.2]); }
    for (const o of spans) for (let i = 0; i < 39; i += 3) puff(o.q[i], o.q[i + 1], o.q[i + 2], .42, o.c.r * 1.1, o.c.g * 1.1, o.c.b * 1.1);
    /* a car: two lamps in front and their light on the road, two behind */
    const car = (x, y, z, h, brk, own) => { const s = Math.sin(h), c = Math.cos(h), d = Math.hypot(x - e.x, z - e.z), come = (e.x - x) * s + (e.z - z) * c > 0; if (Math.abs(x - U.uNiM[0]) > SIZE / 2 || Math.abs(z - U.uNiM[1]) > SIZE / 2) return; const p = own ? 4.2 : 2;
      splat(x + s * 1.6, z + c * 1.6, 5.4, own ? 17 : 11, 1.0 * p, .86 * p, .62 * p, h, 1); splat(x - s * 4.6, z - c * 4.6, 2.8, 2.8, 1.7 * brk, .07, .05);
      for (const q of [-.72, .72]) { const X = x + c * q, Z = z - s * q; if (come && !own) { puff(X + s * 2.2, y + .8, Z + c * 2.2, 1.15, 1.5, 1.25, .85); near.push([d, X + s * 2.2, y + .8, Z + c * 2.2, 1, .85, .6, 1.6]); } if (!come || own) { puff(X - s * 2.35 + (own ? c * q * .05 : 0), y + (own ? 1.06 : .95), Z - c * 2.35 - (own ? s * q * .05 : 0), own ? .42 + .2 * brk : .75, .95 * brk, .06 * brk, .03 * brk); near.push([own ? -99 : d + 6, X - s * 2.35, y + .9, Z - c * 2.35, 1, .05, .03, .7 * brk]); } }
      if (d < 60) puff(x + s * 2.2, y + .75, z + c * 2.2, 2.2, .17, .145, .10, 2, h, 15); };
    const brk = CTL.brk > .05 || v < .4 ? 1.7 : 1; car(RO.x, RO.y, RO.z, RO.h, brk, 1);
    for (const c of HUB.cars || []) if (!(c.dead > 0) && !c.tr && !c.pk && Math.hypot(c.x - RO.x, c.z - RO.z) < 120) car(c.x, c.y || RO.y, c.z, Math.atan2(c.hdx || 0, c.hdz || 1), (c.fcA || 0) > .2 || (c.cv || 0) < .3 ? 2 : 1);
    if (RO.sp && !RO.sp.done) for (const a of RO.sp.ai || []) if (a.g && a.g.visible) { const m = a.g.matrixWorld.elements; car(a.g.position.x, a.g.position.y, a.g.position.z, a.g.rotation.order === 'XYZ' && !a.g.rotation.x ? a.g.rotation.y : Math.atan2(m[8], m[10]), 1); }
    /* spray behind my wheels and behind near cars, lit from the lamps in it */
    sprayA += dt * Math.min(56, Math.max(0, v - 6) * 2.4); while (sprayA > 1) { sprayA--; const o = spray[ps = (ps + 1) % spray.length], q = ps % 2 ? 1 : -1; Object.assign(o, { t: 0, x: RO.x - fx * 2.2 + fz * q, y: RO.y + .3, z: RO.z - fz * 2.2 - fx * q, vx: fx * v * .45 + fz * q * 1.6, vz: fz * v * .45 - fx * q * 1.6, s: Math.min(1, v / 30) }); }
    for (const o of spray) if (o.t < .8) { o.t += dt; const k = o.t / .8; if (k >= 1) continue; o.x += o.vx * dt; o.z += o.vz * dt; o.y += (1.6 - 2.4 * k) * dt; o.vx *= 1 - 2.2 * dt; o.vz *= 1 - 2.2 * dt; const a = .06 * o.s * (1 - k) * Math.min(1, o.t * 9); puff(o.x, o.y, o.z, .7 + 2.0 * k, a * 1.15, a * .75, a * .78, 3, o.k, 1.5); }
    { const h = clamp(hitFx, 0, 1); if (h > hit0 + .15 && calm) for (let i = 0; i < 26; i++) sparks.push({ t: 0, x: RO.x + fx * 2, y: RO.y + .7, z: RO.z + fz * 2, vx: fx * v * .6 + (h1(i, T) - .5) * 15, vy: 2 + 7 * h1(i, T + 1), vz: fz * v * .6 + (h1(i, T + 2) - .5) * 15, l: .35 + .5 * h1(i, 3) }); hit0 = h; if (h > .02) { splat(RO.x + fx * 3, RO.z + fz * 3, 10, 10, 4 * h, 2 * h, .7 * h); puff(RO.x + fx * 2.3, RO.y + .8, RO.z + fz * 2.3, 1.6 + h, 1.4 * h, .7 * h, .25 * h); }
      for (let i = sparks.length - 1; i >= 0; i--) { const o = sparks[i]; if ((o.t += dt) > o.l) { sparks.splice(i, 1); continue; } o.x += o.vx * dt; o.y = Math.max(RO.y + .1, o.y + o.vy * dt); o.z += o.vz * dt; o.vy -= 17 * dt; const k = 1 - o.t / o.l; puff(o.x, o.y, o.z, .13 + .1 * k, 2.6 * k, 1.5 * k * k, .5 * k * k); } }
    near.sort((a, b) => a[0] - b[0]); const n = Math.min(near.length, FILM.q > 1 ? 10 : L16); U.uNiL.fill(0); for (let i = 0; i < n; i++) { const o = near[i], w = o[7] * (n === L16 && o[0] > 0 ? clamp((near[Math.min(n, near.length - 1)][0] - o[0]) / 6 + .02, 0, 1) : 1); U.uNiL.set([o[1], o[2], o[3], near.length > n ? w : o[7]], i * 4); U.uNiC.set([o[4], o[5], o[6], 0], i * 4); }
    gl.instanceCount = gn; gg.instanceCount = pn; for (const k in gl.attributes) if (k !== 'position') gl.attributes[k].needsUpdate = true; for (const k in gg.attributes) if (k !== 'position') gg.attributes[k].needsUpdate = true; NI.st.splats = gn; NI.st.glows = pn;
  }

  /* ---------- the hour: no sun, a low violet sky lit by the town ---------- */
  const lin = (c, r, g, b) => c.setRGB(r, g, b, THREE.LinearSRGBColorSpace), FOG = [.098, .062, .080];
  function sky() { const S = SKYU; S.uHor.value.set(.20, .108, .115); S.uGround.value.set(.05, .035, .05); S.uMid.value.set(.040, .026, .040); S.uTop.value.set(.007, .007, .015); S.uSun.value.set(0, 0, 0); S.uStar.value = S.uMoon.value = S.uBand.value = 0; S.uCloud.value = .8; S.uLit.value = .045; }
  function light() { sky(); lin(moonL.color, .55, .68, 1); moonL.intensity = .26; lin(hemi.color, .50, .55, 1); hemi.intensity = .30; lin(hemi.groundColor, .95, .55, .42); lin(scene.fog.color, ...FOG); scene.fog.density = .0095 * NI.fog; FX.uniforms.uExp.value = 1.55; scene.environmentIntensity = .8; if (PU.uFilm) { PU.uFilm.value[1] = .5 + .62 * NI.wet; PU.uFilm.value[2] = 0; }
    if (LADS) { LADS[1] = 1; LADS[2] = .35; } signs.material.uniforms.uF.value.set(...FOG, scene.fog.density); }
  { const f = scene.onBeforeRender; scene.onBeforeRender = function () { if (f) f.apply(this, arguments); if (U.uNi[0]) light(); }; }
  ENVSC.onBeforeRender = (f => function () { if (f) f.apply(this, arguments); if (riding()) sky(); })(ENVSC.onBeforeRender);
  /* the reflection picture: dark houses with a few lit signs in place of the coloured blocks */
  { let i = 0; ENVSC.traverse(o => { if (!o.isMesh || !o.material.isMeshBasicMaterial) return; if (o.geometry.type === 'CircleGeometry') { o.material.color.setRGB(.02, .017, .022); return; } if (o.geometry.type !== 'PlaneGeometry') return; const k = i++ % 4; k ? o.material.color.setRGB(.022, .018, .03) : (o.scale.set(.10, .8, 1), o.material.color.copy(COL[i % 6]).multiplyScalar(2.2)); }); ENVC.clear(); ENVD = true; }
  const thr = Object.getOwnPropertyDescriptor(bloom, 'threshold'), str = Object.getOwnPropertyDescriptor(bloom, 'strength');
  Object.defineProperty(bloom, 'threshold', { configurable: true, get() { return U.uNi[0] ? .95 : thr.get.call(bloom); }, set() { } }); Object.defineProperty(bloom, 'strength', { configurable: true, get() { return U.uNi[0] ? .34 : str.get.call(bloom); }, set(v) { str.set.call(bloom, v); } });
  /* smear only at the edges and only at speed; deep corners */
  FX.uniforms.uNi = { value: 0 }; { const m = FX.material; m.uniforms.uNi = FX.uniforms.uNi; m.fragmentShader = 'uniform float uNi;\n' + cut(m.fragmentShader, 'float k=(uSpeed*uSpeed*.05+uBoost*.05)*edge;', 'float k=uNi>.5?(uSpeed*uSpeed*.28+uBoost*.05)*smoothstep(.34,.95,r):(uSpeed*uSpeed*.05+uBoost*.05)*edge;'); m.fragmentShader = cut(m.fragmentShader, 'uHit*vec3(.32,0.,.05)', 'uHit*(uNi>.5?vec3(.13,.012,0.):vec3(.32,0.,.05))'); m.needsUpdate = true; }

  { const st = document.createElement('style'); st.textContent = 'body.fnight #map{filter:brightness(.62) saturate(.7)}'; document.head.append(st); }
  let cam0 = null, dust = null; const vel = new THREE.Vector3();
  function night() {
    const on = !!riding(); U.uNi[0] = on ? 1 : 0; FX.uniforms.uNi.value = U.uNi[0]; glow.visible = rain.visible = signs.visible = on; if (on !== NI.on) document.body.classList.toggle('fnight', NI.on = on); TUNE.fxLines = on ? 0 : 1;   /* the game's white speed strokes: here rain and smear tell the speed */ if (on && !dust && (dust = scene.children.find(o => o.name === 'ladder' && !o.geometry.attributes.aKind))) { dust.name = 'ladder-dust'; } if (dust) dust.material.visible = !on; if (!on) { if (LADS) LADS[1] = 0; cam0 = null; return; }
    const t = performance.now(), dt = Math.min(.05, Math.max(0, (t - lastT) / 1000)); lastT = t; const px = SIZE / rt.width; U.uNi[3] = t / 1000 % 600;
    U.uNiM.set([Math.round((RO.x + Math.sin(RO.h) * 62) / px) * px, Math.round((RO.z + Math.cos(RO.h) * 62) / px) * px, SIZE, RO.y]); uM.value.fromArray(U.uNiM);
    if (t - lookT > 250 || t < lookT || Math.hypot(RO.x - lx, RO.z - lz) > 25) { lookT = t; lx = RO.x; lz = RO.z; look(); }
    lamps(dt); const old = renderer.getRenderTarget(), a = renderer.getClearAlpha(), ac = renderer.autoClear; renderer.getClearColor(NI.cc = NI.cc || new THREE.Color()); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.setRenderTarget(rt); renderer.render(gsc, gcam); renderer.setRenderTarget(old); renderer.setClearColor(NI.cc, a); renderer.autoClear = ac;
    if (cam0 && dt > 0) vel.copy(camera.position).sub(cam0).divideScalar(dt).clampLength(0, 60); (cam0 = cam0 || new THREE.Vector3()).copy(camera.position); const R = rain.material.uniforms; R.uT.value = U.uNi[3]; R.uV.value.copy(vel); R.uP.value = .55 * Math.tan(camera.fov / 114.6) / (composer.readBuffer.height || 700) * 2; rg.instanceCount = Math.round(RN * NI.rain * (FILM.q > 2 ? 0 : FILM.q > 1 && !phone ? .5 : 1)); glow.material.uniforms.uT.value = U.uNi[3];
  }
  composer.render = (f => function () { try { night(); } catch (e) { U.uNi[0] = 0; if (!NI.err) console.error('film night', NI.err = e); } return f.apply(this, arguments); })(composer.render);
}
