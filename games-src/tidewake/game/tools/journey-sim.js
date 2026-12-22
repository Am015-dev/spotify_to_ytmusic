// Win rates of the Journey: seat 0 is the 'normal' computer (stands in for an average player), at Easy, Medium and Hard, expansions on and off.
// node tools/journey-sim.js [games=200] [part/parts, e.g. 0/4] [voyages v1,v2] [on|off|both]    prints one JSON line per voyage; tools/STORY.md holds the table
const {load}=require('./load');const X=load(['data.js','engine.js','ai.js','voyages.js'],';globalThis.__V={VOYAGES,voyageGame,CHARMS,push(v){CAMP_PUSH=v}}');const V=X.ctx.__V;
const A=process.argv.slice(2),N=+A[0]||200,[pt,pn]=(A[1]||'0/1').split('/').map(Number),only=A[2]&&A[2]!=='all'?A[2].split(','):null,which=A[3]||'both';
let bad=0;
// play N games of voyage v at level L; returns the win rate in percent. salt: other games than the ones it was tuned on
function rate(v,vi,L,on,N,salt){let w=0;for(let g=0;g<N;g++){const o=V.voyageGame(v,L,!!on,false);o.seats=o.seats.map(()=>'ai');o.seed=(vi*7919+g*104729+salt)>>>0;V.push(o.push);X.ai.setAiSeed(o.seed^0x5bd1);X.newGame(o);let k=0,charms=V.CHARMS[L],snap=null;
    while((X.G.phase!=='over'||charms&&snap&&!X.G.over.win.includes(0))&&k++<6000){
      // Osk's charm: the last own move is taken back and the dice fall anew (journey.js does the same)
      if(charms&&snap&&!X.G.ships[0].alive){charms--;X.G=JSON.parse(snap);X.G.rng=(X.G.rng^0x9E3779B9*(charms+1))|0;X.ai.setAiSeed(o.seed+charms+99);snap=null;continue}
      const s=X.ai.aiStep();if(s&&s.seat===0&&s.m.a!=='q')snap=JSON.stringify(X.G);if(!s||!X.performMove(s.m,s.seat).success){bad++;console.error('STUCK',v.id,L,g);break}}
    const iv=X.checkInvariants().filter(t=>/total|appears|Rift Gate count/.test(t));if(iv.length){bad++;console.error('INVARIANT',v.id,L,g,iv[0])}
    if(X.G.over&&X.G.over.win.includes(0))w+=v.alone||v.team?1:1/X.G.over.win.length}return Math.round(1000*w/N)/10}
// TUNE=1 (LV=2: only Hard): find c (or turns) for every level so that the win rate falls steadily: Easy 94 -> 66, Medium 80 -> 44, Hard 42 -> 14 over the 20 voyages
const GOAL=[[94,66],[80,44],[42,14]],goal=(vi,L)=>GOAL[L][0]+(GOAL[L][1]-GOAL[L][0])*vi/19;
if(process.env.TUNE){V.VOYAGES.forEach((v,vi)=>{if(vi%pn!==pt||only&&!only.includes(v.id))return;const out={id:v.id};
  for(let L=+(process.env.LV||0);L<(process.env.LV?+process.env.LV+1:3);L++){const T=goal(vi,L);let best=null;const f=v.alone?'turns':'c';if(!v[f])v[f]=[0,0,0];const at=x=>{v[f][L]=x;const r=rate(v,vi,L,1,N,13);if(!best||Math.abs(r-T)<Math.abs(best.r-T))best={x,r};return r};
    if(v.alone){for(let x=5;x<=40;x++)if(at(x)<T-4)break}else{let lo=0,hi=100;for(let k=0;k<5;k++){const x=Math.round((lo+hi)/10)*5;if(at(x)<T)lo=x;else hi=x}at(lo)}
    v[f][L]=best.x;(out[f]=out[f]||[]).push(best.x);(out.r=out.r||[]).push(best.r);(out.goal=out.goal||[]).push(Math.round(T))}
  console.log(JSON.stringify(out))});process.exit(bad?1:0)}
V.VOYAGES.forEach((v,vi)=>{if(vi%pn!==pt||only&&!only.includes(v.id))return;const r={id:v.id};
  for(const on of which==='both'?[1,0]:[which==='on'?1:0]){if(!on&&!v.ex)continue;r[on?'on':'off']=(process.env.LV?[+process.env.LV]:[0,1,2]).map(L=>rate(v,vi,L,on,N,900001))}
  console.log(JSON.stringify(r))});
if(bad){console.error('BAD',bad);process.exit(1)}
