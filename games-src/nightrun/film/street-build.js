// Nightrun street: the builder. Pure numbers, no drawing: make(length in metres, seed) -> {box, cyl, glow, steam, lamps}. Same seed, same street. Units: metres. x = way of walking, y up, z towards the camera.
// The fighters walk in the middle of the avenue (z -4 .. about 1); house fronts stand at z -17, parked cars at the kerb (z -8.3), pavement behind them. Numbers per instance as in city-build.js.
(function(){
const G_=typeof window!=='undefined'?window:global,B_=G_.CITYBUILD||require('./city-build.js'),FRONT=-17;
const CY=[.05,.62,1],VI=[.42,.16,1],AM=[1,.46,.07],TE=[.03,.85,.62],IC=[.55,.78,1],BU=[.10,.26,1],OR=[1,.25,.04],GN=[.10,.85,.38],WW=[1,.70,.36];
const DK=[.10,.10,.115],MT=[.16,.165,.18],BL=[.05,.05,.06],PAINT=[[.30,.30,.29],[.05,.05,.06],[.08,.12,.18],[.24,.05,.03],[.27,.19,.05],[.10,.16,.14]];
// One place a room of the stage (street2.js ROOMS), one mood a place. No colour near hue 325..350: that pink belongs to the enemy shots.
const M=(o)=>Object.assign({},B_.MOODS.bank,o),PLACE=[
 M({name:'arcade',neon:[CY,VI,TE,CY,BU],lamp:[1,.60,.26],wall:[[.20,.20,.23],[.15,.17,.21],[.23,.20,.19]],kinds:['shop','low','gap','shop','low']}),                                                                                   // THE STREET: shops, cyan and violet
 M({name:'garages',neon:[AM,CY,BU,AM,TE],lamp:[1,.66,.32],wall:[[.17,.19,.20],[.21,.17,.13],[.14,.16,.17]],kinds:['garage','low','gap','garage'],fogLo:[.030,.046,.062],amb:[.075,.11,.16]}),                                  // BEHIND THE CAR: roller doors, amber and blue
 M({name:'site',neon:[OR,AM,OR,AM,CY],lamp:[1,.44,.12],wall:[[.23,.12,.07],[.19,.18,.15],[.25,.16,.08]],kinds:['site','garage','low','gap'],fogLo:[.070,.041,.022],fogHi:[.030,.027,.028],amb:[.115,.105,.105],low:[.30,.17,.08]}),   // THE HEAVY: building site, sodium orange
 M({name:'kiosks',neon:[AM,OR,TE,AM,VI],lamp:[1,.55,.20],wall:[[.25,.19,.14],[.21,.12,.09],[.22,.20,.18]],kinds:['stalls','low','stalls','gap'],fogLo:[.072,.040,.028],fogHi:[.028,.022,.036],amb:[.115,.095,.115],low:[.31,.18,.10]}), // KIOSK ROW: food stalls, steam, warm
 M({name:'crossing',neon:[TE,CY,IC,TE,AM],lamp:[.72,.88,1],wall:[[.16,.19,.21],[.18,.20,.20],[.13,.16,.19]],kinds:['square','low','gap','square'],fogLo:[.024,.054,.064],fogHi:[.010,.034,.062],amb:[.07,.12,.165],low:[.13,.17,.18]}),  // TWO WAYS: wide crossing, cold teal, the towers
 M({name:'station',neon:[VI,AM,CY,VI,OR],lamp:[1,.56,.30],wall:[[.18,.16,.22],[.15,.14,.19],[.21,.19,.21]],kinds:['shop','square','low','garage','gap'],fogLo:[.052,.034,.070],fogHi:[.020,.022,.060],amb:[.095,.09,.17],low:[.24,.15,.18]})];   // CLIMAX: screens, violet and amber
function make(len,edges,seed,step=4.8){   // step = metres between the lamps over the fighters: the game brightens a figure at the same places (street3.js LAMP)
 const R=B_.rng(seed*7919+17),box=[],cyl=[],glow=[],steam=[],pools=[];
 const add=(a,x,y,z,sx,sy,sz,k,c,e=0,tx=0,tz=0,yaw=0,ex=0,s=R())=>a.push(x,y,z,k,sx,sy,sz,s,c[0],c[1],c[2],e,tx,tz,yaw,ex);
 const b=(...a)=>add(box,...a),c_=(...a)=>add(cyl,...a);
 const lamp=(x,y,z,halo,c,p,splat,bl=0)=>glow.push(x,y,z,halo,c[0]*p,c[1]*p,c[2]*p,splat,bl,R());
 const tint=(c,k=.25)=>{const m=1-k/2+k*R();return[c[0]*m*(1+.08*(R()-.5)),c[1]*m,c[2]*m*(1+.08*(R()-.5))];};
 const at=x=>{let r=0;for(let i=0;i<edges.length;i++)if(x>=edges[i])r=i;return PLACE[r%PLACE.length];};
 const word=(x,y,z,s,c,up,e=4.4)=>{const w=R.of(B_.WORDS),n=w.length,id=R()*.9,W=up?s*1.05:n*s*.86,H=up?n*s*1.12:s*1.35;
  for(let k=0;k<n;k++){const u=up?0:(k-(n-1)/2)*s*.86,v=up?(n-1-k)*s*1.12:0;b(x+u,y+v,z,up?s*1.05:s*.86,up?s*1.12:s*1.35,.12,3,c,e,0,0,0,w.charCodeAt(k)-65,R.c(.05)?.95+R()*.05:id);}
  b(x,y-.1,z-.12,W+.24,H+.2,.14,1,BL);for(const q of[-.4,.4])b(x+q*W,y+H*.5,z-.4,.06,.06,.6,1,MT);lamp(x,y+H/2,z+.7,s*1.6+.6,c,.9,Math.max(3.4,W*.95));return[W,H];};
 const screen=(x,y,z,w,h,c)=>{b(x,y,z,w,h,.3,4,c,.55,0,0,0,R.n(3));lamp(x,y+h/2,z+1,h*.6,c,.5,w*1.2);b(x,y-.2,z-.2,w+.3,h+.4,.3,1,BL);};
 // small things: what makes a street a street
 const bin=(x,z)=>{c_(x,0,z,.62,1.05,.62,1,tint([.09,.12,.11],.5));c_(x,1.05,z,.70,.12,.70,1,DK);if(R.c(.5)){b(x+.6,0,z+.1,.55,.42,.5,1,[.045,.045,.05],0,.3,.3,R());b(x+1,0,z-.1,.45,.32,.4,1,[.05,.05,.055],0,.35,.35,R());}};
 const crates=(x,z)=>{for(let k=0;k<3;k++)b(x+(k<2?k*.75:.35),k<2?0:.5,z,.68,.48,.5,1,tint([.25,.16,.09],.5),0,0,0,(R()-.5)*.3);};
 const vend=(x,z,c)=>{b(x,0,z,1.05,1.95,.8,1,tint([.12,.13,.15],.5));b(x-.12,.62,z+.41,.68,1.15,.04,2,c,.55);for(let r=0;r<4;r++)for(let k=0;k<5;k++)b(x-.38+.13*k,.68+.28*r,z+.44,.07,.17,.04,1,R.of([[.4,.1,.05],[.1,.3,.35],[.4,.3,.1],[.12,.3,.14]]));b(x+.38,.9,z+.42,.14,.5,.04,2,c,.3);lamp(x,1.2,z+.8,1.1,c,.45,2.6);};
 const bench=(x,z)=>{b(x,.42,z,1.8,.07,.5,1,[.22,.14,.08]);b(x,.55,z-.24,1.8,.4,.06,1,[.22,.14,.08]);for(const q of[-.7,.7])b(x+q,0,z,.08,.45,.45,1,MT);};
 const plant=(x,z)=>{b(x,0,z,1.3,.55,.6,1,[.17,.16,.15],0,-.06,-.06);for(let k=0;k<9;k++)b(x-.5+.12*k,.5,z+(R()-.5)*.3,.16,.3+.5*R(),.12,1,tint([.03,.075,.04],.7),0,.6,.6,R()*3);};
 const post=(x,z,h,c,arm=1.3)=>{c_(x,0,z,.24,.5,.24,1,DK);c_(x,0,z,.12,h,.12,1,MT);b(x,h-.05,z+arm/2,.08,.08,arm,1,MT);b(x,h-.14,z+arm,.34,.10,.62,1,DK);b(x,h-.17,z+arm,.26,.05,.5,2,c,5);lamp(x,h-.3,z+arm,2.6,c,1,7);if(R.c(.6))b(x,1.5,z+.1,.42,.58,.05,1,tint([.3,.28,.24],.6));};
 const car=(x,z,d)=>{const pc=R.of(PAINT),van=R.c(.22),L=van?4.9:4.3,s=R();const g=[.018,.022,.03];
  b(x,.24,z,L,.40,1.78,7,pc,0,.02,.05,0,0,s);b(x,.60,z,L*.985,.24,1.72,7,pc,0,.06,.16,0,0,s);b(x+d*L*.46,.30,z,L*.09,.24,1.7,1,BL);b(x-d*L*.46,.30,z,L*.09,.24,1.7,1,BL);
  if(van){b(x-d*.35,.84,z,L*.80,1.0,1.7,7,pc,0,.06,.14,0,0,s);b(x+d*1.35,1.12,z,.95,.5,1.62,7,g,0,.2,.1);}
  else{b(x-d*.18,.83,z,L*.60,.50,1.52,7,g,0,.34,.22,0,0,s);b(x-d*.18,1.31,z,L*.41,.06,1.2,7,pc,0,.1,.1,0,0,s);b(x-d*.15,.84,z+.70,.07,.46,.10,7,pc,0,0,0);}
  for(const q of[-.3,.31]){c_(x+q*L,.33,z+.68,.70,.70,.24,9,[.02,.02,.022]);c_(x+q*L,.33,z+.80,.34,.34,.14,9,[.10,.10,.11]);b(x+q*L,.62,z+.82,.86,.07,.12,7,pc,0,.3,0,0,0,s);}
  b(x,.13,z,L*.62,.16,1.6,1,BL);b(x,.815,z+.862,L*.9,.022,.03,1,[.34,.34,.36]);b(x,.36,z+.90,L*.5,.05,.03,1,BL);b(x+d*.5,.70,z+.875,.16,.03,.03,1,[.3,.3,.3]);b(x-d*.6,.70,z+.875,.16,.03,.03,1,[.3,.3,.3]);b(x+d*.12,.36,z+.893,.012,.46,.01,1,BL);
  b(x-d*L*.492,.58,z+.6,.06,.13,.36,2,[1,.10,.02],.35);b(x+d*L*.49,.56,z+.6,.06,.12,.36,2,[.8,.85,1],.25);if(R.c(.3))b(x-d*.2,1.38,z,.62,.16,.22,2,AM,1.0);};
 const kiosk=(x,z,m)=>{const c=R.of(m.neon);b(x,0,z,3.2,1.05,2.2,1,tint(R.of(m.wall),.3));b(x,1.05,z-.9,3.2,1.5,.2,1,[.16,.13,.11]);for(const q of[-1.52,1.52])b(x+q,1.05,z,.14,1.5,2.2,1,DK);b(x,1.03,z+1.15,3.3,.07,.5,1,[.26,.24,.22]);
  b(x,2.55,z+.3,3.9,.16,3.2,1,DK,0,.03,.05);for(let k=0;k<13;k++)b(x-1.8+.3*k,2.28,z+1.86,.29,.30,.05,1,k&1?[.42,.36,.30]:[c[0]*.30+.02,c[1]*.30+.02,c[2]*.30+.02]);
  b(x,2.42,z+.2,2.6,.06,.12,2,WW,2.2);lamp(x,2.1,z+1.0,1.8,WW,.85,6);b(x,1.1,z-.78,2.9,1.35,.05,2,WW,.13);
  for(let r=0;r<2;r++)for(let k=0;k<11;k++)b(x-1.3+.26*k,1.25+.5*r,z-.66,.13,.24+.12*R(),.12,1,R.of([[.4,.13,.05],[.12,.28,.30],[.40,.30,.10],[.13,.28,.13],[.35,.33,.3]]));for(const r of[1.2,1.7])b(x,r,z-.7,2.9,.04,.3,1,[.2,.15,.1]);
  word(x,2.75,z+1.7,.42,c,false,3.4);for(const q of[-1,.2,1.1])if(R.c(.7))c_(x+q,1.1,z+1.1,.16,.26,.16,1,tint([.3,.2,.1],.8));steam.push(x+R.r(-.8,.8),2.7,z,1.5,.35,WW[0],WW[1],WW[2]);};
 const wallThings=(x0,x1,h,m)=>{const z=FRONT;for(let x=x0+R.r(.4,1.5);x<x1-.4;x+=R.r(1.8,3.6)){const t=R();
   if(t<.30){const y=R.r(3.4,Math.max(3.6,h-1.2));b(x,y,z+.38,.95,.70,.62,1,[.24,.24,.23]);c_(x-.12,y+.35,z+.62,.52,.52,.1,9,BL);b(x+.3,y-.9,z+.08,.04,.9,.04,1,MT);}
   else if(t<.52){c_(x,0,z+.14,.16,h,.16,1,tint(MT,.7));for(let q=1.2;q<h;q+=1.9)b(x,q,z+.12,.28,.08,.22,1,MT);}
   else if(t<.68)b(x,1.1,z+.06,.75,.95,.04,1,tint(R.of([[.36,.30,.20],[.16,.26,.30],[.34,.13,.07]]),.4));
   else if(t<.80){b(x,1.1,z+.16,.5,.8,.26,1,tint(MT,.5));b(x,1.62,z+.31,.07,.07,.03,2,R.c(.5)?GN:OR,3);b(x,1.9,z+.1,.05,h-2,.05,1,MT);}
   else if(t<.9){b(x,2.35,z+.22,.2,.14,.34,1,DK);b(x,2.28,z+.3,.15,.06,.2,2,m.lamp,4);lamp(x,2.1,z+.5,1.1,m.lamp,.75,3.4);}}};
 const roofline=(x,w,h)=>{b(x,h,FRONT-.2,w+.2,.35,.5,1,MT);for(let k=0,n=2+R.n(4);k<n;k++){const px=x+R.r(-.42,.42)*w,t=R();if(t<.4)b(px,h,FRONT-1.5,R.r(.9,2),R.r(.6,1.2),1.4,1,tint(MT,.5));else if(t<.7){const a=R.r(1.4,3);c_(px,h,FRONT-1,.07,a,.07,1,MT);for(let q=0;q<3;q++)b(px,h+a*(.55+.17*q),FRONT-1,.9-.2*q,.04,.04,1,MT);}else c_(px,h,FRONT-1.4,.5,R.r(.8,1.6),.5,1,MT);}};
 // a real room behind the glass: back wall, floor, ceiling lamps, shelves full of things, a counter, a stool; one in five is shut
 const GOODS=[[.40,.13,.05],[.09,.25,.30],[.38,.28,.09],[.12,.26,.13],[.32,.30,.28],[.24,.10,.28],[.36,.20,.10]];
 const inside=(x,w,m)=>{const z=FRONT-2.6,c=R.c(.65)?WW:R.c(.6)?IC:R.of(m.neon),wl=tint(R.of([[.24,.19,.15],[.15,.18,.20],[.22,.20,.20]]),.3),z1=FRONT;
  if(R.c(.2)){const col=tint([.15,.15,.16],.5);const ds=R();for(let q=0;q<20;q++)b(x,.02+q*.2,z1-.05,w,.18,.1,1,col,0,0,.35,0,0,ds);b(x,1.3,z1+.03,1.1,.7,.03,1,tint([.32,.27,.18],.4));return;}
  b(x,0,z,w,4.05,.1,1,wl);b(x,0,z+1.3,w,.05,2.6,1,[.13,.11,.10]);b(x,3.95,z+1.3,w,.1,2.6,1,[.12,.12,.12]);for(const s of[-1,1])b(x+s*w/2,0,z+1.3,.1,4.05,2.6,1,wl);
  for(const q of[-.27,.27]){b(x+q*w,3.82,z+1.4,w*.32,.06,.16,2,c,2.6);}lamp(x,2.6,FRONT-.4,1.5,c,1.15,5.2);lamp(x,1.2,FRONT+.6,0,c,.7,3.6);
  const sw=w*.42;for(const s of R.c(.7)?[-1,1]:[1]){const X=x+s*w*.25;for(let r=0;r<4;r++){b(X,.55+.62*r,z+.28,sw,.05,.42,1,[.17,.13,.10]);const kind=R.n(3);for(let u=-sw/2+.12;u<sw/2-.1;){const a=kind===0?.12:R.r(.14,.34);if(R.c(.9))(kind===0?c_:b)(X+u+a/2,.60+.62*r,z+.28,a*.86,kind===0?R.r(.26,.36):R.r(.18,.46),kind===0?a*.86:.26,1,tint(R.of(GOODS),.5));u+=a+.03;}}for(const e of[-1,1])b(X+e*sw/2,0,z+.28,.05,3.1,.44,1,[.14,.11,.09]);}
  b(x+R.r(-.12,.12)*w,0,FRONT-1.1,w*.34,1.0,.55,1,tint([.20,.13,.09],.5));b(x,1.0,FRONT-1.1,w*.36,.05,.65,1,[.26,.24,.22]);b(x+.5,1.05,FRONT-1.1,.36,.32,.3,1,[.05,.05,.06]);c_(x-w*.33,0,FRONT-.9,.34,.62,.34,1,tint([.25,.08,.05],.4));
  b(x,0,z1,w,.42,.16,1,tint([.12,.11,.11],.4));b(x,.42,z1,w,.05,.24,1,MT);for(const q of[-.5,-.17,.17,.5])b(x+q*w,.42,z1,.06,3.4,.08,1,BL);b(x,3.05,z1,w,.06,.08,1,BL);b(x,3.8,z1,w,.3,.2,1,DK); // glass front: foot, bars
  if(R.c(.5))word(x+(R.c(.5)?1:-1)*w*.3,2.2,z1+.1,.24,R.of(m.neon),false,3);};
 const front={
  shop(x,w,m){const h=R.of([5.2,5.2,8.8,12.4]);b(x,4.05,FRONT-5,w,h-4.05,10,0,R.of(m.wall),0,0,0,0,R.of([1,1,3,2]));for(let y=5.2;y<h;y+=3.6)b(x,y-.16,FRONT-5,w+.3,.26,10.5,1,tint([.2,.19,.19],.3));
   const n=Math.max(1,Math.floor(w/6.2+.5)),cw=w/n;for(let k=0;k<n;k++){const px=x-w/2+cw*(k+.5),c=R.of(m.neon);
    b(px-cw/2+.3,0,FRONT+.12,.5,4.4,.34,1,tint([.17,.16,.17],.4));inside(px,cw-.5,m); // pillar, then the room itself
    if(R.c(.55)){b(px,3.45,FRONT+.85,cw-.8,.10,1.6,1,tint([c[0]*.16+.03,c[1]*.16+.03,c[2]*.16+.03],.5));b(px,3.28,FRONT+1.62,cw-.8,.2,.05,1,tint([c[0]*.22+.03,c[1]*.22+.03,c[2]*.22+.03],.3));b(px,3.34,FRONT+.7,cw-1.4,.05,.1,2,WW,2.4);lamp(px,3.1,FRONT+1.2,1.4,WW,.8,5);}
    word(px,4.2,FRONT+.95,Math.min(.74,cw/9.5),c,false);}
   if(h>6&&R.c(.8))word(x+R.r(-.3,.3)*w,5.5,FRONT+1.1,.55,R.of(m.neon),true);wallThings(x-w/2,x+w/2,h,m);roofline(x,w,h);},
  low(x,w,m){const h=R.r(3.2,3.9),c=R.of(m.neon);b(x,0,FRONT-4,w,h,8,1,tint(R.of(m.wall),.3));b(x,h*.62,FRONT+.03,w,.12,.12,1,MT);
   for(let k=0,n=Math.floor(w/3);k<n;k++){const px=x-w/2+w*(k+.5)/n;if(R.c(.45)){b(px,0,FRONT+.04,1.05,2.15,.1,1,tint([.13,.15,.16],.6));b(px+.36,1,FRONT+.12,.05,.16,.06,1,[.3,.3,.3]);b(px,2.32,FRONT+.2,.5,.12,.2,2,m.lamp,3);lamp(px,2.2,FRONT+.5,1.1,m.lamp,.7,3.2);}
     else{b(px,1.0,FRONT+.05,1.7,1.25,.1,2,R.c(.6)?WW:IC,R.r(.05,.32));for(const q of[-.85,0,.85])b(px+q,1,FRONT+.12,.07,1.25,.07,1,BL);b(px,1.6,FRONT+.12,1.7,.05,.07,1,BL);b(px,.92,FRONT+.16,1.9,.09,.24,1,MT);}}
   word(x+R.r(-.2,.2)*w,h+.25,FRONT-.2,.72,c,false);wallThings(x-w/2,x+w/2,h,m);roofline(x,w,h);},
  garage(x,w,m){const h=R.of([4.6,5.4,8.6]);b(x,0,FRONT-5,w,h,10,h>6?0:1,tint(R.of(m.wall),.3),0,0,0,0,5);const n=Math.max(1,Math.round(w/4.6)),cw=w/n;
   for(let k=0;k<n;k++){const px=x-w/2+cw*(k+.5),c=R.of(m.neon),open=R.c(.22),dw=cw-1.1;
    if(open){b(px,0,FRONT+.03,dw,3.05,.06,2,WW,.10);b(px,2.9,FRONT+.05,dw*.7,.06,.1,2,IC,2.4);lamp(px,2.4,FRONT+1,1.6,IC,.8,5);b(px-.7,0,FRONT+.1,.9,1.05,.3,1,[.2,.06,.04]);b(px+.9,0,FRONT+.1,1.2,.85,.3,1,MT);for(let q=0;q<6;q++)b(px-1+.35*q,1.6+.2*(q&1),FRONT+.1,.08,.35,.05,1,[.3,.3,.3]);}
    else{const col=tint(R.of([[.13,.16,.17],[.20,.13,.08],[.15,.15,.16]]),.5);const ds=R();for(let q=0;q<17;q++)b(px,.02+q*.18,FRONT+.06,dw,.165,.1,1,col,0,0,.35,0,0,ds);b(px,.35,FRONT+.13,.4,.06,.05,1,BL);}
    for(const s of[-1,1])b(px+s*(dw/2+.1),0,FRONT+.12,.2,3.2,.26,1,MT);b(px,3.08,FRONT+.2,dw+.4,.32,.42,1,tint(MT,.4));
    if(R.c(.62)){b(px,3.44,FRONT+.36,dw+.2,.05,.05,2,c,2.6);lamp(px,3.3,FRONT+.7,1.1,c,.8,4.4);for(const s of[-1,1])b(px+s*(dw/2+.23),.2,FRONT+.28,.05,3.2,.05,2,c,1.7);}}
   word(x,h>6?5.2:3.75,FRONT+.95,.6,R.of(m.neon),false);for(let y=h>6?3.9:h-.6,q=0;q<2;q++,y+=.4){b(x,y,FRONT+.35,w,.17,.17,1,tint([.19,.14,.10],.5));for(let u=-w/2+1;u<w/2;u+=2.2)b(x+u,y-.04,FRONT+.35,.12,.26,.26,1,MT);}wallThings(x-w/2,x+w/2,h,m);roofline(x,w,h);},
  site(x,w,m){const h=9;b(x,0,FRONT-5.5,w,h,8,1,[.13,.12,.11]);for(let f=0;f<3;f++){b(x,f*2.9,FRONT-1,w,.16,2,1,[.20,.14,.08]);for(let k=0,n=Math.round(w/2);k<=n;k++){c_(x-w/2+w*k/n,f*2.9,FRONT,.09,2.9,.09,1,MT);if(k<n&&f)b(x-w/2+w*(k+.5)/n,f*2.9+1,FRONT,w/n,.06,.06,1,MT);}
    if(R.c(.8)){const tw=R.r(2,4);b(x+R.r(-.3,.3)*w,f*2.9+.3,FRONT+.1,tw,2.4,.05,1,tint([.10,.14,.13],.4),0,.03);}for(let k=0;k<3;k++)if(R.c(.5)){const px=x+R.r(-.45,.45)*w;b(px,f*2.9+2.6,FRONT+.05,.16,.22,.16,2,WW,2.6);lamp(px,f*2.9+2.5,FRONT+.4,1.3,m.lamp,.8,4);}}
   for(let k=0,n=Math.round(w/2.2);k<n;k++){const px=x-w/2+2.2*(k+.5);b(px,0,FRONT+2.2,2.1,1.9,.06,1,tint([.20,.19,.17],.3));if(k%2){b(px,1.95,FRONT+2.25,.18,.22,.18,2,AM,3.2);lamp(px,2.05,FRONT+2.4,1.3,AM,.8,3.6,1);}for(let q=0;q<7;q++)b(px-.9+.3*q,1.45,FRONT+2.24,.15,.3,.02,1,q&1?[.45,.42,.38]:[.42,.07,.03]);}
   word(x,3.2,FRONT+.4,.7,R.of(m.neon),false);},
  stalls(x,w,m){for(let k=0,n=Math.floor(w/4.4);k<n;k++)kiosk(x-w/2+w*(k+.5)/n,FRONT+2.2,m);const h=5.2;b(x,0,FRONT-6,w,h,8,0,R.of(m.wall),1,0,0,0,3);roofline(x,w,h);for(let u=-w/2;u<w/2;u+=.8){const s=(u+w/2)%4/4;b(x+u,3.95-.5*4*s*(1-s),FRONT+4,.09,.12,.09,2,R.of(m.neon),2.6);}lamp(x,3.5,FRONT+4,0,m.lamp,.7,8);},
  gap(x,w,m){ // a side street: walls that run away, lamps, a stair, something glowing at the end
   for(const s of[-1,1]){b(x+s*(w/2+.2),0,FRONT-14,.4,s<0?6.5:5,27,1,tint(R.of(m.wall),.3));for(let k=0;k<4;k++){const z=FRONT-3-6*k;b(x+s*(w/2-.15),2.6,z,.3,.12,.3,2,m.lamp,4);lamp(x+s*(w/2-.4),2.5,z,1.5,m.lamp,.7,k?0:5);b(x+s*(w/2-.25),3+R(),z-2,.55,.6,.9,1,[.22,.22,.21]);}c_(x+s*(w/2-.2),0,FRONT-5,.16,5,.16,1,MT);}
   word(x,2.7,FRONT-9,.62,R.of(m.neon),true);b(x,4.4,FRONT-7,w,.12,.12,1,MT);b(x-.5,4.1,FRONT-4,w,.05,.05,1,BL);crates(x-w/2+.8,FRONT-2);bin(x+w/2-.9,FRONT-1);steam.push(x+.3,0,FRONT-3,2.2,.55,m.lamp[0],m.lamp[1],m.lamp[2]);},
  square(x,w,m){const c=R.of(m.neon);b(x,0,FRONT-26,w,.5,.5,1,MT);for(const s of[-1,1]){c_(x+s*2.4,0,FRONT-1,.22,3.4,.22,1,MT);}screen(x,2.2,FRONT-1,Math.min(7.2,w-2.5),3.3,c);bench(x-w*.3,FRONT+1.5);bench(x+w*.3,FRONT+1.5);plant(x,FRONT+1.8);
   for(let k=-2;k<3;k++){b(x+k*w*.2,0,FRONT-3-Math.abs(k),1.0,1.0,.08,1,MT);}post(x-w*.42,FRONT-3,4.2,m.lamp);post(x+w*.42,FRONT-3,4.2,m.lamp);}};
 const LEN={shop:[6.4,12.8],low:[6,10],garage:[8.6,13.6],site:[9,13],stalls:[9,13.5],gap:[3.6,4.8],square:[11,14]};
 let x=-24,last='';while(x<len+26){const m=at(x+4);let k=R.of(m.kinds);for(let q=0;q<4&&(k===last||k==='gap'&&last==='square');q++)k=R.of(m.kinds);last=k;const w=R.r(...LEN[k]);front[k](x+w/2,w-.12,m);x+=w;}
 // kerb, posts, parked cars, clutter on the far pavement
 for(let X=-24;X<len+26;X+=3){b(X,0,-9.75,2.94,.14,.32,1,tint([.17,.165,.16],.25));}
 for(let X=-21,k=0;X<len+24;X+=R.r(6.5,8.5),k++)post(X,-10.6,3.9,at(X).lamp,k%2?1.2:-1.2);
 for(let X=-20;X<len+22;){const t=R();if(t<.62){car(X+2.4,-8.25,R.c(.8)?1:-1);X+=R.r(5.4,6.6);}else X+=R.r(3,6);}
 for(let X=-22;X<len+22;X+=R.r(2.2,4.2)){const m=at(X),t=R(),z=-11.2-R()*2.2;if(t<.2)bin(X,z);else if(t<.36)vend(X,z-1.2,R.of(m.neon));else if(t<.5)plant(X,z);else if(t<.6)bench(X,z);else if(t<.7)crates(X,z);else if(t<.86)for(let q=0;q<3;q++){c_(X+q*.9,0,-10.15,.15,.9,.15,1,DK);b(X+q*.9,.74,-10.15,.17,.06,.17,1,[.4,.38,.34]);}
   if(R.c(.16))steam.push(X,0,R.r(-9,-6.2),1.9,.5,m.lamp[0],m.lamp[1],m.lamp[2]);}
 // cables over the street with small lamps, and the lamps over the fighters: only their light is in the picture (they hang higher)
 for(let X=-18;X<len+20;X+=R.r(7,12)){const m=at(X),y=4.1+R()*.5,L=R.r(5,8);for(let q=0;q<10;q++){const a=(q+.5)/10,s=4*a*(1-a);b(X+L*a,y-.7*s,-11.5,L/10+.05,.035,.035,1,BL);if(q%3===1){b(X+L*a,y-.7*s-.2,-11.5,.08,.12,.08,2,R.of(m.neon),2.2);}}}
 for(let n=-4,k=0;(n+.5)*step<len+20;n++,k++){const X=(n+.5)*step,m=at(X),c=k%3===1?R.of(m.neon):m.lamp,z=k%2?-3.2:-.9,p=k%3===1?.85:1;lamp(X,3.6,z,0,c,p*1.15,5.2);pools.push({x:X,z,c,p});}
 // near things first: what they hide is then never coloured in
 const f=a=>new Float32Array(a),sort=a=>{const r=[];for(let i=0;i<a.length;i+=16)r.push(a.slice(i,i+16));return r.sort((p,q)=>q[2]+q[6]/2-p[2]-p[6]/2).flat();};return{box:f(sort(box)),cyl:f(cyl),glow:f(glow),steam:f(steam),pools};}
const api={make,PLACE,FRONT};if(typeof module!=='undefined')module.exports=api;else window.STREETBUILD=api;})();
