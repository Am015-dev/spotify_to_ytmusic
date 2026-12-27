// headless win rates of the story stops: node journey-sim.js [games=30] [stops=all or 1-4,9] [levels=easy,medium,hard]
// each stop is a chapter of campaign.json (stop 1 = c1). A game uses the chapter's setup, its help for the level, its twist and goal, and its start.
// 4 child processes; seeds are fixed (1000 + stop*10000 + level*1000 + game), so a run can be repeated exactly.
const fs=require('fs'),vm=require('vm'),path=require('path'),cp=require('child_process');
const files=['data-gen.js','data.js','cards-ev.js','cards-adv.js','driftwood-cards.js','text.js','engine.js','phases.js','driftwood.js','scen.js','driftwood-isles.js','driftwood-letters.js','moves.js','ship.js','survey.js','survey-ship.js','survey-sea.js','survey-tribes.js','voyage-sea.js','voyage-tribes.js','survey-fever.js','logbook.js','logbook-tales.js','logbook-lands.js','logbook-folk.js','logbook-roads.js','logbook-peaks.js','dark-cards.js','dark.js','dark-isles.js','dark-journey.js','dark-diary.js','ai.js'];
const SRC=files.map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')+'\n;globalThis.__={get G(){return G},newGame,setSeed,aiPlanBest,startActions,planOpen,answer,aiChoose,UI};';
const CHAPTERS=()=>JSON.parse(fs.readFileSync(process.env.CAMP||path.join(__dirname,'campaign.json'),'utf8')).chapters;
const LEVELS=['easy','medium','hard'],WORKERS=+process.env.WORKERS||4;

function runOne(t){
  const C=CHAPTERS()[t.stop-1];const setup=Object.assign({},C.setup,(C.help||{})[t.level]);const start={};   // journey.js campLevel: no start goods
  const ctx={console:{log(){},error(){}},Math,JSON,Date,setTimeout:()=>0,clearTimeout(){},localStorage:{getItem(){return null},setItem(){},removeItem(){}},refresh(){},performance:{now:()=>Date.now()}};
  vm.createContext(ctx);let err=null,X=null;
  try{
    vm.runInContext(SRC,ctx);X=ctx.__;X.setSeed(t.seed);X.UI.pause=true;
    X.newGame({mode:'ai',scen:setup.scen,chars:setup.chars,friday:setup.friday,dog:setup.dog,items:setup.items,diff:setup.diff,noIntro:true,cmp:{id:C.id,goal:C.goal,twist:C.twist||null,start}});
    let steps=0;
    while(!X.G.over&&steps++<400){
      if(X.G.q){X.answer(X.aiChoose(X.G.q.title,X.G.q.opts,X.G.chars[X.G.q.who],X.G.q)||0);continue}
      if(X.planOpen()){X.aiPlanBest();if(X.G.over)break;const e=X.startActions();if(e){err='plan: '+e;break}}
    }
  }catch(e){err=e.message}
  const G=X&&X.G;
  const win=!!(G&&G.over&&G.over.win);
  const why=G&&G.over?G.over.why:(err?'error: '+err:'no end');
  return {stop:t.stop,level:t.level,win,round:G?G.round:0,why,err:!!err};
}

function worker(tasks){
  const out=tasks.map(runOne);process.stdout.write(JSON.stringify(out));
}

function parseStops(arg,n){
  if(!arg||arg==='all')return Array.from({length:n},(_,i)=>i+1);
  const set=new Set();
  for(const part of arg.split(',')){
    const m=/^(\d+)(?:-(\d+))?$/.exec(part.trim());if(!m)throw new Error('bad stops "'+arg+'" (use all or e.g. 1-4,9)');
    const a=+m[1],b=m[2]?+m[2]:a;if(a<1||b>n||a>b)throw new Error('stops must be between 1 and '+n+': "'+part+'"');
    for(let i=a;i<=b;i++)set.add(i)}
  return [...set].sort((x,y)=>x-y);
}

async function main(argv){
  const games=+argv[0]||30;
  const chapters=CHAPTERS();
  const stops=parseStops(argv[1],chapters.length);
  const levels=(argv[2]||'easy,medium,hard').split(',').map(s=>s.trim()).filter(Boolean);
  for(const l of levels)if(!LEVELS.includes(l))throw new Error('unknown level "'+l+'" (easy, medium, hard)');

  const tasks=[];
  for(const s of stops)for(const l of levels){const li=LEVELS.indexOf(l);for(let g=0;g<games;g++)tasks.push({stop:s,level:l,seed:1000+s*10000+li*1000+g})}
  const buckets=Array.from({length:WORKERS},()=>[]);tasks.forEach((t,i)=>buckets[i%WORKERS].push(t));
  const t0=Date.now();
  const results=(await Promise.all(buckets.filter(b=>b.length).map(b=>new Promise((res,rej)=>{
    cp.execFile(process.execPath,[__filename,'--worker',JSON.stringify(b)],{maxBuffer:1<<26},(e,stdout)=>{if(e)return rej(e);try{res(JSON.parse(stdout))}catch(x){rej(x)}})}))))
    .flat();

  const cell={};const per={};
  for(const r of results){
    const k=r.stop+'|'+r.level;(cell[k]=cell[k]||{n:0,w:0,errs:0,loss:{}});cell[k].n++;if(r.win)cell[k].w++;else{cell[k].loss[r.why]=(cell[k].loss[r.why]||0)+1}if(r.err)cell[k].errs++;
    (per[r.stop]=per[r.stop]||{days:0,n:0});per[r.stop].days+=r.round;per[r.stop].n++;
  }
  const pct=(w,n)=>n?Math.round(w/n*100)+'%':'-';
  const head=['Stop','Chapter',...levels.map(l=>l+' win'),'avg last day','top loss on medium'];
  const rows=[head,head.map(()=>'---')];
  for(const s of stops){
    const C=chapters[s-1];const cells=levels.map(l=>cell[s+'|'+l]||{n:0,w:0,loss:{}});
    let top='-';
    if(levels.includes('medium')){const m=cell[s+'|medium'];if(m&&Object.keys(m.loss).length){const [why,c]=Object.entries(m.loss).sort((a,b)=>b[1]-a[1])[0];top=`${why.replace(/\|/g,'/')} (${c}/${m.n})`}else top='none lost'}
    const p=per[s]||{days:0,n:0};
    rows.push([String(s),C.title,...cells.map(c=>pct(c.w,c.n)),p.n?(p.days/p.n).toFixed(1):'-',top]);
  }
  for(const r of rows)console.log('| '+r.join(' | ')+' |');
  const errs=results.filter(r=>r.err).length;
  console.log(`\n${games} games per stop and level, seeds 1000+ (fixed), ${tasks.length} games in ${WORKERS} processes, ${Date.now()-t0}ms${errs?`, ${errs} games ended by an error or a stuck plan`:''}.`);
}

if(process.argv[2]==='--worker')worker(JSON.parse(process.argv[3]));
else main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exit(1)});
