// ---------- what the printed cards of cards-p.js do (engine.js and ai.js call P1; tests: printed-test.js) ----------
// Hero marks: nh = things in the hands do nothing (this fight 'new', next fight true), naughty = no treasure until a monster is killed alone, stink = ids of the smelly clothes, boom = a dagger on its way home.
for(const k of ['cizzy','fizz','hotsauce','frosty','garlic','courage','snooze','vanish','parrot','notmine'])DEF[k].po=1;   // the potions of the base box
for(const k of ['blazing','jerkin','leggings','kneecaps'])if(DEF[k])DEF[k].wear=1;
DEF['xa-p-pal']={k:'xa-p-pal',ref:'dk-xa-p-pal',x3:'a',pub:2,d:'door',t:'item',slot:null,hands:0,n:'Helping Hand, Your Friend',b:3,g:null,pic:'hexmirror',x:'A small item. It waves at the others.'};
const NOSE=sp=>sp==='nose'||sp==='shade';
const P1={
  worn:(p,f)=>eqItems(p).some(id=>cd(id)[f]),
  // ---- the start of a fight, or one more monster: true = the monster is gone again
  enter(id,first){const cb=G.cb,j=cb.mons.findIndex(m=>m.id===id),c=mdef(cb.mons[j]),fs=fighters(cb),f=fs[0];
    if(c.sp==='fear'&&fs.some(x=>isRace(x,c.fear))){lg(f.i,`${c.n} see an Orc and run. Their treasure stays.`);P1.away(j,false);return true}
    if(c.sp==='wont'&&fs.some(x=>P1.sex(x,'f')||P1.worn(x,'pants'))){lg(f.i,`${c.n} won't fight here and floats off.`);discard(id);cb.mons.splice(j,1);cb.loot=!cb.killed.length;checkEmpty();return true}
    if(c.sp==='squash'&&fs.some(x=>isRace(x,c.fear))){lg(f.i,`A Halfling steps on ${c.n}. Beaten!`);P1.away(j,true);return true}
    if(c.sp==='stench'){cb.nohelp=true;if(cb.help>=0){lg(cb.help,`${P(cb.help).nm} can't stand the smell and leaves.`);cb.help=-1;cb.offer=0}}
    if(P1.smelly(f))cb.nohelp=true;
    if(first&&eqItems(f).some(x=>cd(x).sp==='tower')&&cb.noTw==null){cb.noTw=false;if(!f.human)cb.noTw=(()=>{cb.noTw=true;const w=winning(cb);return w})();else choose(f.i,'p1',['Sit in the tower: +4, but -1 to run away','Leave it outside'],{k:'p1',f:'tower'},'Take the Tower on Wheels into this fight?')}
    if(P1.enter2(id,j,c,f,first))return true;P1.spooked();return false},
  // a monster leaves the fight and its treasure stays (kill = it counts as beaten)
  away(j,kill){const cb=G.cb,m=cb.mons.splice(j,1)[0];cb.killed.push({id:m.id,def:mdef(m),tr:monTr(m,cb),enh:m.enh,kill,rich:m.rich});if(!checkEmpty())reopen()},
  // undead in the fight: whoever fears the dead does not help, and gets no help
  spooked(){const cb=G.cb;if(!cb||!cb.mons.some(undeadM))return;const sc=fighters(cb).filter(f=>persMod(f,'spook'));if(!sc.length)return;if(cb.help>=0){lg(cb.help,`Undead! ${P(cb.help).nm} leaves the fight.`);cb.help=-1;cb.offer=0}if(sc[0].i===cb.who)cb.nohelp=true},
  smelly:p=>!!(p.stink&&p.stink.some(id=>p.eq.some(e=>e.id===id)||p.hand.includes(id))),
  // a fight nobody can win: the fighters have to run whatever their strength
  mustRun(cb){const fs=fighters(cb);
    if(special(cb,'chap')&&!(cb.help>=0&&P1.other(P(cb.help),P(cb.who))))return true;
    if(cb.mons.some(undeadM)&&persMod(P(cb.who),'spook'))return true;
    return cb.mons.some(m=>mdef(m).sp==='nopNotElf')&&fs.some(f=>f.eq.some(e=>cd(e.id).sp==='almost'))},
  // extra strength of one monster
  mon(m,cb,c,enh){let s=m.add||0;if(c.sp==='spore'&&enh.some(id=>cd(id).k==='gargantuan'))s+=15;
    if(c.sp==='snot'&&cb.mons.some(x=>NOSE(mdef(x).sp))||NOSE(c.sp)&&special(cb,'snot'))s+=10;if(c.sp==='dblenh'){s+=enhSum(enh).b;for(const v of [].concat(...enh.map(id=>cd(id).vs||[])))if(fighters(cb).some(f=>vsHit(f,v,true)))s+=v.b}
    if(c.sp==='arms'){const f=P(cb.who);if(f.eq.filter(e=>e.on&&!e.hb&&!curseOff(f,e)&&cd(e.id).hands>0&&(cd(e.id).b||0)>0).length<2)s+=5}return s},
  noItem:(p,c,cb)=>c.req==='wizard'&&cb.noCouch===true&&!isCls(p,'wizard')&&P1.worn(p,'couch')||p.nh===true&&c.hands>0||c.sp==='tower'&&cb.noTw===true&&p.i===cb.who||c.sp==='almost'&&cb.mons.some(m=>mdef(m).sp==='nopNotElf'),
  run:(p,cb)=>cb&&eqItems(p).some(id=>cd(id).sp==='tower')&&!(cb.noTw===true&&p.i===cb.who)?-1:0,
  fightOver(f){if(f.nh==='new')f.nh=true;else if(f.nh)f.nh=false},
  // ---- cards from the hand ----
  plays(p,id,c,x){const o={act:'play',card:id},cb=G.cb;switch(c.p1){
    case 'friendly':return x.inCb&&cb.mons.length&&!cb.mons.some(m=>m.enh.some(e=>cd(e).mood===1))?[o]:[];
    case 'dead':return x.inCb&&cb.mons.length?[o]:[];
    case 'broke':return x.inCb&&cb.mons.some(m=>!m.broke)?[o]:[];
    case 'mommy':return x.inCb&&P1.babies().length?[o]:[];
    case 'redraw':case 'map':return x.my&&calmPh()?[o]:[];
    case 'garage':return x.my&&calmPh()&&P1.junk(p).length?[o]:[];
    case 'doubt':return x.inCb&&cb.mons.length?[o]:[];
    case 'oil':return x.inCb&&(p.i===cb.who||p.i===cb.help)&&!winning(cb)?[o]:[];
    case 'itch':return x.inCb&&P1.clothes().length?[o]:[]}
    return []},
  babies:()=>G.cb.mons.map((m,j)=>j).filter(j=>{const m=G.cb.mons[j];return m.like==null&&(mdef(m).lvl<=5||m.enh.some(e=>cd(e).k==='tiny'))}),
  clothes:()=>fighters(G.cb).flatMap(f=>f.eq.filter(e=>{const c=cd(e.id);return e.to==null&&(c.slot==='head'||c.slot==='armor'||c.slot==='foot'||c.wear)}).map(e=>e.id)),
  junk:p=>p.eq.filter(e=>e.to==null&&cd(e.id).t==='item'&&cd(e.id).g!=null&&e.cheat==null).map(e=>e.id),
  play(p,id,c){const cb=G.cb,s=p.i;discard(id);const mons=()=>cb.mons.map(m=>m.id),later=()=>{if(cb&&!G.then)G.then='reopen'};
    lg(s,`${p.nm} plays ${c.n}.`);
    switch(c.p1){
    case 'friendly':choose(cb.who,'p1',['Take the treasure, no fight','Fight anyway'],{k:'p1',f:'friendly',id},'The monsters are in a good mood. What now?');break;
    case 'dead':case 'broke':case 'doubt':choose(s,'zap',mons(),{k:'p1',f:c.p1},c.p1==='broke'?'Which monster has no treasure?':'Which monster?');break;
    case 'mommy':choose(s,'zap',P1.babies().map(j=>cb.mons[j].id),{k:'p1',f:'mommy',id},'Whose mother comes?');break;
    case 'redraw':queue(p,[['redraw',0]],id);runOps();break;
    case 'map':{const ids=[];for(let i=0;i<3;i++){const x=drawOne('door');if(x!=null)ids.push(x)}lg(s,`${p.nm} looks at the next ${ids.length} doors.`);queue(p,[['map',ids,[]]],id);runOps();break}
    case 'garage':choose(s,'lose',P1.junk(p),{k:'p1',f:'garage',p:s},'Discard which item?');break;
    case 'oil':cb.oil=true;startRun();break;
    case 'itch':choose(s,'dowse',P1.clothes(),{k:'p1',f:'itch',by:s},'What has to come off?');break}},
  cont:{
    tower(c,v){G.cb.noTw=/^Leave/.test(v)},
    friendly(c,v){const cb=G.cb;if(/^Take/.test(v)){while(cb.mons.length>1)cb.killed.push((m=>({id:m.id,def:mdef(m),tr:monTr(m,cb),enh:m.enh,kill:false}))(cb.mons.pop()));P1.away(0,false);return}
      for(const m of cb.mons){const a=d6()+d6();m.add=(m.add||0)+a;lg(cb.who,`${mdef(m).n} is insulted: +${a}.`)}cb.mood=1;reopen()},
    dead(c,v){const j=G.cb.mons.findIndex(m=>m.id===v);if(j<0)return;lg(-1,`${mdef(G.cb.mons[j]).n} was dead all along.`);P1.away(j,false)},
    doubt(c,v){const j=G.cb.mons.findIndex(m=>m.id===v);if(j<0)return;lg(-1,`Nobody believes in ${mdef(G.cb.mons[j]).n} any more. It is gone.`);P1.away(j,false)},
    broke(c,v){const m=G.cb.mons.find(m=>m.id===v);if(m)m.broke=1;reopen()},
    mommy(c,v){const cb=G.cb,m=cb.mons.find(m=>m.id===v);if(!m)return;const z=G.dd.lastIndexOf(c.id);if(z>=0)G.dd.splice(z,1);cb.mons.push({id:c.id,enh:[],like:m.id,src:m.id,mom:1,snap:m.enh.slice()});lg(-1,`The mother of ${mdef(m).n} is here: level ${mdef(m).lvl+10}!`);fx('monster',c.id);reopen()},
    garage(c,v){const p=P(c.p),g=goldOf(p,v);loseCard(p,v,'thrown out');queue(p,[['garage',2,g,v]],null);runOps()},
    pick2(c,v){const p=P(c.p);if(v==null||v==='No')return;for(const z of ['td','dd']){const i=G[z].lastIndexOf(v);if(i>=0){G[z].splice(i,1);break}}p.hand.push(v);lg(p.i,`${p.nm} takes ${cname(v)} from the discards.`)},
    itch(c,v){const f=fighters(G.cb).find(f=>f.eq.some(e=>e.id===v));if(f)loseCard(f,v,'it itches');reopen()},
    take1(c,v){const p=P(c.v),o=P(c.o),i=p.hand.indexOf(v);if(i<0)return;p.hand.splice(i,1);o.hand.push(v);lg(o.i,`${o.nm} takes ${cname(v)} from ${p.nm}.`)},
    potback(c,v){const p=P(c.p);if(typeof v!=='number')return;spend(p,v);p.lvl++;lg(p.i,`${p.nm} throws ${cname(v)} away: one level back.`);queue(p,[['potback',c.n-1]],null,true)},
    handsmall(c,v){const p=P(c.p);if(/hand/.test(v))applyOp(p,['hand','all']);else itemPool(p,'small').forEach(id=>loseCard(p,id))},
    oneorall(c,v){const p=P(c.p);if(/level/.test(v)){lg(p.i,`${p.nm} goes down to level 1.`);p.lvl=1}else itemPool(p,'any').forEach(id=>loseCard(p,id))},
    lose(c,v){if(v!=null)loseCard(P(c.p),v)},
    redraw(c,v){const p=P(c.p);if(typeof v!=='number'){if(c.n)queue(p,[['deckpick',c.n]],null,true);return}spend(p,v);queue(p,[['redraw',c.n+1]],null,true)},
    deckpick(c,v){const p=P(c.p);drawTo(p,/treasure/.test(v)?'treasure':'door',1);if(c.n>1)queue(p,[['deckpick',c.n-1]],null,true)},
    map(c,v){const p=P(c.p);queue(p,[['map',c.ids.filter(x=>x!==v),c.got.concat(v)]],null,true)},
    give(c,v){const p=P(c.p),o=P(c.o),l=lift(p,v),e=l[0];if(!e)return;if(e.cheat!=null)discard(e.cheat);o.hand.push(...l.map(x=>x.id));lg(p.i,`${p.nm} gives ${cname(v)} to ${o.nm}.`)},
    deep(c,v){const p=P(c.p);if(!/^Discard/.test(v))return;while(p.hand.length)discard(p.hand.pop());lg(p.i,`${p.nm} throws the whole hand away and thinks even deeper.`);gainLv(p,1,'thinking very deeply',false)},
    ring(c,v){const p=P(c.p);if(/^Use/.test(v)){const r=p.hand.find(x=>cd(x).sp==='ward');if(r!=null){spend(p,r);lg(p.i,`${p.nm} uses the ring and keeps the level.`);return}}applyOp(p,['lvl',1])},
    trojan(c,v){const p=P(c.o),w=G.pile;if(v==='No'){P1.after(c.o);return}
      if(p.hand.includes(c.id)){spend(p,c.id)}w.n=0;w.luck=0;lg(p.i,`${p.nm} sends a Present on Wheels: no treasure for ${P(w.who).nm}!`);
      if(typeof v==='number'){p.hand.splice(p.hand.indexOf(v),1);G.pile=null;startCombat(w.who,v,'gift');note(w.who,p.i,'boost')}else drawPile(0)}},
  // a rival may spoil the treasure of a won fight; true = somebody is asked first
  after(from){const w=G.pile;if(!w||w.n<1)return void drawPile(0);
    for(const o of alive())if(o.i!==w.who&&o.i!==w.help&&!o.dead&&(from==null||o.i>from)){const id=o.hand.find(x=>cd(x).p1==='trojan');if(id==null)continue;
      const ms=o.hand.filter(x=>cd(x).t==='monster');if(!o.human){if(aiHold(o,P(w.who))||w.n<2&&!ms.length)continue;const m=ms.sort((a,b)=>cd(b).lvl-cd(a).lvl)[0];P1.cont.trojan({o:o.i,id},m!=null&&cd(m).lvl>4?m:'Only the treasure');return}
      choose(o.i,'p1',ms.concat('Only the treasure','No'),{k:'p1',f:'trojan',o:o.i,id},`${P(w.who).nm} is about to draw ${w.n} treasure${w.n>1?'s':''}. Play your Present on Wheels? A monster from your hand jumps out.`);return}
    drawPile(0)},
  // the dagger comes home: noted when it is stolen, cursed away or sold
  boom(p,id){if(cd(id).sp==='boom')(p.boom=p.boom||[]).push(id)},
  home(p){for(const id of p.boom||[]){let at=null;for(const z of ['td','dd','tr','door']){const i=G[z].indexOf(id);if(i>=0){G[z].splice(i,1);at=1;break}}
      if(!at)for(const o of alive())if(o!==p){if(o.hand.includes(id)){o.hand.splice(o.hand.indexOf(id),1);at=1}else if(o.eq.some(e=>e.id===id)){const l=lift(o,id);if(l[0]&&l[0].cheat!=null)discard(l[0].cheat);at=1}if(at)break}
      if(at){p.eq.push({id,on:false});const e=p.eq[p.eq.length-1];if(!equipWhy(p,id))e.on=true;lg(p.i,`${cname(id)} is back.`)}}p.boom=null},
  // ---- the computer: picks and plays
  ai(p,opts,c){const lv=()=>p.lvl*5,hand=()=>p.hand.reduce((a,id)=>a+cardValue(p,id),0),gear=k=>itemPool(p,k).reduce((a,id)=>a+itemWorth(p,id),0);
    switch(c&&c.f){
    case 'friendly':return opts[winning(G.cb)&&sideStr(G.cb)-monStr(G.cb)>12*G.cb.mons.length?1:0];
    case 'potback':return opts.length>1&&cardValue(p,opts[0])<8?opts[0]:opts[opts.length-1];
    case 'handsmall':return opts[hand()<=gear('small')?0:1];
    case 'oneorall':return opts[(p.lvl-1)*5<=gear('any')?0:1];
    case 'redraw':{const w=opts.slice(0,-1).sort((a,b)=>cardValue(p,a)-cardValue(p,b))[0];return w!=null&&cardValue(p,w)<4?w:opts[opts.length-1]}
    case 'deckpick':return opts[1];
    case 'map':return opts.slice().sort((a,b)=>P1.doorV(p,b)-P1.doorV(p,a))[0];
    case 'deep':return opts[hand()<16&&p.lvl<R.CAPL?0:1];
    case 'ring':return opts[0];
    case 'pick2':return opts.slice().sort((a,b)=>(b==='No'?0:cardValue(p,b))-(a==='No'?0:cardValue(p,a)))[0]}
    return opts[0]},
  doorV(p,id){const c=cd(id);return c.t==='monster'?(c.lvl<pStr(p)-2?10+c.tr*3:-c.lvl):c.t==='curse'?-6:4},
  aiMove(p,vm){const cb=G.cb,f=k=>vm.find(m=>m.act==='play'&&cd(m.card).p1===k);let m;
    if(!cb||cb.stage==='run')return (m=f('map'))||(m=f('garage'))&&P1.junk(p).some(id=>itemWorth(p,id)<5&&(cd(id).g||0)>=300)&&m||(m=f('redraw'))&&p.hand.filter(id=>cardValue(p,id)<4).length>2&&m||null;
    const mine=p.i===cb.who||p.i===cb.help,win=winning(cb);
    if(mine&&!win)return vm.find(m=>m.act==='play'&&cd(m.card).sp==='ward'&&special(cb,'ringpal'))||f('friendly')||f('dead')||f('doubt')||(cb.mons.some(m=>isDeadly(mdef(m)))||cb.mons.some(m=>mdef(m).sp==='noescape'||NOSE(mdef(m).sp))?f('oil'):null)||null;
    if(!mine&&win&&!aiHold(p,P(cb.who))&&!aiIdle(p))return f('itch')||f('mommy')||(P(cb.who).lvl<8?f('broke'):null)||null;return null}
};
CONT.p1=(c,v)=>P1.cont[c.f](c,v);
Object.assign(OPS2,{
  eachtake(p,op,src){const a=op[1]||0,os=alive().filter(o=>o!==p&&!o.dead);if(a>=os.length||!p.hand.length)return;G.ops.unshift({p:p.i,op:['eachtake',a+1],src});choose(os[a].i,'dowse',p.hand.slice(),{k:'p1',f:'take1',v:p.i,o:os[a].i},`${p.nm} drops the hand. Take one card.`)},
  lvlpot(p,op){const l=loseLv(p,op[1]);if(l)lg(p.i,`${p.nm} loses ${l} level${l>1?'s':''}.`);if(l)queue(p,[['potback',l]],null,true)},
  potback(p,op){const po=p.hand.filter(id=>cd(id).po).sort((a,b)=>cardValue(p,a)-cardValue(p,b));if(op[1]<1||!po.length)return;choose(p.i,'p1',po.concat('Keep them'),{k:'p1',f:'potback',p:p.i,n:op[1]},'Discard a potion now and get a level back?')},
  spore(p,op,src){const m=G.cb&&G.cb.mons.find(m=>m.id===src),big=m&&m.enh.some(e=>cd(e).k==='gargantuan');applyOp(p,['lvl',(isRace(p,'elf')?2:1)*(big?2:1)],src)},
  deathnl(p,op,src){G.noloot=1;die(p,src?cd(src).n:'')},
  handsmall(p){if(!p.hand.length&&!itemPool(p,'small').length)return;choose(p.i,'p1',['My whole hand','All my small items'],{k:'p1',f:'handsmall',p:p.i},'What do you lose?')},
  oneorall(p){choose(p.i,'p1',['Down to level 1','All my items'],{k:'p1',f:'oneorall',p:p.i},'What do you lose?')},
  firegone(p){p.eq.filter(e=>e.to==null&&tagged(e.id,'fire')).map(e=>e.id).forEach(id=>loseCard(p,id,'the fire is out'))},
  teddy(p,op,src){const n=p.hand.length;applyOp(p,['hand','all'],src);if(n>1)drawTo(p,'treasure',1)},
  nextpick(p){const n=G.pl.length;let j=p.i;do{j=(j+1)%n}while((P(j).gone||P(j).dead)&&j!==p.i);const pool=itemPool(p,'any');if(j!==p.i&&pool.length)choose(j,'dowse',pool,{k:'p1',f:'lose',p:p.i},`Which item does ${p.nm} lose?`)},
  weakhands(p){p.nh='new';lg(p.i,`${p.nm} can't use weapons in the next fight.`)},
  stink(p){p.stink=p.eq.filter(e=>{const c=cd(e.id);return c.slot==='head'||c.slot==='armor'||c.slot==='foot'||c.wear}).map(e=>e.id);if(p.stink.length)lg(p.i,`${p.nm} smells. No help until ${p.stink.map(cname).join(', ')} ${p.stink.length>1?'are':'is'} gone.`)},
  race1(p){if(p.race.length===1)dropTrait(p,p.race[0]);else if(p.race.length)choose(p.i,'trait',p.race.slice(),{k:'trait',p:p.i},'Which race do you lose?')},
  fitgone(p,op){const mine=op[1]==='race'?p.race.map(id=>cd(id).race):p.cls.map(id=>cd(id).cls);p.eq.filter(e=>{const c=cd(e.id);return e.to==null&&(mine.includes(c.req)||c.tb&&mine.includes(c.tb.k)||c.elfb&&mine.includes('elf')||(c.req1||[]).some(k=>mine.includes(k)))}).map(e=>e.id).forEach(id=>loseCard(p,id))},
  naughty(p){p.naughty=true;lg(p.i,`${p.nm} is on the naughty list: no treasure until a monster falls to ${p.nm} alone.`)},
  homebrew(p,op,src){let n=0;if(isRace(p,'halfling'))n+=1;if(isRace(p,'elf'))n+=2;const man=p.sex==='m'&&!p.nosex&&!P1.both(p),none=!n&&!man;if(man)n++;if(n)applyOp(p,['lvl',n],src);queue(p,[['handpick',none?2:man?1:0]],src,true)},
  lvlroll(p,op,src){const v=d6();G.lastRoll={v,mod:0,need:0,who:p.i,ok:false,id:(G.lastRoll?G.lastRoll.id:0)+1,what:'slugs'};lg(p.i,`${p.nm} rolls ${v}.`);applyOp(p,['lvl',v],src)},
  smell(p){const cb=G.cb;if(!cb||cb.stage==='run')return;for(let j=cb.mons.length-1;j>=0;j--)if(cb.who===p.i&&NOSE(mdef(cb.mons[j]).sp)){lg(p.i,`${mdef(cb.mons[j]).n} flees from ${p.nm} and leaves its treasure.`);const m=cb.mons.splice(j,1)[0];cb.killed.push({id:m.id,def:mdef(m),tr:monTr(m,cb),enh:m.enh,kill:false})}
    if(cb.who===p.i){cb.nohelp=true;if(cb.help>=0){lg(cb.help,`${P(cb.help).nm} backs out.`);cb.help=-1;cb.offer=0}}G.then='smelt'},
  spook(p){G.ops.push({p:p.i,op:['spook2'],src:null})},spook2(){P1.spooked()},
  giveall(p,op){const a=op[1]||0,os=alive().filter(o=>o!==p&&!o.dead);if(a>=os.length)return;const o=os[a],pool=itemPool(p,'any');G.ops.unshift({p:p.i,op:['giveall',a+1],src:null});
    if(pool.length)choose(p.i,'lose',pool,{k:'p1',f:'give',p:p.i,o:o.i},`What does ${o.nm} get?`);else for(let i=0;i<2&&p.hand.length;i++){const id=p.hand.splice(rnd(p.hand.length),1)[0];o.hand.push(id);if(i===1||!p.hand.length)lg(o.i,`${o.nm} draws from ${p.nm}'s hand.`)}},
  alllvlp(p,op){for(const o of alive())if(!o.dead)if(o.lvl>1&&o.hand.some(x=>cd(x).sp==='ward'))queue(o,[['ringq']],null);else{const l=loseLv(o,1);if(l)lg(o.i,`${o.nm} loses 1 level.`)}},
  ringq(p){choose(p.i,'p1',['Use the ring','Lose a level'],{k:'p1',f:'ring',p:p.i},'Everyone loses a level. Use your ring?')},
  redraw(p,op){if(!p.hand.length)return P1.cont.redraw({p:p.i,n:op[1]},'x');choose(p.i,'p1',p.hand.slice().concat(op[1]?`Draw ${op[1]} now`:'Keep them all'),{k:'p1',f:'redraw',p:p.i,n:op[1]},'Discard which card?')},
  deckpick(p,op){choose(p.i,'p1',['A door card','A treasure card'],{k:'p1',f:'deckpick',p:p.i,n:op[1]},`Draw ${op[1]} more. From which deck?`)},
  map(p,op){const ids=op[1],got=op[2];if(ids.length>1){choose(p.i,'p1',ids.slice(),{k:'p1',f:'map',p:p.i,ids,got},got.length?'And after it?':'Which door comes first?');return}const all=got.concat(ids);for(const id of all.reverse())G.door.push(id)},
  garage(p,op){const n=op[1],g=op[2],pool=G.td.concat(G.dd).filter(id=>id!==op[3]&&cd(id).t==='item'&&cd(id).g!=null&&cd(id).g<=g);if(!n||!pool.length)return;G.ops.unshift({p:p.i,op:['garage',n-1,g,op[3]],src:null});choose(p.i,'p1',pool.concat('No'),{k:'p1',f:'pick2',p:p.i},`Take an item worth ${g} or less from the discards.`)},
  deep(p){if(p.hand.length>=3&&p.lvl<R.CAPL)choose(p.i,'p1',['Discard my whole hand, one more level','No'],{k:'p1',f:'deep',p:p.i},'Think even deeper?')}
});
THEN.smelt=()=>{const cb=G.cb;if(cb&&!checkEmpty())reopen()};
