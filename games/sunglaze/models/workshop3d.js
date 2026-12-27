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

/* The 3D look, part 2: the workshop at play. It watches the page's own table (BF, ui9.js), puts a real tile where the page has one, and takes over
   three pictures of ui9.js: bfFly, bfDrop and bfFlip (a tile on its way). It never writes G or BF. Lost context, no WebGL: wsStop() gives today's view back for good. */
const WS3={on:false,S:null,dirty:true,geoKey:'',objs:[],raf:0,t:0,last:0,img:null,ps:[],calm:false,drag:null,over:-1};
const WSCSS=`
html.ws3 #bf{background:#8b715b!important}html.ws3 #bf::before{display:none}
html.ws3 #ws3{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:block}
html.ws3 #bf .bf-table{background:none!important;box-shadow:none!important}html.ws3 #bf .bf-table::before,html.ws3 #bf .bf-bowl{display:none!important}
html.ws3 #bf .bf-table .bf-t,html.ws3 #bf .bf-c .bf-t{transform:none!important;transition:none!important;animation:none!important;filter:none!important;box-shadow:none!important;opacity:1!important;outline:none!important}
html.ws3 #bf .bf-table .bf-t>svg,html.ws3 #bf .bf-me .bf-t>svg,html.ws3 #bf .bf-riv .bf-t>svg,html.ws3 #bf .bf-me .pr,html.ws3 #bf .bf-riv .pr{opacity:0!important;filter:none!important;box-shadow:none!important;outline:none!important;animation:none!important}
html.ws3 #bf .bf-t.cr::after{display:none}html.ws3 #bf .bf-t.gone{animation:none!important}
html.ws3 #bf .bf-k,html.ws3 #bf .bf-k.can,html.ws3 #bf .bf-k.kx{background:none!important;box-shadow:none!important;opacity:1!important;filter:none!important;animation:none!important}html.ws3 #bf .bf-k::before,html.ws3 #bf .bf-pool::after{display:none}
html.ws3 #bf .bf-pool,html.ws3 #bf .bf-pool.can{background:none!important;box-shadow:none!important}
html.ws3 #bf .bf-me,html.ws3 #bf .bf-me.turn,html.ws3 #bf .bf-me.glass,html.ws3 #bf .bf-me.shake{background:none;box-shadow:none;animation:none}
html.ws3 #bf .bf-me .bf-c:not(.lit):not(.tgt):not(.tgt2):not(.clash):not(.pick):not(.ready){box-shadow:none!important}
html.ws3 #bf .bf-me .bf-c,html.ws3 #bf .bf-riv .rv-c{background:none!important}html.ws3 #bf .bf-riv .rv-c{box-shadow:none!important}
html.ws3 #bf .bf-rack::before{display:none!important}
html.ws3 #bf .bf-row.dim{opacity:1}html.ws3 #bf .bf-row.dim .bf-rack{background:rgba(74,46,24,.42)}html.ws3:not(.bf-wide) #bf .bf-line:has(.bf-pz) .bf-say{font-size:14px;padding:0 7px}
html.ws3 #bf .bf-floor{margin-top:15px;background:none}html.ws3 #bf .bf-fll{color:#fff3dc;text-shadow:0 1px 2px #2a170b,0 0 6px #2a170b}
html.ws3 #bf .bf-floor.ok .bf-fl{box-shadow:0 0 0 2.5px #ff9a76}
html.ws3 #bf .bf-floor .bf-c>span{background:none}
html.ws3 #bf .bf-c em{color:#0f4f23!important;text-shadow:none;inset:auto 2px 2px auto;min-width:22px;height:19px;font-size:14px!important;line-height:19px;background:#fffdf4;border-radius:7px;box-shadow:0 1px 3px rgba(40,20,0,.45)}html.ws3.bf-wide #bf .bf-c em{min-width:30px;height:25px;font-size:18px!important}html.ws3 #bf .bf-c em.soon{opacity:1}
html.ws3 #bf .bf-c.tgt2{box-shadow:inset 0 0 0 3px #2f8a4a}
html.ws3 #bf .bf-riv{background:none;box-shadow:none}html.ws3 #bf .bf-riv .rv-bd{background:none;box-shadow:none}
html.ws3 #bf .bf-pl{top:0!important;bottom:auto!important;margin-top:-17px!important}
html.ws3 #bf .rv-hd,html.ws3 #bf .rv-say{background:rgba(10,20,50,.86);padding:2px 8px}html.ws3 #bf .rv-hd{justify-self:start;border-radius:9px 9px 0 0;box-sizing:border-box}html.ws3 #bf .rv-say{border-radius:0 9px 9px 9px;justify-self:start;padding-bottom:5px}html.ws3.bf-wide #bf .rv-hd,html.ws3.bf-wide #bf .rv-say{padding:7px 12px;border-radius:10px}html.ws3 #bf .rv-row.need{background:rgba(255,196,40,.3)}
html.ws3.bf-wide #bf .bf-bd.wsc{font-size:16px}html.ws3 #bf .bf-sayw:not(:has(.bf-did)):not(:has(svg)):has(>.bf-say>span:empty){visibility:hidden}html.ws3 #bf .bf-drag{filter:none}html.ws3 #bf .bf-drag .bf-t{visibility:hidden}html.ws3 #bf .bf-drag b{position:relative;z-index:1;transform:translate(calc(var(--cs)*1.2),calc(var(--cs)*-.9))}html.ws3 #bf .bf-dov .bf-rack{outline:none;box-shadow:0 0 0 4px #ffe36b,0 0 22px 6px rgba(255,214,90,.9)}
html.ws3 #bf .bf-bd.wsc{padding:0 7px;font-size:13px;white-space:nowrap}html.ws3 #bf .bf-bd.wsr{left:0;padding:0 5px}html.ws3 #bf .bf-bd.wsc>b{display:inline-block;margin:0 6px 0 -7px;padding:0 7px;border-radius:12px;background:#2f8a4a;font-weight:900}html.ws3 #bf .bf-bd.wsc.wsr>b{margin:0 4px 0 -5px;padding:0 5px}
html.ws3 #bf .rv-src{animation:none}`;
const wsBusyPage=()=>BF.busy||BF.q.length>0;
const wsSun=6,wsRnd=rng(77);   // its own dice: the game's are never touched
function wsLoad(){if(WS3.img)return Promise.resolve();const f={plate:'kiln-disc',empty:'kiln-disc-empty',tray:'pool-oval',rack:'ui-rack-cell',floor:'ui-floor-cell',wall:'ui-wall-cell',sun:'token-sun'};WS3.img={};
  return Promise.all(Object.entries(f).map(([k,v])=>wsPic('media/'+v+'.webp').then(i=>WS3.img[k]=i)))}
function wsInst(S,g,m,n,cast){const i=new THREE.InstancedMesh(g,m,n);i.count=0;i.frustumCulled=false;i.castShadow=!!cast;i.receiveShadow=true;i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);i.setColorAt(0,new THREE.Color(1,1,1));S.scene.add(i);return i}
function wsOn(){if(WS3.on||!BF.root)return;let r;const cv=document.createElement('canvas');cv.id='ws3';cv.setAttribute('aria-hidden','true');
  try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){WS3.dead=true;GXL3.lost();return}
  const S=WS3.S={r,cv,im:WS3.img,scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(),aniso:Math.min(8,r.capabilities.getMaxAnisotropy())};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(WS3.S===S)wsStop(true)});
  r.info.autoReset=false;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;S.scene.background=new THREE.Color(0x5a4636);
  S.env=wsEnv(r);S.scene.environment=S.env.texture;
  S.scene.add(new THREE.HemisphereLight(0xf4f1ee,0xb08a68,1.15));const sun=S.sun=new THREE.DirectionalLight(0xffe4bd,2.0);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=2.2;S.scene.add(sun,sun.target);
  // tiles: one draw for the glaze and one for the clay of each colour, however many lie on the table
  const tg=wsTileGeo(),bg=wsShardGeo();S.geo=[tg,bg];S.tile=[];S.brk=[];S.ghost=[];
  for(let k=0;k<6;k++){const t=tileTextures(k,rng(1000+k*17));[t.map,t.nrm,t.rough].forEach(x=>x.anisotropy=S.aniso);
    const face=new THREE.MeshPhysicalMaterial({map:t.map,normalMap:t.nrm,normalScale:new THREE.Vector2(.42,.42),roughnessMap:t.rough,roughness:.62,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.8});if(k===PRISM){face.iridescence=.7;face.iridescenceThicknessRange=[180,520]}
    const body=new THREE.MeshStandardMaterial({map:wsBodyTex(S,k),roughness:.55,envMapIntensity:.5});S.tile.push(wsInst(S,tg,[face,body],170,true));
    const sh=new THREE.MeshStandardMaterial({color:0xd9a87c,roughness:.9,envMapIntensity:.4});S.brk.push(wsInst(S,bg,[face,sh],32,true));
    S.ghost.push(wsInst(S,tg,[new THREE.MeshBasicMaterial({map:t.map,transparent:true,opacity:.8,depthWrite:false}),new THREE.MeshBasicMaterial({color:TRIM[k],transparent:true,opacity:.35,depthWrite:false})],24,false))}
  S.held=wsInst(S,tg,new THREE.MeshBasicMaterial({color:0xffe14d,side:THREE.BackSide}),20,false);S.held.receiveShadow=false;
  // the sun token: a brass medal with the owner's picture
  const dg=new THREE.CylinderGeometry(.5,.5,.14,40);dg.translate(0,.07,0);S.geo.push(dg);const brass=new THREE.MeshStandardMaterial({color:0xffc53a,metalness:.25,roughness:.3,emissive:0x8a5200}),st=S.im.sun?wsTex(S,S.im.sun,true):null;if(st){st.center.set(.5,.5);st.rotation=0}
  S.sunT=wsInst(S,dg,[brass,st?new THREE.MeshStandardMaterial({map:st,emissiveMap:st,emissive:0xffb040,emissiveIntensity:.6,roughness:.32}):brass,brass],4,true);
  const pg=wsPlateGeo();S.geo.push(pg);const pm=i=>new THREE.MeshStandardMaterial(i?{map:wsTex(S,i,true),roughness:.26,envMapIntensity:.8}:{color:0xc0673f,roughness:.3});S.full=wsInst(S,pg,pm(S.im.empty),10,true);S.bare=wsInst(S,pg,Object.assign(pm(S.im.empty),{transparent:true,opacity:.36,depthWrite:false}),10,false);
  S.halo=wsInst(S,new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffc21f}),1,false);S.halo.receiveShadow=false;
  const rg=new THREE.RingGeometry(1.0,1.09,64);rg.rotateX(-Math.PI/2);S.geo.push(rg);S.ring=wsInst(S,rg,new THREE.MeshBasicMaterial({transparent:true,opacity:.96}),10,false);S.ring.receiveShadow=false;
  const cg=new THREE.TetrahedronGeometry(1);S.geo.push(cg);S.chips=wsInst(S,cg,new THREE.MeshStandardMaterial({roughness:.7}),40,true);
  BF.root.insertBefore(cv,BF.root.firstChild);document.documentElement.classList.add('ws3');
  WS3.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;WS3.on=true;WS3.geoKey='';WS3.objs=[];WS3.dirty=true;
  WS3.mo=new MutationObserver(()=>{WS3.dirty=true;wsWake()});WS3.mo.observe(BF.root,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden']});
  try{bfDraw()}catch(e){}wsWake()}
// everything goes: textures, buffers, the canvas and its context
function wsOff(){const S=WS3.S;if(!S)return;WS3.on=false;WS3.S=null;cancelAnimationFrame(WS3.raf);WS3.raf=0;WS3.mo.disconnect();document.documentElement.classList.remove('ws3');
  for(const o of WS3.objs)if(o.fly)o.fly.end();WS3.objs=[];WS3.ps=[];S.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();for(const m of [].concat(o.material||[])){for(const k of ['map','normalMap','roughnessMap'])if(m[k])m[k].dispose();m.dispose()}});S.env.dispose();S.r.dispose();try{S.r.forceContextLoss()}catch(e){}S.cv.remove();try{bfDraw()}catch(e){}}
function wsStop(lost){if(lost)GXL3.lost();WS3.dead=true;wsOff()}
function wsWake(){if(WS3.on&&!WS3.raf){WS3.last=performance.now();WS3.raf=requestAnimationFrame(wsFrame)}}
const wsBox=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}};
// ---------- the room: planes, bench, boards, floor, laid under the page's own places ----------
function wsRoom(){const S=WS3.S,W=S.cv.clientWidth,H=S.cv.clientHeight,me=BF.me,rows=[...me.querySelectorAll('.bf-row')],fl=me.querySelector('.bf-floor'),rv=!BF.rvp.hidden&&BF.rvp.querySelector('.rv-bd');if(!W||!rows.length||!fl)return false;
  const m=wsBox(me),r0=wsBox(rows[0]),r4=wsBox(rows[4]),fb=wsBox(fl),A={x:m.x+2,y:r0.y-7,w:m.w-4,h:r4.y+r4.h-r0.y+11},RB=rv&&wsBox(rv);
  const ks=[...BF.tbl.querySelectorAll('.bf-k')].map(e=>({b:wsBox(e),e})),pool=wsBox(BF.tbl.querySelector('.bf-pool'));const side=document.documentElement.classList.contains('bf-land')&&!document.documentElement.classList.contains('bf-wide');
  const cells=(root,own)=>[...root.querySelectorAll('[data-s]')].map(e=>{const s=e.dataset.s,b=wsBox(e),t=s[0]==='s'?'x':s[0];const q=s.split('_');if(t==='w'){const r=+q[1],c=+q[2];b.c=G.ex.gray?(printAt(r,c)>=0?printAt(r,c):null):WALLC(r,c)}b.t=t;return b}).filter(b=>b.w>2);
  const table=getComputedStyle(document.documentElement).getPropertyValue('--sg-table').replace(/^url\(["']?|["']?\)$/g,'').trim();
  const f=o=>[o.x,o.y,o.w,o.h].map(Math.round).join();const key=[W,H,f(A),f(fb),RB?f(RB):'',ks.map(k=>f(k.b)).join(';'),f(pool),table,BF.disp.ex.glass||'',G.ex.gray?1:0,sgLook,bfFocus(),rvSeat(),G.seed].join('|');
  S.fb=fb;S.kEls=ks;if(key===WS3.geoKey)return true;WS3.geoKey=key;for(const o of WS3.objs)o.snap=true;
  const pr=V3.q==='low'?1.5:Math.max(1.5,Math.min(2,devicePixelRatio||1));S.r.setPixelRatio(pr);S.r.setSize(W,H,false);wsCam(S,W,H);
  const g0=S.room;if(g0){S.scene.remove(g0);g0.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map!==S.tableT)o.material.map.dispose();o.material.dispose()}})}
  const room=S.room=new THREE.Group();S.scene.add(room);const add=(g,o,cast,name)=>{const q=new THREE.Mesh(g,new THREE.MeshStandardMaterial(Object.assign({roughness:.86,envMapIntensity:.35},o)));q.castShadow=!!cast;q.receiveShadow=true;q.name=name||'';room.add(q);return q};
  const bench=S.bench={p:new THREE.Vector3(0,0,0),a:0};
  const lean=(r,t)=>{const p=wsHit(S,r.x+r.w/2,r.y+r.h,bench);const pl={p,a:WSK.LEAN};p.addScaledVector(wsNormal(pl.a),t);return pl};
  S.A=A;S.board=lean(A,11);S.RB=RB;S.rival=RB?lean(RB,7):null;
  // the front edge of the bench lies just under my board; below it, far down, the stone floor
  const eY=side?H+60:A.y+A.h+2;S.floor=side?{p:new THREE.Vector3(0,2,0),a:0}:{p:new THREE.Vector3(0,-WSK.DROP,0),a:0};
  const R={x:-60,y:-40,w:W+120,h:eY+40};const setT=()=>{const t=S.tableT,i=t&&t.image;return (x,y)=>{if(!i)return [x/W,1-y/H];const s=Math.max(W/i.width,H/i.height);return [.5+(x-W/2)/(i.width*s),.5-(y-H/2)/(i.height*s)]}};
  const lay=()=>{if(WS3.S!==S)return;const o=room.getObjectByName('bench');if(o){room.remove(o);o.geometry.dispose();o.material.dispose()}const g=wsDrape(S,R,bench,48,32,setT()),wide=document.documentElement.classList.contains('bf-wide');if(wide)wsShade(g,R,48,32,[wsBox(BF.tbl),m,RB]);add(g,Object.assign({vertexColors:wide},S.tableT?{map:S.tableT,roughness:.8}:{color:0xe2c8a4}),true,'bench').material.shadowSide=THREE.DoubleSide;WS3.dirty=true;wsWake()};
  lay();if(table&&table!==S.tableU){S.tableU=table;wsPic(table).then(i=>{if(!i||WS3.S!==S)return;if(S.tableT)S.tableT.dispose();S.tableT=wsTex(S,i,true);S.tableT.wrapS=S.tableT.wrapT=THREE.MirroredRepeatWrapping;lay()})}
  const pc=i=>'#'+new THREE.Color(PCOL[i]).lerp(new THREE.Color('#7a4a24'),.35).getHexString();
  add(wsDrape(S,A,S.board,14,10,null,'solid'),{map:wsTex(S,wsPaintPanel(S,{r:A,k:2,cells:cells(me).filter(b=>b.t!=='x'),pc:pc(bfFocus()),frame:4,print:.5}),true)},true);
  if(RB)add(wsDrape(S,RB,S.rival,8,6,null,'solid'),{map:wsTex(S,wsPaintPanel(S,{r:RB,k:2.5,cells:cells(BF.rvp),pc:pc(rvSeat()),frame:2.5,print:.5}),true)},true);
  const wide=document.documentElement.classList.contains('bf-wide'),F=side?{x:fb.x-4,y:fb.y-3,w:fb.w+8,h:fb.h+6}:{x:-60,y:eY-30,w:W+120,h:H-eY+90};const fg=wsDrape(S,F,S.floor,48,6);if(wide)wsShade(fg,F,48,6,[fb]);add(fg,{vertexColors:wide,map:wsTex(S,wsPaintFloor(S,{r:F,k:Math.min(2,3000/F.w),s:fb.h,cells:cells(me).filter(b=>b.t==='x')}),true)},false);{const m=room.children[room.children.length-1].material;m.emissive=new THREE.Color(.34,.34,.34);m.emissiveMap=m.map}
  if(!side){const l=wsHit(S,-60,eY,bench),q=wsHit(S,W+60,eY,bench),g=new THREE.BoxGeometry(q.x-l.x,15,8);g.translate((l.x+q.x)/2,-7.5,l.z);add(g,{color:0x9a6234,roughness:.5},true)}
  // the tray in the middle: the owner's inlaid wood in a rim
  {const c=mkCanvas(420,300),x=c.getContext('2d');x.fillStyle='#8a5526';x.fillRect(0,0,420,300);const im=S.im.tray;if(im)x.drawImage(im,140,98,360,188,16,16,388,268);x.fillStyle='rgba(56,112,130,.88)';x.fillRect(16,16,388,268);x.strokeStyle='rgba(216,241,242,.4)';x.lineWidth=4;x.setLineDash([16,11]);x.strokeRect(40,40,340,220);
    const up={p:new THREE.Vector3(0,6,0),a:0},cy=pool.y+pool.h/2,cx=pool.x+pool.w/2,a={x:wsHit(S,pool.x+2,cy,up).x,z:wsHit(S,cx,pool.y,up).z},b={x:wsHit(S,pool.x+pool.w-2,cy,up).x,z:wsHit(S,cx,pool.y+pool.h,up).z},e=wsUnit(S,wsHit(S,cx,cy,up))*5;
    const bed=new THREE.PlaneGeometry(b.x-a.x,b.z-a.z);bed.rotateX(-Math.PI/2);bed.translate((a.x+b.x)/2,5,(a.z+b.z)/2);add(bed,{map:wsTex(S,c,true),roughness:.5});for(const [w,d,x0,z0] of [[b.x-a.x+e,e,(a.x+b.x)/2,a.z],[b.x-a.x+e,e,(a.x+b.x)/2,b.z],[e,b.z-a.z,a.x,(a.z+b.z)/2],[e,b.z-a.z,b.x,(a.z+b.z)/2]]){const g=new THREE.BoxGeometry(w,12,d);g.translate(x0,6,z0);add(g,{color:0xa8692f,roughness:.45},true)}}
  {const g=pool.w*.045,q=[[pool.x-g,pool.y+pool.h/2],[pool.x+pool.w+g,pool.y+pool.h/2],[pool.x+pool.w/2,pool.y-g],[pool.x+pool.w/2,pool.y+pool.h+g]].map(p=>wsHit(S,p[0],p[1],bench));S.trayB={x:(q[0].x+q[1].x)/2,z:(q[2].z+q[3].z)/2,w:q[1].x-q[0].x,d:q[3].z-q[2].z+16}}
  S.plates=ks.map(({b})=>{const p=wsHit(S,b.x+b.w/2,b.y+b.h/2,bench);return {p,r:b.w*.56*wsUnit(S,p)}});
  // sunlight from the window at the back left; it must reach every corner of the picture
  const L=Math.max(W,H*1.25),sun=S.sun,sc=sun.shadow.camera;sun.position.set(-.62*L,1.0*L,-.5*L);sun.target.position.set(0,0,0);const h=Math.max(W,H*1.3)*(wide?.75:.6);sc.left=-h;sc.right=h;sc.top=h*.95;sc.bottom=-h*.95;sc.near=L*.3;sc.far=L*2.4;sc.updateProjectionMatrix();
  return true}
// on a wide screen only the place where we play stands in the sun; pots and brushes round it lie in calm shade, as in today's view
function wsShade(g,R,nx,ny,B){const c=[],b=B.filter(Boolean);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=R.x+R.w*i/nx,y=R.y+R.h*j/ny,d=Math.min(...b.map(q=>Math.hypot(Math.max(q.x-x,0,x-q.x-q.w),Math.max(q.y-y,0,y-q.y-q.h)))),u=Math.min(1,Math.max(0,(d-14)/130)),k=u*u*(3-2*u);c.push(1-.76*k,1-.77*k,1-.7*k)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
// where a piece whose page element has the box b must lie: {p,a,s,yaw}
function wsSpot(b,key,want){const S=WS3.S,cx=b.x+b.w/2,cy=b.y+b.h/2,h=wsHash(key.length*3+key.charCodeAt(0),+(key.match(/\d+/g)||[0]).join('')+1);
  if(key[0]==='f'&&S.plates){const i=+key.slice(1).split('_')[0],K=S.plates[S.kEls.findIndex(k=>+k.e.dataset.bfsrc===i)];if(K){const kb=S.kEls.find(k=>+k.e.dataset.bfsrc===i).b,u=wsUnit(S,K.p),n=(G.fac[i]||[]).length>4||(BF.disp.fac[i]||[]).length>4,f=n?1.02:Math.max(.86,.65*want/Math.max(1,Math.abs(cx-kb.x-kb.w/2)));const s=Math.min(want*(n?1:1.08),K.r*.66/1.1)*u/ u;
      return {p:new THREE.Vector3(K.p.x+(cx-kb.x-kb.w/2)*f*u,K.r*.062,K.p.z+(cy-kb.y-kb.h/2)*f*u),a:0,s:s*u,yaw:(h-.5)*.2}}}
  const at=(pl,y,k,yaw)=>{const p=wsHit(S,cx,cy,pl),s=want*k*wsUnit(S,p);p.addScaledVector(wsNormal(pl.a),y*s);return {p,a:pl.a,s,yaw}};
  const inR=(r,g)=>r&&cx>r.x-g&&cx<r.x+r.w+g&&cy>r.y-g&&cy<r.y+r.h+g;
  if(inR(S.RB,2))return at(S.rival,key[0]==='w'?-.1:0,1,(h-.5)*.05);
  if(inR(S.A,2))return at(S.board,key[0]==='w'?-.1:-.03,key[0]==='w'?.93:.95,(h-.5)*(key[0]==='w'?.02:.06));
  if(inR(S.fb,8))return Object.assign(at(S.floor,0,key[0]==='s'?.8:.92,(h-.5)*.7),{low:1});
  const q=at({p:new THREE.Vector3(0,7,0),a:0},0,1,(h-.5)*.12);return q}
// ---------- the pieces: every tile of the page has one real tile; it keeps its body from place to place ----------
function wsColour(e){const u=e.querySelector('use');if(!u)return e.querySelector('image')?PRISM:-1;const h=u.getAttribute('href');return h==='#gzsun'?wsSun:+h.slice(3)}
function wsSync(){const S=WS3.S;if(!G||!BF.disp||!wsRoom())return;const want=[],ghosts=[];
  for(const e of BF.root.querySelectorAll('.bf-table [data-k],.bf-me [data-k],.bf-riv [data-k]')){if(e.classList.contains('hid'))continue;const c=wsColour(e);if(c<0)continue;const v=parseFloat(e.style.getPropertyValue('--v'))||0,b=wsBox(e);if(b.w<2)continue;
    want.push({key:e.dataset.k,c,b,v:v||b.w,up:e.classList.contains('up'),nud:e.classList.contains('nud'),dull:e.classList.contains('nofit'),gone:e.classList.contains('gone')?parseFloat(e.style.getPropertyValue('--d'))||0:-1,deal:e.classList.contains('deal')?parseFloat(e.style.animationDelay)||0:-1})}
  const free=new Set(WS3.objs.filter(o=>!o.fly&&!o.out));const near=(w,test)=>{let best=null,bd=1e18;for(const o of free)if(o.c===w.c&&test(o)){const d=o.key===w.key?-1:(o.hx-w.b.x-w.b.w/2)**2+(o.hy-w.b.y-w.b.h/2)**2;if(d<bd){bd=d;best=o}}return best};
  for(const w of want){const o=near(w,o=>o.key===w.key);if(o){w.o=o;free.delete(o)}}
  for(const w of want){if(!w.o){w.o=near(w,()=>true);if(w.o)free.delete(w.o)}const sp=wsSpot(w.b,w.key,w.v);let o=w.o;
    if(!o){o={c:w.c,p:sp.p.clone(),a:sp.a,s:sp.s,yaw:sp.yaw,tip:0,h:0,k:1};WS3.objs.push(o);if(w.deal>=0&&!WS3.calm){o.p.y+=S.H*.5;o.wait=w.deal/1000;o.fall=true}}
    if(o.snap){o.p.copy(sp.p);o.a=sp.a;o.s=sp.s;o.yaw=sp.yaw;o.snap=false}
    Object.assign(o,{key:w.key,hx:w.b.x+w.b.w/2,hy:w.b.y+w.b.h/2,to:sp,up:w.up&&w.c!==wsSun,dim:w.nud?.5:w.dull?.62:1,broken:w.key[0]==='x'&&w.c!==wsSun});
    if(w.gone>=0&&!o.out)o.out={t:-w.gone/1000,kind:'sweep'}}
  for(const o of free)if(!(o.keep>0))o.out={t:0,kind:'fade'};
  // what a rack or the wall would look like: see-through tiles
  for(const e of BF.me.querySelectorAll('.bf-t.gh')){const c=wsColour(e),b=wsBox(e.parentNode),k=e.parentNode.dataset.s;if(c>=0)ghosts.push({c,sp:wsSpot(b,k,b.w)})}
  wsCost(ghosts);S.gh=ghosts;WS3.mo.takeRecords()}
// before I let go: what every rack costs, on the rack itself; and for the rack under my finger, the tiles that would break
function wsCost(ghosts){const hp=!BF.busy&&me(),sel=hp&&G.phase==='offer'&&UI.sel;if(!sel){WS3.over=-1;return}const ms=movesFor(sel);const dg=BF.dg&&BF.dg.on?(BF.dg.over==null?-1:BF.dg.over):-1,only=ms.length===1?ms[0].line:-1,show=dg>=0?dg:WS3.over>=0?WS3.over:only;
  // the line over the board says the price of the place under my finger
  const say=BF.hint.querySelector('.bf-say>span:last-child');if(say&&BF.dg&&BF.dg.on){if(say.dataset.w==null)say.dataset.w=say.textContent;let t=say.dataset.w;if(dg>=0){const m=ms.find(m=>m.line===dg);if(!m)t=`Rack ${dg+1} can't take these`;else{try{const X=phNow(m,hp.i),c=X.tp?`${X.n} break${X.n>1?'':'s'} ${String(X.tp).replace('-','−')}`:X.pv.full?'full, none break':'none break';t=(dg<5?`Rack ${dg+1}: `:'Floor: ')+c}catch(e){}}}if(say.textContent!==t)say.textContent=t}
  for(const m of ms){let X;try{X=phNow(m,hp.i)}catch(e){continue}const row=BF.me.querySelector(`[data-bfrow="${m.line}"]`);if(!row)continue;
    if(m.line<5&&X.tp){const b=row.querySelector('.bf-bd:not(.rec)');if(b&&!b.classList.contains('wsc')){b.className='bf-bd bad wsc'+(m.line>2?' wsr':'');b.innerHTML=(X.pv.full&&X.pv.pts?`<b>+${X.pv.pts}</b>`:'')+(m.line<(document.documentElement.classList.contains('bf-wide')?3:X.pv.full&&X.pv.pts?1:2)?`${X.n} break${X.n>1?'':'s'} `:'')+String(X.tp).replace('-','−')}
      const t=row.querySelector('.bf-c.tgt');if(t&&!t.querySelector('em')&&X.pv.pts)t.insertAdjacentHTML('beforeend',`<em>+${X.pv.pts}</em>`)}
    if(m.line===show)for(const g of X.pv.ghost)if(g.sl[0]==='x'&&g.k<6){const e=BF.me.querySelector(`[data-s="${g.sl}"]`);if(e){const b=wsBox(e);ghosts.push({c:g.k,sp:wsSpot(b,g.sl,b.w)})}}}}
// ---------- a tile on its way ----------
function wsClaim(c,r){let best=null,bd=1e18;const x=r.left+r.width/2,y=r.top+r.height/2;for(const o of WS3.objs){if(o.c!==c||o.fly||o.out)continue;const d=(o.hx-x)**2+(o.hy-y)**2;if(d<bd){bd=d;best=o}}if(best&&bd<900)return best;
  const b={x:r.left,y:r.top,w:r.width,h:r.height},sp=wsSpot(b,'c_0',r.width);best={c,key:'',hx:x,hy:y,p:sp.p,a:sp.a,s:sp.s,yaw:sp.yaw,tip:0,h:0,k:1,dim:1,to:sp};WS3.objs.push(best);return best}
function wsFly(c,from,to,o){o=o||{};const b={x:to.left,y:to.top,w:to.width,h:to.height},S=WS3.S;let key='c_0';const e=[...BF.root.querySelectorAll('.bf-me [data-s],.bf-riv [data-s]')].find(e=>{const r=e.getBoundingClientRect();return Math.abs(r.left+r.width/2-to.left-to.width/2)<3&&Math.abs(r.top+r.height/2-to.top-to.height/2)<3});if(e)key=e.dataset.s;
  const ob=wsClaim(c,from),sp=wsSpot(b,key,key==='c_0'?Math.min(b.w,BF.cs):b.w),d=bfD(o.dur||540)/1000*(sp.low?1.25:1);ob.up=false;ob.dim=1;ob.out=null;
  return new Promise(k=>{let done=false;const end=()=>{if(done)return;done=true;k()};ob.fly={t:-bfD(o.delay||0)/1000,d:Math.max(.05,d),p0:ob.p.clone(),a0:ob.a,s0:ob.s,y0:ob.yaw,h0:ob.h,t0:ob.tip,sp,key,hop:(o.lift==null?42:o.lift)*1.5+10,low:sp.low&&c!==wsSun,hx:b.x+b.w/2,hy:b.y+b.h/2,end};wsWake()})}
function wsLand(o,f){o.fly=null;o.p.copy(f.sp.p);o.a=f.sp.a;o.s=f.sp.s;o.yaw=f.sp.yaw;o.tip=0;o.h=0;o.to=f.sp;o.key=f.key;o.hx=f.hx;o.hy=f.hy;o.keep=1.2;const w=f.key[0]==='w';
  if(f.low){o.broken=true;wsChips(o.p,10,TBASE[o.c],1);wsClay('crack')}else if(w){o.k=1.35;wsChips(o.p,7,'#f0e2c4',.5);wsClay('set')}else if(f.key[0]==='l'){o.k=1.14;wsClay('tap')}f.end();WS3.dirty=true}
function wsChips(p,n,col,v){if(WS3.calm)return;const u=WS3.S.H/724;for(let i=0;i<n&&WS3.ps.length<40;i++){const a=i/n*6.3+wsRnd();WS3.ps.push({p:p.clone(),v:new THREE.Vector3(Math.cos(a)*(50+wsRnd()*70)*u*v,(60+wsRnd()*110)*u*v,Math.sin(a)*(40+wsRnd()*50)*u*v),y:p.y,s:(1.3+wsRnd()*2.2)*u,t:0,r:a,c:new THREE.Color(i%3?col:'#d9a87c')})}}
// clay: a soft knock into wet plaster, a tap in the wooden row, a small crack on stone
function wsClay(n){if(!SND.on||!SND.ctx||SND.ctx.state!=='running')return;const q=.92+wsRnd()*.16;try{
  if(n==='set'){tone(210*q,.13,{to:96,v:.34});noise(.07,{ft:'lowpass',f:900,v:.3});clink(1180*q,.035,.045)}
  else if(n==='tap'){tone(420*q,.05,{type:'triangle',to:260,v:.1});clink(1560*q,0,.05)}
  else{noise(.09,{f:2600*q,fto:1100,q:1.2,v:.2});clink(1900*q,.01,.07);clink(2500*q,.07,.045);clink(1500*q,.12,.03)}}catch(e){}}
// ---------- in my hand: the group lies side by side under the finger, above everything on the page ----------
function wsHand(S,x,y,i,n,s){const c=Math.min(n,4),w=wsHit(S,x,y-BF.cs*.75,{p:new THREE.Vector3(0,BF.cs*5,0),a:0});return {p:new THREE.Vector3(w.x+((i%c)-(c-1)/2)*s*.98,w.y+(i>=c?s*.35:0)+(i%2)*1.5,w.z+(i>=c?s*.5:0)),tip:.42,yaw:(i-(n-1)/2)*-.07}}
// the page's words lie over the 3D picture, so the held tiles are drawn once more, by the same light, onto a small picture that follows the finger
function wsSprite(g){const S=WS3.S,held=WS3.objs.filter(o=>o.up&&!o.fly&&!o.out);if(!held.length)return;const keep=[WS3.objs,S.gh,S.scene.background,WS3.ps],n=held.length,pr=S.r.getPixelRatio(),w=Math.min(BF.cs*6,S.W),h=BF.cs*4;
  WS3.objs=held.map((o,i)=>{const q=wsHand(S,S.W/2,S.H/2,i,n,o.to.s);return {c:o.c,p:q.p,a:0,tip:q.tip,yaw:q.yaw,s:o.to.s*1.08,h:0,k:1,up:true}});S.gh=[];WS3.ps=[];S.scene.background=null;S.room.visible=false;S.bareTable=true;wsDraw();
  const c=document.createElement('canvas');c.width=w*pr;c.height=h*pr;c.className='wshand';c.style.cssText=`position:absolute;width:${w}px;height:${h}px;left:${BF.cs*.6-w/2}px;top:${BF.cs*.9-h/2}px`;c.getContext('2d').drawImage(S.cv,(S.W-w)/2*pr,(S.H-h)/2*pr,w*pr,h*pr,0,0,w*pr,h*pr);g.appendChild(c);
  [WS3.objs,S.gh,S.scene.background,WS3.ps]=keep;S.room.visible=true;S.bareTable=false}
// ---------- one picture ----------
const wsEase=u=>u<.5?2*u*u:1-(2-2*u)**2/2;
function wsStep(dt){const S=WS3.S,fast=BF.fast?4:1;let busy=false;const drag=BF.dg&&BF.dg.on&&WS3.drag;const held=WS3.objs.filter(o=>o.up&&!o.fly&&!o.out);
  for(const o of WS3.objs){if(o.keep>0){o.keep-=dt;busy=true;if(o.keep<=0)WS3.dirty=true}
    if(o.k>1){o.k=Math.max(1,o.k-dt*3.2);busy=true}
    if(o.fly){busy=true;const f=o.fly;f.t+=dt*fast;if(f.t<=0)continue;const u=Math.min(1,f.t/f.d);if(u>=1){wsLand(o,f);continue}const e=WS3.calm?u:wsEase(u);
      o.p.lerpVectors(f.p0,f.sp.p,e);if(f.low&&f.sp.p.y<-9){const E=f.edge||(f.edge=wsHit(S,f.hx,S.A.y+S.A.h,S.board).add(new THREE.Vector3(0,o.s*.6,o.s*.75))),v=Math.min(1,u/.55),q=Math.max(0,(u-.55)/.45);if(u<.55){o.p.lerpVectors(f.p0,E,wsEase(v)).addScaledVector(wsNormal(WSK.LEAN),Math.sin(Math.PI*v)*o.s*.9)}else{o.p.lerpVectors(E,f.sp.p,q);o.p.y=E.y+(f.sp.p.y-E.y)*q*q}o.tip=WS3.calm?0:q*1.9}else{if(!WS3.calm)o.p.y+=Math.sin(Math.PI*u)*f.hop*wsUnit(S,o.p);o.tip=WS3.calm?0:Math.sin(Math.PI*u)*.22+f.t0*(1-u)}
      o.a=f.a0+(f.sp.a-f.a0)*e;o.s=f.s0+(f.sp.s-f.s0)*e;o.yaw=f.y0+(f.sp.yaw-f.y0)*e;o.h=f.h0*(1-e);continue}
    if(o.out){busy=true;o.out.t+=dt*fast;const t=o.out.t;if(t>0){const u=t/(o.out.kind==='sweep'?.5:.16);if(o.out.kind==='sweep'){if(!WS3.calm){o.p.z+=dt*fast*260*u*S.H/724;o.yaw+=dt*fast*2}}else o.p.y+=o.out.hop?dt*90:0;o.k=Math.max(.01,1-u);if(u>=1)o.dead=true}continue}
    const T=o.to;if(!T)continue;if(o.wait>0){o.wait-=dt*fast;busy=true;continue}
    if(o.fall){o.vy=(o.vy||0)+dt*fast*5200*S.H/724;o.p.y-=o.vy*dt*fast;if(o.p.y<=T.p.y){o.p.y=T.p.y;if(o.vy>400*S.H/724){o.vy*=-.22}else{o.fall=false;o.vy=0}}busy=true;continue}
    let x=T.p.x,y=T.p.y,z=T.p.z,a=T.a,h=0,tip=0,yaw=T.yaw,s=T.s;
    if(o.up){const i=held.indexOf(o),n=held.length;h=.85;tip=.3;s*=1.08;if(T.a===0)z+=T.s*.55;if(drag){const q=wsHand(S,drag.x,drag.y,i,n,T.s);x=q.p.x;y=q.p.y;z=q.p.z;h=0;tip=q.tip;yaw=q.yaw}}
    const k=WS3.calm?1:1-Math.exp(-dt*(drag&&o.up?26:15)),go=(v,t)=>{const d=t-v;return Math.abs(d)<.002*S.H?t:v+d*k};const q=[o.p.x,o.p.y,o.p.z,o.a,o.h,o.tip,o.yaw,o.s].join();
    o.p.set(go(o.p.x,x),go(o.p.y,y),go(o.p.z,z));const g2=(v,t)=>Math.abs(t-v)<.004?t:v+(t-v)*k;o.a=g2(o.a,a);o.h=g2(o.h,h);o.tip=g2(o.tip,tip);o.yaw=g2(o.yaw,yaw);o.s=g2(o.s,s);if(q!==[o.p.x,o.p.y,o.p.z,o.a,o.h,o.tip,o.yaw,o.s].join())busy=true}
  WS3.objs=WS3.objs.filter(o=>!o.dead);for(const c of WS3.ps){c.t+=dt;c.v.y-=dt*620*S.H/724;c.p.addScaledVector(c.v,dt);if(c.p.y<c.y+c.s*.5){c.p.y=c.y+c.s*.5;c.v.multiplyScalar(.35);c.v.y=Math.abs(c.v.y)}}WS3.ps=WS3.ps.filter(c=>c.t<.75);return busy||WS3.ps.length>0}
const wsTmp={};
function wsDraw(){const S=WS3.S,V=wsTmp.M?wsTmp:Object.assign(wsTmp,{M:new THREE.Matrix4(),Q:new THREE.Quaternion(),Y:new THREE.Quaternion(),v:new THREE.Vector3(),s:new THREE.Vector3(),X:new THREE.Vector3(1,0,0),U:new THREE.Vector3(0,1,0),c:new THREE.Color()});
  const all=[...S.tile,...S.brk,...S.ghost,S.sunT,S.full,S.bare,S.halo,S.ring,S.chips,S.held];for(const m of all)m.count=0;
  const put=(m,p,ax,yaw,s,sy,col)=>{V.Q.setFromAxisAngle(V.X,ax);V.Q.multiply(V.Y.setFromAxisAngle(V.U,yaw));V.M.compose(p,V.Q,V.s.set(s,sy==null?s:sy,s));const i=m.count++;m.setMatrixAt(i,V.M);m.setColorAt(i,col)};
  const inHand=!S.bareTable&&BF.dg&&BF.dg.g&&BF.dg.g.querySelector('.wshand');
  for(const o of WS3.objs){if(o.wait>0||inHand&&o.up)continue;const w=o.k<1?o.k:1;V.v.copy(o.p);if(o.h)V.v.addScaledVector(wsNormal(o.a+.35),o.h*o.s);V.c.setScalar(o.dim==null?1:o.dim);
    const m=o.c===wsSun?S.sunT:(o.broken&&!o.fly?S.brk:S.tile)[o.c];put(m,V.v,o.a+o.tip,o.yaw,o.s*w,o.s*w*(o.k>1?o.k:1),V.c);if(o.c===wsSun&&o.key==='sun'&&!o.fly&&!o.out){V.c.setHex(0xfff3b8);put(S.ring,V.v.set(o.p.x,o.p.y+o.s*.1,o.p.z),0,0,o.s*.5,null,V.c)}if(o.up&&!o.fly&&o.c!==wsSun){V.c.setScalar(1);V.v.addScaledVector(wsNormal(o.a+o.tip),-o.s*.05);put(S.held,V.v,o.a+o.tip,o.yaw,o.s*1.17,o.s*1.35,V.c)}}
  for(const g of S.gh||[]){V.c.setScalar(1);if(g.c<6)put(S.ghost[g.c],V.v.copy(g.sp.p),g.sp.a,g.sp.yaw,g.sp.s*.86,g.sp.s*.5,V.c)}
  if(!S.bareTable)S.kEls.forEach(({e},i)=>{const K=S.plates[i],n=+e.dataset.bfsrc,empty=!(BF.disp.fac[n]||[]).length,cl=e.classList;V.c.setScalar(1);if(cl.contains('k-gold'))V.c.multiply(wsTmp.g||(wsTmp.g=new THREE.Color(1.25,1.0,.55)));put(empty?S.bare:S.full,K.p,0,n*1.3,K.r,null,V.c);
    const can=cl.contains('can')||cl.contains('shto'),kind=empty?0:cl.contains('k-share')?0x35b8ac:cl.contains('k-keep')?0x6b6d73:0;if((can&&!cl.contains('allno'))||kind){V.c.setHex(cl.contains('shto')?0xfff0a0:can&&!kind?0xffc21f:kind);put(S.ring,V.v.set(K.p.x,2.5,K.p.z),0,0,K.r,null,V.c)}});
  if(!S.bareTable&&S.trayB&&BF.tbl.querySelector('.bf-pool.can')){const t=S.trayB;V.M.compose(V.v.set(t.x,1.5,t.z),V.Q.identity(),V.s.set(t.w,1,t.d));S.halo.setMatrixAt(0,V.M);S.halo.setColorAt(0,V.c.setScalar(1));S.halo.count=1}
  for(const c of WS3.ps)put(S.chips,c.p,c.r+c.t*9,c.r,c.s*Math.min(1,(.75-c.t)*5),null,c.c);
  for(const m of all){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.visible=m.count>0}
  S.r.info.reset();S.r.render(S.scene,S.cam)}
function wsFrame(){WS3.raf=0;if(!WS3.on)return;const n=performance.now(),dt=Math.min(.25,Math.max(.001,(n-WS3.last)/1000));WS3.last=n;
  if(!G||BF.root.classList.contains('empty')){wsOff();return}
  try{if(WS3.dirty){WS3.dirty=false;wsSync()}const busy=wsStep(dt);if(WS3.S.A){wsDraw();GXL3.frame()}if(busy||WS3.dirty||BF.dg&&BF.dg.on)WS3.raf=requestAnimationFrame(wsFrame)}catch(e){console.error(e);wsStop(true)}}
WS3.info=()=>{const S=WS3.S;return S?{calls:S.r.info.render.calls,tris:S.r.info.render.triangles,tex:S.r.info.memory.textures,geo:S.r.info.memory.geometries,objs:WS3.objs.length,pr:S.r.getPixelRatio()}:null};
// ---------- hooks: the pictures of ui9.js that show a tile on its way, and a little more room on a wide screen ----------
{const st=document.createElement('style');st.textContent=WSCSS;document.head.appendChild(st);
 const f0=bfFly,d0=bfDrop,p0=bfFlip,z0=bfSizes,r0=bfRing;
 bfFly=function(c,from,to,o){return WS3.on&&from&&to&&ANIM?wsFly(c,from,to,o):f0.apply(this,arguments)};
 bfDrop=function(c,from,o){if(!WS3.on||!from||!ANIM)return d0.apply(this,arguments);const ob=wsClaim(c,from);ob.up=false;ob.out={t:-bfD((o&&o.delay)||0)/1000,kind:'fade',hop:1};wsWake();return new Promise(k=>setTimeout(k,bfD(((o&&o.delay)||0)+260)))};
 bfFlip=function(){if(!WS3.on)return p0.apply(this,arguments)};
 const wide=()=>WS3.on&&document.documentElement.classList.contains('bf-wide')&&innerHeight>900;
 bfSizes=function(){z0.apply(this,arguments);if(!wide())return;BF.cs=64;BF.root.style.setProperty('--cs','64px');BF.root.style.setProperty('--rc','52px');BF.root.style.setProperty('--th','320px');BF.th=BF.tbl.clientHeight||320;BF.tw=BF.tbl.clientWidth||BF.tw};
 bfRing=function(W,H,n){if(!wide())return r0.apply(this,arguments);const k=1.1,R=r0(W/k,H/k,n);R.K.forEach(p=>{p.x*=k;p.y*=k});for(const a of ['ks','cx','cy','pw','ph','gr'])R[a]*=k;return R};
 document.addEventListener('pointermove',e=>{if(!WS3.on)return;WS3.drag={x:e.clientX,y:e.clientY};if(BF.dg&&BF.dg.on){WS3.dirty=true;if(WS3.S.A){if(!BF.dg.g.querySelector('.wshand')){wsSync();wsSprite(BF.dg.g)}}wsWake();return}
   if(e.pointerType!=='touch'&&UI.sel){const r=e.target.closest&&e.target.closest('.bf-me [data-bfrow]'),v=r?+r.dataset.bfrow:-1;if(v!==WS3.over){WS3.over=v;WS3.dirty=true;wsWake()}}});
 addEventListener('resize',()=>{WS3.dirty=true;wsWake()});addEventListener('pagehide',()=>wsOff());
 // the workshop opens with a game and closes with it
 GXL3.run(()=>wsStop(),()=>wsBusyPage()||WS3.objs.some(o=>o.fly)||!!(BF.dg&&BF.dg.on));
 const look=()=>{if(WS3.dead||!GXL3.may())return;const want=!!G&&BF.on&&!BF.root.hidden&&!BF.root.classList.contains('empty')&&!UI.modal;if(want&&!WS3.on&&!WS3.loading){WS3.loading=true;wsLoad().then(()=>{WS3.loading=false;if(GXL3.may())wsOn()})}};
 const _wr=bfRender;bfRender=function(){const r=_wr.apply(this,arguments);look();return r};look()}

/* The Sun Palace as a model (3D look): the facade of journey-map.js in relief. Walls stand before the hills, roofs and ledges before the walls, every arch is a
   niche, won tiles lie glazed in it, the great sun is a raised disc. Drawn ONCE for every opening of the map; numbers, faces, the lit stop and every tap stay as
   they are. No WebGL or any fault: the drawn palace stays. */
(function () { 'use strict';
  // two pictures in (the colours; how high everything stands, white = high), one out: the same place as a model, lit from the top left, with shadows that fall
  var LIT = ['precision highp float; varying vec2 vUv; uniform sampler2D pic; uniform sampler2D hgt; uniform vec2 px; uniform float high; uniform float gloss; uniform float cut;',
    'float H(vec2 p){ float a=texture2D(hgt,p).r, b=textureLod(hgt,p,2.2).r, c=textureLod(hgt,p,3.6).r; a*=smoothstep(cut,cut*1.6+.001,a); return a*clamp(.25+.45*b/max(a,.02)+.4*c/max(a,.02),0.,1.); }',   // full in the middle, rounded towards every edge
    'void main(){ float h=H(vUv); vec2 e=px*1.6; vec3 n=normalize(vec3((H(vUv-vec2(e.x,0.))-H(vUv+vec2(e.x,0.)))*high,(H(vUv-vec2(0.,e.y))-H(vUv+vec2(0.,e.y)))*high,3.2));',
    ' vec3 l=normalize(vec3(-.55,.62,.62)); float d=max(0.,dot(n,l)), sh=0.; for(int i=1;i<=30;i++){ float t=float(i)*high*.055; vec2 q=vUv+vec2(-.66,.75)*t*px; sh=max(sh,smoothstep(0.,.1,H(q)-h-t*.66/high)*(1.-float(i)/42.)); }',
    ' float ao=clamp((textureLod(hgt,vUv,4.).r-h)*1.1,0.,.3); vec3 c=pow(texture2D(pic,vUv).rgb,vec3(2.2)); float s=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),26.)*gloss*step(.05,h);',
    ' c*=(.5+.82*d*(1.-.62*sh))*(1.-ao)*mix(vec3(1.),vec3(.9,.94,1.08),sh*.8); c+=s*(1.-sh)*vec3(1.,.95,.85); gl_FragColor=vec4(pow(c,vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/120.,1.); }'].join('\n');
  function lit(R, pic, hgt, high, gloss, cut) {
    var tx = function (c) { var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }, a = tx(pic), b = tx(hgt), g = new THREE.PlaneGeometry(2, 2), s = new THREE.Scene(), c = document.createElement('canvas'); c.width = pic.width; c.height = pic.height;
    var m = new THREE.ShaderMaterial({ uniforms: { pic: { value: a }, hgt: { value: b }, px: { value: new THREE.Vector2(1 / pic.width, 1 / pic.height) }, high: { value: high }, gloss: { value: gloss }, cut: { value: cut || 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: LIT, depthTest: false }), q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q);
    R.setSize(pic.width, pic.height, false); R.render(s, new THREE.Camera()); c.getContext('2d').drawImage(R.domElement, 0, 0); [a, b, g, m].forEach(function (o) { o.dispose(); }); return c;
  }
  var NS = 'http://www.w3.org/2000/svg', turn = 0, url = null, kept = null;
  // how high each part of the drawing stands, by its colour in journey-map.js
  var HIGH = { '#b9d2b0': .1, '#9cc08f': .16, '#c98a5a': .3, '#a5663a': .34, '#f8edd2': .42, '#ecd2a0': .5, '#dd9c76': .5, '#cfe0d0': .5, '#c47f58': .58, '#b5532d': .64, '#8e3e20': .8, '#a5532f': .74, '#4f7a4a': .6, '#6b4426': .4, '#e4cf9f': .78, '#f4e6c6': .68, '#ead9b4': .74 };
  function grey(v) { v = Math.round(v * 255); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function flat(e, v) { var f = e.getAttribute('fill'), s = e.getAttribute('stroke'); if (f && f !== 'none') e.setAttribute('fill', grey(v)); if (s && s !== 'none') e.setAttribute('stroke', grey(f && f !== 'none' ? v : Math.min(1, v + .05))); }
  function height(svg) {   // the same drawing in greys
    var c = svg.cloneNode(true); [].forEach.call(c.querySelectorAll('text,.halo,image,rect[fill="transparent"]'), function (e) { e.remove(); });
    [].forEach.call(c.querySelectorAll('use'), function (u) { var r = document.createElementNS(NS, 'rect'); ['x', 'y', 'width', 'height'].forEach(function (k, i) { r.setAttribute(k, +u.getAttribute(k) + (i < 2 ? .7 : -1.4)); }); r.setAttribute('fill', '#fff'); r.setAttribute('rx', 1.5); u.replaceWith(r); });
    [].forEach.call(c.children, function (e) { if (e.tagName === 'defs') return; var f = e.getAttribute('fill') || '', k = e.getAttribute('class') || '';
      if (/^url/.test(f)) return e.setAttribute('fill', '#000');
      if (/jstop/.test(k)) { [].forEach.call(e.querySelectorAll('*'), function (q, i) { if (q.tagName === 'g') return; var tile = q.parentNode.classList.contains('mos'); if (tile) return flat(q, q.getAttribute('fill') === '#fff' ? .56 : .42); if (q.tagName === 'rect') return flat(q, .7); if (q.parentNode === e) { if (q.getAttribute('fill') !== 'none') q.setAttribute('fill', grey(.3)); q.setAttribute('stroke', grey(.72)); } else flat(q, .3); }); return; }
      if (/\bray\b/.test(k)) return flat(e, /\bon\b/.test(k) ? .95 : .6); if (e.tagName === 'g') { [].forEach.call(e.children, function (q) { flat(q, .98); }); return; }
      if (e.getAttribute('stroke') === '#fff8ea') return e.remove();   // smoke has no body
      flat(e, HIGH[f] || (f === '#fff' ? .92 : f === 'none' ? .46 : .72)); });
    return c; }
  function colours(svg) { var c = svg.cloneNode(true); [].forEach.call(c.querySelectorAll('text,.halo,image,rect[fill="transparent"]'), function (e) { e.remove(); }); [].forEach.call(c.querySelectorAll('.jstop>rect'), function (e) { e.remove(); }); c.insertAdjacentHTML('afterbegin', [].map.call(document.querySelectorAll('symbol[id^="gz"]'), function (s) { return s.outerHTML; }).join('')); return c; }
  function raster(c, w, h) { return new Promise(function (ok, no) { var vb = c.getAttribute('viewBox').split(' '); c.setAttribute('width', w); c.setAttribute('height', h); c.setAttribute('viewBox', vb.join(' ')); var i = new Image(); i.onload = function () { var q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(i, 0, 0, w, h); URL.revokeObjectURL(i.src); ok(q); }; i.onerror = no; i.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' })); }); }
  function lay(svg, u) { var i = document.createElementNS(NS, 'image'), vb = svg.viewBox.baseVal, stops = svg.querySelectorAll('.jstop'); i.setAttribute('href', u); i.setAttribute('width', vb.width); i.setAttribute('height', vb.height); i.setAttribute('class', 'map3');
    [].forEach.call(svg.children, function (e) { if (!/^(defs|text)$/.test(e.tagName) && !e.classList.contains('jstop')) e.style.display = 'none'; }); svg.insertBefore(i, svg.firstChild);
    [].forEach.call(stops, function (s) { if (s.classList.contains('pop')) return; [].forEach.call(s.querySelectorAll('path:not(.halo),use,.mos'), function (e) { e.style.display = 'none'; }); }); }   // a stop that is being tiled right now stays drawn
  function raise(svg) {
    if (svg.querySelector('.map3')) return; var me = ++turn, vb = svg.viewBox.baseVal, k = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)) * svg.clientWidth / vb.width; if (!(k > 0)) return; k = Math.min(k, 2600 / vb.width); var w = Math.round(vb.width * k), h = Math.round(vb.height * k), key = svg.innerHTML.length + '|' + svg.querySelectorAll('.done').length + '|' + w + 'x' + h;
    if (kept === key && url) return lay(svg, url);
    Promise.all([raster(colours(svg), w, h), raster(height(svg), w, h)]).then(function (c) { if (me !== turn || !svg.isConnected) return; var R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }), o; try { R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setPixelRatio(1); o = lit(R, c[0], c[1], (vb.width > 700 ? 34 : 15) * k, .3); } finally { R.dispose(); R.forceContextLoss(); }
      return new Promise(function (ok) { o.toBlob(ok, 'image/webp', .94); }).then(function (f) { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); kept = key; if (me === turn && svg.isConnected) lay(svg, url); }); }).catch(function (e) { console.warn('palace stays drawn:', e); }); }
  function look() { var s = document.getElementById('jmap'); if (s && !s.dataset.m3 && GXL3.may()) { s.dataset.m3 = 1; raise(s); } }
  new MutationObserver(look).observe(document.body, { childList: true, subtree: true }); look();
})();
