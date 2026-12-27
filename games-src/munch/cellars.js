// ---------- boxes e (Shifting Cellars) and h (Deeper Cellars) as printed: 20 dungeons and 16 portals each. Names, words and pictures are ours.
// Facts: content/x5.json and x8.json (x5 also lists 2 later extra dungeons and 1 extra portal; they are left out). Tests: cellars-test.js.
// Older cards and dungeons of these boxes get own:1: never dealt without DEFEX.own. Effects hang on P1 (printed.js), OPS2 and CONT.
// A new dungeon field is read with dn(); enter / leave strings that start with "eh" come back here through P1.dun.
for(const c of CARDS)if(c.x3==='e'||c.x3==='h')c.own=1;
for(const d of DUNS)d.own=1;
XCOPY.e=[];XCOPY.h=[];
(function(){
// ---- portals: 8 kinds in each box, 2 of each ----
for(const [box,list] of [['e',[
  ['m:back-door','fresh','Every Signpost Lies','Discard all dungeons and draw one new one.'],
  ['rod','ceil','Ceiling Comes Down','A player of your choice loses 1 level. Then discard one dungeon and draw a new one.'],
  ['favor','spring','Spring Cleaning Complete','Everyone goes up 1 level. Then discard one dungeon. If it was the only one, draw a new one.'],
  ['m:back-door','squeeze','Squeeze Through Crack','You alone enter a new dungeon. Others follow at the start of their turn; until then no help or trade with them.'],
  ['twin','open','Suspiciously Obvious Door','Draw one new dungeon and put it into play.'],
  ['hexsock','passed','Didn’t We Pass This','Choose a discarded dungeon and put it into play. If there is none, draw a new one.'],
  ['pole','pity','Pity Party Prize','Discard all dungeons. Each lowest-level player picks 1 of 3 dungeons. The rest are shuffled.'],
  ['hexgust','zap','Zap Elsewhere','Discard one dungeon and draw a new one.']]],
 ['h',[
  ['wall','glass','Looking-Glass Doorway','No new dungeon. All bonuses and penalties of monsters and dungeons swap their sign, until the next portal.'],
  ['halfling','low','Low-Ceiling Gateway','A new dungeon replaces all. There only Dwarves, Halflings and Gnomes can use headgear.'],
  ['hexrotten','grim','Grim Gateway','A new dungeon replaces all. Undead there get -5 and give 1 more treasure.'],
  ['twins','tryout','Tryout Gateway','Everyone gets a dungeon and rolls a die. Only the dungeons of the highest rolls stay; all others go.'],
  ['fishing','trade','Trade-In Gateway','A new dungeon. Each player may discard any items in play: 1 level for each, never the winning one.'],
  ['water','frolic','Frolic Gateway','Everyone goes up 1 level, not the winning one. Then a new dungeon replaces all.'],
  ['hexgrab','loud','Loud Homecoming Gateway','Keep 1 dungeon, discard the rest. With just one: draw a new one, or stay and go up a level.'],
  ['weighted','plain','Totally Ordinary Gateway','Discard all dungeons and draw one new one.']]]]){
  const {reg}=SET(box);for(const [pic,pk,n,x] of list)reg({ref:'p-'+pk,pic,d:'door',t:'special',sp:'portal',pk:'eh'+pk,n,cp:2,x,pub:2})}
// ---- dungeons. slot = the picture slot of an older dungeon of the box, so art made for it stays in use ----
const add=(box,l)=>{for(const [k,slot,pic,n,tag,x,z] of l){const o={k:'eh'+k,n,pic,tag,x,box,pub:2};Object.defineProperties(o,Object.getOwnPropertyDescriptors(z));o.slot='x'+box+'-dun-'+slot;DUNS.push(o);DUN[o.k]=o}};
const epicWin={get win(){return ep()?2:1},get capx(){return ep()?2:1}};
add('e',[
 ['legend','wind','hexgust','Legends Without Warning','epic powers for all','Everyone has the epic powers of race and class, at any level.',{legend:1}],
 ['backfire','mirror','hexsex','Backfiring Hex Hollow','curses flip items','A curse on one kind of item (headgear, armor, footgear, big, small) takes any item except that kind.',{ehinv:1}],
 ['grind','beetle','l2','Grind Or Nothing','levels only from kills','Levels only by killing (Elves also for helping). Go Up a Level cards give +10 to either side in any fight.',{kill:1,ehgrind:1}],
 ['overtip','vault','m:table-golden-vault','The Overtipping Grotto','+1 treasure, loot 2','Every treasure haul is 1 bigger. Loot the room: 2 door cards.',{tr:1,loot:1}],
 ['jack','scroll','loophole','Jack-Of-All-Trades Pit','a class for all, 1 extra','Everyone takes a class. You may have 1 class more than usual. Extra classes go on the way out.',{ehclass:1,enter:'ehjack',leave:'ehclassx'}],
 ['crash','brass','m:back-corridor-brass','Cavern Of Crashers','add 1 monster each','Everyone may add one monster to any fight without a special card.',{guests:1,ehonce:1}],
 ['pointy','tree','hexrace','Pointy Ear Plague','all are Elves','Everyone is also an Elf. It cannot be lost and takes no race place.',{elf:1,ehelf:1,leave:'ehelfx'}],
 ['misery','smoke','mirrors','Share-The-Misery Shrine','curses hit all','Every curse hits everyone. Protection saves only its owner.',{ehshare:1}],
 ['gluey','glue','paste','Gluey Hallway Galore','-1 to run','Everyone has -1 to run away.',{run:-1}],
 ['overtime','luggage','porter','Overtime Catacombs','one more level to win','One more level to win. The last two levels need kills.',epicWin],
 ['ancestry','stairs','horde','Ancestry Free-For-All','any number of races','Everyone takes a race. There is no limit on races. Extra races go on the way out.',{ehrace:99,enter:'ehanc',leave:'ehracex'}],
 ['noodle','pool','fishing','Noodle Monster Nest','tentacles: +5, +1 treasure','Monsters with tentacles get +5 against women and give 1 more treasure if a man helps beat them.',{ehnoodle:1}],
 ['cheap','chest','hexbig','Cheapskate Cellar','no hand limit','Hold any number of cards. Dwarves go up a level on entering. On the way out, discard down to your limit.',{hand:99,enter:'dwarf',leave:'ehtoss'}],
 ['bones','bones','m:back-crypt-bone','Bones Everywhere Basement','undead +5, raise any','Undead get +5. In any fight, discard a card to make any monster undead.',{ehbones:1}],
 ['topsy','spring','wall','Topsy-Turvy Lair','monster bonuses flip','Every bonus printed on a monster is doubled and turned around.',{ehtopsy:1}],
 ['shortcut','office','hextax','Shameless Shortcut Vault','level cards can cheat','A Go Up a Level card may be used as a cheat card. Taking it back discards the cheated item.',{ehshort:1}],
 ['coin','tavern','m:table-tavern','Coin-Ankle Deep Chamber','roam for 2, no selling','At the start of your turn you may take 2 treasures instead of kicking. No selling.',{ehcoin:1,nosell:1}],
 ['swap','party','uninvited','Switcheroo Sinkhole','sexes swapped','Everyone changes sex (-5 next fight). Another change here: up 1 level. Changes back on leaving.',{ehswap:1,enter:'ehsex',leave:'ehsexx'}],
 ['mule','barrel','m:back-cellar-oak','Pack Mule Mine','+1 hand, +1 Big item','Everyone has one more hand and may carry one more Big item.',{big:1,ehhand:1}],
 ['dead','slab','m:table-vault-stone','Extra Dead Abyss','every Mishap kills','Every Mishap also kills. If it already kills, lose 1 level too.',{ehdead:1}]]);
add('h',[
 ['reek','larder','sandwich','Reeking Gulch','monsters doubled','Every monster level is doubled, and so are single-use cards played against the heroes.',{ehreek:1}],
 ['back','attic','l8','Backwards Burrow','all backwards','Turns go the other way. Hand limit at the start of a turn. You run away only on 4 or less.',{ehback:1}],
 ['mall','taproom','snackstick','Mandatory Merriment Mall','any monster may join','All monsters are gift bringers and may join any fight. A gift monster counts double level.',{guests:1,ehmall:1}],
 ['poultry','hatch','uninvited','Poultry Bragging Parlor','chicken: +10','If you have a hen or chicken card in play, or eat chicken as you enter: +10 while here.',{enter:'ehhen',leave:'ehhenx'}],
 ['tower','junk','hexsock','Teetering Deck Tower','no hand limit','No hand limit. On the way out, extra cards go at once to the lowest-level player.',{hand:99,leave:'ehgive'}],
 ['adore','stage','sousaphone','Everybody Adores You','die x2, +1 treasure','Before a fight roll a die: add twice the number. Every monster gives 1 more treasure.',{ehadore:1}],
 ['primate','zoo','duckbill','Primate Playpen','a monkey in every fight','Every fight has a Little Monkey too: level 5, 1 treasure, Mishap of the weakest other monster.',{ehmonkey:1}],
 ['trickle','library','nerd','Trickle-Down Level Lair','lowest level up too','Whenever someone goes up, the lowest-level players go up 1 too. This can win.',{ehtrickle:1}],
 ['dropping','nursery','hugjuice','Ancient Droppings Den','monkeys +5','Every monster with Monkey, Ape or Kong in its name gets +5.',{ehape:1}],
 ['unmention','barber','hexhen','Unmentionables City-State','sex rules may be ignored','Rules and cards about sex may be ignored: they never count against the heroes. Gear stays until you leave.',{ehsexfree:1}],
 ['summit','slide','flipflops','Pickpocket Summit','-1 to run, lose an item','Everyone has -1 to run away. Every Mishap also costs an item.',{run:-1,ehpick:1}],
 ['flame','forge','shinhammer','Flaming Card Pile','all items are fire','Every item counts as a fire attack.',{ehflame:1}],
 ['slime','swamp','toads','Slime Suite','Orcs +5, Elves -5','Orcs get +5 in fights. Elves get -5.',{ehslime:1}],
 ['wading','morgue','gnawers','Zombie Wading Pool','undead join each fight','Each fight: roll, reveal that many doors; their monsters join as undead (undead +5). A helper: again.',{ehpool:1}],
 ['kitty','cloak2','mirrors','Kitty Crypt','cats +5','+5 for being a cat, +5 for a cat-like surname, +2 for cat ears. Monsters with C, A and T in the name: +5.',{enter:'ehkit',leave:'ehkitx'}],
 ['ghoul','chapel','favor','Secret Ghoul Society','undead +5','All undead monsters get +5.',{ehghoul:1}],
 ['glam','throne','title','Underworld Glamour Suburb','demons, undead x2','Demons and undead have double level, and any of them may join a fight.',{ehglam:1}],
 ['grin','gymroom','courage','Grinning Grotto','monsters +3','Every monster is hard to hit: +3.',{mon:3}],
 ['double','movers','porter','Seeing-Double Sanctum','twins, levels x2','A monster behind a kicked door brings its twin. Your level counts double in that fight.',{ehtwin:1}],
 ['design','hats','zaphat','Designer Label Dungeon','wear counts double','Headgear, armor and footgear give and sell double. Lose one of them: also lose 1 level.',{ehdesign:1}]]);
// the boxes are whole: back on sale, in alphabetical order
for(const k of ['e','h']){const i=XOUT.findIndex(e=>e.k===k);if(i<0)continue;const [e]=XOUT.splice(i,1),j=EXPS.findIndex(x=>x.k>k);EXPS.splice(j<0?EXPS.length:j,0,e)}
if(typeof SHORTY!=='undefined'){const s={'xe-p-fresh':'All dungeons go. One new one.','xe-p-ceil':'A player loses a level. Swap a dungeon.','xe-p-spring':'All go up a level. Lose a dungeon.','xe-p-squeeze':'You enter a new dungeon first.','xe-p-open':'One more dungeon opens.','xe-p-passed':'A discarded dungeon returns.','xe-p-pity':'Each lowest hero picks a new dungeon.','xe-p-zap':'Swap one dungeon for a new one.','xh-p-glass':'All bonuses swap their sign.','xh-p-low':'New dungeon: small folk keep hats.','xh-p-grim':'New dungeon: undead -5, +1 treasure.','xh-p-tryout':'Highest die rolls keep their dungeons.','xh-p-trade':'New dungeon. Trade items for levels.','xh-p-frolic':'All go up a level. New dungeon.','xh-p-loud':'Keep one dungeon, or party for a level.','xh-p-plain':'New dungeon. That is all.'};Object.assign(SHORTY,s);if(typeof SHORT!=='undefined')Object.assign(SHORT,s)}
})();
// which of our monsters have tentacles, are demons, or are bringers of gifts
for(const k of ['tentacles','xa-p-demon','xc-pond'])if(DEF[k])DEF[k].ehtent=1;
for(const k of ['inferno','hellmouse','xd-devil','xd-fireking','xd-skull','xc-clever2','imp','xb-p-fowl','xb-p-dancers'])if(DEF[k])DEF[k].ehdemon=1;
DEF['eh-monkey']={k:'eh-monkey',ref:'dk-eh-monkey',n:'The Little Monkey',t:'monster',d:'door',lvl:5,tr:1,lv:1,pic:(DEF['xb-p-monkeys']||{}).pic,x:'Turns up in every fight here.',badt:'The Mishap of the weakest other monster.',bad:[]};
// ---- helpers ----
const ehLive=()=>alive().filter(o=>!o.dead);
const ehSign=()=>G.ehflip?-1:1;
const ehHere=k=>!!k&&dunKeys().includes(k);
const ehWorn=id=>['head','armor','foot'].includes(cd(id).slot);
// a card that is only there for one fight (the monkey, a twin)
const ehFake=key=>{const id=G.ehn=(G.ehn||100000)+1;G.C[id]=key;(G.ehfake=G.ehfake||{})[id]=1;return id};
// a choice: a human answers, the computer at once
function ehAsk(p,f,opts,text,ai,data){const c=Object.assign({k:'eh',f,p:p.i},data);if(!opts.length)return;if(!p.human)return CONT.eh(c,ai());choose(p.i,/^(pity|passed|drop|keep)$/.test(f)?'ehdun':'eh',opts,c,text)}
// one dungeon goes: the player picks which when several are open
function ehDrop(p,then){const k=dunKeys();if(k.length>1)ehAsk(p,'drop',k,'Which dungeon is discarded?',()=>k[rnd(k.length)],{then});else if(then==='only')dunNext();else dunNext()}
function ehPool(){const cb=G.cb;if(!cb)return;const v=d6(),seen=[];for(let i=0;i<v;i++){const id=drawOne('door');if(id!=null)seen.push(id)}
  lg(-1,`The pool bubbles: ${v} door card${v>1?'s':''}: ${seen.map(cname).join(', ')}.`);
  for(const id of seen){if(cd(id).t!=='monster'||!G.cb){discard(id);continue}const was=undeadM({id,enh:[]})&&!!cd(id).undead;enterMonster(id,-1,false);const m=G.cb&&G.cb.mons.find(m=>m.id===id);if(m){m.und=1;if(was)m.ehz=5}}}
// ---- what a fight feels of the dungeons ----
{const {side,mon,run,enter,slips,sex,other,noItem,won,ai,aiMove}=P1;Object.assign(P1,{
  sex:(p,s)=>!!dn('ehsexfree',p)||sex(p,s),
  other:(a,b)=>!!dn('ehsexfree',a)||other(a,b),
  noItem:(p,c,cb)=>noItem(p,c,cb)||c.slot==='head'&&ehHere(G.ehlow)&&!['dwarf','halfling','gnome'].some(r=>isRace(p,r)),
  side(f,cb){let x=0;const s=ehSign();
    if(dn('ehslime',f))x+=s*((isRace(f,'orc')?5:0)-(isRace(f,'elf')?5:0));
    if(cb.ehtwin)x+=s*f.lvl;
    x+=s*((f.ehhen?10:0)+(f.ehkit||0));
    if(dn('ehsexfree',f)&&f.sexPen)x+=5;
    const items=f.eq.filter(e=>e.on&&e.to==null&&!curseOff(f,e));
    if(dn('ehdesign',f))x+=s*items.filter(e=>ehWorn(e.id)&&!noItem(f,cd(e.id),cb)).reduce((a,e)=>a+fullB(f,e.id),0);
    if(dn('ehflame',f)&&special(cb,'cold'))x+=items.filter(e=>!tagged(e.id,'fire')).reduce((a,e)=>a+fullB(f,e.id),0);
    return side(f,cb)+x},
  mon(m,cb,c,enh){const p=P(cb.who),fs=fighters(cb),s=ehSign(),lv=m.half?Math.ceil(c.lvl/2):c.lvl,dead=undeadM(m);let x=0;
    // bonuses printed on the monster: doubled and turned around, or turned by the looking glass
    const own=(c.vs||[]).filter(v=>fs.some(f=>vsHit(f,v,true))).reduce((a,v)=>a+v.b,0),all=(c.vs||[]).concat(...enh.map(id=>cd(id).vs||[]));
    const turn=(dn('ehtopsy',p)?-2:1)*s;x+=(turn-1)*own;
    if(dn('ehsexfree',p))for(const v of c.vs||[])if(v.sex&&v.b>0&&fs.some(f=>vsHit(f,v,true)))x-=turn*v.b;
    if(dn('ehelf',p))for(const v of c.vs||[])if(v.race==='elf'&&v.b>0&&fs.some(f=>f.half!=null&&!f.race.length)&&fs.some(f=>vsHit(f,v,true)))x-=turn*v.b;
    if(dn('ehflame',p))for(const v of all)if(v.tag==='fire'&&!fs.some(f=>vsHit(f,v,true))&&fs.some(f=>eqItems(f).length))x+=v.b;
    if(G.ehflip)x-=2*dn('mon',p);
    if(dn('ehreek',p)){x+=lv;if(m===cb.mons[0])x+=cb.os.reduce((a,o)=>a+(o.side==='m'&&o.v>0?o.v:0),0)}
    if(dn('ehmall',p)&&c.k==='xa-p-santa')x+=lv;
    if(dn('ehglam',p)&&(c.ehdemon||dead))x+=lv;
    if(dead&&dn('ehbones',p))x+=5*s;
    if(dead&&dn('ehghoul',p))x+=5*s;
    if(dead&&ehHere(G.ehgrim))x-=5*s;
    if(dn('ehape',p)&&/monkey|\bapes?\b|kong/i.test(c.n))x+=5*s;
    if(fs.some(f=>f.ehkit!=null)&&['c','a','t'].every(l=>c.n.toLowerCase().includes(l)))x+=5*s;
    if(dn('ehnoodle',p)&&c.ehtent&&fs.some(f=>sex(f,'f')))x+=5*s;
    return mon(m,cb,c,enh)+(m.ehz||0)+x},
  run(p,cb,mm){let x=run(p,cb,mm);if(!cb)return x;const r=(cb.runs||[]).find(r=>!r.done&&r.w===p.i),m=r&&runMon(r);
    if(m&&m.like!=null&&(G.ehfake||{})[m.id])x+=1;
    if(G.ehflip)x-=2*(dn('run',p)+(m?mdef(m).runm||0:0));return x},
  enter(id,first){if(enter(id,first))return true;const cb=G.cb;if(!first||!cb||!cb.mons.length)return;const p=P(cb.who);
    if(dn('ehtwin',p)&&cb.how==='kick'&&cb.mons.some(m=>m.id===id)){cb.ehtwin=1;cb.mons.push({id:ehFake(G.C[id]),enh:[],by:-1,like:id,src:id});lg(p.i,`Double vision: a second ${cd(id).n} stands there. Levels count double.`)}
    if(dn('ehmonkey',p)){cb.mons.push({id:ehFake('eh-monkey'),enh:[],by:-1});lg(p.i,'A little monkey joins the fight (level 5).')}
    if(dn('ehadore',p)){const v=d6();cb.pb+=2*v*ehSign();G.lastRoll={v,mod:0,need:0,who:p.i,ok:true,id:(G.lastRoll?G.lastRoll.id:0)+1,what:'gamble'};lg(p.i,`${p.nm} is adored: rolls ${v}, +${2*v}.`)}
    if(dn('ehpool',p))ehPool()},
  // extra treasure, counted when the fight is won
  won(cb){won(cb);const p=P(cb.who),all=cb.mons.map(m=>({d:mdef(m),dead:undeadM(m)}));let x=0;
    if(dn('ehadore',p))x+=all.length+cb.killed.length;
    if(ehHere(G.ehgrim))x+=all.filter(m=>m.dead).length;
    if(dn('ehnoodle',p)&&fighters(cb).some(f=>sex(f,'m')))x+=all.filter(m=>m.d.ehtent).length;
    return x},
  // die rolls to run away; backwards only a low one helps
  ok:(v,mod)=>dn('ehback')?v-mod<=4:v+mod>=R.RUN,
  bad(c){let l=(c.bad||[]).slice();if(c.k==='eh-monkey'&&G.cb){const o=G.cb.mons.filter(m=>mdef(m).k!=='eh-monkey').map(mdef).sort((a,b)=>a.lvl-b.lvl)[0];l=((o&&o.bad)||[]).slice()}
    if(dn('ehpick')){l.push(['loseany',1]);lg(-1,'Pickpocket Summit: an item is lost too.')}
    if(dn('ehdead')){if(l.some(o=>o[0]==='death'))l.unshift(['lvl',1]);else l.push(['death']);lg(-1,'Extra Dead Abyss: the Mishap is deadly.')}
    return l},
  // a curse on a kind of item takes any item but that kind
  ops(c){const l=c.ops||[];if(!dn('ehinv'))return l;return l.map(([k,a,b])=>k==='item'&&/^(head|armor|foot)/.test(a)?['ehexc',a.slice(0,a.endsWith('W')?-1:undefined),0]:k==='itemOr'?['ehexc',a.slice(0,-1),b]:k==='weapOr'?['ehexc','hands',a]:k==='pick'?['pick',a==='big'?'small':'big']:[k,a,b])},
  cursed(p,id){const c=cd(id);if(!dn('ehshare',p)||(c.ops||[]).some(o=>/^(pers|tax|alllvl|hippo)$/.test(o[0])))return;for(const o of ehLive())if(o!==p&&together(p,o))G.ops.push({p:o.i,op:['ehshare',id],src:id})},
  lost(p,id){if(dn('ehdesign',p)&&ehWorn(id)&&loseLv(p,1))lg(p.i,`${p.nm} is so ashamed to lose it: down 1 level.`)},
  worth:id=>dn('ehdesign')&&ehWorn(id)?2:1,
  turn(p){if(dn('ehback',p)&&!p.dead&&p.hand.length>handLimit(p)){queue(p,[['ehcharity']],null);runOps()}},
  // ---- moves the dungeons add ----
  more(s,out){if(!G.dun)return out;const p=P(s),cb=G.cb,inCb=G.phase==='combat'&&cb&&(cb.stage==='act'||cb.stage==='others'),my=s===G.active&&calmPh();
    const join=id=>{if(!out.some(m=>m.act==='join'&&m.card===id))out.push({act:'join',card:id})};
    if(inCb&&dn('ehonce',p)&&(cb.used['ehj'+s]))out=out.filter(m=>m.act!=='join'||(cd(m.card).undead||dn('undead',fgt()))&&cb.mons.some(undeadM));
    for(const id of p.hand){const c=cd(id);
      if(inCb&&c.t==='monster'&&dn('ehglam',p)&&(c.ehdemon||c.undead))join(id);
      if(inCb&&c.t==='level'&&dn('ehgrind',p))out.push({act:'ehboost',card:id,tgt:'p'},{act:'ehboost',card:id,tgt:'m'});
      if(inCb&&dn('ehbones',p))cb.mons.forEach((m,j)=>{if(!undeadM(m))out.push({act:'ehrise',card:id,tgt:j})});
      if(my&&c.t==='level'&&dn('ehshort',p))for(const e of p.eq)if(e.to==null&&e.cheat==null&&!cd(e.id).steed&&(!reqOK(p,cd(e.id))||!e.on&&(equipWhy(p,e.id)||bigWhy(p,e.id))))out.push({act:'ehcheat',card:id,tgt:e.id});
      if(my&&c.sp==='half'&&dn('ehelf',p)&&!p.race.length&&p.half==null)out.push({act:'play',card:id})}
    if(my&&dn('ehshort',p))for(const e of p.eq)if(e.cheat!=null&&cd(e.cheat).t==='level')out.push({act:'ehback',card:e.id});
    if(s===G.active&&G.phase==='main'&&dn('ehcoin',p))out.push({act:'ehroam'});
    return out},
  did(m,s){const p=P(s),cb=G.cb;
    if(m.act==='join'){if(cb&&dn('ehonce',p)&&!((cd(m.card).undead||dn('undead',fgt()))&&cb.mons.some(undeadM)))cb.used['ehj'+s]=1;return false}
    const take=id=>p.hand.splice(p.hand.indexOf(id),1);
    switch(m.act){
    case 'ehroam':{const h=p.hand.length;drawTo(p,'treasure',2+dn('tr',p));G.phase='post';G.fought=true;lg(s,`${p.nm} roams the corridors and picks up ${p.hand.slice(h).map(cname).join(' and ')}.`);break}
    case 'ehboost':{take(m.card);discard(m.card);if(m.tgt==='p')cb.pb+=10;else{cb.mb+=10;if(s!==cb.who&&s!==cb.help)note(cb.who,s,'boost')}lg(s,`${p.nm} throws ${cname(m.card)}: +10 for ${m.tgt==='p'?'the heroes':'the monsters'}.`);if(s!==cb.who||m.tgt==='m')reopen();break}
    case 'ehrise':{take(m.card);discard(m.card);const mm=cb.mons[m.tgt];mm.und=1;lg(s,`${p.nm} raises ${mdef(mm).n}: it is undead now.`);P1.spooked();reopen();break}
    case 'ehcheat':{take(m.card);inPlay(m.card);const e=p.eq.find(e=>e.id===m.tgt);e.cheat=m.card;e.on=true;lg(s,`${p.nm} cheats with ${cname(m.card)}: ${cname(e.id)} is in use.`);break}
    case 'ehback':{const e=p.eq.find(e=>e.id===m.card),l=e.cheat;delete e.cheat;e.hb=0;loseCard(p,e.id,'the cheat is taken back');p.hand.push(l);revalidate(p);lg(s,`${p.nm} takes ${cname(l)} back.`);break}
    default:return false}
    checkEnd();return true},
  label(m){const n=m.card!=null?cname(m.card):'';switch(m.act){
    case 'ehroam':return 'Roam: take 2 treasures, no kicking';case 'ehboost':return m.tgt==='p'?'+10 for the heroes':'+10 for the monsters';case 'ehrise':return `Discard: ${mdef(G.cb.mons[m.tgt]).n} becomes undead`;
    case 'ehcheat':return `Cheat with it: use ${cname(m.tgt)}`;case 'ehback':return `Take the level card back (lose ${n})`}},
  // ---- entering and leaving ----
  dun(e,all){const each=op=>{for(const o of all)if(!o.dead)G.ops.push({p:o.i,op:[op],src:null})},flip=o=>{if(!o.nosex&&!P1.both(o)){o.sex=o.sex==='m'?'f':'m';o.sexPen=true}};
    switch(e){
    case 'ehjack':case 'ehanc':for(const o of all.slice().sort((a,b)=>a.lvl-b.lvl))if(!o.dead)G.ops.push({p:o.i,op:['ehtake',e==='ehjack'?'class':'race'],src:null});break;
    case 'ehclassx':case 'ehracex':each('trim');break;
    case 'ehelfx':for(const o of all)fixDual(o);break;
    case 'ehsex':for(const o of all){flip(o);o.ehsx=o.sex}lg(-1,'Everyone changes sex.');each('ehring');break;
    case 'ehsexx':for(const o of all)if(o.ehsx!=null){flip(o);delete o.ehsx}break;
    case 'ehtoss':case 'ehgive':case 'ehhen':case 'ehkit':each(e);break;
    case 'ehhenx':for(const o of all)delete o.ehhen;break;
    case 'ehkitx':for(const o of all)delete o.ehkit;break}
    if(G.phase==='setup')runOps()},
  // ---- the portals ----
  portal(p,pk){G.ehflip=0;switch(pk){
    case 'ehfresh':case 'ehplain':dunNext();break;
    case 'ehceil':{const o=ehLive().map(o=>o.i),top=ehLive().filter(o=>o!==p).sort((a,b)=>b.lvl-a.lvl)[0];ehAsk(p,'ceil',o,'Who loses a level?',()=>top?top.i:p.i);break}
    case 'ehspring':for(const o of ehLive())gainLv(o,1,'spring cleaning',false);if(dunKeys().length>1)ehAsk(p,'drop',dunKeys(),'Which dungeon is discarded?',()=>dunKeys()[rnd(dunKeys().length)],{leave:1});else dunNext();break;
    case 'ehsqueeze':soloDoor(p);break;
    case 'ehopen':dunNext(1);break;
    case 'ehzap':ehDrop(p);break;
    case 'ehpassed':if(G.dunX.length)ehAsk(p,'passed',G.dunX.slice(),'Which old dungeon comes back?',()=>G.dunX[rnd(G.dunX.length)]);else dunNext(1);break;
    case 'ehpity':{if(dunKeys().length)dunEnter(null);G.dunD=shuffle(G.dunD.concat(G.dunX));G.dunX=[];const low=Math.min(...ehLive().map(o=>o.lvl));G.ehpick=[];
      for(const o of ehLive())if(o.lvl===low)G.ops.unshift({p:o.i,op:['ehpity'],src:null});const n=ehLive().filter(o=>o.lvl===low).length;G.ops.splice(n,0,{p:p.i,op:['ehpitied'],src:null});break}
    case 'ehglass':G.ehflip=1;lg(-1,'Through the looking glass: bonuses and penalties swap their sign.');break;
    case 'ehlow':dunNext();G.ehlow=G.dun;for(const o of alive())revalidate(o);break;
    case 'ehgrim':dunNext();G.ehgrim=G.dun;break;
    case 'ehtryout':{if(dunKeys().length)dunEnter(null);const l=ehLive().map(o=>({o,k:dunDraw(),v:d6()})).filter(x=>x.k),top=Math.max(...l.map(x=>x.v));
      for(const x of l)lg(x.o.i,`${x.o.nm} gets ${DUN[x.k].n} and rolls ${x.v}.`);for(const x of l)if(x.v<top)G.dunX.push(x.k);l.filter(x=>x.v===top).forEach((x,i)=>dunEnter(x.k,i>0));break}
    case 'ehtrade':dunNext();for(const o of ehLive())G.ops.push({p:o.i,op:['ehtrade'],src:null});break;
    case 'ehfrolic':for(const o of ehLive())gainLv(o,1,'the frolic',false);dunNext();break;
    case 'ehloud':{const k=dunKeys();if(k.length>1)ehAsk(p,'keep',k,'Which dungeon stays open?',()=>k[0]);else if(k.length)ehAsk(p,'party',['Stay and party: +1 level','A new dungeon'],'Party here, or move on?',()=>p.lvl<R.CAPL?'Stay and party: +1 level':'A new dungeon');else dunNext();break}
    default:dunNext()}},
  // after every move
  slips(){slips();if(!G.dunD)return;for(const id in G.ehfake||{}){const n=+id;for(const z of [G.dd,G.door]){const i=z.indexOf(n);if(i>=0){z.splice(i,1);(G.rip=G.rip||[]).push(n)}}}
    if(G.winner)return;
    if(dn('ehtrickle')&&G.ehlv)for(const r of G.pl.filter(o=>o.lvl>G.ehlv[o.i])){const low=Math.min(...ehLive().map(o=>o.lvl));for(const o of ehLive())if(o!==r&&o.lvl===low&&!G.winner&&gainLv(o,1,'the trickle',true))lg(o.i,`${o.nm} goes up a level too.`)}
    if(dn('ehswap'))for(const o of ehLive()){if(o.ehsx!=null&&o.sex!==o.ehsx&&gainLv(o,1,'the switch',false))lg(o.i,`${o.nm} changed sex here: up a level.`);o.ehsx=o.sex}
    const cb=G.cb;if(cb&&cb.help>=0&&dn('ehpool',P(cb.who))&&!cb.ehz2&&cb.stage!=='run'&&!G.q){cb.ehz2=1;ehPool();if(G.cb)reopen()}
    G.ehlv=G.pl.map(o=>o.lvl);if(!G.q&&G.ops.length)runOps()},
  ai(p,opts,c){return ai(p,opts,c)},
  aiMove(p,vm){const m0=aiMove(p,vm);if(m0)return m0;const cb=G.cb,f=(a,t)=>vm.find(m=>m.act===a&&(t===undefined||m.tgt===t));
    if(!G.dun)return null;
    if(!cb){if(f('ehroam')&&p.lvl<R.CAPL&&pStr(p)<10)return f('ehroam');return vm.find(m=>m.act==='ehcheat'&&fullB(p,m.tgt)>=3)||null}
    if(cb.stage==='run')return null;const mine=p.i===cb.who||p.i===cb.help,gap=monStr(cb)-sideStr(cb),win=winning(cb);
    if(mine&&!win&&gap<10&&f('ehboost','p'))return f('ehboost','p');
    if(!mine&&win&&P(cb.who).lvl+fightLv(cb)>=R.CAPL){if(-gap<10&&f('ehboost','m'))return f('ehboost','m');if(-gap<5&&f('ehrise'))return f('ehrise')}
    return null}
})}
Object.assign(CONT,{
  eh(c,v){const p=P(c.p);
    switch(c.f){
    case 'ceil':{const o=P(v);if(loseLv(o,1))lg(o.i,`${p.nm} lets the ceiling fall on ${o.nm}: down a level.`);ehDrop(p);break}
    case 'drop':if(DUN[v]){dunLeave(v);if(!c.leave)dunNext(1)}break;
    case 'passed':{const i=G.dunX.indexOf(v);if(i>=0){G.dunX.splice(i,1);dunEnter(v,true)}break}
    case 'keep':for(const k of dunKeys())if(k!==v)dunLeave(k);break;
    case 'party':if(/^Stay/.test(v))gainLv(p,1,'the party',false);else dunNext();break;
    case 'pity':G.ehpick.push(v);break;
    case 'take':{const i=G.dd.indexOf(v),z=i>=0?G.dd:G.door,j=z.indexOf(v);if(j<0)break;z.splice(j,1);if(z===G.door&&G.phase!=='setup')shuffle(G.door);inPlay(v);p.hand.push(v);lg(p.i,`${p.nm} takes ${cname(v)}.`);
      const t=cd(v).t,have=t==='class'?p.cls:p.race,cap=capOf(t==='class'?p.sup:p.half,t,p),dual=t==='class'?p.sup:p.half;
      if(have.length<cap&&!have.some(x=>cd(x).k===cd(v).k)&&(dual!=null||!have.length||dn('eh'+t,p)))ehAsk(p,'use',['Play it now','Keep it in hand'],`Play ${cname(v)}?`,()=>'Play it now',{id:v});break}
    case 'use':if(/^Play/.test(v)&&p.hand.includes(c.id)){const z=cd(c.id).t==='class'?p.cls:p.race;p.hand.splice(p.hand.indexOf(c.id),1);z.push(c.id);revalidate(p)}break;
    case 'ring':if(/^Keep/.test(v)){const r=P1.ringOf(p);if(r===undefined)break;if(p.hand.includes(r)){p.hand.splice(p.hand.indexOf(r),1);discard(r)}else loseCard(p,r);p.sex=p.sex==='m'?'f':'m';p.ehsx=p.sex;p.sexPen=false;lg(p.i,`${p.nm}'s ring keeps them as they were.`);revalidate(p)}break;
    case 'curse':if(/^Use/.test(v)){const r=P1.ringOf(p);if(r!==undefined){if(p.hand.includes(r)){p.hand.splice(p.hand.indexOf(r),1);discard(r)}else loseCard(p,r);lg(p.i,`${p.nm} is safe from the shared curse.`);break}}queue(p,P1.ops(cd(c.id)),c.id,true);break;
    case 'toss':spend(p,v);G.ops.unshift({p:p.i,op:[c.op],src:null});break;
    case 'give':{const i=p.hand.indexOf(v);if(i<0)break;p.hand.splice(i,1);if(c.to>=0){P(c.to).hand.push(v);lg(p.i,`${p.nm} gives a card to ${P(c.to).nm}.`)}else discard(v);G.ops.unshift({p:p.i,op:[c.op],src:null});break}
    case 'exc':if(typeof v==='number'){loseCard(p,v);revalidate(p)}break;
    case 'trade':if(typeof v==='number'){spend(p,v);if(gainLv(p,1,'a trade-in',false))lg(p.i,`${p.nm} trades ${cname(v)} for a level.`);G.ops.unshift({p:p.i,op:['ehtrade'],src:null})}break;
    case 'hen':if(/^Yes/.test(v))p.ehhen=1;break;
    case 'kit':p.ehkit=+(/\d+/.exec(v)||[0])[0];break}}
});
Object.assign(OPS2,{
  ehtake(p,op){const t=op[1];if(p.dead)return;const seen=new Set(),l=G.dd.concat(G.door).filter(id=>cd(id).t===t&&!seen.has(cd(id).k)&&seen.add(cd(id).k));
    ehAsk(p,'take',l,`Take a ${t}.`,()=>{const have=(t==='class'?p.cls:p.race).map(id=>cd(id).k);return l.find(id=>!have.includes(cd(id).k))||l[0]})},
  ehring(p){if(P1.ringOf(p)===undefined)return;ehAsk(p,'ring',['Change','Keep your sex (use the ring)'],'Everyone changes sex. Use your ring?',()=>'Change')},
  ehshare(p,op){const c=cd(op[1]);if(p.dead||eqItems(p).some(x=>cd(x).sp==='tinfoil'))return;const go=()=>'Take the curse';
    if(P1.ringOf(p)!==undefined)ehAsk(p,'curse',['Use your ring','Take the curse'],`${c.n} hits you too.`,()=>aiWantsWard(p,c)?'Use your ring':'Take the curse',{id:op[1]});else CONT.eh({f:'curse',p:p.i,id:op[1]},go())},
  ehtoss(p){if(p.dead||p.hand.length<=handLimit(p))return;ehAsk(p,'toss',p.hand.slice(),'Too many cards now: discard one.',()=>p.hand.slice().sort((a,b)=>cardValue(p,a)-cardValue(p,b))[0],{op:'ehtoss'})},
  ehgive(p,op){if(p.dead||p.hand.length<=handLimit(p))return;const o=ehLive().filter(o=>o!==p).sort((a,b)=>a.lvl-b.lvl)[0],to=o&&o.lvl<p.lvl?o.i:-1;
    ehAsk(p,'give',p.hand.slice(),to<0?'Too many cards: discard one.':`Too many cards: give one to ${o.nm}.`,()=>p.hand.slice().sort((a,b)=>cardValue(p,a)-cardValue(p,b))[0],{op:op[0],to})},
  ehcharity(p){OPS2.ehgive(p,['ehcharity'])},
  ehexc(p,op){const [,z,n]=op,l=itemPool(p,'any').filter(id=>z==='hands'?!cd(id).hands:cd(id).slot!==z);if(!l.length){if(n)applyOp(p,['lvl',n],null);return}ehAsk(p,'exc',l,'Choose an item to lose.',()=>l.slice().sort((a,b)=>itemWorth(p,a)-itemWorth(p,b))[0])},
  ehpity(p){const l=G.dunD.slice(G.ehpick.length*3,G.ehpick.length*3+3);ehAsk(p,'pity',l,'Pick the next dungeon.',()=>l[rnd(l.length)])},
  ehpitied(){const l=(G.ehpick||[]).filter(k=>G.dunD.includes(k));G.ehpick=null;for(const k of l)G.dunD.splice(G.dunD.indexOf(k),1);G.dunD=shuffle(G.dunD);l.forEach((k,i)=>dunEnter(k,i>0))},
  ehtrade(p){const l=itemPool(p,'any');if(p.dead||!l.length||p.lvl>=R.CAPL)return;ehAsk(p,'trade',l.concat('That is enough'),'Discard an item for a level?',()=>p.eq.find(e=>!e.on&&l.includes(e.id))?.id??'That is enough')},
  ehhen(p){if(p.eq.map(e=>e.id).concat(p.curse).some(id=>/\b(hen|chicken)\b/i.test(cname(id)))){p.ehhen=1;lg(p.i,`${p.nm} struts: a hen is in play, +10.`);return}ehAsk(p,'hen',['No chicken','Yes, I am eating chicken'],'Are you eating real chicken right now?',()=>'No chicken')},
  ehkit(p){p.ehkit=0;ehAsk(p,'kit',['None of these','Cat ears on my head: +2','Cat-like surname: +5','Surname and ears: +7','I am a cat: +5','A cat with a cat-like surname: +10'],'Kitty Crypt: which is true for you?',()=>'None of these')}
});

wildFaces(); // the second faces for the boxes loaded after wilds.js
