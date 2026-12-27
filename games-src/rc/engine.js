// ---------- Shipwreck Isle engine. G is plain JSON; everything that happens runs as frames on G.stk; choices pause on G.q ----------
var ANIM=1, AIDELAY=500, DEFSEED=null, DEFSCEN='marooned', DEFCHARS=null, LVMIX=null;
const SAVE='swi_save1';
let G=null;const UI={beats:[],shown:-1,fx:[],sel:null,pause:false,speed:1,hints:true,tab:'plan',lastSeat:-1};
function rnd(n){let t=(G.rng+=0x6D2B79F5);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
function setSeed(s){DEFSEED=s>>>0;if(G)G.rng=s>>>0}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function lg(t,cls){G.logN=(G.logN||0)+1;G.log.unshift({t,r:G.round,c:cls||'',i:G.logN});if(G.log.length>500)G.log.length=500}
// story beats: scene boundaries the UI plays back one at a time (never part of G, never in simulations)
function snapG(){return JSON.stringify(G,(k,v)=>k==='log'||k==='stk'?undefined:v)}
function beat(kind,data){if(UI.sim||typeof document==='undefined')return;const B=UI.beats;const last=B[B.length-1];if(last&&!last.snap)last.snap=snapG();B.push({kind,data:data||{},n0:G.logN||0,round:G.round,phase:G.phase,id:(UI.beatId=(UI.beatId||0)+1)});if(B.length>600){const cut=B.length-600;B.splice(0,cut);UI.shown=Math.max(-1,UI.shown-cut)}}
function beatSet(o){if(UI.sim||typeof document==='undefined')return;const b=UI.beats[UI.beats.length-1];if(b)Object.assign(b.data,o)}
function fx(t,x){UI.fx.push({t,x,at:Date.now()+Math.random()});if(UI.fx.length>40)UI.fx.shift()}
const CARD={};for(const c of [...EVENTS,...WRECKS,...ADVENTURES,...MYSTERIES,...XEVENTS,...XMYST,...HADV])CARD[c.k]=c;
const BEAST={};for(const b of BEASTS.concat(XBEASTS)){BEAST[b.k]=b}
const cname=k=>(CARD[k]||BEAST[k]||{}).n||k;
const TYPES=['threat','hunt','build','gather','explore','camp','rest'];
const TNAME={threat:'Face a threat',hunt:'Hunt',build:'Build',gather:'Gather',explore:'Explore',camp:'Tidy the camp',rest:'Rest',special:'Explore'};
const RES=['food','pfood','wood','fur'],RAW={stone:'stone',paint:'paint'},goods=()=>G.dark?RES.concat(DTOK):RES;const RNAME={food:'food',pfood:'dry food',wood:'wood',fur:'fur'};
// ---------- setup ----------
const itemKinds=()=>Object.keys(ITEMS).filter(k=>!(SCENARIOS[G.scen].outItems||[]).concat(G.sc.gone||[]).includes(k));   // some stories leave a starting item in the box
function newGame(o){o=o||{};const seed=DEFSEED!=null?DEFSEED:Math.floor(Math.random()*2**31);
  G=null;const sk0=o.scen||DEFSCEN,S=SCENARIOS[sk0],sk=S.base||sk0;   // a sheet of the logbook plays on the island it belongs to (logbook.js)
  let keys=(o.chars||DEFCHARS||['carpenter','cook']).slice();const dk=S.dark||o.x&&o.x.dark&&(!S.box||S.box==='dark');if(dk){keys=[...new Set(keys.map((k,i)=>DOWN.includes(k)?k:DOWN[i]))]}else keys=keys.map((k,i)=>DOWN.includes(k)?['carpenter','cook','explorer','soldier'][i]:k);if(S.must&&!keys.includes(S.must))keys[keys.length-1]=S.must;
  G={v:1,rng:seed,seed,scen:sk,round:1,rounds:S.rounds,phase:'start',first:0,log:[],stk:[],q:null,over:null,
    chars:[],fri:null,dog:false,morale:0,res:{food:0,pfood:0,wood:0,fur:0},fut:{food:0,pfood:0,wood:0,fur:0},
    camp:{pos:START_POS,shelter:false,roof:0,pal:0,moved:null},weapon:0,map:MAP.map(m=>({id:m.id,tile:null,down:false,tok:{},exh:{},cov:false})),
    tileDeck:[],inv:{board:[],deck:[],built:{},pending:[],marked:{}},items:[],kept:{},xp:[],pawnsOff:{},
    ev:{deck:[],threat:[null,null],wait:null,disc:[]},adv:{build:[],gather:[],explore:[]},advDisc:[],mys:{deck:[],disc:[]},beast:[],hunt:[],discs:[],own:[],
    tok:{build:{},gather:{},explore:{},camp:{},hunt:{},special:{}},wx:{rain:0,snow:0,storm:0,animals:0},wxEarly:null,night:{food:0,wound:0,marks:{}},prod:{},beastStr:0,cost:{shelter:0,roof:0,pal:0,weapon:0},
    plan:{acts:[],nextId:1,disc:{}},round0:{},noMix:false,sc:{},stats:{explored:1,built:0,fights:0,wounds:0},mode:o.mode||'solo'};
  if(S.base)G.story=sk0;
  if(dk)G.dark=S.camp?{camp:S.camp}:{};else if(o.x&&Object.keys(o.x).some(k=>o.x[k]&&k!=='dark'))G.x=Object.fromEntries(Object.keys(o.x).filter(k=>o.x[k]&&k!=='dark'&&(XPARTS[k]||k==='hdog'||k==='crew'&&XCREW[o.x[k]])).map(k=>[k,o.x[k]]));   // parts of the added boxes; a game without them has no G.x at all
  if(G.x)for(const k of Object.keys(G.x).filter(k=>(XPARTS[k]||{}).b==='crew').slice(2))delete G.x[k];   // the book never gives more than two of the ship's crew
  const np=keys.length;G.np=np;
  keys.forEach((k,i)=>G.chars.push({i,k,nm:CHARS[k].n,w:0,det:0,dead:false,used:{},sp:{},cov:[],human:o.humans?!!o.humans[i]:(o.mode==='ai'?false:true),lv:(LVMIX&&LVMIX[i])||'normal',pawnMinus:0,only:null,noSkills:false,out:null,rr:0,rrNext:0,pmNext:0}));
  if(dk?np<=3||o.friday:o.friday!=null?o.friday:np<=2)G.fri={w:0,det:0,dead:false};
  if(o.dog!=null?o.dog:np===1)G.dog=true;
  // island: start tile placed, the rest shuffled
  G.map[START_POS].tile=START_TILE;G.tileDeck=shuffle(TILES.map(t=>t.no).filter(n=>n!==START_TILE));
  if(S.spaces)setIsle(S.start,S.startTile,S.out||[]);
  // inventions: 9 starting + 5 random (+ scenario ones); personal ones go to their owners
  const normals=Object.keys(INVENTIONS).filter(k=>INVENTIONS[k].kind==='normal'||INVENTIONS[k].kind==='glass'&&k!=='glass'&&X('glass'));shuffle(normals);
  const nn=S.normals!=null?S.normals:5,off=(S.noInv||[]).concat(keys.includes('missionary')?'diary':[]);if(off.length)for(let i=normals.length-1;i>=0;i--)if(off.includes(normals[i]))normals.splice(i,1);
  G.inv.board=Object.keys(INVENTIONS).filter(k=>(INVENTIONS[k].kind==='start'||k==='glass'&&X('glass'))&&!off.includes(k)).concat(normals.slice(0,nn));G.inv.deck=normals.slice(nn);
  // decks
  const EVS=xDeal(EVENTS,XEVENTS).filter(e=>!(S.noEv||[]).includes(e.k));const book=shuffle(EVS.filter(e=>e.icon==='book').flatMap(e=>Array(e.cp||1).fill(e.k))),advE=shuffle(EVS.filter(e=>e.icon!=='book').flatMap(e=>Array(e.cp||1).fill(e.k)));
  const half=Math.ceil((S.deckDays||S.rounds)/2),bk=S.book==='none'?-2:2;   // fewer book cards is easier, but not where the book icon does nothing (scenario 1): there the other cards bite more
  const nb=o.diff==='easy'?Math.max(1,half-bk):o.diff==='hard'?half+bk:half;G.diff=o.diff||'standard';G.ev.deck=shuffle(S.deck?book.slice(0,S.deck.book).concat(['build','gather','explore'].flatMap(t=>advE.filter(k=>CARD[k].icon===t).slice(0,S.deck[t]))):book.slice(0,nb).concat(advE.slice(0,2*half-nb)));
  if(S.carry&&o.carry)G.carry=JSON.parse(JSON.stringify(o.carry));   // the second linked island goes on from the end of the first
  if(S.letters)G.letters=(o.letters||[]).slice();
  G.ev.threat=[null,S.wreck?S.wreck:o.wreck?WRECKS[rnd(WRECKS.length)].k:'crates'];
  for(const d of ['build','gather','explore'])G.adv[d]=shuffle(ADVENTURES.filter(a=>a.deck===d).flatMap(a=>Array(a.cp||1).fill(a.k)));
  G.mys.deck=shuffle(xDeal(MYSTERIES,XMYST).flatMap(m=>Array(m.cp||1).fill(m.k)));
  G.beast=shuffle(xDeal(xDeal(BEASTS,XBEASTS),HADV).map(b=>b.k));
  G.discs=shuffle(Object.keys(DISCS).filter(k=>(!DISCS[k].x3||X(DISCS[k].x3))&&!(S.noFinds&&DISCS[k].sc!=null)).flatMap(k=>Array(DISCS[k].cp).fill(k)));
  const its=shuffle(itemKinds());G.items=its.slice(0,o.items!=null?o.items:2).map(k=>({k,uses:2}));
  if(o.tutorial&&typeof tutDeal==='function')tutDeal();   // the staged tutorial game (tutor.js): fixed decks
  if(dk){G.diff=o.diff||'standard';dSetup(o)}
  if(G.x)xSetup();
  G.first=0;SC().setup&&SC().setup();if(o.cmp)campSetup(o.cmp);if(crewIs('quarter'))for(const i of G.items)i.uses=4;UI.beats.length=0;UI.shown=-1;const fl=typeof FLAVOR!=='undefined'&&FLAVOR.scen&&FLAVOR.scen[sk];if(!o.noIntro){const ip=(fl&&fl.intro||[S.x]);beat('intro',{page:0,of:1,text:ip.join('\n\n')})};
  lg(`Shipwrecked! ${G.chars.map(c=>c.nm).join(', ')}${G.fri?' and Friday':''}${G.dog?' (with the dog)':''} wash up on the beach. Scenario: ${S.n}.`,'big');
  G.stk.unshift({f:'round'});run();refresh()}   // what the setup asks comes before the first morning
// ---------- helpers ----------
// hum(c): a person plays this castaway (online games keep that in c.hh, and c.human means "this page plays it")
function hum(c){return !!c&&(c.hh!==undefined?!!c.hh:!!c.human)}
const living=()=>G.chars.filter(c=>!c.dead);
const inCamp=()=>living().filter(c=>!c.out);   // who sleeps in the wild tonight is not touched by weather, camp food or camp healing
// who pays when something cannot be paid: during the actions only whoever acts (Friday: 'fri'), at any other time everyone
const payers=ctx=>ctx&&ctx.act!=null?(ctx.actor>=0?[P(ctx.actor)]:['fri']):living();
const P=i=>G.chars[i];
const firstC=()=>P(G.first);
const has=k=>!!G.inv.built[k]&&!G.itemsAway,hasSign=k=>has(k)||!!G.dark&&dKit(k);   // itemsAway: every item lies out of reach until the actions are over
const tileOf=no=>TILES.find(t=>t.no===no)||(SCENARIOS[G.scen].tiles||[]).find(t=>t.no===no);   // a story can bring lands of its own
const tileAt=pos=>G.map[pos].tile!=null&&!G.map[pos].down?tileOf(G.map[pos].tile):null;
function explored(){const s=new Set();for(const m of G.map){const t=tileAt(m.id);if(t&&!m.cov&&!m.fog&&!m.waste&&!m.fort&&!m.fd)s.add(t.terr)}return s}
function campTile(){return tileAt(G.camp.pos)}
// the weather dice by day: the scenario's table, or a gentler one for the Learn to play game (G.wxT, set by tutDeal)
function wxTab(){return (G&&G.wxT)||SCENARIOS[G.scen].wx}
function hasShelter(){return G.camp.shelter||!!G.map[G.camp.pos].cave||!!(campTile()&&campTile().shelter)}
function dist(from,to){const S=SC();if(S.dist&&from===G.camp.pos)return S.dist(to);if(from===to)return 0;const cut=S.cut&&((a,b)=>S.cut(a,b)),seen={[from]:0},q=[from];while(q.length){const a=q.shift();for(const b of MAP[a].adj){if(seen[b]!=null||cut&&cut(a,b))continue;seen[b]=seen[a]+1;if(b===to)return seen[b];if(tileAt(b))q.push(b)}}return 99}
function wood(){return G.res.wood}
function food(){return G.res.food+G.res.pfood}
// weapon with permanent items is just G.weapon (items add to it when built)
function srcs(pos){const t=tileAt(pos);if(!t)return[];const m=G.map[pos];const o=t.src.map((s,i)=>({s,i,ex:!!(m.exh[i]||m.box&&m.box[i])}));if(m.tok.food&&!t.src.some(s=>s!=='wood'&&!RAW[s]))o.push({s:'parrot',i:9,ex:!!m.exh[9],tok:1});if(G.dark&&G.dark.stone&&t.terr==='mountains'&&!RAW[t.src[t.src.length-1]])o.push({s:'stone',i:8,ex:!!m.exh[8]});return o}
// ---------- the frame interpreter ----------
function run(){let n=0;while(!G.q&&!G.over&&G.stk.length&&n++<5000){const fr=G.stk.pop();const h=FR[fr.f];if(!h){console.error('no frame '+fr.f);continue}h(fr)}if(n>=5000){console.error('frame loop limit '+JSON.stringify(G.stk.slice(-3)).slice(0,400));G.stk=[]}}
function push(...frs){for(let i=frs.length-1;i>=0;i--)G.stk.push(frs[i])}   // push so the first runs first
function ops(list,ctx){if(list&&list.length)push({f:'ops',ops:list.slice(),ctx:ctx||{}})}
// ask: a choice for a character (or the team via the first player). opts: [{l:label, ops:[...], ctx}] or kind-specific
function ask(who,title,opts,extra){const c=who==='team'?firstC():(typeof who==='number'?P(who):who);
  if(!opts.length)return;if(opts.length===1&&!(extra&&extra.force)){pickOpt(opts[0]);return}
  if(c&&!hum(c)){const ix=aiChoose(title,opts,c,extra);const o=opts[ix]||opts[0];if(!UI.sim&&!(extra&&extra.kind==='dice')&&opts.length>1&&G.chars.some(hum))lg(`${c.nm} (computer) chooses: ${o.l.replace(/\.$/,'')}.`,'ai');pickOpt(o);return}
  G.q=Object.assign({who:c?c.i:0,title,opts},extra||{})}
function pickOpt(o){if(o.frames)push(...o.frames);if(o.ops)ops(o.ops,o.ctx)}
function answer(i){const q=G.q;G.q=null;pickOpt(q.opts[i]);run();refresh()}
const FR={};
FR.ops=fr=>{if(!fr.ops.length)return;const [op,...rest]=fr.ops;if(!fr.ok){const d=demands(op,fr.ctx||{});if(d.length){push(...d.map(x=>Object.assign({f:'fn',k:'aid'},x)),Object.assign({},fr,{ok:1}));return}}if(rest.length)G.stk.push({f:'ops',ops:rest,ctx:fr.ctx});doOp(op,fr.ctx)};
FR.fn=fr=>{FN[fr.k](fr)};
const FN={};
// a marker on a job: one of each kind, but where the island says so slow markers pile up
function putTok(a,b){G.tok[a][b]=b==='time'&&SCENARIOS[G.scen].stack?(+G.tok[a][b]||0)+1:1}
// ---------- help in need: before a card takes what we do not have, we may use a thing that gives it ----------
const have=(kind,c)=>kind==='det'?P(c).det:kind==='food'?food():kind==='pal'?G.camp.pal:G.weapon;
function aids(kind,c){const o=[],it=k=>G.items.find(i=>i.k===k&&i.uses>0&&!i.fut),dk=k=>G.own.findIndex(x=>x.k===k&&!x.fut),item=k=>({l:`Use the ${ITEMS[k].n}`,d:ITEMS[k].x,frames:[{f:'fn',k:'aidItem',it:k,c}]}),disc=k=>({l:`Use: ${discName(k)}`,d:discText(k),frames:[{f:'fn',k:'aidDisc',d:k}]});
  if(kind==='det'&&it('pipe'))o.push(item('pipe'));if(kind==='weapon'){if(it('bottle'))o.push(item('bottle'));if(dk('machete')>=0)o.push(disc('machete'))}
  if(kind==='pal'&&dk('thorns')>=0&&hasShelter())o.push(disc('thorns'));
  if(kind==='food'){if(it('biscuits'))o.push(item('biscuits'));if(dk('goat')>=0&&G.weapon>=1&&G.phase!=='act')o.push(disc('goat'));const k=living().find(x=>x.k==='cook'&&!x.used.broth&&!x.noSkills&&x.det>=3);if(k)o.push({l:`${CHARS.cook.skills.find(s=>s.k==='broth').n} (${k.nm}, 3 determination)`,d:'Gives 1 food now.',frames:[{f:'fn',k:'aidBroth',c:k.i}]})}
  return o}
FN.aid=fr=>{const miss=fr.n-have(fr.kind,fr.c);if(miss<=0||G.over||fr.kind==='det'&&P(fr.c).dead)return;const o=aids(fr.kind,fr.c);if(!o.length)return;
  const w={det:`${fr.kind==='det'?P(fr.c).nm:''} must give ${fr.n} determination and has ${have('det',fr.c||0)}`,food:`We must give ${fr.n} food and have ${have('food')}`,pal:'The palisade must take a hit, and there is none left',weapon:'The weapon must drop, and it is already too low'}[fr.kind];
  ask(fr.kind==='det'?fr.c:'team',`${w}. Use something?`,o.map(x=>Object.assign(x,{frames:x.frames.concat(fr)})).concat([{l:`No, lose ${miss} life`,frames:[]}]),{kind:'aid',force:1})};
FN.aidItem=fr=>{const i=G.items.find(x=>x.k===fr.it);i.uses--;lg(`Used: ${ITEMS[fr.it].n}.`,'step');if(fr.it==='pipe')gainDet(P(fr.c),2);else if(fr.it==='bottle')weapon(1);else gain('pfood',1,{});G.items=G.items.filter(x=>x.uses>0)};
FN.aidDisc=fr=>{useDisc(G.own.findIndex(x=>x.k===fr.d&&!x.fut))};
FN.aidBroth=fr=>{const c=P(fr.c);c.det-=3;c.used.broth=1;gain('food',1,{})};
// what an effect is about to demand: only the cases where we fall short and a wound would follow
function demands(op,ctx){const [k,a,b,c]=op,o=[],add=(kind,n,who)=>{if(have(kind,who)<n&&aids(kind,who).length)o.push({kind,n,c:who})};if(ctx.actor===-1&&ctx.act!=null)return o;
  if(k==='ldet'){for(const x of whoList(a,ctx))if(x&&!x.dead&&!x.npc)add('det',b,x.i)}else if(k==='lose'&&a==='food'&&!c)add('food',b);else if(k==='pal'&&a<0)add('pal',-a);else if(k==='weapon'&&a<0&&!b)add('weapon',-a);return o}
// ---------- wounds, determination, morale ----------
function whoList(who,ctx){if(who==='all')return living();if(who==='first')return [firstC()];if(who==='actor')return ctx&&ctx.actor!=null&&ctx.actor>=0?[P(ctx.actor)]:(ctx&&ctx.actor===-1?[]:[firstC()]);if(who==='sp')return ctx.sp!=null?[P(ctx.sp)]:[];if(typeof who==='number')return [P(who)];return [firstC()]}
function wound(c,n,why){if(c==='fri'){if(n>0)friWound(n);return}if(!c||c.dead||n<=0||c.gone)return;
  for(let k=0;k<n;k++){if(c.extra){c.extra--;continue}c.w++;G.lastWound={who:c.i,why:why||''};G.stats.wounds++;if(CHARS[c.k].arrows.includes(c.w)&&!c.cov.includes(c.w)&&!G.sc.noArrow&&!tr(c,'rough')){if(c.sec==='strong'){morale(-2,true);secEnd(c,'not that strong after all')}else morale(-1,true)}if((CHARS[c.k].up||[]).includes(c.w)&&!tr(c,'rough'))morale(1,true);if(G.dark&&!c.npc&&c.w>=CHARS[c.k].die){dDown(c,'dead',why);return}if(c.w>=CHARS[c.k].die){c.dead=true;if(SC().deathOk&&living().some(x=>!x.npc)){lg(` ${c.nm} dies${why?' ('+why+')':''}. The others go on.`,'bad');fx('wound',c.i);if(G.first===c.i)passFirst();return}lg(` ${c.nm} dies${why?' ('+why+')':''}. The castaways have lost.`,'bad');G.over={win:false,why:`${c.nm} died.`};fx('lose');return}}
  lg(`${c.nm} takes ${n} wound${n>1?'s':''}${why?' ('+why+')':''}.`,'bad');fx('wound',c.i);if(G.dark)dHurt(c)}
function friWound(n){if(G.hand==='crew'){crewWound(n);return}if(!G.fri||G.fri.dead)return;G.fri.w+=n;if(G.dark&&G.np===1&&G.fri.w>=FRIDAY.die){dGuideDead();return}if(G.fri.w>=FRIDAY.die){G.fri.dead=true;lg('Friday is killed. The others carry on.','bad')}else lg(`Friday takes ${n} wound${n>1?'s':''}.`,'bad')}
function heal(c,n){if(!c||c.dead||c.gone)return 0;const h=Math.min(n,c.npc&&!c.nat&&SC().floor?Math.max(0,c.w-SC().floor()):c.w);if(h&&crewIs('sawbones'))for(const a of CHARS[c.k].arrows)if(a<=c.w&&a>c.w-h&&!c.cov.includes(a)){lg('The Sawbones did good work.','good');morale(1)}c.w-=h;if(h){lg(`${c.nm} heals ${h} wound${h>1?'s':''}.`,'good');fx('heal',c.i)}return h}
function gainDet(c,n){if(!c||c.dead||n<=0)return;c.det+=n;lg(`${c.nm} gains ${n} determination.`,'good')}
const gainDet0=gainDet;
// lose determination: what can't be paid is 1 wound each (unfulfilled demand)
function loseDet(c,n,why){if(!c||c.dead)return;if(c.cond==='nerves'&&n>0)n=Math.max(n,c.det);const pay=Math.min(n,c.det);c.det-=pay;if(pay)lg(`${c.nm} loses ${pay} determination.`);if(n>pay)wound(c,n-pay,why||'not enough determination')}
function morale(n,arrow){const b=G.morale;G.morale=Math.max(-3,Math.min(3-(G.sc.mcap||0),G.morale+n));if(G.morale!==b){lg(`Morale ${n>0?'+':''}${G.morale-b} (now ${G.morale>0?'+':''}${G.morale})${arrow?' from a wound':''}.`,n>0?'good':'bad');fx('morale')}}
// resources: gains go to future resources during actions (ctx.fut), otherwise available
function gain(r,n,ctx){if(n<=0)return;const box=ctx&&ctx.fut?G.fut:G.res;box[r]+=n;if(ctx&&ctx.fut&&G.actGain)G.actGain[r]=(G.actGain[r]||0)+n;lg(`+${n} ${RNAME[r]}${ctx&&ctx.fut?' (arrives after the actions)':''}.`,'good');fx('res',r)}
// pay: take from available; food may use non-perishable food; missing units cost wounds to 'who'
function pay(r,n,whoC,ip,why){let miss=0;if(r==='food'){const a=Math.min(n,G.res.food);G.res.food-=a;const b=Math.min(n-a,G.res.pfood);G.res.pfood-=b;miss=n-a-b}else{const a=Math.min(n,G.res[r]);G.res[r]-=a;miss=n-a}
  if(n-miss>0)lg(`-${n-miss} ${RNAME[r]}${why&&!/^no /.test(why)?' ('+why.replace(/: no \S+ to pay$/,'')+')':''}.`);if(miss&&!ip){for(const c of whoC)wound(c,miss,why||`no ${RNAME[r]} to pay`)}return miss}
function roofPal(which,n,needShelter,ip,whoC){if(which==='pal'&&SC().edges){SC().edges(n,ip,whoC);return}if(n<0&&which==='pal'&&useHeld('palSafe')&&++n===0)return;if(which==='pal'&&SC().palHit&&(n<0||hasShelter()))SC().palHit();if(n>0&&which==='pal'&&G.home==='home_hills')n++;if(n>0){if(!hasShelter()){lg(`Without a shelter the ${which==='roof'?'roof':'palisade'} cannot grow.`);return}G.camp[which]+=n;lg(`${which==='roof'?'Roof':'Palisade'} +${n} (now ${G.camp[which]}).`,'good');fx('build');return}
  const d=Math.min(-n,G.camp[which]);G.camp[which]-=d;if(d)lg(`${which==='roof'?'Roof':'Palisade'} -${d} (now ${G.camp[which]}).`,'bad');if(-n>d&&!ip)for(const c of (whoC||living()))wound(c,-n-d,`no ${which==='roof'?'roof':'palisade'} left`)}
function weapon(n,ip,whoC){if(n>0){G.weapon+=n;lg(`Weapon +${n} (now ${G.weapon}).`,'good');return}if(n===-1&&G.inv.built.glassspear){delete G.inv.built.glassspear;lg('The glass spear breaks.','bad');n=-3}const d=Math.min(-n,G.weapon);G.weapon-=d;if(d)lg(`Weapon -${d} (now ${G.weapon}).`,'bad');if(-n>d&&!ip)for(const c of (whoC||living()))wound(c,-n-d,'weapon already at 0')}
// ---------- the op interpreter (card effects) ----------
// the cause shown with a wound from a card: its name, and for an ignored threat, that it was ignored
function opWhy(ctx){const c=ctx&&ctx.card&&typeof CARD!=='undefined'&&CARD[ctx.card];if(!c)return '';return ctx.half==='te'&&c.th?`ignored threat “${c.th.n}”`:`“${c.n}”`}
function doOp(op,ctx){const [k,a,b,c2]=op;const who=w=>whoList(w,ctx);
  switch(k){
  case 'res':gain(a,b,ctx);break;
  case 'resPer':gain(a,living().filter(c=>!c.npc&&!c.nat).length,ctx);break;
  case 'lose':pay(a,b,payers(ctx),!!c2,ctx.card&&CARD[ctx.card]?`${opWhy(ctx)}: no ${RNAME[a]} to pay`:null);break;
  case 'loseAllRes':for(const r of goods()){if(G.res[r])lg(`Lose all ${RNAME[r]} (${G.res[r]}).`,'bad');G.res[r]=0}break;
  case 'wound':if(a==='actor'&&ctx.actor===-1){friWound(b);break}for(const c of who(a))wound(c,b,opWhy(ctx));break;
  case 'det':if(a==='choose'){for(let i=0;i<b;i++)push({f:'fn',k:'detWho',left:b-i})}else if(a==='actor'&&ctx.actor===-1)friDet(b);else for(const c of who(a))gainDet(c,b);break;
  case 'friDet':friDet(a);break;
  case 'ldet':if(a==='actor'&&ctx.actor===-1){const h=hand(),p=Math.min(b,h.det||0);h.det=(h.det||0)-p;friWound(b-p);break}for(const c of who(a))loseDet(c,b);break;
  case 'ldetAll':if(a==='actor'&&ctx.actor===-1){hand().det=0;break}for(const c of who(a)){if(c.det)lg(`${c.nm} loses all ${c.det} determination.`,'bad');c.det=0}break;
  case 'heal':if(a==='choose')healWho(b);else for(const c of who(a))heal(c,b);break;
  case 'morale':morale(a);break;
  case 'roof':roofPal('roof',a,false,false,payers(ctx));break;
  case 'pal':roofPal('pal',a,false,false,payers(ctx));break;
  case 'weapon':weapon(a,!!b,payers(ctx));break;
  case 'weaponTo':if(G.weapon>a){lg(`Weapon drops to ${a}.`,'bad');G.weapon=a}break;
  case 'roofOrPal':{if(a>0&&!hasShelter())break;
    let o=[{l:`Roof ${a>0?'+':''}${a}`,ops:[['roof',a]],d:a>0?`Gain ${a} roof (${G.camp.roof} to ${G.camp.roof+a}). Keeps ${a} more cloud off your food and wood.`:`Lose ${-a} roof (${G.camp.roof} to ${Math.max(0,G.camp.roof+a)}). Rain then spoils more food and wood.`},{l:`Palisade ${a>0?'+':''}${a}`,ops:[['pal',a]],d:a>0?`Gain ${a} palisade (${G.camp.pal} to ${G.camp.pal+a}). Soaks up ${a} more storm or beast hit.`:`Lose ${-a} palisade (${G.camp.pal} to ${Math.max(0,G.camp.pal+a)}). Storms and beasts hit the camp harder.`}];o.forEach(x=>x.ctx=ctx);if(a<0&&(G.camp.roof>0)!==(G.camp.pal>0))o=[o[G.camp.roof>0?0:1]];ask('team',a>0?'Which gets better?':'Which one suffers?',o,{kind:'roofpal',sign:a});break}
  case 'halfRoofOrPal':{if(!G.camp.roof&&!G.camp.pal){for(const c of payers(ctx))wound(c,1,'no roof and no palisade left');break}let o=[{l:`Lose half the roof (${Math.floor(G.camp.roof/2)})`,ops:[['roof',-Math.floor(G.camp.roof/2)]],d:`Roof ${G.camp.roof} to ${G.camp.roof-Math.floor(G.camp.roof/2)}. Rain then spoils more food and wood.`},{l:`Lose half the palisade (${Math.floor(G.camp.pal/2)})`,ops:[['pal',-Math.floor(G.camp.pal/2)]],d:`Palisade ${G.camp.pal} to ${G.camp.pal-Math.floor(G.camp.pal/2)}. Storms and beasts hit the camp harder.`}];if(!G.camp.roof||!G.camp.pal)o=[o[G.camp.roof?0:1]];ask('team','Which one takes the damage?',o,{kind:'roofpal',sign:-1});break}
  case 'halfRoof':if(!G.camp.roof){for(const c of payers(ctx))wound(c,1,'no roof left')}else roofPal('roof',-Math.floor(G.camp.roof/2),false,true);break;
  case 'flood':{const o=[];if(Object.keys(G.inv.built).some(x=>INVENTIONS[x]))o.push({l:'Lose an item we made',ops:[['loseItem',1,1]]});if(G.weapon)o.push({l:'Weapon -1',ops:[['weapon',-1]]});if(G.camp.pal)o.push({l:'Palisade -1',ops:[['pal',-1]]});
    if(o.length)ask('team','The water takes something. What?',o,{kind:'pick'});else for(const c of living())wound(c,1,opWhy(ctx));break}
  case 'coldNight':if(G.res.wood>=2)pay('wood',2,[],true,'the bitter night');else for(const c of living())wound(c,1,opWhy(ctx));break;
  case 'wx':if(G.wx[a]){lg('That sign is already on today’s weather, so nothing is added.');break}G.wx[a]=1;lg(`${{rain:'A rain cloud',snow:'A snow cloud',storm:'A storm',animals:'The hungry-animals die'}[a]} is added to this round's weather.`,'bad');break;
  case 'actTok':if(G.phase==='act'){(G.tokNext=G.tokNext||[]).push([a,b])}else putTok(a,b);lg(cap(tokText(a,b))+'.');break;
  case 'actTokOff':delete G.tok[a][b];break;
  case 'beastStr':G.beastStr=1;lg('The next beast you hunt is stronger (+1).','bad');break;
  case 'nightFood':G.night.food++;lg('Tonight everyone needs 1 more food.','bad');break;
  case 'nightWound':(G.night.bad=G.night.bad||[]).push({c:ctx.actor!=null?ctx.actor:null,n:b,late:ctx.card==='m_jewel'?1:0});lg('Everyone will take 1 wound tonight.','bad');break;
  case 'prod':G.prod[a]=1;break;
  case 'noMix':G.noMix=true;lg('This round, no action may mix pawns of different characters.','bad');break;
  case 'passFirst':passFirst();break;
  case 'onlyActs':for(const c of who(a)){c.only=b;lg(`${c.nm} can only ${b.map(x=>TNAME[x].toLowerCase()).join(', ')} this round.`,'bad')}break;
  case 'pawnMinus':for(const c of who(a)){c.pawnMinus=1;lg(`${c.nm} has only 1 pawn this round.`,'bad')}break;
  case 'pawnMinusNext':for(const c of who(a)){c.pmNext=1;lg(`${c.nm} will have only 1 pawn next round.`,'bad')}break;
  case 'noSkills':for(const c of who(a)){c.noSkills=true;lg(`${c.nm} can't use skills this round.`,'bad')}break;
  case 'discardInv':push({f:'fn',k:'discInv',n:a,ctx});break;
  case 'drawInv':{invRefill();for(let i=0;i<a&&G.inv.deck.length;i++){const k2=G.inv.deck.shift();G.inv.board.push(k2);lg(`New idea: ${INVENTIONS[k2].n} is added to the inventions.`,'good')}break}
  case 'pickInv':{invRefill();const o=G.inv.deck.slice().map(k2=>({l:INVENTIONS[k2].n,frames:[{f:'fn',k:'addInv',key:k2}]}));if(o.length)askMany('team','Choose a new invention for the board',o,{kind:'inv'});break}
  case 'loseItem':{const built=Object.keys(G.inv.built).filter(x=>G.inv.built[x]&&INVENTIONS[x]);if(!built.length){if(!b)for(const c of payers(ctx))wound(c,1,'no item to lose');break}
    for(let i=0;i<a;i++)push({f:'fn',k:'askLoseItem',deck:c2==='deck'});break}
  case 'itemsAway':G.itemsAway=1;lg('All items are out of reach this round.','bad');break;
  case 'markItems':G.inv.marked={};push({f:'fn',k:'markItem',n:2});break;
  case 'loseMarked':for(const x in G.inv.marked)if(G.inv.built[x])loseInv(x);G.inv.marked={};break;
  case 'buildFree':{const o=a.filter(x=>!G.inv.built[x]&&!(G.inv.pending||[]).some(q=>q.k===x)).map(x=>({l:INVENTIONS[x].n,frames:[{f:'fn',k:'freeBuild',key:x,fut:!!ctx.fut}]}));if(o.length)ask('team','Make one for free',o,{kind:'inv'});break}
  case 'mystery':push({f:'fn',k:'mystery',spec:Object.assign({},a),ctx:Object.assign({},ctx,{card:undefined}),drawn:0,res:{},got:[]});break;
  case 'disc':drawDiscs(a,ctx);break;
  case 'startItem':{const all=itemKinds().filter(x=>!G.items.some(y=>y.k===x));if(all.length){const k2=all[rnd(all.length)];G.items.push(ctx.fut?{k:k2,uses:itemUses(),fut:1}:{k:k2,uses:itemUses()});lg(`Found: ${ITEMS[k2].n}.`,'good')}break}
  case 'fight':push({f:'fn',k:'fight',beast:Object.assign({n:'the beast'},a),who:b==='first'?G.first:(ctx.actor!=null?ctx.actor:G.first),ctx});break;
  case 'huntDiscard':for(let i=0;i<a;i++)if(G.hunt.length){const x=G.hunt.shift();lg(`${cname(x)} leaves the hunting grounds.`)}break;
  case 'huntTopBottom':if(G.hunt.length>1){G.hunt.push(G.hunt.shift());lg('The top beast of the hunting deck goes to the bottom.')}break;
  case 'huntPeek':if(G.hunt.length)lg(`You glimpse the next beast: ${cname(G.hunt[0])}.`);break;
  case 'huntStrongest3':{const d=[0,1,2].map(()=>takeBeast('beast')).filter(Boolean);if(!d.length)break;d.sort((x,y)=>BEAST[y].str-BEAST[x].str);G.hunt.unshift(d[0]);G.beast.push(...d.slice(1));shuffle(G.beast);lg(`The strongest of three beasts, ${cname(d[0])}, comes to the hunting grounds.`,'bad');break}
  case 'huntFightTop':{const x=takeBeast('hunt');if(x)push({f:'fn',k:'fight',beast:Object.assign({},BEAST[x]),who:G.first,ctx:{}});break}
  case 'huntLootTop':{const x=takeBeast('hunt');if(!x)break;const bb=BEAST[x];lg(`You catch ${bb.n} off guard.`,'good');const pc=payers(ctx);if(bb.wl)weapon(-bb.wl,false,pc);gain('food',bb.food,ctx);gain('fur',bb.fur,ctx);if(bb.pal)roofPal('pal',-bb.pal,false,false,pc);beastExtra(x,ctx.actor,ctx);break}
  case 'beastWaits':{const x=takeBeast('beast');if(!x)break;if(SCENARIOS[G.scen].lairs){G.hunt.unshift(x);lg('One more animal is on its way to our camp.','bad');break}G.ev.wait=x;lg(`A beast (${cname(G.ev.wait)}) waits by the camp: you fight it at the start of next round.`,'bad');break}
  case 'beastWaitToHunt':if(G.ev.wait){G.hunt.push(G.ev.wait);shuffle(G.hunt);G.ev.wait=null;lg('You lure the waiting beast off into the hunting grounds.','good')}break;
  case 'exhaustClosest':push({f:'fn',k:'exhaustClosest',kind:a});break;
  case 'unexhaust':{for(const m of G.map){const t=tileAt(m.id);if(!t)continue;if(a==='any'&&m.waste){delete m.waste;lg('Barren land becomes usable again.','good');return}for(const i in m.exh){const s=t.src[i]||'parrot';if((a==='any'||m.exh[i]===2)&&(a==='any'||(a==='foodsrc'?s!=='wood':s===a))){delete m.exh[i];lg('A used-up source recovers.','good');return}}}break}
  case 'exhaustAdj':for(let i=0;i<a;i++)push({f:'fn',k:'exhaustPick',scope:'adj',ctx});break;
  case 'exhaustTileAdj':push({f:'fn',k:'exhaustTile'});break;
  case 'unexhaustTile':{for(const m of G.map){for(const i in m.exh)if(m.exh[i]===3)delete m.exh[i]}break}
  case 'coverTerr':push({f:'fn',k:'coverTerr',terr:a});break;
  case 'uncoverTerr':for(const m of G.map){const t=tileAt(m.id);if(t&&m.cov===a){m.cov=false;lg(`The ${a} is usable again.`,'good');break}}break;
  case 'inaccessAdj':push({f:'fn',k:'inaccess'});break;
  case 'reaccess':for(const m of G.map){if(m.down==='ev'){m.down=false;lg('The lost tile is reachable again.','good');break}}break;
  case 'moveCamp':push({f:'fn',k:'moveCamp',forced:1});break;
  case 'restoreMove':if(G.camp.moved){G.camp.roof+=G.camp.moved.roof>G.camp.roof?1:0;G.camp.pal+=G.camp.moved.pal>G.camp.pal?1:0;lg('You rebuild some of what the move cost.','good')}break;
  case 'flushThreats':for(let i=0;i<2;i++){const k2=G.ev.threat[i];if(k2){if(SC().struck)SC().struck();G.ev.threat[i]=null;lg(`${cname(k2)} slips away: its threat happens.`,'bad');ops(CARD[k2].te,{pay:living().map(c=>c.i)})}}break;
  case 'again':if(ctx.card){const e=CARD[ctx.card].ev;ops((Array.isArray(e)?e:e.ops).filter(o=>o[0]!=='again'),ctx)}break;
  case 'book':SC().book&&SC().book(ctx);break;
  case 'pick':{const o=a.map((alt,i)=>({l:b[i],ops:alt,ctx}));ask(ctx.actor!=null&&ctx.actor>=0?ctx.actor:'team','Choose one',o,{kind:'pick'});break}
  case 'ifItem':ops(hasSign(a)?b:c2,ctx);break;
  case 'ifWeapon':ops(G.weapon>=a?b:c2,ctx);break;
  case 'spWound':if(ctx.actor!=null&&ctx.actor>=0){const c=P(ctx.actor);c.sp[a]=(c.sp[a]||0)+1;lg(`${c.nm} gets a nasty ${{head:'head',arm:'arm',belly:'belly',leg:'leg'}[a]} injury (it will come back to haunt them).`,'bad')}break;
  case 'spw':{for(const c of living())if(c.sp[a]){c.sp[a]--;ops(b,Object.assign({},ctx,{sp:c.i}))}break}
  case 'tileTok':if(ctx.pos!=null){if(G.phase==='act')(G.tokNext=G.tokNext||[]).push([ctx.pos,a]);else G.map[ctx.pos].tok[a]=1;lg(`A ${{time:'slow-going',beast:'danger',food:'+1 food'}[a]} marker goes on that tile.`)}break;
  case 'inaccessTok':for(const m of G.map)if(m.tok[a]&&m.tile!=null){makeDown(m.id,'tok');break}break;
  case 'exhaustTok':for(const m of G.map)if(m.tok[a]){const t=tileAt(m.id);if(t){t.src.forEach((s,i)=>m.exh[i]=1);if(!t.src.some(s=>s!=='wood'))m.exh[9]=1}lg('That tile is picked clean.','bad')}break;
  case 'exhaustHere':if(ctx.pos!=null&&ctx.srcI!=null){G.map[ctx.pos].exh[ctx.srcI]=1;lg('That source is used up.','bad')}break;
  case 'exhaustHereAny':if(ctx.pos!=null){if(tileAt(ctx.pos))push({f:'fn',k:'exhaustOn',p:ctx.pos,who:ctx.actor});else G.map[ctx.pos].tok.scorch=1}break;
  case 'coverTerrHere':if(ctx.pos!=null){const t=tileAt(ctx.pos);if(t){G.map[ctx.pos].cov=t.terr;lg(`The ${t.terr} on that tile can't be used for now.`,'bad')}}break;
  case 'exhaustCampFood':{const m=G.map[G.camp.pos],t=campTile();const i=t?t.src.findIndex((s,j)=>s!=='wood'&&!m.exh[j]):-1;if(i>=0){m.exh[i]=1;lg('The camp’s food source is ruined.','bad')}else for(const c of payers(ctx))wound(c,1,'no food source to lose');break}
  case 'gatherExtra':if(ctx.gres){gain(ctx.gres,1,ctx)}break;
  case 'extraBuild':push({f:'fn',k:'extraBuild',actor:ctx.actor});break;
  case 'costTok':G.cost[a]=1;lg(`Building ${a==='pal'?'the palisade':a==='weapon'?'the weapon':'the '+a} costs 1 more wood from now on.`,'bad');break;
  case 'nightOut':if(ctx.actor!=null&&ctx.actor>=0){const c0=P(ctx.actor),box=(c0.out&&c0.out.box)||{};for(const r in G.actGain||{}){const n=Math.min(G.actGain[r],G.fut[r]);G.fut[r]-=n;box[r]=(box[r]||0)+n}G.actGain={};c0.out={after:a,pos:ctx.pos!=null?ctx.pos:null,box};for(const o of G.own)if(o.fut&&o.act===ctx.act&&ctx.act!=null)o.who=c0.i;for(const t of G.futT||[])if(t.act===ctx.act)t.who=c0.i;lg(`${P(ctx.actor).nm} can't make it back and spends the night in the wild.`,'bad')}break;
  case 'keep':if(a==='m_web')(G.webs=G.webs||[]).push(ctx.actor!=null?ctx.actor:G.first);G.kept[a]=(ITEMLIKE[a]&&ITEMLIKE[a].uses)||1;lg(`Kept: ${cname(a)}.`,'good');break;
  case 'keepPawn':for(let i=0;i<(b||1);i++)G.xp.push({t:a,uses:b?1:99,src:ctx.card||'find'});lg(`An extra helper pawn for ${a==='any'?'any action':TNAME[a].toLowerCase()} actions.`,'good');break;
  case 'coverArrows':for(let i=0;i<a;i++)push({f:'fn',k:'coverArrow',left:a-i});break;
  case 'orderTiles':push({f:'fn',k:'orderTiles',left:G.tileDeck.slice(0,3),at:0});break;
  case 'peekTiles':lg(`You scout the next island tiles: ${G.tileDeck.slice(0,3).map(n=>'#'+n+' '+tileOf(n).terr).join(', ')}.`);G.peek=G.tileDeck.slice(0,3);break;
  case 'campTok':if(G.dark&&a!=='wood'){XOP.campTok(op,ctx);break}G.map[G.camp.pos].tok['c_'+a]=1;lg(`The camp tile now makes 1 more ${a}.`,'good');break;
  case 'charReroll':if(ctx.actor!=null&&ctx.actor>=0)P(ctx.actor).rr=1;break;
  case 'charRerollOff':for(const c of G.chars)c.rr=0;break;
  case 'charRerollNext':if(ctx.actor!=null&&ctx.actor>=0)P(ctx.actor).rrNext=1;break;
  case 'strangeDisease':G.night.fever=(G.night.fever||[]).concat({c:ctx.actor!=null?ctx.actor:null});lg('A fever creeps into the camp. It breaks out tonight.','bad');break;
  case 'loseDrawnTreasures':{const l=(G.futT||[]).filter(t=>t.act===ctx.act);for(const t of l){lg(`${cname(t.k)} falls through the trapdoor.`,'bad');G.mys.disc.push(t.k)}G.futT=(G.futT||[]).filter(t=>t.act!==ctx.act);break}
  case 'reshuffleSelf':break;
  case 'pileWood':SC().pileWood&&SC().pileWood(a);break;
  case 'unfog':for(let i=0;i<a;i++)push({f:'fn',k:'unfogPick',left:a-i});break;
  default:if(XOP[k])XOP[k](op,ctx);else console.error('unknown op '+k)}}
const ITEMLIKE={m_blankets:{uses:3},m_wine:{uses:1},m_herbal:{uses:1},m_rifle:{uses:1},m_amulet:{uses:1},m_tmap:{uses:1},e_surprise:{uses:1},m_web:{uses:1},m_backpack:{uses:1},m_barrel:{uses:1},m_boxes:{uses:1},m_helmet:{uses:1},m_clothes:{uses:1},m_saber:{uses:1},m_hammock:{uses:1},m_whip:{uses:1},ritualknife:{uses:1},h_viper:{uses:1}};
function passFirst(){const n=G.chars.length;let i=G.first;for(let k=0;k<n;k++){i=(i+1)%n;if(!P(i).dead&&!P(i).npc)break}G.first=i;lg(`${firstC().nm} is now the first player.`)}
function loseInv(x,deck){delete G.inv.built[x];lg(`${INVENTIONS[x].n} is lost.`,'bad');undoInv(x);if(deck&&INVENTIONS[x].kind!=='personal'){G.inv.board=G.inv.board.filter(y=>y!==x);G.inv.deck.push(x);shuffle(G.inv.deck)}}
// give up ideas: cards that are not made yet leave the workshop and go back into the pile (we choose); too few = 1 wound for each one missing
FN.discInv=fr=>{if(fr.n<1)return;const o=G.inv.board.filter(x=>!G.inv.built[x]&&INVENTIONS[x]&&INVENTIONS[x].kind!=='personal'&&!(G.inv.pending||[]).some(q=>q.k===x));
  if(!o.length){for(const c of payers(fr.ctx))wound(c,fr.n,'no idea left to give up');return}
  askMany('team',`Which tool idea do we give up?${fr.n>1?` ${fr.n} to go.`:''}`,o.map(x=>({l:INVENTIONS[x].n,d:INVENTIONS[x].x,frames:[{f:'fn',k:'discInvK',key:x},{f:'fn',k:'discInv',n:fr.n-1,ctx:fr.ctx}]})),{kind:'loseitem'})};
FN.discInvK=fr=>{G.inv.board=G.inv.board.filter(x=>x!==fr.key);G.inv.deck.push(fr.key);shuffle(G.inv.deck);lg(`We give up the idea of the ${INVENTIONS[fr.key].n}. It goes back into the pile.`,'bad')};
FN.markItem=fr=>{const o=Object.keys(G.inv.built).filter(x=>G.inv.built[x]&&INVENTIONS[x]&&!G.inv.marked[x]);if(!o.length||fr.n<1)return;ask('team','Which tool looks worn?',o.map(x=>({l:INVENTIONS[x].n,frames:[{f:'fn',k:'markItemK',key:x},{f:'fn',k:'markItem',n:fr.n-1}]})),{kind:'loseitem'})};
FN.markItemK=fr=>{G.inv.marked[fr.key]=1;lg(`${INVENTIONS[fr.key].n} looks worn.`)};
// ---------- choices of the group about people ----------
function friDet(n){if(G.hand==='crew')return;if(!G.fri||G.fri.dead||n<=0)return;G.fri.det+=n;lg(`Friday gains ${n} determination.`,'good')}
const lifeN=c=>c==='fri'?G.hand==='crew'?XCREW[G.crew.k].die-G.crew.w:FRIDAY.die-G.fri.w:CHARS[c.k].die-c.w;
function healOne(id,n){if(id==='fri'&&G.hand==='crew'||id==='crew'){const h=Math.min(n,G.crew.w);G.crew.w-=h;if(h)lg(`The ${crewN()} heals ${h} wound${h>1?'s':''}.`,'good');return}if(id==='fri'){const h=Math.min(n,G.fri.w);G.fri.w-=h;if(h)lg(`Friday heals ${h} wound${h>1?'s':''}.`,'good');return}heal(P(id),n)}
FN.healId=fr=>{for(const [id,n] of fr.l)healOne(id,n)};
// n wounds healed for one person, or 1 each for two
function healWho(n,title){const l=inCamp().filter(c=>c.w>0).map(c=>({id:c.i,nm:c.nm,w:c.w,l:lifeN(c)}));if(G.fri&&!G.fri.dead&&G.fri.w>0)l.push({id:'fri',nm:'Friday',w:G.fri.w,l:FRIDAY.die-G.fri.w});if(crewUp()&&G.crew.w>0)l.push({id:'crew',nm:'the '+crewN(),w:G.crew.w,l:XCREW[G.crew.k].die-G.crew.w});if(!l.length)return;l.sort((a,b)=>a.l-b.l);
  const o=l.map(x=>({l:`${x.nm} (${x.l} life left)`,frames:[{f:'fn',k:'healId',l:[[x.id,n]]}]}));
  if(n===2)for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)o.push({l:`1 each: ${l[i].nm} and ${l[j].nm}`,frames:[{f:'fn',k:'healId',l:[[l[i].id,1],[l[j].id,1]]}]});
  ask('team',title||`Who gets ${n} life back?`,o,{kind:'heal'})}
FN.detWho=fr=>{const l=living().filter(c=>!c.npc).sort((a,b)=>a.det-b.det);ask('team',`Who gets the determination? ${fr.left} left to give.`,l.map(c=>({l:`${c.nm} (has ${c.det})`,ops:[['det',c.i,1]]})),{kind:'heal'})};
FN.coverArrow=fr=>{const o=[];for(const c of living())for(const ar of CHARS[c.k].arrows)if(!c.cov.includes(ar)&&ar>c.w)o.push({l:`${c.nm}: the mark after ${ar} wounds`,frames:[{f:'fn',k:'coverArrowK',c:c.i,ar}],s:ar-c.w});o.sort((a,b)=>a.s-b.s);if(o.length)ask('team',`Which morale mark do we cover? ${fr.left} to go.`,o,{kind:'heal'})};
FN.coverArrowK=fr=>{P(fr.c).cov.push(fr.ar);lg(`${P(fr.c).nm}: one morale mark is covered for good.`,'good')};
FN.unfogPick=fr=>{const o=G.map.filter(m=>m.fog).sort((a,b)=>fogHarm(b.id)-fogHarm(a.id)).map(m=>({l:`Place ${m.id+1}${tileAt(m.id)?` (${tileAt(m.id).terr})`:''}`,frames:[{f:'fn',k:'unfogAt',p:m.id}],pos:m.id}));if(o.length)ask('team',`Where does the fog lift? ${fr.left} to go.`,o,{kind:'heal'})};
FN.unfogAt=fr=>{G.map[fr.p].fog=0;lg(`The fog lifts from place ${fr.p+1}.`,'good')};
FN.askLoseItem=fr=>{const built=Object.keys(G.inv.built).filter(x=>G.inv.built[x]&&INVENTIONS[x]);if(!built.length)return;ask('team','Which item is lost?',built.map(x=>({l:INVENTIONS[x].n,frames:[{f:'fn',k:'loseInvK',key:x,deck:fr.deck}]})),{kind:'loseitem'})};
FN.loseInvK=fr=>loseInv(fr.key,fr.deck);
FN.addInv=fr=>{const i=G.inv.deck.indexOf(fr.key);if(i>=0)G.inv.deck.splice(i,1);G.inv.board.push(fr.key);lg(`${INVENTIONS[fr.key].n} is added to the inventions.`,'good')};
FN.freeBuild=fr=>{completeInv(fr.key,null,true,fr.fut)};
// ---------- sources, tiles, camp moves ----------
FN.exhaustClosest=fr=>{const want=s=>fr.kind==='foodsrc'?s!=='wood':s===fr.kind;const order=MAP.map(m=>m.id).filter(p=>tileAt(p)).sort((a,b)=>dist(G.camp.pos,a)-dist(G.camp.pos,b));
  const o=[];let d0=null;for(const p of order){const d=dist(G.camp.pos,p);if(d0!=null&&d>d0)break;for(const s of srcs(p))if(want(s.s)&&!s.ex){d0=d;o.push({l:`The ${s.s==='parrot'?'bird':s.s} source at place ${p+1}`,frames:[{f:'fn',k:'exh',p,i:s.i,v:2}]})}}
  if(o.length){ask('team','Which of the nearest sources is used up?',o,{kind:'exh'});return}
  for(const c of living())wound(c,1,`no ${fr.kind==='foodsrc'?'food':fr.kind} source to lose`)};
FN.exhaustPick=fr=>{const o=[];for(const p of MAP[G.camp.pos].adj.concat([G.camp.pos])){const t=tileAt(p);if(!t||p===G.camp.pos&&fr.scope==='adj')continue;for(const s of srcs(p))if(!s.ex)o.push({l:`${s.s} at place ${p+1}`,frames:[{f:'fn',k:'exh',p,i:s.i}]})}
  if(o.length)ask('team','Which source is used up?',o,{kind:'exh'});else for(const c of payers(fr.ctx))wound(c,1,'no source near camp to lose')};
FN.exhaustOn=fr=>{const o=srcs(fr.p).filter(s=>!s.ex).map(s=>({l:s.s==='wood'?'The wood here':s.s==='fish'?'The fish here':'The birds here',frames:[{f:'fn',k:'exh',p:fr.p,i:s.i}]}));if(o.length)ask(fr.who>=0?fr.who:'team','Which source on this land is ruined?',o,{kind:'exh'})};
FN.exh=fr=>{G.map[fr.p].exh[fr.i]=fr.v||1;lg(`The ${tileAt(fr.p).src[fr.i]||'food'} source at place ${fr.p+1} is used up.`,'bad')};
FN.exhaustTile=fr=>{const o=MAP[G.camp.pos].adj.filter(p=>tileAt(p)&&tileAt(p).src.length).map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,frames:[{f:'fn',k:'exhT',p}]}));if(o.length)ask('team','Which tile loses its sources?',o,{kind:'exh'})};
FN.exhT=fr=>{tileAt(fr.p).src.forEach((s,i)=>G.map[fr.p].exh[i]=3);lg(`Every source at place ${fr.p+1} is used up.`,'bad')};
FN.coverTerr=fr=>{const o=G.map.filter(m=>tileAt(m.id)&&tileAt(m.id).terr===fr.terr&&!m.cov).map(m=>({l:`Place ${m.id+1}`,frames:[{f:'fn',k:'cov',p:m.id}]}));if(o.length)ask('team',`Which ${fr.terr} place is spoiled?`,o,{kind:'tile'})};
FN.cov=fr=>{G.map[fr.p].cov=tileAt(fr.p).terr;lg(`The ${tileAt(fr.p).terr} at place ${fr.p+1} can't be used for now.`,'bad')};
FN.inaccess=fr=>{const o=MAP[G.camp.pos].adj.filter(p=>tileAt(p)).map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,frames:[{f:'fn',k:'down',p}]}));if(o.length)ask('team','Which place becomes unreachable?',o,{kind:'tile'})};
FN.down=fr=>makeDown(fr.p,'ev');
function makeDown(p,why){const m=G.map[p];m.down=why;m.tok={};m.exh={};m.fog=0;delete m.ash;delete m.waste;m.cov=false;if(G.shortcut===p){G.shortcut=null;delete G.inv.built.shortcut}if(G.sc.crosses)G.sc.crosses=G.sc.crosses.filter(x=>x!==p);lg(`Place ${p+1} is cut off and turned face down.`,'bad');if(p===G.camp.pos){G.over={win:false,why:'The camp was cut off.'};lg('The camp itself is lost!','bad')}}
// can the camp stand on this place?
const campCan=p=>!!tileAt(p)&&!(G.firstLand===p&&trOf('pirate'))&&!(SC().campBan&&SC().campBan(p));
FN.moveCamp=fr=>{const o=MAP[G.camp.pos].adj.filter(campCan).concat(!fr.forced&&SC().moreMoves?SC().moreMoves():[]).map(p=>({l:`Move to place ${p+1} (${tileAt(p).terr}${tileAt(p).shelter?', natural shelter':''})`,frames:[{f:'fn',k:'doMove',p}]}));
  const must=!fr.forced&&SC().mustMove&&SC().mustMove();if(!fr.forced)o.push({l:'Stay where you are',d:must&&!SC().moveWhy?'The lava takes the camp at dawn and we lose.':undefined,frames:[]});
  if(!o.length){if(fr.forced){lg('There is nowhere to move the camp.','bad');for(const c of living())wound(c,1,'no place to move the camp')}return}
  ask('team',fr.forced?'The camp must move. Where to?':must?SC().moveWhy||'Lava comes to our camp at dawn. Where do we move?':'Move the camp?',o,{kind:'move'})};
FN.doMove=fr=>{const built=G.camp.shelter,from=G.camp.pos;G.camp.moved={roof:G.camp.roof,pal:G.camp.pal};
  if(SC().keepCamp&&SC().keepCamp(fr.p));else if(built){G.camp.roof=Math.ceil(G.camp.roof/2);G.camp.pal=Math.ceil(G.camp.pal/2)}else{G.camp.roof=0;G.camp.pal=0}
  // camp tokens (+1 wood/food from items) move with the camp
  const old=G.map[G.camp.pos].tok;const nt=G.map[fr.p].tok;for(const [t,inv] of [['c_wood','hatchet'],['c_food','snare'],['c_food2','corral']])if(old[t]){delete old[t];if(t!=='c_wood'&&nt.food&&!SC().manyFood){delete G.inv.built[inv];lg(`The new place already has its own extra food, so the ${INVENTIONS[inv].n} is lost.`,'bad')}else nt[t]=1}
  if(G.shortcut!=null||G.inv.built.shortcut){G.shortcut=null;delete G.inv.built.shortcut}
  if(G.home&&tileAt(fr.p).terr!==INVENTIONS[G.home].t){lg(`The ${INVENTIONS[G.home].n} stays behind.`,'bad');G.home=null}
  G.camp.pos=fr.p;lg(`The camp moves to place ${fr.p+1}. Roof ${G.camp.roof}, palisade ${G.camp.pal}.`,'big');fx('move');if(SC().moved)SC().moved(fr.p,from)};
// ---------- discovery tokens ----------
function drawDisc(ctx){if(!G.discs.length)return;const k0=G.discs.shift(),k=SC().find?SC().find(k0):k0;const o={k,fut:!!(ctx&&ctx.fut)};if(ctx&&ctx.fut&&ctx.act!=null){o.act=ctx.act;o.by=ctx.actor}G.own.push(o);lg(`Found: ${discName(k)}${ctx&&ctx.fut?' (usable after the actions)':''}.`,'good')}
function drawDiscs(n,ctx){if(SC().drawFrom&&n>0){SC().drawFrom(n+(has('mirror')?1:0),ctx);return}for(let i=0;i<n;i++)drawDisc(ctx);if(n&&has('mirror'))drawDisc(ctx)}
function discName(k){const d=DISCS[k];if(d.sc!=null)return SCENARIOS[G.scen].finds[d.sc].n;return d.n}
function discValue(k){return {larvae:3,fallentree:2,goat:2,machete:3,poison:3,thorns:3,tobacco:3,treasure:2,veggies:2,herbs:2,healherbs:3,candles:2,leaves:2}[k]||XDISC[k]&&XDISC[k].v||3}
// use a token: returns true if it had an effect
// finds that wait for their moment (find.hold): the engine offers or uses them by itself, they are never "used" while planning
const holdOf=k=>{const d=DISCS[k];return d&&d.sc!=null?SCENARIOS[G.scen].finds[d.sc].hold:null};
const heldAt=h=>G.own.findIndex(o=>!o.fut&&holdOf(o.k)===h);
function useHeld(h){const i=heldAt(h);if(i<0)return false;const o=G.own[i];lg(`Used: ${discName(o.k)}.`);const n=(o.n||SCENARIOS[G.scen].finds[DISCS[o.k].sc].n2||1)-1;if(n>0)o.n=n;else G.own.splice(i,1);return true}
function useDisc(i,auto){const o=G.own[i];if(!o||o.fut)return false;const k=o.k,d=DISCS[k];const ctx={};
  if(d.pot&&!hasSign('pot'))return false;
  const rm=()=>G.own.splice(G.own.indexOf(o),1);
  if(XDISC[k]){if(XDISC[k].why())return false;rm();XDISC[k].use();lg(`Used: ${discName(k)}.`);return true}
  switch(k){
  case 'fallentree':rm();if(SC().treeFind&&SC().treeFind())break;gain('wood',1,ctx);break;case 'larvae':rm();gain('food',2,ctx);break;
  case 'goat':if(G.weapon<1)return false;rm();gain('food',1,ctx);gain('fur',1,ctx);if(SC().hunted)SC().hunted({k:'goats',food:1},ctx);break;
  case 'healherbs':if(has('medicine'))return false;rm();completeInv('medicine',null,true);break;
  case 'herbs':rm();morale(1);break;case 'tobacco':rm();morale(1);break;
  case 'machete':rm();weapon(1);break;case 'poison':rm();weapon(2);break;
  case 'thorns':if(!hasShelter())return false;rm();roofPal('pal',1);break;
  case 'treasure':rm();push({f:'fn',k:'mystery',spec:{treasure:1,until:1},ctx:{actor:G.first},drawn:0,res:{},got:[]});break;
  case 'veggies':if(G.phase!=='night'||!inCamp().some(c=>c.w))return false;rm();healWho(2);break;
  case 'candles':rm();G.xp.push({t:'build',uses:1,src:'candles'});break;
  case 'leaves':return false;
  default:if(d.sc!=null){if(SCENARIOS[G.scen].findCost&&!SC().payFind())return false;rm();ops(SCENARIOS[G.scen].finds[d.sc].ops,{actor:G.first});break}return false}
  lg(`Used: ${discName(k)}.`);return true}
// ---------- inventions ----------
function invReq(k){const S=SCENARIOS[G.scen],I=INVENTIONS[k]||S.invs[k];return I&&(S.noTerr||S.terr&&k in S.terr)?Object.assign({},I,{t:S.noTerr?null:S.terr[k]}):I}
// a castaway's own invention: some islands give another one, or none
// anyOwn: all of them lie beside the other ideas, and everybody can make them
const isOwn=k=>!!INVENTIONS[k]&&INVENTIONS[k].kind==='personal'&&!SCENARIOS[G.scen].anyOwn&&!(SC().freeInv&&SC().freeInv(k));
const ownInv=k=>SCENARIOS[G.scen].noOwn||SCENARIOS[G.scen].anyOwn?null:(SCENARIOS[G.scen].own||{})[k]||CHARS[k].inv;
function invWhy(k,forC){const I=invReq(k);if(!I)return 'unknown';if(I.kind==='personal'&&(isOwn(k)?ownInv(I.owner)!==k:!G.inv.board.includes(k)))return 'not on this island';if(I.kind==='home')return !X('homes')||!G.camp.shelter?'needs a shelter first':G.home?'already built':!campTile()||campTile().terr!==I.t?`needs ${I.t} under our camp`:null;if(G.inv.built[k]&&!I.multi)return 'already made';const ex=explored();
  if(I.t&&!ex.has(I.t)&&!(G.dark&&G.plan.anyLand))return `needs ${I.t} explored`;for(const it of I.it||[])if(!hasSign(it))return `needs ${(INVENTIONS[it]||{}).n||it}`;
  if(isOwn(k)&&forC&&forC.k!==I.owner)return `only the ${CHARS[I.owner].n} can make it`;
  if(isOwn(k)&&!G.chars.some(c=>c.k===I.owner&&!c.dead))return 'nobody here can make it';
  return SC().invWhy&&SC().invWhy(k)||null}
function invCost(k){const I=invReq(k);return I.alt?I.alt[0]:(I.r||{})}
// defer: an item made during the Action phase goes to the future space; it works from the end of the phase (rulebook: Building)
function completeInv(k,builder,free,defer){if(G.dark&&dBuilt(k,builder))return;const I=invReq(k);if(I.t&&G.dark&&G.plan.anyLand&&!explored().has(I.t))G.plan.anyLand=0;if(I.multi){SC().built&&SC().built(k,builder);return}
  if(INVENTIONS[k]&&I.kind!=='personal'&&!G.inv.board.includes(k)){G.inv.deck=G.inv.deck.filter(x=>x!==k);G.inv.board.push(k)}
  if(I.kind==='home'){G.home=k;lg(` ${I.n}: our shelter gets better.`,'big');fx('build');return}
  G.stats.built++;lg(` ${I.n} is made${free?' (for free)':''}!`,'big');fx('build');if(defer){(G.inv.pending=G.inv.pending||[]).push({k})}else{G.inv.built[k]=1;doInv(k)}
  if(I.kind==='personal'){const w=G.chars.find(c=>c.k===I.owner);if(w&&w.sec&&XSECRETS[w.sec].own)secEnd(w,`the ${I.n} is made`)}
  if(I.kind==='personal'&&builder!=null&&builder>=0&&(isOwn(k)||P(builder).k===I.owner))gainDet(P(builder),2)}
function doInv(k){switch(k){case 'bricks':case 'fire':roofPal('pal',1);break;case 'wall':case 'moat':roofPal('pal',2);break;case 'knife':weapon(1);break;case 'bow':case 'spear':weapon(3);break;case 'sling':weapon(2);break;
  case 'glass':drawDiscs(1,{});break;case 'hourglass':morale(2);break;case 'glassspear':weapon(3);break;case 'jam':gain('pfood',3,{});break;
  case 'dam':gain('pfood',2,{});break;case 'snare':G.map[G.camp.pos].tok.c_food=1;break;case 'hatchet':G.map[G.camp.pos].tok.c_wood=1;break;
  case 'corral':push({f:'fn',k:'corralPick'});break
  case 'shortcut':push({f:'fn',k:'shortPick'});break;
  case 'mast':SC().pileWood&&SC().pileWood(3);break;default:SC().made&&SC().made(k)}}
FN.corralPick=fr=>{const o=[];for(const p of MAP[G.camp.pos].adj)for(const s of srcs(p))if(s.s==='parrot'&&!s.ex&&!s.tok)o.push({l:`The birds at place ${p+1}`,frames:[{f:'fn',k:'exh',p,i:s.i},{f:'fn',k:'corralOn'}]});if(o.length)ask('team','Which birds go into the corral?',o,{kind:'exh'});else lg('There are no birds next to camp, so the corral stays empty.','bad')};
FN.corralOn=fr=>{G.map[G.camp.pos].tok.c_food2=1};
FN.shortPick=fr=>{const o=MAP[G.camp.pos].adj.filter(p=>tileAt(p)&&tileAt(p).src.length).sort((a,b)=>tileAt(b).src.length-tileAt(a).src.length).map(p=>({l:`Place ${p+1} (${tileAt(p).terr})`,frames:[{f:'fn',k:'shortOn',p}]}));if(o.length)ask('team','Where does the shortcut lead?',o,{kind:'heal'})};
FN.shortOn=fr=>{G.shortcut=fr.p;lg(`The shortcut leads to place ${fr.p+1}.`,'good')};
function undoInv(k){switch(k){case 'glassspear':weapon(-3,true);break;case 'jam':G.res.pfood=Math.max(0,G.res.pfood-3);break;case 'dam':G.res.pfood=Math.max(0,G.res.pfood-2);break;case 'bricks':case 'fire':roofPal('pal',-1,false,true);break;case 'wall':case 'moat':roofPal('pal',-2,false,true);break;case 'knife':weapon(-1,true);break;case 'bow':case 'spear':weapon(-3,true);break;case 'sling':weapon(-2,true);break;
  case 'snare':delete G.map[G.camp.pos].tok.c_food;break;case 'hatchet':delete G.map[G.camp.pos].tok.c_wood;break;case 'corral':delete G.map[G.camp.pos].tok.c_food2;break;case 'shortcut':G.shortcut=null;break}}
// ---------- mystery cards ----------
FN.mystery=fr=>{const sp=fr.spec;if(fr.stop)return finishMys(fr);
  // a card counts as drawn only when it is of a wanted kind; the others are set aside and go back (rule book, Mystery cards)
  const want=t=>(sp.any||0)>fr.drawn||(sp[t]||0)>(fr.res[t]||0)||!!sp.one&&sp.one.includes(t)&&!fr.drawn||(t==='trap'||t==='creature')&&(sp.monOrTrap||0)>(fr.res.monOrTrap||0);
  if(fr.drawn>=(sp.until?1:sp.draw||1)||!(G.dark?MKINDS:['treasure','trap','creature']).some(want))return finishMys(fr);
  if(fr.drawn&&!sp.all&&!fr.go&&(want('trap')||want('creature'))){const f2=JSON.parse(JSON.stringify(fr));ask(fr.ctx.actor>=0?fr.ctx.actor:'team','Go on searching here?',[{l:'Draw one more card',d:'It may be a treasure, or something bad.',frames:[Object.assign({},f2,{go:1})]},{l:'Stop here',d:'We keep what we have.',frames:[Object.assign({},f2,{stop:1})]}],{kind:'mysgo'});return}
  fr.go=0;
  if(!G.mys.deck.length){G.mys.deck=shuffle(G.mys.disc);G.mys.disc=[]}if(!G.mys.deck.length)return finishMys(fr);
  if(G.dark&&fr.back&&fr.back.length>99)return finishMys(fr);const k=G.mys.deck.shift();const m=CARD[k];
  let ok=(sp.any||0)>fr.drawn||(sp[m.type]||0)>(fr.res[m.type]||0)||!!sp.one&&sp.one.includes(m.type);if(!ok&&(m.type==='trap'||m.type==='creature')&&(sp.monOrTrap||0)>(fr.res.monOrTrap||0)){ok=true;fr.res.monOrTrap=(fr.res.monOrTrap||0)+1}else if(ok)fr.res[m.type]=(fr.res[m.type]||0)+1;
  if(!ok){lg(`Mystery: ${m.n} (${m.type}) is put back.`);fr.back=(fr.back||[]).concat(k);fr.go=1;push(fr);return}
  fr.drawn++;
  beat('mystery',{card:k});lg(`Mystery: ${m.n} (${m.type==='mbeast'?'magic beast':m.type}).`,m.type==='treasure'||m.type==='spell'?'good':'bad');fx('mystery');
  if(m.type==='treasure')fr.got.push(k);
  const wA=fr.ctx.actor!=null?fr.ctx.actor:G.first;const tools=m.type==='trap'?[G.kept.m_whip&&(G.whipBy==null||G.whipBy===wA)&&['whip','m_whip'],G.kept.x_lamp&&['lamp','x_lamp']].filter(Boolean):[];
  if(tools.length){push(fr);ask(wA>=0?wA:'team',`${m.n} (${m.type}): use the ${tools.map(t=>cname(t[1])).join(' or the ')}?`,[...tools.map(t=>({l:`Use the ${cname(t[1])}`,d:'This trap then does nothing.',frames:[{f:'fn',k:'mysSkip',h:t[0],who:wA,card:k}]})),{l:'Face it',d:cap(plain0(opsText(m.ops)))||'Nothing happens now.',frames:[{f:'fn',k:'mysDo',card:k}]}],{kind:'mysskip',card:k});return}
  if(sp.torch12&&has('torches12')&&!fr.lit&&m.type!=='treasure'){push(fr);ask(wA>=0?wA:'team',`${m.n} (${m.type}): use the torches?`,[{l:'Use the torches',d:'This card then does nothing. Only once at each number.',v:-1,frames:[{f:'fn',k:'mysSkip',h:'torch12',card:k}]},{l:'Face it',d:cap(plain0(opsText(m.ops)))||'Nothing happens now.',v:-opsValue(m.ops)-2.5,frames:[{f:'fn',k:'mysDo',card:k}]}],{kind:'lesser',card:k});return}
  push(fr);const h={trap:'skipTrap',creature:'skipCreature'}[m.type],hi=h?heldAt(h):-1;
  if(hi>=0){const n=discName(G.own[hi].k);ask(fr.ctx.actor>=0?fr.ctx.actor:'team',`${m.n} (${m.type}): use the ${n}?`,[{l:`Use the ${n}`,d:'This card then does nothing.',frames:[{f:'fn',k:'mysSkip',h,card:k}]},{l:'Face it',d:cap(plain0(opsText(m.ops)))||'Nothing happens now.',frames:[{f:'fn',k:'mysDo',card:k}]}],{kind:'mysskip',card:k});return}
  FN.mysDo({card:k})};
// look at the next lands and put them back in any order: the first, then the second
FN.orderTiles=fr=>{if(fr.left.length<2)return;ask('team',fr.at?'And after that one?':'The next lands: which one comes first?',fr.left.map(n=>({l:landWords(n),frames:[{f:'fn',k:'orderPut',n,left:fr.left.filter(x=>x!==n),at:fr.at}]})),{kind:'tiles'})};
FN.orderPut=fr=>{G.tileDeck.splice(G.tileDeck.indexOf(fr.n),1);G.tileDeck.splice(fr.at,0,fr.n);push({f:'fn',k:'orderTiles',left:fr.left,at:fr.at+1})};
const landWords=n=>{const t=tileOf(n);return `${cap(t.terr)}${t.src.length?' with '+t.src.map(s=>s==='parrot'?'birds':s).join(' and '):''}${t.shelter?', a cave':''}${t.totem?', an old totem':''}`};
const plain0=t=>typeof plain==='function'?plain(t):t;
FN.mysSkip=f=>{if(f.h==='torch12'){G.stk[G.stk.length-1].lit=1;lg('Our torches keep it away.','good')}else if(f.h==='lamp'){if(--G.kept.x_lamp<1)delete G.kept.x_lamp;lg('The oil lamp shows the trap in time.','good')}else if(f.h==='whip'){G.whipBy=f.who;lg(`The ${cname('m_whip')} springs the trap from afar.`,'good')}else useHeld(f.h);G.mys.disc.push(f.card)};
// the drawn card does what it says; the search it belongs to is the frame on top of the stack
FN.mysDo=f=>{const k=f.card,m=CARD[k],fr=f.ctx1?{ctx:f.ctx1}:G.stk[G.stk.length-1];if(m.stop)fr.stop=1;const ctx=Object.assign({},fr.ctx,{card:k});
  if((m.type==='treasure'||m.type==='spell')&&ctx.fut&&G.phase==='act'){(G.futT=G.futT||[]).push({k,ctx:Object.assign({},ctx,{fut:false,act:undefined}),act:ctx.act});lg(`${m.n} comes to camp when the work is done.`);return}
  takeMys(k,ctx)};
function takeMys(k,ctx){const m=CARD[k];if(m.type==='treasure'&&SC().treasured)SC().treasured();if(m.keep)G.kept[k]=m.uses||1;else if(m.shuffle){G.ev.deck.push(k);shuffle(G.ev.deck)}else if(!m.keep)G.mys.disc.push(k);
  ops(m.ops,ctx)};
function finishMys(fr){if(fr.spec.slime){if(fr.res.creature)explain(4);else lg('No creature, no slime.')}if(fr.spec.crow&&!fr.got.length&&G.map[fr.spec.crow.p])FN.exh(fr.spec.crow);if(fr.spec.hurtT&&fr.got.length){const w=fr.ctx.actor,n=fr.got.length;if(w===-1)friWound(n);else wound(P(w>=0?w:G.first),n,'the price of the temple')}if(fr.back){G.mys.deck.push(...fr.back);shuffle(G.mys.deck)}}
// ---------- beast fights ----------
FN.fight=fr=>{if(fr.beast.mys){FN.mfight(fr);return}const b=fr.beast;const c=fr.who>=0?P(fr.who):null;   // who: a castaway, -1 Friday, -2 the whole camp (hungry animals)
  if(fr.str==null){beat('fight',{beast:b.k||null,name:b.n,str:b.str,who:fr.who,hunted:!!fr.hunted});fr.str=(b.str||0)+(fr.hunted?G.beastStr+(G.huntCurse||0):0);if(fr.hunted)G.beastStr=0;if(G.dark&&fr.hunted){fr.str+=G.hd.beast;G.hd.beast=0}G.stats.fights++;fr.boost=b.plus||0}
  const base={hunted:fr.hunted,beast:b,who:fr.who,ctx:fr.ctx,str:fr.str,boost:fr.boost};
  // temporary weapon boosts the fighter may use once the beast is known
  base.did=fr.did;const boosts=boostOpts(c,fr.who,fr.did);const short=fr.str-(G.weapon+fr.boost)-(fr.ctx&&fr.ctx.hdog?2:0);
  if(short>0&&boosts.length){ask(c?c.i:'team',`Fighting ${b.n} (strength ${fr.str}) with weapon ${G.weapon}${fr.boost?' +'+fr.boost:''}: use a boost?`,boosts.map(o=>({l:o.l,frames:[{f:'fn',k:'boost',o:o.k,fr:JSON.parse(JSON.stringify(base))}]})).concat([{l:'No boost, fight now',frames:[{f:'fn',k:'fight2',fr:base}]}]),{kind:'boost',force:1,art:b.k?'beast-'+b.k:null});return}
  push({f:'fn',k:'fight2',fr:base})};
FN.boost=f=>{const fr=f.fr;const k=f.o;const c=fr.who>=0?P(fr.who):null;const plus=DBOOST[k]?DBOOST[k].plus:k==='dart'?2:k==='hook4'?4:XBOOST[k]?XBOOST[k].plus:3;fr.boost+=plus;if(['dart','hook4','powder3','blade3'].includes(k))useHeld(k);if(XBOOST[k])xBoostUse(k,c);
  if(k==='pistol'){const it=G.items.find(i=>i.k==='pistol');if(it)it.uses--}else if(k==='rage'&&c){c.used.rage=1;c.det-=3}else if(k==='d_punch')dPay(c,k);else if(k==='h_fist'){FN.hUse0({h:'d_fist'})}else if(DBOOST[k])DBOOST[k].use();else if(k==='saber'||k==='ritualknife'){const u=c||(fr.who===-1?'fri':G.toolBy&&G.toolBy[k]>=0?P(G.toolBy[k]):inCamp().sort((x,y)=>lifeN(y)-lifeN(x))[0]);(G.toolBy=G.toolBy||{})[k]=u==='fri'?-1:u.i;wound(u,1,k==='saber'?'the cutlass bites back':'the ritual knife')}else if(k==='m_rifle'||k==='e_surprise'||k==='sc_pistol'){delete G.kept[k]}
  lg(`+${plus} weapon for this fight.`,'good');push({f:'fn',k:'fight',hunted:fr.hunted,beast:fr.beast,who:fr.who,ctx:fr.ctx,str:fr.str,boost:fr.boost,did:(fr.did||[]).concat(k)})};
function boostOpts(c,who,did){const o=[],free=k=>!(did||[]).includes(k)&&(!G.toolBy||G.toolBy[k]==null||who===-2||G.toolBy[k]===who);if(heldAt('dart')>=0)o.push({k:'dart',l:'Dart Pipe (+2, one use)'});for(const [h,n,w] of [['hook4',4],['powder3',3,'fire'],['blade3',3]])if(heldAt(h)>=0&&(!w||has(w)))o.push({k:h,l:`${discName(G.own[heldAt(h)].k)} (+${n}, one use)`});const it=G.items.find(i=>i.k==='pistol'&&i.uses>0);if(it)o.push({k:'pistol',l:`Flintlock Pistol (+3, ${it.uses} use${it.uses>1?'s':''} left)`});
  if(c&&c.k==='soldier'&&!c.used.rage&&!c.noSkills&&c.det>=3&&G.phase==='act')o.push({k:'rage',l:'Battle Rage (+3, 3 determination)'});
  if(G.kept.m_saber&&free('saber'))o.push({k:'saber',l:'Cutlass (+3, you take 1 wound)'});if(G.kept.m_rifle)o.push({k:'m_rifle',l:'Old Musket (+3, one use)'});if(G.kept.e_surprise)o.push({k:'e_surprise',l:'Hidden Blade (+3, one use)'});if(G.kept.ritualknife&&free('ritualknife'))o.push({k:'ritualknife',l:'Ritual Knife (+3, you take 1 wound)'});if(G.kept.sc_pistol)o.push({k:'sc_pistol',l:'Old Pistol (+3, one use)'});if(G.dark){if(dSkill(c,'d_punch')&&free('d_punch'))o.push({k:'d_punch',l:`Hit Hard (+3, ${dSkill(c,'d_punch').c} determination)`});if(helpFree('d_fist')&&free('h_fist'))o.push({k:'h_fist',l:'The Brawler helps (+3, costs him 1 mind)'});for(const g in DBOOST)if(DBOOST[g].ok()&&free(g))o.push({k:g,l:DBOOST[g].l()})}return o.concat(xBoosts(c))}
FN.fight2=f=>{const fr=f.fr;const b=fr.beast;const c=fr.who>=0?P(fr.who):null;const str=fr.str;const wpn=G.weapon+(fr.boost||0)+(fr.ctx&&fr.ctx.hdog?1:0);let short=Math.max(0,str-wpn);
  lg(` ${c?c.nm:fr.who===-1?handN():'The castaways'} fight${c||fr.who===-1?'s':''} ${b.n}: strength ${str} vs weapon ${wpn}.`,'big');fx('fight',fr.who);
  const helm=G.kept.m_helmet&&short>0;
  if(b.share){if(short)push({f:'fn',k:'shareW',n:short});weapon(-(b.wl||0),false,living());return}
  if(fr.who===-2){const h=helm?(G.helmBy>=0?P(G.helmBy):inCamp().sort((x,y)=>lifeN(x)-lifeN(y))[0]):null;if(h)lg('The iron helmet takes a blow.','good');for(const x of inCamp())wound(x,short-(x===h?1:0),b.n);return}
  if(helm&&fr.hunted&&(G.helmBy==null||G.helmBy===fr.who)){G.helmBy=fr.who;short--;lg('The iron helmet takes a blow.','good')}
  if(b.dbl)short*=2;if(fr.ctx&&fr.ctx.hdog&&short>0){short--;lg('The hunting dog takes the blow.','good')}
  const hit=c?[c]:['fri'];if(short)wound(hit[0],short,b.n);
  if(G.over)return;
  if(b.wl){const w=G.dark&&b.cult&&c&&G.paintOn===c.i?b.wl-1:b.wl;if(w)weapon(-w,false,hit)}
  const ck=fr.hunted&&b.k&&crewIs('oldcook')?1:0;if(b.food+ck)gain('food',b.food+ck,fr.ctx);if(b.fur+ck)gain('fur',b.fur+ck,fr.ctx);
  if(b.pal)roofPal('pal',-b.pal,false,false,hit);
  if(b.cult||b.mb)dCultEnd(b,fr.who,fr.ctx);if(b.k)beastExtra(b.k,fr.who,fr.ctx);if(fr.hunted&&b.food&&SC().hunted)SC().hunted(b,fr.ctx)};
// the line under the numbers of an animal
function beastExtra(k,who,ctx){const sp=BEAST_SP[k],c=who>=0?P(who):'fri';if(sp==='disc')drawDiscs(1,ctx);if(sp==='wound1')wound(c,1,BEAST[k].n);if(sp==='nomed2'&&!hasSign('medicine'))wound(c,2,'infected bite');
  if(sp==='shellroof'&&hasShelter())roofPal('roof',1);if(sp==='candles2')doOp(['keepPawn','build',2],{card:'m_candles'});if(sp==='lasting1')gain('pfood',1,ctx);if(sp==='alldet1')for(const x of living())loseDet(x,1);if(sp==='nomedall1'&&!has('medicine'))for(const x of living())wound(x,1,BEAST[k].n);if(sp==='treasure1')ops([['mystery',{treasure:1,draw:1}]],ctx)}
