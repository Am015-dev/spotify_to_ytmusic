// The struck man is worked out, not drawn: 13 solid parts with masses, joints with limits, muscles, a road, feet that step. ?shot=1 (avenue-street.js calls it; it reads the game, never writes it).
//   STREETRAG.hit(M, m, O, h)  a blow. M = body, m = its memory (x z fa sc yy), O = its bones now; h = {p:[x,y,z] where, d:[x,y,z] from which side, J: how hard (newton seconds), ko, t: second}
//   STREETRAG.step(M, m, O, now) -> O   O comes in as the recorded movement (what the muscles want) and goes out as the body really is; m.rag is gone when he stands by himself again
//   STREETRAG.near(M, O, m, a, d, r) -> how far along the line a + d s the skin of head and trunk begins (metres)
// Own fixed clock of 1/600 s, no dice: the same blow gives the same fall. Metres, kilograms, seconds. Method: positions first, then speeds (extended position based dynamics).
const STREETRAG_SRC=function(window){
const G=9.81,H=1/600,PI=Math.PI,abs=Math.abs,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hyp(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mir=v=>[v[0],v[1],-v[2]];
// turns as [x y z w]
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qc=q=>[-q[0],-q[1],-q[2],q[3]],qn=q=>{const l=hyp(q[0],q[1],q[2],q[3])||1;return[q[0]/l,q[1]/l,q[2]/l,q[3]/l];};
const qr=(q,v)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a];};
const qv=q=>{const s=q[3]<0?-1:1,l=hyp(q[0],q[1],q[2]);if(l<1e-9)return[0,0,0];const a=2*Math.atan2(l,abs(q[3]))*s/l;return[q[0]*a,q[1]*a,q[2]*a];};   // turn -> axis times angle
const qa=v=>{const l=len(v),s=l<1e-9?.5:Math.sin(l/2)/l;return[v[0]*s,v[1]*s,v[2]*s,Math.cos(l/2)];},spin=(q,v)=>qn(qm([v[0]/2,v[1]/2,v[2]/2,1],q)),slerp=(a,b,k)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1;return qn(a.map((v,i)=>v+(b[i]*s-v)*k));};
const m2q=(O,i)=>{const a=O[i],b=O[i+1],c=O[i+2],d=O[i+4],e=O[i+5],f=O[i+6],g=O[i+8],h=O[i+9],k=O[i+10],t=a+e+k;let q;if(t>0){const s=Math.sqrt(t+1)*2;q=[(h-f)/s,(c-g)/s,(d-b)/s,s/4];}else if(a>e&&a>k){const s=Math.sqrt(1+a-e-k)*2;q=[s/4,(b+d)/s,(c+g)/s,(h-f)/s];}else if(e>k){const s=Math.sqrt(1+e-a-k)*2;q=[(b+d)/s,s/4,(f+h)/s,(c-g)/s];}else{const s=Math.sqrt(1+k-a-e)*2;q=[(c+g)/s,(f+h)/s,s/4,(d-b)/s];}return qn(q);};
const BN=[0,1,2,3,4,6,7,9,10,11,12,13,14],MASS=[13,31,5.5,2.3,2.0,2.3,2.0,8.5,3.8,1.3,8.5,3.8,1.3],INER=[.24,.70,.05,.030,.032,.030,.032,.16,.075,.020,.16,.075,.020],DEG=PI/180;
// joints: [parent, child, name, muscle stiffness, most torque, how fast it calms]. Limits below, in degrees
const JN=[[0,1,'waist',900,260,34],[1,2,'neck',110,34,3.0],[1,3,'shoulder',130,60,3.2],[3,4,'elbow',90,45,1.7],[1,5,'shoulder',130,60,3.2],[5,6,'elbow',90,45,1.7],[0,7,'hip',420,190,13],[7,8,'knee',340,170,8],[8,9,'ankle',150,70,2.6],[0,10,'hip',420,190,13],[10,11,'knee',340,170,8],[11,12,'ankle',150,70,2.6]];
// a ball joint: the limb stays within a cone round c, and turns about itself at most tw. A hinge: bends lo..hi about its axis
const LIM={waist:{c:[.34,1,0],a:42,tw:46},neck:{c:[.12,1,0],a:50,tw:68},shoulder:{c:[.50,-.30,.80],a:112,tw:140},hip:{c:[.80,-.95,.16],a:74,tw:48},ankle:{c:[-.16,-1,0],a:42,tw:26},knee:{lo:-142,hi:3},elbow:{lo:-148,hi:3}};
const SKN=new WeakMap();
function shape(M){if(M.rs)return M.rs;const R=M.rig,mid=(a,b,k=.5)=>a.map((v,i)=>v+(b[i]-v)*k),L=[[0,.98,0],[0,1.29,0],[.02,1.655,0],mid(R.S,R.E),mid(R.E,R.W,.62),mir(mid(R.S,R.E)),mir(mid(R.E,R.W,.62)),mid(R.J,R.K,.45),mid(R.K,R.A,.42),add(R.A,[.05,-.045,0]),mir(mid(R.J,R.K,.45)),mir(mid(R.K,R.A,.42)),mir(add(R.A,[.05,-.045,0]))];
 const at=[R.waist,R.neck,R.S,R.E,mir(R.S),mir(R.E),R.J,R.K,R.A,mir(R.J),mir(R.K),mir(R.A)],g=M.o&&M.o.g||1;
 const dir=[[0,1,0],[0,1,0],R.a,R.a,mir(R.a),mir(R.a),nrm(sub(R.K,R.J)),nrm(sub(R.A,R.K)),[0,-1,0],nrm(mir(sub(R.K,R.J))),nrm(mir(sub(R.A,R.K))),[0,-1,0]];
 // where the body can touch the road: [part, place, radius]
 const T=[[0,[-.05,.94,.09*g],.105*g],[0,[-.05,.94,-.09*g],.105*g],[0,[.06,1.0,0],.09*g],[1,[-.03,1.40,.15*g],.10*g],[1,[-.03,1.40,-.15*g],.10*g],[1,[.03,1.25,0],.13*g],[1,[-.10,1.24,0],.13],[2,[-.01,1.70,0],.115],[2,[.06,1.62,0],.07]];
 for(const s of[0,1]){const q=s?mir:v=>v,b=s?[5,6,10,11,12]:[3,4,7,8,9];T.push([b[0],q(R.S),.085],[b[0],q(R.E),.055],[b[1],q(R.W),.045],[b[1],q(add(R.W,R.a,.09)),.045],[b[2],q(R.K),.07],[b[3],q(add(R.K,[0,-.10,0])),.06],[b[4],q(add(R.A,[-.06,-.06,0])),.03],[b[4],q(add(R.A,[.13,-.06,.03])),.03],[b[4],q(add(R.A,[.13,-.06,-.03])),.03]);}
 return M.rs={com:L,at,dir,T,ax:[0,0,0,nrm(cross(R.a,[-1,0,0])),0,nrm(cross(mir(R.a),[-1,0,0])),0,[0,0,1],0,0,[0,0,1],0]};}
const toW=(m,p,sc)=>{const c=Math.cos(m.fa),s=Math.sin(m.fa);return[m.x+(p[0]*c+p[2]*s)*sc,(m.yy||0)+p[1]*sc,m.z+(-p[0]*s+p[2]*c)*sc];},yawq=a=>[0,Math.sin(a/2),0,Math.cos(a/2)];
// bones -> parts in the street
function read(M,m,O){const S=shape(M),sc=m.sc||1,Y=yawq(m.fa),x=[],q=[];for(let i=0;i<13;i++){const b=BN[i]*12,c=S.com[i],p=[0,4,8].map(k=>O[b+k]*c[0]+O[b+k+1]*c[1]+O[b+k+2]*c[2]+O[b+k+3]);x.push(toW(m,p,sc));q.push(qm(Y,m2q(O,b)));}return{x,q};}
const rel=q=>JN.map(j=>qm(qc(q[j[0]]),q[j[1]]));
const ball=(S,i)=>add(S.com[i?12:9],[.080,-.015,0]);
function start(M,m,O,t){const P=read(M,m,O),S=shape(M),sc=m.sc||1,k=sc*sc*sc*(M.o&&M.o.g>1.2?1.25:1),L=m.rag={x:P.x,q:P.q,v:P.x.map(()=>[clamp(m.vx||0,-2.6,2.6)*.7,0,clamp(m.vz||0,-.4,.4)]),w:P.x.map(()=>[0,0,0]),m:MASS.map(v=>v*k),I:INER.map(v=>v*k*sc*sc),n:0,t0:t,t:t,th:t,ko:0,leg:1,tone:JN.map(()=>1),load:[0,0],steps:0,want:rel(P.q),root:P.q[0],home:[m.x,m.z],hh:0,f:[],sc,k,first:P,out:0,peak:0};
 for(const i of[0,1]){const b=i?12:9,p=add(P.x[b],qr(P.q[b],sub(ball(S,i),S.com[b])),sc);L.f.push({pin:p[1]<.10*sc?1:0,p:[p[0],0,p[2]],y0:p[1],sw:null});}L.ex=JN.map(([a,b],i)=>{const e=over(S,L,i).slice(1);if(S.ax[i])e[1]=Math.acos(clamp(dot(qr(L.q[a],S.ax[i]),qr(L.q[b],S.ax[i])),-1,1));return e;});L.M=L.m.reduce((a,b)=>a+b,0);const c=mass(L);L.hh=c.c[1];return L;}
function mass(L){let c=[0,0,0],v=[0,0,0];for(let i=0;i<13;i++){c=add(c,L.x[i],L.m[i]/L.M);v=add(v,L.v[i],L.m[i]/L.M);}return{c,v};}
function hit(M,m,O,h){const L=m.rag||start(M,m,O,h.t);L.out=0;L.th=h.t;const head=!h.wide&&h.p[1]>L.x[1][1]*.45+L.x[2][1]*.55-.02,d=nrm(h.ko&&head&&h.way==='drop'?[h.d[0]*.62,-.10,h.side||.9]:h.d),J=h.J*(h.ko&&head?{back:.66,spin:.52,drop:.44}[h.way||'back']:1)*L.k*(h.ko?1:clamp(1-dot(mass(L).v,d)/1.1,.22,1));   // who moves away already takes less of it
 L.head=head;L.J=h.J;L.wide=h.wide;L.steps=0;L.v0=mass(L).v;if(h.ko&&!L.ko){L.ko=1;L.want=rel(L.q);L.way=h.way||'back';}   // knocked out, the legs hold where they are, then go slack
 L.hits=(L.hits||0)+1;
 const push=(b,p,j)=>{L.v[b]=add(L.v[b],d,j/L.m[b]);L.w[b]=add(L.w[b],cross(sub(p,L.x[b]),d),j/L.I[b]);},c=add(L.x[1],[0,.10*L.sc,0]);
 if(head){const a=h.ko?.19:.32;push(2,h.p,J*a);push(1,[L.x[1][0],L.x[1][1]+.16*L.sc,h.p[2]*.6+L.x[1][2]*.4],J*((h.ko?.92:.80)-a));push(0,L.x[0],J*(h.ko?.08:.20));if(h.ko){for(const i of[2,4])L.want[i]=slerp(L.want[i],[0,0,0,1],.6);const bend=(i,a,k)=>{L.want[i]=slerp(L.want[i],[0,0,Math.sin(a/2),Math.cos(a/2)],k);};if(L.way==='drop'){bend(0,-.55,.8);bend(1,-.5,.8);for(const i of[6,9])bend(i,.15,.8);bend(7,-1.75,.9);bend(10,-1.05,.9);const s=Math.sign(h.side||1)*(Math.cos(m.fa)<0?-1:1);L.want[0]=qn(qm([Math.sin(s*.22),0,0,Math.cos(.22)],L.want[0]));}/* one knee goes first, he tips over that side */else{bend(0,.05,.4);bend(L.way==='spin'?7:10,-1.3,.7);bend(L.way==='spin'?10:7,-.7,.6);}for(let i=0;i<13;i++)L.v[i]=[L.v[i][0]-L.v0[0]*.7,L.v[i][1],L.v[i][2]-L.v0[2]*.7];}}   // he gets long: hips and back open, he goes over his heels
 else if(h.wide){push(1,add(L.x[1],[0,.04*L.sc,0]),J*.80);push(2,L.x[2],J*.05);push(0,add(L.x[0],[0,.05,0]),J*.15);}   // a shield, a shoulder: the whole front at once
 else{push(1,[L.x[1][0],h.p[1]-.04,h.p[2]],J*.42);push(0,add(L.x[0],[0,.06,0]),J*.58);}
 if(h.ko&&head&&h.way==='spin'){const s=(h.tw<0?-1:1)*(Math.sign(d[0])||1);for(const[i,k]of[[0,5],[1,7.5],[2,9],[3,6],[5,6]])L.w[i]=add(L.w[i],[0,s*k,0]);}   // the hook turns him about himself
 if(h.tw&&head){const s=Math.sign(d[0])||1;L.w[2]=add(L.w[2],[0,s*h.tw*2.4,0]);L.w[1]=add(L.w[1],[0,s*h.tw,0]);L.w[0]=add(L.w[0],[0,s*h.tw*.4,0]);}   // the head turns with the fist, the shoulders after it
 // the muscles let go, most of all beside the place that was struck
 L.tone=JN.map(j=>h.ko?j[2]==='neck'?.10:j[2]==='waist'?.10:/hip|knee/.test(j[2])?(head?.34:.36):.14:j[2]==='neck'?(head?.12:.6):j[2]==='waist'?(head?.22:.08):/shoulder|elbow/.test(j[2])?.12:.6);return L;}
/* one step of 1/600 s */
function tick(S,L,t){const u=t-L.th,sc=L.sc,h=H,HITS=[],v_=L.v.map(v=>v.slice()),w_=L.w.map(v=>v.slice()),x0=L.x.map(v=>v.slice()),q0=L.q.map(v=>v.slice()),{c,v}=mass(L),w0=Math.sqrt(G/Math.max(.35,c[1]));const E0=L.ko&&L.leg<=0?energy(L):0;
 // strength: struck out, the legs give way a moment after the head has gone; else it comes back
 if(L.ko){const wait=L.head?.03:.10;L.leg=u<wait?.90:Math.max(0,L.leg-h/(L.head?L.way==='drop'?.10:.12:.24));const lo=.030;for(let i=0;i<12;i++)L.tone[i]+=(lo-L.tone[i])*(1-Math.exp(-h/(/waist|hip|knee/.test(JN[i][2])?(L.head?.20:.13):.25)));}
 else{L.leg=1;for(let i=0;i<12;i++)L.tone[i]+=(1-L.tone[i])*(1-Math.exp(-h/(L.wide?.40:.22)));}
 // ---------- balance: the feet can push the weight only from where they stand; the place he would come to rest over (cp) must stay between them, else a foot steps there
 const f=L.f;if(!L.ko)f.forEach((a,i)=>{if(a.pin||a.sw)return;const b=i?12:9,p=add(L.x[b],qr(L.q[b],sub(ball(S,i),S.com[b])),sc);if(p[1]<.06*sc){a.pin=1;a.p=[p[0],0,p[2]];}});   // a foot that comes down out of a run stands where it lands
 const cp=[c[0]+v[0]/w0,c[2]+v[2]/w0],on=f.filter(a=>a.pin);let F=[0,0,0];L.cp=cp;
 if(L.leg>.02&&on.length){const a=on[0].p,b=(on[1]||on[0]).p,ab=[b[0]-a[0],b[2]-a[2]],l2=ab[0]**2+ab[1]**2,want=[cp[0]+(cp[0]-L.home[0])*(L.ko?0:.8),cp[1]+(cp[1]-L.home[1])*(L.ko?0:.8)],k=l2>1e-6?clamp(((want[0]-a[0])*ab[0]+(want[1]-a[2])*ab[1])/l2,0,1):0,n=[a[0]+ab[0]*k,a[2]+ab[1]*k],e=[want[0]-n[0],want[1]-n[1]],el=hyp(...e),r=.075*sc,z=el>r?r/el:1,co=[n[0]+e[0]*z,n[1]+e[1]*z];L.off=Math.max(0,hyp(cp[0]-n[0],cp[1]-n[1])-r);
  const up=clamp(G+(L.hh*(L.ko?.97:1-.09*Math.exp(-u*2.2)*ss(0,.06,u))-c[1])*130-v[1]*16,0,L.ko?G*.98:G*2.0)*L.leg;F=[(c[0]-co[0])*up/Math.max(.5,c[1]),up,(c[2]-co[1])*up/Math.max(.5,c[1])];
  const sw=f.find(a=>a.sw),far=i=>{const a=f[i];return a.pin&&len(sub(a.p,add(L.x[0],qr(L.q[0],sub(S.at[i?9:6],S.com[0])),sc)))>(M_leg(S)+.10)*sc;},st=far(0)?0:far(1)?1:-1;if(st>=0&&L.ko&&!sw)f[st].pin=0;if(!L.ko)for(const i of[0,1])if(f[i].pin&&len(sub(f[i].p,add(L.x[0],qr(L.q[0],sub(S.at[i?9:6],S.com[0])),sc)))>(M_leg(S)+.15)*sc)f[i].pin=0;if(st>=0&&sw)sw.sw.T=Math.max(.11,Math.min(sw.sw.T,sw.sw.t+.03));   // a leg is only so long
  if(!sw&&(L.off>.03*sc||st>=0||on.length<2)&&u>.03&&!(L.ko&&L.head)&&L.leg>.45&&L.steps<24){   // the foot that is left behind goes, past the other one
   let d=[cp[0]-c[0],cp[1]-c[2]],dl=hyp(...d)||1;d=d.map(k=>k/dl);const lag=a=>a.p[0]*d[0]+a.p[2]*d[1],i=on.length<2?f.findIndex(a=>!a.pin):st>=0?st:lag(f[0])<=lag(f[1])?0:1,T=.17,gr=Math.exp(w0*T),o=f[1-i].p,to=[o[0]+(cp[0]-o[0])*Math.min(gr,2.2)+d[0]*.05,o[2]+(cp[1]-o[2])*Math.min(gr,2.2)+d[1]*.05];if(!L.ko){to[0]+=(c[0]-L.home[0])*.30;to[1]+=(c[2]-L.home[1])*.30;}const s=i?-1:1,side=qr(L.q[0],[0,0,1]);to[0]+=side[0]*s*.10*sc;to[1]+=side[2]*s*.10*sc;if(L.lie){const e=L.lie(to[0],to[1],{x:0,z:0,h:0},1,1);to[0]+=e.x;to[1]+=e.z;}const e=[to[0]-c[0],to[1]-c[2]],el=hyp(...e),mx=.94*sc*Math.sqrt(Math.max(.05,(M_leg(S)+.10)**2-(L.x[0][1]/sc-.05)**2));if(el>mx){to[0]=c[0]+e[0]*mx/el;to[1]=c[2]+e[1]*mx/el;}const fp=add(L.x[i?12:9],qr(L.q[i?12:9],sub(ball(S,i),S.com[i?12:9])),sc);f[i].sw={t:0,T,a:fp,b:[to[0],0,to[1]],y:Math.max(0,fp[1]-.03*sc)};f[i].pin=0;L.steps++;}}
 for(const a of f)if(a.sw){const s=a.sw;s.t+=h;const k=clamp(s.t/s.T,0,1),e=ss(0,1,k);a.p=[s.a[0]+(s.b[0]-s.a[0])*e,s.y*(1-e)+Math.sin(PI*Math.pow(k,.6))*.10*sc,s.a[2]+(s.b[2]-s.a[2])*e];if(k>=1){a.sw=null;a.pin=1;a.p[1]=0;}if(L.leg<.35){a.sw=null;}}
 for(let i=0;i<13;i++){const a=L.v[i];a[1]-=G*h;const s=1-.10*h;a[0]*=s;a[2]*=s;}
 {const b=[.55,.45];for(const i of[0,1])L.v[i]=add(L.v[i],F,h*L.M*b[i]/L.m[i]);}
 for(let i=0;i<13;i++){L.x[i]=add(L.x[i],L.v[i],h);L.q[i]=spin(L.q[i],[L.w[i][0]*h,L.w[i][1]*h,L.w[i][2]*h]);}
 // ---------- muscles, limits, joints
 const turn=(a,b,e,al,mx)=>{const l=len(e);if(l<1e-9)return 0;const wa=a<0?0:1/L.I[a],wb=1/L.I[b];let d=l/(wa+wb+al);if(mx!==undefined)d=Math.min(d,mx);const n=[e[0]/l,e[1]/l,e[2]/l];L.q[b]=spin(L.q[b],[n[0]*d*wb,n[1]*d*wb,n[2]*d*wb]);if(a>=0)L.q[a]=spin(L.q[a],[-n[0]*d*wa,-n[1]*d*wa,-n[2]*d*wa]);return d;};
 for(let i=0;i<12;i++){const[a,b,,k,mx]=JN[i],tn=L.tone[i];turn(a,b,qv(qm(qm(L.q[a],L.want[i]),qc(L.q[b]))),1/(k*L.k*tn*h*h),mx*L.k*tn*h*h);}
 if(L.leg>.02&&on.length)turn(-1,0,qv(qm(L.root,qc(L.q[0]))),1/(700*L.k*L.leg*h*h),190*L.k*L.leg*h*h);
 for(const i of[0,1])if(f[i].pin||f[i].sw){const b=i?12:9,X=qr(L.q[b],[1,0,0]),y=Math.atan2(-X[2],X[0]),fl=yawq(y),e=qv(qm(fl,qc(L.q[b])));turn(-1,b,e,1/(160*L.k*h*h),26*L.k*h*h);}
 for(let i=0;i<12;i++){const e=L.ex[i];e[0]=Math.max(0,e[0]-5*h);e[1]=Math.max(0,e[1]-5*h);limit(S,L,i,turn);}
 for(let it=0;it<2;it++)for(let i=0;i<12;i++){const[a,b]=JN[i],ra=qr(L.q[a],sub(S.at[i],S.com[a])).map(k=>k*sc),rb=qr(L.q[b],sub(S.at[i],S.com[b])).map(k=>k*sc);point(L,a,ra,b,rb,sub(add(L.x[b],rb),add(L.x[a],ra)));}
 // parts of him do not pass through each other: forearms and trunk, knee and knee
 for(const[a,pa,r1,b,pb,r2]of S.self||(S.self=(()=>{const R=S.at,o=[];for(const s of[0,1]){const w=add(S.com[s?6:4],[0,0,0]);o.push([1,[.0,1.27,0],.15,s?6:4,w,.05],[0,[0,.98,0],.14,s?6:4,w,.05]);}o.push([7,R[7],.065,10,R[10],.065],[8,R[8],.055,11,R[11],.055]);return o;})())){const ra=qr(L.q[a],sub(pa,S.com[a])).map(k=>k*sc),rb=qr(L.q[b],sub(pb,S.com[b])).map(k=>k*sc),d=sub(add(L.x[b],rb),add(L.x[a],ra)),l=len(d),g=(r1+r2)*sc-l;if(g>0&&l>1e-6)point(L,a,ra,b,rb,d.map(k=>-k/l*g*.5));}
 // ---------- the road
 const load=[0,0];let lift=0;
 for(const i of[0,1]){const a=f[i];if(!(a.pin||a.sw))continue;const b=i?12:9,r=qr(L.q[b],sub(ball(S,i),S.com[b])).map(k=>k*sc),p=add(L.x[b],r),e=[a.p[0]-p[0],a.p[1]+.030*sc-p[1],a.p[2]-p[2]];if(L.ko&&a.pin&&(e[1]<-.0005*sc&&u>(L.head?.20:0)||L.x[0][1]<.36*sc)){a.pin=0;continue;}   // out cold: the foot stays under him until it lifts by itself
  const pw=point(L,-1,0,b,r,e.map(k=>-k));if(a.sw)L.x[0]=add(L.x[0],nrm(e),-pw/L.m[0]);if(a.pin)load[i]+=L.leg*L.M*G/on.length;}
 for(let i=0;i<12;i++)limit(S,L,i,turn);for(let i=0;i<12;i++){const[a,b]=JN[i],ra=qr(L.q[a],sub(S.at[i],S.com[a])).map(k=>k*sc),rb=qr(L.q[b],sub(S.at[i],S.com[b])).map(k=>k*sc);point(L,a,ra,b,rb,sub(add(L.x[b],rb),add(L.x[a],ra)));}
 for(const[b,p,r]of S.T){if((b===9||b===12)&&f[b===12?1:0].sw)continue;const o=qr(L.q[b],sub(p,S.com[b])).map(k=>k*sc),fl=L.ko&&L.floor&&b!==9&&b!==12?L.floor(L.x[b][0]+o[0],L.x[b][2]+o[2]):0;let y=L.x[b][1]+o[1]-r*sc-fl;if(y>=0)continue;if(fl){y=Math.max(y,-.004);lift=1;}const o0=qr(q0[b],sub(p,S.com[b])).map(k=>k*sc),lam=point(L,-1,0,b,o,[0,y,0]);if(L.ko&&!fl&&(b<3||b===7||b===10)){const n=v_[b][1]+w_[b][2]*o[0]-w_[b][0]*o[2];if(n<-.7&&!(t-(L.hb||(L.hb=[]))[b]<.15)){L.hb[b]=t;HITS.push([b,o,Math.min(1,-n*(b===2?.24:.36))]);}}if(b===9||b===12)load[b===12?1:0]+=lam/(h*h);
  const o1=qr(L.q[b],sub(p,S.com[b])).map(k=>k*sc),dx=L.x[b][0]+o1[0]-x0[b][0]-o0[0],dz=L.x[b][2]+o1[2]-x0[b][2]-o0[2],l=hyp(dx,dz);if(l>1e-9){const mu=b===9||b===12?2.2:.62,W=1/L.m[b]+(o1[0]**2+o1[1]**2+o1[2]**2)/L.I[b]*.6,k=L.ko&&mu>1&&L.x[0][1]>.38*sc?1:Math.min(1,mu*lam*W/l);point(L,-1,0,b,o1,[dx*k,0,dz*k]);}}
 L.load=load;for(let i=0;i<12;i++)limit(S,L,i,turn);
 for(let i=0;i<13;i++){L.v[i]=sub(L.x[i],x0[i]).map(k=>k/h);const e=qv(qm(L.q[i],qc(q0[i])));L.w[i]=e.map(k=>k/h);const s=len(L.w[i]);if(s>26)L.w[i]=L.w[i].map(k=>k*26/s);}
 if(lift)L.lt=t;if(t-L.lt<.1)for(let i=0;i<13;i++)L.v[i][1]=Math.min(L.v[i][1],Math.max(v_[i][1],.3));   // pushed out of another body: moved, never thrown
 for(const[b,o,up]of HITS){const n=L.v[b][1]+L.w[b][2]*o[0]-L.w[b][0]*o[2];if(n>=up)continue;const j=(up-n)/(1/L.m[b]+(o[0]*o[0]+o[2]*o[2])/L.I[b]);L.v[b][1]+=j/L.m[b];L.w[b]=add(L.w[b],[-o[2],0,o[0]],j/L.I[b]);}
 for(let i=0;i<12;i++){const[a,b,,,,cc]=JN[i],z=1/L.I[a]+1/L.I[b],k=(1-Math.exp(-cc*L.k*(L.ko?(i===6||i===9?.09:i===7||i===10?.09:i<2?.15:.09)+.7*L.tone[i]:.30+.70*L.tone[i])*z*h))/z,d=sub(L.w[b],L.w[a]);L.w[b]=add(L.w[b],d,-k/L.I[b]);L.w[a]=add(L.w[a],d,k/L.I[a]);}
 if(L.leg>.02&&on.length){const k=1-Math.exp(-14*L.leg*h);L.w[0]=L.w[0].map(v=>v*(1-k));}
 if(L.ko&&L.leg<=0){let low=0;for(const[b,p,r]of S.T)if(b<2&&L.x[b][1]<.34*sc)low=1;if(low){const k=Math.exp(-h*3.2);for(let i=0;i<13;i++){L.w[i]=L.w[i].map(v=>v*k);}}}
 if(E0){const E=energy(L);if(E>E0){let p=0;for(let i=0;i<13;i++)p+=L.m[i]*G*L.x[i][1];const k=Math.sqrt(clamp((E0-p)/Math.max(1e-6,E-p),0,1));for(let i=0;i<13;i++){L.v[i]=L.v[i].map(v=>v*k);L.w[i]=L.w[i].map(v=>v*k);}}}}   // a limp body never gains energy: a foot wedged between road and joint cannot throw it
function energy(L){let e=0;for(let i=0;i<13;i++)e+=L.m[i]*(G*L.x[i][1]+dot(L.v[i],L.v[i])/2)+L.I[i]*dot(L.w[i],L.w[i])/2;return e;}
// moves the parts so that two points meet; e = how far b's point is off a's. Returns the push
function point(L,a,ra,b,rb,e){const l=len(e);if(l<1e-10)return 0;const n=[e[0]/l,e[1]/l,e[2]/l],cb=cross(rb,n),wb=1/L.m[b]+dot(cb,cb)/L.I[b];let wa=0,ca;if(a>=0){ca=cross(ra,n);wa=1/L.m[a]+dot(ca,ca)/L.I[a];}const d=l/(wa+wb);L.x[b]=add(L.x[b],n,-d/L.m[b]);L.q[b]=spin(L.q[b],cb.map(k=>-k*d/L.I[b]));if(a>=0){L.x[a]=add(L.x[a],n,d/L.m[a]);L.q[a]=spin(L.q[a],ca.map(k=>k*d/L.I[a]));}return d;}
const mirS=i=>i===4||i===5||i>8?-1:1,twist=(q,a)=>{const d=q[0]*a[0]+q[1]*a[1]+q[2]*a[2];return 2*Math.atan2(d,q[3])>PI?2*Math.atan2(d,q[3])-2*PI:2*Math.atan2(d,q[3])<-PI?2*Math.atan2(d,q[3])+2*PI:2*Math.atan2(d,q[3]);};
// how far a joint is beyond its limit, radians: [name, cone or bend, turn about itself]
function over(S,L,i){const[a,b,n]=JN[i],l=LIM[n],r=qm(qc(L.q[a]),L.q[b]);if(l.lo!==undefined){const g=twist(r,S.ax[i]);return[n,Math.max(0,g-l.hi*DEG,l.lo*DEG-g),0];}const c=nrm([l.c[0],l.c[1],l.c[2]*mirS(i)]),d=qr(r,S.dir[i]),an=Math.acos(clamp(dot(c,d),-1,1));return[n,Math.max(0,an-l.a*DEG),Math.max(0,abs(twist(r,S.dir[i]))-l.tw*DEG)];}
const INS=2.5*DEG;   // the solver stops a joint this much before its limit
function limit(S,L,i,turn){const[a,b,n]=JN[i],l=LIM[n],ex=L.ex[i];let r=qm(qc(L.q[a]),L.q[b]);
 if(l.lo!==undefined){const ax=S.ax[i],A=qr(L.q[a],ax),B=qr(L.q[b],ax);{const x=cross(B,A),s=len(x),g=Math.atan2(s,dot(A,B))-ex[1];if(g>0&&s>1e-9)turn(a,b,x.map(v=>v/s*g),0);}const g=twist(qm(qc(L.q[a]),L.q[b]),ax),o=g>l.hi*DEG-INS+ex[0]?l.hi*DEG-INS+ex[0]-g:g<l.lo*DEG+INS-ex[0]?l.lo*DEG+INS-ex[0]-g:0;if(o)turn(a,b,qr(L.q[a],ax).map(k=>k*o),0);return;}
 const c=nrm([l.c[0],l.c[1],l.c[2]*mirS(i)]),d=qr(r,S.dir[i]),an=Math.acos(clamp(dot(c,d),-1,1)),o=an-l.a*DEG+INS-ex[0];if(o>0){const x=cross(d,c),k=len(x);if(k>1e-6)turn(a,b,qr(L.q[a],x.map(v=>v/k*o)),0);r=qm(qc(L.q[a]),L.q[b]);}
 const tw=twist(r,S.dir[i]),e=abs(tw)-l.tw*DEG+INS-ex[1];if(e>0)turn(a,b,qr(L.q[b],S.dir[i]).map(k=>-k*Math.sign(tw)*e),0);}
const M_leg=S=>S.leg||(S.leg=len(sub(S.at[6],S.at[7]))+len(sub(S.at[7],S.at[8])));
const HANG=[[5,4],[8,6],[15,0],[16,8]];   // hands follow the forearms, straps the hips, the shield the hand
function step(M,m,O,now){const L=m.rag;if(!L)return O;const S=shape(M),sc=m.sc||1;
 if(!L.ko){const P=read(M,m,O);L.want=rel(P.q);L.root=P.q[0];L.home=[P.x[0][0],P.x[0][2]];let c=0;for(let i=0;i<13;i++)c+=P.x[i][1]*L.m[i]/L.M;L.hh=c;}
 L.floor=m.floor;L.lie=m.lie;const n=Math.min(200,Math.round((now-L.t0)/H)-L.n);if(!L.rest)for(let i=0;i<n;i++){tick(S,L,L.t0+(L.n+i)*H);if(L.trace)L.trace(S,L);}if(n>0)L.n+=n;L.t=now;
 if(L.ko&&!L.rest&&now-L.th>1.6){let e=0;for(let i=0;i<13;i++)e=Math.max(e,len(L.v[i]));if(e<.05||now-L.th>4)L.rest=1;}
 // back to the recorded movement: his feet stand where the body has put them
 const u=now-L.th;let k=0;if(!L.ko&&u>(m.rush?.04:L.wide?.62:.42)&&(m.rush||L.f.every(a=>!a.sw))||!L.ko&&u>1){if(!L.out){L.out=now;const P=read(M,m,O),dx=L.x[0][0]-P.x[0][0],dz=L.x[0][2]-P.x[0][2];m.sx=(m.sx||0)+dx;m.sz=(m.sz||0)+dz;m.x+=dx;m.z+=dz;if(m.B){m.B.px+=dx;m.B.pz+=dz;}const B=m.B;if(B&&B.F)L.f.forEach((a,i)=>{const b=i?12:9,X=qr(L.q[b],[1,0,0]);Object.assign(B.F[i],{x:a.p[0],z:a.p[2],yaw:Math.atan2(-X[2],X[0]),pl:hyp(a.p[0]-L.x[0][0],a.p[2]-L.x[0][2])<.42*sc?1:0,up:0,t:0,st:null,fly:0,x0:1});});}k=ss(0,m.rush?.07:.24,now-L.out);}
 const dT=Math.max(0,now-(L.tp??now));L.tp=now;const Y=qc(yawq(m.fa)),c=Math.cos(m.fa),s=Math.sin(m.fa),keep=L.keep||(L.keep={}),R0={};for(const[b,p]of HANG)R0[b]=qm(qc(m2q(O,p===8?96:BN[p]*12)),m2q(O,b*12));
 const put=(b,q,from,at)=>{const X=qr(q,[1,0,0]),Yy=qr(q,[0,1,0]),Z=qr(q,[0,0,1]);for(let r=0;r<3;r++){O[b*12+r*4]=X[r];O[b*12+r*4+1]=Yy[r];O[b*12+r*4+2]=Z[r];O[b*12+r*4+3]=at[r]-X[r]*from[0]-Yy[r]*from[1]-Z[r]*from[2];}};
 const loc=p=>{const a=(p[0]-m.x)/sc,b=(p[2]-m.z)/sc;return[a*c-b*s,(p[1]-(m.yy||0))/sc,a*s+b*c];},ql={};
 // drawn from the hips outwards, joint on joint: the solver leaves gaps of centimetres, and so did mixing places with turns
 {const o0=[0,4,8].map(r=>O[r]*S.com[0][0]+O[r+1]*S.com[0][1]+O[r+2]*S.com[0][2]+O[r+3]),Q=BN.map((b,i)=>{const q=qm(Y,L.q[i]);return k>0?slerp(q,m2q(O,b*12),k):q;}),T=L.x.map(loc),C=[T[0].map((v,r)=>v+(o0[r]-v)*k)];JN.forEach(([a,b],i)=>{const J=add(C[a],qr(Q[a],sub(S.at[i],S.com[a])));C[b]=sub(J,qr(Q[b],sub(S.at[i],S.com[b])));});
  let e=[0,0,0],w=0;for(let i=0;i<13;i++){const g=(i===9||i===12)?14:MASS[i];e=add(e,sub(T[i],C[i]),g);w+=g;}for(let i=0;i<13;i++){ql[BN[i]]=Q[i];put(BN[i],Q[i],S.com[i],add(C[i],e,(1-k)/w));}}
 const org=M.rig.org;for(const[b,p]of HANG){const pb=p===8?8:BN[p],rl=keep[b]=!keep[b]?R0[b]:L.ko?keep[b]:slerp(keep[b],R0[b],1-Math.exp(-dT*(k>0?30:9))),q=qm(ql[pb],rl);ql[b]=q;const w=[0,4,8].map(r=>O[pb*12+r]*org[b][0]+O[pb*12+r+1]*org[b][1]+O[pb*12+r+2]*org[b][2]+O[pb*12+r+3]);put(b,q,org[b],w);}
 const pt=(b,p)=>[0,4,8].map(r=>O[b*12+r]*p[0]+O[b*12+r+1]*p[1]+O[b*12+r+2]*p[2]+O[b*12+r+3]);m.head=pt(2,[.02,1.66,0]);m.hip=pt(0,[0,.95,0]);m.hand=[pt(4,M.rig.W),pt(7,mir(M.rig.W))];const A=pt(11,[.05,.03,M.rig.A[2]]),B=pt(14,[.05,.03,-M.rig.A[2]]);m.fR=[A[0],0,A[2]];m.fL=[B[0],0,B[2]];m.up=[A[1],B[1]].map(v=>Math.max(0,v-.03));
 if(k>=1)m.rag=null;return O;}
// the same line against every triangle
function ray(M,O,m,a,d,bones){const v=M.v,sc=m.sc||1,c=Math.cos(m.fa),s=Math.sin(m.fa);let best=1e9;const A=[(a[0]-m.x)/sc,(a[1]-(m.yy||0))/sc,(a[2]-m.z)/sc],o=[A[0]*c-A[2]*s,A[1],A[0]*s+A[2]*c],e=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c],P=[[0,0,0],[0,0,0],[0,0,0]];
 for(let i=0;i<M.n;i+=3){const b=v[i*16+12];if(!bones.includes(b)||v[i*16+15]===1&&b!==16)continue;for(let k=0;k<3;k++){const j=(i+k)*16,q=v[j+12]*12,u=v[j+13]*12,w=v[j+14];for(let r=0;r<3;r++){const f=t=>O[t+r*4]*v[j]+O[t+r*4+1]*v[j+1]+O[t+r*4+2]*v[j+2]+O[t+r*4+3];P[k][r]=w>=1?f(q):f(q)*w+(1-w)*f(u);}}
  const e1=sub(P[1],P[0]),e2=sub(P[2],P[0]),h=cross(e,e2),D=dot(e1,h);if(abs(D)<1e-9)continue;const t0=sub(o,P[0]),u=dot(t0,h)/D;if(u<0||u>1)continue;const q=cross(t0,e1),w=dot(e,q)/D;if(w<0||u+w>1)continue;const t=dot(e2,q)/D;if(t>0&&t*sc<best){best=t*sc;near.bone=b;}}return best;}
// skin of head and trunk along a line, from the drawn body itself. bones = which parts count
function near(M,O,m,a,d,r=.05,bones=[0,1,2]){near.bone=0;const hit=ray(M,O,m,a,d,bones);if(hit<1e8)return hit;const v=M.v,sc=m.sc||1;let idx=SKN.get(M);if(!idx){idx=[];const seen=new Set();for(let i=0;i<M.n;i++){const j=i*16,k=v[j]+','+v[j+1]+','+v[j+2]+v[j+12];if(seen.has(k))continue;seen.add(k);idx.push(j);}SKN.set(M,idx);}
 const c=Math.cos(m.fa),s=Math.sin(m.fa);let best=1e9;for(const j of idx){const b=v[j+12];if(!bones.includes(b)||v[j+15]===1&&b!==16)continue;const e=v[j+13]*12,w=v[j+14],q=b*12,p=[0,4,8].map(k=>{const A=O[q+k]*v[j]+O[q+k+1]*v[j+1]+O[q+k+2]*v[j+2]+O[q+k+3];return w>=1?A:A*w+(1-w)*(O[e+k]*v[j]+O[e+k+1]*v[j+1]+O[e+k+2]*v[j+2]+O[e+k+3]);});
  const x=m.x+(p[0]*c+p[2]*s)*sc-a[0],y=(m.yy||0)+p[1]*sc-a[1],z=m.z+(-p[0]*s+p[2]*c)*sc-a[2],l=x*d[0]+y*d[1]+z*d[2];if(l>=best)continue;const h=hyp(x-d[0]*l,y-d[1]*l,z-d[2]*l);if(h<r){best=l;near.bone=b;}}return best;}
// he strikes back while he still reels: from where he is, at once
function leave(M,m,O){const L=m.rag,P=read(M,m,O),x=L.x[0][0]-m.x,z=L.x[0][2]-m.z;m.sx=(m.sx||0)+x*.9;m.sz=(m.sz||0)+z*.9;m.x+=x*.9;m.z+=z*.9;if(m.B){m.B.px=m.x;m.B.pz=m.z;L.f.forEach((a,i)=>{const X=qr(L.q[i?12:9],[1,0,0]);Object.assign(m.B.F[i],{x:a.p[0],z:a.p[2],yaw:Math.atan2(-X[2],X[0]),pl:1,up:0,t:0,st:null,fly:0});});}m.rag=null;}
window.STREETRAG={hit,step,leave,near,over:(M,L)=>JN.map((_,i)=>over(shape(M),L,i)),mass,JN,LIM,shape,read};
};STREETRAG_SRC(window);
