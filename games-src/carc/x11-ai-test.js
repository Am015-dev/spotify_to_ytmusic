// x11-ai-test.js: computer players in whole games with the abbey box (abbey, reeve, cart, granary).
// Run: node games-src/carc/x11-ai-test.js  -> FAIL lines, use counts per act and kind, average scores, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove}';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
// own small generator (mulberry32), so the random mover does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
const used={},kinds={};let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const count=m=>{used[m.act]=(used[m.act]||0)+1;if(m.k)kinds[m.k]=(kinds[m.k]||0)+1};
const exs=[{ab:true},{ab:true,wy:true,tw:true},{ab:true,ic:true,tb:true,abb:true,river:true,kr:true}];
const MAXM=20000;
// block 1: computer seats only; every move legal, the game ends, invariants hold
const scores={};
for(const ex of exs)for(const np of [2,3,4])for(let seed=1;seed<=3;seed++){
  const name=JSON.stringify(ex)+' np'+np+' seed'+seed;const X=fresh(ex,np,seed);let moves=0,bad=null;
  while(!X.G.over&&moves<MAXM){const s=X.sideToAct();const m=X.aiMove(s);
    if(!m){bad='aiMove gave nothing in '+X.G.step;break}
    const r=X.performMove(m,s);if(!r.success){bad='illegal computer move '+JSON.stringify(m)+' '+r.error;break}
    count(m);moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  const v=X.checkInvariants();ok(!v.length,name+' invariants at end: '+v.slice(0,3).join('; '));
  if(X.G.over)for(const p of X.G.pl){(scores[np]=scores[np]||[]).push(p.score)}
}
// block 2: normal seats against a seeded random mover, two players, abbey box only
let wins=0;const N2=16;
for(let seed=1;seed<=N2;seed++){const X=fresh({ab:true},2,seed,['normal','normal']);const rnd=gen(seed*104729+2);let moves=0,bad=null;
  while(!X.G.over&&moves<MAXM){const s=X.sideToAct();let m;
    if(s===0)m=X.aiMove(0);else{const ms=X.validMoves(s);if(!ms.length){bad='no move';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(!m){bad='no move';break}
    const r=X.performMove(m,s);if(!r.success){bad='move failed '+r.error;break}
    count(m);moves++}
  ok(!bad&&X.G.over,'vs random seed'+seed+' '+(bad||'no end'));
  const sc=X.G.pl.map(p=>p.score);const top=Math.max(...sc);if(sc[0]===top&&!(sc[1]===top))wins++;
}
console.log('moves used: '+Object.keys(used).sort().map(k=>k+' '+used[k]).join(', '));
console.log('fig kinds used: '+Object.keys(kinds).sort().map(k=>k+' '+kinds[k]).join(', '));
for(const np of Object.keys(scores))console.log('average score np'+np+': '+(scores[np].reduce((a,b)=>a+b,0)/scores[np].length).toFixed(1));
console.log('normal wins vs random: '+wins+' of '+N2);
for(const k of ['abbey','cart','barn'])ok(used[k]>0,k+' never used');
for(const k of ['may','car'])ok(kinds[k]>0,k+' never used');
ok(wins>=15,'normal wins '+wins+' of '+N2+', need 15');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
