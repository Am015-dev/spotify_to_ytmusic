// ---------- Film look, ACT: weight, shots, hits, the end of a ship, the dial that turns over. Runs with ?look=film (XWF.on), ?act=0 leaves it out. ----------
// Only a look: the base (group position and heading), the dice, the order and every time stay those of three3d.js; only the model ON the base leans, slips and breaks.
// Everything is a pure function of time over a few rows. One row per hit: movement, light, pieces and sound read the same one:
//   {id, t, at:[x,y,z], dir:[x,z], pow, sh, hull, crit, dead, miss, col, R}   t in ms, at = the real point of the hit, dir = the way the shot flew
// FILM: movement with weight, ideas and formulas after cab-9-chase (MIT, (c) 2026 Ez Jones, see .claude/skills/film-look/code/LICENSE-cab-9-chase), rewritten for the browser.
window.XWF=window.XWF||{};
(function(X){
let q='';try{q=location.search||''}catch(e){}
if(!X.on||/[?&]act=0\b/.test(q))return;
const PI=Math.PI,clamp=(v,a,b)=>v<a?a:v>b?b:v,sm=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},V=(x,y,z)=>new THREE.Vector3(x,y,z);
function hash(a,b){a=(Math.imul(a|0,0x9e3779b9)+(b|0)*0x7feb352d)|0;a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return((a^a>>>16)>>>0)/4294967296}
function noise(x,seed){const i=Math.floor(x);let f=x-i;f=f*f*(3-2*f);return (hash(i,seed)*(1-f)+hash(i+1,seed)*f)*2-1}
const knock=t=>{const u=(t+.06)/.19;return u>0?u*u*.25*Math.exp(2-u):0};// begins .06 s before the contact, back within a second
const wobble=t=>t>0?1.35*(1-Math.exp(-t*11))*Math.exp(-t*1.9)*Math.sin(t*5.6):0;
function spring(wish,hz,w,z,lead){const n=wish.length,l=Math.round(lead*hz),o=new Float32Array(n);let x=wish[0],v=0;for(let i=0;i<n;i++){v+=(w*w*(wish[Math.min(n-1,i+l)]-x)-2*z*w*v)/hz;x+=v/hz;o[i]=x}return o}
const sid=s=>{let h=7;for(const c of String(s))h=h*31+c.charCodeAt(0)|0;return h};
// ---- how heavy a ship is: agility 0 to 3 of its card and the size of its base. w = quickness (rad/s), z = damping, lean = how far it goes over, buzz = nervous
function weight(s){const T=SHIPS[s.type]||{},a=clamp(T.agi==null?2:T.agi,0,3),L=s.base==='L'||s.huge;return s.huge?{w:2.2,z:.6,lean:.14,buzz:0,lead:.3}:{w:(L?3:3.6)+a*.95,z:.42+a*.03,lean:(L?.62:.8)+a*.06,buzz:a>2?1:a>1?.25:0,lead:.24-a*.03}}
// ---- one flight, worked out once: path (mm) and time are those of the base
const HZ=100,ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function at(P,k){const u=ez(clamp(k,0,1))*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),f=u-i,p=P[i],r=P[i+1];return [p.x+(r.x-p.x)*f,p.y+(r.y-p.y)*f,p.h+normA(r.h-p.h)*f]}
function bake(P,dur,lead,W,o){// dur, lead in seconds. o.roll = a barrel roll (a sideways slip of the base)
  const n=P.length,a=P[n-2],e=P[n-1],jump=normA(e.h-a.h),flip=n>2&&Math.hypot(e.x-a.x,e.y-a.y)<30&&Math.abs(jump)>.9,Q=flip?P.slice(0,-1).concat([Object.assign({},e,{h:a.h})]):P,side=n===2?Math.sign((e.x-a.x)*-Math.sin(a.h)+(e.y-a.y)*Math.cos(a.h)):0;
  const N=Math.ceil((lead+dur+1.9)*HZ),lat=new Float32Array(N),lon=new Float32Array(N),v=new Float32Array(N),burn=new Float32Array(N);let p=at(Q,0);
  for(let i=1;i<N;i++){const k=at(Q,(i/HZ-lead)/dur);v[i]=o.roll?0:Math.hypot(k[0]-p[0],k[1]-p[1])*HZ;lat[i]=v[i]*normA(k[2]-p[2])*HZ;lon[i]=(v[i]-v[i-1])*HZ;p=k}
  const back=Q.length>2&&Math.cos(Q[0].h)*(Q[2].x-Q[0].x)+Math.sin(Q[0].h)*(Q[2].y-Q[0].y)<0?-1:1,box=(A,r)=>{const O=new Float32Array(N);let s=0;for(let i=-r;i<N;i++){if(i+r<N)s+=A[i+r];if(i-r-1>=0)s-=A[i-r-1];if(i>=0)O[i]=s/(2*r+1)}return O},la=box(lat,6),lo=box(lon,8),soft=(A,k)=>A.map(x=>Math.tanh(x/k)),hard=Math.max(...la.map(Math.abs));
  const gather=i=>{const t=i/HZ;return t<lead?sm(t/lead):0};// before the start it leans back into its engines
  const roll=spring(soft(la,520).map(x=>-x*W.lean),HZ,W.w*1.35,W.z,W.lead),slip=spring(soft(la,650),HZ,W.w*1.2,W.z+.12,.04),pit=spring(soft(lo,430).map((x,i)=>back*(x>0?x*.17:x*.24)+gather(i)*.06),HZ,W.w*1.6,W.z,.05),yaw=spring(soft(la,520).map(x=>x*.24),HZ,W.w*1.5,W.z+.1,.16);
  for(let i=0;i<N;i++)burn[i]=clamp(gather(i)*.7+(v[i]>5?.35:0)+Math.max(0,lo[i])/420+Math.abs(la[i])/1100,0,1.5);
  return {P:Q,dur,lead,N,roll,slip,pit,yaw,burn,flip:flip?jump:0,side:o.roll?(side||1):0,hard,W}}
// lean of a flight at t seconds after its first gather: roll>0 = right wing down, z>0 = to the right, in half ship lengths; q = a turn that needs more than small angles
function lean(M,t,seed,out){const i=clamp(t*HZ,0,M.N-1.001),j=Math.floor(i),f=i-j,g=A=>A[j]+(A[j+1]-A[j])*f,W=M.W,b=g(M.burn),k=(t-M.lead)/M.dur;
  out.roll+=g(M.roll)+W.buzz*b*.09*noise(t*7,seed);out.pitch+=g(M.pit)+(1-W.buzz)*b*(M.hard>480?.018:.006)*noise(t*13,seed+3);out.yaw+=g(M.yaw)+W.buzz*b*.035*noise(t*5,seed+5);out.z+=g(M.slip)*.15;out.x-=g(M.pit)*.35;out.burn=Math.max(out.burn,b);
  if(M.side){const D=Math.max(.62,M.dur),u=sm((t-M.lead)/D);out.roll-=M.side*(2*PI*u+.25*wobble(t-M.lead-D));out.y+=.35*Math.sin(PI*u);out.burn=Math.max(out.burn,.8*Math.sin(PI*u))}
  if(M.flip){const h1=clamp((ez(clamp(k,0,1))*(M.P.length-1)-(M.P.length-2)),0,1)*M.flip,t0=M.lead+M.dur*.86,big=Math.abs(M.flip)>2.4,u=clamp((t-t0)/(big?.95:.6),0,1);// the base turns at once, the ship needs its time
    if(big){const a=sm(u/.62),c=sm((u-.5)/.5);out.q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),-h1).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),PI*a)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),PI*c));out.y+=.7*Math.sin(PI*u);if(u>=1)out.roll+=.22*wobble(t-t0-.95)}// up, over, and rolled upright: half a loop
    else{out.yaw+=M.flip*sm(u)-h1;out.roll-=Math.sign(M.flip)*.5*Math.sin(PI*sm(u))}
    out.burn=Math.max(out.burn,1.3*Math.sin(PI*u))}
  return out}
// ---- state: rows only
const R={fly:{},hits:[],shots:[],dial:null,burst:[],aim:null},U3=V(0,1,0);let wave=null,inst=null;
const rad=m=>{const U=m.userData;return U.half*(U.mdl.scale.x/(U.mk0||U.mdl.scale.x))};
const inPlay=()=>V3.on&&!reduceMotion()&&ANIM;
// the dial and the gather come from the step that is about to fly (board.js holds the base for lead = up to .45 s)
function step(now){const s=typeof BF!=='undefined'?BF.wave:null;if(s===wave)return;
  if(wave&&(now<wave.t0+wave.ms-40||wave.ms<200))skip();// a tap ended the step: everything of it is over, the result counted already
  wave=s;if(!s||!s.path||!inPlay()||s.gone)return;const f=s.fx.find(f=>f.k==='move'),sh=ship(s.a);if(!f||!sh)return;const lead=Math.min(450,s.ms*.25),dur=f.m||!f.roll?Math.max(1,Math.min(1100,s.ms*.37)):Math.max(1,Math.min(1100,s.ms*.37));
  if(dur>200)start(sh,s.path,s.t0,lead,dur,f);if(f.m&&dur>200)R.dial={id:sh.id,t:s.t0,p:s.path[0],m:exColor(sh,f.m)||f.m,b:B(sh),side:sh.side}}
function start(s,path,t0,lead,dur,f){const m=V3.ships[s.id];if(!m||path.length<2)return;const a=path[0],e=path[1],fw=(e.x-a.x)*Math.cos(a.h)+(e.y-a.y)*Math.sin(a.h),sd=Math.abs((e.y-a.y)*Math.cos(a.h)-(e.x-a.x)*Math.sin(a.h)),roll=!!f.roll||path.length===2&&sd>Math.abs(fw)*1.5&&sd>20;
  R.fly[s.id]={t0,lead,dur,path,M:bake(path,dur/1000,lead/1000,weight(s),{roll}),seed:sid(s.id)};near(s,path,t0+lead,dur)}
// a near miss: two hulls pass closer than half a base, or a hull passes a rock: both lean away
function near(s,P,t0,dur){const b=B(s),n=70;for(const o of G.ships.concat(G.rocks||[])){if(o===s||o.alive===false)continue;const isS=!!o.type,b2=isS?B(o):(o.r||20)*2,lim=(b+b2)/2*1.42;let best=1e9,k0=0,x,y;for(let i=2;i<n-6;i++){const p=at(P,i/n),d=Math.hypot(p[0]-o.x,p[1]-o.y);if(d<best){best=d;k0=i/n;x=p}}
    const d0=Math.hypot(P[0].x-o.x,P[0].y-o.y),e=P[P.length-1],d1=Math.hypot(e.x-o.x,e.y-o.y);if(best>lim||best>Math.min(d0,d1)-4)continue;const dir=[(x[0]-o.x)/best,-(x[1]-o.y)/best],t=t0+dur*k0-60,pow=clamp(1.5-best/lim,.5,1);R.hits.push({id:s.id,t,dir,pow,near:1});if(isS)R.hits.push({id:o.id,t:t+70,dir:[-dir[0],-dir[1]],pow:pow*.8,near:1})}}
function skip(){for(const id in R.fly)delete R.fly[id];R.dial=null;for(const a of R.shots)a.cut=1;R.shots.length=0;for(const h of R.hits)if(h.dead)over(h);R.hits=R.hits.filter(h=>!h.near&&!h.dead)}
// ---- what the game tells: the same list three3d.js drains. true = done here
/* the counters at the top wait until the shot has landed */
X.act={counting:()=>!!(X.near&&X.near.on)&&(R.aim&&performance.now()-R.aim.t<6000||UI.fx.some(f=>f.k==='shot'||f.row||f.k==='hull'||f.k==='shield'&&f.n)||R.shots.some(a=>performance.now()<a.t+a.dur+(a.n-1)*a.gap)),R,bake,lean,weight,skip,reset,fx(f,m){if(!V3.on||reduceMotion())return false;const now=performance.now();
  if(f.k==='move'&&m){const s=ship(f.id),F=R.fly[f.id];if(F&&F.path.length===f.path.length&&f.dur>200){F.lead+=now-(F.t0+F.lead);F.t0=now-F.lead;F.M.lead=F.lead/1000}else if(s&&f.dur>200)start(s,f.path,now,0,f.dur,f);else delete R.fly[f.id];return false}
  if(f.k==='shot'){R.aim={f,t:now};return true}
  if(R.aim&&R.aim.f.d===f.id&&['shield','hull','crit','boom','miss'].includes(f.k)&&!(f.k==='shield'&&f.n===0)){const p=R.aim.f,a=V3.ships[p.a];R.aim=null;const h={id:f.id,sh:0,hull:0,crit:0};// the result is known: everything it brought becomes ONE row
    for(const n of [f].concat(UI.fx)){if(n.k==='shot'||n.k==='move')break;if(n.id!==f.id)continue;if(n.k==='shield'&&n.n!==0){h.sh=n.n||1;n.row=1}else if(n.k==='hull'){h.hull=n.n||1;n.row=1}else if(n.k==='crit'){h.crit++;n.row=1}else if(n.k==='boom'){h.dead=1;n.row=1}else if(n.k==='miss'){h.miss=1;n.row=1}}
    if(a&&m)shoot(p,a,m,h,now)}
  const late=fn=>window.at(f.id,fn),own=(o)=>{if(!f.row&&m)late(()=>hit(Object.assign({id:f.id,t:performance.now(),dir:from(f.id,m),R:rad(m),sh:0,hull:0,crit:0},o)))};
  const say=(txt,cls)=>{pop(m,txt,cls);const e=document.getElementById('tags').lastElementChild,s=V3.lastFrom&&V3.lastFrom[f.id];if(!e||!e._v||!s)return;e.style.setProperty('--dx','0px');const d=m.position.clone().sub(s).setY(0);if(X.near&&X.near.k>.4)e._v.copy(m.position).setY(3.6+rad(m)*.75);else if(d.lengthSq()>.01)e._v.addScaledVector(d.normalize(),rad(m)*1.9).setY(3)};
  if(!m)return false;
  if(f.k==='shield'){if(f.n===0)return false;sfx('shield');own({sh:f.n||1,pow:.5});const more=UI.fx.find(n=>n.id===f.id&&n.k==='hull');if(more)more.sh=f.n||1;else late(()=>say('-'+(f.n||1)+' shield','shield'));return true}
  if(f.k==='hull'){own({hull:f.n||1,pow:.8});late(()=>{sfx('hull');const s=ship(f.id);if(!s||s.alive)say((f.sh?'-'+f.sh+' shield ':'')+'-'+f.n+' hull','hurt')});return true}
  if(f.k==='crit'){own({crit:1,pow:1});late(()=>{sfx('crit');const s=ship(f.id);if(!s||s.alive)say('CRIT!','crit')});return true}
  if(f.k==='boom'){own({dead:1,pow:1.3});V3.anim[f.id]={boom:true,t0:1e15,dur:1};late(()=>sfx('boom'));return true}
  if(f.k==='miss'){own({miss:1,pow:.7});late(()=>{say('MISS','miss');sfx('miss')});return true}
  if(f.k==='rock'){sfx('rock');hit({id:f.id,t:now,dir:[-Math.cos(m.rotation.y),Math.sin(m.rotation.y)],pow:.6,R:rad(m),rock:1,sh:0,hull:0,crit:0});return true}
  if(f.k==='bump'){pop(m,'BUMP','hurt');sfx('rock');const D=[-Math.cos(m.rotation.y),Math.sin(m.rotation.y)];R.hits.push({id:f.id,t:now,dir:D,pow:.8,near:1});let o=null,b=1e9;for(const s of G.ships){const n=V3.ships[s.id];if(!n||n===m||!s.alive)continue;const d=n.position.distanceTo(m.position);if(d<b){b=d;o=s}}if(o)R.hits.push({id:o.id,t:now+60,dir:[-D[0],-D[1]],pow:.45,near:1});return true}
  if(f.k==='blast'){const p=W(f.x,f.y,1);sfx('boom');R.burst.push({t:now,at:[p.x,2,p.z],pow:1.6,R:9,seed:sid(f.x+'.'+f.y)});X.flash(p.x,p.z,0xffc890,3,V3.t);return true}
  return false},tick};
function from(id,m){const s=V3.lastFrom&&V3.lastFrom[id];if(!s)return [1,0];const d=m.position.clone().sub(s).setY(0).normalize();return [d.x,d.z]}
// ---- a shot: light that flies, as long as today. three3d.js lets it fly while the dice still roll and shows the damage seconds later; here the guns charge meanwhile and shot and hit are one
const mine=s=>isHuman(s.side)&&!(typeof NET!=='undefined'&&NET.on&&s.side!==NET.mySide),atMe=f=>{const a=ship(f.a),d=ship(f.d);return a&&d&&!mine(a)&&mine(d)};
const tint=f=>{const a=ship(f.a);return f.ion?0x66ccff:f.w!=='P'?0xffd890:atMe(f)&&X.DANGER||X.ink((a&&sideCol3(a.side).trim)||0xff5050)};
function muzzles(m){const g=m.userData.mdl,r=rad(m),h=m.rotation.y;if(g.guns&&g.guns.length){m.updateWorldMatrix(true,true);return g.guns.map(k=>g.localToWorld(k.userData.muzzle.clone()).toArray())}return [-1,1].map(k=>[m.position.x+Math.cos(h)*r*.8+Math.sin(h)*k*r*.28,3.7,m.position.z-Math.sin(h)*r*.8+Math.cos(h)*k*r*.28])}
function shoot(f,a,d,h,now){const ion=f.ion,w=ion?'I':f.w,P=w==='P',n=P?3:1,dur=P?300:520,as=ship(f.a),slow=V3.slowmo||1,A=a.position,D=d.position,dir=D.clone().sub(A).setY(0).normalize(),ra=rad(a),rd=rad(d),seed=sid(f.a+f.d+Math.round(D.x*9)+G.round);
  const col=tint(f),back=h.miss?-rd*3.2:h.sh&&!h.hull&&!h.crit?rd*.86:rd*.4,sideV=[-dir.z,dir.x],off=h.miss?(hash(seed,1)<.5?-1:1)*rd*(X.near?1.45:.8):0,mz=muzzles(a),p0=mz[0],mc=mz.reduce((s,q)=>[s[0]+q[0]/mz.length,s[1]+q[2]/mz.length],[0,0]),lat=mz.map(q=>((q[0]-mc[0])*sideV[0]+(q[2]-mc[1])*sideV[1])*.85);/* every bolt flies beside the others, straight out of its own gun */
  const p1=[D.x-dir.x*back+sideV[0]*off,h.miss&&X.near?3.7+rd*.95:3.7,/* a miss goes over the hull: seen as a miss from every side */D.z-dir.z*back+sideV[1]*off];(V3.lastFrom=V3.lastFrom||{})[f.d]=A.clone().setY(3.6);
  R.shots.push({a:f.a,d:f.d,t:now,n,gap:110*slow,dur:dur*slow,mz,p1,side:sideV,lat,col:new THREE.Color(col),ra,rd,P,seed,miss:h.miss});V3.hitAt[f.d]=now+(dur+(n-1)*110)*slow;sfx(P?'laser':ion?'ion':'torp');X.flash(p0[0],p0[2],col,P?1:1.1,V3.t,1);
  const t=V3.hitAt[f.d];const S0=R.shots[R.shots.length-1];window.at(f.d,()=>S0.cut?h.dead&&over(h):hit(Object.assign(h,{t,at:p1,dir:[dir.x,dir.z],R:rd,off:Math.sign(off)||1,col,pow:h.dead?1.4:h.crit?1.15:h.hull?.9:h.miss?.7:.5})))}
// ---- the one row of a hit. Light, shield, pieces and movement read it
function hit(h){const m=V3.ships[h.id];if(!m)return;h.seed=sid(h.id)+Math.round(h.t)%977;h.R=h.R||rad(m);h.at=h.at||[m.position.x-h.dir[0]*h.R*.5,3.7,m.position.z-h.dir[1]*h.R*.5];h.R0=m.rotation.y;if((h.hull||h.crit)&&!h.dead&&m.userData.mdl.hole)m.userData.mdl.hole(m.userData.mdl.worldToLocal(V(h.at[0]-h.dir[0]*h.R*.3,h.at[1]+h.R*.2,h.at[2]-h.dir[1]*h.R*.3)));R.hits.push(h);if(R.hits.length>40)R.hits.shift();
  if(h.miss)return;const hot=h.hull||h.crit||h.dead;X.flash(h.at[0],h.at[2],hot?0xff8a3a:h.rock?0xc8a888:0x7fc4ff,hot?.85:h.rock?.5:1.1,V3.t);
  if(h.sh){const U=m.userData;if(!U.sh2){U.sh2=1;const o=U.shield.material;U.shield.material=shieldMat2();o.dispose()}const u=U.shield.material.uniforms,l=m.worldToLocal(V(h.at[0],3.6+(h.at[1]-3.6),h.at[2]));l.y-=3.6;u.hit.value.copy(l.normalize());u.amp.value=hot?.8:1;const r=Math.max(h.R*1.06,S3(B(ship(h.id)))*1.05);U.shield.scale.set(r,r*.66,r)}
  if(h.dead){if(m.userData.mdl.damage)m.userData.mdl.damage(2);V3.anim[h.id]={boom:true,t0:1e15,dur:1};h.rest=split(m);h.vel=[Math.cos(m.rotation.y),-Math.sin(m.rotation.y)]}
}
// the shield answers where it was struck: a patch of cells round the point, a ring that runs away from it; the far side stays dark
function shieldMat2(){return new THREE.ShaderMaterial({uniforms:{amp:{value:0},hit:{value:V(1,0,0)},t:{value:0},col:{value:new THREE.Color(.36,.74,1)}},transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec3 vN,vW,vL;void main(){vL=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vW=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float amp,t;uniform vec3 hit,col;varying vec3 vN,vW,vL;
    float hx(vec2 p){vec2 r=vec2(1.,1.732),a=mod(p,r)-r*.5,b=mod(p-r*.5,r)-r*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);return .5-max(g.x*.5+g.y*.866,g.x);}
    void main(){if(amp<.002)discard;vec3 H=normalize(hit),T=normalize(cross(H,vec3(.01,1.,.02))),Q=cross(H,T),L=normalize(vL);float d=acos(clamp(dot(L,H),-1.,1.)),g=1.-amp;vec2 uv=vec2(dot(L,T),dot(L,Q))/max(.35,1.+dot(L,H))*13.;
      float cell=1.-smoothstep(.02,.1,hx(uv)),patchy=exp(-d*d*2.6),ring=exp(-pow((d-g*2.3)*4.5,2.))*(1.-g*.6),core=exp(-d*d*26.)*smoothstep(.55,1.,amp),rim=pow(1.-abs(dot(normalize(vN),normalize(vW))),3.);
      float a=(patchy*(.38+cell*1.25+rim*.8)+ring*(.22+cell*.9+rim*.7)+rim*.08)*amp*amp+core*1.6;gl_FragColor=vec4(mix(col,vec3(1.),clamp(core+patchy*.25*amp,0.,1.))*a*1.5,1.);
      #include <colorspace_fragment>
    }`})}
// ---- the end: the hull comes apart into the parts FLEET names, else into four pieces cut from the model itself (same material, nothing to compile)
function split(m){const mdl=m.userData.mdl,out=[];m.userData.spent=1;/* never whole again: a ship that lives needs a new model */if(mdl.split){mdl.split().slice().forEach((o,k)=>{if(!o.children.length)return;const pv=o.position.clone(),h=new THREE.Group();h.userData.part=o;h.visible=false;V3.fxRoot.add(h);out.push({h,pv,k,o})});return out}
  m.updateWorldMatrix(true,true);const inv=mdl.matrixWorld.clone().invert(),bx=new THREE.Box3();const T=[];
  mdl.traverse(o=>{if(!o.isMesh||o.isSprite||!o.geometry||!o.geometry.attributes.position||[].concat(o.material)[0].blending===THREE.AdditiveBlending)return;T.push([o,inv.clone().multiply(o.matrixWorld)])});for(const [o,M] of T){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox.clone().applyMatrix4(M))}
  if(!T.length)return out;const L=bx.getSize(V(0,0,0)),C=bx.getCenter(V(0,0,0));const P=[0,1,2,3].map(()=>new THREE.Group()),p=V(0,0,0),tri=V(0,0,0);
  const which=(o,c,i)=>{const j=(hash(i>>4,5)-.5)*.09,x=(c.x-C.x)/L.x+j,z=(c.z-C.z)/L.z+j;return x>.2?0:z<-.17?1:z>.17?2:3};
  for(const [o,M] of T){const G0=o.geometry,A=G0.attributes.position,I=G0.index,n=I?I.count:A.count,lists=[[],[],[],[]];for(let i=0;i<n;i+=3){tri.set(0,0,0);const v=[0,1,2].map(k=>I?I.getX(i+k):i+k);for(const k of v)tri.add(p.fromBufferAttribute(A,k));tri.multiplyScalar(1/3).applyMatrix4(M);lists[which(o,tri,i/3)].push(...v)}
    lists.forEach((l,k)=>{if(!l.length)return;const g2=new THREE.BufferGeometry();for(const a in G0.attributes)g2.setAttribute(a,G0.attributes[a]);g2.setIndex(l);const q2=new THREE.Mesh(g2,o.material);q2.matrixAutoUpdate=false;q2.matrix.copy(M);q2.castShadow=true;q2.frustumCulled=false;P[k].add(q2)})}
  const at0=[[.36,0],[-.05,-.32],[-.05,.32],[-.3,0]];P.forEach((o,k)=>{if(!o.children.length)return;const pv=V(C.x+at0[k][0]*L.x,C.y,C.z+at0[k][1]*L.z),h=new THREE.Group();o.position.copy(pv).multiplyScalar(-1);h.add(o);h.visible=false;V3.fxRoot.add(h);out.push({h,pv,k})});return out}
function over(h){if(h.done)return;h.done=1;const m=V3.ships[h.id];if(m){m.visible=false;delete V3.anim[h.id]}for(const r of h.rest||[]){V3.fxRoot.remove(r.h);r.h.traverse(o=>{if(o.isMesh){const g=o.geometry;for(const a in g.attributes)delete g.attributes[a];/* shared with the living ships: only the own index goes */g.dispose()}})}h.rest=[]}
// another battle (no id), or one ship gets a new model: its rows end here, or an old end would hide the new ship
function reset(id){for(const h of R.hits)if(!id||h.id===id)over(h);R.hits=R.hits.filter(h=>id&&h.id!==id);if(id){delete R.fly[id];return}R.fly={};R.shots=[];R.burst=[];R.dial=R.aim=null}
const BREAK=.36,END=2;
// ---- drawing: one cloud of points (glow and smoke), one set of spark lines, one set of plates, two of bolts: five draws, whatever happens
const NP=900,NL=300,NI=170,NB=24;
function build(){const pg=new THREE.BufferGeometry(),mk=(g,k,n,s)=>{const a=new THREE.BufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a.array};inst={n:0,l:0,i:0,b:0};
  inst.pos=mk(pg,'position',NP,3);inst.col=mk(pg,'c',NP,4);inst.sz=mk(pg,'s',NP,1);
  inst.pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{px:{value:600}},vertexShader:'attribute vec4 c;attribute float s;uniform float px;varying vec4 v;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(s*px/-p.z,1.,400.);}',
    /* v.a > 0: a rag of smoke, torn by four sizes of noise; how hot it is (v.r) shows in its cracks, the rest is dark and lit from the upper left */fragmentShader:`varying vec4 v;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 q){return n2(q)*.5+n2(q*2.1+7.)*.27+n2(q*4.3+3.)*.15+n2(q*8.9)*.08;}
    void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;if(d>1.)discard;if(v.a<=0.){gl_FragColor=vec4(v.rgb*exp(-d*d*5.)*(1.-d),0.);
#include <colorspace_fragment>
return;}
      vec2 q=p*3.6+fract(v.a*vec2(91.7,57.3)+v.b*37.)*40.;q+=(fb(q*.8+11.)-.5)*1.6;float n=fb(q),l=fb(q+vec2(-.30,-.34)),rd=1.-abs(n2(q*1.7+5.)*2.-1.);float h=1.-d*d+(n-.5)*2.1,a=smoothstep(.10,.62,h)*smoothstep(1.,.72,d);vec3 b=v.rgb/v.a;
      float T=max(0.,b.r-.28)*(.25+1.5*rd*rd)*smoothstep(.05,.9,h+(n-.5));T=min(T,2.05);vec3 c=min(b,vec3(.34))*clamp(.40+(n-l)*4.5+(n-.5)*.8,.06,1.9)*.55+vec3(1.,.21,.03)*T*.95+vec3(1.,.50,.12)*T*T*.11;
      gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb,1.)*v.a*a;}`});
  const pt=inst.pts=new THREE.Points(pg,inst.pm);const lg=new THREE.BufferGeometry();inst.lp=mk(lg,'position',NL*2,3);inst.lc=mk(lg,'color',NL*2,3);const ln=inst.lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  /* a torn piece of armour: a thin sheet with a ragged rim, bent along its middle */const plG=X.shard(3);
  const pl=inst.pl=new THREE.InstancedMesh(plG,X.scrap(),NI);pl.castShadow=true;pl.setColorAt(0,new THREE.Color(1,1,1));
  const bm=(geo,map)=>{const o=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),NB);o.setColorAt(0,new THREE.Color(1,1,1));return o};inst.core=bm(new THREE.LatheGeometry([[0,-.5],[.35,-.3],[.8,.1],[1,.32],[.7,.44],[0,.5]].map(q=>new THREE.Vector2(...q)),8).rotateZ(-PI/2),null);inst.halo=bm(new THREE.PlaneGeometry(1,2).rotateX(-PI/2),glowTex());
  for(const o of [pt,ln,pl,inst.core,inst.halo]){o.frustumCulled=false;V3.scene.add(o)}pt.renderOrder=7;ln.renderOrder=8;inst.halo.renderOrder=6;inst.core.renderOrder=8}
function dot(x,y,z,s,r,g,b,smoke){if(inst.n>=NP||s<=0)return;const i=inst.n++;inst.pos.set([x,y,z],i*3);inst.col.set(smoke?[r*smoke,g*smoke,b*smoke,smoke]:[r,g,b,0],i*4);inst.sz[i]=s}
function line(a,b,r,g,bl){if(inst.l>=NL)return;const i=inst.l++;inst.lp.set([...a,...b],i*6);inst.lc.set([r,g,bl,r*.1,g*.05,bl*.05],i*6)}
const mt=()=>new THREE.Matrix4(),M4=mt(),Qt=new THREE.Quaternion(),Eu=new THREE.Euler(),Cc=new THREE.Color(),Hc=new THREE.Color(1.25,.26,.04);
const heat=q=>q<.35?[2.4-q*2,2-q*3.2,1.3-q*3]:[1.7*(1-q)+.25,.9*(1-q),.28*(1-q)];
// sparks fly on in the void and slow down; plates turn over and drift. All from the row, any moment can be asked for
function sparks(h,t,n,out){const sp=h.R*2.1;for(let i=0;i<n;i++){const s=h.seed+i*7,a=hash(s,2),born=.05*a,life=.16+.8*a*a,g=t-born;if(g<=0||g>life)continue;const f=sp*(.5+3.4*Math.pow(hash(s,3),2)),v=[out[0]+(hash(s,4)-.5)*1.7,(hash(s,5)-.25)*1.3,out[1]+(hash(s,6)-.5)*1.7],p=k=>{const m=(1-Math.exp(-3*k))/3*f;return [h.at[0]+v[0]*m,h.at[1]+v[1]*m,h.at[2]+v[2]*m]},c=heat(g/life),e=p(g);line(e,p(Math.max(0,g-.06)),...c);if(i%5===0)dot(...e,h.R*.16*(1-g/life*.6),c[0]*.8,c[1]*.8,c[2]*.8)}}
function plates(h,t,n,base,side){for(let i=0;i<n;i++){const s=h.seed+i*13+base,life=1.5+hash(s,1)*1.3;if(t<=0||t>life||inst.i>=NI)continue;const f=h.R*(.7+2.6*hash(s,2)*hash(s,12)),m=(1-Math.exp(-1.6*t))/1.6*f,vx=-h.dir[0]*.6+(hash(s,3)-.5)*2,vz=-h.dir[1]*.6+(hash(s,4)-.5)*2,vy=(hash(s,5)-.35)*1.2,z=h.R*(.045+.13*Math.pow(hash(s,6),3))*(1-sm((t-life+.45)/.45));
    Eu.set(t*(hash(s,7)-.5)*9,t*(hash(s,8)-.5)*7,t*(hash(s,9)-.5)*9);M4.compose(V(h.at[0]+vx*m,h.at[1]+vy*m,h.at[2]+vz*m),Qt.setFromEuler(Eu),V(z,z,z));inst.pl.setMatrixAt(inst.i,M4);const k=i%3?.07+.13*hash(s,10):0;if(k)Cc.setRGB(k*1.6,k*1.62,k*1.7);else Cc.set(0x3c140c);if(t<.9)Cc.lerp(Hc,(1-t/.9)*(i%2?.95:.5)*(V3.post?.45:1));inst.pl.setColorAt(inst.i++,Cc);if(t<.7&&i%2===0)dot(h.at[0]+vx*m,h.at[1]+vy*m,h.at[2]+vz*m,z*1.7,.42*(1-t/.7),.13*(1-t/.7),.02)}}
function smoke(x,y,z,t,n,size,seed,life,dx,dz,k){const L=X.light(x,z,V3.t),big=n>12;for(let i=0;i<n;i++){const s=seed+i*5,g=t-(big?i%11*life*.014:i*life*.09);if(g<=0||g>life)continue;const u=g/life,hot=big?.45+.9*hash(s,8):1/* a cloud has bright cores and dark rags, never one colour */,e=Math.max(0,1-u*(big?3.3/hot:4))*hot,a=(1-u)*sm(u*8)*.62*k,q=big?size*(.12+1.75*(1-Math.exp(-3.2*g))*Math.pow(hash(s,9),.6)):0,w=6.283*hash(s,10),v=2*hash(s,11)-1,c=Math.sqrt(1-v*v),b=.75+.5*hash(s,12);
  dot(x+dx*g+(big?Math.cos(w)*c*q:(hash(s,1)-.5)*size*g),y+(big?v*q*.8:0)+g*size*(big?.15:.4),z+dz*g+(big?Math.sin(w)*c*q:(hash(s,2)-.5)*size*g),size*(big?(.3+.75*hash(s,13))*(.7+u*1.3):.7+u*2),(.05+L.r*.35)*b+(big?1.75*Math.pow(e,1.6):1.2*e),(.045+L.g*.35)*b+(big?.95*e*e*e:.45*e*e),(.05+L.b*.35)*b+e*e*.1,a)}}
const O={};function pose(){O.x=O.y=O.z=O.roll=O.pitch=O.yaw=O.burn=0;O.q=null;return O}
// ---- once a drawn picture, after the ships of three3d.js have their place
function tick(now,t,reduce){if(!V3.scene||!G)return;if(!inst)build();inst.n=inst.l=inst.i=inst.b=0;if(GH)GH.visible=false;step(now);const calm=reduce||!ANIM;
  for(const id in V3.ships){const m=V3.ships[id],U=m.userData,mdl=U.mdl,s=ship(id);if(!mdl||!s)continue;if(!U.q0){U.q0=mdl.quaternion.clone();U.qe=mdl.rotation.clone()}
    if(s.alive){const k=mdl.scale.x,d=clamp((t-(U.kt==null?t:U.kt))*5,0,1);U.kt=t;U.ks=U.ks==null||calm||U.k0!==V3.cam.dist?k:U.ks+(k-U.ks)*d;U.k0=V3.cam.dist;if(Math.abs(U.ks-k)>k*.004){mdl.scale.setScalar(U.ks);V3.sizing=now}}
    const F=R.fly[id],r=rad(m),o=pose(),h=m.rotation.y,cs=Math.cos(h),sn=Math.sin(h);let live=false;
    if(F){const a=(now-F.t0)/1000;if(a>F.M.N/HZ-.02||calm)delete R.fly[id];else{live=true;lean(F.M,a,F.seed,o);trail(F,a,r,now,s);if(X.near&&X.near.k>.3)ahead(F,a,r,s,X.near.k)}}
    for(const q1 of R.shots)if(q1.a===id)for(let i=0;i<q1.n;i++){const g=(now-q1.t-i*q1.gap)/1000;if(g>-.06&&g<.7){live=true;o.x-=.05*knock(g);o.pitch+=.035*knock(g)}}// the guns push back
    let D=null;for(const k of R.hits){if(k.id!==id||calm)continue;const g=(now-k.t)/1000;if(g<-.06||g>3)continue;if(k.dead){D=k;continue}live=true;const lx=k.dir[0]*cs-k.dir[1]*sn,lz=k.dir[0]*sn+k.dir[1]*cs,p=k.pow,w=weight(s),e=(1.25-.12*w.w+.25)*p;// push along the shot, in the ship's own axes: the light one is thrown, the heavy one shudders
      if(k.near||k.miss){const sd=k.miss?-k.off*Math.sign(cs*k.dir[0]-sn*k.dir[1]||1):Math.sign(lz)||1;o.z+=sd*.17*knock(g)*p;o.roll+=sd*.62*p*wobble(g+.05);o.y+=.1*knock(g)*p;continue}
      o.x+=lx*.2*knock(g)*e;o.z+=lz*.2*knock(g)*e;o.roll+=(lz>=0?1:-1)*(.12+.5*Math.abs(lz))*wobble(g)*e;o.pitch-=lx*.3*wobble(g)*e;o.yaw+=(k.sh&&!k.hull?.12:.34)*(hash(k.seed,9)-.5)*2*knock(g)*e}
    // while one plans they hang there by their own thrusters: breathe, slip, turn a hand's breadth and are caught again by a cold puff at nose and tail. The base stands still
    let idle=0;if(s.alive&&!D&&!calm&&!s.huge){idle=1;const w=weight(s),k=sid(id),T=4.6+3*hash(k,21)+(w.buzz?0:1.6),a=t/T+hash(k,22),q=2*PI*a,A=F?.25:1;o.yaw+=A*.085*Math.sin(q);o.roll+=A*(.13*Math.cos(q)+.05*noise(t*.7,k));o.pitch+=A*.045*Math.sin(q*.5+1);o.x+=A*.07*noise(t*.33,k+1);o.z+=A*.09*Math.sin(q-.6);o.y+=A*.08*Math.sin(q*.5);
      const h2=((a*2+.5)%1+1)%1*T/2;if(!F&&h2<.42){const f=1-h2/.42,sd=(Math.floor(a*2+.5)&1)?1:-1;for(const [x,z] of [[.62,sd],[-.55,-sd]])for(let j=0;j<3;j++){const u=h2*(1+j*.7),p=V(m.position.x+cs*x*r+sn*z*(.22+u)*r,3.6,m.position.z-sn*x*r+cs*z*(.22+u)*r);dot(p.x,p.y,p.z,r*(.12+.5*u),.34*f*f,.42*f*f,.55*f*f)}}
      let up=0;for(const b of G.rocks||[])up=Math.max(up,1-sm((Math.hypot(m.position.x-S3(b.x),(91.4-m.position.z)-S3(b.y))-S3(b.r))/r));U.over=(U.over||0)+(up*2.6-(U.over||0))*.12;/* over a rock it flies higher */o.y+=U.over/r}
    if(D){doom(D,(now-D.t)/1000,m,mdl,U,r,o,s);live=true}
    if(live||U.act||idle){U.act=live||idle;Qt.setFromEuler(Eu.set(o.roll,o.yaw,o.pitch,'YZX'));if(o.q)Qt.premultiply(o.q);mdl.quaternion.copy(Qt).multiply(U.q0);mdl.position.x=o.x*r;mdl.position.z=o.z*r;mdl.position.y=(D?3.6:mdl.position.y)+o.y*r;if(live)V3.busyAct=1}
    if(U.dm==null||!(R.aim&&R.aim.f.d===id)&&now>=(V3.hitAt[id]||0)&&!(typeof BF!=='undefined'&&BF.wave&&BF.wave.R&&BF.wave.R.d===id&&!BF.wave.gone)&&!UI.fx.some(f=>f.id===id&&f.k!=='say'))U.dm=hullDmg(s);if(mdl.damage&&!D)mdl.damage(U.dm?U.dm*2>=s.hull?2:1:0);
    if(mdl.power){const g=D?(now-D.t)/1000:0;mdl.power(D?Math.max(0,1-g*2.2+.9*noise(g*17,3)):calm?1:.75+o.burn*1.5)}
    if(m.visible&&!D&&X.near&&X.near.k>.05)flame(mdl,O.burn,t);
    if(s.alive&&m.visible&&!calm)sick(s,m,mdl,r,t,now,o)}
  X.act.ending=R.shots.some(a=>now<a.t+a.dur+a.n*a.gap)||R.hits.some(h=>h.dead&&now>=h.t);if(R.shots.length||R.hits.some(h=>h.col&&now-h.t<900))for(const id in V3.ships)V3.ships[id].userData.rim.material.opacity=0;/* no frames round the ships while shot and hit are seen */
  {const w=!calm&&!!(X.near&&X.near.k>.45)&&R.shots.some(a=>now<a.t+a.dur+(a.n-1)*a.gap);if(w!==waits){waits=w;document.documentElement.classList.toggle('xwait',w)}
  if(!w&&typeof BF!=='undefined'&&BF.topLate&&!X.act.counting()){const f=BF.topLate;BF.topLate=null;f()}}/* near by the words wait for the bolt: first the hit, then what it did */
  bolts(now);hits(now);dial(now,calm);
  R.shots=R.shots.filter(a=>now<a.t+a.dur+a.n*a.gap+520);R.burst=R.burst.filter(b=>now<b.t+3000);R.hits=R.hits.filter(h=>{const g=now-h.t;if(h.dead&&g>END*1000)over(h);return g<3200});
  const I=inst;I.pm.uniforms.px.value=V3.r.getDrawingBufferSize(_v2).y/(2*Math.tan(V3.camera.fov*PI/360));
  const up=(o,n,k)=>{o.visible=n>0;if(o.isInstancedMesh){o.count=n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}else{o.geometry.setDrawRange(0,n*k);for(const a in o.geometry.attributes)o.geometry.attributes[a].needsUpdate=true}};up(I.pts,I.n,1);up(I.lines,I.l,2);up(I.pl,I.i);up(I.core,I.b);up(I.halo,I.b);
  X.act.busy=!!(R.aim||now-(V3.sizing||-1e9)<60||Object.keys(R.fly).length||R.shots.length||R.burst.length||R.dial||R.hits.some(h=>now-h.t<2600))}
const _v2=new THREE.Vector2();let waits=false;
// engines: they burn before the ship moves, brighter out of a hard turn, and leave a short thread of light on the way it really flew
function trail(F,a,r,now,s){const M=F.M,c=XWF.ink(sideCol3(s.side).trim);Cc.set(c);for(let j=0;j<16;j++){const g=a-j*.026,k=(g-M.lead)/M.dur;if(g<0||k<-.4)break;const p=at(M.P,k),b=M.burn[clamp(Math.round(g*HZ),0,M.N-1)]*Math.pow(1-j/16,1.6)*(1-.92*(X.near?X.near.k:0))/* near by the flames do it */*(j&&(k<=0||k>=1)?0:1);if(b<.02||!j&&M.flip&&k>.86)continue;const w=W(p[0]-Math.cos(p[2])*r*8.4,p[1]-Math.sin(p[2])*r*8.4,3.6),h=j?0:.9;dot(w.x,w.y,w.z,r*(j?.5:.85)*(1-j*.035)*(.7+.3*b),Cc.r*b*.9+h*b,Cc.g*b*.9+h*b*.8,Cc.b*b*.9+h*b*.6)}}
// near by: the way still to fly as a row of lights and a ring where it ends
function ahead(F,a,r,s,k){const M=F.M,P=F.path,e=P[P.length-1],u0=clamp((a-M.lead)/M.dur,0,1);if(u0>=1)return;Cc.set(XWF.ink(sideCol3(s.side).trim));const f=k*Math.min(1,(1-u0)*5),n=P.length-1;for(let i=1;i<=64;i++){const v=i/64;if(v<ez(u0)+.02)continue;const j=Math.min(n-1,Math.floor(v*n)),w=v*n-j,q=W(P[j].x+(P[j+1].x-P[j].x)*w,P[j].y+(P[j+1].y-P[j].y)*w,4.4);dot(q.x,q.y,q.z,r*.11,Cc.r*.55*f,Cc.g*.55*f,Cc.b*.55*f)}
  ghost(s,e,r,f)}
// where it will stop and which way it will look: the ship itself as a thin shell of light
let GH=null;function ghost(s,e,r,f){const m=V3.ships[s.id],mdl=m&&m.userData.mdl,lod=mdl&&mdl.children.find(c=>c.isLOD),src=lod&&lod.levels[0].object;if(!src)return;if(!GH){GH=new THREE.Mesh(src.geometry,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color()},k:{value:0},t:V3.tU||{value:0}},vertexShader:'varying vec3 vN,vW;varying float vX;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vW=normalize(cameraPosition-w.xyz);vX=position.x;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform vec3 c;uniform float k,t;varying vec3 vN,vW;varying float vX;void main(){float e=1.-abs(dot(normalize(vN),vW));gl_FragColor=vec4(c*(.07+.75*pow(e,1.7)+.10*smoothstep(.8,1.,fract(vX*1.2-t*.8)))*k,1.);\n#include <colorspace_fragment>\n}'}));GH.renderOrder=6;GH.name='ghost';GH.userData.nogrey=1}
  if(GH.parent!==V3.scene)V3.scene.add(GH);GH.geometry=src.geometry;GH.material.uniforms.c.value.copy(Cc);GH.material.uniforms.k.value=f;GH.position.copy(W(e.x,e.y,3.6));GH.quaternion.setFromAxisAngle(U3,e.h).multiply(m.userData.q0||mdl.quaternion);GH.scale.copy(mdl.scale);GH.visible=true}
// the flame of an engine seen close by: a chain of soft lights, white at the mouth, in the colour of the side behind it, never still
function flame(g,b,t){const k=X.near.k;Cc.set(g.glowC||0xffffff);const s=g.getWorldScale(V(0,0,0)).x,B=V(-1,0,0).transformDirection(g.matrixWorld);for(const e of g.engines||[]){const p=e.getWorldPosition(V(0,0,0)),r=(e.userData.r||.2)*s,l=r*(4+3.5*Math.min(1.4,b));for(let j=0;j<26;j++){const u=j/25,q=r*(1.25-.6*u)*(1+.14*noise(t*31-j*.9,j)),f=Math.pow(1-u,1.5)*(.75+.25*noise(t*23+j*.6,7))*k*(V3.post?.12:.27),w=Math.max(0,1-u*4)*(V3.post?.55:.25);
  dot(p.x+B.x*(r*.5+l*u),p.y+B.y*(r*.5+l*u),p.z+B.z*(r*.5+l*u),q*2,(Cc.r+w)*f,(Cc.g+w)*f,(Cc.b+w)*f)}}}
// a damaged ship trails smoke, one with a single point left has an engine that coughs: always the same six puffs, nothing is born or kept
function sick(s,m,mdl,r,t,now,o){const d=m.userData.dm,left=s.hull-d;if(!d||s.huge)return;const bad=left<=1,n=bad?7:4,e=mdl.localToWorld(V(-U0(m)*.55,.1,(hash(sid(s.id),3)-.5)*U0(m)*.5)),L=X.light(e.x,e.z,t);
  for(let i=0;i<n;i++){const u=(t/2.2+i/n)%1,k=sid(s.id)+i;dot(e.x+(hash(k,1)-.5)*r*.5*u+r*.55*u,e.y+u*r*.4,e.z-r*.35*u+(hash(k,2)-.5)*r*.4*u,r*(.22+.75*u),.05+L.r*.3,.05+L.g*.3,.055+L.b*.3,(bad?.5:.3)*(1-u)*sm(u*6))}
  if(bad){const f=noise(t*9,sid(s.id));if(f>.15)dot(e.x,e.y,e.z,r*.5*f,1.5*f,.6*f,.12*f)}}
const U0=m=>m.userData.half/(m.userData.mdl.scale.x||1)*(m.userData.mdl.scale.x/(m.userData.mk0||m.userData.mdl.scale.x));
// the end of a ship: thrown, the engine dies, two small bursts, then it breaks where it is built together and the parts drift off and sink. 2.6 s, a tap ends it
function doom(h,g,m,mdl,U,r,o,s){const e=sm(g/BREAK),lz=h.dir[0]*Math.sin(m.rotation.y)+h.dir[1]*Math.cos(m.rotation.y),sd=Math.sign(lz)||1,px=h.dir[0]*.28*(1-Math.exp(-2.2*g)),pz=h.dir[1]*.28*(1-Math.exp(-2.2*g));
  const c=Math.cos(m.rotation.y),n=Math.sin(m.rotation.y);o.x+=px*c-pz*n;o.z+=px*n+pz*c;o.roll+=sd*(1.15*e*e+.25*wobble(g));o.pitch-=.32*e;o.yaw+=sd*.75*e*e;o.y-=.1*e;
  if(g<BREAK){m.visible=true;return}if(!h.broke){h.broke=1;for(const p of h.rest||[])if(p.o){p.o.position.set(0,0,0);p.h.add(p.o)}X.flash(m.position.x,m.position.z,0xffb468,2.6,V3.t)}m.visible=false;
  const b=g-BREAK,T=END-BREAK,B0=mt().compose(m.position.clone().add(V(px*r,3.6-.1*r,pz*r)),new THREE.Quaternion().setFromEuler(new THREE.Euler(sd*1.15,m.rotation.y+sd*.75,-.32,'YZX')).multiply(U.q0),mdl.scale);
  for(const p of h.rest||[]){const k=h.seed+p.k*31,a=(1-Math.exp(-1.5*b))/1.5,H=p.h,w=p.pv.clone().applyMatrix4(B0),c0=V(0,0,0).applyMatrix4(B0),d=w.clone().sub(c0).normalize();H.visible=b<T;H.position.copy(w).addScaledVector(d,a*r*(1.55+.9*hash(k,1))).add(V(h.dir[0]*a*r*.35+h.vel[0]*a*r*.2,-b*b*r*.16,h.dir[1]*a*r*.35+h.vel[1]*a*r*.2));
    Eu.set((hash(k,2)-.5)*2.6*b,(hash(k,3)-.5)*1.8*b,(hash(k,4)-.5)*2.6*b);H.quaternion.setFromEuler(Eu).multiply(Qt.setFromRotationMatrix(mt().extractRotation(B0)));H.scale.copy(mdl.scale).multiplyScalar(1-.75*sm((b-T+.6)/.6));const f=Math.max(0,1-b/1.1);dot(H.position.x-d.x*r*.18,H.position.y,H.position.z-d.z*r*.18,r*.42*f,1.7*f,.62*f*f+.1*f,.12*f);smoke(H.position.x,H.position.y,H.position.z,b,3,r*.34,k,1.3,0,0,.8)}}
function bolts(now){const A=R.aim;if(A){const m=V3.ships[A.f.a];if(!m||now-A.t>15000&&!G.atk/* who thinks long over the dice still sees the shot */)R.aim=null;else{const g=(now-A.t)/1000,k=sm(g/1.1),r=rad(m)*(.2+.16*k);Cc.set(tint(A.f));for(const p of muzzles(m))dot(...p,r*(1+.12*noise(g*11,p[0]*9|0)),(Cc.r*.8+.25)*k,(Cc.g*.8+.25)*k,(Cc.b*.8+.25)*k)}}
  if(X.near&&X.near.k>.1)for(const a of R.shots)for(let i=0;i<a.n;i++){/* near by the way of every bolt stays for a moment: who shot, at whom, hit or past */const g=(now-a.t-i*a.gap)/a.dur,after=(now-a.t-i*a.gap-a.dur)/480;if(g<.05||after>1||inst.b>=NB)continue;const q=a.mz[i%a.mz.length],j=a.lat[i%a.lat.length]+(hash(a.seed,i+3)-.5)*a.rd*.08,u=Math.min(1,g),ex=q[0]+(a.p1[0]+a.side[0]*j-q[0])*u,ey=q[1]+(a.p1[1]-q[1])*u,ez=q[2]+(a.p1[2]+a.side[1]*j-q[2])*u,D=Math.hypot(ex-q[0],ez-q[2]),f=.34*(1-Math.max(0,after))*X.near.k;
      Qt.setFromAxisAngle(U3,Math.atan2(-(ez-q[2]),ex-q[0]));inst.core.setMatrixAt(inst.b,M4.compose(V((q[0]+ex)/2,(q[1]+ey)/2,(q[2]+ez)/2),Qt,V(D,a.ra*.022,a.ra*.022)));inst.core.setColorAt(inst.b,Cc.copy(a.col).multiplyScalar(f*2));inst.halo.setMatrixAt(inst.b,M4.makeScale(0,0,0));inst.b++}
  for(const a of R.shots)for(let i=0;i<a.n;i++){const g=(now-a.t-i*a.gap)/a.dur,q=a.mz[i%a.mz.length],c=a.col,mu=g*a.dur/1000;if(!i&&mu>=0&&mu<.16)/* one glow a volley, one at the hit, one at the break: under three in any second */dot(q[0],q[1]+.2,q[2],a.ra*1.25*(1-mu*5),c.r+.7,c.g+.7,c.b+.7);
      if(g<0||g>1.02||inst.b>=NB)continue;const j=a.lat[i%a.lat.length]+(hash(a.seed,i+3)-.5)*a.rd*.08,ex=a.p1[0]+a.side[0]*j,ez=a.p1[2]+a.side[1]*j,dx=ex-q[0],dz=ez-q[2],u=a.P?g:g*g*(1.6-.6*g),x=q[0]+dx*u,y=q[1]+(a.p1[1]-q[1])*u,z=q[2]+dz*u,D=Math.hypot(dx,dz),l=Math.min(a.ra*(a.P?1.9:.6)*(1+.5*(X.near?X.near.k:0)),D*.45);
      Qt.setFromAxisAngle(U3,Math.atan2(-dz,dx));const fade=a.miss?1-sm((g-.75)/.27):1,nk=X.near?X.near.k:0,w=a.ra*(a.P?.066:.09)*(1-.5*nk);inst.core.setMatrixAt(inst.b,M4.compose(V(x,y,z),Qt,V(l,w,w)));inst.core.setColorAt(inst.b,Cc.copy(c).lerp(new THREE.Color(1,1,1),.5-.25*nk).multiplyScalar((V3.post?2.6:2.6-1.2*nk)*fade));inst.halo.setMatrixAt(inst.b,M4.compose(V(x,y,z),Qt,V(l*1.5,1,w*9)));inst.halo.setColorAt(inst.b++,Cc.copy(c).multiplyScalar(1.5*fade*(1-nk)));const gk=(V3.post?.13:.3)*fade*nk;if(nk>.1)for(let e=-3;e<4;e++)dot(x+dx/D*l*e*.13,y,z+dz/D*l*e*.13,w*9,c.r*gk,c.g*gk,c.b*gk);
      dot(x,y,z,a.ra*.95*(1-.45*nk),c.r*.55*fade,c.g*.55*fade,c.b*.55*fade);
      if(!a.P)for(let k=1;k<12;k++){const v=Math.max(0,g-k*.045),v2=v*v*(1.6-.6*v),f=1-k/12;dot(q[0]+dx*v2,y,q[2]+dz*v2,a.ra*(.2+.03*k),.1+c.r*f*.3,.1+c.g*f*.3,.1+c.b*f*.3,.35*f)}}}
function hits(now){const BL=[],vol=X.blast&&V3.q!=='low';for(const h of R.hits){if(h.near)continue;const g=(now-h.t)/1000;if(g<0||h.miss)continue;const s=ship(h.id),hot=h.hull||h.crit||h.dead,out=[-h.dir[0],-h.dir[1]];if(!s)continue;
    if(g<.14){const f=1-g/.14;dot(h.at[0],h.at[1]+.3,h.at[2],h.R*(hot?.95:1.2)*(.6+f*.5),f*(hot?1.6:.9),f*(hot?.75:1.6),f*(hot?.2:2.2))}
    sparks(h,g,hot?40+20*(h.crit?1:0)+20*(h.dead?1:0):h.rock?18:12,out);
    if(hot||h.rock){plates(h,g,h.rock?4:22+6*h.hull+8*h.crit,0,s.side);if(vol&&!h.rock&&!h.dead){if(g<X.blast.LIFE)BL.push({at:[h.at[0]+out[0]*h.R*.12*(1+g),h.at[1]+h.R*(.12+.1*g),h.at[2]+out[1]*h.R*.12*(1+g)],R:h.R*(h.crit?1.2:.92),g,seed:h.seed})}else smoke(h.at[0],h.at[1]+.2,h.at[2],g,h.rock?4:22,h.R*.3,h.seed,1.9,out[0]*h.R*.12,out[1]*h.R*.12,1)}
    if(h.dead){const m=V3.ships[h.id],c=m?m.position:V(h.at[0],0,h.at[2]);[.1,.22,BREAK].forEach((t0,i)=>{const e=g-t0;if(e<0||h.done)return;const k=i===2?1.9:.95,b={R:h.R*k,seed:h.seed+100*i+50,dir:h.dir,at:[c.x+(i<2?(hash(h.seed,i)-.5)*h.R*.8:0)+h.dir[0]*h.R*.2,3.8,c.z+(i<2?(hash(h.seed,i+4)-.5)*h.R*.8:0)+h.dir[1]*h.R*.2]};
        const fl=.24;if(i===2&&e<fl){const f=1-e/fl;dot(b.at[0],b.at[1]+.4,b.at[2],b.R*(3.-f*1.2),2.*f,1.*f,.34*f)}if(i===2&&e<1){const f=Math.pow(1-e,1.6);dot(b.at[0],b.at[1]+.2,b.at[2],h.R*7.5,.34*f,.11*f,.02*f)}if(i===2&&e<1.1){const u=1-Math.exp(-2.6*e),a=(1-e/1.1);for(let j=0;j<60;j++){const w=j/60*6.283+hash(h.seed,j)*.12,q=h.R*2.7*u*(.7+.34*hash(h.seed+1,j));dot(b.at[0]+Math.cos(w)*q,1.5,b.at[2]+Math.sin(w)*q,h.R*(.55+.75*u)*(.8+.4*hash(h.seed+2,j)),.075*a*a,.045*a*a,.03*a*a)}}sparks(b,e,i===2?80:22,[0,0]);if(vol){if(e<X.blast.LIFE&&(i===2||g<BREAK+.12))BL.push({at:b.at,R:h.R*(i===2?2.5:.95),g:e,seed:b.seed})}else smoke(b.at[0],b.at[1],b.at[2],e,i===2?46:6,b.R*(i===2?.72:.5),b.seed,1.45,0,0,1.25);if(i===2)plates(b,e,60,37,s.side)})}}
  for(const b of R.burst){const g=(now-b.t)/1000,h={R:b.R,seed:b.seed,dir:[0,0],at:b.at};if(g<.16){const f=1-g/.16;dot(...b.at,b.R*(1.6-f*.4),2.2*f,1.5*f,.7*f)}sparks(h,g,80,[0,0]);if(vol){if(g<X.blast.LIFE)BL.push({at:b.at,R:b.R*1.7,g,seed:b.seed})}else smoke(...b.at,g,30,b.R*.5,b.seed,1.9,0,0,1)}if(vol)X.blast.draw(BL)}
// ---- the dial turns over: only the one of the ship that flies now, behind its base, so nobody reads a move too early
function dialTex(m){const k=m.s+m.t+m.d+(m.c||'w');V3.dtx=V3.dtx||{};if(V3.dtx[k])return V3.dtx[k];return V3.dtx[k]=canvasTex(160,160,(x,w)=>{x.fillStyle='#0c1322';x.beginPath();x.arc(80,80,78,0,7);x.fill();const c={g:'#35e07c',w:'#e8f2ff',r:'#ff5a5f'}[m.c]||'#e8f2ff';x.strokeStyle=c;x.lineWidth=6;x.beginPath();x.arc(80,80,73,0,7);x.stroke();
    x.fillStyle=c;x.font='800 70px "Exo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(m.s,80,112);x.save();x.translate(80,46);x.lineWidth=11;x.lineCap='round';x.lineJoin='round';const d=m.d||0;x.scale(d<0?-1:1,1);x.beginPath();if(m.t==='K'||m.t==='L'){x.moveTo(-13,24);x.lineTo(-13,-6);x.arc(0,-6,13,PI,0);x.lineTo(13,16);x.moveTo(3,7);x.lineTo(13,18);x.lineTo(23,7)}else if(!m.s){x.rect(-13,-13,26,26)}else if(!d){x.moveTo(0,24);x.lineTo(0,-22);x.moveTo(-13,-9);x.lineTo(0,-23);x.lineTo(13,-9)}else if(m.t==='T'||m.t==='H'){x.moveTo(-14,24);x.lineTo(-14,-6);x.lineTo(20,-6);x.moveTo(8,-19);x.lineTo(21,-6);x.lineTo(8,7)}else{x.moveTo(-14,24);x.lineTo(-14,6);x.lineTo(16,-20);x.moveTo(-2,-22);x.lineTo(17,-21);x.lineTo(16,-2)}x.stroke();x.restore()})}
function dial(now,calm){const D=R.dial;if(!D){if(inst.dl)inst.dl.visible=false;return}const g=(now-D.t)/1000;if(g>1.25||calm){R.dial=null;if(inst.dl)inst.dl.visible=false;return}
  if(!inst.dl){const gr=inst.dl=new THREE.Group(),e=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.14,40),new THREE.MeshStandardMaterial({color:0x2a3140,metalness:.7,roughness:.4}));inst.df=new THREE.Mesh(new THREE.CircleGeometry(.93,40).rotateX(-PI/2),new THREE.MeshBasicMaterial({toneMapped:false}));inst.df.position.y=.08;gr.add(e,inst.df);inst.df.userData.nogrey=e.userData.nogrey=1;V3.scene.add(gr)}
  if(D.tex!==1){D.tex=1;inst.df.material.map=dialTex(D.m);inst.df.material.needsUpdate=true}
  const R1=rad(V3.ships[D.id]),r=clamp(R1*.55,2,4.6),back=Math.max(D.b/2,R1*10)+r*9,u=sm((g-.06)/.34),p=W(clamp(D.p.x-Math.cos(D.p.h)*back,r*10,MATX-r*10),clamp(D.p.y-Math.sin(D.p.h)*back,r*10,MAT-r*10),1.5+Math.sin(PI*u)*r),yw=V3.cam.yaw;inst.dl.visible=!(X.near&&X.near.k>.45);inst.dl.position.copy(p);inst.dl.rotation.set(0,yw,0);inst.dl.rotateX(PI*(1-u)+.12*wobble(g-.4));inst.dl.scale.setScalar(r*sm(g/.1)*(1-sm((g-.95)/.3)))}
})(window.XWF);
