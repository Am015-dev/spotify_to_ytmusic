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
