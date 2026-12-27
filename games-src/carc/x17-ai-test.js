// x17-ai-test.js: computer players with the bridge box (switch sp): bridges, keeps, the bazaar.
// Run: node games-src/carc/x17-ai-test.js  -> FAIL lines, use counts, then "N passed, M failed"; exit 1 on failure
const fs=require('fs'),vm=require('vm');const D=(process.env.RV_SRC||__dirname+'/game/src')+'/';
const src=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},set G(v){G=v},newGame,setSeed,performMove,validMoves,checkInvariants,UI,sideToAct,aiMove,legalPlacements,bridgePlacements,isLegal,key,TT};';
function fresh(ex,np,seed,lv){const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.setSeed(seed);X.UI.sim=1;X.newGame({np,mode:'ai',ex,lv:lv||Array(np).fill('normal')});return X}
// own small generator (mulberry32), so the random mover does not depend on Math.random
function gen(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^t>>>15,t|1);r^=r+Math.imul(r^r>>>7,r|61);return ((r^r>>>14)>>>0)/4294967296}}
let pass=0,fail=0;const ok=(c,n)=>{if(c)pass++;else{fail++;console.log('FAIL '+n)}};
const used={},stats={bridgeLaid:0,keepBuilt:0,soldAbove0:0,computerBridgeMoves:0,bridgeActs:0};
const MAXM=20000;
// the number of bridged tiles on the board
const onBoard=X=>X.G.order.filter(k=>X.TT[X.G.tiles[k].t].br).length;
// one whole game: the seats in lvs are computer seats (aiMove); a seat with lvs null plays a random legal move
function play(X,lvs,rnd,name){let moves=0,bad=null,keeps=X.G.keeps?X.G.keeps.length:0;
  while(!X.G.over&&moves<MAXM){const s=X.sideToAct();let m;
    if(lvs[s]){m=X.aiMove(s);if(!m){bad='aiMove gave nothing in '+X.G.step;break}}
    else{const ms=X.validMoves(s);if(!ms.length){bad='no move for random seat';break}m=ms[Math.floor(rnd()*ms.length)]}
    used[m.act]=(used[m.act]||0)+1;
    if(m.act==='bridge'&&lvs[s])stats.bridgeActs++;
    if(m.b&&lvs[s])stats.computerBridgeMoves++;
    if(X.G.step==='baz'&&(m.act==='take'||m.act==='sell')&&X.G.baz.bid>0)stats.soldAbove0++;
    const r=X.performMove(m,s);if(!r.success){bad='refused '+JSON.stringify(m)+' '+r.error;break}
    moves++;
    if(onBoard(X)>0)stats.bridgeLaid=Math.max(stats.bridgeLaid,1);
    const kn=X.G.keeps?X.G.keeps.length:0;if(kn>keeps)stats.keepBuilt+=kn-keeps;keeps=kn;
    const v=X.checkInvariants();if(v.length){bad='invariants: '+v.slice(0,3).join('; ');break}}
  ok(!bad,name+' '+(bad||''));ok(X.G.over,name+' game ends');
  const v=X.checkInvariants();ok(!v.length,name+' invariants at end: '+v.slice(0,3).join('; '));
  return X}
const SP={sp:true};
// block 1: computer seats at normal, np 2 to 5, bridge box only
for(let np=2;np<=5;np++)for(let seed=1;seed<=2;seed++){const name='sp np'+np+' seed'+seed;play(fresh(SP,np,seed),Array(np).fill(true),gen(seed),name)}
// block 2: one game at hard
play(fresh(SP,2,11,['hard','hard']),[true,true],gen(11),'sp hard np2 seed11');
// block 3: a mixed table, easy normal hard
play(fresh(SP,3,12,['easy','normal','hard']),[true,true,true],gen(12),'sp mixed easy/normal/hard np3');
// block 4: np 3 with the other switches on
play(fresh({sp:true,ic:true,tb:true,wy:true,tw:true,kr:true,ab:true},3,13),[true,true,true],gen(13),'sp+ic,tb,wy,tw,kr,ab np3');
// block 5: a made-up position: a field tile below the start tile, one free square beside it, and a crossroads in hand: only a bridge on the neighbour helps
let found=null;
{const X=fresh(SP,2,1,['normal','normal']),kind=e=>X.TT.findIndex(d=>d.set==='base'&&d.e.join('')===e);
  const put=t=>{X.G.cur.t=t};put(kind('FFFF'));X.performMove({act:'place',x:0,y:1,r:0},X.sideToAct());while(X.G.step==='fig')X.performMove({act:'skip'},X.sideToAct());
  put(kind('RRRR'));X.G.frontier={'1,1':1};const s=X.sideToAct(),bp=X.bridgePlacements(X.G.cur.t,s,false);
  if(X.G.step==='place'&&!X.legalPlacements(X.G.cur.t).length&&bp.length&&!bp.some(q=>q.b[0]===X.key(q.x,q.y)))found={X,s}}
ok(!!found,'no position with a neighbour-bridge-only tile was found');
if(found){const X=found.X,s=found.s;const m=X.aiMove(s);
  ok(m&&m.act==='place'&&m.b&&m.b[0]!==X.key(m.x,m.y),'aiMove gave no neighbour-bridge placement: '+JSON.stringify(m));
  ok(m&&X.isLegal(m,s),'the neighbour-bridge placement is not legal: '+JSON.stringify(m));
  const r=m?X.performMove(m,s):{success:false};ok(r.success,'placing the neighbour-bridge tile was refused');
  if(r.success){const f=X.aiMove(s);ok(f&&X.isLegal(f,s),'no legal figure move after the bridge placement: '+JSON.stringify(f));{const v=X.checkInvariants().filter(q=>!/^tiles/.test(q));ok(!v.length,'invariants after the bridge placement: '+v.slice(0,3).join('; '))}}}
// block 6: normal beats random: seat 0 normal computer, seat 1 random legal moves, two seats, bridges on
let wins=0;const N6=10;
for(let seed=1;seed<=N6;seed++){const X=fresh(SP,2,100+seed,['normal','normal']);const rnd=gen(seed*104729+2);let moves=0,bad=null;
  while(!X.G.over&&moves<MAXM){const s=X.sideToAct();let m;
    if(s===0)m=X.aiMove(0);else{const ms=X.validMoves(s);if(!ms.length){bad='no move';break}m=ms[Math.floor(rnd()*ms.length)]}
    if(!m){bad='no move';break}
    const r=X.performMove(m,s);if(!r.success){bad='move failed '+r.error;break}moves++}
  ok(!bad&&X.G.over,'vs random seed'+seed+' '+(bad||'no end'));
  const sc=X.G.pl.map(p=>p.score);if(sc[0]>sc[1])wins++;
}
console.log('moves used: '+Object.keys(used).sort().map(k=>k+' '+used[k]).join(', '));
console.log('bridges laid on board: '+stats.bridgeLaid+', computer placements with a bridge: '+stats.computerBridgeMoves+', bridge acts (must be 0 from computer): '+stats.bridgeActs);
console.log('keeps built: '+stats.keepBuilt+', bazaar tiles sold above 0: '+stats.soldAbove0);
console.log('normal wins vs random: '+wins+' of '+N6);
ok(stats.bridgeLaid>0,'no bridge was laid in any game');
ok(stats.keepBuilt>0,'no keep was built in any game');
ok(stats.soldAbove0>0,'no bazaar tile was sold above 0');
ok(wins>=9,'normal wins '+wins+' of '+N6+', need 9');
console.log(pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
