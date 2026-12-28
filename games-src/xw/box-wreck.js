// ---------- one dead huge ship among the rocks: the optional rule of the box x5, one big obstacle instead of 3 of the 6 asteroids (normal battles only) ----------
// a wreck lies in G.rocks like an asteroid, {wreck:1,x,y,rot,r}: r = half its diagonal, its outline is wreckPoly. It is never debris and rolls the asteroid die once
EXPS.push({k:'wreck',n:'Drifting wreck',d:'One huge dead ship drifts among the rocks instead of 3 asteroids.'});
const WRECK={w:40,l:(80+HGAP)/2},wreckShape=()=>({wreck:1,x:0,y:0,r:Math.hypot(WRECK.w,WRECK.l),rot:rnd(628)/100,n:0,k:[]});
// corners and points between them, so that distances measured from outline points hold along the whole side
const wreckPoly=o=>{const f=fwd(o.rot),l=leftOf(o.rot),{w,l:L}=WRECK;return [[L,w],[L,0],[L,-w],[L/2,-w],[0,-w],[-L/2,-w],[-L,-w],[-L,0],[-L,w],[-L/2,w],[0,w],[L/2,w]].map(([a,b])=>add(o,add(mul(f,a),mul(l,b))))};
// distance from a ship's base to an obstacle, as the bomb cards measure it
const rockGap=(r,P)=>r.wreck?Math.min(...rockPoly(r).map(p=>polyPointDist(p,P)),...P.map(p=>polyPointDist(p,rockPoly(r)))):polyPointDist(r,P)-r.r;
// the hull of the huge transport, burnt out: two sections, one grey, flat like the rocks so that it never hides a ship
function wreckMesh(o){const g=new THREE.Group(),inn=new THREE.Group(),dark=new THREE.MeshStandardMaterial({color:0x4d4a52,roughness:.85,metalness:.35}),hot=new THREE.MeshStandardMaterial({color:0x7a5a4a,roughness:.95,metalness:.1});
  [['oxen',1],['oxen_a',-1]].forEach(([k,d],i)=>{let m;try{m=MODELS[k](FACCOL[0])}catch(e){m=new THREE.Mesh(new THREE.BoxGeometry(6,1,4),dark)}let n=0;m.traverse(x=>{if(x.isMesh){x.material=n++%4===3?hot:dark;x.castShadow=x.receiveShadow=true}else if(x.isLight||x.isSprite||x.isPoints)x.visible=false});
    const b=new THREE.Box3().setFromObject(m),z=b.getSize(new THREE.Vector3());m.scale.set(m.scale.x*S3(WRECK.l)*.98/z.x,m.scale.y*1.5/z.y,m.scale.z*S3(2*WRECK.w)*.96/z.z);const c=new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());m.position.set(d*S3(WRECK.l)/2-c.x,-c.y,-c.z);const t=new THREE.Group();t.add(m);t.rotation.y=i?.05:-.03;inn.add(t)});
  inn.rotation.y=o.rot;g.add(inn);g.position.copy(W(o.x,o.y,1));return XWF.on?XWF.wreck(g,o):g}
BOXPAGES.push(mv=>[{id:'wreck',title:'Drifting wreck',on:()=>!!(G&&!UI.info?G.ex:UI.ex).wreck,blocks:[['line','One dead huge ship and 3 asteroids drift between you, not 6 asteroids. It is placed first.'],['line','It counts as one asteroid: hit it and you roll 1 attack die and lose your action.'],['line','Sit on it and you cannot attack. A shot past it gives the defender 1 more die.']]}]);
