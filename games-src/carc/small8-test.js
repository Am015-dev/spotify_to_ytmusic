// small8-test.js: the tunnels (switch tu). The loader and helpers follow small9-test.js.
// Tunnel tiles used: TU_RR (tun 12: two road pieces, each with a tunnel mouth). WY_CRcR_w has tunnel:1 (a bridge road of another set, no mouth).
// Run: node games-src/carc/small8-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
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
function clear(X){const G=X.G;G.tiles={};G.order=[];G.frontier={};G.sk=[];G.sl=[];G.par=[];G.fd={};G.figs=[];G.disc=[];G.stack=[];G.rstack=[];
  G.total=(G.lake!=null?1:0)+(G.wyr?G.wyr.aside.length:0);G.stats={placed:0,scored:{}};G.log=[];G.step='fig';G.cur={p:0,t:0,k:null,bonus:false,bonusEarned:false,figPlaced:null,scored:[]}}
const lay=(X,tid,r,x,y)=>{X.place(id(X,tid),r,x,y);X.G.total++};
const segOf=(X,k,ty)=>{const T=X.G.tiles[k],S=X.TSEG[T.t];return S.findIndex(s=>s.ty===ty)};
const sOf=(X,k,ty)=>X.G.tiles[k].s0+segOf(X,k,ty);
const putFig=(X,p,s,kind)=>{X.G.figs.push({p,k:kind||'f',s});X.G.pl[p].sup[kind||'f']--};
// a turn of seat p on tile k with a figure step; the stack keeps one tile so that the turn does not end the game
function turnOn(X,k,p){X.G.stack=['FL_F6'].map(t=>id(X,t));X.G.total=X.G.order.length+1;X.G.cur={p,t:X.G.tiles[k].t,k,bonus:false,bonusEarned:false,figPlaced:null,scored:[]};X.G.step='fig'}
const mouths=(X,tid)=>X.ev('tunL('+id(X,tid)+')');   // the tunnel mouths (segment numbers) of a tile type
const pseudo=(X,k,l)=>X.ev('tunPseudo("'+k+'",'+l+')');
const tunMv=(X,k,l)=>({act:'tun',k,l});
const hasTun=(X,p,k,l)=>X.validMoves(p).some(m=>m.act==='tun'&&m.k===k&&m.l===l);

// ---- the tokens per seat ----
tst('tokens: 2 players get 6 each, 3 players 4, 4 and 5 players 2',()=>{
  const want={2:[6,6],3:[4,4,4],4:[2,2,2,2],5:[2,2,2,2,2]};
  for(const np of [2,3,4,5]){const X=fresh({tu:true},np,30+np);eqT('tokens np '+np,want[np],X.G.pl.map(p=>p.tun));eqT('total np '+np,want[np].reduce((a,b)=>a+b,0),X.G.tunTotal)}});

// ---- the roads and the mouths ----
tst('road: a road that ends at a free mouth is open (pseudo edge present)',()=>{const X=fresh({tu:true},2,40);clear(X);lay(X,'TU_RR',0,0,0);
  const ms=mouths(X,'TU_RR');ok(ms.length===2,'two mouths on TU_RR');
  for(const m of ms){const r=X.find(X.G.tiles['0,0'].s0+m);ok(X.G.fd[r].oe.includes(pseudo(X,'0,0',m)),'pseudo edge on mouth '+m);ok(!X.G.fd[r].done,'not done')}
  {const v=X.checkInvariants();ok(v.length===0,'invariants clean: '+v.join('; '));}});
tst('road: one token on a mouth does not finish the road',()=>{const X=fresh({tu:true},2,41);clear(X);lay(X,'TU_RR',0,0,0);const m=mouths(X,'TU_RR')[0];
  const r0=X.find(X.G.tiles['0,0'].s0+m);const oe=JSON.stringify(X.G.fd[r0].oe);turnOn(X,'0,0',0);
  const res=X.performMove(tunMv(X,'0,0',m),0);eqT('token accepted',true,res.success);
  const r=X.find(X.G.tiles['0,0'].s0+m);ok(!X.G.fd[r].done,'road not done');eqT('oe unchanged',oe,JSON.stringify(X.G.fd[r].oe));eqT('claimed',0,X.G.tun['0,0,'+m]);eqT('seat token left',5,X.G.pl[0].tun);
  {const v=X.checkInvariants();ok(v.length===0,'invariants clean after one token: '+v.join('; '));}});
tst('join: the second token of one seat joins the two mouths into one road',()=>{const X=fresh({tu:true},2,42);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  const m=mouths(X,'TU_RR')[0];turnOn(X,'0,0',0);eqT('first token',true,X.performMove(tunMv(X,'0,0',m),0).success);
  turnOn(X,'6,0',0);eqT('second token',true,X.performMove(tunMv(X,'6,0',m),0).success);
  eqT('one join',1,X.G.tunJ.length);const sa=X.G.tiles['0,0'].s0+m,sb=X.G.tiles['6,0'].s0+m;eqT('one road',X.find(sa),X.find(sb));
  ok(!X.G.fd[X.find(sa)].oe.includes(pseudo(X,'0,0',m)),'pseudo a gone');ok(!X.G.fd[X.find(sa)].oe.includes(pseudo(X,'6,0',m)),'pseudo b gone');
  {const v=X.checkInvariants();ok(v.length===0,'invariants clean after join: '+v.join('; '));}});
tst('join: a token of another seat does not join',()=>{const X=fresh({tu:true},2,43);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  const m=mouths(X,'TU_RR')[0];turnOn(X,'0,0',0);X.performMove(tunMv(X,'0,0',m),0);turnOn(X,'6,0',1);eqT('other seat token',true,X.performMove(tunMv(X,'6,0',m),1).success);
  eqT('no join',0,X.G.tunJ.length);ok(X.find(X.G.tiles['0,0'].s0+m)!==X.find(X.G.tiles['6,0'].s0+m),'roads still apart');
  ok(X.G.fd[X.find(X.G.tiles['0,0'].s0+m)].oe.includes(pseudo(X,'0,0',m)),'pseudo a still open');
  ok(X.checkInvariants().length===0,'invariants clean');});

// ---- the move: once a turn, any free mouth ----
tst('move: a token is offered on any free mouth on the map, besides the follower',()=>{const X=fresh({tu:true},2,44);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  turnOn(X,'0,0',0);const ms=X.validMoves(0).filter(m=>m.act==='tun');eqT('four offers',4,ms.length);
  const ks=new Set(ms.map(m=>m.k));ok(ks.has('0,0')&&ks.has('6,0'),'both tiles offered');});
tst('move: a token does not end the figure step, and no second token in the same turn',()=>{const X=fresh({tu:true},2,45);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  const m=mouths(X,'TU_RR')[0];turnOn(X,'0,0',0);X.performMove(tunMv(X,'0,0',m),0);eqT('step still fig','fig',X.G.step);
  ok(!X.validMoves(0).some(x=>x.act==='tun'),'no more tokens this turn');});
tst('move: a claimed mouth is not offered again, not even to seat 0',()=>{const X=fresh({tu:true},2,46);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  const m=mouths(X,'TU_RR')[0];turnOn(X,'0,0',0);X.performMove(tunMv(X,'0,0',m),0);
  turnOn(X,'6,0',0);const ms=X.validMoves(0).filter(x=>x.act==='tun');ok(!ms.some(x=>x.k==='0,0'&&x.l===m),'claimed mouth not offered to seat 0');
  ok(ms.some(x=>x.k==='6,0'&&x.l===m),'the free mouth is offered');});

// ---- scoring ----
tst('score: a road finished by a join is scored at the end of the turn, each tile counted once',()=>{const X=fresh({tu:true},2,47);clear(X);lay(X,'TU_RR',0,0,0);lay(X,'TU_RR',0,6,0);
  const m=mouths(X,'TU_RR')[0];putFig(X,0,X.G.tiles['0,0'].s0+m);putFig(X,1,X.G.tiles['6,0'].s0+m);
  turnOn(X,'0,0',0);X.performMove(tunMv(X,'0,0',m),0);turnOn(X,'6,0',0);X.performMove(tunMv(X,'6,0',m),0);
  // the join closes the road: its real edges meet the land (white box: they are cleared here)
  const r=X.find(X.G.tiles['0,0'].s0+m);X.G.fd[r].oe=[];X.ev('scoreAfter()');
  ok(X.G.fd[r].done===1,'road done');eqT('road points: two tiles, one each, both majority seats',[2,2],X.G.pl.map(p=>p.sc.road));});
tst('score: an open road at the end pays 1 per tile (the open mouth changes nothing)',()=>{const X=fresh({tu:true},2,48);clear(X);lay(X,'TU_RR',0,0,0);const m=mouths(X,'TU_RR')[0];
  putFig(X,0,X.G.tiles['0,0'].s0+m);const f=X.finalScores();const d=f.det.find(x=>x.ty==='R'&&x.win[0]===0);ok(!!d,'road in det');eqT('one tile, one point',1,d&&d.pts);eqT('seat 0 road',1,f.add[0].road);});
tst('score: a road of a tunnel tile with no follower and an open mouth pays nothing',()=>{const X=fresh({tu:true},2,49);clear(X);lay(X,'TU_RR',0,0,0);const f=X.finalScores();eqT('no road points',0,f.add[0].road+f.add[1].road);});

// ---- other sets: bridge roads are no mouths ----
tst('mouths: tunnel=1 bridge road of another set has no mouth',()=>{const X=fresh({tu:true},2,50);clear(X);lay(X,'WY_CRcR_w',0,0,0);
  eqT('no mouths on the map',0,X.ev('tunMouths().length'));eqT('no tunL on the tile',[],mouths(X,'WY_CRcR_w'));
  ok(X.validMoves(0).every(m=>m.act!=='tun'),'no tun move');});

// ---- random whole games ----
function playOut(X,seed,label){const r=gen(seed);let n=0;let bad=null;
  while(!X.G.over&&n<20000){const ms=X.validMoves();if(!ms.length){bad='no move at '+X.G.step;break}
    const m=ms[Math.floor(r()*ms.length)];const s=X.sideToAct();const res=X.performMove(m,s);n++;
    if(!res.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='after '+JSON.stringify(m)+': '+v.join('; ');break}}
  ok(!bad,label+' '+(bad||''));ok(X.G.over,label+' ends (moves '+n+')');return n}
const T0=Date.now();
const games=[[{tu:true},2],[{tu:true},3],[{tu:true},4],[{tu:true},5],[{tu:true,fr:true},3],[{tu:true,ic:true,tb:true,sp:true,ab:true,wy:true},4]];
games.forEach(([ex,np],i)=>{tst('random game '+i,()=>{playOut(fresh(ex,np,200+i),200+i,'tunnels '+JSON.stringify(Object.keys(ex))+' np'+np)})});
const secs=(Date.now()-T0)/1000;ok(secs<30,'under 30 seconds ('+secs+')');
console.log(`${pass} passed, ${fail} failed`);process.exit(fail?1:0);
