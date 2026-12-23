// A careful person (seat 0) who only uses what factRead can work out, against the normal computer in the same deals.
// node careful-sim.js [seeds=60] [chapterId...]   -> per chapter: careful win %, normal computer win %, average misses
// Seat 0 cuts solo when it can; else the plain cut with the best odds from factRead; else the best Twin Probe pair when the plain odds are under .6.
// Everything else (questions, reveals, equipment, teammates) comes from ai.aiStep().
const assert=require('assert');const {load}=require('./tools/load');const C=require('../campaign.json');
const A=process.argv.slice(2);const seeds=+A[0]||60;const only=A.slice(1);
const X=load(['data.js','engine.js','ai.js','facts.js']);const F=X.ctx;
// arrays made inside the vm context are not reference-equal to ours: compare as JSON
const same=(a,b)=>assert.strictEqual(JSON.stringify(a),JSON.stringify(b));

// ---------- asserts on factRead with hand-made K objects ----------
function sl(o){return Object.assign({u:0,cut:0,v:null,s:null,x:0,flip:0,tok:[],not:[],c:'b'},o)}
function mkK(stands,tot,cut,markers){return {blueMax:12,tot,cut:cut||{},markers:markers||{red:[],redN:0,redQ:0,yel:[],yelQ:0,yelN:0},stands,gone:[],seat:0,ms:{}}}
// stand 0 (theirs): cut 2 | target | cut 6
const bound=(target)=>[{i:0,mine:false,slots:[sl({cut:1,v:2,s:2}),target,sl({cut:1,v:6,s:6})]}];
{// between the bounds: 3, 4, 5 each has four copies
  const K=mkK(bound(sl({})),{2:4,3:4,4:4,5:4,6:4},{2:1,6:1});
  same(F.factRead(K,0,1).vals,[2,3,4,5,6]);
}
{// exhausted value removed: all four 4s are already cut
  const K=mkK(bound(sl({})),{2:4,3:4,4:4,5:4,6:4},{2:1,4:4,6:1});
  same(F.factRead(K,0,1).vals,[2,3,5,6]);
}
{// a number token gives exactly its value
  const K=mkK(bound(sl({tok:[{t:'n',v:5}]})),{2:4,3:4,4:4,5:4,6:4},{2:1,6:1});
  same(F.factRead(K,0,1).vals,[5]);
}
{// a red marker between the bounds gives 14
  const K=mkK(bound(sl({})),{2:4,3:4,4:4,5:4,6:4},{2:1,6:1},{red:[4.5],redN:1,redQ:0,yel:[],yelQ:0,yelN:0});
  assert.ok(F.factRead(K,0,1).vals.includes(14));
}
{// a private value on an uncut slot of another seat is ignored
  const K=mkK(bound(sl({v:9,s:9})),{2:4,3:4,4:4,5:4,6:4},{2:1,6:1});
  same(F.factRead(K,0,1).vals,[2,3,4,5,6]);
}
{// the hint's wire: the sure one before the open one, and never the one that may be red
  const K=mkK(bound(sl({})),{2:4,3:4,4:4,5:4,6:4},{2:1,6:1},{red:[4.5],redN:1,redQ:0,yel:[],yelQ:0,yelN:0});K.stands.push({i:1,mine:false,slots:[sl({cut:1,v:5,s:5}),sl({}),sl({cut:1,v:6,s:6})]});
  K.legal={plain:[{a:'dual',st:0,ks:[1],v:5},{a:'dual',st:1,ks:[1],v:5}]};assert.strictEqual(F.factPick(K).st,1);
}
assert.strictEqual(F.factList([3,4,5]),'3, 4 or 5');
assert.strictEqual(F.factList([3,4,5,6,7]),'3 to 7');
assert.strictEqual(F.factList([3]),'3');
assert.strictEqual(F.factList([2,4]),'2 or 4');
assert.strictEqual(F.factList([13]),'yellow');
assert.strictEqual(F.factList([14]),'red');
console.log('factRead asserts: ok');

// ---------- the careful policy ----------
const PROB_OK=0.6;
function pickCareful(){const K=X.knowledge(0);if(!K||!K.legal)return null;const L=K.legal;
  // 1. a solo cut when legal
  for(const m of L.solo||[]){if(!X.legal(m,0))return m}
  // 2. best plain cut by the odds from factRead
  const odds=(st,k,v)=>F.factOdds(K,st,k,v);
  const best=F.factPick(K),o=best&&odds(best.st,best.ks[0],best.v),bs=o?o.p-3*o.red:-Infinity;
  if(best&&bs>=PROB_OK)return best;
  // 3. the Twin Probe: best pair on one stand without a possible red, if it beats the plain cut
  if(L.tools&&L.tools.dd){const vs=[...new Set((L.plain||[]).map(m=>m.v))];let pb=null,ps=-Infinity;
    for(const s of K.stands){if(s.mine)continue;const ok=s.slots.map((x,k)=>k).filter(k=>{const x=s.slots[k];return !x.cut&&!x.x&&!x.flip&&!F.factRead(K,s.i,k).vals.includes(14)});
      for(let a=0;a<ok.length;a++)for(let b=a+1;b<ok.length;b++)for(const v of vs){
        const pa=odds(s.i,ok[a],v).p,pb2=odds(s.i,ok[b],v).p;const sc=1-(1-pa)*(1-pb2);
        if(sc>ps){const m={a:'dual',st:s.i,ks:[ok[a],ok[b]],v,tool:'dd'};if(!X.legal(m,0)){pb=m;ps=sc}}}}
    if(pb&&ps>bs)return pb}
  if(best&&!X.legal(best,0))return best;
  return null}

// ---------- the game loop (as journey-sim.js) ----------
function play(def,g,careful){const s=def.setup;const np=s.players;const seed=977*s.mission+g*7919;
  X.setSeed(seed);X.ai.setAiSeed(seed^0x5bd1);const lv=[];for(let i=0;i<np;i++)lv[i]=s.level||'normal';lv[0]='normal';
  X.newGame({np,mission:s.mission,mode:'ai',level:s.level||'normal',lv,twist:def.twist,clues:process.env.CLUES!=null?+process.env.CLUES:s.clues||0,fuse:s.fuse||0,notYou:s.notYou,captain:s.captain!=null?s.captain:g%np});
  let k=0;while(!X.G.over&&k++<4000){const seat=X.sideToAct();let st=null;
    if(careful&&seat===0&&!X.G.q&&X.G.step==='act'&&X.G.actor===0){const m=pickCareful();if(m)st={m,seat:0}}
    if(!st)st=X.ai.aiStep();if(!st)break;const res=X.performMove(st.m,st.seat);if(!res.success)break}
  return {win:X.G.over&&X.G.over.win?1:0,miss:X.G.stats.miss}}

// j<number> = a quick job (three players, no twist)
const quick=only.filter(x=>/^j\d+$/.test(x)).map(x=>({id:x,setup:{mission:+x.slice(1),players:3,level:'normal'}}));
for(const def of C.chapters.concat(quick)){if(only.length&&!only.includes(def.id))continue;
  let cw=0,nw=0,cm=0,nm=0;
  for(let g=0;g<seeds;g++){const c=play(def,g,true);cw+=c.win;cm+=c.miss;const n=play(def,g,false);nw+=n.win;nm+=n.miss}
  console.log(`${def.id} job ${def.setup.mission} ${def.setup.players}p ${def.boss?'BOSS ':''}careful win ${(100*cw/seeds).toFixed(0)}%  normal win ${(100*nw/seeds).toFixed(0)}%  misses careful ${(cm/seeds).toFixed(2)} normal ${(nm/seeds).toFixed(2)}`)}
