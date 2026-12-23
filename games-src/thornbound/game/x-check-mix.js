// Independent check: whole games of the parts of the first expansion in many mixes. node x-check-mix.js [shard of 4, 0..3] ; without a number all four.
// Kinds: none, all, each alone, every pair, 100 random mixes x 2 games, for 1 (against the Bramble), 2, 3 and 4 players; one in four is also played "with the Bramble as one more player".
const {TB,I,F}=require('./x-base.js');
const K=['night','strange','ferry','beasts','market','light','table'],only=process.argv[2]==null?-1:+process.argv[2];
const WORDS={strange:/Lost Crown|Parting Gift|Gold Caravan|Dark Bargain|Sun Cellar|Cloud Garden|Too Much of Everything|Upside-down Court|Tether Stone|The Still|Long Worm|Thirsty Box|True Arrows|Black Noon|Velvet Room/,ferry:/Sky Ferry|Ostra|Longeye|Sister Balm|Rivet/,beasts:/White Stork|Old Pike|Furnace Bull|Grey Owl|creature/i,market:/Walking Market/,light:/Leaning Light|\bcharms?\b/i,table:/Long Table|deal card|allian|allied/i};
let seed=20261223;const rnd=n=>{seed=(seed*48271)%2147483647;return seed%n};
const mk=L=>{const o={};for(const p of L)o[p]=p==='strange'?[5,10,15,1+rnd(15)][rnd(4)]:1;return o};
const mixes=[mk([]),mk([]),mk(K),mk(K)];for(const a of K)mixes.push(mk([a]),mk([a]));for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)mixes.push(mk([K[i],K[j]]),mk([K[i],K[j]]));for(let i=0;i<100;i++){const m=mk(K.filter(()=>rnd(2)));mixes.push(m,m)}
let games=0,moves=0,bad=0;const kinds={},err=(m,x,np,sd)=>{const k=m.replace(/[\d,-]+/g,'#').slice(0,60);kinds[k]=(kinds[k]||0)+1;if(bad++<12||kinds[k]<3)console.log('FAIL '+m+' | '+JSON.stringify(x)+' players '+np+' seed '+sd)};
const travel=l=>[3,2,5,4,1,0][l];   // written down from the book: one Region down, the other side, South to North
mixes.forEach((x,i)=>{for(let np=1;np<=4;np++){const no=i*4+np-1,shard=no%4;if(only>=0&&(i+np)%4!==only)continue;const sd=7000+no,opt={players:F.slice(i%(5-np),i%(5-np)+np).map(f=>({faction:f,name:f})),seed:sd,x:JSON.parse(JSON.stringify(x)),advanced:i%5===0};
  if(np>1&&np<4&&i%4===3)opt.sim={mode:i%8===3?'rival':'coop'};
  let G;const fail=m=>err(m,x,np,sd);
  try{G=TB.newGame(opt);const X=()=>G.x||{},table=x.table&&np>2&&!opt.sim,sim=!!G.sim;games++;
    // set-up
    const kcs=G.kdeck.concat(G.road,G.kdisc,G.kburn,G.pl.flatMap(p=>p.ks.filter(Boolean).map(k=>k.kc)),G.pl.flatMap(p=>p.sup),G.klimbo||[]).filter(Boolean),onMap=G.reg.concat(G.loc).flatMap(z=>z.kc.map(k=>k.n));
    if(!G.q||!/adv/i.test(G.q.kind)){const all=kcs.concat(onMap);if(x.strange&&all.length!==30)fail('kingdom deck '+all.length);if(x.strange&&all.filter(n=>n>51).length!==x.strange)fail('strange cards '+all.filter(n=>n>51).length);if(!x.strange&&all.some(n=>n>51))fail('a strange card while off')}
    if(!!X().ch!==!!x.light||!!X().crew!==!!x.ferry||!!X().mk!==!!x.market||!!X().beasts!==!!x.beasts||!!X().dc!==!!table||!!X().out!==!!x.strange||!!G.map!==!!x.night)fail('set-up does not follow the mix: '+Object.keys(X()));
    if(X().crew&&X().crew.length!==3)fail('crew');const at=Object.values(X().at||{});if(new Set(at).size!==at.length)fail('two pieces start together');
    if(G.map&&[...Object.values(G.map)].sort().join()!=='0,1,2,3,4,5')fail('night map '+JSON.stringify(G.map));
    let k=0,logN=0,prev=null;const r0=[i*37+np];const pick=n=>{r0[0]=(r0[0]*48271+11)%2147483647;return r0[0]%n};
    while(G.phase!=='over'){const q=TB.pending(G);if(!q||!q.seats.length){fail('stuck in '+G.phase);break}const s=q.seats[pick(q.seats.length)],L=TB.moves(G,s);if(!L.length){fail('no move in '+q.kind);break}
      const free=i%2===1&&s===G.order.find(o=>!I.isSim(o)),m=free?L[pick(L.length)]:TB.AI.choose(G,s,'normal'),r=TB.apply(G,m);moves++;if(!r.ok){fail('refused '+q.kind+' '+r.err);break}
      const v=TB.invariants(G);if(v&&v.length){fail(v+' after '+q.kind);break}
      // own checks after every move
      const Y=X();for(const P of G.pl){if(I.isSim(P.seat))continue;if(P.hs<3||P.hs>8)fail('hand size '+P.hs);if(!G.ag.length&&P.hand.length>P.hs&&!G.q)fail('hand too big');if(P.b!=null&&P.b>=0&&P.b===P.herald)fail('Herald and creature share a Location');if(!x.beasts&&(P.b!=null||P.sup2))fail('a creature while off');if(P.inf<0||P.lore<0)fail('below 0')}
      if(table&&Y.dc.reduce((a,c)=>a+c.length,0)!==2*np)fail('deal cards');if(x.light){const n=Y.ch.pile.length+Y.ch.used.length+Y.ch.fl.flat().length+Y.ch.own.flat().length+Object.values(Y.on||{}).flat().length;if(n!==20)fail('charms '+n)}
      if(prev&&prev.round>0&&prev.round!==G.round){if(prev.mk>=0&&Y.at.market!==travel(prev.mk))fail('Market went '+prev.mk+' to '+Y.at.market);if(prev.fe>=0&&Y.at.ferry!==travel(prev.fe))fail('Ferry went '+prev.fe+' to '+Y.at.ferry);if(x.light&&Object.keys(Y.on||{}).length)fail('a charm survived the Winter');if(Y.ship>=0&&Y.shipR!==-1)fail('the ship did not come home')}
      if(G.phase!=='winter')prev={round:G.round,mk:x.market?Y.at.market:-1,fe:x.ferry?Y.at.ferry:-1};
      const txt=G.log.slice(-6).map(e=>e.t).join('\n')+'\n'+(G.q?G.q.title+JSON.stringify(G.q.o||'')+JSON.stringify(G.q.items||''):'');for(const p in WORDS){if(x[p]&&!(p==='table'&&!table))continue;const w=WORDS[p].exec(txt);if(w)fail('word of a part that is off ('+p+'): '+w[0]);}
      if(++k>9000){fail('no end');break}}
    if(G.phase==='over'){const W=G.pl.filter(P=>!I.isSim(P.seat)||sim),mx=Math.max(...W.map(P=>P.inf)),tied=W.filter(P=>P.inf===mx).map(P=>P.seat),crown=tied.find(s=>x.strange&&I.holds(s,52)),want=crown!=null?crown:tied.length===1?tied[0]:tied.includes(G.fav.h)?G.fav.h:G.order.find(s=>tied.includes(s));
      if(!(sim&&opt.sim&&opt.sim.mode==='coop')&&G.over.winner!==want)fail('winner '+G.over.winner+', by the book '+want+' '+W.map(P=>P.inf))}
  }catch(e){fail('crash '+(e.stack||e).split('\n').slice(0,3).join(' '))}}});
console.log(games+' games, '+moves+' moves, '+bad+' faults'+(only<0?'':' (shard '+only+')'));if(bad)console.log(kinds);process.exit(bad?1:0);
