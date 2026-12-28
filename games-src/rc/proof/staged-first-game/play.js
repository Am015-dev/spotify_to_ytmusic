// plays the 4 stages of the first game by real taps: node play.js [outdir]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const game=path.resolve(__dirname,'../../../../games/shipwreck-isle'),html=path.resolve(__dirname,'../../shipwreck.html'),out=process.argv[2]||'/tmp/stg';fs.mkdirSync(out,{recursive:true});
(async()=>{const br=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});let bad=0;
 for(const [name,w,h,q] of [['phone',402,724,''],['laptop',1366,768,''],['flat',1366,768,'?look=flat']]){
  const p=await (await br.newContext({viewport:{width:w,height:h},hasTouch:w<760})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
  await p.route('http://g.test/**',r=>{const u=new URL(r.request().url()).pathname.slice(1)||'index.html',f=u==='index.html'?html:path.join(game,u);fs.existsSync(f)?r.fulfill({path:f}):r.fulfill({status:404})});
  await p.goto('http://g.test/'+q);
  const vis=s=>p.locator(s).locator('visible=true').first(),has=async s=>await p.locator(s).locator('visible=true').count()>0,tap=async s=>{await vis(s).click({timeout:4000});await p.waitForTimeout(350)};
  const seen=new Set(),tips=[],bars=new Set();let n=0;const shot=async k=>{if(!seen.has(k)){seen.add(k);await p.screenshot({path:`${out}/${name}-${String(++n).padStart(2,'0')}-${k}.png`})}};
  await shot('title');await tap('button:has-text("learn in 4 stages")');await tap('[data-a=begin]');
  let closed=false;
  for(let i=0;i<2500;i++){await p.waitForTimeout(250);const s=await p.evaluate(()=>({over:!!G.over,modal:UI.modal,card:G.card,st:stageNo(),round:G.round,plan:planning()&&!T.busy,placed:placedIds().size,free:freeN()}));
   if(s.round>=5){await p.evaluate(()=>{lose('end of the check');refresh()});for(let j=0;j<40&&!await has('#modal .box');j++){await p.waitForTimeout(300);if(await has('[data-a=nextday]'))await tap('[data-a=nextday]');else if(await has('#say [data-a=skip]'))await tap('#say [data-a=skip]')}if(!(await p.locator('#modal').innerText()).includes('Stage 4 of 4 done'))err.push('no last card');await shot('over');break}
   if(s.over){await shot('over');break}
   if(s.modal==='stage'){await shot(`s${s.st}-${s.card}`);if(s.card==='close')await tap('[data-a=stagenext]');else{await tap('[data-a=stagego]')}continue}
   const tip=await p.evaluate(()=>{const e=document.querySelector('.tip');if(!e)return null;const t=[...document.querySelectorAll('.tiplit')].find(x=>x.getClientRects().length);if(!t)return {t:e.textContent,hit:'nothing lit'};const r=t.getBoundingClientRect(),a=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {t:e.textContent,hit:t.contains(a)||a.contains(t)?'':'covered by '+a.className}});
   if(tip&&!tips.includes(tip.t)){tips.push(tip.t);if(tip.hit)err.push(tip.t+': '+tip.hit);await shot('tip'+tips.length)}
   bars.add(await p.evaluate(()=>document.querySelector('#story .go2 b').textContent));
   if(await has('#say [data-ans]')){await tap('#say [data-ans]');continue}
   if(await has('#say button:has-text("Go on")')){await tap('#say button:has-text("Go on")');continue}
   if(await has('[data-a=nextday]')){await tap('[data-a=nextday]');continue}
   if(!s.plan)continue;
   if(!closed&&s.st===2){closed=true;await p.reload();await tap('[data-a=continue]');const a=await p.evaluate(()=>stageNo());if(a!==2)err.push('reload gave stage '+a);continue}
   if(!s.placed){await shot(`s${s.st}-board`);await tap('#tray button[data-pawn]');const l='#board .lit [data-id], #board .lit[data-id]';if(!await has(l))await tap('#tabs [data-page]:not([aria-pressed=true])');await tap(l);continue}
   if(s.free){if(!await has('[data-idea]')&&!await has('[data-a=take]')){if(!await has('[data-a=hint]'))await p.keyboard.press('Escape');await tap('[data-a=hint]')}if(!await has('[data-a=take]'))await tap('[data-idea]');await tap('[data-a=take]');continue}
   await tap('[data-a=start-day]')}
  // "I know this" goes to the next stage
  await p.goto('http://g.test/'+q);await p.evaluate(()=>localStorage.clear());await p.reload();await tap('button:has-text("learn in 4 stages")');await tap('[data-a=begin]');await p.waitForSelector('[data-a=stageknow]');await tap('[data-a=stageknow]');
  const k=await p.evaluate(()=>stageName());if(!k.startsWith('Stage 2'))err.push('skip gave '+k);
  console.log(name,JSON.stringify({bars:[...bars],tips,cards:[...seen],err}));bad+=err.length}
 await br.close();process.exit(bad?1:0)})();
