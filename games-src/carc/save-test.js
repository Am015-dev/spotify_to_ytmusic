// save-test.js: a saved game of a version with fewer tiles loads right (fixSave): the abbey and the bridged kinds move with the end of the tile list.
// Run: node games-src/carc/save-test.js
const fs=require('fs'),vm=require('vm'),D=__dirname+'/game/src/',F=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'];
function load(cut){let src=F.map(f=>{let s=fs.readFileSync(D+f,'utf8');return f==='exp-data.js'&&cut?s+`\n;TT.length-=${cut};`:s}).join('\n')+';globalThis.X={get G(){return G},set G(v){G=v},TT,UI,newGame,setSeed,performMove,sideToAct,aiMove,checkInvariants,fixSave};';
  const c={console,Math,JSON};vm.createContext(c);vm.runInContext(src,c);c.X.UI.sim=1;return c.X}
let bad=0;const ex={ab:true,sp:true,wy:true,ic:true};
for(let seed=1;seed<=6;seed++){const A=load(8);A.setSeed(seed);A.newGame({np:3,mode:'ai',ex});for(let i=0;i<150&&!A.G.over;i++){const s=A.sideToAct();A.performMove(A.aiMove(s),s)}
  const ids=k=>k.TT,want=A.G.order.map(k=>A.TT[A.G.tiles[k].t].id),B=load(0);B.G=B.fixSave(JSON.parse(JSON.stringify(A.G)));
  const got=B.G.order.map(k=>B.TT[B.G.tiles[k].t].id),inv=B.checkInvariants();if(JSON.stringify(want)!==JSON.stringify(got)||inv.length){bad++;console.log('FAIL seed',seed,inv.slice(0,2),want.filter((w,i)=>w!==got[i]))}
  let n=0;while(!B.G.over&&n++<4000){const s=B.sideToAct();if(!B.performMove(B.aiMove(s),s).success){bad++;console.log('FAIL move',seed);break}}if(!B.G.over){bad++;console.log('FAIL end',seed)}}
console.log(bad?'SAVE FAIL '+bad:'SAVE PASS');process.exit(bad?1:0);
