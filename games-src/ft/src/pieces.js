// ---------- Table pieces (owner, 1 Dec: "I cannot read and follow the game"): people as stacks with a count, the board turned for the biggest tiles, sizes for every token, tile info card, the tribe legend ----------
const PT={tr:false,lp:null,eat:0,legSeen:{}};try{if(localStorage.getItem('soq_pleg1'))PT.legSeen[1]=1}catch(e){}
// turn the board (columns <-> rows) when that gives bigger tiles; neighbours stay neighbours
function ptPlace(){const g=$('#grid');if(!g||!G)return;g.classList.toggle('ptr',PT.tr);g.style.setProperty('--W',PT.tr?G.H:G.W);g.style.setProperty('--H',PT.tr?G.W:G.H);
  for(const e of g.querySelectorAll('.tile[data-tile]')){const i=+e.dataset.tile;if(PT.tr){e.style.gridColumn=(Math.floor(i/G.W)+1);e.style.gridRow=(i%G.W+1)}else{e.style.gridColumn='';e.style.gridRow=''}}}
(function(){const o=renderGrid;renderGrid=function(){const r=o.apply(this,arguments);ptPlace();return r}})();
function ptCell(bw,bh,W,H,gap){let cw=Math.floor((bw-(W-1)*gap)/W),ch=Math.floor((bh-(H-1)*gap)/H);ch=Math.min(ch,Math.round(cw*1.45));cw=Math.min(cw,Math.round(ch*1.35));return [cw,ch]}
function ptFit(){const gw=$('#gw'),g=$('#grid');if(!gw||!g||!G)return;const cs=getComputedStyle(gw),bw=gw.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),bh=gw.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);if(bw<20||bh<20)return;
  const gap=bw>=900?6:4,a=ptCell(bw,bh,G.W,G.H,gap),b=ptCell(bw,bh,G.H,G.W,gap);
  const sc=c=>Math.min(c[0],c[1]*1.1)*1000+c[0]*c[1]/100;   // the narrow side decides how big the pieces can be
  const tr=G.W!==G.H&&sc(b)>sc(a)*1.04;if(tr!==PT.tr){PT.tr=tr;ptPlace()}
  const [cw,ch]=tr?b:a,W=tr?G.H:G.W,H=tr?G.W:G.H;
  g.style.gap=gap+'px';g.style.width=(cw*W+(W-1)*gap)+'px';g.style.height=(ch*H+(H-1)*gap)+'px';
  const cl=(v,lo,hi)=>Math.round(Math.max(lo,Math.min(hi,v)));const T=innerWidth>=1024?16:13;   // board text floor (UI-BAR 1)
  const tth=cl(ch*.21,22,36),tnh=cl(ch*.17,T+5,26),up=ch<84?8:ch<130?Math.round(tth*.4):0,mid=ch-tth-tnh+up;   // short tiles: the people band reaches up between the camel and the value
  const ph=cl(Math.min(ch<84?mid-2:mid*.56,cw*.36),18,52);   // short tiles: one row of bigger pawns   // pawn height in px
  const S={'--cw':cw+'px','--ch':ch+'px','--tth':tth+'px','--mst':(tth-up)+'px','--tnh':tnh+'px','--tnf':cl(tnh*.72,T,18)+'px','--tvs':cl(tth*.95,20,32)+'px','--tvf':cl(tth*.6,T+1,21)+'px',
    '--cam':cl(tth*.92,19,32)+'px','--tok':cl(tth*.8,17,28)+'px','--pms':(ph/1.18).toFixed(1)+'px','--pbf':cl(ph*.42,T,18)+'px','--tkf':T+'px','--ms':(ph/1.18).toFixed(1)+'px'};
  for(const k in S)g.style.setProperty(k,S[k]);const mini=ch<58;g.classList.toggle('ptmini',mini);if(mini){g.style.setProperty('--pms',(Math.max(9,Math.min(cw*.22,ch*.45))/1.18).toFixed(1)+'px');g.style.setProperty('--tvs','20px');g.style.setProperty('--tvf','14px')}
  const micro=ch<34;g.classList.toggle('ptmicro',micro);if(micro){const v=Math.max(14,Math.round(Math.min(ch,cw)*.8));g.style.setProperty('--tvs',v+'px');g.style.setProperty('--tvf','12px');g.style.setProperty('--cam',v+'px')}   // a sheet squeezed the board: a small map of values and owners, nothing piled on top
  // a crowded tile draws its pawns smaller rather than spilling out of the box
  // step down one size at a time, re-measuring each time (a ×N badge past the tile edge counts too), until the people fit their band
  ptCrowd(g)}
// a crowded tile draws its pawns smaller, one size at a time, until they fit (also after a bare renderGrid, e.g. the claim flash)
function ptCrowd(g){g=g||$('#grid');if(!g)return;const LV=['pt-t1','pt-t2','pt-t3','pt-t4','pt-t5','pt-t6','pt-t7'],over=e=>{if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)return true;const r=e.parentNode.getBoundingClientRect();if([...e.children].some(c=>{const q=c.getBoundingClientRect();return q.width&&q.top<r.top-1}))return true;return [...e.querySelectorAll('.mg b')].some(b=>b.getBoundingClientRect().right>r.right-1)};
  for(const e of g.querySelectorAll('.tile .ms')){const t=e.parentNode;t.classList.remove(...LV);for(let k=0;k<LV.length&&over(e);k++)t.classList.add(LV[k])}}
(function(){if(typeof renderGrid!=='function')return;const o=renderGrid;renderGrid=function(){const r=o.apply(this,arguments);try{ptCrowd()}catch(e){}return r}})();
(function(){const o=fit;fit=function(){const r=o.apply(this,arguments);ptFit();try{if(document.body.classList.contains('lesson')&&typeof GXST!=='undefined')GXST.place()}catch(e){}return r}})();
// ---------- info card: hold a tile (touch) or right-click it (mouse) ----------
function ptPawn(c,big){return `<i class="mp${big?' lg':''}" data-c="${c}"></i>`}
function ptInfoHtml(i){const t=G.board[i];if(!t)return '';const d=TILEDEF[t.k],own=owner(t),n={};for(const c of t.m)n[c]=(n[c]||0)+1;
  const ppl=PT_TRIBES.filter(c=>n[c]).map(c=>`<li>${ptPawn(c,1)}<b>${n[c]} ${esc(n[c]>1?MPLUR[c]:MNAME[c])}</b><span>${esc(MHELP[c]||'')}</span></li>`).join('');
  const legal=UI.pick.includes(i);
  return `<div class="ti-card" role="dialog" aria-label="${esc(tileName(t))}"><button class="gx-x ti-x" type="button" aria-label="Close">×</button>
   <div class="ti-art" style="background-image:url(media/tile-${t.k}.webp)">${t.v?`<b class="ti-v">${t.v}</b>`:''}</div>
   <h3>${esc(tileName(t))}</h3>
   ${t.block?'':`<p class="ti-own">${own!=null?`<i class="ti-cam" style="--pc:${PCOL[own]}"><img src="media/icon-camel.webp" alt=""></i>Claimed by <b>${esc(seatName(G.pl[own]))}</b>: worth ${t.v} at the end.`:`Unclaimed. Empty it with your walk to claim it (${t.v} points).`}</p>`}
   ${(t.palm||t.pal)?`<p class="ti-own">${t.pal?`<img class="ti-tk" src="media/token-palace.webp" alt="">${t.pal} palace${t.pal>1?'s':''} (+5 each)`:''} ${t.palm?`<img class="ti-tk" src="media/token-palm.webp" alt="">${t.palm} palm${t.palm>1?'s':''} (+3 each)`:''}</p>`:''}
   ${ppl?`<h4>On it</h4><ul class="ti-ppl">${ppl}</ul>`:(t.block?'':'<p>No one is standing here.</p>')}
   <h4>Here you can</h4><p>${esc(d.x)}</p>${legal?'<p class="ti-now">You can choose this tile now.</p>':''}</div>`}
function ptInfo(i){ptInfoClose();if(!G||!G.board[i])return;const w=document.createElement('div');w.id='tinfo';w.innerHTML=ptInfoHtml(i);document.body.appendChild(w);
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('.ti-x'))ptInfoClose()});try{if(typeof sfx==='function')sfx('click')}catch(e){}}
function ptInfoClose(){const w=$('#tinfo');if(w)w.remove()}
addEventListener('keydown',e=>{if(e.key==='Escape'){ptInfoClose();ptLegClose()}});
document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('#grid .tile[data-tile]');if(!t)return;e.preventDefault();ptInfo(+t.dataset.tile)});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const t=e.target.closest&&e.target.closest('#grid .tile[data-tile]');if(!t)return;const x=e.clientX,y=e.clientY;clearTimeout(PT.lp);
  const stop=()=>{clearTimeout(PT.lp);removeEventListener('pointermove',mv,true);removeEventListener('pointerup',stop,true);removeEventListener('pointercancel',stop,true)};
  const mv=ev=>{if(Math.hypot(ev.clientX-x,ev.clientY-y)>9)stop()};
  addEventListener('pointermove',mv,true);addEventListener('pointerup',stop,true);addEventListener('pointercancel',stop,true);
  PT.lp=setTimeout(()=>{stop();PT.eat=Date.now()+700;ptInfo(+t.dataset.tile)},480)},true);
document.addEventListener('click',e=>{if(PT.eat>Date.now()&&!(e.target.closest&&e.target.closest('#tinfo'))){PT.eat=0;e.stopPropagation();e.preventDefault()}},true);
// ---------- tribe legend: the small "i" by the prompt line; shown by itself only in Journey stage 1 ----------
function ptLegHtml(){const tr=PT_TRIBES.filter(c=>c!=='artisan'||(G&&G.ex&&G.ex.artisans));
  return `<div class="pl-card" role="dialog" aria-label="Who is who"><button class="gx-x pl-x" type="button" aria-label="Close">×</button><h3>Who is who</h3><ul>`+
   tr.map(c=>`<li>${ptPawn(c,1)}<b>${esc(MPLUR[c])}</b><span>${esc(MHELP[c])}</span></li>`).join('')+
   `<li><i class="pl-tok cam"><img src="media/icon-camel.webp" alt=""></i><b>Camel</b><span>A claimed tile; the ring is the owner's colour.</span></li>`+
   `<li><i class="pl-tok"><img src="media/token-palm.webp" alt=""></i><b>Palm</b><span>+3 at the end for the tile's owner.</span></li>`+
   `<li><i class="pl-tok"><img src="media/token-palace.webp" alt=""></i><b>Palace</b><span>+5 at the end for the tile's owner.</span></li></ul><p class="pl-tip">Hold a tile (or right-click it) to read it.</p></div>`}
function ptLeg(auto){ptLegClose();const w=document.createElement('div');w.id='pleg';if(auto)w.className='auto';w.innerHTML=ptLegHtml();document.body.appendChild(w);w.addEventListener('click',e=>{if(e.target.closest('.pl-x'))ptLegClose()})}
function ptLegClose(){const w=$('#pleg');if(w)w.remove()}
document.addEventListener('pointerdown',e=>{const w=$('#pleg');if(w&&!w.contains(e.target)&&!(e.target.closest&&e.target.closest('#plegb')))ptLegClose()},true);
function ptLegBtn(){const l=$('#line');if(!l||!G)return;let b=$('#plegb');if(!b){b=document.createElement('button');b.id='plegb';b.type='button';b.className='plegb';b.textContent='i';b.setAttribute('aria-label','Who is who: pieces and tokens');b.title='Who is who';b.addEventListener('click',e=>{e.stopPropagation();$('#pleg')?ptLegClose():ptLeg()})}
  if(b.parentNode!==l)l.appendChild(b);
  if(typeof JR!=='undefined'&&JR.on&&JR.st&&JR.st.id===1&&!PT.legSeen[1]&&!UI.modal){PT.legSeen[1]=1;try{localStorage.setItem('soq_pleg1','1')}catch(e){}if(innerWidth<900)b.classList.add('pulse');else ptLeg(1)}}
(function(){const o=render;render=function(){const r=o.apply(this,arguments);try{ptLegBtn()}catch(e){}return r}})();
// ---------- feel: the people hop onto each tile they are dropped on ----------
(function(){if(typeof animate!=='function')return;const o=animate;let last=0;animate=function(){const r=o.apply(this,arguments);try{const mv=G&&G.move,n=mv?mv.drops.length:0;
  if(mv&&n>last&&typeof juOk==='function'&&juOk()){const te=tileEl(mv.at),ms=te&&te.querySelector('.ms');if(ms)juCls(ms,'pthop',260)}last=n}catch(e){}return r}})();
// ---------- the mats remember for you (owner, 19 Dec): a token that arrives on a mat pops; each player's last tile keeps their flag ----------
const TRAY={was:{},last:{}};
(function(){const o=renderSeats;renderSeats=function(){const r=o.apply(this,arguments);if(!G)return r;
  for(const e of document.querySelectorAll('#seats .sch')){const s=e.dataset.seat;for(const t of e.querySelectorAll('.tk[data-k]')){const k=s+':'+t.dataset.k,n=+t.textContent;if(TRAY.was[k]!=null&&n>TRAY.was[k])t.classList.add('up');TRAY.was[k]=n}
    for(const k in TRAY.was)if(k.startsWith(s+':')&&!e.querySelector(`.tk[data-k="${k.slice(s.length+1)}"]`))TRAY.was[k]=0}
  return r}})();
(function(){const o=renderGrid;renderGrid=function(){const r=o.apply(this,arguments);if(!G)return r;
  if(G.seed!==TRAY.seed){TRAY.seed=G.seed;TRAY.last={};TRAY.was={}}if(G.act&&G.act.tile!=null)TRAY.last[G.cur]=G.act.tile;
  for(const s in TRAY.last){const e=document.querySelector(`#grid .tile[data-tile="${TRAY.last[s]}"]`);if(!e||!G.pl[s])continue;
    e.insertAdjacentHTML('beforeend',`<i class="lastmk" style="--pc:${PCOL[s]};--o:${s}" title="${esc(seatName(G.pl[s]))}'s last move" aria-hidden="true"></i>`)}
  return r}})();
// ---------- the shared supply is a tray on the table (owner, 19 Dec part 2): goods and djinn slots, decks and the palm/palace supply as piles with counts ----------
function supHtml(){const s=SUP(),pile=(img,n,lbl,k)=>`<div class="spile" data-k="${k}" data-help aria-label="${lbl}: ${n} left"><span class="sst" style="--n:${Math.max(1,Math.min(4,Math.ceil(n/3)))}"><img class="pic" src="media/${img}.webp" alt=""></span><b>${n}</b><small>${lbl}</small></div>`;
  return pile('token-palm',s.palm,'Palms','palm')+pile('token-palace',s.pal,'Palaces','pal')}
function trayRender(){const m=$('#mkt');if(!m||!G||!G.market)return;
  const cap=(sel,t)=>{const r=m.querySelector(sel);if(r&&!(r.previousElementSibling&&r.previousElementSibling.classList.contains('mcap')))r.insertAdjacentHTML('beforebegin',`<h5 class="mcap c${sel.slice(1)}">${t}</h5>`)};
  let su=m.querySelector('.msup');if(!su){m.insertAdjacentHTML('beforeend','<h5 class="mcap">Supply</h5><div class="msup" aria-label="Supply"></div>');su=m.querySelector('.msup')}
  const h=supHtml();if(su.dataset.h!==h){su.innerHTML=h;su.dataset.h=h}
  cap('.mrow','Market');cap('.drow','Djinns');
  const dk=[G.rdeck.length,G.djDeck.length];m.querySelectorAll('.deckback b').forEach((b,i)=>{if(dk[i]!=null&&b.textContent!==String(dk[i]))b.textContent=dk[i]})}
(function(){const o=renderMarket;renderMarket=function(){const r=o.apply(this,arguments);try{if(typeof asDecks==='function')asDecks();trayRender()}catch(e){console.error(e)}return r}})();   // the tray is whole before the side dock measures it
(function(){const o=render;render=function(){const r=o.apply(this,arguments);try{trayRender();lastMv()}catch(e){console.error(e)}return r}})();
// one line under the bar on a phone: who just took what (the side dock's "Last moves" does it on a wide screen)
function lastMv(){const t=$('#table');if(!t||!G)return;let e=$('#lastmv');if(!e){e=document.createElement('div');e.id='lastmv';e.setAttribute('role','status');t.insertBefore(e,t.firstChild)}
  let l=null;for(const x of G.log||[]){if(x.c==='turn'||x.c==='round'||/opens for|coached/.test(x.t))continue;l=x;break}
  e.hidden=!l||!!G.over;if(e.hidden)return;const p=G.pl.find(q=>l.t.indexOf(q.nm)>=0);const txt=plShort(l.t).split(/\s+/).slice(0,12).join(' ');
  if(e.dataset.k===l.i+txt)return;e.dataset.k=l.i+txt;e.innerHTML=`<i style="background:${p?PCOL[p.i]:'#b0702a'}"></i><span>${esc(txt)}</span>`;e.classList.remove('new');void e.offsetWidth;e.classList.add('new')}
// flights: off under reduced motion, a tap lands them at once; coins fly between the mat and the supply when a player pays or earns
(function(){const o=flyEl;flyEl=function(){if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return null;return o.apply(this,arguments)}})();
document.addEventListener('pointerdown',()=>{const fx=$('#fx');if(!fx)return;for(const el of fx.querySelectorAll('.fl'))for(const a of (el.getAnimations?el.getAnimations():[]))try{a.finish()}catch(e){}},true);
const COINFLY={c:null,seed:null};
(function(){const o=animate;animate=function(){const r=o.apply(this,arguments);try{if(G&&!G.over){const now=G.pl.map(p=>p.coins);
  if(COINFLY.c&&COINFLY.seed===G.seed&&COINFLY.c.length===now.length)now.forEach((c,i)=>{const d=c-COINFLY.c[i];const s=seatEl(i);if(!d||!s)return;
    const sp=ctr(s.getBoundingClientRect()),bank=$('#mkt .msup'),bk=bank&&bank.getClientRects().length?ctr(bank.getBoundingClientRect()):ctr($('#grid').getBoundingClientRect());
    for(let k=0;k<Math.min(3,Math.ceil(Math.abs(d)/4));k++)flyEl('<img class="pic" src="media/icon-coin.webp" alt="">','coin',d<0?sp:bk,d<0?bk:sp,{delay:k*90,dur:400,fade:true,end2:.6})});
  COINFLY.c=now;COINFLY.seed=G.seed}}catch(e){}return r}})();
