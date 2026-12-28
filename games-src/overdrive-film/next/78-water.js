/* WATER: river and harbour basin of the city, the river of the circuits and their boat short cuts.
     ?water=0         off: the game's own sheets
     FILM.water.st    { seen, mirror: pictures of the mirror so far, calls, tris: of the last one }
   One material for all of them. The colour comes from the depth, the shape from two sets of waves, the rest from ONE mirror picture at half size.
   No water in the picture: nothing is drawn, no mirror (the card itself counts the points of water it has drawn). */
if (new URLSearchParams(location.search).get('water') !== '0') {
  const WA = FILM.water = { on: true, st: { seen: 0, mirror: 0, calls: 0, tris: 0 } }, NS = 8, NB = 6, LAY = 6, V3n = (x, y, z) => new THREE.Vector3(x, y, z);
  const U = { uWT: { value: 0 }, tWM: { value: null }, mWM: { value: new THREE.Matrix4() }, uWK: { value: 0 }, uWP: { value: new THREE.Vector2(1, 1) }, uWN: { value: 0 }, uWA: { value: new Float32Array(NS * 4) }, uWB: { value: new Float32Array(NS * 4) }, uBN: { value: 0 }, uBX: { value: new Float32Array(NB * 4) }, uBY: { value: new Float32Array(NB * 2) } };
  const bind = sh => Object.assign(sh.uniforms, U);
  const WAVE = 'uniform float uWT;\nfloat wvH(vec2 p,float t){return .38*sin(p.x*.045+t*1.6)+.26*sin(p.y*.09+p.x*.021-t*1.9)+.15*sin((p.x+p.y)*.13+t*2.7);}\n';
  /* light that the moving surface throws together: two nets at different speeds, bright where both have a line */
  const NET = 'float wNet(vec2 p){float a=abs(fmN(p*.55+vec2(uWT*.42,uWT*.17))-.5),b=abs(fmN(p*.71+vec2(-uWT*.31,uWT*.38)+17.)-.5);return pow(clamp(1.-min(a,b)*3.2-max(a,b)*1.1,0.,1.),3.);}\n';
  const own = (m, key, f) => { m.onBeforeCompile = f; m.customProgramCacheKey = () => 'film-water-' + key; return m; };
  const put = (sh, k, a, b) => { const s = sh[k].replace(a, b); if (s === sh[k]) throw Error('water: ' + a + ' has moved'); sh[k] = s; };

  /* ---------- the water ---------- aBank: metres to the bank, height of the waves, 1 = narrow channel */
  const water = own(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0 }), 'sheet', sh => { bind(sh);
    sh.vertexShader = WAVE + 'attribute vec3 aBank;varying vec3 vBk;varying vec3 vWp;\n' + sh.vertexShader;
    put(sh, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;transformed.y+=wvH(vWp.xz,uWT)*aBank.y;vBk=aBank;');
    put(sh, 'fragmentShader', 'void main() {', WAVE + NET + `varying vec3 vBk;varying vec3 vWp;uniform sampler2D tWM;uniform mat4 mWM;uniform float uWK,uWN;uniform vec2 uWP;uniform vec4 uWA[${NS}],uWB[${NS}],uBX[${NB}];uniform vec2 uBY[${NB}];uniform float uBN;
vec2 wSl(vec2 p,float e){float a=fmN(p);return vec2(fmN(p+vec2(e,0.))-a,fmN(p+vec2(0.,e))-a)/e;}
void main() {`);
    put(sh, 'fragmentShader', '#include <color_fragment>', `
  vec2 wp=vWp.xz; float wd=length(vViewPosition),wx=max(length(dFdx(wp)),length(dFdy(wp))),bank=max(vBk.x,0.),e=.6,h0=wvH(wp,uWT);
  /* waves: the long swell, wind waves one way, smaller ones across, ripples close by. Each goes before it can flicker */
  vec2 sl=vec2(wvH(wp+vec2(e,0.),uWT)-h0,wvH(wp+vec2(0.,e),uWT)-h0)/e*vBk.y;
  mat2 r1=mat2(.8,.6,-.6,.8),r2=mat2(.45,-.89,.89,.45); vec2 p1=(r1*wp)*vec2(.16,.42),p2=(r2*wp)*vec2(.3,.72),p3=(r1*wp)*vec2(1.1,1.9);
  float k1=smoothstep(3.2,.5,wx),k2=smoothstep(1.7,.25,wx),k3=smoothstep(.55,.06,wx);
  if(k1>0.)sl+=(wSl(p1+vec2(uWT*.12,uWT*.62),.2)*vec2(.16,.42)*r1)*.62*k1;
  if(k2>0.)sl+=(wSl(p2+vec2(uWT*.1,-uWT*.9),.2)*vec2(.3,.72)*r2)*.34*k2;
  if(k3>0.)sl+=(wSl(p3+vec2(uWT*1.1,uWT*1.5),.2)*vec2(1.1,1.9)*r1)*.2*k3;
  float k4=smoothstep(.2,.03,wx); if(k4>0.)sl+=(wSl((r2*wp)*vec2(3.1,4.6)+vec2(uWT*1.9,-uWT*2.4),.2)*vec2(3.1,4.6)*r2)*.035*k4;
  /* wakes: a V behind each boat, bent as the boat turns, with churned water in the middle */
  float wk=0.,sh=1.;
  for(int i=0;i<${NS};i++){ if(float(i)>=uWN)break; vec4 A=uWA[i],B=uWB[i]; vec2 d=wp-A.xy; if(dot(d,d)>B.w*B.w)continue; vec2 f=vec2(sin(A.z),cos(A.z)); float b=-dot(d,f),l=d.x*f.y-d.y*f.x+.5*B.x*b*b;
    float str=clamp((A.w-1.)/24.,0.,1.),along=smoothstep(-B.y*1.6,0.,b)*smoothstep(B.w,B.w*.25,b),arm=abs(abs(l)-B.y*.8-max(b,0.)*.2),wide=.5+max(b,0.)*.035;
    float V=exp(-arm*arm/(wide*wide)),mid=smoothstep(B.y+max(b,0.)*.05,0.,abs(l))*exp(-max(b,0.)/(10.+A.w));
    float n=fmN(vec2(l*2.6,b*1.2)+float(i)*7.),n2=fmN(vec2(l*7.3,b*5.1)),n3=fmN(vec2(l*17.,b*13.)),nn=n*.38+n2*.36+n3*.26,age=exp(-max(b,0.)/(4.+A.w*1.1));
    /* the hull itself: dark under its edge, a thin torn ring of foam */
    float rr=length(vec2(l/B.y,b/(B.y*1.75))); sh*=mix(.35,1.,smoothstep(.85,1.5,rr)); wk=max(wk,smoothstep(.13,.02,abs(rr-.98-.16*n))*smoothstep(.36,.6,n2+.3*str)*(.4+.45*str));
    wk=max(wk,str*along*(smoothstep(.5,.62,nn+V*.3*age-.1+.06*str)*smoothstep(.12,.5,V)*(.25+.75*age)+smoothstep(.5,.62,nn+mid*.22-.09)*smoothstep(0.,.45,mid)*.6*(.3+.7*age)));
    sl+=(vec2(f.y,-f.x)*sign(l)*.8-f*.35)*V*sin(b*.9-uWT*3.)*str*along*exp(-max(b,0.)/45.)*.34*k2; }
  vec3 wN=normalize(vec3(-sl.x,1.,-sl.y)),wV=normalize(cameraPosition-vWp); float wc=max(dot(wN,wV),0.),wF=.02+.98*pow(1.-wc,5.);
  /* depth: a bed that falls away from the wall. Light is lost on the way down and up: green first, then blue, then dark */
  float dep=.35+min(bank,30.)*.2+smoothstep(14.,60.,bank)*5.; dep=mix(dep,.5+min(bank,2.5)*.35,vBk.z);
  float path=dep*(1.+.7/max(wV.y,.3)); vec3 ab=exp(-path*vec2(.95,.34).xyy*vec3(1.,.82,1.));
  float net=smoothstep(.5,.03,wx)*wNet(wp*1.25+sl*1.5); vec3 bed=mix(vec3(.21,.19,.12),vec3(.42,.37,.24),fmN(wp*.7)*.6+fmN(wp*2.9)*.4)*(.65+net*2.2);
  vec3 deep=mix(vec3(.012,.15,.15),vec3(.006,.07,.125),smoothstep(3.,8.5,dep)); deep*=1.+.7*smoothstep(.3,2.5,wx); deep*=.8+.45*fmN(wp*.018+uWT*.01)+.25*(h0+.3)*vBk.y;
  diffuseColor.rgb=bed*ab+deep*(1.-ab);
  diffuseColor.rgb*=sh;
  float rim=bank; for(int i=0;i<${NB};i++){ if(float(i)>=uBN)break; vec2 d=wp-uBX[i].xy,u=uBY[i],q=abs(vec2(dot(d,u),d.x*u.y-d.y*u.x))-uBX[i].zw; rim=min(rim,max(length(max(q,0.))+min(max(q.x,q.y),0.),0.)); }
  /* foam: a torn line where the water meets the stone, a second one drawn back from it, the wakes */
  float fn=fmN(wp*1.6+vec2(uWT*.35,-uWT*.2)),fl=fmN(wp*4.3-uWT*.3),sw=.5+.5*sin(uWT*1.3+wp.x*.21+wp.y*.17),edge=smoothstep(.75+wx*1.1+sw*.5,.08,rim+fn*.7-.2)*(.55+.45*smoothstep(.25,.6,fl));
  float back=smoothstep(.45,0.,abs(rim-1.7-sw*1.1-fn*.9))*smoothstep(.42,.75,fl*.6+fn*.5)*k2*.7; float foam=clamp(max(max(edge,back),wk),0.,1.)*mix(1.,.8,vBk.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.86)*(.72+.4*fl),foam);`);
    put(sh, 'fragmentShader', '#include <metalnessmap_fragment>', 'float metalnessFactor=0.;');
    put(sh, 'fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(wN,0.)).xyz);roughnessFactor=mix(.1+.12*smoothstep(.1,2.,wx),.8,foam);');
    put(sh, 'fragmentShader', '#include <opaque_fragment>', `
  vec3 up=mix(fogColor,vec3(.16,.36,.72)*dot(fogColor,vec3(.45)),clamp(reflect(-wV,wN).y*1.6,0.,1.)),rf=up;
  if(uWK>0.){ vec4 q=mWM*vec4(vWp.x,uWP.x,vWp.z,1.); vec2 s=q.xy/q.w*.5+.5,o=(viewMatrix*vec4(sl.x,0.,sl.y,0.)).xz*vec2(.075,.17); o.y=-abs(o.y)*.7+o.y*.3; float sm=.004+.012*smoothstep(.2,2.5,wx);
    vec3 m=vec3(0.); for(int i=0;i<4;i++)m+=min(texture2DLodEXT(tWM,clamp(s+o*(.7+.2*float(i))+vec2(0.,(float(i)-1.2)*sm),.002,.998),0.).rgb,vec3(5.)); rf=mix(up,m*.25,uWK); }
  float kf=clamp(wF*1.15,0.,mix(.6,.24,smoothstep(.2,2.2,wx)))*(1.-foam)*mix(1.,.6,vBk.z);
  outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse; outgoingLight=mix(outgoingLight,rf,kf)+min(reflectedLight.directSpecular,vec3(9.))*(1.-foam)*.85;
  #if NUM_DIR_LIGHTS > 0
  { vec3 gn=normalize(vec3(-sl.x*1.6+(fmN(wp*3.7+uWT*1.3)-.5)*.5,1.,-sl.y*1.6+(fmN(wp*3.3-uWT*1.7+5.)-.5)*.5)); float gd=max(dot(reflect(-wV,gn),(vec4(directionalLights[0].direction,0.)*viewMatrix).xyz),0.); outgoingLight+=directionalLights[0].color*pow(gd,260.)*1.6*smoothstep(1.2,.1,wx)*(1.-foam)*sh; }
  #endif
  #include <opaque_fragment>`);
  });

  /* ---------- the quay ---------- uv: metres along, height; aTop 1 = the flat coping */
  const stone = (y0, race = '') => own(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, metalness: 0 }), 'quay' + race, sh => { bind(sh); sh.uniforms.uY = { value: y0 };
    sh.vertexShader = 'attribute vec3 aSt;varying vec3 vSt;varying vec3 vWp;\n' + sh.vertexShader; put(sh, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvSt=aSt;vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    put(sh, 'fragmentShader', 'void main() {', WAVE + NET + 'varying vec3 vSt;varying vec3 vWp;uniform float uY;\nvoid main() {');
    put(sh, 'fragmentShader', '#include <color_fragment>', `
  float px=max(length(vec2(dFdx(vSt.x),dFdx(vSt.y))),length(vec2(dFdy(vSt.x),dFdy(vSt.y)))),top=step(.5,vSt.z); vec2 g=mix(vec2(vSt.x/2.6,vSt.y/.82),vec2(vSt.x/2.6,.5),top); float row=floor(g.y); g.x+=mod(row,2.)*.5; vec2 id=vec2(floor(g.x),row),q=fract(g);
  vec2 ed=min(q,1.-q)*mix(vec2(2.6,.82),vec2(2.6,9.),top); float jo=smoothstep(.11+px*.6,.02,min(ed.x,ed.y))*smoothstep(1.2,.2,px),br=fmH(id+3.);
  vec3 c=mix(vec3(.40,.25,.17),vec3(.56,.43,.30),br); c=mix(c,vec3(.36,.34,.31),step(.82,fmH(id+11.))); c*=.72+.4*fmN(vSt.xy*vec2(.5,.9))+.2*fmN(vSt.xy*4.); c=mix(c,vec3(.60,.55,.46)*(.8+.3*fmN(vWp.xz*1.1)),top);
  c*=1.-.6*jo; float up=vSt.y-uY-wvH(vWp.xz,uWT)*${race || '1.'}, wet=(1.-top)*smoothstep(1.35,.55,up-.5*fmN(vec2(vSt.x*.6,3.))-.25*fmN(vec2(vSt.x*3.,9.))),run=(1.-top)*smoothstep(.62,.8,fmN(vec2(vSt.x*1.7,vSt.y*.12)));
  c*=1.-.35*run; c=mix(c,c*vec3(.2,.27,.2)+vec3(.004,.016,.006),wet); float foamW=(1.-top)*smoothstep(.3,.05,abs(up-.1)+.16*fmN(vec2(vSt.x*2.2,uWT*.8)))*.7; c=mix(c,vec3(.75,.8,.8),foamW);
  float net=(1.-top)*wNet(vec2(vSt.x*.9,vSt.y*1.5))*smoothstep(3.4,.3,up)*smoothstep(.8,.05,px); diffuseColor.rgb=c;`);
    put(sh, 'fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nroughnessFactor=mix(.82,.2,wet*(1.-foamW));');
    put(sh, 'fragmentShader', '#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*fogColor*net*(1.4+wet*3.);\n#include <opaque_fragment>'); });

  /* ---------- thin things ---------- cloth and leaves pass on the light that falls on their back, in their own colour */
  const THIN = k => `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ float bk=max(dot(-normal,directionalLights[0].direction),0.),fw=pow(max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.),3.); reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*mix(vec3(1.),diffuseColor.rgb*2.2,.5)*RECIPROCAL_PI*${k}*(bk*.8+fw*bk+.12); }\n#endif`;
  const cloth = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, metalness: 0, side: THREE.DoubleSide }), 'cloth', sh => { bind(sh); sh.vertexShader = WAVE + 'attribute vec3 aFl;\n' + sh.vertexShader; /* aFl: along the cloth 0..1, side x, side z */
    put(sh, 'vertexShader', '#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat fp=aFl.x*7.-uWT*5.+position.x*.13,fa=aFl.x*.42;objectNormal=normalize(objectNormal+vec3(-aFl.z,0.,aFl.y)*cos(fp)*.75*aFl.x);');
    put(sh, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=vec3(aFl.y,0.,aFl.z)*sin(fp)*fa;transformed.y-=aFl.x*aFl.x*.35;'); put(sh, 'fragmentShader', '#include <lights_fragment_end>', THIN('.6')); });

  /* leaves: the near trees of the city (the game's `asLod` sets), once. Wood is brown and stays dark */
  const leaves = () => { let n = 0; scene.traverse(o => { const m = o.material; if (!o.userData.asLod || !m || !m.isMeshStandardMaterial) return; n++; if (m.userData.waT) return; m.userData.waT = 1; const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (sh, R) { f.call(this, sh, R); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', THIN('.42*smoothstep(.12,.3,max(diffuseColor.g,diffuseColor.r)-diffuseColor.b)')); }; m.customProgramCacheKey = function () { return k.call(this) + '|waT'; }; m.needsUpdate = true; }); return n; };

  /* ---------- floating things ---------- they ride the same waves as the sheet, and dance when a boat goes by */
  const afloat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: 0 }), 'afloat', sh => { bind(sh);
    sh.vertexShader = WAVE + `uniform float uWN;uniform vec4 uWA[${NS}];mat3 wTi;vec3 wCe;void wFl(){wCe=instanceMatrix[3].xyz;vec2 p=wCe.xz;float t=uWT,h=wvH(p,t),x=(wvH(p+vec2(1.5,0.),t)-h)/1.5,z=(wvH(p+vec2(0.,1.5),t)-h)/1.5;for(int i=0;i<${NS};i++){if(float(i)>=uWN)break;float d=distance(p,uWA[i].xy);float a=clamp(uWA[i].w/14.,0.,1.)*exp(-d/16.);x+=a*sin(d*.5-t*5.)*.5;z+=a*cos(d*.45-t*4.3)*.5;h+=a*sin(d*.6-t*5.)*.5;}
x+=.05*sin(t*1.7+p.x);z+=.06*sin(t*1.3+p.y);vec3 n=normalize(vec3(-x*2.,1.,-z*2.)),r=normalize(vec3(n.y,-n.x,0.)),f=cross(r,n);wTi=mat3(r,n,f);wCe.y=h;}\n` + sh.vertexShader;
    /* the tilt goes on after the place of the thing: world space, turned back for the library */
    put(sh, 'vertexShader', '#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nwFl();mat3 wIm=mat3(instanceMatrix);objectNormal=transpose(wIm)*(wTi*(wIm*objectNormal));');
    put(sh, 'vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n{vec3 a=wTi*(wIm*transformed);a.y+=wCe.y;transformed=transpose(wIm)*a;}'); });   // things stand upright and unscaled: transpose = inverse

  /* ---------- geometry ---------- */
  const buf = (o, n) => { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.Float32BufferAttribute(o[k], n && n[k] || 3)); return g; };
  function sheet(rows, y, amp, narrow) { /* rows: { x, z, sx, sz (unit vector across), hw } */
    const D = narrow ? [-1, -.9, -.5, 0, .5, .9, 1] : null, pos = [], bk = [], nor = [], ix = []; let K = 0;
    for (const r of rows) { const L = D ? D.map(k => k * r.hw) : [-r.hw - .4, -r.hw + 3, -r.hw + 12, -r.hw * .62, -r.hw * .3, 0, r.hw * .3, r.hw * .62, r.hw - 12, r.hw - 3, r.hw + .4]; K = L.length; for (const d of L) { pos.push(r.x + r.sx * d, y + (r.y || 0), r.z + r.sz * d); bk.push(r.hw - Math.abs(d), amp, narrow ? 1 : 0); nor.push(0, 1, 0); } }
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + K; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const [a, b, c] = ix, e = (i, j, q) => pos[j * 3 + q] - pos[i * 3 + q]; if (e(a, b, 2) * e(a, c, 0) - e(a, b, 0) * e(a, c, 2) < 0) for (let t = 0; t < ix.length; t += 3) { const q = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = q; }
    const g = buf({ position: pos, normal: nor, aBank: bk }); g.setIndex(ix); return g; }
  function wall(P, top, foot, wide) { /* P: [x, z, outward x, outward z, metres along, ground], null = a gap */
    const o = { position: [], normal: [], aSt: [] }, quad = (a, b, c, d, n, s) => { const cx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), cy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), cz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), I = cx * n[0] + cy * n[1] + cz * n[2] < 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2], Q = [a, b, c, d]; for (const i of I) { o.position.push(...Q[i]); o.normal.push(...n); o.aSt.push(...s[i]); } };
    for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (!a || !b) continue; const f = (p, w, y) => [p[0] + p[2] * w, y + (p[5] || 0), p[1] + p[3] * w], n = [-a[2], 0, -a[3]];
      quad(f(a, 0, foot), f(b, 0, foot), f(a, 0, top - .45), f(b, 0, top - .45), n, [[a[4], foot, 0], [b[4], foot, 0], [a[4], top - .45, 0], [b[4], top - .45, 0]]);
      quad(f(a, -.28, top - .45), f(b, -.28, top - .45), f(a, -.28, top), f(b, -.28, top), n, [[a[4], 0, 1], [b[4], 0, 1], [a[4], 0, 1], [b[4], 0, 1]]);
      quad(f(a, -.28, top - .45), f(b, -.28, top - .45), f(a, 0, top - .45), f(b, 0, top - .45), [0, -1, 0], [[a[4], top - .45, 0], [b[4], top - .45, 0], [a[4], top - .45, 0], [b[4], top - .45, 0]]);
      quad(f(a, -.28, top), f(b, -.28, top), f(a, wide, top), f(b, wide, top), [0, 1, 0], [[a[4], 0, 1], [b[4], 0, 1], [a[4], 1, 1], [b[4], 1, 1]]);
      quad(f(a, wide, top), f(b, wide, top), f(a, wide, top - .9), f(b, wide, top - .9), [a[2], 0, a[3]], [[a[4], 0, 1], [b[4], 0, 1], [a[4], 0, 1], [b[4], 0, 1]]); }
    return o.position.length ? buf(o) : null; }
  const add = (grp, g, m, o = {}) => { const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.userData.keep = q.userData.wa = 1; Object.assign(q, o); grp.add(q); return q; };

  /* ---------- is there water in the picture? ---------- the card counts the points of each sheet; the answer is one or two pictures old */
  const gl = renderer.getContext(); let frame = 0, sheets = [], land = null;
  function watch(m, y) { m.renderOrder = 2; /* after the houses: what they hide costs nothing */ const w = { m, y, q: gl.createQuery(), wait: false, open: false, on: 0, at: -9 }; sheets.push(w);
    m.onBeforeRender = (R, s, c) => { if (c !== camera) return; if (frame - w.at > 2) { w.on = 1; w.new = 3; } w.at = frame; if (w.wait && gl.getQueryParameter(w.q, gl.QUERY_RESULT_AVAILABLE)) { w.wait = false; const v = gl.getQueryParameter(w.q, gl.QUERY_RESULT); w.new = Math.max(0, (w.new || 0) - 1); if (v || !w.new) w.on = v; } if (!w.wait) { gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, w.q); w.open = true; } };
    m.onAfterRender = () => { if (w.open) { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); w.open = false; w.wait = true; } }; return m; }

  /* ---------- the city ---------- */
  const RY = -7.25, LOW = .55;   // height of the river of the circuits; how far the short cuts lie below the road
  waterBuild = function (grp) { HUB.water = []; HUB.waterU = { value: 0 }; sheets = []; land = grp; const N = 40;
    for (const S of WATERS) { const P = S.pts, n = P.length; for (let i0 = 0; i0 < n - 1;) { const c = P[i0], city = Math.abs(c.x) < HX1 + 600 && c.z > HZS - 500 && c.z < HZN, i1 = Math.min(n - 1, i0 + (city ? N : 150)), rows = []; for (let i = i0; i < i1; i += city ? 1 : 4) rows.push(P[i]); rows.push(P[i1]); i0 = i1;
      HUB.water.push(watch(add(grp, sheet(rows.map(p => ({ x: p.x, z: p.z, sx: p.tz, sz: -p.tx, hw: p.hw })), HWY - .1, 1), water), HWY - .1)); } }
    furnish(grp); };
  /* the lawn ran down to the river as a green ramp, up to 3 m in front of the wall (its grid is 25 m wide and ended 30 m deep): now it drops straight behind the stone */
  gndVert = (f => function () { const v = f.apply(this, arguments); if (v[3]) v[1] = HWY - 500; return v; })(gndVert);
  const STONE = stone(HWY - .1), STONER = stone(RY, '.4'), STONEL = stone(-LOW, '0.');
  quayBuild = function () { const grp = land; /* in place of the game's plain wall */
    for (const S of WATERS) { const P = S.pts, n = P.length; for (const sd of [-1, 1]) for (let i0 = 0; i0 < n - 1; i0 += 80) { const L = []; for (let i = i0; i <= Math.min(n - 1, i0 + 80); i++) { const p = P[i]; if (S.id === 'main' && SLIPS.some(s => s.sd === sd && Math.abs(i - s.i) <= 1.5)) { L.push(null); continue; } L.push([p.x + p.tz * sd * (p.hw - .3), p.z - p.tx * sd * (p.hw - .3), p.tz * sd, -p.tx * sd, p.s]); }
      const g = wall(L, .5, HWY - 1.6, 1.9); if (g) add(grp, g, STONE); }
      if (S.basin) for (const [p, q] of [[P[0], -1], [P[n - 1], 1]]) { const L = []; for (let d = -p.hw - 1.5; d <= p.hw + 1.5; d += (2 * p.hw + 3) / 12) L.push([p.x + p.tz * d, p.z - p.tx * d, p.tx * q, p.tz * q, d + 200]); add(grp, wall(L, .5, HWY - 1.6, 1.9), STONE); } } };

  /* bollards and tyres on the wall, flags on the coping, small boats and buoys on the water */
  let BOX = [];   // what stands in the water: x, z, half length, half width, direction of the length
  function boxes() { BOX = SLIPS.map(s => [s.x + s.ix * 14.6, s.z + s.iz * 14.6, 14.6, 10.2, s.ix, s.iz]); for (const b of BRIDGES) for (const f of b.look === 'stone' ? [-.62, -.3, .3, .62] : b.look === 'lift' ? [] : [-.55, .55]) { const [x, z] = deckPt(b, b.hw * f); BOX.push([x, z, b.look === 'stone' ? 3.5 : 2.5, b.w * .3, b.ux, b.uz]); } }
  /* the big thing in the harbour basin stood on the bare water: a stone pontoon under it */
  function pontoon() { for (const b of HUB.bld || []) { if (!(b.hw > 5) || b.y0 != null || !inRiver(b.x, b.z, 4)) continue; const u = [Math.cos(b.ry || 0), -Math.sin(b.ry || 0)], v = [-u[1], u[0]], A = b.hw + 2, B = b.hd + 2, c = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => [b.x + u[0] * A * p + v[0] * B * q, b.z + u[1] * A * p + v[1] * B * q]), n = [u, [-v[0], -v[1]], [-u[0], -u[1]], v]; BOX.push([b.x, b.z, A, B, ...u]);
      for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]); add(land, wall([[...p, -n[i][0], -n[i][1], 0], [...q, -n[i][0], -n[i][1], l]], HWY + 1.3, HWY - 1.6, Math.min(A, B)), STONE); } } }
  function furnish(grp) { boxes(); const rnd = mul(4711), C = ['#d92b2b', '#f4c71e', '#1f63c4', '#f1efe6', '#2f9a4a', '#e8731c'].map(c => new THREE.Color(c)), B = [], Y = [], q = new THREE.Quaternion(), M = new THREE.Matrix4(), UPY = V3n(0, 1, 0);
    for (const S of WATERS) { const P = S.pts, n = P.length, bridge = p => BRIDGES.some(b => Math.hypot(b.cx - p.x, b.cz - p.z) < b.half + 24 && Math.abs((p.x - b.cx) * b.uz - (p.z - b.cz) * b.ux) < b.w / 2 + 7);
      for (const sd of [-1, 1]) for (let i0 = 0; i0 < n - 1; i0 += 80) { if (Math.abs(P[i0].x) > HX1 + 300 || P[i0].z < HZS - 300) continue; const iron = [], F = { position: [], normal: [], color: [], aFl: [] };
        for (let i = i0 + 2; i < Math.min(n - 1, i0 + 80); i++) { const p = P[i]; if (bridge(p) && S.id === 'main' || S.id === 'main' && SLIPS.some(s => s.sd === sd && Math.abs(i - s.i) < 5)) continue; const ox = p.tz * sd, oz = -p.tx * sd, at = w => [p.x + ox * (p.hw + w), p.z + oz * (p.hw + w)];
          if (i % 3 === 0) { const [x, z] = at(.5); iron.push(ccyl(.26, .32, .62, x, .8, z, '#2b3038', 8), ccyl(.42, .42, .16, x, 1.18, z, '#2b3038', 8)); }
          if (i % 2 === 0) { const [x, z] = at(-.22), g = new THREE.TorusGeometry(.62, .24, 6, 12); g.rotateY(Math.atan2(ox, oz)); g.translate(x, HWY + 1.5 + rnd() * .3, z); iron.push(colorize(g, new THREE.Color('#15161a'))); }
          if (i % 10 === 5) { const [x, z] = at(1.2), c = C[rnd() * C.length | 0], c2 = C[rnd() * C.length | 0]; iron.push(ccyl(.11, .15, 9.4, x, 5.2, z, '#f1efe6', 7), csph(.24, x, 10, z, '#f4c71e'));
            const a = .75 + Math.sin(i) * .15, ux = Math.sin(a), uz = Math.cos(a), nx = uz, nz = -ux, NX = 10; for (let k = 0; k < NX; k++) for (let v = 0; v < 3; v++) { const pt = (kk, vv) => { const w = kk / NX; F.position.push(x + ux * (.15 + w * 3.6), 9.7 - vv * .8, z + uz * (.15 + w * 3.6)); F.normal.push(nx, 0, nz); F.aFl.push(w, nx, nz); const cc = v === 1 ? c2 : c; F.color.push(cc.r, cc.g, cc.b); }; pt(k, v); pt(k, v + 1); pt(k + 1, v); pt(k + 1, v); pt(k, v + 1); pt(k + 1, v + 1); } }
          if (i % 13 === 7 && rnd() < .8) { const w = -2.6 - rnd() * .6; B.push([...at(w), Math.atan2(p.tx, p.tz) + (rnd() < .5 ? Math.PI : 0) + (rnd() - .5) * .16, rnd() * C.length | 0]); }
          if (sd > 0 && i % 9 === 4) for (const e of [-1, 1]) Y.push([p.x + p.tz * e * p.hw * .55, p.z - p.tx * e * p.hw * .55, rnd() * 6, e > 0 ? 0 : 4]); }
        if (iron.length) add(grp, mergeG(iron), IRON); if (F.position.length) add(grp, buf(F), cloth); } }
    const lot = (g, L) => { const m = new THREE.InstancedMesh(g, afloat, L.length); L.forEach(([x, z, h, c], i) => { m.setMatrixAt(i, M.compose(V3n(x, HWY - .1, z), q.setFromAxisAngle(UPY, h), V3n(1, 1, 1))); m.setColorAt(i, C[c]); }); m.frustumCulled = false; m.receiveShadow = true; m.userData.keep = m.userData.wa = 1; grp.add(m); return m; };
    if (B.length) lot(mergeG([cbox(1.9, 1, 4.6, 0, .43, 0, '#ffffff'), cbox(1.3, 1.1, 1, 0, .5, 2.7, '#ffffff'), cbox(1.5, .1, 3.8, 0, .95, -.1, '#8a5a34'), cbox(1.9, .16, .5, 0, 1.1, -.9, '#c99a62'), cbox(1.9, .16, .5, 0, 1.1, .7, '#c99a62'), cbox(1.2, .7, .9, 0, 1.35, 1.6, '#f1efe6'), cbox(.5, 1.1, .5, 0, .9, -2.45, '#3a3f48'), cbox(2.05, .2, 4.7, 0, .06, 0, '#26303c'), cbox(2.5, .05, 5.2, 0, .02, 0, '#cfe6e6')]), B);
    if (Y.length) lot(mergeG([ccyl(.85, .95, .8, 0, .2, 0, '#ffffff', 10), ccyl(.45, .7, 1, 0, 1.05, 0, '#ffffff', 10), ccyl(.5, .5, .24, 0, 1.4, 0, '#ffffff', 10), ccyl(.1, .1, .7, 0, 1.9, 0, '#30343c', 6), csph(.22, 0, 2.35, 0, '#fff2b0'), ccyl(1.2, 1.2, .05, 0, .06, 0, '#cfe6e6', 12)]), Y); }
  const IRON = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 });

  /* ---------- the circuits ---------- one sheet instead of three on top of each other (mirror, plain and tint lay 2 to 12 cm apart: flicker) */
  buildGround = (f => function () { const n0 = ROOT.children.length; f.apply(this, arguments); if (!waterPlain || TRK.city) return; const old = waterPlain, x0 = -3400 * S, x1 = 2700 * S, z = (RIVER[0] + RIVER[1]) / 2, hw = (RIVER[1] - RIVER[0]) / 2;
    for (const o of ROOT.children.slice(n0)) if (o === waterRefl || o === old || o.geometry === old.geometry) { ROOT.remove(o); if (o.dispose) o.dispose(); } waterRefl = null; sheets = []; const rows = []; for (let x = x0; x <= x1 + 1; x += 24) rows.push({ x, z, sx: 0, sz: 1, hw: hw + .4 });
    for (let i = 0; i < rows.length - 1; i += 14) waterPlain = watch(add(ROOT, sheet(rows.slice(i, i + 15), RY, .4), water), RY);
    for (const sd of [-1, 1]) { const L = []; for (let x = x0; x <= x1 + 1; x += 12) L.push([x, z + sd * hw, 0, sd, x]); add(ROOT, wall(L, .3, -9, 2.9), STONER); }
    /* the course runs between its own walls: a wet stone foot along them, with the foam */
    const G = mkF(); for (const sd of [-1, 1]) { let L = []; const end = () => { const g = L.length > 1 && wall(L, RY + 1.5, RY - 1.6, 1.4); if (g) add(ROOT, g, STONER); L = []; }; for (let s = 0; s < TF.L; s += 4) { if (!isWater(TF, s) || inJump(s)) { if (L.length) end(); continue; } frameAt(TF, s, G); if (G.p.y > RY + 3) { end(); continue; } const o = Math.hypot(G.r.x, G.r.z) || 1; L.push([G.p.x + G.r.x * sd * (HALF - .35), G.p.z + G.r.z * sd * (HALF - .35), G.r.x / o * sd, G.r.z / o * sd, s]); } end(); } })(buildGround);
  const inJump = s => !!jumpAt(TF, s);
  /* boat short cuts lay in the plane of the road, painted blue: now a channel with stone sides, the water below the kerb */
  R15_mesh = (f => function () { const n0 = ROOT.children.length; f.apply(this, arguments); for (const o of ROOT.children.slice(n0)) { if (!o.isMesh || !o.material.map || !o.material.emissive || o.material.emissive.getHex() !== 0x0a3a70) continue;
    const p = o.geometry.attributes.position, rows = [], L = [[], []]; let s = 0; for (let i = 0; i < p.count; i += 2) { const a = V3n().fromBufferAttribute(p, i), b = V3n().fromBufferAttribute(p, i + 1), w = a.distanceTo(b); if (i) s += Math.hypot(a.x - rows[rows.length - 1].ax, a.z - rows[rows.length - 1].az); const d = b.clone().sub(a).normalize(); if (w < 1) d.set(1, 0, 0);
      rows.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y: (a.y + b.y) / 2, sx: d.x, sz: d.z, hw: Math.max(w / 2, .01), ax: a.x, az: a.z }); }
    o.geometry.dispose(); o.geometry = sheet(rows, -LOW, 0, 1); o.material = water; watch(o, null);
    for (const sd of [-1, 1]) { let m = 0; const L = rows.map((r, i) => { if (i) m += Math.hypot(r.x - rows[i - 1].x, r.z - rows[i - 1].z); return r.hw < .6 ? null : [r.x + r.sx * sd * (r.hw - .3), r.z + r.sz * sd * (r.hw - .3), r.sx * sd, r.sz * sd, m, r.y]; }), g = wall(L, .06, -1.6, .5); if (g) add(ROOT, g, STONEL); } } })(R15_mesh);
  /* who takes the short cut sits in the water, not on the road above it */
  posShip = (f => function (s) { const r = f.apply(this, arguments); if (s && s.mesh) { s.waD = (s.waD || 0) + ((s.r15w && !s.air ? LOW : 0) - (s.waD || 0)) * .2; if (s.waD > .01) s.mesh.position.y -= s.waD; } return r; })(posShip);

  /* ---------- the mirror ---------- the scene once more from below, half size, only big things and what floats, every second picture */
  const cam = new THREE.PerspectiveCamera(), RT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType }), PL = new THREE.Plane(), Q4 = new THREE.Vector4(), C4 = new THREE.Vector4(), SPH = new THREE.Sphere(), PX = new THREE.Vector2(), F3 = V3n(), P3 = V3n(); cam.layers.set(LAY); let marked = -1e9;
  const flat = g => { if (g.userData.waF === undefined) { const N = g.attributes.normal; if (!N || !N.array) return g.userData.gfxUp || false; let up = 0, k = 0; for (let i = 0; i < N.count; i += Math.max(1, N.count / 300 | 0)) { k++; if (N.getY(i) > .9) up++; } g.userData.waF = up / k > .7; } return g.userData.waF; };
  function mark() { scene.traverse(o => { if (o.isLight) { o.layers.enable(LAY); return; } if (!o.isMesh || o.material === water || o.isSprite) return; const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return; if (o.userData.waM === undefined) { const m = [].concat(o.material)[0]; if (!g.boundingSphere) g.computeBoundingSphere(); let r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); const tri = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); o.userData.waM = (r > 5 || o.material === afloat || o.isInstancedMesh && r > 3.4) && tri < 40000 && !flat(g) && !(m.transparent && m.depthWrite === false && r < 400); } if (o.userData.waM) o.layers.enable(LAY); });
    if (pl && pl.mesh) pl.mesh.traverse(o => o.layers.enable(LAY)); if (typeof LV !== 'undefined' && LV.boats) LV.boats.m.layers.enable(LAY); }
  function mirror(y) { const R = renderer, now = T; if (Math.abs(now - marked) > 3) { marked = now; mark(); }
    R.getDrawingBufferSize(PX); const k = FILM.q >= 2 ? .34 : .5, w = Math.max(2, PX.x * k | 0), h = Math.max(2, PX.y * k | 0); if (RT.width !== w || RT.height !== h) RT.setSize(w, h);
    camera.updateMatrixWorld(); P3.setFromMatrixPosition(camera.matrixWorld); if (P3.y < y + .05) return false; F3.set(0, 0, -1).transformDirection(camera.matrixWorld); const up = V3n(0, 1, 0).transformDirection(camera.matrixWorld);
    cam.position.set(P3.x, 2 * y - P3.y, P3.z); cam.up.set(-up.x, up.y, -up.z); cam.lookAt(P3.x + F3.x, 2 * y - P3.y - F3.y, P3.z + F3.z); cam.near = camera.near; cam.far = Math.min(camera.far, 460); cam.updateMatrixWorld(); cam.fov = camera.fov; cam.aspect = camera.aspect; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = camera.projectionMatrix.elements[8]; cam.projectionMatrix.elements[9] = camera.projectionMatrix.elements[9];
    U.mWM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    PL.setFromNormalAndCoplanarPoint(V3n(0, 1, 0), V3n(0, y + .05, 0)).applyMatrix4(cam.matrixWorldInverse); C4.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant); const e = cam.projectionMatrix.elements; Q4.set((Math.sign(C4.x) + e[8]) / e[0], (Math.sign(C4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); C4.multiplyScalar(2 / C4.dot(Q4)); e[2] = C4.x; e[6] = C4.y; e[10] = C4.z + 1; e[14] = C4.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const old = R.getRenderTarget(), sm = R.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate, ac = R.autoClear, i = R.info, a = i.render.calls, b = i.render.triangles, ar = i.autoReset; sm.autoUpdate = false; sm.needsUpdate = false; i.autoReset = false; R.autoClear = true; R.setRenderTarget(RT);
    try { R.render(scene, cam); } finally { WA.st.calls = i.render.calls - a; WA.st.tris = i.render.triangles - b; i.autoReset = ar; R.setRenderTarget(old); sm.autoUpdate = au; sm.needsUpdate = nu; R.autoClear = ac; } U.tWM.value = RT.texture; U.uWP.value.x = y; WA.st.mirror++; return true; }

  /* ---------- each picture ---------- */
  const wakes = () => { const A = U.uWA.value, B = U.uWB.value; let n = 0; const put = (x, z, h, v, k, w) => { if (n >= NS) return; const i = n++ * 4; A[i] = x; A[i + 1] = z; A[i + 2] = h; A[i + 3] = v; B[i] = k; B[i + 1] = w; B[i + 3] = 26 + v * 2.6; };
    if (state === 'roam' && RO.on) { if (pl && pl.boatMode && !pl.air) { WA.k = (WA.k || 0) * .9 + .1 * clamp((RO.yr || 0) / Math.max(6, Math.abs(RO.v)), -.03, .03); put(RO.x, RO.z, RO.h, Math.abs(RO.v), WA.k, 1.6); }
      if (typeof LV !== 'undefined' && LV.boats) for (const b of LV.boats.bt) if (Math.hypot(b.x - RO.x, b.z - RO.z) < 420) put(b.x, b.z, b.h, b.v * 1.5, 0, 2); }
    else if (TD) for (const s of [pl, ...ships.filter(q => q !== pl)]) { if (!s || !s.boatMode || s.air || s.dead > 0 || !s.mesh) continue; const p = s.mesh.position, o = s.waP || (s.waP = [p.x, p.z, 0]), dx = p.x - o[0], dz = p.z - o[1], l = Math.hypot(dx, dz); if (l > .05) { if (l < 12) o[2] = Math.atan2(dx, dz); o[0] = p.x; o[1] = p.z; } put(p.x, p.z, o[2], s.v, 0, 1.6); }
    U.uWN.value = n;
    if (frame % 8 === 1 || boxT !== land) { boxT = land; const X = U.uBX.value, Y = U.uBY.value, L = state === 'roam' ? BOX.map(b => [Math.hypot(b[0] - camera.position.x, b[1] - camera.position.z), b]).filter(q => q[0] < 330).sort((a, b) => a[0] - b[0]).slice(0, NB) : []; L.forEach(([, b], i) => { X.set(b.slice(0, 4), i * 4); Y.set(b.slice(4), i * 2); }); U.uBN.value = L.length; } };
  let boxT = null;
  composer.render = (f => function () { frame++; U.uWT.value = T; let y = null, seen = 0; if (WA.on) for (const w of sheets) if (w.on && frame - w.at < 3) { seen++; if (w.y !== null && (SPH.copy(w.m.geometry.boundingSphere).applyMatrix4(w.m.matrixWorld), SPH.distanceToPoint(camera.position) < 380)) y = w.y; }   // a glimpse at the end of a street needs no mirror
    if (land && frame % 90 === 0 && WA.trees !== land && leaves()) { WA.trees = land; pontoon(); }
    WA.st.seen = seen; if (seen) wakes(); const split = typeof SP_S !== 'undefined' && SP_S.on;
    if (y !== null && !split && FILM.q < 3) { if (frame & 1 || !U.uWK.value) { if (mirror(y)) U.uWK.value = Math.min(1, U.uWK.value + .34); } } else if (split || FILM.q >= 3 || !seen) U.uWK.value = 0;
    /* low over the water the camera cut the nearest water away (it sees nothing nearer than 2.5 m) */
    const nr = camera.near, low = seen && y !== null && camera.position.y - y < 3.6 && nr > .8; if (low) { camera.near = .8; camera.updateProjectionMatrix(); }
    try { return f.apply(this, arguments); } finally { if (low) { camera.near = nr; camera.updateProjectionMatrix(); } } })(composer.render);

  /* spray: a wall of it when one falls in, fans from the bow at speed, more on the outside of a bend */
  const COL = new THREE.Color(.5, .62, .66); let was = false, tS = 0;
  /* the drops were soft balls of 3 m, cut off straight where they touched the surface: a quarter as big, and tested as if 2.5 m nearer */
  const drops = () => { const m = WATER.pts.material; if (m.userData.wa) return; m.userData.wa = 1; m.size = .8; m.onBeforeCompile = sh => put(sh, 'vertexShader', '#include <project_vertex>', '#include <project_vertex>\n{vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.-min(2.5/max(3.,-mvPosition.z),.8)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}'); m.customProgramCacheKey = () => 'film-water-drops'; m.needsUpdate = true; };
  /* the game's old foam: 90 flat white discs at a fixed height, a grey sheet over the wake wherever a wave dips under them */
  ART4_foam = (f => function () { const m = f.apply(this, arguments); m.material.visible = false; return m; })(ART4_foam);
  waterFx = (f => function (dt) { if (WATER) drops(); f.apply(this, arguments); const s = pl; if (!s || !RO.on) return; const boat = s.boatMode && !s.air, v = Math.abs(RO.v), fx = Math.sin(RO.h), fz = Math.cos(RO.h);
    if (boat && !was && v > 4) for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, r = 2 + Math.random(); emit(WATER, V3n(RO.x + Math.sin(a) * r, HWY + .3, RO.z + Math.cos(a) * r), V3n(Math.sin(a) * (4 + Math.random() * 5) + fx * v * .35, 6 + Math.random() * 8 + v * .12, Math.cos(a) * (4 + Math.random() * 5) + fz * v * .35), .7 + Math.random() * .6, COL); }
    was = boat; if (!boat || v < 8) return; tS += dt * Math.min(60, v * 2); const h = HWY + waveH(RO.x, RO.z, T) + .15; while (tS > 1) { tS -= 1; const sd = Math.random() < .5 - clamp((RO.yr || 0) * .3, -.35, .35) ? -1 : 1; emit(WATER, V3n(RO.x + fx * 2.4 + fz * sd * 1.3, h, RO.z + fz * 2.4 - fx * sd * 1.3), V3n(fz * sd * (3 + v * .16) * (.6 + Math.random() * .6) + fx * v * .45, 2 + Math.random() * (2 + v * .1), -fx * sd * (3 + v * .16) * (.6 + Math.random() * .6) + fz * v * .45), .45 + Math.random() * .4, COL); } })(waterFx);
}
