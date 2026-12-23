// ---------- Sunglaze Journey: pure progression core (no DOM, no clock, no Math.random). Browser: window.SGJ. Node: module.exports ----------
(function(root){'use strict';
const PAY=5,LEVELS=['easy','medium','hard'],WHOLE=230;
const OLD_PRICE={steady:300,eye:400,purse:350,patience:450,distract:500,steady2:1600,sun:2000,cool:1800,purse2:2200,eye2:2400,slot4:2600,ward:4500,seal:5000,master:6000,purse3:6500,fog:7500,slot5:8000,grand:8000,iron:12500,oracle:14000,ward2:15000,slot6:18000,sunfire:24000,deepfog:30000,twinsun:32000,crown:34000,masterwork:40000};
const COLOURS=['blue','yellow','red','black','snow'];
const DECIDE=['rounds','endrows','endcol'];
const GRAY_TEXT='The wall is unmarked. You choose the place, but no colour twice in a row or column.';
const GLASS_TEXT={x2:'Glass doubling: tiles on the ×2 spaces score double.',bonus:'Glass bonus: printed spaces take only their own colour.'};
const KILN_TEXT={odd:'Odd kilns: one kiln keeps its tiles, one shares them.',gold:'Gold kilns: the kilns hold special kinds.',mix:'Mixed kiln: one kiln gives one tile of each colour.',big:'Big kiln: six tiles, and it opens last.'};
const PRISM_TEXT='Prism tiles join the sack. A prism fits any rack.';
const LOOK_KINDS=['tile','board','table'];
let D=null,ITEM=null;
const r2=x=>Math.round(x*100)/100;
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const nat=(x,lo)=>Number.isFinite(x)&&x>=(lo||0)?Math.floor(x):(lo||0);
function need(){if(!D)throw new Error('SGJ.init(data) must be called first');return D}
function pick(rnd,len){let k=Math.floor(rnd(len));if(!(k>=0))k=0;if(k>=len)k=len-1;return k}
function init(data){D=data;ITEM={};for(const it of data.tools.concat(data.looks))ITEM[it.id]=it;return SGJ}
function itemOf(id){need();return Object.prototype.hasOwnProperty.call(ITEM,id)?ITEM[id]:null}
function isTool(id){const it=itemOf(id);return !!it&&!it.kind}
// 0 to 60: the normal bot that slips less and less; 60 to 100: the bot that looks ahead, slipping less and less (one smooth scale, no jump)
function skill(s){s=Math.max(0,Math.min(100,Number(s)||0));
  if(s<60)return {lv:'normal',slip:r2(.95*(60-s)/60)};
  return {lv:'hard',slip:r2(.6*(100-s)/40),K:8,roll:s>=80?2:1}}
function firstName(n){const w=String(n).split(' ').filter(x=>x&&x!=='Master'&&x!=='The');return w[0]||n}
function setup(i,level,myTool){const d=need();const stop=d.stops[i];if(!stop)return null;
  const L=Math.max(0,LEVELS.indexOf(level));const riv=stop.rivals||[];
  const v=(stop.skill||[20,45,70])[L];const sk=skill(v==null?45:v);
  const rule=stop.rule?JSON.parse(JSON.stringify(stop.rule)):null;
  const tool=rule&&rule.tool?null:[myTool||null].concat(riv.map((_,k)=>(stop.rtool&&stop.rtool[k])||null));
  const rs=stop.rstyle;
  const style=[null].concat(riv.map((id,k)=>{if(rs&&k<rs.length)return rs[k]===''?null:rs[k];return (d.cast[id]&&d.cast[id].style)||null}));
  return {np:riv.length+1,seats:['human'].concat(riv.map(()=>'ai')),names:['You'].concat(riv.map(id=>firstName(d.cast[id].name))),
    ex:Object.assign({},stop.ex||{}),rule,tool,style,
    slip:[0].concat(riv.map(()=>sk.slip)),K:[0].concat(riv.map(()=>sk.K||0)),roll:[0].concat(riv.map(()=>sk.roll||0)),
    lv:['normal'].concat(riv.map(()=>sk.lv))}}
// ---- state
function fresh(){return {v:2,lvl:0,done:{},coins:0,own:{},tool:null,look:{tile:null,board:null,table:null},end:null,rec:{best:0,margin:0,big:0,clean:null,riv:{}},told:0}}
function save(st){return JSON.stringify(st)}
function load(s){const f=fresh();let o;
  try{o=typeof s==='string'?JSON.parse(s):s}catch(e){return f}
  if(!isObj(o))return f;const d=need();const n=d.stops.length;
  f.lvl=nat(o.lvl);f.told=nat(o.told);f.coins=nat(o.coins);
  if(isObj(o.done))for(const k of Object.keys(o.done)){const i=Number(k),e=o.done[k];
    if(Number.isInteger(i)&&i>=0&&i<n&&isObj(e)){const w=Number.isInteger(e.w)&&e.w>=-1&&e.w<=2?e.w:-1;
      f.done[i]={w,n:nat(e.n),br:nat(e.br)};if(e.old)f.done[i].old=1}}
  if(isObj(o.own))for(const id of Object.keys(o.own))if(itemOf(id)&&o.own[id])f.own[id]=1;
  if(typeof o.tool==='string'&&isTool(o.tool)&&f.own[o.tool])f.tool=o.tool;
  if(isObj(o.look))for(const kind of LOOK_KINDS){const id=o.look[kind];const it=itemOf(id);
    if(it&&it.kind===kind&&f.own[id])f.look[kind]=id}
  if(isObj(o.end)&&typeof o.end.won==='boolean')f.end={won:o.end.won,whole:!!o.end.whole,n:nat(o.end.n)};
  if(isObj(o.rec)){f.rec.best=nat(o.rec.best);f.rec.margin=Number.isFinite(o.rec.margin)?o.rec.margin:0;
    f.rec.big=nat(o.rec.big);f.rec.clean=Number.isFinite(o.rec.clean)&&o.rec.clean>=0?o.rec.clean:null;
    if(isObj(o.rec.riv))for(const id of Object.keys(o.rec.riv)){const e=o.rec.riv[id];
      if(Array.isArray(e)&&e.length===2&&e.every(x=>Number.isFinite(x)&&x>=0))f.rec.riv[id]=[e[0],e[1]]}}
  if(isObj(o.conv)&&Number.isFinite(o.conv.stops)&&Number.isFinite(o.conv.coins))f.conv={stops:o.conv.stops,coins:o.conv.coins};
  return f}
// ---- stops
function endStop(st,i,level,res){const d=need();const n=d.stops.length;
  if(!(Number.isInteger(i)&&i>=0&&i<n))return null;
  res=res||{};const L=Math.max(0,LEVELS.indexOf(level));const prev=st.done[i];const won=!!res.won;
  const pw=prev?prev.w:-1;const w=won?Math.max(pw,L):pw;
  const broke=nat(res.broke);const br=prev?Math.min(prev.br,broke):broke;
  st.done[i]={w,n:(prev?prev.n:0)+1,br};
  const first=!prev;let coins=0;if(first){coins=PAY;st.coins+=PAY}
  const firstWin=won&&(!prev||prev.w<0);
  if(i===n-1){const sh=shards(st);st.end={won,whole:sh<=WHOLE,n:sh}}
  return {coins,first,firstWin}}
function shards(st){return Object.values(st.done).reduce((a,e)=>a+e.br,0)}
function open(st,i){const n=need().stops.length;return Number.isInteger(i)&&i>=0&&i<n&&(i===0||!!st.done[i-1])}
function next(st){const n=need().stops.length;for(let i=0;i<n;i++)if(!st.done[i])return i;return -1}
function wins(st){return Object.values(st.done).filter(e=>e.w>=0).length}
function count(st){return Object.keys(st.done).length}
// ---- market
function buy(st,id){const it=itemOf(id);if(!it||st.own[id])return false;if(st.coins<it.price)return false;
  st.coins-=it.price;st.own[id]=1;return true}
function refund(st,id){const it=itemOf(id);if(!it||!st.own[id])return false;
  st.coins+=it.price;delete st.own[id];
  if(!it.kind){if(st.tool===id)st.tool=null}else if(st.look[it.kind]===id)st.look[it.kind]=null;
  return true}
function wear(st,id){const it=itemOf(id);if(!it||!st.own[id])return false;
  if(!it.kind){st.tool=st.tool===id?null:id;return true}
  st.look[it.kind]=st.look[it.kind]===id?null:id;return true}
function ending(st){if(!st.end)return null;const d=need();const fill=s=>s.replace(/\{n\}/g,String(st.end.n));
  return [fill(st.end.won?d.endings.won:d.endings.lost),fill(st.end.whole?d.endings.whole:d.endings.mended)]}
// ---- conversion from the v1 save
function countTruthy(x){if(Array.isArray(x))return x.filter(Boolean).length;if(isObj(x))return Object.values(x).filter(Boolean).length;return 0}
function convert(quest,story){need();const q=isObj(quest)?quest:{};
  const stars=isObj(q.stars)?q.stars:{};
  const withStars=Object.keys(stars).filter(k=>Number(stars[k])>0).length;
  const fromQ=Math.ceil(24*withStars/208);
  const chapters=Array.isArray(story)?new Set(story.filter(x=>typeof x==='string')).size:0;
  const stops=Math.min(23,Math.max(fromQ,2*chapters));
  const chests=countTruthy(q.chests);const unl=Array.isArray(q.unl)?q.unl.length:0;
  const own=isObj(q.own)?q.own:{};
  let price=0;for(const id of Object.keys(own))if(own[id]&&OLD_PRICE[id])price+=OLD_PRICE[id];
  const old=nat(q.coins);const part=Math.min(60,Math.ceil((old+price)/400));
  const coins=PAY*stops+5*chests+5*unl+part;
  if(stops===0&&coins===0)return null;
  const st=fresh();
  for(let i=0;i<stops;i++)st.done[i]={w:0,n:1,br:0,old:1};
  st.coins=coins;st.conv={stops,coins};return st}
// ---- orders and stop surprises
function drawOrders(rnd,n){const d=need();const pool=d.orders.slice();const out=[];let colour=false;
  while(out.length<n&&pool.length){const o=pool.splice(pick(rnd,pool.length),1)[0];
    const c=COLOURS.includes(o.id);if(c&&colour)continue;if(c)colour=true;out.push(o)}
  return out}
function okSet(rs){const keys=[];for(const s of rs)for(const k of Object.keys(s.rule))keys.push(k);
  if(new Set(keys).size!==keys.length)return false;
  if(keys.filter(k=>DECIDE.includes(k)).length>1)return false;
  if(keys.includes('lone')&&keys.includes('clean'))return false;
  return true}
function take(rnd,arr,k){const pool=arr.slice();const out=[];while(out.length<k&&pool.length)out.push(pool.splice(pick(rnd,pool.length),1)[0]);return out}
function pickRules(rnd,stops){const k=rnd(2)===1?2:1;
  for(let t=0;t<40;t++){const got=take(rnd,stops,k);if(got.length===k&&okSet(got))return got}
  return [stops[pick(rnd,stops.length)]]}
// mine (optional): the player's extras. Then prism and kilns come from it, and the wall is drawn from painted, unmarked, glass x2, glass bonus
function surprise(rnd,mine){const d=need();
  const r=rnd(6);const np=r<3?2:r<5?3:4;
  const cands=Object.keys(d.cast).filter(k=>k!=='guide');
  const rivals=take(rnd,cands,np-1);
  const ruleStops=d.stops.filter(s=>isObj(s.rule));
  const chosen=pickRules(rnd,ruleStops);
  const rule=Object.assign({},...chosen.map(s=>JSON.parse(JSON.stringify(s.rule))));
  const text=chosen.map(s=>s.neu).filter(Boolean);
  if(!mine){const gray=rnd(3)===0,prism=rnd(4)===0;
    if(gray)text.push(GRAY_TEXT);if(prism)text.push(PRISM_TEXT);
    return {np,rivals,rule,ex:{gray,prism},text}}
  const w=['painted','unmarked','x2','bonus'][rnd(4)];
  const ex={gray:w==='unmarked'||w==='x2'||w==='bonus',prism:!!mine.prism};
  if(w==='x2'||w==='bonus')ex.glass=w;
  if(mine.kilns&&KILN_TEXT[mine.kilns])ex.kilns=mine.kilns;
  if(w==='unmarked')text.push(GRAY_TEXT);if(w==='x2'||w==='bonus')text.push(GLASS_TEXT[w]);
  if(ex.prism)text.push(PRISM_TEXT);if(ex.kilns)text.push(KILN_TEXT[ex.kilns]);
  return {np,rivals,rule,ex,text}}
// ---- records
function record(st,g){const R=st.rec;const first=Object.keys(R.riv).length===0;const won=!!g.won;const out=[];
  if(!first){
    if(g.score>R.best)out.push('best');
    if(won&&g.margin>R.margin)out.push('margin');
    if(g.big>R.big)out.push('big');
    if(won&&R.clean!=null&&g.broke<R.clean)out.push('clean')}
  R.best=Math.max(R.best,g.score);
  if(won){R.margin=Math.max(R.margin,g.margin);if(R.clean==null||g.broke<R.clean)R.clean=g.broke}
  R.big=Math.max(R.big,g.big);
  for(const id of g.rivals||[]){const e=R.riv[id]||(R.riv[id]=[0,0]);if(won)e[0]++;else e[1]++}
  return out}
const SGJ={PAY,LEVELS,WHOLE,OLD_PRICE,init,skill,setup,fresh,save,load,finish:endStop,shards,open,next,wins,count,
  buy,refund,wear,ending,convert,drawOrders,surprise,record};
if(typeof module!=='undefined'&&module.exports)module.exports=SGJ;
else{root.SGJ=SGJ;if(root.JOURNEY)SGJ.init(root.JOURNEY)}
})(typeof window!=='undefined'?window:this);
