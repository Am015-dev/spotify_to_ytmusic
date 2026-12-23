// Story balance by simulation (headless, jsdom, drawing switched off): the player's seat is played by the computer at a
// chosen skill, against the chapter's rivals, twist, event and handicaps exactly as Story sets them up.
// Prints the win rate per chapter and per act.
//   node campsim.js [N=40] [stops=all|1,2,5-8] [skill=normal|easy|hard] [journey level=medium|easy|hard]
//   RIVALS=0.8 plays the rivals at that skill instead of the one in campaign.json (0 loosely, 1 with care, 2 thinks ahead); SALT=n other games. JSON=1 prints one JSON line per stop.
// Targets (stand-in = normal): see CAMPAIGN-DESIGN.md "Difficulty ramp".
const {JSDOM}=require('jsdom');const fs=require('fs');const html=fs.readFileSync(__dirname+'/kot2.html','utf8');
const N=+process.argv[2]||40,SK=process.argv[4]||'normal',LV=process.argv[5]||'medium';
const w=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:false,url:'http://localhost/'}).window;
w.eval('ANIM=0;AIDELAY=0;UI.paused=false;render=function(){};try{V3.on=false}catch(e){}');
w.eval(`function simDef(i){const c=window.CAMPAIGN.chapters[i];const d=GXJ.prepare(c,false,'${LV}');if(${process.env.RIVALS||-1}>=0)d.opponent.skill=${process.env.RIVALS||0};return d}`);
const ALL=w.eval('window.CAMPAIGN.chapters.length');
const CH=(process.argv[3]&&process.argv[3]!=='all'?process.argv[3]:'1-'+ALL).split(',').flatMap(s=>{const [a,b]=s.split('-').map(Number);return b?Array.from({length:b-a+1},(_,i)=>a+i):[a]});
const sleep=()=>new Promise(r=>setImmediate(r));
(async()=>{const acts={};
 for(const ch of CH){let win=0,done=0,turns=0,stars=0;
  for(let g=0;g<N;g++){
    w.eval(`setSeed(${1000+g*17+ch*101+(+process.env.SALT||0)*100003});UI.intro=false;UI.hints=false;CAMPSIM=${ch-1};const def=simDef(${ch-1});campStart(def);UI.intro=false;UI.coach=-1;UI.tour=false;UI.firstGame=false;UI.info=false;const me=G.pl.find(p=>p.human);window.__me=me.i;me.human=false;me.lvl='${SK}';UI.camp=def;schedule()`);
    for(let t=0;t<20000;t++){if(w.eval('!!(G&&G.winner)'))break;w.eval('if(UI.choice){const c=UI.choice;UI.choice=null;let k=c.ai?c.ai():null;if(!c.options.some(o=>o.k===k))k=c.options[0].k;c.cb(k);schedule()}');if(t%50===49)w.eval('UI.pending=false;UI.busy=false;UI.info=false;schedule()');await sleep()}
    const r=w.eval('(()=>{const def=UI.camp;const me=G.pl[window.__me];me.human=true;const won=campIsWon(G,def);const m=campMetrics(G);let s=0;if(won){s=1;def.stars.slice(1).forEach(st=>{const t=st.test,v=m[t.k],op=t.op||">=",x=t.v;if(op===">="?v>=x:op==="<"?v<x:op==="<="?v<=x:op===">"?v>x:!!v)s++})}me.human=false;return {won,win:G.winner,turn:G.turn,s}})()');
    if(r.win){done++;turns+=r.turn;if(r.won){win++;stars+=r.s}}}
  const d=w.eval(`(c=>[c.act,c.boss,c.title,c.opponent.aiLevel,c.setup.n])(window.CAMPAIGN.chapters[${ch-1}])`),pct=100*win/Math.max(1,done);
  (acts[d[0]]=acts[d[0]]||[]).push(pct);
  if(process.env.JSON)console.log(JSON.stringify({ch,lv:LV,sk:+process.env.RIVALS,n:done,w:Math.round(pct)}));else console.log(`ch ${String(ch).padStart(2)} act ${d[0]}${d[1]?' BOSS':'     '} ${d[2].padEnd(24)} ${d[3].padEnd(6)} n${d[4]} · finished ${done}/${N} · win ${pct.toFixed(0)}% · stars/win ${(stars/Math.max(1,win)).toFixed(1)} · rounds ${(turns/Math.max(1,done)).toFixed(1)}`)}
 Object.keys(acts).forEach(a=>console.log(`act ${a}: mean win ${(acts[a].reduce((x,y)=>x+y,0)/acts[a].length).toFixed(0)}%`));
 process.exit(0)})();
