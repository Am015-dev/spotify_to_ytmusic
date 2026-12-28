// The first street as a real place (avenue-street.js): a list of boxes with depth, a list of lamps, a list of cars. x along the street, y up, z towards the camera; metres.
//   STREETPLACE.build(s, o) -> {box: Float32Array (20 a box), n, lamps: [{x,y,z,c,p}], cars, words}     s = road units in a metre, o = {places, bars, goal, len} in road units
// From front to back: gutter, paving where one plays (z 2.1 .. -2.1), kerb, two lanes of cars, kerb, pavement, houses (z -13) with side streets between them that run away from the camera.
// a box: x y z kind | sx sy sz seed | r g b glow | p0 p1 p2 p3 | turn(y) tilt(x) rough metal
// kinds: 0 plain, 1 wall (p0 0 plaster 1 brick 2 tile 3 concrete), 2 window (p0 share lit, p1 1 = shop), 3 sign (p0 word, p1 upright, p2 letters, p3 1 = bright box 0 = bright letters), 4 lamp, 5 roller door, 6 cloth (p0-2 second colour), 7 screen, 8 planks, 9 painted metal, 10 goods, 11 far house (p0 share lit), 12 poster (p0 word, p2 letters)
(function(){
const HW=-13,FP=-9.6,BK=-2.9,FK=2.9,LANE=2.1;
const WORDS=['SHOPS','GARAGE','BUILDING SITE','FOOD MARKET','CROSSING','STATION','NUDELN','KAFFEE','APOTHEKE','HOTEL','RADIO','KINO','BLUMEN','SCHUHE','REIFEN','PFAND','SUPPE','FISCH','OBST','TICKETS','24H','BAR','FOTO','UHREN','OIL','TAXI','GLEIS 4','OPEN','MODE','MUSIK','BROT','TEE'];
const W=w=>WORDS.indexOf(w);
const BLUE=[.16,.46,1],AMB=[1,.56,.16],CY=[.20,.78,1],GRN=[.22,.95,.50],WHT=[1,.86,.64],VIO=[.55,.38,1],ORG=[1,.36,.06];   // no red: that is danger. No gold letters: that is me
const HUE=[BLUE,WHT,VIO,WHT,GRN,VIO];
function build(s,o){let sd=77;const r=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;let v=sd;v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return(v>>>0)/4294967296;},R=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const out=[],lamps=[],cars=[];
 const b=(x,y,z,k,sx,sy,sz,c,g=0,p=[0,0,0,0],t=[0,0,.7,0])=>out.push(x,y+sy/2,z,k,sx,sy,sz,r(),c[0],c[1],c[2],g,p[0],p[1]||0,p[2]||0,p[3]||0,t[0],t[1],t[2],t[3]);   // y = its foot
 const lamp=(x,y,z,c,p)=>lamps.push({x,y,z,c,p});
 const STEEL=[.16,.17,.19],DARK=[.05,.052,.06],M=[0,0,.4,.85];
 const sign=(x,y,z,w,h,c,bright,up,ty=0)=>{const n=w.length,wd=up?h:Math.max(h*.8,h*.66*n+.3),ht=up?n*h*.92+.2:h;b(x,y,z,3,wd,ht,.16,c,bright?1.5:3.4,[W(w),up?1:0,n,bright?1:0],[ty,0,.35,0]);if(!up){for(const q of[-1,1])b(x+q*wd*.38,y+ht*.3,z-.25,0,.05,.05,.5,DARK,0,undefined,M);}
  const k=up?2:Math.max(1,Math.round(wd/2.6));for(let i=0;i<k;i++)lamp(up?x:x+wd*((i+.5)/k-.5),up?y+ht*(i+.5)/k:y+h/2,z+.7,c,(bright?1.5:1)*wd*ht/k*2.6+2.5);};
 const tube=(x,y,z,sx,sy,sz,c,g=5)=>{b(x,y,z,4,sx,sy,sz,c,g);lamp(x,y+sy/2,z+.4,c,1.6*Math.max(sx,sy,sz)+1);};
 const WALLS=[[.30,.27,.25,0],[.26,.145,.11,1],[.20,.23,.27,2],[.25,.25,.26,3],[.17,.20,.19,1],[.33,.29,.22,0]];
 // upper floors: every window lies in the wall, has a sill, a lintel, a frame; pipes, boxes of cooling, balconies hang before it
 const upper=(x0,x1,y0,floors,wc,st,lit)=>{const w=x1-x0,n=Math.max(1,Math.round(w/1.9)),cw=w/n;for(let f=0;f<floors;f++){const y=y0+f*3.1;b((x0+x1)/2,y,HW-.62,1,w,.62,1.1,wc,0,[st]);b((x0+x1)/2,y+2.35,HW-.62,1,w,.75,1.1,wc,0,[st]);b((x0+x1)/2,y-.10,HW-.02,1,w+.06,.20,.34,wc.map(v=>v*1.25),0,[3]);
   for(let i=0;i<=n;i++)b(x0+i*cw,y+.62,HW-.62,1,i&&i<n?.62:.34,1.75,1.1,wc,0,[st]);
   for(let i=0;i<n;i++){const x=x0+(i+.5)*cw,ww=cw-.55;b(x,y+.62,HW-.52,2,ww,1.75,.10,[.8,.8,.8],0,[lit,0,.9,0],[0,0,.12,0]);b(x,y+.56,HW-.02,0,ww+.22,.08,.28,[.34,.33,.32],0,undefined,[0,0,.6,0]);b(x,y+.62,HW-.44,0,.055,1.75,.07,DARK);b(x,y+1.6,HW-.44,0,ww,.055,.07,DARK);
    const q=r();if(q<.16){b(x+ww*.2,y+.70,HW+.16,9,.72,.52,.42,[.42,.43,.43],0,undefined,[0,0,.5,.5]);b(x+ww*.2,y+.66,HW+.16,0,.78,.05,.46,DARK);}else if(q<.27){b(x,y+.02,HW+.42,0,ww+.4,.09,.95,STEEL,0,undefined,M);for(let k=0;k<=8;k++)b(x+(k/8-.5)*(ww+.36),y+.1,HW+.86,0,.03,.85,.03,STEEL,0,undefined,M);b(x,y+.93,HW+.86,0,ww+.4,.05,.05,STEEL,0,undefined,M);}}
   if(f<2)b(x0+.25,y,HW+.02,9,.11,3.1,.11,[.12,.12,.12],0,undefined,[0,0,.5,.6]);}
  b((x0+x1)/2,y0+floors*3.1,HW-.1,1,w+.3,.35,.8,wc.map(v=>v*1.2),0,[3]);b((x0+x1)/2,y0,HW-6.2,1,w,floors*3.1,10,wc.map(v=>v*.7),0,[st]);};
 // a shop: base, posts, a window with a room behind it, a set-back door, a board over it, an awning or a roof edge with a light under it
 const shop=(x0,x1,k)=>{const w=x1-x0,wc=pick(WALLS),st=wc[3],c=k.c||pick([BLUE,CY,WHT,GRN,VIO]),H=3.35,dx=k.left?x0+.95:x1-.95,wx0=k.left?x0+1.75:x0+.28,wx1=k.left?x1-.28:x1-1.75,wx=(wx0+wx1)/2,ww=wx1-wx0;
  for(const x of[x0+.14,k.left?x0+1.62:x1-1.62,x1-.14])b(x,0,HW-.2,1,.28,H,.75,wc,0,[st]);b((x0+x1)/2,2.62,HW-.25,1,w,H-2.62,.65,[.07,.075,.09],0,[3]);b(wx,0,HW-.16,1,ww,.46,.62,wc.map(v=>v*.7),0,[2]);b(wx,.46,HW-.02,0,ww,.07,.36,[.4,.38,.35],0,undefined,[0,0,.5,0]);
  if(k.shut){b(wx,.4,HW-.28,5,ww,2.3,.12,k.sc||[.30,.33,.34],0,undefined,[0,0,.45,.6]);}
  else{b(wx,.5,HW-.42,2,ww,2.14,.08,[.9,.9,.9],0,[1,1,1,0],[0,0,.08,0]);const n=Math.max(1,Math.round(ww/1.5));for(let i=1;i<n;i++)b(wx0+ww*i/n,.5,HW-.34,0,.06,2.14,.10,DARK,0,undefined,M);b(wx,2.05,HW-.33,0,ww,.05,.09,DARK,0,undefined,M);lamp(wx,1.7,HW+1.1,k.glow||WHT,ww*2.2+2);}
  b(dx,0,HW-.72,0,1.3,2.62,.1,[.06,.06,.07]);b(dx,.08,HW-.64,2,.92,2.1,.05,[.9,.9,.9],0,[.8,1,1,0],[0,0,.1,0]);b(dx-.42,.0,HW-.6,0,.07,2.25,.09,STEEL,0,undefined,M);b(dx+.42,0,HW-.6,0,.07,2.25,.09,STEEL,0,undefined,M);b(dx+.3,1,HW-.55,0,.03,.4,.04,[.6,.6,.6],0,undefined,M);b(dx,2.42,HW-.38,4,.7,.06,.12,WHT,4.5);lamp(dx,2.2,HW+.3,WHT,2.5);b(dx,0,HW+.02,1,1.3,.1,.5,[.3,.3,.3],0,[3]);
  if(k.word){const n=k.word.length,h=Math.min(k.h||.56,(w-.5)/(n*.66+.4));sign((x0+x1)/2,2.70,HW+.24,k.word,h,c,k.box);}
  if(k.awn){const n=8;for(let i=0;i<n;i++)b(wx+(i+.5-n/2)*ww/n,2.18,HW+.62,6,ww/n+.004,.035,1.35,i%2?k.awn:[.62,.60,.54],0,[1],[0,.36,.75,0]);for(let i=0;i<n;i++)b(wx+(i+.5-n/2)*ww/n,1.80,HW+1.26,6,ww/n+.004,.20,.03,i%2?k.awn:[.62,.60,.54],0,[1],[0,0,.75,0]);for(const q of[-1,1])b(wx+q*(ww/2-.05),2.0,HW+.62,0,.035,.035,1.25,STEEL,0,undefined,[0,.2,.4,.8]);}
  upper(x0,x1,H,k.fl||3,wc,st,k.lit||.34);
  if(k.up)sign(k.left?x1-.5:x0+.5,H+.35,HW+1.05,k.up,k.uh||.72,k.uc||c,k.ub,1,0);};
 const bin=(x,z)=>{b(x,0,z,9,.62,.95,.62,[.10,.17,.13],0,undefined,[.1,0,.5,.4]);b(x,.95,z,9,.68,.09,.68,[.06,.09,.08],0,undefined,[.1,0,.45,.4]);};
 const lampPost=(x,z,c=WHT,h=4.6,d=1)=>{b(x,0,z,0,.24,.5,.24,DARK,0,undefined,M);b(x,.5,z,0,.11,h,.11,STEEL,0,undefined,M);b(x,h+.42,z+d*.75,0,.09,.09,1.6,STEEL,0,undefined,M);b(x,h+.34,z+d*1.35,0,.30,.10,.62,DARK,0,undefined,M);b(x,h+.30,z+d*1.35,4,.22,.05,.52,c,9);lamp(x,h+.2,z+d*1.4,c,17);};
 // a side street that runs away behind the action: houses on both sides, boards, wires, cars, a big light at the end
 const gap=(x,w,o)=>{const A=x-w/2,B=x+w/2;for(const[q,sg]of[[A,-1],[B,1]]){let z=HW-1;for(let i=0;i<8;i++){const d=R(9,14),h=R(11,26)+i*2.5,wc=pick(WALLS);b(q+sg*(3.4+(i%2)*.35),0,z-d/2,11,6.8,h,d,wc.slice(0,3),0,[R(.2,.5),i]);
     if(i<6){const c=pick([BLUE,CY,WHT,GRN,VIO,ORG]),wo=pick(WORDS.slice(6));sign(q-sg*.75,R(3,4.4),z-d*.3,wo,.62+i*.05,c,r()<.35,1);if(r()<.7)tube(q-sg*.12,2.7,z-d/2,.06,.10,d*.8,c,3.2);}
     b(q-sg*.35,2.5,z-d*.62,0,.8,.08,2.2,DARK);b(q-sg*.03,0,z-d*.62,2,.06,2.3,2,[.9,.9,.9],0,[.9,1,1],[0,0,.1,0]);lamp(q-sg*1,1.8,z-d*.62,WHT,7);z-=d;}}
  for(let i=0;i<5;i++)lampPost(i%2?A+.5:B-.5,HW-9-i*13,WHT,5.2,0);
  for(let i=0;i<4;i++)b(x,R(6.5,9),HW-6-i*11,0,w,.03,.03,DARK);
  for(let i=0;i<5;i++){cars.push({x:x-1.5,z:HW-7-i*7.5-R(0,2),dir:0,v:0,k:i%3,c:Math.floor(r()*8),side:1});cars.push({x:x+1.6,z:HW-5-i*8-R(0,2),dir:0,v:0,k:(i+1)%3,c:Math.floor(r()*8),side:-1});}
  if(!o||o.siren)cars.push({x:x+w*.12,z:-10.9,yaw:-.5,k:0,c:0,siren:1});const ex=x+(o&&o.dx||-6);b(ex,0,HW-112,11,30,64,12,[.13,.15,.20],0,[.55,3]);b(ex,18,HW-105.6,7,13,20,.4,o&&o.c||BLUE,1.0,[r()*9,1]);b(ex-19,0,HW-124,11,18,88,12,[.12,.13,.17],0,[.5,5]);b(ex+22,0,HW-130,11,18,76,12,[.12,.13,.17],0,[.5,4]);for(const q of[-7,0,7])b(ex+q,64,HW-111,4,.7,.7,.7,WHT,8);lamp(x,9,HW-60,o&&o.c||BLUE,60);};
 // houses from x0 to x1 made of shops
 const row=(x0,x1,list)=>{const n=Math.max(1,Math.round((x1-x0)/6.0)),w=(x1-x0)/n;for(let i=0;i<n;i++)shop(x0+i*w,x0+(i+1)*w,list[i%list.length]);};
 const P=o.places.map(v=>v/s),L=o.len/s,E=i=>i<5?P[i+1]:L+26,G=[];
 const LOOK=[
  {l:[{word:'SHOPS',h:.95,c:BLUE,awn:[.10,.28,.52],up:'KINO',ub:1,uc:WHT},{word:'BLUMEN',c:GRN,awn:[.09,.34,.20],left:1}],r:[{word:'KAFFEE',c:WHT,awn:[.32,.17,.08]},{word:'MODE',c:VIO,up:'HOTEL',uc:BLUE,left:1},{word:'UHREN',c:CY,box:1}]},
  {l:[{word:'GARAGE',h:.95,c:WHT,shut:1,sc:[.34,.30,.17],up:'REIFEN',uc:CY},{word:'OIL',c:ORG,shut:1,box:1,left:1}],r:[{word:'TAXI',c:WHT,shut:1,sc:[.20,.28,.33]},{word:'PFAND',c:GRN,up:'24H',uc:WHT,ub:1}]},
  {site:1,l:[{word:'BAR',c:VIO}],r:[{word:'RADIO',c:CY,left:1,up:'BAR',uc:ORG}]},
  {l:[{word:'FOOD MARKET',h:.9,c:WHT,awn:[.42,.24,.06],up:'SUPPE',uc:CY,ub:1},{word:'FISCH',c:CY,awn:[.08,.26,.40],left:1}],r:[{word:'NUDELN',c:ORG,awn:[.36,.15,.05],up:'TEE',uc:GRN},{word:'OBST',c:GRN,awn:[.14,.32,.10]},{word:'BROT',c:WHT,awn:[.34,.20,.09],left:1}]},
  {wide:1,l:[{word:'APOTHEKE',c:GRN,box:1,up:'CROSSING',uc:GRN,uh:.62}],r:[{word:'FOTO',c:CY,left:1,up:'MUSIK',uc:VIO,ub:1},{word:'SCHUHE',c:WHT}]},
  {l:[{word:'STATION',h:1.0,c:VIO,up:'GLEIS 4',uc:WHT,uh:.6},{word:'TICKETS',c:WHT,box:1,left:1}],r:[{word:'KAFFEE',c:WHT,awn:[.24,.16,.30]},{word:'HOTEL',c:VIO,up:'BAR',uc:CY},{word:'BROT',c:WHT,left:1}]}];
 b(-14,0,HW-6,11,14,20,12,WALLS[1].slice(0,3),0,[.4,2]);row(-9,P[0],[{word:'RADIO',c:CY},{word:'BAR',c:VIO,left:1}]);
 P.forEach((x0,i)=>{const x1=E(i),K=LOOK[i],gw=K.wide?11:7.4,gx=x0+(x1-x0)*(i===0?.60:K.site?.42:.55);G.push([gx,gw]);gap(gx,gw,{dx:-5-i%3*2,c:HUE[i],siren:i!==1&&i!==3});row(x0,gx-gw/2,K.l);if(!K.site)row(gx+gw/2,x1,K.r);
  if(K.site){const a=gx+gw/2,e=x1,w=Math.max(e-a,2);b((a+e)/2,0,HW-3,1,w,.4,6,[.3,.28,.25],0,[3]);for(let f=0;f<4;f++){b((a+e)/2,2.9+f*3,HW-3,1,w,.28,6,[.34,.32,.29],0,[3]);for(let k=0;k<=Math.round(w/3);k++)b(a+k*w/Math.round(w/3),f*3+.2,HW-.8-(k%2)*2.4,1,.4,2.8,.4,[.33,.31,.28],0,[3]);if(f<3)tube((a+e)/2-w*.2+f*w*.2,f*3+2.72,HW-2.4,1.4,.07,.07,f%2?WHT:ORG,6);}
   for(let k=0;k<=Math.round(w/2);k++){const x=a+k*w/Math.round(w/2);for(const z of[HW+.35,HW+1.25])b(x,0,z,0,.055,11,.055,[.5,.5,.48],0,undefined,M);}for(let f=1;f<5;f++){b((a+e)/2,f*2.1,HW+.8,8,w,.07,.95,[.40,.27,.14]);b((a+e)/2,f*2.1+1,HW+1.25,0,w,.045,.045,[.5,.5,.48],0,undefined,M);}
   for(let k=0;k<3;k++)b(a+w*(k+.5)/3,2.2,HW+1.3,6,w/3-.5,3.7,.02,[.05,.13,.10],0,[2],[0,0,.8,0]);sign((a+e)/2,4.5,HW+1.45,'BUILDING SITE',.78,ORG,1);
   b(a+1.4,0,HW-9,0,1.1,26,1.1,[.62,.42,.07],0,undefined,[0,0,.5,.3]);b(a+4,22,HW-9,0,26,.8,.8,[.62,.42,.07],0,undefined,[0,0,.5,.3]);for(let k=0;k<4;k++)b(a-6+k*6,21.6,HW-8.5,4,.35,.35,.35,ORG,8);
   for(let k=0;k<7;k++){const x=a+.8+k*(w-1)/7;b(x,0,FP-.6,8,(w-1)/7-.12,1.05,.07,k%2?[.46,.17,.045]:[.60,.57,.50],0,undefined,[0,0,.6,0]);if(k%2){b(x,1.12,FP-.6,4,.16,.16,.16,ORG,7);lamp(x,1.2,FP-.2,ORG,2.5);}}
   b(a+w*.35,0,HW+2.2,8,1.7,.6,1.0,[.40,.28,.16]);b(a+w*.6,0,HW+2.2,1,1.3,.8,.9,[.33,.30,.27],0,[1]);}
  if(i===3)for(let k=0;k<4;k++){const x=x0+1.6+k*3.1;if(Math.abs(x+1-gx)<gw/2+1.2)continue;b(x,0,FP-1.35,8,2.3,.85,1.0,[.36,.22,.12]);b(x,.85,FP-1.35,10,2.2,.24,.9,[.7,.45,.2],0,[k]);for(const q of[-1.1,1.1])b(x+q,0,FP-.9,0,.06,2.35,.06,STEEL);for(let n=0;n<6;n++)b(x+(n-2.5)*.42,2.35,FP-1.15,6,.42,.035,1.5,n%2?[[.10,.34,.20],[.40,.22,.06],[.10,.26,.42],[.36,.14,.05]][k]:[.62,.60,.54],0,[1],[0,.22,.75,0]);b(x,2.02,FP-1.1,4,.22,.22,.22,WHT,8);lamp(x,1.9,FP-.7,WHT,8);}
  if(i===3)for(let k=0;k<16;k++){const x=x0+k*1.6;b(x,5.4-.35*Math.sin((k%4)/4*Math.PI),-6.4,4,.17,.17,.17,k%3?WHT:ORG,6);if(k%4===0){lamp(x,5,-6.4,WHT,6);}}
  if(i===4){for(const q of[-1,1]){const x=gx+q*(gw/2+.4);b(x,0,FP-.5,0,.14,4.1,.14,STEEL,0,undefined,M);b(x,2.9,FP-.35,0,.36,1.05,.3,[.05,.06,.05]);b(x,3.0,FP-.18,4,.20,.20,.05,GRN,9);lamp(x,3.1,FP+.2,GRN,8);}}
  if(i===5){for(let k=0;k<9;k++)b(x0+k*5.2+1,0,HW-7,1,.9,6.6,1.6,[.28,.24,.22],0,[1]);b((x0+x1)/2,6.6,HW-7,9,x1-x0,.9,4,[.13,.16,.20],0,undefined,[0,0,.5,.6]);}
  // the pavement over there: lamps, bins, boxes, machines; each place its own
  for(let x=x0+2.2;x<x1-1;x+=8.4)if(Math.abs(x-gx)>gw/2-.4)lampPost(x,FP-.45,i===5?VIO.map((v,k)=>v*.4+WHT[k]*.7):WHT);
  const near=x=>Math.abs(x-gx)<gw/2+.7;for(let k=0;k<4;k++){const x=x0+1+r()*(x1-x0-2);if(near(x)||i===3)continue;const q=(k+i)%4;if(q===0)bin(x,HW+1.3);else if(q===1){b(x,0,HW+.7,9,1.0,1.9,.8,[.10,.16,.24],0,undefined,[0,0,.35,.4]);b(x-.1,.75,HW+1.105,2,.62,1.0,.02,[1,1,1],0,[1,1],[0,0,.1,0]);b(x,1.72,HW+1.11,4,.86,.10,.03,HUE[i],4);lamp(x,1.2,HW+1.9,HUE[i],4);}else if(q===2){for(let n=0;n<3;n++)b(x+(n%2)*.62-.2,n>1?.55:0,HW+1.0,8,.6,.54,.55,[.36,.24,.13],0,undefined,[R(-.2,.2),0,.7,0]);}else{b(x,0,HW+.6,1,1.5,.42,.45,[.3,.3,.3],0,[3]);}}
 });
 // low things along the near kerb, outside the field: rubbish, crates, concrete blocks with a warning lamp. Low, so nobody is hidden
 for(let x=3,i=0;x<o.goal/s+14;x+=5.4,i++){const z=3.55+.35*r();if(i%3===0){b(x,0,z,1,1.5,.42,.42,[.24,.24,.23],0,[3],[.06,0,.7,0]);b(x+.5,.42,z,4,.12,.14,.12,ORG,7);lamp(x+.5,.6,z,ORG,3);}else if(i%3===1){b(x,0,z,8,.55,.34,.42,[.36,.24,.13],0,undefined,[.3,0,.7,0]);b(x+.62,0,z+.1,8,.5,.30,.4,[.30,.20,.11],0,undefined,[-.2,0,.7,0]);b(x+.1,.34,z,8,.44,.26,.36,[.34,.23,.12],0,undefined,[.6,0,.7,0]);}else for(let k=0;k<4;k++)b(x+(k%3)*.42,k>2?.26:0,z+.12*(k%2),0,.44,.32,.40,[.025,.027,.032],0,undefined,[r()*3,.12,.28,0]);}
 // posters: beside the shop doors and on the hoarding of the site
 for(let x=1;x<L+6;x+=2.9){if(r()<.45||G.some(g=>Math.abs(x-g[0])<g[1]/2+.5))continue;const w=6+Math.floor(r()*26);for(let k=0;k<1+(r()<.5);k++)b(x+k*.66,.62+.12*r(),HW+.235,12,.60,.86,.02,[1,1,1],0,[w,0,WORDS[w].length],[0,0,.5,0]);}
 b(L+44,0,HW-6,11,36,24,12,WALLS[0].slice(0,3),0,[.4,2]);
 // kerbs of granite, one stone a metre; a gutter with drains in front
 for(let x=-22;x<L+34;x+=1.2){const c=.13+.05*r();for(const[z,h]of[[BK-.15,.15],[FP-.15,.15],[FK+.15,.15]])b(x+.6,-.14,z,1,1.19,h,.30,[c,c,c*1.02],0,[3],[0,0,.45,0]);}
 for(let x=4;x<L;x+=9){b(x,-.005,2.45,9,.95,.012,.36,[.10,.10,.11],0,undefined,[0,0,.35,.8]);for(let k=0;k<7;k++)b(x-.4+k*.133,.004,2.45,0,.06,.012,.30,[.02,.02,.02]);}
 // the edge of the paving towards the road: low posts, so one sees where the lane ends
 for(let x=1.5;x<o.goal/s-3;x+=3.6){if(o.bars.some(q=>Math.abs(q/s-x)<2))continue;b(x,0,BK+.28,0,.13,.62,.13,DARK,0,undefined,[0,0,.4,.7]);b(x,.62,BK+.28,0,.16,.05,.16,[.30,.31,.33],0,undefined,M);b(x,.50,BK+.28,0,.142,.05,.142,[.55,.54,.50],0,undefined,[0,0,.4,0]);}
 // what one has to jump: one hurdle across the whole lane, striped orange and white, a lamp on each end
 const BAR=o.lean/s;for(const q of o.bars){const x=q/s,zs=[-LANE-.35,-.8,.8,LANE+.35],X=z=>x-(((z+LANE)/(2*LANE))-.5)*BAR,an=Math.atan2(BAR,2*LANE);
  for(const z of zs){for(const d of[-1,1])b(X(z)+d*.17,0,z,0,.06,.80,.06,[.42,.43,.45],0,undefined,[-an,0,.4,.8]);b(X(z),.40,z,0,.42,.05,.05,[.42,.43,.45],0,undefined,[-an,0,.4,.8]);}
  const n=9;for(const[y,h]of[[.56,.20],[.24,.14]])for(let k=0;k<n;k++){const z=((k+.5)/n-.5)*(2*LANE+1),c=k%2?[.62,.21,.03]:[.72,.69,.62];b(X(z),y,z,8,.055,h,(2*LANE+1)/n/Math.cos(an)+.004,c,0,undefined,[-an,0,.5,0]);}
  for(const z of[-LANE-.35,LANE+.35]){b(X(z),.80,z,0,.12,.05,.12,DARK);b(X(z),.85,z,4,.13,.13,.13,ORG,8);lamp(X(z),1.0,z,ORG,2.6);}}
 // the goal: a gatehouse of stone on the kerb with a lit frame; its door is a thing of its own (avenue-street.js moves it)
 {const x=o.goal/s,z=-2.62,S=[.30,.29,.31];for(const q of[-1,1]){b(x+q*1.55,0,z,1,1.15,3.3,1.15,S,0,[2]);b(x+q*1.02,0,z+.60,4,.07,2.55,.05,VIO,5);b(x+q*2.05,0,z+.35,1,.5,1.0,1.9,S,0,[3]);lamp(x+q*1.05,1.7,z+1.2,VIO,5);}b(x,2.55,z,1,2.0,.75,1.15,S,0,[2]);b(x,3.3,z,1,4.7,.22,1.7,[.36,.35,.37],0,[3]);b(x,2.52,z+.60,4,2.1,.07,.05,VIO,5);sign(x,2.68,z+.72,'STATION',.56,VIO.map((v,k)=>v*.6+WHT[k]*.4),0);b(x,0,z-.52,0,1.95,2.55,.06,[.9,.56,.25],0);b(x,0,z+.62,1,2.0,.05,.4,[.36,.35,.37],0,[3]);}
 for(let i=0;i<out.length;i++)if(!isFinite(out[i]))throw Error('street: a box without a place ('+Math.floor(i/20)+')');
 const n=out.length/20;return{box:new Float32Array(out),n,lamps,cars,gaps:G,P,L,words:WORDS};}
// one car with crisp lines: cuts across the body (x, bottom, belt, roof, half width), each side a row of corners; smooth along the car, creased across. k 0 saloon, 1 taxi, 2 van
// A point: pos nrm | part (0 paint 1 glass 2 rubber 3 tail lamp 4 head lamp 5 roof sign 6 dark 7 wheel)
function car(k){const o=[],van=k===2,pr=van?[[-2.36,.40,.98,1.98,.82],[-2.32,.32,1.0,2.10,.90],[-1.0,.28,1.02,2.14,.92],[-.94,.28,1.02,2.14,.92],[.30,.28,1.02,2.14,.92],[.36,.28,1.02,2.14,.92],[1.10,.28,1.02,2.04,.91],[1.78,.30,1.00,1.12,.89],[2.20,.32,.88,.98,.86],[2.32,.42,.74,.84,.80]]:
  [[-2.30,.46,.70,.80,.76],[-2.22,.34,.82,.93,.86],[-1.62,.28,.90,1.00,.91],[-1.02,.27,.92,1.40,.91],[-.36,.27,.92,1.47,.91],[-.28,.27,.92,1.47,.91],[.42,.27,.92,1.44,.91],[1.12,.27,.90,1.00,.91],[1.75,.28,.84,.93,.89],[2.16,.32,.74,.82,.84],[2.28,.44,.62,.70,.76]];
 const side=([x,y0,yb,yt,w])=>{const g=yt-yb>.22,t=g?.74:.94,q=[[y0,w*.86],[y0+.07,w*.97],[yb-.16,w],[yb-.05,w*1.01],[yb+.02,w*.965],[yt-.07,w*t],[yt-.015,w*(t-.08)],[yt+.012,0]];return[...q,...q.slice(0,-1).reverse().map(([y,z])=>[y,-z])].map(([y,z])=>[x,y,z]);},R=pr.map(side),n=R[0].length;
 const V=(p,q,m)=>o.push(...p,...q,m),cr=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m)||1;return m.map(q=>q/l);};
 const FF=[];for(let i=0;i<n-1;i++)FF.push(R.slice(0,-1).map((g,j)=>{let m=cr(R[j][i],R[j+1][i],R[j+1][i+1]);const c=[0,.7,0],d=[(R[j][i][0]+R[j+1][i+1][0])/2,(R[j][i][1]+R[j+1][i+1][1])/2-c[1],(R[j][i][2]+R[j+1][i+1][2])/2];if(m[1]*d[1]+m[2]*d[2]<0)m=m.map(q=>-q);return m;}));
 // soft shoulders: a corner takes the mean of all faces round it that are not too steep to its own
 const soft=(j,i,f)=>{const s=[0,0,0];for(const a of[j-1,j])for(const b of[i-1,i]){const g=FF[b]&&FF[b][a];if(g&&g[0]*f[0]+g[1]*f[1]+g[2]*f[2]>.62)g.forEach((v,k)=>s[k]+=v);}const l=Math.hypot(...s)||1;return s.map(v=>v/l);};
 for(let i=0;i<n-1;i++){const F=FF[i],av=(a,b)=>{if(!a||!b)return a||b;const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]<.80?null:1;return s?[a[0]+b[0],a[1]+b[1],a[2]+b[2]]:null;};
  for(let j=0;j<R.length-1;j++){const f=F[j],n0=av(F[j-1],f)||f,n1=av(f,F[j+1])||f,a=R[j][i],b=R[j+1][i],c=R[j+1][i+1],d=R[j][i+1],g=q=>q[3]-q[2]>.22,A=g(pr[j]),B=g(pr[j+1]),up=i>=5&&i<=8,sd=i===4||i===9,thin=pr[j+1][0]-pr[j][0]<.12,slope=Math.abs(pr[j+1][3]-pr[j][3])>.25;
   const m=sd&&(A||B)&&!thin&&!(van&&pr[j][0]<.3)?1:up&&slope?1:0;if(m===1)for(const[p,q]of[[a,n0],[b,n1],[c,n1],[a,n0],[c,n1],[d,n0]])V(p,q,m);else{const A0=soft(j,i,f),B0=soft(j+1,i,f),C0=soft(j+1,i+1,f),D0=soft(j,i+1,f);for(const[p,q]of[[a,A0],[b,B0],[c,C0],[a,A0],[c,C0],[d,D0]])V(p,q,m);}}}
 for(const[g,s]of[[R[0],-1],[R[R.length-1],1]])for(let i=1;i<n-1;i++)for(const q of[g[0],g[i],g[i+1]])V(q,[s,0,0],i<4||i>9?6:0);
 const B=(x,y,z,a,b,c,m)=>{for(const[N,u,v]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V([x+a*(N[0]+u[0]*i+v[0]*j),y+b*(N[1]+u[1]*i+v[1]*j),z+c*(N[2]+u[2]*i+v[2]*j)],N,m);};
 const wx=van?[-1.45,1.5]:[-1.38,1.40];for(const x of wx)for(const s of[-1,1]){const r=.335,z=s*.80,m=14;for(let i=0;i<m;i++){const a=i/m*2*Math.PI,b=(i+1)/m*2*Math.PI,p=(t,q,z)=>[x+Math.cos(t)*q,.335+Math.sin(t)*q,z];const z1=z+s*.11,z0=z-s*.12;for(const[q,N]of[[p(a,r,z0),a],[p(b,r,z0),b],[p(b,r,z1),b],[p(a,r,z0),a],[p(b,r,z1),b],[p(a,r,z1),a]])V(q,[Math.cos(N),Math.sin(N),0],2);for(const q of[p(a,r,z1),p(b,r,z1),[x,.335,z1]])V(q,[0,0,s],2);for(const q of[p(a,.20,z1+s*.012),p(b,.20,z1+s*.012),[x,.335,z1+s*.03]])V(q,[0,0,s],7);}}
 const xe=van?2.27:2.17,xb=van?2.33:2.25;for(const s of[-1,1]){B(xe,van?.72:.66,s*.56,.06,.075,.18,4);B(-xb,van?.95:.76,s*.60,.03,van?.18:.06,.15,3);B(.95,1.03,s*.99,.07,.06,.08,6);for(const x of van?[]:[-.75,.10])B(x,.80,s*.925,.09,.014,.012,7);B(0,.40,s*.90,1.0,.035,.02,6);}{const w=van?.86:.83;for(const s of[-1,1]){const e=s*(xb+.02);B(e,.47,0,.085,.085,w,6);B(e+s*.07,.50,0,.022,.022,w*.97,7);B(e-s*.10,.33,0,.05,.07,w*.92,6);}}if(k===1)B(-.15,1.56,0,.12,.085,.32,5);
 return new Float32Array(o);}
window.STREETPLACE={build,car,WORDS,HW,FP,BK,FK,LANE};
})();
