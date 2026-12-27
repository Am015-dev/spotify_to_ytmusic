// ---------- Sunglaze engine: G is plain JSON; every change goes through validMoves/performMove ----------
var ANIM=1,AIDELAY=650,DEFSEED=null;const SAVE='sgz_save1';
let G=null;const UI={pause:false,speed:1,sel:null,pick:[],fx:[],sim:0};
function rnd(n){let t=(G.rng+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
function setSeed(s){DEFSEED=s>>>0;if(G)G.rng=s>>>0}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function lg(t,c){G.logN=(G.logN||0)+1;G.log.unshift({t,r:G.round,c:c||'',i:G.logN});if(G.log.length>600)G.log.length=600}
function fx(t,x){if(UI.sim)return;UI.fxN=(UI.fxN||0)+1;UI.fx.push({t,x,n:UI.fxN});if(UI.fx.length>60)UI.fx.shift()}
const P=i=>G.pl[i];
const cap=r=>r+1;
const eff=v=>v<0?-1:v<5?v:v>=10&&v<15?v-10:-1;         // colour a wall cell counts as for the no-repeat rules
function lineColour(L){for(const t of L)if(t<5)return t;return -1}
function printAt(r,c){const t=G.ex.glass&&PRINT[G.ex.glass];const k=t&&t[r+','+c];return k==null?-1:k}
const floorAt=i=>(G&&G.ex.glass?FLOOR3:FLOOR)[i];
function srcName(src){return src<0?'the middle':'kiln '+(src+1)}
// ---------- stop rules, tools, orders: optional, always the same for everyone at the table; a normal game has none of them ----------
// G.rule: row set col (end bonuses) floorx sunpay lone rounds endrows endcol start clean burn pat+patpay tool
const rl=(k,d)=>G&&G.rule&&G.rule[k]!=null?G.rule[k]:d;
// what a tool changes for its owner (tuned with sim/tools.sim.js: win rate with and without within 5 points)
const TOOLS={tongs:{act:1,sun:1},glove:{act:1,col:-1},sponge:{act:1,row:-2},plumb:{col:2,colour:-4},wheel:{colour:6,col:-2},apron:{uses:3,col:-1,row:-2}};
function bonusOf(p){const t=TOOLS[p&&p.tool]||{},B=G&&G.ex.glass==='bonus'?BONUS3:BONUS;return {row:Math.max(0,rl('row',B.row)+(t.row||0)),col:Math.max(0,rl('col',B.col)+(t.col||0)),colour:Math.max(0,rl('set',B.colour)+(t.colour||0))}}
const PAT={corners:[[0,0],[0,4],[4,0],[4,4]],heart:[[2,2]],sun:[[2,2],[1,2],[3,2],[2,1],[2,3]],square:[1,2,3].flatMap(r=>[1,2,3].map(c=>[r,c])),stairs:[0,1,2,3,4].map(r=>[r,4-r]),
  left:[0,1,2,3,4].map(r=>[r,0]),mid:[0,1,2,3,4].map(r=>[r,2]),right:[0,1,2,3,4].map(r=>[r,4]),row5:[0,1,2,3,4].map(c=>[4,c])};
const OCOL={blue:0,yellow:1,red:2,black:3,snow:4};
const wallN=(p,f)=>p.wall.reduce((a,row)=>a+row.filter(f).length,0);
function fullCols(p){return [0,1,2,3,4].filter(c=>p.wall.every(row=>row[c]>=0)).length}
// how many an ORDER asks for (a pattern as the rule of a stop asks for all of it); tuned with sim/orders.sim.js so that each is a real plan, not luck
const NEED={corners:3,sun:4,square:6,stairs:4,left:4,mid:4,right:4,row5:2,colour:4,big:7,suns:3,many:16,trios:4,clean:9,nosun:2};
// how far an order is: [have, need]; clean and nosun are kept or broken, not collected
function orderState(p,id){if(PAT[id])return [Math.min(NEED[id],PAT[id].filter(([r,c])=>p.wall[r][c]>=0).length),NEED[id]];if(OCOL[id]!=null)return [Math.min(NEED.colour,wallN(p,v=>v===OCOL[id])),NEED.colour];const t=p.tr;
  switch(id){case 'col1':return [Math.min(1,fullCols(p)),1];case 'rows2':return [Math.min(2,fullRows(p)),2];case 'big':return [Math.min(NEED.big,t.big),NEED.big];case 'suns':return [Math.min(NEED.suns,t.suns),NEED.suns];case 'many':return [Math.min(NEED.many,wallN(p,v=>v>=0)),NEED.many];
    case 'trios':return [Math.min(NEED.trios,[0,1,2,3,4].filter(k=>wallN(p,v=>eff(v)===k)>=3).length),NEED.trios];case 'clean':return [t.broke<=NEED.clean?1:0,1];case 'nosun':return [t.suns<=NEED.nosun?1:0,1]}return [0,1]}
const orderDone=(p,id)=>{const [a,b]=orderState(p,id);return a>=b};
const patDone=(p,id)=>PAT[id].every(([r,c])=>p.wall[r][c]>=0);
function gain(p,pts,key,why,text){p.score+=pts;p.st[key]+=pts;lg(`${p.nm} ${text}: +${pts}.`,'good');fx(key==='order'?'order':'extra',{p:p.i,pts,why})}
const LASTR=9;   // a stop with a later ending is over after 9 rounds: on an unmarked wall a column can become impossible
const lateEnd=()=>rl('endcol',0)||rl('endrows',1)>1;
function gameEnds(S){const n=rl('rounds',0);if(n)return S.round>=n;if(lateEnd()&&S.round>=LASTR)return true;if(rl('endcol',0))return S.pl.some(p=>fullCols(p)>0);return S.pl.some(p=>fullRows(p)>=rl('endrows',1))}
// tools used once a game, before a take: the turn goes on afterwards (the glove is a take with gl:1, see performMove)
function toolMoves(seat){const p=P(seat);if(G.phase!=='offer'||G.over||p.tu)return [];
  if(p.tool==='sponge')return [0,1,2,3,4].filter(r=>p.lines[r].length).map(line=>({act:'tool',t:'sponge',line}));
  if(p.tool!=='tongs')return [];const o=[],mid=[...new Set(G.ctr)];G.fac.forEach((k,f)=>{for(const a of new Set(k))for(const b of mid)if(a!==b)o.push({act:'tool',t:'tongs',f,a,b})});return o}
function applyTool(S,seat,m){if(m.t==='sponge'){const p=S.pl[seat];S.lid.push(...p.lines[m.line]);p.lines[m.line]=[]}else{const k=S.fac[m.f];k[k.indexOf(m.a)]=m.b;S.ctr[S.ctr.indexOf(m.b)]=m.a}}
const gloveOk=(m,seat)=>{const p=P(seat);return p.tool==='glove'&&!p.tu&&m.src>=0&&G.fac[m.src].some(t=>t!==m.c&&!(t===PRISM&&m.j))};
function tn(c,n){return n+' '+TNAME[c]+(n===1?' tile':' tiles')}
// ---------- setup ----------
function newGame(o){o=o||{};const rule=o.rule||null;const seed=DEFSEED!=null?DEFSEED:Math.floor(Math.random()*2**31);const np=Math.max(2,Math.min(4,o.np||(o.seats?o.seats.length:2)));
  const ex=Object.assign({gray:false,prism:false},o.ex||{});if(ex.glass)ex.gray=true;
  G={v:1,rng:seed,seed,np,ex,rule,round:0,phase:'offer',log:[],logN:0,over:null,winner:null,winText:'',turn:0,cur:0,first:0,markerIn:'ctr',
    pl:[],fac:[],ctr:[],bag:[],lid:[],wt:null,total:0,counts:[0,0,0,0,0,0],stats:{takes:0,centre:0,floorTiles:0,lidOver:0,refills:0,short:0,prismTakes:0,wallChoices:0,blocked:0,rows:0,cols:0,colours:0,maxChain:0}};
  for(let i=0;i<np;i++)G.pl.push({i,nm:(o.names&&o.names[i])||PNAMES[i],human:o.seats?o.seats[i]==='human':(o.mode==='hot'||(o.mode!=='ai'&&i===0)),lv:(o.lv&&o.lv[i])||'normal',
    score:0,lines:[[],[],[],[],[]],wall:[0,1,2,3,4].map(()=>[-1,-1,-1,-1,-1]),floor:[],st:{place:0,floor:0,rows:0,cols:0,colours:0,extra:0,order:0},tr:{broke:0,suns:0,big:0,ended:0},tool:rule&&rule.tool||(o.tool&&o.tool[i])||null,tu:0,order:(o.order&&o.order[i])||null,style:(o.style&&o.style[i])||null,last:null});
  for(const k of ['slip','K','roll'])if(o[k])G.pl.forEach((p,i)=>{if(o[k][i]!=null)p[k]=o[k][i]});
  const bag=[];const rm=ex.prism?PRISMSET[np].remove:0;for(let c=0;c<NC;c++)for(let k=0;k<PER_COLOUR-rm;k++)bag.push(c);if(ex.prism)for(let k=0;k<PRISMSET[np].add;k++)bag.push(PRISM);
  G.total=bag.length;for(const t of bag)G.counts[t]++;G.bag=shuffle(bag);if(ex.kilns==='odd'){G.fk=Array(FACTORIES[np]).fill(null);const a=rnd(FACTORIES[np]);G.fk[a]='keep';let b=rnd(FACTORIES[np]-1);if(b>=a)b++;G.fk[b]='share';G.chips=[0,1,2,3,4];for(const p of G.pl)p.chip=null}if(ex.kilns==='mix'||ex.kilns==='big'){G.fk=Array(FACTORIES[np]).fill(null);G.fk[rnd(FACTORIES[np])]=ex.kilns}G.first=rnd(np);
  lg(`A new atelier opens for ${np} glaziers${ex.glass?' on glass boards':ex.gray?' on unmarked walls':''}${ex.prism?' with prism tiles':''}. ${P(G.first).nm} holds the Sun token.`,'big');
  for(let r=0;r<rl('start',0);r++)for(const p of G.pl){const k=G.bag.indexOf(0);if(k<0)break;G.bag.splice(k,1);p.wall[r][WALLCOL(0,r)]=0}
  newRound();if(typeof refresh==='function')refresh()}
function draw(){if(!G.bag.length){if(!G.lid.length)return -1;G.bag=shuffle(G.lid);G.lid=[];G.stats.refills++;lg('The clay sack is empty: every tile in the shard box goes back into the sack.','bad');fx('refill')}return G.bag.pop()}
function newRound(){G.round++;G.markerIn='ctr';G.ctr=[];G.fac=[];let short=false;
  if(G.ex.kilns==='gold'){const n=FACTORIES[G.np],kinds=shuffle(['extra','pull0','pull1','pull2','pull3','pull4','keep','share','spare']).slice(0,n),on=shuffle([...Array(n).keys()]).slice(0,G.np);G.fk=kinds.map((k,i)=>on.includes(i)?k:null)}
  for(let f=0;f<FACTORIES[G.np];f++){const a=[];for(let k=0;k<(G.fk&&G.fk[f]==='big'?6:PER_FACTORY);k++){const t=draw();if(t<0){short=true;break}a.push(t)}G.fac.push(a)}
  if(G.ex.kilns==='gold'){const n=G.fac.length;G.fk.forEach((k,i)=>{if(k==='extra'){const t=draw();if(t>=0)G.fac[i].push(t)}});
    G.fk.forEach((k,i)=>{if(!k||k.slice(0,4)!=='pull')return;const c=+k.slice(4);let got=0;for(const j of [(i+n-1)%n,(i+1)%n]){const a=G.fac[j],x=a.indexOf(c);if(x>=0){a.splice(x,1);G.fac[i].push(c);got++}}if(got)lg(`Kiln ${i+1} pulls ${tn(c,got)} from its neighbours.`)})}
  if(short){G.stats.short++;lg('The sack and the shard box have run dry: some kilns stay short this round.','bad')}
  G.cur=G.first;G.phase='offer';G.wt=null;G.lastSumTurn=G.turn;
  if(G.fac.every(a=>!a.length)){lg('No tiles are left anywhere to hand out: the atelier closes.','big');return finish()}
  lg(`— Round ${G.round}: the kilns are loaded. ${P(G.first).nm} starts. —`,'round');fx('round')}
// ---------- the offer: take one glaze from one kiln or the courtyard ----------
// the take sets at a place: {src,c,j}: c a glaze (j=1 also takes the prisms there), or c=PRISM for the prisms alone
function kindOf(S,src){return src>=0&&S.fk?S.fk[src]:null}
function shareMoves(S){const src=S.go.src,n=S.fac.length,c=Math.min(...S.fac[src]);const near=d=>{let i=src;do{i=(i+d+n)%n}while(i!==src&&kindOf(S,i)==='gone');return i};return [{act:'share',c,to:near(-1)},{act:'share',c,to:near(1)}]}
function applyShare(S,m){const src=S.go.src,mv=S.fac[src].filter(t=>t===m.c);S.fac[src]=S.fac[src].filter(t=>t!==m.c);S.fac[m.to].push(...mv);if(!S.fac[src].length)delete S.go}
function takeSets(S){if(S.go&&S.go.t==='share')return [];const o=[];let srcs=S.fac.map((a,i)=>[i,a]).concat([[-1,S.ctr]]);if(S.go)srcs=[[S.go.src,S.fac[S.go.src]]];
  for(const [src,a] of srcs){if(!a.length)continue;if(kindOf(S,src)==='big'&&S.fac.some((b,j)=>j!==src&&b.length))continue;const mx=kindOf(S,src)==='mix';const has=[0,0,0,0,0,0];for(const t of a)has[t]++;
    for(let c=0;c<NC;c++)if(has[c]){o.push({src,c,j:0});if(has[PRISM]&&!mx)o.push({src,c,j:1})}if(has[PRISM])o.push({src,c:PRISM,j:1})}return o}
// a mix kiln opens: one tile of each kind (prisms count as a kind) stays on it, the others go to the middle
function openMix(S,seat,src){const seen=[],keep=[],out=[];for(const t of S.fac[src]){if(seen.includes(t))out.push(t);else{seen.push(t);keep.push(t)}}S.fac[src]=keep;S.ctr=S.ctr.concat(out);S.go={p:seat,src,t:'mix'}}
function rowHas(p,r,col){return p.wall[r].some(v=>eff(v)===col)}
// can these tiles (glaze c or prisms only) go on rack r of player p?
function lineOk(S,p,r,c){const L=p.lines[r];if(L.length>=cap(r))return false;const lc=lineColour(L);const X=c<NC?c:-1;
  if(X>=0&&lc>=0&&lc!==X)return false;const Y=X>=0?X:lc;if(Y>=0&&rowHas(p,r,Y))return false;if(Y<0&&!p.wall[r].some(v=>v<0))return false;return true}
function legalTakes(S,seat){const p=S.pl[seat];const o=[];for(const s of takeSets(S)){for(let r=0;r<5;r++)if(lineOk(S,p,r,s.c))o.push({act:'take',src:s.src,c:s.c,j:s.j,line:r});o.push({act:'take',src:s.src,c:s.c,j:s.j,line:5})}return o}
function placeFloor(S,p,t,info){if(p.sp===-1){p.sp=t;if(info)info.sp=1;return}if(p.floor.length<7){p.floor.push(t);if(info)info.fl++}else{S.lid.push(t);if(info)info.lid++}}
// apply a take to state S (also used by the computer on copies); returns what happened
function applyTake(S,seat,m){if(kindOf(S,m.src)==='mix'&&!S.go)openMix(S,seat,m.src);const p=S.pl[seat];const a=m.src<0?S.ctr:S.fac[m.src];const got=[],rest=[];
  for(const t of a){if(t===m.c||(t===PRISM&&(m.j||m.c===PRISM)))got.push(t);else rest.push(t)}
  const info={n:got.length,nj:got.filter(t=>t===PRISM).length,line:0,fl:0,lid:0,sun:false};
  if(m.src<0){S.ctr=rest;if(S.markerIn==='ctr'){S.markerIn=seat;info.sun=true;if(p.sp===-1){p.sp=SUN;info.sp=1}   // the marker counts as a floor tile: a waiting spare kiln takes it, no penalty
    else{if(p.floor.length>=7){S.lid.push(p.floor.pop());info.lid++}p.floor.push(SUN)}}}
  else if(kindOf(S,m.src)==='mix'){S.fac[m.src]=rest;if(!rest.length)delete S.go}
  else if(m.gl||kindOf(S,m.src)==='keep'||kindOf(S,m.src)==='share'){S.fac[m.src]=rest;if(kindOf(S,m.src)==='share'&&rest.length)S.go={p:seat,src:m.src,t:'share'}}else{const spare=kindOf(S,m.src)==='spare';S.fac[m.src]=[];S.ctr=S.ctr.concat(rest);
    if(spare){S.fk=S.fk.slice();S.fk[m.src]='gone';info.spk=1;if(p.sp==null)p.sp=-1}}
  got.sort((x,y)=>x-y);// colours before prisms: if not everything fits, prisms overflow first
  for(const t of got){if(m.line<5&&p.lines[m.line].length<cap(m.line)){p.lines[m.line].push(t);info.line++}else placeFloor(S,p,t,info)}
  return info}
function offerEmpty(){return !G.ctr.length&&G.fac.every(a=>!a.length)}
function doTake(m,seat){if(kindOf(G,m.src)==='mix'&&!G.go){openMix(G,seat,m.src);fx('mixopen',{p:seat,src:m.src})}const p=P(seat);const info=applyTake(G,seat,m);p.tr.broke+=info.fl+info.lid;if(info.sun)p.tr.suns++;G.turn++;G.stats.takes++;if(m.src<0)G.stats.centre++;G.stats.floorTiles+=info.fl;G.stats.lidOver+=info.lid;if(info.nj)G.stats.prismTakes++;
  const what=m.c===PRISM?tn(PRISM,info.n):info.nj&&m.c<NC?`${tn(m.c,info.n-info.nj)} and ${tn(PRISM,info.nj)}`:tn(m.c,info.n);
  lg(`${p.nm} takes ${what} from ${srcName(m.src)}${m.line<5?` onto rack ${m.line+1}`:' straight to floor'}${m.line<5&&(info.fl||info.lid)?` (${info.fl+info.lid} overflow to floor)`:''}${info.sun?p.sp===SUN?'; takes the Sun token (it lies on the spare kiln, no penalty)':'; takes the Sun token (it takes a floor space)':''}${info.lid?`; ${info.lid} into the shard box`:''}${m.gl?'; the glove keeps the rest in the kiln':''}${info.spk?'; keeps the spare kiln':''}${info.sp&&!(info.sun&&p.sp===SUN)?'; one tile lies on the spare kiln':''}.`,info.fl||info.lid||m.line===5?'bad':'');
  p.last={src:m.src,c:m.c,line:m.line};fx('take',{p:seat,src:m.src,c:m.c,line:m.line,n:info.n,nj:info.nj,br:info.fl+info.lid,sun:info.sun,...(m.gl?{gl:1}:{}),...(info.sp?{sp:1}:{}),...(info.spk?{spk:1}:{})});if(info.fl||info.lid)fx('floor',seat);if(info.sun)fx('sun',seat);
  if(G.go)return;if(offerEmpty()){beginWall();return}G.cur=(G.cur+1)%G.np}
// ---------- wall-tiling ----------
function wallCells(p,r){const L=p.lines[r];const lc=lineColour(L);const o=[];
  if(!G.ex.gray){if(lc>=0){const c=WALLCOL(lc,r);if(p.wall[r][c]<0)o.push(c)}else for(let c=0;c<5;c++)if(p.wall[r][c]<0)o.push(c);return o}
  for(let c=0;c<5;c++){if(p.wall[r][c]>=0)continue;const pc=printAt(r,c);if(lc>=0&&(rowHas(p,r,lc)||p.wall.some(row=>eff(row[c])===lc)))continue;
    if(pc>=0&&(lc>=0?pc!==lc:rowHas(p,r,pc)||p.wall.some(row=>eff(row[c])===pc)))continue;o.push(c)}return o}
// expansion x2: a full rack of colour k may take the doubling chip k once per player (a prism-only rack: the colour its space prints, painted wall only)
function chipOk(p,r,c){if(!G.chips||p.chip!=null)return false;let k=lineColour(p.lines[r]);if(k<0){if(G.ex.gray)return false;k=WALLC(r,c)}return G.chips.includes(k)}
// the row and column lines a set tile joins, for explaining its points
function runsAt(w,r,c){let h=1,v=1;for(let x=c-1;x>=0&&w[r][x]>=0;x--)h++;for(let x=c+1;x<5&&w[r][x]>=0;x++)h++;for(let y=r-1;y>=0&&w[y][c]>=0;y--)v++;for(let y=r+1;y<5&&w[y][c]>=0;y++)v++;return [h,v]}
function adjPts(wall,r,c){let h=1,v=1;for(let x=c-1;x>=0&&wall[r][x]>=0;x--)h++;for(let x=c+1;x<5&&wall[r][x]>=0;x++)h++;for(let y=r-1;y>=0&&wall[y][c]>=0;y--)v++;for(let y=r+1;y<5&&wall[y][c]>=0;y++)v++;
  const d=G.ex.glass==='x2'&&printAt(r,c)>=0?2:1;if(h===1&&v===1)return rl('lone',1)*d;return ((h>1?h:0)+(v>1?v:0))*d}
function beginWall(){G.phase='wall';const order=[];for(let k=0;k<G.np;k++)order.push((G.first+k)%G.np);G.wt={order,k:0,r:0,q:null};G.rsum=G.pl.map(()=>({place:0,floor:0,n:0}));lg('— The offer is empty: tiles move to the walls. —','round');fx('wallphase');runWall()}
function runWall(){const W=G.wt;while(W.k<W.order.length){const p=P(W.order[W.k]);
    while(W.r<5){const r=W.r;if(p.lines[r].length===cap(r)){const cells=wallCells(p,r);
        if(!cells.length){lineToFloor(p,r);W.r++;continue}
         if(cells.length===1&&!chipOk(p,r,cells[0])){placeWall(p,r,cells[0]);W.r++;continue}
        W.q={p:p.i,r,cells};G.stats.wallChoices++;return}W.r++}
    W.k++;W.r=0}
  W.q=null;if(rl('burn',0)){let n=0;for(const p of G.pl)for(let r=0;r<5;r++){n+=p.lines[r].length;G.lid.push(...p.lines[r]);p.lines[r]=[]}if(n){lg('The kiln burns every rack that is not full.','bad');fx('burn')}}
  scoreFloors();endRound()}
function lineToFloor(p,r){const L=p.lines[r];p.lines[r]=[];const info={fl:0,lid:0};for(const t of L)placeFloor(G,p,t,info);G.stats.blocked++;
  lg(`${p.nm}'s rack ${r+1} has no legal space on the unmarked wall: all ${L.length} tiles drop to floor.`,'bad');fx('floor',p.i)}
function placeWall(p,r,c,x2){const L=p.lines[r];const lc=lineColour(L);const k=L.indexOf(PRISM);const ck=lc>=0?lc:WALLC(r,c);let v;
  if(k>=0){L.splice(k,1);v=lc>=0?10+lc:G.ex.gray?(printAt(r,c)>=0?10+printAt(r,c):15):10+WALLC(r,c)}else{L.pop();v=lc}
  p.wall[r][c]=v;G.lid.push(...L);p.lines[r]=[];let pts=adjPts(p.wall,r,c);if(x2){pts*=2;G.chips.splice(G.chips.indexOf(ck),1);p.chip=ck}p.score+=pts;p.st.place+=pts;if(G.rsum){G.rsum[p.i].place+=pts;G.rsum[p.i].n++}if(pts>p.tr.big)p.tr.big=pts;if(pts>G.stats.maxChain)G.stats.maxChain=pts;
  lg(`${p.nm} sets a ${k>=0?'Prism':TNAME[lc]} tile in wall row ${r+1}${G.ex.gray||lc<0?', column '+(c+1):''}: +${pts}.${x2?` (doubled with the ${TNAME[ck]} chip)`:''}`,'good');fx('wall',{p:p.i,r,c,pts,run:runsAt(p.wall,r,c),...(x2?{x2:1}:{})})}
// n tiles on the floor of player p (without p: the plain rule). sun: the Sun token is one of them
function floorPenalty(n,p,sun){let s=0,own=0;if(p){if(sun===undefined)sun=p.floor.includes(SUN);own=n-(sun?1:0);if(p.tool==='apron'&&own>0&&p.tu<TOOLS.apron.uses)n--}for(let i=0;i<Math.min(7,n);i++)s+=floorAt(i);
  if(rl('floorx',1)!==1)s*=rl('floorx',1);if(sun&&p&&p.tool==='tongs')s-=TOOLS.tongs.sun;return s}
function scoreFloors(){for(const p of G.pl){if(p.sp!=null){if(p.sp===SUN)G.first=p.i;else if(p.sp>=0)G.lid.push(p.sp);delete p.sp}if(!p.floor.length){if(rl('clean',0))gain(p,rl('clean',0),'extra','clean','has a clean floor');continue}const pen=floorPenalty(p.floor.length,p);const loss=Math.min(p.score,-pen);p.score-=loss;p.st.floor-=loss;if(G.rsum){const R=G.rsum[p.i];R.floor-=loss;R.pen=pen;R.nb=p.floor.length;R.sun=p.floor.includes(SUN)}
    if(p.floor.includes(SUN)){G.first=p.i;if(rl('sunpay',0))gain(p,rl('sunpay',0),'extra','sun','holds the Sun token')}const tiles=p.floor.filter(t=>t!==SUN);if(p.tool==='apron'&&tiles.length&&p.tu<TOOLS.apron.uses)p.tu++;G.lid.push(...tiles);
    lg(`${p.nm} loses ${-pen} for floor${loss<-pen?` (only ${loss}: a score never drops below 0)`:''}.`,'bad');p.floor=[]}
  if(G.markerIn!=='ctr')G.markerIn='ctr'}
function fullRows(p){return p.wall.filter(row=>row.every(v=>v>=0)).length}
function endRound(){G.idle=G.rsum&&G.rsum.every(r=>!r.n)?(G.idle||0)+1:0;   // an unmarked wall can shut every row for everyone: then nobody sets a tile any more and the game would never end
  if(G.idle>=2&&!gameEnds(G)){lg('Nobody set a tile for two rounds: the game is over.','big');return finish()}
  if(gameEnds(G)){lg(rl('rounds',0)||(lateEnd()&&G.round>=LASTR)?'The last bell rings: the game is over.':rl('endcol',0)?'A wall column is complete: the game is over.':'A wall row is complete: the atelier closes after this round.','big');return finish()}newRound()}
// ---------- end of game ----------
function endBonus(p){let rows=0,cols=0,colours=0;for(let r=0;r<5;r++)if(p.wall[r].every(v=>v>=0))rows++;for(let c=0;c<5;c++)if(p.wall.every(row=>row[c]>=0))cols++;
  for(let k=0;k<NC;k++)if(p.wall.reduce((a,row)=>a+row.filter(v=>v===k).length,0)===5)colours++;return {rows,cols,colours}}
function finish(){if(G.over)return;for(const p of G.pl){const b=endBonus(p),B=bonusOf(p);p.tr.ended=(rl('endcol',0)?b.cols:b.rows)>0?1:0;p.st.rows=b.rows*B.row;p.st.cols=b.cols*B.col;p.st.colours=b.colours*B.colour;p.score+=p.st.rows+p.st.cols+p.st.colours;p.fr=b.rows;
    G.stats.rows+=b.rows;G.stats.cols+=b.cols;G.stats.colours+=b.colours;
    if(b.rows+b.cols+b.colours)lg(`${p.nm} earns end bonuses: ${b.rows} row${b.rows===1?'':'s'} (+${p.st.rows}), ${b.cols} column${b.cols===1?'':'s'} (+${p.st.cols}), ${b.colours} full colour${b.colours===1?'':'s'} (+${p.st.colours}).`,'good');
    if(G.rule&&G.rule.pat&&patDone(p,G.rule.pat))gain(p,G.rule.patpay,'extra','pat','has the pattern of this stop');if(p.order&&orderDone(p,p.order.id))gain(p,p.order.pay,'order','order','kept the order')}
  const sc=G.pl.slice().sort((a,b)=>b.score-a.score||b.fr-a.fr);const top=sc[0];const winners=sc.filter(p=>p.score===top.score&&p.fr===top.fr);
  G.over={scores:sc.map(p=>({p:p.i,s:Object.assign({total:p.score,fr:p.fr},p.st)})),win:winners.map(w=>w.i),tie:sc.filter(p=>p.score===top.score).length>1};G.winner=winners.map(w=>w.nm).join(' & ');
  G.winText=`${G.winner} ${winners.length>1?'share the win':'wins'} with ${top.score} points${G.over.tie&&winners.length===1?' (more finished rows breaks the tie)':''}.`;G.phase='over';G.wt=null;lg(' '+G.winText,'big');fx('win')}
// ---------- the API ----------
function sideToAct(){if(!G||G.over)return -1;if(G.phase==='offer')return G.cur;if(G.phase==='wall'&&G.wt&&G.wt.q)return G.wt.q.p;return -1}
function validMoves(s){if(!G||G.over)return[];if(s===undefined)s=sideToAct();if(s<0||s!==sideToAct())return[];
  if(G.phase==='offer')return G.go&&G.go.t==='share'?shareMoves(G):legalTakes(G,s);if(G.phase==='wall'){const q=G.wt.q;return q.cells.map(c=>({act:'wall',r:q.r,c})).concat(q.cells.filter(c=>chipOk(P(q.p),q.r,c)).map(c=>({act:'wall',r:q.r,c,x2:1})))}return[]}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function performMove(m,s){if(s===undefined)s=sideToAct();
  if(m&&m.act==='tool'&&s>=0&&s===sideToAct()&&toolMoves(s).some(x=>same(x,m))){const p=P(s);applyTool(G,s,m);p.tu=1;lg(m.t==='sponge'?`${p.nm} wipes rack ${m.line+1} clean.`:`${p.nm} swaps a ${TNAME[m.a]} tile from kiln ${m.f+1} with a ${TNAME[m.b]} tile from the middle.`,'big');fx('tool',Object.assign({p:s},m));if(typeof refresh==='function'&&!UI.sim)refresh();return {success:true}}
  if(m&&m.gl){const b={act:'take',src:m.src,c:m.c,j:m.j,line:m.line};if(!validMoves(s).some(x=>same(x,b))||!gloveOk(m,s))return {success:false,error:'illegal move '+JSON.stringify(m)};P(s).tu=1;doTake(Object.assign(b,{gl:1}),s);if(typeof refresh==='function'&&!UI.sim)refresh();return {success:true}}
  if(!m||!validMoves(s).some(x=>same(x,m)))return {success:false,error:'illegal move '+JSON.stringify(m)};
  if(m.act==='take')doTake(m,s);else if(m.act==='share'){const src=G.go.src,n=G.fac[src].filter(t=>t===m.c).length;applyShare(G,m);lg(`${P(s).nm} sends ${tn(m.c,n)} to kiln ${m.to+1}.`);fx('share',{p:s,src,c:m.c,to:m.to,n});if(!G.go){if(offerEmpty())beginWall();else G.cur=(G.cur+1)%G.np}}else if(m.act==='wall'){const p=P(s);placeWall(p,m.r,m.c,m.x2);G.wt.q=null;G.wt.r++;runWall()}
  if(typeof refresh==='function'&&!UI.sim)refresh();return {success:true}}
function scoreOf(p){return {total:p.score}}
// ---------- invariants and test hooks ----------
function checkInvariants(){const v=[];if(!G)return v;const cnt=[0,0,0,0,0,0];let sun=0;const add=t=>{if(t===SUN){sun++;return}if(t>=0&&t<6)cnt[t]++;else v.push('bad tile '+t)};
  G.bag.forEach(add);G.lid.forEach(add);G.fac.forEach(a=>a.forEach(add));G.ctr.forEach(add);
  for(const p of G.pl){p.lines.forEach((L,r)=>{L.forEach(add);if(L.length>cap(r))v.push(p.nm+' rack '+(r+1)+' overfull');const cs=new Set(L.filter(t=>t<5));if(cs.size>1)v.push(p.nm+' rack '+(r+1)+' mixes colours');
      const lc=lineColour(L);if(lc>=0&&rowHas(p,r,lc)&&!(G.phase==='wall'))v.push(p.nm+' rack '+(r+1)+' holds a colour its row already has');});
    p.floor.forEach(add);if(p.sp>=0)add(p.sp);if(p.floor.length>7)v.push(p.nm+' floor over 7');if(p.score<0)v.push(p.nm+' score negative');
    for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=p.wall[r][c];if(x<0)continue;if(x<5)cnt[x]++;else if(x>=10&&x<=15)cnt[PRISM]++;else v.push('bad wall value '+x);
      if(printAt(r,c)>=0&&eff(x)!==printAt(r,c))v.push(p.nm+' printed space holds another colour');if(!G.ex.gray&&x<5&&WALLC(r,c)!==x)v.push(p.nm+' colour on the wrong wall space');if(!G.ex.gray&&x>=10&&x<15&&x-10!==WALLC(r,c))v.push(p.nm+' prism colour mismatch')}
    for(let k=0;k<5;k++){const e=[0,0,0,0,0].map((_,i)=>eff(p.wall[k][i])).filter(x=>x>=0);if(new Set(e).size!==e.length)v.push(p.nm+' repeats a colour in row '+(k+1));
      const f=[0,0,0,0,0].map((_,i)=>eff(p.wall[i][k])).filter(x=>x>=0);if(new Set(f).size!==f.length)v.push(p.nm+' repeats a colour in column '+(k+1))}}
  for(let t=0;t<6;t++)if(cnt[t]!==G.counts[t])v.push(`${TNAME[t]} tiles ${cnt[t]} != ${G.counts[t]}`);
  const sunWant=G.markerIn==='ctr'?0:1;if(sun!==sunWant)v.push('sun token count '+sun+' (marker '+G.markerIn+')');
  if(G.markerIn!=='ctr'&&!P(G.markerIn).floor.includes(SUN)&&P(G.markerIn).sp!==SUN)v.push('sun token not with its holder');
  if(G.chips){const ch=[...G.chips,...G.pl.map(p=>p.chip)].filter(x=>x!=null).sort((a,b)=>a-b);if(ch.join()!=='0,1,2,3,4')v.push('doubling chips '+ch.join())}
  if(!G.over&&sideToAct()<0)v.push('stuck in '+G.phase);if(!G.over&&!validMoves().length)v.push('no legal move in '+G.phase);
  if(G.phase==='offer'&&offerEmpty())v.push('offer empty but still in offer');return v}
function render_game_to_text(){if(!G)return '{}';return JSON.stringify({round:G.round,phase:G.phase,cur:sideToAct(),fac:G.fac,ctr:G.ctr,sun:G.markerIn,bag:G.bag.length,lid:G.lid.length,
  pl:G.pl.map(p=>({nm:p.nm,score:p.score,lines:p.lines,wall:p.wall,floor:p.floor})),q:G.wt&&G.wt.q,log:G.log.slice(0,5).map(l=>l.t),over:G.winText||null})}
