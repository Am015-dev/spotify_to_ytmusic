#!/usr/bin/env node
// node city-check.js : the promises of the city that numbers can prove (a few seconds, no pictures)
const A=require('assert'),B=require('./city-build.js'),AT=require('./city-athens.js'),C=require('./city.js'),out=[];
const all=(p,m,f)=>{for(const r in B.ROW)for(let i=0;i*B.ROW[r].len<2600;i++)f(r,i,B.chunk(7,r,i,B.MOODS[m],p));};
A.deepEqual(AT.miss,[],'shader text that city-athens.js changes');let worst=0,times=[],seen=new Map(),twice=0;
all(false,'bank',()=>{}); // warm up
for(const p of[false,true])for(const m in B.MOODS)all(p,m,(r,i,c)=>{const t=performance.now();const d=B.chunk(7,r,i,B.MOODS[m],p);times.push(performance.now()-t);A.deepStrictEqual(d,c,'same seed, same city');A(![...c.box,...c.cyl,...c.glow].some(v=>!isFinite(v)),'number');
 const k=p+m+r+Array.from(c.box.slice(4,20)).join();if(c.box.length&&seen.has(k))twice++;seen.set(k,1);
 // nothing that stands in the picture comes before the play plane
 if(r==='near'){const v=C.view(p?402:1440,p?724:860,p,B.MOODS[m].pitch);for(let q=0;q<c.box.length;q+=16){const[x,y,z,,sx,sy,sz]=c.box.slice(q,q+7);if(!p){A(z+sz/2<96-v.D,'behind the plane');continue;}
  for(let cam=0;cam<72;cam+=24)for(const X of[x-sx/2,x+sx/2])for(let Y=y;Y<=y+sy;Y+=Math.max(sy/6,.5)){const Z=Math.max(0,Math.abs(z)-sz/2)*Math.sign(z||1),d=[X+cam-v.eye[0]-24,Y-v.eye[1],Z],dp=(a)=>d[0]*a[0]+d[1]*a[1]+d[2]*a[2],D=dp(v.fw);if(D>1&&D<v.D-.5&&Math.abs(dp(v.rt))<D*v.tx&&Math.abs(dp(v.up))<D*v.ty)A.fail(`before the play plane: ${[x,y,z,sx,sy,sz].map(n=>n.toFixed(1))} at ${D.toFixed(1)} m`);}}}});
A.equal(twice,0,'no block twice');times.sort((a,b)=>a-b);worst=times[Math.floor(times.length*.99)];A(worst<4,'step '+worst);out.push(`building: 99 % of ${times.length} blocks under ${worst.toFixed(2)} ms, worst ${times.at(-1).toFixed(2)} ms, no block twice in 2.6 km (over 60 s)`);
let near=1e9,n=0;for(const p of[false,true]){const v=C.view(p?402:1440,p?724:860,p);for(let t=0;t<60;t+=.5)C.traffic({mood:B.MOODS.bank,portrait:p},t,t*38,(i,k,x,y,z)=>{const d=[x-v.eye[0],y+1.6-v.eye[1],z-v.eye[2]],D=d[0]*v.fw[0]+d[1]*v.fw[1]+d[2]*v.fw[2],U=d[0]*v.up[0]+d[1]*v.up[1]+d[2]*v.up[2];if(D>0&&Math.abs(U)<D*v.ty+3){near=Math.min(near,D-v.D);n++;}});}
A(near>0,'vehicle crosses the play plane '+near);out.push(`traffic: ${n} places looked at, the nearest vehicle stays ${near.toFixed(1)} m behind the play plane`);
const hue=([r,g,b])=>{const M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(d/M<.35)return-1;return((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)*60)%360;};
for(const m in B.MOODS)for(const c of[...B.MOODS[m].neon,B.MOODS[m].lamp,[1,.12,.02]]){const h=hue(c);A(!(h>295&&h<358),'enemy shot colour used: '+c);}out.push('colours: no lamp or sign between hue 295 and 358 (enemy shots: 337)');
console.log(out.join('\n')+'\nall good');
