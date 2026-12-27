function R(){if(!UI.sim)refresh()}
// ---------- player moves during planning (validated; the UI and the AI both go through these) ----------
function planOpen(){return G&&!G.over&&!G.q&&G.phase==='plan'}
// is there any job at all this pawn could still take? (work in a foggy camp can need two pawns: then a last pawn may stay idle)
function whereGo(pid){let r=null;const c=(t,g,alt)=>!placeWhy(pid,t,g,alt)&&(r=[t,g,alt||0],true);if(c('rest',null)||c('camp',null)||c('hunt',null)||c('tmap',null))return r;
  for(const i of [0,1])if(G.ev.threat[i]){const q=CARD[G.ev.threat[i]].th.req||{};for(let j=0;j<(q.alt?q.alt.length:1);j++)if(c('threat',i,j))return r}
  for(const m of G.map){if(tileAt(m.id)){for(const x of srcs(m.id))if(c('gather',{pos:m.id,i:x.i}))return r;if(G.scen==='hexed'&&c('build',{k:'cross',cross:m.id}))return r}if(c('explore',m.id))return r}
  for(const k of ['shelter','roof','pal','weapon',...G.inv.board,...Object.keys(SCENARIOS[G.scen].invs||{}).filter(k=>k!=='cross'),...G.chars.map(x=>ownInv(x.k)).filter(Boolean)])if(c('build',{k}))return r;
  for(const k in SPECS())if(c('special',k))return r;return null}
const canGo=pid=>!!whereGo(pid);
// find or make the planned action for a target
const MULTI=['rest','camp','hunt'];
// a job of a story that can be done more than once a day: when its pawns are all there, the next pawn starts a new one
const manyJob=(type,tgt)=>type==='special'?!!(SPEC(tgt)||{}).many:type==='build'&&!!tgt&&!!(((SCENARIOS[G.scen].invs||{})[tgt.k]||G.dark&&INVENTIONS[tgt.k]||{}).many);
function findAct(type,tgt){const key=JSON.stringify(tgt);const l=G.plan.acts.filter(a=>a.type===type&&JSON.stringify(a.tgt)===key);if(MULTI.includes(type)||manyJob(type,tgt))return l.find(a=>a.pw.length<actNeed(a).max)||null;return l[0]||null}
function placeWhy(pid,type,tgt,alt){if(!planOpen())return 'not planning now';const a=findAct(type,tgt)||{id:-1,type,tgt,alt:alt||0,pw:[]};
  const p=pawnInfo(pid);if(!p)return 'no such pawn';const lead=a.pw.map(pawnInfo).find(q=>q&&q.c!=null);
  const w=targetWhy(type,tgt,a.alt,p.c!=null?P(p.c):lead?P(lead.c):null);if(w&&!(w==='already planned'&&a.id>=0))return w;
  // a new job the camp can't pay for is refused here, so every job offered can really be placed
  if(a.id<0){const t={id:-1,type,tgt,alt:alt||0,pw:[pid]};let ok=afford(t);if(!ok&&type==='build'&&tgt&&['shelter','roof','pal'].includes(tgt.k))ok=payOpts().some(pay=>{t.pay=pay;return afford(t)});if(!ok)return 'not enough resources'}
  else if(!a.pw.length&&!afford(a))return 'not enough resources'; // an emptied job is checked again by place(), so check it here too
  const pw=pawnWhy(pid,a);if(pw)return pw;return staffWhy(pid,a)}
// never leave a plan that can't start: after this pawn, the free pawns must still be able to finish every half-staffed job (and lead it)
function staffWhy(pid,a){const p=pawnInfo(pid),hu=x=>{const c=x.c!=null?P(x.c):null;return c?!!c.human:null},side=hu(p);const placed=placedIds();
  const freeP=allPawns().filter(q=>q.id!==pid&&!placed.has(q.id)&&!q.x&&(q.f||(q.c!=null&&!P(q.c).npc&&(side==null||hu(q)===side)))),free=freeP.length;
  let need=0;const slots=[];const acts=G.plan.acts.filter(b=>b!==a).concat([a]);
  for(const b of acts){const pws=b===a?b.pw.concat([pid]):b.pw;const ps=pws.map(pawnInfo).filter(Boolean);if(b!==a&&side!=null&&ps.some(q=>q.c!=null&&hu(q)!==side))continue;const n=actNeed(b);const lead=ps.some(q=>q.c!=null||q.f);if(b===a&&!lead&&ps.length>=n.max)return 'this job needs a character (or Friday) to lead it: keep a place free';const k=Math.max(Math.max(0,n.need-ps.length),lead?0:1);need+=k;const cs=ps.map(whoOf).filter(q=>q!=null);for(let j=0;j<k;j++)slots.push({t:actKind(b),cs,diff:diffJob(b)})}
  if(need>free)return 'not enough free pawns left to finish this job';
  // and each open place must have its own free pawn that may do that job (a character told 'can only build, rest' can't fill a gather; no mixing characters on a 'no mixing' round)
  const can=(q,sl)=>q.c!=null&&P(q.c).tr&&trNo(P(q.c),sl.t,sl.cs.includes(q.c))?false:q.c==null?!(G.noMix&&!sl.diff&&sl.cs.some(c=>c!=='fri'))&&!(sl.diff&&sl.cs.includes('fri')):((!P(q.c).only||P(q.c).only.includes(sl.t))&&!(G.noMix&&!sl.diff&&sl.cs.some(c=>c!==q.c))&&!(sl.diff&&sl.cs.includes(q.c))),mt=freeP.map(()=>-1);
  const aug=(si,seen)=>{for(let j=0;j<freeP.length;j++)if(!seen[j]&&can(freeP[j],slots[si])){seen[j]=1;if(mt[j]<0||aug(mt[j],seen)){mt[j]=si;return true}}return false};
  for(let si=0;si<slots.length;si++)if(!aug(si,[]))return 'not enough free pawns left that can finish this job';
  // a personal invention can only be led by its owner: an unled one needs the owner's free pawn kept for it
  for(const b of acts){const k=b.type==='build'&&b.tgt&&b.tgt.k,inv=k&&INVENTIONS[k];if(!inv||inv.kind!=='personal')continue;
    const pws=b===a?b.pw.concat([pid]):b.pw;if(pws.map(pawnInfo).some(q=>q&&(q.c!=null||q.f)))continue;
    if(!allPawns().some(q=>q.id!==pid&&!placed.has(q.id)&&q.c!=null&&P(q.c).k===inv.owner&&!P(q.c).npc))return `only the ${CHARS[inv.owner].n} can lead ${inv.n}, and has no free pawn left`}
  return null}
function place(pid,type,tgt,alt,pay){const why=placeWhy(pid,type,tgt,alt);if(why)return why;let a=findAct(type,tgt);
  if(!a){a=addAct(type,tgt,alt,pay);if(type==='build'&&['shelter','roof','pal'].includes(tgt.k)&&!pay)a.pay=payOpts().sort((x,y)=>(y==='wood')-(x==='wood')||(y==='fur')-(x==='fur')).find(p=>{a.pay=p;return afford(a)})||'wood'}
  // never plan something the camp can't pay for (the plan would only be refused at Start the day)
  if(!a.pw.length&&!afford(a)){const c=actCost(a);G.plan.acts.splice(G.plan.acts.indexOf(a),1);const m=committed(a.id);return `not enough resources: it needs ${Object.entries(c).filter(([r,v])=>v).map(([r,v])=>v+' '+RNAME[r]).join(' + ')} and you have ${G.res.wood-m.wood} wood, ${G.res.fur-m.fur} fur free`}
  // a character goes on top (acts); extra pawns only help
  const p=pawnInfo(pid);const own=a.type==='build'&&a.tgt&&isOwn(a.tgt.k)?INVENTIONS[a.tgt.k].owner:null;
  const ownerLeads=own&&p.c!=null&&P(p.c).k!==own&&a.pw.some(q=>{const o=pawnInfo(q);return o&&o.c!=null&&P(o.c).k===own});   // a personal item can only be made by its owner: the owner stays the one taking the action
  if(p.c!=null&&!ownerLeads)a.pw.unshift(pid);else a.pw.push(pid);UI.lastAct=a.id;return null}
function unplace(pid){for(const a of G.plan.acts){const i=a.pw.indexOf(pid);if(i>=0){a.pw.splice(i,1);if(!a.pw.length){G.plan.acts.splice(G.plan.acts.indexOf(a),1);if(G.plan.thrifty===a.id)G.plan.thrifty=null}return true}}return false}
function clearPlan(onlyFor){for(const a of G.plan.acts.slice()){const other=onlyFor&&a.pw.some(id=>{const q=pawnInfo(id);return q&&q.c!=null&&!onlyFor.includes(q.c)});for(const pid of a.pw.slice()){const p=pawnInfo(pid);if(!onlyFor||(p&&p.c!=null&&onlyFor.includes(p.c))||(p&&p.c==null&&!other))unplace(pid)}}}
// jobs of one kind are done in the order of the plan: this one comes first
function doFirst(id){const i=G.plan.acts.findIndex(x=>x.id===id);if(i>0&&planOpen())G.plan.acts.unshift(...G.plan.acts.splice(i,1));R();return null}
function setPay(id,pay){const a=G.plan.acts.find(x=>x.id===id);if(a){a.pay=pay}}
function setAlt(id,alt){const a=G.plan.acts.find(x=>x.id===id);if(a){a.alt=alt}}
function startActions(){if(!planOpen())return 'not planning now';const pr=planProblems();if(pr.length)return pr[0];
  for(const c of living())if(c.npc&&!placedIds().has('c'+c.i+'_0'))place('c'+c.i+'_0','rest',null);   // Ada can only rest: nobody has to tell her
  for(const a of G.plan.acts){a.pw.sort((x,y)=>{const px=pawnInfo(x),py=pawnInfo(y);return (py.c!=null)-(px.c!=null)})}
  G.stk.push({f:'fn',k:'go'});run();R();return null}
// ---------- skills ----------
const PLANSKILLS=['noob','nerd','currents','dig','salted','elder','thrifty','idea','hands','remedy','broth','peptalk','keeneye','recon','track','fortify','drive'];
function skillWhy(ci,k){const c=P(ci);if(!c||c.dead)return 'not here';const s=skillsOf(c).find(x=>x.k===k);if(!s)return 'not this character';if(c.noSkills)return "can't use skills this round";if(c.lock&&c.lock[k])return 'this skill is lost for now';if(c.used[k])return c.used[k]===2?'switched off for today':'already used this round';if(c.det<s.c)return `needs ${s.c} determination`;
  if(!PLANSKILLS.includes(k))return s.when||s.reroll?'offered when you roll the dice':k==='rage'||k==='knows'?'offered when you fight':k==='moonshine'?'offered in the weather phase':'not now';
  if(G.phase!=='plan'||G.q||G.over)return 'use it while planning';if(XSKILL[k])return XSKILL[k].why();
  switch(k){case 'thrifty':return thriftyTarget()?null:'plan a job that costs wood first';case 'idea':return G.inv.deck.length?null:'no inventions left in the deck';case 'hands':return G.plan.hands?'already active':null;
  case 'remedy':return food()-(planOpen()?committed().food:0)<1?'needs 1 spare food (the plan uses the rest)':living().some(x=>x.w>0)?null:'nobody is wounded';case 'keeneye':return G.discs.length||SC().keen?null:'no tokens left';case 'recon':return G.tileDeck.length>1?null:'no tiles left';
  case 'track':return G.hunt.length?null:'no beasts in the hunting deck';case 'drive':return G.beast.length?null:'the beast deck is empty';case 'fortify':return null}return null}
function thriftyTarget(){let best=null,bw=0;for(const a of G.plan.acts){const w=actCost(a).wood;if(w>bw){bw=w;best=a}}return best}
function useSkill(ci,k){const why=skillWhy(ci,k);if(why)return why;const c=P(ci);const s=skillsOf(c).find(x=>x.k===k);c.det-=s.c;c.used[k]=1;lg(`${c.nm} uses ${s.n}.`,'step');fx('skill',ci);
  if(G.dark)dTwice(c,k);if(XSKILL[k])XSKILL[k].use(c);else switch(k){
  case 'thrifty':{const t=thriftyTarget();lg(`${actLabel(t)} costs 1 wood less.`,'good');G.plan.thrifty=t.id;break}
  case 'idea':{invRefill();const top=G.inv.deck.slice(0,5);ask(ci,'Bright Idea: put one invention on the board',top.map(x=>({l:`${INVENTIONS[x].n}: ${INVENTIONS[x].x}`,art:'inv-'+x,frames:[{f:'fn',k:'addInv',key:x},{f:'fn',k:'setAside',keys:top.filter(y=>y!==x)}]})),{kind:'inv',force:1});break}
  case 'hands':G.plan.hands=1;lg('An extra pawn for a build action this round.','good');break;
  case 'remedy':pay('food',1,[],true);healWho(2,'Home Remedy: who is treated?');break;
  case 'broth':gain('food',1,{});break;
  case 'peptalk':morale(1);break;
  case 'keeneye':{if(SC().keen){SC().keen(ci);break}const a=G.discs.shift(),b=G.discs.shift();const o=[a,b].filter(Boolean).map((x,i,arr)=>({l:`Keep ${discName(x)}: ${discText(x)}`,frames:[{f:'fn',k:'keepDisc',k1:x,k2:arr[1-i]||null}]}));ask(ci,'Keen Eye: keep one token',o,{kind:'disc',force:1});break}
  case 'recon':{const top=G.tileDeck.slice(0,3);ask(ci,'Scout Ahead: which tile goes on top?',top.map(n=>({l:`Tile ${n}: ${tileOf(n).terr}${tileOf(n).src.length?' ('+tileOf(n).src.join(', ')+')':''}`,frames:[{f:'fn',k:'tileTop',n}]})),{kind:'tiles',force:1});break}
  case 'track':{const k2=G.hunt[0];ask(ci,BEAST[k2]?`Tracker: the next beast is ${cname(k2)} (strength ${BEAST[k2].str}).`:`Tracker: no beast yet, but this: ${cname(k2)}.`,[{l:'Leave it on top',frames:[]},{l:'Put it at the bottom',ops:[['huntTopBottom']]}],{kind:'track',force:1,beast:k2});break}
  case 'fortify':{const o=[{l:'Weapon +1',ops:[['weapon',1]]}];if(hasShelter())o.unshift({l:'Palisade +1',ops:[['pal',1]]});ask(ci,'Fortify',o,{kind:'fortify'});break}
  case 'drive':{const k2=G.beast.shift();G.hunt.unshift(k2);lg('Another beast is driven to the top of the hunting grounds.');break}}
  run();R();return null}
FN.keepDisc=fr=>{G.own.push({k:fr.k1,fut:false});lg(`Kept: ${discName(fr.k1)}. The other token is removed from the game.`,'good')};
FN.setAside=fr=>{for(const k of fr.keys){const i=G.inv.deck.indexOf(k);if(i>=0)G.inv.deck.splice(i,1)}G.inv.aside=(G.inv.aside||[]).concat(fr.keys);lg('The other 4 ideas are set aside.')};
function invRefill(){if(!G.inv.deck.length&&(G.inv.aside||[]).length){G.inv.deck=shuffle(G.inv.aside);G.inv.aside=[];lg('The set-aside ideas are shuffled into a new invention deck.')}}
FN.tileTop=fr=>{const i=G.tileDeck.indexOf(fr.n);G.tileDeck.splice(i,1);G.tileDeck.unshift(fr.n);lg(`Tile ${fr.n} will be the next one found.`)};
function discText(k){const d=DISCS[k];if(d.sc!=null)return SCENARIOS[G.scen].finds[d.sc].x;return d.x}
// ---------- starting items ----------
const PLANITEMS=['biscuits','bottle','pipe','stormglass'];
function itemWhy(k){const it=G.items.find(i=>i.k===k);if(!it||it.uses<1)return 'not available';if(!PLANITEMS.includes(k))return {rum:'used at night',hammer:'place it as a build pawn',pistol:'offered when you fight',bible:'used by arranging the camp'}[k]||'not now';
  if(G.phase!=='plan'||G.q||G.over)return 'use it while planning';if(k==='stormglass'&&G.wxEarly&&(!G.x||!skyLeft().length))return 'already read this round';if(k==='stormglass'&&!(wxTab()[G.round]||[]).length)return 'no weather dice this round';return null}
function useItem(k,ci){const why=itemWhy(k);if(why)return why;const it=G.items.find(i=>i.k===k);it.uses--;lg(`Used: ${ITEMS[k].n}${it.uses?' ('+it.uses+' use left)':' (used up)'}.`,'step');
  switch(k){case 'biscuits':gain('pfood',1,{});break;case 'bottle':weapon(1);break;
  case 'pipe':{const c=ci!=null?P(ci):living().sort((a,b)=>a.det-b.det)[0];gainDet(c,2);break}
  case 'stormglass':{const r=Object.assign({},G.wxEarly);for(const d of wxTab()[G.round]){if(r[d])continue;if(d==='rain')r.rain=DICE['weather-rain'][rnd(6)];if(d==='snow')r.snow=DICE['weather-winter'][rnd(6)];if(d==='animals')r.animals=dRed(DICE['weather-animals'][rnd(6)])}G.wxEarly=r;lg(`The storm glass reads the sky: ${Object.values(r).join(', ')}.`,'big');break}}
  G.items=G.items.filter(i=>i.uses>0);R();return null}
// ---------- kept treasures we use when we like ----------
function markersOn(){const o=[],T={time:'the slow-going marker',beast:'the danger marker',food:'the +1 food marker',scorch:'the burnt-land marker'};
  for(const m of G.map){if(m.down)continue;const n=`place ${m.id+1}`,c=m.id===G.camp.pos?3:0;for(const i in m.exh)o.push({l:`The used-up ${tileAt(m.id)&&tileAt(m.id).src[i]?(tileAt(m.id).src[i]==='parrot'?'bird':tileAt(m.id).src[i]):'food'} source at ${n}`,p:m.id,t:'exh',i,v:5+c});
    if(m.cov)o.push({l:`The covered ${tileAt(m.id).terr} at ${n}`,p:m.id,t:'cov',v:4});if(m.waste)o.push({l:`The barren land at ${n}`,p:m.id,t:'waste',v:4});if(m.fog)o.push({l:`The fog at ${n}`,p:m.id,t:'fog',v:4+c});if(m.ash)o.push({l:`The ash at ${n}`,p:m.id,t:'ash',v:3+c});
    for(const k in T)if(m.tok[k])o.push({l:cap(T[k])+` at ${n}`,p:m.id,t:'tok',i:k,v:k==='food'?0:2+c})}
  return o.sort((a,b)=>b.v-a.v)}
function keptWhy(k){if(!G.kept[k])return 'not available';if(CARD[k]&&CARD[k].type==='spell')return spellWhy(k);if(!['m_herbal','m_amulet'].includes(k))return 'it works by itself';if(!planOpen())return 'use it while planning';
  if(k==='m_herbal')return G.ev.wait||G.ev.deck.length?null:'no more morning cards';return markersOn().length?null:'no marker lies on the island'}
function useKept(k){const w=keptWhy(k);if(w)return w;if(CARD[k]&&CARD[k].type==='spell')return spellUse(k);
  if(k==='m_herbal'){delete G.kept[k];const x=G.ev.wait||G.ev.deck[0],c=CARD[x],n=G.ev.wait?`${cname(x)}, strength ${BEAST[x].str}`:c.ev&&!Array.isArray(c.ev)?c.ev.n:c.n;lg(`We look ahead: ${n} comes next.`,'step');ask('team',`Next morning brings: ${n}`,[{l:'Good to know',frames:[]}],{kind:'track',force:1,card:G.ev.wait?undefined:x,beast:G.ev.wait||undefined})}
  else ask('team','Which marker does the charm take away?',markersOn().map(o=>({l:o.l,frames:[{f:'fn',k:'charm',o}]})),{kind:'heal',force:1});
  run();R();return null}
FN.charm=fr=>{const o=fr.o,m=G.map[o.p];delete G.kept.m_amulet;if(o.t==='exh')delete m.exh[o.i];else if(o.t==='cov')m.cov=false;else if(o.t==='tok')delete m.tok[o.i];else if(o.t==='fog')m.fog=0;else delete m[o.t];lg(`${o.l} is gone.`,'good')};
// ---------- discovery tokens ----------
function discWhy(i){const o=G.own[i];if(!o)return 'gone';if(o.fut)return 'usable after the actions';const d=DISCS[o.k];if(G.over||G.q)return 'not now';if(holdOf(o.k))return 'it waits for its moment';if(d.sc!=null&&SCENARIOS[G.scen].findCost&&(!richest()||richest().det<1))return 'needs 1 determination';
  if(XDISC[o.k]){const w=XDISC[o.k].why();if(w)return w}
  if(d.pot&&!hasSign('pot'))return 'needs the Pot';if(o.k==='leaves')return 'used in the weather phase';if(o.k==='goat'&&G.weapon<1)return 'needs weapon 1';if(o.k==='thorns'&&!hasShelter())return 'needs a shelter';if(o.k==='healherbs'&&has('medicine'))return 'medicine is already made';if(o.k==='veggies')return 'used at night';
  if(G.phase!=='plan'&&!['night','weather'].includes(G.phase))return 'use it while planning';return null}
function discUse(i){const why=discWhy(i);if(why)return why;useDisc(i);run();R();return null}
// ---------- the signal pile (Marooned) ----------
function pileWhy(n){if(G.scen!=='marooned')return 'not this scenario';if(!planOpen())return 'only while planning';const room=SCEN.marooned.pileRoom();if(!room)return G.sc.pile>=pileAll()?'the pile is complete':'one stage per round: done for this round';if(G.res.wood-committed().wood<1)return 'no spare wood';return null}
function pileAdd(n){const w=pileWhy(n);if(w)return w;SCEN.marooned.pileAdd(n);R();return null}
// wood laid on the pile today can be taken back until the day starts (nothing hidden was shown)
function pileTake(){const d=G.sc&&G.sc.today;if(!planOpen())return 'only while planning';if(!d||d.r!==G.round||d.n<1)return 'nothing was laid today';d.n--;G.sc.pile--;G.res.wood++;if(!pileCum().includes(G.sc.pile)||G.sc.stageRound===G.round)G.sc.stageRound=0;lg(`1 wood comes back from the signal pile (${G.sc.pile}/15).`);return null}
