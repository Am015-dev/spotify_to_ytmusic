// x5-ai-test.js: computer players and the walled capital (switch cp), part 3: the plan for capin, capov, capout, capend.
// Run: node games-src/carc/x5-ai-test.js  -> FAIL lines, use counts, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,capMove,tilesLeft,find,P,TT,TSEG,capDue,capOutStart,setFR(f){finRoots=f},setFP(f){finPriories=f}};';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;
  X.newGame({np,mode:'ai',ex:{cp:true,...ex},lv:lv||Array(np).fill('normal')});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};
const used={};

// ---- built positions, one per step ----
const townOf=X=>{const T=X.G.tiles['1,1'];return X.find(T.s0+X.TSEG[T.t].findIndex(s=>s.ty==='C'))};
tst('capin: a seat with 3 followers and a rival-held open town puts a follower in the castle',()=>{const X=fresh({},2,1);
  X.G.step='capin';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};X.G.pl[0].sup.f=3;
  const r=townOf(X);X.G.fd[r].done=0;X.G.figs.push({p:1,k:'f',s:r});X.G.figs.push({p:1,k:'f',s:r});
  eqT('move',{act:'capin',q:'castle',k:'f'},X.capMove(0,'normal'));});
tst('capin: fewer than 3 followers in supply: capno',()=>{const X=fresh({},2,1);
  X.G.step='capin';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};X.G.pl[0].sup.f=2;
  eqT('capno',{act:'capno'},X.capMove(0,'normal'));});
tst('capov: the quarter with rival figures and not own, never the castle with own figure',()=>{const X=fresh({},2,1);
  X.G.step='capov';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};
  X.G.cap.q.castle.push({p:0,k:'f'});X.G.cap.q.market.push({p:1,k:'f'},{p:1,k:'f'});
  eqT('overseer to the market',{act:'capov',q:'market'},X.capMove(0,'normal'));});
tst('capout: a rival-led open town with one of this seat in its castle quarter, one more tie: sends the figure',()=>{const X=fresh({},2,1);
  const r=townOf(X);X.G.step='capout';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};
  X.G.cap.q.castle.push({p:0,k:'f'});X.G.figs.push({p:1,k:'f',s:r});X.G.cur.coq=[{p:0,q:'castle',r}];
  const m=X.capMove(0,'normal');ok(m&&m.act==='capout'&&m.k==='f','sends a follower: '+JSON.stringify(m));});
tst('capend: the field with most points where this seat then leads: sends',()=>{const X=fresh({},2,1);
  X.G.step='capend';X.G.cur={p:0,k:'0,0',t:0,bonus:false,figPlaced:null,scored:[]};X.G.cap.q.market.push({p:0,k:'f'});X.G.cap.eq=[0];
  const ms=X.validMoves(0);ok(ms.some(m=>m.act==='capend'),'some field');
  const m=X.capMove(0,'normal');ok(m&&m.act==='capend','sends to a field: '+JSON.stringify(m));});
tst('cp off: capMove is never reached (no G.cap)',()=>{const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(1);X.UI.sim=1;X.newGame({np:2,mode:'ai',ex:{}});
  eqT('no cap',undefined,X.G.cap);ok(X.capMove(0,'normal')===null||X.capMove(0,'normal')===undefined,'nothing');});

// ---- whole games, computer seats, np 3 with cp ----
const MAXM=20000;let figsIn=0,figsOut=0;const seen={};
function game(ex,np,seed,lv){const X=fresh(ex,np,seed,lv);let moves=0,bad=null;
  while(!X.G.over&&moves<MAXM){const s=X.sideToAct();if(s<0){bad='stuck';break}const st=X.G.step;if(st&&st.indexOf('cap')===0){const k=st+' sup'+Math.min(X.P(s).sup.f,3);seen[k]=(seen[k]||0)+1}const m=X.aiMove(s);
    if(!m){bad='aiMove gave nothing in '+X.G.step;break}
    const r=X.performMove(m,s);if(!r.success){bad='illegal computer move '+JSON.stringify(m)+' '+r.error;break}
    used[m.act]=(used[m.act]||0)+1;if(m.act==='capin')figsIn++;if(m.act==='capout')figsOut++;moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  if(!bad&&!X.G.over)bad='not over after '+moves+' moves';return {bad,X}}
for(let seed=1;seed<=12;seed++){const g=game({},3,seed);ok(!g.bad,'cp np3 seed'+seed+': '+g.bad)}
for(let seed=1;seed<=3;seed++){const g=game({ic:true,tb:true},3,100+seed);ok(!g.bad,'cp+ic+tb seed'+seed+': '+g.bad)}
console.log('capital moves over the 12 games: figures in '+figsIn+', sent out '+figsOut);
console.log('capital steps seen (step, supply of seat): '+JSON.stringify(seen));
ok(figsIn>=8,'at least 8 figures put in, got '+figsIn);
ok(figsOut>=2,'at least 2 sent out, got '+figsOut);
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);

function eqT(n,e,g){ok(JSON.stringify(e)===JSON.stringify(g),n+': expected '+JSON.stringify(e)+', got '+JSON.stringify(g))}
