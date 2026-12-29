// The clean stage of the street on foot: ?shot=1 (with street=new&sky=avenue). Dark neutral masses and MANY SMALL LIGHTS, each with its housing, its own colour (HUES) and a short reach; haze between the depths.
//   It puts its own build(), car() and shaders in the place of avenue-street-world.js and avenue-street-glsl.js; loaded after both, before avenue-street.js. Without shot=1 nothing changes.
// a box is the same 20 numbers as there, but its colour is [value 0..1, share of the warm colour 0..1, number of the light's colour in HUES].
// kinds here: 0 thing, 1 house (p0 = 1: dark panes on a wide grid), 2 lit window (p0 = 1: a shop with depth, 2: the gap under a shutter), 3 sign, 4 lamp, 5 shutter, 6 soft shade under a ledge, 7 kerb stones, 8 boards of a gate, 11 far house (p0 share lit), 12 front of a drinks machine, 13 traffic light. 3 with p3 = 1: a sign that stands out from the wall and is read along the street
(function(){
const Q=new URLSearchParams(location.search);if(Q.get('shot')!=='1'||Q.get('street')!=='new'||Q.get('sky')!=='avenue')return;
const PL0=STREETPLACE,GS=STREETGLSL,{BK,FK,LANE}=PL0,WORDS=PL0.WORDS.map(w=>({'BUILDING SITE':'TELEFON','FOOD MARKET':'OFFEN',OIL:'IMBISS'})[w]||w),HW=-11.4,FP=-8.6;   // the houses stand nearer than in the old street: one reads their doors
// the colours a lamp can have: 0 bulb, 1 old street lamp, 2 cold tube, 3 green tube, 4 red, 5 cyan, 6 blue, 7 pink, 8 green, 9 amber, 10 white, 11 fire. hue() in the shaders is made from this list
const HUES=[[1,.66,.32],[1,.47,.12],[.66,.86,1],[.70,1,.76],[1,.07,.045],[.10,.80,1],[.13,.28,1],[1,.13,.55],[.10,1,.38],[1,.50,.07],[1,.92,.82],[1,.42,.10]];
// one line a stretch: sky light, plain bulb, haze (linear light; all three nearly without colour), words with the colour of their tubes, colours of the shops
const STRETCH=[
 {co:[.30,.40,.62],wa:[1,.70,.42],hz:[0.034,0.043,0.068],w:[['HOTEL',4],['BAR',5]],h:[0,2,3]},
 {co:[.32,.38,.56],wa:[1,.70,.42],hz:[0.037,0.041,0.061],w:[['GARAGE',9]],h:[2,0,3]},
 {co:[.34,.36,.60],wa:[1,.70,.46],hz:[0.044,0.039,0.068],w:[['KINO',7],['RADIO',6]],h:[0,2,7]},
 {co:[.36,.38,.52],wa:[1,.68,.38],hz:[0.048,0.043,0.058],w:[['NUDELN',4]],h:[0,3,1]},
 {co:[.28,.42,.56],wa:[1,.74,.48],hz:[0.031,0.048,0.061],w:[['APOTHEKE',8]],h:[2,0,3]},
 {co:[.28,.38,.60],wa:[1,.74,.48],hz:[0.031,0.041,0.068],w:[['STATION',6],['GLEIS 4',10]],h:[2,3,0]}];
const mix=(a,b,k)=>a+(b-a)*k,mx=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),clamp=(v,a,b)=>v<a?a:v>b?b:v;
let PP=[0],FIRE=null,BARL=2,HEADS=[],HALO=[];
const at=x=>{let i=0;PP.forEach((p,k)=>{if(x>=p)i=k;});const a=STRETCH[i],b=STRETCH[Math.min(i+1,5)],n=PP[i+1],k=n===undefined?0:clamp((x-n+4)/4,0,1),q=1+2.4*k*(1-k),m=(u,v)=>{const c=mx(u,v,k),l=(c[0]+c[1]+c[2])/3;return c.map(w=>Math.max(0,l+(w-l)*q));};return{co:m(a.co,b.co),wa:m(a.wa,b.wa),hz:m(a.hz,b.hz)};};   // on the way from one pair to the next it never turns grey
// called once a picture: all light, haze and signs take their two colours from here; the fire is drawn here too
function light(U,cx,spr){const c=at(cx);U.CO=c.co;U.WA=c.wa;U.HZ=c.hz;U.TINT=c.co.map(v=>v*.8+.06);U.AM=c.co.map(v=>v*.085+.012);U.KC=c.co.map((v,i)=>mix(v*.75+.25,c.wa[i]*.8+.2,.26)*2.0);
 for(const[x,y,z,h]of HEADS)if(x>cx-9&&x<cx+60){const w=HUES[h];spr([x,y,z],0,.26,w.map(v=>v*1.5+.25),0);spr([x,y,z],0,1.3,w.map(v=>v*.10),0);spr([x,y-.05,z],[x,.3,z],1.7,w.map(v=>v*.055),3);}   // hot core, halo, a cone in the wet air
 for(const[x,y,z,h,w]of HALO)if(x>cx-6&&x<cx+75)spr([x,y,z],0,w,HUES[h].map(v=>v*.075),0);   // wet air round signs and signals
 if(FIRE&&Math.abs(FIRE.x-cx)<40){const T=U.T,f=FIRE,fr=x=>x-Math.floor(x);
  // one marched volume of flame and smoke (sprite 6), a small one in the cabin; the lamp of the fire flickers with it
  const fl=.80+.13*Math.sin(T*9.1)+.10*Math.sin(T*14.7+1)+.07*Math.sin(T*23+2);   // the lamp itself flickers in street-real-glsl.js
  const vol=(x,y,z,k)=>spr([x,y-.35*k,z],[x+1.0*k,y+6.8*k,z],3.7*k,[x,y,z],6,k);vol(f.x,f.y-.18,f.z,1);vol(f.x-1.75,f.y-.32,f.z+.35,.34);
  for(let i=0;i<46;i++){const h=fr(i*.618),u=fr(T*(.22+.25*h)+i*.377),w=T*(1.7+h)+i*2.4,at=u=>[f.x+(fr(i*.53)-.5)*1.3+u*u*(1.4+1.6*h)+(.10+.35*u)*Math.sin(w+u*7),f.y+.35+u*(2.6+3.0*h),f.z+.55*(fr(i*.77)-.4)+(.08+.5*u)*Math.cos(w*.8+u*6)],a=at(u),b=at(u+.012),k=Math.pow(1-u,1.4)*(.55+.45*Math.sin(T*17+i*5));spr(a,b,.005+.007*h,[9*k,2.6*k,.35*k],1);}
  spr([f.x,f.y+.9,f.z+.3],0,3.4,[.07,.023,.004].map(v=>v*fl),0);}}
function build(s,o){let sd=77;const r=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;let v=sd;v^=v>>>15;v=Math.imul(v,0x2c1b3c6d);v^=v>>>12;return(v>>>0)/4294967296;},R=(a,b)=>a+(b-a)*r();
 HEADS=[];HALO=[];let HU=0;const out=[],lamps=[],cars=[],P=o.places.map(v=>v/s),L=o.len/s,G=[],E=i=>i<5?P[i+1]:L+26;PP=P;
 const b=(x,y,z,k,sx,sy,sz,v,w=0,g=0,p=[0,0,0,0],ty=0,ro=.7,tl=0)=>out.push(x,y+sy/2,z,k,sx,sy,sz,r(),v,w,HU,g,p[0],p[1]||0,p[2]||0,p[3]||0,ty,tl,ro,0);
 const lamp=(x,y,z,h,p)=>lamps.push({x,y,z,c:HUES[h],p}),lit=(h,f)=>{const o=HU;HU=h;f();HU=o;};   // lit(colour, fn): the boxes fn makes shine in that colour
 const sign=(x,y,z,w,up,hu)=>lit(hu,()=>{const n=w.length,h=.5,wd=up?h+.12:h*.66*n+.4,ht=up?n*h*.92+.2:h+.1;z-=.2;b(x,y,z,3,wd,ht,.14,.03,1,3.2,[WORDS.indexOf(w),up?1:0,n,0]);b(x,y+ht*.5,z-.35,0,up?.06:wd*.7,.06,.6,.05);lamp(x,y+ht/2,z+.6,hu,9);});
 const blade=(x,y,z,w,hu)=>lit(hu,()=>{const n=w.length,ht=n*.50+.24;b(x,y,z+.72,3,.16,ht,.78,.03,1,3.2,[WORDS.indexOf(w),1,n,1]);for(const q of[.2,.8])b(x,y+ht*q,z+.17,0,.06,.06,.36,.05);lamp(x-.7,y+ht*.45,z+1.0,hu,13);HALO.push([x-.2,y+ht*.5,z+.75,hu,1.1+ht*.7]);});
 const post=(x,z,d,h)=>{cars.push({x,z,yaw:d>0?0:Math.PI,k:5,c:HUES[h]});HEADS.push([x,4.86,z+d*1.33,h]);lamp(x,4.7,z+d*1.4,h,46);};
 // one house: a calm mass with a BUILT ground floor, one of four, seen from the lane: each part stands before the next (wall, frame, sill), so every edge has its light side and its shade
 const D=.045,ledge=(x,y,z,w,v,d=.5,h=.16)=>{b(x,y,z+d/2-.02,0,w,h,d,v*1.5);b(x,y-.55,z+.015,6,w,.55,.05,v);};
 const pane=(x,y,z,w,h,hu)=>{lit(hu,()=>b(x,y,z+.03,2,w,h,.06,1,1,1.15));b(x,y,z+.09,0,.07,h,.06,.03);b(x,y+h*.66,z+.09,0,w,.06,.06,.03);for(const q of[-1,1])b(x+q*(w/2+.10),y-.1,z+.14,0,.20,h+.2,.42,.34);b(x,y+h,z+.16,0,w+.4,.22,.46,.36);b(x,y-.22,z+.2,0,w+.5,.20,.56,.46);lamp(x,y+h/2,z+1,hu,6);};
 // a ladder up the front: two landings with rails, a stair between them, the last piece hangs over the pavement
 const flight=(x,z,d)=>{const w=3.5;for(const y of[4.35,8.05]){b(x,y,z+.5,0,w,.09,1.0,D);for(const h of[.5,.98])b(x,y+h,z+.96,0,w,.05,.05,D);for(let i=0;i<=4;i++)b(x+(i/4-.5)*(w-.06),y+.08,z+.96,0,.05,.92,.05,D);for(const q of[-1,1]){b(x+q*(w/2-.03),y+.95,z+.5,0,.05,.05,.95,D);b(x+q*1.1,y-.42,z+.3,0,.07,.07,.85,D,0,0,undefined,0,.7,-.75);}}
  const H=3.7,B=2.3,l=Math.hypot(H,B),an=Math.atan2(H,B)*d;for(const q of[.28,.74])b(x,4.42+H/2-.07,z+q,0,.05,.14,l,D,0,0,undefined,Math.PI/2,.7,an);for(let i=1;i<9;i++)b(x-d*(i/9-.5)*B,4.42+H*i/9,z+.51,0,.24,.04,.46,D);
  const lx=x+d*(w/2-.35);for(const q of[-1,1])b(lx+q*.2,2.35,z+.8,0,.05,2.1,.05,D);for(let i=0;i<6;i++)b(lx,2.45+i*.34,z+.8,0,.4,.04,.04,D);};
 const hang=(k,x,z,y=0)=>cars.push({x,z,yaw:0,k,c:0,r:24,y});
 const pipe=(x,z,h,v)=>{b(x,.35,z+.14,0,.17,h,.17,v);b(x,.1,z+.24,0,.19,.3,.36,v);for(let y=1.6;y<h;y+=2.6)b(x,y,z+.12,0,.3,.09,.26,v*.6);};
 // a door in its frame: two steps, dark leaf with a small lit pane, light over it on a bracket
 const door=(x,z,v,on,hu)=>{b(x,0,z+.45,0,1.9,.16,.9,v*1.35);b(x,.16,z+.3,0,1.6,.15,.6,v*1.5);b(x,.31,z+.04,0,1.1,2.25,.06,.10);b(x,.31,z+.08,0,.05,2.25,.06,.02);for(const q of[-1,1])b(x+q*.68,.16,z+.17,0,.26,2.75,.40,v*1.25);lit(hu,()=>b(x,2.62,z+.03,on?2:0,1.1,.34,.06,on?1:.05,on?1:0,on?1.1:0));b(x,2.96,z+.3,0,1.9,.18,.66,v*1.45);b(x,1.0,z+.09,0,1.0,.05,.06,.3);
  b(x,3.42,z+.22,0,.06,.06,.44,D);b(x,3.30,z+.42,0,.34,.12,.30,D);lit(hu,()=>b(x,3.25,z+.42,4,.24,.05,.22,1,1,8));lamp(x,2.9,z+.9,hu,15);};
  // things that shine by themselves: a drinks machine at the wall, a telephone box at the kerb, a traffic light beside the lane with a second head over the road
 const drinks=(x,z)=>{b(x,0,z+.42,0,.98,1.90,.80,.16);lit(2,()=>b(x,.20,z+.83,12,.88,1.60,.03,1,1,1.5));b(x,1.90,z+.42,0,1.04,.06,.88,.10);lamp(x,1.2,z+1.5,2,17);};
 const phone=(x,z)=>{for(const e of[-1,1])for(const q of[-1,1])b(x+e*.46,0,z+q*.46,0,.07,2.25,.07,.10);for(const y of[.12,.80,1.5])for(const e of[-1,1]){b(x+e*.46,y,z,0,.035,.05,.86,.10);if(e<0)b(x,y,z-.46,0,.86,.05,.035,.10);}b(x,0,z,0,1.0,.10,1.0,.14);b(x,2.25,z,0,1.06,.34,1.06,.08);lit(3,()=>{b(x,2.18,z,4,.60,.05,.60,1,1,9);b(x-.55,2.27,z,3,.04,.28,.98,.03,1,2.4,[WORDS.indexOf('TELEFON'),0,7,1]);b(x,2.27,z+.55,3,.98,.28,.04,.03,1,2.4,[WORDS.indexOf('TELEFON'),0,7]);});b(x+.05,1.05,z-.36,0,.34,.52,.16,.05);b(x+.05,1.30,z-.27,0,.20,.10,.03,.7);b(x-.09,1.12,z-.26,0,.05,.24,.06,.02);lamp(x,1.9,z+.1,3,15);};
 const signal=x=>{const z=BK-.42,head=(z,y,h)=>{b(x-.02,y,z,0,.24,.96,.34,.035);b(x+.04,y-.08,z,0,.03,1.12,.52,.02);lit(h,()=>b(x-.15,y+.02,z,13,.03,.92,.30,.02,1,1.6));for(let i=0;i<3;i++)b(x-.24,y+.27+i*.30,z,0,.20,.02,.24,.03);lamp(x-.75,y+(h===4?.78:.18),z,h,10);HALO.push([x-.3,y+.78,z,h,1.0]);};b(x,0,z,0,.13,4.7,.13,.12);b(x,0,z,0,.26,.7,.24,.10);b(x,4.55,z-1.7,0,.09,.09,3.5,.12);head(z,2.55,4);head(z-3.2,3.75,4);};
 const NEON=[['OFFEN',5],['24H',8],['BAR',7],['KAFFEE',9],['MUSIK',7],['IMBISS',4],['TAXI',9],['TEE',8],['FOTO',5],['TICKETS',6],['PFAND',10]];
 const house=(x0,x1,i,n)=>{const w=x1-x0,H_=STRETCH[i].h,sh=H_[n%3],dh=[3,0,2,0][(n+i)%4],x=(x0+x1)/2,set=[.25,.9,.4,.7][n%4],h=[17,25,14,30][(n*3+i)%4]+R(-1,2),z=HW-set,v=[.40,.24,.33,.20][(n+i)%4],t=n%4,GF=3.75;
  b(x,0,z-5,1,w-.05,h,10,v,0,0,[1]);b(x,h,z-4.7,0,w+.25,.55,10.2,v*1.2);
  ledge(x,GF,z,w-.1,v,.34,.26);for(const q of[-1,1])b(x+q*(w/2-.32),0,z+.10,0,.58,GF,.34,v*1.2);
  const k0=Math.floor(-w/2/3.3),wins=[];for(let k=k0;k<=-k0;k++){const c=(k+.5)*3.3;if(Math.abs(c)<w/2-1.0)wins.push(x+c);}   // the panes the wall's own drawing has on the first floor get a real sill and a real hood
  for(const c of wins){b(c,5.25,z+.12,0,1.75,.15,.34,v*1.5);b(c,7.52,z+.12,0,1.7,.18,.34,v*1.3);}
  if(wins.length>1&&n%3)hang(10,wins[n%(wins.length-1)]+1.65,z,5.35);if(n%2)pane(x+w*.2,8.7,z,1.7,2.2,H_[(n+1)%3]);{const[u,h]=NEON[(n*3+i*2)%NEON.length];blade(x0+(t===2?.9:.55),GF+.75+[0,1.7,.5,3.1][(n*5+i)%4],z,u,h);}
  if(t===0){   // a shop: low wall, sill, wide glass, heavy board over it, the ribs of an awning without cloth, its door
   const W2=Math.min(5,w*.46),q=x-w*.13;b(q,0,z+.26,0,W2+.3,.72,.52,v*.7);b(q,.72,z+.34,0,W2+.5,.13,.74,v*1.7);lit(sh,()=>b(q,.85,z+.03,2,W2,2.15,.06,1,1,1.0,[1]));for(const e of[-1/3,0,1/3])if(e)b(q+e*W2,.85,z+.10,0,.09,2.15,.12,.03);b(q,2.42,z+.10,0,W2,.08,.12,.03);
   for(const e of[-1,1])b(q+e*(W2/2+.22),0,z+.30,0,.44,3.1,.60,v*1.15);b(q,3.0,z+.34,0,W2+1.0,.62,.70,.09);b(q,3.62,z+.36,0,W2+1.1,.10,.80,v*1.5);
   for(let e=0;e<5;e++)b(q+(e/4-.5)*(W2+.7),2.80,z+.62,0,.05,.05,1.35,.03,0,0,undefined,0,.7,.42);b(q,2.53,z+1.23,0,W2+.75,.06,.06,.03);
   for(const e of[-1,1])lamp(q+e*W2*.28,1.5,z+1.2,sh,19);door(x+w*.30,z,v,0,dh);hang(9,x+w*.145,z);hang(7,x0+1.5,z+.95);}
  else if(t===1){   // a workshop: the shutter hangs half open, the light runs out under it over the pavement
   const W2=Math.min(4.6,w*.44),q=x+w*.12;lit(sh,()=>b(q,.02,z+.03,2,W2,1.45,.06,1,1,1.25,[2]));b(q,1.42,z+.12,5,W2,1.75,.10,.42);b(q,1.34,z+.16,0,W2,.12,.16,.55);b(q,3.05,z+.30,0,W2+.9,.62,.66,v*1.3);b(q,2.6,z+.19,6,W2,.45,.04,.42);
   for(const e of[-1,1]){b(q+e*(W2/2+.20),0,z+.24,0,.40,3.05,.50,v*1.35);b(q+e*(W2/2+.02),0,z+.20,0,.08,3.05,.18,.03);}b(q,0,z+.55,0,W2+.1,.06,1.0,v*1.2);
   for(const e of[-1,0,1])lamp(q+e*W2*.3,.75,z+1.25,sh,14);door(x-w*.31,z,v,1,dh);drinks(x+w*.41,z);hang(9,x-w*.20,z);}
  else if(t===2){   // a house door under the iron ladder, a small barred window with light
   door(x-w*.20,z,v,1,dh);phone(x+w*.04,-9.35);const q=x+w*.13;lit(sh,()=>b(q,1.15,z+.03,2,1.7,1.35,.06,1,1,1.1));for(let e=-3;e<4;e++)b(q+e*.25,1.05,z+.22,0,.04,1.55,.04,.03);b(q,1.0,z+.22,0,1.95,.13,.46,v*1.7);b(q,2.52,z+.18,0,2.05,.24,.40,v*1.4);for(const e of[-1,1])b(q+e*.95,1.13,z+.13,0,.18,1.4,.28,v*1.2);lamp(q,1.7,z+1.1,sh,10);
   flight(x+w*.12,z,1);hang(9,x-w*.085,z);hang(7,x+w*.36,z+.9);}
  else{   // a gate of two leaves in a thick portal
   const q=x-w*.10;for(const e of[-1,1]){b(q+e*1.03,.05,z+.06,8,2.0,2.95,.10,.17);b(q+e*2.35,0,z+.32,0,.62,3.35,.70,v*1.45);b(q+e*2.35,0,z+.42,0,.80,.5,.90,v*1.1);b(q+e*.22,1.1,z+.15,0,.05,.5,.08,.5);}b(q,3.0,z+.32,0,5.4,.5,.80,v*1.55);b(q,2.45,z+.13,6,4.1,.55,.03,.17);b(q,0,z+.6,0,4.2,.06,1.1,v*1.3);
   b(q,3.62,z+.62,0,.5,.14,.40,D);lit(dh,()=>b(q,3.57,z+.62,4,.38,.05,.30,1,1,8));lamp(q,3.1,z+1.0,dh,22);hang(9,x+w*.20,z);lit(sh,()=>b(x+w*.38,1.2,z+.03,2,1.0,1.0,.06,1,1,.8));if(n%3!==1)drinks(x+w*.12,z);b(x+w*.38,1.06,z+.14,0,1.3,.14,.36,v*1.7);b(x+w*.38,2.2,z+.12,0,1.3,.16,.32,v*1.4);if(n%8===7)flight(x+w*.22,z,-1);}};
 let N=0;const row=(a,e,i)=>{const w=e-a;if(w<2)return;const n=Math.max(1,Math.round(w/11.5));for(let k=0;k<n;k++)house(a+w*k/n,a+w*(k+1)/n,i,N++);};
 // a side street: three depths of plain outlines, paler with the distance, and one strong light at its end
 const gap=(x,w)=>{[[-19,14],[-36,19],[-58,27]].forEach(([z,h],k)=>{for(const q of[-1,1])b(x+q*(w/2+4+(k===1?-.5:.2)),0,z-7,11,8,h+R(0,6),14+k*4,.34-.05*k,0,0,[.05,k]);});b(x-5,0,-96,11,22,40,8,.22,0,0,[.10,5]);lit(2,()=>b(x+.5,1.0,-88,4,5.5,3.6,.2,1,1,3));lamp(x+2.4,3.6,-16,1,46);lamp(x-2,4,-30,2,50);lamp(x,5,-60,2,60);lit(1,()=>b(x+2.6,3.6,-16,4,.2,.05,.5,1,1,8));blade(x-w/2+.2,4.2,-14.5,'BAR',7);signal(x-w/2-3.2);cars.push({x:x-1.6,z:HW-9,k:0,c:0,side:1});};
 row(-34,P[0],0);
 P.forEach((x0,i)=>{const x1=E(i),gw=i===4?11:7.4,gx=x0+(x1-x0)*(i===0?.60:i===2?.42:.55),K=STRETCH[i];G.push([gx,gw]);gap(gx,gw);row(x0,gx-gw/2,i);row(gx+gw/2,x1,i);
  sign(gx-gw/2-1.1,5.2,HW+.75,K.w[0][0],K.w[0][0].length<7,K.w[0][1]);if(K.w[1])sign(gx+gw/2+3.4,3.2,HW+.35,K.w[1][0],false,K.w[1][1]);blade(gx+gw/2+.8,6.6,HW+.2,...K.w[0]);
  for(const q of[.22,.80]){const x=x0+(x1-x0)*q;if(Math.abs(x-gx)>gw/2)post(x,FP-.45,1,q<.5?[10,1,2][i%3]:2);}});
 row(L+26,L+66,5);
 // the near side of the street: dark outlines far behind the camera's back, so that the street has two sides in the depth
 for(let x=-30,i=0;x<L+60;i++){const w=R(11,17);b(x+w/2,0,16+(i%3)*1.2,11,w,R(11,22),12,.13,0,0,[.22,i]);x+=w+(i%3===1?6:.4);}
 for(let x=-22;x<L+34;x+=6)for(const[z,v]of[[BK-.15,.62],[FP-.15,.5],[FK+.15,.5]])b(x+3,-.14,z,7,5.97,.16,.30,v);
 for(let x=-22;x<L+34;x+=6)for(const z of[BK-.42,FK+.40])cars.push({x:x+3,z,yaw:x%4?0:Math.PI,k:8,c:0,r:12});
 // black shapes that pass at the edge of the picture: a post, then a low railing
 for(let x=6,i=0;x<o.goal/s;x+=13,i++){cars.push({x,z:3.75,yaw:Math.PI,k:5,c:0});{const h=[10,2,10][i%3];cars[cars.length-1].c=HUES[h];HEADS.push([x,4.86,2.42,h]);lamp(x,4.3,2.5,h,24);}   // these lamps own the light on the lane: a cone, a pool
  if(i%3!==2){for(let q=1;q<6;q++)b(x+q*2.1,0,3.75,0,.06,.92,.06,.015);b(x+6.4,.90,3.75,0,11.2,.07,.09,.03);b(x+6.4,.46,3.75,0,11.2,.045,.05,.015);}else cars.push({x:x+6,z:5.3,yaw:0,k:i%2?2:0,c:0,park:1});}
 // the first fight has its lamp: a burning car at the kerb
 {const x=P[0]+14.4;FIRE={x:x+1.25,y:.98,z:-4.72,lx:x+1.2};cars.push({x,z:-4.40,yaw:.24,k:3,c:0,park:1});lamp(x+1.2,1.7,-3.5,11,95);lamp(x+1.2,2.4,-8,11,50);}
 // what one has to jump: same place and size as ever (avenue-street-world.js), striped warm and pale
 const BAR=BARL=o.lean/s;for(const q of o.bars){const x=q/s,X=z=>x-(((z+LANE)/(2*LANE))-.5)*BAR,an=Math.atan2(BAR,2*LANE);cars.push({x,z:0,yaw:-an,k:4,c:0});for(const z of[-LANE-.35,LANE+.35]){lamp(X(z)-.35,1.0,z,9,7);}}
 // the goal: the gatehouse with a lit frame; its door is moved by avenue-street.js
 {const x=o.goal/s,z=-2.62;for(const q of[-1,1]){b(x+q*1.55,0,z,0,1.15,3.3,1.15,.55);b(x+q*1.02,0,z+.60,4,.07,2.55,.05,1,1,5);b(x+q*2.05,0,z+.35,0,.5,1.0,1.9,.45);lamp(x+q*1.05,1.7,z+1.2,10,8);}b(x,2.55,z,0,2.0,.75,1.15,.55);b(x,3.3,z,0,4.7,.22,1.7,.7);b(x,2.52,z+.60,4,2.1,.07,.05,1,1,5);sign(x,2.68,z+.72,'STATION',0,6);b(x,0,z-.52,0,1.95,2.55,.06,.8,1);b(x,0,z+.62,0,2.0,.05,.4,.7);}
 // the places of the fights (parts/street/fights.js): all stand on the kerb beside the lane, near enough for a phone. Boxes with 70 + number of the fight as fourth number go when that fight breaks them
 if(o.fg){const g=o.fg,ZF=-2.72,zc=ZF-.85;
  for(const n in g.BOOTH){const q=g.BOOTH[n],x=q.x/s,w=q.len,T=70+ +n,hu=q.glass?0:3,E=x-w/2;
   b(x,0,zc,0,w,.12,1.7,.30);b(x,.12,zc-.82,0,w,2.43,.08,.22);b(x,2.55,zc,0,w+.36,.18,2.05,.20);b(x,2.73,zc,0,w+.1,.10,1.8,.34);for(const e of[-1,1])for(const d of[-1,1])b(x+e*(w/2-.07),.1,zc+d*.78,0,.16,2.45,.16,.42);
   lit(hu,()=>{b(x,.55,zc-.76,2,w-.3,1.75,.05,1,1,q.glass?1:.5,[q.glass?1:2]);b(x,2.42,zc+.2,4,w*.6,.06,.12,1,1,7);b(x,2.60,ZF+.19,4,w+.2,.06,.05,1,1,4);b(E-.20,2.60,zc,4,.05,.06,1.8,1,1,4);
    if(q.glass){b(x,.55,ZF,2,w-.3,1.9,.05,1,1,1.2,[1,0,0,T]);b(E,.55,zc,2,.05,1.9,1.4,1,1,.8,[0,0,0,T]);}else{b(x,.02,ZF-.03,2,w-.3,.5,.05,1,1,1.3,[2,0,0,T]);b(E,.7,zc,2,.05,.7,.8,1,1,.7);}});
   if(q.glass){b(x,.1,ZF+.02,0,w-.3,.45,.12,.5,0,0,[0,0,0,T]);for(let i=1;i<4;i++)b(x+(i/4-.5)*w,.5,ZF+.05,0,.06,1.95,.07,.03,0,0,[0,0,0,T]);b(E,.1,zc,0,.10,.45,1.5,.5);for(let i=0;i<5;i++)b(x+(i/5-.4)*w,.12,zc-.4,0,.42,.7+.2*(i%2),.35,.35);}   // a kiosk: papers and boxes behind glass
   else{b(x,.42,ZF+.02,5,w-.3,2.1,.10,.42,0,0,[0,0,0,T]);b(E,.12,zc,0,.10,.58,1.5,.30);b(E,1.4,zc,0,.10,1.15,1.5,.30);for(const d of[-1,1])b(E,.7,zc+d*.58,0,.10,.7,.36,.30);b(x+.3,.12,zc-.3,0,1.1,.8,.7,.16);}   // a garage: the shutter is a hand's width up, light runs out under it
   lamp(x-w*.3,1.6,ZF+1.0,hu,26);lamp(E-.7,1.5,zc+.3,hu,16);blade(x+w/2-.1,2.95,zc+.1,q.glass?'KAFFEE':'GARAGE',hu);}
  cars.push({x:g.VAN.x/s,z:-1.36,yaw:0,k:2,c:6,park:1,lane:1});lamp(g.VAN.x/s-3.2,2.6,-2.4,1,20);
  {const q=g.BOX,x=q.x/s,z=-2.65;b(x,.10,z,0,q.len,q.h-.14,1.62,.26,.5);b(x,q.h-.08,z,0,q.len+.06,.08,1.74,.40,.5);b(x,.04,z,0,q.len+.06,.12,1.74,.40,.5);for(let i=0;i<=14;i++)b(x+(i/14-.5)*(q.len-.1),.14,z,0,.13,q.h-.24,1.72,.32,.5);for(const d of[-1,1]){b(x-q.len/2-.02,.14,z+d*.80,0,.12,q.h-.2,.14,.45,.5);b(x-q.len/2-.05,.2,z+d*.22,0,.05,q.h-.4,.05,.55);}
   const px=x+q.len/2-.3;b(px,q.h,z-.6,0,.07,1.9,.07,.12);b(px-.12,q.h+1.7,z-.5,0,.30,.26,.42,.05);lit(9,()=>b(px-.29,q.h+1.72,z-.5,4,.04,.20,.34,1,1,9));lamp(px-1.2,q.h+1.4,z+.3,9,34);HALO.push([px-.3,q.h+1.8,z-.5,9,1.2]);   // a site lamp behind him: he stands as a black shape before it
   for(let i=0;i<4;i++)b(x-q.len/2-.9-(i%2)*.15,i*.13,z+.1,0,.9,.12,1.3-.1*i,.30,.7);}
  {const q=g.STAIR,x=q.x/s,z=-2.62,W3=1.55,n=8,L0=x+q.run,L1=x+q.len;for(let i=0;i<n;i++){const h=q.h*(i+1)/n;b(x+(i+.5)*q.run/n,0,z,0,q.run/n+.02,h,W3,.40+.05*(i%2));b(x+(i+.03)*q.run/n,h-.03,z,0,.05,.05,W3+.03,.85);}   // pale edge on every step
   b((L0+L1)/2,0,z,0,L1-L0,q.h,W3,.36);b((L0+L1)/2,q.h-.08,z,0,L1-L0+.04,.08,W3+.1,.62);for(let i=0;i<=5;i++){const X=x+i*q.len/5,y=q.h*clamp((X-x)/q.run,0,1);b(X,y,z-.70,0,.06,1.0,.06,.12);}b((L0+L1)/2,q.h+.96,z-.70,0,L1-L0,.07,.07,.5);
   const an=Math.atan2(q.h,q.run);b(x+q.run/2,q.h/2+.96,z-.70,0,.07,.07,Math.hypot(q.h,q.run),.5,0,0,undefined,Math.PI/2,.7,-an);
   for(const d of[-1,1])b(L1+.1,0,z+d*.85,0,.5,4.1,.32,.50);b(L1+.1,3.75,z,0,.5,.5,2.0,.55);lit(6,()=>b(L1+.2,q.h,z,4,.04,2.3,1.35,1,.2,.03));lit(6,()=>b(L1-.17,3.72,z,4,.04,.07,1.7,1,1,6));lamp(L1-1.9,2.9,z+1.0,2,22);/* a dark doorway, the lamp before him: a lit man against black */blade(L1-.2,4.3,z-.6,'GLEIS 4',6);}
  g.STALLS.forEach((v,i)=>{const x=v/s,z=-2.95,h=[0,3,1][i%3];for(const e of[-1,1])for(const d of[-.55,.6])b(x+e*1.25,0,z+d,0,.07,2.35,.07,.14);b(x,0,z+.05,0,2.4,.82,.9,.30,.8);b(x,.82,z+.05,0,2.55,.06,1.05,.5,.8);for(let k=0;k<5;k++)b(x+(k-2)*.48,.88,z+.05,0,.42,.16+.10*((k+i)%3),.8,[.55,.35,.7][(k+i)%3],1);for(let k=0;k<7;k++)b(x+(k-3)*.38,2.32,z+.10,0,.375,.05,1.7,k%2?.75:.22,k%2?.3:.9,0,undefined,0,.7,.20);lit(h,()=>b(x-.3,1.95,z+.2,4,.16,.18,.16,1,1,9));lamp(x-.3,1.8,z+.8,h,24);b(x-1.55,0,z+.5,0,.5,.42,.5,.35,.8);b(x-1.5,.42,z+.45,0,.42,.36,.44,.42,.8);});
  cars.push({x:g.SIREN/s,z:-4.0,yaw:.30,k:0,c:0,siren:1,park:1});}
 for(let i=0;i<out.length;i++)if(!isFinite(out[i]))throw Error('street set: a box without a place ('+Math.floor(i/20)+')');
 return{box:new Float32Array(out),n:out.length/20,lamps,cars,gaps:G,P,L,words:WORDS,own:1,now:[],steam:.14,lanes:[[-7.3,-6.2,15,2]],rain:2};}   // lanes: z, speed, distance, seed; the near lane is free, there stands the burning car
/* ---------- a car: two smooth skins (body, cabin), round wheels, lamps. Point: pos nrm | part as in avenue-street-world.js ---------- */
function car(k){const o=[],van=k===2,UP=.14,V=(p,n,m)=>o.push(p[0],p[1]+UP,p[2],n[0],n[1],n[2],m),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},sp=(a,e)=>{const c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.pow(Math.abs(c),2/e),Math.sign(s)*Math.pow(Math.abs(s),2/e)];};
 // a skin f(u, v) as a grid; normals from its own slope, so it is smooth everywhere
 const skin=(f,nu,nv,part,us)=>{const nr=(u,v)=>{const e=.004,a=f(u+e,v),b=f(u-e,v),c=f(u,v+e),d=f(u,v-e),p=a.map((q,i)=>q-b[i]),q=c.map((w,i)=>w-d[i]),m=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=Math.hypot(...m)||1,z=f(u,v),out=m[0]*z[0]*.3+m[1]*(z[1]-.7)+m[2]*z[2]<0?-1:1;return m.map(w=>w/l*out);};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=[us?us[i]:i/nu,us?us[i+1]:(i+1)/nu],v=[j/nv,(j+1)/nv];for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])V(f(u[a],v[b]),nr(clamp(u[a],.004,.996),v[b]),part(i,j));}};
 const top=van?x=>mix(1.05,2.08,1-ss(1.05,1.95,x))-.10*ss(-1.9,-2.35,x):x=>.90+.05*ss(.4,-1.6,x)-.12*ss(1.1,2.3,x),HL=van?2.42:2.30,W2=van?.96:.91;
 skin((u,v)=>{const t=u*2-1,e=Math.pow(Math.max(1-Math.pow(Math.abs(t),van?9:7),0),.16),x=t*HL,[c,s]=sp(v*2*Math.PI,4.6),y1=top(x),y0=.24+.10*ss(1.5,2.3,Math.abs(x)),ym=(y0+y1)/2,h=(y1-y0)/2;return[x,ym+s*h*(.55+.45*e),c*W2*(.72+.28*e)*(1-.07*Math.max(s,0)*(van?1:.4))];},26,24,()=>0);
 for(const q of[-1,1]){const n=16,x=q*(HL-.012);for(let i=0;i<n;i++){const y1=top(q*HL),ym=(.34+y1)/2,h=(y1-.34)/2*.55,g=a=>{const[c,s]=sp(a,4.6);return[x,ym+s*h,c*W2*.72];};V([x,ym,0],[q,0,0],0);V(g(i/n*6.2832),[q,0,0],0);V(g((i+1)/n*6.2832),[q,0,0],0);}}
 if(!van){const f=(h,v)=>{const a=v*2*Math.PI,[c,s]=sp(a,5),k=Math.min(h/.7,1),rf=Math.max((h-.7)/.3,0),y=.88+.52*Math.sin(k*1.5708*.86)/Math.sin(1.5708*.86)+.045*Math.sin(rf*1.5708),x0=mix(-1.72,-1.02,k),x1=mix(1.12,.30,k),w=mix(.83,.62,k),z=1-rf*.985;return[(x0+x1)/2+c*(x1-x0)/2*z,y,s*w*z];};skin(f,6,24,i=>i===1||i===2?1:0,[0,.10,.36,.62,.70,.86,1]);}
 const B=(x,y,z,a,b,c,m)=>{for(const[N,u,v]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])V([x+a*(N[0]+u[0]*i+v[0]*j),y+b*(N[1]+u[1]*i+v[1]*j),z+c*(N[2]+u[2]*i+v[2]*j)],N,m);};
 for(const x of[-1.42,1.40])for(const s of[-1,1]){const n=20,ry=.33,z1=s*(W2+.005),z0=s*(W2-.24),p=(a,q,z)=>[x+Math.cos(a)*q,ry+Math.sin(a)*q,z];for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[Math.cos(a),Math.sin(a),0],C=[Math.cos(b),Math.sin(b),0];for(const[q,m]of[[p(a,ry,z0),A],[p(b,ry,z0),C],[p(b,ry,z1),C],[p(a,ry,z0),A],[p(b,ry,z1),C],[p(a,ry,z1),A]])V(q,m,2);for(const q of[p(a,ry,z1),p(b,ry,z1),[x,ry,z1]])V(q,[0,0,s],2);for(const q of[p(a,.21,z1+s*.012),p(b,.21,z1+s*.012),[x,ry,z1+s*.02]])V(q,[0,0,s],7);}}
 for(const s of[-1,1]){B(HL-.04,.66,s*.58,.05,.055,.17,4);B(-HL+.035,.76,s*.60,.05,.035,.19,3);B(van?1.35:.98,van?1.25:.98,s*(W2+.05),.07,.055,.06,6);}if(k===1)B(-.35,1.50,0,.12,.07,.28,5);
 return new Float32Array(o);}
/* ---------- shaders: the old light, shadow and lamps, a painted surface ---------- */
const cut=(t,a,e)=>{const i=t.indexOf(a),j=e?t.indexOf(e,i):t.length;if(i<0||j<0)throw Error('street set: text of avenue-street-glsl.js has changed: '+a);return t.slice(i,j);},head=(t,a)=>t.slice(0,t.length-cut(t,a).length),sub=(t,a,b)=>{if(!t.includes(a))throw Error('street set: text of avenue-street-glsl.js has changed: '+a);return t.replace(a,()=>b);};
const TWO=`uniform vec3 CO,WA,HZ;
const vec3 HUE[12]=vec3[12](${HUES.map(c=>'vec3('+c.map(v=>v.toFixed(3))+')')});vec3 hue(float i){return HUE[clamp(int(i+.5),0,11)];}
// haze: cold near, warm far down the street, thicker low down
vec3 haze(vec3 c,vec3 P){vec3 v=P-eye;float d=length(v),y=max(P.y,0.),a=1.-exp(-max(d-7.,0.)*.023*(.55+.65*exp(-y*.10)));float e=max(dot(v/d,normalize(vec3(1.,.035,-.16))),0.);float ly=nz(vec2(P.x*.012+T*.0016,y*.075+P.z*.006)).x;a*=mix(.55,1.18,smoothstep(.30,.68,ly)*exp(-y*.03)+.25);a=min(a,.97);vec3 h=HZ*(1.-.35*smoothstep(6.,34.,y))+WA*smoothstep(12.,75.,d)*(.05*exp(-y*.16)+.13*pow(e,14.)+.95*pow(e,160.));return mix(c,h,a);}
// every lamp gives the ONE warm colour of the stretch one stands in, and only near itself: pools, not a glow over everything
vec3 pool(vec3 l,float k){float v=dot(l,vec3(.4,.4,.2));return WA*1.5*v*v/(v+k);}
vec3 two(vec2 c){return c.x*mix(mix(vec3(.55),CO,.72),mix(vec3(.75),WA,.8),c.y);}
// orange light on blue stone would be grey: a surface leans to that one of the two colours which lights it
vec3 lean(vec3 c,vec3 D){float a=dot(D,normalize(WA)),b=dot(D,normalize(CO)),t=smoothstep(.40,.66,a/(a+b+1e-4));float v=dot(c,vec3(.30,.45,.25));return mix(c,v*mix(vec3(.6),WA,.72)*1.35,t*.85);}
`;
const BOXF=head(GS.BOXF,'in vec3 P,L,Nn;')+TWO+`in vec3 P,L,Nn;flat in vec3 Ln,S;flat in vec4 col,X,K;out vec4 o;uniform sampler2D WD;uniform float flip,low;
`+cut(GS.BOXF,'float goods(','\nvoid main')+`
void main(){if(flip<0.&&P.y<-.02)discard;vec3 V=normalize(eye-P),N=normalize(Nn);int k=int(K.x+.5);vec3 an=abs(Ln);vec2 uv=an.z>.5?vec2(L.x*sign(Ln.z),L.y):an.x>.5?vec2(-L.z*sign(Ln.x),L.y):L.xz,sz=an.z>.5?S.xy:an.x>.5?S.zy:S.xz;vec2 e=sz*.5-abs(uv);float ed=min(e.x,e.y);vec3 c=two(col.xy),em=vec3(0);
 if(k==4){o=vec4(haze(mix(CO,WA,col.y)*col.a+col.a*.10,P),1);return;}
 if(k==2&&X.x>.5){vec2 u=uv/sz;vec3 d=-V;float dn=max(dot(d,-N),.08);vec3 tx=vec3(sign(Ln.z),0,0);vec2 k2=vec2(dot(d,tx),d.y)/dn;float hh=sz.y*.5,g;vec3 r;
  if(X.x<1.5){vec2 w=uv+k2*2.6;float fl=step(w.y,-hh-.55);g=.62-.20*smoothstep(-1.,1.6,w.y)-.18*smoothstep(sz.x*.25,sz.x*.6,abs(w.x));vec2 sh=vec2(fract(w.x/1.5)-.5,w.y+.1);g*=1.-.55*step(abs(sh.x),.42)*step(abs(sh.y),.62)*(.55+.45*step(.09,abs(fract((w.y+.72)/.42)-.08)));g=mix(g,.34,fl);w=uv+k2*1.5;g=mix(g,.10,step(w.y,-hh+.30)*step(abs(w.x+.4),sz.x*.36));g=mix(g,.36,step(abs(w.y+hh-.32),.035)*step(abs(w.x+.4),sz.x*.37));
   w=uv+k2*.9;vec2 l=vec2((fract(w.x/1.7+.5)-.5)*1.7,w.y-hh+.52);g=mix(g,.05,step(abs(l.x),.010)*step(0.,l.y));g+=3.2*smoothstep(.17,.14,length(l*vec2(1.,1.5)))+.30*exp(-dot(l,l)*3.);g*=.80+.35*smoothstep(-hh,hh,uv.y);g*=mix(.55,1.,smoothstep(0.,.22,hh-uv.y));}
  else{vec2 w=uv+k2*2.2;g=.9+.5*smoothstep(.4,-.6,w.y);g*=1.-.75*step(abs(fract(w.x/2.1)-.5),.17)*step(w.y,.15);}
  o=vec4(haze(mix(WA,vec3(1,.9,.7),.12)*g*col.a*1.15,P),1);return;}
 if(k==2){vec2 u=uv/sz;float bar=max(smoothstep(.035,.02,abs(uv.x)),smoothstep(.035,.02,abs(uv.y-.35)));vec3 g=(WA+.10)*col.a*(.55+.55*smoothstep(-.5,.5,u.y))*(1.-.35*smoothstep(.1,.5,abs(u.x)));o=vec4(haze(mix(g,c*.02,bar),P),1);return;}
 if(k==3){float gl=0.,a=0.;if(Ln.z>.5){vec2 u=uv/sz+.5,m=X.y>.5?vec2(.06,.05/max(X.z,1.)):vec2(.18/max(X.z,2.),.13),w=(u-m)/(1.-2.*m);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)a=word(w,X.x,X.z,X.y>.5,gl);}em=(mix(WA,vec3(1),.25)*a+WA*gl*.4)*col.a*.8;c=vec3(.02);}
 if(k==11){vec2 g=vec2(uv.x,P.y)/vec2(2.6,3.4),f=abs(fract(g)-.5);if(an.y<.5&&max(f.x*1.1,f.y)<.27&&P.y>3.){float h=hash32(g+floor(K.y*90.),3u).x;em=WA*1.3*step(h,X.x);c*=.78;}}
 if(k==6)c*=mix(1.,.16,smoothstep(-.5,.5,uv.y/sz.y));
 if(k==7){float j=abs(fract(P.x/1.5)-.5)*1.5;c*=mix(.35,1.,smoothstep(.012,.035,.75-j))*(.80+.34*hash32(vec2(P.x/1.5,3.),4u).x);if(an.y<.5)c*=.55;}
 if(k==8){float j=abs(fract(uv.x/.33)-.5)*.33;c*=mix(.30,1.,smoothstep(.0,.022,.165-j))*(.8+.4*hash32(vec2(uv.x/.33+20.,2.),4u).x);c*=mix(1.,.6,step(abs(abs(uv.y)-.85),.13));}
 if(k==5){float y=fract(uv.y/.23);c*=.55+.55*smoothstep(0.,.5,y)*smoothstep(1.,.86,y);}
 if(k==1&&X.x>.5&&an.y<.5&&P.y>4.6){vec2 cs=vec2(3.3,3.7),f=(fract(vec2(uv.x,P.y-4.6)/cs)-.5)*cs,hf=vec2(.66,1.02);vec2 w=abs(f)-hf;float ou=max(w.x,w.y);
  if(ou<0.){vec3 tx=an.z>.5?vec3(sign(Ln.z),0,0):vec3(0,0,-sign(Ln.x)),d=-V;vec3 q=vec3(dot(d,tx),d.y,max(dot(d,-N),.04));vec2 t2=(hf*sign(q.xy)-f)/q.xy;float t=min(min(t2.x,t2.y),.34/q.z);vec2 h2=f+q.xy*t;
   if(t>=.34/q.z-1e-4){float fr=max(smoothstep(.045,.03,abs(h2.x)),max(smoothstep(.04,.03,abs(h2.y-.35)),smoothstep(.09,.07,min(hf.x-abs(h2.x),hf.y-abs(h2.y)))));c=mix(two(vec2(.05,0.)),c*.55,fr);em=(HZ*.9+CO*.012)*(1.-fr)*(.4+.6*smoothstep(-1.,1.,h2.y+h2.x*.6));}
   else c*=t2.y<t2.x?(q.y<0.?1.5:.22):.50;}
  else{float sill=step(abs(f.x),hf.x+.14)*step(-hf.y-.20,f.y)*step(f.y,-hf.y);c*=1.+.55*sill;c*=mix(1.,.55,step(abs(f.x),hf.x+.12)*step(-hf.y-.42,f.y)*step(f.y,-hf.y-.20)*(1.-(-hf.y-.20-f.y)/.22));}}
 vec3 D,Sp;lights(P,N,V,.6,.30,.6,D,Sp);
 // painted: one shade side, one light side, a slow change along the height
 float up=N.y*.5+.5,wall=smoothstep(-7.4,-10.9,P.z)*smoothstep(-14.4,-12.4,P.z);vec3 amb=CO*(.10+.16*up)+.018+CO*.10*smoothstep(-.2,.6,-N.x);
 D+=amb+pool(wallL(P.x,P.y,3.),.25)*wall*(an.z>.5?.34:.22)+pool(groundL(P.x,P.z,2.),.2)*.20*exp(-max(P.y,0.)*.35)*(1.-wall)+pool(groundL(P.x,P.z,3.),.1)*.5*exp(-max(P.y,0.)*.10)*smoothstep(-12.6,-16.4,P.z);
 if(S.x>.07)c=lean(c,D);   // thin boards (what one has to jump) keep their stripes
 vec3 r=c*D*mix(1.12,.82,smoothstep(0.,16.,P.y))*mix(.6,1.,smoothstep(0.,.9,P.y+an.y));if(k!=6&&min(sz.x,sz.y)>.12)r*=1.+.55*smoothstep(.05,.0,ed)*smoothstep(30.,8.,length(eye-P));
 o=vec4(haze(min(r+em,vec3(24)),P),1);}`;
const SOLID=`// solid things (street-cars-solid.js), parts from 10 on: each from a few layers in metres, bottom up: metal, paint, blisters, soot, runs, dirt in the gaps, worn edges. w: 1 worn edge .. -.6 gap
float grain(vec2 p,float px){return mix(.5,nz(p).z,smoothstep(1.6,.4,px));}
void solid(int k,vec3 q,vec3 on_,float w,float dist,float sd,inout vec3 c,inout float ro,inout float me,inout float h,inout vec3 em,inout float ao){vec3 a=abs(on_);vec2 u=a.y>.62?q.xz:a.x>.62?q.zy:q.xy;float px=dist*.35;   // px: size of a picture point against the fine grain
 float n1=fb(u*.55+sd),n2=fb(u*1.9+sd*3.),n3=grain(u*5.+sd,px*.5),run=nz(vec2(u.x*1.9+sd,u.y*.10)).y;run=a.y>.62?.5:run;ao=mix(1.,.22,smoothstep(-.05,-.5,w));float ed=smoothstep(.25,.75,w+(n2-.5)*.7);
 vec3 STEEL=vec3(.30,.29,.28),RUST=mix(vec3(.17,.058,.018),vec3(.30,.125,.045),n3);
 if(k==10){float ht=smoothstep(-.9,1.5,q.x)*.55+smoothstep(.55,1.35,q.y)*.42+(n1-.5)*1.05+(n2-.5)*.45+.20;   // how hot it was here
  vec3 pa=vec3(.030,.048,.054)*(.75+.5*n1);float s=smoothstep(.20,.36,ht),b=smoothstep(.40,.68,ht+(n3-.5)*.42),ash=smoothstep(.72,.92,ht+(n2-.5)*.3);
  c=mix(pa,vec3(.012,.011,.010)*(.6+.9*n3),s);ro=mix(.30,.88,s);me=0.;
  float bl=0.;if(dist<16.){vec2 g=u*46.;vec3 r=hash32(g,17u);vec2 f=fract(g)-.5-(r.yz-.5)*.4;bl=smoothstep(.42,.10,length(f))*step(r.x,.62)*smoothstep(.12,.30,ht)*(1.-b);}h+=(n3-.5)*.0012*s;c*=1.+bl*.35;
  vec3 bare=mix(RUST*(.7+.8*n1),vec3(.20,.18,.165)*(.6+.7*n3),ash*.7);c=mix(c,bare,b);ro=mix(ro,mix(.9,.74,ash),b);me=mix(me,.15,b);h-=b*.0016;h+=(n2-.5)*.004;
  float ru=smoothstep(.56,.74,run)*smoothstep(.95,.35,q.y)*(1.-b);c=mix(c,RUST*.8,ru*.6);c=mix(c,vec3(.010),smoothstep(.55,.72,run+.15*b)*.55*smoothstep(.45,1.2,q.y));   // rust and soot follow the water
  float mud=smoothstep(.62,.22,q.y+(n2-.5)*.3);c=mix(c,vec3(.050,.038,.028)*(.6+.8*n3),mud*.8);ro=mix(ro,.92,mud);c=mix(c,STEEL*.6,ed*.7*(1.-.6*s));ro=mix(ro,.36,ed*.7);me=mix(me,.85,ed*.7);}
 else if(k==11){c=vec3(.016,.015,.015)*(.5+1.1*n2);c=mix(c,RUST*.35,smoothstep(.52,.68,n1));ro=.85;h=(n2-.5)*.006;c=mix(c,STEEL*.4,ed*.5);}
 else if(k==12){c=vec3(.013,.013,.014)*(.6+.9*n2);float ring=length(q.xy-vec2(q.x>0.?1.42:-1.40,.325));if(ring<.5&&a.z<.5){float t=atan(q.y-.325,q.x-(q.x>0.?1.42:-1.40))*22.;h=.006*smoothstep(.1,.3,abs(fract(t+q.z*6.)-.5));c*=.5+h*120.;}c=mix(c,vec3(.10,.095,.09)*(.6+.6*n3),smoothstep(.60,.75,n1)*.5);ro=.82;h+=(n3-.5)*.002;}
 else if(k==13){float r=smoothstep(.36,.56,n1*.6+n2*.5);c=mix(STEEL*.55,RUST,r);ro=mix(.38,.88,r);me=1.-r;c=mix(c,vec3(.012),smoothstep(.55,.75,n2)*.6);c=mix(c,STEEL*1.2,ed*.7*(1.-.5*r));ro=mix(ro,.3,ed*.6);h=r*(n3-.5)*.003;}
 else if(k==14){c=vec3(.03,.045,.042)*(.6+.6*n3);ro=.06;me=0.;c+=vec3(.16,.22,.20)*smoothstep(.55,.95,w);c=mix(c,vec3(.012),smoothstep(.5,.65,n1)*.8);ro=mix(ro,.7,smoothstep(.5,.65,n1));}
 else if(k==15){c=vec3(.42)*(.5+.5*n3);ro=.22;me=1.;c=mix(c,vec3(.02),smoothstep(.40,.62,n2));ro=mix(ro,.8,smoothstep(.40,.62,n2));}
 else if(k==16){float g=smoothstep(.42,.78,n1+.12*sin(T*1.7+u.x*4.))*smoothstep(-1.6,.8,q.x);c=vec3(.012);em=vec3(1.,.16,.02)*g*g*3.2*(.5+n3);ro=.95;h=(n2-.5)*.01;}
 else if(k==17||k==18){vec2 g=vec2(q.z*.20+sd,(a.y>.6?q.x:q.y)*2.4);float l=nz(g).x*.6+nz(g*vec2(2.7,3.1)).y*.4,kn=length((vec2(fract(q.z*.83+.2)-.5,q.y-.68+.02*sin(floor(q.z*.83)*5.))*vec2(1.2/.83*.55,1.))),kr=smoothstep(.030,.0,kn);l+=.35*sin(kn*170.)*smoothstep(.09,.02,kn);
  vec3 wd=mix(vec3(.080,.055,.036),vec3(.21,.165,.12),l)*(.7+.5*n1);wd=mix(wd,vec3(.035,.018,.010),kr);h=(l-.5)*.0030;c=wd;ro=.80;float crk=smoothstep(.030,.0,abs(nz(vec2(q.z*.11+sd,q.y*1.5)).z-.5));c*=1.-.75*crk*smoothstep(.45,.6,n1);h-=crk*.003;
  if(k==18&&a.z<.6){float t=q.z/.46+(q.y-.5)*.9*sign(on_.x+.001)*0.+q.y*1.2,f=fract(t),d=min(f,1.-f)*.46;f=step(.5,fract(t*.5));vec3 pt=mix(vec3(.32,.30,.265),vec3(.235,.030,.016),f);   // red and white, slanted; the paint is peeling from the ends of the grain and the edges
   float pl=n2*.45+l*.35+n3*.22+.55*max(w,0.)+.10*smoothstep(.25,.0,abs(q.y-.60)-.02);pl=smoothstep(.70,.665,pl);float film=smoothstep(.0,.06,pl)*smoothstep(1.,.9,pl);c=mix(wd,pt*(.72+.45*n1)*(1.-.12*l),pl);ro=mix(ro,.42,pl);h=h*(1.-.7*pl)+pl*.0014;c*=1.-.45*film;c*=mix(1.,.62,smoothstep(.006,.0,d)*pl*.4);}
  c=mix(c,vec3(.030,.025,.020),smoothstep(.52,.75,run)*.55);c=mix(c,vec3(.034,.028,.022)*(.6+.8*n3),smoothstep(.45,.10,q.y)*.55*n1*1.6);c=mix(c,vec3(.012),smoothstep(.52,.62,nz(q.zy*vec2(.8,1.7)+7.).x)*.35);
  for(int i=0;i<4;i++){float z0=(i<2?-1.:1.)*(i==0||i==3?1.:.3265)*2.60;vec2 d=vec2(q.z-z0,q.y);c=mix(c,vec3(.10,.034,.010),smoothstep(.030,.0,abs(abs(d.x)-.035)-.004-.010*n3)*smoothstep(.26,.0,fract((.68-d.y)/.37)*.37)*.75);}}
 else if(k==19){c=vec3(.26,.27,.28)*(.6+.7*hash32(u*38.+n2*3.,5u).x*step(dist,12.)+.3*step(12.,dist));ro=.46;me=.8;c=mix(c,vec3(.035,.03,.026),smoothstep(.45,.70,n1*.6+run*.5)*.85);h=(n3-.5)*.0008;}
 else if(k==22){c=vec3(.42,.20,.018)*(.6+.6*n1);c=mix(c,vec3(.022,.018,.014),smoothstep(.46,.72,n2*.6+run*.45)*.9);ro=.55;h=(n3-.5)*.001;c=mix(c,c*1.7+.02,ed*.4);}
 else if(k==23){float o_=smoothstep(.54,.63,n1*.5+n2*.5+.16*smoothstep(.7,.0,q.y)+.35*max(w,0.));c=vec3(.040,.050,.048)*(.7+.6*n1);ro=.45;h=(n3-.5)*.0010;c=mix(c,RUST,o_);ro=mix(ro,.9,o_);h-=o_*.0014;me=.0;c=mix(c,vec3(.018,.014,.011),smoothstep(.52,.74,run)*.6);c=mix(c,vec3(.045,.036,.028),smoothstep(.55,.0,q.y)*n2);
  vec2 s=vec2(atan(q.z,q.x)*.078,q.y-1.45);if(abs(s.x+.02)<.075&&abs(s.y)<.13&&q.y<2.){float t=nz(s*2.6+3.).x;vec3 pp=mix(vec3(.30,.28,.22),vec3(.05),step(.5,fract(s.y*31.))*step(s.y,.05)*.8);c=mix(c,pp,smoothstep(.62,.58,t+.3*smoothstep(.09,.13,abs(s.y))));ro=.8;}}   // old bill, torn
 else if(k==24){c=vec3(.022)*(.6+.9*n2);ro=.9;c=mix(c,vec3(.07,.06,.05),smoothstep(.5,.7,n1)*.6);h=(n3-.5)*.003;}
 else if(k==25){vec2 g=a.x>.62?vec2(q.z,q.y):a.y>.62?vec2(q.x,q.z):q.xy;float id=floor((g.y+(a.y>.62?.34:-.04))/.133);g+=id*vec2(.37,.13);vec2 v=g*vec2(.30,2.6);float l=nz(v).x*.6+nz(v*vec2(2.7,3.1)).y*.4,kn=length((fract(g*vec2(1.3,1.)+vec2(.2,.5))-.5)*vec2(.8,1.));l+=.4*sin(kn*150.)*smoothstep(.10,.02,kn);c=mix(vec3(.045,.028,.017),vec3(.165,.108,.066),l)*(.55+.75*hash32(vec2(id+9.,sd),3u).x)*(.8+.4*n1);c=mix(c,vec3(.03,.015,.008),smoothstep(.030,.0,kn));c=mix(c,vec3(.20,.145,.095),ed*.5);ro=.82;h=(l-.5)*.003;c*=1.-.6*smoothstep(.55,.72,run*.6+n2*.4);c*=mix(.45,1.,smoothstep(.0,.22,q.y+n2*.08));
  if(a.z>.6){vec2 s=vec2(q.x+.02,q.y-.36);float st=step(abs(s.x),.17)*step(abs(abs(s.y)-.035),.010)+step(abs(s.x+.12),.010)*step(abs(s.y),.045)+step(abs(s.x-.12),.010)*step(abs(s.y),.045);c=mix(c,vec3(.02),min(st,1.)*smoothstep(.62,.45,n3*.5+l*.5));}}   // stencilled mark, half worn off
 else if(k==26){c=vec3(.42,.27,.075)*(.5+.8*n2);ro=.34;me=1.;c=mix(c,vec3(.05,.045,.03),smoothstep(.5,.66,n1));}
 else if(k==27){c=vec3(.17,.125,.075)*(.5+.9*n3);ro=.9;h=.003*sin((q.y+q.z)*300.);}
 else if(k==28){float f=nz(vec2(u.x*1.1+n1*.3,u.y*.8+n2*.2)).x,cr=1.-abs(f-.5)*2.;c=vec3(.010,.011,.013)*(.7+.6*n1);ro=.46+.18*n2;h=.050*pow(cr,3.)+.016*n2;c=mix(c,vec3(.05,.042,.032),smoothstep(.58,.75,n2)*.5);}
 else if(k==29){c=vec3(.21,.145,.085)*(.65+.6*n1);float wet=smoothstep(.36,.10,q.y+(n2-.5)*.16);c*=1.-.55*wet;ro=mix(.88,.45,wet);h=.0012*sin(u.x*620.)*step(dist,6.)+(n2-.5)*.006;if(abs(u.y-.17)<.026)c=mix(c,vec3(.27,.21,.13),.7);c=mix(c,vec3(.03),step(.62,n3)*step(abs(u.y-.09),.022)*step(abs(u.x),.10));}
 else if(k==30){c=mix(vec3(.32,.03,.02),vec3(.36,.36,.34),step(.5,hash32(vec2(floor(q.x*4.),floor(q.z*4.)),8u).x))*(.6+.6*n2);c=mix(c,vec3(.45),smoothstep(.55,.7,n3)*.5);ro=.30;me=.6;}
 else if(k==31){c=vec3(.012,.040,.020)*(.8+.5*n3);ro=.08;}
 else if(k==32){vec3 r=hash32(floor(P.xz*28.),6u);c=mix(vec3(.10,.095,.09),vec3(.22,.20,.18),r.x)*(.6+.8*n3);ro=.7;}
 else if(k==33){c=mix(vec3(.11,.055,.018),vec3(.20,.17,.12),hash32(floor(P.xz*5.),6u).x)*(.6+.7*n3);ro=.75;}
 if(on(4.)){float wet=smoothstep(.2,.9,on_.y)*.85+.18*smoothstep(.45,.7,run);ro=mix(ro,ro*.38,wet*(k==16?0.:.8));c*=1.-.30*wet;}
 if(!on(2.)){c=k==18?vec3(.4):k==17||k==25||k==29?vec3(.15,.11,.08):vec3(.10);if(k==16)em*=0.;}}
void thing(){vec3 V=eye-P;float dist=length(V);V/=dist;float ln=length(N),w=ln-1.,ro=.6,me=0.,h=0.,ao=1.;vec3 n=N/ln,g=n,q=vec3(Q.x,Q.y-.14,Q.z),on_=normalize(vec3(dot(n,U3),n.y,dot(n,W3))),c=vec3(.1),em=vec3(0);int k=int(m+.01);if(k==16&&fract(m)>.25){k=15;}
 if(k==21||k==20){float r=length(q.xz-vec2(0.,1.33)),wl=step(2.,q.y),nn=nz(q.xz*3.+q.y*2.).x;vec3 L0=mix(col.rgb,vec3(1.,.93,.85),.35);   // a bowl of dirty glass, the core shines through it
  if(wl>.5){vec2 d=(q.xz-vec2(0.,1.30))*vec2(1.,.55);float a=exp(-dot(d,d)*620.),b=exp(-dot(d,d)*60.);em=L0*(26.*a+2.4*b+.35)*mix(.45,1.1,smoothstep(.35,.6,nn));}
  else{float rr=(1.-clamp(w,0.,1.))*.066;float rib=.55+.45*cos(rr*420.);em=vec3(1.,.42,.05)*(15.*exp(-rr*rr*2600.)+1.5*rib*exp(-rr*rr*500.)+.12)*mix(.4,1.1,smoothstep(.35,.62,nn));}
  o=vec4(haze(em,P),1);return;}
 solid(k,q,on_,w,dist,k==18||k==17?floor(q.y*3.+.2)*1.7+col.a:col.a*.37,c,ro,me,h,em,ao);if(on(3.)&&dist<24.)n=bump(n,P,h*(1.-smoothstep(12.,24.,dist)));
 vec3 D,S;lights(P,n,V,ro,.04,.9,D,S);float up=n.y*.5+.5;D+=CO*(.030+.085*up)+.006+pool(groundL(P.x,P.z,2.),.2)*.15*(1.-up);{float l=max(D.r,max(D.g,D.b));D*=1./(1.+max(l-.8,0.)*.62);}
 if(!on(5.))ao=1.;else ao*=mix(.35,1.,smoothstep(.0,.45,q.y+max(g.y,0.)));float nv=max(dot(n,V),0.);vec3 f0=mix(vec3(.04),c,me),F=f0+(1.-f0)*pow(1.-nv,5.);
 if(k>24&&k<28)c=mix(c,vec3(1.,.8,.55),col.r*.6);vec3 r=c*(1.-me)*D*ao+min(S,vec3(7.))*F*mix(.4,1.,ao);if(on(4.))r+=around(P,reflect(-V,n),ro)*F*(1.15-ro)*2.6*ao;if(on(10.))r+=(CO*.16+.02)*pow(1.-nv,4.)*smoothstep(-.1,.7,g.y)*ao;
 o=vec4(haze(min(r+em,vec3(24)),P),1);}
`;
const CARF=head(GS.CARF,'in vec3 P,N,Q;')+TWO+`in vec3 P,N,Q;flat in vec4 col;flat in float m;flat in vec3 U3,W3;out vec4 o;uniform float flip;
`+SOLID+`void main(){if(flip<0.&&P.y<-.02)discard;
 if(m>9.5){thing();return;}
 vec3 V=normalize(eye-P),n=normalize(N),em=vec3(0);vec3 q=vec3(Q.x,Q.y-.14,Q.z);bool van=col.a>32.,taxi=col.r>.5;float s=max(abs(n.z),0.),v=taxi?.55:.05+.7*dot(col.rgb,vec3(.33));vec3 c=two(vec2(v,taxi?.9:0.));float gls=0.,hi=0.;
 if(m<.5){float r=min(length(q.xy-vec2(1.40,.33)),length(q.xy-vec2(-1.42,.33)));if(q.y<.72&&s>.3)c*=mix(.04,1.,smoothstep(.385,.41,r));c*=mix(.25,1.,smoothstep(.26,.46,q.y));float j=min(abs(q.x-.92),min(abs(q.x+.12),abs(q.x+1.12)));if(s>.6&&q.y>.36)c*=mix(.45,1.,smoothstep(.006,.016,j));
  float ex=abs(q.x);if(ex>(van?2.2:2.06)){c*=mix(.18,1.,smoothstep(.03,.045,abs(q.y-.46)-.05));if(q.x<0.)c=mix(c,vec3(.34),step(abs(q.z),.25)*step(abs(q.y-.63),.055));}if(!van&&n.y>.6)c*=mix(.4,1.,smoothstep(.006,.018,min(abs(q.x-1.16),abs(q.x+1.76))))*mix(.5,1.,smoothstep(.006,.018,abs(abs(q.z)-.70)+step(ex,1.15)));
  if(van){float w=max(max(q.x-.95+(q.y-1.3)*.25,.25-q.x),max(1.22-q.y,q.y-1.80));gls=s>.55?step(w,0.):step(1.12,q.x)*step(1.18,q.y)*step(abs(q.z),.80);}
  hi=exp(-pow((n.y-.55)/.16,2.))*smoothstep(.15,.5,s)*(1.-gls);}
 else if(m<1.5){gls=1.;if(s>.5&&abs(q.x+.34+.0*q.y)<.045)gls=0.;}
 else if(m<2.5)c=vec3(.012);else if(m<3.5)em=vec3(1.,.07,.02)*(.5+3.2*smoothstep(.16,.0,abs(abs(q.z)-.60)));else if(m<4.5)em=mix(WA,vec3(1),.55)*7.;else if(m<5.5)em=WA*2.4;else if(m<6.5)c=vec3(.02);else{float a=atan(q.y-.33,q.x>0.?q.x-1.40:q.x+1.42);c=two(vec2(.34,0.))*mix(.25,1.,smoothstep(-.1,.2,cos(a*5.)));}
 vec3 D,S;lights(P,n,V,.35,.25,.8,D,S);D+=CO*(.10+.20*(n.y*.5+.5))+.015+pool(groundL(P.x,P.z,2.),.2)*.16;c=lean(c,D);if(U3.x<.99&&U3.x>.95)c*=mix(.10,1.,smoothstep(.2,-1.2,q.x+.5*q.y-.6*fb(q.xz*.5)));   // only the wreck stands a little turned
 vec3 r=c*D+S*.02*step(m,.5);
 r+=hi*(CO*.35+.05+D*.26);
 if(gls>.5){vec3 rf=reflect(-V,n);float b=smoothstep(.0,.05,fract((q.x+q.y*.8)*.62)-.42)*smoothstep(.66,.60,fract((q.x+q.y*.8)*.62));r=CO*.010+(CO*.10+.02)*b+(HZ*.8+CO*.03)*smoothstep(.95,1.42,q.y+.12*q.x)+WA*.10*smoothstep(.90,1.,q.y)*smoothstep(1.06,1.,q.y)+haze(vec3(0),P+rf*40.)*.22*pow(1.-max(dot(n,V),0.),2.);}
 o=vec4(haze(min(r+em,vec3(24)),P),1);}`;
const BOXV=sub(GS.BOXV,'gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);','gl_Position=VP*vec4(P.x,P.y*flip,P.z,1);if(E.z>1.5&&VP[0][3]==0.&&VP[2][3]==0.)gl_Position=vec4(2,2,2,1);');   // mark 2: not in the shadow picture (its view has no depth row)
let GNDF=sub(GS.GNDF,'in vec3 P;out vec4 o;',TWO+'in vec3 P;out vec4 o;');GNDF=sub(GNDF,'float nA=fb(q*.05)','float gut=0.,nA=fb(q*.05)');for(const[a,b]of[['z>-9.6','z>-8.6'],['z<-9.9&&','z<-8.9&&'],['abs(z+9.5)','abs(z+8.5)'],['smoothstep(-12.2,-13.,z)','smoothstep(-10.7,-11.4,z)']])GNDF=sub(GNDF,a,b);
GNDF=sub(GNDF,cut(GNDF,' if(lane){vec2 t=',' float pud='),` {c=two(vec2(lane?.50:road||side?.26:.40,0.))*(.78+.44*nA)*(.86+.28*nB)*(.94+.12*nC);
  if(lane){vec2 pc=vec2(mod(q.x+3.,31.)-15.,z);float pa=max(abs(pc.x+.25*pc.y)-3.1,abs(pc.y-.7)-.95);c*=mix(.74,1.,smoothstep(-.03,.03,pa));c*=1.-.5*smoothstep(.05,.0,abs(pa));float jt=abs(mod(q.x,9.)-4.5);c*=1.-.45*smoothstep(.03+fw,.008,jt);c*=1.-.40*smoothstep(.0035,.0,abs(fb(q*.045+.3)-.5))*smoothstep(.45,.6,nA);
   // three tones: pale slabs in the middle, asphalt, a dark gutter with a drain at each side
   float az=abs(z),mid=smoothstep(.02+fw,-.02,az-1.75),id=hash32(vec2((q.x+4.5)/9.,z>0.?1.:0.),9u).x;c*=mix(.62,1.12+.22*step(.5,id),mid);c*=1.-.5*smoothstep(.05+fw,.012,abs(z)) *mid;gut=smoothstep(.02+fw,-.02,2.42-az);c=mix(c,two(vec2(.10,0.)),gut);
   vec2 dr=vec2(mod(q.x+5.,13.)-6.5,az-2.52);float db=max(abs(dr.x)-.62,abs(dr.y)-.27);c=mix(c,two(vec2(.34,0.))*step(.40,abs(fract(dr.x/.155)-.5)*2.*step(abs(dr.x),.56)*step(abs(dr.y),.21)+step(.56,abs(dr.x))+step(.21,abs(dr.y))),smoothstep(.02,-.01,db));
   float pw=smoothstep(.40,.52,nB*.6+nC*.4+.05),dx=mod(q.x,26.)-13.,pt=smoothstep(.03,.0,abs(abs(z)-1.75)-.055)*step(abs(dx),7.),ar=max(abs(abs(z)-(2.6-(dx+3.)*.9)*.5)-.20,max(dx-2.9,-dx-2.6));pt=max(pt,smoothstep(.03,.0,ar));c=mix(c,two(vec2(.95,0.))+.04,pt*pw*.6);}
  if(road){float l=smoothstep(.08,.06,abs(z+5.9))*step(fract(q.x/6.),.45);if(abs(q.x-ZB.x)<ZB.y)l=step(fract(q.x),.5)*step(abs(z+5.9),2.5);c=mix(c,two(vec2(.75,.2)),l*.8);}h=0.;}
`);
GNDF=sub(GNDF,'vec3 N=vec3(0,1,0);','pud*=smoothstep(.50,.58,nz(q*.037+.61).y);vec3 N=vec3(0,1,0);');
GNDF=sub(GNDF,'D+=groundL(q.x,z,0.)*(lane?.34:.5)+AM;','D=D*.62+pool(groundL(q.x,z,0.),.42)*(lane?.80:.75)+CO*.17+.018;');
GNDF=sub(GNDF,'smoothstep(.50,.56,big','smoothstep(.50,.63,big');GNDF=sub(GNDF,'if(on(8.)&&nmir>.5)','{vec2 ev=eye.xz-q;float el=length(ev);ev/=el;float tr=smoothstep(.38,.62,nz(q*vec2(.31,.23)+T*.004).x)*(.35+.65*smoothstep(.42,.58,nB));for(int i=0;i<NL;i++){vec2 lv=LP[i].xz-q;float ll=length(lv);lv/=max(ll,.1);float off=abs(lv.x*ev.y-lv.y*ev.x)*min(ll,el),fr=dot(lv,-ev),w=.16+.05*ll;r+=WA*exp(-off*off/(w*w))*step(.0,fr)*tr*min(LP[i].w,24.)*.020*exp(-ll*.16)*(.25+.75*gS)*(1.-pud);}}\n if(on(8.)&&nmir>.5)'.replace(/\bNL\b/g,GS.NL));
GNDF=sub(GNDF,'m/=ws;','m/=ws;m*=m/(m+.10);');
GNDF=sub(GNDF,'*m*F*mix(.62,1.,pud)'.slice(1),'m*F*mix(.10,2.4,pud)');
GNDF=sub(GNDF,'mix(1.,.55,pud)*(on(4.)','mix(1.,.20,pud)*(on(4.)');
GNDF=sub(GNDF,'float sh=mix(.26,1.,gS);D*=sh;','c=lean(c,D);float sh=mix(.24,1.,gS);if(lane||road){float w=q.x*.777+z*.629,m=mod(w+4.,15.)-7.5,fa=.10+.035*max(z+9.,0.);float bd=max(smoothstep(1.25+fa,1.25-fa,abs(m-2.6)),max(smoothstep(.13+fa*.5,.13-fa*.5,abs(m+1.4)),.8*smoothstep(.45+fa,.45-fa,abs(m+4.6))));sh*=mix(1.,.34,bd);}D*=sh;')   // long shadows of what stands down the street, thrown towards us along the key light;
GNDF=sub(GNDF,'fog(min(r','haze(min(r');
let SKYF=head(GS.SKYF,'in vec2 v;')+TWO+cut(GS.SKYF,'in vec2 v;').replace(/\bfog\(/g,'haze(');SKYF=sub(SKYF,'mix(vec3(.010,.013,.024),vec3(.022,.026,.046),float(i)*.5)+TINT*.01','c*.60+HZ*.05');SKYF=sub(SKYF,'eye+d*300.','eye+d*95.');SKYF=sub(SKYF,'mix(vec3(1.,.62,.28),vec3(.45,.68,1.),step(.6,r.y))','WA*.4');
let FIGF=GS.FIGF;if(FIGF.includes('fog(min(r')&&FIGF.includes('centroid in vec3 P,N,Q;'))FIGF=FIGF.replace('centroid in vec3 P,N,Q;',()=>TWO+'centroid in vec3 P,N,Q;').replace(/fog\(min\(r/g,'haze(min(r');   // people sink into the same air
const BAKEF=sub(sub(GS.BAKEF,'vec3(q,-13.)','vec3(q,-11.4)'),'/196.','/(9.+b.w*1.6)');   // each lamp reaches only as far as rch() of street-real-glsl.js lets it
// flame: light sprite 6, see light()
const GLOWF=sub(sub(GS.GLOWF,'else if(t==3){',`else if(t==6){   // the burning car. Flames: seven upright sheets, one behind the other, each a different moment of the worked out fire (street-cars-fire.js); smoke: a volume behind and above them
 vec3 rd=normalize(P-eye),O=(eye-c.rgb)/sd;float hl=dot(rd.xz,rd.xz),t0=-dot(O.xz,rd.xz)/hl,tt=T/sqrt(sd);vec2 fw=normalize(rd.xz),sx=vec2(-fw.y,fw.x);vec3 C=vec3(0);float tr=1.;
 for(int i=0;i<7;i++){float a=float(i),o1=(a-3.)*.17,s=t0+o1/sqrt(hl);vec3 p=O+rd*s;float ks=1.-.13*abs(a-3.)+.10*sin(a*2.4),x=dot(p.xz,sx)-(fract(a*.618+c.r)-.5)*1.25;vec2 q2=vec2(x/(2.15*ks)*(mod(a,2.)<.5?1.:-1.)-.10*p.y*p.y*.12,(p.y+.32)/(3.9*ks));if(s<.3||abs(q2.x)>.5||q2.y<0.||q2.y>1.)continue;
  float h=heat(vec2(q2.x+.5,q2.y),tt*(21.+a*1.3)+a*11.3);h+=(nz2(vec2(x*1.9+a,p.y*1.1-tt*1.7))-.5)*.16*smoothstep(.05,.3,h);float k=smoothstep(.05,.36,h),hot=smoothstep(.40,.96,h)*(1.-.35*q2.y);vec3 e=mix(vec3(1.15,.33,.030),mix(vec3(2.5,.95,.10),vec3(6.2,3.3,.95),smoothstep(.45,1.,hot)),smoothstep(.0,.45,hot));C+=tr*e*k*.95;tr*=1.-k*.62;}
 float dm=length(O.xz+rd.xz*t0),L=sqrt(max(6.8-dm*dm,.0)/hl);int N=R.y>620.?26:13;float dt=2.*L/float(N),s=t0-L+dt*(.35+.3*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))));vec3 B=vec3(0);float ts=1.;
 for(int i=0;i<N;i++,s+=dt){if(s<.3||ts<.03||dt<.001)continue;vec3 p=O+rd*s;float y=p.y;if(y<.5||y>6.6)continue;p.x-=.030*y*y;float d=length(p.xz*vec2(.80,1.25)),rs=min(.55+.46*y,2.0);if(d>rs+.6)continue;
  vec4 b=n3(vec3(p.x,y*.80-tt*.62,p.z)*.33+c.b),b2=n3(vec3(p.x,y*.85-tt*.85,p.z)*1.05+7.+(b.xyz-.5)*.6);
  float rid=1.-abs(2.*b2.x-1.),a=smoothstep(.10,.46,(rs-d)*.70+(b.y-.5)*3.6+(b2.x-.5)*1.5-.16-.16*max(y-1.8,0.)*rid)*smoothstep(rs+.6,rs-.2,d)*smoothstep(1.0,2.4,y+(b.x-.5)*1.2)*(1.-smoothstep(4.6,6.5,y));
  if(a>.002){float up=n3(vec3(p.x,(y-.40)*.80-tt*.62,p.z)*.33+c.b).y,sh=clamp(.42+(b.y-up)*3.2+(b2.x-.5)*.8,0.,1.);vec3 g=vec3(.034,.036,.043)*(.12+1.5*sh)+vec3(1.,.36,.07)*.62*exp(-max(y-1.3,0.)*1.5)*sh*sh*sh;float k=1.-exp(-a*dt*3.6);B+=ts*g*k;ts*=1.-k;}}   // dark billows, only their undersides take the fire's light
 C+=tr*B;tr*=ts;float fe=smoothstep(1.,.80,abs(q.y))*smoothstep(1.,.86,q.x);o=vec4(C*fe,(1.-tr)*fe);}else if(t==3){`),'void main(){',`uniform vec3 eye;uniform vec2 R;uniform sampler2D FL;float nz2(vec2 p){return textureLod(NZ,p*.35,0.).z;}
float heat1(vec2 u,float k){vec2 g=vec2(mod(k,8.),floor(k/8.));return textureLod(FL,(g+vec2(clamp(u.x,.012,.988),clamp(u.y,.008,.992)))/vec2(8.,5.),0.).r;}
float heat(vec2 u,float f){f=mod(f,40.);float k=floor(f);return mix(heat1(u,k),heat1(u,mod(k+1.,40.)),f-k);}
vec4 n3(vec3 p){float z=p.z*5.,i=floor(z),f=z-i;f=f*f*(3.-2.*f);return mix(textureLod(NZ,p.xy+vec2(i*.37,i*.71),0.),textureLod(NZ,p.xy+vec2(i*.37+.37,i*.71+.71),0.),f);}\nvoid main(){`);
const SOL=k=>{const an=Math.atan2(BARL,2*PL0.LANE),c=Math.cos(an),L=PL0.LANE;return{3:['wreck'],4:['barrier',{len:(2*L+1)/c,posts:[-L-.35,-.8,.8,L+.35].map(z=>z/c)}],5:['lamp'],6:['crate'],7:['rubbish'],8:['kerb'],9:['dress'],10:['air']}[k];},shape=k=>k>10?low(k-8,0):k>2?STREETSOLID.make(...SOL(k)):car(k),low=(k,sh)=>sh&&(k===5||k>6&&k<11||k===13||k>14)?0:k>2&&k<11?(q=>STREETSOLID.make(q[0],q[1],1))(SOL(k)):null;   // 3..10 near, 11..18 the same far away, coarse; 0 = too small for shadow and mirror
let FT=null;const tex=gl=>{gl.activeTexture(gl.TEXTURE12);if(FT&&FT.gl===gl&&gl.isTexture(FT.t)){gl.bindTexture(gl.TEXTURE_2D,FT.t);return;}const f=STREETFIRE.make(),t=gl.createTexture();FT={gl,t};gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,f.w*f.cols,f.h*f.rows,0,gl.RED,gl.UNSIGNED_BYTE,f.d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);};
window.STREETPLACE={...PL0,tex,HW,FP,build,car:shape,cars:19,solids:8,low,light,STRETCH};window.STREETGLSL={...GS,BAKEF,GLOWF,BOXV,BOXF,CARF,GNDF,SKYF,FIGF};
})();
