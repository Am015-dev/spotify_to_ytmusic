// ===================== part 3: analysis and the dock =====================
function traceSteps(B,x,y,e,over){const st=[];let cx=x,cy=y,ce=e,n=0;
  for(;;){const cell=(cx===x&&cy===y&&over)?over:B.bd[cy*BW+cx];if(!cell)break;const q=exitPort(cell,ce);st.push({c:cx,r:cy,from:ce,to:q});
    const nx=cx+DIR[q>>1][0],ny=cy+DIR[q>>1][1];if(!inB(nx,ny)||monAt(B,nx,ny)||gateAt(B,nx,ny))break;cx=nx;cy=ny;ce=MATE[q];if(++n>90)break}
  return st}
// what a placement does, straight from the engine's own path rules (simPlace / follow)
function analyse(K,seat,m){const S=K.ships[m.s],tile=K.hands[seat][m.t];const sim=simPlace(K,S.x,S.y,tile,m.r);const mine=sim.res[m.s];
  const A={st:mine.st,coll:sim.coll.includes(m.s),mons:[],steps:traceSteps(K,S.x,S.y,S.e,[tile,m.r]),others:[]};
  if(mine.st==='ok'){A.end=[mine.x,mine.y];A.on=mine.on||null;A.n=mine.path.length;for(const mo of K.mons){if(mo.k!=='L')continue;const near=[[mine.x,mine.y]];if(mine.on)near.push(mine.on);if(near.some(q=>Math.abs(q[0]-mo.x)+Math.abs(q[1]-mo.y)===1))A.mons.push(mo.id)}}
  else if(mine.st==='mon')A.mon=mine.id;
  A.others=sim.movers.filter(i=>i!==m.s).map(i=>({i,st:sim.res[i].st,coll:sim.coll.includes(i)}));
  A.bad=A.st==='edge'||A.st==='mon'||A.coll;return A}
function outcomeHTML(K,seat,m,A){const S=K.ships[m.s],who=m.s===seat?'Your junk':nm(m.s)+"'s junk";const o=[];
  if(A.st==='edge')o.push(`<span class="warn-l">This tile sends ${who.toLowerCase()==='your junk'?'you':nm(m.s)} off the edge: ${who} would sink.</span>`);
  else if(A.st==='mon')o.push(`<span class="warn-l">This wake runs into ${levName(A.mon)}: ${who} would sink.</span>`);
  else if(A.st==='gate')o.push(`${who} enters the Rift Gate. It throws the junk far.`);
  else o.push(`${who} sails ${A.n} tile${A.n>1?'s':''} and stops at the flag.`);
  if(A.coll)o.push(`<span class="warn-l">Two junks would end on one wake: both sink.</span>`);
  for(const x of A.others)o.push(x.coll?`<span class="warn-l">${nm(x.i)==='You'?'You also sail':nm(x.i)+' also sails'} here and would crash.</span>`:x.st==='edge'||x.st==='mon'?`${nm(x.i)==='You'?'You also sail':nm(x.i)+' also sails'} and would sink.`:`${nm(x.i)==='You'?'You also sail':nm(x.i)+' also sails'} on.`);
  return o.join('<br>')}
// the people who sail against you (painted by the owner); the Journey uses the same faces
const FACES=[['Vey','vey'],['Brann','brann'],['Wick','wick'],['Harrow','harrow'],['Sabel','sabel'],['Osk','osk'],['Ysolde','ysolde']];
window.faceOf=n=>{const f=FACES.find(x=>x[0]===n);return f?'media/camp-'+f[1]+'.webp':''};
const cardBack=()=>window.TWBACK?`<img class="cardart" src="media/${window.TWBACK}.webp" alt="" draggable="false">`:`<svg class="cardart" viewBox="0 0 100 100"><rect x="3" y="3" width="94" height="94" rx="10" fill="#14606b" stroke="#e3b24b" stroke-width="3"/><path d="M20 62q10-12 20 0t20 0t20 0M20 44q10-12 20 0t20 0t20 0" fill="none" stroke="#e3b24b" stroke-width="3"/></svg>`;
const gateArt=()=>window.gxExp&&gxExp('tile-rift')?`<img class="cardart" src="${gxExp('tile-rift')}" alt="" draggable="false">`:`<svg class="cardart" viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="8" fill="#e8dcff" stroke="#10262d" stroke-width="3"/><g transform="translate(50 50) scale(94)"><circle r=".43" fill="#d9a441" stroke="#10262d" stroke-width=".035"/><circle r=".34" fill="#3a1f6b" stroke="#10262d" stroke-width=".03"/><path d="M0-.27A.27 .27 0 0 1 .27 0M0 .27A.27 .27 0 0 1-.27 0M0-.15A.15 .15 0 0 0-.15 0M0 .15A.15 .15 0 0 0 .15 0" fill="none" stroke="#d6bcff" stroke-width=".06" stroke-linecap="round"/><circle r=".05" fill="#fff"/></g></svg>`;
const cannonArt=()=>window.gxExp&&gxExp('tile-cannon')?`<img class="cardart" src="${gxExp('tile-cannon')}" alt="" draggable="false">`:`<svg class="cardart" viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="8" fill="#ffe2bd" stroke="#10262d" stroke-width="3"/><g stroke="#10262d" stroke-width="4" stroke-linejoin="round"><path d="M20 66L30 40L66 26L76 46L42 64Z" fill="#4c545c"/><path d="M64 22L74 18L86 42L76 48Z" fill="#6a747d"/><path d="M14 80L24 60H52L62 80Z" fill="#a8683a"/><circle cx="28" cy="80" r="10" fill="#d9a441"/><circle cx="52" cy="80" r="10" fill="#d9a441"/></g><path d="M82 14l3-9M90 20l8-5M91 30l8 2" stroke="#f0622d" stroke-width="5" stroke-linecap="round"/></svg>`;
function cardBtn(c,t,o){o=o||{};const sel=o.sel;const own=o.owner;
  if(!o.up)return `<button class="hc back" disabled data-owner="${own}" data-up="0" aria-label="Hidden tile">${cardBack()}</button>`;
  if(c===GATE_ID)return `<button class="hc sp${sel?' sel':''}" data-a="card" data-t="${t}" data-owner="${own}" data-up="1" aria-label="Rift Gate"><span class="n">${t+1}</span>${gateArt()}<span class="lbl">Rift Gate</span></button>`;
  if(isCannon(c))return `<button class="hc sp${sel?' sel':''}" data-a="card" data-t="${t}" data-owner="${own}" data-up="1" aria-label="Deck Cannon"><span class="n">${t+1}</span>${cannonArt()}<span class="lbl">Deck Cannon</span></button>`;
  return `<button class="hc${sel?' sel':''}" data-a="card" data-t="${t}" data-owner="${own}" data-up="1" aria-label="Tile ${t+1}"><span class="n">${t+1}</span><img alt="" src="${TWKit.cardURL(BASE_PATHS[CUR_TYPE[c]],{rot:sel?o.rot:0,selected:!!sel,uid:'c'+t,size:96})}"></button>`}
// who may see a hand right now: the seat that holds the device (hot-seat), the one human (me vs computers); never anyone else's
function viewSeat(){if(!G)return -1;if(NET.on)return NET.mySeat;const h=humans();if(h.length===1)return h[0];if(h.length>=2)return UI.holder;return -1}
function mustPass(d){if(NET.on)return !!G.seats[d].human&&d!==NET.mySeat;return hotSeat()&&G.seats[d].human&&UI.holder!==d}
function handStrip(vs,interactive,sel,rot){if(vs<0||!G.ships[vs].alive&&!G.hands[vs].length)return '';const hd=G.hands[vs];if(!hd.length)return '';
  return `<div class="hand" data-hand="${vs}">${hd.map((c,t)=>cardBtn(c,t,{up:true,owner:vs,sel:interactive&&sel&&sel.t===t,rot})).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-startlist]');if(b){e.stopPropagation();UI.startList=!UI.startList;render()}},true);
function startHTML(d){const info=startInfo(d);const by={};for(const o of info)(by[o.edge+o.idx]=by[o.edge+o.idx]||[]).push(o);
  let g='';for(const ed of EDGES){const hor=ed==='top'||ed==='bottom';g+=`<span>${ed[0].toUpperCase()+ed.slice(1)}</span>`;for(let i=1;i<=6;i++){const l=by[ed+i]||[];
    g+=`<span style="display:flex;gap:2px">${[0,1].map(k=>{const o=l[k],lab=i+(hor?'LR':'UD')[k];return o?`<button class="btn small" style="min-width:0;flex:1" data-a="startmark" data-x="${o.m.x}" data-y="${o.m.y}" data-e="${o.m.e}" aria-label="${ed} ${i}, ${o.sideWord} mark">${lab}</button>`:`<button class="btn small" style="min-width:0;flex:1" disabled>${lab}</button>`}).join('')}</span>`}}
  return `<div class="prompt">
  <button type="button" class="btn small" data-startlist aria-expanded="${UI.startList?'true':'false'}">${UI.startList?'Hide the list':'All marks as a list'}</button>${UI.startList?`<div class="startpick" style="grid-template-columns:auto repeat(6,1fr);margin-top:6px">${g}</div>`:''}</div>`}
// the elimination bonus: "Keep your hand" first, each swap shown as a picture (your tile -> the pool tile), not a blind number
function qOrder(q){const ix=q.opts.map((o,i)=>i);return q.kind==='bonus'?ix.filter(i=>q.opts[i].h!=='bSwap').concat(ix.filter(i=>q.opts[i].h==='bSwap')):ix}
function tileImg(c,uid){return isCur(c)?`<img alt="" src="${TWKit.cardURL(BASE_PATHS[CUR_TYPE[c]],{uid,size:96})}">`:isGate(c)?gateArt():cannonArt()}
function bonusPair(d,x){const h=G.hands[d]||[],a=h[x.i],b=G.pool[x.j];if(a==null||b==null)return 'Swap';return `<span class="bp"><span class="hc">${tileImg(a,'bh'+x.i)}</span><span class="ar" aria-hidden="true">&rarr;</span><span class="hc">${tileImg(b,'bp'+x.j)}</span></span><span class="bl">Swap</span>`}
function questionHTML(d,K){const q=G.q;let extra='';const you=d===viewSeat()||humans().length===1;
  // (the sunken crews' tiles are shown inside each swap button as 'your tile -> their tile'; no separate numbered strip)
  const timed=UI.qTime>0&&q.kind==='doom'||NET.on&&q.kind==='doom';
  let title=String(q.title).replace(/^You drew/,(you?'You':nm(d))+' drew');
  if(q.kind==='cannonDraw'){const n=G.hands[d].filter(isCannon).length;extra=`<p>It shoots a leviathan that would sink you. Keep it, or swap it for a new tile?${n?` You hold ${n}.`:''}</p>`}
  if(q.kind==='doom')extra=`<p class="warn-l">If you do nothing, your junk sinks. Pick a rescue below, or accept.</p>`+extra;
  if(q.kind==='doom'&&q.opts.some(o=>o.h==='dReloc'))return relocHTML(d,q,you,timed);
  return `<div class="prompt ${q.kind==='doom'?'alert':'ask'}" data-qkind="${q.kind}"><h4>${q.kind==='doom'?(timed?'Quick: ':'')+(you?timed?'your':'Your':esc(nm(d))+"'s")+' junk is in danger!':q.kind==='cannonDraw'?(you?'You':esc(nm(d)))+' drew a Deck Cannon':'Choose'}</h4>${q.kind==='cannonDraw'?'':`<p>${esc(capText(title))}</p>`}${extra}<div class="opts${q.kind==='bonus'?' bopts':''}">${qOrder(q).map(i=>{const o=q.opts[i];return `<button class="btn${/Accept/.test(o.l)?' warn':''}${o.h==='bSwap'?' bswap':''}" data-a="q" data-i="${i}"${o.h==='bSwap'?` aria-label="${esc(o.l)}"`:''}>${o.h==='bSwap'?bonusPair(d,o.d):o.h==='gPlace'?`<img alt="${esc(o.l)}" src="${TWKit.cardURL(BASE_PATHS[CUR_TYPE[G.hands[d][o.d.i]]],{rot:o.d.r,uid:'gp'+i,size:96})}">`:esc(o.l)}</button>`}).join('')}</div>${timed?`<div class="qtimer" title="Time left"><i id="qbar"></i></div><p class="cd" id="qtxt" data-short="1">${UI.qTime>0?UI.qTime:25} s left, then the best choice is made.</p>`:''}</div>`}
function placeHTML(d,K){const mv=validMoves(d);const pl=mv.filter(m=>m.a==='place'),gts=mv.filter(m=>m.a==='gate'),cns=mv.filter(m=>m.a==='cannon'),pas=mv.find(m=>m.a==='pass');
  const hand=K.hands[d];let sel=UI.sel;const fronts=[...new Set(pl.map(m=>m.s))];
  if(pl.length){if(!sel||!(pl.some(m=>m.t===sel.t)||hand[sel.t]!=null&&!isCur(hand[sel.t]))||!fronts.includes(sel.s)){/* a Gate or a Cannon can be picked up like any tile */const own=pl.filter(m=>m.s===d);let f=own[0]||pl[0];
    // the first tile in hand that does not sink me at once: never a pick of the best one
    try{let best=-1;for(const m of own){const A=analyse(K,d,m);const v=A.bad?0:1;if(v>best){best=v;f=m}if(v)break}}catch(e){}
    sel=UI.sel={t:f.t,r:f.r!=null?f.r:0,s:f.s};UI.rots=[]}}
  UI.canPlace=pl.length>0;UI.moves=mv;
  const full=UI.guide==='full',multi=hotSeat()||humans().length>1;
  let outcome='',m=null,A=null,btn='',err='';
  if(pl.length&&isCur(hand[sel.t])){m={a:'place',t:sel.t,r:sel.r,s:sel.s};A=analyse(K,d,m);err=legal(m,d);outcome=outcomeHTML(K,d,m,A);
    btn=`<button class="btn pri" data-a="place" ${err?'disabled':''}>Place tile ${sel.t+1}</button>`+(err?`<span class="tiny warn-l">${A.bad?'Not allowed: a safer tile exists.':'Not allowed.'}</span>`:'');UI.A=A}
  else{UI.A=null;if(pl.length&&hand[sel.t]!=null){const c=hand[sel.t];const g=gts.find(x=>x.t===sel.t&&x.s===sel.s);if(g)btn=`<button class="btn pri" data-a="gate" data-t="${g.t}" data-s="${g.s}">Play the Rift Gate here</button>`}}
  const fr=fronts.length>1?`<p class="tiny">Which junk gets the tile? ${fronts.map(s=>`<button class="btn small${sel&&sel.s===s?' on':''}" data-a="target" data-s="${s}">${dot(s)} ${esc(nm(s))}</button>`).join(' ')}</p>`:'';
  const thr=threatHTML(K,d,m,A);
  const rot=pl.length?`<div class="hacts"><button class="btn small" data-a="rot" data-d="-1" aria-label="Turn left" title="Turn left (Q)">&#10226; Left</button><span class="rotl">turned ${(sel.r||0)*90}&deg;</span><button class="btn small" data-a="rot" data-d="1" aria-label="Turn right" title="Turn right (R)">&#10227; Right</button></div>`:'';
  const nT=hand.length;
  UI.pinH=`<div class="pinbox"><div class="hl"><b>${multi?esc(nm(d))+"'s":'Your'} ${nT} tile${nT===1?'':'s'}</b> <span class="tiny">${pl.length?'drag one onto your junk, or turn it and Place':'choose what to do'}</span></div><div class="hand" data-hand="${d}">${hand.map((c,t)=>cardBtn(c,t,{up:true,owner:d,sel:sel&&sel.t===t,rot:sel&&sel.r})).join('')}${rot}</div><div class="row">${btn}${pas?`<button class="btn" data-a="pass">Nothing to play: pass</button>`:''}</div></div>`;
  let h=`<div class="prompt"><h4>${multi?esc(nm(d))+': lay a tile':'Your turn: lay a tile'}</h4>${fr}`;
  if(outcome)h+=`<p style="margin:6px 0 4px">${outcome}</p>`;if(thr)h+=`<p style="margin:2px 0">${thr}</p>`;
  if(err&&A&&A.bad)h+=`<p class="warn-l" style="margin:4px 0">Not allowed: another tile is safer. You may not sink yourself while a safe move exists.</p>`;
  const cm={};for(const c of cns){const k=c.m+':'+c.s;if(!cm[k])cm[k]=c}const nc=hand.filter(isCannon).length;
  if(Object.keys(cm).length)h+=`<div class="optrow"><div class="tiny"><b>Deck Cannon</b> (optional, instead of laying a tile; you hold ${nc}):</div><div class="row">${Object.values(cm).map(c=>`<button class="btn warn" data-a="cannon" data-t="${c.t}" data-m="${c.m}" data-s="${c.s}">Fire at ${esc(levName(c.m))}${nc>1?' (x'+nc+' held)':''}</button>`).join('')}</div></div>`;
  else if(nc&&full)h+=`<p class="tiny">You hold a Deck Cannon. It can be fired when a leviathan is next to your front square or about to sink you.</p>`;
  if(nc>=2)h+=`<p class="tiny">You hold two Deck Cannons, the most you may keep: a third you draw is discarded.</p>`;
  const gseen={};const gb=gts.filter(g=>!(pl.length&&isGate(hand[sel.t])&&g.t===sel.t)).filter(g=>{const k=g.t+':'+g.s;if(gseen[k])return false;gseen[k]=1;return true});
  if(gb.length)h+=`<div class="optrow"><div class="tiny"><b>Rift Gate</b> (optional):</div><div class="row">${gb.map(g=>`<button class="btn" data-a="gate" data-t="${g.t}" data-s="${g.s}">Play Rift Gate${g.s!==d?' for '+esc(nm(g.s)):''}</button>`).join('')}</div></div>`;
  h+=`</div>`;
  return h}
function passHTML(d){return `<div class="prompt passbox"><div class="big">${dot(d)} Pass the device to ${esc(nm(d))}</div><p>Hands are hidden until ${esc(nm(d))} takes the device.${G.q&&G.q.who===d?' '+esc(nm(d))+' must make a quick decision.':''}</p><button class="btn pri" data-a="take" data-seat="${d}">I am ${esc(nm(d))}</button></div>`}
function overHTML(){const o=G.over,w=o.win||[];const me=viewSeat();const hs=humans();const solo=G.variant==='solo'||G.variant==='easysolo';
  const watch=NET.on?me<0:!hs.length;const multi=!NET.on&&hs.length>1;
  const meWin=me>=0&&w.includes(me);let head,cls='';
  if(watch||multi){head=w.length?(w.length>1?'Game over: shared win':'Game over'):'Game over'}
  else if(meWin){head=w.length>1?'Shared victory!':'You win!'}else{head='You sank';cls='alert'}
  const names=w.map(i=>dot(i)+' <b>'+esc(nm(i))+'</b>').join(', ');
  const why=(meWin&&!watch&&!multi)?String(o.why||'').split(nm(me)+' is the last').join('Yours is the last'):o.why;
  let h=`<div class="prompt ${cls}" data-over="1"><h4>${head}</h4><p>${esc(why)}${isClient()?'':' <b>Play again?</b>'}</p>`;
  h+=`<p class="tiny" data-stats="1">${G.turn} turns, ${(n=>n+(n===1?' junk':' junks'))(G.ships.filter(s=>s.alive).length)} afloat, ${G.stats.levMove||0} leviathan moves.</p>`;   // high on the card: at 375 the button row covered it at the bottom
  if(me>=0&&!watch&&!multi&&!G.ships[me].alive){const c=causeOf(G.ships[me].out);h+=`<p class="warn-l"><b>Your junk sank:</b> ${esc(c.t)}</p>`}
  h+=`<p>${w.length?(solo||(meWin&&w.length===1&&!watch&&!multi)?'':(w.length>1?'Winners: ':'Winner: ')+names):'Nobody survived.'}</p>`;
  if(G.np>1||solo)h+=`<ul class="crews">${G.order.map(i=>{const s=G.ships[i];return `<li>${dot(i)} ${esc(nm(i))}${G.team?' (team '+'AB'[G.team[i]]+')':''}: ${s.alive?'afloat':'sunk ('+({edge:'sailed off the edge',collision:'head-on collision',wave:'capsized by the Rogue Wave',maelstrom:'swallowed by the Maelstrom',block:'blocked in by a leviathan',mon:'ran into a leviathan',crush:'crushed by a leviathan',rift:'lost in the rift'}[causeOf(s.out).k]||'sunk')+')'}</li>`}).join('')}</ul>`;
  if(!meWin&&!watch&&!multi&&UI.guided)h+=`<p class="tiny">Next time: keep your junk off the edges and corners, and tap <b>Hint</b> when you are unsure.</p>`;
  if(isClient())h+=`<p class="tiny">Waiting for the host to start another game.</p><div class="row"><button class="btn" data-a="netleave">Leave</button><button class="btn" data-gx="rulesd">Rules</button></div>`;
  else h+=`<div class="row">${!meWin&&!watch&&!multi&&UI.snap&&!NET.on?'<button class="btn pri" data-a="rewind">Take my move back</button>':''}${UI.guided&&!meWin&&!watch?'<button class="btn" data-a="guided">Try the guided game again</button>':''}<button class="btn${meWin||watch||multi||!UI.snap?' pri':''}" data-a="again">Play again</button><button class="btn" data-a="newgame">New game</button><button class="btn" data-gx="rulesd">Rules</button></div>`;
  return h+'</div>'}
function oppHTML(d){const now=UI.busy&&UI.curTurn!=null&&G.seats[UI.curTurn]?UI.curTurn:d;
  return `<div class="prompt opp"><h4>Opponents</h4><p class="tiny">${now>=0?dot(now)+' <b>'+esc(nm(now))+'</b> is playing':'The sea moves'}. The computers play by themselves.</p><div class="row">${UI.busy?'<button class="btn small" data-a="skip">Skip animation</button>':''}${humans().length===0?`<button class="btn small" data-a="pause">${UI.pause?'Resume':'Pause'}</button>`:''}</div></div>`}
function goalHTML(){if(!G)return '';const L=G.mons.filter(m=>m.k==='L').length,toRise=G.mdeck.filter(x=>x<10).length;
  if(G.variant==='solo'&&!timedGoal())return `<div class="goal"><b>Goal:</b> outlast every leviathan. ${toRise} still to rise, ${L} on the board; you win when none are left.</div>`;
  if(timedGoal())return `<div class="goal"><b>Goal:</b> stay afloat for ${G.opts.goal} turns (turn ${G.turn} now)${G.variant==='easysolo'?', or play out the whole tile pile':''}.</div>`;return `<div class="goal" data-goal role="button" tabindex="0"><b>Goal:</b> last junk afloat wins. <u>How?</u></div>`}
function mainHTML(){const gh=goalHTML();const h=mainHTML0();return G.over&&!UI.busy||!h?h:gh+h}
function mainHTML0(){
  if(UI.fg&&UI.fg.win&&!UI.busy)return FG.windowHTML();if(UI.charmAsk&&!UI.busy)return JR.charmHTML();if(UI.jr&&G.over&&!UI.busy)return JR.overHTML();
  if(G.over&&!UI.busy)return overHTML();const d=sideToAct(),vs=viewSeat();
  if(UI.busy)return oppHTML(d)+handStrip(vs,false);
  if(d<0)return '';const dh=G.seats[d].human;
  if(NET.on&&dh&&d!==NET.mySeat)return netWaitHTML(d,vs);
  if(dh&&mustPass(d))return passHTML(d);
  if(dh){UI.V={seat:d};
    if(G.q)return questionHTML(d)+handStrip(vs,false);
    if(G.phase==='setup')return startHTML(d);
    if(G.step==='act'){return placeHTML(d,knowledge(d))}return ''}
  return oppHTML(d)+handStrip(vs,false)}

// the blocked-start rescue (rulebook: move to another free start mark on the same edge): each mark once, named like the start list
// ("Left 3, upper mark"); UI.rl is sorted by risk only for the computer that chooses when an online timer runs out
function markName(x,y,e){try{const pe=TWKit.portEdge(x,y,e);if(!pe)return squareName(x,y);const hor=pe.edge==='top'||pe.edge==='bottom';const a=pw(x,y,e),b=pw(x,y,e^1);
  const first=hor?a[0]<b[0]:a[1]<b[1];const n=squareName(x,y).replace(/^the /,'');return `${n[0].toUpperCase()+n.slice(1)}, ${hor?(first?'left':'right'):(first?'upper':'lower')} mark`}catch(e){return squareName(x,y)}}
function relocRisk(d,o){const K=knowledge(d),hand=K.hands[d]||[];const B=Object.assign({},K,{ships:K.ships.map(s=>Object.assign({},s))});const S=B.ships[d];S.x=o.d.x;S.y=o.d.y;S.e=o.d.e;S.on=null;
  let best=1;for(let t=0;t<hand.length;t++){if(!isCur(hand[t]))continue;for(let r=0;r<4;r++){const h=hypo(B,S,hand[t],r);if(h.dead.includes(d))continue;const S2=h.B.ships[d];if(!S2.alive||S2.x==null)continue;const v=sinkRisk(h.B,d,null,600);if(v<best)best=v}}return best}
document.addEventListener('toggle',e=>{if(e.target.matches&&e.target.matches('.rlmore'))UI.rlOpen=e.target.open?UI.rlKey:null},true);   // an opened list stays open when the card is drawn again
function relocHTML(d,q,you,timed){const key=G.logN+':'+q.opts.length;if(UI.rlKey!==key){UI.rlKey=key;UI.rl=q.opts.map((o,i)=>o.h==='dReloc'?{i,nm:markName(o.d.x,o.d.y,o.d.e),rk:relocRisk(d,o)}:null).filter(Boolean).sort((a,b)=>a.rk-b.rk)}
  // the player picks: a gold square on the board (then left or right mark), or any mark from the list, in board order and without advice
  const rl=UI.rl.slice().sort((a,b)=>a.i-b.i),acc=q.opts.findIndex(o=>o.h==='dAccept'),oth=q.opts.map((o,i)=>i).filter(i=>q.opts[i].h!=='dReloc'&&q.opts[i].h!=='dAccept');
  const sq=UI.rlSq&&UI.rlSq.key===key?rl.filter(r=>q.opts[r.i].d.x===UI.rlSq.c&&q.opts[r.i].d.y===UI.rlSq.r):[];
  const bt=(r,c)=>`<button class="btn${c}" data-a="q" data-i="${r.i}" aria-label="Move to ${esc(r.nm)}">${esc(r.nm.replace(/ mark$/,''))}</button>`;
  return `<div class="prompt alert" data-qkind="doom"><h4>${you?'Your':esc(nm(d))+"'s"} junk is blocked</h4><p class="warn-l" style="margin:2px 0">A leviathan sits on your first square. <b>Tap a gold square</b> to start there instead.</p>
  ${oth.length||sq.length?`<div class="opts${oth.length?'':' pair'}">${oth.map(i=>`<button class="btn" data-a="q" data-i="${i}">${esc(q.opts[i].l)}</button>`).join('')}${sq.map(r=>bt(r,' pri')).join('')}</div>`:''}
  <div class="rlrow">${rl.length?`<details class="rlmore"${UI.rlOpen===key?' open':''}><summary class="btn small">All free marks (${rl.length})</summary><div class="rlgrid">${rl.map(r=>bt(r,' small')).join('')}</div></details>`:''}${acc>=0?`<button class="btn warn small" data-a="q" data-i="${acc}">Accept your fate</button>`:''}</div>${timed?`<div class="qtimer" title="Time left"><i id="qbar"></i></div><p class="cd" id="qtxt" data-short="1" style="margin:2px 0">${UI.qTime>0?UI.qTime:25} s left, then the best choice is made.</p>`:''}</div>`}
