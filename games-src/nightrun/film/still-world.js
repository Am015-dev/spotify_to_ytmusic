// One avenue of Mainhattan for the still scene: a list of boxes and a list of lamps, 800 m long, then it repeats. x right, y up, d forward along the avenue.
//   STILLWORLD.build(seed) -> {box: Float32Array (16 a box: x y d kind, sx sy sd seed, r g b k, p0..p3), n, lamps: [{x,y,d,c,p}], L, W}
// kinds: 0 house front (p0 style, p1 how many windows lit), 1 plain (p0 metal), 2 lamp, 3 sign (p0 word, p1 upright, p2 1 = bright board / 0 = dark board with bright letters, p3 letters), 4 screen, 6 strip of light
(function(){
const W=17,L=800,words=()=>(typeof window!=='undefined'?window.CITYBUILD:require('./city-build.js')).WORDS;
const NEON=[[.10,.46,1],[1,.30,.05],[.12,.80,1],[1,.09,.07],[.10,.46,1],[1,.66,.26],[1,.09,.07],[.12,.80,.85]];   // no violet: that is my ship; no pink: that is an enemy shot
const WALL=[[.25,.25,.26],[.16,.18,.22],[.22,.21,.22],[.19,.115,.10],[.13,.13,.16],[.22,.20,.19]];
function build(seed){
 let s=seed*7919+13;const r=()=>{s=(s*1664525+1013904223)>>>0;let v=s;v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return(v>>>0)/4294967296;},R=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const o=[],lamps=[],WD=words();
 const b=(x,y,d,k,sx,sy,sd,c,kk=0,p=[0,0,0,0])=>o.push(x,y,d,k,sx,sy,sd,r(),c[0],c[1],c[2],kk,p[0],p[1],p[2],p[3]);
 const lamp=(x,y,d,c,p)=>lamps.push({x,y,d,c,p});
 // upright board standing out from the wall; flat board on the wall
 const upright=(sd,d,y,w,c,big)=>{if(big&&c===NEON[5])c=NEON[1];const i=Math.floor(r()*WD.length),n=WD[i].length,h=n*w*1.02,x=sd*(W-w*.5-.7);b(x,y,d,3,w,h,.5,c,big?1.25:3.9,[i,1,big?1:0,n]);b(sd*(W-.4),y+h*.2,d,1,.9,.16,.16,[.05,.05,.06]);b(sd*(W-.4),y+h*.8,d,1,.9,.16,.16,[.05,.05,.06]);
  for(let k=0;k<3;k++)lamp(x,y+h*(k+.5)/3,d,c,(big?26:13)*w);};
 const flat=(sd,d,y,h,c,big)=>{if(big&&c===NEON[5])c=NEON[1];const i=Math.floor(r()*WD.length),w=h*2.56;b(sd*(W-.35),y,d,3,.5,h,w,c,big?1.15:3.6,[i,0,big?1:0,1]);lamp(sd*(W-1.2),y+h*.5,d-w*.25,c,(big?16:9)*h);lamp(sd*(W-1.2),y+h*.5,d+w*.25,c,(big?16:9)*h);};
 const strip=(sd,d,y0,y1,c)=>{b(sd*(W-.25),y0,d,6,.42,y1-y0,.42,c,3.4);for(let y=y0+4;y<y1;y+=9)lamp(sd*(W-.9),y,d,c,13);};
 for(const sd of[-1,1]){let d=8,nr=0;while(d<L-6){
  const at=d%100;if(at<7){d+=7-at;continue;}const left=94-at;if(left<9){d+=left+13;continue;}
  let w=Math.min(left,R(17,32));if(left-w<10)w=left;
  const st=pick([0,0,1,1,2,3,3]),h=R(34,118)*(r()<.2?1.35:1),c=WALL[st===3?pick([3,4]):Math.floor(r()*WALL.length)],m=d+w/2,dp=26,F=st===1?3.9:st===2?3.8:st===3?3.6:3.4,set=sd*r()*.0;
  b(sd*(W+dp/2)+set,0,m,0,dp,h,w-.12,c,1,[st,R(.32,.62),0,0]);
  // cornices, ledges, ribs: they catch the light and break the outline
  b(sd*(W+dp/2),h,m,1,dp+1.1,.9,w+.5,c);b(sd*(W-.15),5.2,m,1,.9,.55,w-.1,[.10,.10,.11]);
  if(st===0||st===3){for(let y=5.2+F*4;y<h-6;y+=F*pick([4,5,6]))b(sd*(W-.12),y,m,1,.65,.34,w-.12,c);}
  if(st===3||st===2){const k=Math.round(w/(st===3?5.6:9.6));for(let i=0;i<=k;i++)b(sd*(W-.18),5.6,d+.3+(w-.6)*i/k,1,.75,h-5.6,.62,c);}
  if(st===1){const k=Math.round(w/5.2);for(let i=0;i<=k;i++)b(sd*(W-.10),5.6,d+.2+(w-.4)*i/k,1,.42,h-5.6,.16,[.06,.065,.075],0,[1,0,0,0]);for(let y=5.6+3.9*6;y<h;y+=3.9*6)b(sd*(W-.12),y,m,1,.55,.5,w-.12,[.07,.075,.085],0,[1,0,0,0]);}
  if(st===0){const n=Math.floor(R(4,13));for(let i=0;i<n;i++)b(sd*(W-.45),6+F*Math.floor(R(1,(h-9)/F))+.3,d+3*Math.floor(R(1,w/3))+.6,1,.75,.62,1.05,[.23,.23,.22]);
   if(r()<.55){const z=d+R(4,w-4);for(let y=9;y<Math.min(h-4,75);y+=F){b(sd*(W-.75),y,z,1,1.5,.10,4.4,[.05,.045,.045],0,[1,0,0,0]);b(sd*(W-1.48),y+.95,z,1,.06,.07,4.4,[.06,.05,.05],0,[1,0,0,0]);b(sd*(W-1.48),y,z-2.15,1,.06,.95,.06,[.06,.05,.05]);b(sd*(W-1.48),y,z+2.15,1,.06,.95,.06,[.06,.05,.05]);}}}
  if(r()<.5){const z=d+R(1,w-1);b(sd*(W-.2),5.6,z,1,.3,h-5.6,.3,[.10,.07,.05],0,[1,0,0,0]);}
  // roof
  for(let i=0;i<4;i++)b(sd*(W+R(3,dp-3)),h+.8,d+R(3,w-3),1,R(2,6),R(1.5,5),R(2,6),[.13,.13,.14]);
  if(r()<.6){const x=sd*(W+R(4,14)),z=d+R(4,w-4),q=R(9,20);b(x,h,z,1,.22,q,.22,[.08,.08,.09],0,[1,0,0,0]);b(x,h+q,z,2,.5,.5,.5,[1,.05,.03],14);}
  if(r()<.35&&h<90)b(sd*(W+dp/2),h,m,0,dp*.62,R(14,40),w*.62,c,1,[st,.4,0,0]);
  // shops
  for(let z=d+3.4;z<d+w-2;z+=6.4){const cc=r()<.7?[1,.62,.30]:pick(NEON);lamp(sd*(W-1.6),2.6,z,cc,R(5,16));if(r()<.6){b(sd*(W-.9),3.75,z,1,2,.16,5.2,pick([[.25,.05,.04],[.05,.12,.16],[.16,.15,.13],[.05,.05,.06]]));b(sd*(W-1.86),3.5,z,2,.07,.3,5.2,pick(NEON),1.1);}if(r()<.42){const i=Math.floor(r()*WD.length),n=pick(NEON);b(sd*(W-.55),4.1,z,3,.35,1.7,4.4,n,4.6,[i,0,r()<.35?1:0,1]);lamp(sd*(W-2),4.8,z,n,9);}}
  // light: strips on the edges, boards. Strong colour, a house either has one or it has none
  const n=pick(NEON);if(r()<.52)strip(sd,d+.2,5.6,h,n);if(r()<.16)strip(sd,d+w-.3,5.6,h,n);
  if(r()<.82)upright(sd,d+R(1,3),R(9,Math.max(10,Math.min(44,h-34))),R(2.1,3.6),pick(NEON),r()<.4);
  if(r()<.6)upright(sd,d+w*R(.45,.7),R(7,18),R(1.4,2.2),pick(NEON),r()<.3);
  if(r()<.42)flat(sd,m+R(-3,3),R(10,Math.max(11,Math.min(50,h-12))),R(3.2,6),pick(NEON),r()<.5);
  if(r()<.24&&w>15){const c=pick(NEON),hh=R(9,14),ww=Math.min(w-4,R(10,17)),y=R(15,Math.max(16,h*.45));b(sd*(W-.45),y,m,4,.8,hh,ww,c,1.5);lamp(sd*(W-2.5),y+hh/2,m-3,c,120);lamp(sd*(W-2.5),y+hh/2,m+3,c,120);}
  d+=w;nr++;}
  // second row: towers behind
  for(let d=20;d<L-10;d+=R(30,52)){const st=pick([1,2,1,3]),h=R(95,215),w=R(24,38);b(sd*R(66,105),0,d,0,w,h,w,WALL[pick([1,4,0])],0,[st,R(.3,.5),0,0]);if(r()<.3){const c=pick(NEON);b(sd*(W+40),h-3,d,6,1,3,w,c,2.2);}}
  // the street: lamps, posts, boxes at the kerb
  for(let d=14;d<L;d+=25){if(d%100<8)continue;const x=sd*11.7;b(x,0,d,1,.18,8.4,.18,[.06,.065,.07],0,[1,0,0,0]);b(x-sd*1.1,8.3,d,1,2.4,.12,.14,[.06,.065,.07],0,[1,0,0,0]);b(x-sd*2.1,8.22,d,1,1.1,.16,.5,[.05,.05,.055]);b(x-sd*2.1,8.1,d,2,.8,.11,.3,[1,.74,.42],16);lamp(x-sd*2.1,8,d,[1,.70,.38],75);}
  for(let d=0;d<L;d+=100)for(const q of[-10,10]){const e=(d+q+L)%L;b(sd*11.6,0,e,1,.2,6.4,.2,[.05,.05,.055]);b(sd*8.4,6.3,e,1,6.4,.14,.14,[.05,.05,.055]);b(sd*5.6,5.4,e,1,.42,1.15,.34,[.03,.03,.03]);b(sd*5.6,(d/100)%2?6.1:5.6,e-.2,2,.28,.28,.1,(d/100)%2?[1,.06,.03]:[.1,1,.45],12);}
  for(let i=0;i<150;i++){const e=R(0,L);if(e%100<9||e%100>91)continue;b(sd*R(12.4,15.6),0,e,1,R(.4,1.3),R(.6,1.8),R(.4,1.4),pick([[.12,.10,.08],[.05,.09,.08],[.14,.05,.04],[.10,.10,.11]]));}
 }
 return{box:new Float32Array(o),n:o.length/16,lamps,L,W};
}
const api={build,L,W,NEON};if(typeof module!=='undefined')module.exports=api;else window.STILLWORLD=api;})();
