// Pictures of a turn with and without ?look=3d. node sea3d-shot.js <outdir> <name=query> ... (SIZES=402x724@2,1366x768 ...)
const {chromium}=require('../../../node_modules/playwright'),path=require('path'),gx=require('../../../scripts/gx-serve.js');
const [out,...Q]=process.argv.slice(2),SZ=(process.env.SIZES||'402x724@2,1366x768@1').split(',');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const q of Q){const i=q.indexOf('='),name=q.slice(0,i),query=q.slice(i+1);const url=await gx.url('tidewake',{file:path.join(__dirname,'../tidewake.html'),query});
await Promise.all(SZ.map(async z=>{const [,w,h,d]=/(\d+)x(\d+)@?(\d)?/.exec(z).map(Number),ph=w<h;const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d||1,hasTouch:ph,isMobile:ph});const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.stack.slice(0,500)));p.on('console',m=>/error|warn/.test(m.type())&&!/ReadPixels/.test(m.text())&&console.log(name,z,m.type(),m.text().slice(0,300)));
await p.goto(url);if(/look=3d/.test(query))await p.waitForFunction(()=>window.SEA3D&&SEA3D.on,null,{timeout:60000}).catch(()=>console.log('no SEA3D'));await p.waitForTimeout(1500);
const shot=async n=>{const f=`${out}/${name}-${ph?'phone':'laptop'}${w>1900?'2k':''}-${n}.png`;await p.screenshot({path:f});console.log(f)};
await p.evaluate(()=>{localStorage.setItem('tw_played','1');setSeed(11);setAiSeed(11);const s=defaultSetup();s.mode='me';s.np=4;s.seats.forEach((x,i)=>{x.h=i===0;x.lv='normal'});startGame(s)}).catch(e=>console.log(e.message));
await p.waitForTimeout(1500);const human=()=>p.waitForFunction(()=>{const b=document.querySelector('[data-a=roll]');if(b&&b.offsetParent)b.click();return !UI.busy&&(G.over||sideToAct()===0)},null,{timeout:180000,polling:300});
await human();await p.waitForTimeout(800);await shot('1start');
// setup by engine moves chosen like the computer would, then real turns
console.log('found',await p.evaluate(([want,kind])=>{const base=defaultSetup();base.mode='me';base.np=4;base.seats.forEach((x,i)=>{x.h=i===0;x.lv='normal'});   // a turn of mine where the tile in hand carries me over 3 tiles or more (kind 'edge': off the chart)
for(let seed=1;seed<400;seed++){setSeed(seed);setAiSeed(seed);startGame(base);UI.gen++;UI.busy=false;let k=0;while(!G.over&&G.ships[0].alive&&k++<300){const d=sideToAct();if(d===0&&!G.q&&G.phase==='play'&&G.turn>=want){for(let t=0;t<3;t++)for(let r=0;r<4;r++){if(!isCur(G.hands[0][t]))continue;const A=analyse(knowledge(0),0,{a:'place',t,r,s:0});if(kind==='edge'?A.st==='edge'&&A.steps.length>2:A.st==='ok'&&!A.bad&&A.steps.length>3){kitReset();refresh();UI.sel={t,r,s:0};render();return [seed,G.turn,t,r,A.steps.length]}}}performMove(aiMove(d,'normal'),d)}}},[+process.env.TURN||16,process.env.KIND||'far']));
await p.evaluate(()=>{UI.speed=1;try{TWKit.setSpeed(1)}catch(e){};UI.sunk=[];UI.marks=[];render()});await p.waitForTimeout(1800);await shot('2turn');
if(process.env.MORE){await p.evaluate(()=>{UI.sel.r=(UI.sel.r+1)%4;render()});await p.waitForTimeout(900);await shot('3turned')}
console.log(JSON.stringify(await p.evaluate(()=>({turn:G.turn,over:!!G.over,st:TWKit.stats(),sea:window.SEA3D&&SEA3D.stats&&SEA3D.stats()}))));
await c.close()}))}
await b.close();process.exit(0)})();
