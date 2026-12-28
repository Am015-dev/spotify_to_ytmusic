// The city of Mainhattan Nightrun, live in the page (WebGL2). Behind the play plane only: draw it first, the actors on top.
//   CITY.make(gl | three renderer, {w, h, portrait, quality: 'auto' | 0..4, seed, mood}) -> CITY, or null without WebGL2 (then keep the old look)
//   CITY.draw(t, scroll)               t = seconds, scroll = way flown in the game's pixels
//   CITY.light(x, y, t)                -> [r, g, b, strength] of the neon at a place of the play plane (game pixels). The array is used again: copy it to keep it
//   CITY.flash(x, y, [r,g,b], power, t)  a hit lights up the walls for 0.35 s (never more than three a second)
//   CITY.front(t, scroll)              after the actors: something dark and out of focus at the very edge
(function(){
const G_=typeof window!=='undefined'?window:global,GL_=G_.CITYGLSL||require('./city-glsl.js'),B_=G_.CITYBUILD||require('./city-build.js');
// q: 0 best .. 4 plainest (low = simple surfaces, mir 0 = no mirror picture, bl = sizes of glow). px = share of the pixels, aa = samples, rain = layers, mir = mirror picture 1/n, far = metres up to which small things are drawn (canyon), hal = halos
const STEPS=[{px:1,aa:4,rain:3,mir:2,far:420,hal:1},{px:.85,aa:4,rain:3,mir:3,far:300,hal:1},{px:.7,aa:2,rain:2,mir:4,far:200,hal:1},{px:.5,aa:0,rain:1,mir:6,far:110,hal:0},{px:.38,aa:0,rain:0,mir:0,far:60,hal:0,low:1,bl:3}];
const DYN=1100,CY={LAST:STEPS.length-1};let st=null;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const fract=x=>x-Math.floor(x),h1=(a,b)=>fract(Math.sin(a*127.1+b*311.7)*43758.5453);
// camera numbers are shared with the checks: play plane = D metres before the eye
CY.view=(w,h,portrait,pitch)=>{const v=portrait?{eye:[0,95,0],pitch:pitch||-34,fov:72,D:36,yaw:1}:{eye:[0,46,96],pitch:-6.5,fov:44,D:56,yaw:0},a=v.pitch*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 v.fw=v.yaw?[c,s,0]:[0,s,-c];v.rt=v.yaw?[0,0,1]:[1,0,0];v.up=cross(v.rt,v.fw);v.ty=Math.tan(v.fov*Math.PI/360);v.tx=v.ty*w/h;v.mpp=2*v.D*v.ty/h;v.w=w;v.h=h;
 v.at=(x,y)=>{const X=(x-w/2)*v.mpp,Y=(h/2-y)*v.mpp;return[0,1,2].map(i=>v.eye[i]+v.fw[i]*v.D+v.rt[i]*X+v.up[i]*Y);};return v;};
CY.make=(host,o={})=>{
 const ren=host&&host.getContext&&!host.drawArrays?host:null,gl=ren?ren.getContext():host;
 if(!gl||!gl.drawArraysInstanced||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;gl.getExtension('OES_texture_float_linear');
 const S=st={gl,ren,seed:o.seed||7,mood:typeof o.mood==='object'?o.mood:B_.MOODS[o.mood||'bank'],portrait:!!o.portrait,auto:o.quality===undefined||o.quality==='auto',q:0,chunks:new Map(),flashes:[],lastFlash:-9,dts:[],stat:{draws:0,tris:0,built:0,buildMs:0},free:[]};
 S.q=S.auto?(S.portrait?1:0):Math.max(0,Math.min(CY.LAST,o.quality|0));
 const sh=(k,src)=>{const s=gl.createShader(k);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const mk=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=[gl.getUniformLocation(p,a.name),a.type];}
  return{use(vals){gl.useProgram(p);if(vals)this.set(vals);},set(vals){for(const k in vals){const q=u[k];if(!q)continue;const v=vals[k];switch(q[1]){case gl.FLOAT:gl.uniform1f(q[0],v);break;case gl.INT:case gl.SAMPLER_2D:gl.uniform1i(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q[0],false,v);}}}};};
 S.mk=mk;S.P={box:mk(GL_.BOXV,GL_.BOXF.replace('__LOW__','0')),low:mk(GL_.BOXV,GL_.BOXF.replace('__LOW__','1')),sky:mk(GL_.FSV,GL_.SKYF),glow:mk(GL_.GLOWV,GL_.GLOWF),down:mk(GL_.FSV,GL_.DOWNF),up:mk(GL_.FSV,GL_.UPF),fin:mk(GL_.FSV,GL_.FINF),front:mk(GL_.FSV,GL_.FRONTF)};
 // shapes: box, 20-sided cylinder, quad, triangle over the whole picture
 const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;};
 const bx=[];for(const[n,a,b]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])bx.push(...[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)*.5+(k===1?.5:0)),...n);
 const cy=[],N=20;for(let i=0;i<N;i++){const a=i/N*6.28318,b=(i+1)/N*6.28318,p=[Math.cos(a),Math.sin(a)],q=[Math.cos(b),Math.sin(b)],v=(r,y,n)=>cy.push(r[0]*.5,y,-r[1]*.5,...n),n=r=>[r[0],0,-r[1]];
  v(p,0,n(p));v(q,0,n(q));v(q,1,n(q));v(p,0,n(p));v(q,1,n(q));v(p,1,n(p));v([0,0],1,[0,1,0]);v(p,1,[0,1,0]);v(q,1,[0,1,0]);}
 S.bx=buf(new Float32Array(bx));S.nb=bx.length/6;S.cy=buf(new Float32Array(cy));S.nc=cy.length/6;S.qd=buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));
 S.tri=gl.createVertexArray();gl.bindVertexArray(S.tri);gl.bindBuffer(gl.ARRAY_BUFFER,buf(new Float32Array([-1,-1,3,-1,-1,3])));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const vao=(mesh,comp,sizes)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,mesh);const ms=comp===2?[2]:[3,3],str=comp*4;let of=0;ms.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,str,of);of+=n*4;});
  gl.bindBuffer(gl.ARRAY_BUFFER,b);const tot=sizes.reduce((a,c)=>a+c,0)*4;of=0;sizes.forEach((n,i)=>{const l=ms.length+i;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,tot,of);gl.vertexAttribDivisor(l,1);of+=n*4;});return{v,b};};
 S.slot=()=>S.free.pop()||{box:vao(S.bx,6,[4,4,4,4]),cyl:vao(S.cy,6,[4,4,4,4]),glow:vao(S.qd,2,[4,4,2])};
 S.dyn=S.slot();S.ground=S.slot();gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,S.ground.box.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([S.portrait?1200:0,-1,S.portrait?0:-1000,5, S.portrait?2700:5200,1,S.portrait?2400:2300,0, .05,.05,.05,0, 0,0,0,0]),gl.STATIC_DRAW);
 S.da=new Float32Array(DYN*16);S.dg=new Float32Array(400*10);
 // textures made by code: smooth noise that repeats (four sizes in one), letters as distances
 const tex=(w,h,ifm,fm,ty,d,wrap,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,ifm,w,h,0,fm,ty,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip&&d)gl.generateMipmap(gl.TEXTURE_2D);return t;};
 const NS=256,nd=new Uint8Array(NS*NS*4),r=B_.rng(99);for(let c=0;c<4;c++){const f=new Float32Array(NS*NS);let amp=.5,n=0;for(let cell=64>>0;cell>=4;cell>>=1){const m=NS/cell,g=Float32Array.from({length:m*m},()=>r());for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const X=x/cell,Y=y/cell,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const i1=(i+1)%m,j1=(j+1)%m;f[y*NS+x]+=amp*((g[j*m+i]*(1-a)+g[j*m+i1]*a)*(1-b)+(g[j1*m+i]*(1-a)+g[j1*m+i1]*a)*b);}n+=amp;amp*=.55;}for(let i=0;i<NS*NS;i++)nd[i*4+c]=Math.max(0,Math.min(255,((f[i]/n-.5)*1.5+.5)*255));}
 S.nz=tex(NS,NS,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,nd,gl.REPEAT,true);
 const fix={A:['00','04','26','44','40','|','02','42'],B:['00','06','36','45','44','33','03','|','33','42','41','30','00'],C:['46','16','05','01','10','40'],D:['00','06','26','45','41','20','00'],E:['46','06','00','40','|','03','33'],F:['46','06','00','|','03','33'],G:['46','16','05','01','10','40','43','23'],H:['00','06','|','40','46','|','03','43'],I:['16','36','|','26','20','|','10','30'],J:['16','46','41','30','10','01'],K:['00','06','|','46','03','40'],L:['06','00','40'],M:['00','06','23','46','40'],N:['00','06','40','46'],O:['16','36','45','41','30','10','01','05','16'],P:['00','06','36','45','44','33','03'],Q:['16','36','45','41','30','10','01','05','16','|','22','40'],R:['00','06','36','45','44','33','03','|','23','40'],S:['46','16','05','04','13','33','42','41','30','00'],T:['06','46','|','26','20'],U:['06','01','10','30','41','46'],V:['06','20','46'],W:['06','10','23','30','46'],X:['06','40','|','46','00'],Y:['06','23','46','|','23','20'],Z:['06','46','00','40']};
 const gw=32,gh=48,XG=B_.GLYPH||[],NG=27+XG.length,ld=new Uint8Array(NG*gw*gh);for(let g=0;g<NG-1;g++){const segs=[];let a=null;for(const p of XG[g-26]||fix[String.fromCharCode(65+g)]){if(p==='|'){a=null;continue;}const b=[+p[0],+p[1]];if(a)segs.push([a,b]);a=b;}
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const P=[((x+.5)/gw-.5)*5.6+2,((y+.5)/gh-.5)*8.2+3];let m=9;for(const[a,b]of segs){const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((P[0]-a[0])*dx+(P[1]-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(P[0]-a[0]-dx*k,P[1]-a[1]-dy*k));}ld[y*NG*gw+g*gw+x]=Math.min(255,m/4*255);}}
 S.gt=tex(NG*gw,gh,gl.R8,gl.RED,gl.UNSIGNED_BYTE,ld,gl.CLAMP_TO_EDGE,false);
 S.fb=(w,h,mip)=>{const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.CLAMP_TO_EDGE,mip),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h};};
 S.lm=S.fb(512,192);CY.size(o.w||gl.canvas.width,o.h||gl.canvas.height);CY.stat=S.stat;return CY;};
CY.size=(w,h,dpr)=>{const S=st,gl=S.gl;S.w=w;S.h=h;S.v=CY.view(w,h,S.portrait,S.mood.pitch);S.W=gl.canvas.width;S.H=gl.canvas.height;targets(S);};
CY.quality=q=>{if(q!==undefined&&q!==st.q){st.q=Math.max(0,Math.min(CY.LAST,q));targets(st);}return st.q;};
function targets(S){const gl=S.gl,q=STEPS[S.q];for(const f of S.fbs||[]){gl.deleteFramebuffer(f.f);if(f.t)gl.deleteTexture(f.t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}S.fbs=[];
 const W=Math.max(2,Math.round(S.W*q.px)),H=Math.max(2,Math.round(S.H*q.px)),rb=(w,h,fmt,aa,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(aa)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,aa,fmt,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);return r;};
 S.rw=W;S.rh=H;S.main=S.fb(W,H);if(!q.aa)S.main.r=[rb(W,H,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT)];S.fbs.push(S.main);S.ms=null;
 if(q.aa){const aa=Math.min(q.aa,gl.getParameter(gl.MAX_SAMPLES)),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const r=[rb(W,H,gl.RGBA16F,aa,gl.COLOR_ATTACHMENT0),rb(W,H,gl.DEPTH_COMPONENT24,aa,gl.DEPTH_ATTACHMENT)];S.ms={f,r};S.fbs.push(S.ms);}
 if(q.low&&!S.P.lite)S.P.lite=S.mk(GL_.BOXV,GL_.BOXF.replace('__LOW__','1').replace('if(W.y<.03)discard;',''));   // the mirror's simple surfaces, with the ground
 const mw=q.mir?Math.max(2,W/q.mir|0):2,mh=q.mir?Math.max(2,H/q.mir|0):2;S.mir=S.fb(mw,mh,true);S.mir.r=[rb(mw,mh,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT)];S.fbs.push(S.mir);
 S.bl=[];for(let i=1,w=W>>1,h=H>>1;i<=(q.bl||6)&&Math.min(w,h)>3;i++,w>>=1,h>>=1){const f=S.fb(w,h);S.bl.push(f);S.fbs.push(f);}gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
// which chunks are in the picture: [row, from, to] in metres before and behind the camera
function ranges(S){const v=S.v;if(S.portrait)return[['near',-40,640],['mid',10,820],['far',120,1150],['sky',900,2300]];const k=v.tx,f=(r,z)=>[r,-(96+z)*k-55,(96+z)*k+55];return[f('near',45),f('mid',205),f('far',560),f('sky',2100)];}
const skyX=(S,cx)=>S.mood.slow?S.mood.slow(cx,S.portrait):S.portrait?cx*.08:cx;
function ensure(S,cx0,all){const gl=S.gl,now=performance.now();let budget=all?1e9:1;const vis=[];
 for(const[row,a,b]of ranges(S)){const cx=row==='sky'?skyX(S,cx0):cx0,L=B_.ROW[row].len;for(let i=Math.floor((cx+a)/L);i<=Math.floor((cx+b+(all?0:L))/L);i++){const key=row+i;let c=S.chunks.get(key);const inside=i*L<=cx+b;
   if(!c&&(budget>0||inside)){budget--;const d=B_.chunk(S.seed,row,i,S.mood,S.portrait);c=S.slot();c.x0=d.x0;c.row=row;c.L=L;c.nBox=d.box.length/16;c.nBig=d.nBig;c.nCyl=d.cyl.length/16;c.cBig=d.cBig;c.nGlow=d.glow.length/10;c.gl=d.glow;for(const k of['box','cyl','glow']){gl.bindBuffer(gl.ARRAY_BUFFER,c[k].b);gl.bufferData(gl.ARRAY_BUFFER,d[k],gl.STATIC_DRAW);}S.chunks.set(key,c);S.stat.built++;}
   if(c){c.ox=c.x0-cx;c.seen=S.fr;if(inside)vis.push(c);}}}
 for(const[k,c]of S.chunks)if(S.fr-c.seen>2){S.chunks.delete(k);S.free.push(c);}
 const ms=performance.now()-now;S.stat.stepMs=ms;if(!all)S.stat.buildMs=Math.max(S.stat.buildMs,ms);return vis;}
// Traffic: a pure function of t and place, so the same moment is the same picture. Returns [boxes, glows]
const PAINT=[[.34,.33,.31],[.05,.05,.06],[.10,.13,.17],[.26,.05,.03],[.30,.22,.06],[.12,.17,.15],[.20,.20,.22]],HEADL=[1,.93,.78],TAIL=[1,.13,.015];
CY.traffic=(S,t,cx,each)=>{const M=S.mood,P=S.portrait;
 const go=(i,k,L,off,x,y,z,dir,v,fly,s)=>{const X=off+(((x+v*dir*t-cx-off)%L)+L)%L;each(i,k,X,y,z,dir,fly,s);};
 for(let i=0;i<M.cars;i++){const ln=i%4,z=[1.75,4.9,-1.75,-4.9][ln],dir=ln<2?1:-1,L=P?420:300;go(i,'car',L,P?-20:-150,Math.floor(i/4)*(L/Math.ceil(M.cars/4))+h1(i,3)*9,0,z,dir,[13,10,13,10][ln],false,h1(i,1));}
 for(let i=0;i<M.fly;i++){const ln=i%5,L=P?620:460,a=P?[[17,6],[23,-6],[13,0],[20,9],[25,-10]][ln]:[[19,-7],[27,-2],[46,-50],[58,-54],[34,-48]][ln];go(i,'fly',L,P?6:-230,Math.floor(i/5)*(L/Math.ceil(M.fly/5))+h1(i,5)*26,a[0]+(h1(i,6)-.5)*3+Math.sin(t*.7+i)*.4,a[1],ln%2?1:-1,17+4*ln,true,h1(i,2));}};
function traffic(S,t,cx){const a=S.da,g=S.dg;let n=0,m=0;const M=S.mood;
 const b=(x,y,z,sx,sy,sz,k,c,e,tx,tz,s)=>{if(n>=DYN)return;const o=n++*16;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=k;a[o+4]=sx;a[o+5]=sy;a[o+6]=sz;a[o+7]=s;a[o+8]=c[0];a[o+9]=c[1];a[o+10]=c[2];a[o+11]=e;a[o+12]=tx;a[o+13]=tz;a[o+14]=0;a[o+15]=0;};
 const l=(x,y,z,r,c,p,sp)=>{if(m>=400)return;const o=m++*10;g[o]=x;g[o+1]=y;g[o+2]=z;g[o+3]=r;g[o+4]=c[0]*p;g[o+5]=c[1]*p;g[o+6]=c[2]*p;g[o+7]=sp;g[o+8]=0;g[o+9]=0;};
 CY.traffic(S,t,cx,(i,k,x,y,z,d,fly,s)=>{const pc=PAINT[Math.floor(s*6.99)],van=s>.72,ln=van?5.4:4.4,ht=van?1.5:.75,w=1.9;
  if(!fly){b(x,.35,z,ln,ht,w,7,pc,0,.04,.08,s);if(!van)b(x-.25*d,.35+ht,z,ln*.56,.62,w*.9,7,[.03,.035,.045],0,.35,.2,s);b(x,.12,z,ln*.85,.3,w*.96,1,[.02,.02,.02],0,0,0,s);b(x+d*ln*.5,.72,z-.62,.12,.2,.42,2,HEADL,9,0,0,s);b(x+d*ln*.5,.72,z+.62,.12,.2,.42,2,HEADL,9,0,0,s);b(x-d*ln*.5,.85,z,.12,.16,w*.86,2,TAIL,6,0,0,s);
   l(x+d*(ln*.5+.6),.8,z,1.8,HEADL,.9,0);l(x+d*7,0,z,0,HEADL,.55,7);l(x-d*(ln*.5+1.5),0,z,1.4,TAIL,.7,4.5);}
  else{const c=M.neon[Math.floor(s*4.99)%M.neon.length];b(x,y,z,5,.9,2.1,7,pc,0,.22,.3,s);b(x-.3*d,y+.9,z,2.4,.6,1.5,7,[.03,.035,.045],0,.4,.3,s);b(x,y-.14,z,3.6,.14,1.5,2,[.25,.62,1],1.1,0,0,s);b(x+d*2.45,y+.35,z,.12,.18,1.3,2,HEADL,6,0,0,s);b(x-d*2.45,y+.4,z,.12,.2,1.6,2,TAIL,5,0,0,s);b(x-1.4*d,y+1,z,1.3,.1,2.6,1,[.06,.06,.07],0,0,0,s);l(x,y-.4,z,2.6,[.25,.62,1],.5,9);l(x+d*3,y+.4,z,1.7,HEADL,.6,0);}});
 for(const f of S.flashes){const k=power(f,t);if(k>0)l(f.p[0]+f.cx-cx,f.p[1],f.p[2],0,f.c,k*(S.portrait?5:9),90);}
 return[n,m];}
const power=(f,t)=>{const a=t-f.t;return a<0||a>.35?0:f.k*(1-a/.35)*(1-a/.35);};
CY.flash=(x,y,c,k,t)=>{const S=st;S.flashes=S.flashes.filter(f=>t-f.t<.35&&t>=f.t);if(t-S.lastFlash<.36&&t>=S.lastFlash)return;S.lastFlash=t;S.flashes.push({p:S.v.at(x,y),cx:S.cx||0,c,k,t});};
const out=[0,0,0,0];
CY.light=(x,y,t)=>{const S=st,p=S.v.at(x,y),a=S.mood.amb,l=S.mood.low,hg=Math.exp(-Math.max(p[1],0)/24);let r=a[0]+l[0]*hg,g=a[1]+l[1]*hg,b=a[2]+l[2]*hg;
 for(const c of S.vis||[]){if(c.row!=='near')continue;const ox=c.x0-S.cx;if(ox>p[0]+60||ox+c.L<p[0]-60)continue;const q=c.gl;for(let i=0;i<q.length;i+=10){if(!q[i+7])continue;const dx=q[i]+ox-p[0],dy=q[i+1]-p[1],dz=(q[i+2]-p[2])*.35,R=q[i+7],w=R*R*.35/(R*R*.35+dx*dx+dy*dy+dz*dz);if(w<.06)continue;r+=q[i+4]*w;g+=q[i+5]*w;b+=q[i+6]*w;}}
 for(const f of S.flashes){const k=power(f,t);if(!k)continue;const dx=f.p[0]+f.cx-S.cx-p[0],dy=f.p[1]-p[1],w=k*200/(200+dx*dx+dy*dy);r+=f.c[0]*w;g+=f.c[1]*w;b+=f.c[2]*w;}
 const m=Math.max(r,g,b,1e-4);out[0]=r/m;out[1]=g/m;out[2]=b/m;out[3]=Math.min(1,m);return out;};
CY.mood=n=>{const S=st;S.mood=B_.MOODS[n];S.v=CY.view(S.w,S.h,S.portrait,S.mood.pitch);for(const c of S.chunks.values())S.free.push(c);S.chunks.clear();S.lcx=undefined;};   // another place: all blocks new with the next picture
CY.at=(x,y)=>st.v.at(x,y);CY.tex=()=>({nz:st.nz,gt:st.gt});   // tex: noise and letters, for street.js
function measure(S){const n=performance.now(),d=n-(S.last||n);S.last=n;if(d<=0||d>400)return;S.dts.push(d);if(S.dts.length>90)S.dts.shift();S.stat.fps=1000/(S.dts.reduce((a,b)=>a+b,0)/S.dts.length);
 if(!S.auto||S.q>=CY.LAST)return;if((S.cool=(S.cool||0)+1)<36)return;const last=S.dts.slice(-24).sort((a,b)=>a-b)[12],want=S.portrait?33.4:16.8;if(last>want*1.2){CY.quality(S.q+1);S.cool=0;S.dts.length=0;}else if(S.cool>600)S.cool=36;}
CY.draw=(t,scroll,o={})=>{const S=st;if(!S)return;const gl=S.gl,v=S.v,q=STEPS[S.q],P=S.P,M=S.mood,cx=scroll*v.mpp;S.cx=cx;S.fr=(S.fr||0)+1;if(S.W!==gl.canvas.width||S.H!==gl.canvas.height)CY.size(S.w,S.h);if(!o.still)measure(S);
 const jump=S.lcx===undefined||Math.abs(cx-S.lcx)>40;S.lcx=cx;const vis=S.vis=ensure(S,cx,jump);S.stat.draws=S.stat.tris=0;
 const[nd,ng]=traffic(S,t,cx);gl.bindBuffer(gl.ARRAY_BUFFER,S.dyn.box.b);gl.bufferData(gl.ARRAY_BUFFER,S.da.subarray(0,nd*16),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,S.dyn.glow.b);gl.bufferData(gl.ARRAY_BUFFER,S.dg.subarray(0,ng*10),gl.DYNAMIC_DRAW);
 // matrices
 const n=2,f=5200,z=v.fw,x=v.rt,y=v.up,e=v.eye,A=(f+n)/(n-f),B=2*f*n/(n-f),VP=new Float32Array(16);const row=(r,a,b)=>{for(let i=0;i<3;i++)VP[i*4+r]=a[i];VP[12+r]=b;};
 row(0,x.map(k=>k/v.tx),-dot(x,e)/v.tx);row(1,y.map(k=>k/v.ty),-dot(y,e)/v.ty);row(2,z.map(k=>-k*A),dot(z,e)*A+B);row(3,z,-dot(z,e));
 let r1=-1e6,r2=-1e6,r3=-1e6,r4=-1e6;for(let k=Math.floor((cx-(S.portrait?80:260))/72);k*72<cx+(S.portrait?760:260);k++)if(B_.riverAt(S.seed,k*72+1)){if(r1<-1e5){r1=k*72;r2=r1+72;}else{r3=k*72;r4=r3+72;}}
 const lx=S.portrait?[-20,1/420]:[-150,1/300],acc=new Float32Array(15);M.neon.forEach((c,i)=>acc.set(c,i*3));const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);};for(let i=0;i<8;i++)gl.bindSampler(i,null);
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);gl.frontFace(gl.CCW);gl.disable(gl.DITHER);
 const inst=(va,verts,cnt)=>{if(!cnt)return;gl.bindVertexArray(va.v);gl.drawArraysInstanced(gl.TRIANGLES,0,verts,cnt);S.stat.draws++;S.stat.tris+=verts/3*cnt;};
 const glow=(mode,extra)=>{P.glow.use({gain:S.portrait?1.7:1,VP,eye:e,rt:x,upv:y,T:t,flip:1,mode,lx:[lx[0],lx[1],0,0],...extra});for(const c of vis){if(mode&&c.row!=='near')continue;P.glow.set({off:[c.ox,0,0,0]});inst(c.glow,6,c.nGlow);}P.glow.set({off:[0,0,0,0]});inst(S.dyn.glow,6,ng);};
 const full=()=>{gl.bindVertexArray(S.tri);gl.drawArrays(gl.TRIANGLES,0,3);S.stat.draws++;S.stat.tris++;};
 // 2 the mirror picture for wet ground and river, 3 the city
 const scene=(pr,flip,w,h,mir)=>{gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);gl.cullFace(flip<0?gl.FRONT:gl.BACK);
  bind(0,S.nz);bind(1,S.gt);bind(2,S.lm.t);bind(3,mir?S.nz:S.mir.t);
  pr.use({grey:o.grey?1:0,VP,flip,eye:flip<0?e:e,T:t,NZ:0,GL:1,LM:2,MR:3,lx:[lx[0],lx[1],0,0],fogLo:M.fogLo,fogHi:M.fogHi,amb:M.amb,low:M.low,dens:M.dens*(S.portrait?.8:1),cx,wet:1,litK:M.lit,sign:S.portrait?.2:1,R:[w,h],river:M.sea||[r1,r2,r3,r4],acc});
  for(const c of vis){const d=S.portrait?c.ox:0,few=(S.portrait&&c.row==='near'&&d>q.far)||(mir&&c.row!=='near')||(mir&&d>100);pr.set({off:[c.ox,0,0,0]});inst(c.box,S.nb,few?c.nBig:c.nBox);inst(c.cyl,S.nc,few?c.cBig:c.nCyl);}
  pr.set({off:[0,0,0,0]});inst(S.dyn.box,S.nb,nd);if(!mir)inst(S.ground.box,S.nb,1);if(o.grey)return;
  gl.disable(gl.CULL_FACE);gl.depthMask(false);P.sky.use({rx:x.map(k=>k*v.tx),uy:y.map(k=>k*v.ty),fw:z,T:t,cx,flip:1,NZ:0,fogLo:M.fogLo,fogHi:M.fogHi,sky:M.sky,star:M.dry||0});full();};
 if(o.grey){gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms?S.ms.f:S.main.f);gl.clearColor(.6,.6,.6,1);gl.clear(gl.COLOR_BUFFER_BIT);scene(P.box,1,S.rw,S.rh,false);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);   // grey film: shapes only
  if(S.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.main.f);gl.blitFramebuffer(0,0,S.rw,S.rh,0,0,S.rw,S.rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,S.W,S.H);bind(0,S.main.t);P.fin.use({S:0,grey:1});full();done(S);return;}
 // 1 light on walls and ground, from one list
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,S.lm.f);gl.viewport(0,0,512,192);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(const m of S.portrait?[1,2,3]:[1,3]){gl.viewport(0,(m-1)*64,512,64);glow(m);}gl.disable(gl.BLEND);
 if(q.mir){gl.bindFramebuffer(gl.FRAMEBUFFER,S.mir.f);scene(P.low,-1,S.mir.w,S.mir.h,true);}gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,S.mir.t);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,S.ms?S.ms.f:S.main.f);scene(q.low?P.lite:P.box,1,S.rw,S.rh,false);
 if(q.hal){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);glow(0);gl.disable(gl.BLEND);}
 gl.depthMask(true);gl.disable(gl.DEPTH_TEST);if(S.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,S.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.main.f);gl.blitFramebuffer(0,0,S.rw,S.rh,0,0,S.rw,S.rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);}
 // 4 glow of bright things, 5 rain, colours, film curve
 let src=S.main;S.bl.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(0,src.t);P.down.use({S:0,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=S.bl.length-1;i>0;i--){const a=S.bl[i],b=S.bl[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(0,a.t);P.up.use({S:0,px:[1/a.w,1/a.h],k:.85});full();}gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.FRAMEBUFFER,o.target||null);gl.viewport(0,0,S.W,S.H);bind(0,S.main.t);bind(1,S.bl[0].t);bind(2,S.nz);const nad=S.portrait?[0,-Math.tan(56*Math.PI/180)/v.ty]:[0,0];
 P.fin.use({S:0,BL:1,NZ:2,R:[S.W,S.H],nad,T:t,flow:cx*.055,expo:o.expo||(CY.expo||2.1),calm:o.calm===undefined?1:o.calm,grey:o.grey?1:0,port:S.portrait?1:0,rain:M.dry?0:q.rain,band:S.portrait?[-.2,1.2,0,0]:[-.2,1.2,0,0]});full();done(S);};
const done=S=>{const gl=S.gl;gl.bindVertexArray(null);gl.useProgram(null);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DITHER);if(S.ren&&S.ren.resetState)S.ren.resetState();};
CY.front=(t,scroll)=>{const S=st,gl=S.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,S.W,S.H);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);S.P.front.use({R:[S.W,S.H],s:scroll*S.v.mpp*.16,port:S.portrait?1:0});gl.bindVertexArray(S.tri);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);done(S);};
CY.MOODS=B_.MOODS;if(typeof module!=='undefined')module.exports=CY;else window.CITY=CY;})();
