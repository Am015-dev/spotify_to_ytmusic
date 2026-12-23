// The base game must run when solo.js and x1.js are not loaded: 30 whole games with 2, 3 and 4 players.
const TB=require('./src/data.js');require('./src/engine.js');require('./src/ai.js');
if(TB.solo)throw new Error('solo.js is loaded, this test means nothing');
const F=['nobility','clans','uprising','gathering'];
for(let sd=1;sd<=30;sd++){const G=TB.newGame({players:F.slice(0,2+sd%3).map(f=>({faction:f,name:f})),seed:sd});while(G.phase!=='over')TB.apply(G,TB.AI.choose(G,TB.pending(G).seats[0],'normal'))}
console.log('1 passed, 0 failed');
