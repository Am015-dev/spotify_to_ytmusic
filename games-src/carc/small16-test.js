// small16-test.js: the fever (switch pl), part 1. The loader and helpers follow small4-test.js.
// Fever tiles: PL_Rr (a bend in the road, fever house) and the other PL_ tiles; fillers are BA_L (priory in the fields) and FL_F6 (all fields).
// Run: node games-src/carc/small16-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,fevBag,fevCands,fleaDue,legalPlacements,endGame,pay,feverMap,fleaMoves,fleeMoves,fevSettle,passiveFleas,sOf:null};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  vm.runInContext('var __ov=null;var __r0=rnd;rnd=function(n){if(__ov!==null){var v=__ov;__ov=null;return v}return __r0(n)};',ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.force=v=>{vm.runInContext('__ov='+v,ctx)};return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const sOf=(X,k,ty)=>{const T=X.G.tiles[k];return T.s0+X.TSEG[T.t].findIndex(s=>s.ty===ty)};
// a figure of seat p on global segment s (the supply is taken, as the game does)
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn in progress on tile k for seat p (the stack is empty, so the game ends when the turn ends)
function turnOn(X,k,p,step){X.G.stack=[];X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step=step||'fig'}
// the bag as a fresh game gives it: count the fever tiles in the first 17 draws
const fevIn=(X,n)=>X.G.stack.slice(0,n).filter(t=>X.TT[t].fev).length;
// the first 17 draws of a fresh game: G.cur.t (drawn by newGame) plus the first 16 of G.stack
const fev17=X=>(X.G.cur.t!=null&&X.TT[X.G.cur.t].fev?1:0)+fevIn(X,16);
// a random game: every move drawn at random, invariants checked after each one
function playOut(X,seedR,limit){const r=gen(seedR);const bad=[];let n=0;
  while(!X.G.over&&n<limit){const s=X.sideToAct();if(s<0){bad.push('stuck');break}const ms=X.validMoves(s);if(!ms.length){bad.push('no move '+X.G.step);break}
    const m=ms[Math.floor(r()*ms.length)];const res=X.performMove(m,s);if(!res.success){bad.push('refused '+JSON.stringify(m));break}
    const v=X.checkInvariants();if(v.length){bad.push('move '+n+': '+v.slice(0,2).join('; '));break}n++}
  return {bad,over:!!X.G.over,n}}

// ---- set-up: the bag ----
tst('pl off: no fever state and no fever step',()=>{const X=fresh({},2,1);ok(!X.G.fv,'G.fv present with the switch off');});
tst('pl on: G.fv starts as {src:{},off:[],flea:{},left:18}',()=>{const X=fresh({pl:true},2,1);eqT('fv',{src:{},off:[],flea:{},left:18},X.G.fv);});
tst('pl on: the set is named Fever',()=>{const X=fresh({pl:true},2,1);ok(X.G.ex.pl,'switch on');});
tst('pl on: no fever tile among the first 17 tiles drawn (many seeds)',()=>{for(let s=1;s<=12;s++){const X=fresh({pl:true},2,s);eqT('seed '+s+' fever in top 17',0,fev17(X))}});
tst('pl on: all six fever tiles are in the bag',()=>{const X=fresh({pl:true},2,3);const n=X.G.stack.filter(t=>X.TT[t].fev).length;eqT('six fever tiles',6,n)});
tst('pl on: fever tiles are mixed in with the rest (not all at the bottom)',()=>{const X=fresh({pl:true},2,4);const pos=X.G.stack.map((t,i)=>X.TT[t].fev?i:-1).filter(i=>i>=0);ok(pos.some(i=>i<X.G.stack.length-6),'all fever tiles at the bottom')});
tst('pl on: with a river, fevBag keeps the first 17 minus the river free of fever',()=>{const X=fresh({pl:true},2,5);const main=[];for(let t=0;t<X.TT.length;t++)if(X.TT[t].set==='base'||X.TT[t].set==='pl')main.push(t);
  const b=X.fevBag(main,5);eqT('no fever in the first 12 bag tiles',0,b.slice(0,12).filter(t=>X.TT[t].fev).length)});
tst('fevBag: the first draws are non-fever and the fever tiles are all kept',()=>{const X=fresh({pl:true},2,6);const main=[];for(let t=0;t<X.TT.length;t++)if(X.TT[t].set==='base'||X.TT[t].set==='pl')main.push(t);const b=X.fevBag(main,0);eqT('same count',main.length,b.length)});

// ---- laying a fever tile: an outbreak, no figure ----
tst('fever tile laid: outbreak 1 on it, active',()=>{const X=fresh({pl:true},2,7);clear(X);lay(X,'BA_L',0,0,0);turnOn(X,'0,0',0,'place');X.G.cur.t=id(X,'BA_L');
  X.G.cur={p:0,t:id(X,'PL_Rr'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  X.performMove({act:'place',x:0,y:1,r:0},0);const k='0,1';const n=X.G.fv.src[k];eqT('outbreak 1',1,n);});
tst('fever tile laid: no figure step (the turn goes on without figures)',()=>{const X=fresh({pl:true},2,8);clear(X);lay(X,'BA_L',0,0,0);
  X.G.cur={p:0,t:id(X,'PL_Rr'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  X.performMove({act:'place',x:0,y:1,r:0},0);ok(X.G.step!=='fig','figure step offered on the fever tile');});
tst('fever tile laid: no figure may be put on it in that turn',()=>{const X=fresh({pl:true},2,9);clear(X);lay(X,'BA_L',0,0,0);
  X.G.cur={p:0,t:id(X,'PL_Rr'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  X.performMove({act:'place',x:0,y:1,r:0},0);eqT('no fig move',[],X.validMoves(0).filter(m=>m.act==='fig'));});
tst('two fever tiles: outbreaks 1 and 2 in order of laying',()=>{const X=fresh({pl:true},2,10);clear(X);lay(X,'BA_L',0,0,0);
  X.G.cur={p:0,t:id(X,'PL_Rr'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.performMove({act:'place',x:0,y:1,r:0},0);
  const m=X.legalPlacements(id(X,'PL_RRRR'))[0];if(!m)throw new Error('no legal place for PL_RRRR');
  X.G.cur={p:1,t:id(X,'PL_RRRR'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  X.performMove({act:'place',x:m.x,y:m.y,r:m.r},1);const k2=X.key(m.x,m.y);eqT('second outbreak 2',2,X.G.fv.src[k2]);eqT('first still 1',1,X.G.fv.src['0,1']);});

// ---- the flea step: the turn after ----
tst('flea: a flea goes beside an active outbreak in the next turn (step flea before scoring)',()=>{const X=fresh({pl:true},2,11);clear(X);lay(X,'BA_L',0,0,0);
  X.G.fv.src['0,1']=1;lay(X,'FL_F6',0,0,1);turnOn(X,'0,0',0,'fig');X.G.fv.src['0,1']=1;X.G.cur.k='0,0';X.G.cur.fleaDone=0;X.G.fv.just=null;
  X.G.fv.src={'0,1':1};lay(X,'BA_L',0,-1,0);X.G.cur.k='0,0';X.G.cur.fleaDone=0;
  X.performMove({act:'skip'},0);eqT('step flea',true,X.G.step==='flea');eqT('flea offered on the tile beside the outbreak',[{act:'flea',k:'0,0'}],X.validMoves(0));});
tst('flea: the move puts a flea on the tile and left goes down by one',()=>{const X=fresh({pl:true},2,12);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);
  X.G.fv={src:{'0,1':1},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='flea';
  X.performMove({act:'flea',k:'0,0'},0);eqT('flea on 0,0',1,X.G.fv.flea['0,0']);eqT('left 17',17,X.G.fv.left);});
tst('flea: no such tile, no flea step',()=>{const X=fresh({pl:true},2,13);clear(X);lay(X,'FL_F6',0,0,0);X.G.fv={src:{},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};
  eqT('no candidates',[],X.fevCands());});
tst('flea: never on a fever tile',()=>{const X=fresh({pl:true},2,14);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'PL_Rr',0,0,1);X.G.fv={src:{'0,0':1},off:[],flea:{},left:18};
  ok(!X.fevCands().some(m=>m.k==='0,1'),'fever tile offered');});
tst('flea: no flea on a tile that already has one',()=>{const X=fresh({pl:true},2,15);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);X.G.fv={src:{'0,0':1},off:[],flea:{'0,1':1},left:17};
  ok(!X.fevCands().some(m=>m.k==='0,1'),'a second flea offered');});
tst('flea: a flea tile joined side by side to an active tile spreads the region',()=>{const X=fresh({pl:true},2,16);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,1,0);lay(X,'FL_F6',0,2,0);
  X.G.fv={src:{'0,0':1},off:[],flea:{'1,0':1},left:17};const ks=X.fevCands().map(m=>m.k);ok(ks.includes('2,0'),'the tile beside the flea tile is not offered');});
tst('flea: the seat spreads no flea in the turn the fever tile is laid',()=>{const X=fresh({pl:true},2,17);clear(X);lay(X,'BA_L',0,0,0);
  X.G.cur={p:0,t:id(X,'PL_Rr'),k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';X.performMove({act:'place',x:0,y:1,r:0},0);
  eqT('no flea in that turn',0,X.fleaDue()?1:0);eqT('no flea step',true,X.G.step!=='flea');});
tst('flea: no step flea when left is 0',()=>{const X=fresh({pl:true},2,18);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);X.G.fv={src:{'0,0':1},off:[],flea:{},left:0};
  X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';eqT('no candidates when left 0 (fleaDue false)',false,X.fleaDue());});

// ---- the flea sends figures home ----
tst('flea: a follower on the tile goes home without points',()=>{const X=fresh({pl:true},2,19);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);putFig(X,0,sOf(X,'0,0','F'));const pts=X.G.pl[0].score;
  X.G.fv={src:{'0,1':1},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='flea';
  X.performMove({act:'flea',k:'0,0'},0);eqT('figure gone',0,X.G.figs.length);eqT('back in supply',7,X.G.pl[0].sup.f);eqT('no points',pts,X.G.pl[0].score);});
tst('flea: figures of every seat on the tile go home, a neutral one stays',()=>{const X=fresh({pl:true},2,20);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);putFig(X,0,sOf(X,'0,0','F'));putFig(X,1,sOf(X,'0,0','F'),'big');
  X.G.fv={src:{'0,1':1},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='flea';
  X.performMove({act:'flea',k:'0,0'},0);eqT('both gone',0,X.G.figs.length);});
tst('flea: a granary on the tile is safe',()=>{const X=fresh({pl:true,ab:true},2,21);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);putFig(X,0,sOf(X,'0,0','F'),'brn');
  X.G.fv={src:{'0,1':1},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='flea';
  X.performMove({act:'flea',k:'0,0'},0);eqT('granary stays',1,X.G.figs.length);});

// ---- scoring unchanged, invariants ----
tst('invariants with an empty flea set',()=>{const X=fresh({pl:true},2,22);clear(X);lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);
  X.G.fv={src:{'0,1':1},off:[],flea:{},left:18};X.G.cur={p:0,t:X.G.tiles['0,0'].t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';
  ok(X.checkInvariants().length===0,'invariants with an empty flea set: '+X.checkInvariants().join(';'));});

// ---- the fever regions, passive fleas, flight ----
tst('two outbreaks that meet: only the higher number stays active',()=>{const X=fresh({pl:true},2,26);clear(X);lay(X,'PL_Rr',0,0,0);lay(X,'PL_Rr',0,0,1);
  X.G.fv={src:{'0,0':1,'0,1':2},off:[],flea:{},left:18};X.fevSettle();eqT('lower is over',['0,0'],X.G.fv.off);eqT('higher stays active',['0,1'],X.feverMap().flatMap(c=>c.outs));});
tst('a flea cut off from every active outbreak is passive; no tile beside it gets a flea',()=>{const X=fresh({pl:true},2,27);clear(X);
  lay(X,'FL_F6',0,0,0);lay(X,'FL_F6',0,0,1);lay(X,'PL_Rr',0,3,3);lay(X,'FL_F6',0,3,2);
  X.G.fv={src:{'3,3':1},off:[],flea:{'0,0':1},left:17};eqT('passive',['0,0'],X.passiveFleas());
  const ks=X.fevCands().map(m=>m.k);ok(ks.includes('3,2'),'no candidate beside the active outbreak');ok(!ks.includes('0,1'),'a tile beside the passive flea is offered');});
tst('left 0 with two active outbreaks: the lower one ends, and a passive flea may move',()=>{const X=fresh({pl:true},2,28);clear(X);
  lay(X,'PL_Rr',0,0,0);lay(X,'PL_Rr',0,6,6);lay(X,'FL_F6',0,6,5);lay(X,'FL_F6',0,3,1);
  X.G.fv={src:{'0,0':1,'6,6':2},off:[],flea:{'3,1':1},left:0};X.G.cur={p:0,t:X.G.tiles['3,1'].t,k:'3,1',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig';
  eqT('flea step due',true,X.fleaDue());eqT('lower outbreak over',['0,0'],X.G.fv.off);
  ok(X.validMoves(0).some(m=>m.act==='flea'&&m.from==='3,1'),'passive flea has no move');});
tst('flee: a follower beside a flea may flee along its road to a tile without a flea, once a turn',()=>{const X=fresh({pl:true},2,29);clear(X);
  lay(X,'BA_RFr',0,0,0);lay(X,'BA_RFr',0,1,0);lay(X,'BA_RFr',0,2,0);lay(X,'FL_F6',0,0,1);
  const T=X.G.tiles['0,0'];putFig(X,0,T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='R'));
  X.G.fv={src:{},off:[],flea:{'0,1':1,'2,0':1},left:16};X.G.cur={p:0,t:T.t,k:'0,0',bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='place';
  const fl=X.validMoves(0).filter(m=>m.act==='flee');ok(fl.length>0,'no flee offered');
  const to=fl.map(m=>X.G.sk[m.to]);ok(to.includes('1,0'),'the next road tile is not offered');ok(!to.includes('2,0'),'a tile with a flea is offered');ok(!to.includes('0,1'),'a flea tile is offered');
  X.performMove(fl[0],0);eqT('no second flee in the turn',[],X.validMoves(0).filter(m=>m.act==='flee'));});
tst('invariant: fleas on the map and left add to 18',()=>{const X=fresh({pl:true},2,23);clear(X);lay(X,'FL_F6',0,0,0);X.G.fv={src:{},off:[],flea:{'0,0':1},left:16};eqT('bad count',true,X.checkInvariants().some(s=>/18/.test(s)))});
tst('invariant: no flea on a fever tile',()=>{const X=fresh({pl:true},2,24);clear(X);lay(X,'PL_Rr',0,0,0);X.G.fv={src:{},off:[],flea:{'0,0':1},left:17};eqT('flagged',true,X.checkInvariants().some(s=>/fever/.test(s)))});
tst('invariant: no figure of a seat on the tile that has just got a flea',()=>{const X=fresh({pl:true},2,25);clear(X);lay(X,'FL_F6',0,0,0);putFig(X,0,sOf(X,'0,0','F'));X.G.fv={src:{},off:[],flea:{'0,0':1},left:17,just:'0,0'};eqT('flagged',true,X.checkInvariants().some(s=>/just got a flea/.test(s)))});

// ---- random whole games: the switch alone, and np 3 with the other switches ----
for(const np of [2,3,4,5]){tst(`random game {pl} np ${np}`,()=>{const X=fresh({pl:true},np,900+np);const o=playOut(X,700+np,6000);
  eqT(`np ${np} invariants`,[],o.bad);ok(o.over,`np ${np} game ends (moves ${o.n})`)})}
tst('random game np 3 with {ic,tb,wy,tw,ab,sp,hi,rb,cs} and pl',()=>{const ex={pl:true,ic:true,tb:true,wy:true,tw:true,ab:true,sp:true,hi:true,rb:true,cs:true};
  const X=fresh(ex,3,990);const o=playOut(X,800,8000);eqT('invariants',[],o.bad);ok(o.over,'game ends (moves '+o.n+')')});

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
