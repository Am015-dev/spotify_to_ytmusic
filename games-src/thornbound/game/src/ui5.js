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
    case 'np':sv.np=+t.dataset.v;UI.soloList=0;renderStart();break;
    // solo: the Bramble as the opponent (choice kept in tb_solo, own list in tb_solo_own)
    case 'xp':{const on=xWant(),v=t.dataset.v;xSet(on.includes(v)?on.filter(x=>x!==v):on.concat(v));renderStart();break}
    case 'xall':xSet(t.dataset.v?XDONE:[]);renderStart();break;
    case 'xs':try{localStorage.setItem('tb_strange',t.dataset.v)}catch(e){}renderStart();break;
    case 'adv':try{localStorage.setItem('tb_adv',t.dataset.v)}catch(e){}renderStart();break;
    case 'join':try{localStorage.setItem('tb_join',t.dataset.v)}catch(e){}UI.soloList=0;renderStart();break;
    case 'solop':soloSet(t.dataset.v);UI.soloList=0;renderStart();break;
    case 'solob':UI.soloList=1;renderStart();break;
    case 'soloback':UI.soloList=0;UI.soloOpen=0;renderStart();break;
    case 'solot':UI.soloOpen=UI.soloOpen===+t.dataset.v?0:+t.dataset.v;renderStart();break;
    case 'solog':soloSetSide(+t.dataset.n,t.dataset.v);renderStart();break;
    case 'solos':soloSurprise();renderStart();break;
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
function startFromCfg(c){hideStart();const o={np:c.np,length:c.length,faction:c.faction,levels:c.levels,guide:c.guide,seatFactions:c.seats.map(s=>s.faction),humanSeats:c.humanSeats,sim:c.sim};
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
   '<div class="mrow"><span>Components</span><button class="btn" data-a="boxes">Boxes and cards</button></div>'+
   '<h4>Credits</h4><p class="small">Art, map, cards and icons are original. Pictures painted by Am015-dev, plus procedural drawings. Fonts: Cinzel (Natanael Gama) and EB Garamond (Georg Duffner, Octavio Pardo). Licence: SIL Open Font License 1.1. The game rules follow a published game family. Every name and text here is our own wording. Music by Am015-dev.</p>'}
function renderBoardDrawer(){const el=$('#boardbody');if(!el||!G)return;const s=vs()>=0?vs():0;UI.V=UI.V||TB.stripView(G,vs());
  const P=UI.V.pl[s];let h=popRival(s).replace(/^<div class="pp-h">.*?<\/div><div class="pp-b[^"]*">/,'<div>');h=h.replace(/<\/div>$/,'');
  h+='<h5>Site of Power</h5><div class="piles">'+P.site.map(id=>'<div class="sitec"><button class="hc pk" data-a="hand" data-id="'+id+'" data-owner="'+s+'" data-up="1">'+cardEl(id,64).outerHTML+'</button><small>cost '+cinfo(id).cost+'</small></div>').join('')+'</div>';
  h+='<h5>Discard pile ('+P.disc.length+')</h5><div class="piles">'+P.disc.map(id=>'<span class="th" data-owner="'+s+'" data-up="1">'+cardEl(id,48).outerHTML+'</span>').join('')+'</div>';
  const lost=UI.V.lost;h+='<h5>Lost Pile ('+lost.length+', shared)</h5><div class="piles">'+lost.map(id=>'<span class="th">'+cardEl(id,48).outerHTML+'</span>').join('')+'</div>';
  el.innerHTML=h}
function noLessons(){try{GXST.close()}catch(e){}}   // the open lesson list must not lie over the next screen
function setupDrawers(){
  GX.drawer('logd','Log',(()=>{const d=document.createElement('div');d.id='logbody';return d})());
  GX.drawer('boardd','My board and piles',(()=>{const d=document.createElement('div');d.id='boardbody';return d})());
  GX.drawer('musd','Music',(()=>{const d=document.createElement('div');d.id='musbody';return d})());
  GX.drawer('setd','Menu',(()=>{const d=document.createElement('div');d.id='setbody';return d})());
  GX.onShow=id=>{if(id==='logd')renderLog();if(id==='setd')renderMenu();if(id==='boardd')renderBoardDrawer()}}
