// LIVE.world(gl): 120 m of the avenue as real shapes, made by code (?live=1). Metres, x right, y up, z forward. gl = null gives the numbers only (for a light program in node).
//   meshes: {name, lod, z0, z1, box, first, count}: all lie in ONE vertex array (w.vao), gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first*4)
//   attributes: 0 position 3f | 1 normal | 2 tangent (bitangent = cross(normal, tangent)) | 3 uv, ready for texture(ARRAY, vec3(uv, layer)) | 4 uv2 for the light atlas | 5 x = layer, y = 1: own place in the atlas, 0: takes the light of the wall it hangs on
//               6 tint, times 2 | 7 emission: light given off = em.rgb * colour of the texture. Outside of a triangle: cross(b-a, c-a) by the formula points along the normal
//   charts: every place of the atlas is one flat piece: texel (i, j) of a chart lies at o + U*i/(w-1) + V*j/(h-1), normal n; x, y, w, h in texels of ATLAS
//   pick(eye z) = what to draw: near cells full, far cells simple, neighbours by off = [z, turned]: turned = half a turn about (0, 60), so 120 m do not repeat at once
(function(){
const LIVE=window.LIVE=window.LIVE||{},LEN=120,ATLAS=1024,X=17,ROAD=11,CELL=30;
// layers of LIVE.surf, metres of one tile, mean brightness (for light that bounces)
const LAY=LIVE.LAY={asphalt:0,brick:1,redbrick:2,concrete:3,plaster:4,paint:5,rust:6,glass:7,slabs:8,shutter:9,room:10,sign:11,far:12};
LIVE.TILE=[3,1.9,1.4,3,3,2.4,2,2.6,3,1.6,1,1,28];
LIVE.ALB=[[.07,.07,.068],[.045,.03,.026],[.30,.13,.06],[.26,.25,.23],[.36,.32,.26],[.16,.17,.18],[.16,.075,.035],[.03,.035,.04],[.20,.195,.185],[.20,.21,.21],[.30,.26,.21],[.4,.4,.4],[.06,.06,.065]];
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

LIVE.world=gl=>{
const quads=[],charts=[],byKey=new Map(),lamps=[];let lod=0,group='front';
// ---- pieces. o: {l: layer, t: tint (1 = as is), t2: tint at the far end of V, e: emission, ch: chart to borrow, d: texels a metre, uv: [u0,v0,u1,v1]}
const chart=(o,U,V,d)=>{const k=[...o,...U,...V].map(v=>Math.round(v*200)).join();let c=byKey.get(k);if(!c){c={o,U,V,n:nrm(cross(U,V)),w:Math.max(2,Math.ceil(len(U)*d)+1),h:Math.max(2,Math.ceil(len(V)*d)+1),x:0,y:0};byKey.set(k,c);charts.push(c);}return c;};
const quad=(o,U,V,m)=>{quads.push({o,U,V,m,own:m.ch?m.flat?1:0:1,ch:m.ch||chart(o,U,V,m.d||4),lod,group});};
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
const wire=(a,b,sag,r,m,n=10)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,p=add(a,sub(b,a),t);p[1]-=sag*4*t*(1-t);P.push(p);}pipe(P,r,3,m);};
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
 F.box(a+w*.5-.25,a+w*.5+.25,y1-.12,y1-.02,-rev-1.5,-rev-1,{l:LAY.sign,ch,uv:[.001,.001,.01,.01],e:e(9)},'fblr');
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
function blade(F,a,y0,h,w,i,col,p){const P=F.P,t=.28,uv=cell(i,4),b=.09,m={l:LAY.paint,t:.35,d:3};F.box(a-t/2,a+t/2,y0,y0+h,.5,.5+w,m,'ftb');const N=F.N,A=F.A,H=[0,h,0];
 for(const s of[-1,1]){const o=P(a+s*t/2,y0,s<0?.5:.5+w),U=mul(N,s<0?w:-w);quad(o,U,H,m);const Ui=mul(N,(s<0?1:-1)*(w-2*b));quad(add(add(add(o,nrm(U),b),[0,1,0],b),A,s*.02),Ui,[0,h-2*b,0],{l:LAY.sign,uv,e:mul(col,p),d:3});
  if(!lod)for(const[d,yy,dd,hh]of[[.5,y0,w,.06],[.5,y0+h-.06,w,.06]])F.box(a+(s<0?-t/2-.05:t/2),a+(s<0?-t/2:t/2+.05),yy,yy+hh,d,d+dd,{...m,ch:chart(o,U,H,3)},'lrtbf');}
 for(const y of[y0+.4,y0+h-.4]){bar(P(a,y,0),P(a,y,.5),.045,5,DARK2);if(!lod)bar(P(a,y+.9,0),P(a,y,.5+w*.5),.012,3,DARK2);}
 lamps.push({kind:'sign',p:P(a,y0+h/2,.5+w/2),rgb:mul(col,p*.25),w,h});}
const DARK2={...DARK,d:2};

function house(b){const R=rng(b.seed),s=b.s,N=[-s,0,0],W=b.z1-b.z0,F=frame([s*(X+b.back),0,s<0?b.z1:b.z0],N),S=b.S,wall={l:b.l,t:b.t},H=b.g+b.n*b.fh,P=F.P;
 const ch=chart(P(0,0,0),mul(F.A,W),[0,H+1.2,0],4.2),wm={...wall,ch,flat:1},n=Math.max(1,Math.round((W-1)/b.p)),p=(W-1)/n,w=b.w,h=b.h,at=i=>.5+i*p+(p-w)/2,sy=k=>b.g+k*b.fh+b.sill;
 const door=Math.floor(R()*n);
 if(lod)F.face(0,W,b.g,H+1.1,0,wm);
 else{for(let k=0;k<=b.n;k++){const y0=k?sy(k-1)+h:b.g,y1=k<b.n?sy(k):H+1.1;F.face(0,W,y0,y1,0,{...wm,t:b.t*.80,t2:b.t*1.06});}
  for(let k=0;k<b.n;k++)for(let i=0;i<=n;i++)F.face(i?at(i-1)+w:0,i<n?at(i):W,sy(k)-.004,sy(k)+h+.004,0,{...wm,t:b.t*(.94+.12*R())});}
 for(let k=0;k<b.n;k++)for(let i=0;i<n;i++){const y=sy(k),a=at(i);windowAt(F,ch,rng(b.seed*977+k*131+i),a,y,w,h,b.rev,wall,S);if(lod)continue;
  if(S.sill){F.box(a-.12,a+w+.12,y-.14,y,0,.16,{l:LAY.concrete,t:.7,ch});F.box(a-.10,a+w+.10,y+h,y+h+.24,0,.07,{l:S.sill,t:.8,ch});}
  if(S.fin)F.box(a-.32,a-.12,y-b.sill,y+b.fh-b.sill,0,.38,{l:LAY.concrete,t:.8,d:2},'flr');}
 // storeys marked by ledges, the top by a cornice on brackets, the roof edge by a parapet
 for(let k=0;k<=b.n;k++)if(S.ledge&&(k%S.ledge===0||k===b.n))F.box(0,W,b.g+k*b.fh-.22,b.g+k*b.fh+.02,0,k===b.n?.75:.24,{l:LAY.concrete,t:.62,d:2});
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
  else{F.face(a,e,0,top,-.9,{...gm,t:.4});F.box(a+.5,a+1.6,0,2.3,-.9,-.84,{l:LAY.paint,t:.7,ch},'flrt');F.box(a+.75,a+1.35,2.5,2.62,-.9,-.6,{...DARK,ch});F.face(a+.78,a+1.32,2.48,2.6,-.58,{l:LAY.sign,uv:[.001,.001,.01,.01],ch,e:[7,5,3]});}
  if(R()<.62){const sg=R()*16|0,k=(open?5:2.4)*(R()<.75?1:0.02);F.box(a+.1,e-.1,b.g-1.0,b.g-.12,0,.26,{l:LAY.paint,t:.4,d:3});F.face(a+.2,e-.2,b.g-.92,b.g-.2,.275,{l:LAY.sign,uv:cell(sg,4),d:3,e:mul(neon,k)});if(k>1)lamps.push({kind:'sign',p:P((a+e)/2,b.g-.55,.7),rgb:mul(neon,k*.25),w:e-a,h:.7});
   if(!lod&&R()<.5){const y=b.g-1.12,m={l:LAY.plaster,t:[.35,.5,.7][R()*3|0],d:3};quad(P(a,y-.75,1.5),mul(F.A,e-a),sub(P(a,y,.05),P(a,y-.75,1.5)),m);quad(P(a,y-.02,.05),mul(F.A,e-a),sub(P(a,y-.78,1.5),P(a,y-.02,.05)),m);F.face(a,e,y-.95,y-.75,1.5,{...m,t:m.t*.8});for(const z of[a+.05,e-.05])bar(P(z,y-.75,0),P(z,y-.75,1.5),.02,4,{...DARK,ch});}}}
 // what people added over the years
 if(S.escape&&n>2){const i=1+Math.floor(R()*(n-2));escape(F,ch,Math.max(.2,at(i)+w/2-1.7),b.g+.55,b.fh,Math.min(b.n,9),R);}
 if(S.balcony)for(let k=0;k<b.n;k++)for(let i=0;i<n;i++)if((i+b.seed)%3!==0){const a=at(i);balcony(F,ch,a-.35,a+w+.35,sy(k)-.3,1.15,{l:LAY.concrete,t:.6},rng(b.seed*31+k*17+i));}
 for(let k=0;k<b.n;k++)for(let i=0;i<n;i++)if(R()<(S.ac||.14))ac(F,ch,at(i)+R()*Math.max(.05,w-.9),sy(k)-.82,{l:LAY.paint,t:.8+.5*R()},R);
 const np=2+(W/9|0);for(let i=0;i<np;i++){const a=[.22,W-.22][i]??(at(i%n)-(p-w)/2+.02),m={l:R()<.5?LAY.rust:LAY.paint,t:.6,ch},r=.05+.05*R(),y1=H*(.55+.45*R());if(lod&&r<.08)continue;pipe([P(a,b.g-1.2,.16),P(a,y1,.16),P(a,y1+.2,-.1)],r,lod?3:7,m);if(!lod)for(let y=b.g+1;y<y1;y+=3.1)F.box(a-r-.03,a+r+.03,y,y+.07,0,.16+r+.02,{...RUST,ch},'flrtb');}
 if(S.duct){const a=S.duct*W,y1=H+2.2;F.box(a,a+.95,b.g+.6,y1,.12,.95,{l:LAY.paint,t:.9,d:3},'flrt');if(!lod)for(let y=b.g+1.6;y<y1;y+=1.5)F.box(a-.05,a+1,y,y+.09,.1,1,{l:LAY.paint,t:.6,ch});}
 if(!lod)for(let i=0;i<5;i++){const y=b.g+R()*(H-b.g),a=R()*W*.5;wire(P(a,y,.12),P(a+W*(.3+.2*R()),y-1+2*R(),.12),.35*R(),.014,{...DARK,ch},8);}
 for(const g of b.signs||[])blade(F,g[0]*W,g[1],g[2],g[3],g[4],NEON[g[5]],g[6]);
 // roof: tank on legs, huts, masts
 const ra=W*(.25+.4*R()),T=(a,y,d)=>P(a,H+y,d);if(b.tank){const c=T(ra,3.2,-4.5),m={l:LAY.rust,t:.7,d:2};bar(c,add(c,[0,3.6,0]),1.7,lod?6:12,m);if(!lod){for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])bar(T(ra+i*1.2,0,-4.5+j*1.2),T(ra+i*1.2,3.2,-4.5+j*1.2),.09,4,DARK2);for(const y of[.5,1.8,3.1])bar(add(c,[0,y,0]),add(c,[0,y+.07,0]),1.74,12,m);}for(let i=0;i<8;i++){const q=k=>add(add(c,[0,3.6,0]),[Math.cos(k*.7854)*1.8,0,Math.sin(k*.7854)*1.8]),t=add(c,[0,4.8,0]);quads.push({o:t,U:sub(q(i+1),t),V:sub(q(i),t),W:null,m,own:0,ch,lod,group});}}
 F.box(W*.62,W*.62+3,H,H+2.6,-6,-2.6,{...wall,d:2},'flrt');bar(T(W*.2,1,-1),T(W*.2,7+4*R(),-1),.05,4,DARK2);if(b.H2){lamps.push({kind:'mast',p:T(W*.2,10,-1),rgb:[2,.05,.03],w:.2,h:.2});}}

// ---- the 120 m: left and right, no two the same; back = how far behind the building line
const T0={sill:LAY.concrete,ledge:4,sash:1,lit:.24,escape:1,ac:.16},T1={ledge:1,fin:1,lit:.38,cool:.55,frame:LAY.paint,base:LAY.concrete,ac:.02},T2={ledge:0,balcony:1,lit:.30,ac:.22},T3={ledge:3,lit:.16,cool:.5,duct:.12,ac:.10,base:LAY.concrete};
const HOUSES=[
 {s:-1,z0:0,z1:21,back:0,l:LAY.redbrick,t:.62,n:9,fh:3.4,g:5,p:2.9,w:1.35,h:2,sill:.75,rev:.28,S:T0,tank:1,signs:[[.12,8,9,1.5,0,0,6]]},
 {s:-1,z0:21,z1:40,back:.9,l:LAY.concrete,t:.75,n:13,fh:3.7,g:5.6,p:3.6,w:2.7,h:2.1,sill:.85,rev:.40,S:T1,signs:[[.9,19,12,1.9,1,1,5]]},
 {s:-1,z0:43.5,z1:62,back:.3,l:LAY.plaster,t:.62,n:10,fh:3.1,g:4.8,p:3.3,w:1.9,h:2.15,sill:.35,rev:.24,S:T2,signs:[[.5,7.5,6,1.3,2,2,6]]},
 {s:-1,z0:62,z1:84,back:-.5,l:LAY.brick,t:1.5,n:7,fh:3.8,g:5.2,p:3.4,w:1.9,h:2.4,sill:.7,rev:.34,S:{...T0,sash:0,escape:0,ledge:2},tank:1,signs:[[.08,20,8,1.6,3,4,6],[.93,7,6,1.2,4,1,5]]},
 {s:-1,z0:84,z1:103,back:.6,l:LAY.paint,t:.9,n:12,fh:3.5,g:5.6,p:3.1,w:1.7,h:1.7,sill:.9,rev:.22,S:T3,signs:[[.6,14,10,1.7,5,2,5]]},
 {s:-1,z0:106,z1:120,back:0,l:LAY.redbrick,t:.5,n:8,fh:3.3,g:4.8,p:2.8,w:1.3,h:1.95,sill:.75,rev:.28,S:T0,signs:[[.85,8,7,1.4,6,3,5]]},
 {s:1,z0:0,z1:16,back:.4,l:LAY.plaster,t:.5,n:11,fh:3.1,g:4.8,p:3.2,w:1.8,h:2.1,sill:.35,rev:.24,S:T2,signs:[[.85,9,8,1.4,7,1,6]]},
 {s:1,z0:16,z1:38,back:0,l:LAY.brick,t:1.7,n:8,fh:3.5,g:5.1,p:2.8,w:1.4,h:2.05,sill:.75,rev:.30,S:T0,tank:1,signs:[[.1,16,10,1.6,8,2,6],[.95,7,6.5,1.3,9,4,5]]},
 {s:1,z0:41,z1:58,back:-.4,l:LAY.concrete,t:.62,n:14,fh:3.6,g:5.8,p:3.3,w:2.45,h:2.1,sill:.8,rev:.38,S:{...T1,fin:0},signs:[[.88,8,12,1.8,10,0,6]]},
 {s:1,z0:58,z1:77,back:.8,l:LAY.redbrick,t:.72,n:9,fh:3.4,g:5,p:3,w:1.4,h:2,sill:.75,rev:.28,S:T0,signs:[[.15,8,8,1.4,11,3,6]]},
 {s:1,z0:77,z1:97,back:0,l:LAY.paint,t:.7,n:10,fh:3.8,g:5.6,p:3.9,w:2.6,h:1.9,sill:1,rev:.25,S:{...T3,duct:.9},signs:[[.2,17,9,1.6,12,1,5]]},
 {s:1,z0:97,z1:120,back:.5,l:LAY.plaster,t:.7,n:8,fh:3.3,g:5,p:3.2,w:1.6,h:2.1,sill:.6,rev:.32,S:{...T0,escape:1,sash:0,sill:LAY.plaster},tank:1,signs:[[.5,8,9,1.5,13,2,5]]}];

function street(){const R=rng(4711),road=[],G=(x0,x1,z0,z1,y,m)=>quad([x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],m);
 // the road falls 1.5 percent to its gutters; kerb 15 cm of stone; slabs behind it. In pieces of 30 m, so that each cell is drawn alone
 for(let z=0;z<LEN;z+=CELL)for(const s of[-1,1]){const x=s*ROAD,A=s<0?[x,-.10,z+CELL]:[0,.06,z+CELL],U=s<0?[ROAD,.16,0]:[ROAD,-.16,0],c=chart(A,U,[0,0,-CELL],4.2);road.push({s,z,c});quad(A,U,[0,0,-CELL],{l:LAY.asphalt,ch:c,flat:1});
  const K=frame([s*ROAD,0,s<0?z:z+CELL],[-s,0,0]),F=frame([s*ROAD,0,s<0?z+CELL:z],[-s,0,0]);
  for(let i=0;i<(lod?1:15);i++){const n=lod?1:15,j=CELL/n*i;F.box(j+.006,j+CELL/n-.006,-.12,.06,-.30,0,{l:LAY.concrete,t:.8+.3*R(),d:lod?1:2},'ft');}
  const px0=s<0?-X-1.2:ROAD+.3,px1=s<0?-ROAD-.3:X+1.2,pc=chart([px0,.055,z+CELL],[px1-px0,0,0],[0,0,-CELL],4.2);G(px0,px1,z,z+CELL,.055,{l:LAY.slabs,ch:pc,flat:1});}
 const on=(x0,x1,z0,z1,m)=>{const r=road.find(r=>r.s===(x0+x1<0?-1:1)&&(z0+z1)/2>=r.z&&(z0+z1)/2<r.z+CELL),Y=x=>.06-.16*Math.abs(x)/ROAD+.012;quad([x0,Y(x0),z1],[x1-x0,Y(x1)-Y(x0),0],[0,0,z0-z1],{...m,ch:r.c});},WHITE={l:LAY.plaster,t:1.25},YEL={l:LAY.plaster,t:1};
 for(let z=1.5;z<LEN;z+=6)for(const x of[-7.3,-3.7,3.7,7.3])on(x-.07,x+.07,z,z+3,WHITE);for(let z=0;z<LEN;z+=10)for(const x of[-.22,.10])on(x,x+.12,z,z+10,{...YEL,tc:[1.35,.85,.18]});
 for(let i=-10;i<10;i++)on(i*1.05+.1,i*1.05+.65,41.6,44.6,WHITE);on(-10.5,-.4,46,46.4,WHITE);on(.4,10.5,39.8,40.2,WHITE);
 if(!lod){for(let i=0;i<34;i++){const x=(R()-.5)*19,z=R()*(LEN-6),w=.6+2.2*R(),h=.8+4*R();if(x*(x+w)<0)continue;if(Math.floor(z/CELL)!==Math.floor((z+h)/CELL))continue;on(x,x+w,z,z+h,{l:LAY.asphalt,t:.55+.7*R()});}
  for(const s of[-1,1])for(let z=8;z<LEN;z+=22)on(s*10.75-.22,s*10.75+.22,z,z+.9,{l:LAY.shutter,t:.25});
  for(let i=0;i<9;i++){const x=(i%2?-1:1)*(1.9+3.6*(i%3)),z=6+i*13;for(let k=0;k<6;k+=1){const a=k*1.0472,c=road.find(r=>r.s===Math.sign(x)&&z>=r.z&&z<r.z+CELL).c,y=.075-.16*Math.abs(x)/ROAD,q=t=>[x+Math.cos(t)*.36,y,z+Math.sin(t)*.36];quads.push({o:[x,y,z],U:sub(q(a+1.0472),[x,y,z]),V:sub(q(a),[x,y,z]),W:null,m:{l:LAY.rust,t:.45,ch:c},own:0,ch:c,lod,group});}}}
 // lamps: pole, arm, a real housing with the light under it
 for(let z=9,i=0;z<LEN;z+=17,i++){const s=i%2?1:-1,x=s*(ROAD+.7),m={...DARK,t:.5,d:2};bar([x,0,z],[x,8.6,z],.09,lod?4:8,m);bar([x,0,z],[x,1.1,z],.16,lod?4:8,m);pipe([[x,8.4,z],[x-s*.8,9.05,z],[x-s*2.6,9.2,z]],.05,lod?3:6,m);const F=frame([x-s*2.4,9.02,z],[-s,0,0]);F.box(-.19,.19,0,.17,0,.95,m,'flrtk');F.box(-.14,.14,-.035,0,.1,.85,{l:LAY.sign,uv:[.001,.001,.01,.01],e:[46,27,12],d:4},'flrbk');lamps.push({kind:'lamp',p:[x-s*2.9,8.9,z],rgb:[30,17,7.5],w:.28,h:.75,dir:[0,-1,0]});}
 // things on the pavement
 for(let i=0;i<30;i++){const s=R()<.5?-1:1,z=1+R()*(LEN-4),F=frame([s*(R()<.6?ROAD+1.1:X-.75),.06,z],[-s,0,0]),k=R();if(k<.3)F.box(0,1.7,.12,1.25,-.5,.45,{l:R()<.5?LAY.rust:LAY.paint,t:.6,d:3},'flrtk');else if(k<.6){bar(F.P(0,0,0),F.P(0,.95,0),.28,lod?5:10,{l:LAY.paint,t:.5,d:3});if(!lod)bar(F.P(0,.95,0),F.P(0,1,0),.31,10,{...DARK2});}else if(k<.8)F.box(0,.55,0,1.25,-.2,.25,{l:LAY.paint,t:.8,d:3},'flrtk');else for(let j=0;j<3;j++)F.box(j*.5+R()*.1,j*.5+.45,0,.3+.4*R(),-.2,.25,{l:LAY.rust,t:1,d:3},'flrtk');}}

// what crosses the street: a closed walkway, a truss with pipes, a sign bridge, cables
function above(){const R=rng(99),W=2*X,B=(z,y,h,d)=>{const F=frame([X+1,y,z],[0,0,-1]),w=W+2,c={l:LAY.paint,t:.6,d:2};F.box(0,w,0,.45,-d,0,c,'ftbk');F.box(0,w,h-.4,h,-d,0,c,'ftbk');const n=12;for(const[g,s]of[[F,0],[frame([-X-1,y,z+d],[0,0,1]),1]])for(let i=0;i<n;i++){const a=w*i/n,lit=(i*7+s)%5<3;g.face(a,a+w/n,.45,h-.4,-.25,{l:lit?LAY.room:LAY.glass,uv:lit?cell((i*5+s)%16,4):0,e:lit?[1.1,1.6,1.9]:0,d:2});g.box(a-.08,a+.08,.45,h-.4,-.25,.06,{...DARK,d:2},'flr');if(!lod){const m={...RUST,d:2};bar(g.P(a,.4,.09),g.P(a+w/n,h-.4,.09),.05,4,m);}}
  for(const x of[-9,0,9])F.box(X+1-x-.3,X+1-x+.3,-.14,-.02,-d/2-.3,-d/2+.3,{l:LAY.sign,uv:[.001,.001,.01,.01],e:[6,8,9],d:3},'flrbk');lamps.push({kind:'bridge',p:[0,y-.4,z+d/2],rgb:[5,7,8],w:20,h:.4});};
 B(41.2,20.5,3.8,3.2);
 {const z=88,y=26,m={...RUST,d:2};for(const[yy,zz]of[[y,z],[y,z+1.8],[y+2,z],[y+2,z+1.8]])bar([-X-1,yy,zz],[X+1,yy,zz],.10,lod?3:5,m);for(let i=0;i<14;i++){const x=-X+i*2.43,k=i%2;for(const zz of[z,z+1.8])bar([x,y+2*k,zz],[x+2.43,y+2-2*k,zz],.05,3,m);if(!lod)bar([x,y,z],[x,y,z+1.8],.05,3,m);}for(const[zz,r]of[[.45,.28],[1.2,.36]])bar([-X-1,y+.4,z+zz],[X+1,y+.4,z+zz],r,lod?5:10,{l:LAY.paint,t:.8,d:2});}
 for(let i=0;i<22;i++){const z=3+R()*112,y=17+R()*16,q=z+(R()-.5)*9;wire([-X-.3,y,z],[X+.3,y+(R()-.5)*5,Math.min(119,Math.max(1,q))],1+1.6*R(),lod?.03:.022,{...DARK,d:1},lod?6:14);}}

// second depth: towers behind the first row; third: the far city, simple blocks (group far, stands still around the camera)
function towers(){const R=rng(7);for(const s of[-1,1])for(let z=-2;z<LEN-8;){const w=16+R()*14,h=62+R()*58,x=X+17+R()*9,z1=Math.min(z+w,LEN),F=frame([s*x,0,s<0?z1:z],[-s,0,0]),W=z1-z,m={l:LAY.far,d:.6,t:.7+.6*R(),e:[.9,.75,.55]};F.box(0,W,20,h,-20,0,m,'flrt');for(let i=0;i<=W/5;i++)F.box(Math.min(i*5,W-.5),Math.min(i*5,W-.5)+.5,20,h+1.5,0,.7,{l:LAY.concrete,t:.4,d:.6},'flrt');if(R()<.6)F.box(W*.2,W*.8,h,h+9,-14,-3,m,'flrt');bar(F.P(W*.5,h,-8),F.P(W*.5,h+22,-8),.25,4,DARK2);z=z1+2+R()*5;}}
function far(){const R=rng(12);for(let i=0;i<150;i++){const s=i%2?1:-1,z=(R()*900)-150,x=(X+58+R()*330),w=18+R()*34,h=50+Math.pow(R(),2)*210,F=frame([s*x,0,s<0?z+w:z],[-s,0,0]),m={l:LAY.far,d:.12,t:.6+.6*R(),e:[.8,.72,.6]};F.box(0,w,0,h,-w,0,m,'flrt');}
 for(let i=0;i<16;i++){const x=(R()-.5)*300,F=frame([x+20,0,640+R()*240],[0,0,-1]),w=26+R()*30,h=90+R()*200;F.box(0,w,0,h,-w,0,{l:LAY.far,d:.12,t:1,e:[.8,.72,.6]},'flrt');}}

for(lod=0;lod<2;lod++){const L=lamps.length;group='front';HOUSES.forEach((b,i)=>house({...b,seed:i*37+11}));group='road';street();group='above';above();group='back';towers();if(lod)lamps.length=L;}
lod=1;group='far';far();

// ---- places in the atlas: rows, tallest first
charts.sort((a,b)=>b.h-a.h||b.w-a.w);let cx=0,cy=0,rh=0;for(const c of charts){if(c.w>ATLAS)c.w=ATLAS;if(cx+c.w>ATLAS){cx=0;cy+=rh;rh=0;}if(!rh)rh=c.h;c.x=cx;c.y=cy;cx+=c.w;}const used=cy+rh;if(used>ATLAS)console.error('LIVE.world: atlas too small, rows',used);
// ---- one buffer; meshes = group x lod x cell of 30 m
const key=q=>{const z=q.o[2]+(q.U[2]+q.V[2])/2;return q.group==='far'?'far 1 0':q.group+' '+q.lod+' '+Math.max(0,Math.min(3,Math.floor(z/CELL)));};const sets=new Map();for(const q of quads){const k=key(q);(sets.get(k)||sets.set(k,[]).get(k)).push(q);}
let nv=0,ni=0;for(const q of quads){const tri=q.W===null;nv+=tri?3:4;ni+=tri?3:6;}
const ST=48,buf=new ArrayBuffer(nv*ST),f=new Float32Array(buf),i8=new Int8Array(buf),u8=new Uint8Array(buf),u16=new Uint16Array(buf),idx=new Uint32Array(ni),meshes=[];let v=0,ii=0;
const half=(()=>{const a=new Float32Array(1),b=new Uint32Array(a.buffer);return x=>{a[0]=x;const u=b[0],e=(u>>>23&255)-112;return x<=0||e<=0?0:e<<10|u>>>13&1023;};})(),by=x=>Math.max(0,Math.min(255,Math.round(x*127.5)));
for(const[k,Q]of sets){const[g,l,c]=k.split(' '),first=ii,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const q of Q){const{o,U,V,m}=q,n=nrm(cross(U,V)),t=nrm(U),b=cross(n,t),T=LIVE.TILE[m.l],C=q.ch,CU=dot(C.U,C.U),CV=dot(C.V,C.V),ps=q.W===undefined?[[0,0],[1,0],[1,1],[0,1]]:q.W===null?[[0,0],[1,0],[0,1]]:[[0,0],[1,0],0,[0,1]],v0=v;
  ps.forEach((s,j)=>{const p=s?add(add(o,U,s[0]),V,s[1]):add(o,q.W),w=v*12;f.set(p,w);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[a]);hi[a]=Math.max(hi[a],p[a]);i8[v*ST+12+a]=Math.round(n[a]*127);i8[v*ST+16+a]=Math.round(t[a]*127);}
   if(m.uv){f[w+5]=s[0]?m.uv[2]:m.uv[0];f[w+6]=s[1]?m.uv[3]:m.uv[1];}else{f[w+5]=dot(p,t)/T;f[w+6]=dot(p,b)/T;}
   const d=sub(p,C.o),cs=Math.max(0,Math.min(1,dot(d,C.U)/CU)),ct=Math.max(0,Math.min(1,dot(d,C.V)/CV));u16[v*24+14]=Math.round((C.x+.5+cs*(C.w-1))/ATLAS*65535);u16[v*24+15]=Math.round((C.y+.5+ct*(C.h-1))/ATLAS*65535);
   u8[v*ST+32]=m.l;u8[v*ST+33]=q.own;const tn=(s&&s[1]&&m.t2)||m.t||1,tc=m.tc||[1,1,1];for(let a=0;a<3;a++)u8[v*ST+36+a]=by(tn*tc[a]);u8[v*ST+39]=255;if(m.e)for(let a=0;a<3;a++)u16[v*24+20+a]=half(m.e[a]);v++;});
  idx.set(q.W===null?[v0,v0+1,v0+2]:[v0,v0+1,v0+2,v0,v0+2,v0+3],ii);ii+=q.W===null?3:6;}
 meshes.push({name:g,lod:+l,z0:c*CELL,z1:(+c+1)*CELL,box:[lo,hi],first,count:ii-first});}
const w={LEN,ATLAS,CELL,used,meshes,charts,lamps,tris:ni/3,verts:nv,vb:buf,idx,ST,
 // the triangles of the full shapes for a light program: p = 9 numbers each, n, e = light given off (times the mean of the texture), rho = share thrown back, uv2, layer
 soup(){const o=[];for(const m of meshes)if(m.lod===0||m.name==='far')for(let i=m.first;i<m.first+m.count;i+=3)o.push(i);const N=o.length,p=new Float32Array(N*9),layer=new Uint8Array(N),tint=new Float32Array(N*3);o.forEach((i,k)=>{for(let j=0;j<3;j++)p.set(f.subarray(idx[i+j]*12,idx[i+j]*12+3),k*9+j*3);layer[k]=u8[idx[i]*ST+32];for(let a=0;a<3;a++)tint[k*3+a]=u8[idx[i]*ST+36+a]/127.5;});return{n:N,p,layer,tint,tri:Uint32Array.from(o)};},
 emission(v){const h=x=>{const e=x>>10,m=x&1023;return e?2**(e-15)*(1+m/1024):0;};return[0,1,2].map(a=>h(u16[v*24+20+a]));},
 pick(z,seen){const out=[];for(let k=Math.floor(z/LEN)-1;k<=Math.floor(z/LEN)+4;k++){const turned=k&1;for(const m of meshes){if(m.name==='far')continue;const a=k*LEN+(turned?LEN-m.z1:m.z0),d=Math.max(a-z,z-a-CELL,0);if(a+CELL<z-4)continue;if(m.lod!==(d<(m.name==='back'?10:45)?0:1))continue;const x={m,off:[k*LEN,turned]};if(!seen||seen(x))out.push(x);}}for(const m of meshes)if(m.name==='far')out.push({m,off:[Math.floor(z/LEN)*LEN,0]});return out;}};
if(gl){w.vao=gl.createVertexArray();gl.bindVertexArray(w.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
 [[3,gl.FLOAT,0,0],[3,gl.BYTE,1,12],[3,gl.BYTE,1,16],[2,gl.FLOAT,0,20],[2,gl.UNSIGNED_SHORT,1,28],[2,gl.UNSIGNED_BYTE,0,32],[4,gl.UNSIGNED_BYTE,1,36],[3,gl.HALF_FLOAT,0,40]].forEach(([n,t,z,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,!!z,ST,o);});gl.bindVertexArray(null);}
return w;};
if(typeof module!=='undefined')module.exports=LIVE;
})();
