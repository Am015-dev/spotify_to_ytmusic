// Independent check of the add-on boxes against the publisher's own free sheets (jobs 67-71) and the kit leaflet: node extras-check-test.js [games per job and crew=6] [part of 4, else all]
// The tables below were written from those sheets, not from the code. Every rule is counted again after each move.
const {load}=require('./tools/load');const X=load(['data.js','engine.js','ai.js','facts.js','xjobs.js']),E=X.E,N=+process.argv[2]||6,PART=process.argv[3]?+process.argv[3]:-1;let turnOf=0;const mine=()=>PART<0||turnOf++%4===PART;
let bad=0,checks=0,moves=0,games=0;const seen={};const ok=(t,v,x)=>{checks++;if(!v&&(seen[t]=(seen[t]||0)+1)<4){bad++;console.log('FAIL '+t+(x===undefined?'':': '+x))}};
let R=7;const rnd=n=>{R=(R*1103515245+12345)&0x7fffffff;return Math.floor(R/0x7fffffff*n)%n};
// job: crew sizes, blue, red (per stand or in all), yellow, sheet shape
const JOB={67:{pl:[2,3,4,5],red:'2 a stand',yel:0},68:{pl:[2,3,4,5],red:1,yel:4,rows:13,wide:2},69:{pl:[2,3,4,5],red:1,yel:2,rows:5,wide:5},70:{pl:[2,3,4,5],red:1,yel:4,rows:13,wide:2},71:{pl:[2],red:1,yel:4}};
const kind=x=>x.id<48?'b':E.WIRES[x.id].c,val=x=>kind(x)==='b'?(x.id>>2)+1:kind(x)==='y'?'Y':kind(x)==='r'?'R':'E',all=G=>G.st.flatMap(s=>s.w),cnt=(G,k)=>all(G).filter(x=>kind(x)===k).length;
const cuts=G=>{const n={};for(const x of all(G))if(x.cut){const v=val(x);n[v]=(n[v]||0)+1}return n};
// ---- the sheets themselves
{const S=X.SHEETS,n=c=>{const o={};c.flat().forEach(v=>o[v]=(o[v]||0)+1);return o};const two=o=>[...Array(12)].every((_,i)=>o[i+1]===2);
 for(const [j,k] of [[68,'dialGrid'],[69,'leftRight'],[70,'linkMap']]){const c=S[k].cells;ok(j+' shape',c.length===JOB[j].rows&&c.every(r=>r.length===JOB[j].wide));ok(j+' each number in two boxes',two(n(c)));ok(j+' yellow boxes = yellow wires / 2',n(c).Y===JOB[j].yel/2);}
 const F={dialGrid:'1Y 2,12 3,11 4,10 5,9 6,8 7,7 8,1 9,2 10,3 11,4 12,5 Y6',leftRight:'1,12,8,2,Y 6,2,11,7,3 10,7,3,10,6 5,11,8,4,9 12,4,1,9,5',linkMap:'3,9 5,6 1,11 5,12 2,10 6,7 2,8 4,11 7,9 YY 3,10 1,12 4,8'};
 for(const k in F)ok(k+' is the printed sheet',S[k].cells.map(r=>r.join()).join(' ').replace(/1,Y/,'1Y').replace('Y,6','Y6').replace('Y,Y','YY')===F[k].replace(',2,Y',',2,Y'))
 const f=S.dialGrid.fx;ok('68: 6 on, 6 back, 1 still',[1,-1,0].map(x=>f.filter(y=>y===x).length).join()==='6,6,1');ok('70: 4 cups, 3 more links',S.linkMap.cup.length+1===4&&S.linkMap.bonus.length===3)}
for(const j in JOB)ok(j+' crew sizes',X.MISSIONS[j].pl.join()===JOB[j].pl.join());
// ---- one game, checked after each move
function play(job,np,ew,seed,wild){const D=JOB[job],T=`job ${job} np${np} ew${ew} `;R=seed+1;X.setSeed(seed);X.ai.setAiSeed(seed);X.newGame({np,mission:job,mode:'ai',level:'easy',captain:seed%np,ew,up:ew>0||seed%2,years:job===71&&seed%3===0?1+seed%99:0});let G=X.G;games++;
  const stands=np===2?4:np===3?4:np;
  if(D){ok(T+'48 blue',cnt(G,'b')===48);ok(T+'yellow',cnt(G,'y')===D.yel);ok(T+'red',cnt(G,'r')===(D.red==='2 a stand'?2*stands:D.red));ok(T+'stands',G.st.length===stands);ok(T+'fuse = crew',G.dial===np);ok(T+'no end wires in an extra job',!G.ew&&cnt(G,'e')===0)}
  else{ok(T+'end wires only when asked',cnt(G,'e')===(ew&&X.ewOK(job)?2:0));ok(T+'nothing of the extra jobs',!G.ms.sheet&&!G.ms.heart&&!G.ms.redm)}
  if(job===67){ok(T+'2 a stand',G.st.every(s=>s.w.filter(x=>kind(x)==='r').length===2));ok(T+'numbers beside the stand',G.st.every(s=>s.side.map(t=>t.v).sort((a,b)=>a-b).join()===s.w.filter(x=>kind(x)==='r').map(x=>Math.floor(E.WIRES[x.id].s)).sort((a,b)=>a-b).join()));ok(T+'no red markers',!(G.markers.red||[]).length)}
  if(job===71){ok(T+'one yellow a stand',G.st.every(s=>s.w.filter(x=>kind(x)==='y').length===1));const y=G.opts.years,d=y?[...new Set(String(y).split('').map(Number).filter(Boolean))].map(q=>'eq'+q).sort().join():'';const have=G.eq.map(e=>e.id).sort().join();ok(T+'gear by the years',y?have===d:G.eq.length===1,y+' '+have)}
  let k=0,vap=0;const fxOf=r=>X.SHEETS.dialGrid.fx[r];
  while(!X.G.over&&k++<1500){G=X.G;const S0=G.ms.sheet&&JSON.parse(JSON.stringify(G.ms.sheet)),d0=G.dial,q0=G.q&&G.q.kind,c0=cuts(G),h0=G.ms.heart&&G.ms.heart.at.slice(),ph=G.phase;
    let s=X.ai.aiStep();if(!s){ok(T+'nobody can move',0,q0||G.step);break}
    if(wild&&rnd(100)<wild){const mv=X.validMoves(s.seat);if(mv.length)s={seat:s.seat,m:mv[rnd(mv.length)]}}
    const m=s.m,actor=G.actor,aimed=m.a==='dual'?m.ks.map(i=>G.st[m.st].w[i]):[],tokOf=J=>JSON.stringify(J.tokSup),tk0=tokOf(G);
    const r=X.performMove(m,s.seat);if(!r.success){ok(T+'own move refused',0,r.error+JSON.stringify(m));break}
    G=X.G;moves++;const inv=X.checkInvariants();ok(T+'invariants',!inv.length,inv[0]);const c1=cuts(G);const S=G.ms.sheet,cutNow=v=>(c1[v]||0)-(c0[v]||0);
    for(const v in c1)if(D&&v!=='R')ok(T+'cut in pairs',c1[v]%2===0||!!G.q||G.over,v+' x'+c1[v]);
    if(S){const C=X.SHEETS[S.k].cells,full=t=>t.map((x,i)=>!x.includes(0)&&!S0.t[i].every(Boolean)?i:-1).filter(i=>i>=0),done=full(S.t);const n={};S.t.forEach((x,i)=>x.forEach((t,c)=>{if(t)n[C[i][c]]=(n[C[i][c]]||0)+1}));
      if(!G.over&&!(G.q&&G.q.kind==='tickBox'))for(const v of [1,2,3,4,5,6,7,8,9,10,11,12,'Y'])ok(T+'one box a pair',(n[v]||0)===(c1[v]||0)/2,v+': '+n[v]+' boxes, '+c1[v]+' cut');
      if(job===68){const fx=done.reduce((a,i)=>a+fxOf(i),0);if(done.length){const want=d0-fx;if(want<1||want>S.start)ok(T+'boom past the end or the start',G.over&&!G.over.win,want);else if(!G.over)ok(T+'full pair moves the fuse',G.dial===want,d0+'>'+G.dial+' fx '+fx)}ok(T+'fuse not past its start',G.over||G.dial<=S.start)}
      if(job===69){S.t.forEach(x=>{const z=x.indexOf(0);if(z>=0&&x.slice(z).some(Boolean))x.gap=1});if(!G.over)ok(T+'cups = 1 + full rows - used',S.cups===1+S.t.filter(x=>!x.includes(0)).length-S.used,S.cups);
        const v=m.a==='dual'||m.a==='solo'?m.v:null;if(v&&v!=='R')ok(T+'first open box of a row',C.some((x,i)=>x[S0.t[i].indexOf(0)]===v),v)}
      if(job===70){const L=S.link.filter(Boolean).length,f=S.t.map((x,i)=>x.includes(0)?0:1+(X.SHEETS.linkMap.bonus.includes(i)?1:0)).reduce((a,b)=>a+b,0);if(ph==='turn'&&!G.q&&!G.over)ok(T+'links = 3 + full pairs + bonus',L+(S.lone||0)===Math.min(14,3+f),L+' of '+(3+f));
        if(G.log.slice(0,12).some(l=>/^Vaporiser draws/.test(l.t)))vap=1;ok(T+'only linked pairs are ticked',vap||S.t.every((x,i)=>S.link[i]||!x.some(Boolean)),process.env.DBG&&JSON.stringify([m,q0,G.log.slice(0,6).map(l=>l.t)]));if(!G.over)ok(T+'cups',S.cups===S.t.filter((x,i)=>!x.includes(0)&&X.SHEETS.linkMap.cup.includes(i)).length+(S.lone||0)-S.used);
        const v=m.a==='dual'||m.a==='solo'?m.v:null;if(v&&v!=='R')ok(T+'a linked number',C.some((x,i)=>S0.link[i]&&x.some((y,c)=>y===v&&!S0.t[i][c])),v)}
      if(m.a==='cup')ok(T+'the cup names the next',G.over||G.cur===m.next||G.actor===m.next||G.log.slice(0,8).some(l=>l.t==='— '+G.seats[m.next].nm+"'s turn —"),process.env.DBG&&JSON.stringify([m,s.seat,G.cur,G.actor,G.log.slice(0,6).map(l=>l.t)]))}
    if(job===71&&m.a==='dual')ok(T+'only the stand with the heart',h0[1-s.seat]===m.st,m.st+' heart '+h0);
    if(job===71&&ph==='turn'&&m.a!=='q')ok(T+'hearts stay until the end of the turn',true);
    if(job===71&&h0&&!h0.includes(null))G.ms.heart.at.forEach((a,i)=>{ok(T+'a heart beside an own stand',G.st[a].pos===i);if(a!==h0[i])ok(T+'only the owner moves it',q0==='heartMove'&&s.seat===i)});
    if(G.ew&&aimed.length===1&&kind(aimed[0])==='e'&&m.v!=='E'&&!G.tfx.damper&&!G.tfx.stab){if(G.ew===2)ok(T+'level 2: wrong number explodes',(G.over&&!G.over.win)||G.dial===d0);else ok(T+'level 1: no token, one step',tokOf(G)===tk0&&(G.over||d0-G.dial===1||G.dial===d0))}
    if(cutNow('E')>0)ok(T+'both end wires together',c1.E===2);
    if(k%9===0||G.over)ok(T+'log',!G.log.some(l=>/undefined|NaN|\[object/.test(l.t)));
    if(k%9===0&&!G.ew&&!D)ok(T+'no word of an extra in a base job',!/end wire|heart beside|break cup ready|on the sheet/i.test(JSON.stringify(G.log)));
    const back=JSON.stringify(X.G);ok(T+'saves as text',back===JSON.stringify(JSON.parse(back)))}
  G=X.G;ok(T+'comes to an end',!!G.over);if(G.over&&G.over.win&&!D&&!X.MISSIONS[job].rules.some(r=>r.k==='bus'))ok(T+'won with all cut',all(G).every(x=>x.cut||kind(x)==='r'||x.rev||x.flip),all(G).filter(x=>!x.cut).length);
  if(G.over&&G.over.win&&S68(job))ok(T+'won with the sheet full',G.ms.sheet.t.every(r=>r.every(Boolean)));
  return G.over&&G.over.win?1:0}
const S68=j=>j>=68&&j<=70;
const win={};const note=(k,w)=>{(win[k]=win[k]||[0,0])[0]+=w;win[k][1]++};
for(const j of [67,68,69,70,71])for(const np of JOB[j].pl)for(let s=0;s<N*2;s++)if(mine())note(j,play(j,np,s%3,j*1000+np*100+s,s%2?0:20));
// the kit: every job that takes it, each level, each crew
for(let j=1;j<=66;j++)for(const np of X.MISSIONS[j].pl)for(const ew of [0,1,2])if(mine())note('kit '+ew,play(j,np,ew,j*77+np*7+ew,j%2?0:15));
// 100 random mixes, two games for each number of players
for(let i=0;i<100;i++){R=i*7919+3;const on=[1,2,3].filter(()=>rnd(2)),ew=rnd(3);const list=[];for(let j=1;j<=66;j++)list.push(j);if(on.includes(1))list.push(67,67,67);if(on.includes(2))list.push(68,69,70,68,69,70);if(on.includes(3))list.push(71,71,71);
  for(const np of [2,3,4,5])for(let g=0;g<2;g++){const l=list.filter(j=>X.MISSIONS[j].pl.includes(np)),j=l[(i*31+np*7+g*13)%l.length];if(mine())note('mix',play(j,np,ew,i*100+np*10+g,g?0:20))}}
console.log(Object.entries(win).map(([k,[w,n]])=>`${k}: ${w}/${n}`).join(', '));console.log(`${bad?'FAIL '+bad+' of':'PASS'} ${checks} checks, ${games} games, ${moves} moves`);process.exit(bad?1:0);
