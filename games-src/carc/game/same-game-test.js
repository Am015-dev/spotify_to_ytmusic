// same-game-test.js: with every new switch off the game is move for move the same as before the added boxes (22 Dec 2026).
// Games 3 and 4 (with Merchants) were recorded again after seven field contacts of that box were corrected; the old engine with the corrected tiles gives the same marks.
// node same-game-test.js            compares; node same-game-test.js --print   prints the marks (run on the old engine to record them)
const fs=require('fs'),vm=require('vm'),C=require('crypto');const D=(process.env.RV_SRC||__dirname+'/src')+'/';
const files=['data.js','exp-data.js','geo.js','engine.js','engine-exp.js','engine-exp2.js','engine-exp3.js','ai.js'].filter(f=>fs.existsSync(D+f));
const src=files.map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+';globalThis.__X={get G(){return G},newGame,setSeed,sideToAct,performMove,aiMove,UI}';
const CASES=[[2,{},'normal'],[3,{abb:true},'easy'],[4,{river:true,ic:true,tb:true,abb:true},'normal'],[2,{ic:true,tb:true},'hard'],[5,{river:true},'normal'],[6,{ic:true},'easy']];
const WANT=JSON.parse(fs.existsSync(__dirname+'/same-game.json')?fs.readFileSync(__dirname+'/same-game.json','utf8'):'[]');
const got=CASES.map(([np,ex,lv],i)=>{const ctx={console,Math,JSON};vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__X;X.UI.sim=1;X.setSeed(4100+i);X.newGame({np,ex,lv:Array(np).fill(lv),mode:'ai',draw:1});
  const h=C.createHash('md5');let n=0;while(!X.G.over&&n++<1500){const s=X.sideToAct(),m=X.aiMove(s);const r=X.performMove(m,s);if(!r.success)throw new Error(r.error);h.update(s+JSON.stringify(m))}
  return X.G.pl.map(p=>p.score).join('-')+' '+h.digest('hex').slice(0,12)});
if(process.argv[2]==='--print'){console.log(JSON.stringify(got));process.exit(0)}
let bad=0;got.forEach((g,i)=>{if(g!==WANT[i]){bad++;console.log('FAIL game',i,'expected',WANT[i],'got',g)}});console.log(got.length-bad+' same, '+bad+' different');process.exit(bad||!WANT.length?1:0);
