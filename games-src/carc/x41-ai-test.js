// x41-ai-test.js: computer players with the circus box (switch ci): showmasters, the tent, acrobats and pyramids.
// Run: node games-src/carc/x41-ai-test.js  -> FAIL lines, counts, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,TT,key};';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
// own small generator (mulberry32), so the random mover does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const stats={shw:0,acro:0,pyr:0,stack:0,circus:0};
const CI={ci:true};
const T0=Date.now();
// one whole game: seats in lvs are computer seats (aiMove); a seat with lvs false plays a random legal move
function play(X,lvs,rnd,name){let moves=0,bad=null,lastI=X.G.logN||0;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(lvs[s]){m=X.aiMove(s);if(!m){bad='aiMove gave nothing in '+X.G.step;break}}
    else{const ms=X.validMoves(s);if(!ms.length){bad='no move for random seat';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(lvs[s]){if(m.act==='fig'&&m.k==='shw'||m.act==='gate'&&m.k==='shw')stats.shw++;if(m.act==='acro')stats.acro++;if(m.act==='pyr')stats.pyr++}
    const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m)+' '+r.error;break}
    moves++;
    // the log is newest first: read only the entries made by this move
    for(const e of X.G.log){if(e.i<=lastI)break;if(/stack of three acrobats is scored/.test(e.t))stats.stack++;if(/followers in the circus earn/.test(e.t))stats.circus++}
    lastI=X.G.logN||lastI;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  const v=X.checkInvariants();ok(!v.length,name+' invariants at end: '+v.slice(0,3).join('; '));
  return X}
// block 1: whole computer games at normal, np 2 to 5
for(let np=2;np<=5;np++)for(let seed=1;seed<=2;seed++)play(fresh(CI,np,seed),Array(np).fill(true),gen(seed),'ci np'+np+' seed'+seed);
// block 2: one hard game
play(fresh(CI,2,21,['hard','hard']),[true,true],gen(21),'ci hard np2 seed21');
// block 3: a mixed table, easy normal hard
play(fresh(CI,3,22,['easy','normal','hard']),[true,true,true],gen(22),'ci mixed easy/normal/hard np3');
// block 4: np 3 with the other switches on
play(fresh({ci:true,hi:true,sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true},3,23),[true,true,true],gen(23),'ci+hi,sp,ic,tb,wy,tw,kr,ab np3');
ok(stats.shw>0,'no showmaster was placed by the computer in any game');
ok(stats.acro>0,'no acrobat was placed by the computer in any game');
ok(stats.stack>0,'no stack was scored in any game');
ok(stats.circus>0,'no circus points were scored in any game');
// block 5: guard. The hidden token and the bag order must not change the computer's move.
// block 5: normal beats random: seat 0 normal computer, seat 1 random legal moves
let wins=0;const N5=10;
for(let seed=1;seed<=N5;seed++){const X=fresh(CI,2,300+seed,['normal','normal']);const rnd=gen(seed*104729+5);let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(s===0)m=X.aiMove(0);else{const ms=X.validMoves(s);if(!ms.length){bad='no move';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(!m){bad='no move';break}
    const r=X.performMove(m,s);if(!r.success){bad='move failed '+r.error;break}moves++}
  ok(!bad&&X.G.over,'vs random seed'+seed+' '+(bad||'no end'));
  const sc=X.G.pl.map(p=>p.score);if(sc[0]>sc[1])wins++}
console.log('normal wins vs random: '+wins+' of '+N5);
ok(wins>=9,'normal wins '+wins+' of '+N5+', need 9');
// block 6: guard. The hidden token and the bag order must not change the computer's move.
{const X=fresh(CI,2,41,['normal','normal']);let guard=0;
  for(let i=0;i<200&&!X.G.over&&guard<3;i++){const s=X.sideToAct();const m=X.aiMove(s);if(!m)break;
    if(X.G.step==='place'&&X.G.cir&&X.G.cir.at!=null&&X.G.cir.bag.length>=2){
      const a=X.aiMove(s);
      // the copy: swap the hidden token with the first bag token, then reverse the rest of the bag
      const Gs=JSON.parse(JSON.stringify(X.G)),C=Gs.cir,sw=C.val;
      C.val=C.bag[0];C.bag=[sw,...C.bag.slice(1).reverse()];
      const keep=X.G;X.G=Gs;const c=X.aiMove(s);X.G=keep;
      ok(JSON.stringify(a)===JSON.stringify(c),'guard: aiMove changed by the hidden token or bag order: '+JSON.stringify(a)+' vs '+JSON.stringify(c));guard++}
    X.performMove(m,s)}
  ok(guard>0,'guard: no position with a tent and a bag was reached');
}
const total=(Date.now()-T0)/1000;
ok(total<25,'file took '+total.toFixed(1)+' s, need under 25');
console.log('showmasters placed: '+stats.shw+', acrobats placed: '+stats.acro+', pyramids scored: '+stats.pyr+', stacks scored: '+stats.stack+', circus scoring events: '+stats.circus);
console.log('time '+total.toFixed(1)+' s');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
