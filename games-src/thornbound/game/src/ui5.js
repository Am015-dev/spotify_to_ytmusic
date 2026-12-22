// ===================== part 5: render loop, clicks, drawers (rules, log, board, menu), start screen =====================
function renderAll(){if(!G||!UI.started)return;
  try{UI.V=isClient()?G:TB.stripView(G,isPassing()?-1:vs())}catch(e){console.error('view '+e.message);return}  // a client's G is already its own stripped copy
  if(isPassing()){if(GX.open)GX.close();const bb=$('#boardbody');if(bb)bb.innerHTML='';if(UI.pop)closePop(true)}
  if(!(UI.card&&UI.card.kind==='event'))renderMap();else if(!MAP.m)renderMap();
  renderCouncils();renderMain();renderBar();renderMine();renderHand();renderDeskRoad();renderRivals();try{const rv=$('#rivals');if(rv&&UI.desk)document.documentElement.style.setProperty('--rvh',rv.offsetHeight+'px');renderSideLog()}catch(e){}renderSpots();setHB();renderCard();renderPop();updateLive();
  document.documentElement.dataset.step=String(roadIdx());
  if(typeof bfAfter==='function')bfAfter();
  netAfter();
  const lb=$('#logbody');if(lb&&GX.open==='logd')renderLog()}
function setHB(){}
function updateLive(){const l=$('#live');if(!l)return;const last=G.log[G.log.length-1];if(last&&UI._liveN!==last.i){UI._liveN=last.i;l.textContent=last.t}}
// ---------------------------------------------------------------- clicks
// a button redrawn between finger-down and finger-up (a rival's step repaints the tray): the browser drops that click, so play it on the new button once
document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('#act [data-a],#main [data-a],#ppop [data-a]');UI._pd=t?{t,a:t.dataset.a,k:t.dataset.k||'',v:t.dataset.aut||t.dataset.v||'',x:e.clientX,y:e.clientY}:null},true);
document.addEventListener('pointerup',e=>{const p=UI._pd;UI._pd=null;if(!p||p.t.isConnected||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;
  const n=document.elementFromPoint(e.clientX,e.clientY),t=n&&n.closest&&n.closest('#act [data-a],#main [data-a],#ppop [data-a]');
  if(!t||t.dataset.a!==p.a||(t.dataset.k||'')!==p.k||(t.dataset.aut||t.dataset.v||'')!==p.v||t.disabled)return;t.click();UI._ncT=Date.now()+350},true);
// a new finger on the glass ends the previous tap's "swallow its click" window (a replayed tap whose real click never came must not eat the next tap)
document.addEventListener('pointerdown',()=>{UI._ncT=0},true);
// a clean tap whose click never comes (the browser drops the tap that stops a swipe's fling, e.g. a tap right after dragging a card):
// pointerdown + pointerup landed on the same button and no click followed within 180 ms, so the tap is played as a click once
(function(){let pd=null,mc=null;const sel='button,[data-a],#handw .hc';
  document.addEventListener('pointerdown',e=>{if(mc){clearTimeout(mc);mc=null}const t=e.pointerType!=='mouse'&&e.target.closest&&e.target.closest(sel);pd=t?{t,x:e.clientX,y:e.clientY,at:Date.now()}:null},true);
  document.addEventListener('pointerup',e=>{const p=pd;pd=null;if(!p||!p.t.isConnected||p.t.disabled||Date.now()-p.at>450||Math.hypot(e.clientX-p.x,e.clientY-p.y)>12)return;
    if(UI._nc||(UI._ncT&&Date.now()<UI._ncT)||UI.dragging)return;   // a tap that skipped a narration, ended a hold or a drag: it must not act
    const n=document.elementFromPoint(e.clientX,e.clientY);if(!n||!(n===p.t||p.t.contains(n)))return;const t=p.t;
    mc=setTimeout(()=>{mc=null;if(!t.isConnected||t.disabled||(UI._ncT&&Date.now()<UI._ncT))return;t.click();UI._ncT=Date.now()+350},180)},true);
  document.addEventListener('pointercancel',()=>{pd=null},true);
  document.addEventListener('click',()=>{if(mc){clearTimeout(mc);mc=null}},true)})();
document.addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-a]');
  // an open detail sheet closes on any tap outside it (that tap does nothing else)
  if(UI.pop&&G&&UI.started&&!(e.target.closest&&e.target.closest('#ppop,.gx-drawer,#start,#netbox'))){closePop();e.stopPropagation();return}
  if(!t){return}
  const a=t.dataset.a;
  if(netClick(a,t))return;
  switch(a){
   case 'mv':{if(!humanMove(t.dataset.k)){renderAll()}break}
   case 'hand':{handTap(+t.dataset.id);break}
   case 'spot':spotTap();break;
   case 'powers':{UI.sheetOpen=!UI.sheetOpen;renderAll();break}
   case 'ordundo':{UI.ord=[];renderAll();break}
   case 'loc':openPop('loc',{l:+t.dataset.l});break;
   case 'rival':openPop('rival',{s:+t.dataset.s});break;
   case 'kc':openPop('kc',{n:+t.dataset.n});break;
   case 'road4':openPop('kingdom');break;
   case 'pclose':closePop();break;
   case 'newsok':newsOk();break;
   case 'hint':{const s=viewSeatForQ();if(s!=null){UI.hintQ=qKey(s,legal(s));renderAll()}break}
   case 'confirm':{UI.pop='confirm';UI.popArg={k:t.dataset.k};renderPop();const pp=$('#ppop');if(!pp||pp.hidden){UI.pop=null;UI.popArg=null;const ok=humanMove(t.dataset.k);if(!ok){toast('You can\u2019t use that now.');renderAll()}}break}   // no confirm sheet for this move: never a dead tap
   case 'take':{const s=+t.dataset.s;UI.holder=s;UI.passed=s;UI.card=null;UI._cardKey=null;UI.pop=null;pump();break}
   case 'evok':{evDone();break}
   case 'tipx':UI.tip[t.dataset.k]='x';renderAll();break;
   case 'gloss':showGloss(t.dataset.t);break;
   case 'gclose':hideGloss();break;
   case 'nowlog':GX.show('logd');break;
   case 'title':UI.sv='title';renderStart();break;
   case 'story':noLessons();storyOpen();break;
   case 'first':noLessons();hideStart();newGame('first');break;
   case 'ex':{const v=t.dataset.v,on=setupExtras();setExtras(on.includes(v)?on.filter(x=>x!==v):on.concat(v));renderStart();break}
   case 'play':noLessons();UI.sv='setup';UI.cfgOpen=false;renderStart();break;
   case 'online':noLessons();UI.sv='online';UI.onl=true;renderStart();break;
   case 'cfgopen':UI.cfgOpen=true;renderStart();break;
   case 'cfgclose':UI.cfgOpen=false;renderStart();break;
   case 'lv':sv.levels[+t.dataset.i]=t.dataset.v;renderStart();break;
   case 'again':{clearSave();const c=UI.cfg;startFromCfg(c);break}
   case 'menu':showStart();break;
   case 'wpause':UI.watchPaused=!UI.watchPaused;if(!UI.watchPaused)pump();else renderAll();break;
   case 'wstep':{if(UI.mode==='watch'&&G.q){const w=whoActs();if(w.ai.length){aiStep(w)}}pump();break}
   case 'wspeed':UI.speed=UI.speed>=4?1:UI.speed*2;renderAll();break;
   // start screen
   case 'mode':sv.mode=t.dataset.v;if(t.dataset.go){startFromSetup();break}renderStart();break;
   case 'np':sv.np=+t.dataset.v;renderStart();break;
   case 'fac':sv.faction=t.dataset.v;renderStart();break;
   case 'len':sv.length=t.dataset.v;renderStart();break;
   case 'gd':sv.guide=t.dataset.v;renderStart();break;
   case 'start':sv.mode='me';startFromSetup();break;
   case 'guided':newGame('guided');break;
   case 'cont':{const s=loadSave();if(s){hideStart();resumeGame(s);afterStart()}break}
   case 'rules':GX.show('rulesd');break;
   case 'music':renderMusic();GX.show('musd');break;
   case 'mpick':musicPick(t.dataset.s,t.dataset.c);renderMusic();break;
   case 'mall':{const on=MLOOPS.every(k=>MS.pick[k]==='all');MLOOPS.forEach(k=>musicPick(k,on?MDEF[k]:'all'));renderMusic();break}
   case 'mprev':musicPreview(t.dataset.s);renderMusic();break;
   case 'mprevx':musicPreviewStop();renderMusic();break;
   case 'mmus':UI.music=!UI.music;try{localStorage.setItem('tb_mus',UI.music?'1':'0')}catch(x){}if(window.GA)GA.setMusic(UI.music);musicSync();renderMusic();break;
   case 'gdset':UI.guide=t.dataset.v;renderMenu();break;
   case 'snd':UI.sound=!UI.sound;try{localStorage.setItem('tb_snd',UI.sound?'1':'0')}catch(x){}if(window.GA)GA.setSfx(UI.sound);renderMenu();break;
   case 'cback':try{localStorage.setItem('tb_back',t.dataset.v==='court'?'court':'default')}catch(x){}renderMenu();break;
   case 'mus':UI.music=!UI.music;try{localStorage.setItem('tb_mus',UI.music?'1':'0')}catch(x){}if(window.GA)GA.setMusic(UI.music);musicSync();renderMenu();break;
   case 'gfx':UI.lowGfx=!UI.lowGfx;try{localStorage.setItem('tb_gfx',UI.lowGfx?'low':'high')}catch(x){}UI.mapReset=true;renderAll();renderMenu();break;
   case 'savenow':saveGame();toast('Saved. You can continue from the start screen.');try{t.textContent='Saved ✓';t.setAttribute('aria-live','polite');clearTimeout(t._sv);t._sv=setTimeout(()=>{t.textContent='Save now'},2200)}catch(e){}break;
   case 'newgame':GX.close();showStart();break;
   case 'spd':setPace(t.dataset.v);renderMenu();break;
    case 'logall':UI.logAll=!UI.logAll;renderLog();break;
    case 'lessons':if(typeof GX!=='undefined'&&GX.close)GX.close();GXST.picker();break;

  }});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.pop&&!GX.open){closePop();e.preventDefault()}});
function toast(t){UI.toast=t;const l=$('#live');if(l)l.textContent=t}
// start screens (title, setup, online): see part 7
function startFromCfg(c){hideStart();const o={np:c.np,length:c.length,faction:c.faction,levels:c.levels,guide:c.guide,seatFactions:c.seats.map(s=>s.faction),humanSeats:c.humanSeats};
  if(c.tutorial&&typeof tutStart==='function')tutStart();else if(c.guided)newGame('guided',o);else newGame(c.mode==='watch'?'ai':c.mode,o)}
function afterStart(){closePop(true);GX.close();UI.mapReset=true;renderAll();pump()}
// ---------------------------------------------------------------- drawers
function renderLog(){const el=$('#logbody');if(!el||!G)return;const L=G.log.slice().reverse();let h='<p class="small">Newest first. Tap an underlined word for its meaning. <button class="btn" data-a="logall">'+(UI.logAll?'Show key events only':'Show everything')+'</button></p><ol class="log">';
  let r=-1;for(const e of L){if(!UI.logAll&&e.c!=='big'&&e.c!=='warn'&&!(e.m&&['inf','steal','elim','kcsteal','tac','fav','inv'].includes(e.m.k)))continue;if(e.r!==r){r=e.r;h+='<li class="lr">Round '+r+'</li>'}h+='<li class="'+(e.c||'')+'"><i style="background:'+(e.s>=0?fcol(e.s):'#777')+'"></i>'+gloss(plain(e.t))+'</li>'}
  el.innerHTML=h+'</ol>'}
// PC: the left panel keeps the story of the game in view (what rivals did, who scored and why)
function renderSideLog(){const el=$('#sidelog');if(!el)return;if(!UI.desk||!G||!UI.started){el.hidden=true;return}el.hidden=false;
  const L=G.log.slice(-60);let h='<h4>What happened</h4><ol>',r=-1;
  for(const e of L){if(e.c!=='big'&&e.c!=='warn'&&!(e.m&&['inf','steal','elim','kcsteal','tac','fav','inv','move'].includes(e.m.k)))continue;if(e.r!==r){r=e.r;h+='<li class="lr">Round '+r+'</li>'}h+='<li><i style="background:'+(e.s>=0?fcol(e.s):'#777')+'"></i><span>'+esc(plain(e.t))+'</span></li>'}
  h+='</ol>';if(el._h!==h){el._h=h;el.innerHTML=h;const o=el.querySelector('ol');if(o)o.scrollTop=o.scrollHeight}}
function renderMenu(){const el=$('#setbody');if(!el)return;
  GX.short('setd',el,()=>[['Rules',()=>GX.show('rulesd')]].concat(typeof GXST!=='undefined'?[['Lessons','lessons']]:[],NET.on&&!isHost()?[]:[[NET.on?'New setup':'New game','newgame']]),()=>renderPrefs(el))}
document.documentElement.classList.add('gx-plain');
function renderPrefs(el){
  const seg=(a,cur,opts)=>'<div class="seg">'+opts.map(([v,l])=>'<button class="'+(String(cur)===String(v)?'on':'')+'" data-a="'+a+'" data-v="'+v+'">'+l+'</button>').join('')+'</div>';
  el.innerHTML=(NET.on?'<div class="mrow"><button class="btn pri" data-a="netopen">Online lobby</button>'+'<button class="btn" data-a="netleave">Leave the room</button></div>':'<div class="mrow"><span>Game</span><button class="btn" data-a="savenow">Save now</button></div>')+
       (typeof tutBtn==='function'?'<div class="mrow"><span>First game</span>'+tutBtn('btn')+'</div>':'')+'<div class="mrow"><span>Hints</span>'+seg('gdset',UI.guide,[['full','On'],['light','Light'],['off','Off']])+'</div>'+
   (typeof hlpInit==='function'&&(hlpInit(),typeof GXH!=='undefined')?GXH.settingsHTML({rowClass:'mrow',btnClass:'btn'}):'')+
   '<div class="mrow"><span>Rival\'s moves</span>'+seg('spd',UI.pace,[['calm','Calm'],['fast','Fast'],['tap','Wait for my tap']])+'</div>'+
   '<div class="mrow"><span>Sound</span><button class="btn" data-a="snd" aria-pressed="'+UI.sound+'">'+(UI.sound?'On':'Off')+'</button><span>Music</span><button class="btn" data-a="mus" aria-pressed="'+UI.music+'">'+(UI.music?'On':'Off')+'</button><button class="btn" data-a="music">Pick the songs…</button></div>'+
   (()=>{let c='default';try{c=localStorage.getItem('tb_back')==='court'?'court':'default'}catch(e){}const st=GXC&&GXC.unlocked?GXC.unlocked().some(x=>x.type==='cardback'):false;return '<div class="mrow"><span>Card back</span><button class="btn" data-a="cback" data-v="default" aria-pressed="'+(c==='default')+'">Thorn crown</button><button class="btn" data-a="cback" data-v="court" aria-pressed="'+(c==='court')+'">Crowned stag</button>'+(st?'<span class="small">An unlocked story back is used while you have one.</span>':'')+'</div>'})()+
   '<div class="mrow"><span>Graphics</span><button class="btn" data-a="gfx" aria-pressed="'+!!UI.lowGfx+'">'+(UI.lowGfx?'Low (fast)':'High')+'</button>'+(window.PerfHUD?PerfHUD.buttonsHTML('btn'):'')+'</div>'+
   '<h4>Credits</h4><p class="small">Art, map, cards and icons are original. Pictures painted by Am015-dev, plus procedural drawings. Fonts: Cinzel (Natanael Gama) and EB Garamond (Georg Duffner, Octavio Pardo). Licence: SIL Open Font License 1.1. The game rules follow a published game family. Every name and text here is our own wording. Music by Am015-dev.</p>'}
function renderBoardDrawer(){const el=$('#boardbody');if(!el||!G)return;const s=vs()>=0?vs():0;UI.V=UI.V||TB.stripView(G,vs());
  const P=UI.V.pl[s];let h=popRival(s).replace(/^<div class="pp-h">.*?<\/div><div class="pp-b[^"]*">/,'<div>');h=h.replace(/<\/div>$/,'');
  h+='<h5>Site of Power</h5><div class="piles">'+P.site.map(id=>'<div class="sitec"><button class="hc pk" data-a="hand" data-id="'+id+'" data-owner="'+s+'" data-up="1">'+cardEl(id,64).outerHTML+'</button><small>cost '+cinfo(id).cost+'</small></div>').join('')+'</div>';
  h+='<h5>Discard pile ('+P.disc.length+')</h5><div class="piles">'+P.disc.map(id=>'<span class="th" data-owner="'+s+'" data-up="1">'+cardEl(id,48).outerHTML+'</span>').join('')+'</div>';
  const lost=UI.V.lost;h+='<h5>Lost Pile ('+lost.length+', shared)</h5><div class="piles">'+lost.map(id=>'<span class="th">'+cardEl(id,48).outerHTML+'</span>').join('')+'</div>';
  el.innerHTML=h}
const RULES_HTML=()=>`<div class="rules">
<div class="quick"><h3>How a turn works</h3><ol>
<li><b>Bid</b> one card in secret. The highest bid picks a Kingdom Card first.</li>
<li><b>Herald:</b> stand on a location. It pays only if you win its region.</li>
<li><b>Hide</b> one card at each region, and add Supporters (+1 each).</li>
<li><b>Clash:</b> cards flip. The highest total in a region wins it.</li>
<li><b>Autumn, Winter:</b> optional Govern or Journey, then a new round.</li></ol>
<p><b>Goal:</b> hold the most <b>Influence</b> when the last round ends. Ties go to the Favour holder.</p>
<p>The guided first game walks you through this once. Underlined words in the game can be tapped for their meaning.</p></div>
<details><summary>Glossary: every word in the game</summary><dl>${['lore','active','govern','journey','pledges','tactic'].map(k=>GLOSS.find(g=>g[0]===k)).concat(GLOSS.filter(g=>!['lore','active','govern','journey','pledges','tactic'].includes(g[0]))).filter(Boolean).map(g=>'<dt>'+g[2]+'</dt><dd>'+g[3]+'</dd>').join('')}</dl></details>
<details><summary>The full rules</summary>
<h3>The goal</h3><p>You lead one of four factions competing for the throne. The game lasts a fixed number of rounds (4, 5 or 6). When the last round ends, the player with the most <b>Influence</b> wins. Ties go to whoever holds the Kingdom's Favour, then to the better place on the Order Track.</p>
<h3>How a round goes</h3><ol class="rl">
<li><b>Start of the year.</b> Everyone refills their hand to their hand size. Players are ranked by Influence: the leader acts first.</li>
<li><b>Bids.</b> Everyone secretly picks one card as a bid. Its printed Strength is the bid. Highest first, each player may take a Kingdom Card from the Great Road, steal one from a rival whose occupying card is strictly weaker than their bid, or take their bid card back. A Kingdom Card you take sits on your board (at most two) with your bid card tucked under it.</li>
<li><b>Heralds.</b> In turn order each player puts their one Herald on any location. It is public, so it can be a bluff.</li>
<li><b>Face-down cards.</b> Everyone secretly plays one card next to each of the three regions. With fewer than three cards you place them all before the others.</li>
<li><b>Spring actions.</b> In turn order you may use Spring abilities. The universal one is sending Supporters from your board to a region: each adds 1 Strength in the first clash you fight there.</li>
<li><b>Summer: the clashes.</b> The player in last place sets the order of the three regions. For each region: flip the cards, use Day abilities in turn order (Ambush adds a face-down card from your hand, Retreat pulls cards back, Flank moves a card to another unresolved region), then Night effects (Deadly eliminates every opposing active card; an eliminated card goes to the shared Lost Pile unless it is Resilient or Invulnerable). Add up Strength: cards plus Supporters plus bonuses. Highest total wins. A tie lets the tied players each play one more card face-down or pass; if nobody plays, nobody wins.</li>
<li><b>Winning a clash.</b> The winner picks one of the region's two locations and gains its Influence and its bonus effect. If their Herald is on that location they also gain 1 Influence and steal 1 from every rival Herald standing there.</li>
<li><b>Autumn.</b> Once each you may <b>Govern</b> (move a hand card that has votes into one of three Councils) and <b>Journey</b> (send a hand card that shows Lore away, gain that much Lore, and spend Lore on your faction's Site of Power cards). Other Autumn abilities such as Rally and Deploy also work now.</li>
<li><b>Winter.</b> Heralds go home. Supporters on the map go to the Lost Pile. Every active card goes to its owner's discard pile, except cards that carry Influence tokens, which lose one token and stay.</li>
</ol>
<h3>Locations</h3><ul><li><b>Bell Tower</b> +1 and Govern with a card from hand or the table (every other card in that Council is discarded).</li><li><b>Standing Stones</b> +1 and Journey with a card from hand or the table.</li><li><b>Market Cross</b> +1 and claim the Kingdom's Favour.</li><li><b>Broken Shield</b> +2, nothing else.</li><li><b>Wishing Well</b> +1 and put up to three cards at the bottom of your deck.</li><li><b>Ash Heap</b> +1, reshuffle your discard pile and draw up to three from it.</li></ul>
<h3>Councils</h3><p>Cards with votes go into Councils. <b>Purse</b>: when you claim a Herald reward you may cash in your cards there for 1 Influence per vote. <b>Veil</b>: in Autumn spread markers on locations; four on one location claim its bonus effect. <b>Bond</b>: in Autumn bring Supporters back from the map or the Lost Pile, one per vote, and one more if you have the most votes there.</p>
<h3>Empty deck</h3><p>If you must draw and your deck is empty, your discard pile becomes your new deck and your hand size drops by one (never below 3, never above 8). A short game of 4 or 5 rounds usually hits this around round 3.</p>
<h3>The Kingdom's Favour</h3><p>A disc with three uses. Claim it at the Market Cross. While you hold it you may use your faction's Favour action; each use spends one of three charges.</p>
<h3>Reading your cards</h3><p>Top left: Strength. Top right: the Lore cost (Site of Power cards only). Bottom line: votes and lore. Invulnerable cards cannot be eliminated, Resilient cards go to the discard instead of the Lost Pile, Pathfinder cards go to the discard when used for a Journey.</p>
<h3>What is ours</h3><p>Every location, Council, faction card and road card has the published function and numbers. The names, sentences and pictures are our own. Our reading where nothing is public: a starting hand of 6, what the trait icons mean, and that Reed Ambush counts as a steal. There is no solo mode and no advanced setup.</p>
<h3>On this screen</h3><p>Tap a location or a region's card slots for details; tap a Council or the Favour chip for the Great Road and Councils. Tap a card in your hand for a large view and its actions. The dots in the top bar show the seven steps of a round. The gold button at the bottom of the panel is the suggestion of a strong computer player, and the line above it says why.</p>
</details>

</div>`;
function noLessons(){try{GXST.close()}catch(e){}}   // the open lesson list must not lie over the next screen
function setupDrawers(){
  GX.drawer('rulesd','How to play',(()=>{const d=document.createElement('div');d.innerHTML=RULES_HTML();return d})(),true);
  GX.drawer('logd','Log',(()=>{const d=document.createElement('div');d.id='logbody';return d})());
  GX.drawer('boardd','My board and piles',(()=>{const d=document.createElement('div');d.id='boardbody';return d})());
  GX.drawer('musd','Music',(()=>{const d=document.createElement('div');d.id='musbody';return d})());
  GX.drawer('setd','Menu',(()=>{const d=document.createElement('div');d.id='setbody';return d})());
  GX.onShow=id=>{if(id==='logd')renderLog();if(id==='setd')renderMenu();if(id==='boardd')renderBoardDrawer()}}
