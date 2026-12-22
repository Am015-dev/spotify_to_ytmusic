// Pictures of the journey: node journey-shots.js <dir> [sizes=2048x1146,402x724] [set=map|story|all]   maps at the start, half way and at the end, a card, a result, the chest, the table; every scene
const {chromium}=require('playwright'),path=require('path'),gx=require('../scripts/gx-serve.js'),[,,OUT,SZ,SET]=process.argv;
(async()=>{const URL=await gx.url('shipwreck-isle',{file:__dirname+'/shipwreck.html'}),b=await chromium.launch(),want=SET||'all';
  await Promise.all((SZ||'2048x1146,402x724').split(',').map(async s=>{const [W,H]=s.split('x').map(Number),c=await b.newContext({viewport:{width:W,height:H},hasTouch:W<600,isMobile:W<600}),p=await c.newPage();p.on('pageerror',e=>console.log(s,'ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(s,'console',m.text().slice(0,200))});
    const shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:path.join(OUT,n+'-'+W+'.png')})},CH=require('./campaign.json').chapters;
    await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForSelector('[data-a=story]');
    const at=n=>p.evaluate(n=>{const ch={};CMP.chapters.slice(0,n).forEach((c,i)=>ch[c.id]={beaten:true,stars:1+i%3,tries:1,losses:0});localStorage.setItem('gns-campaign-shipwreck',JSON.stringify({v:1,road:1,ch,unlocked:[]}));GXC.load();GXC.open()},n);
    if(want!=='story'){await shot('title');for(const n of [0,6,15]){await at(n);await shot('map'+n)}
      await at(8);await p.evaluate(()=>GXJ.card(CMP.chapters[8]));await shot('card');await at(6);
      await p.evaluate(()=>{ANIM=0;GXC.play('c7')});await p.waitForSelector('.gxs-skip');await p.click('.gxs-skip');await p.waitForFunction(()=>G&&G.cmp&&G.cmp.id==='c7');await shot('intro');await p.click('[data-a=begin]');await shot('table');
      await p.evaluate(()=>{G.over={win:true,why:'test'};GXC.finish(G)});await p.waitForSelector('.gxs-skip');await p.click('.gxs-skip');await p.waitForSelector('.swi-chest');await shot('chest');await p.click('.swi-chest');await p.waitForTimeout(300);await shot('result')}
    if(want!=='map'){const S=require('./journey-story.json');for(const [id,ph] of Object.keys(S.scenes).map(k=>[k,'']).concat(Object.keys(S.stops).map(k=>[k,'before']))){
      await p.evaluate(([id,ph])=>{GXStory.play(id,ph,()=>{})},[id,ph]);const n=id==='c1'?9:id==='c5'||id==='n1'||id==='c8'?10:(ph?1:4);for(let k=0;k<n;k++){await p.waitForTimeout(60);await p.click('.gxs-stage')}
      await p.waitForTimeout(500);await shot('s-'+id);await p.click('.gxs-skip')}}
    await c.close()}));await b.close();process.exit(0)})();
