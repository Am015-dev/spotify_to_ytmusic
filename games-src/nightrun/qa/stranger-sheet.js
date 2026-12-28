/* Nine moments of a street run, about 5 s apart, for the stranger test (STREET-PLAN.md): OUT=<folder> node qa/stranger-sheet.js 'new&film=1' ; tile them, show ONLY the sheet to somebody who knows nothing */
/* WHOLE=1 (new street): nine moments over the WHOLE street, second 2 to the door, played by the good robot of qa/street-way.js (the old one here never guards: the shield man stops him for good) */
const L=require('./lib.js');const [,,look='new&film=1']=process.argv;
(async()=>{const g=await L.boot(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);const p=await L.open(g.br,g.base,1100,620,'?nomusic=1&look='+look,null,false);
await p.evaluate(()=>{__mnr.RET.tale=false;FOOT.start('zeil')});await L.sleep(3500);
const info=await p.evaluate(()=>{const F=FOOT,S=F.S;return JSON.stringify({live:window.FILMST&&FILMST.live,keys:Object.keys(S).slice(0,60),stage:F.stage||S.stage,E:S.E.length})});console.log(look,info);
await p.evaluate(()=>{window.K=0;const F=FOOT;F.ctl=(S,I)=>{const P=S.P,k=window.K++;const v=S.E.filter(e=>!e.dead&&Math.abs(e.x-P.x)<420);I.l=I.d=0;I.u=0;I.r=v.length&&k%90<60?0:1;I.fire=1;I.jumpP=k%110===0;I.jump=k%110<12?1:0;I.meleeP=k%40===0}});
if(process.env.WHOLE){const src=require('fs').readFileSync(__dirname+'/street-way.js','utf8'),bot=src.slice(src.indexOf('const BOT = ')+12,src.indexOf('\n(async')).trim().replace(/;$/,'');
 await p.evaluate(b=>{FOOT.stop();let r=4321;Math.random=()=>(r=(r*16807)%2147483647)/2147483647;FOOT.start('zeil');FOOT.S.sim=1;eval('('+b+')')('right');FOOT.sim(2,1/60);FOOT.S.paused=true;},bot);
 const T=process.env.WHOLE.split(',').map(Number);for(let i=0;i<9;i++){const t=T.length>1?T[i]:2+i*12;const s=await p.evaluate(t=>{const S=FOOT.S;S.paused=false;while(S.time<t&&!S.end)FOOT.sim(1/60,1/60);S.paused=true;return S.time.toFixed(1)+' x'+Math.round(S.P.x)+' hp'+S.P.hp+(S.end?' END':'')},t);console.log(i,s);await L.sleep(500);await p.screenshot({path:(process.env.OUT||'.')+'/'+look.replace(/\W/g,'')+i+'.jpg',type:'jpeg',quality:80});}process.exit();}
for(let i=0;i<9;i++){await p.evaluate(()=>{const F=FOOT;for(let k=0;k<150;k++){F.S.P.hp=F.S.P.max;F.sim(1/60,1/60)}});await L.sleep(1300);await p.screenshot({path:(process.env.OUT||'.')+'/'+look.replace(/\W/g,'')+i+'.jpg',type:'jpeg',quality:80});}
process.exit()})()
