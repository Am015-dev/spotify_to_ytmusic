// ===================== Feel 1: floaters, palace chime, score ticks, turn-tracker slide, results fx =====================
// Decoration only: never changes G, never blocks a tap. Skipped under prefers-reduced-motion, a hidden tab and the test clocks
// (turbo/fake: window.__turboAdvance), so tests stay fast. Sound is synthesized (no files), quiet, honours the Menu > Sound > Effects toggle,
// and only starts after the first tap (SND.ctx is created by the first pointerdown). Coin fly, count-up, landing ring: juice.js.
const F1={};
function f1Ok(){return typeof ANIM!=='undefined'&&ANIM&&!document.hidden&&!window.__turboAdvance&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function f1Snd(n){try{if(!SND.on||!SND.ctx||SND.ctx.state!=='running')return;const o={type:'triangle'};
  switch(n){
  case 'tick':tone(1300+Math.random()*200,.03,{type:'triangle',v:.04});break;
  case 'palace':[392,494,587,784].forEach((f,k)=>tone(f,.5,{type:'triangle',v:.06,at:k*.07}));break;
  case 'lose':[392,349,294,247].forEach((f,k)=>tone(f,.35,{type:'sawtooth',v:.05,lp:1100,at:k*.16}));break}}catch(e){}}
(function(){const s=document.createElement('style');s.textContent=
 '#trk.f1slide{animation:f1slide .5s cubic-bezier(.2,.9,.3,1) both}'+
 '@keyframes f1slide{0%{opacity:0;transform:translateX(-60px)}100%{opacity:1;transform:none}}'+
 '#f1conf{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70}'+
 '@media (prefers-reduced-motion:reduce){#trk.f1slide{animation:none}#f1conf{display:none}}';
 document.head.appendChild(s)})();
function f1Anim(prev){if(!f1Ok()||!G||!prev||G.over)return;const cur=snapState();

  if(prev.cur!==cur.cur&&cur.cur>=0)juCls(document.getElementById('trk'),'f1slide',520);
  cur.tot.forEach((t,i)=>{const d=t-(prev.tot[i]||0);if(d<=0)return;
    for(let k=0;k<Math.min(5,d);k++)setTimeout(()=>f1Snd('tick'),60+k*70)});
  for(let i=0;i<cur.tiles.length;i++){const a=prev.tiles[i],b=cur.tiles[i];if(a&&b&&!a.pal&&b.pal){f1Snd('palace');break}}}
(function(){if(typeof animate!=='function')return;const o=animate;animate=function(prev){try{f1Anim(prev)}catch(e){console.error(e)}return o.apply(this,arguments)}})();
// results screen: totals count up, confetti when you won, a low phrase when you lost
function f1Conf(){const old=document.getElementById('f1conf');if(old)old.remove();const c=document.createElement('canvas');c.id='f1conf';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
  const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d');if(!x){c.remove();return}const cols=['#ffd35a','#f4f1ea','#d23a2e','#2f6fd6','#3fa34d','#9a5bd0'];
  const ps=Array.from({length:110},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.32,vx:(Math.random()-.5)*9,vy:-Math.random()*10-3,r:Math.random()*6,w:5+Math.random()*5,h:3+Math.random()*4,c:cols[Math.floor(Math.random()*cols.length)],s:Math.random()*.3-.15}));
  const t0=performance.now();const step=t=>{const k=(t-t0)/2600;if(k>=1||!c.isConnected){c.remove();return}x.clearRect(0,0,W,H);x.globalAlpha=Math.min(1,(1-k)*2.5);
    ps.forEach(p=>{p.vy+=.28;p.x+=p.vx;p.y+=p.vy;p.r+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});requestAnimationFrame(step)};requestAnimationFrame(step)}
function f1Over(box){if(!G||!G.over||box.dataset.f1)return;box.dataset.f1='1';const mp=typeof viewP==='function'?viewP():null,won=!!(mp&&G.over.win.includes(mp.i));
  if(mp&&!won)f1Snd('lose');if(!f1Ok())return;
  box.querySelectorAll('tr.tot td:not(:first-child)').forEach(td=>{const to=parseInt(td.textContent,10);if(isNaN(to))return;const t0=performance.now(),dur=1000;td.textContent='0';
    const step=t=>{if(!td.isConnected)return;const k=Math.min(1,(t-t0)/dur);td.textContent=String(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
  for(let k=0;k<8;k++)setTimeout(()=>f1Snd('tick'),k*110);if(won)f1Conf()}
(function(){const m=document.getElementById('modal');if(!m||!window.MutationObserver)return;new MutationObserver(()=>{try{const b=m.querySelector('.mbox.over');if(b)f1Over(b)}catch(e){}}).observe(m,{childList:true,subtree:true})})();
