// The people of the 3D street (avenue-street.js): solid bodies made by code after the owner's pictures. A body is a list of round and flat forms, melted together once (surface nets) and hung on bones; weapons are hard parts.
//   STREETCAST.build(kind) -> {v: Float32Array (16 a point: pos nrm | rgb rough | metal glow bone bone2 | weight fold), n, rig}
//   STREETCAST.pose(kind, m, q, dt) -> Float32Array of 18 bones x 3 rows. m = memory of one figure, q = what it does now. Feet: while a foot carries, it stays where it is (step length comes from the way really gone).
// x = forward, y = up, z = its right hand. Metres.
const STREETCAST_SRC=function(window){
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},abs=Math.abs,PI=Math.PI;
// ---------- bones
const N=18,HIP=0,CH=1,HD=2,UR=3,FR=4,HR=5,UL=6,FL=7,HL=8,TR=9,SR=10,OR=11,TL=12,SL=13,OL=14,TAIL=15,OFF=16;
function rigOf(o){const w=o.sw||.19,a=[0,-.766,.643],hw=o.hw||.10,U=o.ua||.28,V=o.fa||.26,S=[0,1.42,w],E=add(S,a,U),W=add(E,a,V),m=v=>[v[0],v[1],-v[2]],K=[.012,.50,hw+.02],A=[0,.09,hw+.025],J=[0,.93,hw];
 return{S,E,W,K,A,J,U,V,a,T:len(sub(J,K)),C:len(sub(K,A)),waist:[0,1.06,0],neck:[0,1.52,0],org:[[0,.95,0],[0,1.06,0],[0,1.52,0],S,E,W,m(S),m(E),m(W),J,K,A,m(J),m(K),m(A),[-.1,1.02,0],m(W)]};}
// ---------- forms: [distance function, bone, material, melt width, cut?]
const cap=(a,b,r,q=r)=>{const d=sub(b,a),l=dot(d,d)||1e-9;return p=>{const v=sub(p,a),h=clamp(dot(v,d)/l,0,1);return Math.hypot(v[0]-d[0]*h,v[1]-d[1]*h,v[2]-d[2]*h)-(r+(q-r)*h);};};
const ell=(c,r)=>{const m=Math.min(...r);return p=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z);const g=Math.hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-m:k*(k-1)/g;};};
const box=(c,h,r=.02,tilt=0,yw=0)=>{const C=Math.cos(tilt),S=Math.sin(tilt),D=Math.cos(yw),G=Math.sin(yw);return p=>{let x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],t=x*D-z*G;z=x*G+z*D;x=t;t=x*C+y*S;y=-x*S+y*C;x=t;const a=abs(x)-h[0]+r,b=abs(y)-h[1]+r,e=abs(z)-h[2]+r;return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(e,0))+Math.min(Math.max(a,b,e),0)-r;};};
const bent=(c,h,r,dir,pole)=>{const X=nrm(dir),Z=nrm(cross(X,pole)),Y=cross(Z,X),f=box([0,0,0],h,r);return p=>{const v=sub(p,c);return f([dot(v,X),dot(v,Y),dot(v,Z)]);};};   // a box lying along a limb
function melt(F,p){let d=9;for(const f of F){const e=f[0](p),k=f[3];if(f[4]){const h=clamp(.5-.5*(d+e)/k,0,1);d=mix(d,-e,h)+k*h*(1-h);}else{const h=clamp(.5+.5*(d-e)/k,0,1);d=mix(d,e,h)-k*h*(1-h);}}return d;}
// surface nets: one point in every cell the skin passes through
function skin(F,PAL,cell,lo,hi,out,near){
 const nx=Math.ceil((hi[0]-lo[0])/cell)+1,ny=Math.ceil((hi[1]-lo[1])/cell)+1,nz=Math.ceil((hi[2]-lo[2])/cell)+1,D=new Float32Array(nx*ny*nz).fill(1),id=(i,j,k)=>(k*ny+j)*nx+i,at=(i,j,k)=>[lo[0]+i*cell,lo[1]+j*cell,lo[2]+k*cell],Q=4,SUB=[],bx=Math.ceil(nx/Q),by=Math.ceil(ny/Q),blk=(i,j,k)=>(Math.floor(k/Q)*by+Math.floor(j/Q))*bx+Math.floor(i/Q);
 for(let K=0;K<nz;K+=Q)for(let J=0;J<ny;J+=Q)for(let I=0;I<nx;I+=Q){const o=at(I+1.5,J+1.5,K+1.5),R=cell*Q*1.05+.02,ds=F.map(f=>f[0](o));let lo_=9;F.forEach((f,i)=>{if(!f[4]&&ds[i]<lo_)lo_=ds[i];});const G=F.filter((f,i)=>f[4]?ds[i]<R+.06:ds[i]<Math.max(lo_,0)+2*R+.05),c=lo_>R*2?lo_:melt(G,o);SUB[blk(I,J,K)]=G;if(abs(c)>R){if(c<0)for(let k=K;k<Math.min(nz,K+Q);k++)for(let j=J;j<Math.min(ny,J+Q);j++)for(let i=I;i<Math.min(nx,I+Q);i++)D[id(i,j,k)]=-1;continue;}
  for(let k=K;k<Math.min(nz,K+Q);k++)for(let j=J;j<Math.min(ny,J+Q);j++)for(let i=I;i<Math.min(nx,I+Q);i++)D[id(i,j,k)]=melt(G,at(i,j,k));}
 const V=new Int32Array(nx*ny*nz).fill(-1),pts=[],C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=C.map(c=>D[id(i+c[0],j+c[1],k+c[2])]);let s=0;for(const x of v)if(x<0)s++;if(!s||s===8)continue;let q=[0,0,0],n=0;for(const[a,b]of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);for(let x=0;x<3;x++)q[x]+=C[a][x]+(C[b][x]-C[a][x])*t;n++;}V[id(i,j,k)]=pts.length;pts.push([lo[0]+(i+q[0]/n)*cell,lo[1]+(j+q[1]/n)*cell,lo[2]+(k+q[2]/n)*cell]);}
 const e=.006,vs=pts.map(p=>{const F=SUB[blk(Math.floor((p[0]-lo[0])/cell),Math.floor((p[1]-lo[1])/cell),Math.floor((p[2]-lo[2])/cell))],g=nrm([0,1,2].map(a=>{const u=p.slice(),w=p.slice();u[a]+=e;w[a]-=e;return melt(F,u)-melt(F,w);}));p=add(p,g,-melt(F,p)*.9);   // back onto the true skin
  const bd=new Map();let m=0,md=9;for(const f of F){if(f[4])continue;const d=f[0](p);if(d<md-.0005){md=d;m=f[2];}if(!bd.has(f[1])||bd.get(f[1])>d)bd.set(f[1],d);}
  const o=[...bd].sort((a,b)=>a[1]-b[1]),A=o[0],B=o[1]&&near(A[0],o[1][0])?o[1]:null,w=B?.5+.5*clamp((B[1]-A[1])/.055,0,1):1;return{p,g,m:PAL[m],a:A[0],b:B?B[0]:A[0],w};});
 const put=v=>out.push(...v.p,...v.g,...v.m.slice(0,3),v.m[3],v.m[4]||0,v.m[5]||0,v.a,v.b,v.w,0),quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;const t=f?[a,b,c,a,c,d]:[a,c,b,a,d,c];for(const i of t)put(vs[i]);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=D[id(i,j,k)]<0;if(a!==(D[id(i+1,j,k)]<0))quad(V[id(i,j-1,k-1)],V[id(i,j,k-1)],V[id(i,j,k)],V[id(i,j-1,k)],a);if(a!==(D[id(i,j+1,k)]<0))quad(V[id(i-1,j,k-1)],V[id(i-1,j,k)],V[id(i,j,k)],V[id(i,j,k-1)],a);if(a!==(D[id(i,j,k+1)]<0))quad(V[id(i-1,j-1,k)],V[id(i,j-1,k)],V[id(i,j,k)],V[id(i-1,j,k)],a);}}
// ---------- hard parts with broken edges: o = place, X Y = directions
function hard(out){const v=(p,n,m,b)=>out.push(...p,...n,...m.slice(0,3),m[3],m[4]||0,m[5]||0,b,b,1,1);const H={
 poly(ps,m,b,n){n=n||nrm(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])));for(let i=1;i<ps.length-1;i++)for(const p of[ps[0],ps[i],ps[i+1]])v(p,n,m,b);},
 box(o,X,Y,h,m,b,c){X=nrm(X);const Z=nrm(cross(X,Y));Y=cross(Z,X);c=Math.min(c===undefined?.012:c,h[0]*.45,h[1]*.45,h[2]*.45);const P=(x,y,z)=>[0,1,2].map(i=>o[i]+X[i]*x+Y[i]*y+Z[i]*z),A=[X,Y,Z];
  for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;for(const s of[-1,1]){const f=(i,j)=>{const q=[0,0,0];q[a]=s*h[a];q[u]=i*(h[u]-c);q[w]=j*(h[w]-c);return P(...q);},l=[f(-1,-1),f(1,-1),f(1,1),f(-1,1)];H.poly(s>0?l:l.reverse(),m,b,A[a].map(k=>k*s));
    for(const t of[-1,1]){const e=(k,i)=>{const q=[0,0,0];q[a]=s*(k?h[a]-c:h[a]);q[u]=t*(k?h[u]:h[u]-c);q[w]=i*(h[w]-c);return P(...q);},l=[e(0,-1),e(1,-1),e(1,1),e(0,1)];H.poly(s*t>0?l:l.reverse(),m,b,nrm(add(A[a].map(k=>k*s),A[u],t)));}}}
  for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const l=[P(i*h[0],j*(h[1]-c),k*(h[2]-c)),P(i*(h[0]-c),j*h[1],k*(h[2]-c)),P(i*(h[0]-c),j*(h[1]-c),k*h[2])];H.poly(i*j*k>0?l:l.reverse(),m,b,nrm(add(add(X.map(q=>q*i),Y,j),Z,k)));}},
 turn(o,X,prof,m,b,n=16){X=nrm(X);const Y=nrm(cross(X,abs(X[1])>.8?[1,0,0]:[0,1,0])),Z=cross(X,Y),R=(q,i)=>{const a=i/n*2*PI,c=Math.cos(a),s=Math.sin(a);return[[0,1,2].map(k=>o[k]+X[k]*q[0]+(Y[k]*c+Z[k]*s)*q[1]),(nx,nr)=>nrm([0,1,2].map(k=>X[k]*nx+(Y[k]*c+Z[k]*s)*nr))];};   // [along, radius, material?]
  for(let j=0;j<prof.length-1;j++){const A=prof[j],B=prof[j+1],dx=B[0]-A[0],dr=B[1]-A[1],l=Math.hypot(dx,dr);if(l<1e-6)continue;const q=A[2]||m;for(let i=0;i<n;i++){const[a,f]=R(A,i),[c,g]=R(A,i+1),[d]=R(B,i),[e]=R(B,i+1),n0=f(-dr/l,dx/l),n1=g(-dr/l,dx/l);v(a,n0,q,b);v(d,n0,q,b);v(e,n1,q,b);v(a,n0,q,b);v(e,n1,q,b);v(c,n1,q,b);}}},
 plate(ps,o,X,Y,t,m,b){X=nrm(X);const Z=nrm(cross(X,Y));Y=cross(Z,X);const f=(q,z)=>[0,1,2].map(i=>o[i]+X[i]*q[0]+Y[i]*q[1]+Z[i]*z);H.poly(ps.map(q=>f(q,t)),m,b,Z);H.poly(ps.map(q=>f(q,-t)).reverse(),m,b,Z.map(k=>-k));for(let i=0;i<ps.length;i++){const a=ps[i],c=ps[(i+1)%ps.length];H.poly([f(a,-t),f(c,-t),f(c,t),f(a,t)],m,b);}}};return H;}
// ---------- the cast. Paint: [r g b rough metal glow]; glow 1 = my light strip, 2 = enemy lamp (red, flares before a blow), 3 = weapon that heats up before a blow, 4 = pale panel
const SK=[.56,.36,.25,.55],RUB=[.035,.035,.04,.8],STEEL=[.42,.44,.47,.32,1],DARKM=[.13,.14,.16,.38,1],LAMP=[1,.10,.05,.4,0,2],HOTM=[.55,.57,.60,.22,1,3];
const mir=v=>[v[0],v[1],-v[2]];
function human(o,bare){if(bare)return{rig:rigOf(o),o};const R=rigOf(o),F=[],g=o.g||1,P=[o.coat,o.pants,o.boot,o.glove,o.pad,o.skin||SK,o.hair,o.pack,RUB,LAMP,[1,.78,.42,.4,0,1],DARKM,o.coat2||o.coat,STEEL,o.vest||o.coat],f=(d,b,m,k=.018,c)=>F.push([d,b,m,k,c]);
 const COAT=0,PANT=1,BOOT=2,GLOV=3,PAD=4,SKIN=5,HAIR=6,PACK=7,RB=8,LMP=9,STR=10,DM=11,C2=12,ST=13,VEST=14,G=o.arm||g;
 f(ell([0,.95,0],[.125*g,.105,.15*g]),HIP,PANT,.03);
 for(const s of[1,-1]){const q=s>0?(v=>v):mir,T=s>0?TR:TL,S=s>0?SR:SL,O=s>0?OR:OL,J=q(R.J),K=q(R.K),A=q(R.A),L=o.leg||g;
  f(cap(J,K,.090*L,.064*L),T,PANT,.04);f(cap(K,add(A,[0,.14,0]),.062*L,.054*L),S,PANT,.025);f(ell(add(mix3(K,A,.32),[-.028,0,0]),[.055*L,.10,.052*L]),S,PANT,.03);
  f(ell(add(K,[-.01,-.09,0]),[.074*L,.022,.070*L]),S,PANT,.02);f(ell(add(A,[0,.19,0]),[.072*L,.026,.070*L]),S,PANT,.02);   // cloth gathers under the knee and over the boot
  f(cap(add(A,[0,.17,0]),A,.062*L,.056*L),S,BOOT,.012);f(box(add(A,[.055,-.035,0]),[.135*L,.042,.050*L],.036),O,BOOT,.03);f(box(add(A,[.055,-.075,0]),[.145*L,.016,.056*L],.012),O,RB,.004);
  f(box(add(K,[.058*L,.005,0]),[.026*L,.068,.050*L],.02),S,PAD,.006);f(box(add(mix3(J,K,.62),[0,0,s*.085*L]),[.058,.075,.028],.016),T,PANT,.012);
  const a=q(R.a),So=q(R.S),E=q(R.E),W=q(R.W),U=s>0?UR:UL,V=s>0?FR:FL,H=s>0?HR:HL,B=o.big&&(s>0||o.big>1)?1.75:1,CO=o.big&&B>1?ST:COAT;
  if(B>1){f(ell(So,[.15,.15,.15]),U,ST,.01);f(cap(add(So,a,.05),E,.075,.07),U,DM,.01);f(ell(E,[.095,.095,.095]),V,DM,.01);f(bent(add(E,a,.15),[.15,.10,.095],.04,a,[1,0,0]),V,ST,.01);f(bent(add(add(E,a,.13),[.098,0,0]),[.085,.022,.045],.012,a,[1,0,0]),V,LMP,.003);f(bent(add(W,a,.09),[.085,.085,.08],.04,a,[1,0,0]),H,DM,.01);for(const z of[-.05,0,.05])f(ell(add(add(W,a,.165),[z,0,0]),[.03,.035,.035]),H,ST,.008);}
  else{f(cap(So,E,.082*G,.064*G),U,CO,.035);f(ell(add(So,a,.17),[.074*G,.03,.074*G]),U,CO,.02);f(cap(E,add(W,a,-.03),.066*G,.054*G),V,CO,.02);f(ell(add(E,a,.09),[.071*G,.026,.071*G]),V,CO,.02);f(cap(add(W,a,-.035),add(W,a,-.005),.056*G,.054*G),V,C2,.006);
   f(bent(add(W,a,.055),[.052*G,.046*G,.036*G],.024,a,[1,0,0]),H,GLOV,.012);f(ell(add(add(W,a,.09),[.032,0,0]),[.03,.03,.036]),H,GLOV,.015);}
  if(o.plates){f(ell(add(So,[0,.02,s*.03]),[.125*G,.10*G,.115*G]),U,PAD,.006);f(bent(add(add(E,a,.13),a.map((k,i)=>i===2?-k*0+s*.02:0)),[.11,.074*G,.072*G],.03,a,[1,0,0]),V,PAD,.008);f(box(add(mix3(J,K,.5),[.05,0,s*.015]),[.055*L,.13,.074*L],.03),T,PAD,.01);f(box(add(mix3(K,A,.45),[.03,0,0]),[.052*L,.13,.062*L],.028),S,PAD,.01);}
  if(o.strip){for(let i=0;i<7;i++){const t=i/7;f(cap(add(mix3(So,E,t),[-.02,.070*G-.012*t,s*.045]),add(mix3(So,E,t+.13),[-.02,.070*G-.012*(t+.13),s*.045]),.0085),U,STR,.002);}}
  if(o.straps)f(cap([.10,1.45,s*.10],[.135*g,1.18,s*.115],.021,.019),CH,PACK,.006);}
 f(ell([0,1.29,0],[.142*g,.20,.19*g]),CH,o.vest?VEST:COAT,.05);f(cap([0,1.415,-R.S[2]*.72],[0,1.415,R.S[2]*.72],.083*g),CH,o.vest?VEST:COAT,.05);f(ell([0,1.10,0],[.128*g,.12,.162*g]),CH,o.vest?VEST:COAT,.05);
 f(ell([0,1.015,0],[.140*g,.036,.172*g]),HIP,C2,.012);f(cap([-.01,.985,-.13*g],[-.01,.985,.13*g],.055),HIP,PANT,.03);
 if(!o.collar)f(cap([0,1.46,0],[.01,1.56,0],.062),CH,o.hood?COAT:SKIN,.02);
 if(o.collar){const w=.128*g,C=[-.035,1.555,0];f(ell(C,[w*.98,.135,w]),CH,C2,.03);f(ell([-.03,1.66,0],[w*.80,.20,w*.82]),CH,C2,.012,1);f(box([.16,1.70,0],[.13,.16,.10],.05,.35),CH,C2,.02,1);f(cap([0,1.46,0],[.01,1.60,0],.07),CH,RB,.004);}   // a stiff collar round neck and nape, open in front
 const h=o.hs||1,y=1.655,HH=(c,r)=>ell([c[0]*h,y+(c[1]-y)*h,c[2]*h],r.map(k=>k*h));
 f(HH([.018,1.665,0],[.086,.112,.076]),HD,o.mask?PAD:SKIN,.012);if(!o.helmet){f(HH([.045,1.60,0],[.056,.050,.050]),HD,o.scarf?COAT:SKIN,.02);f(HH([.104,1.645,0],[.018,.020,.013]),HD,o.scarf?COAT:SKIN,.012);for(const s of[1,-1]){f(HH([.089,1.668,s*.030],[.014,.0085,.014]),HD,RB,.002);f(HH([.012,1.655,s*.078],[.02,.028,.010]),HD,SKIN,.006);}}
 if(o.scarf){f(HH([.045,1.605,0],[.070,.058,.066]),HD,COAT,.01);f(HH([-.10,1.60,.02],[.05,.028,.022]),HD,COAT,.02);}
 if(o.hood){f(HH([-.018,1.678,0],[.128,.140,.116]),HD,COAT,.02);f(HH([-.10,1.60,0],[.075,.10,.085]),HD,COAT,.05);f(HH([.125,1.648,0],[.088,.108,.076]),HD,COAT,.016,1);f(ell([-.055,1.50,0],[.115,.062,.135]),CH,COAT,.04);f(HH([.022,1.660,0],[.079,.104,.069]),HD,SKIN,.004);f(HH([.045,1.60,0],[.052,.046,.046]),HD,SKIN,.012);f(HH([.100,1.645,0],[.018,.020,.013]),HD,SKIN,.010);for(const s of[1,-1])f(HH([.090,1.668,s*.029],[.013,.0085,.013]),HD,RB,.002);for(let i=0;i<5;i++)f(HH([.078+.006*(i%2),1.722-.010*(i%3),-.045+i*.022],[.028,.032,.018]),HD,HAIR,.008);}
 if(o.spiky)for(let i=0;i<26;i++){const a=i*2.399,r=.30+.62*Math.sqrt(i/26),d=nrm([Math.cos(a)*r-.10,1-r*r*.55,Math.sin(a)*r]);f(cap([(.015+d[0]*.07)*h,y+(.045+d[1]*.062)*h,d[2]*.066*h],[(.03+d[0]*.128)*h,y+(.050+d[1]*(.112+.02*(i%3)))*h,d[2]*.108*h],.030*h,.006*h),HD,HAIR,.012);}
 if(o.band){f(HH([.018,1.705,0],[.0925,.018,.083]),HD,C2,.003);f(HH([.092,1.705,0],[.022,.016,.052]),HD,LMP,.002);}
 if(o.goggles){f(HH([.018,1.725,0],[.096,.017,.086]),HD,RB,.003);f(HH([.088,1.722,.030],[.030,.024,.027]),HD,LMP,.002);f(HH([.088,1.722,-.030],[.030,.024,.027]),HD,LMP,.002);}
 if(o.helmet){const B=(c,q,r,t=0)=>box([c[0]*h,y+c[1]*h,c[2]*h],q.map(k=>k*h),r*h,t);f(HH([-.008,1.695,0],[.128,.118,.106]),HD,PAD,.01);f(B([-.03,-.03,0],[.10,.075,.100],.05),HD,PAD,.03);f(B([.052,-.078,0],[.068,.045,.072],.028,.22),HD,PAD,.018);f(B([.096,.020,0],[.040,.046,.090],.024),HD,RB,.004);f(B([.112,.028,0],[.030,.013,.086],.006),HD,LMP,.002);f(B([.080,.074,0],[.052,.018,.092],.012,-.25),HD,PAD,.006);f(B([-.02,.142,0],[.085,.014,.020],.008,.04),HD,DM,.004);
  for(const s of[1,-1]){f(B([-.005,-.01,s*.106],[.046,.052,.020],.018),HD,DM,.004);f(B([.118,-.082,s*.030],[.020,.020,.020],.012),HD,DM,.004);}}
 if(o.eye1){f(HH([.080,1.678,.0],[.026,.015,.066]),HD,LMP,.003);f(HH([-.02,1.67,.082],[.05,.03,.012]),HD,ST,.004);}
 if(o.jacket){f(ell([0,1.05,0],[.158*g,.06,.19*g]),CH,COAT,.03);f(box([.120,1.27,0],[.040,.17,.045],.025),CH,DM,.008);for(const s of[1,-1]){f(cap([.075,1.50,s*.075],[-.07,1.53,s*.085],.040),CH,COAT,.02);f(box([.0,1.44,s*.215],[.055,.030,.055],.02),CH,DM,.008);}}
 if(o.belt){f(ell([0,1.03,0],[.150*g,.030,.182*g]),HIP,RB,.004);for(const z of[-.12,-.04,.05,.13])f(box([.142*g-abs(z)*.18,1.02,z*g],[.03,.045,.032],.012),HIP,PACK,.004);}
 if(o.chestrig){f(box([.125*g,1.32,0],[.05,.13,.15*g],.035),CH,PAD,.012);for(const z of[-.085,0,.085])f(box([.175*g,1.24,z*g],[.026,.055,.034],.012),CH,PACK,.004);}
 if(o.packn){const k=o.packn;f(box([-.205*g,1.27,0],[.082*k,.195*k,.142*k],.04),CH,PACK,.012);f(box([-.205*g-.085*k,1.20,0],[.034,.085*k,.105*k],.024),CH,PACK,.008);f(box([-.205*g-.06*k,1.42,0],[.05,.045*k,.12*k],.03),CH,PACK,.01);if(o.roll)f(cap([-.20*g,1.505,-.13],[-.20*g,1.505,.13],.048),CH,C2,.006);if(o.strip){f(box([-.205*g-.085*k,1.335,0],[.034,.011,.10*k],.006),CH,STR,.002);}}
 if(o.skirt)for(let i=0;i<9;i++){const a=PI*.42+i/8*PI*1.16;f(cap([Math.cos(a)*.12,1.0,Math.sin(a)*.15],[Math.cos(a)*.17-.02,.70,Math.sin(a)*.19],.032,.022),TAIL,C2,.03);}
 f(cap([-.135*g,1.01,.06],[-.155*g,.80,.075],.017,.011),TAIL,o.pack?PACK:C2,.004);f(cap([-.135*g,1.01,-.04],[-.15*g,.86,-.05],.015,.010),TAIL,PACK,.004);   // loose straps that swing
 const out=[],near=(a,b)=>{const p=PAR[a]===b||PAR[b]===a;return p;};skin(F,P,o.cell||.019,[-.52,-.01,-.92],[.40,1.98,.92],out,near);
 const Hd=hard(out),a=R.a,up=[1,0,0],h0=add(R.W,a,.06);weapon(Hd,o,h0,a,up,R);
 return{v:new Float32Array(out),n:out.length/16,rig:R,o};}
const mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
const PAR=[-1,HIP,CH,CH,UR,FR,CH,UL,FL,HIP,TR,SR,HIP,TL,SL,HIP,HL];
// a weapon lies along the hand: a = where the fist points, u = back of the hand
function weapon(H,o,p,a,u,R){const at=(x,y,z=0)=>{const Z=cross(a,u);return[0,1,2].map(i=>p[i]+a[i]*x-u[i]*y*-1+Z[i]*z);},PG=[.16,.165,.18,.34,1];   // y towards the back of the hand = up when aiming
 if(o.gun){const k=o.gun;H.box(at(.10*k,.055*k),a,u,[.135*k,.026*k,.019*k],k>1?DARKM:PG,HR,.006);H.box(at(.09*k,.022*k),a,u,[.10*k,.013*k,.015*k],DARKM,HR,.004);H.box(at(.0,-.02*k),nrm(add(a.map(q=>q*.25),u,-1)),a,[.055*k,.024*k,.017*k],RUB,HR,.006);H.box(at(.245*k,.055*k),a,u,[.018*k,.018*k,.014*k],HOTM,HR,.004);H.box(at(-.01*k,.088*k),a,u,[.012*k,.007*k,.006*k],DARKM,HR,.002);if(k>1)H.box(at(.10*k,.056*k,.021*k),a,u,[.07*k,.007*k,.004*k],LAMP,HR,.001);}
 if(o.knife){H.box(at(-.01,0),a,u,[.06,.018,.014],RUB,HR,.006);H.box(at(.055,0),a,u,[.009,.04,.014],DARKM,HR,.003);H.plate([[.06,-.026],[.30,-.026],[.385,.03],[.30,.034],[.06,.030]],at(0,0),a,u,.0055,HOTM,HR);}
 if(o.sword){H.box(at(.0,0),a,u,[.13,.016,.016],RUB,HR,.006);H.box(at(.135,0),a,u,[.012,.045,.03],DARKM,HR,.004);H.plate([[.14,-.02],[.55,-.012],[.98,.03],[1.06,.075],[.96,.062],[.55,.022],[.14,.016]],at(0,0),a,u,.006,HOTM,HR);}
 if(o.baton){H.turn(at(-.10,0),a,[[0,0],[0,.022],[.18,.022,RUB],[.19,.032],[.21,.032],[.22,.026,HOTM],[.66,.030,HOTM],[.68,.022],[.68,0]],DARKM,HR,12);}
 if(o.shield){const q=mir(p),X=[0,1,0],Y=[0,0,1],c=add(q,[.09,0,0]),PAN=[.42,.66,.84,.12,0,4],EDG=[.10,.15,.24,.34,1];   // stands upright before him; bone OFF keeps it upright
  H.box(add(c,[0,.50,0]),X,Y,[.40,.27,.016],PAN,OFF,.012);H.box(add(c,[0,-.34,0]),X,Y,[.40,.27,.016],PAN,OFF,.012);H.box(add(c,[.012,.08,0]),X,Y,[.13,.31,.034],EDG,OFF,.016);for(const z of[-1,1])H.box(add(c,[.004,.08,z*.285]),X,Y,[.83,.022,.028],EDG,OFF,.01);for(const e of[.91,-.75])H.box(add(c,[.004,e,0]),X,Y,[.022,.30,.028],EDG,OFF,.01);H.box(add(c,[.05,.08,0]),X,Y,[.020,.20,.008],LAMP,OFF,.003);H.box(add(c,[-.05,.08,0]),X,Y,[.10,.03,.05],DARKM,OFF,.01);}}
const T={
 kai:{coat:[.62,.255,.022,.5],coat2:[.23,.09,.02,.65],pants:[.20,.19,.18,.78],boot:[.17,.105,.06,.5],glove:[.07,.06,.055,.6],pad:[.24,.22,.20,.45],hair:[.04,.03,.03,.6],pack:[.115,.10,.095,.62],hood:1,packn:1,roll:1,straps:1,strip:1,gun:1,g:1.02,h:64,cell:.0165},
 rusher:{way:'rusher',coat:[.135,.185,.065,.66],coat2:[.09,.12,.06,.7],pants:[.105,.11,.10,.8],boot:[.075,.075,.07,.6],glove:[.36,.24,.17,.6],pad:[.16,.17,.18,.4,.7],hair:[.33,.27,.15,.7],pack:[.06,.065,.06,.7],spiky:1,band:1,packn:.86,straps:1,knife:1,g:.95},
 gunner:{way:'gunner',coat:[.25,.022,.022,.46],coat2:[.045,.045,.05,.6],pants:[.075,.08,.095,.7],boot:[.12,.10,.09,.5],glove:[.05,.05,.06,.5],pad:[.24,.25,.29,.3,1],hair:[.03,.03,.035,.55],pack:[.07,.06,.07,.6],spiky:1,goggles:1,scarf:1,jacket:1,straps:1,belt:1,gun:1.35,g:1},
 guard:{way:'guard',coat:[.062,.10,.20,.45],coat2:[.045,.07,.14,.5],pants:[.055,.08,.15,.55],boot:[.06,.075,.12,.4,.4],glove:[.05,.06,.10,.5],pad:[.105,.17,.33,.32,.65],hair:RUB,pack:[.05,.07,.12,.5],helmet:1,hs:1.18,plates:1,chestrig:1,belt:1,packn:1.15,baton:1,shield:1,sw:.235,hw:.12,g:1.28,leg:1.2,arm:1.25,cell:.021},
 heavy:{way:'heavy',coat:[.13,.12,.15,.6],coat2:[.10,.085,.13,.55],vest:[.145,.075,.17,.5],pants:[.095,.095,.105,.75],boot:[.05,.05,.055,.5],glove:[.045,.04,.05,.6],pad:[.17,.17,.20,.35,.8],hair:RUB,pack:[.07,.055,.08,.6],eye1:1,collar:1,belt:1,chestrig:1,big:1,packn:.9,hs:.80,sw:.285,hw:.125,g:1.55,leg:1.28,arm:1.35,ua:.31,fa:.31,cell:.021},
 bigheavy:{way:'bigheavy',coat:[.13,.12,.15,.6],coat2:[.16,.05,.045,.5],vest:[.10,.085,.10,.42],pants:[.085,.085,.095,.75],boot:[.05,.05,.055,.5],glove:[.045,.04,.05,.6],pad:[.20,.20,.22,.32,.9],hair:RUB,pack:[.09,.06,.05,.6],helmet:1,plates:1,collar:1,belt:1,chestrig:1,big:2,packn:1.1,skirt:1,hs:.82,sw:.30,hw:.13,g:1.6,leg:1.35,arm:1.4,ua:.32,fa:.32,cell:.022},
 sninja:{way:'sninja',coat:[.085,.09,.092,.6],coat2:[.045,.045,.05,.7],pants:[.065,.068,.07,.75],boot:[.05,.05,.055,.55],glove:[.05,.05,.055,.55],pad:[.17,.175,.19,.34,.8],hair:RUB,pack:[.045,.045,.05,.6],helmet:1,mask:1,chestrig:1,belt:1,skirt:1,sword:1,g:.96}};
// ---------- the dog: 0 hind part, 1 chest, 2 head, 3 jaw, legs 4..15 (thigh, shank, paw: hind right, hind left, front right, front left), 16 tail
function hound(bare){const F=[],P=[[.30,.27,.235,.42,.8],[.10,.10,.105,.4,1],RUB,LAMP,[.36,.13,.07,.75,.2],[.75,.74,.70,.3]],f=(d,b,m,k=.012,c)=>F.push([d,b,m,k,c]),J=[];
 f(ell([-.30,.70,0],[.20,.15,.135]),0,0,.02);f(ell([-.05,.70,0],[.17,.105,.10]),0,1,.03);f(ell([.25,.73,0],[.23,.19,.155]),1,0,.02);f(box([.18,.90,0],[.12,.045,.085],.03),1,0,.01);f(box([-.28,.86,0],[.09,.035,.075],.025),0,4,.01);
 for(const z of[-.05,0,.05])f(cap([.40,.80,z],[.60,.93,z*.7],.040,.034),2,1,.012);f(ell([.69,.965,0],[.125,.092,.085]),2,0,.012);f(box([.83,.925,0],[.095,.040,.048],.022),2,0,.012);f(box([.735,1.000,0],[.075,.014,.082],.008),2,3,.003);for(const s of[1,-1]){f(cap([.62,1.03,s*.055],[.585,1.145,s*.075],.030,.006),2,0,.008);for(const x of[.80,.85,.90])f(cap([x,.900,s*.030],[x,.872,s*.030],.009,.004),2,5,.002);}
 f(box([.79,.865,0],[.10,.018,.040],.012,-.12),3,1,.006);
 [[-.36,.66,.135,-.42,.36,-.30,.07],[-.36,.66,-.135,-.42,.36,-.30,.07],[.30,.66,.15,.24,.36,.30,.07],[.30,.66,-.15,.24,.36,.30,.07]].forEach(([x,y,z,kx,ky,ax,ay],i)=>{const b=4+i*3;J.push({J:[x,y,z],K:[kx,ky,z*1.05],A:[ax,ay,z*1.05]});f(ell([x,y,z],[.12,.13,.065]),b,0,.01);f(cap([x,y-.05,z],[kx,ky,z*1.05],.080,.054),b,0,.012);f(ell([x+.01,y+.02,z+Math.sign(z)*.055],[.045,.045,.02]),b,1,.004);f(ell([kx,ky,z*1.05],[.048,.048,.045]),b+1,1,.006);f(cap([kx,ky,z*1.05],[ax,ay+.02,z*1.05],.046,.034),b+1,0,.012);f(cap([kx-.05,ky+.02,z*1.05],[ax-.03,ay+.12,z*1.05],.016),b+1,1,.006);f(cap([ax,ay+.03,z*1.05],[ax+.02,.045,z*1.05],.036,.034),b+2,1,.01);f(box([ax+.05,.034,z*1.05],[.085,.032,.056],.024),b+2,1,.02);});
 f(cap([-.48,.74,0],[-.72,.88,0],.026,.012),16,1,.01);if(bare)return{dog:J,o:{}};const out=[],near=(a,b)=>a<4&&b<4||(a>3&&b>3&&Math.floor((a-4)/3)===Math.floor((b-4)/3));skin(F,P,.017,[-.80,-.02,-.30],[1.0,1.20,.30],out,near);return{v:new Float32Array(out),n:out.length/16,dog:J,o:{}};}
// ---------- turning and bones
const mul=(a,b)=>{const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o;},ap=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];   // columns
const rY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c];},rZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,-s,c,0,0,0,1];},rX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,s,0,-s,c];};
const base=(d,p)=>{const X=nrm(d);let Z=cross(X,p);if(len(Z)<1e-4)Z=cross(X,[0,0,1]);Z=nrm(Z);const Y=cross(Z,X);return[...X,...Y,...Z];},inv=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
function put(O,b,R,from,to){const t=sub(to,ap(R,from));for(let r=0;r<3;r++){O[b*12+r*4]=R[r];O[b*12+r*4+1]=R[3+r];O[b*12+r*4+2]=R[6+r];O[b*12+r*4+3]=t[r];}}
function two(A,T,a,b,pole){let d=sub(T,A),l=len(d);const m=(a+b)*.997;if(l>m){d=d.map(k=>k*m/l);l=m;}l=Math.max(l,abs(a-b)+.02);const X=nrm(d),c=clamp((a*a+l*l-b*b)/(2*a*l),-1,1),s=Math.sqrt(1-c*c),Z=nrm(cross(X,pole)),Y=cross(Z,X);const K=[0,1,2].map(i=>A[i]+(X[i]*c+Y[i]*s)*a),E=[0,1,2].map(i=>A[i]+X[i]*l);return[K,E];}
// ---------- poses. Hands: from the base of the neck, x to the front. w = where the weapon points (0 = forward, PI/2 = up)
const TC=-.42,D0={hx:0,hy:-.012,hp:.02,yaw:TC,sp:.05,sy:0,sr:0,np:.04,ny:.12,rx:.10,ry:-.50,rz:.27,lx:.10,ly:-.50,lz:-.27,w:-1.15,wz:0,fr:-.10,fl:.13,fz:.0,sh:0,pr:0},KEYS=Object.keys(D0);
const A_=(o,...k)=>Object.assign({},D0,o,...k);
const PO={stand:A_({}),run:A_({hy:-.05,hp:.16,sp:.20,np:-.16}),aim:A_({hy:-.045,hp:.05,sp:.08,sy:.12,np:.02,rx:.585,ry:-.035,rz:.045,lx:.50,ly:-.085,lz:.005,w:0,fr:-.20,fl:.24}),
 rise:A_({hy:.02,hp:.12,sp:.18,np:-.18,rx:.30,ry:-.10,rz:.30,lx:.22,ly:.02,lz:-.34,w:.1}),fall:A_({hy:0,hp:.05,sp:.10,np:.15,rx:.18,ry:.06,rz:.46,lx:.10,ly:.10,lz:-.46,w:.4}),
 dash:A_({hy:-.20,hp:.72,sp:.34,np:-.62,yaw:TC*.6,rx:-.34,ry:-.34,rz:.24,lx:-.38,ly:-.30,lz:-.26,w:-2.6}),guard:A_({hy:-.13,hp:.08,sp:.24,np:.05,yaw:TC*.7,rx:.30,ry:-.02,rz:.11,lx:.37,ly:-.05,lz:-.08,w:1.35,fr:-.27,fl:.25}),
 punchR:A_({hy:-.10,hp:.26,hx:.10,sp:.22,sy:.55,np:-.18,rx:.63,ry:-.05,rz:.03,lx:.16,ly:-.10,lz:-.16,w:0,fr:-.36,fl:.32}),punchL:A_({hy:-.10,hp:.26,hx:.10,sp:.22,sy:-.45,np:-.18,rx:.16,ry:-.12,rz:.16,lx:.63,ly:-.05,lz:-.02,w:.9,fr:-.36,fl:.32}),
 throw0:A_({hy:-.08,hp:-.10,sp:-.16,sy:-.55,rx:-.36,ry:.22,rz:.28,lx:.42,ly:.02,lz:-.16,w:1.6,fr:-.30,fl:.28}),throw1:A_({hy:-.05,hp:.24,sp:.34,sy:.45,np:-.15,rx:.50,ry:.06,rz:.10,lx:-.10,ly:-.30,lz:-.30,w:-.2,fr:-.32,fl:.34}),
 hurt:A_({hy:-.10,hp:-.26,hx:-.05,sp:-.30,np:.45,sr:.18,rx:.26,ry:-.14,rz:.42,lx:.30,ly:-.02,lz:-.40,w:.9,fr:-.30,fl:.20}),low:A_({hy:-.34,hp:.40,sp:.40,np:-.45,rx:.26,ry:-.46,rz:.24,lx:.34,ly:-.52,lz:-.22,w:-.6,fr:-.28,fl:.24}),limp:A_({hp:-.08,sp:-.10,np:.30,rx:.02,ry:.16,rz:.52,lx:-.04,ly:-.08,lz:-.56,w:1.2,fr:-.05,fl:.10,yaw:TC*.4}),
 win:A_({hy:0,sp:-.04,np:-.12,yaw:TC*1.6,rx:.16,ry:.52,rz:.14,lx:.05,ly:-.44,lz:-.28,w:1.6}),
 k_idle:A_({hy:-.17,hp:.26,sp:.34,np:-.42,sy:.15,rx:.34,ry:-.24,rz:.20,lx:.26,ly:-.16,lz:-.26,w:.25,fr:-.30,fl:.24}),k_run:A_({hy:-.13,hp:.34,sp:.30,np:-.46,rx:.10,ry:-.30,rz:.30,lx:.20,ly:-.28,lz:-.26,w:.1}),k_wind:A_({hy:-.34,hp:.48,sp:.32,np:-.62,sy:-.60,rx:-.34,ry:-.10,rz:.30,lx:.44,ly:-.14,lz:-.20,w:.30,fr:-.40,fl:.32}),k_hit:A_({hy:-.24,hp:.62,sp:.22,np:-.62,sy:.55,hx:.10,rx:.63,ry:-.02,rz:.02,lx:-.28,ly:-.22,lz:-.30,w:0,fr:-.55,fl:.42}),
 g_idle:A_({hy:-.02,sp:.02,sy:.1,rx:.20,ry:-.44,rz:.26,lx:.08,ly:-.46,lz:-.28,w:-.8,fr:-.13,fl:.17}),g_aim:A_({hy:-.05,hp:.02,sp:.04,sy:.35,np:.04,rx:.62,ry:.02,rz:.06,lx:.46,ly:-.10,lz:-.02,w:.0,fr:-.24,fl:.24}),
 s_idle:A_({hy:-.08,hp:.08,sp:.10,np:-.06,yaw:TC*.8,rx:.02,ry:-.40,rz:.42,lx:.44,ly:-.36,lz:-.14,w:.35,fr:-.20,fl:.22}),s_wind:A_({hy:-.04,hp:-.06,sp:-.10,sy:-.60,yaw:TC*.7,rx:-.22,ry:.34,rz:.34,lx:.42,ly:-.32,lz:-.14,w:2.0,fr:-.30,fl:.26}),s_hit:A_({hy:-.14,hp:.24,sp:.28,sy:.55,hx:.10,yaw:TC*.7,rx:.60,ry:-.10,rz:.14,lx:.34,ly:-.34,lz:-.22,w:-.45,fr:-.42,fl:.36}),s_open:A_({hy:-.10,hp:-.20,sp:-.12,np:.32,sr:.16,rx:.10,ry:-.30,rz:.50,lx:-.10,ly:-.40,lz:-.52,w:-.7,sh:1.1,fr:-.28,fl:.26}),
 h_idle:A_({hy:-.05,hp:.08,sp:.16,np:-.12,rx:.14,ry:-.56,rz:.42,lx:.14,ly:-.52,lz:-.42,w:-1.2,fr:-.20,fl:.22}),h_wind:A_({hy:-.18,hp:.10,sp:.20,np:-.20,sy:-.70,rx:-.40,ry:-.02,rz:.40,lx:.44,ly:-.18,lz:-.30,w:.4,fr:-.38,fl:.34}),h_charge:A_({hy:-.16,hp:.44,sp:.34,np:-.60,sy:.25,rx:.44,ry:-.14,rz:.26,lx:-.14,ly:-.34,lz:-.44,w:.5}),h_open:A_({hy:-.30,hp:.44,sp:.46,np:.10,rx:.34,ry:-.62,rz:.24,lx:.30,ly:-.60,lz:-.24,w:-1.3,fr:-.24,fl:.24}),
 b_up:A_({hy:.02,hp:-.12,sp:-.16,np:.10,rx:.02,ry:.52,rz:.34,lx:.02,ly:.52,lz:-.34,w:1.6,fr:-.20,fl:.22}),b_down:A_({hy:-.36,hp:.62,sp:.40,np:-.40,rx:.46,ry:-.52,rz:.18,lx:.46,ly:-.52,lz:-.18,w:-1.3,fr:-.32,fl:.32}),b_swing:A_({hy:-.02,hp:-.10,sp:-.12,sy:-.70,rx:-.28,ry:.42,rz:.44,lx:.42,ly:-.14,lz:-.26,w:2.2,fr:-.34,fl:.30}),b_hit:A_({hy:-.22,hp:.44,sp:.34,sy:.60,hx:.10,rx:.64,ry:-.26,rz:.12,lx:-.10,ly:-.30,lz:-.44,w:-.6,fr:-.46,fl:.40}),b_coil:A_({hy:-.40,hp:.66,sp:.36,np:-.80,rx:-.10,ry:-.44,rz:.46,lx:-.10,ly:-.44,lz:-.46,w:-.9,fr:-.46,fl:.30}),
 n_idle:A_({hy:-.12,hp:.05,sp:.06,sy:.2,rx:.32,ry:-.20,rz:.08,lx:.26,ly:-.28,lz:.02,w:1.25,fr:-.26,fl:.28}),n_wind:A_({hy:-.30,hp:.34,sp:.24,np:-.45,sy:-.70,rx:-.20,ry:.05,rz:.34,lx:.02,ly:-.02,lz:.10,w:2.9,fr:-.44,fl:.36}),n_dash:A_({hy:-.26,hp:.66,sp:.26,np:-.66,sy:.5,rx:.56,ry:-.16,rz:.18,lx:.30,ly:-.20,lz:-.05,w:.12}),n_open:A_({hy:-.40,hp:.30,sp:.46,np:.10,rx:.40,ry:-.52,rz:.16,lx:.24,ly:-.50,lz:-.24,w:-.9,fr:-.38,fl:.22})};
// q: {st name of the pose, sp how fast it goes there (1/s), vx vz metres a second in its own view (x forward), air 0..1, fallen seconds or -1, dir where it falls (+1 forward), rec recoil 0..1, shake, t, foot (jump: how the legs hang), scale}
// m may carry x z fa sc (place and turn in the street): then the feet stand still in the street itself
function pose(M,m,q,dt){return M.dog?dogPose(M,m,q,dt):manPose(M,m,q,dt);}
// ---------- real steps (street-motion-data.js): joint curves of recorded people, mixed by the true speed
const CHN=['hy','hp','hr','cy','cp','cr','ny','np','hh','rz','t','ta','s','sa','f','u','ua','e','ea'],ODD={hy:1,hr:1,cy:1,cr:1,ny:1,rz:1},NC=CHN.length,LEG=.843,THI=.4305,SHA=.4108,KN=[];let CROUCH=null;
const C_=Object.fromEntries(CHN.map((n,i)=>[n,i*11]));
function wave(F,at,B){let y=F[at];for(let i=1;i<11;i++)y+=F[at+i]*B[i];return y;}
function basis(B,p){for(let h=1;h<6;h++){B[h*2-1]=Math.cos(2*PI*h*p);B[h*2]=Math.sin(2*PI*h*p);}return B;}
// a foot from its ankle and back: heel on the ground while the toes are up, ball on the ground while the heel is up
const HEEL=.06,BALL=.13,ANK=.09,footOf=(x,y,t)=>{const c=Math.cos(t),s=Math.sin(t),r=t>0?HEEL:-BALL;return[x-(r*c-ANK*s)+r,y-(r*s+ANK*c)];},ankOf=(t,r=t>0?HEEL:-BALL)=>[r*Math.cos(t)-ANK*Math.sin(t)-r,r*Math.sin(t)+ANK*Math.cos(t)];
function knots(){const MV=window.STREETMOVE;if(!MV)return;const make=n=>{const s=MV.cyc[n],F=new Float32Array(NC*11),B=new Float32Array(11);CHN.forEach((k,i)=>F.set(s.c[k],i*11));let lo=0;for(let i=0;i<24;i++){basis(B,s.on+(s.off-s.on)*(.1+.8*i/23));const t=wave(F,C_.t,B),a=wave(F,C_.s,B);lo+=(wave(F,C_.hh,B)*LEG-THI*Math.cos(t)*Math.cos(wave(F,C_.ta,B))-SHA*Math.cos(a)*Math.cos(wave(F,C_.sa,B))-ankOf(wave(F,C_.f,B))[1])/24;}F[C_.hh]-=lo/LEG;return{F,v:s.v*LEG,D:s.v*s.T*LEG,on:s.on,off:s.off};};for(const n of['walk','brisk','jog','run','sprint'])KN.push(make(n));CROUCH=make('crouch');}
// states in which he only stands or goes: there the recorded body has the word, in all others the pose of the fight has it. [right arm swings, left arm swings]
const LOCO={stand:[1,1],run:[1,1],k_idle:[0,1],k_run:[.85,1],g_idle:[1,1],s_idle:[.35,0],h_idle:[1,1]};
// everyone his own way: lean, sink (m), wide (m), stride and its rhythm, arm swing, shoulder roll, crouch 0..1, head
const WAY={any:{lean:0,low:0,wide:0,st:1,arm:1,roll:1,cr:0,sway:1},rusher:{lean:.20,low:.02,wide:0,st:.93,arm:1.15,roll:1.2,cr:0,sway:1},gunner:{lean:-.02,low:0,wide:.01,st:.94,arm:.55,roll:.6,cr:.72,sway:.8},guard:{lean:.05,low:.02,wide:.05,st:.90,arm:.6,roll:3.2,cr:.12,sway:1.7},heavy:{lean:.07,low:.03,wide:.09,st:1.08,arm:.9,roll:2.4,cr:0,sway:2.3},bigheavy:{lean:.10,low:.05,wide:.12,st:1.12,arm:.9,roll:2.6,cr:.1,sway:2.6},sninja:{lean:.06,low:.02,wide:0,st:1,arm:.5,roll:.6,cr:.5,sway:.6}};
const BR=new Float32Array(11),BL=new Float32Array(11),near1=(a,b)=>{const d=(a-b)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d;},frac=x=>x-Math.floor(x),spring=(m,x,v,to,w,z,dt)=>{for(let i=0,n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;i<n;i++){m[v]+=((to-m[x])*w*w-2*z*w*m[v])*h;m[x]+=m[v]*h;}};
function mixGait(m,v,W){let i=0;while(i<KN.length-2&&v>KN[i+1].v)i++;const A=KN[i],B=KN[i+1],k=clamp((v-A.v)/(B.v-A.v),0,1.25),slow=v<KN[0].v?Math.sqrt(clamp(v/KN[0].v,.12,1)):1,F=m.cf,cr=W.cr*clamp(1.6-v*.35,.25,1);for(let j=0;j<NC*11;j++){let y=A.F[j]+(B.F[j]-A.F[j])*k;if(slow<1&&j%11)y*=slow;F[j]=cr?y+(CROUCH.F[j]-y)*cr:y;}
 m.D=mix(mix(A.D,B.D,k)*slow,CROUCH.D*Math.max(1,v/CROUCH.v*.75),cr)*W.st;m.on=mix(A.on,B.on,Math.min(k,1));m.off=mix(A.off,B.off,Math.min(k,1));}
function manPose(M,me,q,dt){if(!KN.length)knots();const m=me.B||(me.B={});m.x=me.x;m.z=me.z;m.fa=me.fa;m.sc=me.sc;m.seed=me.seed;m.c=me.c;m.O=me.O;   // B: all memory of the movement; the street reads c hand head hip fR fL up v and may push vy
 const G=M.rig,o=M.o,O=me.O||(me.O=new Float32Array(N*12)),P=PO[q.st]||PO.stand,c=me.c||(me.c=Object.assign({},P)),W_=WAY[o.way]||WAY.any,sc=m.sc||1,k0=q.snap?1:1-Math.exp(-dt*(q.sp||12)),ease=r=>1-Math.exp(-dt*r);for(const n of KEYS)c[n]+=(P[n]-c[n])*k0;
 const side=q.face<0?-1:1,base0=side<0?-PI:0,own=m.x===undefined;
 if(m.cf===undefined){Object.assign(m,{cf:new Float32Array(NC*11),ph:frac((m.seed||0)*7.31),vs:0,go:0,a:0,lc:1,hd:base0,hv:0,y:0,vy:0,ln:0,lv:0,lz:0,lzv:0,tw:0,twv:0,bk:0,bkv:0,tl:0,tv:0,fr:[1,1],idle:0,still:0,brace:0,F:[0,1].map(()=>({x:0,z:0,yaw:0,pl:0,t:0,up:0,rx:0,rz:0,rp:0,ru:0,st:null})),up:[0,0],hand:[],px:0,pz:0,new_:1,gx:1,gz:0});}
 if(own){m.wx=(m.wx||0)+q.vx*side*dt;m.wz=(m.wz||0)+q.vz*side*dt;}const X=own?m.wx:m.x,Z=own?m.wz:m.z,fa=own||m.fa===undefined?base0:m.fa,cf=Math.cos(fa),sf=Math.sin(fa),toW=(x,z)=>[X+(x*cf+z*sf)*sc,Z+(-x*sf+z*cf)*sc],toL=(x,z)=>{const a=(x-X)/sc,b=(z-Z)/sc;return[a*cf-b*sf,a*sf+b*cf];};
 if(me.vy){m.vy+=me.vy;me.vy=0;}
 // true way of going, in the street: vw
 const vwx=q.vx*side,vwz=q.vz*side,v=Math.hypot(vwx,vwz)/sc,fallen=q.fallen>=0,jump=m.new_||Math.hypot(X-m.px,Z-m.pz)>1.3;m.px=X;m.pz=Z;
 m.vs=mix(m.vs,v,jump?1:ease(9));const go=!fallen&&!q.air&&(m.go?v>.22:v>.42)?1:0,lo=LOCO[q.st];m.lc=mix(m.lc,lo?1:0,jump?1:ease(lo?9:18));m.a=mix(m.a,go,jump?1:ease(go?11:8));const a=m.a,al=a*m.lc;
 mixGait(m,Math.max(m.vs,.35),W_);const F=m.cf;m.v=v;
 // which way the hips look: along the way he goes, at most 65 degrees off the fight; going backwards the steps run backwards
 let lx=q.vx,lz=q.vz;if(lx<-.35*Math.hypot(lx,lz)&&v>.3)m.rev=(m.rev||0)+dt;else m.rev=0;const rev=m.rev>.14;if(rev){lx=-lx;lz=-lz;}const off=go?clamp(Math.atan2(-lz,Math.max(lx,.05)),-1.15,1.15)*clamp(v,0,1)*(lo?1:.6):0;
 {const d=base0+off-m.hd;if(jump){m.hd=base0+off;m.hv=0;}else{m.hv=mix(m.hv,clamp(d*13,-11,11),ease(30));m.hd+=m.hv*dt;}}
 const lh=near1(m.hd,fa),yawP=lh+c.yaw*side*(1-a);
 if(go){const g=v*sc||1,k=jump?1:ease(18),s=rev?-1:1;m.gx=mix(m.gx,s*vwx/g,k);m.gz=mix(m.gz,s*vwz/g,k);}
 // weight: what a sudden start, stop or blow does. ln = lean along the street, y = sink of the hips, tw = twist
 if(!jump){const dv=clamp(vwx-m.vpx,-7,7),dz=clamp(vwz-m.vpz,-4,4);m.lv+=dv*(dv*vwx>0?.95:1.05);m.lzv+=dz*.35;const loss=Math.max(0,Math.hypot(m.vpx,m.vpz)-Math.hypot(vwx,vwz));m.vy-=loss*.34+(v*sc>Math.hypot(m.vpx,m.vpz)?Math.abs(dv)*.17:0);if(loss>.02)m.brace=Math.min(1,m.brace+loss*.33);}m.vpx=vwx;m.vpz=vwz;m.brace*=Math.exp(-dt*3.2);
 if(q.land){m.vy-=q.land;m.lv+=.5*side;}
 if(q.st==='hurt'&&!m.hurt){m.hurt=1;m.bkv-=3.4;m.twv+=(frac((m.seed||0)*13.7+q.t*3.1)<.5?-1:1)*5.5;m.vy-=.7;m.stag=1;}else if(q.st!=='hurt')m.hurt=0;m.stag=(m.stag||0)*Math.exp(-dt*2.6);
 spring(m,'y','vy',0,13,.62,dt);m.y=clamp(m.y,-.34,.10);spring(m,'ln','lv',0,7.5,.50,dt);spring(m,'lz','lzv',0,8,.6,dt);spring(m,'bk','bkv',0,10,.45,dt);spring(m,'tw','twv',0,11,.42,dt);m.sk=mix(m.sk||0,m.y,ease(16));   // sk: the trunk answers a landing a moment after the knees
 m.tl=clamp(m.tl,-1.3,1.3);spring(m,'tl','tv',-.12*q.vx+(q.air||0)*.9,9.5,.37,dt);
 const lnF=m.ln*cf-m.lz*sf,lnS=m.ln*sf+m.lz*cf;   // the lean, seen from him: ahead, to the right
 // the clock of the steps
 if(go&&!m.go){const back=m.F.map(f=>f.x*m.gx+f.z*m.gz);const r=back[0]<=back[1];m.ph=frac(((m.on+m.off)*.5+.02)+(r?0:.5));}
 if(go)m.ph=frac(m.ph+(rev?-1:1)*v*dt/m.D);m.go=go;const w=m.ph;basis(BR,w);for(let h=1;h<6;h++){const s=h&1?-1:1;BL[h*2-1]=BR[h*2-1]*s;BL[h*2]=BR[h*2]*s;}
 const E=(n,B=BR)=>wave(F,C_[n],B);
 if(a<.05&&v<.1)m.still+=dt;else m.still=0;
 const br=Math.sin(q.t*1.9+(m.seed||0)*9),rest=1-a;   // breath
 // hips
 const hy=E('hy')*a,hp=mix(c.hp,E('hp')+W_.lean*.45,al)+lnF*.45+m.bk*.25-m.sk*.5,hr=E('hr')*a*W_.roll;
 const Rh=mul(mul(rY(yawP+hy+m.tw*.35),rZ(-hp)),rX(-hr+lnS*.4));
 const ch=Math.cos(lh),sh=Math.sin(lh),sway=E('rz')*LEG*a*W_.sway;let H=[c.hx*(1-al)+lnF*.24+m.bk*.10+sway*sh,mix(.945+c.hy-W_.low,E('hh')*LEG+.02+(c.hy+.02)*(1-m.lc)*.6-W_.low,a)+m.y+br*.004*rest,lnS*.2+sway*ch];
 // ---------- feet
 const res=[];
 for(let i=0;i<2;i++){const f=m.F[i],s=i?-1:1,B=i?BL:BR,p=i?frac(w+.5):w;
  let tx,tz,tu,tp;const ty=m.hd+(rest?c.yaw*side*rest*.5:0)-s*(.10+W_.wide);
  // where the recorded leg has it now
  const ga=()=>{const t=E('t',B),l=E('s',B),pt=E('f',B),y=THI*Math.cos(t)*Math.cos(E('ta',B))+SHA*Math.cos(l)*Math.cos(E('sa',B)),x=THI*Math.sin(t)+SHA*Math.sin(l),fo=footOf(x,E('hh')*LEG-y,pt),zz=s*(G.J[2]+W_.wide+THI*Math.sin(E('ta',B))+SHA*Math.sin(E('sa',B))),z=s*Math.max(s*zz,.035);return[X+(fo[0]*m.gx)*sc+(z*Math.sin(m.hd))*sc,Z+(fo[0]*m.gz)*sc+(z*Math.cos(m.hd))*sc,Math.max(0,fo[1]),pt];};
  if(q.air){const j=q.legs||[[.20,.30,-.2],[-.24,.14,-.7]],l=j[i],[gx,gz]=toW(l[0],s*(G.A[2]*.9+W_.wide));f.pl=0;f.st=null;const k=ease(26);f.x=jump?gx:gx+(f.x-gx)*(1-k)+vwx*dt*(1-k);f.z=mix(f.z,gz,jump?1:k);f.up=mix(f.up,l[1],k);f.t=mix(f.t,l[2],k);f.yaw=ty;f.fly=1;}
  else if(go){[tx,tz,tu,tp]=ga();const D=m.off-m.on,u=frac(p-m.on);f.st=null;   // u < D: this foot carries
   if(jump){f.x=tx;f.z=tz;f.up=u<D?0:tu;f.t=tp;f.yaw=ty;f.pl=u<D?1:0;f.rx=f.rz=f.ru=f.rp=0;f.fly=0;f.u0=u;}
   else if(u<D){if(!f.pl||f.fly){f.pl=1;f.fly=0;f.yaw=ty;}f.up*=Math.exp(-dt*30);if(f.up<.004)f.up=0;f.t=mix(f.t,tp,ease(40));
    if(Math.hypot(f.x-tx,f.z-tz)>.42*sc){f.pl=0;f.x0=1;}}   // a carrying foot left too far behind (a sudden turn) lets go
   if(u>=D||!f.pl){if(f.pl||f.x0||f.fly===1||f.rx===undefined||f.idle){f.rx=f.x-tx;f.rz=f.z-tz;f.ru=f.up-tu;f.rp=f.t-tp;f.u0=u;f.pl=0;f.x0=0;f.fly=0;f.ry=near1(f.yaw,ty);}
    const e=u<D?ss(0,1,(u-f.u0)/Math.max(.05,D*.6)):ss(0,1,(u-f.u0)/Math.max(.06,(1-f.u0)*.78)),r=1-e;f.x=tx+f.rx*r;f.z=tz+f.rz*r;f.up=Math.max(0,tu+f.ru*r+(Math.hypot(f.rx,f.rz)>.25?.05*Math.sin(PI*e):0));f.t=tp+f.rp*r;f.yaw=ty+(f.ry||0)*r;if(u<D&&e>=1){f.pl=1;f.up=0;}}
   f.idle=0;}
  else{f.idle=1;f.fly=0;
   // standing: both feet stay where they are; one that stands badly takes a step of its own, never both at once
   const r0=(i?c.fl:c.fr)+(m.brace>.12&&(i?1:0)===(m.lead||0)?.26*m.brace*Math.sign(m.ln0||1)*-0:0),yw=m.hd+c.yaw*side*.5,q1=Math.cos(yw),q2=Math.sin(yw),zz=s*(G.A[2]+W_.wide+.01);const sx=-m.stag*.30*cf,szz=0;
   tx=X+(r0*q1+zz*q2)*sc+sx*sc;tz=Z+(-r0*q2+zz*q1)*sc+szz;
   if(jump){f.x=tx;f.z=tz;f.yaw=ty;f.up=0;f.t=0;f.pl=1;f.st=null;}
   else if(f.st){const S=f.st;S.t+=dt;const u=clamp(S.t/S.T,0,1),e=ss(0,1,u),b=clamp(m.brace*.30,0,.22)*(S.br||0);f.x=mix(S.x,tx+b*S.dx*sc,e);f.z=mix(S.z,tz,e);f.yaw=S.yaw+near1(ty,S.yaw)*e;f.up=S.up*(1-e)+Math.sin(PI*u)*S.h;f.t=mix(S.p,u<.5?-.35*S.h/.07:.18,ss(0,.6,u))*(1-ss(.75,1,u));if(u>=1){f.pl=1;f.st=null;f.up=0;f.t=0;}}
   else{const er=Math.hypot(tx-f.x,tz-f.z)/sc+Math.abs(near1(ty,f.yaw))*.16,g=m.F[1-i];
    if(!f.pl||(er>.12&&g.pl&&!g.st&&(er>=(g.er||0)||g.er<.12)&&!fallen)){f.st={t:0,T:f.pl?.24+Math.min(.10,er*.12):.20,x:f.x,z:f.z,yaw:f.yaw,up:f.up,p:f.t,h:f.pl?clamp(er*.2,.035,.085):.03,br:f.pl?0:1,dx:Math.sign(m.lv*-1||1)*(m.ln<0?1:-1)};f.pl=0;}f.er=er;f.t*=Math.exp(-dt*18);f.up*=Math.exp(-dt*22);}}
  const[fx,fz]=toL(f.x,f.z),yl=near1(f.yaw,fa);res.push([fx,f.up/1,fz,f.t,yl]);}
 // ankles; the hips give before a leg gets too long
 const jn=s=>add(H,ap(Rh,[0,-.02,s*G.J[2]])),ank=r=>{const[x,y]=ankOf(r[3]),cx=Math.cos(r[4]),sx=Math.sin(r[4]);return[r[0]+x*cx,r[1]+y,r[2]-x*sx];};
 const L=(G.T+G.C)*.994;for(let n=0;n<2;n++)for(let i=0;i<2;i++){const A=ank(res[i]),J=jn(i?-1:1),d=Math.hypot(J[0]-A[0],J[2]-A[2]),mx=Math.sqrt(Math.max(.05,L*L-d*d)),b=J[1]-A[1]-mx;if(b>0){if(m.F[i].pl&&a>.3&&d>.45&&res[i][3]>-1.2){const need=Math.min(.25,b*.9);res[i][3]-=need;}const A2=ank(res[i]),d2=Math.hypot(J[0]-A2[0],J[2]-A2[2]),b2=J[1]-A2[1]-Math.sqrt(Math.max(.05,L*L-d2*d2));if(b2>0)H[1]-=b2;}}
 // ---------- trunk and head
 const po=c.hp*.55+c.sp,cp=mix(po,E('cp')+W_.lean,al)+lnF*.95+m.bk*.55-m.sk*1.5-br*.010*rest-(q.rec||0)*.035,cyw=mix(c.yaw*side*(1-al)+c.sy*(1-m.lc*a),E('cy')*(.5+.5*W_.arm),al)+lh*mix(0,.55,al)+m.tw-(q.rec||0)*.05,cr=E('cr')*a*W_.roll*(m.lc*.6+.4);
 const Rc=mul(mul(rY(cyw+(1-al)*E('cy')*a*.35),rZ(-cp)),rX(c.sr*(1-al)-cr+lnS*.5+m.tw*.12));
 put(O,HIP,Rh,G.org[HIP],H);const W=add(H,ap(Rh,sub(G.waist,G.org[HIP])));put(O,CH,Rc,G.waist,W);const nk=add(W,ap(Rc,sub(G.neck,G.waist)));
 const s3=m.still-3-(m.seed||0)*2,look=s3>0&&m.lc>.9?Math.sin(clamp(frac(s3/5.2)*5.2/2.6,0,1)*2*PI)*.75*Math.min(1,s3):0;m.lk=mix(m.lk||0,look,ease(5));
 put(O,HD,mul(mul(rY(mix(yawP*.45+c.ny*side,lh*.25+E('ny')*.5+cyw*.1,al)+m.lk+m.tw*.4),rZ(-mix(c.np+c.sp*.25,.05+W_.lean*.25,al)+lnF*-.2-m.bk*.8)),rX(c.sr*.5+lnS*.2)),G.neck,nk);
 const TR_=mul(Rh,rZ(-m.tl));put(O,TAIL,TR_,G.org[TAIL],add(H,ap(Rh,sub(G.org[TAIL],G.org[HIP]))));
 // ---------- legs: knee from hip and ankle, it points where the foot points
 for(let i=0;i<2;i++){const s=i?-1:1,[t,h,oo]=i?[TL,SL,OL]:[TR,SR,OR],J=jn(s),r=res[i],A=ank(r),ky=yawP+hy+near1(r[4],yawP)*.5,cy=Math.cos(ky),sy=Math.sin(ky),[K,Ek]=two(J,A,G.T,G.C,[cy,.05,-sy+s*.10]),q0=i?mir:(z=>z),pb=[1,0,0],pd=[cy,0,-sy];put(O,t,mul(base(sub(K,J),pd),inv(base(sub(q0(G.K),q0(G.J)),pb))),q0(G.J),J);put(O,h,mul(base(sub(Ek,K),pd),inv(base(sub(q0(G.A),q0(G.K)),pb))),q0(G.K),K);put(O,oo,mul(rY(r[4]),rZ(r[3])),q0(G.A),Ek);res[i].K=K;}
 // ---------- arms: recorded swing while he only goes, else the hands go where the fight wants them
 const NB=add(W,[0,.40*Math.cos(cp*.9),0]);NB[0]+=.40*Math.sin(cp*.9);const rec=q.rec||0,sa=(G.U+G.V)/.54,Yc=rY(cyw);
 for(let i=0;i<2;i++){const r=!i,s=r?1:-1,B=r?BR:BL,fw=lo?lo[i]*(i?q.freeL!==0||q.st==='k_run'?1:0:1):0;m.fr[i]=mix(m.fr[i],fw,jump?1:ease(fw?10:26));const fr=m.fr[i]*a,bx=r?[c.rx,c.ry,c.rz]:[c.lx,c.ly,c.lz];if(q.st==='aim'||q.st==='g_aim'){bx[0]-=rec*(r?.085:.07);bx[1]+=rec*(r?.05:.04);}else if(r){bx[0]-=rec*.085;bx[1]+=rec*.05;}
  bx[1]+=br*.004*rest;const S=add(W,ap(Rc,sub(r?G.S:mir(G.S),G.waist))),Tg=add(NB,bx.map((e,j)=>e*(j===2?1:sa)));if(q.shake)Tg[1]+=Math.sin(q.t*46)*.012*q.shake;
  let[El,Wr]=two(S,Tg,G.U,G.V,[-.55,-.75,s*.45]),pl=[-.55,-.75,s*.45];
  if(fr>.01){const am=W_.arm,u0=F[C_.u],e0=F[C_.e],u=u0+(E('u',B)-u0)*am,e=e0+(E('e',B)-e0)*(am*.5+.5),ua=Math.max(.16,E('ua',B)+W_.wide*1.5),ea=E('ea',B),du=ap(Yc,[Math.sin(u)*Math.cos(ua),-Math.cos(u)*Math.cos(ua),s*Math.sin(ua)]),de=ap(Yc,[Math.sin(e)*Math.cos(ea),-Math.cos(e)*Math.cos(ea),s*Math.sin(ea)]),U1=nrm(add(nrm(sub(El,S)).map(k=>k*(1-fr)),du,fr)),V1=nrm(add(nrm(sub(Wr,El)).map(k=>k*(1-fr)),de,fr));El=add(S,U1,G.U);Wr=add(El,V1,G.V);const pn=nrm(add(sub(U1,V1),pl,.25));pl=pn;}
  const q0=r?(z=>z):mir,ab=q0(G.a),pb=[-1,0,0],B1=d=>mul(base(d,pl),inv(base(ab,pb)));put(O,r?UR:UL,B1(sub(El,S)),q0(G.S),S);put(O,r?FR:FL,B1(sub(Wr,El)),q0(G.E),El);
  let hd=nrm(sub(Wr,El)),up=[0,1,0];if(r){const wa=c.w+rec*.35,wd=[Math.cos(wa),Math.sin(wa),c.wz],fh=o.sword||o.baton?0:fr;hd=nrm(add(wd.map(k=>k*(1-fh)),hd,fh));up=nrm(add([-Math.sin(c.w)*(1-fh),Math.cos(c.w)*(1-fh),0],[-pl[0],.2-pl[1],-pl[2]],fh));}
  put(O,r?HR:HL,mul(base(hd,r?up:pl),inv(base(ab,r?[1,0,0]:pb))),q0(G.W),Wr);if(!r)put(O,OFF,mul(rY(side*(-.62+c.sh)),rZ(-.05-c.sh*.45)),q0(G.W),Wr);m.hand[r?0:1]=Wr;}
 m.new_=0;m.res=res;me.hand=m.hand;me.v=mix(me.v||0,v*sc,ease(14));me.head=add(nk,[.02,.14,0]);me.hip=H;me.fR=[res[0][0],0,res[0][2]];me.fL=[res[1][0],0,res[1][2]];me.up=[res[0][1],res[1][1]].map((u,i)=>m.F[i].pl?0:Math.max(u,.031));
 if(fallen)lie(O,me,q,o.g||1);return O;}
// the fall: feet stay, the body goes over with growing speed, hits, lifts once a little and lies
function lie(O,m,q,fat){const t=q.fallen,T=.46,u=clamp(t/T,0,1),d=q.dir,k=t<T?u*u*u*.55+u*u*.45:1-.05*Math.sin(clamp((t-T)/.22,0,1)*PI),an=-d*k*PI*.49,R=rZ(an),dx=d*(q.far||.5)*(1-(1-u)*(1-u)),up=(d<0?.17:.13)*fat*k;
 for(let b=0;b<N;b++){const i=b*12,A=[O[i],O[i+4],O[i+8],O[i+1],O[i+5],O[i+9],O[i+2],O[i+6],O[i+10]],p=[O[i+3],O[i+7],O[i+11]],B=mul(R,A),v=ap(R,p);for(let r=0;r<3;r++){O[i+r*4]=B[r];O[i+r*4+1]=B[3+r];O[i+r*4+2]=B[6+r];}O[i+3]=v[0]+dx;O[i+7]=v[1]+up;O[i+11]=v[2];}m.head=add(ap(R,m.head),[dx,up,0]);}
const DP={run:[0,0,0,0],wind:[-.17,.10,-.10,.45],leap:[.02,-.10,.10,.75],open:[-.22,.05,-.45,.2],stand:[0,0,0,.1]};   // body height, nose, head, jaw
function dogPose(M,m,q,dt){const O=m.O||(m.O=new Float32Array(N*12)),P=DP[q.st]||DP.run,c=m.c||(m.c=P.slice()),k=1-Math.exp(-dt*(q.sp||14));for(let i=0;i<4;i++)c[i]+=(P[i]-c[i])*k;const st=gait(m,q,dt,.9),a=m.a*(1-(q.air||0))*(q.fallen>=0?0:1),w=m.ph*2*PI,yaw=TC*.8*(q.face<0?-1:1),H=c[0]+a*.035*Math.cos(2*w),nose=c[1]+a*.09*Math.sin(w)+(q.tilt||0);
 const R0=mul(rY(yaw),rZ(-nose)),R1=mul(rY(yaw),rZ(-nose*.6-a*.10*Math.sin(w+.7))),o=[0,.70+H,0],at=v=>add(o,ap(R0,sub(v,[0,.70,0]))),at1=v=>add(at([.10,.72,0]),ap(R1,sub(v,[.10,.72,0])));put(O,0,R0,[0,.70,0],o);put(O,1,R1,[.10,.72,0],at([.10,.72,0]));
 const Rn=mul(rY(yaw*.6),rZ(-c[2]*-1-nose*.3)),nk=at1([.42,.80,0]);put(O,2,Rn,[.42,.80,0],nk);const jw=add(nk,ap(Rn,sub([.70,.90,0],[.42,.80,0])));put(O,3,mul(Rn,rZ(-c[3])),[.70,.90,0],jw);put(O,16,mul(R0,rZ(.3*Math.sin(q.t*7+w))),[-.48,.74,0],at([-.48,.74,0]));
 const cy=Math.cos(yaw),sy=Math.sin(yaw),ph=[0,.5,.62,.12];M.dog.forEach((l,i)=>{const front=i>1,J=(front?at1:at)(l.J),[f,up,pit]=st(ph[i]);let A=[l.A[0]*cy+l.A[2]*sy+f*a*m.gx,l.A[1]+up*a*.9,-l.A[0]*sy+l.A[2]*cy+f*a*m.gz];if(q.air){const g=front?[J[0]+.34,J[1]-.22,J[2]]:[J[0]-.40,J[1]-.26,J[2]];A=mix3(A,g,q.air);}if(q.st==='open')A=add(A,[front?.16:-.10,0,Math.sign(l.J[2])*.12]);
  const pl=front?[-1,0,0]:[-1,.1,0],pp=ap(rY(yaw),pl),[K,E]=two(J,A,len(sub(l.K,l.J)),len(sub(l.A,l.K)),pp),b=4+i*3;put(O,b,mul(base(sub(K,J),pp),inv(base(sub(l.K,l.J),pl))),l.J,J);put(O,b+1,mul(base(sub(E,K),pp),inv(base(sub(l.A,l.K),pl))),l.K,K);put(O,b+2,mul(rY(yaw),rZ(pit*a*.8)),l.A,E);});
 m.head=add(nk,ap(Rn,[.30,.16,0]));m.hip=o;m.up=[1,1];if(q.fallen>=0){const u=clamp(q.fallen/.4,0,1),R=mul(rY(yaw),mul(rX(u*u*1.45),rY(-yaw)));for(let b=0;b<N;b++){const i=b*12,A=[O[i],O[i+4],O[i+8],O[i+1],O[i+5],O[i+9],O[i+2],O[i+6],O[i+10]],p=[O[i+3],O[i+7],O[i+11]],B=mul(R,A),v=ap(R,p);for(let r=0;r<3;r++){O[i+r*4]=B[r];O[i+r*4+1]=B[3+r];O[i+r*4+2]=B[6+r];}O[i+3]=v[0]+q.dir*.5*u;O[i+7]=v[1]+.14*u;O[i+11]=v[2];}}return O;}
// ---------- things one can shoot, take or throw: hard parts on bone 0
const ONE=new Float32Array(N*12);for(let b=0;b<N;b++)ONE[b*12]=ONE[b*12+5]=ONE[b*12+10]=1;
const RED=[.46,.028,.02,.4,.25],GOLD=[.80,.44,.07,.34,.85],WOOD=[.40,.25,.115,.7],CREAM=[1,.80,.42,.4,0,1];
const THING={
 barrel(H){H.turn([0,0,0],[0,1,0],[[0,0],[0,.30],[.03,.315],[.06,.30],[.30,.30],[.33,.322],[.36,.30],[.42,.301,[.62,.56,.46,.5]],[.60,.301],[.64,.30],[.67,.322],[.70,.30],[.94,.30],[.97,.315],[1.0,.30],[.985,.285],[.96,.28],[.96,0]],RED,0,28);H.turn([.14,.955,.08],[0,1,0],[[0,.045],[.035,.045],[.035,0]],DARKM,0,10);H.plate([[-.085,-.075],[.085,-.075],[0,.085]],[0,.51,.303],[1,0,0],[0,1,0],.004,[.04,.04,.04,.7],0);},
 gold(H){H.box([0,.36,0],[1,0,0],[0,1,0],[.40,.34,.34],WOOD,0,.02);for(const x of[-.38,.38])for(const z of[-.32,.32])H.box([x,.36,z],[0,1,0],[1,0,0],[.36,.055,.055],GOLD,0,.012);for(const y of[.05,.67])for(const z of[-.335,.335])H.box([0,y,z],[1,0,0],[0,1,0],[.42,.05,.035],GOLD,0,.012);for(const y of[.05,.67])for(const x of[-.395,.395])H.box([x,y,0],[0,0,1],[0,1,0],[.34,.05,.035],GOLD,0,.012);H.box([0,.40,.35],[1,0,0],[0,1,0],[.10,.09,.03],GOLD,0,.012);H.box([0,.385,.383],[1,0,0],[0,1,0],[.018,.035,.006],CREAM,0,.003);},
 ammo(H){H.box([0,0,0],[1,0,0],[0,1,0],[.20,.13,.12],[.16,.20,.10,.5,.3],0,.015);H.box([0,.135,0],[1,0,0],[0,1,0],[.21,.02,.13],GOLD,0,.008);for(let i=0;i<4;i++)H.turn([-.12+i*.08,.02,.122],[0,1,0],[[-.08,.022],[.02,.022],[.06,.004]],GOLD,0,8);},
 heal(H){const h=[];for(let i=0;i<26;i++){const t=i/26*2*PI;h.push([.0145*16*Math.pow(Math.sin(t),3),.0145*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]);}const q=h.reverse();for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],m=[.85,.05,.07,.25,0,1.4];for(const z of[1,-1]){const c=[0,0,z*.095],A=[a[0],a[1],z*.03],B=[b[0],b[1],z*.03];H.poly(z>0?[c,A,B]:[c,B,A],m,0);}H.poly([[a[0],a[1],-.03],[b[0],b[1],-.03],[b[0],b[1],.03],[a[0],a[1],.03]],m,0);}},
 bomb(H){H.turn([0,-.12,0],[0,1,0],[[0,0],[.005,.07],[.04,.115],[.10,.13],[.16,.115],[.20,.07],[.21,.045,DARKM],[.27,.045,DARKM],[.28,0]],[.12,.13,.12,.35,.6],0,16);H.turn([0,-.035,0],[0,1,0],[[0,.128],[0,.138],[.03,.138],[.03,.128]],CREAM,0,16);H.box([.06,.15,0],[.5,-1,0],[0,0,1],[.09,.012,.022],GOLD,0,.004);},
 gun(H){H.box([.05,.03,0],[1,0,0],[0,1,0],[.34,.055,.04],DARKM,0,.012);H.box([.42,.04,0],[1,0,0],[0,1,0],[.16,.022,.022],STEEL,0,.006);H.box([-.36,-.02,0],[1,.2,0],[0,1,0],[.12,.05,.032],RUB,0,.012);H.box([-.10,-.09,0],[.25,-1,0],[1,0,0],[.09,.035,.026],RUB,0,.01);H.box([.10,-.09,0],[0,-1,0],[1,0,0],[.09,.045,.03],GOLD,0,.01);H.box([.05,.09,0],[1,0,0],[0,1,0],[.22,.012,.012],CREAM,0,.004);},
 key(H){H.turn([0,.13,-.03],[0,0,1],[[0,.055],[0,.12],[.06,.12],[.06,.055],[0,.055]],[1,.66,.16,.2,.9,1],0,20);H.box([0,-.09,0],[0,1,0],[1,0,0],[.14,.028,.028],[1,.66,.16,.2,.9,1],0,.008);for(const y of[-.20,-.12])H.box([.06,y,0],[1,0,0],[0,1,0],[.05,.024,.022],[1,.66,.16,.2,.9,1],0,.006);},
 bolt(H){for(let b=0;b<18;b++)H.turn([0,0,0],[1,0,0],[[-.34,.004],[-.10,.026],[.12,.030,[1,.93,.74,.4,0,1]],[.26,.016],[.30,0]],[1,.60,.13,.4,0,1],b,8);},
 boltr(H){for(let b=0;b<18;b++){H.turn([0,0,0],[1,0,0],[[-.24,.02],[-.17,.062],[.02,.070,[1,.55,.42,.4,0,1.1]],[.13,.040,[1,.55,.42,.4,0,1.1]],[.17,0]],[1,.045,.03,.4,0,1.1],b,10);H.turn([0,0,0],[1,0,0],[[-.09,.066],[-.09,.092],[-.03,.092],[-.03,.066]],[.03,.02,.02,.4,1],b,10);}},
 bits(H){for(let b=0;b<18;b++)H.box([0,0,0],[1,0,0],[0,1,0],b%3?[.09,.045,.012]:[.05,.05,.03],b%2?WOOD:DARKM,b,.004);},
 buckler(H){H.turn([.03,0,0],[1,0,0],[[-.03,0],[-.02,.20],[-.05,.40],[-.02,.44,CREAM],[.01,.42,CREAM],[.0,.38],[.045,.20,CREAM],[.055,.17],[.09,0]],GOLD,0,8);},
 leaf(H){H.box([0,1.24,0],[1,0,0],[0,1,0],[.49,1.24,.05],[.21,.23,.27,.35,.8],0,.02);H.box([0,1.75,.055],[1,0,0],[0,1,0],[.32,.42,.012],[.10,.13,.17,.12,.4],0,.008);H.box([0,.55,.055],[1,0,0],[0,1,0],[.34,.36,.012],[.15,.165,.20,.4,.8],0,.008);H.box([.36,1.12,.085],[0,1,0],[1,0,0],[.20,.02,.02],STEEL,0,.006);},
 shard(H){H.box([0,0,0],[1,0,0],[0,1,0],[.09,.05,.02],WOOD,0,.01);},shardr(H){H.box([0,0,0],[1,0,0],[0,1,0],[.10,.07,.008],RED,0,.003);}};
const MEM={};
const shell=k=>k==='shound'?hound(1):human(T[k],1);
window.STREETCAST={take:(k,v)=>MEM[k]=MEM[k]||Object.assign({v,n:v.length/16},shell(k)),has:k=>!!MEM[k],N,ONE,HR,KINDS:[...Object.keys(T),'shound'],build(k){if(MEM[k])return MEM[k];if(THING[k]){const o=[];THING[k](hard(o));return MEM[k]={v:new Float32Array(o),n:o.length/16};}return MEM[k]=k==='shound'?hound():human(T[k]);},pose,poses:PO,tall:k=>k==='shound'?1.15:1.80};
};STREETCAST_SRC(window);
