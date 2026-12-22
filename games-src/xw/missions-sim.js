// computer against computer: node missions-sim.js <escort|drive|relay|dogfight> <games> [level of faction 0] [level of faction 1] [100 = 100-point squads]
// Prints wins per faction, rounds, errors. Exit 1 on a stuck game, an error or a broken invariant.
const run=require('./headless')();const [k='escort',N='100',l0='normal',l1='normal',big]=process.argv.slice(2);
const w=[0,0,0],rounds=[],why={},bad=[];const t0=Date.now();
for(let i=0;i<+N;i++){const flip=i%2;/* either side of the mat */
  try{run(`{const fac=${flip?'[1,0]':'[0,1]'},lv=['${l0}','${l1}'],ex=${big?'{w1:1,w2:1,w3:1}':'{}'};DEFSEED=null;var SQ=null;${big?`{let s=${i}*7919+1;const r=n=>{s=(s*1103515245+12345)>>>0;return (s>>>8)%n};SQ=fac.map(f=>randomSquad(f,100,ex,r))}`:''}
    newGame({fac,mission:'${k}',big:${!!big},squads:SQ||undefined,sizeK:'${k}'==='dogfight'&&!SQ?'core':undefined,ex,players:fac.map(f=>({human:false,lvl:lv[f]})),seed:${1000+i}})}`);
    let n=0,inv=[];while(!run('G.winner')&&n++<4000){run('aiStep()');if(n%7===0){inv=run('checkInvariants()');if(inv.length)break}}
    if(!run('G.winner'))bad.push(`seed ${1000+i}: stuck at round ${run('G.round')} ${run('G.phase')} ${inv.join('; ')}`);
    else{const g=run('G');const f=g.winner==='draw'?2:g.fac[+g.winner[1]-1];w[f]++;rounds.push(g.round);const t=g.winText.replace(/^.*?wins: |^Time.*/,x=>x.startsWith('Time')?'time':'').replace(/^.* (escaped|brought)/,'$1');why[t]=(why[t]||0)+1}
  }catch(e){bad.push(`seed ${1000+i}: ${e.stack.split('\n').slice(0,3).join(' | ')}`)}}
rounds.sort((a,b)=>a-b);console.log(`${k}${big?' 100':''} ${N} games (${l0} v ${l1}): faction 0 wins ${w[0]}, faction 1 wins ${w[1]}, draws ${w[2]}; rounds ${rounds[0]}-${rounds[rounds.length-1]}, median ${rounds[rounds.length>>1]}; ${((Date.now()-t0)/1000).toFixed(0)} s`);
console.log(JSON.stringify(why));bad.slice(0,6).forEach(b=>console.log('BAD',b));process.exit(bad.length?1:0);
