// node --test sim/   (no browser) — rules, economy, generator, save, golden engine determinism, bot gates
'use strict';
const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const Q=require('../src/quest-core.js');const T=Q.setTable(require('../../quest-levels.json'));const {playMatch}=require('./harness');
const lv=id=>Q.level(T[Q.idx(id)]);
test('table: 8 areas x (25 + boss), no NaN, ids unique',()=>{assert.equal(T.length,208);assert.equal(new Set(T.map(r=>r.id)).size,208);
  for(const R of T){const d=Q.level(R);for(const k of ['rating','s2','m3','base','seed','np'])assert.ok(Number.isFinite(d[k]),R.id+' '+k)}});
test('difficulty: monotonic inside an area, boss on top, next area resets lower',()=>{for(let a=0;a<8;a++){const rs=T.filter(r=>r.a===a).map(Q.rating);
  for(let i=1;i<25;i++)assert.ok(rs[i]>=rs[i-1]-1e-9,`area ${a+1} level ${i+1} easier than ${i}`);assert.ok(rs[25]>=rs[24],'boss');
  if(a<7){const nx=Q.rating(T.find(r=>r.a===a+1));assert.ok(nx<rs[24],`area ${a+2} starts below area ${a+1} end`)}}});
test('stars: 1 win, 2 score >= s2, 3 margin >= m3; loss 0',()=>{const d=lv('1-5'),f=Q.applyMods(d);const G=(me,op,win)=>({over:{win:win?[0]:[1]},pl:[{i:0,score:me},{i:1,score:op}]});
  assert.equal(Q.result(d,G(5,4,1),f).stars,1);assert.equal(Q.result(d,G(f.s2,f.s2-1,1),f).stars,2);assert.equal(Q.result(d,G(f.s2+f.m3,f.s2,1),f).stars,3);assert.equal(Q.result(d,G(30,40,0),f).stars,0)});
test('min-score goal blocks a win below it',()=>{const d=lv('1-25');assert.ok(d.min>0);assert.equal(Q.result(d,{over:{win:[0]},pl:[{i:0,score:d.min-1},{i:1,score:0}]}).won,false)});
test('coins: scale with stars, difficulty, bonus; loss pays a quarter',()=>{const a=lv('1-1'),b=lv('8-24');assert.ok(Q.coins(b,1,0)>Q.coins(a,1,0));assert.ok(Q.coins(a,3,0)>Q.coins(a,1,0));
  assert.equal(Q.coins(a,2,1,{coin:.5}),Math.round((a.base*2+a.base*2)*1.5));assert.equal(Q.coins(a,0,0),Math.round(a.base*.25));assert.ok(lv('1-B').base>=4*lv('1-25').base-1)});
test('market: 30+ skills in 5 tiers, rising prices, tiers gated by bosses, slots 3->6',()=>{assert.ok(Q.SK.length>=30);for(let t=2;t<=5;t++){const lo=Math.min(...Q.SK.filter(s=>s.tier===t&&s.kind==='perm').map(s=>s.price)),hi=Math.max(...Q.SK.filter(s=>s.tier===t-1&&s.kind==='perm').map(s=>s.price));assert.ok(lo>hi,'tier '+t)}
  const st=Q.fresh();st.coins=1e6;assert.equal(Q.buy(st,'sun'),false,'tier 2 locked');assert.ok(Q.buy(st,'steady'));assert.equal(Q.buy(st,'steady'),false,'owned');
  for(let a=0;a<8;a++)st.stars[(a+1)+'-B']=1;for(const id of ['slot4','slot5','slot6'])assert.ok(Q.buy(st,id));assert.equal(st.slots,6);
  for(const s of Q.SK)if(s.kind==='perm')Q.buy(st,s.id);for(const s of Q.SK)if(s.kind==='perm')Q.equip(st,s.id);assert.equal(st.equip.length,6);assert.ok(Q.unequip(st,st.equip[0]));assert.equal(st.equip.length,5)});
test('every skill changes play through a lever',()=>{const d=lv('8-20');const base=Q.applyMods(d);for(const s of Q.SK.filter(s=>s.kind!=='slot')){const st=Q.fresh();st.own[s.id]=1;
  if(s.kind==='perm')st.equip=[s.id];else{st.cons[s.id]=1;st.armed=[s.id]}const f=Q.applyMods(Object.assign({},d,{head:4,glaze:2,colb:2,first:true,ai:{lv:s.eff.slip&&!s.eff.fog?'easy':'hard',slip:.3,K:8,roll:2}}),Q.mods(st));
  const f0=Q.applyMods(Object.assign({},d,{head:4,glaze:2,colb:2,first:true,ai:{lv:s.eff.slip&&!s.eff.fog?'easy':'hard',slip:.3,K:8,roll:2}}));assert.notDeepEqual(JSON.stringify({...f,def:0}),JSON.stringify({...f0,def:0}),s.id)}});
test('consumables are spent after one level',()=>{const st=Q.fresh();st.coins=500;assert.ok(Q.buy(st,'clay'));assert.ok(Q.arm(st,'clay'));assert.equal(Q.mods(st).you,3);
  Q.record(st,lv('1-1'),{won:true,stars:1,score:10,margin:2});assert.equal(st.cons.clay,undefined);assert.equal(Q.mods(st).you,0)});
test('unlocks: chain, star gate on boss, feature flag',()=>{const st=Q.fresh();assert.ok(Q.unlocked(st,'1-1'));assert.equal(Q.unlocked(st,'1-2'),false);st.stars['1-1']=1;assert.ok(Q.unlocked(st,'1-2'));
  for(let i=1;i<=25;i++)st.stars['1-'+i]=1;assert.equal(Q.unlocked(st,'1-B'),false,'gate');for(let i=1;i<=25;i++)st.stars['1-'+i]=3;assert.ok(Q.unlocked(st,'1-B'));
  const o=Q.OPEN;Q.OPEN=1;st.stars['1-B']=1;assert.equal(Q.unlocked(st,'2-1'),false);Q.OPEN=o;assert.ok(Q.unlocked(st,'2-1'))});
test('prizes: chest once per area, milestones by total stars',()=>{const st=Q.fresh();const o=Q.record(st,lv('1-B'),{won:true,stars:3,score:30,margin:9});assert.equal(o.chest,500);
  assert.equal(Q.record(st,lv('1-B'),{won:true,stars:3,score:30,margin:9}).chest,0);for(let i=1;i<=10;i++)st.stars['1-'+i]=3;Q.record(st,lv('1-11'),{won:true,stars:1,score:5,margin:1});assert.ok(st.unl.includes('Sun palette'))});
test('save round-trips and survives junk',()=>{const st=Q.fresh();st.coins=1234;st.stars['1-3']=2;st.own.steady=1;st.equip=['steady'];const back=Q.load(Q.save(st));assert.deepEqual(back,st);
  assert.deepEqual(Q.load('not json'),Q.fresh());assert.equal(Q.load(JSON.stringify({v:1,coins:-5,equip:['nope']})).coins,0);assert.deepEqual(Q.load(JSON.stringify({v:1,equip:['nope']})).equip,[])});
test('golden: same seed -> same match, and matches the stored fingerprint',()=>{const fp=[];for(const id of ['1-1','3-12','6-B'])for(const b of ['novice','average']){const r=playMatch(lv(id),b,3);const r2=playMatch(lv(id),b,3);
  assert.deepEqual(r,r2);assert.deepEqual(r.inv,[],'invariants '+id);fp.push([id,b,r.won,r.score,r.margin,r.rounds].join(':'))}
  const f=__dirname+'/golden.json';if(!fs.existsSync(f))fs.writeFileSync(f,JSON.stringify(fp,null,0)+'\n');assert.deepEqual(fp,JSON.parse(fs.readFileSync(f,'utf8')))});
test('bot gates: first 5 levels novice >= 90%, last boss best bot without upgrades <= 25%',()=>{let w=0,n=0;for(let i=1;i<=5;i++)for(let s=0;s<20;s++){w+=playMatch(lv('1-'+i),'novice',s).won;n++}
  assert.ok(w/n>=.9,'novice first 5: '+w+'/'+n);let e=0;for(let s=0;s<12;s++)e+=playMatch(lv('8-B'),'expert',s).won;assert.ok(e/12<=.25,'expert final boss '+e+'/12')});
test('speed: a whole level simulates far faster than real time',()=>{const t0=process.hrtime.bigint();let sec=0;for(let s=0;s<10;s++)sec+=playMatch(lv('2-10'),'average',s).sec;
  const wall=Number(process.hrtime.bigint()-t0)/1e9;assert.ok(sec/wall>1000,'x'+Math.round(sec/wall));console.log('# speed-up x'+Math.round(sec/wall)+' ('+Math.round(wall*100)+' ms per level)')});
test('respec is free, palettes need their milestone',()=>{const st=Q.fresh();st.own.steady=1;st.own.eye=1;st.equip=['steady','eye'];st.coins=77;assert.ok(Q.respec(st));assert.deepEqual(st.equip,[]);assert.equal(st.coins,77);
  assert.equal(Q.setPal(st,0),false);st.unl.push('Sun palette');assert.ok(Q.setPal(st,0));assert.equal(st.pal,0);assert.ok(Q.setPal(st,-1));assert.equal(Q.load(Q.save(st)).pal,-1)});
test('new mechanic per area: first level explains it, is easier than the last area end',()=>{assert.equal(Q.intro(T[0]),'');for(let a=1;a<8;a++){const R=T.find(r=>r.a===a);assert.ok(Q.intro(R).length>20,'intro '+R.id);assert.ok(R.gift>0,'gift '+R.id)}});
test('every area plays clean in the real engine (x-1, x-13, boss)',()=>{for(let a=1;a<=8;a++)for(const i of ['1','13','B']){const r=playMatch(lv(a+'-'+i),'average',1);assert.deepEqual(r.inv,[],a+'-'+i);assert.ok(r.rounds>=1)}});
test('tutorial levels of areas 2-3 are safe: novice wins >= 75%',()=>{for(const id of ['2-1','3-1']){let w=0;for(let s=0;s<20;s++)w+=playMatch(lv(id),'novice',s).won;assert.ok(w>=15,id+' novice '+w+'/20')}});
test('economy never soft-locks: replaying beaten levels (or losing, at the start) always buys the cheapest skill of a newly open tier',()=>{for(let t=1;t<=5;t++){const a=Q.TIER_AT[t-1];
  const lvA=T.filter(r=>r.a===Math.max(0,a-1)&&!r.boss).map(Q.level);const pay=a===0?Math.min(...lvA.map(d=>Q.coins(d,0,0))):Math.max(...lvA.map(d=>Q.coins(d,1,0)));const cheap=Math.min(...Q.SK.filter(s=>s.tier===t).map(s=>s.price));
  assert.ok(pay>0);assert.ok(cheap/pay<=(t<5?120:250),'tier '+t+': '+Math.ceil(cheap/pay)+' losses')}});
