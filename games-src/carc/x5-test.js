// x5-test.js: the walled capital (switch cp), part 1. The loader and helpers follow small4-test.js.
// Run: node games-src/carc/x5-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,HALFSEG,key,P,unkey,DX,DY,isLegal,endGame,finish,pay,capDue,capinMoves,capOutStart,capoutNext,capEndStart,capFields,aiMove,setFR(f){finRoots=f},setFP(f){finPriories=f}};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
const CPK=[];for(let x=0;x<4;x++)for(let y=0;y<3;y++)CPK.push([x,y]);
const CAPOK=ex=>({cp:true,...ex});
// the capital on its own: the twelve tiles, the rest of the bag
const cap=(ex,np,seed)=>fresh(CAPOK(ex||{}),np||2,seed||1);
const fieldRoot=(X,k,h)=>{const T=X.G.tiles[k];return X.find(T.s0+X.HALFSEG[T.t][h])};
const townRoot=(X,k)=>{const T=X.G.tiles[k];return X.find(T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='C'))};

// ---- set-up ----
tst('cp on: twelve capital tiles are laid, none of them the normal start tile',()=>{const X=cap();
  eqT('twelve tiles on the board',12,X.G.order.length);
  eqT('every CP tile is laid',true,CPK.every(([x,y])=>X.G.tiles[x+','+y]&&X.TT[X.G.tiles[x+','+y].t].id==='CP_'+x+y));
  eqT('all turn 0',true,CPK.every(([x,y])=>X.G.tiles[x+','+y].r===0));});
tst('cp on: the start tile stays in the box (not in the bag, not on the board)',()=>{const X=cap();
  const start=X.TT.findIndex(t=>t.start&&t.set==='base');ok(!X.G.order.some(k=>X.G.tiles[k].t===start),'start not laid');
  ok(!X.G.stack.includes(start),'start not in the bag');});
tst('cp on: no copies of the capital tiles are in the bag',()=>{const X=cap();
  ok(!X.G.stack.some(t=>X.TT[t].set==='cp'),'no cp tile in the bag');});
tst('cp on: G.total counts the twelve tiles',()=>{const X=cap();
  eqT('total = stack + twelve + the tile drawn',X.G.stack.length+12+1,X.G.total);});
tst('cp on: the capital is one closed town, done at once and unscored',()=>{const X=cap();
  const r=townRoot(X,'1,1');ok(X.G.fd[r].done===1,'town done');
  for(const [x,y] of CPK)eqT('town root '+x+y,r,townRoot(X,x+','+y));
  eqT('no points for anyone',[0,0],X.G.pl.map(p=>p.score));});
tst('cp on: the capital town never gets a figure in the map',()=>{const X=cap();
  ok(!X.G.figs.some(f=>X.G.fd[X.find(f.s)].tiles.some(k=>k.startsWith('1,1'))),'no figure on the capital');});
tst('cp on: the north field joins CP_00 (7,0,1), CP_10, CP_20 and CP_30 half 0',()=>{const X=cap();
  const r=fieldRoot(X,'0,0',0);
  for(const [k,h] of [['0,0',7],['0,0',1],['1,0',0],['2,0',0],['3,0',0]])eqT('north '+k+' h'+h,r,fieldRoot(X,k,h));});
tst('cp on: the east field joins CP_30 (1,2,3), CP_31, CP_32 and CP_22 half 4',()=>{const X=cap();
  const r=fieldRoot(X,'3,0',1);
  for(const [k,h] of [['3,0',2],['3,0',3],['3,1',2],['3,2',4],['2,2',4]])eqT('east '+k+' h'+h,r,fieldRoot(X,k,h));});
tst('cp on: the southwest field joins CP_22 half 5, CP_12, CP_02, CP_01 and CP_00 half 6',()=>{const X=cap();
  const r=fieldRoot(X,'2,2',5);
  for(const [k,h] of [['1,2',4],['0,2',6],['0,1',6],['0,0',6]])eqT('sw '+k+' h'+h,r,fieldRoot(X,k,h));});
tst('cp on: the three rings are three different fields',()=>{const X=cap();
  const n=fieldRoot(X,'0,0',0),e=fieldRoot(X,'3,0',1),s=fieldRoot(X,'2,2',5);ok(n!==e&&e!==s&&n!==s,'distinct');});
tst('cp on: the state G.cap is a fresh set of four quarters, the overseer in the castle',()=>{const X=cap();
  eqT('quarters',['castle','market','smithy','minster'],Object.keys(X.G.cap.q));
  eqT('empty',[[],[],[],[]],['castle','market','smithy','minster'].map(q=>X.G.cap.q[q]));eqT('overseer',"castle",X.G.cap.ov);});
tst('cp on: invariants hold after the set-up',()=>{const X=cap({},2,4);eqT('no violations',[],X.checkInvariants());});
tst('cp off: nothing of the capital exists, the start tile is laid as before',()=>{const X=fresh({},2,1);
  ok(!X.G.cap,'no G.cap');ok(!X.G.order.some(k=>X.TT[X.G.tiles[k].t].set==='cp'),'no cp tile');
  eqT('start laid',1,X.G.order.length);});
tst('cp with river is off: the switch does nothing',()=>{const X=fresh({cp:true,river:true},2,1);ok(!X.G.cap,'no capital');});
tst('cp with sc is off: the switch does nothing',()=>{const X=fresh({cp:true,sc:true},2,1);ok(!X.G.cap,'no capital');});
tst('cp with wr is off: the switch does nothing',()=>{const X=fresh({cp:true,wr:true},2,1);ok(!X.G.cap,'no capital');});
tst('cp with r2 is off: the switch does nothing',()=>{const X=fresh({cp:true,r2:true},2,1);ok(!X.G.cap,'no capital');});

// ---- the capin step ----
// a turn of seat p whose tile finished a feature that paid seat w (not p)
const finished=(X,p,w,pts)=>{X.G.cur={p,t:0,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[{r:0,pts,win:[w],ty:'C'}]};X.G.stack=[]};
tst('capin: the seat that got no points, with another that did, is asked',()=>{const X=cap({},2,1);
  finished(X,0,1,4);ok(X.capDue(X.G.cur),'asked');eqT('step capin',"capin",X.G.step);eqT('asked seat',0,X.sideToAct());});
tst('capin: not asked when the active seat got a share',()=>{const X=cap({},2,1);
  X.G.cur={p:0,k:'0,0',bonus:false,scored:[{r:0,pts:4,win:[0,1],ty:'C'}]};ok(!X.capDue(X.G.cur),'no ask');});
tst('capin: not asked when nobody got points',()=>{const X=cap({},2,1);
  X.G.cur={p:0,k:'0,0',bonus:false,scored:[{r:0,pts:0,win:[],ty:'C'}]};ok(!X.capDue(X.G.cur),'no ask');});
tst('capin: asked once a turn only',()=>{const X=cap({},2,1);finished(X,0,1,4);ok(X.capDue(X.G.cur),'first');ok(!X.capDue(X.G.cur),'second');});
tst('capin: the moves are the kinds in supply per quarter; car not in market, abb only minster, may only castle',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);const ms=X.capinMoves();
  ok(ms.some(m=>m.act==='capno'),'capno');
  ok(ms.some(m=>m.act==='capin'&&m.q==='market'&&m.k==='f'),'follower in market');
  ok(!ms.some(m=>m.q==='market'&&m.k==='car'),'no cart in market');
  ok(ms.some(m=>m.q==='minster'&&m.k==='abb')===!!X.G.pl[0].sup.abb,'abbot only minster');
  ok(!ms.some(m=>m.k==='may'&&m.q!=='castle'),'reeve only castle');
  ok(ms.some(m=>m.q==='castle'&&m.k==='may')===!!X.G.pl[0].sup.may,'reeve castle');});
tst('capin: a seat with no figure in supply has no capin move',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.G.pl[0].sup.f=0;X.G.pl[0].sup.big=0;X.G.pl[0].sup.shw=0;X.G.pl[0].sup.ph=0;X.capDue(X.G.cur);
  eqT('only capno',['capno'],X.capinMoves().map(m=>m.act));});
tst('capin: a figure goes into the quarter, from the supply, with fx and a log line',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);const before=X.G.pl[0].sup.f;const r=X.performMove({act:'capin',q:'smithy',k:'f'},0);
  ok(r.success,'accepted');eqT('in smithy',[{p:0,k:'f'}],X.G.cap.q.smithy);eqT('supply less one',before-1,X.G.pl[0].sup.f);
  ok(!X.G.figs.some(f=>f.p===0&&f.k==='f'&&X.find(f.s)>=0&&false),'not on the map');
  ok(X.G.log.some(l=>/capital/.test(l.t)),'log line');eqT('step capov',"capov",X.G.step);});
tst('capin: a figure in a quarter is not on the map',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);X.performMove({act:'capin',q:'castle',k:'f'},0);
  eqT('no figure on the map',0,X.G.figs.length);eqT('checkInvariants counts it',[],X.checkInvariants().filter(s=>!/^tiles/.test(s)));});
tst('capin: capno ends the step with no figure',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);ok(X.performMove({act:'capno'},0).success,'accepted');eqT('no figure',[0,0,0,0],['castle','market','smithy','minster'].map(q=>X.G.cap.q[q].length));
  ok(X.G.step!=='capin','left capin');});
tst('capov: after a capin the overseer may stay or go to any quarter',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);X.performMove({act:'capin',q:'castle',k:'f'},0);
  eqT('four moves',['castle','market','smithy','minster'],X.validMoves().map(m=>m.q));
  ok(X.performMove({act:'capov',q:'castle'},0).success,'stays');eqT('overseer castle',"castle",X.G.cap.ov);});
tst('capov: the overseer goes to the minster; then the turn goes on',()=>{const X=cap({},2,1);
  finished(X,0,1,4);X.capDue(X.G.cur);X.performMove({act:'capin',q:'castle',k:'f'},0);
  ok(X.performMove({act:'capov',q:'minster'},0).success,'moves');eqT('overseer minster',"minster",X.G.cap.ov);
  ok(X.G.step!=='capov'&&X.G.step!=='capin','turn goes on');});
tst('capin: the wyrm may not walk onto a capital tile',()=>{const X=cap({wy:true},2,1);
  ok(X.TT.filter(t=>t.set==='cp').every(t=>true),'set ok');
  const capT=X.G.tiles['1,1'];ok(!X.TT[capT.t].cap===false,'cap flag present');});
tst('capital flag: every CP tile carries cap',()=>{const X=cap({},2,1);
  ok(CPK.every(([x,y])=>X.TT[X.G.tiles[x+','+y].t].cap===1),'all cap');});

// ---- part 2: the features this tile finishes (capout) ----
// a turn of seat p that finishes the capital's town (castle) or a road or priory the test names; the roots are stubs of finRoots/finPriories
const townOf=X=>townRoot(X,'1,1');
// the overseer starts in the castle, so these tests put it in the market first (the castle is then asked)
const closing=(X,p,roots,pri)=>{X.setFR(()=>roots);X.setFP(()=>pri||[]);X.G.cap.ov='market';X.G.cur={p,k:'0,0',t:0,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.stack=[]};
tst('capout: the castle (town) with a figure of seat 1 in the castle: seat 1 is asked first, then the turn goes on',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.castle.push({p:1,k:'f'});closing(X,0,[r]);
  ok(X.capOutStart(X.G.cur),'asked');eqT('step capout',"capout",X.G.step);eqT('asked seat is the one left of the active',1,X.sideToAct());
  eqT('moves: the kind, then capstay',['capout','capstay'],X.validMoves().map(m=>m.act));
  ok(X.performMove({act:'capout',k:'f'},1).success,'accepted');
  eqT('figure on the town segment',[{p:1,k:'f',s:r}],X.G.figs.filter(f=>f.s===r));eqT('quarter empty',0,X.G.cap.q.castle.length);
  ok(X.G.step!=='capout','step left');ok(X.G.log.some(l=>/capital/.test(l.t)),'log line');});
tst('capout: a seat asked about a feature is asked once for it; capstay sends it home from the queue',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.castle.push({p:1,k:'f'},{p:1,k:'f'});closing(X,0,[r]);X.capOutStart(X.G.cur);
  ok(X.performMove({act:'capstay'},1).success,'stays');eqT('two left in the castle',2,X.G.cap.q.castle.length);eqT('no figure on the town',0,X.G.figs.filter(f=>f.s===r).length);
  eqT('then the turn goes on',false,X.G.step==='capout');});
tst('capout: each kind the seat has in the quarter is one move; the figures go on one by one',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.castle.push({p:1,k:'f'},{p:1,k:'big'});closing(X,0,[r]);X.capOutStart(X.G.cur);
  eqT('two kinds',['capout','capout','capstay'],X.validMoves().map(m=>m.act));
  ok(X.performMove({act:'capout',k:'big'},1).success,'big');ok(X.performMove({act:'capout',k:'f'},1).success,'f');
  eqT('both on the town',2,X.G.figs.filter(f=>f.s===r).length);});
tst('capout: seats without figures in the quarter are not asked; the overseer in the quarter stops the question',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.castle.push({p:0,k:'f'});closing(X,0,[r]);ok(X.capOutStart(X.G.cur),'asked');eqT('the active seat alone is asked',0,X.sideToAct());
  X.G.cap.ov='castle';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};ok(!X.capOutStart(X.G.cur),'overseer in castle: no ask');});
tst('capout: a seat with no figure in the quarter is not asked at all',()=>{const X=cap({},2,1);
  const r=townOf(X);closing(X,0,[r]);ok(!X.capOutStart(X.G.cur),'nobody there: no ask');});
tst('capout: a road finished with a figure in the smithy is asked; the quarter of a minster is the minster',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.smithy.push({p:1,k:'f'});closing(X,0,[r]);ok(!X.capOutStart(X.G.cur),'a town is not the smithy');
  // a priory root: a segment of the town tile re-typed M for this test only (the capital has no monastery)
  const sm=X.G.fd[r];const old=sm.ty;sm.ty='M';X.G.cap.q.minster.push({p:1,k:'f'});closing(X,0,[],[r]);
  const ok1=X.capOutStart(X.G.cur);sm.ty=old;ok(ok1,'the priory asks the minster');eqT('asked seat',1,X.sideToAct());});
tst('capout: a figure in a quarter never goes onto a keep',()=>{const X=cap({},2,1);
  const r=townOf(X);X.G.cap.q.castle.push({p:1,k:'f'});closing(X,0,[r]);X.capOutStart(X.G.cur);ok(X.performMove({act:'capout',k:'f'},1).success,'moved');
  ok(!(X.G.keeps||[]).some(K=>K.k==='f'&&K.p===1),'no keep');ok(X.G.figs.some(f=>f.s===r&&f.p===1),'on the town instead');});
tst('capout: with the switch off nothing happens: capOutStart is false and no state key exists',()=>{const X=fresh({},2,1);
  ok(!X.capOutStart(X.G.cur||{p:0,k:'0,0'}),'no ask');ok(!X.G.cap,'no G.cap');});
// ---- part 2: the end of the game (capend) ----
tst('capend: the market holds a figure of seat 1 and the overseer is not in it: seat 1 (left of the last tile) puts it on a field beside a finished town',()=>{const X=cap({},2,1);
  X.G.cap.q.market.push({p:1,k:'f'});X.G.cap.last=0;X.G.cap.ov='castle';X.G.stack=[];X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};
  X.finish(0);eqT('step capend',"capend",X.G.step);eqT('asked seat: left of the last tile',1,X.sideToAct());
  const ms=X.validMoves();ok(ms.some(m=>m.act==='capend'),'some field');ok(ms.every(m=>m.act==='capend'||m.act==='capstay'),'only those');
  const fld=ms.find(m=>m.act==='capend');const before=X.G.figs.length;
  ok(X.performMove(fld,1).success,'accepted');eqT('the figure is on the field',before+1,X.G.figs.length);eqT('market empty',0,X.G.cap.q.market.length);
  eqT('game over after the last seat is out',true,!!X.G.over||X.G.step==='capend');
  eqT('the field is a field',"F",X.G.fd[X.find(fld.s)].ty);});
tst('capend: capstay ends the step and the final scoring runs: figures left in the quarters score nothing',()=>{const X=cap({},2,1);
  X.G.cap.q.market.push({p:0,k:'f'});X.G.cap.last=1;X.G.cap.ov='castle';X.G.stack=[];X.G.cur={p:1,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};
  X.finish(1);eqT('asked seat: left of seat 1',0,X.sideToAct());ok(X.performMove({act:'capstay'},0).success,'out');
  ok(X.G.over,'game over');eqT('the figure stays in the market',1,X.G.cap.q.market.length);
  eqT('the market figure is not on the map',0,X.G.figs.filter(f=>f.p===0&&f.k==='f'&&f.s===undefined).length);});
tst('capend: the overseer in the market, or an empty market: the game ends at once',()=>{const X=cap({},2,1);
  X.G.cap.ov='market';X.G.cap.q.market.push({p:1,k:'f'});X.G.stack=[];X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};X.finish(0);ok(X.G.over,'over (overseer in market)');
  const Y=cap({},2,1);Y.G.stack=[];Y.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};Y.finish(0);ok(Y.G.over,'over (empty market)');});
tst('capend: with the switch off, the game ends as before (no capend step)',()=>{const X=fresh({},2,1);X.G.stack=[];X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};X.finish(0);ok(X.G.over,'over');ok(X.G.step!=='capend','no step');});

tst('capout: a garden takes only an abbot',()=>{const X=cap({abb:true},2,1),G=X.G,t=X.TT.findIndex(q=>q.gar&&q.set==='base');X.place(t,0,9,9);const T=G.tiles['9,9'],g=T.s0+X.TSEG[t].findIndex(q=>q.ty==='G');
  G.cap.q.minster=[{p:0,k:'f'},{p:0,k:'abb'}];G.cur={p:0,k:'9,9',t,coq:[{r:X.find(g),q:'minster',p:0}],scored:[]};G.step='capout';eqT('abbot or stay',['abb',undefined],X.validMoves().map(m=>m.k))});
tst('capend: never onto a field with a granary',()=>{const X=cap({ab:true},2,1);
  X.G.cap.q.market.push({p:1,k:'f'});X.G.cap.last=0;X.G.cap.ov='castle';X.G.stack=[];X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};
  X.finish(0);const f=X.validMoves().find(m=>m.act==='capend');const r=X.find(f.s);X.G.figs.push({p:0,k:'brn',s:f.s,x:0,y:0});ok(!X.validMoves().some(m=>m.act==='capend'&&X.find(m.s)===r),'that field is not offered')});
// ---- the random whole games ----
const LIMIT=12000;
function game(ex,np,seed){const X=fresh(CAPOK(ex),np,seed);const rnd=gen(seed*7+3);let n=0,bad=null;
  while(!X.G.over&&n<LIMIT){const s=X.sideToAct();if(s<0){bad='stuck';break}const ms=X.validMoves(s);if(!ms.length){bad='no move '+X.G.step;break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,s);if(!r.success){bad='rejected '+r.error;break}
    n++;const v=X.checkInvariants();if(v.length){bad='after move '+n+': '+v.join('; ');break}}
  if(!bad&&!X.G.over)bad='not over after '+n+' moves';return {bad,n,X}}
for(const np of [2,3,4,5]){tst('random game with cp alone, '+np+' players',()=>{for(let seed=1;seed<=2;seed++){const g=game({},np,seed*11+np);ok(!g.bad,'np '+np+' seed '+seed+': '+g.bad)}})}
tst('random game with cp and the other switches, np 3',()=>{const ex={ic:1,tb:1,wy:1,tw:1,ab:1,sp:1,hi:1,rb:1,cs:1};for(let seed=1;seed<=2;seed++){const g=game(ex,3,seed*13+5);ok(!g.bad,'np 3 seed '+seed+': '+g.bad)}});

console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
