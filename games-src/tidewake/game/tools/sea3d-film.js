// Film of ?look=3d with a stepped clock (every picture is 50 ms of the game, however slow the machine). node sea3d-film.js <outdir> <scene: ride|rise|edge> [seconds] [every nth picture]
const {chromium}=require('../../../node_modules/playwright'),fs=require('fs'),path=require('path'),gx=require('../../../scripts/gx-serve.js');
const [out,scene,secs,nth]=process.argv.slice(2),dir=out+'/film-'+scene;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:402,height:724},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));
await p.goto(await gx.url('tidewake',{file:path.join(__dirname,'../tidewake.html'),query:'?look=3d'}));await p.waitForFunction(()=>window.SEA3D&&SEA3D.on,null,{timeout:60000});await p.waitForTimeout(500);
// the same game twice: first to find the moment, then up to it
const at=await p.evaluate(scene=>{SEA3D.hold=1;SEA3D.pin=1;const base=defaultSetup();base.mode='me';base.np=4;base.seats.forEach((x,i)=>{x.h=i===0;x.lv='normal'});
  const run=(seed,stop,look)=>{setSeed(seed);setAiSeed(seed);startGame(base);UI.gen++;UI.busy=false;let k=0;while(!G.over&&k++<300){if(k===stop)return k;const d=sideToAct();
    if(scene==='ride'){if(d===0&&!G.q&&G.phase==='play'&&G.turn>15)for(let t=0;t<3;t++)for(let r=0;r<4;r++){if(!isCur(G.hands[0][t]))continue;const A=analyse(knowledge(0),0,{a:'place',t,r,s:0});if(A.st==='ok'&&!A.bad&&A.steps.length>3){UI.sel={t,r:(r+3)%4,s:0};return k}}performMove(aiMove(d,'normal'),d);continue}
    const m=aiMove(d,'normal');UI.rec=[];UI.acting=1;performMove(m,d);UI.acting=0;const ev=UI.rec;UI.rec=null;if(look&&d!==0&&G.phase==='play'&&look(ev))return k}return 0};
  const look={rise:ev=>ev.some(e=>e.t==='arrive'&&e.spawn)&&ev.some(e=>e.t==='arrive'&&e.from)&&!ev.some(e=>e.t==='sink'),edge:ev=>ev.some(e=>e.t==='sink'&&/edge/.test(e.why))&&ev.filter(e=>e.t==='dice').length<2&&ev.findIndex(e=>e.t==='sail')<4&&!G.over}[scene];
  for(let seed=1;seed<200;seed++){const k=run(seed,0,look);if(k&&G.ships[0].alive||k&&scene==='edge'){if(scene!=='ride')run(seed,k);const sel=UI.sel;UI.sunk=[];UI.marks=[];UI.mph=null;UI.snapped=1;kitReset();refresh();if(scene==='ride'){UI.sel=sel;render()}return [seed,k,G.turn]}}},scene);console.log(scene,at);
await p.waitForTimeout(300);await p.clock.install();await p.clock.pauseAt(new Date(Date.now()+3000));let n=0,k=0;const every=+nth||1;
const step=async s=>{for(let i=0;i<s*20;i++){await p.clock.runFor(50);if(k++%every===0&&k>=(+process.env.FROM||0)*20){await p.evaluate(()=>SEA3D.draw());await p.screenshot({path:`${dir}/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})}}};
if(scene==='ride'){await step(1.2);await p.evaluate(()=>{UI.sel.r=(UI.sel.r+1)%4;render()});await step(1.6);await p.evaluate(()=>document.querySelector('[data-a=place]').click());await step((+secs||9)-2.8)}
else{await step(.4);await p.evaluate(()=>{const d=sideToAct();act(aiMove(d,'normal'),d)});await step((+secs||9)-.4)}
console.log(scene,'pictures',n);await b.close();process.exit(0)})();
