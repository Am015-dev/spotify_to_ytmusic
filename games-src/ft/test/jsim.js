// Headless journey runner: the real engine + AI + journey.js in a vm with a seeded Math.random (so every result repeats).
const fs=require('fs'),vm=require('vm');const D=__dirname+'/../src/';
const SRC=['data.js','djinns.js','engine.js','ai.js','journey.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n').replace(/if\(typeof module!=='undefined'\)module\.exports=[^;]*;/,'')+
 ';jInstallLevels(LVL);LVL.pnov={noise:1.8,depth:12000,bid:.12,ease:0,loose:.4,pool:.8,chase:6,tight:.45};LVL.pmed={noise:.7,depth:20000,bid:.3,ease:0};globalThis.__X={get G(){return G},newGame,setSeed,sideToAct,validMoves,performMove,aiMove,scoreOf,owner,finish,refillMarket,UI,J_STAGES,jSetup,jTick,jMetrics,jStars,jGoalMet};';
const script=new vm.Script(SRC);
function mk(seed){let s=seed>>>0||1;const M=Object.create(Math);M.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const ctx={console:{log(){},error(){}},Math:M,JSON,Date};vm.createContext(ctx);script.runInContext(ctx);return ctx.__X}
// plays one stage with the computer in your seat at level plv; returns metrics, stars and your decision count (for the time model)
function play(st,plv,seed,perks){const X=mk(seed*7919+st.id);X.UI.sim=1;X.jSetup(X,st,{plv,seed,perks});let n=0,mine=0;
  while(!X.G.over&&n++<8000){if(X.jTick(X,st))break;const side=X.sideToAct();if(side<0)break;const m=X.aiMove(side);if(!m)break;if(side===0)mine++;const r=X.performMove(m,side);if(!r.success)break}
  if(!X.G.over)return null;const m=X.jMetrics(X,st);return {stars:X.jStars(st,m),won:m.won,score:m.score,margin:m.margin,round:m.round,mine}}
module.exports={play,mk};
