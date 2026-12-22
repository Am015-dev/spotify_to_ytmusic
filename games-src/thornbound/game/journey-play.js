// Whole stops of the journey, from the map to the result card, by taps (phone) or clicks (laptop): follows the finger, else the glowing thing.
//   node journey-play.js [stops=1,7,8] [sizes=402x724,2048x1146]      Exit code 1 on any problem.
const PW=(()=>{try{return require('playwright')}catch(e){return require('/opt/node-tools/node_modules/playwright')}})();
const fs=require('fs');const html=fs.readFileSync(__dirname+'/thornbound.html');
const SIZES=(process.argv[3]||'402x724,2048x1146').split(',').map(s=>s.split('x').map(Number));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const probs=[];const note=(t,m)=>{if(probs.length<40)probs.push(t+': '+m)};
const STOPS=(process.argv[2]||'1,7,8').split(',').map(Number);
async function run(browser,W,H,stop){const tag=W+'x'+H+' stop '+stop,touch=W<700,tap=(p,x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const ctx=await browser.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:touch,hasTouch:touch});
  const LIVE=require('path').join(__dirname,'../../../games/thornbound');await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='gns.test')return r.abort();if(u.pathname==='/')return r.fulfill({status:200,contentType:'text/html',body:html});const f=LIVE+u.pathname;return /webp$/.test(f)&&fs.existsSync(f)?r.fulfill({status:200,contentType:'image/webp',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const p=await ctx.newPage();p.on('pageerror',e=>note(tag,'PAGE ERROR '+e.message+' '+(e.stack||'').split('\n').slice(0,2).join('|')));
  await p.goto('https://gns.test/');await sleep(900);
  await p.evaluate(n=>{localStorage.clear();const ch={};CAMPAIGN.chapters.slice(0,n-1).forEach(c=>ch[c.id]={beaten:true,stars:1});localStorage.setItem('gns-campaign-thornbound',JSON.stringify({v:1,j:1,ch,unlocked:[],last:null}));window.CAMP_WAIT=100},stop);
  await p.reload();await sleep(900);await p.evaluate(()=>{window.CAMP_WAIT=100});
  const press=async sel=>{const e=await p.waitForSelector(sel,{timeout:8000});await sleep(250);const q=await e.boundingBox();await tap(p,q.x+q.width/2,q.y+q.height/2)};
  const talk=async()=>{let n=0;for(let k=0;k<40;k++){const on=await p.evaluate(()=>!!document.querySelector('.gxs-go'));if(!on){if(n||k>3)break;await sleep(250);continue}n++;await press('.gxs-go').catch(()=>{});await sleep(120)}return n};
  await press('[data-a=story]');await press('.gxj-call .gxj-go');await press('.gxj-row .gxj-go');const said=await talk();
  await p.waitForFunction(()=>UI.camp&&G&&!G.over&&document.querySelector('.gxc').hidden,null,{timeout:9000});await p.evaluate(()=>{UI.speed=8;UI.guide='full';renderAll()});   // the suggestions switched on, as in the menu
  if(process.env.SHOTS){await sleep(1200);await p.screenshot({path:process.env.SHOTS+'/table-'+stop+'-'+W+'.png'})}
  let last='',lastT=Date.now(),fing=0,noFing=0;const kinds={};const t0=Date.now();
  for(let i=0;i<3000;i++){
    if(Date.now()-t0>420000){note(tag,'took over 420 s');break}
    const s=await p.evaluate(()=>{const f=document.querySelector('#finger');const pl=(!f||f.hidden)?null:fingerPlan();
      return {over:!!G.over,card:UI.card&&UI.card.kind,k:UI.bf&&UI.bf.kind,rec:UI.bf&&UI.bf.rec&&UI.bf.rec.k,plan:pl,round:G.round,sig:[UI.nMoves,G.logN,UI.hand,G.round,UI.card&&UI.card.kind].join('|'),
        glowOK:pl?(()=>{const ok=(x,y,sel)=>document.elementsFromPoint(x,y).some(e=>{const c=e.closest&&e.closest(sel);return !!c});return pl.from?(ok(pl.from.x,pl.from.y,'.hc.glow')&&ok(pl.to.x,pl.to.y,'.bspot,.tbx-pan g[data-reg]')):ok(pl.to.x,pl.to.y,'.glow,.rglow,.rec,.rrec,.btn.pri,.bspot,[data-a=mv]')})():null}});
    if(s.over)break;
    if(s.sig!==last){last=s.sig;lastT=Date.now()}else if(Date.now()-lastT>8000){note(tag,'stuck 8 s: k='+s.k+' card='+s.card+' finger='+!!s.plan+' plan='+JSON.stringify(s.plan));await p.screenshot({path:(process.env.SHOTS||require('os').tmpdir())+'/play_'+W+'_'+stop+'.png'});console.log(await p.evaluate(()=>JSON.stringify({q:G.q&&G.q.kind,t:G.q&&G.q.title,mv:UI.bf&&UI.bf.mv.map(m=>m.k+':'+(m.label||'')).slice(0,8),rec:UI.bf&&UI.bf.rec&&UI.bf.rec.k,act:document.querySelector('#act').innerHTML.slice(0,300)})));break}
    if(s.card){await sleep(80);continue}
    if(!s.k){await sleep(80);continue}
    kinds[s.k]=(kinds[s.k]||0)+1;
    if(s.plan){fing++;if(!s.glowOK)note(tag,'finger points at something that does not glow (kind '+s.k+')');
      if(s.plan.from){await tap(p,s.plan.from.x,s.plan.from.y);await sleep(150)}
      await tap(p,s.plan.to.x,s.plan.to.y);await sleep(200);continue}
    // no finger: take the one glowing thing the way a person would (Done, a glowing spot, a button in the sheet)
    noFing++;
    const pos=await p.evaluate(()=>{const c=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2]:null};const q=s=>document.querySelector(s);
      return c(q('#ppop [data-a=mv]'))||c(q('#act [data-a=mv].pri'))||c(q('#act [data-a=mv]'))||c(q('#main [data-a=mv]'))||c(q('.tb-loc.glow .tb-ring'))||(()=>{const g=q('.tbx-pan g.rglow rect');return c(g)})()||c(q('#handw .hc.glow'))||c(q('#handw .kcb.glow'))});
    if(pos){await tap(p,pos[0],pos[1]);await sleep(200)}else await sleep(120)}
  const fin=await p.evaluate(()=>({over:!!G.over,winner:G.over&&G.over.winner,camp:!!UI.camp}));
  if(!fin.over)note(tag,'game did not finish by taps');
  else{await p.waitForSelector('.gxs-go',{timeout:15000}).catch(()=>note(tag,'no words after the game'));const after=await talk();await p.waitForSelector('.gxj-card',{timeout:9000}).catch(()=>note(tag,'no result card'));fin.txt=await p.evaluate(()=>{const c=document.querySelector('.gxj-card h3');return c&&c.textContent});fin.inf=await p.evaluate(()=>G.pl.map(q=>q.name+' '+q.inf).join(', '));fin.said=said+'+'+after;if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/end-'+stop+'-'+W+'.png'})}
  console.log(tag,fin.txt,'|',fin.inf,'| lines',fin.said,'| finger steps',fing,'other steps',noFing,JSON.stringify(kinds),Math.round((Date.now()-t0)/1000)+'s');
  await ctx.close()}
(async()=>{const b=await PW.chromium.launch({args:['--no-sandbox']});
  const jobs=[];for(const [W,H] of SIZES)for(const m of STOPS)jobs.push([W,H,m]);
  await Promise.all(jobs.map(j=>run(b,...j).catch(e=>note(j.join(' '),'CRASH '+String(e.message).split('\n')[0]))));
  await b.close();console.log(probs.length?'PROBLEMS '+probs.length+'\n  '+probs.join('\n  '):'PROBLEMS 0');process.exit(probs.length?1:0)})();
