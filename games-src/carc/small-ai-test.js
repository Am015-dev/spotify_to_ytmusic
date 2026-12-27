// small-ai-test.js: computer players with the four small sets: besieged towns (sg), camps (sk), shrines (sh), festival (fe).
// Run: node games-src/carc/small-ai-test.js  -> FAIL lines, counts, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,TT,key};';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
// own small generator (mulberry32), so the random mover does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const stats={esc:0,back:0};
const SM={sg:true,sk:true,sh:true,fe:true};
const BIG={sg:true,sk:true,sh:true,fe:true,ci:true,hi:true,sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true};
const T0=Date.now();
// one whole game: seats in lvs are computer seats (aiMove); a seat with lvs false plays a random legal move
function play(X,lvs,rnd,name){let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(lvs[s]){m=X.aiMove(s);if(!m){bad='aiMove gave nothing in '+X.G.step;break}
      if(m.act==='esc')stats.esc++;if(m.act==='back')stats.back++}
    else{const ms=X.validMoves(s);if(!ms.length){bad='no move for random seat';break}m=ms[Math.floor(rnd()*ms.length)]}
    const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m)+' '+r.error;break}
    moves++;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  const v=X.checkInvariants();ok(!v.length,name+' invariants at end: '+v.slice(0,3).join('; '));
  return X}
// block 1: whole computer games at normal, np 2 to 5
for(let np=2;np<=5;np++)for(let seed=1;seed<=2;seed++)play(fresh(SM,np,seed),Array(np).fill(true),gen(seed),'small np'+np+' seed'+seed);
// block 2: one hard game
play(fresh(SM,2,21,['hard','hard']),[true,true],gen(21),'small hard np2 seed21');
// block 3: a mixed table, easy normal hard
play(fresh(SM,3,22,['easy','normal','hard']),[true,true,true],gen(22),'small mixed easy/normal/hard np3');
// block 4: np 3 with the other switches on
play(fresh(BIG,3,23),[true,true,true],gen(23),'small+ci,hi,sp,ic,tb,wy,tw,kr,ab np3');
ok(stats.esc>0,'no siege escape was played by the computer in any game');
ok(stats.back>0,'no festival return was played by the computer in any game');
// block 5: normal beats random: seat 0 normal computer, seat 1 random legal moves
let wins=0;const N5=10;
for(let seed=1;seed<=N5;seed++){const X=fresh(SM,2,300+seed,['normal','normal']);const rnd=gen(seed*104729+5);let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(s===0)m=X.aiMove(0);else{const ms=X.validMoves(s);if(!ms.length){bad='no move';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(!m){bad='no move';break}
    const r=X.performMove(m,s);if(!r.success){bad='move failed '+r.error;break}moves++}
  ok(!bad&&X.G.over,'vs random seed'+seed+' '+(bad||'no end'));
  const sc=X.G.pl.map(p=>p.score);if(sc[0]>sc[1])wins++}
console.log('normal wins vs random: '+wins+' of '+N5);
ok(wins>=9,'normal wins '+wins+' of '+N5+', need 9');
const total=(Date.now()-T0)/1000;
ok(total<25,'file took '+total.toFixed(1)+' s, need under 25');
console.log('escapes played: '+stats.esc+', festival returns played: '+stats.back);
console.log('time '+total.toFixed(1)+' s');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
