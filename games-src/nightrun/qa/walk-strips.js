/* How the people of the 3D street move, drawn by plain code (no browser, no card): node qa/walk-strips.js <out.png> <scene> [before.js]   scenes: see SCN; with before.js the old movement stands above the new one.
   node qa/walk-strips.js check = foot sliding in cm, both feet in the air, time a figure. A figure is driven exactly as avenue-street.js does it (move, me, them). */
const fs=require('fs'),zlib=require('zlib'),path=require('path'),F=path.join(__dirname,'../film/');
const load=(files,shot=+process.env.SHOT||0)=>{const w={STREETSHOT:shot};for(const f of files)new Function('window',fs.readFileSync(f,'utf8')+(/cast/.test(f)?'\nSTREETCAST_SRC(window);':''))(w);return w.STREETCAST;};
const NEW=shot=>load([F+'street-motion-data.js',F+'street-blow-data.js',F+'avenue-street-cast.js'].filter(f=>fs.existsSync(f)),shot);
const GREY=!!process.env.GREY;   // grey preview: hero light, foes dark, 8 pictures of one second (python3 qa/foot-grey.py)
const mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>v<a?a:v>b?b:v,RUN=230/67.5;
// a scene: who, seconds before the first picture, seconds between pictures, d(t) = {v speed wanted, z, f facing, q what the game says}
const free={freeR:1,freeL:1},go=v=>Math.abs(v)>.7?{st:'run',sp:12,...free}:{st:'stand',sp:14,...free};
const SCN={
 walk:{k:'kai',t0:2.0,dt:1.05/12,d:()=>({v:1.4,q:{st:'stand',sp:14,...free}})},
 run:{k:'kai',t0:2.0,dt:.77/12,d:()=>({v:RUN,q:go(RUN)})},
 start:{k:'kai',t0:.96,dt:.075,d:t=>({v:t<1?0:RUN,q:go(t<1?0:RUN)})},
 stop:{k:'kai',t0:1.93,dt:.075,d:t=>({v:t<2?RUN:0,q:go(t<2?RUN:0)})},
 turn:{k:'kai',t0:1.95,dt:.06,d:t=>({v:t<2?RUN:-RUN,f:t<2?1:-1,q:go(RUN)})},
 turnstand:{k:'kai',t0:.95,dt:.06,d:t=>({v:0,f:t<1?1:-1,q:go(0)})},
 aimrun:{k:'kai',t0:2.0,dt:.77/12,d:t=>({v:RUN,q:{st:'aim',sp:30,freeR:0,freeL:0},shot:(t*5|0)!==((t-1/60)*5|0)})},
 hit:{k:'rusher',t0:.97,dt:.085,d:t=>({v:0,q:t>1&&t<1.2?{st:'hurt',sp:38,freeR:0,freeL:1}:{st:'k_idle',sp:13,freeR:0,freeL:1},hit:Math.abs(t-1)<.0084})},
 herohit:{k:'kai',t0:.97,dt:.06,d:t=>({y:t>1&&t<1.35?4*(t-1)/.35*(1-(t-1)/.35)*.24:0,v:t>1&&t<1.35?-150/67.5:0,q:t>1&&t<1.35?{st:'hurt',sp:30,freeR:0,freeL:0}:go(0)})},
 fall:{k:'gunner',k_:86,cx:-.35,t0:.97,dt:.085,d:t=>({v:0,q:t>1?{st:'limp',sp:10,fallen:t-1,dir:-1,far:.5}:{st:'g_aim',sp:16,freeR:0,freeL:0}})},
 fallrun:{k:'rusher',k_:74,cx:.8,t0:.97,dt:.085,d:t=>({v:t>1?0:3.1,q:t>1?{st:'limp',sp:10,fallen:t-1,dir:1,far:.6}:{st:'k_run',sp:13,freeR:0,freeL:1}})},
 dog:{k:'shound',t0:2,dt:.05,sc:1.18,d:t=>t<2.4?{v:3.6,q:{st:'run',sp:12}}:{v:0,q:{st:'run',sp:12,fallen:t-2.4,dir:-1}}},
 idle:{k:'kai',t0:1,dt:.6,d:()=>({v:0,q:go(0)})},
 rusher:{k:'rusher',t0:2,dt:.77/12,d:()=>({v:3.1,q:{st:'k_run',sp:13,freeR:0,freeL:1}})},
 gunner:{k:'gunner',t0:2,dt:.09,d:()=>({v:1.1,q:{st:'g_idle',sp:9,...free}})},
 guard:{k:'guard',t0:2,dt:.1,sc:1.03,d:()=>({v:.9,q:{st:'s_idle',sp:12,freeR:0,freeL:0}})},
 heavy:{k:'heavy',t0:2,dt:.11,sc:1.31,d:()=>({v:1.1,q:{st:'h_idle',sp:9,...free}})},
 lunge:{k:'rusher',t0:.75,dt:.07,k_:86,d:t=>t<.8?{v:0,q:{st:'k_idle',sp:13,freeR:0,freeL:1}}:t<1.2?{v:0,q:{st:'k_wind',sp:11,freeR:0,freeL:1}}:t<1.38?{v:12.7,q:{st:'k_hit',sp:42,freeR:0,freeL:1}}:{v:0,q:{st:'k_idle',sp:13,freeR:0,freeL:1}}},
 punch:{k:'kai',t0:.97,dt:.045,d:t=>{const u=(t-1)%.3,s=Math.floor((t-1)/.3)&1;return{v:0,q:t<1||t>1.6?go(0):{st:u<.04?'k_wind':(s?'punchL':'punchR'),sp:u<.2?46:18,freeR:0,freeL:0}};}},
 charge:{k:'heavy',t0:.8,dt:.09,sc:1.31,d:t=>t<1?{v:0,q:{st:'h_wind',sp:9,freeR:0,freeL:0}}:t<1.6?{v:5,q:{st:'h_charge',sp:22,freeR:0,freeL:1}}:{v:0,q:{st:'h_open',sp:9,freeR:1,freeL:1}}},
 jump:{k:'kai',t0:.9,dt:.075,k_:78,d:t=>{const u=(t-1)/.55;return{v:RUN,y:u>0&&u<1?4*u*(1-u)*1.1:0,q:u>0&&u<1?{st:u<.5?'rise':'fall',sp:16,freeR:0,freeL:0,legs:u<.5?[[.30,.36,-.25],[-.30,.10,-.9]]:[[.20,.16,.15],[-.20,.12,-.4]]}:go(RUN)};}}};
function drive(C,s,each){const S=SCN[s],M=C.build(S.k),m={k:S.k,x:0,z:0,vx:0,vz:0,fa:0,yy:0,seed:.37,off:0},dt=1/60;let t=0,x=0,air=0,was=0;const end=S.t0+S.dt*12+.02;
 for(;t<end;t+=dt){const d=S.d(t),f=d.f||1,sc=S.sc||1;x+=d.v*dt;const k=1-Math.exp(-dt*22);m.vx=mix(m.vx,clamp((x-m.x)/dt,-13,13),k);m.x=x;m.face=f;m.fa+=((f<0?-Math.PI:0)-m.fa)*(1-Math.exp(-dt*15));m.yy=d.y||0;
  const q=Object.assign({vx:m.vx*f,vz:0,t,face:f},d.q);if(q.fallen>=0)q.vx=0;const up=(d.y||0)>0;air=mix(air,up?1:0,1-Math.exp(-dt*(up?26:18)));q.air=air<.02?0:air;if(was&&!up)q.land=2.6;was=up;
  m.rec=(m.rec||0)*Math.exp(-dt*16);if(d.shot)m.rec=1;q.rec=m.rec;if(d.hit){m.hit=t;m.hd=-f;m.vy=(m.vy||0)-.9;}
  const O=C.pose(M,m,q,dt);m.sc=sc;each(O,m,t,M,sc,q);}}
// ---------- a small picture maker: depth buffer, one key light, sky light
function canvas(w,h){return{w,h,c:new Float32Array(w*h*3).fill(.86),z:new Float32Array(w*h).fill(1e9)};}
function tri(I,a,b,c,col){const x0=Math.max(I.x0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(I.x1-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(I.y0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(I.y1-1,Math.ceil(Math.max(a[1],b[1],c[1]))),A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(A)<1e-9)return;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x))/A,v=((c[0]-x)*(a[1]-y)-(c[1]-y)*(a[0]-x))/A,w=1-u-v;if(u<0||v<0||w<0)continue;const z=u*a[2]+v*b[2]+w*c[2],i=y*I.w+x;if(z>=I.z[i])continue;I.z[i]=z;I.c[i*3]=col[0];I.c[i*3+1]=col[1];I.c[i*3+2]=col[2];}}
let s0_='';function figure(I,M,O,m,sc,cam){const v=M.v,n=M.n,P=new Float32Array(n*3),Nn=new Float32Array(n*3),cf=Math.cos(m.fa),sf=Math.sin(m.fa),cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw);
 for(let i=0;i<n;i++){const j=i*16,x=v[j],y=v[j+1],z=v[j+2],nx=v[j+3],ny=v[j+4],nz=v[j+5],b=v[j+12]*12,e=v[j+13]*12,w=v[j+14];const T=(k,X,Y,Z,W)=>{const a=O[b+k]*X+O[b+k+1]*Y+O[b+k+2]*Z+O[b+k+3]*W;return w>=1?a:a*w+(1-w)*(O[e+k]*X+O[e+k+1]*Y+O[e+k+2]*Z+O[e+k+3]*W);};
  const p0=T(0,x,y,z,1)*sc,p1=T(4,x,y,z,1)*sc+(m.yy||0),p2=T(8,x,y,z,1)*sc,q0=T(0,nx,ny,nz,0),q1=T(4,nx,ny,nz,0),q2=T(8,nx,ny,nz,0),X=p0*cf+p2*sf,Z=-p0*sf+p2*cf,QX=q0*cf+q2*sf,QZ=-q0*sf+q2*cf;
  P[i*3]=cam.x+(X*cy+Z*sy)*cam.k;P[i*3+1]=cam.y-(p1*Math.cos(cam.tilt)-(Z*cy-X*sy)*Math.sin(cam.tilt))*cam.k;P[i*3+2]=-(Z*cy-X*sy);Nn[i*3]=QX*cy+QZ*sy;Nn[i*3+1]=q1;Nn[i*3+2]=QZ*cy-QX*sy;}
 for(let i=0;i<n;i+=3){const a=i*3,l=[0,1,2].map(q=>(Nn[a+q]+Nn[a+3+q]+Nn[a+6+q])/3),L=Math.hypot(...l)||1,k=Math.max(0,(-.45*l[0]+.65*l[1]+.62*l[2])/L),s=.5+.5*l[1]/L,j=i*16,bn=v[j+12],far=(bn>=12&&bn<=14||bn>=6&&bn<=8)?.62:1;   // the far (left) arm and leg a little darker, so that the legs can be told apart
  const col=[0,1,2].map(q=>Math.pow(clamp((GREY?(s0_==='kai'?.80:.10):Math.pow(v[j+6+q],.75)*1.25+.10)*(.30+.35*s+.95*k)*far,0,1),1/1.6));tri(I,[P[a],P[a+1],P[a+2]],[P[a+3],P[a+4],P[a+5]],[P[a+6],P[a+7],P[a+8]],col);}}
function png(I,file){const{w,h,c}=I,raw=Buffer.alloc((w*3+1)*h);for(let y=0;y<h;y++)for(let x=0;x<w*3;x++)raw[y*(w*3+1)+1+x]=clamp(c[y*w*3+x]*255,0,255);const T=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;}),crc=b=>{let r=~0;for(const x of b)r=T[(r^x)&255]^(r>>>8);return ~r>>>0;},ck=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(8);o.writeUInt32BE(d.length,0);const e=Buffer.alloc(4);e.writeUInt32BE(crc(b));return Buffer.concat([o.subarray(0,4),b,e]);},H=Buffer.alloc(13);H.writeUInt32BE(w,0);H.writeUInt32BE(h,4);H[8]=8;H[9]=2;fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',H),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))]));}
function strip(out,s,before){if(GREY&&!SCN[s].g){SCN[s].g=1;SCN[s].t0+=0;SCN[s].dt=.125;}const casts=before==='shot'?[NEW(0),NEW(1)]:[...(before?[load([before])]:[]),NEW()],NP=GREY?8:12,W=GREY?250:170,HH=250,rows=casts.length*2,I=canvas(W*NP,HH*rows),S=SCN[s];s0_=S.k;casts.forEach((C,r)=>{for(let v=0;v<2;v++){}
  let n=0;const y=r*2;drive(C,s,(O,m,t,M,sc)=>{if(n>=NP||t<S.t0+n*S.dt-1e-6)return;for(let v=0;v<2;v++){Object.assign(I,{x0:n*W,x1:n*W+W,y0:(y+v)*HH,y1:(y+v+1)*HH});const k=(S.k_||104)/Math.max(1,sc*.95),cam={x:n*W+W/2-(S.cx||0)*k,y:(y+v+1)*HH-26,k,yaw:v?-.75:0,tilt:v?.12:0},w=I.w;
    for(let Y=I.y1-26;Y<I.y1;Y++)for(let X=I.x0;X<I.x1;X++){const g=v?0:Math.floor((X-cam.x)/k/.5+(m.x)/.5+1e4)&1;for(let q=0;q<3;q++)I.c[(Y*w+X)*3+q]=g?.60:.70;}
    for(let Y=I.y0;Y<I.y1;Y++)for(let q=0;q<3;q++)I.c[(Y*w+I.x0)*3+q]=.75;figure(I,M,O,m,sc,cam);}n++;});});
 for(let X=0;X<I.w*3;X++)for(let q=0;q<2;q++)if(casts.length>1)I.c[(HH*2-q)*I.w*3+X]=X%3?.1:.8;png(I,out);}
// ---------- numbers: how far a carrying foot slides (heel or ball, taken from the drawn bone itself), time in the air, knee at landing and push-off, NaN, time a figure
function check(){const C=NEW(),out=[];let bad=0;for(const s in SCN){const S=SCN[s];let worst=0,sum=0,steps=0,air=0,n=0,lost=0,nan=0,ko=[],kf=[],jump=0,pk=null,hy=null,hd=0,jk=0;const was=[null,null];drive(C,s,(O,m,t,M,sc,q)=>{if(O.some(x=>!isFinite(x))){nan++;return;}if(M.dog)return;if(q.fallen>=0||t<.05)return;n++;{const y=m.hip[1];if(hy!==null){jk=Math.max(jk,Math.abs(y-hy-hd));hd=y-hy;}hy=y;}   /* the street gives the size after the first picture: that one snap is no slide */const B=m.B,c=Math.cos(m.fa),sn=Math.sin(m.fa),G=M.rig;if(!B.F[0].pl&&!B.F[1].pl&&!q.air)air++;
  const kn=[9,12].map(b=>{const a=O.subarray(b*12,b*12+12),e=O.subarray(b*12+12,b*12+24),ux=G.K[0]-G.J[0],uy=G.K[1]-G.J[1],wx=G.A[0]-G.K[0],wy=G.A[1]-G.K[1],d=[0,4,8].map(k=>a[k]*ux+a[k+1]*uy),g=[0,4,8].map(k=>e[k]*wx+e[k+1]*wy);return Math.acos(clamp((d[0]*g[0]+d[1]*g[1]+d[2]*g[2])/(Math.hypot(...d)*Math.hypot(...g)),-1,1))*57.3;});
  for(const i of[0,1]){const f=B.F[i],o=O.subarray((i?14:11)*12),z=(i?-1:1)*G.A[2],at=x=>{const p=[0,4,8].map(k=>o[k]*x+o[k+2]*z+o[k+3]);return[m.x+(p[0]*c+p[2]*sn)*sc,m.z+(-p[0]*sn+p[2]*c)*sc];};const B_=B.res[i][3],r=B_>0?-.06:.13+.07*(x=>x*x*(3-2*x))(clamp((-B_-.2)/.8,0,1)),now={pl:f.pl&&!q.air,r,p:at(r)},w=was[i];
   if(w&&w.pl&&now.pl){const e=at(w.r),d=Math.hypot(e[0]-w.p[0],e[1]-w.p[1])*100;/* the point of the sole he stood on a moment ago */now.s=(w.s||0)+d;worst=Math.max(worst,now.s);}if(w&&!w.pl&&now.pl){steps++;ko.push(kn[i]);}if(w&&w.pl&&!now.pl){sum+=w.s||0;lost++;kf.push(pk?pk[i]:kn[i]);}was[i]=now;}
  if(pk)jump=Math.max(jump,Math.abs(kn[0]-pk[0]),Math.abs(kn[1]-pk[1]));pk=kn;});const av=a=>a.length?Math.round(a.slice(-6).reduce((x,y)=>x+y,0)/Math.min(6,a.length)):'-';if(nan||worst>1)bad++;
  console.log(s.padEnd(10),'slide worst',worst.toFixed(2),'cm  mean',(sum/Math.max(1,lost)).toFixed(2),'cm | steps',steps,'| both feet off',Math.round(air/(n||1)*100)+' %','| knee at landing',av(ko),'push-off',av(kf),'| most a knee turns in 1/60 s',Math.round(jump),'| hip jolt',(jk*100).toFixed(1),'cm',nan?'| NaN '+nan:'');}
 const M=C.build('kai'),m={x:0,z:0,fa:0,seed:.2},t0=process.hrtime.bigint();for(let i=0;i<30000;i++){m.x+=RUN/60;C.pose(M,m,{st:'run',sp:12,vx:RUN,vz:0,t:i/60,face:1,freeR:1,freeL:1},1/60);}console.log('time a figure',(Number(process.hrtime.bigint()-t0)/3e10).toFixed(4),'ms',bad?'FAIL '+bad:'PASS');process.exitCode=bad?1:0;}
SCN.combo={k:'kai',t0:.97,dt:.05,d:t=>{const u=t-1,n=u<0?-1:Math.floor(u/.36);return{v:0,q:n<0||n>2?go(0):{st:n===1?'punchL':'punchR',bl:{n:n+1,t:u-n*.36},sp:30,freeR:0,freeL:0}};}};
SCN.flykill={k:"rusher",k_:58,cx:-1.35,t0:.97,dt:.085,d:t=>({v:0,q:t>1?{st:"limp",sp:10,fallen:t-1,dir:-1,far:1.25}:{st:"k_idle",sp:13,freeR:0,freeL:1}})};
SCN.runturn={k:'kai',t0:1.75,dt:.125,d:t=>({v:t<2.05?RUN:-RUN,f:t<2.05?1:-1,q:go(RUN)})};
// joint angles of the drawn bones over the last step cycle, for qa/walk-curves.py: thigh and foot from upright, knee
function angles(s){const C=NEW(),o=[];drive(C,s,(O,m,t,M)=>{const G=M.rig,d=(b,p,q)=>{const a=O.subarray(b*12),x=p[0]-q[0],y=p[1]-q[1],z=p[2]-q[2];return[a[0]*x+a[1]*y+a[2]*z,a[4]*x+a[5]*y+a[6]*z];},T=d(9,G.K,G.J),S=d(10,G.A,G.K),F=d(11,[1,0,0],[0,0,0]),g=v=>Math.atan2(v[0],-v[1])*57.2958;o.push([m.B.ph,g(T),g(T)-g(S),Math.atan2(F[1],F[0])*57.2958]);});return o.slice(-46);}
module.exports={load,NEW,SCN,drive,strip};
if(require.main===module){const[,,a,s,b]=process.argv;if(a==='check')check();else if(a==='angles')console.log(JSON.stringify(angles(s)));else strip(a,s,b);}
