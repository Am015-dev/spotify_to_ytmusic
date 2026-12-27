// ---------- the advisor: today's priorities in plain words, each with a one-tap "Do it" ----------
// One source of truth: priorities() decides what matters, doJob() is the only way the advisor places pawns
// (it never leaves an illegal plan), and suggestPlan() fills the priorities in order before the computer adds the rest.
function humanFree(){const hs=new Set(G.chars.filter(c=>c.human).map(c=>c.i));const placed=placedIds();const hm=typeof helperMine!=='function'||helperMine();return allPawns().filter(p=>!placed.has(p.id)&&(p.c==null?hm:hs.has(p.c)))}
function jobPlanned(type,tgt){const key=JSON.stringify(tgt);return G.plan.acts.some(a=>a.type===type&&JSON.stringify(a.tgt)===key)}
const lifeLeft=c=>CHARS[c.k].die-c.w;
const NEAR_DEATH=3;
// hard rule: a castaway this close to death rests (unless the rules forbid it this round)
function nearDeath(c){return !!c&&!c.dead&&!c.npc&&!c.out&&lifeLeft(c)<=NEAR_DEATH}
function restPlanned(ci){return G.plan.acts.some(a=>a.type==='rest'&&a.pw.some(p=>{const q=pawnInfo(p);return q&&q.c===ci}))}
function pawnGroup(ids){const n={};for(const id of ids){const p=pawnInfo(id);const k=p?pawnLabel(p):'?';n[k]=(n[k]||0)+1}return Object.entries(n).map(([k,v])=>v>1?`${k} ×${v}`:k).join(' + ')}
function planLegal(){return !planProblems().some(x=>!/still has a pawn/.test(x))}
function planSig(){return G?JSON.stringify(G.plan.acts.map(a=>[a.type,a.tgt,a.pw]))+G.round+G.phase:''}
// who will be first player tomorrow (the marker passes at the end of the round)
function nextFirst(){const n=G.chars.length;if(n<2)return firstC();let i=G.first;for(let k=0;k<n;k++){i=(i+1)%n;if(!P(i).dead&&!P(i).npc)break}return P(i)}
// place pawns for a job: a sure success if the pawns allow it, otherwise the minimum that rolls the dice.
// On any problem the plan is put back exactly as it was and the reason is returned.
function doJob(type,tgt,alt,lead){if(!planOpen())return 'not planning now';
  const snap=JSON.stringify(G.plan),la=UI.lastAct;const fail=m=>{G.plan=JSON.parse(snap);UI.lastAct=la;return m};
  if(lead!=null&&!P(lead).human)return hum(P(lead))?`Another player plans the ${P(lead).nm}.`:`${P(lead).nm} is a computer castaway and plans their own pawns.`;
  const n=actNeed({type,tgt,alt:alt||0,pw:[]});const free=humanFree();
  const chars=free.filter(p=>p.c!=null&&!P(p.c).npc&&!placeWhy(p.id,type,tgt,alt));
  // the healthiest castaway leads; someone close to death is kept for resting
  const score=p=>lifeLeft(P(p.c))-(nearDeath(P(p.c))&&type!=='rest'?100:0);
  let leadP=lead!=null?chars.find(p=>p.c===lead):chars.slice().sort((a,b)=>score(b)-score(a))[0];
  if(!leadP&&lead==null)leadP=free.find(p=>p.f&&!placeWhy(p.id,type,tgt,alt));
  if(!leadP){const cs=free.filter(p=>p.c!=null);if(lead!=null)return `${P(lead).nm} has no free pawn.`;if(!cs.length)return 'Every castaway pawn already has a job.';const w=placeWhy(cs[0].id,type,tgt,alt);return w?w.charAt(0).toUpperCase()+w.slice(1)+'.':'No free castaway can do that.'}
  let e=place(leadP.id,type,tgt,alt);if(e)return fail(e);const act=G.plan.acts.find(x=>x.id===UI.lastAct);
  let want=n.max-act.pw.length;const add=p=>{if(want<=0||pawnWhy(p.id,act))return;const q=pawnInfo(p.id);if(q.c!=null)act.pw.unshift(p.id);else act.pw.push(p.id);want--};
  for(const p of humanFree().filter(p=>p.x))add(p);for(const p of humanFree().filter(p=>p.f))add(p);
  // a second character pawn only when it turns a gamble into a sure thing (or the job needs it); never the pawn someone near death rests with
  const needMin=()=>n.need-act.pw.length;
  for(const p of humanFree().filter(p=>p.c!=null&&!P(p.c).npc&&!(nearDeath(P(p.c))&&!restPlanned(p.c))).sort((a,b)=>(a.c===leadP.c?-1:1)))if(want>0&&(needMin()>0||want<=1))add(p);
  if(act.pw.length<n.need)return fail(`Needs ${n.need} pawns: you have ${free.length} free.`);
  if(!afford(act)){const c=actCost(act);const need=Object.entries(c).filter(([r,v])=>v).map(([r,v])=>v+' '+RNAME[r]).join(' + ');return fail(`${actLabel(act)} needs ${need}: you have ${G.res.wood-committed(act.id).wood} wood free.`)}
  const bad=planProblems().filter(x=>!/still has a pawn/.test(x));if(bad.length)return fail(bad[0]);
  return null}
// can the advisor do this job now? If not, can it free a pawn from a less important job? (plan is left untouched)
function jobCheck(p,keep){const snap=JSON.stringify(G.plan),la=UI.lastAct;const back=()=>{G.plan=JSON.parse(snap);UI.lastAct=la};
  const r=doJob(p.act.type,p.act.tgt,p.act.alt,p.lead);back();if(!r)return {ok:true};
  if(p.lead!=null&&!P(p.lead).human)return {why:r};
  // try moving one human pawn off a job that no higher priority needs
  const donors=[];for(const a of G.plan.acts){if(keep.some(k=>k.type===a.type&&JSON.stringify(k.tgt)===JSON.stringify(a.tgt)))continue;if(a.type==='rest'&&a.pw.some(id=>{const q=pawnInfo(id);return q&&q.c!=null&&nearDeath(P(q.c))}))continue;
    for(const id of a.pw){const q=pawnInfo(id);if(q&&q.c!=null&&P(q.c).human&&(p.lead==null||q.c===p.lead))donors.push({id,a,label:actLabel(a),nm:P(q.c).nm})}}
  const f0=plannedFood();const short0=eatersNeed()-food()-f0;const done0=allPriorities().filter(q=>q.done).map(q=>q.title);
  for(const d of donors){unplace(d.id);const r2=doJob(p.act.type,p.act.tgt,p.act.alt,p.lead);let ok=!r2&&planLegal()&&(p.key!=='food'||plannedFood()>f0);
    if(ok&&p.key!=='food'&&eatersNeed()-food()-plannedFood()>Math.max(0,short0))ok=false;if(ok){const done1=new Set(allPriorities().filter(q=>q.done).map(q=>q.title));if(done0.some(t=>!done1.has(t)&&t!==p.title))ok=false}back();if(ok)return {move:d}}
  return {why:r}}
function applyMove(p){if(!p.move)return 'nothing to move';unplace(p.move.id);const r=doJob(p.act.type,p.act.tgt,p.act.alt,p.lead);if(r)return r;return null}
// ---------- food: every way to get some today, including threat rewards and the hunt ----------
function foodIn(list){let n=0;for(const op of list||[]){if(op[0]==='res'&&(op[1]==='food'||op[1]==='pfood'))n+=op[2];if(op[0]==='resPer'&&(op[1]==='food'||op[1]==='pfood'))n+=living().length;if(op[0]==='gatherExtra')n+=0}return n}
function gatherYield(pos,i){const m=G.map[pos];const s=srcs(pos).find(x=>x.i===i);if(!s||m.exh[i]==='lost'||G.dark&&trapShut(s.s))return 0;let n=SCENARIOS[G.scen].gather2?2:1;if(s.s!=='wood'&&m.tok.food)n++;return n}
function foodOpts(){const o=[];
  for(const m of G.map){const t=tileAt(m.id);if(!t||m.id===G.camp.pos||dist(G.camp.pos,m.id)>2)continue;for(const s of srcs(m.id)){if(s.ex||s.s==='wood')continue;const tgt={pos:m.id,i:s.i};if(targetWhy('gather',tgt))continue;const n=actNeed({type:'gather',tgt});
    o.push({type:'gather',tgt,food:gatherYield(m.id,s.i),pawns:n.max,title:`${s.s==='fish'?' Fish':' Birds'} at place ${m.id+1}`,sure:true,v:gatherYield(m.id,s.i)/n.max-(m.tok.beast&&G.weapon<1?.3:0)})}}
  G.ev.threat.forEach((k,i)=>{if(!k)return;const th=CARD[k].th;const f=th.pw==='1-2'?foodIn(th.rw2):foodIn(th.rw);if(!f)return;const alt=threatAlt(i);if(alt<0)return;
    const pw=th.pw==='1-2'?2:th.pw;o.push({type:'threat',tgt:i,alt,food:f,pawns:pw,title:th.n,sure:true,v:f/pw+.2})});
  if(!targetWhy('hunt',null)&&G.weapon>=2)o.push({type:'hunt',tgt:null,food:2,pawns:2,title:'Hunt a beast',sure:true,v:.9-Math.max(0,3-G.weapon)*.3});
  return o.sort((a,b)=>b.v-a.v)}
// food already coming from today's plan
function plannedFood(){let n=0;for(const a of G.plan.acts){if(a.type==='gather'){const s=srcs(a.tgt.pos).find(x=>x.i===a.tgt.i);if(s&&s.s!=='wood')n+=gatherYield(a.tgt.pos,a.tgt.i)}
  if(a.type==='threat'){const k=G.ev.threat[a.tgt];if(k){const th=CARD[k].th;n+=foodIn(th.pw==='1-2'?(a.pw.length>=2?th.rw2:th.rw1):th.rw)}}if(a.type==='hunt')n+=2}return n}
// the first alternative of a threat card that the camp can meet right now (-1: none)
function threatAlt(i){const k=G.ev.threat[i];if(!k)return -1;const r=CARD[k].th.req||{};const n=r.alt?r.alt.length:1;for(let al=0;al<n;al++){if(targetWhy('threat',i,al))continue;if(!afford({id:-1,type:'threat',tgt:i,alt:al,pw:[]}))continue;return al}return -1}
function haveText(r){if(!r)return '';const parts=[];const one=o=>{for(const x of o.items||[])parts.push(has(x)?`a ${(INVENTIONS[x]||{}).n}`:'');if(o.weapon)parts.push(`weapon ${G.weapon}`);for(const k in o.res||{})parts.push(`${G.res[k]-committed()[k]} ${RNAME[k]}`)};(r.alt||[r]).forEach(one);const p=[...new Set(parts.filter(Boolean))];return p.length?`you have ${p.join(', ')}`:"you have none of these"}
// ---------- what can hurt tonight or at dawn ----------
function wxFoodLoss(){const c=clouds();return Math.max(0,Math.floor(c.est)-G.camp.roof)}
function clouds(){const S=SCENARIOS[G.scen];const wx=wxTab()[G.round]||[];return {dice:wx,est:wx.filter(x=>x!=='animals').length*1.5+G.wx.rain+G.wx.snow}}
function allPriorities(){const o=[];if(!planOpen())return o;const S=SCENARIOS[G.scen];const add=p=>{o.push(p);return p};
  const need=eatersNeed(),have=food(),planF=plannedFood();
  // near death: the hard rule
  for(const c of living()){if(c.npc||c.out)continue;const life=lifeLeft(c);if(!nearDeath(c))continue;
    add({w:100,red:true,icon:'',title:`${c.nm} must rest: ${life} ${life>1?'wounds':'wound'} from death`,why:`${c.human?'Put one of '+c.nm+'’s pawns on Rest':hum(c)?c.nm+'’s player should put a pawn on Rest':c.nm+' (computer) rests by itself'}: rest heals 1. If anyone dies, you all lose.`,act:{type:'rest',tgt:null},lead:c.i,done:restPlanned(c.i),confirm:` ${c.nm} is ${life} ${life>1?'wounds':'wound'} from death and not resting.`})}
  // the story chapter's checkpoint (campaign only)
  if(G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom'){const v=G.cmp.goal.value;const late=v.byDay&&G.round>=v.byDay-1;
    if(v.build==='shelter'&&!hasShelter())add({w:92,red:late,icon:'',title:'Chapter goal: build the Shelter',why:`Build ▸ Shelter by the end of day ${v.byDay}. It costs wood: gather some first if you are short. Two pawns make it certain.`,act:{type:'build',tgt:{k:'shelter'}},done:G.plan.acts.some(x=>x.type==='build'&&x.tgt&&x.tgt.k==='shelter')});
    if(v.explored&&G.stats.explored<v.explored){const t=bestExplore();
      add({w:91,red:late,icon:'',title:`Chapter goal: explore (${G.stats.explored}/${v.explored} places)`,why:`Explore ${v.explored-G.stats.explored} more place${v.explored-G.stats.explored>1?'s':''} by the end of day ${v.byDay}. Each explored ❔ place turns over a new tile.`,act:t!=null?{type:'explore',tgt:t}:null,cant:t==null?'no unexplored place in reach':null,done:G.plan.acts.some(x=>x.type==='explore')})}}
  // food for tonight
  // rain above the roof ruins food before supper: count the likely loss too
  const wxl=wxFoodLoss();const short=need+wxl-have-planF;
  if(short>0){const fo=foodOpts();const f=fo[0];const enough=f&&f.food>=short;
    const why=`${need} food needed tonight${wxl?` plus about ${wxl} the rain will likely ruin (clouds above your roof)`:''}, ${have} in store${planF?`, ${planF} planned`:''}. Anyone who goes hungry takes 2 wounds.`+(f?` Best source: ${f.title}, ${f.pawns} pawn${f.pawns>1?'s':''}${f.type==='gather'?'':' (a sure thing)'}, +${f.food} food${enough?' (enough for tonight)':''}.`:' No fish, birds or food reward in reach yet: explore to find some.');
    add({w:95,red:true,key:'food',icon:'',title:planF&&have+planF>=need?'More food: the rain will ruin some':'Find food for tonight',why,act:f?{type:f.type,tgt:f.tgt,alt:f.alt}:null,cant:f?null:planF?'every food source in reach is already in the plan':'no food source in reach',done:false,confirm:` Only ${have+planF} of ${need+wxl} food for tonight${wxl?' (with the rain)':''}: someone may go hungry (2 wounds).`})}
  if(short<=0&&planF>0)add({w:95,info:true,done:true,icon:'',title:`Food for tonight: covered (${have+planF} for ${need}${wxl?`, +${wxl} for rain`:''})`,why:''});
  if(short<=0&&(have+planF>need||G.res.food>0)){const sp=Math.max(0,G.res.food+planF-need);if(sp>0&&!has('cellar')&&!G.kept.m_boxes){const ck=living().find(c=>c.k==='cook');const hurt=living().some(c=>c.w>0);const rem=ck&&hurt&&ck.det>=2;
    add({w:34,info:true,icon:'',title:`${sp} food will spoil tonight`,why:`Fresh food keeps only one night (dry food  keeps).${rem?` ${ck.nm}: Home Remedy heals 2 wounds for 1 food, and you are offered it at night.`:' Spend pawns on wood or exploring instead of more food.'}`,skill:rem&&ck.human&&!skillWhy(ck.i,'remedy')?`${ck.i}:remedy`:null})}}
  // shelter
  if(!hasShelter()){const tb=SRP_COST[Math.min(4,Math.max(2,G.np))];const probe={id:-1,type:'build',tgt:{k:'shelter'},pw:[],pay:'wood'};const can=jobPlanned('build',{k:'shelter'})||afford(probe)||afford(Object.assign({},probe,{pay:'fur'}));
    if(can)add({w:90,icon:'',title:'Build a shelter',why:`${tb.wood} wood or ${tb.fur} fur. Without one, every castaway takes a wound each night.`,act:{type:'build',tgt:{k:'shelter'}},done:jobPlanned('build',{k:'shelter'})});
    else{const wd=bestWood(),ex=bestExplore();const freeW=G.res.wood-committed().wood;const wg=G.plan.acts.filter(a=>a.type==='gather'&&(srcs(a.tgt.pos).find(s=>s.i===a.tgt.i)||{}).s==='wood').length;
      add({w:88,icon:'',title:'Collect wood for a shelter',why:`A shelter needs ${tb.wood} wood (you have ${freeW} free). Without one, everyone takes a wound each night.${wd?'':' No wood in reach yet: explore.'}`,act:wd?{type:'gather',tgt:wd}:ex!=null?{type:'explore',tgt:ex}:null,done:freeW+wg>=tb.wood})}}
  // storm tonight
  if(G.wx.storm){const hurt=Math.max(0,G.wx.storm-G.camp.pal);const planned=G.plan.acts.filter(a=>a.type==='build'&&a.tgt.k==='pal').length;
    if(hurt>0)add({w:hurt>=Math.min(...living().map(lifeLeft))?99:78,red:hurt>=Math.min(...living().map(lifeLeft)),icon:'⛈️',title:'Storm tonight',why:`The storm knocks the palisade down by ${G.wx.storm}: palisade ${G.camp.pal} → everyone −${hurt} life. Each palisade level soaks up one storm hit.`,act:hasShelter()||jobPlanned('build',{k:'shelter'})?{type:'build',tgt:{k:'pal'}}:null,cant:hasShelter()||jobPlanned('build',{k:'shelter'})?null:'a palisade needs a shelter first',done:planned>=hurt})}
  // a beast waiting at dawn
  if(G.ev.wait){const B=BEAST[G.ev.wait];const who=nextFirst();const pw=G.plan.acts.filter(a=>a.type==='build'&&a.tgt.k==='weapon').length;const dmg=Math.max(0,B.str-G.weapon);
    if(dmg>0){const lethal=dmg>=lifeLeft(who);add({w:lethal?99:74,red:lethal,icon:'',title:`${B.n} attacks at dawn`,why:`Strength ${B.str} against weapon ${G.weapon}: ${who.nm} (first player tomorrow) takes ${dmg} wound${dmg>1?'s':''}. Weapon +1 costs ${1+G.cost.weapon} wood.`,act:{type:'build',tgt:{k:'weapon'}},done:pw>=dmg||pw>=2,confirm:lethal?` The ${B.n} at dawn would kill ${who.nm}.`:null})}}
  // weather against the roof
  const cl=clouds();
  if(cl.est>G.camp.roof&&(hasShelter()||jobPlanned('build',{k:'shelter'}))){const names=cl.dice.map(x=>({rain:' rain die',snow:'❄️ winter die',animals:' animals die'}[x])).concat(G.wx.rain?[`+${G.wx.rain} rain`]:[],G.wx.snow?[`+${G.wx.snow} snow`]:[]);
    const tb=SRP_COST[Math.min(4,Math.max(2,G.np))];const rp={id:-1,type:'build',tgt:{k:'roof'},pw:[],pay:'wood'};const canPay=jobPlanned('build',{k:'roof'})||afford(rp)||afford(Object.assign({},rp,{pay:'fur'}));
    add({w:80,icon:'☂️',title:'Raise the roof',why:`Weather tonight (${names.join(', ')}): each cloud above roof ${G.camp.roof} ruins 1 food and 1 wood, and what you can’t pay is a wound each. Roof +1 costs ${tb.wood+G.cost.roof} wood or ${tb.fur} fur.`,act:{type:'build',tgt:{k:'roof'}},cant:canPay?null:`needs ${tb.wood+G.cost.roof} wood or ${tb.fur} fur: you have ${G.res.wood-committed().wood} wood and ${G.res.fur-committed().fur} fur free`,done:jobPlanned('build',{k:'roof'})})}
  else if(!cl.dice.length&&(wxTab()[G.round+1]||[]).length&&G.camp.roof<2)add({w:40,icon:'☂️',title:'Get ready for the weather',why:`Weather dice start tomorrow. A roof keeps the clouds off your food and wood.`,act:hasShelter()||jobPlanned('build',{k:'shelter'})?{type:'build',tgt:{k:'roof'}}:null,cant:hasShelter()||jobPlanned('build',{k:'shelter'})?null:'needs a shelter first',done:jobPlanned('build',{k:'roof'})});
  if((wxTab()[G.round]||[]).includes('snow')&&G.res.wood-committed().wood<2)add({w:60,icon:'',title:'Wood for the fire',why:'Snow is coming: each snow cloud burns 1 wood for warmth, or everyone takes a wound.',act:bestWood()?{type:'gather',tgt:bestWood()}:null,cant:bestWood()?null:'no wood in reach',done:G.plan.acts.some(a=>a.type==='gather'&&(srcs(a.tgt.pos).find(s=>s.i===a.tgt.i)||{}).s==='wood')});
  // the threat that strikes at the next dawn
  if(G.ev.threat[0]&&G.ev.threat[1]){const k=G.ev.threat[0],c=CARD[k];const harm=opsValue(c.te);if(harm<0){const r=c.th.req;const al=threatAlt(0);const rq=reqText(r);
    add({w:70,icon:'',title:`Deal with “${c.n}”`,why:`It strikes at the next dawn if nobody deals with it: ${opsText(c.te)} ${c.th.pw==='1-2'?'1–2':c.th.pw} pawn${c.th.pw===1?'':'s'}${rq?`, needs ${rq}: ${haveText(r)}`:''}.`,act:al>=0?{type:'threat',tgt:0,alt:al}:null,cant:al>=0?null:`needs ${rq}`,done:jobPlanned('threat',0)})}}
  for(const g of goalSteps())add(g);
  if(G.morale<0){const nf=nextFirst();add({w:G.morale<=-2?68:50,icon:'',title:`Lift the mood (morale ${G.morale})`,why:`Tomorrow morning ${nf.nm} (first player) loses ${-G.morale}  determination, and each one they can’t pay is a wound (they have ${nf.det}). Arranging the camp gives morale +1.`,act:{type:'camp',tgt:null},done:G.plan.acts.some(a=>a.type==='camp')})}
  if(G.round<=3&&bestExplore()!=null)add({w:45,icon:'',title:'Explore the island',why:'New land brings wood, food, discoveries and the terrain your inventions need.',act:{type:'explore',tgt:bestExplore()},done:G.plan.acts.some(a=>a.type==='explore')});
  return o.filter(p=>p.act||p.cant||p.pile||p.info)}
// the list shown in the panel: not-done first by weight, each checked against the plan and the free pawns
// the same game state always gives the same list: keep it while nothing changes (the panel asks several times per render)
function priorities(){if(!planOpen())return[];const key=planSig()+'|'+G.logN+'|'+JSON.stringify(G.res)+'|'+G.chars.map(c=>c.w+':'+c.det).join(',')+'|'+G.morale+'|'+G.camp.roof+'|'+G.weapon;if(UI.prioMemo&&UI.prioMemo.key===key&&UI.prioMemo.G===G)return UI.prioMemo.v.slice();const v=prioritiesRaw();UI.prioMemo={key,v,G};return v.slice()}
function prioritiesRaw(){const all=allPriorities().sort((a,b)=>(!!a.done-!!b.done)||(b.w-a.w));const open=all.filter(p=>!p.done).slice(0,5);const keep=[];
  for(const p of all)if(p.done&&p.act)keep.push(p.act);
  for(const p of open){if(!p.act||p.cant)continue;const r=jobCheck(p,keep);if(r.ok)p.can=true;else if(r.move)p.move=r.move;else p.cant=r.why.replace(/\.$/,'');keep.push(p.act)}
  return open.concat(all.filter(p=>p.done))}
function bestWood(){let best=null,bv=-1;for(const m of G.map){const t=tileAt(m.id);if(!t||m.id===G.camp.pos||dist(G.camp.pos,m.id)>2)continue;for(const s of srcs(m.id)){if(s.ex||s.s!=='wood')continue;if(targetWhy('gather',{pos:m.id,i:s.i}))continue;const v=10-dist(G.camp.pos,m.id)*3;if(v>bv){bv=v;best={pos:m.id,i:s.i}}}}return best}
function bestExplore(){let best=null,bv=-99;for(const m of MAP){if(targetWhy('explore',m.id))continue;const v=-dist(G.camp.pos,m.id)*3+m.adj.filter(p=>G.map[p].tile==null).length;if(v>bv){bv=v;best=m.id}}return best}
function missingTerrain(k){const I=invReq(k);return I&&I.t&&!explored().has(I.t)?I.t:null}
// the next step toward the scenario goal
function goalSteps(){const o=[];const inv=(k,w,why)=>{const m=missingTerrain(k);if(m){const e=bestExplore();o.push({w,icon:'',title:`Find ${m} for ${invReq(k).n}`,why:`${invReq(k).n} ${why}, but it needs ${m} explored. Explore any ❔ place next to the land you know.`,act:e!=null?{type:'explore',tgt:e}:null,cant:e==null?'nothing within reach to explore':null,done:G.plan.acts.some(a=>a.type==='explore')});return}
  for(const it of invReq(k).it||[])if(!has(it)){inv(it,w-1,`is needed for ${invReq(k).n}`);return}
  const I=invReq(k);const probe={id:-1,type:'build',tgt:{k},pw:[],pay:'wood'};const tw=targetWhy('build',{k});
  o.push({w,icon:'',title:`Make ${I.n}`,why:`${I.n} ${why}. It needs ${invNeedPlain(I)}.`,act:{type:'build',tgt:{k}},cant:tw&&tw!=='already planned'?tw:(jobPlanned('build',{k})||afford(probe)?null:`needs ${invNeedPlain(I)}`),done:jobPlanned('build',{k})})};
  switch(G.scen){
  case 'marooned':{if(!has('fire'))inv('fire',G.round>=5?75:55,'is half of the rescue signal: sailors look for smoke');
    const s=pileCum().findIndex(c=>c>G.sc.pile);const prev=s>0?pileCum()[s-1]:0;const room=SCEN.marooned.pileRoom();
    if(G.sc.pile<pileAll()&&G.round>=4){const stage=`Stage ${s+1} of ${pileCum().length}: ${G.sc.pile-prev} of ${pileCum()[s]-prev} wood placed`;const daysLeft=Math.max(0,12-G.round+1);const woodLeft=pileAll()-G.sc.pile;
      if(room&&G.res.wood-committed().wood>0&&G.round>=5)o.push({w:65,icon:'',title:`Add wood to the signal pile (${G.sc.pile}/${pileAll()})`,why:`${stage}. One stage per day: 1, then 2, 3 and so on. It must be full, with Fire, on day 10, 11 or 12.`,pile:1,done:false});
      else if(G.sc.stageRound===G.round)o.push({w:30,icon:'',title:`Signal pile: today’s stage is done (${G.sc.pile}/${pileAll()})`,why:'Save wood for tomorrow’s stage.',done:true,pile:1,info:true});
      else if(room&&G.round>=5)o.push({w:55,icon:'',title:`Signal pile ${G.sc.pile}/${pileAll()}: no spare wood`,why:`${stage}. Gather wood today: you need ${woodLeft} more wood in all.`,act:bestWood()?{type:'gather',tgt:bestWood()}:null,cant:bestWood()?null:'no wood in reach',done:G.plan.acts.some(a=>a.type==='gather'&&(srcs(a.tgt.pos).find(q=>q.i===a.tgt.i)||{}).s==='wood')})}
    if(G.round>=8){const need=pileAll()-G.sc.pile;const stages=pileCum().length-pileCum().filter(c=>c<=G.sc.pile).length;o.push({w:66,info:true,icon:'⛵',title:G.round>=10?'The rescue window is open':'The rescue window opens on day 10',why:`Fire ${has('fire')?'✓':'✗'}, pile ${G.sc.pile}/${pileAll()}: you need ${need} more wood (${stages} stage${stages===1?'':'s'}, one a day)${has('fire')?'':', plus Fire'}. A ship can come on day 10, 11 or 12.`,done:false})}
    break}
  case 'hexed':{const t=G.map.filter(m=>tileAt(m.id)&&!G.sc.crosses.includes(m.id)&&(!SC().ring||SC().ring().includes(m.id))).sort((a,b)=>(a.fog?1:0)-(b.fog?1:0)||dist(G.camp.pos,a.id)-dist(G.camp.pos,b.id))[0];if(t){const tgt={k:'cross',cross:t.id};const tw=targetWhy('build',tgt);o.push({w:G.round>=5?78:58,icon:'✝️',title:`Raise ${crossW()} (${G.sc.crosses.length}/${crossAll()})`,why:crossAll()===6?'Six altars in a ring around one place break the curse. Each costs 3 wood, one a day.':`Five crosses on five different places break the curse. Each costs 2 wood.`,act:{type:'build',tgt},cant:tw&&tw!=='already planned'?tw:(G.plan.acts.some(a=>a.type==='build'&&a.tgt.k==='cross')||G.res.wood-committed().wood>=SCENARIOS.hexed.invs.cross.r.wood?null:`needs ${SCENARIOS.hexed.invs.cross.r.wood} wood: gather some`),done:G.plan.acts.some(a=>a.type==='build'&&a.tgt.k==='cross')})}if(G.sc.temple!=null&&!G.sc.templeDone)o.push({w:50,icon:'',title:'Search the dark temple',why:'An explore action there draws mystery cards, among them treasures.',act:{type:'special',tgt:'temple'},cant:targetWhy('special','temple')==='already planned'?null:targetWhy('special','temple'),done:jobPlanned('special','temple')})}break;
  case 'stranded':if(!has('jraft'))inv('jraft',88,'lets us row out to Ada');else if(!G.sc.rescued)o.push({w:98,icon:'⛵',title:'Row out and rescue Ada',why:`Ada loses life every night on the rock (${CHARS.ada.die-G.sc.ada} left).`,act:{type:'special',tgt:'ada'},cant:targetWhy('special','ada')==='already planned'?null:targetWhy('special','ada'),done:jobPlanned('special','ada')});else inv('lifeboat',80,'takes everyone home');break;
  case 'raiders':{const at=['city','v1','v2','v3','v4'].filter(k=>SPEC(k).shown()&&(!SPEC(k).why())&&(l=>l<=2||Math.max(...living().map(c=>lifeLeft(c)))-l>=(k==='city'?2:G.round>=6?5:99))(SPEC(k).loss())).sort((a,b)=>SPEC(b).worth()-SPEC(a).worth())[0];
    if(at)o.push({w:at==='city'?99:82,icon:'',title:SPEC(at).n,why:SPEC(at).gives(),act:{type:'special',tgt:at},done:jobPlanned('special',at)});
    const k=['spear','bow','sling','knife','ballista'].find(k=>!has(k)&&(G.inv.board.includes(k)||k==='ballista'||k==='spear'&&G.chars.some(c=>c.k==='soldier'))&&!missingTerrain(k)&&!invWhy(k));if(k)inv(k,70,'makes our weapon better');
    o.push({w:66,icon:'',title:'Make a better weapon',why:`Our weapon is ${G.weapon}. Raiders are strong.`,act:{type:'build',tgt:{k:'weapon'}},cant:G.res.wood-committed().wood>=1+G.cost.weapon||jobPlanned('build',{k:'weapon'})?null:'needs 1 wood',done:jobPlanned('build',{k:'weapon'})});
    if(dist(G.camp.pos,SCENARIOS.raiders.fort)>=99&&bestExplore()!=null)o.push({w:G.round>=4?74:54,icon:'',title:'Find a path to the fort',why:'We can only attack what we can walk to.',act:{type:'explore',tgt:bestExplore()},done:G.plan.acts.some(a=>a.type==='explore')});break}
  case 'volcano':{const [t,s]=SCEN.volcano.need(),sp=Object.keys(SCEN.volcano.specials).filter(k=>SPEC(k).shown()&&!SPEC(k).why()).sort((a,b)=>lavaDay(SPEC(a).pos())-lavaDay(SPEC(b).pos()))[0];const e=MAP.map(m=>m.id).filter(p=>!targetWhy('explore',p)||jobPlanned('explore',p)).sort((a,b)=>mustNext(b)-mustNext(a)||lavaDay(a)-lavaDay(b)||dist(G.camp.pos,a)-dist(G.camp.pos,b))[0];
    if(SCEN.volcano.lands()<t&&e!=null)o.push({w:lavaDay(G.camp.pos)<=G.round+2&&mustNext(e)?97:72,icon:'',title:`Explore new land (${SCEN.volcano.lands()}/${t})`,why:'Lands are half of the goal, and lava takes them one after the other.',act:{type:'explore',tgt:e},done:jobPlanned('explore',e)});
    if(sp&&G.sc.shrines.length<s)o.push({w:76,icon:'',title:`Search a shrine (${G.sc.shrines.length}/${s})`,why:'Shrines are the other half of the goal.',act:{type:'special',tgt:sp},done:jobPlanned('special',sp)});
    if(SCEN.volcano.met())inv('skiff',95,'takes everyone home');else if(!has('rope'))inv('rope',G.round>=4?74:50,'is needed for the skiff');break}
  case 'settlers':{const next=G.sc.goals.filter(k=>!has(k)).sort((a,b)=>(missingTerrain(a)?1:0)-(missingTerrain(b)?1:0))[0];if(next)inv(next,60,'is one of the nine things our settlement needs');if(G.camp.pal<1&&hasShelter())o.push({w:45,icon:'',title:'Build a palisade',why:'The settlement needs a palisade of 1 or more.',act:{type:'build',tgt:{k:'pal'}},done:jobPlanned('build',{k:'pal'})});if(G.weapon<1)o.push({w:45,icon:'',title:'Make a weapon',why:'The settlement needs a weapon of 1 or more.',act:{type:'build',tgt:{k:'weapon'}},done:jobPlanned('build',{k:'weapon'})})}break
  default:{const S=SC(),sp=S.specials||{};   // an island of the box: its own jobs, its own inventions, new land
    for(const k in sp){const s=sp[k],on=jobPlanned('special',k);if(!on&&(s.shown&&!s.shown()||s.why()))continue;const w=s.worth();if(w>1)o.push({w:66+Math.min(30,w),icon:'',title:s.n,why:s.gives(),act:{type:'special',tgt:k},done:on})}
    for(const k in SCENARIOS[G.scen].invs)if(S.invWorth(k)>5&&!has(k)&&invWhy(k)!=='not on this island')inv(k,70,'is part of our goal');
    const e=bestExplore();if(e!=null&&S.exploreWorth&&S.exploreWorth(e)>0)o.push({w:62,icon:'',title:'Explore new land',why:'Our goal needs more land.',act:{type:'explore',tgt:e},done:G.plan.acts.some(a=>a.type==='explore')})}}
  return o}
// the red priorities that are still open and could be fixed: Start the day asks first
function uncoveredRed(){return priorities().filter(p=>p.red&&!p.done&&(p.can||p.move))}
// ----------  Suggest: the priorities in order, then the computer's best plan for the pawns left ----------
// keep: plan only the free pawns (the recommendation in plan step 2); otherwise start from an empty human plan
function suggestCore(keep){const hs=G.chars.filter(c=>c.human&&!c.dead).map(c=>c.i);if(!keep)clearPlan(hs);const lines=[];const whyBy={};
  const who=id=>{const p=pawnInfo(id);return p?pawnLabel(p):'?'};
  const note=(before,why)=>{for(const a of G.plan.acts){const ids=a.pw.filter(id=>{const p=pawnInfo(id);return !before.has(id)&&p&&(p.c==null||P(p.c).human)});if(ids.length){lines.push(`${pawnGroup(ids)} → ${actLabel(a)}${why?' ('+why+')':''}`);const k=JSON.stringify([a.type,a.tgt]);if(why&&!whyBy[k])whyBy[k]=why}}};
  // 1. the hard rule
  for(const c of living().filter(c=>c.human&&nearDeath(c)&&!restPlanned(c.i))){const p=humanFree().find(p=>p.c===c.i);if(p&&!place(p.id,'rest',null)){lines.push(`${c.nm} → Rest (${lifeLeft(c)} life left)`);whyBy[JSON.stringify(['rest',null])]=`${c.nm} has only ${lifeLeft(c)} life left`}}
  // 2. every open priority, most important first
  for(let g=0;g<10;g++){if(!humanFree().some(p=>p.c!=null))break;const pr=priorities().filter(p=>!p.done&&p.act&&p.can&&p.w>=(typeof ADVMINW!=='undefined'?ADVMINW:0));if(!pr.length)break;let did=false;
    for(const p of pr){const before=placedIds();if(!doJob(p.act.type,p.act.tgt,p.act.alt,p.lead)){note(before,p.title.replace(/\s*\(.*\)$/,''));did=true;break}}if(!did)break}
  // 3. the computer plans what is left
  const before=placedIds(),mark=G.logN;if(humanFree().some(p=>p.c!=null)){aiPlanBest(hs.concat(G.chars.filter(c=>c.npc).map(c=>c.i)));note(before,'the computer’s pick')}
  const also=G.log.filter(l=>l.i>mark&&(l.c==='step'||/signal pile/.test(l.t))).reverse().map(l=>l.t.replace(/\.$/,''));if(also.length)lines.push('Also: '+also.join('; '));
  // safety net: the rules for the advisor must hold (checked by adv-test.js)
  for(const c of living())if(c.human&&nearDeath(c)&&!restPlanned(c.i)){const p=humanFree().find(q=>q.c===c.i)||allPawns().find(q=>q.c===c.i);if(p&&!placeWhy(p.id,'rest',null)||p&&placedIds().has(p.id)){const snap=JSON.stringify(G.plan);unplace(p.id);if(place(p.id,'rest',null))G.plan=JSON.parse(snap)}}
  if(!planLegal()&&!keep){clearPlan(hs);aiPlan(hs.concat(G.chars.filter(c=>c.npc).map(c=>c.i)))}
  return {lines,why:whyBy}}
// jobs the player has already given: pawn id -> job
function myPlaced(hs){const o={};for(const a of G.plan.acts)for(const id of a.pw){const p=pawnInfo(id);if(p&&(p.c==null||hs.includes(p.c)))o[id]=JSON.stringify([a.type,a.tgt])}return o}
function keptMine(m){const now={};for(const a of G.plan.acts)for(const id of a.pw)now[id]=JSON.stringify([a.type,a.tgt]);return Object.keys(m).every(id=>now[id]===m[id])}
function suggestPlan(){if(!planOpen())return '';const L=(typeof ADVLOOK!=='undefined'?ADVLOOK:G.learn)?lookSuggest():null;if(L){UI.sugMoved=false;UI.sugWhy=L.why;refresh();return L.lines.join('\n')}
  // the pawns you placed yourself stay where they are: only the free ones get a job. Only when no legal plan keeps them there is the day planned afresh (UI.sugMoved: the toast says so)
  const mine=myPlaced(G.chars.filter(c=>c.human&&!c.dead).map(c=>c.i)),keep=Object.keys(mine).length>0,snap=JSON.stringify(G.plan);UI.sugMoved=false;let r=suggestCore(keep);if(keep&&(!keptMine(mine)||!planLegal())){G.plan=JSON.parse(snap);r=suggestCore(false);UI.sugMoved=true}UI.sugWhy=r.why;refresh();return r.lines.join('\n')}
// ----------  Suggest looks ahead: several whole plans (each priority first, the greedy plan, the computer's), each with or without wood on the
// signal pile, are played out to the next morning a few times on reshuffled decks (the real engine, on a copy); the plan that keeps everyone
// healthiest and the rescue on schedule wins. Only the plan comes back: nothing of the trial runs is kept.
// On in the Learn to play game (G.learn): there it takes the coached player to the rescue (adv-test.js 30 learn: 29/30). In Play the faithful
// island beats it as often as the old Suggest (0/30 both, the computer's own planner wins ~3%), so Play keeps the priority list (ADVLOOK=1 forces it).
var ADVSIMS=4,ADVHOR=1;var ADVK=Object.assign({pile:2.5,wood:.7,wcap:5,food:0,inv:.6,slack:60,slackT:3,low:10},typeof ADVKX!=='undefined'?ADVKX:{});
function advScore(g){let s=stateScore(g);if(g.over)return s;
  for(const c of g.chars){if(c.dead||c.npc)continue;const life=CHARS[c.k].die-c.w;if(life<=4)s-=(5-life)*ADVK.low}
  if(g.scen==='marooned'){const left=5-pileCum().filter(c=>c<=g.sc.pile).length;const days=13-g.round;const slack=days-left;
    const K=ADVK;s+=g.sc.pile*K.pile+Math.min(g.res.wood,K.wcap)*K.wood+Math.min(g.res.food+g.res.pfood,4)*K.food;for(const k in g.inv.built)if(k!=='fire')s-=(INV_BASE[k]||2)*K.inv;if(slack<0)s-=900;else if(slack<K.slackT)s-=(K.slackT-slack)*K.slack;
    if(!g.inv.built.fire){const mnt=g.map.some(m=>m.tile!=null&&!m.down&&(tileOf(m.tile)||{}).terr==='mountains');s+=mnt?8:0;if(g.round>=7)s-=(g.round-6)*25}}
  return s}
function advSim(json,seed){const keep=G;let sc=-1e9;try{G=JSON.parse(json);G.rng=seed>>>0;for(const c of G.chars){c.human=false;if(c.hh!==undefined)c.hh=false}
    shuffle(G.ev.deck);shuffle(G.tileDeck);shuffle(G.mys.deck);shuffle(G.hunt);shuffle(G.beast);shuffle(G.discs);for(const d in G.adv)shuffle(G.adv[d]);
    G.stk.push({f:'fn',k:'go'});const r0=G.round;let n=0;while(!G.over&&n++<80){run();if(G.phase==='plan'&&G.round>=r0+ADVHOR)break;if(G.phase==='plan'&&!G.q){aiPlan();G.stk.push({f:'fn',k:'go'});continue}if(!G.stk.length)break}
    sc=advScore(G)}catch(e){console.error(e)}finally{G=keep}return sc}
function lookSuggest(){if(UI.sim||typeof stateScore!=='function')return null;const hs=G.chars.filter(c=>c.human&&!c.dead).map(c=>c.i);if(!hs.length)return null;
  const base=JSON.stringify(G),fx0=UI.fx.length,la=UI.lastAct,busy=UI.recBusy;const before0=new Set();
  {const g0=JSON.parse(base);for(const a of g0.plan.acts)for(const id of a.pw){const q=(()=>{const k=G;G=g0;const r=pawnInfo(id);G=k;return r})();if(q&&(q.c==null||!hs.includes(q.c)))before0.add(id)}}
  const mine=myPlaced(hs);const cands=[];const seen=new Set();let pileMax=0;
  UI.sim=1;UI.recBusy=1;const mr=Math.random;let rs=(G.seed*7+G.round*104729+G.logN)>>>0;Math.random=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};
  try{if(!Object.keys(mine).length)clearPlan(hs);const cleared=JSON.stringify(G);
    if(G.scen==='marooned'){const room=SCEN.marooned.pileRoom();pileMax=Math.max(0,Math.min(room,G.res.wood-committed().wood))}
    const piles=[0];if(pileMax>0)piles.push(pileMax);if(pileMax>2)piles.push(Math.ceil(pileMax/2));
    const open=priorities().filter(p=>!p.done&&p.act).slice(0,6);
    const kinds=[{k:'greedy'}].concat(open.map((p,i)=>({k:'first',i})),[{k:'ai',n:0},{k:'ai',n:.45},{k:'ai',n:.45}]);
    for(const pn of piles)for(const kd of kinds){G=JSON.parse(cleared);UI.lastAct=null;if(pn>0&&pileAdd(pn))continue;
      try{if(kd.k==='greedy')suggestCore(true);
        else if(kd.k==='first'){const p=priorities().filter(q=>!q.done&&q.act)[kd.i];if(!p)continue;if(doJob(p.act.type,p.act.tgt,p.act.alt,p.lead))continue;suggestCore(true)}
        else{AIW.noise=kd.n;aiPlan(hs.concat(G.chars.filter(c=>c.npc).map(c=>c.i)));AIW.noise=0}}catch(e){AIW.noise=0;continue}
      if(!planLegal()||!keptMine(mine))continue;
      // the hard rule still holds: anyone close to death rests
      if(living().some(c=>c.human&&nearDeath(c)&&!restPlanned(c.i)&&!placeWhy((allPawns().find(q=>q.c===c.i)||{}).id,'rest',null)))continue;
      const key=JSON.stringify(G.plan.acts.map(a=>[a.type,a.tgt,a.pw.length]))+'|'+G.sc.pile;if(seen.has(key))continue;seen.add(key);cands.push({js:JSON.stringify(G),pn,kd})}
    if(!cands.length)return null;
    for(const c of cands){let t=0;for(let k=0;k<ADVSIMS;k++)t+=advSim(c.js,(G.seed*131+G.round*977+k*7919)>>>0);c.v=t/ADVSIMS}
  }finally{UI.sim=0;UI.recBusy=busy;AIW.noise=0;Math.random=mr}
  cands.sort((a,b)=>b.v-a.v);if(typeof ADVDBG!=='undefined')UI.lookDbg=cands.map(c=>c.kd.k+(c.kd.i!=null?c.kd.i:'')+(c.kd.n!=null?c.kd.n:'')+'/p'+c.pn+'='+c.v.toFixed(0)).join(' ');G=JSON.parse(cands[0].js);UI.fx.length=Math.min(UI.fx.length,fx0);UI.lastAct=la;
  const lines=[],why={};if(cands[0].pn>0)lines.push(`${cands[0].pn} wood → signal pile (${G.sc.pile}/${pileAll()})`);
  for(const a of G.plan.acts){const ids=a.pw.filter(id=>!before0.has(id));if(!ids.length)continue;lines.push(`${pawnGroup(ids)} → ${actLabel(a)}`);why[JSON.stringify([a.type,a.tgt])]='the safest plan for tonight'}
  return {lines,why}}
