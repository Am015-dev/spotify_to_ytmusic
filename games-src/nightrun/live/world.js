// LIVE.world(): 600 m of the avenue in five different pieces of 120 m (PIECES: signs, trains, harbour, site, square) as real shapes, made by code (?live=1). Metres, x right, y up, z forward. The data has the shape written at the top of test-street.js, plus:
//   light a triangle gives off = emit * colour of the texture (rooms and signs are drawn on their layers). tint 3 = times the colour. box = [low, high] of a mesh
//   uv2: x >= 0 = an own place in the atlas. x < 0 = a small thing that hangs on a wall: do not bake it; its wall's place is (-x, y), or light it by the points in the air
//   charts: each place of the atlas is one flat piece: texel (i, j) lies at o + U*i/(w-1) + V*j/(h-1), normal n; x, y, w, h in texels of atlas. So the bake need not search. Outside of a triangle = cross(b-a, c-a)
//   groups: front, road, above (nothing over the road lower than 44 m: the eye flies under it), back, far (city beside the street, stands in the world), mark0 / mark1 (landmark over the square, in turn), train0 / train1 (slide along x)
//   pick(eye z) = what to draw: near cells full, far cells simple; off = [metres to add to z, 0]; only the landmark changes from one 600 m to the next
(function(){
const LIVE=window.LIVE=window.LIVE||{},LEN=120,ALL=600,ATLAS=2048,X=17,ROAD=11,CELL=30;
LIVE.LAYERS=['concrete','brick','plaster','paint','rust','asphalt','glass','emit','redbrick','slabs','shutter','room','far'];
LIVE.TILE={concrete:6,brick:1.9,plaster:6,paint:4.8,rust:2.6,asphalt:3,glass:2.6,emit:1,redbrick:1.4,slabs:3,shutter:1.6,room:1,far:28};   // metres of one tile
const LAY=Object.fromEntries(LIVE.LAYERS.map((k,i)=>[k,i])),TILE=LIVE.LAYERS.map(k=>LIVE.TILE[k]),WHITE1=[.002,.002,.008,.008];LAY.sign=LAY.emit;
const signUV=(tall,i)=>LIVE.signUV?LIVE.signUV[tall?'tall':'wide'](i):[0,0,1,1];   // surf.js, where the letters are drawn
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

LIVE.world=()=>{
const parked=[],quads=[],charts=[],byKey=new Map(),lamps=[];let lod=0,group='front';
// ---- pieces. o: {l: layer, t: tint (1 = as is), t2: tint at the far end of V, e: emission, ch: chart to borrow, d: texels a metre, uv: [u0,v0,u1,v1]}
const chart=(o,U,V,d)=>{const k=[...o,...U,...V].map(v=>Math.round(v*200)).join();let c=byKey.get(k);if(!c){c={o,U,V,n:nrm(cross(U,V)),w:Math.max(2,Math.ceil(len(U)*d)+1),h:Math.max(2,Math.ceil(len(V)*d)+1),x:0,y:0};byKey.set(k,c);charts.push(c);}return c;};
let PC=null;const quad=(o,U,V,m)=>{quads.push({o,U,V,m,own:m.ch?m.flat?1:0:1,ch:m.ch||chart(o,U,V,m.d||4),lod,group});};
// a rounded thing: rings (y, radius) round a middle, normals smooth
const smooth=(rings,n,m,at)=>{for(let k=0;k+1<rings.length;k++)for(let i=0;i<n;i++){const p=[[i+1,k],[i,k],[i,k+1],[i+1,k+1]].map(([a,b])=>at(a%n,b)),g=(a,b)=>{const q=(x,y)=>at((x+n)%n,Math.max(0,Math.min(rings.length-1,y)));return nrm(cross(sub(q(a-1,b),q(a+1,b)),sub(q(a,b+1),q(a,b-1))));},ns=[[i+1,k],[i,k],[i,k+1],[i+1,k+1]].map(([a,b])=>g(a,b));quads.push({o:p[0],U:sub(p[1],p[0]),V:sub(p[3],p[0]),P4:p,ns,m,own:0,ch:m.ch,lod,group});}};
const bag=(c,r,R)=>{const j=[...Array(40)].map(()=>R()*.24+.88),rg=lod?[[0,.8],[.9,.75],[1.5,.1]]:[[0,.75],[.25,1],[.7,1],[1.05,.7],[1.25,.25],[1.35,.10],[1.55,.17]],n=lod?4:9,ch=chart(add(c,[-r,.01,r]),[2*r,0,0],[0,0,-2*r],3);smooth(rg,n,{l:LAY.asphalt,t:.35,ch},(i,k)=>{const a=i/n*6.2832,q=rg[k][1]*r*j[(i*3+k*7)%40];return[c[0]+Math.cos(a)*q,c[1]+rg[k][0]*r,c[2]+Math.sin(a)*q];});};
// a frame on a wall: a along it, y up, d out of it
const frame=(O,N)=>{const A=[N[2],0,-N[0]],Y=[0,1,0],P=(a,y,d)=>[O[0]+A[0]*a+N[0]*d,O[1]+y,O[2]+A[2]*a+N[2]*d];
 return{O,N,A,P,
  face:(a0,a1,y0,y1,d,m)=>quad(P(a0,y0,d),mul(A,a1-a0),mul(Y,y1-y0),m),
  // faces of a box by letter: f front, l r sides, t top, b bottom, k back
  box(a0,a1,y0,y1,d0,d1,m,fs='flrtb'){const w=mul(A,a1-a0),h=[0,y1-y0,0],t=mul(N,d1-d0),q=(p,U,V)=>quad(p,U,V,m);
   if(fs.includes('f'))q(P(a0,y0,d1),w,h);if(fs.includes('k'))q(P(a1,y0,d0),mul(w,-1),h);if(fs.includes('l'))q(P(a0,y0,d0),t,h);if(fs.includes('r'))q(P(a1,y0,d1),mul(t,-1),h);if(fs.includes('t'))q(P(a0,y1,d1),w,mul(t,-1));if(fs.includes('b'))q(P(a0,y0,d0),w,t);}};};
// a round bar with n sides from p to q
const bar=(p,q,r,n,m)=>{const z=nrm(sub(q,p)),x=nrm(cross(Math.abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x),L=sub(q,p),at=i=>{const a=i/n*6.2832;return add(add(p,x,Math.cos(a)*r),y,Math.sin(a)*r);};for(let i=0;i<n;i++){const a=at(i),b=at(i+1);quad(a,sub(b,a),L,m);}};
const pipe=(pts,r,n,m)=>{for(let i=1;i<pts.length;i++)bar(pts[i-1],pts[i],r,n,m);};
// a cable: thin = its radius; the shader never lets it get thinner than a point of the picture, so it does not break into dashes
const wire=(a,b,sag,r,m,n=10)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,p=add(a,sub(b,a),t);p[1]-=sag*4*t*(1-t);P.push(p);}const z=nrm(sub(b,a)),x=nrm(cross([0,1,0],z)),y=cross(z,x),D=i=>{const g=i/3*6.2832;return add(mul(x,Math.cos(g)),y,Math.sin(g));};for(let k=0;k<n;k++)for(let i=0;i<3;i++){const d=[D(i),D(i+1),D(i+1),D(i)],p=[P[k],P[k],P[k+1],P[k+1]].map((q,j)=>add(q,d[j],r));quads.push({o:p[0],U:sub(p[1],p[0]),V:sub(p[3],p[0]),P4:p,ns:d,thin:r,m,own:0,ch:m.ch||WCH(),lod,group});}};
const WCH=()=>PC.wire=PC.wire||chart([-X,46,LEN/2],[2*X,0,0],[0,0,-4],.5);
const disk=(c,N,r,n,m)=>{const x=[N[2],0,-N[0]],y=[0,1,0];for(let i=0;i<n;i+=2){const p=k=>{const a=k/n*6.2832;return add(add(c,x,Math.cos(a)*r),y,Math.sin(a)*r);};const a=p(i),b=p(i+1),d=p(i+2);quads.push({o:c,U:sub(a,c),V:sub(d,c),W:sub(b,c),m,own:0,ch:m.ch,lod,group});}};
const cell=(i,n)=>{const u=(i%n)/n,v=1-(Math.floor(i/n)+1)/n;return[u+.002,v+.002,u+1/n-.002,v+1/n-.002];};
const WARM=[[1,.50,.19],[1,.64,.33],[1,.78,.52]],COOL=[[.62,.82,1],[.80,1,.93]],NEON=[[1,.12,.20],[.10,.75,1],[1,.42,.08],[.16,1,.62],[1,.16,.62]];
const DARK={l:LAY.paint,t:.42},RUST={l:LAY.rust,t:.75};

// ---- one window: reveal, frame, pane or a real little room behind it
function windowAt(F,ch,R,a,y,w,h,rev,wall,S){const r=R(),lit=r<S.lit,tone=lit?(R()<(S.cool||.12)?COOL[R()*2|0]:WARM[R()*3|0]):null,pw=lit?.5+2.6*R()*R():0,ri=R()*16|0,ty=R(),cur=R(),mk=R(),ac=R(),side=R();
 if(lod){F.face(a,a+w,y,y+h,.03,lit?{l:LAY.room,ch,uv:cell(ri,4),e:mul(tone,pw*1.6)}:{l:LAY.glass,ch});return;}
 const m={...wall,t:(wall.t||1)*.8,d:3},P=F.P,A=F.A;
 quad(P(a,y,-rev),mul(F.N,rev),[0,h,0],m);quad(P(a+w,y,0),mul(F.N,-rev),[0,h,0],m);quad(P(a,y,0),mul(A,w),mul(F.N,-rev),m);quad(P(a,y+h,-rev),mul(A,w),mul(F.N,rev),m);
 const fr={l:S.frame||LAY.paint,t:S.ft||.6,ch},b=.075,q=-rev+.06;
 F.face(a,a+w,y,y+b,q,fr);F.face(a,a+w,y+h-b,y+h,q,fr);F.face(a,a+b,y+b,y+h-b,q,fr);F.face(a+w-b,a+w,y+b,y+h-b,q,fr);
 const cols=w>1.9?Math.round(w/1.05):S.sash?1:2;for(let i=1;i<cols;i++)F.box(a+w*i/cols-.03,a+w*i/cols+.03,y+b,y+h-b,-rev-.03,q,fr,'flr');if(S.sash||w<=1.9){const sy=y+h*(S.sash?.5:.72);F.box(a+b,a+w-b,sy-.03,sy+.03,-rev-.03,q+.02,fr,'ftb');}
 const g=-rev-.02;
 if(!lit){F.face(a,a+w,y,y+h,g,{l:LAY.glass,ch,t:.8+.5*ty});if(cur<.4)F.face(a+b,a+w-b,y+h*(1-.25-.6*mk),y+h-b,g+.012,{l:LAY.shutter,ch,t:.55});return;}
 const D=2.4,k=.55,e=v=>mul(tone,pw*v),in_={l:LAY.plaster,ch,e:e(1.3)},x0=a-k,x1=a+w+k,y0=y-.5,y1=y+h+.35;
 F.face(x0,x1,y0,y1,-rev-D,{l:LAY.room,ch,uv:cell(ri,4),e:e(3.2)});quad(P(x0,y0,-rev-.02),mul(F.N,-D),[0,y1-y0,0],in_);quad(P(x1,y0,-rev-D),mul(F.N,D),[0,y1-y0,0],in_);quad(P(x0,y1,-rev-D-.02),mul(A,x1-x0),mul(F.N,D),{...in_,e:e(2.4)});quad(P(x0,y0,-rev-.02),mul(A,x1-x0),mul(F.N,-D),{...in_,e:e(.4)});
 F.box(a+w*.5-.25,a+w*.5+.25,y1-.12,y1-.02,-rev-1.5,-rev-1,{l:LAY.sign,ch,uv:WHITE1,e:e(9)},'fblr');
 if(cur<.35){const c={l:LAY.plaster,ch,t:.8,e:e(.55)},cw=w*(.12+.2*mk);F.face(a+b,a+b+cw,y+b,y+h-b,g+.01,c);F.face(a+w-b-cw,a+w-b,y+b,y+h-b,g+.01,c);}else if(cur<.62)F.face(a+b,a+w-b,y+h*(.75-.45*mk),y+h-b,g+.01,{l:LAY.shutter,ch,e:e(.5)});}

function ac(F,ch,a,y,m,R){F.box(a,a+.85,y,y+.6,.10,.52,{...m,d:3},'flrtb');if(lod)return;disk(F.P(a+.32,y+.30,.525),F.N,.23,8,{l:LAY.shutter,ch,t:.25});F.box(a+.62,a+.8,y+.08,y+.5,.52,.54,{l:LAY.shutter,ch,t:.5},'flr');bar(F.P(a+.05,y-.02,.05),F.P(a+.05,y-.02,.55),.025,3,{...RUST,ch});bar(F.P(a+.8,y-.02,.05),F.P(a+.8,y-.02,.55),.025,3,{...RUST,ch});pipe([F.P(a+.7,y+.5,.1),F.P(a+.95,y+.45,.06),F.P(a+.95,y-1.2,.06)],.02,3,{...DARK,ch});}
function balcony(F,ch,a0,a1,y,out,wall,R){F.box(a0,a1,y-.18,y,0,out,{...wall,d:3},'flrtb');const r={...DARK,ch},P=F.P,top=y+1.05;
 if(lod){F.face(a0,a1,y,top,out-.03,{l:LAY.shutter,ch,t:.3});return;}
 if(R()<.4){F.box(a0,a1,y,top,out-.06,out,{l:LAY.paint,t:.7,d:3},'fkt');}else{const n=Math.round((a1-a0)/.16);for(let i=0;i<=n;i++){const a=a0+.04+(a1-a0-.08)*i/n;bar(P(a,y,out-.05),P(a,top,out-.05),.012,3,r);}}
 pipe([P(a0+.03,top,0),P(a0+.03,top,out-.05),P(a1-.03,top,out-.05),P(a1-.03,top,0)],.03,5,r);for(const a of[a0+.03,a1-.03])for(let i=1;i<6;i++)bar(P(a,y,out*i/6),P(a,top,out*i/6),.012,3,r);
 for(let i=0;i<2;i++){const a=a0+.3+R()*(a1-a0-1),h=.3+.6*R();F.box(a,a+.3+.4*R(),y,y+h,.15,.55,{l:[LAY.paint,LAY.rust,LAY.plaster][R()*3|0],ch,t:.4+.6*R()},'flrt');}}
function escape(F,ch,a0,y0,fh,n,R){const w=3.4,out=1.25,r={...RUST,ch},P=F.P;for(let k=0;k<n;k++){const y=y0+k*fh;
  if(lod){F.box(a0,a0+w,y-.08,y,.05,out,{...RUST,ch},'fbt');F.face(a0,a0+w,y,y+1,out,{l:LAY.shutter,ch,t:.18});continue;}
  F.box(a0,a0+w,y-.10,y,out-.06,out,r,'fkb');F.box(a0,a0+w,y-.10,y,.02,.08,r,'fb');for(let i=0;i<=11;i++)F.box(a0+w*i/11-.02,a0+w*i/11+.05,y-.03,y,.05,out,r,'tblr');
  for(let i=0;i<=9;i++)bar(P(a0+w*i/9,y,out-.03),P(a0+w*i/9,y+1,out-.03),.014,3,r);for(const h of[.5,1])pipe([P(a0,y+h,0),P(a0,y+h,out-.03),P(a0+w,y+h,out-.03),P(a0+w,y+h,0)],.02,4,r);for(const a of[a0+.1,a0+w-.1])bar(P(a,y-.95,.02),P(a,y-.08,out-.1),.03,4,r);
  if(k<n-1){const s=k%2?1:-1,b=a0+w/2-s*1.25,c=a0+w/2+s*1.25;for(const d of[.35,.95]){bar(P(b,y,d),P(c,y+fh,d),.035,4,r);bar(P(b,y+.9,d),P(c,y+fh+.9,d),.018,3,r);}for(let i=1;i<12;i++){const a=b+(c-b)*i/12,yy=y+fh*i/12;F.box(a-.12,a+.12,yy-.02,yy+.01,.35,.95,r,'tbf');}}}}
// a blade sign on brackets, its two faces bright, its box dark with a rim
function blade(F,a,y0,h,w,i,col,p,small){const P=F.P,t=small?.14:.28,uv=signUV(1,i),b=small?.04:.09,m={l:LAY.paint,t:.35,d:3};F.box(a-t/2,a+t/2,y0,y0+h,.5,.5+w,m,'ftb');const N=F.N,A=F.A,H=[0,h,0];
 for(const s of[-1,1]){const o=P(a+s*t/2,y0,s<0?.5:.5+w),U=mul(N,s<0?w:-w);quad(o,U,H,m);const Ui=mul(N,(s<0?1:-1)*(w-2*b));quad(add(add(add(o,nrm(U),b),[0,1,0],b),A,s*.02),Ui,[0,h-2*b,0],{l:LAY.sign,uv,e:mul(col,p),d:3});
  if(!lod)for(const[d,yy,dd,hh]of[[.5,y0,w,.06],[.5,y0+h-.06,w,.06]])F.box(a+(s<0?-t/2-.05:t/2),a+(s<0?-t/2:t/2+.05),yy,yy+hh,d,d+dd,{...m,ch:chart(o,U,H,3)},'lrtbf');}
 for(const y of small?[y0+h-.2]:[y0+.4,y0+h-.4]){bar(P(a,y,0),P(a,y,.5),.045,5,DARK2);if(!lod)bar(P(a,y+.9,0),P(a,y,.5+w*.5),.012,3,DARK2);}
 if(!small)lamps.push({kind:'sign',p:P(a,y0+h/2,.5+w/2),rgb:mul(col,p*.25),w,h});}
const DARK2={...DARK,d:2};

// cloth over ribs: it hangs through between them, the edge in front falls in waves. The three flat pieces only give the places in the atlas, so the baked light still fits
function awning(F,a,e,y,m){const P=F.P,U=mul(F.A,e-a),top=chart(P(a,y-.75,1.5),U,sub(P(a,y,.05),P(a,y-.75,1.5)),m.d),low=chart(P(a,y-.02,.05),U,sub(P(a,y-.78,1.5),P(a,y-.02,.05)),m.d),edge=chart(P(a,y-.95,1.5),U,[0,.2,0],m.d),ribs=Math.max(2,Math.round((e-a)/1.15)),n=ribs*4,R=3,
  hang=i=>Math.sin(i/4*Math.PI%Math.PI),at=(i,k)=>{const s=k/R;return P(a+(e-a)*i/n,y-.75*s-.15*hang(i)*Math.sin(s*2.2),.05+1.45*s);},lip=i=>{const p=at(i,R);return[p[0],p[1]-.17-.09*hang(i*2),p[2]];};
  const put=(p,ch,t)=>quads.push({o:p[0],U:sub(p[1],p[0]),V:sub(p[3],p[0]),P4:p,ns:Array(4).fill(nrm(cross(sub(p[1],p[0]),sub(p[3],p[0])))),m:{...m,t},own:0,ch,lod,group});
  for(let i=0;i<n;i++){for(let k=0;k<R;k++){const p=[at(i,k+1),at(i+1,k+1),at(i+1,k),at(i,k)];put(p,top,m.t);put([p[3],p[2],p[1],p[0]],low,m.t);}const v=[lip(i),lip(i+1),at(i+1,R),at(i,R)];put(v,edge,m.t*.8);put([v[1],v[0],v[3],v[2]],edge,m.t*.8);}}

// the end wall of a house beside an opening: windows too, no blank wall
function ends(s,z,d,H,R){const F=frame([(s<0)===(d<0)?s*X:s*(X+15.6),0,z],[0,0,d]);panes(F,chart(F.P(0,0,.02),mul(F.A,15.6),[0,H,0],2),15.6,5,H,R,.4,.3);blade(F,s*d>0?1.2:14.4,8,9,1.5,R()*32|0,NEON[R()*5|0],5);}
function house(b){const R=rng(b.seed),s=b.s,N=[-s,0,0],W=b.z1-b.z0,F=frame([s*(X+b.back),0,s<0?b.z1:b.z0],N),S=b.S,wall={l:b.l,t:b.t,tc:b.l===LAY.redbrick?[.62,.92,1.25]:b.tc},H=b.g+b.n*b.fh,P=F.P;
 const ch=chart(P(0,0,0),mul(F.A,W),[0,H+1.2,0],4.2),wm={...wall,ch,flat:1},n=Math.max(1,Math.round((W-1)/b.p)),p=(W-1)/n,w=b.w,h=b.h,at=i=>.5+i*p+(p-w)/2,sy=k=>b.g+k*b.fh+b.sill;
 // bays: some columns of windows stand out of the front, from the first floor to the roof
 const out=[...Array(n)].map((_,i)=>S.bay&&(i%S.bay[0]>=S.bay[1])?S.bay[2]:0),segs=[];for(let i=0;i<n;i++){const g=segs[segs.length-1];if(g&&g.d===out[i])g.i1=i+1;else segs.push({d:out[i],i0:i,i1:i+1});}
 for(const g of segs){g.a0=g.i0?.5+g.i0*p:0;g.a1=g.i1<n?.5+g.i1*p:W;g.F=g.d?frame(P(0,0,g.d),N):F;g.ch=g.d?chart(g.F.P(g.a0,b.g,0),mul(F.A,g.a1-g.a0),[0,H+1.1-b.g,0],4.2):ch;g.m={...wm,ch:g.ch};}
 const seg=i=>segs.find(g=>i>=g.i0&&i<g.i1);for(const g of segs)if(g.d)F.box(g.a0,g.a1,b.g+.05,H+1.1,0,g.d,{...wall,t:b.t*.8,d:3},'lrtb');
 for(const g of segs){if(lod){g.F.face(g.a0,g.a1,b.g,H+1.1,0,g.m);continue;}for(let k=0;k<=b.n;k++){const y0=k?sy(k-1)+h:b.g,y1=k<b.n?sy(k):H+1.1;g.F.face(g.a0,g.a1,y0,y1,0,{...g.m,t:b.t*1.06,t2:b.t*.74});}
  for(let k=0;k<b.n;k++)for(let i=g.i0;i<=g.i1;i++)g.F.face(i>g.i0?at(i-1)+w:g.a0,i<g.i1?at(i):g.a1,sy(k)-.004,sy(k)+h+.004,0,{...g.m,t:b.t});}
 for(let k=0;k<b.n;k++)for(let i=0;i<n;i++){const y=sy(k),a=at(i),{F:Fw,ch:cw}=seg(i);windowAt(Fw,cw,rng(b.seed*977+k*131+i),a,y,w,h,b.rev,wall,S);if(lod)continue;
  if(S.sill){Fw.box(a-.12,a+w+.12,y-.14,y,0,.16,{l:LAY.concrete,t:.7,ch:cw});Fw.box(a-.10,a+w+.10,y+h,y+h+.24,0,.07,{l:S.sill,t:.8,ch:cw});}
  if(S.fin)F.box(a-.32,a-.12,y-b.sill,y+b.fh-b.sill,0,.38,{l:LAY.concrete,t:.8,d:2},'flr');}
 // storeys marked by ledges, the top by a cornice on brackets, the roof edge by a parapet
 for(let k=0;k<=b.n;k++)if(S.ledge&&(k%S.ledge===0||k===b.n))F.box(0,W,b.g+k*b.fh-.22,b.g+k*b.fh+.02,0,k===b.n?.75:.24,{l:LAY.concrete,t:.62,d:2});
 if(S.ledge)for(const g of segs)if(g.d)for(let k=0;k<=b.n;k++)g.F.box(g.a0-.06,g.a1+.06,b.g+k*b.fh-.2,b.g+k*b.fh+.0,0,k===b.n?.3:.12,{l:LAY.concrete,t:.62,ch:g.ch});
 if(!lod&&S.sill)for(let a=.3;a<W;a+=.95)F.box(a,a+.22,H-.75,H-.22,0,.55,{l:LAY.concrete,t:.55,ch},'flrb');
 F.box(-.05,W+.05,H+1.1,H+1.3,-.35,.12,{l:LAY.concrete,t:.7,d:2});
 // ends of the house and its flat roof
 const deep=16,side={...wall,t:b.t*.8,d:1};quad(P(0,0,-deep),mul(N,deep),[0,H+1.1,0],side);quad(P(W,0,0),mul(N,-deep),[0,H+1.1,0],side);quad(P(0,H,0),mul(F.A,W),mul(N,-deep),{l:LAY.asphalt,t:1.2,d:1});
 // ground floor: piers, shops with a deep window, shutters, doors, a band for the names
 const gm={l:S.base||LAY.concrete,t:.55,ch,flat:1},bays=Math.max(2,Math.round(W/4.6)),bw=W/bays;F.face(0,W,b.g-1.15,b.g,0,gm);
 for(let i=0;i<=bays;i++){const a=Math.min(Math.max(i*bw-.3,0),W-.6);F.box(a,a+.6,0,b.g-1.15,-.5,.10,{l:gm.l,t:.6,d:3},'flr');}
 for(let i=0;i<bays;i++){const a=i*bw+.3,e=(i+1)*bw-.3,top=b.g-1.15,r=R(),nm=R()*16|0,open=r<.42,tone=R()<.5?WARM[R()*3|0]:COOL[R()*2|0],pw=1.6+2.4*R(),neon=NEON[R()*5|0];
  if(open){const D=lod?.5:3.2,em=v=>mul(tone,pw*v);F.face(a,e,.55,top,-D,{l:LAY.room,ch,uv:cell(nm,4),e:em(2.6)});F.box(a,e,0,.55,-.45,-.2,{l:LAY.paint,t:.5,d:3},'ft');
   if(!lod){quad(P(a,0,-.45),mul(N,-D),[0,top,0],{l:LAY.plaster,ch,e:em(.9)});quad(P(e,0,-D),mul(N,D),[0,top,0],{l:LAY.plaster,ch,e:em(.9)});quad(P(a,top,-D),mul(F.A,e-a),mul(N,D),{l:LAY.plaster,ch,e:em(1.9)});quad(P(a,.02,-.2),mul(F.A,e-a),mul(N,-D),{l:LAY.slabs,ch,e:em(.4)});
    for(let j=0;j<=3;j++)F.box(a+(e-a)*j/3-.035,a+(e-a)*j/3+.035,.55,top,-.34,-.26,{...DARK,ch},'flr');F.box(a,e,top-.75,top-.68,-.34,-.26,{...DARK,ch},'ftb');for(let j=0;j<2;j++)F.box(a+.5,e-.5,1+j*.8,1.05+j*.8,-1.2,-.8,{l:LAY.paint,t:.9,ch},'ftb');}
   lamps.push({kind:'shop',p:P((a+e)/2,2.2,.4),rgb:mul(tone,pw*1.2),w:e-a,h:top});}
  else if(r<.86){F.face(a,e,0,top,-.28,{l:LAY.shutter,ch,t:.5+.5*R()});if(!lod){F.box(a,e,top-.4,top,-.28,.02,{l:LAY.paint,t:.5,ch},'fb');F.box(a,e,0,.12,-.28,-.20,{...DARK,ch},'ft');}}
  else{F.face(a,e,0,top,-.9,{...gm,t:.4});for(const[p,U,V]of[[P(a,0,-.45),mul(N,-.47),[0,top,0]],[P(e,0,-.92),mul(N,.47),[0,top,0]],[P(a,top,-.92),mul(F.A,e-a),mul(N,.47)],[P(a,.06,-.45),mul(F.A,e-a),mul(N,-.47)]])quad(p,U,V,{l:gm.l,t:.5,ch});F.box(a+.5,a+1.6,0,2.3,-.9,-.84,{l:LAY.paint,t:.7,ch},'flrt');F.box(a+.75,a+1.35,2.5,2.62,-.9,-.6,{...DARK,ch});F.face(a+.78,a+1.32,2.48,2.6,-.58,{l:LAY.sign,uv:WHITE1,ch,e:[7,5,3]});}
  if(R()<.62){const sg=R()*16|0,k=(open?5:2.4)*(R()<.75?1:0.02);F.box(a+.1,e-.1,b.g-1.0,b.g-.12,0,.26,{l:LAY.paint,t:.4,d:3});F.face(a+.2,e-.2,b.g-.92,b.g-.2,.275,{l:LAY.sign,uv:signUV(0,sg+b.seed),d:3,e:mul(neon,k)});if(k>1)lamps.push({kind:'sign',p:P((a+e)/2,b.g-.55,.7),rgb:mul(neon,k*.25),w:e-a,h:.7});
   if(!lod&&R()<.5){const y=b.g-1.12,m={l:LAY.plaster,t:[.35,.5,.7][R()*3|0],d:3};awning(F,a,e,y,m);for(const z of[a+.05,e-.05])bar(P(z,y-.75,0),P(z,y-.75,1.5),.02,4,{...DARK,ch});}}}
 // a small sign over every second door, a line of light up one edge, letters on the roof
 for(let i=0;i<bays;i++)if(R()<.45)blade(F,i*bw+.05,b.g-1.6-.3*R(),1.9,.55,R()*8|0,NEON[R()*5|0],4,1);
 if(b.tube)for(const[a,y0,y1]of[[b.tube>0?W-.3:.3,b.g+1,H]]){const m={l:LAY.sign,uv:WHITE1,ch,t:.3,e:mul(NEON[Math.abs(b.tube)-1],5)};bar(P(a,y0,.2),P(a,y1,.2),.035,lod?3:5,m);lamps.push({kind:'tube',p:P(a,(y0+y1)/2,.4),rgb:mul(NEON[Math.abs(b.tube)-1],1.2),w:.07,h:y1-y0});}
 if(b.roof){const[i,c]=b.roof,w=Math.min(W-2,15),h=w*.19,a=(W-w)/2,y=H+2.6;F.face(a,a+w,y,y+h,-.6,{l:LAY.sign,uv:signUV(0,i),d:2,e:mul(NEON[c],5)});F.box(a-.1,a+w+.1,y-.12,y+h+.12,-.95,-.62,{l:LAY.paint,t:.3,d:2},'flrtbk');{const m={l:LAY.paint,t:.5,ch},D=-.05;F.box(a-.16,a+w+.16,y-.18,y,-.7,D,m);F.box(a-.16,a+w+.16,y+h,y+h+.18,-.7,D,m);F.box(a-.16,a,y,y+h,-.7,D,m);F.box(a+w,a+w+.16,y,y+h,-.7,D,m);if(!lod){for(let x=a+.3;x<a+w;x+=.6)for(const v of[y-.12,y+h+.06])F.box(x,x+.12,v,v+.12,D,D+.1,{l:LAY.sign,uv:WHITE1,ch,e:[5,3.2,1.3]},'flrtb');for(const v of[.33,.66])bar(P(a,y+h*v,-.42),P(a+w,y+h*v,-.42),.03,3,{...DARK,ch});}}
  for(let q=0;q<=5;q++){const x=a+.2+(w-.4)*q/5;bar(P(x,H,-.8),P(x,y+h,-.8),.06,4,DARK2);bar(P(x,H,-3),P(x,y+h*.7,-.9),.05,3,DARK2);}lamps.push({kind:'sign',p:P(W/2,y+h/2,0),rgb:mul(NEON[c],2.5),w,h});}
 // what people added over the years
 if(S.escape&&n>2){const i=1+Math.floor(R()*(n-2));if(!out[i])escape(F,ch,Math.max(.2,at(i)+w/2-1.7),b.g+.55,b.fh,Math.min(b.n,9),R);}
 if(S.balcony)for(let k=0;k<b.n;k++)for(let i=0;i<n;i++)if((i+b.seed)%3!==0){const a=at(i);balcony(F,ch,a-.35,a+w+.35,sy(k)-.3,1.15,{l:LAY.concrete,t:.6},rng(b.seed*31+k*17+i));}
 for(let k=0;k<b.n;k++)for(let i=0;i<n;i++)if(R()<(S.ac||.14))ac(seg(i).F,seg(i).ch,at(i)+R()*Math.max(.05,w-.9),sy(k)-.82,{l:LAY.paint,t:.8+.5*R()},R);
 const np=2+(W/9|0);for(let i=0;i<np;i++){const a=[.22,W-.22][i]??(at(i%n)-(p-w)/2+.02),m={l:R()<.5?LAY.rust:LAY.paint,t:.6,ch},r=.05+.05*R(),y1=H*(.55+.45*R());if(lod&&r<.08)continue;pipe([P(a,b.g-1.2,.16),P(a,y1,.16),P(a,y1+.2,-.1)],r,lod?3:7,m);if(!lod)for(let y=b.g+1;y<y1;y+=3.1)F.box(a-r-.03,a+r+.03,y,y+.07,0,.16+r+.02,{...RUST,ch},'flrtb');}
 if(S.duct){const a=S.duct*W,y1=H+2.2;F.box(a,a+.95,b.g+.6,y1,.12,.95,{l:LAY.paint,t:.9,d:3},'flrt');if(!lod)for(let y=b.g+1.6;y<y1;y+=1.5)F.box(a-.05,a+1,y,y+.09,.1,1,{l:LAY.paint,t:.6,ch});}
 if(!lod)for(let i=0;i<5;i++){const y=b.g+R()*(H-b.g),a=R()*W*.5;wire(P(a,y,.12),P(a+W*(.3+.2*R()),y-1+2*R(),.12),.35*R(),.014,{...DARK,ch},8);}
 if(b.wash){const c=mul(b.wash===1?[1,.56,.25]:b.wash===2?[.42,.72,1]:[1,.30,.42],64);for(let i=0;i<=n;i+=2){const a=Math.min(Math.max(.5+i*p,.6),W-.6),q=b.g+.42;F.box(a-.22,a+.22,q,q+.12,.85,1.17,{l:LAY.paint,t:.3,d:3},'flrb');bar(P(a,q+.04,0),P(a,q+.04,.86),.03,3,{...DARK,ch});quad(P(a-.18,q+.125,1.15),mul(F.A,.36),mul(N,-.26),{l:LAY.sign,uv:WHITE1,e:c,d:3});}}
 for(const g of b.signs||[])blade(F,g[0]*W,g[1],g[2],g[3],g[4],NEON[g[5]],g[6]);
 // roof: tank on legs, huts, masts
 const ra=W*(.25+.4*R()),T=(a,y,d)=>P(a,H+y,d);if(b.tank){const c=T(ra,3.2,-4.5),m={l:LAY.rust,t:.7,d:2};bar(c,add(c,[0,3.6,0]),1.7,lod?6:12,m);if(!lod){for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])bar(T(ra+i*1.2,0,-4.5+j*1.2),T(ra+i*1.2,3.2,-4.5+j*1.2),.09,4,DARK2);for(const y of[.5,1.8,3.1])bar(add(c,[0,y,0]),add(c,[0,y+.07,0]),1.74,12,m);}for(let i=0;i<8;i++){const q=k=>add(add(c,[0,3.6,0]),[Math.cos(k*.7854)*1.8,0,Math.sin(k*.7854)*1.8]),t=add(c,[0,4.8,0]);quads.push({o:t,U:sub(q(i+1),t),V:sub(q(i),t),W:null,m,own:0,ch,lod,group});}}
 F.box(W*.62,W*.62+3,H,H+2.6,-6,-2.6,{...wall,d:2},'flrt');bar(T(W*.2,1,-1),T(W*.2,7+4*R(),-1),.05,4,DARK2);if(b.H2){lamps.push({kind:'mast',p:T(W*.2,10,-1),rgb:[2,.05,.03],w:.2,h:.2});}}

// ---- the 120 m: left and right, no two the same; back = how far behind the building line
const T0B={sill:LAY.concrete,ledge:1,sash:1,lit:.36,ac:.12,bay:[4,2,1.1]},T0={sill:LAY.concrete,ledge:4,sash:1,lit:.36,escape:1,ac:.16},T1={ledge:1,fin:1,lit:.46,cool:.55,frame:LAY.paint,base:LAY.concrete,ac:.02},T2={ledge:0,balcony:1,lit:.40,ac:.22},T3={ledge:3,lit:.26,cool:.5,duct:.12,ac:.10,base:LAY.concrete};
const HOUSES=[
 {wash:1,s:-1,z0:0,z1:21,back:0,l:LAY.redbrick,t:.62,n:9,fh:3.4,g:5,p:2.9,w:1.35,h:2,sill:.75,rev:.28,S:T0,tank:1,signs:[[.12,8,9,1.5,0,0,6]]},
 {wash:0,s:-1,z0:21,z1:40,back:.9,l:LAY.concrete,t:.75,n:13,fh:3.7,g:5.6,p:3.6,w:2.7,h:2.1,sill:.85,rev:.40,S:T1,roof:[0,1],tube:2,signs:[[.9,19,12,1.9,1,1,5]]},
 {wash:3,s:-1,z0:43.5,z1:62,back:.3,l:LAY.plaster,t:.62,n:10,fh:3.1,g:4.8,p:3.3,w:1.9,h:2.15,sill:.35,rev:.24,S:T2,signs:[[.5,7.5,6,1.3,2,2,6]]},
 {wash:1,s:-1,z0:62,z1:84,back:-.5,l:LAY.brick,t:1.5,n:7,fh:3.8,g:5.2,p:3.4,w:1.9,h:2.4,sill:.7,rev:.34,S:{...T0B,sash:0,ledge:2,bay:[3,2,1.2]},tank:1,roof:[7,0],signs:[[.08,20,8,1.6,3,4,6],[.93,7,6,1.2,4,1,5]]},
 {wash:2,s:-1,z0:84,z1:103,back:.6,l:LAY.paint,t:.9,n:12,fh:3.5,g:5.6,p:3.1,w:1.7,h:1.7,sill:.9,rev:.22,S:T3,tube:-1,signs:[[.6,14,10,1.7,5,2,5]]},
 {wash:0,s:-1,z0:106,z1:120,back:0,l:LAY.redbrick,t:.5,n:8,fh:3.3,g:4.8,p:2.8,w:1.3,h:1.95,sill:.75,rev:.28,S:T0,signs:[[.85,8,7,1.4,6,3,5]]},
 {wash:2,s:1,z0:0,z1:16,back:.4,l:LAY.plaster,t:.5,n:11,fh:3.1,g:4.8,p:3.2,w:1.8,h:2.1,sill:.35,rev:.24,S:T2,signs:[[.85,9,8,1.4,7,1,6]]},
 {wash:1,s:1,z0:16,z1:38,back:0,l:LAY.brick,t:1.7,n:8,fh:3.5,g:5.1,p:2.8,w:1.4,h:2.05,sill:.75,rev:.30,S:T0,tank:1,signs:[[.1,16,10,1.6,8,2,6],[.95,7,6.5,1.3,9,4,5]]},
 {wash:0,s:1,z0:41,z1:58,back:-.4,l:LAY.concrete,t:.62,n:14,fh:3.6,g:5.8,p:3.3,w:2.45,h:2.1,sill:.8,rev:.38,S:{...T1,fin:0},tube:-5,signs:[[.88,8,12,1.8,10,0,6]]},
 {wash:1,s:1,z0:58,z1:77,back:.8,l:LAY.redbrick,t:.72,n:9,fh:3.4,g:5,p:3,w:1.4,h:2,sill:.75,rev:.28,S:T0B,roof:[12,2],signs:[[.03,8,8,1.4,11,3,6]]},
 {wash:2,s:1,z0:77,z1:97,back:0,l:LAY.paint,t:.7,n:10,fh:3.8,g:5.6,p:3.9,w:2.6,h:1.9,sill:1,rev:.25,S:{...T3,duct:.9},signs:[[.2,17,9,1.6,12,1,5]]},
 {wash:1,s:1,z0:97,z1:120,back:.5,l:LAY.plaster,t:.7,n:8,fh:3.3,g:5,p:3.2,w:1.6,h:2.1,sill:.6,rev:.32,S:{...T0,escape:1,sash:0,sill:LAY.plaster},tank:1,signs:[[.5,8,9,1.5,13,2,5]]}];

const isOpen=(s,z,m=0)=>(PC.open||[]).some(([q,a,b])=>q===s&&z>a-m&&z<b+m);
// what is left of a stretch of pavement beside the side street
const cuts=(s,a,b)=>{const c=PC.cross?[46,76]:[b,b];return[[a,Math.min(b,c[0])],[Math.max(a,c[1]),b]].filter(q=>q[1]-q[0]>.1);};
function street(p){const R=rng(4711+p.k*17),road=[],G=(x0,x1,z0,z1,y,m)=>quad([x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],m);
 // the road falls 1.5 percent to its gutters; kerb 15 cm of stone; slabs behind it. In pieces of 30 m, so that each cell is drawn alone
 for(let z=0;z<LEN;z+=CELL)for(const s of[-1,1]){const x=s*ROAD,A=s<0?[x,-.10,z+CELL]:[0,.06,z+CELL],U=s<0?[ROAD,.16,0]:[ROAD,-.16,0],c=chart(A,U,[0,0,-CELL],4.2);road.push({s,z,c});quad(A,U,[0,0,-CELL],{l:LAY.asphalt,ch:c,flat:1});
  const K=frame([s*ROAD,0,s<0?z:z+CELL],[-s,0,0]),F=frame([s*ROAD,0,s<0?z+CELL:z],[-s,0,0]);
  for(let i=0;i<(lod?3:15);i++){const n=lod?3:15,j=CELL/n*i;if(p.cross&&Math.abs((s<0?z+CELL-j:z+j)-61)<15)continue;F.box(j+.006,j+CELL/n-.006,-.12,.06,-.30,0,{l:LAY.concrete,t:.8+.3*R(),d:lod?1:2},'ft');}
  const px0=s<0?p.sea?-13.4:-X-1.2:ROAD+.3,px1=s<0?-ROAD-.3:p.sea?13.4:X+1.2;for(const[a,b]of cuts(s,z,z+CELL))G(px0,px1,a,b,.055,{l:LAY.slabs,ch:chart([px0,.055,b],[px1-px0,0,0],[0,0,a-b],4.2),flat:1});}
 // ground behind the fronts, so that no hole shows between and under the houses
 for(const s of[-1,1])if(!p.sea){const c=chart([s<0?-60:X+1,-.04,LEN],[42,0,0],[0,0,-LEN],.6);quad([s<0?-160:X+1,-.04,LEN],[142,0,0],[0,0,-LEN],{l:LAY.asphalt,ch:c,t:.7});}
 const on=(x0,x1,z0,z1,m)=>{const r=road.find(r=>r.s===(x0+x1<0?-1:1)&&(z0+z1)/2>=r.z&&(z0+z1)/2<r.z+CELL),Y=x=>.06-.16*Math.abs(x)/ROAD+.012;quad([x0,Y(x0),z1],[x1-x0,Y(x1)-Y(x0),0],[0,0,z0-z1],{...m,ch:r.c});},WHITE={l:LAY.plaster,t:1.25},YEL={l:LAY.plaster,t:1};
 for(let z=1.5;z<LEN;z+=6)for(const x of[-7.3,-3.7,3.7,7.3])on(x-.07,x+.07,z,z+3,WHITE);for(let z=0;z<LEN;z+=10)for(const x of[-.22,.10])on(x,x+.12,z,z+10,{...YEL,tc:[1.35,.85,.18]});
 for(const c of p.zebra){for(let i=-10;i<10;i++)on(i*1.05+.1,i*1.05+.65,c-1.4,c+1.6,WHITE);on(-10.5,-.4,c+3,c+3.4,WHITE);on(.4,10.5,c-3.2,c-2.8,WHITE);}
 if(!lod){for(let i=0;i<34;i++){const x=(R()-.5)*19,z=R()*(LEN-6),w=.6+2.2*R(),h=.8+4*R();if(x*(x+w)<0)continue;if(Math.floor(z/CELL)!==Math.floor((z+h)/CELL))continue;on(x,x+w,z,z+h,{l:LAY.asphalt,t:.55+.7*R()});}
  for(const s of[-1,1])for(let z=8;z<LEN;z+=22)on(s*10.75-.22,s*10.75+.22,z,z+.9,{l:LAY.shutter,t:.25});
  for(let i=0;i<9;i++){const x=(i%2?-1:1)*(1.9+3.6*(i%3)),z=6+i*13;for(let k=0;k<12;k++){const a=k*.5236,c=road.find(r=>r.s===Math.sign(x)&&z>=r.z&&z<r.z+CELL).c,y=.075-.16*Math.abs(x)/ROAD,q=t=>[x+Math.cos(t)*.36,y,z+Math.sin(t)*.36];quads.push({o:[x,y,z],U:sub(q(a+.5236),[x,y,z]),V:sub(q(a),[x,y,z]),W:null,m:{l:LAY.shutter,t:.30,ch:c},own:0,ch:c,lod,group});}}}
 // lamps: pole, arm, a real housing with the light under it
 for(let z=9,i=0;z<LEN;z+=17,i++){const s=i%2?1:-1,x=s*(ROAD+.7),m={...DARK,t:.5,d:2};bar([x,0,z],[x,8.6,z],.09,lod?4:8,m);bar([x,0,z],[x,1.1,z],.16,lod?4:8,m);pipe([[x,8.4,z],[x-s*.8,9.05,z],[x-s*2.6,9.2,z]],.05,lod?3:6,m);const F=frame([x-s*2.4,9.02,z],[-s,0,0]);F.box(-.19,.19,0,.17,0,.95,m,'flrtk');F.box(-.14,.14,-.035,0,.1,.85,{l:LAY.sign,uv:WHITE1,e:[46,27,12],d:4},'flrbk');lamps.push({kind:'lamp',p:[x-s*2.9,8.9,z],rgb:[30,17,7.5],w:.28,h:.75,dir:[0,-1,0]});}
 // traffic lights at the crossing
 for(const c of p.zebra)for(const s of[-1,1]){const x=s*(ROAD+.8),z=s<0?c+4:c-4,m={...DARK,d:2};bar([x,0,z],[x,6.4,z],.10,lod?4:8,m);bar([x,6.1,z],[x-s*6.4,6.5,z],.07,lod?3:6,m);for(const k of[3,6.2]){const F=frame([x-s*k+.2*0,5.35,z],[0,0,-1]);F.box(-.19,.19,0,1.15,-.12,.16,{l:LAY.paint,t:.3,d:4},'flrtbk');if(!lod)for(let i=0;i<3;i++){const c=F.P(0,.2+i*.37,.17);disk(c,F.N,.13,8,{...(i===2?{l:LAY.sign,uv:WHITE1,t:.2,e:[7,.30,.12]}:{l:LAY.glass}),ch:chart(F.P(-.19,0,.16),mul(F.A,.38),[0,1.15,0],4)});F.box(-.16,.16,.33+i*.37,.36+i*.37,.16,.36,{...m,ch:chart(F.P(-.19,0,.16),mul(F.A,.38),[0,1.15,0],4)},'ftb');}}}
 // parked cars, with gaps
 if(!lod)for(const s of[-1,1])for(let z=4+R()*3;z<LEN-3;z+=5.6+R()*1.4){const go=R()<.70,k=R(),d=R()<.1?-s:s,c=R()*7|0,j=(R()-.5)*.24;if(go&&!p.zebra.some(c=>Math.abs(z-c)<6.5)&&!(p.cross&&z>40&&z<82))parked.push({x:s*(ROAD-1.25)+j,y:.072-.16*(ROAD-1.25)/ROAD,z,dir:d,kind:k<.55?0:k<.80?1:3,paint:c});}
 // things on the pavement
 for(let i=0;i<30;i++){const s=R()<.5?-1:1,z=1+R()*(LEN-4);if(isOpen(s,z,3)){R();continue;}const F=frame([s*(R()<.6?ROAD+1.1:X-.75),.06,z],[-s,0,0]),k=R();if(k<.3){const m={l:LAY.paint,t:.7,tc:R()<.5?[.5,.9,.55]:[.6,.75,1.2],d:3};F.box(0,1.7,.12,1.05,-.5,.45,m,'flrk');for(const j of[0,.86])quad(F.P(j,1.05,.5),mul(F.A,.84),sub(F.P(j,1.3,-.55),F.P(j,1.05,.5)),{...m,t:.35});quad(F.P(0,1.05,.45),mul(F.N,-.95),[0,.24,0],{...m,t:.4});F.box(-.06,1.76,.98,1.05,.45,.5,m,'ftb');}else if(k<.6){bar(F.P(0,0,0),F.P(0,.95,0),.28,lod?5:10,{l:LAY.paint,t:.5,d:3});if(!lod)bar(F.P(0,.95,0),F.P(0,1,0),.31,10,{...DARK2});}else if(k<.8)F.box(0,.55,0,1.25,-.2,.25,{l:LAY.paint,t:.8,d:3},'flrtk');else for(let j=0;j<4;j++)bag(F.P(j*.52+R()*.2,0,(R()-.5)*.5),.30+.12*R(),R);}}

// what crosses the street: a closed walkway, a truss with pipes, a sign bridge, cables
// lit and dark windows on a plain wall; a plain house of any width on any frame
function panes(F,ch,W,y0,H,R,lit,cool){const p=2.9,fh=3.5,n=Math.max(1,Math.floor((W-1)/p)),q=(W-n*p)/2;for(let k=0;y0+k*fh+2.6<H;k++)for(let i=0;i<n;i++){const r=R(),on=R()<lit,a=q+i*p+.6;F.face(a,a+1.6,y0+k*fh+.7,y0+k*fh+2.7,.03,on?{l:LAY.room,ch,uv:cell(r*16|0,4),e:mul((R()<cool?COOL[r*2|0]:WARM[r*3|0]),1+2.4*R())}:{l:LAY.glass,ch});}}
function plain(o,N,W,H,l,t,R,lit=.34){const F=frame(o,N),ch=chart(o,mul(F.A,W),[0,H,0],2);F.face(0,W,0,H,0,{l,t,ch,flat:1});panes(F,ch,W,4.2,H-1,R,lit,.3);for(let y=7.4;y<H-3;y+=3.5*(1+(y*7|0)%2))F.box(0,W,y-.18,y+.12,0,.35,{l:LAY.concrete,t:.75,d:1},'ftb');for(let a=0;a<=W-.7;a+=5.8)F.box(a,a+.6,3.8,H,0,.28,{l,t:t*.8,d:1},'flr');F.box(0,W,H,H+.8,-.4,.5,{l:LAY.concrete,t:.6,d:1},'flrtb');F.box(0,W,3.4,3.8,0,.4,{l:LAY.concrete,t:.6,d:1},'ftb');quad(F.P(0,H,0),mul(F.A,W),mul(N,-14),{l:LAY.asphalt,t:1.2,d:.5});for(let a=2;a+5<W;a+=7)if(R()<.6)F.face(a,a+4.6,.5,3.1,.04,{l:LAY.room,ch,uv:cell(R()*16|0,4),e:mul(WARM[R()*3|0],3+3*R())});return F;}
// a large picture of light on a wall
function board(F,a,y,w,h,i,c,p,d=.8){const P=F.P;F.box(a-.3,a+w+.3,y-.3,y+h+.3,d-.5,d,{l:LAY.paint,t:.35,d:2},'flrtb');F.face(a,a+w,y,y+h,d+.03,{l:LAY.sign,uv:signUV(0,i),d:2,e:mul(c,p)});if(!lod)for(let x=a+.6;x<a+w;x+=2.4){bar(P(x,y-.3,0),P(x,y-.3,d-.4),.08,4,DARK2);bar(P(x,y+h+.3,0),P(x,y+h+.3,d-.4),.08,4,DARK2);}lamps.push({kind:'sign',p:P(a+w/2,y+h/2,d+.1),rgb:mul(c,p*.25),w,h});}
// open truss between two places: four chords, ties and slanting bars; keep(y) = false leaves out what would hang into the way
function truss(a,b,w,r,step,m){const z=nrm(sub(b,a)),x=nrm(cross(Math.abs(z[1])>.9?[0,0,1]:[0,1,0],z)),y=cross(z,x),L=len(sub(b,a)),n=Math.max(1,Math.round(L/(step*(lod?2:1)))),C=[[-1,-1],[1,-1],[1,1],[-1,1]],at=(i,k)=>add(add(add(a,z,L*i/n),x,C[k%4][0]*w/2),y,C[k%4][1]*w/2),s=lod?3:4;for(let k=0;k<4;k++){bar(at(0,k),at(n,k),r,s,m);for(let i=0;i<n;i++){bar(at(i,k+(i&1)),at(i+1,k+1-(i&1)),r*.6,3,m);if(!lod)bar(at(i,k),at(i,k+1),r*.6,3,m);}}}
const glow=(p,s,e)=>{const F=frame([p[0]-s/2,p[1],p[2]],[0,0,-1]);F.box(-s,0,0,s,-s,0,{l:LAY.sign,uv:WHITE1,e,d:1,ch:group==='above'||group==='road'?undefined:NOCH},'flrtbk');};let NOCH=null;
// tower crane at the kerb: mast, jib over the street, back jib with weights, a load on its rope
function crane(s,z,h,L){const x=s*(X+7),Y={l:LAY.paint,t:1.1,tc:[2.6,1.5,.25],d:1},top=[x,h,z];truss([x,0,z],top,2,.17,3,Y);const F=frame([x+1.4,h,z-1.2],[0,0,-1]);F.box(0,2.6,0,2.6,-2,0,{l:LAY.room,uv:cell(3,4),e:[2.4,2.1,1.6],d:1},'flrk');F.box(-.2,2.8,2.6,2.9,-2.2,.2,DARK2);
 truss([x,h+3.4,z],[x-s*L,h+3.4,z],1.7,.15,3,Y);truss([x,h+3.4,z],[x+s*15,h+3.4,z],1.7,.15,3,Y);truss([x,h+3.4,z],[x,h+11,z],1.2,.13,3,Y);const K=frame([x+s*15,h,z+1.3],[0,0,1]);K.box(-1.6,1.6,0,3,-2.6,0,{l:LAY.concrete,t:.7,d:1},'flrtbk');for(const q of[-.55,-.95,.95*15/L])wire([x,h+11,z],[x+s*L*q,h+4.2,z],0,.06,DARK2,3);
 glow([x,h+11.4,z],.8,[9,.4,.2]);glow([x-s*L,h+4.6,z],.7,[9,.4,.2]);const lx=x-s*L*.62;wire([lx,h+2.6,z],[lx+.01,h-19,z+.01],0,.05,DARK2,2);const B=frame([lx-1.5,h-22,z+1],[0,0,1]);B.box(-3,0,0,2.4,-2,0,{l:LAY.rust,t:1,d:2},'flrtbk');}
// a building that is not finished: floors on columns, nets, lamps of the night shift, steel standing out of the top
function shell(s,z0,z1,n,R){const W=z1-z0,F=frame([s*(X+1.2),0,s<0?z1:z0],[-s,0,0]),D=17,fh=3.9,c={l:LAY.concrete,t:.85,d:1.5},P=F.P,cols=Math.max(2,Math.round(W/6));for(let k=1;k<=n;k++){const y=k*fh,w=k>n-3?W*(1-(k-n+3)*.2):W;F.box(0,w,y-.35,y,-D,0,c,'ftlrb');const lit=R()<.62,net=R();
  for(let i=0;i<=cols;i++){const a=Math.min(i*W/cols,W-.6);if(a>w-.5)continue;for(const d of lod?[-.9]:[-.9,-8.5,-16])F.box(a,a+.6,y-fh,y-.35,d-.6,d,c,'flrk');if(k===n||a>w-W*.2)for(let j=0;j<3;j++)bar(P(a+.1+j*.2,y,-1.1),P(a+.1+j*.2,y+1.6,-1.1),.03,3,{...RUST,d:1});}
  F.face(0,w,y-fh,y-.35,-D,{...c,t:.5});if(lit)for(let i=0;i<cols;i++)if((i+k)%2){const a=(i+.5)*W/cols;if(a<w){F.box(a-.6,a+.6,y-.55,y-.38,-6,-5.6,{l:LAY.sign,uv:WHITE1,e:[26,19,10],d:2},'flrbk');lamps.push({kind:'shop',p:P(a,y-.6,-4),rgb:[5,3.4,1.7],w:1,h:.5});}}
  if(net<.55){const a=Math.floor(R()*cols)*W/cols,e=Math.min(w,a+W/cols*(1+(R()*2|0)));if(e>a+1)F.face(a,e,y-fh+.1,y+.9,.12,{l:LAY.paint,t:.8,tc:net<.3?[3,1.05,.2]:[.4,1.5,.8],d:1.5});}
  if(!lod)for(const h of[.5,1.05])bar(P(0,y+h,-.15),P(w,y+h,-.15),.035,3,{...RUST,d:1});}
 truss(P(W*.5,0,1.1),P(W*.5,(n+1)*fh,1.1),1.3,.07,2,{l:LAY.paint,t:.9,tc:[2.2,1.3,.3],d:1});F.box(W*.5-.9,W*.5+.9,fh*n*.6,fh*n*.6+2.4,1.8,3.2,{l:LAY.paint,t:.8,tc:[2.6,.5,.2],d:2},'flrtbk');
 for(let a=0;a<W-2;a+=2.4){F.box(a,a+2.36,0,2.5,2.2,2.3,{l:LAY.paint,t:.8,tc:(a/2.4|0)%2?[2.6,1.5,.25]:[1.5,1.5,1.5],d:2},'ftlr');if((a/2.4|0)%4===0){F.box(a,a+.2,2.5,2.75,2.2,2.4,{l:LAY.sign,uv:WHITE1,e:[9,3,.4],d:4},'flrt');}}}
// harbour crane on four legs beside the street, its beam reaches over it
function gantry(z,tc){const m={l:LAY.paint,t:1,tc,d:1},B=(x0,x1,y0,y1,z0,z1,q=m,fs)=>frame([x1,0,z0],[0,0,-1]).box(0,x1-x0,y0,y1,-(z1-z0),0,q,fs||'flrtbk'),g={l:LAY.sign,uv:WHITE1,e:[22,25,28],d:2},st={...m,ch:WCH()},leg=(x,y,d)=>{truss([x,y,z+d],[x,47,z+d],1.7,.21,2.7,st);B(x-1.1,x+1.1,y,y+3.2,z+d-1.1,z+d+1.1);if(!lod)for(let h=6;h<45;h+=9)B(x-1.05,x+1.05,h,h+.35,z+d-1.05,z+d+1.05,st);};for(const x of[-15.6,-36])for(const d of[-9,9])leg(x,0,d);for(const d of[-9,9])leg(15.3,-2,d);B(14.8,15.8,40,42,z-9,z+9);for(const d of[-9,9])frame([16.6,-2,z+d-1.3],[0,0,-1]).box(0,2.6,0,3.1,-2.6,0,{l:LAY.concrete,t:.8,d:2},'flrkt');for(const y of[14,31])for(const d of[-9,9])B(-36,-15.6,y,y+1.3,z+d-.5,z+d+.5);for(const x of[-15.6,-36])B(x-.6,x+.6,40,42,z-9,z+9);
 for(const d of[-3,3]){truss([-88,48.3,z+d],[16,48.3,z+d],2.2,.24,2.6,m);B(-88,17,47,47.35,z+d-.5,z+d+.5);}if(!lod)for(let x=-86;x<16;x+=5)B(x-.2,x+.2,47.6,48.4,z-3,z+3,DARK2);truss([-24,49,z],[-24,66,z],3,.25,4,m);for(const x of[-84,-55,8])for(const d of[-3,3])wire([-24,66,z+d*.4],[x,49.6,z+d],0,.09,DARK2,3);
 B(-14,-10,44.6,47,z-1.6,z+1.6,{l:LAY.room,uv:cell(9,4),e:[1.6,2,2.2],d:1});for(const x of[-80,-60,-42,-30,-16,-2,9])B(x-.7,x+.7,46.8,46.98,z-.5,z+.5,g,'flrbk');lamps.push({kind:'bridge',p:[-10,46,z],rgb:[8,9,10],w:20,h:.6});glow([-24,66.5,z],.9,[9,.4,.2]);glow([15.6,49.8,z],.7,[9,.4,.2]);}
// ---- what makes each piece another place
function walkway(z,y,h,d){const W=2*X,F=frame([X+1,y,z],[0,0,-1]),w=W+2,c={l:LAY.paint,t:.6,d:2};F.box(0,w,0,.45,-d,0,c,'ftbk');F.box(0,w,h-.4,h,-d,0,c,'ftbk');const n=12;for(const[g,s]of[[F,0],[frame([-X-1,y,z+d],[0,0,1]),1]])for(let i=0;i<n;i++){const a=w*i/n,lit=(i*7+s)%5<3;g.face(a,a+w/n,.45,h-.4,-.25,{l:lit?LAY.room:LAY.glass,uv:lit?cell((i*5+s)%16,4):0,e:lit?[1.1,1.6,1.9]:0,d:2});g.box(a-.08,a+.08,.45,h-.4,-.25,.06,{...DARK,d:2},'flr');if(!lod){const m={...RUST,d:2};bar(g.P(a,.4,.09),g.P(a+w/n,h-.4,.09),.05,4,m);}}
 for(const x of[-9,0,9])F.box(X+1-x-.3,X+1-x+.3,-.14,-.02,-d/2-.3,-d/2+.3,{l:LAY.sign,uv:WHITE1,e:[6,8,9],d:3},'flrbk');lamps.push({kind:'bridge',p:[0,y-.4,z+d/2],rgb:[5,7,8],w:20,h:.4});}
const cables=(p,n,ok)=>{const R=rng(99+p.k);for(let i=0;i<n;i++){const z=3+R()*112,y=44+R()*8,q=Math.min(119,Math.max(1,z+(R()-.5)*9)),y2=y+(R()-.5)*4,sg=1+1.2*R();if(ok&&!ok(z)||lod&&i%2)continue;group='wire';wire([-X-.3,y,z],[X+.3,y2,q],sg,.03,{...DARK,d:1},lod?6:12);group='above';}};
function signsAbove(p){walkway(41.2,46,3.8,3.2);const z=88,y=48,m={...RUST,d:1};truss([-X-1,y,z],[X+1,y,z],2.4,.17,4.2,m);bar([-X-1,y+.2,z],[X+1,y+.2,z],.42,lod?5:9,{l:LAY.paint,t:.8,d:2});
 // two frames with letters across the whole street
 for(const[q,i,c,w]of[[14,4,0,20],[68,23,1,22]])for(const d of[-1,1]){const F=frame([d<0?w/2:-w/2,50,q+d*.5],[0,0,d]);board(F,0,0,w,w*.19,i,NEON[c],2,.7);if(d<0)for(const y of[50.6,53.6])bar([-X-1,y,q],[X+1,y,q],.17,6,m);}cables(p,8);}
function signsExtra(p){for(const[s,z,y,w,i,c]of[[-1,31,17,11,2,2],[1,8.5,24,10,20,0],[1,49,13,11,25,1],[-1,73,25,13,9,3],[1,87,30,12,30,4],[-1,95,15,10,14,1],[-1,10,30,12,27,4],[1,108,16,12,7,2]]){group='front';const F=frame([s*(X-.3),0,z],[-s,0,0]);board(F,-w/2,y,w,w*.36,i,NEON[c],4,1);}group='road';}
function trainsExtra(p){const R=rng(61);for(const s of[-1,1]){const x0=s<0?-150:ROAD,x1=s<0?-ROAD:150,c=chart([x0,-.1,76],[139,0,0],[0,0,-30],1.5);quad([x0,-.1,76],[139,0,0],[0,0,-30],{l:LAY.asphalt,ch:c,flat:1});for(let x=ROAD+3;x<140;x+=6)quad([s<0?-x-3:x,-.08,61.1],[3,0,0],[0,0,-.16],{l:LAY.plaster,t:1.2,ch:c});
  group='front';let x=X+15.8;for(let i=0;x<130;i++){const w=20+R()*12,h=34+R()*34,h2=30+R()*36,l=[LAY.redbrick,LAY.brick,LAY.plaster,LAY.concrete];plain([s<0?-x:x+w,0,78],[0,0,-1],w,h,l[R()*4|0],.7,R);plain([s<0?-x-w:x,0,44],[0,0,1],w,h2,l[R()*4|0],.7,R);if(i<2){const F=frame([s<0?-x:x+w,0,78],[0,0,-1]);board(F,3,9+R()*12,12,4.3,R()*36|0,NEON[R()*5|0],3.6);}x+=w+.5;}
  // the corner houses show windows to the side street too
  for(const[z,N]of[[78,[0,0,-1]],[44,[0,0,1]]])ends(s,z,N[2],38,R);group='road';}group='front';for(const s of[-1,1])ends(s,120,1,38,R);group='road';}
// the railway: high on pairs of legs, lamps under the deck
function trainsAbove(p){group='alt1';tube(p);group='alt0';const c={l:LAY.concrete,t:.8,d:1.5},m={...RUST,d:1};for(const[z0,z1,y0,y1]of[[55,64,46,48.4]]){const F=frame([150,0,z0],[0,0,-1]);F.box(0,300,y0,y1,-(z1-z0),0,c,'fbkt');for(const d of[0,1]){const G=d?frame([-150,0,z1],[0,0,1]):F;G.box(0,300,y1,y1+1.1,-.3,0,{l:LAY.paint,t:.7,d:1},'fkt');G.box(0,300,y0-.5,y0+.1,-.8,.35,{l:LAY.rust,t:.8,d:1},'ftb');for(let a=5;a<300;a+=lod?10:5)G.box(a,a+.4,y0,y1+1.1,0,.35,{l:LAY.rust,t:.7,d:1},'flr');}
  for(const x of[-134,-104,-74,-44,-20,20,44,74,104,134])for(const z of[56.6,62.4]){const G=frame([x+1.1,0,z-1.1],[0,0,-1]);G.box(0,2.2,0,y0,-2.2,0,c,'flrk');G.box(-.4,2.6,y0-1.6,y0,-2.6,.4,c,'flrkb');G.box(-.25,2.45,0,1.2,-2.45,.25,{l:LAY.paint,t:.8,tc:[2.4,1.4,.3],d:2},'flrkt');}
  for(let x=-130;x<=130;x+=13)frame([x+1,y0-.16,59],[0,0,-1]).box(0,2,0,.14,-.7,0,{l:LAY.sign,uv:WHITE1,e:[26,21,13],d:2},'flrbk');lamps.push({kind:'bridge',p:[0,y0-.4,59.5],rgb:[9,7,4],w:20,h:.6});
  if(!lod)for(let x=-141;x<=141;x+=12){bar([x,y1,64.2],[x,y1+7,64.2],.12,4,m);bar([x,y1+6.6,64.2],[x,y1+6.6,55.4],.08,3,m);}for(const z of[57.4,61.6])wire([-149,y1+6.2,z],[149,y1+6.2,z],0,.035,DARK2,8);}
 group='above';cables(p,6,z=>z<38||z>84);}
// a glass pipe one walks through, on slanting legs; takes light from the air (it stands where the railway stands, so it is not in the bake)
function tube(p){const ch=NOCH2(),Y=52,Z=60,r=5.6,n=12,at=(x,a,q=r)=>[x,Y+Math.sin(a)*q,Z-Math.cos(a)*q],w=lod?20:10;for(let x=-150;x<150;x+=w){for(let i=0;i<n;i++){const a=i/n*6.2832-.2618,b=a+.5236,s=Math.sin(a+.2618),g=Math.abs(s)<.6,o=at(x+w,a),lit=(x/10*7+i*3)%5!==0;quads.push({o,U:sub(at(x,a),o),V:sub(at(x+w,b),o),m:g?lit?{l:LAY.sign,uv:WHITE1,e:[.42,.27,.55]}:{l:LAY.glass}:{l:LAY.paint,t:.9,tc:[.7,.8,1.2]},own:0,ch,lod,group});bar(at(x,a,r+.15),at(x,b,r+.15),.3,4,{...DARK,t:.6,ch});}}
 for(let i=0;i<n;i+=1){const a=i/n*6.2832-.2618;if(Math.abs(Math.sin(a))<.75)bar(at(-150,a,r+.1),at(150,a,r+.1),.12,3,{...DARK,t:.7,ch});}for(const s of[-1,1])for(const d of[-7,7]){for(const x of[19.4,52]){bar([s*x,0,Z+d*.5],[s*x,Y-r+.6,Z+d*.5],1.15,lod?6:10,{l:LAY.concrete,t:1.1,ch});frame([s*x+2,0,Z+d*.5-2],[0,0,-1]).box(0,4,0,1.3,-4,0,{l:LAY.paint,t:.8,tc:[2.4,1.4,.3],ch},'flrkt');}}for(const x of[-9,0,9])frame([x+1.6,Y-r-.3,Z-.5],[0,0,-1]).box(0,3.2,0,.16,-.6,0,{l:LAY.sign,uv:WHITE1,ch,e:[3,8,11]},'flrbk');}
const NOCH2=()=>PC.none=PC.none||chart([-9,.0,50],[18,0,0],[0,0,-6],1);
function train(z){const y=48.7,m={l:LAY.paint,t:.9,ch:NOCH},n=8,L=21;for(let i=0;i<n;i++){const x=-n*L/2+i*L,G=(o,N)=>frame(o,N);for(const d of[-1,1]){const F=G(d<0?[x+L-.6,y,z-1.45]:[x,y,z+1.45],[0,0,d]),w=L-.6;F.face(0,w,0,1.15,0,{...m,tc:[.5,1.1,1.6]});F.face(0,w,2.5,3.5,0,{...m,tc:[1.8,1.8,1.9]});F.face(0,w,1.15,2.5,-.06,{...DARK,ch:NOCH});for(let a=.5;a<w-1;a+=1.9)F.face(a,a+1.55,1.25,2.4,-.03,{l:LAY.room,ch:NOCH,uv:cell((a*7+i*3|0)%16,4),e:[5.4,4.6,3.2]});F.face(0,w,1.0,1.12,.02,{l:LAY.sign,uv:WHITE1,ch:NOCH,e:[.4,3.4,5]});}
  const F=frame([x+L-.6,y,z-1.45],[0,0,-1]);F.box(0,L-.6,3.4,3.55,-2.9,0,{...m,t:.5},'tb');F.box(0,L-.6,-.5,.1,-2.7,-.2,{...DARK,ch:NOCH},'fkb');for(const e of[0,1]){const E=frame(e?[x+L-.6,y,z+1.45]:[x,y,z-1.45],[e?1:-1,0,0]);E.face(-2.9,0,0,3.5,0,{...m,t:.5});E.face(0,2.9,0,3.5,0,{...m,t:.5});if(i===(e?n-1:0))for(const a of[.4,2.1])for(const q of[a,a-2.9])E.face(q,q+.45,.6,.95,.04,{l:LAY.sign,uv:WHITE1,ch:NOCH,e:e?[9,8.4,7]:[8,.5,.3]});}}}
// the harbour: quay, boxes, two cranes, black water, a ship at its lamps
function seaExtra(p){const R=rng(23),c=chart([-13.4,.055,LEN],[2,0,0],[0,0,-LEN],1);quad([-13.4,-3,LEN],[0,0,-LEN],[0,3.055,0],{l:LAY.concrete,t:.5,d:1});quad([13.4,-3,0],[0,0,LEN],[0,3.055,0],{l:LAY.concrete,t:.5,d:1});for(let z=0;z<LEN;z+=30)quad([13.4,-1.4,z+30],[248.6,0,0],[0,0,-30],{l:LAY.glass,ch:chart([13.4,-1.4,z+30],[29,0,0],[0,0,-30],.8),t:1});for(let z=0;z<LEN;z+=30)quad([-262,-1.4,z+30],[248.6,0,0],[0,0,-30],{l:LAY.glass,ch:chart([-42.4,-1.4,z+30],[29,0,0],[0,0,-30],.8),t:1});for(const z of[34,88])for(const x of[-15.6,-36])for(const d of[-9,9])frame([x+1.7,-3,z+d-1.7],[0,0,-1]).box(0,3.4,0,3.6,-3.4,0,{l:LAY.concrete,t:.7,d:1},'flrkt');
 for(const s of[-1,1]){const F=frame([s*13.1,0,s<0?LEN:0],[-s,0,0]),r={l:LAY.paint,t:.8,d:1.5};for(let a=1;a<LEN;a+=lod?6:3)bar(F.P(a,0,0),F.P(a,1.15,0),.05,4,{...DARK2,ch:c});for(const h of[.6,1.15])bar(F.P(0,h,0),F.P(LEN,h,0),.05,4,{...DARK2,ch:c});for(let a=8;a<LEN;a+=14)bar(F.P(a,0,.5),F.P(a,.7,.5),.28,lod?5:9,{l:LAY.paint,t:.4,d:2});
  for(let a=6;a<LEN;a+=12){F.box(a-.16,a+.16,1.15,1.5,-.16,.16,{l:LAY.sign,uv:WHITE1,e:[20.5,14,7],d:4},'flrtbk');lamps.push({kind:'lamp',p:F.P(a,1.6,0),rgb:[5,3.4,1.7],w:.4,h:.4});}}   // a lamp on every fourth post, mirrored in the water
 // where the water ends: a wall of stone with fenders, a rail and lamps along the shore
 for(const s of[-1,1])for(const[z,d]of[[LEN-.02,-1],[.02,1]]){const f=frame([d<0?(s<0?-13.4:173.4):(s<0?-173.4:13.4),-3,z],[0,0,d]),ch=c,k={l:LAY.concrete,t:.9,ch};f.box(0,160,0,3.6,0,.9,k,'ft');bar(f.P(0,4.6,.5),f.P(160,4.6,.5),.06,4,{...DARK2,ch});for(let a=4;a<160;a+=lod?16:8){f.box(a,a+.5,.4,3.2,.9,1.3,{...DARK2,ch},'flrt');bar(f.P(a,3.6,.5),f.P(a,6.4,.5),.09,4,{...DARK2,ch});f.box(a-.28,a+.28,6.4,6.95,.22,.78,{l:LAY.sign,uv:WHITE1,ch,e:[9,6.4,3.2]},'flrbt');}}
 // boats at their moorings, lamps on, and posts in the water
 for(const[x,z,L]of[[-22,14,11],[-27,62,14],[-20,108,9],[22,8,10],[25,34,15],[21,62,9],[29,78,13],[22,112,11]]){const f=frame([x+1.9,0,z],[0,0,-1]),b={l:LAY.paint,t:.8,tc:[[2.2,.5,.4],[.5,1,1.9],[1.7,1.7,1.7]][(z>>1)%3],d:1.5};f.box(0,3.8,-1.5,.5,-L,0,b,'flrkt');f.box(.5,3.3,.5,2.9,-L*.62,-L*.22,{l:LAY.plaster,t:1.2,d:1.5},'flrkt');for(const s of[-1,1])frame([x+s*1.42,0,s<0?z+L*.6:z+L*.24],[s,0,0]).face(s<0?-L*.36:-L*.36,0,1.5,2.4,.03,{l:LAY.sign,uv:WHITE1,d:2,e:[3.4,2.5,1.3]});f.face(.8,3,1.5,2.5,-L*.22+.03,{l:LAY.sign,uv:WHITE1,d:2,e:[3.4,2.5,1.3]});bar([x,2.9,z+L*.4],[x,6,z+L*.4],.07,4,DARK2);f.box(1.7,2.1,6,6.4,-L*.4-.2,-L*.4+.2,{l:LAY.sign,uv:WHITE1,d:4,e:[20.5,17,11]},'flrtbk');lamps.push({kind:'lamp',p:[x,6,z+L*.4],rgb:[6,5,3],w:.4,h:.4});for(const q of[-2.5,L+2])bar([x-1,-3,z+q],[x-1,1.6,z+q],.3,6,{l:LAY.rust,t:.7,d:1});}
 // the ship
 const S=frame([-46,0,117],[1,0,0]),h={l:LAY.paint,t:.8,tc:[1.7,.45,.35],d:.6};S.box(0,112,-1.4,5.4,-13,0,h,'flrt');S.box(0,112,-1.4,.2,0,.06,{l:LAY.paint,t:.3,d:.6},'f');const C=[[2.6,.5,.3],[.4,1.1,2.2],[.5,1.6,.9],[2.4,1.4,.3],[1.4,1.4,1.4]];for(let a=30;a<106;a+=12.6)for(let j=0;j<4;j++)for(let k=0,n=1+(R()*3|0);k<n;k++)S.box(a,a+12.1,5.4+k*2.6,7.95+k*2.6,-3.6-j*2.75,-1-j*2.75,{l:LAY.paint,t:.8,tc:C[R()*5|0],d:.6},'flrt');
 S.box(8,22,5.4,27,-11.5,-2,{l:LAY.plaster,t:1.3,d:1},'flrt');const w=chart(S.P(8,7.4,-1.9),mul(S.A,14),[0,19,0],1);for(let k=0;k<5;k++)for(let i=0;i<5;i++)if(R()<.75)S.face(9+i*2.6,10.7+i*2.6,9+k*3.5,10.6+k*3.5,-1.95,{l:LAY.sign,uv:WHITE1,ch:w,e:[3.6,2.7,1.5]});for(const a of[3,24,60,100]){bar(S.P(a,7,-3),S.P(a,31,-3),.2,4,{...DARK2,d:.6});S.box(a-.7,a+.7,31,31.6,-3.6,-2.4,{l:LAY.sign,uv:WHITE1,d:1,e:[24,20,13]},'flrbt');}lamps.push({kind:'bridge',p:[-48,22,60],rgb:[9,7,4],w:40,h:6});}
function seaAbove(p){group='alt1';silos(p);group='alt0';gantry(34,[1.15,.95,.72]);gantry(88,[.72,.85,.95]);group='above';}
// every second time the harbour has other machines: a covered belt high over the street, silos, a light tower at the water
function silos(p){const ch=NOCH2(),c={l:LAY.concrete,t:1,ch},w={l:LAY.plaster,t:1.5,ch},r={l:LAY.paint,t:.9,tc:[2.6,.45,.35],ch},d={...DARK,ch},n=lod?8:14;
 for(let i=0;i<6;i++){const x=-42-(i%2)*9.4,z=78+(i>>1)*9.4;bar([x,-2,z],[x,38,z],4.6,n,c);bar([x,38,z],[x,39,z],4.9,n,d);bar([x,39,z],[x,42,z],1.2,6,d);}
 const A=[-46,58,84],B=[19,46.5,40],q=t=>add(A,sub(B,A),t);truss(add(A,[0,1.2,0]),add(B,[0,1.2,0]),3.4,.2,3.2,{l:LAY.paint,t:1,tc:[2.4,1.5,.3],ch});bar(add(A,[0,1.4,0]),add(B,[0,1.4,0]),1.25,8,{l:LAY.shutter,t:.7,ch});for(let i=1;i<14;i++){const g=q(i/14),F=frame([g[0]+.5,g[1]-.75,g[2]],[0,0,-1]);F.box(0,1,0,.2,-.6,0,{l:LAY.sign,uv:WHITE1,ch,e:[12,8,3.4]},'flrbk');}
 // the belt stands on lattice masts, two in the water and one on each kerb, each on its own block
 for(const t of[.02,.33,.47,.985]){const g=q(t),b=[g[0],0,g[2]];truss([b[0],-1,b[2]],[b[0],g[1]-.6,b[2]],2.6,.24,3,{l:LAY.paint,t:1,tc:[2.4,1.5,.3],ch});frame([b[0]+2.4,-3,b[2]-2.4],[0,0,-1]).box(0,4.8,0,4.2,-4.8,0,c,'flrkt');}
 for(let k=0;k<7;k++)bar([-24,k*7.4-1.5,18],[-24,k*7.4+5.9,18],3.5-k*.24,n,k%2?r:w);bar([-24,50.3,18],[-24,51,18],3.6,n,d);bar([-24,51,18],[-24,54.4,18],1.7,8,{l:LAY.sign,uv:WHITE1,ch,e:[11,9.4,6.4]});bar([-24,54.4,18],[-24,55.4,18],2.3,n,r);}
function siteExtra(p){const R=rng(77);group='front';ends(-1,0,-1,30,R);ends(1,0,-1,42,R);shell(-1,8,54,13,R);shell(1,50,100,10,R);group='road';for(const[s,z]of[[-1,58],[1,46],[1,104]])for(let i=0;i<4;i++){const F=frame([s*13.4,.055,z+i*1.1],[-s,0,0]);F.box(0,.9,0,.9,-.6,.3,{l:LAY.concrete,t:.8,d:2},'flrtk');}}
function siteAbove(p){crane(-1,61,74,46);crane(1,42,92,52);cables(p,4,z=>z>100);}
// the square: houses far back, stones, stalls with lamps; over the road stands the landmark
function squareExtra(p){const R=rng(41);for(const s of[-1,1]){const x0=s<0?-49:X+1,c=chart([x0,.05,112],[31,0,0],[0,0,-104],2);quad([x0,.05,112],[31,0,0],[0,0,-104],{l:LAY.slabs,ch:c,flat:1});
  group='front';for(const[z,N]of[[8,[0,0,1]],[112,[0,0,-1]]]){const F=plain([(s<0)===(N[2]>0)?s*49:s*X,0,z],N,32,44+R()*12,[LAY.redbrick,LAY.plaster][R()*2|0],.75,R,.45);board(F,8,16,16,5.8,R()*36|0,NEON[R()*5|0],3.6);}group='road';
  for(let i=0;i<9;i++){const z=16+i*11,x=s*(21+(i*7)%5+(i%2)*13);if(Math.abs(z-60)<22&&Math.abs(x)<30)continue;const F=frame([x,.05,z],[-s,0,0]),t=NEON[R()*5|0],g={l:LAY.paint,t:.7,d:2};F.box(0,4,0,1,-2,0,g,'flrtk');F.face(0,4,1,2.5,-1.6,{l:LAY.room,uv:cell(R()*16|0,4),e:[5,3.7,2.1],d:2});for(const a of[.05,3.95])bar(F.P(a,1,-.1),F.P(a,2.7,-.1),.05,4,DARK2);F.box(-.3,4.3,2.6,2.8,-2.3,.8,{l:LAY.paint,t:.9,tc:mul(t,2),d:2},'flrtbk');F.box(-.3,4.3,2.62,2.76,.8,.86,{l:LAY.sign,uv:WHITE1,e:mul(t,6),d:3},'f');lamps.push({kind:'shop',p:F.P(2,2,.8),rgb:[4,3,1.7],w:4,h:2});}
  for(let i=0;i<6;i++){const p=[s*31,0,14+i*18.4];bar(p,add(p,[0,7,0]),.11,lod?4:7,DARK2);const F=frame([p[0]-.2,7,p[2]-.2],[0,0,-1]);F.box(-.4,0,0,.4,-.4,0,{l:LAY.sign,uv:WHITE1,e:[20.5,16,11],d:3},'flrtbk');lamps.push({kind:'lamp',p:add(p,[0,7,0]),rgb:[12,8,4],w:.7,h:.7});}}}
// landmark 1: a steel tower that stands over the road on four legs, 168 m, lamps along its edges, a ball of light
function lattice(p){const Z=60,m={l:LAY.rust,t:1.3,ch:NOCH},e={l:LAY.sign,uv:WHITE1,ch:NOCH,e:[.7,1.7,1.5]},N=11,H=k=>k<8?k*11:88+(k-8)*13,w=k=>k<=4?22-k*1.3:k<=8?16.8-(k-4)*2.7:4.8,at=(k,c)=>{const q=[[-1,-1],[1,-1],[1,1],[-1,1]][c%4],a=w(k);return[q[0]*Math.max(a,k<4.5?0:0),H(k),Z+q[1]*a*.72];};
 for(let c=0;c<4;c++)for(let k=0;k<N;k++){const a=at(k,c),b=at(k+1,c),r=k<4?1.1:k<8?.75:.4;bar(a,b,r,5,m);const o=[Math.sign(a[0])*1.25,0,Math.sign(a[2]-Z)*1.25];bar(add(a,o),add(b,o),k<8?.24:.16,3,e);const across=c%2===0;if(across&&H(k)<50)continue;const a2=at(k,c+1),b2=at(k+1,c+1);bar(a,b2,.32,4,m);bar(a2,b,.32,4,m);bar(b,b2,.42,4,m);}
 for(const x of[-22,22])for(const z of[-1,1]){const k=w(0),F=frame([Math.sign(x)*k+3,0,Z+z*k*.72-3],[0,0,-1]);F.box(0,6,-.2,1.6,-6,0,{l:LAY.concrete,t:.8,ch:NOCH},'flrkt');F.box(.8,5.2,1.6,3,-5.2,-.8,{l:LAY.concrete,t:.65,ch:NOCH},'flrkt');}
 // arch under the first floor, floor with windows, ball, mast
 for(const d of[-1,1])for(let i=0;i<12;i++){const q=i=>{const a=i/12*Math.PI;return[-Math.cos(a)*13.5,41+Math.sin(a)*11,Z+d*8.4];};bar(q(i),q(i+1),.5,4,m);bar(add(q(i),[0,.8,d*.4]),add(q(i+1),[0,.8,d*.4]),.18,3,e);}
 for(const[y,a,h]of[[55,14.7,4]])for(const[o,n]of[[[a,y,Z-a*.72],[0,0,-1]],[[-a,y,Z+a*.72],[0,0,1]],[[-a,y,Z-a*.72],[-1,0,0]],[[a,y,Z+a*.72],[1,0,0]]]){const F=frame(o,n),W=n[2]?2*a:2*a*.72;F.box(0,W,0,h,-1,0,{l:LAY.room,ch:NOCH,uv:cell(6,4),e:[4.6,3.2,1.6]},'f');F.box(-.6,W+.6,h,h+.9,-1,.7,m,'ftb');F.box(-.6,W+.6,-.9,0,-1,.7,m,'ftb');}
 // the disc: a restaurant round the shaft, two rows of windows, a rim of light
 {const y=106,n=24,Q=[[4.9,-9],[15,-2.2],[19,0],[19,3.6],[16.5,4.4],[16.5,7.6],[9,10.5],[4.9,11]],q=(i,j)=>[Math.cos(i/n*6.2832)*Q[j][0],y+Q[j][1],Z+Math.sin(i/n*6.2832)*Q[j][0]];for(let j=0;j+1<Q.length;j++)for(let i=0;i<n;i++){const P=[q(i+1,j),q(i,j),q(i,j+1),q(i+1,j+1)],lit=j===2||j===4;quads.push({o:P[0],U:sub(P[1],P[0]),V:sub(P[3],P[0]),P4:P,m:lit?{l:LAY.room,ch:NOCH,uv:cell((i*5+j)%16,4),e:[4.4,3.2,1.9]}:{l:LAY.paint,t:.8,ch:NOCH},own:0,ch:NOCH,lod,group});}for(let i=0;i<n;i++){const a=q(i,2),b=q(i+1,2);bar(add(a,[0,-.3,0]),add(b,[0,-.3,0]),.32,4,{...e,e:[7,1.6,3.4]});}}
 const top=H(N),n=10;for(let j=0;j<5;j++)for(let i=0;i<n;i++){const q=(i,j)=>{const a=i/n*6.2832,b=(j/5-.5)*Math.PI;return[Math.cos(a)*Math.cos(b)*4.2,top+3+Math.sin(b)*4.2,Z+Math.sin(a)*Math.cos(b)*4.2];},o=q(i+1,j);quads.push({o,U:sub(q(i,j),o),V:sub(q(i+1,j+1),o),P4:[o,q(i,j),q(i,j+1),q(i+1,j+1)],m:{...e,e:[9,2.2,3.6]},own:0,ch:NOCH,lod,group});}bar([0,top+7,Z],[0,top+36,Z],.35,4,m);glow([0,top+36,Z],1.2,[9,.4,.2]);}
// landmark 2: a house with a gate 40 m wide, a ring of light hangs in it
function gate(p){const Z=60,R=rng(88),t={l:LAY.concrete,ch:NOCH,t:.62},c={l:LAY.concrete,t:.5,ch:NOCH};const B=(x0,x1,y0,y1,d,m,fs='flrtbk')=>frame([x1,0,Z-d],[0,0,-1]).box(0,x1-x0,y0,y1,-2*d,0,m,fs);for(const s of[-1,1]){const a=s<0?-42:20,b=a+22;B(a,b,0,112,13,t);panes(frame([b,0,Z-13],[0,0,-1]),NOCH,22,3,111,R,.5,.6);panes(frame([a,0,Z+13],[0,0,1]),NOCH,22,3,111,R,.5,.6);panes(frame([s*19.86,0,s<0?Z+13:Z-13],[-s,0,0]),NOCH,26,3,90,R,.4,.6);for(let i=0;i<=3;i++)B(a+i*7.2-.3+.2,a+i*7.2+.5,0,114,13.6,c);B(a-1,b+1,112,115,14,c);const x=s*20.2;for(const d of[-13.7,13.7])frame([x+.4,0,Z+d],[0,0,Math.sign(d)]).box(-.12,.12,60,88,-.1,.25,{l:LAY.sign,uv:WHITE1,ch:NOCH,e:[.3,1.6,2.2]},'flr');}
 B(-20,20,92,112,11,t);B(-20.5,20.5,90,92,12,c);B(-20.5,20.5,112,114.5,12,c);for(const d of[-1,1]){const F=frame([d<0?17:-17,96,Z+d*11.1],[0,0,d]);for(let a=1;a<33;a+=2.3)F.face(a,a+1.9,3,7.6,.3,{l:LAY.room,ch:NOCH,uv:cell((a*3|0)%16,4),e:[3.6,2.2,3.4]});}
 const n=28,r=15,y=70;for(let i=0;i<n;i++)for(const d of[-.9,.9]){const P=i=>[Math.cos(i/n*6.2832)*(r-.4),y+Math.sin(i/n*6.2832)*(r-.4),Z+d];bar(P(i),P(i+1),1.15,5,{l:LAY.rust,t:.6,ch:NOCH});}for(const[q,w,e]of[[r-1.7,.22,[2.6,.5,1.6]]])for(let i=0;i<n;i++){const P=i=>[Math.cos(i/n*6.2832)*q,y+Math.sin(i/n*6.2832)*q,Z];bar(P(i),P(i+1),w,5,{l:LAY.sign,uv:WHITE1,ch:NOCH,e});}for(const x of[-7,7])wire([x,90,Z],[x,y+13.4,Z],0,.14,{...DARK,ch:NOCH},2);for(const s of[-1,1])for(const[y0,y1]of[[y,y],[y+9,y+18],[y-9,y-15]]){const q=Math.sqrt(Math.max(1,15.6*15.6-(y0-y)*(y0-y)));bar([s*q,y0,Z],[s*20,y1,Z],.45,5,{...c,t:.8});}for(let h=14;h<112;h+=14)for(const s of[-1,1]){const a=s<0?-42.4:19.6;B(a,a+22.8,h-.5,h,13.4,{...c,t:.8},'flrtbk');}glow([-31,116,Z],1.2,[9,.4,.2]);glow([31,116,Z],1.2,[9,.4,.2]);}

// houses of a piece: [kind out of HOUSES, side, from, to, storeys, others]
const row=q=>q.map(([i,s,z0,z1,n,o],j)=>{const b=HOUSES[i],c=(i*3+j*5)%32;return{...b,s,z0,z1,n,back:0,signs:[[.12+.5*((j*7)%3)/3,8+j%3*3,9-j%3,1.5,c,j%5,5.5],...(z1-z0>15?[[.86,16+j%4*2,7,1.3,(c+9)%32,(j+2)%5,5]]:[])],...(b.roof?{roof:[(b.roof[0]+j*11)%36,(j+1)%5]}:{}),...o};});
const PIECES=[
 {name:'signs',zebra:[43],bars:[55,84],houses:HOUSES.map((b,i)=>({...b,n:Math.round(b.n*1.12)+2,signs:[...b.signs,[(.3+i*.23)%.8+.1,24+i%3*3,10,2,(i*5+3)%32,(i+2)%5,5]]})),above:signsAbove,extra:signsExtra},
 {name:'trains',zebra:[40,82],cross:1,open:[[-1,44,78],[1,44,78]],low:(s,z)=>z>28&&z<80,above:trainsAbove,extra:trainsExtra,houses:row([[7,-1,0,22,10],[2,-1,22,44,11],[9,-1,78,99,11],[1,-1,99,120,12],[4,1,0,19,12],[5,1,19,44,11],[8,1,78,96,13],[6,1,96,120,10]])},
 {name:'harbour',zebra:[],sea:1,open:[[-1,-5,125],[1,-5,125]],low:()=>true,above:seaAbove,extra:seaExtra,houses:[]},
 {name:'site',zebra:[64],bars:[8,37],open:[[-1,8,54],[1,50,100]],low:(s,z)=>s<0?z<56:z>34&&z<100,above:siteAbove,extra:siteExtra,houses:row([[0,-1,0,8,8],[8,-1,68,86,12],[0,-1,86,103,9],[10,-1,103,120,11],[1,1,0,18,13],[7,1,18,38,8],[2,1,100,120,10]])},
 {name:'square',zebra:[10,110],mark:1,open:[[-1,8,112],[1,8,112]],deep:52,above:()=>{},extra:squareExtra,houses:row([[0,-1,0,7.5,10],[4,-1,8,40,9,{back:32}],[3,-1,40,76,7,{back:32}],[1,-1,76,112,10,{back:32}],[5,-1,112.5,120,10],[2,1,0,7.5,11],[9,1,8,38,9,{back:32}],[8,1,38,72,11,{back:32}],[11,1,72,112,9,{back:32}],[10,1,112.5,120,9]])}];

// second depth: towers behind the first row; third: the far city, simple blocks (group far, stands still around the camera)
function towers(p){const R=rng(7+p.k*31);for(const s of[-1,1])for(let z=1;z<LEN-8;){if(p.low&&p.low(s,z)){z+=8;continue;}const w=16+R()*14,h=62+R()*58,x=X+(p.deep||17)+R()*9,z1=Math.min(z+w,LEN),F=frame([s*x,0,s<0?z1:z],[-s,0,0]),W=z1-z,m={l:LAY.far,d:.6,t:.7+.6*R(),e:[.9,.75,.55]};F.box(0,W,20,h,-20,0,m,'flrt');for(let i=0;i<=W/5;i++)F.box(Math.min(i*5,W-.5),Math.min(i*5,W-.5)+.5,20,h+1.5,0,.7,{l:LAY.concrete,t:.4,d:.6},'flrt');if(R()<.6)F.box(W*.2,W*.8,h,h+9,-14,-3,m,'flrt');bar(F.P(W*.5,h,-8),F.P(W*.5,h+22,-8),.25,4,DARK2);z=z1+2+R()*5;}}
// a far tower: foot, one or two steps back, ribs, a crown with its own lamps, a mast; windows come with the surface
function tower(x,z,w,d,h,N,R){const F=frame([x,0,z],N),t=.55+.7*R(),e=mul(R()<.3?[.62,.80,1]:[1,.72,.46],1.5+1.9*R()),m={l:LAY.far,ch:NOCH,t,e},st={l:LAY.concrete,t:.45,ch:NOCH},steps=h>90?1+(R()*2.6|0):R()*2|0;let a=0,b=w,y=0,back=0;
 for(let k=0;k<=steps;k++){const y1=k===steps?h:h*(.45+.38*(k+R()*.6)/(steps+1));F.box(a,b,y,y1,-d+back,-back,m,'flr');F.box(a-.5,b+.5,y1-1.4,y1,-d+back-.5,-back+.5,st,'flrt');if(k<steps){const c=(b-a)*(.07+.10*R());a+=c;b-=c;back+=d*.09;y=y1;}}
 const c=(a+b)/2,k=R();if(k<.30)F.box(a+1,b-1,h-3.4,h-2.2,-back,-back+.7,{l:LAY.sign,uv:WHITE1,ch:NOCH,e:mul(NEON[R()*5|0],1.6)},'flr');else if(k<.5)F.box(c-(b-a)*.22,c+(b-a)*.22,h,h+7+8*R(),-d*.7,-d*.3,{...m,t:t*.8},'flr');
 if(R()<.55){const q=14+30*R();bar(F.P(c,h,-d/2),F.P(c,h+q,-d/2),.35,3,{...DARK,ch:NOCH});F.box(c-.5,c+.5,h+q,h+q+1,-d/2-.5,-d/2+.5,{l:LAY.sign,uv:WHITE1,ch:NOCH,e:[9,.4,.2]},'flr');}
 if(R()<.16){const q=(b-a)*.5;F.box(c-q/2,c+q/2,h*.55,h*.55+q*1.5,-back,-back+1,{l:LAY.sign,uv:signUV(1,R()*16|0),ch:NOCH,e:mul(NEON[R()*5|0],2.2)},'f');}}
function far(p){const R=rng(12+p.k*7);NOCH=chart([0,300,60],[1,0,0],[0,0,-1],2);for(let i=0;i<26;i++){const s=i%2?1:-1,z=R()*(LEN-30),w=18+R()*26,sea=p.sea,x=(sea?150:X+46)+R()*(sea?150:230),h=sea?14+R()*46:44+Math.pow(R(),1.6)*200;tower(s*x,s<0?z+w:z,w,w*(.7+.5*R()),h,[-s,0,0],R);}
 if(p.mark){group='mark0';lattice(p);group='mark1';gate(p);}if(p.cross){group='train0';train(57.4);group='train1';train(61.6);}}

// ---- five pieces, one behind the other
PIECES.forEach((p,k)=>{PC=p={...p,k,wire:null,none:null};const q0=quads.length,c0=charts.length,l0=lamps.length,p0=parked.length;byKey.clear();
 for(lod=0;lod<2;lod++){const L=lamps.length;group='front';p.houses.forEach((b,i)=>house({...b,seed:i*37+11+k*503}));group='road';street(p);p.extra(p);group='above';p.above(p);group='back';towers(p);if(lod)lamps.length=L;}
 lod=1;group='far';far(p);
 const Z=k*LEN,up=v=>{v[2]+=Z;};for(let i=q0;i<quads.length;i++){const q=quads[i];q.o=[q.o[0],q.o[1],q.o[2]+Z];q.pc=k;if(q.P4)q.P4=q.P4.map(v=>[v[0],v[1],v[2]+Z]);}for(let i=c0;i<charts.length;i++)charts[i].o=[charts[i].o[0],charts[i].o[1],charts[i].o[2]+Z];for(let i=l0;i<lamps.length;i++)up(lamps[i].p=lamps[i].p.slice());for(let i=p0;i<parked.length;i++)parked[i].z+=Z;});

// ---- places in the atlas: rows, tallest first
charts.sort((a,b)=>b.h-a.h||b.w-a.w);let cx=0,cy=0,rh=0;for(const c of charts){if(c.w>ATLAS)c.w=ATLAS;if(cx+c.w>ATLAS){cx=0;cy+=rh;rh=0;}if(!rh)rh=c.h;c.x=cx;c.y=cy;cx+=c.w;}const used=cy+rh;if(used>ATLAS)console.error('LIVE.world: atlas too small, rows',used);
// ---- meshes = group x lod x cell of 30 m, fronts left and right apart: beside the eye they are out of the picture
// the far street bends (draw.js, only corners move): what is longer than a cell is cut where the cells meet, else gaps open beside it
const cutUp=q=>{if(q.P4||q.W!==undefined||q.m.uv||q.m.t2)return[q];const k=Math.abs(q.V[2])>30.1&&Math.abs(q.V[0])+Math.abs(q.V[1])<.01?'V':Math.abs(q.U[2])>30.1&&Math.abs(q.U[0])+Math.abs(q.U[1])<.01?'U':0;if(!k)return[q];const L=q[k][2],a=q.o[2],T=[0];for(let z=Math.ceil((Math.min(a,a+L)+.01)/CELL)*CELL;z<Math.max(a,a+L)-.01;z+=CELL)T.push((z-a)/L);T.sort((x,y)=>x-y);T.push(1);return T.slice(1).map((t,i)=>({...q,o:[q.o[0],q.o[1],a+L*T[i]],[k]:mul(q[k],t-T[i])}));};
const sets=new Map();for(const q of quads.flatMap(cutUp)){const z=q.o[2]+(q.U[2]+q.V[2])/2,k=/far|mark|train/.test(q.group)?q.group+' 1 '+q.pc*4:q.group+' '+q.lod+' '+Math.max(q.pc*4,Math.min(q.pc*4+3,Math.floor(z/CELL)))+(q.group==='front'?q.o[0]<0?' l':' r':'');(sets.get(k)||sets.set(k,[]).get(k)).push(q);}
const meshes=[];for(const[k,Q]of sets){const[name,l,c]=k.split(' '),nv=Q.reduce((a,q)=>a+(q.W===null?3:4),0),F=j=>new Float32Array(nv*j),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],g={name,lod:+l,z0:c*CELL,z1:(+c+(/far|mark|train/.test(name)?4:1))*CELL,cut:/far|mark|train/.test(name)?undefined:name==='back'?10:name==='front'?56:40,box:[lo,hi],pos:F(3),nor:F(3),tan:F(4),uv:F(2),uv2:F(2),layer:F(1),emit:F(3),tint:F(3),idx:new Uint32Array(Q.reduce((a,q)=>a+(q.W===null?3:6),0))};let v=0,i=0;
 for(const q of Q){let{o,U,V,m}=q;if(q.P4){U=sub(q.P4[1],q.P4[0]);if(len(U)<1e-4)U=sub(q.P4[2],q.P4[3]);V=sub(q.P4[3],q.P4[0]);if(len(V)<1e-4)V=sub(q.P4[2],q.P4[1]);}const n=nrm(cross(U,V)),t=nrm(U),b=cross(n,t),T=TILE[m.l],C=q.ch,CU=dot(C.U,C.U),CV=dot(C.V,C.V),v0=v,tc=m.tc||[1,1,1];
  // corners; W given: a fan of four round o; W null: a triangle
  for(const s of q.W===undefined?[[0,0],[1,0],[1,1],[0,1]]:q.W===null?[[0,0],[1,0],[0,1]]:[[0,0],[1,0],0,[0,1]]){const ci=v-v0,p=q.P4?q.P4[ci]:s?add(add(o,U,s[0]),V,s[1]):add(o,q.W),d=sub(p,C.o),cs=Math.max(0,Math.min(1,dot(d,C.U)/CU)),ct=Math.max(0,Math.min(1,dot(d,C.V)/CV)),x=(C.x+.5+cs*(C.w-1))/ATLAS;
   for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[a]);hi[a]=Math.max(hi[a],p[a]);g.tint[v*3+a]=((s&&s[1]&&m.t2)||m.t||1)*tc[a];}
   g.pos.set(p,v*3);g.nor.set(q.ns?q.ns[ci]:n,v*3);g.tan.set([...t,q.thin||1],v*4);g.uv.set(m.uv?[s[0]?m.uv[0]:m.uv[2],s[1]?m.uv[3]:m.uv[1]]:[dot(p,t)/T,dot(p,b)/T],v*2);g.uv2.set([q.own?x:-x,(C.y+.5+ct*(C.h-1))/ATLAS],v*2);g.layer[v]=m.l;if(m.e)g.emit.set(m.e,v*3);v++;}
  const I=q.W===null?[v0,v0+1,v0+2]:[v0,v0+1,v0+2,v0,v0+2,v0+3];g.idx.set(I,i);i+=I.length;}
 meshes.push(g);}
return{len:ALL,atlas:ATLAS,cell:CELL,used,meshes,charts,lamps,parked,open:PIECES.map(p=>p.open||[]),bars:PIECES.map(p=>p.bars),
 pick(z,seen){const out=[],k0=Math.floor(z/ALL);for(let k=k0-1;k<=k0+1;k++){const turned=0;for(const m of meshes){if(/far|mark|train/.test(m.name))continue;const a=k*ALL+(turned?ALL-m.z1:m.z0),d=Math.max(a-z,z-a-CELL,0);if(a+CELL<z-4||a>z+330||m.lod!==(d<m.cut?0:1))continue;const x={m,off:[k*ALL,turned]};if(!seen||seen(x))out.push(x);}}for(const m of meshes)if(m.name==='far')out.push({m,off:[k0*ALL,0]});return out;}};};
if(typeof module!=='undefined')module.exports=LIVE;
})();
