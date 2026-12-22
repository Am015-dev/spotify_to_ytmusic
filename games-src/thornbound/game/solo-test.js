// Plain node tests for the Bramble solo rules. Run: node games-src/thornbound/game/solo-test.js
const TB=require('./src/solo-data.js');
require('./src/solo.js');
const S=TB.SOLO, solo=TB.solo;

let passed=0,failed=0;
function test(name,fn){
  try{fn();passed++;}
  catch(e){failed++;console.log('FAIL '+name+': '+(e&&e.message||e));}
}
function eq(a,b,msg){
  const A=JSON.stringify(a),B=JSON.stringify(b);
  if(A!==B)throw new Error((msg||'mismatch')+' expected '+B+' got '+A);
}
// small seeded PRNG (mulberry32) and a Fisher-Yates shuffle using it
function rng(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function shuffler(seed){
  const r=rng(seed);
  return arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
}
const OPTS={advCount:3,thorns:6};

test('setup splits 20 distinct ids over deck, site, burned',()=>{
  const res=solo.setup(1,shuffler(7),OPTS);
  eq(res.deck.length,12,'deck size');
  eq(res.site.length,3,'site size');
  eq(res.burned.length,5,'burned size');
  const all=[...res.deck,...res.site,...res.burned];
  eq(new Set(all).size,20,'distinct count');
  for(const id of all){
    if(id<100||id>119)throw new Error('id out of seat 1 range: '+id);
  }
});

test('top deck card has tier 3 for 200 seeds',()=>{
  for(let seed=1;seed<=200;seed++){
    const res=solo.setup(2,shuffler(seed),OPTS);
    const tier=S.CARDS[res.deck[0]%100].tier;
    if(tier!==3)throw new Error('seed '+seed+' top tier '+tier);
  }
});

test('7 seeds + mark are the 8 seeds',()=>{
  const res=solo.setup(3,shuffler(11),OPTS);
  eq(res.sim.seeds.length,7,'seeds length');
  eq([...res.sim.seeds,res.sim.mark].sort((a,b)=>a-b),[...S.SEEDS].sort((a,b)=>a-b),'seed set');
});

test('5 cards left in sim.deck after main drawn',()=>{
  const res=solo.setup(1,shuffler(5),OPTS);
  eq(res.sim.deck.length,5,'sim.deck length');
  if(typeof res.sim.main!=='number')throw new Error('main not set');
});

test('sortTier keeps draw order inside a tier',()=>{
  // tiers: 109,110,111 -> 3; 105 -> 2; 100,101 -> 1
  const input=[109,100,110,105,101,111];
  const before=input.slice();
  eq(solo.sortTier(input),[109,110,111,105,100,101],'sorted');
  eq(input,before,'input unchanged');
});

test('next matches the Will data',()=>{
  // will[0]=6 -> WILL[6].r[0]=1 -> SUIT_OF_REGION[1]='oaths'
  eq(solo.next({will:[6]}),{r:1,suit:'oaths'},'next');
  eq(solo.next({will:[]}),null,'next empty');
});

test('back matches the Root data',()=>{
  // root[0]=2 -> ROOT[2].back=1
  eq(solo.back({root:[2]}),1,'back');
  eq(solo.back({root:[0]}),S.ROOT[0].back,'back from data');
});

console.log('solo tests: '+passed+' passed, '+failed+' failed');
process.exit(failed?1:0);
