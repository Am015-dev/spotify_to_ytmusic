// rule tests of the five expansions, one position each. Run: node x-test.js      node x-test.js force = every new card and dungeon forced into play
const {load}=require('./xsim.js');const {run,errs}=load();
run(`globalThis.inst=(k)=>{const id=Object.keys(G.C).map(Number).find(i=>G.C[i]===k&&[G.door,G.tr,G.dd,G.td].some(z=>z.includes(i)));if(id==null)throw new Error('no free '+k);for(const z of [G.door,G.tr,G.dd,G.td]){const j=z.indexOf(id);if(j>=0)z.splice(j,1)}return id};
globalThis.start=(ex,n)=>{DEFEX={};ex.split('').forEach(e=>DEFEX[e]=true);setSeed(77);newGame('ai',n||3);G.pl.forEach(p=>{p.hand.forEach(id=>(cd(id).d==='door'?G.door:G.tr).unshift(id));p.hand=[];p.eq=[];p.race=[];p.cls=[];p.lvl=3;p.sex='m';p.human=false});G.phase='main';G.active=0;G.setupI=99;G.win=null;G.log=[];G.dun=null;if(G.dunD)G.dunD=DUNS.map(d=>d.k);G.dunX=[]};
globalThis.give=(s,k)=>{const id=inst(k);P(s).hand.push(id);return id};globalThis.wear=(s,k)=>{const id=inst(k);P(s).eq.push({id,on:true});return id};
globalThis.race=(s,k)=>P(s).race.push(inst(k));globalThis.cls=(s,k)=>P(s).cls.push(inst(k));
globalThis.fight=(s,k)=>{const id=inst(k);G.active=s;startCombat(s,id,'kick');return G.cb};globalThis.topDoor=k=>{const id=inst(k);G.door.push(id);return id};globalThis.dungeon=k=>{G.dunD=G.dunD.filter(x=>x!==k);dunEnter(k)};
globalThis.die6=v=>{for(let r=1;r<9000;r++){G.rng=r;if(d6()===v){G.rng=r;return}}};
globalThis.go=(a,s,x)=>{const m=validMoves(s).find(m=>m.act===a&&Object.entries(x||{}).every(([k,v])=>m[k]===v));if(!m)throw new Error('no move '+a+' in '+validMoves(s).map(mvKey).join(' '));const r=performMove(m,s);if(!r.success)throw new Error(r.error)};
globalThis.can=(a,s,x)=>validMoves(s).some(m=>m.act===a&&Object.entries(x||{}).every(([k,v])=>m[k]===v));globalThis.win=()=>{go('fight',G.cb.who);for(let i=0;i<9&&G.cb;i++)go('pass',sideToAct())}`);
const T=[
['all off: 168 cards, no dungeon','start("");return Object.keys(G.C).length===168&&G.dun==null'],
['one switch adds only its own cards','start("a");return Object.values(G.C).includes("xa-orc")&&!Object.values(G.C).some(k=>/^x[b-e]/.test(k))'],
['a mixed set brings the crossover copies','start("ab");return Object.values(G.C).filter(k=>k==="xa-orc").length===5'],
['Orc may lose a level instead of a curse','start("a");race(0,"xa-orc");P(0).human=true;wear(0,"stompy");applyCurse(P(0),inst("hexsock"),1);const q=G.q.kind;go("opt",0,{opt:"yes"});return q==="orc"&&P(0).lvl===2&&P(0).eq.length===1'],
['an Orc at level 1 takes the curse','start("a");race(0,"xa-orc");P(0).human=true;P(0).lvl=1;wear(0,"stompy");applyCurse(P(0),inst("hexsock"),1);return !G.q&&P(0).eq.length===0'],
['Orc alone, more than 10 ahead: one extra level','start("a");race(0,"xa-orc");P(0).lvl=6;wear(0,"boulderitem");wear(0,"title");fight(0,"imp");const d=sideStr(G.cb)-monStr(G.cb);win();return d===11&&P(0).lvl===8'],
['Orc exactly 10 ahead: no extra level','start("a");race(0,"xa-orc");P(0).lvl=5;wear(0,"boulderitem");wear(0,"title");fight(0,"imp");const d=sideStr(G.cb)-monStr(G.cb);win();return d===10&&P(0).lvl===6'],
['New House Rules: everyone loses a level','start("a");applyCurse(P(0),inst("xa-rules"),1);return G.pl.every(p=>p.lvl===2)'],
['Garlic Cloud: no helper in the next fight, then gone','start("a");applyCurse(P(0),inst("xa-stink"),1);fight(0,"horde");const no=!can("ask",0);endCombat();return no&&!P(0).curse.length'],
['Twiggy Helmet stops a rival’s curse, not a door curse','start("a");wear(0,"xa-twigs");wear(0,"stompy");applyCurse(P(0),inst("hexsock"),1);const a=P(0).eq.length;applyCurse(P(0),inst("hexsock"),0,true);return a===2&&P(0).eq.length===1'],
['Throwing Boulder: +4 and -1 to run','start("a");wear(0,"xa-siege");fight(0,"horde");return itemBonus(P(0))===4&&runMod(P(0),G.cb,G.cb.mons[0])===-1'],
['Ghost in a Bottle: a winning fighter must run','start("a");P(0).lvl=9;give(1,"xa-ghost");fight(0,"imp");go("fight",0);go("play",1);return !G.out.won&&P(0).lvl<10'],
['fire weakens the Family Oak by 4','start("a");fight(0,"xa-oak");const a=monStr(G.cb);wear(0,"xa-branch");return a===8&&monStr(G.cb)===4'],
['Hug Juice after Parrotify loses no card','start("");give(0,"parrot");give(0,"hugjuice");fight(0,"wyrm");enterMonster(inst("imp"),1);go("play",0,{tgt:0});go("play",0);return !checkInvariants().length'],
['Gnome alone adds a monster from the hand, once','start("b");race(0,"xb-gnome");give(0,"imp");give(0,"rooster");const id=give(0,"wyrm");fight(0,"horde");const a=sideStr(G.cb);go("phantom",0,{card:id});return sideStr(G.cb)===a+20&&!can("phantom",0)&&!can("ask",0)'],
['no illusion with a helper','start("b");race(0,"xb-gnome");give(0,"wyrm");fight(0,"horde");G.cb.help=1;return !can("phantom",0)'],
['monsters take a Gnome for a Halfling','start("b");race(0,"xb-gnome");fight(0,"xb-bear");return monStr(G.cb)===19'],
['+1 for items starting with G or N','start("b");race(0,"xb-gnome");wear(0,"xb-gilded");wear(0,"rascal");return itemBonus(P(0))===5'],
['the Sniffer never catches a Gnome','start("b");race(0,"xb-gnome");P(0).lvl=1;fight(0,"sniffer");go("run",0);return G.out.runs[0].ok'],
['Bard: a higher roll and the rival helps for free','start("b");cls(0,"xb-bard");give(0,"imp");fight(0,"horde");let ok=0;for(let r=1;r<99&&!ok;r++){const s=JSON.stringify(G);G.rng=r;go("enthrall",0,{tgt:1});if(G.lastRoll.ok)ok=G.cb.help===1&&G.cb.offer===0;else G=JSON.parse(s)}return !!ok'],
['Bard: not for the last level','start("b");cls(0,"xb-bard");give(0,"imp");P(0).lvl=9;fight(0,"wyrm");return !can("enthrall",0)'],
['Bard draws one extra treasure and throws one back','start("b");cls(0,"xb-bard");P(0).human=true;P(0).lvl=5;G.td.push(inst("pile"));fight(0,"imp");win();const q=G.q.opts.length;go("pick",0,{opt:0});return q===2&&P(0).hand.length===1&&!checkInvariants().length'],
['Off-Key Parrot: +5 against a Bard','start("b");cls(0,"xb-bard");fight(0,"xb-parrot");return monStr(G.cb)===6'],
['Duck-Billed Bear: armor saves the level','start("b");wear(0,"jerkin");queue(P(0),[["lvlNoArmor",1]],null);runOps();const a=P(0).lvl;P(0).eq=[];applyOp(P(0),["lvlNoArmor",1]);return a===3&&P(0).lvl===2'],
['Springy Shiv lets anyone backstab','start("b");wear(1,"xb-spring");give(1,"imp");fight(0,"horde");G.cb.stage="others";G.cb.ord=[1];G.cb.oi=0;return can("backstab",1,{tgt:0})'],
['Nightcap Bottle sends the helper away','start("b");give(1,"xb-apathy");fight(0,"horde");G.cb.help=2;G.cb.stage="others";G.cb.ord=[1];G.cb.oi=0;go("play",1);return G.cb.help===-1'],
['one steed each: a new one replaces the old','start("c");const a=give(0,"xc-pony"),b=give(0,"xc-wyrm");go("play",0,{card:a});const s=pStr(P(0));go("play",0,{card:b});return s===5&&pStr(P(0))===8&&P(0).eq.length===1&&G.dd.includes(a)'],
['a borrowed steed replaces mine','start("c");wear(0,"xc-pony");const w=wear(1,"xc-wyrm");give(0,"borrow");P(0).lvl=2;fight(0,"xc-stump");go("play",0);return P(0).eq.length===1&&P(0).eq[0].id===w&&!checkInvariants().length'],
['a steed is Big but costs no Big slot','start("c");wear(0,"xc-pony");return bigCount(P(0))===0&&itemPool(P(0),"big").length===1&&itemPool(P(0),"small").length===0'],
['a Thief cannot pocket a steed','start("c");cls(0,"thief");give(0,"imp");wear(1,"xc-pony");return !can("steal",0)'],
['a steed’s run number replaces the rider’s','start("c");race(0,"elf");wear(0,"sneakers");wear(0,"xc-stone");fight(0,"horde");return runMod(P(0),G.cb,G.cb.mons[0])===-1'],
['Racing Rooster always gets away, but not from the inescapable','start("c");wear(0,"xc-rooster");fight(0,"horde");go("run",0);const a=G.out.runs[0].ok;start("c");wear(0,"xc-rooster");P(0).lvl=1;fight(0,"mites");enterMonster(inst("horde"),1);go("run",0);return a&&!G.out.runs[0].ok'],
['a slow steed can be left behind before the roll','start("c");P(0).human=true;const id=wear(0,"xc-stone");fight(0,"horde");go("run",0);const k=G.q.kind;go("opt",0,{opt:"yes"});return k==="shed"&&G.dd.includes(id)'],
['a wild steed: twice its bonus, 1 level, 1 treasure','start("c");P(0).human=true;P(0).lvl=8;topDoor("xc-grif");kick();const k=G.q.kind;go("opt",0,{opt:"yes"});const s=monStr(G.cb);win();return k==="wild"&&s===6&&P(0).lvl===9&&G.out.tr===1'],
['a wild steed can be kept','start("c");P(0).human=true;const id=topDoor("xc-grif");kick();go("opt",0,{opt:"no"});return P(0).hand.includes(id)&&G.phase==="after"'],
['a steed cannot be fought from the hand','start("c");give(0,"xc-pony");G.phase="after";return !can("trouble",0)'],
['steed gear counts only while riding','start("c");const g=give(0,"xc-pepper");go("play",0,{card:g});const a=pStr(P(0));const s=give(0,"xc-pony");go("play",0,{card:s});const b=pStr(P(0));dropSteed(P(0));checkEnd();return a===3&&b===8&&pStr(P(0))===3'],
['one hireling each, and it adds its bonus','start("c");const a=give(0,"xc-guard"),b=give(0,"xc-monk");go("play",0,{card:a});const s=pStr(P(0));go("play",0,{card:b});return s===5&&pStr(P(0))===4&&G.dd.includes(a)'],
['a hireling takes the fall, even from the inescapable','start("c");P(0).human=true;const a=give(0,"xc-budget");go("play",0,{card:a});P(0).lvl=1;fight(0,"mites");enterMonster(inst("horde"),1);go("run",0);const k=G.q.kind;go("opt",0,{opt:"yes"});return k==="fall"&&P(0).hire==null&&!P(0).dead&&G.out.runs.every(r=>r.ok)'],
['without steed sets a Porter does not take the fall','start("a");P(0).human=true;P(0).hire=inst("porter");fight(0,"horde");go("run",0);return !G.q||G.q.kind!=="fall"'],
['Cheerful Monk: +3 against undead','start("c");P(0).hire=inst("xc-monk");fight(0,"xc-knight");return sideStr(G.cb)===6'],
['Dwarf with a Backpack: two more Big items','start("c");P(0).hire=inst("xc-carrier");return bigCap(P(0))===3'],
['A Better Offer takes the rival’s hireling','start("c");P(1).hire=inst("xc-guard");give(0,"xc-offer");go("play",0,{tgt:1});return P(1).hire==null&&G.C[P(0).hire]==="xc-guard"'],
['Pond Full of Arms takes the steed, not a level','start("c");wear(0,"xc-pony");applyOp(P(0),["steedOr",2]);const a=P(0).lvl;applyOp(P(0),["steedOr",2]);return a===3&&P(0).eq.length===0&&P(0).lvl===1'],
['Glue Underfoot: -2 to run once','start("c");applyCurse(P(0),inst("xc-glue"),1);fight(0,"horde");const a=runMod(P(0),G.cb,G.cb.mons[0]);endCombat();return a===-2&&!P(0).curse.length'],
['Ranger tames: pays its treasures in cards, no level, no treasure','start("d");cls(0,"xd-ranger");for(const k of ["imp","rooster","mites","slurper","hellmouse"])give(0,k);fight(0,"horde");go("tame",0,{tgt:0});return P(0).lvl===3&&P(0).hand.length===2&&steedB(P(0))===3&&pStr(P(0))===6&&G.phase==="post"&&!checkInvariants().length'],
['taming needs enough cards','start("d");cls(0,"xd-ranger");give(0,"imp");fight(0,"horde");return !can("tame",0)'],
['a tamed monster replaces the old steed','start("d");cls(0,"xd-ranger");const s=wear(0,"xd-worm");give(0,"rooster");fight(0,"imp");go("tame",0,{tgt:0});return G.dd.includes(s)&&steedB(P(0))===1'],
['a tamed monster is no item','start("d");P(0).tame=inst("horde");return !itemPool(P(0),"any").length&&!sellable(P(0)).length'],
['a tamed monster stays when the class goes','start("d");cls(0,"xd-ranger");P(0).tame=inst("horde");applyOp(P(0),["cls","all"]);return steedB(P(0))===3'],
['with two monsters the tamed one helps against the other','start("d");cls(0,"xd-ranger");for(const k of ["rooster","mites","slurper"])give(0,k);fight(0,"horde");enterMonster(inst("imp"),1);go("tame",0,{tgt:0});return G.cb&&G.cb.mons.length===1&&sideStr(G.cb)===6'],
['The Laughing Twins: -2 for a Wizard, -5 for fire','start("d");cls(0,"wizard");fight(0,"xd-laugh");const a=monStr(G.cb);wear(0,"blazing");return a===14&&monStr(G.cb)===9'],
['laugh to death without headgear','start("d");const h=wear(0,"bucket");applyOp(P(0),["headOrDie"]);const a=P(0).dead;applyOp(P(0),["headOrDie"]);return !a&&P(0).dead'],
['a game with dungeons starts in one','DEFEX={e:true};setSeed(5);newGame("ai",4);return !!DUN[G.dun]&&G.dunD.length===17'],
['a portal behind the door: new dungeon, then another door','start("e");dungeon("wind");topDoor("imp");topDoor("xe-red");kick();return G.dun!=="wind"&&G.cb&&G.C[G.cb.mons[0].id]==="imp"'],
['a portal from the hand: once a turn, draws a door card','start("e");give(0,"xe-red");give(0,"xe-red");const n=P(0).hand.length;go("play",0);return !!G.dun&&P(0).hand.length>=n&&!can("play",0,{card:P(0).hand.find(i=>G.C[i]==="xe-red")})'],
['no portal in a fight','start("e");const id=give(0,"xe-red");fight(0,"imp");return !can("play",0,{card:id})'],
['four cards buy an exit','start("e");dungeon("wind");for(const k of ["imp","rooster","mites","slurper"])give(0,k);go("exit",0);return G.dun!=="wind"&&!P(0).hand.length'],
['Rubble Slide: a rival loses a level','start("e");P(2).lvl=5;dunMove(P(0),"cave");return P(2).lvl===4'],
['Ray of Daylight: no dungeon','start("e");dungeon("wind");dunMove(P(0),"out");return G.dun==null&&!checkInvariants().length'],
['Long Tunnel: the lowest go up','start("e");P(1).lvl=1;G.dunD=["wind"];dunMove(P(0),"low");return P(1).lvl===2&&P(0).lvl===3'],
['Flooded Cave +2, Cold Stone Floor -2, never below 1','start("e");fight(0,"horde");const a=monStr(G.cb);dungeon("pool");const b=monStr(G.cb);dungeon("slab");const c=monStr(G.cb);start("e");dungeon("slab");fight(0,"imp");return a===10&&b===12&&c===8&&monStr(G.cb)===1'],
['Barrel Cellar: two Big items, one goes on leaving','start("e");dungeon("barrel");wear(0,"boulderitem");wear(0,"stepstool");const a=bigCap(P(0));dungeon("wind");return a===2&&bigCount(P(0))===1'],
['Hall of Bones: a Cleric turns anything','start("e");dungeon("bones");cls(0,"cleric");give(0,"rooster");fight(0,"horde");return can("turn",0)'],
['Brass Corridor: any monster may join','start("e");give(1,"imp");fight(0,"horde");G.cb.stage="others";G.cb.ord=[1];G.cb.oi=0;const a=can("join",1);dungeon("brass");return !a&&can("join",1)'],
['Golden Vault: 1 extra treasure','start("e");dungeon("vault");fight(0,"imp");win();return G.out.tr===2'],
['Tavern Table: a treasure for everyone','start("e");G.td.push(inst("pile"));dungeon("tavern");return G.pl.every(p=>p.hand.length===1)'],
['Glue Corridor -1, Windy Passage +1','start("e");fight(0,"horde");dungeon("glue");const a=runMod(P(0),G.cb,G.cb.mons[0]);dungeon("wind");return a===-1&&runMod(P(0),G.cb,G.cb.mons[0])===1'],
['Beetle Floor: no level cards, no selling, kills count','start("e");dungeon("beetle");give(0,"l1");wear(0,"kneepads");wear(0,"antler");const a=can("play",0),b=can("sell",0);gainLv(P(0),1,"x",false);const c=P(0).lvl;fight(0,"imp");win();return !a&&!b&&c===3&&P(0).lvl===4'],
['Mirror Gallery swaps and swaps back','start("e");dungeon("mirror");const a=P(0).sex;dungeon("wind");return a==="f"&&P(0).sex==="m"'],
['Old Family Tree: everyone is an Elf too','start("e");dungeon("tree");wear(0,"longbow");return isRace(P(0),"elf")&&!checkInvariants().length'],
['Greedy Chest: no charity, Dwarves go up','start("e");race(1,"dwarf");dungeon("chest");P(0).lvl=9;return P(1).lvl===4&&!charityTargets(P(0)).length'],
['Purple Smoke Room: a curse hits everyone','start("e");dungeon("smoke");applyCurse(P(0),inst("hexlvl"),1);return G.pl.every(p=>p.lvl===2)'],
['Scroll Room: wear anything, off again on leaving','start("e");dungeon("scroll");const id=give(0,"mace");go("play",0);const a=P(0).eq[0].on;dungeon("wind");return a&&!P(0).eq[0].on'],
['Scroll Room: an ex-Dwarf still has to drop extra Big items','start("e");dungeon("scroll");race(0,"dwarf");wear(0,"boulderitem");wear(0,"stepstool");const a=bigCount(P(0));dropTrait(P(0),P(0).race[0]);return a===2&&bigCount(P(0))===1'],
['Goblin Office: 700 gold buys a level','start("e");dungeon("office");const id=give(0,"flipflops");const ok=performMove({act:"sell",cards:String(id)},0).success;return ok&&P(0).lvl===4'],
['Party Room: the helper goes up too, never to 10','start("e");dungeon("party");P(1).lvl=9;P(2).lvl=5;fight(0,"imp");G.cb.help=2;win();const a=P(2).lvl;fight(0,"rooster");G.cb.help=1;win();return a===6&&P(1).lvl===9'],
['Spring Wall Room: nobody can help','start("e");dungeon("spring");fight(0,"horde");return !can("ask",0)'],
['new cards come early: every hero opens with one','for(const s of ["a","b","c","d","e","abcde"])for(let sd=1;sd<=60;sd++){setSeed(sd);DEFEX={};s.split("").forEach(e=>DEFEX[e]=true);newGame("ai",3);for(const p of G.pl)if(!p.hand.some(id=>cd(id).x3))return false}return true'],
['new cards come early: the next six door cards hold every switched-on expansion','for(const s of ["a","b","c","d","e","abcde"])for(let sd=1;sd<=60;sd++){setSeed(sd);DEFEX={};s.split("").forEach(e=>DEFEX[e]=true);newGame("ai",3);const nx=G.door.slice(-6).map(id=>cd(id).x3);for(const e of s.split(""))if(!nx.includes(e))return false}return true'],
['new cards come early: no card lost or doubled in the deal','for(const s of ["a","b","c","d","e","abcde"])for(let sd=1;sd<=60;sd++){setSeed(sd);DEFEX={};s.split("").forEach(e=>DEFEX[e]=true);newGame("ai",3);const ids=[...G.door,...G.tr,...G.dd,...G.td,...G.pl.flatMap(p=>p.hand)].sort((a,b)=>a-b),all=Object.keys(G.C).map(Number).sort((a,b)=>a-b);if(ids.length!==all.length||ids.some((x,i)=>x!==all[i]))return false}return true'],
['all switches off: no card has an expansion mark','for(let sd=1;sd<=60;sd++){setSeed(sd);DEFEX={};newGame("ai",3);if(Object.keys(G.C).some(id=>cd(id).x3))return false}return true']];
let ok=0,bad=0;for(const [n,js] of T){let r;try{r=run(`(function(){${js}})()`)}catch(e){r='ERROR '+e.message}if(r===true)ok++;else{bad++;console.log('FAIL',n,r)}}
console.log(`expansion rules: ${ok} pass, ${bad} fail; console errors ${errs.length}`,[...new Set(errs)].slice(0,3));errs.length=0;
if(process.argv[2]==='force'){const out=JSON.parse(run(`(function(){const all='abcde',o={n:0,prob:[],never:[]};const ks=CARDS.filter(c=>c.x3).map(c=>c.k);
 for(const k of ks){let seen=0;o.n++;for(const seat of [0,1,2]){DEFEX={};all.split('').forEach(e=>DEFEX[e]=true);setSeed(k.length*977+seat*31+o.n);newGame('ai',4);for(const id of Object.keys(G.C).map(Number).filter(i=>G.C[i]===k)){for(const z of [G.door,G.tr].concat(G.pl.map(p=>p.hand))){const j=z.indexOf(id);if(j>=0)z.splice(j,1)}(seat===2&&cd(id).d==='door'&&!cd(id).steed?G.door:P(seat).hand).push(id)}
  const L=()=>G.log.filter(l=>l.t.includes(cd(Object.keys(G.C).find(i=>G.C[i]===k)).n)).length;for(let i=0;i<6000&&!G.winner&&G.turn<=40;i++){const s=sideToAct();const m=aiMove(s);if(!m){o.prob.push(k+' no move');break}const r=performMove(m,s);if(!r.success){o.prob.push(k+' '+r.error);break}const v=checkInvariants();if(v.length){o.prob.push(k+' '+v[0]);break}}seen+=L()}if(!seen)o.never.push(k)}
 for(const d of DUNS)for(let g=0;g<6;g++){DEFEX={};all.split('').forEach(e=>DEFEX[e]=g%2===0||e==='e');setSeed(g*91+d.k.length);newGame('ai',4);G.dunD.push(G.dun);G.dun=null;G.dunD=G.dunD.filter(x=>x!==d.k);dunEnter(d.k);for(let i=0;i<9000&&!G.winner&&G.turn<=40;i++){const s=sideToAct(),m=aiMove(s);const r=m&&performMove(m,s);if(!r||!r.success){o.prob.push(d.k+' '+(r&&r.error));break}const v=checkInvariants();if(v.length){o.prob.push(d.k+' '+v[0]);break}}}
 return JSON.stringify(o)})()`));console.log('forced',out.n,'cards and 18 dungeons; problems',out.prob.length,out.prob.slice(0,8),'never in the log',out.never,'console errors',errs.length,[...new Set(errs)].slice(0,3))}
process.exit(bad?1:0);
