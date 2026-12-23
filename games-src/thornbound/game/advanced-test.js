// The advanced start with computer players: 40 whole games with 2, 3, 4 players and against the Bramble; the computer picks sensibly.
const TB=require('./src/data.js');for(const f of ['solo-data','engine','solo','ai'])require('./src/'+f+'.js');
const F=['nobility','clans','uprising','gathering'];let pass=0,heir=0,mull=0,n=0;
for(let sd=1;sd<=40;sd++){const G=TB.newGame({advanced:true,players:F.slice(0,1+sd%4).map(f=>({faction:f,name:f})),seed:sd});let steps=0;
  while(G.phase!=='over'){const q=TB.pending(G),m=TB.AI.choose(G,q.seats[0],'normal');if(q.kind==='advMull'){n++;if(m.yes)mull++}if(q.kind==='advOcc'&&m.id%100===13)heir++;TB.apply(G,m);const v=TB.invariants(G);if(v&&v.length)throw new Error(sd+' '+v);if(++steps>9000)throw new Error('no end '+sd)}pass++}
console.log('new hands taken '+mull+' of '+n);if(heir||!mull||mull===n){console.log('FAIL heir under a card '+heir);process.exit(1)}console.log(pass+' passed, 0 failed');
