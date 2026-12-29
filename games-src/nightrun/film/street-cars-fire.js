// Nightrun street, near camera (?shot=1): a real little fire, worked out once at the start: hot gas rises, curls, cools and tears (stable fluids on a flat grid). 40 pictures that run round without a seam, 8 x 5 in one sheet.
//   STREETFIRE.make() -> {w, h, cols, rows, n, d: Uint8Array of w*cols x h*rows, one number a point: heat}. Same numbers every time. `node street-cars-fire.js` checks itself.
(function(){
const W=80,H=144,N=40,LAP=8,COLS=8,ROWS=5,DT=.022;
function make(){let sd=4242;const rnd=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;},S=W*H,F=()=>new Float32Array(S);let u=F(),v=F(),t=F(),a=F(),b=F(),c=F(),p=F();const dv=F(),w=F();
 // sample with straight blending; outside = edge
 const at=(q,x,y)=>{x=x<0?0:x>W-1.001?W-1.001:x;y=y<0?0:y>H-1.001?H-1.001:y;const i=x|0,j=y|0,f=x-i,g=y-j,k=j*W+i;return(q[k]*(1-f)+q[k+1]*f)*(1-g)+(q[k+W]*(1-f)+q[k+W+1]*f)*g;};
 const seat=Array.from({length:7},(_,i)=>({x:.24+.52*(i+.5)/7,f:2+rnd()*5,s:rnd()*6,k:.6+.4*rnd()}));
 const step=n=>{const T=n*DT;
  for(let j=0;j<6;j++)for(let i=2;i<W-2;i++){let h=0;for(const s of seat){const x=s.x+.03*Math.sin(T*s.f*1.7+s.s),d=(i/W-x)/.045;h+=Math.exp(-d*d)*s.k*(.62+.38*Math.sin(T*s.f*2.3+s.s*2));}const k=j*W+i;t[k]=Math.max(t[k],Math.min(1,h));u[k]+=(rnd()-.5)*14;}
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;v[k]+=DT*560*t[k];w[k]=(v[k+1]-v[k-1]-u[k+W]+u[k-W])*.5;}
  for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const k=j*W+i,x=(Math.abs(w[k+1])-Math.abs(w[k-1]))*.5,y=(Math.abs(w[k+W])-Math.abs(w[k-W]))*.5,l=Math.hypot(x,y)+1e-4;u[k]+=DT*11*y/l*w[k];v[k]-=DT*11*x/l*w[k];}   // keeps the small curls alive
  for(let k=W;k<S-W;k++)dv[k]=(u[k+1]-u[k-1]+v[k+W]-v[k-W])*.5;p.fill(0);
  for(let q=0;q<22;q++)for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;p[k]=(p[k-1]+p[k+1]+p[k-W]+p[k+W]-dv[k])*.25;}
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=j*W+i;u[k]-=(p[k+1]-p[k-1])*.5;v[k]-=(p[k+W]-p[k-W])*.5;}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,x=i-DT*u[k],y=j-DT*v[k];a[k]=at(u,x,y)*.996;b[k]=at(v,x,y)*.996;const h=at(t,x,y);c[k]=Math.max(0,h-DT*(.30+1.15*(1-h)));}
  [u,a]=[a,u];[v,b]=[b,v];[t,c]=[c,t];};
 let n=0;for(;n<70;n++)step(n);const P=[];for(let q=0;q<N+LAP;q++){step(n++);step(n++);P.push(t.slice());}
 const d=new Uint8Array(W*COLS*H*ROWS);for(let q=0;q<N;q++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,e=Math.min(1,Math.min(i,W-1-i)/6)*Math.min(1,(H-1-j)/14),m=q<LAP?P[q+N][k]*(1-q/LAP)+P[q][k]*q/LAP:P[q][k];d[((q/COLS|0)*H+j)*W*COLS+(q%COLS)*W+i]=255*Math.min(1,m*e);}
 return{w:W,h:H,cols:COLS,rows:ROWS,n:N,d};}
const api={make};if(typeof module!=='undefined'){module.exports=api;if(require.main===module){const t0=Date.now(),f=make(),ms=Date.now()-t0,row=y=>{let s=0;for(let q=0;q<N;q++)for(let i=0;i<W;i++)s+=f.d[((q/COLS|0)*H+(y*H|0))*W*COLS+(q%COLS)*W+i];return s/N/W/255;};console.log('ms',ms,'heat at foot, middle, top',[.03,.25,.45,.7,.95].map(y=>row(y).toFixed(3)).join(' '));if(!(row(.03)>row(.45)&&row(.45)>.004&&row(.95)<.03))throw Error('fire: wrong shape');if(process.argv[2])require('fs').writeFileSync(process.argv[2],Buffer.concat([Buffer.from(`P5 ${W*COLS} ${H*ROWS} 255\n`),Buffer.from(f.d)]));}}
else window.STREETFIRE=api;})();
