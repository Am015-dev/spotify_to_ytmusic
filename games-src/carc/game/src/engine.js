// ---------- Rampart & Vine engine: G is plain JSON; every change goes through validMoves/performMove ----------
// Feature graph: every town/road/field/priory piece of every placed tile is a "segment"; segments are merged with
// union-find across matching tile edges (towns/roads by edge, fields by half-edge). Each root keeps the feature summary.
var ANIM=1,AIDELAY=650,DEFSEED=null;const SAVE='rv_save1';
let G=null;const UI={pause:false,speed:1,fx:[],sim:0};
function rnd(n){let t=(G.rng+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
function setSeed(s){DEFSEED=s>>>0;if(G)G.rng=s>>>0}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function lg(t,c){G.logN=(G.logN||0)+1;G.log.unshift({t,n:G.turn,c:c||'',i:G.logN});if(G.log.length>600)G.log.length=600}
function fx(t,x){if(UI.sim)return;UI.fx.push({t,x});if(UI.fx.length>60)UI.fx.shift()}
const P=i=>G.pl[i];
const PNAMES=['Garnet','Cobalt','Amber','Olive','Sable','Lilac'];
const DX=[0,1,0,-1],DY=[-1,0,1,0],OPP=s=>(s+2)%4,SIDE=['north','east','south','west'];
const key=(x,y)=>x+','+y;const unkey=k=>k.split(',').map(Number);
// the abbey tile: not in any bag; it goes into a hole (a square with four neighbours) by its own move. Its edges fit anything.
TT.push({id:'ABX',set:'abx',n:'Abbey',c:0,e:['A','A','A','A'],C:[],R:[],V:[],F:[],mon:1});const ABX=TT.length-1;
// bridged kinds: a tile with fields on both sides of one axis may get a bridge road there (the bridge box, switch ex.sp). Not in any bag (c:0).
const BR0=TT.length,BRV={};
for(let t=0;t<BR0;t++){const d=TT[t];if(d.V.length||d.id==='ABX')continue;
  for(let a=0;a<2;a++){if(d.e[a]!=='F'||d.e[a+2]!=='F')continue;const e=d.e.slice();e[a]='R';e[a+2]='R';
    BRV[t+'~'+a]=TT.length;TT.push({...d,id:d.id+'~'+a,set:'brv',c:0,start:0,e,br:[a,a+2],base0:t});
    if(d.gar){BRV[t+'~'+a+'n']=TT.length;TT.push({...d,gar:0,id:d.id+'~'+a+'n',set:'brv',c:0,start:0,e,br:[a,a+2],base0:t})}}}   // n: no abbots in the game, so the garden is only a picture and must not take a segment number
const brKind=(t,a)=>BRV[t+'~'+a+(TT[t].gar&&!G.ex.abb?'n':'')];
const TSEG=TT.map((_,t)=>tileSegs(t));
// the tunnel mouths of a tile: the local numbers of its road segments that a tile-local side listed in the flag tun leads to (none for other tiles)
const TUL=TT.map((d,t)=>{const o=[];if(d.tun==null)return o;for(const ch of String(d.tun))TSEG[t].forEach((s,i)=>{if(s.ty==='R'&&s.e.includes(+ch))o.push(i)});return o});
const tunL=t=>G&&G.ex.tu?TUL[t]:[];   // no mouths unless the switch is on
// local lookup: which town/road segment owns a side, which field owns a half-edge
const SIDESEG=TT.map((d,t)=>{const o=[-1,-1,-1,-1];TSEG[t].forEach((s,i)=>{if(s.ty==='C'||s.ty==='R')for(const e of s.e)o[e]=i});return o});
// split sides (the hills box, switch ex.hi): a side listed by two town segments; SIDESEG2[t][side] = the second owner, -1 otherwise
// split:1 (HI_CcSp_v): side 1 belongs to town segments 0 and 1; segment 1 lists only side 2
const SIDESEG2=TT.map((d,t)=>{const o=[-1,-1,-1,-1];if(d.split===1)o[1]=1;return o});
// the segments (global, from the tile's first segment s0) that own the tile-local side l
const sideOwn=(t,s0,l)=>{const o=[];if(SIDESEG[t][l]>=0)o.push(s0+SIDESEG[t][l]);if(SIDESEG2[t][l]>=0)o.push(s0+SIDESEG2[t][l]);return o};
// the tile-local sides of local segment i (a split side counts for its second owner too)
const sidesOf=(t,i)=>{const l=TSEG[t][i].e.slice();SIDESEG2[t].forEach((o,side)=>{if(o===i)l.push(side)});return l};
const HALFSEG=TT.map((d,t)=>{const o=Array(8).fill(-1);TSEG[t].forEach((s,i)=>{if(s.ty==='F')for(const h of s.h)o[h]=i});return o});
const edgeT=(t,r,s)=>TT[t].e[(s-r+4)%4];
const isRiver=t=>TT[t].V.length>0;
// the garden is a feature only when the abbots play: without them its segment does not exist (old saves count on that)
const TSEG0=TSEG.map(a=>a.filter(s=>s.ty!=='G'));const segsOf=t=>G&&G.ex.abb?TSEG[t]:TSEG0[t];
const ring=t=>TT[t].mon||(TT[t].gar&&G.ex.abb);   // a tile that waits for eight neighbours
const FIGN={
  f:'follower',
  big:'champion',
  bld:'mason',
  pig:'hog',
  abb:'abbot',
  may:'reeve',
  car:'cart',
  brn:'granary',
  shp:'shepherd',
  shw:'showmaster',
  ph:'shadow helper',
  };
// the hills box (switch ex.hi): the sheep bag; 0 is the wolf. A shepherd draws one token at random when he is put down (see doShepherd).
const SHEEP_BAG=[1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,0,0];
const ROLE={C:'follower',R:'follower',M:'follower',F:'farmer',G:'abbot'};
const FEAT={C:'town',R:'road',M:'priory',F:'field',G:'garden'};
const SETN={
  base:'Base game',
  river:'River',
  r2:'Second river',
  ic:'Taverns',
  tb:'Merchants',
  abb:'Abbots',
  wy:'Wyrm',
  kr:'Crown',
  tw:'Towers',
  ab:'Abbeys',
  sp:'Bridges',
  hi:'Hills',
  ci:'Circus',
  sg:'Sieges',
  sk:'Camps',
  sh:'Shrines',
  fe:'Festival',
  ph:'Shadow helper',
  cs:'Field signs',
  c2:'More field signs',
  go:'Gold',
  lb:'Little buildings',
  fl:'Gliders',
  si:'Way markers',
  rb:'Robbers',
  wr:'Wind roses',
  sc:'Schoolhouse',
  mg:'Spellcasters',
  ms:'Messages',
  fr:'Ferries',
  tr:'Orchards',
  ri:'Risings',
  mo:'Great abbeys',
  m2:'Pilgrim abbeys',
  lo:'Lookouts',
  tu:'Tunnels',
  gi:'Gifts',
  pl:'Fever',
  cp:'Capital',
  wf:'Wheel of luck',
  };
// the wheel of luck (switch wf): the inner four board tiles the hog never enters; the base tiles that the wheel's tiles replace in the bag
const WHEEL_INNER=['WB_11','WB_21','WB_12','WB_22'];
const WHEEL_REP={BA_Cc_1:2,BA_Rr:8,BA_RFr:7,BA_RFrG:1,BA_RRRR:1};
// the field segments round the wheel: each list is one field (tile id and one of its half edges)
const WHEEL_FIELDS=[[['WB_10',1],['WB_20',0],['WB_30',0],['WB_31',2],['WB_32',2]],[['WB_32',3],['WB_33',2],['WB_23',4]],[['WB_23',5],['WB_13',4],['WB_03',6],['WB_02',6],['WB_01',6]],[['WB_01',7],['WB_00',6],['WB_10',0]]];
const WHEEL_NAMES=['luck','tax','famine','storm','inquisition','plague'];
const WHEEL_SPACES=[1,2,1,2,1,2];   // crown spaces of each sector (assumed: the spec gives only the one- and two-space cases)
const CROWNK=['f','big','shw','ph','may'];
const GOODS=['wine','grain','cloth'];
// the gift cards (switch gi): five of each kind; each kind is offered only when it can do something (see giftOK)
const GIFTK=['synod','sweep','lie','cash','two'];
const FLOORS={2:10,3:9,4:7,5:6,6:5};   // tower floors each player has, by number of players
// ---------- setup ----------
function newGame(o){o=o||{};const seed=DEFSEED!=null?DEFSEED:Math.floor(Math.random()*2**31);const ex=Object.assign({river:false,ic:false,tb:false,abb:false},o.ex||{});
  let np=o.np||(o.seats?o.seats.length:2);if(np>5&&!ex.ic)np=5;
  G={v:1,rng:seed,seed,np,ex,rules:o.rules||{},turn:0,pl:[],log:[],logN:0,over:null,winner:null,winText:'',tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[],
    stack:[],rstack:[],lake:null,disc:[],rv:null,cur:null,step:null,total:0,halfway:false,stats:{placed:0,discards:0,bonus:0,scored:{}},story:[]};
  if(ex.wy){G.wyr={at:null,aside:[],mv:null};G.spr=null}
  if(ex.kr)G.kr={crown:null,cs:0,outlaw:null,os:0};
  if(ex.ab)G.abq=null;
  if(ex.fr){G.fer={};G.ferL=8}   // ferries (switch fr): G.fer maps a lake tile's key to its two road segments (local numbers), see roadsAnew
  if(ex.wr)G.rose=null;   // the wind roses (switch ex.wr): the last full rose laid, {k:5,r,x,y}; see roseLaid
  if(ex.sp){G.baz=null;G.bazQ=[];G.bazDue=null;G.br0=BR0}   // the bazaar auction (switch ex.sp): see startBazaar; br0: the bridge numbers (see fixSave)
   if(ex.cs||ex.c2)G.sq=null;   // field signs (see signDue): the sign question of the turn, only with the switch on
   if(ex.mg)G.mag={m:null,w:null};   // the mage and the witch (switch mg): neutral figures, off the map at first; see mageAsk
   if(ex.rb)G.rq=null;   // the robbers (switch rb): the step's asked seats, see robAsk; each seat's robber is p.rob (null: in stock, else its score)
  if(ex.hi)G.under=[];   // the hills box: tiles taken unseen under a hill (see hillTake)
   if(ex.hi)G.bag=SHEEP_BAG.slice();   // the hills box: the sheep bag (see drawSheep)
   // the circus box (switch ex.ci): the ring tile holds the tent; the bag gives each circus tile its value (see scoreCircus)
    if(ex.ci)G.cir={at:null,val:null,bag:shuffle([7,6,6,5,5,5,4,4,4,4,4,3,3,3,3,1]),out:[]};
    // the acrobats (switch ex.ci): tile key -> the seats of the normal followers standing there, up to three (see acroFigMoves)
    if(ex.ci)G.acr={};
  const brN=np<=4?3:2;if(ex.sp){G.brTotal=brN*np;G.keeps=[];G.keepTotal=brN*np}   // bridge supply: each seat has brN bridges and brN keeps; G.keeps holds the keeps built
  for(let i=0;i<np;i++){const seat=o.seats?o.seats[i]:(o.mode==='hot'||(o.mode!=='ai'&&i===0))?'human':'ai';
    G.pl.push({i,nm:(o.names&&o.names[i])||PNAMES[i],human:seat==='human',lv:(o.lv&&o.lv[i])||'normal',score:0,brg:ex.sp?brN:0,kee:ex.sp?brN:0,
      sup:{f:7,big:ex.ic?1:0,bld:ex.tb?1:0,pig:ex.tb?1:0,abb:ex.abb?1:0,may:ex.ab?1:0,car:ex.ab?1:0,brn:ex.ab?1:0,...(ex.hi?{shp:1}:{}),shw:ex.ci?1:0,...(ex.ph?{ph:1}:{})},...(ex.rb?{rob:null}:{}),abbey:ex.ab?1:0,goods:{wine:0,grain:0,cloth:0},sc:{road:0,town:0,priory:0,field:0,goods:0,extra:0},end:{road:0,town:0,priory:0,field:0,goods:0,extra:0}})}
  // the royal messages (switch ms): the eight messages are shuffled into G.msg; each seat has two score markers p.mk=[a,b], a+b=score
  if(ex.ms){G.msg=shuffle(['road','town','priory','pen','kn','fa','tile','one']);G.msgUp=null;for(const p of G.pl)p.mk=[0,0]}
  // gift cards (switch gi): the deck G.gft and the discard G.gfd; each seat holds p.gf (kinds), none at the start
  if(ex.gi){G.gft=shuffle(GIFTK.flatMap(k=>[k,k,k,k,k]));G.gfd=[];for(const p of G.pl)p.gf=[]}
  for(const p of G.pl){if(o.sk&&o.sk[p.i]!=null)p.sk=o.sk[p.i];if(o.style&&o.style[p.i])p.style=o.style[p.i]}
  // little buildings (switch lb): G.bl maps a tile key to its buildings ('h','t','s'); each seat has floor(18/np) of them, dealt h,t,s,h,t,s...
  if(ex.lb){G.bl={};const n=Math.floor(18/np);for(const p of G.pl){p.bld={h:0,t:0,s:0};for(let j=0;j<n;j++)p.bld['hts'[j%3]]++}}
  // orchards (switch tr): G.fru maps a laid tree tile's key to its fruit tokens (see trInit); each seat's p.frt counts its harvested tokens per fruit
  if(ex.tr){G.fru={};G.frS=0;for(const p of G.pl)p.frt=[0,0,0,0,0,0]}
  if(G.rules&&G.rules.nochamp)for(const p of G.pl)p.sup.big=0;
  if(G.rules&&G.rules.nomason)for(const p of G.pl){p.sup.bld=0;p.sup.pig=0}
   G.figTotal=G.pl.map(p=>Object.assign({},p.sup));
   // the gold switch (ex.go): 16 bars; G.gold maps a tile key to its bars on the map, p.bars are the bars a seat holds (see goldShare)
   if(ex.go){G.gold={};G.goldLeft=16;for(const p of G.pl)p.bars=0}
  if(ex.tw){G.tow={};for(const p of G.pl){p.fl=FLOORS[np];p.pris=[]}G.flTotal=FLOORS[np]*np}
  // tunnels (switch tu): G.tun maps a claimed mouth 'key,local seg' to its seat; G.tunq[seat] the open token of a pair; G.tunJ the joined mouth pairs (see tunnels below)
  if(ex.tu){const pr=np===2?3:np===3?2:1;G.tun={};G.tunq=G.pl.map(()=>null);G.tunJ=[];G.tunTotal=2*pr*np;for(const p of G.pl)p.tun=2*pr}
  // the wind roses (switch ex.wr) with no river: WR_CR starts the game in place of the normal start tile, which stays in the box
  const wrStart=!!ex.wr&&!ex.river&&!ex.r2;
  // the schoolhouse (switch sc): its two halves lie to the right of the normal start tile; off with the river or the wind roses (see G.tea)
  const scOn=!!ex.sc&&!ex.river&&!ex.wr&&!ex.r2;
  // the walled capital (switch cp): only without the river, the second river, the schoolhouse and the wind roses; the start tile stays in the box (see cpLay)
  const cpOn=!!ex.cp&&!ex.river&&!ex.r2&&!ex.sc&&!ex.wr;
  // the second river (switch r2): its tiles are all river tiles (never in the bag); the fork comes first, R2_v last (see G.rvs)
  const r2=!!ex.r2;const r2Mid=[];let r2s=-1,r2f=-1,r2v=-1;
  // the wheel of luck (switch wf) only with no river, second river, schoolhouse, wind roses or cp: else the switch does nothing
  const wfOn=!!ex.wf&&!ex.river&&!r2&&!ex.sc&&!ex.wr&&!ex.cp;
  const main=[];let start=-1,spring=-1,lake=-1;const river=[];
  // with an abbey set on, the base priories are not in the bag (the abbey tiles replace them)
  TT.forEach((d,t)=>{if((d.set==='base'&&!((ex.mo||ex.m2)&&d.mon))||(d.set!=='river'&&d.set!=='r2'&&d.set!=='wf'&&ex[d.set])){for(let c=0;c<d.c-(wfOn&&d.set==='base'?WHEEL_REP[d.id]||0:0);c++){if(cpOn&&d.start)break;if(d.start&&!ex.river&&!wrStart&&!r2&&!wfOn&&start<0){start=t;continue}if(wrStart&&d.start&&c===0)continue;if(wrStart&&d.id==='WR_CR'&&start<0){start=t;continue}main.push(t)}}
    if(wfOn&&d.set==='wf')for(let c=0;c<d.c;c++)main.push(t);
    if(d.set==='river'&&ex.river){if(d.spring){if(!r2)spring=t}else if(d.lake){if(!r2)lake=t}else for(let c=0;c<d.c;c++)river.push(t)}
    if(d.set==='r2'&&r2){if(d.spring)r2s=t;else if(d.fork)r2f=t;else if(d.vol)r2v=t;else for(let c=0;c<d.c;c++)r2Mid.push(t)}});
  // the river pile with the second river: the fork first, R2_v last, the rest shuffled (with the river of set 'river' too: all middle tiles of both sets)
  const rp=r2?[r2f].concat(shuffle(r2Mid.concat(river)),[r2v]):null;
  if(ex.ri)riDrop(main);G.stack=shuffle(main);G.total=main.length+(r2?rp.length+1:ex.river?river.length+2:scOn?3:cpOn?12:wfOn?16:1);
  if(ex.pl){G.stack=fevBag(main,rp?rp.length:ex.river?river.length+1:0);G.fv={src:{},off:[],flea:{},left:18}}   // the fever (switch pl): see the fever block (the river and the lake are drawn first)
  if(o.stack){G.stack=o.stack.slice();G.total=o.stack.length+1}   // the staged tutorial: a fixed tile order
  if(G.rules&&G.rules.tiles!=null&&G.total>G.rules.tiles){const k=G.total-G.rules.tiles;G.stack.splice(G.stack.length-k,k);G.total=G.rules.tiles}   // house rule: a shorter bag, cut from the end
  if(r2){G.rstack=rp;place(r2s,0,0,0);G.rvs=[{x:0,y:0,d:TT[r2s].V[0][0],lt:0}];G.rv=G.rvs[0];lg('The second river rises at its spring. The fork comes first. Each river tile must continue an open end. A river tile may not touch the other branch.','big')}
  else if(ex.river){G.rstack=shuffle(river);G.lake=lake;place(spring,0,0,0);G.rv={x:0,y:0,d:1,lt:0};lg('The river rises at its spring. River tiles come first. Each must continue the river. It cannot turn the same way twice.','big')}
  else if(scOn){place(start,0,0,0);place(TT.findIndex(d=>d.id==='SC_W'),0,1,0);place(TT.findIndex(d=>d.id==='SC_E'),0,2,0);G.tea={at:'school',done:0}}
  else if(cpOn){G.cap={q:{castle:[],market:[],smithy:[],minster:[]},ov:'castle'};cpLay()}
  else if(wfOn){G.whl={at:0,cr:[[],[],[],[],[],[]]};wheelLay()}
  else place(start,0,0,0);
  if(ex.wr)G.rose=!ex.river&&!r2&&TT[start].rose===5?{k:5,r:0,x:0,y:0}:null;   // WR_CR at the start is the first full rose (its own turn is 0)
  G.first=o.first!=null?o.first:o.draw?rnd(np):0;   // a normal game draws who starts; lessons, story and tests start with seat 1
  G.cur={p:G.first};lg(`A new game for ${np} players${exList()}.`,'big');if(o.draw)lg(`${P(G.first).nm} is drawn to start.`,'big');nextPlayer(true);if(typeof refresh==='function')refresh()}
function exList(){const l=Object.keys(G.ex).filter(k=>G.ex[k]&&(k!=='cp'||G.cap)&&(k!=='wf'||G.whl)).map(k=>SETN[k]);return l.length?' with '+l.join(', '):''}
// ---------- union-find over segments ----------
function find(a){let r=a;while(G.par[r]!==r)r=G.par[r];while(G.par[a]!==r){const n=G.par[a];G.par[a]=r;a=n}return r}
function segWorld(t,r,i){const s=TSEG[t][i];return s.e?s.e.map(e=>(e+r)%4):null}
function initFd(t,r,i,x,y){const s=TSEG[t][i],k=key(x,y);
  if(s.ty==='C'){const g={wine:0,grain:0,cloth:0};if(s.g)g[s.g]++;return {ty:'C',tiles:[k],oe:sidesOf(t,i).map(e=>k+','+((e+r)%4)),pen:s.p,gd:g,cat:s.cat,done:0,...(TT[t].siege?{sg:1}:{})}}
  if(s.ty==='R')return {ty:'R',tiles:[k],oe:segWorld(t,r,i).map(e=>k+','+e).concat(tunL(t).includes(i)?[tunPseudo(k,i)]:[]),inn:s.inn,done:0};
  if(s.ty==='F')return {ty:'F',tiles:[k],ct:[]};
  return {ty:s.ty,x,y,done:0}}
function merge(a,b){const ra=find(a),rb=find(b);if(ra===rb)return ra;const A=G.fd[ra],B=G.fd[rb];
  for(const k of B.tiles)if(!A.tiles.includes(k))A.tiles.push(k);
  if(A.ty==='C'){A.oe=[...new Set(A.oe.concat(B.oe))];A.pen+=B.pen;if(B.sg)A.sg=1;for(const g of GOODS)A.gd[g]+=B.gd[g];A.cat=A.cat||B.cat}
  else if(A.ty==='R'){A.oe=[...new Set(A.oe.concat(B.oe))];A.inn=A.inn||B.inn}
  else if(A.ty==='F')A.ct=A.ct.concat(B.ct);
  delete G.fd[rb];G.par[rb]=ra;return ra}
function place(t,r,x,y){const k=key(x,y),s0=G.sk.length;G.tiles[k]={t,r,s0,n:G.order.length};G.order.push(k);delete G.frontier[k];
  segsOf(t).forEach((s,i)=>{G.sk.push(k);G.sl.push(i);G.par.push(s0+i);G.fd[s0+i]=initFd(t,r,i,x,y)});
  segsOf(t).forEach((s,i)=>{if(s.ty==='F')for(const c of s.ac)G.fd[s0+i].ct.push(s0+c)});
  // with the bridges on, one more number follows the tile's own segments: a bridge road put here later takes it (no feature yet)
  if(G.ex.sp&&!TT[t].br){const n=segsOf(t).length;G.sk.push(k);G.sl.push(n);G.par.push(s0+n)}
  for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];if(!N){if(!G.frontier[nk])G.frontier[nk]=1;continue}
    const ty=edgeT(t,r,s);
    // the abbey closes the road or town of the neighbour on that side: its open edge goes, the fields are not merged
    if(ty==='A'){for(const i of sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4)){const root=find(i);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==nk+','+OPP(s))}}
    if(ty==='C'||ty==='R'){const mine=sideOwn(t,s0,(s-r+4)%4);
      if(edgeT(N.t,N.r,OPP(s))==='A'){for(const a of mine){const root=find(a);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==k+','+s)}}   // my road or town meets an abbey: it is closed here, each owner loses the edge
      else{const nb=sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4);for(const b of nb)for(const a of mine)merge(a,b);const root=find(mine[0]);const e1=k+','+s,e2=nk+','+OPP(s);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==e1&&e!==e2)}}
    for(const [hh,nh] of [[2*s,2*OPP(s)+1],[2*s+1,2*OPP(s)]]){const a=HALFSEG[t][(hh-2*r+8)%8],b=HALFSEG[N.t][(nh-2*N.r+8)%8];if(a>=0&&b>=0)merge(s0+a,N.s0+b)}}
  if(G.tow&&TT[t].base&&!G.tow[k])G.tow[k]={h:0,f:null};
  G.stats.placed++}
// ---------- placement rules ----------
function canPlace(t,r,x,y){const k=key(x,y);if(G.tiles[k])return false;if(G.fix&&G.fix.t===t&&r!==G.fix.r&&!isRiver(t))return false;let nb=0;
  for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;nb++;const a=edgeT(t,r,s),b=edgeT(N.t,N.r,OPP(s));if(a!==b&&a!=='A'&&b!=='A')return false}
  if(!nb)return false;
  if(isRiver(t)&&G.rvs){if(rvFit(t,r,x,y)<0)return false}
  else if(isRiver(t)){const rv=G.rv;if(!rv)return false;if(x!==rv.x+DX[rv.d]||y!==rv.y+DY[rv.d])return false;const ws=TT[t].V[0].map(e=>(e+r)%4);if(!ws.includes(OPP(rv.d)))return false;
    if(ws.length===2){const nd=ws.find(e=>e!==OPP(rv.d));const turn=(nd-rv.d+4)%4;if(turn===2)return false;const lt=turn===1?1:turn===3?-1:0;if(lt&&lt===rv.lt)return false}}
  return shrOK(t,x,y)}
// the shrine rules (switch ex.sh): a shrine may touch no two priories, a priory no two shrines; an abbey counts as a priory
function hasM(t){return TSEG[t].some(s=>s.ty==='M')}
function shrOK(t,x,y){if(!G.ex.sh)return true;const isS=!!TT[t].shr,isP=!isS&&hasM(t);if(!isS&&!isP)return true;
  let nS=0,nP=0;const shN=[],prN=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const k=key(x+dx,y+dy),N=G.tiles[k];if(!N)continue;
    if(TT[N.t].shr){nS++;shN.push(k)}else if(hasM(N.t)){nP++;prN.push(k)}}
  if(isS&&nP>=2)return false;if(isP&&nS>=2)return false;
  // a placed shrine or priory next to the new tile may not get a second one of the other kind
  const around=(k,pred)=>{const [a,b]=unkey(k);let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(a+dx,b+dy)];if(N&&pred(N.t))n++}return n};
  if(isS&&prN.some(k=>around(k,u=>!!TT[u].shr)>=1))return false;
  if(isP&&shN.some(k=>around(k,u=>hasM(u)&&!TT[u].shr)>=1))return false;
  return true}
// the second river (switch r2): the index of the open end G.rvs[i] that a river tile at x,y with rotation r continues, or -1.
// Its river sides other than the entry face empty squares; each exit turns at most once the same way (memory lt per branch)
function rvFit(t,r,x,y){const ws=TT[t].V[0].map(e=>(e+r)%4);
  return G.rvs.findIndex(e=>{if(x!==e.x+DX[e.d]||y!==e.y+DY[e.d]||!ws.includes(OPP(e.d)))return false;
    // each exit faces an empty square that no other branch heads for
    if(ws.some(s=>s!==OPP(e.d)&&(G.tiles[key(x+DX[s],y+DY[s])]||G.rvs.some(q=>q!==e&&q.x+DX[q.d]===x+DX[s]&&q.y+DY[q.d]===y+DY[s]))))return false;
    return ws.every(s=>{if(s===OPP(e.d))return true;const turn=(s-e.d+4)%4,lt=turn===1?1:turn===3?-1:0;return turn!==2&&!(lt&&lt===e.lt)})})}
// the open ends after a river tile laid on end i: its entry end goes; each exit is a new end, with its own turn memory
function rvsLay(i,t,r,x,y){const e=G.rvs[i],ends=G.rvs.filter((_,j)=>j!==i);
  for(const s of TT[t].V[0].map(v=>(v+r)%4))if(s!==OPP(e.d)){const turn=(s-e.d+4)%4,lt=turn===1?1:turn===3?-1:0;ends.push({x,y,d:s,lt:TT[t].V[0].length>2?lt:lt||e.lt})}   // a fork: each branch's memory is its own turn
  G.rvs=ends.map(q=>({...q}));if(!G.rstack.length)G.rvs=[];   // no river tile left: the open ends stay as edges, nothing more is laid on them
  G.rv=G.rvs.length?{...G.rvs[0]}:null}
function riverTurn(t,r){const rv=G.rv;const ws=TT[t].V[0].map(e=>(e+r)%4);if(ws.length<2)return {nd:null,lt:0};const nd=ws.find(e=>e!==OPP(rv.d));const turn=(nd-rv.d+4)%4;return {nd,lt:turn===1?1:turn===3?-1:0}}
function legalPlacements(t){const o=[];const sym=symRots(t);for(const k in G.frontier){const [x,y]=unkey(k);for(const r of sym)if(canPlace(t,r,x,y))o.push({x,y,r})}return o}
// rotations that give a different tile (a straight road looks the same turned twice); all four for river tiles (the U-turn rule cares)
const SYMR=TT.map((d,t)=>{const seen=new Set(),o=[];for(let r=0;r<4;r++){const sig=JSON.stringify(TSEG[t].map(s=>s.e?s.e.map(e=>(e+r)%4).sort():s.h?s.h.map(h=>(h+2*r)%8).sort():'M'))+JSON.stringify([0,1,2,3].map(s=>edgeT(t,r,s)));if(d.V.length||!seen.has(sig)){seen.add(sig);o.push(r)}}return o});
function symRots(t){return SYMR[t]}
// ---------- turns ----------
function drawNext(){if(G.rstack.length&&!G.normT)return G.rstack.shift();if(G.lake!=null){const t=G.lake;G.lake=null;return t}if(G.stack.length)return G.stack.shift();return null}
function nextTile(){if(G.rstack.length&&!G.normT)return G.rstack[0];if(G.lake!=null)return G.lake;if(G.stack.length)return G.stack[0];return null}
function tilesLeft(){return G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0)+bazHeld().length}
function nextPlayer(first){const p=first?G.first||0:(G.cur.p+1)%G.np;startTurn(p,false)}
// a sprite still on the board pays its owner 1 point at the start of each of his turns
function spritePoint(p){if(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')){   // a sprite on an acrobat stack: 1 point for each acrobat of its owner there
    const seat=+G.spr.id.split(':')[2];const n=seat===p?acrOn(G.spr.k).filter(s=>s===p).length:0;
    if(n){const o=P(p);pay(p,n,'extra','sprite');lg(`${o.nm}’s sprite brings ${n} point${n>1?'s':''}.`,'good');fx('score',{r:-1,pts:n,win:[p],by:p,fs:[],extra:'sprite',k:G.spr.k})}
    return}
  if(G.spr&&G.spr.id){const sf=G.figs.find(f=>f.s+f.k+f.p===G.spr.id);if(sf&&sf.p===p){const o=P(p);pay(p,1,'extra','sprite');lg(`${o.nm}’s sprite brings 1 point.`,'good');fx('score',{r:find(sf.s),pts:1,win:[p],by:p,fs:[],extra:'sprite'})}}}
function startTurn(p,bonus){if(G.over)return;
  // a sprite still on the board pays its owner 1 point at the start of each of his turns
  if(!bonus)spritePoint(p);
  // with the abbey in hand and a hole on the board, the player first chooses: draw, or put the abbey on a hole
  if(G.ex.ab&&P(p).abbey&&nextTile()!=null&&holes().length){G.cur={p,t:null,bonus:!!bonus,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre';return}
  drawTurn(p,bonus)}
// the hills box: a hill tile in hand hides one unseen tile from the end of the stack (out of the game); none when the stack is empty
function hillTake(){if(!G.stack.length)return;G.under.push(G.stack.pop());lg('A tile is hidden under the hill. It is out of the game.','big')}
function drawTurn(p,bonus){let t;
  // the second river: the first tile of the pile that fits is drawn (R2_v, the last one, only when no other fits); when none fits, the pile leaves the game
  if(G.rvs&&G.rstack.length){const i=G.rstack.findIndex(q=>legalPlacements(q).length);
    if(i<0){lg('No river tile fits any open end. The rest of the river pile leaves the game.','bad');G.disc.push(...G.rstack);G.rstack=[];G.rvs=[];G.rv=null}
    else if(i>0)G.rstack.unshift(G.rstack.splice(i,1)[0])}
  while(true){t=drawNext();if(t==null){if(G.normT)G.normT=false;if((G.bazQ&&G.bazQ.length)||G.bazDue){turnsOver();return}finish(p);return}
    if(G.wyr&&TT[t].wyr&&G.wyr.at==null){G.wyr.aside.push(t);lg('The wyrm still sleeps. The tile is put aside; draw again.');continue}
    if(G.rules&&G.rules.noturn){const sr=symRots(t);G.fix={t,r:sr[rnd(sr.length)]}}
    if(legalPlacements(t).length||bridgePlacements(t,p,false).length){if(G.normT)G.normT=false;break}
    if(isRiver(t)&&G.rstack.length&&G.rstack.some(x=>x!==t)){G.rstack.push(t);lg(`The river tile “${TT[t].n}” fits nowhere yet. It goes back in the river pile.`);continue}
    G.disc.push(t);G.stats.discards++;lg(`“${TT[t].n}” fits nowhere. It is set aside and you draw again.`,'bad');fx('discard')}
  if(G.ex.hi&&TT[t].hill)hillTake();G.turn++;G.cur={p,t,bonus:!!bonus,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='place';
  if(G.whl&&TT[t].whl)wheelTurn(p,TT[t].whl);
  if(!G.halfway&&tilesLeft()<=Math.floor(G.total/2)){G.halfway=true;storyBeat('half')}
  lg(`${P(p).nm} draws “${TT[t].n}”${bonus?' (extra turn)':''}.`,'turn');fx('turn',p);if(G.ex.ri&&TT[t].rise)riseDo(t,p)}
function doPlace(m){const c=G.cur,p=P(c.p),t=c.t;const wasRv=isRiver(t)&&G.rv&&!G.rvs?riverTurn(t,m.r):null;const rvI=G.rvs&&isRiver(t)?rvFit(t,m.r,m.x,m.y):-1;
  // a bridge with the placement: on a neighbour it comes first (the new tile is not linked to it yet); on the new tile right after place()
  const bk=m.b?m.b[0]:null,onNb=bk!==null&&bk!==key(m.x,m.y);
  if(onNb)doBridge({k:bk,a:m.b[1]});
  place(t,m.r,m.x,m.y);c.k=key(m.x,m.y);G.step='fig';if(G.fv&&TT[t].fev)fevLaid(c.k);
  if(G.ex.wr)roseLaid(t,m.r,m.x,m.y,c.p);
  if(m.b&&!onNb)doBridge({k:bk,a:m.b[1]});
  if(G.wyr&&TT[t].vol){G.wyr.at=c.k;if(G.wyr.aside.length){G.stack=shuffle(G.stack.concat(G.wyr.aside));G.wyr.aside=[]}lg('The wyrm wakes on the fire hill.','big');fx('wyrm',c.k)}
  if(wasRv){if(TT[t].V[0].length===1)G.rv=null;else G.rv={x:m.x,y:m.y,d:wasRv.nd,lt:wasRv.lt||G.rv.lt}}
  if(rvI>=0)rvsLay(rvI,t,m.r,m.x,m.y);
  // the lake of the second river (R2_v): the seat that laid it takes one more turn at once, with a normal tile (once: the flag bonusEarned is set here only)
  if(G.ex.r2&&TT[t].set==='r2'&&TT[t].vol&&G.stack.length){c.bonusEarned=true;G.normT=true;lg(`${p.nm} takes another turn at once, with a normal tile.`,'good')}
  if(TT[t].lake){lg('The river ends at the pond. Normal tiles come next.','big')}
  lg(`${p.nm} places “${TT[t].n}”.`);fx('place',c.k);
  // a bazaar tile drawn from the stack starts an auction once the turns are over (see turnsOver)
  if(TT[t].baz&&!c.auct)G.bazDue={p:c.p};
  // mason: does this tile extend the road/town that holds my mason?
  if(G.ex.tb&&(!c.bonus||c.msgT)){const b=G.figs.find(f=>f.p===c.p&&f.k==='bld');if(b){const T=G.tiles[c.k];const br=find(b.s);if(TSEG[t].some((s,i)=>(s.ty==='C'||s.ty==='R')&&find(T.s0+i)===br)){c.bonusEarned=true;lg(`${p.nm}’s mason earns an extra turn after this one.`,'good')}}}
  // the circus box: a circus tile laid after the first one is scored at the end of the turn (see endTurn); the first one puts the tent down
  if(G.cir&&TT[t].cir){if(G.cir.at==null&&!G.cir.out.length)moveTent(c.k);else if(G.cir.at!=null)c.circ=c.k}   // the first one: the tent; a later one: scored at the end of the turn (endTurn)
  preFig()}
// the wind roses (switch ex.wr): a full rose (flag 5) laid becomes G.rose with its own turn r. A quarter tile (flag 0 NW, 1 NE, 2 SE, 3 SW)
// laid in its own quarter pays its placer 3 at once. The offset from the rose is turned back by the rose's r quarter turns; the row and column count for both quarters.
const inQuarter=(k,dx,dy)=>k===0?dx<=0&&dy<=0:k===1?dx>=0&&dy<=0:k===2?dx>=0&&dy>=0:dx<=0&&dy>=0;
function roseLaid(t,r,x,y,p){if(TT[t].rose===5){G.rose={k:5,r,x,y};return}
  const R=G.rose;if(!R||TT[t].rose==null||TT[t].rose>3)return;
  let dx=x-R.x,dy=y-R.y;for(let i=0;i<R.r;i++){const z=dx;dx=dy;dy=-z}   // one quarter turn back per step
  if(!inQuarter(TT[t].rose,dx,dy))return;
  const o=P(p);pay(p,3,'extra','rose');lg(`${o.nm} lays “${TT[t].n}” in its own quarter of the wind rose: 3 points.`,'good');fx('score',{r:-1,pts:3,win:[p],by:p,fs:[],extra:'rose',k:key(x,y)})}
// the questions before the figure step, asked one after the other (flags c.goldDone; the mage and robber switches do not exist here).
// With no switch on it is the figure step alone: G.step='fig', or finishTurn when no figure can be placed.
function preFig(){const c=G.cur;
  if(G.ex.gi&&c.k&&c.giftDone==null){c.giftDone=1;giftCheck(c)}
  if(G.ex.tr&&c.k&&G.tiles[c.k])trInit(c.k);
  if(G.ex.go&&c.goldDone==null){c.goldDone=1;
    // one bar goes on the new tile by itself; the second is chosen by the seat among the placed tiles round it (step 'gold')
    if(G.goldLeft>0)goldPut(c.k);
    if(G.goldLeft>0&&goldCands(c.k).length){G.step='gold';return}}
  if(G.ex.go)c.goldDone=2;
  if(mageAsk())return;
  if(robAsk())return;
  figStep()}
// the figure step: asked after the questions above; no figure to place ends the turn
function figStep(){const c=G.cur;G.step='fig';if(fevNew()||!figMoves(c.p).some(x=>x.act!=='skip'))finishTurn()}
// the gold step (switch go): the bars sit on tiles; G.gold[key]=bars there, G.goldLeft=bars still in the supply
function goldCands(k){return ciNine(k).filter(q=>q!==k&&G.tiles[q])}
function goldPut(k){G.gold[k]=(G.gold[k]||0)+1;G.goldLeft--}
function doGold(m){const c=G.cur;goldPut(m.k);c.goldDone=2;lg(`${P(c.p).nm} puts a bar on “${TT[G.tiles[m.k].t].n}”.`);fx('gold',m.k);preFig()}
// the bars of the turn's finished features go to their winners: each feature's bars are shared round in turn order from the active seat, one bar at a time
function goldShare(c){const L=c.gl||[];c.gl=null;if(!L.length)return;
  // seats in turn order from the active one; each in turn takes one bar from a finished feature of his on the map; repeat until no bar is left to take
  const seats=[];for(let i=0;i<G.np;i++)seats.push((c.p+i)%G.np);
  const bars=f=>f.ks.reduce((a,k)=>a+(G.gold[k]||0),0);
  let took=true;while(took){took=false;
    for(const s of seats){const f=L.find(e=>e.win.includes(s)&&bars(e)>0);if(!f)continue;
      const k=f.ks.find(q=>G.gold[q]>0);G.gold[k]--;if(!G.gold[k])delete G.gold[k];P(s).bars++;took=true;
      lg(`${P(s).nm} takes a bar from the finished feature.`,'good')}}}
// the final scoring of the bars: 1-3 bars pay 1 each, 4-6 pay 2 each, 7-9 pay 3 each, 10 and more pay 4 each
function goldPts(b){const r=b>=10?4:b>=7?3:b>=4?2:1;return b*r}
// ---------- the mage and the witch (switch mg) ----------
// two neutral figures, not in G.figs and not any seat's: G.mag.m / G.mag.w hold their global segment (null: off the map).
// Only unfinished roads and towns take them. The mage pays 1 per tile of a road or town, the witch half the tiles (rounded up).
const MAGN={m:'mage',w:'witch'};
const magRoot=w=>{const s=G.mag&&G.mag[w];return s==null?null:find(s)};
const magOn=r=>['m','w'].filter(w=>magRoot(w)===r);
const magJoined=()=>!!G.mag&&G.mag.m!=null&&G.mag.w!=null&&magRoot('m')===magRoot('w');
// the places of one figure: the smallest global segment of each unfinished road or town root; not the root it stands on, not the root of the other one
function magCands(w){const own=magRoot(w),other=magRoot(w==='m'?'w':'m'),o=[],seen=new Set();
  for(let g=0;g<G.par.length;g++){const r=find(g);if(seen.has(r))continue;seen.add(r);const F=G.fd[r];if(!F||F.done||(F.ty!=='C'&&F.ty!=='R'))continue;if(r===own||r===other)continue;o.push({act:'mage',w,s:g})}
  return o}
// the step's moves: a put or move of either figure; with none of those, a figure on the map goes off it; no figure on the map: no step
function mageMoves(){const o=[...magCands('m'),...magCands('w')];if(o.length)return o;
  return ['m','w'].filter(w=>G.mag[w]!=null).map(w=>({act:'mage',w,s:-1}))}
// asked once a turn, after the gold step and before the figure step: the tile is a mage tile, or it joins the mage and the witch (see preFig, doAbbey)
function mageAsk(){const c=G.cur;if(!G.mag||c.mageDone!=null)return false;c.mageDone=1;
  if(!(TT[G.tiles[c.k].t].mag||magJoined()))return false;
  if(!mageMoves().length)return false;G.step='mage';lg(`${P(c.p).nm} must put or move the mage or the witch.`,'big');return true}
function doMage(m){const c=G.cur,p=P(c.p),was=G.mag[m.w]!=null,old=was?magRoot(m.w):null;
  if(m.s<0){G.mag[m.w]=null;lg(`${p.nm} takes the ${MAGN[m.w]} off the map.`,'bad');fx('home',old)}
  else{G.mag[m.w]=m.s;lg(`${p.nm} ${was?'moves':'puts'} the ${MAGN[m.w]} on the ${FEAT[G.fd[find(m.s)].ty]}.`,'good');fx('fig',G.sk[m.s])}
  if(robAsk())return;figStep()}
// the points of a road or town with the mage (1 more per tile) or the witch (half of its points, rounded up); an unfinished tavern road or basilica town pays 0, so 1 per tile with the mage and 0 with the witch
function magPts(pts,F,on){for(const w of on)pts=w==='m'?pts+F.tiles.length:Math.ceil(pts/2);return pts}
// the figures on the road or town r leave the map (after they have been paid, or with no winner)
function magLeave(r){for(const w of magOn(r))G.mag[w]=null}
function figMoves(pi){const c=G.cur,p=P(pi),T=G.tiles[c.k],o=[{act:'skip'}];if(!T)return o;
  // tunnels (switch tu): once a turn, a token goes on any unclaimed mouth on the map; it does not end the step (see doTun)
  if(G.ex.tu&&!c.tund&&p.tun>0)for(const m of tunMouths())o.push({act:'tun',k:m.k,l:m.l});
  if(G.whl&&!c.figPlaced&&!c.ph)crownMoves(pi,o);
  if(G.ex.ph&&c.ph){phMoves(pi,T,o);return o}const nf=G.rules&&G.rules.nofield;
  const ab=abbotOut(pi);if(ab!=null)o.push({act:'abb'});
  if(!TT[T.t].vol)segsOf(T.t).forEach((s,i)=>{const root=find(T.s0+i),fs=figsIn(root);
     // the shepherd (hills box): a field with no other shepherd; he is no follower, so he may share a field with anything but a shepherd; nofield does not stop him
     if(s.ty==='F'&&p.sup.shp>0&&!fs.some(f=>f.k==='shp'))o.push({act:'fig',k:'shp',l:i});
     if(nf&&s.ty==='F')return;
     const blk=fs.filter(f=>f.k!=='shp');   // a shepherd on a field does not block a farmer
     if(!fs.length&&p.sup.abb>0&&(s.ty==='G'||s.ty==='M'))o.push({act:'fig',k:'abb',l:i});
      if(!blk.length&&s.ty!=='G'){if(p.sup.f>0)o.push({act:'fig',k:'f',l:i});if(p.sup.big>0)o.push({act:'fig',k:'big',l:i});if(p.sup.shw>0)o.push({act:'fig',k:'shw',l:i});if(p.sup.ph>0)o.push({act:'fig',k:'ph',l:i})}
     // the reeve stands in a town of the new tile, only where no follower is
      if(s.ty==='C'&&!fs.some(f=>isFol(f.k))&&p.sup.may>0)o.push({act:'fig',k:'may',l:i});
      if(!fs.some(f=>isFol(f.k))&&p.sup.car>0&&(s.ty==='R'||s.ty==='C'||s.ty==='M'))o.push({act:'fig',k:'car',l:i});
     const mine=fs.some(f=>f.p===pi&&isFol(f.k));
    if(mine&&(s.ty==='C'||s.ty==='R')&&p.sup.bld>0)o.push({act:'fig',k:'bld',l:i});
    if(mine&&s.ty==='F'&&p.sup.pig>0)o.push({act:'fig',k:'pig',l:i})});
  // the abbey (switch mo or m2): a follower on the priory of an abbey tile may also lie down as an abbot (ab:1 beside each such move)
  const n0=o.length;for(let i=0;i<n0;i++){const m=o[i];if(m.act==='fig'&&TT[T.t].mona&&abbeyOn()&&TSEG[T.t][m.l].ty==='M')o.push({...m,ab:1})}
  // the granary: at a corner of four placed tiles whose eight halves next to it are fields
  if(G.ex.ab&&!nf&&p.sup.brn>0)barnCorners(c.k).forEach(q=>o.push({act:'barn',x:q.x,y:q.y}));
  // little buildings (switch lb): a house of one of the seat's buildings is the figure of the turn (see doHouse)
  if(G.ex.lb)for(const b of ['h','t','s'])if(p.bld[b]>0)o.push({act:'house',b});
  if(G.wyr)wyrFigMoves(pi,T,o);
  if(G.tow)towFigMoves(pi,o);
  if(G.acr)acroFigMoves(pi,o);
  // the glider (switch fl): a glider tile sends one figure of mine flying in its flag direction; see doFly
  if(G.ex.fl&&TT[T.t].dir!=null)for(const k of ['f','big','shw','ph','may'])if(p.sup[k]>0)o.push({act:'fly',k});
  // the bridge of choice: once per turn, on the new tile or a neighbour; it does not end the turn
  if(G.ex.sp&&!c.bridged&&p.brg>0){const [x,y]=unkey(c.k);for(const k of [c.k,key(x-1,y),key(x+1,y),key(x,y-1),key(x,y+1)])for(const a of [0,1])if(canBridge(k,a))o.push({act:'bridge',k,a})}
  // the siege (switch sg or sk): once a turn a follower in a besieged town may slip out, if a priory, shrine or abbey stands round a siege tile (see doEsc); it does not end the turn
  if(!c.esc)for(const f of G.figs){if(f.p!==pi||!isFol(f.k))continue;const r=find(f.s),F=G.fd[r];if(!F||F.ty!=='C'||!F.sg||F.done)continue;if(escOpen(r))o.push({act:'esc',s:f.s,k:f.k})}
  // the festival (switch fe): every own figure on the map but a granary may be sent home; that is the figure of the turn (see doBack)
  if(TT[T.t].fes)for(const f of G.figs)if(f.p===pi&&f.k!=='brn')o.push({act:'back',s:f.s,k:f.k});
  if(G.ex.ri)riMoves(pi,T,o);
  return o}
// a besieged town may be left when a priory, shrine or abbey stands on one of the eight squares round one of its siege tiles
function escOpen(r){const F=G.fd[r];for(const k of F.tiles){const T=G.tiles[k];if(!TT[T.t].siege)continue;const [x,y]=unkey(k);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(N&&hasM(N.t))return true}}
  return false}
// the escape: the follower goes home without points; the step stays 'fig' (no figure of the turn)
function doEsc(m){const c=G.cur,p=P(c.p);const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);
  sprGone(f);
  c.esc=1;lg(`${p.nm}’s ${FIGN[f.k]} slips out of the besieged town and goes home.`,'good');fx('esc',{p:c.p});sendHome([f])}
// the festival: a figure of mine goes home from the map, without points; it is the figure of the turn
function doBack(m){const c=G.cur,p=P(c.p);const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);
  sprGone(f);
  lg(`${p.nm}’s ${FIGN[f.k]} goes home for the festival.`,'big');fx('back',{p:c.p});sendHome([f]);finishTurn()}
// little buildings (switch lb): the house takes the figure step; the building stays on the tile
function doHouse(m){const c=G.cur,p=P(c.p);p.bld[m.b]--;(G.bl[c.k]=G.bl[c.k]||[]).push(m.b);c.figPlaced={k:'house'};
  lg(`${p.nm} builds a ${m.b} house on the tile.`);fx('house',{k:c.k,b:m.b,p:c.p});finishTurn()}
// the points of the buildings on these tiles: 1 each (h 2, t 3, s 1 with the rule bigbl)
function houseSum(keys){if(!G.bl)return 0;const W=G.rules&&G.rules.bigbl?{h:2,t:3,s:1}:null;let n=0;for(const k of keys)for(const b of G.bl[k]||[])n+=W?W[b]:1;return n}
// the tiles of a feature for its buildings: a town or road its tiles, a priory or garden the 3x3 square round it
function houseKeys(F){if(F.ty==='M'||F.ty==='G'){const o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)o.push(key(F.x+dx,F.y+dy));return o}return F.tiles}
// a bridge over a field: the tile k gets the bridge kind on world axis a (0 north-south, 1 east-west)
function canBridge(k,a){const T=G.tiles[k];if(!T||TT[T.t].br||isRiver(T.t))return false;if(acrOn(k).length)return false;const d=TT[T.t],la=(a-T.r+4)%2;
  if(!BRV[T.t+'~'+la]||d.e[la]!=='F'||d.e[la+2]!=='F')return false;
  const [x,y]=unkey(k);for(const s of [a,a+2]){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N&&edgeT(N.t,N.r,OPP(s))!=='R')return false}
  return true}
// bridge while placing (switch ex.sp): the tile fails only where a road meets a field, and ONE bridge cures it.
// The bridge goes on the new tile or on the neighbour it touches. Gives {x,y,r,b:[key of the bridged tile, axis]}.
function bridgePlacements(t,pi,bridged){const o=[];
  if(!G.ex.sp||bridged||isRiver(t)||!(P(pi).brg>0))return o;
  for(const fk in G.frontier){const [x,y]=unkey(fk);if(G.tiles[fk])continue;
    for(const r of symRots(t)){
      if(G.fix&&G.fix.t===t&&r!==G.fix.r)continue;
      if(canPlace(t,r,x,y))continue;
      // every touching side must be road against field: any other mismatch cannot be cured by a bridge
      let fine=true,nb=0;
      for(let s=0;s<4&&fine;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;nb++;const a=edgeT(t,r,s),b=edgeT(N.t,N.r,OPP(s));
        if(a!==b&&a!=='A'&&b!=='A'&&!((a==='R'&&b==='F')||(a==='F'&&b==='R')))fine=false}
      if(!fine||!nb)continue;
      // a) the bridge on the new tile, along either axis (canPlace checks the ends and every touching side after it)
      for(let a=0;a<2;a++){const bt=brKind(t,(a-r+4)%2);if(bt!=null&&canPlace(bt,r,x,y))o.push({x,y,r,b:[fk,a]})}
      // b) the bridge on the one neighbour whose field faces my road: its axis runs through that side
      for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];
        if(!N||edgeT(t,r,s)!=='R'||edgeT(N.t,N.r,OPP(s))!=='F')continue;
        const a=s%2;if(!canBridge(nk,a))continue;
        const saved=N.t;N.t=brKind(N.t,(a-N.r+4)%2);const ok=canPlace(t,r,x,y);N.t=saved;
        if(ok)o.push({x,y,r,b:[nk,a]})}}}
  return o}
function doBridge(m){const c=G.cur,p=P(c.p),T=G.tiles[m.k],[x,y]=unkey(m.k);const la=(m.a-T.r+4)%2,n=segsOf(T.t).length;
  T.t=brKind(T.t,la);p.brg--;c.bridged=1;(c.br=c.br||[]).push(m.k);
  G.fd[T.s0+n]=initFd(T.t,T.r,n,x,y);
  // both ends: a placed neighbour's road on that side joins the bridge road, as place() does
  for(const s of [m.a,(m.a+2)%4]){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;const b=N.s0+SIDESEG[N.t][(OPP(s)-N.r+4)%4];
    const root=merge(T.s0+n,b);const e1=m.k+','+s,e2=key(x+DX[s],y+DY[s])+','+OPP(s);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==e1&&e!==e2)}
  lg(`${p.nm} lays a bridge over the field.`,'good');fx('bridge',{k:m.k,a:m.a})}
// ---------- tunnels (switch ex.tu) ----------
// A tunnel tile's flag tun names the tile-local sides whose road ends at a tunnel mouth; each such road segment has one more open edge,
// the pseudo edge k+',m'+local segment, which faces no square. A mouth is claimed by a token (G.tun['k,l']=seat). The second token of one seat
// (tokens go in pairs: 1st+2nd, 3rd+4th) joins its two mouths: both pseudo edges go and the two roads merge (G.tunJ keeps the joins).
// A token is an extra move of the figure step, once a turn (c.tund); it does not end the step. Scoring: scoreAfter looks at the roads joined (c.tunS).
const mouthOf=m=>{const p=m.split(',');return [p[0]+','+p[1],+p[2]]};   // 'x,y,l' -> ['x,y', l]
const tunPseudo=(k,i)=>k+',m'+i;
const tunSeg=m=>{const [k,l]=mouthOf(m);return G.tiles[k].s0+l};
const tunJoined=(k,i)=>{const m=k+','+i;return (G.tunJ||[]).some(([a,b])=>a===m||b===m)};
const tunE=e=>e.indexOf(',m')>=0;   // a pseudo edge: it faces no square
// the unclaimed mouths on the map: {k,l} for each tunnel road segment of a placed tile that no token has claimed
function tunMouths(){const o=[];for(const k of G.order){const T=G.tiles[k];for(const l of tunL(T.t))if(G.tun[k+','+l]==null)o.push({k,l})}return o}
// a token: the mouth is claimed for the seat; the seat's second token joins its open mouth with this one
function doTun(m){const c=G.cur,p=P(c.p),seat=c.p,mk=m.k+','+m.l;c.tund=1;p.tun--;G.tun[mk]=seat;
  if(G.tunq[seat]==null){G.tunq[seat]=mk;lg(`${p.nm} lays a tunnel token at a mouth.`,'good');return}
  const a=G.tunq[seat];G.tunq[seat]=null;G.tunJ.push([a,mk]);
  const [ka,la]=mouthOf(a),sa=G.tiles[ka].s0+la,sb=G.tiles[m.k].s0+m.l;
  const root=find(sa)===find(sb)?find(sa):merge(sa,sb);
  const pa=tunPseudo(ka,la),pb=tunPseudo(m.k,m.l);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==pa&&e!==pb);
  (c.tunS=c.tunS||[]).push(sa,sb);
  lg(`${p.nm}’s two tunnel tokens join the roads: they are one road now.`,'good')}
// the corners of four placed tiles that the tile k closes: each with its four parts [{k,seg:[global field segments]}]; a granary is allowed only where every part is field and no field there holds a granary
function barnCorners(k){const [x,y]=unkey(k),o=[];
  for(const cx of [x,x+1])for(const cy of [y,y+1]){
    const got=[[cx-1,cy-1,3,4],[cx,cy-1,5,6],[cx-1,cy,1,2],[cx,cy,7,0]].map(([px,py,A,B])=>{const pk=key(px,py),T=G.tiles[pk];if(!T)return null;
      const la=(A-2*T.r+8)%8,lb=(B-2*T.r+8)%8,ia=HALFSEG[T.t][la],ib=HALFSEG[T.t][lb];
      if(ia<0||ib<0)return null;   // both halves next to the corner must be field
      return {k:pk,seg:[T.s0+ia,T.s0+ib]}});
    if(got.some(q=>!q))continue;
    const roots=new Set();for(const q of got)for(const s of q.seg)roots.add(find(s));
    if(G.figs.some(f=>f.k==='brn'&&roots.has(find(f.s))))continue;
    o.push({x:cx,y:cy,parts:got})}
  return o}
// the granary stands on the field of the new tile at the corner; a granary never moves
function doBarn(m){const c=G.cur,p=P(c.p);const q=barnCorners(c.k).find(z=>z.x===m.x&&z.y===m.y);const mine=q.parts.find(z=>z.k===c.k);const s=mine.seg[0];
  p.sup.brn--;G.figs.push({p:c.p,k:'brn',s,x:m.x,y:m.y});c.barn=s;c.figPlaced={k:'brn',s};
  lg(`${p.nm} builds a granary at a corner of four fields.`,'good');fx('fig',c.k);finishTurn()}
// the wyrm's extra choices: a lady calls a follower home, a follower steps through the magic gate, a follower becomes the sprite
function wyrFigMoves(pi,T,o){const p=P(pi);
  const li=TT[T.t].lady;if(li!=null){const root=find(T.s0+li);for(const f of figsIn(root))if(isFol(f.k))o.push({act:'lady',s:f.s,k:f.k,p:f.p})}
  if(TT[T.t].gate){const occ=new Set(G.figs.filter(f=>f.k!=='shp').map(f=>find(f.s)));const nf=G.rules&&G.rules.nofield;   // a shepherd does not block the gate
    for(const q of G.order){if(q===G.cur.k||q===G.wyr.at||TT[G.tiles[q].t].cap)continue;const N=G.tiles[q];
      segsOf(N.t).forEach((s,i)=>{const sg=N.s0+i,r=find(sg),F=G.fd[r];
        if(F.done||occ.has(r)||(nf&&s.ty==='F'))return;
        if(p.sup.f>0&&s.ty!=='G')o.push({act:'gate',k:'f',s:sg});
         if(p.sup.big>0&&s.ty!=='G')o.push({act:'gate',k:'big',s:sg});
         if(p.sup.shw>0&&s.ty!=='G')o.push({act:'gate',k:'shw',s:sg});
         if(p.sup.ph>0&&s.ty!=='G')o.push({act:'gate',k:'ph',s:sg});
         if(p.sup.abb>0&&(s.ty==='M'||s.ty==='G'))o.push({act:'gate',k:'abb',s:sg});
          if(p.sup.may>0&&s.ty==='C')o.push({act:'gate',k:'may',s:sg});
         if(p.sup.car>0&&(s.ty==='R'||s.ty==='C'||s.ty==='M'))o.push({act:'gate',k:'car',s:sg})})}}
  for(const f of G.figs)if(f.p===pi&&isFol(f.k)){const id=''+f.s+f.k+f.p;if(!(G.spr&&G.spr.id===id))o.push({act:'spr',s:f.s,k:f.k})}}
// my abbot may come home early, on a turn in which I place no figure: it scores 1 for its tile and 1 for each neighbour there is now.
// Not when this very tile finishes its ring: then it scores 9 by itself.
function abbotOut(pi){const f=G.figs.find(q=>q.p===pi&&q.k==='abb');if(!f)return null;const r=find(f.s),F=G.fd[r];return nbrCount(F.x,F.y)<9?r:null}
function doAbbot(){const c=G.cur,p=P(c.p),r=abbotOut(c.p),F=G.fd[r],pts=nbrCount(F.x,F.y),fs=figsIn(r);pay(c.p,pts,'priory','abbot');
  lg(`${p.nm} takes the abbot back from the ${FEAT[F.ty]}: ${pts} points.`,'good');fx('score',{r,pts,win:[c.p],by:c.p,fs:fs.map(f=>[f.p,f.k]),early:1});
  for(const f of fs){if(G.spr&&G.spr.id===''+f.s+f.k+f.p)G.spr.id=null;P(f.p).sup[f.k]++;G.figs.splice(G.figs.indexOf(f),1)}fx('home',r);G.stats.scored['abbot-early']=(G.stats.scored['abbot-early']||0)+1;c.scored.push({r,pts,win:[c.p],ty:F.ty});finishTurn()}
function figsIn(root){return G.figs.filter(f=>find(f.s)===root)}
function isFol(k){return k==='f'||k==='big'||k==='abb'||k==='may'||k==='car'||k==='shw'||k==='ph'}
// figures in the list go home; then masons and hogs left on the same roots without a follower of their owner go home too
function sendHome(list){const roots=new Set(list.map(f=>find(f.s)));for(const f of list){sprGone(f);P(f.p).sup[f.k]++;shepHome(f);G.figs.splice(G.figs.indexOf(f),1)}
  for(const r of roots)for(const g of figsIn(r).slice()){if(g.k!=='bld'&&g.k!=='pig')continue;if(figsIn(r).some(q=>q.p===g.p&&isFol(q.k)))continue;P(g.p).sup[g.k]++;G.figs.splice(G.figs.indexOf(g),1)}}
// the abbey switches (mo, m2): an abbot is a follower lying on an abbey's priory (f.ab=1); he never finishes it, see abbotPts
function abbeyOn(){return !!(G.ex.mo||G.ex.m2)}
function abbotAt(k){return G.figs.some(q=>q.ab&&G.sk[q.s]===k)}
// the abbot's points at the end: 1 for the abbey tile and 1 for each tile in the four straight lines up to the first empty square
function abbotPts(x,y){let n=1;for(let s=0;s<4;s++)for(let j=1;G.tiles[key(x+DX[s]*j,y+DY[s]*j)];j++)n++;return n}
function doFig(m){const c=G.cur,p=P(c.p),T=G.tiles[c.k];const s=TSEG[T.t][m.l];p.sup[m.k]--;const f={p:c.p,k:m.k,s:T.s0+m.l};if(m.ab)f.ab=1;if(m.k==='shp')f.sh=[];if(m.pr){f.pr=1;riCharge(c.p,4)}G.figs.push(f);c.figPlaced={k:m.k,l:m.l};if(G.ex.ph&&m.k==='ph')c.ph=1;
  lg(m.ab?`${p.nm} lies down as an abbot on the monastery.`:`${p.nm} puts ${m.k==='abb'?'an':'a'} ${m.k==='f'?ROLE[s.ty]:FIGN[m.k]+(m.k==='big'?' ('+ROLE[s.ty]+')':'')} on the ${FEAT[s.ty]}.`);fx('fig',c.k);
  if(m.k==='shp')drawSheep(f,c.k);
  finishTurn()}
// the hills box: a shepherd put down draws one token from the sheep bag at random. A sheep joins his flock (f.sh); the wolf goes back in the bag and the shepherd goes home.
function drawSheep(f,k){if(!G.bag||!G.bag.length)return;const n=G.bag.splice(rnd(G.bag.length),1)[0];
  if(n===0){G.bag.push(0);lg(`${P(f.p).nm}’s shepherd meets the wolf and goes home.`,'bad');fx('flock',{p:f.p,k,n});sendHome([f]);return}
  f.sh.push(n);lg(`${P(f.p).nm}’s shepherd brings in ${n} sheep.`,'good');fx('flock',{p:f.p,k,n})}
// a figure that goes home gives its sheep tokens back to the bag, so f.sh is empty
function shepHome(f){if(f.sh&&f.sh.length){G.bag.push(...f.sh);f.sh=[]}}
// the hills box: the shepherd's flock. The roots of the fields a tile has; the shepherds standing on a field root
function fieldRoots(k){const T=G.tiles[k],o=[];segsOf(T.t).forEach((s,i)=>{if(s.ty==='F'){const r=find(T.s0+i);if(!o.includes(r))o.push(r)}});return o}
function shepOf(r){return figsIn(r).filter(f=>f.k==='shp')}
// a field is open while one of its half edges looks at an empty square (checked over every placed tile)
function fieldOpen(r){for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k),S=segsOf(T.t);
  for(let hh=0;hh<8;hh++){const li=HALFSEG[T.t][(hh-2*T.r+8)%8];if(li<0||!S[li]||S[li].ty!=='F'||find(T.s0+li)!==r)continue;
    if(!G.tiles[key(x+DX[hh>>1],y+DY[hh>>1])])return true}}
  return false}
// the flock draw: a sheep joins the shepherd's flock; the wolf sends every shepherd of the field home, the tokens go back into the bag
function flockDraw(f,r){if(!G.bag.length){lg('The sheep bag is empty. Nothing is drawn.');return}
  const n=G.bag.splice(rnd(G.bag.length),1)[0];
  if(n===0){G.bag.push(0);lg(`The wolf comes to the flock: the shepherds of the field go home.`,'bad');fx('flock',{p:f.p,k:G.sk[f.s],n});sendHome(shepOf(r));return}
  f.sh.push(n);lg(`${P(f.p).nm}’s shepherd brings in ${n} sheep.`,'good');fx('flock',{p:f.p,k:G.sk[f.s],n})}
// drive home: the sum of all tokens of the field's shepherds is paid to each shepherd's owner; the tokens go back into the bag, the shepherds go home
function flockHome(r,by){const shs=shepOf(r);const sum=shs.reduce((a,f)=>a+(f.sh||[]).reduce((b,n)=>b+n,0),0);const owners=[...new Set(shs.map(f=>f.p))];
  if(sum>0)for(const p of owners)pay(p,sum,'field','flock');
  lg(sum>0?`The flock is driven home: ${owners.map(p=>P(p).nm).join(' and ')} score ${sum} each.`:'The shepherds drive their flock home. No sheep.','good');
  if(sum>0)fx('score',{r,pts:sum,win:owners,by,fs:[],extra:'flock'});
  sendHome(shs);fx('home',r)}
// a field whose border is closed drives home by itself (only fields with a shepherd are looked at)
function flockClosed(){for(const r of [...new Set(G.figs.filter(f=>f.k==='shp').map(f=>find(f.s)))]){if(!shepOf(r).length)continue;if(!fieldOpen(r))flockHome(r,G.cur.p)}}
function doFlock(m){const c=G.cur,f=G.figs.find(q=>q.p===c.p&&q.k==='shp'),r=find(f.s);G.step=null;
  if(m.go)flockDraw(f,r);else flockHome(r,c.p);
  finishTurn()}
// the glider (switch fl): the flag direction of the tile k as unit steps (0 north, clockwise in 45 degree steps); a turned tile adds 2 per quarter turn
const FLYV=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
// the landing places n steps out in the flag direction: the road, town or priory segments of that square's tile whose feature is unfinished
// (roads and towns still have an open edge, priories have a neighbour square free). Never a field; a reeve only lands in a town. One place per feature.
function flyCands(k,n,kind){const T=G.tiles[k],[x,y]=unkey(k),d=(TT[T.t].dir+2*T.r)%8,v=FLYV[d];const N=G.tiles[key(x+n*v[0],y+n*v[1])];if(!N||TT[N.t].cap)return [];
  const o=[],seen=new Set();
  segsOf(N.t).forEach((s,i)=>{if(s.ty!=='R'&&s.ty!=='C'&&s.ty!=='M')return;if(kind==='may'&&s.ty!=='C')return;
    const gs=N.s0+i,r=find(gs),F=G.fd[r];if(!F||F.done||seen.has(r))return;
    if(s.ty==='M'){if(nbrCount(F.x,F.y)>=9)return}else if(!F.oe||!F.oe.length)return;
    seen.add(r);o.push({s:gs})});
  return o}
// the glider flies: a figure of the kind comes off the supply only when it lands (so a flight that finds no place leaves the supply as it was)
function doFly(m){const c=G.cur,p=P(c.p);const n=1+Math.floor(rnd(6)/2);c.roll=n;c.fly={k:m.k};
  fx('fly',{k:c.k,n});const L=flyCands(c.k,n,m.k);
  if(!L.length){lg(`${p.nm}’s ${FIGN[m.k]} flies ${n} step${n>1?'s':''} and finds no place to land. It goes home.`,'bad');c.fly=null;G.step='fig';finishTurn();return}
  if(L.length===1){flyLand(L[0].s);return}
  G.step='land';lg(`${p.nm}’s ${FIGN[m.k]} flies ${n} step${n>1?'s':''}. Several places to land.`,'big')}
// the flying figure lands on the segment s (a global segment number); the figure step is over
function flyLand(s){const c=G.cur,p=P(c.p),k=c.fly.k;p.sup[k]--;G.figs.push({p:c.p,k,s});c.figPlaced={k,s};c.fly=null;
  lg(`${p.nm}’s ${FIGN[k]} lands on the ${FEAT[TSEG[G.tiles[G.sk[s]].t][G.sl[s]].ty]}.`);fx('fig',G.sk[s]);G.step='fig';finishTurn()}
// wyrm-era choices: the lady calls a follower home; a follower steps through the magic gate; a follower becomes the sprite
function doLady(m){const c=G.cur;if(G.ex.ph)c.lady=1;const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p),o=P(f.p);
  lg(`${P(c.p).nm} lets the lady call ${f.p===c.p?'an own knight':'a knight of '+o.nm} home.`,'good');fx('ladyhome',{k:G.sk[f.s],fs:[[f.p,f.k]]});
  sprGone(f);sendHome([f]);finishTurn()}
function doGate(m){if(G.ex.ph)G.cur.gated=1;if(m.ac!=null){const c=G.cur,p=P(c.p);p.sup.f--;(G.acr[m.ac]=G.acr[m.ac]||[]).push(c.p);c.figPlaced={k:'acro',ac:m.ac};lg(`${p.nm} steps through the magic gate onto an acrobat tile.`);fx('acro',{k:m.ac,p:c.p});finishTurn();return}
  const c=G.cur,p=P(c.p),ty=TSEG[G.tiles[G.sk[m.s]].t][G.sl[m.s]].ty;p.sup[m.k]--;G.figs.push({p:c.p,k:m.k,s:m.s});c.figPlaced={k:m.k,s:m.s};if(G.ex.ph&&m.k==='ph')c.ph=1;
  lg(`${p.nm} steps through the magic gate onto the ${FEAT[ty]}.`);fx('fig',G.sk[m.s]);finishTurn()}
function doSpr(m){const c=G.cur;if(m.ac!=null){G.spr={k:m.ac,id:acroId(m.ac,m.p)};lg(`${P(c.p).nm} calls the sprite to an acrobat.`,'good');fx('spr',G.spr.k);finishTurn();return}
  const id=''+m.s+m.k+c.p;G.spr={k:G.sk[m.s],id};lg(`${P(c.p).nm} calls the sprite to a follower.`,'good');fx('spr',G.spr.k);finishTurn()}
// the crown: whoever closes the largest town holds the crown; whoever closes the largest road holds the outlaw
function crownCheck(F,p){const K=G.kr;if(!K)return;
  if(F.ty==='C'&&F.tiles.length>K.cs){const first=K.crown==null;const ch=K.crown!==p;K.crown=p;K.cs=F.tiles.length;
    if(first||ch){lg(`${P(p).nm} takes the crown: a town of ${F.tiles.length} tiles.`,'good');fx('crown',{p,k:'crown'})}}
  if(F.ty==='R'&&F.tiles.length>K.os){const first=K.outlaw==null;const ch=K.outlaw!==p;K.outlaw=p;K.os=F.tiles.length;
    if(first||ch){lg(`${P(p).nm} takes the outlaw: a road of ${F.tiles.length} tiles.`,'good');fx('crown',{p,k:'outlaw'})}}}
function finishTurn(){if(secondFig())return;if(fleaDue())return;if(ferryDue())return;if(moveDue())return;if(fruitDue())return;const c=G.cur;if(G.ex.ph)c.ph=1;   // a shadow that comes home later this turn (the wyrm) is not asked for again
 
  if(G.wyr&&c.k&&TT[G.tiles[c.k].t].wyr&&G.wyr.at!=null&&!c.walked){c.walked=1;G.wyr.mv={seen:[G.wyr.at],left:6,p:c.p};if(wyrmDirs().length){G.step='wyrm';lg('The wyrm is loose. Six steps.','big');return}G.wyr.mv=null}
  // the hills box: the shepherd's flock. Once a turn, after the figure step: a seat whose shepherd (put down before this turn) stands in a field the new tile touches is asked to draw again or drive home
  if(G.ex.hi&&!c.flkDone&&c.k){c.flkDone=1;   // the question is asked once a turn
    const newS=c.figPlaced&&c.figPlaced.k==='shp'?G.tiles[c.k].s0+c.figPlaced.l:-1;   // a shepherd put down this turn does not count
    const mine=fieldRoots(c.k).map(r=>({r,f:shepOf(r).find(q=>q.p===c.p&&q.s!==newS)})).find(z=>z.f);
    if(mine){G.step='flock';lg(`${P(c.p).nm}’s shepherd is on the field. Draw again, or drive the flock home?`,'big');return}}
  if(G.ex.hi)flockClosed();
  if(G.cap)G.cap.last=c.p;
  if(capOutStart(c))return;
  scoreDone()}
// part 2 of the capital (switch cp): figures in a quarter go onto the features this tile finishes, before their scoring (see capoutMoves)
const CAPQ={C:'castle',R:'smithy',M:'minster',G:'minster'};   // the quarter that answers for each feature type
function capOutStart(c){if(!G.cap)return false;
  const roots=[...finRoots(c),...finPriories(c)].filter(r=>CAPQ[G.fd[r].ty]);
  const coq=[];for(const r of roots){const q=CAPQ[G.fd[r].ty];if(G.cap.ov===q)continue;
    for(let i=1;i<=G.np;i++){const p=(c.p+i)%G.np;if(G.cap.q[q].some(f=>f.p===p))coq.push({r,q,p})}}
  if(!coq.length)return false;
  c.coq=coq;G.step='capout';lg('The capital’s figures may go onto the features this tile finishes.','big');capoutNext();return true}
// the scoring of the turn, after the capital's questions about the figures that leave the quarters (see capOutStart)
function scoreDone(){const c=G.cur;scoreAfter();if(capDue(c))return;
  // a finished two-tile town may be covered by a keep first (one question per entry, see doKeep)
  if(c.keepQ&&c.keepQ.length){G.step='keep';return}
  afterKeeps()}
// ---------- the fever (switch pl, part 1) ----------
// G.fv={src:{key:n},off:[],flea:{key:1},left}: a fever tile laid gets the next outbreak number n (its outbreak is active); no figure goes on it in its turn.
// From the next turn on, once a turn before the scoring: a flea goes on a tile beside an active region (outbreak tiles and flea tiles joined to them side by side).
// A flea sends the figures of every seat on its tile home (as the wyrm does, see doWyrm); keeps and granaries stay. Left 0: no flea (part 2 moves them).
// the bag: no fever tile among the first 17 draws (the river tiles are drawn first, so the bag top holds 17 minus them); the fever tiles are mixed into the rest
function fevBag(main,nRiver){const fv=main.filter(t=>TT[t].fev),rest=shuffle(main.filter(t=>!TT[t].fev)),top=Math.max(0,17-nRiver);return rest.slice(0,top).concat(shuffle(fv.concat(rest.slice(top))))}
function fevNew(){const c=G.cur;return !!(G.fv&&c&&c.k&&G.fv.src[c.k]!=null)}   // the fever tile laid this turn: no figure step, no flea, no shadow
function fevLaid(k){const n=Object.keys(G.fv.src).length+1;G.fv.src[k]=n;lg(`A fever outbreak starts on “${TT[G.tiles[k].t].n}”.`,'bad');fevSettle()}
// the fever regions: from each active outbreak (a src key not in off), the fever and flea tiles joined to it side by side (an over outbreak tile still joins).
// Returns [{tiles,outs}]: outs = the active outbreaks of the region. Computed on each call, never stored; connection does not depend on off.
function feverMap(){const F=G.fv,comps=[],seen=new Set();
  for(const a of Object.keys(F.src)){if(F.off.includes(a)||seen.has(a))continue;
    const tiles=[a],inR=new Set([a]);
    for(let i=0;i<tiles.length;i++){const [x,y]=unkey(tiles[i]);for(let s=0;s<4;s++){const n=key(x+DX[s],y+DY[s]),T=G.tiles[n];if(!T||inR.has(n)||!(TT[T.t].fev||F.flea[n]))continue;inR.add(n);tiles.push(n)}}
    const outs=tiles.filter(k=>F.src[k]!=null&&!F.off.includes(k));outs.forEach(k=>seen.add(k));comps.push({tiles,outs})}
  return comps}
// two or more active outbreaks in one region: all but the highest number are over at once (into off)
function fevSettle(){for(const c of feverMap()){if(c.outs.length<2)continue;const by=c.outs.slice().sort((a,b)=>G.fv.src[b]-G.fv.src[a]);
  for(const k of by.slice(1)){G.fv.off.push(k);lg(`The fever outbreak on “${TT[G.tiles[k].t].n}” is over.`,'good');fx('over',{k})}}}
// no flea left in the supply: with two or more active outbreaks the lowest number is over (only when no flea is passive)
function fevLowest(){const outs=feverMap().flatMap(c=>c.outs);if(outs.length<2)return;const k=outs.sort((a,b)=>G.fv.src[a]-G.fv.src[b])[0];
  G.fv.off.push(k);lg(`The fever outbreak on “${TT[G.tiles[k].t].n}” is over.`,'good');fx('over',{k})}
// a flea is passive when its tile is in no active region
function passiveFleas(){const inR=new Set(feverMap().flatMap(c=>c.tiles));return Object.keys(G.fv.flea).filter(k=>!inR.has(k))}
// the flea tiles: each tile beside an active region (fever and flea tiles of the region), with no flea and no fever tile
function fevCands(){const o=[],seen=new Set();
  for(const c of feverMap())for(const k of c.tiles){const [x,y]=unkey(k);for(let s=0;s<4;s++){const n=key(x+DX[s],y+DY[s]),T=G.tiles[n];if(!T||seen.has(n))continue;seen.add(n);
    if(!G.fv.flea[n]&&!TT[T.t].fev)o.push({act:'flea',k:n})}}
  return o}
// the moves of the flea step: a new flea from the supply; with none left, a passive flea moves to any tile beside an active region;
// with all 18 fleas active in the last region, a flea whose removal keeps the others active moves the same way
function fleaMoves(){if(G.fv.left>0)return fevCands();
  const C=feverMap(),pas=passiveFleas();
  if(pas.length)return pas.flatMap(from=>fevCands().map(m=>({act:'flea',k:m.k,from})));
  if(C.length!==1||C[0].outs.length!==1)return [];
  const o=[];for(const f of C[0].tiles){if(!G.fv.flea[f])continue;const saved=G.fv.flea[f];delete G.fv.flea[f];
    const keep=passiveFleas().length===0;   // the removal leaves every flea active
    const cand=keep?fevCands().filter(m=>m.k!==f):[];G.fv.flea[f]=saved;cand.forEach(m=>o.push({act:'flea',k:m.k,from:f}))}
  return o}
// once a turn, asked at the start of the flea step: the supply is empty, so the lowest active outbreak is over (the first time);
// afterwards the next one ends only when no passive flea is left
function fleaDue(){const c=G.cur;if(!G.fv||c.fleaDone||!c.k)return false;c.fleaDone=1;   // asked once a turn
  fevSettle();
  if(G.fv.left===0&&feverMap().flatMap(q=>q.outs).length>=2&&(!G.fv.dry||!passiveFleas().length)){G.fv.dry=1;fevLowest()}
  if(fevNew()||!fleaMoves().length)return false;
  G.step='flea';lg(`${P(c.p).nm} must put a fever flea on a tile beside an outbreak.`,'bad');return true}
// a flea lands from the supply (from undefined) or moves from a passive flea tile m.from; the figures on the tile go home; then the regions settle again
function doFlea(m){const k=m.k,F=G.fv;
  if(m.from!=null){delete F.flea[m.from];lg(`A fever flea moves from “${TT[G.tiles[m.from].t].n}”.`,'bad')}else F.left--;
  F.flea[k]=1;F.just=k;
  const fs=G.figs.filter(f=>G.sk[f.s]===k&&f.k!=='brn'),t=G.tow&&G.tow[k]&&G.tow[k].f,hit=G.spr&&G.spr.id&&fs.some(f=>f.s+f.k+f.p===G.spr.id);
  lg(`A fever flea lands on “${TT[G.tiles[k].t].n}”.`,'bad');fx('flea',{k,home:fs.length});
  if(fs.length){lg(`The flea sends home the figures of ${[...new Set(fs.map(f=>P(f.p).nm))].join(', ')}.`,'bad');sendHome(fs);if(hit)G.spr.id=null}
  if(t){G.tow[k].f=null;P(t.p).sup[t.k]++;lg(`The flea sends the ${FIGN[t.k]} home from the tower top.`,'bad')}
  if(acrOn(k).length){for(const s of acrOn(k))P(s).sup.f++;G.acr[k]=[];lg('The flea sends the acrobats home.','bad')}
  fevSettle();finishTurn()}
// flight (switch pl, part 2): in step 'place', once a turn, one own follower may flee. Offered only for a follower on a tile with a side in common with a
// flea tile or an active outbreak (shortcut: the book lets every follower flee; this only narrows the list). The way runs tile to tile inside the feature,
// never into a tile with a flea or an active outbreak; a junction is not crossed (a tile's segments are never joined inside the tile).
function fleeMoves(){const c=G.cur,bl=new Set(Object.keys(G.fv.flea));for(const C of feverMap())for(const k of C.outs)bl.add(k);
  const near=k=>{const [x,y]=unkey(k);return [0,1,2,3].some(s=>bl.has(key(x+DX[s],y+DY[s])))};
  const o=[];for(const f of G.figs){if(f.p!==c.p||!isFol(f.k))continue;const k=G.sk[f.s],T=G.tiles[k];if(!T||!near(k))continue;
    const ty=TSEG[T.t][G.sl[f.s]].ty;if(!['C','R','F'].includes(ty)||G.fd[find(f.s)].done)continue;
    for(const g of fleeReach(f.s,bl))if(G.sk[g]!==k)o.push({act:'flee',s:f.s,k:f.k,to:g})}
  return o}
// the segments reached from segment g0 across its sides, inside its feature (same root), not entering a tile in bl
function fleeReach(g0,bl){const r=find(g0),seen=new Set([g0]),q=[g0],out=[];
  for(let i=0;i<q.length;i++)for(const h of fleeNext(q[i]))if(!seen.has(h)&&find(h)===r&&!bl.has(G.sk[h])){seen.add(h);q.push(h);out.push(h)}
  return out}
// the segments that touch segment g across its sides (roads and towns by side, fields by half edge); the same type only
function fleeNext(g){const k=G.sk[g],T=G.tiles[k],[x,y]=unkey(k),s=TSEG[T.t][G.sl[g]],o=[];
  if(s.ty==='F'){for(const hl of s.h){const hw=(hl+2*T.r)%8,d=hw>>1,N=G.tiles[key(x+DX[d],y+DY[d])];if(!N)continue;const li=HALFSEG[N.t][((hw%2===0?2*OPP(d)+1:2*OPP(d))-2*N.r+8)%8];if(li>=0)o.push(N.s0+li)}}
  else for(const e of s.e){const d=(e+T.r)%4,N=G.tiles[key(x+DX[d],y+DY[d])];if(!N)continue;for(const h of sideOwn(N.t,N.s0,(OPP(d)-N.r+4)%4))if(TSEG[N.t][h-N.s0].ty===s.ty)o.push(h)}
  return o}
// the flight: the follower goes to the target segment; it scores nothing and the step stays 'place' (once a turn)
function doFlee(m){const c=G.cur,p=P(c.p),f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);const id0=''+f.s+f.k+f.p,spr=G.spr&&G.spr.id===id0;
  f.s=m.to;if(spr){G.spr.id=''+f.s+f.k+f.p;G.spr.k=G.sk[f.s]}
  c.fled=1;lg(`${p.nm}’s ${FIGN[f.k]} flees to the ${FEAT[TSEG[G.tiles[G.sk[f.s]].t][G.sl[f.s]].ty]}.`,'good');fx('flee',{p:c.p,s:m.s,to:m.to})}
function fevInv(v){const F=G.fv,n=Object.keys(F.flea).length;if(n+F.left!==18)v.push('fleas and left are not 18');
  for(const k in F.flea){const T=G.tiles[k];if(!T)v.push('flea off the map');else if(TT[T.t].fev)v.push('flea on a fever tile')}
  const j=F.just;if(j!=null&&(G.figs.some(f=>G.sk[f.s]===j&&f.k!=='brn')||(G.tow&&G.tow[j]&&G.tow[j].f)))v.push('figure on the tile that just got a flea '+j)}
// the shadow helper (switch ex.ph): a second follower for the same turn, once the turn's first figure is down (or none). Returns true when the seat acts once more.
function secondFig(){const c=G.cur;if(!(G.ex.ph&&c.k&&!c.ph&&!c.lady&&!fevNew()&&P(c.p).sup.ph>0)||(c.figPlaced&&c.figPlaced.k==='ph'))return false;
  c.ph=1;if(figMoves(c.p).some(x=>x.act==='fig'||x.act==='gate')){G.step='fig';return true}return false}
// the shadow's places: a free segment of the new tile (the normal rule for a follower), a gate when the first figure did not use it, or skip
function phMoves(pi,T,o){const c=G.cur,p=P(pi),nf=G.rules&&G.rules.nofield;if(p.sup.ph<=0)return;
  if(!TT[T.t].vol)segsOf(T.t).forEach((s,i)=>{if(s.ty==='G'||(nf&&s.ty==='F'))return;if(!figsIn(find(T.s0+i)).some(f=>f.k!=='shp'))o.push({act:'fig',k:'ph',l:i})});
  if(!c.gated&&TT[T.t].gate){for(const q of G.order){if(q===c.k||(G.wyr&&q===G.wyr.at)||TT[G.tiles[q].t].cap)continue;const N=G.tiles[q];
    segsOf(N.t).forEach((s,i)=>{const sg=N.s0+i,r=find(sg),F=G.fd[r];if(F.done||s.ty==='G'||(nf&&s.ty==='F'))return;if(figsIn(r).some(f=>f.k!=='shp'))return;o.push({act:'gate',k:'ph',s:sg})})}}}
function afterKeeps(){const c=G.cur;
  payKeeps();
  // the royal messages (switch ms): after all scoring of the turn (keeps and gold), before the signs and the carts
  if(G.ex.ms){if(G.ex.go)goldShare(c);if(msgNext())return}
  const sk=signDue(c);if(sk){c.sgn=1;G.sq={kind:sk,add:null,ask:[]};G.step='sign';lg(`The sign on “${TT[G.tiles[c.k].t].n}” calls on the ${SIGNW[sk]}.`,'big');return}
  if(c.carts&&c.carts.length){c.carts.sort((a,b)=>(a.p-c.p+G.np)%G.np-(b.p-c.p+G.np)%G.np);nextCart();return}
  endTurn()}
// keeps pay out: a keep built in an earlier turn scores once, from the best finished feature of this turn that touches its six squares
// (the owner may choose any touching feature; the highest is always the best choice, so that one is taken). The paid keep then
// counts as a finished feature for the keeps beside it (a chain). Called once a turn, before the carts.
function payKeeps(){const c=G.cur;if(!G.keeps||!G.keeps.length)return;let changed=true;
  while(changed){changed=false;
    for(const K of G.keeps){if(K.paid||K.born>=G.turn)continue;
      const cand=(c.fin||[]).filter(e=>e.keys.some(k=>K.area.includes(k)));if(!cand.length)continue;
      const pts=cand.reduce((a,b)=>b.pts>a.pts?b:a).pts,o=P(K.p);
      pay(K.p,pts,'town','keep');
      if(K.k){o.sup[K.k]++;K.k=null}
      K.paid=1;lg(`${o.nm}’s keep earns ${pts} points.`,'good');fx('score',{r:K.r,pts,win:[K.p],by:c.p,fs:[],extra:'keep'});
      (c.fin=c.fin||[]).push({r:K.r,pts,keys:K.ks});if(G.ex.go)(c.gl=c.gl||[]).push({ks:K.area.slice(),win:[K.p]});changed=true}}}
// the keep answer: yes builds it for the asked seat; no drops that seat, and the town is scored once every winner said no
function doKeep(m){const c=G.cur,e=c.keepQ[0],r=e.r;
  if(m.yes){c.keepQ.shift();buildKeep(r,e.win[0])}
  else{e.win.shift();if(!e.win.length){c.keepQ.shift();completeNow(r)}}
  if(c.keepQ.length)return;
  G.step=null;afterKeeps()}
// ---------- field signs (switches cs and c2) ----------
// A tile with a sign (TT[t].sign: 's' shield, 'f' fork, 'c' club) lying on the map at the end of the turn calls on the followers of its kind:
// 's' a town, 'f' a field, 'c' a road (the ty of the feature a follower stands on). G.sq={kind,add,ask}: add null until the mover chooses;
// add 1: each asked seat may add a follower (k 'f') on a feature where it has one of the kind; add 0: each asked seat takes one such follower home.
const SGK={C:'s',F:'f',R:'c'},SIGNW={s:'towns',f:'fields',c:'roads'};
const sgKind=f=>{const F=G.fd[find(f.s)];return F?SGK[F.ty]:undefined};
const sgFigs=(p,kind)=>G.figs.filter(f=>f.p===p&&isFol(f.k)&&sgKind(f)===kind);
// the sign step is due once per turn: the turn's tile has a sign, and some follower of its kind stands on the map
function signDue(c){if(!(G.ex.cs||G.ex.c2)||c.sgn||c.k==null||!G.tiles[c.k])return null;const kind=TT[G.tiles[c.k].t].sign;
  if(!kind||!G.figs.some(f=>isFol(f.k)&&sgKind(f)===kind))return null;return kind}
// a sprite names a figure by s+k+p: it leaves with the figure only when no other figure of that id stays on the map
function sprGone(f){const id=''+f.s+f.k+f.p;if(G.spr&&G.spr.id===id&&!G.figs.some(q=>q!==f&&q.s+q.k+q.p===id))G.spr.id=null}
function signMoves(s){const q=G.sq;if(q.add==null)return [{act:'sign',add:1},{act:'sign',add:0}];
  const mine=sgFigs(s,q.kind),o=[];
  if(q.add===0){const seen=new Set();for(const f of mine){const id=f.s+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'stake',s:f.s,k:f.k})}}return o}
  if(P(s).sup.f>0)for(const seg of [...new Set(mine.map(f=>f.s))])o.push({act:'sadd',s:seg,k:'f'});
  return o.concat([{act:'spass'}])}
function doSign(m){const q=G.sq,c=G.cur;q.add=m.add;q.ask=[];
  for(let i=1;i<=G.np;i++){const p=(c.p+i)%G.np;if(!sgFigs(p,q.kind).length)continue;if(m.add===1&&!(P(p).sup.f>0))continue;q.ask.push(p)}
  lg(m.add===1?`${P(c.p).nm} lets the seats with a follower there add one more.`:`${P(c.p).nm} lets the seats with a follower there take one home.`,'big');
  fx('sign',{p:c.p,add:m.add,kind:q.kind});
  if(!q.ask.length)signDone()}
function doSadd(m){const pi=G.sq.ask[0],p=P(pi),ty=G.fd[find(m.s)].ty;p.sup.f--;G.figs.push({p:pi,k:'f',s:m.s});
  lg(`${p.nm} adds a follower to the ${FEAT[ty]}.`,'good');fx('fig',G.sk[m.s]);signAnswer()}
function doStake(m){const pi=G.sq.ask[0],p=P(pi),f=G.figs.find(q=>q.p===pi&&q.s===m.s&&q.k===m.k);
  sprGone(f);   // the sprite leaves with the figure it names, unless another figure of that id stays
  lg(`${p.nm}’s ${FIGN[f.k]} goes home.`,'bad');fx('home',find(f.s));sendHome([f]);signAnswer()}
function signAnswer(){const q=G.sq;q.ask.shift();if(!q.ask.length)signDone()}
function signDone(){G.sq=null;G.step=null;afterKeeps()}
// a bridge-box keep: a finished town of exactly two tiles, each side of it a single open edge
function isHamlet(r){const F=G.fd[r];if(!F||F.ty!=='C'||F.tiles.length!==2)return false;
  for(let g=0;g<G.par.length;g++){if(find(g)!==r)continue;const t=G.tiles[G.sk[g]].t;const s=TSEG[t][G.sl[g]];if(s&&s.e.length!==1)return false;if(SIDESEG2[t].some(x=>x>=0))return false}
  return true}
// the keep covers the hamlet: its owner pays one keep, the follower he picks stays in the keep, the rest of the town goes home
function buildKeep(r,p){const c=G.cur,F=G.fd[r],o=P(p);o.kee--;
  const fs=figsIn(r),mine=fs.filter(f=>f.p===p&&isFol(f.k));
  const rank=f=>f.k==='big'||f.k==='shw'||f.k==='ph'?0:f.k==='f'?1:2;
  const pick=mine.slice().sort((a,b)=>rank(a)-rank(b))[0];
  if(G.spr&&G.spr.id===''+pick.s+pick.k+pick.p)G.spr.id=null;
  G.figs.splice(G.figs.indexOf(pick),1);
  const rest=fs.filter(f=>f!==pick);
  for(const f of rest)if(G.spr&&G.spr.id===''+f.s+f.k+f.p)G.spr.id=null;
  sendHome(rest);
  magLeave(r);   // a covered town is not scored: the mage and the witch on it leave the map
  takeGoods(F,c.p);
  // the six squares: the two tiles and, for each, the two squares at right angles to the line between them
  const ks=F.tiles.slice();const [ax,ay]=unkey(ks[0]),[bx,by]=unkey(ks[1]);
  const perp=ay===by?[[0,-1],[0,1]]:[[-1,0],[1,0]];const area=ks.slice();
  for(const k of ks){const [x,y]=unkey(k);for(const [dx,dy] of perp)area.push(key(x+dx,y+dy))}
  const K={r,p,k:pick.k,ks,area,born:G.turn,paid:0};G.keeps.push(K);F.keep=1;
  lg(`${o.nm} turns the small town into a keep.`,'good');fx('keep',{p,ks})}
// merchants: whoever closes a town takes its goods
function takeGoods(F,who){if(F.ty==='C'&&G.ex.tb){const got=GOODS.filter(g=>F.gd[g]);if(got.length){const p=P(who);for(const g of GOODS)p.goods[g]+=F.gd[g];lg(`${p.nm} finished it and takes ${got.map(g=>F.gd[g]+' '+g).join(', ')}.`,'good');fx('goods',who)}}}
function endTurn(){const c=G.cur;G.step=null;if(G.tea)teaAfter(c);
  if(G.ex.go)goldShare(c);
  // the circus: the tent's value is shown and scored, then the tent moves to the circus tile just laid (after the features, keeps and carts)
  if(c.circ!=null){const k=c.circ;c.circ=null;scoreCircus();moveTent(k)}
  if(G.abq){abAdvance();return}
  // the message 'tile' (switch ms): the seat lays one more tile right after this turn's scoring; a mason's extra turn still follows after it
  if(G.ex.ms){
    // c.owed: extra turns of this seat still waiting after the turn now starting (a mason's turn earned earlier); the message's tile turn (c.msgT) is one of them
    const msgNow=c.msgTile===1&&tilesLeft()>0,pend=(c.bonusEarned?1:0)+(c.owed||0);
    if(c.msgTile===1)c.msgTile=2;   // marked: the message's tile is laid once
    if((msgNow||pend>0)&&tilesLeft()>0){const owed=msgNow?pend:pend-1;G.stats.bonus++;startTurn(c.p,true);
      if(G.cur!==c){G.cur.owed=owed;G.cur.msgT=msgNow?1:0}return}
    turnsOver();return}
  if(c.bonusEarned&&tilesLeft()>0){G.stats.bonus++;startTurn(c.p,true);return}
  turnsOver()}
// ---------- the schoolhouse (switch sc) ----------
// G.tea={at,done}: at is 'school' or the seat holding the teacher; done=1 once all five school road segments are finished (the teacher then stays in the school).
// The school tiles (flag school) hold five road segments, each ending at the school. After a turn's scoring, if a road holding one of them was finished this turn,
// the active seat takes the teacher (only when he is in the school). The holder is paid at the next feature that pays somebody (completeNow), then the teacher goes back.
function schoolRoads(){const o=[];for(const k of G.order){const T=G.tiles[k];if(!TT[T.t].school)continue;TSEG[T.t].forEach((s,i)=>{if(s.ty==='R')o.push(find(T.s0+i))})}return o}
function teaAfter(c){const T=G.tea;if(T.done)return;const sr=schoolRoads();
  if(!sr.some(r=>G.fd[r].done&&c.scored.some(s=>s.r===r)))return;   // no school road finished this turn
  if(sr.every(r=>G.fd[r].done)){T.done=1;lg('All five roads of the schoolhouse are finished. The teacher stays in the school.','big');return}
  if(T.at==='school'){T.at=c.p;lg(`${P(c.p).nm} takes the teacher from the schoolhouse.`,'good')}}
// only the first feature of a turn that pays somebody reaches the holder (c.teaPaid)
function teaPay(pts,r,c){if(c.teaPaid)return;c.teaPaid=1;const h=G.tea.at;if(h==='school')return;G.tea.at='school';if(!pts)return;
  const o=P(h);pay(h,pts,'extra','teach');lg(`${o.nm}’s teacher scores ${pts} point${pts>1?'s':''}. The teacher goes back to the schoolhouse.`,'good');fx('score',{r,pts,win:[h],by:c.p,fs:[],extra:'teach'})}
// ---------- the circus (switch ex.ci) ----------
// the tent stands on the newest circus tile with one hidden token (G.cir.val); when a later circus tile is laid, the token is shown
// and every follower near the tent scores it. The tile and the eight round it: a keep counts once when one of its two tiles is there.
function ciNine(k){const [x,y]=unkey(k),o=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)o.push(key(x+dx,y+dy));return o}
function moveTent(k){const C=G.cir;if(!C.bag.length){C.at=null;C.val=null;return}C.at=k;C.val=C.bag.shift();fx('tent',{k})}
function scoreCircus(){const C=G.cir;if(!C||C.at==null)return;const near=new Set(ciNine(C.at)),v=C.val,pts={};
  C.out.push(v);lg(`The circus tent is shown: its value is ${v}.`,'big');
  for(const f of G.figs){if(!isFol(f.k)||!near.has(G.sk[f.s]))continue;pts[f.p]=(pts[f.p]||0)+v}
  for(const k of near)for(const s of acrOn(k))pts[s]=(pts[s]||0)+v;   // each acrobat is a follower on its tile
  for(const K of G.keeps||[]){if(!K.k||!K.ks.some(k=>near.has(k)))continue;pts[K.p]=(pts[K.p]||0)+v}
  for(const p of Object.keys(pts).map(Number)){const o=P(p),n=pts[p];pay(p,n,'extra','circus');lg(`${o.nm}’s followers in the circus earn ${n}.`,'good')}
  fx('circus',{k:C.at,val:v,pts})}
// the showmaster: 2 points for each circus or acrobat tile on his tile and the eight round it, even without the majority
function showPts(k){const n=ciNine(k).filter(q=>G.tiles[q]&&(TT[G.tiles[q].t].cir||TT[G.tiles[q].t].acr)).length;return 2*n}
// a feature is scored with the showmasters on it (the figures listed in fs, before they go home)
function showAward(fs,r,by){for(const f of fs){if(f.k!=='shw')continue;const pts=showPts(G.sk[f.s]);if(!pts)continue;const o=P(f.p);pay(f.p,pts,'extra','show');
  lg(`${o.nm}’s showmaster was on the scored feature. ${o.nm} scores ${pts}.`,'good');fx('score',{r,pts,win:[f.p],by,fs:[],extra:'show'})}}

// ---------- the bazaar auction (switch ex.sp) ----------
// the tiles of a running auction, in hand or owned, not yet laid; plus the tiles waiting in the lay-out queue
function bazHeld(){const b=G&&G.baz,o=[];if(b){o.push(...b.tiles);for(const p in b.own)o.push(b.own[p]);if(b.pick)o.push(b.pick.t)}if(G&&G.bazQ)for(const q of G.bazQ)o.push(q.t);return o}
// after the mover's turn (and any mason extra turn): lay the queued bazaar tiles, or start a waiting auction, or the next seat
function turnsOver(){
  if(G.bazQ&&G.bazQ.length){bazTurn();return}
  if(G.bazDue){const by=G.bazDue.p;G.bazDue=null;if(G.stack.length>=G.np){startBazaar(by);return}lg('Too few tiles are left for a bazaar. None is auctioned.')}
  if(G.bazAfter!=null){G.cur.p=G.bazAfter;G.bazAfter=null}
  nextPlayer(false)}
function startBazaar(by){const np=G.np;G.baz={by,tiles:G.stack.splice(0,np),own:{},who:null,pick:null,bid:0,top:null,ask:[],after:by};
  G.step='baz';fx('bazaar',{by});lg(`${P(by).nm} draws a bazaar: ${np} tiles go up for auction.`,'big');nextPicker()}
// the picker is the first seat after the placer (the placer comes last) that has no tile yet; the last seat gets the last tile free
function nextPicker(){const b=G.baz,np=G.np;const left=[];for(let i=1;i<=np;i++){const p=(b.by+i)%np;if(b.own[p]==null)left.push(p)}
  if(left.length===1){const p=left[0];b.own[p]=b.tiles.shift();fx('sold',{t:b.own[p],p,b:0,to:null});lg(`${P(p).nm} gets the last tile free.`);finishBazaar();return}
  b.who=left[0];b.pick=null;b.bid=0;b.top=null;b.ask=[]}
// the tiles are laid in turn order from the seat after the placer; the placer lays last
function finishBazaar(){const b=G.baz,np=G.np;G.bazQ=[];for(let i=1;i<=np;i++){const p=(b.by+i)%np;G.bazQ.push({p,t:b.own[p]})}G.bazAfter=b.by;G.baz=null;bazTurn()}
// one queued tile: its owner places it; a tile with no place goes aside and the turn is over
function bazTurn(){const q=G.bazQ.shift(),p=P(q.p),t=q.t;spritePoint(q.p);G.turn++;
  if(!legalPlacements(t).length&&!bridgePlacements(t,q.p,false).length){G.disc.push(t);G.stats.discards++;lg(`“${TT[t].n}” fits nowhere. It is set aside.`,'bad');fx('discard');G.step=null;turnsOver();return}
  if(G.ex.hi&&TT[t].hill)hillTake();G.cur={p:q.p,t,bonus:false,k:null,bonusEarned:false,auct:1,figPlaced:null,scored:[]};G.step='place';
  lg(`${p.nm} lays the bazaar tile “${TT[t].n}”.`,'turn');fx('turn',q.p)}
// points move between seats (score and sc.extra; may go below 0). from/to may be null: nobody pays or gets it
function bazPay(from,to,amt){if(from!=null){P(from).score-=amt;P(from).sc.extra-=amt;if(G.ex.ms)mkMove(from,-amt)}if(to!=null){P(to).score+=amt;P(to).sc.extra+=amt;if(G.ex.ms)mkMove(to,amt)}}
// the picked tile goes to its owner, the payment moves, then the next picker
function bazEnd(owner,from,to,amt){const b=G.baz,t=b.pick.t;b.own[owner]=t;b.pick=null;bazPay(from,to,amt);
  fx('sold',{t,p:owner,b:amt,to});lg(to==null?`${P(owner).nm} takes “${TT[t].n}” for ${amt}, paid to nobody.`:`${P(owner).nm} gets “${TT[t].n}”; ${amt} points ${from===owner?'to '+P(to).nm:'from '+P(from).nm}.`,'good');nextPicker()}
function doBaz(m){const b=G.baz,pk=b.who,pp=P(pk);
  if(m.act==='pick'&&G.rules&&G.rules.nobid){const t=b.tiles.splice(m.i,1)[0];b.own[pk]=t;lg(`${pp.nm} takes "${TT[t].n}".`);fx('sold',{t,p:pk,b:0,to:null});nextPicker();return}   // bazaar without bidding: the tile is his at once, nothing paid
  if(m.act==='pick'){const t=b.tiles.splice(m.i,1)[0];b.pick={t,b:m.b};b.bid=m.b;b.top=null;b.ask=[];
    for(let i=1;i<G.np;i++){const q=(pk+i)%G.np;if(b.own[q]==null)b.ask.push(q)}
    lg(`${pp.nm} puts “${TT[t].n}” up at ${m.b}.`);
    if(!b.ask.length)bazEnd(pk,pk,null,m.b);
    return}
  if(m.act==='bid'||m.act==='nobid'){const q=b.ask.shift();
    if(m.act==='bid'){b.bid=m.b;b.top=q;lg(`${P(q).nm} bids ${m.b}.`)}else lg(`${P(q).nm} passes.`);
    if(!b.ask.length&&b.top==null)bazEnd(pk,pk,null,b.bid);   // nobody outbid: the picker pays his bid to nobody
    return}
  if(m.act==='take')bazEnd(pk,pk,b.top,b.bid);   // the picker buys: pays the top bidder
  if(m.act==='sell')bazEnd(b.top,b.top,pk,b.bid);   // the picker sells: the top bidder owns it and pays him
}
function bazMoves(){const b=G.baz;
  if(b.pick==null){const o=[];b.tiles.forEach((t,i)=>{if(G.rules&&G.rules.nobid){o.push({act:'pick',i,b:0});return}for(let x=0;x<=6;x++)o.push({act:'pick',i,b:x})});return o}
  if(b.ask.length){const o=[];for(let x=b.bid+1;x<=b.bid+5;x++)o.push({act:'bid',b:x});return o.concat([{act:'nobid'}])}
  return [{act:'take'},{act:'sell'}]}
// the carts of this turn, in turn order from the mover: each drives to a free feature it can reach, or goes home
function nextCart(){const c=G.cur;
  while(c.carts&&c.carts.length){const q=c.carts[0];
    q.to=links(q.r).filter(s=>{const r=find(s);return !G.fd[r].done&&!figsIn(r).some(f=>isFol(f.k))});
    if(q.to.length){G.step='cart';return}
    c.carts.shift();P(q.p).sup.car++;lg(`${P(q.p).nm}’s cart finds no free road and goes home.`);fx('cart',{p:q.p,k:G.sk[q.r]})}
  endTurn()}
// the features a cart can reach from feature `root`, as global segments (one per feature and tile); only unfinished, never fields
function links(root){const F=G.fd[root];if(!F||F.ty==='F')return [];const out=[],seen=new Set([root]);
  const cand=[];// [tile key, local segment] of this feature
  if(F.ty==='C'||F.ty==='R'){for(const k of F.tiles){const T=G.tiles[k];segsOf(T.t).forEach((s,i)=>{if((s.ty==='C'||s.ty==='R')&&find(T.s0+i)===root)cand.push([k,i])})}}
  else if(F.ty==='M'||F.ty==='G'){const k=key(F.x,F.y);const T=G.tiles[k];if(T)segsOf(T.t).forEach((s,i)=>{if(s.ty===F.ty&&find(T.s0+i)===root)cand.push([k,i])})}
  const add=(T,j)=>{const g=T.s0+j,r=find(g);if(seen.has(r))return;seen.add(r);const G2=G.fd[r];if(G2&&!G2.done&&G2.ty!=='F')out.push(g)};
  for(const [k,i] of cand){const T=G.tiles[k],S=segsOf(T.t),A=S[i],G1=buildGeo(T.t);
    // the abbey beside this road or town links it with the road or town on each of the abbey's other sides
    for(const s of (A.ty==='C'||A.ty==='R')?segWorld(T.t,T.r,i)||[]:[]){const [x,y]=unkey(k),ax=x+DX[s],ay=y+DY[s],AB=G.tiles[key(ax,ay)];if(!AB||AB.t!==ABX)continue;
      for(let s2=0;s2<4;s2++){if(s2===OPP(s))continue;const N=G.tiles[key(ax+DX[s2],ay+DY[s2])];if(!N)continue;const j=SIDESEG[N.t][(OPP(s2)-N.r+4)%4];if(j>=0&&(segsOf(N.t)[j].ty==='C'||segsOf(N.t)[j].ty==='R'))add(N,j)}}
    const plain=s=>s.ty==='M'&&!TT[T.t].min, road=s=>s.ty==='R'&&s.e.length===1;
    const noHub=G1.hubs.length===0, hasPlain=S.some(plain);
    S.forEach((B,j)=>{if(j===i)return;
      let ok=false;
      if(road(A)&&road(B)&&G1.hubs.length>0&&!(TT[T.t].baz||TT[T.t].cir||TT[T.t].base==='m'))ok=true;
      if((road(A)&&plain(B))||(road(B)&&plain(A)))ok=true;
      if(!ok&&((road(A)&&B.ty==='C')||(road(B)&&A.ty==='C'))&&noHub&&!hasPlain){// the road's last point and the nearest town outline
        const R=(road(A)?A:B)===A?i:j;const rd=G1.roads.find(q=>q.seg===R);
        const p=rd.pts[rd.pts.length-1],other=road(A)?j:i;let best=-1,bd=1e9;
        for(const t2 of G1.towns)for(const q of t2.poly){const dd=Math.hypot(q[0]-p[0],q[1]-p[1]);if(dd<bd){bd=dd;best=t2.seg}}
        if(best===other)ok=true}
      // the town and the priory inside it (a min tile)
      if(!ok&&TT[T.t].min&&((A.ty==='C'&&B.ty==='M')||(A.ty==='M'&&B.ty==='C'))){const town=A.ty==='C'?i:j;const TW=G1.towns.find(q=>q.seg===town);if(TW&&G1.mon&&inPoly(G1.mon.x,G1.mon.y,TW.poly))ok=true}
      if(ok)add(T,j)})}
  // the abbey's own priory: its four neighbours (handled from the neighbour side too)
  return out}
function doCart(m){const c=G.cur,q=c.carts.shift(),p=P(q.p);
  if(m.s===-1){p.sup.car++;lg(`${p.nm}’s cart goes home.`);fx('cart',{p:q.p,k:G.sk[q.r]})}
  else{G.figs.push({p:q.p,k:'car',s:m.s});lg(`${p.nm} drives a cart onto the ${FEAT[TSEG[G.tiles[G.sk[m.s]].t][G.sl[m.s]].ty]}.`);fx('cart',{p:q.p,k:G.sk[m.s]})}
  nextCart()}
// the wyrm walks up to six tiles, each to a neighbour it has not visited; the seats take turns to steer it
function wyrmDirs(){const w=G.wyr;if(!w||!w.mv)return[];const [x,y]=unkey(w.at);return [0,1,2,3].filter(d=>{const k=key(x+DX[d],y+DY[d]);return G.tiles[k]&&!TT[G.tiles[k].t].cap&&!(G.whl&&WHEEL_INNER.includes(TT[G.tiles[k].t].id))&&!w.mv.seen.includes(k)&&!(G.spr&&G.spr.k===k)})}
function doWyrm(m){const w=G.wyr,mv=w.mv;const [x,y]=unkey(w.at);const k=key(x+DX[m.d],y+DY[m.d]);  w.at=k;mv.seen.push(k);mv.left--;fx('wyrm',k);
  if(G.tow&&G.tow[k]&&G.tow[k].f){const t=G.tow[k].f;G.tow[k].f=null;P(t.p).sup[t.k]++;lg(`The wyrm knocks the ${FIGN[t.k]} off the tower top: it goes home to ${P(t.p).nm}.`,'bad');fx('eaten',{k,fs:[[t.p,t.k]]})}
  const eaten=G.figs.filter(f=>G.sk[f.s]===k&&f.k!=='brn');   // a granary is not a figure the wyrm can eat
  if(eaten.length){lg(`The wyrm eats the figures of ${eaten.map(f=>P(f.p).nm).join(', ')}.`,'bad');fx('eaten',{k,fs:eaten.map(f=>[f.p,f.k])});
    const hit=G.spr&&G.spr.id&&eaten.some(f=>f.s+f.k+f.p===G.spr.id);sendHome(eaten);if(hit)G.spr.id=null}
  // an acrobat stack on the tile is eaten whole, unless the sprite stands there (the wyrm never enters the sprite's tile anyway)
  if(acrOn(k).length&&!(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')&&G.spr.k===k)){const L=acrOn(k).slice();lg(`The wyrm eats the acrobats of ${L.map(s=>P(s).nm).join(', ')}.`,'bad');fx('eaten',{k,fs:L.map(s=>[s,'f'])});for(const s of L)P(s).sup.f++;G.acr[k]=[]}
  mv.p=(mv.p+1)%G.np;
  if(mv.left===0||!wyrmDirs().length){w.mv=null;finishTurn()}}
// ---------- the acrobats (switch ex.ci): G.acr maps a tile key to the seats of its acrobats, bottom first; up to three ----------
// a sprite on an acrobat names its stack and seat: G.spr.k is the tile key, G.spr.id = 'acro:'+k+':'+seat
function acrOn(k){return (G.acr&&G.acr[k])||[]}
function acroId(k,s){return 'acro:'+k+':'+s}
// an acrobat may stand on this tile: an acrobat tile with no bridge, no wyrm
function acrOpen(k){const N=G.tiles[k];return !!(N&&TT[N.t].acr&&!TT[N.t].br&&acrOn(k).length<3&&!(G.wyr&&G.wyr.at===k))}
// the figure moves of the acrobats: a normal follower joins a stack round the new tile; a full stack is scored (pyr) from anywhere
function acroFigMoves(pi,o){const p=P(pi),c=G.cur;
  for(const k in G.acr)if(G.acr[k].length>=3)o.push({act:'pyr',k});
  if(p.sup.f>0)for(const k of ciNine(c.k))if(acrOpen(k))o.push({act:'acro',k});
  if(G.wyr&&p.sup.f>0&&TT[G.tiles[c.k].t].gate)for(const k of G.order)if(acrOpen(k))o.push({act:'gate',k:'f',ac:k});
  if(G.wyr)for(const k in G.acr)if(G.acr[k].includes(pi)&&!(G.spr&&G.spr.id===acroId(k,pi)))o.push({act:'spr',ac:k,p:pi})}
function doAcro(m){const c=G.cur,p=P(c.p);p.sup.f--;(G.acr[m.k]=G.acr[m.k]||[]).push(c.p);c.figPlaced={k:'acro',ac:m.k};
  lg(`${p.nm} puts an acrobat on the acrobat tile.`,'good');fx('acro',{k:m.k,p:c.p});finishTurn()}
// a full stack is scored instead of a figure: each acrobat brings its owner 5 and goes home; the stack is emptied
function doPyr(m){const c=G.cur,L=G.acr[m.k].slice(),by={};
  for(const s of L){by[s]=(by[s]||0)+5;P(s).sup.f++}
  const win=Object.keys(by).map(Number),pts=Math.max(...Object.values(by));
  for(const s of win)pay(s,by[s],'extra','pyr');
  lg(`A stack of three acrobats is scored: ${win.map(s=>P(s).nm+' '+by[s]).join(', ')} points.`,'good');
  fx('score',{r:-1,pts,win,by1:win.length>1?by:undefined,by:c.p,fs:[],extra:'pyr',k:m.k});
  G.acr[m.k]=[];
  // the sprite on this stack: its owner scores 3, as for any scored feature
  if(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')&&G.spr.k===m.k){const sd=+G.spr.id.split(':')[2];const o=P(sd);pay(sd,3,'extra','sprite');lg(`${o.nm}’s sprite was on the scored stack. ${o.nm} scores 3.`,'good');fx('score',{r:-1,pts:3,win:[sd],by:c.p,fs:[],extra:'sprite'});G.spr.id=null}
  finishTurn()}
// the tower takes an acrobat within its reach: the stack closes up; a sprite on that seat ends when the seat is gone
function doCapAcro(m){const c=G.cur,L=G.acr[m.k],i=L.indexOf(m.p);L.splice(i,1);
  if(G.spr&&G.spr.id===acroId(m.k,m.p)&&!L.includes(m.p))G.spr.id=null;
  lg(m.p===c.p?`${P(c.p).nm} calls own acrobat back from the stack.`:`${P(c.p).nm} takes an acrobat of ${P(m.p).nm} prisoner.`,'good');
  retire(m.p,'f',c.p);fx('cap',{k:m.k,fs:[[m.p,'f']]});exchange(c.p);finishTurn()}
// the tower box: a tower base takes a floor, or a follower of mine goes up on top of a tower with floors
function towFigMoves(pi,o){const p=P(pi);
  for(const q in G.tow){const W=G.tow[q];if(W.f||TT[G.tiles[q].t].cap)continue;
    if(p.fl>0)o.push({act:'tower',q});
    if(W.h>0&&p.sup.f>0)o.push({act:'top',q,k:'f'});
    if(W.h>0&&p.sup.big>0)o.push({act:'top',q,k:'big'});if(W.h>0&&p.sup.shw>0)o.push({act:'top',q,k:'shw'});if(W.h>0&&p.sup.ph>0)o.push({act:'top',q,k:'ph'})}}
function doTower(m){const c=G.cur,p=P(c.p),W=G.tow[m.q];W.h++;p.fl--;
  lg(`${p.nm} builds a floor on the tower: ${W.h} high.`,'good');fx('tower',{k:m.q,h:W.h});
  if(!capMoves(m.q).length){finishTurn();return}
  G.step='cap';c.cap=m.q}
// what the new floors reach: figures on the tower's tile and on placed tiles up to h steps out in the four lines, and tower tops there
function capMoves(q){const [x,y]=unkey(q),W=G.tow[q],tiles=[q],o=[];
  for(let d=0;d<4;d++)for(let j=1;j<=W.h;j++){const k=key(x+DX[d]*j,y+DY[d]*j);if(G.tiles[k]&&!TT[G.tiles[k].t].cap)tiles.push(k)}
  for(const k of tiles){for(const f of G.figs)if(G.sk[f.s]===k&&isFol(f.k))o.push({act:'cap',s:f.s,k:f.k,p:f.p});const T=G.tow[k];if(T&&T.f)o.push({act:'captop',q:k});for(const s of acrOn(k))o.push({act:'capacro',k,p:s})}
  return o}
// a figure leaves the map: a rival's goes to the captor's prisoners, anyone else's goes home; masons and hogs left alone go home too
function retire(owner,k,by){if(by!=null&&owner!==by)P(by).pris.push({p:owner,k});else P(owner).sup[k]++}
function leaveMap(list,by){const roots=new Set(list.map(f=>find(f.s)));
  for(const f of list){sprGone(f);shepHome(f);G.figs.splice(G.figs.indexOf(f),1);retire(f.p,f.k,by)}
  for(const r of roots)for(const g of figsIn(r).slice()){if(g.k!=='bld'&&g.k!=='pig')continue;if(figsIn(r).some(q=>q.p===g.p&&isFol(q.k)))continue;P(g.p).sup[g.k]++;G.figs.splice(G.figs.indexOf(g),1)}}
function doCap(m){const c=G.cur,f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===m.p),k=G.sk[f.s];
  lg(f.p===c.p?`${P(c.p).nm} calls own ${FIGN[f.k]} back from the feature.`:`${P(c.p).nm} takes a ${FIGN[f.k]} of ${P(f.p).nm} prisoner.`,'good');
  leaveMap([f],c.p);fx('cap',{k,fs:[[f.p,f.k]]});exchange(c.p);finishTurn()}
function doCaptop(m){const c=G.cur,W=G.tow[m.q],f=W.f;W.f=null;
  lg(f.p===c.p?`${P(c.p).nm} calls own ${FIGN[f.k]} back from the tower top.`:`${P(c.p).nm} takes a ${FIGN[f.k]} of ${P(f.p).nm} prisoner from the tower top.`,'good');
  retire(f.p,f.k,c.p);fx('cap',{k:m.q,fs:[[f.p,f.k]]});exchange(c.p);finishTurn()}
function doNocap(){lg(`${P(G.cur.p).nm} takes no figure.`);finishTurn()}
// a prisoner each way: when I hold a prisoner of X and X holds one of mine, both go home to their owners (big first, then abbot, then follower)
function pickPris(list,owner){let best=-1,rank=9;list.forEach((q,i)=>{if(q.p!==owner)return;const r=q.k==='big'||q.k==='shw'||q.k==='ph'?0:q.k==='abb'?1:2;if(r<rank){rank=r;best=i}});return best}
function exchange(me){for(const X of G.pl){if(X.i===me)continue;
  for(;;){const mine=P(me).pris,theirs=P(X.i).pris;const a=pickPris(mine,X.i),b=pickPris(theirs,me);if(a<0||b<0)break;
    const [fa]=mine.splice(a,1),[fb]=theirs.splice(b,1);P(X.i).sup[fa.k]++;P(me).sup[fb.k]++;
    lg(`A prisoner exchange: ${P(me).nm} gives back a ${FIGN[fa.k]} to ${P(X.i).nm}, and gets a ${FIGN[fb.k]} back.`,'good')}}}
function doTop(m){const c=G.cur,p=P(c.p);p.sup[m.k]--;G.tow[m.q].f={p:c.p,k:m.k};
  lg(`${p.nm} puts a ${FIGN[m.k]} on top of the tower.`,'good');fx('top',m.q);finishTurn()}
// buying back: once per turn, while placing, with at least 3 points; costs 3 points, pays the holder 3
function buyMoves(){const me=G.cur.p;if(G.cur.bought||P(me).score<3)return[];const o=[];
  for(const H of G.pl){if(H.i===me)continue;for(const k of new Set((H.pris||[]).filter(q=>q.p===me).map(q=>q.k)))o.push({act:'buy',i:H.i,k})}
  return o}
function doBuy(m){const c=G.cur,p=P(c.p),H=P(m.i),j=H.pris.findIndex(q=>q.p===c.p&&q.k===m.k);H.pris.splice(j,1);p.sup[m.k]++;
  p.score-=3;p.sc.extra-=3;H.score+=3;H.sc.extra+=3;c.bought=1;if(G.ex.ms){mkMove(c.p,-3);mkMove(H.i,3)}
  lg(`${p.nm} buys back a ${FIGN[m.k]} from ${H.nm} for 3 points; ${H.nm} gets 3.`,'good');fx('buy',{i:m.i,k:m.k})}
// ---------- the robbers (switch rb) ----------
// asked once a turn, after the mage question: the tile laid has the money bag (flag bag in exp-data); the active seat may move his robber first
function robAsk(){const c=G.cur;if(!G.ex.rb||c.robDone!=null)return false;c.robDone=1;
  if(!TT[G.tiles[c.k].t].bag)return false;
  G.rq=[c.p];G.step='rob';lg(`${P(c.p).nm} may put the robber on a score.`,'big');return true}
// the next seat after the active one, in turn order, whose robber is in stock (null: none)
function robNext(from){for(let i=1;i<G.np;i++){const q=(from+i)%G.np;if(P(q).rob===null)return q}return null}
// the robber moves: a score where another seat than the asked one stands now, or no move
function robMoves(s){const o=[],seen=new Set();for(const q of G.pl){if(q.i===s||seen.has(q.score))continue;seen.add(q.score);o.push({act:'rob',v:q.score})}
  o.push({act:'rob',v:null,no:1});return o}
// the answer: the robber goes to v (or stays); the active seat is asked first, then one more seat with a robber in stock
function doRob(m){const c=G.cur,s=G.rq[0],p=P(s);c.robN=(c.robN||0)+1;
  if(m.v!=null)p.rob=m.v;
  lg(m.v==null?`${p.nm} leaves the robber where it is.`:`${p.nm} puts a robber on ${m.v} points.`,'good');fx('rob',{p:s,v:m.v});
  const nx=c.robN===1?robNext(c.p):null;
  if(nx!=null){G.rq=[nx];return}
  G.rq=null;figStep()}
// ---------- scoring ----------
// every point a seat gains in the game goes through here: score and the sc part; with the robbers (switch rb) a seat's marker that
// moves forward from v robs the robbers standing at v owned by other seats: each gives its owner half the points (rounded up) and goes home.
// why 'rob' marks points won by robbing: they rob nothing, and robbers at the robbing seat's old score move on with it.
function pay(seat,pts,cat,why){const o=P(seat),old=o.score;o.score+=pts;o.sc[cat]+=pts;
  // the messages (switch ms): one marker of the seat moves; the active seat's message is due when that marker stands on a multiple of 5
  if(G.ex.ms&&pts>0){const i=mkPick(seat,pts);o.mk[i]+=pts;if(G.cur&&seat===G.cur.p&&o.mk[i]%5===0)G.cur.msgDue=1}
  if(!G.ex.rb||!(pts>0))return;
  if(why==='rob'){for(const q of G.pl)if(q.rob===old)q.rob=old+pts;return}
  const takers=G.pl.filter(q=>q.i!==seat&&q.rob===old);
  const owners=takers.map(q=>{q.rob=null;return q.i});
  for(const w of owners){const half=Math.ceil(pts/2);lg(`${P(w).nm}’s robber takes ${half} from ${o.nm}.`,'good');fx('score',{r:-1,pts:half,win:[w],by:seat,fs:[],extra:'rob'});pay(w,half,'extra','rob')}}
// the royal messages (switch ms). mkPick: which marker a gain of pts moves. The active seat: the one that lands on a multiple of 5;
// when both or none does, the lower one. Other seats: the lower one (a tie takes marker 0).
function mkPick(seat,pts){const o=P(seat),hit=[0,1].filter(i=>(o.mk[i]+pts)%5===0);
  if(G.cur&&seat===G.cur.p&&hit.length===1)return hit[0];
  return o.mk[0]<=o.mk[1]?0:1}
// points that change a score outside pay (bazaar, buy-back, sprite, final scoring): a gain moves marker 0; a loss comes off the higher marker first (a score below 0 stays on marker 0)
function mkMove(seat,d){const o=P(seat);if(d>=0){o.mk[0]+=d;return}
  let need=-d;for(const i of [0,1].sort((a,b)=>o.mk[b]-o.mk[a])){const t=Math.min(need,o.mk[i]);o.mk[i]-=t;need-=t}o.mk[0]-=need}
// a message of the active seat is due: draw the front message into G.msgUp and run the 'msg' step (at most 10 in a turn)
function msgNext(){const c=G.cur;if(!G.ex.ms||!c||!c.msgDue)return false;c.msgDue=0;
  if((c.msgN||0)>=10)return false;c.msgN=(c.msgN||0)+1;
  G.msgUp=G.msg.shift();G.step='msg';lg(`${P(c.p).nm} draws the “${G.msgUp}” message.`,'big');return true}
// the points of a message with do:1 (the seat's own followers and features, as at the game end); 'tile' and 'one' pay 2 for now
function msgPts(m,p){const feats=ty=>{const out=[];for(const r in G.fd){const F=G.fd[r];if(F.done||F.ty!==ty)continue;const fs=figsIn(+r).filter(f=>f.p===p&&isFol(f.k));if(fs.length)out.push({F,fs})}return out};
  if(m==='road'||m==='town'||m==='priory'){const L=feats(m==='road'?'R':m==='town'?'C':'M');return L.length?Math.min(...L.map(z=>featPoints(z.F,false))):0}
  if(m==='pen')return feats('C').reduce((a,z)=>a+2*(z.F.pen||0),0);
  if(m==='kn')return feats('C').reduce((a,z)=>a+2*z.fs.length,0);
  if(m==='fa')return feats('F').reduce((a,z)=>a+2*z.fs.length,0);
  if(m==='tile'||m==='one')return 0;
  return 2}
const MSG_CAT={road:'road',town:'town',priory:'priory',pen:'town',kn:'town',fa:'field',tile:'extra',one:'extra'};
// the 'msg' step: do:1 takes the message's points, do:0 takes 2 points; the message goes to the end of G.msg and the turn goes on.
// 'tile' (do:1): no points; one more tile is laid after this turn (endTurn). 'one' (do:1): the step 'msg1' when the seat has a follower on the map.
function doMsg(m){const c=G.cur,p=c.p,w=G.msgUp;
  if(m.do&&w==='one'&&m1Own(p).length){c.m1=[];G.step='msg1';lg(`${P(p).nm}’s message “one” sends the followers on the map home.`,'good');return}
  if(m.do&&w==='tile'){c.msgTile=1;lg(`${P(p).nm}’s message “tile” lets the seat lay one more tile after this turn.`,'good');fx('msg',{p,m:w,do:1,pts:0});return msgEnd(w)}
  const pts=m.do?msgPts(w,p):2;
  if(pts>0)pay(p,pts,MSG_CAT[w],'msg');
  lg(`${P(p).nm}’s message “${w}” ${m.do?'pays':'is taken as 2 points, not the message:'} ${pts} point${pts===1?'':'s'}.`,'good');fx('msg',{p,m:w,do:m.do,pts});
  msgEnd(w)}
function msgEnd(w){G.msg.push(w);G.msgUp=null;G.step=null;afterKeeps()}
// the seat's followers on the map: the 'msg1' step lists one move for each
function m1Own(p){return G.figs.filter(f=>f.p===p&&isFol(f.k))}
// the points of a feature for message 'one', as in the final scoring (the seat holds the majority; once per feature)
function m1Pts(F,r,fs,p){if(F.done||!majority(fs).includes(p))return 0;
  if(F.ty==='F'){const {n,q}=fieldCount(F);if(!n)return 0;const hb=G.ex.lb?houseSum(F.tiles):0;return n*(fs.some(f=>f.p===p&&f.k==='pig')?4:3)+q+hb}
  let pts=featPoints(F,false);if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(r).length)pts=magPts(pts,F,magOn(r));if(G.ex.lb&&pts>0)pts+=houseSum(houseKeys(F));return pts}
// the 'msg1' step: one own follower on the map goes home; the seat with the majority on its feature gets the feature's points (once per feature). The step ends with the last follower.
function doMsg1(m){const c=G.cur,p=c.p,f=G.figs.find(q=>q.p===p&&q.s===m.s&&q.k===m.k&&isFol(q.k)),r=find(f.s),F=G.fd[r],fs=figsIn(r);
  const pts=m1Pts(F,r,fs,p);
  if(pts>0){pay(p,pts,F.ty==='F'?'field':F.ty==='C'?'town':F.ty==='R'?'road':'priory','msg1');fx('score',{r,pts,win:[p],by:p,fs:[],extra:'msg1'})}
  lg(`${P(p).nm}’s ${FIGN[f.k]} goes home${pts?` and the feature gives ${pts} point${pts===1?'':'s'}`:''}.`,'good');
  sprGone(f);sendHome([f]);msgEnd('one')}
function nbrCount(x,y){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(G.tiles[key(x+dx,y+dy)])n++;return n}
// a reeve counts the banners of the town he stands in (none: nothing)
function strength(fs){const s={};for(const f of fs){let v=f.k==='f'||f.k==='abb'||f.k==='car'||f.k==='shw'||f.k==='ph'?1:f.k==='big'?2:0;if(f.k==='may'){const F=G.fd[find(f.s)];v=F&&F.ty==='C'?F.pen:0}if(v)s[f.p]=(s[f.p]||0)+v}return s}
function majority(fs){const s=strength(fs);const top=Math.max(0,...Object.values(s));const w=top>0?Object.keys(s).filter(k=>s[k]===top).map(Number):[];return G.ex&&G.ex.hi?hillBreak(fs,w):w}
// the hills box: a tie is broken by the seats with a follower on a hill tile of this feature (only if one of the tied seats has one)
function onHill(f){const T=G.tiles[G.sk[f.s]];return !!(T&&TT[T.t].hill)}
function hillBreak(fs,w){if(w.length<2)return w;const on=w.filter(p=>fs.some(f=>f.p===p&&isFol(f.k)&&onHill(f)));return on.length?on:w}
// the hills box: the vineyards among the 8 tiles round a tile
function vinAround(x,y){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(N&&TT[N.t].vin)n++}return n}
// the way markers (switch ex.si): a tile with flag way 1 = left and ahead, 2 = left and right, 3 = ahead and right. Its road is read in both directions it leaves the tile.
const WAYK={1:['L','A'],2:['L','R'],3:['A','R']};
// the direction a traveller takes when he leaves tile (x,y) through side s and goes on along the road of the neighbour: 'A' ahead, 'L' left, 'R' right; null when the road ends or stops there
function wayDir(x,y,s){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)return null;const j=SIDESEG[N.t][(OPP(s)-N.r+4)%4];if(j<0||TSEG[N.t][j].ty!=='R')return null;
  const o=segWorld(N.t,N.r,j);if(o.length!==2)return null;const e=o.find(q=>q!==OPP(s));return e===s?'A':e===(s+3)%4?'L':e===(s+1)%4?'R':null}
// the correct signs of road F (its tiles with flag way) and the number of different kinds among them; each sign counts once
function waySigns(F){const z={n:0,k:0};if(!G.ex.si||!Array.isArray(F.tiles))return z;const kinds=new Set();
  for(const k of F.tiles){const T=G.tiles[k];if(!T||!TT[T.t].way)continue;const [x,y]=unkey(k);const dirs=[];
    TSEG[T.t].forEach((sg,i)=>{if(sg.ty!=='R'||G.fd[find(T.s0+i)]!==F)return;for(const s of segWorld(T.t,T.r,i))dirs.push(wayDir(x,y,s))});
    for(const K of WAYK[TT[T.t].way])if(dirs.includes(K)){z.n++;kinds.add(K)}}
  z.k=kinds.size;return z}
function featPoints(F,complete){if(F.ty==='C'){const n=F.tiles.length;
  if(F.sg){if(!complete)return 0;return F.cat?2*(n+F.pen):n+F.pen}   // a besieged town: 1 per tile and banner (2 with a basilica); nothing unfinished
  if(complete)return F.cat?3*(n+F.pen):2*(n+F.pen);return F.cat?0:n+F.pen}
  if(F.ty==='R'){const n=F.tiles.length,w=waySigns(F);if(complete)return (F.inn?2*n:n)+w.n*w.k;return (F.inn?0:n)+w.n}
  if(F.ty==='M'&&abbotAt(key(F.x,F.y)))return abbotPts(F.x,F.y);   // an abbot's abbey: never finished, it pays only at the end
  if(F.ty==='M'||F.ty==='G')return complete?9+(F.ty==='M'&&G.ex.hi?3*vinAround(F.x,F.y):0):nbrCount(F.x,F.y);return 0}
function scoreAfter(){const c=G.cur;
  if(G.ex.lo){c.lookS={};for(const k of G.order)if(TT[G.tiles[k].t].look)c.lookS[k]=lookPts(k)}
  for(const r of finRoots(c))if(!G.fd[r].done)complete(r);
  barnScore(c);
  const ms=finPriories(c);
  duelHome(ms);
  for(const r of ms)if(!G.fd[r].done)complete(r)}
// the roads and towns that this tile closes (not done, no open edge), in the order scoreAfter completes them
function finRoots(c){const T=G.tiles[c.k];const [x,y]=unkey(c.k);const roots=new Set();
  TSEG[T.t].forEach((s,i)=>{if(s.ty==='C'||s.ty==='R')roots.add(find(T.s0+i))});
  // the roads of tiles bridged this turn
  for(const bk of c.br||[]){const B=G.tiles[bk];TSEG[B.t].forEach((s,i)=>{if(s.ty==='C'||s.ty==='R')roots.add(find(B.s0+i))})}
  // the roads joined by a tunnel token this turn (see doTun)
  for(const g of c.tunS||[])roots.add(find(g));
  // ferries (switch fr): a road that a ferry joined or reopened may be finished anywhere on the map: every road is looked at
  if(G.ex.fr)for(const r in G.fd)if(G.fd[r].ty==='R')roots.add(+r);
  // the abbey closes the roads and towns of its neighbours: check them too
  if(T.t===ABX)for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;for(const q of sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4))roots.add(find(q))}
  return [...roots].filter(r=>!G.fd[r].done&&G.fd[r].oe.length===0)}
// the priories and abbeys that this tile closes (all of them are decided before any is scored: see duelHome)
function finPriories(c){const [x,y]=unkey(c.k);const ms=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const N=G.tiles[key(x+dx,y+dy)];if(!N||!ring(N.t)||abbotAt(key(x+dx,y+dy)))continue;const mi=TSEG[N.t].findIndex(s=>s.ty==='M'||s.ty==='G');const r=find(N.s0+mi);if(!G.fd[r].done&&nbrCount(x+dx,y+dy)===9&&!ms.includes(r))ms.push(r)}
  return ms}
// the shrine box (switch sh): a priory and a shrine on touching squares, both with a follower and both open, are in a duel.
// When one is finished, the other's follower goes home without points; when both finish this turn, both score.
function duelKind(x,y){const N=G.tiles[key(x,y)];if(!N)return null;if(TT[N.t].shr)return 'shr';if(TT[N.t].mon)return 'pri';return null}
function duelHome(ms){if(!G.ex.sh)return;
  for(const r of ms){const F=G.fd[r],kb=duelKind(F.x,F.y);if(!kb||!figsIn(r).some(f=>isFol(f.k)))continue;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const kp=duelKind(F.x+dx,F.y+dy);if(!kp||kp===kb)continue;
      const N=G.tiles[key(F.x+dx,F.y+dy)],q=find(N.s0+TSEG[N.t].findIndex(s=>s.ty==='M'));
      if(ms.includes(q)||G.fd[q].done)continue;const fq=figsIn(q).filter(f=>isFol(f.k)&&!f.ab);if(!fq.length)continue;   // an abbot is no duel follower
      lg(`The ${FEAT[G.fd[q].ty]} beside a finished one loses its follower: ${P(fq[0].p).nm}’s follower goes home with no points.`,'bad');fx('home',q);fq.forEach(sprGone);sendHome(fq)}}}
function complete(r){// a hamlet whose winner still has a keep may cover it instead of scoring: the question is asked in finishTurn
  if(G.ex.sp&&isHamlet(r)){const win=majority(figsIn(r)).filter(w=>P(w).kee>0);
    if(win.length){const c=G.cur,T=[];for(let i=0;i<G.np;i++){const q=(c.p+i)%G.np;if(win.includes(q))T.push(q)}
      G.fd[r].done=1;(c.keepQ=c.keepQ||[]).push({r,win:T});return}}
  completeNow(r)}
// ---------- lookout towers (switch lo) ----------
// a lookout tile (TT look 1 to 5) pays its seats when a road or town of that tile is finished and a follower of the seat stands on that tile's own segment of it (lookDo, before the feature pays)
// lookPts(k): the points of the lookout on tile k, counted over the 3x3 squares round it (its own square included), before anyone goes home
function lookPts(k){const T=G.tiles[k];if(!T||!TT[T.t].look)return 0;const L=TT[T.t].look,ks=ciNine(k).filter(q=>G.tiles[q]);
  if(L===1)return 2*G.figs.filter(f=>isFol(f.k)&&ks.includes(G.sk[f.s])).length;
  if(L===2)return 2*ks.reduce((a,q)=>a+TT[G.tiles[q].t].C.reduce((b,c)=>b+(c.p||0),0),0);
  if(L===3)return 3*ks.filter(q=>TT[G.tiles[q].t].mon).length;
  if(L===4)return ks.filter(q=>TSEG[G.tiles[q].t].some(s=>s.ty==='R')).length;
  return ks.filter(q=>TSEG[G.tiles[q].t].some(s=>s.ty==='C')).length}
// scoreAfter snapshots the points of every lookout on the board first (G.cur.lookS), so that two features finished in one turn both count the followers before either goes home
function lookDo(F,r){if(!G.ex.lo||(F.ty!=='C'&&F.ty!=='R'))return;
  for(const k of F.tiles){if(!TT[G.tiles[k].t].look)continue;
    const seats=[...new Set(G.figs.filter(f=>isFol(f.k)&&find(f.s)===r&&G.sk[f.s]===k).map(f=>f.p))];if(!seats.length)continue;
    const pts=G.cur.lookS&&k in G.cur.lookS?G.cur.lookS[k]:lookPts(k);
    for(const p of seats){lg(`${P(p).nm}’s follower on the lookout tower scores ${pts} point${pts===1?'':'s'}.`,'good');if(!pts)continue;pay(p,pts,'extra','look');fx('score',{r,pts,win:[p],by:G.cur.p,fs:[],extra:'look',k})}}}
function completeNow(r){const F=G.fd[r];lookDo(F,r);F.done=1;const fs=figsIn(r),win=majority(fs);let pts=featPoints(F,true);const c=G.cur;
  if(G.ex.si&&F.ty==='R'&&win.length){const w=waySigns(F);if(w.n)lg(`Way signs on the road: ${w.n} correct, ${w.k} kind${w.k>1?'s':''}: +${w.n*w.k}.`,'good')}
  // the mage and the witch on a finished road or town: they pay after the taverns and basilicas, then leave the map (see magPts)
  if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(r).length){const on=magOn(r);if(win.length)pts=magPts(pts,F,on);lg(`The ${on.map(w=>MAGN[w]).join(' and ')} leaves the ${FEAT[F.ty]}.`);magLeave(r)}
  // little buildings: the buildings on the feature's tiles add to a feature that pays (see houseKeys)
  if(G.ex.lb&&pts>0&&win.length)pts+=houseSum(houseKeys(F));
  const cat=F.ty==='C'?'town':F.ty==='R'?'road':'priory';G.stats.scored[cat+(F.cat?'+basilica':F.inn?'+tavern':'')]=(G.stats.scored[cat+(F.cat?'+basilica':F.inn?'+tavern':'')]||0)+1;
  const what=F.ty==='C'?`town of ${F.tiles.length} tile${F.tiles.length>1?'s':''}${F.pen?` and ${F.pen} banner${F.pen>1?'s':''}`:''}${F.cat?' with a basilica':''}`:F.ty==='R'?`road of ${F.tiles.length} tile${F.tiles.length>1?'s':''}${F.inn?' with a tavern':''}`:FEAT[F.ty];
  for(const w of win)pay(w,pts,cat,'complete');
  if(G.tea&&win.length)teaPay(pts,r,c);   // before any new teacher (teaAfter, at the end of the turn)
  // the gold switch: a town, road or priory with a winner shares the bars on its tiles (its 3x3 for a priory); see goldShare
  if(G.ex.go&&win.length&&(F.ty==='C'||F.ty==='R'||F.ty==='M'||F.ty==='G'))(c.gl=c.gl||[]).push({ks:F.ty==='C'||F.ty==='R'?F.tiles.slice():ciNine(key(F.x,F.y)),win:win.slice()});
  if(win.length){lg(`The ${what} is finished. ${win.map(w=>P(w).nm).join(' and ')} score${win.length>1?'':'s'} ${pts}.`,'good');fx('score',{r,pts,win,by:c.p,fs:fs.map(f=>[f.p,f.k])})}
  else if(F.ty==='C'||F.ty==='R')lg(`The ${what} is finished. Nobody has a follower there.`);
  showAward(fs,r,c.p);
  if(F.ty==='C'&&win.length&&pts>=16)storyBeat('bigtown',{win,pts});
  // merchants: whoever closes a town takes its goods
  takeGoods(F,c.p);
  crownCheck(F,c.p);
  // everyone standing in it goes home (masons too)
  const spr=G.spr&&G.spr.id&&fs.find(f=>f.s+f.k+f.p===G.spr.id);
  // a cart does not go home at once: it leaves the map and drives on this turn (see nextCart)
  for(const f of fs){if(f.k==='car'){G.figs.splice(G.figs.indexOf(f),1);(c.carts=c.carts||[]).push({p:f.p,k:'car',to:null,r});continue}P(f.p).sup[f.k]++;shepHome(f);G.figs.splice(G.figs.indexOf(f),1)}
  if(fs.length)fx('home',r);c.scored.push({r,pts,win,ty:F.ty});
  // bridge box: a finished feature is offered to the keeps beside it (see payKeeps); roads and towns by their tiles, the rest by their square
  if(G.ex.sp){const keys=F.ty==='C'||F.ty==='R'?F.tiles.slice():[key(F.x,F.y)];(c.fin=c.fin||[]).push({r,pts,keys})}
  // the sprite's follower came home with the figures: its owner scores 3 even without a majority
  if(spr){const o=P(spr.p);pay(spr.p,3,'extra','sprite');lg(`${o.nm}’s sprite was on the finished feature. ${o.nm} scores 3.`,'good');fx('score',{r,pts:3,win:[spr.p],by:c.p,fs:[],extra:'sprite'});G.spr.id=null}}
// a field with a granary and followers: the majority scores for each finished town of the field, then the farmers and hogs go home
// (3 per town, 4 with a hog, when the granary was placed this turn here; 1, or 2 with a hog, when the field was joined to it)
function barnScore(c){const seen=new Set();
  for(const g of G.figs.slice()){if(g.k!=='brn')continue;const r=find(g.s);if(seen.has(r))continue;seen.add(r);
    const F=G.fd[r],fs=figsIn(r).filter(f=>f.k!=='brn');if(!fs.some(f=>isFol(f.k)))continue;
     const {n,q}=fieldCount(F),win=majority(fs),fresh=c.barn!=null&&find(c.barn)===r;
     if(n&&win.length){const per={},hb=G.ex.lb?houseSum(F.tiles):0;for(const w of win){const hog=fs.some(f=>f.p===w&&f.k==='pig');per[w]=(fresh?3:1)*n+q+(hog?n:0)+hb}
      const vals=win.map(w=>per[w]),top=Math.max(...vals);
      for(const w of win)pay(w,per[w],'field','barn');
      lg(`A granary on the field: ${win.map(w=>P(w).nm+' '+per[w]).join(', ')} points.`,'good');
      fx('score',{r,pts:top,win,by1:vals.some(v=>v!==top)?per:undefined,by:c.p,fs:fs.map(f=>[f.p,f.k])});
      G.stats.scored['granary']=(G.stats.scored['granary']||0)+1}
    const spr=G.spr&&G.spr.id&&fs.find(f=>f.s+f.k+f.p===G.spr.id);
         if(spr){const o=P(spr.p);pay(spr.p,3,'extra','sprite');lg(`${o.nm}’s sprite was on the field. ${o.nm} scores 3.`,'good');fx('score',{r,pts:3,win:[spr.p],by:c.p,fs:[],extra:'sprite'});G.spr.id=null}
     showAward(fs,r,c.p);
     const gone=fs.filter(f=>f.k!=='shp');   // a shepherd stays on the field: the granary does not send him home
    if(gone.length){sendHome(gone);fx('home',r)}}}
function storyBeat(kind,d){let t='';
  if(kind==='half')t='Half the tiles are down. Smoke rises from new hearths, and the valley is starting to look like a country.';
  if(kind==='bigtown')t=`A big town is finished. ${d.win.map(w=>P(w).nm).join(' and ')} score ${d.pts} points.`;
  G.story.push({t,n:G.turn});lg('📜 '+t,'story');fx('story',t)}
// ---------- final scoring ----------
function fieldCities(F){const s=new Set();for(const c of F.ct){const r=find(c);if(G.fd[r].done&&!G.fd[r].whb)s.add(r)}return s}
// a keep (bridge box) is not a finished town for the crown; it counts as one finished town for fields
function isKeepRoot(r){return !!(G.fd[r]&&G.fd[r].keep)}
// a field's finished towns: n of them, q of those are keeps (each keep adds 1 to every farmer and granary of the field)
// a besieged finished town counts double for its fields (a keep made from it is a normal keep and counts once)
function fieldCount(F){const cs=[...fieldCities(F)];return {n:cs.reduce((a,r)=>a+(G.fd[r].sg&&!G.fd[r].keep?2:1),0),q:cs.filter(isKeepRoot).length}}
// the hog herd (switch r2, tile R2_IIh): a field holding that tile's field segment 0 (the outer field) adds 1 per finished town, only in the final scoring
function herdOn(F,r){return F.tiles.some(k=>{const T=G.tiles[k];return TT[T.t].herd&&find(T.s0)===r})}
function finalScores(){// returns {per player breakdown} without changing G
  const add={};for(const p of G.pl)add[p.i]={road:0,town:0,priory:0,field:0,goods:0,extra:0};const det=[];
  // the showmaster on an open feature or field scores 2 per circus or acrobat tile round him, with or without the majority
  for(const r in G.fd){if(G.fd[r].done)continue;for(const f of figsIn(+r)){if(f.k!=='shw')continue;const pts=showPts(G.sk[f.s]);if(!pts)continue;add[f.p].extra+=pts;det.push({ty:'H',r:-1,pts,win:[f.p],k:'shw'})}}
  for(const r in G.fd){const F=G.fd[r];const root=+r;if(F.done)continue;const fs=figsIn(root);if(!fs.length)continue;const win=majority(fs);if(!win.length)continue;
         if(F.ty==='F'){const {n,q}=fieldCount(F);if(!n)continue;const ptsBy={},hb=G.ex.lb?houseSum(F.tiles):0,hd=G.ex.r2&&herdOn(F,root)?n:0;for(const w of win){const pig=fs.some(f=>f.p===w&&f.k==='pig');ptsBy[w]=n*(pig?4:3)+q+hb+hd;add[w].field+=ptsBy[w]}det.push({ty:'F',r:root,n,win,ptsBy});continue}
    let pts=featPoints(F,false);const cat=F.ty==='C'?'town':F.ty==='R'?'road':'priory';if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(root).length)pts=magPts(pts,F,magOn(root));if(G.ex.lb&&pts>0)pts+=houseSum(houseKeys(F));for(const w of win)add[w][cat]+=pts;det.push({ty:F.ty,r:root,pts,win})}
  if(G.ex.tb)for(const g of GOODS){const top=Math.max(...G.pl.map(p=>p.goods[g]));if(top>0)for(const p of G.pl)if(p.goods[g]===top)add[p.i].goods+=10}
  // every granary scores 4 per finished town of its field for its owner (all granaries of one field each score)
  for(const g of G.figs){if(g.k!=='brn')continue;const r=find(g.s),F=G.fd[r];const {n,q}=fieldCount(F);if(!n)continue;const pts=4*n+q;add[g.p].field+=pts;det.push({ty:'B',r,n,pts,win:[g.p]})}
  // the sprite's owner scores 3 if the feature under his follower is still open at the end (fields too, even without a finished town)
  if(G.spr&&G.spr.id){const sf=G.figs.find(f=>f.s+f.k+f.p===G.spr.id);if(sf){const r=find(sf.s);if(!G.fd[r].done){add[sf.p].extra+=3;det.push({ty:'S',r,pts:3,win:[sf.p]})}}}
  // the acrobats on the map: 5 each to its owner; a sprite on a stack still standing scores its owner 3
  for(const k in G.acr||{})for(const s of G.acr[k]){add[s].extra+=5;det.push({ty:'A',r:-1,pts:5,win:[s],k:'acro',at:k})}
  if(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')){const sd=+G.spr.id.split(':')[2];add[sd].extra+=3;det.push({ty:'S',r:-1,pts:3,win:[sd]})}
  // the crown holder scores 1 per closed town, the outlaw holder 1 per closed road
  if(G.kr){const K=G.kr;const nC=Object.keys(G.fd).filter(r=>G.fd[r].ty==='C'&&G.fd[r].done&&!G.fd[r].whb&&!isKeepRoot(+r)).length,nR=Object.keys(G.fd).filter(r=>G.fd[r].ty==='R'&&G.fd[r].done).length;
    if(K.crown!=null&&nC>0){add[K.crown].extra+=nC;det.push({ty:'K',r:-1,pts:nC,win:[K.crown],k:'crown'})}
    if(K.outlaw!=null&&nR>0){add[K.outlaw].extra+=nR;det.push({ty:'K',r:-1,pts:nR,win:[K.outlaw],k:'outlaw'})}}
  // the fruit tokens the seats still hold pay 1 point each (switch tr)
  if(G.ex.tr)for(const p of G.pl){const n=p.frt.reduce((a,b)=>a+b,0);if(n){add[p.i].extra+=n;det.push({ty:'FR',r:-1,pts:n,win:[p.i],k:'fruit'})}}
  // the bars the seats hold pay (switch go); the bars left on the map are lost
  if(G.ex.go)for(const p of G.pl){const pts=goldPts(p.bars);if(pts){add[p.i].extra=(add[p.i].extra||0)+pts;det.push({ty:'G$',r:-1,pts,win:[p.i],k:'gold'})}}
  // every gift card still held pays 2 points (switch gi)
  if(G.ex.gi)for(const p of G.pl){const n=p.gf.length;if(n){add[p.i].extra+=2*n;det.push({ty:'GF',r:-1,pts:2*n,win:[p.i],k:'gift'})}}
  return {add,det}}
// the abbey: a hole is a empty square with four placed neighbours
function holes(){return Object.keys(G.frontier).map(unkey).filter(([x,y])=>[0,1,2,3].every(s=>G.tiles[key(x+DX[s],y+DY[s])])).filter(([x,y])=>shrOK(ABX,x,y))}
function doAbbey(m){const c=G.cur,p=P(c.p);p.abbey=0;G.total++;if(!G.abq)G.turn++;
  c.t=ABX;place(ABX,0,m.x,m.y);c.k=key(m.x,m.y);G.step='fig';
  lg(`${p.nm} lays an abbey into the gap.`,'good');fx('place',c.k);
  if(mageAsk())return;
  if(robAsk())return;
  figStep()}
// the last round: the seats with an abbey, in turn order from the seat that found no tile, may lay it into a hole or pass
function abAdvance(){const q=G.abq.length?G.abq.shift():null;
  if(q==null||!holes().length){G.abq=[];G.abDone=true;finish();return}
  G.cur={p:q,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre'}
// the game ends, unless a seat with an abbey gets one more chance first (the seat that found no tile starts)
function finish(p){if(G.over)return;if(G.baz)return;if((G.bazQ&&G.bazQ.length)||G.bazDue){turnsOver();return}   // the bazaar still has tiles: it goes first
  if(G.ex.ab&&G.abq==null&&!G.abDone&&p!=null){const seats=[];for(let i=0;i<G.np;i++){const q=(p+i)%G.np;if(P(q).abbey)seats.push(q)}if(seats.length&&holes().length){G.abq=seats;abAdvance();return}}
  if(G.cap&&capEndStart())return;
  endGame()}
function endGame(){G.step=null;
  // the circus: the tent's value is scored once more (see finish); the tent leaves the board
  if(G.cir&&G.cir.at!=null){scoreCircus();G.cir.at=null;G.cir.val=null}
  // an unpaid keep lets its follower go home (supply); the keep itself scores nothing
  if(G.keeps)for(const K of G.keeps)if(K.k&&!K.paid){P(K.p).sup[K.k]++;K.k=null}
  // the robbers still standing pay their owners 3 each, before the final scoring (no robbing: why 'rob')
  const robD=[];if(G.ex.rb){const owed=G.pl.filter(p=>p.rob!==null);for(const p of owed)p.rob=null;   // all cleared first: no robber is moved or paid twice
    for(const p of owed){pay(p.i,3,'extra','rob');lg(`${p.nm}’s robber stands on the board. ${p.nm} scores 3.`,'good');robD.push({ty:'R$',r:-1,pts:3,win:[p.i],k:'robber'})}}
  const {add,det}=finalScores();det.push(...robD);
  for(const d of det){if(d.ty==='S'||d.ty==='K'||d.ty==='H'||d.ty==='A'||d.ty==='G$'||d.ty==='R$'||d.ty==='FR'||d.ty==='GF')continue;if(d.ty==='B'){G.stats.scored['granary']=(G.stats.scored['granary']||0)+1;continue}if(d.ty==='F'){if(!d.n)continue;G.stats.scored['field']=(G.stats.scored['field']||0)+1;if(G.figs.some(f=>f.k==='pig'&&find(f.s)===d.r&&d.win.includes(f.p)))G.stats.scored['field+hog']=(G.stats.scored['field+hog']||0)+1}
    else{const F=G.fd[d.r];const k='end-'+(d.ty==='C'?'town':d.ty==='R'?'road':'priory');G.stats.scored[k]=(G.stats.scored[k]||0)+1;if(F.cat||F.inn)G.stats.scored[k+'-zero']=(G.stats.scored[k+'-zero']||0)+1}}
  if(G.ex.tb&&G.pl.some(p=>GOODS.some(g=>p.goods[g])))G.stats.scored['goods-majority']=1;
  for(const p of G.pl){const a=add[p.i];p.end=a;for(const k in a){p.score+=a[k];if(G.ex.ms)mkMove(p.i,a[k])}}
  lg('The last tile is down. Unfinished roads, towns and priories score. Then farmers score.','big');
  for(const p of G.pl){const a=p.end;const bits=Object.entries(a).filter(([k,v])=>v).map(([k,v])=>`${k} ${v}`);lg(`${p.nm}: ${bits.length?bits.join(', '):'nothing more'} → ${p.score}.`)}
  const top=Math.max(...G.pl.map(p=>p.score));const w=G.pl.filter(p=>p.score===top);
  G.over={win:w.map(p=>p.i),scores:G.pl.map(p=>p.score)};G.winner=w.map(p=>p.nm).join(' & ');G.winText=`${G.winner} ${w.length>1?'tie':'wins'} with ${top} points.`;lg('🏆 '+G.winText,'big');fx('win')}
// ---------- probe: what a placement would do, without changing anything (for the computer, previews and tests) ----------
function probe(t,r,x,y){const k=key(x,y),segs=segsOf(t),n=segs.length;const par=[];const node={};let nn=n;for(let i=0;i<n;i++)par.push(i);
  const nodeOf=root=>{if(node[root]==null){node[root]=nn++;par.push(node[root])}return node[root]};
  const f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};const link=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[b]=a};const cut=new Set();
  for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];if(!N)continue;const ty=edgeT(t,r,s);
    if(ty==='C'||ty==='R'){const a=SIDESEG[t][(s-r+4)%4],b=find(N.s0+SIDESEG[N.t][(OPP(s)-N.r+4)%4]);link(a,nodeOf(b));cut.add(k+','+s);cut.add(nk+','+OPP(s))}
    for(const [hh,nh] of [[2*s,2*OPP(s)+1],[2*s+1,2*OPP(s)]]){const a=HALFSEG[t][(hh-2*r+8)%8],b=HALFSEG[N.t][(nh-2*N.r+8)%8];if(a>=0&&b>=0)link(a,nodeOf(find(N.s0+b)))}}
  const roots=Object.keys(node).map(Number);const grp={};
  const gOf=i=>{const g=f(i);if(!grp[g])grp[g]={id:g,segs:[],roots:[],ty:null};return grp[g]};
  for(let i=0;i<n;i++){const g=gOf(i);g.segs.push(i);g.ty=segs[i].ty}
  for(const rt of roots){const g=gOf(node[rt]);g.roots.push(rt)}
  const nb=nbrCount(x,y)+1;const out=[];
  for(const id in grp){const g=grp[id];if(!g.segs.length)continue;const ty=g.ty;
    if(ty==='C'||ty==='R'){const tiles=new Set([k]);let oe=[],pen=0,inn=0,cat=0;const gd={wine:0,grain:0,cloth:0};
      for(const rt of g.roots){const F=G.fd[rt];for(const q of F.tiles)tiles.add(q);oe=oe.concat(F.oe);if(ty==='C'){pen+=F.pen;cat=cat||F.cat;for(const q of GOODS)gd[q]+=F.gd[q]}else inn=inn||F.inn}
      for(const i of g.segs){const s=segs[i];for(const e of s.e)oe.push(k+','+((e+r)%4));if(ty==='R'&&tunL(t).includes(i))oe.push(tunPseudo(k,i));if(ty==='C'){pen+=s.p;cat=cat||s.cat;if(s.g)gd[s.g]++}else inn=inn||s.inn}
      oe=oe.filter(e=>!cut.has(e));g.tiles=tiles.size;g.oe=oe;g.pen=pen;g.cat=cat;g.inn=inn;g.gd=gd;g.done=oe.length===0}
    else if(ty==='F'){const cs=new Set();for(const rt of g.roots)for(const c of G.fd[rt].ct)cs.add(find(c));g.cityRoots=[...cs];g.localCities=[];for(const i of g.segs)for(const c of segs[i].ac)g.localCities.push(c)}
    else{g.nb=nb;g.done=nb===9}
    g.figs=[];for(const rt of g.roots)for(const q of figsIn(rt))g.figs.push(q);out.push(g)}
  const segGroup=[];for(let i=0;i<n;i++){const g=f(i);segGroup[i]=out.findIndex(q=>q.id===g)}
  // neighbouring priories this tile would complete
  const mons=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(!N||!ring(N.t)||abbotAt(key(x+dx,y+dy)))continue;const mi=TSEG[N.t].findIndex(s=>s.ty==='M'||s.ty==='G');const rt=find(N.s0+mi);if(!G.fd[rt].done&&nbrCount(x+dx,y+dy)===8)mons.push(rt)}
  return {groups:out,segGroup,mons}}
// ---------- the move list ----------
function sideToAct(){if(!G||G.over||!G.cur)return -1;if(G.step==='baz'){const b=G.baz;return b.pick==null||!b.ask.length?b.who:b.ask[0]}if(G.step==='wyrm')return G.wyr.mv.p;if(G.step==='cart')return G.cur.carts[0].p;  if(G.step==='keep')return G.cur.keepQ[0].win[0];if(G.step==='sign')return G.sq.add==null?G.cur.p:G.sq.ask[0];if(G.step==='rob')return G.rq[0];if(G.step==='wplag')return G.wq[0];if(G.step==='capout')return G.cur.coq[0].p;if(G.step==='capend')return G.cap.eq[0];return G.cur.p}
function validMoves(s){if(!G||G.over)return[];if(s===undefined)s=sideToAct();if(s!==sideToAct()||s<0)return[];
  if(G.step==='place'){const o=legalPlacements(G.cur.t).map(q=>({act:'place',x:q.x,y:q.y,r:q.r}));
    o.push(...bridgePlacements(G.cur.t,G.cur.p,!!G.cur.bridged).map(q=>({act:'place',x:q.x,y:q.y,r:q.r,b:q.b})));
    if(G.tow)o.push(...buyMoves());if(G.ex.gi&&!G.cur.gfUsed)o.push(...giftMoves());if(G.fv&&!G.cur.fled)o.push(...fleeMoves());return o}
  if(G.step==='pre'){const h=holes().map(([x,y])=>({act:'abbey',x,y}));return G.abq?h.concat([{act:'pass'}]):[{act:'draw'}].concat(h)}
  if(G.step==='fig')return figMoves(s);
  if(G.step==='gold')return goldCands(G.cur.k).map(k=>({act:'gold',k}));
  if(G.step==='mage')return mageMoves();
  if(G.step==='rob')return robMoves(s);
  if(G.step==='cap')return capMoves(G.cur.cap).concat([{act:'nocap'}]);
  if(G.step==='wyrm')return wyrmDirs().map(d=>({act:'wyrm',d}));
  if(G.step==='cart')return G.cur.carts[0].to.map(s=>({act:'cart',s})).concat([{act:'cart',s:-1}]);
  if(G.step==='keep')return [{act:'keep',yes:1},{act:'keep',yes:0}];if(G.step==='baz')return bazMoves();
  if(G.step==='sign')return signMoves(s);
  if(G.step==='flock')return [{act:'flock',go:1},{act:'flock',go:0}];
  if(G.step==='flea')return fleaMoves();
  if(G.step==='capin')return capinMoves();if(G.step==='capov')return CPQ.map(q=>({act:'capov',q}));
  if(G.step==='capout')return capoutMoves();if(G.step==='capend')return capEndMoves(G.cap.eq[0]);
  if(G.step==='msg')return [{act:'msg',do:1},{act:'msg',do:0}];
  if(G.step==='msg1'){const o=[],seen=new Set();for(const f of m1Own(G.cur.p)){const id=f.s+'|'+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'msg1',s:f.s,k:f.k})}}return o}
  if(G.step==='ferry')return ferryMoves();
  if(G.step==='fmove')return fmoveMoves();
  if(G.step==='fruit')return fruitMoves().concat([{act:'nofruit'}]);
  if(G.step==='gcash')return cashCands(G.cur.p);
  if(G.step==='gtwo')return G.cur.two.map((t,i)=>({act:'gtwo',i})).filter(m=>giftPlaceable(G.cur.two[m.i]));
  if(G.step==='gsyn')return synodCands(G.cur.p);if(G.step==='gswp')return sweepCands();if(G.step==='glie')return lieCands(G.cur.p);
  if(G.step==='wplag')return wplagMoves();
  if(G.step==='land')return flyCands(G.cur.k,G.cur.roll,G.cur.fly.k).map(q=>({act:'land',s:q.s}));return[]}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function isLegal(m,s){
  // the auction: a pick may name any whole price 0 to 99, a bid any whole price above the top bid up to 99
  if(G.step==='baz'&&m.act==='pick'&&G.baz.pick==null)return Number.isInteger(m.i)&&m.i>=0&&m.i<G.baz.tiles.length&&Number.isInteger(m.b)&&m.b>=0&&m.b<=99&&(!(G.rules&&G.rules.nobid)||m.b===0);
  if(G.step==='baz'&&m.act==='bid'&&G.baz.ask.length)return Number.isInteger(m.b)&&m.b>G.baz.bid&&m.b<=99;
  if(m.act==='place'){if(G.step!=='place'||!TT[G.cur.t]||!symRots(G.cur.t).includes(m.r))return false;
  if(m.b)return bridgePlacements(G.cur.t,G.cur.p,!!G.cur.bridged).some(q=>q.x===m.x&&q.y===m.y&&q.r===m.r&&q.b[0]===m.b[0]&&q.b[1]===m.b[1]);
  return canPlace(G.cur.t,m.r,m.x,m.y)}return validMoves(s).some(x=>same(x,m))}
function performMove(m,s){if(s===undefined)s=sideToAct();if(!G||G.over||s!==sideToAct()||!m||!isLegal(m,s))return {success:false,error:'illegal move '+JSON.stringify(m)};
  const before=G.cur;if(G.fv)G.fv.just=null;   // the tile that just got a flea is named only for the move that put it
  switch(m.act){
    case 'place':doPlace(m);break;
    case 'fig':doFig(m);break;
    case 'gold':doGold(m);break;
    case 'mage':doMage(m);break;
    case 'rob':doRob(m);break;
    case 'abb':doAbbot();break;
    case 'skip':finishTurn();break;
    case 'wyrm':doWyrm(m);break;
    case 'flea':doFlea(m);break;
    case 'flee':doFlee(m);break;
    case 'lady':doLady(m);break;
    case 'gate':doGate(m);break;
    case 'spr':doSpr(m);break;
    case 'acro':doAcro(m);break;
    case 'pyr':doPyr(m);break;
    case 'capacro':doCapAcro(m);break;
    case 'tower':doTower(m);break;
    case 'top':doTop(m);break;
    case 'cap':doCap(m);break;
    case 'captop':doCaptop(m);break;
    case 'nocap':doNocap(m);break;
    case 'buy':doBuy(m);break;
    case 'draw':{const c=G.cur;drawTurn(c.p,c.bonus);break}
    case 'abbey':doAbbey(m);break;
    case 'pass':abAdvance();break;
    case 'cart':doCart(m);break;
    case 'barn':doBarn(m);break;
    case 'bridge':doBridge(m);break;
    case 'tun':doTun(m);break;
    case 'esc':doEsc(m);break;
    case 'back':doBack(m);break;
    case 'prot':doProt(m);break;
    case 'house':doHouse(m);break;
    case 'keep':doKeep(m);break;
    case 'flock':doFlock(m);break;
    case 'capin':doCapin(m);break;
    case 'capov':doCapov(m);break;
    case 'capno':doCapno();break;
    case 'capout':doCapout(m);break;
    case 'capend':doCapend(m);break;
    case 'capstay':doCapstay();break;
    case 'msg':doMsg(m);break;
    case 'msg1':doMsg1(m);break;
    case 'wplag':doWplag(m);break;
    case 'crown':doCrown(m);break;
    case 'fly':doFly(m);break;
    case 'ferry':doFerry(m);break;
    case 'fmove':doFmove(m);break;
    case 'fkeep':doFkeep();break;
    case 'fruit':doFruit(m);break;
    case 'nofruit':doNofruit();break;
    case 'gift':doGift(m);break;
    case 'gcash':doGcash(m);break;
    case 'gtwo':doGtwo(m);break;
    case 'gsyn':doGsyn(m);break;
    case 'gswp':doGswp(m);break;
    case 'glie':doGlie(m);break;


    case 'land':flyLand(m.s);break;
    case 'sign':doSign(m);break;
    case 'sadd':doSadd(m);break;
    case 'stake':doStake(m);break;
    case 'spass':signAnswer();break;
    case 'pick':case 'bid':case 'nobid':case 'take':doBaz(m);break;case 'sell':if(G.step==='fruit')doFruitSell(m);else doBaz(m);break}
  UI.mv={p:s,m,k:before.k};
  if(typeof onMoveDone==='function')onMoveDone(m,s,before);
  if(typeof refresh==='function'&&!UI.sim)refresh();return {success:true}}
// ---------- orchards (switch ex.tr): a tree tile gets four fruit tokens; a follower near it harvests a token or sells fruit (see fruitDue) ----------
// the tokens of a laid tree tile are made once (from preFig): G.fru[k]={f: its fruit 1..6, v: the values, top first}
function trInit(k){const t=TT[G.tiles[k].t];if(!t.tree||G.fru[k])return;G.fru[k]={f:t.tree,v:shuffle([5,4,3,2])}}
// a tree tile (laid) among the tile k and its eight neighbours
function treeNear(k){const [x,y]=unkey(k);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(G.fru[key(x+dx,y+dy)])return true;return false}
// the tree tiles with tokens left among the tile k and its eight neighbours
function frNear(k){const [x,y]=unkey(k),o=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const q=key(x+dx,y+dy);if(G.fru[q]&&G.fru[q].v.length)o.push(q)}return o}
// every set of 1 to 4 different fruits of the list h (sorted in, so each set comes out sorted)
function frSets(h){const o=[];const rec=(i,cur)=>{if(cur.length)o.push(cur.slice());if(cur.length<4)for(let j=i;j<h.length;j++){cur.push(h[j]);rec(j+1,cur);cur.pop()}};rec(0,[]);return o}
const FRPTS=[3,6,10,15];
function fruitMoves(){const p=P(G.cur.p),h=[1,2,3,4,5,6].filter(f=>p.frt[f-1]>0);return frNear(G.cur.k).map(k=>({act:'fruit',k})).concat(frSets(h).map(set=>({act:'sell',set})))}
// the step 'fruit': once a turn, after the figure step and the questions; the seat's figure stands on the new tile, a tree is on or beside it, and a harvest or sale is possible
function fruitDue(){const c=G.cur;if(!G.ex.tr||c.frDone||!c.k)return false;c.frDone=1;
  if(!c.figPlaced||!treeNear(c.k)||!G.figs.some(f=>f.p===c.p&&G.sk[f.s]===c.k))return false;
  if(!fruitMoves().length)return false;G.step='fruit';lg(`${P(c.p).nm} may harvest fruit or sell it.`,'big');return true}
// harvest: the top token pays its value at once and goes to the seat's fruit
function doFruit(m){const c=G.cur,p=P(c.p),F=G.fru[m.k],v=F.v.shift();p.frt[F.f-1]++;
  pay(c.p,v,'extra','fruit');lg(`${p.nm} harvests a fruit token worth ${v}.`,'good');G.step='fig';finishTurn()}
// sale: the tokens of the set leave the game; 3, 6, 10 or 15 points for 1, 2, 3 or 4 kinds
function doFruitSell(m){const c=G.cur,p=P(c.p),n=m.set.length,pts=FRPTS[n-1];
  for(const f of m.set){p.frt[f-1]--;G.frS++}
  pay(c.p,pts,'extra','sell');lg(`${p.nm} sells ${n} kind${n>1?'s':''} of fruit for ${pts} points.`,'good');G.step='fig';finishTurn()}
function doNofruit(){lg(`${P(G.cur.p).nm} lets the fruit be.`);G.step='fig';finishTurn()}
// ---------- peasant risings (switch ex.ri): a rising tile sends the followers of one feature kind home, unless they are protected ----------
const RISEF={1:'C',2:'R',3:'M'},RISEW={C:'towns',R:'roads',M:'priories'};   // the tile's flag: 1 towns, 2 roads, 3 priories
// set-up: three of the rising tiles are kept out of the bag
function riDrop(main){for(let n=0;n<3;n++){const R=main.map((t,i)=>TT[t].rise?i:-1).filter(i=>i>=0);if(!R.length)break;main.splice(R[rnd(R.length)],1)}}
// a rising tile is drawn: from the active seat on, each seat pays 2 for each protected follower of that kind and sends its others home; the first seat that sends one home ends it
function riseDo(t,p){const ty=RISEF[TT[t].rise],pts=G.pl.map(()=>0),home=[];let hit=null;
  lg(`The peasants rise against the ${RISEW[ty]}.`,'big');
  for(let i=0;i<G.np&&hit==null;i++){const s=(p+i)%G.np;
    const mine=G.figs.filter(f=>f.p===s&&isFol(f.k)&&!G.fd[find(f.s)].done&&G.fd[find(f.s)].ty===ty);
    for(const f of mine.filter(f=>f.pr)){pay(s,2,'extra','rise');pts[s]+=2;lg(`${P(s).nm}’s protected ${FIGN[f.k]} brings 2 points.`,'good')}
    const open=mine.filter(f=>!f.pr);
    if(open.length){hit=s;for(const f of open){sprGone(f);home.push({p:s,k:f.k});lg(`${P(s).nm}’s ${FIGN[f.k]} goes home.`,'bad')}sendHome(open)}}
  if(hit==null)lg('No follower is hit.');
  fx('rise',{kind:ty,hit,home,pts})}
// protection, when the figure is put: a normal follower on a road, town or priory of the new tile may be protected at once (a move with pr:1)
function riMoves(pi,T,o){const n=o.length;
  for(let i=0;i<n;i++){const m=o[i];if(m.act==='fig'&&isFol(m.k)&&['C','R','M'].includes(TSEG[T.t][m.l].ty))o.push({...m,pr:1})}
  // protection without a figure: one of my followers on an unfinished road, town or priory for 2 points; it ends the step like skip
  if(!G.cur.figPlaced)for(const f of G.figs){if(f.p!==pi||!isFol(f.k)||f.pr)continue;if(['C','R','M'].includes(G.fd[find(f.s)].ty))o.push({act:'prot',s:f.s,k:f.k})}}
function riCharge(seat,pts){const o=P(seat);o.score-=pts;o.sc.extra-=pts;if(G.ex.ms)mkMove(seat,-pts);lg(`${o.nm} pays ${pts} points to protect a follower.`,'bad')}
function doProt(m){const c=G.cur,p=P(c.p);const f=G.figs.find(q=>q.s===m.s&&q.k===m.k&&q.p===c.p);f.pr=1;riCharge(c.p,2);
  lg(`${p.nm}’s ${FIGN[f.k]} is protected.`,'good');fx('prot',{p:c.p,k:f.k});finishTurn()}
// ---------- ferries (switch ex.fr): a follower on a road of a new lake tile lets a ferry join two of its roads ----------
// every pair a<b of the road segments (local numbers) of tile k
function ferryPairs(k){const T=G.tiles[k],R=[];segsOf(T.t).forEach((s,i)=>{if(s.ty==='R')R.push(i)});const o=[];for(const a of R)for(const b of R)if(a<b)o.push([a,b]);return o}
function ferryMoves(){const c=G.cur;return ferryPairs(c.k).map(([a,b])=>({act:'ferry',k:c.k,a,b}))}
// the step 'ferry' follows the figure step of every new lake tile, with or without a follower on it (see finishTurn)
function ferryDue(){const c=G.cur;if(!G.ex.fr||c.ferDone||!c.k||!TT[G.tiles[c.k].t].lakef)return false;
  c.ferDone=1;if(G.ferL<=0||!ferryPairs(c.k).length)return false;G.step='ferry';lg('A ferry must be laid across the lake.','big');return true}
// the ferry joins the two roads: G.fer, G.ferL down by one, all road roots rebuilt; then the turn goes on (scoring)
function doFerry(m){const c=G.cur,p=P(c.p);G.fer[m.k]=[m.a,m.b];G.ferL--;
  lg(`${p.nm} lays a ferry across the lake: two roads become one.`,'good');
  G.step='fig';roadsAnew();finishTurn()}
// moving a ferry (switch ex.fr): once a turn, the lake tiles whose ferry may be moved are listed in c.fmq (see fmqList); each entry is one step 'fmove'
function moveDue(){const c=G.cur;if(!G.ex.fr)return false;
  if(!c.fmqDone){c.fmqDone=1;c.fmq=fmqList(c)}
  if(!c.fmq.length)return false;G.step='fmove';lg('A ferry may be moved.','big');return true}
// the lake tiles with a ferry that the roads of the new tile c.k reach: each road segment of c.k is walked away from c.k, tile to tile across matching road sides;
// through a lake tile only along its ferry pair; the first tile with a ferry on the way is listed (once). The ferry on c.k itself is never listed.
function fmqList(c){const T=G.tiles[c.k],out=[];if(!T)return out;
  TSEG[T.t].forEach((s,i)=>{if(s.ty!=='R')return;
    for(const side of segWorld(T.t,T.r,i)){let [x,y]=unkey(c.k),tt=T.t,tr=T.r,e=side;
      for(;;){const dx=x+DX[e],dy=y+DY[e],nk=key(dx,dy),N=G.tiles[nk];
        if(!N||nk===c.k||edgeT(tt,tr,e)!=='R'||edgeT(N.t,N.r,OPP(e))!=='R')break;
        const j=SIDESEG[N.t][(OPP(e)-N.r+4)%4];if(j<0||TSEG[N.t][j].ty!=='R')break;
        if(G.fer[nk]){if(G.fer[nk].includes(j)&&!out.includes(nk))out.push(nk);break}
        const ex=segWorld(N.t,N.r,j).find(q=>q!==OPP(e));if(ex===undefined)break;
        x=dx;y=dy;tt=N.t;tr=N.r;e=ex}}});
  return out}
// the moves of the entry c.fmq[0]: every other ferry pair of that lake tile, or keep it
function fmoveMoves(){const c=G.cur,k=c.fmq[0],cur=G.fer[k];
  return ferryPairs(k).filter(([a,b])=>a!==cur[0]||b!==cur[1]).map(([a,b])=>({act:'fmove',k,a,b})).concat([{act:'fkeep'}])}
// the ferry of the entry moves to the other pair; the roads are rebuilt; a mason whose road holds no follower of its seat goes home
function doFmove(m){const c=G.cur,p=P(c.p);G.fer[m.k]=[m.a,m.b];c.fmq.shift();
  fx('fmove',{k:m.k,a:m.a,b:m.b});lg(`${p.nm} moves a ferry across the lake.`,'good');
  G.step='fig';roadsAnew();masonsHome();finishTurn()}
function doFkeep(){const c=G.cur;c.fmq.shift();G.step='fig';finishTurn()}
function masonsHome(){for(const f of G.figs.slice()){if(f.k!=='bld'||!G.figs.includes(f))continue;
  if(!figsIn(find(f.s)).some(q=>q.p===f.p&&isFol(q.k))){lg(`${P(f.p).nm}’s mason has no follower left on its road and goes home.`,'bad');sendHome([f])}}}
// every road on the map as a string of its sorted segment numbers, with its root: {set:root}
function roadSets(){const m={};for(let i=0;i<G.par.length;i++){const k=G.sk[i];if(k==null||!G.tiles[k])continue;const s=TSEG[G.tiles[k].t][G.sl[i]];if(!s||s.ty!=='R')continue;const r=find(i);(m[r]=m[r]||[]).push(i)}
  const o={};for(const r in m)o[m[r].join(',')]=+r;return o}
// the roads of the map from scratch: each segment of type R is its own root, the matching road sides are merged (bridge roads too), then the ferries are merged.
// Open edges are the road sides that face an empty square. A road is done only when it was scored already as the same set and has no open edge.
function roadsAnew(){
  const was=roadSets(),done=new Set(Object.keys(was).filter(q=>G.fd[was[q]].done));
  for(const r in G.fd)if(G.fd[r].ty==='R')delete G.fd[r];
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);segsOf(T.t).forEach((s,i)=>{if(s.ty!=='R')return;const g=T.s0+i;G.par[g]=g;G.fd[g]=initFd(T.t,T.r,i,x,y);G.fd[g].oe=[]})}
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;
    if(edgeT(T.t,T.r,s)!=='R'||edgeT(N.t,N.r,OPP(s))!=='R')continue;
    const mine=sideOwn(T.t,T.s0,(s-T.r+4)%4),nb=sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4);
    for(const a of mine)for(const b of nb)merge(a,b)}}
  // the segments of one road stay in its set; the open edges below are rebuilt from scratch
  for(const k in G.fer){const T=G.tiles[k],[a,b]=G.fer[k];merge(T.s0+a,T.s0+b)}
  for(const [a,b] of G.tunJ||[])merge(tunSeg(a),tunSeg(b));
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);segsOf(T.t).forEach((s,i)=>{if(s.ty!=='R')return;const g=T.s0+i;
    for(const e of segWorld(T.t,T.r,i))if(!G.tiles[key(x+DX[e],y+DY[e])])G.fd[find(g)].oe.push(k+','+e)
    if(tunL(T.t).includes(i)&&!tunJoined(k,i))G.fd[find(g)].oe.push(tunPseudo(k,i))})}
  // a road stays done only when it is closed and the same set of segments was scored before
  const now=roadSets();for(const q in now){const F=G.fd[now[q]];F.done=!F.oe.length&&done.has(q)?1:0}}
// ---------- gift cards (switch gi): a seat that lays a tile on a road or town of another seat gets a card; a card is opened before a tile is laid ----------
// the tile just laid joins a road or town that held other tiles, and the majority of that feature is some seat but not the active one: one card (top of the deck)
function giftCheck(c){const T=G.tiles[c.k];if(!T)return;
  const hit=segsOf(T.t).some((s,i)=>{if(s.ty!=='C'&&s.ty!=='R')return false;const r=find(T.s0+i);if(G.fd[r].tiles.length<2)return false;const w=majority(figsIn(r));return w.length>0&&!w.includes(c.p)});
  if(hit)giftDraw(c.p)}
// the top card of the deck; an empty deck takes the discard in and is shuffled first; both empty: no card
function giftDraw(p){if(!G.gft.length){if(!G.gfd.length)return;G.gft=shuffle(G.gfd);G.gfd=[]}
  P(p).gf.push(G.gft.shift());lg(`${P(p).nm} gets a gift.`,'good');fx('gift',{p})}
function giftPlaceable(t){return legalPlacements(t).length>0||bridgePlacements(t,G.cur.p,false).length>0}
// one more tile can be drawn and it fits somewhere (a sleeping wyrm tile is never drawn)
function giftTwoOK(){const n=nextTile();return n!=null&&!(G.wyr&&TT[n].wyr&&G.wyr.at==null)&&giftPlaceable(n)}
// the step 'place' offers one open per turn: each kind the seat holds that can do something now
function giftMoves(){const p=G.cur.p;return [...new Set(P(p).gf)].filter(k=>giftOK(k,p)).map(k=>({act:'gift',c:k}))}
// a kind can do something now: a follower of his for 'cash' and 'lie', a priory for 'synod', a road with a follower for 'sweep', a tile that fits for 'two'
function giftOK(k,p){if(k==='cash')return cashCands(p).length>0;if(k==='two')return giftTwoOK();if(k==='synod')return synodCands(p).length>0;
  if(k==='sweep')return sweepCands().some(m=>figsIn(find(m.r)).some(f=>isFol(f.k)));if(k==='lie')return lieCands(p).length>0;return false}
// the followers of seat p on a road, town, priory or field (one move per feature and kind)
function cashCands(p){const o=[],seen=new Set();for(const f of G.figs){if(f.p!==p||!isFol(f.k)||!['C','R','M','F'].includes(G.fd[find(f.s)].ty))continue;const id=f.s+'|'+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'gcash',s:f.s,k:f.k})}}return o}
// opening a card: it goes to the discard; 'cash' asks for a follower, 'two' draws one more tile; then the step goes on
function doGift(m){const c=G.cur,p=P(c.p);p.gf.splice(p.gf.indexOf(m.c),1);G.gfd.push(m.c);c.gfUsed=1;
  lg(`${p.nm} opens a ${m.c} gift.`,'good');fx('gift',{p:c.p,open:m.c});
  if(m.c==='cash')G.step='gcash';
  else if(m.c==='two'){c.two=[c.t,drawNext()];G.step='gtwo';lg(`${p.nm} draws one more tile.`)}
  else G.step={synod:'gsyn',sweep:'gswp',lie:'glie'}[m.c];}
// 'cash': 2 points per follower of any seat on the feature (his own included); the chosen follower goes home
function doGcash(m){const c=G.cur,p=P(c.p),f=G.figs.find(q=>q.p===c.p&&q.s===m.s&&q.k===m.k&&isFol(q.k)),r=find(f.s);
  const pts=2*figsIn(r).filter(q=>isFol(q.k)).length;
  pay(c.p,pts,'extra','gift');
  lg(`${p.nm}’s cash gift: the ${FIGN[f.k]} goes home for ${pts} point${pts===1?'':'s'}.`,'good');fx('score',{r,pts,win:[c.p],by:c.p,fs:[],extra:'gift'});
  sprGone(f);sendHome([f]);G.step='place'}
// 'two': he keeps one of the two tiles; the other goes back into the bag at a random place
function doGtwo(m){const c=G.cur,p=P(c.p),keep=c.two[m.i],other=c.two[1-m.i];c.two=null;c.t=keep;
  if(TT[other].lake&&G.lake==null)G.lake=other;else{const pile=isRiver(other)?G.rstack:G.stack;pile.splice(rnd(pile.length+1),0,other)}
  G.step='place';lg(`${p.nm} keeps “${TT[keep].n}” and puts “${TT[other].n}” back in the bag.`,'good')}
// 'synod': a follower of his goes to an unfinished priory (shrines too); followers may already stand there, and a priory may take more than one
const SYNK=['f','big','shw','ph'];   // the followers that may stand on a priory (no abbot, reeve, cart, mason or hog)
function synodCands(p){const o=[],seen=new Set();
  for(const k of G.order){const T=G.tiles[k];segsOf(T.t).forEach((s,i)=>{if(s.ty!=='M')return;const g=T.s0+i,r=find(g);if(seen.has(r)||G.fd[r].done||figsIn(r).some(f=>f.k==='abb'))return;seen.add(r);
    for(const q of SYNK)if(P(p).sup[q]>0)o.push({act:'gsyn',s:g,k:q})})}
  return o}
function doGsyn(m){const c=G.cur,p=P(c.p);p.sup[m.k]--;G.figs.push({p:c.p,k:m.k,s:m.s});
  lg(`${p.nm}’s synod gift: a ${FIGN[m.k]} goes to the priory.`,'good');fx('fig',G.sk[m.s]);G.step='place'}
// 'sweep': every unfinished road is listed by its lowest segment; the scoring is that of a finished road (followers go home), but the road stays open
function sweepCands(){const o=[],seen=new Set();for(let g=0;g<G.par.length;g++){const r=find(g);if(seen.has(r))continue;seen.add(r);const F=G.fd[r];if(F&&F.ty==='R'&&!F.done)o.push({act:'gswp',r:g})}return o}
function doGswp(m){const c=G.cur,r=find(m.r);
  lg(`${P(c.p).nm}’s sweep gift scores the road as finished. It stays open.`,'good');
  completeNow(r);G.fd[r].done=0;   // the followers went home; the road is open again and may be scored later
  G.step='place'}
// 'lie': a follower of his moves between a field and a road, town or priory of the same tile (no move between the three; the target may be occupied)
const LIEK=['f','big','shw','ph'];
function lieCands(p){const o=[];
  for(const f of G.figs){if(f.p!==p||!LIEK.includes(f.k))continue;const from=find(f.s),F=G.fd[from],k=G.sk[f.s],T=G.tiles[k];
    if(!F||F.done||!['C','R','M','F'].includes(F.ty)||!T||(G.wyr&&G.wyr.at===k))continue;
    // a mason or hog of his stays only with another follower of his on the feature it leaves
    const left=figsIn(from);if(left.filter(q=>q.p===p&&isFol(q.k)).length===1&&left.some(q=>q.p===p&&(q.k==='bld'||q.k==='pig')))continue;
    segsOf(T.t).forEach((s,i)=>{const g=T.s0+i,to=find(g),G2=G.fd[to];if(!G2||G2.done||to===from)return;
      if(!['C','R','M','F'].includes(G2.ty)||(G2.ty==='F')===(F.ty==='F'))return;
      if(G2.ty==='F'&&(f.pr||figsIn(to).some(q=>q.k==='brn')))return;   // a protected figure stays off fields; no follower on a field with a granary
      o.push({act:'glie',s:f.s,k:f.k,to:g})})}
  return o}
function doGlie(m){const c=G.cur,p=P(c.p),f=G.figs.find(q=>q.p===c.p&&q.s===m.s&&q.k===m.k&&LIEK.includes(q.k)),to=G.fd[find(m.to)].ty;
  const id0=''+f.s+f.k+f.p,spr=G.spr&&G.spr.id===id0;f.s=m.to;if(spr){G.spr.id=''+f.s+f.k+f.p;G.spr.k=G.sk[f.s]}
  lg(`${p.nm}’s ${FIGN[f.k]} ${to==='F'?'lies down on the field':`stands up in the ${FEAT[to]}`}.`,'good');fx('fig',G.sk[m.to]);G.step='place'}

// ---------- the walled capital (switch cp) ----------
// the twelve tiles CP_xy lie at (x,y); their inner sides are town, so the capital is one closed town (done at once, no points).
// The ring of fields outside is joined by hand (the tiles' common sides are town). G.cap.q[quarter] lists the figures {p,k} there (not on the map).
const CPQ=['castle','market','smithy','minster'];
function cpLay(){for(let x=0;x<4;x++)for(let y=0;y<3;y++)place(TT.findIndex(t=>t.id==='CP_'+x+y),0,x,y);
  const fld=(k,h)=>{const N=G.tiles[k];return N.s0+HALFSEG[N.t][h]};
  const join=(...a)=>{for(let i=1;i<a.length;i++)merge(a[0],a[i])};
  join(fld('0,0',7),fld('0,0',0),fld('1,0',0),fld('2,0',0),fld('3,0',0));   // north field
  join(fld('3,0',1),fld('3,1',2),fld('3,2',4),fld('2,2',4));   // east field
  join(fld('2,2',5),fld('1,2',4),fld('0,2',6),fld('0,1',6),fld('0,0',6));   // southwest field
  const C=G.tiles[key(1,1)];G.fd[find(C.s0+TSEG[C.t].findIndex(s=>s.ty==='C'))].done=1}
// after the scoring: the active seat got none of the points of the features this tile finished, and another seat did
function capDue(c){if(!G.cap||c.capDone)return false;c.capDone=1;
  const pts=(c.scored||[]).filter(s=>s.pts>0&&s.win.length);
  if(!pts.length||pts.some(s=>s.win.includes(c.p))||!pts.some(s=>s.win.some(w=>w!==c.p)))return false;
  G.step='capin';if(capinMoves().length<2){G.step=null;return false}lg(`${P(c.p).nm} may put a figure in the capital.`,'big');return true}
const capOK=(q,k)=>k==='may'?q==='castle':k==='car'?q!=='market':k==='abb'?q==='minster':true;
function capinMoves(){const p=P(G.cur.p),o=[];for(const q of CPQ)for(const k of ['f','big','shw','ph','may','car','abb'])if(p.sup[k]>0&&capOK(q,k))o.push({act:'capin',q,k});return o.concat([{act:'capno'}])}
function doCapin(m){const c=G.cur,p=P(c.p);p.sup[m.k]--;G.cap.q[m.q].push({p:c.p,k:m.k});
  lg(`${p.nm} puts a ${FIGN[m.k]} in the ${m.q} of the capital.`,'good');fx('capin',{p:c.p,q:m.q,k:m.k});G.step='capov'}
function doCapno(){lg(`${P(G.cur.p).nm} puts no figure in the capital.`);G.step=null;capEnd()}
function doCapov(m){const c=G.cur;G.cap.ov=m.q;lg(`${P(c.p).nm}’s overseer is in the ${m.q}.`,'good');fx('capov',{q:m.q});G.step=null;capEnd()}
function capEnd(){const c=G.cur;if(c.keepQ&&c.keepQ.length){G.step='keep';return}afterKeeps()}
// step capout: the head of c.coq is the seat asked about one feature and quarter; it moves its figures one by one or says capstay
function capoutNext(){const c=G.cur;while(c.coq.length&&!G.cap.q[c.coq[0].q].some(f=>f.p===c.coq[0].p))c.coq.shift();
  if(c.coq.length)return;c.coq=null;G.step=null;scoreDone()}
function capoutMoves(){const e=G.cur.coq[0];const ks=[...new Set(G.cap.q[e.q].filter(f=>f.p===e.p).map(f=>f.k))];return ks.map(k=>({act:'capout',k})).concat([{act:'capstay'}])}
function doCapout(m){const c=G.cur,e=c.coq[0],i=G.cap.q[e.q].findIndex(f=>f.p===e.p&&f.k===m.k);G.cap.q[e.q].splice(i,1);G.figs.push({p:e.p,k:m.k,s:e.r});
  lg(`${P(e.p).nm}’s ${FIGN[m.k]} leaves the ${e.q} of the capital for the feature.`,'good');fx('capout',{p:e.p,q:e.q,k:m.k,r:e.r});capoutNext()}
// step capend (the end of the game, when the market holds figures and the overseer is not in it): one figure at a time, round the table
function capEndStart(){if(!G.cap||G.cap.ov==='market'||!G.cap.q.market.length)return false;
  const L=G.cap.last==null?0:G.cap.last;G.cap.eq=[];for(let i=1;i<=G.np;i++)G.cap.eq.push((L+i)%G.np);
  G.step='capend';lg('The last tile is down: the figures in the capital’s market go onto the fields beside a finished town.','big');capEndNext();return true}
// the fields that touch a finished town, by their lowest segment number
function capFields(){const low=new Map();for(let i=0;i<G.par.length;i++){const r=find(i);if(!low.has(r))low.set(r,i)}
  return [...low].filter(([r])=>G.fd[r]&&G.fd[r].ty==='F'&&fieldCities(G.fd[r]).size>0).map(([r,s])=>s)}
function capEndMoves(p){const o=[];for(const k of new Set(G.cap.q.market.filter(f=>f.p===p).map(f=>f.k)))for(const s of capFields())o.push({act:'capend',k,s});return o.concat([{act:'capstay'}])}
function capEndNext(){const q=G.cap.eq;while(q.length&&!capEndMoves(q[0]).some(m=>m.act==='capend'))q.shift();if(q.length)return;G.cap.eq=null;endGame()}
function doCapend(m){const p=G.cap.eq[0],i=G.cap.q.market.findIndex(f=>f.p===p&&f.k===m.k);G.cap.q.market.splice(i,1);G.figs.push({p,k:m.k,s:m.s});
  lg(`${P(p).nm}’s ${FIGN[m.k]} goes from the market onto a field.`,'good');fx('capend',{p,k:m.k,s:m.s});G.cap.eq.push(G.cap.eq.shift());capEndNext()}
// capstay: the seat asked is out of the step (capout: this feature and quarter; capend: the game's market)
function doCapstay(){if(G.step==='capout'){const p=G.cur.coq[0].p;G.cur.coq.shift();lg(`${P(p).nm} leaves the rest of the capital’s figures where they are.`);capoutNext();return}
  const p=G.cap.eq.shift();lg(`${P(p).nm} leaves the market’s figures in the capital.`);capEndNext()}

// ---------- the wheel of luck (switch wf) ----------
// the 16 tiles WB_xy lie at (x,y); the inner four are town on all sides, so the wheel is one closed town (done at once, no points, no crown; F.whb).
// The field segments round it are joined by hand (WHEEL_FIELDS). G.whl.at is the sector of the hog; the sectors run clockwise from 0 (luck).
function wheelLay(){for(let x=0;x<4;x++)for(let y=0;y<4;y++)place(TT.findIndex(t=>t.id==='WB_'+x+y),0,x,y);
  const C=G.tiles[key(1,1)],r=find(C.s0+TSEG[C.t].findIndex(s=>s.ty==='C'));G.fd[r].done=1;G.fd[r].whb=1;
  for(const L of WHEEL_FIELDS){const [a,...rest]=L.map(([id,h])=>{const N=G.tiles[key(+id[3],+id[4])];return N.s0+HALFSEG[N.t][h]});for(const b of rest)merge(a,b)}}
// the points of seat s when the hog stops on sector at (the active seat p): luck 3, tax, famine, storm, inquisition; plague is for part 2
function wheelPts(s,at,p){
  if(at===0)return s===p?3:0;
  if(at===1){let v=0;for(const r in G.fd){const F=G.fd[r];if(F.ty!=='C'||F.done)continue;const n=figsIn(+r).filter(f=>f.p===s&&isFol(f.k)).length;if(n)v+=n*(n+F.pen)}return v}
  if(at===2){let v=0;for(const f of G.figs){const F=G.fd[find(f.s)];if(f.p===s&&isFol(f.k)&&F.ty==='F')v+=fieldCities(F).size}return v}
  if(at===3)return Object.keys(P(s).sup).filter(isFol).reduce((a,k)=>a+P(s).sup[k],0);
  if(at===4)return 2*G.figs.filter(f=>f.p===s&&isFol(f.k)&&(G.fd[find(f.s)].ty==='M'||G.fd[find(f.s)].ty==='G')).length;
  return 0}
const WHEEL_TXT=['the luck: the active seat gets 3','the tax: 1 per follower and banner of each town of the seat, times its followers','the famine: 1 per finished town beside each farmer','the storm: 1 per follower in supply','the inquisition: 2 per follower on a priory','the plague: from the active seat on, each seat with a follower on the map sends one home'];
// a tile with the wheel mark (flag n) is drawn: the hog walks n sectors clockwise, then the event of the sector it stops on
function wheelTurn(p,n){const W=G.whl;W.at=(W.at+n)%6;const at=W.at;
  lg(`The hog walks ${n} sector${n>1?'s':''} to ${WHEEL_NAMES[at]}: ${WHEEL_TXT[at]}.`,'big');
  const pts=[];for(let s=0;s<G.np;s++)pts.push(wheelPts(s,at,p));
  pts.forEach((v,s)=>{if(v>0){pay(s,v,'extra','wheel');lg(`${P(s).nm} gets ${v} from the wheel.`,'good')}});
  fx('wheel',{at,pts});
  if(at===5){const q=[];for(let i=0;i<G.np;i++){const s=(p+i)%G.np;if(G.figs.some(f=>f.p===s&&isFol(f.k)))q.push(s)}
    if(q.length){G.wq=q;G.step='wplag';lg('The plague: each seat with a follower on the map sends one home, from the active seat on.','bad');return}}
  wheelCrowns(at)}
// the crown spaces: a seat may put a follower on a free one in the figure step (no figure put yet this turn); these figures are not in G.figs
function crownMoves(pi,o){G.whl.cr.forEach((C,i)=>{if(C.length<WHEEL_SPACES[i])for(const k of CROWNK)if(P(pi).sup[k]>0)o.push({act:'crown',i,k})})}
function doCrown(m){const c=G.cur,p=P(c.p);p.sup[m.k]--;G.whl.cr[m.i].push({p:c.p,k:m.k});c.figPlaced={k:m.k,crown:m.i};if(G.ex.ph&&m.k==='ph')c.ph=1;
  lg(`${p.nm} puts a ${FIGN[m.k]} on a crown space of the ${WHEEL_NAMES[m.i]} sector.`,'good');fx('crown',{p:c.p,i:m.i,k:m.k});finishTurn()}
// the crown spaces of sector i are paid after its event: a lone figure 3 (6 in a two-space sector); two figures 3 each; then they go home
function wheelCrowns(i){const C=G.whl.cr[i];if(!C.length)return;const pts=C.length===1&&WHEEL_SPACES[i]===2?6:3;
  for(const q of C){pay(q.p,pts,'extra','crown');P(q.p).sup[q.k]++;lg(`${P(q.p).nm}’s ${FIGN[q.k]} on the crown space scores ${pts} and goes home.`,'good')}
  G.whl.cr[i]=[]}
// the plague: the seat asked (G.wq[0]) sends one follower on the map home, without points
function wplagMoves(){const o=[],seen=new Set();for(const f of G.figs){if(f.p!==G.wq[0]||!isFol(f.k))continue;const id=f.s+'|'+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'wplag',s:f.s,k:f.k})}}return o}
function doWplag(m){const s=G.wq[0],f=G.figs.find(q=>q.p===s&&q.s===m.s&&q.k===m.k&&isFol(q.k));sprGone(f);lg(`${P(s).nm}’s ${FIGN[f.k]} goes home from the plague.`,'bad');fx('home',find(f.s));sendHome([f]);
  G.wq.shift();if(!G.wq.length){G.wq=null;wheelCrowns(5);G.step='place'}}

// ---------- invariants and test hooks ----------
// figures of player pi that are on a tower top or held as prisoners (they are not on the map)
function heldOff(pi,k){let n=0;if(G.whl)for(const c of G.whl.cr)for(const q of c)if(q.p===pi&&q.k===k)n++;if(G.cur&&G.cur.carts)for(const q of G.cur.carts)if(q.p===pi&&q.k===k)n++;if(G.cap)for(const q of CPQ)for(const f of G.cap.q[q])if(f.p===pi&&f.k===k)n++;if(k==='f')for(const q in G.acr||{})n+=G.acr[q].filter(s=>s===pi).length;for(const K of G.keeps||[])if(K.k&&K.p===pi&&K.k===k)n++;if(!G.tow)return n;for(const q in G.tow){const f=G.tow[q].f;if(f&&f.p===pi&&f.k===k)n++}for(const r of G.pl)for(const q of r.pris||[])if(q.p===pi&&q.k===k)n++;return n}
// steps that come before the scoring of the turn: a road or town closed by the new tile is still unscored in them
const OPENSTEP=['fig','wyrm','cap','flock','gold','land','mage','rob','ferry','fmove','fruit','flea','capout'];
function checkInvariants(){const v=[];if(!G)return v;if(G.fv)fevInv(v);
  // every tile counted exactly once
  const HOLD={place:1,gcash:1,gtwo:2,gsyn:1,gswp:1,glie:1,wplag:1};const inHand=G.cur?HOLD[G.step]||0:0;const n=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0)+G.order.length+G.disc.length+inHand+bazHeld().length+(G.under?G.under.length:0);if(n!==G.total)v.push(`tiles ${n} != ${G.total}`);
  // tower floors: the players' floors and the floors on the towers add up to the start
  if(G.tow){let s=0;for(const p of G.pl)s+=p.fl;for(const q in G.tow)s+=G.tow[q].h;if(s!==G.flTotal)v.push(`floors ${s} != ${G.flTotal}`)}
  // every figure counted exactly once
  for(const p of G.pl)for(const k in G.figTotal[p.i]){const on=G.figs.filter(f=>f.p===p.i&&f.k===k).length+heldOff(p.i,k);if(p.sup[k]+on!==G.figTotal[p.i][k])v.push(`${p.nm} ${k}: ${p.sup[k]}+${on}`);if(p.sup[k]<0)v.push('negative supply')}
  // the circus box: the bag, the scored tokens and the one under the tent make up the 16 tokens; the tent stands on a circus tile
  if(G.cir){const n=G.cir.bag.length+G.cir.out.length+(G.cir.at!=null?1:0);if(n!==16)v.push(`circus ${n} != 16`);if(G.cir.at!=null&&!TT[G.tiles[G.cir.at].t].cir)v.push('tent off the circus tile')}
  // the hills box: the sheep bag and the tokens of all shepherds make up the 18 sheep; at most one shepherd per seat
  if(G.bag){let n=G.bag.length;for(const f of G.figs)if(f.k==='shp'){n+=(f.sh||[]).length}if(n!==18)v.push(`sheep ${n} != 18`);for(const p of G.pl)if(G.figs.filter(f=>f.p===p.i&&f.k==='shp').length>1)v.push('two shepherds of one seat')}
  // tunnels (switch tu): the tokens in hand and claimed make up the whole supply
  if(G.ex.tu){const held=G.pl.reduce((a,p)=>a+p.tun,0),on=Object.keys(G.tun).length;if(held+on!==G.tunTotal)v.push(`tunnel tokens ${held}+${on} != ${G.tunTotal}`)}
  for(const f of G.figs){const r=find(f.s),F=G.fd[r];if(!F)v.push('figure on a dead root');else{if(F.done&&F.ty!=='F'&&!(G.step==='keep'&&(G.cur.keepQ||[]).some(e=>e.r===r)))v.push(`figure left in a finished ${F.ty}`);
    if(f.pr&&!['C','R','M'].includes(F.ty))v.push('protected figure off a road, town or priory');
    if(f.k==='bld'&&!figsIn(r).some(q=>q.p===f.p&&isFol(q.k)))v.push('mason without its owner');if(f.k==='pig'&&!figsIn(r).some(q=>q.p===f.p&&isFol(q.k)))v.push('hog without its farmer');
    if(F.ty==='G'&&f.k!=='abb'||f.k==='abb'&&F.ty!=='G'&&F.ty!=='M')v.push('abbot rule broken');if((f.k==='bld'&&F.ty!=='C'&&F.ty!=='R')||(f.k==='pig'&&F.ty!=='F'))v.push('special figure on the wrong feature')}}
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N){const a=edgeT(T.t,T.r,s),b=edgeT(N.t,N.r,OPP(s));if(a!==b&&a!=='A'&&b!=='A')v.push('edge mismatch at '+k)}}}
  for(const r in G.fd){const F=G.fd[r];if(G.par[r]!=+r)v.push('fd on non-root');if(F.oe)for(const e of F.oe){if(tunE(e))continue;   // a tunnel mouth's pseudo edge faces no square
     const [x,y,s]=e.split(',').map(Number);if(G.tiles[key(x+DX[s],y+DY[s])])v.push('open edge faces a tile '+e)}if((F.ty==='C'||F.ty==='R')&&!F.oe.length&&!F.done&&!(OPENSTEP.includes(G.step)&&((G.ex.fr&&F.ty==='R')||F.tiles.includes(G.cur.k)||G.cur.t===ABX||(G.cur.br||[]).some(q=>F.tiles.includes(q))||(G.cur.tunS||[]).some(q=>find(q)===+r))))v.push('closed but unscored '+F.ty)}
  // the gold switch: the 16 bars are on the map, in the supply or held by the seats
  if(G.gold){let n=G.goldLeft;for(const k in G.gold)n+=G.gold[k];for(const p of G.pl)n+=p.bars;if(n!==16)v.push(`bars ${n} != 16`)}
  // bridges: the bridges in hand plus the bridged tiles on the board are the whole supply
  if(G.ex.sp){const on=G.order.filter(k=>TT[G.tiles[k].t].br).length;const hand=G.pl.reduce((a,p)=>a+p.brg,0);if(hand+on!==G.brTotal)v.push(`bridges ${hand}+${on} != ${G.brTotal}`)}
  for(const p of G.pl){const s=Object.values(p.sc).reduce((a,b)=>a+b,0)+Object.values(p.end).reduce((a,b)=>a+b,0);if(s!==p.score)v.push(`${p.nm} score ${p.score} != parts ${s}`)}
  // the royal messages (switch ms): two markers per seat that add up to the score; the eight messages are all there
  if(G.ex.ms){for(const p of G.pl){if(p.mk[0]+p.mk[1]!==p.score)v.push(`${p.nm} markers ${p.mk[0]}+${p.mk[1]} != score ${p.score}`)}
    const ms=[...G.msg,...(G.msgUp?[G.msgUp]:[])].sort().join(',');if(ms!==['road','town','priory','pen','kn','fa','tile','one'].sort().join(','))v.push('messages are not eight: '+ms)}
  if(G.ex.tb){const held=G.pl.reduce((a,p)=>a+GOODS.reduce((b,g)=>b+p.goods[g],0),0);let inDone=0;for(const r in G.fd){const F=G.fd[r];if(F.ty==='C'&&F.done)inDone+=GOODS.reduce((b,g)=>b+F.gd[g],0)}if(held!==inDone)v.push(`goods ${held} != ${inDone} in closed towns`)}
  // the wyrm lies on its tile: nothing stands there except a figure put there after it woke (skipped while it walks)
  // granaries: a field with a granary holds no follower once the turn is scored
  // (checked once the turn is scored: while a figure is chosen or the wyrm walks, a joined field may still hold farmers)
  if(G.ex.sp){const kp=G.pl.reduce((a,p)=>a+p.kee,0)+G.keeps.length;if(kp!==G.keepTotal)v.push(`keeps ${kp} != ${G.keepTotal}`)}
  // an abbot lies only on a priory of an abbey tile
  for(const f of G.figs)if(f.ab&&!(G.tiles[G.sk[f.s]]&&TT[G.tiles[G.sk[f.s]].t].mona&&TSEG[G.tiles[G.sk[f.s]].t][G.sl[f.s]].ty==='M'))v.push('abbot off a monastery');
  if(G.ex.ab&&!OPENSTEP.concat('keep').includes(G.step)){for(const f of G.figs)if(f.k==='brn'&&figsIn(find(f.s)).some(q=>isFol(q.k)))v.push('follower on a field with a granary')}
  // little buildings: the buildings on the map and in the supplies make up floor(18/np) per seat
  if(G.ex.lb){let n=0;for(const k in G.bl)n+=G.bl[k].length;for(const p of G.pl)n+=p.bld.h+p.bld.t+p.bld.s;if(n!==Math.floor(18/G.np)*G.np)v.push(`buildings ${n} != ${Math.floor(18/G.np)*G.np}`)}
  if(G.wyr&&G.wyr.at!=null&&G.step!=='wyrm'){for(const f of G.figs)if(f.k!=='brn'&&G.sk[f.s]===G.wyr.at&&!(G.cur&&G.cur.k===G.wyr.at&&G.step==='fig'))v.push('figure on the wyrm tile '+G.wyr.at)}
  // the acrobats: at most three per stack, only on open acrobat tiles
  if(G.acr)for(const k in G.acr){const L=G.acr[k];if(!L.length)continue;if(L.length>3)v.push('more than three acrobats on '+k);
    if(!G.tiles[k]||!TT[G.tiles[k].t].acr)v.push('acrobats off an acrobat tile '+k);else if(TT[G.tiles[k].t].br||G.tiles[k].t===ABX)v.push('acrobats on a bridged tile '+k)}
  if(G.spr&&G.spr.id&&G.spr.id.startsWith('acro:')){if(!acrOn(G.spr.k).includes(+G.spr.id.split(':')[2]))v.push('sprite names no acrobat on its tile')}
  else if(G.spr&&G.spr.id&&!G.figs.some(f=>f.s+f.k+f.p===G.spr.id&&G.sk[f.s]===G.spr.k))v.push('sprite names no figure on its tile');
  // the wind roses: the last full rose is on the board
  if(G.ex.wr&&G.rose&&!G.tiles[key(G.rose.x,G.rose.y)])v.push('rose off the board');
  // the mage and the witch (switch mg): each on an unfinished road or town, or off the map; both on one root only while the step is asked
  if(G.mag){for(const w of ['m','w']){const r=magRoot(w);if(r==null)continue;const F=G.fd[r];if(!F||(F.ty!=='C'&&F.ty!=='R'))v.push(MAGN[w]+' off a road or town');else if(F.done&&!OPENSTEP.includes(G.step)&&G.step!=='keep')v.push(MAGN[w]+' on a finished '+F.ty)}
    if(magJoined()&&!OPENSTEP.includes(G.step))v.push('mage and witch on one root')}
  // the schoolhouse (switch sc): the teacher is in the school or with a seat
  if(G.tea&&!(G.tea.at==='school'||(Number.isInteger(G.tea.at)&&G.tea.at>=0&&G.tea.at<G.np))||G.tea&&![0,1].includes(G.tea.done))v.push('teacher at '+JSON.stringify(G.tea));
  // the robbers (switch rb): a seat's robber is in stock (null) or on a score; the step's asked seats only in step 'rob'
  if(G.ex.rb){for(const p of G.pl)if(p.rob!==null&&!Number.isInteger(p.rob))v.push(`${p.nm} robber ${p.rob}`)}
  if(G.rq!=null&&G.step!=='rob')v.push('asked seats outside the rob step');
  // ferries (switch fr): the ferries on the map and the supply make up 8; each joins two different road segments of a lake tile
  if(G.ex.fr){const ks=Object.keys(G.fer);if(ks.length+G.ferL!==8)v.push(`ferries ${ks.length}+${G.ferL} != 8`);
    for(const k of ks){const T=G.tiles[k],[a,b]=G.fer[k],S=T?segsOf(T.t):[];if(!T||!TT[T.t].lakef||a===b||!S[a]||S[a].ty!=='R'||!S[b]||S[b].ty!=='R')v.push('ferry off a lake road '+k)}}
  // orchards (switch tr): the tokens on the trees, the ones held by the seats and the ones sold make up 4 per tree tile laid
  if(G.ex.tr){let on=0;for(const k in G.fru)on+=G.fru[k].v.length;const held=G.pl.reduce((a,p)=>a+p.frt.reduce((b,c)=>b+c,0),0);const nt=G.order.filter(k=>TT[G.tiles[k].t].tree).length;if(on+held+G.frS!==4*nt)v.push(`fruit ${on}+${held}+${G.frS} != ${4*nt}`)}
  // gift cards (switch gi): the deck, the discard and the hands make up 25, five of each kind
  if(G.gft){const all=[...G.gft,...G.gfd,...G.pl.flatMap(p=>p.gf)];if(all.length!==25)v.push(`gifts ${all.length} != 25`);for(const k of GIFTK){const m=all.filter(c=>c===k).length;if(m!==5)v.push(`gift ${k} ${m} != 5`)}}
  if(!G.over&&sideToAct()<0)v.push('stuck');if(!G.over&&!validMoves().length)v.push('no legal move in '+G.step);return v}
// rebuild the whole feature graph from the placed tiles and compare (slow; used by the tests)
function rebuildCheck(){const save=G;const v=[];const H=JSON.parse(JSON.stringify(G));G=Object.assign({},H,{tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},stats:{placed:0,scored:{}}});
  for(const k of save.order){const T=save.tiles[k];const [x,y]=unkey(k);place(T.t,T.r,x,y)}
  const sig=g=>{const o=[];for(const r in g.fd){const F=g.fd[r];if(F.ty==='M'||F.ty==='G')continue;const members=[];for(let i=0;i<g.par.length;i++){let a=i;while(g.par[a]!==a)a=g.par[a];if(a===+r)members.push(i)}o.push(F.ty+':'+members.sort((a,b)=>a-b).join('.')+':'+(F.tiles||[]).length+':'+(F.oe?F.oe.slice().sort().join('|'):'')+':'+(F.pen||0)+':'+(F.ct?[...new Set(F.ct)].length:0))}return o.sort().join('\n')};
  const a=sig(G),b=sig(save);G=save;if(a!==b)v.push('rebuilt graph differs');return v}
// saves: bridged kinds stand behind all other tiles in TT, so their numbers move when a set is added (newGame stores G.br0)
// every tile number >= g.br0 moves by BR0-g.br0 (the tiles on the board, and the tile in hand)
function fixSave(g){if(g.br0==null||g.br0===BR0)return g;const d=BR0-g.br0,mv=n=>n>=g.br0?n+d:n;
  for(const k in g.tiles)g.tiles[k].t=mv(g.tiles[k].t);
  if(g.cur&&typeof g.cur.t==='number')g.cur.t=mv(g.cur.t);
  g.br0=BR0;return g}
function render_game_to_text(){if(!G)return '{}';return JSON.stringify({turn:G.turn,step:G.step,cur:G.cur&&{p:G.cur.p,tile:TT[G.cur.t]&&TT[G.cur.t].n,bonus:G.cur.bonus},tilesLeft:tilesLeft(),placed:G.order.length,
  pl:G.pl.map(p=>({nm:p.nm,score:p.score,sup:p.sup,goods:p.goods})),figs:G.figs.map(f=>({p:f.p,k:f.k,on:FEAT[G.fd[find(f.s)].ty]})),log:G.log.slice(0,5).map(l=>l.t),over:G.over&&G.winText})}
