// ---------- UI: the bazaar IS the screen. Tap a tile, tap where its people go, watch it happen. ----------
// Layout: seat chips (scores) on top, one short line, the bazaar grid + the goods row + the djinn row (the table), then the buttons.
// Everything that changes on screen is drawn from G by render(); ui2.js animates the difference between two renders.
const $=s=>document.querySelector(s);const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PCOL=['#2b2b33','#119e98','#ff4fa3','#8b5a2b','#6d7b8d'];const MCSS={vizier:'#f2c230',elder:'#f4f1ea',merchant:'#3fa34d',builder:'#2f6fd6',assassin:'#d23a2e',artisan:'#9a5bd0'};
const TSHORT={village:'Hamlet',sacred:'Shrine',oasis:'Oasis',small:'Stall',large:'Bazaar',workshop:'Workshop',exchange:'Exchange',ravine:'Ravine',lake:'Lake',city:'City'};
const TICON={village:'<img class="pic" src="media/glyph-village.webp" alt="">',sacred:'<img class="pic" src="media/glyph-sacred.webp" alt="">',oasis:'<img class="pic" src="media/glyph-oasis.webp" alt="">',small:'<img class="pic" src="media/glyph-small.webp" alt="">',large:'<img class="pic" src="media/glyph-large.webp" alt="">',workshop:'<img class="pic" src="media/glyph-workshop.webp" alt="">',exchange:'<img class="pic" src="media/glyph-exchange.webp" alt="">',ravine:'<img class="pic" src="media/tile-ravine.webp" alt="">',lake:'<img class="pic" src="media/glyph-lake.webp" alt="">',city:'<img class="pic" src="media/glyph-city.webp" alt="">'};
Object.assign(UI,{pendDj:null,pendItem:null,chz:null,mkSel:[],sellSel:[],fxSeen:0,hurry:false,pick:[],pickSeat:[],pickMk:[],pickDj:[],pickSpot:[],snap:null,autoMove:null,autoMs:1300,modal:null,moveSnap:null,moveSteps:null});
function refresh(){if(typeof jOnRefresh==='function')jOnRefresh();if(G&&!G.tut&&!G.coach&&!G.jst&&!(typeof NET!=='undefined'&&NET.on)){try{if(!G.over&&!G.pl.every(p=>!p.human))localStorage.setItem(SAVE,JSON.stringify(G));else if(G.over)localStorage.removeItem(SAVE)}catch(e){}}
  if(!G)return;playFx();try{render()}catch(e){console.error(e)}schedule();if(typeof NET!=='undefined'&&NET.on){if(isHost())netPush();netTurnCheck()}}
// the summoning moment: the brass lamp turns (24-frame strip rendered from the 3D model) and the djinn's name rises out of the smoke
function showSummon(k,tries){tries=tries||0;if(tries<12&&((typeof PLQB!=='undefined'&&PLQB)||(document.getElementById('coach')||{classList:{contains:()=>false}}).classList.contains('on'))){setTimeout(()=>showSummon(k,tries+1),700);return}const d=DJ[k];const hc=document.documentElement.classList;if(!d||!(hc.contains('sp3')||hc.contains('sk-dj')))return;let o=document.getElementById('summon');if(o)o.remove();o=document.createElement('div');o.id='summon';o.setAttribute('aria-live','polite');o.style.pointerEvents='none';   /* never blocks: the card is see-through to taps, and any tap anywhere closes it while the tap still reaches what was under it */
  const bye=()=>{document.removeEventListener('pointerdown',bye,true);o.classList.add('out');setTimeout(()=>o.remove(),300)};document.addEventListener('pointerdown',bye,true);
  o.innerHTML=`<i class="sm-smoke"></i>${hc.contains('sk-dj')?`<img class="sm-art" src="media/djinn-${k}.webp" alt="">`:'<i class="sm-lamp"></i>'}<b>${esc(d.n)}</b><span>${d.vp} points</span>`;document.body.appendChild(o);setTimeout(bye,ANIM?2200:300)}
function playFx(){for(const f of UI.fx.slice(UI.fxSeen)){if(f.t==='camel'||f.t==='build')try{claimNote(f)}catch(e){}if(f.t==='summon'&&f.h)try{showSummon(f.x)}catch(e){}   /* only your own djinn gets the big card; the rival's is told on the line */const m={pick:'pick',drop:'drop',take:'take',camel:'camel',coins:'coins',res:'take',kill:'kill',djinn:'djinn',build:'build',bid:'bid',round:'round',win:'win',thief:'kill',item:'djinn'}[f.t];if(m&&typeof sfx==='function')sfx(m)}UI.fxSeen=UI.fx.length;if(UI.fx.length>30){UI.fx.splice(0,20);UI.fxSeen=UI.fx.length}}
const online=()=>typeof NET!=='undefined'&&NET.on;
const me=()=>{if(!G)return null;const s=sideToAct();if(online()&&s!==NET.mySeat)return null;return s>=0&&P(s).human&&!(typeof jAutoNow==='function'&&jAutoNow())?P(s):null};
const mySeatP=()=>online()?(NET.mySeat>=0?P(NET.mySeat):null):null;
// online, a rival's Crafter items are face down: their points stay hidden until the end
function shownTotal(p){const s=scoreOf(p);return online()&&!G.over&&p.i!==NET.mySeat?s.total-s.items:s.total}
function human(){return G&&G.pl.some(p=>p.human)}
function viewP(){if(!G)return null;return online()?mySeatP():(me()||G.pl.find(p=>p.human)||null)}
function seatName(p){const hs=G.pl.filter(x=>x.human);const you=online()?p.i===NET.mySeat:(p.human&&hs.length===1);return you?'You':p.nm}
const words=s=>String(s).replace(/<[^>]*>/g,' ').split(/\s+/).filter(Boolean);
// ---------- what glows ----------
function qBoardTile(o){const d=o.d||{};if(o.h==='flute')return d.j;if(o.h==='scim')return d.tile;return null}
function computePick(){UI.pick=[];UI.pickSeat=[];UI.pickMk=[];UI.pickDj=[];UI.pickSpot=[];const p=me();if(!p)return;const vm=validMoves(p.i);
  if(G.q){const s=new Set();for(const o of G.q.opts){const t=qBoardTile(o);if(t!=null)s.add(t)}UI.pick=[...s];return}
  if(UI.pendDj){UI.pick=[...new Set(vm.filter(m=>m.act==='djinn'&&m.k===UI.pendDj.k&&same(m.pay,UI.pendDj.pay)&&m.t>=0).map(m=>m.t))];return}
  if(UI.pendItem){const it=UI.pendItem;const ms=vm.filter(m=>m.act==='item'&&m.k===it.k);
    if(it.k==='flute')UI.pick=[...new Set(ms.map(m=>m.t))];else if(it.k==='talisman')UI.pick=[...new Set(it.from==null?ms.map(m=>m.from):ms.filter(m=>m.from===it.from).map(m=>m.to))];return}
  if(G.phase==='bid'){UI.pickSpot=vm.filter(m=>m.act==='bid').map(m=>m.spot);return}
  if(G.step==='move'){if(!G.move)UI.pick=[...new Set(vm.filter(m=>m.act==='start').map(m=>m.tile))];else UI.pick=[...new Set(vm.filter(m=>m.act==='step').map(m=>m.tile))];return}
  if(G.step==='tribe'&&G.act.color==='assassin'){const ks=vm.filter(m=>m.act==='tribe'&&m.kill);UI.pick=[...new Set(ks.filter(m=>m.kill.tile!=null).map(m=>m.kill.tile))];UI.pickSeat=[...new Set(ks.filter(m=>m.kill.pl!=null).map(m=>m.kill.pl))];return}
  if(G.step==='tile'){const tm=vm.filter(m=>m.act==='tile');const pl=[...new Set(tm.filter(m=>m.place!=null).map(m=>m.place))];if(pl.length>1)UI.pick=pl;
    UI.pickDj=[...new Set(tm.filter(m=>m.dj).map(m=>m.dj))].concat([...new Set(tm.filter(m=>m.thief).map(m=>'t:'+m.thief))]);
    const tk=tm.filter(m=>m.take);if(tk.length){const sel=UI.mkSel;const js=new Set();for(const m of tk){if(sel.length===0||m.take.includes(sel[0])){for(const j of m.take)if(!sel.includes(j))js.add(j)}}UI.pickMk=[...js]}}}
// ---------- the one short line ----------
function qLine(q){return {claim:'Camel or tent?',item:'Keep which item?',djinn:'Pick a djinn',flute:'Pull a person over',kill:'Remove a person',thief:'Take your prize'}[q.kind]||words(q.title).slice(0,6).join(' ')}
function lineText(){if(!G)return '';if(G.over){const hs=G.pl.filter(x=>x.human);const w=G.over.win;if(hs.length===1&&w.length===1&&w[0]===hs[0].i)return 'You win!';const nm=w.map(i=>seatName(P(i))).slice(0,2).join(' & ');return `${nm} ${w.length>1?'share the win':'wins'}`}
  const s=sideToAct(),p=s>=0?P(s):null;if(!p)return '';const hp=me();
  if(!hp){const nm=seatName(p);if(online()&&p.human)return `Waiting for ${nm}`;if(G.q)return `${nm} is choosing`;if(G.phase==='bid')return `${nm} is bidding`;return `${nm} is ${{move:G.move?'moving':'choosing',tribe:'collecting',tile:'acting',sell:'finishing'}[G.step]||'playing'}`}
  {const gs=typeof gdStep==='function'?gdStep():null;if(gs&&gs.who!=='me')return 'Tap Next to go on'}
  if(G.q)return qLine(G.q);if(UI.pendDj||UI.pendItem)return 'Tap a glowing tile';
  if(G.phase==='bid'){const two=hp.markers>1;return two?'Pick 2 turns: earlier costs more':'Pick your turn: earlier costs more'}   // F2: says what bidding is for, in one plain line
  switch(G.step){
  case 'move':if(G.move&&typeof f3Mine==='function'){const f=f3Line();if(f)return f}return !G.move?(G.order.slice(0,G.turnIdx).some(k=>k.p===hp.i)?'Your second turn this round: lift a tile':scTop().length?'Ringed tiles pay most: tap one to lift':'Tap a glowing tile to lift people'):G.move.hand.length===1?'Last one: land on its colour':'Tap a glowing tile to drop one';
  case 'tribe':return {assassin:'Shadow: remove one person in reach',builder:hp.fk?'Tap Earn to take your coins':'Tap Collect to take your coins',merchant:'Tap Collect to fetch goods',vizier:'Tap Collect: Advisors join you',elder:'Tap Collect: Sages join you',artisan:'Tap Collect: Crafters join you'}[G.act.color]||'';
  case 'tile':{const t=G.board[G.act.tile];return {village:UI.pick.length>1?'Tap a glowing tile for the palace':'Tap Build here',oasis:UI.pick.length>1?'Tap a glowing tile for the palm':'Tap Plant here',sacred:'Tap a djinn to summon, or Skip',small:'Buy a good for 3',large:(UI.mkSel&&UI.mkSel.length===1?'One chosen. Pick one more good':'Pick two goods for 6'),exchange:'Buy a good for 4',workshop:'Commission an item, or Skip'}[t.k]||'Tap Skip to go on'}
  case 'sell':return 'Sell goods for coins, or End turn'}
  return ''}
// ---------- seats (the score race) ----------
function E2(e,k){return `<i class="e2" data-i="${k}">${e}</i>`}
function pip(c,n){return n?`<span class="pp" title="${esc(MPLUR[c])}"><i class="mp sm" data-c="${c}"></i>${n}</span>`:''}
function seatHtml(p){const a=sideToAct()===p.i&&!G.over;const kill=UI.pickSeat.includes(p.i);const nm=seatName(p);
  return `<div class="sch ${a?'actnow':''} ${kill?'glow':''}" data-seat="${p.i}" style="--pc:${PCOL[p.i]}" aria-label="${esc(nm)}, score ${shownTotal(p)}">
   <b class="sn">${esc(nm)}${!p.human?'<small>cpu</small>':''}</b><b class="ss"><i class="sti">★</i>${shownTotal(p)}</b>
   <span class="s2"><span class="st">${E2('<img class="pic" src="media/icon-coin.webp" alt="">','coin')}${p.coins}<em class="w"> coins</em></span><span class="st">${E2(`<img class="pic" src="media/token-camel-${p.i}.webp" alt="">`,'camel')}${p.camels}<em class="w"> camel${p.camels===1?'':'s'} left</em></span>${p.tent?`<span class="st"><img class="pic" src="media/token-tent-${p.i}.webp" alt=""></span>`:''}${(()=>{const dj=scoreOf(p).djinns;return dj?`<span class="st dje" title="Djinn points, counted at the end">${'<img class="pic" src="media/icon-djinn.webp" alt="">'}+${dj}<em class="w"> at end</em></span>`:''})()}</span>
   <span class="s3 tray">${trayHtml(p)}</span></div>`}
// the player's mat (owner, 19 Dec: "the gamer needs to remember the tokens"): every token a player holds, as its piece + a count
function trayTk(k,img,n,t,c){return n?`<span class="tk${n===1?' one':''}" data-k="${k}" title="${esc(t)}">${c?`<i class="mp" data-c="${c}"></i>`:`<img class="pic" src="media/${img}.webp" alt="">`}<b>${n}</b></span>`:''}
function trayHtml(p){const g={};for(const r of p.res)g[r]=(g[r]||0)+1;
  let h=trayTk('vizier','',p.vz,MPLUR.vizier,'vizier')+trayTk('elder','',p.el,MPLUR.elder,'elder')+(G.ex.artisans?trayTk('artisan','',p.art,MPLUR.artisan,'artisan'):'')+trayTk('fakir','good-fakir',p.fk,'Mystics');
  h+=Object.keys(g).sort().map(r=>trayTk('g-'+r,'good-'+r,g[r],RNAME[r])).join('');
  h+=trayTk('item','icon-cards',(p.items||[]).length,'Treasures');h+=trayTk('djinn','icon-djinn',p.dj.length,p.dj.map(k=>DJ[k]?DJ[k].n:k).join(', ')||'Djinns');
  return h||'<span class="tk none">empty</span>'}
function renderSeats(){const el=$('#seats');if(!el)return;const h=G.pl.map(seatHtml).join('');el.dataset.n=G.pl.length;el.innerHTML=h}
// ---------- the bazaar ----------
const PT_TRIBES=['vizier','elder','merchant','builder','assassin','artisan'];
// one pawn per tribe, its count on a badge when there are 2 or more; people in the hand stand apart, raised
function mgHtml(m,h){const n={};for(const c of m)n[c]=(n[c]||0)+1;
  return PT_TRIBES.filter(c=>n[c]).map(c=>{const each=m.length<=3,k=each?1:n[c];   // up to 3 people: every person is a pawn, no number to decode
    return `<span class="mg${h?' hg':''}" data-n="${k}" title="${n[c]} ${esc(n[c]>1?MPLUR[c]:MNAME[c])}"><i class="mp${h?' h':''}" data-c="${c}"></i>${k>1?`<b>${k}</b>`:''}</span>`.repeat(each?n[c]:1)}).join('')}
function mpHtml(c,h){return `<i class="mp${h?' h':''}" data-c="${c}"></i>`}
function tileHtml(t){const d=TILEDEF[t.k],i=t.i;
  if(t.block)return `<div class="tile blk k-${t.k}" data-tile="${i}" aria-label="${esc(d.n)}"><i class="ti">${TICON[t.k]}</i><span class="tn">${TSHORT[t.k]}</span></div>`;
  const mv=G.move,cur=!!mv&&mv.at===i,glow=UI.pick.includes(i),own=owner(t);const hand=cur?mv.hand:[];const n=t.m.length+hand.length;
  const cf=UI.cflash&&UI.cflash.i===i&&UI.cflash.until>Date.now()?UI.cflash.until-Date.now():0;
  const cls=['tile',t.blue?'blue':'red','k-'+t.k,glow?'glow':'',cur?'cur':'',own!=null?'owned':'',(t.palm||t.pal)?'hasmk':'',t.v>9?'tv2':'',cf?'cflash':''].filter(Boolean).join(' ');
  return `<div class="${cls}" data-tile="${i}" data-n="${n}" role="button" style="${own!=null?'--oc:'+PCOL[own]+';':''}${cf?'--cf:'+Math.round(cf)+'ms;':''}" aria-label="Row ${'ABCDEFG'[Math.floor(i/G.W)]} column ${['one','two','three','four','five','six','seven','eight'][i%G.W]}" aria-description="${esc(tileName(t))}">
   <i class="ti">${TICON[t.k]}</i><span class="tn">${TSHORT[t.k]}</span>${t.v?`<b class="tv">${t.v}</b>`:''}<i class="tc">${tileCoord(i)}</i>
    <div class="ms">${mgHtml(t.m)}${mgHtml(hand,1)}</div>
    ${own!=null?`<b class="ob" style="--pc:${PCOL[own]}"><i class="bm cam" data-p="${own}" title="Camel: claimed by ${esc(ownLbl(own))}"><img class="pic" src="media/${t.tent!=null?'token-tent-':'token-camel-'}${own}.webp" alt=""></i></b>`:''}${(t.palm||t.pal)?`<div class="bms" style="--pc:${own!=null?PCOL[own]:'#6b5a3a'}">${t.pal?`<b class="bm pal" title="Palace: +5 at end"><img class="pic" src="media/token-palace.webp" alt="">${t.pal>1?'<small>'+t.pal+'</small>':''}</b>`:''}${t.palm?`<b class="bm palm" title="Palm: +3 at end"><img class="pic" src="media/token-palm.webp" alt="">${t.palm>1?'<small>'+t.palm+'</small>':''}</b>`:''}</div>`:''}</div>`}
function ownLbl(i){const p=G.pl[i];return (p.nm==='You'||(p.human&&G.pl.filter(q=>q.human).length===1)?'YOU':p.nm).toUpperCase().slice(0,6)}
function renderLegend(){const el=$('#cleg');if(!el)return;const n=G.pl.map(()=>0);G.board.forEach(t=>{const o=owner(t);if(o!=null)n[o]++});el.innerHTML=G.pl.map(p=>`<span class="lc" style="--pc:${PCOL[p.i]}"><i class="bm cam"><img class="pic" src="media/token-camel-${p.i}.webp" alt=""></i><b>${esc(ownLbl(p.i))}</b> owns ${n[p.i]}</span>`).join('')+'<span class="lc ln" style="--pc:#6b5a3a"><i class="bm cam"><img class="pic" src="media/icon-camel.webp" alt=""></i>claimed</span><span class="lc ln" style="--pc:#6b5a3a"><i class="bm palm"><img class="pic" src="media/token-palm.webp" alt=""></i>palm +3</span><span class="lc ln" style="--pc:#6b5a3a"><i class="bm pal"><img class="pic" src="media/token-palace.webp" alt=""></i>palace +5</span>'}
function renderGrid(){const g=$('#grid');if(!g)return;renderLegend();g.style.setProperty('--W',G.W);g.style.setProperty('--H',G.H);g.classList.toggle('dim',UI.pick.length>0);g.innerHTML=G.board.map(tileHtml).join('')}
function renderMarket(){const el=$('#mkt');if(!el)return;const tk=G.step==='tribe'&&G.act&&G.act.color==='merchant'&&G.phase==='turn'?G.act.n:0;
  let h='<div class="mrow" aria-label="Goods market">';for(let j=0;j<9;j++){const r=G.market[j];
    h+=r?`<button class="mcard ${UI.pickMk.includes(j)?'glow':''} ${UI.mkSel.includes(j)?'sel':''} ${j<tk?'mtake':''}" data-mk="${j}" data-r="${r}" style="--gi:url(media/good-${r}.webp)" aria-label="${esc(RNAME[r])}"><span class="mi">${RICON[r]}</span><span class="mn">${esc(RNAME[r])}</span></button>`:'<span class="mcard empty"></span>'}
  h+='</div><div class="drow" aria-label="Djinns">'+G.djRow.map(k=>`<button class="dcard ${UI.pickDj.includes(k)?'glow':''}" data-dj="${k}" style="--dj:url(media/djinn-${k}.webp)" aria-label="${esc(DJ[k].n)}"><span class="dinfo" data-info="${k}" aria-label="About ${esc(DJ[k].n)}">i</span><b>${esc(DJ[k].n)}</b><span class="dv">${DJ[k].vp}</span></button>`).join('')
   +(G.ex.thieves?G.thRow.map(k=>`<button class="dcard th ${UI.pickDj.includes('t:'+k)?'glow':''}" data-th="${k}" aria-label="${esc(THIEVES[k].n)}"><i class="thi" style="--ti:url(media/thief-${k}.webp)"></i><b>${esc(THIEVES[k].n.replace(' Cutpurse',''))}</b></button>`).join(''):'')+'</div>'+(typeof ownedDjHtml==='function'?ownedDjHtml():'');
  if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}}
// ---------- buttons under the table ----------
const mvAttr=m=>esc(JSON.stringify(m));
function abtn(m,label,cls){return `<button class="ab ${cls||''}" data-mv='${mvAttr(m)}'>${label}</button>`}
function shortOpt(l){let t=String(l).replace(/\s*\(.*?\)/g,'').replace(/:.*$/,'').trim();const w=t.split(/\s+/);return w.length>6?w.slice(0,6).join(' '):t}
// only sensible bids glow: the free spots, plus a cheap spot when the computer would take it (R20: 8-12 coins on round 1 is not sensible); the dear ones stay tappable but quiet
function bidGood(hp,bm){const k=m=>m.spot+':'+(m.fk||0);const g=new Set();let adv=null;try{adv=typeof hlpAdvice==='function'?hlpAdvice():null}catch(e){}
  for(const m of bm){const pr=bidPrice(hp,m.spot,m.fk);if(pr===0||(pr<=Math.max(1,Math.floor(hp.coins*.06))&&adv&&adv.act==='bid'&&adv.spot===m.spot&&(adv.fk||0)===(m.fk||0)))g.add(k(m))}
  if(!g.size){let lo=1e9;for(const m of bm)lo=Math.min(lo,bidPrice(hp,m.spot,m.fk));bm.forEach(m=>{if(bidPrice(hp,m.spot,m.fk)===lo)g.add(k(m))})}return m=>g.has(k(m))}
function trackHtml(hp,vm){const bm=vm.filter(m=>m.act==='bid');const good=bidGood(hp,bm);
  const ord=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];const cost=c=>c?c+'':'free';
  // F2: every spot is one big button that names its place in the turn order and its price; taken spots name who took them
  return `<div class="bidt${G.track.length>7?' two':''}" aria-label="Turn order: earlier costs more">${G.track.map((t,s)=>{const b=G.bids.find(x=>x.spot===s);const mine=bm.filter(m=>m.spot===s);
    const who=b?esc(seatName(P(b.mk.p))):'';
    return `<div class="spot ${b?'taken':mine.length?'open':me()?'shut':'open'}" style="${b?'--pc:'+PCOL[b.mk.p]:''}">${b?`<img class="spk" src="media/token-camel-${b.mk.p}.webp" alt="${who}">`:mine.map(m=>{const pr=bidPrice(hp,s,m.fk);return `<button class="sp-b ${good(m)?'glow':'dear'} ${m.fk?'fkv':''}" data-mv='${mvAttr(m)}' aria-label="${ord[s]} in turn order, ${pr?pr+' coins':'free'}${m.fk?' with '+m.fk+' Mystic':''}"><small class="ord">${ord[s]}</small><b class="spc">${m.fk?`<i>−${m.fk}</i>`:''}${cost(pr)}</b></button>`}).join('')||`<small class="ord">${ord[s]}</small><span class="sp-c">${cost(t.cost)}</span>`}${b?'<i class="mk"></i>':''}</div>`}).join('')}</div>`}
function powerChips(hp,vm){const pw=[...vm.filter(m=>m.act==='djinn'),...vm.filter(m=>m.act==='item')];if(!pw.length)return '';const seen=new Set();let h='';
  for(const m of pw){if(m.act==='djinn'){const key=m.k+JSON.stringify(m.pay);if(seen.has(key))continue;seen.add(key);const pay='pay '+[m.pay.el?m.pay.el+' Sage'+(m.pay.el>1?'s':''):'',m.pay.fk?m.pay.fk+' Mystic'+(m.pay.fk>1?'s':''):''].filter(Boolean).join(' + ');
      h+=m.t>=0?`<button class="ab pw${UI.pendDj&&same(UI.pendDj,{k:m.k,pay:m.pay})?' on':''}" data-pw='${mvAttr({k:m.k,pay:m.pay})}'>${esc(DJ[m.k].n)} <small>${pay}</small></button>`:abtn(m,`${esc(DJ[m.k].n)} <small>${pay}</small>`,'pw')}
    else{const key='i'+m.k+(m.dj||'');if(seen.has(key))continue;seen.add(key);
      if(m.k==='flute'||m.k==='talisman')h+=`<button class="ab pw${UI.pendItem&&UI.pendItem.k===m.k?' on':''}" data-pi="${m.k}">${itemIc(m.k)} ${esc(ITEMS[m.k].n)}</button>`;else h+=abtn(m,`${itemIc(m.k)} ${esc(ITEMS[m.k].n)}${m.dj?' → '+esc(DJ[m.dj].n):''}`,'pw')}}
  const n=seen.size;if(n<2||UI.pendDj||UI.pendItem||(typeof gdStep==='function'&&gdStep()))return `<div class="arow pws">${h}</div>`;   // F3: two or more powers fold into one Djinns (n) drawer
  return `<div class="arow pws pwd"><button class="ab pw pwtog${UI.pwOpen?' on':''}" data-ui="pwtog" aria-expanded="${!!UI.pwOpen}">Djinns (${n}) ${UI.pwOpen?'▾':'▸'}</button>${UI.pwOpen?h:''}</div>`}
// builds the button area and sets UI.autoMove when the turn needs no decision from the player
const gdOn=()=>typeof gdStep==='function'&&!!gdStep();   // the guided game shows a button for every step, never an automatic move
function buildActs(){UI.autoMove=null;const hp=me();if(!G||G.over||!hp||UI.modal)return '';const vm=validMoves(hp.i);const by=a=>vm.filter(m=>m.act===a);let h='',main='';
  if(G.q){const q=G.q;main=q.opts.map((o,i)=>qBoardTile(o)!=null?(o.h==='noop'?'':''):abtn({act:'q',i},esc(shortOpt(o.l)),'')).join('');
    const done=q.opts.findIndex(o=>o.h==='noop');if(done>=0)main+=abtn({act:'q',i:done},'Done','go');return `<div class="arow">${main}</div>`}
  if(G.phase==='bid')return trackHtml(hp,vm);
  const pw=powerChips(hp,vm);
  switch(G.step){
  case 'move':if(G.move){const u=by('undo')[0];main=u?abtn(u,'↶ Put them back','ghost'):(UI.moveSnap&&G.move.drops.length?'<button class="ab ghost" data-ui="undodrop">↶ Undo last drop</button>':'')}break;
  case 'tribe':{const tr=by('tribe');const th=by('thief');const a=G.act;main=th.map(m=>abtn(m,`${esc(THIEVES[m.k].n.replace(' Cutpurse',''))}`,'pw')).join('');
    if(a.color==='assassin'){if(tr[0]&&tr[0].none)main+=abtn(tr[0],'No target: carry on','go')}
    else if(a.color==='builder'&&tr.length>1){const blues=AROUND(a.tile).filter(i=>G.board[i].blue&&!G.board[i].block).length;const mx=Math.max(...tr.map(m=>m.fk||0));const ek=G.turn+'|'+a.tile;if(UI.earnKey!==ek){UI.earnKey=ek;const adv=typeof HPL!=='undefined'&&HPL.m&&HPL.m.act==='tribe'&&typeof hintsOn==='function'&&hintsOn()?HPL.m.fk||0:0;UI.earnFk=adv}   // R34: one row, not a stack that squeezes the bazaar
      UI.earnFk=Math.max(0,Math.min(mx,UI.earnFk||0));const m=tr.find(x=>(x.fk||0)===UI.earnFk)||tr[0];const fk=m.fk||0;
      main+=`<button class="ab ghost ern-s" data-ui="ernm" aria-label="Spend one Mystic less"${fk?'':' disabled'}>−</button>`+abtn(m,`<b>Earn ${(a.n+fk)*blues*(G.turnFx.qirsh?2:1)}</b><small>${fk?`spend ${fk} of ${mx} Mystic`:`keep your ${mx} Mystic`}</small>`,'ern go')+`<button class="ab ghost ern-s" data-ui="ernp" aria-label="Spend one more Mystic"${fk<mx?'':' disabled'}>+</button>`}
    else if(tr[0]){const extras=vm.filter(m=>m.act!=='tribe').length;if(extras)main+=abtn(tr[0],'Collect ▶','go');else if(gdOn())main+=abtn(tr[0],'Collect ▶','go');else UI.autoMove=tr[0]}
    break}
  case 'tile':{const tm=by('tile');const t=G.board[G.act.tile];const pl=tm.filter(m=>m.place!=null);const skip=tm.find(m=>m.skip);const extras=vm.filter(m=>m.act!=='tile').length;
    if(pl.length===1&&!extras&&!gdOn())UI.autoMove=pl[0];
    else if(pl.length>1||pl.length===1){/* choose by tapping a glowing tile */ if(pl.length===1)main+=abtn(pl[0],t.k==='village'?'Build here':'Plant here','go')}
    for(const m of tm.filter(m=>m.work))main+=abtn(m,m.work==='art'?'Pay 1 Crafter':'Pay 2 ','');
    if(skip&&!pl.length){if(tm.length===1&&!extras&&!gdOn())UI.autoMove=skip;else main+=abtn(skip,'Skip','ghost')}
    break}
  case 'sell':{const kinds=[...new Set(hp.res)];UI.sellSel=UI.sellSel.filter(k=>kinds.includes(k));const end=by('end')[0];
    if(!kinds.length&&!vm.filter(m=>m.act!=='end').length&&end&&!gdOn()){UI.autoMove=end;break}
    if(UI.sellSel.length)main+=abtn({act:'sell',kinds:UI.sellSel.slice().sort()},`Sell ${UI.sellSel.length} +${sellValue(UI.sellSel.length)}`,'');
    else if(kinds.length>1)main+=abtn({act:'sell',kinds:kinds.slice().sort()},`Sell all ${kinds.length} kinds +${sellValue(kinds.length)}`,'');   // F3: one button sells one of each kind
    main+=abtn(end,'End turn ▶','go');break}}
  const f3h=G.step==='move'&&typeof f3Mine==='function'?f3ActsHtml():'';if(f3h)h+=f3h;else if(main)h+=`<div class="arow${main.indexOf('ab ern')>=0?' earn':''}">${main}</div>`;return h+pw}
function renderActs(){const el=$('#acts');if(!el)return;const h=buildActs();if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}el.classList.toggle('empty',!h)}
function renderMine(){const el=$('#mine');if(!el)return;const hp=me();let h='';
  if(G&&!G.over&&hp&&!UI.modal&&!G.q&&G.phase==='turn'&&G.step==='sell'){const kinds=[...new Set(hp.res)];UI.sellSel=UI.sellSel.filter(k=>kinds.includes(k));
    h=kinds.map(k=>`<button class="gchip ${UI.sellSel.includes(k)?'on':''}" data-sell="${k}" aria-label="${esc(RNAME[k])}">${RICON[k]}${hp.res.filter(x=>x===k).length>1?'<small>×'+hp.res.filter(x=>x===k).length+'</small>':''}</button>`).join('')}
  if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h}el.hidden=!h}
function renderLine(){const el=$('#line');if(!el)return;const t=lineText();if(el.textContent!==t)el.textContent=t;const hp=me();el.classList.toggle('mine',!!hp&&!G.over)}
function renderChrome(){const c=$('#pchip');if(c&&G){const s=sideToAct();const t=G.over?'Game over':`Round ${G.round}`+(online()?' · online':'');if(c.textContent!==t)c.textContent=t}
  const sb=$('#speedbtn');if(sb)sb.innerHTML=ICON('fast')+'<span>'+({0.5:'slow',0.9:'auto',1:'tap',3:'fast'}[UI.speed||1]||'tap')+'</span>'}
function render(){if(!G){renderModal();return}if(typeof f3Mine==='function')f3Turn();
  const prev=UI.snap&&UI.snap.seed===G.seed?UI.snap:null;if(me())UI.hurry=false;
  computePick();renderSeats();renderGrid();renderMarket();renderMine();renderActs();renderLine();renderChrome();renderPopups();renderModal();
  if(typeof fit==='function')fit();if(typeof animate==='function')animate(prev);UI.snap=snapState();if(typeof f3Mine==='function')f3After();
  autoStep();if(typeof placeChz==='function')placeChz();if(typeof placeFinger==='function')placeFinger();overCheck();if(typeof hlpAfter==='function')hlpAfter()}
function snapState(){return {seed:G.seed,tiles:G.board.map(t=>({m:t.m.slice(),hand:G.move&&G.move.at===t.i?G.move.hand.slice():[],camel:t.camel,tent:t.tent,palm:t.palm,pal:t.pal})),market:G.market.slice(),djRow:G.djRow.slice(),thRow:(G.thRow||[]).slice(),
  tot:G.pl.map(p=>shownTotal(p)),coins:G.pl.map(p=>p.coins),cur:G.cur,act:G.act?{color:G.act.color,tile:G.act.tile}:null,step:G.step,logN:G.logN}}
// steps that need no decision run by themselves after a short beat, so the player sees what happened
function autoStep(){clearTimeout(UI.autoT);UI.autoT=0;const m=UI.autoMove;UI.autoMove=null;UI.autoOn=!!m;if(!m||UI.pause)return;const key=G.logN+'|'+G.step+'|'+JSON.stringify(m);
  UI.autoT=setTimeout(()=>{UI.autoT=0;const hp=G&&!G.over&&!UI.modal?me():null;if(!hp||G.logN+'|'+G.step+'|'+JSON.stringify(m)!==key)return;if(!validMoves(hp.i).some(x=>same(x,m)))return;UI._tutIn=1;try{go(m)}finally{UI._tutIn=0}},ANIM?UI.autoMs/(UI.speed>1?UI.speed:1):0)}
function overCheck(){if(!G||!G.over||G.tut||G.coach||UI.overFor===G.seed)return;UI.overFor=G.seed;
  if(UI.camp&&typeof GXC!=='undefined'&&GXC.active&&GXC.active()){setTimeout(()=>{try{GXC.finish(G)}catch(e){console.error(e)}},ANIM?1600:0);return}
  setTimeout(()=>{if(G&&G.over&&!UI.modal){UI.modal='over';render()}},ANIM?1800:0)}
// ---------- input ----------
function pickChoose(anchor,opts){UI.chz={anchor,opts};render()}
function chzBtn(html,m,i){return {html,m}}
function onTile(i){const p=me();if(!p)return;if(UI.chz){const same=UI.chz.anchor&&UI.chz.anchor.tile===i;UI.chz=null;if(same)return render()}const vm=validMoves(p.i);const nope=()=>{if(!G.q&&!UI.pendDj&&!UI.pendItem&&!(typeof gdStep==='function'&&gdStep())&&!G.tut)return ptInfo(i);const e=document.querySelector(`[data-tile="${i}"]`);if(e){e.classList.remove('nope');void e.offsetWidth;e.classList.add('nope')}render()};
  if(G.q){const os=G.q.opts.map((o,k)=>({o,k})).filter(x=>qBoardTile(x.o)===i);if(!os.length)return nope();
    if(os.length===1)return go({act:'q',i:os[0].k});
    return pickChoose({tile:i},os.map(x=>({html:mdotHtml((x.o.d||{}).c),m:{act:'q',i:x.k}})))}
  if(UI.pendDj){const m=vm.find(m=>m.act==='djinn'&&m.k===UI.pendDj.k&&same(m.pay,UI.pendDj.pay)&&m.t===i);UI.pendDj=null;if(m)return go(m);return render()}
  if(UI.pendItem){const it=UI.pendItem;const ms=vm.filter(m=>m.act==='item'&&m.k===it.k);
    if(it.k==='flute'){const m=ms.find(m=>m.t===i);UI.pendItem=null;if(m)return go(m);return render()}
    if(it.k==='talisman'){if(it.from==null){if(ms.some(m=>m.from===i)){it.from=i;return render()}UI.pendItem=null;return render()}const m=ms.find(m=>m.from===it.from&&m.to===i);UI.pendItem=null;if(m)return go(m);return render()}}
  if(G.step==='move'&&G.move&&typeof f3Mine==='function'&&f3TileTap(i))return;   // F3: tap where the walk ends: the whole path is planned, one more tap confirms
  if(G.step==='move'){if(!G.move){const m=vm.find(m=>m.act==='start'&&m.tile===i);if(m){UI.hurry=false;return go(m)}return nope()}
    const ok=vm.filter(m=>m.act==='step'&&m.tile===i);if(!ok.length)return nope();if(ok.length===1)return go(ok[0]);
    return pickChoose({tile:i},ok.map(m=>({html:mdotHtml(m.c),m})))}
  if(G.step==='tribe'&&G.act.color==='assassin'){const ks=vm.filter(m=>m.act==='tribe'&&m.kill&&m.kill.tile===i);if(!ks.length)return nope();if(ks.length===1)return go(ks[0]);
    return pickChoose({tile:i},ks.map(m=>({html:killChip(m.kill),m})))}
  if(G.step==='tile'){const m=vm.find(m=>m.act==='tile'&&m.place===i);if(m)return go(m)}
  nope()}
function mdotHtml(c){return `<i class="mp lg" data-c="${c}"></i>`}
function killChip(k){return mdotHtml(k.c)+(k.c2?mdotHtml(k.c2):'')+`<small>${k.c2?'2 people':esc(MNAME[k.c]||'')}${k.fk?` · spend ${k.fk} Mystic${k.fk>1?'s':''} for reach`:''}</small>`}
function onSeat(i){const p=me();if(UI.chz&&UI.chz.anchor.seat===i){UI.chz=null;return render()}if(p&&UI.pickSeat.includes(i)){const ks=validMoves(p.i).filter(m=>m.act==='tribe'&&m.kill&&m.kill.pl===i);if(ks.length===1)return go(ks[0]);if(ks.length)return pickChoose({seat:i},ks.map(m=>({html:killChip(m.kill),m})))}
  UI.chz=null;GX.show('plrd');renderPopups()}
function onMarket(j){const p=me();const el=document.querySelector(`[data-mk="${j}"]`);const tm=p&&G.step==='tile'&&!G.q?validMoves(p.i).filter(m=>m.act==='tile'&&m.take):[];if(!tm.length){const r=G.market[j];return showTip(el,`<b>${RICON[r]} ${esc(RNAME[r])}</b><br>${r==='fakir'?'Adds a Mason or a step for Shadows, or stands in for a Sage. Scores nothing.':`Different goods sold together pay more: ${SETVP.slice(1,6).join(', ')} coins for 1 to 5 kinds.`}<br>Get it with Traders, or buy it at a Stall or Bazaar.`)}
  const one=tm.filter(m=>m.take.length===1&&m.take[0]===j);if(one.length)return go(one[0]);
  if(UI.mkSel.includes(j)){UI.mkSel=[];return render()}
  if(!UI.mkSel.length){if(tm.some(m=>m.take.includes(j))){UI.mkSel=[j];return render()}return}
  const a=UI.mkSel[0];const m=tm.find(m=>m.take.length===2&&m.take.includes(a)&&m.take.includes(j));UI.mkSel=[];if(m)return go(m);render()}
function onDjinn(k,th){const p=me();const ak=th?'t:'+k:k;if(UI.chz&&UI.chz.anchor.dj===ak){UI.chz=null;return render()}if(p&&G.step==='tile'&&!G.q){const tm=validMoves(p.i).filter(m=>m.act==='tile'&&(th?m.thief===k:m.dj===k));
    if(tm.length===1)return go(tm[0]);if(tm.length>1){UI.chz={anchor:{dj:ak},opts:tm.map(m=>({html:`<span class="paychip">Pay ${m.pay.el} Sage${m.pay.el>1?'s':''}${m.pay.fk?' + 1 Mystic':''}</span>`,m}))};return render()}}
  const d=DJ[k];showTip(document.querySelector(th?`[data-th="${k}"]`:`[data-dj="${k}"]`),th?`<img class="tipart" src="media/thief-${k}.webp" alt=""><b>${esc(THIEVES[k].n)}</b><br>${esc(THIEVES[k].x)}`:`<img class="tipart" src="media/djinn-${k}.webp" alt=""><b>${esc(d.n)}</b> · ${d.vp} points<br>${esc(d.x)}`)}
function go(m){if(m&&m.act==='f3plan'){UI.chz=null;return f3Plan(m.o)}UI.chz=null;UI.mkSel=[];UI.pendDj=null;UI.pendItem=null;clearTimeout(UI.autoT);if(online()&&isClient()){netSend(m);return}const s=sideToAct();const hu=s>=0&&P(s).human;const mine=!online()||s===NET.mySeat;
  if(hu&&m.act==='start'){UI.moveSnap=JSON.stringify(G);UI.moveSteps=[m]}else if(hu&&m.act==='step'&&UI.moveSteps)UI.moveSteps.push(m);else if(m.act!=='djinn'&&m.act!=='item')UI.moveSnap=null;
  if(hu&&mine&&!G.tut&&typeof fingerUsed==='function')fingerUsed(m);
  const r=performMove(m,s);if(G&&!G.move)UI.moveSnap=G.step==='move'?UI.moveSnap:null;
  if(!r.success&&mine){toast('You cannot do that now.');console.error(r.error)}}
function toast(t){const el=$('#line');if(!el)return;el.textContent=t;clearTimeout(UI.tt);UI.tt=setTimeout(()=>{if(G)renderLine()},1800)}
// iOS WebKit fires no click on plain divs (tiles, seats) unless an ancestor below document has a click listener: without this, every tile tap is dead on iPhone.
document.documentElement.addEventListener('click',()=>{});
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-tile],[data-seat],input[type=checkbox]');if(!b)return;const d=b.dataset;
  if(d.chz!=null){const c=UI.chz;if(c&&c.opts[+d.chz])go(c.opts[+d.chz].m);return}
  if(UI.chz&&!b.closest('#chz')){UI.chz=null;render();return}   // R25: while a chooser is open everything else is dimmed; a tap there just closes the chooser
  if(d.mv){const m=JSON.parse(d.mv);if(m.ui)return uiAct(m.ui);if(m.act==='sell')UI.sellSel=[];if(typeof sfx==='function')sfx('click');return go(m)}
  if(d.tile!=null)return onTile(+d.tile);
  if(d.seat!=null)return onSeat(+d.seat);
  if(d.mk!=null)return onMarket(+d.mk);
  if(d.dj)return onDjinn(d.dj,false);if(d.th)return onDjinn(d.th,true);
  if(d.sell){const i=UI.sellSel.indexOf(d.sell);if(i>=0)UI.sellSel.splice(i,1);else UI.sellSel.push(d.sell);render();return}
  if(d.pw){const w=JSON.parse(d.pw);UI.pendDj=UI.pendDj&&same(UI.pendDj,w)?null:w;UI.pendItem=null;render();return}
  if(d.pi){UI.pendItem=UI.pendItem&&UI.pendItem.k===d.pi?null:{k:d.pi};UI.pendDj=null;render();return}
  if(d.np){UI.setup.np=+d.np;render();return}if(d.seatset!=null){const i=+d.seatset;UI.setup.seats[i]=d.v||(UI.setup.seats[i]==='human'?'ai':'human');render();return}
  if(d.lv!=null){const i=+d.lv;const L=['easy','normal','hard'];UI.setup.lv[i]=d.v||L[(L.indexOf(UI.setup.lv[i])+1)%3];render();return}
  if(d.ex&&b.type==='checkbox'){UI.setup.ex[d.ex]=b.checked;return}
  if(d.ui)return uiAct(d.ui);
  switch(d.a){case 'snd':toggleSound();return;case 'mus':toggleMusic();return;case 'speed':UI.speed=UI.speed===3?.5:UI.speed===.5?1:UI.speed===.9?3:.9;render();schedule();return;case 'pause':UI.pause=!UI.pause;render();schedule();return;case 'new':if(online()){UI.modal='lobby';render();return}openStart();return}});
// a tap anywhere that is not a button, while the computer plays, hurries it along
document.addEventListener('pointerdown',e=>{if(G&&!G.over&&!me()&&!UI.modal&&!calmWaiting()&&e.target.closest&&e.target.closest('#bd')){if(UI.hurry!==2)UI.hurry=true;if(aiTimer){clearTimeout(aiTimer);aiTimer=null;setTimeout(schedule,0)}}},true);   // F3: the hurry starts now, not after the 1.5 s caption
document.addEventListener('pointerdown',e=>{const tp=document.getElementById('tip');if(tp&&!tp.hidden&&!(e.target.closest&&e.target.closest('#tip')))tp.hidden=true},true);
document.addEventListener('pointerdown',e=>{if(UI.chz&&!(e.target.closest&&e.target.closest('#chz,[data-tile],[data-seat],[data-dj],[data-th],[data-help]'))){UI.chz=null;if(G)render()}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(UI.pendDj||UI.pendItem||UI.chz)){UI.pendDj=UI.pendItem=UI.chz=null;render()}});
function uiAct(a){if(online()){if(a==='new'||a==='start'){UI.modal='lobby';render();return}if(a==='undodrop'&&isClient()){netSend({act:'undodrop'});return}if(a==='continue')return}
  switch(a){case 'start':if(tutOffer('start'))return;beginGame();return;case 'quick':if(tutOffer('quick'))return;UI.setup.seats=['human','ai','ai','ai','ai'];beginGame();return;case 'goalgo':UI.modal=null;render();schedule();return;case 'more':UI.more=!UI.more;render();return;case 'tutgo':UI.modal=null;tutStart();return;case 'tutplay':{const nx=UI.offerNext||'quick';UI.modal=null;uiAct(nx);return}case 'continue':loadSaved();return;case 'new':openStart();return;case 'story':if(typeof GXC!=='undefined'&&window.CAMPAIGN){UI.modal=null;GX.close();render();storyOpen()}return;
  case 'again':UI.modal=null;beginGame();return;case 'closeover':UI.modal=null;render();return;
  case 'f3go':f3Go();return;case 'f3x':F3.plan=null;render();return;case 'pwtog':UI.pwOpen=!UI.pwOpen;render();return;case 'ernm':UI.earnFk=Math.max(0,(UI.earnFk||0)-1);render();return;case 'ernp':UI.earnFk=(UI.earnFk||0)+1;render();return;
  case 'undodrop':{if(!UI.moveSnap||!UI.moveSteps)return;const steps=UI.moveSteps.slice(0,-1);G=JSON.parse(UI.moveSnap);UI.moveSteps=[];for(const m of steps){performMove(m,G.cur);UI.moveSteps.push(m)}if(!steps.length)UI.moveSnap=null;refresh();return}}}
function openStart(){UI.modal='start';render()}
function resetScene(){UI.camp=null;UI.snap=null;UI.chz=null;UI.pendDj=UI.pendItem=null;UI.mkSel=[];UI.sellSel=[];UI.moveSnap=null;UI.hurry=false}
function beginGame(o){o=o||{};const s=UI.setup;UI.modal=null;UI.fx.length=0;UI.fxSeen=0;resetScene();const seats=s.seats.slice(0,s.np);
  newGame({np:s.np,seats,lv:s.lv.slice(0,s.np),ex:Object.assign({},s.ex,s.np===5?{sultan:true}:{}),mode:seats.every(x=>x==='ai')?'ai':'x'});UI.modal=null;refresh()}
function loadSaved(){try{const g=JSON.parse(localStorage.getItem(SAVE));if(!g||!g.v)throw 0;G=g;UI.modal=null;resetScene();refresh()}catch(e){openStart()}}
// ---------- the computer: about 1.5 s per decision (one caption each), 0.4 s a drop; Skip or a tap on the table hurries it ----------
const modalStops=()=>UI.modal&&UI.modal!=='lobby';
let aiTimer=null;function schedule(){if(online()&&isClient())return;if(aiTimer||!G||G.over||UI.pause||modalStops()||tutHeld()||calmWaiting())return;const s=sideToAct();if(s<0||(P(s).human&&!(typeof jAutoNow==='function'&&jAutoNow())))return;
  const watch=G.pl.some(p=>p.human);const base=!watch?420:calmHold();   /* the caption of the last step stays up CALM_MS (calm.js); a tap shortens it, Skip jumps to your turn */const d=ANIM?Math.max(0,base/(UI.speed||1)*(UI.hurry===2?.05:UI.hurry?.25:1)):0;
  aiTimer=setTimeout(()=>{aiTimer=null;if(!G||G.over||modalStops()||tutHeld()||(online()&&isClient()))return;const s2=sideToAct();if(s2<0||(P(s2).human&&!(typeof jAutoNow==='function'&&jAutoNow())))return;const m=aiMove(s2);if(!m){console.error('AI has no move in '+G.phase+'/'+G.step);return}if(calmStop(m))return;go(m)},d)}
