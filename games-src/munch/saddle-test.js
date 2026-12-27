// every printed card of Saddle Up (saddle.js) against content/x3.json: counts, numbers, one position per effect, then computer games. Run: node saddle-test.js
const fs=require('fs'),{load}=require('./xsim.js');const {run,errs}=load();
run(fs.readFileSync(__dirname+'/printed-test.js','utf8').split('run(`')[1].split('`);')[0]);
// helpers of this box: a game with box c, hands empty, level 3; k = the short card name
run(`{const s0=start;globalThis.go=(n)=>{s0(n||3,'c');DEFEX={a:true,b:true,c:true};setSeed(77);newGame('ai',n||3);G.pl.forEach(p=>{p.hand.forEach(id=>(cd(id).d==='door'?G.door:G.tr).unshift(id));p.hand=[];p.lvl=3;p.sex='m'});G.phase='main';G.active=0;G.q=null;G.day=1}}
globalThis.bad=(s,k)=>{const id=inst(k);G.dd.push(id);queue(P(s),cd(id).bad,id);runOps();return id};
globalThis.K=k=>DEF['xc-p-'+k]?'xc-p-'+k:k;{const i=inst;globalThis.inst=k=>i(K(k))}
{const p0=play;globalThis.play=(s,k,t)=>p0(s,K(k),t);const c0=can;globalThis.can=(s,k)=>c0(s,K(k))}
globalThis.hire=(s,k)=>P(s).hire=inst(k);globalThis.name=id=>G.C[id];globalThis.ok=()=>{const v=checkInvariants();if(v.length)throw new Error(v[0]);return true};
globalThis.ride=(s,k)=>wear(s,k);globalThis.has_=(s,k)=>P(s).eq.some(e=>G.C[e.id]===K(k));globalThis.mv=(s,m)=>{const r=performMove(m,s);if(!r.success)throw new Error(r.error)};
globalThis.flee=s=>{mv(s,{act:'run'});for(let i=0;i<9&&G.cb&&!G.q;i++)mv(sideToAct(),{act:'pass'})}`);
const T=[
['95 cards of the box, 78 doors and 34 treasures with the base copies','go();const c=CARDS.filter(c=>c.x3==="c"&&!c.own),n=d=>c.filter(x=>x.d===d).reduce((s,x)=>s+(x.cp||1),0)+XCOPY.c.filter(k=>DEF[k].d===d).length;return c.length===95&&n("door")===78&&n("tr")===34&&!Object.values(G.C).some(k=>DEF[k].own)&&EXPS.map(e=>e.k).join()==="a,b,c"'],
['names at most 26, texts at most 150, a picture each','return CARDS.every(c=>c.x3!=="c"||c.own||c.n.length<=26&&c.x.length<=150&&!!c.pic)'],
['extra hand from the bonnet and the pal','go();const a=handCap(P(0));wear(0,"bonnet");hire(0,"shady");return handCap(P(0))===a+2'],
['dust: not Big any more; the ring lifts it','go();hum(0);const h=wear(1,"halberd");const b=P1.bigE(P(1),h);give(0,"dust");play(0,"dust");pick(h);const a=!P1.bigE(P(1),h);give(0,"undoring");const m=freeMoves(0).find(m=>m.act==="lift");mv(0,m);return b&&a&&P1.bigE(P(1),h)&&ok()'],
['cordial: own sex without a penalty, hireling too','go();hum(0);give(0,"cordial");play(0,"cordial");pick(/my own/);const a=P(0).sex==="f"&&!P(0).sexPen;const h=hire(0,"tinker");give(0,"cordial");G.td.length;play(0,"cordial");pick(h);return a&&saddleHs(cd(h))==="f"'],
['horn: the lowest roller gives a steed; the Howler stays','go();hum(1);const a=ride(1,"trots"),b=ride(1,"howler");P(1).eq.pop();give(0,"horn");play(0,"horn");pick(a);return has_(0,"trots")&&!P(1).eq.length'],
['horn does nothing against the Howler alone','go();ride(1,"howler");give(0,"horn");give(0,"bits");return !can(0,"horn")&&!can(0,"bits")'],
['oops: a level and a steed gone with its gear','go();hum(0);const s=ride(1,"trots");const g=inst("feathers");P(1).eq.push({id:g,on:true,to:s});give(0,"saddle");play(0,"saddle");pick(s);return P(0).lvl===4&&!P(1).eq.length&&ok()'],
['payroll: a level, the hireling goes, the item stays','go();hum(0);const h=hire(1,"archer");const i=wear(1,"grater");P(1).eq[0].hb=1;give(0,"payroll");play(0,"payroll");pick(h);return P(0).lvl===4&&P(1).hire==null&&P(1).eq.length===1&&ok()'],
['talking, winged and fiery: +2 +2 +3 and +1 to run','go();const s=ride(0,"trots");for(const k of ["lozenge","feathers","reins"]){give(0,k);play(0,k,s)}return itemBonus(P(0))===9&&runMod(P(0),null,null)===1&&eqItems(P(0)).some(id=>tagged(id,"fire"))&&ok()'],
['no gear on the limousine, no wings on the flyer','go();ride(0,"limo");give(0,"lozenge");const a=can(0,"lozenge");P(0).eq=[];ride(0,"flyer");give(0,"feathers");return !a&&can(0,"lozenge")&&!can(0,"feathers")'],
['gumdrops: +2, no sacrifice, goes with the hireling','go();hum(0);const h=hire(0,"recruit");give(0,"gumdrops");play(0,"gumdrops");pick(h);const a=itemBonus(P(0))===4&&!canFall(P(0));dropHire(P(0),"x");P1.slips();return a&&!P(0).eq.length&&ok()'],
['tonic: +3, and the hireling may still fall','go();hum(0);const h=hire(0,"recruit");give(0,"tonic");play(0,"tonic");pick(h);return itemBonus(P(0))===5&&canFall(P(0))&&ok()'],
['bits: without a steed, take one','go();hum(0);const s=ride(1,"trots");give(0,"bits");play(0,"bits");pick(s);return has_(0,"trots")&&!P(1).eq.length&&ok()'],
['three boosters for any item with a bonus','go();const g=wear(0,"bonker");for(const k of ["sparkly","kismet","gizmo"]){give(0,k);play(0,k,g)}return itemBonus(P(0))===9&&ok()'],
['boots of fire stick is a fire attack, double on the bunny','go();wear(0,"stick");fight(0,"huffy");return itemBonus(P(0),G.cb)===6'],
['toxic boots: no curse or mishap takes them; a ring does','go();const t=wear(0,"tootsies");bad(0,"jowl");applyOp(P(0),["item","foot","all"]);P1.slips();const a=has_(0,"tootsies");give(0,"undoring");const m=freeMoves(0).find(m=>m.act==="drop"&&m.card===t);mv(0,m);return a&&!has_(0,"tootsies")&&ok()'],
['stompers: two steeds, both count; without them one','go();const b=wear(0,"stompers");give(0,"trots");play(0,"trots");give(0,"shell");play(0,"shell");const a=itemBonus(P(0))===4&&runMod(P(0),null,null)===-1&&steedIds(P(0)).length===2&&ok();loseCard(P(0),b);checkEnd();return a&&steedIds(P(0)).length===1&&ok()'],
['poach the help: two cards, then any hireling','go();hum(0);const h=hire(1,"grandpa");give(0,"poach");const a=give(0,"imp"),b=give(0,"cizzy");play(0,"poach");pick(a);pick(b);pick(h);return P(0).hire===h&&P(1).hire==null&&!P(0).hand.length&&ok()'],
['diploma: a second hireling; without it she leaves','go();const d=wear(0,"diploma");hire(0,"recruit");give(0,"archer");play(0,"archer");const a=P(0).hire2!=null&&itemBonus(P(0))===4&&ok();loseCard(P(0),d);checkEnd();return a&&P(0).hire2==null&&ok()'],
['quacker: lose a level, gain one or two cards','let n={};for(let r=1;r<60;r++){go();hum(0);give(0,"quacker");play(0,"quacker");G.rng=r;pick(/^Accept/);const l=P(0).lvl,h=P(0).hand.length;n[l+"/"+h]=1;ok()}return n["2/0"]&&n["4/0"]&&n["3/2"]&&Object.keys(n).length===3||Object.keys(n).join()'],
['the Stripecat comes back to the hand','go();const c=ride(0,"stripecat");P1.slips();dropSteed(P(0),"eaten");checkEnd();return P(0).hand.includes(c)&&ok()'],
['the Clucker always gets away','go();ride(0,"clucker");fight(0,"vroom");flee(0);return !G.cb&&P(0).lvl===3'],
['shell: -1 to run, +1 Big, +2 cards','go();const a=handLimit(P(0));ride(0,"shell");return runMod(P(0),null,null)===-1&&bigCap(P(0))===2&&handLimit(P(0))===a+2'],
['hopper: a curse misses on 5 or 6','let miss=0,hit=0;for(let r=1;r<40;r++){go();ride(0,"hopper");G.rng=r;const c=inst("glue");applyCurse(P(0),c,1,false);const has=P(0).curse.includes(c);if(G.lastRoll.v>=5){if(!has)miss++}else if(has)hit++;ok()}return miss>0&&hit>0&&miss+hit===39||[miss,hit]+""'],
['long-neck: leave it and you are away','go();hum(0);ride(0,"neck");P(0).lvl=5;fight(0,"vroom");flee(0);pick(/^Leave/);return !G.cb&&!P(0).eq.length&&P(0).lvl===5&&ok()'],
['long-neck kept: the mishap, no roll','go();hum(0);ride(0,"neck");P(0).lvl=5;fight(0,"vroom");flee(0);pick(/^Keep/);return P(0).lvl===3&&has_(0,"neck")&&ok()'],
['tinker holds a Gnome item, nothing else','go();hire(0,"tinker");return hireOK(P(0),cd(inst("xb-p-buzzer")))&&!hireOK(P(0),cd(inst("bonker")))&&bigCap(P(0))===2'],
['only a man hires Buxom, only a woman the Beefcake','go();give(0,"buxom");give(0,"beef");const a=can(0,"buxom")&&!can(0,"beef");play(0,"buxom");applyOp(P(0),["sex"]);checkEnd();return a&&P(0).hire==null&&ok()'],
['porter: the next item lost comes back','go();hire(0,"snack");const g=wear(0,"bonker");P1.slips();loseCard(P(0),g);checkEnd();const a=P(0).hand.includes(g);P(0).hand.splice(0);P(0).eq.push({id:g,on:true});loseCard(P(0),g);checkEnd();return a&&!P(0).hand.length'],
['peter pal: hireling or steed, and back','go();hum(0);const h=hire(0,"pal");G.active=0;mv(0,freeMoves(0).find(m=>m.card===h));pick(/^Ride/);const a=P(0).hire==null&&steedId(P(0))===h&&itemBonus(P(0))===2&&!itemPool(P(0),"any").length&&ok();mv(0,freeMoves(0).find(m=>m.act==="drop"&&m.card===h));pick(/^Hire/);return a&&P(0).hire===h&&!P(0).eq.length&&ok()'],
['grandpa: no bonus, cheats give him nothing','go();hire(0,"grandpa");give(0,"loophole");give(0,"bonker");wear(0,"grater");return itemBonus(P(0))===0||!validMoves(0).some(m=>m.opt==="h")'],
['sister +2 against undead; shady thief item','go();hire(0,"sister");fight(0,"imp");const a=itemBonus(P(0),G.cb);endCombat();fight(0,"shrub");return a===1&&itemBonus(P(0),G.cb)===3'],
['gas: hirelings run, none come until the steed goes','go();ride(0,"trots");hire(0,"recruit");const c=inst("gas");applyCurse(P(0),c,1,false);checkEnd();give(0,"archer");const a=P(0).hire==null&&!can(0,"archer");dropSteed(P(0),"x");checkEnd();return a&&!P(0).curse.length&&can(0,"archer")&&ok()'],
['glue: everyone -1 to run','go();applyCurse(P(1),inst("glue"),0,false);fight(0,"egg");return runMod(P(0),G.cb,G.cb.mons[0])===-1&&runMod(P(2),G.cb,G.cb.mons[0])===-1'],
['wages: two cards, or the hireling goes','go();hum(0);hire(0,"recruit");hire(1,"archer");give(0,"imp");give(0,"cizzy");applyCurse(P(2),inst("wage"),2,false);if(G.q&&G.q.why==="p1")pick(/^Pay/);while(G.q&&G.q.why==="pay")pick(G.q.opts[0]);return P(0).hire!=null&&!P(0).hand.length&&P(1).hire==null&&ok()'],
['pantry: one steed is eaten','go();ride(0,"trots");ride(1,"shell");applyCurse(P(2),inst("pantry"),2,false);return steedIds(P(0)).length+steedIds(P(1)).length===1&&ok()'],
['misery: everyone but the player loses a level','go();applyCurse(P(1),inst("misery"),0,false);return P(0).lvl===3&&P(1).lvl===2&&P(2).lvl===2&&ok()'],
['bunny: the left player picks the lost item','go();hum(1);const a=wear(0,"bonker");wear(0,"barrel");bad(0,"huffy");const w=G.q.who;pick(a);return w===1&&P(0).eq.length===1&&ok()'],
['hooter: the Wizard takes 3 treasures, no level','go();hum(0);cls(0,"wizard");fight(0,"hooter");pick(/^New/);return !G.cb&&P(0).lvl===3&&P(0).hand.length===3&&ok()'],
['hooter eats the first steed round the table','go();ride(2,"trots");bad(0,"hooter");return !P(2).eq.length'],
['+4 Clerics, +2 women, -3 Dwarves','go();cls(0,"cleric");fight(0,"egg");const a=str();endCombat();P(0).sex="f";fight(0,"dangler");const b=str();endCombat();race(0,"dwarf");fight(0,"barber");return a===5&&b===3&&str()===5'],
['the gamer takes your die: the left player names it','go();hum(0);hum(1);bad(0,"gamer");P(0).lvl=5;fight(0,"vroom");flee(0);const w=G.q&&G.q.who;pick(1);return w===1&&G.lastRoll.v===1&&ok()'],
['potter: only your class items go','go();cls(0,"warrior");wear(0,"xa-p-axe");wear(0,"barrel");bad(0,"potter");return P(0).eq.length===1&&has_(0,"barrel")'],
['deadbeats: the right player picks it up','go();const a=wear(0,"bonker");bad(0,"deadbeats");return !P(0).eq.length&&P(2).hand.includes(a)&&ok()'],
['snitch shows the hand, nothing lost','go();give(0,"imp");bad(0,"snitch");return P(0).hand.length===1'],
['colossus: dead without a Big item','go();bad(0,"colossus");const a=P(0).dead;go();wear(0,"xa-p-axe");bad(0,"colossus");return a&&!P(0).dead'],
['yorick: a man turns, a woman discards','go();bad(0,"yorick");const a=P(0).sex==="f"&&P(0).sexPen;give(0,"imp");bad(0,"yorick");return a&&!P(0).hand.length'],
['buffalo: boots only without headgear','go();wear(0,"xa-p-teeth");wear(0,"tootsies");P(0).eq.pop();const b=wear(0,"stompers"),h=wear(0,"noggin");bad(0,"buffalo");const a=has_(0,"stompers");loseCard(P(0),h);bad(0,"buffalo");return a&&!has_(0,"stompers")'],
['poltergeist and the boss: hireling, then steed','go();hire(0,"recruit");ride(0,"trots");bad(0,"paper");const a=P(0).hire==null&&steedId(P(0))!=null;hire(0,"archer");bad(0,"boss");const b=P(0).hire==null&&steedId(P(0))!=null;bad(0,"boss");return a&&b&&steedId(P(0))==null'],
['wobble: a steed licks it off, else a small item','go();ride(0,"trots");wear(0,"barrel");bad(0,"wobble");const a=P(0).eq.length===2;dropSteed(P(0),"x");bad(0,"wobble");return a&&!P(0).eq.length'],
['whatsit: every rival takes one card','go();give(0,"imp");give(0,"cizzy");give(0,"fizz");bad(0,"whatsit");return P(0).hand.length===1&&P(1).hand.length===1&&P(2).hand.length===1&&ok()'],
['polar pal: runs off on odd, fights on even','let a=0,b=0;for(let r=1;r<30;r++){go();G.rng=r;const c=fight(0,"polar");if(G.cb)b++;else a++;ok()}return a>0&&b>0'],
['squawker: the next escape fails','go();P(0).eq=[];bad(0,"squawk");for(let r=0;r<1;r++){fight(0,"egg");P(0).lvl=1;G.cb.mb=20;flee(0)}return G.out.runs[0].ok===false&&!P(0).saddleFail'],
['sphinx: silence costs +5','go();hum(0);fight(0,"sphinx");pick(/^Say/);return str()===17'],
['supervisor: +3 items go, steeds stay','go();ride(0,"limo");wear(0,"bonker");wear(0,"barrel");bad(0,"super");return P(0).eq.length===2&&!has_(0,"bonker")'],
['cyclone: only Big items stay','go();wear(0,"xa-p-axe");wear(0,"barrel");bad(0,"cyclone");return P(0).eq.length===1'],
['boosts: +5, +5 more against the class; fun-sized','go();cls(0,"thief");const c=fight(0,"egg");c.mons[0].enh.push(inst("tiptoe"));const a=str();c.mons[0].enh=[inst("fun")];return a===11&&str()===-4&&cbTreasure(c)===1'],
['spell-proof: no charm','go();cls(0,"wizard");for(const k of ["imp","cizzy","fizz"])give(0,k);const c=fight(0,"egg");const a=validMoves(0).some(m=>m.act==="charm");c.mons[0].enh.push(inst("proof"));return a&&!validMoves(0).some(m=>m.act==="charm")'],
];
let n=0;
const facts=require('./content/x3.json').cards.filter(f=>!f.base);
for(const f of facts){const r=run(`(function(){const c=CARDS.find(c=>c.x3==='c'&&!c.own&&c.n3===${f.n});return c?JSON.stringify({lvl:c.lvl,tr:c.t==='monster'?c.tr:undefined,lv:c.t==='monster'?c.lv:undefined,b:c.b||0,g:c.g||0,cp:c.cp,d:c.d==='door'?'door':'treasure',n:c.n}):'none'})()`);
  const o=r==='none'?{}:JSON.parse(r),want={cp:f.cp,d:f.deck,n:f.name,g:f.g||0};if(f.kind==='monster'){want.lvl=f.lvl;want.tr=f.tr;want.lv=f.lv}if(f.kind!=='monster'&&f.kind!=='level'&&f.b!=null)want.b=f.b;
  const d=Object.entries(want).filter(([k,v])=>o[k]!==v);if(d.length)console.log('FAIL table',f.n,f.name,JSON.stringify(d),r);else n++}
const base=require('./content/x3.json').cards.filter(f=>f.base);const copies=base.reduce((s,f)=>s+f.cp,0);
console.log(`facts ${n}/${facts.length} own cards, base copies ${copies} = ${run("XCOPY.c.length")}`);
let ok=0;for(const [nm,c] of T){let r;try{r=run(`(function(){${c}})()`)}catch(e){r=e.message}if(r===true||r===1)ok++;else console.log('FAIL',nm,'->',r)}
let games=0;for(const ex of ['c','abc'])for(let g=0;g<10;g++){const r=run(`(function(){DEFEX={};for(const e of '${ex}')DEFEX[e]=true;setSeed(${4200+g});newGame('ai',4);let i=0;for(;i<30000&&!G.winner;i++){const s=sideToAct(),m=aiMove(s);if(!m)return 'stuck '+G.phase+' '+JSON.stringify(G.q);const q=performMove(m,s);if(!q.success)return 'rejected '+q.error+JSON.stringify(m);if(!G.q&&!G.cb&&!G.ops.length){const v=checkInvariants();if(v.length)return v[0]}}return G.winner?true:'endless'})()`);if(r===true)games++;else console.log('FAIL game',ex,g,r)}
console.log(`${ok}/${T.length} positions, ${games}/20 games`,errs.length?'errors: '+[...new Set(errs)].slice(0,5).join(' | '):'no errors');
if(ok<T.length||games<20||n<facts.length||errs.length)process.exit(1);
