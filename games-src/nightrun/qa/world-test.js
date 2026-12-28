#!/usr/bin/env node
// The new Zeil street (?street=new): every solid thing's picture is as big as its hit box (within 10 percent, both looks, laptop and phone), nothing overlaps, everything can be shot, one can walk from the start to the end; without the switch nothing of it is there.
//   (a shot flies in plain street units across, and in units times the frame's scale upwards: that is how the box lies on the screen)
//   FILE=page.html NODE_PATH=$(npm root -g) node qa/world-test.js
const L=require('./lib.js'),FILE=process.env.FILE||'index.html';
const BOX=async()=>{const F=FOOT,wait=ms=>new Promise(r=>setTimeout(r,ms));__mnr.RET.tale=false;F.start('zeil');for(let i=0;i<100&&!(__mnr.ART.anim('kai/run')&&F.q&&F.q.picsReady());i++)await wait(100);await wait(800);F.on=false;F.ctl=(S,I)=>{I.l=I.r=I.u=I.d=I.fire=I.jump=0;};F.sim(1/60,1/60);
 const S=F.S,I=F._in.L(),out=[],CP=CanvasRenderingContext2D.prototype,real=CP.drawImage;for(const w of S.s3.waves)w.left=[];
 for(const p of S.pr){if(/^(jumpbar|goal)$/.test(p.k))continue;/* way-new.js: the barriers across the road and the door, its own pictures */if(!p._wn){out.push({k:p.k,x:p.x,err:'no picture of the new street'});continue;}S.camX=Math.max(0,p.x-I.vw/2);S.P.x=S.camX+20;S.E.length=0;const im=WORLD.pic(p);let hit=null;
  CP.drawImage=function(q,...a){if(q===im&&a.length===4){const m=this.getTransform();hit=[a[2]*m.a,a[3]*m.d,F.look.k];}return real.apply(this,[q,...a]);};try{F.look.draw(I.ctx);}finally{CP.drawImage=real;}
  if(!hit){out.push({k:p.k,x:p.x,err:'not drawn'});continue;}
  const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let x0=1e9,x1=0,y0=1e9,y1=0;for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const u=I.sc*(I.dpr||1);out.push({k:p.k,x:p.x,w:hit[0]*(x1-x0+1)/im.width/(p.w*u),h:hit[1]*(y1-y0+1)/im.height/(p.h*u*hit[2]),foot:1-(y1+1)/im.height,men:p.ph/64});}
 return{out,live:!!(window.FILMST&&FILMST.live)};};
const WALK=async()=>{const F=FOOT;__mnr.RET.tale=false;F.start('zeil');F.on=false;F.ctl=(S,I)=>{I.r=1;I.l=I.u=I.d=I.fire=0;const b=S.way&&S.way.bar.find(b=>b.x>S.P.x&&b.x-S.P.x<75);if(b&&S.P.onGround)I.jumpP=1;I.jump=1;};const S=F.S;let n=0;for(;n<60*240&&S.P.x<S.st.boss.x-60&&!S.end;n++){F.sim(1/60,1/60);if(S.s3)for(const w of S.s3.waves)w.left=[];S.E=S.E.filter(e=>e.boss);}return{x:Math.round(S.P.x),t:Math.round(n/60),hp:S.P.hp,max:S.P.max};};
(async()=>{const g=await L.boot(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']),url=g.base.replace('index.html',FILE),open=(w,h,q)=>L.open(g.br,url,w,h,'?nomusic=1'+q,null,w<600);
 await Promise.all([...[['new',1100,620],['new',402,670],['classic',1100,620],['classic',402,670]].map(async([look,w,h])=>{const p=await open(w,h,'&film=1&street=new&look='+look),r=await p.evaluate(`(${BOX})()`),n=look+' '+w+': ',bad=r.out.filter(q=>q.err||Math.abs(q.w-1)>.1||Math.abs(q.h-1)>.1||q.foot>.05);
   L.ok(n+r.out.length+' solid things, picture and box within 10 percent, feet on the ground',r.out.length===7&&!bad.length,JSON.stringify(bad));L.ok(n+'the right look was drawn, no page error',r.live===(look==='new')&&!p.errs.length,r.live+p.errs.join('|'));await p.context().close();}),
  (async()=>{const p=await open(1100,620,'&look=classic&street=new'),r=await p.evaluate(`(${WALK})()`);L.ok('walked from the start to the station in '+r.t+' s, unhurt',r.x>=7600&&r.hp===r.max,JSON.stringify(r));
   const o=await p.evaluate(()=>{const q=FOOT.S.pr.filter(p=>p.k!=='jumpbar').map(p=>[p.x-p.w/2,p.x+p.w/2,p.k]).sort((a,b)=>a[0]-b[0]);return q.filter((a,i)=>i&&a[0]<q[i-1][1]).map(a=>a[2]+Math.round(a[0]));});L.ok('no solid thing stands in another',!o.length,o.join());})(),
  (async()=>{const p=await open(1100,620,'&look=classic'),r=await p.evaluate(()=>{__mnr.RET.tale=false;const F=FOOT;F.start('zeil');return[typeof WORLD,F.S.pr.length,F.SEC[0].n,F._in.PROPD.car.w];});L.ok('without the switch: the old street',r.join()==='undefined,30,THE STREET,160',r.join());})()]);
 await g.close();L.done('world');})().catch(e=>{console.log('FAIL',e.stack);process.exit(1);});
