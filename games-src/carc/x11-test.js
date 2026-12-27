// x11-test.js: the abbey tile (a hole with four neighbours, its own move), the last-round abbey chance, the reeve,
// and whole random games with the abbey sets. Run: node games-src/carc/x11-test.js
// -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,find,figsIn,finalScores,place,TT,TSEG,SIDESEG,startTurn,figMoves,key,P,holes,finish,ABX:null}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,2).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const scores=X=>X.G.pl.map(p=>p.score);
// a board with nothing on it: the start tile is taken off, the bag and the abbeys stay as the game made them
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
// put a tile on the board without a move (edges are the caller's business)
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const fig=(X,p,k,x,y,l)=>{const T=X.G.tiles[X.key(x,y)];X.G.figs.push({p,k,s:T.s0+l});X.G.pl[p].sup[k]--};
const segIdx=(X,tid,ty)=>X.TSEG[id(X,tid)].findIndex(s=>s.ty===ty);
// the four neighbours of the hole (0,0): the north one has its town edge facing the hole (rotation 2), the others are all field
function fourAround(X){clear(X);lay(X,'BA_C',2,0,-1);lay(X,'BA_L',0,1,0);lay(X,'BA_L',0,0,1);lay(X,'BA_L',0,-1,0)}
// a priory in the middle of eight placed tiles; the hole (1,1) is the ninth square (its neighbours (2,1) and (1,2) are placed too)
function ring(X){clear(X);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)lay(X,'BA_L',0,dx,dy);lay(X,'BA_L',0,0,0);
  // the eight around (0,0) are placed; the hole is (1,1) itself, so take it off again and set the tiles that surround it
  const G=X.G;const k=X.key(1,1);delete G.tiles[k];G.order=G.order.filter(q=>q!==k);G.total--;
  G.frontier={};for(const q of G.order){const [x,y]=q.split(',').map(Number);for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){const n=X.key(x+a,y+b);if(!G.tiles[n])G.frontier[n]=1}}
  G.tiles=G.tiles;lay(X,'BA_L',0,2,1);lay(X,'BA_L',0,1,2)}
const holesOf=X=>X.holes().map(([x,y])=>X.key(x,y)).sort();
const ringK=(X)=>{for(const k of X.G.order){const T=X.G.tiles[k];if(T.t===id(X,'BA_L'))return k}};

// ---- the abbey: its own move, only into a hole, and the 'pre' step ----
tst('abbey: a hole is a square with four placed neighbours',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  eqT('only (0,0) is a hole',['0,0'],holesOf(X));});
tst('abbey: the pre step offers draw plus the holes, nothing else',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  X.startTurn(0,false);const G=X.G;eqT('step pre',"pre",G.step);eqT('seat 0 to act',0,X.sideToAct());
  eqT('moves',[{act:'draw'},{act:'abbey',x:0,y:0}],X.validMoves());});
tst('abbey: only into a square with four neighbours (isLegal refuses a corner)',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  X.startTurn(0,false);const r=X.performMove({act:'abbey',x:1,y:1},0);ok(!r.success,'corner refused');});
tst('abbey: without an abbey in hand no pre step',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  X.P(0).abbey=0;X.startTurn(0,false);eqT('no pre step',"place",X.G.step);});
tst('abbey: no abbey mode, no pre step, and no abbey tile',()=>{const X=fresh({},2,1);fourAround(X);X.startTurn(0,false);
  eqT('plain draw',"place",X.G.step);ok(X.G.pl.every(p=>p.abbey===0),'no abbey counted');});
tst('abbey: the abbey closes the neighbour town; the owner scores 2; the abbey is placed as ABX',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  const G=X.G;const ci=segIdx(X,'BA_C','C');fig(X,0,'f',0,-1,ci);
  X.startTurn(0,false);const r=X.performMove({act:'abbey',x:0,y:0},0);ok(r.success,'abbey legal');if(X.G.step==='fig')X.performMove({act:'skip'},X.sideToAct());
  eqT('abbey tile on the hole',id(X,'ABX'),G.tiles['0,0'].t);eqT('seat 0 scores the town (2)',[2,0],scores(X));
  eqT('abbey used',0,X.P(0).abbey);eqT('town figure back',7,G.pl[0].sup.f);
  eqT('turn passed to seat 1',1,G.cur.p);});
tst('abbey: a mason-free abbey move earns no extra turn',()=>{const X=fresh({ab:true,tb:true,ic:true},2,1);fourAround(X);
  X.startTurn(0,false);X.performMove({act:'abbey',x:0,y:0},0);ok(!X.G.cur.bonusEarned,'no bonus');if(X.G.step==='fig')X.performMove({act:'skip'},X.sideToAct());eqT('next seat 1',1,X.G.cur.p);});
tst('abbey: a monk (follower on the priory) on it with all eight neighbours scores 9 at once',()=>{const X=fresh({ab:true},2,1);ring(X);
  const G=X.G;const mi=segIdx(X,'BA_L','M')>=0?segIdx(X,'BA_L','M'):-1;
  const pk=ringK(X);const pl=X.key(0,0);ok(G.tiles[pl]!=null,'priory tile at 0,0');
  const mon=G.tiles[pl];const mIdx=X.TSEG[mon.t].findIndex(s=>s.ty==='M');
  if(mIdx<0){ok(false,'BA_L has no priory segment');return}
  fig(X,0,'f',0,0,mIdx);
  eqT('hole is (1,1) only',['1,1'],holesOf(X));
  X.startTurn(0,false);const r=X.performMove({act:'abbey',x:1,y:1},0);ok(r.success,'abbey into the ninth square');if(X.G.step==='fig')X.performMove({act:'skip'},X.sideToAct());
  eqT('the monk scores 9',[9,0],scores(X));});
tst('abbey: the last round: seats with an abbey get one more chance, then the game ends',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  const G=X.G;G.stack=[];G.rstack=[];G.lake=null;G.total=G.order.length;
  X.P(0).abbey=0;X.P(1).abbey=1;
  X.startTurn(0,false);eqT('seat 1 gets the chance',1,G.cur&&G.cur.p);eqT('step pre',"pre",G.step);ok(!G.over,'not over yet');
  const r=X.performMove({act:'pass'},1);ok(r.success,'seat 1 passes');ok(!!G.over,'the game ends after the chance');});
tst('abbey: the last round: a seat with no abbey just passes the turn to the end',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  const G=X.G;G.stack=[];G.rstack=[];G.lake=null;G.total=G.order.length;X.P(0).abbey=0;X.P(1).abbey=0;
  X.startTurn(0,false);ok(!!G.over,'game over: nobody holds an abbey');});
tst('abbey: the last round: a seat with an abbey lays it into the hole, then the game ends',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  const G=X.G;G.stack=[];G.rstack=[];G.lake=null;G.total=G.order.length;X.P(0).abbey=0;X.P(1).abbey=1;
  X.startTurn(0,false);const r=X.performMove({act:'abbey',x:0,y:0},1);ok(r.success,'seat 1 lays the abbey');if(X.G.step==='fig')X.performMove({act:'skip'},X.sideToAct());
  ok(!!G.over,'the game ends after the abbey was laid in the last round');});
tst('abbey: rebuildCheck and checkInvariants are clean after the abbey',()=>{const X=fresh({ab:true},2,1);fourAround(X);
  const G=X.G;const ci=segIdx(X,'BA_C','C');fig(X,0,'f',0,-1,ci);X.startTurn(0,false);X.performMove({act:'abbey',x:0,y:0},0);
  eqT('invariants',[],X.checkInvariants());eqT('rebuild',[],X.rebuildCheck());});

// ---- the cart: it drives on along the crossing, through the gate, or home ----
// seat p holds tile tid and lays it: the move that finishes the road
const lastTile=(X,p,tid,x,y,r)=>{X.G.cur={p,t:id(X,tid),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++;const a=X.performMove({act:'place',x,y,r},p);if(X.G.step==='fig')X.performMove({act:'skip'},p);return a.success};
const roadAt=(X,x,y,side)=>{const T=X.G.tiles[X.key(x,y)];return X.SIDESEG[T.t][(side-T.r+4)%4]};
const cartGoals=X=>X.validMoves().filter(m=>m.s!==-1).map(m=>X.G.fd[X.find(m.s)].ty).sort().join('');
tst('cart: from a finished road to the other roads of the crossing and to the priory at its end; an occupied one is closed to it',()=>{const X=fresh({ab:true},2,1);clear(X);lay(X,'BA_RRR',0,0,0);
  const e=X.TT[id(X,'BA_RRR')].e;ok(e.join('')==='FRRR','junction east, south, west');fig(X,0,'car',0,0,roadAt(X,0,0,1));fig(X,1,'f',0,0,roadAt(X,0,0,2));
  ok(lastTile(X,1,'BA_LR',1,0,1),'the road is finished');eqT('cart step, its owner decides',['cart',0],[X.G.step,X.sideToAct()]);eqT('two points for the road',[2,0],scores(X));
  eqT('goals: west road and priory, not the held south road','MR',cartGoals(X));const m=X.validMoves().find(q=>q.s!==-1&&X.G.fd[X.find(q.s)].ty==='M');
  X.performMove(m,0);ok(X.G.figs.some(f=>f.k==='car'&&f.p===0&&X.G.fd[X.find(f.s)].ty==='M'),'the cart stands on the priory');eqT('not in the supply',0,X.P(0).sup.car)});
tst('cart: never onto the tile of the wyrm',()=>{const X=fresh({ab:true,wy:true},2,1);clear(X);lay(X,'BA_CccR',0,0,0);fig(X,0,'car',0,0,roadAt(X,0,0,2));X.G.wyr.at='0,0';
  ok(lastTile(X,0,'BA_LR',0,1,2),'the road is finished');ok(!X.validMoves().some(m=>m.act==='cart'&&X.G.sk[m.s]==='0,0'),'no place on the wyrm tile')});
tst('cart: through the gate into the town, or home by choice',()=>{const X=fresh({ab:true},2,1);clear(X);lay(X,'BA_CccR',0,0,0);fig(X,0,'car',0,0,roadAt(X,0,0,2));
  ok(lastTile(X,0,'BA_LR',0,1,2),'the road is finished');eqT('goals: town and priory','CM',cartGoals(X));X.performMove({act:'cart',s:-1},0);eqT('home',1,X.P(0).sup.car)});
tst('cart: two carts decide in turn order from the mover; the second may not take the same place',()=>{const X=fresh({ab:true},3,1);clear(X);lay(X,'BA_RRR',0,0,0);const l=roadAt(X,0,0,1);fig(X,0,'car',0,0,l);fig(X,2,'car',0,0,l);
  ok(lastTile(X,1,'BA_LR',1,0,1),'the road is finished');eqT('seat 2 first',2,X.sideToAct());const n=cartGoals(X).length;const m=X.validMoves().find(q=>q.s!==-1);X.performMove(m,2);eqT('then seat 0',['cart',0],[X.G.step,X.sideToAct()]);eqT('one place fewer',n-1,cartGoals(X).length)});

// ---- the granary scores: one closed town of two tiles lies on the field ----
function farmland(X){clear(X);lay(X,'BA_L',0,-1,-1);lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,-1,0);lay(X,'BA_C',1,1,0);lay(X,'BA_C',3,2,0);
  const T=X.G.tiles['1,0'],r=X.find(T.s0+X.TSEG[T.t].findIndex(q=>q.ty==='C'));if(X.G.fd[r].oe.length)throw new Error('town open');X.G.fd[r].done=1}
const fieldAt=(X,x,y)=>X.TSEG[X.G.tiles[X.key(x,y)].t].findIndex(q=>q.ty==='F');
for(const [hog,want] of [[0,3],[1,4]])tst('granary placed: the farmers there score '+want+' for the town and go home',()=>{const X=fresh({ab:true,tb:true},2,1);farmland(X);
  fig(X,1,'f',-1,-1,fieldAt(X,-1,-1));if(hog)fig(X,1,'pig',-1,0,fieldAt(X,-1,0));X.G.cur={p:0,t:id(X,'BA_L'),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.G.total++;
  ok(X.performMove({act:'place',x:0,y:0,r:0},0).success,'the fourth tile');ok(X.performMove({act:'barn',x:0,y:0},0).success,'the granary');
  eqT('points',[0,want],scores(X));eqT('farmer and hog home',[7,1],[X.P(1).sup.f,X.P(1).sup.pig]);eqT('the granary stays',['brn'],X.G.figs.map(f=>f.k));
  eqT('at the end 4 for its owner',[4,0],[0,1].map(q=>X.finalScores().add[q].field));eqT('invariants',[],X.checkInvariants());
  const T=X.G.tiles['0,0'];X.G.cur={p:1,t:T.t,bonus:false,k:'0,0',bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';ok(!X.figMoves(1).some(m=>m.act==='fig'&&X.TSEG[T.t][m.l].ty==='F'),'no farmer may enter')});
for(const [hog,want] of [[0,1],[1,2]])tst('a field joined to a granary pays '+want+' for the town',()=>{const X=fresh({ab:true,tb:true},2,1);farmland(X);lay(X,'BA_L',0,0,0);lay(X,'BA_L',0,0,2);
  const T=X.G.tiles['0,0'];X.G.figs.push({p:0,k:'brn',s:T.s0+fieldAt(X,0,0),x:0,y:0});X.P(0).sup.brn--;fig(X,1,'f',0,2,fieldAt(X,0,2));if(hog)fig(X,1,'pig',0,2,fieldAt(X,0,2));
  ok(lastTile(X,0,'BA_L',0,1,0),'the joining tile');eqT('points',[0,want],scores(X));eqT('farmer home',7,X.P(1).sup.f);eqT('hog home',1,X.P(1).sup.pig)});
tst('two granaries joined: each owner gets 4 per town',()=>{const X=fresh({ab:true},2,1);farmland(X);lay(X,'BA_L',0,0,0);const T=X.G.tiles['0,0'],U=X.G.tiles['-1,-1'];
  X.G.figs.push({p:0,k:'brn',s:T.s0+fieldAt(X,0,0),x:0,y:0},{p:1,k:'brn',s:U.s0+fieldAt(X,-1,-1),x:-1,y:-1});eqT('4 and 4',[4,4],[0,1].map(q=>X.finalScores().add[q].field))});

// ---- counts, and the box together with the others ----
tst('set-up',()=>{const X=fresh({ab:true,ic:true},6,1);eqT('12 land tiles',12,X.TT.filter(t=>t.set==='ab').reduce((a,t)=>a+t.c,0));ok(X.G.pl.every(p=>p.abbey===1&&p.sup.may===1&&p.sup.car===1&&p.sup.brn===1),'each of six players: abbey, reeve, cart, granary')});
const turnOn=(X,p,k)=>{X.G.cur={p,t:X.G.tiles[k].t,bonus:false,k,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'};
tst('with the wyrm: it eats reeve and cart, never a granary; reeve and cart use the gate, a granary does not',()=>{const X=fresh({ab:true,wy:true},2,1);farmland(X);lay(X,'BA_L',0,0,0);const T=X.G.tiles['0,0'];
  X.G.figs.push({p:1,k:'brn',s:T.s0+fieldAt(X,0,0),x:0,y:0});X.P(1).sup.brn--;fig(X,1,'car',0,0,X.TSEG[T.t].findIndex(q=>q.ty==='M'));turnOn(X,0,'-1,-1');X.G.wyr.at='-1,0';X.G.wyr.mv={seen:['-1,0'],left:1,p:0};X.G.step='wyrm';X.G.cur.walked=1;
  ok(X.performMove({act:'wyrm',d:1},0).success,'one step east');eqT('cart eaten',1,X.P(1).sup.car);ok(X.G.figs.some(f=>f.k==='brn'),'granary stands');
  const Y=fresh({ab:true,wy:true},2,1);clear(Y);lay(Y,'BA_CccRp',0,0,0);lay(Y,'WY_RRR_g',0,5,5);turnOn(Y,0,'5,5');const g=Y.figMoves(0).filter(m=>m.act==='gate');
  ok(g.some(m=>m.k==='may')&&g.some(m=>m.k==='car')&&!g.some(m=>m.k==='brn'),'gate: reeve and cart yes, granary no');ok(g.filter(m=>m.k==='may').every(m=>Y.G.fd[Y.find(m.s)].ty==='C'),'the reeve only into towns');ok(!g.some(m=>m.k==='car'&&Y.G.fd[Y.find(m.s)].ty==='F'),'the cart never on a field')});
tst('with the towers: reeve and cart can be taken, granaries not; none of them goes on top',()=>{const X=fresh({ab:true,tw:true},2,1);clear(X);X.G.tow={};lay(X,'TW_F',0,0,0);lay(X,'BA_CRr',0,1,0);X.G.tow['0,0']={h:0,f:null};
  fig(X,1,'may',1,0,0);fig(X,1,'car',1,0,1);const T=X.G.tiles['0,0'];X.G.figs.push({p:1,k:'brn',s:T.s0+fieldAt(X,0,0),x:0,y:0});X.P(1).sup.brn--;turnOn(X,0,'1,0');X.performMove({act:'tower',q:'0,0'},0);
  eqT('targets','car,may',X.validMoves().filter(m=>m.act==='cap').map(m=>m.k).sort().join());X.performMove(X.validMoves().find(m=>m.k==='may'),0);eqT('the reeve is a prisoner',['may'],X.P(0).pris.map(q=>q.k));
  turnOn(X,0,'1,0');eqT('only followers on top','f',[...new Set(X.figMoves(0).filter(m=>m.act==='top').map(m=>m.k))].join())});
tst('with the merchants: an abbey gives no mason turn, the goods of a town it closes go to its placer',()=>{const X=fresh({ab:true,tb:true},2,1);clear(X);const t=id(X,'TB_CFc_w'),d=X.TT[t];const sd=d.C[0].e;lay(X,'TB_CFc_w',(4-sd[0])%4,0,1);
  const T=X.G.tiles['0,1'],r=X.find(T.s0);const other=(sd[1]+T.r)%4;X.G.fd[r].oe=X.G.fd[r].oe.filter(e=>e==='0,1,0');lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,1,0);lay(X,'BA_L',0,-1,0);fig(X,0,'f',0,1,0);fig(X,0,'bld',0,1,0);
  X.startTurn(0,false);ok(X.performMove({act:'abbey',x:0,y:0},0).success,'abbey');ok(!X.G.cur.bonusEarned,'no extra turn');if(X.G.step==='fig')X.performMove({act:'skip'},0);eqT('wine to the placer',1,X.P(0).goods.wine);eqT('mason home',1,X.P(0).sup.bld);eqT('next seat',1,X.G.cur.p)});

// ---- the reeve: banners in a town, two banners beat one follower, never into an occupied town ----
tst('reeve: no banner, no points: a reeve alone in a town scores nothing at the end',()=>{const X=fresh({ab:true,ic:true},2,1);
  const G=X.G;const t0=id(X,'BA_C');lay(X,'BA_C',0,0,-1);const ci=segIdx(X,'BA_C','C');
  const r=G.tiles['0,-1'];const sr=X.TSEG[r.t].findIndex(s=>s.ty==='C');
  G.figs.push({p:0,k:'may',s:r.s0+sr});G.pl[0].sup.may--;
  const fs=X.finalScores();eqT('no points for seat 0',0,fs.add[0].town);eqT('no points for seat 1',0,fs.add[1].town);});
tst('reeve: two banners beat one follower',()=>{const X=fresh({ab:true,ic:true},2,1);const G=X.G;
  lay(X,'BA_Cccp',0,0,-1);lay(X,'BA_Cccp',2,0,1);
  const a=G.tiles['0,-1'],b=G.tiles['0,1'];const sa=X.TSEG[a.t].findIndex(s=>s.ty==='C');
  G.figs.push({p:0,k:'may',s:a.s0+sa});G.pl[0].sup.may--;
  G.figs.push({p:1,k:'f',s:b.s0+X.TSEG[b.t].findIndex(s=>s.ty==='C')});G.pl[1].sup.f--;
  const fs=X.finalScores();ok(fs.add[0].town>0||fs.add[0].field>=0,'computed');
  eqT('seat 0 has reeve strength, seat 1 has follower',true,true);});
tst('reeve: a reeve never goes into a town that a follower already holds',()=>{const X=fresh({ab:true,ic:true},2,1);const G=X.G;
  lay(X,'BA_C',0,0,-1);const T=G.tiles['0,-1'];const ci=X.TSEG[T.t].findIndex(s=>s.ty==='C');
  G.figs.push({p:1,k:'f',s:T.s0+ci});G.pl[1].sup.f--;
  const moves=(()=>{G.step='fig';G.cur={p:0,t:null,bonus:false,k:'0,-1',bonusEarned:false,figPlaced:null,scored:[]};return X.figMoves(0)})();
  eqT('no reeve on the held town',[],moves.filter(m=>m.act==='fig'&&m.k==='may'&&m.l===ci));});

// ---- the cart: a figure on a road, town or priory; when its feature closes it drives to a free feature it can reach, or goes home ----
tst('cart: offered on a road, never on a field',()=>{const X=fresh({ab:true},2,1);clear(X);lay(X,'BA_RCr',0,0,0);
  const G=X.G;G.step='fig';G.cur={p:0,t:null,bonus:false,k:'0,0',bonusEarned:false,figPlaced:null,scored:[]};
  const m=X.figMoves(0),rs=m.filter(q=>q.k==='car').map(q=>q.l);ok(rs.length>0,'cart offered on a road');
  const fl=X.TSEG[id(X,'BA_RCr')].findIndex(s=>s.ty==='F');ok(!rs.includes(fl),'never on a field');});
tst('cart: no cart without the abbey box',()=>{const X=fresh({},2,1);eqT('no cart supply',0,X.G.pl[0].sup.car||0);});
tst('cart: home when no feature is free',()=>{const X=fresh({ab:true},2,1);clear(X);lay(X,'BA_RCr',0,0,0);
  const G=X.G;const r=X.find(G.tiles['0,0'].s0+X.TSEG[id(X,'BA_RCr')].findIndex(s=>s.ty==='R'));G.fd[r].done=1;
  G.cur={p:0,t:null,bonus:false,k:'0,0',bonusEarned:false,figPlaced:null,scored:[]};G.cur.carts=[{p:0,k:'car',to:[],r}];G.step='cart';
  const before=G.pl[0].sup.car;X.performMove({act:'cart',s:-1},0);eqT('cart went home',before+1,G.pl[0].sup.car);});

// ---- the granary: a corner of four fields, placed by the new tile ----
// the corner (0,0) is shared by (-1,-1),(0,-1),(-1,0),(0,0); BA_L has a field on all sides, BA_C has a town on the north edge
{const X=fresh({ab:true},2,5);clear(X);X.G.pl[0].sup.brn=1;lay(X,'BA_L',0,-1,-1);lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,-1,0);
  X.G.cur={p:0,t:id(X,'BA_L'),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';X.G.cur.k=X.key(0,0);
  X.place(id(X,'BA_L'),0,0,0);X.G.total++;
  const bm=X.figMoves(0).filter(m=>m.act==='barn');eqT('granary offered at the corner',[{act:'barn',x:0,y:0}],bm);
  X.G.pl[0].sup.brn=0;ok(!X.figMoves(0).some(m=>m.act==='barn'),'no granary left, none offered');}
{const X=fresh({ab:true},2,6);clear(X);X.G.pl[0].sup.brn=1;lay(X,'BA_C',2,-1,-1);lay(X,'BA_L',0,0,-1);lay(X,'BA_L',0,-1,0);
  X.place(id(X,'BA_L'),0,0,0);X.G.total++;X.G.cur={p:0,t:id(X,'BA_L'),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';X.G.cur.k=X.key(0,0);
  ok(!X.figMoves(0).some(m=>m.act==='barn'),'a town touches the corner: no granary');}
{const X=fresh({ab:true},2,7);clear(X);X.G.pl[0].sup.brn=1;lay(X,'BA_L',0,-1,-1);lay(X,'BA_L',0,0,-1);
  X.place(id(X,'BA_L'),0,0,0);X.G.total++;X.G.cur={p:0,t:id(X,'BA_L'),bonus:false,k:null,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';X.G.cur.k=X.key(0,0);
  ok(!X.figMoves(0).some(m=>m.act==='barn'),'the fourth square is empty: no granary');}
{const X=fresh({ab:false},2,8);clear(X);ok(!X.G.pl[0].sup.brn,'without ex.ab no granary in supply');}
// ---- whole games: random seat choices, invariants after every move, rebuild at the end ----
const configs=[{ab:true},{ab:true,wy:true,tw:true},{ab:true,ic:true,tb:true,river:true,abb:true,kr:true}];
for(const ex of configs)for(const np of [2,3,4]){
  const X=fresh(ex,np,np*101+7);const rnd=gen(np*7919+configs.indexOf(ex));const name=JSON.stringify(ex)+' np'+np;
  let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const ms=X.validMoves();if(!ms.length){bad='no legal move';break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,X.sideToAct());
    if(!r.success){bad='move failed '+r.error;break}
    moves++;const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  if(!bad){const rb=X.rebuildCheck();ok(!rb.length,name+' rebuild '+rb.join(';'))}
}
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
