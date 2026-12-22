// The journey by simulation: node campsim.js [games=100] [stops=all|1,5-8] [levels=easy,medium,hard] [court]     (run several stops at once with & )
// My seat is played by a sensible beginner (LV.newcomer: the suggestions, loosely followed). Rivals, table and own rule are the stop's (src/journey-rules.js).
const D='./src/';global.TB=require(D+'data.js');require(D+'engine.js');require(D+'ai.js');require(D+'journey-rules.js');
const C=require('../campaign.json').chapters,[,,N0,W,L,court]=process.argv,N=+N0||100;
const S=(W&&W!=='all'?W:'1-'+C.length).split(',').flatMap(s=>{const [a,b]=s.split('-').map(Number);return Array.from({length:(b||a)-a+1},(_,i)=>a+i)});
for(const n of S){const d=C[n-1],out=[];
 for(const lv of (L||'easy,medium,hard').split(',')){let w=0,me=0,op=0,mk=0;const ls=TBJ.levels(d,lv),f=TBJ.factions(d,court),games=TBJ.skill(d,lv)>10?Math.min(N,100):N;
  for(let g=0;g<games;g++){const G=TB.newGame(Object.assign({players:f.map((x,i)=>({faction:x,name:'P'+i,ai:i?ls[i-1]:null})),seed:(+process.env.SEED||9000)+n*1000+g*17},TBJ.options(d)));TBJ.apply(G,d);let s=0;
   while(G.phase!=='over'&&s++<9000){const p=TB.pending(G);if(!p)break;for(const t of p.seats.slice()){const q=TB.pending(G);if(!q||!q.seats.includes(t))continue;const r=TB.apply(G,TBJ.choose(G,t,t?ls[t-1]:'newcomer',{samples:3}));if(!r.ok)throw new Error('stop '+n+': '+r.err)}}
   if(!G.over)throw new Error('stop '+n+' did not end');if(G.over.winner===0)w++;me+=G.pl[0].inf;op+=Math.max(...G.pl.slice(1).map(p=>p.inf))}
  out.push(lv+' '+(100*w/games).toFixed(0)+'% ('+(me/games).toFixed(0)+':'+(op/games).toFixed(0)+(games<N?', '+games+' games':'')+')')}
 console.log(String(n).padStart(2),d.id.padEnd(4),d.title.padEnd(26),(f=>f.length+'p '+d.setup.length)(TBJ.factions(d,court)).padEnd(12),out.join('  '))}
