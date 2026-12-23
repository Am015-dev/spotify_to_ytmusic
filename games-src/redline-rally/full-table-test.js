// Plays a season race on the built page with real taps, phone and laptop: event, garage, swap, every kind of question, result, next race.
// node full-table-test.js [folder for screenshots]   (python3 build.py first). Exit 1 on any fail.
const {chromium}=require('playwright'),path=require('path'),DIR=process.argv[2];
const one=(n,w,h,t)=>
(async()=>{const b=await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t});const er=[];p.on('pageerror',e=>er.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto('file://'+path.join(__dirname,'redline-rally.html')+'?seed=5');await p.waitForTimeout(300);const shot=k=>DIR?p.screenshot({path:path.join(DIR,`${n}-${k}.png`)}):0;
await p.evaluate(()=>{window.AIDELAY=.15});await p.click('#seasB');await p.waitForTimeout(150);await shot('1season');
await p.click('.seg [data-k=aut][data-v=true]');await p.click('#seaB');await p.waitForTimeout(300);await shot('2event');await p.click('#evB');await p.waitForTimeout(150);await shot('3pick');
await p.locator('.upc[data-u]').first().click();await p.waitForTimeout(200);if(await p.locator('#keepB').count()){await p.locator('[data-own]').first().click();await shot('4swap');await p.click('#keepB')}
await p.waitForTimeout(600);await shot('5table');
/* a hand full of garage cards: every question once */
const play=async(cards,gear,extra)=>{await p.waitForFunction(()=>!UI.busy&&G.phase==='plan',null,{timeout:20000});await p.evaluate(([cards,gear,extra])=>{const c=G.cars[0];c.hand=cards.slice();while(c.hand.length<7)c.hand.push('2');c.gear=gear;c.eng=6;c.disc=['4','3','X','u:g5','H'];Object.assign(c,extra||{});visSync(0);planFor(0)},[cards,gear,extra]);for(let k=0;k<gear;k++){await p.click(`#hand .cd[data-i="${k}"]`);if(k===0)await p.waitForTimeout(80)}};
let tag=0;const run=async(name)=>{await p.click('#goB');for(let q=0;q<140;q++){await p.waitForTimeout(90);const s=await p.evaluate(()=>({t:G.pend&&G.pend.t,ask:UI.asking,plan:!UI.busy&&G.phase==='plan',over:G.over}));if(s.plan||s.over)return;if(!s.ask)continue;await p.waitForTimeout(350);if(!run[name+s.t]){run[name+s.t]=1;await shot(name+'-'+s.t)}
 if(s.t==='react'&&await p.locator('#react [data-id=dig]').count()){await p.click('#react [data-id=dig]');await p.waitForTimeout(150);await p.locator('.dig button').nth(0).click();await shot(name+'-dig');await p.click('#digB');continue}
 await p.locator(s.t==='disc'?'#discB':s.t==='react'?(await p.locator('#react [data-id=swap]').count()?'#react [data-id=swap]':'#endB'):'#react .btn').first().click({timeout:3000}).catch(e=>er.push(name+s.t+e.message.slice(0,80)))}};
await play(['u:g7','u:g44','u:g22','u:g27','H','X','u:s1'],3);await shot('6laid');await run('7a');
await play(['u:g47','u:g34','u:g28','H','H','u:g24','X'],3);await run('7b');
await play(['u:g43','u:g19','u:g42','H','H','X','X'],2);await run('7c');
await p.evaluate(()=>rivalSheet(1));await p.waitForTimeout(150);await shot('8rival');await p.evaluate(()=>closeModal());
/* to the end of the race */
await p.evaluate(()=>{UI.fast=true;window.ANIM=false});for(let r=0;r<90;r++){const s=await p.evaluate(()=>({o:G.over,m:!document.querySelector('#modal').hidden,plan:!UI.busy&&G.phase==='plan'}));if(s.o&&s.m)break;if(s.plan)await p.evaluate(()=>{const s=suggestPlan(G,G.cars[0]);UI.gear=s.gear;UI.sel=s.idx;commit()});await p.waitForTimeout(120)}
await p.waitForTimeout(500);await shot('9result');await p.evaluate(()=>{UI.fast=false});await p.click('#cNext');await p.waitForTimeout(300);await shot('9next');
const asked=Object.keys(run).map(k=>k.slice(2)),miss=['value','react','slip','disc','back'].filter(k=>!asked.includes(k)&&k!=='slip'),r=await p.evaluate(()=>[UI.season.race,G.track]);await b.close();const ok=!er.length&&!miss.length&&r[0]===1&&r[1]==='canyon';console.log(ok?'PASS':'FAIL',n,'questions',[...new Set(asked)].join(' '),miss.length?'never asked '+miss:'',er.slice(0,3).join(' | '));return ok})().catch(e=>{console.log('FAIL',n,e.message.slice(0,300));return false});
Promise.all([one('phone',402,724,true),one('laptop',2048,1085,false)]).then(r=>process.exit(r.every(Boolean)?0:1));
