// Nightrun street, near camera (?shot=1): solid things built like the taxi of cab-9-chase (MIT, (c) 2026 Ez Jones, LICENSE-cab-9-chase): a dark body first, plates with gaps and bevelled edges over it, then the dressing.
//   STREETSOLID.make(name, o) -> Float32Array, 7 numbers a corner: place, normal, part. Metres; the ground lies at y .14 (traffic() in avenue-street.js puts every shape .14 lower).
//   The LENGTH of the normal carries wear: 1 plain, up to 2 = worn edge, down to .4 = gap full of dirt. Parts are painted by CARF in street-set.js.
// parts: 10 burnt car paint, 11 soot and dark steel, 12 rubber, 13 rusty steel, 14 broken glass, 15 lamp bucket, 16 glowing inside, 17 bare wood, 18 striped board, 19 zinc, 20 lamp core, 21 dirty lens, 22 yellow box, 23 painted post, 24 rubber foot
// `node street-cars-solid.js` checks itself.
(function(){
const {PI,sin,cos,abs,hypot,min,max,sqrt,floor,atan2,pow,sign}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
let LO=0;   // 1 = the coarse twin of a shape, for shadow and mirror
function kit(seed=7){const o=[],lo=LO,half=(n,a)=>lo?max(a,Math.ceil(n/2.4)):n;let sd=seed,T=null;
 const r=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;let v=sd;v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return(v>>>0)/4294967296;},R=(a,b)=>a+(b-a)*r();
 const V=(p,n,m,e=0)=>{if(T){p=T(p,1);n=T(n,0);}n=nrm(n);const k=1+e;o.push(p[0],p[1],p[2],n[0]*k,n[1]*k,n[2]*k,m);};
 const quad=(a,b,c,d,na,nb,nc,nd,m,e=[0,0,0,0])=>{V(a,na,m,e[0]);V(b,nb,m,e[1]);V(c,nc,m,e[2]);V(a,na,m,e[0]);V(c,nc,m,e[2]);V(d,nd,m,e[3]);};
 // put(pos, turns, fn): everything fn builds is turned (x, then y, then z axis) and moved
 const put=(t,rx,ry,rz,fn)=>{const old=T,[a,b,c,d,e,f]=[cos(rx),sin(rx),cos(ry),sin(ry),cos(rz),sin(rz)];T=(p,w)=>{let[x,y,z]=p;[y,z]=[y*a-z*b,y*b+z*a];[x,z]=[x*c+z*d,-x*d+z*c];[x,y]=[x*e-y*f,x*f+y*e];const q=[x+t[0]*w,y+t[1]*w,z+t[2]*w];return old?old(q,w):q;};fn();T=old;};
 // a box with cut edges; the cut is where paint goes first
 const box=(c,h,m,b=.006)=>{if(lo&&max(...h)<.03)return;b=min(b,min(...h)*.8);const P=(s,ax)=>[0,1,2].map(i=>c[i]+s[i]*(i===ax?h[i]:h[i]-b)),N=ax=>s=>[0,1,2].map(i=>i===ax?s[i]:0);
  for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const s of[-1,1]){const S=(i,j)=>{const q=[0,0,0];q[ax]=s;q[u]=i;q[v]=j;return q;},n=N(ax)(S(1,1));quad(P(S(-1,-1),ax),P(S(1,-1),ax),P(S(1,1),ax),P(S(-1,1),ax),n,n,n,n,m);if(!lo)
   for(const t of[-1,1]){const A=[0,0,0],B=[0,0,0];A[ax]=B[ax]=s;A[u]=B[u]=t;A[v]=-1;B[v]=1;const n2=[0,0,0];n2[u]=t;quad(P(A,ax),P(B,ax),P(B,u),P(A,u),n,n,n2,n2,m,[1,1,1,1]);}}}
  if(!lo)for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z];for(let a=0;a<3;a++)V(P(s,a),N(a)(s),m,1);}};
 // a pipe along points
 const tube=(pts,rad,m,seg=8,cap=true)=>{if(lo){if(rad<.009)return;seg=min(seg,4);cap=false;if(pts.length>6)pts=pts.filter((_,i)=>i%2===0||i===pts.length-1);}const n=pts.length,F=[];let u=null;for(let i=0;i<n;i++){const d=nrm(sub(pts[min(i+1,n-1)],pts[max(i-1,0)]));if(!u)u=nrm(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0]));u=nrm(sub(u,d.map(k=>k*dot(u,d))));F.push([u,cross(d,u),d]);}
  const Q=(i,j)=>{const a=j/seg*2*PI,[u,w]=F[i],n=add(u.map(k=>k*cos(a)),w,sin(a));return[add(pts[i],n,rad),n];};
  for(let i=0;i+1<n;i++)for(let j=0;j<seg;j++){const[a,na]=Q(i,j),[b,nb]=Q(i+1,j),[c,nc]=Q(i+1,j+1),[d,nd]=Q(i,j+1);quad(a,b,c,d,na,nb,nc,nd,m);}
  if(cap)for(const[i,s]of[[0,-1],[n-1,1]])for(let j=0;j<seg;j++){const nn=F[i][2].map(k=>k*s);V(pts[i],nn,m);V(Q(i,j)[0],nn,m);V(Q(i,j+1)[0],nn,m);}};
 // turned round the y axis: profile [radius, y, part]; sharp where the profile bends hard
 const lathe=(pr,seg=20,def=19)=>{seg=half(seg,6);for(let i=0;i+1<pr.length;i++){const[a,b]=[pr[i],pr[i+1]],t=[b[0]-a[0],b[1]-a[1]],l=hypot(...t)||1,N=[t[1]/l,-t[0]/l],m=a[2]??def,ed=q=>{const p=pr[q-1],c=pr[q],n=pr[q+1];if(!p||!n)return 0;const x=nrm([c[0]-p[0],c[1]-p[1],0]),y=nrm([n[0]-c[0],n[1]-c[1],0]);return(x[0]*y[1]-x[1]*y[0])>.35&&l<.02?1:0;};
  for(let j=0;j<seg;j++){const f=(p,k)=>{const w=k/seg*2*PI;return[p[0]*cos(w),p[1],p[0]*sin(w)];},g=k=>{const w=k/seg*2*PI;return[N[0]*cos(w),N[1],N[0]*sin(w)];},e=ed(i)||ed(i+1);quad(f(a,j),f(b,j),f(b,j+1),f(a,j+1),g(j),g(j),g(j+1),g(j+1),m,[a[3]??e,b[3]??e,b[3]??e,a[3]??e]);}}};
 // a skin f(u, v) over whole ranges, smooth. part may depend on the cell; -1 leaves a hole
 const skin=(f,nu,nv,part,out,e=0)=>{nu=half(nu,2);nv=half(nv,3);const P=[],N=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,h=.003,a=f(min(u+h,1),v),b=f(max(u-h,0),v),c=f(u,min(v+h,1)),d=f(u,max(v-h,0)),p=f(u,v);let n=nrm(cross(sub(a,b),sub(c,d)));if(hypot(...n)<.5)n=hypot(...out(p))>1e-6?nrm(out(p)):[0,1,0];if(dot(n,out(p))<0)n=n.map(k=>-k);P.push(p);N.push(n);}
  const I=(i,j)=>i*(nv+1)+j;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const m=typeof part==='function'?part((i+.5)/nu,(j+.5)/nv):part;if(m<0)continue;const q=[I(i,j),I(i+1,j),I(i+1,j+1),I(i,j+1)];quad(...q.map(k=>P[k]),...q.map(k=>N[k]),m,q.map(()=>e));}};
 // a plate: a patch of a surface f(u, v) lifted off it, with thickness, a cut edge that shows metal and a dark wall down into the gap
 const plate=(f,u0,u1,v0,v1,nu,nv,m,out,q={})=>{nu=half(nu,3);nv=half(nv,2);const lift=q.lift??.012,bv=q.bevel??.006,th=q.thick??.03,dent=q.dent||(()=>0),g=(u,v)=>f(mix(u0,u1,u),mix(v0,v1,v)),P=[],N=[],h=.004;
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;let n=nrm(cross(sub(g(min(u+h,1),v),g(max(u-h,0),v)),sub(g(u,min(v+h,1)),g(u,max(v-h,0))))),p=g(u,v);if(dot(n,out(p))<0)n=n.map(k=>-k);P.push(add(p,n,lift+dent(p,u,v)));N.push(n);}
  const I=(i,j)=>i*(nv+1)+j,M=N.map(n=>n.slice());   // dents bend the light too
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a=P[I(min(i+1,nu),j)],b=P[I(max(i-1,0),j)],c=P[I(i,min(j+1,nv))],d=P[I(i,max(j-1,0))];let n=cross(sub(a,b),sub(c,d));if(hypot(...n)<1e-9)continue;n=nrm(n);if(dot(n,N[I(i,j)])<0)n=n.map(k=>-k);M[I(i,j)]=n;}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=[I(i,j),I(i+1,j),I(i+1,j+1),I(i,j+1)];quad(...k.map(x=>P[x]),...k.map(x=>M[x]),m);}
  const ring=[];for(let i=0;i<nu;i++)ring.push([i,0]);for(let j=0;j<nv;j++)ring.push([nu,j]);for(let i=nu;i>0;i--)ring.push([i,nv]);for(let j=nv;j>0;j--)ring.push([0,j]);
  const O=ring.map(([i,j],k)=>{const a=ring[(k+ring.length-1)%ring.length],b=ring[(k+1)%ring.length],n=N[I(i,j)];let t=sub(P[I(...b)],P[I(...a)]),s=nrm(cross(t,n));const c=add(P[I(i,j)],[0,1,2].map(q=>-P[I(nu>>1,nv>>1)][q]));if(dot(s,c)<0)s=s.map(k=>-k);return{p:P[I(i,j)],n,s,q:add(add(P[I(i,j)],s,bv),n,-bv),w:add(add(P[I(i,j)],s,bv),n,-th)};});
  O.forEach((a,k)=>{const b=O[(k+1)%O.length];quad(a.p,b.p,b.q,a.q,a.n,b.n,b.s,a.s,m,[1,1,1,1]);quad(a.q,b.q,b.w,a.w,a.s,b.s,b.s,a.s,m,[.5,.5,-.6,-.6]);});};
 const bolt=(p,d,rad,m)=>{if(lo)return;const u=nrm(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0])),w=cross(d,u);for(const[ra,h0,h1,n]of[[rad*1.7,0,rad*.35,12],[rad,rad*.35,rad*1.2,6]]){const f=(j,h)=>add(add(add(p,u,ra*cos(j/n*2*PI)),w,ra*sin(j/n*2*PI)),d,h);for(let j=0;j<n;j++){const s=n===6?add(u.map(k=>k*cos((j+.5)/n*2*PI)),w,sin((j+.5)/n*2*PI)):null,N=k=>s||add(u.map(q=>q*cos(k/n*2*PI)),w,sin(k/n*2*PI));quad(f(j,h0),f(j+1,h0),f(j+1,h1),f(j,h1),N(j),N(j+1),N(j+1),N(j),m,[-.4,-.4,.6,.6]);V(add(p,d,h1),d,m);V(f(j,h1),d,m,.5);V(f(j+1,h1),d,m,.5);}}};
 return{o,r,R,V,quad,put,box,tube,lathe,skin,plate,bolt,done:()=>{for(let i=1;i<o.length;i+=7)o[i]+=.14;return new Float32Array(o);}};}

/* ---------- a saloon that burnt out this evening: x = front, z = side ---------- */
function wreck(){const K=kit(11),{R,put,box,tube,lathe,skin,plate,bolt,V}=K,L=4.72,W=1.84,gc=.25,belt=.97,wF=1.42,wR=-1.40,RW=.325,cowl=.98,deck=-1.42;
 const er=(d,r)=>{if(d>=r)return 0;const k=1-max(d,0)/r;return 1-sqrt(max(0,1-k*k));};
 const hw=x=>W/2*(1-.06*pow(abs(x)/(L/2),3))-.20*er(L/2-abs(x),.32);
 const top=x=>(x>cowl?mix(belt,.80,pow((x-cowl)/(L/2-cowl),1.3)):x<deck?mix(belt,.94,ss(0,1,cl((deck-x)/.35,0,1))):belt)-.12*er(L/2-abs(x),.22);
 const bot=x=>{let b=gc+.08*er(L/2-abs(x),.4);for(const w of[wF,wR]){const Ra=RW*1.24,d=abs(x-w);if(d<Ra)b=max(b,RW+sqrt(Ra*Ra-d*d));}return b;};
 const FX=[0,.5,.84,.94,.985,1,1,.972,.955,.935,.87,.5,0],FY=[0,0,0,.03,.10,.34,.60,.645,.84,.95,1,1,1],lut=(A,k)=>{k=cl(k,0,11.999);const i=floor(k);return mix(A[i],A[i+1],k-i);};
 const S=(x,k,s=1)=>{const w=hw(x),y1=top(x),yb=bot(x),h=y1-gc;let fl=0;for(const q of[wF,wR])fl+=.034*ss(RW*1.8,RW*1.18,abs(x-q));let y=k<=3?yb+lut(FY,k)*h:max(gc+lut(FY,k)*h,yb+.010*k);y=min(y,y1);if(k>10.5)y=y1+.028*ss(10.5,12,k);return[x,y,s*(w*lut(FX,k)+(k>=3.6&&k<=7.2?fl:0))];};
 const out=p=>[0,(p[1]-.62)*1.4,p[2]],side=s=>()=>[0,.12,s];
 // 1 dark body: every gap shows it
 for(const s of[-1,1])skin((u,v)=>{const p=S(mix(-L/2+.10,L/2-.10,u),v*10.2,s);return[p[0],p[1]-.012,p[2]*.965];},44,16,(u,v)=>{const x=mix(-L/2+.1,L/2-.1,u);return v>.93&&x>cowl&&x<2.15||v>.9&&x<cowl&&x>deck?-1:11;},out,-.5);
 box([0,.33,0],[L/2-.35,.05,W/2-.22],11,.02);box([1.66,.55,0],[.44,.03,.62],11);
 // buckled by heat, softer where the fire stood
 const heat=x=>ss(-.6,1.5,x),buck=(a,f)=>(p,u,v)=>{const e=sin(PI*u)*sin(PI*v);return e*a*heat(p[0])*(sin(p[0]*f+p[1]*7+1)+.6*sin(p[1]*f*1.3-p[0]*5));};
 // 2 plates. The near rear door hangs open a hand's breadth; the bonnet has sprung up
 for(const s of[-1,1]){const Z=side(s),f=(x,k)=>S(x,k,s);
  plate(f,cowl+.02,L/2-.30,3.05,9.5,26,9,10,Z,{dent:buck(.014,9)});
  plate(f,.02,cowl-.004,3.0,9.4,14,10,10,Z,{dent:buck(.011,11)});
  plate(f,-.96,.004,3.0,9.4,14,10,10,Z,{dent:buck(.010,8)});
  plate(f,-L/2+.26,-.975,3.05,9.5,26,9,10,Z);
  plate(f,-.98,cowl-.03,2.0,2.94,16,2,10,Z,{lift:.006});
  // rubbing strip with its clips, handles in their dishes, side lamp
  for(const[a,b]of[[.06,.94],[-.92,-.03],[1.86,2.02],[-2.0,-1.86]])plate((x,t)=>{const p=f(x,mix(5.2,5.75,t));return p;},a,b,0,1,8,1,12,Z,{lift:.030,bevel:.008,thick:.03});
  for(const x of[.20,-.80]){const p=f(x,8.3);put([p[0],p[1],p[2]+s*.012],0,0,0,()=>{box([0,0,-s*.004],[.085,.030,.006],11,.004);box([0,.006,s*.022],[.070,.011,.009],13,.004);for(const q of[-1,1])box([q*.062,.004,s*.010],[.011,.012,.014],13,.003);});}
  // arch lips
  for(const w of[wF,wR]){const a=[];for(let i=0;i<=16;i++){const t=i/16*PI,x=w+cos(t)*RW*1.245,y=RW+sin(t)*RW*1.245;a.push([x,max(y,gc+.04),s*(hw(x)*.985+.036)]);}tube(a,.011,13,6);}
  tube([[ -.9,gc-.01,s*.70],[.9,gc-.01,s*.70]],.03,11,6);}
 // boot lid, tail, nose panel
 const TX=(x,t)=>{const k=mix(9.75,14.25,t);return k<=12?S(x,k,1):S(x,24-k,-1);},UP=()=>[0,1,0];
 plate(TX,-L/2+.16,deck-.02,0,1,12,18,10,UP);
 put([cowl+.03,belt-.005,0],0,0,.30,()=>put([-cowl-.03,-belt+.005,0],0,0,0,()=>plate(TX,cowl+.045,L/2-.20,.02,.98,16,20,10,UP,{lift:.02,thick:.035,dent:(p,u,v)=>.030*sin(PI*u)*sin(v*9.5+u*3)-.045*u*u*(v>.55?1:.2)})));
 for(const s of[-1,1])tube([[cowl+.05,belt-.03,s*.60],[cowl+.30,belt+.02,s*.61],[cowl+.42,belt+.075,s*.60]],.011,13,6);   // hinges
 tube([[1.95,.80,-.45],[1.62,1.10,-.40]],.007,13,5);
 // engine in the open bay: block, cover, belts, battery, hoses, burnt cables
 put([1.55,.64,0],0,0,0,()=>{box([0,.04,0],[.26,.14,.24],13,.02);box([0,.20,0],[.22,.035,.17],11,.014);for(let i=0;i<4;i++){box([-.15+i*.10,.245,0],[.030,.012,.12],13,.005);tube([[-.15+i*.10,.10,.24],[-.17+i*.11,.14,.36],[-.12+i*.08,.02,.42]],.022,13,7);}box([.02,.10,-.48],[.11,.10,.09],12,.012);put([.29,.02,.05],0,0,PI/2,()=>lathe([[0,0,13],[.09,0,13],[.09,.03,12],[.075,.03,13],[0,.035,13]],16));
  for(let i=0;i<6;i++)tube([[R(-.3,.3),.18,R(-.45,.45)],[R(-.3,.3),R(.24,.33),R(-.4,.4)],[R(-.3,.3),.12,R(-.5,.5)]],R(.006,.016),i&1?12:11,5);});
 // nose and tail: bar, grille of bent slats, lamps with depth (bucket, reflector, broken rim)
 for(const e of[1,-1]){const x=e*(L/2-.075);box([x-e*.03,.56,0],[.05,.17,.66],11,.02);
  put([x+e*.10,.40,0],0,0,e>0?-.03:.02,()=>{for(const s of[-1,1]){skin((u,v)=>{const a=v*2*PI,c=cos(a),d=sin(a),q=u*.86,k=er(.86-q,.16);return[e*(pow(abs(c),.5)*sign(c)*.055-.10*u*u*u*1.2-.05*k),d*.078*(.6+.4*(1-u*u))+(s>0&&e>0?-.10*u*u:0)+.02*sin(u*9)*u,s*q];},14,14,10,p=>[p[0]+e*.05,p[1],0]);}box([e*.052,-.005,0],[.012,.018,.60],12,.006);for(const s of[-1,1])box([-e*.08,0,s*.5],[.07,.03,.035],13);});
  for(const s of[-1,1])put([x-e*.005,.635,s*.60],0,e>0?PI/2:-PI/2,0,()=>{   // local z = outwards
   box([0,.098,.02],[.185,.012,.06],10,.004);box([0,-.098,.02],[.185,.012,.06],10,.004);for(const q of[-1,1])box([q*.178,0,.02],[.012,.095,.06],10,.004);
   if(e>0){for(const c of[-.085,.080])put([c,0,.045],PI/2,0,0,()=>lathe([[.076,0,13],[.080,-.006,15],[.072,-.022,15],[.050,-.055,15],[.018,-.070,15],[.018,-.045,14],[.010,-.030,14],[0,-.028,14]],20));shards(0,0,.068,.165,.082,s*3+20,.55);}
   else{for(const c of[-.10,0,.10])box([c,0,.012],[.044,.074,.018],c?16.5:14,.01);shards(0,0,.066,.165,.082,s*5+40,.35);}});
  if(e>0)for(let i=0;i<7;i++)put([x+.035,.565+i*.024,0],R(-.03,.03),0,R(-.08,.08),()=>box([0,0,R(-.02,.02)],[.014,.0045,.385],13,.002));
  else{box([x-.028,.60,0],[.010,.060,.27],11,.004);put([x-.045,.598,.01],.06,0,0,()=>box([0,0,0],[.004,.055,.26],19,.003));}}
 // glass that is left: teeth round a frame, cx cy cz in the frame's plane
 function shards(cx,cy,z,a,b,sd,keep){const Q=kit(sd);for(let i=0,n=26;i<n;i++){if(Q.r()>keep+.2)continue;const t=i/n*2*PI,t2=(i+1)/n*2*PI,p=t=>{const c=cos(t),s=sin(t),k=1/max(abs(c),abs(s));return[cx+c*k*a,cy+s*k*b,z];},m=p((t+t2)/2),l=Q.R(.15,.75),q=[mix(m[0],cx+Q.R(-.3,.3)*a,l),mix(m[1],cy+Q.R(-.3,.3)*b,l),z+Q.R(-.004,.004)];for(const n of[[0,0,1]]){V(p(t),n,14,.6);V(p(t2),n,14,.6);V(q,n,14,.9);}}}
 // 3 the cabin: posts, rails, a roof that has sagged; the windows are gone, teeth of glass stay in the frames
 const RH=1.43,fx=.36,rx=-1.02,wb=.80,wt=.62,sag=(x,z)=>-.055*max(0,1-pow((x+.10)/.62,2))*max(0,1-pow(z/.55,2))-.012*sin(x*9+z*5);
 const rail=s=>t=>[mix(fx,rx,t),RH-.035+.022*sin(PI*t),s*(wt+.012*sin(PI*t))];
 const post=(a,b,w,d,m=10)=>{const u=nrm(sub(b,a)),n=8,sN=sign(a[2])||1;for(const[q,mm]of[[0,m]])skin((t,v)=>{const p=add(a,sub(b,a),t),g=v*2*PI,c=cos(g),e=sin(g);const lat=nrm(cross(u,[0,0,sN])),nn=[0,0,sN];return add(add(p,lat,sign(c)*pow(abs(c),.55)*w),nn,sign(e)*pow(abs(e),.55)*d+.03*sin(PI*t));},n,12,mm,p=>{const t=cl(dot(sub(p,a),u)/hypot(...sub(b,a)),0,1);return sub(p,add(a,sub(b,a),t));});};
 for(const s of[-1,1]){const T=rail(s);post([cowl+.06,belt-.02,s*wb],T(0),.030,.026);post([.03,belt-.02,s*(wb+.045)],T(.40),.042,.022);post([-1.30,belt-.02,s*wb],T(.97),.085,.026);tube([0,.12,.25,.4,.55,.7,.85,1].map(T),.030,10,8);tube([[cowl+.02,belt+.006,s*(wb+.055)],[.4,belt+.012,s*(wb+.072)],[-.5,belt+.012,s*(wb+.072)],[-1.32,belt+.006,s*(wb+.045)]],.014,12,6);
  // teeth of glass along the sills, a hanging mirror
  const Q=kit(60+s);for(let i=0;i<34;i++){const x=mix(-1.16,.84,i/34),h=Q.r()<.55?Q.R(.015,.06):Q.R(.05,.19);if(abs(x-.03)<.06||Q.r()<.25)continue;const y=belt+.01,z=s*(wb+.05),w=.062,q=[x+w*Q.R(.2,.8),y+h,z-s*h*.35],n=[0,.35,s];V([x,y,z],n,14,.5);V([x+w,y,z],n,14,.5);V(q,n,14,1);}
  put([.80,belt+.03,s*(wb+.13)],s*.4,0,s>0?-.5:.1,()=>{box([0,.035,0],[.035,.055,.085],11,.02);box([-.035,.035,0],[.004,.044,.072],15,.003);box([0,-.02,-s*.06],[.018,.02,.05],11);});}
 tube([[fx+.01,RH-.03,-wt],[fx+.05,RH-.012,0],[fx+.01,RH-.03,wt]],.026,10,8);tube([[rx,RH-.03,-wt],[rx-.04,RH-.018,0],[rx,RH-.03,wt]],.026,10,8);
 plate((x,z)=>[x,RH+.012+.030*(1-pow(z/wt,2))*(1-pow((x+.33)/.75,4)*.6)+sag(x,z),z],rx+.01,fx-.01,-wt+.01,wt-.01,16,16,10,UP,{lift:.004,thick:.02});
 {const Q=kit(91),g=(t,h)=>[mix(cowl+.05,fx+.05,h),mix(belt,RH-.04,h),t*mix(.74,.58,h)];for(let i=0;i<30;i++){const a=i/30*2-1,b=(i+1)/30*2-1,h=Q.r()<.6?Q.R(.05,.22):Q.R(.2,.55);const n=[.75,.65,0];V(g(a,.01),n,14,.4);V(g(b,.01),n,14,.4);V(g((a+b)/2+Q.R(-.06,.06),h),n,14,1);if(Q.r()<.5){V(g(a,.98),n,14,.4);V(g(b,.98),n,14,.4);V(g((a+b)/2,.98-h*.6),n,14,1);}}
  for(const s of[-1,1])tube([g(s*.2,-.02),g(s*.2+.42,.16),g(s*.2+.60,.10)],.007,11,5);}
 // 4 inside: springs of the seats, wheel, bent dash; the floor still glows
 box([-.2,.44,0],[1.15,.02,.66],16,.004);put([.78,.90,0],0,0,.15,()=>box([0,0,0],[.13,.075,.70],11,.03));put([.60,.93,.36],0,0,1.15,()=>{const a=[];for(let i=0;i<=18;i++){const t=i/18*2*PI;a.push([cos(t)*.185,0,sin(t)*.185]);}tube(a,.011,11,6,false);tube([[-.18,0,0],[.18,0,0]],.009,11,5);tube([[0,0,0],[0,-.22,0]],.014,13,6);});
 for(const z of[-.36,.36])for(const x0 of[.12,-.86]){const w=.22;for(const[a,b]of[[[x0+.20,.62],[x0-.22,.60]],[[x0-.22,.60],[x0-.38,1.13]]]){for(const q of[-1,1])tube([[a[0],a[1],z+q*w],[b[0],b[1],z+q*w]],.012,13,6);for(let i=0;i<=4;i++){const t=i/4,x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),p=[];for(let j=0;j<=10;j++)p.push([x+.014*sin(j*2.6),y+.014*cos(j*2.6),z-w+2*w*j/10]);tube(p,.005,13,3,false);}}tube([[x0-.38,1.13,z-w],[x0-.40,1.17,z],[x0-.38,1.13,z+w]],.012,13,6);}
 // 5 wheels: three rims with tyres burnt to rags, the near front one stands on its rim
 for(const w of[wF,wR])for(const s of[-1,1]){const flat=w===wF?1:s>0?.55:.35,wd=.105;put([w,RW,s*(W/2-.12)],0,s>0&&w===wF?.10:0,0,()=>{const N=LO?10:30,pr=[[.60,-1,12],[.94,-1,12],[1,-.70,12],[1.005,-.2,12],[1.005,.2,12],[1,.70,12],[.94,1,12],[.66,1.02,12],[.64,.92,13],[.60,.62,13],[.50,.42,11],[.26,.52,13],[.20,.80,13],[0,.82,13]],P=(q,j)=>{const a=j/N*2*PI;let r=q[0]*RW,x=cos(a)*r,y=sin(a)*r,z=q[1]*wd;if(q[2]===12&&q[0]>.62){const dn=max(0,-sin(a)),k=flat*pow(dn,2.2),g=-RW*(1-.26*flat);z*=1+.55*k;x*=1+.16*k;y=max(y,g+.010*q[0]);r=1;if(q[0]>.9)y+=.012*sin(j*2.7)*flat*(1-dn);}return[x,y,s*z];};
   for(let i=0;i+1<pr.length;i++)for(let j=0;j<N;j++){const a=P(pr[i],j),b=P(pr[i+1],j),c=P(pr[i+1],j+1),d=P(pr[i],j+1);let n=nrm(cross(sub(c,a),sub(d,b)));const m=[(a[0]+c[0])/2*(pr[i][0]>.9?1:.1),(a[1]+c[1])/2*(pr[i][0]>.9?1:.1),s*(pr[i][1]>0&&i>4?1:i<1?-1:0)*(pr[i][0]>.9?.02:1)];if(dot(n,m)<0)n=n.map(k=>-k);quad4(a,b,c,d,n,pr[i][2],i>7&&i<10?-.4:0);}
   for(let i=0;i<5;i++)put([0,0,0],0,0,i*2*PI/5,()=>{box([RW*.42,0,s*wd*.60],[RW*.19,.026,.012],13,.007);bolt([RW*.13,.045,s*wd*.80],[0,0,s],.010,13);});});}
 function quad4(a,b,c,d,n,m,e){K.quad(a,b,c,d,n,n,n,n,m,[e,e,e,e]);}
 // 6 what fell off: a hub cap, flakes, broken glass under the doors
 {const Q=kit(5);for(let i=0;i<90;i++){const s=Q.r()<.75?1:-1,x=Q.R(-1.6,2.6),z=s*(W/2+Q.R(-.05,.55)*Q.r()),a=Q.R(0,6),l=Q.R(.008,.030),f=t=>[x+cos(a+t)*l,.004+Q.R(0,.006),z+sin(a+t)*l*.7],n=[Q.R(-.4,.4),1,Q.R(-.4,.4)],m=Q.r()<.7?14:11;V(f(0),n,m,.8);V(f(2.1),n,m,.8);V(f(4.2),n,m,.8);}}
 // sunk to the nose, over the flat tyre
 const v=K.done();for(let i=0;i<v.length;i+=7){const y=v[i+1]-.14;if(y>.36){const d=-.020*(v[i]+1.4)-.016*sign(v[i+2])*abs(v[i+2])*ss(-.5,1.4,v[i]);v[i+1]+=d*ss(.36,.6,y);}}return v;}

/* ---------- the barrier one jumps: boards on iron trestles. z = its length; o = {len, posts: [z], lean} ---------- */
function barrier(o){const K=kit(23),{R,r,put,box,tube,bolt,quad,lathe}=K,H=o.len/2;
 // a board: cut section swept along, with chips out of its edges, a slow bend and a crack at one end
 const board=(z0,z1,y,h,x,m,sd)=>{const Q=kit(sd),n=LO?2:Math.max(4,Math.round((z1-z0)/.07)),t=.014,b=.005,tw=Q.R(-.02,.02),sec=[[-1,-1,0],[-1,1,1],[0,1,2],[1,1,3],[1,-1,4],[0,-1,5]],rows=[];
  for(let i=0;i<=n;i++){const u=i/n,z=mix(z0,z1,u),cu=Q.r()<.13?Q.R(.006,.022):0,cd=Q.r()<.13?Q.R(.006,.020):0,yy=y+.010*sin(u*PI)*(sd%2?-1:1)+.004*sin(z*3+sd),xx=x+.008*sin(z*2.1+sd),w=tw*(u-.5);rows.push([[-t,-h/2+b+cd],[-t,h/2-b-cu],[-t+b,h/2-cu],[t-b,h/2-cu],[t,h/2-b-cu],[t,-h/2+b+cd],[t-b,-h/2+cd],[-t+b,-h/2+cd]].map(([a,c])=>[xx+a+c*w,yy+c,z]));}
  const N=[[-1,0,0],[-.7,.7,0],[0,1,0],[.7,.7,0],[1,0,0],[.7,-.7,0],[0,-1,0],[-.7,-.7,0]];for(let i=0;i<n;i++)for(let j=0;j<8;j++){const a=rows[i][j],c=rows[i][(j+1)%8],d=rows[i+1][(j+1)%8],e=rows[i+1][j],q=j%2?1:0,s=N[j],w=[q,q,q,q];quad(a,c,d,e,s,s,s,s,m,w);}
  for(const[k,s]of[[0,-1],[n,1]]){const p=rows[k],c=[x,y,p[0][2]];for(let j=0;j<8;j++){K.V(c,[0,0,s],17);K.V(p[j],[0,0,s],17,.3);K.V(p[(j+1)%8],[0,0,s],17,.3);}}};
 const J=o.posts[1]*.98;board(-H+.02,J-.008,.66,.20,-.030,18,31);board(J+.006,H-.02,.655,.20,-.030,18,34);board(-H+.05,o.posts[2]+.12,.31,.14,-.028,18,37);board(o.posts[2]+.13,H-.06,.302,.14,-.028,18,40);
 for(const z of o.posts){const q=z+R(-.02,.02);for(const s of[-1,1]){const a=atan2(.23,.80)*s;put([s*.125,.415,q],0,0,a,()=>{box([0,0,-.016],[.020,.405,.0025],13,.002);box([s*.018,0,.004],[.0025,.405,.020],13,.002);});box([s*.245,.018,q],[.075,.018,.055],24,.008);bolt([s*.235,.036,q],[0,1,0],.007,13);}
  box([0,.145,q-.02],[.175,.012,.0025],13,.002);put([.012,.80,q],PI/2,0,0,()=>lathe([[0,-.035,13],[.013,-.035,13],[.013,.035,13],[0,.035,13]],10));
  for(const[y,d]of[[.70,.05],[.61,-.05],[.33,.03],[.285,-.03]])bolt([-.046,y,q+d],[-1,0,0],.008,13);box([-.012,.655,q],[.004,.11,.030],13,.003);}
 // a warning lamp at both ends: battery box, clamp, ribbed glass in a ring, a small core
 for(const z of[o.posts[0],o.posts[3]])put([-.005,.80,z],.05*sign(z),0,.04,()=>{box([0,.052,0],[.038,.050,.062],22,.008);box([-.040,.055,.0],[.003,.030,.040],24,.003);box([0,-.01,0],[.046,.018,.030],13,.004);put([0,.170,0],0,0,PI/2,()=>{lathe([[.055,-.034,22],[.078,-.034,22],[.084,-.026,22],[.084,.026,22],[.078,.034,22],[.066,.034,22],[.064,.030,21,.03],[.056,.040,21,.15],[.036,.050,21,.45],[.018,.053,21,.73],[0,.054,21,1]],24);lathe([[0,-.054,21,1],[.018,-.053,21,.73],[.036,-.050,21,.45],[.056,-.040,21,.15],[.064,-.030,21,.03],[.066,-.034,22]],24);});tube([[0,.10,.055],[.0,.27,.075],[0,.275,0],[0,.27,-.075],[0,.10,-.055]],.0045,13,5);});
 return K.done();}

/* ---------- a street lamp: cast foot, tapered post with a hatch, arm, cable, hood with a dirty bowl. The arm goes to +z ---------- */
function lamp(){const K=kit(31),{put,box,tube,lathe,skin,bolt}=K;
 lathe([[.17,0,23],[.17,.03,23],[.155,.045,23],[.125,.05,23],[.12,.30,23],[.105,.36,23],[.098,.42,23],[.108,.44,23],[.108,.47,23],[.082,.50,23],[.076,1.6,23],[.070,3.0,23],[.058,4.72,23],[.066,4.73,19],[.066,4.80,19],[.050,4.82,19],[0,4.84,19]],20);
 for(let i=0;i<4;i++){const a=i*PI/2+.4;bolt([cos(a)*.145,.036,sin(a)*.145],[0,1,0],.013,13);}
 box([-.077,.95,0],[.006,.17,.048],23,.003);bolt([-.082,1.08,0],[-1,0,0],.007,13);box([0,2.35,0],[.081,.012,.081],19,.004);box([0,2.20,0],[.081,.012,.081],19,.004);
 const arm=[];for(let i=0;i<=10;i++){const t=i/10;arm.push([0,4.60+.36*sin(t*PI*.5),1.05*t]);}tube(arm,.026,23,10);tube([[0,4.30,.06],[0,4.52,.30],[0,4.80,.52]],.013,23,6);
 tube([[.03,4.55,.05],[.05,4.62,.30],[.04,4.74,.62],[.01,4.90,.98]],.008,12,5);tube([[-.06,4.70,0],[-.35,4.52,-.02],[-.9,4.42,-.05]],.006,12,4);
 put([0,4.93,1.28],-.06,0,0,()=>{const f=(u,v)=>{const a=u*PI,t=v*2-1,w=.155*pow(max(0,1-pow(abs(t+.10)/1.12,3)),.5);return[cos(a)*w,sin(a)*.095*pow(max(0,1-pow(abs(t),2.6)),.5)-.02,t*.34];};skin(f,14,16,23,p=>[p[0],p[1]+.03,p[2]*.1]);
  skin((u,v)=>{const p=f(u<.5?0:1,v),k=abs(u-.5)*2;return[p[0]*mix(.80,1,k),-.02-.012*(1-k),p[2]*mix(.9,1,k)];},2,12,11,()=>[0,-1,0],-.4);
  skin((u,v)=>{const a=v*2*PI,q=u;return[cos(a)*.108*q,-.032-.055*sqrt(max(0,1-q*q)),.05+sin(a)*.20*q];},6,18,21,()=>[0,-1,0]);
  for(const s of[-1,1])box([s*.135,-.028,-.02],[.010,.014,.035],19,.003);box([0,.03,-.33],[.045,.035,.05],19,.01);});
 return K.done();}
/* ---------- the crate one shoots open: planks in an iron frame, a lock. 1.0 wide, .74 high ---------- */
function crate(){const K=kit(41),{R,box,put,bolt,tube,lathe}=K;box([0,.37,0],[.37,.31,.31],11,.01);
 for(const s of[-1,1]){for(let i=0;i<5;i++){const y=.105+i*.132,e=R(-.004,.004);put([0,y,s*(.325+e)],R(-.01,.01),0,R(-.006,.006),()=>box([R(-.004,.004),0,0],[.385,.0625,.011],25,.004));put([s*(.385+e),y,0],0,PI/2,R(-.006,.006),()=>box([0,0,0],[.315,.0625,.011],25,.004));}
  for(const x of[-.345,.345]){box([x,.37,s*.348],[.040,.365,.012],25,.004);for(const y of[.06,.68])for(const q of[-.016,.016])bolt([x+q,y+q,s*.360],[0,0,s],.006,13);}
  put([0,.37,s*.350],0,0,.72,()=>box([0,0,0],[.40,.036,.010],25,.004));}
 for(let i=0;i<5;i++)put([0,.735,-.27+i*.135],0,0,R(-.008,.008),()=>box([0,R(-.003,.003),0],[.405,.011,.0625],25,.004));
 for(const x of[-.24,.24]){for(const s of[-1,1])box([x,.37,s*.366],[.026,.375,.0025],13,.001);box([x,.749,0],[.026,.0025,.368],13,.001);for(const s of[-1,1])for(const y of[.13,.37,.62])bolt([x,y,s*.3685],[0,0,s],.007,13);}
 for(const x of[-.40,.40])for(const z of[-.345,.345])for(const y of[.035,.72]){box([x,y,z],[.034,.034,.034],13,.004);}
 box([0,.60,.372],[.060,.050,.012],13,.004);box([0,.52,.392],[.040,.036,.014],26,.006);tube([[-.024,.55,.392],[-.024,.592,.392],[0,.612,.392],[.024,.592,.392],[.024,.55,.392]],.0065,13,7);put([0,.52,.407],PI/2,0,0,()=>lathe([[0,.002,11],[.009,.002,11],[.010,0,13]],10));
 for(const x of[-.3,.3])box([x,.012,0],[.045,.014,.33],17,.004);
 for(const s of[-1,1])tube([[s*.405,.50,-.10],[s*.44,.46,-.08],[s*.45,.44,0],[s*.44,.46,.08],[s*.405,.50,.10]],.010,27,6);
 return K.done();}
/* ---------- what lies at the foot of a wall: bags, soaked cardboard, cans, a bottle, gravel ---------- */
function rubbish(){const K=kit(53),{R,skin,box,put,lathe,V,quad,tube}=K;
 for(const[x,z,r,h,t]of[[-.42,-.05,.31,.50,.1],[.12,-.12,.36,.58,-.12],[-.10,.30,.27,.34,.25]]){const a=R(0,6),b=R(0,6);put([x,0,z],t,R(0,3),t*.6,()=>{skin((u,v)=>{const w=v*2*PI,y=u,n=pow(sin(PI*min(1,.10+y*.93)),.62),k=1+.07*sin(w*7+a+y*5)*y+.05*sin(w*13+b)*y*y+.07*sin(w*3+b);return[cos(w)*r*n*k,max(.004,y*h*(1+.05*sin(w*2+a))),sin(w)*r*n*k];},14,34,28,p=>[p[0],p[1]-h*.4,p[2]]);skin((u,v)=>{const w=v*2*PI,q=mix(.030,.085,u*u)*(1+.35*sin(w*5+a));return[cos(w)*q,h*.985+u*.11,sin(w)*q];},4,16,28,p=>[p[0],0,p[2]]);});}
 // boxes gone soft in the rain: walls bent, flaps open
 put([.72,0,.10],0,.35,0,()=>{const f=(a,b,c,d,n,s)=>skin((u,v)=>{const p=[0,1,2].map(i=>mix(mix(a[i],b[i],u),mix(d[i],c[i],u),v)),e=s*sin(PI*u)*sin(PI*v);return add(p,n,e+.006*sin(u*9+v*5));},8,6,29,()=>n);const A=.26,B=.19,H=.30;f([-A,0,B],[A,0,B],[A*.97,H,B*1.03],[-A,H*.86,B],[0,0,1],-.035);f([A,0,B],[A,0,-B],[A,H,-B],[A*.97,H,B*1.03],[1,0,0],.03);f([-A,0,B],[-A,0,-B],[-A,H,-B],[-A,H*.86,B],[-1,0,0],.03);f([-A,0,-B],[A,0,-B],[A,H,-B],[-A,H,-B],[0,0,-1],0);f([-A,H*.86,B],[A*.97,H,B*1.03],[A*.9,H-.07,B+.16],[-A,H-.14,B+.13],[0,.5,.8],.012);f([-A,H,-B],[A,H,-B],[A,H+.13,-B-.08],[-A,H+.10,-B-.09],[0,.4,.8],.015);});
 put([.15,0,.62],0,-.5,0,()=>skin((u,v)=>[mix(-.36,.36,u),.012+.018*pow(sin(u*5+v*3),2)+.05*pow(max(0,v-.8)*5,2),mix(-.24,.24,v)],10,8,29,()=>[0,1,0]));
 for(let i=0;i<5;i++)put([R(-.8,.9),.033,R(.45,.85)],PI/2,R(0,6),0,()=>lathe([[0,-.058,19],[.024,-.058,19],[.032,-.050,30],[.032,.048,30],[.027,.058,19],[.024,.055,19],[0,.055,11]],14));
 put([-.72,.034,.52],0,1.1,PI/2,()=>lathe([[0,-.10,31],[.032,-.10,31],[.034,-.09,31],[.034,.04,31],[.013,.09,31],[.013,.14,31],[.015,.142,31],[.015,.155,31],[0,.155,11]],16));
 gravel(K,-1.1,1.2,-.2,1.0,70);return K.done();}
function gravel(K,x0,x1,z0,z1,n){const{R,V}=K;for(let i=0;i<n;i++){const x=R(x0,x1),z=R(z0,z1),r=R(.006,.021)*(R(0,1)<.1?1.8:1),a=R(0,6),p=[0,1,2,3,4].map(j=>{const w=a+j*1.2566;return[x+cos(w)*r*R(.7,1.2),0,z+sin(w)*r*R(.7,1.2)];}),t=[x+R(-.3,.3)*r,r*R(.5,.95),z+R(-.3,.3)*r];for(let j=0;j<5;j++){const A=p[j],B=p[(j+1)%5],n=nrm(cross(sub(B,A),sub(t,A))),s=n[1]<0?-1:1,m=n.map(k=>k*s);V(A,m,32,-.3);V(B,m,32,-.3);V(t,m,32,.4);}}}
function kerb(){const K=kit(67);gravel(K,-3,3,-.16,.16,170);const{R,put,skin,box}=K;for(let i=0;i<9;i++)put([R(-2.9,2.9),.006,R(-.2,.25)],0,R(0,6),0,()=>skin((u,v)=>[mix(-.05,.05,u)*(1-.3*v),.004+.012*sin(u*4+v*3+i),mix(-.035,.035,v)],3,2,i%3?33:29,()=>[0,1,0]));for(let i=0;i<14;i++)put([R(-2.9,2.9),.005,R(-.2,.2)],0,R(0,6),0,()=>box([0,0,0],[.018,.004,.004],33,.001));return K.done();}
/* ---------- what hangs on a wall: rain pipe with sleeves and a bent shoe, cable run, meter box, air box with its fan, vent. The wall is z = 0 ---------- */
function dress(){const K=kit(71),{R,box,tube,put,lathe,bolt}=K,H=5.0;
 tube([[0,.30,.11],[0,1.5,.105],[-0.01,3.4,.11],[0,H,.11]],.052,13,12);tube([[0,.42,.11],[0,.22,.12],[0,.12,.19],[0,.09,.28]],.052,13,12);for(const y of[.62,2.1,3.6]){put([0,y,.11],0,0,0,()=>lathe([[.052,-.045,13],[.062,-.045,13],[.062,.045,13],[.052,.045,13]],14));box([0,y-.12,.04],[.072,.014,.04],13,.003);for(const s of[-1,1])bolt([s*.085,y-.12,.012],[0,0,1],.008,13);}
 for(let i=0;i<4;i++){const y=2.9+i*.035,p=[];for(let j=0;j<=16;j++){const u=j/16;p.push([mix(-1.3,2.3,u),y-.10*abs(sin(u*PI*3))*(1+i*.4),.035+.012*i]);}tube(p,.008+.003*(i&1),12,5);}for(let i=0;i<4;i++)box([-1.3+i*1.2,2.96,.03],[.012,.09,.03],13,.003);
 box([.50,1.45,.09],[.20,.30,.085],23,.008);box([.50,1.45,.178],[.178,.275,.004],23,.003);box([.65,1.45,.186],[.012,.035,.008],13,.003);for(const s of[-1,1])box([.325,1.45+s*.19,.18],[.012,.028,.010],13,.002);for(const x of[.40,.48,.57])tube([[x,1.75,.08],[x+.01,2.2,.05],[x-.02,2.88,.045]],.014,12,6);tube([[.50,1.15,.08],[.50,.02,.07]],.022,19,8);
 return K.done();}
function air(){const K=kit(73),{box,tube,put,lathe}=K;
 put([0,0,.30],0,0,0,()=>{box([0,0,0],[.42,.29,.20],23,.012);put([-.10,0,.205],PI/2,0,0,()=>lathe([[.235,-.02,23],[.245,.004,23],[.235,.008,23],[.225,-.02,11],[.06,-.03,11],[.055,.0,13],[0,.004,13]],26));for(let i=0;i<6;i++)put([-.10,0,.19],0,.35,i*PI/3,()=>box([.13,0,0],[.085,.035,.003],13,.002));for(let i=-5;i<=5;i++){const h=sqrt(.055-i*i*.0016);tube([[-.10+i*.040,-h,.222],[-.10+i*.040,h,.222]],.0032,13,4,false);}for(let i=0;i<7;i++)box([.29,-.18+i*.06,.203],[.085,.010,.004],11,.002);for(const s of[-1,1]){box([s*.34,-.31,-.06],[.018,.018,.25],13,.003);tube([[s*.34,-.33,.16],[s*.34,-.62,-.28]],.014,13,6);}tube([[.40,.1,-.1],[.50,.0,-.18],[.52,-.5,-.22],[.50,-2.2,-.24]],.016,12,6);});
 return K.done();}
const MAKE={wreck,barrier,lamp,crate,rubbish,kerb,dress,air},api={kit,make:(n,o,lo)=>{LO=lo?1:0;try{return MAKE[n](o);}finally{LO=0;}}};
if(typeof module!=='undefined'){module.exports=api;if(require.main===module)for(const[n,o]of[['wreck'],['barrier',{len:5.4,posts:[-2.5,-.85,.85,2.5]}],['lamp'],['crate'],['rubbish'],['kerb'],['dress'],['air']]){const low=api.make(n,o,1),v=api.make(n,o),a=[9,9,9],b=[-9,-9,-9];let wear=[9,0];for(let i=0;i<v.length;i+=7){for(let k=0;k<7;k++)if(!Number.isFinite(v[i+k]))throw Error(n+': a corner without a place, '+i/7);for(let k=0;k<3;k++){a[k]=min(a[k],v[i+k]);b[k]=max(b[k],v[i+k]);}const l=hypot(v[i+3],v[i+4],v[i+5]);wear=[min(wear[0],l),max(wear[1],l)];}if(wear[0]<.35||wear[1]>2.05)throw Error(n+': wear out of range '+wear);if(v.length/21>30000)throw Error(n+': too many triangles '+v.length/21);if(!low.every(Number.isFinite)||low.length>v.length)throw Error(n+': coarse twin');console.log(n,'triangles',v.length/21,'coarse',low.length/21,'from',a.map(q=>+q.toFixed(2)),'to',b.map(q=>+q.toFixed(2)));}}
else window.STREETSOLID=api;})();
