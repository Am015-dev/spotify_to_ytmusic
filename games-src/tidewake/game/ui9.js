// ===================== part 9: help (gx-help kit): coach bubbles the first time, when it matters =====================
// Bubbles: once per phase, short, pointing at the board. The Hint button is ui7.js (hintText): it explains a danger and never picks a tile.
const HLP={quiet:false};
// ---------------------------------------------------------------- pictures for the rules cards (inline SVG in the game's colours)
const HP={
 tile:()=>'<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="8" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><path d="M24 8Q24 30 8 38M40 8Q40 22 56 26M8 22Q30 24 36 56" fill="none" stroke="#c9f2ea" stroke-width="3.5" stroke-linecap="round"/></svg>',
 rot:()=>'<svg viewBox="0 0 64 64"><rect x="14" y="14" width="36" height="36" rx="7" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><path d="M26 14Q26 30 14 36M38 14Q38 24 50 28" fill="none" stroke="#c9f2ea" stroke-width="3" stroke-linecap="round"/><path d="M52 12a22 22 0 0 1 4 18M52 12l-9 1M52 12l1 9" fill="none" stroke="#e3b24b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 junk:(c)=>'<svg viewBox="0 0 64 64"><path d="M8 42h48l-9 13H17z" fill="#8a5a2a" stroke="#14232b" stroke-width="3" stroke-linejoin="round"/><path d="M32 6v36M32 8l18 25H32z" fill="'+(c||'#e8d9a8')+'" stroke="#14232b" stroke-width="3" stroke-linejoin="round"/></svg>',
 mark:()=>'<svg viewBox="0 0 64 64"><rect x="4" y="44" width="56" height="16" rx="5" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><circle cx="32" cy="36" r="9" fill="#e3b24b" stroke="#14232b" stroke-width="3"/><path d="M32 22V6M32 6l-7 8M32 6l7 8" fill="none" stroke="#e3b24b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 crown:()=>'<svg viewBox="0 0 64 64"><path d="M8 48h48l-4-28-13 12-7-19-7 19-13-12z" fill="#e3b24b" stroke="#8a6a1a" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="48" width="48" height="7" rx="2" fill="#c99a35" stroke="#8a6a1a" stroke-width="2"/></svg>',
 line:()=>'<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="8" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><path d="M12 54Q12 32 32 32T52 10" fill="none" stroke="#14232b" stroke-width="10" stroke-linecap="round"/><path d="M12 54Q12 32 32 32T52 10" fill="none" stroke="#ffd24a" stroke-width="5.5" stroke-linecap="round"/><circle cx="12" cy="54" r="6" fill="#fff" stroke="#14232b" stroke-width="3"/></svg>',
 edge:()=>'<svg viewBox="0 0 64 64"><rect x="4" y="30" width="40" height="30" rx="6" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><path d="M14 52Q30 52 30 40T56 20" fill="none" stroke="#ffd24a" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M48 8l12 12M60 8L48 20" stroke="#d8432f" stroke-width="5" stroke-linecap="round"/></svg>',
 crash:()=>'<svg viewBox="0 0 64 64"><path d="M6 44h24l-5 10H11z" fill="#8a5a2a" stroke="#14232b" stroke-width="3" stroke-linejoin="round"/><path d="M58 44H34l5 10h14z" fill="#8a5a2a" stroke="#14232b" stroke-width="3" stroke-linejoin="round"/><path d="M32 8l4 10 10-2-7 8 8 6-11-1-2 11-3-10-10 3 6-9-8-6 11 1z" fill="#d8432f" stroke="#14232b" stroke-width="2" stroke-linejoin="round"/></svg>',
 lev:()=>'<svg viewBox="0 0 64 64"><path d="M6 50C10 28 22 40 28 26S44 16 52 24" fill="none" stroke="#14232b" stroke-width="12" stroke-linecap="round"/><path d="M6 50C10 28 22 40 28 26S44 16 52 24" fill="none" stroke="#3a9a6a" stroke-width="7" stroke-linecap="round"/><circle cx="54" cy="22" r="8" fill="#3a9a6a" stroke="#14232b" stroke-width="3"/><circle cx="56" cy="20" r="2.2" fill="#fff"/><path d="M60 26l4 4" stroke="#14232b" stroke-width="3" stroke-linecap="round"/></svg>',
 wave:()=>'<svg viewBox="0 0 64 64"><path d="M4 22q7-8 14 0t14 0 14 0 14 0M4 36q7-8 14 0t14 0 14 0 14 0M4 50q7-8 14 0t14 0 14 0 14 0" fill="none" stroke="#2d9ba5" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="13" fill="#fff" stroke="#14232b" stroke-width="3"/><text x="32" y="39" text-anchor="middle" font-size="20" font-weight="800" fill="#14232b" font-family="Georgia,serif">2+</text></svg>',
 dice:()=>'<span class="hpdice">'+dieHTML(4,'g')+dieHTML(3,'b')+'</span>',
 cannon:()=>'<svg viewBox="0 0 64 64"><rect x="8" y="28" width="38" height="16" rx="7" fill="#4a4f57" stroke="#14232b" stroke-width="3" transform="rotate(-18 27 36)"/><circle cx="20" cy="48" r="8" fill="#8a5a2a" stroke="#14232b" stroke-width="3"/><circle cx="54" cy="16" r="5" fill="#d8432f" stroke="#14232b" stroke-width="2"/></svg>',
 gate:()=>'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#3b2a6e" stroke="#14232b" stroke-width="3"/><path d="M32 12a20 20 0 1 1-18 12M32 20a12 12 0 1 1-10 8" fill="none" stroke="#c9a8ff" stroke-width="4" stroke-linecap="round"/></svg>',
 swap:()=>'<svg viewBox="0 0 64 64"><rect x="6" y="10" width="22" height="30" rx="4" fill="#1d7c83" stroke="#14232b" stroke-width="3"/><rect x="36" y="24" width="22" height="30" rx="4" fill="#2d9ba5" stroke="#14232b" stroke-width="3"/><path d="M14 50h18M32 50l-6-5M32 50l-6 5M50 16H32M32 16l6-5M32 16l6 5" fill="none" stroke="#e3b24b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 pass:()=>'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="none" stroke="#d8432f" stroke-width="5"/><path d="M16 48L48 16" stroke="#d8432f" stroke-width="5"/></svg>',
 tap:()=>'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="18" fill="rgba(227,178,75,.25)" stroke="#e3b24b" stroke-width="4"/><path d="M30 14v26l-6-5-4 4 14 14h14l4-20-8-2-4-4-4 1-2-4z" fill="#fff" stroke="#14232b" stroke-width="2.5" stroke-linejoin="round"/></svg>'
};
function hpics(items){return '<div class="gxh-pics">'+items.map(it=>it==='>'?'<span class="gxh-ar">&rarr;</span>':'<figure>'+(HP[it[0]]?HP[it[0]](it[2]):'')+(it[1]?'<figcaption>'+it[1]+'</figcaption>':'')+'</figure>').join('')+'</div>'}
// ---------------------------------------------------------------- where things are (the first one on screen that nothing covers)
const hq=(...sels)=>()=>{for(const s of sels){for(const e of document.querySelectorAll(s)){if(e.closest('[hidden]'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
  const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const h=document.elementFromPoint(x,y);if(h&&(e===h||e.contains(h)))return e}}return null};
// like hq, but scrolls the element into view first when it sits outside the screen (a long question card)
const hqv=(...sels)=>()=>{for(const s of sels){const e=document.querySelector(s);if(!e||e.closest('[hidden]'))continue;let r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
  if(r.top<0||r.bottom>innerHeight){try{e.scrollIntoView({block:'nearest'})}catch(x){}r=e.getBoundingClientRect()}
  const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)continue;const h=document.elementFromPoint(x,y);if(h&&(e===h||e.contains(h)))return e}return null};
// a world point on the board -> screen position (the same projection the gold marks and the route use)
function hproj(wx,wz,wy){try{const P=ovMakeProj();const bd=$('#board');if(!P||!bd)return null;const B=bd.getBoundingClientRect();const p=P(wx,wy==null?.05:wy,wz);return p?{x:B.left+p[0],y:B.top+p[1]}:null}catch(e){return null}}
// the start mark nearest the bottom middle of the screen (an example for the first bubble, not advice)
function hlpPipExample(){try{const d=sideToAct();const info=startInfo(d);let best=null,bd=1e9;
  for(const o of info){const p=hproj(o.w[0],o.w[1]);if(!p)continue;const dd=Math.abs(p.x-innerWidth/2)*.6+Math.abs(p.y-innerHeight*.55);if(dd<bd){bd=dd;best=p}}return best}catch(e){return null}}
const HLP_STEPS={
 start:{target:hq('#ps .tray'),title:'Your start',text:'Every square on the edge has marks. Yours stays there until your first tile.',pic:()=>HP.mark()},
 lay:{target:hq('#ps .ps-tiles'),title:'Lay a tile',text:'Tap one, turn it, place it. Your junk sails its line.',pic:()=>HP.tile()},
 nolay:{target:hq('#ps .ps-x .pb','#ps .ps-ctl .pb','#pin .row .btn','#main .row .btn'),title:'Nothing to lay',text:'No tile fits. Tap Pass, or use a Rift Gate or Deck Cannon if you have one.',pic:()=>HP.pass()},
 doom:{target:hq('#pc [data-qkind] h4','#main [data-qkind] h4'),title:'Junk in danger',text:'A leviathan is about to sink you. Pick a rescue below, or Accept.',pic:()=>HP.lev()},
 cannon:{target:hq('#pc [data-qkind] h4','#main [data-qkind] h4'),title:'A Deck Cannon',text:'Keep it to shoot a leviathan later, or discard it and draw a different tile.',pic:()=>HP.cannon()},
 bonus:{target:hq('#pc [data-qkind] h4','#main [data-qkind] h4'),title:'Sunken crews\' tiles',text:'Swap one of your tiles for a sunken crew\'s tile, or keep your hand.',pic:()=>HP.swap()},
 gate:{target:hq('#pc [data-qkind] h4','#main [data-qkind] h4'),title:'Rift Gate landing',text:'Tap an option below to choose where the Rift Gate puts you.',pic:()=>HP.gate()}
};
// ---------------------------------------------------------------- phases
// who may decide on the board right now (a seat), or null when the sea is moving, a card is up, or it is not your turn
function hlpSeat(){if(!G||!UI.started||G.over||UI.busy)return null;const st=$('#start');if(st&&!st.hidden)return null;if(GX.open)return null;
  const d=sideToAct();if(d<0||!G.seats[d].human||mustPass(d))return null;if(NET.on&&d!==NET.mySeat)return null;
  if(!G.q&&UI.sunk&&UI.sunk.length)return null;if(PH.on&&PH.cur&&PH.cur.block&&PH.cur.kind!=='q')return null;return d}
const HLP_Q={doom:'doom',cannonDraw:'cannon',bonus:'bonus',gateSq:'gate',gatePlace:'gate',gateWake:'gate'};
function hlpPhaseRaw(){const d=hlpSeat();if(d==null)return null;
  if(G.q)return HLP_Q[G.q.kind]||null;
  if(G.phase==='setup')return 'start';
  if(G.phase==='play'&&G.step==='act')return UI.canPlace?'lay':'nolay';
  return null}
const hlpPhase=()=>{try{return hlpPhaseRaw()}catch(e){return null}};
// ---------------------------------------------------------------- wiring
let _hlpInit=false;
function hlpInit(){if(_hlpInit||typeof GXH==='undefined')return;_hlpInit=true;
  GXH.init({game:'tidewake',defaultOn:true,tapFirst:true,beside:true,steps:HLP_STEPS,avoid:'.opip,.oring,.ostop,#ps button.pt,#ps .pb:not(.zoom),#ppop .pb,#ppop .ph-t,#pc .btn,#pin .hc,#pin .btn,#dockbody .btn'});
  {const rl=()=>{try{GXH.relayout()}catch(_){}};addEventListener('resize',()=>{[120,250,450,700].forEach(t=>setTimeout(rl,t))});addEventListener('orientationchange',()=>{[120,250,450,700].forEach(t=>setTimeout(rl,t))})}   // pips re-flow after the bubble: place the bubble again once the board settles
}
function hlpAfter(){hlpInit();if(typeof GXH==='undefined'||UI.fg||HLP.quiet||UI.tut||!GXH.enabled()||document.querySelector('.gxt-end,.gxt-bub')||(typeof GXT!=='undefined'&&GXT.running&&GXT.running())||(typeof tutOn==='function'&&tutOn()))return;
  // the first tips (pick a start, lay a tile) are told in the tray, never in a bubble over the chart
  const p=hlpPhase();GXH.phase(p==='start'||p==='lay'?null:p)}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{hlpAfter()}catch(e){console.error(e)}return r};
 const _pa=phAfter;phAfter=function(){const r=_pa.apply(this,arguments);try{hlpAfter()}catch(e){console.error(e)}return r}}
hlpInit();

