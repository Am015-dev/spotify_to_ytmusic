// first-test.js: the deal and the crew of the first game, no page. A plain player follows sure wires; every stage must reach its taught move, and the job stays legal.
const fs=require('fs'),vm=require('vm'),D=__dirname+'/';
const src=['src/data.js','src/engine.js','src/ai.js','src/facts.js','first.js'].map(f=>fs.readFileSync(D+f,'utf8')).join('\n')+`
;function play(salt){UI.sim=1;setAiSeed(salt);FIRST.deal();const f={stage:1,turns:0,n:{}},log=[];let g=0;const bad=checkInvariants();if(bad.length)throw Error('deal: '+bad[0]);
 const sizes=G.st.map(s=>s.w.length).join();if(sizes!=='11,11,11,10')throw Error(sizes);
 while(!G.over&&g++<400){const s=sideToAct();if(s===0&&!G.q&&f.stage<4&&FIRST.over(f)){log.push('S'+f.stage+' t'+G.turn+' dial'+G.dial+' left'+G.st.reduce((a,x)=>a+x.w.filter(y=>!y.cut).length,0)+' '+JSON.stringify(f.n));f.stage++;f.turns=0;f.n={}}
  let m;if(s!==0){const st=aiStep();m=FIRST.crewMove(st,f).m}
  else if(G.q){m=G.q.kind==='infoStd'?{a:'q',i:G.q.opts.findIndex(o=>cv(findU(o.d.u).sl.id)===FIRST.SHOW)}:{a:'q',i:0}}
  else{const K=knowledge(0),blanks=K.legal.plain.filter(p=>!K.stands.find(z=>z.i===p.st).slots[p.ks[0]].tok.length);const sure=blanks.find(p=>factOdds(K,p.st,p.ks[0],p.v).p===1);
    m=f.stage>=2&&sure&&f.turns===0?sure:f.stage===3&&K.legal.plain.find(p=>p.v==='Y'&&K.stands.find(z=>z.i===p.st).slots[p.ks[0]].tok.some(t=>t.t==='y'))||K.legal.solo[0]||factPick(K);
    if(!m)m=validMoves(0)[0];if(m.a==='dual'){const sl=G.st[m.st].w[m.ks[0]];if(cv(sl.id)===m.v){f.n.hit=1;if(!sl.tok.length)f.n.blind=1}else f.n.miss=1}f.turns++}
  const before=G.dial,r=performMove(m,s);if(!r.success)throw Error(r.error+JSON.stringify(m));if(G.dial<before&&s)log.push('crew miss t'+G.turn+' S'+f.stage)}
 return {win:!!(G.over&&G.over.win),why:G.over&&G.over.why,turns:G.turn,mine:G.hist.filter(h=>h.seat===0).length,log}}
globalThis.R=[];for(let i=1;i<=12;i++)R.push(play(i*7919));`;
const c={console,Math,JSON,Date};vm.createContext(c);vm.runInContext(src,c);
c.R.forEach((r,i)=>console.log(i,r.win?'WIN':'LOSS '+r.why,'turns',r.turns,'mine',r.mine,process.env.V||i<2?r.log.join(' | '):''));
const w=c.R.filter(r=>r.win).length,ok=c.R.every(r=>r.log.filter(l=>/^S\d/.test(l)).length===3);console.log((w>=9&&ok?'PASS':'FAIL')+' wins '+w+'/'+c.R.length+', all stages reached '+ok);process.exit(w>=9&&ok?0:1);
