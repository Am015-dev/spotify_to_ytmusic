
// ===================== part 7: phone layout (board first, tap to play, pop-ups) =====================
// Only active when html.ph is set (short side <= 500 px, or a touch screen <= 600 px; ?phone=1 / ?phone=0 force it). Desktop and tablets never touch this code.
const PH={on:false,land:false,pop:null,pd:null,zoom:false,zk:'',cur:null,mphHide:null,ovHide:null,swipeT:0,tmr:0,strip:'',pop_h:'',toast:''};
const wide=()=>document.documentElement.classList.contains('ph-w');
const PH_REGION=[-4.34,4.34,-4.34,4.34];   // the whole board: the 1-6 edge numbers sit inside the frame
const PH_ICO={tile:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 4q0 8 8 8M4 14q6 0 6 6"/></svg>',mon:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17c2-6 5-8 9-8 3 0 4-3 7-3-1 2-1 3 0 4-2 1-2 3-3 4 3 0 4 2 5 4-3-1-5-2-7-1-3 1-6 1-11 0zM9 12h.01"/></svg>',zoom:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',rl:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4"/></svg>',rr:'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.5-5.4M19 4v4h-4"/></svg>'};
function phDetect(){return true}   // one layout for every screen: board first, my tiles at my edge
function phInsets(){try{const P=new URLSearchParams(location.search);if(P.has('safe')){const a=P.get('safe').split(',').map(Number);return {t:a[0]||0,r:a[1]||0,b:a[2]||0,l:a[3]||0}}
  let p=document.getElementById('phprobe');if(!p){p=document.createElement('div');p.id='phprobe';p.setAttribute('aria-hidden','true');p.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';document.body.appendChild(p)}
  const c=getComputedStyle(p);return {t:parseFloat(c.paddingTop)||0,r:parseFloat(c.paddingRight)||0,b:parseFloat(c.paddingBottom)||0,l:parseFloat(c.paddingLeft)||0}}catch(e){return {t:0,r:0,b:0,l:0}}}
function phApply(){const R=document.documentElement;const was=PH.on;PH.on=true;R.classList.add('ph');
  const w=innerWidth,h=innerHeight,I=phInsets(),bar=48;PH.land=w>h;
  // IPHONE-BAND: keep only the part of each inset the viewport really reaches (page placed below the status bar = no empty top band)
  try{const sw=screen.width,sh=screen.height,out=Math.max(0,(PH.land?Math.min(sw,sh):Math.max(sw,sh))-h),t0=I.t;I.t=Math.max(0,t0-out);I.b=Math.max(0,I.b-Math.max(0,out-t0))}catch(e){}
  const W=w-I.l-I.r,H=h-I.t-I.b,les=R.classList.contains('twl');
  const bs=PH.land?Math.min(H,W-Math.max(300,Math.min(560,W*.36))):Math.min(W,H-bar-(les?(H<620?250:300):H<620?204:250),H*.7);
  // my tiles: as large as the room under (or beside) the board allows
  const pt=PH.land?(h>=600?Math.min((W-bs-196)/3,H*.27,290):Math.min(84,(H-170)/2.2)):Math.min((W-56)/3,H-bar-bs-(les?196:H<620?142:150),190);
  R.classList.toggle('ph-l',PH.land);R.classList.toggle('ph-p',!PH.land);R.classList.toggle('ph-w',PH.land&&h>=600&&w>=1000);
  R.style.setProperty('--bs',Math.max(200,Math.floor(bs))+'px');R.style.setProperty('--pt',Math.max(56,Math.floor(pt))+'px');R.style.setProperty('--sat',I.t+'px');R.style.setProperty('--sar',I.r+'px');R.style.setProperty('--sab',I.b+'px');R.style.setProperty('--sal',I.l+'px');return true}
// ---------- camera: flat top-down, the 7x7 board + edge numbers fill the square ----------
function phZoom(){if(!PH.on||!kitOk())return;let c=null,r=null;
  if(PH.zoom&&G&&UI.started){const vs=viewSeat(),sd=sideToAct(),i=vs>=0?vs:sd;let S=i>=0?G.ships[i]:null;let p=S&&shipPos(S);if(!p){S=G.ships.find(x=>shipPos(x));p=S&&shipPos(S)}if(p){c=p.c;r=p.r}}
  const key=c!=null?c+','+r:'';if(key===PH.zk)return;PH.zk=key;try{if(key)TWKit.focus(c,r,1.7);else TWKit.focus(null)}catch(e){}}
// ---------- mini tile with the route highlighted ----------
const PH_P=[[1/3,0],[2/3,0],[1,1/3],[1,2/3],[2/3,1],[1/3,1],[0,2/3],[0,1/3]],PH_N=[[0,1],[0,1],[-1,0],[-1,0],[0,-1],[0,-1],[1,0],[1,0]];
function phD(a,b){const pa=PH_P[a],pb=PH_P[b],na=PH_N[a],nb=PH_N[b],dd=Math.hypot(pa[0]-pb[0],pa[1]-pb[1]),k=Math.min(.5,Math.max(.17,dd*.55));const f=p=>(6+p[0]*88).toFixed(1)+' '+(6+p[1]*88).toFixed(1);
  return 'M'+f(pa)+'C'+f([pa[0]+na[0]*k,pa[1]+na[1]*k])+' '+f([pb[0]+nb[0]*k,pb[1]+nb[1]*k])+' '+f(pb)}
function phMini(card,rot,A){const ps=TWKit.rotate(BASE_PATHS[CUR_TYPE[card]],rot||0);const st=A&&A.steps&&A.steps[0];const en=st?st.from:-1,ex=st?st.to:-1,bad=A&&A.bad;
  let s=`<svg class="mini" viewBox="0 0 100 100" aria-hidden="true"><rect x="2" y="2" width="96" height="96" rx="11" fill="#1d7c83" stroke="#14232b" stroke-width="3"/>`;
  for(const [a,b] of ps){if(!((a===en&&b===ex)||(a===ex&&b===en)))s+=`<path d="${phD(a,b)}" fill="none" stroke="#c9f2ea" stroke-opacity=".8" stroke-width="3.4" stroke-linecap="round"/>`}
  if(st){const col=bad?'#ff4b36':'#ffd24a',d=phD(en,ex);const q=PH_P[ex],o=PH_N[ex],px=6+q[0]*88,py=6+q[1]*88,tx=px-o[0]*9,ty=py-o[1]*9,nx=-o[1]*7,ny=o[0]*7,bx=px+o[0]*1,by=py+o[1]*1;
    s+=`<path d="${d}" fill="none" stroke="#14232b" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="6.5" stroke-linecap="round"/>`;
    s+=`<polygon points="${tx.toFixed(1)},${ty.toFixed(1)} ${(bx+nx).toFixed(1)},${(by+ny).toFixed(1)} ${(bx-nx).toFixed(1)},${(by-ny).toFixed(1)}" fill="${col}" stroke="#14232b" stroke-width="2"/>`;
    const e=PH_P[en];s+=`<circle cx="${6+e[0]*88}" cy="${6+e[1]*88}" r="6.5" fill="#fff" stroke="#14232b" stroke-width="3"/>`}
  return s+'</svg>'}
function phWhy(A){if(!A)return '';if(A.coll)return 'collision';if(A.st==='edge')return 'off the edge';if(A.st==='mon')return 'hits a monster';if(A.st==='gate')return 'Rift Gate';if(A.st==='ok')return (A.n||1)+(A.n>1?' currents':' current')+(A.mons&&A.mons.length?' · monster near':'');return ''}
// why a tile cannot go down this way (R34: a tap on an X tile gave no sign): a short line in the strip
function phCantMsg(m,seat){try{if(!m||m.a!=='place')return '';const A=analyse(knowledge(seat),seat,m);if(!A||!A.bad)return '';
  return "Can't: "+(A.coll?'another junk is in the way':A.st==='mon'?'a leviathan is ahead':A.st==='edge'?'no room ahead':'that way sinks you')+'. Turn the tile.'}catch(e){return ''}}
function phCardNote(){if(!PH.on||!UI.sel||UI.busy)return;const d=sideToAct();PH.toast=phCantMsg({a:'place',t:UI.sel.t,r:UI.sel.r,s:UI.sel.s},d)}
// ---------- what the player may do right now ----------
function phPlaceCtx(){if(!G||!UI.started||G.over||UI.busy)return null;const d=sideToAct();if(d<0||!G.seats[d].human||mustPass(d))return null;if(NET.on&&d!==NET.mySeat)return null;if(G.q||G.phase!=='play'||G.step!=='act')return null;
  const K=knowledge(d);return {d,K,hand:K.hands[d],sel:UI.sel,pl:(UI.moves||[]).filter(m=>m.a==='place')}}
function phExtras(c){const mv=UI.moves||[];const cm={};for(const x of mv.filter(m=>m.a==='cannon')){const k=x.m+':'+x.s;if(!cm[k])cm[k]=x}let h='';
  for(const x of Object.values(cm))h+=`<button class="pb pri" data-a="cannon" data-t="${x.t}" data-m="${x.m}" data-s="${x.s}">Fire at ${esc(levName(x.m))}</button>`;
  const gs={};for(const g of mv.filter(m=>m.a==='gate')){const k=g.t+':'+g.s;if(gs[k])continue;gs[k]=1;h+=`<button class="pb pri" data-a="gate" data-t="${g.t}" data-s="${g.s}">Open the gate${g.s!==c.d?' for '+esc(nm(g.s)):''}</button>`}
  if(mv.find(m=>m.a==='pass'))h+=`<button class="pb" data-a="pass">Pass</button>`;return h}
function phTargets(c){const fr=[...new Set(c.pl.map(m=>m.s))];if(fr.length<2)return '';return `<div class="ps-for">${fr.map(s=>`<button class="pb${c.sel&&c.sel.s===s?' on':''}" data-a="target" data-s="${s}" aria-pressed="${c.sel&&c.sel.s===s?'true':'false'}">${dot(s)} ${esc(nm(s))}</button>`).join('')}</div>`}
// ---------- the control strip ----------
// your tiles stay in view (not tappable) while the dice roll and the rivals move, so the panel never empties before your turn
function phIdleHand(){const me=youSeat();if(me<0||hotSeat()||!G.ships[me].alive)return '';const h=G.hands[me]||[];if(!h.length)return '';
  return `<div class="ps-main"><div class="ps-tiles idle" aria-hidden="true">${h.map((c,t)=>`<span class="pt">${isCur(c)?`<img alt="" src="${TWKit.cardURL(BASE_PATHS[CUR_TYPE[c]],{rot:0,size:80,uid:'h'+t})}">`:isGate(c)?gateArt():cannonArt()}</span>`).join('')}</div></div>`}
// the dice tray: the dice of this step and, in words, what just happened (who did what, with which result)
// Three dice live in the tray: gold = column, blue = row, white = a leviathan's own die. They lie where they fell until they are rolled again.
function trayHTML(cap,o){o=o||{};const T=UI.tray,r=UI.rest=UI.rest||{g:1,b:1,r:1},live={};if(T)for(const x of T.dice){r[x[1]]=x[0];live[x[1]]=1}
  const dice=G.opts.noMon?`<span class="felt who">${dot(o.who!=null?o.who:Math.max(0,UI.curTurn!=null?UI.curTurn:UI.actor||0))}</span>`:`<span class="felt">${['g','b','r'].map(k=>dieHTML(r[k],k,!!(T&&T.roll&&live[k])).replace('class="die','class="die'+(live[k]?' live':''))).join('')}</span>`;
  return `<div class="tray${o.bad?' bad':''}">${dice}<div class="cap ps-line" ${o.log===false?'':'data-gx="logd" title="Tap for the log"'}>${cap}</div>${o.btn||''}</div>`}
// the dice of the last roll rest next to "Your turn"
function phStripHTML(){if(!G||!UI.started)return '';for(const e of document.querySelectorAll('[data-shoal]'))e.style.display=G.opts.noMon?'none':'';const d=sideToAct(),me=youSeat(),mats=wide()?matsHTML():'',slot=lessonOn()?'<div class="ps-slot"></div>':'';
  const c0=UI.res,said=c0&&c0.text?esc(c0.text):'',bad=!!(c0&&c0.cls==='bad');const out=(tray,rest)=>mats+'<div class="mymat">'+slot+(slot&&!wide()&&!UI.busy?'':tray)+(slot&&!wide()&&UI.busy?'':rest||'')+'</div>';
  if(UI.charmAsk&&!UI.busy)return out(trayHTML('',{log:false}));
  if(G.over&&!UI.busy)return out(trayHTML('<b>The voyage is over.</b>'),`<div class="ps-main"><div class="ps-ctl">${PH.ovHide===G.over?'<button class="pb pri" data-ph="showover">See the result</button>':''}<button class="pb" data-a="again">Play again</button></div></div>`);
  if(UI.busy){const meOut=humans().length===1&&!NET.on&&me>=0&&G.ships[me]&&!G.ships[me].alive,mineNow=UI.curTurn===me;
    if(UI.rollWait)return out(trayHTML('<b>Your turn.</b> A 6, 7 or 8 wakes the leviathans.',{log:false}),phIdleHand()+'<div class="ps-ctl solo"><button class="pb pri" data-a="roll">Roll the dice</button></div>');
    return out(trayHTML(said||'The sea moves.',{bad}),phIdleHand()+`<div class="ps-ctl solo"><button class="pb" data-a="skip">${G.over?'Skip to the end':meOut?'See the result':humans().length===1&&!NET.on&&!mineNow?'Skip to my turn':'Skip'}</button></div>`)}
  if(d<0)return out(trayHTML('The sea moves.'));
  const dh=G.seats[d].human,name=`<b>${esc(nm(d))}</b>`;
  if(NET.on&&dh&&d!==NET.mySeat)return out(trayHTML(name+' is deciding.',{who:d}),phIdleHand());
  if(dh&&mustPass(d))return out(trayHTML('Pass the device to '+name+'.',{who:d}));
  if(!dh)return out(trayHTML(name+(G.phase==='setup'?' picks a start.':' picks a tile.'),{who:d}),phIdleHand()+`<div class="ps-ctl solo">${UI.pause||!humans().length?`<button class="pb" data-a="pause">${UI.pause?'Resume':'Pause'}</button>`:humans().length===1&&!NET.on?'<button class="pb" data-a="skip">Skip to my turn</button>':''}</div>`);
  const who=hotSeat()?name+': ':'';
  if(G.q)return out(trayHTML(who+'Answer the card.',{who:d}));
  if(G.phase==='setup'){if(PH.pop==='start')return out(trayHTML('<b>Start here?</b> Tap again: other mark.',{who:d,log:false}),phIdleHand()+'<div class="ps-ctl solo"></div>');let best='';try{const sb=!lessonOn()&&(!hotSeat()||humans().length===1)?safeStart(knowledge(d),d):null,m=sb&&sb.m;if(m&&m.a==='start')best=`<button class="pb" data-a="startmark" data-x="${m.x}" data-y="${m.y}" data-e="${m.e}" aria-label="Safest start: ${riskPct(sb.r1)} chance a leviathan blocks or sinks you before your first turn">Pick the safest start for me</button>`}catch(e){}
    return out(trayHTML(PH.toast?esc(PH.toast):who+'<b>Tap a square on the edge</b> to start there.',{who:d,log:false}),phIdleHand()+`<div class="ps-ctl solo">${best}</div>`)}
  const c=phPlaceCtx();if(!c)return out(trayHTML('The sea moves.'));
  const {d:dd,K,hand,sel,pl}=c,can=pl.length>0&&!!sel;let tiles='';let rm=null;try{rm=can&&!UI.tut&&!lessonOn()?recMove(dd):null}catch(e){}
  hand.forEach((card,t)=>{const on=can&&sel.t===t;
    if(isCur(card)){const r=sel?(sel.t===t?sel.r:phRot(t)):0;let bd='',lab='';if(can){const A=analyse(K,dd,{a:'place',t,r,s:sel.s});const re=recEntry({t,r,s:sel.s});const rk=re&&re.info.rk!=null?re.info.rk>=.15:!!phRisk(K,A);const bm=rm&&rm.a==='place'&&rm.t===t,bs=bm&&rm.r===r&&!A.bad;
        bd=A.bad?'<i class="bd sink">Sinks</i>':bs?'<i class="bd best">Safest</i>':rk&&!lessonOn()?'<i class="bd risk">Risky</i>':'';lab=(bs?', best move':bm?', best tile: turn it':'')+(A.bad?', sinks':re&&re.info.rk!=null?', '+riskPct(re.info.rk)+' leviathan risk before your next turn':rk?', a leviathan could swim onto your path next roll':', does not sink now')}
      tiles+=`<button class="pt${on?' sel':''}" data-a="card" data-t="${t}" data-owner="${dd}" data-up="1" aria-label="Tile ${t+1}${lab}"><img alt="" src="${TWKit.cardURL(BASE_PATHS[CUR_TYPE[card]],{rot:r,size:80,uid:'s'+t})}">${bd}</button>`}
    else tiles+=`<button class="pt sp${on?' sel':''}" data-a="card" data-t="${t}" data-owner="${dd}" data-up="1" aria-label="${isGate(card)?'Rift Gate':'Deck Cannon'}">${isGate(card)?gateArt():cannonArt()}<i class="bd nm">${isGate(card)?'Gate':'Cannon'}</i></button>`});
  let ctl='',ext=phExtras(c),note={h:'Pick an option.',full:''};const held=sel&&hand[sel.t];
  if(can&&isGate(held))note.h=ext?'<b>Rift Gate:</b> the dice throw your junk to another square.':'The Rift Gate cannot open here.';
  else if(can&&isCannon(held))note.h=ext?'<b>Deck Cannon:</b> fire it now, or keep it for danger.':'<b>Deck Cannon:</b> no leviathan is next to you. It waits for danger.';
  else if(can)ext='';
  if(can&&isCur(hand[sel.t])){const m={a:'place',t:sel.t,r:sel.r,s:sel.s},err=legal(m,dd);note=phTileNote(K,dd,hand,sel,rm);
    ctl=`<button class="pb" data-a="rot" data-d="1" title="Turn right (R)">${PH_ICO.rr}<span class="lbl">Turn</span></button><button class="pb pri" data-a="place"${err?' disabled':''}>Place</button>${rm&&!note.best?'<button class="pb" data-a="sugg">Safest</button>':''}`}
  const why=note.full?`<button class="pb small sdet" data-ph="stardet" aria-label="Why" aria-expanded="${PH.det?'true':'false'}">Why?</button>`:'';
  const tg=phTargets(c),keep=PH.toast||(PH.det&&note.full);
  if(tg&&!keep)return out(trayHTML('<b>Lay for</b> '+tg,{who:dd,log:false,btn:wide()?why:''}),`<div class="ps-main"><div class="ps-tiles">${tiles}</div><div class="ps-ctl">${ctl}${ext}</div></div>`);
  return out(trayHTML((PH.toast?esc(PH.toast):PH.det&&note.full?note.full:who+note.h),{who:dd,log:false,btn:PH.toast?'':why}),`<div class="ps-main"><div class="ps-tiles">${tiles}</div>${wide()?tg:''}<div class="ps-ctl">${ctl}${ext}</div></div>`)}
const lessonOn=()=>{try{return !!(typeof GXST!=='undefined'&&GXST.active())}catch(e){return false}};
// the other captains' mats across the table: who they are, afloat or sunk, and their tiles face down
function matsHTML(){const me=youSeat();return `<div class="ps-rivals">${G.order.filter(i=>i!==me||hotSeat()).map(i=>{const S=G.ships[i],n=(G.hands[i]||[]).length,now=(UI.busy&&UI.curTurn===i&&G.phase!=='setup')||(!UI.busy&&sideToAct()===i),f=faceOf(nm(i)),pic=f||junkURL(colIx(i),{uid:'mt'+i});
    return `<button type="button" class="mat${S.alive?'':' sunk'}${now?' now':''}" data-gx="crewd"><img class="face${f?'':' boat'}" alt="" src="${pic}"><span class="who">${dot(i)}<b>${esc(nm(i))}</b>${G.team&&me>=0?`<em>${G.team[i]===G.team[me]?'Your partner':'Rival'}</em>`:''}</span>${S.alive?`<span class="backs" aria-label="${n} tiles">${Array(n).fill(cardBack()).join('')}</span>`:'<span class="gone">Sunk</span>'}</button>`}).join('')}</div>`}
function phStrip(){const el=$('#ps');if(!el)return;const h=phStripHTML()+(G&&UI.started&&(G.variant==='solo'||G.variant==='easysolo')&&!G.over?phGoal():'');if(h!==PH.strip){PH.strip=h;el.innerHTML=h}}
// "safe now, but...": a leviathan whose own arrows can bring it onto the square in front of where you stop, or onto your tile, on its next wake roll
function phRisk(K,A){if(!A||A.bad||!A.end)return null;const sq=[A.end];if(A.on)sq.push(A.on);const out=[];let safe=1;for(const id of A.mons||[]){const m=K.mons.find(x=>x.id===id&&x.k==='L');const f=m?monHits(m,sq):[];if(f.length){out.push({id,f});safe*=1-f.length/6}}
  if(!out.length)return null;out.pct=Math.round(16/36*(1-safe)*100);return out.pct>=14?out:null}
// what one placement does: sinks you / sinks a rival / the counted chance a leviathan sinks or blocks you before your next turn / rival pushed to the edge
function recEntry(m){const a=UI.recA||[];return a.find(x=>x.m.a==='place'&&x.m.t===m.t&&x.m.r===m.r&&x.m.s===m.s)||null}
function phNote(K,d,m){const A=analyse(K,d,m);const o={A,bad:A.bad,rk:null,sinks:[],push:[],e:null};
  for(const x of A.others)if(x.coll||x.st==='edge'||x.st==='mon')o.sinks.push(x.i);if(A.bad)return o;
  try{const h=hypo(K,K.ships[m.s],K.hands[d][m.t],m.r),S=h.B.ships[m.s];o.e=recEntry(m);
    if(o.e&&o.e.info.rk!=null)o.rk=o.e.info.rk;else if(S&&S.alive&&S.x!=null)o.rk=sinkRisk(h.B,d);
    if(S&&S.x!=null)o.end=[S.x,S.y];
    for(const x of A.others){if(o.sinks.includes(x.i))continue;const R=h.B.ships[x.i];if(R&&R.alive&&R.x!=null&&Math.min(R.x,R.y,BW-1-R.x,BW-1-R.y)===0)o.push.push(x.i)}}catch(e){}
  o.pc=o.rk==null?0:Math.round(o.rk*100);return o}
function phNoteTxt(o){if(o.bad)return 'sinks you';const p=[];if(o.sinks.length)p.push('sinks '+o.sinks.map(i=>esc(nm(i))).join(' and ')+'!');
  if(o.rk!=null)p.push(riskWord(o.rk));if(o.e&&o.e.info.n===0)p.push('and next turn you depend on the tile you draw');if(o.push.length)p.push('pushes '+o.push.map(i=>esc(nm(i))).join(' and ')+' to the edge');return p.join(', ')}
// why the star beats a move with the same rounded risk: the real tie-break, in words
function phWhyBest(K,b,o){if(!b||!o||b.bad)return '';if(b.pc<o.pc)return '';const bi=b.e&&b.e.info,oi=o.e&&o.e.info;
  if(b.sinks.length>o.sinks.length)return 'it sinks a rival';
  if(bi&&oi&&bi.n!=null&&oi.n!=null&&bi.n!==oi.n)return `it leaves ${bi.n} safe placement${bi.n===1?'':'s'} for your next turn (this way: ${oi.n})`;
  if(bi&&oi&&bi.s2!=null&&oi.s2!=null&&Math.round((1-bi.s2)*100)<Math.round((1-oi.s2)*100))return `less chance of being boxed in after that (${Math.round((1-bi.s2)*100)}% vs ${Math.round((1-oi.s2)*100)}%)`;
  const ed=q=>q?Math.min(q[0],q[1],BW-1-q[0],BW-1-q[1]):0;if(b.end&&o.end&&ed(b.end)>ed(o.end))return 'it stops farther from the edge';
  if(b.end&&o.end&&distMon(K,b.end)>distMon(K,o.end))return 'it stops farther from the leviathans';
  return 'same odds; either is fine'}
// the line under the tiles: what the chosen tile does, and the ★ best move with its real reason when this one is worse or only equal
function phTileNote(K,d,hand,sel,rm){const N={h:'Drag a tile onto your junk, or tap Place.',full:'',best:false};try{
  const m={a:'place',t:sel.t,r:sel.r,s:sel.s};const o=phNote(K,d,m);if(lessonOn()||UI.tut){if(o.bad)N.h='<b>This way sinks you.</b> Turn the tile.';return N}
  if(GXH.enabled()&&(lsGet('tw_laid',0)<2)){N.h=o.bad?'<b>This way sinks you.</b> Tap the tile to turn it.':'Tap a tile to turn it, then Place. Your junk sails its line.';return N}
  N.best=!!(rm&&rm.a==='place'&&rm.t===m.t&&rm.r===m.r&&rm.s===m.s);const pc=x=>riskPct(x.rk)||'0%',dg=dangerMons(),near=dg.length?`<b class="warn-l">${esc(levName(dg[0].id))} is close.</b> `:'';
  const hit=o.sinks.length?`<b>This sinks ${o.sinks.map(i=>esc(nm(i))).join(' and ')}!</b> `:'';
  N.h=o.bad?'<b class="warn-l">This way sinks you.</b> Turn the tile.':hit+(hit?'':near)+(N.best?`Safest move: ${pc(o)} risk.`:`${pc(o)} risk this way.`);
  if(G.opts.noMon){if(!o.bad)N.h=hit||'No leviathans here. Keep off the edge.';return N}   // calm sea: there is no risk to talk about
  N.full=(N.best?'<b>Safest move:</b> ':'This way: ')+phNoteTxt(o)+'.';
  if(!N.best&&rm&&rm.a==='place'){const ob=phNote(K,d,rm);if(!ob.bad){if(!o.bad&&!hit)N.h=near+`${pc(o)} risk this way. ${rm.t===m.t?'Turned right':'Tile '+(rm.t+1)}: ${pc(ob)}.`;const w=o.bad?'':phWhyBest(K,ob,o);N.full+=` <b>Best: ${rm.t===m.t?'turn this tile':'tile '+(rm.t+1)}</b>, ${phNoteTxt(ob)}${w?' ('+w+')':''}.`}}}catch(e){console.error(e)}return N}
// each tile keeps its own turn (Turn used to turn all three previews at once)
function phRot(t){return (UI.rots&&UI.rots[t])||0}
function phSelTile(t){if(!UI.sel)return;UI.rots=UI.rots||[];UI.rots[UI.sel.t]=UI.sel.r;UI.sel.t=t;UI.sel.r=phRot(t)}
// whose turn it is, in plain words
// the danger warning: a leviathan one move from your bow square or your tile (it strikes only on a roll of 6, 7 or 8)
function dangerMons(){const me=youSeat();if(me<0||hotSeat()||!G||G.phase!=='play'||UI.tut)return [];const S=G.ships[me];if(!S||!S.alive||S.x==null)return [];
  const sq=[[S.x,S.y]];if(S.on)sq.push(S.on);return G.mons.filter(m=>m.k==='L'&&monHits(m,sq).length)}
function phWhose(i){const me=youSeat();return (i===me&&me>=0&&!hotSeat()?'<b>Your turn</b>'+'':'<b>'+esc(nm(i))+"'s turn</b>")}
// what to do with the tiles: pick, turn, place; and when every tile sinks this way round, say that turning can fix it
// the goal in one sentence + 3 bullets (Learn to play first screen, Goal card, title)
const TW_GOAL=['Last junk afloat wins the lantern.','Lay a tile, sail its line.','Edge or leviathan sinks you.','Two junks forced onto one spot both sink.'];
function goalCardHTML(){return `<div class="gxt-endc twgoal"><div class="gxt-et">${TW_GOAL[0]}</div><ul>${TW_GOAL.slice(1).map(x=>`<li>${x}</li>`).join('')}</ul><div class="gxt-eb"><button type="button" class="gxt-b pri" data-goalok>Got it</button></div></div>`}
function openGoal(){const o=document.getElementById('twgoal');if(o){o.remove();return}const d=document.createElement('div');d.id='twgoal';d.className='gxt-end';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Goal');d.innerHTML=goalCardHTML();document.body.appendChild(d);
  const close=()=>{d.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',k);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-goalok]')){e.stopPropagation();close()}});const b=d.querySelector('[data-goalok]');try{b.focus()}catch(e){}}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-goal]');if(g){e.stopPropagation();g.setAttribute('aria-expanded',g.getAttribute('aria-expanded')==='true'?'false':'true');openGoal()}},true);
// the goal and the race, always on screen: who is still afloat
function phGoal(){if(!G||!UI.started||G.phase==='setup'&&!G.turn)return '';const so=G.variant==='solo',es=G.variant==='easysolo';const me=youSeat();
  if(so||es){const toRise=G.mdeck.filter(x=>x<10).length,L=G.mons.filter(m=>m.k==='L').length;return `<div class="ps-goal" data-goal>${so?`Goal: outlast every leviathan &middot; ${toRise} still to rise, ${L} on the board`:`Goal: stay afloat until turn ${G.opts.goal} (now ${G.turn})`}</div>`}
  const lab=i=>`${dot(i)}${i===me&&me>=0&&!hotSeat()?'You':esc(nm(i))}`;const up=G.order.filter(i=>G.ships[i].alive),dn=G.order.filter(i=>!G.ships[i].alive);
  return `<button type="button" class="ps-goal" data-goal aria-label="Goal: be the last junk still afloat. Tap for the rules in short."><span class="gl">Goal<span class="gl2">: last junk afloat</span></span><span class="race">${up.map(lab).join('')}${dn.length?`<s>${dn.map(lab).join('')}</s>`:''}</span></button>`}
// ---------- the pop-up: tiles / info / start marks (lives in the free zone next to the board, never over it) ----------
function phTilesHTML(c){const {d,K,hand,sel,pl}=c;if(!pl.length||!sel)return '';const multi=hotSeat()||humans().length>1;
  const m={a:'place',t:sel.t,r:sel.r,s:sel.s};let selA=null,tiles='';
  hand.forEach((card,t)=>{const on=sel.t===t;
    if(isCur(card)){const rr=on?sel.r:phRot(t);const A=analyse(K,d,{a:'place',t,r:rr,s:sel.s});if(on)selA=A;
      tiles+=`<button class="ph-t${on?' sel':''}" data-ph="pcard" data-t="${t}" data-owner="${d}" data-up="1" aria-label="Tile ${t+1}: ${A.bad?'sinks':'safe'}, ${phWhy(A)}">${phMini(card,rr,A)}<span class="bd ${A.bad?'sink':phRisk(K,A)?'risk':'safe'}">${A.bad?'SINKS':phRisk(K,A)?'RISKY':'SAFE'}</span><small>${esc(phWhy(A))}</small></button>`}
    else tiles+=`<button class="ph-t sp${on?' sel':''}" data-ph="pcard" data-t="${t}" data-owner="${d}" data-up="1" aria-label="${isGate(card)?'Rift Gate':'Deck Cannon'}">${isGate(card)?gateArt():cannonArt()}<span class="bd">${isGate(card)?'GATE':'CANNON'}</span></button>`});
  const cur=isCur(hand[sel.t]);const err=cur?legal(m,d):'';
  return `<div class="ph-head"><b>${multi?esc(nm(d))+': lay':'Lay'} a current</b><button class="ph-x" data-ph="pclose" aria-label="Close">&times;</button></div>
  <div class="ph-tiles" style="touch-action:pan-y">${tiles}</div>
  <div class="ph-ctl"><button class="pb" data-a="rot" data-d="-1" aria-label="Turn left" title="Turn left (Q)">${PH_ICO.rl}</button><span class="ph-rot" style="touch-action:pan-y">turned ${(sel.r||0)*90}&deg; <small>(swipe or tap)</small></span><button class="pb" data-a="rot" data-d="1" aria-label="Turn right" title="Turn right (R)">${PH_ICO.rr}</button>
  ${cur?`<button class="pb pri" data-a="place"${err?' disabled':''}>Place</button>`:(()=>{const g=(UI.moves||[]).find(x=>x.a==='gate'&&x.t===sel.t&&x.s===sel.s);return g?`<button class="pb pri" data-a="gate" data-t="${g.t}" data-s="${g.s}">Play Gate</button>`:''})()}</div>
  ${phTargets(c)}
  <p class="ph-out">${cur&&selA?outcomeHTML(K,d,m,selA):'This tile cannot be laid on a current.'}${err&&selA&&selA.bad?' <span class="warn-l">Not allowed: another tile is safer.</span>':''}</p>
  <div class="ps-x">${phExtras(c)}</div>`}
const phFace=['north','north-east','east','south-east','south','south-west','west','north-west'];
function phMonInfo(m){const L=LEV[m.id];const d=sideToAct(),vs=viewSeat();const S=vs>=0?G.ships[vs]:null;
  const faces=L.arr.map((a,i)=>`<li>${dieHTML(i+1,'r')} ${a==='R'?'turns, does not swim':'swims '+DNAME[(DIRN[a]+m.r)%4]}</li>`).join('')+`<li>${dieHTML(6,'r')} stays, a new one rises</li>`;
  let thr='';if(S&&S.alive&&S.x!=null){const f=monHits(m,[[S.x,S.y]]);thr=f.length?`<p class="warn-l">Faces ${f.join(', ')} move it onto the square in front of your junk.</p>`:`<p class="tiny">It cannot reach the square in front of your junk this turn.</p>`}
  return {t:levName(m.id),at:[m.x,m.y],h:`<div class="ph-info"><img alt="" src="${TWKit.leviathanURL(levArrows(m.id),{id:m.id,rot:m.r,uid:'pi',size:104})}"><div><p>Wakes when the gold and blue dice total 6, 7 or 8. Then it rolls the white die:</p></div></div><ul class="ph-faces">${faces}</ul>${thr}`}}
function phInfoData(pd){if(!G||!pd)return null;
  if(pd.k==='ship'){const S=G.ships[pd.i];if(!S)return null;const p=shipPos(S);const me=viewSeat()===pd.i;const sq=S.x!=null?`front square: column ${S.x+1}, row ${S.y+1}`:S.alive?'on a tile':'sunk';
    return {t:(me?'You: ':'')+nm(pd.i)+"'s junk",at:p?[p.c,p.r]:null,h:`<p>${dot(pd.i)} <b>${esc(nm(pd.i))}</b> ${G.seats[pd.i].human?'(human)':'(computer, '+esc(G.seats[pd.i].lv)+')'}${G.team?' team '+'AB'[G.team[pd.i]]:''}.</p><p>${S.alive?'Afloat; '+sq+'.':'Sunk.'} Holds ${G.hands[pd.i].length} tile${G.hands[pd.i].length===1?'':'s'}${S.alive&&S.x!=null?'. Its wake follows the tile laid in front of it, and it sinks if it sails off the edge, into a leviathan, or onto another junk\'s wake.':'.'}</p>`}}
  const m=G.mons.find(x=>x.x===pd.x&&x.y===pd.y);
  if(pd.k==='mon'){if(!m||m.k!=='L')return null;return phMonInfo(m)}
  if(pd.k==='mael'){if(!m||m.k!=='M')return null;return {t:'Maelstrom',at:[m.x,m.y],h:`<p><b>A whirlpool.</b> On a calm wake roll it moves: 1 east, 2 south, 3 west, 4 north, 5 or 6 stays. It destroys the tile and junk it enters.</p>`}}
  if(pd.k==='gate'){if(!G.gates.some(g=>g.x===pd.x&&g.y===pd.y))return null;return {t:'Rift Gate',at:[pd.x,pd.y],h:`<p><b>A rift in the sea.</b> It stays on its square. Whatever touches it is thrown to a rolled square.</p>`}}
  if(pd.k==='wave'){const w=G.wave;if(!w)return null;return {t:'Rogue Wave',at:[w.x,w.y],h:`<p><b>A rogue wave</b> sweeping ${(w.r&1)?'column '+(w.x+1):'row '+(w.y+1)}, heading ${DNAME[w.r]}, strength ${waveStr()}. Any junk in that band rolls a die and capsizes if it does not reach ${waveStr()}.</p>`}}
  return null}
function phInfoHTML(){const I=phInfoData(PH.pd);if(!I)return null;return `<div class="ph-head"><b>${esc(I.t)}</b><button class="ph-x" data-ph="pclose" aria-label="Close">&times;</button></div><div class="ph-body">${I.h}</div>`}
function phStartHTML(){const d=sideToAct(),pd=PH.pd;let info=[];try{info=startInfo(d).filter(o=>o.m.x===pd.x&&o.m.y===pd.y)}catch(e){}if(!info.length)return null;
  if(!info.some(o=>o.m.e===pd.e)){let b=null;try{const s=!lessonOn()&&safeStart(knowledge(d),d);b=s&&s.m&&s.m.x===pd.x&&s.m.y===pd.y?s.m.e:null}catch(e){}pd.e=b!=null?b:info[0].m.e}
  const o=info.find(q=>q.m.e===pd.e);return `<div class="ph-start"><div class="ps-ctl"><button class="pb pri" data-a="startmark" data-x="${o.m.x}" data-y="${o.m.y}" data-e="${o.m.e}">Start here</button>${info.length>1?'<button class="pb" data-ph="othermark">Other mark</button>':''}<button class="pb" data-ph="pclose">Back</button></div></div>`}
// the junk you are about to set down, drawn on its mark
function startGhost(){const R=TWKit.R2,g=R&&R.gGhost;if(!g)return;const old=g.querySelector('.stg');if(old)old.remove();if(PH.pop!=='start'||!PH.pd||PH.pd.e==null||!G||G.phase!=='setup')return;const d=sideToAct();if(d<0)return;
  const w=pw(PH.pd.x,PH.pd.y,PH.pd.e),n=DIR[(MATE[PH.pd.e]>>1)],k=TWLOOK;const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('class','stg');const others=startInfo(d).filter(o=>o.m.x===PH.pd.x&&o.m.y===PH.pd.y);
  e.innerHTML=others.map(o=>`<circle cx="${o.w[0]}" cy="${o.w[1]}" r=".13" fill="${o.m.e===PH.pd.e?'#ffc53d':'#fff'}" stroke="#10262d" stroke-width=".04"/>`).join('')+`<g transform="translate(${w[0]+n[0]*.34} ${w[1]+n[1]*.34}) scale(.95)">${k.junkArt(colIx(d),{me:1,wood:k.wood,sail:k.sail,uid:'g'})}</g>`;g.appendChild(e)}
function phPopup(){const el=$('#ppop');if(!el)return;let h=null;
  if(PH.on&&G&&UI.started&&!(PH.cur&&PH.cur.block&&PH.pop!=='info')){
    if(PH.pop==='tiles'){const c=phPlaceCtx();h=c?phTilesHTML(c):null}
    else if(PH.pop==='info')h=phInfoHTML();
    else if(PH.pop==='start'){const d=sideToAct();h=d>=0&&G.seats[d].human&&G.phase==='setup'&&!G.q&&!UI.busy&&!mustPass(d)?phStartHTML():null}}
  if(!h){if(PH.pop){PH.pop=null;PH.pd=null}if(!el.hidden){el.hidden=true;el.innerHTML='';PH.pop_h=''}return}
  if(h!==PH.pop_h){const fresh=el.hidden;PH.pop_h=h;el.innerHTML=h;el.hidden=false;el.classList.toggle('in',fresh);try{oskPlace()}catch(e){}}}
function phClose(){PH.pop=null;PH.pd=null;PH.toast='';phPopup();phStrip();try{ovUpdate();startGhost()}catch(e){}}
function phOpen(kind,pd){PH.pop=kind;PH.pd=pd||null;PH.toast='';phPopup();phStrip();try{ovUpdate();startGhost()}catch(e){}}
// ---------- cards: coach tips, wake roll, Sunk!, interrupts, pass screen, end card ----------
function phNeed(){if(!G||!UI.started)return null;if(UI.charmAsk)return UI.busy?null:'charm';const d=sideToAct();
  if(!G.over&&d>=0&&G.seats[d].human&&mustPass(d)&&!(NET.on))return 'pass';
  if(!G.over&&!UI.busy&&G.q&&d>=0&&G.seats[d].human&&!mustPass(d)&&!(NET.on&&d!==NET.mySeat))return 'q';
  if(UI.sunk&&UI.sunk.length)return 'sunk';
  if(G.over&&!UI.busy&&PH.ovHide!==G.over)return 'over';
  if(UI.mph&&PH.mphHide!==UI.mph&&(UI.mph.wake||UI.mph.lines.length)&&!UI.skipAll&&!(G.over&&!UI.busy)){if(!UI.tut)PH.mphHide=UI.mph;else return 'mph'}
  if(!UI.busy&&!G.over&&(UI.confirm||UI.guide==='full'&&nextLesson()))return 'coach';
  return null}
const PH_SRC={charm:'#main [data-charm]',pass:'#main .passbox',over:'#main [data-over]',q:'#main [data-qkind]',sunk:'#cards > *',mph:'#res .mph',coach:'#coach .coach:not(.light)'};
function phCards(){const pc=$('#pc');if(!pc)return;const kind=PH.on?phNeed():null;
  if(!kind){PH.cur=null;if(!pc.hidden){pc.hidden=true;pc.innerHTML=''}clearTimeout(PH.tmr);PH.tmr=0;try{phPopup()}catch(e){}return}
  const src=document.querySelector(PH_SRC[kind]);let html=null;
  if(src){if(kind==='q'){const w=document.createElement('div');w.className='pc-in';w.appendChild(src);pc.replaceChildren(w);PH.cur={kind,html:'q'+G.logN}}
    else{const w=document.createElement('div');w.className='pc-in';const cl=src.cloneNode(true);w.appendChild(cl);
      for(const b of cl.querySelectorAll('[data-a=sunkok],[data-a=coachok]'))b.textContent='Continue';
      if(kind==='over'&&!UI.jr){const rw=cl.querySelector('.row');if(rw){const sb=document.createElement('button');sb.className='btn';sb.dataset.ph='dismiss';sb.textContent='See board';rw.appendChild(sb)}}
      if(kind==='mph'){const r=document.createElement('div');r.className='row';r.innerHTML=`<button class="btn pri" data-ph="dismiss">Continue</button>`;w.appendChild(r)}
      html=w.innerHTML;if(!PH.cur||PH.cur.kind!==kind||PH.cur.html!==html){const fresh=pc.hidden||!PH.cur||PH.cur.kind!==kind;pc.replaceChildren(w);PH.cur={kind,html};if(fresh){pc.classList.remove('in');void pc.offsetWidth;pc.classList.add('in')}}}}
  else if(!PH.cur||PH.cur.kind!==kind){pc.hidden=true;pc.innerHTML='';PH.cur=null;return}
  pc.hidden=false;PH.cur.block=true;
  if(PH.pop&&(PH.pop!=='info'||kind==='pass'||kind==='over'||kind==='q')){PH.pop=null;PH.pd=null;phPopup()}
  // the wake roll card goes away by itself a few seconds after the animation ends
  if(kind==='mph'&&!UI.busy&&!PH.tmr){const mp=UI.mph;PH.tmr=setTimeout(()=>{PH.tmr=0;if(typeof tutHold==='function'&&tutHold('mph'))return;if(UI.mph===mp&&!UI.busy){PH.mphHide=mp;phAfter()}},3500/(UI.tickRate||1))}
  if(kind!=='mph'){clearTimeout(PH.tmr);PH.tmr=0}}
// ---------- one pass after every render ----------
function phAfter(){if(!PH.on)return;try{phCards();phPopup();phStrip();phZoom()}catch(e){console.error(e)}}
// ---------- wiring (wrappers around the page's own functions) ----------
{const _render=render;render=function(){_render.apply(this,arguments);phAfter()};
 const _rr=renderRes;renderRes=function(){_rr.apply(this,arguments);if(PH.on){phCards();if(UI.busy)phStrip()}};
 const _rc=renderCards;renderCards=function(){_rc.apply(this,arguments);if(PH.on)phCards()};
 const _rco=renderCoach;renderCoach=function(){_rco.apply(this,arguments);if(PH.on)phCards()};
 const _rb=renderBar;renderBar=function(){_rb.apply(this,arguments);if(!PH.on||!G)return;const el=$('#barstat');if(!el)return;
   const race=PH.land||G.np<2?'':`<button type="button" class="racebar" data-gx="crewd" aria-label="Captains afloat: ${esc(G.order.filter(i=>G.ships[i].alive).map(nm).join(', '))}. Tap for the captains.">${G.order.map(i=>`<span class="${G.ships[i].alive?'':'out'}${(UI.busy&&UI.curTurn!=null&&G.phase!=='setup'?UI.curTurn:sideToAct())===i&&!G.over?' now':''}">${dot(i)}</span>`).join('')}</button>`;
   if(G.phase==='setup'){el.innerHTML='<span class="chip" aria-label="Choose start marks"><b>Setup</b></span>'+race;return}
   const L=G.mons.filter(m=>m.k==='L').length,toRise=G.mdeck.filter(x=>x<10).length,es=G.variant==='easysolo',so=G.variant==='solo';
   const T=UI.busy&&UI.curTurnN!=null?UI.curTurnN:G.turn;
   el.innerHTML=`<span class="chip" aria-label="Turn ${T}${es?' of '+G.opts.goal:''}, ${G.deck.length} tiles left, ${L} monsters on the board${so?', '+toRise+' still to rise':''}"><span class="c2"><b>Turn ${T}${es?'/'+G.opts.goal:''}</b><small>${G.deck.length} tiles${so?' &middot; '+toRise+' to rise':''}</small></span></span>`+race};
 const _act=act;act=function(m,s){if(G&&G.seats[s]&&G.seats[s].human&&m&&m.a==='place'&&lsGet('tw_laid',0)<2)lsSet('tw_laid',lsGet('tw_laid',0)+1);const p=PH.pop,pd=PH.pd;PH.pop=null;PH.pd=null;PH.toast='';const r=_act.apply(this,arguments);if(r===false&&PH.on&&G&&!G.over){PH.pop=p;PH.pd=pd;if(G.seats[s]&&G.seats[s].human)PH.toast=phCantMsg(m,s);phAfter()}return r};
 const _onPick=onPick;PH.orig=_onPick;onPick=function(p){if(Date.now()-(PH.closeT||0)<450)return;if(!PH.on)return _onPick(p);phPick(p)}}
function phPick(p){if(!G||!UI.started)return;if(PH.cur&&PH.cur.block&&PH.cur.kind!=='coach'&&PH.cur.kind!=='mph'&&PH.cur.kind!=='sunk'&&PH.cur.kind!=='q')return;
  const d=sideToAct(),mine=!UI.busy&&!G.over&&d>=0&&G.seats[d].human&&!mustPass(d)&&!(NET.on&&d!==NET.mySeat);
  let sq=null,ship=null;if(p){if(p.kind==='ship')ship=+String(p.id).slice(1);else if(p.kind==='square'||p.kind==='start')sq=[p.c,p.r]}
  if(mine&&G.q){if(sq||ship!=null)PH.orig(p);return}
  if(mine&&G.phase==='setup'){const S=ship!=null?G.ships[ship]:null;if(!sq&&S&&S.x!=null)sq=[S.x,S.y];
    if(sq){let n=0;try{n=startInfo(d).filter(o=>o.m.x===sq[0]&&o.m.y===sq[1]).length}catch(e){}
      if(n){sfx('click');if(PH.pop==='start'&&PH.pd&&PH.pd.x===sq[0]&&PH.pd.y===sq[1]&&n>1){const l=startInfo(d).filter(o=>o.m.x===sq[0]&&o.m.y===sq[1]);PH.pd.e=l[(l.findIndex(o=>o.m.e===PH.pd.e)+1)%l.length].m.e;phPopup();startGhost();return}phOpen('start',{x:sq[0],y:sq[1]});return}
      if(!(G.mons.some(x=>x.x===sq[0]&&x.y===sq[1])||G.gates.some(g=>g.x===sq[0]&&g.y===sq[1]))){PH.toast='Starts are on the edge. Tap an edge square.';phClose();return}}
    else{phClose();return}}
  if(mine&&G.phase==='play'&&G.step==='act'&&UI.fronts){let s=null;if(ship!=null&&UI.fronts.includes(ship))s=ship;else if(sq)s=UI.fronts.find(i=>G.ships[i].x===sq[0]&&G.ships[i].y===sq[1]);
    if(s!=null){if(UI.sel&&UI.sel.s!==s){UI.sel.s=s;sfx('click');render();return}if(UI.sel&&UI.canPlace&&UI.A&&!UI.A.bad)doPlace();else{sfx('error');phCardNote();render()}return}}
  // anything else: what is that piece?
  let pd=null;
  if(ship!=null&&G.ships[ship])pd={k:'ship',i:ship};
  else if(sq){const m=G.mons.find(x=>x.x===sq[0]&&x.y===sq[1]);const sh=G.ships.find(x=>x.alive&&x.x===sq[0]&&x.y===sq[1]);if(m)pd={k:m.k==='L'?'mon':'mael',x:sq[0],y:sq[1]};else if(sh)pd={k:'ship',i:sh.i};
    else if(G.gates.some(g=>g.x===sq[0]&&g.y===sq[1]))pd={k:'gate',x:sq[0],y:sq[1]};
    else if(G.wave&&G.wave.x===sq[0]&&G.wave.y===sq[1])pd={k:'wave'}}
  if(pd&&phInfoData(pd)){sfx('click');phOpen('info',pd)}else if(PH.pop)phClose()}
// a press that starts on a bubble, card or sheet never reaches the board, however long it is held (R38: the coach bubble is removed on pointerdown, so a held
// "Got it" or a tap on the bubble body let the click land on the board). The press's click is dropped unless it lands inside a bubble/card that is still there;
// a second press that starts within 0.6 s of that press ending (a double tap) is dropped the same way.
const PG_SEL='.gxh-bub,.gxh-rules,#pc,#ppop,#twgoal';const PG={on:false,up:0,chain:false,x:-99,y:-99};
// R42: a gold start mark's touch area reached over the bubble's edge, so a tap at (or just below) the bubble's corner opened "Start here?". While a bubble or
// card is up, a press on the board within 12 px of it counts as a press on the bubble; marks near it also lose their hit area (pgClip).
const PG_NEAR='.gxh-bub.on,#pc:not([hidden]),.gxh-rules';
function pgRects(){const o=[];for(const e of document.querySelectorAll(PG_NEAR)){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.width>4&&r.height>4)o.push(r)}return o}
function pgNear(x,y,m){for(const r of pgRects())if(x>=r.left-m&&x<=r.right+m&&y>=r.top-m&&y<=r.bottom+m)return true;return false}
const pgBoard=t=>!!(t&&t.closest&&t.closest('#ov,#board,canvas')&&!t.closest('button:not(.opip),.gx-bar,.gx-dock,#ps'));
function pgClip(){try{const R=pgRects();for(const e of document.querySelectorAll('#ov .opip')){let near=false;if(R.length){const q=e.getBoundingClientRect(),cx=(q.left+q.right)/2,cy=(q.top+q.bottom)/2;
  near=R.some(r=>cx>=r.left-36&&cx<=r.right+36&&cy>=r.top-36&&cy<=r.bottom+36)}e.classList.toggle('nearbub',near)}}catch(e){}}
let pgSig='';setInterval(()=>{if(PH.on&&G&&G.phase==='setup'){pgClip();try{const s=[...document.querySelectorAll('#ov .opip')].map(e=>{const q=e.getBoundingClientRect();return (q.left|0)+','+(q.top|0)}).join(';');if(s!==pgSig){pgSig=s;GXH.relayout()}}catch(_){}}},250);   // the help bubble is placed again whenever the start marks move
document.addEventListener('pointerdown',e=>{const t=e.target,inG=!!(t&&t.closest&&t.closest(PG_SEL))||(pgBoard(t)&&pgNear(e.clientX,e.clientY,12));
  const ch=!inG&&PG.up>0&&Date.now()-PG.up<600;PG.on=inG||ch;PG.ch=ch;PG.chain=ch&&!(Math.abs(e.clientX-PG.x)<30&&Math.abs(e.clientY-PG.y)<30);PG.up=0;if(inG)PH.closeT=Date.now();if(PG.on&&!ch){PG.x=e.clientX;PG.y=e.clientY}},true);
// every press that started on a bubble/card (it may close it) blocks board picks for a short while after it ends (R42: PH.closeT was no longer set)
// a swallowed second tap does not start the wait again (quick taps used to keep the board deaf for as long as they went on)
document.addEventListener('pointerup',e=>{if(PG.on&&!PG.ch){PG.up=Date.now();PH.closeT=Date.now()}},true);
document.addEventListener('pointercancel',e=>{if(PG.on){PG.up=Date.now();PH.closeT=Date.now()}},true);
document.addEventListener('click',e=>{if(!PG.on)return;if(PG.up&&Date.now()-PG.up>1000){PG.on=false;return}const t=e.target;
  if(t&&t.isConnected&&t.closest&&t.closest(PG_SEL))return;
  // a 2nd press within 0.6 s loses its click when it lands on the board or near the first press (a double tap); a control elsewhere (Place, Pass, a tile) answers
  if(PG.chain&&t&&t.isConnected&&!pgBoard(t))return;
  e.stopPropagation();e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()},true);
// R42 (sweep under load): a redraw of the strip / pop-up between the press and the release replaced the pressed button, so the click went nowhere.
// If the pressed control is gone, the same control (same action and data) now under the finger gets the click.
{let pr=null,hit=false;const key=b=>b?[b.dataset.a,b.dataset.t,b.dataset.d,b.dataset.s].join('|'):'';
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#ppop [data-a],#ps [data-a],#dockbody [data-a]');pr=b?{el:b,k:key(b),ts:Date.now()}:null;hit=false},true);
 document.addEventListener('click',e=>{if(!pr||!e.isTrusted)return;const b=e.target&&e.target.closest&&e.target.closest('[data-a]');if(b&&key(b)===pr.k)hit=true},true);
 document.addEventListener('pointerup',e=>{const q=pr;if(!q)return;const x=e.clientX,y=e.clientY;
   setTimeout(()=>{if(pr!==q)return;pr=null;if(hit||q.el.isConnected||Date.now()-q.ts>1500)return;const h=document.elementFromPoint(x,y),b=h&&h.closest&&h.closest('[data-a]');
     if(b&&!b.disabled&&key(b)===q.k)b.click()},350)},true)}
// taps inside the strip / pop-up / cards
document.addEventListener('click',e=>{if(!PH.on)return;
  if(Date.now()-PH.swipeT<350&&e.target.closest&&e.target.closest('#ppop')){e.stopPropagation();e.preventDefault();return}
  if(e.target.closest&&e.target.closest('#pc [data-a=coachok],#pc [data-a=sunkok],#pc [data-ph=dismiss],#pc [data-a=skip],.gxh-ok,.gxh-bub,#twgoal'))PH.closeT=Date.now();
  const t=e.target.closest&&e.target.closest('[data-ph]');
  if(t){const a=t.dataset.ph;e.stopPropagation();
    if(a==='pclose')phClose();
    else if(a==='pcard'){if(UI.sel&&!UI.busy){phSelTile(+t.dataset.t);sfx('tile_rotate');phCardNote();render()}}
    else if(a==='pip'){sfx('click');phOpen('start',{x:+t.dataset.x,y:+t.dataset.y})}
    else if(a==='othermark'){const l=startInfo(sideToAct()).filter(o=>o.m.x===PH.pd.x&&o.m.y===PH.pd.y),i=l.findIndex(o=>o.m.e===PH.pd.e);PH.pd.e=l[(i+1)%l.length].m.e;sfx('click');phPopup();startGhost()}
    else if(a==='stardet'){PH.det=!PH.det;sfx('click');render()}
    else if(a==='zoom'){PH.zoom=!PH.zoom;PH.zk='?';sfx('click');phAfter()}
    else if(a==='dismiss'){const k=PH.cur&&PH.cur.kind;if(k==='mph'){if(!(typeof tutHold==='function'&&tutHold('mph')))PH.mphHide=UI.mph;if(UI.busy&&!NET.on){UI.skip=true;sleepFlush()}}else if(k==='over')PH.ovHide=G.over;sfx('click');phAfter();phStrip()}
    else if(a==='showover'){PH.ovHide=null;phAfter()}
    return}
  // a tap on the board (or anywhere that is not a control) while the tile pop-up is open closes it
  if(PH.pop==='tiles'&&!e.target.closest('#ppop,#ps,#pc,.gx-bar,.gx-drawer,.gx-scrim,#start,#netbox,.gx-dock')){e.stopPropagation();e.preventDefault();phClose()}},true);
document.addEventListener('keydown',e=>{if(!PH.on||e.key!=='Escape'||GX.open)return;if(PH.pop){phClose();e.stopPropagation()}},true);
// swipe inside the tile pop-up turns the selected tile
{let sx=0,sy=0,st=0,down=false;
 document.addEventListener('pointerdown',e=>{if(!PH.on||PH.pop!=='tiles'||!e.target.closest('#ppop'))return;down=true;sx=e.clientX;sy=e.clientY;st=Date.now()});
 document.addEventListener('pointerup',e=>{if(!down)return;down=false;if(!PH.on||PH.pop!=='tiles'||!UI.sel||UI.busy)return;const dx=e.clientX-sx,dy=e.clientY-sy;
   if(Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.5&&Date.now()-st<900){PH.swipeT=Date.now();UI.sel.r=(UI.sel.r+(dx>0?1:3))%4;sfx('tile_rotate');render()}})}
{let gxv1=true;const phRelayout=()=>{if(gxv1){gxv1=false;return}if(!G&&!PH.on&&!phDetect())return;const was=PH.on;phApply();if(PH.on||was){PH.zk='?';PH.strip='';PH.pop_h='';try{if(G&&UI.started)render();else phAfter()}catch(e){}}};if(window.GXV)GXV.watch(phRelayout);else window.addEventListener('resize',phRelayout)}
// ---------- drag a hand tile onto your junk's bow square (phone and PC): the square glows, the tile snaps there, a vibrate tick, then it is laid ----------
const DRG={on:false,t:-1,el:null,gh:null,tg:null,x0:0,y0:0,hot:false,eat:0};
function drgTarget(){const c=phPlaceCtx?phPlaceCtx():null;if(!c||!UI.sel)return null;const S=G.ships[UI.sel.s];if(!S||S.x==null)return null;
  const a=hproj(S.x-BC,S.y-BC),b=hproj(S.x-BC+1,S.y-BC);if(!a||!b)return null;return {x:a.x,y:a.y,sq:Math.max(28,Math.hypot(b.x-a.x,b.y-a.y))}}
function drgEnd(){if(DRG.gh)DRG.gh.remove();if(DRG.tg)DRG.tg.remove();if(DRG.el)DRG.el.classList.remove('dragsrc');Object.assign(DRG,{on:false,el:null,gh:null,tg:null,hot:false,t:-1})}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-a=card]');if(!b||UI.busy||!UI.sel||e.button>0)return;
  DRG.t=+b.dataset.t;DRG.el=b;DRG.x0=e.clientX;DRG.y0=e.clientY;DRG.on=false},true);
document.addEventListener('pointermove',e=>{if(DRG.t<0||!DRG.el)return;const dx=e.clientX-DRG.x0,dy=e.clientY-DRG.y0;
  if(!DRG.on){if(Math.hypot(dx,dy)<12)return;const T=drgTarget();if(!T){DRG.t=-1;return}DRG.on=true;DRG.T=T;
    const src=DRG.el.querySelector('img,svg');const g=document.createElement('div');g.className='drgghost';g.setAttribute('aria-hidden','true');
    const sz=Math.round(T.sq*1.05);g.style.width=g.style.height=sz+'px';if(src)g.appendChild(src.cloneNode(true));document.body.appendChild(g);DRG.gh=g;
    const tg=document.createElement('div');tg.className='drgtgt';tg.setAttribute('aria-hidden','true');tg.style.width=tg.style.height=Math.round(T.sq)+'px';tg.style.left=T.x+'px';tg.style.top=T.y+'px';document.body.appendChild(tg);DRG.tg=tg;
    DRG.el.classList.add('dragsrc');if(UI.sel.t!==DRG.t){try{phSelTile(DRG.t)}catch(x){UI.sel.t=DRG.t}}}
  e.preventDefault();const T=DRG.T,d=Math.hypot(e.clientX-T.x,e.clientY-T.y),hot=d<T.sq*.9;
  if(hot!==DRG.hot){DRG.hot=hot;DRG.tg.classList.toggle('hot',hot);if(hot){try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}}}
  const px=hot?T.x:e.clientX,py=hot?T.y:e.clientY;DRG.gh.style.left=px+'px';DRG.gh.style.top=py+'px';DRG.gh.classList.toggle('snap',hot)},{capture:true,passive:false});
document.addEventListener('pointerup',e=>{if(DRG.t<0)return;if(!DRG.on){DRG.t=-1;return}DRG.eat=Date.now();const hot=DRG.hot,t=DRG.t;drgEnd();
  if(!hot){render();return}const d=sideToAct();UI.sel.t=t;const card=G.hands[d]&&G.hands[d][t];
  if(isCur(card)){UI.sel.r=UI.sel.r||0;const m={a:'place',t,r:UI.sel.r,s:UI.sel.s};const er=legal(m,d);
    if(er){sfx('error');PH.toast='That way sinks you. Turn it, then drop.';render();setTimeout(()=>{PH.toast='';render()},4500);return}
    try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}doPlace()}else render()},true);
document.addEventListener('pointercancel',()=>{if(DRG.t>=0){drgEnd();render()}},true);
// the click that ends a drag must not also select or turn the tile
document.addEventListener('click',e=>{if(DRG.eat&&Date.now()-DRG.eat<400&&e.target.closest&&e.target.closest('[data-a=card]')){e.stopPropagation();e.preventDefault()}},true);

// Osk's tip may sit inside #pc / #ppop: rescue it to the strip before they are emptied, then put it back on top
{const resc=()=>{const o=document.getElementById('osk'),ps=document.getElementById('ps');if(o&&ps&&o.parentNode!==ps)ps.insertBefore(o,ps.firstChild)};
 const _pp=phPopup;phPopup=function(){resc();const r=_pp.apply(this,arguments);try{if(typeof OSK!=='undefined'&&OSK.cur)oskPlace()}catch(e){}return r};
 const _pc=phCards;phCards=function(){resc();const r=_pc.apply(this,arguments);try{if(typeof OSK!=='undefined'&&OSK.cur)oskPlace()}catch(e){}return r}}
