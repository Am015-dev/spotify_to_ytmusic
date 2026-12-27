// ===================== part 1: core (state, engine adapter, events, AI adapter, turn pump) =====================
// painted art: TB_ART (data URIs made by build.py) -> blob URLs, so the many card <svg>s only carry a short link. Without blob URLs (old browsers, jsdom) the kit keeps its vector art.
const PA={};(function(){try{if(typeof TB_ART==='undefined'||/jsdom/i.test(navigator.userAgent||'')||!window.URL||!URL.createObjectURL||!window.Blob||!window.atob)return;
  for(const k in TB_ART){const p=TB_ART[k].split(','),bin=atob(p[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);PA[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}))}
  TBKit.setArt(PA)}catch(e){}})();
// The engine (TB: newGame/moves/apply/pending/stripView) is never edited. Everything the UI needs on top of it lives here.
var ANIM=1,AIDELAY=1000;
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DD=TB.DATA;
const FK={nobility:'gilded',clans:'heath',uprising:'lantern',gathering:'choir',bramble:'bramble'};
// each faction's leader portrait (owner art, media/camp-*.webp): the same faces as the Basic-card fallback in ui13.js
const TB_LEAD={gilded:'camp-halvard',heath:'camp-ysolde',lantern:'camp-rook',choir:'camp-orlen',bramble:'camp-stag'};
// each faction's painted card back (owner art): shown on that rival's face-down bid
const TB_BACK={gilded:'back-court',heath:'back-default',lantern:'back-council-seal',choir:'back-moth-wing',bramble:'back-default'};
const FIDS=['nobility','clans','uprising','gathering'];
const fk=seat=>FK[G.pl[seat].fac];
const kf=seat=>TBKit.FACTIONS[fk(seat)];
const fcol=seat=>kf(seat).main;
var G=null;
const UI={started:false,mode:'me',cfg:null,holder:0,busy:false,evq:[],card:null,pop:null,popArg:null,tip:{},seen:{},speed:1,guide:'off',
  hand:null,clashRes:{},toast:'',lastLog:0,sel:{},watchPaused:false,aiSeed:0,mapQ:Promise.resolve(),pumping:false,rs0:null,placed:[],undo:null,phone:false,land:false,sound:true,music:false,
  pace:'calm',turnLog:[],turnBase:null,replay:null};
// the rival's moves: 'calm' (default) and 'tap' play at x1, 'fast' at x2; the choice is kept on this device
try{const pc=localStorage.getItem('tb_pace');if(pc==='fast'||pc==='tap'||pc==='calm')UI.pace=pc}catch(e){}
UI.speed=UI.pace==='fast'?2:1;
function setPace(p){UI.pace=p;UI.speed=p==='fast'?2:1;try{localStorage.setItem('tb_pace',p)}catch(e){}}
var setSeed=n=>{UI.aiSeed=n},setAiSeed=n=>{UI.aiSeed=n};
// ---------------------------------------------------------------- tiny helpers
const wait=ms=>new Promise(r=>setTimeout(r,ANIM?ms:0));
const sgn=(n)=>n>0?'+'+n:''+n;
const REG=DD.RNAMES,LOCN=DD.LOCS.map(l=>l[1]);
const LOC_TYPE=['castle','forest','village','stones','abbey','mine'];
const LOCID=DD.LOCIDS;
const LK=l=>typeof G!=='undefined'&&G&&G.map?G.map[l]:l;   // Night Map: which Location stands on place l (names, art, texts); LOCID stays the place
const regOfLoc=l=>l>>1;
const humans=()=>G?G.pl.filter(p=>!p.ai).map(p=>p.seat):[];
const isHuman=s=>!!G&&!G.pl[s].ai;
const hotSeat=()=>!NET.on&&(UI.mode==='hot'||(UI.mode==='me'&&humans().length>1));
function viewSeat(){if(!G)return -1;if(NET.on)return NET.mySeat;const hs=humans();if(!hs.length)return -1;if(hs.length===1)return hs[0];return UI.holder}
const vs=viewSeat;
const nameOf=s=>G.pl[s].name;
const tname=s=>G.pl[s].ai?(G.pl[s].name):(NET.on?(s===vs()?'You':G.pl[s].name):hotSeat()||humans().length>1?G.pl[s].name:'You');
const ordinal=n=>['first','second','third','fourth'][n]||n+'th';
// ---------------------------------------------------------------- card specs for TBKit
const ARCH_TYPE={ruse:'ploy',trader:'trade',agent:'ploy',follower:'unit',cavalry:'unit',war_machine:'unit',captain:'unit',champion:'unit',heir:'unit'};
const ARCH_LBL={ruse:'Ruse',trader:'Trader',agent:'Agent',follower:'Follower',cavalry:'Cavalry',war_machine:'War machine',captain:'Captain',champion:'Champion',heir:'Heir',scheme:'Scheme'};
const TRAIT_N={inv:'Invulnerable',res:'Resilient',path:'Pathfinder'};
const TRAIT_T={inv:'cannot be Eliminated',res:'if Eliminated, goes to Discard, not the Lost Pile',path:'a Journey sends it to Discard, not the Lost Pile'};
const CMD_N={ambush:'Ambush',retreat:'Retreat',flank:'Flank',rally:'Rally',deploy:'Deploy',deadly:'Deadly',ambret:'Ambush or Retreat'};
const SUIT_N={relics:'Purse',secrets:'Veil',oaths:'Bond'};
const SUIT_ART={relics:['tribute','merchant','chalice','feast'],secrets:['tome','key','oath','vigil'],oaths:['blade','banner','crown','oath']};
const SUIT_TYPE={relics:'trade',secrets:'rite',oaths:'edict'};
function cinfo(id){return TB.cardInfo(G,id)}
function cardSpec(id,opt){opt=opt||{};
  if(id<0)return {faceDown:true,faction:FK[G.pl[-id-1].fac]};
  const i=cinfo(id),P=G.pl[i.owner],f=FK[P.fac];
  const ar=i.archetype||(i.kind==='hq'?'':'ruse');if(id%100>20&&id%100<50&&G.al&&G.al[id]){const a=G.al[id],nf=a.c!=null?'sky':a.b!=null?'bramble':FK[a.f];const bt=[];if(i.votes)bt.push(i.votes+' vote'+(i.votes>1?'s':''));if(i.lore)bt.push(i.lore+' lore');const k=a.c!=null?'c_crew_'+a.c:a.b!=null?'c_bramble_'+i.name.toLowerCase().replace(/ /g,'_'):'c_'+nf+'_'+a.k;
    return {faction:nf,title:i.name,value:i.strength,cost:null,type:ARCH_TYPE[ar]||'unit',typeLabel:(ARCH_LBL[ar]||'Card')+' · Ally',art:k,img:k,text:((i.traits||[]).map(t=>TRAIT_N[t]||t).join(', ')+((i.traits||[]).length?'. ':'')+(i.commands||[]).map(c=>c[0].toUpperCase()+c.slice(1)).join(', ')+((i.commands||[]).length?'. ':'')+i.text).trim(),tag:bt.join(' · ')||undefined}}
  if(id%100===20)return {faction:f,title:i.name,value:13,cost:null,type:'unit',typeLabel:'Creature',art:'c_beast_'+f,img:'c_beast_'+f,text:i.text};const brm=!!G.sim&&G.sim.s===i.owner,bk=id%100,bc=brm&&bk<50?TB.SOLO.CARDS[bk]:null;   // the Bramble (solo): its cards and bid seeds
  const art=brm?'c_bramble_'+(bk>=50?'seed_'+(bk-50):i.name.toLowerCase().replace(/ /g,'_')):'c_'+f+'_'+id%100;   // every card has its own drawing (kit.js); equal Bramble cards share one
  const tr=(i.traits||[]).map(t=>TRAIT_N[t]||t);
  const txt=((tr.length?tr.join(', ')+'. ':'')+(i.text||'')).trim();
  const bits=[];if(i.votes)bits.push(i.votes+' vote'+(i.votes>1?'s':''));if(i.lore)bits.push(i.lore+' lore');
  const spec={faction:f,title:brm&&bk>=50?'Bid seed':i.name,value:i.kind==='hq'?null:i.strength,cost:i.cost>0?i.cost:null,type:i.kind==='hq'?'relic':(ARCH_TYPE[ar]||'unit'),typeLabel:i.kind==='hq'?'HQ':(ARCH_LBL[ar]||'Card'),art,img:art,text:txt||'No special ability.',tag:bc?['','Twig','Leaf','Bloom'][bc.tier]:(bits.join(' · ')||undefined)};
  if(brm&&bk>=50)spec.num='No. '+(bk-50);
  return spec}
function kcSpec(n){const k=TB.kingdomInfo(n),arts=n>51?['c_kc_'+n]:SUIT_ART[k.suit]||['banner'];
  return {faction:'neutral',title:k.name,value:null,cost:null,type:SUIT_TYPE[k.suit]||'omen',typeLabel:SUIT_N[k.suit]+' · Kingdom',art:arts[n%arts.length],img:'kc'+String(n).padStart(2,'0'),text:k.text,num:'No. '+n}}
function cardEl(id,w){return TBKit.card(cardSpec(id),w)}
// the words printed on a hand card: its role and its power in one or two words; cardLine = the full one-line effect (tap/hold for the whole text)
const ROLE_S={ruse:'Ruse',trader:'Trader',agent:'Agent',follower:'Follower',cavalry:'Cavalry',war_machine:'Engine',captain:'Captain',champion:'Champion',heir:'Heir',scheme:'Scheme'};
const CMD_S={ambush:'Ambush',retreat:'Retreat',flank:'Flank',rally:'Rally',deploy:'Deploy',deadly:'Deadly',ambret:'Ambush'};
const CMD_L={ambush:'Day: Ambush, adds a face-down card from your hand to this fight',retreat:'Day: Retreat, sends your cards here back to your hand (Herald and Supporters back to your board)',flank:'Day: Flank, moves this card to another region that has not fought yet',rally:'Autumn: Rally, returns your Active cards to hand',deploy:'Autumn: Deploy, puts this card from your hand face-up next to a region',deadly:'Night: Deadly, removes every rival card in this fight before Strength is counted',ambret:'Day: Ambush or Retreat, adds a face-down card from your hand to this fight, or sends your cards here back to your hand'};
function cardWords(id){const i=cinfo(id);const c=(i.commands||[])[0];return {role:i.kind==='hq'?'HQ':(ROLE_S[i.archetype]||'Card'),fx:c?(CMD_S[c]||c):(i.traits||[]).includes('inv')?'Safe':'Strength'}}
// name plus role, so the pop-up and status line match the hand card ("Bog Chieftain (Captain)"); HQ cards keep the bare name
function cardTitle(i){const role=i.kind==='hq'?null:ROLE_S[i.archetype];return role&&!i.name.includes(role)?i.name+' ('+role+')':i.name}
// one line per command, built from THIS card's own parameters (cmp: self / x, fx: drawbacks)
function cmdLine(n,P,i){P=P||{};const fx=i.fx||[];
  if(n==='rally')return P.self?'Autumn: Rally, returns this card to your hand':'Autumn: Rally, returns up to '+(P.x||1)+' of your Active cards to your hand';
  if(n==='deploy'){const x=P.x||1;return 'Autumn: Deploy, puts this card from your hand face-up next to a region; it stays '+x+' more Winter'+(x>1?'s':'')}
  if(n==='deadly')return CMD_L.deadly+(fx.includes('agentDrawback')?' (but a rival Active Follower Eliminates this card)':'');
  return CMD_L[n]||null}
function cardLineI(i){const cp=i.cmp||{};const L=(i.commands||[]).map(n=>cmdLine(n,cp[n],i)).filter(Boolean);
  const extra=(i.kind!=='basic'&&i.kind!=='heir'&&i.text)?i.text:'';
  if(L.length)return L.join('. ')+'.'+(extra?' '+extra:'');
  if(extra)return extra;
  if((i.traits||[]).includes('inv'))return 'Cannot be Eliminated. Fights with its Strength.';return 'No power: fights with its Strength.'}
function cardLine(id){return cardLineI(cinfo(id))}
// one short whole sentence for the hand-card line (never cut); cardLine stays the full text
const SAY_N={'Salt Chancellor':"Steal with it: the occupier counts 0.",'Reed Herald':"Steal with it: the occupier counts 0.",'Guild Firebrand':"Steal with it: the occupier counts 0.",'Synod Inquisitor':"Steal with it: the occupier counts 0.",'Shifting Bench':'In Autumn, it moves to another Council.','Salt Exchange':'Your cards without Votes count 1 Vote.','Ferry Network':'Your Traders can change region by day.','Stilt Village':'Your lost cards go to Discard instead.','Blast Charge':'At night, it removes rival Heirs and Captains.','Secret Foundry':'You can hold one more Kingdom Card.','Guild Ledger':'Each road card you take adds 1 Vote.','Keeper of Seals':'In Autumn, it seals a Council for 1 Vote.','Relic Theft':'By day, it burns a lost card for its powers.','Vow of Smallness':'Here the lowest total above 0 wins.','Hidden Cloister':'Spend a seal to give a card Ambush.'};
const SAY_C={ambush:'By day, it adds a hidden card to this fight.',retreat:'By day, it takes your cards here back to hand.',ambret:'By day, add a hidden card or take yours back.',flank:'By day, it moves to a region still to fight.',deploy:'In Autumn, place it face-up beside a region.',deadly:'At night, it removes every rival card here.'};
function cardSay(id){const i=cinfo(id);if(Object.prototype.hasOwnProperty.call(SAY_N,i.name))return SAY_N[i.name];
  const c=taught('cmd')?(i.commands||[])[0]:undefined;const P=(i.cmp||{})[c]||{};
  if(c==='rally'){if(P.self)return 'In Autumn, it comes back to your hand.';const N=P.x||1;return N===1?'In Autumn, take back one of your cards.':'In Autumn, take back up to '+N+' of your cards.'}
  if(c&&Object.prototype.hasOwnProperty.call(SAY_C,c))return SAY_C[c];
  if((i.traits||[]).includes('inv'))return 'Nothing can remove it. It fights with its Strength.';
  return 'No power. It fights with its Strength.'}
function cardBand(id){const w=cardWords(id);return '<span class="hcb" aria-hidden="true"><b>'+esc(w.role)+'</b><i>'+esc(w.fx)+'</i></span>'}
function kcEl(n,w){return TBKit.card(kcSpec(n),w)}
// plain-words detail of a faction card (HTML), used by the enlarged card pop-up
function cardDetail(id){const i=cinfo(id);const ar=ARCH_LBL[i.archetype]||'';const out=[];const g=t=>typeof gloss==='function'?gloss(t):esc(t);
  const stat=[];if(i.kind!=='hq')stat.push('<b>Strength '+i.strength+'</b>');if(ar)stat.push(g(ar));if(i.kind==='hq')stat.push(g('HQ: a permanent power'));if(i.cost)stat.push('costs '+i.cost+' '+g('Lore'));
  out.push('<p class="cd-stat">'+stat.join(' · ')+'</p>');
  out.push('<p class="cd-tx">'+(i.text?g(i.text):'No special power: it fights with its Strength.')+'</p>');   // the plain effect first
  const kw=[];for(const t of i.traits||[])kw.push('<b>'+g(TRAIT_N[t]||t)+'</b>: '+esc(TRAIT_T[t]||''));
  if(i.votes)kw.push('<b>'+i.votes+' '+g(i.votes>1?'votes':'vote')+'</b>: counts in a '+g('Council')+' when you Govern with it');
  if(i.lore)kw.push('<b>'+i.lore+' '+g('Lore')+'</b>: what a '+g('Journey')+' with it gives you');
  if(kw.length)out.push('<ul class="cd-kw">'+kw.map(x=>'<li>'+x+'</li>').join('')+'</ul>');
  if(i.tokens)out.push('<p class="cd-tr">Carries '+i.tokens+' Influence token'+(i.tokens>1?'s':'')+': stays on the map '+i.tokens+' more Winter'+(i.tokens>1?'s':'')+'.</p>');
  return out.join('')}
// ---------------------------------------------------------------- engine event capture (wrappers around engine agenda handlers; silent if the engine changes)
const EV={cur:null};
function snapInf(){return G.pl.map(p=>p.inf)}
function logSince(n){return G.log.filter(e=>e.i>n)}
function pushEv(e){e.at=G?G.logN+.5:0;if(G&&e.round==null)e.round=Math.max(1,G.round);UI.evq.push(e);if(typeof netEvent==='function')netEvent(e)}
function hookEngine(){const I=TB.internal;if(!I||!I.AG||I.__hooked)return;I.__hooked=1;const AG=I.AG,PK=I.PICKH;
  const wrap=(h,before,after)=>{const o=AG[h];if(!o)return;AG[h]=function(d){const mine=(()=>{const g=TB.internal.G;if(!G)G=g;return g===G})();try{mine&&before&&before(d)}catch(e){console.warn('hook',h,e.message)}const r=o.call(this,d);try{mine&&after&&after(d)}catch(e){console.warn('hook',h,e.message)}return r}};
  const flush=()=>{if(EV.cur&&EV.cur.t==='clash'&&EV.cur.tot){const c=EV.cur;c.logs=logSince(c.log0).map(e=>e.t);c.inf1=snapInf();pushEv(c)}EV.cur=null};
  wrap('roundStart',()=>{flush()},()=>{UI.rs0=snapInf();UI.rsInfl=JSON.parse(JSON.stringify(G.infl||[]));UI.rsLog=G.logN;UI.clashRes={};UI.rsReg={};UI.placed=[]});
  wrap(I.AG.bidOrder?'bidOrder':'bidReveal',null,()=>{pushEv({t:'bids',round:G.round,bids:G.pl.map(p=>({seat:p.seat,id:p.bid,str:G.bstr[p.seat]})).filter(b=>b.id!=null),order:G.order.slice()})});
  wrap('clashReveal',()=>{if(EV.cur&&EV.cur.tot)flush()},()=>{const c=G.clash;if(!c)return;if(!EV.cur)EV.cur={t:'clash',r:c.r,idx:G.cord.indexOf(c.r),rounds:0,log0:G.logN-c.parts.length,inf0:snapInf()};
    EV.cur.n=c.n;EV.cur.cards={};for(const s of c.parts)EV.cur.cards[s]=(c.cards[s]||[]).slice();EV.cur.supp={};for(const s of c.parts)EV.cur.supp[s]=G.pl[s].supp.r[c.r];EV.cur.parts=c.parts.slice();EV.cur.tot=null});
  wrap('clashTally',null,()=>{const c=G.clash;if(!c||!EV.cur)return;EV.cur.tot=Object.assign({},c.tot);EV.cur.winner=c.winner;EV.cur.tied=c.tied?c.tied.slice():null;UI.rsReg=UI.rsReg||{};UI.rsReg[c.r]={w:c.winner,tot:Object.assign({},c.tot),parts:c.parts.slice()};
    EV.cur.cardsF={};for(const s in EV.cur.cards)EV.cur.cardsF[s]=EV.cur.cards[s].slice();
    const ci=G.clash.cards;for(const s in ci)EV.cur.cardsF[s]=ci[s].slice();
    EV.cur.str={};for(const s in EV.cur.cardsF)EV.cur.str[s]=EV.cur.cardsF[s].map(id=>cinfo(id).strength);
    EV.cur.brk=c.brk?JSON.parse(JSON.stringify(c.brk)):null;EV.cur.elims=logSince(EV.cur.log0).filter(e=>e.m&&(e.m.k==='elim'||e.m.k==='inv')).map(e=>({t:e.t,k:e.m.k,ids:e.m.ids.slice(),by:(e.m.by||[]).slice(),why:e.m.why}));
    EV.cur.dead={};for(const e of EV.cur.elims)if(e.k==='elim')for(const id of e.ids){const o=(id/100)|0;(EV.cur.dead[o]=EV.cur.dead[o]||[]).push(id)}
    flush()});  // the result card comes right after the tally, before the winner is asked to claim a location
  wrap('regionDone',()=>{flush()});
  wrap('cleanup',null,()=>{if(UI.rs0){const why=G.pl.map((p,s)=>{const a=(UI.rsInfl||[])[s]||{},b=(G.infl||[])[s]||{},o=[];for(const k in b){const d=b[k]-(a[k]||0);if(d)o.push([k,d])}for(const k in a)if(!(k in b)&&a[k])o.push([k,-a[k]]);return o.sort((x,y)=>y[1]-x[1])});
    pushEv({t:'summary',round:G.round,rounds:G.rounds,regs:JSON.parse(JSON.stringify(UI.rsReg||{})),inf0:UI.rs0,inf1:snapInf(),why,order:G.order.slice(),warns:logSince(UI.rsLog||0).filter(e=>e.c==='warn'&&!(e.m&&e.m.k==='elim')).map(e=>e.t),winter:logSince(UI.rsLog||0).filter(e=>e.m&&(e.m.k==='supp'||e.m.k==='rm'&&e.m.why==='Winter')).map(e=>e.t),big:[],last:G.round>=G.rounds})}});
  if(PK&&PK.bidRes){const o=PK.bidRes;PK.bidRes=function(seat,opt,d){const r=o.call(this,seat,opt,d);try{UI.toast=G.log.length?G.log[G.log.length-1].t:''}catch(e){}return r}}}
// ---------------------------------------------------------------- AI adapter (the engine author's TB.ai when present, else a modest fallback)
function legal(seat){return TB.moves(G,seat)}  // on a client this runs on its own stripped copy (same list as the host's, net-strip-test.js)
function aiLevel(seat){const l=G.pl[seat].ai||'normal';return UI.cfg&&UI.cfg.guided&&!NET.on&&GUIDED.lastNormal&&G.round>=G.rounds&&l==='easy'?'normal':l}  // the guided Court plays Easy while you learn, then Normal in the last round
function rndAI(){UI.aiSeed=(UI.aiSeed*1664525+1013904223)>>>0;return UI.aiSeed/4294967296}
function pickR(a){return a[Math.floor(rndAI()*a.length)]}
function fallbackPick(seat,mv){const q=G.q,k=q.kind;
  if(k==='bid'){const hs=mv.map(m=>[m,cinfo(m.id).strength]).sort((a,b)=>b[1]-a[1]);return hs[Math.min(2,hs.length-1)][0]}
  if(k==='bidRes'){const t=mv.filter(m=>m.t==='take');return t.length?pickR(t):mv.find(m=>m.t==='return')||mv[0]}
  if(k==='herald'){const w={3:3,0:2,1:2,2:2,4:1,5:1};return mv.slice().sort((a,b)=>(w[b.loc]||1)-(w[a.loc]||1)+(rndAI()-.5))[0]}
  if(k==='place'){const s=mv.map(m=>[m,cinfo(m.id).strength+rndAI()*3]).sort((a,b)=>b[1]-a[1]);return s[Math.floor(s.length/2)][0]}
  if(q.t==='menu'){const d=mv.find(m=>m.t==='done');const acts=mv.filter(m=>m.t==='act'&&m.a!=='supp');return acts.length&&rndAI()<.3?pickR(acts):(d||mv[0])}
  if(q.t==='sel'){const dn=mv.find(m=>m.t==='seldone');const its=mv.filter(m=>m.t==='sel');if(dn&&(!its.length||rndAI()<.5))return dn;return pickR(its.length?its:mv)}
  if(k==='location')return mv.slice().sort((a,b)=>DD.LOCS[LK(b.loc)][2]-DD.LOCS[LK(a.loc)][2])[0];
  const ns=mv.filter(m=>!m.skip&&!m.pass&&m.k!=='skip'&&m.k!=='pass');return pickR(ns.length&&rndAI()<.8?ns:mv)}
function aiChoose(seat,level){const mv=legal(seat);if(!mv.length)return null;if(mv.length===1)return mv[0];
  const A=TB.AI||TB.ai;level=level||aiLevel(seat);
  try{if(A){let r=null;
      if(typeof A.choose==='function')r=UI.camp?TBJ.choose(G,seat,level):A.choose(G,seat,level);else if(typeof A.pick==='function')r=A.pick(G,seat,level);else if(typeof A.move==='function')r=A.move(G,seat,level);else if(typeof A.best==='function')r=A.best(G,seat,level);
      if(r&&typeof r==='object'&&r.k!=null){const m=mv.find(x=>x.k===r.k);if(m)return m}
      else if(typeof r==='string'){const m=mv.find(x=>x.k===r);if(m)return m}}}
  catch(e){console.warn('ai failed, fallback',e.message)}
  return fallbackPick(seat,mv)}
// "recommended": what the Hard computer would play for the human, from the human's own information only
// a hint thinks as well as the best rival at the table, no better: always following it is an even game, not a win
function suggest(seat){if(!G||!G.q||!G.q.seats.includes(seat))return null;if(isClient()){const k=NET.rk;return k!=null?(legal(seat).find(m=>m.k===k)||null):null}try{return aiChoose(seat,ANIM&&!(UI.cfg&&UI.cfg.guided)&&G.pl.some(p=>p.ai==='hard')?'hard':'normal')}catch(e){return null}}
// ---------------------------------------------------------------- game start / save / load
function mkSeats(cfg){const n=cfg.np,seats=[];const fac=FIDS.slice();
  const mine=cfg.faction&&fac.includes(cfg.faction)?cfg.faction:null;
  const rest=fac.filter(f=>f!==mine);
  for(let i=0;i<n;i++){const f=(i===0&&mine)?mine:(rest.shift()||fac[i%4]);seats.push({faction:f,human:false,level:'normal'})}
  return seats}
function newGame(mode,o){o=o||{};mode=mode||'me';UI.camp=o.camp||null;UI.campDone=false;
  const cfg={mode:mode==='ai'?'watch':mode,np:o.np||(mode==='guided'?2:3),length:o.length||(mode==='guided'?'short':'standard'),faction:o.faction||'nobility',levels:o.levels||[],seed:o.seed,humanSeats:o.humanSeats,guide:o.guide,sim:o.sim};
  if(mode==='tutorial'){cfg.mode='me';cfg.guided=true;cfg.tutorial=true;cfg.guide='off';cfg.levels=['easy','easy'];cfg.np=2;cfg.length='tutorial';cfg.faction=GUIDED.faction;cfg.seed=GUIDED.seed;o.seatFactions=[GUIDED.faction,GUIDED.rival];UI.aiSeed=GUIDED.ai}
  if(mode==='guided'){cfg.mode='me';cfg.guided=true;cfg.guide='full';cfg.levels=['easy','easy'];cfg.np=2;cfg.length='short';cfg.faction=GUIDED.faction;cfg.seed=GUIDED.seed;o.seatFactions=[GUIDED.faction,GUIDED.rival];UI.aiSeed=GUIDED.ai}
  // the first game: one real game against an easy rival; each round puts one more extra on the table (ui8.js EXTRAS)
  if(mode==='first'){cfg.mode='me';cfg.first=1;cfg.guide='off';cfg.levels=['easy','easy'];cfg.np=2;cfg.length='standard';cfg.faction=GUIDED.faction;cfg.seed=GUIDED.seed;o.seatFactions=[GUIDED.faction,GUIDED.rival];UI.aiSeed=GUIDED.ai;try{if(!localStorage.getItem('tb_first'))localStorage.setItem('tb_first','on')}catch(e){}}
  if(o.extras)cfg.extras=o.extras;
  const seats=mkSeats(cfg);
  const hn=cfg.mode==='hot'?(cfg.humanSeats||seats.map((_,i)=>i)):cfg.mode==='watch'?[]:[0];
  seats.forEach((s,i)=>{s.human=hn.includes(i);s.level=cfg.levels[i]||cfg.levels[0]||'easy'});
  if(o.seatFactions)o.seatFactions.forEach((f,i)=>{if(seats[i])seats[i].faction=f});
  const cnt={};const pl=seats.map((s,i)=>{const base=DD.FSHORT[s.faction];
    return {faction:s.faction,name:s.human&&(cfg.mode==='hot'||hn.length>1)?'Player '+(i+1)+' ('+DD.FSHORT[s.faction].replace('Salt Crown','Crown').replace('Ember Guild','Guild').replace('Hollow Synod','Synod')+')':base,ai:s.human?null:s.level}});
  cfg.seats=seats;UI.cfg=cfg;UI.mode=cfg.mode;UI.guide=cfg.guide||(UI.guide||'off');
  hookEngine();
  G=null;const g=TB.newGame({players:pl,length:cfg.length,advanced:!!o.advanced,seed:cfg.seed!=null?cfg.seed:(o.seed!=null?o.seed:undefined),order:o.order,sim:o.sim,x:o.x});
  G=g;if(G.x)cfg.x=o.x;if(G.sim){cfg.sim=o.sim||{};seats.push({faction:'bramble',human:false,level:'bramble'})}if(UI.camp&&typeof campApply==='function')campApply(UI.camp);resetUI();UI.coachDone={};UI.started=true;UI.holder=hn[0]!=null?hn[0]:0;
  UI.rs0=snapInf();UI.rsLog=0;
  try{localStorage.setItem('tb_played','1')}catch(e){}saveGame();hideStart();afterStart();return G}
function resetUI(){UI.rush=0;UI._hid='';UI.evq=[];UI.card=null;UI.pop=null;UI.popArg=null;UI.busy=false;UI.tip={};UI.seen={};UI.clashRes={};UI.placed=[];UI.sel={};UI.toast='';UI.lastLog=G?G.logN:0;UI.nowT=null;UI.moreOpen=false;UI.watchPaused=false;UI.passed=null;UI.lastShown=null;UI.mapReset=true;UI.replay=null;turnMark()}
function saveGame(){try{if(UI.replay||NET.on||!G||G.over||!UI.cfg||UI.camp||UI.cfg.tutorial)return;localStorage.setItem('tb_save',JSON.stringify({v:1,G,cfg:UI.cfg,holder:UI.holder,guide:UI.guide,ai:UI.aiSeed,coach:UI.coachDone||{},tip:UI.tip,t:Date.now()}))}catch(e){}}
function loadSave(){try{const s=localStorage.getItem('tb_save');return s?JSON.parse(s):null}catch(e){return null}}
function clearSave(){try{localStorage.removeItem('tb_save')}catch(e){}}
function resumeGame(sv){hookEngine();G=sv.G;UI.cfg=sv.cfg;UI.mode=sv.cfg.mode;UI.holder=sv.holder||0;UI.guide=sv.guide||'off';UI.aiSeed=sv.ai||1;resetUI();UI.coachDone=sv.coach||{};UI.tip=sv.tip||{};UI.started=true;UI.rs0=snapInf();UI.rsInfl=JSON.parse(JSON.stringify(G.infl||[]));UI.rsLog=G.logN;return G}
// ---------------------------------------------------------------- applying moves
function doMove(mv){if(!G||!G.q)return false;const was=G.round,l0=G.logN;
  const res=TB.apply(G,mv);
  if(!res.ok){console.warn('move rejected',res.err,mv&&mv.k);UI.err=res.err;if(res.exc)console.error('ENGINE '+res.err);return false}
  UI.lastRes=res;UI.nMoves=(UI.nMoves||0)+1;if(typeof snd==='function')snd(mv,res);
  saveGame();return true}
// ---------------------------------------------------------------- the pump: events -> end -> AI moves -> human decision (one thing at a time)
function pendingSeats(){return G&&G.q?G.q.seats.slice():[]}
function whoActs(){ // returns {ai:[seats], hum:[seats]}
  const ps=pendingSeats();return {ai:ps.filter(s=>G.pl[s].ai),hum:ps.filter(s=>!G.pl[s].ai)}}
var _pumpT=0;
function pump(){clearTimeout(_pumpT);_pumpT=0;if(!G||!UI.started)return;if(UI.replay){replayNext();return}
  if(NET.on)return netPump();
  if(window.GXR&&GXR.isOpen())return;              // rivals wait while the rules book is open
  if(UI.pumping)return;UI.pumping=true;
  try{
    for(let guard=0;guard<4000;guard++){
      if(UI.card){renderAll();return}                       // a card (event, pass screen, coach) is waiting for Continue
      if(UI.evq.length&&(vs()>=0||UI.mode==='watch')){const ev=UI.evq.shift();if(UI.rush&&ev.t==='news'&&!ev.big&&!ev.keep)continue;if(shouldShowEvent(ev)){showEvent(ev);renderAll();return}continue}
      if(UI.evq.length){UI.evq.length=0}
      if(G.over){showOver();renderAll();return}
      if(!G.q){renderAll();return}
      const w=whoActs();
      if(w.ai.length){ // AI answers (simultaneous hidden decisions are collected in any order)
        if(w.hum.length){aiStep(w);continue}   // hidden choices made together with yours are taken first, then told in one caption: your cards never wake up before it
        if(AIDELAY>0&&ANIM&&!UI.rush){renderAll();if(UI.mode==='watch'&&UI.watchPaused)return;_pumpT=setTimeout(()=>{aiStep(w);pump()},AIDELAY*(UI.mode==='watch'?1:.15)/UI.speed/(UI.cfg&&UI.cfg.tutorial?3:1));return}
        aiStep(w);continue}
      // only humans are pending: a skip-all ends here, at your own decision
      UI.rush=0;
      const h=pickHumanSeat(w.hum);
      if(h==null){renderAll();return}               // pass-the-device card up
      if(typeof maybeTip==='function'&&maybeTip()){renderAll();return}
      if(typeof autoSkip==='function'&&autoSkip(h))continue;                 // a season with nothing to use is skipped for you
      renderAll();return}
  }finally{UI.pumping=false}}
// the cards rivals hide at the regions get one caption, once every rival has chosen (a hidden bid just lies on his plate)
function hiddenNote(k,w){if(!ANIM||UI.rush||k!=='place'||!G.q||G.q.kind!==k||whoActs().ai.length||!whoActs().hum.length)return;const key=k+G.round;if(UI._hid===key)return;UI._hid=key;UI.hand=null;
  const n=G.pl.filter(p=>p.ai).length,s=w.ai[0],who=n>1?'Rivals':sideName(s);UI.evq.push({t:'news',s:n>1?null:s,lab:'Rivals',text:who+(n>1?' hide':' hides')+' a card in each region.',k:'',keep:true,m:null})}
function aiStep(w){const s=w.ai[0],k0=G.q&&G.q.kind;const mv=aiChoose(s);if(!mv){console.warn('AI has no move',s,G.q&&G.q.kind);G.q=null;return}
  if(!doMove(mv)){const alt=legal(s);if(alt.length)doMove(alt[0])}hiddenNote(k0,w)}
function pickHumanSeat(hum){
  if(!hotSeat())return hum[0];
  if(hum.includes(UI.holder)&&UI.passed===UI.holder)return UI.holder;
  // pass the device to the next human who has a decision
  const nxt=hum.includes(UI.holder)?UI.holder:hum[0];
  UI.passDelay=null;UI.card={kind:'pass',seat:nxt};UI.passed=null;return null}
function afterHumanMove(){UI.passed=hotSeat()?UI.passed:null;pump()}
function humanMove(k){if(typeof hideGloss==='function')hideGloss();if(NET.on)return netHumanMove(k);const s=viewSeatForQ();if(s==null)return false;const mv=legal(s).find(m=>m.k===k);if(!mv)return false;
  if(UI.replay)return false;const ok=doMove(mv);if(ok){if(!UI._tutIn)turnMark();UI.sel={};UI.hand=null;UI.sheetOpen=false;UI.ord=[];closePop(true);if(hotSeat()){ // pass on once this seat has nothing more to decide
      const still=G.q&&G.q.seats.includes(s);if(!still)UI.passed=null}
    pump()}return ok}
function viewSeatForQ(){if(!G||!G.q)return null;if(NET.on){const m=NET.mySeat;return m>=0&&G.q.seats.includes(m)&&!G.pl[m].ai?m:null}const hum=G.q.seats.filter(s=>!G.pl[s].ai);if(!hum.length)return null;if(!hotSeat())return hum[0];return hum.includes(UI.holder)&&UI.passed===UI.holder?UI.holder:null}
