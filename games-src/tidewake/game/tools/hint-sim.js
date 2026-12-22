// Does the Hint play the game for me? Win rates of seat 0 on the Journey by how it chooses its tiles.
// node tools/hint-sim.js <level 0-2> <games> <policy> [part/parts] [voyages]
//   sensible  the 'normal' computer: an average player who thinks for himself (the measure of journey-sim.js)
//   hint      asks the Hint about every tile in the order he holds them and lays the first one it has nothing against (else the one with the fewest dangers)
//   place     only taps Place: the tile the page picks up first
//   safest    the old button (gone from the game since 22 Dec, kept here to compare)
const {load}=require('./load');
const OLD=`function surv2(B,seat,after){const S=B.ships[seat];if(!S||!S.alive||S.x==null)return .5;let tot=0;
  for(let t=0;t<35;t++){const hand=after.concat([t]);let best=0;
    for(let ci=0;ci<hand.length&&best<1;ci++){const c=hand[ci];if(!isCur(c))continue;
      for(let r=0;r<4&&best<1;r++){const sim=simPlace(B,S.x,S.y,c,r);const o=sim.res[seat];if(!o||o.st==='edge'||o.st==='mon'||sim.coll.includes(seat))continue;
        if(o.st==='gate'){best=Math.max(best,.5);continue}
        const h2=hypo(B,S,c,r),S2=h2.B.ships[seat];if(!S2||!S2.alive||S2.x==null)continue;
        const p=safeOpts(h2.B,S2,hand.filter((x,i)=>i!==ci))>0?1:drawSafe(h2.B,S2);if(p>best)best=p}}
    tot+=best}
  return tot/35}
function advise(K,seat,o){o=o||{};const L=Object.assign({},AILV.hard,{look:o.look!=null?o.look:0});const W2=o.w2!=null?o.w2:700;CUR_RNG=mkRng((kHash(K)^0x5bd1e995)>>>0);MCC={};
  const mv=genMoves(K,seat);const out=[];const hand=K.hands[seat];
  for(const m of mv){let sc=scoreMove(K,seat,m,L),info={tier:3};
    if(m.a==='place'){const S=K.ships[m.s],tile=hand[m.t];const hy=hypo(K,S,tile,m.r);info.sinks=hy.dead.includes(seat);info.hurts=hy.dead.some(i=>i!==seat&&sameTeam(K,i,seat));
      if(info.sinks)info.tier=0;
      else{const S2=hy.B.ships[seat];const after=hand.filter((c,i)=>i!==m.t);
        if(S2&&S2.alive&&S2.x!=null){info.n=safeOpts(hy.B,S2,after);info.fd=drawSafe(hy.B,S2);info.pl=info.n>0?0:1-info.fd;info.s2=surv2(hy.B,seat,after);
          sc+=W2*(info.s2-1);info.trap2=info.s2<.35;
          info.tier=info.pl>=.999||info.s2<.02?1:(info.trap2?2:3);
          info.rk=sinkRisk(hy.B,seat,null,2000);info.dg=1-(1-info.rk)*Math.max(.02,info.s2)}
        else if(S2&&S2.alive)info.tier=2}
      if(info.hurts)sc-=400}
    else if(m.a==='cannon'){info.rk=sinkRisk(Object.assign({},K,{mons:K.mons.filter(x=>x.id!==m.m)}),seat);info.dg=info.rk}
    else if(m.a==='pass'){info.rk=sinkRisk(K,seat);info.dg=info.rk}
    out.push({m,sc,info})}
  // the star: never a sinking move; then the lowest chance of being out within two turns (a leviathan before my next turn, or no safe tile after it), to the whole percent; ties go to the computer's own score
  const dg=x=>x.info.tier===0?9:x.info.dg!=null?Math.round(x.info.dg*100):x.info.tier>=3?50:x.info.tier===2?70:95;
  out.sort((a,b)=>(b.info.tier===0?0:1)-(a.info.tier===0?0:1)||dg(a)-dg(b)||b.sc-a.sc);return out}
`;
const X=load(['data.js','engine.js','ai.js','voyages.js'],OLD+';globalThis.__V={VOYAGES,voyageGame,CHARMS,dangers,push(v){CAMP_PUSH=v},old:s=>advise(knowledge(s),s)[0].m}');const V=X.ctx.__V;
const [L,N,who,part,only]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]||'0/1',process.argv[6]],[pt,pn]=part.split('/').map(Number);
function pick(s){const mv=X.validMoves(s),pl=mv.filter(m=>m.a==='place'&&m.s===s);if(!pl.length)return null;if(who==='safest')return V.old(s);
  const K=X.knowledge(s);let best=null,n=99;for(const m of pl){const d=V.dangers(K,s,m),k=d.some(x=>x.k==='sinks')?50:who==='place'?0:d.length;if(k<n){n=k;best=m}if(!k)break}return best}
let sum=0,cnt=0;
V.VOYAGES.forEach((v,vi)=>{if(vi%pn!==pt||only&&!only.split(',').includes(v.id))return;let w=0;
  for(let g=0;g<N;g++){const o=V.voyageGame(v,L,true,false);o.seats=o.seats.map(()=>'ai');o.seed=(vi*7919+g*104729+900001)>>>0;V.push(o.push);X.ai.setAiSeed(o.seed^0x5bd1);X.newGame(o);let k=0,charms=V.CHARMS[L],snap=null;
    while((X.G.phase!=='over'||charms&&snap&&!X.G.over.win.includes(0))&&k++<6000){
      if(charms&&snap&&!X.G.ships[0].alive){charms--;X.G=JSON.parse(snap);X.G.rng=(X.G.rng^0x9E3779B9*(charms+1))|0;X.ai.setAiSeed(o.seed+charms+99);snap=null;continue}
      const s=X.sideToAct();if(s<0)break;let m=null;if(s===0&&!X.G.q){snap=JSON.stringify(X.G);if(who!=='sensible'&&X.G.phase==='play')m=pick(0)}
      if(!m)m=X.ai.aiMove(s);if(!m||!X.performMove(m,s).success){console.error('STUCK',v.id,g);process.exitCode=1;break}}
    if(X.G.over&&X.G.over.win.includes(0))w+=v.alone||v.team?1:1/X.G.over.win.length}
  sum+=100*w/N;cnt++;console.log(JSON.stringify({id:v.id,L,who,win:Math.round(100*w/N)}))});
console.log(JSON.stringify({id:'mean',L,who,win:Math.round(sum/cnt)}));
