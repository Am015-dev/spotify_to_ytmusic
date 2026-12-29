#!/usr/bin/env node
/* FIRST DANGER, flight, ?shot=1, by rule, nothing drawn, well under a minute: how long is the first foe seen before the first danger (a foe loads or fires, a laser wall stands)? Wanted: 3 s at least, stages 1 to 15, three seeds, phone and laptop.
   GAME_DIR=<built folder> [STAGES=1,2,..] [SEEDS=1,2,3] [SIZE=laptop] node qa/first-danger.cjs
   "Seen" = on its way in and wide enough for 9 points of the picture, as in ../orch/play-judge.cjs. */
const L=require('./lib.js'),E=process.env,PC=E.SIZE==='laptop',jobs=[];for(const s of(E.SEEDS||'1,2,3').split(','))for(const n of(E.STAGES||'1,2,3,4,5,6,7,8,9,10,11,12,13,14,15').split(','))jobs.push([+n,+s]);
const RUN=([n,s])=>{const m=__mnr;m.abort&&m.abort();let sd=1000+s*77+n;Math.random=()=>(sd=sd*16807%2147483647)/2147483647;m.startStory(n);m.simOn(true);let seen=null,who='',sw='';for(let i=0;i<60*45;i++){const G=m.G,P=m.P;P.hp=P.max;m.touchTo(170,270+150*Math.sin(i/70));m.step(1/60);
  if(seen===null)for(const e of G.en){if(e.dead||e.type==='gate'||e.al&&e.al.ph==='wait')continue;const p=AVENUE.pic(e.x,e.y,e.wv&&e.wv.hi||0);if(p[2]>0&&FRM.size(e)[0]*p[2]*innerWidth>=9&&Math.abs(p[0])<.5){seen=G.t;sw=e.type;break;}}
  if(EVS.k)return[n,s,seen,G.t,'act '+EVS.k];
  const a=G.en.find(e=>!e.dead&&e.arm)||null,b=G.eb.find(b=>!b.dead);if(a)who=a.type+' loads '+(a.al?a.al.ph:'');else if(b)who='shot of '+(b.src&&b.src.type);else if(CTR.walls.length+CTR.curts.length)who='laser wall';if(who)return[n,s,seen,G.t,who+', seen '+sw];}return[n,s,seen,null,'none in 45 s'];};
(async()=>{const B=await L.boot(),out=[],errs=[];await Promise.all([0,1,2,3].map(async()=>{const p=await L.open(B.br,B.base,PC?1366:402,PC?768:874,'?sim=1&all=1&nomusic=1&look=new&street=new&sky=avenue&film=0&shot=1&shots=2',null,!PC);for(let j;j=jobs.shift();)try{out.push(await p.evaluate(RUN,j));}catch(e){errs.push(j+' '+e.message.slice(0,200));}errs.push(...p.errs);}));await B.close();
 let bad=errs.length;out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(const[n,s,a,b,w]of out){const d=b===null?99:a===null?0:b-a,r=d<3;if(r)bad++;console.log(`${r?'RED':'ok '} stage ${n} seed ${s}: seen ${a===null?'-':a.toFixed(1)}, ${d.toFixed(1)} s later ${w}`);}
 console.log(errs.slice(0,3).join('\n'),bad?'FAIL '+bad:'all ok');process.exit(bad?1:0);})();
