// Resizes one live mid-game page through 12 window sizes; reports text outside its box, clamped text, overlaps, offscreen buttons. node test/ui-resize.js chromium|webkit
// resize a live mid-game page through sizes; report text overflowing its box, overlaps of topmost buttons, offscreen buttons
const pw=require('playwright');const BR=process.argv[2]||'chromium';
(async()=>{const b=BR==='webkit'?await pw.webkit.launch():await pw.chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
const p=await b.newPage({viewport:{width:1440,height:900}});
await p.goto('file:///home/user/spotify_to_ytmusic/games-src/onyx-atelier/onyx-atelier.html');
await p.evaluate(()=>{localStorage.setItem('oa_seen','1');window.AIDELAY=0;OA_TEST.newGame('normal',9,0);const E=OA_TEST.E,G=OA_TEST.U.G;for(let k=0;k<24&&!G.over;k++){const r=OAI.pick(E.clone(G),'normal');(Array.isArray(r)?r:[r]).forEach(m=>{if(E.legal(G,m))E.performMove(G,m)});} if(G.turn!==0){const r=OAI.pick(E.clone(G),'normal');(Array.isArray(r)?r:[r]).forEach(m=>{if(E.legal(G,m))E.performMove(G,m)});} OA_TEST.U.recap='Rival refilled: you get a Favour, then took 1 Diamond, 2 Onyx. Your turn';OA_TEST.render();});
const sizes=[[1440,900],[1000,600],[1100,700],[1280,720],[1366,768],[1920,1080],[2560,1440],[1024,1366],[820,1180],[402,874],[375,667],[1440,900]];
let bad=0;
for(const [w,h] of sizes){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const out=[];const vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none';};
  const W=innerWidth,H=innerHeight;
  for(const e of document.querySelectorAll('#app *')){ if(!vis(e)) continue; const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()); if(!t) continue;
    const s=getComputedStyle(e); if(s.webkitLineClamp&&s.webkitLineClamp!=='none'&&e.scrollHeight>e.clientHeight+2) out.push('clamped '+e.id+'.'+e.className+' "'+e.textContent.slice(0,30)+'"');
    if(e.scrollWidth>e.clientWidth+2&&s.overflow!=='visible') out.push('h-overflow '+(e.id||e.className)+' "'+e.textContent.trim().slice(0,30)+'"');
    const r=e.getBoundingClientRect(); const pb=e.classList.contains('sc')?e.closest('.top'):e.closest('button,.sbox,.col,.card,.resb,.btn'); if(pb&&pb!==e){const q=pb.getBoundingClientRect(); if(r.right>q.right+2||r.left<q.left-2||r.bottom>q.bottom+2||r.top<q.top-2) out.push('outside-box "'+e.textContent.trim().slice(0,24)+'" in '+(pb.id||pb.className.slice(0,20)));}
    if(r.right>W+1||r.bottom>H+1) out.push('offscreen text "'+e.textContent.trim().slice(0,24)+'"');
    const fs=parseFloat(s.fontSize); if(fs<(W>=1000?13:11)) out.push('tiny '+fs+' "'+e.textContent.trim().slice(0,20)+'"'); }
  const top=e=>{const r=e.getBoundingClientRect();const x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return x&&(x===e||e.contains(x));};
  const bt=[...document.querySelectorAll('#app button, #app .cell')].filter(e=>vis(e)&&top(e));
  for(let i=0;i<bt.length;i++)for(let j=i+1;j<bt.length;j++){const a=bt[i].getBoundingClientRect(),c=bt[j].getBoundingClientRect();if(bt[i].contains(bt[j])||bt[j].contains(bt[i]))continue;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)out.push('overlap '+(bt[i].id||bt[i].className.slice(0,14))+' x '+(bt[j].id||bt[j].className.slice(0,14)));}
  for(const e of bt){const r=e.getBoundingClientRect();if(r.right>W+1||r.bottom>H+1||r.left<-1||r.top<-1)out.push('offscreen btn '+(e.id||e.className.slice(0,14)));}
  return [...new Set(out)];});
 bad+=r.length; console.log(w+'x'+h, r.length?r.slice(0,8).join(' | '):'ok'); await p.screenshot({path:'rs-'+w+'x'+h+'.png'});}
console.log('TOTAL',bad);await b.close();})();
