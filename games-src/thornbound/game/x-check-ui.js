// Independent check of the extras in the page, by real taps: node x-check-ui.js [402x724,2048x1085] [folder for pictures]
const PW=(()=>{try{return require('/opt/node-tools/node_modules/playwright')}catch(e){return require('playwright')}})();
const html=require('fs').readFileSync(__dirname+'/thornbound.html'),sleep=ms=>new Promise(r=>setTimeout(r,ms)),SH=process.argv[3]||'';
const K=['night','strange','ferry','beasts','market','light','table'];
const WORDS={strange:/strange kingdom|Lost Crown|Sun Cellar/i,ferry:/Sky Ferry/i,beasts:/Great Creature|second Herald/i,market:/Walking Market/i,light:/Leaning Light|\bcharms?\b/i,table:/Long Table|deal cards?/i,night:/Night Map/i,solo:/Bramble|Briar/i};
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL '+m)}};
async function size(b,W,H){const ph=W<900,tag=W+'x'+H,ctx=await b.newContext({viewport:{width:W,height:H},isMobile:ph,hasTouch:true,deviceScaleFactor:1});
  await ctx.route('**/*',r=>new URL(r.request().url()).host==='gns.test'?r.fulfill({status:200,contentType:'text/html',body:html}):r.abort());
  const p=await ctx.newPage();p.on('pageerror',e=>ok(false,tag+' page error '+e.message));const url='https://gns.test/'+(ph?'?phone=1':'');
  const tap=async s=>{await p.locator(s+':visible').first().tap();await sleep(120)},shot=async f=>{if(SH)await p.screenshot({path:SH+'/'+tag+'-'+f+'.png'})},open=async()=>{await p.goto(url);await sleep(900)};
  const sw=()=>p.evaluate(()=>[...document.querySelectorAll('#start .xsw')].map(e=>[e.dataset.v,e.getAttribute('aria-checked')==='true',e.disabled,e.innerText])),on=async()=>(await sw()).filter(x=>x[1]).map(x=>x[0]);
  // first visit: Play, then the switch: two touches
  await open();await shot('title');ok(/with 6 extras/.test(await p.locator('[data-a=play]:visible').first().innerText()),tag+' the title does not say the extras');await tap('[data-a=play]');await shot('setup');
  let L=await sw();ok(L.length===7,tag+' switches '+L.length);ok(L.every(x=>x[3].split('\n').filter(Boolean).length>=3),tag+' a switch without its line');ok(L.filter(x=>x[1]).length===6&&L.find(x=>x[0]==='table')[2],tag+' first visit '+JSON.stringify(L.map(x=>x.slice(0,3))));
  ok(await p.evaluate(()=>[...document.querySelectorAll('#start .xsw,#start .xall button')].every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1})),tag+' a switch is cut or too small');
  await p.locator('#start .xbox').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('#start .xbox').scrollIntoView({block:'start'}));await sleep(150);await shot('switches');
  await tap('[data-a=np][data-v="3"]');ok((await on()).length===7,tag+' three players: the table is not on');
  for(const k of K){await tap('[data-a=xp][data-v='+k+']');ok(!(await on()).includes(k),tag+' '+k+' not off');await open();await tap('[data-a=play]');await tap('[data-a=np][data-v="3"]');ok(!(await on()).includes(k)&&(await on()).length===6,tag+' '+k+' off is not remembered');await tap('[data-a=xp][data-v='+k+']');ok((await on()).includes(k),tag+' '+k+' not on again')}
  // a change with two players keeps the choice of the Long Table
  await tap('[data-a=np][data-v="2"]');await tap('[data-a=xp][data-v=night]');await tap('[data-a=xp][data-v=night]');await tap('[data-a=np][data-v="3"]');ok((await on()).includes('table'),tag+' the Long Table was forgotten');
  // games: the mix of the set-up is the mix of the game; rules, hint and score speak only of it
  const pages=async()=>{const t=[];t.push(...await p.evaluate(()=>GXR.pages().map(q=>q.title+' '+q.blocks.map(b=>b.filter(x=>typeof x==='string').join(' ')).join(' '))));return t.join('\n')};
  const mixes=[[]].concat(K.map(k=>[k]),[K,['ferry','market'],['night','light','table']]);
  for(const m of mixes)for(const np of m.length===0?[1,3]:[3]){const name=tag+' ['+m+'] '+np+'p';await open();await tap('[data-a=play]');await tap('[data-a=np][data-v="'+np+'"]');await tap('[data-a=xall][data-v=""]');for(const k of m)await tap('[data-a=xp][data-v='+k+']');
    const off=Object.keys(WORDS).filter(k=>k==='solo'?np!==1:!m.includes(k)),need=m.concat(np===1?['solo']:[]);let t=await pages();for(const k of off)ok(!WORDS[k].test(t.replace(/The Bramble's wish[^.]*\./,'')),name+' rules on the title speak of '+k+': '+(WORDS[k].exec(t)||[])[0]);for(const k of need)ok(WORDS[k].test(t),name+' rules on the title forget '+k);
    await tap('[data-a=start][data-start=go]');await sleep(400);const got=await p.evaluate(()=>xParts());ok(got.slice().sort().join()===need.slice().sort().join(),name+' the game has '+got);
    if(m.length===7)await shot('table');
    t=await pages();for(const k of off)ok(!WORDS[k].test(t.replace(/The Bramble's wish[^.]*\./,'')),name+' rules in the game speak of '+k);for(const k of need)ok(WORDS[k].test(t),name+' rules in the game forget '+k);
    // play to the end with the hint at every own question; its words and the score sheet
    const r=await p.evaluate(async()=>{const save=G,why=[],fail=[];ANIM=0;const H=JSON.parse(JSON.stringify(G));let k=0;clearTimeout(_pumpT);UI.started=false;
      while(G.phase!=='over'&&k++<4000){const q=TB.pending(G),s=q.seats[0],mv=s===0?suggest(0):TB.AI.choose(G,s,'easy');if(!mv){fail.push('no hint for '+q.kind);break}if(s===0){try{const f=XWHY[q.kind];if(f)why.push(f(mv)||'');why.push(G.q.title)}catch(e){fail.push('reason '+q.kind+' '+e.message)}}const a=TB.apply(G,mv);if(!a.ok){fail.push(q.kind+' '+a.err);break}}
      return {why:why.join('\n'),fail,over:G.phase==='over',score:JSON.stringify(G.infl)}});
    ok(r.over&&!r.fail.length,name+' hint game '+r.fail.slice(0,3));for(const k of off){ok(!WORDS[k].test(r.why),name+' the hint speaks of '+k+': '+(WORDS[k].exec(r.why)||[])[0]);ok(!WORDS[k].test(r.score),name+' the score sheet speaks of '+k)}}
  // a running game keeps its extras
  await open();await tap('[data-a=play]');await tap('[data-a=xall][data-v="1"]');await tap('[data-a=np][data-v="2"]');await tap('[data-a=start][data-start=go]');await sleep(600);const a=await p.evaluate(()=>{saveGame();return xParts().join()});await open();await tap('[data-a=play]');await tap('[data-a=xall][data-v=""]');await open();await tap('[data-a=cont]');await sleep(500);ok(await p.evaluate(()=>xParts().join())===a&&a.split(',').length===6,tag+' the running game lost its extras');
  await ctx.close()}
(async()=>{const b=await PW.chromium.launch({args:['--no-sandbox']});await Promise.all((process.argv[2]||'402x724,2048x1085').split(',').map(s=>size(b,...s.split('x').map(Number)).catch(e=>ok(false,s+' '+e.message.slice(0,300)))));await b.close();console.log(n+' checks, '+bad+' faults');process.exit(bad?1:0)})();
