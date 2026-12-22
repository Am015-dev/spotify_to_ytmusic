// node --test sim/journey.test.js   (no browser) — progression core: setup, state, stops, market, conversion, orders, surprise, records
'use strict';
const test=require('node:test'),assert=require('node:assert');
const DATA=require('../../journey.json');
const S=require('../src/journey-core.js').init(DATA);
const LOSE={won:false,score:10,margin:-3,big:2,broke:4};
const rng=seed=>{let s=seed>>>0;return n=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor((((t^t>>>14)>>>0)/4294967296)*n)}};
const nStops=DATA.stops.length;

test('init is required first',()=>{delete require.cache[require.resolve('../src/journey-core.js')];const M=require('../src/journey-core.js');assert.throws(()=>M.setup(0,'easy',null));M.init(DATA)});
test('skill: one rising scale, no jump',()=>{assert.deepEqual(S.skill(0),{lv:'normal',slip:.95});assert.deepEqual(S.skill(60),{lv:'hard',slip:.6,K:8,roll:1});assert.deepEqual(S.skill(100),{lv:'hard',slip:0,K:8,roll:2});
  for(let k=1;k<=100;k++){const x=S.skill(k-1),y=S.skill(k);assert.ok(x.lv!==y.lv||y.slip<=x.slip,'at '+k)}});
test('setup: seats, names, styles, skill arrays',()=>{const a=S.setup(0,'easy',null);
  assert.equal(a.np,2);assert.deepEqual(a.seats,['human','ai']);assert.deepEqual(a.names,['You','Tamsin']);assert.deepEqual(a.rule,null);
  assert.deepEqual(a.tool,[null,null]);assert.deepEqual(a.style,[null,'greedy']);assert.deepEqual(a.lv,['normal','normal']);
  const b=S.setup(6,'easy','tongs');assert.deepEqual(b.names,['You','Tamsin','Garnet']);assert.deepEqual(b.tool,['tongs',null,null]);
  const c=S.setup(20,'easy',null);assert.deepEqual(c.style,[null,'columns','careful','greedy']);assert.equal(c.np,4);
  assert.deepEqual(S.setup(7,'easy',null).style,[null,'colours']);
  assert.deepEqual(S.setup(23,'easy',null).style,[null,null]);
  assert.equal(S.setup(8,'easy','tongs').tool,null,'rule.tool: no tool array');
  assert.deepEqual(S.setup(16,'easy',null).names,['You','Umbra','Tamsin']);
  assert.deepEqual(S.setup(16,'easy',null).ex,{prism:true});
  const h=S.setup(23,'hard',null);assert.equal(h.lv[1],'hard');const sk=S.skill(DATA.stops[23].skill[2]);assert.equal(h.K[1],sk.K);assert.equal(h.roll[1],sk.roll);assert.equal(h.slip[1],sk.slip);
  assert.equal(S.setup(999,'easy',null),null)});
test('fresh state shape and save/load',()=>{assert.deepEqual(S.fresh(),{v:2,lvl:0,done:{},coins:0,own:{},tool:null,look:{tile:null,board:null,table:null},end:null,rec:{best:0,margin:0,big:0,clean:null,riv:{}},told:0});
  const st=S.fresh();st.coins=42;S.buy(st,'tongs');S.wear(st,'tongs');assert.deepEqual(S.load(S.save(st)),st);
  for(const junk of ['not json','[]','null',undefined,'{"coins":-5,"own":{"nope":1,"tongs":1},"tool":"glove","look":{"tile":"board-cobalt"}}']){const l=S.load(junk);assert.equal(typeof l.coins,'number');assert.ok(l.coins>=0)}
  const l=S.load(JSON.stringify({coins:-5,own:{nope:1,tongs:1,'board-cobalt':1},tool:'glove',look:{tile:'board-cobalt',board:'board-cobalt'}}));
  assert.equal(l.coins,0);assert.deepEqual(l.own,{tongs:1,'board-cobalt':1});assert.equal(l.tool,null);assert.equal(l.look.tile,null);assert.equal(l.look.board,'board-cobalt');
  assert.deepEqual(S.load(JSON.stringify({done:{'99':{w:1,n:1,br:0},'0':{w:7}}})).done,{0:{w:-1,n:0,br:0}})});
test('finish: pays once, keeps best, sets the ending on the last stop',()=>{const st=S.fresh();
  assert.deepEqual(S.finish(st,0,'easy',LOSE),{coins:5,first:true,firstWin:false});
  assert.deepEqual(S.finish(st,0,'easy',LOSE),{coins:0,first:false,firstWin:false});
  assert.deepEqual(S.finish(st,0,'medium',{won:true,broke:1}),{coins:0,first:false,firstWin:true});
  assert.equal(st.done[0].w,1);assert.equal(st.done[0].n,3);assert.equal(st.done[0].br,1);assert.equal(st.coins,5);
  S.finish(st,nStops-1,'hard',{won:true,broke:0});assert.deepEqual(st.end,{won:true,whole:true,n:1})});
test('one pass through all stops, always losing, earns enough for every item',()=>{const st=S.fresh();
  for(let i=0;i<nStops;i++){assert.equal(S.next(st),i);assert.ok(S.open(st,i));S.finish(st,i,'easy',LOSE)}
  assert.equal(S.count(st),nStops);assert.equal(S.wins(st),0);assert.equal(S.next(st),-1);assert.equal(st.coins,5*nStops);
  assert.equal(st.end.won,false);
  const items=DATA.tools.concat(DATA.looks);const total=items.reduce((a,x)=>a+x.price,0);assert.ok(st.coins>=total,'coins '+st.coins+' < '+total);
  const before=st.coins;for(const it of items)assert.ok(S.buy(st,it.id),it.id);assert.equal(st.coins,before-total);
  assert.equal(Object.keys(st.own).length,items.length);assert.ok(S.ending(st)[0].includes('Tamsin'))});
test('open: stops unlock in order, won or lost',()=>{const st=S.fresh();assert.equal(S.open(st,1),false);S.finish(st,0,'easy',LOSE);
  assert.ok(S.open(st,1));assert.equal(S.open(st,2),false);assert.equal(S.open(st,-1),false);assert.equal(S.open(st,nStops),false)});
test('shards, whole sun, ending text',()=>{const st=S.fresh();for(let i=0;i<nStops;i++)S.finish(st,i,'easy',{won:true,broke:1});
  assert.equal(S.shards(st),nStops);assert.deepEqual(st.end,{won:true,whole:true,n:nStops});
  assert.equal(S.ending(st)[1],DATA.endings.whole.replace('{n}',String(nStops)));
  const s2=S.fresh();for(let i=0;i<nStops;i++)S.finish(s2,i,'easy',{won:false,broke:11});
  assert.equal(s2.end.whole,false);assert.equal(s2.end.n,264);assert.equal(S.ending(s2)[1],DATA.endings.mended.replace('{n}','264'));assert.equal(S.ending(S.fresh()),null)});
test('buy, refund returns every coin, wear toggles',()=>{const st=S.fresh();st.coins=100;
  assert.equal(S.buy(st,'tongs'),true);assert.equal(S.buy(st,'tongs'),false,'owned');assert.equal(S.buy(st,'nope'),false);
  assert.equal(S.buy(st,'masterwork'),false,'no coins');
  assert.ok(S.buy(st,'board-cobalt'));assert.equal(st.coins,100-8-6);
  S.wear(st,'tongs');assert.equal(st.tool,'tongs');S.wear(st,'tongs');assert.equal(st.tool,null);
  S.buy(st,'board-rose');S.wear(st,'board-cobalt');S.wear(st,'board-rose');assert.equal(st.look.board,'board-rose');
  S.wear(st,'tongs');assert.equal(S.refund(st,'tongs'),true);assert.equal(st.tool,null);
  assert.equal(S.refund(st,'tongs'),false);assert.equal(S.refund(st,'board-rose'),true);assert.equal(st.look.board,null);
  assert.equal(S.refund(st,'board-cobalt'),true);assert.equal(st.coins,100);
  const all=S.fresh();all.coins=500;for(const it of DATA.tools.concat(DATA.looks))S.buy(all,it.id);
  for(const it of DATA.tools.concat(DATA.looks))assert.ok(S.refund(all,it.id));assert.equal(all.coins,500);assert.deepEqual(all.own,{})});
test('convert: never loses progress, null when nothing',()=>{assert.equal(S.convert(null,null),null);assert.equal(S.convert({},[]),null);
  const q={stars:{},coins:0,own:{},chests:{},unl:[]};for(let i=0;i<104;i++)q.stars['1-'+(i+1)]=2;
  const st=S.convert(q,['c1','c2','c3']);assert.equal(Object.keys(st.done).length,12);assert.equal(st.conv.stops,12);
  assert.deepEqual(st.done[0],{w:0,n:1,br:0,old:1});assert.equal(st.coins,60);
  const big=S.convert({stars:Object.fromEntries(Array.from({length:208},(_,i)=>['k'+i,3]))},null);assert.equal(Object.keys(big.done).length,23);
  const c=S.convert({stars:{'1-1':3},coins:100,own:{steady:1,crown:1},chests:{0:1,1:1},unl:['x']},['c1']);
  assert.equal(c.conv.stops,2);
  // 2 stops (10) + 2 chests (10) + 1 unl (5) + old part capped at 60 ((100+300+34000)/400 -> 86, capped)
  assert.equal(c.coins,10+10+5+60);
  assert.equal(S.convert({coins:1},null).coins,1)});
test('drawOrders: n distinct, at most one single colour',()=>{for(let s=0;s<200;s++){const o=S.drawOrders(rng(s),10);assert.equal(o.length,10);
  assert.equal(new Set(o.map(x=>x.id)).size,10);assert.ok(o.filter(x=>['blue','yellow','red','black','snow'].includes(x.id)).length<=1)}
  assert.equal(S.drawOrders(rng(1),0).length,0)});
test('surprise: rivals, rules, ex and text',()=>{const pool=DATA.stops.filter(s=>s.rule);const seen={};
  for(let s=0;s<400;s++){const x=S.surprise(rng(s));seen[x.np]=(seen[x.np]||0)+1;
    assert.ok([2,3,4].includes(x.np));assert.equal(x.rivals.length,x.np-1);assert.equal(new Set(x.rivals).size,x.rivals.length);
    for(const r of x.rivals)assert.ok(r!=='guide'&&DATA.cast[r],r);
    assert.equal(Object.getPrototypeOf(x.rule),Object.prototype);
    const keys=Object.keys(x.rule);assert.ok(keys.length>0);
    assert.ok(keys.filter(k=>['rounds','endrows','endcol'].includes(k)).length<=1);
    assert.ok(!(keys.includes('lone')&&keys.includes('clean')));
    assert.equal(typeof x.ex.gray,'boolean');assert.equal(typeof x.ex.prism,'boolean');
    assert.ok(x.text.length>=1);
    for(const k of keys)assert.ok(pool.some(st=>k in st.rule),'rule key '+k+' comes from a stop rule')}
  assert.ok(seen[2]>seen[3]&&seen[3]>seen[4]&&seen[4]>0,JSON.stringify(seen))});
test('surprise: unmarked wall and prisms appear at their chances',()=>{let g=0,p=0;for(let s=0;s<1200;s++){const x=S.surprise(rng(s));if(x.ex.gray)g++;if(x.ex.prism)p++}
  assert.ok(Math.abs(g/1200-1/3)<.05,'gray '+g);assert.ok(Math.abs(p/1200-1/4)<.05,'prism '+p)});
test('record: first game is silent, later games beat records',()=>{const st=S.fresh();
  assert.deepEqual(S.record(st,{score:10,margin:5,big:4,broke:2,won:true,rivals:['tamsin']}),[]);
  assert.deepEqual(st.rec.riv,{tamsin:[1,0]});assert.equal(st.rec.clean,2);
  assert.deepEqual(S.record(st,{score:20,margin:9,big:8,broke:1,won:true,rivals:['tamsin','garnet']}),['best','margin','big','clean']);
  assert.deepEqual(S.record(st,{score:5,margin:-2,big:1,broke:0,won:false,rivals:['tamsin']}),[]);
  assert.deepEqual(st.rec,{best:20,margin:9,big:8,clean:1,riv:{tamsin:[2,1],garnet:[1,0]}})});
test('every stop rule is a plain object, the same for all seats and levels',()=>{for(let i=0;i<nStops;i++){const st=DATA.stops[i];
  const seen=['easy','medium','hard'].map(l=>S.setup(i,l,null).rule);
  if(!st.rule){for(const r of seen)assert.equal(r,null);continue}
  for(const r of seen){assert.equal(Object.getPrototypeOf(r),Object.prototype,'stop '+i);assert.deepEqual(r,st.rule)}}});
