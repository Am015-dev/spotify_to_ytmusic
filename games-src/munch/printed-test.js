// every printed card of expansion 1 (cards-p.js, printed.js) against content/x1.json: counts, numbers, and one position per effect. Run: node printed-test.js      node printed-test.js games = 20 computer games
const {load}=require('./xsim.js');const {run,errs}=load();
run(`globalThis.start=n=>{DEFEX={a:true};setSeed(77);newGame('ai',n||3);G.pl.forEach(p=>{p.hand.forEach(id=>(cd(id).d==='door'?G.door:G.tr).unshift(id));p.hand=[];p.lvl=3;p.sex='m'});G.phase='main';G.active=0;G.q=null;G.day=1};
globalThis.inst=k=>{const id=Object.keys(G.C).map(Number).find(i=>G.C[i]===k&&[G.door,G.tr,G.dd,G.td].some(z=>z.includes(i)));if(id==null)throw new Error('no free '+k);for(const z of [G.door,G.tr,G.dd,G.td]){const i=z.indexOf(id);if(i>=0)z.splice(i,1)}return id};
globalThis.give=(s,k)=>{const id=inst(k);P(s).hand.push(id);return id};globalThis.wear=(s,k)=>{const id=inst(k);P(s).eq.push({id,on:true});return id};
globalThis.race=(s,k)=>P(s).race.push(inst(k));globalThis.cls=(s,k)=>P(s).cls.push(inst(k));globalThis.hum=s=>{P(s).human=true};
globalThis.fight=(s,k)=>{const id=inst(k);G.active=s;startCombat(s,id,'kick');return G.cb};globalThis.bad=(s,k)=>{const id=inst(k);queue(P(s),cd(id).bad,id);runOps();return id};
globalThis.pick=re=>{const q=G.q;if(!q||q.kind!=='pick')throw new Error('no question');const i=q.opts.findIndex(o=>typeof re==='number'?o===re:re.test(String(o)));if(i<0)throw new Error('no answer '+re+' in '+q.opts);performMove({act:'pick',opt:i},q.who)};
globalThis.play=(s,k,tgt)=>{const m=validMoves(s).find(m=>m.act==='play'&&G.C[m.card]===k&&(tgt===undefined||m.tgt===tgt));if(!m)throw new Error('cannot play '+k);const r=performMove(m,s);if(!r.success)throw new Error(r.error)};
globalThis.can=(s,k)=>validMoves(s).some(m=>m.act==='play'&&G.C[m.card]===k);globalThis.str=()=>monStr(G.cb);globalThis.win=()=>{performMove(validMoves(G.cb.who).find(m=>m.act==='fight'),G.cb.who);for(let i=0;i<9&&G.cb;i++)performMove({act:'pass'},sideToAct())}`);
const T=[
['the box holds 108 of the 112 cards: 52 new doors, 41 new treasures, 15 copies','start();const c=CARDS.filter(c=>c.x3==="a"&&!c.own),n=d=>c.filter(x=>x.d===d).reduce((s,x)=>s+(x.cp||1),0);return n("door")+n("tr")+XCOPY.a.length===108||[n("door"),n("tr"),XCOPY.a.length].join()'],
['none of our own cards is in the deck, with the switch they are','start();const a=Object.values(G.C).some(k=>DEF[k].own);DEFEX={a:true,own:true};newGame("ai",3);return !a&&Object.values(G.C).some(k=>DEF[k].own)'],
['+5 against Elf or Human, once','start();fight(0,"xa-p-hats");const a=str();race(0,"elf");const b=str();P(0).race=[];race(0,"dwarf");return a===12&&b===12&&str()===7'],
['3 levels, and a potion buys one back','start();hum(0);P(0).lvl=6;give(0,"cizzy");bad(0,"xa-p-parade");pick(P(0).hand[0]);return P(0).lvl===4&&!P(0).hand.length'],
['the ring makes a friend: +3','start();give(0,"undoring");fight(0,"xa-p-palm");play(0,"undoring");return !G.cb&&itemBonus(P(0))===3&&P(0).eq.length===1'],
['the friend is a monster again in the discards','start();const id=inst("xa-p-palm");G.C[id]="xa-p-pal";P(0).eq.push({id,on:true});loseCard(P(0),id);return G.C[id]==="xa-p-palm"&&G.dd.includes(id)'],
['no weapons against the trio','start();wear(0,"xa-p-axe");fight(0,"xa-p-trio");return itemBonus(P(0),G.cb)===0'],
['everyone takes a card','start();give(0,"cizzy");give(0,"imp");give(0,"fizz");bad(0,"xa-p-trio");return P(0).hand.length===1&&P(1).hand.length===1&&P(2).hand.length===1'],
['the mushroom: +25 when Gargantuan','start();const c=fight(0,"xa-p-spore");c.mons[0].enh.push(inst("gargantuan"));return str()===30'],
['dead and nobody loots','start();give(0,"cizzy");wear(0,"xa-p-axe");bad(0,"xa-p-judge");return P(0).dead&&!G.loot&&P(1).hand.length===0'],
['hand or small items','start();hum(0);give(0,"cizzy");wear(0,"xa-p-axe");wear(0,"xa-p-teeth");bad(0,"xa-p-ptero");pick(/small/);return P(0).hand.length===1&&P(0).eq.length===1'],
['the rats flee from an Orc, treasure stays','start();race(0,"xa-orc");const l=P(0).lvl;fight(0,"xa-p-rats");return !G.cb&&P(0).lvl===l&&P(0).hand.length===2'],
['the balloon will not fight a woman','start();P(0).sex="f";fight(0,"xa-p-nuts");return !G.cb&&!P(0).hand.length'],
['+3 and +3 against a Dwarf Wizard','start();race(0,"dwarf");cls(0,"wizard");fight(0,"xa-p-jabber");return str()===23'],
['level 1 or all items','start();hum(0);P(0).lvl=7;wear(0,"xa-p-axe");bad(0,"xa-p-jabber");pick(/level/);return P(0).lvl===1&&P(0).eq.length===1'],
['fire counts twice against the cold idol','start();wear(0,"wildfire");const a=itemBonus(P(0));fight(0,"xa-p-frost");return itemBonus(P(0),G.cb)===2*a&&a>0'],
['the teddy: hand gone, 1 treasure back','start();give(0,"cizzy");give(0,"imp");bad(0,"xa-p-teddy");return P(0).hand.length===1&&cd(P(0).hand[0]).d==="tr"'],
['+5 for a Wizard, +5 for a Thief','start();cls(0,"wizard");fight(0,"xa-p-suit");return str()===16&&undeadM(G.cb.mons[0])'],
['candy for everybody','start();P(0).lvl=9;P(0).lvl=6;fight(0,"xa-p-pinata");win();return P(0).hand.length===1&&P(1).hand.length===1&&P(2).hand.length===1'],
['the next hero picks what goes','start();wear(0,"xa-p-axe");wear(0,"xa-p-teeth");bad(0,"xa-p-pinata");return P(0).eq.length===1'],
['only a helper of the other sex','start();P(0).lvl=9;wear(0,"xa-p-slug");wear(0,"xa-p-pants");fight(0,"xa-p-lust");const a=winning(G.cb);G.cb.help=1;P(1).sex="f";return !a&&winning(G.cb)'],
['weak hands in the next fight, then over','start();wear(0,"xa-p-axe");const c=fight(0,"xa-p-germ");queue(P(0),[["weakhands"]]);runOps();endCombat();const b=fight(0,"imp");const x=itemBonus(P(0),b);endCombat();return x===0&&itemBonus(P(0))===5'],
['nobody else plays a card near the skunk','start();give(1,"cizzy");fight(0,"xa-p-skunk");G.cb.stage="others";G.cb.ord=[1];G.cb.oi=0;return !can(1,"cizzy")&&G.cb.nohelp'],
['smelly: no help, half price, until the clothes are gone','start();const id=wear(0,"xa-p-lamp");bad(0,"xa-p-skunk");const g=goldOf(P(0),id);fight(0,"wyrm");const a=G.cb.nohelp;endCombat();loseCard(P(0),id);fight(0,"imp");return g===200&&a&&!G.cb.nohelp'],
['a Halfling steps on the germ: a level and the treasure','start();race(0,"halfling");fight(0,"xa-p-germ");return !G.cb&&P(0).lvl===4&&P(0).hand.length===1'],
['the shadow catches everybody, takes no bribe','start();give(0,"title");fight(0,"xa-p-shade");const b=validMoves(0).some(m=>m.act==="bribe");performMove({act:"run"},0);return !b&&!G.out.runs[0].ok'],
['nose and snot: +10 each','start();const c=fight(0,"xa-p-snot");const a=str();c.mons.push({id:inst("sniffer"),enh:[]});return a===13&&str()===13+10+cd(c.mons[1].id).lvl+10'],
['lose what fits your race','start();race(0,"xa-orc");wear(0,"xa-p-slug");wear(0,"xa-p-skull");wear(0,"xa-p-teeth");bad(0,"xa-p-snot");return P(0).eq.length===1'],
['naughty: no treasure until a monster falls alone','start();bad(0,"xa-p-santa");drawTo(P(0),"treasure",2);const a=P(0).hand.length;fight(0,"imp");win();return a===0&&!P(0).naughty&&P(0).hand.length===1'],
['the made-up oak: Dwarf +4, woman +2, Wizard -3, Saturday -2','start();G.day=6;P(0).sex="f";race(0,"dwarf");cls(0,"wizard");fight(0,"xa-p-homebrew");return str()===7+4+2-3-2'],
['+5 when alone','start();const c=fight(0,"xa-p-hydra");const a=str();c.help=1;return a===20&&str()===15'],
['in a good mood: treasure without a fight','start();hum(0);give(0,"xa-p-friendly");fight(0,"wyrm");play(0,"xa-p-friendly");pick(/^Take/);return !G.cb&&P(0).lvl===3&&P(0).hand.length===5'],
['or fight, after two dice each','start();hum(0);give(0,"xa-p-friendly");fight(0,"imp");const a=str();play(0,"xa-p-friendly");pick(/^Fight/);return str()>=a+2&&str()<=a+12'],
['already dead: treasure, no level','start();give(0,"xa-p-dead");fight(0,"wyrm");play(0,"xa-p-dead");return !G.cb&&P(0).lvl===3&&P(0).hand.length===5'],
['flat broke: no treasure','start();P(0).lvl=6;give(1,"xa-p-broke");const c=fight(0,"imp");c.stage="others";c.ord=[1];c.oi=0;play(1,"xa-p-broke");return cbTreasure(G.cb)===0'],
['mother: 10 levels more, 1 level and 1 treasure more','start();give(1,"xa-p-mommy");const c=fight(0,"xa-p-germ");c.stage="others";c.ord=[1];c.oi=0;play(1,"xa-p-mommy");return str()===3+13&&fightLv(G.cb)===3&&cbTreasure(G.cb)===3'],
['no footgear, and what you wear is gone','start();wear(0,"stompy");applyCurse(P(0),inst("xa-p-feet"),1);return !P(0).eq.length&&P(0).curse.length===1'],
['the smell drives the Sniffer off, its treasure stays','start();fight(0,"sniffer");applyCurse(P(0),inst("xa-p-smell"),1);return !G.cb&&P(0).hand.length===cd(0)?true:!G.cb&&P(0).hand.length===3'],
['scared of the dead: has to run, no help','start();applyCurse(P(0),inst("xa-p-spooked"),1);P(0).lvl=9;wear(0,"xa-p-slug");fight(0,"xa-p-palm");return !winning(G.cb)&&G.cb.nohelp'],
['giving: an item each, else 2 cards','start();wear(0,"xa-p-teeth");give(0,"cizzy");give(0,"imp");give(0,"fizz");applyCurse(P(0),inst("xa-p-giving"),1);return !P(0).eq.length&&P(0).hand.length===1&&P(1).hand.length+P(2).hand.length===3'],
['new rulebook: everyone, a ring saves its owner','start();give(1,"undoring");applyCurse(P(0),inst("xa-p-newrules"),2);return P(0).lvl===2&&P(1).lvl===3&&P(2).lvl===2'],
['a new hand from either deck','start();hum(0);G.door.push(inst("rooster"));give(0,"xa-p-swapdeck");give(0,"cizzy");give(0,"imp");play(0,"xa-p-swapdeck");pick(P(0).hand[0]);pick(P(0).hand[0]);if(G.q&&/hand|Discard/.test(G.q.text))pick(/Draw/);pick(/treasure/);pick(/door/);return P(0).hand.map(id=>cd(id).d).sort().join()==="door,tr"'],
['the map puts three doors in order','start();hum(0);give(0,"xa-p-map");const t=G.door.slice(-3);play(0,"xa-p-map");pick(t[0]);pick(t[1]);return G.door[G.door.length-1]===t[0]&&G.door[G.door.length-2]===t[1]&&G.door[G.door.length-3]===t[2]'],
['four hands with the coat','start();wear(0,"xa-p-arms");return handCap(P(0))===4'],
['the hammer turns undead','start();wear(0,"xa-p-mallet");give(0,"imp");fight(0,"xa-p-palm");return validMoves(0).some(m=>m.act==="turn")'],
['the dagger comes home after a curse','start();cls(0,"thief");wear(0,"xa-p-return");applyCurse(P(0),inst("xa-p-small"),1);const a=P(0).eq.length;P1.home(P(0));return a===0&&P(0).eq.length===1&&P(0).eq[0].on'],
['the beard: Dwarf things and Dwarf haters','start();wear(0,"xa-p-beard");const r=wear(0,"xa-p-roller");fight(0,"xa-p-jabber");return reqOK(P(0),cd(r))&&str()===20'],
['mirrors: no Thief can touch you','start();cls(1,"thief");give(1,"imp");wear(0,"xa-p-mirrors");wear(0,"xa-p-teeth");G.active=1;return !validMoves(1).some(m=>m.act==="steal")'],
['the lamp over other headgear, and it goes along','start();const h=wear(0,"xa-p-skull");give(0,"xa-p-lamp");play(0,"xa-p-lamp");const a=P(0).eq.filter(e=>e.on).length;loseCard(P(0),h);return a===2&&!P(0).eq.length'],
['the raincoat keeps rivals’ potions off','start();give(1,"cizzy");wear(0,"xa-p-rain");const c=fight(0,"imp");c.stage="others";c.ord=[1];c.oi=0;return !can(1,"cizzy")'],
['the tower: +4, -1 to run, no Big slot','start();hum(0);wear(0,"xa-p-beard");wear(0,"xa-p-siege");fight(0,"imp");pick(/^Sit/);const a=P1.run(P(0),G.cb),b=bigCount(P(0));return a===-1&&b===1'],
['the sword is nothing against the terror: run','start();P(0).lvl=9;wear(0,"xa-p-almost");wear(0,"xa-p-pants");wear(0,"xa-p-pet");const k=CARDS.find(c=>c.sp==="nopNotElf").k;fight(0,k);return !winning(G.cb)'],
['foil stops a rival’s curse','start();wear(0,"xa-p-foil");applyCurse(P(0),inst("xa-p-small"),1);return P(0).eq.length===1'],
['of certain doom: +2 on an item','start();wear(0,"xa-p-teeth");give(0,"xa-p-doom");play(0,"xa-p-doom");return itemBonus(P(0))===3'],
['bottled doubt: monster gone, no level, its treasure','start();give(0,"xa-p-doubt");fight(0,"wyrm");play(0,"xa-p-doubt");return !G.cb&&P(0).lvl===3&&P(0).hand.length===5'],
['baby oil works even on the shadow','start();give(0,"xa-p-oil");fight(0,"xa-p-shade");play(0,"xa-p-oil");return !G.cb&&P(0).lvl===3&&G.out.runs[0].ok'],
['itchy powder takes the hat, not the axe','start();wear(0,"xa-p-axe");wear(0,"xa-p-skull");give(1,"xa-p-itch");const c=fight(0,"imp");c.stage="others";c.ord=[1];c.oi=0;play(1,"xa-p-itch");return P(0).eq.length===1&&cd(P(0).eq[0].id).ref==="dk-xa-p-axe"'],
['present on wheels: no treasure, a new monster','start();hum(1);P(0).lvl=6;give(1,"xa-p-horse");const w=give(1,"wyrm");fight(0,"imp");win();pick(w);return !!G.cb&&G.cb.who===0&&!P(0).hand.length'],
['garage: one out, two in, none dearer','start();hum(0);const s=wear(0,"xa-p-teeth");const a=inst("xa-p-return"),b=inst("xa-p-beard"),x=inst("xa-p-axe");G.td.push(a,b,x);give(0,"xa-p-garage");play(0,"xa-p-garage");pick(s);const no=!G.q.opts.includes(x);pick(a);pick(b);return no&&P(0).hand.length===2'],
['think deeply: 2 levels for the whole hand','start();hum(0);give(0,"xa-p-l7");give(0,"imp");give(0,"cizzy");give(0,"fizz");play(0,"xa-p-l7",0);pick(/^Discard/);return P(0).lvl===5&&!P(0).hand.length'],
];
let ok=0;const F=require('fs').existsSync(__dirname+'/content/x1.json')?require('./content/x1.json').cards:[];
for(const f of F){const r=run(`(function(){const c=DEF[${JSON.stringify(f.key)}];return c?JSON.stringify({lvl:c.lvl,tr:c.t==='monster'?c.tr:undefined,lv:c.t==='monster'?(c.lv||1):undefined,b:c.b||0,g:c.g||0,cp:c.cp||1}):'none'})()`);const o=r==='none'?{}:JSON.parse(r);const d=Object.entries(f.is).filter(([k,v])=>o[k]!==v);if(r==='none'||d.length)console.log('FAIL table',f.key,JSON.stringify(d),r);else ok++}
for(const [n,c] of T){let r;try{r=run(`(function(){${c}})()`)}catch(e){r=e.message}if(r===true)ok++;else console.log('FAIL',n,'->',r)}
if(process.argv[2]==='games'){let n=0;for(const ex of ['a','abcdefghi'])for(let g=0;g<10;g++){const r=run(`(function(){DEFEX={};for(const e of '${ex}')DEFEX[e]=true;setSeed(${900+g});newGame('ai',4);let i=0;for(;i<30000&&!G.winner;i++){const s=sideToAct(),m=aiMove(s);if(!m)return 'stuck '+G.phase+' '+JSON.stringify(G.q);const q=performMove(m,s);if(!q.success)return 'rejected '+q.error+JSON.stringify(m)}const v=checkInvariants();return G.winner?v.length?v[0]:true:'endless'})()`);if(r===true)n++;else console.log('FAIL game',ex,g,r)}console.log(n+'/20 games')}
console.log(ok+'/'+(T.length+F.length),errs.length?'errors: '+[...new Set(errs)].slice(0,5).join(' | '):'no errors');
