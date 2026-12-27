// ---------- scenarios: goals, book and totem effects, special actions (the rules of scenario sheets 1, 2, 3 and 6) ----------
// extra scenario data (sheets 3 and 6); 1 and 2 live in data.js
SCENARIOS.stranded={ref:'scen-3',n:'Stranded Friend',no:3,rounds:8,x:'Your shipmate Ada is stuck on a rock off the coast. Build the Rescue Raft. Row out and bring her back (an explore job). Then build the Lifeboat. Do both to win. If Ada dies, you lose.',
  wx:{5:['animals'],6:['animals'],7:['animals'],8:['animals']},
  finds:[{n:'Soothing Herbs',x:'Heal 1 wound.',ops:[['heal','choose',1]]},{n:'Ruined Hut',x:'Gain 2 wood.',ops:[['res','wood',2]]},{n:'Old Pistol',x:'+3 weapon for one fight.',ops:[['keep','sc_pistol']]},{n:'Tough Vines',x:'Palisade +1.',ops:[['pal',1,'shelter']]}],
  invs:{jraft:{n:'Rescue Raft',kind:'scen',it:['rope'],r:{wood:2},x:'Lets you row out to rescue Ada (an explore job). A "?" means a wound, not an adventure.'},lifeboat:{n:'Lifeboat',kind:'scen',it:['rope','knife'],r:{wood:6,fur:4},x:'With Ada back in camp, you sail away and win.'}},
  book:'storm',totem:'stranded'};
SCENARIOS.settlers={ref:'scen-6',n:'Settlers',no:6,rounds:12,normals:9,x:'No rescue is coming, so make a home. Build a shelter. Get roof, palisade and weapon to 1 or more. Make all 9 starting inventions. Children arrive on days 7, 9 and 11. Each eats 1 food a night. If a child goes hungry, you lose.',
  wx:{3:['rain'],4:['rain'],5:['snow'],6:['snow'],7:['rain','animals'],8:['rain','animals'],9:['snow','animals'],10:['snow','animals'],11:['rain','animals'],12:['rain','animals']},
  finds:[{n:'Gunpowder',x:'Reroll the hungry-animals die once.',ops:[['keep','sc_powder']]},{n:'Seeds',x:'Gain 1 dry food.',ops:[['res','pfood',1]]},{n:'Old Tools',x:'Make Rope, Pot or Knife for free.',ops:[['buildFree',['rope','pot','knife']]]},{n:'Plough',x:'Remove 1 black marker from the island.',ops:[['unexhaust','any']]}],
  invs:{fence:{n:'Fence',kind:'scen',it:['shovel'],x:'Palisade +1.'},garden:{n:'Garden',kind:'scen',it:['shovel'],r:{food:2},x:'Gain 4 food.'}},
  book:'badcrops',totem:'wasteland'};
// sheet 4. Published: goal, rounds, weather, lava days, set-up, shrine cards and pawns, ash, fur as wood, what the ladder and the boat need.
// `ours`: what the public pictures of the sheet do not show clearly, set by us (said on the rules page and in rules-notes.md).
const ISLE10=[4,5,6,8,9,10,11,12,13,14];   // the printed island: 10 spaces in rows of 3, 4 and 3; the other spaces of our map are sea here
for(const k of ['marooned','hexed','stranded','settlers'])Object.assign(SCENARIOS[k],{spaces:ISLE10,start:8,startTile:8});   // the camp starts on the left end of the middle row
SCENARIOS.volcano={ref:'scen-4',n:'The Smoking Mountain',no:4,rounds:8,spaces:ISLE10,slowExplore:1,furAsWood:1,
    x:'The mountain wakes up. Explore new lands and search the shrines: 6 lands and 3 shrines for one or two castaways, 7 and 4 for three, 8 and 4 for four. Then build the Skiff and leave. From day 4 lava takes the island piece by piece. If it reaches the camp, you lose.',
  wx:{4:['rain'],5:['rain'],6:['rain'],7:['rain'],8:['rain']},crater:10,start:11,startTile:10,out:[8],lava:{4:[11],5:[6,14],6:[5,13],7:[9],8:[4,12]},
  goal:{1:[6,3],2:[6,3],3:[7,4],4:[8,4]},cards:[3,4,4,5],
  finds:[{n:'Faded Shrine Chart',x:'When we search a shrine: draw 1 card less.',hold:'shrineChart'},{n:'Robber’s Notebook',x:'When a trap card comes: it does nothing.',hold:'skipTrap'},{n:'Pitch Torch',x:'When a creature card comes: it does nothing.',hold:'skipCreature'},{n:'Old Sailcloth',x:'In the evening: ignore 1 rain cloud.',hold:'skipRain'}],
  invs:{ladder:{n:'Rope Ladder',kind:'scen',it:['rope'],x:'An extra pawn for searching shrines, every round.'},skiff:{n:'Skiff',kind:'scen',it:['rope'],r:{wood:3},x:'When all lands and shrines are explored: we sail away and win.'}},
  book:'ash',totem:'shrine'};
// sheet 5. Published: goal, rounds, no weather, starting items, the hidden tile, the four villages and what they cost, strengths, the raid, finds, what the two inventions do.
SCENARIOS.raiders={ref:'scen-5',n:'The Raiders’ Island',no:5,rounds:9,spaces:ISLE10,start:8,startTile:8,out:[4],fort:6,fortTile:4,fortDay:4,fixedItems:['rum','pipe'],
  x:'Raiders live here and will not leave us alone. On day 4 we find their fort. It has strength 21, and 3 less for each of their villages we burn. Attack with two pawns: the leader loses 1 life for each point our weapon is weaker. Burn the fort and live to the end of that day.',
  wx:{},finds:[{n:'Soothing Salve',x:'Heal 1 wound.',ops:[['heal','choose',1]]},{n:'Bush Knife',x:'Weapon +1.',ops:[['weapon',1]]},{n:'Dart Pipe',x:'+2 weapon for one fight.',hold:'dart'},{n:'Carved Island Map',x:'Look at the next 3 lands and put them in any order.',ops:[['orderTiles']]}],
  invs:{ballista:{n:'Ballista',kind:'scen',it:['rope'],r:{wood:2},x:'Weapon +1. With a shelter also palisade +2.'},canoe:{n:'Canoe',kind:'scen',t:'river',r:{wood:1},x:'When we explore, we see two lands and take one.'}},
  book:'raid',totem:'village'};
CHARS.ada={n:'Ada',get die(){return SCENARIOS.stranded.adaDie||11},get arrows(){return SCENARIOS.stranded.adaArrows||[]},inv:null,npc:1,skills:[]};
ITEMLIKE.sc_pistol={uses:1};ITEMLIKE.sc_powder={uses:1};
// the stages of the signal pile: 1 to 5 wood, one more stage on the hard sheet of the logbook
const crossAll=()=>SCENARIOS.hexed.crossN||5,crossW=n=>SCENARIOS.hexed.altar?n?'altars':'an altar':n?'crosses':'a cross';
const pileCum=()=>SCENARIOS.marooned.pile||[1,3,6,10,15],pileAll=()=>pileCum().slice(-1)[0];
const SCEN={
 marooned:{
  setup(){G.sc={pile:0,stageRound:0}},
  goal(){return `Fire ${has('fire')?'✓':'✗'}. Signal pile ${G.sc.pile}/${pileAll()}. Rescue on day 10 to 12.`},
  pileRoom(){if(G.sc.pile>=pileAll()||G.sc.stageRound===G.round||G.phase!=='plan')return 0;return this.stageRoom()},
  stageRoom(){if(G.sc.pile>=pileAll()||G.sc.stageRound===G.round)return 0;return pileCum().find(c=>c>G.sc.pile)-G.sc.pile},
  pileAdd(n){const room=this.pileRoom();const free=G.res.wood-committed().wood;n=Math.min(n,room,free);if(n<=0)return false;G.res.wood-=n;G.sc.pile+=n;G.sc.today=G.sc.today&&G.sc.today.r===G.round?{r:G.round,n:G.sc.today.n+n}:{r:G.round,n};if(pileCum().includes(G.sc.pile))G.sc.stageRound=G.round;lg(`${n} wood goes onto the signal pile (${G.sc.pile}/${pileAll()}).`,'good');fx('build');this.check();return true},
  // mast and lamp oil: only as much as the stage we work on still takes; the rest is lost
  pileWood(n){const k=Math.min(n,this.stageRoom());if(!k){lg('Today’s stage of the pile is full, so the extra wood is lost.','bad');return}G.sc.pile+=k;if(pileCum().includes(G.sc.pile))G.sc.stageRound=G.round;lg(`+${k} wood straight onto the signal pile (${G.sc.pile}/${pileAll()}).${k<n?` ${n-k} did not fit and is lost.`:''}`,'good')},
  roundStart(){this.check()},
  check(){if(G.round>=10&&G.inv.built.fire&&G.sc.pile>=pileAll())win('A sail on the horizon! The signal fire blazes and the ship turns toward the island.')},
  afterActions(){this.check()},endRound(){this.check()}},
 hexed:{
  setup(){G.sc={crosses:[],totemN:0,temple:null,templeDone:false}},
  goal(){return `Crosses raised: ${G.sc.crosses.length}/${crossAll()} (each on a different tile)`},
  book(ctx){const o=fogCandidates();if(!o.length)return;push({f:'fn',k:'fogPick',n:Math.min(2,o.length)})},
  totem(pos,ctx){const n=++G.sc.totemN;
    if(n===1){G.sc.temple=pos;lg('A dark temple stands here. An explore action on this tile can search it once (4 mystery cards: up to 3 treasures and 1 creature).','big')}
    else if(n===2){lg('An altar of death: whoever explored it pays in blood.','bad');if(ctx.actor!=null&&ctx.actor>=0)wound(P(ctx.actor),2,'the altar')}
    else{G.map[pos].fog=1;lg('A cultist hideout: fog rolls over this tile.','bad')}},
  built(k,actor,pos){if(k==='cross'){if(SCENARIOS.hexed.both)this.pair('cross');G.sc.crosses.push(pos);lg(`✝ ${cap(crossW())} rises at place ${pos+1} (${G.sc.crosses.length}/${crossAll()}).`,'big');fx('build');if(this.met())lg('They all stand. If we all live to the morning, the curse is broken.','big')}
    if(k==='bell'){doOp(['unfog',SCENARIOS.hexed.bellN||3],{});if(SCENARIOS.hexed.both)this.pair('bell');lg('The sacred bell rings out over the island.','good')}},
  met(){return G.sc.crosses.length>=5},
  endRound(){if(this.met())win('They stand at dawn. The curse breaks and the island falls quiet.')},
  specials:{temple:{n:'Search the dark temple',dice:'explore',why(){if(G.sc.temple==null)return 'no temple found yet';if(G.sc.templeDone)return 'already searched';if(dist(G.camp.pos,G.sc.temple)>=99)return 'no path to it';return null},pos(){return G.sc.temple},
    win(ctx){G.sc.templeDone=true;push({f:'fn',k:'mystery',spec:{treasure:3,creature:1,draw:4},ctx,drawn:0,res:{},got:[]})}}}},
 stranded:{
  setup(){G.sc={ada:0,rescued:false,totemN:0};if(G.items.some(i=>i.k==='stormglass')){const pool=Object.keys(ITEMS).filter(k=>!G.items.some(i=>i.k===k));G.items=G.items.filter(i=>i.k!=='stormglass');G.items.push({k:pool[rnd(pool.length)],uses:2})}},
  goal(){return `Ada: ${G.sc.rescued?'rescued':'on the rock, '+(CHARS.ada.die-G.sc.ada)+' life left'} · Rescue Raft ${has('jraft')?'✓':'✗'} · Lifeboat ${has('lifeboat')?'✓':'✗'}`},
  book(){lg('A storm hits the camp.','bad');roofPal('pal',-1,false,false,living())},
  totem(pos,ctx){const n=++G.sc.totemN;
    if(n===1){lg('Slippery rocks!','bad');if(ctx.actor!=null&&ctx.actor>=0)wound(P(ctx.actor),2,'slippery rocks')}
    else if(n===2){lg('An old graveyard: spirits sink.','bad');morale(-2)}
    else if(n===3){lg('Masts and spars wash up: you can make rope from them.','good');if(!G.inv.built.rope&&!(G.inv.pending||[]).some(q=>q.k==='rope'))completeInv('rope',null,true,!!ctx.fut)}
    else if(n===4){lg('The wreck of a balloon: good cloth.','good');gain('fur',2,ctx)}},
  specials:{ada:{n:'Row out and rescue Ada',dice:'explore',advWound:1,why(){if(G.sc.rescued)return 'Ada is already safe';if(!has('jraft'))return 'build the Rescue Raft first';return null},
    win(ctx){G.sc.rescued=true;const c={i:G.chars.length,k:'ada',nm:'Ada',w:G.sc.ada,det:0,dead:false,used:{},sp:{},cov:[],human:G.chars.some(hum),lv:'normal',pawnMinus:0,only:null,noSkills:true,out:null,rr:0,rrNext:0,pmNext:0,npc:1};if(G.net){c.hh=false;c.human=false}G.chars.push(c);lg('⛵ Ada is safe in camp! She can only rest, but she eats and feels the weather like everyone.','big');fx('build');SCEN.stranded.check()}}},
  afterWeather(){},
  night(){if(!G.sc.rescued){G.sc.ada+=this.rockHurt?this.rockHurt():2;lg(`Out on the rock, Ada suffers through the night (${G.sc.ada}/${CHARS.ada.die}).`,'bad');if(G.sc.ada>=CHARS.ada.die){G.over={win:false,why:'Ada did not survive on the rock.'};lg(' Ada is gone. The castaways have lost.','bad');fx('lose')}}},
  built(){},
  check(){if(G.sc.rescued&&has('lifeboat'))win('With Ada aboard, the lifeboat pushes through the surf. You are going home!')},
  afterActions(){this.check()},endRound(){this.check()}},
 settlers:{manyFood:1,
  made(k){if(k==='fence')roofPal('pal',1);if(k==='garden')gain('food',4,{})},
  setup(){G.sc={kids:0,goals:G.inv.board.filter(k=>INVENTIONS[k]&&INVENTIONS[k].kind==='normal')}},
  goal(){const g=G.sc.goals.filter(has).length;return `Home: shelter ${hasShelter()?'✓':'✗'}, roof ${G.camp.roof}, palisade ${G.camp.pal}, weapon ${G.weapon} (each 1+) · inventions ${g}/${G.sc.goals.length} · children ${G.sc.kids}`},
  book(){G.prod.half=1;lg('Bad crops: production is halved this round.','bad')},
  totem(pos,ctx){const t=tileAt(pos);const other=G.map.some(m=>m.id!==pos&&tileAt(m.id)&&tileAt(m.id).terr===t.terr);if(!other){G.map[pos].waste=1;lg(`Wasteland: this ${t.terr} is barren and counts as unexplored.`,'bad')}},
  roundStart(){if([7,9,11].includes(G.round)){G.sc.kids++;lg(` A child comes to us! (${G.sc.kids} now, each needs 1 food a night)`,'big')}},
  specials:{reclaim:{n:'Reclaim the land (remove a black marker)',dice:null,need:2,why(){return blackMarkers().length?null:'no black markers on the island'},win(ctx){push({f:'fn',k:'reclaimPick'})}}},
  nightKids(){if(!G.sc.kids)return;const have=G.res.food+G.res.pfood;if(have<G.sc.kids){G.over={win:false,why:'A child went hungry.'};lg('There is not enough food for the children. The settlement fails.','bad');fx('lose');return}pay('food',G.sc.kids,[],true);lg(`The children eat (${G.sc.kids} food).`)},
  check(){if(hasShelter()&&G.camp.roof>=1&&G.camp.pal>=1&&G.weapon>=1&&G.sc.goals.every(k=>G.inv.built[k]))win('Snug house, strong walls, every tool you need: the settlers are home.')},
  endRound(){this.check()}}};
// the printed island of 10 spaces: the camp on its own space and tile, some tiles left out of the pile
function setIsle(pos,no,out){const S=SCENARIOS[G.scen];G.map[START_POS].tile=null;for(const m of G.map)if(!S.spaces.includes(m.id))m.down='sea';G.camp.pos=pos;G.map[pos].tile=no;G.tileDeck=shuffle(TILES.map(t=>t.no).filter(n=>n!==no&&!out.includes(n)))}
const lavaDay=p=>{const L=SCENARIOS.volcano.lava,C=G&&G.sc.cool||[];for(const d in L)if(L[d].includes(p)&&!C.includes(+d))return +d;return 99};
const isShrine=p=>{const t=tileAt(p);return !!(t&&(t.totem&&t.no!==SCENARIOS.volcano.startTile||G.map[p].tiny))};
// the number this search will have: shrines found, plus searches planned before it today
function shrineNo(a){let n=G.sc.shrines.length;for(const b of G.plan.acts){if(b===a||b.id===a.id)break;if(b.type==='special'&&!b.done)n++}return n}
const shrineSpec=p=>({n:'Search a shrine',dice:'explore',as:'explore',tile:1,pos(){return p},more(a){return shrineNo(a)>=2&&!SCENARIOS.volcano.evenDig?1:0},
  shown(){return isShrine(p)&&!G.sc.shrines.includes(p)&&G.sc.shrines.length<4},
  gives(){const n=SCENARIOS.volcano.cards[shrineNo(findAct('special','sh'+p)||{})];return `One of the shrines we must find. It holds ${n||'no'} mystery cards: treasures, traps and creatures.`},
  worth(){return G.sc.shrines.length<SCEN.volcano.need()[1]?13+(lavaDay(p)<=G.round+2?3:0):1},
  why(){if(!isShrine(p))return 'no shrine here';if(G.sc.shrines.includes(p))return 'already searched';if(G.sc.shrines.length>=4)return 'the other shrines are empty';if(dist(G.camp.pos,p)>=99)return 'no path to it';return null},
  win(ctx){const i=G.sc.shrines.length,n=SCENARIOS.volcano.cards[i];if(!n){lg('This shrine is empty.');return}G.sc.shrines.push(p);lg(`Shrine ${i+1} of ${SCEN.volcano.need()[1]} is searched.`,'big');
    const go=k=>({f:'fn',k:'mystery',spec:{treasure:k,trap:k,creature:k,draw:k,all:1},ctx,drawn:0,res:{},got:[]});
    if(SCENARIOS.volcano.careful&&ctx.actor>=0&&P(ctx.actor).det>=3){push({f:'fn',k:'digCare',n:n-(useHeld('shrineChart')?1:0),ctx});return}
    if(heldAt('shrineChart')<0)push(go(n));else ask(ctx.actor>=0?ctx.actor:'team',`This shrine holds ${n} cards. Use the chart?`,[{l:`Use the chart: draw ${n-1}`,frames:[{f:'fn',k:'useHeld',h:'shrineChart'},go(n-1)]},{l:`Keep it: draw all ${n}`,frames:[go(n)]}],{kind:'chart'})}});
FN.useHeld=fr=>{useHeld(fr.h)};
SCEN.volcano={
  setup(){const S=SCENARIOS.volcano;G.map[S.crater].down='crater';G.inv.built.knife=1;G.inv.built.shovel=1;G.weapon=1;G.sc={shrines:[]}},
  need(){return SCENARIOS.volcano.goal[Math.min(4,G.np)]},
  lands(){return G.stats.explored-1},   // new lands: the one we start on does not count
  goal(){const [t,s]=this.need();return `Lands ${this.lands()}/${t}. Shrines ${G.sc.shrines.length}/${s}. Skiff ${has('skiff')?'✓':'✗'}`},
  met(){const [t,s]=this.need();return this.lands()>=t&&G.sc.shrines.length>=s},
  invWhy(k){return k==='skiff'&&!this.met()?'explore the lands and shrines first':null},
  soon(){const c=lavaDay(G.camp.pos),r=G.round,[t,s]=this.need(),L=SCENARIOS.volcano.lava[r+1];if(c===r+1)return 'Lava takes our camp at dawn: move tonight.';if(c===r+2)return 'In 2 days lava takes our camp. Find a place next to it.';
    if(this.met())return `All is explored. Now the skiff: rope and 3 wood, ${r===8?'today':'by day 8'}.`;return `${L?`Lava takes ${L.length===1?'1 place':L.length+' places'} tomorrow. `:''}${Math.max(0,t-this.lands())} lands and ${Math.max(0,s-G.sc.shrines.length)} shrines to go, ${9-r} days.`},
  tonight(add){if(!this.mustMove())return;const ok=MAP[G.camp.pos].adj.some(p=>tileAt(p)&&!G.map[p].fog&&lavaDay(p)>G.round+1),may=planned(a=>a.type==='explore'&&MAP[G.camp.pos].adj.includes(a.tgt)).length;
    if(ok)add('lava','ok','Lava takes our camp at dawn: tonight we choose a new place.');else add('lava',may?'maybe':'bad',may?'Lava takes our camp at dawn. We can only move if we find land today.':'Lava takes our camp at dawn and we know no land to move to. We lose.',may?4:9,'x'+MAP[G.camp.pos].adj.find(p=>!G.map[p].down))},
  roundStart(){const L=SCENARIOS.volcano.lava[G.round];if(!L)return;if((G.sc.cool||[]).includes(G.round)){lg('The snow of last night has stopped the lava today.','good');return}
    for(const p of L){const m=G.map[p];m.down='lava';m.tok={};m.exh={};delete m.ash;m.cov=false;if(G.shortcut===p)G.shortcut=null}
    lg(`Lava takes ${L.length===1?'one more place':L.length+' more places'} of the island.`,'bad');fx('event');
    if(L.includes(G.camp.pos)){G.over={win:false,why:'The lava reached our camp.'};lg('The camp burns. The castaways have lost.','bad');fx('lose')}},
  book(){const o=ashCandidates();if(o.length)push({f:'fn',k:'ashPick',n:Math.min(2,o.length)})},
  note(p){return G.map[p].down?'':lavaDay(p)<99?` Lava comes here on day ${lavaDay(p)}.`:' Lava never comes here.'},
  mustMove(){return lavaDay(G.camp.pos)===G.round+1},
  aiMove(){if(!this.mustMove())return null;const o=MAP[G.camp.pos].adj.filter(p=>tileAt(p)&&!G.map[p].fog);const on=p=>Math.max(lavaDay(p),...MAP[p].adj.filter(q=>tileAt(q)).map(q=>lavaDay(q)-.5));return o.sort((a,b)=>on(b)-on(a)||tileAt(b).src.length-tileAt(a).src.length)[0]},
  exploreWorth(p){const [t]=this.need();const way=mustNext(p);return (this.lands()<t?3.5:0)+(lavaDay(p)===G.round+1?1.5:0)+(way?lavaDay(G.camp.pos)-G.round<=1?22:lavaDay(G.camp.pos)-G.round===2?12:4:0)},
  woodNeed(){return has('rope')&&(this.met()||G.round>=5)?3:0},
  score(g){const [t,s]=SCENARIOS.volcano.goal[Math.min(4,g.np)];const next=MAP[g.camp.pos].adj.some(p=>g.map[p].tile!=null&&!g.map[p].down&&lavaDay(p)>lavaDay(g.camp.pos));return Math.min(t,g.stats.explored-1)*13+Math.min(s,g.sc.shrines.length)*32+(g.inv.built.rope?14:0)+(g.sc.shrines.length>=s&&g.stats.explored-1>=t?40:0)-(!next&&lavaDay(g.camp.pos)<99?(8-Math.min(8,lavaDay(g.camp.pos)-g.round))*4:0)},
  check(){if(has('skiff'))win('The skiff clears the reef as the mountain bursts behind us. We are away!')},
  afterActions(){this.check()},endRound(){this.check()},
  specials:Object.fromEntries(ISLE10.map(p=>['sh'+p,shrineSpec(p)]))};
// a step the camp can flee to: next to it, and later under lava
function mustNext(p){const c=G.camp.pos;return MAP[c].adj.includes(p)&&lavaDay(p)>lavaDay(c)&&!MAP[c].adj.some(q=>tileAt(q)&&lavaDay(q)>lavaDay(c))}
function ashCandidates(){return G.map.filter(m=>SCENARIOS[G.scen].spaces.includes(m.id)&&m.down!=='crater'&&!m.ash).map(m=>m.id)}
function ashHarm(p){const m=G.map[p],t=tileAt(p);if(m.down)return 0;if(p===G.camp.pos)return 1;return (t?t.src.length+(isShrine(p)&&!G.sc.shrines.includes(p)?4:0):3)+(lavaDay(p)>G.round+1?1:0)}
FN.ashPick=fr=>{if(!fr.n)return;const o=ashCandidates().sort((a,b)=>ashHarm(a)-ashHarm(b)).map(p=>({l:`Place ${p+1}`,frames:[{f:'fn',k:'ashPut',p,n:fr.n-1}],pos:p}));ask('team',`Ash falls on ${fr.n===2?'2 places':'1 more place'}: work there takes 1 more pawn. Where?`,o,{kind:'ash'})};
FN.ashPut=fr=>{G.map[fr.p].ash=1;lg(`Ash falls on place ${fr.p+1}.`,'bad');push({f:'fn',k:'ashPick',n:fr.n})};
// ---------- sheet 5: villages in the order they are found, the fort on its own place ----------
const vilAt=p=>(G.sc.vil||[]).find(v=>v.p===p);
const liveAt=p=>{const v=vilAt(p);return !!(v&&!v.burnt)||p===G.sc.city&&!G.sc.cityDown};
// 4 + every totem that can be seen: villages that stand, the fort, and a fifth totem without a village
function vilStr(){return SC().vilS?SC().vilS():4+G.map.filter(m=>{const t=tileAt(m.id),v=vilAt(m.id);return t&&(t.totem||m.tiny)&&!(v&&v.burnt)}).length}
const fortStr=()=>SC().fortS?SC().fortS():(SCENARIOS.raiders.fort0||21)-3*G.sc.burnt;
const attackSpec=n=>{const city=n==='city',pos=()=>city?G.sc.city:(G.sc.vil[n-1]||{p:null}).p,str=()=>city?fortStr():vilStr();
  return {n:city?'Attack the fort':'Attack village '+n,short:city?'Fort':'Village',as:'hunt',dice:null,get need(){return SCENARIOS.raiders.warN||2},tile:1,icon:city?'fort':'hut',pos,shown(){return pos()!=null&&liveAt(pos())},
    gives(){const s=str(),d=Math.max(0,s-G.weapon);return `Strength ${s} against our weapon ${G.weapon}: ${d?`the leader loses ${d} life`:'nobody gets hurt'}. ${city?'Burn it and live until night: we win.':SCENARIOS.raiders.warN?'Then their raids hurt less.':'Then the fort is 3 weaker, and their raids hurt less.'}`},
    worth(){const s=Math.max(0,str()-G.weapon),l=Math.max(...living().map(c=>CHARS[c.k].die-c.w));return l-s<2?0:city?60:G.round>=G.rounds?0:16-s*2.4},
    why(){if(pos()==null)return city?SCENARIOS.raiders.fortWhen||'hidden until day 4':'no village found yet';if(!liveAt(pos()))return 'already burnt';if(dist(G.camp.pos,pos())>=99)return 'no path to it';return null},
    loss(){return Math.max(0,str()-G.weapon)},
    win(ctx){push({f:'fn',k:'fight',beast:{n:city?'the raiders’ fort':'the raiders’ village',str:str()},who:ctx.actor,ctx},{f:'fn',k:'burn',n})}}};
FN.burn=fr=>{if(fr.n==='city'){G.sc.cityDown=G.round;lg('The fort burns! If we all live until morning, we have won.','big');fx('build');return}const v=G.sc.vil[fr.n-1];v.burnt=1;G.sc.burnt++;lg(`Village ${fr.n} burns. The fort now has strength ${fortStr()}.`,'big');fx('build')};
FN.raidMove=fr=>{if(MAP[G.camp.pos].adj.some(campCan)){push({f:'fn',k:'moveCamp',forced:1});return}
  if(G.camp.shelter){G.camp.shelter=false;G.camp.roof=0;G.camp.pal=0;lg('We cannot move the camp: the raiders tear down shelter, roof and palisade.','bad')}else{lg('We cannot move the camp and have no shelter to hide in.','bad');for(const c of living())wound(c,2,'the raiders')}};
SCEN.raiders={
  setup(){const S=SCENARIOS.raiders;G.map[S.fort].down='fort';G.items=S.fixedItems.map(k=>({k,uses:2}));G.sc={vil:[],burnt:0,totemN:0,city:null,cityDown:0}},
  goal(){return `Villages burnt ${G.sc.burnt}/${G.sc.vil.length} found. Fort: ${G.sc.city==null?'found on day 4':'strength '+fortStr()+', weapon '+G.weapon}`},
  roundStart(){const S=SCENARIOS.raiders;if(G.round!==S.fortDay)return;const m=G.map[S.fort];m.down=false;m.tile=S.fortTile;m.fort=1;G.sc.city=S.fort;lg(`We see the raiders’ fort: strength ${fortStr()}.`,'big');fx('event')},
  slowAt(p){return liveAt(p)&&!(SCENARIOS.raiders.calm&&SCENARIOS.raiders.calm())},campBan(p){return liveAt(p)},
  book(){const n=Math.max(0,3-G.sc.burnt);lg('The raiders attack the camp!','bad');if(n)for(const c of living())wound(c,n,'the raiders');push({f:'fn',k:'raidMove'})},
  totem(pos,ctx){const n=++G.sc.totemN;if(n>4){lg('Another totem of the raiders. There is no village here, but it makes the others stronger.','bad');return}
    G.sc.vil.push({p:pos,n});lg(`A raider village, number ${n}!`,'bad');const w=n<4?1:has('medicine')?1:3;if(ctx.actor!=null&&ctx.actor>=0)wound(P(ctx.actor),w,'the raiders');else if(ctx.actor===-1)friWound(w);
    if(n>1){const o=[['wood',G.res.wood],['food',food()]].filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(([k])=>({l:`Lose 1 ${k}`,ops:[['lose',k,1,true]],ctx}));if(o.length)ask(ctx.actor>=0?ctx.actor:'team','The raiders steal from us. What do they take?',o,{kind:'pick'})}},
  made(k){if(k==='ballista'){weapon(1);if(hasShelter())roofPal('pal',2)}},
  soon(){const r=G.round;if(r<4)return r===3?'Tomorrow we find the fort. Do we have a path to it?':'We find the fort on day 4. Make weapons until then.';const s=fortStr()-G.weapon;return s>0?`The fort is ${s} stronger than our weapon. ${10-r===1?'Last day':10-r+' days left'}.`:'Our weapon is enough for the fort. Attack!'},
  tonight(add){for(const a of planned(isAttack)){const n=SPEC(a.tgt).loss(),c=a.pw.map(pawnInfo).find(p=>p&&p.c!=null);if(c)add('attack',n?'bad':'ok',n?`${SPEC(a.tgt).n}: the ${P(c.c).nm} loses ${n} of ${CHARS[P(c.c).k].die-P(c.c).w} life.`:`${SPEC(a.tgt).n}: our weapon is enough.`,n,'s_'+a.tgt)}},
  note(p){const v=vilAt(p);if(p===SCENARIOS.raiders.fort)return G.sc.city==null?'':` The raiders’ fort: strength ${fortStr()}.${this.slowAt(p)?' Work here takes 1 more pawn.':''} We cannot camp here.`;return !v?'':v.burnt?' The village here is burnt.':` Raider village ${v.n}: strength ${vilStr()}.${this.slowAt(p)?' Work here takes 1 more pawn.':''} We cannot camp here.`},
  exploreWorth(p){return (dist(G.camp.pos,SCENARIOS.raiders.fort)>=99?1.5:0)+(G.sc.vil.length<4?1:0)},
  weaponWorth(){return hasShelter()||G.round>2?5:1},invWorth(k){return ({knife:6,sling:7,bow:9,spear:9,ballista:4,rope:3})[k]||0},
  score(g){return g.sc.burnt*34+Math.max(0,g.weapon-5)*5+g.weapon*2+(g.sc.cityDown?900:0)},
  endRound(){if(G.sc.cityDown)win('The fort is ash and the raiders are gone. The island is ours until a ship comes.')},
  specials:Object.assign({},...[1,2,3,4].map(n=>({['v'+n]:attackSpec(n)})),{city:attackSpec('city')})};
// the points of the scenario sheet, counted when we win: how well did we do it?
const VPS={marooned:g=>({weapon:2,roof:3,pal:2,x:[['signal pile',4*pileCum().filter(c=>c<=g.sc.pile).length]]}),hexed:g=>({weapon:2,roof:3,pal:2,x:[['crosses',3*g.sc.crosses.length],['fog left',-g.map.filter(m=>m.fog).length]]}),
 stranded:g=>({weapon:2,roof:4,pal:3,x:[['Ada saved',g.sc.rescued?5:0],['Lifeboat',g.inv.built.lifeboat?5:0]]}),volcano:g=>({weapon:2,roof:0,pal:0,x:[['Skiff',g.inv.built.skiff?5:0],['new lands',g.stats.explored-1],['shrines',3*g.sc.shrines.length]]}),
 raiders:g=>({weapon:3,roof:0,pal:3,x:[['villages burnt',3*g.sc.burnt],['the fort',g.sc.cityDown?5:0]]}),settlers:g=>({weapon:2,roof:3,pal:3,x:[['inventions',2*Object.keys(g.inv.built).length]]})};
function vpRows(){if(!VPS[G.scen])return [];const v=VPS[G.scen](G);return [['life',living().filter(c=>!c.npc).reduce((n,c)=>n+lifeN(c),0)],['weapon',v.weapon*G.weapon],['roof',v.roof*G.camp.roof],['palisade',v.pal*G.camp.pal]].concat(v.x)}
function win(why){if(G.over)return;G.over={win:true,why};lg(' '+why,'big');fx('win')}
function fogCandidates(){return G.map.filter(m=>!m.fog&&!m.down).map(m=>m.id)}
FN.fogPick=fr=>{if(!fr.n)return;const o=fogCandidates().sort((a,b)=>fogHarm(a)-fogHarm(b)).map(p=>({l:`${tileAt(p)?'Tile '+tileAt(p).no+' ('+tileAt(p).terr+')':'Unexplored space '+p}${p===G.camp.pos?' — the camp!':''}`,frames:[{f:'fn',k:'fogPut',p,n:fr.n-1}],pos:p}));
  ask('team',`Mysterious fog: choose a space for fog (${fr.n} left)`,o,{kind:'fog'})};
FN.fogPut=fr=>{G.map[fr.p].fog=1;lg(`Fog settles on ${tileAt(fr.p)?'tile '+tileAt(fr.p).no:'space '+fr.p}.`,'bad');push({f:'fn',k:'fogPick',n:fr.n})};
function fogHarm(p){const t=tileAt(p);let h=0;if(p===G.camp.pos)h+=20;if(t){h+=5+t.src.length*2;h-=dist(G.camp.pos,p)}else h+=MAP[p].adj.some(q=>tileAt(q))?2:0;return h}
function blackMarkers(){const o=[];for(const m of G.map){const t=tileAt(m.id);if(!t)continue;if(m.waste)o.push({p:m.id,w:1});for(const i in m.exh)o.push({p:m.id,i})}return o}
FN.reclaimPick=fr=>{const o=blackMarkers().map(b=>({l:b.w?`Place ${b.p+1}: barren land becomes usable`:`Place ${b.p+1}: ${tileAt(b.p).src[b.i]||'extra'} source recovers`,frames:[{f:'fn',k:'reclaim',b}]}));ask('team','Which black marker is removed?',o,{kind:'reclaim'})};
FN.reclaim=fr=>{const b=fr.b;if(b.w)delete G.map[b.p].waste;else delete G.map[b.p].exh[b.i];lg('The land recovers.','good')};

// ---------- story campaign: chapter twists and checkpoint goals (only when a chapter is played; normal games never set G.cmp) ----------
// cmp = {id, goal:{type,value,text}, twist:{id,param}|null}. Twists change the starting position only; a day's rules never change.
// a story stop may start with things already in camp (cmp.start); normal games have no start, so nothing here runs for them
function campStart(s){
  if(s.chest){const n=G.items.length,rest=G.items.filter(i=>!s.chest.includes(i.k));G.items=s.chest.map(k=>({k,uses:2})).concat(rest).slice(0,n)}
  if(s.food)G.res.food+=s.food;
  if(s.wood)G.res.wood+=s.wood;
  if(s.fur)G.res.fur+=s.fur;
  if(s.shelter)G.camp.shelter=true;
  if(s.roof!=null)G.camp.roof=Math.max(G.camp.roof,s.roof);
  if(s.pal!=null)G.camp.pal=Math.max(G.camp.pal,s.pal);
  if(s.weapon!=null)G.weapon=Math.max(G.weapon,s.weapon);
  for(const k of s.built||[]){G.inv.built[k]=1;G.inv.board=G.inv.board.filter(x=>x!==k)}
  if(s.tools)for(const k of (G.sc.goals||[]).slice(0,s.tools))G.inv.built[k]=1;   // Settlers: some of the nine are already made
  if(s.morale!=null)G.morale=s.morale;
  if(s.wxFrom!=null){const w=wxTab(),keep={};if(s.wxFrom>0)for(const r in w)if(+r>=s.wxFrom)keep[r]=w[r].slice();G.wxT=keep;G.wxFrom=s.wxFrom}}
function campSetup(cmp){G.cmp={id:cmp.id,goal:cmp.goal||null,twist:cmp.twist||null,start:cmp.start,level:cmp.level,easy:cmp.easy};if(cmp.start)campStart(cmp.start);const t=cmp.twist;if(!t)return;
  if(t.id==='early-threat'){const k=G.ev.deck.shift();if(k)G.ev.threat[0]=k}
  else if(t.id==='low-morale')G.morale=Math.max(-3,-(t.param||1));
  else if(t.id==='ada-adrift'&&G.scen==='stranded')G.sc.ada=t.param||0}
// the checkpoint's parts: [label, have, need] (need===true: a yes/no part)
// nobody has gone to bed hungry so far (goal of stop 1)
const campFed=()=>!G.log.some(l=>/takes \d+ wounds? \(hunger\)/.test(l.t));
function campParts(){const v=G.cmp&&G.cmp.goal&&G.cmp.goal.type==='custom'&&G.cmp.goal.value;if(!v)return null;const o=[];
  if(v.surviveDays)o.push(['day',G.round,v.surviveDays]);
  if(v.build==='shelter')o.push(['shelter',hasShelter()?1:0,true]);
  if(v.explored)o.push(['new places',G.stats.explored-1,v.explored-1]);
  if(v.temple)o.push(['temple searched',G.sc.templeDone?1:0,true]);
  if(v.crosses)o.push(['crosses',(G.sc.crosses||[]).length,v.crosses]);
  if(v.fire)o.push(['fire',has('fire')?1:0,true]);
  if(v.pile)o.push(['wood on the pile',G.sc.pile||0,v.pile]);
  if(v.shrines)o.push(['shrines',(G.sc.shrines||[]).length,v.shrines]);
  if(v.burnt)o.push(['villages burnt',G.sc.burnt||0,v.burnt]);
  if(v.rescued)o.push(['Ada fetched',G.sc.rescued?1:0,true]);
  if(v.fed)o.push(['nobody hungry',campFed()?1:0,true]);
  if(v.food)o.push(['food left',food(),v.food]);
  if(v.wood)o.push(['wood left',G.res.wood,v.wood]);
  if(v.roof)o.push(['roof',G.camp.roof,v.roof]);
  if(v.raft)o.push(['raft',has('jraft')?1:0,true]);
  if(v.tools)o.push(['tools',Object.keys(G.inv.built).length,v.tools]);
  return o}
function campMet(){const v=G.cmp.goal.value;const ok=[];
  if(v.surviveDays)ok.push(G.round>=v.surviveDays&&!G.chars.some(c=>c.dead&&!c.npc));
  if(v.build==='shelter')ok.push(hasShelter());
  if(v.explored)ok.push(G.stats.explored>=v.explored);
  if(v.temple)ok.push(!!G.sc.templeDone);
  if(v.crosses)ok.push((G.sc.crosses||[]).length>=v.crosses);
  if(v.fire)ok.push(has('fire'));
  if(v.pile)ok.push((G.sc.pile||0)>=v.pile);
  if(v.shrines)ok.push((G.sc.shrines||[]).length>=v.shrines);
  if(v.burnt)ok.push((G.sc.burnt||0)>=v.burnt);
  if(v.rescued)ok.push(!!G.sc.rescued);
  if(v.fed)ok.push(campFed());
  if(v.food)ok.push(food()>=v.food);
  if(v.wood)ok.push(G.res.wood>=v.wood);
  if(v.roof)ok.push(G.camp.roof>=v.roof);
  if(v.raft)ok.push(has('jraft'));
  if(v.tools)ok.push(Object.keys(G.inv.built).length>=v.tools);
  return ok.length>0&&ok.every(Boolean)}
// end of a day: a met checkpoint wins the chapter; a missed deadline loses it. true when the game is over.
function campCheck(){const g=G.cmp.goal;if(!g||g.type!=='custom'||!g.value)return false;
  if(campMet()){G.over={win:true,why:'Goal reached: '+g.text.replace(/\.$/,'')+'.'};lg(' '+G.over.why,'big');fx('win');return true}
  if(g.value.fed&&!campFed()){G.over={win:false,why:'Somebody went to bed hungry.'};lg(G.over.why,'bad');fx('lose');return true}
  const by=g.value.byDay||g.value.surviveDays;if(by&&G.round>=by){G.over={win:false,why:'Day '+by+' ended before the goal: '+g.text.replace(/\.$/,'')+'.'};lg(G.over.why,'bad');fx('lose');return true}
  return false}
