// Thin browser smoke test for Sunglaze Journey (rules are tested in Node: sim/). usage: node journey-smoke.js <base-url> <out-dir>
// 402x874 with CDP safe-area insets 62/34: map opens, level 1-1 starts, the bot plays seat 0 through the page's own go() until the win, market opens.
const {chromium}=require('playwright');const fs=require('fs');const [BASE,OUT]=process.argv.slice(2);fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:fs.existsSync('/opt/pw-browsers/chromium')?'/opt/pw-browsers/chromium':undefined});let errs=[],fail=[];
 for(const [W,H,tag] of [[402,874,'phone'],[375,667,'small'],[1366,768,'pc']]){const c=await b.newContext({viewport:{width:W,height:H},hasTouch:W<800,isMobile:W<800,serviceWorkers:'block'});const p=await c.newPage();
  if(W<800){const s=await c.newCDPSession(p);await s.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:62,bottom:34,left:0,right:0}}).catch(()=>{})}
  p.on('pageerror',e=>errs.push(tag+': '+e.message));await p.goto(BASE+'?journey=map');await p.waitForSelector('#qx:not([hidden]) .qwin',{timeout:15000});
  await p.screenshot({path:`${OUT}/${tag}-map.png`});
  const x=await p.$eval('.qx',e=>{const r=e.getBoundingClientRect();return [r.width,r.height]});if(x[0]<44||x[1]<44)fail.push(tag+' close button '+x);
  await p.tap?.('[data-q="lvl"][data-v="1-1"]').catch(()=>p.click('[data-q="lvl"][data-v="1-1"]'));await p.waitForSelector('[data-q="play"]');await p.screenshot({path:`${OUT}/${tag}-level.png`});
  await p.click('[data-q="play"]');await p.waitForFunction(()=>typeof G!=='undefined'&&G&&G.quest==='1-1');
  await p.evaluate(()=>{UI.speed=3});let t0=Date.now();
  while(Date.now()-t0<90000){const st=await p.evaluate(()=>{if(G.over)return 'over';try{if(sideToAct()===0&&!UI.busy){const m=aiMove(0);if(m)go(m)}}catch(e){return 'err '+e.message}return 'run'});if(st!=='run')break;await p.waitForTimeout(150)}
  if(tag==='phone')await p.screenshot({path:`${OUT}/${tag}-game.png`});
  await p.waitForSelector('#qx:not([hidden]) .qwin',{timeout:10000}).catch(()=>fail.push(tag+' no result window'));await p.screenshot({path:`${OUT}/${tag}-result.png`});
  const r=await p.evaluate(()=>{const s=questState();return {won:!!s.stars['1-1'],coins:s.coins}});if(!r.won)fail.push(tag+' level 1-1 not won by the bot');
  await p.evaluate(()=>questOpen());await p.click('.qdock [data-q="market"]');await p.waitForSelector('.qgrid');await p.screenshot({path:`${OUT}/${tag}-market.png`});
  await p.click('.qdock [data-q="trophies"]').catch(()=>{});await p.evaluate(()=>questOpen());await p.click('.qdock [data-q="trophies"]');await p.screenshot({path:`${OUT}/${tag}-trophies.png`});
  await p.mouse.click(3,H-3);if(await p.$('#qx:not([hidden])'))fail.push(tag+' tap outside did not close');
  console.log(tag,JSON.stringify(r));await c.close()}
 await b.close();console.log('pageerrors',errs.length,errs.slice(0,3).join(' | '));console.log('fails',fail.length?fail.join('; '):'none');process.exit(errs.length||fail.length?1:0)})();
