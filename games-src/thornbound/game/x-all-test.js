// The whole first expansion at once: 40 games for every table size, with every combination partner, and the advanced start.
const {TB,I,T,ok,eq,games,done}=require('./x-base.js');
const ALL={night:1,strange:15,ferry:1,beasts:1,market:1,light:1,table:1};
T('ALL ON 48 games (1 = against the Bramble), invariants after every move',()=>console.log('     best score by players '+JSON.stringify(games(12,ALL,G=>ok(G.map&&G.x.ch&&G.x.crew&&G.x.mk&&G.x.out&&G.x.beasts&&(G.np<3||G.sim||G.x.dc))))));
T('ALL ON with the advanced start: 20 games',()=>{games(5,ALL,null,{advanced:true})});
T('PAIRS every two parts together: 84 games',()=>{const K=Object.keys(ALL);for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)games(1,{[K[i]]:ALL[K[i]],[K[j]]:ALL[K[j]]})});
T('RIVAL and together with the Bramble, all on: 12 games',()=>{for(const mode of ['rival','coop'])for(let i=0;i<6;i++){const G=TB.newGame({players:['clans','nobility','uprising'].slice(0,2+i%2).map(f=>({faction:f,name:f})),seed:i+70,sim:{mode},x:ALL});let k=0;while(G.phase!=='over'){const q=TB.pending(G),r=TB.apply(G,TB.AI.choose(G,q.seats[0],'normal'));ok(r.ok,r.err);const v=TB.invariants(G);ok(!v.length,q.kind+' '+v);ok(++k<9000)}}});
T('HIDDEN: what the computer imagines is a legal state, all on',()=>{const {game}=require('./x-base.js');for(let s=1;s<=6;s++){const G=game(3,ALL,s);let k=0;while(G.phase!=='over'){const q=TB.pending(G);if(++k%9===0){const me=q.seats[0],P=TB.poison(G,me,Math.random),v=TB.invariants(P);ok(!v.length,'poison: '+v);const a=TB.stripView(G,me);ok(a.x.ch.own.every((c,i)=>i===me||c.every(n=>n===0)));ok(a.pl.every((p,i)=>i===me||p.deck.every(x=>x<0)),'a deck is open')}const r=TB.apply(G,TB.AI.choose(G,q.seats[0],'normal'));ok(r.ok,q.kind+' '+r.err+r.stack)}}});
done();
