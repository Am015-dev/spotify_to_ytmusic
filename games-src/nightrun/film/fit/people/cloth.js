// Tools for bodies out of cloth, straps and shells: nets over formulas, creases that begin and end, patches with rounded rims, tubes along a path. Metres; x ahead, y up, z his right; the rest pose is rigOf() of avenue-street-cast.js.
(function(){const G=typeof window==='object'?window:globalThis,{sin,cos,exp,abs,min,max,sqrt,PI,atan2,hypot,floor,sign,pow,round}=Math;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,g2=(x,w)=>exp(-x*x/(w*w));
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},mir=v=>[v[0],v[1],-v[2]],lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296;};
const noise=(x,y,z)=>{const X=floor(x),Y=floor(y),Z=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),c=(i,j,k)=>h3(X+i,Y+j,Z+k);return mix(mix(mix(c(0,0,0),c(1,0,0),u),mix(c(0,1,0),c(1,1,0),u),v),mix(mix(c(0,0,1),c(1,0,1),u),mix(c(0,1,1),c(1,1,1),u),v),w);};
// a curve through rows [t, a, b, ...]: smooth, never beyond the numbers
function curve(R){const n=R.length,m=R[0].length-1,D=[];for(let c=1;c<=m;c++){const s=[];for(let i=0;i<n-1;i++)s.push((R[i+1][c]-R[i][c])/(R[i+1][0]-R[i][0]));const d=[s[0]];for(let i=1;i<n-1;i++)d.push(s[i-1]*s[i]>0?2*s[i-1]*s[i]/(s[i-1]+s[i]):0);d.push(s[n-2]);D.push(d);}
 return x=>{x=cl(x,R[0][0],R[n-1][0]);let i=0;while(i<n-2&&R[i+1][0]<x)i++;const h=R[i+1][0]-R[i][0],t=(x-R[i][0])/h,a=(1+2*t)*(1-t)*(1-t),b=t*(1-t)*(1-t)*h,c=t*t*(3-2*t),d=t*t*(t-1)*h,o=[];for(let k=0;k<m;k++)o.push(R[i][k+1]*a+D[k][i]*b+R[i+1][k+1]*c+D[k][i+1]*d);return o;};}
// a round section with two depths and a corner: angle 0 = front, PI/2 = outer side
const ring=(t,f,b,z,e=2.2)=>{const c=cos(t),s=sin(t),p=2/e;return[(c>0?f:b)*sign(c)*pow(abs(c),p),z*sign(s)*pow(abs(s),p)];};
// ---------- creases: [around, along, direction, length, width, depth, bend] on the cloth laid flat (metres). One flank is steep, beside it lies a soft hollow; both ends run out
function Creases(round_=0){const C=[];const F=(s,t)=>{let up=0,dn=0;for(const c of C){let x=s-c[0],y=t-c[1];if(round_){x-=round_*round(x/round_);}if(abs(x)+abs(y)>c[3]+c[4]*5)continue;const u=(x*c[7]+y*c[8])/c[3],v=(y*c[7]-x*c[8])-c[6]*u*u*c[3];if(abs(u)>1)continue;const w=v/c[4];if(w>5||w<-3)continue;const e=cos(u*PI/2)*c[5];up=max(up,e*exp(-w*w));dn=max(dn,e*.85*exp(-(w-1.75)*(w-1.75)/1.7));}return up-dn;};
 // one crease in numbers of the library's cloth (folds.py): ridges about 70 mm apart, twice as long as wide; work clothes a little deeper than those office clothes
 F.add=(s,t,dir,len,w,h,bend=0)=>{C.push([s,t,dir,len*.6,w*1.55,h*.72,bend,cos(dir),sin(dir)]);return F;};F.list=C;return F;}
// ---------- the collector of points
class Man{constructor(rig){this.rig=rig;this.P=[];this.K=[];this.T=[];this.q=1;}
 // a net over f(u,v) -> {p, c colour, m stuff, w [bone,bone,share], e edge, g gap, o which way is outside}; without o the outside is away from the middle of the row
 net(nx,ny,f,o={}){nx=max(3,round(nx*(o.keep?1:this.q)));ny=max(1,round(ny*(o.keep?1:this.q)));const a=this.P.length,W=nx+1,H=[];for(let j=0;j<=ny;j++){const mid=[0,0,0],at=this.P.length;for(let i=0;i<=nx;i++){const r=f(i/nx,j/ny),p=o.mirror?mir(r.p):r.p;this.P.push(p);this.K.push(r);H.push(r.o&&(o.mirror?mir(r.o):r.o));for(let k=0;k<3;k++)mid[k]+=p[k]/W;}for(let i=0;i<=nx;i++)if(!H[at-a+i])H[at-a+i]=sub(this.P[at+i],mid);}
  const t0=this.T.length;let s=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=a+j*W+i,q=p+1,r=p+W,d=r+1;this.T.push(p,r,q,q,r,d);s+=dot(cross(sub(this.P[d],this.P[p]),sub(this.P[q],this.P[r])),H[p-a]);}
  if(s<0)for(let t=t0;t<this.T.length;t+=3){const x=this.T[t];this.T[t]=this.T[t+1];this.T[t+1]=x;}return this;}
 both(fn){fn(1);fn(-1);}
 out(){const{P,K,T}=this,n=P.length,N=new Float32Array(n*3),same=new Map();for(let t=0;t<T.length;t+=3){const a=P[T[t]],b=P[T[t+1]],c=P[T[t+2]],x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let k=0;k<3;k++){const q=T[t+k]*3;N[q]+=x;N[q+1]+=y;N[q+2]+=z;}}
  for(let i=0;i<n;i++){const p=P[i],k=round(p[0]*2e4)+','+round(p[1]*2e4)+','+round(p[2]*2e4),q=same.get(k);q?q.push(i):same.set(k,[i]);}for(const q of same.values())if(q.length>1){const s=[0,0,0];for(const i of q)for(let k=0;k<3;k++)s[k]+=N[i*3+k];for(const i of q)for(let k=0;k<3;k++)N[i*3+k]=s[k];}
  const O=new Float32Array(T.length*16);let o=0;for(let t=0;t<T.length;t+=3){const a=P[T[t]],b=P[T[t+1]],c=P[T[t+2]],e=1e-6;if(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<e||hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])<e||hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2])<e)continue;const mt=K[T[t]].m;
   for(let k=0;k<3;k++){const i=T[t+k],p=P[i],r=K[i],l=hypot(N[i*3],N[i*3+1],N[i*3+2])||1;O[o]=p[0];O[o+1]=p[1];O[o+2]=p[2];O[o+3]=N[i*3]/l;O[o+4]=N[i*3+1]/l;O[o+5]=N[i*3+2]/l;O[o+6]=r.c[0];O[o+7]=r.c[1];O[o+8]=r.c[2];O[o+9]=20+mt;O[o+10]=r.e||0;O[o+11]=cl(r.g||0);O[o+12]=r.w[0];O[o+13]=r.w[1];O[o+14]=r.w[2];o+=16;}}
  return O.subarray(0,o);}}
// point and outward normal of a surface S(u,v) -> p
const on=(S,u,v,s=1)=>{const e=.0015,p=S(u,v),a=sub(S(u+e,v),p),b=sub(S(u,v+e),p);return[p,nrm(cross(a,b).map(x=>x*s))];};
// a patch sewn or screwed on a surface: middle u,v, half sizes; thick; its rim is rounded and marked as edge; bulge = fuller in the middle
function patch(M,S,s,u,v,du,dv,th,o){const n=o.n||10,m=o.k||8,b=o.rim||.16,rd=o.round===undefined?.35:o.round;M.net(n,m,(a,c)=>{const g=x=>{x=x*2-1;return sign(x)*pow(abs(x),.72);},x=g(a),y=g(c),X=x*sqrt(1-rd*y*y/2),Y=y*sqrt(1-rd*x*x/2),e=max(abs(x),abs(y)),pN=on(S,u+X*du+(o.skew||0)*Y,v+Y*dv,s),p=pN[0],N=dot(pN[1],[p[0],.02,p[2]])<0?pN[1].map(x=>-x):pN[1],r=ss(1,1-b,e),h=mix(-.003,th,pow(r,.5))+(o.bulge||0)*(1-x*x)*(1-y*y)+(o.wave?o.wave*(noise(p[0]*45,p[1]*45,p[2]*45)-.5)*r:0);
  return{p:add(p,N,h),o:N,c:o.c,m:o.m,w:o.w(p),e:g2(e-(1-b*.6),b*.5)*(o.edge===undefined?.8:o.edge),g:ss(1-b*.3,1,e)*.8+(o.stitch?.5*g2(e-(1-b*1.7),b*.28):0)};},{mirror:o.mirror});}
// a band along points that lie on something (with their normals): strap, belt, seam, cord
function band(M,Q,w,th,o){const n=Q.length-1,sm=o.closed;const at=t=>{const x=t*n,i=min(n-1,floor(x)),f=x-i,a=Q[i],b=Q[i+1];return[lerp(a[0],b[0],f),nrm(lerp(a[1],b[1],f))];};const X=o.flat?[[-1,-.7],[-1,.55],[-.82,1],[.82,1],[1,.55],[1,-.7]]:[[-1,-.6],[-.7,.55],[0,1],[.7,.55],[1,-.6]];
 M.net(o.n||max(2,n*2),X.length-1,(t,c)=>{const[p,N]=at(t),a=at(max(0,t-.5/n)),b=at(min(1,t+.5/n)),D=nrm(sub(b[0],a[0])),B=nrm(cross(N,D)),q=X[round(c*(X.length-1))];return{p:add(add(p,B,q[0]*w),N,q[1]*th),o:N,c:o.c,m:o.m,w:o.w(p),e:o.flat&&abs(q[0])===.82?.7:0,g:q[1]<0?.7:0};},{mirror:o.mirror,keep:o.keep});}
// a tube along a path: at(t) -> [middle, front axis, side axis, front, back, side, corner]
function tube(M,nx,ny,at,look,o={}){M.net(nx,ny,(u,t)=>{const[c,X,Z,f,b,z,e]=at(t),a=(u+(o.u0||0))*2*PI,[x,y]=ring(a,f,b,z,e||2.1),r=look(a,t,x,y);let p=add(add(c,X,x),Z,y);if(r.d){const N=nrm(add([X[0]*x/(f*f),X[1]*x/(f*f),X[2]*x/(f*f)],Z,y/(z*z)));p=add(p,N,r.d);}return Object.assign(r,{p});},o);}
// a box with soft corners as one surface: S(u,v) round and from below to above
const pillow=(o,h,R=[[1,0,0],[0,1,0],[0,0,1]],e=.32)=>(u,v)=>{const a=u*2*PI,b=(v-.5)*PI,f=x=>sign(x)*pow(abs(x),e),cb=f(cos(b)),q=[h[0]*cb*f(cos(a)),h[1]*f(sin(b)),h[2]*cb*f(sin(a))];return[0,1,2].map(k=>o[k]+R[0][k]*q[0]+R[1][k]*q[1]+R[2][k]*q[2]);};
G.FITCLOTH={cl,ss,mix,g2,add,sub,dot,cross,nrm,mir,lerp,rnd,noise,curve,ring,Creases,Man,on,patch,band,tube,pillow};})();
