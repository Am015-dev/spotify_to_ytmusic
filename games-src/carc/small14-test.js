// small14-test.js: the abbeys (switches mo and m2). The loader and helpers follow small9-test.js.
// Abbey tiles: MO_F, MO_F2, MO_R, MO_C, MO_Rr, MO_F3 (set mo); M2_F, M2_R, M2_R2, M2_CFc, M2_RFR, M2_F2 (set m2). FL_F6 is all fields, no monastery.
// Run: node games-src/carc/small14-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,find,figsIn,figMoves,place,TT,TSEG,SIDESEG,key,P,unkey,DX,DY,isLegal,finalScores};';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);
  const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});X.ev=s=>vm.runInContext(s,ctx);return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const eqT=(n,e,g)=>ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g));
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,8).join(' | '))}};
const id=(X,s)=>{const i=X.TT.findIndex(t=>t.id===s);if(i<0)throw new Error('no tile '+s);return i};
// a board with nothing on it
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];
  G.total=G.stack.length+G.rstack.length+(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[]}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
function turnOn(X,k,p){X.G.stack=['FL_F6'].map(t=>id(X,t));X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
// the eight tiles round (0,0) (all fields), so the tile at (0,0) is full
const ring8=(X)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)lay(X,'FL_F6',0,dx,dy)};
const countIn=(arr,pred)=>arr.filter(pred).length;
// the tiles not yet placed: the bag plus the tile the opening seat already drew (newGame draws it into G.cur)
const bagIds=X=>X.G.stack.concat(X.G.cur&&X.G.cur.t!=null?[X.G.cur.t]:[]).map(t=>X.TT[t]);

// ---- the bag ----
tst('bag: mo on, no base priory in the bag, six mo tiles with mona',()=>{const X=fresh({mo:true},2,1);const B=bagIds(X);
  eqT('base mon in bag',0,countIn(B,d=>d.set==='base'&&d.mon));eqT('mo mona in bag',6,countIn(B,d=>d.set==='mo'&&d.mona));eqT('no m2 tiles',0,countIn(B,d=>d.set==='m2'));});
tst('bag: m2 on, no base priory in the bag, six m2 tiles with mona',()=>{const X=fresh({m2:true},2,2);const B=bagIds(X);
  eqT('base mon in bag',0,countIn(B,d=>d.set==='base'&&d.mon));eqT('m2 mona in bag',6,countIn(B,d=>d.set==='m2'&&d.mona));eqT('no mo tiles',0,countIn(B,d=>d.set==='mo'));});
tst('bag: both on, twelve abbey tiles, no base priory',()=>{const X=fresh({mo:true,m2:true},2,3);const B=bagIds(X);
  eqT('base mon in bag',0,countIn(B,d=>d.set==='base'&&d.mon));eqT('mona in bag',12,countIn(B,d=>d.mona));});
tst('bag: both off, same bag as a plain game with the same seed',()=>{const a=fresh({mo:false,m2:false},2,4),b=fresh({},2,4);
  eqT('same tiles',a.G.stack.slice().sort((x,y)=>x-y),b.G.stack.slice().sort((x,y)=>x-y));eqT('base priories in bag',countIn(bagIds(b),d=>d.set==='base'&&d.mon)>0?1:0,1);});

// ---- figure moves on the priory ----
tst('moves: an abbey priory offers each follower kind twice (without and with ab:1)',()=>{const X=fresh({mo:true,ic:true,abb:true},2,5);clear(X);lay(X,'MO_F',0,0,0);turnOn(X,'0,0',0);
  const M=sOf(X,'0,0','M');const ms=X.figMoves(0).filter(m=>m.act==='fig'&&m.l===segOf(X,'0,0','M'));
  const kinds=[...new Set(ms.map(m=>m.k))];ok(kinds.includes('f')&&kinds.includes('big')&&kinds.includes('abb'),'f, big and abb offered: '+kinds.join(','));
  for(const k of kinds){eqT('no-ab '+k,1,countIn(ms,m=>m.k===k&&!m.ab));eqT('ab '+k,1,countIn(ms,m=>m.k===k&&m.ab===1))}
  ok(M>=0,'monastery segment found');});
tst('moves: a base priory offers each kind once, never with ab',()=>{const X=fresh({ic:true},2,6);clear(X);lay(X,'BA_L',0,0,0);turnOn(X,'0,0',0);
  const ms=X.figMoves(0).filter(m=>m.act==='fig'&&m.l===segOf(X,'0,0','M'));const kinds=[...new Set(ms.map(m=>m.k))];
  ok(kinds.includes('f')&&kinds.includes('big'),'f and big offered');for(const k of kinds){eqT('once '+k,1,countIn(ms,m=>m.k===k));}
  eqT('no ab moves',0,countIn(ms,m=>m.ab));});

// ---- the scoring at a full priory ----
tst('score: a monk on a priory with eight neighbours scores 9 and goes home',()=>{const X=fresh({mo:true},2,7);clear(X);lay(X,'MO_F',0,0,0);ring8(X);
  turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','M'),'f');const r=X.find(sOf(X,'0,0','M'));const s0=X.G.pl[0].score;const sup0=X.G.pl[0].sup.f;
  X.ev('scoreAfter()');eqT('scored 9',s0+9,X.G.pl[0].score);ok(X.G.fd[X.find(sOf(X,'0,0','M'))].done,'priory done');
  eqT('monk gone',0,countIn(X.G.figs,f=>f.k==='f'));eqT('monk back in supply',sup0+1,X.G.pl[0].sup.f);});
tst('score: an abbot on a priory with eight neighbours stays and the abbey is not done',()=>{const X=fresh({mo:true},2,8);clear(X);lay(X,'MO_F',0,0,0);ring8(X);
  turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','M'),'abb');X.G.figs[X.G.figs.length-1].ab=1;const s0=X.G.pl[0].score;
  X.ev('scoreAfter()');eqT('no points',s0,X.G.pl[0].score);ok(!X.G.fd[X.find(sOf(X,'0,0','M'))].done,'abbey not done');
  eqT('abbot still on the map',1,countIn(X.G.figs,f=>f.ab===1));});

// ---- final scores ----
tst('final: an abbot gets 1 plus the tiles in the four lines up to the first gap',()=>{const X=fresh({mo:true},2,9);clear(X);lay(X,'MO_F',0,0,0);
  lay(X,'FL_F6',0,1,0);            // right: one tile, then the gap at (2,0)
  lay(X,'FL_F6',0,0,-1);lay(X,'FL_F6',0,0,-2);   // up: two tiles, then the gap at (0,-3)
  lay(X,'FL_F6',0,0,-4);           // behind the gap: not counted
  turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','M'),'abb');X.G.figs[X.G.figs.length-1].ab=1;
  const f=X.finalScores();eqT('abbot points 1+1+2',4,f.add[0].priory);});
tst('final: a monk on an open abbey gets 1 plus his neighbours',()=>{const X=fresh({mo:true},2,10);clear(X);lay(X,'MO_F',0,0,0);
  lay(X,'FL_F6',0,1,0);lay(X,'FL_F6',0,-1,1);   // two neighbours
  turnOn(X,'0,0',0);putFig(X,0,sOf(X,'0,0','M'),'f');
  const f=X.finalScores();eqT('monk points 1+2',3,f.add[0].priory);});

// ---- the invariant ----
tst('invariant: an abbot lying on a priory with ab off is flagged',()=>{const X=fresh({},2,11);clear(X);lay(X,'BA_L',0,0,0);turnOn(X,'0,0',0);
  X.G.figs.push({p:0,k:'abb',s:sOf(X,'0,0','M'),ab:1});X.G.pl[0].sup.abb--;X.G.step='fig';
  ok(X.checkInvariants().some(s=>/abbot off a monastery/.test(s)),'flagged');});

// ---- random whole games ----
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
const T0=Date.now();
const cfgs=[{ex:{mo:true},name:'mo'},{ex:{m2:true},name:'m2'},{ex:{mo:true,m2:true},name:'mo+m2'},{ex:{mo:true,m2:true,sh:true,sp:true,abb:true,ic:true,tb:true},name:'all'}];
// eight games: game j uses config j%4 and np 2+(j%4) in turn, so every np from 2 to 5 is played
for(let j=0;j<8;j++){const c=cfgs[j%4],np=2+(j%4),seed=300+j;tst('random game '+c.name+' np '+np,()=>{playOut(fresh(c.ex,np,seed),seed,c.name+' np'+np)})}
const secs=(Date.now()-T0)/1000;ok(secs<30,'under 30 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
