// ---------- plain words: what a place gives, what it costs, how risky it is, why it is closed; and the story of the day ----------
// Everything here only READS the game (G and today's plan). The table (table.js) shows it, table-test.js checks it against the rules.
const pl=(n,s,p)=>`${n} ${n===1?s:p||s+'s'}`;
const frac=n=>({1:'1 in 6',2:'1 in 3',3:'1 in 2',4:'2 in 3',5:'5 in 6',6:'always'})[n]||'never';
const SRCN={wood:'wood',fish:'fish',parrot:'birds',mush:'fungi',grub:'grubs'};
const TERRW={beach:'Beach',river:'River',plains:'Plain',hills:'Hills',mountains:'Mountains'};
const STEPN={fire:'a fire'};
// how often each die face comes up for a kind of work: successes, wounds and surprise cards out of 6
function diceOdds(dt){const n=(f,x)=>DICE[dt+'-'+f].filter(y=>y===x).length;return {s:n('success','success'),w:n('wound','wound'),q:n('adventure','?')}}
// log and card text in table words: a wound is a lost life
function plain(t){if(typeof G!=='undefined'&&G&&G.dark)t=String(t).replace(/^Friday\b/,'The guide').replace(/\bFriday\b/g,'the guide');return String(t).replace(/\bin each morale phase\b/g,'every morning').replace(/\bin each weather phase\b/g,'every evening').replace(/\bin the weather phase\b/g,'in the evening').replace(/\ba round gives\b/g,'a day gives').replace(/\bThe camp tile makes\b/g,'Our camp gives').replace(/^In production, roll the build wound die\. A wound face gives/,'Every morning throw the hurt die of building: a drop gives').replace(/\bbird source\b/g,'bird spot').replace(/\b(every|each) round\b/gi,'$1 day').replace(/\badd a (rain cloud|snow cloud|storm) to this round’s weather/gi,'a $1 comes in the evening').replace(/\badd the hungry-animals die to this round’s weather/gi,'hungry animals may come in the evening').replace(/\bthis round\b/g,'today').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()
  .replace(/\btakes? (\d+) (?:more )?wounds?(?: \(([^)]*)\))?/g,(m,n,w)=>`${/^take /.test(m)?'lose':'loses'} ${n} life${w?': '+w:''}`)
  .replace(/\beveryone lose\b/gi,x=>x+'s').replace(/\bheal(s?) (\d+) wounds?/g,(m,s,n)=>`get${s} ${n} life back`).replace(/\b(parrot|fish|wood) source\b/g,(m,k)=>({parrot:'bird',fish:'fishing',wood:'wood'})[k]+' spot').replace(/\binvention (ideas?)\b/g,'tool $1').replace(/\bthe invention deck\b/g,'the unused pile').replace(/\b(\d+) wounds?\b/g,'$1 life').replace(/\bthe acting character gains? (\d+) +determination/gi,'$1 determination for that person').replace(/\bthe acting character\b/gi,'whoever does it')
  .replace(/^Done for tonight$/,'No, keep what we have').replace(/^Night: treat the wounded\?/,'Night. Care for the wounded?').replace(/^Leave it \(discard the card\)/,'Leave it').replace(/\(the card goes into the event deck: (“[^”]+”) may strike later\)/,'But later it may come back as $1.')
  .replace(/\breroll the (wound|success|adventure) die\b/gi,(m,d)=>`throw the ${{wound:'hurt',success:'work',adventure:'surprise'}[d.toLowerCase()]} die again`)
  .replace(/ \(arrives after the actions\)/,'').replace(/ \(usable after the actions\)/,'').replace(/ at place \d+/g,'').replace(/^New land:? ?/,'New land: ').replace(/;/g,',').replace(/\bnon-perishable food\b/g,'dry food').replace(/, we get (?=\d)/g,' and ')}
const resW=(k,n)=>`${n} ${({food:'food',pfood:'dry food',wood:'wood',fur:'fur'})[k]||RNAME[k]}`;
const costW=c=>Object.entries(c).filter(([,v])=>v).map(([k,v])=>resW(k,v)).join(' and ');
// the last day of the game, or of the story chapter
const lastDay=()=>{const v=G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom'&&G.cmp.goal.value;return v&&(v.byDay||v.surviveDays)||G.rounds};
const eaters=()=>living().filter(c=>!c.out);
// ---------- why a place is closed, and what opens it ----------
const itemN=n=>/[^s]s$/.test(n)?n:/^[AEIOU]/.test(n)?'an '+n:'a '+n;
// shelter, roof and palisade can be paid with fur instead of wood: the price always says both
const furToo=(type,tgt)=>type==='build'&&['shelter','roof','pal'].includes(tgt.k)?' or '+costW(actCost({id:-1,type,tgt,alt:0,pw:[],pay:'fur'})):'';
function whyWords(w,type,tgt){if(!w)return '';let m;
  if((m=/^needs (beach|river|plains|hills|mountains) explored/.exec(w)))return `Needs ${m[1]==='plains'?'a plain':m[1]==='beach'?'a beach':m[1]==='river'?'a river':m[1]}. Explore to find ${/s$/.test(m[1])&&m[1]!=='plains'?'them':'one'}.`;
  if(w==='needs a shelter first')return 'Needs a shelter first.';
  if((m=/^needs weapon (\d)/.exec(w)))return `Needs weapon ${m[1]}. Ours is ${G.weapon}.`;
  if(G.dark&&/^needs (an? |\d |the |somebody)/.test(w))return cap(w)+'.';
  if((m=/^needs (.+)$/.exec(w)))return m[1]==='Fire'&&G.scen==='marooned'?'Needs a fire. Make it in our camp.':`Needs ${itemN(m[1])}. Make it in the workshop.`;
  if(/^not enough resources/.test(w)){const c=type?actCost({id:-1,type,tgt,alt:0,pw:[],pay:'wood'}):{},k=Object.keys(c).filter(x=>c[x]);return `Costs ${costW(c)}${furToo(type,tgt)}. We have ${k.map(x=>resW(x,Math.max(0,(x==='food'?food():G.res[x])-committed()[x]))).join(' and ')} free.`}
  return ({'not next to an explored tile':'No path yet. Explore the land before it.','the shortcut brings this in today':'The shortcut has brought this in today.','two different people must do this together':'Two different people must do this together.','this source is used up':'Used up for now.','this terrain is spoiled':'Spoiled for now.',
    'no beasts in the hunting grounds yet':'No tracks yet. Some new land has animals.','no more beasts to hunt':'No more tracks today.','the camp tile produces by itself':'Our camp gives this every morning.','cut off':'Cut off for now.','no island tiles left':'All land is found.',
    'already built':'It stands.','this tile already gives shelter':'The cave shelters us.','this action is full':'Enough pawns here.','not enough free pawns left to finish this job':'Needs more pawns than we have free.','not enough free pawns left that can finish this job':'Needs more pawns than we have free.',
    'not enough free pawns left':'Not enough free pawns.','this job needs a character (or Friday) to lead it: keep a place free':'A castaway or Friday must be here too.','no mixing characters this round':'Today nobody works together.','no temple found yet':'No temple found yet.','build the Rescue Raft first':'Build the Rescue Raft first.',
    'no black markers on the island':'No ruined land to restore.','already made':'We have it.','hidden until day 4':'Something is hidden here. We see it on day 4.','no village found yet':'No village found yet.','already burnt':'It is burnt.','no path to it':'No path yet. Explore the land between.','the crocodile is here':'The crocodile is here. Nobody gathers next to it.','a wild river':'A wild river. Nobody can go here or walk across.','not on this island':'Not on this island.','a castaway must lead the attack':'A castaway must lead the attack.','under lava':'Lava. This place is gone for good.','the crater itself':'The crater. Nobody can go here or walk across.','no shrine here':'There is no shrine here.','already searched':'We have searched it.','the other shrines are empty':'We found all four. The others are empty.','explore the lands and shrines first':'First explore all the lands and shrines of our goal.'})[w]||cap(w).replace(/\.?$/,'.')}
// ---------- one job in words ----------
function givesWords(type,tgt,alt){switch(type){
  case 'explore':return nextLand()?`The Lookout sees what comes next: ${nextLand()}.`:'Finds new land and what lives there.';
  case 'gather':{const dg=G.dark&&dGives(type,tgt);if(dg)return dg;const s=srcs(tgt.pos).find(x=>x.i===tgt.i),n=gatherYield(tgt.pos,tgt.i),x=['basket','sack'].filter(k=>has(k)&&!G.plan.used[k]).length;if(G.map[tgt.pos].exh[tgt.i]==='lost')return 'We find this lost food place again. No food today.';return `Gives ${n+x} ${s&&s.s==='wood'?'wood':'food'} this evening.`}
  case 'hunt':return `An animal: 2 to 5 food, some fur. We lose 1 life for each point it is stronger than our weapon (${G.weapon}).${crewIs('tribesman')&&G.hunt.length?` The guide sees: ${G.hunt.slice(0,3).map(k=>cname(k)+(BEAST[k]?', strength '+BEAST[k].str:'')).join('; ')}.`:''}`;
  case 'camp':return G.np===4?'Better morale, or 2 determination for one person.':'Morale up by 1, and 2 determination for that person.';
  case 'rest':return has('bed')?'Gets 2 life back and 1 determination.':living().some(c=>c.w)?'Gets 1 life back.':'Gets 1 life back. Nobody is hurt now.';
  case 'tmap':return 'Follow the pirate’s map: 2 treasures.';
  case 'special':return ({ada:'Brings Ada to camp.',temple:G.story?'3 mystery cards: at most 2 treasures and 1 trap count.':'Up to 3 treasures, and maybe a creature.',reclaim:'Makes one ruined place useful again.'})[tgt]||(SPEC(tgt).gives?SPEC(tgt).gives():'');
  case 'threat':{const c=CARD[G.ev.threat[tgt]];if(!c)return '';const r=c.th.rw1?`${plain(opsText(c.th.rw1))} With two pawns: ${plain(opsText(c.th.rw2)).replace(/^./,x=>x.toLowerCase())}`:plain(opsText(c.th.rw));return (r||'The trouble is gone.')}
  case 'build':switch(tgt.k){case 'shelter':return 'Nobody loses life by sleeping outside any more.';case 'roof':return 'Keeps 1 more cloud off our food and wood.';case 'pal':return 'Takes 1 hit of a storm or an animal for us.';case 'weapon':return 'Weapon +1: 1 life less lost in each fight.';case 'cross':return crossAll()===6?'One of the six altars of the ring that breaks the curse.':'One of the five crosses that break the curse.';case 'fire':return G.scen==='marooned'?'Ships look for smoke: this is half of our rescue. Palisade +1 too.':plain(invReq('fire').x);default:return plain(invReq(tgt.k).x)}}return ''}
function jobName(type,tgt){switch(type){case 'explore':return 'Explore';case 'gather':{const s=srcs(tgt.pos).find(x=>x.i===tgt.i);return s?({wood:'Gather wood',fish:'Catch fish',parrot:'Hunt birds',mush:'Pick fungi',grub:'Dig for grubs',stone:'Break stone',paint:'Dig for white earth'})[s.s]:'Gather'}
  case 'hunt':return 'Hunt an animal';case 'camp':return 'Tidy the camp';case 'rest':return 'Rest';case 'tmap':return 'Follow the map';case 'special':return ({ada:'Row out to Ada',temple:'Search the temple',reclaim:'Restore the land'})[tgt]||SPEC(tgt).n;
  case 'threat':{const c=CARD[G.ev.threat[tgt]];return c?c.n:'No card'}
  case 'build':return ({shelter:'Build a shelter',roof:'Raise the roof',pal:'Build a palisade',weapon:'Make a better weapon',cross:'Raise '+crossW()})[tgt.k]||'Make '+(tgt.k==='fire'?'fire':invReq(tgt.k).n)}return ''}
// the risk with k pawns: {sure, odds, text}
function riskOf(type,tgt,k,a){const n=actNeed(a||{type,tgt,alt:0,pw:[]});const dt=type==='special'?SPEC(tgt).dice:type;
  if(k<n.need)return {short:`${n.need-k} more`,text:`Needs ${pl(n.need-k,'more pawn')}.`,need:n.need-k};
  if(!n.roll||k>=n.max)return {sure:1,short:'sure',text:'Sure: no dice.'};
  const o=diceOdds(dt),oS=type==='special'&&SPEC(tgt).onlyS,w=o.s>=5?'Probably works':o.s===4?'More likely works than not':'May work';
  return {odds:o,short:frac(o.s),text:oS?`${w}, ${frac(o.s)}. No other danger.`:type==='special'&&SPEC(tgt).advWound?`${w}, ${frac(o.s)}. May get hurt, ${frac(o.w)}. Rough water may cost 1 more life, ${frac(o.q)}.`:`${w}, ${frac(o.s)}. May get hurt, ${frac(o.w)}. A surprise card, ${frac(o.q)}.`}}
// everything the table says about one job
function jobWords(type,tgt,alt){const a=findAct(type,tgt)||{id:-1,type,tgt,alt:alt||0,pw:[],pay:'wood'};const n=actNeed(a);const c=a.id>=0||type==='build'||type==='threat'?actCost(a):{};
  const base=targetWhy(type,tgt,a.alt,null);let why=base&&!(base==='already planned'&&a.id>=0)?base:null;
  if(!why&&a.id<0&&!afford(a)&&!(type==='build'&&['shelter','roof','pal'].includes(tgt.k)&&afford(Object.assign({},a,{pay:'fur'}))))why='not enough resources';
  if(!why&&a.id<0&&type==='build'&&['shelter','roof','pal'].includes(tgt.k)&&!afford(a)){a.pay='fur';}
  const cost=costW(type==='build'||type==='threat'||type==='special'?actCost(a):c);const l=[];
  if(!why){if(!n.roll)l.push(`${pl(n.need,'pawn')}${n.max>n.need?' or '+n.max:''}: sure, no dice.`);else{l.push(`${pl(n.need,'pawn')}: ${riskOf(type,tgt,n.need,a).text.replace(/^./,x=>x.toLowerCase())}`);if(n.max>n.need)l.push(`${n.max} pawns: sure.`)}
    if((SCENARIOS[G.scen].again||[]).includes(dtype({type,tgt})))l.push('A good throw must be thrown again on this island.');{const p=actPos({type,tgt});if(!G.x&&p!=null&&G.map[p].tok.reroll)l.push('A good throw here must be thrown again.')}
    if(type==='build'&&/wood/.test(cost)&&(G.tok.build.wood||G.cost[tgt.k]))l.push('A card made this 1 wood dearer.');
    if(G.x){const t=dtype({type,tgt}),p=actPos({type,tgt});for(const x of [t&&mysSay(G.tok[t]),p!=null&&mysSay(G.map[p].tok),p!=null&&G.map[p].tok.reroll&&'A good throw here must be thrown again.'])if(x)l.push(x)}
    if(G.dark)l.push(...dSay(type,tgt));
    if(n.roll&&n.need>1){let k=n.need-1;const p=type==='gather'?tgt.pos:type==='explore'?tgt:type==='special'&&SPEC(tgt).pos?SPEC(tgt).pos():null,s=type==='special'&&SPEC(tgt).more?SPEC(tgt).more(a):0,add=t=>{k--;l.push(t)};
      if(SCENARIOS[G.scen].slowExplore&&actKind(a)==='explore')add('Steep ground: exploring takes 1 pawn more on this island.');if(SCENARIOS[G.scen].slowGather&&actKind(a)==='gather')add('Hard work: gathering takes 1 pawn more on this island.');if(p!=null&&dist(G.camp.pos,p)>=2)add('Far away: 1 pawn more than near the camp.');
      if(p!=null&&G.map[p].ash)add('Ash lies here: 1 pawn more.');if(p!=null&&SC().slowAt&&SC().slowAt(p))add('Raiders live here: 1 pawn more.');if(s)add('Shrine 3 and 4 take 1 pawn more.');if(k>0)l.push(`Slow today: ${pl(k,'pawn')} more.`)}}
  return {name:jobName(type,tgt),gives:givesWords(type,tgt,a.alt),cost,why:why?whyWords(why,type,tgt):'',lines:l,need:n.need,max:n.max,roll:n.roll,act:a.id>=0?a:null}}
// ---------- a morning card in plain words: what happens now, what we can do about it, what if we leave it ----------
const sent=t=>cap(t.replace(/\.?$/,'.'));
const NOHARM='Nothing more happens.';
function cardTold(k,late){const c=CARD[k];
  // what depends on our tools, our weapon or an injury is settled now: say only what really happens
  const real=o=>(o||[]).flatMap(x=>x[0]==='ifItem'?real(has(x[1])?x[2]:x[3]):x[0]==='ifWeapon'?real(G.weapon>=x[1]?x[2]:x[3]):x[0]==='spw'?(G.chars.some(p=>!p.dead&&p.sp&&p.sp[x[1]])&&real(x[2]).length?[[x[0],x[1],real(x[2])]]:[]):[x]);
  const say=o=>real(o).filter(x=>!(x[0]==='book'&&!bookText())).map(x=>plain(opText(x)).replace(/for that person/,'for whoever does it').replace(/: whoever has that injury/,''));
  const now=say(late?c.ev.ops:c.ev);
  if(!late){if(c.icon==='book'&&bookText())now.push(bookText());else if(['build','gather','explore'].includes(c.icon))now.push(c.mad?`whoever ${VERB[c.icon]}s next loses 1 mind`:tokText(c.icon,'adv'))}
  const n={};for(const x of now)if(x)n[x]=(n[x]||0)+1;
  const t={name:late?c.ev.n:c.n,now:sent(Object.entries(n).map(([x,m])=>m>1?x+' (twice)':x).join('; ')||(late?'nothing happens':'nothing happens yet'))};
  if(late||!c.th){t.can='Nothing to do: it happens once.';t.leave='';return t}
  const th=c.th,r=th.req||{},one=th.pw==='1-2';const alts=r.alt||[r];const got=o=>(o.items||[]).every(x=>has(x)&&!G.itemsAway)&&(!o.weapon||G.weapon>=o.weapon)&&Object.entries(o.res||{}).every(([x,m])=>(x==='food'?food():G.res[x])>=m);
  const need=reqText(r),gain=o=>say(o).join(' and ')||'the trouble is gone';
  t.job=th.n;t.can=`${th.n} (${one?'1 or 2 pawns':pl(th.pw,'pawn')}${need?', needs '+need+(alts.some(got)?': we have it':': we do not have it yet'):''}). ${one?`With 1 pawn ${gain(th.rw1)}; with 2, ${gain(th.rw2)}.`:sent(gain(th.rw))}`;
  const lv=SCENARIOS[G.scen].noThreat?[]:say(c.te);t.leave=lv.length?sent(lv.join('; ')):NOHARM;return t}
// ---------- tonight: what will happen with the plan as it lies on the table now ----------
// st: bad (it will hurt), maybe (dice decide), ok (covered). id: the place that would change it.
function jobSure(a){const n=actNeed(a);return a.pw.length>=n.need&&(!n.roll||a.pw.length>=n.max)?1:a.pw.length>=n.need?diceOdds(dtype(a)).s/6:0}
function planned(f){return G.plan.acts.filter(a=>a.pw.length&&f(a))}
// while the day plays, only the jobs still to come count
function toCome(fn){const all=G.plan.acts;G.plan.acts=all.filter(a=>!a.done&&(a.type!=='threat'||G.ev.threat[a.tgt]));try{return fn()}finally{G.plan.acts=all}}
function tonight(){return !G||!G.plan?{items:[],life:0}:toCome(tonight0)}
function tonight0(){const o=[];const add=(k,st,t,life,id)=>o.push({k,st,t,life:life||0,id});const E=eaters(),n=E.length,all=living().length;
  const wx=wxTab()[G.round]||[],early=G.wxEarly||{};let lo=G.wx.rain+G.wx.snow,hi=lo,snow=G.wx.snow;const fix=f=>+((/^(\d)/.exec(f||'')||[0,0])[1]);
  for(const d of ['rain','snow'])if(wx.includes(d)){const e=early[d];lo+=e?fix(e):1;hi+=e?fix(e):2;if(d==='snow')snow+=1}
  const bRoof=planned(a=>a.type==='build'&&a.tgt.k==='roof'),roof=G.camp.roof+bRoof.filter(a=>jobSure(a)===1).length;
  const sh=planned(a=>a.type==='build'&&a.tgt.k==='shelter')[0],ps=sh?jobSure(sh):0;
  if(!hasShelter()){if(ps===1)add('shelter','ok','We sleep under a shelter tonight.');else if(ps)add('shelter','maybe',`Shelter: ${frac(ps*6)}. If it fails, each loses 1 life.`,n*(1-ps),'b_shelter');else add('shelter','bad',`No shelter: each of us loses 1 life.`,n,'b_shelter')}
  const over=Math.max(0,hi-roof),sky=[G.wx.rain||wx.includes('rain')?'Rain':'',snow?'Snow':''].filter(Boolean).join(' and ');
  if(hi&&SC().sky)SC().sky(add,lo,hi,roof);else if(hi){const wd=G.res.wood-committed().wood,miss=Math.max(0,over-food())+Math.max(0,over+snow-wd);
    if(!over&&!snow)add('sky','ok',`${sky} tonight: our roof holds.`);
    else add('sky',lo-roof<=0&&!snow?'maybe':'bad',`${sky} tonight${roof?`, roof ${roof}`:', no roof'}: ${over?`up to ${over} food and ${over} wood spoil`:''}${snow?`${over?', ':''}${snow} wood burns for warmth`:''}.${miss?' What is missing costs life.':''}`,Math.min(miss,over||snow)*all*.5,'b_roof')}
  const need=n+(G.night.food||0)*all,own=food();let sure=0,may=0;for(const a of G.plan.acts){let f=0;if(a.type==='gather'){const s=srcs(a.tgt.pos).find(x=>x.i===a.tgt.i);if(s&&s.s!=='wood'&&!RAW[s.s])f=gatherYield(a.tgt.pos,a.tgt.i)}if(a.type==='threat'&&G.ev.threat[a.tgt]){const th=CARD[G.ev.threat[a.tgt]].th;f=foodIn(th.pw==='1-2'?(a.pw.length>=2?th.rw2:th.rw1):th.rw)}if(a.type==='hunt'&&a.pw.length>=2)f=2;if(!f||!a.pw.length)continue;const p=jobSure(a);if(p===1)sure+=f;else if(p)may+=f}
  const dry=!!SC().sky,rot=dry?0:Math.min(own+sure,Math.max(0,lo-roof)),have=own+sure-committed().food-rot;
  const rotHi=dry?0:Math.min(own+sure,Math.max(0,hi-roof));
  if(have>=need&&have+rot-rotHi<need)add('food','maybe',`Food for all only if no second cloud comes: the weather may spoil ${rotHi}.`,0,'food');
  else if(have>=need)add('food','ok',`Food: we eat ${need} of our ${have}.`);
  else if(have+may>=need)add('food','maybe',`Food for all only if the dice help. We have ${have} of ${need}.`,2*(need-have)*.4,'food');
  else{const h=need-have-may;add('food','bad',`Food ${Math.max(0,have)} of ${need}${rot?` (the weather spoils ${rot} first)`:''}: ${n===1?'you go hungry and lose':h===1?'one goes hungry and loses':(h===2&&n===2?'both':h)+' go hungry and lose'} 2 life${h>1&&n>1?' each':''}.`,2*h,'food')}
  if(wx.includes('animals')||G.wx.animals)add('animals',G.weapon>=3&&G.camp.pal?'ok':'maybe',SC().animalW||'Hungry animals may come: they take food, break the palisade or bite.',.5*all,'b_weapon');
  if(G.wx.storm){const pal=G.camp.pal+planned(a=>a.type==='build'&&a.tgt.k==='pal'&&jobSure(a)===1).length,h=Math.max(0,G.wx.storm-pal);add('storm',h?'bad':'ok',h?`Storm tonight, palisade ${pal}: each loses ${h} life.`:'Storm tonight: our palisade holds.',h*all,'b_pal')}
  const bn=(G.night.bad||[]).reduce((n,b)=>n+b.n,0);if(bn)add('bad','bad',`A bad night: each loses ${bn} life.`,bn*all);
  const mk=(G.night.fever||[]).length*2*living().length;if(mk)add('fever','bad',`Fever tonight: ${mk} life lost.`,mk);
  if(G.scen==='stranded'&&!G.sc.rescued&&!planned(a=>a.type==='special'&&a.tgt==='ada'&&jobSure(a)===1).length)add('ada','bad',`Ada loses ${SCENARIOS.stranded.npcGather?'1 life on her rock, and 1 more for each cloud':'2 life on her rock'}. She has ${CHARS.ada.die-G.sc.ada}.`,0,'sp_ada');
  if(G.sc.kids){const s=have-need;if(s<G.sc.kids)add('kids','bad',`The ${SC().kidsN||'children'} need ${G.sc.kids} food too, or we lose the game.`,9,'food')}
  if(SC().tonight)SC().tonight(add);if(G.dark)dTonight(add);
  const t0=G.ev.threat[0];if(t0&&G.ev.threat[1]&&!planned(a=>a.type==='threat'&&a.tgt===0&&jobSure(a)===1).length&&opsValue(CARD[t0].te)<0&&cardTold(t0).leave!==NOHARM)add('card','bad',`“${CARD[t0].n}” strikes at dawn: ${plain(opsText(CARD[t0].te)).replace(/^./,x=>x.toLowerCase()).replace(/\btonight\b/g,'tomorrow night')}`,0,'t0');
  if(G.ev.wait){const B=BEAST[G.ev.wait],bn=B.n.toLowerCase(),who=/s$/.test(bn)?bn+' attack':`a ${bn} attacks`,w=G.weapon+planned(a=>a.type==='build'&&a.tgt.k==='weapon'&&jobSure(a)===1).length,h=Math.max(0,B.str-w);add('beast',h?'bad':'ok',h?`At dawn ${who}: strength ${B.str}, our weapon ${w}. ${h} life lost.`:`At dawn ${who}. Our weapon is enough.`,h,'b_weapon')}
  const rank={bad:0,maybe:1,ok:2};o.sort((a,b)=>rank[a.st]-rank[b.st]||b.life-a.life);
  return {items:o,more:o.some(x=>x.st==='maybe'||x.k==='sky'&&x.st==='bad'),life:o.filter(x=>x.st==='bad').reduce((s,x)=>s+Math.ceil(x.life),0)}}
// ---------- what holds a castaway back today, and what still waits for them ----------
function todayOf(c){const o=[];if(c.dead)return o;if(c.pawnMinus)o.push('Only 1 pawn today: a card or an old injury.');if(c.only)o.push(`Today only: ${c.only.map(x=>TNAME[x].toLowerCase()).join(', ')}.`);if(c.noSkills&&!c.npc)o.push(SCENARIOS[G.scen].noOwn?'No skills on this island.':'No skills today: a card forbids it.');if(c.pmNext)o.push('Tomorrow only 1 pawn.');
  const s=Object.keys(c.sp||{}).filter(k=>c.sp[k]);if(s.length)o.push(`Injury: ${s.join(', ')}. A later card can make it hurt again; Medicine helps.`);if(c.tr)o.push(`${XTRAITS[c.tr].n}: ${XTRAITS[c.tr].x} But: ${XTRAITS[c.tr].y}`);if(c.sec)o.push(netOn()&&c.i!==NET.lens?'This castaway has a secret.':`Secret: ${XSECRETS[c.sec].x}`);return o}
// ---------- soon: the one thing with a deadline ----------
function soon(){const r=G.round,R=G.rounds,tb=wxTab(),bad=x=>(tb[x]||[]).filter(d=>d!=='animals').length;const days=n=>n<=0?'Today is the last day':n===1?'1 day left':n+' days left';
  if(G.lesson)return {1:'It rains from day 2. A roof keeps us dry.',2:'A shelter ends the cold nights. Keep some wood.',3:'The ship comes on day 10 at the earliest.'}[r]||soonGoal();
  const own=SC().soon&&SC().soon();if(own)return own;
  let w=0;for(let d=r+1;d<=Math.min(R,r+3);d++)if(bad(d)){w=d;break}
  if(w&&!bad(r)&&G.camp.roof<1)return `${cap((tb[w]||[]).includes('snow')?'snow':'rain')} starts ${w===r+1?'tomorrow':'in '+(w-r)+' days'}. Our roof is ${G.camp.roof}.`;
  return soonGoal();
  function soonGoal(){const cg=G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom'&&G.cmp.goal.value;if(cg&&(cg.byDay||cg.surviveDays))return `${days((cg.byDay||cg.surviveDays)-r+1)} for this stop.`;switch(G.scen){
    case 'marooned':{const st=pileCum().length-pileCum().filter(c=>c<=G.sc.pile).length;
      if(!has('fire')){const l=R-r-(explored().has('mountains')?0:1);return explored().has('mountains')?`${days(l)} to make fire. No fire, no rescue.`:`${days(l)} to find mountains: no fire without them.`}
      if(st){const l=R-r-st+1;return l<=0?`The pile needs ${pl(st,'day')} and we have ${R-r+1}.`:`The pile takes ${pl(st,'more day')}: ${G.sc.pile?'go on':'start'} within ${pl(l,'day')}.`}
      return r<10?`All is ready. Stay alive until day 10.`:'All is ready. The ship can come today.'}
    case 'hexed':{const l=crossAll()-G.sc.crosses.length;return `${l} ${l===1?crossW().replace(/^an? /,''):crossW(1)} to go, ${pl(R-r+1,'day')} left. Each costs ${SCENARIOS.hexed.invs.cross.r.wood} wood.`}
    case 'stranded':return G.sc.rescued?`${pl(R-r+1,'day')} to build the Lifeboat: 6 wood, 4 fur, rope, knife.`:`${pl(Math.ceil((CHARS.ada.die-G.sc.ada)/2),'night')} until Ada dies on the rock.`;
    case 'settlers':{const k=[7,9,11].find(d=>d>r);return k?`A child comes ${k===r+1?'tomorrow':'on day '+k}: 1 more food a night.`:`${pl(R-r+1,'day')} left to finish our home.`}}return ''}}
// ---------- the goal, with what is done ----------
const GOALP={marooned:'media/title.webp',hexed:'media/camp-altar.webp',stranded:'media/camp-ada.webp',settlers:'art/inv-fireplace.webp',volcano:'media/goal-volcano.webp',raiders:'media/goal-raiders.webp'};
const GOAL1={marooned:'Make a fire and a pile of 15 wood, and a ship will see us on day 10, 11 or 12.',hexed:'The island is cursed. Raise five crosses on five different places within 10 days.',stranded:'Ada sits on a rock in the sea. Fetch her with a raft, then sail home in a lifeboat, within 8 days.',settlers:'No ship will come. Build a home with roof, palisade, weapon and nine tools before day 12 ends.',raiders:'Raiders hunt us. On day 4 we find their fort. Burn their villages to make it weaker, then burn the fort before day 9 ends.',volcano:'The mountain wakes up. Explore the lands and shrines, then sail away in a skiff before day 8 ends. From day 4 lava takes the island.'};
for(const k in SCENARIOS){const S=SCENARIOS[k];GOALP[k]=S.pic||GOALP[k]||GOALP[S.base];if(S.goal1)GOAL1[k]=S.goal1}
const goalPic1=()=>GOALP[G.story||G.scen],goalLine=()=>GOAL1[G.story||G.scen];
function goalWords(){if(G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom')return [plain(G.cmp.goal.text)].concat(campParts().filter(p=>p[0]!=='day').map(([l,h,n])=>`${cap(l)}: ${n===true?h?'done':'not yet':h+' of '+n}.`)).join(' ');if(G.story&&SC().words)return SC().words();switch(G.scen){
  case 'marooned':return `Fire: ${has('fire')?'burning':'not yet'}. Signal pile: ${G.sc.pile} of ${pileAll()} wood.`;case 'hexed':return `${cap(crossW(1))}: ${G.sc.crosses.length} of ${crossAll()}.`;
  case 'stranded':return `Ada: ${G.sc.rescued?'with us':'on the rock'}. Lifeboat: ${has('lifeboat')?'ready':'not yet'}.`;
  case 'settlers':return `Tools ${G.sc.goals.filter(has).length} of ${G.sc.goals.length}, roof ${G.camp.roof}, palisade ${G.camp.pal}, weapon ${G.weapon}.`;
  case 'raiders':return G.sc.cityDown?'The fort burns. Live until morning!':`${G.sc.city==null?`Fort: ${SCENARIOS.raiders.fortWhen||'on day 4'}.`:`Fort ${fortStr()}, our weapon ${G.weapon}.`} ${G.sc.vil.length?`Villages burnt: ${G.sc.burnt} of ${G.sc.vil.length}.`:'No village found yet.'}`;
  case 'volcano':{const [t,s]=SCEN.volcano.need();return `New lands: ${SCEN.volcano.lands()} of ${t}. Shrines: ${G.sc.shrines.length} of ${s}. Skiff: ${has('skiff')?'ready':'not yet'}.`}}return SC().words?SC().words():''}
// ---------- three ideas that really differ: each is a whole plan worked out on a copy, told in one sentence with its price ----------
function staff(type,tgt,alt,k){const n=actNeed({type,tgt,alt:alt||0,pw:[]});const want=Math.max(n.need,Math.min(k||n.max,n.max));const snap=JSON.stringify(G.plan);let c=0;
  const free=()=>humanFree().filter(p=>p.c==null||!P(p.c).npc);
  const lead=free().filter(p=>p.c!=null&&!(nearDeath(P(p.c))&&!restPlanned(p.c)&&type!=='rest')).sort((a,b)=>lifeLeft(P(b.c))-lifeLeft(P(a.c)));
  const L=lead.concat(free().filter(p=>p.f)).find(p=>!placeWhy(p.id,type,tgt,alt));if(!L)return false;
  if(place(L.id,type,tgt,alt)){G.plan=JSON.parse(snap);return false}c=1;
  for(const p of free().filter(p=>p.x).concat(free().filter(p=>p.f),lead.filter(p=>p.id!==L.id)))if(c<want&&!placeWhy(p.id,type,tgt,alt)&&!place(p.id,type,tgt,alt))c++;
  if(c<n.need||!planLegal()){G.plan=JSON.parse(snap);return false}return true}
function ideas(){if(!planOpen()||G.over)return [];const key=G.round+'|'+G.logN+'|'+JSON.stringify(G.res)+JSON.stringify(G.sc);if(UI.ideaMemo&&UI.ideaMemo.key===key&&UI.ideaMemo.g===G.seed)return UI.ideaMemo.v;
  const keep=JSON.stringify(G.plan),la=UI.lastAct;UI.recBusy=1;const out=[];const hs=G.chars.filter(c=>c.human&&!c.dead).map(c=>c.i);
  const ex=()=>MAP.map(m=>m.id).filter(p=>!targetWhy('explore',p)).sort((a,b)=>dist(G.camp.pos,a)-dist(G.camp.pos,b)||MAP[b].adj.filter(q=>G.map[q].tile==null).length-MAP[a].adj.filter(q=>G.map[q].tile==null).length);
  const eat=k=>{for(let i=0;i<3&&tonight().items.some(x=>x.k==='food'&&x.st!=='ok');i++){const f=foodOpts().filter(f=>!jobPlanned(f.type,f.tgt))[0];if(!f||!staff(f.type,f.tgt,f.alt,k))break}};
  const build=(k,n)=>(k==='shelter'?!hasShelter():true)&&staff('build',{k},0,n);const wood=n=>{const w=bestWood();return w&&staff('gather',w,0,n)};
  const rest=()=>{for(const c of living())if(c.human&&!c.npc&&nearDeath(c)){const p=humanFree().find(q=>q.c===c.i);if(p)place(p.id,'rest',null)}};
  const card=()=>[0,1].forEach(i=>{const a=threatAlt(i);if(a>=0&&!jobPlanned('threat',i))staff('threat',i,a,2)});
  const fill=()=>{for(const p of humanFree().filter(p=>p.c!=null&&!P(p.c).npc)){const c=P(p.c);if(c.w>=3&&!place(p.id,'rest',null))continue;if(place(p.id,'camp',null))place(p.id,'rest',null)}for(const p of humanFree().filter(p=>p.c==null))for(const a of G.plan.acts){const n=actNeed(a);if(n.roll&&a.pw.length<n.max&&!pawnWhy(p.id,a)){a.pw.push(p.id);break}}};
  const goal=()=>{for(const g of goalSteps().filter(g=>g.act&&!g.cant&&!g.done).sort((a,b)=>b.w-a.w))staff(g.act.type,g.act.tgt,g.act.alt)};
  const roofs=()=>{const t=tonight().items.find(x=>x.k==='sky');if(t&&t.st!=='ok')build('roof')};
  const free=()=>humanFree().filter(p=>p.c==null||!P(p.c).npc).length,sure1=()=>{const e=ex();if(e.length&&free()>=2)staff('explore',e[0])};
  // safe: nothing hurts tonight, all with enough pawns. bold: many jobs with one pawn each. goal: the scenario first, the night comes second.
  const ex0=ex().length>0;const P3={safe:()=>{rest();eat();build('shelter');roofs();card();if(hasShelter()&&!G.plan.acts.length)sure1()},
    bold:()=>{rest();ex().slice(0,2).forEach(p=>staff('explore',p,0,1));wood(1);build('shelter',1);eat(1);card();ex().forEach(p=>staff('explore',p,0,1))},
    goal:()=>{rest();goal();if(G.scen==='marooned'||G.scen==='hexed')wood();sure1();eat();sure1();if(free()>1)build('shelter')}};
  // the computer partner's own plan: it plays many plans on to the next dawn and keeps the best (ai.js); worked out on a copy
  const mate=()=>{if(G.cmp)return 0;const G0=G;let p=null,n=0;try{G=JSON.parse(JSON.stringify(G0));for(const c of G.chars)if(c.hh!==undefined)c.hh=false;AIHINT=1;aiPlanBest(hs);p=G.plan;n=(G.sc.pile||0)-(G0.sc.pile||0)}finally{AIHINT=0;G=G0}
    if(!p||!p.acts.length)return 0;G.plan=p;return planLegal()?1+n:0};
  const N={safe:'Safe',bold:'Bold',goal:'Long view'},seen=new Set();
  try{for(const k of ['safe','bold','goal']){clearPlan(hs);let pile=0;if(k==='goal'&&(pile=mate()))pile--;else{G.plan=JSON.parse(keep);clearPlan(hs);P3[k]();fill()}if(!planLegal()||!G.plan.acts.length)continue;
      const sig=JSON.stringify(G.plan.acts.map(a=>[a.type,a.tgt,a.pw.length]).sort());if(seen.has(sig))continue;seen.add(sig);
      const T=tonight(),acts=JSON.parse(JSON.stringify(G.plan.acts)),risky=acts.filter(a=>jobSure(a)<1);
      const what=acts.filter(a=>!['camp','rest'].includes(a.type)).map(a=>a.type==='explore'?'explore':a.type==='hunt'?'hunt':a.type==='build'?({shelter:'build the shelter',roof:'raise the roof',pal:'build the palisade',weapon:'make a weapon',cross:'raise a cross',fire:'make fire',skiff:'build the skiff'})[a.tgt.k]||'make '+invReq(a.tgt.k).n.toLowerCase():a.type==='threat'?'deal with '+jobName(a.type,a.tgt):jobName(a.type,a.tgt).toLowerCase());
      if(pile)what.unshift(`lay ${pile} wood on the pile`);const cnt={};what.forEach(w=>cnt[w]=(cnt[w]||0)+1);const say=Object.entries(cnt).map(([w,n])=>w+(n>1?' in '+n+' places':''));if(!say.length)say.push('tidy the camp and rest');
      const BW={shelter:'we sleep outside, '+eaters().length+' life lost',food:'someone goes hungry',sky:/^Snow/.test((T.items.find(x=>x.k==='sky')||{}).t)?'snow eats our wood':'rain spoils our stores',card:'the old card strikes',storm:'the storm hurts us',ada:'Ada waits one more night',beast:'an animal attacks at dawn',kids:'the children go hungry',lava:'lava takes our camp',attack:'the attack costs life'};
      const pr=T.items.filter(x=>x.st==='bad').map(x=>BW[x.k]||'tonight hurts').slice(0,2);if(risky.length)pr.push(risky.length===1?'one job hangs on the dice':risky.length+' jobs hang on the dice');
      if(!acts.some(a=>a.type==='explore')&&ex0)pr.push('no new land today');else if(!pr.length&&k!=='goal')pr.push('the goal waits');
      out.push({k,n:N[k],t:`${cap(say.length>3?say.slice(0,3).join(', ')+' and more':say.length>1?say.slice(0,-1).join(', ')+' and '+say[say.length-1]:say[0])}.`,p:pr.length?`Price: ${pr.slice(0,2).join(', ')}.`:'Price: nobody rests or tidies.',acts,pile,life:T.life})}}
  catch(e){console.error(e)}finally{G.plan=JSON.parse(keep);UI.lastAct=la;UI.recBusy=0}
  UI.ideaMemo={key,g:G.seed,v:out};return out}
