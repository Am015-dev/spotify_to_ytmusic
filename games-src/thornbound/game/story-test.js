// The whole story in the built game, line by line: node story-test.js [sizes=402x724,2048x1146] [pictures folder]    Same look at every line as shell/gx-story-test.js.
// Nothing cut, everybody in sight, letters at least 14 px (phone) and 16 px (laptop), contrast 4.5, under 60 KB, every word of the stage known.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const LIVE=path.join(__dirname,'../../../games/thornbound'),html=fs.readFileSync(__dirname+'/thornbound.html'),DIR=process.argv[3];
const kit=fs.readFileSync(__dirname+'/../../shell/gx-story-test.js','utf8'),look=eval('('+kit.slice(kit.indexOf('const look = ')+13,kit.indexOf('\n};\n')+2)+')');
const D=JSON.parse(fs.readFileSync(__dirname+'/../journey-story.json')),W=fs.statSync(__dirname+'/../journey-story.json').size;let bad=0;const say=(ok,t)=>{if(!ok)bad++;console.log((ok?'PASS ':'FAIL ')+t)};
say(W<60000,'words '+W+' bytes');
(async()=>{const b=await chromium.launch();await Promise.all((process.argv[2]||'402x724,2048x1146').split(',').map(async z=>{const [w,h]=z.split('x').map(Number),touch=w<600,c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),out=[];let n=0,small=99;
  await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='gns.test')return r.abort();if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:html});const f=LIVE+u.pathname;return fs.existsSync(f)?r.fulfill({contentType:'image/webp',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const p=await c.newPage();p.on('pageerror',e=>out.push(e.message));p.on('console',m=>/^story/.test(m.text())&&out.push(m.text()));await p.goto('https://gns.test/');await p.waitForTimeout(900);
  for(const id of Object.keys(D.stops))for(const ph of ['before','won','won:close','won:big','lost']){const a=ph.split(':');
    await p.waitForTimeout(60);await p.waitForFunction(()=>!TBTAPGUARD.on);   // the game's guard against double taps (turnstrip.js) rests a moment after a window has closed
    await p.evaluate(a=>{window.done=0;GXStory.play(a[0],a[1],()=>done++,a[2])},[id].concat(a));await p.waitForFunction(()=>GXStory.now&&GXStory.now.lines);
    for(let g=0;g<30;g++){const r=await p.evaluate(look);n++;out.push(...r.out);small=Math.min(small,r.small);
      if(DIR){await p.waitForTimeout(1150);await p.screenshot({path:DIR+'/'+w+'-'+id+'-'+ph.replace(':','_')+'-'+String(g).padStart(2,'0')+'.jpg',type:'jpeg',quality:80})}
      if(touch)await p.touchscreen.tap(w/2,h*.4);else await p.mouse.click(w/2,h*.4);if(r.last)break}
    if(await p.evaluate(()=>done!==1||!!GXStory.now))out.push(id+' '+ph+' did not end')}
  say(!out.length&&small>=(touch?14:16),z+': '+n+' lines, smallest letters '+small+' px '+[...new Set(out)].slice(0,12).join(' | '))}));await b.close();process.exit(bad?1:0)})();
