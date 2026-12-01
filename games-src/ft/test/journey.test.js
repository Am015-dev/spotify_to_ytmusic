// The Journey, code-first: data shape, difficulty curve, winnability by simulation, economy, saves.  node --test games-src/ft/test/
const test=require('node:test'),assert=require('node:assert');const J=require('../src/journey.js');const {runJobs}=require('../journey-sim.js');
const GOALS=['win','score','margin','by','tiles','goods','coins','djinns','kind'],TW=['gift','purse','rgoods','rdj','short','scarce','limit','cut','np','dbl'];
test('8+ regions, 100+ stages, 14 per region ending in a boss, every row parses',()=>{
  assert.ok(J.J_REGIONS.length>=8);assert.ok(J.J_STAGES.length>=100);assert.equal(J.J_STAGES.length,J.J_REGIONS.length*J.J_PER);
  for(const st of J.J_STAGES){assert.ok(GOALS.includes(st.goal.t),st.id);for(const k in st.tw)assert.ok(TW.includes(k),st.id+' '+k);assert.ok(st.ai>=1&&st.ai<=10);assert.ok(st.np>=2&&st.np<=5);
    assert.equal(st.boss,st.n===J.J_PER);assert.ok(J.jGoalText(st).length>5)}});
test('difficulty rises within a region, dips when a mechanic is new, resets lower in each new region',()=>{
  for(let r=0;r<J.J_REGIONS.length;r++){const S=J.J_STAGES.slice(r*J.J_PER,(r+1)*J.J_PER);const boss=S[S.length-1];
    for(let i=1;i<S.length;i++){const nf=J.jNewFeature(S[i].id);if(nf)assert.ok(S[i].ai<=S[i-1].ai,`stage ${S[i].id} introduces ${nf.k} so its rival is not stronger`);else assert.ok(J.jDifficulty(S[i])>=J.jDifficulty(S[i-1])-8,`stage ${S[i].id} not much easier than the one before`)}
    assert.ok(S.every(s=>s.ai<=boss.ai),`boss of region ${r+1} is the strongest`);
    if(r)assert.ok(S[0].ai<J.J_STAGES[r*J.J_PER-1].ai,`region ${r+1} starts below the last boss`)}});
test('every feature unlocks once, in order, and stage 1 shows only walking',()=>{assert.deepEqual(J.jFeatures(1),['walk']);let last=0;for(const f of J.J_FEAT){assert.ok(f[1]>last);last=f[1]}});
test('every stage is winnable: the expert bot clears it within 20 seeded tries',{timeout:900000},async()=>{
  const r=await runJobs(J.J_STAGES.map(st=>[st.id,'hard',20,[],true]));const bad=r.filter(x=>!x.first).map(x=>x.id);assert.deepEqual(bad,[],'never cleared: '+bad)});
test('first 5 stages: the novice bot clears them 90%+',{timeout:300000},async()=>{
  const r=await runJobs([1,2,3,4,5].map(id=>[id,'pnov',20,[],false]));for(const x of r)assert.ok(x.win>=.9,`stage ${x.id}: ${x.win}`)});
test('final boss: the expert bot without perks wins 25% or less',{timeout:300000},async()=>{
  const r=await runJobs([[J.J_STAGES.length,'hard',24,[],false]]);assert.ok(r[0].win<=.25,String(r[0].win))});
test('economy: no soft-lock (losses pay, coins never negative, slots and tiers grow, every perk is buyable)',()=>{
  const s=J.jNewSave();assert.ok(J.jUnlocked(s,1));assert.ok(!J.jUnlocked(s,2));assert.equal(J.jSlots(s),1);
  const lose=J.jRecord(s,J.J_STAGES[0],0);assert.ok(lose.coins>0);assert.ok(!J.jUnlocked(s,2));
  assert.equal(J.jBuy(s,'purse5'),false,'tier 5 is closed and unaffordable');assert.ok(s.coins>=0);
  for(const st of J.J_STAGES)J.jRecord(s,st,1);assert.ok(J.jUnlocked(s,J.J_STAGES.length));assert.equal(s.chests.length,J.J_REGIONS.length);assert.ok(J.jSlots(s)>=4);
  let guard=0;while(s.owned.length<J.J_PERKS.length&&guard++<5000){for(const pk of J.J_PERKS)J.jBuy(s,pk.id);if(s.owned.length<J.J_PERKS.length)J.jRecord(s,J.J_STAGES[guard%J.J_STAGES.length],1)}
  assert.equal(s.owned.length,J.J_PERKS.length,'replays eventually buy every perk');assert.ok(s.coins>=0);
  for(const pk of J.J_PERKS.slice(0,J.jSlots(s)))assert.ok(J.jEquip(s,pk.id));assert.equal(J.jEquip(s,J.J_PERKS[J.J_PERKS.length-1].id),false,'slots are a limit');
  assert.ok(J.J_PERKS.length>=25&&J.J_PERKS.length<=30);assert.deepEqual([...new Set(J.J_PERKS.map(p=>p.tier))].sort(),[1,2,3,4,5]);
  assert.ok(J.jTrophies(s).length>=J.J_REGIONS.length)});
test('save round-trips; a broken or missing store gives a fresh save',()=>{const mem={};const store={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}};
  const s=J.jNewSave();J.jRecord(s,J.J_STAGES[0],3);J.jRecord(s,J.J_STAGES[1],2);s.owned.push('purse1');s.equip.push('purse1');assert.ok(J.jSave(store,s));
  assert.deepEqual(J.jLoad(store),s);const bad={getItem(){throw new Error('denied')},setItem(){throw new Error('full')}};assert.deepEqual(J.jLoad(bad),J.jNewSave());assert.equal(J.jSave(bad,s),false);
  mem.soq_journey1='{nope';assert.deepEqual(J.jLoad(store),J.jNewSave())});
test('stage setup applies twists and perks; goals and stars read the real score',()=>{const {mk}=require('./jsim.js');const X=mk(5);
  const st=J.J_STAGES.find(s=>s.tw.gift&&s.tw.purse===undefined);const G=X.jSetup(X,st,{plv:'hard',seed:3,perks:['purse2','camel1']});
  assert.equal(G.pl[0].coins,50+st.tw.gift+10);assert.equal(G.pl[0].camels,11+1);assert.equal(G.jst,st.id);
  const m={won:true,score:200,margin:30,coins:40,goods:20,tiles:9,djinns:2,round:7,kind:()=>3,dbl:0};assert.equal(J.jStars(st,m),3);assert.equal(J.jStars(st,Object.assign({},m,{won:false})),0)});
