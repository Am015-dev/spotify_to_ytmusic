// ---------- the four later sets: the rules engine.js calls for them (EXPANSION-RULES.md). f = Stacked Decks, g = Hooves and Scales, h = Deeper Cellars, i = Tooth and Fossil ----------
var FULLMIX=0;   // tests only: 1 = every card of a set in the deck, whatever else is on
let TRY=0;       // 1 while tradeTry only tries a swap out
const RACES=['elf','dwarf','halfling','orc','gnome','centaur','scale'];
Object.assign(TRAITNAME,{centaur:'Centaur',scale:'Scalefolk'});
const cardSets=()=>['a','b','c','d','f','g','i'].filter(e=>DEFEX[e]);
// ---- how many cards go in [rule sheets: how many doors; a small mix] ----
// Stacked Decks: a third of its doors with the base box alone, half with any other set; drawn anew each game. New races: 3, 5 or 7 cards each (ours: the book gives no number).
function cutMix(ids,C,own){if(FULLMIX||!DEFEX.f&&!DEFEX.g)return ids;const out=new Set(),from=id=>own[id]||DEF[C[id]].x3;
  if(DEFEX.g){const n=cardSets().length,keep=n>3?7:n>1?5:3;for(const r of ['centaur','scale'])ids.filter(id=>from(id)==='g'&&DEF[C[id]].race===r).slice(keep).forEach(id=>out.add(id))}
  if(DEFEX.f){const d=ids.filter(id=>from(id)==='f'&&DEF[C[id]].d==='door'),n=Math.floor(d.length/(EXPS.some(e=>e.k!=='f'&&DEFEX[e.k])?2:3));shuffle(d).slice(n).forEach(id=>out.add(id))}
  for(const id of out)delete C[id];return ids.filter(id=>!out.has(id))}
// ---- more than two races or classes ----
const capOf=(id,t,p)=>(id==null?1:cd(id).cap||2)+dn('eh'+t,p);
const capWord=(c,w)=>c.cap>3?`any number of ${w}`:c.cap===3?`three ${w}`:`two ${w}`;
function playDual(p,id){const c=cd(id),z=c.sp==='half'?'half':'sup';if(p[z]!=null)discard(p[z]);p[z]=id;lg(p.i,`${p.nm} plays ${c.n}: ${capWord(c,z==='half'?'races':'classes')} allowed.`);revalidate(p);DKF.dual(p,id,z);queue(p,[['trim']],id);if(!G.q)runOps()}
const OPS2={
  // more races or classes than the card allows: the hero says which one goes
  trim(p,op,src){const z=p.race.length>capOf(p.half,'race',p)?p.race:p.cls.length>capOf(p.sup,'class',p)?p.cls:null;if(!z)return;G.ops.unshift({p:p.i,op,src});choose(p.i,'trait',z.slice(),{k:'trait',p:p.i},`One ${z===p.race?'race':'class'} too many. Which one goes?`)},
  undual(p,op,src){const z=p.half!=null?'half':p.sup!=null?'sup':null;if(!z)return applyOp(p,['lvl',op[1]||1],src);
    const old=p[z];p[z]=null;discard(old);lg(p.i,`${p.nm} loses ${cname(old)}.`);G.ops.unshift({p:p.i,op:['trim'],src});
    // another such card in the hand may take its place at once
    const id=p.hand.find(x=>cd(x).sp===(z==='half'?'half':'super'));if(id!=null)choose(p.i,'undual',[`Play ${cname(id)}`,'Let it go'],{k:'undual',p:p.i,id},'Play another such card at once?')},
  nocheat(p,op,src){let n=0;for(const e of p.eq.slice())if(e.cheat!=null){n++;const steed=cd(e.id).steed;discard(e.cheat);delete e.cheat;if(steed){loseCard(p,e.id,'only one steed each');continue}if(e.hb&&!hireOK(p,cd(e.id),hires(p)[e.hb-1]))e.hb=0;e.on=false;if(e.hb||!equipWhy(p,e.id))e.on=true;else lg(p.i,`${p.nm} can no longer wear ${cname(e.id)}.`)}
    if(p.hire2!=null){n++;const id=p.hire2;swapHire(p);p.hire=null;const h=p.eq.find(e=>e.hb===1);if(h)loseCard(p,h.id,'it went with the hireling');nextHire(p);discard(id);lg(p.i,`${p.nm} loses ${cname(id)}.`)}
    if(!n&&op[1]!==0)applyOp(p,['lvl',op[1]||1],src);fixBig(p);revalidate(p)},
  // a guest card for several monsters: one more from the hand, as long as the player likes
  guest(p,op,src){const cb=G.cb,ms=p.hand.filter(id=>cd(id).t==='monster');if(!cb||cb.stage==='run'||!ms.length)return;choose(p.i,'guest',ms.concat('That is enough'),{k:'guest',p:p.i,n:op[1],src},'Send in one more monster?')},
  bareOr(p,op,src){const t=p.race.concat(p.cls);if(!t.length)return applyOp(p,['lvl',op[1]||1],src);choose(p.i,'trait',t,{k:'trait',p:p.i},'Which race or class goes?')},
  callsteed(p){const id=G.dd.slice().reverse().find(x=>cd(x).steed);if(id==null)return drawTo(p,'door',1);G.dd.splice(G.dd.lastIndexOf(id),1);p.hand.push(id);lg(p.i,`${p.nm} whistles, and ${cname(id)} comes back.`)},
  rankOr(p,op,src){if(!(p.rank||[]).length)return applyOp(p,['lvl',op[1]||1],src);for(const r of p.rank){discard(r.id);lg(p.i,`${p.nm} loses ${cname(r.id)}.`)}p.rank=[]}
};
// ---- Early epic and the boosters of races and classes (p.rank: {id, to = the race or class card}) ----
function moreMoves(p,id,c){if(c.sp==='junior')return p.jr==null?[{act:'play',card:id}]:[];
  if((p.rank||[]).some(r=>cd(r.id).k===c.k))return [];return (c.kind==='race'?p.race:p.cls).map(t=>({act:'play',card:id,tgt:t}))}
function playMore(p,id,tgt){const c=cd(id);if(c.sp==='junior'){p.jr=id;lg(p.i,`${p.nm} plays ${c.n}: epic powers at any level.`)}else{(p.rank=p.rank||[]).push({id,to:tgt});lg(p.i,`${p.nm} is now ${c.n} ${cname(tgt)}.`)}revalidate(p)}
function syncRank(p){if(!p.rank||!p.rank.length)return;p.rank=p.rank.filter(r=>{if(p.race.includes(r.to)||p.cls.includes(r.to))return true;discard(r.id);lg(p.i,`${cname(r.id)} goes with it.`);return false})}
const rankSum=(p,f)=>(p.rank||[]).reduce((a,r)=>a+(cd(r.id)[f]||0),0);
const noHate=(p,v)=>v.b>0&&(p.rank||[]).some(r=>cd(r.id).nohate&&cd(r.to).race===v.race);
const newScale=p=>p.race.some(id=>cd(id).k==='xg-p-scale');   // the printed Scalefolk (hooves.js) has neither of the two old powers
const bare=p=>!p.race.some(id=>cd(id).noold)&&!p.eq.some(e=>e.on&&cd(e.id).slot==='armor');
// what race, class and place add to the items
const traitB=p=>rankSum(p,'b')+(isRace(p,'scale')&&!newScale(p)&&bare(p)?2:0)+(dn('hat',p)&&p.eq.some(e=>e.on&&cd(e.id).slot==='head')?dn('hat',p):0)
  +(steedIds(p).length?hires(p).reduce((a,h)=>a+(h.st||0),0):0)+p.eq.reduce((a,e)=>a+(e.on&&cd(e.id).set&&!curseOff(p,e)?['head','armor','foot'].filter(z=>p.eq.some(x=>x.on&&cd(x.id).slot===z)).length:0),0);
// cards on the hero beside races, classes and items: for the pictures of the table
const heroCards=p=>[p.half,p.sup,p.jr].filter(x=>x!=null).concat((p.rank||[]).map(r=>r.id),(p.dc||[]).map(d=>d.id));
function moreCheck(p,v,note){DKF.check(p,v,note);for(const r of p.rank||[]){note(r.id,'rank'+p.i);if(!p.race.includes(r.to)&&!p.cls.includes(r.to))v.push(`${p.nm}: ${cname(r.id)} belongs to nothing`)}const ks=(p.rank||[]).map(r=>cd(r.id).k).filter(k=>!['retro','diaper'].includes(DEF[k].dk));if(new Set(ks).size!==ks.length)v.push(`${p.nm} has the same booster twice`)}
// ---- a boost of a boost pushes the way the boosts below it push ----
const enhSum=ids=>{let b=0,tr=0;const w=[];for(const id of ids){const c=cd(id);if(!c.up){b+=c.b||0;tr+=c.trb||0;w.push(Math.sign(c.b||0))}}const s=Math.sign(b);for(const id of ids){const c=cd(id);if(!c.up)continue;const d=G&&G.upd&&G.upd[id]||s;if(d&&w.includes(d)){b+=d*c.b;if(d>0||c.neg)tr+=d*(c.trb||0)}}return {b,tr}};
const monEnh=m=>{const src=m.like!=null&&G.cb?G.cb.mons.find(x=>x.id===m.src):null;return m.enh.concat(src?src.enh:m.snap||[])};
const upSign=m=>Math.sign(monEnh(m).reduce((a,id)=>a+(cd(id).up?0:cd(id).b||0),0));
const enhB=(m,c)=>c.up?upSign(m)*c.b:c.b||0;
const plusOf=e=>e&&e.cheat!=null&&cd(e.cheat).plus||0;
// ---- Centaurs: any number of steeds. Who is none any more keeps the best one ----
function roomSteed(p,why,main){if(steedIds(p).length>=saddleMany(p))return dropSteed(p,why,main);if(main&&p.tame!=null){const id=p.tame;p.tame=null;kidsGo(p,id);discard(id);lg(p.i,`${p.nm} sets ${cname(id)} free.`)}}
function herd(p){const many=saddleMany(p);const l=p.eq.filter(e=>cd(e.id).steed&&e.cheat==null).map(e=>({id:e.id,b:cd(e.id).b||0})).concat(p.tame!=null?[{id:p.tame,b:cd(p.tame).tr}]:[]).sort((a,b)=>b.b-a.b);
  for(const x of l.slice(many))if(x.id===p.tame){p.tame=null;kidsGo(p,x.id);discard(x.id);lg(p.i,`${p.nm} loses ${cname(x.id)} (only one steed each).`)}else loseCard(p,x.id,'only one steed each')}
// Scalefolk: caught while running, an item stays behind like a tail, once a fight
function tailAsk(p,r){const cb=G.cb,k='tail'+p.i;if(!isRace(p,'scale')||p.race.some(id=>cd(id).noold)||newScale(p)||cb.used[k])return false;const pool=itemPool(p,'any');if(!pool.length)return false;cb.used[k]=1;choose(p.i,'tail',pool.concat('No'),{k:'tail',run:cb.runs.indexOf(r)},'Caught! Leave an item and get away?');return true}
Object.assign(CONT,{
  undual:(c,v)=>{if(!/^Play/.test(v))return;const p=P(c.p);p.hand.splice(p.hand.indexOf(c.id),1);playDual(p,c.id)},
  guest:(c,v)=>{const p=P(c.p);if(typeof v!=='number')return;p.hand.splice(p.hand.indexOf(v),1);inPlay(v);lg(p.i,`${p.nm} sends in ${cname(v)} as well, level ${cd(v).lvl}.`);fx('monster',v);enterMonster(v,p.i,false);reopen();if(c.n>1)G.ops.unshift({p:p.i,op:['guest',c.n-1],src:c.src})},
  tail:(c,v)=>{const r=G.cb.runs[c.run],p=P(r.w);if(typeof v!=='number')return caught(r);loseCard(p,v,'left behind like a tail');revalidate(p);r.ok=true;lg(p.i,`${p.nm} gets away.`);finishRun(r)}
});
// ---- a hireling with a price is an item: it may be traded and sold ----
const hireItem=p=>p.hire!=null&&cd(p.hire).item?[p.hire]:[];
function moveHire(a,b,id){if(a.hire!==id)return false;if(TRY){a.hire=null;b.hire=id;return true}leaveHire(a,true);newHire(b,id);return true}
// ---- the party in two places: G.split = {keys: the dungeons left behind, who: the heroes still in them} ----
const behind=p=>!!(p&&G&&G.split&&G.split.who.includes(p.i));
const together=(a,b)=>behind(a)===behind(b);
function dnOld(f){let v=0;for(const k of G.split.keys){const w=DUN[k][f]||0;if(!DUN1.includes(f))v+=w;else if(!v)v=w}return v}
function follow(p){const s=G.split;if(!s||!s.who.includes(p.i))return;s.who.splice(s.who.indexOf(p.i),1);lg(p.i,`${p.nm} follows into the new dungeon.`);for(const k of s.keys)dunEffect(DUN[k].leave,[p]);for(const k of dunKeys())dunEffect(DUN[k].enter,[p]);
  if(!s.who.length){G.dunX.push(...s.keys);G.split=null;lg(-1,'The party is together again.')}topWins()}
// what one hero sees: the dungeons of the place they are in (the newest first)
const viewKeys=p=>behind(p)?G.split.keys:dunKeys();
const viewDun=p=>behind(p)?DUN[G.split.keys[0]]||null:dunNow();
function soloDoor(p){const k=dunDraw();if(!k)return;const sp=G.split;if(sp)for(const i of sp.who.slice())if(G.split)follow(P(i));
  const old=dunKeys(),who=alive().filter(o=>o!==p).map(o=>o.i);G.xd=G.xd||[];if(!G.xd.includes(k))G.xd.push(k);G.split={keys:old,who};for(const d of old)dunEffect(DUN[d].leave,[p]);G.dun=k;G.dun2=[];fx('dungeon',k);
  lg(-1,`New dungeon: ${DUN[k].n}. ${DUN[k].x}`);lg(p.i,`Only ${p.nm} is there. The others follow on their own turn: no help and no trade until then.`);dunEffect(DUN[k].enter,[p]);topWins()}
// the dungeons that belong to the sets of this game; one needs the epic rules, without them another takes its place
const dunDeck=()=>DUNS.filter(d=>G.ex[d.box||'e']&&!!d.own===!!DEFEX.own&&(d.only==null||(d.only==='epic')===ep())).map(d=>d.k);
function dunDoor(e,all){if(e&&e.startsWith('eh'))P1.dun(e,all);if(e==='cure')for(const o of all)if(o.curse.length)applyOp(o,['cure'],null);if(e==='door')for(const o of all)if(!o.dead)drawTo(o,'door',1)}
function portalMore(p,pk){if(pk.startsWith('eh')){P1.portal(p,pk);return true}const live=()=>alive().filter(o=>!o.dead);switch(pk){
  case 'solo':soloDoor(p);return true;
  case 'two':dunNext();dunNext(1);return true;
  case 'back':{const k=G.dunX.pop();if(k)dunEnter(k,1);else dunNext();return true}
  case 'cureall':for(const o of live())if(o.curse.length)applyOp(o,['cure'],null);dunNext();return true;
  case 'left':{const l=live(),c=l.map(o=>o.hand.length?o.hand.splice(rnd(o.hand.length),1)[0]:null);c.forEach((id,j)=>{if(id!=null)l[(j+1)%l.length].hand.push(id)});lg(-1,'Everyone passes a random card to the left.');dunNext();return true}
  case 'poor':{const top=Math.max(...live().map(o=>o.lvl));for(const o of live())if(o.lvl<top)drawTo(o,'treasure',1);dunNext();return true}
  case 'home':for(const k of dunKeys().slice(1))dunLeave(k);drawTo(p,'treasure',1);return true;
  case 'coin':{const v=d6();G.lastRoll={v,mod:0,need:4,who:p.i,ok:v>3,id:(G.lastRoll?G.lastRoll.id:0)+1,what:'gamble'};lg(p.i,`${p.nm} rolls ${v}: ${v>3?'a new dungeon opens beside the old one':'nothing moves'}.`);if(v>3)dunNext(1);return true}
  }return false}
