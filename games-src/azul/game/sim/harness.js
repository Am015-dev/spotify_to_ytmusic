// The game's own DOM-free rule files (data, engine, ai) with a seeded Math.random, for Node tests and simulations: the same code the page runs.
'use strict';
const fs=require('fs'),path=require('path');const SRC=path.join(__dirname,'..','src');
function makeEngine(){
  const rng={s:1};const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')Object.defineProperty(M,k,{value:Math[k]});
  M.random=()=>{let t=(rng.s+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const code=['data.js','engine.js','ai.js'].map(f=>fs.readFileSync(path.join(SRC,f),'utf8')).join('\n')+   // one function scope: four times faster than a vm sandbox
    '\n;return {get G(){return G},set G(v){G=v},UI,LVL,newGame,newRound,setSeed,validMoves,performMove,aiMove,sideToAct,checkInvariants,endBonus,WALLCOL,P,toolMoves,orderDone,orderState,floorPenalty,bonusOf,adjPts,STYLE,TOOLS,PAT,BONUS,PRINT,printAt};';
  const E=new Function('Math',code)(M);E.UI.sim=1;E.rng=rng;return E}
let E=null;const eng=()=>E||(E=makeEngine());
module.exports={eng};
