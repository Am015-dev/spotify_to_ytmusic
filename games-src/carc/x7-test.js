// x7-test.js: whole games with a seeded random player over the wyrm and crown sets.
// Run: node games-src/carc/x7-test.js  -> counts per move kind, FAIL lines, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct}';
function fresh(ex,np,seed){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex});return X}
// own small generator (mulberry32), so the player does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
const configs=[
  {ex:{wy:true},np:2},{ex:{wy:true},np:4},{ex:{wy:true},np:5},
  {ex:{kr:true},np:2},{ex:{kr:true},np:3},{ex:{kr:true},np:5},
  {ex:{wy:true,kr:true,ic:true,tb:true,river:true,abb:true},np:2},
  {ex:{wy:true,kr:true,ic:true,tb:true,river:true,abb:true},np:6},
];
const seeds=[1,2,3,4,5,6];
const used={};let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
for(const cfg of configs)for(const seed of seeds){
  const X=fresh(cfg.ex,cfg.np,seed);const rnd=gen(seed*7919+cfg.np);const name=JSON.stringify(cfg.ex)+' np'+cfg.np+' seed'+seed;
  let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const ms=X.validMoves();if(!ms.length){bad='no legal move';break}
    const m=ms[Math.floor(rnd()*ms.length)];const r=X.performMove(m,X.sideToAct());
    if(!r.success){bad='move failed '+r.error;break}
    used[m.act]=(used[m.act]||0)+1;moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
}
const kinds=['gate','lady','spr','wyrm'];
console.log('moves used: '+Object.keys(used).sort().map(k=>k+' '+used[k]).join(', '));
for(const k of kinds)ok(used[k]>0,k+' never occurred');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
