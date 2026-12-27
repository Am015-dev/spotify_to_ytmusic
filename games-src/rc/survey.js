// ---------- the Survey Ship (box x1): the first of its linked islands. Rules: EXPANSION-RULES.md, x1, "Campaign" and "Scenario 1". Names and words ours ----------
// OURS, not from the box (its page is not public): the goal (16 points, the lowest row of the published table that is not a defeat) and the job signs of the Naturalist's 6 morning cards.
// drawn by code until a painted picture is there: three collection chests on the beach
const CHESTS='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><path fill="#bfe0da" d="M0 0h320v240H0z"/><path fill="#5fb7bf" d="M0 78q40-14 80 0t80 0 80 0 80 0v60H0z"/><path fill="#ecd6a0" d="M0 120q80-26 170-12t150-6v138H0z"/><path fill="#d9bd7c" d="M0 206q160-30 320 4v30H0z"/>'+[[36,96,1],[176,88,1],[98,128,1.25]].map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(${q[2]})" stroke="#43342a" stroke-width="4" stroke-linejoin="round"><path fill="#a5743f" d="M4 34h96v40H4z"/><path fill="#c08a4e" d="M4 34Q4 6 28 6h48q24 0 24 28z"/><path fill="none" d="M26 7v67M78 7v67"/><path fill="#e0b04a" d="M44 27h16v18H44z"/></g>`).join('')+'<g stroke="#43342a" stroke-width="3"><path fill="none" stroke="#3f7f3c" stroke-width="5" d="M262 176v-44"/><path fill="#5c9a52" d="M262 160q-26-2-28-20 24 0 28 20zM262 150q24-4 26-22-24 2-26 22z"/><circle cx="262" cy="122" r="13" fill="#d98aa5"/><circle cx="262" cy="122" r="5" fill="#f4d36a"/></g></svg>');
SCENARIOS.survey1={ref:'scen-s1',box:'survey',n:'Ten Days of Collecting',no:'S1',pic:CHESTS,rounds:10,spaces:ISLE10,start:8,startTile:8,out:[],goalPts:16,
 x:'The survey ship leaves us and a Naturalist on an island for ten days. Bring back what nobody has seen: plants and rare animals are 5 points each, a set of three collection chests 4, a fossil 1. With at least 3 of these 4 kinds and 16 points on the evening of day 10 we win. If one of us dies, the Naturalist too, all lose.',
 goal1:'By the evening of day 10 collect 16 points and at least 3 of 4 kinds: plants and rare animals 5 each, chest sets 4, fossils 1.',more:'Plants grow where we find totems, and we need the Pot. Rare animals live where we see animal signs: they need an empty cage. Fossils lie in hills and mountains.',
 wx:Object.fromEntries([5,6,7,8,9,10].map(d=>[d,d<8?['rain']:['rain','animals']])),
 finds:[{n:'Soft Pelt',x:'1 fur.',ops:[['res','fur',1]]},{n:'Sharp Flint',x:'Weapon +1.',ops:[['weapon',1]]},{n:'Oiled Cloth',x:'In the evening: ignore 1 rain cloud.',hold:'skipRain'},{n:'Dry Branches',x:'2 wood.',ops:[['res','wood',2]]}],
 invs:{chests:{n:'Collection Chests',kind:'scen',r:{wood:3},x:'Three chests. Put them on a wood, a fishing and a bird spot: each card with the book sign then fills a set, 4 points.'},cage:{n:'Cages',kind:'scen',it:['rope'],r:{wood:2},multi:1,x:'Two cages for rare animals. We can make more, but never have more than 4 empty ones.'}},book:'chests',totem:'plants'};
CHARS.naturalist={n:'Naturalist',npc:1,die:9,arrows:[4],inv:null,skills:[
 {k:'comfort',n:'A Calm Word',c:3,x:'Cover one morale mark of anybody until the end.'},{k:'knows',n:'I Know This Animal',c:2,x:'In a fight during the day: the animal is 1 weaker.'}]};   // npc here only keeps him out of the set-up; in the game he is a castaway with 1 pawn
PLANSKILLS.push('comfort');
XSKILL.comfort={why:()=>living().some(c=>CHARS[c.k].arrows.some(a=>a>c.w&&!c.cov.includes(a)))?null:'every morale mark is covered',use(){ops([['coverArrows',1]],{})}};
const natC=()=>G.chars.find(c=>c.nat&&!c.dead);
XBOOST.knows={plus:1,l:()=>'The Naturalist knows this animal (1 weaker, 2 determination)',ok:()=>{const n=natC();return !!n&&G.phase==='act'&&!n.out&&!n.used.knows&&!n.noSkills&&n.det>=2},use(){const n=natC();n.used.knows=1;n.det-=2}};
// ---------- cards: 7 plants, 6 mornings of the Naturalist ----------
const pcard=(k,n,ev,th,pw,req,rw,te)=>({k,n,icon:'explore',ev,th:{n:th,pw,req,rw},te});
const PLANTS=[
 pcard('p_thorn','Knife Cactus',[['wound','actor',3]],'Clean the Cuts',1,{items:['medicine']},[['det','actor',1]],[['wound','all',1]]),
 pcard('p_moon','Moonflower',[['nightOut',[]]],'Bring It Home',1,{},[['det','actor',1]],[['wildTonight']]),
 pcard('p_corpse','Rotting Lily',[['morale',-2]],'Air the Camp',1,{},[['det','actor',1]],[['discardInv',2]]),
 pcard('p_sleep','Sleeping Orchid',[['ldetAll','actor']],'Wake Everybody',2,{items:['medicine']},[['det','all',1]],[['ldet','all',1]]),
 pcard('p_pitcher','Hungry Pitcher',[['feedPlant',1]],'Feed It',1,{res:{food:1}},[['det','actor',1]],[['plantHungry']]),
 pcard('p_choke','Choking Vine',[['exhaustLand']],'Tear Out the Roots',1,{items:['shovel']},[['det','actor',1]],[['exhaustOurs']]),
 pcard('p_acid','Rust Moss',[['weapon',-2]],'Dry It Over the Fire',1,{},[['det','actor',1]],[['finderReroll']])];
const nat=l=>['nat',l];
const NATEV=[
 {k:'n_lost',icon:'book',n:'Where Is the Naturalist?',ev:[['natOff']],th:{n:'Go and Look',pw:1,rw:[['ldet','actor',1],['morale',-1]]},te:[['natOff']]},
 {k:'n_hurt',icon:'book',n:'A Fall in the Rocks',ev:[nat([['wound','actor',2]])],th:{n:'Carry Him Down',pw:1,rw:[nat([['ldet','actor',1]])]},te:[nat([['wound','actor',2]])]},
 {k:'n_sulk',icon:'book',n:'A Lost Notebook',ev:[nat([['noSkills','actor']])],th:{n:'Search for It',pw:1,rw:[['det','actor',1]]},te:[['morale',-1],['ldet','all',1]]},
 {k:'n_fever',icon:'book',n:'Swamp Fever',ev:[nat([['onlyActs','actor',['rest']]])],th:{n:'A Bitter Drink',pw:1,req:{items:['medicine']},rw:[['det','actor',1]]},te:[nat([['wound','actor',2]])]},
 {k:'n_hungry',icon:'book',n:'A Big Appetite',ev:[['natEats']],th:{n:'A Fire Against Flies',pw:1,req:{res:{wood:1}},rw:[['det','actor',1]]},te:[['wound','all',1]]},
 {k:'n_flood',icon:'book',n:'The Collection Gets Wet',ev:[['findLost']],th:{n:'Dig in the Mud',pw:1,rw:[['ldet','actor',1],['fossil']]},te:[nat([['ldet','actor',2]])]}];
for(const c of PLANTS.concat(NATEV))CARD[c.k]=c;
const HAUL={plants:['plant','plants',5,6],beasts:['rare animal','rare animals',5,6],sets:['chest set','chest sets',4,5],fossils:['fossil','fossils',1,9]};
const haulLoses=k=>{G.sc[k]--;lg(`We lose 1 ${HAUL[k][0]} of our collection.`,'bad')};
const haulAdd=k=>{if(typeof G.sc[k]!=='number'){if(G.haul)G.haul[k]=(G.haul[k]||0)+1;lg(`1 ${HAUL[k][0]} for our collection.`,'good');return}if(G.sc[k]>=HAUL[k][3]){lg(`We have ${HAUL[k][3]} ${HAUL[k][1]} already: more do not count.`);return}G.sc[k]++;lg(`${cap(HAUL[k][0])} number ${G.sc[k]}: we have ${(SC().points||haulPts)()} points.`,'big');fx('build')};
const haulPts=g=>{const s=(g||G).sc;return Object.keys(HAUL).reduce((n,k)=>n+s[k]*HAUL[k][2],0)};
Object.assign(XOP,{
 nat:([,l])=>{const n=natC();if(n)ops(l,{actor:n.i})},
 natOff:()=>{const n=natC();if(!n)return;n.idle=G.phase==='act'?G.round+1:G.round;lg('The Naturalist does no job today.','bad')},
 natEats:()=>{G.sc.eat2=1;lg('Tonight the Naturalist needs 1 more food, or loses 2 life.','bad')},
 wildTonight:()=>{G.sc.wild=1;lg('Somebody must watch it tonight: the first castaway sleeps in the wild.','bad')},
 plantHungry:()=>{G.sc.hungry=1;lg('After the next production the plant wants 2 food.','bad')},
 feedPlant:([,n])=>{const no={l:'Let the plant die',frames:[{f:'fn',k:'haulGone',h:'plants'}]};if(food()<n){if(G.sc.plants)haulLoses('plants');return}ask('team',`The plant is hungry. Give it ${n} food?`,[{l:`Give ${n} food`,frames:[{f:'fn',k:'plantFed',n}]},no],{kind:'first'})},
 exhaustLand:(op,ctx)=>{const t=ctx.pos!=null&&tileAt(ctx.pos);if(!t)return;t.src.forEach((s,i)=>{G.map[ctx.pos].exh[i]=G.map[ctx.pos].exh[i]||1});lg('The vine has choked everything on that land: its spots are used up.','bad')},
 finderReroll:()=>{const c=P(G.sc.finder);if(c&&!c.dead){c.rr=1;lg(`${c.nm} itches: from now on a good throw must be thrown again.`,'bad')}},
 findLost:()=>{const l=Object.keys(HAUL).filter(k=>typeof G.sc[k]==='number'&&G.sc[k]);ask('team','What do we lose of our collection?',l.sort((a,b)=>HAUL[a][2]-HAUL[b][2]).map(k=>({l:`1 ${HAUL[k][0]} (${pts(HAUL[k][2])})`,frames:[{f:'fn',k:'haulGone',h:k}]})),{kind:'first'})},
 fossil:()=>haulAdd('fossils')});
const pts=n=>`${n} point${n===1?'':'s'}`;
FN.haulGone=fr=>{if(G.sc[fr.h])haulLoses(fr.h)};FN.plantFed=fr=>{pay('food',fr.n,[],true);lg('The plant is fed.','good')};
Object.assign(XVAL,{nat:-1.5,natOff:-1.5,natEats:-1.2,wildTonight:-4,plantHungry:-2.5,feedPlant:-1.2,exhaustLand:-1,finderReroll:-2,findLost:-2,fossil:2});
Object.assign(XTEXT,{nat:([,l])=>'for the Naturalist: '+opsText(l),natOff:()=>'the Naturalist does no job today',natEats:()=>'tonight the Naturalist needs 1 more food, or loses 2 life',wildTonight:()=>'the first castaway spends the next night in the wild',plantHungry:()=>'after the next production we give 2 food or lose a plant',feedPlant:([,n])=>`we give ${n} food or lose the plant`,
 exhaustLand:()=>'every spot of that land is used up',finderReroll:()=>'whoever found it must throw every good throw again until the end',findLost:()=>'if we have a find for the ship, we lose 1',fossil:()=>'we get 1 fossil'});
// ---------- jobs ----------
// the computer first cares for food and a shelter, then for the collection
const calm=v=>v*(hasShelter()||G.round<2?1:.45)*(food()>=eatersNeed()?1:.5);
const hereJob=p=>dist(G.camp.pos,p)>=99?'no path to it':null;
const rareSpec=p=>({n:'Catch a rare animal',short:'Rare',icon:'bag',as:'hunt',soft:1,dice:null,tile:1,get need(){return 2+way(p)},pos:()=>p,shown:()=>G.sc.rare.includes(p),why(){return !this.shown()?'no rare animal here':G.sc.cages<=G.plan.acts.filter(a=>a.type==='special'&&/^r\d/.test(a.tgt)&&a.tgt!=='r'+p).length?'needs an empty cage':hereJob(p)},
 gives:()=>`5 points. We fight it first, and nobody knows how strong it is. Our weapon: ${G.weapon}. No food, no fur.`,worth:()=>G.sc.beasts>=6?0:G.weapon<2?.3:calm(5+Math.min(5,G.weapon)*2+(G.round>7?3:0)),
 win(ctx){const k=takeBeast('beast');if(!k){lg('The animal has gone.','bad');return}G.sc.rare.splice(G.sc.rare.indexOf(p),1);G.sc.cages--;push({f:'fn',k:'fight',beast:{n:BEAST[k].n,k:undefined,str:BEAST[k].str,wl:BEAST[k].wl,pal:BEAST[k].pal},who:ctx.actor,ctx},{f:'fn',k:'caught',b:k})}});
FN.caught=fr=>{lg(`We catch ${an(BEAST[fr.b].n.toLowerCase())}.`,'good');haulAdd('beasts')};
const fossilSpec=p=>({n:'Look for fossils',short:'Fossils',icon:'dot',as:'gather',dice:'gather',tile:1,pos:()=>p,shown:()=>!!tileAt(p)&&['hills','mountains'].includes(tileAt(p).terr),why(){return !this.shown()?'no fossils here':G.sc.fossils>=9?'we have them all':hereJob(p)},gives:()=>'1 fossil: 1 point.',worth:()=>calm(G.round>7||haulPts()>10||!G.sc.fossils?5:2.4),win(){haulAdd('fossils')}});
const plantFind=p=>({n:'Find the plant',short:'Plant',icon:'plant',as:'explore',dice:'explore',tile:1,pos:()=>p,shown:()=>G.sc.beds.includes(p),why(){return !this.shown()?'no plant place here':!has('pot')?'needs the Pot':!G.sc.pdeck.length?'we have them all':hereJob(p)},gives:()=>'A rare plant: 5 points. Each one brings its own trouble.',worth:()=>calm(living().some(c=>lifeN(c)<5)?6:13),
 win(ctx){const k=G.sc.pdeck.shift();if(!k)return;G.sc.beds.splice(G.sc.beds.indexOf(p),1);beat('hstory',{card:k});lg(`A rare plant: ${cname(k)}.`,'big');haulAdd('plants');if(k==='p_acid')G.sc.finder=ctx.actor;push({f:'ops',ops:CARD[k].ev,ctx:Object.assign({},ctx,{card:k,half:'ev',pos:p})},{f:'fn',k:'placeThreat',card:k})}});
const kindsIn=()=>new Set(G.map.flatMap(m=>Object.keys(m.box||{}).map(i=>tileAt(m.id)&&tileAt(m.id).src[i])).filter(Boolean));
const chestAt=pw=>G.map.filter(m=>tileAt(m.id)&&!m.fog&&dist(G.camp.pos,m.id)<99&&way(m.id)<pw).flatMap(m=>srcs(m.id).filter(s=>!s.ex&&!s.tok).map(s=>({p:m.id,i:s.i,s:s.s})));
const JOBS1={
 chest:{n:'Put down chests',short:'Chests',icon:'bag',as:'chest',dice:null,need:1,max:()=>3,shown:()=>G.sc.chests>0,why(){return !has('chests')?'needs the Collection Chests':G.sc.chests<1?'all chests stand':chestAt(3).length?null:'no free spot'},gives:()=>'Up to 2 chests on a wood, a fishing or a bird spot. That spot gives nothing any more. With all three kinds, each book sign fills a set: 4 points. One more pawn for each land on the way.',worth:()=>calm(10),
  win(ctx){const a=G.plan.acts.find(x=>x.id===ctx.act);push({f:'fn',k:'chestPut',n:Math.min(2,G.sc.chests),pw:a?a.pw.length:1,who:ctx.actor})}},
 mend:{n:'Let the land recover',short:'Recover',icon:'plant',as:'mend',dice:null,need:1,shown:()=>natC()&&tired().length>0,why(){const n=natC();return !n?'nobody here can do this':n.det<2?'the Naturalist needs 2 determination':tired().length?null:'no used-up spot next to our camp'},leadWhy:c=>c!=='fri'&&c.nat?null:'only the Naturalist can do this',gives:()=>'In the evening one used-up spot next to our camp can be used again. Costs the Naturalist 2 determination.',worth:()=>2.5,win(){const n=natC();if(!n||n.det<2)return;n.det-=2;G.sc.mend=1}}};
const tired=()=>MAP[G.camp.pos].adj.filter(p=>tileAt(p)).flatMap(p=>Object.keys(G.map[p].exh).map(i=>({p,i})));
FN.chestPut=fr=>{const o=chestAt(fr.pw),got=kindsIn();if(fr.n<1||!o.length)return;o.sort((a,b)=>got.has(a.s)-got.has(b.s)||way(b.p)-way(a.p));ask(fr.who>=0?fr.who:'team','Which spot gets a chest?',o.map(x=>({l:`${{wood:'Wood',fish:'Fish',parrot:'Birds'}[x.s]} at place ${x.p+1}${got.has(x.s)?' (we have this kind)':''}`,frames:[{f:'fn',k:'chestOn',p:x.p,i:x.i},Object.assign({},fr,{n:fr.n-1})]})).concat([{l:'No more chests today',frames:[]}]),{kind:'heal'})};
FN.chestOn=fr=>{(G.map[fr.p].box=G.map[fr.p].box||{})[fr.i]=1;G.sc.chests--;lg(`A chest stands on place ${fr.p+1}. ${kindsIn().size===3?'All three kinds are covered: book signs now fill sets.':`We cover ${kindsIn().size} of 3 kinds.`}`,'good')};
FN.mended=fr=>{delete G.map[fr.p].exh[fr.i];lg('A used-up spot recovers.','good')};
function addNat(){const c={i:G.chars.length,k:'naturalist',nm:'Naturalist',nat:1,w:0,det:0,dead:false,used:{},sp:{},cov:[],human:G.chars.some(hum),lv:'normal',pawnMinus:0,only:null,noSkills:false,out:null,rr:0,rrNext:0,pmNext:0};G.chars.push(c);return c}
function natDeck(){
  const n=G.ev.deck.filter(k=>CARD[k].icon==='book').length,pool=shuffle(EVENTS.concat(XEVENTS.filter(e=>X(e.x)),NATEV).filter(e=>e.icon==='book').flatMap(e=>Array(e.cp||1).fill(e.k)));   // the same number of book cards, his six among those we draw from
  G.ev.deck=shuffle(G.ev.deck.filter(k=>CARD[k].icon!=='book').concat(pool.slice(0,n)));}
function mendNight(){if(!G.sc.mend)return;G.sc.mend=0;const o=tired();ask('team','Which spot recovers?',o.map(x=>({l:`${tileAt(x.p).src[x.i]==='wood'?'Wood':'Food'} at place ${x.p+1}`,frames:[{f:'fn',k:'mended',p:x.p,i:x.i}]})),{kind:'heal'})}
const kinds1=()=>Object.keys(HAUL).filter(k=>G.sc[k]).length;
SCEN.survey1={
 setup(){addNat();natDeck();G.res.pfood+=G.np+1;
  G.sc={plants:0,beasts:0,sets:0,fossils:0,cages:0,chests:0,rare:[],beds:[],pdeck:shuffle(PLANTS.map(p=>p.k)),finder:-1}},
 points:haulPts,
 goal(){return `Points ${haulPts()}/${SCENARIOS.survey1.goalPts}, kinds ${kinds1()}/3`},
 words(){const s=G.sc;return `${haulPts()} of ${SCENARIOS.survey1.goalPts} points, ${kinds1()} of 3 kinds. Plants ${s.plants}, rare animals ${s.beasts}, chest sets ${s.sets}, fossils ${s.fossils}. Empty cages ${s.cages}.`},
 soon(){const l=SCENARIOS.survey1.goalPts-haulPts(),d=11-G.round;return `${d===1?'The last day':d+' days left'}. ${l>0?`${pts(l)} to go.`:kinds1()<3?`${3-kinds1()} more kind${kinds1()<2?'s':''} to go.`:'We have enough. Stay alive until the evening of day 10.'}${G.round<10?' On day 10 a storm comes.':' A storm comes tonight.'}`},
 places:()=>[has('chests')?'s_chest':'b_chests','b_cage','s_mend'],pics:{b_chests:CHESTS,b_cage:'art/inv-corral.webp',s_chest:CHESTS,s_mend:'media/icon-act-gather.webp'},small:{b_chests:'Chests',b_cage:'Cages',s_chest:'Put chests',s_mend:'Recover'},
 bookText:'when a wood, a fishing and a bird spot are under chests, we fill a set: 4 points',book(){if(kindsIn().size===3)haulAdd('sets');else lg('The chests are not on all three kinds of spots: nothing for the collection.')},
 roundStart(){if(G.round===10){G.wx.storm=1;lg('The sky turns black: a storm comes tonight.','bad')}},
 invWhy(k){return k==='cage'&&G.sc.cages>=4?'four empty cages are enough':null},
 made(k){if(k==='chests')G.sc.chests=3},built(k){if(k==='cage'){G.sc.cages=Math.min(4,G.sc.cages+2);lg(`We have ${G.sc.cages} empty cages.`,'big');fx('build')}},
 land(t,pos){if(t.beast){G.sc.rare.push(pos);lg('A rare animal lives here. With a cage we can catch it.','good')}},
 totem(pos){G.sc.beds.push(pos);lg('Strange flowers grow around the totem: a plant for our collection.','good')},
 note:p=>`${G.sc.beds.includes(p)?' A rare plant grows here.':''}${G.sc.rare.includes(p)?' A rare animal lives here.':''}${G.map[p].box?' A chest covers a spot here.':''}`,
 prod(){if(G.sc.hungry){G.sc.hungry=0;if(G.sc.plants)ops([['feedPlant',2]],{})}},
 afterActions(){if(G.sc.wild){G.sc.wild=0;const c=firstC();if(!c.out&&!c.dead){c.out={after:[],pos:null,box:{}};lg(`${c.nm} spends the night in the wild.`,'bad')}}
  mendNight()},
 nightKids(){if(!G.sc.eat2)return;G.sc.eat2=0;const n=natC();if(!n||n.out)return;if(food()>0)pay('food',1,[],true);else wound(n,2,'hunger')},
 tonight(add){if(G.sc.eat2)add('nat',food()-committed().food>living().length?'ok':'bad','The Naturalist needs 1 more food tonight, or loses 2 life.',2,'food')},
 specials:Object.assign({},JOBS1,...ISLE10.map(p=>({['r'+p]:rareSpec(p),['f'+p]:fossilSpec(p),['p'+p]:plantFind(p)}))),
 invWorth:k=>({rope:5,pot:9,cage:G.sc.cages<1&&G.sc.rare.length&&G.weapon>1?12:0,chests:G.round<7?6:0})[k]||0,exploreWorth:()=>G.round<7?3:0,weaponWorth:()=>G.weapon<4?2:0,woodNeed:()=>has('rope')&&G.sc.rare.length&&!G.sc.cages?2:0,aiMove:()=>null,
 score:g=>haulPts(g)*8+Math.min(3,Object.keys(HAUL).filter(k=>g.sc[k]).length)*15+g.sc.cages*6+(g.inv.built.pot?10:0)+(g.inv.built.rope?8:0),
 endRound(){if(G.round<10)return;const n=haulPts();if(n>=SCENARIOS.survey1.goalPts&&kinds1()>2)win(`The survey ship is back. ${n} points for the collection${n>=51?': the best haul in years':n>=31?': a fine haul':''}.`);else{G.over={win:false,why:n>=SCENARIOS.survey1.goalPts?`Only ${kinds1()} of 3 kinds in the collection. The survey is over.`:`Only ${pts(n)} for the collection. The survey is over.`};lg('The captain shakes his head: this is not enough.','bad');fx('lose')}}};
