// ===================== Feel: juice on every move (R34 row 7) =====================
// Every effect is decoration only: pointer-events none, never blocks a tap, never longer than ~0.6 s, never changes G.
// 1 each drop dips its tile and plays a note one step higher than the last, so a walk builds up like a phrase
// 2 the last drop LANDS: the tile squashes and a ring in the collected tribe's colour bursts out of it
// 3 the score counts up and its mat glows once
const JU={drops:0,at:-1,raf:{}};
const JU_COL={vizier:'#f2c230',elder:'#f4f1ea',merchant:'#3fa34d',builder:'#2f6fd6',assassin:'#d23a2e',artisan:'#9a5bd0'};
function juOk(){return typeof ANIM!=='undefined'&&ANIM&&!document.hidden&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function juNote(k){try{if(!SND.on||!SND.ctx||SND.ctx.state!=='running')return;const f=392*Math.pow(1.122,Math.min(k,9));tone(f,.09,{type:'triangle',v:.07})}catch(e){}}
function juCls(el,c,ms){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms||600)}
function juRing(at,col,big){const fx=$('#fx');if(!fx)return;const r=document.createElement('div');r.className='jring'+(big?' big':'');r.style.left=at.x+'px';r.style.top=at.y+'px';r.style.setProperty('--jc',col||'#ffd35a');fx.appendChild(r);setTimeout(()=>r.remove(),600)}
function juCount(i,from,to){const se=seatEl(i);const b=se&&se.querySelector('.ss');if(!b)return;const n=[...b.childNodes].find(x=>x.nodeType===3);if(!n)return;
  cancelAnimationFrame(JU.raf[i]);const t0=performance.now(),dur=480;const step=t=>{const k=Math.min(1,(t-t0)/dur);const v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));
    const live=[...b.childNodes].find(x=>x.nodeType===3);if(live!==n||!n.isConnected)return;n.nodeValue=String(k>=1?to:v);if(k<1)JU.raf[i]=requestAnimationFrame(step)};JU.raf[i]=requestAnimationFrame(step)}
function juMove(cur){const mv=G.move;const n=mv?mv.drops.length:0;
  if(mv&&n>JU.drops&&(mv.start===JU.at||JU.at<0||JU.drops===0)){const te=tileEl(mv.at);juCls(te,'jdip',320);juNote(n-1)}
  JU.drops=mv?n:0;JU.at=mv?mv.start:-1}
function juice(prev,cur){if(!G||!prev||!cur)return;juMove(cur);if(!juOk()||G.over)return;
  // 2 the landing
  if(prev.step==='move'&&cur.step!=='move'&&cur.act&&cur.act.tile!=null){const te=tileEl(cur.act.tile);if(te){juCls(te,'jland',560);juRing(ctr(te.getBoundingClientRect()),JU_COL[cur.act.color])}}
  // 3 the score
  cur.tot.forEach((t,i)=>{const d=t-(prev.tot[i]||0);if(!d)return;const se=seatEl(i);if(!se)return;
    juCount(i,prev.tot[i]||0,t);juCls(se,d<0?'jhurt':'jglow',520)});
  if(cur.coins.some((c,i)=>c>(prev.coins[i]||0)))try{if(SND.on&&typeof sfx==='function')sfx('coins')}catch(e){}}
(function(){if(typeof animate!=='function')return;const o=animate;animate=function(prev){o.apply(this,arguments);try{juice(prev,snapState())}catch(e){console.error(e)}}})();
// ===================== Claims made obvious (iPhone report) =====================
// A claim (camel or tent), a palm or a palace, yours or the rival's: the tile flashes once (0.8 s, finite) in the owner's colour; the tray card says what
// happened (calm.js). Decoration only: never blocks a tap, never changes G.
function claimNote(f){if(!G||UI.sim||G.over||f.p==null||f.x==null)return;const t=G.board[f.x],p=G.pl[f.p];if(!t||!p)return;
  UI.cflash={i:t.i,until:Date.now()+800};
  setTimeout(()=>{try{renderGrid()}catch(e){}},0)}
