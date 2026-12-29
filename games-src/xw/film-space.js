// ---------- Film look, SPACE: nebula in three depths, stars, one low warm sun, the plane of light, rocks, wreck, dust. The standard look; ?look=today or Look: Classic in the menu turns it off. ----------
// Only a look: reads G and V3, never writes a rule, a base, an arc or a distance. For the others (film-ships.js, film-act.js):
//   XWF.on                      the film look is running
//   XWF.sun                     {dir: unit Vector3 TOWARDS the sun, color, power}: the only key light (V3.key), with shadows
//   XWF.light(x,z,t)            light of nebula and flashes at a place of the scene (units, not mm; t = V3.t) -> {r,g,b}, about .1 at rest, 1 and more in a flash
//   XWF.flash(x,z,colour,power,t)   a hit, a shot, an explosion lights plate, hulls and rocks for .35 s. power 1 = shot, 3 = explosion. Never over 2.5 full flashes a second
//   XWF.env                     reflections (PMREM texture, already scene.environment); null on Low
//   XWF.ink(colour)             today's dark guide colour -> its bright partner that reads on the dark plate
window.XWF=window.XWF||{};
// the menu's switch: remembered, takes hold with a fresh page (a running battle saves itself)
function lookLabel(){const b=document.getElementById('lookbtn');if(b)b.innerHTML='<span>'+(window.XWF.on?'New':'Classic')+'</span>';const c=document.getElementById('lookcredit');if(c)c.hidden=!window.XWF.on}
function cycleLook(){try{localStorage.setItem('na_look',window.XWF.on?'classic':'film')}catch(e){}const u=new URL(location.href);u.searchParams.delete('look');if(u.href===location.href)location.reload();else location.replace(u.href)}
document.addEventListener('DOMContentLoaded',lookLabel);
(function(X){
let q='';try{q=location.search||''}catch(e){}
{let want='';try{want=localStorage.getItem('na_look')||'film'}catch(e){want='film'}const m=/[?&]look=(\w+)/.exec(q);X.on=(m?m[1]:want)==='film'&&typeof THREE!=='undefined'}/* chosen in the menu (Look), the address wins; on by default since 29 Dec (owner's yes) */
X.nearK=X.nearK||{value:0};X.fan=1;X.flash=X.flash||function(){};X.light=()=>({r:.1,g:.1,b:.12});X.ink=c=>c;X.env=null;
if(!X.on)return;
document.documentElement.classList.add('xwf');
X.pass=n=>!new RegExp('[?&]pass='+n+'(&|$)').test(q);/* ?pass=N leaves out pass N of the twelve alone (knowledge/3d-look/17): 1 curve and light, 2 noise, 3 bumps, 4 rough and shiny, 5 dark corners, 6 shadow, 7 star through dust, 8 mirror, 10 rim, 11 haze, 12 glow; 9 has no place here */
X.opt=k=>!new RegExp('[?&]'+k+'=0').test(q);/* to compare: ?ao=0 without dark corners, ?haze=0 without shapes in the haze, ?deep=0 without the black and teal of the phone */
const C=h=>new THREE.Color(h),V=(x,y,z)=>new THREE.Vector3(x,y,z),MID=45.7;
// ---- four moods. ramp = shadow, body, lit, core of the clouds (read from the owner's cover); gas = the cool second cloud; at = where the glow stands in the first view (right, up)
const MOODS={
  ember:{ramp:[0x160f22,0x5c3436,0xb06a3c,0xffd092],gas:0x574a86,far:0x17808a,sky:0x07112a,at:[-.17,.13],seed:3.1,cover:.52,sun:0xffd3a0,cold:0x6f8fd8,plate:0x9fd0ff},   // the cover: burning edge of the cloud
  ice:{ramp:[0x0a1524,0x1f4450,0x4f8f92,0xd8efe0],gas:0x34507e,far:0x2a4f9a,sky:0x061022,at:[.15,.14],seed:11.7,cover:.5,sun:0xffdcb0,cold:0x6fb4d8,plate:0xb4e4ff},      // convoys: teal, clear, cold
  rift:{ramp:[0x140d28,0x47306a,0x9a5a8c,0xffc4a8],gas:0x2f4a90,far:0x1f6f9a,sky:0x080a24,at:[.02,.17],seed:23.4,cover:.55,sun:0xffcfa6,cold:0x8a86e0,plate:0xbcc8ff},     // big ships and long campaigns: violet
  grave:{ramp:[0x100d11,0x40302c,0x8c5f3a,0xf2c48e],gas:0x3a4a60,far:0x2c5a68,sky:0x0a0e14,at:[-.12,-.1],seed:37.9,cover:.6,sun:0xffc88c,cold:0x7d93a8,plate:0xc8d8dc}};    // wrecks and rubble: ochre dust
// mission families: help and convoys = ice, arrays and capital ships = rift, wrecks, mines and falling rocks = grave, everything else = ember
const FAM={ice:'escort drive m6 m8 m9 m13 h1 h2 f3 c2b r1 r2 r3b t2a t2b',rift:'relay m7 m17 m18 m18m g1 g2 g3a g3b t1 t3a t3b f2 c3 m16',grave:'h3 r3a r4 f1 t4 m10 m14'};
X.family=k=>{for(const f in FAM)if((' '+FAM[f]+' ').includes(' '+k+' '))return f;return 'ember'};
function moodNow(){const m=/[?&]mood=(\w+)/.exec(q);if(m&&MOODS[m[1]])return m[1];const g=typeof G!=='undefined'&&G;if(!g)return 'ember';
  if((g.rocks||[]).some(o=>o.wreck||o.deb))return 'grave';return g.ms?X.family(g.ms.k):'ember'}
X.moods=MOODS;X.mood='ember';
// ---- the sun: low, warm, from the upper left, where the glow of the nebula stands
X.sun={dir:V(-.74,.5,-.45).normalize(),color:C(0xffd3a0),power:12.5};
// ---- the kept picture: each cloud layer is worked out ONCE into a texture that covers all directions (fine below the plate, coarse overhead)
const MAP='vec2 mp(vec3 d){float th=acos(clamp(-d.y,-1.,1.));vec2 h=d.xz/max(1e-5,length(d.xz));return .5+h*.5033*(1.-exp(-1.6*th));}';
const SHELL=`
  // where the line of sight meets a shell of radius R round the board: near shells slide more than far ones
  vec3 at(vec3 o,vec3 r,float R){float h=dot(o,r);return normalize(o+r*(-h+sqrt(max(0.,h*h-dot(o,o)+R*R))));}
  vec3 tu(vec3 d,float w){float s=sin(w),q=cos(w);return vec3(d.x*q-d.z*s,d.y,d.x*s+d.z*q);}`;X.MAP=MAP;X.SHELL=SHELL;
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*vn(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
  float bil(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*(1.-abs(vn(p)*2.-1.));p=p*2.07+vec3(5.1,1.3,7.7);a*=.5;}return s;}`;
const bakeMat=()=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,uniforms:{lay:{value:0},deep:{value:0},r0:{value:C(0)},r1:{value:C(0)},r2:{value:C(0)},r3:{value:C(0)},gas:{value:C(0)},far:{value:C(0)},sky:{value:C(0)},core:{value:V(0,-1,0)},cool:{value:V(0,-1,0)},seed:{value:0},cov:{value:.5}},
  vertexShader:PQV,fragmentShader:`varying vec2 vUv;uniform float lay,seed,cov,deep;uniform vec3 r0,r1,r2,r3,gas,far,sky,core,cool;${NOISE}
  // billowing cloud: a soft field bent by another one, with cauliflower edges
  float den(vec3 p,float f){vec3 w=vec3(fb(p*f*.6+seed,3),fb(p*f*.6+seed+31.,3),fb(p*f*.6+seed+57.,3))-.47;vec3 u=p*f+w*2.3+seed*1.7;return fb(u*.62,3)*.62+bil(u*1.25,6)*.42;}
  void main(){vec2 e=(vUv-.5)/.5033;float r=min(length(e),.9999);float th=min(3.14159,-log(1.-r)/1.6);vec2 h=e/max(1e-5,length(e));vec3 d=vec3(h.x*sin(th),-cos(th),h.y*sin(th));
    float near=1.-smoothstep(.0,.46,acos(clamp(dot(d,core),-1.,1.)));vec3 L=normalize(core-d*dot(core,d)+1e-4);vec4 o;float cd=1.-smoothstep(.03,.25-.02*deep,acos(clamp(dot(d,cool),-1.,1.)));
    if(lay<.5){// far: night, cool gas, a warm breath round the core
      float g=smoothstep(.38,.95,fb(d*3.1+seed*2.,5)+near*.16);float g2=smoothstep(.45,.9,fb(d*6.3+seed*3.,5));
      // the cold side: a teal bank opposite the glow, black gulfs between
      float cold=(cd*1.5+.25*(1.-near))*smoothstep(.26,.66,fb(d*8.+seed*4.+fb(d*13.,3)*1.2,6));float gulf=smoothstep(.30,.56,fb(d*4.1+seed*5.,4));
      vec3 c=sky*.35+far*(cold*.42+g2*.04)*mix(gulf,1.,cd*.6)+gas*g*.22*gulf+r2*pow(near,3.)*.30+r3*pow(near,7.)*.34;c+=far*deep*cd*1.9*smoothstep(.3,.7,fb(d*8.+seed*4.,5));o=vec4(c,1.);}
    else{float f=lay<1.5?9.:13.,s=lay<1.5?0.:19.;vec3 p=d+s;float a=den(p,f),b=den(p+L*(lay<1.5?.018:.013),f),b2=den(p+L*.05,f);
      float lim=lay<1.5?.80-cov*.62+cd*.13:.885-cov*.62+cd*.12;float al=smoothstep(lim,lim+(lay<1.5?.11:.08),a);
      float thick=smoothstep(lim,lim+.42,a);float rim=clamp((a-b)*5.5+.18,0.,1.)*clamp((a-b2)*2.6+.42,0.,1.);
      float lit=rim*(.35+1.15*near)+(1.-thick)*near*.55;
      vec3 c=mix(r0,r1,smoothstep(.02,.34,lit+.10*fb(p*21.,3)));c=mix(c,r2,smoothstep(.28,.72,lit));c=mix(c,r3,smoothstep(.72,1.35,lit));
      c=mix(c,mix(gas,far,.45),(1.-near)*.5*smoothstep(.35,.75,fb(p*2.7+40.,4)));c*=(lay<1.5?1.:.62)*(.07+.93*pow(near,1.35)+.5*cd*(1.-near));
      al*=lay<1.5?.94:.86;o=vec4(c*al,al);}
    gl_FragColor=vec4(sqrt(max(o.rgb,0.)*.5),o.a);}`});
// the world below, once, sharp where the cameras look: r cloud, g its light and dark side, b land, a height. Equal steps in angle round the first line of sight, 60 degrees each way
const WUV='vec2 wuv(vec3 d){float a=acos(clamp(dot(d,vec3(0.,-.90853,-.41784)),-1.,1.));vec2 q=vec2(d.x,dot(d,vec3(0.,.41784,-.90853)));return .5+.5*q/max(1e-5,length(q))*a/1.0472;}';
const worldMat=()=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,uniforms:{seed:{value:0},core:{value:V(0,-1,0)}},vertexShader:PQV,fragmentShader:`varying vec2 vUv;uniform float seed;uniform vec3 core;${NOISE}
  float ri(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){float v=1.-abs(vn(p)*2.-1.);s+=a*v*v;p=p*2.09+vec3(3.1,7.3,1.9);a*=.5;}return s;}
  vec3 whirl(vec3 d,vec3 c,float R,float k){float e=distance(d,c)/R,a=k*exp(-e*e*1.6);vec3 ax=normalize(c);return d*cos(a)+cross(ax,d)*sin(a)+ax*dot(ax,d)*(1.-cos(a));}
  vec3 bend(vec3 d){d=whirl(d,normalize(vec3(.16,-.98,.10)),.17,1.7);d=whirl(d,normalize(vec3(-.34,-.93,-.12)),.13,-1.5);d=whirl(d,normalize(vec3(.40,-.80,-.44)),.12,1.3);return d;}
  float cloud(vec3 d){vec3 p=bend(d)*vec3(1.,1.,1.5)*6.+seed;vec3 w=vec3(fb(p*.9+3.,5),fb(p*.9+21.,5),fb(p*.9+47.,5))-.48;float big=fb(p*.8+w*1.6,7),str=ri(p*1.7+w*3.2),fine=fb(p*11.+w*9.,6);float x=big*.98+str*.22+(fine-.5)*.42;return smoothstep(.69,.90,x+(fb(d*190.+seed,4)-.5)*.13);}
  float high(vec3 d){vec3 p=d*7.+seed*2.;return fb(p*.62+fb(p*1.6,4)*.9,7);}
  void main(){vec2 e=(vUv-.5)*2.;float a=min(length(e)*1.0472,3.1);vec2 h=e/max(1e-5,length(e));vec3 d=vec3(0.,-.90853,-.41784)*cos(a)+(vec3(1.,0.,0.)*h.x+vec3(0.,.41784,-.90853)*h.y)*sin(a);vec3 L=normalize(core-d*dot(core,d)+1e-4);
    float c=cloud(d),c1=cloud(normalize(d+L*.004)),c2=cloud(normalize(d+L*.012)),H=high(d),H1=high(normalize(d+L*.004)),land=smoothstep(.50,.512,H);
    float rc=clamp(.5+(c-c1)*1.7+(c-c2)*.5,0.,1.),rl=clamp(.5+(H-H1)*13.,0.,1.);gl_FragColor=vec4(c,mix(mix(.5,rl,land),rc,smoothstep(.05,.4,c)),land,clamp((H-.5)*6.+(fb(d*120.+seed,5)-.47)*1.5,0.,1.));}`});
const bgMat=()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthTest:false,depthWrite:false,uniforms:{a:{value:null},b:{value:null},c:{value:null},wt:{value:null},mid:{value:V(MID,0,MID)},two:{value:1},drift:{value:0},k:{value:1},sat:{value:1.05},toe:{value:0},core:{value:V(0,-1,0)},starC:{value:C(0xffd3a0)},tight:{value:1},lift:{value:C(0)},wc:{value:V(0,-1,0)},wr:{value:0},airC:{value:C(0)},nk:X.nearK,rot:{value:new THREE.Matrix3()},eye:{value:V(0,0,0)}},
  vertexShader:'varying vec3 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vR=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w*.9999;}',
  fragmentShader:`varying vec3 vR;uniform sampler2D a,b,c,wt;uniform mat3 rot;uniform vec3 eye;uniform float two,drift,k,sat,toe,nk;uniform vec3 core,starC,lift,wc,airC;uniform float tight,wr;${MAP}${NOISE}${SHELL}${WUV}
  void main(){vec3 r=normalize(rot*vR),o=eye;vec3 col=texture2D(a,mp(r)).rgb;col*=col;
    vec4 m=texture2D(b,mp(tu(at(o,r,1100.),drift)));col=col*(1.-m.a)+m.rgb*m.rgb;
    if(two>.5){m=texture2D(c,mp(tu(at(o,r,430.),drift*2.2)));col=col*(1.-m.a)+m.rgb*m.rgb;}
    float la=dot(col,vec3(.3,.6,.1));col*=2.*k;{float l=dot(col,vec3(.3,.6,.1));col*=mix(1.,smoothstep(-.004,toe,l),step(1e-4,toe));}col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,sat);/* space is a dark blue room with clouds in it, never a black hole */col+=lift*(.5+min(.8,la*12.));
    // the world under the battle: night side with towns, thin cloud that the star just reaches, its air bright where the star comes up
    if(wr>0.){float x=acos(clamp(dot(r,wc),-1.,1.))/wr,fw=fwidth(x),side=dot(normalize(r-wc*dot(r,wc)),normalize(core-wc*dot(core,wc)));float near=smoothstep(.55,1.,side),ins=smoothstep(fw,-fw,x-1.),h=max(0.,x-1.)*wr;
      vec3 n=r*9.;vec4 w4=texture2D(wt,wuv(r));float land=w4.b,cl=w4.r,relief=w4.g,dep=(1.-min(x,1.))*wr;
      float day=exp(-dep*(15.-6.*near))*(.08+.92*near);vec3 g=mix(vec3(.0016,.0042,.012),vec3(.0040,.0052,.0075),land)+airC*.004;g+=mix(starC,airC,.45+.3*(1.-near))*cl*(.35+1.3*relief)*(day*.34+.003);
      vec2 tp=n.xz*26.,ti=floor(tp),tj=vec2(h3(vec3(ti,1.)),h3(vec3(ti,2.)))*.6+.2,td=(fract(tp)-tj)/max(1.,fwidth(tp.x)*1.6);float tb=h3(vec3(ti,3.)),town=smoothstep(.74,.98,vn(n*5.3+20.)*.75+vn(n*13.)*.35+.10*land)*(1.-.75*cl)*(exp(-dot(td,td)*70.)*step(.3,tb)*tb+.07)*(1.-smoothstep(.0,.4,day));g+=vec3(1.,.60,.30)*town*.16*(1.-.8*nk);/* near by the air over the world is seen from low: blue, in banks, never a black hole */if(nk>.01){vec3 sea=airC*vec3(.35,.75,1.)*.052,gr=mix(vec3(.013,.019,.020),vec3(.030,.028,.026),w4.a)*(.45+1.1*relief);vec3 q=mix(sea,gr,land);/* the star on the water */{float gl=pow(max(0.,near),3.)*exp(-dep*5.);q+=starC*(1.-land)*gl*(.035+.42*pow(max(0.,1.-abs(dot(normalize(r-wc*dot(r,wc)),normalize(cross(wc,core))))*3.),3.));}q*=1.-.62*texture2D(wt,wuv(normalize(r-core*.006))).r;q=mix(q,mix(airC*.55+.12,starC*.62,.30+.45*near)*(.10+.62*relief),cl*.92);q=mix(q,airC*.16,.48*(1.-exp(-(1.-dep/wr)*2.2)));g=mix(g,q*(.55+.75*near),nk);}
      g+=airC*(exp(-dep*30.)*.60+exp(-dep*9.)*.075)*(.16+.84*near);if(tight>1.5)g*=.72;col=mix(col,g,ins);if(tight>1.5){/* the upright phone draws without the wide range: a thin, deep blue line instead of a white band */col+=(airC*exp(-h*75.)*.30+mix(airC,starC,.35)*exp(-h*420.)*.55)*(1.-ins)*(.10+.90*near*near);}else col+=(airC*exp(-h*60.)*.75+mix(airC,starC,.6)*exp(-h*240.)*1.2)*(1.-ins)*(.10+.90*near*near);}float sa=acos(clamp(dot(r,core),-1.,1.));float hid=wr>0.?mix(1.,.30,smoothstep(1.002,.985,acos(clamp(dot(r,wc),-1.,1.))/wr)):1.;col+=starC*hid*((tight>1.5?5.*exp(-sa*sa*52000.):9.*exp(-sa*sa*9000.))+(tight>1.5?1.6*exp(-sa*150.)+.10*exp(-sa*34.):1.1*exp(-sa*34.*tight))+(tight>1.5?.03:.20)*exp(-sa*10.*tight));gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;}`});
let far,bg,stars,dust,under,rts=[],size=0,baked='',shadowPl=null,world=null;
function bake(){const M=MOODS[X.mood],S=V3.q==='low'?512:1024,up=V3.camera.aspect<.9,key=X.mood+S+up;if(baked===key)return;baked=key;
  if(size!==S){rts.forEach(t=>t.dispose());rts=[0,1,2].map(()=>new THREE.WebGLRenderTarget(S,S,{depthBuffer:false}));size=S}
  const m=bakeMat(),u=m.uniforms,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene(),pl=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);pl.frustumCulled=false;sc.add(pl);
  M.ramp.forEach((h,i)=>u['r'+i].value.set(h));u.gas.value.set(M.gas);u.far.value.set(M.far);u.sky.value.set(M.sky);u.seed.value=M.seed;u.cov.value=M.cover;const deep=up&&X.opt('deep');u.deep.value=+deep;
  const at=up?[-.07,.158]:[-.31,.135];/* always on the side the light on the hulls comes from *//* upright phone: glow and cold side move into the narrow view */
  u.core.value.copy(V(0,-.909,-.418).addScaledVector(V(0,.418,-.909),at[1]).addScaledVector(V(1,0,0),at[0])).normalize();X.core=u.core.value.clone();
  u.cool.value.copy(V(0,-.909,-.418).addScaledVector(V(0,.418,-.909),-at[1]*(deep?.3:up?.35:.75)).addScaledVector(V(1,0,0),-at[0]*(deep?.95:up?.8:.62))).normalize();
  const r=V3.r,ot=r.getRenderTarget();rts.forEach((t,i)=>{u.lay.value=i;t.scissorTest=true;for(let k=0;k<4;k++){t.scissor.set(0,k*S/4,S,S/4);r.setRenderTarget(t);r.render(sc,cam);r.getContext().flush()}t.scissorTest=false});{const Q=V3.q==='low'?768:V3.q==='high'?2048:1024;if(world&&world.width!==Q){world.dispose();world=null}if(!world){world=new THREE.WebGLRenderTarget(Q,Q,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});world.texture.wrapS=world.texture.wrapT=THREE.MirroredRepeatWrapping;world.texture.anisotropy=V3.aniso||1}const wm=worldMat();wm.uniforms.seed.value=M.seed;wm.uniforms.core.value.copy(X.core);pl.material=wm;world.scissorTest=true;for(let k=0;k<8;k++){world.scissor.set(0,k*Q/8,Q,Q/8);r.setRenderTarget(world);r.render(sc,cam);r.getContext().flush()}world.scissorTest=false;wm.dispose()}
  r.setRenderTarget(ot);m.dispose();pl.geometry.dispose();
  const b=bg.material.uniforms;b.a.value=rts[0].texture;b.b.value=rts[1].texture;b.c.value=rts[2].texture;b.wt.value=world.texture;b.core.value.copy(X.core);b.starC.value.set(M.sun);b.lift.value.set(M.sky).lerp(C(M.gas),.10).multiplyScalar(X.pass(11)?.8:0);{const R=1.15,a=up?[.22,-.975]:[.33,-.944],k=C2=>C2;b.wr.value=X.pass(11)&&X.opt('world')?R:0;b.airC.value.set(M.far).lerp(C(0x3f8cff),.55);/* its middle lies far below on the right: the star stands exactly on its edge */const t=V(0,0,0).addScaledVector(V(1,0,0),a[0]).addScaledVector(V(0,.418,-.909),a[1]);t.addScaledVector(X.core,-t.dot(X.core)).normalize();b.wc.value.copy(X.core).multiplyScalar(Math.cos(R)).addScaledVector(t,Math.sin(R)).normalize();X.worldDir=b.wc.value.clone()}b.tight.value=up?1.9:1;if(X.yard)X.yard(M,up,X.core,rts[2].texture,V3.q==='low'?0:1);
  X.sun.color.set(M.sun);V3.key.color.set(M.sun);V3.hemi.color.set(M.cold);V3.hemi.groundColor.set(M.ramp[1]);if(X.L){X.L.cold.color.set(M.cold);X.L.warm.color.set(M.ramp[2])}
  if(shapes)placeShapes(M,up);X.farPlace(M,up);
  if(V3.gridMat)V3.gridMat.uniforms.ice.value.set(M.plate);X.makeEnv()}
// ---- reflections: the same nebula all round, plus the sun as a hard warm lamp and one cold window opposite
X.makeEnv=function(){if(!rts.length)return;const es=new THREE.Scene(),m=bgMat();m.uniforms.mid.value.set(0,0,0);['a','b','c'].forEach((k,i)=>m.uniforms[k].value=rts[i].texture);if(world)m.uniforms.wt.value=world.texture;m.uniforms.k.value=1.5;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(60,24,16),m));
  const lamp=(col,i,w,h,p)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(col).multiplyScalar(i),side:THREE.DoubleSide}));o.position.copy(p);o.lookAt(0,0,0);es.add(o)};
  lamp(MOODS[X.mood].sun,16,12,8,X.sun.dir.clone().multiplyScalar(40));lamp(MOODS[X.mood].cold,1.5,10,34,V(32,16,16));lamp(MOODS[X.mood].cold,.5,40,16,V(0,40,8));
  const pm=new THREE.PMREMGenerator(V3.r),old=X.rt;X.rt=pm.fromScene(es,.02,.5,200);pm.dispose();if(old)old.dispose();es.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});
  V3.env=X.env=X.rt.texture;V3.scene.environment=V3.q==='low'?null:V3.env};
// ---- shapes in the haze: a dead hull and two rocks far below the plate, one behind the other, the further the paler and softer, a bank of mist behind each. Lit sides stand out of the haze, sides away from the sun are lost in it.
// One mesh, colours worked out once, one draw call. They stand still in the world, so they slide against plate and nebula when the camera moves
let shapes=null;
// far to near: right and up in the first view (-1..1), distance from the camera, half size as a part of the view, turn, how much of the lit side comes through
const HAZE={up:[[.10,.80,900,.16,.4,.5],[.40,.68,600,.13,1.9,.62],[.62,.44,400,.19,-.5,.62]],wide:[[.50,.80,800,.17,.4,.5],[.60,.44,520,.16,1.9,.62],[.53,.06,330,.22,-.5,.62]]};
function placeShapes(M,up){const p=[],k=[],D=up?207:131,right=V(1,0,0),f=V(0,-.909,-.418),u=V(0,.418,-.909),eye=V(47.3,0,up?69.3:50.9).addScaledVector(f,-D),as=up?.64:1.89,pale=C(M.cold).lerp(C(M.plate),.5).multiplyScalar(.34),mist=C(M.far).lerp(C(M.gas),.4),n=V(0,0,0),R=rng(63);
  HAZE[up?'up':'wide'].slice(0,2)/* the dead hull read as wallpaper over the dark world */.forEach(([x,y,d,s,turn,thru],i)=>{const h=d*.231/* half the opening of the start camera */,o=eye.clone().addScaledVector(f,d).addScaledVector(u,y*h).addScaledVector(right,x*h*as),w=s*h,m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(.35,turn,.25));
    // mist: soft round bank, thickest in the middle
    const ring=[[0,.17],[.45,.12],[.75,.045],[1,0]],pt=(r,a)=>o.clone().addScaledVector(f,w).addScaledVector(right,Math.cos(a)*r*w*2.6).addScaledVector(u,Math.sin(a)*r*w*1.7);
    for(let j=0;j<20;j++){const a=j/20*6.2832,b=(j+1)/20*6.2832;for(let e=0;e<3;e++){const [r0,a0]=ring[e],[r1,a1]=ring[e+1];for(const [r,g,al] of [[r0,a,a0],[r1,a,a1],[r1,b,a1],[r0,a,a0],[r1,b,a1],[r0,b,a0]]){const v=pt(r,g);p.push(v.x,v.y,v.z);k.push(mist.r,mist.g,mist.b,al)}}}
    const solid=(g,mm)=>{if(g.index&&i<2)g.computeVertexNormals();g=g.index?g.toNonIndexed():g;g.applyMatrix4(mm);const P=g.attributes.position,N=g.attributes.normal;for(let j=0;j<P.count;j++){n.fromBufferAttribute(N,j);const l=Math.max(0,n.dot(X.sun.dir)),t=(.10+.90*l)*thru;p.push(P.getX(j),P.getY(j),P.getZ(j));k.push(pale.r*(.35+.65*l),pale.g*(.35+.65*l),pale.b*(.35+.65*l),t)}g.dispose()};
    m.compose(o,q,V(w,w,w));
    if(i<2)return solid(rockGeo(1,31+i*8,9,null),m);
    // the dead hull: plates, ribs in the gap where it broke, tower, engine block
    const box=(x,y,z,a,b,c,rx,ry,rz)=>solid(new THREE.BoxGeometry(a,b,c),m.clone().multiply(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),V(1,1,1))));
    for(let j=0;j<13;j++){const t=-1.2+j*.2;if(t>-.05&&t<.4){for(const e of [-.06,.04])box(t+e,-.02,0,.025,.22,.42-R()*.16,0,R()*.3-.15,0);continue}const wd=t<0?.16+.34*Math.min(1,(t+1.25)*1.1):.46;for(const z of [-1,1])if(R()>.1)box(t,R()*.02,z*wd*.26,.194,.2+R()*.04,wd*.51,z*.18,0,0);for(let e=0;e<3;e++)box(t+R()*.12-.06,.13,(R()-.5)*wd*.8,.05+R()*.09,.05+R()*.07,.04+R()*.1)}
    box(.17,-.02,0,.5,.04,.05);box(.72,.24,.03,.26,.22,.16);box(.78,.38,.03,.1,.12,.08);box(1.38,0,0,.2,.34,.56);for(const z of [-.17,.17])box(1.5,0,z,.16,.2,.2);box(.2,.14,.36,.26,.02,.13,.5,.8,.3);box(.02,-.1,-.4,.16,.02,.2,1,.3,.6)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,4));shapes.geometry.dispose();shapes.geometry=g}
// ---- stars on three shells, dust between plate and camera, far rocks under the plate
function points(n,mk,fs,extra){const p=[],k=[],R=rng(911+n);for(let i=0;i<n;i++){const a=mk(R,i);p.push(a[0],a[1],a[2]);k.push(a[3],a[4],a[5],a[6])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('k',new THREE.Float32BufferAttribute(k,4));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{pr:{value:1},t:{value:0},sun:{value:C(0xffd3a0)},eye:{value:V(0,0,0)},wc:{value:V(0,-1,0)},wr:{value:0}},...extra,fragmentShader:fs}));o.frustumCulled=false;return o}
function makeStars(){return points(1100,(R,i)=>{const y=1-1.75*R(),a=R()*6.283,s=Math.sqrt(Math.max(0,1-y*y)),d=[1500,2400,3600][i%3],b=Math.pow(R(),6);return [MID+Math.cos(a)*s*d,-y*d,MID+Math.sin(a)*s*d,1.+b*3.4,.4+b*1.7,R(),0]},
  'varying vec3 vc;varying float vs;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;float a=exp(-d*d*5.)+(vs>2.6?.35*exp(-abs(p.x*p.y)*900.)*max(0.,1.-d):0.);gl_FragColor=vec4(vc*a,1.);}',
  {vertexShader:'attribute vec4 k;uniform float pr,wr;uniform vec3 eye,wc;varying vec3 vc;varying float vs;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;if(wr>0.&&dot(normalize(position-eye),wc)>cos(wr))gl_Position=vec4(2.,2.,2.,1.);/* none in front of the world */vs=k.x;gl_PointSize=max(1.5,k.x*(k.x>2.6?3.2:1.5)*pr);vc=mix(vec3(1.,.84,.66),vec3(.74,.86,1.),step(.35,k.z))*k.y;}'})}
function makeDust(n){return points(n,R=>[-30+R()*150,14+R()*95,-20+R()*140,.25+R()*.8,.05+R()*.11,R()*6.28,.4+R()],
  'varying float va;uniform vec3 sun;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(sun*va*smoothstep(1.,.15,d),1.);}',
  {vertexShader:'attribute vec4 k;uniform float pr,t;varying float va;void main(){vec3 p=position+vec3(sin(t*.05*k.w+k.z),cos(t*.04*k.w+k.z*2.)*.6,sin(t*.045+k.z*3.))*3.;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(k.x*pr*620./-v.z,1.,9.*pr);va=k.y;}'})}
// ---- the plane of light: one thin sheet. Same squares (100 mm) and deployment lines as today; a dark veil keeps the nebula calm behind ships and arcs
X.dm=new THREE.Vector2(1,.7);/* strength of lines and veil: blended in linear light on High, in screen light below */
X.plate=function(){const g=new THREE.Group(),M=91.4,W0=MATX/10,O=7,sm=SEAM?[SEAM[0]/10,SEAM[1]/10]:[-1,-1],F=[0,1,2].map(()=>new THREE.Vector4(0,0,0,0));V3.matW=MATX;
  const m=V3.gridMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    uniforms:{c0:{value:C(0x1457d9)},c1:{value:C(0xd3182c)},c2:{value:C(0x16904a)},ed:{value:new THREE.Vector4(1,2,0,0)},W:{value:W0},sm:{value:new THREE.Vector2(...sm)},ice:{value:C(MOODS[X.mood].plate)},fp:{value:F},fc:{value:[C(0),C(0),C(0)]},dm:{value:X.dm},act:{value:V(0,0,0)},...X.LU},
    vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 c0,c1,c2,ice,fc[3];uniform vec4 ed,fp[3];uniform float W;uniform vec2 sm,dm;uniform vec3 act;varying vec2 vP;${X.LG}
      float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      float ln(float v,float w){float d=abs(fract(v)-.5),f=fwidth(v);return 1.-smoothstep(w,w+f*1.25,.5-d);}
      float box(vec2 p,float a,float b){vec2 q=vec2(max(a-p.x,p.x-b),max(-p.y,p.y-91.4));return length(max(q,0.))+min(max(q.x,q.y),0.);}
      void main(){vec2 p=vP;float M=91.4;float d=sm.x>0.?min(box(p,0.,sm.x),box(p,sm.y,W)):box(p,0.,W);float fw=fwidth(d);float in1=1.-smoothstep(-fw,fw,d);
        float g=max(ln(p.x/10.+.5,.006),ln(p.y/10.+.5,.006)),s=max(ln(p.x/5.+.5,.002),ln(p.y/5.+.5,.002));
        vec2 k=abs(fract(p/10.)-.5)*10.;float cr=(1.-smoothstep(.08,.08+fwidth(p.x),min(k.x,k.y)))*step(max(k.x,k.y),.9);
        float fa=mix(1.,.68,smoothstep(12.,46.,length(p-vec2(clamp(p.x,45.7,W-45.7),45.7))));float ar=length(p-act.xy),ag=act.z*exp(-ar*ar*.012);
        vec3 c=ice*((g*.030+s*.004+cr*.075)*fa+(g*.17+s*.035+cr*.12+.022)*ag)*in1;
        c+=ice*(exp(-abs(d)*7.)*.15+exp(-abs(d)*1.1)*.03)+ice*in1*exp(d*.16)*.015;
        vec4 a=smoothstep(.34+fw*.5,.1,abs(vec4(p.y,M-p.y,p.x,W-p.x)-10.))*step(.5,ed)*in1;
        for(int i=0;i<4;i++){vec3 e=ed[i]<1.5?c0:ed[i]<2.5?c1:c2;c=mix(c,e*.8,a[i]*.7);}
        for(int i=0;i<3;i++){float r=length(p-fp[i].xy);c+=fc[i]*fp[i].w*(1./(1.+r*r*.035)+.0*r)*(.10+.55*g)*in1;}
        // fine dust lies in the sheet: every lamp shows it, in torn shreds, strongest close by
        {vec3 s=vec3(0.);for(int i=0;i<10;i++){if(i>=lpN)break;vec2 e=p-lpW[i].xy;float f=lpW[i].w/(lpW[i].w+dot(e,e)*1.1);s+=lpC[i]*f*f*f;}float du=ns(p*.17+3.)*.55+ns(p*.45)*.3+ns(p*1.3)*.15;c+=s*(.022+.27*smoothstep(.40,.80,du)+.10*g)*in1;}
        gl_FragColor=vec4(c*dm.x,in1*dm.y);
        #include <colorspace_fragment>
      }`});m.extensions={derivatives:true};
  const gp=new THREE.Mesh(new THREE.PlaneGeometry(W0+O*2,M+O*2),m);gp.geometry.translate(W0/2,M/2,0);gp.rotation.x=-Math.PI/2;gp.position.set(0,.03,M);gp.renderOrder=-3;g.add(gp);V3.plate=gp;
  shadowPl=new THREE.Mesh(new THREE.PlaneGeometry(W0,M),new THREE.ShadowMaterial({color:0x02030a,opacity:.22,depthWrite:false}));shadowPl.rotation.x=-Math.PI/2;shadowPl.position.set(W0/2,.05,M/2);shadowPl.receiveShadow=true;shadowPl.renderOrder=-2;g.add(shadowPl);return g};
X.aim=function(){const k=V3.key,c=MATX/20;k.target.position.set(c,0,MID);k.position.copy(k.target.position).addScaledVector(X.sun.dir,130);k.shadow.normalBias=.09;k.shadow.bias=-.0016;k.updateMatrixWorld();k.target.updateMatrixWorld();const s=k.shadow.camera,d=MATX>MAT?105:62;Object.assign(s,{left:-d,right:d,top:62,bottom:-62,near:20,far:MATX>MAT?320:240});s.updateProjectionMatrix();if(bg)bg.material.uniforms.mid.value.x=c};
// ---- rocks hang IN the sheet: every rock is pulled into the exact outline the rules measure (rockPoly), drawn as a thin warm line; the upper half is flat enough for ships, the lower half goes on below
const GET=['getX','getY','getZ','getW'];
const polyR=(o,P)=>a=>{const dx=Math.cos(a),dy=Math.sin(a);let m=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],px=p.x-o.x,py=p.y-o.y,ex=q.x-p.x,ey=q.y-p.y,D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)continue;const t=(px*ey-py*ex)/D,u=(px*dy-py*dx)/D;if(t>0&&u>=0&&u<=1)m=Math.max(m,t)}return m/10};
X.rock=function(m,o){m=X.recut(m,o);const g=new THREE.Group(),N=48,sil=new Float32Array(N),R=polyR(o,rockPoly(o)),parts=[];m.position.set(0,0,0);m.rotation.y=o.rot||0;m.updateMatrixWorld(true);
  const bx=new THREE.Box3().setFromObject(m),c=bx.getCenter(V(0,0,0)),hh=(bx.max.y-bx.min.y)/2||1,ang=(x,z)=>((Math.atan2(-z,x)/6.28318+1)%1)*N;
  m.traverse(x=>{if(!x.isMesh)return;const src=x.geometry,geo=new THREE.BufferGeometry();if(src.index)geo.setIndex(src.index);for(const k in src.attributes){const A=src.attributes[k],f=new Float32Array(A.count*A.itemSize);for(let i=0;i<A.count;i++)for(let j=0;j<A.itemSize;j++)f[i*A.itemSize+j]=A[GET[j]](i);geo.setAttribute(k,new THREE.BufferAttribute(f,A.itemSize))}
    geo.applyMatrix4(x.matrixWorld);geo.translate(-c.x,-c.y+hh*.12,-c.z);parts.push([geo,x.material]);const P=geo.attributes.position;for(let i=0;i<P.count;i++){const a=Math.floor(ang(P.getX(i),P.getZ(i)))%N,d=Math.hypot(P.getX(i),P.getZ(i));if(d>sil[a])sil[a]=d}});
  let mx=0;sil.forEach(v=>mx=Math.max(mx,v));const S=sil.map((v,i)=>Math.max(mx*.35,(sil[(i+N-1)%N]+2*v+sil[(i+1)%N])/4)),mean=S3(o.r)*.8;
  for(const [geo,mat] of parts){const P=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=ang(x,z),i0=Math.floor(a)%N,f=a-Math.floor(a),k=R(a/N*6.28318)/(S[i0]*(1-f)+S[(i0+1)%N]*f),ky=(y>0?2.2:mean*1.2)/hh;
      P.setXYZ(i,x*k,y*ky+(y>0?.35*Math.min(1,y*ky*4):0)/* above the arcs, which lie at .3 */,z*k)}/* the light still sees the round stone: its own directions stay */
    geo.computeBoundingSphere();const q=new THREE.Mesh(geo,stone(mat));q.castShadow=q.receiveShadow=true;g.add(q)}
  g.position.copy(W(o.x,o.y,.12));return g};
// ---- a torn piece of a hull: bent skin with a ragged rim and real thickness, on its back what held it: two ribs, a stringer, a broken pipe. About 1 long
const SH={};X.shard=function(seed){if(SH[seed])return SH[seed];const R=rng(seed*97+5),p=[],k=[],tri=(...q)=>{for(const v of q)p.push(...v)},quad=(a,b,c,d)=>tri(a,b,c,a,c,d),nx=5,nz=4,bend=.25+R()*.5,twist=(R()-.5)*.6,rag=[...Array(24)].map(()=>R());
  const at=(i,j,y)=>{let x=i/nx-.5,z=(j/nz-.5)*.72;const e=(i===0||i===nx||j===0||j===nz);if(e){const r=rag[(i*5+j*7)%24];x*=.62+.62*r;z*=.62+.62*rag[(i*3+j*11+5)%24]}return [x*1.15,x*x*bend-.06+x*z*twist+(e?(rag[(i+j*3)%24]-.5)*.10:0)+y,z]};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(i===nx-1&&j===0||i===0&&j===nz-1&&seed%2)continue;/* bitten out */quad(at(i,j,.03),at(i,j+1,.03),at(i+1,j+1,.03),at(i+1,j,.03));quad(at(i,j,-.03),at(i+1,j,-.03),at(i+1,j+1,-.03),at(i,j+1,-.03))}
  for(let i=0;i<nx;i++)for(const j of [0,nz])quad(at(i,j,-.03),at(i,j,.03),at(i+1,j,.03),at(i+1,j,-.03));for(let j=0;j<nz;j++)for(const i of [0,nx])quad(at(i,j,-.03),at(i,j,.03),at(i,j+1,.03),at(i,j+1,-.03));
  const bar=(a,b,w)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A).normalize(),s=V(0,1,0).cross(d);if(s.lengthSq()<.01)s.set(1,0,0);s.normalize().multiplyScalar(w);const u=d.clone().cross(s),c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([m,n])=>[A,B].map(Q=>Q.clone().addScaledVector(s,m).addScaledVector(u,n).toArray()));for(let i=0;i<4;i++){const q=c[i],r=c[(i+1)%4];quad(q[0],r[0],r[1],q[1])}quad(c[0][1],c[1][1],c[2][1],c[3][1]);quad(c[3][0],c[2][0],c[1][0],c[0][0])};
  for(const x of [-.22,.12])bar([x,-.08+x*x*bend,-.34-R()*.1],[x+.03,-.09+x*x*bend,.30+R()*.18],.022);bar([-.46,-.10+.1*bend,.06],[.40+R()*.25,-.11,.02],.017);bar([-.30,-.03,-.16],[-.62-R()*.2,-.16-R()*.1,-.20],.024);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const n=p.length/3,uv=[];for(let i=0;i<n;i++)uv.push(p[i*3]*.6+seed*.37,p[i*3+2]*.6);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return SH[seed]=g};
let scrapM=null;X.scrap=()=>{if(!scrapM){const H=hullMaps();scrapM=X.lit(new THREE.MeshStandardMaterial({color:0xffffff,map:H.col,roughnessMap:H.rough,normalMap:H.nor,metalness:.45,roughness:.9,envMapIntensity:.5,side:THREE.DoubleSide}))}return scrapM};
// a field of wreckage: torn plates in three shapes, the big ones low, small ones between; the edge of the field is the edge of the rule
X.debris=function(o){const g=new THREE.Group(),r=S3(o.r),R=rng(Math.round(o.x*3+o.y*7)|1),O=new THREE.Object3D(),col=C(0);for(let s=0;s<3;s++){const n=[7,9,12][s],im=new THREE.InstancedMesh(X.shard(s+1),X.scrap(),n);for(let i=0;i<n;i++){const a=(i*3+s)*2.4,d=r*Math.sqrt((i+.5)/n)*.86,w=r*[.62,.40,.20][s]*(.75+.5*R());O.position.set(Math.cos(a)*d,-.5-R()*1.6+s*.5,Math.sin(a)*d);O.rotation.set((R()-.5)*1.5,R()*6.28,(R()-.5)*1.5);O.scale.setScalar(w);O.updateMatrix();im.setMatrixAt(i,O.matrix);const b=.09+R()*.15;col.setRGB(b,b*1.02,b*1.08);if(R()<.2)col.set(0x3a1a10);im.setColorAt(i,col)}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}g.position.copy(W(o.x,o.y,.3));return g};
// the dead ship: dark plates that catch the sun, deeper than today's flat one, a few embers still alive inside
X.wreck=function(old,o){const H=hullMaps(),g=new THREE.Group(),R=rng(5),L=S3(WRECK.l),w=S3(WRECK.w),steel=new THREE.MeshStandardMaterial({color:0x5b6b80,map:H.col,roughnessMap:H.rough,normalMap:H.nor,roughness:.95,metalness:.35,envMapIntensity:.45}),dark=new THREE.MeshStandardMaterial({color:0x15120f,roughness:1,metalness:.2,envMapIntensity:.15});
  const box=[],O=new THREE.Object3D(),add=(x,y,z,a,b,c,col,rx,ry,rz)=>{O.position.set(x,y,z);O.rotation.set(rx||0,ry||0,rz||0);O.scale.set(a,b,c);O.updateMatrix();box.push([O.matrix.clone(),col])},mix3=(a,b,k)=>C(a).lerp(C(b),k).getHex(),tone=(x,rust)=>{const t=Math.exp(-Math.pow((x-.6)/2.1,2));/* burnt black towards the break */return mix3(mix3(R()<.5?0x7d8590:0x5d646d,0x7a4226,rust),0x1d1815,t*.8)};
  const NX=11,NZ=6,dx=2*L/NX,dz=2*w/NZ;
  for(let j=0;j<NZ;j++){const z=-w+dz*(j+.5),mid=j>1&&j<4,h=[.62,.95,1.3,1.3,.95,.62][j],rust=.08+.75*Math.pow(R(),2);let x=-L;while(x<L-.05){const n=Math.min(L-x,dx*(.6+R()*2.2)),cx=x+n/2;x+=n;const broke=Math.abs(cx-.6)<(mid?1.7:.8);if(broke||R()<.07)continue;const lose=Math.abs(cx-.6)<3.2&&R()<.6;
      add(cx,h+(lose?.15:0),z,n*.97,.14,dz*.95,j===1?mix3(tone(cx,rust),0xb06a34,.5):tone(cx,rust),lose?(R()-.5)*.3:0,lose?(R()-.5)*.16:0,lose?(cx>.6?.2:-.2)*R():0);
      for(let k=0;k<n/1.1;k++)if(R()<.55)add(cx+(R()-.5)*n*.8,h+.16,z+(R()-.5)*dz*.5,.15+R()*.8,.2+R()*.25,.12+R()*.4,tone(cx,.15),0,0,0)}}
  for(let i=0;i<NX;i++){const x=-L+dx*(i+.5);for(const d of [-1,1]){add(x,.0,d*(w-.08),dx*.97,1.1,.14,tone(x,.3));add(x,-1.3,d*(w-.5),dx*.97,1.9,.14,tone(x,.4),d*.42)}add(x,.35,0,.13,.8,w*1.9,0x3a322c)}
  /* the belly: rows of plates round a keel, gaps where they are gone, a fin and a row of ribs */for(let j=0;j<6;j++){const a=.25+j*(Math.PI-.5)/5;for(let x=-L;x<L-.05;){const n=Math.min(L-x,dx*(.7+R()*1.9)),cx=x+n/2;x+=n;if(Math.abs(cx-.6)<1.1||R()<.10)continue;add(cx,-Math.sin(a)*w*.60-.05,Math.cos(a)*w*.97,n*.96,.16,w*.52,tone(cx,.12+.3*R()),Math.PI/2-a+(R()-.5)*.05)}}for(let i=0;i<9;i++)add(-L+.6+i*(2*L-1.2)/8,-w*.62,0,.22,.5,w*.5,0x2c2824);add(-L*.55,-w*.80,0,L*.5,.9,.22,0x39363a,0,0,-.10);for(const d of [-1,1])add(-L+.25,.0,d*w*.48,.5,1.5,w*.62,0x34333a);
  for(let k=0;k<5;k++)add(.6+(R()-.5)*2.2,.6+R()*.4,(R()-.5)*w*1.4,1.2+R()*1.6,.09,.1,0x6a4030,0,(R()-.5)*.9,(R()-.5)*.5);
  for(let k=0;k<4;k++)add((R()-.5)*L,1.0+R()*.5,(R()-.5)*w,1.0+R(),.08,.6,0x5c5450,R(),R()*3,R()*.6);
  /* no plain box: every plate has cut corners and a bevel */const bg0=(()=>{const c=.14,sh=new THREE.Shape([[-.5+c,-.5],[.5-c*.5,-.5],[.5,-.5+c],[.5,.5-c*.6],[.5-c,.5],[-.5+c*.4,.5],[-.5,.5-c],[-.5,-.5+c*.7]].map(q=>new THREE.Vector2(...q))),e=new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:true,bevelThickness:.15,bevelSize:.045,bevelOffset:-.045,bevelSegments:1});e.rotateX(-Math.PI/2);e.translate(0,-.35,0);return e})(),im=new THREE.InstancedMesh(bg0,steel,box.length);box.forEach(([m,c],i)=>{im.setMatrixAt(i,m);im.setColorAt(i,C(c))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im);
  const kg=new THREE.CylinderGeometry(w*.90,w*.90,2*L*.95,14,1,false,0,6.2832);kg.rotateZ(Math.PI/2);kg.scale(1,.40,1);const core=new THREE.Mesh(kg,dark);core.position.y=-.8;core.receiveShadow=true;g.add(core);
  const bells=new THREE.InstancedMesh(new THREE.CylinderGeometry(.62,.95,1.5,14,1,true).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0x5c5450,roughness:.6,metalness:.8,envMapIntensity:.8,side:THREE.DoubleSide}),3);[-1,0,1].forEach((k,i)=>{O.position.set(-L+.7,.55,k*w*.55);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();bells.setMatrixAt(i,O.matrix)});bells.castShadow=true;g.add(bells);
  /* torn skin stands up round the break and hangs loose along the flanks */for(let s=0;s<3;s++){const n=9,sk=new THREE.InstancedMesh(X.shard(s+1),X.scrap(),n);for(let i=0;i<n;i++){const br=i<8;O.position.set(br?.6+(R()<.5?-1:1)*(1.+R()*1.1):(R()-.5)*L*1.9,.5+R()*.8,(R()-.5)*w*1.9);O.rotation.set((R()-.5)*2,R()*6.28,(R()-.5)*2.2);O.scale.setScalar(br?1.5+R()*2.2:.9+R());O.updateMatrix();sk.setMatrixAt(i,O.matrix);const b=.07+R()*.14;sk.setColorAt(i,C(0).setRGB(b,b*.97,b*.95))}sk.castShadow=sk.receiveShadow=true;sk.frustumCulled=false;g.add(sk)}
  for(let i=0;i<4;i++){const s=glow(i%2?0xff4a18:0xff9a3a,1.3+R()*1.6,.6);s.position.set((R()-.5)*L*.7,.7,(R()-.5)*w);g.add(s)}
  const t=new THREE.Group();t.add(g);g.rotation.y=o.rot;t.position.copy(W(o.x,o.y,.05));return t};
// the owner's rocks keep their form and their colour picture; craters in two sizes with a raised rim, grit, broken edges, pale dust on top and in the bowls are worked out in the stone itself
const ST2=new Map();function stone(m){if(!ST2.has(m)){const c=m.clone(),P=n=>X.pass(n)?'1.':'0.';c.normalMap=null;c.roughnessMap=c.metalnessMap=c.aoMap=null;c.metalness=0;c.roughness=1;c.envMapIntensity=X.pass(8)?.10:0;if(c.color)c.color.multiplyScalar(1.2);
  c.onBeforeCompile=h=>{h.uniforms.nk=X.nearK;h.vertexShader='varying vec3 vRo,vUp;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRo=position+modelMatrix[3].xyz*.37;vUp=normal;');
   h.fragmentShader='uniform float nk;varying vec3 vRo,vUp;vec2 rG;float rBowl,rFine;'+NOISE.replace('float h3(','float h3(')+`
   // bowls: the nearest place in every cell of a grid, x = height, y = how deep inside
   vec2 crat(vec3 p){vec3 i=floor(p-.5),f=p-i;vec2 o=vec2(0.);for(int k=0;k<8;k++){vec3 g=vec3(float(k&1),float((k>>1)&1),float(k>>2)),c=g+.5+(vec3(h3(i+g),h3(i+g+17.3),h3(i+g+41.7))-.5)*.55;float r=.22+.36*h3(i+g+5.1)*h3(i+g+63.),d=length(f-c)/r;o.x+=r*(d<1.?(d*d-1.)*.55:0.)+r*.24*exp(-pow((d-1.05)*3.6,2.));o.y=max(o.y,1.-smoothstep(.2,1.,d));}return o;}\nfloat crk(vec3 p){return 1.-smoothstep(.0,.045,abs(vn(p*.62+3.)-.5+(vn(p*2.3)-.5)*.16));}
   float RH(vec3 p,float fw){float l=dot(p,vec3(.32,1.05,.21))*1.7+vn(p*.55)*2.2,s=fract(l);return (smoothstep(.0,.22,s)-smoothstep(.55,1.,s))*.018-crk(p)*.03*smoothstep(.5,.62,vn(p*.4+11.))+crat(p*.62+9.).x*.30*(1.-smoothstep(.25,.7,fw))+(vn(p*1.1)-.5)*.22+(vn(p*3.7)-.5)*.13*(1.-smoothstep(.15,.5,fw))+nk*((vn(p*9.)-.5)*.055*(1.-smoothstep(.05,.2,fw))+(vn(p*23.)-.5)*.022*(1.-smoothstep(.02,.08,fw))+crat(p*2.1+4.).x*.10*(1.-smoothstep(.08,.3,fw)));}\n`+h.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   {float fw=length(fwidth(vRo)),fi=1.-smoothstep(.10,.35,fw);vec2 a=vec2(0.),b=crat(vRo*.62+9.);float ck=crk(vRo);float n1=fb(vRo*.55,4),n2=vn(vRo*3.1),n4=mix(.5,vn(vRo*11.),fi);rFine=n4;rBowl=max(a.y,b.y*.7);
   float h0=RH(vRo,fw);rG=vec2(RH(vRo+dFdx(vRo),fw)-h0,RH(vRo+dFdy(vRo),fw)-h0);
   float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 s=mix(vec3(.105,.088,.078),vec3(.215,.165,.125),smoothstep(.32,.66,n1));s=mix(s,vec3(.075,.082,.098),smoothstep(.5,.72,vn(vRo*.8+30.)));s*=.80+.8*n2*n4;
   diffuseColor.rgb=mix(vec3(.15,.125,.108),mix(s,diffuseColor.rgb*.42,.45)*(.80+.5*min(lum,.6))*(1.-.30*ck),${P(2)});
   float du=smoothstep(.35,.95,vUp.y*.75+rBowl*.35+(n2-.5)*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.235,.205,.18)*(.8+.4*n4),du*.5*${P(2)});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1)))*vec3(1.05,1.,.95),.6);diffuseColor.rgb*=1.-.40*rBowl*(1.-du*.5)*${P(5)};/* seen close by it is dark stone: grit, veins, pale dust only in the bowls */{float g5=mix(.5,vn(vRo*31.),1.-smoothstep(.02,.07,fw)),v5=smoothstep(.56,.70,vn(vRo*vec3(1.3,4.7,1.9)+8.));vec3 cl=mix(vec3(.98,.95,.92),vec3(.74,.86,1.05),vn(vRo*.35+60.));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*cl*(.30+.34*n4+.22*g5)*(1.-.45*v5),nk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.,.98,.96),.55*nk);}}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(rG.x*r1+rG.y*r2);normal=normalize(abs(det)*normal-gr*(.46+.40*nk)*${P(3)});}`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(.6,.80+.2*rFine,${P(4)});`)
   .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,vec3(.035,.10,.24),nk*.28*smoothstep(40.,110.,vViewPosition.z));/* the air of the world lies over what is far */\n#include <opaque_fragment>')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float e=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=(diffuseColor.rgb*vec3(.24,.32,.44)*.30+diffuseColor.rgb*vec3(.5,.8,1.2)*smoothstep(.45,1.,e)*1.3*${P(10)})*(1.-.85*nk);}`)};
  c.customProgramCacheKey=()=>'xwf-stone4';ST2.set(m,X.lit(c,'.6'))}return ST2.get(m)}
let peb=null,gid=null,line=null,lid=null;
function places(){gid=V3.gid;const R=rng(41),P=(G&&G.rocks||[]).filter(o=>!o.sat);
  // a dark lid inside every rock: no arc or line on the sheet can shine through its cracks
  {const f=[];for(const o of P)if(!o.wreck&&!o.deb){const Q=rockPoly(o),c=W(o.x,o.y,.36),q=p=>W(o.x+(p.x-o.x)*.95,o.y+(p.y-o.y)*.95,.36);Q.forEach((p,i)=>f.push(...c,...q(p),...q(Q[(i+1)%Q.length])))}
    if(lid){V3.mat.remove(lid);lid.geometry.dispose()}const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(f,3));lid=new THREE.Mesh(lg,X.dk||(X.dk=new THREE.MeshBasicMaterial({color:0x0b0807,side:THREE.DoubleSide})));lid.frustumCulled=false;V3.mat.add(lid)}
  const v=[],k=[],w=.16;for(const o of P){const Q=rockPoly(o),n=Q.length,c=Q.reduce((a,q)=>({x:a.x+q.x/n,y:a.y+q.y/n}),{x:0,y:0}),out=(q,d)=>{const l=Math.hypot(q.x-c.x,q.y-c.y);return W(q.x+(q.x-c.x)/l*d*10,q.y+(q.y-c.y)/l*d*10,.09)};
    for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n];for(const [d0,d1,k0,k1] of [[-w*.4,w*.6,1,1],[w*.6,.8,.16,0]]){const A=out(a,d0),B2=out(b,d0),D=out(b,d1),E=out(a,d1);v.push(...A,...B2,...D,...A,...D,...E);k.push(k0,k0,k1,k0,k1,k1)}/* fine dust round every rock: the star shines through it, strongest on the far side from the eye of the star */if(X.pass(7)){const l0=V3.post?1:.45,l=(q)=>{const x=q.x-c.x,y=q.y-c.y,n=Math.hypot(x,y)||1;return l0*(.01+.40*Math.max(0,(x/n*X.sun.dir.x-y/n*X.sun.dir.z)/Math.hypot(X.sun.dir.x,X.sun.dir.z)))},la=l(a),lb=l(b),A=out(a,.1),B2=out(b,.1),M1=out(a,1.1),M2=out(b,1.1),D=out(b,3.4),E=out(a,3.4);v.push(...A,...B2,...M2,...A,...M2,...M1,...M1,...M2,...D,...M1,...D,...E);k.push(la,lb,lb*.42,la,lb*.42,la*.42,la*.42,lb*.42,0,la*.42,0,0)}}}
  if(line){V3.mat.remove(line);line.geometry.dispose()}const lg3=new THREE.BufferGeometry();lg3.setAttribute('position',new THREE.Float32BufferAttribute(v,3));lg3.setAttribute('color',new THREE.Float32BufferAttribute(k.flatMap(x=>[x,x*.7,x*.42]),3));
  line=new THREE.Mesh(lg3,X.lm||(X.lm=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.11,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})));line.renderOrder=-1;line.frustumCulled=false;V3.mat.add(line);
  if(!peb){peb=new THREE.InstancedMesh(rockGeo(1,9,1,null),X.lit(new THREE.MeshStandardMaterial({color:0x4d443c,roughness:1,metalness:0,envMapIntensity:.2,flatShading:true})),120);peb.frustumCulled=false;V3.scene.add(peb)}
  const o3=new THREE.Object3D();let n=0;for(const o of P)for(let i=0;i<9&&n<120;i++){const a=R()*6.283,r=(o.wreck?5:S3(o.r))*(.75+R()*.42),s=.1+R()*R()*.42,p=W(o.x,o.y,-1.2-R()*3.4);o3.position.set(p.x+Math.cos(a)*r,p.y,p.z+Math.sin(a)*r);o3.rotation.set(R()*6,R()*6,R()*6);o3.scale.set(s,s*.7,s*.85);o3.updateMatrix();peb.setMatrixAt(n++,o3.matrix)}
  peb.count=n;peb.instanceMatrix.needsUpdate=true}
// ---- guides keep their meaning, in the bright partner of today's dark ink
const INK={0x24324f:0xcfe6ff,0x0a7a3c:0x35e07c,0xc3142a:0xff4a52,0xe08a00:0xffb52e,0x1457d9:0x58a6ff,0xd3182c:0xff6a4a,0x16904a:0x4be08a};X.ink=c=>typeof c==='number'&&INK[c]!==undefined?INK[c]:c;
{const s=document.createElement('style');s.textContent='.bfp.g{stroke:#35e07c!important}.bfp.w{stroke:#cfe6ff!important}.bfp.r{stroke:#ff4a52!important}'+
  /* fewer and smaller boxes over the battle: a narrow tray of dice, plain plates, a thin line of aim */
  'html.xwf.bf-wide #bfdice.slim{width:350px;padding:8px 12px;border-width:1px;background:rgba(10,14,28,.86);gap:4px;box-shadow:none}html.xwf.bf-wide #bfdice.slim :is(.die,.die svg){width:42px;height:45px}html.xwf.bf-wide #bfdice.slim .dice{flex-wrap:nowrap;min-height:0}html.xwf.bf-wide #bfdice.slim .dice:has(.dw:nth-child(6)) :is(.die,.die svg){width:32px;height:35px}html.xwf.bf-wide #bfdice.slim .bfd-r{grid-template-columns:86px 1fr}html.xwf.bf-wide #bfdice.slim .dw em{font-size:14px}html.xwf.bf-wide #bfdice.slim .bfd-r .who{font-size:14px}html.xwf.bf-wide #bfdice.slim .bfd-r .who b{font-size:16px}html.xwf.bf-wide #bfdice.slim .bfd-out,html.xwf.bf-wide #bfdice.slim .bfd-out b{font-size:18px!important}'+
  'html.xwf.bf #tags .tag{background:rgba(8,11,22,.72);border-width:2px 0 0;box-shadow:none}html.xwf .bfshot.fire{stroke-width:2.5;opacity:.8;filter:none;stroke-dasharray:7 7;animation:none}'+
  'html.xwf .bfp.ghost{stroke:#bcd6ff;opacity:.95}html.xwf .bfp.ghost.g{stroke:#46f08a}html.xwf .bfp.ghost.r{stroke:#ff6b6b}'+
  'html.xwf #tags .pop{animation-timing-function:cubic-bezier(.8,0,1,.6);background:rgba(8,11,22,.8);border-width:1px;padding:3px 8px}html.xwf.ph:not(.bf-wide) #tags .pop{font-size:16px!important;padding:2px 6px}'+
  'html.xwf #bftap{gap:8px;box-sizing:border-box;padding:0 8px}html.xwf #bftap button{border-image:none!important;border:1px solid #59627e!important;padding:0 12px!important;border-radius:12px;background:#1b2547;color:#f2f5ff;min-width:0;text-shadow:none}html.xwf #bftap .bfgo{flex:0 1 230px;background:#f26a1b;border-color:#ffb070;color:#fff}'+
  'html.xwf.bf-wide #bfside section.y{bottom:0;padding-bottom:36px}';document.head.appendChild(s)}
// ---- flashes: plate, hulls and rocks answer to the same list; light() is a pure function of place and time
const FL=[];
X.flash=function(x,z,col,pw,t,gun){const n=FL.filter(f=>t-f.t<1&&f.full).length,calm=reduceMotion(),full=n<2;FL.push({x,z,c:C(col),p:pw*(full?1:.3)*(calm?.3:1),t,full,gun:gun||0});if(FL.length>12)FL.shift();V3.flashT=Math.max(V3.flashT||0,.01)};
const fade=(f,t)=>{const k=(t-f.t)/.7;return k<0||k>1?0:f.p*Math.pow(1-k,1.6)*(X.nearK?1-(f.gun?.86:f.p<2?.62:.35)*X.nearK.value:1)/* near by the light of one's own guns must not wash the paint away */};
X.fl=t=>FL.map(f=>({x:f.x,z:f.z,c:f.c,k:fade(f,t)})).sort((a,b)=>b.k-a.k).slice(1,4);/* the strongest one is the point light itself */
X.light=function(x,z,t){const M=MOODS[X.mood],l=Math.hypot(...M.at),w=Math.max(0,Math.min(1,.5+((x-MID)*M.at[0]-(z-MID)*M.at[1])/l/110))/* 1 on the side of the glow */,a=C(M.cold).multiplyScalar(.10*(1-w)).add(C(M.ramp[2]).multiplyScalar(.14*w));
  for(const f of FL){const k=fade(f,t);if(k)a.add(f.c.clone().multiplyScalar(k/(1+((x-f.x)**2+(z-f.z)**2)*.03)))}return {r:a.r,g:a.g,b:a.b}};
// ---- the guard of the loop: one unfinished picture on the card at most, ten a second at rest, none on a hidden page, fewer points and then a lower level when it stays slow
const GD={last:0,sync:null,at:0,slow:0,n:0,px:1,timer:0,left:false};X.guard=GD;
X.cap=v=>Math.min((v===1.5?2:v)*GD.px,Math.sqrt(2.1e6/Math.max(1,(V3.w||innerWidth)*(V3.h||innerHeight))));
X.gate=function(now){if(GD.left||document.hidden)return false;const gl=V3.r.getContext();if(gl.isContextLost())return false;
  if(!V3.busy&&now-GD.last<104)return false;
  if(GD.sync){if(now-GD.at<2000&&gl.getSyncParameter(GD.sync,gl.SYNC_STATUS)!==gl.SIGNALED)return false;gl.deleteSync(GD.sync);GD.sync=null}
  const d=now-GD.last;GD.last=now;if(V3.busy&&GD.was&&d<1500){GD.n++;GD.slow+=d;if(GD.n>=45){if(GD.slow/GD.n>40)X.slower();GD.n=GD.slow=0}}GD.was=V3.busy;return true};
X.drawn=function(){const gl=V3.r.getContext();if(gl.fenceSync&&!GD.sync){GD.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);GD.at=performance.now();gl.flush()}};
X.slower=function(){if(V3.pinned||PH&&PH.testing)return;if(GD.px>.65){GD.px*=.8;setQuality(V3.q)}else if(V3.q!=='low'){GD.px=1;setQuality(V3.q==='high'?'medium':'low')}};
// size changes are gathered: only the last one within .12 s makes new pictures
X.sized=function(){if(!V3.w||GD.go)return true;clearTimeout(GD.timer);GD.timer=setTimeout(()=>{GD.go=1;try{resize3D()}finally{GD.go=0}},120);return false};
// leaving the page gives the card back; coming back out of the browser's memory starts afresh
window.addEventListener('pagehide',()=>{if(!V3.r||GD.left)return;GD.left=true;try{disposePost();rts.forEach(t=>t.dispose());if(world)world.dispose();V3.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of [].concat(o.material||[]))m.dispose()});V3.r.dispose();V3.r.forceContextLoss()}catch(e){}});
window.addEventListener('pageshow',e=>{if(e.persisted&&GD.left)location.reload()});
// ---- the sky for a near camera: everything far away (cloud, world, stars, cruiser) turns as one, so that a low view sees what the high one sees. Q turns a direction of the near view into one of the high view, P = the camera, O = where the high one stands
const _m4=new THREE.Matrix4(),_qi=new THREE.Quaternion(),_o=V(0,0,0),_one=V(1,1,1);
X.turnSky=function(Q,P,O,k){const u=bg.material.uniforms;u.rot.value.setFromMatrix4(_m4.makeRotationFromQuaternion(Q));u.eye.value.copy(O).sub(u.mid.value);_qi.copy(Q).invert();far.matrix.compose(_o.copy(O).applyQuaternion(_qi).negate().add(P),_qi,_one);far.matrixWorldNeedsUpdate=true;
  if(X.cruiser)X.cruiser.u.sun.value.copy(X.sun.dir).applyQuaternion(_qi);const pr=V3.r.getPixelRatio();dust.material.uniforms.pr.value=pr*(1-.75*k);const s=stars.material.uniforms;s.pr.value=pr*(1-.45*k);s.wc.value.copy(u.wc.value);s.wr.value=u.wr.value;s.eye.value.copy(O)};
// ---- hooks called from three3d.js
X.begin=function(sc,rim,rim2){V3.r.domElement.addEventListener('webglcontextrestored',()=>{baked='';GD.sync=null});V3.r.setClearColor(0x05070f,1);V3.r.toneMappingExposure=1.05;V3.key.intensity=X.sun.power;rim.intensity=.4;rim.position.set(MID-40,-30,MID-60);rim2.intensity=.7;rim2.position.set(MID+90,62,MID+40);X.L={warm:rim,cold:rim2};
  bg=new THREE.Mesh(new THREE.SphereGeometry(4000,24,16),bgMat());bg.position.set(MID,0,MID);bg.frustumCulled=false;bg.renderOrder=-10;sc.add(bg);stars=makeStars();stars.renderOrder=-9;far=new THREE.Group();far.matrixAutoUpdate=false;sc.add(far);far.add(stars);{const Rc=rng(313),n=150,cm=X.chips=new THREE.InstancedMesh(X.shard(2),new THREE.MeshStandardMaterial({color:0x3b3a40,roughness:.8,metalness:.3,envMapIntensity:.4,side:THREE.DoubleSide}),n),oc=new THREE.Object3D();for(let i=0;i<n;i++){oc.position.set(MID+(Rc()-.5)*150,(Rc()<.5?-1:1)*(4+Rc()*24),MID+(Rc()-.5)*150);oc.rotation.set(Rc()*6,Rc()*6,Rc()*6);oc.scale.setScalar(.12+Rc()*Rc()*Rc()*.9);oc.updateMatrix();cm.setMatrixAt(i,oc.matrix)}cm.frustumCulled=false;cm.visible=false;sc.add(cm)}/* near only: small wreckage of the war, gives depth and size */dust=makeDust(70);dust.renderOrder=4;sc.add(dust);if(X.opt('haze')&&X.pass(11)){shapes=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false/* its mist cut a hole into the cruiser's fire */,toneMapped:false}));shapes.frustumCulled=false;shapes.renderOrder=-8;far.add(shapes)}
  X.farBegin(far);
  const im=under=new THREE.InstancedMesh(rockGeo(1,5,2,null),new THREE.MeshStandardMaterial({color:0x3a3230,roughness:1,metalness:0,envMapIntensity:.25,flatShading:true}),64),R=rng(77),o=new THREE.Object3D();
  for(let i=0;i<64;i++){const y=-30-R()*110,s=.12+R()*R()*.5;o.position.set(MID+(R()-.5)*(190-y),y,MID+(R()-.5)*(150-y));o.rotation.set(R()*6,R()*6,R()*6);o.scale.set(s,s*(.6+R()*.4),s*(.7+R()*.5));o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;sc.add(im);X.aim()};
X.quality=function(ql){X.fan=V3.post?.7:1.7;X.dm.set(V3.post?.85:.44,V3.post?.5:.46);const lo=ql==='low';V3.hemi.intensity=lo?1.1:.13;bg.material.uniforms.two.value=lo?0:1;bg.material.uniforms.sat.value=V3.post?1.08:1.22;bg.material.uniforms.toe.value=V3.post?.035:.1;bg.material.uniforms.k.value=V3.post?.72:.75;if(!V3.post&&X.opt('deep')){bg.material.uniforms.toe.value=.2;bg.material.uniforms.k.value=.27}if(!X.pass(1)){V3.r.toneMapping=THREE.NoToneMapping;V3.key.intensity=1.6;V3.hemi.intensity=2.4}if(!X.pass(6))V3.key.castShadow=false;dust.visible=!lo;shadowPl&&(shadowPl.visible=!lo);const pr=V3.r.getPixelRatio();stars.material.uniforms.pr.value=dust.material.uniforms.pr.value=pr;X.mood=moodNow();bake()};
X.tick=function(t,reduce){if(shapes){const k=X.near&&X.near.on?X.near.k:0;shapes.visible=k<.98;shapes.material.opacity=1-k}/* made for the high view: near by they were rocks of blue glass before the planet */if(!(X.near&&X.near.on))bg.material.uniforms.eye.value.copy(V3.camera.position).sub(bg.material.uniforms.mid.value);X.lamps(t);if(!X.print&&V3.mat)for(const o of V3.mat.children)if(o!==V3.plate&&o.material&&o.material.isMeshBasicMaterial&&o.material.map){X.print=o;o.material.blending=THREE.AdditiveBlending;o.material.opacity=.02}/* the owner's floor painting stays: a breath of light on the sheet */
  const m=moodNow();X.mood=m;bake();/* works only when mood, level or upright/wide changed */
  if(V3.gid!==gid&&G)places();
  {const a=V3.gridMat.uniforms.act.value,id=G&&(G.phase!=='plan'&&G.cur||typeof UI!=='undefined'&&UI.sel),m=id&&V3.ships[id];if(m&&m.visible){a.x=m.position.x;a.y=91.4-m.position.z}a.z+=((m&&m.visible?1:0)-a.z)*(reduce?1:.12)}
  if(!reduce){dust.material.uniforms.t.value=t;bg.material.uniforms.drift.value=Math.sin(t*.02)*.012;if(X.yardDrift)X.yardDrift(bg.material.uniforms.drift.value)}
  const now=FL.map(f=>[f,fade(f,t)]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]),u=V3.gridMat.uniforms,L=V3.flashL;
  const own=L.intensity;for(let i=0;i<3;i++){const a=now[i];if(a){u.fp.value[i].set(a[0].x,91.4-a[0].z,0,a[1]);u.fc.value[i].copy(a[0].c)}else if(own>0&&(i===2||!now.length&&i===0)){u.fp.value[i].set(L.position.x,91.4-L.position.z,0,Math.min(1.4,own/1600)*(reduce?.3:1));u.fc.value[i].copy(L.color)}else u.fp.value[i].w=0}
  if(now.length&&now[0][1]*1500>own){L.position.set(now[0][0].x,7,now[0][0].z);L.color.copy(now[0][0].c);L.intensity=now[0][1]*2000}};
})(window.XWF);
