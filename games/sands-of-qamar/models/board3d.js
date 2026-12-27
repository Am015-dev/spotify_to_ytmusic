/* Shapes for the 3D land (?look=3d): the six tribes as small people, what stands on each kind of tile, a tent. Only geometry, no state.
   Measure: 1 = the width of a tile. y is up, z comes towards the player. Loaded with board3d.js in models/board3d.js. */
var SHAPE3=(()=>{const T=THREE,C0=new T.Color(),M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3();
  // many painted bodies melted into one geometry
  class Clay{constructor(){this.p=[];this.n=[];this.c=[]}
    add(g,hex,x=0,y=0,z=0,o={}){g=g.index?g.toNonIndexed():g;E.set(o.rx||0,o.ry||0,o.rz||0);const s=o.s||[1,1,1];M.compose(P.set(x,y,z),Q.setFromEuler(E),S.set(s[0],s[1],s[2]));g.applyMatrix4(M);C0.set(hex);const a=g.attributes;for(let i=0;i<a.position.count;i++){this.p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));this.n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));this.c.push(C0.r,C0.g,C0.b)}g.dispose();return this}
    box(w,h,d,hex,x,y,z,o){return this.add(new T.BoxGeometry(w,h,d),hex,x,y+h/2,z,o)}
    cyl(a,b,h,hex,x,y,z,n=10,o){return this.add(new T.CylinderGeometry(a,b,h,n),hex,x,y+h/2,z,o)}
    ball(r,hex,x,y,z,s,n=9){return this.add(new T.SphereGeometry(r,n,Math.max(3,n-3)),hex,x,y,z,{s})}
    turn(pts,hex,x=0,y=0,z=0,n=9){return this.add(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),n),hex,x,y,z)}
    done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));return g}}
  // the ink line round a body: the same body, a little fatter, seen from inside
  const fat=(g,d)=>{const o=g.clone(),p=o.attributes.position,n=o.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*d,p.getY(i)+n.getY(i)*d,p.getZ(i)+n.getZ(i)*d);o.deleteAttribute('color');return o};
  const HUE={vizier:['#eeb21c','#a86a08'],elder:['#fffaf0','#c9b995'],merchant:['#3f9440','#1f5a26'],builder:['#2b66cc','#173a7d'],assassin:['#c63a26','#741a10'],artisan:['#8a55b8','#4f2a73']},SKIN='#e7b27c';
  function person(k){const [a,b]=HUE[k],c=new Clay();
    c.turn([[.094,.03],[.1,.05],[.088,.16],[.07,.27],[.04,.345],[0,.35]],a).turn([[.103,.028],[.106,.052],[.1,.078]],b);
    for(const s of [-1,1])c.ball(.03,a,s*.077,.25,.022,[1,2.2,1.1],5).ball(.021,SKIN,s*.082,.175,.035,null,4);
    if(k!=='assassin')c.ball(.06,SKIN,0,.4,.005,[1,1.06,1],8);
    if(k==='vizier')c.turn([[.066,.425],[.086,.45],[.08,.49],[.03,.565],[0,.58]],a).ball(.02,'#fff2b8',0,.59,0,null,5).ball(.017,b,0,.465,.078,null,4);
    if(k==='elder')c.turn([[.078,.36],[.08,.43],[.06,.48],[0,.5]],a,0,0,-.016).ball(.042,'#ffffff',0,.345,.048,[.9,1.6,.6],5).cyl(.01,.01,.5,'#8a5a2c',.112,.02,.045,4).ball(.021,'#d9a63c',.112,.535,.045,null,4);
    if(k==='merchant')c.ball(.075,a,0,.46,-.004,[1.15,.66,1.1],8).ball(.038,b,0,.505,-.01,[1.1,.7,1.1],6).ball(.016,'#ffd968',0,.468,.08,null,4).ball(.05,'#c98d45',-.105,.11,.05,[1,1.15,.9],6);
    if(k==='builder')c.cyl(.103,.103,.018,b,0,.438,0,9).turn([[.074,.452],[.07,.49],[0,.53]],a).cyl(.01,.01,.24,'#8a5a2c',.108,.09,.06,4).box(.085,.045,.045,'#7d8488',.108,.32,.06);
    if(k==='assassin')c.turn([[.078,.33],[.086,.39],[.072,.47],[.028,.55],[0,.58]],a,0,0,-.012).ball(.05,'#2b1512',0,.4,.052,[.95,1.05,.75],8).ball(.009,'#ffe9b0',-.02,.408,.088,null,4).ball(.009,'#ffe9b0',.02,.408,.088,null,4);
    if(k==='artisan')c.turn([[.064,.435],[.052,.535],[0,.538]],a).ball(.013,'#ffd968',.045,.52,.035,null,4);
    return c.done()}
  const boot=()=>new Clay().ball(.03,'#4a2c18',0,.022,.012,[.9,.8,1.45],5).done();
  // what stands on a tile, at the back, between the sign and the number. Nothing here looks like a grown palm or a palace: those two are worth points
  const awn=(c,x,z,w,cols,h=.17)=>{for(const s of [-1,1])for(const d of [-.055,.065])c.cyl(.008,.008,h,'#7a4b22',x+s*w*.45,0,z+d,4);const n=6;for(let i=0;i<n;i++)c.box(w/n,.014,.17,cols[i%2],x-w/2+(i+.5)*w/n,h,z,{rx:.32});c.box(w*.84,.055,.05,'#a86a35',x,0,z+.045);for(let i=0;i<4;i++)c.ball(.02,['#d2452d','#eeb21c','#5e9a3c','#8a55b8'][i],x-w*.3+i*w*.2,.068,z+.05,null,5)};
  const hut=(c,x,z,w,h,hex)=>{c.box(w,h,w*.86,hex,x,0,z).box(w*1.06,.02,w*.92,'#c98f58',x,h,z).box(w*.24,h*.5,.01,'#5b3418',x-w*.12,0,z+w*.435).box(w*.18,h*.22,.01,'#3f6f9e',x+w*.24,h*.45,z+w*.435)};
  const LAND={
    oasis(c){c.cyl(.2,.2,.012,'#6f9b4a',0,0,-.07,16,{s:[1.15,1,.72]}).cyl(.17,.17,.014,'#2aa3b8',0,.004,-.07,16,{s:[1.15,1,.7]}).cyl(.09,.09,.016,'#8fdde2',-.03,.005,-.085,12,{s:[1.3,1,.45]});
      for(const [x,z,k] of [[-.2,-.16,1],[.19,-.17,1.1],[-.06,-.21,.8],[.22,-.02,.7],[-.23,-.01,.75]])for(let i=0;i<5;i++){const a=i*1.257;c.cyl(0,.014*k,.1*k,i%2?'#4c8a3f':'#6ea84b',x+Math.cos(a)*.022,0,z+Math.sin(a)*.022,4,{rz:-Math.cos(a)*.5,rx:Math.sin(a)*.5})}},
    small(c){awn(c,0,-.1,.32,['#f8ecd2','#cf4f2c']);c.cyl(.03,.024,.06,'#b56a36',.21,0,-.02,7).cyl(.022,.018,.05,'#d08a4a',-.21,0,0,7)},
    large(c){awn(c,-.155,-.13,.27,['#f8ecd2','#2f5fa8']);awn(c,.155,-.13,.27,['#f3c34a','#b5371f']);c.box(.1,.03,.06,'#8a4fa0',0,0,0).cyl(.026,.02,.06,'#b56a36',-.27,0,-.01,7).cyl(.026,.02,.06,'#b56a36',.27,0,-.01,7)},
    village(c,full){if(!full)hut(c,.02,-.17,.17,.2,'#e2a878');hut(c,-.17,-.12,.15,.15,'#f3dfb8');hut(c,.19,-.1,.13,.12,'#f7ead0');c.cyl(.03,.034,.035,'#b9a888',-.03,0,.0,8).cyl(.022,.022,.037,'#2a7f96',-.03,0,.0,8)},
    sacred(c){c.box(.46,.022,.2,'#e9d6a8',0,0,-.1).box(.26,.1,.15,'#f6ecd2',0,.02,-.12).box(.27,.022,.16,'#2f63b0',0,.115,-.12).box(.07,.075,.01,'#23406e',0,.02,-.042).turn([[.1,0],[.115,.045],[.095,.1],[.04,.145],[0,.165]],'#2aa3a0',0,.135,-.12,11).ball(.018,'#eec24a',0,.31,-.12,null,5);for(const s of [-1,1])c.cyl(.022,.026,.2,'#f6ecd2',s*.19,.02,-.11,7).cyl(0,.034,.05,'#2aa3a0',s*.19,.22,-.11,7)},
    workshop(c){c.turn([[.12,0],[.125,.06],[.09,.15],[.035,.2],[.035,.24],[0,.24]],'#c9693d',-.1,0,-.11).ball(.045,'#ffb03a',-.1,.05,-.0,[1,.9,.35],7).box(.2,.02,.09,'#8a5a2c',.15,.09,-.1);for(const s of [-1,1])c.box(.02,.09,.07,'#6e4420',.15+s*.08,0,-.1);c.cyl(.03,.02,.04,'#e0a63a',.11,.11,-.1,7).cyl(.02,.026,.05,'#d08a4a',.19,.11,-.1,7)},
    exchange(c){[['#eeb21c',-.2,-.05],['#c63a26',-.07,-.14],['#6b9a3c',.07,-.05],['#a8571f',.2,-.13]].forEach(([h,x,z])=>c.cyl(.066,.055,.045,'#a87038',x,0,z,9).cyl(0,.058,.085,h,x,.045,z,9))},
    city(c){c.box(.42,.09,.08,'#e9d3a0',0,0,-.12);for(const x of [-.21,-.07,.07,.21])c.cyl(.04,.045,.17,'#f3e2b8',x,0,-.11,8).cyl(0,.052,.07,x*x<.01?'#2f63b0':'#8a55b8',x,.17,-.11,8);c.box(.06,.07,.02,'#5b3418',0,0,-.075)},
    lake(c){c.cyl(.42,.42,.012,'#3f9fb5',0,0,.12,22,{s:[1.02,1,.98]}).cyl(.3,.3,.014,'#62c0cc',-.03,.002,.1,20,{s:[1.02,1,.9]}).cyl(.12,.12,.016,'#a7e4e6',.08,.003,.0,14,{s:[1.6,1,.4]});c.box(.2,.03,.06,'#8a5a2c',.02,.01,.2).cyl(.006,.006,.2,'#5b3418',.02,.03,.2,4).box(.01,.12,.1,'#fff2d6',.02,.08,.2,{ry:1.2})},
    ravine(c){[[-.24,-.05,.12,.26],[.2,-.1,.13,.3],[-.02,-.16,.1,.2],[.28,.2,.09,.16],[-.28,.24,.1,.18]].forEach(([x,z,r,h],i)=>c.turn([[r,0],[r*.9,h*.45],[r*.55,h*.5],[r*.5,h],[0,h]],i%2?'#b5653a':'#cf7f4c',x,0,z,7));c.box(.34,.01,.12,'#4a2c20',0,0,.12,{ry:.3})}};
  const tent=()=>new Clay().cyl(.0,.2,.3,'#ffffff',0,0,0,8).cyl(.012,.012,.08,'#7a4b22',0,.29,0,5).box(.09,.13,.02,'#6a4a30',0,0,.165,{rx:-.5}).done();
  // fewer corners for a model that stands on many tiles: corners in the same small cell become one
  function lean(g,cells){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,ix=g.index,cnt=ix?ix.count:p.count,key=new Map(),R=[];const at=i=>{const k=[0,1,2].map(d=>Math.round(p.array[i*3+d]*cells)).join();let e=key.get(k);if(!e){e={i:R.length,s:[0,0,0],m:[0,0,0],uv:[uv.getX(i),uv.getY(i)],n:0};key.set(k,e);R.push(e)}for(let d=0;d<3;d++){e.s[d]+=p.array[i*3+d];e.m[d]+=n.array[i*3+d]}e.n++;return e.i};
    const map=[];for(let i=0;i<p.count;i++)map.push(at(i));const out=[];for(let i=0;i<cnt;i+=3){const t=[0,1,2].map(k=>map[ix?ix.getX(i+k):i+k]);if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])out.push(...t)}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(R.flatMap(e=>e.s.map(v=>v/e.n)),3));o.setAttribute('normal',new T.Float32BufferAttribute(R.flatMap(e=>{const l=Math.hypot(...e.m)||1;return e.m.map(v=>v/l)}),3));o.setAttribute('uv',new T.Float32BufferAttribute(R.flatMap(e=>e.uv),2));o.setIndex(out);o.computeVertexNormals();return o}
  // the owner's palm in clean colours: at this size its painted skin turns to brown spots
  function leaf(g){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=Math.hypot(x,z);C0.set(y<.12?'#e2bd72':d<.13&&y<.6?'#a26f3f':d<.27&&y<.56?'#e08f2c':'#2c9457');if(y>=.56)C0.lerp(new T.Color('#8fcf5a'),Math.min(.75,Math.max(0,(y-.6)*1.6)));C0.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv')}
  // the camel in two pieces: the wooden body, and the cloth on its back, which takes the colour of its owner
  function cloth(g){const p=g.attributes.position,ix=g.index.array,a=[],b=[];g.computeBoundingBox();const l=g.boundingBox,lx=l.max.x-l.min.x,lz=l.max.z-l.min.z,k=lx>lz?0:2,lo=k?l.min.z:l.min.x,len=Math.max(lx,lz);let hi=0,at=0;   // the hump: the highest point of the back half away from the head
    let top=0,head=0;for(let i=0;i<p.count;i++)if(p.array[i*3+1]>top){top=p.array[i*3+1];head=(p.array[i*3+k]-lo)/len}const flip=head>.5;const u=i=>{const v=(p.array[i*3+k]-lo)/len;return flip?1-v:v};
    for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],x=(u(t[0])+u(t[1])+u(t[2]))/3,y=(p.array[t[0]*3+1]+p.array[t[1]*3+1]+p.array[t[2]*3+1])/3;(x>.4&&x<.86&&y>.56?b:a).push(...t)}
    return [a,b].map(q=>{const o=g.clone();o.setIndex(q);o.deleteAttribute('uv');return o})}
  return {leaf,cloth,Clay,HUE,LAND,person,boot,tent,fat,lean}})();

;
/* The land in 3D (?look=3d). Drawing only: it reads G, UI and what lights() gives and never makes a move.
   A tilted camera without perspective: every 3D tile lies exactly under its touch tile (#grid), so touches, the line and all texts are today's.
   Hooks: view.js render() calls BOARD3.sync(L); view.js animate() leaves out the flat walker while BOARD3.on. Nothing moves = nothing is drawn. */
var BOARD3=(()=>{const T=THREE,TILT=39*Math.PI/180,SI=Math.sin(TILT),CO=Math.cos(TILT),PAD=14,INK='#3b2314';
  const B={on:false,r:null,figs:[],trail:[],built:{},mesh:{},stats:()=>({calls:B.calls,tris:B.tris,ms:B.ms,frames:B.frames,figs:B.figs.length,geo:B.r?B.r.info.memory.geometries:0,tex:B.r?B.r.info.memory.textures:0})};B.frames=0;
  const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),s3=new T.Vector3(),col=new T.Color(),own=[];   // own: everything that is mine to throw away
  const keep=o=>(own.push(o),o),css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#c98a12',now=()=>performance.now(),ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  // three.js takes its names from Math.random, the die of the computer player: here it gets a die of its own, so a seeded game stays the same game
  let die=7;const aside=f=>{const keepR=Math.random;Math.random=()=>(die=(die*16807)%2147483647)/2147483647;try{return f()}finally{Math.random=keepR}};
  // ---------- pictures drawn once: frames, arrow, steps, shadow, signs ----------
  function draw(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
  const round=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
  const frameTex=(ins,lw,dash)=>draw(256,226,(x,w,h)=>{x.strokeStyle='#fff';x.lineWidth=lw;if(dash)x.setLineDash([26,16]);round(x,ins+lw/2,ins+lw/2,w-2*ins-lw,h-2*ins-lw,18-ins/2);x.stroke()});
  const flat=o=>keep(new T.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false},o)));
  function many(k,g,m,n,order){const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.renderOrder=order;o.setColorAt(0,col.set('#fff'));B.scene.add(o);keep(o);return B.mesh[k]=o}
  const start=()=>{for(const k in B.mesh)B.mesh[k].count=0};
  function put(k,x,y,z,sx,sy,sz,hex,ry,rz,rx){const o=B.mesh[k];if(!o||o.count>=o.instanceMatrix.count)return;e3.set(rx||0,ry||0,rz||0,'YXZ');m4.compose(v3.set(x,y,z),q4.setFromEuler(e3),s3.set(sx,sy,sz));o.setMatrixAt(o.count,m4);o.setColorAt(o.count,col.set(hex||'#fff'));o.count++}
  function open(){const cv=document.createElement('canvas');cv.id='q3v';cv.setAttribute('aria-hidden','true');B.cv=cv;
    B.r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});B.r.setClearColor(0,0);B.scene=new T.Scene();B.cam=new T.OrthographicCamera(0,1,0,1,-4000,4000);B.cam.rotation.x=-TILT;
    B.scene.add(new T.HemisphereLight('#fff6e2','#b98a5c',2.1));const d=new T.DirectionalLight('#ffeccb',2.1);d.position.set(-1.1,2,1.3);B.scene.add(d);
    const ground=keep(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)),lam=keep(new T.MeshLambertMaterial({vertexColors:true,transparent:true}));B.lam=lam;B.ground=ground;
    many('shade',ground,flat({map:draw(64,64,(x)=>{const g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(60,30,8,.6)');g.addColorStop(.55,'rgba(60,30,8,.38)');g.addColorStop(1,'rgba(60,30,8,0)');x.fillStyle=g;x.fillRect(0,0,64,64)})}),420,4);
    const side=draw(8,8,x=>{x.fillStyle='#fff';x.fillRect(0,0,8,8)});many('side',keep(new T.PlaneGeometry(1,1)),keep(new T.MeshBasicMaterial({map:side})),64,1);
    many('veil',ground,flat({color:'#f6ead0',opacity:.5}),64,2);many('rim',ground,flat({map:frameTex(0,14)}),64,2.5);many('lit',ground,flat({map:frameTex(11,17)}),64,2);many('soft',ground,flat({map:frameTex(9,8)}),64,2);many('ring',ground,flat({map:frameTex(0,13,1),depthTest:false}),64,3);
    many('rug',ground,flat({map:draw(192,96,(x,w,h)=>{x.lineWidth=7;x.strokeStyle=INK;x.fillStyle='#f0c04a';round(x,6,6,w-12,h-12,34);x.fill();x.stroke();x.strokeStyle='#b5371f';x.lineWidth=6;round(x,20,20,w-40,h-40,24);x.stroke()})}),2,3);
    many('step',ground,flat({map:draw(64,64,x=>{x.fillStyle=INK;x.beginPath();x.arc(32,32,31,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(32,32,21,0,7);x.fill()}),depthTest:false}),160,4);
    many('arrow',ground,flat({map:draw(128,128,x=>{x.lineJoin='round';x.lineWidth=13;x.strokeStyle=INK;x.fillStyle='#fff';x.beginPath();x.moveTo(64,10);x.lineTo(116,70);x.lineTo(84,70);x.lineTo(84,116);x.lineTo(44,116);x.lineTo(44,70);x.lineTo(12,70);x.closePath();x.stroke();x.fill()}),depthTest:false}),6,9);
    many('glow',ground,flat({map:draw(128,128,x=>{x.strokeStyle=INK;x.lineWidth=20;x.beginPath();x.arc(64,64,50,0,7);x.stroke();x.strokeStyle='#fff';x.lineWidth=11;x.beginPath();x.arc(64,64,50,0,7);x.stroke()})}),60,4);
    const inkM=keep(new T.MeshBasicMaterial({color:INK,side:T.BackSide,transparent:true}));
    for(const c of TRIBES){const g=keep(SHAPE3.person(c));many('b-'+c,g,lam,70,6);many('o-'+c,keep(SHAPE3.fat(g,.0115)),inkM,70,5);
      const dark=c==='vizier'||c==='elder';many('s-'+c,keep(new T.PlaneGeometry(.15,.15).rotateX(-.3).translate(0,.185,.115)),keep(new T.MeshBasicMaterial({map:draw(96,96,x=>{x.scale(4,4);x.lineJoin='round';const p=new Path2D(SIGN[c]);x.lineWidth=dark?2.2:3.4;x.strokeStyle=dark?'rgba(255,250,235,.9)':'rgba(40,18,8,.55)';x.stroke(p);x.fillStyle=dark?'#33200f':'#fffdf4';x.fill(p)}),transparent:true,depthWrite:false})),70,7)}
    many('boot',keep(SHAPE3.boot()),lam,320,6);many('tent',keep(SHAPE3.tent()),lam,6,6);
    // the owner's palm, palace and camel; the page has fetched them already for the title and the piece list
    for(const [n,cells] of [['palm',0],['palace',0],['camel',21]])GXGLB.load('models/'+n+'-lite.glb').then(s=>aside(()=>{if(!B.on)return;let me;s.updateMatrixWorld(true);s.traverse(x=>{if(x.isMesh)me=x});const a=me.geometry,g=new T.BufferGeometry(),f=k=>{const o=a.attributes[k],z=o.itemSize,v=new Float32Array(o.count*z);for(let i=0;i<o.count;i++)for(let d=0;d<z;d++)v[i*z+d]=o['get'+'XYZ'[d]](i);return new T.BufferAttribute(v,z)};for(const k of ['position','normal','uv'])g.setAttribute(k,f(k));if(a.index)g.setIndex(a.index.clone());g.applyMatrix4(me.matrixWorld);g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(1/h,1/h,1/h);
      // two sorts of camel: a finer one while few are out, a plain one for a full table (triangles)
      if(cells){const m=keep(new T.MeshLambertMaterial({transparent:true,emissive:'#4a3018'})),mc=keep(new T.MeshLambertMaterial({transparent:true}));for(const [k,z] of [['',cells],['2',14]]){const u=SHAPE3.lean(g,z),two=SHAPE3.cloth(u);u.dispose();many('camel'+k,keep(two[0]),m,48,6);many('cloth'+k,keep(two[1]),mc,48,6)}g.dispose()}
      else if(n==='palm'){SHAPE3.leaf(g);many(n,keep(g),keep(new T.MeshLambertMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,emissive:'#12301c'})),64,6)}else many(n,keep(g),keep(new T.MeshLambertMaterial({transparent:true,map:me.material.map,emissive:'#ffffff',emissiveMap:me.material.map,emissiveIntensity:.45})),40,6);wake()})).catch(e=>console.error('3d model '+n,e));
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();close()});
    const st=document.createElement('style');st.id='q3s';st.textContent=`body.look3d #brd>#q3v{position:absolute;left:${-PAD}px;top:${-PAD}px;pointer-events:none}body.look3d #grid{position:relative;z-index:1}
body.look3d .tile{background:none;box-shadow:none}body.look3d .tile .land,body.look3d .tile .ppl,body.look3d .tile .own,body.look3d .tile .built,body.look3d .fly.walk{visibility:hidden}body.look3d .tile::after,body.look3d .tile.ring:not(.wr):not(.wb)::before{display:none}body.look3d .tile.ring.wr::before{border:0;inset:4% -6px 4% auto}body.look3d .tile.ring.wb::before{border:0;inset:auto 4% -6px}body.look3d .tile.dim .val,body.look3d .tile.dim .does{opacity:1}
body.look3d .tile .val,body.look3d .tile .does{box-shadow:0 1px 3px rgba(60,30,5,.5)}
#q3c{position:absolute;inset:0;z-index:4;pointer-events:none;font-weight:800;color:#fff}#q3c b{position:absolute;transform:translate(-50%,-50%);min-width:17px;height:17px;padding:0;border-radius:10px;background:${INK};border:1.5px solid #fffaf0;box-sizing:content-box;font-size:15px;line-height:17px;text-align:center}
#q3c .deed{position:absolute;transform:translate(-50%,-50%);display:flex;align-items:center;gap:1px;height:27px;padding:0 5px;border-radius:14px;background:#fffaf0;border:2px solid #7a4d06;color:${INK};font-size:17px;white-space:nowrap;box-shadow:0 2px 5px rgba(60,30,5,.5);--pw:16px}#q3c .deed .pc{width:21px;height:21px}
html[data-mode=pc] #q3c b{min-width:22px;height:22px;line-height:22px;font-size:17px;border-radius:13px}html[data-mode=pc] #q3c .deed{height:36px;font-size:21px;gap:3px;padding:0 9px;border-radius:19px;--pw:22px}html[data-mode=pc] #q3c .deed .pc{width:29px;height:29px}`;document.head.appendChild(st);
    B.chips=document.createElement('div');B.chips.id='q3c';B.chips.setAttribute('aria-hidden','true')}
  // ---------- the ground: one plate a kind with the owner's picture, and what stands on it. Made again only when the board or its size changes ----------
  const rects=()=>[...$('#grid').children].map(e=>({i:+e.dataset.tile,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}));
  const gz=y=>y/SI;   // a line y pixels down the board lies here on the ground
  function lay(){const R=rects(),key=G.seed+':'+G.board.map(t=>t.k[0]+t.k[1]+(t.pal?1:'')).join('')+R.map(r=>[r.x,r.y,r.w,r.h]).join('|');if(B.key===key)return;const fresh=B.seed!==G.seed;B.key=key;B.seed=G.seed;B.R={};for(const r of R){r.u=Math.min(r.w,r.h*1.13);r.top=r.h*.94;B.R[r.i]=r}if(fresh){B.figs=[];B.built={};B.trail=[]}else for(const f of B.figs)f.x=null;
    const b=$('#brd'),W=b.offsetWidth+2*PAD,H=b.offsetHeight+2*PAD;B.r.setPixelRatio(clamp(devicePixelRatio||1,1.5,2));B.r.setSize(W,H);Object.assign(B.cam,{left:-PAD,right:W-PAD,top:PAD,bottom:PAD-H});B.cam.updateProjectionMatrix();
    for(const o of B.land||[]){B.scene.remove(o);o.userData.g&&o.userData.g.dispose()}B.land=[];
    const c=new SHAPE3.Clay(),by={};for(const r of R){const k=G.board[r.i].k;(by[k]=by[k]||[]).push(r)}B.tex=B.tex||{};
    for(const k in by){if(!B.tex[k]){B.tex[k]=paint(k)}const o=new T.InstancedMesh(B.ground,B.tex[k],by[k].length);o.renderOrder=1;o.frustumCulled=false;by[k].forEach((r,j)=>o.setMatrixAt(j,m4.compose(v3.set(r.x+r.w/2,0,gz(r.y+r.top/2)),q4.identity(),s3.set(r.w,1,gz(r.top)))));B.scene.add(o);B.land.push(o);
      for(const r of by[k]){const n=c.p.length;SHAPE3.LAND[k]&&SHAPE3.LAND[k](c,G.board[r.i].pal>0);const ox=r.x+r.w/2,oz=gz(r.y+r.h*.4);for(let j=n;j<c.p.length;j+=3){c.p[j]=c.p[j]*r.u+ox;c.p[j+1]*=r.u;c.p[j+2]=c.p[j+2]*r.u+oz}}}
    const g=c.done(),o=new T.Mesh(g,B.lam);o.renderOrder=3;o.frustumCulled=false;o.userData.g=g;B.scene.add(o);B.land.push(o)}
  // the owner's picture, paler as today, with a trodden sandy place at the front where the people stand
  function paint(k){const c=document.createElement('canvas');c.width=300;c.height=250;const x=c.getContext('2d'),t=keep(new T.CanvasTexture(c)),m=keep(new T.MeshBasicMaterial({map:t,transparent:true}));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const go=im=>{x.save();round(x,0,0,300,250,16);x.clip();x.fillStyle='#f7ecd0';x.fillRect(0,0,300,250);if(im){x.globalAlpha=.72;const s=Math.max(300/im.width,250/im.height);x.drawImage(im,150-im.width*s/2,125-im.height*s/2,im.width*s,im.height*s);x.globalAlpha=1}if(!TILEDEF[k].block){x.translate(150,176);x.scale(1,.5);const g=x.createRadialGradient(0,0,40,0,0,150);g.addColorStop(0,'rgba(247,226,180,.95)');g.addColorStop(.7,'rgba(247,226,180,.75)');g.addColorStop(1,'rgba(247,226,180,0)');x.fillStyle=g;x.fillRect(-150,-150,300,300)}x.restore();t.needsUpdate=true};
    go();const im=new Image;im.onload=()=>{if(B.on){go(im);wake()}};im.src='media/tile-'+k+'.webp';return m}
  // ---------- where everybody stands: one block a colour, a gap between colours, the number at the block ----------
  function places(r,list,y,room,big,dx=0){const n={},o=[],tags=[];for(const c of list)n[c]=(n[c]||0)+1;const cs=TRIBES.filter(c=>n[c]),wide=c=>n[c]>1?2:1,p=.195*(big||1),g=.07*(big||1),full=cs.reduce((a,c)=>a+wide(c)*p,0)+(cs.length-1)*g,k=Math.min(1,room/(full+.06)),sc=Math.max(.68,Math.min(1,k*1.08))*(big||1);let x=dx-full*k/2;
    for(const c of cs){const w=wide(c)*p*k;for(let j=0;j<n[c];j++){const row=j>>1,last=n[c]%2&&j===n[c]-1&&n[c]>1;o.push({c,x:r.x+r.w/2+(x+(last?w/2:(j%2+.5)*p*k))*r.u,y:y-row*.1*r.u,s:sc})}if(n[c]>1)tags.push({c,n:n[c],x:r.x+r.w/2+(x+w/2)*r.u,y:y-.005*r.u});x+=w+g*k}return {o,tags}}
  // everyone who already stands somewhere keeps standing or walks: nobody appears out of nothing in a walk
  function crowd(){const mv=G.move,want=[],tags=[];for(const t of G.board){const r=B.R[t.i];if(!r)continue;const hand=mv&&mv.at===t.i?sortP(mv.hand):[],few=new Set(hand).size+new Set(t.m).size<=4&&t.m.length&&hand.length,dx=few?(hand.length>2?.27:.21):0;if(t.m.length){const a=places(r,sortP(t.m),r.y+r.h*(few?.74:hand.length?.49:.86),few?.44:hand.length?.8:.92,few?.9:hand.length?.86:1,-dx);a.o.forEach(q=>want.push(Object.assign(q,{t:t.i,hand:false})));if(hand.length&&!few)a.tags.forEach(g=>g.y-=.34*r.u);tags.push(...a.tags)}
      if(hand.length){const a=places(r,hand,r.y+r.h*.88,few?.48:.84,1,dx);a.o.forEach(q=>want.push(Object.assign(q,{t:t.i,hand:true})));tags.push(...a.tags)}}
    const snap=!B.figs.length||!ANIM||B.calm,have=B.figs.filter(f=>!f.gone),t0=now(),use=(f,q)=>{const far=f.x==null||f.t!==q.t,d=snap||f.x==null?0:T_(far?430:220);q.done=f.done2=true;Object.assign(f,{t:q.t,hand:q.hand,s:q.s,fx:f.x==null?q.x:f.x,fy:f.y==null?q.y:f.y,tx:q.x,ty:q.y});if(f.x==null)f.x=q.x,f.y=q.y;if(!d||Math.hypot(f.tx-f.fx,f.ty-f.fy)<.5){f.x=q.x;f.y=q.y;f.t0=0}else{f.t0=t0;f.d=d}};
    for(const f of have)f.done2=false;const same=(f,q)=>f.c===q.c&&f.t===q.t;
    for(const pass of [(f,q)=>same(f,q)&&f.hand===q.hand,same,(f,q)=>f.c===q.c&&f.hand,(f,q)=>f.c===q.c])for(const q of want){if(q.done)continue;let b=null,bd=1e9;for(const f of have)if(!f.done2&&pass(f,q)){const d=f.x==null?0:Math.hypot(f.x-q.x,f.y-q.y);if(d<bd){bd=d;b=f}}if(b)use(b,q)}
    for(const q of want)if(!q.done){const f={c:q.c,ph:B.figs.length%7};B.figs.push(f);use(f,q)}
    // whom the last colour takes: the last one still walks up to them, then they leave together
    const a=G.act;have.filter(f=>!f.done2).forEach((f,i)=>{if(snap||f.x==null){f.gone=1;f.out=0;return}const r=a&&a.color===f.c?B.R[a.tile]:null;f.gone=1;f.out=t0+T_(r?540+i*110:120);f.od=T_(320);f.fall=!r;if(r&&f.t!==a.tile){Object.assign(f,{fx:f.x,fy:f.y,tx:r.x+r.w/2,ty:r.y+r.h*.9,t0,d:T_(430),t:a.tile,hand:false})}});
    if(snap)B.figs=B.figs.filter(f=>!f.gone);B.tags=tags}
  const T_=ms=>ANIM?ms/(UI.speed||1):0;
  function things(){const t0=now(),snap=B.first!==G.seed||!ANIM||B.calm;B.first=G.seed;for(const t of G.board){for(const [k,n,d] of [['palm',t.palm,620],['palace',t.pal,620],['camel'+(t.tent!=null?'t':''),owner(t)!=null?1:0,820]]){const id=t.i+k,o=B.built[id]=B.built[id]||[];while(o.length>n)o.pop();while(o.length<n)o.push(snap?0:t0+T_(d))}}}
  // ---------- numbers and deeds: flat, sharp, above the land ----------
  function chips(L){let h='';const at=(x,y)=>`left:${x.toFixed(1)}px;top:${y.toFixed(1)}px`;const mine=!!me()&&G.step==='move'&&G.move&&G.move.hand.length===1;B.ends=[];
    for(const g of B.tags)h+=`<b style="${at(g.x,g.y)}">${g.n}</b>`;
    for(const t of G.board){const r=B.R[t.i];for(const [n,x] of [[t.palm,.36],[t.pal,.64]])if(r&&n>2)h+=`<b style="${at(r.x+r.w*x,r.y+r.h*.4)}">${n}</b>`}
    if(mine)for(const m of validMoves(G.cur))if(m.act==='step'){const f=foresee({s:G.move.start,e:m.tile,c:m.c,path:G.move.path.concat(m.tile)}),r=B.R[m.tile];if(!f||!r)continue;B.ends.push({i:m.tile,c:m.c});
      const got={merchant:'+'+f.goods+pic('icon-basket'),builder:'+'+f.coins+pic('icon-coin'),assassin:f.kill?f.n+pawn('assassin'):pawn('assassin','gone'),artisan:'+1'+pic('back-copper')}[m.c]||'+'+f.n+pawn(m.c);   // what the last colour brings, in one glance; the line says it in words
      h+=`<span class="deed" data-end="${m.tile}" style="${at(clamp(r.x+r.w/2,38,B.W-38),r.y+r.h*.31)}">${got}${f.claim?pic('token-camel-'+G.cur):''}</span>`}
    if(B.chips._h!==h){B.chips.innerHTML=h;B.chips._h=h}}
  // ---------- one picture ----------
  function sync(L){if(!B.on)return;if(!G||!$('#grid').children.length)return;const b=$('#brd');if(B.cv.parentNode!==b){b.prepend(B.cv);b.append(B.chips)}B.W=b.offsetWidth;B.L=L;aside(lay);crowd();things();chips(L);
    // the way of this walk stays on the ground until the next one starts
    if(G.move)B.trail=G.move.path.slice();else if(G.act&&B.act!==G.act){if(B.trail.length&&B.trail[B.trail.length-1]!==G.act.tile)B.trail=B.trail.concat(G.act.tile)}else if(G.phase==='bid'&&!UI.rings.length&&!UI.mine.length)B.trail=[];B.act=G.act;wake()}
  const wake=()=>{B.dirty=true;if(B.on&&!B.raf)B.raf=requestAnimationFrame(frame)};
  function frame(){B.raf=0;if(!B.on||!G||document.hidden)return;const more=aside(()=>{const m=pose();B.r.render(B.scene,B.cam);return m});B.dirty=false;B.frames++;B.calls=B.r.info.render.calls;B.tris=B.r.info.render.triangles;if(more&&!B.raf)B.raf=requestAnimationFrame(frame)}
  const grown=(at,t)=>{if(!at)return 1;const k=clamp((t-at)/(T_(620)||1),0,1);return k<=0?0:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2)};
  function pose(){const t=now(),L=B.L;let more=false;start();const plain=G.board.filter(q=>q.camel!=null).length>20?'2':'',gold=css('--pick'),go=css('--go'),foe=css('--foe');
    for(const t1 of G.board){const r=B.R[t1.i];if(!r)continue;const cx=r.x+r.w/2,cz=gz(r.y+r.top/2),d=gz(r.top),o=owner(t1),lit=L.lit.has(t1.i),at=G.move&&G.move.at===t1.i;
      const pl=(k,hex,y,grow)=>put(k,cx,y,cz,r.w+(grow||0),1,d+(grow||0),hex);
      put('side',cx,-(r.h-r.top)/2/CO,gz(r.y+r.top),r.w-5,(r.h-r.top)/CO,1,t1.block?'#8a6238':t1.blue?'#2c5fae':'#b8452c');
      if(L.dim&&!lit&&!at)pl('veil','#fff',.1);pl('rim',o!=null?PCOL[o]:'#a37a48',.2);
      if(L.sel===t1.i||L.point===t1.i)pl('lit',go,.3);else if(at)pl('lit',INK,.3);else if(lit)pl(L.soft?'soft':'lit',gold,.3);
      if(UI.rings.includes(t1.i))pl('ring',foe,.4,4);else if(UI.mine.includes(t1.i)&&!at)pl('ring',go,.4,4);
      // grown palms, palaces, whose tile it is
      const crowded=t1.m.length||at,base=r.y+r.h*.5,row=[];for(const k of ['palm','palace'])(B.built[t1.i+k]||[]).slice(0,2).forEach((a,j)=>row.push([k,a]));
      row.forEach(([k,a],j)=>{const s=grown(a,t),w=row.length>2?.17:.24,x=cx+(j-(row.length-1)/2)*w*r.u,h=(k==='palm'?.66:.52)*r.u*(row.length>2?.82:1);if(a&&t<a+T_(640))more=true;if(s<=0)return;put(k,x,0,gz(base),h*(k==='palm'?1:1.02),h*s,h,'#fff',k==='palm'?.4+j:.35);put('shade',x+.03*r.u,.5,gz(base+.02*r.u),.36*r.u,1,.2*r.u)});
      for(const k of ['camel','camelt'])for(const a of B.built[t1.i+k]||[]){const s=grown(a,t);if(a&&t<a+T_(640))more=true;if(s<=0||o==null)continue;const x=r.x+r.w*(crowded?.2:row.length?.3:.5),y=r.y+r.h*(crowded?.6:.8),h=(crowded?.36:.52)*r.u,m=k==='camel'?'camel'+plain:'tent';put('shade',x,.5,gz(y),h*1.15,1,h*.55);const e=m==='tent'?1.9*h:h,up=(1-Math.min(1,s))*r.u*.8,c1=mixc(PCOL[o],.08);put(m,x,up,gz(y),e,e*Math.max(.3,s),e,m==='tent'?c1:'#e9bd7c',m==='tent'?0:-.5);if(m!=='tent')put('cloth'+plain,x,up,gz(y),h*1.03,h*Math.max(.3,s)*1.015,h*1.03,c1,-.5)}}
    // the way walked, and the next steps as arrows
    const mid=i=>{const r=B.R[i];return r&&{x:r.x+r.w/2,y:r.y+r.h*.72,r}};for(let i=1;i<B.trail.length;i++){const a=mid(B.trail[i-1]),b=mid(B.trail[i]);if(!a||!b)continue;const n=Math.max(2,Math.round(Math.hypot(b.x-a.x,b.y-a.y)/(a.r.u*.15)));for(let j=i===1?0:1;j<=n;j++)put('step',a.x+(b.x-a.x)*j/n,.6,gz(a.y+(b.y-a.y)*j/n),a.r.u*.085,1,a.r.u*.085/SI,'#ffd257')}
    if(G.move&&me()){const a=B.R[G.move.at];for(const i of L.lit){const b=B.R[i];if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,h=Math.abs(dx)>Math.abs(dy);if(Math.min(Math.abs(dx),Math.abs(dy))>4)continue;const s=a.u*.25,x=h?(dx>0?a.x+a.w:a.x):a.x+a.w/2,y=h?a.y+a.h*.62:dy>0?a.y+a.h+(b.y-a.y-a.h>20?-s*.35:s*.1):a.y-(a.y-b.y-b.h>20?-s*.35:s*.1);if(L.sel!=null&&L.sel!==i)continue;put('arrow',x,.7,gz(y),s,1,s/SI,L.sel===i?go:gold,h?(dx>0?-1:1)*Math.PI/2:dy>0?Math.PI:0)}}
    // the people
    B.figs=B.figs.filter(f=>{let k=1,hop=0,yaw=0,sw=0,lean=0;const r=B.R[f.t];if(!r)return false;const u=r.u*f.s;
      if(f.t0){k=clamp((t-f.t0)/f.d,0,1);const e=ease(k);f.x=f.fx+(f.tx-f.fx)*e;f.y=f.fy+(f.ty-f.fy)*e;if(k<1){more=true;const far=Math.hypot(f.tx-f.fx,f.ty-f.fy)/r.u,p=k*Math.PI*Math.max(2,Math.round(far*4))+f.ph*.05;sw=Math.sin(p);hop=Math.abs(Math.sin(p))*.035;lean=Math.sin(p)*.09;yaw=Math.atan2(f.tx-f.fx,(f.ty-f.fy)/SI)*Math.sin(Math.min(1,k*5,(1-k)*5)*Math.PI/2)}else f.t0=0}
      let s=1,rz=lean;if(f.gone){more=true;const q=clamp((t-f.out)/(f.od||1),0,1);if(q>=1)return false;if(q>0){if(f.fall){rz=q*1.5;s=1-q*.6}else{hop+=Math.sin(q*2.2)*.3;s=1-q}}}
      const z=gz(f.y),y=hop*u,w=u*s,on=B.ends.some(e=>e.i===f.t&&e.c===f.c)&&!f.hand;put('shade',f.x+.035*u,.65,z+.02*u,.37*w,1,.27*w);if(on)put('glow',f.x,.8,z,.34*u,1,.34*u,gold);
      put('b-'+f.c,f.x,y,z,w,w,w,'#fff',yaw,rz);put('o-'+f.c,f.x,y,z,w,w,w,'#fff',yaw,rz);put('s-'+f.c,f.x,y,z,w,w,w,'#fff',yaw,rz);
      const cs=Math.cos(yaw),sn=Math.sin(yaw);for(const d of [-1,1]){const a=d*.045*w,b=(.035+d*sw*.07)*w;put('boot',f.x+a*cs+b*sn,Math.max(0,d*sw)*.03*w,z-a*sn+b*cs,w,w,w,'#fff',yaw)}return true});
    if(G.move){const r=B.R[G.move.at],hs=B.figs.filter(f=>f.hand&&!f.gone);if(r&&hs.length){const x=hs.reduce((a,f)=>a+f.x,0)/hs.length,y=hs.reduce((a,f)=>a+f.y,0)/hs.length,xs=hs.map(f=>f.x),w=Math.max(...xs)-Math.min(...xs)+.3*r.u;put('rug',x,.55,gz(y+.005*r.h),w,1,gz(.2*r.u))}}
    for(const k in B.mesh){const o=B.mesh[k];o.visible=o.count>0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}return more}
  const mixc=(a,k)=>'#'+col.set(a).lerp(new T.Color('#ffffff'),k).getHexString();
  function close(){if(!B.r)return;B.on=false;cancelAnimationFrame(B.raf);document.body.classList.remove('look3d');for(const o of B.land||[])o.userData.g&&o.userData.g.dispose();for(const o of own)o.dispose&&o.dispose();own.length=0;B.r.dispose();B.r.forceContextLoss&&!B.r.getContext().isContextLost()&&B.r.forceContextLoss();B.r=null;B.mesh={};B.figs=[];B.cv.remove();B.chips.remove();const s=$('#q3s');s&&s.remove()}
  function init(){try{aside(open)}catch(e){console.warn('3d off',e);B.cv&&B.cv.remove();return}B.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;B.on=true;document.body.classList.add('look3d');addEventListener('pagehide',close,{once:true});document.addEventListener('visibilitychange',()=>document.hidden||wake());if(G)render()}
  Object.assign(B,{sync,wake,close,init,frame});return B})();
BOARD3.init();
