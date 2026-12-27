/* Shapes for the 3D land (?look=3d): the six tribes as small people, a tent, a cut-out camel, the owner's palm made ready. Only geometry, no state.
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
  const tent=()=>new Clay().cyl(.0,.2,.3,'#ffffff',0,0,0,8).cyl(.012,.012,.08,'#7a4b22',0,.29,0,5).box(.09,.13,.02,'#6a4a30',0,0,.165,{rx:-.5}).done();
  // corners in the same small cell become one, so the line round a cut-out has no gaps
  function lean(g,cells){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,ix=g.index,cnt=ix?ix.count:p.count,key=new Map(),R=[];const at=i=>{const k=[0,1,2].map(d=>Math.round(p.array[i*3+d]*cells)).join();let e=key.get(k);if(!e){e={i:R.length,s:[0,0,0],m:[0,0,0],uv:[uv.getX(i),uv.getY(i)],n:0};key.set(k,e);R.push(e)}for(let d=0;d<3;d++){e.s[d]+=p.array[i*3+d];e.m[d]+=n.array[i*3+d]}e.n++;return e.i};
    const map=[];for(let i=0;i<p.count;i++)map.push(at(i));const out=[];for(let i=0;i<cnt;i+=3){const t=[0,1,2].map(k=>map[ix?ix.getX(i+k):i+k]);if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])out.push(...t)}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(R.flatMap(e=>e.s.map(v=>v/e.n)),3));o.setAttribute('normal',new T.Float32BufferAttribute(R.flatMap(e=>{const l=Math.hypot(...e.m)||1;return e.m.map(v=>v/l)}),3));o.setAttribute('uv',new T.Float32BufferAttribute(R.flatMap(e=>e.uv),2));o.setIndex(out);o.computeVertexNormals();return o}
  // a camel cut out of wood, seen from the side: one bold outline that still reads at 25 pixels. 1 = its height; white, the owner's colour comes with each piece
  function camel(){const s=new T.Shape(),p=[[-.42,0],[-.4,.3],[-.5,.44],[-.44,.56],[-.3,.62],[-.2,.84],[-.1,.88],[0,.8],[.08,.6],[.2,.52],[.27,.6],[.3,.9],[.38,1],[.5,.98],[.64,.88],[.62,.79],[.46,.78],[.43,.5],[.34,.34],[.28,.28],[.27,0],[.16,0],[.13,.29],[-.25,.29],[-.31,0]];p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
    const g=lean(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:1,steps:1}).translate(-.06,.02,-.08),200);g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));return g}
  // the owner's palm in clean colours: at this size its painted skin turns to brown spots
  function leaf(g){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=Math.hypot(x,z);C0.set(y<.12?'#e2bd72':d<.13&&y<.6?'#a26f3f':d<.27&&y<.56?'#e08f2c':'#2c9457');if(y>=.56)C0.lerp(new T.Color('#8fcf5a'),Math.min(.75,Math.max(0,(y-.6)*1.6)));C0.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv')}
  return {leaf,person,boot,tent,camel,fat}})();
