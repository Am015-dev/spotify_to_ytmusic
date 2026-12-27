// What a computer player may imagine about the Bramble (TB.poison): hidden things are mixed, what the backs show stays.
const TB=require('./src/data.js');for(const f of ['solo-data','engine','solo','ai'])require('./src/'+f+'.js');
let pass=0,fail=0;const T=(n,f)=>{try{f();pass++;console.log('ok   '+n)}catch(e){fail++;console.log('FAIL '+n+': '+e.message)}},ok=(c,m)=>{if(!c)throw new Error(m)};
const FAC=['nobility','clans','uprising','gathering'],tier=id=>TB.SOLO.CARDS[id%100].tier;
let moved=0,polls=0,easy=0;
T('POISON 24 whole games: tiers, first wish and Root back stay, seeds stay seeds, nothing is lost',()=>{
  for(let seed=1;seed<=24;seed++){const G=TB.newGame({players:[{faction:FAC[seed%4],name:'C'}],seed,sim:seed%3?{}:{random:4}}),s=G.sim.s,h=1-s;let n=0;
    while(G.phase!=='over'){const q=TB.pending(G);
      if(++n%7===0){polls++;const P=TB.poison(G,h,Math.random),v=x=>JSON.stringify([x.sim.tiers,x.sim.nextWill,x.sim.nextRoot]);
        const a=TB.stripView(G,h),b=TB.stripView(P,h);ok(v(a)===v(b),'open signs changed, seed '+seed+': '+v(a)+' / '+v(b));
        const inv=TB.invariants(P);ok(!inv||!inv.length,'invariants, seed '+seed+': '+inv);
        for(const id of P.pl[s].deck)ok(id%100<50,'a bid seed in the Deck');
        if(JSON.stringify(P.pl[s].deck)!==JSON.stringify(G.pl[s].deck))moved++}
      TB.apply(G,TB.AI.choose(G,q.seats[0],'normal'))}}
  ok(moved>polls*0.5,'the Deck is mixed only '+moved+' of '+polls+' times')});
T('VIEW of the Bramble is the same whatever is hidden',()=>{
  for(let seed=1;seed<=8;seed++){const G=TB.newGame({players:[{faction:FAC[seed%4],name:'C'}],seed}),h=1-G.sim.s;let n=0;
    while(G.phase!=='over'){const st=TB.pending(G).seats[0];const m=TB.AI.choose(G,st,'normal');
      if(++n%5===0){const P=TB.poison(G,h,Math.random);const w=G.rng;P.rng=w;P.seed=G.seed;ok(JSON.stringify(TB.stripView(P,h).sim)===JSON.stringify(TB.stripView(G,h).sim),'view of the Bramble differs')}
      TB.apply(G,m)}}});
T('PLAN the solo planner never uses a hidden card and wins some games',()=>{let w=0,asked=0;
  for(let sd=1;sd<=8;sd++){const G=TB.newGame({players:[{faction:FAC[(sd-1)%4],name:'C'}],seed:sd}),h=1-G.sim.s;let n=0;
    while(G.phase!=='over'){const s=TB.pending(G).seats[0],m=TB.AI.choose(G,s,'normal',{samples:4});
      if(++n%6===0&&TB.moves(G,s).length>1){const P=TB.poison(G,h,Math.random);P.rng=G.rng;P.seed=G.seed;asked++;ok(TB.AI.choose(P,s,'normal',{samples:4}).k===m.k,'another answer when only hidden cards differ, seed '+sd+' '+G.q.kind)}
      TB.apply(G,m)}
    if(G.over.winner===h)w++}
  console.log('PLAN won '+w+' of 8, asked twice '+asked+' times');ok(w>=2,'won only '+w)});
T('LEVELS random moves never win, a strong player wins sometimes, the Practice Hedge is easier',()=>{
  const run=(N,lv,sim)=>{let w=0,lead=0;for(let sd=1;sd<=N;sd++){const G=TB.newGame({players:[{faction:FAC[sd%4],name:'C'}],seed:sd,sim:Object.assign({},sim)});let r=sd;
    while(G.phase!=='over'){const s=TB.pending(G).seats[0];let m;if(lv==='random'){const mv=TB.moves(G,s);r=(r*16807)%2147483647;m=mv[r%mv.length]}else m=TB.AI.choose(G,s,lv,{samples:2});TB.apply(G,m)}
    if(G.over.winner!==G.sim.s)w++;lead+=G.pl[1-G.sim.s].inf-G.pl[G.sim.s].inf}return {w:w/N,lead:lead/N}};
  const a=run(200,'random',{}),b=run(16,'hard',{}),c=run(16,'hard',{preset:'hedge'});
  console.log('WIN RATES random '+(100*a.w).toFixed(0)+'%, strong '+(100*b.w).toFixed(0)+'% (lead '+b.lead.toFixed(1)+'), strong against the Practice Hedge '+(100*c.w).toFixed(0)+'% (lead '+c.lead.toFixed(1)+')');
  ok(a.w<0.1,'random wins '+a.w);ok(b.w<0.6,'strong wins '+b.w);ok(c.lead>b.lead,'the Practice Hedge is not easier')});
console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0);
