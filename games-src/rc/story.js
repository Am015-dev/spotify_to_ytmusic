// ---------- the scenes of the day (UI.beats): what happened in each, the state it left, and why a supply or a life went down ----------
const FL=()=>typeof FLAVOR!=='undefined'?FLAVOR:{ev:{},adv:{},mys:{},beast:{},scen:{},chars:{},phase:{}};
const pickL=(arr,seed)=>arr&&arr.length?arr[Math.abs(seed|0)%arr.length]:'';
function beatLines(i){const b=UI.beats[i];if(!b||!G)return[];const nx=UI.beats[i+1];const end=nx?nx.n0:G.logN;return G.log.filter(l=>l.i>b.n0&&l.i<=end).reverse()}
const MEANINGFUL=l=>l.c!=='step'&&!/^— Round|^Event:|^Adventure:|^Mystery:|^Plan the day|^The castaways set off|^Night falls/.test(l.t);
function humanQ(){return !!(G&&G.q&&P(G.q.who)&&P(G.q.who).human)}
// ---------- snapshots: the state at a scene ----------
function beatState(k){const b=UI.beats[k];if(!b)return null;if(k>=UI.beats.length-1||!b.snap)return G;if(!b.obj)b.obj=JSON.parse(b.snap);return b.obj}
function withState(s,fn){if(!s||s===G)return fn();const real=G;G=Object.assign({},s,{log:real.log,stk:[]});try{return fn()}finally{G=real}}
const lifeOf=(g,c)=>c.dead?0:CHARS[c.k].die-c.w;
// ---------- end of the day: what changed and by what cause ----------
function daySumData(i){const b=UI.beats[i];const r=b.data.round;let k0=-1;for(let k=i-1;k>=0;k--){const x=UI.beats[k];if(x.round!==r)break;if(x.kind==='plan'||x.kind==='go'){k0=k;if(x.kind==='plan')break}}
  const A=k0>=0?beatState(k0):null;const B=beatState(i);return {r,A,B}}
// every cause of a changed supply, scene by scene, so that start + causes = end: [['found',2],['eaten',-2],['spoiled',-3]]
function resWhy(i,key){const r=UI.beats[i].data.round,o={};const add=(l,n)=>{if(n)o[l]=(o[l]||0)+n};let k0=i;while(k0>0&&UI.beats[k0-1].round===r&&UI.beats[k0].kind!=='plan')k0--;
  for(let k=k0+1;k<=i;k++){const a=beatState(k-1),z=beatState(k),b=UI.beats[k];if(!a||!z)continue;let d=z.res[key]-a.res[key];if(!d)continue;
    if(key==='wood'&&a.sc&&z.sc&&z.sc.pile>a.sc.pile){const p=z.sc.pile-a.sc.pile;add('on the pile',-p);d+=p}
    if(b.kind==='night'||b.kind==='daysum'){const sp=key==='food'?beatLines(k).reduce((n,l)=>{const m=/(\d+) food spoils/.exec(l.t);return n+(m?+m[1]:0)},0):0;add('spoiled',-sp);d+=sp;add(d>0?'at night':key==='food'||key==='pfood'?'eaten':'at night',d)}
    else add(b.kind==='weather'?'weather':d>0?'found':b.kind==='act'&&b.data.type==='build'?'for building':'used',d)}
  return Object.entries(o).filter(([,n])=>n)}
const whyText=w=>w.map(([l,n])=>`${n>0?'+':'−'}${Math.abs(n)} ${l}`).join(', ');
function dayChanges(i){const {r,A,B}=daySumData(i);const ch=[];if(!A||!B)return ch;
    const nm={food:'Food',pfood:'Dry food',wood:'Wood',fur:'Fur'};for(const k of ['food','pfood','wood','fur']){const a=A.res[k]+(A.fut&&A.fut[k]||0),z=B.res[k];{const w=resWhy(i,k);if(a!==z||w.length)ch.push({t:`${nm[k]}: ${a} → ${z}${w.length?` (${whyText(w)})`:''}`,c:z>a?'good':z<a?'bad':''})}}
    const why=dayWhy(r);B.chars.forEach((c,j)=>{const o=A.chars[j];if(!o||c.npc&&G.scen!=='stranded')return;const la=lifeOf(A,o),lz=lifeOf(B,c);const w=why.hurt[c.nm]?` (${why.hurt[c.nm].join(', ')})`:'';if(c.dead&&!o.dead)ch.push({t:`${c.nm} died${w}`,c:'bad'});else if(la!==lz)ch.push({t:`${c.nm}: ${la} → ${lz} life${lz<la?w:''}`,c:lz>la?'good':'bad'})});
    if(B.dark){const why=mindWhy(l=>l.r===r).by;B.chars.forEach((c,j)=>{const o=A.chars[j];if(!o||c.npc||o.s===c.s)return;const w=why[c.nm]?` (${Object.keys(why[c.nm]).map(plain).join(', ')})`:'';ch.push({t:`${c.nm}: ${MINDMAX-o.s} → ${MINDMAX-c.s} mind${c.s>o.s?w:''}`,c:c.s>o.s?'bad':'good'})})}
    if(A.fri&&B.fri&&A.fri.w!==B.fri.w)ch.push({t:`${handN()}: ${FRIDAY.die-A.fri.w} → ${Math.max(0,FRIDAY.die-B.fri.w)} life`,c:B.fri.w>A.fri.w?'bad':'good'});
    if(A.morale!==B.morale)ch.push({t:`Morale: ${A.morale} → ${B.morale}`,c:B.morale>A.morale?'good':'bad'});
    const sa=withState(A,()=>hasShelter()),sz=withState(B,()=>hasShelter());if(sa!==sz)ch.push({t:sz?'Shelter built':'Shelter lost',c:sz?'good':'bad'});
    for(const [k,n] of [['roof','Roof'],['pal','Palisade']])if(A.camp[k]!==B.camp[k])ch.push({t:`${n}: ${A.camp[k]} → ${B.camp[k]}`,c:B.camp[k]>A.camp[k]?'good':'bad'});
    if(A.weapon!==B.weapon)ch.push({t:`Weapon: ${A.weapon} → ${B.weapon}`,c:B.weapon>A.weapon?'good':'bad'});
    for(const k of Object.keys(B.inv.built))if(!A.inv.built[k])ch.push({t:`Made: ${withState(B,()=>invReq(k).n)}`,c:'good'});
    const ea=A.map.filter(m=>m.tile!=null).length,ez=B.map.filter(m=>m.tile!=null).length;if(ez>ea)ch.push({t:`Explored ${ez-ea} new place${ez-ea>1?'s':''}`,c:'good'});
    if(G.scen==='marooned'&&A.sc.pile!==B.sc.pile)ch.push({t:`Signal pile: ${A.sc.pile} → ${B.sc.pile} of ${pileAll()} wood`,c:'good'});
    if(G.scen==='hexed'&&A.sc.crosses.length!==B.sc.crosses.length)ch.push({t:`Crosses: ${A.sc.crosses.length} → ${B.sc.crosses.length} of ${crossAll()}`,c:'good'})
  return ch}
// why life and food went down on day r, read from the log: {hurt:{name:['no shelter ×2',...]}, food:['eaten 2','spoiled 1',...]}
function dayWhy(r){const hurt={};const cnt={};
  for(const l of G.log.slice().reverse()){if(l.r!==r)continue;let m=/^(.+?) takes (\d+) wounds? \((.+)\)\./.exec(l.t);
    if(m){const k=m[1]+'|'+m[3];cnt[k]=(cnt[k]||0)+(+m[2]);continue}
    m=/^ (.+?) dies \((.+)\)/.exec(l.t);if(m){const k=m[1]+'|'+m[2];cnt[k]=(cnt[k]||0)+1;continue}}
  for(const k in cnt){const [nm,w]=k.split('|');(hurt[nm]=hurt[nm]||[]).push(`${w}${cnt[k]>1?' ×'+cnt[k]:''}`)}
  return {hurt,food}}
// who lost mind and why, read from the log: {by:{name:{why:n}},all:{why:n}}
function mindWhy(keep){const by={},all={};for(const l of G.log){const m=keep(l)&&/^(.+?) loses (\d+) mind(?: \((.+)\))?\./.exec(l.t);if(!m)continue;const w=m[3]||'a card',o=by[m[1]]=by[m[1]]||{};o[w]=(o[w]||0)+(+m[2]);all[w]=(all[w]||0)+(+m[2])}return {by,all}}
// ---------- the ending, by its cause ----------
const DEATH_LINE={hunger:'wasted away from hunger','sleeping in the open':'caught a deadly chill sleeping in the open','soaked and cold':'never got dry again','the cold':'froze in the night','low morale':'lost the will to go on','not enough determination':'lost the will to go on','a mishap':'was hurt once too often at work','no palisade left':'was crushed when the storm tore through the camp','hungry animals':'was mauled by hungry animals','fever':'burned up with fever'};
function endLine(){const fs=(FL().scen||{})[G.scen]||{};if(!G.over)return '';if(G.over.win)return fs.win||'';const w=G.over.why;
  if(/died\.$/.test(w)){const m=G.log.map(l=>/ (.+) dies(?: \(([^)]*)\))?/.exec(l.t)).find(Boolean);const who=m?m[1]:w.replace(/ died\.$/,'');const why=m&&m[2]||'';
    const how=DEATH_LINE[why]||(BEASTS.some(b=>b.n===why)?`was killed by the ${why}`:why?`died (${why})`:'died of their wounds');
    return `${who} ${how}. We bury our friend above the tide line. Without them the rest of us cannot hold out, and the journal ends here.`}
  if(/cut off/.test(w))return 'The ground gives way beneath the camp. Everything we built slides into the dark, and the journal ends here.';
  if(/Time ran out/.test(w))return G.scen==='marooned'?(has('fire')?`The last day passes. The pile never reached the top (${G.sc.pile} of ${pileAll()}), and the ships sailed by without seeing us.`:`The last day passes. Without a fire nobody saw our pile (${G.sc.pile} of ${pileAll()}), and the ships sailed by.`):fs.lose||'';
  return fs.lose||''}
