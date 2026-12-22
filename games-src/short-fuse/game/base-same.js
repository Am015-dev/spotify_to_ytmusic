// With every extra box off, jobs 1-66 must play move for move as before the extra boxes existed: one computer game per job (easy crew),
// all moves and log lines hashed. BASE was taken from the code before the first extra job.   node base-same.js [srcDir]
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');const D=process.argv[2]||__dirname+'/src';
const src=['data.js','engine.js','ai.js','facts.js','xjobs.js'].map(f=>D+'/'+f).filter(f=>fs.existsSync(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const X=vm.runInNewContext(src+';UI.sim=1;({get G(){return G},newGame,setSeed,setAiSeed,aiStep,performMove})',{console,Math,JSON,Date});
const BASE='0a009a08b6615e105a93b4c43d791071c8cdb89f';const h=crypto.createHash('sha1');
for(let n=1;n<=66;n++){const np=n===34||n===65?3:2+n%4;X.setSeed(1000+n);X.setAiSeed(n);X.newGame({np,mission:n,mode:'ai',level:'easy'});let k=0;
  while(!X.G.over&&k++<1500){const s=X.aiStep();if(!s)break;h.update(JSON.stringify(s));X.performMove(s.m,s.seat)}h.update(X.G.log.map(l=>l.t).join('\n')+X.G.winText)}
const got=h.digest('hex');console.log(got===BASE?'PASS: jobs 1-66 play exactly as before':'FAIL: jobs 1-66 changed ('+got+')');process.exit(got===BASE?0:1);
