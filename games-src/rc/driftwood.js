// ---------- the Driftwood Box (box x3): what its cards do. Data: driftwood-cards.js. Nothing here runs unless G.x says so ----------
// G.x = {part:1}: the parts of the boxes in this game; not there at all in a game without them
const X=k=>!!(G&&G.x&&G.x[k]);
const xDeal=(base,extra)=>G.x?base.concat(extra.filter(c=>X(c.x))):base;
// the next real animal of a pile: stories on the hunt are skipped (they stay where they are)
function takeBeast(pile){const i=G[pile].findIndex(k=>!!BEAST[k]);return i<0?null:G[pile].splice(i,1)[0]}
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
 ldetIf:([,a,n],ctx)=>{if(ctx.actor===-1){G.fri.det-=Math.min(n,G.fri.det);return}for(const c of whoList(a,ctx))loseDet(c,Math.min(n,c.det))},
 fish:(op,ctx)=>{const s=DICE['gather-success'][rnd(6)]==='success';lg(`Fishing: ${s?'a good catch':'a small catch'}.`);gain('food',s?2:1,ctx)},
 huntCurse:()=>{G.huntCurse=1;lg('From now on every hunted animal is 1 stronger.','bad')},
 advNow:([,d],ctx)=>{if(ctx.actor===-1){friWound(1);return}push({f:'fn',k:'adventure',deck:d,ctx})}};
// worth of the new effects for the computer castaways
const XVAL={dayOff:-1,skillsOff:-1,mysRemove:-1,discLose:-1.5,huntOnTop:.3,huntAdd:.5,restBan:-1.5,halfWeapon:0,ldetIf:-1,fish:2,huntCurse:-3,advNow:-1.5};
function xValue(op){const [k,a,b]=op;if(k==='loseAny')return -1.2*b;if(k==='ifSp')return 0;if(k==='halfWeapon')return -2*Math.ceil(G.weapon/2);
 if(k==='hfight'){const n=G[a.from].find(x=>BEAST[x]),e=(a.strong?5:a.n>1?3:4)+(a.str||0),s=Math.max(0,e-G.weapon)*(a.dbl?2:1);return 3*(a.dbl?2:1)+(a.fur||0)+1-3*s-(n?0:1)}
 return XVAL[k]!=null?XVAL[k]:-.3}
FN.skillOff=fr=>{const c=P(fr.c);if(fr.n<1||c.dead)return;const o=CHARS[c.k].skills.filter(s=>!c.used[s.k]);if(!o.length)return;
 ask(c.i,`${c.nm}: which skill is off today?${fr.n>1?` ${fr.n} to go.`:''}`,o.map(s=>({l:s.n,d:s.x,frames:[{f:'fn',k:'skillOffK',c:c.i,s:s.k},{f:'fn',k:'skillOff',c:c.i,n:fr.n-1}],v:-s.c})),{kind:'lesser'})};
FN.skillOffK=fr=>{P(fr.c).used[fr.s]=2};
FN.discGone=fr=>{const d=G.own.splice(fr.i,1)[0];lg(`${discName(d.k)} is lost.`,'bad')};
FN.hfGo=fr=>{G[fr.pile].push(...fr.back);if(fr.back.length)shuffle(G[fr.pile]);const B=BEAST[fr.b],o=fr.o;lg(`We meet ${B.n}.`,'big');
 push({f:'fn',k:'fight',beast:Object.assign({},B,{str:B.str+(o.str||0),fur:B.fur+(o.fur||0),food:B.food*(o.dbl?2:1),dbl:o.dbl}),who:fr.ctx.actor,ctx:fr.ctx,hunted:true})};
// weapon helps of this box: kept cards and finds
const XBOOST={x_pistol:{plus:4,l:n=>`Pocket Pistol (+4, ${n} use${n>1?'s':''} left)`},h_viper:{plus:3,l:()=>'Viper Venom (+3, one use)'},d_pistol:{plus:3,l:()=>'Loaded Pistol (+3, one use)',find:1}};
const findAt=k=>G.own.findIndex(o=>o.k===k&&!o.fut);
function xBoosts(){return Object.keys(XBOOST).filter(k=>XBOOST[k].find?findAt(k)>=0:G.kept[k]).map(k=>({k,l:XBOOST[k].l(G.kept[k]||1)}))}
function xBoostUse(k){if(XBOOST[k].find)G.own.splice(findAt(k),1);else if(--G.kept[k]<1)delete G.kept[k]}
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
 d_sling:{v:4,why:()=>spare('wood')<1?'needs 1 spare wood':null,use(){pay('wood',1,[],true);weapon(2)}}};
const tinyAt=()=>MAP[G.camp.pos].adj.filter(p=>tileAt(p)&&!tileAt(p).totem&&!G.map[p].tiny);
FN.tinyPut=fr=>{G.map[fr.p].tiny=1;lg(`The tiny totem belongs to place ${fr.p+1}.`);SC().totem&&SC().totem(fr.p,{actor:G.first})};
// jobs that come from a card, not from the island's own sheet
const XSPEC={chart:{n:'Dig at the red dot',short:'Red dot',icon:'dot',dice:'explore',as:'explore',tile:1,gives:()=>'Up to 3 treasures. We can try only once.',shown:()=>true,pos(){const m=G.map.find(m=>m.chart);return m?m.id:null},why(){const p=this.pos();return p==null?'no red dot on the island yet':dist(G.camp.pos,p)>=99?'no path to it':null},
  done(){const m=G.map.find(m=>m.chart);if(m)delete m.chart},win(ctx){ops([['mystery',{treasure:3,draw:3}]],ctx)},worth:()=>7}};
function SPECS(){const s=SC().specials||{};return G&&G.x&&G.map.some(m=>m.chart)?Object.assign({chart:XSPEC.chart},s):s}
