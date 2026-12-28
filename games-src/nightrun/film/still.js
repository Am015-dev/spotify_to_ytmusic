/* The still scene: my ship and two enemies over a rainy avenue, about 10 s, live in WebGL2. Own page (still.html); the game is not touched.
   STILL.make(gl, {w, h, portrait, px}) -> S; S.draw(t). Everything is a function of t: same moment, same picture.
   Play plane, positions and shots are in the game's own pixels (w x h) and lie flat before the camera; only the picture behind them has depth.
   Order: baked light (once) | small mirrored city | city, cars, road, sky | smear | ships, flames, shots | glow | rain | film curve.
   Colour curve, bloom weights, rain, room, rust: after cab-9-chase (MIT, (c) 2026 Ez Jones). */
(function(){
const Gs=STILLGLSL,CG=CITYGLSL,SPEED=36,PLANE=15,LOOP=10,GLOWS=900;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const fr=x=>x-Math.floor(x),hsh=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
// x, y, speed, filled. Right lanes go with us (red lamps), left lanes come (white lamps); the last four fly
const LANES=[[1.9,.02,13,.86],[5.35,.02,11,.9],[8.9,.02,6,.8],[-1.9,.02,-12,.88],[-5.35,.02,-10,.9],[-8.9,.02,-6,.8],[7,26,20,.2],[-10,30,-22,.42],[-12,52,16,.34],[10,60,-18,.2]];
const wave=(t,a)=>{let v=0;for(const[k,f,p]of a)v+=k*Math.sin(t*f*6.28318/LOOP+p);return v;};   // whole turns in LOOP: the film closes
// where the three are, in shares of the picture; body leans follow from the real movement
const PATH={wide:{ship:[.375,.56,[[.045,1,0],[.02,2,1]],[[.13,1,.6],[.05,3,.4]]],drone:[.735,.24,[[.035,1,2],[.02,3,0]],[[.05,2,.5],[.02,3,1]]],gunship:[.825,.67,[[.03,1,4],[.01,2,1]],[[.06,1,3.4],[.02,2,0]]]},
 tall:{ship:[.50,.70,[[.17,1,.4],[.06,2,1]],[[.035,1,0],[.02,3,1]]],drone:[.26,.30,[[.07,1,2],[.04,2,1]],[[.03,2,.5]]],gunship:[.72,.42,[[.05,1,4]],[[.035,1,3.4]]]}};
const HIT=[2.2,4.9,7.26];   // seconds at which my shots reach the drone

function make(gl,o){
 if(!gl||!gl.drawArraysInstanced||!gl.getExtension('EXT_color_buffer_float'))return null;gl.getExtension('OES_texture_float_linear');
 const S={gl,w:o.w,h:o.h,portrait:!!o.portrait,px:o.px||1,stat:{}},P={};
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);return x;};
 // all programs are handed to the card first and asked for later, so it builds them side by side; done() = share that is ready, check() = the first error is thrown here
 const pend=[],KP=gl.getExtension('KHR_parallel_shader_compile');S.done=()=>KP&&pend.length?pend.filter(q=>gl.getProgramParameter(q.p,KP.COMPLETION_STATUS_KHR)).length/pend.length:1;S.check=()=>{for(const q of pend)q.fin();};
 const mk=(n,v,f)=>{const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);let u=null;
  const fin=()=>{if(u)return;if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(n+': '+(gl.getShaderInfoLog(a)||gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p)));
   u={};for(let i=0,c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<c;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type];}};pend.push({p,fin});
  P[n]=vals=>{fin();gl.useProgram(p);for(const k in vals){const q=u[k],v=vals[k];if(!q)continue;switch(q[1]){case gl.FLOAT:gl.uniform1f(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(q[0],false,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q[0],false,v);break;default:gl.uniform1i(q[0],v);}}};};
 S.mk=(n,v,f)=>{mk(n,v,f);return P[n];};   // avenue-game.js brings its own hull and finish
 mk('bake',Gs.BAKEV,Gs.BAKEF);mk('box',Gs.BOXV,Gs.BOXF.replace('__LOW__','0'));mk('low',Gs.BOXV,Gs.BOXF.replace('__LOW__','1'));mk('car',Gs.CARV,Gs.CARF);mk('gnd',Gs.GNDV,Gs.GNDF);mk('sky',Gs.FSV,Gs.SKYF);mk('smear',Gs.FSV,Gs.SMEARF);mk('copy',Gs.FSV,Gs.COPYF);mk('hull',Gs.HULLV,Gs.HULLF);mk('shad',Gs.HULLV,Gs.SHF);mk('glow',Gs.GLOWV,Gs.GLOWF);mk('rain',Gs.RAINV,Gs.RAINF);mk('fin',Gs.FSV,Gs.FINF);mk('down',CG.FSV,CG.DOWNF);mk('up',CG.FSV,CG.UPF);
 const buf=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b;};
 const vao=(...sets)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);let l=0;for(const[b,sizes,inst]of sets){gl.bindBuffer(gl.ARRAY_BUFFER,b);const st=sizes.reduce((a,c)=>a+c,0)*4;let of=0;for(const n of sizes){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);if(inst)gl.vertexAttribDivisor(l,1);of+=n*4;l++;}}gl.bindVertexArray(null);return v;};
 // --- shapes
 const bx=[];for(const[n,a,b]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])bx.push(...[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)/2),...n);
 const wd=STILLWORLD.build(o.seed||23);S.lamps=wd.lamps;S.nBox=wd.n;S.city=vao([buf(new Float32Array(bx)),[3,3]],[buf(wd.box),[4,4,4,4],1]);
 const car=[];{const q=(a,b,c,d,m)=>{const n=cross(sub(b,a),sub(d,a)),l=Math.hypot(...n)||1;for(const p of[a,b,c,a,c,d])car.push(...p,n[0]/l,n[1]/l,n[2]/l,m);};
  const pr=[[-2.05,.34,.86],[-2.12,.6,.88],[-2.04,.78,.86],[-.95,.96,.84],[-.3,1.42,.66],[.8,1.42,.66],[1.5,1.02,.82],[2.04,.95,.86],[2.12,.62,.88],[2.05,.34,.86]],mt=[0,0,0,1,0,1,0,0,0];
  for(let i=0;i<9;i++){const[a,y,w]=pr[i],[b,z,v]=pr[i+1];q([-w,y,a],[w,y,a],[v,z,b],[-v,z,b],mt[i]);}
  for(const s of[-1,1]){const f=(a,b,c,d,m)=>s>0?q(a,b,c,d,m):q(a,d,c,b,m),X=.9*s;f([X,.34,2.05],[X,.34,-2.05],[.86*s,.78,-2.04],[.86*s,.95,2.04],0);f([.86*s,.95,2.04],[.86*s,.78,-2.04],[.84*s,.96,-.95],[.82*s,1.02,1.5],0);f([.82*s,1.02,1.5],[.84*s,.96,-.95],[.66*s,1.42,-.3],[.66*s,1.42,.8],1);
   for(const z of[-1.3,1.3])f([X*1.02,.02,z+.33],[X*1.02,.02,z-.33],[X*1.02,.62,z-.28],[X*1.02,.62,z+.28],4);
   const l=(z,m,w,h,y)=>{const x0=.6*s-w/2,x1=.6*s+w/2;z<0?q([x1,y,z],[x0,y,z],[x0,y+h,z],[x1,y+h,z],m):q([x0,y,z],[x1,y,z],[x1,y+h,z],[x0,y+h,z],m);};l(-2.16,2,.36,.18,.58);l(2.16,3,.46,.17,.66);}
  q([-.3,.45,2.15],[.3,.45,2.15],[.3,.58,2.15],[-.3,.58,2.15],4);}
 S.nCar=car.length/7;S.car=vao([buf(new Float32Array(car)),[3,4]]);
 const quad=buf(new Float32Array([0,-1,1,-1,1,1,0,-1,1,1,0,1])),sq=buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));S.sq=vao([sq,[2]]);S.tri=vao([buf(new Float32Array([-1,-1,3,-1,-1,3])),[2]]);
 S.gb=buf(new Float32Array(GLOWS*12),gl.DYNAMIC_DRAW);S.ga=new Float32Array(GLOWS*12);S.glow=vao([quad,[2]],[S.gb,[4,4,4],1]);S.rain=vao([quad,[2]]);
 // --- textures by code: noise, words, cars
 const tex=(w,h,i,f,ty,d,wr,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,ty,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:mip===null?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mip===null?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t;};
 const NS=256,nd=new Uint8Array(NS*NS*4);let rs=99;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
 for(let c=0;c<4;c++){const f=new Float32Array(NS*NS);let amp=.5,sum=0;for(let cell=64;cell>=2;cell>>=1){const m=NS/cell,g=Float32Array.from({length:m*m},rnd);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const X=x/cell,Y=y/cell,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const G=(i,j)=>g[(j%m)*m+i%m];f[y*NS+x]+=amp*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b);}sum+=amp;amp*=.55;}for(let i=0;i<NS*NS;i++)nd[i*4+c]=255*clamp((f[i]/sum-.5)*1.7+.5,0,1);}
 S.nz=tex(NS,NS,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,nd,gl.REPEAT,true);
 {const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d',{willReadFrequently:true}),W=CITYBUILD.WORDS,paint=()=>{x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';W.forEach((s,i)=>{x.save();x.translate((i%4)*512+256,Math.floor(i/4)*200+106);x.font='bold 148px Arial,Helvetica,sans-serif';x.scale(Math.min(1.15,440/x.measureText(s).width),1);x.fillText(s,0,0);x.restore();
   [...s].forEach((l,k)=>{x.save();x.translate(i*113+56.5,1024+143*k+76);x.font='bold 132px Arial,Helvetica,sans-serif';x.scale(Math.min(1,84/x.measureText(l).width),1);x.fillText(l,0,0);x.restore();});});};
  const get=()=>x.getImageData(0,0,2048,2048).data;x.fillStyle='#000';x.fillRect(0,0,2048,2048);paint();const a=get();
  for(const n of[1024,512,256,128,256,512,1024]){const k=document.createElement('canvas');k.width=k.height=n;const y=k.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(S.last||c,0,0,n,n);S.last=k;}x.drawImage(S.last,0,0,2048,2048);const b=get(),d=new Uint8Array(2048*2048*2);for(let i=0;i<2048*2048;i++){d[i*2]=a[i*4];d[i*2+1]=Math.min(255,b[i*4]*1.5);}
  S.wd=tex(2048,2048,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,d,gl.CLAMP_TO_EDGE,true);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an){gl.bindTexture(gl.TEXTURE_2D,S.wd);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);}}
 const cd=new Float32Array(80*10*4);for(let l=0;l<10;l++)for(let i=0;i<80;i++)for(let k=0;k<4;k++)cd[(l*80+i)*4+k]=hsh(l*17+i*3.7+k*91,l+k);S.cars=tex(80,10,gl.RGBA32F,gl.RGBA,gl.FLOAT,cd,gl.REPEAT,null);
 // --- bake: light of all lamps, once
 S.lm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,S.lm);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA16F,2048,128,3);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
 {const a=[];for(const l of wd.lamps)a.push(l.x,l.y,l.d,0,...l.c,l.p);const v=vao([sq,[2]],[buf(new Float32Array(a)),[4,4],1]),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,2048,128);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(v);
  for(let m=0;m<3;m++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,S.lm,0,m);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);for(const w of[-800,0,800]){P.bake({m,wrap:w});gl.drawArraysInstanced(gl.TRIANGLES,0,6,wd.lamps.length);}}gl.disable(gl.BLEND);gl.deleteFramebuffer(f);gl.bindTexture(gl.TEXTURE_2D_ARRAY,S.lm);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}
 S.fb=(w,h,mip)=>{const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.CLAMP_TO_EDGE,mip),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};};S.P=P;
 if(o.bg)return S;   // only the avenue: the game brings its own ships and sizes
 // --- ships: the game's own models
 const shipPal={pal:{HULL:[.30,.10,.52,.25,1],ORANGE:[.85,.30,.03,.2,1],CYAN:[.10,.75,1.05],MAG:[.55,.22,1.5]}};
 S.act=[['ship',shipPal,1],['drone',MODELS.TYPES.drone,1.18],['gunship',{pal:{SLATE:[.085,.11,.16,.35,1],CRIM:[2.2,.5,.05]}},.88]].map(([k,D,sc],i)=>{const m=MODELS.fleet(k,o.fine?2:1),pt=MODELS.paint(D);return{k,m,pt,sc,seed:i*.37+.1,v:vao([buf(m.v),[3,3,3]])};});
 S.sh=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,S.sh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,3072,1024);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);S.shf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,S.shf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,S.sh,0);
 S.size=(w,h)=>{S.w=w;S.h=h;for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);if(f.t)gl.deleteTexture(f.t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}
  const W=S.W=Math.round(gl.canvas.width*S.px),H=S.H=Math.round(gl.canvas.height*S.px),aa=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),rb=(w,h,f,a,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,a,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r;};
  S.A=S.fb(W,H);S.B=S.fb(W,H);S.mir=S.fb(W>>2,H>>2,true);S.mir.r=[rb(W>>2,H>>2,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT)];const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);S.ms={f,r:[rb(W,H,gl.RGBA16F,aa,gl.COLOR_ATTACHMENT0),rb(W,H,gl.DEPTH_COMPONENT24,aa,gl.DEPTH_ATTACHMENT)]};
  S.bl=[];for(let i=1,w=W>>1,h=H>>1;i<=7&&Math.min(w,h)>6;i++,w>>=1,h>>=1)S.bl.push(S.fb(w,h));S.fbs=[S.A,S.B,S.mir,S.ms,...S.bl];};
 S.size(o.w,o.h);S.draw=t=>draw(S,t);return S;}

// camera: hangs above the avenue, looks down into it, leans with my ship. PLANE metres before it lies the play plane
function view(S,t){const p=S.portrait,q=Math.PI/180,bank=pose(S,0,t).bank;
 const yaw=(p?wave(t,[[1.2,1,0]]):18+wave(t,[[1.6,1,1]]))*q,pit=(p?-31:-20+wave(t,[[1.1,1,2]]))*q,rol=(p?-4*0:-5)*q-bank*.12+wave(t,[[.5,2,0]])*q,eye=[p?0:7.5,p?40:34,0],c=Math.cos(pit),s=Math.sin(pit);
 const fw=[-Math.sin(yaw)*c,s,-Math.cos(yaw)*c];let rt=cross(fw,[0,1,0]);const l=Math.hypot(...rt);rt=rt.map(v=>v/l);let up=cross(rt,fw);const cr=Math.cos(rol),sr=Math.sin(rol),r2=rt.map((v,i)=>v*cr+up[i]*sr),u2=up.map((v,i)=>v*cr-rt[i]*sr);
 const ty=Math.tan((p?66:47)*q/2),tx=ty*S.W/S.H,n=.5,f=2700,A=(f+n)/(n-f),B=2*f*n/(n-f),M=new Float32Array(16),row=(r,a,b)=>{for(let i=0;i<3;i++)M[i*4+r]=a[i];M[12+r]=b;};
 row(0,r2.map(k=>k/tx),-dot(r2,eye)/tx);row(1,u2.map(k=>k/ty),-dot(u2,eye)/ty);row(2,fw.map(k=>-k*A),dot(fw,eye)*A+B);row(3,fw,-dot(fw,eye));
 return{eye,fw,rt:r2,up:u2,tx,ty,VP:M,at:(x,y)=>{const D=p?19:PLANE;return[0,1,2].map(i=>eye[i]+fw[i]*D+r2[i]*(x*2-1)*D*tx+u2[i]*(1-y*2)*D*ty);}};}
// where one is (shares of the picture) and how it leans: from its own acceleration and speed
function pose(S,i,t){const a=PATH[S.portrait?'tall':'wide'][['ship','drone','gunship'][i]],X=t=>a[0]+wave(t,a[2]),Y=t=>a[1]+wave(t,a[3]),e=.05,vx=(X(t+e)-X(t-e))/2/e,vy=(Y(t+e)-Y(t-e))/2/e,ax=(X(t+e)+X(t-e)-2*X(t))/e/e,ay=(Y(t+e)+Y(t-e)-2*Y(t))/e/e;
 return{x:X(t),y:Y(t),vx,vy,bank:S.portrait?clamp(vx*1.7+ax*.5,-.75,.75):clamp(vy*1.6+ay*.35,-.6,.6),nose:S.portrait?0:clamp(-vy*.75,-.3,.3)};}
function body(S,i,t){const p=pose(S,i,t),q=Math.PI/180;let yaw,roll,nose;
 if(S.portrait){yaw=[0,196,158][i]*q+p.bank*.25;roll=(i?-.6:1)*p.bank;nose=[-.02,.12,.10][i];}else{yaw=[41,-140,-136][i]*q;roll=[.62,-.22,-.26][i]+p.bank*[1,-.5,-.35][i];nose=[.02,.05,.05][i]+p.nose*(i?-.5:1);}
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cn=Math.cos(nose),sn=Math.sin(nose),cr=Math.cos(roll),sr=Math.sin(roll),X=[sy*cn,sn,-cy*cn],Z0=[cy,0,sy],Y0=cross(Z0,X),Y=Y0.map((v,k)=>v*cr+Z0[k]*sr),Z=Z0.map((v,k)=>v*cr-Y0[k]*sr);return{p,M:[...X,...Y,...Z]};}
const app=(m,p,s)=>[0,1,2].map(k=>(m[k]*p[0]+m[3+k]*p[1]+m[6+k]*p[2])*s);

function draw(S,t){
 const{gl,P,W,H}=S,s=t*SPEED%800,v=view(S,t),R=[W,H],full=()=>{gl.bindVertexArray(S.tri);gl.drawArrays(gl.TRIANGLES,0,3);S.stat.draws++;};S.stat={draws:0,tris:0};
 const bind=(i,x,ar)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(ar?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,x);},rays={rx:v.rt.map(k=>k*v.tx),uy:v.up.map(k=>k*v.ty),fw:v.fw};
 const air={eye:v.eye,T:t,S_:s,NZ:0,LM:1,WD:2,CARS:3,MR:4,BL:5,dens:.0066,haze:1,VP:v.VP,R,lane:LANES.flat(),flip:1};
 const inst=(va,n,c)=>{gl.bindVertexArray(va);gl.drawArraysInstanced(gl.TRIANGLES,0,n,c);S.stat.draws++;S.stat.tris+=n/3*c;};
 const city=(pr,flip)=>{for(const k of[0,1])if(k||s<800){P[pr]({...air,flip,off:k*800-s});inst(S.city,36,S.nBox);}P.car({...air,flip});inst(S.car,S.nCar,800);};
 bind(0,S.nz);bind(1,S.lm,1);bind(2,S.wd);bind(3,S.cars);bind(4,S.nz);bind(7,S.sh);bind(5,S.nz);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.mir.f);gl.viewport(0,0,S.mir.w,S.mir.h);gl.clearColor(.06,.05,.08,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);city('low',-1);bind(4,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms.f);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);city('box',1);P.gnd(air);inst(S.sq,6,1);P.sky({...air,...rays});gl.depthMask(false);full();
 const resolve=f=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);};
 resolve(S.A);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,S.B.f);bind(6,S.A.t);P.smear({...air,...rays,S:6,mv:[0,0,-1],amt:S.amt??(S.portrait?.5:.6)});full();
 // ships on top, sharp
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms.f);bind(6,S.B.t);P.copy({S:6});full();gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);
 let n=0;const G=S.ga,put=(a,b,w,c,ty,sd=0)=>{if(n>=GLOWS)return;G.set([...a,w,...b,sd,...c,ty],n++*12);};
 const bod=S.act.map((A,i)=>{const b=body(S,i,t);b.pos=v.at(b.p.x,b.p.y);return b;});
 const hitAge=Math.min(...HIT.map(h=>fr((t-h)/LOOP)*LOOP)),hitP=add(bod[1].pos,app(bod[1].M,[1.6,.2,-.5],S.act[1].sc));
 S.act.forEach((A,i)=>{const b=bod[i],L=[];for(const l of S.lamps){if(l.p<20||l.y<9)continue;const dz=((l.d-s+60)%800+800)%800-60;if(dz>110)continue;const d=[l.x,l.y,-dz],q=sub(d,b.pos),d2=dot(q,q);L.push([l.p/(d2+30),d,l.c,l.p]);}
  L.sort((a,b)=>b[0]-a[0]);const LP=[],LC=[],LS=[],base=L[6]?L[6][0]:0;for(let k=0;k<6;k++){const l=L[k]||[0,[0,99,0],[0,0,0],0],e=l[0]?(1-base/l[0])*l[3]*(i?3.6:4.6):0;LP.push(...l[1]);LC.push(...l[2].map((c,j)=>(c*.9+.06+(!i&&j===1&&l[2][1]<.2&&l[2][0]>.8?.26:0))*e));LS.push(1.2,5,1.2);}
  if(i===1&&hitAge<.35){const k=(1-hitAge/.35);LP.splice(15,3,...add(hitP,[0,.6,1]));LC.splice(15,3,34*k,17*k,5*k);}
  const m=A.m,OC=Array.from(m.OC);if(!i)for(let k=0;k<3;k++){OC[k]=[11,4.2,.9][k];}
  if(i===1){const f=k=>ss(-.2,.4,Math.sin((t*1.1+A.seed+k*.5)*6.28318));for(let k=0;k<3;k++){OC[3+k]=[9,.18,.06][k]*f(0);OC[6+k]=[.25,.95,8.5][k]*f(1);}}   // my engines burn warm and light the tail
  const u={...air,M:b.M,pos:b.pos,scale:A.sc,OP:m.OP,OC,uB:A.pt.B,uE:A.pt.E,uJ:m.J,uK:m.K,uA:m.A,LP,LC,LS,seed:A.seed,hero:i?0:1,hit:i===1?Math.max(0,1-hitAge/.09)*.35:0,key:i?[.03,.035,.05]:[.30,.215,.15]};
  {const D=[0,0,0];for(let k=0;k<6;k++){const l=L[k];if(!l)continue;const d=sub(l[1],b.pos),n=Math.hypot(...d),e=(l[0]-base)**2;for(let j=0;j<3;j++)D[j]+=d[j]/n*e;}const ln=Math.hypot(...D)||1,z=D.map(x=>x/ln);if(ln<1e-9)z[1]=1;let x=cross([0,1,0],z);const xl=Math.hypot(...x)||1;x=x.map(v=>v/xl);const y=cross(z,x),h=6.6,m=new Float32Array(16),m2=new Float32Array(16);[x,y,z].forEach((a,r)=>{const o=-dot(a,b.pos),sg=r===2?-1:1;for(let j=0;j<3;j++){m[j*4+r]=sg*a[j]/h;}m[12+r]=sg*o/h;});m[15]=1;
   m2.set(m);for(let c=0;c<4;c++){m2[c*4]=m[c*4]*.5/3;m2[c*4+1]=m[c*4+1]*.5;m2[c*4+2]=m[c*4+2]*.5;}m2[12]+=(i+.5)/3;m2[13]+=.5;m2[14]+=.5;u.SVP=m2;
   gl.bindFramebuffer(gl.FRAMEBUFFER,S.shf);gl.viewport(i*1024,0,1024,1024);if(!i)gl.clear(gl.DEPTH_BUFFER_BIT);P.shad({...u,VP:m});gl.bindVertexArray(A.v);gl.drawArrays(gl.TRIANGLES,0,A.m.solid[1]);S.stat.draws++;gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms.f);gl.viewport(0,0,W,H);}
  bind(7,S.sh);gl.enable(gl.CULL_FACE);P.hull({...u,SH:7,glass:0});gl.bindVertexArray(A.v);gl.drawArrays(gl.TRIANGLES,0,m.solid[1]);gl.disable(gl.CULL_FACE);S.stat.draws++;S.stat.tris+=m.v.length/27;A.u=u;
  const fc=i?[2.3,.62,.16]:[2.4,.85,.16];for(const[k,f]of m.flames.entries()){const p=add(b.pos,app(b.M,[f[0]+.3,f[1],f[2]],A.sc)),e=add(b.pos,app(b.M,[f[0]-f[4]*(i?1.3:1.3)*(.9+.2*hsh(Math.floor(t*24),k)),f[1],f[2]],A.sc));put(p,e,f[3]*A.sc*1.15,fc,1,k*.3+i);put(p,p,f[3]*A.sc*3.6,fc.map(c=>c*.16),0);}
  for(const l of m.lamps){const on=l[7]?ss(-.2,.4,Math.sin((t*1.1+A.seed+(l[7]>1?.5:0))*6.28318)):1,p=add(b.pos,app(b.M,l.slice(0,3),A.sc));put(p,p,l[6]*A.sc*(l[7]?1.9:1.1),l.slice(3,6).map(c=>c*(l[7]?1.1:.55)*on),0);}
  if(i){const e=[1.2,1.05,.8],f=add(b.pos,app(b.M,i===1?[2.7,-.1,0]:[4.2,.1,0],A.sc));put(f,f,.32,e.map(c=>c*1.5),0);}});
 for(const[i,A]of S.act.entries()){const b=bod[i],B=A.m.box;for(let k=0;k<(i?45:110);k++){const life=.10+.22*hsh(k,11+i),u=t/life+hsh(k,12),a=fr(u)*life,g=Math.floor(u)%997,o=[(hsh(k,g)-.5)*B[0]*.8,B[1]*.12,(hsh(k,g+3)-.5)*B[2]*.75*(1-.6*Math.max(0,hsh(k,g)*2-1))],q=add(b.pos,app(b.M,o,A.sc)),at=a=>[q[0]+(hsh(k,g+5)-.5)*5*a,q[1]+(1+3.5*hsh(k,g+6))*a-5*a*a,q[2]+(6+20*hsh(k,g+7))*a+50*a*a],c=(1-a/life)*.55;put(at(a),at(a+.013),.008,[.42*c,.46*c,.62*c],3);}}
 // my shots: bursts that leave the nose and reach the drone at HIT; sparks where they land
 const from=t=>{const b=body(S,0,t),w=v.at(b.p.x,b.p.y);return add(w,app(b.M,[4.4,-.3,0],1));};
 for(const h of HIT)for(let k=0;k<9;k++)for(const z of[-.35,.35]){const t0=h-.42+k*.055-.16,a=t-t0;if(a<0||a>.42)continue;const A=from(t0),d=sub(hitP,A),u=a/.42,e=Math.min(1,u+.10),q=add(A,d,u),r=add(A,d,e);q[1]+=z*(1-u);r[1]+=z*(1-u);put(q,r,.13,[.25,1.3,2.2],2);if(a<.05)put(A,A,1.1,[.3,.9,1.3],0);}
 if(hitAge<1.1){put(hitP,hitP,2.6*(1-hitAge/1.1),[3,1.6,.6].map(c=>c*Math.max(0,1-hitAge/.16)),0);
  for(let k=0;k<85;k++){const life=.15+.6*hsh(k,3)**2,a=hitAge-.12*hsh(k,8);if(a<0||a>life)continue;const th=hsh(k,1)*6.283,z=hsh(k,2)*2-1,sp=3+22*hsh(k,4)**2,dir=[Math.cos(th)*Math.sqrt(1-z*z)*.8+.55,z*.8+.25,Math.sin(th)*Math.sqrt(1-z*z)*.6+.35],at=a=>[0,1,2].map(j=>hitP[j]+dir[j]*sp*(1-Math.exp(-2.2*a))/2.2+(j===1?-4.9*a*a:j===2?9*a*a:0)),c=1-a/life;put(at(a),at(a+.012+.05*hsh(k,6)),.009+.010*hsh(k,5),[7*c+1,3.4*c+.4,1.1*c],3);}}
 gl.bindBuffer(gl.ARRAY_BUFFER,S.gb);gl.bufferSubData(gl.ARRAY_BUFFER,0,G.subarray(0,n*12));
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);for(const A of S.act)if(A.m.glass[1]){P.hull({...A.u,SH:7,glass:1});gl.bindVertexArray(A.v);gl.drawArrays(gl.TRIANGLES,...A.m.glass);S.stat.draws++;}
 gl.blendFunc(gl.ONE,gl.ONE);P.glow({...air,VPs:1/v.ty});inst(S.glow,6,n);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
 resolve(S.A);
 // glow of bright things; the rain takes its colour from the blurred picture behind it
 let src=S.A;S.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(6,src.t);P.down({S:6,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindFramebuffer(gl.FRAMEBUFFER,S.A.f);gl.viewport(0,0,W,H);bind(5,S.bl[Math.min(4,S.bl.length-1)].t);P.rain({...air,fw:v.fw,wind:[3,-10,1],shut:1/52});inst(S.rain,6,S.portrait?9000:18000);
 gl.blendColor(0,0,0,.55);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(6,a.t);P.up({S:6,px:[1/a.w,1/a.h],k:.62});full();}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);bind(5,S.bl[0].t);bind(6,S.A.t);P.fin({S:6,BL:5,R:[gl.canvas.width,gl.canvas.height],T:t,expo:S.expo||1.04});full();bind(4,S.nz);bind(5,S.nz);bind(6,S.nz);gl.bindVertexArray(null);}
window.STILL={make,LOOP};})();
