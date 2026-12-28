/* Nine moments of a street run, about 5 s apart, for the stranger test (STREET-PLAN.md): OUT=<folder> node qa/stranger-sheet.js 'new&film=1' ; tile them, show ONLY the sheet to somebody who knows nothing */
const L=require('./lib.js');const [,,look='new&film=1']=process.argv;
(async()=>{const g=await L.boot(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);const p=await L.open(g.br,g.base,1100,620,'?nomusic=1&look='+look,null,false);
await p.evaluate(()=>{__mnr.RET.tale=false;FOOT.start('zeil')});await L.sleep(3500);
const info=await p.evaluate(()=>{const F=FOOT,S=F.S;return JSON.stringify({live:window.FILMST&&FILMST.live,keys:Object.keys(S).slice(0,60),stage:F.stage||S.stage,E:S.E.length})});console.log(look,info);
await p.evaluate(()=>{window.K=0;const F=FOOT;F.ctl=(S,I)=>{const P=S.P,k=window.K++;const v=S.E.filter(e=>!e.dead&&Math.abs(e.x-P.x)<420);I.l=I.d=0;I.u=0;I.r=v.length&&k%90<60?0:1;I.fire=1;I.jumpP=k%110===0;I.jump=k%110<12?1:0;I.meleeP=k%40===0}});
for(let i=0;i<9;i++){await p.evaluate(()=>{const F=FOOT;for(let k=0;k<150;k++){F.S.P.hp=F.S.P.max;F.sim(1/60,1/60)}});await L.sleep(1300);await p.screenshot({path:(process.env.OUT||'.')+'/'+look.replace(/\W/g,'')+i+'.jpg',type:'jpeg',quality:80});}
process.exit()})()
