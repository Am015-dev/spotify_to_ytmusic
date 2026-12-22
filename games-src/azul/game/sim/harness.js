// Headless match runner: loads the game's own DOM-free rule files (data, engine, ai, campaign twists) into a Node vm
// with a seeded Math.random and a fake clock. No browser. Same code the page runs.
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const SRC=path.join(__dirname,'..','src');
const Q=require('../src/quest-core.js');
function makeCtx(){
  const rng={s:1};const M=Object.create(Math);M.random=()=>{let t=(rng.s+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const ctx={Math:M,JSON,console,Object,Array,Number,String,Boolean,Infinity,NaN,setInterval(){},clearInterval(){},setTimeout(){}};
  vm.createContext(ctx);
  const code=['data.js','engine.js','ai.js','campaign.js'].map(f=>(f==='campaign.js'?'var beginGame=function(){};var $=()=>null;\n':'')+fs.readFileSync(path.join(SRC,f),'utf8')).join('\n')+
    '\n;this.__={get G(){return G},set G(v){G=v},UI,LVL,newGame,setSeed,validMoves,performMove,aiMove,sideToAct,checkInvariants,endBonus,WALLCOL,P,toolMoves,orderDone,orderState,floorPenalty,bonusOf,adjPts,STYLE,TOOLS,PAT,BONUS};';
  vm.runInContext(code,ctx,{filename:'sunglaze-rules.js'});
  const E=ctx.__;E.UI.sim=1;E.rng=rng;return E}
let E=null;const eng=()=>E||(E=makeCtx());
// bot policies: what a novice / average / expert human is modelled as (seat 0)
const POLICY={novice:{lv:'easy',slip:.55,top:5,sec:10},average:{lv:'normal',sec:7},expert:{lv:'hard',K:6,roll:2,sec:5}};
function setLv(E,o){const L=E.LVL;if(o.lv==='easy'){L.easy.slip=o.slip;L.easy.top=o.top||4;L.easy.k=0}if(o.lv==='hard'){L.hard.K=o.K||10;L.hard.roll=o.roll||2}}
// play one attempt of a level definition; returns result + simulated seconds (fake clock)
function playMatch(def,policy,seed,mods){const e=eng();mods=mods||Q.NOMODS;const pol=typeof policy==='string'?POLICY[policy]:policy;
  e.rng.s=(seed*2654435761)>>>0;e.setSeed(def.seed^(seed*7919));
  const L0={slip:e.LVL.easy.slip,top:e.LVL.easy.top,k:e.LVL.easy.k,K:e.LVL.hard.K,roll:e.LVL.hard.roll};
  e.newGame({np:def.np,ex:def.ex,seats:['human'].concat(Array(def.np-1).fill('ai')),lv:[pol.lv].concat(Array(def.np-1).fill(def.ai.lv))});
  const eff=Q.applyMods(def,mods);Q.applyLevel(e,eff);
  let t=12,n=0,hints=eff.hints;const rival={lv:def.ai.lv,slip:eff.slip,top:4,K:eff.K,roll:eff.roll}; // eff: market skills (smoke) change the rival's look-ahead
  while(!e.G.over&&n++<2000){const s=e.sideToAct();if(s<0)break;let m;
    if(s===0){if(hints>0&&e.G.phase==='offer'){hints--;setLv(e,POLICY.expert);e.G.pl[0].lv='hard';m=e.aiMove(0);e.G.pl[0].lv=pol.lv;t+=2}else{setLv(e,pol);m=e.aiMove(0)}t+=e.G.phase==='wall'?3:pol.sec}
    else{setLv(e,rival);m=e.aiMove(s);t+=.9}
    const r=e.performMove(m,s);if(!r.success)throw new Error(r.error)}
  Object.assign(e.LVL.easy,{slip:L0.slip,top:L0.top,k:L0.k});e.LVL.hard.K=L0.K;e.LVL.hard.roll=L0.roll;
  const g=e.G;t+=g.round*4;const res=Q.result(def,g,eff);res.sec=t;res.rounds=g.round;res.inv=e.checkInvariants();return res}
module.exports={playMatch,POLICY,eng};
