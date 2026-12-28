// The first street on foot as ONE 3D world: ?street=new&sky=avenue. One camera, one scale; paving, cars, houses, people, shots are solid and share light, shadow, mirror and air. Draws only: the game's rules, boxes and clock are read, never written.
//   AVST.frame(c, L) -> true = the street was drawn (hook in parts/street/purefoot.js, which then draws only the panel); AVST.pt(x, metres up, z) -> place on the 2D canvas in street units.
//   ?step=1..12 stops after that pass (knowledge/3d-look/17-twelve-passes.md); ?film=0..3 pins the quality step. AVST.stat counts draws, passes, triangles.
// Order: shadow | mirror (half size) | street, cars, people, things, ground, haze (4 samples at the edges) | dark corners | sparks, spray, glows | glow of lamps | rain | film curve.
(function(){
const Q=new URLSearchParams(location.search);if(Q.get('sky')!=='avenue'||Q.get('street')!=='new')return;
const FLOOR=470,PXK=1.8/64,CAST=STREETCAST,PL=STREETPLACE,GS=STREETGLSL,LANE=PL.LANE,STEP=Q.has('step')?+Q.get('step'):12,NL=GS.NL,NF=GS.NF;
const QUAL=[{px:1,aa:4,mir:2,sh:2048,ao:1,rain:4200,cars:1},{px:.8,aa:4,mir:3,sh:1536,ao:1,rain:3000,cars:1},{px:.62,aa:4,mir:4,sh:1024,ao:0,rain:1800,cars:1},{px:.5,aa:0,mir:0,sh:1024,ao:0,rain:800,cars:0}];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},fr=x=>x-Math.floor(x),hsh=(a,b=0)=>fr(Math.sin(a*127.1+b*311.7)*43758.5453),sgn=v=>v<0?-1:1,abs=Math.abs;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const KIND={rusher:'rusher',knife:'rusher',grunt:'rusher',gunner:'gunner',gunman:'gunner',guard:'guard',shield:'guard',heavy:'heavy',bruiser:'heavy',bigheavy:'bigheavy',sninja:'sninja',ninja:'sninja',shound:'shound',hound:'shound'};
const HUE=[[.34,.52,1],[1,.78,.52],[1,.62,.34],[1,.74,.46],[.42,.95,.72],[.72,.58,1]];
const sets=()=>window.__mnr&&__mnr.SET||{},calmly=()=>{const s=sets();return!!(s.reduce||s.rm);};   // the player's settings; SET itself is not seen from here. calmly = LESS MOVEMENT
const AV=window.AVST={live:false,why:'',stat:{draws:0,passes:0,tris:0},q:0,LAST:QUAL.length-1,STEP};
let S3=null,gl=null,W=null,SC=1;   // SC = road units in a metre
/* ---------- the graphics card: programs, shapes, pictures ---------- */
function make(g,s){gl=g;if(!gl.getExtension('EXT_color_buffer_float'))throw Error('no float pictures');gl.getExtension('OES_texture_float_linear');const o={P:{},mesh:{}};
 const sh=(k,t)=>{const x=gl.createShader(k);gl.shaderSource(x,t);gl.compileShader(x);return x;};
 const mk=(n,v,f)=>{const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(n+': '+(gl.getShaderInfoLog(a)||gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p)));
  const u={};for(let i=0,c=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<c;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=[gl.getUniformLocation(p,a.name),a.type,a.size];}
  o.P[n]=vals=>{gl.useProgram(p);for(const k in vals){const q=u[k],v=vals[k];if(!q||v===undefined)continue;switch(q[1]){case gl.FLOAT:q[2]>1?gl.uniform1fv(q[0],v):gl.uniform1f(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q[0],false,v);break;default:gl.uniform1i(q[0],v);}}};};
 mk('box',GS.BOXV,GS.BOXF);mk('boxs',GS.BOXV,GS.SHF);mk('fig',GS.FIGV,GS.FIGF);mk('figs',GS.FIGV,GS.SHF);mk('car',GS.CARV,GS.CARF);mk('gnd',GS.GNDV,GS.GNDF);mk('sky',GS.FSV,GS.SKYF);mk('bake',GS.BAKEV,GS.BAKEF);mk('glow',GS.GLOWV,GS.GLOWF);mk('rain',GS.RAINV,GS.RAINF);mk('ao',GS.FSV,GS.AOF);mk('fin',GS.FSV,GS.FINF);mk('lens',GS.FSV,GS.LENSF);mk('down',CITYGLSL.FSV,CITYGLSL.DOWNF);mk('up',CITYGLSL.FSV,CITYGLSL.UPF);
 const buf=o.buf=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b;};
 const vao=o.vao=(...sets)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);let l=0;for(const[b,sizes,inst]of sets){gl.bindBuffer(gl.ARRAY_BUFFER,b);const st=sizes.reduce((a,c)=>a+c,0)*4;let of=0;for(const n of sizes){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);if(inst)gl.vertexAttribDivisor(l,1);of+=n*4;l++;}}gl.bindVertexArray(null);return v;};
 const tex=(w,h,i,f,ty,d,wr,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,ty,d);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t;};
 // the street
 const F=FOOT,st=F.S.st,way=F.WAY||{barX:[]},vw=F._in.L().vw;o.vw=vw;W=o.W=PL.build(s,{places:WORLD.PLACES.map(p=>p.x),bars:way.barX,goal:st.boss.x+vw/2-50,len:st.len,lean:150});
 if(!W.own)for(let x=-6,i=0;x<W.L+20;x+=8.6,i++){const p=placeAt(x),h=HUE[p];W.lamps.push(i%2?{x,y:6.3,z:-.4,c:[1,.74,.44],p:34,over:1}:{x,y:4.6,z:-3.2,c:h.map(v=>v*v*1.25+.04),p:44,over:1});}   // lamps on wires over the lane, just above the picture
 const cube=[];for(const[n,a,b]of[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])cube.push(...[0,1,2].map(k=>(n[k]+a[k]*i+b[k]*j)/2),...n);
 // sorted by place, in pieces of 12 m, so only what is near is drawn; what stands far back is one piece of its own
 const cb=buf(new Float32Array(cube)),A=[],far=[];for(let i=0;i<W.n;i++){const q=W.box.subarray(i*20,i*20+20);(q[2]<-15?far:A).push(q);}
 // houses throw no shadow (the lamp stands before them); small things are drawn only near the fight
 const tiny=q=>Math.max(q[4],q[5],q[6])*q[5]<.5&&q[11]<=0||q[4]*q[5]*q[6]<.004,GR=[{l:A.filter(q=>q[2]<-10.8&&!tiny(q)),s:40,wall:1},{l:A.filter(q=>q[2]>=-10.8&&!tiny(q)),s:44},{l:A.filter(q=>q[2]<-10.8&&tiny(q)),s:26,wall:1,small:1},{l:A.filter(q=>q[2]>=-10.8&&tiny(q)),s:40,small:1},{l:far,s:48,deep:1}];for(const g of GR)g.l.sort((a,b)=>a[0]-b[0]);const all=GR.flatMap(g=>g.l),D=new Float32Array(all.length*20);all.forEach((q,i)=>D.set(q,i*20));const db=buf(D);
 const piece=(a,b)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,cb);for(const l of[0,1]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,l*12);}gl.bindBuffer(gl.ARRAY_BUFFER,db);for(let l=0;l<5;l++){gl.enableVertexAttribArray(2+l);gl.vertexAttribPointer(2+l,4,gl.FLOAT,false,80,a*80+l*16);gl.vertexAttribDivisor(2+l,1);}gl.bindVertexArray(null);return{v,n:b-a};};
 o.pieces=[];const chop=(from,to,size,deep,g)=>{let i=from;while(i<to){const x0=all[i][0];let j=i+1;while(j<to&&all[j][0]<x0+size)j++;const p=piece(i,j);p.x0=x0;p.x1=x0;for(let k=i;k<j;k++){p.x0=Math.min(p.x0,all[k][0]-all[k][4]/2);p.x1=Math.max(p.x1,all[k][0]+all[k][4]/2);}p.deep=deep;p.wall=g.wall;p.small=g.small;o.pieces.push(p);i=j;}};{let i=0;for(const g of GR){chop(i,i+g.l.length,g.s,g.deep,g);i+=g.l.length;}}
 // cars: three shapes, many instances
 const PAINT=[[.05,.06,.075],[.22,.23,.24],[.075,.10,.19],[.20,.045,.035],[.045,.13,.115],[.27,.265,.25],[.10,.085,.075],[.13,.15,.17]];o.paint=PAINT;o.cars=[0,1,2].map(k=>{const v=PL.car(k),b=buf(new Float32Array(48*8),gl.DYNAMIC_DRAW);return{n:v.length/7,b,d:new Float32Array(48*8),v:vao([buf(v),[3,4]],[b,[4,4],1])};});
 const sq=buf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1])),half=buf(new Float32Array([0,-1,1,-1,1,1,0,-1,1,1,0,1]));o.sq=vao([sq,[2]]);o.tri=vao([buf(new Float32Array([-1,-1,3,-1,-1,3])),[2]]);o.rain=vao([half,[2]]);o.GN=1400;o.ga=new Float32Array(o.GN*12);o.gb=buf(o.ga,gl.DYNAMIC_DRAW);o.glow=vao([half,[2]],[o.gb,[4,4,4],1]);
 const NS=256,nd=new Uint8Array(NS*NS*4);let rs=99;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
 for(let c=0;c<4;c++){const f=new Float32Array(NS*NS);let amp=.5,sum=0;for(let cell=64;cell>=2;cell>>=1){const m=NS/cell,g=Float32Array.from({length:m*m},rnd);for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const X=x/cell,Y=y/cell,i=X|0,j=Y|0;let a=X-i,b=Y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const G=(i,j)=>g[(j%m)*m+i%m];f[y*NS+x]+=amp*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b);}sum+=amp;amp*=.55;}for(let i=0;i<NS*NS;i++)nd[i*4+c]=255*clamp((f[i]/sum-.5)*1.7+.5,0,1);}
 o.nz=tex(NS,NS,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,nd,gl.REPEAT,true);
 {const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},c=mkc(2048,2048),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,2048,2048);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';W.words.forEach((w,i)=>{const n=w.length,cw=1024/n,X=(i%2)*1024,Y=(i>>1)*128;[...w].forEach((l,k)=>{x.save();x.translate(X+(k+.5)*cw,Y+66);x.font='900 112px "Arial Black",Arial,Helvetica,sans-serif';x.scale(Math.min(l==='I'||l===' '?1.5:2.3,cw*.84/Math.max(20,x.measureText(l).width)),1);x.fillText(l,0,2);x.restore();});});
  const a=x.getImageData(0,0,2048,2048).data;let q=c;for(const n of[1024,512,256]){const k=mkc(n,n),y=k.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(q,0,0,n,n);q=k;}x.imageSmoothingQuality='high';x.drawImage(q,0,0,2048,2048);const b=x.getImageData(0,0,2048,2048).data,d=new Uint8Array(2048*2048*2);for(let i=0;i<2048*2048;i++){d[i*2]=a[i*4];d[i*2+1]=Math.min(255,b[i*4]*1.2);}
  o.wd=tex(2048,2048,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,d,gl.CLAMP_TO_EDGE,true);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an){gl.bindTexture(gl.TEXTURE_2D,o.wd);gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);}}
 // light of all lamps on the house fronts and on the ground, once
 o.LX=[-26,1/(W.L+62),0,0];o.lm=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,o.lm);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA16F,2048,128,2);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
 {const a=[];for(const l of W.lamps)a.push(l.x,l.y,l.z,0,...l.c,l.p);const v=vao([sq,[2]],[buf(new Float32Array(a)),[4,4],1]),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,2048,128);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(v);for(const m of[0,1]){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,o.lm,0,m);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);o.P.bake({m,LX:o.LX});gl.drawArraysInstanced(gl.TRIANGLES,0,6,W.lamps.length);}gl.disable(gl.BLEND);gl.deleteFramebuffer(f);gl.bindTexture(gl.TEXTURE_2D_ARRAY,o.lm);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);}
 o.tex=tex;o.fbs=[];warm();return o;}
const placeAt=x=>{let i=0;WORLD.PLACES.forEach((p,k)=>{if(x*SC>=p.x)i=k;});return i;};
// bodies are made by a helper thread while the first metres are walked; one that is needed earlier is made at once
let wk=null;function warm(){if(wk||typeof Worker==='undefined')return;try{wk=new Worker(URL.createObjectURL(new Blob(['const window=self;('+STREETCAST_SRC+')(self);onmessage=e=>{for(const k of e.data){const v=self.STREETCAST.build(k).v;postMessage([k,v],[v.buffer]);}};'],{type:'text/javascript'})));wk.onmessage=e=>{CAST.take(e.data[0],e.data[1]);};wk.onerror=()=>{};wk.postMessage(CAST.KINDS.filter(k=>k!=='kai'));}catch(e){}}
const mesh=k=>{const o=S3.mesh[k];if(o)return o;const m=CAST.build(k);return S3.mesh[k]={m,n:m.n,v:S3.vao([S3.buf(m.v),[3,3,4,4,2]])};};
function size(q,w,h){const o=S3,k=q.px+'|'+q.aa+q.mir+q.sh+w+'x'+h+(AV.shot?'L':'');if(o.key===k)return;o.key=k;for(const f of o.fbs){gl.deleteFramebuffer(f.f);for(const t of f.t||[])gl.deleteTexture(t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}
 const Wd=o.w=Math.round(w*q.px),H=o.h=Math.round(h*q.px),fb=(w,h,mip)=>{const t=o.tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.CLAMP_TO_EDGE,mip),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t:[t],r:[],w,h};},rb=(f,w,h,fm,a,at)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,a,fm,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);f.r.push(r);};
 const dtex=(w,h,cmp)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,cmp?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_MAG_FILTER,cmp?gl.LINEAR:gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(cmp)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);return t;};
 o.A=fb(Wd,H);o.dt=dtex(Wd,H);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.dt,0);o.A.t.push(o.dt);
 o.ms={f:gl.createFramebuffer(),t:[],r:[]};gl.bindFramebuffer(gl.FRAMEBUFFER,o.ms.f);const aa=Math.min(q.aa,gl.getParameter(gl.MAX_SAMPLES));rb(o.ms,Wd,H,gl.RGBA16F,aa,gl.COLOR_ATTACHMENT0);rb(o.ms,Wd,H,gl.DEPTH_COMPONENT24,aa,gl.DEPTH_ATTACHMENT);
 o.mir=null;if(q.mir){o.mir=fb(Math.max(2,Math.round(Wd/q.mir)),Math.max(2,Math.round(H/q.mir)),true);rb(o.mir,o.mir.w,o.mir.h,gl.DEPTH_COMPONENT24,0,gl.DEPTH_ATTACHMENT);}
 o.ao=q.ao?fb(Wd>>1,H>>1):null;o.lens=AV.shot?fb(Wd>>1,H>>1,true):null;o.sf={f:gl.createFramebuffer(),t:[o.sm=dtex(q.sh,q.sh,1)],r:[],w:q.sh,h:q.sh};gl.bindFramebuffer(gl.FRAMEBUFFER,o.sf.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.sm,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 o.bl=[];for(let i=1,a=Wd>>1,b=H>>1;i<=6&&Math.min(a,b)>6;i++,a>>=1,b>>=1)o.bl.push(fb(a,b));o.fbs=[o.A,o.ms,o.sf,...o.bl,...[o.mir,o.ao,o.lens].filter(Boolean)];}
/* ---------- the camera: low, near, behind the hero's shoulder, so that the street runs into the depth. It draws only: S.camX, the borders and all places stay the game's ----------
   It turns to the side the foes are on (both sides: from the side, farther away), pulls back in a big fight, leans into the run, gives a short kick on a hit. SET.reduce: no lean, no kick, slower turns. */
const CM={},CAMS={wide:{yaw:50,back:14,pit:7,fov:40,H:4.55,u:-.36,fy:-.70},tall:{yaw:60,back:20,pit:8,fov:50,H:4.9,u:-.42,fy:-.70}};AV.cams=CAMS;
const SHOTS={A:{wide:{yaw:84,back:20,pit:4,fov:50,H:3.0,u:-.34,fy:-.86,roll:1.5},tall:{yaw:86,back:20,pit:5,fov:58,H:3.5,u:-.22,fy:-.50,roll:1.5}},B:{wide:{yaw:60,back:16,pit:3,fov:44,H:2.75,u:-.36,fy:-.92,roll:2.5},tall:{yaw:71,back:20,pit:5,fov:60,H:3.95,u:-.42,fy:-.47,roll:2}},C:{wide:{yaw:8,back:8,pit:1,fov:18,H:3.6,u:-.28,fy:-.82,roll:2},tall:{yaw:30,back:14,pit:2,fov:24,H:3.8,u:-.30,fy:-.50,roll:2}},D:{wide:{yaw:72,back:16,pit:0,fov:60,H:2.8,u:-.42,fy:-.96,roll:4},tall:{yaw:82,back:18,pit:2,fov:64,H:3.4,u:-.30,fy:-.55,roll:3}}};AV.shots=SHOTS;
const shotCam=(Q.get('cam')||'').toUpperCase();AV.shot=Q.get('shot')==='1'?(SHOTS[shotCam]?shotCam:'B'):'';   // ?shot=1&cam=A..D: the near cameras; read at every picture, so tests may change AVST.shot
function camera(S,asp,port){const q=Math.PI/180,K=(AV.shot?SHOTS[AV.shot]:CAMS)[port?'tall':'wide'],still=calmly(),hx=X(S.P.x),hz=Z(S.P.z);
 let L=0,R=0,n=0,big=0;for(const e of S.E){if(e.dead||!e.seen)continue;const d=X(e.x)-hx;if(abs(d)>13)continue;n++;if(e.boss)big=1;if(d<-.6)L=Math.max(L,ss(12,7,-d));else R=1;}
 const sd=L>0?(R?1-(port?.6:1.05)*L:1-2*L):1,pull=clamp((n-2)/3,0,1)*.24+big*.30+(L>0&&R?.70*L:0),bo=L>0&&R?L:0,g=last.gap||CM.S!==S,k=r=>g?1:1-Math.exp(-dt*r);CM.S=S;
 CM.sd=mix(CM.sd||0,sd,k(still?1.6:3.2));CM.pl=mix(CM.pl||0,pull,k(1.8));{let m=0;if(V&&!g)for(const e of S.E){const d=X(e.x)-hx;if(e.dead||!e.seen||abs(d)>6)continue;const p=sub([X(e.x),1,Z(e.z)],V.eye),w=dot(V.fw,p);m=Math.max(m,w<.3?1.6:abs(dot(V.rt,p))/w/V.tx);}CM.ft=g?0:clamp((CM.ft||0)+(m>.74?dt*4.2*Math.min(1,m-.62):m<.62?-dt*.22:0),0,.55);}   // whoever is near stays inside the picture
 if(AV.shot){let t=0;if(V&&!g)for(const e of S.E){const d=X(e.x)-hx;if(e.dead||abs(d)<1.2||abs(d)>(port?9:7)||d*(CM.sd||1)<0)continue;const p=sub([X(e.x),1,Z(e.z)],V.eye),x=dot(V.rt,p)/Math.max(.6,dot(V.fw,p))/V.tx;if(abs(x)>.70&&abs(x)>abs(t))t=x;}const lim=port?.30:.14;CM.tn=g?0:clamp((CM.tn||0)+(t?dt*3.2*sgn(t)*Math.min(1,abs(t)-.55):-dt*.5*(CM.tn||0)),-lim,lim);}else CM.tn=0;   // near camera: it turns towards a foe at the edge
 CM.bo=mix(CM.bo||0,bo,k(3));CM.x=mix(CM.x||0,hx,k(13));CM.z=mix(CM.z||0,hz,k(7));CM.y=mix(CM.y||0,J(S.P.y),k(6));CM.v=mix(CM.v||0,still?0:clamp(S.P.vx/SC/4,-1,1),k(3));
 const kt=now-Math.max(last.kick||-9,-9),kick=still||kt>.24?0:Math.sin(kt*52)*(1-kt/.24)*(last.kp||.05)*([0,.5,1][sets().shake]??1),w=CM.sd,yaw=(w>0?mix(K.back,K.yaw,w):mix(K.back,-K.yaw*.8,-w))*q+(AV.turn||0)+CM.tn,pit=(K.pit+CM.pl*9)*q,ty=Math.tan(K.fov*q/2),tx=ty*asp,H=K.H*(1+CM.pl+CM.ft),D=H/2/ty,c={tx,ty};
 c.fw=[Math.sin(yaw)*Math.cos(pit),-Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];c.rt=nrm(cross(c.fw,[0,1,0]));c.up=cross(c.rt,c.fw);
 const u=K.u*clamp(w*1.4,-1,1)*(1-CM.bo)-CM.v*.05,F=[CM.x,CM.y*.55,CM.z*.8];c.eye=[0,1,2].map(i=>F[i]-c.fw[i]*D-c.rt[i]*u*tx*D-c.up[i]*K.fy*ty*D);c.eye[1]=Math.max(AV.shot?.45:.7,c.eye[1])+kick*.5;c.eye[2]=Math.max(c.eye[2],-1.2);
 const rl=(CM.v*1.1*sgn(w)+kick*9+(still?0:(K.roll||0)*clamp(abs(S.P.vx/SC)/3,0,1)*sgn(w)))*q;{const a=c.rt,b=c.up,C=Math.cos(rl),Sn=Math.sin(rl);c.rt=a.map((v,i)=>v*C-b[i]*Sn);c.up=b.map((v,i)=>v*C+a[i]*Sn);}
 if(AV.near){const T=AV.near.slice(0,3),d=AV.near[3]/2/ty;c.eye=T.map((v,i)=>v-c.fw[i]*d);}   // AVST.near = [x, y, z, metres of picture height]: close looks for the tests
 const nn=.8,f=300,A=(f+nn)/(nn-f),B=2*f*nn/(nn-f),M=c.VP=new Float32Array(16),row=(i,a,b)=>{for(let k=0;k<3;k++)M[k*4+i]=a[k];M[12+i]=b;};
 row(0,c.rt.map(k=>k/tx),-dot(c.rt,c.eye)/tx);row(1,c.up.map(k=>k/ty),-dot(c.up,c.eye)/ty);row(2,c.fw.map(k=>-k*A),dot(c.fw,c.eye)*A+B);row(3,c.fw,-dot(c.fw,c.eye));c.nf=[nn,f];c.hx=hx;
 // how far the picture reaches along the street: where its left and right edge meet the houses
 const reach=s=>{const d=[0,2].map(i=>c.fw[i]+c.rt[i]*s*tx),t=d[1]<-.02?(c.eye[2]+14)/-d[1]:1e3;return c.eye[0]+clamp(d[0]*t,-FAR,FAR);},a=reach(-1),b=reach(1);c.x0=Math.min(a,b,c.eye[0])-2;c.x1=Math.max(a,b,c.eye[0])+2;return c;}
const FAR=78;
const KEY=nrm([.55,.42,-.68]),KD=nrm([-.86,.50,.10]);   // ONE hard light, low, from the side: a lamp down the street behind him
function sunBox(T,z){const x=nrm(cross([0,1,0],z)),y=cross(z,x),m=new Float32Array(16),hx=11.5,hy=7;[[x,1/hx],[y,1/hy],[z,-1/24]].forEach(([a,k],r)=>{for(let j=0;j<3;j++)m[j*4+r]=a[j]*k;m[12+r]=-dot(a,T)*k;});m[15]=1;return m;}
/* ---------- memory: who moved how since the last picture ---------- */
let S0=null,now=0,dt=0,ME=new WeakMap(),BOD=[],PT=[],BT=[],LI=[],FEET=[],seenF=new WeakSet(),ebs=[],pbs=[],bmb=[],pr0=new WeakMap(),last={},cam=0,tint=HUE[0].slice(),V=null;
const X=x=>x/SC,Z=z=>-LANE+(z==null?1:z)*2*LANE,Y=y=>{const d=FLOOR-y;return d<=56?d*PXK:56*PXK+(d-56)*.0105;},J=y=>Math.max(0,FLOOR-y)*.0098;
const mem=(e,k)=>{let m=ME.get(e);if(!m||m.k!==k){m={k,x:X(e.x),z:Z(e.z),y:0,vx:0,vz:0,fa:e.facing<0?-Math.PI:0,off:0,seed:hsh(BOD.length+(e.x|0)*.13+k.length)};ME.set(e,m);}return m;};
const light=(x,y,z,c,p,l=.12)=>{LI.push({x,y,z,c,p,t:now,l});if(LI.length>12)LI.shift();};
const part=(k,x,y,z,vx,vy,vz,l,c,w,g=9.8)=>{if(PT.length>520)PT.shift();PT.push({k,x,y,z,vx,vy,vz,t:0,l,c,w,g,r:Math.random0()});};
let seed=7;Math.random0=()=>(seed=(seed*16807)%2147483647)/2147483647;   // own dice: the game's stay untouched
const rn=(a,b)=>a+(b-a)*Math.random0();
function sparks(x,y,z,dir,n,c,v=5){for(let i=0;i<n;i++)part('s',x,y,z,dir*rn(.2,1)*v+rn(-1.5,1.5),rn(-.1,1)*v*.7,rn(-.8,.9)*v*.5,rn(.14,.5),c||[7,3.4,1.0],rn(.010,.020));}
function splash(x,z,k,n=7){FEET.unshift({x,z,t:now,k});if(FEET.length>12)FEET.pop();for(let i=0;i<n*k;i++){const a=rn(0,6.283),v=rn(.5,1.5)*k;part('d',x+Math.cos(a)*.08,.02,z+Math.sin(a)*.08,Math.cos(a)*v,rn(.8,2.2)*Math.min(1.5,.6+k*.5),Math.sin(a)*v,rn(.16,.36),[.45,.52,.62],.011);}}
function boom(x,z){for(const b of BOD)if(!b.kick&&abs(b.x-x)<2)b.kick=1;light(x,1.1,z,[1,.52,.18],55,.42);sparks(x,.6,z,0,60,[9,4,1.1],9);for(let i=0;i<46;i++)part('s',x,.4,z,rn(-8,8),rn(1,9),rn(-6,6),rn(.3,.9),[8,2.6,.5],rn(.014,.03));for(let i=0;i<15;i++){const a=rn(0,6.283);part('f',x+rn(-.5,.5),rn(.3,1.2),z+rn(-.4,.4),Math.cos(a)*rn(.4,2.2),rn(.5,2.6),Math.sin(a)*rn(.3,1.4),rn(.25,.5),[1,.45,.12],rn(.45,.85),-1);}for(let i=0;i<13;i++){const a=rn(0,6.283);part('m',x+rn(-.7,.7),rn(.3,1.5),z+rn(-.6,.4),Math.cos(a)*rn(.4,1.6),rn(.5,1.5),Math.sin(a)*.6,rn(.9,1.7),[.10,.095,.10],rn(.7,1.2),-.4);}for(let k=0;k<4;k++)splash(x+rn(-1.4,1.4),z+rn(-.8,.8),2,9);chunks(x,.5,z,8);}
function chunks(x,y,z,n){for(let i=0;i<n;i++){if(BT.length>=18)BT.shift();BT.push({x,y,z,vx:rn(-4,4),vy:rn(2,6),vz:rn(-2.5,2.5),a:rn(0,6),w:rn(-14,14),t:0});}}
function hook(){if(hook.d)return;hook.d=1;const hf0=FOOT.hitFeel;FOOT.hitFeel=function(e,d,src){if(hf0)hf0.apply(this,arguments);if(e&&d>0&&AV.live)e._a3={hp:e.hp+d,d,t:FOOT.S.time,dir:src&&src.vx?sgn(src.vx):sgn(e.x-FOOT.S.P.x),mel:!!(src&&src.melee)};};}   // the film files are loaded before the game: hooked at the first picture
function sync(S){if(S!==S0){S0=S;ME=new WeakMap();BOD=[];PT=[];BT=[];LI=[];FEET=[];ebs=S.eb.slice();pbs=S.pb.slice();bmb=[];last={};now=S.time;cam=X(S.camX);}
 const raw=S.time-now;last.gap=raw>.35||raw<0;dt=clamp(raw,0,.1);if(raw<0){PT=[];LI=[];FEET=[];}now=S.time;last.n=(last.n||0)+1;
 const P=S.P,pm=mem(P,'kai');
 // shots that are new or gone
 for(const b of S.eb)if(ebs.indexOf(b)<0&&!last.gap){let g=null,d=1e9;for(const e of S.E)if(abs(e.x-b.x)<d){d=abs(e.x-b.x);g=e;}const m=g&&ME.get(g),h=m&&m.muz||[X(b.x),Y(b.y),Z(b.z)];light(h[0],h[1],h[2]+.2,[1,.22,.10],16,.10);part('f',h[0]+sgn(b.vx)*.10,h[1],h[2],0,0,0,.07,[1.6,.35,.12],.26,0);sparks(h[0],h[1],h[2],sgn(b.vx),7,[8,1.6,.5],5);if(m)m.rec=1;}
 for(const b of ebs)if(S.eb.indexOf(b)<0&&!last.gap&&b.x>S.camX&&b.x<S.camX+S3.vw){sparks(X(b.x),Y(b.y),Z(b.z),-sgn(b.vx),9,[8,2,.7],4);light(X(b.x),Y(b.y),Z(b.z)+.3,[1,.3,.15],5,.08);}
 for(const b of pbs)if(S.pb.indexOf(b)<0&&!last.gap&&b.x>S.camX-40&&b.x<S.camX+S3.vw+40){sparks(X(b.x),Y(b.y),Z(b.z)+.15,-sgn(b.vx),8,[8,5,1.7],4.5);light(X(b.x),Y(b.y),Z(b.z)+.3,[1,.72,.35],5,.08);}
 ebs=S.eb.slice();pbs=S.pb.slice();
 for(const b of bmb)if(S.bombsL.indexOf(b)<0&&!last.gap){last.boom=now;boom(X(b.x),Z(b.z));}if(S.bombsL.length>bmb.length)last.thr=now;bmb=S.bombsL.slice();
 for(const f of S.fx)if(f.pic&&!seenF.has(f)){seenF.add(f);if(/rocket-hit|boom/.test(f.pic)&&!(last.boom>now-.25)&&!last.gap){last.boom=now;boom(X(f.x),Z(f.z));}}
 if(P.shotT>(last.st||0)+1e-4){last.lst=now;pm.rec=1;const h=pm.muz;if(h&&!last.gap){light(h[0],h[1],h[2]+.25,[1,.66,.30],13,.08);part('f',h[0]+P.facing*.14,h[1],h[2],0,0,0,.055,[1.8,1.1,.45],.22,0);sparks(h[0],h[1],h[2],P.facing,4,[8,5,1.6],4);part('c',h[0]-P.facing*.2,h[1]+.05,h[2]+.05,-P.facing*rn(.5,1.6),rn(1.8,2.9),rn(.4,1.4),1.6,[1.0,.62,.16],.020);}}last.st=P.shotT;
 if(P.mel>(last.mel||0)+1e-6){last.mt=now;last.side=!last.side;}last.mel=P.mel;if(P.hurtT>(last.hu||0)+1e-6){last.ht=now;light(X(P.x),1.2,Z(P.z)+.6,[1,.2,.12],10,.14);sparks(X(P.x),1.2,Z(P.z)+.2,P.kx>0?1:-1,10,[7,2.4,.8],4);}last.hu=P.hurtT;
 const g=S.gd;if(g){const b=g.blocks+g.parries;if(last.bl!=null&&b>last.bl){const x=X(P.x)+P.facing*.55;light(x,1.3,Z(P.z)+.4,[1,.75,.4],22,.16);sparks(x,1.25,Z(P.z)+.1,P.facing,26,[9,6,2.4],7);}last.bl=b;}
 // the fallen
 for(const e of S.E){if(e._a3&&!e._a3.s){const h=e._a3;h.s=1;const m=ME.get(e),real=(h.hp-e.hp)/h.d>.5;if(m){m.hit=now;m.hd=h.dir;m.real=real;const y=h.mel?1.25:1.2;sparks(m.x-h.dir*.2,y,m.z+.2,real?h.dir:-h.dir,h.mel?22:real?8:12,real?[8,4.4,1.4]:[7,7,7],h.mel?6:4.5);if(h.mel)light(m.x-h.dir*.3,1.3,m.z+.5,[1,.82,.6],14,.10);}}
  if(e.dead&&!e._a3d){e._a3d=1;const m=ME.get(e);if(m&&!e.gone&&e.seen){BOD.push({m,e,k:m.k,t:now,x:m.x,z:m.z,f:e.facing,dir:sgn(e.x-P.x)*e.facing,sc:m.sc,far:last.boom>now-.25?1.7:e._a3&&e._a3.mel?1.25:.7});if(BOD.length>7)BOD.shift();}}}
 BOD=BOD.filter(b=>b.x>X(S.camX)-4);
 for(const p of S.pr)if((p.k==='gold'||p.k==='barrel')&&p.hp<=0&&!pr0.has(p)){pr0.set(p,1);if(!last.gap){chunks(X(p.x),.5,Z(p.z),12);sparks(X(p.x),.5,Z(p.z),0,18,[8,4.5,1.4],5);}}
 // small things fly on their own: gravity, one bounce
 for(const p of PT){p.t+=dt;p.vy-=p.g*dt;const k=p.k==='m'||p.k==='f'?Math.exp(-dt*2.2):1;p.vx*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.015&&p.k!=='m'&&p.k!=='f'){p.y=.015;if(p.k==='d')p.t=9;else{p.vy=abs(p.vy)*.38;p.vx*=.6;p.vz*=.6;}}}PT=PT.filter(p=>p.t<p.l);
 for(const p of BT){p.t+=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.w*dt;if(p.y<.04){p.y=.04;p.vy=abs(p.vy)*.3;p.vx*=.55;p.vz*=.55;p.w*=.5;}}BT=BT.filter(p=>p.t<2.6);
 LI=LI.filter(l=>now-l.t<l.l&&now>=l.t);}
/* ---------- from the game's state to a body: which pose, how fast, where ---------- */
const danger=e=>e.boss&&e.sbT>0||e.tele>0||e.state==='wind',HOT=/^(lunge|charge|bash|dash|pounce|sb_go)$/;
const REACH={rusher:290,heavy:570,guard:130,sninja:300};
function move(e,m,x,z){if(last.gap){m.vx=m.vz=0;}else if(dt>0){const k=1-Math.exp(-dt*22);m.vx=mix(m.vx,clamp((x-m.x)/dt,-13,13),k);m.vz=mix(m.vz,clamp((z-m.z)/dt,-6,6),k);}m.x=x;m.z=z;m.face=e.facing<0?-1:1;const f=e.facing<0?-Math.PI:0;m.fa+=(f-m.fa)*(1-Math.exp(-dt*(last.gap?99:15)));if(last.gap)m.fa=f;}
function steps(m,sc,q){if(!m.up)return;for(const i of[0,1]){const u=m.up[i];if(m.pu&&m.pu[i]>.03&&u<=.03&&!q.air&&m.v>.7){const f=i?m.fL:m.fR,c=Math.cos(m.fa),s=Math.sin(m.fa);splash(m.x+(f[0]*c+f[2]*s)*sc,m.z+(-f[0]*s+f[2]*c)*sc,clamp(m.v/3.4,.45,1.15)*(sc>1.15?1.4:1));}}m.pu=m.up.slice();}
const wpos=(m,p,sc)=>{const c=Math.cos(m.fa),s=Math.sin(m.fa);return[m.x+(p[0]*c+p[2]*s)*sc,m.yy+p[1]*sc,m.z+(-p[0]*s+p[2]*c)*sc];};
function draw1(OUT,k,m,q,sc,o){const M=mesh(window.STREETFIGS?STREETFIGS.who(k,m):k);q.t=now;q.face=m.face;q.vz=q.vz||0;const O=CAST.pose(M.m,m,q,dt);m.sc=sc;OUT.push(Object.assign({M,O,m,sc,x:m.x,y:m.yy,z:m.z,fa:m.fa,seed:m.seed||0,dang:0,hit:0,dim:0,hero:0},o));}
function me(S,OUT){const P=S.P,m=mem(P,'kai'),W_=S.way,x=X(P.x),z=Z(P.z);move(P,m,x,z);const f=P.facing<0?-1:1,air=!P.onGround;m.yy=J(P.y);const q={vx:m.vx*f,vz:m.vz*f,st:'stand',sp:14,freeR:1,freeL:1},sh=now-(last.lst==null?-9:last.lst),ml=now-(last.mt==null?-9:last.mt),th=now-(last.thr==null?-9:last.thr);
 m.rec=(m.rec||0)*Math.exp(-dt*16);q.rec=m.rec;const v=abs(m.vx);
 if(P.hp<=0){last.dead=last.dead==null?now:last.dead;q.fallen=now-last.dead;q.dir=-1;q.st='limp';q.sp=9;q.vx=q.vz=0;q.far=.6;m.yy=0;}
 else{last.dead=null;m.air=mix(m.air||0,air?1:0,1-Math.exp(-dt*(air?26:18)));q.air=m.air<.02?0:m.air;
  if(m.wasAir&&!air){q.land=2.6;splash(x,z,2,9);}m.wasAir=air;
  if(P.hurtT>0){q.st='hurt';q.sp=30;q.freeR=q.freeL=0;}
  else if(P.dash>0){q.st='dash';q.sp=40;q.freeR=q.freeL=0;q.air=1;q.legs=[[.56,.03,.1],[-.70,.20,-1.0]];if(!last.gap&&Math.random0()<dt*60){splash(x-f*.4,z,1.3,6);}}
  else if(P._gd){q.st='guard';q.sp=30;q.freeR=q.freeL=0;}
  else if(ml<.30){const s=last.side;q.st=ml<.045?(s?'punchL':'punchR'):(s?'punchR':'punchL');q.sp=ml<.2?46:18;q.freeR=q.freeL=0;if(ml<.04){q.st='k_wind';}q.vx*=.4;}
  else if(th<.42){q.st=th<.09?'throw0':'throw1';q.sp=32;q.freeR=q.freeL=0;}
  else if(sh<.5){q.st='aim';q.sp=30;q.freeR=q.freeL=0;}
  else if(air){q.st=P.vy<0?'rise':'fall';q.sp=16;q.freeR=q.freeL=0;}
  else if(S.win>0&&W_&&W_.key){q.st='win';q.sp=9;q.freeR=q.freeL=0;}
  else if(now-(last.ht==null?-9:last.ht)<.62){q.st='low';q.sp=10;}
  else if(v>.7){q.st='run';q.sp=12;}
  if(air&&P.dash<=0)q.legs=P.vy<0?[[.30,.36,-.25],[-.30,.10,-.9]]:[[.20,.16,.15],[-.20,.12,-.4]];}
 const sc=1.0,blink=P.inv>0&&!(P.hurtT>0)&&P.hp>0?.0:0;steps(m,sc,q);draw1(OUT,'kai',m,q,sc,{hero:1,hit:P.hurtT>.27?.4:0,dim:blink});const o=OUT[OUT.length-1];
 const w=(m.c?m.c.w:0),h=m.hand[0];m.muz=wpos(m,[h[0]+.42*Math.cos(w),h[1]+.05+.42*Math.sin(w),h[2]],sc);
 const at=(k,i,wa,dx,dy)=>{const p=m.hand[i],c=Math.cos(wa),s=Math.sin(wa),R=CAST.ONE.slice();R.set([c,-s,0,p[0]+dx,s,c,0,p[1]+dy,0,0,1,p[2]],0);OUT.push({M:mesh(k),O:R,m,sc,x:m.x,y:m.yy,z:m.z,fa:m.fa,seed:.3,dang:0,hit:0,dim:0,hero:1});};
 if(P.w!=='pistol'&&P.hp>0&&q.st!=='win')at('gun',0,w,.14,.04);if(P._gd)at('buckler',1,0,.10,.02);if(q.st==='win')at('key',0,0,0,.24);last.meO=o;}
function them(S,OUT,DG){const P=S.P,px=X(P.x);const A=S.E.filter(e=>!e.dead&&KIND[e.id]);
 for(const e of A){const k=KIND[e.id],m=mem(e,k),f=e.facing<0?-1:1,dog=k==='shound',sc=dog?1.18:clamp(e.h/64,.94,1.52)*(k==='bigheavy'?1.02:1);
  // nobody stands inside somebody: only the picture gives way
  let x=X(e.x),z=Z(e.z),to=0;const d=x-px,min=dog?.75:.52+.28*sc;if(abs(z-Z(P.z))<1.1&&abs(d)<min&&!(P.dash>0)&&!/charge|dash|pounce/.test(e.state))to=(d<0?-1:1)*(min-abs(d));for(const o of A)if(o!==e){const dx=x-X(o.x);if(abs(dx)<.72&&abs(z-Z(o.z))<.8)to+=(dx<0||dx===0&&A.indexOf(e)<A.indexOf(o)?-1:1)*(.72-abs(dx))*.5;}m.off=last.gap?to:m.off+clamp(to-m.off,-5*dt,5*dt);
  move(e,m,x+m.off,z);m.yy=e.boss?0:J(e.y);const q={vx:m.vx*f,vz:m.vz*f,sp:12,freeR:0,freeL:1},st=e.state;m.rec=(m.rec||0)*Math.exp(-dt*11);q.rec=m.rec;
  const dn=danger(e),hot=HOT.test(st)&&k!=='gunner';if(dn){const left=e.boss?e.sbT:e.tele;if(!m.dn||left>m.tm)m.tm=Math.max(left,.05);m.dn=1;m.dg=clamp(1-left/m.tm,0,1);}else m.dn=0;const dg=hot?1:dn?.35+.65*m.dg:0;m.D=0;m.dgS=mix(m.dgS||0,dg,1-Math.exp(-dt*18));
  const open=st==='stun'||st==='open'||e.open||e._opn>now;
  if(k==='rusher'){q.st=st==='crouch'||e.tele>0?'k_wind':st==='lunge'?'k_hit':m.v>.9?'k_run':'k_idle';q.sp=st==='lunge'?42:st==='crouch'?11:13;if(m.rec2>now)q.st='k_hit';}
  else if(k==='gunner'){const a=st==='pop'||e.tele>0||m.rec>.05;q.st=a?'g_aim':'g_idle';q.sp=a?16:9;q.freeR=!a;q.freeL=!a;}
  else if(k==='guard'){q.st=open?'s_open':st==='wind'?'s_wind':st==='bash'?'s_hit':'s_idle';q.sp=st==='bash'?40:st==='wind'?10:12;q.freeL=0;}
  else if(k==='sninja'){q.st=open?'n_open':e.tele>0||st==='wind'?'n_wind':st==='dash'?'n_dash':'n_idle';q.sp=st==='dash'?44:12;q.freeL=0;if(st==='dash'){q.air=1;q.legs=[[.60,.04,.1],[-.70,.16,-.9]];}}
  else if(k==='heavy'){q.st=open?'h_open':st==='wind'?'h_wind':st==='charge'?'h_charge':'h_idle';q.sp=st==='charge'?22:9;q.freeL=st!=='wind';q.freeR=st!=='wind'&&st!=='charge';}
  else if(k==='bigheavy'){const a=e.atk;q.st=open?'h_open':st==='sb_tel'?{swing:'b_swing',charge:'b_coil',pound:'b_up'}[a]:st==='sb_go'?{swing:'b_hit',charge:'h_charge',pound:'b_down'}[a]:st==='sb_rec'?'h_open':'h_idle';q.sp=st==='sb_go'?36:9;q.freeR=q.freeL=q.st==='h_idle';}
  else if(dog){q.st=open?'open':e.tele>0||st==='crouch'?'wind':st==='pounce'?'leap':'run';q.sp=st==='pounce'?30:12;m.ai=mix(m.ai||0,st==='pounce'?1:0,1-Math.exp(-dt*20));q.air=m.ai<.03?0:m.ai;q.tilt=st==='pounce'?clamp(.45-(e.sT||0)*1.6,-.4,.45):0;}
  if(open){q.shake=1;if(Math.random0()<dt*22){const h=wpos(m,m.head||[0,1.6,0],sc);sparks(h[0],h[1],h[2]+.1,rn(-1,1),3,[6,6.5,8],2.6);}}
  const hk=now-(m.hit==null?-9:m.hit);if(hk<.20&&m.real&&k!=='bigheavy'&&k!=='heavy'&&!hot){q.st=dog?q.st:'hurt';q.sp=38;}if(hk<.03&&dt>0)m.vy=(m.vy||0)-.9;
  if(k==='heavy'||k==='bigheavy'){const pm=m.pu;if(pm&&m.up&&[0,1].some(i=>pm[i]>.03&&m.up[i]<=.03)&&m.v>1.2)last.quake=now;}
  steps(m,sc,q);draw1(OUT,k,m,q,sc,{dang:m.dgS,hit:hk<.07?(m.real?.30:.12)*(1-hk/.07):0});const w=m.c&&m.c.w||0,h=m.hand&&m.hand[0];if(h)m.muz=wpos(m,[h[0]+.40*Math.cos(w),h[1]+.07+.40*Math.sin(w),h[2]],sc);
  // red light where the blow will land; it grows while he winds up
  if((dn||hot)&&!dog||dog&&(e.tele>0||hot)){const R=k==='bigheavy'?({swing:130,charge:360,pound:560}[e.atk]||400):REACH[k]||560;if(!m.l0||!hot)m.l0=[m.x,f];const r=X(dog?abs(P.x+f*130-e.x):R),g=k==='gunner'?.8:1,pw=(hot?1.5:.25+1.15*m.dg)*g;for(const s of e.atk==='pound'&&e.boss?[-1,1]:[m.l0[1]])if(DG.length<3)DG.push([m.l0[0]+s*.35,m.l0[0]+s*r,dog?Z(st==='pounce'?e.pz:P.z):m.z,pw]);
   if(m.head){const h=wpos(m,m.head,sc);m.D=pw;last.dl=[h[0]+f*.5,h[1]-.1,h[2]+.15,pw];}}
 }
 for(const b of BOD){const t=now-b.t,m=b.m;if(!b.done||t<1.2){b.done=1;m.yy=0;const q={st:'limp',face:b.f<0?-1:1,sp:10,vx:0,vz:0,fallen:t,dir:b.dir,far:b.far,t:now};CAST.pose(mesh(b.k).m,m,q,dt);if(!b.hitg&&t>.42){b.hitg=1;if(!last.gap)splash(b.x+b.dir*b.f*.8,b.z,2,9);}}
  OUT.push({M:mesh(window.STREETFIGS?STREETFIGS.who(b.k,b.m):b.k),O:m.O,m,sc:b.sc||1,x:b.x,y:0,z:b.z,fa:b.f<0?-Math.PI:0,seed:m.seed||0,dang:0,hit:t<.05?.3:0,dim:ss(.1,.8,t),hero:0});}}
function things(S,OUT){const put=(k,x,y,z,fa,sc=1,o)=>OUT.push(Object.assign({M:mesh(k),O:CAST.ONE,x,y,z,fa,sc,seed:hsh(x|0),dang:0,hit:0,dim:0,hero:0},o));
 for(const p of S.pr){if(p.hp<=0)continue;const x=X(p.x);if(x<V.x0-2||x>V.x1+2)continue;if(p.k==='barrel')put('barrel',x,0,Z(p.z),.35,1.06,{hit:p.fl>0?.5:0});else if(p.k==='gold')put('gold',x,0,Z(p.z),-.38,1.02,{hit:p.fl>0?.5:0});}
 const bobs=(k,p,sc,y=.52)=>put(k,X(p.x),y+.07*Math.sin(p.t*4),Z(p.z),now*1.5+p.x,sc,{glow:1});
 for(const p of S.pk){const k=p.k==='heal'?'heal':p.k==='bomb'?'bomb':/^w_/.test(p.k)?'gun':'ammo';bobs(k,p,k==='gun'?1.25:k==='bomb'?1.5:1.15);}
 for(const b of S.bombsL)put('bomb',X(b.x),Y(b.y),Z(b.z),b.t*9,1.0,{fly:1});
 const Wy=S.way,G=S3.goal;if(G!==undefined){const u=Wy&&S.win>0?ss(0,.8,now-(Wy.exit||now)):0;for(const s of[-1,1])put('leaf',G+s*(.49+.86*u),.04,-2.02-.10*u,s>0?0:-Math.PI*0,1,{mirr:s});if(u>.6&&!Wy.key)put('key',G,1.15+.06*Math.sin(now*4),-2.0,now*1.6,1.5,{glow:1});last.door=u;}
 // shots: solid, each batch one mesh with a bone for every shot
 const batch=(k,L)=>{if(!L.length)return;const O=new Float32Array(54*4);L.slice(0,18).forEach((b,i)=>O.set(b,i*12));OUT.push({M:mesh(k),O,x:0,y:0,z:0,fa:0,sc:1,seed:0,dang:0,hit:0,dim:0,hero:0,shot:1});};
 const row=(b,l)=>{const sp=Math.hypot(b.vx,b.vy)||1,c=b.vx/sp,s=-b.vy/sp;return[c*l,-s,0,X(b.x),s*l,c,0,Y(b.y),0,0,1,Z(b.z)];};
 batch('bolt',S.pb.filter(b=>abs(b.x-S.P.x)/SC>.95).map(b=>row(b,b.kind==='pel'?.7:1.15)));batch('boltr',S.eb.filter(b=>{const by=(S.P.x-b.x)*sgn(b.vx);return by>-60;}).map(b=>row(b,1.15)));
 batch('bits',BT.map(p=>{const c=Math.cos(p.a),s=Math.sin(p.a),k=1-ss(2.1,2.6,p.t);return[c*k,-s*k,0,p.x,s*k,c*k,0,p.y,0,0,k,p.z];}));}
/* ---------- cars drive by behind the kerb, a pure function of time ---------- */
function traffic(cx,out,CR){const L=S3.cars,n=[0,0,0],put=(k,x,z,yaw,c)=>{const g=L[k],i=n[k]++;if(i>=48)return;const p=k===1?[.62,.36,.05]:S3.paint[c%8];g.d.set([x,-.14,z,yaw,...p,hsh(c,k)*9+(k===2?64:0)],i*8);};
 const near=[];for(const[z,v,gap,sd]of W.lanes||[[-4.75,7.5,13,1],[-7.95,-6.2,11,2]]){const o=now*v,i0=Math.floor((cx-30-o)/gap),i1=Math.ceil((cx+50-o)/gap);for(let i=i0;i<=i1;i++){const h=hsh(i,sd);if(h>.60)continue;const x=i*gap+o+hsh(i,sd+5)*4,k=hsh(i,sd+9)<.24?1:hsh(i,sd+9)>.84?2:0;put(k,x,z,v>0?0:Math.PI,Math.floor(hsh(i,sd+3)*8));near.push([x,z,1,sgn(v)]);}}
 for(const c of W.cars){if(c.x<V.x0-3||c.x>Math.min(V.x1+3,cx+46)||c.z<-44||c.x>cx+22&&c.z<-20)continue;put(c.k,c.x,c.z,c.yaw!==undefined?c.yaw:c.side>0?Math.PI/2:-Math.PI/2,c.c);if(c.park)near.push([c.x,c.z,1,0]);}
 near.sort((a,b)=>abs(a[0]-cx-2)-abs(b[0]-cx-2));for(let i=0;i<8;i++)CR.push(...(near[i]||[0,0,0,0]));for(const[x,z,,d]of near){if(!d)continue;const s=.62;for(const q of[-1,1]){out([x+d*2.32,.55,z+q*s],0,.34,[1.0,.86,.62],0);out([x-d*2.3,.62,z+q*s],0,.20,[1.0,.10,.03],0);}if(d>0)out([x+2.4,.5,z],[x+7.5,.25,z],.9,[.10,.09,.07],3);}L.forEach((g,k)=>{g.c=n[k];gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,g.d.subarray(0,n[k]*8));});}
/* ---------- one picture ---------- */
function render(S,L){const o=S3,q=QUAL[AV.q],c2=gl.canvas,P=o.P;size(q,c2.width,c2.height);const asp=c2.width/c2.height,port=asp<1,stat=AV.stat={draws:0,passes:0,tris:0};
 sync(S);const cx=X(S.P.x)+3;if(S.shake>(last.sk||0)+1){last.kick=now;last.kp=clamp(S.shake*.012,.03,.14);}last.sk=S.shake||0;if(now-(last.quake||-9)<.02){last.kick=now;last.kp=.05;}if(last.gap)last.pv=null;else if(dt>0&&V){last.pv=V.VP;last.pdt=dt;}V=camera(S,asp,port);AV.V=V;
 const pl=placeAt(cx+1),k=last.n<2?1:1-Math.exp(-dt*2);tint=tint.map((v,i)=>mix(v,HUE[pl][i],k));
 const OUT=[],DG=[];last.dl=null;o.goal=X(S.st.boss.x+o.vw/2-50);const G=o.ga;let gn=0;const spr=(a,b,w,c,t,sd=0)=>{if(gn>=o.GN)return;G.set([a[0],a[1],a[2],w,...(b||a),sd,c[0],c[1],c[2],t],gn++*12);};
 me(S,OUT);them(S,OUT,DG);things(S,OUT);
 if(window.STREETIMPACT)STREETIMPACT({S,ME,LI,PT,OUT,last,now,dt,light,part,splash,spr,FEET,BOD,X,Y,Z,W});   // ?shot=1: what shots, blows, steps and falls do (street-impact.js)
 if(AV.dry)return;   // tests: movement goes on, nothing is sent to the card
 const CR=[];traffic(cx,spr,CR);
 // lamps nearest to the fight; the fight's own flashes
 const calm=calmly()||sets().flash===0,SI=[];   // police lamps: red and blue in turn, under one and a half a second; still when the player wants no flashing
 for(const c of W.cars){if(!c.siren||c.x<V.x0-6||c.x>V.x1)continue;const w=calm?.5:.5+.5*Math.sin(now*7.5+c.x);for(const[s,k,h]of[[-1,w,[1,.05,.03]],[1,1-w,[.05,.20,1]]]){const e=ss(.25,.9,k),x=c.x+Math.sin(c.yaw)*s*.34,z=c.z+Math.cos(c.yaw)*s*.34;SI.push({x:x+s*.3,y:1.75,z:z+.9,c:h,p:120*e+4,si:1});spr([x,1.50,z],0,.28+.5*e,h.map(v=>v*(.4+3.2*e)),0);spr([x,1.6,z],0,2.4*e+.2,h.map(v=>v*.16*e),0);}}
 const c0=[cx,1.2,0],LP=[],LC=[],near=[...W.lamps,...SI].filter(l=>l.z>-14&&abs(l.x-cx)<15).map(l=>{const w=ss(15,9,abs(l.x-cx));return[l.p*w/((l.x-cx)**2*.6+l.z*l.z*.8+12),l,w];}).sort((a,b)=>b[0]-a[0]),cutp=near[NL]?near[NL][0]:0;for(let i=0;i<NL;i++){const n=near[i];if(!n){LP.push(0,99,0,0);LC.push(0,0,0);continue;}LP.push(n[1].x,n[1].y,n[1].z,n[1].p*n[2]*Math.min(1,(1-cutp/n[0])*1.6));LC.push(...n[1].c);}
 const FPa=[],FC=[],fl=LI.map(l=>({...l,p:l.p*(1-(now-l.t)/l.l)}));if(last.dl)fl.push({x:last.dl[0],y:last.dl[1],z:last.dl[2],c:[1,.06,.03],p:.55*last.dl[3]});if(last.door>0)fl.push({x:o.goal,y:1.4,z:-1.6,c:[1,.66,.34],p:14*last.door});const sett=sets(),fk=sett.flash===2||sett.flash===undefined?1:sett.flash?.45:.12;fl.sort((a,b)=>b.p-a.p);for(let i=0;i<NF;i++){const l=fl[i];FPa.push(...(l?[l.x,l.y,l.z,l.p*fk]:[0,0,0,0]));FC.push(...(l?l.c:[0,0,0]));}
 const FT=[];for(let i=0;i<12;i++){const f=FEET[i];FT.push(...(f?[f.x,f.z,now-f.t,Math.min(1.6,f.k)]:[0,0,0,0]));}
 const CS=[];for(const f of OUT){if(f.shot||CS.length>=96||f.y>1.6)continue;const m=f.m,c=Math.cos(f.fa),s=Math.sin(f.fa),lie=f.dim>0,up=1/(1+f.y*1.6);if(m&&m.fR&&!lie&&f.M.m.rig)for(const p of[m.fR,m.fL])CS.push(f.x+(p[0]*c+p[2]*s)*f.sc,f.z+(-p[0]*s+p[2]*c)*f.sc,.24*f.sc,.62*up);else CS.push(f.x+(lie&&m&&m.head?m.head[0]*c*.5:0),f.z,m?.55*f.sc:.50,.62*up);}while(CS.length<96)CS.push(0,0,1,0);CS.length=96;
 // the one hard light. Near camera: the warm glow down the street, low and ahead of him (dark people, warm edges, shadows towards us); the headlights of a car that comes takes it over, so all shadows run
 let kd=KD,kc=[2.5,1.95,1.35],am=[.012,.018,.036];if(AV.shot){kc=[4.4,2.2,.8];am=[.010,.028,.050];kd=KEY;if(!calmly()){let b=null;for(let i=0;i<32;i+=4){const d=CR[i]-V.hx;if(CR[i+3]<0&&d>2&&d<26&&(!b||d<b[0]))b=[d,CR[i+1]];}if(b){const w=ss(26,14,b[0])*ss(2,6,b[0]),v=nrm([b[0],1.1,b[1]-Z(S.P.z)]);kd=nrm(KEY.map((k,i)=>mix(k,v[i],.85*w)));kc=kc.map((k,i)=>mix(k,[4.8,3.4,2.1][i],w));}}AV.key=kd;}
 const SV=sunBox([cx+.5,1.2,-1],kd),st=STEP,U={eye:V.eye,T:now,st,NZ:0,LM:1,SH:2,WD:3,KD:kd,KC:kc,AM:am,SHOT:[AV.shot?1:0,.35,5,0],FARC:[.34,.14,.035],TINT:tint,SV,LP,LC,FP:FPa,FC,LX:o.LX,VP:V.VP,flip:1,low:0};if(PL.light)PL.light(U,cx,spr);   // the set's own two colours (street-set.js)
 const lum1=c=>{const l=c[0]*.3+c[1]*.6+c[2]*.1;return c.map(v=>v/Math.max(l,.02));};let gA=[.28,1.08,2.6],gB=[2.15,.55,.10];if(AV.shot&&U.CO){gA=lum1(U.CO);gB=lum1(U.WA);U.KC=gB.map((v,i)=>mix(v,kc[i]/2.7,.3)*2.7);U.FARC=gB.map(v=>v*.19);U.TINT=U.TINT.map(v=>v*.55);}
 if(AV.shot){let f=null;for(const e of S.E)if(!e.dead&&e.seen){const d=X(e.x)-V.hx;if(abs(d)<8&&(!f||abs(d)<abs(f)))f=d;}CM.po=mix(CM.po??2.4,f===null?2.4:f*.6,last.gap?1:1-Math.exp(-dt*2));U.POOL=[V.hx+CM.po,Z(S.P.z),.075];}   // one pool of light, between him and the nearest foe   // the picture is graded to the same two, the key light is the warm one
 const bind=(i,x,ar)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(ar?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,x);},pass=(f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);stat.passes++;},inst=(v,n,c)=>{if(!c)return;gl.bindVertexArray(v);gl.drawArraysInstanced(gl.TRIANGLES,0,n,c);stat.draws++;stat.tris+=n/3*c;},full=()=>{gl.bindVertexArray(o.tri);gl.drawArrays(gl.TRIANGLES,0,3);stat.draws++;};
 const boxes=(pr,far,sm)=>{P[pr](pr==='box'?undefined:{VP:SV,flip:1});for(const p of o.pieces){const a=pr==='boxs'?cx-10:V.x0,b=pr==='boxs'?cx+12:V.x1;if(p.deep&&!far||far===2&&(p.deep||p.x0>cx+34)||p.x1<a-(p.deep?12:0)||p.x0>b||p.small&&(!sm||p.x0>cx+26||p.x1<cx-20))continue;if(pr==='boxs'&&p.wall)continue;inst(p.v,36,p.n);}};
 const figs=(pr,flt)=>{for(const f of OUT){if(flt&&!flt(f)||f.x&&(f.x<V.x0-3||f.x>Math.min(V.x1+3,cx+44)))continue;if(pr==='fig')who(!!f.m);if(window.STREETDRAWN&&STREETDRAWN.fig(pr,f,gl,U,V,S,OUT,flt&&pr==='fig'))continue;P[pr]({BN:f.O,M:[f.x,f.y,f.z,f.sc],TR:[Math.cos(f.fa),Math.sin(f.fa)],dang:f.dang,hit:f.hit,seed:f.seed,dim:f.dim,hero:f.hero,BT:9});if(window.STREETFIGS)STREETFIGS.tex(gl,f.M.m);gl.bindVertexArray(f.M.v);gl.drawArrays(gl.TRIANGLES,0,f.M.n);stat.draws++;stat.tris+=f.M.n/3;}};
 const cars=()=>{for(const g of o.cars)inst(g.v,g.n,g.c);};
 bind(0,o.nz);bind(1,o.lm,1);bind(3,o.wd);bind(4,o.nz);bind(5,o.nz);bind(6,o.nz);bind(2,o.sm);
 gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.colorMask(true,true,true,true);
 if(st>=6){bind(2,o.nz);pass(o.sf.f,o.sf.w,o.sf.h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);boxes('boxs',0,1);P.figs({VP:SV,flip:1});figs('figs',f=>!f.shot&&abs(f.x-cx)<13);gl.disable(gl.POLYGON_OFFSET_FILL);bind(2,o.sm);}
 const who=v=>gl.colorMask(true,true,true,v||!AV.shot);   // near camera: only people write the fourth number of a point, so the lens knows them, whatever shader the street wears
 const scene=(flip)=>{const u={...U,flip,low:flip<0?1:0};who(false);P.box(u);boxes('box',flip<0?2:1,flip>0);P.car(u);cars();who(true);P.fig(u);figs('fig',flip<0?f=>f.x<cx+14:0);who(true);};
 if(o.mir&&st>=8){bind(4,o.nz);pass(o.mir.f,o.mir.w,o.mir.h);gl.clearColor(.03,.035,.055,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(-1);bind(4,o.mir.t[0]);gl.generateMipmap(gl.TEXTURE_2D);}
 pass(o.ms.f,o.w,o.h);gl.clearColor(0,0,0,AV.shot?0:1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(1);who(false);
 while(DG.length<3)DG.push([0,0,0,0]);const GP=[];for(let i=0;i<7;i++){const g=W.gaps[i];GP.push(...(g?[g[0],g[1],0,0]:[-999,1,0,0]));}
 P.gnd({...U,MR:4,R:[o.w,o.h],cx,PL:[...W.P,1e6].slice(0,7),DG:DG.flat(),CR,FT,CS,GP,ZB:[W.gaps[4][0],3.2,0,0],nmir:o.mir?1:0});gl.bindVertexArray(o.sq);gl.drawArrays(gl.TRIANGLES,0,6);stat.draws++;stat.tris+=2;
 const rays={rx:V.rt.map(k=>k*V.tx),uy:V.up.map(k=>k*V.ty),fw:V.fw};P.sky({...U,...rays});gl.depthMask(false);full();who(true);
 // light in the air
 const lum=st>=12?1:0,ga=st>=11?1:0;if(lum)for(const l of W.lamps){if(l.over||l.x<V.x0-2||l.x>V.x1||l.x>cx+60||l.p<4)continue;const w=clamp(.30+l.p*.035,.4,1.9);spr([l.x,l.y,l.z],0,w*(l.z<-20?1.5:1),l.c.map(v=>v*(l.z>-4?.018:.085)*Math.min(1.4,.4+l.p*.05)),0);if(ga&&l.p===17)spr([l.x,l.y,l.z],[l.x,.1,l.z+.2],1.9,l.c.map(v=>v*.085),3);}
 if(ga)for(const l of W.lamps)if(l.over&&l.x>V.x0&&l.x<cx+34)spr([l.x,l.y+.4,l.z],[l.x-.2,.0,l.z-.3],2.5,l.c.map(v=>v*.045),3);
 if(ga)for(let i=0;i<7;i++){const x=Math.floor(cx/5+i-3)*5+hsh(Math.floor(cx/5+i-3),3)*4,z=-3.1-hsh(x|0,5)*5;spr([x,.7+.3*Math.sin(now*.3+i),z],0,1.9,tint.map(v=>v*.030+.030),2,hsh(x|0));}
 if(ga)for(let i=Math.floor((cx-12)/11);i<=(cx+44)/11;i++){const x=i*11+3+hsh(i,4)*4,z=-3.5-hsh(i,6)*1.2;let c=[.010,.011,.015];for(const l of[...near.slice(0,NL).map(n=>n[1]),...SI]){const a=l.p*.030/((l.x-x)**2+(l.y-1.5)**2+(l.z-z)**2+2);c=c.map((v,k)=>v+l.c[k]*a);}if(W.own){const m=.5/Math.max(.5,...c);c=c.map(v=>v*m);}for(let k=0;k<7;k++){const u=fr(now*.16+k/7+hsh(i)),y=.1+u*3.1;spr([x+u*u*1.3+.18*Math.sin(now*.9+k*2+i),y,z],0,.35+u*1.15,c.map(v=>Math.min(v,.5)*(1-u)*ss(0,.12,u)*2.2),5,hsh(i,k)*9);}}
 for(const f of OUT){if(f.glow){spr([f.x,f.y+.05,f.z],0,.75,[.62,.42,.16],0);}if(f.fly)spr([f.x,f.y,f.z],0,.35,[1.2,.7,.2],0);}
 for(const b of S.pb)if(abs(b.x-S.P.x)/SC>.95){const p=[X(b.x),Y(b.y),Z(b.z)],d=sgn(b.vx);spr(p,0,.30,[.60,.34,.10],0);spr([p[0]-d*.95,p[1],p[2]],[p[0]+d*.1,p[1],p[2]],.035,[1.6,.8,.2],1);}
 for(const b of S.eb){const p=[X(b.x),Y(b.y),Z(b.z)],d=sgn(b.vx);if((S.P.x-b.x)*d<-60)continue;spr(p,0,.46,[.85,.07,.04],0);spr([p[0]-d*.8,p[1],p[2]],[p[0]+d*.05,p[1],p[2]],.07,[1.8,.10,.05],1);}
 for(const e of S.E){const m=ME.get(e);if(e.dead||!m||!m.dgS||m.dgS<.05)continue;const h=m.head&&wpos(m,m.head,m.sc||1),f=e.facing<0?-1:1;if(h)spr([h[0]+f*.12,h[1]+.03,h[2]+.12],0,.13+.13*m.dgS,[.62*m.dgS,.03*m.dgS,.012*m.dgS],0);if(m.k==='gunner'&&m.muz&&m.dn){spr(m.muz,0,.07+.12*m.dg,[2.2*m.dg,.12,.05],0);const a=m.muz,x1=X(S.P.x);spr([a[0],a[1],a[2]],[mix(a[0],x1,1.0),a[1]-.02,a[2]],.012+.012*m.dg,[1.6*m.dg+.3,.05,.03],1);}}
 for(const p of PT){const a=1-p.t/p.l;if(p.k==='s'||p.k==='d'||p.k==='c'){const l=p.k==='d'?.022:.028;spr([p.x-p.vx*l,p.y-p.vy*l,p.z-p.vz*l],[p.x,p.y,p.z],p.w,p.c.map(v=>v*(p.k==='c'?1.6:a)),1);}else if(p.k==='f')spr([p.x,p.y,p.z],0,p.w*(1+p.t/p.l*.7),p.c.map(v=>v*2.2*a*a),0);else spr([p.x,p.y,p.z],0,p.w*(1+p.t*.9),p.c.map(v=>v*a),2,p.r);}
 for(const f of FEET){const a=now-f.t;if(a>.4)continue;spr([f.x,.015,f.z],0,.10+a*1.3*f.k,[.20,.23,.28].map(v=>v*(1-a/.4)*(AV.shot?.3:1)),4);}
 // drops burst on shoulders and hoods
 for(const f of OUT){if(!f.m||!f.m.head||f.dim>.5||st<9)continue;const h=wpos(f.m,f.m.head,f.sc);for(let i=0;i<9;i++){const b=now*7+i*.37+f.seed*9,n=Math.floor(b),u=fr(b),a=hsh(n,i)*6.28,r=hsh(n,i+9),x=h[0]+Math.cos(a)*(.10+.20*r)*f.sc,y=h[1]+(.17-.26*r*r)*f.sc,z=h[2]+Math.sin(a)*(.10+.14*r);spr([x,y,z],[x+Math.cos(a)*.07*u,y+(.10*u-.16*u*u),z+Math.sin(a)*.05*u],.007,[.42*(1-u),.48*(1-u),.60*(1-u)],1);}}
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,o.gb);gl.bufferSubData(gl.ARRAY_BUFFER,0,G.subarray(0,gn*12));P.glow({VP:V.VP,eye:V.eye,rt:V.rt,up:V.up,R:[o.w,o.h],px:2*V.ty/o.h,NZ:0,T:now});inst(o.glow,6,gn);gl.disable(gl.BLEND);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,o.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,o.A.f);gl.blitFramebuffer(0,0,o.w,o.h,0,0,o.w,o.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);stat.passes++;
 gl.disable(gl.DEPTH_TEST);const ao=o.ao&&st>=5;if(ao){pass(o.ao.f,o.ao.w,o.ao.h);bind(5,o.dt);P.ao({D:5,nf:V.nf,t:[V.tx,V.ty],R:[o.ao.w,o.ao.h]});full();bind(5,o.nz);}
 let src=o.A;o.bl.forEach((b,i)=>{pass(b.f,b.w,b.h);bind(6,src.t[0]);P.down({S:6,px:[.5/src.w,.5/src.h],first:i?0:1});full();src=b;});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.DEPTH_TEST);pass(o.A.f,o.w,o.h);bind(6,o.bl[Math.min(3,o.bl.length-1)].t[0]);P.rain({VP:V.VP,eye:V.eye,fw:V.fw,wind:[-2.2,-11,1],T:now,R:[o.w,o.h],BL:6});inst(o.rain,6,q.rain);gl.disable(gl.DEPTH_TEST);
 gl.blendColor(0,0,0,.55);gl.blendFunc(gl.ONE,gl.CONSTANT_ALPHA);for(let i=o.bl.length-1;i>0;i--){const a=o.bl[i],b=o.bl[i-1];pass(b.f,b.w,b.h);bind(6,a.t[0]);P.up({S:6,px:[1/a.w,1/a.h],k:.62});full();}gl.disable(gl.BLEND);
 // three judges: the place where one plays is sharp; only the far street goes soft, smear is for a dash
 let LE={};if(o.lens){const dp=p=>dot(V.fw,sub(p,V.eye)),h=dp([V.hx,1,Z(S.P.z)]);let fa=h;for(const e of S.E)if(!e.dead&&e.seen&&abs(X(e.x)-V.hx)<7)fa=Math.max(fa,dp([X(e.x),1,Z(e.z)]));pass(o.lens.f,o.lens.w,o.lens.h);bind(6,o.A.t[0]);P.lens({S:6});full();bind(1,o.lens.t[0]);gl.generateMipmap(gl.TEXTURE_2D);bind(2,o.dt);LE={DP:2,PV:last.pv||V.VP,eye:V.eye,...rays,nf:V.nf,str:calmly()||!last.pv?0:Math.min(3,(S.P.dash>0?.040:.008)/last.pdt),foc:[.1,Math.max(h+15,fa+4)]};}
 pass(null,c2.width,c2.height);bind(6,o.A.t[0]);bind(5,o.bl[0].t[0]);bind(4,ao?o.ao.t[0]:o.nz);P.fin({...LE,DP:o.lens?2:4,S:6,BL:5,AO:4,LN:1,SHOT:U.SHOT,GA:gA,GB:gB,R:[c2.width,c2.height],Ra:ao?[o.ao.w,o.ao.h]:[1,1],T:now,expo:AV.expo||1.25,st:ao?st:Math.min(st,st>=12?12:4.4),grey:0});full();for(const i of[2,4,5,6])bind(i,o.nz);gl.bindVertexArray(null);AV.OUT=OUT;}
/* ---------- the bridge to the game ---------- */
AV.pt=(x,ym,z)=>{const L=FOOT._in.L(),p=[X(x),ym,Z(z)],w=dot(V.fw,sub(p,V.eye)),m=V.VP,Hc=AV.full||L.cv.height/(L.dpr||1),cx=(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,cy=(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,c=L.cv,d=L.dpr||1;return[((cx*.5+.5)*c.width/d-(L.box.x-L.ox))/L.sc+FOOT.S.camX,((.5-cy*.5)*Hc-(L.box.y-L.oy))/L.sc+FOOT.look.t0];};
const NAME={ammo:'AMMO',heal:'HEART',bomb:'BOMB',w_shot:'SHOTGUN',w_hmg:'FAST GUN',w_rocket:'ROCKET'};
function words(c,S,L){const u=1/L.sc,far=x=>[S.P,...S.E].every(a=>a.dead||abs(a.x-x)>70),say=(t,x,y,z,col)=>{const[a,b]=AV.pt(x,y,z);c.font='800 '+13*u+'px monospace';c.textAlign='center';c.textBaseline='alphabetic';c.lineWidth=3*u;c.lineJoin='round';c.strokeStyle='rgba(6,6,12,.85)';c.strokeText(t,a,b);c.fillStyle=col;c.fillText(t,a,b);};
 for(const p of S.pr)if(p.hp>0&&(p.k==='gold'||p.k==='barrel')&&far(p.x)&&p.x>S.camX-30&&p.x<S.camX+L.vw+60)say(p.k==='gold'?'LOOT':'EXPLODES',p.x,p.k==='gold'?1.0:1.28,p.z,p.k==='gold'?'#ffe08a':'#ffab9a');
 if(AV.shot)edge(c,S,L);
 for(const p of S.pk)if(far(p.x))say(NAME[p.k]||p.k.replace(/^w_/,'').toUpperCase(),p.x,1.08,p.z,'#ffe08a');}
// a foe near him but outside the picture: an arrow at the edge he will come from, red and larger while he winds up
function edge(c,S,L){const u=1/L.sc,cw=L.cv.width/(L.dpr||1),bx=(v)=>(v-(L.box.x-L.ox))*u+S.camX;for(const e of S.E){if(e.dead||abs(X(e.x)-V.hx)>14)continue;const p=sub([X(e.x),1.1,Z(e.z)],V.eye),w=dot(V.fw,p),s=dot(V.rt,p);if(w>.8&&abs(s)<w*V.tx*.97)continue;
  const l=s<0?-1:1,hot=danger(e)||HOT.test(e.state),k=(hot?20:13)*u,x=l<0?bx(8)+k:bx(cw-8)-k,y=AV.pt(S.P.x,1.35,S.P.z)[1];c.fillStyle=hot?'#ff3b2e':'#ffb25a';c.strokeStyle='rgba(6,6,12,.9)';c.lineWidth=3*u;c.lineJoin='round';c.beginPath();c.moveTo(x+l*k,y);c.lineTo(x,y-k);c.lineTo(x,y+k);c.closePath();c.stroke();c.fill();}}
AV.want=()=>!!(window.WORLD&&window.FILMV&&FILMV.want()&&!AV.why&&FOOT.S&&FOOT.S.st===FOOT.STAGES.zeil);
const down=ms=>{if(AV.q<AV.LAST){AV.q++;last.dts=[];console.info('street: step '+AV.q+', two pictures over '+ms+' ms');}else FILMV.tooSlow(ms);};
function feed(S){const n=performance.now(),d=n-(AV.ln||n),D=last.dts=last.dts||[];AV.ln=n;if(FILMV.pin>=0||d<=0||d>400||S.sim||S.paused||S.end)return;D.push(d);if(D.length>90)D.shift();if(D.length<45||S.eb.length||S.E.some(e=>!e.dead))return;const m=D.slice().sort((a,b)=>a-b)[D.length>>1],want=FOOT._in.L().touch?33.4:16.8;if(m>want*1.2&&AV.q<AV.LAST){AV.q++;D.length=0;console.info('street: step '+AV.q+', a picture took '+m.toFixed(0)+' ms, goal '+want+' ms');}else if(AV.q>=AV.LAST&&m>36)FILMV.tooSlow(m);}
AV.frame=(c,L)=>{AV.live=false;if(!AV.want())return false;const S=FOOT.S;hook();
 const dark=()=>{c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle='#07080d';c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();};
 if(gl&&gl.isContextLost()||S3&&!FILMV.on)S3=gl=null;
 // near camera on a phone held upright: the picture fills the whole screen, the buttons lie over it
 let LL=L;AV.full=0;if(AV.shot&&L.mode==='port'){const f=L.cv,H=L.root.clientHeight;if(H>1){AV.full=H;LL={...L,cv:{width:f.width,height:Math.round(H*(L.dpr||1)),before:c=>f.before(c),style:{left:f.style.left,top:f.style.top,width:f.style.width,height:H+'px'}}};}}
 const q=FILMV.lend(LL);if(!q){if(FILMV.why)return false;dark();return true;}
 try{const s=FOOT.look.VV/8;if(!S3||gl!==q.gl||S3.vw!==L.vw||abs(SC-s)>.01){if(S3)free();SC=s;AV.making=1;S3=make(q.gl,s);AV.making=0;S0=null;AV.q=FILMV.pin>=0?Math.min(FILMV.pin,AV.LAST):Math.max(AV.q,L.touch?1:0);}
  if(!V||S!==S0||!FILMV.busy()){render(S,L);FILMV.sent(down);feed(S);}}
 catch(e){console.warn('street: '+(e.stack||e.message).slice(0,600));AV.why=e.message.slice(0,300);AV.live=false;return false;}
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore();AV.live=true;c.save();c.translate(-S.camX,0);words(c,S,L);c.restore();return true;};
// everything made on the card is given back when the shapes change or the run ends for good
function free(){const o=S3;if(!o||!gl||gl.isContextLost()){S3=null;return;}for(const f of o.fbs){gl.deleteFramebuffer(f.f);for(const t of f.t||[])gl.deleteTexture(t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}for(const t of[o.nz,o.wd])gl.deleteTexture(t);gl.deleteTexture(o.lm);S3=null;V=null;}
AV.free=()=>{const o=S3;if(!o)return;for(const f of o.fbs){gl.deleteFramebuffer(f.f);for(const t of f.t||[])gl.deleteTexture(t);for(const r of f.r||[])gl.deleteRenderbuffer(r);}o.fbs=[];o.key='';};
})();
