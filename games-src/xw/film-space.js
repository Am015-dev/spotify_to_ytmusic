// ---------- Film look, SPACE: nebula in three depths, stars, one low warm sun, the plane of light, rocks, wreck, dust. ?look=film turns it on, ?look=today off. ----------
// Only a look: reads G and V3, never writes a rule, a base, an arc or a distance. For the others (film-ships.js, film-act.js):
//   XWF.on                      the film look is running
//   XWF.sun                     {dir: unit Vector3 TOWARDS the sun, color, power}: the only key light (V3.key), with shadows
//   XWF.light(x,z,t)            light of nebula and flashes at a place of the scene (units, not mm; t = V3.t) -> {r,g,b}, about .1 at rest, 1 and more in a flash
//   XWF.flash(x,z,colour,power,t)   a hit, a shot, an explosion lights plate, hulls and rocks for .35 s. power 1 = shot, 3 = explosion. Never over 2.5 full flashes a second
//   XWF.env                     reflections (PMREM texture, already scene.environment); null on Low
//   XWF.ink(colour)             today's dark guide colour -> its bright partner that reads on the dark plate
window.XWF=window.XWF||{};
(function(X){
let q='';try{q=location.search||''}catch(e){}
X.on=/[?&]look=film\b/.test(q)&&typeof THREE!=='undefined';
X.flash=X.flash||function(){};X.light=()=>({r:.1,g:.1,b:.12});X.ink=c=>c;X.env=null;
if(!X.on)return;
const C=h=>new THREE.Color(h),V=(x,y,z)=>new THREE.Vector3(x,y,z),MID=45.7;
// ---- four moods. ramp = shadow, body, lit, core of the clouds (read from the owner's cover); gas = the cool second cloud; at = where the glow stands in the first view (right, up)
const MOODS={
  ember:{ramp:[0x160f22,0x5c3436,0xb06a3c,0xffd092],gas:0x574a86,sky:0x07112a,at:[-.17,.13],seed:3.1,cover:.52,sun:0xffd3a0,cold:0x6f8fd8,plate:0x9fd0ff},   // the cover: burning edge of the cloud
  ice:{ramp:[0x0a1524,0x1f4450,0x4f8f92,0xd8efe0],gas:0x34507e,sky:0x061022,at:[.15,.14],seed:11.7,cover:.5,sun:0xffdcb0,cold:0x6fb4d8,plate:0xb4e4ff},      // convoys: teal, clear, cold
  rift:{ramp:[0x140d28,0x47306a,0x9a5a8c,0xffc4a8],gas:0x2f4a90,sky:0x080a24,at:[.02,.17],seed:23.4,cover:.55,sun:0xffcfa6,cold:0x8a86e0,plate:0xbcc8ff},     // big ships and long campaigns: violet
  grave:{ramp:[0x12110f,0x3f382a,0x86703c,0xf4d69a],gas:0x3c4a4c,sky:0x0a0e14,at:[-.12,-.1],seed:37.9,cover:.6,sun:0xffc88c,cold:0x7d93a8,plate:0xc8d8dc}};    // wrecks and rubble: ochre dust
const FAM=[[/^(x|c|h)/,'ember']];
function moodNow(){const m=/[?&]mood=(\w+)/.exec(q);if(m&&MOODS[m[1]])return m[1];const g=typeof G!=='undefined'&&G;if(!g)return 'ember';
  if((g.rocks||[]).some(o=>o.wreck||o.deb))return 'grave';if(g.ms&&X.family)return X.family(g.ms.k)||'ember';return 'ember'}
X.moods=MOODS;X.mood='ember';
// ---- the sun: low, warm, from the upper left, where the glow of the nebula stands
X.sun={dir:V(-.74,.5,-.45).normalize(),color:C(0xffd3a0),power:5.2};
// ---- the kept picture: each cloud layer is worked out ONCE into a texture that covers all directions (fine below the plate, coarse overhead)
const MAP='vec2 mp(vec3 d){float th=acos(clamp(-d.y,-1.,1.));vec2 h=d.xz/max(1e-5,length(d.xz));return .5+h*.5033*(1.-exp(-1.6*th));}';
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*vn(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
  float bil(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*(1.-abs(vn(p)*2.-1.));p=p*2.07+vec3(5.1,1.3,7.7);a*=.5;}return s;}`;
const bakeMat=()=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,uniforms:{lay:{value:0},r0:{value:C(0)},r1:{value:C(0)},r2:{value:C(0)},r3:{value:C(0)},gas:{value:C(0)},sky:{value:C(0)},core:{value:V(0,-1,0)},seed:{value:0},cov:{value:.5}},
  vertexShader:PQV,fragmentShader:`varying vec2 vUv;uniform float lay,seed,cov;uniform vec3 r0,r1,r2,r3,gas,sky,core;${NOISE}
  // billowing cloud: a soft field bent by another one, with cauliflower edges
  float den(vec3 p,float f){vec3 w=vec3(fb(p*f*.6+seed,3),fb(p*f*.6+seed+31.,3),fb(p*f*.6+seed+57.,3))-.47;vec3 u=p*f+w*2.3+seed*1.7;return fb(u*.62,3)*.62+bil(u*1.25,6)*.42;}
  void main(){vec2 e=(vUv-.5)/.5033;float r=min(length(e),.9999);float th=min(3.14159,-log(1.-r)/1.6);vec2 h=e/max(1e-5,length(e));vec3 d=vec3(h.x*sin(th),-cos(th),h.y*sin(th));
    float near=1.-smoothstep(.0,.52,acos(clamp(dot(d,core),-1.,1.)));vec3 L=normalize(core-d*dot(core,d)+1e-4);vec4 o;
    if(lay<.5){// far: night, cool gas, a warm breath round the core
      float g=smoothstep(.38,.95,fb(d*3.1+seed*2.,5)+near*.16);float g2=smoothstep(.45,.9,fb(d*6.3+seed*3.,5));
      vec3 c=sky+gas*g*.55+gas*g2*.16+r2*pow(near,2.)*.42+r3*pow(near,6.)*.5;o=vec4(c,1.);}
    else{float f=lay<1.5?9.:13.,s=lay<1.5?0.:19.;vec3 p=d+s;float a=den(p,f),b=den(p+L*(lay<1.5?.018:.013),f),b2=den(p+L*.05,f);
      float lim=lay<1.5?.868-cov*.62:.96-cov*.62;float al=smoothstep(lim,lim+(lay<1.5?.11:.08),a);
      float thick=smoothstep(lim,lim+.42,a);float rim=clamp((a-b)*5.5+.18,0.,1.)*clamp((a-b2)*2.6+.42,0.,1.);
      float lit=rim*(.35+1.15*near)+(1.-thick)*near*.55;
      vec3 c=mix(r0,r1,smoothstep(.02,.34,lit+.10*fb(p*21.,3)));c=mix(c,r2,smoothstep(.28,.72,lit));c=mix(c,r3,smoothstep(.72,1.35,lit));
      c=mix(c,gas,(1.-near)*.42*smoothstep(.35,.75,fb(p*2.7+40.,4)));c*=lay<1.5?1.:.62;
      al*=lay<1.5?.94:.86;o=vec4(c*al,al);}
    gl_FragColor=vec4(sqrt(max(o.rgb,0.)*.5),o.a);}`});
const bgMat=()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthTest:false,depthWrite:false,uniforms:{a:{value:null},b:{value:null},c:{value:null},mid:{value:V(MID,0,MID)},two:{value:1},drift:{value:0},k:{value:1}},
  vertexShader:'varying vec3 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vR=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.9999;}',
  fragmentShader:`varying vec3 vR;uniform sampler2D a,b,c;uniform vec3 mid;uniform float two,drift,k;${MAP}
  // where the line of sight meets a shell of radius R round the board: near shells slide more than far ones
  vec3 at(vec3 o,vec3 r,float R){float h=dot(o,r);return normalize(o+r*(-h+sqrt(max(0.,h*h-dot(o,o)+R*R))));}
  vec3 tu(vec3 d,float w){float s=sin(w),q=cos(w);return vec3(d.x*q-d.z*s,d.y,d.x*s+d.z*q);}
  void main(){vec3 r=normalize(vR),o=cameraPosition-mid;vec3 col=texture2D(a,mp(r)).rgb;col*=col;
    vec4 m=texture2D(b,mp(tu(at(o,r,1100.),drift)));col=col*(1.-m.a)+m.rgb*m.rgb;
    if(two>.5){m=texture2D(c,mp(tu(at(o,r,430.),drift*2.2)));col=col*(1.-m.a)+m.rgb*m.rgb;}
    col*=2.*k;gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;}`});
let bg,stars,dust,under,rts=[],size=0,baked='',shadowPl=null;
function bake(){const M=MOODS[X.mood],S=V3.q==='low'?512:V3.q==='medium'?1024:1536,key=X.mood+S;if(baked===key)return;baked=key;
  if(size!==S){rts.forEach(t=>t.dispose());rts=[0,1,2].map(()=>new THREE.WebGLRenderTarget(S,S,{depthBuffer:false}));size=S}
  const m=bakeMat(),u=m.uniforms,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);pl.frustumCulled=false;sc.add(pl);
  M.ramp.forEach((h,i)=>u['r'+i].value.set(h));u.gas.value.set(M.gas);u.sky.value.set(M.sky);u.seed.value=M.seed;u.cov.value=M.cover;
  u.core.value.copy(V(0,-.909,-.418).addScaledVector(V(0,.418,-.909),M.at[1]).addScaledVector(V(1,0,0),M.at[0])).normalize();X.core=u.core.value.clone();
  const r=V3.r,ot=r.getRenderTarget();rts.forEach((t,i)=>{u.lay.value=i;r.setRenderTarget(t);r.render(sc,cam)});r.setRenderTarget(ot);m.dispose();pl.geometry.dispose();
  const b=bg.material.uniforms;b.a.value=rts[0].texture;b.b.value=rts[1].texture;b.c.value=rts[2].texture;
  X.sun.color.set(M.sun);V3.key.color.set(M.sun);V3.hemi.color.set(M.cold);V3.hemi.groundColor.set(M.ramp[1]);if(X.L){X.L.cold.color.set(M.cold);X.L.warm.color.set(M.ramp[2])}
  if(V3.gridMat)V3.gridMat.uniforms.ice.value.set(M.plate);X.makeEnv()}
// ---- reflections: the same nebula all round, plus the sun as a hard warm lamp and one cold window opposite
X.makeEnv=function(){if(!rts.length)return;const es=new THREE.Scene(),m=bgMat();m.uniforms.mid.value.set(0,0,0);['a','b','c'].forEach((k,i)=>m.uniforms[k].value=rts[i].texture);m.uniforms.k.value=1.5;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(60,24,16),m));
  const lamp=(col,i,w,h,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(col).multiplyScalar(i),side:THREE.DoubleSide}));o.position.copy(p);o.lookAt(0,0,0);es.add(o)};
  lamp(MOODS[X.mood].sun,16,12,8,X.sun.dir.clone().multiplyScalar(40));lamp(MOODS[X.mood].cold,1.5,10,34,V(32,16,16));lamp(MOODS[X.mood].cold,.5,40,16,V(0,40,8));
  const pm=new THREE.PMREMGenerator(V3.r),old=X.rt;X.rt=pm.fromScene(es,.02,.5,200);pm.dispose();if(old)old.dispose();es.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
  V3.env=X.env=X.rt.texture;V3.scene.environment=V3.q==='low'?null:V3.env};
// ---- stars on three shells, dust between plate and camera, far rocks under the plate
function points(n,mk,fs,extra){const p=[],k=[],R=rng(911+n);for(let i=0;i<n;i++){const a=mk(R,i);p.push(a[0],a[1],a[2]);k.push(a[3],a[4],a[5],a[6])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('k',new THREE.Float32BufferAttribute(k,4));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{pr:{value:1},t:{value:0},sun:{value:C(0xffd3a0)}},...extra,fragmentShader:fs}));o.frustumCulled=false;return o}
function makeStars(){return points(1100,(R,i)=>{const y=1-1.75*R(),a=R()*6.283,s=Math.sqrt(Math.max(0,1-y*y)),d=[700,1500,3600][i%3],b=Math.pow(R(),7);return [MID+Math.cos(a)*s*d,-y*d,MID+Math.sin(a)*s*d,.9+b*3.2,.28+b*.9,R(),0]},
  'varying vec3 vc;varying float vs;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=exp(-d*d*5.)+(vs>2.6?.35*exp(-abs(p.x*p.y)*900.)*max(0.,1.-d):0.);gl_FragColor=vec4(vc*a,1.);}',
  {vertexShader:'attribute vec4 k;uniform float pr;varying vec3 vc;varying float vs;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;vs=k.x;gl_PointSize=max(1.5,k.x*(k.x>2.6?3.2:1.5)*pr);vc=mix(vec3(1.,.84,.66),vec3(.74,.86,1.),step(.35,k.z))*k.y;}'})}
function makeDust(n){return points(n,R=>[-30+R()*150,14+R()*95,-20+R()*140,.25+R()*.8,.05+R()*.11,R()*6.28,.4+R()],
  'varying float va;uniform vec3 sun;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(sun*va*smoothstep(1.,.15,d),1.);}',
  {vertexShader:'attribute vec4 k;uniform float pr,t;varying float va;void main(){vec3 p=position+vec3(sin(t*.05*k.w+k.z),cos(t*.04*k.w+k.z*2.)*.6,sin(t*.045+k.z*3.))*3.;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(k.x*pr*620./-v.z,1.,9.*pr);va=k.y;}'})}
// ---- the plane of light: one thin sheet. Same squares (100 mm) and deployment lines as today; a dark veil keeps the nebula calm behind ships and arcs
X.dm=new THREE.Vector2(1,.7);/* strength of lines and veil: blended in linear light on High, in screen light below */
X.plate=function(){const g=new THREE.Group(),M=91.4,W0=MATX/10,O=7,sm=SEAM?[SEAM[0]/10,SEAM[1]/10]:[-1,-1],F=[0,1,2].map(()=>new THREE.Vector4(0,0,0,0));V3.matW=MATX;
  const m=V3.gridMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    uniforms:{c0:{value:C(0x1457d9)},c1:{value:C(0xd3182c)},c2:{value:C(0x16904a)},ed:{value:new THREE.Vector4(1,2,0,0)},W:{value:W0},sm:{value:new THREE.Vector2(...sm)},ice:{value:C(MOODS[X.mood].plate)},fp:{value:F},fc:{value:[C(0),C(0),C(0)]},dm:{value:X.dm}},
    vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 c0,c1,c2,ice,fc[3];uniform vec4 ed,fp[3];uniform float W;uniform vec2 sm,dm;varying vec2 vP;
      float ln(float v,float w){float d=abs(fract(v)-.5),f=fwidth(v);return 1.-smoothstep(w,w+f*1.25,.5-d);}
      float box(vec2 p,float a,float b){vec2 q=vec2(max(a-p.x,p.x-b),max(-p.y,p.y-91.4));return length(max(q,0.))+min(max(q.x,q.y),0.);}
      void main(){vec2 p=vP;float M=91.4;float d=sm.x>0.?min(box(p,0.,sm.x),box(p,sm.y,W)):box(p,0.,W);float fw=fwidth(d);float in1=1.-smoothstep(-fw,fw,d);
        float g=max(ln(p.x/10.+.5,.006),ln(p.y/10.+.5,.006)),s=max(ln(p.x/5.+.5,.002),ln(p.y/5.+.5,.002));
        vec2 k=abs(fract(p/10.)-.5)*10.;float cr=(1.-smoothstep(.08,.08+fwidth(p.x),min(k.x,k.y)))*step(max(k.x,k.y),.9);
        vec3 c=ice*(g*.17+s*.035+cr*.3)*in1;
        c+=ice*(exp(-abs(d)*7.)*.75+exp(-abs(d)*1.1)*.12)+ice*in1*exp(d*.16)*.05;
        vec4 a=smoothstep(.34+fw*.5,.1,abs(vec4(p.y,M-p.y,p.x,W-p.x)-10.))*step(.5,ed)*in1;
        for(int i=0;i<4;i++){vec3 e=ed[i]<1.5?c0:ed[i]<2.5?c1:c2;c=mix(c,e*1.15,a[i]*.85);}
        for(int i=0;i<3;i++){float r=length(p-fp[i].xy);c+=fc[i]*fp[i].w*(1./(1.+r*r*.035)+.0*r)*(.10+.55*g)*in1;}
        gl_FragColor=vec4(c*dm.x,in1*dm.y);
        #include <colorspace_fragment>
      }`});m.extensions={derivatives:true};
  const gp=new THREE.Mesh(new THREE.PlaneGeometry(W0+O*2,M+O*2),m);gp.geometry.translate(W0/2,M/2,0);gp.rotation.x=-Math.PI/2;gp.position.set(0,.03,M);gp.renderOrder=-3;g.add(gp);V3.plate=gp;
  shadowPl=new THREE.Mesh(new THREE.PlaneGeometry(W0,M),new THREE.ShadowMaterial({color:0x02030a,opacity:.5,depthWrite:false}));shadowPl.rotation.x=-Math.PI/2;shadowPl.position.set(W0/2,.05,M/2);shadowPl.receiveShadow=true;shadowPl.renderOrder=-2;g.add(shadowPl);return g};
X.aim=function(){const k=V3.key,c=MATX/20;k.target.position.set(c,0,MID);k.position.copy(k.target.position).addScaledVector(X.sun.dir,130);k.updateMatrixWorld();k.target.updateMatrixWorld();const s=k.shadow.camera,d=MATX>MAT?105:62;Object.assign(s,{left:-d,right:d,top:62,bottom:-62,near:20,far:MATX>MAT?320:240});s.updateProjectionMatrix();if(bg)bg.material.uniforms.mid.value.x=c};
// ---- guides keep their meaning, in the bright partner of today's dark ink
const INK={0x24324f:0xcfe6ff,0x0a7a3c:0x35e07c,0xc3142a:0xff4a52,0xe08a00:0xffb52e,0x1457d9:0x58a6ff,0xd3182c:0xff6a4a,0x16904a:0x4be08a};X.ink=c=>typeof c==='number'&&INK[c]!==undefined?INK[c]:c;
{const s=document.createElement('style');s.textContent='.bfp.g{stroke:#35e07c!important}.bfp.w{stroke:#cfe6ff!important}.bfp.r{stroke:#ff4a52!important}';document.head.appendChild(s)}
// ---- flashes: plate, hulls and rocks answer to the same list; light() is a pure function of place and time
const FL=[];
X.flash=function(x,z,col,pw,t){const n=FL.filter(f=>t-f.t<1&&f.full).length,calm=reduceMotion(),full=n<2;FL.push({x,z,c:C(col),p:pw*(full?1:.3)*(calm?.3:1),t,full});if(FL.length>12)FL.shift();V3.flashT=Math.max(V3.flashT||0,.01)};
const fade=(f,t)=>{const k=(t-f.t)/.35;return k<0||k>1?0:f.p*(1-k)*(1-k)};
X.light=function(x,z,t){const M=MOODS[X.mood],w=Math.max(0,Math.min(1,.5-(x-MID)/130*Math.sign(-M.at[0]||1)*-1-(z-MID)/200)),a=C(M.cold).multiplyScalar(.10*(1-w)).add(C(M.ramp[2]).multiplyScalar(.14*w));
  for(const f of FL){const k=fade(f,t);if(k)a.add(f.c.clone().multiplyScalar(k/(1+((x-f.x)**2+(z-f.z)**2)*.03)))}return {r:a.r,g:a.g,b:a.b}};
// ---- hooks called from three3d.js
X.begin=function(sc,rim,rim2){V3.r.setClearColor(0x05070f,1);V3.r.toneMappingExposure=1.05;V3.key.intensity=X.sun.power;rim.intensity=.55;rim.position.set(MID-40,-30,MID-60);rim2.intensity=1.15;rim2.position.set(MID+90,34,MID+60);X.L={warm:rim,cold:rim2};
  bg=new THREE.Mesh(new THREE.SphereGeometry(4000,24,16),bgMat());bg.position.set(MID,0,MID);bg.frustumCulled=false;bg.renderOrder=-10;sc.add(bg);stars=makeStars();stars.renderOrder=-9;sc.add(stars);dust=makeDust(70);dust.renderOrder=4;sc.add(dust);
  const im=under=new THREE.InstancedMesh(rockGeo(1,5,2,null),new THREE.MeshStandardMaterial({color:0x3a3230,roughness:1,metalness:0,envMapIntensity:.25,flatShading:true}),64),R=rng(77),o=new THREE.Object3D();
  for(let i=0;i<64;i++){const y=-30-R()*110,s=.12+R()*R()*.5;o.position.set(MID+(R()-.5)*(190-y),y,MID+(R()-.5)*(150-y));o.rotation.set(R()*6,R()*6,R()*6);o.scale.set(s,s*(.6+R()*.4),s*(.7+R()*.5));o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;sc.add(im);X.aim()};
X.quality=function(ql){X.dm.set(V3.post?1:.36,V3.post?.7:.44);const lo=ql==='low';V3.hemi.intensity=lo?1.05:.34;bg.material.uniforms.two.value=lo?0:1;dust.visible=!lo;shadowPl&&(shadowPl.visible=!lo);const pr=V3.r.getPixelRatio();stars.material.uniforms.pr.value=dust.material.uniforms.pr.value=pr;X.mood=moodNow();bake()};
X.tick=function(t,reduce){if(!X.print&&V3.mat)for(const o of V3.mat.children)if(o!==V3.plate&&o.material&&o.material.isMeshBasicMaterial&&o.material.map){X.print=o;o.material.blending=THREE.AdditiveBlending;o.material.opacity=.035}/* the owner's floor painting stays: a breath of light on the sheet */
  const m=moodNow();if(m!==X.mood){X.mood=m;bake();X.aim()}
  if(!reduce){dust.material.uniforms.t.value=t;bg.material.uniforms.drift.value=Math.sin(t*.02)*.012}
  const now=FL.map(f=>[f,fade(f,t)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]),u=V3.gridMat.uniforms,L=V3.flashL;
  const own=L.intensity;for(let i=0;i<3;i++){const a=now[i];if(a){u.fp.value[i].set(a[0].x,91.4-a[0].z,0,a[1]);u.fc.value[i].copy(a[0].c)}else if(own>0&&(i===2||!now.length&&i===0)){u.fp.value[i].set(L.position.x,91.4-L.position.z,0,Math.min(1.4,own/1600)*(reduce?.3:1));u.fc.value[i].copy(L.color)}else u.fp.value[i].w=0}
  if(now.length&&now[0][1]*1500>own){L.position.set(now[0][0].x,5,now[0][0].z);L.color.copy(now[0][0].c);L.intensity=now[0][1]*1500}};
})(window.XWF);
