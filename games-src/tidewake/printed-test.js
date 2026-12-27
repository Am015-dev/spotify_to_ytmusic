// The game's tiles, leviathans and board against the facts of the printed pieces (content/base.json), then computer games with leviathans.
//   node printed-test.js [games per player count=20]
const {load}=require('./game/tools/load'),assert=require('assert');
const C=require('./content/base.json').cards,X=load(['data.js','engine.js','ai.js'],';globalThis.__P={SQ,SQY,SQW,rollSq};'),P=X.ctx.__P,E=X.E;
// current tiles: every pattern read from the photos has its printed count; type 11 (unread) takes the two tiles left of 56
const norm=p=>[0,1,2,3].map(r=>p.map(a=>a.map(x=>(x+2*r)%8).sort().join('-')).sort().join(' ')).sort()[0];   // the same tile however it is turned
const cur=C.filter(c=>c.kind==='current tile'),n={};for(const t of E.CUR_TYPE)n[t]=(n[t]||0)+1;
for(const c of cur){const t=+c.key.split(' ')[2];assert.strictEqual(norm(E.BASE_PATHS[t]),norm(c.paths),c.key+' paths');assert.strictEqual(n[t],c.copies,c.key+' copies')}
assert.strictEqual(E.CUR_TYPE.length,56);assert.strictEqual(cur.length,34);assert.strictEqual(n[11],2);
// leviathans
const lev=C.filter(c=>c.kind==='leviathan');assert.strictEqual(lev.length,10);assert.strictEqual(E.LEV.length,10);
const DIR={north:'N',east:'E',south:'S',west:'W',rotate:'R'};
for(const c of lev){const m=E.LEV.filter(l=>l.order===c.order&&l.gold===c.gold);assert.strictEqual(m.length,1,c.key);
  for(const k in DIR)assert.strictEqual(m[0].arr[c.die[k]-1],DIR[k],c.key+' die '+c.die[k]);assert.strictEqual(m[0].rd,-1,c.key+' turns counterclockwise')}
// board: die face -> column, and row counted from the bottom (our row 0 is the top)
const B=C.find(c=>c.kind==='board');
for(let d=1;d<=6;d++){assert.strictEqual(P.SQ[d-1]+1,B.gold_numbers_columns_left_to_right_1to7[d],'column '+d);assert.strictEqual(7-P.SQY[d-1],B.blue_numbers_rows_counted_from_bottom[d],'row '+d)}
for(let i=0;i<7;i++)assert.strictEqual(P.SQW[i],P.SQ.filter(x=>x===i).length);
X.newGame({players:2,seed:1});const seen=new Set();for(let i=0;i<3000;i++){const [x,y]=P.rollSq(false,true);assert(x>=1&&x<=5&&y>=1&&y<=5,'rolled the outer ring');seen.add(x+','+y)}assert.strictEqual(seen.size,25);
console.log('PASS content: 34 current patterns and counts, 10 leviathans, board numbers');
// bot games, leviathans on
const G=+process.argv[2]||20;let bad=0;
for(const np of [2,4,6]){let turns=0,moves=0,spawns=0,sunk=0;const t0=Date.now();
  for(let g=0;g<G;g++){const seed=7919*np+104729*g;X.setSeed(seed);X.ai.setAiSeed(seed^0x5bd1);X.newGame({players:np,level:'normal',first:g%np});let k=0,why='';
    while(X.G.phase!=='over'&&k++<6000){const st=X.ai.aiStep();if(!st){why='stall';break}const m=X.performMove(st.m,st.seat);if(!m.success){why='rejected '+m.error;break}const iv=X.checkInvariants();if(iv.length){why=iv[0];break}}
    if(why||X.G.phase!=='over'){bad++;console.log('FAIL',np,g,why||'unfinished')}
    turns+=X.G.turn;const s=X.G.stats;moves+=s.levMove||0;spawns+=s.levSpawn||0;sunk+=s.levKillShip||0}
  console.log(`${np} players: ${G} games, avg turns ${(turns/G).toFixed(1)}, leviathan moves ${moves}, rises ${spawns}, junks crushed ${sunk}, ${((Date.now()-t0)/1000).toFixed(0)}s`)}
// Deepwater Perils: pieces and printed arrows against content/x1.json, then 10 computer games with every piece
const X1=require('./content/x1.json').cards,card=k=>X1.find(c=>c.key===k),Q=load(['data.js','engine.js'],';globalThis.__Q={GATE_ID,CANNON_IDS,MAEL_ARR,PERILS};').ctx.__Q;
assert.strictEqual(Q.PERILS,1);assert.strictEqual(Q.CANNON_IDS.length,card('deck cannon').copies);
const AT={top:'N',right:'E',bottom:'S',left:'W'},M=card('maelstrom');for(let d=1;d<=6;d++)assert.strictEqual(Q.MAEL_ARR[d-1],M.arrows[d]?AT[M.arrows[d]]:null,'maelstrom die '+d);
X.newGame({players:2,seed:3,exp:{wave:1}});card('rogue wave').strength_by_round.forEach((v,n)=>{X.G.wave={x:2,y:2,r:0,n,owner:0,pt:0};assert.strictEqual(E.waveStr(),v,'wave strength, round '+(n+1))});
// a ship carried by the gate lands where the dice would put a leviathan
for(let sd=1;sd<200;sd++){X.setSeed(sd);X.newGame({players:2,seed:sd,exp:{rift:1}});let k=0;while(X.G.q&&k++<9)X.performMove({a:'q',i:0},X.sideToAct());
  const G=X.G,s=G.ships[0];G.ag=[];G.agI=0;G.q=null;G.phase='play';G.mons=[];G.bd.fill(null);G.gates=[{x:2,y:2}];Object.assign(s,{x:null,y:null,e:null,on:[2,2]});if(!G.hands[0].some(c=>c<56))G.hands[0]=[1,2,3];E.AG.gateShip({seat:0});
  assert(s.tp&&s.tp.x>=1&&s.tp.x<=5&&s.tp.y>=1&&s.tp.y<=5,'gate landing '+JSON.stringify(s.tp))}
{const tot={};for(let g=0;g<10;g++){const np=2+g%4,seed=50021+977*g;X.setSeed(seed);X.ai.setAiSeed(seed^0x5bd1);X.newGame({players:np,level:'normal',first:g%np,exp:{rift:1,wave:1,maelstrom:1,cannon:1}});let k=0,why='';
    while(X.G.phase!=='over'&&k++<6000){const st=X.ai.aiStep();if(!st){why='stall';break}const m=X.performMove(st.m,st.seat);if(!m.success){why='rejected '+m.error;break}const iv=X.checkInvariants();if(iv.length){why=iv[0];break}}
    if(why||X.G.phase!=='over'){bad++;console.log('FAIL perils',g,why||'unfinished')}
    tot.turns=(tot.turns||0)+X.G.turn;for(const s of ['gatePlay','waveSpawn','waveCapsize','maelSpawn','maelMove','cannonShoot','cannonSave'])tot[s]=(tot[s]||0)+(X.G.stats[s]||0)}
  console.log('PASS content x1; 10 perils games',JSON.stringify(tot))}
console.log(bad?'FAIL '+bad:'PASS bot games');process.exit(bad?1:0);
