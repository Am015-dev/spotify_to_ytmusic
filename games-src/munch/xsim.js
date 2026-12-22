// fast computer-vs-computer runs without a page: cards.js + engine.js + ai.js in one VM.
// node xsim.js <expansions: none | a,b,c> [games=300] [seats=4] [json]   -> length, stuck games, errors, win rate per race and class (the one a hero held longest)
const fs=require('fs'),vm=require('vm'),path=require('path');
function load(){const errs=[];const c=vm.createContext({console:{log(){},error:(...a)=>errs.push(a.map(String).join(' '))},Date,Math,JSON,setTimeout(){},clearTimeout(){},localStorage:{getItem(){return null},setItem(){}}});
  const src=['cards.js','cards-x.js','engine.js','ai.js'].filter(f=>fs.existsSync(path.join(__dirname,f))).map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
  vm.runInContext(src+'\nvar storyLog=()=>{},storyRec=f=>f(),refresh=()=>{},storyGear=()=>false,PB={q:[]};schedule=()=>{};ANIM=0;AIDELAY=0;globalThis.X=s=>eval(s);',c);return {run:s=>c.X(s),errs}}
module.exports={load};
if(require.main===module){const ex=(process.argv[2]||'none').split(',').filter(x=>x!=='none'),N=+process.argv[3]||300,NP=+process.argv[4]||4;const {run,errs}=load();
  const r=JSON.parse(run(`(function(){DEFEX={${ex.map(e=>e+':true').join(',')}};const out={n:0,stuck:0,turns:[],tr:{},inv:[],used:{}};
  for(let g=0;g<${N};g++){setSeed(5000+g*13);newGame('ai',${NP});const hold=G.pl.map(()=>({}));let lt=0,st=0;
    for(;st<30000&&!G.winner;st++){const s=sideToAct();const m=aiMove(s);if(!m){out.stuck++;break}const q=performMove(m,s);if(!q.success){console.error('rejected '+q.error);const v=validMoves(s).filter(x=>x.act!=='sell');performMove(v[v.length-1],s)}
      if(m.act!=='play')out.used[m.act]=(out.used[m.act]||0)+1;
      if(G.turn!==lt){lt=G.turn;if(out.inv.length<5){const v=checkInvariants();if(v.length)out.inv.push(g+': '+v[0])}G.pl.forEach((p,i)=>races(p).concat(p.cls.length?classes(p):['no class']).forEach(t=>hold[i][t]=(hold[i][t]||0)+1))}}
    if(!G.winner||/^Time/.test(G.winText)){out.stuck++;continue}out.n++;out.turns.push(G.turn);const w=+G.winner.slice(1)-1;
    G.pl.forEach((p,i)=>{const RC=['human','elf','dwarf','halfling','orc','gnome'],top=l=>Object.entries(hold[i]).filter(([k])=>l(k)).sort((a,b)=>b[1]-a[1])[0];for(const t of [top(k=>RC.includes(k)),top(k=>!RC.includes(k))])if(t){const z=out.tr[t[0]]=out.tr[t[0]]||[0,0];z[1]++;if(i===w)z[0]++}})}
  out.cards=Object.keys(G.C).length;return JSON.stringify(out)})()`));
  const t=r.turns.sort((a,b)=>a-b),avg=t.reduce((a,b)=>a+b,0)/t.length;const line={ex:ex.join('+')||'base',cards:r.cards,games:r.n,stuck:r.stuck,errors:errs.length,inv:r.inv.length,turns:+avg.toFixed(1),median:t[t.length>>1],max:t[t.length-1],win:Object.fromEntries(Object.entries(r.tr).map(([k,[w,n]])=>[k,`${(100*w/n).toFixed(0)}% of ${n}`]))};
  console.log(JSON.stringify(line));if(r.inv.length)console.log(r.inv);if(errs.length)console.log([...new Set(errs)].slice(0,5));if(process.argv[5])console.log(r.used)}
