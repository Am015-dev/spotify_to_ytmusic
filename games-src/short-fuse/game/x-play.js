// Plays one extra job by real taps from the start screen to its result card.
//   node x-play.js <box: x1|x2|x3|x5|all> <job> [players=3] [WxH=402x724] [shotsDir] [value of the switch=1]
const {chromium}=require('playwright');const path=require('path');const U=require('./uiplay.js');const gx=require('../../scripts/gx-serve.js');
const [box,job,np='3',size='402x724',dir='',val='1']=process.argv.slice(2);const [W,H]=size.split('x').map(Number);const touch=W<900;
(async()=>{const URL=await gx.url('short-fuse',{file:path.resolve(__dirname,'shortfuse.html')});const b=await chromium.launch({args:['--no-sandbox']});
  const c=await b.newContext({viewport:{width:W,height:H},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});await c.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await U.sleep(900);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('gxt-short-fuse',JSON.stringify({done:1}));localStorage.setItem('sf_played','1')});await p.reload();await U.sleep(1000);
  const tap=async s=>{await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.scrollIntoView({block:'center'})},s);await U.sleep(150);if(!await U.tapSel(p,s,touch,errs)){errs.push('could not tap '+s)}await U.sleep(350)};
  const shot=async n=>{if(dir)await p.screenshot({path:path.join(dir,`${box}-${job}-${W}-${n}.png`)})};
  await tap('#start .more>summary');if(box==='all'){for(const x of ['x1','x2','x3'])await tap(`#start [data-a=xbox][data-x=${x}]`);await tap(`#start [data-a=xbox][data-x=x5][data-v="${val}"]`)}else await tap(`#start [data-a=xbox][data-x=${box}][data-v="${val}"]`);await shot('start');
  await tap(`#start .jt[data-n="${job}"]`);if(+np!==await p.evaluate(()=>UI.setup.np))await tap(`#start [data-a=np][data-v="${np}"]`);
  await p.evaluate(()=>{UI.speed=5;GXH.setEnabled(false)});await shot('title');await tap('#start [data-a=start]');await U.sleep(500);await shot('brief');await tap('[data-a=briefok]');await U.sleep(900);await shot('open');
  let mid=0;const r=await U.playToEnd(p,{touch,maxMs:420000,log:errs,beforeTap:async()=>{if(!dir)return;const n=await p.evaluate(()=>G.turn);const q=await p.evaluate(()=>G.q&&G.q.who===UI.V.seat&&G.q.kind);if(q&&q!=='infoStd'&&!shot['q'+q]){shot['q'+q]=1;await shot('ask-'+q)}if(n>8&&!mid&&!q){mid=1;await shot('mid')}}});
  await U.sleep(2500);await shot('end');const info=await p.evaluate(()=>({job:G.mission,turns:G.turn,cut:plCut(),over:G.over&&G.over.why,sx:document.documentElement.scrollWidth>innerWidth}));
  await b.close();const cov=errs.filter(e=>!/^covered /.test(e));console.log(JSON.stringify({box,job:info.job,np,size,over:r.over,win:r.win,why:info.over,turns:info.turns,cut:info.cut,taps:r.taps,card:r.card,stuck:r.stuck,errs:cov.slice(0,5),covered:errs.length-cov.length,sideways:info.sx}));process.exit(r.over&&r.card&&!cov.length&&!info.sx?0:1)})();
