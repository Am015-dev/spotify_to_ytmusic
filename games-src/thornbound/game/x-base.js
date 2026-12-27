// Shared by the x-*-test.js files (first expansion): loads the engine, small helpers, whole games.
const TB=require('./src/data.js');for(const f of ['solo-data','x1-data','engine','solo','x1','x1-ferry','x1-light','x1-kc','x1-table','ai','table-sense'])if(require('fs').existsSync(__dirname+'/src/'+f+'.js'))require('./src/'+f+'.js');
const I=TB.internal,F=['nobility','clans','uprising','gathering'];let pass=0,fail=0;
const T=(n,f)=>{try{f();pass++;console.log('ok   '+n)}catch(e){fail++;console.log('FAIL '+n+': '+(e.message||e)+(process.env.V?'\n'+e.stack:''))}};
const ok=(c,m)=>{if(!c)throw new Error(m||'not true')},eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),(m||'')+' got '+JSON.stringify(a)+', want '+JSON.stringify(b));
const game=(np,x,seed,o)=>TB.newGame(Object.assign({players:F.slice(0,np).map(f=>({faction:f,name:f})),seed:seed||5},x?{x}:{},o||{}));
// n whole games for every table size (1 = against the Bramble), all seats the normal computer, invariants after every move; look(G) after each game
function games(n,x,look,o){const sum={};for(const np of [1,2,3,4]){let lead=0;for(let i=0;i<n;i++){const G=TB.newGame(Object.assign({players:F.slice(i%(5-np),i%(5-np)+np).map(f=>({faction:f,name:f})),seed:100*np+i,x:typeof x==='function'?x(i,np):x},o||{}));let k=0;
    while(G.phase!=='over'){const q=TB.pending(G),m=TB.AI.choose(G,q.seats[0],'normal');const r=TB.apply(G,m);ok(r.ok,'move refused '+q.kind+' '+r.err+' '+(r.stack||''));const v=TB.invariants(G);ok(!v||!v.length,np+' players, game '+i+', after '+q.kind+': '+v);ok(++k<9000,'no end')}
    lead+=Math.max(...G.pl.map(p=>p.inf));if(look)look(G)}sum[np]=+(lead/n).toFixed(1)}return sum}
// the same seed without and with an empty x plays move for move the same
function same(n){for(let sd=1;sd<=n;sd++){const a=game(2+sd%3,null,sd),b=game(2+sd%3,{},sd);while(a.phase!=='over'){const m=TB.AI.choose(a,TB.pending(a).seats[0],'normal');TB.apply(a,m);TB.apply(b,JSON.parse(JSON.stringify(m)))}eq(a.log,b.log,'log')}}
const run=(G,L)=>{I.setG(G);G.q=null;G.ag=[];TB.test.run(G,L)},pick=(G,f)=>{const s=TB.pending(G).seats[0],m=TB.moves(G,s).find(f);ok(m,'no such move in '+(G.q&&G.q.kind)+': '+TB.moves(G,s).map(x=>x.k).join(' '));const r=TB.apply(G,m);ok(r.ok,r.err)};
const done=()=>{console.log(pass+' passed, '+fail+' failed');process.exit(fail?1:0)};
module.exports={TB,I,F,T,ok,eq,game,games,same,run,pick,done};
