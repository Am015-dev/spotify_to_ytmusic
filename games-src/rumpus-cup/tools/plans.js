// Two plans a person could say aloud, in whole cups inside the engine, against seven Normal rivals: node tools/plans.js big|team <cups> <first seed>. Prints plan, cups, won, in the final. big: strongest cards, one big one where it can, thin pile. team: two cards every round, names it has or that work together, a thicker pile.
const E=require("../engine.js"),A=require("../ai.js"),K=E.K,[,,plan,n,base]=process.argv;
// seat 0 follows a plan a person could say aloud. big: strongest cards, thin pile (at most six names, weakest out). team: cards it has already or that work together, keeps more cards
const val={big:(k,D)=>k.p+(k.do==='atk2'?1.5:0)+(D.some(q=>q.name===k.name)?.5:0),team:(k,D)=>k.p*.75+(D.some(q=>q.name===k.name)?1.6:0)+(k.on==='bench'?1:0)+(D.filter(q=>q.set===k.set&&k.set!=='shore').length?.8:0)};
function me(G){const V=E.view(G,0),L=V.legal;if(V.match)return A.choose(V,'normal',1);const d=V.d,D=V.deck.map(c=>K[V.k[c]]),f=k=>val[plan](k,D);
 if(d.step==='pile'){if(plan==='big')return L[L.length-1];const keep=l=>E.T.rounds[V.round-1].choose.find(c=>c[0]===l)[1];return L.filter(x=>keep(x.l)>1).pop()||L[0]}
 if(d.step==='pick'){const P=L.filter(x=>x.a==='pick').sort((a,b)=>f(K[V.k[b.c]])-f(K[V.k[a.c]]));return P[0]||{a:'done'}}
 if(d.step==='pay')return{a:'done'};
 const N=new Set(D.map(k=>k.name)),low=L.filter(x=>x.a==='cut').sort((a,b)=>K[V.k[a.c]].p-K[V.k[b.c]].p)[0],lim=plan==='big'?8:11,floor=V.round>4?3:V.round>1?2:1;
 return low&&D.length>6&&(N.size>6||D.length>lim||K[V.k[low.c]].p<floor&&D.length>7)?low:{a:'done'}}
let w=0,fin=0;for(let g=0;g<+n;g++){const G=E.newGame({seats:8,seed:+base+g});let i=0;while(G.phase!=='over'){const s=E.toAct(G)[0];E.act(G,s,s?A.choose(E.view(G,s),'normal',(+base+g)*1000+ ++i):me(G))}w+=G.champ===0;fin+=G.final.includes(0)}
console.log(plan,n,w,fin);
