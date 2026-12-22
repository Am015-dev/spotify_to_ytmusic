// ===================== Calm table (owner, 22 Dec: "fast animations I cannot follow", "inconsistent tokens") =====================
// One place that says what just happened. Every rival step (and every automatic step of yours) makes ONE card in the tray: who did what, and the result in words.
// The computer waits until the card has been up for CALM_MS (a tap on the board shortens it, Skip jumps to your turn). Reads G only, never changes it.
const CALM_MS=1400,CALM={prev:null,card:null,until:0};
function calmState(){return {seed:G.seed,logN:G.logN||0,turn:G.turn,cur:G.cur,start:G.move?G.move.start:-1,drops:G.move?G.move.drops.length:0,tot:G.pl.map(p=>shownTotal(p)),parts:G.pl.map(p=>scoreOf(p)),
  tiles:G.board.map(t=>t.m.length+'|'+(t.palm||0)+'|'+(t.pal||0)+'|'+t.camel+'|'+t.tent)}}
const calmTile=i=>'the '+tileName(G.board[i]);   // the tile is ringed: no letters needed
function calmNote(){if(!G||UI.sim){CALM.prev=null;return}
  const s=calmState(),b=CALM.prev;CALM.prev=s;if(!b||b.seed!==s.seed){CALM.card=null;CALM.until=0;return}
  if(s.turn!==(CALM.t0||{}).turn)CALM.t0=s;
  if(b.cur!==s.cur&&UI.hurry!==2)UI.hurry=false;   // a tap hurries this rival's turn only
  const mv=G.move;let c=null;
  if(mv&&mv.drops.length&&(mv.drops.length>b.drops||b.start!==mv.start)){const d=mv.drops[mv.drops.length-1],n=mv.hand.length;
    c={p:G.cur,t:`${G.pl[G.cur].nm} drops 1 ${MNAME[d.c]} on ${calmTile(d.i)}`,r:`${n} left to drop`,from:mv.path[mv.path.length-2],to:d.i}}
  else{const f=G.log.filter(e=>e.i>b.logN&&e.c!=='turn'&&e.c!=='round'&&!/opens for|coached/.test(e.t)).reverse();if(!f.length)return;
    const at=G.pl.findIndex(p=>f[0].t.indexOf(p.nm)===0),p=at<0?Math.max(0,b.cur):at;
    if(mv&&!mv.drops.length)c={p,t:`${G.pl[p].nm} lifts ${mv.hand.length} from ${calmTile(mv.start)}`,r:'They walk one tile per drop',from:mv.start,to:null};
    else{const ch=s.tiles.findIndex((x,i)=>x!==b.tiles[i]&&!(G.act&&G.act.tile===i)),d=s.tot[p]-b.tot[p],why=d?plWhy(p,d,b.parts[p],s.parts[p]).replace(/^.*?([+\u2212]\d+)(: )?(points)?/,(m,n)=>n+(Math.abs(d)===1?' point':' points')+(/: /.test(m)?': ':'')).replace(/: \+/,': '):'';
      c={p,t:f[0].t.replace(/\s*\([^)]*\)/g,''),r:[f[1]?plShort(f[1].t):'',why].filter(Boolean).join('. '),from:b.start>=0&&G.act?b.last:null,to:G.phase==='bid'?null:G.act?(b.start<0&&ch>=0?ch:G.act.tile):ch>=0?ch:null}}}
  s.last=mv?mv.at:-1;c.t=plShort(c.t);CALM.card=c;CALM.until=Date.now()+CALM_MS;
  if(me()&&!G.pl[c.p].human&&G.phase!=='over')setTimeout(()=>{if(CALM.card===c&&G&&!G.over&&!G.coach&&!G.tut)toast(plCap(c.t))},0)}   // the rival's last step stays readable while your buttons are already up
// ---------- the rival waits for you (playbook 4.5): at most two taps a turn, after its walk and when its turn is over. Skip, or another speed, runs on ----------
function calmTaps(){return ANIM&&!UI.sim&&!online()&&(UI.speed||1)===1&&UI.hurry!==2&&!G.tut&&!G.coach&&!document.body.classList.contains('lesson')&&G.pl.some(p=>p.human)&&!me()&&!P(sideToAct()).human}
function calmWaiting(){return !!CALM.wait&&!!G&&!G.over&&CALM.wait===G.seed+'/'+G.turn+'/'+G.step&&calmTaps()}
function calmStop(m){const k=G.seed+'/'+G.turn+'/'+G.step;if(m.act!=='tribe'&&m.act!=='end'||CALM.passed===k||!calmTaps())return false;
  if(m.act==='end'&&G.act){const p=G.cur,a=G.act,t0=CALM.t0,d=t0&&t0.turn===G.turn?shownTotal(P(p))-t0.tot[p]:0,nm=plName(P(p).nm);
    CALM.card={p,t:`${nm} took ${a.n} ${a.n>1?MPLUR[a.color]:MNAME[a.color]} on ${calmTile(a.tile)}`,r:d?plWhy(p,d,t0.parts[p],scoreOf(P(p))).replace(nm+' ','This turn '):'This turn: no points',from:null,to:a.tile}}
  CALM.wait=k;render();return true}
function calmGo(){if(!calmWaiting())return;CALM.passed=CALM.wait;CALM.wait=null;render();schedule()}
document.addEventListener('click',e=>{if(e.defaultPrevented||!calmWaiting()||!e.target.closest||!e.target.closest('#bd')||e.target.closest('button:not(.cgo),[data-seat],.tk,.spile,.deckback'))return;e.preventDefault();e.stopPropagation();calmGo()},true);
addEventListener('resize',()=>setTimeout(()=>{if(calmWaiting())render()},80));   // nothing else redraws while it waits: Skip follows the card to its new place
// ms still to wait before the computer may go on
function calmHold(){return Math.max(250,CALM.until-Date.now())}
(function(){const o=render;render=function(){try{calmNote()}catch(e){console.error(e)}return o.apply(this,arguments)}})();
// source and target of the step just shown stay ringed in the player's colour until the next step
(function(){const o=renderGrid;renderGrid=function(){const r=o.apply(this,arguments);const gr=$('#grid');if(gr&&G)gr.classList.toggle('many',UI.pick.length>8);const c=CALM.card;if(!c||!G||G.over||me()&&!UI.autoOn)return r;
  for(const [i,k] of [[c.from,'calm-from'],[c.to,'calm-to']]){const e=i!=null&&i>=0?tileEl(i):null;if(e){e.classList.add(k);e.style.setProperty('--cc',PCOL[c.p])}}return r}})();
// the tray under the board: your buttons, the turn track, or the card
function calmCardHtml(){const c=CALM.card,s=sideToAct(),i=c&&(me()||c.p===G.cur||G.phase==='bid')?c.p:s;if(i<0)return '';const on=c&&i===c.p;
  return `<div class="ccard" style="--pc:${PCOL[i]}"><img src="media/token-camel-${i}.webp" alt=""><span><b>${esc(on?c.t:plName(G.pl[i].nm)==='You'?'Your turn':plName(G.pl[i].nm)+' is choosing')}</b>${on&&c.r?`<small>${esc(c.r)}</small>`:''}${calmWaiting()?'<button type="button" class="cgo">Tap to go on</button>':''}</span></div>`}
(function(){const o=buildActs;buildActs=function(){const h=o.apply(this,arguments);if(!G||G.over||G.tut||G.coach||UI.modal)return h;
  if(!me()&&G.phase==='bid')return trackHtml(P(sideToAct()),[]);
  if(!h)return calmCardHtml();
  if(G.step==='move'&&G.move&&me()&&!f3Live()&&!/pws/.test(h))return `<div class="cnow chand">In your hand${mgHtml(G.move.hand)}</div>`+h;
  const c=CALM.card;if(me()&&G.phase==='turn'&&G.step!=='move'&&c&&G.pl[c.p].human&&c.p===G.cur&&!/pws/.test(h)&&!f3Live())return `<div class="cnow">${esc(c.r||c.t)}</div>`+h;return h}})();
(function(){const o=lineText;lineText=function(){const t=o.apply(this,arguments);if(!G||G.over||G.tut||G.coach||online()||G.q)return t;
  if(me()&&UI.autoMove)return {tribe:'Your people do their work',tile:'You use the tile',sell:'Your turn ends'}[G.step]||t;   // nothing to tap: this step runs by itself
  if(!me()){const s=sideToAct();if(s<0)return t;if(G.phase==='bid'&&CALM.card&&Date.now()<CALM.until)return plCap(CALM.card.t);const nm=plName(G.pl[s].nm);return nm==='You'?'Your turn':nm+(G.phase==='bid'?' is bidding':"'s turn")}return t}})();
// phone: the phase and round live in the header, so the rows above the board stay two (mats, line)
(function(){const o=render;render=function(){const r=o.apply(this,arguments);try{const t=$('#trk'),bar=$('.gx-bar'),ln=$('#line');if(t&&bar&&ln){const up=!document.documentElement.classList.contains('land');
  if(up&&t.parentNode!==bar)bar.insertBefore(t,bar.firstChild);else if(!up&&t.parentNode===bar)ln.after(t)}}catch(e){}return r}})();
