// The avenue of the still scene (still*.js) as background and light of the real flight. Only with ?sky=avenue (parts/render/film.js); without it nothing here runs.
//   Same calls as CITY (city.js): make, draw, front, light, flash, quality, size, mood, at. The play plane, the ships and the shots stay with the game.
//   Takes from the scene: STILL.make (programs, city, lamps, baked light) and the shader texts of STILLGLSL; own: camera, sizes, blur, calm film curve.
//   Order: small mirrored city | city, cars, road, sky | blur along the flight | glow | rain | calm curve to the screen. One context, no loop of its own.
(function(){
// px share of the pixels, low = simple walls, mir = mirror picture 1/n (0 = none), n = samples of the blur, bl = sizes of glow, rain = drops
const STEPS=[{px:1,low:0,mir:4,n:16,bl:5,rain:3500},{px:.75,low:0,mir:4,n:12,bl:4,rain:1500},{px:.55,low:1,mir:6,n:8,bl:3,rain:0},{px:.42,low:1,mir:0,n:5,bl:3,rain:0}];
const AV={LAST:STEPS.length-1,PHONE:2,stat:{}},MPS={wide:.085,tall:.085},Q=Math.PI/180;let S=null;   // MPS: metres of avenue for one pixel of the game's scroll
const LOOK={name:'avenue',neon:[[.62,.84,1],[1,.66,.26],[.52,.60,.70]],lamp:[1,.80,.58]};   // the light on the owner's flat pictures (pick-ups, bosses): nearly white, so that they keep their own colours
AV.MOODS={};for(const k of['bank','ufer','docks','messe','athens'])AV.MOODS[k]=LOOK;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const HEAD=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D S;`;
// blur: along the way we fly (from the depth of each point) and a little all round, so that nothing behind the plane is as sharp as the plane
const BLUR=HEAD+`uniform vec3 rx,uy,fw,eye;uniform mat4 VP;uniform vec2 R;uniform float amt,soft;
void main(){vec2 u=v*.5+.5;vec4 a=texture(S,u);vec3 P=eye+normalize(fw+rx*v.x+uy*v.y)*a.a;vec4 q=VP*vec4(P-vec3(0,0,amt),1);vec2 dl=q.xy/max(q.w,.5)*.5+.5-u;float l=length(dl*R);dl*=min(1.,.07*max(R.x,R.y)/max(l,1e-3));
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0);for(int i=0;i<N;i++){float f=(float(i)+j)/float(N),g=float(i)*2.4+j*6.283;c+=min(texture(S,u+dl*(f-.5)+vec2(cos(g),sin(g))*sqrt(f)*soft/R).rgb,vec3(6.));}o=vec4(c/float(N),a.a);}`;
// NEAR: a small map of the play plane: a = something is here, the street behind it goes dark; rgb = light that engines and shots give to the haze
// (rd: red signs lean to orange, far from the pink of the enemy shots)
// calm curve: black stays black, signs keep their colour but not their brightness, no violet or pink (my ship, enemy shots), quieter in the lane of the fight; a hit lights the air
const CALM=HEAD+`uniform sampler2D BL,NEAR;uniform vec2 R,px;uniform float expo,port,floor_;uniform vec4 fl;uniform vec3 fc;
void main(){vec2 u=v*.5+.5;vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(S,u+vec2(x,y)*px).rgb;c=c/9.*.88+texture(BL,u).rgb*.10;vec2 d=(u-fl.xy)*vec2(R.x/R.y,1);c+=fc*fl.z*exp(-dot(d,d)*14.);
 float lane=port>.5?smoothstep(1.02,.35,abs(v.x)):smoothstep(1.1,.45,abs(v.y+.05));vec4 nr=texture(NEAR,vec2(u.x,1.-u.y));c=max(c-floor_,0.)*expo*(1.-.5*lane)*(1.-.72*nr.a);
 float l=dot(c,vec3(.3,.6,.1));float rd=clamp((c.r-max(c.g,c.b))/max(c.r,.02),0.,1.);c.g+=c.r*.16*rd;c.b*=1.-.65*rd;float m=max(c.r,max(c.g,c.b));c*=1./(1.+m*2.8);   // the brightest channel bends, so a sign stays coloured and never turns white
 c=pow(c,vec3(1./2.2));vec3 gl=nr.rgb*nr.rgb;float pk=max(min(c.r,c.b)-c.g,0.);c+=vec3(-.9,.05,-.25)*pk;l=dot(c,vec3(.3,.6,.1));c=mix(c,c*vec3(.70,.96,1.32),(.5+.5*lane)*(1.-smoothstep(.15,.6,l)));c+=gl*(port>.5?.25:.42);
 c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;o=vec4(max(c,0.),1);}`;
function camera(w,h,port){const c=port?{eye:[0,46,0],yaw:0,pitch:-40,fov:64,D:24}:{eye:[38,30,0],yaw:64,pitch:-13,fov:46,D:42},y=c.yaw*Q,p=c.pitch*Q;c.fw=[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
 const r=cross(c.fw,[0,1,0]),l=Math.hypot(...r);c.rt=r.map(k=>k/l);c.up=cross(c.rt,c.fw);c.ty=Math.tan(c.fov*Q/2);c.tx=c.ty*w/h;const n=.5,f=2700,A=(f+n)/(n-f),B=2*f*n/(n-f),M=c.VP=new Float32Array(16),row=(i,a,b)=>{for(let k=0;k<3;k++)M[k*4+i]=a[k];M[12+i]=b;};
 row(0,c.rt.map(k=>k/c.tx),-dot(c.rt,c.eye)/c.tx);row(1,c.up.map(k=>k/c.ty),-dot(c.up,c.eye)/c.ty);row(2,c.fw.map(k=>-k*A),dot(c.fw,c.eye)*A+B);row(3,c.fw,-dot(c.fw,c.eye));
 c.at=(x,y)=>[0,1,2].map(i=>c.eye[i]+c.D*(c.fw[i]+c.rt[i]*(x/w*2-1)*c.tx+c.up[i]*(1-y/h*2)*c.ty));return c;}
function prog(gl,v,f){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error('avenue: '+gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);const u=k=>gl.getUniformLocation(p,k);
 return(num,vec)=>{gl.useProgram(p);for(const k in num)gl[k==='S'||k==='BL'||k==='NEAR'?'uniform1i':'uniform1f'](u(k),num[k]);for(const k in vec){const a=vec[k];a.length===16?gl.uniformMatrix4fv(u(k),false,a):gl['uniform'+a.length+'fv'](u(k),a);}};}
AV.make=(gl,o)=>{const B=STILLWORLD.build;let s;try{STILLWORLD.build=n=>quiet(B(n),!!o.portrait);s=STILL.make(gl,{w:o.w,h:o.h,portrait:o.portrait,seed:23,px:.02,bg:1});}finally{STILLWORLD.build=B;}if(!s)return null;   // px .02: the scene's own large pictures are not used here
 S={gl,s,w:o.w,h:o.h,port:!!o.portrait,q:Math.max(0,Math.min(AV.LAST,o.quality|0)),near:[],fl:{t:-9,k:0,p:[0,0,0],c:[0,0,0],x:0,y:0},blur:{},s0:0};S.calm=prog(gl,STILLGLSL.FSV,CALM);for(const n of new Set(STEPS.map(q=>q.n)))S.blur[n]=prog(gl,STILLGLSL.FSV,BLUR.replace(/\bN\b/g,n));
 S.v=camera(o.w,o.h,S.port);targets();map();return AV;};
// the scene is made to be looked at, this one to be flown in. Changed before the light is baked, so walls and signs agree: boards at a third, signs lower, cyan and teal to blue (teal belongs to the crystals).
// Laptop: we look across the avenue, so the near side is open and the far side is low, with the towers behind it. x y d kind | sx sy sd seed | r g b k | p0..p3
function quiet(wd,port){const b=wd.box,H=[],blue=c=>{if(c[1]>.7&&c[0]<.3){c[0]=.10;c[1]=.50;c[2]=1;}return c;};let top=0,h0=0;const o=[];
 for(let i=0;i<b.length;i+=16){const q=Array.from(b.subarray(i,i+16)),k=q[3];if(k===3||k===6){const c=blue(q.slice(8,11));q.splice(8,3,...c);q[11]*=port?.6:.55;}else if(k===4)q[11]*=.3;
  if(!port){if(q[0]>12.2)continue;
   if(q[0]>-46&&q[0]<-11.9){if(k===0&&q[1]===0){h0=q[5];top=q[5]=15+(h0-34)*.24;H.push([q[2]-q[6]/2,q[2]+q[6]/2,top]);}else if(k===0)continue;else if(q[1]>=h0-.01)q[1]+=top-h0;else if(q[0]<-15){if(q[1]>top-1)continue;if(q[1]+q[5]>top){if(k===3||k===4)continue;q[5]=top-q[1];}}
    if(k===3&&q[13]>.5){const w=q[4];q[4]*=1.7;q[0]+=w*.35;}}}
  o.push(...q);}
 wd.lamps=wd.lamps.filter(l=>{blue(l.c=l.c.slice());if(port)return true;if(l.x>12.2)return false;const h=H.find(a=>l.d>=a[0]&&l.d<=a[1]);return!h||l.x>-13||l.y<h[2];});wd.box=new Float32Array(o);wd.n=o.length/16;return wd;}
function map(){const gl=S.gl,w=S.mw=S.port?36:80,h=S.mh=S.port?64:45;S.md=new Uint8Array(w*h*4);S.mt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,S.mt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);}
// what is in play, before draw: rows of [x, y, radius, how dark 0..1, r, g, b] in view pixels
AV.plane=L=>{const{md,mw,mh}=S,kx=mw/S.w,ky=mh/S.h;md.fill(0);for(const[x,y,R,a,r,g,b]of L){const X=x*kx-.5,Y=y*ky-.5,q=R*kx;for(let j=Math.max(0,Math.ceil(Y-q));j<=Math.min(mh-1,Y+q);j++)for(let i=Math.max(0,Math.ceil(X-q));i<=Math.min(mw-1,X+q);i++){const e=1-((i-X)**2+(j-Y)**2)/(q*q);if(e<=0)continue;const o=(j*mw+i)*4,f=e*e*(3-2*e);
   md[o+3]=Math.max(md[o+3],255*a*Math.min(1,f*1.5));if(r+g+b>0){md[o]=Math.min(255,md[o]+r*f*255);md[o+1]=Math.min(255,md[o+1]+g*f*255);md[o+2]=Math.min(255,md[o+2]+b*f*255);}}}};
function targets(){const{gl,s}=S,q=STEPS[S.q],W=S.W=gl.canvas.width,H=S.H=gl.canvas.height,w=Math.max(8,W*q.px|0),h=Math.max(8,H*q.px|0),dep=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,f.w,f.h);gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);f.r=r;return f;};
 for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);gl.deleteTexture(f.t);if(f.r)gl.deleteRenderbuffer(f.r);}
 S.A=dep(s.fb(w,h));S.B=s.fb(w,h);S.mir=dep(s.fb(q.mir?Math.max(2,w/q.mir|0):2,q.mir?Math.max(2,h/q.mir|0):2,true));S.bl=[];for(let i=1,a=w>>1,b=h>>1;i<=q.bl&&Math.min(a,b)>6;i++,a>>=1,b>>=1)S.bl.push(s.fb(a,b));S.fbs=[S.A,S.B,S.mir,...S.bl];gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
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
AV.draw=(t,scroll,o={})=>{const{gl,s,v}=S,P=s.P;if(S.W!==gl.canvas.width||S.H!==gl.canvas.height)targets();const q=STEPS[S.q],A=S.A,R=[A.w,A.h],sc=(scroll*(S.port?MPS.tall:MPS.wide)%800+800)%800,st=AV.stat={draws:0,tris:0,passes:0};
 S.near=[];for(const l of s.lamps){if(l.p<9)continue;const z=-(((l.d-sc+40)%800+800)%800-40);if(z>-75)S.near.push({x:l.x,y:l.y,z,c:l.c,p:l.p});}
 const bind=(i,x,ar)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(ar?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,x);},to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);gl.viewport(0,0,f?f.w:S.W,f?f.h:S.H);st.passes++;},full=()=>{gl.bindVertexArray(s.tri);gl.drawArrays(gl.TRIANGLES,0,3);st.draws++;st.tris++;};
 const inst=(va,n,c)=>{gl.bindVertexArray(va);gl.drawArraysInstanced(gl.TRIANGLES,0,n,c);st.draws++;st.tris+=n/3*c;},rays={rx:v.rt.map(k=>k*v.tx),uy:v.up.map(k=>k*v.ty),fw:v.fw};
 const air={eye:v.eye,T:t,S_:sc,NZ:0,LM:1,WD:2,CARS:3,MR:4,BL:5,dens:.0058,haze:1,VP:v.VP,R,lane:LANES,flip:1};
 const city=(pr,flip)=>{for(const k of[0,1])if(k?sc>60:1){P[pr]({...air,flip,off:k*800-sc});inst(s.city,36,s.nBox);}P.car({...air,flip});inst(s.car,s.nCar,800);};
 for(let i=0;i<8;i++){gl.bindSampler(i,null);bind(i,s.nz);}bind(1,s.lm,1);bind(2,s.wd);bind(3,s.cars);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DITHER);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.clearDepth(1);gl.clearColor(.06,.05,.08,1);
 to(S.mir);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(q.mir)city('low',-1);bind(4,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 to(A);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);city(q.low?'low':'box',1);P.gnd(air);inst(s.sq,6,1);P.sky({...air,...rays});gl.depthMask(false);full();gl.depthMask(true);gl.disable(gl.DEPTH_TEST);
 to(S.B);bind(6,A.t);S.blur[q.n]({S:6,amt:S.port?.8:.9,soft:A.h*(S.port?.0022:.0020)},{rx:rays.rx,uy:rays.uy,fw:v.fw,eye:v.eye,VP:v.VP,R});full();
 let src=S.B;S.bl.forEach((b,i)=>{to(b);bind(6,src.t);P.down({S:6,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});gl.enable(gl.BLEND);
 if(q.rain){gl.blendFunc(gl.ONE,gl.ONE);to(S.B);bind(5,S.bl[S.bl.length-1].t);P.rain({...air,fw:v.fw,wind:[3,-10,1],shut:1/52});inst(s.rain,6,q.rain);}
 gl.blendColor(0,0,0,.55);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];to(b);bind(6,a.t);P.up({S:6,px:[1/a.w,1/a.h],k:.62});full();}gl.disable(gl.BLEND);
 to(null);bind(7,S.mt);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S.mw,S.mh,gl.RGBA,gl.UNSIGNED_BYTE,S.md);bind(5,S.bl[0].t);bind(6,S.B.t);const k=glowOf(t);S.calm({S:6,BL:5,NEAR:7,expo:S.port?.27:.55,floor_:S.port?.070:.040,port:S.port?1:0},{R:[S.W,S.H],px:[1/A.w,1/A.h],fl:[S.fl.x,S.fl.y,k*.35,0],fc:S.fl.c});full();
 for(let i=1;i<8;i++)bind(i,null);bind(1,null,1);gl.bindVertexArray(null);gl.useProgram(null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DITHER);};
// the scene's lanes on the road; its flying cars stay away (a player takes them for enemies)
const LANES=[[1.9,.02,13,.55],[5.35,.02,11,.55],[8.9,.02,6,.45],[-1.9,.02,-12,.55],[-5.35,.02,-10,.55],[-8.9,.02,-6,.45],[7,20,20,-1],[-10,24,-22,-1],[-12,14,16,-1],[10,17,-18,-1]].flat();
window.AVENUE=AV;})();
