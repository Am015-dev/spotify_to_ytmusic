// ---------- computer castaways: choices, camp moves and the day's plan ----------
// rough worth of an op list for the team (positive = good)
function opsValue(list){let v=0;const np=Math.max(1,living().length);for(const op of list||[]){const [k,a,b]=op;switch(k){
  case 'res':v+=(a==='wood'?1:a==='fur'?1:a==='pfood'?1.5:1.2)*b;break;case 'resPer':v+=np;break;case 'lose':v-=1.2*b;break;case 'loseAllRes':v-=G.res.food+G.res.wood+G.res.fur;break;
  case 'wound':v-=3*b*(a==='all'?np:1);break;case 'det':v+=.5*(b||0)*(a==='all'?np:1);break;case 'ldet':v-=.7*b*(a==='all'?np:1);break;case 'ldetAll':v-=2;break;
  case 'heal':v+=1.5*b;break;case 'morale':v+=2*a;break;case 'roof':case 'pal':case 'weapon':v+=2*a;break;case 'roofOrPal':v+=2*a;break;case 'halfRoofOrPal':v-=Math.max(1,G.camp.roof/2);break;
  case 'wx':v-=2.5;break;case 'actTok':v-=1;break;case 'beastStr':v-=1;break;case 'nightFood':v-=2*np;break;case 'nightWound':v-=3*np;break;case 'prod':v-=2;break;
  case 'discardInv':v-=.4*a;break;case 'drawInv':case 'pickInv':v+=1;break;case 'loseItem':v-=4;break;case 'buildFree':v+=4;break;case 'mystery':v+=.5;break;case 'disc':v+=1.2*a;break;
  case 'fight':v-=3*Math.max(0,(a.str||0)-G.weapon)-(a.wl||0)*2-(a.pal||0)*2-(living().length>1?0:1);v+=(a.food||0)+(a.fur||0);break;
  case 'exhaustClosest':case 'exhaustAdj':case 'exhaustTileAdj':case 'coverTerr':v-=2;break;case 'inaccessAdj':v-=4;break;case 'moveCamp':v-=4;break;case 'flushThreats':v-=5;break;
  case 'spWound':v-=2.5;break;case 'keep':v+=2;break;case 'keepPawn':v+=3;break;case 'passFirst':break;case 'pick':v+=Math.max(...a.map(opsValue));break;
  case 'ifItem':v+=opsValue(has(a)?b:op[3]);break;case 'ifWeapon':v+=opsValue(G.weapon>=a?b:op[3]);break;case 'pileWood':v+=1.5*a;break;case 'unfog':v+=2*a;break;
  default:v+=xValue(op)}}return v}
function aiChoose(title,opts,c,extra){const seen=aiAsk(opts,c,extra);if(seen!=null)return seen;const kind=extra&&extra.kind;const val=o=>(o.ops?opsValue(o.ops):0);
  const best=f=>{let bi=0,bv=-1e9;opts.forEach((o,i)=>{const v=f(o,i);if(v>bv){bv=v;bi=i}});return bi};
  switch(kind){
  case 'roofpal':{if(extra.sign>0)return best(o=>/Roof/.test(o.l)?(G.camp.roof<=G.camp.pal?2:1):1.5);return best(o=>/oof/.test(o.l)?G.camp.roof-(weatherAhead()?1.5:0):G.camp.pal)}
  case 'inv':return best(o=>{const k=(o.frames&&o.frames[0]&&o.frames[0].key);return invValue(k)});
  case 'loseitem':return best(o=>-invValue(o.frames[0].key)-(G.scen==='settlers'&&G.sc.goals.includes(o.frames[0].key)?20:0));
  case 'aid':return 0;
  case 'first':return /again/.test((opts[1]||{}).l||'')?1:0;
  case 'pen':return food()+G.fut.food>eatersNeed()?1:0;
  case 'lesser':return best(o=>-(o.v||0));
  case 'beast':return best(o=>{const B=BEAST[o.b];return B.food+B.fur-3*Math.max(0,B.str-G.weapon)-B.wl});
  case 'save':return c.det>=4&&G.res.wood<4?0:1;
  case 'mysgo':{const w=c;return w&&lifeN(w)<5?1:0}
  case 'fever':return 0;
  case 'prod':{const n=living().length-food();return best(o=>o.r===(n>0?'food':'wood')?1:0)}
  case 'xbuild':return best(o=>({shelter:20,roof:8,pal:4,weapon:4})[o.key]||invValue(o.key)+3);
  case 'exh':return best((o,i)=>o.frames&&o.frames[0]&&o.frames[0].p!=null?dist(G.camp.pos,o.frames[0].p)+(/wood/.test(o.l)?.5:0):i);
  case 'tile':return best(o=>{const p=o.frames[0].p;return dist(G.camp.pos,p)*2-(tileAt(p)?tileAt(p).src.length:0)});
  case 'ash':case 'chart':case 'mysskip':return 0;
  case 'fog':return best(o=>-fogHarm(o.pos));
  case 'move':return best(o=>{if(!o.frames.length)return 0;const p=o.frames[0].p;if(SC().aiMove){const w=SC().aiMove();if(w!=null)return p===w?1:-1}const t=tileAt(p);return (t.shelter?3:0)+t.src.length-(G.camp.shelter?2:0)});
  case 'boost':{const f=G.stk.length;const m=/strength (\d+) with weapon (\d+)(?: \+(\d+))?/.exec(title);const short=m?(+m[1])-(+m[2])-(+(m[3]||0)):0;const who=c;const danger=who&&(CHARS[who.k].die-who.w)<=short+2;
    if(short>=2||danger){const i=opts.findIndex(o=>/Pistol|Musket|Blade|Dart|Venom|weaker/.test(o.l));if(i>=0)return i;const r=opts.findIndex(o=>/Rage/.test(o.l));if(r>=0&&short>=3)return r;const w=opts.findIndex(o=>/wound/.test(o.l));if(w>=0&&short>=3&&!danger)return w}return opts.length-1}
  case 'dice':{const d=extra.dice;const who=c;let bi=0;opts.forEach((o,i)=>{if(!i)return;if(/success die/.test(o.l)&&!d.s)bi=i;else if(/wound die/.test(o.l)&&d.w&&who&&(CHARS[who.k].die-who.w)<=3&&bi===0)bi=i});const fx=opts.findIndex(o=>o.fix==='s'||o.fix==='w'&&who&&CHARS[who.k].die-who.w<=5);return fx>0?fx:bi}
  case 'adv':{const o0=opsValue(opts[0].ops),o1=opsValue(opts[1].ops)-2;return o1>o0?1:0}
  case 'morale':return c&&c.w>2?1:0;
  case 'camp':return G.morale<1?1:0;
  case 'weather':return opts.length-1;
  case 'nheal':{const hurt=living().filter(x=>x.w>0);if(!hurt.length)return 0;const i=opts.findIndex(o=>/Rum|Cask|Brandy|vegetables|Fireplace|Pot/.test(o.l)&&!(/Pot|Fireplace/.test(o.l)&&G.res.food<1&&!has('cellar')&&G.res.pfood<2));return i>=0?i:(opts.findIndex(o=>/Remedy/.test(o.l)&&hurt.some(x=>CHARS[x.k].die-x.w<=4))>=0?opts.findIndex(o=>/Remedy/.test(o.l)):0)}
  case 'starve':return 0;
  case 'heal':return 0;case 'disc':return best(o=>discValue(o.frames[0].k1));
  case 'tiles':return best(o=>{const n=o.frames[0].n;const t=tileOf(n);return (explored().has(t.terr)?0:3)+t.src.length+(t.shelter?1:0)});
  case 'track':{const k=extra.beast;if(opts.length<2||!BEAST[k])return 0;return BEAST[k].str>G.weapon+1?1:0}
  case 'fortify':return hasShelter()&&G.camp.pal<G.weapon?0:opts.length-1;
  case 'reclaim':return 0;
  default:return best(val)}}
function weatherAhead(){const S=SCENARIOS[G.scen];for(let r=G.round;r<=Math.min(G.rounds,G.round+2);r++)if((wxTab()[r]||[]).length)return true;return false}
// how many clouds the roof should hold in the next rounds
function cloudsAhead(){const S=SCENARIOS[G.scen];let m=0;for(let r=G.round;r<=Math.min(G.rounds,G.round+3);r++){const d=wxTab()[r]||[];let c=0;if(d.includes('rain'))c+=1.5;if(d.includes('snow'))c+=1.7;m=Math.max(m,c)}return m+G.wx.rain+G.wx.snow}
const INV_BASE={glass:5,magnifier:3,mirror:3,hourglass:4,thermometer:1,oillamp:5,telescope:3,glassspear:4,jam:4,home_mountains:3,home_plains:1,home_river:6,home_hills:3,sraft:4,fire:5,knife:7,rope:7,shovel:5,pot:5,medicine:3,map:3,bricks:4,dam:4,snare:9,fireplace:4,shortcut:6,spear:5,basket:5,sack:5,bed:2,belts:3,bow:4,cellar:3,corral:5,diary:3,drums:4,furnace:2,lantern:3,moat:3,pit:3,raft:3,shield:2,sling:3,wall:3,
  hatchet:5,mast:8,cross:10,bell:3,jraft:13,lifeboat:22,ladder:7,skiff:30,ballista:12,canoe:3,fence:3,garden:4};
function invValue(k){if(!k)return 0;let v=(INV_BASE[k]||2)+(goalPath().t.has(k)?6:0);const I=invReq(k)||{};
  // enablers: worth more when other boards cards need them
  for(const b of G.inv.board.concat(Object.keys(SCENARIOS[G.scen].invs||{}))){const J=invReq(b);if(J&&(J.it||[]).includes(k)&&!has(b))v+=['jraft','lifeboat','mast','skiff'].includes(b)?4:1.2}
  if(G.scen==='marooned'&&k==='fire')v+=G.round>=5?10:5;if(G.scen==='settlers'&&G.sc.goals&&G.sc.goals.includes(k))v+=6;if(k==='furnace'&&!Object.values(SCENARIOS[G.scen].wx).some(d=>d.includes('snow')))v=0;
  if(SC().invWorth)v+=SC().invWorth(k)*AIW.goal;
  if(k==='bell')v+=G.map.filter(m=>m.fog).length*1.5;if(['bricks','fire','wall','moat','fence'].includes(k)&&!hasShelter())v-=1;
  if(G.round>G.rounds-2&&!['cross','lifeboat','jraft','mast','fire','skiff'].includes(k)&&!(G.scen==='settlers'&&G.sc.goals&&G.sc.goals.includes(k)))v*=.4;return v}
// what the goal's tools need: every tool in their recipes, and the kinds of land that open them
const goalTool=k=>!SC().invWorth||SC().invWorth(k)>=10||['jraft','lifeboat','skiff','cure','necklace','motor','green','well'].includes(k);
function goalPath(all){const S=G.scen==='marooned'?{}:SCENARIOS[G.scen].invs||{},t=new Set(),l=new Set(),go=k=>{if(t.has(k)||!all&&has(k))return;t.add(k);const I=invReq(k);if(!I)return;if(I.t)l.add(I.t);for(const x of I.it||[])go(x)};for(const k in S)if(all||!has(k)&&goalTool(k))go(k);return {t,l}}
function aiMoveCamp(){if(SC().aiMove)return SC().aiMove();const m=G.map[G.camp.pos];const t=campTile();if(!t)return null;const bad=m.fog||t.src.every((s,i)=>m.exh[i]);if(!bad||G.camp.shelter)return null;
  let best=null,bv=0;for(const p of MAP[G.camp.pos].adj){const u=tileAt(p);if(!campCan(p)||G.map[p].fog)continue;const v=u.src.filter((s,i)=>!G.map[p].exh[i]).length+(u.shelter?2:0);if(v>bv){bv=v;best=p}}return best}
// ---------- the planner ----------
// found by search over simulated games on 22 islands (27 Dec): days survived and progress towards the goal
var AIW=Object.assign({wp:11,ap:6.9,stop:.96,food:15.1,wood:.58,camp:1.65,roof:15.5,hunt:1.44,expl:4,fneed:3.4,wneed:.7,inv:.57,pal:.34,wpn:.28,rest:1.25,resth:1.66,campm:6.9,xneed:.23,xearly:1.2,pile:0,shel:14.4,thr:5.9,sure:2.2,huntw:.77,keep:.7,keepl:.3,shkeep:2.4,brothd:13.4,brothf:.37,pepd:3.3,pepm:4.1,thrd:38,rem:28,spare:12,fire:3.5,roofn:.29,spec:1.84,goal:1.67,cross:1.5},typeof AIWX!=='undefined'?AIWX:{});
// Marooned has its own job values, found by search over simulated games (rules-notes.md, Computer castaways)
const AIWM={wp:0.84,ap:-0.37,stop:0.78,food:3.12,wood:3.06,camp:2.81,roof:8.33,hunt:2.74,expl:5.86,fneed:1.02,wneed:0.68,inv:-0.48,pal:0.54,wpn:0.47,rest:1.55,resth:3.29,campm:3.92,xneed:0.8,xearly:1.24,pile:0.5,shel:12.66,thr:1.39,sure:1.66,huntw:1.59,keep:-0.37,spare:0.49,fire:4.81,roofn:0.71,keepl:-0.2,shkeep:2.4,brothd:3.41,brothf:-0.06,pepd:5.54,pepm:4.19,thrd:2.32,rem:6.33};
// what kind of day a plan leans to: the lookahead compares them (tools, hunt, roof, wood in hand, new land, food)
var AISTYLE=null,AIHINT=0,AITABOO=[],AIBOLD=1;   // AITABOO: jobs this try leaves out. AIBOLD: how much the risk of a job with one pawn counts   // AIHINT: only pawns and wood on the pile, no items or skills (the hint of words.js)
const STYLES=[{},{inv:.6,wpn:1},{hunt:9,huntw:1.2,wpn:1.5,inv:.2},{roof:13,keep:1.2},{keep:9,wood:4},{expl:9,xearly:3},{inv:1.2},{food:7,rest:4}];
const PSUCC={build:4/6,gather:5/6,explore:5/6},PWOUND={build:4/6,gather:1/6,explore:3/6},PADV={build:3/6,gather:3/6,explore:5/6};
function eatersNeed(){const n=living().filter(c=>!c.out).length;return n*(1+G.night.food)+((G.sc&&G.sc.kids)||0)}
function aiCandidates(st){const o=[];const ex=explored();const np=living().length;const r=G.round;
  const add=(type,tgt,v,extra)=>{if(v<=0.2)return;if(!MULTI.includes(type)&&findAct(type,tgt)||manyJob(type,tgt)&&G.plan.acts.filter(a=>a.type===type&&JSON.stringify(a.tgt)===JSON.stringify(tgt)).length>2)return;const why=targetWhy(type,tgt,extra&&extra.alt||0,extra&&extra.forC);if(why)return;o.push(Object.assign({type,tgt,v},extra||{}))};
  // threats
  G.ev.threat.forEach((k,i)=>{if(!k)return;const th=CARD[k].th;const harm=SCENARIOS[G.scen].noThreat?0:-opsValue(CARD[k].te);const rw=opsValue(th.rw||th.rw2||th.rw1||[]);const r0=th.req||{};const alts=r0.alt?r0.alt.length:1;
    for(let al=0;al<alts;al++)add('threat',i,AIW.thr*((i===0?harm+1:harm*.35)+rw*.8)+(k==='crates'?2:0),{alt:al})});
  // camp buildings
  const cl=cloudsAhead();
  if(!hasShelter())add('build',{k:'shelter'},r<=2?AIW.shel:AIW.shel+3);
  else{if(G.camp.roof<Math.ceil(cl))add('build',{k:'roof'},weatherAhead()?AIW.roof-G.camp.roof+AIW.roofn*(Math.ceil(cl)-G.camp.roof):4);else add('build',{k:'roof'},1.2);
    add('build',{k:'pal'},(SC().palWorth?SC().palWorth():G.camp.pal<1?SC().wantPal?9:3:G.camp.pal<2?2:1)*AIW.pal)}
  add('build',{k:'weapon'},(G.weapon<2?4:G.weapon<4?2.2:1)*AIW.wpn+(SC().weaponWorth?SC().weaponWorth():0));
  for(const k of new Set(G.inv.board.concat(Object.keys(SCENARIOS[G.scen].invs||{})).concat(Object.keys(INVENTIONS).filter(x=>INVENTIONS[x].kind==='personal'||INVENTIONS[x].kind==='home'&&X('homes'))))){if(has(k)&&!(invReq(k)||{}).multi)continue;if(k==='cross')continue;
    const own=isOwn(k)?G.chars.find(c=>c.k===INVENTIONS[k].owner&&!c.dead):null;if(isOwn(k)&&!own)continue;add('build',{k},invValue(k)*(k==='fire'&&G.scen==='marooned'?1:AIW.inv)+(k==='fire'&&G.scen==='marooned'?AIW.fire:0),{forC:own||undefined,owner:own?own.i:null})}
  if(G.scen==='hexed'){for(const m of G.map){if(tileAt(m.id)&&!G.sc.crosses.includes(m.id)&&(!SC().ring||SC().ring().includes(m.id)))add('build',{k:'cross',cross:m.id},((SC().ring?14:10)-(m.fog?2:0)+(G.round>6?4:0))*AIW.cross)}}
  // gathering
  const rainNow=(wxTab()[G.round]||[]).filter(d=>d!=='animals').length*1.5+G.wx.rain+G.wx.snow;const soak=SC().clouds?0:Math.max(0,Math.round(rainNow)-G.camp.roof);
  const fneed=Math.max(0,eatersNeed()+soak+(SC().foodNeed?SC().foodNeed():0)-st.food);
  const wdef=(hasShelter()?0:2)+Math.max(0,Math.ceil(cl)-G.camp.roof)*2+soak+((wxTab()[G.round]||[]).includes('snow')?2:0)+(G.scen==='marooned'&&G.sc.pile<pileAll()?2:0)+(G.scen==='hexed'?2:0)+(SC().woodNeed?SC().woodNeed():0)-st.wood;
  for(const m of G.map){const t=tileAt(m.id);if(!t||m.id===G.camp.pos&&!(G.dark&&G.trap))continue;for(const s of srcs(m.id)){if(s.ex||m.id===G.camp.pos&&!trapShut(s.s))continue;const d=dist(G.camp.pos,m.id);const pen=d>=2?1.5:0;
    if(G.dark&&trapShut(s.s)){if(!s.ex)add('gather',{pos:m.id,i:s.i},16-pen);continue}if(RAW[s.s])add('gather',{pos:m.id,i:s.i},dRaw(s.s)-pen*.5);else if(s.s==='wood')add('gather',{pos:m.id,i:s.i},AIW.wood+Math.max(0,Math.min(4,wdef))*AIW.wneed+pileNeed()*AIW.pile-pen*.5);
    else add('gather',{pos:m.id,i:s.i},(fneed>0?AIW.food+AIW.fneed*fneed:has('cellar')?1.5:.6)-pen*.5)}}
  // arranging the camp lifts morale (and every point of morale is determination each round)
  const campN=G.plan.acts.filter(a=>a.type==='camp').length;
  if(actNeed({type:'camp'}).need===1)add('camp',null,AIW.camp+Math.max(0,1-G.morale-campN)*AIW.campm+(living().some(c=>c.det<2)&&!campN?1:0));
  for(const c of living())if(!c.npc&&c.w>=CHARS[c.k].die*.4&&!G.plan.acts.some(a=>a.type==='rest'&&a.pw.some(p=>pawnInfo(p)&&pawnInfo(p).c===c.i)))add('rest',null,AIW.rest+c.w/CHARS[c.k].die*AIW.resth,{owner:c.i})
  // exploring
  if(G.dark&&G.mw<5&&!findAct('build',{k:'mspear'}))add('build',{k:'mspear'},5);if(G.dark&&G.res.paint<2)add('build',{k:'wpaint'},2.4);if(G.dark&&G.res.amulet<1)add('build',{k:'charm'},2);
  const need=new Set();for(const k of G.inv.board.concat(Object.keys(SCENARIOS[G.scen].invs||{})))if(!has(k)){const I=invReq(k);if(I&&I.t&&!ex.has(I.t))need.add(I.t)}
  const gl=[...goalPath().l].filter(t=>!ex.has(t)).length,look=gl?8+2*gl:0;
  if(G.tileDeck.length)for(const m of MAP){if(G.map[m.id].tile!=null)continue;if(!m.adj.some(p=>tileAt(p))&&!(SC().reach&&SC().reach(m.id)))continue;add('explore',m.id,look+(need.size?AIW.expl+need.size*AIW.xneed:2)+(r<=3?AIW.xearly:0)+(G.scen==='hexed'?1.2:0)+(SC().exploreWorth?SC().exploreWorth(m.id):0)-(G.round>G.rounds-2?2:0))}
  // hunting
  if(G.hunt.length){const short=Math.max(0,4-G.weapon);add('hunt',null,AIW.hunt-short*AIW.huntw+(G.res.fur<2?1:0))}
  // scenario actions
  for(const k in SPECS()){const v={temple:6,ada:18,reclaim:1.5}[k]||(SPEC(k).worth?SPEC(k).worth():3)*AIW.spec;add('special',k,v,SPEC(k).nat&&natC()?{owner:natC().i}:undefined)}
  // what this story wants done today, whatever else is going on
  if(SC().aiJobs)for(const [t,g,v] of SC().aiJobs()){const c=o.find(c=>c.type===t&&JSON.stringify(c.tgt)===JSON.stringify(g));if(c)c.v=Math.max(c.v,v);else add(t,g,v)}
  if(G.kept.m_tmap)add('tmap',null,4);
  return o}
// Marooned: wood a day that the signal pile still needs beyond what the camp makes
// wood that tonight's sky is expected to take: clouds over the roof, and one for the fire per snow cloud
function stormTonight(){const d=wxTab()[G.round]||[],sn=G.wx.snow+(d.includes('snow')?1.2:0)+(d.includes('rain')?.17:0),rn=G.wx.rain+(d.includes('rain')?1.2:0)+(d.includes('snow')?.33:0);return sn+Math.max(0,sn+rn-G.camp.roof)}
function pileNeed(){if(G.scen!=='marooned')return 0;const left=pileAll()-G.sc.pile,days=Math.max(1,G.rounds-G.round);return Math.max(0,left/days-.5)}
function aiPawnPool(forChars){const placed=placedIds();return allPawns().filter(p=>!placed.has(p.id)&&(p.c==null?(typeof helperAI!=='function'||helperAI()):forChars.includes(p.c)))}
function aiPlan(forChars){const kw=Object.assign({},AIW);if(G.scen==='marooned')Object.assign(AIW,AIWM);if(AISTYLE!=null){Object.assign(AIW,STYLES[AISTYLE%STYLES.length]);if(AISTYLE%2)AIW.wp*=2.5}AIW.wp*=AIBOLD;AIW.ap*=AIBOLD;AIW.sure*=AIBOLD;
  try{aiPlan1(forChars)}finally{Object.assign(AIW,kw)}}
function aiPlan1(forChars){if(!planOpen())return;forChars=forChars||G.chars.filter(c=>!c.dead).map(c=>c.i);
  for(const c of forChars.map(P))if(c.npc){const pid='c'+c.i+'_0';if(!placedIds().has(pid))place(pid,'rest',null)}
  // hard rule: a castaway close to death rests before anything else
  for(const c of forChars.map(P))if(c&&!c.dead&&!c.npc&&!c.out&&CHARS[c.k].die-c.w<=3&&!G.plan.acts.some(a=>a.type==='rest'&&a.pw.some(p=>{const q=pawnInfo(p);return q&&q.c===c.i}))){const p=aiPawnPool(forChars).find(p=>p.c===c.i);if(p)place(p.id,'rest',null)}
  aiPrePlan(forChars);if(!planOpen())return;
  const st={food:food(),wood:G.res.wood};let guard=0;const bad=new Set(AITABOO);
  while(guard++<30){const pool=aiPawnPool(forChars);const chars=pool.filter(p=>p.c!=null&&!P(p.c).npc);if(!chars.length)break;
    const cands=aiCandidates(st).map(c=>AIW.noise?Object.assign(c,{v:c.v*Math.exp((Math.random()*2-1)*AIW.noise)}):c).filter(c=>!bad.has(c.type+JSON.stringify(c.tgt)));let best=null,bs=-1;
    for(const cd of cands){const probe={id:-9,type:cd.type,tgt:cd.tgt,alt:cd.alt||0,pw:[],pay:'wood'};const n=actNeed(probe);
      // affordability
      if(cd.type==='build'&&['shelter','roof','pal'].includes(cd.tgt.k)){if(!afford(probe)){probe.pay='fur';if(!afford(probe))continue}cd.pay=probe.pay}else if(!afford(probe))continue;
      const dt=dtype(probe);const typed=pool.filter(p=>p.x&&(p.t.includes(cd.type)||p.t.includes(actKind(cd)))).length+(pool.some(p=>p.f)?1:0);
      const opts=[{k:n.max,sure:true}];if(n.roll&&n.max>n.need)opts.push({k:n.need,sure:false});
      for(const op of opts){const helpers=Math.min(typed,op.k-1);const cp=op.k-helpers;if(cp>chars.length)continue;
        let ev=cd.v;if(!op.sure&&dt){ev=cd.v*PSUCC[dt]-PWOUND[dt]*AIW.wp-PADV[dt]*AIW.ap+(1-PSUCC[dt])*AIW.sure}
        const cost=cp+helpers*.25;const sc=ev/cost;if(sc>bs){bs=sc;best={cd,k:op.k,cp,helpers}}}}
    if(!best||bs<AIW.stop)break;
    // assign pawns: the leader first (owner for a personal invention), then helpers
    const cd=best.cd;const life=p=>CHARS[P(p.c).k].die-P(p.c).w;const leadP=cd.owner!=null?chars.find(p=>p.c===cd.owner):chars.slice().sort((a,b)=>best.k<actNeed({type:cd.type,tgt:cd.tgt,alt:cd.alt||0,pw:[]}).max?life(b)-life(a):isAttack(cd)?life(b)-life(a):(P(a.c).det-P(b.c).det)||(life(b)-life(a)))[0];
    if(!leadP){bad.add(cd.type+JSON.stringify(cd.tgt));continue}let err=place(leadP.id,cd.type,cd.tgt,cd.alt,cd.pay);if(err){if(globalThis.AIDBG)console.log('fail',cd.type,JSON.stringify(cd.tgt),err);bad.add(cd.type+JSON.stringify(cd.tgt));continue}
    const act=G.plan.acts.find(x=>x.id===UI.lastAct);let left=best.k-1;const addTo=pid=>{const why=pawnWhy(pid,act);if(why)return why;const p=pawnInfo(pid);if(p.c!=null)act.pw.unshift(pid);else act.pw.push(pid);return null};
    for(const p of aiPawnPool(forChars).filter(p=>p.x&&(p.t.includes(cd.type)||p.t.includes(actKind(cd)))))if(left>0&&!addTo(p.id))left--;
    if(left>0){const f=aiPawnPool(forChars).find(p=>p.f);if(f&&!addTo(f.id))left--}
    for(const p of aiPawnPool(forChars).filter(p=>p.c!=null&&!P(p.c).npc).sort((a,b)=>(a.c===leadP.c?-1:1)))if(left>0&&!addTo(p.id))left--;
    if(planProblems().some(x=>x.startsWith(actLabel(act))&&!/still has/.test(x))){if(globalThis.AIDBG)console.log('prob',planProblems());for(const pid of act.pw.slice())unplace(pid);bad.add(cd.type+JSON.stringify(cd.tgt));continue}
    if(cd.type==='gather'){const s=srcs(cd.tgt.pos).find(x=>x.i===cd.tgt.i);if(s&&RAW[s.s]);else if(s&&s.s==='wood')st.wood++;else st.food+=1}
    if(cd.type==='hunt')st.food+=2;
    if(cd.type==='build'||cd.type==='threat'){const k2=actCost(act);st.wood-=k2.wood}}
  // Friday alone takes a gamble on a gather (a "?" only costs him a wound)
  for(const fr of aiPawnPool(forChars).filter(p=>p.f))if(fr.f===2?XCREW[G.crew.k].die-G.crew.w>1:G.fri.w<FRIDAY.die-1){const c2=aiCandidates(st).filter(c=>c.type==='gather'&&!findAct(c.type,c.tgt)&&actNeed({type:'gather',tgt:c.tgt,pw:[]}).need===1).sort((a,b)=>b.v-a.v)[0];if(c2)place(fr.id,'gather',c2.tgt)}
  // leftover character pawns: rest when hurt, otherwise arrange the camp
  for(const p of aiPawnPool(forChars).filter(p=>p.c!=null)){const c=P(p.c);const hurt=c.w>0&&(c.w>=CHARS[c.k].die*.35||G.round>=G.rounds-1);const campOk=actNeed({type:'camp'}).need===1;if(!place(p.id,hurt||!campOk?'rest':'camp',null))continue;if(campOk&&!place(p.id,'camp',null))continue;if(!place(p.id,'rest',null))continue;const w=whereGo(p.id);if(w)place(p.id,...w)}
  // a helper who found nothing to do tidies the camp, or rests
  for(const p of aiPawnPool(forChars).filter(p=>p.f))if(actNeed({type:'camp'}).need!==1||place(p.id,'camp',null))place(p.id,'rest',null);
  // spare helpers raise dice actions to sure success
  for(const p of aiPawnPool(forChars).filter(p=>p.c==null))for(const a of G.plan.acts){const n=actNeed(a);if(n.roll&&a.pw.length<n.max&&!pawnWhy(p.id,a)){a.pw.push(p.id);break}}
  // a job left with too few pawns gets a free one, or is given up
  for(let n=0;n<3;n++){for(const a of G.plan.acts.slice()){for(const p of aiPawnPool(forChars))if(a.pw.length<actNeed(a).need&&!pawnWhy(p.id,a))a.pw.push(p.id);if(a.pw.length<actNeed(a).need&&a.pw.every(q=>{const o=pawnInfo(q);return o&&(o.c==null||forChars.includes(o.c))}))for(const q of a.pw.slice())unplace(q)}
    for(const p of aiPawnPool(forChars).filter(p=>p.c!=null)){const w=whereGo(p.id);if(w)place(p.id,...w)}}
  if(SC().aiMend)SC().aiMend(forChars);
  if(!AIHINT&&G.plan.acts.some(a=>a.type==='build')&&living().some(c=>forChars.includes(c.i)&&c.k==='carpenter'&&!skillWhy(c.i,'thrifty')&&(c.det>=AIW.thrd||AIWILD&&!c.human&&Math.random()<.5)))useSkill(living().find(c=>c.k==='carpenter').i,'thrifty')}
// cheap boosts before planning: tokens, items, skills, the signal pile
function aiPrePlan(forChars){if(!AIHINT)aiBoosts(forChars);if(planOpen())aiPile()}
function aiBoosts(forChars){if(G.dark){dBoosts(forChars);if(!planOpen())return}const hum=forChars.some(i=>P(i)&&P(i).human);for(let i=G.own.length-1;i>=0&&!hum;i--){const k=G.own[i]&&G.own[i].k;if(!k||k==='leaves')continue;
    if(G.chars.some(c=>c.human)&&(k==='treasure'||DISCS[k].sc!=null&&/choose|orderTiles|unfog|unexhaust|buildFree/.test(JSON.stringify(SCENARIOS[G.scen].finds[DISCS[k].sc].ops||''))))continue;   // the question would go to a person: leave the find to them
    if(XDISC[k]&&(XDISC[k].asks&&G.chars.some(c=>c.human)||XDISC[k].ai&&!XDISC[k].why()&&!XDISC[k].ai()))continue;
    if(!discWhy(i))discUse(i);if(!planOpen())return}
  if(!hum&&G.kept.m_amulet&&markersOn()[0]&&markersOn()[0].v>=5){useKept('m_amulet');if(!planOpen())return}
  for(const it of G.items.slice()){if(it.k==='biscuits'&&food()<eatersNeed())useItem('biscuits');if(it.k==='bottle')useItem('bottle');if(it.k==='pipe')useItem('pipe');if(it.k==='stormglass'&&!G.wxEarly&&(wxTab()[G.round]||[]).length)useItem('stormglass')}
  for(const c of living().filter(c=>forChars.includes(c.i)&&!c.npc)){const tr=[['peptalk',()=>G.morale<AIW.pepm&&c.det>=AIW.pepd],['broth',()=>c.det>=AIW.brothd&&food()<eatersNeed()+AIW.brothf],['remedy',()=>living().some(x=>x.w>=AIW.rem)&&c.det>=3],['keeneye',()=>c.det>=6],['fortify',()=>c.det>=5],['drive',()=>c.det>=7&&G.weapon>=4],['idea',()=>c.det>=6&&G.inv.deck.length],...(G.x?XSKILL_AI.map(([k,f])=>[k,()=>f(c)]):[]),...(c.tr==='elder'?[['elder',()=>G.round>4]]:[])];
    // for a human castaway ( Suggest) only skills that need no answer: a question would stop the plan half-made
    if(AIWILD&&!c.human)for(const k of PLANSKILLS)if(k!=='thrifty'&&!tr.some(t=>t[0]===k))tr.push([k,()=>0]);
    for(const [k,f] of tr)if(!skillWhy(c.i,k)&&(AIWILD?Math.random()<AIWILD:f())&&!(c.human&&['dig','nerd','idea','keeneye','recon','track','fortify','remedy'].includes(k))){useSkill(c.i,k);if(!planOpen())return}}}
function aiPile(){if(G.scen==='marooned'){const room=SCEN.marooned.pileRoom();const spare=Math.floor(G.res.wood-(hasShelter()?0:AIW.shkeep)-(G.round>=G.rounds-1?AIW.keepl:AIW.keep)*stormTonight());const stagesLeft=pileCum().length-pileCum().filter(c=>c<=G.sc.pile).length;const late=(10-G.round)<=stagesLeft;if(room&&spare>0&&(late||spare>=AIW.spare))pileAdd(Math.min(room,spare))}}
// ---------- driving the computer ----------
let aiTimer=null;
function allAI(){return !G.chars.some(c=>hum(c)&&!c.dead)}
function schedule(){if(aiTimer||!G||G.over||UI.pause||typeof GXR!=='undefined'&&GXR.isOpen())return;if(typeof isClient==='function'&&isClient())return;if(G.q)return;if(typeof storyActive==='function'&&storyActive())return;if(G.phase!=='plan')return;
  const ai=G.chars.filter(c=>!hum(c)&&!c.dead&&!c.npc).map(c=>c.i);const need=ai.filter(i=>allPawns().some(p=>p.c===i&&!placedIds().has(p.id)));
  if(need.length||allAI()){aiTimer=setTimeout(()=>{aiTimer=null;aiStep()},Math.max(0,AIDELAY/(UI.speed||1)))}}
function aiStep(){if(!G||G.over||!planOpen()||typeof GXR!=='undefined'&&GXR.isOpen())return;if(typeof isClient==='function'&&isClient())return;const ai=G.chars.filter(c=>!hum(c)&&!c.dead).map(c=>c.i);
  if(allAI())aiPlanBest(ai);else{const need=ai.filter(i=>allPawns().some(p=>p.c===i&&!placedIds().has(p.id)));if(need.length){const before=placedIds(),mark=G.logN;aiPlanBest(need.concat(G.chars.filter(c=>c.npc).map(c=>c.i)));if(typeof mateNews==='function')mateNews(before,mark,need)}}
  if(allAI()&&planOpen()){const e=startActions();if(e){console.error('AI plan invalid: '+e);clearPlan();for(const c of living())for(const p of allPawns().filter(p=>p.c===c.i))place(p.id,c.w?'rest':'camp',null);startActions()}}refresh()}

// ---------- lookahead: try several plans, play each out to the next dawn a few times on reshuffled decks, keep the best ----------
var AIPLANS=40,AISIMS=6,AIHOR=1;
// Marooned: the chance to win from this dawn, learned from about 12,000 simulated games (one row of weights per day, 2 to 12)
function dawnFacts(g){const lf=g.chars.filter(c=>!c.npc).map(c=>CHARS[c.k].die-c.w),mn=Math.min(...lf),sm=lf.reduce((a,b)=>a+b,0)/lf.length;const t=g.map.map(m=>m.tile!=null&&!m.down?TILES.find(x=>x.no===m.tile):null);let sw=0,sf=0;t.forEach((x,p)=>{if(!x||p===g.camp.pos||dist(g.camp.pos,p)>1)return;x.src.forEach((s,i)=>{if(!g.map[p].exh[i])s==='wood'?sw++:sf++})});
 const terr=new Set(t.filter(Boolean).map(x=>x.terr)),camp=t[g.camp.pos],sh=g.camp.shelter||!!(camp&&camp.shelter),b=g.inv.built,th=k=>k?-opsValue(CARD[k].te):0;
 return [mn,Math.min(mn,4),sm,Math.min(g.res.food+g.res.pfood,6),g.res.pfood,Math.min(g.res.wood,8),Math.min(g.res.fur,4),sh?1:0,Math.min(g.camp.roof,4),Math.min(g.camp.roof,2),Math.min(g.camp.pal,3),Math.min(g.weapon,4),g.sc.pile/pileAll(),g.sc.pile>=pileAll()?1:0,b.fire?1:0,terr.has('mountains')?1:0,terr.size,Math.min(sw,3),Math.min(sf,3),g.morale,Math.min(lf.length,2)&&g.chars.reduce((s,c)=>s+Math.min(c.det,6),0)/2,Math.min(g.hunt.length,3),b.snare||b.corral?1:0,b.shovel?1:0,b.rope?1:0,b.knife?1:0,Object.keys(b).length,g.items.length,g.fri&&!g.fri.dead?1:0,th(g.ev.threat[0]),th(g.ev.threat[1]),b.cellar||g.kept.m_boxes?1:0,g.map[g.camp.pos].exh[0]||g.map[g.camp.pos].exh[1]?1:0,b.fireplace||b.pot?1:0]}
const DAWN=[[0.09,0.1,0.23,0.17,0.23,0.21,0.2,0.35,0.34,0.34,-0.02,0.23,0.78,0.0,-0.14,-0.04,-0.01,0.17,-0.05,0.13,-0.02,-0.06,0.17,-0.24,0.07,0.28,0.07,0.22,0.0,-0.05,-0.06,0.08,-1.22,0.04,-8.26],[0.08,0.24,0.27,0.19,0.3,0.2,0.24,0.4,0.27,0.27,0.03,0.18,1.77,0.0,-0.24,0.19,0.03,0.29,-0.01,0.1,0.03,-0.06,0.31,-0.2,0.03,0.51,0.08,0.2,0.03,-0.07,-0.04,0.04,-1.37,0.04,-9.95],[0.08,0.23,0.26,0.21,0.26,0.24,0.26,0.53,0.31,0.28,0.13,0.18,2.31,0.0,-0.18,0.32,0.06,0.38,0.03,0.06,0.08,-0.03,0.31,-0.16,-0.08,0.25,0.12,0.14,-0.02,-0.06,-0.03,-0.0,-1.37,-0.01,-11.06],[0.1,0.32,0.22,0.21,0.2,0.31,0.28,0.71,0.41,0.34,0.19,0.19,3.23,0.0,-0.02,0.27,0.08,0.4,0.0,0.04,0.15,-0.0,0.22,-0.15,-0.16,0.13,0.13,0.11,-0.42,-0.05,-0.01,-0.02,-1.24,-0.07,-12.19],[0.11,0.42,0.19,0.23,0.22,0.36,0.26,0.42,0.53,0.4,0.22,0.18,4.12,0.12,0.02,0.34,0.05,0.38,-0.01,0.06,0.14,0.0,0.17,-0.15,-0.12,0.01,0.07,0.14,-0.41,-0.02,-0.04,-0.06,-1.12,0.05,-13.14],[0.1,0.4,0.16,0.25,0.21,0.39,0.22,0.17,0.68,0.53,0.2,0.17,5.19,0.28,0.1,0.42,0.04,0.33,-0.0,0.1,0.13,0.01,0.05,-0.18,-0.13,-0.01,0.08,0.1,-0.18,-0.03,-0.06,-0.07,-1.0,0.14,-13.99],[0.05,0.48,0.15,0.17,0.17,0.44,0.15,0.07,0.67,0.64,0.15,0.11,6.36,0.17,0.13,0.58,0.05,0.3,-0.0,0.14,0.09,0.0,0.03,-0.16,-0.2,-0.08,0.14,0.09,0.07,-0.05,-0.06,-0.12,-0.8,0.13,-14.71],[0.04,0.36,0.13,0.13,-0.09,0.53,0.1,0.03,0.57,0.34,0.09,0.05,7.21,0.64,0.24,0.78,0.03,0.23,-0.02,0.07,0.13,-0.01,0.04,0.06,-0.21,-0.09,0.16,0.08,0.39,-0.07,-0.06,-0.11,-0.57,0.09,-14.01],[0.03,0.23,0.09,0.09,-0.11,0.59,0.12,0.04,0.42,0.04,0.01,0.0,7.77,1.5,0.56,1.01,0.06,0.2,-0.01,0.04,0.09,-0.02,0.19,0.09,-0.22,-0.05,0.12,0.08,0.23,-0.07,-0.02,-0.09,-0.43,0.01,-12.97],[0.04,0.16,0.04,0.06,-0.12,0.56,0.12,0.08,0.23,0.23,-0.09,-0.03,6.98,0.91,0.65,1.04,0.09,0.18,0.02,0.0,0.05,-0.06,0.24,-0.02,-0.2,0.0,0.08,0.09,0.41,-0.02,0.02,-0.13,-0.34,-0.04,-12.15],[0.02,0.1,0.01,-0.0,-0.11,0.49,0.1,0.01,0.1,0.36,-0.16,-0.06,4.79,-0.26,0.28,0.58,0.1,0.15,-0.06,-0.05,0.03,-0.11,0.26,-0.17,-0.17,0.06,0.04,0.09,0.24,0.03,0.01,-0.05,-0.22,0.03,-8.9]];
function dawnScore(g){if(g.over)return g.over.win?1:-.02+g.round*.001;const w=DAWN[Math.min(12,Math.max(2,g.round))-2],f=dawnFacts(g);let s=w[f.length];for(let i=0;i<f.length;i++)s+=w[i]*f[i];return 1/(1+Math.exp(-s))}
// a stop of the journey with its own goal: how much of it is done (so partner and hint work for the goal, not for the whole island)
function goalScore(){const p=G.cmp&&campParts();return p?p.reduce((s,[,have,need])=>s+60*Math.min(1,have/(need===true?1:need)),0):0}
function stateScore0(g){const cg=g.cmp&&g.cmp.goal&&g.cmp.goal.type==='custom';if(g.scen==='marooned'&&!cg)return dawnScore(g);if(g.over)return g.over.win?5000:-5000+g.round*60;let s=0;const S=SCENARIOS[g.scen];
  for(const c of g.chars){if(c.dead)continue;const life=CHARS[c.k].die-c.w;s+=life*3-(life<=3?(4-life)*12:0)+Math.min(c.det,8)*.4}
  if(g.fri&&!g.fri.dead)s+=3;s+=g.morale*2.5;s+=(g.res.food+g.res.pfood*1.3)*1.2+g.res.wood*1.3+g.res.fur*1.1;
  const shel=g.camp.shelter||!!((tileOf(g.map[g.camp.pos].tile)||{}).shelter);s+=shel?15:0;s+=Math.min(g.camp.roof,4)*4+Math.min(g.camp.pal,3)*1.5+Math.min(g.weapon,5)*2;
  for(const k in g.inv.built)s+=(INV_BASE[k]||2)*.8;s+=g.map.filter(m=>m.tile!=null&&!m.down).length*1.2;
  if(g.scen==='marooned')s+=g.sc.pile*2.5+(g.inv.built.fire?15:0);
  if(g.scen==='hexed')s+=g.sc.crosses.length*25-g.map.filter(m=>m.fog).length*2;
  if(g.scen==='stranded')s+=(g.sc.rescued?70:0)+(g.inv.built.jraft?20:0)+(g.inv.built.lifeboat?40:0)+(g.inv.built.rope?5:0)+(g.inv.built.knife?4:0)-(g.sc.rescued?0:g.sc.ada*2);
  s+=dScore(g);if(SCEN[g.scen].score)s+=SCEN[g.scen].score(g);
  if(g.scen==='settlers')s+=g.sc.goals.filter(k=>g.inv.built[k]).length*8-(g.sc.kids||0)*2;
  if(cg&&g===G)s+=goalScore();
  return s}
// life, stores and walls count less when few days are left, the goal always counts, and what opens the goal's tools counts too
const goalOf=g=>(SCEN[g.scen].score?SCEN[g.scen].score(g):0)+(g.scen==='hexed'?g.sc.crosses.length*25:0)+(g.scen==='stranded'?(g.sc.rescued?70:0)+(g.inv.built.jraft?20:0)+(g.inv.built.lifeboat?40:0):0);
function stateScore(g){if(g.over||g.scen==='marooned')return stateScore0(g);const go=goalOf(g),f=Math.min(1,.15+Math.max(0,g.rounds-g.round)/6);let s=stateScore0(g)-go,l=0;
  for(const c of g.chars)if(!c.dead){const n=CHARS[c.k].die-c.w;s-=n*3-(n<=3?(4-n)*12:0);l+=n*5*f;for(let j=0;j<n;j++)l+=25*Math.exp(-j/3)}
  const p=goalPath(1),ex=explored();for(const k of p.t)if(g.inv.built[k]&&INVENTIONS[k])l+=16;for(const t of p.l)if(ex.has(t))l+=14;return s*f+l+go*1.5}
// what today's plan is worth so far (the planner's own job values, scaled by the odds of a dice job): a half-staffed job is wasted pawns
function planValue(){if(!G||G.over||G.phase!=='plan'||!G.plan)return 0;let t=0;const st={food:food(),wood:G.res.wood};
  for(const a of G.plan.acts.slice()){const n=actNeed(a),k=a.pw.length;if(k<n.need){t-=1.5*k;continue}
    const i=G.plan.acts.indexOf(a);G.plan.acts.splice(i,1);let v=0;
    try{const key=JSON.stringify(a.tgt);const c=aiCandidates(st).find(c=>c.type===a.type&&JSON.stringify(c.tgt)===key&&(c.alt||0)===(a.alt||0));v=c?c.v:(a.type==='rest'||a.type==='camp'?.5:.2)}catch(e){v=0}finally{G.plan.acts.splice(i,0,a)}
    const dt=dtype(a);if(n.roll&&k<n.max&&PSUCC[dt])v=v*PSUCC[dt]-PWOUND[dt]*AIW.wp-PADV[dt]*AIW.ap+(1-PSUCC[dt])*AIW.sure;
    t+=v-(k-n.max>0?k-n.max:0)}
  return t}
// ---------- the chance to win from this dawn, learned from simulated games on every island (ai-learn.js, ai-fit.py): V = shared facts through a small net + this island's own facts ----------
// facts every island shares: life, stores, camp, what threatens, what is built, land near the camp, days and weather left
function dawnShared(g){const st=(v,...a)=>a.map(x=>v>=x?1:0),lf=[],dt=[];for(const c of g.chars)if(!c.dead&&!c.npc&&!c.nat){lf.push(CHARS[c.k].die-c.w);dt.push(c.det)}lf.sort((a,b)=>a-b);const n=lf.length||1,mn=lf[0]||0,nx=lf[1]!=null?lf[1]:mn,avg=lf.reduce((a,b)=>a+b,0)/n;
 const left=g.rounds-g.round+1,cp=g.camp.pos,ct=tileOf(g.map[cp].tile),sh=g.camp.shelter||!!(ct&&ct.shelter),fd=g.res.food+g.res.pfood,b=g.inv.built;
 let rn=0,sn=0,an=0,r1=0,s1=0,a1=0,r3=0,cl=0;for(let r=g.round;r<=g.rounds;r++)for(const d of wxTab()[r]||[]){const k=r-g.round;if(d==='rain'){rn++;if(!k)r1=1;if(k<3)r3++}else if(d==='snow'){sn++;if(!k)s1=1;if(k<3)r3++}else if(d==='animals'){an++;if(!k)a1=1}}
 let nw=0,nf=0,land=0,ex=0,free=0,slow=0,fog=0;for(const m of g.map){if(m.fog)fog++;if(m.tile==null||m.down)continue;land++;const t=tileOf(m.tile);if(!t)continue;const near=m.id!==cp&&dist(cp,m.id)<2;if(near&&(m.tok.time||m.fog||m.ash))slow++;t.src.forEach((s,i)=>{if(m.exh[i]){ex++;return}if(m.id===cp){free++;return}if(near)s==='wood'?nw++:nf++})}
 const terr=explored(),th=g.ev.threat.map(k=>k&&CARD[k]?-opsValue(CARD[k].te):0),bw=g.ev.wait&&BEAST[g.ev.wait]?Math.max(0,BEAST[g.ev.wait].str-g.weapon):0,it=k=>g.items.reduce((s,i)=>s+(i.k===k?i.uses:0),0);
 const soon=r1+s1+g.wx.rain+g.wx.snow;cl=Math.max(0,1.3*soon-g.camp.roof);
 return [mn/10,...st(mn,2,3,4,6),nx/10,avg/10,n/2,n===1?1:0,n>2?1:0,g.fri&&!g.fri.dead?1:0,g.fri&&!g.fri.dead?g.fri.w/3:0,g.dog?1:0,dt.reduce((s,d)=>s+Math.min(d,6),0)/n/4,dt.reduce((s,d)=>s+Math.min(d,15),0)/n/8,Math.min(...dt,9)/4,g.morale/2,g.morale<0?1:0,
  Math.min(fd/n,2),...st(fd/n,.5,1,1.5),Math.min(g.res.pfood,5)/3,Math.min(g.res.wood,10)/5,...st(g.res.wood,1,2,4),Math.min(g.res.fur,4)/2,g.res.fur?1:0,sh?1:0,sh?left/6:0,Math.min(g.camp.roof,5)/2,...st(g.camp.roof,1,2,3),Math.min(g.camp.pal,4)/2,g.camp.pal?1:0,Math.min(g.weapon,8)/4,...st(g.weapon,1,3),
  left/6,left<2?1:0,left<4?1:0,rn/4,sn/4,an/4,r1,s1,a1,r3/3,cl,Math.max(0,(rn>0)*1.2+(sn>0)*1.2-g.camp.roof)*Math.min(left,5)/5,a1&&!g.camp.pal?1:0,g.wx.storm?Math.max(0,g.wx.storm-g.camp.pal):0,g.wx.animals||0,
  Math.min(nw,3)/2,Math.min(nf,3)/2,nf?1:0,land/6,ex/3,free/2,slow/2,fog/4,...['hills','plains','river','mountains','beach'].map(t=>terr.has(t)?1:0),
  Math.max(-3,Math.min(9,th[0]||0))/4,Math.max(-3,Math.min(9,th[1]||0))/4,bw/3,g.hunt.length?1:0,g.items.reduce((s,i)=>s+i.uses,0)/3,it('rum')/2,g.own.length/3,Math.min(6,Object.keys(g.kept).length)/2,g.xp.length/2,['build','gather','explore'].filter(t=>g.tok[t].time).length,['build','gather','explore'].filter(t=>g.tok[t].adv||g.tok[t].reroll).length,
  g.night.food||0,g.chars.filter(c=>c.npc&&!c.dead).reduce((s,c)=>s+(CHARS[c.k].die-c.w),0)/5,Object.keys(g.cost).reduce((s,k)=>s+g.cost[k],0)/2,
  ...DAWNINV.map(k=>b[k]?1:0),...goalPace(left)]}
// how much of the goal is done and how much is left for each day that is left, read from the island's own goal line ("3/5", "Fire ✗")
function goalPace(left){let L=[],m;try{const t=String(SC().goal()).replace(/<[^>]*>/g,''),re=/(-?\d+)\/(\d+)|[✓✗]/g;while(m=re.exec(t))if(m[2]){if(+m[2]>0)L.push([Math.max(0,+m[1]),+m[2]])}else L.push([m[0]==='✓'?1:0,1])}catch(e){}
 if(!L.length)return [0,0,0,0,0,0,0,1];const f=L.map(([a,b])=>Math.min(1,a/b)),D=f.reduce((s,x)=>s+x,0)/L.length,R=L.reduce((s,[a,b])=>s+Math.max(0,b-a),0),w=Math.min(...f);return [D,w,Math.min(3,(1-D)/left*2),Math.min(3,(1-w)/left*2),Math.min(4,R/left/2),R?0:1,left<2&&R?1:0,0]}
const DAWNINV=['bricks','dam','fire','knife','map','medicine','pot','rope','shovel','basket','bed','belts','bow','cellar','corral','diary','drums','furnace','lantern','moat','pit','raft','sack','shield','wall','snare','fireplace','shortcut','spear'];
// this island's own facts by name: progress towards the goal, its numbers and lists, its tools and stores
function dawnOwn(g){const o={},S=SCENARIOS[g.scen],num=v=>typeof v==='number'?v:v===true?1:Array.isArray(v)?v.length:v&&typeof v==='object'?Object.keys(v).length:0;for(const k in g.sc)o[k]=num(g.sc[k]);
 for(const k in g.sc)if(Array.isArray(g.sc[k])&&g.sc[k].length<12&&typeof g.sc[k][0]==='number')o[k+'+']=g.sc[k].reduce((s,x)=>s+(+x||0),0);else if(g.sc[k]&&typeof g.sc[k]==='object'&&!Array.isArray(g.sc[k])){const v=Object.values(g.sc[k]);if(v.length<12&&v.every(x=>typeof x==='number'))o[k+'+']=v.reduce((a,b)=>a+b,0)}
 for(const k in g.inv.built)if(!DAWNINV.includes(k))o['b_'+k]=1;for(const k in g.res)if(!RES.includes(k))o['r_'+k]=Math.min(9,g.res[k]);if(g.mw)o.mw=g.mw;if(g.gear)o.gear=g.gear.length;if(g.dark){const s=g.chars.filter(c=>!c.dead&&c.s!=null).map(c=>num(c.s));o.mind=Math.min(...s,99)}
 if(S.goals||g.sc.goals)o.goals=(g.sc.goals||[]).filter(k=>g.inv.built[k]).length;o.camp=dist(START_POS,g.camp.pos)>9?9:dist(START_POS,g.camp.pos);const T=campTile();o.src=T?T.src.length:0;o.tot=g.map.filter(m=>m.tile!=null&&!m.down&&(tileOf(m.tile)||{}).totem).length;
 let v=0;try{v=SCEN[g.scen].score?SCEN[g.scen].score(g):goalOf(g)}catch(e){}o.score=Math.max(-999,Math.min(999,+v||0));return o}
var AIV=null;   // {net: {w1,b1,w2}, own: {island: {names, mean, spread, w, wt, ws, b}}}
function winLogit(g){const I=AIV&&AIV.own[g.story||g.scen];if(!I||g.cmp&&g.cmp.goal&&g.cmp.goal.type==='custom')return null;const x=dawnShared(g),o=dawnOwn(g),N=AIV.net,t=(g.rounds-g.round+1)/6;let s=I.b;
 for(let h=0;h<N.b1.length;h++){let a=N.b1[h];const w=N.w1[h];for(let i=0;i<w.length;i++)a+=w[i]*x[i];if(a>0)s+=a*N.w2[h]}
 for(let i=0;i<I.ws.length;i++)s+=I.ws[i]*x[i];for(let i=0;i<I.names.length;i++){const z=Math.max(-3,Math.min(4,((o[I.names[i]]||0)-I.mean[i])/I.spread[i]));s+=z*(I.w[i]+I.wt[i]*t)}return s}
// what a dawn is worth to the search: 1000 x the chance to win = the old points as a first guess, corrected by what was learned; islands without learned facts use the old points
const dawnPts=g=>g.scen==='marooned'?dawnScore(g):stateScore(g)/100;
function dawnWorth(g){const on=AIV&&AIV.own[g.story||g.scen]&&!(g.cmp&&g.cmp.goal&&g.cmp.goal.type==='custom');if(!on)return stateScore(g);if(g.over)return g.over.win?1000:0;return 1000/(1+Math.exp(-winLogit(g)-AIV.mix*dawnPts(g)))}
// play the copy in G on to the next dawn (the hidden order is unknown: every face-down pile is shuffled first) and say what that dawn is worth
function simOnce(json,seed,opt){const keep=G,hint=AIHINT;AIHINT=0;try{G=JSON.parse(json);G.rng=seed>>>0;for(const c of G.chars){c.human=false;if(c.hh!==undefined)c.hh=false}
  shuffle(G.ev.deck);shuffle(G.tileDeck);shuffle(G.mys.deck);shuffle(G.hunt);shuffle(G.beast);shuffle(G.discs);for(const d in G.adv)shuffle(G.adv[d]);if(G.dark){shuffle(G.cult);shuffle(G.cond)}
  if(opt)pickOpt(JSON.parse(opt));else G.stk.push({f:'fn',k:'go'});const r0=G.round;let n=0;while(!G.over&&n++<80){run();if(G.phase==='plan'&&G.round>=r0+(SC().hor||AIHOR))break;if(G.phase==='plan'&&!G.q){aiPlan();G.stk.push({f:'fn',k:'go'});continue}if(!G.stk.length)break}
  return dawnWorth(G)}finally{G=keep;AIHINT=hint}}
// many plans of different kinds; the best are changed bit by bit (a job or two go out and something else comes in); the last few are played out often enough to tell them apart
var AIMS=700,AITUNE=60,AIWILD=0;   // AIMS: most time for one day's plan, in milliseconds; AITUNE: changed plans; AIWILD: how freely a try uses skills
function bareG(){const l=G.log;G.log=[];const j=JSON.stringify(G);G.log=l;return j}
function aiPlanBest(forChars){if(UI.sim||AIPLANS<=1)return aiPlan(forChars);forChars=forChars||living().map(c=>c.i);const G0=G,base=bareG(),fxn=UI.fx.length,t0=performance.now(),late=p=>AIMS&&performance.now()-t0>AIMS*p,seed=k=>(G0.seed*31+G0.round*977+k*7919)>>>0,seen=new Set(),L=[],any=n=>Math.floor(Math.random()*n);let best=null;UI.sim=1;
  const more=(e,n)=>{while(e.n<n){e.t+=simOnce(e.js,seed(e.n));e.n++}e.v=e.t/e.n;return e},rank=()=>L.sort((a,b)=>b.v-a.v),
   add=()=>{if(planProblems().length)return null;const key=JSON.stringify(G.plan.acts.map(a=>[a.type,a.tgt,a.pw.length,a.pay]))+G.res.wood+G.items.length+G.own.length+G.chars.map(c=>c.det);if(seen.has(key))return null;seen.add(key);const e={js:JSON.stringify(G),t:0,n:0,v:0};L.push(e);return more(e,2)},ours=id=>{const p=pawnInfo(id);return !!p&&(p.c==null||forChars.includes(p.c))},
   go=(noise,style,bold,wild)=>{AIW.noise=noise;AISTYLE=style;AIBOLD=bold;AIWILD=wild;try{aiPlan(forChars);return !G.over&&!G.q&&add()}catch(e){return null}finally{AIW.noise=0;AISTYLE=null;AIBOLD=1;AIWILD=0;AITABOO=[]}};   // a find used now can undo a job that is already planned: such a try is dropped
  try{for(let i=0;i<AIPLANS&&!(L.length>3&&late(.45));i++){G=JSON.parse(base);go(i?1:0,i||null,[1,.08,.35][i%3],i%2?.35:0)}
    rank();for(const e of L.slice(0,8))more(e,AISIMS);rank();
    for(let i=0;i<AITUNE&&L.length&&!late(.8);i++){G=JSON.parse(L[i%Math.min(4,L.length)].js);const mine=G.plan.acts.filter(a=>a.pw.some(ours));if(!mine.length)break;
      for(let j=i%3===2?2:1;j>0&&mine.length;j--){const a=mine.splice(any(mine.length),1)[0];AITABOO.push(a.type+JSON.stringify(a.tgt));for(const id of a.pw.slice())if(ours(id))unplace(id)}
      const e=go(1.2,1+any(7),[1,.08,.35][any(3)],0);if(!e)continue;if(e.v>=L[Math.min(5,L.length-1)].v*.7)more(e,AISIMS);rank()}
    for(const [k,n] of [[8,2],[4,4],[2,8]]){for(const e of L.slice(0,k))if(!late(1))more(e,AISIMS*n);const T=L.splice(0,k).sort((a,b)=>b.v-a.v);L.unshift(...T)}
    best=L[0]}
  finally{UI.sim=0;AITABOO=[];UI.fx.length=Math.min(UI.fx.length,fxn);G=G0}
  if(best){G=JSON.parse(best.js);G.log=G.log.concat(G0.log)}else{G=JSON.parse(JSON.stringify(G0));aiPlan(forChars)}}
// a question to a computer castaway: play every answer on to the next dawn a few times; null = no opinion (then the rules of thumb of aiChoose)
var AIASK=6,AIASKMS=220;   // AIASKMS: most time for all the questions of a day
function aiAsk(opts,c,extra){if(UI.sim||!AIASK||!AIV||!c||hum(c)||opts.length<2||opts.length>12||['tiles','track'].includes((extra||{}).kind)||winLogit(G)==null)return null;const D=UI.askT&&UI.askT.d===G.seed+'/'+G.round?UI.askT:UI.askT={d:G.seed+'/'+G.round,t:0},t0=performance.now();if(AIMS&&D.t>AIASKMS)return null;const js=bareG(),fxn=UI.fx.length,s0=(G.seed*17+G.round*331+G.logN*7)>>>0;UI.sim=1;
  try{const L=opts.map((o,i)=>({i,o:JSON.stringify(o),t:0,n:0})),more=(e,n)=>{while(e.n<n){e.t+=simOnce(js,s0+e.n*7919,e.o);e.n++}};for(const e of L)more(e,AIASK);L.sort((a,b)=>b.t-a.t);for(const e of L.slice(0,2))more(e,AIASK*3);L.sort((a,b)=>b.t/b.n-a.t/a.n);return L[0].t/L[0].n===L[1].t/L[1].n?null:L[0].i}
  catch(e){return null}finally{D.t+=performance.now()-t0;UI.sim=0;UI.fx.length=Math.min(UI.fx.length,fxn)}}
