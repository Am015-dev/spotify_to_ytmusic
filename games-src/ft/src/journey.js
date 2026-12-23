// ---------- The Journey: 8 places x 14 stages. 24 of them are the stops of the story, the other 88 are free extra games at the same place. Pure and DOM-free (Node tests load it too). ----------
// A stage is ONE row in J_ROWS: 'goal|twists'. goal: win, score:N, margin:N, by:R (win before round R), tiles:N, goods:N, coins:N, djinns:N, kind:K:N (own N tiles of kind K).
// Twists hold for EVERYBODY at the table, nobody starts ahead: coins:N (more or fewer), goods:N, fk:N Mystics, el:N Sages, vz:N Advisors, dj:N djinns, short:N fewer camels, scarce:N goods leave the market,
// limit:R (stops after round R), palms:1 / pals:1 (a palm on every Oasis / a palace on every Hamlet), toll:X (every bid costs X times as much), dbl:K (tiles of kind K count double for the goal).
// favour:TRIBE = the taste of the first rival. riv:A+B = who sits there, np:N = seats when riv is not given. How well the rivals play: J_SKILL, measured by journey-sim.js.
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
 // 1 The Outer Dunes
 'win|short:5,riv:Farid','win|goods:2','win|palms:1','tiles:3|','win|short:3','win|coins:20,riv:Layla','win|fk:2','coins:25|','win|coins:20','goods:8|','win|pals:1','margin:5|','by:12|','tiles:5|palms:1,riv:Farid',
 // 2 The Salt Flats
 'win|riv:Tahir+Sabah','win|np:3,toll:2','tiles:6|np:3','win|np:3,el:1','score:130|np:3','goods:8|goods:3,riv:Sabah','win|np:3,scarce:3','kind:oasis:2|np:3,dbl:oasis','win|np:3,limit:8','margin:5|np:3','goods:10|np:3','win|np:3,coins:10','by:13|np:3','win|toll:2,favour:merchant,riv:Yusra',
 // 3 The Copper Canyons
 'win|riv:Tahir','win|toll:0','score:150|','win|scarce:3','tiles:7|','win|short:2,riv:Qays+Kamil','win|coins:10','goods:15|','margin:10|','win|short:2','by:11|','win|coins:10','score:170|','win|limit:6,riv:Tahir',
 // 4 The Night Bazaar
 'win|riv:Sabah','win|vz:1','tiles:7|','win|dj:1','coins:25|','win|fk:2,riv:Sabah+Tahir','win|scarce:4','margin:10|','goods:12|','win|coins:10','by:11|','win|coins:-10','win|np:3,coins:-20','win|coins:-20,favour:assassin,riv:Nimr',
 // 5 The Lake Cities
 'win|riv:Layla','win|goods:2','tiles:7|','win|palms:1','score:170|','tiles:7|riv:Layla','win|coins:10','margin:10|','coins:25|','win|short:2','goods:12|','win|limit:10','by:12|','win|pals:1,riv:Qays+Kamil',
 // 6 The Valley of Lamps
 'win|dj:1,riv:Zubaida','djinns:1|','win|short:3','score:170|','win|coins:10','djinns:1|el:2,riv:Nimr','margin:10|','win|scarce:4','tiles:8|','win|coins:-10','coins:25|','win|limit:11','by:13|','win|el:2,favour:elder,riv:Zubaida',
 // 7 The Mirage Plains
 'win|short:1,riv:Farid+Layla+Tahir','win|np:4,fk:2','tiles:6|np:4','win|np:4,coins:20','score:130|np:4','win|toll:0,riv:Sabah+Yusra+Nimr','coins:25|np:4','margin:5|np:4','win|np:4,scarce:4','win|np:4,goods:2','win|np:4,short:1','djinns:1|np:4','by:13|np:4','win|vz:2,riv:Marwan',
 // 8 The Empty Throne
 'win|short:2,riv:Marwan+Sabah+Layla+Tahir','win|np:5,pals:1','tiles:5|np:5','win|np:5,toll:2','score:120|np:5','win|coins:20,riv:Qadira+Marwan','coins:20|np:5','margin:5|np:5','win|np:5,scarce:4','tiles:5|np:5','win|np:5,el:1','win|np:5,el:1','by:14|np:5','win|vz:1,favour:vizier,riv:Qadira']
const J_PER=14,J_STOP_IDS=[1,6,14,15,20,28,29,34,42,43,48,56,57,62,70,71,76,84,85,90,98,99,104,112];
const J_SKILL=[[24,41,56],[26,34,61],[27,36,51],[24,42,57],[18,46,64],[26,43,58],[34,60,66],[27,40,65],[29,47,64],[0,0,26],[29,38,62],[40,47,53],[28,34,40],[17,43,49],[14,31,41],[18,36,46],[0,26,33],[13,30,41],[27,35,43],[27,47,55],[21,33,45],[14,23,42],[16,23,39],[14,30,44],[0,0,0],[22,31,39],[20,35,49],[31,43,59],[37,47,59],[34,45,54],[38,47,55],[38,52,64],[35,52,65],[29,37,50],[37,51,63],[0,0,30],[28,35,43],[37,51,64],[34,47,65],[40,51,61],[32,39,64],[31,49,58],[44,55,70],[41,53,68],[37,50,62],[32,62,69],[42,49,55],[26,40,54],[46,58,69],[46,51,57],[0,0,45],[44,61,69],[34,61,73],[48,56,68],[24,41,53],[45,55,70],[42,57,66],[47,54,62],[50,63,72],[44,53,63],[47,54,67],[45,62,67],[49,59,66],[45,62,71],[48,55,66],[52,60,71],[0,0,40],[46,54,61],[41,50,59],[35,46,58],[46,55,69],[35,44,56],[51,61,73],[58,66,72],[59,69,80],[48,57,67],[52,66,81],[52,63,100],[46,56,69],[58,66,74],[55,64,73],[50,57,71],[50,62,76],[50,68,77],[24,36,49],[30,43,51],[12,38,48],[33,39,52],[29,33,37],[30,36,48],[33,43,55],[28,37,46],[30,35,40],[30,35,40],[33,42,63],[16,23,39],[32,41,51],[51,64,85],[15,32,45],[25,31,36],[15,20,27],[29,35,42],[17,23,49],[43,53,68],[20,32,55],[10,32,50],[22,41,49],[20,36,52],[34,49,68],[31,40,57],[37,46,58],[56,70,100]]; // [easy, medium, hard] for each stage, written by journey-sim.js tune
// rival strength 1-10 as engine AI levels (j10 = the existing 'hard', j5 is close to 'normal')
const J_LVL={};for(let n=1;n<=10;n++){const f=(n-1)/9;const L={noise:+(3.2*Math.pow(1-f,1.4)).toFixed(2),depth:Math.round(8000+52000*f),bid:+(.08+.27*f).toFixed(2),ease:n<=3?5:n<=6?4:0};
  if(n<=7){L.loose=+(1.1-.15*n).toFixed(2);L.pool=+(1-.06*n).toFixed(2);L.chase=6;L.tight=.45}if(n===10)Object.assign(L,{noise:0,depth:60000,bid:.35,ease:0});J_LVL['j'+n]=L}
// the journey's own scale: s0 hardly plans at all, s100 = 'hard'. No rubber band: a rival never eases off
for(let n=0;n<=100;n++){const f=n/100;J_LVL['s'+n]=n===100?{noise:0,depth:60000,bid:.35,ease:0}:{noise:+(5*Math.pow(1-f,1.5)).toFixed(2),depth:Math.round(6000+54000*f),bid:+(.05+.3*f).toFixed(3),ease:0,loose:+Math.pow(1-f,1.3).toFixed(2),pool:+(1-.8*f).toFixed(2)}}
function jInstallLevels(LV){for(const k in J_LVL)LV[k]=J_LVL[k]}
const J_LEVELS=['easy','medium','hard'];
function jSkill(st,level,easy){const r=J_SKILL[st.id-1];return easy?Math.max(0,r[0]-20):r[Math.max(0,J_LEVELS.indexOf(level||'medium'))]}
function jParseTw(s){const o={};if(!s)return o;for(const x of s.split(',')){const [k,...v]=x.split(':');o[k]=v.length===1&&/^-?\d+$/.test(v[0])?+v[0]:v.join(':')}return o}
function jParseGoal(s){const [t,a,b]=s.split(':');if(t==='kind')return {t,k:a,v:+b};return {t,v:a==null?0:+a}}
const J_STAGES=J_ROWS.map((row,i)=>{const [g,tw]=row.split('|');const r=Math.floor(i/J_PER),reg=J_REGIONS[r],t=jParseTw(tw),goal=jParseGoal(g),k=i%3,riv=t.riv?t.riv.split('+'):reg.riv.slice(k).concat(reg.riv.slice(0,k));   // the free games change the rivals round
  const np=t.riv?riv.length+1:t.np||reg.np;return {id:i+1,n:i%J_PER+1,region:r,boss:i%J_PER===J_PER-1,stop:J_STOP_IDS.indexOf(i+1),goal,tw:t,riv,np,ex:Object.assign({},reg.ex),
    m2:goal.t==='margin'?goal.v+10:10,m3:goal.t==='margin'?goal.v+25:25}});
// the stop at whose place a stage is played (every 14 stages hold three stops: 1, 6 and 14), and the free extra games there
function jStopOf(id){const n=(id-1)%J_PER+1;return Math.floor((id-1)/J_PER)*3+(n<6?0:n<10?1:2)}
function jExtras(i){return J_STAGES.filter(s=>s.stop<0&&jStopOf(s.id)===i).map(s=>s.id)}
const J_KIND={oasis:'Oasis',lake:'Lake',city:'City',village:'Hamlet',sacred:'Shrine'};
function jGoalText(st){const g=st.goal;const base={win:'Win the game.',score:`Win with ${g.v} points or more.`,margin:`Win by ${g.v} points or more.`,by:`Win before round ${g.v}.`,
  tiles:`Win and own ${g.v} tiles or more.`,goods:`Win with goods worth ${g.v} points or more.`,coins:`Win with ${g.v} coins or more left.`,djinns:`Win with ${g.v>1?g.v+' djinns or more':'a djinn of your own'}.`,kind:`Win with your ${J_KIND[g.k]||g.k} tiles counting ${g.v} or more.`}[g.t];
  return base}
const J_TASTE={merchant:'Traders',assassin:'Shadows',elder:'Sages',vizier:'Advisors',builder:'Masons'},J_NUM=['no','one','two','three','four','five','six'];
function jTwistText(st){const t=st.tw,o=[],n=(k,a,b)=>{if(t[k])o.push(`Everybody starts with ${t[k]===1?a:J_NUM[t[k]]+' '+b}.`)};
  if(t.coins)o.push(t.coins>0?`Everybody starts with ${t.coins} extra coins.`:`Everybody starts with ${-t.coins} coins fewer.`);n('goods','a goods card','goods cards');n('fk','a Mystic','Mystics');n('el','a Sage','Sages');n('vz','an Advisor','Advisors');n('dj','a djinn','djinns');
  if(t.short)o.push(`${t.short===1?'One camel':J_NUM[t.short][0].toUpperCase()+J_NUM[t.short].slice(1)+' camels'} fewer for everybody.`);if(t.palms)o.push('Every Oasis has a palm already.');if(t.pals)o.push('Every Hamlet has a palace already.');
  if(t.toll===0)o.push('Every place in the bidding is free, and the last to bid goes first.');if(t.toll>1)o.push('Every place in the bidding costs double.');
  if(t.scarce)o.push(`${t.scarce} goods leave the market at the start.`);if(t.limit)o.push(`The game stops after round ${t.limit}.`);if(t.dbl)o.push(`${J_KIND[t.dbl]||t.dbl} tiles count double for the goal.`);
  if(t.favour)o.push(`${jRival(st,0)} likes ${J_TASTE[t.favour]} best.`);return o}
// the goal on the bar of the table, where a phone has room for about 18 letters
function jGoalShort(st){const g=st.goal;return {win:'Win the game',score:`Win with ${g.v}+`,margin:`Win by ${g.v}+`,by:`Before round ${g.v}`,tiles:`Win, ${g.v}+ tiles`,goods:`Win, goods ${g.v}+`,coins:`Win, ${g.v}+ coins`,djinns:`Win, ${g.v}+ djinn${g.v>1?'s':''}`,kind:`Win, ${J_KIND[g.k]||g.k} ${g.v}+`}[g.t]}
function jRival(st,k){return st.riv[k%st.riv.length]}
// ---------- setup and goals over the engine (E = {newGame, setSeed, G, finish, scoreOf, owner, refillMarket}) ----------
function jSetup(E,st,o){o=o||{};const np=st.np,seats=['ai'];for(let i=1;i<np;i++)seats.push('ai');if(o.human)seats[0]='human';
  const sk='s'+(o.skill!=null?o.skill:jSkill(st,o.level,o.easy)),lv=seats.map((x,i)=>i===0?(o.plv||'normal'):sk);
  const names=['You'];for(let i=1;i<np;i++)names.push(jRival(st,i-1));
  if(o.seed!=null)E.setSeed(o.seed);E.newGame({np,seats,lv,names,ex:Object.assign({artisans:false,sultan:false,thieves:false,promos:false},st.ex),mode:'x'});
  const G=E.G,t=st.tw;G.jst=st.id;
  for(const p of G.pl){if(t.coins)p.coins=Math.max(0,p.coins+t.coins);if(t.goods)jGoods(G,p,t.goods);if(t.short)p.camels=Math.max(4,p.camels-t.short);
    if(t.fk)jMystics(G,p,t.fk);if(t.el)jPeople(G,p,'el',t.el);if(t.vz)jPeople(G,p,'vz',t.vz);for(let k=0;k<(t.dj||0)&&G.djDeck.length;k++)p.dj.push(G.djDeck.shift())}
  for(const x of G.board){if(t.palms&&x.k==='oasis'&&G.sup.palm){x.palm=1;G.sup.palm--}if(t.pals&&x.k==='village'&&G.sup.pal){x.pal=1;G.sup.pal--}}
  if(t.toll!=null)for(const x of G.track)x.cost*=t.toll;if(t.favour)G.boss={seat:1,favour:t.favour,w:2.5};
  if(t.scarce){for(let k=0;k<t.scarce&&G.market.length;k++)G.rdisc.push(G.market.pop())}
  jApplyPerks(G,o.perks||[]);return G}
function jGoods(G,p,n){for(let k=0;k<n&&G.rdeck.length;k++){const r=G.rdeck.shift();if(r==='fakir')p.fk++;else p.res.push(r)}}
function jMystics(G,p,n){for(let k=0;k<n;k++){const i=G.rdeck.indexOf('fakir');if(i<0)break;G.rdeck.splice(i,1);p.fk++}}
function jPeople(G,p,key,n){for(let k=0;k<n;k++){const i=G.bag.indexOf(key==='el'?'elder':'vizier');if(i<0)break;G.bag.splice(i,1);p[key]++}}
// what is in your bag is paid for: every rival gets its worth in coins, so nobody starts ahead
function jApplyPerks(G,ids){for(const id of ids){const pk=J_PERKS.find(p=>p.id===id);if(!pk)continue;const e=pk.e,me=G.pl[0];
  if(e.rival){for(const p of G.pl)p.coins=Math.max(0,p.coins-e.rival);continue}
  if(e.coins)me.coins+=e.coins;if(e.camel)me.camels+=e.camel;jGoods(G,me,e.goods||0);jMystics(G,me,e.fakir||0);jPeople(G,me,'vz',e.vz||0);jPeople(G,me,'el',e.el||0);for(const p of G.pl.slice(1))p.coins+=pk.w}}
// call after every move: enforces the round limit; returns true when the game ended because of it
function jTick(E,st){const G=E.G;if(st.tw.limit&&!G.over&&G.phase==='bid'&&G.round>st.tw.limit){E.finish();return true}return false}
function jMetrics(E,st){const G=E.G,p=G.pl[0],s=E.scoreOf(p);const best=Math.max(...G.pl.slice(1).map(q=>E.scoreOf(q).total));const mine=G.board.filter(t=>E.owner(t)===0);
  const dbl=st.tw.dbl?mine.filter(t=>t.k===st.tw.dbl).length:0;
  return {won:!!G.over&&G.over.win.length===1&&G.over.win[0]===0,score:s.total,margin:s.total-best,coins:p.coins,goods:s.goods,tiles:mine.length,djinns:p.dj.length,round:G.round,
    kind:k=>mine.filter(t=>t.k===k).length*(st.tw.dbl===k?2:1),dbl}}
function jGoalMet(st,m){if(!m.won)return false;const g=st.goal;switch(g.t){case 'win':return true;case 'score':return m.score>=g.v;case 'margin':return m.margin>=g.v;case 'by':return m.round<g.v;
  case 'tiles':return m.tiles+m.dbl>=g.v;case 'goods':return m.goods>=g.v;case 'coins':return m.coins>=g.v;case 'djinns':return m.djinns>=g.v;case 'kind':return m.kind(g.k)>=g.v}return false}
function jStars(st,m){if(!jGoalMet(st,m))return 0;return m.margin>=st.m3?3:m.margin>=st.m2?2:1}
// ---------- economy: coins, stars, perks, chests, skins, trophies ----------
const J_TIER_COST=[0,40,90,160,260,400],J_WORTH={goods:4,fakir:3,el:4,vz:4,camel:3}; // coins every rival gets for one of these in your bag
const J_PERKS=[ // id, name, tier, effect
 ['purse1','Small Purse',1,{coins:5}],['camel1','Spare Camel',1,{camel:1}],['pack1','Trade Pack',1,{goods:1}],['hint1','Lamp Oil',1,{coins:4}],['bribe1','Small Bribe',1,{rival:4}],
 ['purse2','Fat Purse',2,{coins:10}],['pack2','Caravan Pack',2,{goods:2}],['mystic1','Mystic Charm',2,{fakir:1}],['sage1','Sage Friend',2,{el:1}],['hint2','Bright Lamp',2,{coins:8}],['bribe2','Bribe',2,{rival:8}],
 ['purse3','Merchant Chest',3,{coins:15}],['court1','Court Friend',3,{vz:1}],['camel2','Two Spare Camels',3,{camel:2}],['pack3','Silk Road Pack',3,{goods:3}],['satchel','Wide Satchel',3,{coins:8,goods:1}],['bribe3','Heavy Bribe',3,{rival:12}],
 ['purse4','Sultan Purse',4,{coins:20}],['sage2','Two Sages',4,{el:2}],['mystic2','Mystic Circle',4,{fakir:2}],['hint3','Lamp of Ages',4,{coins:16}],['court2','Two Court Friends',4,{vz:2}],
 ['purse5','Treasury Key',5,{coins:30}],['pack4','Bazaar Pact',5,{goods:4,coins:5}],['bribe4','Rival Debts',5,{rival:20}],['crown','Desert Crown',5,{coins:10,vz:1,el:1}]].map(([id,n,tier,e])=>({id,n,tier,e,cost:J_TIER_COST[tier],w:(e.coins||0)+(e.goods||0)*J_WORTH.goods+(e.fakir||0)*J_WORTH.fakir+(e.el||0)*J_WORTH.el+(e.vz||0)*J_WORTH.vz+(e.camel||0)*J_WORTH.camel}));
function jPerkText(pk){const e=pk.e,o=[],n=(k,w)=>{if(e[k])o.push(e[k]===1?'1 '+w:e[k]+' '+w+(w==='goods'?'':'s'))};if(e.rival)return `Everybody starts ${e.rival} coins poorer.`;if(e.coins&&pk.w===e.coins)return `Everybody starts ${e.coins} coins richer.`;n('coins','coin');n('goods','goods card');n('fakir','Mystic');n('el','Sage');n('vz','Advisor');n('camel','camel');
  return `You start with ${o.join(', ')} more, every rival with ${pk.w} coins more.`}
const J_SKINS=[['sand','Sand (default)'],['dunes','Dune Gold'],['salt','Salt White'],['copper','Copper'],['night','Midnight'],['lakes','Lake Jade'],['lamp','Lamp Violet'],['mirage','Mirage Amber'],['throne','Royal Gold']];
function jNewSave(){return {v:1,stars:{},coins:0,owned:[],equip:[],chests:[],skin:'sand',plays:0,wins:0,level:'medium',passed:{},losses:{},lv:{},scenes:{}}}
function jLoad(store){try{const s=JSON.parse(store.getItem('soq_journey1'));if(s&&s.v===1)return Object.assign(jNewSave(),s)}catch(e){}return jNewSave()}
function jSave(store,s){try{store.setItem('soq_journey1',JSON.stringify(s));return true}catch(e){return false}}
function jTotalStars(s){return Object.values(s.stars).reduce((a,b)=>a+b,0)}
// a stop counts as done when it was won, passed after two losses, or lies behind something that was already won (saves from before the regrouping)
function jStopDone(s,i){const id=J_STOP_IDS[i];if((s.stars[id]||0)>0||s.passed&&s.passed[id])return true;return Object.keys(s.stars).some(k=>+k>id&&s.stars[k]>0)}
function jUnlocked(s,id){const i=J_STOP_IDS.indexOf(id);return i>=0?i===0||jStopDone(s,i-1):jStopDone(s,jStopOf(id))||(s.stars[id]||0)>0||(s.stars[id-1]||0)>0}
function jPass(s,id){s.passed[id]=true}
function jRegionDone(s,r){return (s.stars[(r+1)*J_PER]||0)>0}
function jSlots(s){let n=1;for(let r=0;r<J_REGIONS.length;r+=2)if(jRegionDone(s,r))n++;return Math.min(5,n)}
function jReward(st,prev,stars){const base=10+5*st.region+(st.boss?20:0);if(!stars)return 2;const fresh=Math.max(0,stars-prev);return Math.round((prev?base*.4:base)+fresh*(8+2*st.region))}
// record a finished attempt; returns what was earned (coins, chest, new feature) so the UI can show it
function jRecord(s,st,stars,level){const prev=s.stars[st.id]||0;const coins=jReward(st,prev,stars);s.coins+=coins;s.plays++;if(stars){s.wins++;s.losses[st.id]=0;delete s.passed[st.id];if(level&&J_LEVELS.indexOf(level)>J_LEVELS.indexOf(s.lv[st.id]))s.lv[st.id]=level}else s.losses[st.id]=(s.losses[st.id]||0)+1;if(stars>prev)s.stars[st.id]=stars;
  let chest=null;if(stars&&st.boss&&!s.chests.includes(st.region)){s.chests.push(st.region);const c=60+40*st.region;s.coins+=c;chest={coins:c,skin:J_SKINS[st.region+1]}}
  return {coins,chest,stars,prev}}
function jBuy(s,id){const pk=J_PERKS.find(p=>p.id===id);if(!pk||s.owned.includes(id)||s.coins<pk.cost||!jTierOpen(s,pk.tier))return false;s.coins-=pk.cost;s.owned.push(id);return true}
function jTierOpen(s,tier){return tier<=1+s.chests.length}
function jEquip(s,id){if(!s.owned.includes(id))return false;const i=s.equip.indexOf(id);if(i>=0){s.equip.splice(i,1);return true}if(s.equip.length>=jSlots(s))return false;s.equip.push(id);return true}
function jTrophies(s){const t=[];J_REGIONS.forEach((r,i)=>{if(jRegionDone(s,i))t.push(`Conqueror of ${r.n}`)});const st=jTotalStars(s);for(const n of [25,100,200,300])if(st>=n)t.push(`${n} stars`);
  if(s.owned.length>=J_PERKS.length)t.push('Every perk owned');if(J_STAGES.every(x=>(s.stars[x.id]||0)===3))t.push('Perfect journey');return t}
if(typeof module!=='undefined')module.exports={J_REGIONS,J_ROWS,J_STAGES,J_PER,J_STOP_IDS,J_SKILL,J_LEVELS,J_LVL,J_PERKS,J_SKINS,jInstallLevels,jSkill,jStopOf,jExtras,jGoalText,jGoalShort,jTwistText,jSetup,jApplyPerks,jTick,jMetrics,jGoalMet,jStars,
  jNewSave,jLoad,jSave,jTotalStars,jStopDone,jUnlocked,jPass,jRegionDone,jSlots,jReward,jRecord,jBuy,jTierOpen,jEquip,jTrophies,jPerkText,jRival};
