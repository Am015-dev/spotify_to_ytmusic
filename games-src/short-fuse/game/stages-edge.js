// stages-edge.js: the first game off the taught path: a touch on what comes later, a boom and the way back, skipping, leaving, and that nothing of it stays in other games
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium')?{executablePath:'/opt/pw-browsers/chromium'}:{}),p=await b.newPage({viewport:{width:402,height:724}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  let fails=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)fails++},w=ms=>p.waitForTimeout(ms),say=()=>p.textContent('#say'),h=()=>p.textContent('#fgcard h2').catch(()=>'');
  await p.route('http://sf.test/**',r=>r.request().url()==='http://sf.test/'?r.fulfill({path:__dirname+'/shortfuse.html',contentType:'text/html'}):r.fulfill({status:404,body:''}));
  await p.goto('http://sf.test/');await w(900);await p.click('[data-a=first]');await w(560);await p.click('#fgcard .go');await p.evaluate(()=>{UI.speed=5});await w(560);
  await p.click('#gear .eqk');ok(/opens when two.*Stage 3/.test(await say()),'touch on gear: '+await say());
  await p.evaluate(()=>answer(0));await p.waitForFunction(()=>decider()===0&&UI.V.legal&&!G.q,null,{timeout:15000});await w(1200);
  await p.evaluate(()=>{const s=G.st[3];act({a:'dual',st:3,ks:[s.w.findIndex(x=>isRed(x.id))],v:5},0)});await w(3400);
  ok(/BOOM/.test(await h()),'red: card '+await h()+' / '+(await p.textContent('#fgcard p')));await p.click('#fgcard .go');await w(400);
  ok(await p.evaluate(()=>!G.over&&decider()===0&&!!UI.V.legal&&UI.first.stage===1&&UI.first.turns===0),'taken back: my turn again');
  await p.click('#jobchip');await w(560);ok(/Stage 1 of 4/.test(await h()),'the bar opens the stage card');
  await p.click('#fgcard [data-fg="1"]');await w(560);await p.click('#fgcard [data-fg="1"]');await w(560);await p.click('#fgcard [data-fg="1"]');await w(560);ok(/Stage 4 of 4/.test(await h()),'skipped to '+await h());await p.click('#fgcard .go');
  await p.evaluate(()=>showStart());ok(/go on at stage 4/.test(await p.textContent('[data-a=first]')),'title offers to go on');ok(await p.evaluate(()=>!savedGame()),'the normal save is untouched');
  await p.evaluate(()=>{UI.setup.job=3;startJob(UI.setup);UI.brief=null;refresh()});await w(400);
  ok(await p.evaluate(()=>!UI.first&&G.mission===3&&/^Job 3/.test(document.querySelector('#jobchip').textContent)&&!document.querySelector('.fgundo,.fgring')&&!document.documentElement.dataset.first&&!!savedGame()),'a normal job shows nothing of it and is saved');
  await p.evaluate(()=>{showStart();GX.show('setd')});await w(560);await p.getByText('Practise one rule').first().click();await w(500);ok((await p.textContent('body')).includes('Read the rack'),'old lessons under Practise one rule');
  ok(!errs.length,'no page errors '+errs.join('|'));await b.close();process.exit(fails?1:0)})();
