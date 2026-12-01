// ---------- The Journey: 8 regions x 14 stages, one mechanic at a time. Pure and DOM-free (Node tests load it too). ----------
// A stage is ONE row in J_ROWS: 'goal|ai|twists'. goal: win, score:N, margin:N, by:R (win before round R), tiles:N, goods:N, coins:N,
// djinns:N, kind:K:N (own N tiles of kind K). ai: rival strength 1-10. twists (comma list): gift:N (you +N coins), purse:N (rivals +N),
// rgoods:N (lead rival starts with N goods), rdj:K (lead rival starts with djinn K), short:N (everyone N fewer camels), scarce:N (N goods
// cards leave the market), limit:R (the game stops after round R), cut:N (you start with N fewer coins), np:N (seats), dbl:K (tiles of kind K count double for the goal).
// Add a stage = add a row. Add a region = add a J_REGIONS entry and its 14 rows.
const J_FEAT=[ // feature, first stage it is used, what the coach says when it appears
 ['walk',1,'Walk a tribe across the tiles and claim the land you empty.'],
 ['players',2,'The Players list shows every score.'],
 ['tribe',3,'The last tribe you pick up now does its job: take coins, keep it, or knock someone out.'],
 ['tile',5,'The tile you stop on now works for you: palms, palaces, goods.'],
 ['bid',7,'Bid for turn order: a spot higher up costs coins but moves first.'],
 ['sell',9,'Sell goods for coins at the end of your turn.'],
 ['djinns',11,'Djinns: buy one on a Shrine tile and use its power.'],
 ['p3',15,'A third rival joins the table.'],
 ['crafters',29,'Crafters: a new purple tribe and Workshop tiles that make items.'],
 ['cutpurses',43,'Cutpurses: steal from the rich.'],
 ['cities',57,'Wonder Cities: Lakes double nearby palms, Cities score together.'],
 ['promos',71,'Rare djinns join the deck.'],
 ['p4',85,'Four at the table.'],
 ['p5',99,'Five at the table: the whole sultanate.']];
const J_REGIONS=[ // id, name, palette [bg, ink, accent], background picture, rivals, players, expansions
 {id:'dunes',n:'The Outer Dunes',pal:['#f4d9a6','#4a2a10','#d9822b'],bg:'table-default.webp',riv:['Farid','Layla','Yusra'],np:2,ex:{}},
 {id:'salt',n:'The Salt Flats',pal:['#e9eef0','#22343c','#3a8fb7'],bg:'table-court.webp',riv:['Tahir','Sabah','Nimr'],np:3,ex:{}},
 {id:'copper',n:'The Copper Canyons',pal:['#f0c7a2','#4a1e0e','#b4532a'],bg:'back-copper.webp',riv:['Kamil','Qays','Tahir'],np:2,ex:{artisans:true}},
 {id:'night',n:'The Night Bazaar',pal:['#2b2a4a','#f1e6c8','#e0b04a'],bg:'table-night.webp',riv:['Nimr','Sabah','Qays'],np:2,ex:{artisans:true,thieves:true}},
 {id:'lakes',n:'The Lake Cities',pal:['#d8efe8','#14403a','#2c9c86'],bg:'table-palace.webp',riv:['Marwan','Layla','Kamil'],np:2,ex:{artisans:true,thieves:true,sultan:true}},
 {id:'lamp',n:'The Valley of Lamps',pal:['#efe1f5','#3a1a4a','#8d4bb5'],bg:'back-lamp.webp',riv:['Zubaida','Marwan','Nimr'],np:2,ex:{artisans:true,thieves:true,sultan:true,promos:true}},
 {id:'mirage',n:'The Mirage Plains',pal:['#fbe9d0','#5a3410','#e2a03f'],bg:'table-workshop.webp',riv:['Qays','Kamil','Zubaida'],np:3,ex:{artisans:true,thieves:true,sultan:true,promos:true}},
 {id:'throne',n:'The Empty Throne',pal:['#f3e7c4','#3b2608','#c9a227'],bg:'story-map.webp',riv:['Qadira','Marwan','Zubaida','Nimr'],np:3,ex:{artisans:true,thieves:true,sultan:true,promos:true}}];
const J_ROWS=[
 // 1 The Outer Dunes: the base game, one piece at a time (2 players)
 'win|1|gift:80','win|1|gift:60','win|1|gift:60','tiles:3|1|gift:60','win|1|gift:60','score:120|2|gift:20','win|2|gift:20','coins:25|2|gift:15',
 'win|2|gift:15','goods:8|2|gift:10','win|2|gift:15','margin:5|3|gift:5','by:12|3','win|4|rgoods:2,purse:5',
 // 2 The Salt Flats: three at the table
 'win|2|np:3,gift:20','win|2|np:3,gift:10','tiles:6|2|np:3,gift:10','win|2|np:3','score:130|3|np:3','coins:25|3|np:3','win|3|np:3,scarce:3',
 'kind:oasis:2|3|np:3,dbl:oasis','win|4|np:3','margin:5|4|np:3','goods:10|4|np:3','win|4|np:3,purse:10','by:13|4|np:3','win|5|np:3,rgoods:2,purse:10',
 // 3 The Copper Canyons: Crafters
 'win|3|gift:20','win|4|gift:10','score:150|4','win|4|scarce:3','tiles:7|5','coins:25|5','win|5|purse:10','goods:15|5',
 'margin:10|5','win|6|short:2','by:11|6','win|6|purse:15','score:170|6','win|6|rgoods:2,purse:10',
 // 4 The Night Bazaar: Cutpurses
 'win|3|gift:20','win|4|gift:10','tiles:7|4','win|5','coins:25|5','score:150|5','win|5|scarce:4','margin:10|6',
 'goods:12|6','win|6|purse:15','by:11|6','win|6|cut:10','win|6|np:3','win|7|np:3,rdj:hikma',
 // 5 The Lake Cities: Wonder Cities
 'win|4|gift:20','win|5|gift:10','tiles:7|5','win|5','score:170|6','tiles:8|6','win|5|purse:10','margin:10|6',
 'coins:25|6','win|7|short:2','goods:12|7','win|7|limit:10','by:12|7','win|7|rgoods:2,purse:10',
 // 6 The Valley of Lamps: rare djinns
 'win|4|gift:20','djinns:1|4|gift:10','win|5','score:170|6','win|6|purse:10','djinns:2|6','margin:10|6','win|6|scarce:4',
 'tiles:8|6','win|6|cut:10','coins:25|6','win|7|limit:11','by:13|7','win|7|rdj:hikma,purse:15',
 // 7 The Mirage Plains: four at the table
 'win|3|np:4,gift:20','win|4|np:4,gift:10','tiles:6|4|np:4','win|4|np:4','score:130|5|np:4','win|5|np:4,purse:10','coins:25|5|np:4','margin:5|5|np:4',
 'win|5|np:4,scarce:4','goods:10|6|np:4,gift:10','win|6|np:4,short:1','djinns:1|6|np:4,gift:10','by:13|6|np:4','win|6|np:4,rgoods:2,purse:10',
 // 8 The Empty Throne: five at the table, everything
 'win|4|np:5,gift:20','win|5|np:5,gift:20','tiles:5|5|np:5,gift:15','win|5|np:5,gift:15','score:120|6|np:5,gift:10','win|6|np:5,gift:10','coins:25|6|np:5,gift:15','margin:5|6|np:5,gift:15',
 'win|6|np:5,scarce:4,gift:15','tiles:5|7|np:5,gift:20','win|7|np:5,gift:5','djinns:1|7|np:5,gift:15','by:13|7|np:5,gift:15','win|9|np:5,rdj:hikma,purse:20,rgoods:2']
const J_PER=14;
// rival strength 1-10 as engine AI levels (j10 = the existing 'hard', j5 is close to 'normal')
const J_LVL={};for(let n=1;n<=10;n++){const f=(n-1)/9;const L={noise:+(3.2*Math.pow(1-f,1.4)).toFixed(2),depth:Math.round(8000+52000*f),bid:+(.08+.27*f).toFixed(2),ease:n<=3?5:n<=6?4:0};
  if(n<=7){L.loose=+(1.1-.15*n).toFixed(2);L.pool=+(1-.06*n).toFixed(2);L.chase=6;L.tight=.45}if(n===10)Object.assign(L,{noise:0,depth:60000,bid:.35,ease:0});J_LVL['j'+n]=L}
function jInstallLevels(LV){for(const k in J_LVL)LV[k]=J_LVL[k]}
function jParseTw(s){const o={};if(!s)return o;for(const x of s.split(',')){const [k,...v]=x.split(':');o[k]=v.length===1&&/^\d+$/.test(v[0])?+v[0]:v.join(':')}return o}
function jParseGoal(s){const [t,a,b]=s.split(':');if(t==='kind')return {t,k:a,v:+b};if(t==='np')return {t:'win'};return {t,v:a==null?0:+a}}
const J_STAGES=J_ROWS.map((row,i)=>{const [g,ai,tw]=row.split('|');const r=Math.floor(i/J_PER),reg=J_REGIONS[r],t=jParseTw(tw),goal=jParseGoal(g);
  const np=t.np||reg.np;return {id:i+1,n:i%J_PER+1,region:r,boss:i%J_PER===J_PER-1,goal,ai:+ai,tw:t,np,ex:Object.assign({},reg.ex),
    m2:goal.t==='margin'?goal.v+10:10,m3:goal.t==='margin'?goal.v+25:25}});
function jFeatures(id){return J_FEAT.filter(f=>f[1]<=id).map(f=>f[0])}
function jNewFeature(id){const f=J_FEAT.find(f=>f[1]===id);return f?{k:f[0],t:f[2]}:null}
function jUnlockAt(k){const f=J_FEAT.find(f=>f[0]===k);return f?f[1]:0}
const J_KIND={oasis:'Oasis',lake:'Lake',city:'City',village:'Hamlet',sacred:'Shrine'};
function jGoalText(st){const g=st.goal;const base={win:'Win the game.',score:`Win with ${g.v}+ points.`,margin:`Win by ${g.v}+ points.`,by:`Win before round ${g.v}.`,
  tiles:`Win owning ${g.v}+ tiles.`,goods:`Win with ${g.v}+ goods points.`,coins:`Win with ${g.v}+ coins left.`,djinns:`Win with ${g.v}+ djinn${g.v>1?'s':''}.`,kind:`Win owning ${g.v}+ ${J_KIND[g.k]||g.k} tile${g.v>1?'s':''}.`}[g.t];
  return base}
function jTwistText(st){const t=st.tw,o=[];if(t.gift)o.push(`You start with ${t.gift} extra coins.`);if(t.cut)o.push(`You start ${t.cut} coins short.`);if(t.purse)o.push(`Rivals start with ${t.purse} extra coins.`);
  if(t.rgoods)o.push(`${jRival(st,0)} starts with ${t.rgoods} goods.`);if(t.rdj)o.push(`${jRival(st,0)} starts with a djinn.`);if(t.short)o.push(`Everyone has ${t.short} fewer camels: a short game.`);
  if(t.scarce)o.push(`Goods are scarce: ${t.scarce} leave the market.`);if(t.limit)o.push(`The game stops after round ${t.limit}.`);if(t.dbl)o.push(`${J_KIND[t.dbl]||t.dbl} tiles count double for the goal.`);return o}
function jRival(st,k){const r=J_REGIONS[st.region].riv;return r[k%r.length]}
// ---------- setup and goals over the engine (E = {newGame, setSeed, G, finish, scoreOf, owner, refillMarket}) ----------
function jSetup(E,st,o){o=o||{};const np=st.np,seats=['ai'];for(let i=1;i<np;i++)seats.push('ai');if(o.human)seats[0]='human';
  const lv=seats.map((x,i)=>i===0?(o.plv||'normal'):'j'+Math.max(1,Math.min(10,st.ai-(i>1?(np>=4?2:1):0))));
  const names=['You'];for(let i=1;i<np;i++)names.push(jRival(st,i-1));
  if(o.seed!=null)E.setSeed(o.seed);E.newGame({np,seats,lv,names,ex:Object.assign({artisans:false,sultan:false,thieves:false,promos:false},st.ex),mode:'x'});
  const G=E.G,t=st.tw,me=G.pl[0],boss=G.pl[1];G.jst=st.id;
  if(t.gift)me.coins+=t.gift;if(t.cut)me.coins=Math.max(0,me.coins-t.cut);if(t.purse)for(const p of G.pl.slice(1))p.coins+=t.purse;
  if(t.rgoods){for(let k=0;k<t.rgoods&&G.rdeck.length;k++){const r=G.rdeck.shift();if(r==='fakir')boss.fk++;else boss.res.push(r)}E.refillMarket()}
  if(t.rdj){let i=G.djDeck.indexOf(t.rdj);if(i>=0){G.djDeck.splice(i,1);boss.dj.push(t.rdj)}}
  if(t.short)for(const p of G.pl)p.camels=Math.max(4,p.camels-t.short);
  if(t.scarce){for(let k=0;k<t.scarce&&G.market.length;k++)G.rdisc.push(G.market.pop())}
  jApplyPerks(G,o.perks||[]);return G}
function jApplyPerks(G,ids){const me=G.pl[0];for(const id of ids){const pk=J_PERKS.find(p=>p.id===id);if(!pk)continue;const e=pk.e;
  if(e.coins)me.coins+=e.coins;if(e.camel)me.camels+=e.camel;if(e.rival)for(const p of G.pl.slice(1))p.coins=Math.max(0,p.coins-e.rival);
  if(e.goods)for(let k=0;k<e.goods&&G.rdeck.length;k++){const r=G.rdeck.shift();if(r==='fakir')me.fk++;else me.res.push(r)}
  if(e.fakir)for(let k=0;k<e.fakir;k++){const i=G.rdeck.indexOf('fakir');if(i<0)break;G.rdeck.splice(i,1);me.fk++}
  for(const [key,col] of [['vz','vizier'],['el','elder']])if(e[key])for(let k=0;k<e[key];k++){const i=G.bag.indexOf(col);if(i<0)break;G.bag.splice(i,1);me[key]++}}}
// call after every move: enforces the round limit; returns true when the game ended because of it
function jTick(E,st){const G=E.G;if(st.tw.limit&&!G.over&&G.phase==='bid'&&G.round>st.tw.limit){E.finish();return true}return false}
function jMetrics(E,st){const G=E.G,p=G.pl[0],s=E.scoreOf(p);const best=Math.max(...G.pl.slice(1).map(q=>E.scoreOf(q).total));const mine=G.board.filter(t=>E.owner(t)===0);
  const dbl=st.tw.dbl?mine.filter(t=>t.k===st.tw.dbl).length:0;
  return {won:!!G.over&&G.over.win.length===1&&G.over.win[0]===0,score:s.total,margin:s.total-best,coins:p.coins,goods:s.goods,tiles:mine.length,djinns:p.dj.length,round:G.round,
    kind:k=>mine.filter(t=>t.k===k).length*(st.tw.dbl===k?2:1),dbl}}
function jGoalMet(st,m){if(!m.won)return false;const g=st.goal;switch(g.t){case 'win':return true;case 'score':return m.score>=g.v;case 'margin':return m.margin>=g.v;case 'by':return m.round<g.v;
  case 'tiles':return m.tiles+m.dbl>=g.v;case 'goods':return m.goods>=g.v;case 'coins':return m.coins>=g.v;case 'djinns':return m.djinns>=g.v;case 'kind':return m.kind(g.k)>=g.v}return false}
function jStars(st,m){if(!jGoalMet(st,m))return 0;return m.margin>=st.m3?3:m.margin>=st.m2?2:1}
// difficulty used by the tests and the map: rival strength plus what the twists add (the goal itself is checked by simulation)
function jDifficulty(st){const t=st.tw;return st.ai*10+(st.np-2)*6+(t.purse||0)/3+(t.rgoods||0)*2+(t.rdj?6:0)+(t.cut||0)/3-(t.gift||0)/3+(st.boss?4:0)}
// ---------- economy: coins, stars, perks, chests, skins, trophies ----------
const J_TIER_COST=[0,40,90,160,260,400];
const J_PERKS=[ // id, name, tier, effect
 ['purse1','Small Purse',1,{coins:5}],['camel1','Spare Camel',1,{camel:1}],['pack1','Trade Pack',1,{goods:1}],['hint1','Lamp of Hints',1,{hint:3}],['bribe1','Small Bribe',1,{rival:4}],
 ['purse2','Fat Purse',2,{coins:10}],['pack2','Caravan Pack',2,{goods:2}],['mystic1','Mystic Charm',2,{fakir:1}],['sage1','Sage Friend',2,{el:1}],['hint2','Bright Lamp',2,{hint:6}],['bribe2','Bribe',2,{rival:8}],
 ['purse3','Merchant Chest',3,{coins:15}],['court1','Court Friend',3,{vz:1}],['camel2','Two Spare Camels',3,{camel:2}],['pack3','Silk Road Pack',3,{goods:3}],['satchel','Wide Satchel',3,{coins:8,goods:1}],['bribe3','Heavy Bribe',3,{rival:12}],
 ['purse4','Sultan Purse',4,{coins:20}],['sage2','Two Sages',4,{el:2}],['mystic2','Mystic Circle',4,{fakir:2}],['hint3','Lamp of Ages',4,{hint:12}],['court2','Two Court Friends',4,{vz:2}],
 ['purse5','Treasury Key',5,{coins:30}],['pack4','Bazaar Pact',5,{goods:4,coins:5}],['bribe4','Rival Debts',5,{rival:20}],['crown','Desert Crown',5,{coins:10,vz:1,el:1}]].map(([id,n,tier,e])=>({id,n,tier,e,cost:J_TIER_COST[tier]}));
function jPerkText(pk){const e=pk.e,o=[];if(e.coins)o.push(`+${e.coins} starting coins`);if(e.camel)o.push(`+${e.camel} camel${e.camel>1?'s':''}`);if(e.goods)o.push(`start with ${e.goods} goods`);
  if(e.fakir)o.push(`start with ${e.fakir} Mystic${e.fakir>1?'s':''}`);if(e.el)o.push(`start with ${e.el} Sage${e.el>1?'s':''}`);if(e.vz)o.push(`start with ${e.vz} Advisor${e.vz>1?'s':''}`);
  if(e.rival)o.push(`rivals start ${e.rival} coins poorer`);if(e.hint)o.push(`${e.hint} hints per stage`);return o.join(', ')}
const J_SKINS=[['sand','Sand (default)'],['dunes','Dune Gold'],['salt','Salt White'],['copper','Copper'],['night','Midnight'],['lakes','Lake Jade'],['lamp','Lamp Violet'],['mirage','Mirage Amber'],['throne','Royal Gold']];
function jNewSave(){return {v:1,stars:{},coins:0,owned:[],equip:[],chests:[],skin:'sand',plays:0,wins:0}}
function jLoad(store){try{const s=JSON.parse(store.getItem('soq_journey1'));if(s&&s.v===1)return Object.assign(jNewSave(),s)}catch(e){}return jNewSave()}
function jSave(store,s){try{store.setItem('soq_journey1',JSON.stringify(s));return true}catch(e){return false}}
function jTotalStars(s){return Object.values(s.stars).reduce((a,b)=>a+b,0)}
function jUnlocked(s,id){return id===1||(s.stars[id-1]||0)>0}
function jRegionDone(s,r){return (s.stars[(r+1)*J_PER]||0)>0}
function jSlots(s){let n=1;for(let r=0;r<J_REGIONS.length;r+=2)if(jRegionDone(s,r))n++;return Math.min(5,n)}
function jReward(st,prev,stars){const base=10+5*st.region+(st.boss?20:0);if(!stars)return 2;const fresh=Math.max(0,stars-prev);return Math.round((prev?base*.4:base)+fresh*(8+2*st.region))}
// record a finished attempt; returns what was earned (coins, chest, new feature) so the UI can show it
function jRecord(s,st,stars){const prev=s.stars[st.id]||0;const coins=jReward(st,prev,stars);s.coins+=coins;s.plays++;if(stars)s.wins++;if(stars>prev)s.stars[st.id]=stars;
  let chest=null;if(stars&&st.boss&&!s.chests.includes(st.region)){s.chests.push(st.region);const c=60+40*st.region;s.coins+=c;chest={coins:c,skin:J_SKINS[st.region+1]}}
  return {coins,chest,stars,prev}}
function jBuy(s,id){const pk=J_PERKS.find(p=>p.id===id);if(!pk||s.owned.includes(id)||s.coins<pk.cost||!jTierOpen(s,pk.tier))return false;s.coins-=pk.cost;s.owned.push(id);return true}
function jTierOpen(s,tier){return tier<=1+s.chests.length}
function jEquip(s,id){if(!s.owned.includes(id))return false;const i=s.equip.indexOf(id);if(i>=0){s.equip.splice(i,1);return true}if(s.equip.length>=jSlots(s))return false;s.equip.push(id);return true}
function jHints(s){return 3+s.equip.reduce((a,id)=>{const pk=J_PERKS.find(p=>p.id===id);return a+(pk&&pk.e.hint||0)},0)}
function jTrophies(s){const t=[];J_REGIONS.forEach((r,i)=>{if(jRegionDone(s,i))t.push(`Conqueror of ${r.n}`)});const st=jTotalStars(s);for(const n of [25,100,200,300])if(st>=n)t.push(`${n} stars`);
  if(s.owned.length>=J_PERKS.length)t.push('Every perk owned');if(J_STAGES.every(x=>(s.stars[x.id]||0)===3))t.push('Perfect journey');return t}
if(typeof module!=='undefined')module.exports={J_FEAT,J_REGIONS,J_ROWS,J_STAGES,J_PER,J_LVL,J_PERKS,J_SKINS,jInstallLevels,jFeatures,jNewFeature,jUnlockAt,jGoalText,jTwistText,jSetup,jApplyPerks,jTick,jMetrics,jGoalMet,jStars,jDifficulty,
  jNewSave,jLoad,jSave,jTotalStars,jUnlocked,jRegionDone,jSlots,jReward,jRecord,jBuy,jTierOpen,jEquip,jHints,jTrophies,jPerkText,jRival};
