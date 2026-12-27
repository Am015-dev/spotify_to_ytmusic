// The day summary must add up: start + every named cause = end, for food, dry food, wood and fur, and no cause may be missing.
// node daysum-test.js   (several computer-only games, no page)
const fs=require('fs'),vm=require('vm');const DIR=__dirname+'/';
const files=['data-gen.js','data.js','cards-ev.js','cards-adv.js','driftwood-cards.js','text.js','engine.js','phases.js','driftwood.js','scen.js','driftwood-isles.js','driftwood-letters.js','moves.js','ship.js','survey.js','survey-ship.js','survey-sea.js','survey-tribes.js','voyage-sea.js','voyage-tribes.js','survey-fever.js','logbook.js','logbook-tales.js','logbook-lands.js','logbook-folk.js','logbook-roads.js','logbook-peaks.js','dark-cards.js','dark.js','dark-isles.js','dark-journey.js','dark-diary.js','ai.js','story.js'];
const src='const esc=s=>String(s),$=()=>null;'+files.map(f=>fs.readFileSync(DIR+f,'utf8')).join('\n')+'\n;globalThis.__={get G(){return G},newGame,setSeed,aiPlanBest,startActions,planOpen,answer,aiChoose,UI,dayChanges,resWhy,beatState};';
let days=0,bad=0;
for(let seed=1;seed<=6;seed++){const ctx={console,Math,JSON,Date,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem(){return null},setItem(){},removeItem(){}},refresh(){},render(){},performance:{now:()=>Date.now()},document:{querySelector(){return null},addEventListener(){}}};
  vm.createContext(ctx);vm.runInContext(src,ctx);const X=ctx.__;X.setSeed(seed);X.UI.pause=true;X.newGame({scen:'marooned',chars:['carpenter','cook'],mode:'ai',diff:'standard',items:2,friday:true});let n=0;
  while(!X.G.over&&n++<400){if(X.G.q){X.answer(X.aiChoose(X.G.q.title,X.G.q.opts,X.G.chars[X.G.q.who],X.G.q)||0);continue}if(X.planOpen()){X.aiPlanBest();if(X.startActions())break}}
  X.UI.beats.forEach((b,i)=>{if(b.kind!=='daysum')return;const h=X.dayChanges(i).map(x=>x.t).join('\n');for(const m of h.matchAll(/(Food|Dry food|Wood|Fur): (\d+) → (\d+)(?: \(([^)]*)\))?/g)){days++;const sum=[...(m[4]||'').matchAll(/([+−])(\d+)/g)].reduce((s,x)=>s+(x[1]==='+'?1:-1)*x[2],0);if(+m[2]+sum!==+m[3]){bad++;console.log('seed',seed,'does not add up:',m[0])}}})}
console.log(bad||!days?`FAIL ${bad} of ${days}`:`PASS ${days} lines add up`);process.exit(bad||!days?1:0);
