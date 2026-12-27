// boxes e and h (cellars.js) against content/x5.json and x8.json: counts and one position per effect. node cellars-test.js [games = also 20 computer games]
const fs=require('fs'),{load}=require('./xsim.js');const {run,errs}=load();
run(fs.readFileSync(__dirname+'/printed-test.js','utf8').split('run(`')[1].split('`);')[0]);
run(`globalThis.go2=(...ex)=>{if(!ex.length)ex=['e'];setSeed(77);DEFEX=Object.fromEntries(ex.map(e=>[e,true]));newGame('ai',3);G.q=null;G.ops=[];G.pl.forEach(p=>{p.hand.forEach(id=>(cd(id).d==='door'?G.door:G.tr).unshift(id));p.hand=[];for(const id of p.race.concat(p.cls))G.door.unshift(id);p.race=[];p.cls=[];p.eq=[];p.curse=[]});G.day=1;G.dunX=G.dunX||[];dunEnter(null);G.ops=[];G.q=null;G.pl.forEach(p=>{p.sexPen=false;p.sex='m';p.lvl=3});G.active=0;G.phase='main'};
globalThis.dun=(...ks)=>{ks.forEach((k,i)=>{for(const z of [G.dunD,G.dunX]){const j=z.indexOf('eh'+k);if(j>=0)z.splice(j,1)}if(!DUN['eh'+k])throw new Error('no dungeon '+k);dunEnter('eh'+k,i>0)});runOps()};
globalThis.door=pk=>{dunMove(P(0),'eh'+pk);runOps()};globalThis.ok0=()=>{const v=checkInvariants();if(v.length)throw new Error(v[0]);return true};
globalThis.mv=(s,act,f)=>validMoves(s).find(m=>m.act===act&&(!f||f(m)));globalThis.go=(s,act,f)=>{const m=mv(s,act,f);if(!m)throw new Error('no move '+act);const r=performMove(m,s);if(!r.success)throw new Error(r.error)};
globalThis.free=k=>{if(!DEF[k])throw new Error('no card '+k);return k};`);
const T=[
// ---- numbers ----
['each box: 36 cards as printed (16 portals, 20 dungeons)','start(3,"e");const n=b=>[CARDS.filter(c=>c.x3===b&&!c.own).reduce((s,c)=>s+c.cp,0),DUNS.filter(d=>d.box===b&&!d.own).length];return String(n("e"))==="16,20"&&String(n("h"))==="16,20"&&["e","h"].every(k=>EXPS.some(e=>e.k===k))'],
['only printed dungeons come up, and none of our cards','start(3,"e");const l=dunDeck();DEFEX={e:true,h:true};newGame("ai",3);const two=dunDeck();return l.length===20&&two.length===40&&two.every(k=>!DUN[k].own)&&Object.values(G.C).every(k=>!DEF[k].own||!/^x[eh]/.test(k))&&ok0()'],
['portals: 2 of each, short text, complete text','const l=CARDS.filter(c=>/^x[eh]-p-/.test(c.k));return l.length===16&&l.every(c=>c.cp===2&&c.n.length<=26&&c.x.length<=150)&&DUNS.filter(d=>!d.own).every(d=>d.n.length<=26&&d.x.length<=150)'],
// ---- e: dungeons ----
['legends: epic powers without the long game','go2();dun("legend");race(0,"dwarf");return epic(P(0))&&handLimit(P(0))>=99'],
['backfiring: a headgear curse takes anything else','go2();dun("backfire");const h=wear(0,"antler"),a=wear(0,"jerkin");const c=CARDS.find(c=>c.t==="curse"&&c.n==="Sudden Gust").k;applyCurse(P(0),inst(c),1);runOps();return P(0).eq.length===1&&P(0).eq[0].id===h'],
['grind: no levels from cards, but +10 in a fight','go2();dun("grind");const id=give(0,"l1");const a=!levelOK(P(0),cd(id));fight(0,"wyrm");const s=sideStr(G.cb);go(0,"ehboost",m=>m.tgt==="p");return a&&sideStr(G.cb)===s+10&&G.dd.concat(G.td).includes(id)&&ok0()'],
['overtipping: +1 treasure and two looted doors','go2();dun("overtip");G.phase="after";lootRoom();const a=P(0).hand.length;fight(0,"imp");win();return a===2&&P(0).hand.length===2+cd(Object.keys(G.C).map(Number).find(i=>G.C[i]==="imp")).tr+1'],
['jack: everyone takes a class, two allowed, the extra goes on leaving','go2();for(let i=0;i<3;i++){const id=inst(["warrior","thief","cleric"][i]);G.dd.push(id)}dun("jack");const a=G.pl.every(p=>p.cls.length===1)&&capOf(null,"class")===2;const w=give(0,"wizard");play(0,"wizard");const two=P(0).cls.length===2;dun("gluey");return a&&two&&P(0).cls.length===1&&ok0()'],
['crashers: one added monster each','go2();dun("crash");const a=give(1,"imp"),b=give(1,"mites");const c=fight(0,"wyrm");c.stage="others";c.ord=[1];c.oi=0;const one=!!mv(1,"join");go(1,"join",m=>m.card===a);G.cb.stage="others";G.cb.ord=[1];G.cb.oi=0;return one&&!mv(1,"join")&&ok0()'],
['pointy ears: all Elves, three races with a half-breed','go2();dun("pointy");const a=G.pl.every(p=>isRace(p,"elf"));give(0,"mixed");play(0,"mixed");race(0,"dwarf");race(0,"halfling");return a&&races(P(0)).length===3&&P(0).race.length===2'],
['shared misery: a curse hits all','go2();dun("misery");applyCurse(P(0),inst("hexgoose"),1);runOps();return G.pl.every(p=>p.lvl===1)&&ok0()'],
['shared misery: a ring saves only its owner','go2();dun("misery");hum(1);give(1,"undoring");applyCurse(P(0),inst("hexgoose"),2);runOps();pick(/ring/);return P(1).lvl===3&&P(0).lvl===1&&P(2).lvl===1&&ok0()'],
['gluey: -1 to run','go2();dun("gluey");return dn("run")===-1'],
['overtime: level 11 wins, 10 and 11 need kills','go2();dun("overtime");P(0).lvl=8;gainLv(P(0),5,"x",false);const a=R.WIN===11&&P(0).lvl===9;gainLv(P(0),1,"x",true);dun("gluey");return a&&G.winner==="P1"'],
['ancestry: any number of races, extras go on leaving','go2();for(const k of ["elf","dwarf","halfling"])G.dd.push(inst(k));dun("ancestry");const a=G.pl.every(p=>p.race.length===1);for(const k of ["elf","dwarf","halfling"].filter(k=>!isRace(P(0),k))){give(0,k);play(0,k)}const three=P(0).race.length===3;dun("gluey");return a&&three&&P(0).race.length===1&&ok0()'],
['noodle: +5 on a woman, +1 treasure for a man','go2();dun("noodle");P(0).sex="f";fight(0,"tentacles");const a=str();P(0).sex="m";const b=str();const c=G.cb;const x=P1.won(c);return a===b+5&&x===1'],
['cheapskate: no limit, Dwarves up, discard on the way out','go2();race(0,"dwarf");dun("cheap");const a=P(0).lvl===4&&handLimit(P(0))>90;drawTo(P(0),"door",9);dun("gluey");return a&&P(0).hand.length===handLimit(P(0))&&ok0()'],
['bones: undead +5, a card raises a monster','go2();dun("bones");give(1,"cizzy");const c=fight(0,"imp");const a=str();c.stage="others";c.ord=[1];c.oi=0;go(1,"ehrise");return str()===a+5&&undeadM(G.cb.mons[0])&&!P(1).hand.length&&ok0()'],
['topsy-turvy: +4 becomes -8','go2();race(0,"dwarf");fight(0,"horde");const a=str();endCombat();dun("topsy");fight(0,"horde");return str()===a-18'],
['shortcut: a level card cheats, and comes back at the price of the item','go2();dun("shortcut");const i=wear(0,"rapier");P(0).eq[0].on=false;const l=give(0,"l1");go(0,"ehcheat",m=>m.tgt===i);const a=P(0).eq[0].on&&P(0).eq[0].cheat===l&&P(0).lvl===3;go(0,"ehback");return a&&!P(0).eq.length&&P(0).hand.includes(l)&&ok0()'],
['coin chamber: roam for 2, no selling','go2();dun("coin");wear(0,"buzzsaw");wear(0,"jerkin");const a=!!mv(0,"sell");go(0,"ehroam");return !a&&P(0).hand.length===2&&G.phase==="post"&&ok0()'],
['switcheroo: all change, -5, another change is a level, back on leaving','go2();dun("swap");const a=G.pl.every(p=>p.sex==="f"&&p.sexPen);applyOp(P(0),["sex"]);P1.slips();const l=P(0).lvl;dun("gluey");return a&&l===4&&P(1).sex==="m"&&ok0()'],
['pack mule: a hand and a Big item more','go2();const h=handCap(P(0)),b=bigCap(P(0));dun("mule");return handCap(P(0))===h+1&&bigCap(P(0))===b+1'],
['extra dead: a Mishap kills; a killing one costs a level too','go2();dun("dead");const a=P1.bad({bad:[["lvl",1]]}),b=P1.bad({bad:[["death"]]});return a[1][0]==="death"&&b[0][0]==="lvl"&&b[1][0]==="death"'],
// ---- h: dungeons ----
['reeking: monsters and potions doubled','go2("h");fight(0,"imp");const a=str();endCombat();dun("reek");const c=fight(0,"imp");const b=str();c.os.push({id:inst("sniffer"),side:"m",v:3});c.mb+=3;return b===2*a&&str()===b+6'],
['backwards: other way round, run on 4 or less, limit at the start','go2("h");dun("back");G.active=0;const a=P1.ok(4,0)&&!P1.ok(5,0);drawTo(P(2),"door",9);nextTurn();return a&&G.active===2&&P(2).hand.length===handLimit(P(2))&&ok0()'],
['merriment: any monster joins','go2("h");dun("mall");const a=give(1,"imp");const c=fight(0,"wyrm");c.stage="others";c.ord=[1];c.oi=0;return !!mv(1,"join")'],
['poultry: a hen in play, +10','go2("h");applyCurse(P(0),inst(CARDS.find(c=>c.n==="Hen Hat Hex").k),1);dun("poultry");fight(0,"imp");const a=sideStr(G.cb);endCombat();dun("grin");fight(0,"imp");return sideStr(G.cb)===a-10'],
['tower: no limit, charity on the way out','go2("h");dun("tower");drawTo(P(0),"door",8);P(1).lvl=1;const l=handLimit(P(0))>90;dun("grin");return l&&P(0).hand.length===5&&P(1).hand.length===3&&ok0()'],
['adored: die twice, +1 treasure','go2("h");dun("adore");const c=fight(0,"imp");return c.pb>=2&&c.pb<=12&&c.pb%2===0&&P1.won(c)===1'],
['playpen: a monkey in every fight, gone afterwards','go2("h");dun("primate");const c=fight(0,"imp");const two=c.mons.length===2&&str()===cd(c.mons[0].id).lvl+5;P(0).lvl=8;c.pb=30;win();return two&&P(0).lvl===8+2&&ok0()'],
['trickle: the lowest go up too, even to win','go2("h");dun("trickle");P1.slips();P(1).lvl=2;P(2).lvl=9;P1.slips();return P(1).lvl===3&&P(0).lvl===3'],
['droppings: monkeys +5','go2("h","b");fight(0,"xb-p-monkeys");const a=str();endCombat();dun("dropping");fight(0,"xb-p-monkeys");return str()===a+5'],
['unmentionables: sex rules ignored','go2("h","a");fight(0,"xa-p-homebrew");P(0).sex="f";const a=str();endCombat();dun("unmention");fight(0,"xa-p-homebrew");return str()===a-2&&P1.sex(P(0),"m")'],
['pickpocket: -1 and an item','go2("h");dun("summit");wear(0,"jerkin");queue(P(0),P1.bad(cd(inst("imp"))),null);runOps();return dn("run")===-1&&!P(0).eq.length'],
['flaming: everything burns','go2("h","d");wear(0,"jerkin");fight(0,"xd-p-troupe");const a=str();endCombat();dun("flame");fight(0,"xd-p-troupe");return str()===a-5'],
['slime: Orc +5, Elf -5','go2("h","a");fight(0,"imp");race(0,"xa-orc");const a=sideStr(G.cb);dun("slime");const b=sideStr(G.cb);P(0).race=[];race(0,"elf");return b===a+5&&sideStr(G.cb)===a-5'],
['zombie pool: monsters from the doors, again for a helper','go2("h");dun("wading");G.door.push(...["mites","rooster","troll","wyrm","hound","leech"].map(inst));const c=fight(0,"imp");const n=c.mons.length;const und=c.mons.slice(1).every(undeadM);G.door.push(...["slugs","nerd","pony","amazon","inferno","gnawers"].map(k=>{try{return inst(k)}catch(e){return null}}).filter(x=>x!=null));c.help=1;P1.slips();return n>1&&und&&G.cb.mons.length>n&&ok0()'],
['kitty: cat ears and cats','go2("h","a");hum(0);dun("kitty");pick(/ears on my head/);const c=fight(0,"xa-p-hats");return P(0).ehkit===2&&P1.side(P(0),c)===2&&str()===7+5+5'],
['ghoul: undead +5','go2("h");fight(0,"pharaoh");const a=str();dun("ghoul");return str()===a+5'],
['glamour: demons double and join','go2("h");dun("glam");give(1,"inferno");const c=fight(0,"imp");c.stage="others";c.ord=[1];c.oi=0;return str()===2*cd(c.mons[0].id).lvl&&!!mv(1,"join")'],
['grinning: +3','go2("h");dun("grin");fight(0,"imp");return str()===cd(G.cb.mons[0].id).lvl+3'],
['seeing double: a twin, levels twice','go2("h");dun("double");const c=fight(0,"imp");return c.mons.length===2&&sideStr(c)===6&&monStr(c)===2*cd(c.mons[0].id).lvl&&ok0()'],
['designer: doubled, sells double, shame','go2("h");const i=wear(0,"jerkin");const g=sellValue(P(0),[i]);fight(0,"imp");const a=sideStr(G.cb);dun("design");const b=sideStr(G.cb);const s=sellValue(P(0),[i]);endCombat();loseCard(P(0),i);return b===a+1&&s===2*g&&P(0).lvl===2'],
// ---- e: portals ----
['signpost: all go, one new','go2();dun("gluey","grind");door("fresh");return dunKeys().length===1&&ok0()'],
['ceiling: a level and a swapped dungeon','go2();dun("gluey");P(1).lvl=7;door("ceil");return P(1).lvl===6&&G.dun!=="ehgluey"&&dunKeys().length===1&&ok0()'],
['spring cleaning: all up, one dungeon goes','go2();dun("gluey","grin"in DUN?"gluey":"mule");door("spring");return G.pl.every(p=>p.lvl>=4)&&ok0()'],
['squeeze through: alone first','go2();dun("gluey");door("squeeze");return behind(P(1))&&!behind(P(0))&&ok0()'],
['obvious door: one more','go2();dun("gluey");door("open");return dunKeys().length===2&&ok0()'],
['passed this: an old one returns','go2();dun("gluey");dun("mule");door("passed");return dunKeys().length===2&&ok0()'],
['pity party: the lowest pick','go2();dun("gluey");P(0).lvl=5;P(1).lvl=1;P(2).lvl=1;door("pity");return dunKeys().length===2&&ok0()'],
['zap: one swapped','go2();dun("gluey");door("zap");return G.dun!=="ehgluey"&&dunKeys().length===1&&ok0()'],
// ---- h: portals ----
['looking glass: bonuses turn around','go2("h");dun("grin");race(0,"dwarf");fight(0,"horde");const a=str();const l=cd(G.cb.mons[0].id).lvl;door("glass");return a===l+6+3&&str()===l-6-3&&dunKeys().length===1'],
['low ceiling: big folk lose their hats','go2("h");door("low");wear(0,"antler");fight(0,"imp");const a=itemBonus(P(0),G.cb);race(0,"dwarf");return a===0&&itemBonus(P(0),G.cb)===1&&ok0()'],
['grim: undead -5, +1 treasure','go2("h");fight(0,"pharaoh");const a=str();endCombat();door("grim");const d=dn("mon");fight(0,"pharaoh");return str()===a-5+d&&P1.won(G.cb)===1'],
['tryout: highest rolls stay','go2("h");dun("grin");door("tryout");return dunKeys().length>=1&&!dunKeys().includes("ehgrin")&&ok0()'],
['trade-in: items for levels','go2("h");hum(0);const i=wear(0,"jerkin");door("trade");pick(i);return P(0).lvl===4&&!P(0).eq.length&&ok0()'],
['frolic: all up, new dungeon','go2("h");dun("grin");P(1).lvl=9;door("frolic");return P(0).lvl>=4&&P(1).lvl===9&&G.dun!=="ehgrin"&&ok0()'],
['loud homecoming: party or move on','go2("h");hum(0);dun("grin");door("loud");pick(/Stay/);const a=P(0).lvl===4&&G.dun==="ehgrin";dun("back","ghoul");door("loud");pick(/ehback/);return a&&String(dunKeys())==="ehback"&&ok0()'],
['ordinary: just a new one','go2("h");dun("grin","ghoul");door("plain");return dunKeys().length===1&&ok0()'],
['every dungeon can be entered and left, people and computers','go2("h");DEFEX={e:true,h:true};for(const human of [0,1]){start(3,"e");DEFEX={e:true,h:true};newGame("ai",4);G.pl.forEach(p=>p.human=!!human);for(const d of dunDeck()){for(const z of [G.dunD,G.dunX||[]]){const j=z.indexOf(d);if(j>=0)z.splice(j,1)}if(!dunKeys().includes(d))dunEnter(d);runOps();for(let i=0;i<60&&G.q;i++)performMove(aiMove(G.q.who),G.q.who);ok0()}}return true'],
];
let bad=0;for(const [n,c] of T){let r;try{r=run(`(function(){${c}})()`)}catch(e){r=e.message}if(r!==true){bad++;console.log('FAIL',n,r===false?'':r)}}
console.log(`${T.length-bad}/${T.length} passed`,errs.length?errs.slice(0,3):'');
if(process.argv[2]==='games')for(const ex of ['e','h','a,b,e,h']){const o=require('child_process').execSync(`node ${__dirname}/xsim.js ${ex} 10 4`).toString().trim();console.log(o.slice(0,900))}
process.exitCode=bad?1:0;
