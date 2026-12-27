// ---------- what the printed cards of Stacked Decks do (cards-p.js, third block; tests: printed-test.js). engine.js calls DKF ----------
// Hero marks: dc = double cheats [{id, ids, n}]; e.two / e.flam on an item = allowed by one of them; dumb = turns without race and class powers; flat = fights as level 1.
// Game marks: louder, rags {item id: rips}, upd {boost id: its way}, lost / asks (the coin), rr (the last fight, for the rerun).
const DKF=(()=>{
const has1=(p,k)=>p.hand.find(id=>cd(id).dk===k);
const ask=(who,f,opts,text,z)=>choose(who,'dk',opts,Object.assign({k:'dk',f},z||{}),text);
const posOf=(m,id)=>{const c=cd(id);return (c.up?(G.upd&&G.upd[id]||upSign(m))*c.b:c.b||0)>0};
const restricted=c=>!!(c.req1||c.req&&c.req!=='steed');
const harmSrc=()=>G.opsrc!=null&&!!cd(G.opsrc)&&(cd(G.opsrc).t==='curse'||cd(G.opsrc).t==='monster');
const stuck=(p,id)=>harmSrc()&&restricted(cd(id))&&eqItems(p).some(x=>cd(x).sticky);
const dug=(t)=>G.dd.filter(id=>cd(id).t===t);
// ---- the cheat for one or two items ----
const illegal=(p,id)=>{const e=p.eq.find(e=>e.id===id),c=cd(id);if(c.t!=='item'||isB(c)||c.steed)return false;if(e&&(e.on||e.to!=null||e.cheat!=null||e.two||e.flam))return false;return !!(equipWhy(p,id)||bigWhy(p,id)||!reqOK(p,c))};
const fibFree=p=>(p.dc||[]).find(d=>d.n<2);
const fibTargets=p=>p.eq.map(e=>e.id).concat(p.hand).filter(id=>illegal(p,id));
function bind(p,d,id){let e=p.eq.find(e=>e.id===id);if(!e){p.hand.splice(p.hand.indexOf(id),1);inPlay(id);e={id,on:false};p.eq.push(e)}e.two=1;e.on=true;d.ids.push(id);d.n++;lg(p.i,`${p.nm} fibs: ${cname(id)} is worn against the rules.`);if(G.cb)reopen()}
const neighbours=p=>{const n=G.pl.length,live=o=>!o.gone&&!o.dead&&o!==p,go=d=>{for(let j=1;j<n;j++){const o=P((p.i+d*j+n*n)%n);if(live(o))return o.i}return null};return [...new Set([go(1),go(-1)].filter(x=>x!=null))]};
// all boosts of one kind off a monster
function peel(m,ids){for(const id of ids){const j=m.enh.indexOf(id);if(j>=0){m.enh.splice(j,1);discard(id)}}lg(-1,`${ids.map(cname).join(', ')} comes off ${mdef(m).n}.`);reopen()}
function smile(p,j){const n=G.pl.length;for(;j<n;j++){const o=P((p.i-j+n)%n);if(o.gone||o.dead)continue;const pool=p.hand.concat(p.eq.filter(e=>e.to==null).map(e=>e.id));if(!pool.length)return;G.ops.unshift({p:p.i,op:['dksmile',j+1],src:G.opsrc});ask(p.i,'smile',pool,`Give ${o.nm} one of your cards.`,{p:p.i,o:o.i});return}}
function goldPay(p,left){const pool=p.hand.concat(p.eq.filter(e=>e.to==null).map(e=>e.id)).filter(id=>cd(id).t==='item'||cd(id).t==='oneshot').filter(id=>goldOf(p,id)>0&&!stuck(p,id));if(left<=0||!pool.length)return;ask(p.i,'gold',pool,`Lose items worth ${left} gold more.`,{p:p.i,left,src:G.opsrc})}
function voucher(p,left){const pool=G.dd.concat(G.td).filter(id=>cd(id).t==='item'&&cd(id).g!=null&&cd(id).g<=left);if(pool.length)ask(p.i,'voucher',pool.concat('That is enough'),`Take an item from the discards (up to ${left} gold).`,{p:p.i,left})}
function rerunGo(rr){const back={phase:G.phase,fought:G.fought},live=[rr.who,rr.help].filter(i=>i>=0&&!P(i).dead&&!P(i).gone),ms=rr.mons.filter(m=>G.dd.includes(m.id));if(!live.length||!ms.length){lg(-1,'There is nothing left to fight again.');return}
  const take=id=>{const j=G.dd.lastIndexOf(id);if(j<0)return false;G.dd.splice(j,1);return true};let who=live[0];
  ms.forEach((x,k)=>{if(!take(x.id))return;if(k&&!G.cb)return void G.dd.push(x.id);if(!k)startCombat(who,x.id,'rise');else enterMonster(x.id,who,false);const m=G.cb&&G.cb.mons.find(m=>m.id===x.id);if(m)for(const id of x.enh)if(take(id))m.enh.push(id)});
  if(G.cb){G.cb.back=back;if(live[1]!=null&&!G.cb.nohelp){G.cb.help=live[1];G.cb.offer=0}lg(who,'The fight starts all over again!');reopen()}else{G.phase=back.phase;G.fought=back.fought}}
const monSum=rr=>rr.mons.reduce((a,m)=>a+cd(m.id).lvl+enhSum(m.enh).b,0);
const api={
  stuck,restricted,posOf,smile,gold:goldPay,
  // ---- cards from the hand (and the extra moves of a few) ----
  plays(p,id,c,x){const o=[],cb=G.cb,add=z=>o.push(Object.assign({act:'play',card:id},z||{})),s=p.i,any=x.anyTime&&!x.setup;switch(c.dk){
    case 'dig':if(!x.inCb&&any&&(dug('race').length||dug('class').length))add({tgt:s,opt:'dig'});break;
    case 'flat':if(x.inCb)cb.mons.forEach((m,j)=>{if(cd(m.id).dk!=='flat')add({tgt:j})});break;
    case 'fib':if(x.calm&&!fibFree(p))for(const t of fibTargets(p))add({tgt:t});break;
    case 'louder':if(any&&!G.louder)add();break;
    case 'gene':if(any&&dug('race').length)add();break;
    case 'book':if(any&&dug('class').length)add();break;
    case 'brew':if(x.inCb)for(const f of fighters(cb))if(!(cb.big||{})[f.i])add({tgt:'s'+f.i});break;
    case 'stripper':if(x.inCb)cb.mons.forEach((m,j)=>{if(m.enh.some(e=>posOf(m,e)))add({tgt:j})});break;
    case 'voucher':if(!x.inCb&&any&&G.dd.concat(G.td).some(i=>cd(i).t==='item'&&cd(i).g!=null&&cd(i).g<=1000))add();break;
    case 'flam':if(x.inCb&&(s===cb.who||s===cb.help)&&p.eq.some(e=>!e.on&&e.to==null&&!cd(e.id).steed))add();break;
    case 'kitten':if(x.inCb&&cb.mons.length===1&&!cb.killed.length)add();break;
    case 'diaper':if(x.calm){for(const t of p.race.concat(p.cls))if(!(p.rank||[]).some(r=>r.to===t&&cd(r.id).dk==='diaper'))add({tgt:t});if(!p.race.length&&p.jr==null)add({tgt:'me'})}break;
    case 'retro':if(x.calm&&!x.setup)for(const h of p.hand)if(cd(h).t==='race'||cd(h).t==='class')add({tgt:h});break}
    return o},
  play(p,id,c,tgt,opt){const cb=G.cb,s=p.i;switch(c.dk){
    case 'dig':{discard(id);const pool=dug('race').concat(dug('class'));lg(s,`${p.nm} trades ${c.n} for a card from the discards.`);ask(s,'dig',pool,'Take which race or class?',{p:s});return}
    case 'flat':{const m=cb.mons[tgt],was=mdef(m).n;discard(m.id);for(const x of cb.mons)if(x.src===m.id)x.src=id;m.id=id;for(const k of ['like','src','snap','mom','setl','add','half'])delete m[k];lg(s,`${p.nm} stands a cutout in front: ${was} is now ${c.n}, level 1.`);fx('monster',id);reopen();return}
    case 'fib':{const d={id,ids:[],n:0};(p.dc=p.dc||[]).push(d);bind(p,d,tgt);const more=fibTargets(p);if(more.length)ask(s,'fib',more.concat('Not now'),'A second item against the rules?',{p:s,id});return}
    case 'louder':G.louder=ep()?2:1;G.dd.push(id);rip(id);lg(s,`${p.nm} turns it one louder: winning now needs level ${R.WIN}.`);if(cb)reopen();return;
    case 'gene':case 'book':{discard(id);const t=c.dk==='gene'?'race':'class';lg(s,`${p.nm} uses ${c.n}.`);ask(s,'gene',dug(t),`Play which ${t}?`,{p:s});return}
    case 'brew':{const w=+tgt.slice(1);discard(id);(cb.big=cb.big||{})[w]=1;cb.pb+=c.b;lg(s,`${P(w).nm} grows huge: +${c.b}, but cannot run away.`);fx('shot',s);if(s!==cb.who)reopen();return}
    case 'stripper':{discard(id);const m=cb.mons[tgt],ids=m.enh.filter(e=>posOf(m,e));lg(s,`${p.nm} reads ${c.n}.`);if(ids.length<2)peel(m,ids);else ask(s,'peel',['All of them'].concat(ids),`Which boost comes off ${mdef(m).n}?`,{m:m.id,ids});return}
    case 'voucher':discard(id);lg(s,`${p.nm} cashes the voucher.`);voucher(p,1000);return;
    case 'flam':{discard(id);for(const e of p.eq)if(!e.on&&e.to==null&&!cd(e.id).steed){e.flam=1;e.on=true}lg(s,`${p.nm} flimflams: every item counts for this fight.`);syncKids(p);reopen();return}
    case 'kitten':{const m=cb.mons[0];let n=monTr(m,cb);if(mdef(m).sp==='dicetr')n=d6();discard(id);lg(s,`${p.nm} plays ${c.n}: ${mdef(m).n} is in love. The fight is over.`);
      cb.os=cb.os.filter(x=>{const by=x.by!=null?x.by:(cb.by||{})[x.id];if(by==null||cd(x.id).t!=='oneshot')return true;P(by).hand.push(x.id);return false});
      const got=[];for(let k=0,j=G.active;k<n;k++){const t=drawOne('treasure');if(t==null)break;while(P(j).gone||P(j).dead)j=(j+1)%G.pl.length;got.push(`${P(j).nm}: ${cname(t)}`);gain(P(j),t);j=(j+1)%G.pl.length}
      if(got.length)lg(-1,`Treasure dealt face up. ${got.join(', ')}.`);cb.loot=false;endCombat();return}
    case 'diaper':if(tgt==='me'){p.jr=id;lg(s,`${p.nm} plays ${c.n}: the epic powers of a Human.`)}else{(p.rank=p.rank||[]).push({id,to:tgt});lg(s,`${p.nm} plays ${c.n} on ${cname(tgt)}: epic powers at any level.`)}revalidate(p);return;
    case 'retro':{const t=cd(tgt).t,to=t==='race'?'cls':'race',z=p[to],cap=capOf(to==='cls'?p.sup:p.half,to==='cls'?'class':'race',p);p.hand.splice(p.hand.indexOf(tgt),1);inPlay(tgt);if(z.length>=cap)discard(z.shift());z.push(tgt);(p.rank=p.rank||[]).push({id,to:tgt});lg(s,`${p.nm} plays ${cname(tgt)} as a ${to==='cls'?'class':'race'}.`);revalidate(p);return}}},
  cont:{
    dig(c,v){const p=P(c.p),j=G.dd.lastIndexOf(v);if(j<0)return;G.dd.splice(j,1);p.hand.push(v);lg(p.i,`${p.nm} takes ${cname(v)} from the discards.`)},
    gene(c,v){const p=P(c.p),j=G.dd.lastIndexOf(v);if(j<0)return;G.dd.splice(j,1);p.hand.push(v);playCard(p,v);if(G.cb)reopen()},
    peel(c,v){const m=G.cb&&G.cb.mons.find(m=>m.id===c.m);if(m)peel(m,v==='All of them'?c.ids:[v])},
    voucher(c,v){const p=P(c.p);if(typeof v!=='number')return;const z=G.dd.includes(v)?G.dd:G.td;z.splice(z.lastIndexOf(v),1);p.hand.push(v);lg(p.i,`${p.nm} takes ${cname(v)}.`);voucher(p,c.left-(cd(v).g||0))},
    fib(c,v){const p=P(c.p),d=(p.dc||[]).find(d=>d.id===c.id);if(d&&d.n<2&&typeof v==='number')bind(p,d,v)},
    pass(c,v){const p=P(c.p),j=c.labels.indexOf(v);if(j<1){api.keep=1;curseOn(p,c.id,c.by,c.kicked);api.keep=0}else{const o=P(c.to[j-1]);spend(p,c.pend);lg(p.i,`${p.nm} passes ${cname(c.id)} on to ${o.nm}.`);applyCurse(o,c.id,p.i,false)}if(G.cb&&!G.then)G.then='reopen'},
    coin(c,v){const p=P(c.p);if(typeof v!=='number'||!p.hand.includes(c.coin))return;const z=G.td.includes(v)?G.td:G.dd.includes(v)?G.dd:null;if(!z)return;spend(p,c.coin);z.splice(z.lastIndexOf(v),1);const e={id:v,on:false};p.eq.push(e);if(!equipWhy(p,v))e.on=true;fixBig(p);lg(p.i,`${p.nm} pays a coin and keeps ${cname(v)}.`)},
    rerun(c,v){const p=P(c.p);if(v!=='Run it again'||!p.hand.includes(c.card))return;spend(p,c.card);lg(p.i,`${p.nm} plays ${cname(c.card)}.`);rerunGo(c.rr)},
    smile(c,v){const p=P(c.p),o=P(c.o);if(p.hand.includes(v))p.hand.splice(p.hand.indexOf(v),1);else{const l=lift(p,v);if(!l.length)return;if(l[0].cheat!=null)discard(l[0].cheat);o.hand.push(...l.slice(1).map(x=>x.id))}o.hand.push(v);lg(p.i,`${p.nm} smiles and gives ${o.nm} ${cname(v)}.`)},
    gold(c,v){const p=P(c.p),g=goldOf(p,v);G.opsrc=c.src;loseCard(p,v,'bought games');revalidate(p);goldPay(p,c.left-g)},
    dual(c,v){const p=P(c.p);if(typeof v!=='number'||!p.hand.includes(v))return;p.hand.splice(p.hand.indexOf(v),1);p[c.z].push(v);lg(p.i,`${p.nm} adds ${cname(v)}.`);revalidate(p)},
    pile(c,v){const p=P(c.p);if(typeof v!=='number'||!G.cb||!p.hand.includes(v))return;p.hand.splice(p.hand.indexOf(v),1);inPlay(v);lg(p.i,`${p.nm} piles on with ${cname(v)}.`);fx('monster',v);enterMonster(v,p.i,false);reopen()},
    aim(c,v){G.upd[c.id]=/\+/.test(v)?1:-1;reopen()}},
  // the computer's answers
  ai(p,opts,c){const worth=id=>typeof id==='number'?cardValue(p,id):0,best=()=>opts.slice().sort((a,b)=>worth(b)-worth(a))[0],least=()=>opts.filter(x=>typeof x==='number').sort((a,b)=>worth(a)-worth(b))[0];switch(c.f){
    case 'peel':return opts[0];
    case 'pass':{if(curseHarm(p,c.id)<4)return opts[0];const to=c.to.slice().sort((a,b)=>threat(P(b))-threat(P(a)))[0];return c.labels[c.to.indexOf(to)+1]}
    case 'coin':return worth(best())>4?best():'No';
    case 'rerun':return opts[c.rr.who!==p.i&&monSum(c.rr)>pStr(P(c.rr.who))&&(P(c.rr.who).lvl>=p.lvl)?1:0];
    case 'smile':case 'gold':return least()!=null?least():opts[0];
    case 'pile':{const cb=G.cb;if(!cb||cb.who===p.i||cb.help===p.i||P(cb.who).lvl<p.lvl)return 'No';return opts.slice(1).sort((a,b)=>cd(b).lvl-cd(a).lvl)[0]}
    case 'fib':return best();
    case 'aim':return opts[G.cb&&(G.cb.who===p.i||G.cb.help===p.i)?1:0]}
    return best()},
  // the computer plays these cards; null = nothing of mine to do
  aiMove(p,vm){const cb=G.cb,f=k=>vm.filter(m=>m.act==='play'&&cd(m.card).dk===k),one=k=>f(k)[0];let m;
    const l=leader(p.i),behind=l&&l.lvl>=R.CAPL&&p.lvl<l.lvl;
    if(!cb){if(G.phase==='window')return behind&&one('louder')||null;if(behind&&(m=one('louder')))return m;
      if((m=one('diaper')))return m;
      if(!p.race.length&&(m=one('gene')))return m;if(!p.cls.length&&(m=one('book')))return m;if(one('voucher'))return one('voucher');
      if((m=f('retro').find(m=>cd(m.tgt).t==='race'?p.race.length&&!p.cls.length:p.cls.length&&!p.race.length)))return m;
      if((m=f('fib').sort((a,b)=>(cd(b.tgt).b||0)-(cd(a.tgt).b||0))[0])&&(cd(m.tgt).b||0)>=2)return m;return null}
    if(cb.stage==='run')return null;const mine=p.i===cb.who||p.i===cb.help,win=winning(cb),gap=monStr(cb)-sideStr(cb),who=P(cb.who),forWin=who.lvl+fightLv(cb)>=R.WIN;
    if(mine&&!win){if((m=f('brew').find(m=>m.tgt==='s'+p.i))&&gap<cd(m.card).b)return m;
      if((m=f('flat').find(m=>mStr(cb.mons[m.tgt],cb)-1>gap)))return m;
      if((m=f('stripper').find(m=>cb.mons[m.tgt].enh.filter(e=>posOf(cb.mons[m.tgt],e)).reduce((a,e)=>a+cd(e).b,0)>gap)))return m;
      if((m=one('flam'))&&p.eq.filter(e=>!e.on&&e.to==null).reduce((a,e)=>a+(cd(e.id).b||0),0)>gap)return m;
      if(cb.mons.some(x=>isDeadly(mdef(x)))&&(m=one('kitten')))return m;return null}
    if(!mine&&win&&forWin&&!aiHold(p,who))return one('louder')||one('kitten')||null;
    return null},
  label(m,me){const c=cd(m.card);switch(c.dk){
    case 'dig':return m.opt==='dig'?'Trade it for a race or class from the discards':null;
    case 'flat':return m.act==='play'?`Turn ${esc(mdef(G.cb.mons[m.tgt]).n)} into the cutout`:null;
    case 'fib':return `Fib: wear ${esc(cname(m.tgt))} against the rules`;
    case 'brew':{const w=+m.tgt.slice(1);return `${w===me?'Drink it':`Pour it into ${nmY(w)}`}: +${c.b}, no running away`}
    case 'stripper':return `Strip the boosts off ${esc(mdef(G.cb.mons[m.tgt]).n)}`;
    case 'diaper':return m.tgt==='me'?'Play it on yourself: epic Human':`Put it on ${esc(cname(m.tgt))}: epic powers`;
    case 'retro':return `Play ${esc(cname(m.tgt))} as a ${cd(m.tgt).t==='race'?'class':'race'}`}
    return null},
  zone(m,me){const c=cd(m.card);if(m.act!=='play')return null;switch(c.dk){case 'flat':case 'stripper':return 'm'+m.tgt;case 'brew':return m.tgt==='s'+me?'hero':'p'+m.tgt.slice(1);case 'diaper':case 'retro':case 'fib':case 'dig':return 'hero'}return null},
  // ---- hooks of the engine ----
  // a curse is about to land: the pendant may move it
  pass(p,id,by,kicked){if(api.keep)return false;const pend=has1(p,'pass'),to=neighbours(p);if(pend==null||!to.length)return false;const labels=['Keep it'].concat(to.map(i=>`Pass it to ${P(i).nm}`));ask(p.i,'pass',labels,`${cname(id)} is coming. Use your pendant?`,{p:p.i,id,by,kicked:!!kicked,pend,to,labels});return true},
  // a boost of a boost on a monster boosted both ways: which one does it push
  aim(p,id,m){(G.upd=G.upd||{});delete G.upd[id];if(!cd(id).neg)return;const w=new Set(monEnh(m).filter(x=>!cd(x).up).map(x=>Math.sign(cd(x).b||0)));w.delete(0);if(w.size>1)ask(p.i,'aim',['The boost (+)','The weakening (−)'],'Which does it push further?',{id});else G.upd[id]=[...w][0]||0},
  dual(p,id,z){const c=cd(id),k=z==='half'?'race':'cls',t=z==='half'?'race':'class';if(!c.min2||p[k].length>1)return;const have=p[k].map(x=>cd(x)[k]),pool=p.hand.filter(x=>cd(x).t===t&&!have.includes(cd(x)[k]));if(pool.length)ask(p.i,'dual',pool,`Which second ${t}?`,{p:p.i,z:k})},
  dualOK(p,c,z){if(!c.min2)return true;const k=z==='half'?'race':'cls',t=z==='half'?'race':'class';return p[k].length>1||p.hand.some(x=>cd(x).t===t&&cd(x)[k]!==cd(p[k][0])[k])},
  fibOK:(p,id)=>!!fibFree(p)&&illegal(p,id),
  fibBind(p,id){bind(p,fibFree(p),id)},
  sexed(p){for(const e of p.eq)if(cd(e.id).rag){(G.rags=G.rags||{})[e.id]=(G.rags[e.id]||0)+1;lg(p.i,`${cname(e.id)} rips: +1 more.`)}},
  lost(p,id){if(G.opsrc!=null&&cd(G.opsrc)&&cd(G.opsrc).t==='curse'&&cd(id).t==='item')(G.lost=G.lost||[]).push([p.i,id])},
  fightEnd(cb){for(const p of G.pl)for(const e of p.eq.slice())if(e.flam){delete e.flam;if(!p.eq.includes(e))continue;if(e.on&&(!reqOK(p,cd(e.id),e)||equipWhy(p,e.id)||bigWhy(p,e.id))){G.opsrc=null;loseCard(p,e.id,'the flimflam is over')}}
    const all=cb.mons.concat(cb.killed).filter(m=>m.like==null);if(all.length&&G.pl.some(p=>has1(p,'rerun')!=null)&&!fighters(cb).every(f=>f.dead))G.rr={who:cb.who,help:cb.help,mons:all.map(m=>({id:m.id,enh:m.enh.slice()}))}},
  // after every move: cheats whose items are gone, shoes, the coin, the rerun
  tick(){if(!G.ex||!G.ex.f)return;for(const p of G.pl){if(p.dc){for(const d of p.dc)d.ids=d.ids.filter(id=>p.eq.some(e=>e.id===id&&e.two));for(const d of p.dc.filter(d=>!d.ids.length))discard(d.id);p.dc=p.dc.filter(d=>d.ids.length)}
      if(p.jr!=null&&cd(p.jr).dk==='diaper'&&p.race.length){discard(p.jr);lg(p.i,`${p.nm} has a race now: the diapers come off.`);p.jr=null}
      const feet=p.eq.filter(e=>e.on&&own(e)&&e.to==null&&cd(e.id).slot==='foot'&&!cd(e.id).over2);if(feet.length>1&&!P1.twoFeet(p))for(const e of feet.slice(1))e.on=false}
    if(G.q||G.ops.length||G.winner)return;
    if(G.lost){const l=G.lost;G.lost=null;G.asks=[];for(const o of alive())for(const coin of o.hand.filter(id=>cd(id).dk==='coin')){const ids=l.filter(x=>x[0]!==o.i).map(x=>x[1]);if(ids.length)G.asks.push({p:o.i,coin,ids})}}
    while(G.asks&&G.asks.length&&!G.q){const a=G.asks.shift(),ids=a.ids.filter(id=>G.td.includes(id)||G.dd.includes(id));if(ids.length&&P(a.p).hand.includes(a.coin)&&!P(a.p).dead)ask(a.p,'coin',ids.concat('No'),'A rival lost an item. Pay your coin and take it?',{p:a.p,coin:a.coin})}
    if(G.rr&&!G.q&&!G.cb&&!G.pile&&!G.loot&&!(G.now||[]).length){const rr=G.rr;G.rr=null;const o=alive().find(o=>has1(o,'rerun')!=null&&!o.dead);if(o)ask(o.i,'rerun',['Not now','Run it again'],'The fight is over. Play your rerun and make them fight again?',{p:o.i,card:has1(o,'rerun'),rr})}},
  check(p,v,note){for(const d of p.dc||[])note(d.id,'dc'+p.i);if(G.q&&G.q.cont&&G.q.cont.k==='dk'&&G.q.cont.f==='pass'&&G.q.cont.p===p.i)note(G.q.cont.id,'pass')}
};
return api})();
CONT.dk=(c,v)=>DKF.cont[c.f](c,v);
{const itemX=P1.itemX,side=P1.side,over=P1.fightOver,aim=P1.aiMove;
  P1.itemX=(p,e,c,cb)=>itemX(p,e,c,cb)+(cb&&special(cb,'dkfoot')&&hostC(e).slot==='foot'?ownB(p,c):0)+(G.rags&&G.rags[e.id]||0);
  P1.side=(f,cb)=>side(f,cb)-(f.flat===true&&!special(cb,'bonusonly')?f.lvl-1:0);
  P1.fightOver=f=>{over(f);if(f.flat==='new')f.flat=true;else if(f.flat)f.flat=null};
  P1.aiMove=(p,vm)=>DKF.aiMove(p,vm)||aim.call(P1,p,vm)}
Object.assign(OPS2,{
  dkflat(p){p.flat='new';lg(p.i,`${p.nm} is a cardboard cutout in the next fight.`)},
  dkdumb(p){p.dumb=G.active===p.i?2:1;lg(p.i,`${p.nm} forgets how to use race and class powers.`)},
  dksmile(p,op){DKF.smile(p,op[1])},
  dkgold(p,op){DKF.gold(p,op[1])},
  dknocheat(p,op,src){for(const d of p.dc||[]){discard(d.id);lg(p.i,`${p.nm} loses ${cname(d.id)}.`)}p.dc=[];for(const e of p.eq)if(e.two||e.flam){delete e.two;delete e.flam;e.on=false;if(!equipWhy(p,e.id))e.on=true}OPS2.nocheat(p,['nocheat',0],src)},
  pileon(p){const cb=G.cb,ms=p.hand.filter(id=>cd(id).t==='monster');if(cb&&cb.stage!=='run'&&ms.length&&!p.dead&&!special(cb,'dknohand'))choose(p.i,'dk',['No'].concat(ms),{k:'dk',f:'pile',p:p.i},'Everybody pile on: add one of your monsters?')}
});
// ---------- moved out of engine.js (its size limit): every card is in exactly one place and nothing illegal is worn ----------
function checkInvariants(){if(!G)return[];const v=[];const seen={};const note=(id,z)=>{if(seen[id]!==undefined)v.push(`card ${id} in ${z} and ${seen[id]}`);seen[id]=z};
  G.door.forEach(i=>note(i,'door'));G.tr.forEach(i=>note(i,'tr'));G.dd.forEach(i=>note(i,'dd'));G.td.forEach(i=>note(i,'td'));
  for(const p of G.pl){p.hand.forEach(i=>note(i,'hand'+p.i));p.eq.forEach(e=>{note(e.id,'eq'+p.i);if(e.cheat!=null)note(e.cheat,'cheat'+p.i)});p.race.forEach(i=>note(i,'race'+p.i));p.cls.forEach(i=>note(i,'cls'+p.i));p.curse.forEach(i=>note(i,'curse'+p.i));
    for(const z of ['half','sup','hire','hire2','hcheat','tame','pet','jr'])if(p[z]!=null)note(p[z],z+p.i);moreCheck(p,v,note);
    if(p.lvl<1||p.lvl>R.WIN)v.push(`${p.nm} level ${p.lvl}`);if(p.race.length>capOf(p.half,'race',p))v.push(`${p.nm} has too many races`);if(p.cls.length>capOf(p.sup,'class',p))v.push(`${p.nm} has too many classes`);
    const on=p.eq.filter(e=>e.on&&own(e)&&e.to==null).map(e=>cd(e.id));for(const e of p.eq)if(isB(cd(e.id))&&!p.eq.some(x=>x.id===e.to)&&!(e.to!=null&&(p.tame===e.to||p.hire===e.to)))v.push(`${p.nm}: ${cname(e.id)} is fixed to nothing`);for(const s of SLOTS)if(!(s==='steed'&&saddleMany(p)>1)&&on.filter(c=>c.slot===s&&!c.over2).length>(s==='foot'&&P1.twoFeet(p)?2:1))v.push(`${p.nm} wears two ${s}`);if(on.reduce((a,c)=>a+handsOf(p,c),0)>handCap(p))v.push(`${p.nm} uses more than two hands`);
    if(bigCount(p)>bigCap(p))v.push(`${p.nm} carries too many Big items`);for(const e of p.eq)if(e.on&&!reqOK(p,cd(e.id),e))v.push(`${p.nm} wears ${cd(e.id).n} illegally`)}
  if(G.cb){for(const m of G.cb.mons){note(m.id,'combat');m.enh.forEach(i=>note(i,'enh'))}G.cb.os.forEach(o=>note(o.id,'os'));G.cb.killed.forEach(k=>{note(k.id,'killed');k.enh.forEach(i=>note(i,'kenh'))})}
  (G.rip||[]).forEach(i=>note(i,'rip'));if(G.ek)G.ek.todo.concat(G.ek.mons,G.ek.enh).forEach(i=>note(i,'two doors'));for(const o of G.ops)if(o.op[0]==='ekmon'||o.op[0]==='ekenh')note(o.op[1],'two doors');if(G.loot){G.loot.pool.forEach(i=>note(i,'loot'));Object.values(G.loot.kids||{}).forEach(l=>l.forEach(i=>note(i,'loot')))}if(G.pile)G.pile.got.forEach(i=>note(i,'pile'));if(G.q&&G.q.kind==='orc')note(G.q.curse,'pending curse');(G.two||[]).forEach(i=>note(i,'two'));if(G.q&&G.q.cont&&G.q.cont.r&&G.q.cont.r.f==='amulet')note(G.q.cont.r.id,'amulet');if(G.q&&G.q.kind==='dodge')note(G.q.curse,'pending curse');if(G.q&&(G.q.kind==='wild'||G.q.kind==='eat'))note(G.q.card,'wild steed');
  if(G.dunD){const n=G.dunD.length+(G.dunX||[]).length+dunKeys().length+(G.split?G.split.keys.length:0)+(G.q&&G.q.why==='dunpick'?G.q.opts.length:0);if(n!==dunDeck().length)v.push(`dungeon count ${n}`)}
  for(const p of G.pl)if(p.eq.filter(e=>cd(e.id).steed&&e.cheat==null).length+(p.tame!=null?1:0)>saddleMany(p))v.push(`${p.nm} has two steeds`);
  if(G.q&&G.q.kind==='ward')note(G.q.curse,'pending curse');
  const total=Object.keys(G.C).length;if(Object.keys(seen).length!==total)v.push(`card count ${Object.keys(seen).length} != ${total}`);
  if(!G.winner&&sideToAct()>=0&&!validMoves(sideToAct()).length)v.push(`no legal move for seat ${sideToAct()} in ${G.phase}${G.q?' q '+G.q.kind:''}`);
  if(!G.winner&&(G.ops.length||G.then)&&!G.q)v.push('ops left unprocessed');
  return v}

// who may wear two pairs of footgear: a race that says so (box i), four legs (box d), the shoe card (box f)
P1.twoFeet=p=>!!p.xlegs||p.race.some(id=>cd(id).shoes2)||p.eq.some(e=>e.on&&cd(e.id).shoes);
