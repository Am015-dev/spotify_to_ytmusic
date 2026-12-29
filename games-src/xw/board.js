// ---------- board-first layer (interface only, no rules): portrait phones play on the board itself ----------
// html.bf is set on portrait phones with the 3D board. The board fills the screen; every choice is a tap on the board:
// tap your ship -> its maneuvers appear as ghost paths -> tap one; all revealed ships then fly at the same time;
// actions are icons next to the ship; targets glow; shots draw as lines with big dice. The dock only opens for the
// rare question the board can't show (a sheet over the bottom of the board).
var BF={on:false,sel:null,sub:null,wave:null,flyUntil:0,key:'',fkey:'',items:[],aid:null,seenBrief:null,toastT:0,holdT:0,fing:null,taps:0};
(function(){
const R=document.documentElement;
const v3=()=>typeof V3!=='undefined'&&V3.on&&!!V3.camera;
const net=()=>typeof NET!=='undefined'&&NET.on;
const ARROW={T:['↰','↱'],B:['↖','↗'],S:['↑','↑'],K:[KICO,KICO],L:[LICO(-1),LICO(1)],H:[HICO(-1),HICO(1)],V:['↙','↘']};
const ACT_ICO={RV:tok('shield'),RI:tok('evade'),JS:'⌁',F:tok('focus'),E:tok('evade'),TL:tok('lock'),BR:'⇆',BO:'⇑',SA:'⇈',RA:'⟳',CO:'✪',RF:'◗',RE:'↻',JM:'⌁',TG:'⇲',CC:'▣',QT:'✹',CK:tok('evade'),EH:'⇆',DD:'⤺',PR:tok('evade'),JK:tok('evade'),MK:tok('focus'),SL:tok('lock'),SB:'⚡',skip:'✕'};
const ACT_W={RV:'Recover',RI:'Reinforce',JS:'Jam',KO:'Omen',F:'Focus',E:'Evade',TL:'Lock',BR:'Roll',BO:'Boost',SA:'Slam',RA:'Turn arc',CO:'Command',RF:'Brace',RE:'Reload',JM:'Jam',TG:'Tug',CC:'Cargo',QT:'Quake',PN:'Net',PC:'Mines',EH:'Roll',PR:'Protect',skip:'Skip'};
const ACT_G={CO:'a friend acts now',RI:'one end dodges better',RV:'energy becomes shields',JS:'stress for a rival',JM:'a rival loses a token',RE:'load again, no attack',RA:'turn your side gun',RF:'one side dodges better',M_assist:'another transport acts',E:'dodge one hit',TL:'reroll misses on one rival',BR:'slide sideways',BO:'one step ahead',SA:'fly again, no attack',PR:'a dodge for the shuttle',skip:'do nothing'};   // what it gives, in a few words
const off=/[?&]bf=0/.test(location.search||'');// ?bf=0: the older dock interface
function want(){return !off&&!!(window.PHN&&PHN.on&&(!PHN.land||(typeof tutOn==='function'&&tutOn()))&&v3())}   // the lesson keeps the board-first layer in landscape too: every step points at the board
function playing(){return !!G&&!UI.info&&UI.build==null&&!UI.stats&&!needPass()}
const mineS=s=>!!s&&isHuman(s.side)&&(!net()||s.side===NET.mySide);
const me=()=>{const k=soloSide();return k>=0?k:(planSide()>=0?planSide():0)};
// ---- DOM ----
let ov,svg,lay,bar,hint,btns,dice,top,ban,fing,again;
function build(){if(ov)return;const st=$('stage');if(!st)return;ov=document.createElement('div');ov.id='bf';
  ov.innerHTML='<svg id="bfsvg" aria-hidden="true"></svg><div id="bfl"></div><div id="bftop" aria-live="polite"></div><div id="bfdice" hidden></div><button id="bfagain" type="button" data-bf="again" hidden>↻ Show again</button><div id="bfban" hidden></div><div id="bffing" hidden aria-hidden="true">👆</div><div id="bfbar"><p id="bfhint" aria-live="polite"></p><div id="bfbtns"></div></div>';
  st.appendChild(ov);svg=$('bfsvg');lay=$('bfl');bar=$('bfbar');hint=$('bfhint');btns=$('bfbtns');dice=$('bfdice');top=$('bftop');ban=$('bfban');fing=$('bffing');again=$('bfagain');
  ov.addEventListener('click',onClick);ov.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('[data-bf],[data-bfm],[data-bfship],[data-bfa],[data-bfarg],[data-bfw],[data-bfq]');BF.pd=t?{t,x:e.clientX,y:e.clientY,at:performance.now()}:null},true);ov.addEventListener('pointerup',e=>{const d=BF.pd;BF.pd=null;if(d&&!document.body.contains(d.t)&&d.t.dataset&&d.t.dataset.bfq!=null&&performance.now()-d.at<=700){const n=ov.querySelector('[data-bfq="'+d.t.dataset.bfq+'"]');if(n&&n.classList.contains('pick')){e.preventDefault();n.click()}return}if(!d||!document.body.contains(d.t)||performance.now()-d.at>700||Math.hypot(e.clientX-d.x,e.clientY-d.y)>14)return;const u=document.elementFromPoint(e.clientX,e.clientY);if(u&&d.t.contains(u))return;BF.pdHit=d.t;BF.pdSup=performance.now();setTimeout(()=>{if(BF.pdHit===d.t){BF.pdHit=null;d.t.click()}},0)},true);requestAnimationFrame(loop)}
// ---- projection ----
function px(x,y,h){const v=W(x,y,h||0).project(V3.camera);const c=V3.r.domElement;return [(v.x+1)/2*c.clientWidth,(1-v.y)/2*c.clientHeight,v.z]}
function shipR(s){V3.camera.updateMatrixWorld();const a=px(s.x,s.y),f=fwd(s.h),b=px(s.x+f.x*B(s)/2,s.y+f.y*B(s)/2);return Math.max(14,Math.hypot(a[0]-b[0],a[1]-b[1]))}
// the shown position of a ship (the mesh, so it follows the flight animation)
function shownXY(s){const m=V3.ships[s.id];if(!m)return {x:s.x,y:s.y};return {x:m.position.x*10,y:MAT-m.position.z*10}}
// ---- camera: frame the points that matter, inside the part of the board that is not under the bars ----
function rayGround(sx,sy){const c=V3.r.domElement;const v=new THREE.Vector2(sx/c.clientWidth*2-1,-(sy/c.clientHeight)*2+1);const rc=new THREE.Raycaster();rc.setFromCamera(v,V3.camera);const p=new THREE.Vector3();return rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)?p:null}
// the part of the screen the mat gets: the same through a whole battle, whatever the tray, the dial or the caption need right now
const rows=s=>{const v=dialOf(s).map(m=>m.t==='V'?-m.s:m.s)/* backwards lies under the others */;return Math.max(...v)-Math.min(...v)+1};
function reserve(){if(WIDE())return 150;const my=alive().filter(mineS);const n=Math.max(1,...my.map(rows));return Math.max(G&&G.ships.length>4?400:340/* 5 ships and more: two rows of ship cards */,n>5?364:104+47*n)/* 340: two-line buttons and the dice box, one under the other */}   // six speeds: a tighter dial
// phone: the tray under the board. Its line and buttons stand at its top edge, right under the board, always in the same place; cards and dice lie below them
const tray=()=>Math.min(reserve(),ov.clientHeight*.585);   // .585: the dial with five speeds fits under the board (it covered the stern of 22 classes, 28 Dec)
const barH=()=>{const e=[...btns.children].pop()||hint;return bar.hidden?0:Math.max(0,e.getBoundingClientRect().bottom-bar.getBoundingClientRect().top)};
const les=()=>typeof GXST!=='undefined'&&!!GXST.active();
const dockTop=()=>R.classList.contains('gxst-dock-top')?parseFloat(R.style.getPropertyValue('--gxst-dock-h'))||0:0;   // the lesson card above the board
function fit(pts,minW){if(!v3()||!pts.length)return;const C=V3.cam,cam=V3.camera,from=Object.assign({},C);const c=V3.r.domElement,Wd=c.clientWidth,Ht=c.clientHeight;
  if(cam.view||cam.fov!==26){cam.clearViewOffset();cam.fov=26;cam.updateProjectionMatrix()}/* the near camera may still be on its way back: the table is measured with its own lens */
  const dh=dockTop();
  const tp=Math.max((WIDE()?64:50)+(G&&G.ms&&!WIDE()?Math.max(22,(e=>e&&!e.hidden?e.offsetTop+e.offsetHeight-60:0)($('bfms'))):0),dh+6),bt=tray()+(WIDE()?0:12)/* a ship's ring is wider than its hull */,sd=WIDE()?6+Wd*.165:8;
  let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const p of pts){a=Math.min(a,p.x);b=Math.max(b,p.x);d=Math.min(d,p.y);e=Math.max(e,p.y)}
  const grow=(l,h,M)=>{const w=Math.min(M,Math.max(minW,h-l)),m=Math.max(w/2,Math.min(M-w/2,(l+h)/2));return [m-w/2,m+w/2]};[a,b]=grow(a,b,MATX);[d,e]=grow(d,e,MAT);
  const box=[{x:a,y:d},{x:b,y:d},{x:a,y:e},{x:b,y:e}];C.tx=S3((a+b)/2);C.tz=S3(MAT-(d+e)/2);
  for(let i=0;i<24;i++){placeCam();cam.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of box){const q=px(p.x,p.y);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    for(const p of pts)if(p.hull){const q=px(p.x,p.y),r=Math.max(p.hull,shipR(p.s)*(V3.ships[p.s.id]?V3.ships[p.s.id].userData.half*20/B(p.s)+.1:1.3));x0=Math.min(x0,q[0]-r);x1=Math.max(x1,q[0]+r);y0=Math.min(y0,q[1]-r);y1=Math.max(y1,q[1]+r)}   // the drawn hull is larger than its base: whole hulls, not only bases
    const k=Math.max((x1-x0)/(Wd-2*sd),(y1-y0)/(Ht-tp-bt));C.dist=Math.max(34,Math.min(900,C.dist*Math.pow(k,.85)));
    placeCam();cam.updateMatrixWorld();const g0=rayGround((x0+x1)/2,(y0+y1)/2),g1=rayGround(Wd/2,tp+(Ht-tp-bt)/2);if(g0&&g1){C.tx+=g0.x-g1.x;C.tz+=g0.z-g1.z}if(Math.abs(k-1)<.01&&i>3)break}
  V3.fitDist=Math.max(C.dist,V3.fitDist||0);if(ANIM&&!reduceMotion())V3.ez={from,t0:performance.now(),dur:520};else V3.ez=null;if(BF.sel&&BF.dial&&!BF.dial.hidden)dialSide(ship(BF.sel))}
const XY=s=>({x:s.x,y:s.y});
function around(s,r){r=r||B(s)*1.2;return [{x:s.x-r,y:s.y-r},{x:s.x+r,y:s.y+r}]}
// one framing per round: every ship and every place it can fly to. Set by the player's first tap of the round, then the camera stands still
function roundFrame(whole){BF.frR=G.round;const pts=[{x:0,y:0},{x:MATX,y:MAT}],cl=(v,M)=>Math.max(0,Math.min(M||MAT,v));
  if(!whole){pts.length=0;for(const s of alive()){const b=B(s),ps=[XY(s),...dialOf(s).map(m=>finalPose(s,b,m))];for(const p of ps)for(const q of around(p,b*.5+30))pts.push({x:cl(q.x,MATX),y:cl(q.y)})}for(const t of G.ms?satsLeft().concat(G.toks||[],afoot()):[])pts.push(...around(t,SAT_R+20))}
  const hull=(s,p)=>({x:p.x,y:p.y,s,hull:(WIDE()?80:50)*(s.base==='L'?1.25:1)/2+3});for(const s of alive()){pts.push(hull(s,XY(s)));if(!whole)for(const m of dialOf(s)){const p=finalPose(s,B(s),m);if(!offBoard(p,B(s)))pts.push(hull(s,p))}}
  BF.fitP=1;requestAnimationFrame(()=>{BF.fitP=0;if(G&&pts.length)fit(pts,520)})}
function outView(s){V3.camera.updateMatrixWorld();const c=V3.r.domElement,q=px(s.x,s.y),r=shipR(s);return q[0]<r||q[0]>c.clientWidth-r||q[1]<r+(WIDE()?64:50)||q[1]>c.clientHeight-tray()-r}
function tapFrame(){if(G.phase==='plan'&&G.round>1&&BF.frR!==G.round)roundFrame()}
// ---- what is going on ----
function ctx(){if(!G)return 'none';if(G.winner&&!BF.wave)return 'over';
  if(UI.hold)return UI.hold.kind==='res'?'res':'note';
  if(BF.wave)return BF.wave.R?'res':G.atk&&BF.wave.shot?'dice':'fly';
  const ht=humanTurn();
  if(placing()&&(G.round>0||BF.seenBrief===G.seed))return 'setup';
  if(G.round===0){if(BF.seenBrief!==G.seed&&(isHuman(0)||isHuman(1)))return 'brief';if(G.phase==='ask'&&ht&&G.q&&['rock','deploy'].includes(G.q.key))return 'setup'}
  if(G.phase==='plan'&&planSide()>=0)return 'plan';
  if(G.phase==='action'&&ht)return BF.sub?'sub':'action';
  if(G.phase==='target'&&ht)return 'target';
  if(G.atk&&['amod','dmod','damod'].includes(G.phase))return 'dice';
  if(G.phase==='ask'&&G.q&&ht)return G.atk?'dice':'ask';
  return 'watch'}
// ---- the pace: everything the engine does is shown one step at a time. A step = one caption (who did what), the ships it is about marked on the
// board, its own effects, and at least 1.2 s on screen. The engine (next ship, next shot, the computer, a new round) waits until the queue is empty.
// BF.wave is the step on screen (null = nothing is playing). A tap moves on to the next step.
const Q=[];let stepT=0,stepN=0,then={};
const ms1=n=>AIDELAY<200?Math.min(n,AIDELAY*3+60):Math.round(n*(UI.speed==='slow'?1.4:UI.speed==='fast'?.6:1));
const nmS=s=>`<b class="${mineS(s)?'y':sideIx(s.side)===2?'e e2':'e'}">${esc(shortName(s))}</b>`;
const flyW=m=>m.s===0?'holds still':m.t==='S'?`flies straight ${m.s}`:m.t==='K'?`flips around, speed ${m.s}`:m.t==='V'?`backs up ${m.s}${m.d?` to its ${m.d<0?'left':'right'}`:''}`:m.t==='H'?`turns ${m.s} and rolls round to its ${m.d<0?'left':'right'}`:m.t==='L'?`loops back over its ${m.d<0?'left':'right'}, speed ${m.s}`:`${m.t==='B'?'banks':'turns'} ${m.s} to its ${m.d<0?'left':'right'}`;   // as seen from the pilot's own seat
// a name can be shared by two pilots: prefer the ones the log line was about (ids)
const byN=(n,side,ids)=>{const L=G.ships.filter(s=>s.name===n),M=side==null?L:L.filter(s=>s.side===side),P=M.length?M:L;return P.find(s=>(ids||[]).includes(s.id))||P[0]};
const foeN=(n,side,ids)=>{const L=G.ships.filter(s=>s.name===n),M=L.filter(s=>s.side!==side),P=M.length?M:L;return P.find(s=>(ids||[]).includes(s.id))||P[0]};
// the first stress a player ever sees is explained, and stays 5 s
function firstStress(){try{if(localStorage.getItem('na_stress'))return false;localStorage.setItem('na_stress','1');return true}catch(e){return false}}
// the battle log line as a caption of at most 8 words; null = nothing to show
function caption(side,t,ids){const bn=(n,k)=>byN(n,k,ids);let m;const S=n=>{const s=bn(n,side);return s?nmS(s):esc(n)},O=n=>{const s=foeN(n,side,ids);return s?nmS(s):esc(n)};const id=n=>(bn(n,side)||{}).id,oid=n=>(foeN(n,side,ids)||{}).id;
  const faces=x=>x.replace(/(\d+) (hit|crit|evade|focus)\b/g,(q,n,f)=>n+' '+(f==='evade'?'dodge':f==='focus'?'eye':f)+(n==='1'?'':'s')).replace(/,? ?\d+ blank/,'').replace(/^, /,'')||'all blank';
  if(/^(Round|End of round|All dials|Asteroids|Timed)/.test(t))return null;
  if(/^Combat: /.test(t))return {h:'Combat: the best pilot shoots first'};
  if(m=t.match(/^(.+) focuses\.$/))return {h:`${S(m[1])} takes ${tok('focus')} Focus`,a:id(m[1])};
  if(m=t.match(/^(.+) readies an evade\.$/))return {h:`${S(m[1])} takes ${tok('evade')} Evade`,a:id(m[1])};
  if(m=t.match(/^(.+) locks onto (.+)\.$/))return {h:`${S(m[1])} ${tok('lock')} locks onto ${O(m[2])}${mineS(ship(id(m[1])))?'':': may reroll'}`,a:id(m[1]),d:oid(m[2])};
  if(/ holds its course\.$/.test(t))return null;
  if(m=t.match(/^(.+) bumps into (.+) and skips/))return {h:`${S(m[1])} bumps ${O(m[2])}: no action`,a:id(m[1]),d:oid(m[2])};
  if(m=t.match(/^(.+) is stressed and can't take/))return {h:`${S(m[1])} is ${tok('stress')} stressed: no action`,a:id(m[1])};
  if(m=t.match(/^(.+) flies a red maneuver/))return firstStress()?{h:`${tok('stress')} Stress: no actions until a green move`,a:id(m[1]),ms:5000}:{h:`Hard move: ${S(m[1])} takes ${tok('stress')} stress`,a:id(m[1])};
  if(m=t.match(/^(.+) flies a green maneuver and clears/))return {h:`Easy move: ${S(m[1])} clears ${tok('stress')} stress`,a:id(m[1])};
  if(m=t.match(/^(.+) (?:lands on|flies through) (?:an asteroid|the wreck): rolls (\w+)/))return {h:`${S(m[1])} hits a rock: ${m[2]==='hit'?'1 damage':m[2]==='crit'?'critical damage':'no damage'}, no action`,a:id(m[1])};
  if(m=t.match(/^(.+) flies into a debris cloud/))return {h:`${S(m[1])} hits debris: 1 stress`,a:id(m[1])};
  if(m=t.match(/^(.+) flies off the battlefield/))return {h:`${S(m[1])} flew off the mat: lost`,a:id(m[1]),lost:1};
  if(m=t.match(/^(.+)'s cockpit fire flares: rolls (\w+)/))return {h:`${S(m[1])} is on fire: ${m[2]==='hit'?'1 damage':'no damage'}`,a:id(m[1])};
  if(m=t.match(/^(.+) is destroyed!/))return {h:`${S(m[1])} is destroyed!`,a:id(m[1]),lost:1};
  if(m=t.match(/^(.+) fires .*at (.+?) \(range/)){const s=bn(m[1],side),d=foeN(m[2],side,ids);return {h:`${S(m[1])} shoots at ${O(m[2])}`,a:s&&s.id,d:d&&d.id,shot:1,ms:1900}}
  if(m=t.match(/^(.+) rolls \d+ defense dic?e: (.+)\.$/)||t.match(/^(.+) rolls \d+ defense die: (.+)\.$/))return {h:`${S(m[1])} ${/evade/.test(m[2])?'dodges':'does not dodge'}: ${faces(m[2])}`,a:null,d:id(m[1]),shot:1,ms:1900};
  if(m=t.match(/^(.+) jinks: /))return {h:`${S(m[1])} turns 1 eye into a dodge`,a:id(m[1]),shot:1};
  if(m=t.match(/^(.+) spends focus: (.+)\.$/))return {h:`${S(m[1])} uses ${tok('focus')} focus: ${faces(m[2].replace(/,? ?\d+ focus/,''))}`,a:id(m[1]),shot:1};
  if(m=t.match(/^(.+) spends an evade token/)){if(BF.seen)BF.seen.ev=1;return {h:`${S(m[1])} uses ${tok('evade')} Evade: 1 more dodge`,a:id(m[1]),shot:1}};
  if(m=t.match(/^(.+) (?:spends its lock and )?rerolls \d+ \w+: (.+)\.$/))return {h:`${S(m[1])} rerolls: ${faces(m[2])}`,a:id(m[1]),shot:1,ms:1700};
  if(m=t.match(/^(.+) suffers a critical hit: ([^.]+)\./))return {h:`${S(m[1])}: critical hit, ${esc(m[2])}`,a:id(m[1])};
  const s=G.ships.find(x=>t.startsWith(x.name)&&x.side===side&&(ids||[]).includes(x.id))||G.ships.find(x=>t.startsWith(x.name)&&x.side===side)||G.ships.find(x=>t.startsWith(x.name));const rest=(s?t.slice(s.name.length):t).split(/[.;:(]/)[0].trim();
  if(rest.split(/\s+/).length>7)return s?{h:'',a:s.id}:null;return {h:s?nmS(s)+(/^['’]/.test(rest)?'':' ')+esc(rest):esc(rest),a:s&&s.id}}
{const o=lg;lg=function(side,t){o(side,t);if(G&&G.round>=1)fx('say',{side,t,ids:[G.cur].concat(G.atk?[G.atk.a,G.atk.d]:[])})}}   // the log line travels with the effects, so both keep their order (and reach the other player online)
function dropOld(){if(BF.wave&&BF.wave.g!==G){clearTimeout(stepT);BF.wave=null;Q.length=0;then={};BF.skipAll=false;tapOn(false)}}
function capture(){dropOld();if(!UI.fx.length)return;const L=UI.fx.splice(0);const R=UI.results[0];
  if(G.round<1){L.forEach(f=>{if(f.k!=='say')UI.fx.push(f)});return}
  const out=[];const fxs=L.filter(f=>f.k!=='say');
  if(R&&BF.resT!==R.t&&R.r===G.round&&L.some(f=>f.k==='say'&&/ hits | evades | is hit by /.test(f.t))){BF.resT=R.t;out.push({R,fx:fxs,a:R.a,d:R.d,ms:2600,h:resWords(R)})}   // the outcome of a shot is one step, with everything it caused
  else for(const f of L){let cur=out[out.length-1];
    if(f.k==='move'&&f.m){const s=ship(f.id);if(!s)continue;out.push({fx:[f],a:f.id,path:f.path,ms:2950,h:`${nmS(s)} ${flyW(f.m)}`});continue}
    if(f.k==='move'){const p=[...out,...Q].find(x=>x.path&&x.a===f.id);if(p){const mv=p.fx.find(x=>x.k==='move');mv.path=mv.path.concat(f.path.slice(1));continue}
      const s=ship(f.id);const h=`${nmS(s)} ${mineS(s)?f.roll?'rolls sideways':'boosts forward':f.roll?'takes a second hop: Roll':'takes a second hop: Boost'}`;if(cur&&cur.a===f.id&&!cur.path){cur.fx.push(f);cur.path=f.path;cur.h=h;cur.ms=2600}else out.push({fx:[f],a:f.id,path:f.path,ms:2600,h});continue}
    if(f.k==='say'){const c=caption(f.side,f.t,f.ids);if(c)out.push(Object.assign({fx:[],ms:1500},c));continue}
    if(cur)cur.fx.push(f);else out.push({fx:[f],a:null,ms:0,h:''})}
  V3.keep=V3.keep||{};
  for(const s of out){if(s.path){const p0=s.path[0];if(!V3.anim[s.a]||V3.anim[s.a].dur<1e9)V3.anim[s.a]={path:[p0,p0],t0:performance.now(),dur:1e9}}   // the ship waits where it was until its step
    for(const f of s.fx)if(f.k==='boom')V3.keep[f.id]=1;s.g=G;s.n=++stepN;s.ms=s.h||s.R?ms1(Math.max(1200,s.ms)):0;Q.push(s)}
  if(!BF.wave)nextStep()}
function nextStep(){clearTimeout(stepT);const s=Q.shift();if(!s||s.g!==G){Q.length=0;BF.wave=null;const t=then;then={};if(!s)for(const k in t)t[k]();return}
  if(BF.skipAll&&rivalStep(s))s.ms=1;if(!s.replay&&rivalStep(s)){if(BF.hg!==G)forget();BF.hist.push({path:s.path,h:s.h,a:s.a,d:s.d,R:s.R,ms:s.ms,shot:s.shot});if(s.path&&s.a)BF.chg.push({id:s.a,path:s.path})}
  BF.wave=s;s.t0=performance.now();BF.flyUntil=s.t0+s.ms;BF.capAt=s.t0;(BF.capLog=BF.capLog||[]).push({n:s.n,h:s.h,t:s.t0,ms:s.ms,R:!!s.R});if(BF.capLog.length>60)BF.capLog.shift();
  const go=()=>{if(BF.wave!==s||s.gone)return;s.gone=1;for(const f of s.fx){if(f.k==='move')f.dur=Math.max(1,Math.min(1100,s.ms*.37));if(f.k==='boom'&&V3.keep)delete V3.keep[f.id];UI.fx.push(f)}try{drainFx()}catch(e){console.error(e)}};
  s.go=go;if(!rivalStep(s))BF.skipAll=false;const lead=s.path&&ANIM&&!reduceMotion()?Math.min(450,s.ms*.25):0;if(lead)setTimeout(go,lead);else go();stepT=setTimeout(waits(s)?()=>{if(BF.wave===s){s.wait=1;tapOn(true)}}:done,s.ms)}
const rivalStep=s=>{const x=ship(s.R?s.R.a:s.a||s.d);return !!x&&!mineS(x)};
const waits=s=>ANIM&&AIDELAY>=250&&!(typeof NET!=='undefined'&&NET.on)&&!bothHuman()&&!BF.skipAll&&(G.first&&s.lost||rivalStep(s))&&(UI.speed==='tap'||G.first&&s.lost/* the first game: a lost ship is never missed */||(!s.replay&&hurtStop(s.R)));
// nothing waits for a tap, except the first shot of a round that damaged one of my ships
function hurtStop(R){if(!R||!R.dmg||!mineS(ship(R.d)))return false;const k=G.seed+'|'+G.round;if(BF.hsK!==k){BF.hsK=k;BF.hsT=R.t}return BF.hsT===R.t}
// what the rivals did since my last move: their flights stay drawn on the mat, and "Show again" plays the steps once more
function forget(){BF.hg=G;BF.hist=[];BF.chg=[]}
function replay(){if(BF.wave||BF.hg!==G||!BF.hist.length)return;BF.sel=null;BF.skipAll=false;const held={};
  for(const h of BF.hist){if(h.path&&!held[h.a]){held[h.a]=1;holdAt(h.a,h.path[0])}Q.push(Object.assign({},h,{fx:h.path?[{k:'move',id:h.a,path:h.path,dur:1}]:[],replay:1,g:G,n:++stepN,ms:Math.max(h.ms,ms1(1500))}))}nextStep();render()}
function holdAt(id,p){V3.anim[id]={path:[p,p],t0:performance.now(),dur:1e9}}
function tapOn(on){let el=$('bftap');if(el)el.remove();if(!on||!btns)return;el=document.createElement('div');el.id='bftap';el.innerHTML='<button type="button" class="btn primary bfgo">Tap to go on ▶</button>'+(G.first?'':'<button type="button" class="bfsk">Skip to my turn</button>');btns.appendChild(el);if(btns._h!=null)btns._h=null;if(!G.first)el.querySelector('.bfsk').addEventListener('click',e=>{e.stopPropagation();BF.skipAll=true;if(UI.hold)releaseHold();if(BF.wave)done()})}
function done(){tapOn(false);clearTimeout(stepT);const s=BF.wave;if(s&&!s.gone)s.go();if(s&&s.path&&V3.anim[s.a]&&V3.anim[s.a].path){delete V3.anim[s.a]}if(s&&s.replay&&s.path){const nx=Q.find(x=>x.path&&x.a===s.a);if(nx)holdAt(s.a,nx.path[0])}nextStep();render()}
BF.skip=()=>{const s=BF.wave;if(!s||performance.now()-s.t0<300)return false;done();return true};   // a tap: this step is over, the next one starts
function flush(){while(BF.wave||Q.length){const s=BF.wave;if(s&&!s.gone)s.go();if(s&&s.a)delete V3.anim[s.a];clearTimeout(stepT);nextStep()}}
// the engine's own next steps wait for the queue. Each is kept once, however often it is asked for.
const gate=(k,run)=>{if(BF.wave&&BF.wave.g===G){const g=G;then[k]=()=>{if(G===g)run()};return true}return false};
{const a=nextActivation;nextActivation=function(){if(!gate('act',nextActivation))return a()}}
{const a=nextAttacker;nextAttacker=function(){if(!gate('atk',nextAttacker))return a()}}
{const a=startRound;startRound=function(){if(!gate('round',startRound))return a()}}
{const a=aiStep;aiStep=function(){if(!gate('ai',schedule))return a()}}
const resWords=R=>{const a=ship(R.a),d=ship(R.d);return R.dead?`${nmS(d)} is destroyed!`:R.dmg?`${nmS(a)} hits ${nmS(d)}: ${R.dmg} damage`:`${nmS(d)} takes no damage`};
// ---- one-line text, banners, pops ----
const SHOOT=die('hit','atk');
function setHint(t,side){if(!hint)return;if(hint.innerHTML!==t)hint.innerHTML=t;hint.className=side||'';stripFit()}
// owner rule (8 Nov): a message stays at least 4 s plus 1 s per 10 words; one at a time; a newer one waits its turn (latest 2 kept)
function readMs(h){const w=String(h).replace(/<[^>]+>/g,' ').trim().split(/\s+/).filter(Boolean).length;return 4000+w*100}
function banner(h,ms){if(!ban)return;const now=performance.now();if(!ban.hidden&&BF.banUntil&&now<BF.banUntil&&ms<1e9&&BF.banMs<1e9){BF.banQ=(BF.banQ||[]).concat([[h,ms]]).slice(-2);return}
  ms=ms>=1e9?ms:Math.max(ms||0,readMs(h));BF.banMs=ms;BF.banUntil=now+Math.min(ms,readMs(h));ban.innerHTML=h;ban.hidden=false;ban.classList.remove('top');ban.classList.remove('go');void ban.offsetWidth;ban.classList.add('go');clearTimeout(BF.banT);
  BF.banT=setTimeout(()=>{ban.hidden=true;BF.banUntil=0;const n=(BF.banQ||[]).shift();if(n)setTimeout(()=>banner(n[0],n[1]),250)},ms);ban.dataset.py='';placeBan()}
// keep the timed banner off the ships and fully on screen: it sits low (above the bottom bar) when it can, else the first free height; it only moves when it would cover a ship
function placeBan(){// the opening card stays above the button bar, so it never covers Start
  if(ban&&!ban.hidden&&(ban.querySelector('.na-goal')||!WIDE()&&G&&G.winner&&!BF.wave)){const bt=bar&&!bar.hidden?bar.getBoundingClientRect().top-ov.getBoundingClientRect().top:ov.clientHeight;ban.style.left=ban.style.maxWidth='';ban.style.transition='none';ban.style.transform='translate(-50%,0)';ban.style.top=Math.max(8,ban.querySelector('.na-goal')?bt-ban.offsetHeight-8:(bt-ban.offsetHeight)/2)+'px';clearTimeout(BF.placeT);BF.placeT=setTimeout(placeBan,260);return}
  if(!ban||ban.hidden||ban.querySelector('[data-keep]')){if(ban){ban.style.left=ban.style.top=ban.style.transform=ban.style.transition=ban.style.maxWidth=''}return}
  if(!(typeof v3==='function'&&v3()&&G))return;const o=ov.getBoundingClientRect(),c=V3.r.domElement.getBoundingClientRect(),dx=c.left-o.left,dy=c.top-o.top,Wd=o.width,Ht=o.height;if(!(Wd>0))return;
  const m=8,bt=bar&&!bar.hidden?bar.getBoundingClientRect().top-o.top:Ht;ban.style.transition='none';ban.style.maxWidth=(Wd-2*m)+'px';ban.style.transform='none';ban.style.left='0px';const w=ban.offsetWidth,h=ban.offsetHeight;
  const rs=[];for(const s of alive()){try{const p=XY(s),q=px(p.x,p.y,1);rs.push([q[0]+dx,q[1]+dy,shipR(s)*1.15+4])}catch(e){}}
  const tg=[];document.querySelectorAll('#tags .tag').forEach(t=>{if(t.hidden||getComputedStyle(t).display==='none')return;const q=t.getBoundingClientRect();if(q.width)tg.push([q.left-o.left-4,q.top-o.top-4,q.right-o.left+4,q.bottom-o.top+4])});
  const hit=(x,y)=>{let a=0;for(const r of rs){const nx=Math.max(x,Math.min(x+w,r[0])),ny=Math.max(y,Math.min(y+h,r[1])),d=Math.hypot(r[0]-nx,r[1]-ny);if(d<r[2])a+=r[2]-d}for(const q of tg){const ox=Math.min(x+w,q[2])-Math.max(x,q[0]),oy=Math.min(y+h,q[3])-Math.max(y,q[1]);if(ox>0&&oy>0)a+=Math.min(ox,oy)+1}return a};
  const left=Math.max(m,Math.min(Wd-w-m,(Wd-w)/2)),yB=Math.max(m,bt-h-6);let best=null;
  const ys=[yB];for(let y=yB-24;y>=60;y-=24)ys.push(y);ys.push(Math.max(m,Math.min(yB,74)));
  const cur=parseFloat(ban.dataset.py);if(cur>=0&&ban.dataset.pw==String(w)+'x'+h&&hit(left,cur)===0)ys.unshift(cur);
  for(const y of ys){const a=hit(left,y);if(best==null||a<best[0]){best=[a,y];if(a===0)break}}
  ban.style.left=left.toFixed(1)+'px';ban.style.top=best[1].toFixed(1)+'px';ban.dataset.py=best[1];ban.dataset.pw=w+'x'+h;
  clearTimeout(BF.placeT);BF.placeT=setTimeout(placeBan,260)}
// the lesson bubble: same rule as the banner. Never over a ship or its name plate, always inside the stage (viewport coords, it is position:fixed)
BF.placeCoach=function(e){if(!e||e.hidden||!ov||!(typeof v3==='function'&&v3()&&G))return;
  const o=ov.getBoundingClientRect(),m=8,W=innerWidth;e.style.transition='none';e.style.top='0px';const h=e.offsetHeight;
  const bt=bar&&!bar.hidden?bar.getBoundingClientRect().top:o.bottom,lo=Math.max(o.top+m,8),hi=Math.max(lo,bt-h-6),hi2=Math.max(hi,o.bottom-h-m);
  const rr=[];try{for(const c of BF.circ()){const R=c[2]*1.15+6;rr.push([c[0]-R,c[1]-R,c[0]+R,c[1]+R])}}catch(x){}
  document.querySelectorAll('#tags .tag').forEach(t=>{if(getComputedStyle(t).display==='none')return;const q=t.getBoundingClientRect();if(q.width)rr.push([q.left-4,q.top-4,q.right+4,q.bottom+4])});
  document.querySelectorAll('.bfact,.bftgt,.bfm,[data-bf],#bffing').forEach(t=>{if(t.closest('#na-coach')||t.closest('[hidden]'))return;const q=t.getBoundingClientRect();if(q.width>4&&q.height>4&&q.width<o.width*.9)rr.push([q.left-2,q.top-2,q.right+2,q.bottom+2,.01])});
  const l=e.getBoundingClientRect(),x0=l.left,x1=l.right;
  const area=y=>{let a=0;for(const q of rr){const ox=Math.min(x1,q[2])-Math.max(x0,q[0]),oy=Math.min(y+h,q[3])-Math.max(y,q[1]);if(ox>0&&oy>0)a+=ox*oy*(q[4]||1)}return a};
  const ys=[];for(let y=Math.min(Math.max(50,lo),hi);y<=hi;y+=8)ys.push(y);for(let y=Math.min(Math.max(50,lo),hi)-8;y>=lo;y-=8)ys.push(y);for(let y=hi+8;y<=hi2;y+=8)ys.push(y);
  let best=null;for(const y of ys){const a=area(y);if(best==null||a<best[0]){best=[a,y];if(!a)break}}
  e.style.top=(best?best[1]:50).toFixed(0)+'px';clearTimeout(BF.coachT);BF.coachT=setTimeout(()=>BF.placeCoach(e),100)};
// name plates: only the ship that acts and the ship it aims at carry one; any other shows its own for a moment when it is touched (or under the mouse)
function named(){const N=new Set(),k=ctx(),w=BF.wave,R=UI.hold&&UI.hold.R;if(BF.tagT&&performance.now()<BF.tagT.until)N.add(BF.tagT.id);
  if(w){N.add(w.a);N.add(w.d);if(w.R){N.add(w.R.a);N.add(w.R.d)}}else if(R){N.add(R.a);N.add(R.d)}
  else if(k==='plan'){const s=ship(BF.sel)||(BF.fingT&&BF.fingT.dataset.bfship?ship(BF.fingT.dataset.bfship):null);if(s){N.add(s.id);const m=BF.sel&&UI.draft[s.id]!=null&&dialOf(s)[UI.draft[s.id]],a=m&&!offMat(s,m)?inArcOf(s,finalPose(s,B(s),m)):[];if(a.length)N.add(a[0].e.id);if(m&&window.XWF&&XWF.on)N.delete(s.id)/* the way it flies is not covered by its own name */}}
  else if(G.atk){N.add(G.atk.a);N.add(G.atk.d)}else if(!(k==='target'&&window.XWF&&XWF.on))/* new look: the name stands in the Shoot sign */{N.add(G.cur);if(k==='target')for(const x of weaponsFor(ship(G.cur)))for(const t of x.targets)N.add(t.id);if(BF.sub&&BF.sub.targets)BF.sub.targets.forEach(i=>N.add(i))}return N}
BF.named=()=>{const n=performance.now();if(window.XWF&&XWF.act&&XWF.act.ending)return new Set();/* a volley flies or a ship breaks: no name stands in it, both names are in the dice tray */if(!BF.nmT||n-BF.nmT>80||BF.nmK!==BF.key){BF.nmT=n;BF.nmK=BF.key;try{BF.nm=named()}catch(e){BF.nm=null}}return BF.nm};
for(const ev of ['pointerdown','pointermove'])document.addEventListener(ev,e=>{if(!BF.on||!G||!ov||ev==='pointermove'&&e.pointerType!=='mouse'||e.target.closest&&e.target.closest('#modal,.gx-bar,#bfdial,#bfbar,#bfside'))return;const c=V3.r.domElement.getBoundingClientRect(),x=e.clientX-c.left,y=e.clientY-c.top;let b=null,bd=1e9;
  for(const s of alive()){const p=shownXY(s),q=px(p.x,p.y,1),d=Math.hypot(q[0]-x,q[1]-y);if(d<Math.max(28,shipR(s)*1.3)&&d<bd){bd=d;b=s}}if(b){BF.tagT={id:b.id,until:performance.now()+(e.pointerType==='mouse'?900:2600)};BF.nmT=0;if(typeof PH!=='undefined'&&PH&&PH.wake)PH.wake()}},true);
BF.circ=()=>{const c=V3.r.domElement.getBoundingClientRect();return alive().map(s=>{const p=XY(s),q=px(p.x,p.y,1);return[q[0]+c.left,q[1]+c.top,shipR(s)]})};
// arrows as printed on a real dial: forward is up, left is the pilot's left. The ghost on the mat shows where the move ends
function mvLabel(m){if(!m)return '';if(m.s===0)return '■';if(m.t==='V'&&!m.d)return rotIco('↓')+'<b>'+m.s+'</b>';const a=ARROW[m.t]||['↑','↑'];return rotIco(m.d>0?a[1]:a[0])+'<b>'+m.s+'</b>'}
// ---- render: rebuild the overlay when the situation changes ----
function legend(h){const el=document.createElement('div');el.className='bfleg';el.innerHTML=h;ov.appendChild(el);BF.leg=el}
function clear(){if(BF.dial&&!(G&&G.phase==='plan'&&BF.sel))BF.dial.hidden=true;if(BF.leg){BF.leg.remove();BF.leg=null}BF.items=BF.items.filter(it=>{if(it.tmp)return true;it.el.remove();return false});svg.innerHTML='';BF.paths=[];BF.mark={};BF.shot=null;BF.fing=null;if(fing)fing.hidden=true;setBtns('')}
function setBtns(h){if(btns&&btns._h!==h){btns._h=h;btns.innerHTML=h;stripFit()}}
// the phone's pilot strip never grows under the buttons: its height is the tray minus the bar, measured once the bar has its new buttons
function stripFit(){const e=$('bfside');if(!e||e.hidden||!e.classList.contains('strip')||!btns||!bar)return;e.style.maxHeight=(tray()-barH()-8)+'px'}
function item(html,cls,o){const el=document.createElement(o&&o.tag||'button');if(el.tagName==='BUTTON')el.type='button';el.className=cls;el.innerHTML=html;for(const k in (o&&o.data)||{})el.dataset[k]=o.data[k];if(o&&o.label)el.setAttribute('aria-label',o.label);el.style.visibility='hidden';lay.appendChild(el);const it=Object.assign({el},o||{});BF.items.push(it);return it}
function pathW(pts,cls,h){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('class',cls);svg.appendChild(p);BF.paths.push({el:p,pts,h:h||.4});return p}
// ghost of the ship where a maneuver ends: the base outline plus a nose wedge that shows the FINAL facing (a K-turn's nose points back)
function ghostW(s,m,cls,solid){const b=B(s),p=finalPose(s,b,m),c=corners(p,b),f=fwd(p.h),l=leftOf(p.h),F=add(p,mul(f,b/2));if(solid)(BF.g3w=BF.g3w||[]).push({id:s.id,p});
  pathW(c.concat([c[0]]),'bfp ghost '+(cls||''));pathW([add(F,mul(l,b*.32)),add(F,mul(f,b*.42)),sub(F,mul(l,b*.32)),add(F,mul(l,b*.32))],'bfnose '+(cls||''));return p}
// a see-through copy of the real ship model standing where the move ends, turned to its final facing
let GHM=null;
function ghost3D(){const want=BF.g3w||[];BF.g3w=[];const key=want.map(g=>g.id+':'+g.p.x.toFixed(1)+','+g.p.y.toFixed(1)+','+g.p.h.toFixed(2)).join('|');if(BF.g3k===key)return;BF.g3k=key;
  for(const o of (BF.g3||[]))if(o.parent)o.parent.remove(o);BF.g3=[];if(!v3()||typeof W!=='function')return;
  const film=window.XWF&&XWF.on;if(!GHM)GHM=new THREE.MeshBasicMaterial({color:film?0x4f8fd8:0x1457d9,transparent:true,opacity:film?.22:.42,depthWrite:false,blending:film?THREE.AdditiveBlending:THREE.NormalBlending});
  for(const g of want){const src=V3.ships[g.id];if(!src||!src.parent||!src.userData.mdl)continue;const mdl=src.userData.mdl,c=new THREE.Group(),mc=mdl.clone(true);mc.position.copy(mdl.position);mc.rotation.copy(mdl.rotation);mc.scale.copy(mdl.scale);c.add(mc);c.traverse(o=>{if(o.isMesh){o.material=GHM;o.castShadow=false;o.receiveShadow=false}else if(o.isSprite||o.isPoints||o.isLight)o.visible=false;if(o.userData.light)o.visible=false});
    c.position.copy(W(g.p.x,g.p.y));c.rotation.y=g.p.h;c.userData.bfGhost=1;c.userData.src=src;src.parent.add(c);BF.g3.push(c)}}
function sideCol(s){return s.side===me()?'mine':'foe'}
function bfRender(){dropOld();const on=want();if(on!==BF.on){BF.on=on;R.classList.toggle('bf',on);if(!on){R.classList.remove('bf-play','bf-sheet');if(ov)ov.hidden=true;flush()}requestAnimationFrame(()=>{try{resize3D()}catch(e){}BF.key='';BF.fkey='';if(BF.on)bfRender()})}
  if(!on)return;build();if(!ov)return;ov.hidden=false;if(G&&G.winner){if(BF.overG!==G){BF.overG=G;BF.wantStats=false}if(UI.stats&&!BF.wantStats){UI.stats=false;setTimeout(render,0)}}const play=playing();R.classList.toggle('bf-play',play);
  if(!play){R.classList.remove('bf-sheet','bf-wide');if($('bfside'))$('bfside').hidden=true;clear();BF.key='';bar.hidden=true;again.hidden=true;top.innerHTML='';top._h='';fing.hidden=true;msBar(ov,'');return}bar.hidden=ctx()==='plan'&&!!BF.sel&&dialOn()&&!WIDE();/* the dial has its own Lock button: the mat gets the bar's height */
  // my ship had nobody to shoot: say so on the board, with the fix
  {const N=(UI.notes&&UI.notes[G.round])||[];for(const n of N){if(n.kind==='noshot'&&!n.bf){n.bf=1;const s=ship(n.id);if(s&&mineS(s))BF.noS={r:G.round,g:G,h:`${nmS(s)}: ${esc(noShotWhy(s,s))}`};if(s&&ANIM&&!UI.hold)Q.push({fx:[],a:s.id,g:G,n:++stepN,ms:ms1(1700),h:`<span data-keep>${nmS(s)}: ${esc(noShotWhy(s,s))}</span>`})}}if(Q.length&&!BF.wave)nextStep()}
  // the round summary between rounds is a board banner here, not a page of text
  if(sumPending()){UI.sumSeen=G.round-1;banner(`<b>Round ${G.round}</b>`,1100)}
  const k=ctx();
  if(k!=='plan')BF.sel=null;if(k!=='sub'&&k!=='action')BF.sub=null;
  if(k==='res'||k==='note')autoHold(k);
  const s=G.cur&&ship(G.cur);
  const key=[k,G.round,G.phase,G.cur,G.q&&G.q.kid,BF.sel,BF.sub&&BF.sub.a,k==='plan'?JSON.stringify(UI.draft):'',G.atk&&[G.atk.step,(G.atk.dice||[]).join(),(G.atk.def||[]).join(),G.atk.rr&&JSON.stringify(G.atk.rr)].join('/'),UI.hold&&UI.hold.kind,alive().length,PHN.pop&&PHN.pop.kind,BF.wave&&BF.wave.n].join('|');
  const sheet=k==='ask'&&G.q.key!=='envoy'&&!WIDE()&&!inStrip(G.q)&&!freeQ(G.q)||(!!PHN.pop&&PHN.pop.kind==='info');R.classList.toggle('bf-sheet',sheet);
  topLine(k);
  {const dh=dockTop();if(BF.dhS!==G.seed){BF.dhS=G.seed;BF.dh=0}if(dh>(BF.dh||0)+12)BF.dh=dh;const fk=[G.seed,G.ships.length,G.round<1,BF.dh].join('|');if(fk!==BF.fkey){BF.fkey=fk;roundFrame(G.round<1&&!les())}}
  // a new round: the camera stands still (until the first tap) only while it still shows every ship; one under the buttons or past an edge is framed at once
  if(k==='plan'&&!BF.wave&&G.round>1&&BF.frR!==G.round&&!BF.fitP&&!V3.ez&&!(window.XWF&&XWF.near&&XWF.near.on)&&alive().some(outView))roundFrame();
  if(key===BF.key)return;BF.key=key;clear();dice.hidden=true;
  BF.fingT=null;if(G.ms){for(const t of satsLeft()){const c=satPoly(t);pathW(c.concat([c[0]]),'bfsat')}for(const t of (G.toks||[]).filter(t=>!t.on)){const c=tokPoly(t);pathW(c.concat([c[0]]),'bfsat'+(t.own==null?'':sideOf(t.own)===me()?' own':' foe'))}
    if(MX()&&MX().out&&G.round>0){const c=MX().out(),x=c.x>MATX/2?-1:1,y=c.y>MAT/2?-1:1,P=[V(c.x,c.y)];for(let i=0;i<=8;i++){const a=i*Math.PI/16;P.push(V(c.x+x*2*RANGE*Math.cos(a),c.y+y*2*RANGE*Math.sin(a)))}pathW(P.concat([P[0]]),'bfsat out');item('EXIT','bfexit',{x:c.x+x*80,y:c.y+y*80,tag:'div'})}}
  UI.plDraw=null;if(k==='brief')briefUI();else if(k==='setup')setupUI();else if(k==='plan')planUI();else if(k==='action'||k==='sub')actionUI(s);else if(k==='target')targetUI(s);
  else if(k==='dice')diceUI();else if(k==='res')resUI();else if(k==='note')noteUI();else if(k==='over')overUI();else if(k==='ask')askUI();else if(k==='fly')stepUI();else watchUI(s);if(k==='res'||k==='note')autoHold(k);/* again: drawing the screen cleared the buttons, the 'Tap to go on' one too */trails(k);if(BF.wave&&BF.wave.wait&&!$('bftap'))tapOn(true);try{ghost3D()}catch(e){console.error(e)}}
function trails(k){if(BF.hg!==G)forget();for(const c of BF.chg){if(BF.wave&&BF.wave.a===c.id||!ship(c.id).alive)continue;const p0=c.path[0],q=corners(p0,B(ship(c.id))*.5);pathW(c.path,'bfp trail');pathW(q.concat([q[0]]),'bfp trail st');if(!BF.mark[c.id])BF.mark[c.id]='#e0304a'}
  again.hidden=!(BF.hist.length&&!BF.wave&&!UI.hold&&!BF.sel&&(k==='plan'||k==='action'||k==='target'||k==='dice'&&WIDE()&&humanTurn()));if(WIDE())again.style.top=''}
// wide screens: each player's mat lies beside the board with a card per ship (picture, hull, shields, dice, tokens); tap a card for the full one
const WIDE=()=>innerWidth>=1200&&innerWidth>innerHeight*1.4;
function sideMats(k){let e=$('bfside');const wide=WIDE();R.classList.toggle('bf-wide',wide);const on=wide||!!G&&(k==='target'||k==='fly'||k==='watch'||k==='sub'||k==='plan'&&!BF.sel)&&!PHN.pop;   // on a phone the pilot cards lie in the tray whenever the dial, the dice or the actions do not need it
  if(!on){if(e)e.hidden=true;return}
  if(!e){e=document.createElement('div');e.id='bfside';ov.appendChild(e);e.addEventListener('click',x=>{const c=x.target.closest('[data-card-ship]');if(c&&!(typeof tutOn==='function'&&tutOn()))PHN.openPop('info',c.dataset.cardShip)})}e.hidden=false;e.className=(wide?'':'strip')+(SIDES().some(k=>shownShips(k).length>3)?' many':'')+(G.fac.length>2?' three':'');if(!wide)stripFit(),e.style.setProperty('--y',shownShips(me()).length),e.style.setProperty('--e',Math.max(...SIDES().filter(k=>k!==me()).map(k=>shownShips(k).length)));
  const k0=me(),card=s=>{const art=typeof paintedShip==='function'&&paintedShip(s)||typeof shipArt==='function'&&shipArt(s),hp=Math.max(0,s.hull-hullDmg(s)),tw=(k,n,w)=>n?`<em class="pr" data-w="${w}">${tok(k)}${n}</em>`:'',tk=[tw('stress',s.stress,'stress'),tw('focus',s.focus,'focus'),tw('evade',s.evade,'evade'),s.cloak?'cloaked':'',...TOKWORD(s).map(t=>`<small>${esc(t.split(':')[0])}</small>`),s.tl&&ship(s.tl)?tw('lock',esc(shortName(ship(s.tl))),'locked'):''].filter(Boolean).join(' ');
    return `<button type="button" class="scard${s.alive||s.docked?'':' dead'}${(BF.wave?(BF.wave.R&&BF.wave.R.a||BF.wave.a||BF.wave.d):G.phase!=='plan'&&G.cur)===s.id?' on':''}" data-card-ship="${s.id}" aria-label="${esc(s.name)}: open the ship card"><b>${twinNo(s)?`<i class="tn">${twinNo(s)}</i>`:''}${esc((n=>wide?n:n.split(" ")[0])(shortName(s).replace(/ #\d+$/,"")))}</b>${wide&&art?`<img src="${art}" alt="">`:''}<span>${s.alive?`<em class="pr" data-w="hull">${tok('hull')}${hp}/${s.hull}</em>${s.shMax?` <em class="pr" data-w="shield">${tok('shield')}${s.sh}/${s.shMax}</em>`:''}`:s.docked==='wait'?'not here yet':s.docked?'docked':'destroyed'}</span><span><em class="pr" data-w="gun">${die('hit','atk')}${primary(s)}</em> <em class="pr" data-w="dodge">${die('evade','def')}${agility(s)}</em> <small${psOf(s)<s.ps?' class="down"':''}>skill ${psOf(s)}${psOf(s)<s.ps?' (was '+s.ps+')':''}</small></span>${tk?`<span>${tk}</span>`:''}</button>`};
  const three=G.fac.length>2,h=[k0].concat(SIDES().filter(k=>k!==k0)).map((k,i)=>`<section class="${i?'e':'y'}${sideIx(k)===2?' e2':''}"><h3>${i?three?esc('Enemy: '+sideName(k)):'Rival':mineS({side:k0})?three?esc('You: '+sideName(k)):'You':'Side 1'}</h3>${shownShips(k).map(card).join('')}</section>`).join('');if(e._h===h){BF.sideLate=null;return}const put=()=>{e._h=h;e.innerHTML=h};if(e._h&&window.XWF&&XWF.act&&XWF.act.counting()){BF.sideLate=put;return}/* first the blast, then the card */BF.sideLate=null;put()}
function topLine(k){sideMats(k);if(!G||G.round<1){top.innerHTML='';top._h='';msBar(ov,'');return}const k0=me();
  const n=side=>alive().filter(s=>s.side===side&&!s.fix).length,sum=(side,f)=>alive().filter(s=>s.side===side&&!s.fix).reduce((a,s)=>a+f(s),0);
  const mat=(side,c,l)=>`<span class="mat ${c}"><em>${l}</em>${ICO['🛩']}<b title="ships left" data-w="${n(side)===1?'ship':'ships'}">${n(side)}</b>${tok('hull')}<i data-v="hull">${sum(side,s=>Math.max(0,s.hull-hullDmg(s)))}</i>${tok('shield')}<i data-v="shield">${sum(side,s=>s.sh)}</i></span>`;
  const h=mat(k0,'y',mineS({side:k0})?'You':'Side 1')+(G.fac.length>2?SIDES().filter(k=>k!==k0).map(k=>mat(k,sideIx(k)===2?'e e2':'e',sideName(k).split(' ').pop())).join(''):mat(1-k0,'e','Rival'));msBar(ov,k);if(top._h===h){BF.topLate=null;return}const put=()=>{top._h=h;top.innerHTML=h};if(top._h&&window.XWF&&XWF.act&&XWF.act.counting()){BF.topLate=put;return}BF.topLate=null;put()}
// ---- the guided first game: a ghost finger shows the one thing to tap ----
const GOLD='#ffb400';
function finger(el){BF.fing=(guided()||(typeof TUT!=='undefined'&&TUT.coach&&typeof tutStaged==='function'&&tutStaged()))&&el?el:null}
// ---- screens ----
function briefUI(){const k0=me();const foe=G.ships.filter(s=>s.side!==k0&&!s.token).length;setHint('');banner(`<div data-keep><b class="na-gt">${G.ms?esc(msAim(k0)):`Destroy ${foe===1?'the enemy ship':'every enemy ship'} to win.`}</b>${msHow(k0)||'<ul class="na-goal"><li>Pick a secret move for each ship.</li><li>Fly, then shoot enemies in front of you.</li><li>Hits break shields first, then the hull.</li></ul>'}<span>${MX()&&MX().start?esc(MX().start(roleOf(k0))):`You start ${msIs('drive')&&G.ms.D===k0?'in the middle':'at the bottom'}.`}</span></div>`,1e9);
  setBtns(`<button class="btn" data-bf="briefset" aria-label="Place the asteroids and your ship yourself">Set up myself</button><button class="btn primary big" data-bf="brief">Start ▶</button>`);finger(btns.querySelector('.primary'))}
const ground=(cx,cy)=>{const r=V3.r.domElement.getBoundingClientRect(),g=rayGround(cx-r.left,cy-r.top);return g?{x:g.x*10,y:MAT-g.z*10}:null};
const kit={item,pathW:(pts,c)=>{pathW(pts,c);return BF.paths[BF.paths.length-1]},setHint,setBtns,ground};
function setupUI(){placeUI(kit)}
function planUI(){BF.seen=null;if(G.phase==='plan'&&BF.outR!==G.seed+':'+G.round){BF.outR=G.seed+':'+G.round;const g=G,r=G.round;setTimeout(()=>{if(BF.on&&!les()&&G===g&&G.round===r&&G.phase==='plan'&&!BF.wave&&!BF.sel&&(window.XWF&&XWF.near&&XWF.near.on||alive().some(outView)))tapFrame()},900);/* a ship cut by the edge: no waiting for the first tap */}if(G.phase==='plan'&&UI.draftR!==G.round){UI.draft={};UI.draftR=G.round;UI.sugCache=null}/* a new round starts with no move set: last round's move must never stay pre-picked (it flew newcomers into rocks and off the mat) */const ps=planSide();const my=planShips(ps);const all=my.every(s=>UI.draft[s.id]!=null);
  if(BF.sel&&!my.some(s=>s.id===BF.sel))BF.sel=null;
  for(const s of my){const pk=UI.draft[s.id];if(pk!=null&&s.id!==BF.sel){const m=dialOf(s)[pk];pathW(tplPoints(s,B(s),m,4),'bfp set '+exColor(s,m).c);const gp=ghostW(s,m,exColor(s,m).c,true),lp=add(gp,mul(leftOf(gp.h),B(s)*1.05));item(mvLabel(m),'bfm small set '+exColor(s,m).c,{x:lp.x,y:lp.y,data:{bfship:s.id},label:s.name+': '+mvWords(m)})}
    if(s.id!==BF.sel){const it=item('','bfring'+(pk==null?' need':' done'),{ship:s.id,data:{bfship:s.id},label:s.name+(pk==null?': plan its move':': change its move'),ring:true});if(pk==null)BF.mark[s.id]=GOLD;if(pk==null&&!BF.fingT){BF.fingT=it.el}}}
  if(BF.sel&&dialOn()){dialPlan(ship(BF.sel));return}
  if(BF.sel){const s=ship(BF.sel);const b=B(s),d=dialOf(s),sug=(UI.hints||(typeof tutStaged==='function'&&tutStaged()))?suggestDial(s):-1,pick=UI.draft[s.id];
    d.forEach((m,i)=>{const c=exColor(s,m).c;if(c==='r'&&s.stress)return;const tp=tplPoints(s,b,m,4);pathW(tp,'bfp '+c+(pick===i?' on':'')+(sug===i&&pick==null?' sug':''));
      const p=finalPose(s,b,m);if(pick===i||(pick==null&&sug===i)||'KLHV'.includes(m.t))ghostW(s,m,c+(pick===i?' on':''),pick===i);const om=offBoard(p,b),rk=rockHits(s,m);let aim=false;try{aim=!rk&&!om&&(BF.aims||(BF.aims={}),BF.aims.k===G.round+s.id?BF.aims.v:(BF.aims={k:G.round+s.id,v:aimMoves(s)}).v)[i]}catch(e){}const it=item(mvLabel(m)+(sug===i?'<em class="st">★</em>':'')+(om?'<em class="rk om">off mat!</em>':rk?'<em class="rk">!</em>':'')+(aim?`<em class="tg">${SHOOT}</em>`:''),'bfm '+c+(pick===i?' on':'')+(sug===i?' sug':'')+(rk||offBoard(p,b)?' danger':''),{x:pick===i?p.x+leftOf(p.h).x*b*1.05:p.x,y:pick===i?p.y+leftOf(p.h).y*b*1.05:p.y,data:{bfm:i},label:mvWords(m)+(sug===i?', suggested':'')+(om?', leaves the mat: the ship is destroyed':rk?', hits an asteroid':'')+(aim?', ends with an enemy in your sights':''),relax:true});
      if(sug===i&&(pick==null||(pick!==sug&&typeof tutStaged==='function'&&tutStaged())))BF.fingT=it.el});
    BF.mark[s.id]=GOLD;legend('<b class="g">●</b> easy <b class="r">●</b> hard · '+SHOOT+' enemy ahead · <b class="rk">!</b> rock · <b class="rk">off mat!</b> lost');
    setHint(pick==null?`Tap where ${esc(shortName(s))} flies`:all?'Ready? Tap <b>Fly</b>':'Tap your next ship')}
  else setHint(all?'Ready? Tap <b>Fly</b>':`Round ${G.round}: tap ${my.length>1?'a glowing':'your'} ship`+(G.first&&BF.noS&&BF.noS.g===G&&BF.noS.r===G.round-1?`<small class="bfnew" data-keep>Last round no shot. ${BF.noS.h}</small>`:'')+(G.small?"":newShip()));
  if(!BF.sel&&all&&my.some(s=>exColor(s,dialOf(s)[UI.draft[s.id]]).c==='r'))setHint('<span data-keep>Red move: no action this turn. Tap <b>Fly</b></span>');
  else if(!BF.sel&&G.first&&G.round-(G.myShot||0)>3)setHint(`<span data-keep>No shot for a while: turn to the rivals, short moves turn best.${all?' Then <b>Fly</b>.':''}</span>`);
  setBtns(`<button class="btn" data-bf="auto" aria-label="Suggested moves for every ship">★ Auto</button><button class="btn primary big" data-bf="fly" ${all?'':'disabled'}>Fly ▶</button>`);
  if(all&&!BF.sel)BF.fingT=btns.querySelector('[data-bf="fly"]');if(typeof tutPlanHook==='function'){const f=tutPlanHook();if(f)BF.fingT=f}finger(BF.fingT)}
// ---- the secret dial: a grid of the moves (row = speed). Nothing is picked for you; a picked move is shown on the mat with what it gives and what it risks ----
const AIM='<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.2"/><path d="M8 1.5v4M8 10.5v4M1.5 8h4M10.5 8h4"/></svg>';   // a rival would be in my arc: gold, like the arc and the outline on the mat
function dialOn(){return !/[?&]dial=0/.test(location.search||'')&&!(typeof tutOn==='function'&&tutOn())&&!(typeof tutStaged==='function'&&tutStaged())}
function dialList(s){const dk=m=>m.t==='V'?2+m.d-10*m.s:m.s*10+('LH'.includes(m.t)?(m.d<0?-1:6):m.t==='K'?5:m.t==='S'?2:m.t==='B'?(m.d<0?1:3):(m.d<0?0:4));return dialOf(s).map((m,i)=>({m,i,no:exColor(s,m).c==='r'&&!!s.stress||!dialOK(s,m)})).sort((a,b)=>dk(a.m)-dk(b.m))}
function dialPick(i){UI.draft[BF.sel]=i;sfx('click');try{GX.buzz(8)}catch(e){}render()}
function dialEl(){if(BF.dial)return BF.dial;const el=document.createElement('div');el.id='bfdial';el.hidden=true;el.innerHTML='<div class="dwin" aria-live="polite"></div><div class="dface"></div>';ov.appendChild(el);BF.dial=el;
  el.querySelector('.dface').addEventListener('click',e=>{e.stopPropagation();const it=e.target.closest('.ditem');if(!it||!BF.sel||!BF.dlist)return;const o=BF.dlist[+it.dataset.k];if(o.no&&o.m.t==='S'&&crit(ship(BF.sel),'shaken')){el.querySelector('.dwd').innerHTML='<b class="bad">Shaken pilot: no straight moves</b><span>Only this round.</span>';return}if(o.no&&!dialOK(ship(BF.sel),o.m)){el.querySelector('.dwd').innerHTML='<b class="bad">Drive out: speed 1 or 2</b><span>It is repaired in round 5.</span>';return}if(o.no){el.querySelector('.dwd').innerHTML=`<b class="bad">Stressed: no red moves</b><span>Fly a green move first.</span>`;return}dialPick(o.i)});
  {const fc=el.querySelector('.dface'),over=e=>{if(!BF.sel||!BF.dlist||e.pointerType!=='mouse'&&!BF.scrub)return;const it=(document.elementFromPoint(e.clientX,e.clientY)||el).closest('.ditem'),o=it&&BF.dlist[+it.dataset.k];if(!o||o.no||UI.draft[BF.sel]===o.i||e.pointerType==='mouse'&&!BF.scrub)return;dialPick(o.i)};
    fc.addEventListener('pointerdown',e=>{BF.scrub=1;over(e)});fc.addEventListener('pointermove',over);for(const k of ['pointerup','pointercancel'])addEventListener(k,()=>{BF.scrub=0})}return el}
// a rival inside the arc but beyond range 3 is ahead, only too far
function noShotWhy(s,p){const near=p===s&&enemiesOf(s).find(e=>G.touch.some(t=>t.includes(s.id)&&t.includes(e.id))&&!exTouchOK(s,e));if(near)return `Bumped ${shortName(near)} this round: no shot`;const far=enemiesOf(s).map(e=>({e,r:arcReach(p,B(s),e,B(e),s.arc)})).filter(x=>x.r).sort((a,b)=>a.r.d-b.r.d)[0];return far?(rangeOf(far.r.d)>3?`${shortName(far.e)} is out of range`:`No shot at ${shortName(far.e)}`):'No target ahead: no shot'}
const trapped=(s,p)=>{const q=Object.assign({},s,p);return dialOf(s).every(n=>rockHits(q,n)||offBoard(finalPose(q,B(s),n),B(s)))};/* the round after this one */
const cases=t=>t.length<25?t+' cases':t;/* the panel holds 30 letters */
const noAim=(s,p)=>{const f=enemiesOf(s).map(e=>({e,r:arcReach(p,B(s),e,B(e),s.arc)})).filter(x=>x.r).sort((a,b)=>a.r.d-b.r.d)[0];return !f?'nobody ahead':rangeOf(f.r.d)>3?shortName(f.e)+' too far':shortName(f.e)+' flies past'};
function learnDial(s){const v=suggestDial(s);if(!G.first&&!G.small)return v;const L=dialOf(s),end=i=>finalPose(s,B(s),L[i]),aims=aimMoves(s),shot=i=>aims[i];if(aims.best>=0)return aims.best;/* the gold mark, the star and Auto say the same */if(shot(v))return v;
  const ok=L.map((m,i)=>i).filter(i=>exColor(s,L[i]).c!=='r'&&dialOK(s,L[i])&&!offMat(s,L[i])&&!offBoard(end(i),B(s))&&!rockHits(s,L[i])&&shot(i));
  return ok.length?ok.sort((a,c)=>arcsOnMe(s,end(a)).length-arcsOnMe(s,end(c)).length)[0]:naStar(s,v)}
// what a move gives and risks, measured against the rivals where they stand now: [class, words] per line
function mvReason(s,m){const p=finalPose(s,B(s),m),c=exColor(s,m).c;if(offMat(s,m))return [['bad','Off the mat: ship lost']];if(offBoard(p,B(s)))return [['ok','Off this edge: you win the mission']];const a=shotOdds(s,p),t=riskOdds(s,p,true),tc=touchOdds(s,p).find(x=>x.ch>=.15);
  return (m.hg?[['ok',`Gains ${gainOf(s,m)} energy`]]:hasFlaps(s)&&!s.stress?[['','First flies 1 ahead or a bank 1']]:[]).concat([rockHits(s,m)?['bad','Hits a rock: may lose hull']:a.length?[a[0].ch>=.2?'ok':'',a[0].of<2?`You may shoot ${shortName(a[0].e)}`:`You shoot ${shortName(a[0].e)}: ${a[0].n} of ${a[0].of}`]:['','No shot likely: '+noAim(s,p)],
    c==='r'?['bad','Hard move: stress, no action']:trapped(s,p)?['bad','Trap: rocks block all moves after it']:tc?['bad',`${tc.ch===1?'You bump':'May bump'} ${shortName(tc.e)}: no shot`]:c==='g'&&s.stress?['ok','Easy move: clears stress']:t.length?[t[0].ch>=.2?'bad':'',t.length>1&&t[1].ch>=.2?t.filter(x=>x.ch>=.2).length+' rivals may shoot you':t[0].ch>=.2?shortName(t[0].e)+' may shoot you':cases(`${shortName(t[0].e)} shoots you: ${t[0].n} of ${t[0].of}`)]:['ok','No rival can shoot you']])}
// a big table: the moves lie on the side of the ship that is planned, but never over that very ship (measured where the camera will stand)
function dialSide(s){const el=BF.dial,cam=V3.camera,p0=cam.position.clone(),q0=cam.quaternion.clone();placeCam(0,0,V3.cam);cam.updateMatrixWorld();const q=px(s.x,s.y),r=Math.max(44,shipR(s)*1.3);cam.position.copy(p0);cam.quaternion.copy(q0);cam.updateMatrixWorld();
  el.classList.toggle('rt',q[0]>ov.clientWidth/2);if(!WIDE())return;const c=V3.r.domElement.getBoundingClientRect(),f=el.getBoundingClientRect(),x=q[0]+c.left,y=q[1]+c.top;if(x>f.left-r&&x<f.right+r&&y>f.top-r)el.classList.toggle('rt')}
function dialPlan(s){const b=B(s),L=dialList(s),pick=UI.draft[s.id];const el=dialEl(),face=el.querySelector('.dface'),key=G.round+'|'+s.id+':'+L.map(o=>o.i+(o.no?'x':'')).join(',')+'@'+[s,...enemiesOf(s),...G.rocks].map(o=>o.x.toFixed(0)+','+o.y.toFixed(0)+','+(o.h||0).toFixed(2)).join(';')+G.seed;BF.dlist=L;
  if(BF.dkey!==key){BF.dkey=key;/* loops sit at the outer ends, left and right; the K-turn shares the right end */const lp=L.some(o=>'LH'.includes(o.m.t)),dcol=m=>m.t==='V'?(lp?1:0)+3+m.d:'LH'.includes(m.t)?(m.d<0?1:7):(lp?1:0)+(m.t==='K'?6:m.t==='S'?3:m.t==='B'?(m.d<0?2:4):(m.d<0?1:5));const top=Math.max(...L.map(x=>x.m.s));const aims=aimMoves(s),shut=BF.shut=L.every(o=>o.no||rockHits(s,o.m)||offMat(s,o.m)),sug=BF.noAim=shut||(G.first||G.small)&&aims.best<0?learnDial(s):-1;/* no shot to be had: the first game shows the move that turns to the rivals */face.innerHTML=L.map((o,k)=>{const m=o.m,rk=rockHits(s,m)||offMat(s,m),aim=!rk&&aims.best===o.i;/* one mark, not four */
      return `<div class="ditem ${exColor(s,m).c}${rk?' danger':''}${o.no?' no':''}" role="button" data-k="${k}" aria-label="${esc(mvWords(m)+': '+mvReason(s,m).map(r=>r[1]).join(', '))}" style="grid-column:${dcol(m)};grid-row:${1+top-(m.t==='V'?-m.s:m.s)}">${mvLabel(m)}${m.hg?`<small class="den">⚡${m.e}</small>`:''}${offMat(s,m)?'<em class="rk om">out</em>':rk&&o.i!==sug?'<em class="rk">!</em>':aim?`<em class="aim">${AIM}</em>`:o.i===sug?'<em>★</em>':''}</div>`}).join('');face.classList.toggle('six',!lp&&L.some(o=>o.m.t==='K'));face.classList.toggle('seven',lp);face.classList.toggle('tall',rows(s)>5)}
  face.querySelectorAll('.ditem').forEach(it=>it.classList.toggle('on',L[+it.dataset.k].i===pick));
  el.hidden=false;const m=pick!=null&&dialOf(s)[pick];dialSide(s);
  el.querySelector('.dwin').innerHTML=`<button class="dback" type="button" data-bf="dclose" aria-label="Back">◀</button><div class="dwd">${m?`<b>Set ${esc(mvWords(m).replace(/^./,c=>c.toLowerCase()))}?</b>`+mvReason(s,m).map(r=>`<span class="${r[0]}">${esc(r[1]).replace(/^(You shoot .*: \d+)( of \d+)/,'$1<i class="dia in"></i>$2')/* the key of the diamonds on the board */}</span>`).join(''):`<b>${BF.shut?'Every move hits a rock':'Tap a move for '+esc(shortName(s))}</b><span class="dkey">${BF.shut?'<em>★</em> this one leads out':BF.noAim>=0?'<em>★</em> gets you nearer <em class="rk">!</em> rock':`<em class="aim">${AIM}</em> best shot <em class="rk">!</em> rock <em class="rk om">out</em> lost${s.huge?' ⚡ energy':''}`}</span><span>${s.stress?'Stressed: fly green first, aim next round':Math.abs(shipDeg(s))>45?'Sides as the pilot sees them':'Red: hard, no action after'}</span>`}</div><button class="btn primary" type="button" data-bf="dlock" ${m?'':'disabled'}>Set ✓</button>`;
  if(m){const p=finalPose(s,b,m);pathW(tplPoints(s,b,m,4),'bfp on '+exColor(s,m).c);ghostW(s,m,exColor(s,m).c+' on',true);if(!offMat(s,m)){const so=shotOdds(s,p).filter(x=>x.ch>=.2);so.forEach(x=>BF.mark[x.e.id]=GOLD);if(so[0])for(const q of rivalEnds(so[0].e)){const r=arcReach(p,b,q,B(so[0].e),s.arc),k=r&&rangeOf(r.d)<=3;pathW([[9,0],[0,9],[-9,0],[0,-9],[9,0]].map(([x,y])=>({x:q.x+x,y:q.y+y})),'bfend'+(k?' in':''))}}/* where that rival can end: gold = I can shoot it there, the numbers in the line above */}
  BF.mark[s.id]=GOLD;setHint('');setBtns('');finger(null)}
function actionUI(s){if(!s)return;BF.mark[s.id]=GOLD;const acts=actionsFor(s);const rec=recAct(s);
  if(BF.sub){const a=BF.sub;const AW=ACT_W[a.a]||String(a.l||a.a).split(/[ :]/)[0],own=(a.opts||[]).map((o,i)=>({o,i})).filter(x=>!x.o.p&&!x.o.m&&x.o.sh==null);setHint(a.a==='TL'?'Tap the enemy to lock on':a.targets?`${esc(AW)}: tap a ship`:own.length?`${esc(AW)}: choose`:a.a==='RI'||a.a==='RF'||a.a==='RA'?`${esc(AW)}: tap a side`:/^M_/.test(a.a)?`${esc(a.l)}: tap one`:'Tap where to go');
    const wd=WIDE(),row=[];if(a.targets)a.targets.forEach(id=>{const t=ship(id);if(wd)row.push(`<button class="btn" data-bfarg="${esc(id)}">${esc(AW)} ${esc(shortName(t))}</button>`);const it=item(`<span>${a.a==='TL'?tok('lock'):ACT_ICO[a.a]||'★'}</span><i>${esc(AW)}</i>`,'bftgt lock',{tag:wd?'div':'',ship:id,data:{bfarg:id},label:a.a==='TL'?'Lock onto '+t.name:`${a.l||AW}: ${t.name}`});finger(wd?null:it.el)});
    if(a.opts&&a.opts[0]&&a.opts[0].sh!=null){const r=rollUI(kit,s,a.opts,o=>{const i=a.opts.indexOf(o);BF.sub=null;forget();uiAct({act:'action',a2:a.a,arg:i})});setBtns(`<button class="btn" data-bf="back">◀ Back</button>`+r.html);r.on();return}
    if(a.opts)a.opts.forEach((o,i)=>{const p=o.p||(o.m?finalPose(s,B(s),o.m):null);if(!p)return;pathW(corners(p,B(s)).concat([corners(p,B(s))[0]]),'bfp ghost');const it=item(a.a==='BR'||a.a==='EH'?(o.dir<0?'⇠':'⇢'):a.a==='SA'?mvLabel(o.m):o.m||a.a==='BO'?'⇑':'◎','bfm '+(a.a==='SA'?exColor(s,o.m).c:'w'),{tag:wd?'div':'',x:p.x,y:p.y,data:{bfarg:i},label:actLabel(a,o),relax:true});if(wd)row.push(`<button class="btn" data-bfarg="${i}">${esc(actLabel(a,o))}</button>`);if(i===0)finger(it.el)});
    setBtns(`<button class="btn" data-bf="back">◀ Back</button>`+row.join('')+own.map(x=>`<button class="btn" data-bfarg="${x.i}">${esc(x.o.l||'Option '+(x.i+1))}</button>`).join(''));return}
  const mi=inArcOf(s),th=arcsOnMe(s),noL=SHIPS[s.type].acts.includes('TL')&&!acts.some(a=>a.a==='TL')&&!(s.doneR||[]).includes('TL');
  setHint(`${esc(teamTag(s.side,s))}Pick an action for ${esc(shortName(s))}`+(noL?`<small class="bfabout" data-keep>${s.tl&&ship(s.tl)?`Lock: ${esc(shortName(ship(s.tl)))} is locked already`:'Lock: no rival near enough'}</small>`:''));
  setBtns(acts.concat({a:'skip',l:'Skip'}).map(a=>{const ic=ACT_ICO[a.a]||(/^RP\d/.test(a.a)?tok('hull'):'★'),w=ACT_W[a.a]||(/^RP\d/.test(a.a)?'Repair':/^M_/.test(a.a)?a.l:String(a.l||a.a).split(/[ :]/)[0]),rp=/^RP\d/.test(a.a)&&s.dmg[+a.a.slice(2)],g=a.a==='F'?mi.length?'eye dice become hits':th.length?'eye dice become dodges':'better dice this round':a.a==='TL'&&!mi.length?'for a later shot':a.a==='E'&&!th.length?'nobody aims at you':rp?`${DAMAGE[rp.c].fix==='any'?'clear':'try to clear'} ${DAMAGE[rp.c].n}`:ACT_G[a.a]||'';
    return `<button type="button" class="bfact${a.a===rec?' rec':''}${a.a==='skip'?' skip':''}" data-bfa="${esc(a.a)}" aria-label="${esc((a.l||a.a)+(a.d?': '+a.d:''))}"><span>${ic}</span><i>${esc(w)}</i>${g?`<small>${g}</small>`:''}</button>`}).join(''));finger(btns.querySelector('.bfact.rec'))}
// range ruler: bands 1, 2 and 3 measured from the attacker's base edge, like laying the ruler on the table
function rangeBands(s){const b=B(s);for(let k=1;k<=3;k++){const p=add(add(s,mul(fwd(s.h),(b/2+RANGE*(k-.5))*.8)),mul(leftOf(s.h),(b/2+RANGE*(k-.5))*.55));item(String(k),'bfrlab',{x:p.x,y:p.y,tag:'div'})}}
function targetUI(s){if(!s)return;BF.mark[s.id]=GOLD;try{rangeBands(s)}catch(e){console.error(e)}const ws=weaponsFor(s);const opts=[];for(const w of ws)for(const t of w.targets){const d=ship(t.id);if(window.XWF&&XWF.on)BF.mark[t.id]='#ff5a50';/* a lit frame: this one can be shot */const sd=shotDice(s,w,t,d);opts.push({w,t,d,n:sd.atk,m:sd.def,e:expDmg(sd.atk,sd.def,s.focus>0||s.tl===d.id,d.focus>0)})}
  const best=opts.slice().sort((a,b)=>b.e-a.e)[0];const per={},wd=WIDE(),row=[];
  for(const o of opts){const j=per[o.d.id]=(per[o.d.id]||0)+1;
    const it=item(`<span>${window.XWF&&XWF.on?'Shoot '+esc(shortName(o.d)):'Shoot'}</span><i>${o.n}${die('hit','atk')}<small>vs</small>${o.m}${die('evade','def')}</i>${o.w.k==='P'&&(o.t.rg===1||o.t.rg===3)?`<u>${o.t.rg===1?'close: +1 for you':'far: +1 for them'}</u>`:''}${o.t.obstructed?'<u>rock between: +1 for them</u>':''}${s.tl===o.d.id?'<u>locked: reroll misses</u>':''}${o.w.k!=='P'?`<em>${esc(o.w.n.split(' ')[0])}</em>`:''}`,'bftgt'+(o===best?' rec':''),{tag:wd?'div':'',ship:o.d.id,dy:-1.35-1.05*(j-1),data:{bfw:o.w.k,bft:o.d.id},label:`Shoot ${o.d.name}: ${o.n} attack dice against ${o.m} defence`});if(wd)row.push(`<button class="btn${o===best?' primary':''}" data-bfw="${esc(o.w.k)}" data-bft="${esc(o.d.id)}">Shoot ${esc(shortName(o.d))}<small class="msub">${o.n} vs ${o.m} dice${o.w.k==='P'&&o.t.rg===1?' (+1 for you: close)':o.w.k==='P'&&o.t.rg===3?' (+1 for them: far)':''}${o.w.k!=='P'?' · '+esc(o.w.n.split(' ')[0]):''}</small></button>`);else if(o===best)finger(it.el)}
  const sc=G.ms?scanTargets(s):[];for(const id of sc){const t=msSpot(id),w=MX()?MX().word||'Mark':'Scan',it=item(`<span>${w}</span><i><small>${t.sym!=null?'target '+SYM[t.sym]:MX()&&MX().wordFor||'satellite'}</small></i>`,'bftgt rec',{x:t.x,y:t.y,data:{bfw:'scan',bft:id},label:w+' it instead of shooting',tag:wd?'div':''});if(wd)row.push(`<button class="btn primary" data-bfw="scan" data-bft="${esc(id)}">${esc(w)} it</button>`);else finger(it.el)}
  const fd=feedTargets(s);for(const id of fd){const j=per[id]=(per[id]||0)+1;if(wd)row.push(`<button class="btn" data-bfw="feedback" data-bft="${esc(id)}">Feedback ${esc(shortName(ship(id)))}</button>`);item('<span>Feedback</span><i><small>1 damage each</small></i>','bftgt',{tag:wd?'div':'',ship:id,dy:-1.35-1.05*(j-1),data:{bfw:'feedback',bft:id},label:`Feedback Rig: ${ship(id).name} and this ship suffer 1 damage each`})}
  setHint((s.alive?'':`<small class="bfabout" data-keep>${esc(shortName(s))} is lost, but equal skill fires at the same moment:</small>`)+esc(teamTag(s.side,s))+(!opts.length&&fd.length?'Burn it with the rig, or hold':sc.length?(MX()?MX().wordHint||`${MX().word||'Mark'} it, or shoot`:'Scan the satellite, or shoot'):opts.length?`${esc(shortName(s))}: ${wd?'pick who to shoot':opts.length>1?'tap who to shoot. Gold: best odds':'tap the glowing enemy to shoot'}`:'No enemy in your arc'));
  setBtns(row.join('')+`<button class="btn" data-act="fire" data-w="skip">Hold fire</button>`);if(wd)finger(btns.querySelector('.primary'))}
// the dice tray: a die tumbles only when it is rolled (or rerolled), then rests; the sum under it appears once the dice are still
const DW={hit:'hit',crit:'crit',focus:'eye',evade:'dodge'};
function rollRow(faces,k,key){const P=BF.seen&&BF.seen.key===key?BF.seen:(BF.seen={key,atk:[],def:[]});const h=faces.map((f,i)=>{const o=P[k][i],roll=o==null||(G.atk&&((k==='atk'?G.atk.rr:G.atk.rrd)||[])[i]&&o!==f);return (die(f,k).replace('class="die',`style="--i:${i}" class="die${roll?' roll':o!==f?' turned':''}`)).replace(/^/,'<span class="dw">')+`<em>${DW[f]||'blank'}</em></span>`}).join('');
  if(faces.some((f,i)=>P[k][i]==null))P.t=performance.now();P[k]=faces.slice();return h}
function diceBox(A,res){const a=ship(A.a),d=ship(A.d);const r=res?{hits:0,crits:0}:preview(A);const rolled=!!(A.def&&A.def.length)||A.step!=='amod';const key=G.round+A.a+A.d;
  const c=(L,f)=>(L||[]).filter(x=>x===f).length,D=(res||A).dice||[],E=(res||A).def||[],h0=c(D,'hit')+c(D,'crit'),ev=c(E,'evade'),pl=(n,w)=>n+' '+w+(n===1?'':'s');
  const ar=rollRow(D,'atk',key),dr=rollRow(E,'def',key),late=performance.now()-(BF.seen.t||0)<150&&!res?' late':'';
  let out;if(res){const w=res.dead?'destroyed!':res.dmg?`${res.dmg} damage`:'no damage';out=`<b class="${res.dead?'kill':res.dmg?'hit':'miss'}">${pl(h0,'hit')} − ${pl(ev,'dodge')} = ${w}${res.dmg>Math.max(0,h0-ev)?' (hard hit)':''}</b>`}
  else if(!rolled)out=`<b class="hit">${pl(h0,'hit')}</b>`+(c(D,'focus')&&!a.focus?`<small class="eyes">An eye hits only with a focus token</small>`:c(D,'focus')&&mineS(a)?`<small class="eyes">Spend focus: each eye becomes a hit</small>`:'');else out=`<b class="${r.hits+r.crits?'hit':'miss'}">${pl(h0,'hit')} − ${pl(ev,'dodge')} = ${r.hits+r.crits} damage</b>`;
  const B1=A.bonus,rg=A.rg,why=t=>t?`<i class="why">${t}</i>`:'',wa=B1&&rg===1?'+1 close':'',wd=[B1&&rg===3?'+1 far':'',A.obs?'+1 cover':''].filter(Boolean).join(', ');if(!res)BF.seen.why=[wa,wd];const [xa,x0]=res?BF.seen.why||['','']:[wa,wd],xd=[x0,BF.seen.ev?'+1 evade':''].filter(Boolean).join(', ');/* why there are more dice than the card says */
  return `<div class="bfd-r atk"><span class="who"><b class="${mineS(a)?'y':'e'}">${esc(shortName(a))}</b>attack${why(xa)}</span><div class="dice">${ar||'<i class="muted">no dice</i>'}</div></div>
  <div class="bfd-r def"><span class="who"><b class="${mineS(d)?'y':'e'}">${esc(shortName(d))}</b>dodge${why(xd)}</span><div class="dice">${dr||(rolled?'<i class="muted">no dice</i>':'<i class="muted">rolls next</i>')}</div></div>
  <div class="bfd-out${late}">${out}</div>`}
// on a wide table the tray stands in the middle, or the nearest free place when the shooter or the target stands there; it keeps its place for the whole shot
function placeDice(a,d){if(!WIDE()){dice.style.top=dice.style.left='';return}let w=720,h=320;const k=[G.round,a.id,d.id].join(),F=window.XWF&&XWF.on,n=F?350:410,Wd=ov.clientWidth,Ht=ov.clientHeight-136,x0=Wd*.165+10;
  if(BF.dpK!==k){BF.dpK=k;const hit=(x,y)=>(F?G.ships.filter(s=>s.alive||s===d):[a,d]).reduce((n,s)=>{const p=shownXY(s),q=px(p.x,p.y,2),r=Math.max(70,shipR(s)*1.6+26);return n+Math.max(0,r-Math.hypot(q[0]-Math.max(x,Math.min(x+w,q[0])),q[1]-Math.max(y,Math.min(y+h,q[1]))))},0),all=[];
    for(const x of [(Wd-w)/2,x0,Wd-x0-w,(Wd-w)/2-160,(Wd-w)/2+160])for(const y of [Ht-h-8,(Ht-h)*.75,(Ht-h)/2])all.push([hit(x,y),x,y]);BF.dpY=all.reduce((m,c)=>c[0]<m[0]?c:m);
    if(BF.dpY[0]||F){if(F)BF.dpY=[1e9];const sl=[];w=n;h=F?215:330;for(const x of [x0,Wd-x0-n])for(const y of [Ht-h-8,(Ht-h)/2,56])sl.push([hit(x,y),x,y,1]);BF.dpY=[BF.dpY,...sl].reduce((m,c)=>c[0]<m[0]?c:m)}/* both ships in the middle: a narrow tray beside them */}
  dice.classList.toggle('slim',!!BF.dpY[3]);dice.style.left=BF.dpY[1]+'px';dice.style.top=BF.dpY[2]+'px'}
function shotLine(aId,dId){const a=ship(aId),d=ship(dId);if(!a||!d)return;BF.shot=[shownXY(a),shownXY(d)];pathW(BF.shot,'bfshot fire',2.5)}
function diceUI(){const A=G.atk;if(!A)return watchUI();const a=ship(A.a),d=ship(A.d);shotLine(A.a,A.d);if(mineS(a))G.myShot=G.round;marks(A.a,A.d);dice.innerHTML=diceBox(A);dice.hidden=false;dice.className='';placeDice(a,d);
  if(BF.wave){setHint(BF.wave.h,capSide());setBtns(skipB());return}
  if(G.phase==='ask'){const q=G.q;askHint(q);
    // picking dice to reroll: tap the dice themselves
    if(q.key==='dice'){const row=dice.querySelector(/Defen/.test(q.opts[0]&&q.opts[0].l)?'.def .dice':'.atk .dice');const els=row?row.querySelectorAll('.die'):[];
      q.opts.forEach(o=>{const m=/^[td](\d+)$/.exec(o.k);if(!m||!els[+m[1]])return;const el=els[+m[1]];el.dataset.bfq=o.k;el.setAttribute('role','button');el.setAttribute('aria-label',o.l);el.classList.add('pick');if(/^☑/.test(o.l))el.classList.add('on')});
      const nr=q.opts.filter(o=>/^☑/.test(o.l)).length;if(els.length)setHint(!q.opts.some(o=>o.k==='ok')?'Tap the die':nr?`${nr} ${nr===1?'die is':'dice are'} thrown again`:'Tap the dice to throw again: blanks first');
      setBtns(q.opts.filter(o=>!/^[td]\d+$/.test(o.k)).map(o=>`<button class="btn${o.k==='ok'?' primary':''}" data-bfq="${esc(o.k)}"${o.k==='ok'&&!nr?' disabled':''}>${o.k==='ok'?'Reroll'+(nr?' '+nr:''):o.k==='x'?'Cancel':esc(o.l)}</button>`).join(''));// the finger points only at dice worth rerolling: blanks, and focus results when the roller has no focus token to spend
      {const roller=/Defen/.test(q.opts[0]&&q.opts[0].l)?d:a;const worth=[...els].filter(el=>el.classList.contains('pick')&&!el.classList.contains('on')&&(/blank/i.test(el.getAttribute('aria-label')||'')||(/focus/i.test(el.getAttribute('aria-label')||'')&&!(roller&&roller.focus))));
       worth.forEach(el=>el.classList.add('worth'));finger(worth[0]||btns.querySelector('.primary'))}return}
    setBtns(q.opts.map((o,i)=>`<button class="btn${(q.opts.some(x=>x.pri)?o.pri:i===0)?' primary':''}" data-bfq="${esc(o.k)}">${esc(o.l)}</button>`).join(''));return}
  if(!humanTurn()){setHint(G.phase==='amod'?`${nmS(a)} aims at ${nmS(d)}`:`${nmS(d)} tries to dodge`,mineS(G.phase==='amod'?a:d)?'mine':'foe');setBtns('');return}
  if(G.phase==='damod'){setHint('Tamper with the attack dice?');setBtns(exDAMods().map(m=>`<button class="btn" data-act="damod" data-k="${m.k}">${esc(m.l)}</button>`).join('')+`<button class="btn primary" data-act="damod" data-k="done">Done</button>`);return}
  const pv=preview(A);const mods=G.phase==='amod'?atkMods():(pv.hits+pv.crits?defMods():[]);const rk=recMod();
  setHint(G.phase==='amod'?(mods.length?'Improve your dice, or go on':a.focus>0&&!(A.dice||[]).includes('focus')?'No eye rolled: Focus waits for your defence':'Your shot: now the rival dodges'):(mods.length?'Defend: use a token, or Done':pv.hits+pv.crits?'You are hit':'You dodged'));
  // nothing to decide: carry on by itself after a beat (a lesson waits for the player)
  if(!mods.length){const kk=BF.key,ph=G.phase;setTimeout(()=>{if(BF.key===kk&&G&&G.phase===ph&&humanTurn()&&!les())uiAct({act:ph,k:'done'})},ANIM?ms1(ph==='dmod'?1500:2200):0)}
  setBtns(mods.map(m=>`<button class="btn${m.k===rk?' primary rec':''}" data-act="${G.phase}" data-k="${m.k}">${modIco(m.k)} ${esc(shortMod(m))}${msub(m)}</button>`).join('')+`<button class="btn${rk==='done'||!rk||!mods.length?' primary':''}" data-act="${G.phase}" data-k="done">${G.phase==='amod'?'Rival dodges ▶':'Done'}</button>`);
  finger(btns.querySelector('.rec')||btns.querySelector('.primary'))}
const modIco=k=>/focus/i.test(k)?tok('focus'):/tl|lock|rr|reroll/i.test(k)?tok('lock'):/evade/i.test(k)?tok('evade'):'★';
const msub=m=>{const t=m.k==='kael'?'Free: keeps your Focus':m.k==='focus'?`Spent: every eye becomes a ${G.phase==='amod'?'hit':'dodge'}`:m.d||'';return t&&t.length<=36?`<small class="msub">${esc(t)}</small>`:''};
function shortMod(m){const l=String(m.l);if(/^Spend focus/i.test(l))return 'Use focus';if(/target lock|reroll/i.test(l))return 'Reroll';if(/focus\s*→\s*evade|focus.*(into|to) an? evade/i.test(l))return '1 eye → dodge';if(/evade/i.test(l))return 'Use evade';return l.length>18?l.slice(0,17)+'…':l}
function critCards(R){if(!R.crits||!R.crits.length||BF.critT===R.t||typeof DAMAGE==='undefined')return;BF.critT=R.t;R.crits.forEach((c,i)=>{const D=DAMAGE[c];if(!D)return;const hurt=ship(R.d);
  if(hurt&&mineS(hurt)){const el=document.createElement('div');el.className='na-crit';el.setAttribute('data-keep','');el.setAttribute('role','alert');el.innerHTML=`<b>${esc(shortName(hurt))}: ${esc(D.n)}</b><span>${esc(critPlain(c,hurt).replace(/^./,x=>x.toUpperCase()))}</span><button type="button" class="btn primary">OK</button>`;el.querySelector('button').onclick=()=>el.remove();document.body.appendChild(el);return}
  const it=item(`<div class="in" style="animation-delay:${(.45+i*.5).toFixed(2)}s"><div class="cb">✦</div><div class="cf"><b>${esc(D.n)}</b><span>${esc(String(D.t).split('. ')[0].slice(0,70))}</span></div></div>`,'bfcard',{ship:R.d,dy:-1.9-i*1.2,tag:'div',tmp:true});
  setTimeout(()=>{it.el.remove();BF.items=BF.items.filter(x=>x!==it)},5200)})}
function resUI(){const R=(UI.hold&&UI.hold.R)||BF.wave.R;try{critCards(R)}catch(e){console.error(e)}if(!(window.XWF&&XWF.on))shotLine(R.a,R.d);else{const a=ship(R.a),d=ship(R.d);BF.shot=a&&d?[shownXY(a),shownXY(d)]:null}/* the volley itself is the line: nothing is drawn, but no name plate may stand on it */marks(R.a,R.d);dice.innerHTML=diceBox({a:R.a,d:R.d,dice:R.dice,def:R.def,step:'done'},R);dice.hidden=false;dice.className='res';placeDice(ship(R.a),ship(R.d));setHint(resWords(R),mineS(ship(R.a))?'mine':'foe');if(window.XWF&&XWF.on)hint.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],650);/* the words come with the hit, not before it */setBtns('')}
const capSide=()=>{const s=BF.wave&&ship(BF.wave.a||BF.wave.d);return s?mineS(s)?'mine':'foe':''};
// a square under the base: gold = acting or tap me, white = the one it happens to
function marks(a,d){if(a&&ship(a))BF.mark[a]=GOLD;if(d&&ship(d))BF.mark[d]='#ffffff'}
const skipB=()=>BF.wave&&!G.first&&rivalStep(BF.wave)&&!bothHuman()?'<button type="button" class="bfskip" data-bf="skiprival">Skip to my turn</button>':'';
function stepUI(){const w=BF.wave;if(!w)return;if(w.h||!hint.innerHTML)setHint(w.h,capSide());setBtns(skipB());marks(w.a,w.d);if(w.path)pathW(w.path,'bfp set '+(w.fx[0]&&w.fx[0].m?exColor(ship(w.a),w.fx[0].m).c:'w'))}
function noteUI(){const n=UI.hold.n;const s=n&&ship(n.id);setHint(s?`${esc(shortName(s))}: ${n.kind==='noshot'?'no enemy to shoot':'…'}`:'');setBtns('')}
function autoHold(k){if(BF.holdT)return;if(k==='res'&&UI.hold&&UI.hold.R&&waits({R:UI.hold.R})){tapOn(true);return}const ms=k==='res'?2800:1500;BF.holdT=setTimeout(()=>{BF.holdT=0;if(typeof tutHold==='function'&&tutHold(k))return;if(UI.hold&&BF.on)releaseHold()},ANIM?ms*(UI.speed==='slow'?1.5:UI.speed==='fast'?.6:1):0)}
function overUI(){const w=winLine();setHint('');
  setBtns(`<button class="btn" data-bf="stats">Debrief</button>${campBtn()||'<button class="btn primary big" data-a="new">Play again</button>'}`);/* the buttons first: the card is placed above the bar as it really stands */
  const k0=me();const won=G.winner==='P'+(k0+1);{const Q=G.ms?LORE.mission:LORE.quick,pick=a=>a[(((G.seed|0)%a.length)+a.length)%a.length]||a[0];const line=G.winner==='draw'?Q.draw:won?pick(Q.win):pick(Q.lose);banner(`<div data-keep><b>${won?'VICTORY!':G.winner==='draw'?'DRAW':'DEFEAT'}</b><span>${line}</span><span>${esc(w)}</span><span>Round ${G.round}. Ships left: you ${alive().filter(s=>s.side===k0).length}, rival ${alive().filter(s=>s.side!==k0).length}.</span></div>`,1e9)};}
// what it is about, then the question itself
function askHint(q){const L=askLine(q);setHint((L[0]?`<small class="bfabout" data-keep>${esc(L[0].replace(/[^.!?:]$/,'$&:'))}</small>`:'')+esc(teamTag(q.side)+L[1]))}
const inStrip=q=>q.opts.length<=3&&!q.opts.some(o=>o.sh!=null||o.p&&!ship(o.k));/* a choice of ships: on the board and as buttons with their names */
const freeQ=q=>q.key==='free'&&q.opts.some(o=>o.p);/* a free action: its places lie on the board, so no sheet may cover the ship */
function askUI(){const q=G.q;if(G.round<1&&!G.ms&&BF.startAll===G&&humanTurn()&&!(typeof NET!=='undefined'&&NET.on)){setHint('');setTimeout(()=>{if(G&&G.q===q&&humanTurn()&&performMove({act:'ask',k:recOpt(q).o.k},q.side).success){if(G.phase==='ask'&&G.round<1&&humanTurn())autoPlaceAll();render()}},0);return}{const w=G.ships.find(s=>s.alive&&(q.title===s.name||String(q.text).startsWith(s.name.split(' ')[0]+':')));if(w)BF.mark[w.id]=GOLD}/* whose question it is */setHint(esc(teamTag(q.side)+q.title));let any=false;const rolls=q.opts.filter(o=>o.sh!=null),me=rolls.length&&ship(G.cur);let rr=null;if(rolls.length){const own=G.ships.find(s=>s.alive&&rollOptions(s).some(o=>o.p.x===rolls[0].p.x&&o.p.y===rolls[0].p.y))||me;rr=rollUI(kit,own,rolls,o=>uiAct({act:'ask',k:o.k}))}
  q.opts.forEach((o,i)=>{if(!o.p||o.sh!=null)return;any=true;item(q.key==='envoy'?mvLabel(dialOf(envoy())[+o.k]):((/ (\d+)$/.exec(o.l||'')||[])[1]||'◎')+(o.a&&ACT_W[o.a]?`<small class="wd">${ACT_W[o.a]}</small>`:''),'bfm w'+(o.a&&ACT_W[o.a]?' wdd':''),{x:o.p.x,y:o.p.y,data:{bfq:o.k},label:o.l,relax:true})});if(q.key==='envoy'){const e=envoy(),b=B(e);BF.mark[e.id]=GOLD;for(const m of dialOf(e)){pathW(tplPoints(e,b,m,4),'bfp w');ghostW(e,m,'w')}setHint('Tap where the shuttle flies');setBtns('<button class="btn" data-bfq="-">Stay here</button>');return}
  // a big table asks in the bar, under the ships: what it is about, then the question itself, right above its answers
  if((WIDE()||inStrip(q))&&!rr){askHint(q);setBtns(q.opts.map((o,i)=>`<button class="btn${(q.opts.some(x=>x.pri)?o.pri:i===0)?' primary':''}" data-bfq="${esc(o.k)}">${esc(o.l)}</button>`).join(''));return}
  const fq=freeQ(q);if(rr||fq)askHint(q);/* the question, and every answer that has no place on the mat: a "may" can be refused */setBtns(rr||fq?(rr?rr.html:'')+q.opts.filter(o=>!o.p).map(o=>`<button class="btn" data-bfq="${esc(o.k)}">${esc(o.l)}</button>`).join(''):'');if(rr)rr.on()}
function watchUI(s){if(performance.now()-(BF.flyUntil||0)<1500&&hint.innerHTML&&!UI.paused){setBtns('');return}/* the last caption stays up in the short gap before the next step */
  let t='';if(G.phase==='plan')t=SIDES().every(planDone)?'All moves are locked in':'Waiting for the other player';else if(s&&!mineS(s))t=`${nmS(s)}${G.fac.length>2?` (${esc(sideName(s.side))})`:''} ${G.step===3?'picks a target':'picks an action'}`;
  setHint(t);setBtns(UI.paused&&!les()?`<button class="btn primary" data-a="pause">▶ Resume</button>`:'')}
// ---- taps ----
function onClick(e){if(e.target.closest('#bfdice')&&!e.target.closest('[data-bfq]')){if(G&&G.phase==='ask'&&G.q&&G.q.key==='dice'){const dd=[...dice.querySelectorAll('[data-bfq].pick')];const hit=dd.find(x=>{const r=x.getBoundingClientRect();return e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10});if(hit){e.preventDefault();hit.click()}return}if(typeof tutOn==='function'&&tutOn()&&!tutGate({what:'dicebox'}))return;const b=btns.querySelector('.btn.primary')||btns.querySelector('.btn');if(b&&!b.disabled){e.preventDefault();b.click();return}if(UI.hold){if(BF.holdT){clearTimeout(BF.holdT);BF.holdT=0}releaseHold();BF.skip();return}if(BF.skip())return}const t=e.target.closest('[data-bf],[data-bfm],[data-bfship],[data-bfa],[data-bfarg],[data-bfw],[data-bfq]');if(!t||t.disabled)return;const ds=t.dataset;if(typeof tutOn==='function'&&tutOn()){const ta=ds.bf?{what:ds.bf}:ds.bfship!=null?{what:'ship',id:ds.bfship}:ds.bfm!=null?{what:'dial',i:+ds.bfm}:ds.bfa!=null?{what:'action',a:ds.bfa}:ds.bfarg!=null?{what:'arg',v:ds.bfarg}:ds.bfw!=null?{what:'fire',w:ds.bfw,t:ds.bft}:{what:'ask',k:ds.bfq};if(!tutGate(ta)){e.preventDefault();e.stopPropagation();return}}if(typeof tutAllow==='function'&&!tutAllow(ds)){e.preventDefault();e.stopPropagation();try{GX.buzz(30)}catch(_){}if(BF.fing)BF.fing.classList.add('na-nudge');return}if(typeof tutStaged==='function'&&tutStaged()&&typeof NCH!=='undefined'&&NCH.cur)try{coachHide()}catch(_){}e.preventDefault();e.stopPropagation();BF.taps++;sfx('click');
  if(ds.bf==='brief'||ds.bf==='briefset'){BF.seenBrief=G.seed;PHN.briefSeen=G.seed;ban.hidden=true;if(ds.bf==='brief'&&G.round===0)BF.startAll=G;/* Start means start: every setup question gets its usual answer */if(ds.bf==='brief'&&G.round===0&&G.phase==='ask'&&humanTurn()){autoPlaceAll();bfRender()}else bfRender();return}
  if(ds.bf==='dlock'||ds.bf==='dclose'){BF.sel=null;if(BF.dial)BF.dial.hidden=true;sfx('token');try{GX.buzz(18)}catch(e){}render();return}
  if(ds.bf==='auto'){tapFrame();const all=planShips(planSide()),open=all.filter(s=>UI.draft[s.id]==null);(open.length?open:all).forEach(s=>UI.draft[s.id]=learnDial(s));/* a move you picked yourself stays */BF.sel=null;render();return}
  if(ds.bf==='fly'){const ps=planSide();if(ps<0)return;const my=planShips(ps);if(!my.every(s=>UI.draft[s.id]!=null))return;tapFrame();forget();BF.sel=null;try{GX.buzz(18)}catch(e){}const b=document.querySelector('[data-a="lock"]');lockIn();return}
  if(ds.bf==='again'){replay();return}
  if(ds.bf==='skiprival'){BF.skipAll=true;if(UI.hold)releaseHold();if(BF.wave)done();return}
  if(ds.bfa!=null||ds.bfarg!=null||ds.bfw!=null)forget();
  if(ds.bf==='stats'){BF.wantStats=true;UI.stats=true;render();return}
  if(ds.bf==='back'){BF.sub=null;render();return}
  if(ds.bfship!=null){let id=ds.bfship,m=1e9;if(e.clientX)for(const o of lay.querySelectorAll('.bfring[data-bfship]')){const r=o.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);if(d<m&&d<r.width*.75){m=d;id=o.dataset.bfship}}   // ships side by side: the rings lie on each other, the nearest ship is meant
    try{GX.buzz(8)}catch(e){}selShip(id);return}
  if(ds.bfm!=null){const s=ship(BF.sel);if(!s)return;UI.draft[s.id]=+ds.bfm;UI.sel=s.id;BF.selAt=performance.now();sfx('token');try{GX.buzz(12)}catch(e){}const my=planShips(s.side);const nx=my.find(x=>UI.draft[x.id]==null);BF.sel=nx?nx.id:null;render();return}
  if(ds.bfa!=null){const s=ship(G.cur);if(!s)return;if(ds.bfa==='skip'){uiAct({act:'action',a2:'skip'});return}const a=actionsFor(s).find(x=>x.a===ds.bfa);if(!a)return;
    if(a.targets&&a.targets.length===1){uiAct({act:'action',a2:a.a,arg:a.targets[0]});return}
    if(a.targets||a.opts){BF.sub={a:a.a,l:a.l,targets:a.targets,opts:a.opts};BF.key='';render();return}
    uiAct({act:'action',a2:a.a});return}
  if(ds.bfarg!=null){const a=BF.sub;if(!a)return;BF.sub=null;uiAct({act:'action',a2:a.a,arg:a.targets?ds.bfarg:+ds.bfarg});return}
  if(ds.bfw!=null){uiAct({act:'fire',w:ds.bfw,t:ds.bft});return}
  if(ds.bfq!=null){uiAct({act:'ask',k:ds.bfq});return}}
function lockIn(){const ps=planSide();const dials={};planShips(ps).forEach(s=>dials[s.id]=UI.draft[s.id]);UI.pass=sharedScreen()?passKey():null;sfx('token');uiAct({act:'dials',dials});render()}
function selShip(id){const s=ship(id);if(!s||!s.alive||G.phase!=='plan'||planSide()<0||!planShips(planSide()).includes(s))return;tapFrame();BF.selAt=performance.now();BF.sel=BF.sel===id&&UI.draft[id]!=null?null:id;UI.sel=id;sfx('click');render()}
// a tap on the board itself (a ship, or empty space)
PHN.tapBF=function(e){if(!BF.on||!G)return false;if(ctx()==='setup'){const g=ground(e.clientX,e.clientY);if(g)placeTap(g);return true}if(performance.now()-(BF.pdSup||0)<400)return true;if(typeof tutOn==='function'&&tutOn())return true;const r=V3.r.domElement.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;
  if(UI.hold){if(BF.holdT){clearTimeout(BF.holdT);BF.holdT=0}releaseHold();return true}
  if(BF.wave){BF.skip();return true}
  if(BF.sel&&dialOn()&&ctx()==='plan'){const s=ship(BF.sel),me0=px(s.x,s.y,1.2);let g=null,gd=34;for(const o of dialList(s).filter(o=>!o.no)){const e=finalPose(s,B(s),o.m),q=px(e.x,e.y,.5),d=Math.hypot(q[0]-x,q[1]-y);if(d<gd){gd=d;g=o}}if(g&&Math.hypot(me0[0]-x,me0[1]-y)>gd){BF.selAt=performance.now();dialPick(g.i);return true}}   // tap where a move ends: the same as its key on the dial
  let best=null,bd=1e9;for(const s of alive()){const p=px(s.x,s.y,1.2);const dd=Math.hypot(p[0]-x,p[1]-y);if(dd<Math.max(30,shipR(s)*1.4)&&dd<bd){bd=dd;best=s}}
  const k=ctx();
  if(best){if(k==='plan'&&planSide()>=0&&planShips(planSide()).includes(best)){selShip(best.id);return true}
    if(k==='target'){const w=weaponsFor(ship(G.cur)).find(w=>w.k==='P'&&w.targets.some(t=>t.id===best.id))||weaponsFor(ship(G.cur)).find(w=>w.targets.some(t=>t.id===best.id));if(w){uiAct({act:'fire',w:w.k,t:best.id});return true}}
    if(k==='sub'&&BF.sub&&BF.sub.targets&&BF.sub.targets.includes(best.id)){const a=BF.sub;BF.sub=null;uiAct({act:'action',a2:a.a,arg:best.id});return true}
    PHN.openPop('info',best.id);return true}
  if(PHN.pop){PHN.closePop();return true}
  if(k==='plan'&&BF.sel){/* the camera eases after a pick: markers move, so a tap that just missed one must not drop the pick */if((typeof V3!=='undefined'&&V3.ez)||performance.now()-(BF.selAt||0)<650)return true;BF.sel=null;render();return true}
  return false};
// ---- every frame: keep the overlay glued to the board as the camera and ships move ----
function relaxItems(list,Wd,Ht){const top=document.querySelector('.bfleg')?108:80;for(let it=0;it<30;it++){for(const a of list){const m=a.hw||24;a.sx=Math.max(m,Math.min(Wd-m,a.sx));a.sy=Math.max(top,Math.min(Ht-(bar?bar.offsetHeight:90)-22,a.sy))}for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];let dx=b.sx-a.sx,dy=b.sy-a.sy;if(Math.hypot(dx,dy)<.5){dx=Math.cos(j*2.4);dy=Math.sin(j*2.4)}const d=Math.hypot(dx,dy);const min=(a.r+b.r)*.95;if(d<min){const p=(min-d)/2,ux=dx/d,uy=dy/d;a.sx-=ux*p;a.sy-=uy*p;b.sx+=ux*p;b.sy+=uy*p}}}}
function beside(Wd,Ht){const S=alive().map(s=>{const p=XY(s),q=px(p.x,p.y,1);return {id:s.id,x:q[0],y:q[1],r:shipR(s)*1.45+6}}),got=[],low=Ht-(bar?bar.offsetHeight:90)-22;
  const on=(x,y,w,h)=>S.reduce((a,c)=>a+Math.max(0,c.r-Math.hypot(c.x-Math.max(x-w/2,Math.min(x+w/2,c.x)),c.y-Math.max(y-h/2,Math.min(y+h/2,c.y)))),0);
  for(const it of BF.items){const t=it.ship&&/bftgt/.test(it.el.className)&&S.find(c=>c.id===it.ship);if(!t||it.sx==null)continue;const w=it.el.offsetWidth||90,h=it.el.offsetHeight||50;let best=null;
    for(let g=2;g<90;g+=14)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=Math.max(w/2+2,Math.min(Wd-w/2-2,t.x+dx*(t.r+g+w/2))),y=Math.max(70+h/2,Math.min(low-h/2,t.y+dy*(t.r+g+h/2)));
      const v=on(x,y,w,h)*400+got.reduce((a,o)=>a+Math.max(0,Math.min(x+w/2,o[0]+o[2]/2)-Math.max(x-w/2,o[0]-o[2]/2))*Math.max(0,Math.min(y+h/2,o[1]+o[3]/2)-Math.max(y-h/2,o[1]-o[3]/2)),0)+g+Math.hypot(x-t.x,y-t.y)*.2;if(!best||v<best[0])best=[v,x,y]}
    it.sx=best[1];it.sy=best[2];it.hw=w/2;got.push([best[1],best[2],w,h])}
  const tags=[...document.querySelectorAll('#tags .tag')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()),o=ov.getBoundingClientRect();
  for(const it of BF.items){if(it.sx==null||!/bfrlab/.test(it.el.className))continue;const x=it.sx+o.left,y=it.sy+o.top;it.el.style.opacity=BF.items.some(q=>q!==it&&q.sx!=null&&/bfrlab/.test(q.el.className)&&BF.items.indexOf(q)<BF.items.indexOf(it)&&Math.hypot(q.sx-it.sx,q.sy-it.sy)<27)/* two numbers on one place say nothing */||on(it.sx,it.sy,18,18)||got.some(g=>Math.abs(it.sx-g[0])<g[2]/2+9&&Math.abs(it.sy-g[1])<g[3]/2+9)||tags.some(r=>x>r.left-10&&x<r.right+10&&y>r.top-10&&y<r.bottom+10)?'0':''}}
// the ship as it is drawn (the model stands taller than its base): its box on the screen
function shipBox(s,c){const m=V3.ships[s.id],p=shownXY(s),q=px(p.x,p.y,1),r=shipR(s),x=q[0]+c.left,y=q[1]+c.top;let b=[x-r,y-r,x+r,y+r];
  if(m){const B3=new THREE.Box3().setFromObject(m),v=new THREE.Vector3();let l=1e9,t=1e9,rt=-1e9,bt=-1e9;if(!B3.isEmpty()){for(let i=0;i<8;i++){v.set(i&1?B3.max.x:B3.min.x,i&2?B3.max.y:B3.min.y,i&4?B3.max.z:B3.min.z).project(V3.camera);const X=(v.x+1)/2*c.width+c.left,Y=(1-v.y)/2*c.height+c.top;l=Math.min(l,X);rt=Math.max(rt,X);t=Math.min(t,Y);bt=Math.max(bt,Y)}
    if(rt-l<r*5&&bt-t<r*5)b=[Math.min(b[0],l),Math.min(b[1],t),Math.max(b[2],rt),Math.max(b[3],bt)]/* a glow far out is not the hull */}}return b}
function fanTags(){const L=V3.labels;if(!L)return;V3.camera.updateMatrixWorld();const o=ov.getBoundingClientRect(),c=V3.r.domElement.getBoundingClientRect(),low=bar&&!bar.hidden?bar.getBoundingClientRect().top:o.bottom,high=Math.max(o.top,...[top,$('bfms'),$('phctl')].filter(e=>e&&!e.hidden&&e.offsetHeight).map(e=>e.getBoundingClientRect().bottom));/* below the score bar */
  const S=alive().map(s=>{const b=shipBox(s,c),it=BF.items.find(i=>i.ring&&i.ship===s.id),q=it&&it.el.getBoundingClientRect();/* the plate keeps off the ring too */return {el:L[s.id],b:q&&q.width?[Math.min(b[0],q.left),Math.min(b[1],q.top),Math.max(b[2],q.right),Math.max(b[3],q.bottom)]:b}}),got=S.map(a=>a.b);
  for(const e of document.querySelectorAll('#bfl>:not(.bfring):not(.bfspot):not(.bfrlab),#bfdial:not([hidden]) .dwin,#bfdial:not([hidden]) .dface,#bfdice:not([hidden])')){const q=e.getBoundingClientRect();if(q.width)got.push([q.left,q.top,q.right,q.bottom])}
  const T=S.filter(a=>a.el&&a.el.offsetWidth).map(a=>({a,el:a.el,q:a.el.getBoundingClientRect()})).sort((m,n)=>n.a.b[3]-m.a.b[3]);
  for(const {a,el,q} of T){const w=q.width,h=q.height,x=q.left-(el._dx||0),y=q.top-(el._dy||0),[l0,t0,r0,b0]=a.b,mx=(l0+r0-w)/2,my=(t0+b0-h)/2;
    // only places that touch this ship, so a plate is never taken for another ship's
    const cand=[[mx,b0+1],[mx,t0-h-1],[r0+1,my],[l0-w-1,my],[r0-6,b0],[l0-w+6,b0],[r0-6,t0-h],[l0-w+6,t0-h],[mx-w*.5,b0+1],[mx+w*.5,b0+1],[mx-w*.5,t0-h-1],[mx+w*.5,t0-h-1],[mx,b0+h+2],[mx,t0-2*h-2]];
    if(el._k!=null&&cand[el._k])cand.unshift(cand[el._k]);let best=null;
    cand.forEach(([l,t],i)=>{if(best&&!best[0])return;let v=got.reduce((s,b)=>s+Math.max(0,Math.min(l+w,b[2])-Math.max(l,b[0]))*Math.max(0,Math.min(t+h,b[3])-Math.max(t,b[1])),0);
      v+=(Math.max(0,o.left-l)+Math.max(0,l+w-o.right)+Math.max(0,high-t)+Math.max(0,t+h-low))*200;if(!best||v<best[0])best=[v,l,t,el._k!=null?(i?i-1:el._k):i]});
    const [,l,t,k]=best,dx=Math.round(l-x),dy=Math.round(t-y);el._k=k;if(dx!==el._dx||dy!==el._dy){el._dx=dx;el._dy=dy;el.style.marginLeft=dx+'px';el.style.marginTop=dy+'px'}got.push([l-1,t-1,l+w+1,t+h+1])}}
function loop(){requestAnimationFrame(loop);if(!BF.on||!ov||ov.hidden||!v3()||!G)return;fanTags();if(typeof NCH!=='undefined'&&NCH.cur&&BF.fing&&BF.fing.offsetParent)(NCH.fs=NCH.fs||{})[NCH.cur]=1;V3.camera.updateMatrixWorld();BF.g3&&BF.g3.forEach(g=>{const sm=g.userData.src&&g.userData.src.userData.mdl;if(sm&&g.children[0])g.children[0].scale.copy(sm.scale)});const c=V3.r.domElement,Wd=c.clientWidth,Ht=c.clientHeight;
  // tappable chips sit where they will END from their first frame: projected with the camera's target (not the glide in progress) and the ship's real
  // pose (not the mesh still flying), so a quick tap never lands where a chip used to be. Paths and rings below still follow what is drawn.
  const cam=V3.camera,glide=!!(V3.ez&&!V3.debugCam);let sp0,sq0;if(glide){sp0=cam.position.clone();sq0=cam.quaternion.clone();placeCam(0,0,V3.cam);cam.updateMatrixWorld()}
  if(BF.fitP){if(glide){cam.position.copy(sp0);cam.quaternion.copy(sq0);cam.updateMatrixWorld()}return}// the camera target is set next frame: keep new chips hidden until then
  const rel=[];for(const it of BF.items){let x,y,r=0;if(it.ship){const s=ship(it.ship);if(!s||!s.alive){it.el.style.display='none';continue}const p=it.ring?shownXY(s):XY(s);const q=px(p.x,p.y,1);r=shipR(s);x=q[0];y=q[1];
      if(it.ring){const d=Math.round(Math.max(56,r*2.6));it.el.style.width=it.el.style.height=d+'px'}
      const up=y<Ht*.38;/* far up the mat: the chip hangs under the rival, nearer to my ships and the line */if(it.dy)y+=(up?-it.dy:it.dy)*(r*1.3+26);
      else if(/\block\b/.test(it.el.className)&&G.cur&&G.cur!==it.ship){const m=ship(G.cur);if(m){const mq=px(XY(m).x,XY(m).y,1);y+=(y<=mq[1]&&!up?-1:1)*(r*1.3+26)*.6}}}   // the Lock chip sits on the far side of the enemy from your ship, clear of your name plate
    else{const q=px(it.x,it.y,.5);x=q[0];y=q[1]}
    it.sx=x;it.sy=y;const cl=it.el.className;it.r=it.relax?23:/bftgt/.test(cl)&&!it.ship?46:0;it.hw=/bftgt/.test(cl)?54:0;if(it.relax||it.r)rel.push(it)}
  relaxItems(rel,Wd,Ht);beside(Wd,Ht);
  for(const it of BF.items){if(it.sx==null)continue;const hw=it.hw||22,x=Math.max(hw,Math.min(Wd-hw,it.sx)),y=Math.max(22,Math.min(/bfm/.test(it.el.className)?Ht-(bar?bar.offsetHeight:90)-20:Ht-22,it.sy));it.el.style.display='';it.el.style.visibility='';it.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    if(it.ship&&/bftgt/.test(it.el.className)){const s=ship(it.ship),q=px(XY(s).x,XY(s).y,1);if(!it.ln||!it.ln.isConnected){it.ln=document.createElementNS('http://www.w3.org/2000/svg','path');it.ln.setAttribute('class','bflead');svg.appendChild(it.ln)}it.ln.setAttribute('d',`M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`)}/* whose sign it is */}
  if(glide){cam.position.copy(sp0);cam.quaternion.copy(sq0);cam.updateMatrixWorld()}
  svg.setAttribute('viewBox',`0 0 ${Wd} ${Ht}`);for(const p of BF.paths){const d=p.pts.map((q,i)=>{const v=px(q.x,q.y,p.h);return (i?'L':'M')+v[0].toFixed(1)+' '+v[1].toFixed(1)}).join('');if(p.el._d!==d){p.el._d=d;p.el.setAttribute('d',d)}}
  const need=barH()+(dice.hidden?(e=>e&&!e.hidden?e.offsetHeight:0)($('bfside')):dice.offsetHeight)+16,low=Math.min(tray(),Math.max(innerHeight*.25,need));ov.style.setProperty('--tray',low+'px');/* the panel takes a quarter of the phone, more only when its content needs it; the dial alone uses the whole tray */
  if(bar)ov.style.setProperty('--nbar',(WIDE()?bar.offsetHeight:Math.min(tray(),need))+'px');/* near camera: table.css */
  if(again&&!again.hidden&&!WIDE())again.style.top=(ov.clientHeight-low-50)+'px';/* on the free strip between the board and the panel */
  if(!dice.hidden){const k=WIDE()?1:Math.min(1,(tray()-barH()-6)/dice.offsetHeight);dice.style.transform=k<1?`scale(${k.toFixed(3)})`:''}   // phone: the dice never reach up over the buttons
 ov.style.setProperty('--dbar',(bar?bar.offsetHeight:70)+'px');
  if(BF.fing&&document.body.contains(BF.fing)&&BF.fing.offsetParent&&!BF.fing.querySelector('.msub,small')/* a button full of words: its colour marks it, a hand would cover them */&&!(window.GXH&&GXH.state().cur&&GXH.state().cur.kind==='bulb')){const b=BF.fing.getBoundingClientRect(),o=ov.getBoundingClientRect();fing.hidden=false;const L=b.left-o.left,T=b.top-o.top,low=T+b.height+34>o.height||!WIDE()&&!!BF.fing.closest('#bfbtns')/* the cards stand right under the buttons */,cy=T+b.height/2;
    // the hand stands beside or under its target, never on the words or numbers: right of it when that place is free, else under it; on a bottom button, at its empty end
    const side=!low&&L+b.width+42<o.width&&!BF.items.some(it=>it.el!==BF.fing&&(it.r||it.ring)&&it.sx!=null&&Math.abs(it.sx-(L+b.width+20))<20+(it.hw||22)&&Math.abs(it.sy-cy)<48);fing.classList.toggle('lf',side);
    fing.style.transform=side?`translate(${(L+b.width-6).toFixed(0)}px,${(cy-26).toFixed(0)}px)`:low?`translate(${(L+b.width-58).toFixed(0)}px,${(T+8).toFixed(0)}px)`:`translate(${(L+b.width/2-24).toFixed(0)}px,${(T+b.height-8).toFixed(0)}px)`}else fing.hidden=true}
// ---- hooks ----
const _sync=sync3D;sync3D=function(){try{if(BF.on&&ANIM&&G)capture()}catch(e){console.error(e)}return _sync.apply(this,arguments)};
const _render=render;render=function(){_render();try{bfRender()}catch(e){console.error(e)}};
const _tap=PHN.tap;PHN.tap=function(e){if(BF.on)return PHN.tapBF(e)||(G&&G.phase==='ask'&&G.q&&humanTurn()?false:_tap(e));return _tap(e)};
// a waiting rival step: a tap anywhere (not on the menus) moves on
document.addEventListener('pointerdown',e=>{if(!BF.on||e.target.closest('.gx-bar,#more,#modal,.gx-dock,#bftap .bfsk'))return;const w=BF.wave&&BF.wave.wait;if(!w&&!$('bftap'))return;tapOn(false);BF.pdSup=performance.now();if(w)done()},true);
// tap anywhere on a result to move on at once
document.addEventListener('pointerdown',e=>{if(!BF.on||!UI.hold||!G)return;if(typeof tutOn==='function'&&tutOn())return;if(e.target.closest('.gx-bar,#more,#modal,.gx-dock'))return;if(BF.holdT){clearTimeout(BF.holdT);BF.holdT=0}setTimeout(()=>{if(UI.hold)releaseHold();BF.skip()},0)},true);
const _rs=resize3D;resize3D=function(){const w=V3.w,h=V3.h;const r=_rs.apply(this,arguments);if(BF.on&&(V3.w!==w||V3.h!==h)){BF.fkey='';BF.key='';requestAnimationFrame(()=>{try{bfRender()}catch(e){}})}return r};
const _cv=camView;camView=function(){const r=_cv.apply(this,arguments);if(BF.on){BF.fkey='';requestAnimationFrame(()=>{try{bfRender()}catch(e){}})}return r};
BF.render=bfRender;BF.fit=fit;BF.release=flush;BF.hideBan=()=>{if(ban){ban.hidden=true;BF.banUntil=0;BF.banQ=[]}};BF.px=px;BF.shipR=shipR;BF.shownXY=shownXY;
})();
// the open "More" menu sits on a dim backdrop: the page behind reads as covered, a tap on the backdrop closes the menu
{const o=toggleMenu;toggleMenu=function(open){const r=o.apply(this,arguments);try{const m=document.getElementById('more');if(!m)return r;let bk=document.getElementById('na-moreback');
  if(m.classList.contains('open')){let z=parseInt(getComputedStyle(m).zIndex,10);if(!(z>1)){z=60;m.style.zIndex=z}
    if(!bk){bk=document.createElement('div');bk.id='na-moreback';bk.setAttribute('aria-hidden','true');bk.addEventListener('click',e=>{e.stopPropagation();toggleMenu(false)});(document.querySelector('.gx-app')||document.body).appendChild(bk)}
    bk.style.cssText='position:fixed;inset:0;background:rgba(4,4,14,.55);z-index:'+(z-1);if(m.parentElement&&getComputedStyle(m.parentElement).zIndex!=='auto'){const pz=parseInt(getComputedStyle(m.parentElement).zIndex,10);bk.style.zIndex=String(Math.max(0,pz-1))}bk.hidden=false}
  else if(bk)bk.hidden=true}catch(e){}return r}}
// a timed banner closes on the player's first tap (owner rule: "stays until tapped, or 4 s + 1 s per 10 words"), so it never hides the moves
document.addEventListener('pointerdown',()=>{const b=document.getElementById('bfban');if(b&&!b.hidden&&BF.banMs<1e9){clearTimeout(BF.banT);b.hidden=true;BF.banUntil=0;BF.banQ=[]}},true);
