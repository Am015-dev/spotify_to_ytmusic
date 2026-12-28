// Rampart & Vine engine, the added boxes, part two (loaded after engine-exp.js)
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
// ---------- lookout towers (switch lo) ----------
// a lookout tile (TT look 1 to 5) pays its seats when a road or town of that tile is finished and a follower of the seat stands on that tile's own segment of it (lookDo, before the feature pays)
// lookPts(k): the points of the lookout on tile k, counted over the 3x3 squares round it (its own square included), before anyone goes home
function lookPts(k){const T=G.tiles[k];if(!T||!TT[T.t].look)return 0;const L=TT[T.t].look,ks=ciNine(k).filter(q=>G.tiles[q]);
  if(L===1)return 2*G.figs.filter(f=>isFol(f.k)&&ks.includes(G.sk[f.s])).length;
  if(L===2)return 2*ks.reduce((a,q)=>a+TT[G.tiles[q].t].C.reduce((b,c)=>b+(c.p||0),0),0);
  if(L===3)return 3*ks.filter(q=>hasM(G.tiles[q].t)).length;
  if(L===4)return ks.filter(q=>TSEG[G.tiles[q].t].some(s=>s.ty==='R')).length;
  return ks.filter(q=>TSEG[G.tiles[q].t].some(s=>s.ty==='C')).length}
// scoreAfter snapshots the points of every lookout on the board first (G.cur.lookS), so that two features finished in one turn both count the followers before either goes home
function lookDo(F,r){if(!G.ex.lo||(F.ty!=='C'&&F.ty!=='R'))return;
  for(const k of F.tiles){if(!TT[G.tiles[k].t].look)continue;
    const seats=[...new Set(G.figs.filter(f=>isFol(f.k)&&find(f.s)===r&&G.sk[f.s]===k).map(f=>f.p))];if(!seats.length)continue;
    const pts=G.cur.lookS&&k in G.cur.lookS?G.cur.lookS[k]:lookPts(k);
    for(const p of seats){lg(`${P(p).nm}’s follower on the lookout tower scores ${pts} point${pts===1?'':'s'}.`,'good');if(!pts)continue;pay(p,pts,'extra','look');fx('score',{r,pts,win:[p],by:G.cur.p,fs:[],extra:'look',k})}}}
function completeNow(r){const F=G.fd[r];lookDo(F,r);F.done=1;const fs=figsIn(r),win=mktWin(r,majority(fs));let pts=featPoints(F,true);const c=G.cur;
  if(G.ex.si&&F.ty==='R'&&win.length){const w=waySigns(F);if(w.n)lg(`Way signs on the road: ${w.n} correct, ${w.k} kind${w.k>1?'s':''}: +${w.n*w.k}.`,'good')}
  // the mage and the witch on a finished road or town: they pay after the taverns and basilicas, then leave the map (see magPts)
  if(G.mag&&(F.ty==='C'||F.ty==='R')&&magOn(r).length){const on=magOn(r);if(win.length)pts=magPts(pts,F,on);lg(`The ${on.map(w=>MAGN[w]).join(' and ')} leaves the ${FEAT[F.ty]}.`);magLeave(r)}
  // little buildings: the buildings on the feature's tiles add to a feature that pays (see houseKeys)
  if(G.ex.lb&&pts>0&&win.length)pts+=houseSum(houseKeys(F));
  if(G.ex.vil===3&&F.ty==='R'&&win.length){const v=vilRoad(F);if(v){pts+=2*v;lg(`${v} open village${v>1?'s':''} beside the road: +${2*v}.`,'good')}}
  const cat=F.ty==='C'?'town':F.ty==='R'?'road':'priory';G.stats.scored[cat+(F.cat?'+basilica':F.inn?'+tavern':'')]=(G.stats.scored[cat+(F.cat?'+basilica':F.inn?'+tavern':'')]||0)+1;
  const what=F.ty==='C'?`town of ${units(F).length} tile${units(F).length>1?'s':''}${F.pen?` and ${F.pen} banner${F.pen>1?'s':''}`:''}${F.cat?' with a basilica':''}`:F.ty==='R'?`road of ${units(F).length} tile${units(F).length>1?'s':''}${F.inn?' with a tavern':''}`:G.gh&&ghPlace(F)?{yard:'graveyard',crag:'old castle'}[ghPlace(F)]:FEAT[F.ty];
  for(const w of win)pay(w,ghCut(w,pts,fs),cat,'complete');
  if(G.gh&&ghPlace(F)==='yard')for(const w of win)ghGuard(w);
  if(G.toll&&F.ty==='R')tollPay(F,r,c);
  if(G.arc&&F.ty==='C')arcTown(F,fs);
  if(G.tea&&win.length)teaPay(pts,r,c);   // before any new teacher (teaAfter, at the end of the turn)
  // the gold switch: a town, road or priory with a winner shares the bars on its tiles (its 3x3 for a priory); see goldShare
  if(G.ex.go&&win.length&&(F.ty==='C'||F.ty==='R'||F.ty==='M'||F.ty==='G'))(c.gl=c.gl||[]).push({ks:F.ty==='C'||F.ty==='R'?F.tiles.slice():ciNine(key(F.x,F.y)),win:win.slice()});
  mktPaid(F,r,pts,win,fs);
  if(win.length&&fs.some(f=>f.gh))for(const w of win){const q=ghCut(w,pts,fs);lg(`The ${what} is finished. ${P(w).nm} scores ${q}${ghOn(fs.filter(f=>f.p===w))?' after the ghosts':''}.`,'good');if(q)fx('score',{r,pts:q,win:[w],by:c.p,fs:[]})}   // ghosts: each winner's own points
  else if(win.length&&!pts)lg(`The ${what} is surrounded.`,'good');
  else if(win.length){lg(`The ${what} is finished. ${win.map(w=>P(w).nm).join(' and ')} score${win.length>1?'':'s'} ${pts}.`,'good');fx('score',{r,pts,win,by:c.p,fs:fs.map(f=>[f.p,f.k])})}
  else if(F.ty==='C'||F.ty==='R')lg(`The ${what} is finished. Nobody has a follower there.`);
  if(G.mk&&F.ty==='R')norseRoad(F,r,win);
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
// ---------- orchards (switch ex.tr): a tree tile gets four fruit tokens; a follower near it harvests a token or sells fruit (see fruitDue) ----------
// the tokens of a laid tree tile are made once (from preFig): G.fru[k]={f: its fruit 1..6, v: the values, top first}
function trInit(k){const t=TT[G.tiles[k].t];if(!t.tree||G.fru[k])return;G.fru[k]={f:t.tree,v:shuffle(STOCK.fruit.slice())}}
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
  for(const k of G.order){const T=G.tiles[k];for(const [a,b] of TT[T.t].jn||[])if(TSEG[T.t][a].ty==='R')merge(T.s0+a,T.s0+b)}   // two half tiles in one square
  // the segments of one road stay in its set; the open edges below are rebuilt from scratch
  for(const k in G.fer){const T=G.tiles[k],[a,b]=G.fer[k];merge(T.s0+a,T.s0+b)}
  for(const [a,b] of G.tunJ||[])merge(tunSeg(a),tunSeg(b));
  for(const k of G.order){const T=G.tiles[k],[x,y]=unkey(k);segsOf(T.t).forEach((s,i)=>{if(s.ty!=='R')return;const g=T.s0+i;
    for(const e of segWorld(T.t,T.r,i)){const N=G.tiles[key(x+DX[e],y+DY[e])];if((!N||edgeT(N.t,N.r,OPP(e))==='X')&&!offMap(T.t,T.r,x,y,e))G.fd[find(g)].oe.push(k+','+e)}
    if(s.dg)G.fd[find(g)].oe.push(k+',4');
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
  for(const k of G.order){if(G.wyr&&G.wyr.at===k)continue;const T=G.tiles[k];segsOf(T.t).forEach((s,i)=>{if(s.ty!=='M')return;const g=T.s0+i,r=find(g);if(seen.has(r)||G.fd[r].done||figsIn(r).some(f=>f.k==='abb'))return;seen.add(r);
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
function doGlie(m){const c=G.cur,p=P(c.p),to=G.fd[find(m.to)].ty,f=G.figs.find(q=>q.p===c.p&&q.s===m.s&&q.k===m.k&&LIEK.includes(q.k)&&!(to==='F'&&q.pr));   // of two on one spot never the protected one
  const id0=''+f.s+f.k+f.p,spr=G.spr&&G.spr.id===id0;f.s=m.to;delete f.ab;   // one who stood as the abbot of an abbey is a plain follower again
  if(spr){G.spr.id=''+f.s+f.k+f.p;G.spr.k=G.sk[f.s]}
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
// a garden takes only an abbot
const capoutOK=(e,f)=>f.p===e.p&&(G.fd[find(e.r)].ty!=='G'||f.k==='abb');
function capoutNext(){const c=G.cur;while(c.coq.length&&!G.cap.q[c.coq[0].q].some(f=>capoutOK(c.coq[0],f)))c.coq.shift();
  if(c.coq.length)return;c.coq=null;G.step=null;scoreDone()}
function capoutMoves(){const e=G.cur.coq[0];const ks=[...new Set(G.cap.q[e.q].filter(f=>capoutOK(e,f)).map(f=>f.k))];return ks.map(k=>({act:'capout',k})).concat([{act:'capstay'}])}
function doCapout(m){const c=G.cur,e=c.coq[0],i=G.cap.q[e.q].findIndex(f=>f.p===e.p&&f.k===m.k);G.cap.q[e.q].splice(i,1);
  const r=find(e.r),free=G.wyr&&G.sk[e.r]===G.wyr.at?G.par.findIndex((_,j)=>find(j)===r&&G.sk[j]!==G.wyr.at):-1;   // not on the wyrm's own tile
  G.figs.push({p:e.p,k:m.k,s:free<0?e.r:free});
  lg(`${P(e.p).nm}’s ${FIGN[m.k]} leaves the ${e.q} of the capital for the feature.`,'good');fx('capout',{p:e.p,q:e.q,k:m.k,r:e.r});capoutNext()}
// step capend (the end of the game, when the market holds figures and the overseer is not in it): one figure at a time, round the table
function capEndStart(){if(!G.cap||G.cap.ov==='market'||!G.cap.q.market.length)return false;
  const L=G.cap.last==null?0:G.cap.last;G.cap.eq=[];for(let i=1;i<=G.np;i++)G.cap.eq.push((L+i)%G.np);
  G.step='capend';lg('The last tile is down: the figures in the capital’s market go onto the fields beside a finished town.','big');capEndNext();return true}
// the fields that touch a finished town, by their lowest segment number
function capFields(){const low=new Map();for(let i=0;i<G.par.length;i++){const r=find(i);if(!low.has(r))low.set(r,i)}
  return [...low].filter(([r])=>G.fd[r]&&G.fd[r].ty==='F'&&fieldCities(G.fd[r]).size>0&&!figsIn(r).some(f=>f.k==='brn')).map(([r,s])=>s)}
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
  for(const L of WHEEL_FIELDS){const [a,...rest]=L.map(([id,h])=>{const N=G.tiles[key(+id[3],+id[4])];return N.s0+(h==null?TSEG[N.t].findIndex(s=>s.ty==='F'):HALFSEG[N.t][h])});for(const b of rest)merge(a,b)}}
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
  fx('wheel',{at,pts,p});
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

// ---------- the fair and the sling (switch sl) ----------
// A fair tile laid ends the turn with a round: every seat, in turn order from the one who laid it, throws once.
// Kind 'aim': each throw is a point; the nearest to the fair's middle gets 5 points (ties 5 each).
// Kind 'knock': each throw is a point on the map; the figures there go home, and then the figures next to those.
function figXY(f){const k=G.sk[f.s],l=G.sl[f.s],T=G.tiles[k],[x,y]=unkey(k);const sp=rotP(buildGeo(T.t).spots[l],T.r);return [x+sp[0]/100,y+sp[1]/100]}
function fairMid(){const [x,y]=unkey(G.fair.k);return [x+.5,y+.5]}
function fairStart(k,p){G.fair={k,by:p,kind:null,q:G.pl.map((_,i)=>(p+i)%G.pl.length),res:[]};G.step='fairk';lg(`${P(p).nm} lays the fair. Each seat throws once.`,'big');fx('fair',{k})}
function fairkMoves(){const o=[{act:'fairk',kind:'aim'}];if(G.figs.some(f=>f.k!=='brn'))o.push({act:'fairk',kind:'knock'});if(G.figs.some(f=>isFol(f.k)))o.push({act:'fairk',kind:'swap'});if(G.pl.length>=2)o.push({act:'fairk',kind:'catch'});return o}
function doFairk(m){G.fair.kind=m.kind;G.step=m.kind==='catch'?'toss':'throw';
  lg({aim:'The fair: each seat aims at its middle.',knock:'The fair: each seat throws at a place; the figures there go home.',swap:'The fair: each seat throws at a place; the nearest rival follower there may be swapped for one of its own.',catch:'The fair: each seat tosses the fair to the next seat, who must catch it.'}[m.kind],'big')}
function throwMoves(s){const F=G.fair,M=fairMid();if(F.kind==='aim')return [{act:'throw',x:M[0],y:M[1]}];
  const rivalOK=F.kind==='swap'?(f=>f.p!==s&&isFol(f.k)):(f=>f.p!==s&&f.k!=='brn');
  const o=G.figs.filter(rivalOK).map(f=>({xy:figXY(f),d:Math.hypot(figXY(f)[0]-M[0],figXY(f)[1]-M[1])})).sort((a,b)=>a.d-b.d).slice(0,12).map(q=>({act:'throw',x:q.xy[0],y:q.xy[1]}));
  return o.length?o:[{act:'throw',x:M[0],y:M[1]}]}
// a throw may name any finite point inside the map's box plus 2 tiles on each side
function throwIn(m){if(!Number.isFinite(m.x)||!Number.isFinite(m.y))return false;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const k of Object.keys(G.tiles)){const [x,y]=unkey(k);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return m.x>=a-2&&m.x<=c+3&&m.y>=b-2&&m.y<=d+3}
function doThrow(m){const F=G.fair,s=F.q[0];
  if(F.kind==='aim'){const M=fairMid(),d=Math.hypot(m.x-M[0],m.y-M[1]);F.res.push({p:s,x:m.x,y:m.y,d});lg(`${P(s).nm} throws at the fair.`);fx('throw',{p:s,x:m.x,y:m.y,kind:'aim',home:[]})}
  else if(F.kind==='swap'){const hit=swapTarget(s,m);
    if(hit){F.tgt=hit;G.step='swapw';lg(`${P(s).nm} throws at the fair: ${P(hit.p).nm}’s ${FIGN[hit.k]} is in reach.`,'big');fx('throw',{p:s,x:m.x,y:m.y,kind:'swap',home:[]});return}
    lg(`${P(s).nm} throws at the fair and misses.`);fx('throw',{p:s,x:m.x,y:m.y,kind:'swap',home:[]})}
  else{const all=G.figs.filter(f=>f.k!=='brn').map(f=>({f,xy:figXY(f)})),hit=new Set();
    let front=all.filter(q=>Math.hypot(q.xy[0]-m.x,q.xy[1]-m.y)<=0.35);front.forEach(q=>hit.add(q));
    while(front.length){const nf=all.filter(q=>!hit.has(q)&&front.some(h=>Math.hypot(q.xy[0]-h.xy[0],q.xy[1]-h.xy[1])<=0.28));nf.forEach(q=>hit.add(q));front=nf}
    const list=[...hit],home=list.map(q=>({p:q.f.p,k:q.f.k,x:q.xy[0],y:q.xy[1]}));
    if(list.length){list.forEach(q=>sprGone(q.f));sendHome(list.map(q=>q.f))}
    lg(`${P(s).nm} throws at the fair: ${list.length} figure${list.length===1?'':'s'} go home.`,'bad');fx('throw',{p:s,x:m.x,y:m.y,kind:'knock',home})}
  F.q.shift();if(!F.q.length)fairEnd()}
// swap: the kinds that may stand on the feature r (as figMoves); never a shadow helper, never on a field with a granary
function swapKindOK(k,r){const F=G.fd[r];if(!F||k==='ph'||figsIn(r).some(q=>q.k==='brn'))return false;const ty=F.ty;
  if(k==='abb')return ty==='G'||ty==='M';if(k==='may')return ty==='C';if(k==='car')return ty==='R'||ty==='C'||ty==='M';
  return (k==='f'||k==='big'||k==='shw')&&ty!=='G'}
// the rival follower nearest the point, if the point lies on a laid tile
function swapTarget(s,m){if(!G.tiles[key(Math.floor(m.x),Math.floor(m.y))])return null;let best=null,bd=1e9;
  for(const f of G.figs){if(f.p===s||!isFol(f.k))continue;const xy=figXY(f),d=Math.hypot(xy[0]-m.x,xy[1]-m.y);if(d<bd){bd=d;best=f}}
  return best?{s:best.s,p:best.p,k:best.k}:null}
function swapwMoves(){const s=G.fair.q[0],r=find(G.fair.tgt.s),o=[];
  for(const k of Object.keys(P(s).sup))if(isFol(k)&&P(s).sup[k]>0&&swapKindOK(k,r))o.push({act:'swapw',from:'sup',k});
  const seen=new Set();for(const f of G.figs){if(f.p!==s||!isFol(f.k)||!swapKindOK(f.k,r))continue;const id=f.s+'|'+f.k;if(!seen.has(id)){seen.add(id);o.push({act:'swapw',from:'map',s:f.s,k:f.k})}}
  o.push({act:'swapw',no:1});return o}
// masons and hogs left on these roots without a follower of their owner go home
function dropMasons(roots){for(const r of roots)for(const g of figsIn(r).slice()){if(g.k!=='bld'&&g.k!=='pig')continue;if(figsIn(r).some(q=>q.p===g.p&&isFol(q.k)))continue;P(g.p).sup[g.k]++;G.figs.splice(G.figs.indexOf(g),1)}}
function doSwapw(m){const F=G.fair,s=F.q[0],T=F.tgt,rv=G.figs.find(q=>q.p===T.p&&q.s===T.s&&q.k===T.k&&isFol(q.k));
  if(m.no||!rv){lg(`${P(s).nm} does not swap.`);fx('swapw',{p:s,s:T.s,k:null,q:T.p})}
  else{let old=null;if(m.from==='map'){old=G.figs.find(q=>q.p===s&&q.s===m.s&&q.k===m.k&&isFol(q.k));sprGone(old);G.figs.splice(G.figs.indexOf(old),1)}else P(s).sup[m.k]--;
    sendHome([rv]);G.figs.push({p:s,k:m.k,s:T.s});
    lg(`${P(T.p).nm}’s ${FIGN[rv.k]} goes home; ${P(s).nm}’s ${FIGN[m.k]} stands in its place.`,'bad');fx('swapw',{p:s,s:T.s,k:m.k,q:T.p});
    dropMasons(old?[find(old.s),find(T.s)]:[find(T.s)])}
  F.tgt=null;G.step='throw';F.q.shift();if(!F.q.length)fairEnd()}
// catch: the thrower's next seat in turn order catches
function catcherOf(){return (G.fair.q[0]+1)%G.pl.length}
function tossNext(){const F=G.fair;F.q.shift();if(!F.q.length)fairEnd()}
function doToss(m){const F=G.fair,s=F.q[0],to=catcherOf();
  if(m.d<50){pay(to,5,'extra','fair');lg(`${P(s).nm}’s toss falls short; ${P(to).nm} takes 5 points.`,'good');fx('toss',{p:s,to,d:m.d,h:null,win:to});tossNext();return}
  F.toss=m.d;G.step='grab';lg(`${P(s).nm} tosses the fair to ${P(to).nm}.`)}
function doGrab(m){const F=G.fair,s=F.q[0],to=catcherOf(),caught=m.h>=70,win=caught?to:s;
  pay(win,5,'extra','fair');
  lg(caught?`${P(to).nm} catches the fair: 5 points.`:`${P(to).nm} drops the fair: ${P(s).nm} gets 5 points.`,'good');
  fx('toss',{p:s,to,d:F.toss,h:m.h,win});F.toss=null;G.step='toss';tossNext()}
function fairEnd(){const F=G.fair,R=F.res;let win=[];
  if(R.length){const mn=Math.min(...R.map(r=>r.d));win=R.filter(r=>r.d-mn<0.001).map(r=>r.p);for(const p of win)pay(p,5,'extra','fair');lg(`The fair: nearest the middle ${win.map(p=>P(p).nm).join(', ')}, 5 points each.`,'good')}
  fx('fairend',{k:F.k,win});G.fair=null;G.step=null;endTurn()}

// ---------- the market city (switch fm) ----------
// four double tiles, each a town square (d) and the road that leads to it (a), lie like the sails of a mill round one point: the town in the middle is closed and done at once (no points,
// a finished town for the fields). The field behind each road joins the field before the next one by hand (fmLay). G.mkt.q[quarter] lists the figures {p,k} there (not on the map); they stay to the end.
// Four roads leave the city (MKT_ROADS). A finished road linked to one of them (mktLinked) is offered to each seat that would score it (mktDue):
// the seat may send one of its followers to a quarter it has none in, and then gets nothing for that road.
const MKTQ=['wagon','mint','binder','tanner'];
const MKT_SQ={t:['1,2','0,2',0],w:['1,1','1,0',1],m:['2,1','3,1',2],b:['2,2','2,3',3]};   // quarter: its town square, its road square, the turn
const MKT_ROADS=Object.values(MKT_SQ).map(q=>q[0]);
function fmLay(){for(const q in MKT_SQ){const [d,a,r]=MKT_SQ[q],at=(id,k)=>place(TT.findIndex(t=>t.id===id),r,...unkey(k));at('FM_'+q+'d',d);at('FM_'+q+'a',a)}
  const fld=(k,h)=>{const N=G.tiles[k];return N.s0+HALFSEG[N.t][h]};
  MKT_ROADS.forEach((k,i)=>merge(fld(k,7),fld(MKT_ROADS[(i+1)%4],4)));
  const C=G.tiles[key(1,1)],r=find(C.s0+TSEG[C.t].findIndex(s=>s.ty==='C'));G.fd[r].done=1}
// the roots of the four roads that leave the city
function mktRoadRoots(){return MKT_ROADS.map(k=>{const T=G.tiles[k];return find(T.s0+segsOf(T.t).findIndex(s=>s.ty==='R'))})}
// a road is linked if it is one of the four, or reaches one of them over crossroads (see crossing)
function mktLinked(root){const F=G.fd[root];if(!F||F.ty!=='R')return false;const goal=new Set(mktRoadRoots());
  const seen=new Set([root]),todo=[root];
  while(todo.length){const r=todo.pop();if(goal.has(r))return true;
    for(const k of G.fd[r].tiles){const T=G.tiles[k],S=segsOf(T.t);
      if(!crossing(T.t))continue;
      S.forEach((s,j)=>{if(s.ty!=='R')return;const q=find(T.s0+j);if(!seen.has(q)){seen.add(q);todo.push(q)}})}}
  return false}
// after the capital's questions, before the scoring: each seat that will score a linked road (the majority) is asked, in turn order from the mover
// (not asked if all four quarters hold a follower of it). The majority is taken now (c.mkW), so a sent follower does not change the winners.
function mktDue(c){if(!G.mkt||c.mkDone)return false;c.mkDone=1;
  const roots=finRoots(c).filter(r=>G.fd[r].ty==='R'&&mktLinked(r));if(!roots.length)return false;
  c.mkW={};c.mkS=[];c.mq=[];
  for(const r of roots){const W=majority(figsIn(r));c.mkW[r]=W;
    for(let i=0;i<G.np;i++){const p=(c.p+i)%G.np;if(!W.includes(p))continue;if(MKTQ.every(q=>G.mkt.q[q].some(f=>f.p===p)))continue;c.mq.push({r,p})}}
  if(!c.mq.length){c.mq=null;return false}
  G.step='mkt';lg('The market city: the seats that score a road it leads to may send a follower to a quarter.','big');return true}
// the winners of road r for completeNow: the majority taken before any send, without the seats that sent
function mktWin(r,w){const c=G.cur;if(!c||!c.mkW||!c.mkW[r])return w;return c.mkW[r].filter(p=>!c.mkS.some(q=>q.r===r&&q.p===p)||figsIn(r).some(f=>f.p===p&&isFol(f.k)))}   // another follower of the seat still on the road scores it
// step mkt: the seat asked (mq[0]) sends one of its followers on the road to a quarter it has none in, or says mktno
function mktMoves(){const e=G.cur.mq[0],o=[];const ks=[...new Set(figsIn(e.r).filter(f=>f.p===e.p&&isFol(f.k)).map(f=>f.k))];
  for(const q of MKTQ)if(!G.mkt.q[q].some(f=>f.p===e.p))for(const k of ks)o.push({act:'mkt',q,k});
  return o.concat([{act:'mktno'}])}
function mktNext(){const c=G.cur;c.mq.shift();if(c.mq.length)return;c.mq=null;G.step=null;scoreDone()}
function doMkt(m){const c=G.cur,e=c.mq[0],p=e.p;const i=G.figs.findIndex(f=>f.p===p&&f.k===m.k&&isFol(f.k)&&find(f.s)===e.r);const f=G.figs[i];
  sprGone(f);G.figs.splice(i,1);G.mkt.q[m.q].push({p,k:m.k});c.mkS.push({r:e.r,p});
  lg(`${P(p).nm}’s ${FIGN[m.k]} goes to the ${m.q} of the market city${figsIn(e.r).some(q=>q.p===p&&isFol(q.k))?'. The other one scores the road':`; ${P(p).nm} scores nothing for the road`}.`,'good');fx('mkt',{p,q:m.q,k:m.k});mktNext()}
function doMktno(){const p=G.cur.mq[0].p;lg(`${P(p).nm} scores the road.`);mktNext()}
// the quarters' points, when a road, town or priory is finished (not in the final scoring): wagon, mint, binder
function mktPaid(F,r,pts,win,fs){if(!G.mkt)return;const has=(q,p)=>G.mkt.q[q].some(f=>f.p===p);
  for(let p=0;p<G.np;p++){
    if(F.ty==='R'&&pts>0&&win.includes(p)&&has('wagon',p)){const v=units(F).length;pay(p,v,'extra','mkt');fx('score',{r:-1,pts:v,win:[p],by:G.cur.p,fs:[],extra:'wagon',k:F.tiles?F.tiles[0]:key(F.x,F.y)});lg(`${P(p).nm}’s wagon scores ${v} for the road.`,'good')}
    if(F.ty==='C'&&F.pen>0&&has('mint',p)&&fs.some(f=>f.p===p&&isFol(f.k))){const v=3*F.pen;pay(p,v,'extra','mkt');fx('score',{r:-1,pts:v,win:[p],by:G.cur.p,fs:[],extra:'mint',k:F.tiles?F.tiles[0]:key(F.x,F.y)});lg(`${P(p).nm}’s mint scores ${v} for the town.`,'good')}
    if(F.ty==='M'&&has('binder',p)){pay(p,4,'extra','mkt');fx('score',{r:-1,pts:4,win:[p],by:G.cur.p,fs:[],extra:'books',k:F.tiles?F.tiles[0]:key(F.x,F.y)});lg(`${P(p).nm}’s binder scores 4 for the priory.`,'good')}}}
// ---------- fog and ghosts (switch gh) ----------
// Fog lies on roads and fields: TT.fog lists the tile's sides it reaches. A tile that continues a fog bank sets a ghost beside a follower of another seat; a foggy side
// against a side without fog sets one beside an own follower. G.cur.ghq holds what is still due ('o' another seat, 'm' my own). Two ghosts at most stand by a follower (f.gh): the third drives it off.
const fogAt=(t,r,s)=>!!TT[t].fog&&TT[t].fog.includes((s-r+4)%4);
function fogTouch(t,r,x,y){const o={o:0,m:0};for(let s=0;s<4;s++){const N=G.tiles[key(x+DX[s],y+DY[s])];if(!N||edgeT(t,r,s)==='X'||edgeT(N.t,N.r,OPP(s))==='X')continue;const a=fogAt(t,r,s),b=fogAt(N.t,N.r,OPP(s));if(a&&b)o.o=1;else if(a||b)o.m=1}return o}
// the ghosts beside the figures of a list; the ghosts still in the supply; the figures that can get one (no guard, and only followers)
const ghOn=l=>l.reduce((a,f)=>a+(f.gh||0),0),ghLeft=()=>STOCK.gh[3]-ghOn(G.figs),ghCan=f=>isFol(f.k)&&f.k!=='grd';
// a graveyard or an old castle: its feature is a 'M' like a priory (eight squares round it)
function ghPlace(F){const T=F.ty==='M'&&G.tiles[key(F.x,F.y)];return T?TT[T.t].yard?'yard':TT[T.t].crag?'crag':null:null}
function fogRound(x,y,own){let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!own&&!dx&&!dy)continue;const T=G.tiles[key(x+dx,y+dy)];if(T&&TT[T.t].fog)n++}return n}
function ghAsk(){const c=G.cur;if(!G.gh||!c.k)return false;if(!c.ghq){const T=G.tiles[c.k],q=fogTouch(T.t,T.r,...unkey(c.k));c.ghq=[...(q.o?['o']:[]),...(q.m?['m']:[])]}
  while(c.ghq.length){if(ghLeft()>0&&ghMoves().length){G.step='ghost';return true}c.ghq.shift()}return false}
function ghMoves(){const c=G.cur,o=[],seen=new Set();for(const f of G.figs){if(!ghCan(f)||(f.p===c.p)!==(c.ghq[0]==='m'))continue;const id=f.s+f.k+f.p;if(!seen.has(id)){seen.add(id);o.push({act:'ghost',s:f.s,k:f.k,p:f.p})}}return o}
function doGhost(m){const c=G.cur,f=G.figs.filter(q=>q.s===m.s&&q.k===m.k&&q.p===m.p).sort((a,b)=>(b.gh||0)-(a.gh||0))[0];c.ghq.shift();f.gh=(f.gh||0)+1;
  const nm=`${P(f.p).nm}’s ${FIGN[f.k]}`;fx('ghost',{k:G.sk[f.s],p:f.p,by:c.p,n:f.gh});
  if(f.gh>2){lg(`The third ghost drives ${nm} off.`,'bad');fx('home',find(f.s));sendHome([f])}else lg(`A ghost haunts ${nm}: ${f.gh} of 2.`,f.p===c.p?'bad':'');
  preFig()}
// a scored follower loses 2 points for each ghost beside it; no total falls below 0
function ghCut(w,pts,fs){const n=G.gh?ghOn(fs.filter(f=>f.p===w)):0;return n?Math.max(-P(w).score,pts-2*n):pts}
// the keeper of a surrounded graveyard brings one more guard from the supply
function ghGuard(w){if(!(G.gh.res[w]>0))return;G.gh.res[w]--;P(w).sup.grd++;G.figTotal[w].grd++;lg(`${P(w).nm} gets one more guard for the graveyard.`,'good');fx('guard',{p:w})}
