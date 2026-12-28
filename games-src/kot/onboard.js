// ===== Play on the board (every screen) =====
// Loaded after board.js, before tutor.js. Rules, AI and the phone strip are untouched. This only MOVES the real controls
// out of the side panel onto the city, so every selector (#dice, #pacts, #pshop, #choice) and every handler keeps working:
//   - the dice, Roll, and End turn sit along the bottom of the board
//   - SMASH! (the real resolve button) hangs over Downtown: tap the city to use your dice
//   - the cards for sale are painted cards on the board: a tap (finger or mouse) opens the card with its text; only its Buy button buys
//   - your power cards sit in a row at the top of the board: hold or tap to read
//   - Stay / Yield and the other questions open in the middle of the board
// The panel keeps only the status, the result line and the advice. It stays one tap away (☰ Panel).
const OB={t:0,shown:'',suppress:0,toastT:0,pin:0,pinK:-1};
// reading and buying are two different touches on every screen: a tap on a card opens it (again: closes it), its Buy button buys
function obWillBuy(k){return OB.buy===k}
const $ob=id=>document.getElementById(id);
function obBuild(){if($ob('ob'))return true;const bd=document.querySelector('.gx-board');if(!bd||!$ob('dicewrap')||!$ob('pacts'))return false;
  if(!$ob('pshop')){const e=document.createElement('div');e.id='pshop';document.body.appendChild(e)}
  const ob=document.createElement('div');ob.id='ob';
  ob.innerHTML='<div id="obown" aria-label="Your power cards"></div><div id="obmid"></div><div id="obtoast" aria-live="polite"></div><div id="obact"></div><div id="obmkt"></div><div id="obcard" aria-hidden="true"></div>';
  bd.appendChild(ob);
  $ob('obmid').appendChild($ob('choice'));$ob('obact').appendChild($ob('pacts'));$ob('obmkt').appendChild($ob('pshop'));
  ob.insertBefore($ob('dicewrap'),$ob('obmkt'));const ln=document.createElement('div');ln.id='obline';ob.appendChild(ln);ob.appendChild($ob('obact'));
  document.documentElement.classList.add('ob');
  return true}
// ---- one line of feedback on the board (the phone has its own line; desktop uses this toast) ----
function obFlash(t,ms){if(phOn()&&typeof bfFlash==='function'){bfFlash(t,ms);return}const el=$ob('obtoast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(OB.toastT);OB.toastT=setTimeout(()=>el.classList.remove('on'),ms||1500)}
// ---- Downtown: where SMASH! hangs (a point above the monster in the city, in board pixels) ----
function obPlace(){const ob=$ob('ob');if(!ob||!G)return;const bd=ob.getBoundingClientRect();if(!bd.width)return;
  let x=bd.width/2,y=bd.height*.42;
  try{if(typeof V3!=='undefined'&&V3.on&&V3.cam){const st=$ob('stage');const r=st.getBoundingClientRect();const v=new THREE.Vector3(0,6.2,0).project(V3.cam);x=r.left-bd.left+(v.x+1)/2*r.width;y=r.top-bd.top+(1-v.y)/2*r.height}}catch(e){}
  const hd=document.querySelector('header.gx-bar');if(hd)ob.style.setProperty('--bar',Math.round(hd.getBoundingClientRect().bottom)+'px');
  const dw=$ob('dicewrap').getBoundingClientRect();ob.classList.toggle('ondice',dw.height>0&&getComputedStyle($ob('dicewrap')).visibility!=='hidden');ob.style.setProperty('--mb',Math.round(bd.bottom-dw.top+10)+'px');
  ob.style.setProperty('--obw',Math.round(bd.width)+'px');const tip=$ob('btip');if(tip&&tip.parentNode!==ob)ob.insertBefore(tip,$ob('dicewrap'));
  const pad=64;x=Math.max(pad,Math.min(bd.width-pad,x));y=Math.max(pad+36,Math.min(bd.height-pad-120,y));
  // the button is position:fixed, so these are screen pixels
  ob.style.setProperty('--cx',Math.round(bd.left+x)+'px');ob.style.setProperty('--cy',Math.round(bd.top+y)+'px')}
// ---- the painted card on the board ----
function obCardHTML(id,k,o){const C=CARDS[base(id)],p=o.p,c=costOf(p,id);
  return `<button class="ptile bcard obc ${C.t} ${o.sg?'sugg':''} ${o.ok?'ok':'no'} ${o.arm?'sel':''}" data-shop="${k}" aria-label="${esc(C.n)}, costs ${c} energy${o.ok?'':', not affordable'}. ${esc(C.x)} Tap to read it.">
    <span class="cost">${c}</span>${o.sg?'<i class="star">★</i>':''}<span class="oart" aria-hidden="true">${cardIcon(id)}</span><b>${esc(C.n)}</b><span class="fx">${esc(C.x)}</span></button>`}
// before the buying they already lie open, small: they are the reason to collect energy or not. A tap reads one
function obMini(){return G&&!G.winner&&!UI.intro&&G.market.length?G.market.map((id,k)=>{const C=CARDS[base(id)],c=costOf(cur(),id);return `<button class="obm" data-shop="${k}" aria-label="${esc(C.n)}, costs ${c} energy. ${esc(C.x)} Tap to read it."><i>${c}${pnIcon('E')}</i><b>${esc(C.n)}</b></button>`}).join(''):''}
function obShop(){const el=$ob('pshop');if(!el||!G)return;const mini=!phShopOK()||cur().en<2&&!G.market.some((_,k)=>canBuy(cur(),k));el.classList.toggle('mini',mini);
  if(mini){if(OB.pin&&!phShopOK()&&!OB.look)obHideCard();const h=obMini();if(el.dataset.h!==h||!el.innerHTML&&h){el.dataset.h=h;el.innerHTML=h}return}delete el.dataset.h;
  if(!G.market.length){BF.sel=-1;if(OB.pin)obHideCard();if(el.innerHTML)el.innerHTML='';return}
  const p=cur(),sg=UI.hints?suggestCard(p):-1;if(BF.sel>=G.market.length)BF.sel=-1;
  const arm=OB.pinK;
  el.innerHTML=G.market.map((id,k)=>obCardHTML(id,k,{p,sg:k===sg,ok:canBuy(p,k),arm:k===arm})).join('')}
bfShop=phTiles=obShop;
function obTapCard(k,el){const p=cur();if(!phShopOK()){if(OB.pin&&OB.pinK===k){obHideCard();return}OB.look=1;obShowCard(G.market[k],humanTurn()?'You buy after your dice are scored.':'',{k,ok:false});OB.pin=1;OB.pinK=k;return}
  if(!canBuy(p,k)){BF.sel=k;obShop();obPin(k);const t=document.querySelector(`#pshop [data-shop="${k}"]`);if(t){t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake')}if(typeof sfx==='function')sfx('click');obFlash(whyNot(p,G.market[k])||'You can’t buy this one',1600);return}
  if(!obWillBuy(k)){if(OB.pin&&OB.pinK===k){BF.sel=-1;obHideCard();return}BF.sel=k;obPin(k);obShop();if(phOn())phRender();if(typeof sfx==='function')sfx('click');return}
  obHideCard();
  const nm=CARDS[base(G.market[k])].n;let from=null,to=null;try{if(phOn()){from=bfCenter(el);to=bfChipXY(meSeat()>=0?meSeat():G.active)}}catch(e){}
  BF.sel=-1;if(typeof bfTut==='function')bfTut('buy',1);
  if(from&&to&&typeof bfFly==='function')bfFly(`<div class="bcard-fly">${cardIcon(G.market[k])}</div>`,from,to,{dur:620,end:.4,spin:0,size:64,burst:'star',arc:-70});
  uiAct({card:String(k)});obFlash(`Bought ${nm}!`,1400)}
bfTapCard=obTapCard;
// ---- hold to read: the big card ----
function obPin(k){const p=cur(),id=G.market[k];if(id===undefined)return;obShowCard(id,canBuy(p,k)?'':(whyNot(p,id)||''),{k,ok:canBuy(p,k)});OB.pin=1;OB.pinK=k;const v=$ob('obcard');if(v){v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label',CARDS[base(id)].n)}}
function obShowCard(id,extra,o){const C=CARDS[base(id)];if(!C)return;const v=$ob('obcard');if(!v)return;const p=cur(),c=costOf(p,id);
  v.innerHTML=`<div class="obbig ${C.t}"><span class="cost">${c}</span><div class="bart">${cardIcon(id)}</div><h3>${esc(C.n)}</h3><p class="ty">${chipOf(C)}${C.kw?' · '+esc(C.kw.toUpperCase()):''}</p><p>${cx(C.x)}</p>${extra?`<p class="ex">${esc(extra)}</p>`:''}${o&&o.ok?'<p class="ex obask">Buy it, or keep your ⚡?</p>':''}${o?`<div class="obbtns dlg">${o.ok?`<button class="btn obbuy dlg" data-obbuy="${o.k}">Buy for ${c} ${pnIcon('E')}</button>`:''}<button class="btn obx dlg" data-obclose="1">${o.ok?'Not now':'OK'}</button></div>`:''}</div>`;
  // the card sits above the shop row (its Buy / Not now buttons must never lie over a shop card: the next tap on it has to reach it)
  const ob=$ob('ob'),sh=$ob('pshop');let pb=0;if(o&&ob&&sh&&sh.firstElementChild){pb=Math.max(0,Math.round(ob.getBoundingClientRect().bottom-sh.getBoundingClientRect().top+22))}v.style.paddingBottom=pb?pb+'px':'';v.style.boxSizing='border-box';v.classList.toggle('look',!!OB.look);
  v.classList.add('on');v.setAttribute('aria-hidden','false');OB.shown=String(id)}
function obHideCard(){const v=$ob('obcard');if(v){v.classList.remove('on');v.setAttribute('aria-hidden','true');v.removeAttribute('role');v.removeAttribute('aria-modal')}const was=OB.pinK;OB.look=0;OB.shown='';OB.pin=0;OB.pinK=-1;if(was>=0&&G)setTimeout(()=>{obShop();if(phOn())phRender()},0)}
function obCardOf(t){const s=t.closest&&t.closest('#ob [data-shop]');if(s&&G&&G.market[+s.dataset.shop]!==undefined){const id=G.market[+s.dataset.shop];const p=cur();return {id,extra:canBuy(p,+s.dataset.shop)?'':(whyNot(p,id)||'')}}
  const o=t.closest&&t.closest('#ob [data-own]');if(o)return {id:o.dataset.own,extra:''};return null}
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const c=obCardOf(e.target);if(!c)return;OB.sx=e.clientX;OB.sy=e.clientY;clearTimeout(OB.t);OB.t=setTimeout(()=>{if(OB.pin)return;OB.suppress=1;obShowCard(c.id,c.extra)},400)},true);
document.addEventListener('pointermove',e=>{if(OB.t&&Math.hypot(e.clientX-OB.sx,e.clientY-OB.sy)>12){clearTimeout(OB.t);OB.t=0}},true);
const obUp=()=>{clearTimeout(OB.t);OB.t=0;if(OB.shown&&!OB.pin)obHideCard()};
document.addEventListener('pointerup',obUp,true);document.addEventListener('pointercancel',obUp,true);
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#ob [data-shop],#ob [data-own]'))e.preventDefault()},true);
// mouse: hover for a moment
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const c=obCardOf(e.target);if(!c)return;clearTimeout(OB.ht);OB.ht=setTimeout(()=>{if(!OB.pin)obShowCard(c.id,c.extra)},350)},true);
document.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse'||OB.pin)return;if(!obCardOf(e.target))return;clearTimeout(OB.ht);obHideCard()},true);
// the tap after a hold must not buy; a tap on a card of ours is handled here for every screen
window.addEventListener('click',e=>{if(!G)return;
  if(OB.suppress){OB.suppress=0;if(e.target.closest&&e.target.closest('#ob [data-shop],#ob [data-own]')){e.stopPropagation();e.preventDefault();return}}
  const t=e.target,bb=t.closest&&t.closest('[data-obbuy]');if(bb){e.stopPropagation();e.preventDefault();const k=+bb.dataset.obbuy;const sh=document.querySelector(`#pshop [data-shop="${k}"]`);if(phShopOK()&&OB.pinK===k){OB.buy=k;try{bfTapCard(k,sh||bb)}finally{OB.buy=-1}}else obHideCard();return}
  if(t.closest&&t.closest('[data-obclose]')){e.stopPropagation();e.preventDefault();BF.sel=-1;obHideCard();return}
  const sh=t.closest&&t.closest('#pshop [data-shop]');if(sh){e.stopPropagation();e.preventDefault();if(!OB.pin)obHideCard();bfTapCard(+sh.dataset.shop,sh);return}
  const ow=t.closest&&t.closest('#ob [data-own]');if(ow){e.stopPropagation();e.preventDefault();OB.shown===ow.dataset.own?obHideCard():obShowCard(ow.dataset.own,'');clearTimeout(OB.ownT);OB.ownT=setTimeout(obHideCard,4000);return}
  if(OB.shown)obHideCard();
  if(BF.sel>=0&&!(t.closest&&t.closest('#pshop'))){BF.sel=-1;setTimeout(()=>{obShop();if(phOn())phRender()},0)}},true);
// ---- your power cards, along the top of the board ----
function obOwn(){const el=$ob('obown');if(!el)return;if(!G){el.innerHTML='';return}
  const me=G.mode==='solo'?G.pl.find(q=>q.human):null,w=me||cur();
  const cards=w.cards,key=w.i+':'+cards.join(',');if(el.dataset.k===key)return;el.dataset.k=key;
  el.innerHTML=cards.map(id=>{const C=CARDS[base(id)];return `<button class="obo ${C.t}" data-own="${esc(String(id))}" aria-label="${esc(C.n)}: ${esc(C.x)}">${cardIcon(id)}<i>${esc(C.n)}</i></button>`}).join('')}
// ---- the curse in play: its rule stands on the table (it binds everybody); a tap opens what the Omen Die does with it ----
const OMEN={FE:['EYE','a new curse comes'],FW:['WATER','nothing happens'],FS:['SNAKE',''],FA:['ANKH','']};
function omenSays(f){const C=CURSES[G.curse];return `Omen Die, ${OMEN[f][0].toLowerCase()}: ${f==='FS'?C.s:f==='FA'?C.a:OMEN[f][1]+'.'}`}
function curseFaces(){return ['FE','FW','FS','FA'].map(f=>`<li>${faceSVG(f)}<span><b>${OMEN[f][0]}</b> ${esc(f==='FS'?CURSES[G.curse].s:f==='FA'?CURSES[G.curse].a:OMEN[f][1]+'.')}</span></li>`).join('')}
function obCurse(){let el=$ob('curse');const on=!!(G&&exOn('curse')&&G.curse&&!G.winner&&!UI.intro);document.documentElement.classList.toggle('cursed',on);if(!on){if(el)el.remove();return}
  if(!el){el=document.createElement('details');el.id='curse';document.querySelector('.gx-board').appendChild(el)}
  const C=CURSES[G.curse],h=scarab(),key=G.curse+':'+h;if(el.dataset.k===key)return;const fresh=el.dataset.c&&el.dataset.c!==G.curse;el.dataset.k=key;el.dataset.c=G.curse;
  el.innerHTML=`<summary><b>Curse: ${esc(C.n)}</b><span>${esc(C.x)}</span></summary><div><p>Everybody rolls the Omen Die too:</p><ul>${curseFaces()}</ul><p>${h>=0?`Brass Beetle: ${humanTurn()&&h===G.active||G.mode==='solo'&&G.pl[h].human?'you hold it':esc(mname(P(h)))+' holds it'}.`:'Nobody holds the Brass Beetle.'}</p></div>`;
  if(fresh){el.classList.remove('fresh');void el.offsetWidth;el.classList.add('fresh')}}
document.addEventListener('pointerdown',e=>{const c=$ob('curse');if(c&&c.open&&!c.contains(e.target))c.open=false},true);
// ---- labels: the words on the board say what the button does ----
function obSync(){const ob=$ob('ob'),dk=document.querySelector('.gx-dock');if(!ob)return;const v=dk&&dk.dataset.bf;if(v)ob.dataset.bf=v;else delete ob.dataset.bf}
// one place for every line of the turn: between the dice (or the cards) and the buttons
function obLine(){const w=$ob('obline');if(w)['bsub','bpcln','bline','fgline','pppreview'].forEach(id=>{const e=$ob(id);if(e&&e.parentNode!==w)w.appendChild(e)})}
// portrait phone: evolutions and card actions stand under the dice, above the line, so the line, Roll, SMASH and End turn never leave their place
function obExtras(){const pa=$ob('pacts'),ob=$ob('ob');if(!pa||!ob)return;let xa=$ob('obxa');if(!xa){xa=document.createElement('div');xa.id='obxa';ob.insertBefore(xa,$ob('dicewrap'))}
  if(pa.dataset.xm&&pa.querySelector('[data-xm]'))return;xa.innerHTML='';const main=pa.querySelector('[data-act="resolve"],[data-act="end"]');if(!main||!phOn()||PHONE.land||!humanTurn())return;
  main.dataset.xm=pa.dataset.xm='1';xa.append(...[...pa.querySelectorAll(':scope>.btn[data-act]')].filter(b=>!['reroll','resolve','end','sweep','hint','again'].includes(b.dataset.act)))}
function obLabels(){obExtras();const pa=$ob('pacts');if(!pa||!G||!humanTurn())return;
  const d=pa.querySelector('[data-act="resolve"]');if(d){const more=G.rolls>0&&G.dice.some(x=>!x.k);d.innerHTML=`<span class="bl"> SMASH!</span><small>${more?'stop and score':obIdle()?'or wait a moment':'score the dice'}</small>`;d.setAttribute('aria-label','Smash: stop and score these dice');d.classList.toggle('quiet',more);d.classList.toggle('pulse',G.rolls<=0||!G.dice.some(x=>!x.k))}
  const e=pa.querySelector('[data-act="end"]');if(e&&G.phase==='buy'){const win=!G.bug&&cur().vp>=20;e.innerHTML=`<span class="bl">✔ ${G.bug?'Finish turn':'End turn'}</span><small>${win?'end your turn to win':obIdle()?'or wait a moment':'save your ⚡'}</small>`}
}
// the one thing left on this turn ('resolve' or 'end'), or '' while there is a choice
function obOnly(p){if(!p||G.winner||G.bug||actionsFor(p).some(a=>!a.dis))return '';
  if(G.phase==='roll')return G.dice.length&&G.rolls<=0?'resolve':'';
  return G.phase==='buy'&&p.vp<GOAL()&&(p.en<2||!G.market.length)&&!G.market.some((_,k)=>canBuy(p,k))?'end':''}
// a step without a choice (no rolls left, or nothing to buy, to swap or to play) goes on by itself after a moment to read (a tap is faster)
function obIdle(){if(!G||G.winner||G.tut||!humanTurn()||UI.busy||UI.choice||UI.info||OB.pin||NET.on||G.mode!=='solo'||/[?&]scn=/.test(location.search)||typeof FG!=='undefined'&&FG.on()||window.GXST&&GXST.active&&GXST.active())return '';
  const a=obOnly(cur()),b=[...document.querySelectorAll('#pacts .btn:not([disabled])')];return a&&b.length===1&&b[0].dataset.act===a?a:''}
setInterval(()=>{try{const act=obIdle();if(!act||document.querySelector('.gx-drawer.on,.gxh-rules')){OB.idle=0;return}const id=G.tid+':'+G.phase+G.rollId;if(OB.idleId!==id||!OB.idle){OB.idleId=id;OB.idle=Date.now();return}if(Date.now()-OB.idle>3200){OB.idle=0;uiAct({act})}}catch(e){}},300);
function obRender(){if(!obBuild())return;const ob=$ob('ob');
  ob.dataset.ph=G&&!G.winner?(humanTurn()?G.phase:'watch'):'';
  if(!phOn()){obShop();try{if(typeof bfRollWatch==='function'){bfRollWatch();bfDice()}}catch(e){}}
  obSync();obLabels();obOwn();obCurse();obLine();obPlace()}
{const _rp=renderPanel;renderPanel=function(){_rp.apply(this,arguments);try{obRender()}catch(e){console.error(e)}}}
{const _pr=phRender;phRender=function(){_pr.apply(this,arguments);try{if(obBuild()){obSync();obLabels();obOwn();obCurse();obLine();obPlace()}}catch(e){console.error(e)}}}
setInterval(()=>{try{if(G&&$ob('ob'))obPlace()}catch(e){}},500);
addEventListener('resize',()=>setTimeout(()=>{try{obPlace()}catch(e){}},200));
if(window.ResizeObserver){try{new ResizeObserver(()=>{try{obPlace()}catch(e){}}).observe(document.querySelector('.gx-board'))}catch(e){}}
// desktop: the 3D dice tray is replaced by the dice on the board (the real buttons), so the table stays clear for the monsters
{const _fc=fitCamera;fitCamera=function(asp){const r=_fc.apply(this,arguments);try{if(V3.tray)V3.tray.visible=false}catch(e){}return r}}
if(obBuild())obRender();
