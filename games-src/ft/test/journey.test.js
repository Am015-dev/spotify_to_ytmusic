// The Journey, code-first: data shape, the same rules for everybody, stops and extra games, economy, saves. How often a beginner wins is measured by journey-sim.js.   node --test games-src/ft/test/
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');const J=require('../src/journey.js'),{J_STOPS,J_ACTS}=require('../src/stops.js'),{mk}=require('./jsim.js');
const STORY=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/journey-story.json'),'utf8'));
const GOALS=['win','score','margin','by','tiles','goods','coins','djinns','kind'],TW=['coins','goods','fk','el','vz','dj','short','scarce','limit','dbl','palms','pals','toll','favour','riv','np'];
test('112 stages: 24 stops and 88 extra games, every row parses',()=>{
  assert.equal(J.J_STAGES.length,112);assert.equal(J.J_STOP_IDS.length,24);assert.equal(J.J_SKILL.length,112);const seen=[];
  for(let i=0;i<24;i++){const e=J.jExtras(i);assert.ok(e.length>=3&&e.length<=4,'stop '+(i+1)+' has '+e.length);seen.push(J.J_STOP_IDS[i],...e);for(const id of e)assert.equal(J.jStopOf(id),i)}
  assert.deepEqual(seen.sort((a,b)=>a-b),J.J_STAGES.map(s=>s.id));
  for(const st of J.J_STAGES){assert.ok(GOALS.includes(st.goal.t),st.id);for(const k in st.tw)assert.ok(TW.includes(k),st.id+' '+k);assert.ok(st.np>=2&&st.np<=5);assert.ok(J.jGoalText(st).length>5);assert.ok(!/undefined|NaN/.test(J.jGoalText(st)+J.jTwistText(st).join()));
    const [e,m,h]=J.J_SKILL[st.id-1];assert.ok(0<=e&&e<=m&&m<=h&&h<=100,'skill of '+st.id)}});
test('every stop has its words, its rival at the table and a letter',()=>{assert.deepEqual(J_STOPS.map(s=>s[0]),J.J_STOP_IDS);assert.equal(STORY.letters.length,24);
  J_STOPS.forEach(([id,act,...w],i)=>{assert.equal(act,Math.floor(i/6)+1);assert.ok(w.length===4&&w.every(x=>x.length>5));const s=STORY.stops['s'+id];assert.ok(s&&s.before.length>=2&&s.before.length<=4&&s.won.length&&s.lost,'story of '+id);assert.ok(J.J_STAGES[id-1].riv.map(n=>n.toLowerCase()).includes(s.foe),'rival of '+id);
    for(const k of ['pre','post'])if(s[k])assert.ok(STORY.scenes[s[k]])});assert.equal(J_ACTS.length,4)});
test('a rule holds for everybody: all seats start alike at every stage',()=>{for(const st of J.J_STAGES){const X=mk(st.id*3),G=X.jSetup(X,st,{plv:'hard',seed:st.id}),sig=p=>[p.coins,p.camels,p.res.length+p.fk,p.el,p.vz,p.dj.length].join();
    for(const p of G.pl)assert.equal(sig(p),sig(G.pl[0]),'stage '+st.id);assert.equal(G.pl.length,st.np);assert.equal(G.jst,st.id);if(st.tw.palms)assert.ok(G.board.every(t=>t.k!=='oasis'||t.palm===1));if(st.tw.pals)assert.ok(G.board.every(t=>t.k!=='village'||t.pal===1));if(st.tw.toll!=null)assert.equal(G.track[0].cost,18*st.tw.toll)}});
test('a rival never eases off: the journey scale has no rubber band and ends at the hard level',()=>{for(let n=0;n<=100;n++)assert.equal(J.J_LVL['s'+n].ease,0);assert.deepEqual(J.J_LVL.s100,{noise:0,depth:60000,bid:.35,ease:0});assert.ok(J.J_LVL.s0.noise>J.J_LVL.s50.noise)});
test('what is in the bag is paid for: every rival gets its worth',()=>{const st=J.J_STAGES[56];for(const pk of J.J_PERKS){const X=mk(5),A=X.jSetup(X,st,{plv:'hard',seed:3}),a=A.pl.map(p=>p.coins),Y=mk(5),G=Y.jSetup(Y,st,{plv:'hard',seed:3,perks:[pk.id]});if(pk.e.rival)assert.ok(G.pl.every((p,i)=>p.coins===a[i]-pk.e.rival));else assert.equal(G.pl[1].coins,a[1]+pk.w,pk.id)}});
test('saves from before the regrouping keep their place, stars and coins',()=>{const mem={soq_journey1:JSON.stringify({v:1,stars:Object.fromEntries(Array.from({length:13},(_,i)=>[i+1,1+i%3])),coins:50,owned:['purse1'],equip:['purse1'],chests:[],skin:'sand',plays:20,wins:13})},s=J.jLoad({getItem:k=>mem[k]??null});
  assert.ok(J.jStopDone(s,0)&&J.jStopDone(s,1)&&!J.jStopDone(s,2));assert.ok(J.jUnlocked(s,14)&&!J.jUnlocked(s,15));assert.equal(s.coins,50);assert.equal(s.stars[13],1);assert.deepEqual(s.owned,['purse1']);assert.equal(s.level,'medium');
  for(let id=1;id<=13;id++)assert.ok(J.jUnlocked(s,id),'stage '+id+' stays open')});
test('never stuck: after two losses the road goes on, without the chest; a later win brings it',()=>{const s=J.jNewSave(),st=J.J_STAGES[13];s.stars[1]=1;s.stars[6]=1;J.jRecord(s,st,0);J.jRecord(s,st,0);assert.equal(s.losses[14],2);assert.ok(!J.jUnlocked(s,15));J.jPass(s,14);assert.ok(J.jUnlocked(s,15));assert.equal(s.chests.length,0);
  const r=J.jRecord(s,st,1,'hard');assert.ok(r.chest);assert.equal(s.losses[14],0);assert.ok(!s.passed[14]);assert.equal(s.lv[14],'hard');J.jRecord(s,st,1,'easy');assert.equal(s.lv[14],'hard')});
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
test('goals and stars read the real score',()=>{const st=J.J_STAGES[0],m={won:true,score:200,margin:30,coins:40,goods:20,tiles:9,djinns:2,round:7,kind:()=>3,dbl:0};assert.equal(J.jStars(st,m),3);assert.equal(J.jStars(st,Object.assign({},m,{margin:12})),2);assert.equal(J.jStars(st,Object.assign({},m,{won:false})),0)});
