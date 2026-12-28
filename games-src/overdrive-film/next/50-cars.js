/* CARS: every car, traffic car and boat of the game in real plastic. The owner's shapes stay: only surfaces, lamps and the way the body rides on its wheels change.
   All vehicles wear the game's few shared materials, so one shader patch reaches them all. Each vertex learns which brick it belongs to (fP place in the brick, fH half size):
   seams, bevels, tint, dents and loose bricks follow the true bricks. Speeds, grip and hit boxes are never touched. */
const FC = FILM.cars = { off: /[?&]cars=0/.test(location.search) /* phones too: the owner's missing car of 28 Dec was a brick file that came too late (97-carload.js), not these surfaces; 99-carcheck.js still looks after them */, hits: [], ships: new Set(), mats: new Set(), t: 0, geo: new WeakSet(), stat: { tris: 0, ms: 0 } };
FC.lite = () => (FILM.q != null ? FILM.q >= 2 : SET.q === 'low' || lowGfx || !!LOWMEM);
/* ---------- the plastic ---------- */
FC.vp = `
attribute vec4 fP; attribute vec4 fH;
#ifdef USE_INSTANCING
attribute vec4 fI; /* brake lamp | tint | way driven, m | nose down +, up - */
#endif
uniform vec4 uFC; /* 1 = the player's car, damage, brake, time */ uniform vec4 uFHit[3]; uniform float uFK; /* 0 body 1 wheels of traffic 2 glass of traffic 3 clear glass 4 lamps */
varying vec3 vFP,vFO,vFN,vFR; flat varying vec4 vFH; flat varying mat3 vFM; flat varying vec4 vFC; flat varying float vFK;
float fcR(float a){return fract(sin(a*91.7+3.1)*4375.85);}
vec3 fcTurn(vec3 v,vec3 k,float a){return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a));}
void fcPose(inout vec3 p,inout vec3 n){ vFP=vFO=vFN=vFR=vec3(0.); vFH=vFC=vec4(0.); if(abs(fH.w)<8.)return; /* not a vehicle: street things share the material */
  float S=abs(fH.w)/512.; vec3 q=fP.xyz/512.; vFP=q/max(S,1e-4); vFH=vec4(fH.xyz/512./max(S,1e-4),fH.w<0.?-S:S); vFO=p/max(S,1e-4); vFN=n;
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
  vFR=color.rgb; /* the brick's own colour, before the paint of this car: it tells rubber, chrome and lamps */
#else
  vFR=vec3(.5);
#endif
  vFC=vec4(uFC.xyz,fcR(fP.w)); 
#ifdef USE_INSTANCING
  vFC=vec4(0.,0.,max(fI.x,0.),fcR(fP.w)+floor(fI.y*97.));
  if(uFK==1.){ float a=fI.z/max(fH.y/512.,.05); p-=q; q=fcTurn(q,vec3(1.,0.,0.),a); p+=q; n=fcTurn(n,vec3(1.,0.,0.),a); }
  else p.y-=clamp(fI.w,-1.,1.)*.022*p.z;
#else
  if(uFC.y>.02&&fP.w>0.){ vec3 c=p-q; float sd=fcR(fP.w+7.),lo=smoothstep(1.-uFC.y*.7,1.,sd); vec3 k=normalize(vec3(fcR(fP.w+1.),fcR(fP.w+2.),fcR(fP.w+3.))-.5); float dent=0.; vec3 sh=vec3(0.);
    for(int i=0;i<3;i++){ vec3 d=c-vec3(uFHit[i].x,c.y*.7,uFHit[i].y); float g=exp(-dot(d,d)*.45)*uFHit[i].z; dent+=g; sh+=vec3(-uFHit[i].x,0.,-uFHit[i].y)*.17*g; }
    float a=(lo*.30+dent*.55*(sd-.3))+lo*.03*sin(uFC.w*31.+fP.w); q=fcTurn(q,k,a); n=fcTurn(n,k,a); p=c+q+sh*(.4+.6*sd)+k*lo*.07; }
#endif
}
vec3 fcp;
`;
FC.fp = `
varying vec3 vFP,vFO,vFN,vFR; flat varying vec4 vFH; flat varying mat3 vFM; flat varying vec4 vFC; flat varying float vFK; uniform vec4 uFC; uniform float uFK;
float fch(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y);}
float fcn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(fch(i),fch(i+vec2(1,0)),f.x),mix(fch(i+vec2(0,1)),fch(i+vec2(1,1)),f.x),f.y);}
/* a lamp is a bowl behind ribbed glass: dark rim, mirror facets, the bulb deeper inside, so it wanders when seen from the side */
float fcLens(vec2 q,vec3 d){ vec2 s=d.xy/max(abs(d.z),.35)*.42; vec2 in1=q+s; float r=length(q),b=length(in1),a=atan(in1.y,in1.x); float bowl=.42+.40*smoothstep(1.1,.2,b)+.20*step(0.,sin(a*14.))*smoothstep(.25,.45,b),bulb=1.5*exp(-b*b*16.),lip=smoothstep(.80,.94,max(r,max(abs(q.x),abs(q.y)))); return (bowl*(.86+.14*sin(q.x*26.))+bulb)*(1.-.75*lip); }
`;
/* what the eye sees through the panes of a traffic car: seats, a driver, a dashboard; three planes and two balls instead of geometry */
FC.room = `
vec3 fcRoom(vec3 o,vec3 d,vec3 h,float seed){ vec3 iv=1./(d+sign(d+1e-5)*1e-4),t3=(sign(d)*h-o)*iv; float t=min(t3.x,min(t3.y,t3.z)); vec3 p=o+d*t; vec3 c=p.y<-h.y*.96?vec3(.018,.02,.024):abs(p.x)>h.x*.96||abs(p.z)>h.z*.96?vec3(.035,.05,.062)*(.35+.65*smoothstep(-h.y,h.y,p.y)):vec3(.012,.013,.015);
  vec3 seat=seed<.4?vec3(.18,.05,.03):seed<.7?vec3(.05,.09,.2):vec3(.17,.12,.07); float ts;
  for(int i=0;i<2;i++){ ts=((i==0?-.05:-.62)*h.z-o.z)*iv.z; vec3 q=o+d*ts; if(ts>0.&&ts<t&&abs(abs(q.x)-h.x*.42)<h.x*.32&&q.y<h.y*.30){t=ts;c=seat*(.55+.45*smoothstep(-h.y,h.y*.3,q.y));} }
  ts=(.72*h.z-o.z)*iv.z; if(ts>0.&&ts<t&&(o+d*ts).y<-h.y*.35){t=ts;c=vec3(.03);}
  for(int i=0;i<2;i++){ if(i==1&&seed<.55)break; vec3 e=vec3((i==0?.42:-.42)*h.x,h.y*.18,h.z*.12)-o; float r=min(h.x*.24,h.y*.5),b=dot(e,d),q=dot(e,e)-b*b; if(q<r*r){ float th=b-sqrt(r*r-q); if(th>0.&&th<t){t=th; vec3 n=(d*th-e)/r; c=(n.y>.35?(seed<.5?vec3(.35,.03,.02):vec3(.03,.05,.2)):vec3(.72,.42,.03))*(.55+.45*n.y);} }
    e.y-=h.y*.75; r=h.x*.34; b=dot(e,d); q=dot(e,e)-b*b; if(q<r*r){ float th=b-sqrt(r*r-q); if(th>0.&&th<t){t=th; c=(i==0?vec3(.04,.16,.4):vec3(.4,.08,.05))*.8;} } }
  return c; }
`;
FC.fm = `
float fcKeep=1.,fcCoat=0.; if(vFH.w!=0.){ float S=abs(vFH.w); vec3 fo=normalize(vFN),an=abs(fo),raw=vFR; float px=max(length(dFdx(vFO)),length(dFdy(vFO))),hi=max(raw.r,max(raw.g,raw.b)),lo=min(raw.r,min(raw.g,raw.b)),near=smoothstep(.16,.03,px);
  float rubber=step(hi,.0145)*step(uFK,1.5),metal=0.; vec3 bn=vec3(0.); vec2 u=an.y>an.x&&an.y>an.z?vFO.xz:an.x>an.z?vFO.zy:vFO.xy; u/=.6;
  { vec3 g=raw; float m=min(min(distance(g,vec3(.584,.617,.672)),distance(g,vec3(.686,.723,.775))),min(min(distance(g,vec3(.397,.434,.479)),distance(g,vec3(.738,.768,.807))),min(distance(g,vec3(.254,.275,.318)),distance(g,vec3(.485,.527,.578))))); metal=step(m,.006); }
  diffuseColor.rgb=fcBase; roughnessFactor=fcRough;   // walls get streaks and faded spots, vehicles stay clean
  bool lamp=hi>1.05&&uFK<1.5;
  if(lamp){ vec3 c=raw/hi; float red=step(c.g*2.,c.r)*step(c.b*2.,c.r); vec2 q=vFP.xy/max(vFH.xy,vec2(.02)); totalEmissiveRadiance+=c*(red>.5?mix(1.1,4.5,vFC.z):.95)*(.35+.75*exp(-dot(q,q)*3.)); diffuseColor.rgb=c*.12; roughnessFactor=.12;
    if(vFH.x>0.){ vec3 ld=normalize(-vViewPosition)*vFM; totalEmissiveRadiance*=fcLens(q,ld); } }
  else if(uFK==2.&&hi>.05&&metal<.5){ /* pane of a traffic car */
#ifndef FC_LITE
    vec3 rd=normalize((-normalize(vViewPosition))*vFM); if(vFH.x>0.){ vec3 rm=fcRoom(clamp(vFP,-vFH.xyz,vFH.xyz)*.999,rd,vFH.xyz,fract(vFC.w)); diffuseColor.rgb=rm*.45; totalEmissiveRadiance+=rm*.16; }
#else
    diffuseColor.rgb*=.35;
#endif
    roughnessFactor=.05; }
  else if(uFK==3.){ float f=1.-abs(dot(normalize(vViewPosition),normal)); float lens=vFH.x>0.&&max(vFH.x,max(vFH.y,vFH.z))<.68||raw.g<.36*max(raw.r,raw.b)?1.:0.; /* small coloured glass is a lamp or a beacon and keeps its colour */ diffuseColor.a=mix(mix(.26,.80,lens),.92,f*f*f); totalEmissiveRadiance+=raw*.22*lens; roughnessFactor=.05; }
  else {
    if(rubber>.5){ float r=length(vFP.yz),w=vFH.x; diffuseColor.rgb=vec3(.014,.015,.017); roughnessFactor=.88; metalnessFactor=0.; fcKeep=.06;
      if(vFH.y>.3&&an.x<.6){ float g=smoothstep(.055,.03,abs(abs(vFP.x)-w*.36))+smoothstep(.055,.03,abs(vFP.x)); float an2=atan(vFP.z,vFP.y)*18./6.2832; g=max(g,smoothstep(.12,.06,abs(fract(an2+step(0.,vFP.x)*.5)-.5))*step(w*.36,abs(vFP.x))); diffuseColor.rgb*=1.-.65*g*near; }
      else if(vFH.y>.3){ float g=smoothstep(.03,.012,abs(r-vFH.y*.9))+smoothstep(.03,.012,abs(r-vFH.y*.74)); bn+=vec3(0.,vFP.yz/max(r,.01))*g*.35*near; roughnessFactor-=.12*g; } }
    else if(metal>.5){ metalnessFactor=1.; roughnessFactor=.20+.16*fcn(u*vec2(1.,14.))*near; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.88,.90),.6); float ry=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).y; diffuseColor.rgb*=mix(.16,1.25,smoothstep(-.12,.10,ry)); }   /* dark ground and bright sky stand in it with a sharp line */
    else { if(roughnessFactor<.5)roughnessFactor=min(roughnessFactor,.22); if(roughnessFactor<.5)fcCoat=1.; diffuseColor.rgb*=.97+.06*fract(vFC.w*7.31+.17)+.10*vFC.x; diffuseColor.rgb*=mix(.74,1.10,smoothstep(.1,2.2,vFO.y)); }   /* light above, deeper below */
    if(vFH.x>0.&&rubber<.5){ /* the true brick: joint, rounded edge, light and shade round a stud */
      vec3 d3=vFH.xyz-abs(vFP); d3+=step(.6,an)*9.; float dm=min(d3.x,min(d3.y,d3.z)); vec3 ax=step(d3,vec3(dm+1e-5))*sign(vFP); float f=smoothstep(.30,.05,px);
      float jo=smoothstep(.014+px*.9,.002,abs(dm))*step(max(vFH.x,max(vFH.y,vFH.z)),20.); diffuseColor.rgb*=1.-(.45+.25*vFC.x)*jo*mix(.4,1.,f); { float be=smoothstep(.10+px,.03,dm)*(1.-jo)*vFC.x*fcCoat*f; float up=dot(ax,vec3(0.,1.,0.)); diffuseColor.rgb=mix(diffuseColor.rgb,up<-.5?diffuseColor.rgb*.45:diffuseColor.rgb*1.35+.05,be*(up>.5?.9:.55)); } /* the own car: a light rim along the upper edges, a dark one below */ roughnessFactor=mix(roughnessFactor,.75,jo*f); fcKeep*=1.-.8*jo*f;
      bn+=ax*smoothstep(.075,.018,dm)*(1.-jo)*.55*f;
      if(vFH.w<0.&&fo.y>.97&&abs(vFP.y-vFH.y)<.03&&f>0.){ vec2 q=(fract((vFP.xz+vFH.xz)/.6)-.5)*.6; float r=length(q); diffuseColor.rgb*=1.-.45*smoothstep(.29,.175,r)*step(.17,r)*f; } }
#if ! defined( FC_LITE ) && ! defined( FC_BASE )
    float fs=smoothstep(.035,.006,px)*(1.-rubber); if(fs>0.){ vec2 su=u+vFC.w*vec2(17.3,9.1); /* hair scratches and a finger mark, only near */
      for(int i=0;i<2;i++){ float t=float(i)*1.37+.35+vFC.w*3.; mat2 m=mat2(cos(t),sin(t),-sin(t),cos(t)); vec2 q=m*su; float g=smoothstep(.86,.93,fcn(vec2(q.x*.9+float(i)*31.,q.y*26.)))*smoothstep(.42,.68,fcn(q*vec2(.7,1.9)+float(i)*9.)); roughnessFactor+=g*.34*fs; fcKeep*=1.-.45*g*fs; diffuseColor.rgb+=g*.035*fs; }
      vec2 c=floor(su/2.6),l=fract(su/2.6)-.5; float k=fch(c+3.7); if(k>.74){ l*=2.6; float d=length(l*vec2(1.,.72)),w=smoothstep(.40,.26,d)*(.55+.45*sin(d*78.+3.*fcn(l*5.))); roughnessFactor+=w*.22*fs; fcKeep*=1.-.35*w*fs; } }
#endif
  }
  if(dot(bn,bn)>0.){ normal=normalize(normal+normalize(vFM*vec3(1.,0.,0.))*bn.x+normalize(vFM*vec3(0.,1.,0.))*bn.y+normalize(vFM*vec3(0.,0.,1.))*bn.z);
#ifdef USE_CLEARCOAT
    clearcoatNormal=normal;
#endif
  }
  if(uFK<.5&&vFC.x>.5&&fcCoat>.5){ /* clear coat of the own car: sky over a skyline of houses stands in it, with bright clouds; both glide past while one drives and turns */
    vec3 V=normalize(vViewPosition),R=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz; vec2 w=cameraPosition.xz*.06; float az=atan(R.x,R.z),F=.05+.95*pow(1.-max(dot(V,normal),0.),5.);
    float line=.10+.07*sin(az*5.+w.x)+.05*sin(az*13.-w.y),sky=smoothstep(line-.015,line+.03,R.y),c=sin(R.x*6.+R.y*5.+w.x*1.4)*sin(R.z*5.-R.y*3.-w.y*1.2); c=smoothstep(.25,.75,c);
    float wall=1.-smoothstep(.3,.8,an.y),road=smoothstep(-.75,-.05,R.y),k=sin(R.x*9.+w.x*2.)*sin(R.y*8.+w.y*2.); vec3 gr=mix(vec3(.05),vec3(.62,.59,.54),road*road)+vec3(1.1)*smoothstep(.35,.8,k)*road; /* an upright panel mirrors the road: dark at its foot, lighter towards the horizon */
    diffuseColor.rgb*=.84*mix(1.,mix(.66,1.10,smoothstep(-1.,1.,vFP.y/max(vFH.y,.05))),wall*step(.001,vFH.x)); totalEmissiveRadiance+=mix(gr*(1.+wall*.6),vec3(.50,.62,.78)+vec3(2.6,2.4,2.1)*c,sky)*(F*.9+.035)*clamp(fcKeep,0.,1.)*(.12+.88*min(uFilm.z,1.)); }
  ${FILM.pass >= 10 ? 'if(uFK<1.5){ float r=1.-abs(dot(normal,normalize(vViewPosition))); r*=r*r*r*(1.-smoothstep(.35,.8,(vec4(normal,0.)*viewMatrix).y)); totalEmissiveRadiance+=vec3(.55,.76,1.)*r*(.40+.20*vFC.x)*(.15+.85*min(uFilm.z,1.)); }   /* sky along the edges: the car stands off from the road */' : ''} }
`;
/* the second skin: rubber and joints have none, clean plastic mirrors a little more */
FC.ft = `
#ifdef USE_CLEARCOAT
material.clearcoat*=clamp(fcKeep,0.,1.); material.clearcoatF0=mix(material.clearcoatF0,vec3(.05),fcCoat); material.clearcoatRoughness=max(material.clearcoatRoughness,mix(.05,.3,1.-clamp(fcKeep,0.,1.)));
#endif
`;
/* the game's sky is so blue that red plastic mirrors purple: the mirror picture keeps its light and loses colour */
FC.fl = `
#if defined( RE_IndirectSpecular )
radiance=mix(vec3(dot(radiance,vec3(.3,.55,.15))),radiance,.35);
#ifdef USE_CLEARCOAT
clearcoatRadiance=mix(vec3(dot(clearcoatRadiance,vec3(.3,.55,.15))),clearcoatRadiance,.35)*mix(1.,.5,smoothstep(.6,.95,(vec4(normal,0.)*viewMatrix).y));   /* flat decks stay red instead of milky */
#endif
#endif
`;
FC.patch = function (m, kind, own) {
  if (!m || FC.U.has(m)) return m; const lamp = kind === 4, U = { uFC: { value: new THREE.Vector4() }, uFHit: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uFK: { value: kind } }; FC.U.set(m, U); FC.kind.set(m, kind);
  const ob = m.onBeforeCompile, pk = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) { if (ob) ob.call(this, sh, r); if (FC.off) return; Object.assign(sh.uniforms, FC.U.get(this) || U); const need = (s, a, b) => { if (!s.includes(a)) console.error('film cars: no ' + a); return s.replace(a, a + b); };
    let v = need(sh.vertexShader, '#include <common>', '\n' + FC.vp);
    if (lamp) { v = need(v, '#include <begin_vertex>', '\nvec3 fcq=vec3(0.,0.,1.); fcp=position; fcPose(fcp,fcq); transformed=fcp; vFM=mat3(1.); vFK=uFK;\n#ifndef USE_INSTANCING\nvFN=position-(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;\n#else\nvFN=vec3(0.,0.,1.);\n#endif\n'); sh.vertexShader = v; let f = need(sh.fragmentShader, '#include <common>', '\n' + FC.fp);
      sh.fragmentShader = need(f, '#include <color_fragment>', `\n{ float hi=max(vColor.r,max(vColor.g,vColor.b)); vec3 c=vColor.rgb/max(hi,.01); float red=step(c.g*2.,c.r)*step(c.b*2.,c.r),wh=step(.5,c.b); vec2 q=vFP.xy/max(vFH.xy,vec2(.02)); float r2=vFH.x>0.?dot(q,q):0.; float ribs=.88+.12*sin(vFP.x*70.); if(hi>1.05&&vFH.w!=0.){ diffuseColor.rgb=c*(red>.5?mix(.62,3.2,vFC.z)*(.40+.85*exp(-r2*2.2)):hi*(.34+.95*exp(-r2*3.2)))*(vFH.x>0.?fcLens(q,vFN):ribs); } }`); return; }
    v = need(v, '#include <beginnormal_vertex>', '\nfcp=position; fcPose(fcp,objectNormal); vFK=uFK;'); v = need(v, '#include <begin_vertex>', `\ntransformed=fcp;
#ifdef USE_INSTANCING
vFM=normalMatrix*mat3(instanceMatrix);
#else
vFM=normalMatrix;
#endif
`); sh.vertexShader = v;
    let f = need(sh.fragmentShader, '#include <common>', '\n' + (FC.isLite ? '#define FC_LITE\n' : '') + (FILM.mat ? '#define FC_BASE\n' : '') + FC.fp + FC.room); f = need(f, '#include <roughnessmap_fragment>', '\nvec3 fcBase=diffuseColor.rgb; float fcRough=roughnessFactor;'); f = need(f, '#include <clearcoat_normal_fragment_maps>', '\n' + FC.fm);
    f = need(f, '#include <lights_fragment_maps>', FC.fl); sh.fragmentShader = need(f, '#include <lights_physical_fragment>', FC.ft); };
  m.customProgramCacheKey = function () { return (pk ? pk.call(this) : '') + '|fcar' + (FC.off ? '0' : lamp ? 'L' : FC.isLite ? '-' : '+'); }; m.needsUpdate = true; FC.mats.add(m); return m; };
FC.U = new WeakMap(); FC.kind = new WeakMap();
/* a copy for one car, so that dents and brake lamps are its own; the program is shared. The player's finish (gloss, matte, metal, chrome, pearl) is copied with it */
FC.own = function (m, kind) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (!FC.U.has(m)) return FC.patch(c, kind, 1);
  FC.U.set(c, { uFC: { value: new THREE.Vector4() }, uFHit: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uFK: { value: kind } }); FC.kind.set(c, kind); FC.mats.add(c); return c; };
FC.isLite = FC.lite();
for (const [m, k] of [[GB_MAT, 0], [CR_GM, 3], [GB_LMAT, 4]]) FC.patch(m, k);
FC.patch(CR_CM, 0);
/* ---------- which vertex belongs to which brick ---------- */
FC.brick = function (g, bid, types, S) {
  if (!g || !g.attributes.position || g.attributes.fP) return; const P = g.attributes.position, n = P.count, B = new Map(), at = v => bid ? bid[Math.floor(v / 3)] : 0; if (g.index) return;
  for (let v = 0; v < n; v++) { const b = at(v); let q = B.get(b); if (!q) B.set(b, q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); const x = P.getX(v), y = P.getY(v), z = P.getZ(v); if (x < q[0]) q[0] = x; if (y < q[1]) q[1] = y; if (z < q[2]) q[2] = z; if (x > q[3]) q[3] = x; if (y > q[4]) q[4] = y; if (z > q[5]) q[5] = z; }
  const fp = new Int16Array(n * 4), fh = new Int16Array(n * 4), k = 512, cl = v => Math.max(-32767, Math.min(32767, Math.round(v))); let st = new Map();
  for (const [b, q] of B) { const t = types && types[b], T = t && GB_PC[String(t).split('@')[0]], stud = !!(T && T.s) && !/^(T|t|C)\d/.test(t); const top = stud ? q[4] - .125 * S : q[4]; st.set(b, [(q[0] + q[3]) / 2, (q[1] + top) / 2, (q[2] + q[5]) / 2, (q[3] - q[0]) / 2, (top - q[1]) / 2, (q[5] - q[2]) / 2, stud ? -1 : 1]); }
  for (let v = 0; v < n; v++) { const b = at(v), c = st.get(b), o = v * 4; fp[o] = cl((P.getX(v) - c[0]) * k); fp[o + 1] = cl((P.getY(v) - c[1]) * k); fp[o + 2] = cl((P.getZ(v) - c[2]) * k); fp[o + 3] = bid ? ((b + 1) * 37) % 9973 : 0; /* 0 = a wheel: never dented */ fh[o] = cl(c[3] * k); fh[o + 1] = cl(c[4] * k); fh[o + 2] = cl(c[5] * k); fh[o + 3] = cl(c[6] * S * k); }
  g.setAttribute('fP', new THREE.BufferAttribute(fp, 4)); g.setAttribute('fH', new THREE.BufferAttribute(fh, 4)); };
/* own cars and rivals: geometry as the garage builds it */
FC.fit = function (o) { const g = o.geometry; if (!g || g.attributes.fP) return; const u = g.userData || {}; if (o.userData.r) FC.brick(g, null, null, 1); else if (u.bid) FC.brick(g, u.bid, u.bt, 1); else if (o.material.transparent && !g.index && g.attributes.position.count < 30000) FC.brick(g, FC.lumps(g), null, 1); else FC.none(g); };
/* the garage builds its cars with the same function: give them their joints too */
GB_attach = (f => function (g) { const r = f.apply(this, arguments); try { for (const o of g && g.userData && g.userData.gbM || []) if (o.isMesh) FC.fit(o); } catch (e) { FC.err(e); } return r; })(GB_attach);
FC.none = g => { const n = g.attributes.position.count, h = new Int16Array(n * 4); for (let i = 3; i < h.length; i += 4) h[i] = 512; g.setAttribute('fP', new THREE.BufferAttribute(new Int16Array(n * 4), 4)); g.setAttribute('fH', new THREE.BufferAttribute(h, 4)); };
/* traffic: the game merges body and lamps and drops the list of bricks; it is noted while it builds, then laid back on */
FC.seen = null;
LD_cull = (f => function (g, B) { const r = f.apply(this, arguments); if (r && g && r !== g && g.userData.bt && !r.userData.bt) r.userData.bt = g.userData.bt; if (FC.seen && r) FC.seen.push(r); return r; })(LD_cull);
FC.city = function (nm, G, seen) { if (!G || !G.body || G.fc) return; G.fc = 1; const bb = new THREE.Box3(), P = G.body.attributes.position, tr = P.count / 3; let S = .4;
  const L = (seen || []).filter(g => g.userData.bid), sum = L.reduce((a, g) => a + g.userData.bid.length, 0); let bid = null, bt = null;
  if (L.length && sum === tr) { bid = new Int32Array(tr); let o = 0; for (const g of L) { bid.set(g.userData.bid, o); o += g.userData.bid.length; } bt = L[0].userData.bt; const a = L[0].boundingBox || (L[0].computeBoundingBox(), L[0].boundingBox), b = bb.setFromBufferAttribute(P); S = (b.max.x - b.min.x) / Math.max(.1, a.max.x - a.min.x); }
  else { bid = FC.lumps(G.body); const w = G.wheels && new THREE.Box3().setFromBufferAttribute(G.wheels.attributes.position); bb.setFromBufferAttribute(P); S = Math.min(.55, (bb.max.x - bb.min.x) / 4.8); }
  FC.brick(G.body, bid, bt, S); if (G.glass) FC.pane(G.glass, S); if (G.wheels) FC.axles(G.wheels, S); };
/* no list: triangles that share corners are one brick */
FC.lumps = function (g) { const P = g.attributes.position, n = P.count, par = new Int32Array(n), H = new Map(); for (let i = 0; i < n; i++) par[i] = i; const find = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 2000) + ',' + Math.round(P.getY(i) * 2000) + ',' + Math.round(P.getZ(i) * 2000), j = H.get(k); if (j === undefined) H.set(k, i); else par[find(i)] = find(j); } for (let i = 0; i < n; i += 3) { const a = find(i); par[find(i + 1)] = a; par[find(i + 2)] = a; }
  const id = new Map(), out = new Int32Array(n / 3); for (let t = 0; t < out.length; t++) { const r = find(t * 3); if (!id.has(r)) id.set(r, id.size); out[t] = id.get(r); } return out; };
FC.pane = function (g, S) { const C = g.attributes.color, P = g.attributes.position, n = P.count, bid = new Int32Array(n / 3); for (let t = 0; t < bid.length; t++) bid[t] = C && Math.max(C.getX(t * 3), C.getY(t * 3), C.getZ(t * 3)) > .05 ? 0 : 1; FC.brick(g, bid, null, S); };
FC.axles = function (g, S) { const P = g.attributes.position, L = FC.lumps(g), n = L.length, box = new Map(); for (let t = 0; t < n; t++) { let q = box.get(L[t]); if (!q) box.set(L[t], q = [1e9, -1e9, 0]); for (let v = 0; v < 3; v++) { const z = P.getZ(t * 3 + v); q[0] = Math.min(q[0], z); q[1] = Math.max(q[1], z); } q[2] = P.getX(t * 3) > 0 ? 1 : 0; }
  let R = 0; for (const q of box.values()) R = Math.max(R, q[1] - q[0]); const ax = []; for (const q of box.values()) if (q[1] - q[0] > R * .6) { const c = (q[0] + q[1]) / 2; if (!ax.some(a => Math.abs(a - c) < R * .3)) ax.push(c); }
  const bid = new Int32Array(n); for (let t = 0; t < n; t++) { const q = box.get(L[t]), c = (q[0] + q[1]) / 2; let b = 0; ax.forEach((a, i) => { if (Math.abs(a - c) < Math.abs(ax[b] - c)) b = i; }); bid[t] = b * 2 + q[2]; } FC.brick(g, bid, null, S); };
CR_cityGeo = (f => function (nm) { if (!nm || CR_CG[nm] !== undefined) return f.apply(this, arguments); const s0 = FC.seen; FC.seen = []; let G; try { G = f.apply(this, arguments); try { FC.city(nm, G, FC.seen); } catch (e) { console.error('film cars', nm, e); } } finally { FC.seen = s0; } return G; })(CR_cityGeo);
/* ---------- traffic: one row of four numbers per car ---------- */
FC.row = function (im, n) { if (im.userData.fcI) return im.userData.fcI; const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); im.userData.fcI = a; for (const q of [im, im.userData.w, im.userData.g]) if (q) { if (!q.geometry.attributes.fP) FC.none(q.geometry); q.geometry.setAttribute('fI', a); } return a; };
FC.traffic = function (dt) { const T = HUB && HUB.cim, C = HUB && HUB.cars; if (!T || !C) return;
  const B = typeof LV !== 'undefined' && LV.boats && LV.boats.m; if (B && FC.boat !== B) { FC.boat = B; const g = B.geometry, n = B.instanceMatrix.count; if (!g.attributes.fP) FC.brick(g, FC.lumps(g), null, 1); FC.row(B, n); B.material = FC.patch(B.material.clone(), 0); }
  for (const im of T) { if (!im) continue; const u = im.userData; if (!u.fcI) FC.row(im, im.instanceMatrix.count); FC.patch(im.material, 0); if (u.w) { if (!u.fcW) { FC.wm = FC.wm || FC.patch(u.w.material.clone(), 1); u.fcW = 1; } if (u.w.material !== FC.wm) u.w.material = FC.wm; } if (u.g) FC.patch(u.g.material, 2); u.fcI.needsUpdate = true; }
  for (const c of C) { const im = T[c.k]; if (!im || !im.userData.fcI) continue; const v = c.dead > 0 ? 0 : c.cv ?? c.v ?? 0, a = im.userData.fcI.array, pc = im.userData.pc, s = pc ? pc.slot[c.j] : c.j; if (c.fcV == null) { c.fcV = v; c.fcA = 0; c.fcS = 0; c.fcD = .06 + .5 * FC.h(c.k * 53 + c.j) ** 2; }
    const acc = dt > 0 ? (c.fcV - v) / dt : 0; c.fcV = v; c.fcA += (clamp(acc / 5, -1, 1) - c.fcA) * Math.min(1, dt * 7); c.fcS = (c.fcS + v * dt) % 5000; if (!(s >= 0)) continue; const o = s * 4; a[o] = v < .3 && !(c.dead > 0) ? Math.max(c.fcA, .55) : c.fcA; a[o + 1] = c.fcD; a[o + 2] = c.fcS; a[o + 3] = c.fcA; } };
FC.h = a => { const s = Math.sin(a * 91.7 + 3.1) * 4375.85; return s - Math.floor(s); };
/* ---------- weight: the game's own lean spring, softer and with a second swing; the wishes are its real accelerations ---------- */
Object.assign(FC, { pK: .0062, pMax: .085, rK: .0054, rMax: .085, w: 8.2, z: .34 });
C26_body = function (o, aL, aY, dt, snap) { const k = o.fcK || (o.fcK = { p: 0, r: 0 }), tp = clamp(aL * FC.pK, -FC.pMax, FC.pMax * .75) + k.p, tr = clamp(aY * FC.rK, -FC.rMax, FC.rMax) + k.r; if (snap || o.c26p == null) { o.c26p = tp; o.c26r = tr; o.c26pv = o.c26rv = 0; return; }
  const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n, w2 = FC.w * FC.w, c = 2 * FC.z * FC.w; for (let i = 0; i < n; i++) { o.c26pv += (w2 * (tp - o.c26p) - c * o.c26pv) * h; o.c26p += o.c26pv * h; o.c26rv += (w2 * (tr - o.c26r) - c * o.c26rv) * h; o.c26r += o.c26rv * h; } o.c26p = clamp(o.c26p, -.115, .09); o.c26r = clamp(o.c26r, -.115, .115); };
/* the body hangs on springs: a kerb throws the wheels up first, the body follows; the wheel that stands higher also tips it */
FC.spring = function (s, k, dt) { const ud = s.mesh.userData, host = ud.m, y = s.mesh.position.y; const W = FC.wheels(ud); if (k.y0 == null || dt <= 0 || Math.abs(y - k.y0) > 2) { k.y0 = y; k.h = 0; k.v = 0; k.vy = 0; return 0; }
  let up = 0, l = 0, r = 0, f = 0, b = 0; for (const w of W) { const d = w.position.y - (w.userData.by ?? w.position.y); up += d / W.length; w.position.x < 0 ? l += d : r += d; w.position.z < 0 ? f += d : b += d; } const wide = 4, long = 5; k.r = clamp((r - l) / 2 / wide, -.05, .05); k.p = clamp((f - b) / 2 / long, -.04, .04);
  const at = y + up * .4, va = k.at == null ? 0 : clamp((at - k.at) / dt, -6, 6); k.at = at; k.y0 = y; const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { k.v += (-150 * k.h - 8 * k.v) * h; k.h += (k.v - (va - k.vy)) * h; } k.vy += (va - k.vy) * Math.min(1, dt * 9); k.h = clamp(k.h, -.09, .11); return k.h; };
FC.wheels = ud => { const L = []; for (const o of ud.gbM || []) if (o.visible && o.userData.r) L.push(o); if (!L.length) for (const k in ud.gbV || {}) if (ud.gbV[k].visible) for (const o of ud.gbV[k].children) if (o.userData.r) L.push(o); return L; };
FC.lift = function (s, dy) { if (!dy) return; const ud = s.mesh.userData; ud.m.traverse(o => { if (o.isMesh && o.userData.gb && !o.userData.r && o.userData.crP0) o.position.y += dy; }); };
FC.ride = function (s, o, dt) { if (!s || !s.mesh || s.air || (s.boatK || 0) > .5) return; const k = o.fcK || (o.fcK = { p: 0, r: 0 }), sc = s.mesh.userData.m.scale.y || 1; FC.lift(s, FC.spring(s, k, Math.min(dt || 0, .1)) / sc); };
C26_lean = (f => function (ud, p, r) { f(ud, p, r); if (pl && pl.mesh && pl.mesh.userData === ud) FC.ride(pl, RO, FC.dt || 0); })(C26_lean);
roamPose = (f => function (s, dt) { FC.dt = dt; return f.apply(this, arguments); })(roamPose);
posShip = (f => function (s, dt, snap) { const r = f.apply(this, arguments); try { if (!snap && state !== 'roam' && s.mesh.userData.crBody && !(s.wreck && s.dead > 0)) FC.ride(s, s, dt); } catch (e) { FC.err(e); } return r; })(posShip);
FC.err = e => { if (!FC.e1) { FC.e1 = 1; console.error('film cars', e); } };
/* ---------- each own car and rival gets its own four materials ---------- */
FC.dress = function (s) { const ud = s.mesh && s.mesh.userData; if (!ud || !ud.m) return; const M = s.fcM || (s.fcM = new Map()), mine = s.fcMine || (s.fcMine = new Set());
  const sw = o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !o.material.vertexColors || o.material.isShaderMaterial) return; const m = o.material; if (!mine.has(m)) { const k = m.isMeshBasicMaterial ? 4 : m.transparent ? 3 : 0; let c = M.get(m); if (!c) { M.set(m, c = FC.own(m, k)); mine.add(c); } o.material = c; } FC.fit(o); };
  for (const o of ud.gbM || []) sw(o); for (const k in ud.gbV || {}) if (ud.gbV[k].visible) ud.gbV[k].traverse(sw); };
FC.set = (s, hero, dmg, brake) => { for (const m of s.fcMine || []) { const u = FC.U.get(m); if (u) { u.uFC.value.set(hero, dmg, brake, FC.t); for (let i = 0; i < 3; i++) if (s.fcHit && s.fcHit[i]) u.uFHit.value[i].copy(s.fcHit[i]); else u.uFHit.value[i].set(0, 0, 0, 0); } } };
/* a hit leaves its mark where the push came from: the change of speed, seen from the car */
FC.mark = function (s, dvx, dvz, h, power) { const c = Math.cos(h), q = Math.sin(h), side = -(dvx * c - dvz * q), ahead = dvx * q + dvz * c, l = Math.hypot(side, ahead) || 1; (s.fcHit = s.fcHit || []).unshift(new THREE.Vector4(-side / l * 2.1, ahead / l * 4.2, clamp(power, .25, 1), 0)); s.fcHit.length = Math.min(3, s.fcHit.length); };
FC.step = function (dt) { FC.t = (FC.t + dt) % 1000; if (state === 'roam' && pl && pl.mesh) { const v = Math.abs(RO.v || 0), boat = (pl.boatK || 0) > .5, vx = Math.sin(RO.vh ?? RO.h) * (RO.v || 0), vz = Math.cos(RO.vh ?? RO.h) * (RO.v || 0), hp = RO.hp ?? 100; FC.dress(pl);
    if (FC.hp != null && hp < FC.hp - 1) FC.mark(pl, vx - FC.vx, vz - FC.vz, RO.h, (FC.hp - hp) / 12); if (hp >= 99.5) pl.fcHit = null; FC.hp = hp; FC.vx = vx; FC.vz = vz;
    FC.set(pl, 1, clamp(1 - hp / 100, 0, 1), CTL.brk > .05 || v < .4 ? 1 : 0); FC.traffic(dt); }
  else if (state === 'race' || state === 'count' || ships.length > 1) { ships.forEach((s, i) => { if (!s.mesh || !s.mesh.visible) return; FC.dress(s); const top = s.stats && s.stats.hull || 100; const d = clamp(1 - (s.hull ?? top) / top, 0, 1); if (s.fcHu != null && s.hull < s.fcHu - 2) FC.mark(s, (FC.h(s.hull) - .5) * 4, -1, 0, .6); s.fcHu = s.hull; if (d < .02) s.fcHit = null; s.fcB = lerp(s.fcB || 0, (s.c26aL || 0) < -6 ? 1 : 0, Math.min(1, dt * 14)); FC.set(s, s === pl ? 1 : 0, d, s === pl && CTL.brk > .05 ? 1 : s.fcB); });
    if (!FC.trm) for (const o of TRM) { FC.trm = 1; for (const k of ['body', 'glass']) { const im = o[k]; if (!im) continue; const S = .42; FC.brick(im.geometry, im.geometry.index ? null : FC.lumps(im.geometry), null, S); FC.row(im, im.instanceMatrix.count); const a = im.userData.fcI; for (let i = 0; i < a.count; i++) a.array[i * 4 + 1] = .08 + .4 * FC.h(i + 5) ** 2; a.needsUpdate = true; } FC.patch(o.body.material, 0); } }
  const l = FC.lite(); if (l !== FC.isLite) { FC.isLite = l; for (const m of FC.mats) m.needsUpdate = true; } };
composer.render = (f => function () { try { const t = performance.now(), dt = Math.min(.1, Math.max(0, (t - (FC.last || t)) / 1000)); FC.last = t; FC.step(dt); FC.stat.ms = FC.stat.ms * .95 + (performance.now() - t) * .05; } catch (e) { FC.err(e); } return f.apply(this, arguments); })(composer.render);
