// ---------- setting up by hand, missions and team play on screen (interface only; the rules are in engine.js and missions.js) ----------
// Placing: the piece lies on the mat, drag it or tap where it should stand, turn it with the round handle or the two turn buttons, then Place.
// Nothing is locked to a grid: any legal spot, any facing. A red outline means the spot is not allowed, and the line below says why.
const DEG=Math.PI/180;
function placing(){return !!(G&&G.phase==='ask'&&G.q&&G.q.free&&humanTurn())}
function placePoly(F,p){return F.kind==='tok'?tokPoly(Object.assign({},F.tok,p)):F.kind==='rock'?rockPoly(Object.assign({},F.rock,{x:p.x,y:p.y,rot:p.h})):F.kind==='sat'?satPoly(p):F.long?hugePoly(p):corners(p,F.b)}
function placeNow(){const q=G.q,k=q.kid+'|'+G.seed;if(!UI.pl||UI.pl.k!==k){const r=recOpt(q).o||q.opts[0],p=(r&&r.p)||{x:MATX/2,y:MAT/2,h:0};UI.pl={k,x:p.x,y:p.y,h:p.h}}return UI.pl}
function placeWhat(q){return q.free.kind==='tok'||q.free.kp&&q.free.what?(q.free.kind==='ship'?shortName(ship(q.free.id)):'the '+q.free.what):q.free.kind==='rock'?'the '+rockName(q.free.rock):q.free.kind==='sat'?'the satellite':shortName(ship(q.free.id))}
// kit = the board layer's own helpers (board.js)
function placeUI(kit){const q=G.q,F=q.free,P=placeNow();const line=(pts,c)=>kit.pathW(pts.concat([pts[0]]),c);
  for(const z of F.zones||[])line([{x:z[0],y:z[1]},{x:z[2],y:z[1]},{x:z[2],y:z[3]},{x:z[0],y:z[3]}],'bfzone');
  if(F.kind==='rock'&&!F.ms){const a=2*RANGE,b=MAT-a,c=MATX-a;line([{x:a,y:a},{x:c,y:a},{x:c,y:b},{x:a,y:b}],'bfzone')}
  if(F.kind==='sat'){const z=edgeRect(G.ms.D,F.r);line([{x:RANGE,y:z[1]},{x:MAT-RANGE,y:z[1]},{x:MAT-RANGE,y:z[3]},{x:RANGE,y:z[3]}],'bfzone')}
  const out=kit.pathW([],'bfpl'),nose=F.kind==='ship'?kit.pathW([],'bfpl'):null;const turns=F.kind!=='sat'&&!F.lockH&&!(F.tok&&F.tok.r);
  const grip=kit.item('','bfgrip',{x:P.x,y:P.y,label:'Drag '+placeWhat(q),tag:'div'}),turn=turns?kit.item('⟳','bfturn',{x:P.x,y:P.y,label:'Turn '+placeWhat(q),tag:'div'}):null;
  const none=q.opts.find(o=>o.k==='-');
  kit.setBtns(`${turns?'<button class="btn" type="button" data-pl="l" aria-label="Turn left">↺</button><button class="btn" type="button" data-pl="r" aria-label="Turn right">↻</button>':''}<button class="btn primary big" type="button" data-pl="ok">Place ✓</button>${none?`<button class="btn" type="button" data-pl="no">${esc(none.l)}</button>`:'<button class="btn" type="button" data-a="autoplace">Auto-place all</button>'}`);
  const draw=()=>{const why=placeWhy(q,P.x,P.y,P.h),f=fwd(P.h),l=leftOf(P.h),poly=placePoly(F,P);UI.pl.why=why;
    out.pts=poly.concat([poly[0]]);const cls='bfpl'+(why?' no':'');out.el.setAttribute('class',cls);
    if(nose){const N=add(P,mul(f,F.b/2));nose.pts=[add(N,mul(l,F.b*.32)),add(N,mul(f,F.b*.42)),sub(N,mul(l,F.b*.32))];nose.el.setAttribute('class',cls)}
    grip.x=P.x;grip.y=P.y;const T=add(P,mul(f,F.kind==='ship'?F.b/2+46:F.b/2+30));if(turn){turn.x=Math.max(16,Math.min(MATX-16,T.x));turn.y=Math.max(16,Math.min(MAT-16,T.y))}
    const ok=document.querySelector('[data-pl=ok]');if(ok)ok.disabled=!!why;kit.setHint(why?`<b class="bad">${esc(why)}</b>`:F.kp?`<small class="bfabout" data-keep>${esc(q.text)}</small>${esc(teamTag(q.side)+q.title)}`:`${esc(teamTag(q.side))}Drag ${esc(placeWhat(q))}, turn it, then Place`);
    placeShow(F,P)};
  UI.plDraw=draw;
  const drag=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId)}catch(x){}el._d=1});el.addEventListener('pointermove',e=>{if(!el._d)return;const g=kit.ground(e.clientX,e.clientY);if(g){fn(g);draw()}});for(const t of ['pointerup','pointercancel'])el.addEventListener(t,()=>{el._d=0})};
  drag(grip.el,g=>{P.x=Math.max(0,Math.min(MATX,g.x));P.y=Math.max(0,Math.min(MAT,g.y))});if(turn)drag(turn.el,g=>{if(len(sub(g,P))>8)P.h=Math.atan2(g.y-P.y,g.x-P.x)});
  draw()}
// the real model stands where the piece will stand; ships still waiting to be placed stay off the mat
function placeShow(F,P){if(typeof V3==='undefined'||!V3.on)return;
  if(F.kind==='ship'){for(const [id,p] of [[F.id,P]].concat(F.long?[[ship(F.id).mate,sternOf(P)]]:[])){const m=V3.ships[id];if(m){m.visible=true;m.position.copy(W(p.x,p.y));m.rotation.y=P.h}}const l=V3.labels[F.id];if(l)l.style.display='none';return}
  if(!V3.plM||V3.plK!==UI.pl.k){if(V3.plM)V3.root.remove(V3.plM);V3.plK=UI.pl.k;V3.plM=F.kind==='rock'?(F.rock.wreck?wreckMesh:rockMesh)(Object.assign({},F.rock,{x:P.x,y:P.y}),G.rocks.length):F.tok?tokMesh(F.tok):satMesh();V3.plR=F.kind==='rock'?F.rock.rot:0;V3.root.add(V3.plM)}
  V3.plM.position.copy(W(P.x,P.y,V3.plM.position.y));V3.plM.rotation.y=P.h-V3.plR}
function placeTap(g){if(!placing()||!UI.pl||!UI.plDraw)return false;UI.pl.x=Math.max(0,Math.min(MATX,g.x));UI.pl.y=Math.max(0,Math.min(MAT,g.y));sfx('click');UI.plDraw();return true}
function placeGo(){const P=UI.pl;if(!placing()||!P||placeWhy(G.q,P.x,P.y,P.h))return;sfx('token');uiAct({act:'place',x:P.x,y:P.y,h:P.h})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pl]');if(!b||!placing())return;e.stopPropagation();const a=b.dataset.pl;
  if(a==='ok')placeGo();else if(a==='no')uiAct({act:'ask',k:'-'});else if(UI.pl){UI.pl.h=normA(UI.pl.h+(a==='l'?15:-15)*DEG);sfx('click');UI.plDraw&&UI.plDraw()}},true);
document.addEventListener('keydown',e=>{if(!placing()||!UI.pl||!UI.plDraw||/INPUT|SELECT|TEXTAREA/.test((e.target||{}).tagName||''))return;const P=UI.pl,st=e.shiftKey?20:5;
  const k={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,st],ArrowDown:[0,-st]}[e.key];if(k){P.x=Math.max(0,Math.min(MATX,P.x+k[0]));P.y=Math.max(0,Math.min(MAT,P.y+k[1]))}else if(e.key==='q'||e.key==='e')P.h=normA(P.h+(e.key==='q'?5:-5)*DEG);else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();placeGo();return}else return;
  e.preventDefault();e.stopPropagation();UI.plDraw()},true);
// ---- a barrel roll stops anywhere along the side: one ghost left, one right, and a slider for how far forward or back ----
function rollUI(kit,s,opts,pick){const b=B(s),mx=Math.max(...rollOffsets(b));if(UI.rollK!==s.id+'|'+G.round){UI.rollK=s.id+'|'+G.round;UI.rollOff=0}
  const kind=o=>o.far?'f':o.bk||0,kinds=[...new Set(opts.map(kind))];/* a long roll or a banked one has its own spot */const at=d=>opts.filter(o=>o.dir===d[0]&&kind(o)===d[1]).sort((x,y)=>Math.abs(x.sh-UI.rollOff)-Math.abs(y.sh-UI.rollOff))[0];const parts=[-1,1].flatMap(d=>kinds.map(v=>[d,v])).map(d=>({d,line:kit.pathW([],'bfp ghost'),it:at(d)?kit.item((d[0]<0?'⇠':'⇢')+(d[1]===1?'↗':d[1]===-1?'↘':'')+'<small class="wd">Roll</small>','bfm w wdd',{x:0,y:0,label:(d[0]<0?'Roll left':'Roll right')+(d[1]==='f'?', far':d[1]?', banking':'')}):null})).filter(p=>p.it);
  const draw=()=>{for(const p of parts){const o=at(p.d),c=corners(o.p,b);p.line.pts=c.concat([c[0]]);p.it.x=o.p.x;p.it.y=o.p.y}const l=document.querySelector('.rollrow b');if(l)l.textContent=UI.rollOff?`${Math.abs(UI.rollOff)} mm ${UI.rollOff>0?'forward':'back'}`:'level'};
  for(const p of parts)p.it.el.addEventListener('click',e=>{e.stopPropagation();pick(at(p.d))});
  kit.setHint('Slide it, then tap a side');draw();
  return {html:`<label class="rollrow">Slide <input type="range" min="${-mx}" max="${mx}" step="1" value="${UI.rollOff}" aria-label="How far forward or back"><b></b></label>`,on(){const r=document.querySelector('.rollrow input');if(r)r.addEventListener('input',()=>{UI.rollOff=+r.value;draw()});draw()}}}
// ---- satellites: a dish on a little station, always standing on its printed token ----
function satMesh(){const g=new THREE.Group(),r=S3(SAT_R),M=(c,m)=>new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:m==null?.5:m});
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.25,32),M(0xf2fbff,.05));disc.position.y=.13;g.add(disc);const ring=new THREE.Mesh(new THREE.TorusGeometry(r*.94,.12,8,40),new THREE.MeshBasicMaterial({color:0x0090c8}));ring.rotation.x=-Math.PI/2;ring.position.y=.28;g.add(ring);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.3,12),M(0xd9dde6));body.position.y=1.5;g.add(body);
  for(const x of [-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(1.35,.08,.9),M(0x2b57c8,.2));p.position.set(x*1.3,1.5,0);g.add(p)}
  const dish=new THREE.Mesh(new THREE.SphereGeometry(.85,20,10,0,Math.PI*2,0,Math.PI/2.4),M(0xf4f6fb));dish.material.side=THREE.DoubleSide;dish.rotation.x=Math.PI;dish.position.y=3.0;g.add(dish);const tip=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xffb400}));tip.position.y=3.1;g.add(tip);
  g.children.slice(2).forEach(o=>{o.position.multiplyScalar(1.5);o.scale.multiplyScalar(1.5)});g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return g}
{const _s=sync3D;sync3D=function(){const r=_s.apply(this,arguments);if(!V3.on||!G)return r;V3.sats=V3.sats||{};const want={};for(const t of satsLeft())want[G.seed+t.id]=t;
  for(const k in V3.sats)if(!want[k]){V3.root.remove(V3.sats[k]);delete V3.sats[k]}for(const k in want)if(!V3.sats[k]){const m=V3.sats[k]=satMesh();m.position.copy(W(want[k].x,want[k].y));V3.root.add(m)}
  for(const s of G.ships)if(s.flags.unplaced&&V3.ships[s.id]&&!(placing()&&G.q.free.id===s.id)){V3.ships[s.id].visible=false;const l=V3.labels[s.id];if(l)l.style.display='none'}
  for(const id in V3.labels)if(!ship(id))V3.labels[id].style.display='none';// name plates of a bigger earlier battle
  if(V3.plM&&!(placing()&&G.q.free.kind!=='ship'&&UI.pl&&UI.pl.k===V3.plK)){V3.root.remove(V3.plM);V3.plM=null;V3.plK=null}
  if(placing()&&UI.pl&&UI.pl.k===G.q.kid+'|'+G.seed)placeShow(G.q.free,UI.pl);return r}}
// ---- missions: the aim and how far it is, always on top of the mat ----
function msStatus(){if(!G||!G.ms)return '';if(MX()){const k=typeof soloSide==='function'?soloSide():0;return esc(MX().line(roleOf(k>=0?k:planSide()>=0?planSide():0)))}const {k,D,A}=G.ms;
  if(k==='escort'){const e=envoy(),hp=e.alive?e.hull-hullDmg(e):0,far=Math.max(0,Math.ceil((D===0?MAT-e.y-20:e.y-20)/120));return `Shuttle ${tok('hull')}${hp}${e.shMax?` ${tok('shield')}${e.sh}`:''} · ${far} move${far===1?'':'s'} to safety`}
  if(k==='drive'){const s=ship(G.ms.dis);return !s?'':G.round<5?`Drive out: escape from round 5, now ${Math.max(1,G.round)}`:'Drive repaired: leave over an edge!'}
  const L=satsLeft().length,c=alive().filter(s=>carried(s));return L?`${L} satellite${L===1?'':'s'} left · ${c.reduce((n,s)=>n+carried(s),0)} scanned`:`Data aboard ${c.map(s=>esc(shortName(s))).join(', ')||'nobody'}: ${G.fac[0]===0?'home is the top edge':'home is the bottom edge'}`}
function msBar(ov,k){let e=document.getElementById('bfms');if(!e){if(!ov)return;e=document.createElement('div');e.id='bfms';e.setAttribute('role','status');ov.appendChild(e)}const h=G&&G.ms&&G.round>0&&k&&k!=='over'?msStatus():'';e.hidden=!h;if(e._h!==h){e._h=h;e.innerHTML=h&&`<span data-keep>${h}</span>`}}
const msAim=side=>msInfo(G.ms.k).win[MX()?roleOf(side):G.fac[side]===0?0:1];
function startMission(k,o){o=o||{};try{boot3D()}catch(e){}if(typeof NET!=='undefined'&&NET.on)netLeave(true);const L=Object.assign({side:0,big:false},UI.ms,o);
  Object.assign(UI,{msn:false,info:false,stats:false,rules:false,draft:{},pass:null,sel:null,sugCache:null,autoSetup:false,advOpen:false,camp:null,mode:'solo',pl:null});
  const X=MSN[k],F=X?X.facs:[0,1],F1=o.facs||F,fac=F1.length>2?[F1[L.role||0]].concat(X.order.filter(r=>r!==(L.role||0)).map(r=>F1[r])):L.side===0?F1.slice():[o.fac1!=null?o.fac1:F1[1],F1[0]];newGame({mission:k,big:L.big&&(!X||!!X.big),fac,players:fac.map((f,i)=>i?{human:false,lvl:UI.lvl}:{human:true}),ex:o.ex||Object.assign({},UI.ex),cp:o.cp,squads:o.squads||(L.big&&!X?fac.map(f=>randomSquad(f,100,UI.ex)):undefined),seed:freshSeed()});resetGuide();camView('tilt');render()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ms]');if(!b)return;const a=b.dataset.ms,L=UI.ms=UI.ms||{side:0,big:false};sfx('click');
  if(a==='open')UI.msn=true;else if(a==='x')UI.msn=false;else if(a==='side0'||a==='side1')L.side=+a[4];else if(a==='big'||a==='small')L.big=a==='big';else if(MISSIONS[a]||MSN[a]&&msReady(a)){const o={};if(b.dataset.role)o.role=+b.dataset.role;if(b.dataset.fac1)o.fac1=+b.dataset.fac1;startMission(a,o);return}render()});
// ---- what you fly in Play: one tap on the title. The ready squadrons, every ship class, or your own ----
function fleetCount(all){const X=all?UI.ex:{},P=Object.keys(PILOTS).filter(k=>!PILOTS[k].tk&&(!PILOTS[k].ex||X[PILOTS[k].ex]));return {ships:new Set(P.map(k=>PILOTS[k].ship)).size,pilots:P.length,ups:Object.keys(UPGRADES).filter(u=>!UPGRADES[u].ex||X[UPGRADES[u].ex]).length}}
const FLEETS=[['ready','Ready squadrons','100 points a side'],['all','Random ships'],['custom','Build my squadron','100 points']];
function fleetNow(){return UI.size==='ready'||UI.size==='custom'?UI.size:UI.size==='std'?'all':''}
function fleetHTML(){const now=fleetNow();return `<div class="row fleet" role="group" aria-label="What you fly">${FLEETS.map(([k,n,d])=>{const c=fleetCount(k==='all');return `<button class="btn ${now===k?'on':''}" data-fleet="${k}" aria-pressed="${now===k}">${n}<small>${typeof d==='function'?d():d||`${c.ships} classes, ${c.pilots} pilots`}</small></button>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-fleet]');if(!b)return;const k=b.dataset.fleet;sfx('click');UI.size=k==='all'?'std':k;if(k==='custom'){UI.squads=UI.squads||[[],[]];UI.build=0}saveSetup();render()});
// ---- which boxes are on: the title says it, one tap opens the switches; and who flies for whom ----
const exOnN=()=>EXPS.filter(e=>e.k!=='wreck'&&UI.ex[e.k]).length;/* the wreck is a piece of the box x5 */
const exShort=()=>{const n=exOnN();return n?`With ${n} expansion${n>1?'s':''}`:'Base box only'};
const exLine=()=>exOnN()?`${exShort()}: ${EXPS.filter(e=>e.k!=='wreck'&&UI.ex[e.k]).map(e=>e.n.replace(/:.*/,'')).join(', ')}.`:'Base box only: three ship classes.';
function sidesHTML(){const sel=k=>`<label>${k?'Rival':'You'} <select data-fac="${k}" title="${esc(FACTION_BIO[UI.fac[k]]||'')}">${sidesOn().map(i=>`<option value="${i}" ${UI.fac[k]===i?'selected':''}>${esc(FACTIONS[i].n)}</option>`).join('')}</select></label>`;
  return `<div class="row sides">${sel(0)}${sel(1)}<button class="btn" type="button" data-a="boxes">Boxes and cards<small>Choose, or look</small></button></div>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-exall],[data-exopen]');if(!t)return;sfx('click');
  if(t.dataset.exall){const c=UI.ex.clockMin;UI.ex=t.dataset.exall==='1'?allEx():{};if(c)UI.ex.clockMin=c;saveSetup()}else UI.optsOpen=true;render();const h=$('exphead');if(h)h.scrollIntoView({block:'start'})});
// the first time a ship class of a box takes part: one line under "tap your ship", once on this device, one per round
const NEWSHIP={midge:'cheap and light, with missiles',trident:'fast, strong, fires cannons',heron:'fast and long-ranged',shade:'can cloak: hard to hit, but cannot shoot',drifter:'large and nimble for its size',anvilhead:'huge hull, no agility, heavy guns',adder:'can flip round with a loop',gnat:'tiny, best up close',reaver:'large, bends hard to one side',barge:'large, can slam ahead',jackal:'hits harder from behind',mule:'a turret and many bombs',bulwark:'slams ahead and drops bombs',lancer2:'boosts and carries tech cards',talon2:'light, carries tech cards',homestead:'huge and slow, can carry a small shuttle',skiff:'a shuttle that can ride a big ship',scow:'large scout with a turret',lurker:'a hunter that hits hard',seed:'tiny and very quick',steadfast:'sturdy, also shoots to the rear',talonops:'light, also shoots to the rear',duelist:'very agile, no shields',prowler:'large, its firing arc can turn'};
function newShip(){if(!G||G.phase!=='plan'||/[?&]scn=/.test(location.search)||!(EXPS.some(e=>/^x/.test(e.k)&&G.ex[e.k])))return '';const at=G.seed+':'+G.round;
  if(!UI.newSh||UI.newSh.at!==at){let seen=[];try{seen=JSON.parse(localStorage.getItem('na_ships')||'[]')}catch(e){}const me=planSide(),s=alive().slice().sort((a,b)=>(b.side===me)-(a.side===me)).find(s=>(NEWSHIP[s.type]||SHIPS[s.type].nw)&&!seen.includes(s.type));if(s){seen.push(s.type);try{localStorage.setItem('na_ships',JSON.stringify(seen))}catch(e){}}UI.newSh={at,t:s&&s.type}}
  const t=UI.newSh.t;const o=t&&alive().find(s=>s.type===t);return o?`<small class="bfnew">New: ${o.side===planSide()?'your':'their'} ${esc(shortName(o))} flies a ${esc(SHIPS[t].n)}, ${NEWSHIP[t]||SHIPS[t].nw}. <button type="button" data-gxr-open="${SHIPS[t].ex}">Rule</button></small>`:''}
// the ready squadrons can come from any expansion that is on (READYX, filled by the box files)
function readyRow(){const l=EXPS.filter(e=>UI.ex[e.k]&&READYX[e.k]&&READYX[e.k].slice(0,2).concat(UI.ex.x10?[READYX[e.k][2]]:[]).every(q=>sqIn(q,UI.ex)));if(UI.size!=='ready'||!l.length)return '';const now=UI.ex[UI.ex.ready]&&UI.ex.ready||'';return `<h3>Ready squadrons from</h3><div class="row">${[{k:'',n:'A new mix'}].concat(l).map(e=>`<button class="btn ${now===e.k?'on':''}" data-ready="${e.k}" aria-pressed="${now===e.k}">${esc(e.n)}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ready]');if(!b)return;sfx('click');if(b.dataset.ready)UI.ex.ready=b.dataset.ready;else delete UI.ex.ready;saveSetup();render()});
// ---- team play on one screen: whose ships are these? ----
const sharedScreen=()=>!!G&&!(typeof NET!=='undefined'&&NET.on)&&(bothHuman()||SIDES().some(k=>isHuman(k)&&seatsOf(k)>1));
const passKey=()=>planSide()+':'+(planSide()>=0?planSeat(planSide()):0);
const needPass=()=>!!G&&G.phase==='plan'&&UI.pass!=null&&planSide()>=0&&UI.pass!==passKey()&&sharedScreen();
function playerName(side,own){let n=own||0;for(let k=0;k<side;k++)if(isHuman(k))n+=seatsOf(k);return 'Player '+(n+1)}
// the ship of this side that the open decision is about (null: nobody's in particular)
function actShip(side){if(G.phase==='plan')return null;const A=G.atk,q=G.phase==='ask'&&G.q,s=q&&q.free&&q.free.id?ship(q.free.id):A&&['ask','dmod','damod'].includes(G.phase)?[ship(A.d),ship(A.a)].find(x=>x&&x.side===side):G.cur&&ship(G.cur);return s&&s.side===side?s:null}
// online partners: a decision belongs to the partner who flies that ship; one about no ship in particular to the first of the two
function actOwn(side){const s=actShip(side);return s?s.own||0:0}
function teamTag(side,s){if(!G||seatsOf(side)<2)return '';s=s||actShip(side);if(!s||s.side!==side)return '';return (typeof netMate==='function'&&netMate(side,s.own)||playerName(side,s.own))+': '}
