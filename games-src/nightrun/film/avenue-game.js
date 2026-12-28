// The avenue of the still scene (still*.js) as the place of the real flight, with ship and enemies IN it. Only with ?sky=avenue (parts/render/film.js); without it nothing here runs.
//   Same calls as CITY (city.js): make, draw, front, light, flash, quality, size, mood, at. Shots, sparks, wrecks and all rules stay with the game.
//   body(a): actor.js and actor-fleet.js hand over the pose of every whole ship; draw() puts them into the street before glow, rain and film curve, so they wear its light.
//   Order: small mirrored city | city, cars, road, sky | short blur along the flight | quiet lane | ship shadows | ships, flames, spray | glow | rain | film curve. One context, no loop of its own.
(function(){
// px share of the pixels of the street (ships are always drawn in full), low = simple walls, mir = mirror picture 1/n (0 = none), n = samples of the blur, bl = sizes of glow, rain = drops, sh = ships with a shadow, aa = samples at the edges
const STEPS=[{px:1,low:0,mir:4,n:12,bl:6,rain:9000,sh:16,aa:4},{px:.75,low:0,mir:4,n:8,bl:5,rain:6000,sh:8,aa:4},{px:.6,low:1,mir:6,n:6,bl:4,rain:3500,sh:4,aa:4},{px:.45,low:1,mir:0,n:4,bl:3,rain:1200,sh:0,aa:0}];
const AV={LAST:STEPS.length-1,PHONE:2,stat:{}},MPS={wide:.085,tall:.085},Q=Math.PI/180,BIG=1.2,TILE=512;let S=null;   // MPS: metres of avenue for one pixel of the game's scroll. BIG: ships in the picture against the game's size; hit boxes stay
const LOOK={name:'avenue',neon:[[.62,.84,1],[1,.66,.26],[.52,.60,.70]],lamp:[1,.80,.58]};   // the light on the owner's flat pictures (pick-ups, bosses): nearly white, so that they keep their own colours
AV.MOODS={};for(const k of['bank','ufer','docks','messe','athens'])AV.MOODS[k]=LOOK;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],app=(m,p,k)=>[0,1,2].map(i=>(m[i]*p[0]+m[3+i]*p[1]+m[6+i]*p[2])*k),add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const fr=x=>x-Math.floor(x),hsh=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const HEAD=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D S;`;
const BLUR=HEAD+`uniform vec3 rx,uy,fw,eye;uniform mat4 VP;uniform vec2 R;uniform float amt;
void main(){vec2 u=v*.5+.5;vec4 a=texture(S,u);vec3 P=eye+normalize(fw+rx*v.x+uy*v.y)*a.a;vec4 q=VP*vec4(P-vec3(0,0,amt),1);vec2 dl=q.xy/max(q.w,.5)*.5+.5-u;float l=length(dl*R);dl*=min(1.,.03*max(R.x,R.y)/max(l,1e-3));
 if(l<.7){o=a;return;}float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0);for(int i=0;i<N;i++)c+=min(texture(S,u+dl*((float(i)+j)/float(N)-.5)).rgb,vec3(9.));o=vec4(c/float(N),a.a);}`;
// NEAR: a small map of the play plane: a = something is here, the street behind it is calmer; rgb = light that engines and shots give to the haze
// the lane of the fight: a little darker and less coloured, signs in it bend; everything else shines. Red leans to orange, far from the pink of the enemy shots
const LANE=HEAD+`uniform sampler2D NEAR;uniform vec2 R;uniform float port,calm;uniform vec4 fl;uniform vec3 fc;
void main(){vec2 u=v*.5+.5;vec3 c=texture(S,u).rgb;vec2 d=(u-fl.xy)*vec2(R.x/R.y,1);float g=exp(-dot(d,d)*14.);c+=fc*fl.z*g*(.5+c);
 float lane=port>.5?smoothstep(.95,.3,abs(v.x)):smoothstep(1.,.35,abs(v.y+.05));vec4 nr=texture(NEAR,vec2(u.x,1.-u.y));float k=max(lane*calm,nr.a*.95);
 float rd=clamp((c.r-max(c.g,c.b))/max(c.r,.02),0.,1.);c.g+=c.r*.10*rd;c.b*=1.-.5*rd;float m=max(c.r,max(c.g,c.b));c*=mix(1.,1./(1.+1.5*m),k)*(1.-.42*k);float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l)*vec3(.92,.97,1.12),.3*k);
 c+=nr.rgb*nr.rgb*.16;o=vec4(c,1);}`;
// the hull of the still scene, for every model of the game: turning, swinging and waving parts, plates lost by a boss, lamps that flare before a shot
const HV=STILLGLSL.HULLV.replace('uniform mat4 VP;','uniform mat4 VP;uniform vec3 Cc[24];uniform float ph,arm,sd;').replace('vE=uE[m];','vE=uE[m];vE.rgb*=1.+arm*.9;')
 .replace(/if\(j\.w>\.5&&j\.w<1\.5\)\{.*?k=rot\(k,uA\[pt\]\.xyz,g\);\}/,`vec4 kk=uK[pt];vec3 ax=uA[pt].xyz;if(j.w>.5){float s=T*kk.x+kk.z+sd*6.283;if(j.w<2.5){float g=j.w<1.5?s:kk.y*sin(s);q=j.xyz+rot(q-j.xyz,ax,g);k=rot(k,ax,g);}else{float d=length(q-j.xyz);q+=ax*kk.y*d*sin(s-d*uA[pt].w+dot(p,vec3(2.1,0.,1.7)));}}
 if(kk.w>.5&&floor(ph)>=kk.w){float b=floor(ph)>kk.w?9.:fract(ph)*2.;if(b>1.35){gl_Position=vec4(2,2,2,1);return;}vec3 c=Cc[pt],z=normalize(vec3(.4,.7,.3));q=c+rot(q-c,z,b*4.)+vec3(-c.x*.35*b,1.6*b-4.6*b*b,2.*b);k=rot(k,z,b*4.);}`);
const cen=s=>s.replace(/(^|\n)(out|in) vec3 P,N,W,own;/,'$1centroid $2 vec3 P,N,W,own;');   // sampled inside the triangle: without it bright dots run along every edge
if(!/kk\.w/.test(HV))throw Error('avenue: hull text of still-glsl.js has changed');
// changes to the hull of the still scene. Each must find its text, otherwise the avenue does not start (and the old city flies on)
// plain paint in the ship's own colour where it is small, no speckle | less light from everywhere, the side away from the signs falls dark | a warm rim for every enemy | rotor discs hardly seen | no glare at the edges
const HF=[['uniform mat3 M;','uniform mat3 M;uniform float scale,lift;'],
 ['B*=mix(1.,.62,co);','B*=mix(1.,.62,co)*lift;'],
 ['B*=1.-.9*seam;','{float sm=smoothstep(.03,.11,fw);vec3 b0=vB.rgb;b0=max(mix(vec3(dot(b0,vec3(.33))),b0,1.3),0.);if(!lit)B=mix(B,b0*(.8+.35*ao),sm*(1.-.45*hero)*.85);}B*=1.-.9*seam;'],
 ['float shd=shade(normalize(N));D+=key*shd','float shd=shade(normalize(N));D*=.6;D+=key*shd'],
 ['pow(1.-nv,3.)*1.2*aa*rim','pow(1.-nv,2.2)*mix(.55,1.8,hero)*lift*aa*rim+vec3(1.,.44,.10)*pow(1.-nv,1.8)*1.1*(1.-hero)*smoothstep(-.5,.6,n.y)*aa*rim'],
 ['vec4(k*(.10+.10*s),.10+.08*s);return','vec4(k*.02*s,.03+.05*s);return'],
 ['o=vec4(min(c,vec3(30)),1);','o=vec4(clamp(c,0.,2.2),1);'],
 ['float chip=panel*','float chip=near*panel*'],
 ['nc=normalize(bmp(n,W,run','nc=normalize(bmp(n,W,near*run'],
 [/bmp\(n,W,/g,'bmp(n,W/scale,'],
 ['W+n*.07','W+n*.07*scale'],
 ['vec2(.00045,.00135)','vec2(.0005)']].reduce((s,[a,b])=>{const r=s.replace(a,b);if(r===s)throw Error('avenue: hull text not found: '+a);return r;},STILLGLSL.HULLF);
function camera(w,h,port){const c=port?{eye:[0,40,0],yaw:0,pitch:-34,fov:66,D:22}:{eye:[7.5,34,0],yaw:28,pitch:-19,fov:47,D:22},y=c.yaw*Q,p=c.pitch*Q;c.fw=[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
 const r=cross(c.fw,[0,1,0]),l=Math.hypot(...r);c.rt=r.map(k=>k/l);c.up=cross(c.rt,c.fw);c.ty=Math.tan(c.fov*Q/2);c.tx=c.ty*w/h;const n=.5,f=2700,A=(f+n)/(n-f),B=2*f*n/(n-f),M=c.VP=new Float32Array(16),row=(i,a,b)=>{for(let k=0;k<3;k++)M[k*4+i]=a[k];M[12+i]=b;};
 row(0,c.rt.map(k=>k/c.tx),-dot(c.rt,c.eye)/c.tx);row(1,c.up.map(k=>k/c.ty),-dot(c.up,c.eye)/c.ty);row(2,c.fw.map(k=>-k*A),dot(c.fw,c.eye)*A+B);row(3,c.fw,-dot(c.fw,c.eye));
 c.wpp=2*c.D*c.ty/h;c.at=(x,y,D=c.D)=>[0,1,2].map(i=>c.eye[i]+D*(c.fw[i]+c.rt[i]*(x/w*2-1)*c.tx+c.up[i]*(1-y/h*2)*c.ty));return c;}
AV.make=(gl,o)=>{const B=STILLWORLD.build;let s;try{STILLWORLD.build=n=>quiet(B(n));s=STILL.make(gl,{w:o.w,h:o.h,portrait:o.portrait,seed:23,bg:1});}finally{STILLWORLD.build=B;}if(!s)return null;
 S={gl,s,w:o.w,h:o.h,port:!!o.portrait,q:Math.max(0,Math.min(AV.LAST,o.quality|0)),near:[],fl:{t:-9,k:0,p:[0,0,0],c:[0,0,0],x:0,y:0},blur:{},s0:0};S.lane=s.mk('lane',STILLGLSL.FSV,LANE);S.hull=s.mk('ghull',cen(HV),cen(HF));S.shad=s.mk('gshad',HV,STILLGLSL.SHF);for(const n of new Set(STEPS.map(q=>q.n)))S.blur[n]=s.mk('blur'+n,STILLGLSL.FSV,BLUR.replace(/\bN\b/g,n));
 S.sm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,S.sm);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,TILE*4,TILE*4);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);S.sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,S.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,S.sm,0);
 S.v=camera(o.w,o.h,S.port);targets();map();return AV;};
// changed before the light is baked, so walls and signs agree: cyan and teal to blue (teal belongs to the crystals), video walls quieter. x y d kind | sx sy sd seed | r g b k | p0..p3
function quiet(wd){const b=wd.box,blue=c=>c[1]>.7&&c[0]<.3?[.10,.50,1]:c;for(let i=0;i<b.length;i+=16){const k=b[i+3];if(k===3||k===6)b.set(blue([b[i+8],b[i+9],b[i+10]]),i+8);else if(k===4)b[i+11]*=.5;}for(const l of wd.lamps)l.c=blue(l.c);return wd;}
function map(){const gl=S.gl,w=S.mw=S.port?36:80,h=S.mh=S.port?64:45;S.md=new Uint8Array(w*h*4);S.mt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,S.mt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);}
// what is in play, before draw: rows of [x, y, radius, how dark 0..1, r, g, b] in view pixels
AV.plane=L=>{const{md,mw,mh}=S,kx=mw/S.w,ky=mh/S.h;md.fill(0);for(const[x,y,R,a,r,g,b]of L){const X=x*kx-.5,Y=y*ky-.5,q=R*kx;for(let j=Math.max(0,Math.ceil(Y-q));j<=Math.min(mh-1,Y+q);j++)for(let i=Math.max(0,Math.ceil(X-q));i<=Math.min(mw-1,X+q);i++){const e=1-((i-X)**2+(j-Y)**2)/(q*q);if(e<=0)continue;const o=(j*mw+i)*4,f=e*e*(3-2*e);
   md[o+3]=Math.max(md[o+3],255*a*Math.min(1,f*1.5));if(r+g+b>0){md[o]=Math.min(255,md[o]+r*f*255);md[o+1]=Math.min(255,md[o+1]+g*f*255);md[o+2]=Math.min(255,md[o+2]+b*f*255);}}}};
function targets(){const{gl,s}=S,q=STEPS[S.q],W=S.W=gl.canvas.width,H=S.H=gl.canvas.height,w=Math.max(8,W*q.px|0),h=Math.max(8,H*q.px|0),aa=Math.min(q.aa,gl.getParameter(gl.MAX_SAMPLES));
 const rb=(f,w,h,k,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,k,at===gl.DEPTH_ATTACHMENT?gl.DEPTH_COMPONENT24:gl.RGBA16F,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);(f.r=f.r||[]).push(r);return f;},dep=f=>rb(f,f.w,f.h,0,gl.DEPTH_ATTACHMENT);
 for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);if(f.t)gl.deleteTexture(f.t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}
 S.A=dep(s.fb(w,h));S.B=s.fb(w,h);S.C=s.fb(W,H);S.ms={f:gl.createFramebuffer(),w:W,h:H};rb(S.ms,W,H,aa,gl.COLOR_ATTACHMENT0);rb(S.ms,W,H,aa,gl.DEPTH_ATTACHMENT);
 S.mir=dep(s.fb(q.mir?Math.max(2,w/q.mir|0):2,q.mir?Math.max(2,h/q.mir|0):2,true));S.bl=[];for(let i=1,a=W>>1,b=H>>1;i<=q.bl&&Math.min(a,b)>6;i++,a>>=1,b>>=1)S.bl.push(s.fb(a,b));S.fbs=[S.A,S.B,S.C,S.ms,S.mir,...S.bl];gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
AV.size=(w,h)=>{S.w=w;S.h=h;S.v=camera(w,h,S.port);targets();};
AV.quality=q=>{if(q!==undefined&&q!==S.q){S.q=Math.max(0,Math.min(AV.LAST,q));targets();}return S.q;};
AV.mood=()=>{};AV.front=()=>{};AV.at=(x,y)=>S.v.at(x,y);
const glowOf=t=>{const a=t-S.fl.t;return a<0||a>.35?0:S.fl.k*(1-a/.35)**2;};
AV.flash=(x,y,c,k,t)=>{const f=S.fl;if(t-f.t<.36&&t>=f.t)return;S.fl={t,k,c,p:S.v.at(x,y),x:x/S.w,y:1-y/S.h};};   // never three a second
// light of the signs at a place of the play plane: every lamp near the plane, soft with distance, so that it swells and fades as we pass
const out=[0,0,0,0];
AV.light=(x,y,t)=>{const p=S.v.at(x,y);let r=.22,g=.24,b=.29;for(const l of S.near){const dx=l.x-p[0],dy=l.y-p[1],dz=l.z-p[2],k=l.p/(dx*dx+dy*dy+dz*dz*.6+45)*.30;r+=l.c[0]*k;g+=l.c[1]*k;b+=l.c[2]*k;}
 const k=glowOf(t);if(k){const f=S.fl,dx=f.p[0]-p[0],dy=f.p[1]-p[1],dz=f.p[2]-p[2],e=k*40/(40+dx*dx+dy*dy+dz*dz);r+=f.c[0]*e;g+=f.c[1]*e;b+=f.c[2]*e;}
 const w=(r+g+b)/3,c=2.4;r=Math.max(w+(r-w)*c,.03);g=Math.max(w+(g-w)*c,.03);b=Math.max(w+(b-w)*c,.03);   // the models take only a third of a lamp's colour: hand them more of it
 const m=Math.max(r,g,b);out[0]=r/m;out[1]=g/m;out[2]=b/m;out[3]=Math.min(2.2,m);return out;};
// one whole ship of this picture: {m model, D type or undefined, me, x, y view pixels, sc, R pose, sd, hit, arm, open, ph, thr}
const S0=[];AV.body=a=>{S0.push(a);};
const LOGO={pal:{HULL:[.33,.11,.62,.25,1],ORANGE:[.85,.30,.03,.2,1],CYAN:[.10,.75,1.05],MAG:[.55,.22,1.5]}},SK={};   // my ship's paint; a bought colour brings its own four
const mine=(m,skin)=>{const k=(ACTORS.SKINS||{})[skin],p=k?k.pal:m.pal;if(!p)return{pt:MODELS.paint(LOGO),fc:[2.4,.85,.16],own:[11,4.2,.9]};const id=skin+m.len;if(!SK[id]){const c=i=>[p[i*4],p[i*4+1],p[i*4+2]],f=(k||m).fcol;SK[id]={pt:MODELS.paint({pal:{HULL:[...c(0),.25,1],CYAN:c(1),MAG:c(2),ORANGE:[...c(3),.2,1]}}),fc:f,own:f.map(v=>v*4.5)};}return SK[id];};
const calm=p=>{if(!p.q)p.q={B:p.B,E:p.E.map((v,i)=>i%4===3?v:v*.45)};return p.q;};   // a boss is large: its lamps would drown its form in the glow
const Z96=new Float32Array(96);
// place, lamps and shadow of every ship; all in metres of the avenue
function bodies(t,o){const{gl,s,v}=S,G=s.ga,L=[],port=S.port;let n=0;const put=(a,b,w,c,ty,sd=0)=>{if(n<s.ga.length/12)G.set([...a,w,...b,sd,...c,ty],n++*12);};
 S0.forEach((a,i)=>{const boss=a.D&&a.D.boss,D=v.D+(a.me?0:.6+i*.12),r=D/v.D,z=a.sc*v.wpp*r*(boss||a.D&&a.D.still?1:BIG),pos=v.at(a.x+(o.jx||0),a.y+(o.jy||0),D),M=[],m=a.m,R=a.R;for(let c=0;c<3;c++)for(let k=0;k<3;k++)M.push(v.rt[k]*R[c*3]+v.up[k]*R[c*3+1]-v.fw[k]*R[c*3+2]);
  const P=a.me?mine(m,o.skin):{pt:boss?calm(MODELS.paint(a.D,a.ldr)):MODELS.paint(a.D,a.ldr),fc:m.fcol},C=[];for(const l of S.near){if(l.y<9||l.p<20)continue;const p=[l.x,l.y,l.z],q=sub(p,pos);C.push([l.p/(dot(q,q)+30),p,l.c,l.p]);}
  C.sort((a,b)=>b[0]-a[0]);const LP=[],LC=[],LS=[],base=C[6]?C[6][0]:0,dir=[0,0,0];for(let k=0;k<6;k++){const l=C[k]||[0,[0,99,0],[0,0,0],0],e=l[0]?(1-base/l[0])*l[3]*(a.me?6.2:S.port?2.8:4.6):0;LP.push(...l[1]);const c=l[2],red=c[0]>.8&&c[1]<.4?.22:0;LC.push((c[0]*.88+.08)*e,(c[1]*.88+.08+red)*e,(c[2]*.88+(red?.02:.08))*e);LS.push(1.2,5,1.2);const d=sub(l[1],pos),h=Math.hypot(...d)||1;for(let j=0;j<3;j++)dir[j]+=d[j]/h*(l[0]-base)**2;}
  const g=glowOf(t);if(g){const f=S.fl;LP.splice(15,3,...add(f.p,v.fw.map(k=>-k*1.2)));LC.splice(15,3,...f.c.map(k=>k*g*26));}
  const OC=Array.from(m.OC);if(P.own)for(let k=0;k<3;k++)OC[k]=P.own[k];else for(let k=0;k<9;k+=3)if(OC[k]>2*OC[k+1])OC[k+1]=OC[k]*.38;   // an enemy's red lamps lean to orange: pink is for shots
  if(!a.me)for(let k=0;k<9;k++)OC[k]*=.45;if(a.open||a.arm)for(let k=0;k<9;k++)OC[k]*=2;
  const u={M,pos,scale:z,OP:m.OP,OC,uB:P.pt.B,uE:P.pt.E,uJ:m.J||Z96,uK:m.K||Z96,uA:m.A||Z96,Cc:m.Cf,LP,LC,LS,seed:a.sd,sd:a.sd,hero:a.me?1:0,lift:a.me?1.25:boss?.8:2.1,hit:a.hit*.5,key:a.me?[.32,.26,.27]:boss?[.13,.14,.17]:[.22,.23,.27],ph:a.ph||1,arm:a.arm};
  {const l=Math.hypot(...dir),f=l>1e-9?dir.map(x=>x/l):[0,1,0];let x=cross(Math.abs(f[1])>.98?[1,0,0]:[0,1,0],f);const q=Math.hypot(...x);x=x.map(k=>k/q);const y=cross(f,x),h=m.len*z*.72,A=new Float32Array(16),B=new Float32Array(16),tx=i%4,ty=i>>2&3;[x,y,f].forEach((e,r)=>{const g=r===2?-1:1,w=-dot(e,pos);for(let j=0;j<3;j++)A[j*4+r]=g*e[j]/h;A[12+r]=g*w/h;});A[15]=B[15]=1;
   for(let c=0;c<4;c++){B[c*4]=A[c*4]/8;B[c*4+1]=A[c*4+1]/8;B[c*4+2]=A[c*4+2]/2;}B[12]+=(tx+.5)/4;B[13]+=(ty+.5)/4;B[14]+=.5;u.SVP=B;u.LVP=A;u.tile=[tx,ty];}
  // engines, lamps, rain that breaks on the hull
  const w=p=>add(pos,app(M,p,z)),phase=Math.floor(a.ph||1);
  for(const[k,f]of m.flames.entries()){if(f[6]&&phase<f[6])continue;const d=f[5]||[-1,0,0],l=f[4]*1.25*a.thr*(.9+.2*hsh(Math.floor(t*24),k+a.sd)),c=f[6]?[1.7,.55,.1]:P.fc.map(x=>x*1.15),p=w([f[0]-d[0]*.3,f[1]-d[1]*.3,f[2]-d[2]*.3]);put(p,w([f[0]+d[0]*l,f[1]+d[1]*l,f[2]+d[2]*l]),f[3]*z*1.15,c,1,k*.3+a.sd);put(p,p,f[3]*z*3.6,c.map(x=>x*.16),0);}
  for(const l of m.lamps){if(l[8]&&phase>=l[8])continue;const on=l[7]===3?(a.open?1.6:.35):l[7]?ss(-.2,.4,Math.sin((t*1.1+a.sd+(l[7]===2?.5:0))*6.28318)):a.arm?1.8:1,p=w(l);put(p,p,l[6]*z*(l[7]?a.me?1.7:1:1.1),[l[3],!a.me&&l[3]>2*l[4]?l[3]*.38:l[4],l[5]].map(c=>c*(l[7]?1:.5)*on),0);}
  if(S.q<3){const X=m.len*.8,N=a.me?36:10;for(let k=0;k<N;k++){const life=.12+.2*hsh(k,11+i),e=t/life+hsh(k,12),q=fr(e)*life,g=Math.floor(e)%997,o=w([(hsh(k,g)-.5)*X,m.len*.05,(hsh(k,g+3)-.5)*X*.6]),c=(1-q/life)*.26,at=q=>add(o,add(v.rt.map(b=>b*(-6-22*hsh(k,g+7))*q),[0,(1+4*hsh(k,g+6))*q-6*q*q,0]));put(at(q),at(q+.024),.006,[.42*c,.46*c,.60*c],3);}}
  L.push({m,u});});S0.length=0;gl.bindBuffer(gl.ARRAY_BUFFER,s.gb);gl.bufferSubData(gl.ARRAY_BUFFER,0,G.subarray(0,n*12));L.glow=n;return L;}
// the models' own arrays also carry the old look's rows per ship; here only place, normal and part of the same buffer
const own=m=>{const gl=S.gl;gl.bindVertexArray(m.vao);const b=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);m.street=gl.createVertexArray();gl.bindVertexArray(m.street);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}return m.street;};
AV.draw=(t,scroll,o={})=>{const{gl,s,v}=S,P=s.P;if(S.W!==gl.canvas.width||S.H!==gl.canvas.height)targets();const q=STEPS[S.q],A=S.A,ms=S.ms,R=[A.w,A.h],RF=[S.W,S.H],sc=(scroll*(S.port?MPS.tall:MPS.wide)%800+800)%800,st=AV.stat={draws:0,tris:0,passes:0,ships:0};
 S.near=[];for(const l of s.lamps){if(l.p<9)continue;const z=-(((l.d-sc+40)%800+800)%800-40);if(z>-110)S.near.push({x:l.x,y:l.y,z,c:l.c,p:l.p});}
 const bind=(i,x,ar)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(ar?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,x);},to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:S.W,f?f.h:S.H);st.passes++;},full=()=>{gl.bindVertexArray(s.tri);gl.drawArrays(gl.TRIANGLES,0,3);st.draws++;st.tris++;};
 const inst=(va,n,c)=>{gl.bindVertexArray(va);gl.drawArraysInstanced(gl.TRIANGLES,0,n,c);st.draws++;st.tris+=n/3*c;},tri=(m,k)=>{gl.bindVertexArray(m.street||own(m));gl.drawArrays(gl.TRIANGLES,k[0],k[1]);st.draws++;st.tris+=k[1]/3;},rays={rx:v.rt.map(k=>k*v.tx),uy:v.up.map(k=>k*v.ty),fw:v.fw};
 const air={eye:v.eye,T:t,S_:sc,NZ:0,LM:1,WD:2,CARS:3,MR:4,BL:5,dens:.0078,haze:1,VP:v.VP,R,lane:LANES,flip:1};
 const city=(pr,flip)=>{for(const k of[0,1])if(k?sc>60:1){P[pr]({...air,flip,off:k*800-sc});inst(s.city,36,s.nBox);}P.car({...air,flip});inst(s.car,s.nCar,800);};
 const L=bodies(t,o);st.ships=L.length;
 for(let i=0;i<8;i++){gl.bindSampler(i,null);bind(i,s.nz);}bind(1,s.lm,1);bind(2,s.wd);bind(3,s.cars);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DITHER);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearDepth(1);gl.clearColor(.06,.05,.08,1);
 to(S.mir);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(q.mir)city('low',-1);bind(4,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 to(A);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);city(q.low?'low':'box',1);P.gnd(air);inst(s.sq,6,1);P.sky({...air,...rays});gl.depthMask(false);full();gl.disable(gl.DEPTH_TEST);
 to(S.B);bind(6,A.t);S.blur[q.n]({S:6,amt:S.port?.27:.3,...rays,eye:v.eye,VP:v.VP,R});full();
 // the ships, sharp: first the street as their background
 const F={...air,R:RF,SH:7};gl.enable(gl.DEPTH_TEST);gl.depthMask(true);if(q.sh&&L.length){bind(7,s.nz);gl.bindFramebuffer(gl.FRAMEBUFFER,S.sf);gl.viewport(0,0,TILE*4,TILE*4);gl.clear(gl.DEPTH_BUFFER_BIT);st.passes++;L.forEach((a,i)=>{if(i>=q.sh)return;const[x,y]=a.u.tile;gl.viewport(x*TILE,y*TILE,TILE,TILE);S.shad({...F,...a.u,VP:a.u.LVP});tri(a.m,a.m.solid);});}
 else{gl.bindFramebuffer(gl.FRAMEBUFFER,S.sf);gl.clear(gl.DEPTH_BUFFER_BIT);}
 bind(7,S.mt);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S.mw,S.mh,gl.RGBA,gl.UNSIGNED_BYTE,S.md);
 to(ms);gl.depthMask(false);gl.disable(gl.DEPTH_TEST);bind(6,S.B.t);S.lane({S:6,NEAR:7,R:RF,port:S.port?1:0,calm:S.port?.6:.66,fl:[S.fl.x,S.fl.y,glowOf(t)*.5,0],fc:S.fl.c});full();
 gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);bind(7,S.sm);for(const a of L){S.hull({...F,...a.u,glass:0});tri(a.m,a.m.solid);}
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(const a of L)if(a.m.glass[1]){S.hull({...F,...a.u,glass:1});tri(a.m,a.m.glass);}
 gl.blendFunc(gl.ONE,gl.ONE);if(L.glow){P.glow({...F,VPs:1/v.ty});inst(s.glow,6,L.glow);}gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.C.f);gl.blitFramebuffer(0,0,S.W,S.H,0,0,S.W,S.H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
 let src=S.C;S.bl.forEach((b,i)=>{to(b);bind(6,src.t);P.down({S:6,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);to(S.C);bind(5,S.bl[Math.min(4,S.bl.length-1)].t);P.rain({...F,fw:v.fw,wind:[3,-10,1],shut:1/60});inst(s.rain,6,q.rain);
 gl.blendColor(0,0,0,.55);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];to(b);bind(6,a.t);P.up({S:6,px:[1/a.w,1/a.h],k:.62});full();}gl.disable(gl.BLEND);
 to(null);bind(5,S.bl[0].t);bind(6,S.C.t);P.fin({S:6,BL:5,R:RF,T:t,expo:S.port?1.06:1.08});full();
 for(let i=1;i<8;i++)bind(i,null);bind(1,null,1);gl.bindVertexArray(null);gl.useProgram(null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DITHER);gl.depthMask(true);};
// the scene's lanes on the road; its flying cars stay away (a player takes them for enemies)
const LANES=[[1.9,.02,13,.55],[5.35,.02,11,.55],[8.9,.02,6,.45],[-1.9,.02,-12,.55],[-5.35,.02,-10,.55],[-8.9,.02,-6,.45],[7,20,20,-1],[-10,24,-22,-1],[-12,14,16,-1],[10,17,-18,-1]].flat();
AV.view=ACTORS.mul(ACTORS.rx(.42),ACTORS.ry(.36));   // laptop: nose a little into the depth of the street
window.AVENUE=AV;})();
