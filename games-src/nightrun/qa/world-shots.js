// The Zeil street without enemies, still pictures: NODE_PATH=$(npm root -g) node qa/world-shots.js OUT new|classic new|old 1100x620 600,2300 [page.html] [&more=1]   (look, street; numbers = where he stands)
const L=require('./lib.js');
const [,,out,look,street,size,xs,file='_world.html',extra='']=process.argv,[w,h]=size.split('x').map(Number);
(async()=>{const g=await L.boot(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);const touch=w<600;
const p=await L.open(g.br,g.base.replace('index.html',file),w,h,'?nomusic=1&film=1&look='+look+(street==='new'?'&street=new':'')+extra,null,touch);
p.on('console',m=>/street|world|error/i.test(m.text())&&console.log(m.text().slice(0,400)));
await p.evaluate(async()=>{__mnr.RET.tale=false;const F=FOOT,wait=ms=>new Promise(r=>setTimeout(r,ms));F.start('zeil');for(let i=0;i<100&&!(__mnr.ART.anim('kai/run')&&F.q&&F.q.picsReady());i++)await wait(100);await wait(1200);F.on=false;
 F.ctl=(S,I)=>{I.l=I.r=I.u=I.d=I.fire=I.jump=0;};F.sim(1/60,1/60);if(F.S.s3)for(const q of F.S.s3.waves)q.left=[];});
for(const x of xs.split(',').map(Number)){const r=await p.evaluate(async x=>{const F=FOOT,S=F.S,P=S.P,L=F._in.L();S.E.length=0;S.eb.length=0;S.pb.length=0;S.time=Math.min(100,20+x/70);S.bossOn=false;S.lock=null;P.hp=P.max;P.x=P.maxX=x;P.z=.6;P.y=470;P.vy=0;P.inv=0;S.camX=S._camHi=Math.max(0,Math.min(S.st.len-L.vw,x-L.vw*.3));S.fx.length=0;S.pop.length=0;
  for(let i=0;i<2;i++){F.look.draw(L.ctx);await new Promise(requestAnimationFrame);}await new Promise(r=>setTimeout(r,150));F.on=true;F.look.draw(L.ctx);return{x,cam:Math.round(S.camX),vw:Math.round(L.vw),k:F.look.k,band:F.look.band,t0:F.look.t0,live:!!(window.FILMST&&FILMST.live),why:FILMST.why||FILMV.why,n:S.pr.length,pz:P.h};},x);
 await p.screenshot({path:`${out}/${look}-${street}-${w}-${x}.jpg`,type:'jpeg',quality:88});await p.evaluate(()=>{FOOT.on=false});console.log(JSON.stringify(r),p.errs.slice(0,3).join('|'));}
await g.close();process.exit(0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
