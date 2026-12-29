// ---------- Film look, NEAR: a low camera close to the ships for what one WATCHES (a flight, a shot, a hit, an end). Planning keeps the high view. ?look=film, ?near=0 leaves it out. ----------
// Only a look: reads G, BF.wave and the rows of film-act.js; moves the camera, never a ship, a base, a time or a die. A drag, reduced motion or a skipped step keep the high view.
//   XWF.near.place(now)  called by loop3D instead of placeCam while something is watched; true = the camera stands      XWF.near.on   near, or on the way there or back
(function(X){
if(!X.on)return;
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),H=3.6,sm=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
// ---- the ring round a hull: the side's colour, at the height of the hull and wider than it, so it cannot cut through it (before: a square frame on the sheet, far below a hull three times its size)
let RG=null;
X.ring=(U,g,side)=>{RG=RG||[new THREE.RingGeometry(1,1.035,72).rotateX(-PI/2),new THREE.RingGeometry(1.06,1.125,72).rotateX(-PI/2)];const mk=(q,o)=>new THREE.Mesh(q,new THREE.MeshBasicMaterial({color:side,transparent:true,opacity:o,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  U.ring=mk(RG[0],.8);const r=mk(RG[1],0);g.remove(U.rim);U.rim.geometry.dispose();U.rim.material.dispose();U.rim=r;for(const o of [U.ring,r]){o.position.y=H;o.renderOrder=2;g.add(o)}};
const hullR=m=>{const U=m.userData;return U.half*U.mdl.scale.x/(U.mk0||U.mdl.scale.x)};
const N=X.near={on:false,k:0,place:()=>false},off=/[?&]near=0\b/.test(location.search||'');
// ---- what is watched now: {key, k, a, d, h, T = seconds to get there}
function moment(now){const A=X.act&&X.act.R,w=typeof BF!=='undefined'?BF.wave:null;if(off||!A||!G||!V3.r||V3.drag||V3.debugCam||reduceMotion()||!ANIM||typeof BF!=='undefined'&&BF.skipAll)return null;let h=null;
  for(const k of A.hits)if(k.col&&now-k.t<(k.dead?2500:1750)&&V3.ships[k.id])h=k;
  for(const s of A.shots){const land=s.t+s.dur+(s.n-1)*s.gap;if(now<land-230&&V3.ships[s.a]&&V3.ships[s.d])return {key:'aim'+s.a+s.d,k:'aim',a:s.a,d:s.d,T:.5};if(now<land+60&&V3.ships[s.d])return {key:'hit'+s.a+s.d,k:'hit',a:s.a,d:s.d,T:.42}}
  if(h)return {key:cur&&cur.k==='hit'&&cur.d===h.id?cur.key:'hit'+h.id,k:'hit',a:cur&&cur.a,d:h.id,h,T:.42};
  if(A.aim&&(w?w.shot||w.R:G.atk&&G.phase!=='ask')/* only while this shot runs: a target is chosen from above */&&V3.ships[A.aim.f.a]&&V3.ships[A.aim.f.d])return {key:'aim'+A.aim.f.a+A.aim.f.d,k:'aim',a:A.aim.f.a,d:A.aim.f.d,T:.75};
  const F=w&&w.path&&w.a&&A.fly[w.a];if(F&&F.dur>400&&now<F.t0+F.lead+F.dur+420&&V3.ships[w.a])return {key:'fly'+w.a+w.n,k:'fly',a:w.a,T:.55};
  return null}
// ---- where it stands: behind and beside the one who acts, a little above the hull. Of the free places the one with nothing in between
let cur=null,from=null,t0=0,last=0,pick=null,head=0;const P=V(0,0,0),L=V(0,0,0),gp=V(0,0,0),gl=V(0,0,0),f=V(0,0,0),r=V(0,0,0),q=V(0,0,0);let F0=26,gf=26;const O=V(0,0,0),Q=new THREE.Quaternion(),gQ=new THREE.Quaternion(),q0=new THREE.Quaternion(),m0=new THREE.Matrix4(),UP=V(0,1,0);
function blocked(p,to,skip){let c=0;const d=to.clone().sub(p),l=d.length();d.divideScalar(l);const ball=(x,y,z,R)=>{q.set(x,y,z).sub(p);const u=Math.max(0,Math.min(l,q.dot(d))),e=q.addScaledVector(d,-u).length();if(e<R)c+=(1-e/R)*(u<1?3:1)};
  for(const o of G.rocks||[]){const w=W(o.x,o.y,0);ball(w.x,0,w.z,(o.wreck?S3(WRECK.l)*.5:S3(o.r||20)*1.15)+1.2)}for(const id in V3.ships){const m=V3.ships[id];if(!skip.includes(id)&&m.visible)ball(m.position.x,H,m.position.z,hullR(m)*1.05)}return c}
// how far (degrees) ships reach out of the picture from place p
function cutoff(p,to,ids,asp,fov){const w=Math.min(Math.atan(Math.tan(fov*PI/360)*asp),fov*PI/360*.62),d=to.clone().sub(p).normalize();let c=0;for(const id of ids){const m=V3.ships[id];if(!m)continue;q.copy(m.position).setY(H).sub(p);const l=q.length(),a=Math.acos(Math.max(-1,Math.min(1,q.dot(d)/l)))+Math.asin(Math.min(1,hullR(m)*.9/l));c+=Math.max(0,a-w)}return c*180/PI}
function goal(m,now,dt){const a=m.a&&V3.ships[m.a],d=m.d&&V3.ships[m.d],asp=V3.camera.aspect||1;gf=asp<1.1?Math.min(78,Math.atan(Math.tan((asp<.7?21:23)*PI/180)/asp)*360/PI):42;let at,look,R,back,wide,up;
  if(m.k==='fly'){const h=a.rotation.y;if(m.fresh)head=h;head+=Math.atan2(Math.sin(h-head),Math.cos(h-head))*(1-Math.exp(-dt*2.6));f.set(Math.cos(head),0,-Math.sin(head));R=hullR(a);at=a.position;look=at.clone().setY(H).addScaledVector(f,R*.35);[back,wide,up]=[2.5,1.35,1.0]}
  else if(m.k==='aim'){f.copy(d.position).sub(a.position).setY(0);const D=f.length();f.normalize();R=hullR(a);at=a.position;look=at.clone().setY(H).addScaledVector(f,Math.max(R,D*.45));[back,wide,up]=[2.9,.8,1.25]}
  else{const s=a&&a!==d?a.position:null;if(m.fresh||!m.f){m.f=s?d.position.clone().sub(s).setY(0).normalize():m.h?V(m.h.dir[0],0,m.h.dir[1]):V(1,0,0)}f.copy(m.f);R=hullR(d);at=d.position;look=at.clone().setY(H).addScaledVector(f,-R*.1);const g=m.h?Math.max(0,(now-m.h.t)/1000):0;[back,wide,up]=m.h&&m.h.dead?[2.3+.5*g,1.9+.3*g,1.15+.2*g]:[1.75-.12*g,1.75-.1*g,.95]}
  {const z=asp<.7?1.5:asp<1.1?1.4:1.3;back*=z;wide*=z;up*=z}r.set(-f.z,0,f.x);const put=([s,u,z=1])=>at.clone().setY(H).addScaledVector(f,-R*back*z).addScaledVector(r,R*wide*s).add(V(0,R*u*up,0));
  if(m.fresh){let b=1e9;const ids=m.k==='hit'?[m.d]:[m.a,m.d];for(const c of [[1,1],[-1,1],[1,1.7],[-1,1.7],[1.45,1,.25],[-1.45,1,.25],[.8,2.7],[-.8,2.7],[.2,3.6,.8],[1.2,1.3,-.6],[-1.2,1.3,-.6],[2.6,1.6,.35],[-2.6,1.6,.35],[3.4,2,0],[-3.4,2,0],[1.2,2.6,1.5],[-1.2,2.6,1.5]]){const p=put(c),v=blocked(p,look,ids)*10+(m.k==='aim'?blocked(p,d.position.clone().setY(H),[m.d])*8+cutoff(p,look,ids,asp,gf)*.6:0)+(c[1]-1)*2+(c[2]?.8:0)+(asp>1.1&&m.k==='aim'&&c[0]>0?3:0)/* the dice lie on the left there */+(cur&&cur.k!=='fly'&&pick&&pick[0]*c[0]<0?1.5:0)+p.distanceTo(P)*.004;if(v<b){b=v;pick=c}}m.pick=pick}
  gp.copy(put(m.pick));gl.copy(look);
  if(m.fresh){/* the sky of the high view stands behind what is watched; at the end of a flight it is right, not at its start */let turn=0;if(m.k==='fly'){const F=X.act.R.fly[m.a];if(F)turn=F.path[F.path.length-1].h-head}
    m0.lookAt(O,V(V3.cam.tx,0,V3.cam.tz),UP);m.q=new THREE.Quaternion().setFromRotationMatrix(m0);m0.lookAt(gp,gl,UP);q0.setFromRotationMatrix(m0).premultiply(new THREE.Quaternion().setFromAxisAngle(UP,turn)).invert();m.q.multiply(q0)}gQ.copy(m.q)}
const eye=()=>{const C=V3.cam;return O.set(C.tx+Math.sin(C.yaw)*Math.cos(C.pitch)*C.dist,Math.sin(C.pitch)*C.dist,C.tz+Math.cos(C.yaw)*Math.cos(C.pitch)*C.dist)},over=()=>{gp.copy(O);gl.set(V3.cam.tx,0,V3.cam.tz);gf=26;gQ.identity()};
const keep=()=>{from={p:P.clone(),l:L.clone(),f:F0,k:N.k,q:Q.clone()}};
function lens(v){const c=V3.camera;F0=v;if(Math.abs(c.fov-v)>.01){c.fov=v}
  // the middle of the picture is the middle of what is left free of the bar with words and buttons
  const h=V3.h||1,w=V3.w||1,y=N.k>0?Math.round(N.k*(h-room(h))/2):0;if(y)c.setViewOffset(w,h,0,y,w,h);else if(c.view)c.clearViewOffset();c.updateProjectionMatrix()}
let rm=0,rt=0;const room=h=>{const n=performance.now();if(n-rt>200){rt=n;const b=document.getElementById('bfbar'),c=V3.r.domElement.getBoundingClientRect();rm=b&&b.offsetHeight&&!b.hidden?Math.max(.45*h,Math.min(h,b.getBoundingClientRect().top-c.top)):h}return rm};
N.place=function(now){const dt=Math.min(.05,(now-last)/1000);last=now;let m=moment(now);
  if(!m&&!N.on)return false;
  eye();if(!N.on){over();Q.identity();P.copy(gp);L.copy(gl);F0=26;N.k=0;N.on=true;V3.ez=null}
  if((m&&m.key)!==(cur&&cur.key)){keep();t0=now;if(m)m.fresh=1;else cur=null}
  else if(m){m.f=cur.f;m.q=cur.q;m.pick=cur.pick;m.T=cur.T}
  if(m){goal(m,now,dt);m.fresh=0;cur=m}else over();
  const u=(now-t0)/1000/(m?m.T:.7),e=sm(u);P.lerpVectors(from.p,gp,e);L.lerpVectors(from.l,gl,e);N.k=from.k+((m?1:0)-from.k)*e;Q.slerpQuaternions(from.q,gQ,e);X.turnSky(Q,m||u<1?P:O,O,N.k);
  if(!m&&u>=1){N.on=false;N.k=0;cur=null;show();lens(26);return false}
  lens(from.f+(gf-from.f)*e);const c=V3.camera;c.position.copy(P);
  if(m&&m.h){const g=(now-m.h.t)/1000,s=(m.h.dead?.16:m.h.miss?0:.07)*Math.exp(-g*5)*(g>=0?1:0);c.position.x+=Math.sin(g*61)*s*4;c.position.y+=Math.sin(g*47+1)*s*4}
  c.lookAt(L);show();return true};
// ---- near by there is no table: no bases, pegs, squares or drawn lines, only space. The hulls keep the size they have on the board
const calm=new THREE.Vector2();let was=null;
function show(){const near=N.k>.45;X.nearK.value=N.k;if(V3.gridMat){calm.copy(X.dm).multiplyScalar(1-Math.min(1,N.k*1.6));V3.gridMat.uniforms.dm.value=calm}
  for(const id in V3.ships){const U=V3.ships[id].userData;if(U.toy===near)continue;U.toy=near;for(const o of U.mdl.children)if(o.isSprite)o.visible=!near;/* the number of a twin: its name stands below */for(const o of V3.ships[id].children)if(o!==U.mdl&&o!==U.shield&&o!==U.pick)o.visible=!near}
  if(V3.mat)V3.mat.visible=!near;if(was!==near){was=near;document.documentElement.classList.toggle('xnear',near)}}
/* for the checks */N.now=()=>N.on?cur:null;N.blocked=()=>cur?blocked(P,(cur.k==='fly'?V3.ships[cur.a]:V3.ships[cur.d]).position.clone().setY(H),[cur.a,cur.d]):0;
X.rings=()=>{for(const id in V3.ships){const U=V3.ships[id].userData;if(!U.ring||!U.mdl)continue;const R=hullR(V3.ships[id])*1.1;U.ring.scale.setScalar(R);U.rim.scale.setScalar(R)}};
})(window.XWF);
