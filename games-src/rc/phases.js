// ---------- the round: event, morale, production, action (plan + resolve), weather, night ----------
const SC=()=>SCEN[G.scen]||{};
const SPEC=k=>(SC().specials||{})[k]||XSPEC[k];
// dice colour an action rolls with (a scenario action borrows the explore dice)
// what an action counts as for helpers and for 'can only ...' cards (a scenario action that is an explore or a hunt action says so)
function actKind(a){return a.type==='special'&&SPEC(a.tgt)&&SPEC(a.tgt).as||a.type}
// an attack on a village or the fort: a hunt action that a castaway must lead
const isAttack=a=>a.type==='special'&&actKind(a)==='hunt'&&!SPEC(a.tgt).soft;
function dtype(a){return a.type==='special'?(SPEC(a.tgt).dice||null):a.type}
FR.round=fr=>{push({f:'fn',k:'startRound'},{f:'fn',k:'event'},{f:'fn',k:'morale'},{f:'fn',k:'prod'},{f:'fn',k:'plan'})};
FN.startRound=fr=>{G.phase='start';if(G.dark)dDawn();if(G.x){G.dayOff={};if(G.restBan&&G.restBan.n<1)G.restBan=null;G.hand=null;for(const c of G.chars)c.again=0}beat('dawn',{round:G.round});G.noMix=false;G.prod={};G.itemsAway=0;G.plan={acts:[],nextId:1,extraBuild:0,thrifty:null,hands:0,used:{}};G.wxEarly=null;
  for(const c of G.chars){c.used={};c.only=null;c.noSkills=false;c.pawnMinus=c.pmNext||0;c.pmNext=0;c.rrNow=c.rr||c.rrNext;c.mustRoll=c.rrNext;c.rrNext=0}
  G.scUsed=null;G.toolBy=null;G.helmBy=null;G.whipBy=null;
  lg(`— Round ${G.round} of ${G.rounds} —`,'round');fx('round');
  // characters who spent the night in the wild come back
  for(const c of G.chars)if(c.out){const a=c.out.after;c.out=null;lg(`${c.nm} finds the way back to camp.`);for(const r in G.outBox&&G.outBox[c.i]||{})gain(r,G.outBox[c.i][r],{});
    for(let i=G.own.length-1;i>=0;i--){const o=G.own[i];if(o.who===c.i){delete o.who;o.fut=false;if(o.k==='fallentree'||o.k==='larvae')useDisc(i,true)}}for(const t of (G.futT||[]).filter(t=>t.who===c.i))takeMys(t.k,t.ctx);G.futT=(G.futT||[]).filter(t=>t.who!==c.i);ops(a,{actor:c.i})}
  G.outBox=null;
  if(G.ev.wait){const k=G.ev.wait;G.ev.wait=null;lg(`The waiting ${cname(k)} attacks before dawn!`,'bad');push({f:'fn',k:'fight',beast:Object.assign({},BEAST[k]),who:G.first,ctx:{}})}
  SC().roundStart&&SC().roundStart()};
FN.event=fr=>{G.phase='event';if(SC().event){SC().event();return}if(G.round===1&&!SCENARIOS[G.scen].ev1&&!(G.dark&&!G.dark.skip1))return;if(SCENARIOS[G.scen].lairs&&G.hunt.some(k=>BEAST[k])){push({f:'fn',k:'lair'},{f:'fn',k:'drawEvent'});return}drawEvent()};
function drawEvent(){if(!G.ev.deck.length){lg('The event deck is empty.');return}const k=G.ev.deck.shift();const c=CARD[k];beat('event',{card:k,late:!!(c.deck||c.type)});
  if(c.deck||c.type){ // an adventure or mystery card shuffled in earlier: resolve its event half, then draw again
    lg(`Event: ${c.ev.n} (from ${c.n}).`,'bad');fx('event',k);G.ev.disc.push(k);push({f:'fn',k:'drawEvent'});ops(c.ev.ops,{actor:G.first,card:k,half:'ev'});return}
  lg(`Event: ${c.n}.`,'big');fx('event',k);G.lastEvent=k;
  push(SC().placeEv&&SC().placeEv(k)||{f:'fn',k:'placeThreat',card:k});
  ops(c.ev,{actor:G.first,card:k,half:'ev',pay:[G.first]});
  if(c.icon==='book'&&X('secrets'))xBook();if(G.dark&&c.icon==='book'&&!c.wreck)dBook();if(c.mad){doOp(['actTok',c.icon,'mad'],{});return}
  if(c.icon==='book'){SC().book&&SC().book({actor:G.first})}
  else if(['build','gather','explore'].includes(c.icon)){G.tok[c.icon].adv=1;lg(cap(tokText(c.icon,'adv'))+'.');if(SC().icon)SC().icon(c.icon)}}
FN.drawEvent=fr=>drawEvent();
FN.placeThreat=fr=>{const old=G.ev.threat[0];G.ev.threat[0]=G.ev.threat[1];G.ev.threat[1]=fr.card;
  if(old){beat('threat',{card:old});lg(`${cname(old)} was never dealt with, so it strikes.`,'bad');G.ev.disc.push(old);if(SCENARIOS[G.scen].noThreat){lg('But on this island that does nothing.','good');return}if(SC().struck)SC().struck();ops(CARD[old].te,{actor:G.first,card:old,half:'te',pay:living().map(c=>c.i)})}};
FN.morale=fr=>{G.phase='morale';beat('morning');const c=firstC();const m=G.morale;const gainDet=(x,n)=>tr(x,'rough')?lg(`${x.nm} shrugs: no determination in the morning.`):gainDet0(x,n);if(G.x)xMorale();if(X('parrot')){lg('The Parrot makes us laugh.');gainDet(c,2)}
  if(G.chars.filter(c=>!c.nat).length===1&&m<3)morale(1);const mm=G.morale;
  if(mm<0)loseDet(c,-mm,'low morale');else if(mm===1||mm===2)gainDet(c,mm);else if(mm===3){if(c.w&&(!c.human||true)){const o=[...(tr(c,'rough')?[]:[{l:'Gain 2 determination',ops:[['det','first',2]]}]),{l:'Heal 1 wound',ops:[['heal','first',1]]}];ask(c.i,'Morale is high!',o,{kind:'morale'})}else gainDet(c,2)}
  if(has('diary')||has('mdiary'))gainDet(c,1);if(has('drums'))gainDet(c,2)};
FN.prod=fr=>{G.phase='prod';beat('prod');if(SC().prodAll){SC().prodAll();return}const t=campTile();const m=G.map[G.camp.pos];if(G.prod.skip||!t||m.fog){lg('No production this round.','bad');if(!t&&SC().prod)SC().prod();return}
  // a +1 marker counts only beside a source of its kind that is not used up, and a place holds one marker of each kind (more only where the scenario says so)
  let food=0,wd=0;for(const s of srcs(G.camp.pos))if(!s.ex&&!(G.dark&&trapShut(s.s))){if(RAW[s.s])gain(RAW[s.s],s.s==='stone'&&m.tok.stone?2:1,{});else if(s.s==='wood')wd++;else food++}
  const extra=(m.tok.c_food?1:0)+(m.tok.c_food2?1:0)+(m.tok.food&&t.src.some(s=>s!=='wood'&&!RAW[s])?1:0);if(food)food+=SC().manyFood?extra:Math.min(1,extra);if(wd&&m.tok.c_wood)wd++;if(SC().woodAt===G.camp.pos)wd++;
  // the shortcut: one source of that place, with its marker; we choose
  if(has('shortcut')&&G.shortcut!=null&&tileAt(G.shortcut)&&!G.map[G.shortcut].fog){const q=G.shortcut,by={};for(const s of srcs(q))if(!s.ex){const r=s.s==='wood'?'wood':'food';if(!by[r])by[r]={i:s.i,n:r==='food'&&G.map[q].tok.food&&!s.tok?2:1}}
    const o=Object.keys(by).map(r=>({l:`${by[r].n} ${r}`,frames:[{f:'fn',k:'prod2',food:food+(r==='food'?by[r].n:0),wd:wd+(r==='wood'?by[r].n:0),used:{p:q,i:by[r].i}}],r}));if(o.length){ask('team','What do we fetch over the shortcut?',o,{kind:'prod'});return}}
  FN.prod2({food,wd})};
FN.prod2=fr=>{let {food,wd}=fr;if(fr.used)G.scUsed=fr.used;
  if(has('pit')){const f=DICE['build-wound'][rnd(6)];if(f==='wound'){food+=2;lg('The pit traps something: +2 food.','good')}}
  if(G.prod.nofood)food=0;if(G.prod.nowood)wd=0;if(G.prod.plusWoodNoFood){wd++;food=0}if(G.prod.minusFood)food=Math.max(0,food-1);
  if(G.prod.one&&food&&wd){ask('team','Bad crops: only one kind comes in today. Which one?',[{l:`${food} food`,frames:[{f:'fn',k:'prod3',food,wd:0}],r:'food'},{l:`${wd} wood`,frames:[{f:'fn',k:'prod3',food:0,wd}],r:'wood'}],{kind:'prod'});return}
  if(G.prod.half){const n=Math.floor((food+wd)/2),o=[];for(let f=Math.min(n,food);f>=0&&n-f<=wd;f--)o.push({l:`${f} food and ${n-f} wood`,frames:[{f:'fn',k:'prod3',food:f,wd:n-f}],r:f>=n-f?'food':'wood'});if(o.length){ask('team','Only half comes in today. What do we take?',o,{kind:'prod'});return}}
  FN.prod3({food,wd})};
FN.prod3=fr=>{const {food,wd}=fr;
  lg(`Production: +${food} food, +${wd} wood${G.prod.woodLate&&wd?' (soaked: we can use it after the work)':''}.`);G.res.food+=food;(G.prod.woodLate?G.fut:G.res).wood+=wd;fx('res','food');if(SC().prod)SC().prod();if(G.x)xProd()};
FN.plan=fr=>{G.phase='plan';beat('plan');if(G.items.some(i=>i.k==='stormglass'&&i.uses>0)&&false){}
  lg('Plan the day: place every pawn on an action.','step');SC().prePlan&&SC().prePlan();if(G.x)push({f:'fn',k:'xplan'},{f:'fn',k:'surgeon'})};
// ---------- planning: actions and pawns ----------
function pawnsOf(c){if(G.dark&&c.idle===G.round)return 0;if(c.npc)return c.dead?0:1;if(c.nat)return c.dead||c.out||c.idle===G.round?0:Math.max(0,1-(c.pawnMinus||0))+(G.sc&&G.sc.tok||0);if(sec(c)&&sec(c).p1&&!c.dead&&!c.out)return 1;return c.dead||c.out?0:Math.max(1,2-(c.pawnMinus||0))}
// extra pawns available this round: [{id,t:[types],one}] from items, finds, skills
function extraPawns(){const o=[];const add=(id,t,n)=>o.push({id,t:[].concat(t),n:n||''});
  if(has('map'))add('map','explore','Map');if(has('belts'))add('belts','gather','Belts');if(has('raft'))add('raft',['gather','explore'],'Raft');if(has('lantern'))add('lantern','build','Lantern');if(has('shield')||has('eshield'))add('shield','hunt','Shield');
  if(has('ladder'))add('ladder','special','Rope Ladder');
  G.xp.forEach((x,i)=>add('xp'+i,x.t==='any'?TYPES:x.t,x.src==='candles'||x.src==='m_candles'?'Candle':x.src==='m_compass'?'Compass':x.src==='dust'?'Fairy dust':'Helper'));
  const hn=G.items.find(i=>i.k==='hammer'&&i.uses>0);if(hn)add('hammer','build','Hammer and Nails');
  if(G.plan.hands)add('hands','build','Extra Hands');
  if(SC().pawns)SC().pawns(add);
  if(G.dog)add('dog',['hunt','explore'],'Dog');
  if(G.x){if(has('telescope'))add('telescope','explore','Telescope');if(has('sraft'))add('sraft',['gather','explore'],'Raft');if(G.plan.noob)add('noob',['build','gather'],'Luck');if(G.x.hdog)add('hdog','hunt','Hunting dog');const any=['threat','hunt','build','gather','explore','camp','special'];if(boyUp())add('boy',any,'Boy');if(G.x.horse)add('horse',any,'Horse')}
  return o}
// every pawn that exists this round: characters (2 each), Friday, extras
function allPawns(){const o=[];for(const c of G.chars){const n=pawnsOf(c);for(let k=0;k<n;k++)o.push({id:'c'+c.i+'_'+k,c:c.i})}if(G.dark)for(let i=0;i<dGuide();i++)o.push({id:i?'fri2':'fri',f:1});else if(G.fri&&!G.fri.dead)o.push({id:'fri',f:1});if(crewUp()&&XCREW[G.crew.k].pawn)o.push({id:'crew',f:2});for(const x of extraPawns())o.push({id:x.id,x:1,t:x.t,n:x.n});return o}
function placedIds(){const s=new Set();for(const a of G.plan.acts)for(const p of a.pw)s.add(p);return s}
function pawnInfo(id){return allPawns().find(p=>p.id===id)}
// a marker on an action space counts for the first job of that kind only
const firstOf=a=>{const t=dtype(a)||a.type;for(const b of G.plan.acts){if(b.done&&b!==a)continue;if((dtype(b)||b.type)===t)return b===a||b.id===a.id}return true};
// work in the camp takes longer when a slow marker, fog or ash lies on our own place
const campSlow=()=>{const m=G.map[G.camp.pos];return (m.tok.time?1:0)+(m.fog?1:0)+(m.ash?1:0)};
// pawn requirement: base need (roll with this many), +1 more = sure success; every place walked over on the way takes 1 more
const way=p=>{const d=dist(G.camp.pos,p);return d>=99?0:Math.max(0,d-1)};
function actNeed(a){switch(a.type){
  case 'threat':{const c=CARD[G.ev.threat[a.tgt]];return {need:c.th.pw==='1-2'?1:c.th.pw,roll:false,max:c.th.pw==='1-2'?2:c.th.pw}}
  case 'hunt':{const n=2+(G.tok.hunt.time&&firstOf(a)?1:0);return {need:n,roll:false,max:n}}
  case 'camp':{const n=1+(SC().campMore&&SC().campMore()?1:0)+(G.tok.camp.time&&firstOf(a)?1:0)+campSlow();return {need:n,roll:false,max:n}}
  case 'rest':{const n=1+campSlow();return {need:n,roll:false,max:n}}
  case 'tmap':return {need:2,roll:false,max:2};
  case 'special':{const s=SPEC(a.tgt);if(!s.dice)return {need:s.need||2,roll:false,max:s.max?s.max():s.need||2};let n=1+(s.need?s.need-1:0)+(s.more?s.more(a):0);if(G.tok[s.dice].time&&firstOf(a))n+=+G.tok[s.dice].time;if(s.dice==='explore'&&SCENARIOS[G.scen].slowExplore||s.dice==='gather'&&SCENARIOS[G.scen].slowGather)n++;const p=s.pos?s.pos():null;if(p!=null){n+=onHorse(a)?0:way(p);if(G.map[p].tok.time)n++;if(G.map[p].fog)n++;if(G.map[p].ash)n++;if(SC().slowAt&&SC().slowAt(p)&&!s.here)n++}return {need:n,roll:true,max:n+1}}
  default:{let n=1;if(G.tok[a.type].time&&firstOf(a))n+=+G.tok[a.type].time;if(a.type==='explore'&&SCENARIOS[G.scen].slowExplore||a.type==='gather'&&SCENARIOS[G.scen].slowGather)n++;if(a.type==='gather'&&SCENARIOS[G.scen].thinFood&&(srcs(a.tgt.pos).find(s=>s.i===a.tgt.i)||{s:'wood'}).s!=='wood')n++;if(a.type==='gather'||a.type==='explore'){const p=a.type==='gather'?a.tgt.pos:a.tgt;n+=onHorse(a)?0:way(p)-riverSave(a);if(G.map[p].tok.time)n++;if(G.map[p].fog)n++;if(G.map[p].ash)n++;if(SC().slowAt&&SC().slowAt(p))n++}
    if(a.type==='build'){if(a.tgt&&a.tgt.cross!=null){const p=a.tgt.cross;n+=(onHorse(a)?0:way(p))+(G.map[p].fog&&!SCENARIOS[G.scen].fogFree?1:0)+(G.map[p].tok.time?1:0)}else n+=campSlow()+(SC().buildMore?SC().buildMore(a.tgt.k):0)}
    if(a.type==='build'&&a.forceRoll)return {need:n,roll:true,max:n};return {need:n,roll:true,max:n+1}}}}
// what an action costs in resources (reserved while planning)
function actCost(a){const c=G.dark?{food:0,wood:0,fur:0,stone:0,paint:0,amulet:0,torch:0}:{food:0,wood:0,fur:0};
  if(a.type==='threat'){const r=CARD[G.ev.threat[a.tgt]].th.req||{};const alt=r.alt?r.alt[a.alt||0]:r;for(const k in (alt.res||{}))c[k]+=alt.res[k]}
  if(a.type==='special'&&SPEC(a.tgt).cost)Object.assign(c,SPEC(a.tgt).cost);
  if(a.type==='build'){const t=a.tgt.k;
    if(t==='shelter'||t==='roof'||t==='pal'){const tb=SRP_COST[Math.min(4,Math.max(2,G.np))];const mix=/^mix\d$/.test(a.pay)?+a.pay[3]:0;if(a.pay==='fur')c.fur+=tb.fur;else{c.fur+=mix;c.wood+=tb.wood-mix+G.cost[t]+(SC().woodMore?SC().woodMore():0)}}
    else if(t==='weapon')c.wood+=1+G.cost.weapon;
    else{const I=invReq(t);const r=I.alt?I.alt[a.alt||0]:(I.r||{});for(const k in r)c[k]+=r[k]}
    if(G.tok.build.wood&&c.wood&&firstWoodBuild(a))c.wood++;if(c.stone&&G.tok.build.stone&&!G.plan.acts.some(b=>b!==a&&b.id!==a.id&&b.type==='build'&&((invReq(b.tgt.k)||{}).r||{}).stone&&(a.id<0||G.plan.acts.indexOf(b)<G.plan.acts.indexOf(a))))c.stone++}
  if(a.type==='build'&&SC().costLess)SC().costLess(a.tgt.k,c,a);
  if(G.plan.thrifty===a.id&&c.wood)c.wood--;
  return c}
// how shelter, roof and palisade can be paid for: wood, or fur (cheaper); where fur counts as wood also some of each
function payOpts(){const tb=SRP_COST[Math.min(4,Math.max(2,G.np))],o=['wood'];if(SCENARIOS[G.scen].furAsWood)for(let n=1;n<tb.fur;n++)o.push('mix'+n);return o.concat('fur')}
const SRP_COST={2:{wood:2,fur:1},3:{wood:3,fur:2},4:{wood:4,fur:3}};
function firstWoodBuild(a){for(const b of G.plan.acts){if(b.type!=='build')continue;const t=b.tgt.k;const w=['shelter','roof','pal'].includes(t)?b.pay!=='fur':t==='weapon'||!!((invReq(t)||{}).r||{}).wood;if(w)return b.id===a.id}return a.id<0}  // a job not yet in the plan would be the first wood build
function committed(ex){const c=G.dark?{food:0,wood:0,fur:0,stone:0,paint:0,amulet:0,torch:0}:{food:0,wood:0,fur:0};for(const a of G.plan.acts){if(a.id===ex)continue;const k=actCost(a);for(const r in k)c[r]+=k[r]}return c}
function afford(a){const k=actCost(a),m=committed(a.id);return (G.res.wood-m.wood>=k.wood)&&(G.res.fur-m.fur>=k.fur)&&(G.res.food+G.res.pfood-m.food>=k.food)&&(!G.dark||DTOK.every(r=>G.res[r]-m[r]>=k[r]))}
// why an action target can't be planned now (null = fine)
function targetWhy(type,tgt,alt,forC){
  switch(type){
  case 'threat':{const k=G.ev.threat[tgt];if(!k)return 'no card there';const no=SC().threatWhy&&SC().threatWhy();if(no)return no;if(G.plan.acts.some(a=>a.type==='threat'&&a.tgt===tgt))return 'already planned';const r=CARD[k].th.req||{};const o=r.alt?r.alt[alt||0]:r;
    for(const it of o.items||[])if(!hasSign(it)||G.itemsAway)return `needs ${INVENTIONS[it].n}`;if(o.weapon&&G.weapon<o.weapon)return `needs weapon ${o.weapon}`;return G.dark?dReqWhy(o,forC):null}
  case 'hunt':return SCENARIOS[G.scen].lairs?'the animals come to us here':G.hunt.length?(G.plan.acts.filter(a=>a.type==='hunt'&&a.pw.length>=2).length>=G.hunt.length?'no more beasts to hunt':null):'no beasts in the hunting grounds yet';
  case 'build':{const t=tgt.k;{const w=SC().buildWhy&&SC().buildWhy(t);if(w)return w}if(SC().atSea&&!Object.keys(SCENARIOS[G.scen].invs).includes(t))return 'not on the ship';if(t==='shelter')return hasShelter()?(G.camp.shelter?'already built':'this tile already gives shelter'):null;
    if(t==='roof'||t==='pal')return hasShelter()?null:'needs a shelter first';
    if(t==='weapon')return null;if(t==='cross'){if(tgt.cross==null)return 'pick a tile';if(!tileAt(tgt.cross))return 'not an explored tile';if(dist(G.camp.pos,tgt.cross)>=99)return 'no path to it';if(G.sc.crosses&&G.sc.crosses.includes(tgt.cross))return 'this tile already has a cross';if(SCENARIOS[G.scen].crossOnce&&G.plan.acts.some(a=>a.type==='build'&&a.tgt.k==='cross'&&a.tgt.cross!==tgt.cross))return 'only one altar a day';if(G.plan.acts.some(a=>a.type==='build'&&a.tgt.k==='cross'&&a.tgt.cross===tgt.cross))return 'already planned';}
    if(!G.inv.board.includes(t)&&!Object.keys(SCENARIOS[G.scen].invs||{}).includes(t)&&!isOwn(t))return invWhy(t)||'not available';
    if(G.plan.acts.some(a=>a.type==='build'&&a.tgt.k===t)&&!invReq(t).multi)return 'already planned';
    return invWhy(t,forC)}
  case 'gather':{const t=tileAt(tgt.pos);if(!t)return 'not an explored tile';const lost=G.map[tgt.pos].exh[tgt.i]==='lost'||G.dark&&trapShut((srcs(tgt.pos).find(x=>x.i===tgt.i)||{}).s);if(tgt.pos===G.camp.pos&&!lost)return 'the camp tile produces by itself';if(SC().noGather&&SC().noGather(tgt.pos))return 'the crocodile is here';const s=srcs(tgt.pos).find(x=>x.i===tgt.i);if(!s)return 'no such source';const gw=SC().gatherWhy&&SC().gatherWhy(tgt.pos,s.s);if(gw)return gw;if(jobPlanned0('tr'+tgt.pos)&&s.s==='wood')return 'we fell a big tree here';if(G.map[tgt.pos].box&&G.map[tgt.pos].box[tgt.i])return 'a chest stands here';if(s.ex&&(!lost||G.dark))return 'this source is used up';if(G.dark){const w=dGatherWhy(tgt.pos,s);if(w)return w}
    if(dist(G.camp.pos,tgt.pos)>=99)return 'no path to it';if(G.scUsed&&G.scUsed.p===tgt.pos&&G.scUsed.i===tgt.i)return 'the shortcut brings this in today';if(G.plan.acts.some(a=>a.type==='gather'&&a.tgt.pos===tgt.pos&&a.tgt.i===tgt.i))return 'already planned';return null}
  case 'explore':{if(G.map[tgt].down)return ({lava:'under lava',crater:'the crater itself',fort:'hidden until day 4',wild:'a wild river'})[G.map[tgt].down]||'cut off';if(G.map[tgt].tile!=null)return 'already explored';if(!MAP[tgt].adj.some(p=>tileAt(p))&&!(SC().reach&&SC().reach(tgt)))return 'not next to an explored tile';if(!G.tileDeck.length)return 'no island tiles left';
    if(dist(G.camp.pos,tgt)>=99)return 'no path to it';if(G.plan.acts.some(a=>a.type==='explore'&&a.tgt===tgt))return 'already planned';return null}
  case 'camp':return G.dayOff&&G.dayOff.camp?'nobody can tidy the camp today':SC().campWhy&&SC().campWhy()||null;
  case 'rest':return G.dayOff&&G.dayOff.rest?'nobody can rest today':G.restBan&&G.round>=G.restBan.from?'maggots in the blankets: no rest until they are gone':null;
  case 'tmap':return G.kept.m_tmap?null:'no pirate map';
  case 'special':{const s=SPEC(tgt);if(!s)return 'not in this scenario';if(!s.many&&G.plan.acts.some(a=>a.type==='special'&&a.tgt===tgt))return 'already planned';return s.why()}
  }return null}
// validate the whole plan: returns list of problems (empty = ready)
function planProblems(){const pr=[];const placed=placedIds();
  for(const p of allPawns())if(p.c!=null&&!P(p.c).npc&&!placed.has(p.id)&&canGo(p.id)&&!(SC().spare&&SC().spare(p)))pr.push(`${P(p.c).nm} still has a pawn to place.`);
  for(const a of G.plan.acts){const n=actNeed(a);const ps=a.pw.map(pawnInfo).filter(Boolean);const lead=ps.find(p=>p.c!=null)||ps.find(p=>p.f);
    if(!lead)pr.push(`${actLabel(a)} needs a character (or Friday) to lead it.`);
    else if(isAttack(a)&&lead.c==null)pr.push(`${actLabel(a)} needs a castaway to lead it.`);
    if(a.type==='threat'&&(CARD[G.ev.threat[a.tgt]]||{th:{}}).th.diff&&new Set(ps.map(whoOf)).size<2)pr.push(`${actLabel(a)} needs two different people.`);
    if(ps.length<n.need)pr.push(`${actLabel(a)} needs ${n.need} pawn${n.need>1?'s':''}.`);
    let why=targetWhy(a.type,a.tgt,a.alt,lead&&lead.c!=null?P(lead.c):null);
    // a staffed hunt counts itself among the planned hunts: it is fine while it is one of the first G.hunt.length staffed hunts
    if(a.type==='hunt'&&G.hunt.length){const full=G.plan.acts.filter(b=>b.type==='hunt'&&b.pw.length>=2);why=full.indexOf(a)>=G.hunt.length?'no more beasts to hunt':null}
    if(why&&why!=='already planned')pr.push(`${actLabel(a)}: ${why}.`);
    if(!afford(a))pr.push(`${actLabel(a)}: not enough resources.`)}
  const own=SC().planWhy&&SC().planWhy();if(own)pr.push(own);
  return pr}
function actLabel(a){switch(a.type){case 'threat':return CARD[G.ev.threat[a.tgt]]?CARD[G.ev.threat[a.tgt]].n:'A card';case 'build':return `Build ${buildName(a.tgt)}`;case 'gather':{const t=tileAt(a.tgt.pos);const s=srcs(a.tgt.pos).find(x=>x.i===a.tgt.i);return `Gather ${s?(s.s==='wood'?'wood':'food'):'?'} at place ${a.tgt.pos+1}${t?' ('+t.terr+')':''}`}
  case 'explore':return `Explore place ${a.tgt+1}`;case 'tmap':return "Follow the pirate's map";case 'special':return SPEC(a.tgt)?SPEC(a.tgt).n:'Special';default:return TNAME[a.type]}}
function buildName(t){const k=t.k;return {shelter:'a shelter',roof:'the roof',pal:'the palisade',weapon:'a better weapon'}[k]||(k==='cross'?`a Cross at place ${t.cross+1}`:invReq(k).n)}
// whose pawn is it: a castaway, Friday, or nobody's helper pawn
const whoOf=p=>p.c!=null?p.c:p.f===1?'fri':p.f?p.id:null;
const diffJob=a=>a.type==='threat'&&!!(CARD[G.ev.threat[a.tgt]]||{th:{}}).th.diff;
// can this pawn join this action?
function pawnWhy(pid,a){const p=pawnInfo(pid);if(!p)return 'no such pawn';if(placedIds().has(pid))return 'already placed';
  if(p.id==='hands'&&!a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c!=null&&P(o.c).k==='carpenter'}))return 'only helps the Carpenter: send that pawn first';
  if(whoOf(p)!=null){const o=a.pw.map(pawnInfo).filter(q=>q&&whoOf(q)!=null);if(diffJob(a)){if(o.some(q=>whoOf(q)===whoOf(p)))return 'two different people must do this together'}else if(G.noMix&&o.some(q=>whoOf(q)!==whoOf(p)))return 'no mixing characters this round'}
  if(a.type==='special'&&SPEC(a.tgt).leadWhy&&(p.c!=null||p.f===1)&&!a.pw.some(q=>{const o=pawnInfo(q);return o&&(o.c!=null||o.f===1)})){const w=SPEC(a.tgt).leadWhy(p.c!=null?P(p.c):'fri');if(w)return w}
  if(a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c!=null&&P(o.c).npc&&!P(o.c).nat})&&a.type==='gather')return 'she works alone';
  if(SC().pawnWhy){const w=SC().pawnWhy(p,a);if(w)return w}
  if(p.x){if(!p.t.includes(a.type)&&!p.t.includes(actKind(a)))return `only for ${p.t.map(t=>TNAME[t].toLowerCase()).join(' or ')}`}
  if(p.c!=null&&P(p.c).tr){const w=trNo(P(p.c),actKind(a),a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c===p.c}));if(w)return w}
  if(p.c!=null){const c=P(p.c);if(c.only&&!c.only.includes(actKind(a)))return `${c.nm} can only ${c.only.map(x=>TNAME[x].toLowerCase()).join(', ')}`;
    if(c.npc&&!c.nat&&a.type==='gather'&&SCENARIOS[G.scen].npcGather){if(a.pw.length)return `${c.nm} works alone`;if(actNeed(a).need>1)return `too much work for ${c.nm} alone`}else if(c.npc&&a.type!=='rest')return `${c.nm} can only rest${SCENARIOS[G.scen].npcGather?' or gather':''}`;
    if(a.type==='build'&&a.tgt&&isOwn(a.tgt.k)&&!a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c!=null})&&c.k!==INVENTIONS[a.tgt.k].owner)return `the ${CHARS[INVENTIONS[a.tgt.k].owner].n} must lead this`;}
  const n=actNeed(a);if(a.pw.length>=n.max)return 'this action is full';if(isAttack(a)&&p.c==null&&a.pw.length+1>=n.max&&!a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c!=null}))return 'a castaway must lead the attack';return null}
// ---------- plan moves (validated) ----------
const jobPlanned0=t=>G.plan.acts.some(a=>a.type==='special'&&a.tgt===t);
function addAct(type,tgt,alt,pay){const a={id:G.plan.nextId++,type,tgt,alt:alt||0,pw:[],pay:pay||'wood'};G.plan.acts.push(a);return a}
// ---------- resolving the actions ----------
FN.go=fr=>{G.phase='act';G.plan.had=Object.assign({},G.itemsAway?{}:G.inv.built);G.tokNext=[];beat('go',{n:G.plan.acts.length});lg('The castaways set off.','step');
  const order=G.plan.acts.filter(a=>a.type==='special'&&SPEC(a.tgt).first).map(a=>a.id);const grp=a=>a.type==='special'?SPEC(a.tgt).go||(actKind(a)==='hunt'?'hunt':'special'):a.type;for(const t of ['threat','hunt','hunted','build','gather','explore','special','tmap','camp','rest'])for(const a of G.plan.acts)if(grp(a)===t&&!order.includes(a.id)&&!(a.type==='special'&&SPEC(a.tgt).last))order.push(a.id);for(const w of [1,2])for(const a of G.plan.acts)if(a.type==='special'&&SPEC(a.tgt).last===w)order.push(a.id);
  push(...order.map(id=>({f:'fn',k:'resolve',id})),{f:'fn',k:'endActions'},{f:'fn',k:'weather'},{f:'fn',k:'night'},{f:'fn',k:'endRound'})};
function actLeader(a){const ps=a.pw.map(pawnInfo).filter(Boolean),must=a.type==='special'&&SPEC(a.tgt).lead,m=must&&ps.find(p=>p.c!=null&&P(p.c).k===must);if(m)return m.c;const l=ps.find(p=>p.c!=null);return l?l.c:(ps.find(p=>p.f)?-1:G.first)}
FN.resolve=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id);if(!a||G.over)return;const actor=actLeader(a);const ctx={actor,fut:true,act:a.id,pay:actor>=0?[actor]:[]};G.actGain={};
  const c=actor>=0?P(actor):null;if(c&&c.dead||a.off)return;a.done=true;G.hand=actor===-1&&(a.pw.map(pawnInfo).find(p=>p&&p.f)||{}).f===2?'crew':null;if(a.pw.includes('hdog'))ctx.hdog=1;beat('act',{id:a.id,type:a.type,tgt:a.tgt,card:a.type==='threat'?G.ev.threat[a.tgt]:null,label:actLabel(a),actor,pw:a.pw.slice(),pos:a.type==='gather'?a.tgt.pos:a.type==='explore'?a.tgt:a.type==='build'&&a.tgt.k==='cross'?a.tgt.cross:a.type==='special'&&SPEC(a.tgt).pos?SPEC(a.tgt).pos():null});
  // danger markers: a tile with a danger token hurts anyone acting there with no weapon
  const pos=a.type==='gather'?a.tgt.pos:a.type==='explore'?a.tgt:['explore','gather'].includes(actKind(a))&&SPEC(a.tgt).pos?SPEC(a.tgt).pos():null;
  const at=pos!=null?pos:a.type==='build'&&a.tgt.cross!=null?a.tgt.cross:['build','camp','rest'].includes(a.type)?G.camp.pos:null,body=c||'fri';
  if(at!=null&&G.map[at].tok.beast&&G.weapon<1)wound(body,1,'danger on that tile');if(at!=null&&G.map[at].tok.hurt)wound(body,1,'broken ground');
  if(at!=null&&SC().onLand)SC().onLand(at,body,a);if(G.over)return;
  if(G.dark&&at!=null)dLand(at,body,a,ctx);if(G.dark&&dCost(a,ctx,body))return;
  const dk=dtype(a);if(dk&&G.tok[dk]&&G.tok[dk].beast){delete G.tok[dk].beast;if(G.weapon<1)wound(body,1,dk==='explore'?'predators nearby':'dangerous work')}
  if(a.type==='hunt')delete G.tok.hunt.time;if(!G.over&&SC().before)SC().before(a,ctx,body);
  if(G.over)return;if(G.x){const l=mysTake(a,at);if(l.length)push({f:'fn',k:'mysTok',l,ctx})}
  switch(a.type){
  case 'threat':{const k=G.ev.threat[a.tgt];if(!k)return;const card=CARD[k];const cost=actCost(a);for(const r in cost)if(cost[r])pay(r,cost[r],payers(ctx),false);if(G.dark){const q=card.th.req||{};dReqPay(q.alt?q.alt[a.alt||0]:q,c)}
    lg(`${c?c.nm:handN()} deals with ${card.n}: ${card.th.n}.`,'good');G.ev.threat[a.tgt]=null;G.ev.disc.push(k);fx('threat');
    const rw=card.th.pw==='1-2'?(a.pw.length>=2?card.th.rw2:card.th.rw1):card.th.rw;ops(rw,ctx);break}
  case 'hunt':{if(!G.hunt.length){lg('The hunting grounds are empty.');return}const k=G.hunt.shift();lg(`${c?c.nm:handN()} goes hunting and finds ${BEAST[k]?'':'something else: '}${cname(k)}!`,'big');if(!BEAST[k]){beat('hstory',{card:k});ops(CARD[k].ops,Object.assign({},ctx,{card:k}));break}push({f:'fn',k:'fight',beast:Object.assign({},BEAST[k]),who:actor,ctx,hunted:true});break}
  case 'camp':{if(G.tok.camp.black){delete G.tok.camp.black;lg('The camp work is wasted this time (a marker was on the action).','bad');delete G.tok.camp.time;break}delete G.tok.camp.time;
    const bi=G.items.find(i=>i.k==='bible'&&i.uses>0);
    if(SCENARIOS[G.scen].noTidyDet){morale(1);break}
    if(G.np===4&&!SCENARIOS[G.scen].campBoth){if(bi){bi.uses--;healOne(c?c.i:'fri',1);lg('The prayer book lifts everyone.','good')}ask(actor>=0?actor:'team','Arrange the camp (4 castaways)',[{l:`Gain ${bi?3:2} determination`,ops:[['det','actor',bi?3:2]],ctx},{l:bi?'Morale +1 and 1 determination':'Morale +1',ops:[['morale',1]].concat(bi?[['det','actor',1]]:[]),ctx}],{kind:'camp'})}
    else{const d=bi?3:2;if(bi){bi.uses--;healOne(c?c.i:'fri',1);lg('The prayer book lifts everyone.','good')}if(c)gainDet(c,d);else friDet(d);morale(1)}break}
  case 'rest':{if(SC().restMore&&SC().restMore())healOne(c?c.i:'fri',1);if(!c){healOne('fri',1);break}if(c.npc&&!c.nat){SC().npcHeal?SC().npcHeal(1):heal(c,1);break}if(c.npc){heal(c,1);break}if(hadItem('bed')){heal(c,2);gainDet(c,1)}else{heal(c,1);if(G.kept.m_hammock)gainDet(c,1)}
    if(tr(c,'lazy')&&G.plan.acts.filter(b=>b.type==='rest'&&b.done).reduce((n,b)=>n+b.pw.filter(q=>{const o=pawnInfo(q);return o&&o.c===c.i}).length,0)===2)heal(c,1);break}
  case 'tmap':{delete G.kept.m_tmap;lg("Following the pirate's map…",'big');push({f:'fn',k:'mystery',spec:{treasure:2,draw:2},ctx,drawn:0,res:{},got:[]});break}
  default:{if(a.type==='special'&&SPEC(a.tgt).cost&&!SPEC(a.tgt).late){const k=SPEC(a.tgt).cost;for(const r in k)pay(r,k[r],payers(ctx),false)}const n=actNeed(a);const dt=dtype(a);const roll=(a.pw.length<=n.need||a.type==='special'&&!!SPEC(a.tgt).always)&&n.roll&&!!dt;const oS=a.type==='special'&&!!SPEC(a.tgt).onlyS;const T=dt?G.tok[dt]:{};const forceAdv=!oS&&!!T.adv&&!(a.type==='special'&&SPEC(a.tgt).advWound);if(dt){if(!oS)delete T.adv;if(T.time)delete T.time}
    const fri=actor===-1&&(a.pw.includes('fri')||a.pw.includes('fri2')||a.pw.includes('crew'));if(c&&tr(c,'drunk')&&['build','gather','explore'].includes(a.type)&&a.pw.filter(q=>{const o=pawnInfo(q);return o&&o.c===c.i}).length>1){lg(`${c.nm} works all day on one thing. Something goes wrong.`,'bad');push({f:'fn',k:'adventure',deck:dt,ctx:Object.assign({},ctx,advCtx(a))})}
    if(a.type==='explore'&&X('traits')&&!G.exp1&&G.stats.explored===1){G.exp1=1;if(tr(c,'pirate')){lg('The Pirate has been here before.','good');push({f:'ops',ops:[['mystery',{treasure:1,draw:1}]],ctx})}}   // the first exploring job counts, also when it fails
    if(roll){const d=rollDice(dt);if(SC().guard&&SC().guard(dt)){if(d.q)lg('Our tool saves us from the “?”.','good');d.q=false}if(oS)d.w=d.q=false;if(sec(c)&&sec(c).w&&!d.w){d.w=true;lg(`${c.nm}: “${sec(c).n}”. The throw is a wound.`,'bad')}push({f:'fn',k:'afterRoll',id:a.id,d,forceAdv,actor,fri,rerolls:{}})}
    else if(c&&c.mustRoll&&dt)push({f:'fn',k:'afterRoll',id:a.id,d:{w:false,s:DICE[dt+'-success'][rnd(6)]==='success',q:false},forceAdv,actor,fri,rerolls:{}});   // dizzy: the good-or-bad die is thrown even with two pawns
    else push({f:'fn',k:'outcome',id:a.id,d:{w:false,s:true,q:false},forceAdv,actor,fri})}}};
// an item we had when the day began still helps when it breaks during the work
const hadItem=k=>G.phase==='act'&&G.plan.had?!!G.plan.had[k]:has(k);
function rollDice(type){if(G.dark){const f=dDie(type);return {w:f==='hurt',m:f==='mind',s:DICE[type+'-success'][rnd(6)]==='success',q:DICE[type+'-adventure'][rnd(6)]==='?'}}return {w:DICE[type+'-wound'][rnd(6)]==='wound',s:DICE[type+'-success'][rnd(6)]==='success',q:DICE[type+'-adventure'][rnd(6)]==='?'}}
FN.afterRoll=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id);const d=fr.d;const c=fr.actor>=0?P(fr.actor):null;
  // forced reroll of a success (marker on the action space, or a curse on the character)
  const dt=dtype(a),lt=actPos(a),lrr=lt!=null&&G.map[lt].tok.reroll,srr=a.type==='special'&&SPEC(a.tgt).rr&&SPEC(a.tgt).rr(),stay=(SCENARIOS[G.scen].again||[]).includes(dt);if(d.s&&!fr.forced&&(G.tok[dt].reroll||lrr||srr||stay||(c&&c.rrNow))){fr.forced=1;if(srr)SPEC(a.tgt).rrOff();else if(G.tok[dt].reroll)delete G.tok[dt].reroll;else if(lrr&&lrr!==2)delete G.map[lt].tok.reroll;const s2=DICE[dt+'-success'][rnd(6)]==='success';if(c&&c.rr==='once')c.rr=c.rrNow=0;lg(`A forced reroll of the success die: ${s2?'still a success':'now a failure'}.`,s2?'':'bad');d.s=s2}
  beatSet({dice:Object.assign({},d),dtype:dt});G.lastRoll={type:dt,d:Object.assign({},d),who:fr.actor,id:(G.lastRoll?G.lastRoll.id:0)+1};fx('dice',a.type);
  lg(`${c?c.nm:handN()} rolls for ${actLabel(a).toLowerCase()}: ${d.w?'a wound':d.m?'a lost mind':'no wound'}, ${d.s?'success':'failure'}, ${d.q?'an adventure':'no adventure'}.`);
  // rerolls from skills (once each)
  const opts=[];const sk=c&&!c.noSkills?CHARS[c.k].skills.find(s=>s.reroll===dt):null;
  if(sk&&!c.used[sk.k]&&c.det>=2&&!tr(c,'pessimist'))for(const die of ['w','s','q'])if((die==='w'&&d.w)||(die==='s'&&!d.s)||(die==='q'&&d.q))opts.push({l:`${sk.n}: reroll the ${{w:'wound',s:'success',q:'adventure'}[die]} die (2 determination)`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:sk.k,actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced}]});
  if(G.fri&&!G.fri.dead&&a.pw.includes('fri')&&G.fri.det>=2&&!fr.friUsed)for(const die of ['w','s','q'])if((die==='w'&&d.w)||(die==='s'&&!d.s)||(die==='q'&&d.q))opts.push({l:`Friday: reroll the ${{w:'wound',s:'success',q:'adventure'}[die]} die (2 of his determination)`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:'fri',actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:1}]});
  if(G.x){const re=(tag,l,f)=>{for(const die of ['w','s','q'])if((die==='w'&&d.w&&!(sec(c)&&sec(c).w))||(die==='s'&&!d.s)||(die==='q'&&d.q))opts.push({l:`${l}: reroll the ${{w:'wound',s:'success',q:'adventure'}[die]} die${f||''}`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:tag,actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:fr.friUsed,mag:fr.mag||tag==='mag'}]})};
   if(dt==='explore'&&has('magnifier')&&!fr.mag)re('mag','Magnifier');if(crewIs('pilgrim')&&!G.plan.pilgrim)re('pilgrim','Pilgrim');
   const sl=living().find(x=>x.k==='sailor'&&!x.used.tough&&!x.noSkills&&x.det>=1&&!tr(x,'pessimist'));if(sl&&d.w&&!(sec(c)&&sec(c).w))opts.push({l:`Just a Scratch (${sl.nm}): reroll the wound die (1 determination)`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die:'w',skill:'tough',sl:sl.i,actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:fr.friUsed,mag:fr.mag}]})}
  if(G.dark&&helpFree('d_press'))for(const die of ['w','s','q'])if(die==='w'&&(d.w||d.m)||die==='s'&&!d.s||die==='q'&&d.q)opts.push({l:`The Reporter helps (1 mind): reroll the ${{w:'wound',s:'success',q:'adventure'}[die]} die`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:'press',actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:fr.friUsed}]});if(G.sc.die6===dt)for(const die of ['w','s','q'])if(!fr.six&&(die==='w'&&(d.w||d.m)||die==='s'&&!d.s||die==='q'&&d.q)&&die===G.sc.die6f)opts.push({l:'Loaded die: throw it again',frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:'six',actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:fr.friUsed,six:1}]});
  const ms=X('sfolk')&&d.q&&living().find(x=>x.k==='missionary'&&!x.used.calm&&!x.noSkills&&x.det>=2);if(ms)opts.push({l:`Do Not Worry (${ms.nm}): no surprise card (2 determination)`,frames:[{f:'fn',k:'calm',c:ms.i,fr:JSON.parse(JSON.stringify(fr))}]});
  if(G.sc.spell)for(const die of ['w','s','q'])if((die==='w'&&d.w)||(die==='s'&&!d.s)||(die==='q'&&d.q))opts.push({l:`Secret spell (${G.sc.spell} left): reroll the ${{w:'wound',s:'success',q:'adventure'}[die]} die`,frames:[{f:'fn',k:'reroll',id:fr.id,d,die,skill:'spell',actor:fr.actor,forceAdv:fr.forceAdv,fri:fr.fri,forced:fr.forced,friUsed:fr.friUsed,mag:fr.mag}]});
  if(X('finds'))for(const [k,die,v] of [['d_bandage','w',false],['d_grog','s',true]])if(findAt(k)>=0&&(die==='w'?d.w:!d.s))opts.push({l:`${discName(k)}: ${die==='w'?'the wound does not count':'the job succeeds'}`,frames:[{f:'fn',k:'diceFix',find:k,die,v,fr:JSON.parse(JSON.stringify(fr))}],fix:die});
  const done={f:'fn',k:'outcome',id:fr.id,d,forceAdv:fr.forceAdv,actor:fr.actor,fri:fr.fri};
  if(opts.length){ask(c?c.i:'team','Keep this roll?',[{l:'Keep the roll',frames:[done]}].concat(opts),{kind:'dice',dice:d,type:dt,force:1});return}
  push(done)};
const actPos=a=>a.type==='gather'?a.tgt.pos:a.type==='explore'?a.tgt:a.type==='build'?a.tgt.cross!=null?a.tgt.cross:G.camp.pos:a.type==='special'&&SPEC(a.tgt).pos?SPEC(a.tgt).pos():null;
FN.diceFix=f=>{G.own.splice(findAt(f.find),1);lg(`Used: ${discName(f.find)}.`,'good');const fr=f.fr;fr.d[f.die]=f.v;fr.forced=1;push(fr)};
FN.reroll=fr=>{const d=Object.assign({},fr.d);const a=G.plan.acts.find(x=>x.id===fr.id);
  if(fr.skill==='press'){FN.hUse0({h:'d_press'})}else if(fr.skill==='six'){}else if(fr.skill==='fri'){G.fri.det-=2}else if(fr.skill==='mag'){}else if(fr.skill==='spell'){G.sc.spell--}else if(fr.skill==='pilgrim')G.plan.pilgrim=1;else if(fr.skill==='tough'){const x=P(fr.sl);x.used.tough=1;x.det-=1}else{const c=P(fr.actor);c.used[fr.skill]=1;c.det-=2}
  const dt=dtype(a);const mf=G.dark&&fr.die==='w'?dDie(dt):null;if(mf)d.m=mf==='mind';const nv=mf?mf==='hurt':fr.die==='w'?DICE[dt+'-wound'][rnd(6)]==='wound':fr.die==='s'?DICE[dt+'-success'][rnd(6)]==='success':DICE[dt+'-adventure'][rnd(6)]==='?';d[fr.die]=nv;
  lg(`Reroll of the ${{w:'wound',s:'success',q:'adventure'}[fr.die]} die: ${fr.die==='w'?(nv?'a wound':d.m?'a lost mind':'no wound'):fr.die==='s'?(nv?'success':'failure'):(nv?'an adventure':'no adventure')}.`);
  push({f:'fn',k:'afterRoll',id:fr.id,d,forceAdv:fr.forceAdv,actor:fr.actor,fri:fr.fri,forced:1,friUsed:fr.friUsed,mag:fr.mag,six:fr.six})};
FN.outcome=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id);if(a.type==='special'&&SPEC(a.tgt).done)SPEC(a.tgt).done();const d=fr.d;const c=fr.actor>=0?P(fr.actor):null;const ctx={actor:fr.actor,fut:true,act:a.id,pay:c?[c.i]:[]};
  if(d.w&&dtype(a)==='explore'&&useHeld('pads'))d.w=false;
  if(G.dark)dMind(a,fr,c);if(d.w){if(c)wound(c,1,'a mishap');else friWound(1)}
  if(G.over)return;
  const advFrames=[];const sw=a.type==='special'&&SPEC(a.tgt).advWound;
  if(d.q||fr.forceAdv){if(SC().risk&&!fr.fri)advFrames.push(SC().risk(dtype(a),fr.actor));else if(c&&c.npc&&!c.nat){wound(c,1,'work that is too hard')}else if(sw){if(c)wound(c,1,'rough water');else friWound(1)}else if(fr.fri){friWound(1)}else advFrames.push({f:'fn',k:'adventure',deck:dtype(a)||'explore',ctx:Object.assign({},ctx,advCtx(a))})}
  if(G.over)return;if(SC().moreAdv&&SC().moreAdv(a)){if(fr.fri)friWound(1);else advFrames.push({f:'fn',k:'adventure',deck:dtype(a),ctx:Object.assign({},ctx,advCtx(a))})}if(SC().rolled)SC().rolled(a,d.s,ctx);
  if(!d.s){lg(`${actLabel(a)} fails.`,'bad');if(c)xFailed(a,c);if(c&&c.npc&&!c.nat);else if(c)gainDet(c,2);else if(fr.fri&&G.hand!=='crew'&&G.fri&&!G.fri.dead){G.fri.det+=2;lg('Friday gains 2 determination.','good')}push(...packFind(a,ctx),...advFrames);return}
  if(advFrames.length&&!fr.fri&&dPre(dtype(a))){push(...advFrames,{f:'fn',k:'success',id:a.id,ctx},...packFind(a,ctx));return}
  push({f:'fn',k:'success',id:a.id,ctx},...packFind(a,ctx),...advFrames)};
// the backpack: whoever carries it today draws 2 finds after each exploring job and keeps one
function packFind(a,ctx){if(a.type!=='explore'||!G.kept.m_backpack||G.discs.length<1||G.toolBy&&G.toolBy.pack!=null&&G.toolBy.pack!==ctx.actor)return [];(G.toolBy=G.toolBy||{}).pack=ctx.actor;return [{f:'fn',k:'packPick',ctx}]}
FN.packPick=fr=>{const l=G.discs.splice(0,2);if(!l.length)return;ask(fr.ctx.actor>=0?fr.ctx.actor:'team','The backpack: which find do we keep?',l.map(k=>({l:`${discName(k)}: ${discText(k)}`,frames:[{f:'fn',k:'packKeep',k1:k,ctx:fr.ctx}]})),{kind:'disc'})};
FN.packKeep=fr=>{G.own.push({k:fr.k1,fut:true,act:fr.ctx.act});lg(`Kept: ${discName(fr.k1)}. The other goes out of the game.`,'good')};
function advCtx(a){if(a.type==='gather'){const s=srcs(a.tgt.pos).find(x=>x.i===a.tgt.i);return {pos:a.tgt.pos,srcI:a.tgt.i,gres:s&&RAW[s.s]||(s&&s.s==='wood'?'wood':'food')}}if(a.type==='explore')return {pos:a.tgt,explore:1};return {}}
FN.success=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id);const ctx=fr.ctx;if(G.dfail){G.dfail=0;lg(`${actLabel(a)} fails after all.`,'bad');return}
  // the Carpenter may still save 1 wood when the job is done
  if(a.type==='build'&&!fr.saved&&G.plan.thrifty==null&&actCost(a).wood>0){const k=living().find(c=>c.k==='carpenter'&&!c.used.thrifty&&!c.noSkills&&c.det>=2);if(k){ask(k.i,`${actLabel(a)}: save 1 wood?`,[{l:'Save 1 wood (2 determination)',frames:[{f:'fn',k:'saveWood',c:k.i,id:a.id},Object.assign({},fr,{saved:1})]},{l:'No',frames:[Object.assign({},fr,{saved:1})]}],{kind:'save',force:1});return}}
 const c=ctx.actor>=0?P(ctx.actor):null;
  if(a.type==='build'&&SC().buildOff&&SC().buildOff(a))return;
  if(a.type==='build'){const cost=actCost(a);for(const r in cost)if(cost[r])pay(r,cost[r],payers(ctx),false);if(G.tok.build.wood&&cost.wood)delete G.tok.build.wood;if(cost.stone&&G.tok.build.stone)delete G.tok.build.stone;
    const t=a.tgt.k;if(t==='shelter'){G.camp.shelter=true;for(const w of living())if(w.sec==='cold')secEnd(w,'a warm place at last');lg(' A shelter is built!','big');fx('build')}else if(t==='roof')roofPal('roof',1);else if(t==='pal')roofPal('pal',1);else if(t==='weapon')weapon(1);
    else if(t==='cross')SC().built&&SC().built('cross',ctx.actor,a.tgt.cross);else completeInv(t,ctx.actor,false,true);return}
  if(a.type==='gather'){const s=srcs(a.tgt.pos).find(x=>x.i===a.tgt.i);if(!s)return;if(G.dark&&trapShut(s.s)){dTrap(s.s,ctx);return}const r=RAW[s.s]||(s.s==='wood'?'wood':'food');if(G.map[a.tgt.pos].exh[a.tgt.i]==='lost'){delete G.map[a.tgt.pos].exh[a.tgt.i];lg('We find the lost food place again.','good');return}let n=SCENARIOS[G.scen].gather2?2:1;const m=G.map[a.tgt.pos];if(r==='food'&&m.tok.food&&!s.tok||r==='wood'&&m.tok.wood||r==='stone'&&m.tok.stone)n++;
    for(const it of ['basket','sack'])if(hadItem(it)&&!G.plan.used[it]&&!(SC().itemWhy&&SC().itemWhy(it,ctx.actor))){G.plan.used[it]=1;n++}
    lg(`${c?c.nm:handN()} gathers ${n} ${r}.`,'good');gain(r,n,ctx);if(SC().gathered)SC().gathered(a.tgt.pos,s.s,r,n,ctx,s.i);if(G.x)xGathered(a,s,n,ctx);if(G.dark)dGathered(a,s,ctx);return}
  if(a.type==='explore'){if(G.dark&&G.plan.bless===ctx.actor)push({f:'fn',k:'blessed',id:a.id,ctx});exploreTile(a.tgt,ctx)}
  if(a.type==='special'){if(!isAttack(a))lg(`${actLabel(a)}: success!`,'good');SPEC(a.tgt).win(ctx)}};
function exploreTile(pos,ctx,picked){
  if(!picked&&(has('canoe')||SC().twoLands&&SC().twoLands())&&G.tileDeck.length>1){const two=G.tileDeck.slice(0,2);ask(ctx.actor>=0?ctx.actor:'team',SC().twoLands&&SC().twoLands()?'The ground shakes and we see two lands. Which one do we take?':'The canoe finds two lands. Which one do we take?',two.map((n,i)=>({l:landWords(n),d:SC().twoLands&&SC().twoLands()?i?'Broken ground: every job there costs 1 life.':'Shaky ground: the next good throw there must be thrown again.':undefined,frames:[{f:'fn',k:'canoeLand',n,back:two[1-i],pos,ctx}]})),{kind:'tiles'});return}
  const pre=SC().landAt?SC().landAt(pos):null,no=pre!=null?pre:G.tileDeck.shift();if(no==null)return;const m=G.map[pos];m.tile=no;const t=tileOf(no);G.stats.explored++;
  const before=new Set();for(const x of G.map)if(x.id!==pos){const tt=tileAt(x.id);if(tt&&!x.cov&&!x.fort)before.add(tt.terr)}
  lg(` New land at place ${pos+1}: ${t.terr}${t.src.length?' with '+t.src.join(' and '):''}${t.shelter?', a natural shelter':''}.`,'big');fx('explore',pos);
  if(!before.has(t.terr))lg(`First ${t.terr} found: new inventions may now be possible.`,'good');
  if(G.kept.x_chart){delete G.kept.x_chart;m.chart=1;lg('The red dot on our chart is right here! One exploring job can dig for treasure.','good')}
  if(m.tok.scorch){delete m.tok.scorch;push({f:'fn',k:'exhaustOn',p:pos,who:ctx.actor})}
  if(t.beast&&SCENARIOS[G.scen].lairs){const k=takeBeast('beast');if(k){G.hunt.unshift(k);lg('A lair! Tomorrow morning this animal comes to our camp.','bad')}}else if(t.beast&&G.beast.length){G.hunt.push(G.beast.shift());shuffle(G.hunt);lg('Animal tracks: a new beast joins the hunting grounds.')}
  if(SC().land)SC().land(t,pos,ctx);if(G.noFinds){G.noFinds--;lg('Marks on the trees: no finds here.')}else if(!(SC().noFinds&&SC().noFinds(t)))drawDiscs(t.disc,ctx);if(G.x)xLand(t,pos,G.stats.explored===2&&G.firstLand==null,ctx);
  if(t.totem)SC().totem&&SC().totem(pos,ctx)}
FN.saveWood=fr=>{const c=P(fr.c);c.det-=2;c.used.thrifty=1;G.plan.thrifty=fr.id;lg(`${c.nm} saves 1 wood.`,'good')};
FN.canoeLand=fr=>{if(SC().twoLands&&SC().twoLands())(G.tokNext=G.tokNext||[]).push([fr.pos,G.tileDeck.indexOf(fr.n)===0?'reroll':'hurt']);G.tileDeck=shuffle(G.tileDeck.filter(n=>n!==fr.n));G.tileDeck.unshift(fr.n);exploreTile(fr.pos,fr.ctx,1)};
FN.adventure=fr=>{const deck=fr.deck;if(!G.adv[deck].length){G.adv[deck]=shuffle(G.advDisc.filter(k=>CARD[k].deck===deck));G.advDisc=G.advDisc.filter(k=>CARD[k].deck!==deck)}const k=G.adv[deck].shift();if(!k)return;const c=CARD[k];
  beat('adventure',{card:k,deck});lg(`Adventure: ${c.n}.`,'big');fx('adventure',k);G.lastAdv=k;const ctx=Object.assign({},fr.ctx,{card:k});
  if(c.decide){ask(ctx.actor>=0?ctx.actor:'team',`Adventure: ${c.n}`,[{l:advDecideLabel(c,0),ops:c.decide[0],ctx,frames:[{f:'fn',k:'advDiscard',card:k}]},{l:advDecideLabel(c,1),ops:c.decide[1],ctx,frames:[{f:'fn',k:'advShuffle',card:k,who:ctx.actor}]}],{kind:'adv',card:k,force:1});return}
  if(c.shuffle)push({f:'fn',k:'advShuffle',card:k,who:ctx.actor});else push({f:'fn',k:'advDiscard',card:k});ops(c.ops,ctx)};
function advDecideLabel(c,i){const o=c.decide[i];if(i===0)return o.length?`${opsText(o)} (then the card is gone)`:'Leave it (discard the card)';return `${opsText(o)||'Keep it'} (the card goes into the event deck: “${c.ev.n}” may strike later)`}
// one more build job at once, by whoever drew the card, as if with one pawn: the dice are always thrown
FN.extraBuild=fr=>{const c=fr.actor>=0?P(fr.actor):null;const mine={food:0,wood:0,fur:0};for(const b of G.plan.acts)if(!b.done){const k=actCost(b);for(const r in k)mine[r]+=k[r]}
  const o=[],add=(k,pay,alt)=>{const a={id:G.plan.nextId,type:'build',tgt:{k},alt:alt||0,pw:[c?`c${c.i}_0`:'fri'],pay:pay||'wood',forceRoll:1};const q=actCost(a);if(G.res.wood-mine.wood<q.wood||G.res.fur-mine.fur<q.fur||G.res.food+G.res.pfood-mine.food<q.food)return;
    o.push({l:`Build ${buildName(a.tgt)}${Object.keys(q).filter(r=>q[r]).length?` (${Object.keys(q).filter(r=>q[r]).map(r=>q[r]+' '+r).join(', ')})`:''}`,key:k,frames:[{f:'fn',k:'extraGo',a}]})};
  const planned1=k=>G.plan.acts.some(a=>a.type==='build'&&a.tgt.k===k),roofOk=campTile()&&campTile().shelter||G.camp.shelter&&!planned1('shelter');
  if(!hasShelter()&&!planned1('shelter'))for(const p of payOpts())add('shelter',p);if(roofOk)for(const k of ['roof','pal'])for(const p of payOpts())add(k,p);add('weapon');
  for(const k of G.inv.board.concat(Object.keys(SCENARIOS[G.scen].invs||{}),c&&ownInv(c.k)||[])){if(k==='cross'||G.inv.built[k]||planned1(k)||(G.inv.pending||[]).some(q=>q.k===k)||invWhy(k,c))continue;const I=invReq(k);if(I.alt)I.alt.forEach((x,i)=>add(k,'wood',i));else add(k)}
  if(!o.length){lg('There is nothing we could build now.');return}ask(fr.actor>=0?fr.actor:'team','One more build job right now. What?',o,{kind:'xbuild'})};
FN.extraGo=fr=>{const a=Object.assign({},fr.a,{id:G.plan.nextId++});G.plan.acts.push(a);push({f:'fn',k:'resolve',id:a.id})};
FN.advDiscard=fr=>{if(G.dark){if(CARD[fr.card].again){G.adv[CARD[fr.card].deck].push(fr.card);shuffle(G.adv[CARD[fr.card].deck]);lg('The card goes back into its pile.');return}if(G.noDisc===fr.card){G.noDisc=null;return}}G.advDisc.push(fr.card)};
FN.advShuffle=fr=>{const gm=fr.who>=0?P(fr.who):null;if(gm&&gm.k==='gamer'&&!fr.asked&&!gm.used.cheat&&!gm.noSkills&&gm.det>=3){ask(gm.i,`Try Again: throw “${cname(fr.card)}” away for good?`,[{l:'Throw it away (3 determination)',frames:[{f:'fn',k:'cheat',c:gm.i,card:fr.card}]},{l:'No, it may come back',frames:[Object.assign({},fr,{asked:1})]}],{kind:'first',force:1});return}G.ev.deck.push(fr.card);shuffle(G.ev.deck);lg('The card is shuffled into the event deck.')};
FN.cheat=fr=>{const c=P(fr.c);c.det-=3;c.used.cheat=1;G.advDisc.push(fr.card);lg('The card is gone for good.','good')};
FN.endActions=fr=>{G.hand=null;G.itemsAway=0;G.actGain=null;for(const i of G.items)delete i.fut;const haul=goods().filter(r=>G.fut[r]).map(r=>`+${G.fut[r]} ${RNAME[r]}`);const finds=G.own.some(o=>o.k==='fallentree'||o.k==='larvae');if(haul.length||finds){beat('finds',{});if(haul.length)lg(`The day’s haul reaches camp: ${haul.join(', ')}.`,'good')}
  for(const r of goods()){if(G.fut[r]){G.res[r]+=G.fut[r];G.fut[r]=0}}if(G.dark)dActsEnd();for(const o of G.own)if(o.who==null)o.fut=false;for(const q of (G.inv.pending||[])){G.inv.built[q.k]=1;doInv(q.k)}G.inv.pending=[];
  // markers that came during the work count from now on
  for(const [a,b,v] of G.tokNext||[]){if(typeof a==='number'){if(!G.map[a].down)G.map[a].tok[b]=v||1}else putTok(a,b)}G.tokNext=[];
  // trade-in-now finds
  for(let i=G.own.length-1;i>=0;i--){const o=G.own[i],d=DISCS[o.k],F=d.sc!=null&&SCENARIOS[G.scen].finds[d.sc];if(!o.fut&&F&&F.now){G.own.splice(i,1);lg(`At once: ${F.n}.`,'bad');ops(F.ops,{actor:o.by>=0?o.by:G.first,pay:[o.by>=0?o.by:G.first]})}}
  for(let i=G.own.length-1;i>=0;i--){const k=G.own[i].k;if(!G.own[i].fut&&(k==='fallentree'||k==='larvae'))useDisc(i,true)}
  G.xp=G.xp.filter((x,i)=>!(G.plan.acts.some(a=>a.pw.includes('xp'+i))&&x.uses<=1)).map((x,i)=>x);
  for(const a of G.plan.acts){if(a.pw.includes('hammer')){const it=G.items.find(i=>i.k==='hammer');if(it)it.uses--}}
  G.items=G.items.filter(i=>i.uses>0);G.plan.acts.forEach(a=>a.done=true);G.phase='actdone';if(G.dark)push(...G.chars.filter(c=>c.gone).map(c=>({f:'fn',k:'dGone',c:c.i})),{f:'fn',k:'treasures'},{f:'fn',k:'afterActs'});else push({f:'fn',k:'treasures'},{f:'fn',k:'afterActs'})};
// treasures found today reach the camp last: now they work
FN.treasures=fr=>{const l=(G.futT||[]).filter(t=>t.who==null);G.futT=(G.futT||[]).filter(t=>t.who!=null);push(...l.map(t=>({f:'fn',k:'takeT',t})))};
FN.takeT=fr=>{lg(`Treasure: ${cname(fr.t.k)}.`,'good');takeMys(fr.t.k,fr.t.ctx)};
FN.afterActs=fr=>{SC().afterActions&&SC().afterActions()};
// ---------- weather ----------
FN.weather=fr=>{if(!fr.sk&&SC().sky0){G.phase='weather';push(Object.assign({},fr,{sk:1}));SC().sky0();return}G.phase='weather';beat('weather');const S=SCENARIOS[G.scen];const dice=fr.keep?fr.keep.slice():(wxTab()[G.round]||[]).slice();if(G.wx.animals&&!fr.keep)dice.push('animals');if(G.dark&&dSky(dice,fr))return;
  if(!fr.re&&dice.length&&SC().skyAgain&&SC().skyAgain([...new Set(dice)]))return;
  let rain=G.wx.rain,snow=G.wx.snow;const out=[];const roll=G.wxEarly||{};
  for(const d of new Set(dice)){if(d==='rain'){const f=roll.rain||DICE['weather-rain'][rnd(6)];out.push('rain die: '+f);if(f==='1 rain')rain++;else if(f==='2 rain')rain+=2;else snow++}
    if(d==='snow'){const f=roll.snow||DICE['weather-winter'][rnd(6)];out.push('winter die: '+f);if(f==='1 snow')snow++;else if(f==='2 snow')snow+=2;else rain+=2}
    if(d==='animals'){let f=roll.animals||dRed(DICE['weather-animals'][rnd(6)]);if(f!=='blank'&&useHeld('noAnimals')||/strength/.test(f)&&useHeld('noFight')){f='blank';out.push('no animals')}if(G.kept.sc_powder&&f!=='blank'){delete G.kept.sc_powder;f=DICE['weather-animals'][rnd(6)];out.push('gunpowder reroll');}out.push('animals die: '+f);G.wxAnimal=f}}
  if(!dice.includes('animals'))G.wxAnimal=null;
  G.wxNow={rain,snow,storm:G.wx.storm,animal:G.wxAnimal,out};G.lastWx=Object.assign({},G.wxNow,{round:G.round});
  if(!dice.length&&!rain&&!snow&&!G.wx.storm){lg('Weather: calm.');G.wx={rain:0,snow:0,storm:0,animals:0};return}
  lg(`Weather: ${out.map(x=>x.replace(/^rain die: /,' rain die shows ').replace(/^winter die: /,'❄️ winter die shows ').replace(/^animals die: /,' animals die: ')).join(', ')||'no weather dice'}${G.wx.rain||G.wx.snow||G.wx.storm?', plus clouds from event cards':''} → ${rain} rain cloud${rain===1?'':'s'}, ${snow} snow cloud${snow===1?'':'s'}${G.wx.storm?', a storm':''}.`,'big');fx('weather');
  push({f:'fn',k:'needNight',w:1},{f:'fn',k:'weather2'});
  // optional helps: the Cook's moonshine
  const cook=living().find(c=>c.k==='cook'&&!c.used.moonshine&&!c.noSkills&&c.det>=3);if(cook&&(rain+snow>G.camp.roof||snow)){ask(cook.i,`Tonight: ${[rain?rain+' rain':'',snow?snow+' snow':''].filter(Boolean).join(' and ')} cloud${rain+snow===1?'':'s'}, roof ${G.camp.roof}. Use Moonshine?`,[{l:'No',d:'Keep the weather as it is.',frames:[]}].concat(rain?[{l:'Ignore 1 rain cloud (3 determination)',d:'One rain cloud does no harm tonight. Costs 3 determination.',frames:[{f:'fn',k:'moon',m:'rain',c:cook.i}]}]:[],snow?[{l:'Turn 1 snow cloud into rain (3 determination)',d:'Rain is milder than snow. Costs 3 determination.',frames:[{f:'fn',k:'moon',m:'snow',c:cook.i}]}]:[]),{kind:'weather'})}};
// before the evening and before supper: short of food? then we may use what gives some
FN.needNight=fr=>{if(fr.w){const w=G.wxNow,own=G.own.filter(o=>!o.fut),soft=(SC().clouds?99:0)+(has('furnace')&&w.snow?1:0)+(own.some(o=>o.k==='leaves')&&w.rain?1:0),n=Math.max(0,w.rain+w.snow-soft-Math.min(w.snow,G.kept.m_blankets||0)-G.camp.roof)+(w.animal==='discard 1 food'?1:0);push({f:'fn',k:'aid',kind:'food',n});if(w.animal==='palisade -1'||w.storm)push({f:'fn',k:'aid',kind:'pal',n:(w.storm?1:0)+(w.animal==='palisade -1'?1:0)});return}
  push({f:'fn',k:'aid',kind:'food',n:inCamp().length})};
FN.moon=fr=>{const c=P(fr.c);c.used.moonshine=1;c.det-=3;if(fr.m==='rain')G.wxNow.rain=Math.max(0,G.wxNow.rain-1);else{G.wxNow.snow--;G.wxNow.rain++}lg(`${c.nm} brews something strong: the weather bites less.`,'good')};
FN.weather2=fr=>{const w=G.wxNow;
  if(w.animal&&SC().animal){SC().animal(w.animal);w.animal=null;if(G.over)return}
  if(w.animal==='magic beast 3')dRedNight();
  if(has('furnace')&&w.snow){w.snow--;lg('The furnace keeps 1 snow cloud off.','good')}
  while(w.snow&&useHeld('skipSnow'))w.snow--;
  if(G.kept.m_clothes&&w.snow){w.snow--;w.rain++}
  while(G.kept.m_blankets&&w.snow){G.kept.m_blankets--;w.snow--;lg('Wool blankets keep out 1 snow cloud.','good');if(!G.kept.m_blankets)delete G.kept.m_blankets}
  const li=G.own.findIndex(o=>o.k==='leaves'&&!o.fut);if(li>=0&&w.rain&&w.rain+w.snow>G.camp.roof){G.own.splice(li,1);w.rain--;lg('Big leaves keep out 1 rain cloud.','good')}
  while(w.rain&&w.rain+w.snow>G.camp.roof&&useHeld('skipRain'))w.rain--;
  // heating: 1 wood per snow cloud
  const over=SC().clouds?0:Math.max(0,w.rain+w.snow-G.camp.roof);if(SC().clouds){SC().clouds(w);if(G.over)return}else if(w.snow){const miss=pay('wood',w.snow,inCamp(),true);if(miss){lg(`Not enough wood to keep warm (${miss} short).`,'bad');for(const c of inCamp())wound(c,miss,'the cold');crewWx(miss,'the cold')}}
  // clouds against the roof
  if(over){lg(`${over} cloud${over>1?'s get':' gets'} past the roof: ${over} food and ${over} wood are ruined.`,'bad');for(let i=0;i<over;i++){const m1=pay('food',1,inCamp(),true),m2=pay('wood',1,inCamp(),true);if(m1+m2){for(const c of inCamp())wound(c,m1+m2,'soaked and cold');crewWx(m1+m2,'soaked and cold')}}}
  if(w.animal==='discard 1 food'){const m=pay('food',1,inCamp(),true);if(m)for(const c of inCamp())wound(c,1,'hungry animals')}
  if(w.animal&&G.sc.palToo){lg('The bank is loose: the palisade suffers too.','bad');roofPal('pal',-1,false,false,inCamp())}
  if(w.animal==='palisade -1'){roofPal('pal',-1,false,false,inCamp().filter(c=>!tr(c,'child')))}
  push({f:'fn',k:'weather3'});if(w.animal==='fight beast strength 3'){const st=G.sc.wild5?5:3;lg(`Hungry animals attack the camp (strength ${st} vs weapon ${G.weapon}).`,'bad');push({f:'fn',k:'fight',beast:{n:'hungry animals',str:st},who:-2,ctx:{}})}};
FN.weather3=fr=>{const w=G.wxNow;if(G.over)return;
  if(w.storm){lg('The storm batters the camp.','bad');roofPal('pal',-1,false,false,inCamp())}
  G.wx={rain:0,snow:0,storm:0,animals:0};SC().afterWeather&&SC().afterWeather()};
// ---------- night ----------
FN.night=fr=>{if(G.dark&&G.night.brk){push({f:'fn',k:'brkNight'},fr);return}if(!fr.fed){push({f:'fn',k:'needNight'},Object.assign({},fr,{fed:1}));if(SC().nightfall)SC().nightfall();return}G.phase='night';beat('night');lg('Night falls.','step');fx('night');const eaters=inCamp().filter(c=>!(G.sc&&G.sc.fast===c.i));if(G.tonight&&G.tonight.length&&!fr.gift){push(Object.assign({},fr,{gift:1}));xNight();return}
  // out in the wild we eat what we carry, or go hungry; the rest of the fresh food spoils
  for(const c of living())if(c.out){const b=c.out.box=c.out.box||{};if(b.food>0)b.food--;else if(b.pfood>0)b.pfood--;else wound(c,2,'hunger in the wild');b.food=0;(G.outBox=G.outBox||{})[c.i]=b}if(G.over)return;
  const need=eaters.length;const have=G.res.food+G.res.pfood;
  if(have>=need){pay('food',need,[],true);lg(`Everyone eats (${need} food).`);if(G.x)xSupper()}else{const hungry=need-have;pay('food',have,[],true);const ld=eaters.find(c=>tr(c,'leader'));if(ld&&hungry<eaters.length){wound(ld,2,'hunger');if(hungry>1)for(const c of eaters.filter(c=>c!==ld).sort((a,b)=>lifeN(b)-lifeN(a)).slice(0,hungry-1))wound(c,2,'hunger');push({f:'fn',k:'night2'});return}
    const o=eaters.slice().sort((a,b)=>(CHARS[b.k].die-b.w)-(CHARS[a.k].die-a.w));const starve=o.slice(0,hungry);
    if(eaters.some(hum)&&hungry<eaters.length){push({f:'fn',k:'night2'});ask('team',`Only ${have} food for ${need} castaways. Who goes hungry (2 wounds each)?`,combos(eaters,hungry).map(g=>({l:g.map(c=>`${c.nm}, ${CHARS[c.k].die-c.w} life left`).join(' and '),frames:[{f:'fn',k:'starve',ids:g.map(c=>c.i)}]})),{kind:'starve'});return}
    for(const c of starve)wound(c,2,'hunger')}
  push({f:'fn',k:'night2'})};
function combos(arr,k){const out=[];const go=(s,acc)=>{if(acc.length===k){out.push(acc.slice());return}for(let i=s;i<arr.length;i++){acc.push(arr[i]);go(i+1,acc);acc.pop()}};go(0,[]);return out.slice(0,20)}
FN.starve=fr=>{for(const i of fr.ids)wound(P(i),2,'hunger')};
FN.night2=fr=>{if(G.over)return;SC().nightKids&&SC().nightKids();if(G.over)return;
  if(G.night.food){for(let k=0;k<G.night.food;k++){for(const c of inCamp()){if(G.res.food+G.res.pfood>0)pay('food',1,[],true);else wound(c,1,'not enough to eat')}}G.night.food=0}
  if(G.fri&&!G.fri.dead){} // Friday does not eat
  // healing that food or items allow tonight (optional)
  push({f:'fn',k:'night3'});nightHeals()};
function nightHeals(){const opts=[];const hurt=inCamp().filter(c=>c.w>0),hasFood=G.res.food+G.res.pfood>0,dz=hasFood&&inCamp().find(c=>c.sec==='dizzy');if(!hurt.length&&!(crewUp()&&G.crew.w)&&!dz)return;
  if(G.x){if(has('oillamp')&&!G.night.lamp&&(hurt.length||crewUp()&&G.crew.w))opts.push({l:'Glass Lamp: heal 1',k:'lamp'});const dk=hurt.find(c=>tr(c,'drunk'));if(dk&&hasFood&&!G.night.drunk)opts.push({l:`${dk.nm} (Drinker): 1 food heals 1 wound`,k:'drunk'});if(dz)opts.push({l:`${dz.nm} eats 1 more food and is no longer dizzy`,k:'dizzy'})}
  if(has('pot')&&!G.night.pot&&hasFood)opts.push({l:'Pot: 1 food heals 1 wound',k:'pot'});if(has('fireplace')&&!G.night.fire&&hasFood)opts.push({l:'Fireplace: 1 food heals 2 wounds',k:'fire'});
  const rum=G.items.find(i=>i.k==='rum'&&i.uses>0);if(rum)opts.push({l:`Flask of Rum: heal 1 (${rum.uses} left)`,k:'rum'});
  if(G.kept.m_barrel===1)opts.push({l:'Water Cask: everyone heals 1 (once)',k:'barrel'});if(G.kept.m_wine)opts.push({l:'Bottle of Brandy: heal 2 (once)',k:'wine'});
  const vi=G.own.findIndex(o=>o.k==='veggies'&&!o.fut);if(vi>=0&&has('pot'))opts.push({l:'Wild vegetables: heal 2',k:'veg'});
  if(living().some(c=>c.k==='cook'&&!c.used.remedy&&!c.noSkills&&c.det>=2)&&hasFood)opts.push({l:'Home Remedy (Cook, 2 determination): 1 food heals 2',k:'remedy'});
  if(!opts.length)return;
  ask('team',`Night: treat the wounded?${G.res.food&&!has('cellar')&&!G.kept.m_boxes?` (${G.res.food} food left over will spoil tonight anyway)`:''}`,[{l:'Done for tonight',frames:[]}].concat(opts.map(o=>({l:o.l,frames:[{f:'fn',k:'nheal',h:o.k}]}))),{kind:'nheal',force:1})}
FN.nheal=fr=>{const h=fr.h;push({f:'fn',k:'nhealMore'});
  if(h==='lamp'){G.night.lamp=1;healWho(1)}if(h==='drunk'){G.night.drunk=1;pay('food',1,[],true);heal(trOf('drunk'),1)}if(h==='dizzy'){pay('food',1,[],true);secEnd(living().find(c=>c.sec==='dizzy'),'a full stomach')}
  if(h==='pot'){pay('food',1,[],true);G.night.pot=1;healWho(1)}if(h==='fire'){pay('food',1,[],true);G.night.fire=1;healWho(2)}
  if(h==='rum'){const r=G.items.find(i=>i.k==='rum');r.uses--;healWho(1)}if(h==='barrel'){G.kept.m_barrel=2;for(const c of inCamp())heal(c,1)}if(h==='wine'){delete G.kept.m_wine;healWho(2)}
  if(h==='veg'){const vi=G.own.findIndex(o=>o.k==='veggies');G.own.splice(vi,1);healWho(2)}if(h==='remedy'){const ck=living().find(c=>c.k==='cook');ck.used.remedy=1;ck.det-=2;pay('food',1,[],true);healWho(2)}};
FN.nhealMore=fr=>{nightHeals()};
FN.night3=fr=>{if(G.over)return;G.items=G.items.filter(i=>i.uses>0);
  push({f:'fn',k:'night4'});
  // optionally move the camp
  const alt=SC().marching&&SC().marching()?[]:MAP[G.camp.pos].adj.filter(campCan).concat(SC().moreMoves?SC().moreMoves():[]);if(alt.length&&G.chars.some(hum)&&(G.moveAsk||SC().mustMove&&SC().mustMove())){G.moveAsk=0;push({f:'fn',k:'moveCamp'})}else if(alt.length&&!G.chars.some(hum)){const p=aiMoveCamp();if(p!=null)push({f:'fn',k:'doMove',p})}};
FN.night4=fr=>{if(G.over)return;SC().night&&SC().night();if(G.over)return;
  if(!hasShelter()&&!(SC().warm&&SC().warm())){const tent=G.dark?dTents():[];lg('No shelter: everyone sleeps in the open.','bad');for(const c of living())if(!c.out&&!tent.includes(c.i))wound(c,1,'sleeping in the open');if(crewUp()&&XCREW[G.crew.k].pawn)crewWound(1,'sleeping in the open')}
  for(const c of G.chars)if(c.out&&!c.dead){const t=c.out.pos!=null&&tileAt(c.out.pos);if(!(t&&t.shelter))wound(c,1,'a night in the wild')}
  // poison and the hidden beetle: whoever carries it is hit alone in the wild; the beetle then waits one night
  const isOut=i=>i!=null&&i>=0&&P(i)&&!!P(i).out,later=[];
  for(const b of G.night.bad||[]){if(isOut(b.c)){if(b.late){later.push({c:null,n:b.n});continue}wound(P(b.c),b.n,'a bad night')}else for(const c of inCamp())wound(c,b.n,'a bad night')}G.night.bad=later;
  if(!has('medicine'))for(const i of G.webs||[])wound(i===-1?'fri':P(i),1,'the web’s poison');
  if(G.over)return;push({f:'fn',k:'night5'});if(SC().evening)push(...SC().evening());
  const fv=G.night.fever||[];G.night.fever=[];for(const x of fv){if(isOut(x.c))wound(P(x.c),2,'fever');else push({f:'fn',k:'fever',n:2*living().length})}};
// the fever: twice as many wounds as castaways, shared out as we like (Friday may take some)
FN.fever=fr=>{if(fr.n<1||G.over)return;const l=living().map(c=>({id:c.i,nm:c.nm,l:lifeN(c)}));if(G.fri&&!G.fri.dead)l.push({id:'fri',nm:'Friday',l:lifeN('fri')});l.sort((a,b)=>b.l-a.l);
  ask('team',`Fever: ${fr.n} wound${fr.n>1?'s':''} to share out. Who takes the next one?`,l.map(x=>({l:`${x.nm} (${x.l} life left)`,frames:[{f:'fn',k:'feverOn',id:x.id},{f:'fn',k:'fever',n:fr.n-1}]})),{kind:'fever'})};
FN.feverOn=fr=>{wound(fr.id==='fri'?'fri':P(fr.id),1,'fever')};
FN.night5=fr=>{if(G.over)return;
  // food spoils
  const keep=G.night.fresh||has('cellar')||G.kept.m_boxes||G.home==='home_mountains';let barrel=G.kept.m_barrel===2?Math.min(2,G.res.food):0;
  if(G.res.food&&!keep){const lost=G.res.food-barrel;if(lost>0)lg(`${lost} food spoils overnight.`,'bad');G.res.food=barrel}
  G.night.pot=0;G.night.fire=0;delete G.night.fresh;if(G.x)G.night.lamp=G.night.drunk=0;if(G.sail){G.camp.roof=Math.max(0,G.camp.roof-G.sail);G.sail=0;lg(`The old sail tears: roof ${G.camp.roof}.`)}if(G.restBan){G.restBan.n--;if(G.restBan.n<1)lg('The last maggots are gone: we can rest again.','good')}};
FN.endRound=fr=>{if(G.over)return;SC().endRound&&SC().endRound();if(G.over||G.dark&&G.sc.ended)return;if(G.cmp&&campCheck())return;
  if(G.round>=G.rounds){G.over={win:false,why:G.scen==='marooned'?'Time ran out: no ship came.':'Time ran out.'};lg('The last round ends without rescue.','bad');fx('lose');return}
  beat('daysum',{round:G.round});G.round++;if(G.chars.length>1)passFirst();G.stk.push({f:'round'})};
// ---------- invariants and test hooks ----------
function checkInvariants(){if(!G)return[];const v=[];if(G.dark){if(G.mw<0||G.hd.beast<0||G.hd.mdang<0)v.push('magic track negative');for(const c of G.chars)if(!c.npc&&(!(c.s>=0&&c.s<=5)||c.w>8||c.gone&&G.phase==='plan'&&!G.q&&!G.stk.length))v.push(c.nm+' mind or life broken '+c.s+'/'+c.w+' '+c.gone);for(const h of G.npc)if(!(h.s>=0&&h.s<=3))v.push(h.k+' helper mind '+h.s)}for(const r of goods()){if(G.res[r]<0)v.push(`${r} negative`);if(G.fut[r]<0)v.push(`future ${r} negative`)}
  if(G.camp.roof<0||G.camp.pal<0||G.weapon<0)v.push('track negative');if(G.morale<-3||G.morale>3)v.push('morale out of range');
  for(const c of G.chars){if(c.det<0)v.push(c.nm+' determination negative');if(c.w<0)v.push(c.nm+' wounds negative')}
  if(G.fri&&G.fri.det<0)v.push('Friday determination negative');
  const evs=G.ev.deck.length+G.ev.disc.length;if(evs>200)v.push('event deck runaway');
  if(!G.over&&!G.q&&!G.stk.length&&G.phase!=='plan')v.push('stuck: nothing to do in '+G.phase);
  return v}
function render_game_to_text(){if(!G)return '{}';return JSON.stringify({round:G.round,phase:G.phase,over:G.over,q:G.q&&{title:G.q.title,opts:G.q.opts.map(o=>o.l)},res:G.res,camp:G.camp,weapon:G.weapon,morale:G.morale,chars:G.chars.map(c=>({nm:c.nm,w:c.w,det:c.det,dead:c.dead})),threat:G.ev.threat.map(k=>k&&cname(k)),plan:G.plan.acts.map(actLabel),log:G.log.slice(0,6).map(l=>l.t)})}
