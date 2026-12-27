// ---------- the parts every printed mission of the boxes is built from: roles, zones, placing, tokens, reinforcements, computer play ----------
// MSN[key] = one mission (mission-raids.js, mission-hunts.js); MSN, MX and msStep stand in hooks.js. A mission is written for two roles: role 0 starts at the bottom of its map, role 1 at the top.
// Either role may be the player: mz / mp turn a zone or a pose of the map to the side of the mat where that role really sits. G.ms.D = the side of role 0, G.ms.A = of role 1.
// Steps a mission may fill, all (k)=>k(): plan (start of a round), act (dials set), actEnd, cbt (start of combat), cbtEnd, endStart, endEnd (new ships).
const msInfo=k=>MISSIONS[k]||MSN[k];
const F0=()=>G.ms.D,F1=()=>G.ms.A,F2=()=>G.ms.T,roleOf=side=>side===G.ms.D?0:side===G.ms.T?2:1,sideOf=r=>r===2?G.ms.T:r?G.ms.A:G.ms.D,msTop=()=>G.ms.D===1;
// a table deeper than wide lies turned by a quarter: role 0 then sits at the left end (or the right one). MW, MD = width and depth of the map
const MW=()=>msTurn()?MAT:MATX,MD=()=>msTurn()?MATX:MAT;
const mz=z=>msTurn()?msTop()?[MATX-z[3],z[0],MATX-z[1],z[2]]:[z[1],MAT-z[2],z[3],MAT-z[0]]:msTop()?[MATX-z[2],MAT-z[3],MATX-z[0],MAT-z[1]]:z;
const mp=p=>msTurn()?msTop()?{x:MATX-p.y,y:p.x,h:normA((p.h||0)+Math.PI/2)}:{x:p.y,y:MAT-p.x,h:normA((p.h||0)-Math.PI/2)}:msTop()?{x:MATX-p.x,y:MAT-p.y,h:normA((p.h||0)+Math.PI)}:{x:p.x,y:p.y,h:p.h||0};
// the way back: a pose of the mat, seen from the map. ahead(r) = the heading of role r towards its rival
const um=p=>msTurn()?msTop()?{x:p.y,y:MATX-p.x,h:normA((p.h||0)-Math.PI/2)}:{x:MAT-p.y,y:p.x,h:normA((p.h||0)+Math.PI/2)}:mp(p),ahead=r=>mp({x:0,y:0,h:r?-Math.PI/2:Math.PI/2}).h,toEdge=(r,p)=>r?MD()-um(p).y:um(p).y;
// zones of the map: a band along the edge of a role (from range a to range b), a side edge, a corner
const band=(r,b,a)=>{a=(a||0)*RANGE;b*=RANGE;return mz(r?[0,MD()-b,MW(),MD()-a]:[0,a,MW(),b])},sideBand=(d,b)=>mz(d==='l'?[0,0,b*RANGE,MD()]:[MW()-b*RANGE,0,MW(),MD()]);
const cornerZ=(c,w,h)=>{w*=RANGE;h=(h==null?w/RANGE:h)*RANGE;const x=c[1]==='l'?0:MW()-w,y=c[0]==='b'?0:MD()-h;return mz([x,y,x+w,y+h])};
// how far a shape stays from the four edges, seen from the map: 0 = edge of role 0, 1 = edge of role 1, l, r
const edgeGap=P=>{const a=[Math.min(...P.map(p=>p.y)),MAT-Math.max(...P.map(p=>p.y)),Math.min(...P.map(p=>p.x)),MATX-Math.max(...P.map(p=>p.x))],t=msTop();if(msTurn()){const b=t?[a[3],a[2],a[0],a[1]]:[a[2],a[3],a[1],a[0]];return {0:b[0],1:b[1],l:b[2],r:b[3],min:Math.min(...a),side:Math.min(b[2],b[3]),own:Math.min(b[0],b[1])}}return {0:a[t?1:0],1:a[t?0:1],l:a[t?3:2],r:a[t?2:3],min:Math.min(...a),side:Math.min(a[2],a[3]),own:Math.min(a[0],a[1])}};
const inZone=(P,z)=>P.every(c=>c.x>=z[0]-1e-6&&c.y>=z[1]-1e-6&&c.x<=z[2]+1e-6&&c.y<=z[3]+1e-6),inZones=(P,L)=>L.some(z=>inZone(P,z));
const circle=(p,r)=>{const o=[];for(let i=0;i<16;i++){const a=i/8*Math.PI;o.push(V(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r))}return o};
// ---- tokens that lie on the mat: G.toks = {id,k: picture,x,y,h, r (round) or sq (square), n: number on it, up: face up}
const tokPoly=t=>t.sq?corners(t,t.sq):circle(t,t.r||SAT_R),tokGap=(s,t,p)=>polyGap(corners(p||s,B(s)),tokPoly(t)),tokById=id=>(G.toks||[]).find(t=>t.id===id);
function addTok(t){G.nt=(G.nt||0)+1;const o=Object.assign({id:'k'+G.nt,h:0},t);G.toks.push(o);return o}
const dropTok=t=>{G.toks=G.toks.filter(x=>x!==t)},toksOf=k=>(G.toks||[]).filter(t=>t.k===k);
// what a ship may do instead of attacking (scan, sabotage ...): ids of tokens; msSpot finds the token for the board
const msSpot=id=>(G.sats||[]).find(t=>t.id===id)||tokById(id)||ship(id);
// ---- pieces with numbers: THING(key, name, numbers). kind 'thing' can be shot at but is in nobody's way; kind 'ship' counts as a ship. Damage is counted, no cards are drawn ----
function THING(k,n,o){SHIPS['t_'+k]={n,model:o.model||'shuttle',scale:o.scale||.6,ex:'thing',fac:0,atk:0,agi:o.agi,hull:o.hull,sh:o.sh||0,acts:[],dial:[{s:0,t:'S',d:0,c:'w'}],tok:o.tok||null};PILOTS['t_'+k]={n,ship:'t_'+k,ps:0,pts:0,u:[],tk:1,ex:'thing',hid:1,t:o.t||''}}
function addThing(side,k,p,o){addShip(side,{p:'t_'+k,u:[]});const s=G.ships[G.ships.length-1];Object.assign(s,{x:p.x,y:p.y,h:p.h||0,fix:1,hurt:0,dial:0},o||{});return s}
const things=k=>G.ships.filter(s=>s.alive&&s.pilot==='t_'+k),afoot=()=>G.ships.filter(o=>o.thing&&o.alive);
on('foes',(l,s)=>MX()?l.concat(afoot().filter(o=>o.side!==s.side)):l);
on('locks',(l,s)=>MX()?l.concat(afoot().filter(o=>o.side!==s.side&&within(s,o,3)).map(o=>o.id)):l);
function mxHurt(d,hits,crits,src,k){const M=MX(),n=M&&M.hurt?M.hurt(d,hits,crits,src):hits+crits;const sh=Math.min(d.sh,n);d.sh-=sh;if(sh)fx('shield',{id:d.id,n:sh});if(n>sh){d.hurt+=n-sh;fx('hull',{id:d.id,n:n-sh})}
  if(d.alive&&d.hurt>=d.hull){thingGone(d,src);if(M&&M.after)return M.after(d,src,k||(()=>{}))}if(k)k()}
function thingGone(d,src){d.alive=false;for(const o of G.ships){if(o.tl===d.id){o.tl=o.tl2||null;o.tl2=null}else if(o.tl2===d.id)o.tl2=null}lg(d.side,`${sname(d)} is destroyed!`);fx('boom',{id:d.id});const M=MX();if(M&&M.gone)M.gone(d,src);G.rocks=G.rocks.filter(o=>!((o.sat||o.dies)&&o.th===d.id))}
// a token that is an obstacle, too: a round rock that nobody draws (the token stands on it)
const satRock=(p,th)=>({x:p.x,y:p.y,r:SAT_R,n:12,rot:0,k:Array(12).fill(1),sat:1,th});
// ---- the steps ----
function mSeq(l,f,k){let i=0;const nx=()=>{if(G.winner){refresh();return}if(i>=l.length)return k();f(l[i++],nx)};nx()}
function mxInit(){const M=MX(),i=M.init;if(M.order){G.ord=M.order.map(sideOf);return G.ord[0]}return typeof i==='function'?i():i==='low'?(G.pts[0]===G.pts[1]?F1():G.pts[0]<G.pts[1]?0:1):sideOf(i)}
const mWin=(r,text)=>msWin(sideOf(r),text);
function mDraw(text){G.winner='draw';G.winText='Draw: '+text;G.phase='over';G.step=5;lg(-1,G.winText);return true}
// ships of a role still in the fight: on the mat, waiting beside it, docked, or about to fire a last time
const inPlay=s=>!s.token&&(s.alive||s.docked||s.flags.dyingPS!=null),crew=r=>G.ships.filter(s=>s.side===sideOf(r)&&inPlay(s)),fleet=r=>alive().filter(s=>s.side===sideOf(r)&&!s.token);
const sayWho=r=>`${sideName(sideOf(r))}`;
// ---- squads: o = {start: fixed ships, need: [test of a pilot], ok: which pilots may join, min, max, upOk: which cards}. Our draw inside the printed limits ----
const mEx=()=>Object.assign({},G.ex,{[MX().box]:1},...(MX().with||[]).map(k=>({[k]:1})));// the box of the mission, and the older hulls it brings along (with)
function mSq(f,limit,o){o=o||{};const ex=mEx();let best=null,bv=-1e9;
  for(let t=0;t<60;t++){const start=(o.start||[]).map(e=>({p:e.p,u:(e.u||[]).slice(),fix:1})),pool=factionPilots(f,ex);let okk=true,left=limit;
    for(const q of o.need||[]){const l=pool.filter(k=>q(PILOTS[k],k)&&PILOTS[k].pts<=left&&!start.some(e=>PILOTS[e.p].uniq&&uname(PILOTS[e.p])===uname(PILOTS[k])));if(!l.length){okk=false;break}const k=l[rnd(l.length)];start.push({p:k,u:[]});left-=PILOTS[k].pts}
    if(!okk)continue;const sq=randomSquad(f,limit,ex,rnd,{start,ok:o.ok,max:o.max,upOk:o.upOk}),c=squadCost(sq),n=sq.length;
    if(n<(o.min||1)||n>(o.max||99)||c>limit||o.test&&!o.test(sq))continue;const v=c+rnd(4)-(n>8?6:0);if(v>bv){bv=v;best=sq}if(c>=limit-2)break}
  if(!best)mark('nosquad');return (best||[{p:factionPilots(f,ex).sort((a,b)=>PILOTS[a].pts-PILOTS[b].pts)[0],u:[]}]).map(e=>({p:e.p,u:e.u,tag:e.tag}))}
const SQ=t=>rdy(t),small=P=>SHIPS[P.ship].base!=='L',isT=(...t)=>P=>t.includes(P.ship);
// ---- placing. spec = {kind: ship | rock | tok, zones: drawn on the mat, why(pose, shape): '' or the reason, ai(pose): how good, key, title, text, hs(pose): headings} ----
let KPUT=null;
const inward=(p,side)=>{const c=[[MATX/2-p.x,0],[0,MAT/2-p.y]].sort((a,b)=>Math.abs(b[0]+b[1])-Math.abs(a[0]+a[1]))[0];return p.y<RANGE||p.y>MAT-RANGE?p.y<MAT/2?Math.PI/2:-Math.PI/2:p.x<RANGE?0:p.x>MATX-RANGE?Math.PI:faceIn(side)};
function mPut(side,S,put,none){const kind=S.kind,rock=S.rock,b=kind==='ship'||kind==='huge'?B(S.s):kind==='rock'?rock.r*2:S.tok.sq||(S.tok.r||SAT_R)*2;
  const shape=p=>kind==='huge'?hugePoly(p):kind==='rock'?rockPoly(Object.assign({},rock,{x:p.x,y:p.y,rot:p.h})):kind==='ship'?corners(p,b):tokPoly(Object.assign({},S.tok,p));
  const why=p=>{const P=shape(p);if(P.some(c=>c.x<-1e-6||c.y<-1e-6||c.x>MATX+1e-6||c.y>MAT+1e-6||SEAM&&c.x>SEAM[0]+1e-6&&c.x<SEAM[1]-1e-6))return SEAM?'Off the table':'Off the mat';const at=kind==='huge'&&!S.whole?[P,corners(p,80),corners(sternOf(p),80)]:[P];if(S.zones&&!at.some(Q=>inZones(Q,S.zones)))return 'Drag it back into the lit zone';
    if(kind==='ship'||kind==='huge'){if(alive().some(o=>o!==S.s&&o.id!==S.s.mate&&!o.flags.unplaced&&polyOverlap(P,corners(o,B(o)))))return 'On top of another ship';const on=!S.onRock&&G.rocks.find(o=>polyOverlap(P,rockPoly(o)));if(on)return 'On top of '+aRock(on)}
    return S.why?S.why(p,P)||'':''};
  const cand=[],Z=S.zones||[[0,0,MATX,MAT]],hsOf=p=>S.hs?S.hs(p):kind==='ship'?[inward(p,side)]:[kind==='rock'?rock.rot:0];
  if(S.spots)for(const p of S.spots)cand.push(p);
  else if(kind==='huge')for(const z of Z)for(const a of S.hs?S.hs():[ahead(roleOf(side))]){const w=Math.abs(Math.cos(a))*81+Math.abs(Math.sin(a))*40,h=Math.abs(Math.sin(a))*81+Math.abs(Math.cos(a))*40,q=[Math.max(w,z[0]-(S.whole?0:80)*Math.abs(Math.cos(a))+w),Math.min(MATX-w,z[2]+(S.whole?0:80)*Math.abs(Math.cos(a))-w),Math.max(h,z[1]-(S.whole?0:80)*Math.abs(Math.sin(a))+h),Math.min(MAT-h,z[3]+(S.whole?0:80)*Math.abs(Math.sin(a))-h)];
    for(let i=0;i<=20;i++)for(let j=0;j<=8;j++){const c={x:q[0]+(q[1]-q[0])*i/20,y:q[2]+(q[3]-q[2])*j/8};cand.push(Object.assign(add(c,mul(fwd(a),HGAP/2)),{h:a}))}}
  else for(const z of Z){const w=Math.max(0,z[2]-z[0]-b-4),h=Math.max(0,z[3]-z[1]-b-4),nx=Math.max(1,Math.min(16,Math.ceil(w/52))),ny=Math.max(1,Math.min(16,Math.ceil(h/52)));
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const q={x:z[0]+b/2+2+w*i/nx,y:z[1]+b/2+2+h*j/ny};for(const a of hsOf(q))cand.push({x:q.x,y:q.y,h:a})}}
  if(S.also)cand.push(...S.also);let ok=cand.filter(p=>!why(p));if(ok.length<12&&!S.spots)for(let t=0;t<900&&ok.length<30;t++){const z=Z[rnd(Z.length)],q={x:z[0]+rnd(Math.max(1,z[2]-z[0]|0)),y:z[1]+rnd(Math.max(1,z[3]-z[1]|0))},p=Object.assign(q,{h:hsOf(q)[0]});if(!why(p))ok.push(p)}
  if(!ok.length){lg(side,`There is no room for ${S.what||'it'}.`);return put(null)}
  const val=S.ai||(()=>0),sc=ok.map(p=>({p,v:val(p)+rnd(100)/100*(S.noise==null?8:S.noise)})).sort((a,c)=>c.v-a.v);
  if(!isHuman(side))return put(sc[0].p);
  const spots=[];for(const x of sc){if(spots.length>=9)break;if(!spots.some(o=>Math.hypot(o.p.x-x.p.x,o.p.y-x.p.y)<Math.max(60,b)))spots.push({k:'q'+spots.length,l:'Spot '+(spots.length+1),p:x.p,b})}
  KPUT={why};const free={kind,b,zones:S.zones,kp:1,ms:1,lockH:!!S.lockH,what:S.what||''};if(kind==='ship')free.id=S.s.id;else if(kind==='huge')Object.assign(free,{kind:'ship',long:1,id:S.s.id});else if(kind==='rock')free.rock=rock;else free.tok=S.tok;
  askPlace(side,S.key||'deploy',S.title,S.text,free,spots,none||null,p=>{if(p&&S.lockH)p=Object.assign({},p,{h:hsOf(p)[0]});put(p)})}
// one side sets up ships, lowest pilot skill first. S.for(ship) may change the spec per ship
const aiSpread=(s,n)=>p=>-Math.abs(p.x-(MATX/2+(n%2?1:-1)*Math.ceil(n/2)*130))/6;
const hugePoly=p=>{const f=mul(fwd(p.h),1),l=mul(leftOf(p.h),40),a=add(p,mul(f,40)),b=sub(p,mul(f,HGAP+40));return [add(a,l),sub(a,l),sub(b,l),add(b,l)]};
function mShip(s,S,put,none){s.flags.unplaced=true;mPut(s.side,Object.assign({kind:s.huge?'huge':'ship',s,what:s.name,title:(none?'Reinforcement: ':'Deploy ')+s.name,text:`Place ${s.name} (pilot skill ${psOf(s)}) in the lit zone.`},S),p=>{s.flags.unplaced=false;if(p)Object.assign(s,{x:p.x,y:p.y,h:normA(p.h)});if(s.huge&&p){mateOf(s).flags.unplaced=false;joinUp(s)}put(p)},none)}
function mShips(l,S,k){let n=0;mSeq(l.slice().sort((a,b)=>psOf(a)-psOf(b)),(s,nx)=>{const X=Object.assign({ai:aiSpread(s,n++)},S,S.per?S.per(s,n):{});if(!X.ai)X.ai=()=>0;mShip(s,X,()=>nx())},k)}
const newcomers=side=>G.ships.filter(s=>s.side===side&&!s.token&&!s.docked&&!s.aft);
// n obstacles; by(i) = the role that places number i; test(shape, gaps, obstacle) = '' or a reason; o.deb(i) = a debris cloud
function mRocks(n,by,test,k,o){o=o||{};mSeq([...Array(n).keys()],(i,nx)=>{const r=rockShape(),side=sideOf(by(i));r.rid=G.rocks.length+1;if(o.deb&&o.deb(i))r.deb=1;
    mPut(side,{kind:'rock',rock:r,key:'rock',what:rockName(r),title:`Place ${rockName(r)} ${i+1} of ${n}`,text:o.text||'Anywhere the rules allow: a red outline shows a spot that is not allowed.',why:(p,P)=>test(P,edgeGap(P),r),ai:o.ai,noise:90,zones:o.zones},p=>{if(p){Object.assign(r,{x:p.x,y:p.y,rot:p.h});G.rocks.push(r)}nx()})},k)}
// the obstacle a token lies on (t.on), and its shape; when the obstacle is gone, the token itself
const rockOf=t=>G.rocks.find(o=>o.rid===t.on),seatOf=t=>rockOf(t)?rockPoly(rockOf(t)):tokPoly(t);
const rockGapOK=(P,g)=>G.rocks.every(q=>polyGap(P,rockPoly(q))>g);
const usual=(edge,gap)=>(P,E)=>E.min<=edge*RANGE?'Too close to an edge':!rockGapOK(P,gap*RANGE)?'Too close to another obstacle':'';
const turnBy=(first)=>i=>(first+i)%2;
// ---- questions ----
function mAsk(side,key,title,text,opts,ai,fn){if(isHuman(side))return ask(side,key,title,text,opts,fn);fn(ai())}
function mWhich(side,key,title,text,l,none,ai,fn){if(!l.length)return fn(null);if(isHuman(side))return askShip(side,key,title,text,l.map(s=>s.id),none,fn);fn(ai(l))}
const CORN=[['bl','Bottom left'],['br','Bottom right'],['tl','Top left'],['tr','Top right']];
// a side picks a corner of the mat for the rival's new ships: fn gets the zone. The computer picks the one farthest from its own business
function mCorner(side,r,text,fn){const z=c=>{const x=c[1]==='l'?0:MATX-r*RANGE,y=c[0]==='b'?0:MAT-r*RANGE;return [x,y,x+r*RANGE,y+r*RANGE]},mid=c=>{const q=z(c);return {x:(q[0]+q[2])/2,y:(q[1]+q[3])/2,h:0}};
  const mine=alive().filter(s=>s.side===side),v=c=>mine.reduce((t,s)=>t+len(sub(s,mid(c))),0);
  mAsk(side,'corner',text,'It starts in the corner you pick.',CORN.map(([c,l])=>({k:c,l,p:mid(c),b:40})),()=>CORN.map(x=>x[0]).sort((a,b)=>v(b)-v(a))[0],c=>fn(z(c)))}
const cheapest=t=>Object.keys(PILOTS).filter(k=>PILOTS[k].ship===t&&!PILOTS[k].tk&&!PILOTS[k].uniq&&!PILOTS[k].pod).sort((a,b)=>PILOTS[a].pts-PILOTS[b].pts)[0];
// new ships: list of pilot keys; zoneOf(pilot key, i, fn(zones)) may ask the rival first
function mReinforce(side,l,zoneOf,k,o){mSeq(l,(p,nx)=>{if(!p)return nx();zoneOf(p,l.indexOf(p),zones=>{addShip(side,{p,u:[]});const s=G.ships[G.ships.length-1];if(o&&o.dmg)s.dmg.push({c:drawDamage(),up:false});
    mShip(s,{key:'reinforce',zones,text:`Place ${s.name} in the lit zone, or do without it.`,ai:o&&o.ai},ok=>{if(ok){mark('reinforce');lg(side,`${sname(s)} joins the fight.`)}else G.ships.splice(G.ships.indexOf(s),1);G.phase='end';nx()},'No reinforcement')})},k)}
// a ship that waits beside the mat, and its arrival
const holdBack=s=>{s.alive=false;s.docked='wait';s.x=-400;s.y=-400};
function mArrive(l,S,k){mSeq(l,(s,nx)=>{Object.assign(s,{alive:true,docked:null,dial:null,x:-400,y:-400});mShip(s,Object.assign({},S,S.per?S.per(s):{}),()=>{mark('arrive');lg(s.side,`${sname(s)} arrives.`);hkSeq('deployed',nx,s)})},k)}
// a ship leaves the mat alive
function mLeave(s){s.deadHull=hullDmg(s);s.alive=false;s.fled=true;for(const o of G.ships){if(o.tl===s.id){o.tl=o.tl2;o.tl2=null}else if(o.tl2===s.id)o.tl2=null}}
const EDGE={0:0,1:1,L:'l',R:'r'};const edgeMap=()=>msTurn()?msTop()?{L:1,R:0,0:'l',1:'r'}:{L:0,R:1,0:'r',1:'l'}:msTop()?{0:1,1:0,L:'r',R:'l'}:EDGE,edgeName=(p,b)=>edgeMap()[edgeOut(p,b)];
// whose edge is each side of the mat (bottom, top, left, right): 1 + the side, 0 = nobody's. A mission with other edges than one each says so: edges:[of role 0, of role 1]
const matEdges=()=>{if(MX().rims)return MX().rims();const E=MX().edges||[[0],[1]],m=edgeMap();return ['0','1','L','R'].map(k=>{const r=E.findIndex(l=>l.includes(m[k]));return r<0?0:sideOf(r)+1})};
// ---- actions of a mission: MACT(key, label, text, {when: which mission, list(s): null or [{k,l,p}], ai(s,list): index or null, go(s,choice,k), stress: also while stressed, nofree}) ----
const MACTS=[];function MACT(a,l,d,o){MACTS.push(Object.assign({a,l,d},o));ACTS[a]=(s,i,rec,k)=>{const L=o.list(s);if(!L)return false;const c=L.length?L[i||0]:null;rec();mark(a);o.go(s,c,k);return true}}
on('actList',(l,s)=>{if(!MX()||s.token||(s.flags.redlining))return l;for(const o of MACTS){if(o.when!==G.ms.k||(s.doneR||[]).includes(o.a)||s.stress&&!o.stress&&!exCanActStressed(s))continue;const L=o.list(s);if(!L)continue;const e={a:o.a,l:o.l,d:o.d};if(o.nofree)e.nofree=1;if(L.length)e.opts=L;if(!isHuman(s.side))e.ai=o.ai?o.ai(s,L):true;l.push(e)}return l});
on('actStress',s=>!!MX()&&MACTS.some(o=>o.when===G.ms.k&&o.stress&&o.list(s))?'some':false);on('stressOK',s=>MX()?MACTS.filter(o=>o.when===G.ms.k&&o.stress).map(o=>o.a):[]);
// ---- computer play: how much a pose is worth for the mission ----
const near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
// now and one maneuver later, for runs to a place
function mLook(s,p,m,f,f2){f2=f2||f;const b=B(s);let nx=-1e9;for(const m2 of dialOf(s)){if(exColor(s,m2).c==='r'&&(s.stress||m&&m.c==='r'))continue;const q=finalPose(p,b,m2);if(offBoard(q,b)&&!msFleeOK(s,q))continue;nx=Math.max(nx,f2(q))}return f(p)*.5+(nx>-1e8?nx*.5:-20)}
const soon=t=>{const d=dialOf(t).find(m=>m.s===2&&m.t==='S')||dialOf(t)[0],q=finalPose(t,B(t),d);return offBoard(q,B(t))?t:q};
// can the ship still turn away from the edges after this move? n moves ahead, no red one while stressed
function mWayOut(s,p,m,n){const b=B(s),on=(q,l,n)=>!n||dialOf(s).some(x=>{const c=exColor(s,x).c;if(l&&c==='r')return false;const q2=finalPose(q,b,x);return !offBoard(q2,b)&&on(q2,c==='r'||l&&c!=='g',n-1)});return on(p,m&&m.c==='r'||s.stress&&!(m&&m.c==='g'),n||3)}
const mHunt=(s,p,t,w)=>t&&t.alive?threatTo(s,p,t,t.token||t.thing?t:soon(t))*(w||2)-Math.max(0,near(p,t)-230)/50:0;
const mDodge=(s,p,w)=>-enemiesOf(s).reduce((a,e)=>a+threatTo(e,soon(e),s,p),0)*(w||.6);
const mRun=(s,p,m,r,w)=>mLook(s,p,m,q=>msFleeOK(s,q)?16:-Math.max(0,(sideOf(r)===0?q.y:MAT-q.y))/(w||18));
// words of a mission token on a ship card, and the small marks over the ships on the mat: M.marks(ship) = text
TOKW.push(s=>{const M=MX();return M&&M.marks&&G.round>0?M.marks(s)||'':''});
const pl=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
