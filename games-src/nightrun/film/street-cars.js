// Nightrun street: the parked vehicles of 2099, by code from the owner's own drawings. STREETCARS.make({taxi, minelayer}) -> 4 x {name, v: Float32Array, n}: saloon, hauler, burnt out taxi, half stripped taxi.
// The traced plates (street-cars-data.js, actor-fleet-rich-data.js) float in layers over a dark body, so his black ink lines stay as gaps; hover plates, engine, pipes and blocks are built by hand.
// 11 floats a corner: place, normal, colour, k (1 dark or bare part, 2 lamp, 7 paint; behind the point: how strong the lamp is), p (1 = takes the paint of the parked car). Metres, lowest point 0, viewer at +z. `node street-cars.js` checks itself.
(function(){
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',at=(s,i)=>A.indexOf(s[i]),two=(s,i)=>at(s,i)*64+at(s,i+1);
const DARK=[.012,.012,.016],STEEL=[.15,.17,.20],IRON=[.07,.075,.085],RUST=[.17,.065,.022],SOOT=[.035,.032,.032],CY=[.10,.75,1],AM=[1,.46,.07],GLASS=[.018,.024,.034];
const area=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};
// corners -> triangles (cuts ears off), as in actor-fleet-rich.js
function ears(P){const I=P.map((_,i)=>i),out=[];if(area(P)<0)I.reverse();const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let i=0,g=0;
 while(I.length>3&&g<2*I.length){const m=I.length,a=I[(i+m-1)%m],b=I[i%m],c=I[(i+1)%m];let ok=cr(P[a],P[b],P[c])>0;for(let k=0;ok&&k<m;k++){const q=I[k];if(q!==a&&q!==b&&q!==c&&cr(P[a],P[b],P[q])>.5&&cr(P[b],P[c],P[q])>.5&&cr(P[c],P[a],P[q])>.5)ok=false;}if(ok){out.push([a,b,c]);I.splice(i%m,1);g=0;}else{i++;g++;}}
 if(I.length===3)out.push(I);return out;}
function thin(P,z,e){for(;P.length>4;){let w=e,j=-1;for(let i=0,n=P.length;i<n;i++){const a=P[(i+n-1)%n],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=Math.abs((b[0]-a[0])*(P[i][1]-a[1])-(b[1]-a[1])*(P[i][0]-a[0]))/l;if(d<w){w=d;j=i;}}if(j<0)return;P.splice(j,1);if(z)z.splice(j,1);}}
function maker(){const v=[];
 const tri=(a,b,c,n,col,k,p)=>{const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  for(const q of x*n[0]+y*n[1]+z*n[2]<0?[a,c,b]:[a,b,c])v.push(q[0],q[1],q[2],n[0],n[1],n[2],col[0],col[1],col[2],k,p);};
 const quad=(a,b,c,d,n,col,k,p)=>{tri(a,b,c,n,col,k,p);tri(a,c,d,n,col,k,p);};
 const mul=(c,m)=>c.map(q=>q*m);
 // a box may lean: rot = turn in the picture plane
 const box=(x,y,z,sx,sy,sz,col,k=1,rot=0,p=0)=>{const c=Math.cos(rot),s=Math.sin(rot),P=(i,j,l)=>[x+c*i*sx/2-s*j*sy/2,y+s*i*sx/2+c*j*sy/2,z+l*sz/2];
  quad(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),[0,0,1],col,k,p);quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),[-s,c,0],mul(col,1.5),k,p);quad(P(1,-1,1),P(1,1,1),P(1,1,-1),P(1,-1,-1),[c,s,0],mul(col,.8),k,p);quad(P(-1,-1,1),P(-1,1,1),P(-1,1,-1),P(-1,-1,-1),[-c,-s,0],mul(col,.8),k,p);};
 const cyl=(x,y0,z,r,h,col,k=1,r1=r,N=14)=>{for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,m=(a+b)/2,f=(q,rr,y)=>[x+Math.cos(q)*rr,y,z+Math.sin(q)*rr];if(Math.sin(m)>-.35)quad(f(a,r,y0),f(b,r,y0),f(b,r1,y0+h),f(a,r1,y0+h),[Math.cos(m),0,Math.sin(m)],mul(col,.75+.5*Math.max(0,Math.sin(m+.7))),k,0);tri([x,y0+h,z],f(a,r1,y0+h),f(b,r1,y0+h),[0,1,0],mul(col,1.4),k,0);}};
 // a pipe along points in the picture plane: lit on its upper side
 const pipe=(pts,r,z,col,N=6)=>{for(let j=0;j+1<pts.length;j++){const[a,b]=[pts[j],pts[j+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[-(b[1]-a[1])/l,(b[0]-a[0])/l];for(let i=0;i<N;i++){const f=q=>{const w=q/N*3.1416;return[Math.cos(w),Math.sin(w)];},[c0,s0]=f(i),[c1,s1]=f(i+1),P=(p,c,s)=>[p[0]+u[0]*c*r,p[1]+u[1]*c*r,z+s*r],m=(c0+c1)/2,n=[u[0]*m,u[1]*m,(s0+s1)/2];quad(P(a,c0,s0),P(b,c0,s0),P(b,c1,s1),P(a,c1,s1),n,mul(col,.6+.8*Math.max(0,n[1])+.3*n[2]),1,0);}}};
 return{v,tri,quad,box,cyl,pipe,mul};}
// his plates on a body. o: S metres a pixel, y0 height of the picture's lower edge, paint(type, colour, x, y, area) -> [colour, k, p] or null = the plate is missing, clip(p) moves corners of the body
function relief(M,R,o){const S=o.S,cx=780,W=(p,z)=>[(p[0]-cx)*S*(o.flip||1),(R.h-p[1])*S+o.y0,z],Z=z=>o.front+z*S*.55;
 const wall=(P,z0,Q,z1,col,k,p,sh)=>{const s=(area(P)>0?1:-1)*1;for(let i=0,n=P.length;i<n;i++){const j=(i+1)%n,dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],l=Math.hypot(dx,dy)||1,N=[dy/l*s*(o.flip||1),dx/l*s,0],m=sh?N[1]>.35?1.9:N[1]<-.35?.4:1:.6+.6*Math.max(0,N[1]),q=sh?[N[0]*.75,N[1]*.75,.66]:N;M.quad(W(P[i],z0[i]??z0),W(P[j],z0[j]??z0),W(Q[j],z1[j]??z1),W(Q[i],z1[i]??z1),q,M.mul(col,m),k,p);}};
 R.slabs.split(' ').forEach((s,n)=>{const h=at(s,1)*3,l=+s[2],zc=at(s,0)*6-192;let P=[];for(let i=3;i<s.length;i+=4)P.push([two(s,i)*2,two(s,i+2)*2]);if(o.clip)P=P.map(o.clip);thin(P,null,n?9:4);if(l&&!n)return;const z=Z(zc+h)-.03;for(const e of ears(P))M.tri(W(P[e[0]],z),W(P[e[1]],z),W(P[e[2]],z),[0,0,1],DARK,1,0);wall(P,n?z-.12:z-.42,P,z,n?DARK:o.side||[.10,.10,.11],n?1:7,n?0:o.sideP||0);});
 R.plates.split(' ').forEach(s=>{const ty=+s[0],P=[],z=[];for(let i=3;i<s.length;i+=5){P.push([two(s,i)*2,two(s,i+2)*2]);z.push(at(s,i+4)*6-192);}let n=P.length,x=0,y=0;for(const p of P){x+=p[0]/n;y+=p[1]/n;}const a=Math.abs(area(P));if(a<(ty===2?60:160))return;const c=o.paint(ty,at(s,1),x,y,a);if(!c)return;thin(P,z,ty===2?1.5:2.6);n=P.length;
  const sg=area(P)>0?1:-1,ins=ty?0:Math.min(5,Math.sqrt(a)*.08),Q=ins?P.map((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=[p[0]-a[0],p[1]-a[1]],w=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(...u)||1,lw=Math.hypot(...w)||1,m=[-(u[1]/lu+w[1]/lw)*sg,(u[0]/lu+w[0]/lw)*sg],k=Math.hypot(...m)||1;return[p[0]+m[0]/k*ins,p[1]+m[1]/k*ins];}):P;
  const zt=z.map(q=>Z(q)+ty*.006),mz=zt.reduce((a,b)=>a+b,0)/n;let gx=0,gy=0;zt.forEach((q,i)=>{gx+=(q-mz)*(P[i][0]-x);gy+=(q-mz)*(P[i][1]-y);});const nn=Math.hypot(gx/a/S*.4,gy/a/S*.4,1),N=[-gx/a/S*.4*(o.flip||1)/nn,gy/a/S*.4/nn+.08,1/nn];
  for(const e of ears(Q))M.tri(W(Q[e[0]],zt[e[0]]),W(Q[e[1]],zt[e[1]]),W(Q[e[2]],zt[e[2]]),N,c[0],c[1],c[2]);if(!ty&&a>420)wall(P,zt.map(q=>q-.035),Q,zt,c[0],c[1],c[2],1);});}
const inb=(x,y,a,b,c,d)=>x>a&&x<c&&y>b&&y<d;
// the taxi's own areas, in pixels of the traced picture
const SIGN=(x,y)=>y<196&&x>470&&x<840,WIN=(x,y)=>inb(x,y,430,225,1130,388),BONNET=(x,y)=>inb(x,y,1075,330,1480,432),DOME=(x,y)=>inb(x,y,1020,472,1330,720),DOOR=(x,y)=>inb(x,y,590,380,1010,570),RDOOR=(x,y)=>inb(x,y,440,390,640,600);
const LV=[.45,.72,.85,1.45],BARE={4:[.13,.145,.17],6:[.27,.30,.34],8:[.40,.46,.50]};
const taxiPaint=(o={})=>(ty,c,x,y,a)=>{if(o.gone&&o.gone(x,y,ty,a))return null;if(SIGN(x,y))return o.sign?(ty===2||c>4?[[.05,.045,.045],1,0]:[SOOT.map((v,i)=>v+.03),7,1]):null;
 if(WIN(x,y)&&(c>=4||ty===2)){if(o.dead)return null;if(ty===0)return[GLASS,7,0];return a>1500?[[.05,.065,.085],7,0]:ty===2||c===7?[[1,.40,.08],2.09,0]:[[.09,.11,.14],7,0];}
 if(ty===2||c===7||c===5){if(o.dead)return[SOOT,1,0];return x<190?[[1,.10,.02],2.6,0]:inb(x,y,1360,390,1540,520)?[[.8,.87,1],2.55,0]:[AM,2.3,0];}
 return BARE[c]?[o.dead?RUST:BARE[c],7,0]:[[LV[c],LV[c],LV[c]],7,1];};
const roof=p=>p[1]<200&&p[0]>455&&p[0]<850?[p[0],204]:p;   // the body without the sign on the roof
const hover=(M,x,y,on)=>{M.cyl(x,y,.12,.30,.10,IRON,1,.40);M.cyl(x,y+.10,.12,.43,.05,STEEL,1,.43);M.cyl(x,y+.15,.12,.445,.035,on?CY:DARK,on?2.45:1,.445);M.cyl(x,y+.185,.12,.40,.12,IRON,1,.30);};
const T=4.7/1560;
const MAKE=[
 ['saloon',(M,t)=>{relief(M,t.taxi,{S:T,y0:-.62,front:.50,clip:roof,side:[.34,.34,.34],sideP:1,paint:taxiPaint()});hover(M,(350-780)*T,0,1);hover(M,(1172-780)*T,0,1);}],
 ['hauler',(M,t)=>{const R=t.minelayer,S=5.4/1560;relief(M,R,{S,y0:.24,front:.45,side:[.10,.11,.05],paint:(ty,c)=>{const p=(ty===2?R.lit:R.pal)[c];if(ty===2&&p[2]>.4)return[CY,2.35,0];if(ty===2&&p[1]<.2)return[[1,.25,.04],2.45,0];return[p.map(v=>Math.max(.02,Math.pow(v,.80)*.95)),7,0];}});
  hover(M,(520-780)*S,0,1);hover(M,(1130-780)*S,0,1);M.box(.2,.30,-.1,4.0,.16,1.0,IRON);M.pipe([[-1.6,.34],[-.9,.24],[.5,.24],[1.1,.36]],.06,.42,STEEL);}],
 ['wreck',(M,t)=>{relief(M,t.taxi,{S:T,y0:-.62,front:.50,clip:roof,side:SOOT,paint:taxiPaint({dead:1,gone:(x,y,ty,a)=>BONNET(x,y)||DOOR(x,y)&&a>4000||y>640&&x>900}),});hover(M,(350-780)*T,0,0);
  const r=(x,y,n)=>M.pipe([[x,y],[x+.18,y+.05],[x+.3,y-.04],[x+.5,y+.02]].slice(0,n),.035,.62,RUST);r(.95,.92,4);r(1.3,.86,4);M.box(1.35,.80,.35,.7,.22,.4,IRON);for(let i=0;i<4;i++)M.box(1.1+i*.16,.93,.45,.09,.10,.34,RUST);
  M.box(-.35,.62,.50,.95,.05,.08,RUST);M.box(-.35,.36,.50,.95,.05,.08,RUST);M.box(-.15,.42,.36,.36,.34,.2,SOOT);}],   // springs of a seat behind the lost door
 ['stripped',(M,t)=>{const y0=-.20;relief(M,t.taxi,{S:T,y0,front:.50,side:[.3,.3,.3],sideP:1,paint:taxiPaint({sign:1,gone:(x,y,ty,a)=>BONNET(x,y)||DOME(x,y)||RDOOR(x,y)&&!(x<470)}),});
  const ex=(1172-780)*T,ey=y0+(1011-590)*T;M.box(ex,ey+.05,.62,.62,.34,.24,IRON);for(let i=0;i<6;i++)M.box(ex-.25+i*.10,ey+.05,.755,.045,.30,.04,STEEL);for(let i=0;i<4;i++)M.box(ex-.24+i*.16,ey+.30,.62,.11,.17,.2,[.20,.19,.18]);   // engine: block, ribs, heads
  for(let i=0;i<4;i++)M.pipe([[ex-.24+i*.16,ey+.38],[ex-.30+i*.17,ey+.50],[ex-.02+i*.17,ey+.52],[ex+.32,ey+.34-i*.05]],.032,.66+.02*i,i&1?RUST:STEEL);M.pipe([[ex-.36,ey-.18],[ex-.1,ey-.26],[ex+.3,ey-.22],[ex+.42,ey-.02]],.05,.68,[.22,.10,.05]);M.box(ex+.40,ey+.02,.66,.13,.22,.12,[.24,.05,.03]);
  const dx=(530-780)*T;M.box(dx-.05,y0+1.62,.52,.62,.05,.06,STEEL);M.pipe([[dx-.3,1.0],[dx-.05,1.12],[dx+.22,.98]],.03,.55,[.24,.05,.03]);M.pipe([[dx-.28,.82],[dx,.9],[dx+.26,.78]],.03,.55,[.05,.12,.22]);
  for(const x of[(350-780)*T,ex])for(let i=0;i<2;i++)M.box(x+(i?.03:-.02),.15+i*.29,.1,.85-i*.12,.27,.8,i?[.13,.10,.07]:[.10,.10,.10],1,(i?-1:1)*.02);
  M.box(.55,.44,.98,.95,.62,.045,[.9,.9,.9],7,.17,1);M.box(.55,.44,1.01,.70,.40,.02,[.5,.5,.5],7,.17,1);}]];   // the fender leans on it
const api={make:t=>MAKE.map(([name,f],i)=>{const M=maker();f(M,t);const v=M.v;if(i===2){const c=Math.cos(-.052),s=Math.sin(-.052);for(let j=0;j<v.length;j+=11){const x=v[j],y=v[j+1],a=v[j+3],b=v[j+4];v[j]=c*x-s*y;v[j+1]=s*x+c*y;v[j+3]=c*a-s*b;v[j+4]=s*a+c*b;}}   // the wreck has sunk to its nose
  let lo=9;for(let j=1;j<v.length;j+=11)lo=Math.min(lo,v[j]);for(let j=0;j<v.length;j+=11){v[j+1]-=lo;const n=Math.hypot(v[j+3],v[j+4],v[j+5]);v[j+3]/=n;v[j+4]/=n;v[j+5]/=n;}return{name,v:new Float32Array(v),n:v.length/11};})};
if(typeof module!=='undefined'){module.exports=api;if(require.main===module){const ok=(c,m)=>{if(!c)throw Error(m);};require('./street-cars-data.js');global.MODELS={};require('vm').runInThisContext(require('fs').readFileSync(__dirname+'/actor-fleet-rich-data.js','utf8'));
 const C=api.make({taxi:STREETCARS_TRACE.taxi,minelayer:MODELS.TRACE.minelayer});ok(C.length===4,'four');for(const c of C){let x0=9,x1=-9,y1=0,lo=9;for(let j=0;j<c.v.length;j+=11){const q=c.v.subarray(j,j+11);ok(q.every(Number.isFinite),c.name+' NaN');x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);lo=Math.min(lo,q[1]);ok(!(q[9]>=2&&q[9]<3&&q[0+6]>.6&&q[8]>.3&&q[7]<.6),c.name+' pink lamp');}
  ok(Math.abs(lo)<1e-3&&x1-x0>4&&x1-x0<6.2&&y1<2.6&&c.n/3<14000,c.name+' size '+[x0,x1,y1,c.n/3]);console.log(c.name,'triangles',c.n/3,'length',(x1-x0).toFixed(2),'height',y1.toFixed(2));}}}
else window.STREETCARS=api;})();
