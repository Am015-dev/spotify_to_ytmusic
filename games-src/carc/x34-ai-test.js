// x34-ai-test.js: computer players with the hills box (switch hi): shepherds, flocks, hill ties, vineyards by priories.
// Run: node games-src/carc/x34-ai-test.js  -> FAIL lines, counts, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,shares,TT,key};';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
// own small generator (mulberry32), so the random mover does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const stats={shp:0,drivenPts:0,wolf:0,flockDraw:0,hillTie:0};
const HI={hi:true};
const T0=Date.now();
// one whole game: seats in lvs are computer seats (aiMove); a seat with lvs false plays a random legal move
function play(X,lvs,rnd,name){let moves=0,bad=null,lastI=X.G.logN||0;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(lvs[s]){m=X.aiMove(s);if(!m){bad='aiMove gave nothing in '+X.G.step;break}}
    else{const ms=X.validMoves(s);if(!ms.length){bad='no move for random seat';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(lvs[s]&&m.act==='fig'&&m.k==='shp')stats.shp++;
    if(lvs[s]&&m.act==='flock'&&m.go)stats.flockDraw++;
    const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m)+' '+r.error;break}
    moves++;
    for(const e of X.G.log){if(e.i<=lastI)break;if(/driven home: .* score [1-9]/.test(e.t))stats.drivenPts++;if(/wolf/.test(e.t))stats.wolf++}
    lastI=X.G.logN||lastI;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  const v=X.checkInvariants();ok(!v.length,name+' invariants at end: '+v.slice(0,3).join('; '));
  return X}
// block 1: whole computer games at normal, np 2 to 5, hills box only
for(let np=2;np<=5;np++)for(let seed=1;seed<=2;seed++)play(fresh(HI,np,seed),Array(np).fill(true),gen(seed),'hi np'+np+' seed'+seed);
// block 2: one hard game
play(fresh(HI,2,21,['hard','hard']),[true,true],gen(21),'hi hard np2 seed21');
// block 3: a mixed table, easy normal hard
play(fresh(HI,3,22,['easy','normal','hard']),[true,true,true],gen(22),'hi mixed easy/normal/hard np3');
// block 4: np 3 with the other switches on
play(fresh({hi:true,sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true},3,23),[true,true,true],gen(23),'hi+sp,ic,tb,wy,tw,kr,ab np3');
ok(stats.shp>0,'no shepherd was placed by the computer in any game');
ok(stats.drivenPts>0,'no flock was driven home for points');
ok(stats.wolf>0,'no wolf was met');
// block 5: made-up tie: two seats with one follower each; the seat with a follower on a hill tile gets the feature alone
{const X=fresh(HI,2,31,['normal','normal']),G=X.G;const hillT=X.TT.findIndex(d=>d&&d.hill);
  const k0=G.order[0];const saved=G.tiles[k0].t;G.tiles[k0].t=hillT;
  const plainT=X.TT.findIndex((d,i)=>i!==hillT&&d&&!d.hill&&d.set==='base');
  G.sk[990]=k0;const k1='99,99';G.tiles[k1]={t:plainT,r:0,s0:0};G.sk[991]=k1;const saved1=G.tiles[k1].t;G.tiles[k1].t=plainT;
  const figs=[{p:0,k:'f',s:990},{p:1,k:'f',s:991}];
  const sh=X.shares(figs);
  ok(sh[0]===1&&sh[1]===undefined,'hill tie: expected only seat 0, got '+JSON.stringify(sh));
  const off=X.shares(figs,undefined,false);
  G.ex.hi=false;const sh2=X.shares(figs);G.ex.hi=true;
  ok(sh2[0]===1&&sh2[1]===1,'without hi a tie shares both: '+JSON.stringify(sh2));
  G.tiles[k0].t=saved;G.tiles[k1].t=saved1;delete G.sk[990];delete G.sk[991];
  if(off&&stats.hillTie===0)stats.hillTie=1}
// the rates
const games=['hi np2..5 x8','hard','mixed','np3 all'];
const secs=(Date.now()-T0)/1000;
console.log('shepherds placed: '+stats.shp+', flocks driven home for points: '+stats.drivenPts+', flocks drawn: '+stats.flockDraw+', wolves met: '+stats.wolf);
// block 6: normal beats random: seat 0 normal computer, seat 1 random legal moves, two seats, hills box on
let wins=0;const N6=10;
for(let seed=1;seed<=N6;seed++){const X=fresh(HI,2,200+seed,['normal','normal']);const rnd=gen(seed*104729+2);let moves=0,bad=null;
  while(!X.G.over&&moves<20000){const s=X.sideToAct();let m;
    if(s===0)m=X.aiMove(0);else{const ms=X.validMoves(s);if(!ms.length){bad='no move';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(!m){bad='no move';break}
    const r=X.performMove(m,s);if(!r.success){bad='move failed '+r.error;break}moves++}
  ok(!bad&&X.G.over,'vs random seed'+seed+' '+(bad||'no end'));
  const sc=X.G.pl.map(p=>p.score);if(sc[0]>sc[1])wins++;
}
console.log('normal wins vs random: '+wins+' of '+N6);
ok(wins>=9,'normal wins '+wins+' of '+N6+', need 9');
const total=(Date.now()-T0)/1000;
ok(total<25,'file took '+total.toFixed(1)+' s, need under 25');
console.log('time '+total.toFixed(1)+' s');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
