// ---------- the dungeon table: fan the hand, hold a seat for rival details, cards fly from the decks and from the seats ----------
// Rules, engine and AI are untouched. Everything here is looks and touch; the moves still come from validMoves() through uiAct().
document.documentElement.classList.add('rd');
const TB={lp:null,lpAt:0,fan:0};
const RD={seen:{}};
// readable table (rd.css, READABLE-CHECK.md): the hand is whole cards laid out by rd.css + rdHand, so the fan pass only clears the old inline sizes
function tbFan(){const hd=document.querySelector('.mine .hand');if(hd){['--hw','--ov','--vis'].forEach(k=>hd.style.removeProperty(k));hd.classList.remove('scrolls','tight');hd.classList.toggle('row',document.documentElement.classList.contains('ph'));hd.querySelectorAll('.cn').forEach(n=>n.style.fontSize='')}}
// bring an element into view inside its OWN sideways scroller (the hand, the gear row) and nothing else: scrollIntoView also scrolls the clipped
// (overflow:hidden) table board sideways, which pushed the hand, the rival chips and the glow targets off the screen
function dkReveal(e){for(let p=e&&e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX;if((o==='auto'||o==='scroll')&&p.scrollWidth>p.clientWidth+1){const r=e.getBoundingClientRect(),q=p.getBoundingClientRect();p.scrollLeft+=(r.left+r.width/2)-(q.left+q.width/2);return}}}
// press and hold a rival seat: their gear and cards (tap is for dropping a card on them)
function tbSeatDown(e){const s=e.target.closest&&e.target.closest('.opps .opp[data-opp]');if(!s||e.button>0)return;clearTimeout(TB.lp);const i=+s.dataset.opp,x=e.clientX,y=e.clientY;
  TB.lp={i,x,y,t:setTimeout(()=>{TB.lp=null;TB.lpAt=Date.now();try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}UI.oppView=i;render();GX.show('dkOpp');const d=document.querySelector('#dkOpp .gx-drawer-body');if(d)d.scrollTop=0},480)}}
function tbSeatCancel(e){if(!TB.lp)return;if(e&&e.type==='pointermove'&&Math.hypot(e.clientX-TB.lp.x,e.clientY-TB.lp.y)<12)return;clearTimeout(TB.lp.t);TB.lp=null}
document.addEventListener('pointerdown',tbSeatDown,{passive:true});document.addEventListener('pointermove',tbSeatCancel,{passive:true});document.addEventListener('pointerup',tbSeatCancel,{passive:true});document.addEventListener('pointercancel',tbSeatCancel,{passive:true});
// a long press must not also count as a tap on the seat
document.addEventListener('click',e=>{if(Date.now()-TB.lpAt<700&&e.target.closest&&e.target.closest('.opps .opp')){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.opps .opp'))e.preventDefault()});
function tbFly(html,fr,to,ms,delay){if(!BF.motion()||!fr||!to)return;const e=document.createElement('div');e.className='tbfly';e.innerHTML=html;document.body.appendChild(e);
  const w=e.firstElementChild?e.firstElementChild.getBoundingClientRect().width||54:54,h=e.firstElementChild?e.firstElementChild.getBoundingClientRect().height||54:54;
  const sx=fr.left+fr.width/2-w/2,sy=fr.top+fr.height/2-h/2,tx=to.left+to.width/2-w/2,ty=to.top+to.height/2-h/2;
  const a=e.animate([{transform:`translate(${sx}px,${sy}px) scale(.8) rotate(-10deg)`,opacity:0},{transform:`translate(${sx}px,${sy}px) scale(1) rotate(-6deg)`,opacity:1,offset:.12},{transform:`translate(${(sx+tx)/2}px,${Math.min(sy,ty)-34}px) scale(1.12) rotate(4deg)`,opacity:1,offset:.55},{transform:`translate(${tx}px,${ty}px) scale(.55)`,opacity:0}],{duration:ms||620,delay:delay||0,easing:'cubic-bezier(.3,.7,.3,1)',fill:'both'});a.onfinish=()=>e.remove()}
// the stage card is sized by rd.css + rdGrow (never shrunk to icons): only clear the old inline sizes
function tbFit(){const ar=document.querySelector('.arena');if(ar){ar.style.removeProperty('--cw');ar.classList.remove('tight')}}
(function(){
  const _snap=bfSnap;bfSnap=function(){const r=_snap();if(r){r.hc=G.pl.map(p=>p.hand.length);r.trn=G.tr.length;r.drn=G.door.length;r.lvlMe=r.me>=0&&G.pl[r.me]?G.pl[r.me].lvl:0}return r};
  const _diff=bfDiff;bfDiff=function(S,N){_diff(S,N);try{tbDiff(S,N)}catch(e){UI.lastErr='tb '+e}};
  const _r=render;render=function(){const x=_r.apply(this,arguments);try{tbFan();tbFit();rdHand();rdStage();rdBtns();rdLift()}catch(e){UI.lastErr='tbfan '+e}clearTimeout(RD.g);RD.g=setTimeout(()=>{try{rdGrow()}catch(e){}},260);try{rdWatch()}catch(e){}return x}})();
// the table shrinks when the hand takes another row: squeeze the centre cards again so nothing hangs off the table
function rdShort(){const f=document.querySelector('.felt');if(f)f.classList.toggle('rd-short',f.getBoundingClientRect().height<350)}
function rdWatch(){try{rdShort()}catch(e){}if(!window.ResizeObserver||!document.documentElement.classList.contains('ph'))return;const f=document.querySelector('.felt');if(!f||f===RD.wf)return;RD.wf=f;if(!RD.ro)RD.ro=new ResizeObserver(()=>{clearTimeout(RD.rg);RD.rg=setTimeout(()=>{try{rdShort();rdGrow()}catch(e){}},80)});RD.ro.disconnect();RD.ro.observe(f)}
function tbDiff(S,N){if(!S||!N||S.gid!==N.gid||!S.hc||!N.hc||!BF.motion())return;const me=viewSeat();
  const seat=s=>s===me?document.querySelector('.mine .hand .card:last-child')||document.querySelector('.mine .hand'):document.querySelector(`#app .opps [data-opp="${s}"]`);
  const deck=(S.trn>N.trn)?'.pile.pr .stack':(S.drn>N.drn)?'.pile.pl .stack':'';
  const dk=deck?document.querySelector(deck):null,dr=dk?dk.getBoundingClientRect():null;
  const back=deck&&deck.includes('pr')?'tr':'door';
  N.hc.forEach((h,i)=>{const d=h-S.hc[i];if(d<=0||!dr)return;const to=seat(i);if(!to)return;const r=to.getBoundingClientRect();
    for(let k=0;k<Math.min(d,4);k++)tbFly(`<div style="width:44px;height:62px;border-radius:5px;overflow:hidden;box-shadow:0 4px 10px rgba(0,0,0,.6)">${cardBack(back)}</div>`,dr,r,560,k*130)});
  // level-up: a gold medal flies from the fight to the hero
  if(me>=0&&N.me===S.me&&N.lvl[me]>S.lvl[me]){const from=document.querySelector('.arena .score.hero')||document.querySelector('.arena');const to=document.querySelector('.mine .bfhero')||document.querySelector('.mine .lv');
    if(from&&to){tbFly(`<div class="tbbadge">+${N.lvl[me]-S.lvl[me]}</div>`,from.getBoundingClientRect(),to.getBoundingClientRect(),700)}}}
let _tbR=0;addEventListener('resize',()=>{clearTimeout(_tbR);_tbR=setTimeout(()=>{try{tbFan();tbFit()}catch(e){}},120);setTimeout(()=>{try{if(!document.documentElement.classList.contains('ph')&&typeof G!=='undefined'&&G){render();return}tbFan();tbFit();rdHand();rdGrow();rdLift()}catch(e){}},460)});
try{if(window.visualViewport)visualViewport.addEventListener('resize',()=>{clearTimeout(_tbR);_tbR=setTimeout(()=>{try{tbFan()}catch(e){}},120)})}catch(e){}

// ---- short words on the phone: the toast, questions and the dock keep to a few words ----
const tbPh=()=>document.documentElement.classList.contains('ph');
(function(){
  const _t=toastHTML;toastHTML=function(){if(!tbPh())return _t();const t=UI.toast;if(!t||t.until<Date.now())return '';const fresh=UI.toastSeen!==t;UI.toastSeen=t;
    const first=String(t.t).replace(/\([^)]*\)/g,'').split(/(?<=[.!?:;])\s|:\s|\.\s/)[0].replace(/[.:;]+$/,'');
    return `<div class="toast${fresh?' fresh':''}" role="alert" title="${esc(t.t)}"><b>💥 Ouch!</b> ${esc(bfCap(first,6))}</div>`};})();

// a rival one fight from winning: one short banner; the best counter is a button in the dock
(function(){
  const _ww=winWarnHTML;winWarnHTML=function(me){if(!tbPh())return _ww(me);const cb=G.cb;const th=cb&&winThreat(cb);if(!th)return '';const f=P(th.who);const nm=esc(f.nm.split(/[ ,]/)[0]);
    return isMe(th.who)?`<div class="winwarn me" role="status"><b>🏆 Win this fight, win the game!</b></div>`:`<div class="winwarn" role="alert"><b>⚠ ${nm} wins the game with this fight!</b></div>`};
  const _p2=promptHTML;promptHTML=function(me){let h=_p2(me);if(!tbPh()||!G||!G.cb||me<0||!P(me).human)return h;const cb=G.cb;
    // short labels on the ability buttons (charm, shoo, bribe ...)
    h=h.replace(/(<button class="btn[^"]*" data-mv='[^']*'>)([^<]*)(<\/button>)/g,(m,a,x,z)=>a+bfCap(x.replace(/\s+/g,' ').trim(),6)+z);
    const th=winThreat(cb);if(th&&!isMe(th.who)&&sideToAct()===me&&cb.stage==='others'&&!G.q){const c=coach(me).counter;const m=c&&(c.one||(c.two&&c.two[0]));
      if(m&&m.card!=null)h=h.replace('<div class="acts main">',`<div class="acts main"><button class="btn primary rec" data-mv='${esc(JSON.stringify(m))}'>${esc(bfCap('Stop: '+moveLabel(m).replace(/<[^>]+>/g,''),6))}</button>`)}
    return h}})();

// ---- painted extras (media/*.webp, deployed beside the page): portraits, card backs, tables ----
(function(){
  if(typeof IS_JSDOM!=='undefined'&&IS_JSDOM)return;
  const R=document.documentElement;
  // seat and fight avatars: the hero's painted portrait (class art stays for unnamed heroes)
  const _av=bfAv;bfAv=function(p,cls){if(p.i===0&&UI.cmp&&typeof JC!=='undefined')return `<img class="${cls||''}" src="${JC.head('you')}" alt="" draggable="false">`;return dkPortrait(p.nm,cls)||dkPortrait(spareFace(p),cls)||_av(p,cls)};
// a seat with no portrait of its own (the story's 'Rookie') gets a face nobody else at the table has, never the narrator's (review r2 #5)
function spareFace(p){const used=new Set((G&&G.pl||[]).map(q=>String(q.nm||'').split(/[ ,]/)[0].toLowerCase()));const free=[...DK_PORT].filter(k=>k!=='hobb'&&!used.has(k));return free.length?free[p.i%free.length]:''}
  function unl(t){try{const u=GXC.unlocked().filter(x=>x.type===t);return u.length?u[u.length-1].id:null}catch(e){return null}}
  // card backs: painted door/treasure backs; a campaign card-back unlock replaces the door back
  const _cb=cardBack;
  cardBack=function(kind){const door=kind!=='tr';const id=door?(unl('cardback')||'door'):'treasure';
    return `<span class="pbk">${_cb(kind)}<i style="background-image:url(media/back-${id}.webp)"></i></span>`};
  // tables: painted tavern (or an unlocked vault) over the CSS wood; the wood stays while loading and on Low graphics
  const seen={};let cur='';
  function tableApply(){const id=unl('table')||'tavern';const ph=id==='tavern'&&matchMedia('(orientation:portrait)').matches;const f=id==='tavern'&&ph?'table-tavern-phone':'table-'+id;
    if(f===cur)return;
    const go=()=>{cur=f;R.style.setProperty('--tbl-img',`url(media/${f}.webp)`);R.dataset.timg='1'};
    if(seen[f])return go();const im=new Image();im.onload=()=>{seen[f]=1;go()};im.src='media/'+f+'.webp'}
  const _r=render;render=function(){const r=_r.apply(this,arguments);tableApply();return r};
  addEventListener('resize',tableApply);addEventListener('orientationchange',tableApply);
  ['door','treasure','cellar-oak','corridor-brass','crypt-bone'].forEach(n=>{new Image().src='media/back-'+n+'.webp'});
  window.handIc=()=>document.documentElement.classList.contains('dk-hand')?'<img class="pic" src="media/icon-hand.webp" alt="">':'✋';
  tableApply();
  // painted HUD pieces: each class goes on <html> once its file has loaded (the CSS fallback stays until then)
  [['dk-slot','ui-slot-head'],['dk-chip','ui-rival-chip'],['dk-gi','icon-gear'],['dk-clash','ui-clash-hero'],['dk-med','ui-medallion'],['dk-par','ui-parchment'],['dk-pile','pile-door'],['dk-curse','token-curse'],['dk-hand','icon-hand'],['dk-lv','icon-level'],['dk-bt','ui-bubble-tail']].forEach(([c,f])=>{const im=new Image();im.onload=()=>R.classList.add(c);im.src='media/'+f+'.webp'});
})();

// ---- readable table (rd.css): the centre card is the stage, the hand is whole cards, the picked card grows off the stage ----
function rdHand(){const hd=document.querySelector('.mine .hand');if(!hd)return;const ph=document.documentElement.classList.contains('ph');const n=hd.querySelectorAll(':scope>.card').length;if(!n)return;
  const gap=ph?6:12,room=hd.clientWidth-(ph?8:16);let w;if(ph){const per=Math.max(1,Math.min(n,Math.floor((room+gap)/(82+gap))));w=Math.min(110,Math.floor((room-gap*(per-1))/per))}else{let g=gap;if(n*120+(n-1)*g>room)g=6;w=Math.floor((room-g*(n-1))/n);w=Math.min(innerWidth>=1700&&innerHeight>=1000?164:132,w);let ov=0;if(w<100){w=100;g=Math.floor((room-n*w)/Math.max(1,n-1));if(g<0){ov=g;g=0}}hd.style.setProperty('--rdhgap',g+'px');hd.style.setProperty('--rdhov',ov+'px')}  // PC: always one row (overlap a little past 100px)
  if(ph&&innerWidth>innerHeight)w=Math.min(w,Math.max(50,Math.floor((innerHeight-250)*.34)));  // phone landscape: cards sized to the free band under the board
  // portrait phone: one row of cards big enough to read, always whole: more than fit are pages (swipe, or the tab at the edge that says how many more)
  const row=ph&&innerHeight>=innerWidth;if(row)w=innerHeight<600?84:innerHeight<700?100:124;
  const per=innerWidth<350?2:3;let paged=row&&n>per;if(paged){const p=Math.ceil((innerWidth-hd.getBoundingClientRect().left-4)/per);w=Math.min(w,innerWidth-40-(per-1)*p);hd.style.setProperty('--rdpg',p-w+'px')}  // the next page starts past the screen edge
  const grid=row&&n>per&&(document.documentElement.classList.contains('bf-handpick')||document.documentElement.classList.contains('bf-toss'));hd.classList.toggle('rdgrid',grid);if(grid){paged=false;w=Math.min(100,Math.floor((room-gap*(Math.ceil(n/2)-1))/Math.ceil(n/2)))}
  hd.classList.toggle('paged',paged);
  // grid of the whole hand: a long name gets smaller letters, never a broken word
  setTimeout(()=>hd.querySelectorAll(':scope>.card .cn').forEach(x=>{x.style.fontSize='';for(let f=13;grid&&f>11&&x.scrollWidth>x.clientWidth;)x.style.setProperty('font-size',(f-=.5)+'px','important')}),0);
  const big=!ph&&innerWidth>=1700&&innerHeight>=1000;if(big){w=Math.min(205,Math.max(150,Math.floor((Math.min(room,1240)-gap*(n-1))/n)));const ov=Math.min(0,Math.floor((Math.min(room,1240)-n*w-(n-1)*gap)/Math.max(1,n-1)));hd.style.setProperty('--rdhgap',(ov<0?Math.max(0,gap+ov):gap)+'px');hd.style.setProperty('--rdhov',Math.min(0,gap+ov)+'px')}   // at most 1240 px wide (more cards overlap): the outer cards stay near the line   // a big screen has the room for cards with their text
  hd.classList.toggle('rdrow',row);hd.classList.toggle('scrolls',row);hd.classList.toggle('rdtxt',row&&innerHeight>=700||big&&w>=150);
  hd.style.setProperty('--rdhw',w+'px');
  hd.classList.remove('rdfan');const shortPh=ph&&!row&&matchMedia('(max-height:700px)').matches;
  if(shortPh&&n>Math.max(1,Math.floor((room+gap)/(w+gap)))){const ov=Math.min(-4,Math.floor((room-n*w)/(n-1)));hd.classList.add('rdfan');hd.style.setProperty('--rdhov',ov+'px')}  // landscape: one fanned row, slices overlap sideways
  // WebKit (iPhone Safari) shrinks a scrolling flex child: pin the hand's height to its tallest card
  const cs0=[...hd.querySelectorAll(':scope>.card')];hd.style.removeProperty('min-height');const cs=getComputedStyle(hd);
  const S=UI.places,tall=Math.max(...cs0.map(x=>x.offsetHeight),hd.querySelector('.gap')&&S.tall||0);if(S)S.tall=tall;   // an empty place does not lower the row
  hd.style.minHeight=(tall+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)).toFixed(0)+'px';rdMore(hd,paged)}
// the tab at the right edge of a paged hand: how many cards wait there, tap = next page; on the last page it leads back to the first
function rdMore(hd,on){let b=hd.parentElement.querySelector('.hmore');if(!on){if(b)b.remove();return}
  if(!b){b=document.createElement('button');b.type='button';b.className='hmore';hd.after(b);
    b.onclick=()=>{const c=hd.children,p=c[1].offsetLeft-c[0].offsetLeft;hd.scrollTo({left:b.dataset.n>0?hd.scrollLeft+p*Math.round(hd.clientWidth/p):0,behavior:BF.motion()?'smooth':'auto'})};
    hd.addEventListener('scroll',()=>rdMoreN(hd,b),{passive:true})}
  b.style.top=hd.offsetTop+6+'px';b.style.height=hd.offsetHeight-12+'px';rdMoreN(hd,b)}
function rdMoreN(hd,b){const R=hd.getBoundingClientRect(),n=[...hd.querySelectorAll(':scope>.card:not(.gap)')].filter(c=>c.getBoundingClientRect().left>R.right-20).length;if(b.dataset.n===String(n))return;
  b.dataset.n=n;b.innerHTML=n?`<span>+${n}</span><span aria-hidden="true">›</span>`:'<span aria-hidden="true">‹</span>';b.setAttribute('aria-label',n?`${n} more card${n>1?'s':''}`:'Back to the first cards')}
// the stage card: the full text (and a monster's Mishap), not the 7-word teaser
function rdStage(){document.querySelectorAll('.arena .card[data-card],#bfrev .bfrc .card[data-card]').forEach(e=>{const id=+e.dataset.card,c=cd(id);if(!c)return;e.classList.add('stg');
  let cx=e.querySelector('.cx');if(!cx){cx=document.createElement('span');cx.className='cx';e.appendChild(cx)}
  cx.innerHTML=esc((G&&!G.cb&&phOn()&&!e.closest('#bfrev')?shortX(c):c.x)||'')+(c.t==='monster'&&c.badt?`<b class="bad">${esc(c.badt)}</b>`:'');
  e.style.removeProperty('height');
  const k=(G?G.gid+':'+G.turn:'')+':'+id;if(!RD.seen[k]){RD.seen[k]=1;if(BF.motion()&&!e.closest('#bfrev'))e.classList.add('rdnew')}});rdGrow()}
// the stage card takes the table's free height (a bigger picture), never more than a real card's shape
function rdGrow(){const ar=document.querySelector('.arena');if(!ar)return;const cs=[...ar.querySelectorAll('.card.stg')];if(!cs.length)return;cs.forEach(e=>e.style.removeProperty('height'));const A=ar.getBoundingClientRect();let lo=1e9,hi=-1e9;
  ar.querySelectorAll(':scope>*,:scope>.bfstage>*,:scope>.vs>*').forEach(x=>{if(x.classList.contains('vs')||x.classList.contains('bfstage'))return;const r=x.getBoundingClientRect();if(!r.height)return;lo=Math.min(lo,r.top);hi=Math.max(hi,r.bottom)});
  const F=document.documentElement.classList.contains('ph')?ar.closest('.felt'):null;const FR=F?F.getBoundingClientRect():A;if(F)lo=Math.max(lo,A.top);const avail=Math.min(A.bottom,FR.bottom)-Math.max(A.top,FR.top);const slack=Math.floor(avail-(hi-lo)-6);   // measured against the visible table, not an arena that runs past it
  if(slack<-2){cs.forEach(e=>{const h0=e.getBoundingClientRect().height,tg=e.querySelector('.aw .tag');const am=Math.max(36,tg?Math.ceil(tg.getBoundingClientRect().height)+6:36);e.style.setProperty('--awmin',am+'px');const h=Math.max(120,h0+slack);e.style.height=h.toFixed(0)+'px';if(e.scrollHeight>h-8)e.style.height=e.scrollHeight+8+'px'});return}   // the picture shrinks but never below its level badge, and the words never cover it   // too tall for the table: the picture gives way, the words never do
  cs.forEach(e=>e.style.removeProperty('--awmin'));if(slack<4)return;cs.forEach(e=>{const r=e.getBoundingClientRect();const h=Math.min(r.height+slack,r.width*1.5);if(h>r.height+2)e.style.height=h.toFixed(0)+'px'})}
// the picked hand card grows to a readable size but never over the stage: it slides down/sideways (and only shrinks if there is no room)
function rdLift(){document.querySelectorAll('.rd-lift').forEach(x=>x.remove());const e=document.querySelector('.mine .hand>.card.bf-picked');if(!e||e.closest('.rdrow'))return;const tr=e.style.transition;e.style.transition='none';e.style.setProperty('--ls','1');e.style.setProperty('--lx','0px');e.style.setProperty('--ly','0px');
  const r=e.getBoundingClientRect();e.offsetWidth;e.style.transition=tr;if(!r.width)return;const ph=document.documentElement.classList.contains('ph');let s=(ph?168:206)/r.width;if(s<1)s=1;
  const bar=document.querySelector('.gx-bar'),pr=document.querySelector('#prompt');let top=bar?bar.getBoundingClientRect().bottom+4:0;document.querySelectorAll('.arena .card.stg,.arena .bfbig,.arena .bfdoor,.arena .fbtns'+(ph?'':',#prompt')).forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&q.right>r.left-r.width&&q.left<r.right+r.width)top=Math.max(top,q.bottom+6)});
  const bot=Math.min(innerHeight,ph&&pr&&!document.documentElement.classList.contains('ph-l')?pr.getBoundingClientRect().top:innerHeight)-4;if(r.height*s>bot-top)s=Math.max(1,(bot-top)/r.height);const H=r.height*s,W=r.width*s;
  let y=0;if(r.bottom-H<top)y=top-(r.bottom-H);if(r.bottom+y>bot)y=bot-r.bottom;
  const cx=r.left+r.width/2;let x=0;if(cx-W/2<4)x=4-(cx-W/2);if(cx+W/2>innerWidth-4)x=innerWidth-4-(cx+W/2);
  if(ph){// phone: the hand scrolls and would crop the grown card, so a copy floats above the board (taps still go to the real card)
    const c=e.cloneNode(true);c.classList.remove('bf-picked');c.classList.add('rd-lift');c.removeAttribute('data-card');c.removeAttribute('id');c.setAttribute('aria-hidden','true');c.tabIndex=-1;
    Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',zIndex:'60',pointerEvents:'none',transformOrigin:'50% 100%',transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`});
    c.style.setProperty('--w',r.width+'px');['.cn','.tag','.gold','.aw'].forEach(q=>{const a=e.querySelectorAll(q),b=c.querySelectorAll(q);a.forEach((x,k)=>{if(b[k]){const cs=getComputedStyle(x);b[k].style.fontSize=cs.fontSize;if(q==='.aw')b[k].style.height=cs.height}})});   // the copy keeps the hand card's own text sizes
    document.body.appendChild(c);return}
  e.style.setProperty('--ls',s.toFixed(3));e.style.setProperty('--lx',x.toFixed(1)+'px');e.style.setProperty('--ly',y.toFixed(1)+'px')}
// the fight's Run / Help / Fight! lie with the line that names them (phone: above it in the bottom bar; laptop: under it, over my hand)
function rdBtns(){const pr=document.querySelector('#prompt');if(!pr)return;let f=document.querySelector('.arena>.fbtns');if(f)RD.fb=f;else if(RD.fb&&!RD.fb.isConnected&&!pr.querySelector('.fbtns')&&String(($('#app')||{})._h).includes('class="fbtns"'))f=RD.fb;
  if(f)pr[document.documentElement.classList.contains('ph')?'prepend':'append'](f)}

// a short note next to something that cannot act right now (a deck, a greyed-out button), so no tap goes unanswered
function rdTip(el,txt){document.querySelectorAll('.rd-tip').forEach(x=>x.remove());if(!el||!txt)return;const r=el.getBoundingClientRect();const t=document.createElement('div');t.className='rd-tip';t.setAttribute('role','status');t.textContent=txt;document.body.appendChild(t);
  const w=t.offsetWidth,h=t.offsetHeight;let x=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2)),y=r.bottom+8;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-8);t.style.left=x+'px';t.style.top=y+'px';clearTimeout(RD.tipT);RD.tipT=setTimeout(()=>t.remove(),3200)}
// iPhone Safari sends no click for a tap on a plain element (a glowing pile, the hero, a seat): when a short touch press-and-release
// on a game target gets no click from the browser, send the click ourselves (a real click, if it comes, wins and nothing doubles)
RD.TAPSEL='[data-bfz],.bf-tgt,.pile,.bfdoor,.seat,[data-opp],.arena .card,.mine .gear,.mine .bfav';
document.addEventListener('click',()=>{RD.clicked=Date.now()},true);
document.addEventListener('pointerdown',e=>{const el=e.pointerType==='mouse'?null:e.target.closest(RD.TAPSEL);RD.pd=el?{el,x:e.clientX,y:e.clientY,t:Date.now()}:null},true);
document.addEventListener('pointerup',e=>{const d=RD.pd;RD.pd=null;if(!d||Date.now()-d.t>600||Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||!d.el.contains(e.target))return;const t0=Date.now();setTimeout(()=>{if(!(RD.clicked>=t0)&&d.el.isConnected)d.el.click()},90)},true);
document.addEventListener('click',e=>{if(!G||BF.pick!=null||BF.drag)return;const pl=e.target.closest('.pile');if(!pl||e.target.closest('[data-card],.bf-tgt')||pl.classList.contains('bf-tgt'))return;
  const me=viewSeat();if(pl.classList.contains('pl')){if(me>=0&&e.target.closest('.stack')&&validMoves(me).some(m=>m.act==='kick')){bfKick();return}rdTip(pl,`Door deck: ${G.door.length} cards left, ${G.dd.length} thrown away.${G.dd.length?' Top: '+cname(G.dd[G.dd.length-1])+'.':''}`)}
  else rdTip(pl,`Treasure deck: ${G.tr.length} cards left, ${G.td.length} thrown away.${G.td.length?' Top: '+cname(G.td[G.td.length-1])+'.':''}`)});
// phone: a tap on the board outside an open panel closes the panel (and does nothing else), like any phone sheet
document.addEventListener('pointerdown',e=>{if(!document.documentElement.classList.contains('ph')||typeof GX==='undefined'||!GX.open||!G)return;if(e.target.closest('.gx-drawer,.gx-bar,.dlg,#modal,.gx-reopen'))return;GX.close();BF.eat=Date.now()+450},true);
// ---- laptop: the line and its buttons lie between the table and my hand; a card opens next to the place I touched, on the side of the middle ----
function rdBar(){const R=document.documentElement;if(R.classList.contains('ph'))return;const m=document.querySelector('.mine'),d=document.querySelector('.gx-dock');if(!m||!d)return;
  R.style.setProperty('--dockh',d.offsetHeight+'px');R.style.setProperty('--mineh',m.offsetHeight+'px')}
(function(){let at=null;addEventListener('pointerdown',e=>{if(!e.target.closest('.gx-drawer'))at={x:e.clientX,y:e.clientY}},true);
  const _r=render;render=function(){const x=_r.apply(this,arguments);rdBar();return x};addEventListener('resize',()=>setTimeout(rdBar,480));
  const _s=GX.show;GX.show=function(id){const r=_s.apply(this,arguments),e=id==='dkCard'&&document.getElementById(id);if(e){const on=at&&!document.documentElement.classList.contains('ph');e.classList.toggle('near',!!on);
    if(on){const w=e.offsetWidth,h=e.offsetHeight,bar=document.querySelector('.gx-bar').offsetHeight+8;e.style.setProperty('--nx',Math.max(8,Math.min(innerWidth-w-8,at.x+(innerWidth/2-at.x)*.6-w/2))+'px');e.style.setProperty('--ny',Math.max(bar,Math.min(innerHeight-h-8,at.y-h*.6))+'px')}}return r}})();
