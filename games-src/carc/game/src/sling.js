// ---------- the fair and the sling (switch sl): the aiming game on the page ----------
// Uses the globals of bf.js and exp-ui.js. Colours as on the wheel: outline #43200f, cream #fbf1d6, grey stone #9aa3ab.
const SLNS='http://www.w3.org/2000/svg',SLOUT='#43200f';

// the map's box plus 1.5 tiles on every side, in world units (100 per tile)
function slingBounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const k of Object.keys(G.tiles)){const [x,y]=unkey(k);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return [a*100-150,b*100-150,(c+1)*100+150,(d+1)*100+150]}

// frames the fair tile and the 8 round it; for knock and swap also the nearest (at most 6) throw points
function slingCam(){const [x,y]=unkey(G.fair.k),cells=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)cells.push([x+dx,y+dy]);
  if(G.fair.kind==='knock'||G.fair.kind==='swap'){const d=m=>Math.hypot(m.x-x-.5,m.y-y-.5);validMoves(G.fair.q[0]).filter(m=>m.act==='throw').sort((p,q)=>d(p)-d(q)).slice(0,6).forEach(m=>cells.push([Math.floor(m.x),Math.floor(m.y)]))}
  tweenView(frameCells(cells,GLOWMIN(),CAMMAX()),400)}

function slingLine(){return UI.sling?'Tap again to let go.':'Tap where you aim.'}

// the ring's place: the formula, or in reduced motion the same formula jumping every 700 ms
function slingLoop(){const S=UI.sling;if(!S)return;const el=performance.now()-S.t0,t=UI.reduce?Math.floor(el/700)*.7:el/1000;
  S.rx=S.x+85*Math.sin(t*2.1);S.ry=S.y+60*Math.sin(t*2.9+1);for(const q of S.rings){q.setAttribute('cx',S.rx.toFixed(1));q.setAttribute('cy',S.ry.toFixed(1))}S.raf=requestAnimationFrame(slingLoop)}

function slingDraw(){const S=UI.sling,w=$('#world'),el=document.createElementNS(SLNS,'svg');
  el.setAttribute('class','sling-svg');el.setAttribute('width','1');el.setAttribute('height','1');el.setAttribute('style','position:absolute;left:0;top:0;overflow:visible;z-index:6;pointer-events:none');
  el.innerHTML='<ellipse cx="'+S.x+'" cy="'+S.y+'" rx="85" ry="60" fill="none" stroke="#fff3dc" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/><path d="M'+(S.x-10)+' '+S.y+'h20M'+S.x+' '+(S.y-10)+'v20" stroke="#fff3dc" stroke-width="6"/><path d="M'+(S.x-10)+' '+S.y+'h20M'+S.x+' '+(S.y-10)+'v20" stroke="'+SLOUT+'" stroke-width="3"/><circle class="sl-ring" r="17" fill="none" stroke="'+SLOUT+'" stroke-width="7"/><circle class="sl-ring" r="17" fill="rgba(255,210,74,.25)" stroke="#ffd24a" stroke-width="3.5"/>';
  w.appendChild(el);S.el=el;S.rings=[...el.querySelectorAll('.sl-ring')]}

function slingStop(){const S=UI.sling;UI.sling=null;if(S&&S.raf)cancelAnimationFrame(S.raf);if(S&&S.el&&S.el.remove)S.el.remove();document.querySelectorAll('.sling-svg').forEach(e=>e.remove())}

// first tap: the target (kept inside the map plus 1.5 tiles); second tap anywhere: let go
function slingTap(cx,cy){if(!myTurn('throw'))return;if(UI.sling){slingFire();return}
  const r=boardEl().getBoundingClientRect(),B=slingBounds();
  const x=Math.min(B[2],Math.max(B[0],(cx-r.left-UI.view.x)/UI.view.s)),y=Math.min(B[3],Math.max(B[1],(cy-r.top-UI.view.y)/UI.view.s));
  UI.sling={x,y,t0:performance.now(),n:G.fair.q.length,rx:x,ry:y};slingDraw();slingLoop()}

function slingFire(){const S=UI.sling;if(!S)return;const s=G.fair.q[0];let m={act:'throw',x:S.rx/100,y:S.ry/100};
  slingStop();if(!isLegal(m,s))m={act:'throw',x:S.x/100,y:S.y/100};buzz(15);performMove(m,s)}

// called at each render: the aim ends when the throw step is over or the seat changed; never during a computer's simulation
function slingSync(){if(UI.sim||!UI.sling)return;if(!myTurn('throw')||UI.sling.n!==G.fair.q.length)slingStop()}

// the hand for step 'throw': the sling picture and, once a target is set, 'Aim again'
function slingHand(h){if(G.step!=='throw')return;
  h.innerHTML='<div class="sl-pic">'+xpSvg('sling')+'</div>'+(UI.sling?'<button type="button" class="btn big" id="hskip">Aim again</button>':'');
  const b=h.querySelector('#hskip');if(b)b.onclick=()=>{slingStop();slingHand(h);renderStatus()}}

// the swinging meter: 0..100..0, toss 1.5 s there and back, grab 1.0 s; the value is a whole number in 0..100
function meterVal(toss,ms){const D=toss?1500:1000,ph=(ms%(2*D))/D;return Math.min(100,Math.max(0,Math.round((ph<=1?ph:2-ph)*100)))}

function meterHand(h){const toss=G.step==='toss';if(!toss&&G.step!=='grab')return;
  const g0=toss?50:70,t0=performance.now();
  h.innerHTML='<div class="sl-bar" style="position:relative;width:min(260px,70vw);height:26px;background:#f6ead2;border:2px solid '+SLOUT+';border-radius:6px;overflow:hidden"><i style="position:absolute;top:0;bottom:0;left:'+g0+'%;right:0;background:#3b8a45"></i><i class="sl-mark" style="position:absolute;top:0;bottom:0;left:0;width:4px;margin-left:-2px;background:'+SLOUT+'"></i></div><button type="button" class="btn big" id="hmeter">'+(toss?'Throw':'Catch')+'</button>';
  const mark=h.querySelector('.sl-mark'),btn=h.querySelector('#hmeter');let v=0,stop=false;
  const tick=()=>{if(stop||!btn.isConnected)return;v=meterVal(toss,performance.now()-t0);mark.style.left=v+'%';requestAnimationFrame(tick)};
  btn.addEventListener('click',()=>{if(stop)return;stop=true;const s=sideToAct();performMove(toss?{act:'toss',d:v}:{act:'grab',h:v},s)});
  tick()}

// a stone flies in 500 ms with an arc, then a dust ring 300 ms; returns the time in ms (reduced: only the dot, 0 ms)
function throwFx(e){const w=$('#world'),F=G.fair?G.fair.k:UI.fairK,[fx0,fy0]=F?unkey(F):[e.x/100-.5,e.y/100-.5],x0=(fx0+.5)*100,y0=(fy0+.5)*100,x1=100*e.x,y1=100*e.y;
  const mk=(cls,css)=>{const d=document.createElement('div');d.className=cls;d.style.cssText='position:absolute;pointer-events:none;'+css;w.appendChild(d);return d};
  if(e.kind==='aim')mk('aim-dot','left:'+(x1-5)+'px;top:'+(y1-5)+'px;width:10px;height:10px;border-radius:50%;background:'+PCOL[e.p]+';border:2px solid '+SLOUT);
  if(UI.reduce)return 0;
  sfx('throw');
  const st=mk('sling-stone','left:'+(x0-6)+'px;top:'+(y0-6)+'px;width:12px;height:12px;border-radius:50%;background:#9aa3ab;border:2px solid '+SLOUT);
  const mx=(x0+x1)/2,my=(y0+y1)/2;
  if(st.animate)st.animate([{left:x0-6+'px',top:y0-6+'px'},{left:mx-6+'px',top:my-60+'px',offset:.5},{left:x1-6+'px',top:y1-6+'px'}],{duration:500});
  const pl=e.home||[];
  setTimeout(()=>{st.remove();const d=mk('sling-dust','left:'+(x1-15)+'px;top:'+(y1-15)+'px;width:30px;height:30px;border-radius:50%;border:3px solid #fbf1d6');
    if(d.animate)d.animate([{transform:'scale(.5)',opacity:1},{transform:'scale(1.6)',opacity:0}],{duration:300});setTimeout(()=>d.remove(),300);
    pl.forEach(q=>{const p=mk('sling-puff','left:'+(q.x-7)+'px;top:'+(q.y-7)+'px;width:14px;height:14px;border-radius:50%;background:#fbf1d6;border:2px solid '+SLOUT);setTimeout(()=>p.remove(),400)})},500);
  return 800}

// removes every aim dot
function fairClear(){document.querySelectorAll('.aim-dot').forEach(e=>e.remove())}
