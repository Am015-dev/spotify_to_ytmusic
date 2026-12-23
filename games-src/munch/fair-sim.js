// Is the default table fair? node fair-sim.js [games] [level] [heroes]: random legal play and "always the hint" in seat 0, all expansions on (PLAYBOOK 3.13: random under 10 %, hint under 60 %)
const WHO = process.argv[5], { load } = require('./xsim.js'), N = +process.argv[2] || 200, LV = process.argv[3] || 'easy', NP = +process.argv[4] || 3;
for (const who of WHO ? [WHO] : ['random', 'hint']) { const { run, errs } = load();
  const r = JSON.parse(run(`(function(){DEFEX={};EXPS.forEach(e=>DEFEX[e.k]=true);UI.lvl='${LV}';let win=0,end=0,turns=0,x=7;const rr=n=>{x=(x*1103515245+12345)%2147483648;return x%n};
  for(let g=0;g<${N};g++){setSeed(9000+g*17);newGame('ai',${NP});P(0).lv='normal';let lt=-1,nt=0;
    for(let i=0;i<30000&&!G.winner;i++){const s=sideToAct();let m;
      if(s===0&&'${who}'==='random'){let v=validMoves(0).filter(q=>q.act!=='sell');if(G.turn===lt)nt++;else{lt=G.turn;nt=0}if(nt>40){const f=v.filter(q=>!['equip','unequip','drop','play'].includes(q.act));if(f.length)v=f}m=v[rr(v.length)]}else m=aiMove(s);
      if(!m)break;const q=performMove(m,s);if(!q.success){const v=validMoves(s).filter(q=>q.act!=='sell');performMove(v[v.length-1],s)}}
    if(G.winner){end++;turns+=G.turn;if(G.winner==='P1')win++}}
  return JSON.stringify({win,end,turns,lv:G.pl.map(p=>p.lv)})})()`));
  console.log(`${who}: wins ${(100 * r.win / N).toFixed(1)} % of ${r.end}/${N} games against ${NP - 1} ${LV}, ${(r.turns / r.end).toFixed(0)} turns; levels ${r.lv}; errors ${errs.length}`); }
