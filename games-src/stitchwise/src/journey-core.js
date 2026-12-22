// ---------- Stitchwise journey: pure progress core (no DOM, no clock, no Math.random). Browser: window.JYC. Node: module.exports ----------
(function(root){'use strict';
const LEVELS=['easy','medium','hard'],LOOK_KINDS=['cloth','border','button','token','thread'],MISSING=[20,45,70];
let D=null,ITEM=null;
const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const nat=x=>Number.isFinite(x)&&x>0?Math.floor(x):0;
const pop=m=>(m&1)+(m>>1&1)+(m>>2&1);
function need(){if(!D)throw new Error('JYC.init(data) must be called first');return D}
function init(data){D=data;ITEM={};for(const it of (data.tools||[]).concat(data.looks||[]))ITEM[it.id]=it;return JYC}
function itemOf(id){need();return typeof id==='string'&&has(ITEM,id)?ITEM[id]:null}
const isTool=it=>!!it&&!it.kind;
// ---- state
function fresh(){return {v:1,lvl:1,done:{},coins:0,own:{},tool:null,look:{cloth:null,border:null,button:null,token:null,thread:null},seen:0}}
function save(st){return JSON.stringify(st)}
function load(s){const f=fresh();let o;
  try{o=typeof s==='string'?JSON.parse(s):s}catch(e){return f}
  if(!isObj(o))return f;
  const n=need().stops.length;
  if(Number.isInteger(o.lvl)&&o.lvl>=0&&o.lvl<LEVELS.length)f.lvl=o.lvl;
  f.coins=nat(o.coins);f.seen=nat(o.seen);
  if(isObj(o.done))for(const k of Object.keys(o.done)){
    if(!/^\d+$/.test(k))continue;const i=Number(k),e=o.done[k];
    if(i>=n||!isObj(e))continue;
    const w=Number.isInteger(e.w)&&e.w>=-1&&e.w<LEVELS.length?e.w:-1;
    let s=Number.isInteger(e.s)&&e.s>=0&&e.s<=7?e.s:0;
    s=w>=0?(s|1):(s&~1);
    f.done[i]={s,n:Math.max(1,nat(e.n)),l:nat(e.l),w};
  }
  if(isObj(o.own))for(const id of Object.keys(o.own))if(o.own[id]&&itemOf(id))f.own[id]=1;
  if(typeof o.tool==='string'&&isTool(itemOf(o.tool))&&f.own[o.tool])f.tool=o.tool;
  if(isObj(o.look))for(const kind of LOOK_KINDS){const id=o.look[kind],it=itemOf(id);
    if(it&&it.kind===kind&&f.own[id])f.look[kind]=id}
  return f}
// ---- stops
function lvlOf(level){if(Number.isInteger(level))return level>=0&&level<LEVELS.length?level:-1;return LEVELS.indexOf(level)}
function goalMet(g,stats){if(!isObj(g))return false;let x=stats[g.k];if(typeof x==='boolean')x=x?1:0;
  if(!Number.isFinite(x)||!Number.isFinite(g.v))return false;
  return g.op==='<='?x<=g.v:g.op==='>='?x>=g.v:false}
function isWon(st,i){const e=st.done[i];return !!e&&e.w>=0}
function leftBehind(st,i){const e=st.done[i];return !!e&&e.w<0&&e.l>=2&&!!st.done[i+1]}
function isOpen(st,i){const n=need().stops.length;if(!Number.isInteger(i)||i<0||i>=n)return false;if(i===0)return true;
  const p=st.done[i-1];return !!p&&(p.w>=0||p.l>=2)}
// stats: what the engine's swStats returns: {won, empty, margin, income, btn, patches, score, rows, ribbon, pat, patfirst, dry, leather, mended, finish, blocks, lonely}
function finish(st,i,level,stats){const d=need();const n=d.stops.length;
  if(!Number.isInteger(i)||i<0||i>=n)return null;
  const L=lvlOf(level);if(L<0)return null;
  stats=isObj(stats)?stats:{};
  const won=!!stats.won,g=d.stops[i].goals||[];
  const bits=(won?1:0)|(goalMet(g[0],stats)?2:0)|(goalMet(g[1],stats)?4:0);
  const prev=st.done[i],first=!prev;
  const openedBefore=isOpen(st,i+1);
  const old=prev?prev.s:0,gained=bits&~old;
  const coins=(first?nat(d.pay):0)+pop(gained);
  const pw=prev?prev.w:-1;
  const w=won?Math.max(pw,L):pw;
  const l=won?0:(prev?prev.l:0)+1;
  st.done[i]={s:old|bits,n:(prev?prev.n:0)+1,l,w};
  st.coins=nat(st.coins)+coins;
  return {won,first,stars:bits,fresh:gained,coins,opened:!openedBefore&&isOpen(st,i+1),canGo:w<0&&l>=2}}
function next(st){const n=need().stops.length;
  for(let i=0;i<n;i++)if(isOpen(st,i)&&!isWon(st,i)&&!leftBehind(st,i))return i;
  for(let i=0;i<n;i++)if(!st.done[i])return i;
  return -1}
function setup(st,i,opt){const d=need();const stop=Number.isInteger(i)&&i>=0?d.stops[i]:null;if(!stop)return null;
  opt=isObj(opt)?opt:{};
  const L=Number.isInteger(st.lvl)&&st.lvl>=0&&st.lvl<LEVELS.length?st.lvl:1;
  const sk=Array.isArray(stop.skill)?stop.skill:MISSING;
  const at=x=>Number.isFinite(sk[x])?sk[x]:MISSING[x];
  const num=v=>Math.min(100,Math.max(0,Math.round(v)));
  const k=opt.easier?Math.max(0,num(at(0))-15):num(at(L));
  const rule=stop.rule?JSON.parse(JSON.stringify(stop.rule)):null;
  const rt=rule&&typeof rule.tool==='string'?rule.tool:null;
  const cast=stop.rival&&d.cast&&has(d.cast,stop.rival)?d.cast[stop.rival]:null;
  return {rule,tool:rt?[rt,rt]:[st.tool||null,null],first:i%2===0?0:1,name:stop.name,cast,style:cast?cast.style:null,
    k,text:stop.text,boss:!!stop.boss,rival:stop.rival||null}}
// ---- market
function buy(st,id){const it=itemOf(id);if(!it||st.own[id])return false;if(st.coins<it.price)return false;
  st.coins-=it.price;st.own[id]=1;return true}
function refund(st,id){const it=itemOf(id);if(!it||!st.own[id])return false;
  st.coins+=it.price;delete st.own[id];
  if(isTool(it)){if(st.tool===id)st.tool=null}else if(st.look[it.kind]===id)st.look[it.kind]=null;
  return true}
function wear(st,id){const it=itemOf(id);if(!it||!st.own[id])return false;
  if(isTool(it)){st.tool=st.tool===id?null:id;return true}
  st.look[it.kind]=st.look[it.kind]===id?null:id;return true}
// ---- conversion from the v1 save
function starCount(x){if(Array.isArray(x))return x.filter(Boolean).length;if(isObj(x))return Object.values(x).filter(Boolean).length;return nat(x)}
function convert(old){const d=need();
  if(!isObj(old)||!isObj(old.ch))return null;
  const beaten=Object.keys(old.ch).filter(k=>isObj(old.ch[k])&&!!old.ch[k].beaten).slice(0,9);
  if(!beaten.length)return null;
  const st=fresh(),pay=nat(d.pay);
  beaten.forEach((k,j)=>{const extra=Math.min(6,Math.max(0,starCount(old.ch[k].stars)-1));
    for(let a=0;a<3;a++){const i=3*j+a;if(i>=d.stops.length)break;
      const s=1|(extra>a?2:0)|(extra>3+a?4:0);
      st.done[i]={s,n:1,l:0,w:1};st.coins+=pay+pop(s)}});
  return st}
function stars(st){return Object.values(st.done).reduce((a,e)=>a+pop(e.s),0)}
function count(st){return Object.values(st.done).filter(e=>e.w>=0).length}
const JYC={LEVELS,init,fresh,save,load,finish,isOpen,next,setup,buy,refund,wear,convert,stars,count};
if(typeof module!=='undefined'&&module.exports)module.exports=JYC;
else{root.JYC=JYC;if(root.JOURNEY)JYC.init(root.JOURNEY)}
})(typeof window!=='undefined'?window:this);
