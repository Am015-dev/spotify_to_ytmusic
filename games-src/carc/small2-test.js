// small2-test.js: the four small switches (cs, c2, ph, lb). Part 1: loader, and random whole games with each switch alone and all together.
// Run: node games-src/carc/small2-test.js  -> FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,rebuildCheck,UI,sideToAct,finish,TT,isFol}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const tst=(n,fn)=>{try{fn()}catch(e){ok(false,n+' threw '+e.stack.split('\n').slice(0,3).join(' '))}};

// random whole game: every move is legal, invariants hold after every move, the game ends
function playRandom(ex,np,seed){const X=fresh(ex,np,seed),rnd=gen(seed*7+1);let steps=0,bad='';
  ok(X.checkInvariants().length===0,'start '+JSON.stringify(ex)+' np '+np+' seed '+seed+': invariants at start');
  while(!X.G.over&&steps<8000){const s=X.sideToAct();const ms=X.validMoves(s);
    if(!ms.length){bad='no move at step '+steps;break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,s);
    if(!r.success){bad='move refused '+JSON.stringify(m);break}
    const v=X.checkInvariants();if(v.length){bad='invariants after '+JSON.stringify(m)+': '+v.slice(0,2).join('; ');break}
    steps++}
  const tag=JSON.stringify(ex)+' np '+np+' seed '+seed;
  ok(!bad,'random game '+tag+': '+bad);ok(!!X.G.over,'game ends '+tag+' (steps '+steps+')')}

const SW=['cs','c2','ph','lb'];
for(const sw of SW)for(let np=2;np<=5;np++)for(const seed of [1,2])tst('random '+sw+' np '+np,()=>playRandom({[sw]:true},np,seed));
for(const np of [3])for(const seed of [1,2,3])tst('random all np 3',()=>playRandom(Object.fromEntries(SW.map(s=>[s,true])),np,seed));
for(const seed of [1,2])tst('random base',()=>playRandom({},3,seed));

console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
