// sim-ai-test.js: simBest (one ply on copies of G, valued by posVal) and its use in aiMove.
// Run: node games-src/carc/sim-ai-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm'),C=require('crypto');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const FILES=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'];
const EXPORT=';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,simBest,posVal,shuffle};';
function load(patch){let s=FILES.map(f=>fs.readFileSync(D+f,'utf8')).join('\n');if(patch)s=patch(s);return s+EXPORT}
const SRC=load(),SRC_THROW=load(s=>{const k='function simBest(s,moves){';if(!s.includes(k))throw new Error('simBest not found');return s.replace(k,k+'throw new Error("simBest off");')});
function fresh(src,ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const NORMAL={ic:true,tb:true};

// (1a) 200 positions of a normal game: simBest leaves G exactly as it was
{const X=fresh(SRC,NORMAL,3,11);const rnd=gen(5);let n=0,bad=null,guard=0;
  while(n<200&&!X.G.over&&guard++<5000){const s=X.sideToAct();const moves=X.validMoves(s);
    if(moves.length){const before=JSON.stringify(X.G);let r;try{r=X.simBest(s,moves)}catch(e){bad='simBest threw: '+e.message;break}
      const after=JSON.stringify(X.G);if(before!==after){bad='G changed at position '+n;break}
      if(!r||!moves.some(m=>JSON.stringify(m)===JSON.stringify(r.m))){bad='simBest gave no listed move at position '+n;break}n++}
    const m=X.aiMove(s);if(!m||!X.performMove(m,s).success){bad='aiMove failed at '+n;break}}
  ok(n===200&&!bad,'(1a) positions: '+n+(bad?' '+bad:''));}

// (1b) aiMove gives the same game with simBest and with simBest replaced by a throwing function (normal game, all seats)
function game(src,ex,np,seed){const X=fresh(src,ex,np,seed);const h=C.createHash('md5');let n=0;
  while(!X.G.over&&n++<1500){const s=X.sideToAct();const m=X.aiMove(s);if(!m){return {err:'no move at '+n}}const r=X.performMove(m,s);if(!r.success)return {err:r.error};h.update(s+JSON.stringify(m))}
  return {hash:h.digest('hex'),over:X.G.over}}
for(const seed of [21,22]){const a=game(SRC,NORMAL,3,seed),b=game(SRC_THROW,NORMAL,3,seed);ok(!a.err&&a.hash===b.hash,'(1b) same game with and without simBest, seed '+seed+(a.err?' '+a.err:'')+(b.err?' throw-run '+b.err:''))}

// (2) a step the code does not know: the bridge box keep question; simBest answers yes or no
{let found=null;for(let seed=1;seed<=60&&!found;seed++){const X=fresh(SRC,{sp:true},2,seed);const rnd=gen(seed);let g=0;
    while(!X.G.over&&g++<800){if(X.G.step==='keep'){found={X,s:X.sideToAct()};break}const s=X.sideToAct();const ms=X.validMoves(s);const m=s===0?X.aiMove(0):ms[Math.floor(rnd()*ms.length)];if(!m||!X.performMove(m,s).success)break}}
  if(!found){ok(false,'(2) no keep question found in 60 games')}
  else{const {X,s}=found;let r=null,err=null;try{r=X.simBest(s,X.validMoves(s))}catch(e){err=e}
    ok(!err&&r&&(r.m.act==='keep')&&(r.m.yes===0||r.m.yes===1),'(2) keep: simBest picks yes or no'+(err?' threw '+err.message:''));
    const m=X.aiMove(s);ok(m&&m.act==='keep'&&(m.yes===0||m.yes===1),'(2) keep: aiMove answers keep '+JSON.stringify(m))}}

// (3) finished-town position: a figure move that scores at once is preferred over skip
{let done=false,bad=null;for(let seed=1;seed<=80&&!done;seed++){const X=fresh(SRC,{},2,seed);const rnd=gen(seed*3+1);let g=0;
    while(!X.G.over&&g++<600&&!done){const s=X.sideToAct();
      if(X.G.step==='fig'&&X.G.cur.p===s){const ms=X.validMoves(s);const sc0=X.G.pl[s].score;
        const scoring=ms.filter(m=>m.act==='fig').find(m=>{const sv=JSON.stringify(X.G);const r=X.performMove(m,s);const gain=r.success?X.G.pl[s].score-sc0:0;X.G=JSON.parse(sv);return gain>=2});
        if(scoring&&ms.some(m=>m.act==='skip')){done=true;const r=X.simBest(s,ms);ok(r&&r.m.act!=='skip',"(3) finished town: simBest prefers the scoring figure over skip (picked "+(r?r.m.act:'none')+')');
          const sk=X.simBest(s,[{act:'skip'},scoring]);ok(sk&&sk.m.act==='fig','(3) with only skip and the scoring figure: scoring figure chosen')}}
      const ms=X.validMoves(s);const m=s===0?X.aiMove(0):ms[Math.floor(rnd()*ms.length)];if(!m||!X.performMove(m,s).success)break}}
  if(!done)ok(false,'(3) no position with a scoring figure found')}

// (4) the hidden order does not matter: same answer after shuffling G.stack
{const X=fresh(SRC,NORMAL,3,31);const rnd=gen(9);let n=0,g=0,bad=null;
  while(n<40&&!X.G.over&&g++<3000){const s=X.sideToAct();const ms=X.validMoves(s);
    if(ms.length>1){const a=JSON.stringify(X.simBest(s,ms).m);const keep=X.G;const alt=JSON.parse(JSON.stringify(keep));alt.stack=alt.stack.slice().reverse();
      X.G=alt;const b=JSON.stringify(X.simBest(s,X.validMoves(s)).m);X.G=keep;if(a!==b){bad='answer changed with the stack order at '+n;break}n++}
    const m=X.aiMove(s);if(!m||!X.performMove(m,s).success)break}
  ok(!bad&&n>0,'(4) hidden order: '+(bad||n+' positions same answer'))}

console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);
