// ---------- readable table (rd.css): the centre card is the stage, the hand is whole cards, the picked card grows off the stage ----------
// Looks only: rules, engine and AI are untouched. Runs after tbl.js (it replaces the fan/fit shrinking with the rd.css layout).
document.documentElement.classList.add('rd');
const RD={seen:{}};
// the old layers shrank cards to fit; rd.css sizes them, so those passes stop (and their inline sizes are cleared once)
tbFan=function(){const hd=document.querySelector('.mine .hand');if(hd){['--hw','--ov','--vis'].forEach(k=>hd.style.removeProperty(k));hd.classList.remove('scrolls','tight');hd.classList.toggle('row',document.documentElement.classList.contains('ph'));hd.querySelectorAll('.cn').forEach(n=>n.style.fontSize='')}};
function rdHand(){const hd=document.querySelector('.mine .hand');if(!hd)return;const ph=document.documentElement.classList.contains('ph');const n=hd.querySelectorAll(':scope>.card').length;if(!n)return;
  const gap=ph?6:12,room=hd.clientWidth-(ph?8:16);let w;if(ph){const per=Math.max(1,Math.min(n,Math.floor((room+gap)/(82+gap))));w=Math.min(110,Math.floor((room-gap*(per-1))/per))}else{let g=gap;if(n*120+(n-1)*g>room)g=6;w=Math.floor((room-g*(n-1))/n);w=Math.max(120,Math.min(innerWidth>=1700&&innerHeight>=1000?164:132,w));hd.style.setProperty('--rdhgap',g+'px')}
  hd.style.setProperty('--rdhw',w+'px')}
tbFit=function(){const ar=document.querySelector('.arena');if(ar){ar.style.removeProperty('--cw');ar.classList.remove('tight')}};
// the stage card: the full text (and a monster's Bad Stuff), not the 7-word teaser
function rdStage(){document.querySelectorAll('.arena .card[data-card],#bfrev .bfrc .card[data-card]').forEach(e=>{const id=+e.dataset.card,c=cd(id);if(!c)return;e.classList.add('stg');
  let cx=e.querySelector('.cx');if(!cx){cx=document.createElement('span');cx.className='cx';e.appendChild(cx)}
  cx.innerHTML=esc(c.x||'')+(c.t==='monster'&&c.badt?`<b class="bad">${esc(c.badt)}</b>`:'');
  e.style.removeProperty('height');
  const k=(G?G.gid+':'+G.turn:'')+':'+id;if(!RD.seen[k]){RD.seen[k]=1;if(BF.motion()&&!e.closest('#bfrev'))e.classList.add('rdnew')}});rdGrow()}
// the stage card takes the table's free height (a bigger picture), never more than a real card's shape
function rdGrow(){const ar=document.querySelector('.arena');if(!ar)return;const cs=[...ar.querySelectorAll('.card.stg')];if(!cs.length)return;cs.forEach(e=>e.style.removeProperty('height'));const A=ar.getBoundingClientRect();let lo=1e9,hi=-1e9;
  ar.querySelectorAll(':scope>*,:scope>.bfstage>*,:scope>.vs>*').forEach(x=>{if(x.classList.contains('vs')||x.classList.contains('bfstage'))return;const r=x.getBoundingClientRect();if(!r.height)return;lo=Math.min(lo,r.top);hi=Math.max(hi,r.bottom)});
  const slack=Math.floor(A.height-(hi-lo)-6);
  if(slack<-2){cs.forEach(e=>{e.style.setProperty('--awmin','36px');const r=e.getBoundingClientRect();e.style.height=Math.max(120,r.height+slack).toFixed(0)+'px'});return}   // too tall for the table: the picture gives way, the words never do
  cs.forEach(e=>e.style.removeProperty('--awmin'));if(slack<4)return;cs.forEach(e=>{const r=e.getBoundingClientRect();const h=Math.min(r.height+slack,r.width*1.5);if(h>r.height+2)e.style.height=h.toFixed(0)+'px'})}
// the picked hand card grows to a readable size but never over the stage: it slides down/sideways (and only shrinks if there is no room)
function rdLift(){const e=document.querySelector('.mine .hand>.card.bf-picked');if(!e)return;e.style.setProperty('--ls','1');e.style.setProperty('--lx','0px');e.style.setProperty('--ly','0px');
  const r=e.getBoundingClientRect();if(!r.width)return;const ph=document.documentElement.classList.contains('ph');let s=(ph?168:206)/r.width;if(s<1)s=1;
  let top=0;document.querySelectorAll('.arena .card.stg,.arena .bfdoor,.arena .fbtns').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&q.right>r.left-r.width&&q.left<r.right+r.width)top=Math.max(top,q.bottom+6)});
  const bot=innerHeight-4;if(r.height*s>bot-top)s=Math.max(1,(bot-top)/r.height);const H=r.height*s,W=r.width*s;
  let y=0;if(r.bottom-H<top)y=top-(r.bottom-H);if(r.bottom+y>bot)y=bot-r.bottom;
  const cx=r.left+r.width/2;let x=0;if(cx-W/2<4)x=4-(cx-W/2);if(cx+W/2>innerWidth-4)x=innerWidth-4-(cx+W/2);
  e.style.setProperty('--ls',s.toFixed(3));e.style.setProperty('--lx',x.toFixed(1)+'px');e.style.setProperty('--ly',y.toFixed(1)+'px')}
// phone: the fight's Run / Help / Fight! go to the bottom bar, above the one-line status (the stage keeps the room for the card)
function rdBtns(){if(!document.documentElement.classList.contains('ph'))return;const f=document.querySelector('.arena>.fbtns'),pr=document.querySelector('#prompt');if(f&&pr)pr.prepend(f)}
(function(){const _r=render;render=function(){const x=_r.apply(this,arguments);try{rdHand();rdStage();rdBtns();rdLift()}catch(e){UI.lastErr='rd '+e}clearTimeout(RD.g);RD.g=setTimeout(()=>{try{rdGrow()}catch(e){}},260);return x};
  const _m=bfMark;bfMark=function(){const x=_m.apply(this,arguments);try{rdLift()}catch(e){}return x}})();
addEventListener('resize',()=>{setTimeout(()=>{try{rdHand();rdGrow();rdLift()}catch(e){}},150)});
