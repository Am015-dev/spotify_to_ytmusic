// ---------- the islands of the Driftwood Box. Sheets as published, names and words ours (EXPANSION-RULES.md, x3) ----------
const noHere='not on this island';
// The Cage Thieves (10 days): catch three hurt animals in cages and bring them back to the beach
SCENARIOS.cages={ref:'scen-10',box:'isles',n:'The Cage Thieves',no:10,pic:'art/inv-corral.webp',rounds:10,spaces:ISLE10,start:8,startTile:8,out:[3,10],slowGather:1,noEv:['dryriver'],noInv:['shortcut','dam','map'],own:{explorer:'eshield'},
 x:'Thieves have caught and hurt the animals of this island. Build a cage for each of 3 animals and fetch it: 2 pawns, a fight, no food from it. Every animal we saved eats 1 food a night. Win at the end of a day when all 3 are saved and our camp stands on the beach where we began.',
 goal1:'Thieves hurt the animals here. Build cages, save 3 animals and bring them back to the beach within 10 days.',more:'A cage needs rope and 2 wood. Each saved animal eats 1 food every night. Gathering takes 1 more pawn here. New land gives 1 of each thing we see on it.',
 wx:{3:['animals'],4:['rain'],5:['animals'],6:['rain'],7:['animals'],8:['rain'],9:['animals','rain'],10:['animals','snow']},
 finds:[{n:'Bunch of Bananas',x:'1 food for every two castaways, rounded up.',ops:[['resHalf','food']]},{n:'Notched Cleaver',x:'Weapon +2.',ops:[['weapon',2]]},{n:'Bright Lantern',x:'A one-time extra pawn for a build action.',ops:[['keepPawn','build',1]]},{n:'Carrying Straps',x:'With a third pawn we fetch a hurt animal without a fight.',hold:'grab'}],
 invs:{rod:{n:'Fishing Rod',kind:'scen',t:'mountains',it:['rope'],r:{wood:1},x:'Every morning: throw the gather die. A good throw gives 2 food.'},cage:{n:'Cage',kind:'scen',it:['rope'],r:{wood:2},multi:1,x:'For one hurt animal. Three can be built.'}},book:'morale',totem:'cages'};
INVENTIONS.eshield={n:'Shield',kind:'personal',owner:'explorer',it:['rope'],r:{wood:1},x:'An extra pawn for hunting, every round.'};
// The Clock and the Crocodile (6 days)
SCENARIOS.cove={ref:'scen-j1',box:'isles',n:'The Clock and the Crocodile',no:'Extra',pic:'art/inv-spear.webp',rounds:6,spaces:ISLE10,start:11,startTile:2,out:[3,8],normals:0,noOwn:1,gather2:1,noThreat:1,noTidyDet:1,noItems:1,
 x:'A boy and his friends need help against a pirate captain. By the end of day 6: explore a way to the pirate bay, lure the crocodile there, make a spear for each of us (Friday too), and have 2 determination each. Nobody can use skills, but each gather job gives 2.',
 goal1:'Help the lost children: in 6 days find the way to the pirate bay, lure the crocodile there, make a spear for each of us and keep 2 determination each.',more:'We win only at the end of day 6, with all four things done. Each gather job gives 2. Threats of cards never strike here.',
 wx:{2:['animals'],3:['animals'],4:['animals'],5:['animals'],6:['animals']},
 finds:[{n:'A Dropped Chest',x:'1 wood, and palisade +1.',ops:[['res','wood',1],['pal',1,'shelter']]},{n:'The Captain’s Hook',x:'Weapon +2.',ops:[['weapon',2]]},{n:'Magic Hourglass',x:'A one-time extra pawn for an explore action.',ops:[['keepPawn','explore',1]]},{n:'Torn Pirate Flag',x:'2 determination.',ops:[['det','choose',2]]}],
 invs:{pike:{n:'Spear',kind:'scen',t:'hills',r:{wood:1},multi:1,x:'Weapon +2. One for each of us.'}},book:'none',totem:'cove'};
// Yesterday and Today (10 days): odd days in the past, even days in the present
SCENARIOS.clocks={ref:'scen-11',box:'isles',n:'Yesterday and Today',no:11,pic:'art/item-bottle.webp',rounds:10,spaces:ISLE10,start:8,startTile:8,out:[],
 x:'A snake has bitten us all. The cure needs 4 plants, and 2 of them died out long ago. A broken time machine throws us about: odd days are the past, even days are today. Plants 1 and 3 grow in the past, 2 and 4 today. With all four, mix the cure on a day in the present and live until night. After each day in the present the poison takes 1 life from everyone.',
 goal1:'We are poisoned, and time jumps: odd days are the past, even days are today. Find 2 plants in each time and mix the cure within 10 days.',more:'Plants grow where we find totems: the first two found in the past, and the first two found today. A plant can only be gathered in its own time.',
 wx:Object.fromEntries([1,2,3,4,5,6,7,8,9,10].map(d=>[d,[d%2?'animals':'rain']])),
 finds:[{n:'Dry Cave',x:'1 fur.',ops:[['res','fur',1]]},{n:'Stack of Logs',x:'2 wood.',ops:[['res','wood',2]]},{n:'A Rush of Energy',x:'A one-time extra pawn for a build action.',ops:[['keepPawn','build',1]]},{n:'Very Old Maps',x:'Draw mystery cards until a treasure, and take it.',ops:[['mystery',{treasure:1,until:1}]]},
  {n:'Tin of Cookies',x:'1 non-perishable food.',ops:[['res','pfood',1]]},{n:'First Aid Box',x:'Heal 1 wound.',ops:[['heal','choose',1]]},{n:'Energy Drink',x:'A one-time extra pawn for a build action.',ops:[['keepPawn','build',1]]},{n:'Pocket Navigator',x:'2 determination.',ops:[['det','choose',2]]}],
 invs:{},book:'poison',totem:'clocks'};
for(const i of [5,6,7,8])DISCS['sc'+i]={n:'Scenario find',cp:0,sc:i-1,x:''};
Object.assign(XOP,{resHalf:([,r],ctx)=>gain(r,Math.ceil(G.np/2),ctx)});
Object.assign(XTEXT,{resHalf:([,r])=>`we get 1 ${r} for every two of us`});
const boxWin=(t)=>win(t);
SCEN.cages={
 setup(){G.map[9].down=G.map[10].down='wild';const l=shuffle(BEASTS.filter(b=>b.str===(SCENARIOS.cages.hurtStr||4)).map(b=>b.k)).slice(0,3);G.beast=G.beast.filter(k=>!l.includes(k));G.sc={totemN:0,cages:0,made:0,hurt:l,saved:[],kids:0};if(SCENARIOS.cages.own&&G.chars.some(c=>c.k==='explorer')){for(const p of ['board','deck'])G.inv[p]=G.inv[p].filter(k=>k!=='shield')}},
 goal(){return `Animals saved ${G.sc.saved.length}/3. Cages ready ${G.sc.cages}`},
 words(){return `Animals saved: ${G.sc.saved.length} of 3. Empty cages: ${G.sc.cages}. Camp on the beach: ${campTile()&&campTile().no===8?'yes':'no'}.`},
 soon(){const l=3-G.sc.saved.length;return l?`${l} animal${l>1?'s':''} to save, ${11-G.round} day${G.round<10?'s':''} left. ${G.sc.cages?'A cage is ready.':'We need a cage: rope and 2 wood.'}`:campTile().no===8?'All are saved. Live until the end of this day.':'All are saved. Now move the camp back to the beach.'},
 moveWhy:'All animals are saved. Move towards the beach?',places:()=>['b_cage','s_save'],pics:{b_cage:'art/inv-corral.webp',s_save:'art/beast-goats.webp'},small:{b_cage:'Cage',s_save:'Save an animal'},kidsN:'saved animals',
 bookText:'the thieves were here: morale goes down by 1',book(){lg('Fresh traces of blood: the thieves were here.','bad');morale(-1)},
 invWhy(k){return k==='shortcut'?noHere:k==='cage'&&G.sc.made>=3?'three cages are enough':null},
 built(k){if(k==='cage'){G.sc.cages++;G.sc.made++;lg(`A cage is ready (${G.sc.made} of 3).`,'big');fx('build')}},
 prod(){if(has('rod')){const s=DICE['gather-success'][rnd(6)]==='success';if(s)G.res.food+=2;lg(s?'The fishing rod: +2 food.':'The fishing rod: nothing bites.',s?'good':'')}},
 land(t,pos,ctx){for(const s of t.src)gain(s==='wood'?'wood':'food',1,ctx)},
 totem(pos,ctx){const n=++G.sc.totemN;if(n===1){lg('A pit of the thieves!','bad');ops([['nightOut',[]]],ctx)}else if(n===2){lg('A trap of the thieves!','bad');ops([['mystery',{trap:1,draw:1}],['wound','actor',1]],ctx)}
  else if(n===3){lg('A hurt animal does not know that we want to help.','bad');ops([['fight',{str:3,n:'the hurt animal'}]],ctx)}else if(n===4){lg('A dead thief. He carries a knife.','bad');if(!G.inv.built.knife&&!(G.inv.pending||[]).some(q=>q.k==='knife'))completeInv('knife',null,true,!!ctx.fut);morale(-1)}},
 specials:{save:{n:'Save an animal',as:'hunt',soft:1,dice:null,need:2,max:()=>heldAt('grab')>=0?3:2,why(){return !G.sc.hurt.length?'all three are saved':G.sc.cages<1?'needs an empty cage':null},gives:()=>`A hurt animal, strength ${(SCENARIOS.cages.hurtStr||4)+(G.sc.sore?1:0)}, against our weapon ${G.weapon}. No food from it. It eats 1 food every night.${heldAt('grab')>=0?' With 3 pawns there is no fight.':''}`,
  worth:()=>{const l=3-G.sc.saved.length,d=11-G.round;return l>d?1:l===d?30:food()>=G.np+G.sc.saved.length+3||d<=l+1?14:.5},win(ctx){const a=G.plan.acts.find(x=>x.id===ctx.act),k=G.sc.hurt.shift(),B=BEAST[k];G.sc.cages--;G.sc.saved.push(k);const so=G.sc.sore?1:0;G.sc.sore=0;G.sc.kids=G.sc.saved.length;lg(`We save ${an(B.n.toLowerCase())} (${G.sc.saved.length} of 3).`,'big');if(a&&a.pw.length>=3&&useHeld('grab'))return;push({f:'fn',k:'fight',beast:{n:B.n,str:B.str+so,wl:B.wl},who:ctx.actor,ctx})}}},
 nightKids(){const n=G.sc.saved.length;if(!n)return;if(food()<n){G.over={win:false,why:'A saved animal starved.'};lg('There is not enough food for the animals we saved.','bad');fx('lose');return}pay('food',n,[],true);lg(`The saved animals eat (${n} food).`)},
 mustMove(){return !G.sc.hurt.length&&campTile().no!==8},
 aiMove(){const b=G.map.find(m=>m.tile===8).id;if(G.camp.pos===b)return null;if(G.sc.hurt.length&&!(G.round>=9))return null;return MAP[G.camp.pos].adj.filter(campCan).sort((x,y)=>dist(x,b)-dist(y,b))[0]},
 invWorth:k=>({rope:10,cage:G.sc.cages<1&&G.sc.made<3?16:G.sc.made<3?6:0,rod:3})[k]||0,weaponWorth:()=>G.weapon<4?2:0,woodNeed:()=>has('rope')&&G.sc.made<3?2:0,
 score:g=>{const n=g.sc.saved.length,d=10-g.round;return n*(n+d<5||g.res.food+g.res.pfood>=g.np+n?55:15)+g.sc.cages*30+(g.inv.built.rope?12:0)+Math.min(4,g.weapon)*3},
 endRound(){if(G.sc.saved.length>=3&&campTile().no===8)boxWin('Three cages stand on the beach, and three animals look for the ship with us.')}};
const coveDet=()=>SCENARIOS.cove.det4||2,baitN=()=>SCENARIOS.cove.bait||1;
// the computer player's map of this island: steps to the bay (place 9); land we do not know costs one step more, so it plans one way and stays on it
function toBay(g,from){const s={[from]:0},l=[from];while(l.length){l.sort((a,b)=>s[a]-s[b]);const a=l.shift();if(a===8)return s[8];for(const n of MAP[a].adj)if(ISLE10.includes(n)){const c=s[a]+(g.map[n].tile==null?2:1);if(s[n]==null||c<s[n]){s[n]=c;l.push(n)}}}return 9}
const bayGap=(g,from)=>{const v=p=>g.map[p].tile==null?1:0,s={[from]:0},l=[from];while(l.length){l.sort((a,b)=>s[a]-s[b]);const a=l.shift();if(a===8)return s[8];for(const n of MAP[a].adj)if(ISLE10.includes(n)){const c=s[a]+v(n);if(s[n]==null||c<s[n]){s[n]=c;l.push(n)}}}return 9};   // how many unknown lands lie on the best way
const lureSpec=p=>({n:'Lure the crocodile here',short:'Lure',icon:'croc',as:'gather',dice:'gather',tile:1,get cost(){return {food:baitN()}},pos:()=>p,shown:()=>!!tileAt(p)&&G.sc.croc!==p&&MAP[p].adj.includes(G.sc.croc),gives:()=>`Costs ${baitN()} food. The crocodile comes to this land.`,
 why(){return !this.shown()?'the crocodile is not next door':dist(G.camp.pos,p)>=99?'no path to it':null},worth(){return toBay(G,p)<toBay(G,G.sc.croc)?p===8?40:26:0},
 win(){if(!MAP[p].adj.includes(G.sc.croc)){lg('The crocodile is somewhere else by now.');return}G.sc.croc=p;lg(`Tick, tock: the crocodile comes to place ${p+1}.`,'big')}});
SCEN.cove={
 setup(){const m=G.map;m[8].tile=8;m[6].tile=3;G.beast=G.beast.filter(k=>k!=='alligator');for(let i=0;i<2;i++){const k=G.beast.shift();if(k)G.hunt.push(k)}shuffle(G.hunt);G.items=[];G.sc={croc:6,spears:0,spell:2,tot:shuffle([1,2,3,4,5,6])};for(const c of G.chars)c.w=5;G.inv.deck=[];for(const t of ['hunt','build','gather','explore'])G.xp.push({t,uses:1,src:'dust'})},
 woodAt:11,mark:p=>p===G.sc.croc?'croc':null,markN:'Crocodile',
 heads:()=>living().length+(G.fri&&!G.fri.dead?1:0),way:()=>dist(11,8)<99,
 goal(){return `Way ${this.way()?'✓':'✗'}. Crocodile ${G.sc.croc===8?'✓':'✗'}. Spears ${G.sc.spears}/${this.heads()}`},
 words(){return `Way to the bay: ${this.way()?'found':'not yet'}. Crocodile: ${G.sc.croc===8?'in the bay':'not yet'}. Spears: ${G.sc.spears} of ${this.heads()}. Determination: ${living().filter(c=>c.det>=coveDet()).length} of ${living().length} have ${coveDet()}. Spell: ${G.sc.spell} left.`},
 soon(){const d=6-G.round,l=[this.way()?'':'the way',G.sc.croc===8?'':'the crocodile',G.sc.spears>=this.heads()?'':'spears',living().every(c=>c.det>=coveDet())?'':coveDet()+' determination each'].filter(Boolean);return `${d?d+1+' days left':'The last day'}. ${l.length?'Still missing: '+l.join(', ')+'.':'All is ready.'}`},
 places:()=>['b_pike'],pics:{b_pike:'art/inv-spear.webp'},small:{b_pike:'Spear'},bookText:'',
 roundStart(){for(const c of G.chars)c.noSkills=true},
 invWhy(k){return INVENTIONS[k]&&INVENTIONS[k].kind==='personal'?noHere:null},
 built(k){if(k==='pike'){G.sc.spears++;lg(`Spear number ${G.sc.spears} is ready.`,'big');weapon(2);fx('build')}},
 noGather:p=>p===G.sc.croc,noFinds:t=>t.totem&&G.sc.tot[0]===4,note:p=>p===G.sc.croc?' The crocodile is here: nobody can gather.':p===8?' The pirate bay.':'',
 totem(pos,ctx){const n=G.sc.tot.shift();if(n===1){lg('The bay of the mermaids: they leave us food.','good');gain('food',2,ctx)}else if(n===2){lg('We watch the captain until it is too late to go home.','bad');ops([['nightOut',[]]],ctx)}else if(n===3){lg('An animal attacks!','bad');const k=takeBeast('hunt');if(k)push({f:'fn',k:'fight',beast:Object.assign({},BEAST[k]),who:ctx.actor!=null?ctx.actor:G.first,ctx})}
  else if(n===4)lg('Pirates! We run, and find nothing here.','bad');else if(n===5){lg('A tiny fairy laughs at us.','good');morale(1)}else if(n===6){lg('A strange drink, but it helps.','good');healWho(2)}},
 specials:Object.fromEntries(ISLE10.map(p=>['l'+p,lureSpec(p)])),
 wantPal:1,exploreWorth(p){const h=explored().has('hills')?0:3;if(this.way())return h-2;const g=bayGap(G,11);G.map[p].tile=-1;const n=bayGap(G,11);G.map[p].tile=null;return n<g?18:h-4},invWorth:k=>k==='pike'?G.sc.spears<SCEN.cove.heads()?20:-9:k==='pot'?0:-6,
 aiMove:()=>null,
 score:g=>g.morale*9+Math.min(2,g.camp.pal)*11+Math.min(3,g.sc.spears)*42-bayGap(g,11)*45-toBay(g,g.sc.croc)*52+(g.map.some(m=>m.tile!=null&&!m.down&&(TILES.find(t=>t.no===m.tile)||{}).terr==='hills')?30:0)+g.chars.reduce((s,c)=>s+Math.min(coveDet(),c.det)*(g.round>3?24:10),0),
 endRound(){if(G.round>=6&&this.way()&&G.sc.croc===8&&G.sc.spears>=this.heads()&&living().every(c=>c.det>=coveDet()))boxWin('The captain runs from the ticking, and the children wave us home.')}};
const plantSpec=n=>({n:`Gather plant ${n}`,short:`Plant ${n}`,icon:'plant',as:'gather',dice:'gather',tile:1,pos:()=>G.sc.at[n],shown:()=>G.sc.at[n]!=null&&!G.sc.got.includes(n),gives:()=>`One of the 4 plants of the cure. It grows in ${n%2?'the past: on odd days':'the present: on even days'}.`,
 why(){return G.sc.at[n]==null?'not found yet':G.sc.got.includes(n)?'we have it':n%2!==G.round%2?n%2?'only in the past, on odd days':'only today, on even days':dist(G.camp.pos,G.sc.at[n])>=99?'no path to it':null},worth:()=>G.round>=4?16:9,win(){G.sc.got.push(n);lg(`Plant ${n} is ours (${G.sc.got.length} of 4).`,'big')}});
SCEN.clocks={
 past:()=>G.round%2===1,setup(){G.sc={at:{},got:[],cured:0}},
 goal(){return `Plants ${G.sc.got.length}/4. Cure ${G.sc.cured?'✓':'✗'}`},
 words(){const f=Object.keys(G.sc.at).length;return `${this.past()?'We are in the past':'We are in the present'}. Plants found: ${f}, gathered: ${G.sc.got.length} of 4. Cure: ${G.sc.cured?'mixed':'not yet'}.`},
 soon(){return `${this.past()?'Today is the past: plants 1 and 3.':'Today is the present: plants 2 and 4. Tonight the poison takes 1 life from each of us.'} ${pl(11-G.round,'day')} left.`},
 places:()=>['s_cure'],pics:{s_cure:'art/inv-medicine.webp'},small:{s_cure:'Mix the cure'},bookText:'in the past: a trap; in the present: the poison takes 1 life from everyone',
 book(ctx){if(this.past())ops([['mystery',{trap:1,draw:1}]],{actor:G.first});else{lg('The poison burns.','bad');for(const c of living())wound(c,1,'the poison')}},
 find:k=>/^sc[1-4]$/.test(k)&&G.round%2===0?'sc'+(+k[2]+4):k,
 totem(pos,ctx){const n=(this.past()?[1,3]:[2,4]).find(x=>G.sc.at[x]==null);if(!n){lg('Another totem, but no plant we need.');return}G.sc.at[n]=pos;lg(`Plant ${n} grows here, ${n%2?'in the past':'in the present'}.`,'big');
  if(n%2)ops([['mystery',{creature:1,draw:1}]],ctx);else if(n===2){if(ctx.actor===-1){G.fri.leg=1;lg('Friday hurts his leg.','bad')}else ops([['spWound','leg']],ctx)}else if(!has('medicine')){for(const c of living())if(c.sp.leg)wound(c,3,'the old leg injury');if(G.fri&&!G.fri.dead&&G.fri.leg)friWound(3)}},
 specials:Object.assign({cure:{n:'Mix the cure',as:'build',dice:'build',why(){return G.sc.cured?'already made':G.sc.got.length<4?'needs all 4 plants':G.round%2?'only today, on even days':null},gives:()=>'We win if everybody lives until the end of this day.',worth:()=>60,win(){G.sc.cured=1;lg('The cure is mixed. Now live until the end of this day!','big')}}},...[1,2,3,4].map(n=>({['p'+n]:plantSpec(n)}))),
 exploreWorth(){const need=(this.past()?[1,3]:[2,4]).some(n=>G.sc.at[n]==null);return need?5:0},
 score:g=>g.sc.got.length*(g.round>=5?34:22)+Object.keys(g.sc.at).length*12-g.chars.reduce((s,c)=>s+Math.max(0,8-(CHARS[c.k].die-c.w))*5,0)+(g.sc.cured?400:0),
 endRound(){if(G.sc.cured){boxWin('The cure works. The clocks stop, and it is simply today.');return}if(!this.past()){lg('The poison weakens us.','bad');for(const c of living())wound(c,1,'the poison')}}};
