// ---------- Sunglaze Journey: pure progression core (no DOM, no clock, no Math.random). Used by the page AND by Node tests/sim ----------
(function(root){'use strict';
const AREAS=[ // id, name, table art, tint, new mechanic(s) introduced gently in this area
 {n:'Courtyard',bg:'table-default',tint:'#e9c46a',mech:[],intro:'Learn the craft against slow apprentices.'},
 {n:'Kiln Hall',bg:'table-sun-palace',tint:'#e07a3f',mech:['first','head'],intro:'Rivals hold the Sun token and start ahead.'},
 {n:'Prism Garden',bg:'table-prism-light',tint:'#a98bd6',mech:['prism'],intro:'Prism tiles join the sack: they fit any rack.'},
 {n:'Lantern Row',bg:'table-default',tint:'#5aa9a0',mech:['np3'],intro:'Two rivals share the kilns with you.'},
 {n:'Glazed Gallery',bg:'table-sun-palace',tint:'#d6a04a',mech:['glaze'],intro:'Rivals start with blue tiles already set.'},
 {n:'Frost Gate',bg:'table-unmarked-slate',tint:'#8fc3e6',mech:['gray'],intro:'Unmarked walls: you choose every column.'},
 {n:'Ash Archive',bg:'table-unmarked-slate',tint:'#9a9a9a',mech:['colb','np4'],intro:'Rivals score extra for full columns; four at the table.'},
 {n:'Black Kiln',bg:'table-prism-light',tint:'#7b5bc4',mech:['hard'],intro:'Masters who read every future take.'}];
const PER=25,GATE=70; // levels per area (+1 boss); stars needed in an area to face its boss
const TUNE={s2:5,m3:5}; // star-target offsets (the sim tunes them, then they are baked in here)
let OPEN=8;           // feature flag: areas playable (rest locked); all 8 mechanics pass the engine test
function mulberry(s){return function(){let t=(s+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const lerp=(a,b,t)=>a+(b-a)*t,r2=x=>Math.round(x*100)/100;
// ---- the difficulty curve: one row per level. genTable() wrote quest-levels.json once; the JSON is the source of truth (edit data to tune)
function genRow(a,i){const boss=i===PER,t=Math.min(1,i/(PER-1)),id=(a+1)+'-'+(boss?'B':(i+1));
  const R={id,a,i,boss:boss?1:0,np:2,lv:'easy',slip:.5,K:0,roll:0,prism:0,gray:0,head:0,glaze:0,colb:0,first:0,min:0};
  const S=[[.97,.3],[.6,.15],[.5,.1],[.5,.1],[.4,.06],[.4,.06],[.35,.05],[.3,.04]][a];R.slip=r2(lerp(S[0],S[1],Math.pow(t,1.15)));
  R.min=Math.round(lerp(0,8+2*a,t));
  if(a>=2&&a<7&&i>=20)R.lv='normal';
  if(a===1){R.first=i>=3?1:0;R.head=Math.round(lerp(0,4,t))}
  if(a===2){R.prism=1;R.first=i>=12?1:0}
  if(a===3){R.np=3}
  if(a===4){R.glaze=i<8?1:i<18?2:3;R.head=Math.round(lerp(0,3,t))}
  if(a===5){R.gray=1;R.first=i>=12?1:0}
  if(a===6){R.colb=i<10?1:i<20?2:3;R.np=i<12?3:4}
  if(a===7){R.lv=i<10?'easy':'hard';R.K=i<10?0:Math.round(lerp(3,8,(i-10)/14));R.roll=i<18?1:2;R.head=Math.round(lerp(0,4,t))}
  if(boss){Object.assign(R,[{lv:'normal'},{lv:'normal',first:1,head:5},{lv:'normal',first:1,head:3},{lv:'normal',np:3,head:4},{lv:'normal',glaze:3,head:8},{lv:'hard',K:4,roll:1,first:1},{lv:'hard',K:5,roll:1,colb:3,np:3},{lv:'hard',K:12,roll:3,head:12,first:1}][a]);R.min=0}
  return R}
function genTable(){const o=[];for(let a=0;a<8;a++)for(let i=0;i<=PER;i++)o.push(genRow(a,i));return o}
let TABLE=null;function setTable(t){TABLE=t;return t}function table(){return TABLE||(TABLE=genTable())}
// one number per level for the monotonic check (higher = harder)
function rating(R){const ai=R.lv==='easy'?(1-R.slip)*4:R.lv==='normal'?5:6+R.K*.3+R.roll*.6;
  return r2(ai+(R.np-2)*1.2+R.prism*.3+R.gray*.8+R.head*.25+R.glaze*.6+R.colb*.5+R.first*.4+R.min*.05-(R.gift||0)*.3)}
// ---- the level generator: a row becomes a full match definition (seeded: same row -> same level)
function level(R){const rt=rating(R),mech=AREAS[R.a].mech;
  const S2=TUNE.s2,M3=TUNE.m3;const s2=Math.max(R.min+6,14+S2+R.a*3+Math.round(R.i/5)),m3=6+M3+R.a+Math.round(R.i/8);
  const base=Math.round((20+12*R.a+20*Math.min(1,R.i/24))*(R.boss?4:1));
  return {id:R.id,a:R.a,i:R.i,boss:!!R.boss,seed:hash('sgz-'+R.id),np:R.np,ex:{gray:!!R.gray,prism:!!R.prism},
    ai:{lv:R.lv,slip:R.slip,K:R.K,roll:R.roll},head:R.head,glaze:R.glaze,colb:R.colb,first:!!R.first,min:R.min,gift:R.gift||0,s2,m3,base,rating:rt,mech}}
// ---- skills & market. eff keys: you (your start points) slip (rival slips) rhead (rival head start -) first hints coin ease glz col fog (hard rival look-ahead -)
const SK=[ // id,name,tier,kind,price,eff,text
 ['steady','Steady Hands',1,'perm',300,{you:1},'Start every level with 1 point.'],
 ['eye','Apprentice Eye',1,'perm',400,{hints:1},'1 coach hint per level.'],
 ['purse','Coin Purse',1,'perm',350,{coin:.1},'10% more coins.'],
 ['patience','Patient Glaze',1,'perm',450,{ease:3},'Star targets 3 points lower.'],
 ['distract','Idle Chatter',1,'perm',500,{slip:.05},'Rivals slip a little more often.'],
 ['clay','Fresh Clay',1,'cons',90,{you:3},'One level: start with 3 points.'],
 ['coach','Coach Pack',1,'cons',120,{hints:3},'One level: 3 coach hints.'],
 ['steady2','Steady Hands II',2,'perm',1600,{you:2},'Start every level with 2 points.'],
 ['sun','Sun Charm',2,'perm',2000,{you:3},'Start every level with 3 points.'],
 ['cool','Cool Head',2,'perm',1800,{rhead:2},'Rival head starts 2 points smaller.'],
 ['purse2','Lucky Purse',2,'perm',2200,{coin:.2},'20% more coins.'],
 ['eye2','Third Eye',2,'perm',2400,{hints:2},'2 coach hints per level.'],
 ['slot4','Fourth Slot',2,'slot',2600,{},'Equip 4 skills.'],
 ['sleepy','Sleepy Rival',2,'cons',250,{slip:.15,fog:3},'One level: rivals play far worse.'],
 ['double','Double Pay',2,'cons',300,{coin:1},'One level: double coins.'],
 ['token','Borrowed Sun',2,'cons',180,{you:4},'One level: start with 4 points.'],
 ['ward','Kiln Ward',3,'perm',4500,{glz:2},'Rivals start with 2 fewer set tiles.'],
 ['seal','Column Seal',3,'perm',5000,{col:3,you:1},'Rivals lose their column bonus; start with 1 point.'],
 ['master','Master Hands',3,'perm',6000,{you:3},'Start every level with 3 points.'],
 ['purse3','Golden Purse',3,'perm',6500,{coin:.3},'30% more coins.'],
 ['fog','Kiln Smoke',3,'perm',7500,{fog:2,slip:.08},'Rivals look less far ahead.'],
 ['slot5','Fifth Slot',3,'slot',8000,{},'Equip 5 skills.'],
 ['grand','Grand Patience',4,'perm',8000,{ease:5},'Star targets 5 points lower.'],
 ['iron','Iron Ward',4,'perm',12500,{rhead:4},'Rival head starts 4 points smaller.'],
 ['oracle','Oracle',4,'perm',14000,{hints:4},'4 coach hints per level.'],
 ['ward2','Deep Ward',4,'perm',15000,{glz:3,rhead:2},'Rivals start with no set tiles and 2 fewer points.'],
 ['slot6','Sixth Slot',4,'slot',18000,{},'Equip 6 skills.'],
 ['sunfire','Sunfire',5,'perm',24000,{you:5},'Start every level with 5 points.'],
 ['deepfog','Deep Smoke',5,'perm',30000,{fog:4,slip:.1},'Masters lose half their foresight.'],
 ['twinsun','Twin Sun',5,'perm',32000,{you:3,hints:2},'Start with 3 points and get 2 coach hints.'],
 ['crown','Crown Purse',5,'perm',34000,{coin:.5},'50% more coins.'],
 ['masterwork','Masterwork',5,'perm',40000,{you:4,ease:4},'Start with 4 points; star targets 4 lower.']
].map(a=>({id:a[0],name:a[1],tier:a[2],kind:a[3],price:a[4],eff:a[5],text:a[6]}));
const SKI={};for(const s of SK)SKI[s.id]=s;
const TIER_AT=[0,1,3,5,7]; // tier k opens when this many bosses are beaten
const NOMODS={you:0,slip:0,rhead:0,first:0,hints:0,coin:0,ease:0,glz:0,col:0,fog:0};
function mods(st){const m=Object.assign({},NOMODS);const add=e=>{for(const k in e)m[k]=k==='first'?Math.max(m[k],e[k]):r2(m[k]+e[k])};
  for(const id of st.equip)if(SKI[id])add(SKI[id].eff);for(const id of st.armed||[])if(SKI[id])add(SKI[id].eff);return m}
function applyMods(def,m){m=m||NOMODS;const ai=def.ai;
  return {def,you:m.you+(def.gift||0),slip:Math.min(.95,ai.slip+(ai.lv==='easy'?m.slip:0)),K:Math.max(1,ai.K-m.fog),roll:Math.max(1,ai.roll-(m.fog>=4?1:0)),
   head:Math.max(0,def.head-m.rhead),glaze:Math.max(0,def.glaze-m.glz),colb:Math.max(0,def.colb-m.col),first:m.first?0:def.first?1:-1,
   hints:m.hints,coin:m.coin,s2:Math.max(1,def.s2-m.ease),m3:Math.max(1,def.m3-Math.round(m.ease/2))}}
// put a level's setup on a fresh engine game (e = the engine handle: G, P, WALLCOL, LVL)
function applyLevel(e,f){const G=e.G,d=f.def;G.quest=d.id;
  G.pl[0].score+=f.you;for(let s=1;s<G.np;s++)G.pl[s].score+=f.head;
  for(let s=1;s<G.np;s++){let n=0;for(let r=0;r<f.glaze;r++){const k=G.bag.indexOf(0);if(k<0)break;G.bag.splice(k,1);G.pl[s].wall[r][e.WALLCOL(0,r)]=0;n++}}
  if(f.colb)G.camp={colBonus:f.colb,seat:1};
  if(f.first===1){G.first=G.cur=1}else if(f.first===0){G.first=G.cur=0}
  if(e.LVL){if(d.ai.lv==='easy'){e.LVL.easy.slip=f.slip;e.LVL.easy.k=0}if(d.ai.lv==='hard'){e.LVL.hard.K=f.K;e.LVL.hard.roll=f.roll}}}
// ---- result, stars, coins
function result(def,G,f){const p=G.pl[0];let best=-1e9;for(const q of G.pl)if(q.i!==0)best=Math.max(best,q.score);f=f||applyMods(def);
  const won=!!(G.over&&G.over.win.indexOf(0)>=0)&&p.score>=def.min;const margin=p.score-best;
  const stars=won?1+(p.score>=f.s2?1:0)+(margin>=f.m3?1:0):0;return {won,stars,score:p.score,margin}}
function coins(def,stars,newStars,f){const mul=1+((f&&f.coin)||0);if(!stars)return Math.round(def.base*.25*mul);return Math.round((def.base*stars+def.base*2*newStars)*mul)}
// ---- save state
function fresh(){return {v:1,coins:0,stars:{},best:{},own:{},equip:[],armed:[],cons:{},slots:3,chests:{},unl:[],pal:-1,plays:0,wins:0}}
function save(st){return JSON.stringify(st)}
function load(s){try{const o=JSON.parse(s);if(!o||o.v!==1)return fresh();const f=fresh();for(const k in f)if(o[k]!==undefined&&typeof o[k]===typeof f[k])f[k]=o[k];
  f.coins=Number.isFinite(f.coins)&&f.coins>=0?Math.floor(f.coins):0;f.equip=f.equip.filter(id=>SKI[id]&&f.own[id]).slice(0,f.slots);f.armed=f.armed.filter(id=>(f.cons[id]||0)>0);return f}catch(e){return fresh()}}
const idx=id=>table().findIndex(R=>R.id===id);
function bosses(st){let n=0;for(let a=0;a<8;a++)if(st.stars[(a+1)+'-B'])n++;return n}
function areaStars(st,a){let n=0;for(const R of table())if(R.a===a&&!R.boss)n+=st.stars[R.id]||0;return n}
function unlocked(st,id){const k=idx(id);if(k<0)return false;const R=table()[k];if(R.a>=OPEN)return false;
  if(R.boss&&areaStars(st,R.a)<GATE)return false;return k===0||!!st.stars[table()[k-1].id]}
function tierOpen(st,t){return bosses(st)>=TIER_AT[t-1]}
const MILE=[[30,'Sun palette'],[90,'Kiln palette'],[180,'Prism palette'],[300,'Frost palette'],[420,'Ash palette'],[560,'Night palette']];
function totalStars(st){let n=0;for(const k in st.stars)n+=st.stars[k];return n}
// record one finished attempt; returns what was earned (pure: mutates and returns st)
function record(st,def,res,f){st.plays++;const old=st.stars[def.id]||0;const ns=Math.max(0,res.stars-old);const c=coins(def,res.stars,ns,f);st.coins+=c;
  const out={coins:c,newStars:ns,chest:0,unl:[]};if(res.won){st.wins++;st.stars[def.id]=Math.max(old,res.stars);st.best[def.id]=Math.max(st.best[def.id]||0,res.score)}
  for(const id of st.armed){st.cons[id]--;if(st.cons[id]<=0)delete st.cons[id]}st.armed=[];
  if(res.won&&def.boss&&!st.chests[def.a]){st.chests[def.a]=1;out.chest=500+600*def.a;st.coins+=out.chest}
  const T=totalStars(st);for(const [n,name] of MILE)if(T>=n&&st.unl.indexOf(name)<0){st.unl.push(name);out.unl.push(name)}return out}
function buy(st,id){const s=SKI[id];if(!s||!tierOpen(st,s.tier)||st.coins<s.price)return false;if(s.kind!=='cons'&&st.own[id])return false;
  st.coins-=s.price;if(s.kind==='cons')st.cons[id]=(st.cons[id]||0)+1;else if(s.kind==='slot'){st.own[id]=1;st.slots++}else st.own[id]=1;return true}
function equip(st,id){if(!st.own[id]||SKI[id].kind!=='perm'||st.equip.indexOf(id)>=0||st.equip.length>=st.slots)return false;st.equip.push(id);return true}
function unequip(st,id){const k=st.equip.indexOf(id);if(k<0)return false;st.equip.splice(k,1);return true}
function respec(st){st.equip=[];return true} // free: unequip everything, coins kept
function setPal(st,i){if(i!==-1&&!(MILE[i]&&st.unl.indexOf(MILE[i][1])>=0))return false;st.pal=i;return true}
const INTRO={first:'Rivals may hold the Sun token and take the first kiln. This first level is a safe practice: you still start ahead.',head:'Rivals start some points ahead.',
 prism:'Prism tiles join the sack: a prism fits any rack, but only one per row. This first level is a safe practice with a head start.',np3:'Two rivals share the kilns: fewer tiles reach you, so plan shorter rows.',
 glaze:'Rivals start with blue tiles already set on their wall.',gray:'Unmarked wall: you pick the column for every finished row. Keep columns apart to score more.',
 colb:'Rivals score extra for every full column.',np4:'Four at the table.',hard:'Masters look several takes ahead. Use the market: smoke and wards weaken them.'};
function intro(R){if(!R||R.i!==0||R.boss||!AREAS[R.a].mech.length)return '';return AREAS[R.a].mech.map(m=>INTRO[m]).join(' ')}
function arm(st,id){if(!(st.cons[id]>0)||st.armed.indexOf(id)>=0)return false;st.armed.push(id);return true}
const Q={TUNE,AREAS,PER,GATE,SK,SKI,TIER_AT,MILE,NOMODS,get OPEN(){return OPEN},set OPEN(v){OPEN=v},mulberry,hash,genRow,genTable,setTable,table,rating,level,mods,applyMods,applyLevel,result,coins,fresh,save,load,unlocked,areaStars,bosses,tierOpen,totalStars,record,buy,equip,unequip,arm,idx,respec,setPal,intro};
if(typeof module!=='undefined'&&module.exports)module.exports=Q;else root.QUEST=Q})(this);
