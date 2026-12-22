// Plays the full game with real taps on what is lit, writes every step (picture + words) to outdir. After build.py:
// node tools/table-play.js WxH outdir maxTurn seed [D|G]   (LIM=seconds, SHOTS=n, CK=clock). Exit 1 on a page error or a dead end; log.txt marks text that is too small (TINY) or sticks out (OVER).
const { chromium } = require('playwright'), fs=require('fs');
(async()=>{const [z,out,mt,seed,side]=process.argv.slice(2);const [w,h]=z.split('x').map(Number);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const c=await b.newContext(w<700?{viewport:{width:w,height:h},isMobile:true,hasTouch:true}:{viewport:{width:w,height:h}});const p=await c.newPage();
let bad=0;p.on('pageerror',e=>{bad++;console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,5).join('|'))});
await p.goto('file://'+require('path').join(__dirname,'..','gloamwar.html')+'?dirclock='+(process.env.CK||6));await p.waitForTimeout(700);
await p.evaluate(([s,sd])=>{localStorage.setItem('gw-first','4');startGame({side:sd||'D',level:'easy',seed:+s})},[seed||5,side]);
let last='',n=0,t0=Date.now(),idle=0,rnd=+(seed||5)*7+1;const R=()=>(rnd=(rnd*1103515245+12345)&0x7fffffff)/0x7fffffff;
const log=[];const T0=Date.now(),LIM=+(process.env.LIM||55)*1000;
while(Date.now()-T0<LIM){
 await p.waitForTimeout(110);
 const s=await p.evaluate(()=>{const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';const ctr=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
  if(document.getElementById('res').classList.contains('on'))return{end:JSON.stringify(G.win)};
  const o={turn:G.turn,phase:G.phase,pend:G.pend&&(G.pend.h+(G.pend.d&&G.pend.d.stage?':'+G.pend.d.stage:'')),say:(document.getElementById('t2say')||{}).textContent,aim:vis(document.getElementById('dkAim'))?document.getElementById('dkAim').textContent:'',busy:DIR.busy(),wait:!!DIR.waiting,mode:PH.mode(),note:vis(document.getElementById('phShot'))?document.getElementById('phShot').innerText:''};
  if(o.busy)return o; const z=document.getElementById('t2zoom'); if(z){const b=z.querySelector('.phdo')||z.querySelector('.phcard');o.zoom=z.innerText.slice(0,80);o.tap=b?ctr(b):ctr(z.querySelector('.zx'));return o;}
  const ev=document.querySelector('#arcev.on [data-primary], #arcev [data-primary]');if(vis(ev)){o.tap=ctr(ev);return o;}
  o.chips=[...document.querySelectorAll('#twActs .twr')].filter(vis).map(e=>({t:e.innerText.replace(/\s+/g,' '),c:ctr(e),q:e.classList.contains('quiet'),on:e.classList.contains('on'),g:e.classList.contains('gold')}));
  const V=PH.view();o.lit=Object.keys(T2.tg.r||{}).map(r=>{const q=REG[r];return{r:rn(r),k:T2.tg.r[r][0].kind,good:PH.good.includes(r),c:[MV.tx+q.x*MV.k,MV.ty+q.y*MV.k]}}).filter(x=>x.c[0]>V.l+8&&x.c[0]<V.r-8&&x.c[1]>V.t+8&&x.c[1]<V.b-8);o.litAll=Object.keys(T2.tg.r||{}).length;
  const rl=document.getElementById('t2roll');if(vis(rl))o.roll=ctr(rl);const cup=document.getElementById('t2cup');if(vis(cup))o.cup=ctr(cup);
  o.dice=[...document.querySelectorAll('#t2tray .t2d.can[data-i]')].filter(vis).map(e=>({c:ctr(e),up:e.classList.contains('up'),w:e.getAttribute('data-w')}));o.sel=T2.sel;
  const tiny=[...document.querySelectorAll('#phSheet *,#t2rim *')].filter(e=>vis(e)&&!e.closest('svg')&&[...e.childNodes].some(c=>c.nodeType===3&&c.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<(innerWidth>=900?16:14)).map(e=>e.className||e.id);o.tiny=[...new Set(tiny)];
  const S=document.getElementById('phSheet');o.over=[...S.querySelectorAll('*')].filter(e=>vis(e)&&!e.closest('svg,.fan,.hts')).filter(e=>{const r=e.getBoundingClientRect(),q=S.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1||r.top<q.top-14}).map(e=>(e.id||e.className)+'').slice(0,3);o.k=MV.k;o.sh=S.offsetHeight;
  return o;});
 if(s.end){console.log('END',s.end);break;}
 if(s.turn>+mt)break;
 const key=[s.turn,s.phase,s.pend,s.say,s.aim,s.note,(s.chips||[]).map(x=>x.t+x.on).join('|'),s.sel,s.zoom].join('~');
 if(key!==last){last=key;n++;t0=Date.now();await p.waitForTimeout(260);const f=String(n).padStart(3,'0');if(n<=+(process.env.SHOTS||60))await p.screenshot({path:`${out}/${f}.jpg`,type:'jpeg',quality:72});
  log.push(`${f} T${s.turn} ${s.phase}/${s.pend||''} [${s.mode}] ${s.say} || ${s.aim||s.note} || ${(s.chips||[]).map(x=>(x.on?'*':'')+x.t).join(' | ')} || lit ${s.lit?s.lit.length+'/'+s.litAll:''}${s.zoom?' ZOOM '+s.zoom.replace(/\n/g,' '):''}${s.tiny&&s.tiny.length?' TINY '+s.tiny:''}${s.over&&s.over.length?' OVER '+s.over:''}`);}
 if(s.busy)continue;
 if(Date.now()-t0>7000){console.log('DEAD END',key);bad++;break;}
 let t=s.tap; if(!t&&s.roll)t=s.roll; if(!t&&s.cup)t=s.cup;
 if(!t){const opts=[];const ch=s.chips||[],act=ch.filter(x=>!x.on&&!x.q);
  if(s.mode==='dice'&&s.sel<0&&s.dice.length&&!ch.some(x=>x.g)){const d=s.dice[Math.floor(R()*s.dice.length)];t=d.c;}
  else{ if(s.lit&&s.lit.length&&(R()<.72||!act.length)){const g=s.lit.filter(x=>x.good);const l=(g.length?g:s.lit);const L=l[Math.floor(R()*l.length)];t=L.c;log.push('      tap map '+L.r);}
   else if(act.length||ch.length){const a=(act.length?act:ch);const A=a[Math.floor(R()*a.length)];t=A.c;log.push('      tap '+A.t);} } }
 if(t){if(w<700)await p.touchscreen.tap(t[0],t[1]);else await p.mouse.click(t[0],t[1]);await p.waitForTimeout(80);}
}
fs.writeFileSync(out+'/log.txt',log.join('\n'));console.log(z,'steps',n,'bad',bad,'sec',Math.round((Date.now()-T0)/1000));await b.close();process.exit(bad?1:0);})();
