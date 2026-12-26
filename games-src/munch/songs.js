// ---------- what the printed cards of expansion 2 do (cards-p.js, second half; tests: printed-test.js). It adds to P1 of printed.js ----------
// Hero marks: nosex = neither man nor woman, eager = has to offer help until a fight is lost, skip = misses the next turn, plantfear = -10 against plants, slip = the sex under the slippers.
for(const k of ['kneecaps','kneepads'])DEF[k].knee=1;
for(const c of CARDS)if(c.sp==='plant'||c.k==='xa-p-homebrew')c.plant=1;
Object.assign(P1,{
  curseOf:(p,k)=>p.curse.find(id=>(cd(id).pers||{})[k]),
  both:p=>P1.worn(p,'both'),
  sex:(p,s)=>P1.both(p)||!p.nosex&&p.sex===s,
  other:(a,b)=>P1.both(a)||P1.both(b)||!a.nosex&&!b.nosex&&a.sex!==b.sex,
  couch:p=>P1.worn(p,'couch')&&!(G.cb&&G.cb.noCouch&&G.cb.who===p.i),
  bigE:(p,id)=>!!cd(id).big&&!(p&&p.eq.some(x=>x.to===id&&cd(x.id).unbig)),
  // who may not be asked for help, and cannot be made to help
  noHelp:(o,cb)=>P1.worn(o,'socks')||special(cb,'noelf')&&P1.elf(o),
  elf:p=>isRace(p,'elf')&&!pureRace(p)||P1.worn(p,'elfy'),
  dual:(p,z)=>p[z]!=null,
  // what one item adds in this fight on top of its bonus
  itemX(p,e,c,cb){let b=0;if(c.vj&&cb&&cb.mons.some(m=>/^J/.test(mdef(m).n)))b+=c.vj;if(c.vnose&&cb&&cb.mons.some(m=>NOSE(mdef(m).sp)))b+=c.vnose;
    if(c.rat&&e.to!=null&&cd(e.to).sp==='ratstick')b++;if(e.cheat!=null&&cd(e.cheat).p1==='fits')b+=Math.max(c.b||0,c.elfb||0,c.tb?c.tb.b:0)-ownB(p,c);return b},
  side:(f,cb)=>f.plantfear&&cb.mons.some(m=>mdef(m).plant)?-10:0,
  // called after everything that changes a fight: who may be here at all
  sap(){const cb=G.cb;if(!cb)return;if(special(cb,'dryad'))for(const f of fighters(cb))for(const id of f.cls.filter(id=>cd(id).cls==='wizard')){lg(f.i,`The Lady drains ${f.nm}: a Wizard no more.`);dropTrait(f,id)}
    if(cb.help>=0&&P1.noHelp(P(cb.help),cb)&&special(cb,'noelf')){lg(cb.help,`${P(cb.help).nm} finds it far too cute and steps back.`);cb.help=-1;cb.offer=0}},
  // a new monster; true = the fight goes on without it
  enter2(id,j,c,f,first){const cb=G.cb;
    if(c.sp==='noelf'&&P1.elf(f)){lg(f.i,`${f.nm} finds ${c.n} far too cute to fight.`);cb.mons.splice(j,1);discard(id);cb.loot=!cb.killed.length;checkEmpty();return true}
    if(c.sp==='fowl'){const h=fighters(cb).find(x=>P1.curseOf(x,'die')!=null);if(h){const q=P1.curseOf(h,'die');h.curse.splice(h.curse.indexOf(q),1);discard(q);lg(h.i,`${c.n} takes the hen from ${h.nm}'s head and is gone. 2 treasures are left.`);cb.mons.splice(j,1);discard(id);drawTo(f,'treasure',2);checkEmpty();return true}}
    P1.sap();
    if(c.sp==='swaprat'&&!f.eq.length&&f.hire==null)queue(f,[['swaprat',id]],null);
    if(first&&P1.worn(f,'couch')&&cb.noCouch==null){cb.noCouch=false;if(f.human)queue(f,[['couchask']],null)}
    return false},
  // a die that others may still change: the roller's Weighted Die, then a cat. r = {p, what, need, good: the values that are good for the roller, best, f: what happens then}
  roll(r){const v=d6();P1.rolls(r,v,G.lastRoll?G.lastRoll.id+1:1);const p=P(r.p),die=p.hand.find(id=>cd(id).sp==='die');
    if(die!=null){choose(r.p,'p1',[`Keep the ${v}`].concat([1,2,3,4,5,6].filter(x=>x!==v).map(x=>`Turn it to ${x}`)),{k:'p1',f:'dieturn',r,v,die},`You rolled ${v}. Use your ${cname(die)}?`);return}
    P1.cats(r,v,0)},
  rolls(r,v,id){G.lastRoll={v,mod:r.mod||0,need:r.need||0,who:r.p,ok:r.good.includes(v),id,what:r.what}},
  cats(r,v,i){for(;i<G.pl.length;i++){const o=P(i);if(o.gone||o.dead)continue;const c=o.hand.find(id=>cd(id).p1==='cat');if(c==null)continue;choose(i,'p1',['Let it be','The cat jumps'],{k:'p1',f:'cat',r,v,o:i,c},`${P(r.p).nm} rolled ${v}. Send the cat?`);return}
    P1.rolled[r.f](r,v)},
  rolled:{
    steal(r,x){const p=P(r.p),v=P(r.v),n=x+(r.mod||0),s=p.i;if(n>=R.THEFT){const l=lift(v,r.card),e=l[0];if(e.cheat!=null)discard(e.cheat);p.eq.push({id:r.card,on:false},...l.slice(1));lg(s,`${p.nm} rolls ${n} and steals ${cname(r.card)} from ${v.nm}!`);fixBig(p)}else{loseLv(p,1);lg(s,`${p.nm} rolls ${n} and gets caught stealing from ${v.nm}. Down a level.`)}},
    song2(r,b){const p=P(r.by);P1.roll({p:r.by,what:'song',need:b+1,good:[1,2,3,4,5,6].filter(x=>x>b),best:6,f:'song',o:r.p,b})},
    song(r,a){const p=P(r.p),o=P(r.o),cb=G.cb,ok=a>r.b;lg(p.i,`${p.nm} sings for ${o.nm}: ${a} against ${r.b}. ${ok?`${o.nm} has to help for free!`:'No luck.'}`);if(ok){cb.help=r.o;cb.offer=0;cb.forced=true;for(const x of cb.mons)if(mdef(x).sp==='nohelp')cb.help=-1;reopen()}},
    gamble(r,v){const p=P(r.p);lg(p.i,`${p.nm} rolls ${v}: ${v<3?'lose a level':v<5?'1 treasure':'2 treasures'}.`);if(v<3)loseLv(p,1);else drawTo(p,'treasure',v<5?1:2)},
    handroll(r,v){const p=P(r.p);lg(p.i,`${p.nm} rolls ${v}: that many cards must go.`);applyOp(p,['hand',v],r.src)},
    lvlroll(r,v){const p=P(r.p);lg(p.i,`${p.nm} rolls ${v}.`);applyOp(p,['lvl',v],r.src)},
    slugs(r,v){const p=P(r.p);lg(p.i,`${p.nm} rolls ${v}: that many items or cards must go.`);G.slug={p:p.i,left:v};slugNext()},
    orcs(r,v){const p=P(r.p);if(v<=2){lg(p.i,`${p.nm} rolls ${v}: trampled!`);die(p,r.src?cd(r.src).n:'')}else{const l=loseLv(p,v);lg(p.i,`${p.nm} rolls ${v} and loses ${l} levels.`)}},
    pack(r,v){const p=P(r.p);if(v===6){const i=p.curse.indexOf(r.id);if(i>=0)discard(p.curse.splice(i,1)[0]);lg(p.i,`A 6: ${cname(r.id)} swallows itself. The curse is over.`)}else{lg(p.i,`A ${v}: the backpack is hungry.`);applyOp(p,['hand',v],null)}},
    casino(r,v){const p=P(r.p);lg(p.i,`${p.nm} rolls ${v}: ${['','lose a level','discard a card','1 treasure','1 treasure','2 treasures','3 treasures'][v]}.`);if(v===1)loseLv(p,1);else if(v===2)queue(p,[['handtable',1]],null,true);else{const n=v<5?1:v-3,h=p.hand.length;drawTo(p,'treasure',n);if(p.hand.length>h)lg(p.i,`Face up: ${p.hand.slice(h).map(cname).join(', ')}.`)}},
    strike(r,v){const p=P(r.p);if(v===6)lg(p.i,`A 6: ${cname(r.id)} survives.`);else if(p.eq.some(e=>e.id===r.id)){loseCard(p,r.id,'worn out');revalidate(p)}},
    hare(r,v){const cb=G.cb;if(!cb)return;const m=cb.mons.find(m=>m.id===r.m);if(v===6&&m){m.setl=15;cb.nohelp=true;lg(cb.who,'A 6! That was no rabbit. Level 15.')}else lg(cb.who,`A ${v}: just a rabbit.`);P1.ready()},
    amulet(r,v){const p=P(r.p);if(v<4){const a=p.eq.find(e=>cd(e.id).sp==='amulet');if(a)loseCard(p,a.id,'it failed');curseOn(p,r.id,r.by,r.kicked);return}lg(p.i,`A ${v}: ${p.nm}'s amulet blocks the curse.`);discard(r.id);if(v===6)gainLv(p,1,'the amulet',false)},
    run(r){const cb=G.cb,q=cb.runs[r.run],p=P(r.p);lg(r.p,`${p.nm} rolls ${r.v}${q.mod?` ${q.mod>0?'+':''}${q.mod}`:''} to escape ${mdef(runMon(q)).n}: ${q.ok?'gets away!':'caught!'}`);if(!q.ok)return caught(q);finishRun(q)}},
  // the fighter says ready: a rabbit is rolled for first, then the others have their say
  ready(){const cb=G.cb,m=cb.mons.find(m=>mdef(m).sp==='hare'&&!m.rolled);if(m){m.rolled=1;P1.roll({p:cb.who,what:'hare',need:0,good:[1,2,3,4,5],best:1,f:'hare',m:m.id});return}
    if(!winning(cb)){reopen();return}cb.stage='others';cb.ord=[];for(let j=1;j<G.pl.length;j++){const o=P((cb.who+j)%G.pl.length);if(!o.gone)cb.ord.push(o.i)}cb.oi=0;if(!cb.ord.length)resolveWin();else lg(cb.who,`${P(cb.who).nm} is ready to fight. Last chance to interfere!`)},
  // before the fighters run: somebody may jump in as the helper
  mayJump:(o,cb)=>o.i!==cb.who&&o.i!==cb.help&&!o.dead&&!o.gone&&!cb.nohelp&&!cb.dbl&&!cb.phantom&&together(P(cb.who),o)&&!P1.noHelp(o,cb)&&!(persMod(o,'spook')&&cb.mons.some(undeadM)),
  jumpers(){const cb=G.cb;cb.jump=cb.jump||{};for(const o of alive()){if(cb.jump[o.i]||!P1.mayJump(o,cb))continue;const id=o.hand.find(x=>cd(x).p1==='takeme');if(id==null)continue;cb.jump[o.i]=1;
      choose(o.i,'p1',['No','Jump in'],{k:'p1',f:'jump',o:o.i,id},`${P(cb.who).nm} is losing and about to run. Play ${cname(id)}?`);return true}return false},
  jumpIn(o){const cb=G.cb;if(cb.help>=0){const h=P(cb.help);P1.back(h);lg(h.i,`${h.nm} has to make room.`)}cb.help=o.i;cb.offer=0;cb.first=false;cb.payItem=null;lg(o.i,`${o.nm} is the helper now. No treasure asked.`);P1.sap();reopen()},
  // cards somebody played in this fight go back to the hand; only = just the ones that helped the monsters
  back(o,only){const cb=G.cb;let n=0;cb.os=cb.os.filter(x=>{if(x.by!==o.i||x.v==null||only&&x.side!=='m')return true;if(x.side==='p')cb.pb-=x.v;else cb.mb-=x.v;o.hand.push(x.id);n++;return false});if(n)lg(o.i,`${o.nm} takes back ${n} card${n>1?'s':''}.`)},
  // a rival keeps their distance: no card against me this turn
  banned(s,out){const bs=(G.bans||[]).filter(b=>b.o===s).map(b=>b.v);if(!bs.length)return out;const cb=G.cb,inF=cb&&s!==cb.who&&s!==cb.help&&fighters(cb).some(f=>bs.includes(f.i));
    return out.filter(m=>{const c=cd(m.card);if((c.t==='curse'||c.t==='level'&&c.sp==='kind'||c.sp==='steal'||c.sp==='poach')&&bs.includes(m.tgt))return false;return !(inF&&m.tgt!=='p'&&(c.t==='enh'||c.t==='oneshot'||c.t==='monster'||c.t==='special'))})},
  // the sock drawer: leaving the slippers means choosing
  slips(){if(G.q||G.ops.length||G.then||G.winner)return;for(const p of alive()){const w=P1.both(p);if(w&&p.slip==null)p.slip=p.sex;else if(!w&&p.slip!=null){if(p.dead){p.slip=null;continue}const was=p.slip;p.slip=null;choose(p.i,'p1',['Be a man','Be a woman'].sort((a,b)=>(was==='m')===/ man/.test(a)?-1:1),{k:'p1',f:'slip',p:p.i,was},'The slippers are off. Which sex do you choose? A new one costs 5 in your next fight.');if(G.q)return}}},
  ringOf:p=>{const h=p.hand.find(x=>cd(x).sp==='ward');if(h!==undefined)return h;const e=p.eq.find(e=>e.on&&cd(e.id).sp==='ring2');return e?e.id:undefined},
  // run away with the ring, whatever was played: one level for the whole fight
  ringRun(p,r){const cb=G.cb,k='rg'+p.i;if(cb.used[k]===undefined&&P1.worn2(p,'ring2')){choose(p.i,'p1',['Use it: -1 level','Run without it'],{k:'p1',f:'ringrun',p:p.i},'Get away for sure with your ring?');return true}
    if(cb.used[k]!==1)return false;r.ok=true;r.glued=true;lg(p.i,`${p.nm} is gone in a puff of smoke.`);finishRun(r);return true},
  worn2:(p,sp)=>eqItems(p).some(id=>cd(id).sp===sp),
  credit(p){for(const o of alive())if(o!==p&&!o.dead&&o.lvl<R.CAPL){const id=o.hand.find(x=>cd(x).sp==='credit');if(id!=null)queue(o,[['credit',id,p.i]],null)}},
  // a fight was won with kills
  won(cb){for(const f of fighters(cb)){const q=P1.curseOf(f,'amn');if(q!=null){f.curse.splice(f.curse.indexOf(q),1);discard(q);lg(f.i,`${f.nm} remembers everything again.`);revalidate(f)}
      const t=P1.curseOf(f,'notrouble');if(t!=null&&f.i===cb.help){f.curse.splice(f.curse.indexOf(t),1);discard(t);lg(f.i,`${f.nm} may look for trouble again.`)}}},
  over2(f,cb){if(f.eager==='new')f.eager=true;else if(f.eager&&cb.runs&&!cb.won){f.eager=false;lg(f.i,`The sugar rush is over: ${f.nm} need not help any more.`)}},
  // the end of the fight without a winner: monsters gone, nothing to take
  stop(){const cb=G.cb;cb.loot=false;endCombat()},
  turnEnd(p){const id=P1.curseOf(p,'pack');if(id==null)return endTurn();queue(p,[['pack',id],['endturn']],null);runOps()}
});
// ---- playing the cards ----
{const plays=P1.plays,play=P1.play,ai=P1.ai,aiMove=P1.aiMove;Object.assign(P1,{
  plays(p,id,c,x){const o=[{act:'play',card:id}],cb=G.cb,yes=a=>a?o:[];switch(c.p1){
    case 'filthy':case 'typo':return yes(x.inCb&&cb.mons.some(m=>c.p1==='typo'?mdef(m).lvl>1:!m.rich));
    case 'busy':case 'gods':return yes(x.inCb&&cb.mons.length);
    case 'takeme':return yes(x.inCb&&P1.mayJump(p,cb));
    case 'order':return yes(alive().some(o=>o!==p));
    case 'pie':return yes(x.inCb||isRace(p,'halfling')&&p.lvl<R.CAPL&&!dn('kill',p));
    case 'duck':return yes(x.my&&calmPh());
    case 'fits':return yes(x.my&&calmPh()&&P1.fit()!=null);
    case 'casino':return yes(x.my&&calmPh()&&P1.stake(p).reduce((a,k)=>a+goldOf(p,k),0)>=500);
    case 'cat':return []}
    return plays(p,id,c,x)},
  fit:()=>G.td.slice().reverse().find(x=>cd(x).t==='item'&&!isB(cd(x))&&!cd(x).steed),
  stake:p=>sellable(p).filter(id=>!hireItem(p).includes(id)),
  play(p,id,c){const cb=G.cb,s=p.i;if(!['filthy','typo','busy','gods','takeme','order','pie','duck','fits','casino'].includes(c.p1))return play(p,id,c);
    const fin=()=>{if(cb&&G.cb===cb&&!G.then)G.then='reopen'};if(c.p1!=='fits')discard(id);lg(s,`${p.nm} plays ${c.n}.`);
    switch(c.p1){
    case 'filthy':case 'typo':choose(s,'zap',cb.mons.map(m=>m.id),{k:'p1',f:c.p1},c.p1==='typo'?'Which monster is level 1?':'Whose treasure may be swapped?');break;
    case 'gods':lg(-1,`All the monsters are dead. No treasure, no level.`);P1.stop();break;
    case 'busy':{const ord=alive().filter(o=>!o.dead).sort((a,b)=>(a.i-cb.who+9*G.pl.length)%G.pl.length-(b.i-cb.who+9*G.pl.length)%G.pl.length);P1.stop();for(const o of ord)queue(o,[['swaplv']],null);runOps();break}
    case 'takeme':P1.jumpIn(p);break;
    case 'order':choose(s,'cave',alive().filter(o=>o!==p&&!o.dead).map(o=>o.i),{k:'p1',f:'order',v:s},'Who has to keep their distance?');break;
    case 'pie':{const n=isRace(p,'orc')?4:2,eat=isRace(p,'halfling')&&p.lvl<R.CAPL&&!dn('kill',p),o=(G.cb?[`Throw: +${n} heroes`,`Throw: +${n} monsters`]:[]).concat(eat?['Eat it: +1 level']:[]);choose(s,'p1',o,{k:'p1',f:'pie',p:s,n,id},'What do you do with the pie?');break}
    case 'duck':queue(p,[['duckrob'],['duckgive'],['ducktop'],['up',1],['handtable',2],['ducklast']],id);runOps();break;
    case 'fits':{const x=P1.fit();G.td.splice(G.td.lastIndexOf(x),1);p.eq.push({id:x,on:true,cheat:id});lg(s,`It is ${cname(x)}, and it fits ${p.nm} perfectly.`);break}
    case 'casino':queue(p,[['stake',500]],id);runOps();break}},
  ai(p,opts,c){const cb=G.cb,mine=cb&&(p.i===cb.who||p.i===cb.help);switch(c&&c.f){
    case 'dieturn':return c.r.good.includes(c.v)?opts[0]:opts.find(o=>new RegExp(`${c.r.best}$`).test(o))||opts[0];
    case 'cat':{const ok=c.r.good.includes(c.v);return opts[c.r.p===p.i?(ok?0:1):ok&&threat(P(c.r.p))>=threat(p)&&P(c.r.p).lvl>=5?1:0]}
    case 'swaprat':return opts[winning(cb)?1:0];case 'ratpick':case 'duckgive':{const l=opts.slice().sort((a,b)=>cardValue(p,b)-cardValue(p,a));return c.f==='ratpick'?l[0]:l[l.length-1]}
    case 'jump':{const s=sideStr(cb)-(cb.help>=0?pStr(P(cb.help)):0);return opts[s+pStr(p)>monStr(cb)&&P(cb.who).lvl+fightLv(cb)<R.WIN?1:0]}
    case 'ringrun':return opts[aiRisk(p)||cb.mons.some(m=>mdef(m).sp==='noescape'||NOSE(mdef(m).sp))?0:1];
    case 'swaplv':return p.lvl>=R.CAPL?opts[0]:opts[opts.length-1];
    case 'rich':return opts[cardValue(p,c.id)<5?1:0];
    case 'pie':return opts.find(o=>/^Eat/.test(o)&&!mine)||opts[mine?0:Math.min(1,opts.length-1)];
    case 'strike':{const g=monStr(cb)-sideStr(cb),l=opts.slice().sort((a,b)=>fullB(p,a)-fullB(p,b));return l.find(id=>2*fullB(p,id)>g)||l[l.length-1]}
    case 'stake':return opts.slice().sort((a,b)=>itemWorth(p,a)+cardValue(p,a)/3-itemWorth(p,b)-cardValue(p,b)/3)[0];
    case 'ducktop':return opts.slice().sort((a,b)=>cardValue(p,b)-cardValue(p,a))[0];
    case 'credit':return opts[0]}
    return ai(p,opts,c)},
  aiMove(p,vm){const m0=aiMove(p,vm);if(m0)return m0;const cb=G.cb,f=k=>vm.find(m=>m.act==='play'&&cd(m.card).p1===k);let m;
    if(!cb||cb.stage==='run')return isRace(p,'halfling')&&f('pie')||f('fits')||f('duck')||(m=f('casino'))&&p.lvl<8&&P1.stake(p).filter(id=>{const e=p.eq.find(e=>e.id===id);return !(e&&e.on)}).reduce((a,k)=>a+goldOf(p,k),0)>=500&&p.lvl===R.CAPL-1&&m||null;
    const mine=p.i===cb.who||p.i===cb.help,win=winning(cb),gap=monStr(cb)-sideStr(cb),deadly=cb.mons.some(m=>isDeadly(mdef(m)));
    if(mine&&!win){if((m=f('typo'))&&Math.max(...cb.mons.map(x=>mdef(x).lvl))-1>=gap)return m;if((m=f('pie'))&&gap<(isRace(p,'orc')?4:2))return m;if(deadly||gap>6)return f('gods')||f('busy')||null;return null}
    if(mine)return f('filthy')||null;if(aiHold(p,P(cb.who))||aiIdle(p))return null;
    if(win&&P(cb.who).lvl+fightLv(cb)>=R.WIN)return f('gods')||f('busy')||null;
    if(win&&-gap<(isRace(p,'orc')?4:2)&&(m=f('pie')))return m;return null}
})}
Object.assign(P1.cont,{
  dieturn(c,v){const n=/^Turn/.test(v)?+v.slice(-1):c.v;if(n!==c.v){spend(P(c.r.p),c.die);P1.rolls(c.r,n,G.lastRoll.id+1);lg(c.r.p,`${P(c.r.p).nm} turns the die to ${n}.`)}P1.cats(c.r,n,0)},
  cat(c,v){const o=P(c.o);if(/^Let/.test(v))return P1.cats(c.r,c.v,c.o+1);spend(o,c.c);lg(c.o,`${o.nm}'s cat jumps on the die. ${P(c.r.p).nm} rolls again.`);if(c.r.f==='run'){const q=G.cb.runs[c.r.run];return roll(q)}P1.roll(c.r)},
  filthy(c,v){const m=G.cb.mons.find(m=>m.id===v);if(m)m.rich=1;reopen()},
  typo(c,v){const m=G.cb.mons.find(m=>m.id===v);if(m){lg(-1,`${mdef(m).n} is level 1 now.`);m.setl=1}reopen()},
  order(c,v){const cb=G.cb;if(v==null)return;const o=P(v);(G.bans=G.bans||[]).push({o:v,v:c.v});lg(v,`${o.nm} plays no cards against ${P(c.v).nm} for the rest of this turn.`);
    if(cb&&cb.stage!=='run'&&fighters(cb).some(f=>f.i===c.v)&&v!==cb.who&&v!==cb.help){P1.back(o,1);for(const m of cb.mons)m.enh=m.enh.filter(id=>{if((cb.by||{})[id]!==v||(cd(id).b||0)<0)return true;o.hand.push(id);return false});
      for(let j=cb.mons.length-1;j>=0;j--)if(cb.mons[j].by===v&&cb.mons[j].like==null){const m=cb.mons.splice(j,1)[0];o.hand.push(m.id);m.enh.forEach(discard)}if(!checkEmpty())reopen()}},
  pie(c,v){const p=P(c.p),cb=G.cb;if(/^Eat/.test(v)){gainLv(p,1,'eating the pie',false);lg(p.i,`${p.nm} eats the whole pie and goes up a level.`);if(cb)reopen();return}const m=/monsters$/.test(v);G.td.splice(G.td.lastIndexOf(c.id),1);cb.os.push({id:c.id,side:m?'m':'p',by:p.i,v:c.n});if(m){cb.mb+=c.n;note(cb.who,p.i,'boost')}else cb.pb+=c.n;fx('shot',p.i);reopen()},
  swaprat(c,v){const cb=G.cb,p=P(c.p);if(/^Fight/.test(v)||!cb)return;const j=cb.mons.findIndex(m=>m.id===c.id);if(j<0)return;const m=cb.mons.splice(j,1)[0];discard(m.id);m.enh.forEach(discard);const two=[drawOne('treasure'),drawOne('treasure')].filter(x=>x!=null);if(!two.length){checkEmpty();return}lg(p.i,`${mdef(m).n} shows ${two.map(cname).join(' and ')}.`);G.two=two;choose(p.i,'p1',two,{k:'p1',f:'ratpick',p:p.i},'Take which one?')},
  ratpick(c,v){const p=P(c.p);for(const id of G.two)if(id!==v)discard(id);G.two=null;lg(p.i,`${p.nm} takes ${cname(v)}. No fight.`);gain(p,v);if(G.cb)checkEmpty()},
  couch(c,v){G.cb.noCouch=/^No/.test(v)},
  jump(c,v){const o=P(c.o);if(/^Jump/.test(v)){spend(o,c.id);lg(o.i,`${o.nm} plays ${cname(c.id)}.`);P1.jumpIn(o)}else if(!P1.jumpers())startRun()},
  slip(c,v){const p=P(c.p);p.sex=/ man/.test(v)?'m':'f';p.nosex=false;if(p.sex!==c.was)p.sexPen=true;revalidate(p)},
  ringrun(c,v){const cb=G.cb,p=P(c.p);if(/^Use/.test(v)){cb.used['rg'+c.p]=1;const l=loseLv(p,1);lg(p.i,`${p.nm} turns the ring${l?' and loses a level':''}.`)}else cb.used['rg'+c.p]=2;nextRun()},
  loseany(c,v){if(v!=null){loseCard(P(c.p),v);revalidate(P(c.p))}},
  swaplv(c,v){const p=P(c.p);if(typeof v!=='number')return;spend(p,v);lg(p.i,`${p.nm} hands over ${cname(v)} for 2 treasures.`);drawTo(p,'treasure',2);queue(p,[['swaplv']],null,true)},
  rich(c,v){const p=P(c.p);if(!/^Throw/.test(v)){if(p.human&&p.i!==G.active)(G.now=G.now||[]).push([p.i,c.id]);return}p.hand.splice(p.hand.indexOf(c.id),1);discard(c.id);const n=drawOne('treasure');lg(p.i,`${p.nm} throws a treasure back and draws another.`);if(n!=null){gain(p,n);if(p.human&&p.i!==G.active)(G.now=G.now||[]).push([p.i,n])}},
  strike(c,v){const p=P(c.p),cb=G.cb,b=2*fullB(p,v);cb.pb+=b;(cb.semi=cb.semi||[]).push([p.i,v]);lg(p.i,`${cname(v)} counts three times: +${b}.`);reopen()},
  stake(c,v){const p=P(c.p),g=goldOf(p,v);loseCard(p,v,'on the table');queue(p,[c.left-g>0?['stake',c.left-g]:['spin']],null,true)},
  duckgive(c,v){const p=P(c.p),o=P(c.o);p.hand.splice(p.hand.indexOf(v),1);o.hand.push(v);lg(p.i,`${p.nm} gives a card to ${o.nm}.`)},
  ducktop(c,v){const p=P(c.p);for(const z of ['td','dd']){const i=G[z].lastIndexOf(v);if(i>=0){G[z].splice(i,1);break}}p.hand.push(v);lg(p.i,`${p.nm} takes ${cname(v)} from the discards.`)},
  credit(c,v){const o=P(c.p);if(!/^Me/.test(v)||!o.hand.includes(c.id))return;spend(o,c.id);gainLv(o,1,cname(c.id),false);lg(o.i,`${o.nm} takes the credit too: up a level.`)}
});
const seatStep=(p,d)=>{const n=G.pl.length;let j=p.i;do{j=(j+d+n)%n}while((P(j).gone||P(j).dead)&&j!==p.i);return P(j)};
const ROLLOP=(p,src,what,good,best,o)=>P1.roll(Object.assign({p:p.i,what,need:0,good,best,f:what,src},o||{}));
Object.assign(OPS2,{
  nosex(p){if(P1.both(p))return;p.nosex=true;lg(p.i,`${p.nm} is neither a man nor a woman, until somebody else changes sex.`);revalidate(p)},
  orcdraw(p){for(const o of alive())if(o!==p&&!o.dead&&isRace(o,'orc')&&p.hand.length){o.hand.push(p.hand.splice(rnd(p.hand.length),1)[0]);lg(o.i,`${o.nm} the Orc draws a card from ${p.nm}'s hand.`)}},
  skipturn(p){p.skip=true},
  ratswap(p){const l=itemPool(p,'any').sort((a,b)=>goldOf(p,b)-goldOf(p,a));if(!l.length)return;loseCard(p,l[0],'swapped');revalidate(p);const id=drawOne('treasure');if(id!=null){lg(p.i,`${p.nm} gets ${cname(id)} for it.`);gain(p,id)}},
  guilt(p){let n=0;for(const o of alive())if(o!==p&&!o.dead&&o.lvl<p.lvl){const g=gainLv(o,1,'guilt',false);n+=g;if(g)lg(o.i,`${o.nm} goes up a level.`)}applyOp(p,['lvl',n],null)},
  eager(p){p.eager='new';lg(p.i,`${p.nm} has to offer help in every fight now, for nothing.`)},
  showhand(p){const l=p.hand.filter(id=>cd(id).t==='monster'||cd(id).t==='enh');lg(p.i,`${p.nm} shows the hand: ${p.hand.map(cname).join(', ')||'empty'}.`);l.forEach(id=>spend(p,id));if(l.length)lg(p.i,`${l.length} card${l.length>1?'s':''} discarded.`)},
  loseany(p,op){const l=itemPool(p,'any');if(!l.length)return;if(op[1]>1)G.ops.unshift({p:p.i,op:['loseany',op[1]-1],src:null});choose(p.i,'lose',l,{k:'p1',f:'loseany',p:p.i},'Choose an item to lose.')},
  blast(p){queue(p,[['loseany',2]],null);for(const o of alive())if(o!==p&&!o.dead)queue(o,[['loseany',1]],null)},
  pigbad(p,op,src){if(P1.both(p)||p.nosex)return;applyOp(p,p.sex==='f'?['item','armor','all']:['lvl',1],src)},
  over2b(p){const l=p.eq.filter(e=>e.on&&e.to==null&&fullB(p,e.id)>2).map(e=>e.id);l.forEach(id=>loseCard(p,id));revalidate(p)},
  plantfear(p){p.plantfear=true},
  knees(p,op,src){const l=p.eq.filter(e=>e.on&&cd(e.id).knee).map(e=>e.id);l.forEach(id=>loseCard(p,id));applyOp(p,['lvl',l.length?2:1],src)},
  raise(p){const id=G.dd.slice().reverse().find(x=>cd(x).t==='monster'),cb=G.cb;if(id==null||cb&&cb.stage==='run'){lg(p.i,'No monster in the discards: nothing happens.');return}G.dd.splice(G.dd.lastIndexOf(id),1);lg(p.i,`${cname(id)} rises from the discards, undead.`);
    if(cb)enterMonster(id,p.i,false);else{const ph=G.phase,back=p.i===G.active&&ph==='after'?null:{phase:ph,fought:G.fought};startCombat(p.i,id,'rise');if(G.cb)G.cb.back=back;else if(back){G.phase=back.phase;G.fought=back.fought}}
    const m=G.cb&&G.cb.mons.find(m=>m.id===id);if(m){m.und=1;P1.spooked()}},
  tripped(p){const n=G.pl.length;for(let j=1;j<n;j++){const o=P((p.i-j+n)%n);if(!o.gone&&!o.dead)drawTo(o,'treasure',1)}lg(p.i,`Everyone but ${p.nm} draws a treasure.`)},
  swaprat(p,op){const cb=G.cb;if(cb&&cb.mons.some(m=>m.id===op[1]))choose(p.i,'p1',['See 2, take 1','Fight it'],{k:'p1',f:'swaprat',p:p.i,id:op[1]},'You own nothing. The Swap Rat lets you take a treasure instead of a fight.')},
  couchask(p){if(G.cb)choose(p.i,'p1',['Yes: -1 to run','No, it stays outside'],{k:'p1',f:'couch'},'Lie on the Thinking Couch in this fight? Then you are a Wizard too.')},
  swaplv(p){const l=p.hand.filter(id=>cd(id).t==='level');if(l.length)choose(p.i,'p1',l.concat('Keep them'),{k:'p1',f:'swaplv',p:p.i},'Give the monsters a Go Up a Level card for 2 treasures?')},
  swapone(p,op){if(!p.hand.includes(op[1]))return;choose(p.i,'p1',['Keep it','Throw it back'],{k:'p1',f:'rich',p:p.i,id:op[1]},`Stinking rich: keep ${cname(op[1])}, or swap it once for a new one?`)},
  now(){nowNext()},
  semi(p,op){if(p.eq.some(e=>e.id===op[1]))P1.roll({p:p.i,what:'triple',need:6,good:[6],best:6,f:'strike',id:op[1]})},
  pack(p,op){if(p.curse.includes(op[1]))P1.roll({p:p.i,what:'pack',need:0,good:[6],best:6,f:'pack',id:op[1]})},
  endturn(){endTurn()},
  stake(p,op){const l=P1.stake(p);if(l.length)choose(p.i,'p1',l,{k:'p1',f:'stake',p:p.i,left:op[1]},`Discard items worth ${op[1]} gold more.`)},
  spin(p){P1.roll({p:p.i,what:'casino',need:3,good:[3,4,5,6],best:6,f:'casino'})},
  duckrob(p){const o=seatStep(p,1);if(o!==p&&o.hand.length){p.hand.push(o.hand.splice(rnd(o.hand.length),1)[0]);lg(p.i,`${p.nm} takes a random card from ${o.nm}.`)}},
  duckgive(p){const o=seatStep(p,-1);if(o!==p&&p.hand.length)choose(p.i,'p1',p.hand.slice(),{k:'p1',f:'duckgive',p:p.i,o:o.i},`Which card does ${o.nm} get?`)},
  ducktop(p,op,src){const top=z=>z.slice().reverse().find(id=>cd(id).p1!=='duck'),l=[top(G.td),top(G.dd)].filter(x=>x!==undefined);if(l.length)choose(p.i,'p1',l,{k:'p1',f:'ducktop',p:p.i},'Take the top card of which discard pile?')},
  ducklast(){},
  credit(p,op){if(p.hand.includes(op[1])&&p.lvl<R.CAPL)choose(p.i,'p1',['Me too: +1 level','Not now'],{k:'p1',f:'credit',p:p.i,id:op[1]},`${P(op[2]).nm} won a fight and goes up. Play ${cname(op[1])}?`)},
  lvlroll(p,op,src){ROLLOP(p,src,'slugs',[1,2],1,{f:'lvlroll'})}
});
