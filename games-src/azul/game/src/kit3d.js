/* ?look=3d, part 1: the things in the workshop (camera and planes, glazed tiles, broken tiles, plates, boards, bench, floor, sunlight).
   Loaded only by look3d.js. Drawing only. World units are screen pixels at the middle of the bench, so every piece can be put exactly
   where the page's own element for it lies: the page stays the hand, the words and the hit area, this file is what the eye sees. */
const WSK={TH:31*Math.PI/180,LEAN:12*Math.PI/180,FOV:20,DROP:150,TT:.27};   // camera tilt, lean of the boards, long lens, height of the bench, tile thickness
const wsHash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function wsCam(S,W,H){S.W=W;S.H=H;const c=S.cam,d=S.D=H/2/Math.tan(WSK.FOV*Math.PI/360);c.fov=WSK.FOV;c.aspect=W/H;c.near=d*.3;c.far=d*2.2;c.position.set(0,Math.cos(WSK.TH)*d,Math.sin(WSK.TH)*d);c.lookAt(0,0,0);c.updateProjectionMatrix();c.updateMatrixWorld();S.back=new THREE.Vector3(0,Math.cos(WSK.TH),Math.sin(WSK.TH))}
// a plane is {p:point, a:lean}; the screen point (x,y) on it
const wsNormal=a=>new THREE.Vector3(0,Math.cos(a),Math.sin(a));
function wsHit(S,x,y,pl){const v=new THREE.Vector3(x/S.W*2-1,1-y/S.H*2,.5).unproject(S.cam).sub(S.cam.position).normalize(),n=wsNormal(pl.a);
  return v.multiplyScalar(pl.p.clone().sub(S.cam.position).dot(n)/v.dot(n)).add(S.cam.position)}
const wsUnit=(S,p)=>S.cam.position.clone().sub(p).dot(S.back)/S.D;   // world length of one screen pixel at p
// a sheet that covers exactly the screen rectangle r while lying on the plane; with t it gets sides of that thickness
function wsDrape(S,r,pl,nx,ny,uvOf,t){   // t 'solid': the sides go straight down to the bench
  const P=[],U=[],I=[],n=wsNormal(pl.a);const add=(v,u)=>{P.push(v.x,v.y,v.z);U.push(u[0],u[1]);return P.length/3-1};
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=r.x+r.w*i/nx,y=r.y+r.h*j/ny;add(wsHit(S,x,y,pl),uvOf?uvOf(x,y):[i/nx,1-j/ny])}
  const at=(i,j)=>j*(nx+1)+i;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)I.push(at(i,j),at(i,j+1),at(i+1,j),at(i+1,j),at(i,j+1),at(i+1,j+1));
  if(t){const low=v=>t==='solid'?new THREE.Vector3(v.x,0,v.z):v.clone().addScaledVector(n,-t);const wall=l=>{for(let k=0;k+1<l.length;k++){const q=[l[k],l[k+1]].map(v=>[new THREE.Vector3(P[v*3],P[v*3+1],P[v*3+2]),[U[v*2],U[v*2+1]]]);const a=add(q[0][0],q[0][1]),b=add(q[1][0],q[1][1]),c=add(low(q[0][0]),q[0][1]),d=add(low(q[1][0]),q[1][1]);I.push(a,c,b,b,c,d)}};
    const X=[...Array(nx+1).keys()],Y=[...Array(ny+1).keys()];wall(X.map(i=>at(i,ny)));wall(Y.map(j=>at(nx,ny-j)));wall(X.map(i=>at(nx-i,0)));wall(Y.map(j=>at(0,j)))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
// rounded square as a ring of points, inset by d
function wsRing(d,r,seg){const o=[],s=.5-d,q=Math.max(.02,r-d*.6);for(const [cx,cy,a0] of [[s-q,s-q,0],[q-s,s-q,1],[q-s,q-s,2],[s-q,q-s,3]])for(let i=0;i<=seg;i++){const a=(a0+i/seg)*Math.PI/2;o.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}return o}
// a tile one unit wide: clay body (group 1) with a pillowed, glazed face (group 0)
function wsTileGeo(){const T=WSK.TT,P=[],N=[],U=[],top=[],side=[],seg=4;
  const strip=(prof,out,face)=>{let prev=null;for(const [d,y,nr,ny] of prof){const ring=wsRing(d,.12,seg),row=[];ring.forEach(([x,z],i)=>{const a=Math.floor(i/(seg+1))*Math.PI/2+(i%(seg+1))/seg*Math.PI/2,l=Math.hypot(nr,ny);P.push(x,y,-z);N.push(Math.cos(a)*nr/l,ny/l,-Math.sin(a)*nr/l);U.push(...(face?[x+.5,z+.5]:[i/ring.length*4,y/T]));row.push(P.length/3-1)});
      if(prev)for(let i=0;i<row.length;i++){const j=(i+1)%row.length;out.push(prev[i],prev[j],row[i],row[i],prev[j],row[j])}prev=row}return prev};
  strip([[.03,0,1,-.6],[.006,.03,1,0],[.006,T*.72,1,0]],side,false);
  const last=strip([[.004,T*.7,1,.05],[.012,T*.84,1,.5],[.036,T*.95,.7,1],[.085,T*1.0,.32,1],[.22,T*1.03,.15,1]],top,true);P.push(0,T*1.045,0);N.push(0,1,0);U.push(.5,.5);const c=P.length/3-1;last.forEach((v,i)=>top.push(v,last[(i+1)%last.length],c));
  return wsGeo(P,N,U,top,side)}
function wsGeo(P,N,U,top,side){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex([...top,...side]);g.addGroup(0,top.length,0);g.addGroup(top.length,side.length,1);if(!N)g.computeVertexNormals();return g}
// the same tile after its fall: five pieces, a little apart, each lying its own way
function wsShardGeo(){const P=[],U=[],top=[],side=[],T=WSK.TT*.8,C=[.06,-.04],E=[[-.47,.18],[-.47,.47],[.12,.47],[.47,.47],[.47,.1],[.47,-.47],[-.08,-.47],[-.47,-.47]];
  const pcs=[[E[0],E[1],E[2],C],[E[2],E[3],E[4],C],[E[4],E[5],E[6],C],[E[6],E[7],E[0],C]];
  pcs.forEach((q,n)=>{const mx=q.reduce((s,p)=>s+p[0],0)/4,mz=q.reduce((s,p)=>s+p[1],0)/4,a=[.16,-.22,.13,-.12][n],lift=[.0,.05,.0,.07][n],tip=[.1,-.14,.12,-.1][n];
    const put=(p,y)=>{const x=(p[0]-mx)*.95,z=(p[1]-mz)*.95,X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);P.push(X+mx*1.2,y+lift+X*tip,-(Z+mz*1.2));U.push(p[0]+.5,p[1]+.5);return P.length/3-1};
    const up=q.map(p=>put(p,T));const area=q.reduce((s,p,i)=>{const r=q[(i+1)%4];return s+p[0]*r[1]-r[0]*p[1]},0),o=area>0?[0,1,2,3]:[3,2,1,0];top.push(up[o[0]],up[o[1]],up[o[2]],up[o[0]],up[o[2]],up[o[3]]);
    for(let i=0;i<4;i++){const A=q[o[i]],B=q[o[(i+1)%4]],a1=put(A,T),b1=put(B,T),a0=put(A,0),b0=put(B,0);side.push(a0,b0,a1,a1,b0,b1)}});
  return wsGeo(P,null,U,top,side)}
function wsPlateGeo(){const g=new THREE.LatheGeometry([[.7,.0],[.97,.05],[1,.11],[.975,.125],[.93,.105],[.86,.06],[.6,.055],[0,.055]].map(p=>new THREE.Vector2(...p)),48);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.485+.5,.5-p.getZ(i)*.485);return g}
// ---------- light: a workshop with tall windows on the south side, seen only in the glaze ----------
function wsEnv(r){const es=new THREE.Scene(),geo=new THREE.SphereGeometry(60,32,16),col=[],p=geo.attributes.position,a=new THREE.Color(0xffedd0),b=new THREE.Color(0x9c7450),c=new THREE.Color(0x4d6f9c),m=new THREE.Color();
  for(let i=0;i<p.count;i++){const y=p.getY(i)/60,z=p.getZ(i)/60;m.copy(b).lerp(a,Math.max(0,Math.min(1,y*.9+.1))).lerp(c,Math.max(0,z*.35)).multiplyScalar(.42);col.push(m.r,m.g,m.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.BackSide,vertexColors:true})));
  const pane=(w,h,x,y,z,k,cl)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(cl||0xfff3dc).multiplyScalar(k),side:THREE.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);es.add(q)};
  for(const dx of [-7.4,0,7.4])for(const dy of [0,11])pane(6,9.6,-15+dx,40+dy*.35,-27+dy*.9,6.5);   // the window: six panes
  pane(24,5,24,40,-12,2.2,0xdfeaff);pane(50,8,0,8,46,.9,0xffd9a8);
  const g=new THREE.PMREMGenerator(r),t=g.fromScene(es,.012);g.dispose();es.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});return t}
function wsPic(f){return new Promise(k=>{const i=new Image();i.onload=()=>k(i);i.onerror=()=>k(null);i.src=f})}
function wsTex(S,c,srgb){const t=c instanceof HTMLImageElement?new THREE.Texture(c):new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=S.aniso;t.needsUpdate=true;return t}
// the clay body: pale biscuit with the glaze run a little over the shoulder
function wsBodyTex(S,k){const W=256,H=64,c=mkCanvas(W,H),x=c.getContext('2d'),R=rng(500+k);x.fillStyle='#d9b48a';x.fillRect(0,0,W,H);for(let i=0;i<260;i++){x.fillStyle=R()<.5?'rgba(255,240,215,.25)':'rgba(120,70,40,.2)';x.fillRect(R()*W,R()*H,1+R()*3,1+R()*2)}
  x.fillStyle=TBASE[k];x.beginPath();x.moveTo(0,0);x.lineTo(W,0);for(let i=W;i>=0;i-=8)x.lineTo(i,20+Math.sin(i*2*Math.PI/64+k)*4+(R()<.14?9:0));x.closePath();x.fill();const t=wsTex(S,c,true);t.wrapS=THREE.RepeatWrapping;return t}
// the whole glaze first, laid down pale afterwards: painted pale in layers, the light petals of red and black vanished
function wsPrint(k){const c=mkCanvas(160,160);paintGlaze(c.getContext('2d'),k,0,0,160);return c}
// a board: plaster in a frame of the player's colour, the game's own painted cells, and the pale motif of every wall space
function wsPaintPanel(S,o){const q=o.k,c=mkCanvas(Math.round(o.r.w*q),Math.round(o.r.h*q)),x=c.getContext('2d'),R=rng(9);x.scale(q,q);const W=o.r.w,H=o.r.h;
  x.fillStyle='#f8efda';x.fillRect(0,0,W,H);for(let i=0;i<W*H/60;i++){x.fillStyle=R()<.5?'rgba(255,250,235,.3)':'rgba(140,95,50,.05)';const s=.6+R()*2.4;x.beginPath();x.arc(R()*W,R()*H,s,0,7);x.fill()}
  const f=o.frame;x.lineWidth=f;x.strokeStyle=o.pc;x.strokeRect(f/2,f/2,W-f,H-f);x.lineWidth=1;x.strokeStyle='rgba(255,240,210,.55)';x.strokeRect(f+.5,f+.5,W-2*f-1,H-2*f-1);
  const cell=(im,r,fb,g)=>{const X=r.x-o.r.x-g,Y=r.y-o.r.y-g,w=r.w+2*g,h=r.h+2*g;if(im)x.drawImage(im,X,Y,w,h);else{x.fillStyle=fb;x.fillRect(X,Y,w,h)}};
  for(const r of o.cells){const s=r.w*.055;if(r.t==='l')cell(S.im.rack,r,'#a9753f',s);else if(r.t==='x')cell(S.im.floor,r,'#e3a99c',s);else{cell(S.im.wall,r,'#fffaf0',s);if(r.c!=null){x.globalAlpha=o.print;x.drawImage(wsPrint(r.c),r.x-o.r.x+r.w*.1,r.y-o.r.y+r.w*.1,r.w*.8,r.w*.8);x.globalAlpha=1}}}
  return c}
// the stone floor below the bench, with the seven clay flags where broken tiles lie
function wsPaintFloor(S,o){const q=o.k,c=mkCanvas(Math.round(o.r.w*q),Math.round(o.r.h*q)),x=c.getContext('2d'),R=rng(21);x.scale(q,q);const W=o.r.w,H=o.r.h;x.fillStyle='#4d3c31';x.fillRect(0,0,W,H);
  const s=o.s*2.1;for(let j=-1;j*s*.8<H;j++)for(let i=-1;i*s<W+s;i++){const v=R();x.fillStyle=v<.33?'#86705e':v<.66?'#7c6756':'#8f7865';x.fillRect(i*s+(j&1?s/2:0)+1.5,j*s*.8+1.5,s-3,s*.8-3)}
  for(let i=0;i<W*H/50;i++){x.fillStyle=R()<.5?'rgba(255,240,220,.09)':'rgba(40,25,15,.12)';x.fillRect(R()*W,R()*H,1+R()*3,1+R()*2)}
  for(const r of o.cells){const X=r.x-o.r.x-1,Y=r.y-o.r.y-1;if(S.im.floor)x.drawImage(S.im.floor,X,Y,r.w+2,r.h+2);else{x.fillStyle='#e3a99c';x.fillRect(X,Y,r.w+2,r.h+2)}x.fillStyle='rgba(255,240,230,.42)';x.fillRect(X+r.w*.13,Y+r.w*.13,r.w*.76+2,r.h*.76+2)}return c}
