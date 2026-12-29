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
  for(const s of A.shots){const land=s.t+s.dur+(s.n-1)*s.gap;if(now<land+60&&V3.ships[s.a]&&V3.ships[s.d])return {key:'duel'+s.a+s.d,k:now<land-230?'aim':'hit',a:s.a,d:s.d,T:.5}}
  if(h)return {key:cur&&cur.d===h.id?cur.key:'hit'+h.id,k:'hit',a:cur&&cur.d===h.id?cur.a:null,d:h.id,h,T:.42};
  if(A.aim&&(w?w.shot||w.R:G.atk&&G.phase!=='ask')/* only while this shot runs: a target is chosen from above */&&V3.ships[A.aim.f.a]&&V3.ships[A.aim.f.d])return {key:'duel'+A.aim.f.a+A.aim.f.d,k:'aim',a:A.aim.f.a,d:A.aim.f.d,T:.75};
  const F=w&&w.path&&w.a&&A.fly[w.a];if(F&&F.dur>400&&now<F.t0+F.lead+F.dur+420&&V3.ships[w.a])return {key:'fly'+w.a+w.n,k:'fly',a:w.a,T:.55};
  return null}
// ---- where it stands: behind and beside the one who acts, a little above the hull. Of the free places the one with nothing in between
let cur=null,from=null,t0=0,last=0,pick=null,head=0;const P=V(0,0,0),L=V(0,0,0),gp=V(0,0,0),gl=V(0,0,0),f=V(0,0,0),r=V(0,0,0),q=V(0,0,0);let F0=26,gf=26;const O=V(0,0,0),Q=new THREE.Quaternion(),gQ=new THREE.Quaternion(),q0=new THREE.Quaternion(),m0=new THREE.Matrix4(),UP=V(0,1,0);
function blocked(p,to,skip){let c=0;const d=to.clone().sub(p),l=d.length();d.divideScalar(l);const ball=(x,y,z,R)=>{q.set(x,y,z).sub(p);const u=Math.max(0,Math.min(l,q.dot(d))),e=q.addScaledVector(d,-u).length();if(e<R)c+=(1-e/R)*(u<1?3:1)};
  for(const o of G.rocks||[]){const w=W(o.x,o.y,0);ball(w.x,0,w.z,(o.wreck?S3(WRECK.l)*.5:S3(o.r||20)*1.15)+1.2)}for(const id in V3.ships){const m=V3.ships[id];if(!skip.includes(id)&&m.visible)ball(m.position.x,H,m.position.z,hullR(m)*1.05)}return c}
// how far the end of the flight lies outside of the picture, seen from p (0 = inside)
function endOut(p,to,E,R,asp,fov){const F=to.clone().sub(p).normalize(),Rt=F.clone().cross(UP).normalize(),tw=Math.tan(fov*PI/360)*asp;q.copy(E).sub(p);const z=q.dot(F);return z<R?2:Math.min(2,Math.max(0,(Math.abs(q.dot(Rt))/z+R*.8/z)/tw-1)*2)}
// how far (degrees) ships reach out of the picture from place p
function cutoff(p,to,ids,asp,fov){const w=Math.min(Math.atan(Math.tan(fov*PI/360)*asp),fov*PI/360*.62),d=to.clone().sub(p).normalize();let c=0;for(const id of ids){const m=V3.ships[id];if(!m)continue;q.copy(m.position).setY(H).sub(p);const l=q.length(),a=Math.acos(Math.max(-1,Math.min(1,q.dot(d)/l)))+Math.asin(Math.min(1,hullR(m)*.9/l));c+=Math.max(0,a-w)}return c*180/PI}
// one picture for shooter AND target, from the charging guns to the last piece: the camera stands where both are whole and large, in what is left free of words, dice and buttons
function duel(m,a,d,asp,now){if(m.fresh){const A=a.position.clone().setY(H),D=d.position.clone().setY(H),ra=hullR(a)*1.06,rd=hullR(d)*1.12,ax=D.clone().sub(A).setY(0).normalize(),f0=asp<1.1?60:38,h=V3.h||1,free=room(h)/h,th=Math.tan(f0*PI/360)*free,tw=Math.tan(f0*PI/360)*asp*open(),Y=V(0,1,0);let best=-1e9;
    const others=[];for(const id in V3.ships){const s=V3.ships[id];if(id!==m.a&&id!==m.d&&s.visible)others.push([s.position.x,s.position.z,hullR(s),1])}for(const o of G.rocks||[]){const w=W(o.x,o.y,0);others.push([w.x,w.z,(o.wreck?S3(WRECK.l):S3(o.r||20))*1.1,.55])}
    for(const el of asp<1.1?[.24,.4,.6,.85]:[.15,.26,.42,.68])for(let i=-6;i<=6;i++){const az=i*.24;if(!i)continue;const F=ax.clone().applyAxisAngle(Y,az).multiplyScalar(Math.cos(el));F.y=-Math.sin(el);const Rt=F.clone().cross(Y).normalize(),U=Rt.clone().cross(F);const look=A.clone().lerp(D,.5),p=V(0,0,0),cam=(o,R)=>{const e=o.clone().sub(p),z=e.dot(F);return [e.dot(Rt)/z,e.dot(U)/z,R/Math.max(.1,z-R*.75),z]};/* a ball is seen by its near half */let ok=null,l=ra+rd;
      for(;l<140&&!ok;l*=1.09){const lk=look.clone();for(let j=0;j<3;j++){p.copy(lk).addScaledVector(F,-l);const x=cam(A,ra),y=cam(D,rd);if(x[3]<ra*1.5||y[3]<rd*1.5)break;const X0=Math.min(x[0]-x[2],y[0]-y[2]),X1=Math.max(x[0]+x[2],y[0]+y[2]),Y0=Math.min(x[1]-x[2]*.7,y[1]-y[2]*.7),Y1=Math.max(x[1]+x[2]*.7,y[1]+y[2]*.8);if(j===2){if(X1-X0<2*tw*.88&&Y1-Y0<2*th*.86)ok=[x,y];break}lk.addScaledVector(Rt,(X0+X1)/2*l).addScaledVector(U,((Y0+Y1)/2-th*.0)*l)}if(ok){m.tmp=lk}}
      if(!ok)continue;const [x,y]=ok,sa=x[2]/th,sd=y[2]/th,gap=Math.hypot(x[0]-y[0],x[1]-y[1])/(x[2]+y[2]);let s=Math.min(sa,sd)*2.2+sd*.8+sa*.25-(asp<1.1?Math.max(0,.96-gap)*1.6:Math.max(0,1.08-gap)*3.2)-(el-.15)*(asp<1.1?.25:.6);
      const q0=p.clone();s-=(blocked(q0,A,[m.a])+blocked(q0,D,[m.d,m.a]))*2.5;for(const [ox,oz,R,w] of others){const e=V(ox,H,oz),z=e.clone().sub(q0).dot(F);if(z<1)continue;const c=cam(e,R),lim=Math.max(sa,sd)*th;if(Math.abs(c[0])-c[2]<tw&&Math.abs(c[1])-c[2]*.6<th)s-=w*(.10+Math.max(0,c[2]-lim*.55)/th*1.4)+(w===1?1.1:.3)*[x,y].reduce((n,q)=>n+Math.max(0,1-Math.hypot(c[0]-q[0],(c[1]-q[1])*1.5)/(c[2]+q[2])),0)/* neighbours stay smaller than the two it is about */}
      if(cur&&pick&&Math.sign(i)!==pick)s-=.05;if(s>best){best=s;pick=Math.sign(i);m.base={p:q0,l:m.tmp.clone(),r:Rt.clone(),f:f0,t:now}}}
    if(!m.base)return false}
  const b=m.base,g=Math.min(6,(now-b.t)/1000),R=hullR(d),e=m.h&&m.h.dead?Math.max(0,(now-m.h.t)/1000):0;gf=b.f;/* it creeps sideways and closer, never stands dead */gp.copy(b.p).lerp(b.l,.004*g-.05*Math.min(1.6,e)).addScaledVector(b.r,(pick||1)*R*.015*g);gl.copy(b.l);return true}
function goal(m,now,dt){const a=m.a&&V3.ships[m.a],d=m.d&&V3.ships[m.d],asp=V3.camera.aspect||1;if(m.k!=='fly'&&a&&d&&a!==d&&duel(m,a,d,asp,now)){if(m.fresh)sky(m,0);gQ.copy(m.q);return}gf=asp<1.1?Math.min(78,Math.atan(Math.tan((asp<.7?21:23)*PI/180)/asp)*360/PI):42;let at,look,R,back,wide,up;
  if(m.k==='fly'){const h=a.rotation.y;if(m.fresh)head=h;head+=Math.atan2(Math.sin(h-head),Math.cos(h-head))*(1-Math.exp(-dt*2.6));f.set(Math.cos(head),0,-Math.sin(head));R=hullR(a);at=a.position;look=at.clone().setY(H).addScaledVector(f,R*.35);{const F=X.act.R.fly[m.a],e=F&&F.path[F.path.length-1];m.E=e?W(e.x,e.y,H):null;if(m.E)look.lerp(m.E,.22)/* where it goes belongs into the picture */}[back,wide,up]=[2.7,1.35,1.25]}
  else if(m.k==='aim'){f.copy(d.position).sub(a.position).setY(0);const D=f.length();f.normalize();R=hullR(a);at=a.position;look=at.clone().setY(H).addScaledVector(f,Math.max(R,D*.45));[back,wide,up]=[2.9,.8,1.25]}
  else{const s=a&&a!==d?a.position:null;if(m.fresh||!m.f){m.f=s?d.position.clone().sub(s).setY(0).normalize():m.h?V(m.h.dir[0],0,m.h.dir[1]):V(1,0,0)}f.copy(m.f);R=hullR(d);at=d.position;look=at.clone().setY(H).addScaledVector(f,-R*.1);const g=m.h?Math.max(0,(now-m.h.t)/1000):0;[back,wide,up]=m.h&&m.h.dead?[2.3+.5*g,1.9+.3*g,1.15+.2*g]:[1.75-.12*g,1.75-.1*g,.95]}
  {const z=asp<.7?1.5:asp<1.1?1.4:1.3;back*=z;wide*=z;up*=z}r.set(-f.z,0,f.x);const put=([s,u,z=1])=>at.clone().setY(H).addScaledVector(f,-R*back*z).addScaledVector(r,R*wide*s).add(V(0,R*u*up,0));
  if(m.fresh){let b=1e9;const ids=m.k==='hit'?[m.d]:[m.a,m.d];for(const c of [[1,1],[-1,1],[1,1.7],[-1,1.7],[1.45,1,.25],[-1.45,1,.25],[.8,2.7],[-.8,2.7],[.2,3.6,.8],[1.2,1.3,-.6],[-1.2,1.3,-.6],[2.6,1.6,.35],[-2.6,1.6,.35],[3.4,2,0],[-3.4,2,0],[1.2,2.6,1.5],[-1.2,2.6,1.5]]){const p=put(c),v=blocked(p,look,ids)*10+(m.k==='aim'?blocked(p,d.position.clone().setY(H),[m.d])*8+cutoff(p,look,ids,asp*open(),gf)*.6:0)+(m.E?endOut(p,look,m.E,R,asp*open(),gf)*5:0)+(c[1]-1)*2+(c[2]?.8:0)+(asp>1.1&&m.k==='aim'&&c[0]>0?3:0)/* the dice lie on the left there */+(cur&&cur.k!=='fly'&&pick&&pick[0]*c[0]<0?1.5:0)+p.distanceTo(P)*.004;if(v<b){b=v;pick=c}}m.pick=pick}
  gp.copy(put(m.pick));gl.copy(look);
  if(m.fresh){/* the sky of the high view stands behind what is watched; at the end of a flight it is right, not at its start */let turn=0;if(m.k==='fly'){const F=X.act.R.fly[m.a];if(F)turn=F.path[F.path.length-1].h-head}sky(m,turn)}gQ.copy(m.q)}
function sky(m,turn){m0.lookAt(O,V(V3.cam.tx,0,V3.cam.tz),UP);m.q=new THREE.Quaternion().setFromRotationMatrix(m0);m0.lookAt(gp,gl,UP);q0.setFromRotationMatrix(m0).premultiply(new THREE.Quaternion().setFromAxisAngle(UP,turn)).invert();m.q.multiply(q0)}
const eye=()=>{const C=V3.cam;return O.set(C.tx+Math.sin(C.yaw)*Math.cos(C.pitch)*C.dist,Math.sin(C.pitch)*C.dist,C.tz+Math.cos(C.yaw)*Math.cos(C.pitch)*C.dist)},over=()=>{gp.copy(O);gl.set(V3.cam.tx,0,V3.cam.tz);gf=26;gQ.identity()};
const keep=()=>{from={p:P.clone(),l:L.clone(),f:F0,k:N.k,q:Q.clone()}};
function lens(v){const c=V3.camera;F0=v;if(Math.abs(c.fov-v)>.01){c.fov=v}
  // the middle of the picture is the middle of what is left free of the bar with words and buttons
  const h=V3.h||1,w=V3.w||1,y=N.k>0?Math.round(N.k*(h-room(h))/2):0;if(y)c.setViewOffset(w,h,0,y,w,h);else if(c.view)c.clearViewOffset();c.updateProjectionMatrix()}
// on a laptop the panels of both sides lie over the picture, 16.5 % each: only what is between them is seen
const open=()=>document.documentElement.classList.contains('bf-wide')?.67:1;
let rm=0,rt=0;const room=h=>{const n=performance.now();if(n-rt>200){rt=n;const b=document.getElementById('bfbar'),c=V3.r.domElement.getBoundingClientRect();const e=document.getElementById('bfdice'),low=e&&!e.hidden&&(V3.w>V3.h)?e.offsetHeight+10:0;/* laptop: the strip of dice lies on the bar */rm=(b&&b.offsetHeight&&!b.hidden?Math.max(.45*h,Math.min(h,b.getBoundingClientRect().top-c.top)):h)-low}return rm};
N.place=function(now){const dt=Math.min(.05,(now-last)/1000);last=now;let m=moment(now);
  if(!m&&!N.on)return false;
  eye();if(!N.on){over();Q.identity();P.copy(gp);L.copy(gl);F0=26;N.k=0;N.on=true;V3.ez=null}
  if((m&&m.key)!==(cur&&cur.key)){keep();t0=now;if(m)m.fresh=1;else cur=null}
  else if(m){m.f=cur.f;m.q=cur.q;m.base=cur.base;m.pick=cur.pick;m.T=cur.T}
  if(m){goal(m,now,dt);m.fresh=0;cur=m}else over();
  const u=(now-t0)/1000/(m?m.T:.7),e=sm(u);P.lerpVectors(from.p,gp,e);L.lerpVectors(from.l,gl,e);N.k=from.k+((m?1:0)-from.k)*e;Q.slerpQuaternions(from.q,gQ,e);X.turnSky(Q,m||u<1?P:O,O,N.k);
  light(m);if(!m&&u>=1){names(null);N.on=false;N.k=0;cur=null;light(null);show();lens(26);return false}
  lens(from.f+(gf-from.f)*e);const c=V3.camera;c.position.copy(P);
  if(m&&m.h){const g=(now-m.h.t)/1000,s=(m.h.dead?.16:m.h.miss?0:.07)*Math.exp(-g*5)*(g>=0?1:0);c.position.x+=Math.sin(g*61)*s*4;c.position.y+=Math.sin(g*47+1)*s*4}
  c.lookAt(L);names(m);show();return true};
// ---- the light of the picture comes from what stands in its sky: the star low behind (rim), its light brought round to the side of the camera (key, with shadows), the blue world below as a wide soft lamp. The shadow map covers only the ones it is about
const K=V(0,0,0),K1=V(0,0,0),Sd=V(0,0,0),Pd=V(0,0,0),rt0=V(0,0,0),tg=V(0,0,0),blue=new THREE.Color(0x4f8dff),hc=new THREE.Color(),gc=new THREE.Color();let B0=null;const nv=V(0,0,0);
function light(m){const k=N.k,key=V3.key,hs=V3.hemi,l=X.L;if(!l||!X.opt('nl'))return;if(!N.on||k<=0){if(B0){hs.intensity=B0.h;hs.color.copy(B0.hc);hs.groundColor.copy(B0.gc);hs.position.set(0,1,0);l.warm.intensity=B0.w;l.warm.color.copy(B0.wc);l.warm.position.copy(B0.wp);l.cold.intensity=B0.c;l.cold.position.copy(B0.cp);key.intensity=B0.k;B0=null;X.aim()}return}
  if(!B0)B0={h:hs.intensity,hc:hs.color.clone(),gc:hs.groundColor.clone(),w:l.warm.intensity,wc:l.warm.color.clone(),wp:l.warm.position.clone(),c:l.cold.intensity,cp:l.cold.position.clone(),k:key.intensity};
  q0.copy(gQ).invert();Sd.copy(X.core).applyQuaternion(q0);if(X.worldDir)Pd.copy(X.worldDir).applyQuaternion(q0);else Pd.set(0,-1,0);rt0.copy(gl).sub(gp).cross(UP).normalize();const sd=Sd.dot(rt0)<0?-1:1;
  K1.copy(Sd).multiplyScalar(.10).addScaledVector(rt0,sd*.80).addScaledVector(nv.copy(gp).sub(gl).setY(0).normalize(),.34);K1.y=Math.max(K1.y,0)+.50;K1.normalize();K.copy(X.sun.dir).lerp(K1,k).normalize();
  const a=m&&m.a&&V3.ships[m.a],d=m&&m.d&&V3.ships[m.d];if(m){tg.copy((a||d).position);if(a&&d)tg.lerp(d.position,.5)}
  if(m){const half=Math.max(20,a&&d?a.position.distanceTo(d.position)/2+hullR(a)+hullR(d)+3:22),s=key.shadow.camera;key.target.position.copy(tg);key.position.copy(tg).addScaledVector(K,130);if(Math.abs(s.right-half)>.5){Object.assign(s,{left:-half,right:half,top:half,bottom:-half,near:60,far:210});s.updateProjectionMatrix()}key.target.updateMatrixWorld();key.updateMatrixWorld()}
  const hi=V3.post?1:.8;key.intensity=B0.k*(1-.18*k);hs.position.copy(Pd).lerp(UP,1-k).normalize();hs.color.copy(B0.hc).lerp(blue,k);hs.groundColor.copy(B0.gc).multiplyScalar(1-.8*k);hs.intensity=B0.h+(1.5*hi-B0.h)*k;
  l.warm.position.copy(l.warm.target.position).addScaledVector(Sd,120*k).addScaledVector(B0.wp,1-k);l.warm.color.copy(B0.wc).lerp(X.sun.color,k);l.warm.intensity=B0.w+(2.6*hi-B0.w)*k;
  l.cold.position.copy(l.cold.target.position).addScaledVector(Pd,120*k).addScaledVector(B0.cp,1-k);l.cold.intensity=B0.c+(1.5*hi-B0.c)*k}
// ---- who is who: a name over the ones it is about, in the colour of the side
let NB=null;
function names(m){if(!NB){NB=[0,1].map(()=>{const e=document.createElement('div');e.className='xname';e.setAttribute('aria-hidden','true');V3.r.domElement.parentElement.appendChild(e);return e})}
  const w=V3.w||1,h=V3.h||1,ids=m&&N.k>.9?[m.a,m.d].filter((x,i,A)=>x&&A.indexOf(x)===i):[];let y0=-99,x0=0;NB.forEach((e,i)=>{const id=ids[i],g=id&&V3.ships[id],s=id&&ship(id);if(!g||!s||m.h&&m.h.dead&&m.d===id||m.h&&m.d===id&&performance.now()-m.h.t<1300/* the words of the hit stand there */){e.style.opacity=0;return}
    const t=shortName(s);if(e.textContent!==t)e.textContent=t;const c='xname '+(isHuman(s.side)&&!(typeof NET!=='undefined'&&NET.on&&s.side!==NET.mySide)?'y':'e'+(s.side===2?'2':''));if(e.className!==c)e.className=c;V3.camera.updateMatrixWorld();nv.copy(g.position).setY(H).project(V3.camera);const e0=(1-open())/2*w+66;let x=Math.max(e0,Math.min(w-e0,(nv.x+1)/2*w)),y=0;{/* right over the hull as it is seen: its top, or its far edge when one looks down on it */const R=hullR(g),low=i===0&&!!m.a;/* who acts has its name below, the target above: the way of the shot between them stays free */if(low){const n1=V(g.position.x,H-R*.30,g.position.z).project(V3.camera).y,n2=V(V3.camera.position.x-g.position.x,0,V3.camera.position.z-g.position.z).normalize().multiplyScalar(R*.72).add(g.position).setY(H).project(V3.camera).y;y=Math.min(room(h)-8,(1-Math.min(n1,n2))/2*h+36)}else{const t1=V(g.position.x,H+R*.40,g.position.z).project(V3.camera).y,t2=V(g.position.x-V3.camera.position.x,0,g.position.z-V3.camera.position.z).normalize().multiplyScalar(R*.98).add(g.position).setY(H).project(V3.camera).y;y=Math.max(66,(1-Math.max(t1,t2))/2*h-10)}};if(i&&Math.abs(y-y0)<30&&Math.abs(x-x0)<130)y=y0<y?y0+32:y0-32;x0=x;y0=y;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;e.style.opacity=nv.z<1?1:0})}
// ---- near by there is no table: no bases, pegs, squares or drawn lines, only space. The hulls keep the size they have on the board
const calm=new THREE.Vector2();let was=null;
function show(){const near=N.k>.45;X.nearK.value=N.k;if(X.cruiser)X.cruiser.g.visible=N.k<.6;/* seen from low it read as boxes in every form, and it stood behind the target like a second one */if(X.chips)X.chips.visible=near;if(V3.gridMat){calm.copy(X.dm).multiplyScalar(1-Math.min(1,N.k*1.6));V3.gridMat.uniforms.dm.value=calm}
  for(const id in V3.ships){const U=V3.ships[id].userData;if(U.toy===near)continue;U.toy=near;for(const o of U.mdl.children)if(o.isSprite)o.visible=!near;/* the number of a twin: its name stands below */for(const o of V3.ships[id].children)if(o!==U.mdl&&o!==U.shield&&o!==U.pick)o.visible=!near}
  if(V3.mat)V3.mat.visible=!near;if(was!==near){was=near;document.documentElement.classList.toggle('xnear',near)}}
/* for the checks */N.now=()=>N.on?cur:null;N.blocked=()=>cur?blocked(P,(cur.k==='fly'?V3.ships[cur.a]:V3.ships[cur.d]).position.clone().setY(H),[cur.a,cur.d]):0;
X.rings=()=>{for(const id in V3.ships){const U=V3.ships[id].userData;if(!U.ring||!U.mdl)continue;const R=hullR(V3.ships[id])*1.1;U.ring.scale.setScalar(R);U.rim.scale.setScalar(R)}};
})(window.XWF);
