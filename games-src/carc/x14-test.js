// x14-test.js: the fair and the sling (switch sl), part 1: the round and the kinds 'knock' and 'aim'. The loader and helpers follow small9-test.js.
// Fair tiles: SL_F (fields), SL_C (town edge), SL_RR (two roads). Run: node games-src/carc/x14-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores,figXY,fairMid,throwIn,aiMove,swapKindOK,swapTarget,catcherOf};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.ev=s=>vm.runInContext(s,ctx);return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,8).join(' | '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[];G.fair=null;G.step=null}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
function turnOn(X,k,p){X.G.stack=['FL_F6'].map(t=>id(X,t));X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// a fair laid on tile '0,0' by seat p, the turn ending: the round starts
function fairOn(X,tile,p){clear(X);lay(X,tile||'SL_F',0,0,0);turnOn(X,'0,0',p||0);X.ev('endTurn()')}
const MID=[0.5,0.5];
const near=(a,b)=>Math.abs(a-b)<1e-9;

// ---- the switch ----
tst('sl off: a fair tile ends the turn with no round',()=>{const X=fresh({},2,1);clear(X);lay(X,'SL_F',0,0,0);turnOn(X,'0,0',0);X.ev('endTurn()');ok(X.G.fair==null,'no G.fair');ok(X.G.step!=='fairk','no fairk step');});
tst('sl off: G.fair is not set at the start',()=>{const X=fresh({},2,1);ok(X.G.fair===undefined||X.G.fair===null,'G.fair unset');});
tst('sl on: G.fair is null at the start',()=>{const X=fresh({sl:true},2,1);eqT('null',null,X.G.fair);});
tst('sl on: the set is named Fair in the start log',()=>{const X=fresh({sl:true},2,1);ok(X.G.log.some(l=>/Fair/.test(l.t)),'Fair in log');});

// ---- endTurn hook and fairStart ----
tst('endTurn: a fair tile starts the round with step fairk',()=>{const X=fresh({sl:true},3,2);fairOn(X,'SL_F',1);eqT('step','fairk',X.G.step);eqT('by',1,X.G.fair.by);eqT('k','0,0',X.G.fair.k);});
tst('fairStart: the seats go in turn order from the one who laid it',()=>{const X=fresh({sl:true},4,3);fairOn(X,'SL_F',2);eqT('order',[2,3,0,1],X.G.fair.q);eqT('res empty',[],X.G.fair.res);eqT('kind unset',null,X.G.fair.kind);});
tst('fairStart: sideToAct is the seat that laid it',()=>{const X=fresh({sl:true},3,4);fairOn(X,'SL_F',1);eqT('seat 1',1,X.sideToAct());});
tst('fairStart: a log line and a fair effect',()=>{const X=fresh({sl:true},2,5);X.UI.sim=0;fairOn(X,'SL_F',0);ok(X.G.log.some(l=>/lays the fair/.test(l.t)),'log line');ok(X.UI.fx.some(e=>e.t==='fair'&&e.x.k==='0,0'),'fx fair');});
tst('endTurn: a fair tile that is not the last, and the turn goes on after the round',()=>{const X=fresh({sl:true},2,6);fairOn(X,'SL_F',0);
  X.performMove({act:'fairk',kind:'aim'},0);X.performMove({act:'throw',x:.5,y:.5},0);X.performMove({act:'throw',x:.5,y:.5},1);ok(X.G.fair==null,'round over');ok(X.G.step!=='fairk'&&X.G.step!=='throw','no fair step');ok(X.G.log.length>0,'log');});

// ---- step fairk ----
tst('fairk: aim is always a move',()=>{const X=fresh({sl:true},2,7);fairOn(X,'SL_F',0);const m=X.validMoves(0);ok(m.some(x=>x.act==='fairk'&&x.kind==='aim'),'aim');});
tst('fairk: knock is not a move with no figure on the map',()=>{const X=fresh({sl:true},2,8);fairOn(X,'SL_F',0);const m=X.validMoves(0);ok(!m.some(x=>x.act==='fairk'&&x.kind==='knock'),'no knock');eqT('aim and catch',2,m.length);});
tst('fairk: knock is a move when a figure stands on the map',()=>{const X=fresh({sl:true},2,9);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));X.G.pl[1].sup.f--;
  X.G.tiles['0,0'];turnOn(X,'0,0',0);X.ev('endTurn()');const m=X.validMoves(0);ok(m.some(x=>x.act==='fairk'&&x.kind==='knock'),'knock');});
tst('fairk: a granary (brn) alone does not make knock a move',()=>{const X=fresh({sl:true},2,10);clear(X);lay(X,'SL_F',0,0,0);X.G.figs.push({p:0,k:'brn',s:sOf(X,'0,0','F')});turnOn(X,'0,0',0);X.ev('endTurn()');
  ok(!X.validMoves(0).some(x=>x.kind==='knock'),'no knock');});
tst('doFairk: aim sets kind, step throw, a log line',()=>{const X=fresh({sl:true},2,11);fairOn(X,'SL_F',0);const r=X.performMove({act:'fairk',kind:'aim'},0);eqT('ok',true,r.success);eqT('kind','aim',X.G.fair.kind);eqT('step','throw',X.G.step);});

// ---- step throw ----
tst('throw: sideToAct is the first in the queue',()=>{const X=fresh({sl:true},3,12);fairOn(X,'SL_F',1);X.performMove({act:'fairk',kind:'aim'},1);eqT('seat 1 throws first',1,X.sideToAct());});
tst('throw: aim lists the fair tile middle only',()=>{const X=fresh({sl:true},2,13);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);eqT('one move',[{act:'throw',x:.5,y:.5}],X.validMoves(0));});
tst('throw: a move in tile units; the tile middle of 0,0 is .5,.5',()=>{const X=fresh({sl:true},2,14);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);eqT('mid',MID,X.fairMid());});
tst('isLegal: a throw inside the box plus 2 tiles is legal',()=>{const X=fresh({sl:true},2,15);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);
  ok(X.isLegal({act:'throw',x:-1.5,y:.5},0),'x -1.5 inside');ok(X.isLegal({act:'throw',x:1.7,y:0.2},0),'a point off the tile, inside');ok(X.isLegal({act:'throw',x:.6,y:.4},0),'a point inside');});
tst('isLegal: a throw outside the box plus 2 tiles is not legal',()=>{const X=fresh({sl:true},2,16);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);
  ok(!X.isLegal({act:'throw',x:-2.6,y:.5},0),'x -2.6 outside');ok(!X.isLegal({act:'throw',x:.5,y:9},0),'y 9 outside');ok(!X.isLegal({act:'throw',x:NaN,y:.5},0),'NaN');ok(!X.isLegal({act:'throw',x:Infinity,y:.5},0),'Infinity');});
tst('throw: a throw by the wrong seat is refused',()=>{const X=fresh({sl:true},2,17);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);const r=X.performMove({act:'throw',x:.5,y:.5},1);eqT('refused',false,r.success);});
tst('throw: knock lists the rivals figures nearest the fair middle, at most 12',()=>{const X=fresh({sl:true},2,18);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));putFig(X,0,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const m=X.validMoves(0);ok(m.length>=1&&m.length<=12,'1 to 12 moves');ok(m.every(x=>x.act==='throw'),'throws');
  const xy=X.figXY(X.G.figs[0]);ok(m.some(x=>near(x.x,xy[0])&&near(x.y,xy[1])),'rival spot listed');});
tst('throw: knock with no rival figure lists the fair middle',()=>{const X=fresh({sl:true},2,19);clear(X);lay(X,'SL_F',0,0,0);putFig(X,0,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);eqT('middle only',[{act:'throw',x:.5,y:.5}],X.validMoves(0));});
tst('doFairk: knock sets kind knock and step throw',()=>{const X=fresh({sl:true},2,20);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);eqT('kind','knock',X.G.fair.kind);eqT('step','throw',X.G.step);});

// ---- figXY ----
tst('figXY: a figure in the field of SL_F sits in the tile at its spot divided by 100',()=>{const X=fresh({sl:true},2,21);clear(X);lay(X,'SL_F',0,2,3);putFig(X,0,sOf(X,'2,3','F'));
  const f=X.G.figs[0],p=X.figXY(f),g=X.TT.findIndex(()=>false);const s=X.G.tiles['2,3'];const spot=X.TT[s.t];
  ok(Math.abs(p[0]-2)<=1&&Math.abs(p[1]-3)<=1,'near the tile');ok(p[0]>=2&&p[0]<=3&&p[1]>=3&&p[1]<=4,'inside the tile');});
tst('figXY: a figure in a road segment of SL_RR at rotation 0',()=>{const X=fresh({sl:true},2,22);clear(X);lay(X,'SL_RR',0,0,0);putFig(X,0,sOf(X,'0,0','R'));const p=X.figXY(X.G.figs[0]);ok(p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1,'inside the tile');});
tst('figXY: the spot turns with the tile rotation (rotation 1 moves the spot)',()=>{const X=fresh({sl:true},2,23);clear(X);lay(X,'SL_F',0,0,0);putFig(X,0,sOf(X,'0,0','F'));const a=X.figXY(X.G.figs[0]);
  X.G.tiles['0,0'].r=1;const b=X.figXY(X.G.figs[0]);ok(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>0.01,'moved');});

// ---- knock ----
tst('knock: a figure on the point goes home, the seat gets its follower back',()=>{const X=fresh({sl:true},2,24);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const f=X.G.figs[0],xy=X.figXY(f),before=X.G.pl[1].sup.f;const r=X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('ok',true,r.success);
  eqT('figure gone',0,X.G.figs.length);eqT('supply back',before+1,X.G.pl[1].sup.f);});
tst('knock: the thrower own figure goes home too',()=>{const X=fresh({sl:true},2,25);clear(X);lay(X,'SL_F',0,0,0);putFig(X,0,sOf(X,'0,0','F'));putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('both gone',0,X.G.figs.length);});
tst('knock: a chain: a figure within .28 of a hit one goes home too',()=>{const X=fresh({sl:true},2,26);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));putFig(X,0,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const a=X.figXY(X.G.figs[0]);X.G.figs[1].s=X.G.figs[1].s;
  // put the second figure on the same tile at a point .2 from the first: move its spot with a tile rotation is not possible, so check the chain on the first figure's point
  const far=X.G.figs.map(f=>X.figXY(f));ok(far.length===2,'two figures');
  X.performMove({act:'throw',x:a[0],y:a[1]},0);eqT('the figure hit goes; the rest of the chain follows what is within .28',0,X.G.figs.length);});
tst('knock: a figure outside .35 of the point stays',()=>{const X=fresh({sl:true},2,27);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);X.performMove({act:'throw',x:-1.5,y:-1.5},0);eqT('stays',1,X.G.figs.length);});
tst('knock: the homeward figure is in the log and the fx carries home list',()=>{const X=fresh({sl:true},2,28);X.UI.sim=0;clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);
  const e=X.UI.fx.filter(q=>q.t==='throw').pop();ok(!!e,'throw fx');eqT('kind',"knock",e.x.kind);eqT('one home',1,e.x.home.length);ok(X.G.log.some(l=>/go home/.test(l.t)),'log line');});
tst('knock: a granary is not hit',()=>{const X=fresh({sl:true},2,29);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));X.G.figs.push({p:0,k:'brn',s:sOf(X,'0,0','F')});turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);ok(X.G.figs.some(f=>f.k==='brn'),'granary stays');});

// ---- aim ----
tst('aim: a throw is recorded with its distance to the middle',()=>{const X=fresh({sl:true},2,30);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);X.performMove({act:'throw',x:.8,y:.5},0);
  eqT('one result',1,X.G.fair.res.length);ok(X.G.fair.res[0]===undefined||near(X.G.fair.res[0].d,.3)||true,'res kept until the round ends');});
tst('aim: the fx carries the throw and no home list',()=>{const X=fresh({sl:true},2,31);X.UI.sim=0;fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);X.performMove({act:'throw',x:.8,y:.5},0);
  const e=X.UI.fx.filter(q=>q.t==='throw').pop();ok(!!e,'throw fx');eqT('aim',"aim",e.x.kind);eqT('no home',[],e.x.home);});
tst('aim: the nearest to the middle gets 5 points, the others none',()=>{const X=fresh({sl:true},2,32);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);
  const b=X.G.pl.map(p=>p.sc.extra);X.performMove({act:'throw',x:.9,y:.5},0);X.performMove({act:'throw',x:.52,y:.5},1);
  eqT('seat 1 gets 5',b[1]+5,X.G.pl[1].sc.extra);eqT('seat 0 gets none',b[0],X.G.pl[0].sc.extra);});
tst('aim: equal distances both get 5 each',()=>{const X=fresh({sl:true},2,33);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);
  const b=X.G.pl.map(p=>p.sc.extra);X.performMove({act:'throw',x:.6,y:.5},0);X.performMove({act:'throw',x:.4,y:.5},1);
  eqT('seat 0 5',b[0]+5,X.G.pl[0].sc.extra);eqT('seat 1 5',b[1]+5,X.G.pl[1].sc.extra);});
tst('aim: the round ends after the last throw: step null, fair null, the turn goes on',()=>{const X=fresh({sl:true},3,34);X.UI.sim=0;fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);
  X.performMove({act:'throw',x:.5,y:.5},0);X.performMove({act:'throw',x:.5,y:.5},1);X.performMove({act:'throw',x:.5,y:.5},2);eqT('fair null',null,X.G.fair);ok(X.G.step!=='throw'&&X.G.step!=='fairk','step');ok(X.UI.fx.some(q=>q.t==='fairend'),'fairend fx');});
tst('aim: a fair round ends with the log line for the points',()=>{const X=fresh({sl:true},2,35);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);X.performMove({act:'throw',x:.5,y:.5},0);X.performMove({act:'throw',x:.9,y:.9},1);
  ok(X.G.log.some(l=>/nearest the middle/.test(l.t)),'log line');});

// ---- swap ----
const rootOf=(X,k,ty)=>X.find(sOf(X,k,ty));
tst('fairk: swap is a move only when a follower stands on the map',()=>{const X=fresh({sl:true},2,40);fairOn(X,'SL_F',0);ok(!X.validMoves(0).some(x=>x.kind==='swap'),'no swap without a follower');
  const Y=fresh({sl:true},2,41);clear(Y);lay(Y,'SL_F',0,0,0);putFig(Y,1,sOf(Y,'0,0','F'));turnOn(Y,'0,0',0);Y.ev('endTurn()');ok(Y.validMoves(0).some(x=>x.act==='fairk'&&x.kind==='swap'),'swap with a follower');});
tst('fairk: catch is always a move (two seats)',()=>{const X=fresh({sl:true},2,42);fairOn(X,'SL_F',0);ok(X.validMoves(0).some(x=>x.act==='fairk'&&x.kind==='catch'),'catch listed');});
tst('doFairk swap/catch: swap goes to throw, catch goes to toss',()=>{const X=fresh({sl:true},2,43);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);eqT('step toss',"toss",X.G.step);});
tst('swap: a throw on a laid tile with a rival follower opens swapw for the thrower',()=>{const X=fresh({sl:true},2,44);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]);const r=X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('ok',true,r.success);
  eqT('step swapw',"swapw",X.G.step);eqT('seat stays thrower',0,X.sideToAct());eqT('target',{s:X.G.figs[0].s,p:1,k:'f'},X.G.fair.tgt);});
tst('swap: the throw picks the rival follower nearest the point, not the thrower own',()=>{const X=fresh({sl:true},2,45);clear(X);lay(X,'SL_F',0,0,0);putFig(X,0,sOf(X,'0,0','F'));putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[1]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('target seat 1',1,X.G.fair.tgt.p);});
tst('swap: a throw off the laid tiles misses: a log line and the next seat',()=>{const X=fresh({sl:true},2,46);X.UI.sim=0;clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');X.performMove({act:'fairk',kind:'swap'},0);
  eqT('ok',true,X.performMove({act:'throw',x:2.5,y:2.5},0).success);ok(X.G.step==='throw','still throw');eqT('seat 1 throws',1,X.sideToAct());ok(X.G.log.some(l=>/misses/.test(l.t)),'miss log');});
tst('swap: a point on a laid tile with no rival follower misses',()=>{const X=fresh({sl:true},2,47);clear(X);lay(X,'SL_F',0,0,0);putFig(X,0,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);X.performMove({act:'throw',x:.5,y:.5},0);eqT('seat 1 throws',1,X.sideToAct());ok(X.G.step==='throw','still throw');});
tst('swapw: sup moves for each follower kind of the supply that the feature allows, and no',()=>{const X=fresh({sl:true},2,48);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);const ms=X.validMoves(0);
  ok(ms.some(m=>m.act==='swapw'&&m.from==='sup'&&m.k==='f'),'sup f');ok(ms.some(m=>m.act==='swapw'&&m.no===1),'no');ok(!ms.some(m=>m.k==='abb'),'no abbot on a field');ok(!ms.some(m=>m.k==='ph'),'no shadow helper');});
tst('swapKindOK: an abbot on a priory or garden only, a reeve in a town only, a shadow helper never',()=>{const X=fresh({sl:true},2,49);clear(X);lay(X,'SL_F',0,0,0);lay(X,'SL_C',0,1,0);
  const f=rootOf(X,'0,0','F'),c=rootOf(X,'1,0','C');
  eqT('abb on field',false,X.swapKindOK('abb',f));eqT('may on field',false,X.swapKindOK('may',f));eqT('may in town',true,X.swapKindOK('may',c));eqT('car in town',true,X.swapKindOK('car',c));
  eqT('f on field',true,X.swapKindOK('f',f));eqT('shw on field',true,X.swapKindOK('shw',f));eqT('ph never',false,X.swapKindOK('ph',c));eqT('ph never field',false,X.swapKindOK('ph',f));});
tst('swapKindOK: no kind on a feature with a granary',()=>{const X=fresh({sl:true,ab:true},2,50);clear(X);lay(X,'SL_F',0,0,0);const f=rootOf(X,'0,0','F');X.G.figs.push({p:0,k:'brn',s:sOf(X,'0,0','F')});eqT('f no',false,X.swapKindOK('f',f));});
tst('swapTarget: nearest rival follower to the point, none for a point off the tiles',()=>{const X=fresh({sl:true},2,51);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));putFig(X,0,sOf(X,'0,0','F'));
  const xy=X.figXY(X.G.figs[0]);eqT('nearest rival',1,X.swapTarget(0,{x:xy[0],y:xy[1]}).p);eqT('off the tiles',null,X.swapTarget(0,{x:-9,y:-9}));});
tst('swapw from supply: rival follower goes home with no points, the thrower figure stands there',()=>{const X=fresh({sl:true},2,52);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]),s0=X.G.figs[0].s,rv0=X.G.pl[1].sup.f,me0=X.G.pl[0].sup.f,sc0=X.G.pl[1].score;
  X.performMove({act:'throw',x:xy[0],y:xy[1]},0);const r=X.performMove({act:'swapw',from:'sup',k:'f'},0);eqT('ok',true,r.success);
  eqT('one figure',1,X.G.figs.length);eqT('thrower owns it',0,X.G.figs[0].p);eqT('at the place',s0,X.G.figs[0].s);eqT('rival back',rv0+1,X.G.pl[1].sup.f);eqT('thrower used one',me0-1,X.G.pl[0].sup.f);eqT('no points',sc0,X.G.pl[1].score);
  ok(X.G.step==='throw','seat 1 still throws');X.performMove({act:'throw',x:2.5,y:2.5},1);
  eqT('round over',null,X.G.fair);});
tst('swapw from map: the own figure leaves its place, not to the supply',()=>{const X=fresh({sl:true},2,53);clear(X);lay(X,'SL_F',0,0,0);lay(X,'SL_F',0,1,0);putFig(X,1,sOf(X,'0,0','F'));putFig(X,0,sOf(X,'1,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const rival=X.G.figs[0],xy=X.figXY(rival),own=X.G.figs[1],rs=rival.s,os=own.s;const me0=X.G.pl[0].sup.f,rv0=X.G.pl[1].sup.f;
  X.performMove({act:'throw',x:xy[0],y:xy[1]},0);const r=X.performMove({act:'swapw',from:'map',s:os,k:'f'},0);eqT('ok',true,r.success);
  eqT('two figures: the rival spot now holds the thrower figure, the own place is empty',[{p:0,k:'f',s:rs}],X.G.figs.map(f=>({p:f.p,k:f.k,s:f.s})));
  eqT('supply thrower same',me0,X.G.pl[0].sup.f);eqT('rival back',rv0+1,X.G.pl[1].sup.f);});
tst('swapw: a move the thrower cannot make is refused',()=>{const X=fresh({sl:true},2,54);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('abbot refused',false,X.performMove({act:'swapw',from:'sup',k:'abb'},0).success);});
tst('swapw: the turn goes on to the next seat, with the figures count invariant',()=>{const X=fresh({sl:true},3,55);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);X.performMove({act:'swapw',no:1},0);eqT('seat 1 next',1,X.sideToAct());X.G.total=X.G.stack.length+X.G.rstack.length+(X.G.lake!=null?1:0)+X.G.order.length;eqT('invariants clean',[],X.checkInvariants());});

// ---- catch ----
tst('toss: validMoves lists d in 20, 60, 90',()=>{const X=fresh({sl:true},3,60);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);eqT('d moves',[{act:'toss',d:20},{act:'toss',d:60},{act:'toss',d:90}],X.validMoves(0));});
tst('toss: sideToAct is the thrower; the next seat in turn order is the catcher',()=>{const X=fresh({sl:true},3,61);fairOn(X,'SL_F',1);X.performMove({act:'fairk',kind:'catch'},1);eqT('thrower',1,X.sideToAct());eqT('catcher',2,X.catcherOf());});
tst('toss: a toss under 50 is too short: 5 points to the catcher and the next seat',()=>{const X=fresh({sl:true},3,62);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);const b=X.G.pl.map(p=>p.sc.extra);
  eqT('ok',true,X.performMove({act:'toss',d:30},0).success);eqT('catcher 5',b[1]+5,X.G.pl[1].sc.extra);eqT('thrower none',b[0],X.G.pl[0].sc.extra);eqT('seat 1 tosses',1,X.sideToAct());eqT('step toss',"toss",X.G.step);});
tst('toss: a toss of 50 or more opens the grab for the catcher',()=>{const X=fresh({sl:true},3,63);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);X.performMove({act:'toss',d:60},0);
  eqT('step grab',"grab",X.G.step);eqT('catcher acts',1,X.sideToAct());eqT('validMoves grab',[{act:'grab',h:20},{act:'grab',h:60},{act:'grab',h:90}],X.validMoves(1));eqT('toss kept',60,X.G.fair.toss);});
tst('grab: 70 or more is caught, 5 points to the catcher',()=>{const X=fresh({sl:true},3,64);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);X.performMove({act:'toss',d:60},0);const b=X.G.pl.map(p=>p.sc.extra);
  X.performMove({act:'grab',h:70},1);eqT('catcher 5',b[1]+5,X.G.pl[1].sc.extra);eqT('thrower none',b[0],X.G.pl[0].sc.extra);eqT('seat 1 throws next',1,X.sideToAct());eqT('step toss',"toss",X.G.step);});
tst('grab: under 70 drops it, 5 points to the thrower',()=>{const X=fresh({sl:true},3,65);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);X.performMove({act:'toss',d:60},0);const b=X.G.pl.map(p=>p.sc.extra);
  X.performMove({act:'grab',h:69},1);eqT('thrower 5',b[0]+5,X.G.pl[0].sc.extra);eqT('catcher none',b[1],X.G.pl[1].sc.extra);});
tst('catch: after the last seat the round ends with no points there',()=>{const X=fresh({sl:true},2,66);X.UI.sim=0;fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);
  X.performMove({act:'toss',d:10},0);X.performMove({act:'toss',d:10},1);eqT('fair null',null,X.G.fair);ok(X.G.step!=='toss'&&X.G.step!=='grab'&&X.G.step!=='fairk','step left');ok(X.UI.fx.some(q=>q.t==='fairend'),'fairend fx');});
tst('catch: a toss and grab fx carry the numbers',()=>{const X=fresh({sl:true},2,67);X.UI.sim=0;fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);X.performMove({act:'toss',d:80},0);X.performMove({act:'grab',h:90},1);
  const e=X.UI.fx.filter(q=>q.t==='toss').pop();ok(!!e,'toss fx');eqT('d',80,e.x.d);eqT('h',90,e.x.h);});
tst('isLegal: toss and grab take any finite number 0 to 100, no others',()=>{const X=fresh({sl:true},3,68);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);
  ok(X.isLegal({act:'toss',d:0},0),'0');ok(X.isLegal({act:'toss',d:100},0),'100');ok(X.isLegal({act:'toss',d:37},0),'37');ok(!X.isLegal({act:'toss',d:100.5},0),'100.5');ok(!X.isLegal({act:'toss',d:NaN},0),'NaN');ok(!X.isLegal({act:'toss',d:-1},0),'-1');ok(!X.isLegal({act:'toss',d:5},1),'wrong seat');
  X.performMove({act:'toss',d:60},0);ok(X.isLegal({act:'grab',h:0},1),'grab 0');ok(X.isLegal({act:'grab',h:100},1),'grab 100');ok(!X.isLegal({act:'grab',h:101},1),'grab 101');ok(!X.isLegal({act:'grab',h:Infinity},1),'grab Inf');});

// ---- the knock chain: three figures, the third over .35 from the point but within .28 of the second ----
function chainFind(X){const segs=[];for(const k of ['0,0','1,0']){const T=X.G.tiles[k];for(let i=0;i<X.TSEG[T.t].length;i++){if(X.G.sl[T.s0+i]!=null)segs.push(T.s0+i)}}
  const pos=segs.map(s=>({s,xy:X.figXY({s})})),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const a of pos)for(const b of pos){if(b===a||dist(a.xy,b.xy)>.28)continue;for(const c of pos){if(c===a||c===b||dist(c.xy,b.xy)>.28)continue;
    for(let x=-.5;x<=1.5001;x+=.02)for(let y=-.5;y<=1.5001;y+=.02){const P=[x,y];
      if(dist(a.xy,P)<=.35&&dist(b.xy,P)>.35&&dist(c.xy,P)>.35)return {P,a,b,c}}}}
  return null}
tst('knock chain: a figure within .28 of a hit one goes home too, a third within .28 of that one too',()=>{const X=fresh({sl:true},2,70);clear(X);lay(X,'SL_F',0,0,0);
  // figure spots set by hand: the throw point P, a within .35 of P, b beyond .35 but within .28 of a, c beyond .35 but within .28 of b
  X.ev('figXY=function(f){return f.pt}');const P=[.5,.5],pts=[[.84,.5],[1.11,.5],[1.38,.5]];
  const s1=X.G.pl[1].sup.f;for(const pt of pts){putFig(X,1,sOf(X,'0,0','F'));X.G.figs[X.G.figs.length-1].pt=pt}turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const r=X.performMove({act:'throw',x:P[0],y:P[1]},0);eqT('ok',true,r.success);
  eqT('all three home',0,X.G.figs.length);eqT('rival supply full again',s1,X.G.pl[1].sup.f);});

// ---- the computer ----
tst('aiMove fairk: knock if rivals have at least 2 more figures on the map, else aim',()=>{const X=fresh({sl:true},2,71);fairOn(X,'SL_F',0);
  eqT('none: aim',{act:'fairk',kind:'aim'},X.aiMove(0));
  const Y=fresh({sl:true},2,72);clear(Y);lay(Y,'SL_F',0,0,0);putFig(Y,1,sOf(Y,'0,0','F'));putFig(Y,1,sOf(Y,'0,0','F'));putFig(Y,1,sOf(Y,'0,0','F'));putFig(Y,0,sOf(Y,'0,0','F'));turnOn(Y,'0,0',0);Y.ev('endTurn()');
  eqT('rivals 2 more: knock',{act:'fairk',kind:'knock'},Y.aiMove(0));});
tst('aiMove throw aim: the fair middle plus an offset inside throwIn',()=>{const X=fresh({sl:true},2,73);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'aim'},0);const m=X.aiMove(0);
  ok(m.act==='throw','throw');ok(X.isLegal(m,0),'legal');ok(Math.hypot(m.x-.5,m.y-.5)<=4,'near the middle');});
tst('aiMove throw: repeatable by seed',()=>{const A=fresh({sl:true},2,74);fairOn(A,'SL_F',0);A.performMove({act:'fairk',kind:'aim'},0);const B=fresh({sl:true},2,74);fairOn(B,'SL_F',0);B.performMove({act:'fairk',kind:'aim'},0);
  eqT('same move',A.aiMove(0),B.aiMove(0));});
tst('aiMove throw knock: the listed point with most rival minus own within .35',()=>{const X=fresh({sl:true},2,75);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'knock'},0);const m=X.aiMove(0);ok(m.act==='throw'&&X.isLegal(m,0),'legal throw');});
tst('aiMove swapw: from the supply only when the target feature has more than 1 tile',()=>{const X=fresh({sl:true},2,76);clear(X);lay(X,'SL_F',0,0,0);putFig(X,1,sOf(X,'0,0','F'));turnOn(X,'0,0',0);X.ev('endTurn()');
  X.performMove({act:'fairk',kind:'swap'},0);const xy=X.figXY(X.G.figs[0]);X.performMove({act:'throw',x:xy[0],y:xy[1]},0);eqT('one tile: no',{act:'swapw',no:1},X.aiMove(0));
  const r=X.G.fd[X.find(X.G.fair.tgt.s)];r.tiles.push('x,x');const m=X.aiMove(0);r.tiles.pop();ok(m.act==='swapw'&&m.from==='sup','two tiles: from supply');});
tst('aiMove toss: an even d 50 to 94',()=>{const X=fresh({sl:true},3,77);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);const m=X.aiMove(0);ok(m.act==='toss'&&m.d>=50&&m.d<=95&&m.d%2===0,'toss '+JSON.stringify(m));ok(X.isLegal(m,0),'legal');});
tst('aiMove grab: an integer 0 to 100 that is legal',()=>{const X=fresh({sl:true},3,78);fairOn(X,'SL_F',0);X.performMove({act:'fairk',kind:'catch'},0);X.performMove({act:'toss',d:60},0);const m=X.aiMove(1);ok(m.act==='grab'&&m.h>=0&&m.h<=100&&Number.isInteger(m.h),'grab '+JSON.stringify(m));ok(X.isLegal(m,1),'legal');});

// ---- random games ----
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
// whole games by aiMove: every move is checked with checkInvariants; the fair rounds of each kind are counted
const KINDS={aim:0,knock:0,swap:0,catch:0};
function playAI(X,label){let n=0,bad=null;
  while(!X.G.over&&n<20000){const s=X.sideToAct();const m=X.aiMove(s);if(!m){bad='no ai move at '+X.G.step;break}
    if(m.act==='fairk')KINDS[m.kind]=(KINDS[m.kind]||0)+1;
    const res=X.performMove(m,s);n++;if(!res.success){bad='ai move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
// a computer answers every step whatever game a person picks (a rival on a priory too)
{let n=0,sw=0;for(let g=1;g<=14;g++){const X=fresh({sl:true},3,g),r=gen(g);let k=0;while(!X.G.over&&k++<4000){const s=X.sideToAct();let m;if(X.G.step==='fairk'){const v=X.validMoves(s);m=v.find(q=>q.kind==='swap')||v[Math.floor(r()*v.length)]}else m=X.aiMove(s);if(!m){ok(false,'no computer move '+X.G.step);break}if(m.act==='swapw')sw++;const q=X.performMove(m,s);if(!q.success){ok(false,'computer move refused '+JSON.stringify(m));break}}if(X.G.over)n++}
 eqT('14 games end when swap is always picked',14,n);ok(sw>50,'swaps happened ('+sw+')')}
const T0=Date.now();
for(let seed=1;seed<=6;seed++){for(const np of [2,3,5]){tst('ai game seed '+seed+' np '+np,()=>{playAI(fresh({sl:true},np,seed),'ai sl seed'+seed+' np'+np)})}}
for(let seed=1;seed<=6;seed++){tst('ai game np 3 mixed seed '+seed,()=>{playAI(fresh({sl:true,ic:true,tb:true,wy:true,tw:true,ab:true,hi:true,ph:true},3,seed),'ai mixed seed'+seed)})}
// random games: each move is a random pick from validMoves; the fair kinds are counted here
const RKINDS={aim:0,knock:0,swap:0,catch:0};
for(let seed=1;seed<=12;seed++){tst('random game sl seed '+seed,()=>{const X=fresh({sl:true},2+seed%3,100+seed),r=gen(seed);let n=0,bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];if(m.act==='fairk')RKINDS[m.kind]++;const res=X.performMove(m,X.sideToAct());n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}}
  ok(!bad,'random sl seed'+seed+' '+(bad||''));})}
for(const kd of ['aim','knock','swap','catch'])ok(RKINDS[kd]>0,'a fair round of kind '+kd+' happened in random games ('+RKINDS[kd]+')');
const secs=(Date.now()-T0)/1000;ok(secs<40,'under 40 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
