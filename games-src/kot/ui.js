// W467: card effect text in short lines (a clause per line, never over 12 words), for the readable-text rule
function cx(t){const w=s=>s.split(/\s+/).filter(Boolean).length;const parts=String(t).split(/(?<=[.;:,])\s+/);const out=[];
  for(const p of parts){const l=out.length-1;if(l>=0&&w(out[l])+w(p)<=12)out[l]+=' '+p;else out.push(p)}
  return out.map(p=>{if(w(p)<=12)return `<span class="cl">${esc(p)}</span>`;const ws=p.split(/\s+/),h=Math.ceil(ws.length/2);return `<span class="cl">${esc(ws.slice(0,h).join(' '))}</span><span class="cl">${esc(ws.slice(h).join(' '))}</span>`}).join(' ')}
// ---------- panel ----------
function humanTurn(){return G&&!G.winner&&isHuman(G.active)&&(!NET.on||G.active===NET.mySeat)}
function uiAct(ds){if(isClient()){netSend(ds);return}gameAct(ds,NET.on?NET.mySeat:undefined)}
const STEPS=['Roll','Resolve','City','Buy','End'];
function stepBar(){const s=G.step||1;return `<div class="steps">${STEPS.map((t,k)=>`<span class="st ${k+1<s?'done':''} ${k+1===s?'on':''}"><b>${k+1}</b>${t}</span>`).join('')}</div>`}
const CHIP={K:'PERMANENT',D:'ONE-SHOT',C:'SAVE FOR LATER',U:'COSTUME'};
function chipOf(C){return `<span class="chip c${C.t}">${CHIP[C.t]||'CARD'}</span>`}
function whyNot(p,id){const b=base(id);if(curseOn('k_library')&&scarab()!==p.i)return 'Only the Brass Beetle holder can buy';if(b==='m_free'&&p.mb>0)return 'Only with no  left';if(b==='m_mirac'&&p.hp>3)return 'Only at 3 ♥ or less';if(b==='m_treas'&&!G.disc.some(x=>CARDS[base(x)].t==='C'))return 'Needs a SAVE FOR LATER card in the discard pile';const c=costOf(p,id);return p.en<c?`Need ${c} ⚡`:''}
function buyLabel(p,k){return canBuy(p,k)?'Buy':whyNot(p,G.market[k])}
/* a card that wins the game if p buys it now (stars are counted at the end of the turn, the last one standing at once); only said when nothing a rival holds could stop it */
const WINSTARS={kiosk:1,train:2,tower:3,skydive:2,refinery:2,needle:4,reactor:2,gf_park:4,or_super:5,or_ice:1,jetsq:5,militia:2},WINHITS={flame:[2],refinery:[3],carpet:[3,3],jetsq:[0,4],militia:[0,2]};
function winCard(p){if(G.phase!=='buy'||G.winner)return -1;const saves=t=>/lose|knocked out|hearts/i.test(t);
  return G.market.findIndex((id,k)=>{if(!canBuy(p,k))return false;const b=base(id);if(CARDS[b].t!=='D')return false;const h=WINHITS[b]||[],self=b==='carpet'?3:h[1]||0;
    if(p.hp-self<=(p.tok.poison||0))return false;const riv=others(p);
    if(h[0]&&riv.every(q=>q.hp<=h[0]&&!q.cards.some(c=>saves(CARDS[base(c)].x))&&![...(q.evo||[]),...(q.hand||[])].some(e=>saves(evoText(e)))))return true;
    return !!WINSTARS[b]&&p.vp+WINSTARS[b]+has(p,'news')>=winAt(p)})}
function suggestCard(p){const w=winCard(p);if(w>=0)return w;let best=-1,bv=-0.5;G.market.forEach((id,k)=>{if(!canBuy(p,k))return;const v=cardValue(p,id);if(v>bv){bv=v;best=k}});return best}
function renderPanel(){
  const pt=document.getElementById('ptop'),pa=document.getElementById('pacts'),pm=document.getElementById('pmsg');const di=document.getElementById('dice'),ro=document.getElementById('rolls'),pv=document.getElementById('preview');
  storyScan();checkTips();
  document.getElementById('banner').innerHTML=G?UI.banner:'';renderNews();renderAdvice();renderTour();
  if(!G){pt.innerHTML='';pa.innerHTML='';pm.innerHTML='';di.innerHTML='';ro.innerHTML='';pv.innerHTML='';document.getElementById('buymini').classList.add('hidden');document.getElementById('youbox').classList.add('hidden');document.getElementById('docktitle').textContent='Crown City Smash';return}
  const p=cur();let who=esc(mname(p)),head='',msg='',acts='',topTip='';
  const btn=(a,l,dis,sm,cls)=>`<button class="btn ${cls||''}" data-act="${a}" ${dis?'disabled':''}>${l}${sm?`<small>${sm}</small>`:''}</button>`;
  const me=G.mode==='solo'?G.pl.find(q=>q.human):null;
  if(G.winner){const wq=G.winner==='draw'?null:G.pl[+String(G.winner).slice(1)-1];who=wq?esc(mname(wq))+' wins!':'Nobody wins';msg=esc(G.winText);acts=btn('again','Play again','','','primary')}
  else if(!humanTurn()){
    head=G.step===1?`Step 1 · ${esc(mname(p))} is rolling`:G.step<=3?`Step 2 · ${esc(mname(p))} resolves its dice`:`Step 4 · ${esc(mname(p))} is shopping`;
    msg=G.step===1?'Watch which dice it keeps (they turn yellow).':G.step===4?'It may buy power cards or play evolutions.':'';if(G.bug&&P(G.bug.by))msg+=`<div class="tip bug"> ${esc(mname(P(G.bug.by)))} stole ${esc(mname(P(G.bug.v)))}'s roll with a Brainjack token. ${esc(mname(P(G.bug.v)))} rolls again afterwards.</div>`;
    if(me){msg+=`<div class="tip">You are <b>${esc(mname(me))}</b>. Nothing to do now. A pop-up asks if you can ${mbOn()&&me.mb?'Brainjack or ':''}yield.</div>`}}
  else if(G.phase==='roll'){const nk=G.dice.filter(d=>!d.k).length;
    head='Step 1 · Roll the dice';
    msg=!(UI.coach>=0)&&((UI.myTurns||0)<=2||!UI.hadTurn)?`<ol class="how"><li>Tap the dice you want to <b>keep</b> (here, or right in the city). They turn yellow.${UI.hints?' A <span class="bdash">blue dashed outline</span> marks our suggestion.':''}</li><li>Press <b>Roll</b> to throw the others again (${G.rolls} left).</li><li>Happy with the result? Press <b>SMASH!</b>.</li></ol>`:'';
    msg+=`<div class="tip">You are in <b>${where(p.i)}</b>. ${inCity(p.i)?'Your claws hit everyone outside. Hearts do nothing here.':G.city===-1?'Downtown is empty: you move in for +1 ★.':`Your claws hit whoever is in the city (${esc(mname(P(G.city)))} ).`}</div>`;
    acts=btn('reroll',`<span class="bl">Roll ${nk} ${nk===1?'die':'dice'}</span>`,G.rolls<=0||!nk,G.rolls<=0?'no rerolls left':`${G.rolls} left`,G.rolls>0&&nk?'primary':'')+btn('resolve','Resolve dice','','go to step 2',G.rolls<=0||!nk?'primary':'');
  }else if(G.phase==='buy'){const sg=suggestCard(p);
    head=`Step 4 · Buy power cards (optional)${G.bug?' · borrowed turn':''}`;
    topTip=G.bug?`<div class="tip bug"> <b>Borrowed turn:</b> you used ${esc(mname(P(G.bug.v)))}'s dice, now you may shop. Then ${esc(mname(P(G.bug.v)))} rolls again, and your own turn still comes.</div>`:'';msg=`You have <b>${p.en} energy ⚡</b>. Cards you can afford have a yellow <b>Buy</b> button.${sg>=0?`<div class="tip"> Suggestion: <b>${esc(CARDS[base(G.market[sg])].n)}</b>.</div>`:'<div class="tip">Nothing great to buy? Save your energy and press <b>End turn</b>.</div>'}`;
    acts=btn('end',G.bug?'Finish borrowed turn':'End turn','',G.bug?`${esc(mname(P(G.bug.v)))} then rolls again`:'next monster goes','primary')+btn('sweep','New cards (2 ⚡)',p.en<2,p.en<2?'you need 2 ⚡':'throw these 3 away, deal 3 fresh').replace('<button ','<button title="Throw these 3 cards away and deal 3 fresh ones (2 ⚡)" ')}
  if(humanTurn()){
    actionsFor(p).forEach(a=>acts+=btn(a.a,esc(a.l),a.dis,esc(a.sm),a.cls))}
  if(NET.on&&!G.winner){const w=isHost()?(UI.choice&&UI.choice.who!==undefined?UI.choice.who:-1):(NET.pw===undefined?-1:NET.pw);
    if(w>=0&&w!==NET.mySeat&&G.pl[w])msg+=`<div class="tip">⏳ Waiting for <b>${esc(pname(G.pl[w])||mname(G.pl[w]))}</b> (${esc(mname(G.pl[w]))}) to decide…</div>`;
    if(!humanTurn()&&G.pl[G.active].human&&G.active!==NET.mySeat)msg+=`<div class="small muted">It's ${esc(pname(G.pl[G.active])||'another player')}'s turn.</div>`;
    acts+=`<div class="emotes">${EMOTES.map(e=>`<button class="btn mini" data-emo="${e}" aria-label="send ${e}">${e}</button>`).join('')}</div>`}
  pt.innerHTML=`${G.winner?'':stepBar()}<div class="who" style="color:${MONS[p.m].c};-webkit-text-stroke:1.2px #1a1320">${who}${humanTurn()?' · your turn':''}</div>${head?`<div class="head">${head}</div>`:''}${topTip}`;
  pa.innerHTML=acts;pm.innerHTML=msg;
  document.getElementById('docktitle').textContent=G.winner?(()=>{const q=G.winner==='draw'?null:G.pl[+String(G.winner).slice(1)-1];return q?mname(q)+' wins!':'Nobody wins'})():`R${G.turn} · ${humanTurn()?'Your turn':mname(p)} · ${STEPS[(G.step||1)-1]} · ${GOAL()}★ wins`;
  document.getElementById('dicewrap').classList.toggle('off',G.phase==='buy'||!G.dice.length&&G.phase!=='roll');
  const canClick=humanTurn()&&G.phase==='roll';
  const spin=UI.rollAnim!==G.rollId&&ANIM;UI.rollAnim=G.rollId;
  const sug=canClick&&UI.hints&&G.rolls>0?suggestMask(p):null;
  di.innerHTML=G.dice.map((d,k)=>`<button class="die ${d.k?'kept':''} ${d.x?'extra':''} ${d.t?'sp-'+d.t:''} ${d.md||d.fz?'lock':''} ${sug&&sug[k]&&!d.k?'sugg':''} ${spin&&!d.k?'spin':''}" title="${fname(d.f)}${d.t==='b'?' (rampage die)':d.t==='f'?' (Omen Die)':''}${d.md?' (madness: cannot be rerolled)':d.fz?' (frozen)':''}" data-die="${k}" ${canClick?'':'disabled'} aria-label="Die ${k+1}: ${fname(d.f)}${d.k?' (kept)':''}">${faceSVG(d.f)}</button>`).join('')||'<span class="muted small">No dice rolled yet.</span>';
  ro.innerHTML=G.phase==='roll'?`Rolls left: ${Array.from({length:Math.max(G.rolls,rerollsOf(p))},(_,k)=>`<span class="pip ${k<G.rolls?'':'used'}"></span>`).join('')}`:'<span class="muted small">Dice resolved.</span>';
  pv.innerHTML=G.phase==='roll'&&G.dice.length?`<b>${humanTurn()?'If you smash now':'These dice give'}:</b> ${esc(scoreDice(p,G.dice).text)}.${humanTurn()?pairNote(G.dice):''}`:'';
  const buyPh=humanTurn()&&G.phase==="buy";const sg=buyPh?suggestCard(p):-1;
  document.getElementById('market').innerHTML=G.market.map((id,k)=>{const C=CARDS[base(id)],c=costOf(p,id),ok=canBuy(p,k);return `<div class="pn-sale ${k===sg?'sugg':''}">${cardPic(id,'pn-pic')||`<span class="pn-pic">${cardIcon(id)}</span>`}<h3>${esc(C.n)}</h3><p class="k"><span class="pn-cost" aria-label="costs ${c} energy">${pnIcon('E')}${c}</span><span>${PN_KIND[C.t]||'Card'}${C.kw?', '+esc(C.kw):''}</span></p><p>${esc(C.x)}</p>${buyPh?`<button class="pb ${ok?'go':''}" data-card="${k}" ${ok?'':'disabled'}>${esc(buyLabel(p,k))}</button>`:''}</div>`}).join('')+`<p class="pn-note"><i class="cc-back" aria-hidden="true"></i>${G.deck.length} cards are left in the deck. How each kind works: Rules, Power cards.</p>`;
  renderBuyMini(p,buyPh,sg);
  const who2=me||p;
  const tk=who2.tok||{};const list=[...who2.cards.map(id=>{const C=CARDS[base(id)],b=base(id);return pnCard(id,C.n,[PN_KIND[C.t]+(C.kw?', '+C.kw:''),b==='smoke'?tk.smoke+' puffs left':'',b==='cell'?tk.cell+' energy on it':'',b==='mimic'&&tk.mim&&inPlay(tk.mim.id)?copyNote(tk.mim):'',b==='w_flux'&&tk.flx&&inPlay(tk.flx.id)?copyNote(tk.flx):''].filter(Boolean).join(' · '),C.x)}),
    ...who2.evo.map(e=>pnCard(e,evoName(e),[evoKind(e)+(EVO[e].t==='G'?` from ${mname(ownerOf(e)||who2)}`:' evolution, in play'),e===76?(tk.larder||0)+' energy on it':'',e===18&&tk.icy?'copies '+evoName(tk.icy.e):'',e===24?tk.adapt+' tokens':''].filter(Boolean).join(' · '),evoText(e))),
    ...(who2===me||!me||G.mode==='hot'||G.mode==='ai'?who2.hand.map((e,k)=>pnCard(e,evoName(e),evoKind(e)+' evolution, in your hand'+(EVO[e].kw?', '+EVO[e].kw:''),evoText(e),who2===me?offBtn(me,'evo:'+k,'Play it now',evoUsable(me,k)):'')):[])];
  const info=(on,h,t,x)=>{if(on)list.unshift(`<div class="pn-card info"><div><b>${esc(h)}</b><p>${esc(t)}</p>${x||''}</div></div>`)};
  info(tk.shrink,`Shrink tokens: ${tk.shrink}`,'You roll 1 die fewer for each. A heart die outside the city can remove one.');
  info(tk.poison,`Poison tokens: ${tk.poison}`,'You lose 1 heart for each at the end of your turn. A heart die outside the city can remove one.');
  boxInfo(who2,me,info);
  if(G.frz&&G.frz.t===who2.i)info(1,evoName(11),`From ${mname(P(G.frz.o))}${G.tf&&G.tf.void&&G.active===who2.i?`: your ${fname(G.tf.void)} faces do nothing this turn.`:'.'}`);
  if(exOn('curse'))info(1,`Curse: ${CURSES[G.curse].n}`,`${CURSES[G.curse].x} Ankh: ${CURSES[G.curse].a} Snake: ${CURSES[G.curse].s} Brass Beetle: ${scarab()>=0?mname(P(scarab())):'nobody'}.`);
  if(exOn('tower'))info(1,`The Spire: ${G.tower.map((o,l)=>`level ${l+1} ${o<0?'free':mname(P(o))}`).join(', ')}`,'In the city already, resolve four 1s to climb one level. Level 3 wins.');
  if(exOn('wick'))info(1,`Menace: ${who2.wk} of 10`,'You take a tile at 3, 6 and 10.');
  info(exOn('bers')&&who2.tok.berserk,'Rampage','You roll the rampage die. Gaining a heart calms you down.');
  if(exOn('cult'))info(1,`Cultists: ${who2.cult}`,'Four of a kind gains one. Spend one at any time for a heart or an energy, or for a reroll in your turn.',who2===me&&me.cult?offBtn(me,'cult:h','Use one: 1 heart',me.hp<maxhp(me))+offBtn(me,'cult:e','Use one: 1 energy',true):'');
  if(mbOn())info(1,`Brainjack tokens: ${who2.mb}`,'When another monster finishes rolling, spend one to use its dice as yours. It then rolls again.');
  document.getElementById('mine').innerHTML=list.length?list.join(''):'<p class="pn-none">No cards yet. Buy them with energy after you use your dice.</p>';
  const dm=document.getElementById('dr-mine');if(dm)dm.querySelector('h2').textContent=me?'Your cards':`Cards of ${mname(who2)}`;
  const yb=document.getElementById('youbox');yb.classList.remove('hidden');
  yb.innerHTML=`<b class="t" style="color:#fff7dd;border-bottom:3px solid ${MONS[who2.m].c}">${esc(mname(who2))}</b> ${me?'(you)':''} <b>♥${who2.hp} ★${who2.vp} ⚡${who2.en}${mbOn()?' '+who2.mb:''}</b>${exIcons(who2)} · ${who2.cards.length} card${who2.cards.length===1?'':'s'}${who2.evo.length||who2.hand.length?` ·  ${who2.evo.length} in play, ${who2.hand.length} in hand`:''}<button class="btn" data-gx="dr-mine"> Details</button>`;
  if(GX.open==='dr-log')document.getElementById('log').innerHTML=logHTML();
}
function renderBuyMini(p,buyPh,sg){const el=document.getElementById('buymini');
  if(!G||G.winner||G.phase!=='buy'||!G.market.length){el.classList.add('hidden');el.innerHTML='';return}el.classList.remove('hidden');
  el.innerHTML=`<h3>Cards for sale <button class="btn" data-gx="dr-market">🃏 Full view</button></h3>`+G.market.map((id,k)=>{const C=CARDS[base(id)];const c=costOf(p,id);
    return `<div class="bm ${C.t} ${k===sg?'sugg':''}"><span class="cost">${c}</span><span class="nm">${esc(C.n)} ${chipOf(C)}${C.kw?`<i>${esc(C.kw)}</i>`:''}</span>${buyPh?`<button class="btn ${canBuy(p,k)?'primary':''}" data-card="${k}" ${canBuy(p,k)?'':'disabled'} aria-label="Buy ${esc(C.n)}">${esc(buyLabel(p,k))}</button>`:'<span></span>'}<p>${cx(C.x)}</p></div>`}).join('')}
/* in the turn of another monster: a button on my own card or token (the book: cards without a moment of their own can be played at any time) */
const offBtn=(p,a,l,ok)=>p&&p.human&&!humanTurn()&&!G.winner&&!UI.choice&&!UI.busy&&['roll','buy'].includes(G.phase)&&ok?`<button type="button" class="pb go" data-act="off:${a}">${esc(l)}</button>`:'';
const evoKind=e=>({P:'Permanent',T:'Temporary',G:'Gift'})[EVO[e].t];
const copyNote=c=>'copies '+CN(c.id)+(base(c.id)==='smoke'?`, ${c.n} puffs left`:base(c.id)==='cell'?`, ${c.n} energy on it`:'');
/* the pieces of the later boxes that lie in front of a monster */
function boxInfo(q,me,info){const t=q.tok||{};
  info(t.mad,`Madness tokens: ${t.mad}`,'For each, one die is thrown and set aside at the start of your roll. A heart die outside the city can remove one.');
  if(exOn('mask'))info(1,`Masks: ${q.mk||0}`,`${q.mk>1?`${q.mk-1} more than the one it wears: worth ${maskStars(q)} of its stars.`:'Every mask beyond the one it wears is worth 2 stars.'}${(q===me||!me)&&CHAL[q.ch]?' '+chText(q):''}`);
  if(q.form)info(1,q.form==='a'?'Form: on all fours':'Form: upright',q.form==='a'?'Once a turn it may reroll one die more. It cannot buy cards.':'It buys cards as usual. Before buying it may pay 1 energy to drop to all fours.');
  if(t.toy)info(1,`Kept for later: ${CN(t.toy)}`,`${CARDS[base(t.toy)].x} It costs ${costOf(q,t.toy)} energy, and only this monster can buy it.`);
  if(G.beau&&G.beau.h===q.i)info(1,'The Darling',G.beau.o===q.i?'1 extra die. A monster that wounds you takes it.':`It belongs to ${mname(P(G.beau.o))}. Whoever wounds you takes it.`);
  if(G.ice&&G.ice.o!==q.i)info(1,'Frozen die',`One of your dice shows ${fname(G.ice.f)} until the next turn of ${mname(P(G.ice.o))}.`);
  if(G.stomp>=0&&G.stomp!==q.i)info(1,'The ground quakes',`You roll 1 die fewer until the next turn of ${mname(P(G.stomp))}.`);
  const pal=palOf(q.i);if(pal>=0)info(1,'Sidekicks',`${mname(q)} and ${mname(P(pal))} win together. If the partner falls, the sidekick falls too.`)}
// every monster's details (popup); the plates on the board show the short version
function monDetail(p){const k=p.i,me=(G.mode==='solo'&&p.human)||(NET.on&&k===NET.mySeat),hidden=G.mode==='hot'?k!==G.active:(G.mode==='solo'||G.mode==='net')&&!(NET.on?k===NET.mySeat:p.human);   // one shared screen: only the monster on turn sees its hand
  const all=[...p.cards.map(id=>{const C=CARDS[base(id)];return pnCard(id,C.n,PN_KIND[C.t]+(C.kw?', '+C.kw:''),C.x)}),...p.evo.map(e=>pnCard(e,evoName(e),EVO[e].t==='G'?`Gift from ${mname(ownerOf(e)||p)}`:'Evolution in play',evoText(e))),
    ...(hidden?(p.hand.length?[`<p class="pn-none">${p.hand.length} secret evolution${p.hand.length===1?'':'s'} in hand.</p>`]:[]):p.hand.map(e=>pnCard(e,evoName(e),'Evolution in hand',evoText(e))))];
  const n=(ic,v,l)=>`<span aria-label="${v} ${l}">${pnIcon(ic)}${v}</span>`;
  return `<section class="pn-monster ${p.i===G.active&&!G.winner?'on':''} ${p.alive?'':'ko'}" id="mon-${k}"><div class="pn-head">${pnFace(k)}${pname(p)?`<i>${esc(pname(p))}</i>`:''}<span class="where">${p.alive?(inCity(k)?'In ':'')+esc(inCity(k)?where(k):'Outside the city'):'Knocked out'}</span></div>
    ${p.alive?`<p class="stats">${n('star',p.vp,'stars')}${n('H',p.hp+' of '+maxhp(p),'hearts')}${n('E',p.en,'energy')}${mbOn()?`<span>Brainjack ${p.mb}</span>`:''}${boxStats(p)}</p>`:''}
    ${all.length?all.join(''):'<p class="pn-none">No cards.</p>'}</section>`}
const boxStats=p=>[exOn('mask')&&`Masks ${p.mk||0}`,p.tok.poison&&`Poison ${p.tok.poison}`,p.tok.shrink&&`Shrink ${p.tok.shrink}`,p.tok.mad&&`Madness ${p.tok.mad}`,exOn('cult')&&`Cultists ${p.cult||0}`,exOn('wick')&&`Menace ${p.wk||0}`,p.form&&(p.form==='a'?'On all fours':'Upright'),G.beau&&G.beau.h===p.i&&'Has the Darling'].filter(Boolean).map(t=>`<span>${t}</span>`).join('');
function renderScore(){const el=document.getElementById('score');if(!G){el.innerHTML='<p class="pn-none">No game yet.</p>';return}
  el.innerHTML=G.pl.map(monDetail).join('')}

// ---------- modal ----------
// The title is drawn once, by the TITLE_READY=true;render() line at the end of dev.js, after every game script has defined its buttons.
// Until then, render() (called by boot3D, flat3, rAF/timer callbacks) keeps the modal hidden: no half title.
let TITLE_READY=false;
function renderModal(){const m=document.getElementById('modal');
  if(NET.on&&NET.inLobby){m.classList.remove('hidden');m.innerHTML=lobbyHTML();return}
  if(UI.info){if(!TITLE_READY){m.classList.add('hidden');m.innerHTML='';return}const D=m.querySelector('.dlg.start'),at=[m.scrollTop,D?D.scrollTop:0];m.classList.remove('hidden');m.innerHTML=startScreen();if(D){m.scrollTop=at[0];m.querySelector('.dlg.start').scrollTop=at[1]}return}   // a tap on a switch draws the card again: stay where the person was
  renderChoice(!(UI.stats&&G&&G.winner));
  if(UI.stats&&G&&G.winner){m.classList.remove('hidden');m.innerHTML=statsHTML();return}
  m.classList.add('hidden');m.innerHTML=''}
/* Options stay open while their switches are tapped */
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('details.custom'))UI.custOpen=e.target.open},true);
// in-game questions live in the dock (never over the arena)
function renderChoice(on){const el=document.getElementById('choice'),dk=document.querySelector('.gx-dock');
  if(on&&UI.intro&&G&&!UI.info&&!NET.on){el.classList.remove('hidden');if(dk)dk.classList.add('choosing');el.setAttribute('aria-label','The story so far');el.innerHTML=introHTML();UI.choiceShown='intro';if(window.GX&&GX.app)GX.showDock();return}
  const c=on&&UI.choice&&!(NET.on&&c0Remote())&&!UI.info&&!(NET.on&&NET.inLobby)?UI.choice:null;
  if(!c){el.classList.add('hidden');el.innerHTML='';if(dk)dk.classList.remove('choosing');UI.choiceShown=null;return}
  const dice=c.dice&&G?`<div class="mdice">${G.dice.map(d=>`<span class="die sm ${d.t?'sp-'+d.t:''}">${faceSVG(d.f)}</span>`).join('')}</div>`:'';
  el.classList.remove('hidden');if(dk)dk.classList.add('choosing');el.setAttribute('aria-label',c.title);
  const asks=/\?|^Pick /.test(c.title);   // the headline asks, else the line under it (the headline is only the name of a card)
  el.innerHTML=`<h2${asks?' class="cask"':''}>${esc(c.title)}</h2>${G&&c.who!==undefined&&G.mode==='hot'?`<p class="pass"> Pass the device to <b>${esc(mname(P(c.who)))}</b>: this one is for you.</p>`:''}<p class="nocut ctext${asks?'':' cask'}">${esc(c.text)}</p>${dice}<div class="acts">${(()=>{const hp=c.options.some(o=>o.primary);return c.options.map(o=>{const pr=o.primary||!hp&&UI.hints&&(o.rec||/Recommended\./.test(o.d||''));return `<button class="btn ${pr?'primary':''} ${o.rec?'rec':''}" data-opt="${esc(o.k)}">${!o.primary&&/^\d+$/.test(o.k)&&/secret power|Evolution!/.test(c.title)&&typeof cardPic==='function'?cardPic(+o.k,'evopic'):''}${o.rec&&hp?'<span class="recchip">★ Recommended</span>':''}${esc(o.l)}${o.g?`<b class="gist">${esc(o.g)}</b>`:''}${o.d?`<small>${esc(UI.hints?o.d:o.d.replace(/ ?Recommended\./,''))}</small>`:''}</button>`}).join('')})()}${c.cancel?'<button class="btn" data-opt="x">Close</button>':''}</div>`;
  const key=c.title+'|'+c.text;if(UI.choiceShown!==key){UI.choiceShown=key;if(window.GX&&GX.app){GX.showDock();if(GX.open)GX.close()}const b=document.getElementById('dockbody');if(b)b.scrollTop=0;const f=el.querySelector('button');if(f&&document.activeElement&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))try{f.focus({preventScroll:true})}catch(e){}}}
/* the extras of the box in the open: name, how many cards, a switch (the long texts stay under Options) */
const exOnSetup=e=>e.k==='evo'?UI.evo:!!UI.ex[e.k];
/* what is on: one line, "Base box only" and "All extras" (the single switches are under Options). The draft is another way to deal the secret powers: offered, never switched on by "All extras" */
const EXOTHER=['draft','wick2','wmix','duo'];   /* offered, never switched on for the player: another way to deal the secret powers, the other sides of the Menace tiles, and Duel city (it made random play win more often) */
const exNames=()=>[...(UI.xp!=='base'?['Brainjack']:[]),...EXPS.filter(e=>(!e.two||UI.n===2)&&exOnSetup(e)).map(e=>e.n)];
const exCount=()=>{const k=exNames().length;return k?`with ${k} extra${k>1?'s':''}`:'base box only'};
function setExtras(on){UI.evo=on;UI.xp=on?'trial':'base';EXPS.forEach(x=>{if(x.k!=='evo')UI.ex[x.k]=on&&!EXOTHER.includes(x.k)})}
function extrasLine(){const all=exNames(),mon=EXPS.filter(e=>/monster/.test(e.c)&&exOnSetup(e)).map(e=>e.n),k=EXPS.filter(e=>/monster/.test(e.c)&&exOnSetup(e)).reduce((a,e)=>a+parseInt(e.c,10),0),
  L=[...all.filter(n=>!mon.includes(n)),...(k?[`${k} more monsters`]:[])];return `<div class="acts bxacts"><button class="btn camp" data-a="boxes">Boxes and cards<small>Choose them, or look at the cards</small></button></div><div class="xts" role="group" aria-label="Extras of the box"><p class="xsum">${all.length?`With ${all.length} extra${all.length>1?'s':''}: ${esc(L.join(', '))}`:'Base box only'}</p><div class="xbtns"><button type="button" class="btn" data-preset="none">Base box only</button><button type="button" class="btn" data-preset="all">All extras</button></div></div>`}
const opt=(l,h,k,now,o)=>pnSeg(l,h,k,now,o).replace(/data-set="(\w+):([^"]*)"/g,'data-$1="$2"');   // the setup reads data-n, data-lvl, data-xp
function startScreen(){let saved=load();if(saved&&!saveOK(saved)){saved=null;try{localStorage.removeItem(SAVE)}catch(e){}}const xp=UI.xp;
  const pool=monPool(xp,UI.ex);if(!pool.includes(UI.mon))UI.mon=0;
  const xpn={base:'classic rules',trial:'Brainjack Taster',exp:'Brainjack Full Set'}[xp];const lv={easy:'Easy',normal:'Normal',hard:'Hard'}[UI.lvl]||'Normal';
  return `<div class="dlg start" role="dialog" aria-modal="true"><h2>Crown City Smash</h2>
   <p class="lede">Giant monsters brawl for Crown City. First to <b>20 ★</b> wins.</p>
   <div class="acts" style="margin:.5rem 0">
    <button class="btn primary big" data-start="solo" data-a="start"><span>▶ Play now (recommended)</span><small>You vs ${UI.n-1} computer monster${UI.n>2?'s':''}, ${exCount()}</small></button>
    ${tutBtn('btn big').replace('<button ','<button data-a="offeryes" ')}
    ${campStartBtn()}
   </div>
   ${extrasLine()}
   <details class="custom" ${UI.custOpen?'open':''}><summary><b>Options</b><small>Monster, players, extras, online</small></summary>
   <section><h3>Your monster</h3><div class="monpick">${pool.map(k=>`<button class="${UI.mon===k?'on':''}" data-mon="${k}" aria-pressed="${UI.mon===k}" title="${esc(MONS[k].d)}">${monPic(k)}<span>${esc(MONS[k].n)}</span></button>`).join('')}</div>
   <p class="pn-help">${esc(MONS[UI.mon].n)}: ${esc(MONS[UI.mon].d)}.</p></section>
   <section><h3>Table</h3>
   ${opt('Monsters',UI.n>4?'The Harbor is open: a second place in the city.':'','n',UI.n,[2,3,4,5,6].map(k=>[k,k]))}
   ${opt('Rivals',UI.lvl==='hard'?'They think ahead about every reroll.':UI.lvl==='easy'?'They make mistakes. Good for learning.':'Solid and fair.','lvl',UI.lvl,[['easy','Easy'],['normal','Normal'],['hard','Hard']])}
   ${opt('Cards',xp==='base'?'The classic deck. Best for a first game.':xp==='trial'?'Brainjack tokens, 3 new monsters and 24 new cards mixed into the classic deck.':'Brainjack tokens, 3 new monsters and only the 24 new cards.','xp',xp,[['base','Classic'],['trial','Taster'],['exp','Full set']])}</section>
   <section><h3>Extras</h3>${[...EXPS.filter(e=>!e.more&&(!e.two||UI.n===2)),{h:1},...EXPS.filter(e=>e.more)].map(e=>{if(e.h)return '<h3>More monsters, cards and tiles</h3>';const on=exOnSetup(e);return `<div class="pn-row" role="group" aria-label="${esc(e.n)}"><div><b>${esc(e.n)}</b><p>${esc(e.d)}</p></div><span class="pn-seg">${[['On',on],['Off',!on]].map(([l,s])=>`<button type="button" ${s?'':`data-exk="${e.k}"`} aria-pressed="${s}">${l}</button>`).join('')}</span></div>`}).join('')}
   <div class="pn-row"><div><b>All extras</b></div><span class="pn-seg"><button type="button" data-preset="all">All on</button><button type="button" data-preset="none">All off</button></span></div></section>
   <section><h3>Other ways to play</h3><div class="pn-ways">
    <button class="pb" data-start="hot"><b>Everyone on one screen</b><small>${UI.n} players take turns here</small></button>
    <button class="pb" data-start="ai"><b>Watch the computer play</b><small>See the rules in action</small></button>
   </div>${onlineBlock()}</section></details>
   <div class="acts" style="margin:.5rem 0">
    <button class="btn" data-gx="dr-rules"><b>Rules</b><small>How to play and what each dice face does</small></button>
    ${saved&&!saved.winner&&saved.pl?`<button class="btn" data-start="load">Continue saved game<small>Round ${saved.turn}, ${saved.pl.length} monsters</small></button>`:''}
   </div>
   <p class="small muted">The names, card text and art are original, for copyright reasons. The rules follow the published rulebook.</p></div>`}

function render(){document.documentElement.classList.toggle('dice-orange',!!G&&exOn('m3'));if(isHost())netPush();if(G&&G.winner&&UI.wonSnd!==G.gid){UI.wonSnd=G.gid;snd('win');try{const me=G.pl.find(q=>q.human);if(G.mode==='solo'&&me&&G.winner==='P'+(me.i+1)&&!G.tut)localStorage.setItem('ccs_won','1')}catch(e){}if(ANIM){UI.statsT=setTimeout(()=>{UI.stats=true;render()},2600)}}if(V3.on)sync3D();else renderMap();renderScore();renderPanel();renderModal();
  if(window.GX&&GX.app&&G&&!G.winner&&!UI.info&&humanTurn()&&UI.dockTurn!==G.tid+':'+G.active){UI.dockTurn=G.tid+':'+G.active;GX.showDock()}
  try{if(typeof ppAfter==='function')ppAfter()}catch(e){}if(typeof FG!=='undefined')FG.paint()}
const SPEEDS=[['slow',1300],['normal',650],['fast',260]];
function setSpeed(k){UI.speed=k;AIDELAY=SPEEDS[k][1];try{localStorage.setItem('ccs_speed',k)}catch(e){}}

function freshGame(k){UI.info=false;let toured=false;try{toured=!!localStorage.getItem(TOUR);localStorage.setItem(TOUR,'1')}catch(x){}UI.firstGame=!toured&&k==='solo';newbieLvl();UI.intro=true;UI.adv=false;UI.coach=-1;UI.freeze=false;UI.tour=false;UI.tipSeen={};newGame(k)}
function toTitle(){if(NET.on){UI.stats=false;if(isHost()){G=null;NET.inLobby=true;netPush(true)}else NET.inLobby=true;render();return}
  UI.info=true;UI.choice=null;UI.intro=false;UI.coach=-1;UI.adv=false;if(GX.open)GX.close();render()}

// ---------- events ----------
document.addEventListener('click',e=>{
  if(e.target.closest('[data-help]'))return;   // help-kit buttons (the rules overlay carries data-card) never act on the game
  const t=e.target.closest('[data-emo],[data-a],[data-act],[data-die],[data-card],[data-opt],[data-start],[data-tour],[data-n],[data-mon],[data-xp],[data-evo],[data-exk],[data-lvl],[data-preset],g.seat');if(!t)return;
  const ds=t.dataset;if(t.tagName==='BUTTON'&&!t.disabled&&!ds.a)snd('click');
  if(ds.n){UI.n=+ds.n;saveSetup();render();return}
  if(ds.mon!==undefined){UI.mon=+ds.mon;saveSetup();if(NET.on&&NET.room)NET.room.presence({mon:UI.mon}).catch(()=>{});render();return}
  if(ds.xp){UI.xp=ds.xp;saveSetup();render();return}
  if(ds.evo!==undefined){UI.evo=ds.evo==='1';render();return}
  if(ds.exk){if(ds.exk==='evo')UI.evo=!UI.evo;else UI.ex[ds.exk]=!UI.ex[ds.exk];saveSetup();render();return}
  if(ds.preset){setExtras(ds.preset==='all');saveSetup();render();return}
  if(ds.lvl){UI.lvl=ds.lvl;UI.lvlUser=true;saveSetup();render();return}
  if(ds.start){const k=ds.start;UI.info=false;
    if(k==='load'){G=load();if(!saveOK(G)){G=null;try{localStorage.removeItem(SAVE)}catch(e){}render();return}if(!G.gid)G.gid=Math.random();G.xq=G.xq||[];G.log=G.log||[];G.tf=Object.assign(tfBase(),G.tf||{});G.disc=G.disc||[];G.curseDeck=G.curseDeck||[];G.curseDisc=G.curseDisc||[];G.tower=G.tower||[-1,-1,-1];G.pl.forEach(q=>{q.tok=q.tok||{};q.hand=q.hand||[];q.edeck=q.edeck||[];q.edisc=q.edisc||[];q.mb=q.mb||0;q.cult=q.cult||0;q.wk=q.wk||0;q.dmod=q.dmod||0;q.stats=q.stats||{dmg:0,stars:0,cards:0,city:0,kos:0}});G.revealed=G.revealed||[];UI.choice=null;UI.busy=false;UI.pending=null;UI.fx={};if(G.phase==='start')G.dice=[];if(G.phase==='end'){G.phase='buy';G.step=4}if(G.phase==='resolve'||G.phase==='start'){G.phase='roll';G.step=1}fixRoll();refresh()}
    else freshGame(k);return}
  if(ds.tour){tourClick(ds.tour);return}
  if(ds.emo){sendEmote(ds.emo);return}
  if(ds.a==='story'){UI.intro=false;render();if(typeof schedule==='function')schedule();return}
  if(ds.a==='advise'){UI.adv=!UI.adv;renderAdvice();return}
  if(ds.a){if(ds.a==='nethost'){netJoin('host',newCode());return}if(ds.a==='netjoin'){const v=(document.getElementById('joincode')||{}).value;netJoin('client',v);return}if(ds.a==='netstart'){netStart();return}if(ds.a==='netleave'){netLeave();return}if(ds.a==='netcopy'){netCopy();return}
    if(ds.a==='new'){toTitle()}else if(ds.a==='rules'){GX.show('dr-rules')}else if(ds.a==='closestats'){UI.stats=false;render()}return}
  if(t.classList.contains('seat')&&G){seatInfo(+ds.seat);return}
  if(ds.act==='again'&&NET.on){t.dataset.a='new';document.querySelector('[data-a="new"]')&&0;UI.stats=false;if(isHost()){G=null;NET.inLobby=true;netPush(true)}else NET.inLobby=true;render();return}
  if(UI.intro&&ds.act&&!NET.on)UI.intro=false;
  uiAct({act:ds.act,die:ds.die,card:ds.card,opt:ds.opt,cid:ds.opt!==undefined&&UI.choice&&UI.choice.cid!==undefined?UI.choice.cid:undefined});});
function offTurn(q,a){if(UI.choice||UI.busy||!['roll','buy'].includes(G.phase))return;if(a==='cult:h'||a==='cult:e')useCult(q,a.slice(5));else if(/^evo:\d+$/.test(a))playEvo(q,+a.slice(4))}
function c0Remote(){const c=UI.choice;return c&&!c.net&&c.who!==undefined&&c.who!==NET.mySeat}
function gameAct(ds,seat){if(G&&G.first&&!FG.act(ds))return;
  if(ds.opt!==undefined){const c=UI.choice;if(!c)return;if(ds.cid!==undefined&&c.cid!==undefined&&String(c.cid)!==String(ds.cid))return;if(NET.on&&c.who!==undefined&&c.who!==seat)return;if(ds.opt==='x'&&!c.cancel)return;UI.choice=null;if(ds.opt==='x'){refresh();return}c.cb(ds.opt);if(!UI.choice)refresh();return}
  if(false){const p=null,hidden=0;
    UI.choice={title:mname(p),text:`${MONS[p.m].d}. ${p.alive?`${p.hp}/${maxhp(p)} hearts, ${p.vp} stars, ${p.en} energy${mbOn()?`, ${p.mb} Brainjack token${p.mb===1?'':'s'}`:''}, in ${where(p.i)}.`:'Knocked out.'} Cards: ${p.cards.length?p.cards.map(c=>CARDS[base(c)].n+' ('+CARDS[base(c)].x+')').join(' · '):'none'}.${p.evo.length?' Evolutions in play: '+p.evo.map(e=>evoName(e)+' ('+evoText(e)+')').join(' · ')+'.':''}${p.hand.length?` ${p.hand.length} evolution card${p.hand.length===1?'':'s'} in hand${hidden?' (hidden)':': '+p.hand.map(evoName).join(', ')}.`:''}`,options:[],cancel:true};render();return}
  if(!G||G.winner&&ds.act!=='again')return;
  if(ds.act==='again'){UI.info=true;render();return}
  if(ds.act&&ds.act.startsWith('off:')){const q=G.pl[seat===undefined?G.pl.findIndex(p=>p.human):seat];if(q&&q.human&&q!==cur()&&G.mode!=='hot')offTurn(q,ds.act.slice(4));return}
  if(!(isHuman(G.active)&&(!NET.on||G.active===seat))||UI.choice||UI.busy)return;
  if(ds.die!==undefined&&G.phase==='roll'){const d=G.dice[+ds.die];d.k=!d.k;render();return}
  const p=cur();
  if(ds.card!==undefined&&G.phase==='buy'){buy(+ds.card);return}
  const act=ds.act||'';
  switch(act){
    case 'reroll':if(G.rolls>0)doReroll('roll');break;
    case 'resolve':if(G.phase==='roll')resolve();break;
    case 'hint':{const m=suggestMask(p);G.dice.forEach((d,k)=>d.k=!!m[k]);const nk=m.filter(x=>x).length;UI.banner=nk?` Kept the ${nk} outlined ${nk===1?'die':'dice'} (now yellow). Reroll the rest, or tap any die to change it.`:' Nothing here is worth keeping: reroll all the dice.';render();break}
    case 'sweep':if(G.phase==='buy')sweep();break;
    case 'end':if(G.phase==='buy')endTurn();break;
    default:if(act&&actionsFor(p).some(a=>a.a===act&&!a.dis))doAct(p,act);
  }}
document.addEventListener('keydown',e=>{
  if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==='p'||e.key==='P'){setOption('pause',UI.paused?'0':'1');return}
  if(!G||G.winner||UI.choice||UI.info||UI.rules||UI.intro||!humanTurn())return;const click=sel=>{const b=document.querySelector(sel);if(b&&!b.disabled){b.click();e.preventDefault()}};
  if(G.phase==='roll'){if(e.key==='r'||e.key==='R')click('[data-act="reroll"]');else if(e.key===' '||e.key==='Enter')click('[data-act="resolve"]');else if(e.key==='h'||e.key==='H')click('[data-act="hint"]');else if(/^[1-9]$/.test(e.key))click(`[data-die="${+e.key-1}"]`)}
  else if(G.phase==='buy'&&(e.key===' '||e.key==='Enter'||e.key==='e'||e.key==='E'))click('[data-act="end"]')});
// G7: until the player picks a skill or wins a solo game, the rivals default to Easy (a newcomer's first game is winnable)
function newbieLvl(){if(UI.lvlUser)return;let won=false;try{won=!!localStorage.getItem('ccs_won')}catch(e){}UI.lvl=won?'normal':'easy'}
function saveSetup(){try{localStorage.setItem('ccs_setup2',JSON.stringify({ex:UI.ex,evo:UI.evo,lvl:UI.lvl,lvlUser:!!UI.lvlUser,xp:UI.xp,n:UI.n,mon:UI.mon}))}catch(e){}}
/* every finished extra is on from the first visit. A choice saved before that (old key) keeps players, monster and skill, not the old "off". Scenarios and headless tests start with the base box. */
const exDefault=typeof window!=='undefined'&&!/jsdom/i.test(navigator.userAgent||'')&&!/[?&]scn=/.test(location.search);
try{const nw=JSON.parse(localStorage.getItem('ccs_setup2')||'null'),st=nw||JSON.parse(localStorage.getItem('ccs_setup')||'null');if(exDefault&&!nw)setExtras(true);if(st){if(nw||!exDefault){Object.assign(UI.ex,st.ex||{});if(nw&&exDefault&&UI.ex.gift2&&UI.ex.gift3===undefined)UI.ex.gift3=true;/* came later: on once for everybody who plays with all extras */if(st.evo!==undefined)UI.evo=st.evo;if(st.xp)UI.xp=st.xp}if(st.lvl&&st.lvlUser!==false)UI.lvl=st.lvl,UI.lvlUser=true;if(st.n)UI.n=st.n;if(Number.isInteger(st.mon))UI.mon=st.mon}}catch(e){}
if(typeof window!=='undefined'&&!/jsdom/i.test(navigator.userAgent||''))newbieLvl();
function suggestMask(p){const key=G.rollId+':'+G.rolls+':'+G.dice.map(d=>d.f).join('');if(UI.sugKey===key)return UI.sugMask;const saved=G.dice.map(d=>d.k);aiMarkHard0(p);const m=G.dice.map(d=>d.k);G.dice.forEach((d,k)=>d.k=saved[k]);UI.sugKey=key;UI.sugMask=m;return m}
// a pair of numbers scores nothing: say so while there is still a reroll to chase the third
function pairNote(dice){if(G.rolls<=0)return '';const c=countsOf(dice.filter(d=>!d.t));const pr=['1','2','3'].filter(f=>c[f]===2);if(!pr.length||['1','2','3'].some(f=>c[f]>=3))return '';return ` <span class="pairnote">A pair scores nothing. You need three of a kind.</span>`}
function exIcons(p){let s='';if(p.tok&&p.tok.poison)s+=' poison '+p.tok.poison;if(p.tok&&p.tok.shrink)s+=' shrink '+p.tok.shrink;if(p.tok&&p.tok.mad)s+=' madness '+p.tok.mad;if(exOn('mask')&&p.mk!==1)s+=p.mk?' masks '+p.mk:' no mask';if(exOn('curse')&&scarab()===p.i)s+=' scarab';if(exOn('cult')&&p.cult)s+=' cultists '+p.cult;if(exOn('wick'))s+=' menace '+p.wk;if(exOn('tower')){const t=G.tower.filter(o=>o===p.i).length;if(t)s+=' tower '+t}if(p.tok&&p.tok.berserk)s+=' berserk';return s}
try{const sp=localStorage.getItem('ccs_speed');if(sp!==null)setSpeed(+sp)}catch(e){}
function seatInfo(k){if(!G||UI.info)return;renderScore();GX.show('dr-mons');const el=document.getElementById('mon-'+k);if(el){el.scrollIntoView({block:'nearest'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}}
// ---------- board-first shell: popups for everything that is not "what to do now" ----------
GX.init({key:'ccs'});
GX.drawer('dr-market','Power cards for sale',document.getElementById('marketwrap'),true);
GX.drawer('dr-mine','Your cards',document.getElementById('minewrap'));
GX.drawer('dr-mons','Monsters',document.getElementById('monswrap'));
GX.drawer('dr-log','What happened',document.getElementById('logwrap'));
GX.drawer('dr-menu','Menu',document.getElementById('menuwrap'));
GX.drawer('dr-settings','Settings',document.getElementById('settings'));
GX.onShow=id=>{if(id==='dr-log')document.getElementById('log').innerHTML=logHTML();else if(id==='dr-settings')renderSettings();else if(id==='dr-menu')resetMenu()};
// ---- 3D start-up that can never block the menu (iPhone: a slow or failing GPU must not stop the game) ----
// The menu is drawn first; 3D starts after the first paint (or at once when a game starts). If it throws, is missing or the
// GPU is lost later, the game drops to the flat 2D board and goes on.
const BOOT3={done:false};
function flat3(why){try{if(V3.r){try{V3.r.dispose()}catch(_){}try{V3.r.forceContextLoss()}catch(_){}}}catch(_){}V3.on=false;document.body.classList.remove('three');document.body.classList.add('flat3');console.warn('3D off, flat board:',why);try{render()}catch(e){console.error(e)}}
function boot3D(){if(BOOT3.done)return;BOOT3.done=true;let ok=false;
  try{ok=init3D()}catch(e){console.warn('3D init failed',e);flat3('init failed');return}
  if(ok){const cv3=document.getElementById('c3');if(cv3)cv3.addEventListener('webglcontextlost',e=>{e.preventDefault();flat3('context lost')},false)}
  try{render()}catch(e){console.error(e)}}
{const _ng=newGame;newGame=function(){try{boot3D()}catch(e){}return _ng.apply(this,arguments)}}
render();
{const go=()=>setTimeout(boot3D,40);if(window.requestAnimationFrame)requestAnimationFrame(go);else go();setTimeout(boot3D,2500);window.addEventListener('load',()=>boot3D())}
