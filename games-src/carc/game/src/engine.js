
// ---------- Rampart & Vine engine: G is plain JSON; every change goes through validMoves/performMove ----------
// Feature graph: every town/road/field/priory piece of every placed tile is a "segment"; segments are merged with
// union-find across matching tile edges (towns/roads by edge, fields by half-edge). Each root keeps the feature summary.
var ANIM=1,AIDELAY=650,DEFSEED=null;const SAVE='rv_save2';
let G=null;const UI={pause:false,speed:1,fx:[],sim:0};
function rnd(n){let t=(G.rng+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
function setSeed(s){DEFSEED=s>>>0;if(G)G.rng=s>>>0}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function lg(t,c){G.logN=(G.logN||0)+1;G.log.unshift({t,n:G.turn,c:c||'',i:G.logN});if(G.log.length>600)G.log.length=600}
function fx(t,x){if(UI.sim)return;UI.fx.push({t,x});if(UI.fx.length>60)UI.fx.shift()}
const P=i=>G.pl[i];
const PNAMES=['Garnet','Cobalt','Amber','Olive','Sable','Lilac'];
const DX=[0,1,0,-1,0],DY=[-1,0,1,0,0],OPP=s=>(s+2)%4,SIDE=['north','east','south','west'];
const key=(x,y)=>x+','+y;const unkey=k=>k.split(',').map(Number);
// the abbey tile: not in any bag; it goes into a hole (a square with four neighbours) by its own move. Its edges fit anything.
TT.push({id:'ABX',set:'abx',n:'Abbey',c:0,e:['A','A','A','A'],C:[],R:[],V:[],F:[],mon:1});const ABX=TT.length-1;
// bridged kinds: a tile with fields on both sides of one axis may get a bridge road there (the bridge box, switch ex.sp). Not in any bag (c:0).
const BR0=TT.length,BRV={};
function brAdd(from,to){for(let t=from;t<to;t++){const d=TT[t];if(d.V.length||d.id==='ABX')continue;
  for(let a=0;a<2;a++){if(d.e[a]!=='F'||d.e[a+2]!=='F')continue;const e=d.e.slice();e[a]='R';e[a+2]='R';
    BRV[t+'~'+a]=TT.length;TT.push({...d,id:d.id+'~'+a,set:'brv',c:0,start:0,e,br:[a,a+2],base0:t});
    if(d.gar){BRV[t+'~'+a+'n']=TT.length;TT.push({...d,gar:0,id:d.id+'~'+a+'n',set:'brv',c:0,start:0,e,br:[a,a+2],base0:t})}}}}
brAdd(0,BR0);   // n: no abbots in the game, so the garden is only a picture and must not take a segment number
const brKind=(t,a)=>BRV[t+'~'+a+(TT[t].gar&&!G.ex.abb?'n':'')];
// ---------- half tiles (switch hf): triangles, half a square cut along a diagonal. As stored: the short legs are the north and west sides, the long side runs
// from the north-east to the south-west corner. e 'X' = no land on that side. dg 1: the town or road also reaches the long side; dh: the field's halves of the
// long side (0 the north-east end, 1 the south-west end). hd: the land on the long side. Two halves in one square are one stored kind (set hf2, see HALF2).
const HF0=TT.length,HALF2={};
[['HF_a','A road to a farm',['F','R'],[],[{e:[3]}],[{h:[0,1,6,7],dh:[0,1],ac:[]}],'F'],
 ['HF_b','A priory',['F','F'],[],[],[{h:[0,1,6,7],dh:[0,1],ac:[]}],'F',{mon:1}],
 ['HF_c','Town, a road to its gate',['R','C'],[{e:[3]}],[{e:[0]}],[{h:[0],dh:[],ac:[0]},{h:[1],dh:[0,1],ac:[0]}],'F'],
 ['HF_d','Two roads that end',['R','R'],[],[{e:[3]},{e:[0]}],[{h:[0,1,6,7],dh:[0,1],ac:[]}],'F'],
 ['HF_e','Town, a road bends to its gate',['C','R'],[{e:[0]}],[{e:[3]}],[{h:[7],dh:[],ac:[0]},{h:[6],dh:[0,1],ac:[0]}],'F'],
 ['HF_f','A bending road',['R','R'],[],[{e:[0,3]}],[{h:[0,7],dh:[],ac:[]},{h:[1,6],dh:[0,1],ac:[]}],'F'],
 ['HF_g','Town on one side',['F','C'],[{e:[3]}],[],[{h:[0,1],dh:[0,1],ac:[0]}],'F'],
 ['HF_h','Corner town',['C','C'],[{e:[0,3]}],[],[{h:[],dh:[0,1],ac:[0]}],'F'],
 ['HF_i','Town, a road to a village',['R','C'],[{e:[3]}],[{e:[0]}],[{h:[0,1],dh:[0,1],ac:[0]}],'F'],
 ['HF_j','Town on one side, a wood',['C','F'],[{e:[0]}],[],[{h:[6,7],dh:[0,1],ac:[0]}],'F'],
 ['HF_k','Town, a road into a wood',['C','R'],[{e:[0]}],[{e:[3]}],[{h:[6,7],dh:[0,1],ac:[0]}],'F'],
 ['HF_l','Two towns',['C','C'],[{e:[0]},{e:[3]}],[],[{h:[],dh:[0,1],ac:[0,1]}],'F'],
 ['HF_m','Town, a road to the long side',['R','C'],[{e:[3]}],[{e:[0],dg:1}],[{h:[0],dh:[1],ac:[0]},{h:[1],dh:[0],ac:[]}],'R'],
 ['HF_n','A road to the long side, hill',['R','F'],[],[{e:[0],dg:1}],[{h:[0,6,7],dh:[1],ac:[]},{h:[1],dh:[0],ac:[]}],'R',{hill:1,hx:'hi'}],
 ['HF_o','Corner town with a banner',['C','C'],[{e:[0,3],p:1}],[],[{h:[],dh:[0,1],ac:[0]}],'F'],
 ['HF_p','A road to a hut, vineyard',['R','F'],[],[{e:[0]}],[{h:[0,1,6,7],dh:[0,1],ac:[]}],'F',{vin:1,hx:'hi'}],
 ['HF_q','Town on the long side',['F','F'],[{e:[],dg:1}],[],[{h:[0,1,6,7],dh:[],ac:[0]}],'C'],
 ['HF_r','A bend to the long side, sheep',['F','R'],[],[{e:[3],dg:1}],[{h:[0,1,7],dh:[0],ac:[]},{h:[6],dh:[1],ac:[]}],'R',{shp:3,hx:'hi'}],
 ['HF_s','Town, a road from the long side',['F','C'],[{e:[3]}],[{e:[],dg:1}],[{h:[0,1],dh:[0],ac:[0]},{h:[],dh:[1],ac:[0]}],'R'],
 ['HF_t','A road below a town',['C','R'],[{e:[0]}],[{e:[3],dg:1}],[{h:[7],dh:[0],ac:[0]},{h:[6],dh:[1],ac:[]}],'R'],
 ['HF_u','Large town, a road to its gate',['R','C'],[{e:[3],dg:1}],[{e:[0]}],[{h:[0],dh:[],ac:[0]},{h:[1],dh:[],ac:[0]}],'C'],
 ['HF_v','Town, a road from the long side to its gate',['C','F'],[{e:[0]}],[{e:[],dg:1}],[{h:[6,7],dh:[1],ac:[0]},{h:[],dh:[0],ac:[0]}],'R'],
 ['HF_w','Open field, a sign for any land',['F','F'],[],[],[{h:[0,1,6,7],dh:[0,1],ac:[]}],'F',{sign:'a',hx:'cs c2'}],
 ['HF_x','All town with a banner',['C','C'],[{e:[0,3],dg:1,p:1}],[],[],'C']
].forEach(([id,n,[a,b],C,R,F,hd,o])=>TT.push({id,set:'hf',n,c:0,e:[a,'X','X',b],C,R,V:[],F,hd,half:1,...(o||{})}));
// both halves of a square: the first one a as stored, the second one b turned twice. jn: the pairs of segments that meet along the long side
{const H=[];for(let t=HF0;t<TT.length;t++)H.push(t);
  for(const a of H)for(const b of H){const A=TT[a],B=TT[b];if(a===b||A.hd!==B.hd)continue;const sa=tileSegs(a),sb=tileSegs(b),n=sa.length,jn=[];
    sa.forEach((s,i)=>sb.forEach((z,j)=>{if(s.dg&&z.dg||s.dh&&z.dh&&s.dh.some(h=>z.dh.includes(1-h)))jn.push([i,n+j])}));
    HALF2[a+'~'+b]=TT.length;TT.push({id:A.id+'+'+B.id,set:'hf2',n:B.n,c:0,e:[A.e[0],B.e[3],B.e[0],A.e[3]],C:A.C.concat(B.C),R:A.R.concat(B.R),V:[],F:A.F.concat(B.F),pair:[a,b],nA:n,jn,
      ...(A.mon||B.mon?{mon:1}:{}),...(A.hill||B.hill?{hill:1}:{}),...(A.vin||B.vin?{vin:1}:{})})}}
// the fog and ghosts box (switch gh): its tiles come last (data: exp-data.js)
if(typeof GHT!=='undefined')TT.push(...GHT,...MPT,...COT,...MPT2);
// the small promo boxes come last of all, with their own bridged kinds behind them
if(typeof PRT!=='undefined'){const n=TT.length;TT.push(...PRT);brAdd(n,TT.length)}
// the country map (switch mp): tiles lie only on the printed squares. A printed town joins the map when a tile touches it; what reaches the border without a link is finished there
// the sheet in play: ex.map, 1 to 10 (a game saved before there was a picker has mb or mc)
const mapOf=ex=>MAPS[(ex.map||(ex.mc?3:ex.mb?2:1))-1],mapNow=()=>G?mapOf(G.ex):MAPA;
const onMap=(x,y)=>{const r=mapNow().grid[y];return !!r&&r[x]!=null&&!'.~H'.includes(r[x])};
const mapFixed=k=>TT[G.tiles[k].t].mpc||TT[G.tiles[k].t].stub;
// is the printed town on key k joined: a laid tile beside it, or beside the other half of the double town (the printed square next to it)
function townOn(k){const ks=[k],[a,b]=unkey(k);for(let s=0;s<4;s++){const n=key(a+DX[s],b+DY[s]);if(G.tiles[n]&&TT[G.tiles[n].t].mpc)ks.push(n)}
  return ks.some(q=>{const [x,y]=unkey(q);return [0,1,2,3].some(s=>{const n=key(x+DX[s],y+DY[s]);return G.tiles[n]&&!mapFixed(n)})})}
// a printed piece on key k that a tile may be laid against: a joined town, or a ferry line with a tile at its other end
const seaEnd=k=>{const p=(mapNow().ferry||[]).find(q=>q.includes(k));return p&&p[p[0]===k?1:0]};
function mapOpen(k){const d=TT[G.tiles[k].t];if(d.mpc)return townOn(k);if(!d.fy)return false;const laid=(q,s)=>{const [x,y]=unkey(q),n=key(x+DX[s],y+DY[s]);return !!G.tiles[n]&&(!mapFixed(n)||!!TT[G.tiles[n].t].mpc&&townOn(n))},r=G.tiles[k].r;if(d.fy===3)return laid(k,r)||laid(k,(r+2)%4);const o=seaEnd(k);return laid(o,G.tiles[o].r)}
// the second end of a ferry line is laid: both ends are one road, and the line counts once
function ferryLine(k){const o=seaEnd(k);if(!G.tiles[o])return;const r=merge(G.tiles[o].s0,G.tiles[k].s0),far=TT[G.tiles[k].t].fy===2?k:o;G.fd[r].tiles=G.fd[r].tiles.filter(q=>q!==far)}
// the sheet: its towns and links, then the start tile and two tiles from the bag on the three start villages
function mapLay(start){const at=id=>TT.findIndex(d=>d.id===id);const M=mapNow();for(const [q,x,y] of M.town)place(at(q),0,x,y);for(const [q,x,y,r] of M.link)place(at(q),r,x,y);
  const sp=[];M.grid.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='s')sp.push([x,y])}));shuffle(sp);sp.length=Math.min(sp.length,M.both?4:G.mk?M.st||2:3);const ts=[start];   // with markers most sheets start on two villages
  while(ts.length<sp.length){const i=G.stack.findIndex(t=>['base','ic','tb'].includes(TT[t].set));if(i<0)break;ts.push(G.stack.splice(i,1)[0])}
  ts.forEach((t,i)=>place(t,0,...sp[i]));if(G.mk)mkLay();for(const r in G.fd)if(G.fd[r].oe&&!G.fd[r].oe.length)G.fd[r].done=1}   // a start tile may close a road or town at the border: it is finished, nobody scores
// how many squares lie round (and with) a square: 9, fewer at the border of the country map
function nbrFull(x,y){if(!G.ex.mp)return 9;let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(onMap(x+dx,y+dy))n++;return n}
const HSEGS=8;   // a square with a half tile keeps eight segment numbers: the second half takes the free ones later
// a road or town counts every half tile as a tile of its own (only the priory counts the square once): the pieces of a feature, a second half as 'key#2'
function units(F){if(!G.ex.hf)return F.tiles;return F.tiles.flatMap(k=>{const T=G.tiles[k],q=T&&TT[T.t].pair;if(!q)return [k];const nA=TT[T.t].nA,on=[0,0];TSEG[T.t].forEach((s,i)=>{if(G.fd[find(T.s0+i)]===F)on[i<nA?0:1]=1});return [k,k+'#2'].filter((_,i)=>on[i])})}
// the half tiles that take part: twenty plain ones; those with a sign of another box only with that box
function halfPool(ex){const o=[];TT.forEach((d,t)=>{if(d.set==='hf'&&(!d.hx||d.hx.split(' ').some(k=>ex[k])))o.push(t)});return o}
// a square that holds one half tile and has room for another
const halfOpen=T=>!!TT[T.t].half;
// the half tiles seat p could lay now: not while the river runs, not in the last round (no tile left to draw)
function halfMoves(p){const h=P(p).hv;if(!G.ex.hf||!h||!h.length||G.rstack.length||G.lake!=null||nextTile()==null)return [];return [...new Set(h)].filter(t=>legalPlacements(t).length).map(t=>({act:'half',t}))}
function doHalf(m){const c=G.cur;G.turn++;G.cur={p:c.p,t:m.t,bonus:c.bonus,k:null,bonusEarned:false,figPlaced:null,scored:[],half:1};G.step='place';fx('turn',c.p);lg(`${P(c.p).nm} takes a half tile instead of drawing.`,'turn')}
// back to the choice: nothing was laid yet
function doUnhalf(){const c=G.cur;G.turn--;G.cur={p:c.p,t:null,bonus:c.bonus,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre'}
// the half tile leaves the hand and lies down, alone in its square or as the second half (then c.t is the kind of both halves and c.hb its first own segment)
function layHalf(m){const c=G.cur,h=P(c.p).hv,k=key(m.x,m.y),T=G.tiles[k];h.splice(h.indexOf(c.t),1);
  if(G.ex.hi&&TT[c.t].hill)hillTake();
  if(!T){G.total++;place(c.t,m.r,m.x,m.y);return}
  const a=T.t,q=HALF2[a+'~'+c.t],nA=TT[q].nA;T.t=q;c.t=q;c.hb=nA;
  TSEG[a].forEach((s,i)=>{if(s.dg){const F=G.fd[find(T.s0+i)];F.oe=F.oe.filter(e=>e!==k+',4')}});
  addSegs(q,T.r,T.s0,nA,m.x,m.y);linkTile(q,T.r,T.s0,m.x,m.y);G.stats.placed++}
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
  ph:'shadow helper',grd:'guard',
  };
// the hills box (switch ex.hi): the sheep bag; 0 is the wolf. A shepherd draws one token at random when he is put down (see doShepherd).
const SHEEP_BAG=[1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,0,0];
const ROLE={C:'follower',R:'follower',M:'follower',F:'farmer',G:'abbot'};
const FEAT={C:'town',R:'road',M:'priory',F:'field',G:'garden'};
const SETN={
  base:'Base game',
  river:'River',
  r2:'Second river',r3:'Third river',
  ic:'Taverns',
  tb:'Merchants',
  abb:'Abbots',
  wy:'Wyrm',
  kr:'Crown',
  tw:'Towers',
  ab:'Abbeys',
  sp:'Bridges',
  sl:'Fair',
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
  fm:'Market city',
  da:'City festival',
  be:'Wagers',
  fa:'Fair tiles',px:'The arcade',cz:'Sixth shrine',tl:'Toll houses',
  hf:'Half tiles',
  gh:'Fog and ghosts',
  mp:'Country map',mk:'Map markers',co:'everybody together against the fog',
  };
// the wheel of luck (switch wf): the inner four board tiles the hog never enters; the box has 72 land tiles of its own, they take the place of the base tiles
const WHEEL_INNER=['WB_11','WB_21','WB_12','WB_22'];
// the field segments round the wheel: each list is one field (tile id and one of its half edges)
const WHEEL_FIELDS=[[['WB_01',7],['WB_00',6],['WB_10',0],['WB_20',0]],[['WB_20',1],['WB_30',0],['WB_31',2],['WB_32'],['WB_33',2]],[['WB_33',5],['WB_23',4],['WB_13',4],['WB_03'],['WB_02',6],['WB_01',6]]];   // no half edge: the only field of that tile, a strip along the wheel
const WHEEL_NAMES=['luck','tax','famine','storm','inquisition','plague'];
const WHEEL_SPACES=[1,2,1,2,1,2];   // crown spaces of each sector, as on the printed wheel
const CROWNK=['f','big','shw','ph','may'];
const GOODS=['wine','grain','cloth'];
// what lies in the supply of each box (the Boxes and cards page counts from here): followers a colour, the little buildings, gold bars, fleas, ferries, cards of each gift, the circus animals, the royal messages
const STOCK={gh:[5,2,3,15],fol:7,houses:18,gold:16,fleas:18,ferries:8,gifts:5,fruit:[5,4,3,2],animals:[7,6,6,5,5,5,4,4,4,4,4,3,3,3,3,1],msgs:['road','town','priory','pen','kn','fa','tile','one']};
// the gift cards (switch gi): five of each kind; each kind is offered only when it can do something (see giftOK)
const GIFTK=['synod','sweep','lie','cash','two'];
const FLOORS={2:10,3:9,4:7,5:6,6:5};   // tower floors each player has, by number of players
// ---------- setup ----------
function newGame(o){o=o||{};const seed=DEFSEED!=null?DEFSEED:Math.floor(Math.random()*2**31);const ex=Object.assign({river:false,ic:false,tb:false,abb:false},o.ex&&o.ex.co?{gh:true,co:+o.ex.co}:o.ex||{});   // co: the level of the game together against the fog; it is played with its own tiles alone
  if(ex.r3)ex.river=true;if(ex.mb||ex.mc){ex.mp=true;ex.map=ex.mc?3:2;delete ex.mb;delete ex.mc}if(ex.river||ex.r2||ex.sc||ex.wr||ex.cp||ex.wf||ex.fm)ex.gh=ex.mp=false;if(ex.gh)ex.mp=false;if(!ex.mp){ex.mk=false;delete ex.map;delete ex.vil}else if(!MAPS[ex.map-1])ex.map=1;   // the third river (switch r3) adds its tiles to the river; its spring takes the place of the other one
  let np=o.np||(o.seats?o.seats.length:2);if(np>5&&!ex.ic)np=5;const hands=np;if(ex.co&&np<3)np=4;   // together: two people play two colours each, one plays four
  G={v:1,rng:seed,seed,np,ex,rules:o.rules||{},turn:0,pl:[],log:[],logN:0,over:null,winner:null,winText:'',tiles:{},order:[],frontier:{},sk:[],sl:[],par:[],fd:{},figs:[],
    stack:[],rstack:[],lake:null,disc:[],rv:null,cur:null,step:null,total:0,halfway:false,stats:{placed:0,discards:0,bonus:0,scored:{}},story:[]};
  if(ex.wy){G.wyr={at:null,aside:[],mv:null};G.spr=null}
  if(ex.kr)G.kr={crown:null,cs:0,outlaw:null,os:0};
  if(ex.ab)G.abq=null;
  if(ex.fr){G.fer={};G.ferL=STOCK.ferries}   // ferries (switch fr): G.fer maps a lake tile's key to its two road segments (local numbers), see roadsAnew
  if(ex.wr)G.rose=null;   // the wind roses (switch ex.wr): the last full rose laid, {k:5,r,x,y}; see roseLaid
  if(ex.sp){G.baz=null;G.bazQ=[];G.bazDue=null;G.br0=BR0}   // the bazaar auction (switch ex.sp): see startBazaar; br0: the bridge numbers (see fixSave)
   if(ex.cs||ex.c2)G.sq=null;   // field signs (see signDue): the sign question of the turn, only with the switch on
   if(ex.mg)G.mag={m:null,w:null};   // the mage and the witch (switch mg): neutral figures, off the map at first; see mageAsk
   if(ex.rb)G.rq=null;   // the robbers (switch rb): the step's asked seats, see robAsk; each seat's robber is p.rob (null: in stock, else its score)
  if(ex.hi)G.under=[];   // the hills box: tiles taken unseen under a hill (see hillTake)
   if(ex.hi)G.bag=SHEEP_BAG.slice();   // the hills box: the sheep bag (see drawSheep)
   // the circus box (switch ex.ci): the ring tile holds the tent; the bag gives each circus tile its value (see scoreCircus)
    if(ex.ci)G.cir={at:null,val:null,bag:shuffle(STOCK.animals.slice()),out:[]};
    // the acrobats (switch ex.ci): tile key -> the seats of the normal followers standing there, up to three (see acroFigMoves)
    if(ex.ci)G.acr={};
  const brN=np<=4?3:2;if(ex.sp){G.brTotal=brN*np;G.keeps=[];G.keepTotal=brN*np}   // bridge supply: each seat has brN bridges and brN keeps; G.keeps holds the keeps built
  for(let i=0;i<np;i++){const seat=o.seats?o.seats[i%hands]:(o.mode==='hot'||(o.mode!=='ai'&&i===0))?'human':'ai';
    G.pl.push({i,nm:(o.names&&o.names[i])||PNAMES[i],human:seat==='human'&&i<hands,lv:(o.lv&&o.lv[i%hands])||'normal',score:0,brg:ex.sp?brN:0,kee:ex.sp?brN:0,
      sup:{f:ex.co&&hands<3?3:ex.gh?STOCK.gh[0]:ex.mp?9:STOCK.fol,...(ex.gh&&!ex.co?{grd:STOCK.gh[1]}:{}),big:ex.ic?1:0,bld:ex.tb?1:0,pig:ex.tb?1:0,abb:ex.abb?1:0,may:ex.ab?1:0,car:ex.ab?1:0,brn:ex.ab?1:0,...(ex.hi?{shp:1}:{}),shw:ex.ci?1:0,...(ex.ph?{ph:1}:{})},...(ex.rb?{rob:null}:{}),abbey:ex.ab?1:0,goods:{wine:0,grain:0,cloth:0},sc:{road:0,town:0,priory:0,field:0,goods:0,extra:0},end:{road:0,town:0,priory:0,field:0,goods:0,extra:0}})}
  // the royal messages (switch ms): the eight messages are shuffled into G.msg; each seat has two score markers p.mk=[a,b], a+b=score
  if(ex.ms){G.msg=shuffle(STOCK.msgs.slice());G.msgUp=null;G.mkq=[];for(const p of G.pl)p.mk=[0,0]}   // G.mkq: gains whose marker a person still has to choose, [seat, points]; a save without it keeps the old rule (the game chooses)
  // gift cards (switch gi): the deck G.gft and the discard G.gfd; each seat holds p.gf (kinds), none at the start
  if(ex.gi){G.gft=shuffle(GIFTK.flatMap(k=>Array(STOCK.gifts).fill(k)));G.gfd=[];for(const p of G.pl)p.gf=[]}
  for(const p of G.pl){if(o.sk&&o.sk[p.i]!=null)p.sk=o.sk[p.i];if(o.style&&o.style[p.i])p.style=o.style[p.i]}
  // little buildings (switch lb): G.bl maps a tile key to its buildings ('h','t','s'); each seat has floor(18/np) of them, dealt h,t,s,h,t,s...
  if(ex.lb){G.bl={};const n=Math.floor(STOCK.houses/np);for(const p of G.pl){p.bld={h:0,t:0,s:0};for(let j=0;j<n;j++)p.bld['hts'[j%3]]++}}
  // orchards (switch tr): G.fru maps a laid tree tile's key to its fruit tokens (see trInit); each seat's p.frt counts its harvested tokens per fruit
  if(ex.tr){G.fru={};G.frS=0;for(const p of G.pl)p.frt=[0,0,0,0,0,0]}
  // wagers (switch be): six chips a seat, G.bets the piles on the tiles (see betInit)
  if(ex.be)betInit();
  // half tiles (switch hf): each seat is dealt three, unseen by the others; the rest stays in the box
  if(ex.hf||ex.gh||ex.mp)G.hf0=HF0;
  // fog and ghosts (switch gh): five followers and two guards a seat, G.gh.res[seat] more guards in the supply; the ghosts stand on the figures (f.gh)
  if(ex.mk){G.mk={on:{},asked:0};for(const p of G.pl){p.mks=[];p.isl=0}}   // map markers (switch mk): see engine-exp3.js
  if(ex.gh)G.gh={res:G.pl.map(()=>STOCK.gh[2])};
  if(ex.hf){const h=shuffle(halfPool(ex));for(const p of G.pl)p.hv=h.splice(0,3)}
  if(ex.px)G.arc={by:null,mode:null,el:{}};   // the arcade (switch px): see engine-exp3.js
  if(ex.tl)G.toll={at:G.pl.map(()=>null),rate:G.pl.map(()=>1)};   // the toll houses (switch tl)
  if(G.rules&&G.rules.nochamp)for(const p of G.pl)p.sup.big=0;
  if(G.rules&&G.rules.nomason)for(const p of G.pl){p.sup.bld=0;p.sup.pig=0}
   G.figTotal=G.pl.map(p=>Object.assign({},p.sup));
   // the gold switch (ex.go): 16 bars; G.gold maps a tile key to its bars on the map, p.bars are the bars a seat holds (see goldShare)
   if(ex.go){G.gold={};G.goldLeft=STOCK.gold;for(const p of G.pl)p.bars=0}
  if(ex.tw){G.tow={};for(const p of G.pl){p.fl=FLOORS[np];p.pris=[]}G.flTotal=FLOORS[np]*np}
  // tunnels (switch tu): G.tun maps a claimed mouth 'key,local seg' to its seat; G.tunq[seat] the open token of a pair; G.tunJ the joined mouth pairs (see tunnels below)
  if(ex.tu){const pr=np===2?3:np===3?2:1;G.tun={};G.tunq=G.pl.map(()=>null);G.tunJ=[];G.tunTotal=2*pr*np;for(const p of G.pl)p.tun=2*pr}
  // the wind roses (switch ex.wr) with no river: WR_CR starts the game in place of the normal start tile, which stays in the box
  const wrStart=!!ex.wr&&!ex.river&&!ex.r2;
  // the schoolhouse (switch sc): its two halves lie to the right of the normal start tile; off with the river or the wind roses (see G.tea)
  const scOn=!!ex.sc&&!ex.river&&!ex.wr&&!ex.r2;
  // the walled capital (switch cp): only without the river, the second river, the schoolhouse and the wind roses; the start tile stays in the box (see cpLay)
  const cpOn=!!ex.cp&&!ex.river&&!ex.r2&&!ex.sc&&!ex.wr;
  // the market city (switch fm): only with none of the river, second river, schoolhouse, wind roses, cp or wheel; the start tile stays in the box (see fmLay)
  const fmOn=!!ex.fm&&!ex.river&&!ex.r2&&!ex.sc&&!ex.wr&&!ex.cp&&!ex.wf;
  // the second river (switch r2): its tiles are all river tiles (never in the bag); the fork comes first, R2_v last (see G.rvs)
  const r2=!!ex.r2;const r2Mid=[];let r2s=-1,r2f=-1,r2v=-1;
  // the wheel of luck (switch wf) only with no river, second river, schoolhouse, wind roses or cp: else the switch does nothing
  const wfOn=!!ex.wf&&!ex.river&&!r2&&!ex.sc&&!ex.wr&&!ex.cp;
  const main=[];let start=-1,spring=-1,lake=-1;const river=[];
  // with an abbey set on, the base priories are not in the bag (the abbey tiles replace them)
  TT.forEach((d,t)=>{if((d.set==='base'&&!wfOn&&!((ex.mo||ex.m2)&&d.mon))||(d.set!=='river'&&d.set!=='r2'&&d.set!=='r3'&&d.set!=='wf'&&ex[d.set])||(d.set==='r3'&&ex.r3&&!d.V.length)){for(let c=0;c<d.c;c++){if((cpOn||fmOn||ex.gh)&&d.start)break;if(d.start&&!ex.river&&!wrStart&&!r2&&!wfOn&&start<0){start=t;continue}if(wrStart&&d.start&&c===0)continue;if(wrStart&&d.id==='WR_CR'&&start<0){start=t;continue}main.push(t)}}
    if(wfOn&&d.set==='wf'&&!((ex.mo||ex.m2)&&d.mon))for(let c=0;c<d.c;c++)main.push(t);
    if((d.set==='river'&&ex.river)||(d.set==='r3'&&ex.r3&&d.V.length)){if(d.spring){if(!r2)spring=t}else if(d.lake){if(!r2)lake=t}else for(let c=0;c<d.c;c++)river.push(t)}
    if(d.set==='r2'&&r2){if(d.spring)r2s=t;else if(d.fork)r2f=t;else if(d.vol)r2v=t;else for(let c=0;c<d.c;c++)r2Mid.push(t)}});
  // the river pile with the second river: the fork first, R2_v last, the rest shuffled (with the river of set 'river' too: all middle tiles of both sets)
  const rp=r2?[r2f].concat(shuffle(r2Mid.concat(river)),[r2v]):null;
  if(ex.co){const own=main.filter(t=>TT[t].set==='gh'&&!(ex.co===1&&TT[t].mon));main.length=0;main.push(...own)}   // level 1 leaves out the graveyards and old castles
  if(ex.mp&&mapOf(ex).both&&main.length<220)main.push(...main,start);   // the big map needs twice as many tiles (220 to 240)
  if(ex.ri)riDrop(main);G.stack=shuffle(main);G.total=main.length+(r2?rp.length+1:ex.river?river.length+2:scOn?3:cpOn?12:wfOn?16:fmOn?8:ex.gh?4:ex.mp?1+mapOf(ex).town.length+mapOf(ex).link.length:1);
  if(ex.tl||fmOn)illInit();   // the small pictures printed on the tiles
  if(ex.pl){G.stack=fevBag(main,rp?rp.length:ex.river?river.length+1:0);G.fv={src:{},off:[],flea:{},left:STOCK.fleas}}   // the fever (switch pl): see the fever block (the river and the lake are drawn first)
  if(o.stack){G.stack=o.stack.slice();G.total=o.stack.length+1}   // the staged tutorial: a fixed tile order
  if(G.rules&&G.rules.tiles!=null&&G.total>G.rules.tiles){const k=G.total-G.rules.tiles;G.stack.splice(G.stack.length-k,k);G.total=G.rules.tiles}   // house rule: a shorter bag, cut from the end
  if(r2){G.rstack=rp;place(r2s,0,0,0);G.rvs=[{x:0,y:0,d:TT[r2s].V[0][0],lt:0}];G.rv=G.rvs[0];lg('The second river rises at its spring. The fork comes first. Each river tile must continue an open end. A river tile may not touch the other branch.','big')}
  else if(ex.river){G.rstack=shuffle(river);G.lake=lake;place(spring,0,0,0);G.rv={x:0,y:0,d:1,lt:0};lg('The river rises at its spring. River tiles come first. Each must continue the river. It cannot turn the same way twice.','big')}
  else if(scOn){place(start,0,0,0);place(TT.findIndex(d=>d.id==='SC_W'),0,1,0);place(TT.findIndex(d=>d.id==='SC_E'),0,2,0);G.tea={at:'school',done:0}}
  else if(ex.mp)mapLay(start);
  else if(ex.gh){for(const q of ['00','10','01','11'])place(TT.findIndex(d=>d.id==='GH_'+q),0,+q[0],+q[1])}
  else if(cpOn){G.cap={q:{castle:[],market:[],smithy:[],minster:[]},ov:'castle'};G.comb=1;cpLay()}   // G.comb: the printed rules between the capital or the wheel and other boxes (granary, festival); a save without it plays on without them
  else if(fmOn){G.mkt={q:{wagon:[],mint:[],binder:[],tanner:[]}};fmLay()}
  else if(wfOn){G.whl={at:0,cr:[[],[],[],[],[],[]]};G.comb=1;wheelLay()}
  else place(start,0,0,0);
  if(ex.co)coInit(hands);
  if(ex.sl)G.fair=null;
  if(ex.wr)G.rose=!ex.river&&!r2&&TT[start].rose===5?{k:5,r:0,x:0,y:0}:null;   // WR_CR at the start is the first full rose (its own turn is 0)
  G.first=o.first!=null?o.first:o.draw?rnd(hands):0;   // a normal game draws who starts; lessons, story and tests start with seat 1
  G.cur={p:G.first};lg(`A new game for ${hands} player${hands>1?'s':''}${exList()}.`,'big');if(o.draw)lg(`${P(G.first).nm} is drawn to start.`,'big');nextPlayer(true);if(typeof refresh==='function')refresh()}
function exList(){const l=Object.keys(G.ex).filter(k=>G.ex[k]&&SETN[k]&&(k!=='gh'||!G.ex.co)&&(k!=='cp'||G.cap)&&(k!=='wf'||G.whl)&&(k!=='fm'||G.mkt)).map(k=>k==='mp'?`the map ${mapNow().nm}`:SETN[k]);return l.length?' with '+l.join(', '):''}
// ---------- union-find over segments ----------
function find(a){let r=a;while(G.par[r]!==r)r=G.par[r];while(G.par[a]!==r){const n=G.par[a];G.par[a]=r;a=n}return r}
function segWorld(t,r,i){const s=TSEG[t][i];return s.e?s.e.map(e=>(e+r)%4):null}
function initFd(t,r,i,x,y){const s=TSEG[t][i],k=key(x,y);
  if(s.ty==='C'){const g={wine:0,grain:0,cloth:0};if(s.g)g[s.g]++;return {ty:'C',tiles:[k],oe:sidesOf(t,i).map(e=>k+','+((e+r)%4)).concat(s.dg?[k+',4']:[]),pen:s.p,gd:g,cat:s.cat,done:0,...(TT[t].siege?{sg:1}:{})}}
  if(s.ty==='R')return {ty:'R',tiles:[k],oe:segWorld(t,r,i).map(e=>k+','+e).concat(s.dg?[k+',4']:[],tunL(t).includes(i)?[tunPseudo(k,i)]:[]),inn:s.inn,done:0,...(s.p?{pen:s.p}:{})};
  if(s.ty==='F')return {ty:'F',tiles:[k],ct:[]};
  return {ty:s.ty,x,y,done:0}}
function merge(a,b){const ra=find(a),rb=find(b);if(ra===rb)return ra;const A=G.fd[ra],B=G.fd[rb];
  for(const k of B.tiles)if(!A.tiles.includes(k))A.tiles.push(k);
  if(A.ty==='C'){A.oe=[...new Set(A.oe.concat(B.oe))];A.pen+=B.pen;if(B.sg)A.sg=1;for(const g of GOODS)A.gd[g]+=B.gd[g];A.cat=A.cat||B.cat}
  else if(A.ty==='R'){A.oe=[...new Set(A.oe.concat(B.oe))];A.inn=A.inn||B.inn;if(B.pen)A.pen=(A.pen||0)+B.pen}
  else if(A.ty==='F')A.ct=A.ct.concat(B.ct);
  delete G.fd[rb];G.par[rb]=ra;return ra}
function place(t,r,x,y){const k=key(x,y),s0=G.sk.length;G.tiles[k]={t,r,s0,n:G.order.length};if(G.ill)illLay(k,t);G.order.push(k);delete G.frontier[k];
  const n0=segsOf(t).length;for(let i=0;i<Math.max(n0,TT[t].half||TT[t].pair?HSEGS:0);i++){G.sk.push(k);G.sl.push(i);G.par.push(s0+i)}
  addSegs(t,r,s0,0,x,y);
  // with the bridges on, one more number follows the tile's own segments: a bridge road put here later takes it (no feature yet)
  if(G.ex.sp&&!TT[t].br&&!TT[t].half&&!TT[t].pair){const n=segsOf(t).length;G.sk.push(k);G.sl.push(n);G.par.push(s0+n)}
  linkTile(t,r,s0,x,y);if(TT[t].fy&&TT[t].fy<3)ferryLine(k);
  if(G.tow&&TT[t].base&&!G.tow[k])G.tow[k]={h:0,f:null};
  G.stats.placed++}
// side s of the tile looks over the border of the country map where no link is printed
function offMap(t,r,x,y,s){if(!G.ex.mp||TT[t].stub||onMap(x+DX[s],y+DY[s]))return false;const N=G.tiles[key(x+DX[s],y+DY[s])];return !N||edgeT(N.t,N.r,OPP(s))==='X'}
// the features of a tile's segments from number i0 on
function addSegs(t,r,s0,i0,x,y){const S=segsOf(t);S.forEach((s,i)=>{if(i>=i0)G.fd[s0+i]=initFd(t,r,i,x,y)});
  S.forEach((s,i)=>{if(i>=i0&&s.ty==='F')for(const c of s.ac)G.fd[s0+i].ct.push(s0+c)})}
// the tile joins its neighbours, and two halves of one square each other
function linkTile(t,r,s0,x,y){const k=key(x,y);for(const [a,b] of TT[t].jn||[])merge(s0+a,s0+b);
  for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];if(offMap(t,r,x,y,s)){for(const i of sideOwn(t,s0,(s-r+4)%4)){const F=G.fd[find(i)];F.oe=F.oe.filter(e=>e!==k+','+s)}continue}if(!N){if(!G.frontier[nk])G.frontier[nk]=1;continue}
    const ty=edgeT(t,r,s);if(ty==='X'||edgeT(N.t,N.r,OPP(s))==='X')continue;   // the open half of a square touches nothing
    // the abbey closes the road or town of the neighbour on that side: its open edge goes, the fields are not merged
    if(ty==='A'){for(const i of sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4)){const root=find(i);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==nk+','+OPP(s))}}
    if(ty==='C'||ty==='R'){const mine=sideOwn(t,s0,(s-r+4)%4);
      if(edgeT(N.t,N.r,OPP(s))==='A'){for(const a of mine){const root=find(a);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==k+','+s)}}   // my road or town meets an abbey: it is closed here, each owner loses the edge
      else{const nb=sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4);for(const b of nb)for(const a of mine)merge(a,b);const root=find(mine[0]);const e1=k+','+s,e2=nk+','+OPP(s);G.fd[root].oe=G.fd[root].oe.filter(e=>e!==e1&&e!==e2)}}
    for(const [hh,nh] of [[2*s,2*OPP(s)+1],[2*s+1,2*OPP(s)]]){const a=HALFSEG[t][(hh-2*r+8)%8],b=HALFSEG[N.t][(nh-2*N.r+8)%8];if(a>=0&&b>=0)merge(s0+a,N.s0+b)}}}
// ---------- placement rules ----------
function canPlace(t,r,x,y){if(G.ex.mp&&!onMap(x,y))return false;const k=key(x,y),J=G.tiles[k];if(G.mk&&G.mk.cov&&G.mk.cov[k]!=null)return false;if(J&&!(TT[t].half&&halfOpen(J)&&r===(J.r+2)%4&&TT[J.t].hd===TT[t].hd))return false;   // J: the other half of the square, with the same land on its long side
  if(G.fix&&G.fix.t===t&&r!==G.fix.r&&!isRiver(t))return false;let nb=J?1:0;   // the long side on the other half is a touching side too
  for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;const a=edgeT(t,r,s),b=edgeT(N.t,N.r,OPP(s));if(a==='X'||b==='X')continue;if(!G.ex.mp||!mapFixed(key(x+DX[s],y+DY[s]))||mapOpen(key(x+DX[s],y+DY[s])))nb++;if(a!==b&&a!=='A'&&b!=='A')return false}
  if(!nb)return false;
  if(isRiver(t)&&G.rvs){if(rvFit(t,r,x,y)<0)return false}
  else if(isRiver(t)){const rv=G.rv;if(!rv)return false;if(x!==rv.x+DX[rv.d]||y!==rv.y+DY[rv.d])return false;const ws=TT[t].V[0].map(e=>(e+r)%4);if(!ws.includes(OPP(rv.d)))return false;
    if(ws.length===2){const nd=ws.find(e=>e!==OPP(rv.d));const turn=(nd-rv.d+4)%4;if(turn===2)return false;const lt=turn===1?1:turn===3?-1:0;if(lt&&lt===rv.lt)return false}}
  return shrOK(t,x,y)}
// the shrine rules (switch ex.sh): a shrine may touch no two priories, a priory no two shrines; an abbey counts as a priory
function hasM(t){return !TT[t].yard&&!TT[t].crag&&TSEG[t].some(s=>s.ty==='M')}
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
function legalPlacements(t){const o=[];const sym=symRots(t);for(const k in G.frontier){const [x,y]=unkey(k);for(const r of sym)if(canPlace(t,r,x,y))o.push({x,y,r})}
  if(TT[t].half)for(const k of G.order){const T=G.tiles[k];if(!halfOpen(T))continue;const [x,y]=unkey(k),r=(T.r+2)%4;if(canPlace(t,r,x,y))o.push({x,y,r})}return o}
// rotations that give a different tile (a straight road looks the same turned twice); all four for river tiles (the U-turn rule cares)
const SYMR=TT.map((d,t)=>{const seen=new Set(),o=[];for(let r=0;r<4;r++){const sig=JSON.stringify(TSEG[t].map(s=>s.e?s.e.map(e=>(e+r)%4).sort():s.h?s.h.map(h=>(h+2*r)%8).sort():'M'))+JSON.stringify([0,1,2,3].map(s=>edgeT(t,r,s)));if(d.V.length||!seen.has(sig)){seen.add(sig);o.push(r)}}return o});
function symRots(t){return SYMR[t]}
// ---------- turns ----------
function drawNext(){if(typeof FG!=='undefined')FG.deal();if(G.mk&&G.mk.nx!=null){const t=G.mk.nx;G.mk.nx=null;return t}if(G.rstack.length&&!G.normT)return G.rstack.shift();if(G.lake!=null){const t=G.lake;G.lake=null;return t}if(G.stack.length)return G.stack.shift();return null}
function nextTile(){if(G.rstack.length&&!G.normT)return G.rstack[0];if(G.lake!=null)return G.lake;if(G.stack.length)return G.stack[0];return null}
function tilesLeft(){return G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0)+bazHeld().length}
function nextPlayer(first){if(G.mk){G.mk.asked=0;G.mk.hid=null}const p=first?G.first||0:(G.cur.p+1)%(G.co?G.co.n:G.np);startTurn(p,false)}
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
  if(G.ex.ab&&P(p).abbey&&nextTile()!=null&&holes().length||halfMoves(p).length){G.cur={p,t:null,bonus:!!bonus,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre';return}
  drawTurn(p,bonus)}
// the hills box: a hill tile in hand hides one unseen tile from the end of the stack (out of the game); none when the stack is empty
function hillTake(){if(!G.stack.length)return;G.under.push(G.stack.pop());lg('A tile is hidden under the hill. It is out of the game.','big')}
function drawTurn(p,bonus){let t;if(islAsk(p,bonus))return;
  // the second river: the first tile of the pile that fits is drawn (R2_v, the last one, only when no other fits); when none fits, the pile leaves the game
  if(G.rvs&&G.rstack.length){const i=G.rstack.findIndex(q=>legalPlacements(q).length);
    if(i<0){lg('No river tile fits any open end. The rest of the river pile leaves the game.','bad');G.disc.push(...G.rstack);G.rstack=[];G.rvs=[];G.rv=null}
    else if(i>0)G.rstack.unshift(G.rstack.splice(i,1)[0])}
  while(true){if(G.co&&coDry())return;t=drawNext();if(t==null){if(G.normT)G.normT=false;if((G.bazQ&&G.bazQ.length)||G.bazDue){turnsOver();return}finish(p);return}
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
  if(c.half)layHalf(m);else place(t,m.r,m.x,m.y);c.k=key(m.x,m.y);G.step='fig';if(G.fv&&TT[t].fev)fevLaid(c.k);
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
  if(G.mk)mkTake(c);
  if(G.ex.vil)vilCover(c);
  // mason: does this tile extend the road/town that holds my mason?
  if(G.ex.tb&&(!c.bonus||c.msgT)){const b=G.figs.find(f=>f.p===c.p&&f.k==='bld');if(b){const T=G.tiles[c.k];const br=find(b.s);if(TSEG[T.t].some((s,i)=>i>=(c.hb||0)&&(s.ty==='C'||s.ty==='R')&&find(T.s0+i)===br)){c.bonusEarned=true;lg(`${p.nm}’s mason earns an extra turn after this one.`,'good')}}}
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
function preFig(){const c=G.cur;if(G.co){coPlaced();return}if(G.mk&&mkPre())return;if(G.arc&&arcAsk(c))return;
  if(G.ex.gi&&c.k&&c.giftDone==null){c.giftDone=1;giftCheck(c)}
  if(G.ex.tr&&c.k&&G.tiles[c.k])trInit(c.k);
  if(ghAsk())return;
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
// ---------- scoring ----------
// every point a seat gains in the game goes through here: score and the sc part; with the robbers (switch rb) a seat's marker that
// moves forward from v robs the robbers standing at v owned by other seats: each gives its owner half the points (rounded up) and goes home.
// why 'rob' marks points won by robbing: they rob nothing, and robbers at the robbing seat's old score move on with it.
function pay(seat,pts,cat,why){const o=P(seat),old=o.score;o.score+=pts;o.sc[cat]+=pts;
  // the messages (switch ms): one marker of the seat moves; the active seat's message is due when that marker stands on a multiple of 5
  if(G.ex.ms&&pts>0){if(G.mkq&&o.human&&!G.over)G.mkq.push([seat,pts]);else mkAdd(seat,mkPick(seat,pts),pts)}
  else if(G.ex.ms&&pts<0)mkMove(seat,pts);
  if(!G.ex.rb||!(pts>0))return;
  if(why==='rob'){for(const q of G.pl)if(q.rob===old)q.rob=old+pts;return}
  const takers=G.pl.filter(q=>q.i!==seat&&q.rob===old);
  const owners=takers.map(q=>{q.rob=null;return q.i});
  for(const w of owners){const half=Math.ceil(pts/2);lg(`${P(w).nm}’s robber takes ${half} from ${o.nm}.`,'good');fx('score',{r:-1,pts:half,win:[w],by:seat,fs:[],extra:'rob'});pay(w,half,'extra','rob')}}
// the royal messages (switch ms). mkPick: which marker a gain of pts moves. The active seat: the one that lands on a multiple of 5;
// when both or none does, the lower one. Other seats: the lower one (a tie takes marker 0).
function mkAdd(seat,i,pts){const o=P(seat);o.mk[i]+=pts;if(G.cur&&seat===G.cur.p&&msgAt(seat,o.mk[i]))G.cur.msgDue=1}
// a marker that stops at v brings a message: a multiple of 5, and no marker of another seat on that space of the 50-space track
function msgAt(seat,v){return v%5===0&&!(G.mkq&&G.pl.some(q=>q.i!==seat&&q.mk.some(n=>(n-v)%50===0)))}
// the next gain that needs a choice becomes the step 'mark'; two markers on one space need none
function mkAsk(){const q=G.mkq;while(q&&q.length){const [s,n]=q[0],o=P(s);if(o.mk[0]!==o.mk[1]){G.step='mark';return true}q.shift();mkAdd(s,0,n)}return false}
function doMark(m){const [s,n]=G.mkq.shift();mkAdd(s,m.i,n);lg(`${P(s).nm} moves the ${m.i?'messenger':'marker'} to ${P(s).mk[m.i]}.`);G.step=null;afterKeeps()}
function mkPick(seat,pts){const o=P(seat),hit=[0,1].filter(i=>msgAt(seat,o.mk[i]+pts));
  if(G.cur&&seat===G.cur.p&&hit.length===1)return hit[0];
  return o.mk[0]<=o.mk[1]?0:1}
// points that change a score outside pay (bazaar, buy-back, sprite, final scoring): a gain moves marker 0; a loss comes off the higher marker first (a score below 0 stays on marker 0)
function mkMove(seat,d){const o=P(seat);if(d>=0){o.mk[0]+=d;return}
  let need=-d;for(const i of [0,1].sort((a,b)=>o.mk[b]-o.mk[a])){const t=Math.min(need,o.mk[i]);o.mk[i]-=t;need-=t}
  if(need>0&&G.mkq)for(const q of G.mkq)if(q[0]===seat){const t=Math.min(need,q[1]);q[1]-=t;need-=t}   // points not on the track yet
  o.mk[0]-=need}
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
function m1Pts(F,r,fs,p){if(F.done||!(G.mkq||majority(fs).includes(p)))return 0;   // the later printing asks for no majority
  if(F.ty==='F'){const {n,q}=fieldCount(F);if(!n)return 0;const hb=G.ex.lb?houseSum(F.tiles):0;return n*(fs.some(f=>f.p===p&&f.k==='pig')?4:3)+q+hb}
  let pts=featPoints(F,false);if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(r).length)pts=magPts(pts,F,magOn(r));if(G.ex.lb&&pts>0)pts+=houseSum(houseKeys(F));return pts}
// the 'msg1' step: one own follower on the map goes home; the seat with the majority on its feature gets the feature's points (once per feature). The step ends with the last follower.
function doMsg1(m){const c=G.cur,p=c.p,f=G.figs.find(q=>q.p===p&&q.s===m.s&&q.k===m.k&&isFol(q.k)),r=find(f.s),F=G.fd[r],fs=figsIn(r);
  const pts=m1Pts(F,r,fs,p);
  if(pts>0){pay(p,pts,F.ty==='F'?'field':F.ty==='C'?'town':F.ty==='R'?'road':'priory','msg1');fx('score',{r,pts,win:[p],by:p,fs:[],extra:'msg1'})}
  lg(`${P(p).nm}’s ${FIGN[f.k]} goes home${pts?` and the feature gives ${pts} point${pts===1?'':'s'}`:''}.`,'good');
  sprGone(f);sendHome([f]);msgEnd('one')}
function nbrCount(x,y){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const T=G.tiles[key(x+dx,y+dy)];if(T&&!TT[T.t].stub)n++}return n}
// a reeve counts the banners of the town he stands in (none: nothing)
function strength(fs){const s={};for(const f of fs){let v=f.k==='f'||f.k==='abb'||f.k==='car'||f.k==='shw'||f.k==='ph'||f.k==='grd'?1:f.k==='big'?2:0;if(f.k==='may'){const F=G.fd[find(f.s)];v=F&&F.ty==='C'?F.pen:0}if(f.up)v=2;if(v)s[f.p]=(s[f.p]||0)+v}return s}
function majority(fs){const s=strength(fs);const top=Math.max(0,...Object.values(s));const w=top>0?Object.keys(s).filter(k=>s[k]===top).map(Number):[];return G.ex&&G.ex.hi?hillBreak(fs,w):w}
// the hills box: a tie is broken by the seats with a follower on a hill tile of this feature (only if one of the tied seats has one)
function onHill(f){const T=G.tiles[G.sk[f.s]];return !!(T&&TT[T.t].hill)}
function hillBreak(fs,w){if(w.length<2)return w;const on=w.filter(p=>fs.some(f=>f.p===p&&isFol(f.k)&&onHill(f)));return on.length?on:w}
// the hills box: the vineyards among the 8 tiles round a tile
function vinAround(x,y){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(N&&TT[N.t].vin)n++}return n}
// the way markers (switch ex.si): d.way lists a tile's printed arrows as pairs side+kind (L left, A ahead, R right), e.g. '1L2A'. Each arrow is read
// for the road that leaves the tile through that side.
// the direction a traveller takes when he leaves tile (x,y) through side s and goes on along the road of the neighbour: 'A' ahead, 'L' left, 'R' right; null when the road ends or stops there
function wayDir(x,y,s){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)return null;const j=SIDESEG[N.t][(OPP(s)-N.r+4)%4];if(j<0||TSEG[N.t][j].ty!=='R')return null;
  const o=segWorld(N.t,N.r,j);if(o.length!==2)return null;const e=o.find(q=>q!==OPP(s));return e===s?'A':e===(s+3)%4?'L':e===(s+1)%4?'R':null}
// the correct signs of road F (its tiles with flag way) and the number of different kinds among them; each sign counts once
function waySigns(F){const z={n:0,k:0};if(!G.ex.si||!Array.isArray(F.tiles))return z;const kinds=new Set();
  for(const k of F.tiles){const T=G.tiles[k];if(!T||!TT[T.t].way)continue;const [x,y]=unkey(k),W=TT[T.t].way;
    TSEG[T.t].forEach((sg,i)=>{if(sg.ty!=='R'||G.fd[find(T.s0+i)]!==F)return;const E=segWorld(T.t,T.r,i);
      for(let q=0;q<W.length;q+=2){const s=(+W[q]+T.r)%4;if(E.includes(s)&&wayDir(x,y,s)===W[q+1]){z.n++;kinds.add(W[q+1])}}})}
  z.k=kinds.size;return z}
function featPoints(F,complete){if(F.ty==='C'){const n=units(F).length;
  if(F.sg){if(!complete)return 0;return F.cat?2*(n+F.pen):n+F.pen}   // a besieged town: 1 per tile and banner (2 with a basilica); nothing unfinished
  if(complete)return F.cat?3*(n+F.pen):2*(n+F.pen);return F.cat?0:n+F.pen}
  if(F.ty==='R'){const n=units(F).length,w=waySigns(F);if(complete)return (F.inn?2*n:n)+w.n*w.k+2*(F.pen||0);return (F.inn?0:n)+w.n+(F.pen||0)}
  if(F.ty==='M'&&G.gh&&ghPlace(F))return ghPlace(F)==='yard'?0:complete?2*fogRound(F.x,F.y,1):1+fogRound(F.x,F.y,0);
  if(F.ty==='M'&&abbotAt(key(F.x,F.y)))return abbotPts(F.x,F.y);   // an abbot's abbey: never finished, it pays only at the end
  if(F.ty==='M'||F.ty==='G')return complete?nbrFull(F.x,F.y)+(F.ty==='M'&&G.ex.hi?3*vinAround(F.x,F.y):0):nbrCount(F.x,F.y);return 0}
function scoreAfter(){const c=G.cur;
  // city festival (switch da): the lily priories pay their followers' seats before any monk goes home (see festLily)
  if(G.ex.da){festHall(c);festLily(c)}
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
  for(const bk of (c.br||[]).concat(c.fl||[])){const B=G.tiles[bk];TSEG[B.t].forEach((s,i)=>{if(s.ty==='C'||s.ty==='R')roots.add(find(B.s0+i))})}
  // the roads joined by a tunnel token this turn (see doTun)
  for(const g of c.tunS||[])roots.add(find(g));
  // ferries (switch fr): a road that a ferry joined or reopened may be finished anywhere on the map: every road is looked at
  if(G.ex.fr)for(const r in G.fd)if(G.fd[r].ty==='R')roots.add(+r);
  // the abbey closes the roads and towns of its neighbours: check them too
  if(T.t===ABX)for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N)continue;for(const q of sideOwn(N.t,N.s0,(OPP(s)-N.r+4)%4))roots.add(find(q))}
  return [...roots].filter(r=>!G.fd[r].done&&G.fd[r].oe.length===0)}
// the priories and abbeys that this tile closes (all of them are decided before any is scored: see duelHome)
function finPriories(c){const ms=[];for(const K of [c.k,...(c.fl||[])]){const [x,y]=unkey(K);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const N=G.tiles[key(x+dx,y+dy)];if(!N||!ring(N.t)||abbotAt(key(x+dx,y+dy)))continue;const mi=TSEG[N.t].findIndex(s=>s.ty==='M'||s.ty==='G');const r=find(N.s0+mi);if(!G.fd[r].done&&nbrCount(x+dx,y+dy)===nbrFull(x+dx,y+dy)&&!ms.includes(r))ms.push(r)}}
  return ms}
// the shrine box (switch sh): a priory and a shrine on touching squares, both with a follower and both open, are in a duel.
// When one is finished, the other's follower goes home without points; when both finish this turn, both score.
function duelKind(x,y){const N=G.tiles[key(x,y)];if(!N)return null;if(TT[N.t].shr)return 'shr';if(TT[N.t].mon&&!TT[N.t].yard&&!TT[N.t].crag)return 'pri';return null}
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
    if(G.gh&&ghPlace(F)==='yard')continue;   // a graveyard pays nothing at the end
    let pts=featPoints(F,false);const cat=F.ty==='C'?'town':F.ty==='R'?'road':'priory';if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(root).length)pts=magPts(pts,F,magOn(root));if(G.ex.lb&&pts>0)pts+=houseSum(houseKeys(F));
    // the arcade: a seat with the right counts its open towns as finished
    if(G.arc&&F.ty==='C'&&win.some(w=>G.arc.el[w])){const ptsBy={},full=featPoints(F,true)+(G.ex.lb?houseSum(houseKeys(F)):0);for(const w of win)add[w][cat]+=ptsBy[w]=G.arc.el[w]?full:pts;det.push({ty:F.ty,r:root,pts:Math.max(...Object.values(ptsBy)),win,ptsBy});continue}
    for(const w of win)add[w][cat]+=pts;det.push({ty:F.ty,r:root,pts,win})}
  // city festival: the hall and the lily churches bring their 3 at the end too
  if(G.ex.da)for(const q of festEnd()){for(const w of q.win)add[w].extra+=3;det.push(q)}
  // the toll houses at open roads: 1 for each picture and each group of travellers
  if(G.toll)for(const q of tollEnd()){add[q.win[0]].extra+=q.pts;det.push(q)}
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
  // the market city's tanner: a seat with a follower in the tanner quarter scores 2 for each farm building in each field it has the majority of (final scoring only)
  if(G.mkt)for(const r in G.fd){const F=G.fd[r];if(F.done||F.ty!=='F')continue;const win=majority(figsIn(+r));for(const w of win)if(G.mkt.q.tanner.some(f=>f.p===w)){const pts=2*illFarms(F,+r);if(pts){add[w].extra+=pts;det.push({ty:'MK',r:+r,pts,win:[w],k:'tanner'})}}}
  // every gift card still held pays 2 points (switch gi)
  if(G.ex.gi)for(const p of G.pl){const n=p.gf.length;if(n){add[p.i].extra+=2*n;det.push({ty:'GF',r:-1,pts:2*n,win:[p.i],k:'gift'})}}
  // fog and ghosts: each ghost beside a follower costs its owner 1, but no total falls below 0
  if(G.gh)for(const p of G.pl){const n=Math.min(ghOn(G.figs.filter(f=>f.p===p.i)),Math.max(0,p.score+Object.values(add[p.i]).reduce((a,b)=>a+b,0)));if(n){add[p.i].extra-=n;det.push({ty:'GO',r:-1,pts:-n,win:[p.i],k:'ghost'})}}
  return {add,det}}
// the abbey: a hole is a empty square with four placed neighbours
function holes(){return Object.keys(G.frontier).map(unkey).filter(([x,y])=>[0,1,2,3].every(s=>{const N=G.tiles[key(x+DX[s],y+DY[s])];return N&&edgeT(N.t,N.r,OPP(s))!=='X'})).filter(([x,y])=>shrOK(ABX,x,y))}
function doAbbey(m){const c=G.cur,p=P(c.p);p.abbey=0;G.total++;if(!G.abq)G.turn++;
  c.t=ABX;place(ABX,0,m.x,m.y);c.k=key(m.x,m.y);G.step='fig';
  lg(`${p.nm} lays an abbey into the gap.`,'good');fx('place',c.k);
  if(ghAsk())return;
  if(mageAsk())return;
  if(robAsk())return;
  figStep()}
// the last round: the seats with an abbey, in turn order from the seat that found no tile, may lay it into a hole or pass
function abAdvance(){const q=G.abq.length?G.abq.shift():null;
  if(q==null||!holes().length){G.abq=[];G.abDone=true;finish();return}
  G.cur={p:q,t:null,bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};G.step='pre'}
// the game ends, unless a seat with an abbey gets one more chance first (the seat that found no tile starts)
function finish(p){if(G.over)return;if(G.co){coEnd(false,'tiles');return}if(G.baz)return;if((G.bazQ&&G.bazQ.length)||G.bazDue){turnsOver();return}   // the bazaar still has tiles: it goes first
  if(G.ex.ab&&G.abq==null&&!G.abDone&&p!=null){const seats=[];for(let i=0;i<G.np;i++){const q=(p+i)%G.np;if(P(q).abbey)seats.push(q)}if(seats.length&&holes().length){G.abq=seats;abAdvance();return}}
  // wagers (switch be): the piles left settle before the final scoring (see betEnd)
  if(G.bets)betEnd();
  if(G.cap&&capEndStart())return;
  endGame()}
function endGame(){G.step=null;while(G.mkq&&G.mkq.length){const [s,n]=G.mkq.shift();P(s).mk[0]+=n}if(G.mkq)G.mkq=null;   // both markers are added up now, nothing is asked any more
  // the circus: the tent's value is scored once more (see finish); the tent leaves the board
  if(G.cir&&G.cir.at!=null){scoreCircus();G.cir.at=null;G.cir.val=null}
  // an unpaid keep lets its follower go home (supply); the keep itself scores nothing
  if(G.keeps)for(const K of G.keeps)if(K.k&&!K.paid){P(K.p).sup[K.k]++;K.k=null}
  // the robbers still standing pay their owners 3 each, before the final scoring (no robbing: why 'rob')
  const robD=[];if(G.ex.rb){const owed=G.pl.filter(p=>p.rob!==null);for(const p of owed)p.rob=null;   // all cleared first: no robber is moved or paid twice
    for(const p of owed){pay(p.i,3,'extra','rob');lg(`${p.nm}’s robber stands on the board. ${p.nm} scores 3.`,'good');robD.push({ty:'R$',r:-1,pts:3,win:[p.i],k:'robber'})}}
  const {add,det}=finalScores();det.push(...robD);
  for(const d of det){if(d.ty==='S'||d.ty==='K'||d.ty==='H'||d.ty==='A'||d.ty==='G$'||d.ty==='R$'||d.ty==='FR'||d.ty==='GF'||d.ty==='MK'||d.ty==='GO'||d.ty==='TL'||d.ty==='DA')continue;if(d.ty==='B'){G.stats.scored['granary']=(G.stats.scored['granary']||0)+1;continue}if(d.ty==='F'){if(!d.n)continue;G.stats.scored['field']=(G.stats.scored['field']||0)+1;if(G.figs.some(f=>f.k==='pig'&&find(f.s)===d.r&&d.win.includes(f.p)))G.stats.scored['field+hog']=(G.stats.scored['field+hog']||0)+1}
    else{const F=G.fd[d.r];const k='end-'+(d.ty==='C'?'town':d.ty==='R'?'road':'priory');G.stats.scored[k]=(G.stats.scored[k]||0)+1;if(F.cat||F.inn)G.stats.scored[k+'-zero']=(G.stats.scored[k+'-zero']||0)+1}}
  if(G.ex.tb&&G.pl.some(p=>GOODS.some(g=>p.goods[g])))G.stats.scored['goods-majority']=1;
  for(const p of G.pl){const a=add[p.i];p.end=a;for(const k in a){p.score+=a[k];if(G.ex.ms)mkMove(p.i,a[k])}}
  lg('The last tile is down. Unfinished roads, towns and priories score. Then farmers score.','big');
  for(const p of G.pl){const a=p.end;const bits=Object.entries(a).filter(([k,v])=>v).map(([k,v])=>`${k} ${v}`);lg(`${p.nm}: ${bits.length?bits.join(', '):'nothing more'} → ${p.score}.`)}
  const top=Math.max(...G.pl.map(p=>p.score));const w=G.pl.filter(p=>p.score===top);
  G.over={win:w.map(p=>p.i),scores:G.pl.map(p=>p.score)};G.winner=w.map(p=>p.nm).join(' & ');G.winText=`${G.winner} ${w.length>1?'tie':'wins'} with ${top} points.`;lg('🏆 '+G.winText,'big');fx('win')}
// ---------- probe: what a placement would do, without changing anything (for the computer, previews and tests) ----------
function probe(t,r,x,y){const k=key(x,y),J=G.tiles[k],segs=segsOf(t),n=segs.length;const par=[];const node={};let nn=n;for(let i=0;i<n;i++)par.push(i);
  const nodeOf=root=>{if(node[root]==null){node[root]=nn++;par.push(node[root])}return node[root]};
  const f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};const link=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[b]=a};const cut=new Set();
  for(let s=0;s<4;s++){const nk=key(x+DX[s],y+DY[s]),N=G.tiles[nk];if(offMap(t,r,x,y,s))cut.add(k+','+s);if(!N)continue;const ty=edgeT(t,r,s);if(ty==='X'||edgeT(N.t,N.r,OPP(s))==='X')continue;
    if(ty==='C'||ty==='R'){const a=SIDESEG[t][(s-r+4)%4],b=find(N.s0+SIDESEG[N.t][(OPP(s)-N.r+4)%4]);link(a,nodeOf(b));cut.add(k+','+s);cut.add(nk+','+OPP(s))}
    for(const [hh,nh] of [[2*s,2*OPP(s)+1],[2*s+1,2*OPP(s)]]){const a=HALFSEG[t][(hh-2*r+8)%8],b=HALFSEG[N.t][(nh-2*N.r+8)%8];if(a>=0&&b>=0)link(a,nodeOf(find(N.s0+b)))}}
  if(J){const q=TT[HALF2[J.t+'~'+t]];for(const [a,b] of q.jn)link(b-q.nA,nodeOf(find(J.s0+a)));cut.add(k+',4')}   // the second half of a square
  const roots=Object.keys(node).map(Number);const grp={};
  const gOf=i=>{const g=f(i);if(!grp[g])grp[g]={id:g,segs:[],roots:[],ty:null};return grp[g]};
  for(let i=0;i<n;i++){const g=gOf(i);g.segs.push(i);g.ty=segs[i].ty}
  for(const rt of roots){const g=gOf(node[rt]);g.roots.push(rt)}
  const nb=nbrCount(x,y)+(J?0:1);const out=[];
  for(const id in grp){const g=grp[id];if(!g.segs.length)continue;const ty=g.ty;
    if(ty==='C'||ty==='R'){const tiles=new Set([J?k+'#2':k]);let oe=[],pen=0,inn=0,cat=0;const gd={wine:0,grain:0,cloth:0};
      for(const rt of g.roots){const F=G.fd[rt];for(const q of units(F))tiles.add(q);oe=oe.concat(F.oe);if(ty==='C'){pen+=F.pen;cat=cat||F.cat;for(const q of GOODS)gd[q]+=F.gd[q]}else{inn=inn||F.inn;pen+=F.pen||0}}
      for(const i of g.segs){const s=segs[i];for(const e of s.e)oe.push(k+','+((e+r)%4));if(s.dg)oe.push(k+',4');if(ty==='R'&&tunL(t).includes(i))oe.push(tunPseudo(k,i));if(ty==='C'){pen+=s.p;cat=cat||s.cat;if(s.g)gd[s.g]++}else{inn=inn||s.inn;pen+=s.p||0}}
      oe=oe.filter(e=>!cut.has(e));g.tiles=tiles.size;g.oe=oe;g.pen=pen;g.cat=cat;g.inn=inn;g.gd=gd;g.done=oe.length===0}
    else if(ty==='F'){const cs=new Set();for(const rt of g.roots)for(const c of G.fd[rt].ct)cs.add(find(c));g.cityRoots=[...cs];g.localCities=[];for(const i of g.segs)for(const c of segs[i].ac)g.localCities.push(c)}
    else{g.nb=nb;g.done=nb===nbrFull(x,y)}
    g.figs=[];for(const rt of g.roots)for(const q of figsIn(rt))g.figs.push(q);out.push(g)}
  const segGroup=[];for(let i=0;i<n;i++){const g=f(i);segGroup[i]=out.findIndex(q=>q.id===g)}
  // neighbouring priories this tile would complete
  const mons=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const N=G.tiles[key(x+dx,y+dy)];if(!N||!ring(N.t)||abbotAt(key(x+dx,y+dy)))continue;const mi=TSEG[N.t].findIndex(s=>s.ty==='M'||s.ty==='G');const rt=find(N.s0+mi);if(!G.fd[rt].done&&!J&&nbrCount(x+dx,y+dy)===nbrFull(x+dx,y+dy)-1)mons.push(rt)}
  return {groups:out,segGroup,mons}}
// ---------- the move list ----------
function sideToAct(){if(!G||G.over||!G.cur)return -1;if(G.step==='arcr')return G.arc.sw.p2;if(G.step==='baz'){const b=G.baz;return b.pick==null||!b.ask.length?b.who:b.ask[0]}if(G.step==='wyrm')return G.wyr.mv.p;if(G.step==='cart')return G.cur.carts[0].p;  if(G.step==='keep')return G.cur.keepQ[0].win[0];if(G.step==='sign')return G.sq.add==null?G.cur.p:G.sq.ask[0];if(G.step==='rob')return G.rq[0];if(G.step==='wplag')return G.wq[0];if(G.step==='bet')return G.cur.betQ[0];if(G.step==='fairk')return G.fair.by;if(G.step==='throw'||G.step==='swapw'||G.step==='toss')return G.fair.q[0];if(G.step==='grab')return (G.fair.q[0]+1)%G.pl.length;if(G.step==='capout')return G.cur.coq[0].p;if(G.step==='capend')return G.cap.eq[0];if(G.step==='mkt')return G.cur.mq[0].p;if(G.step==='norse')return G.mk.nq[0].p;if(G.step==='mark')return G.mkq[0][0];return G.cur.p}
function validMoves(s){if(!G||G.over)return[];if(s===undefined)s=sideToAct();if(s!==sideToAct()||s<0)return[];
  if(G.step==='place'){const o=legalPlacements(G.cur.t).map(q=>({act:'place',x:q.x,y:q.y,r:q.r}));
    o.push(...bridgePlacements(G.cur.t,G.cur.p,!!G.cur.bridged).map(q=>({act:'place',x:q.x,y:q.y,r:q.r,b:q.b})));
    if(G.tow)o.push(...buyMoves());if(G.ex.gi&&!G.cur.gfUsed)o.push(...giftMoves());if(G.fv&&!G.cur.fled)o.push(...fleeMoves());if(G.cur.half)o.push({act:'unhalf'});return o}
  if(G.step==='pre'){const h=P(s).abbey?holes().map(([x,y])=>({act:'abbey',x,y})):[];return G.abq?h.concat([{act:'pass'}]):[{act:'draw'}].concat(h,halfMoves(s))}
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
  if(G.step==='mkt')return mktMoves();
  if(G.step==='mark')return [{act:'mark',i:0},{act:'mark',i:1}];
  if(G.step==='msg')return [{act:'msg',do:1},{act:'msg',do:0}];
  if(G.step==='msg1'){const o=[],seen=new Set();for(const f of m1Own(G.cur.p)){const id=f.s+'|'+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'msg1',s:f.s,k:f.k})}}return o}
  if(G.step==='ferry')return ferryMoves();
  if(G.step==='fmove')return fmoveMoves();
  if(G.step==='fruit')return fruitMoves().concat([{act:'nofruit'}]);
  if(G.step==='gcash')return cashCands(G.cur.p);
  if(G.step==='gtwo')return G.cur.two.map((t,i)=>({act:'gtwo',i})).filter(m=>giftPlaceable(G.cur.two[m.i]));
  if(G.step==='gsyn')return synodCands(G.cur.p);if(G.step==='gswp')return sweepCands();if(G.step==='glie')return lieCands(G.cur.p);
  if(G.step==='wplag')return wplagMoves();if(G.step==='ghost')return ghMoves();
  if(G.step==='fairk')return fairkMoves();if(G.step==='throw')return throwMoves(s);if(G.step==='swapw')return swapwMoves();
  if(G.step==='toss')return [20,60,90].map(d=>({act:'toss',d}));if(G.step==='grab')return [20,60,90].map(h=>({act:'grab',h}));
  if(G.step==='bet')return betMoves(s);if(G.step==='betw')return betwMoves();
  if(G.step==='land')return flyCands(G.cur.k,G.cur.roll,G.cur.fly.k).map(q=>({act:'land',s:q.s}));return x3Moves(s)}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function isLegal(m,s){
  // the fair: a throw may name any point inside the map's box plus 2 tiles on each side (see throwIn)
  if(G.fair&&G.step==='throw'&&m.act==='throw')return s===G.fair.q[0]&&throwIn(m);
  // the catch: a toss or a grab may name any finite number 0 to 100
  if(G.fair&&G.step==='toss'&&m.act==='toss')return s===G.fair.q[0]&&Number.isFinite(m.d)&&m.d>=0&&m.d<=100;
  if(G.fair&&G.step==='grab'&&m.act==='grab')return s===(G.fair.q[0]+1)%G.pl.length&&Number.isFinite(m.h)&&m.h>=0&&m.h<=100;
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
    case 'half':doHalf(m);break;
    case 'unhalf':doUnhalf();break;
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
    case 'mkt':doMkt(m);break;
    case 'mktno':doMktno();break;
    case 'mark':doMark(m);break;
    case 'msg':doMsg(m);break;
    case 'msg1':doMsg1(m);break;
    case 'wplag':doWplag(m);break;
    case 'ghost':doGhost(m);break;
    case 'bet':doBet(m);break;
    case 'betw':doBetw(m);break;
    case 'fairk':doFairk(m);break;
    case 'throw':doThrow(m);break;
    case 'swapw':doSwapw(m);break;
    case 'toss':doToss(m);break;
    case 'grab':doGrab(m);break;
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
    case 'pick':case 'bid':case 'nobid':case 'take':doBaz(m);break;case 'sell':if(G.step==='fruit')doFruitSell(m);else doBaz(m);break;
    default:doX3(m)}
  UI.mv={p:s,m,k:before.k};
  if(typeof onMoveDone==='function')onMoveDone(m,s,before);
  if(typeof refresh==='function'&&!UI.sim)refresh();return {success:true}}
// ---------- invariants and test hooks ----------
// figures of player pi that are on a tower top or held as prisoners (they are not on the map)
function heldOff(pi,k){let n=0;if(G.mkt)for(const q of MKTQ)for(const f of G.mkt.q[q])if(f.p===pi&&f.k===k)n++;if(G.whl)for(const c of G.whl.cr)for(const q of c)if(q.p===pi&&q.k===k)n++;if(G.cur&&G.cur.carts)for(const q of G.cur.carts)if(q.p===pi&&q.k===k)n++;if(G.cap)for(const q of CPQ)for(const f of G.cap.q[q])if(f.p===pi&&f.k===k)n++;if(k==='f'&&G.mk)n+=P(pi).isl;if(k==='f'&&G.co)n+=Object.values(G.co.bur).filter(q=>q===pi).length;if(k==='f')for(const q in G.acr||{})n+=G.acr[q].filter(s=>s===pi).length;for(const K of G.keeps||[])if(K.k&&K.p===pi&&K.k===k)n++;if(!G.tow)return n;for(const q in G.tow){const f=G.tow[q].f;if(f&&f.p===pi&&f.k===k)n++}for(const r of G.pl)for(const q of r.pris||[])if(q.p===pi&&q.k===k)n++;return n}
// steps that come before the scoring of the turn: a road or town closed by the new tile is still unscored in them
const OPENSTEP=['fig','wyrm','cap','flock','gold','land','mage','rob','ferry','fmove','fruit','flea','capout','mkt','ghost','mkup','wine','treat','peek','flip','trade','arc','arcr','cobury','coyard','cocut','comark','cohound','codog','codead'];
function checkInvariants(){const v=[];if(!G)return v;if(G.fv)fevInv(v);
  // every tile counted exactly once
  const HOLD={place:1,gcash:1,gtwo:2,gsyn:1,gswp:1,glie:1,wplag:1};const inHand=G.cur&&!(G.cur.half&&G.step==='place')?HOLD[G.step]||0:0;const n=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0)+G.order.length+G.disc.length+inHand+bazHeld().length+(G.under?G.under.length:0)+(G.mk?mkOut(v):0);if(n!==G.total)v.push(`tiles ${n} != ${G.total}`);
  // tower floors: the players' floors and the floors on the towers add up to the start
  if(G.tow){let s=0;for(const p of G.pl)s+=p.fl;for(const q in G.tow)s+=G.tow[q].h;if(s!==G.flTotal)v.push(`floors ${s} != ${G.flTotal}`)}
  // every figure counted exactly once
  for(const p of G.pl)for(const k in G.figTotal[p.i]){const on=G.figs.filter(f=>f.p===p.i&&f.k===k).length+heldOff(p.i,k);if(p.sup[k]+on!==G.figTotal[p.i][k])v.push(`${p.nm} ${k}: ${p.sup[k]}+${on}`);if(p.sup[k]<0)v.push('negative supply')}
  // the circus box: the bag, the scored tokens and the one under the tent make up the 16 tokens; the tent stands on a circus tile
  if(G.cir){const n=G.cir.bag.length+G.cir.out.length+(G.cir.at!=null?1:0);if(n!==16)v.push(`circus ${n} != 16`);if(G.cir.at!=null&&!TT[G.tiles[G.cir.at].t].cir)v.push('tent off the circus tile')}
  // the hills box: the sheep bag and the tokens of all shepherds make up the 18 sheep; at most one shepherd per seat
  if(G.bag){let n=G.bag.length;for(const f of G.figs)if(f.k==='shp'){n+=(f.sh||[]).length}if(n!==18)v.push(`sheep ${n} != 18`);for(const p of G.pl)if(G.figs.filter(f=>f.p===p.i&&f.k==='shp').length>1)v.push('two shepherds of one seat')}
  // fog and ghosts: at most 15 ghosts, never three beside one follower, none beside a guard
  if(G.co){if(coLeft()<0)v.push('too many ghosts');if(G.co.pile<0||G.co.pile>G.stack.length)v.push('pile '+G.co.pile);for(const k in G.co.on)if(G.co.on[k]<1||!G.tiles[k])v.push('ghosts at '+k)}
  if(G.gh){if(ghLeft()<0)v.push('more than 15 ghosts');for(const f of G.figs)if(f.gh&&(f.gh>2||!ghCan(f)))v.push('ghosts beside a '+f.k);for(const p of G.pl)if(p.score<0)v.push('score below 0')}
  // wagers (switch be): every seat keeps its six chips, in hand or in a pile (see betInv)
  if(G.bets)betInv(v);
  // tunnels (switch tu): the tokens in hand and claimed make up the whole supply
  if(G.ex.tu){const held=G.pl.reduce((a,p)=>a+p.tun,0),on=Object.keys(G.tun).length;if(held+on!==G.tunTotal)v.push(`tunnel tokens ${held}+${on} != ${G.tunTotal}`)}
  for(const f of G.figs){const r=find(f.s),F=G.fd[r];if(!F)v.push('figure on a dead root');else{if(F.done&&F.ty!=='F'&&!(['keep','capin','capov'].includes(G.step)&&(G.cur.keepQ||[]).some(e=>e.r===r)))v.push(`figure left in a finished ${F.ty}`);
    if(f.pr&&!['C','R','M'].includes(F.ty))v.push('protected figure off a road, town or priory');
    if(f.k==='bld'&&!figsIn(r).some(q=>q.p===f.p&&isFol(q.k)))v.push('mason without its owner');if(f.k==='pig'&&!figsIn(r).some(q=>q.p===f.p&&isFol(q.k)))v.push('hog without its farmer');
    if(F.ty==='G'&&f.k!=='abb'||f.k==='abb'&&F.ty!=='G'&&F.ty!=='M')v.push('abbot rule broken');if((f.k==='bld'&&F.ty!=='C'&&F.ty!=='R')||(f.k==='pig'&&F.ty!=='F'))v.push('special figure on the wrong feature')}}
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(N){const a=edgeT(T.t,T.r,s),b=edgeT(N.t,N.r,OPP(s));if(a!==b&&a!=='A'&&b!=='A'&&a!=='X'&&b!=='X')v.push('edge mismatch at '+k)}}}
  for(const r in G.fd){const F=G.fd[r];if(G.par[r]!=+r)v.push('fd on non-root');if(F.oe)for(const e of F.oe){if(tunE(e))continue;   // a tunnel mouth's pseudo edge faces no square
     const [x,y,s]=e.split(',').map(Number);if(s===4){if(!halfOpen(G.tiles[key(x,y)]))v.push('open long side of a full square '+e);continue}const N=G.tiles[key(x+DX[s],y+DY[s])];if(N&&edgeT(N.t,N.r,OPP(s))!=='X'||offMap(G.tiles[key(x,y)].t,G.tiles[key(x,y)].r,x,y,s))v.push('open edge faces a tile '+e)}if((F.ty==='C'||F.ty==='R')&&!F.oe.length&&!F.done&&!(G.co&&G.over)&&!(OPENSTEP.includes(G.step)&&((G.ex.fr&&F.ty==='R')||F.tiles.includes(G.cur.k)||G.cur.t===ABX||(G.cur.br||[]).concat(G.cur.fl||[]).some(q=>F.tiles.includes(q))||(G.cur.tunS||[]).some(q=>find(q)===+r))))v.push('closed but unscored '+F.ty)}
  // the gold switch: the 16 bars are on the map, in the supply or held by the seats
  if(G.gold){let n=G.goldLeft;for(const k in G.gold)n+=G.gold[k];for(const p of G.pl)n+=p.bars;if(n!==16)v.push(`bars ${n} != 16`)}
  // bridges: the bridges in hand plus the bridged tiles on the board are the whole supply
  if(G.ex.sp){const on=G.order.filter(k=>TT[G.tiles[k].t].br).length;const hand=G.pl.reduce((a,p)=>a+p.brg,0);if(hand+on!==G.brTotal)v.push(`bridges ${hand}+${on} != ${G.brTotal}`)}
  for(const p of G.pl){const s=Object.values(p.sc).reduce((a,b)=>a+b,0)+Object.values(p.end).reduce((a,b)=>a+b,0);if(s!==p.score)v.push(`${p.nm} score ${p.score} != parts ${s}`)}
  // the royal messages (switch ms): two markers per seat that add up to the score; the eight messages are all there
  if(G.ex.ms){for(const p of G.pl){const w=(G.mkq||[]).reduce((a,q)=>a+(q[0]===p.i?q[1]:0),0);if(p.mk[0]+p.mk[1]+w!==p.score)v.push(`${p.nm} markers ${p.mk[0]}+${p.mk[1]} != score ${p.score}`)}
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
  // (skipped in step capout too: a figure may join a priory finished under the wyrm; it is paid and goes home at once)
  if(G.wyr&&G.wyr.at!=null&&G.step!=='wyrm'&&G.step!=='capout'){for(const f of G.figs)if(f.k!=='brn'&&G.sk[f.s]===G.wyr.at&&!(G.cur&&G.cur.k===G.wyr.at&&G.step==='fig'))v.push('figure on the wyrm tile '+G.wyr.at)}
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
function fixSave(g){if(g.hf0!=null&&g.hf0!==HF0){const d=HF0-g.hf0,mv=n=>n>=g.hf0?n+d:n;for(const k in g.tiles)g.tiles[k].t=mv(g.tiles[k].t);if(g.cur&&typeof g.cur.t==='number')g.cur.t=mv(g.cur.t);for(const p of g.pl)if(p.hv)p.hv=p.hv.map(mv);g.stack=g.stack.map(mv);g.disc=g.disc.map(mv);g.hf0=HF0}   // the half tiles stand behind the bridged kinds
  if(g.br0==null||g.br0===BR0)return g;const d=BR0-g.br0,mv=n=>n>=g.br0-1&&n<HF0?n+d:n;   // the abbey (the last tile before the bridged kinds) moves too
  for(const k in g.tiles)g.tiles[k].t=mv(g.tiles[k].t);
  if(g.cur&&typeof g.cur.t==='number')g.cur.t=mv(g.cur.t);
  g.br0=BR0;return g}
function render_game_to_text(){if(!G)return '{}';return JSON.stringify({turn:G.turn,step:G.step,cur:G.cur&&{p:G.cur.p,tile:TT[G.cur.t]&&TT[G.cur.t].n,bonus:G.cur.bonus},tilesLeft:tilesLeft(),placed:G.order.length,
  pl:G.pl.map(p=>({nm:p.nm,score:p.score,sup:p.sup,goods:p.goods})),figs:G.figs.map(f=>({p:f.p,k:f.k,on:FEAT[G.fd[find(f.s)].ty]})),log:G.log.slice(0,5).map(l=>l.t),over:G.over&&G.winText})}
