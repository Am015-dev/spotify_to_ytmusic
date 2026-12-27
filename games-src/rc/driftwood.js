// ---------- the Driftwood Box (box x3): what its cards do. Data: driftwood-cards.js. Nothing here runs unless G.x says so ----------
// G.x = {part:1}: the parts of the boxes in this game; not there at all in a game without them
const X=k=>!!(G&&G.x&&G.x[k]);
const xDeal=(base,extra)=>G.x?base.concat(extra.filter(c=>X(c.x))):base;
// the next real animal of a pile: stories on the hunt are skipped, then the animal pile is shuffled again (rule book, page 4)
function takeBeast(pile){const i=G[pile].findIndex(k=>!!BEAST[k]);if(i<0)return null;const k=G[pile].splice(i,1)[0];if(i&&pile==='beast')shuffle(G.beast);return k}
const XOP={
 dayOff:([,a])=>{(G.dayOff=G.dayOff||{})[a]=1;lg(`Nobody can ${a==='camp'?'tidy the camp':'rest'} today.`,'bad')},
 skillsOff:([,n])=>{push(...living().filter(c=>!c.npc).map(c=>({f:'fn',k:'skillOff',c:c.i,n})))},
 mysRemove:([,n])=>{let l=0;G.mys.deck=G.mys.deck.filter(k=>!(CARD[k].type==='treasure'&&l<n&&++l));lg(`${l} treasures leave the mystery pile.`,'bad')},
 discLose:()=>{const o=G.own.map((d,i)=>({l:discName(d.k),d:discText(d.k),frames:[{f:'fn',k:'discGone',i}],v:discValue(d.k)})).filter((x,i)=>!G.own[i].fut);if(o.length)ask('team','Which find is washed away?',o,{kind:'lesser'})},
 huntOnTop:()=>{const k=takeBeast('beast');if(k){G.hunt.unshift(k);lg('One more animal comes close: it is the next one we meet.','bad')}},
 huntAdd:([,n,any])=>{for(let i=0;i<n;i++){const k=any?G.beast.shift():takeBeast('beast');if(k)G.hunt.push(k)}shuffle(G.hunt);lg(`The hunting grounds hold ${G.hunt.length} now.`)},
 ifSp:([,l],ctx)=>{const c=ctx.actor>=0?P(ctx.actor):null;if(c&&Object.values(c.sp).some(n=>n>0))ops(l,ctx)},
 restBan:([,n])=>{G.restBan={n,from:G.round+1};lg(`Maggots in the blankets: nobody can rest from tomorrow on.`,'bad')},
 loseAny:([,r,n],ctx)=>{const a=Math.min(n,food());let left=n-a;if(a)pay(r,a,[],true);for(const q of ['food','pfood']){const b=Math.min(left,G.fut[q]);G.fut[q]-=b;left-=b}if(left)for(const c of payers(ctx))wound(c,left,`${opWhy(ctx)}: no ${RNAME[r]} to pay`)},
 hfight:([,o],ctx)=>{const got=[];let pile=o.from;for(let i=0;i<o.n;i++){let k=takeBeast(pile);if(!k&&pile==='hunt'&&!got.length){pile='beast';k=takeBeast(pile)}if(k)got.push(k)}
  if(!got.length){lg('No animal is left to meet.');return}
  const go=k=>({f:'fn',k:'hfGo',b:k,back:got.filter(x=>x!==k),pile,o,ctx});
  if(o.strong||got.length<2){push(go(got.slice().sort((a,b)=>BEAST[b].str-BEAST[a].str)[0]));return}
  ask(ctx.actor>=0?ctx.actor:'team','Which animal do we fight?',got.map(k=>({l:`${BEAST[k].n}: strength ${BEAST[k].str}, ${BEAST[k].food} food, ${BEAST[k].fur} fur`,frames:[go(k)],b:k})),{kind:'beast'})},
 halfWeapon:()=>{const b=G.weapon;G.weapon=Math.floor(b/2);if(b!==G.weapon)lg(`Weapon -${b-G.weapon} (now ${G.weapon}).`,'bad')},
 ldetIf:([,a,n],ctx)=>{if(ctx.actor===-1){const h=hand();if(h.det)h.det-=Math.min(n,h.det);return}for(const c of whoList(a,ctx))loseDet(c,Math.min(n,c.det))},
 fish:(op,ctx)=>{const s=DICE['gather-success'][rnd(6)]==='success';lg(`Fishing: ${s?'a good catch':'a small catch'}.`);gain('food',s?2:1,ctx)},
 huntCurse:()=>{G.huntCurse=1;lg('From now on every hunted animal is 1 stronger.','bad')},
 advNow:([,d],ctx)=>{if(ctx.actor===-1){friWound(1);return}push({f:'fn',k:'adventure',deck:d,ctx})}};
// worth of the new effects for the computer castaways
const XVAL={dayOff:-1,skillsOff:-1,mysRemove:-1,discLose:-1.5,huntOnTop:.3,huntAdd:.5,restBan:-1.5,halfWeapon:0,ldetIf:-1,fish:2,huntCurse:-3,advNow:-1.5};
function xValue(op){const [k,a,b]=op;if(k==='loseAny')return -1.2*b;if(k==='ifSp')return 0;if(k==='halfWeapon')return -2*Math.ceil(G.weapon/2);
 if(k==='hfight'){const n=G[a.from].find(x=>BEAST[x]),e=(a.strong?5:a.n>1?3:4)+(a.str||0),s=Math.max(0,e-G.weapon)*(a.dbl?2:1);return 3*(a.dbl?2:1)+(a.fur||0)+1-3*s-(n?0:1)}
 const q=XVAL[k];return typeof q==='function'?q(op):q!=null?q:-.3}
FN.skillOff=fr=>{const c=P(fr.c);if(fr.n<1||c.dead)return;const o=CHARS[c.k].skills.filter(s=>!c.used[s.k]);if(!o.length)return;
 ask(c.i,`${c.nm}: which skill is off today?${fr.n>1?` ${fr.n} to go.`:''}`,o.map(s=>({l:s.n,d:s.x,frames:[{f:'fn',k:'skillOffK',c:c.i,s:s.k},{f:'fn',k:'skillOff',c:c.i,n:fr.n-1}],v:-s.c})),{kind:'lesser'})};
FN.skillOffK=fr=>{P(fr.c).used[fr.s]=2};
FN.discGone=fr=>{const d=G.own.splice(fr.i,1)[0];lg(`${discName(d.k)} is lost.`,'bad')};
FN.hfGo=fr=>{G[fr.pile].push(...fr.back);if(fr.back.length)shuffle(G[fr.pile]);const B=BEAST[fr.b],o=fr.o;lg(`We meet ${B.n}.`,'big');
 push({f:'fn',k:'fight',beast:Object.assign({},B,{str:B.str+(o.str||0),fur:B.fur+(o.fur||0),food:B.food*(o.dbl?2:1),dbl:o.dbl}),who:fr.ctx.actor,ctx:fr.ctx,hunted:true})};
// weapon helps of this box: kept cards and finds
const XBOOST={armour:{plus:1,l:()=>'Shield Up: 1 wound less (2 determination)'},x_pistol:{plus:4,l:n=>`Pocket Pistol (+4, ${n} use${n>1?'s':''} left)`},h_viper:{plus:3,l:()=>'Viper Venom (+3, one use)'},d_pistol:{plus:3,l:()=>'Loaded Pistol (+3, one use)',find:1}};
const findAt=k=>G.own.findIndex(o=>o.k===k&&!o.fut);
function xBoosts(c){return Object.keys(XBOOST).filter(k=>k==='armour'?c&&c.k==='gamer'&&!c.used.armour&&!c.noSkills&&c.det>=2&&G.phase==='act':XBOOST[k].ok?XBOOST[k].ok():XBOOST[k].find?findAt(k)>=0:G.kept[k]).map(k=>({k,l:XBOOST[k].l(G.kept[k]||1)}))}
function xBoostUse(k,c){if(k==='armour'){c.used.armour=1;c.det-=2}else if(XBOOST[k].use)XBOOST[k].use();else if(XBOOST[k].find)G.own.splice(findAt(k),1);else if(--G.kept[k]<1)delete G.kept[k]}
// finds of this box: why not now (null = fine), what it does, its worth for the computer, asks = it puts a question
const spare=r=>(r==='food'?food():G.res[r])-(G.phase==='plan'?committed()[r]:0);
const XDISC={
 d_bandage:{v:2,why:()=>'offered when you throw the dice'},d_grog:{v:4,why:()=>'offered when you throw the dice'},d_pistol:{v:3,why:()=>'offered when you fight'},
 d_rum:{v:3,asks:1,why:()=>null,use(){ops([['det','choose',3]],{})}},
 d_tracks:{v:2,why:()=>G.beast.length?null:'no animals are left',use(){G.hunt.push(G.beast.shift());shuffle(G.hunt);lg('One more animal joins the hunting grounds.','good')}},
 d_biscuits:{v:2,why:()=>null,use(){gain('pfood',1,{})}},
 d_sail:{v:2,why:()=>hasShelter()?null:'needs a shelter',use(){roofPal('roof',2);G.sail=(G.sail||0)+2},ai:()=>stormTonight()>=1},
 d_rope:{v:4,why:()=>G.inv.built.rope?'the Rope is already made':null,use(){completeInv('rope',null,true)}},
 d_coconuts:{v:2,why:()=>G.weapon<1?'needs weapon 1':null,use(){weapon(-1);gain('food',2,{})},ai:()=>food()<eatersNeed()},
 d_salt:{v:1,why:()=>spare('food')<2?'needs 2 spare food':null,use(){pay('food',2,[],true);gain('pfood',1,{})},ai:()=>G.res.food-eatersNeed()>=2&&!has('cellar')},
 d_cross:{v:4,asks:1,why:()=>has('map')?null:'needs the Map',use(){ops([['det','choose',5]],{})}},
 d_totem:{v:1,asks:1,why:()=>!has('shovel')?'needs the Shovel':!SC().totem&&G.scen!=='volcano'?'totems do nothing on this island':tinyAt().length?null:'needs a land without a totem next to our camp',
  use(){ask('team','The tiny totem: which land does it belong to?',tinyAt().map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,frames:[{f:'fn',k:'tinyPut',p}]})),{kind:'heal'})},
  ai:()=>({hexed:G.sc.totemN===0,stranded:[2,3].includes(G.sc.totemN),volcano:G.sc.shrines&&G.sc.shrines.length<4})[G.scen]},
 d_spy:{v:5,asks:1,why:()=>null,use(){ops([['det','choose',5]],{})},ai:()=>living().some(c=>c.det<2)},
 d_sling:{v:4,why:()=>spare('wood')<1?'needs 1 spare wood':null,use(){pay('wood',1,[],true);weapon(2)}}};
const tinyAt=()=>MAP[G.camp.pos].adj.filter(p=>tileAt(p)&&!tileAt(p).totem&&!G.map[p].tiny);
FN.tinyPut=fr=>{G.map[fr.p].tiny=1;lg(`The tiny totem belongs to place ${fr.p+1}.`);SC().totem&&SC().totem(fr.p,{actor:G.first})};
// jobs that come from a card, not from the island's own sheet
const XSPEC={chart:{n:'Dig at the red dot',short:'Red dot',icon:'dot',dice:'explore',as:'explore',tile:1,gives:()=>'Up to 3 treasures. We can try only once.',shown:()=>true,pos(){const m=G.map.find(m=>m.chart);return m?m.id:null},why(){const p=this.pos();return p==null?'no red dot on the island yet':dist(G.camp.pos,p)>=99?'no path to it':null},
  done(){const m=G.map.find(m=>m.chart);if(m)delete m.chart},win(ctx){ops([['mystery',{treasure:3,draw:3}]],ctx)},worth:()=>7}};
let SPECS;

// ---------- helpers: one of the crew, the hunting dog ----------
// Artist and Old Cook work like Friday (actor -1); G.hand says whose job is being done
const itemUses=()=>crewIs('quarter')?4:2;
const crewN=()=>XCREW[G.crew.k].n,crewUp=()=>!!(G.crew&&!G.crew.dead),crewIs=k=>crewUp()&&G.crew.k===k;
const handN=()=>G.hand==='crew'&&G.crew?'The '+crewN():G.dark?'The guide':'Friday';
const hand=()=>G.hand==='crew'&&crewUp()?G.crew:G.fri;
function crewWound(n,why){const c=G.crew;if(!crewUp()||!XCREW[c.k].die||n<=0)return;c.w+=n;if(c.w>=XCREW[c.k].die){c.dead=true;lg(`The ${crewN()} is killed${why?' ('+why+')':''}. The others carry on.`,'bad')}else lg(`The ${crewN()} takes ${n} wound${n>1?'s':''}${why?' ('+why+')':''}.`,'bad')}
const crewWx=(n,why)=>{boyWx(n,why);if(crewUp()&&XCREW[G.crew.k].wx)crewWound(n,why)};
// ---------- traits and secrets ----------
const tr=(c,k)=>!!c&&c.tr===k&&!c.dead,trOf=k=>G.chars.find(c=>tr(c,k)),sec=c=>c&&c.sec?XSECRETS[c.sec]:null;
function secEnd(c,how){if(!c.sec)return;lg(`${c.nm}: “${XSECRETS[c.sec].n}” is over${how?': '+how:''}.`,'good');c.sec=null}
// a job this castaway's trait forbids; own = already one of his pawns there
const trNo=(c,k,own)=>c.tr==='child'&&k==='hunt'?`${c.nm} is a Child and never hunts`:c.tr==='elder'&&k==='explore'?`${c.nm} has Old Bones and never explores`:c.tr==='lazy'&&own?`${c.nm} is a Sleepyhead: only 1 pawn on each job`:null;
const skillsOf=c=>G.dark&&!c.npc?dSkills(c):CHARS[c.k].skills.concat(c.tr&&XTRAITS[c.tr].sk?[XTRAITS[c.tr].sk]:[]).concat(SC().skills?SC().skills(c):[]);
// ---------- set-up of the parts ----------
function xSetup(o){const X1=G.x;
 if(X1.spy)for(let i=0;i<3;i++)G.own.push({k:'d_spy',fut:false});
 if(X1.beach)G.beach=Object.keys(XBEACH).flatMap(k=>Array(XBEACH[k].cp).fill(k));
 if(X1.garden)G.herb=G.pen=0;if(X1.boy)G.boy=0;
 if(X1.crew)G.crew={k:X1.crew,w:0,dead:false};
 if(X1.traits){const l=shuffle(Object.keys(XTRAITS)).filter(k=>k!=='moaner'||SCENARIOS[G.scen].box!=='survey');G.chars.forEach((c,i)=>{c.tr=l[i];if(c.tr==='elder')c.trN=2;if(c.tr==='bull')G.camp.pal+=1;if(c.tr==='moaner')G.morale=-2;lg(`${c.nm}: ${XTRAITS[c.tr].n}. ${XTRAITS[c.tr].x} ${XTRAITS[c.tr].y}`)})}
 if(X1.secrets){const l=shuffle(Object.keys(XSECRETS));G.chars.forEach(c=>{const i=l.findIndex(k=>!XSECRETS[k].own||CHARS[c.k].inv);c.sec=l.splice(i,1)[0]})}}
// ---------- morning ----------
function xMorale(){const f=firstC();if(crewIs('artist'))gainDet(f,1);if(trOf('moaner'))push({f:'fn',k:'moan'});
 for(const c of living()){if(sec(c)&&sec(c).d&&!tr(c,'rough')){c.det++;lg(`${c.nm} gains 1 determination.`,'good')}if(tr(c,'leader'))gainDet(c,1)}}
FN.moan=()=>{const m=trOf('moaner');if(m&&living().filter(c=>c!==m&&!c.npc).length)ask(m.i,'The Moaner cheers somebody up. Who gets 1 determination?',living().filter(c=>c!==m&&!c.npc).sort((a,b)=>a.det-b.det).map(c=>({l:`${c.nm} (has ${c.det})`,ops:[['det',c.i,1]]})),{kind:'heal'})};
function xProd(){if(G.home==='home_river'){G.res.food++;lg('The river hut: +1 food.','good')}
 if(G.pen>=2){G.res.food++;lg('The birds in the pen: +1 food.','good')}
 if(G.herb){G.herb=G.herb%3+1;if(G.herb===3){lg('The herbs are ripe.','good');healWho(1,'The herbs are ripe: who gets 1 life back?')}}
 if(G.home==='home_plains'&&(wxTab()[G.round]||[]).includes('rain')&&!(G.wxEarly||{}).rain)xSky(['rain'],'From the lookout')}
function xSky(l,who){const r=Object.assign({},G.wxEarly);for(const d of l)r[d]=DICE[{rain:'weather-rain',snow:'weather-winter',animals:'weather-animals'}[d]][rnd(6)];G.wxEarly=r;lg(`${who} we see tonight’s sky: ${l.map(d=>r[d]).join(', ')}.`,'big')}
const skyLeft=()=>(wxTab()[G.round]||[]).filter(d=>!(G.wxEarly||{})[d]);
FN.sky=fr=>xSky(fr.l,fr.who);
FN.xplan=()=>{if(has('thermometer')&&skyLeft().length)ask('team','The thermometer: which weather die do we throw now?',skyLeft().map(d=>({l:{rain:'The rain die',snow:'The winter die',animals:'The animals die'}[d],frames:[{f:'fn',k:'sky',l:[d],who:'By the thermometer'}]})),{kind:'prod'})};
// ---------- jobs ----------
const LAND8=()=>{const m=G.map.find(m=>m.tile===8&&!m.down);return m?m.id:null};
Object.assign(XSPEC,{
 beach:{on:()=>X('beach')&&LAND8()!=null&&G.beach.length,n:'Search the beach',short:'Search',icon:'shell',dice:'gather',as:'gather',tile:1,shown:()=>true,pos:LAND8,gives:()=>`Things from the wreck: ${G.beach.filter(k=>k!=='nothing').length} of ${G.beach.length} cards are good.`,
  why(){const p=LAND8();return p==null?'no beach':G.beachDay===G.round?'already searched today':dist(G.camp.pos,p)>=99?'no path to it':null},
  win(ctx){G.beachDay=G.round;shuffle(G.beach);const k=G.beach[0];lg(`On the beach: ${XBEACH[k].n.toLowerCase()}.`,k==='nothing'?'':'good');if(k==='nothing')return;G.beach.shift();
   if(k==='item')ops([['startItem']],ctx);else if(k==='rope'||k==='knife'){if(!G.inv.built[k]&&!(G.inv.pending||[]).some(q=>q.k===k))completeInv(k,null,true,true);else lg('We have one already.')}else if(k==='biscuits')gain('pfood',3,ctx);else{gain('fur',1,ctx);ops([['huntAdd',1]],ctx)}},
  worth:()=>G.beach.some(k=>k!=='nothing')?2.5+(G.round<4?1:0):0},
 trail:{on:()=>X('trail')&&G.scen==='volcano'&&G.round<=3&&(G.trail||[]).length<3,n:'Climb the volcano',short:'Climb',icon:'peak',dice:'explore',as:'explore',crater:1,tile:1,shown:()=>true,pos:()=>SCENARIOS.volcano.crater,gives:()=>'One reward: 2 mystery cards, weapon +2, or 2 starting items. Each only once.',
  why(){return dist(G.camp.pos,SCENARIOS.volcano.crater)>=99?'no path to it':null},
  win(ctx){const g=G.trail||[],o=[['cards','2 mystery cards, 1 treasure',[['mystery',{treasure:1,draw:2}]]],['weapon','Weapon +2',[['weapon',2]]],['items','2 starting items',[['startItem'],['startItem']]]].filter(x=>!g.includes(x[0]));ask(ctx.actor>=0?ctx.actor:'team','On the volcano: what do we take?',o.map(x=>({l:x[1],frames:[{f:'fn',k:'trailGet',g:x[0],ops:x[2],ctx}],ops:undefined})),{kind:'first'})},worth:()=>5},
 dig:{on:()=>G.plan.digAt!=null,n:'Dig by the totem',short:'Dig',icon:'dot',dice:'gather',as:'gather',tile:1,shown:()=>true,pos:()=>G.plan.digAt!=null?G.plan.digAt:null,gives:()=>'1 mystery card: a trap or a treasure.',why(){return dist(G.camp.pos,G.plan.digAt)>=99?'no path to it':null},done(){G.map[G.plan.digAt].dug=1},
  win(ctx){const k=G.mys.deck.shift();if(!k)return;if(CARD[k].type==='creature'){lg(`Mystery: ${cname(k)}. It does not count here.`);G.mys.disc.push(k);return}lg(`Mystery: ${cname(k)} (${CARD[k].type}).`,CARD[k].type==='treasure'?'good':'bad');beat('mystery',{card:k});FN.mysDo({card:k,ctx1:ctx})},worth:()=>4}});
FN.trailGet=fr=>{(G.trail=G.trail||[]).push(fr.g);ops(fr.ops,fr.ctx)};
SPECS=()=>{const s=SC().specials||{};if(G&&G.dark){const o={};for(const k in XSPEC)if(XSPEC[k].dark&&XSPEC[k].on())o[k]=XSPEC[k];return Object.assign(o,s)}if(!G||!G.x)return s;const o={};for(const k in XSPEC)if(XSPEC[k].dark)continue;else if(k==='chart'?G.map.some(m=>m.chart):XSPEC[k].on())o[k]=XSPEC[k];return Object.keys(o).length?Object.assign(o,s):s};
// rivers on the way: the Sailor's current counts for the first job that uses it
const riverWay=p=>{const best={[G.camp.pos]:0},q=[G.camp.pos];while(q.length){q.sort((a,b)=>best[a]-best[b]);const a=q.shift();if(a===p)return best[a];if(a!==G.camp.pos&&!tileAt(a))continue;const c=a===G.camp.pos||tileAt(a).terr==='river'?0:1;for(const b of MAP[a].adj)if(best[b]==null||best[b]>best[a]+c){best[b]=best[a]+c;q.push(b)}}return 0};
function riverSave(a){if(!G.plan.river||!['gather','explore'].includes(a.type))return 0;const at=x=>x.type==='gather'?x.tgt.pos:x.tgt,gain1=x=>way(at(x))-riverWay(at(x));if(gain1(a)<1)return 0;for(const b of G.plan.acts){if(b===a||b.id===a.id)break;if(['gather','explore'].includes(b.type)&&gain1(b)>0)return 0}return gain1(a)}
// after a gather job: herbs from the plains, birds for the pen
function xGathered(a,s,n,ctx){if(!X('garden'))return;const t=tileAt(a.tgt.pos);if(t.terr==='plains'&&!G.herb){G.herb=1;lg('We plant herbs from the plains in our camp.','good')}
 if(s.s==='parrot'&&!s.tok&&G.pen<2)ask(ctx.actor>=0?ctx.actor:'team',`The birds: eat them or keep them? The pen holds ${G.pen} of 2.`,[{l:`Take ${n} food`,frames:[]},{l:'Into the pen',d:G.pen?'From tomorrow on: 1 food every morning.':'With one more catch: 1 food every morning.',frames:[{f:'fn',k:'penPut',n}]}],{kind:'pen'})}
FN.penPut=fr=>{G.fut.food=Math.max(0,G.fut.food-fr.n);G.pen++;lg(`The pen holds ${G.pen} of 2 birds.`,'good')};
// new land: who waited for it
function xLand(t,pos,first,ctx){if(first)G.firstLand=pos;
 for(const c of living()){if(c.sec==='totem'&&t.totem){secEnd(c,'a totem, just as remembered');(G.tonight=G.tonight||[]).push({c:c.i,g:'treasure'})}if(c.sec==='tools'&&t.terr==='mountains'){secEnd(c,'the mountains are found');(G.tonight=G.tonight||[]).push({c:c.i,g:'item'})}}}
function xBook(){for(const c of living())if(c.sec==='friend'){secEnd(c,'only his remains');if(c.det)lg(`${c.nm} loses all ${c.det} determination.`,'bad');c.det=0}}
function xNight(){for(const g of G.tonight||[])ops(g.g==='item'?[['startItem']]:[['mystery',{treasure:1,draw:1}]],{actor:g.c});G.tonight=[]}
// supper: who eats more
function xSupper(){for(const c of inCamp())if(tr(c,'bull')&&food()>0){pay('food',1,[],true);lg(`${c.nm} eats a second portion.`);if(c.sec==='dizzy')secEnd(c,'a full stomach')}}
// the Pessimist gives up the second job and does the failed first one again
FN.again1=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id),b=G.plan.acts.find(x=>x.id===fr.b);b.done=true;b.off=1;a.done=false;P(fr.c).again=1;lg(`${P(fr.c).nm}: “I knew it.” Once more: ${actLabel(a)}.`,'big');push({f:'fn',k:'resolve',id:a.id})};
function xFailed(a,c){if(!tr(c,'pessimist')||c.again)return;const l=G.plan.acts.filter(x=>x.pw.map(pawnInfo).some(p=>p&&p.c===c.i)),b=l.find(x=>x!==a&&!x.done&&actLeader(x)===c.i);if(!b||l.some(x=>x!==a&&x.done))return;
 push({f:'fn',k:'askAgain',id:a.id,b:b.id,c:c.i})}
FN.askAgain=fr=>{const a=G.plan.acts.find(x=>x.id===fr.id),b=G.plan.acts.find(x=>x.id===fr.b);ask(fr.c,`${actLabel(a)} failed. Do it again in place of “${actLabel(b)}”?`,[{l:'No, go on',frames:[]},{l:'Do it again',frames:[{f:'fn',k:'again1',id:fr.id,b:fr.b,c:fr.c}]}],{kind:'first',force:1})};
// ---------- skills of the Gamer, the Sailor and Old Bones ----------
Object.assign(FN,{digPick:fr=>{G.plan.digAt=fr.p;lg(`Today we can dig on place ${fr.p+1}.`,'good')}});
const digLands=()=>G.map.filter(m=>tileAt(m.id)&&(tileAt(m.id).totem||m.tiny)&&!m.dug&&dist(G.camp.pos,m.id)<99).map(m=>m.id);
const XSKILL={noob:{why:()=>G.plan.noob?'already active':null,use(){G.plan.noob=1;lg('An extra pawn for a build or gather action this round.','good')}},
 nerd:{why:()=>G.mys.deck.length?null:'no mystery cards left',use(c){let got=0;for(let i=0;i<2;i++){const k=G.mys.deck.shift();if(!k)break;lg(`Mystery: ${cname(k)} (${CARD[k].type})${CARD[k].type==='treasure'&&!got?'':'. Thrown away'}.`,CARD[k].type==='treasure'?'good':'');if(CARD[k].type==='treasure'&&!got){got=1;takeMys(k,{actor:c.i,card:k})}else G.mys.disc.push(k)}}},
 currents:{why:()=>G.plan.river?'already active':G.map.some(m=>tileAt(m.id)&&tileAt(m.id).terr==='river'&&m.id!==G.camp.pos)?null:'no river on the island yet',use(){G.plan.river=1;lg('Rivers cost no pawn on the way, for one job today.','good')}},
 dig:{why:()=>G.plan.digAt!=null?'already active':digLands().length?null:'no land with a fresh totem',use(c){ask(c.i,'Where do we dig?',digLands().map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,frames:[{f:'fn',k:'digPick',p}]})),{kind:'heal'})}},
 salted:{why:()=>G.res.food-(G.phase==='plan'?committed().food:0)<1?'needs 1 spare food':null,use(){G.res.food--;gain('pfood',1,{})}},
 elder:{why(){const c=trOf('elder');return !c||!c.trN?'used up':skyLeft().length?null:'no weather dice left today'},use(c){c.trN--;xSky(skyLeft(),'Old bones feel it:')}}};
const XSKILL_AI=[['nerd',c=>c.det>=6],['noob',c=>c.det>=5],['salted',c=>c.det>=6&&G.res.food-eatersNeed()>=1&&!has('cellar')]];
