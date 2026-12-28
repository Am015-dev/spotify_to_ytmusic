// Nightrun city: the builder. Pure numbers, no drawing: chunk(seed, row, index) -> instances. Same seed, same city. Units: metres. x = way of flight, y up, z towards the camera.
(function(){
const rng=s=>{let a=(s*2654435761)>>>0||1;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};f();f.r=(a,b)=>a+(b-a)*f();f.n=n=>Math.floor(f()*n);f.c=p=>f()<p;f.of=a=>a[f.n(a.length)];return f;};
// Moods: one row a district. No colour near hue 325..350: that pink belongs to the enemy shots. Greens stay bluish.
const CY=[.05,.62,1],VI=[.42,.16,1],AM=[1,.46,.07],TE=[.03,.85,.62],IC=[.55,.78,1],BU=[.10,.26,1],OR=[1,.25,.04],GN=[.10,.85,.38],WW=[1,.70,.36];
const MOODS={
 bank:{name:'bank',neon:[CY,VI,AM,TE,BU],lamp:[1,.60,.26],styles:[0,0,1,2,3,4,1],h:[14,47],open:.42,lit:1,signs:1,clutter:1,marks:['pencil','twins','mast','round'],fogLo:[.050,.037,.056],fogHi:[.015,.028,.064],sky:[.007,.011,.026],amb:[.085,.105,.17],low:[.24,.16,.165],dens:.0024,wall:[[.23,.23,.25],[.17,.19,.23],[.28,.24,.21],[.22,.12,.09],[.19,.17,.21]],cars:46,fly:40},
 docks:{name:'docks',neon:[AM,OR,TE,GN,CY],lamp:[1,.44,.12],styles:[5,3,5,1,3],h:[9,30],open:.46,lit:.72,signs:.55,clutter:1.5,marks:['stack','crane','round'],fogLo:[.074,.041,.019],fogHi:[.034,.030,.025],sky:[.010,.009,.009],amb:[.13,.115,.105],low:[.32,.175,.075],dens:.0031,wall:[[.24,.12,.07],[.20,.19,.16],[.13,.17,.16],[.28,.17,.08]],cars:30,fly:18}};
// two more places of the game: the river bank (cold blue, amber lamps, low old houses between towers) and the fair (hot orange and gold, tall slabs)
MOODS.ufer=Object.assign({},MOODS.bank,{name:'ufer',neon:[CY,AM,BU,TE,CY],lamp:[1,.66,.30],styles:[0,1,3,1,2,3],h:[10,30],open:.56,signs:.8,marks:['twins','round','pencil'],fogLo:[.026,.052,.072],fogHi:[.010,.034,.070],sky:[.004,.014,.030],amb:[.07,.115,.175],low:[.17,.17,.18],dens:.0029,cars:34,fly:30});
MOODS.messe=Object.assign({},MOODS.bank,{name:'messe',neon:[OR,AM,VI,AM,CY],lamp:[1,.52,.18],styles:[2,0,4,1,2],h:[20,52],signs:1,marks:['pencil','mast','round'],fogLo:[.078,.034,.026],fogHi:[.036,.019,.034],sky:[.013,.006,.012],amb:[.125,.095,.115],low:[.31,.155,.09]});
const WORDS='NUDELOX ZOMBRIK KLYRRA TAUNOX FLUMMO QWERFT MOKKULA DROHNIX NEBBIX VRUMMEL GLIMMO SOSSKA APFLUX RUMSA ZIPPEL OZOLU KNIRPA BRIZZ'.split(' ');
const ROW={ // len = chunk length, z = band of depth
 near:{len:72},mid:{len:120},far:{len:300},sky:{len:1200}};
const RL=72,riverAt=(seed,x)=>{const k=Math.floor(x/RL);return((k+seed%9)%11+11)%11===7;},operaAt=(seed,k)=>((k+seed%9)%11+11)%11===3;
const riverIn=(seed,a,b)=>{for(let k=Math.floor(a/RL);k*RL<b;k++)if(riverAt(seed,k*RL+1))return true;return false;};
const DK=[.10,.10,.115],MT=[.16,.165,.18],BL=[.05,.05,.06];
function chunk(seed,row,i,mood,portrait){
 const R=rng((seed*7919+i*104729+({near:1,mid:2,far:3,sky:4})[row]*1299709)>>>0),M=mood,L=ROW[row].len,X0=i*L,big=[],det=[],cb=[],cd=[],glow=[];
 const add=(a,x,y,z,sx,sy,sz,k,c,e=0,tx=0,tz=0,yaw=0,ex=0,s=R())=>a.push(x,y,z,k,sx,sy,sz,s,c[0],c[1],c[2],e,tx,tz,yaw,ex);
 const box=(...a)=>add(big,...a),dbox=(...a)=>add(det,...a),cyl=(...a)=>add(cb,...a),dcyl=(...a)=>add(cd,...a);
 const lamp=(x,y,z,halo,c,p,splat,bl=0)=>glow.push(x,y,z,halo,c[0]*p,c[1]*p,c[2]*p,splat,bl,R());
 const tint=(c,k=.25)=>{const m=1-k/2+k*R();return[c[0]*m*(1+.08*(R()-.5)),c[1]*m,c[2]*m*(1+.08*(R()-.5))];};
 const aerial=(x,y,z,h,red=true)=>{dcyl(x,y,z,.22,h,.22,1,MT);for(let k=1;k<4;k++)if(R.c(.6))dbox(x,y+h*k*.22,z,1.6-.3*k,.1,.1,1,MT);if(red){dbox(x,y+h,z,.5,.6,.5,2,[1,.10,.02],7);lamp(x,y+h+.3,z,5.5,[1,.12,.02],1.6,0,1);}};
 // word: letters as tiles. up = stacked, yaw = where it looks
 const word=(x,y,z,s,c,yaw,up,e=5)=>{const w=R.of(WORDS),n=w.length,cs=Math.cos(yaw),sn=Math.sin(yaw),id=R(),W=up?s*1.05:n*s*.86,H=up?n*s*1.12:s*1.35;
  for(let k=0;k<n;k++){const u=up?0:(k-(n-1)/2)*s*.86,v=up?(n-1-k)*s*1.12:0;dbox(x+u*cs,y+v,z-u*sn,up?s*1.05:s*.86,up?s*1.12:s*1.35,.35,3,c,e,0,0,yaw,w.charCodeAt(k)-65,R.c(.05)?.95+R()*.05:id*.9);}
  dbox(x-.3*sn,y-.25,z-.3*cs,W+.5,H+.5,.35,1,BL,0,0,0,yaw);
  lamp(x+sn*1.5,y+H/2,z+cs*1.5,s*2.6+3,c,1.15,Math.max(12,s*5.5+W*.4),0);return[W,H];};
 const screen=(x,y,z,w,h,yaw,c)=>{const sn=Math.sin(yaw),cs=Math.cos(yaw);dbox(x,y,z,w,h,.5,4,c,1.5,0,0,yaw,R.n(4));lamp(x+sn*2,y+h/2,z+cs*2,h*1.1,c,.9,w*1.9);for(let k=-1;k<2;k+=2)dbox(x+k*w*.35*cs-sn*.6,y-1.2,z-k*w*.35*sn-cs*.6,.25,h+2,.25,1,MT,0,0,0,yaw);};
 const roof=(x,y,z,w,d,rich)=>{ // parapet and clutter
  dbox(x,y,z+d/2-.2,w+.3,1,.4,1,MT);dbox(x,y,z-d/2+.2,w+.3,1,.4,1,MT);dbox(x-w/2+.2,y,z,.4,1,d,1,MT);dbox(x+w/2-.2,y,z,.4,1,d,1,MT);
  const n=Math.round((3+R.n(5))*rich*M.clutter);for(let k=0;k<n;k++){const px=x+R.r(-.4,.4)*w,pz=z+R.r(-.4,.4)*d,t=R();
   if(t<.4){const a=R.r(1.4,4),b=R.r(1,2.4);dbox(px,y,pz,a,b,R.r(1.4,3),1,tint(MT,.5));dcyl(px,y+b,pz,1.1,.25,1.1,1,DK);}
   else if(t<.6)dbox(px,y+.4,pz,R.r(3,w*.6),.7,.8,1,tint(MT,.4));
   else if(t<.72){dcyl(px,y+1.6,pz,2.6,3,2.6,1,[.17,.11,.08]);dcyl(px,y+4.6,pz,2.8,1,2.8,1,DK,0,.9,.9);for(let q=0;q<4;q++)dbox(px+(q&1?1:-1)*.9,y,pz+(q&2?1:-1)*.9,.18,1.7,.18,1,MT);}
   else if(t<.86)aerial(px,y,pz,R.r(5,14));else dcyl(px,y,pz,.7,R.r(1.5,3.4),.7,1,MT);}
 };
 // a house of the near rows: zf = front plane, side = +1 row at the back (looks to +z), -1 row before it
 const house=(x,w,d,h,side,st)=>{const zf=-17*side,wall=tint(R.of(M.wall),.4);let y=0,W=w,D=d,z=zf-side*d/2;const tiers=h>38?1+R.n(3):1+R.n(2),FH=[3.6,3.5,3.6,3.9,3.6,4.6][st];
  for(let t=0;t<tiers;t++){let H=t===tiers-1?h-y:h*R.r(.35,.6)/(t+1);if(H<FH*2)H=FH*2;H=Math.round(H/FH)*FH+(y===0?5.2:0);box(x,y,z,W,H,D,0,wall,t===0?1:0,0,0,0,st);
   const f=z+side*D/2,ev=st===3?FH:FH*(2+R.n(3));
   for(let k=y===0?5.2:FH;k<H-1;k+=ev)if(st!==0||R.c(.3))dbox(x,y+k-.18,z,W+(st===3?.5:.9),st===3?.22:.4,D+(st===3?.5:.9),1,tint(wall,.3)); // ledges
   if(st===4||st===2)for(let k=0;k<=4;k++)if(R.c(.7))dbox(x-W/2+W*k/4,y,f,.5,H+1,.9,1,tint(wall,.2)); // fins
   if(st!==0){const n=1+R.n(3);for(let k=0;k<n;k++){const px=x+R.r(-.46,.46)*W;dcyl(px,y,f+side*.3,.35,H,.35,1,tint(MT,.6));for(let q=3;q<H;q+=6)dbox(px,y+q,f+side*.25,.6,.15,.5,1,MT);}} // pipes
   const cols=Math.floor(W/3),rows=Math.floor((H-6)/FH);if(st===1||st===3||st===5)for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){const q=R();if(q<.13*M.clutter){const px=x-W/2+W*(a+.5)/cols,py=y+(y===0?5.2:0)+b*FH+.1;dbox(px,py,f+side*.45,1,.75,.7,1,[.26,.26,.25]);}
     else if(q>.93&&st!==5){const px=x-W/2+W*(a+.5)/cols,py=y+(y===0?5.2:0)+b*FH;dbox(px,py,f+side*.7,2.6,.2,1.4,1,DK);for(let g=0;g<5;g++)dbox(px-1.2+.6*g,py,f+side*1.35,.07,1.1,.07,1,MT);dbox(px,py+1.05,f+side*1.35,2.6,.08,.08,1,MT);}}
   if(R.c(.35)&&t===tiers-1&&h>30){const c=R.of(M.neon);dbox(x,y+H-.9,z,W+.7,.22,D+.7,2,c,2.4);lamp(x,y+H,f+side*1,6,c,.6,W*.8);}
   y+=H;const top=y;if(t<tiers-1){roof(x,top,z,W,D,.5);W*=R.r(.6,.85);D*=R.r(.6,.85);z=zf-side*(d/2+(d-D)*.25);}else roof(x,top,z,W,D,1.3);}
  if(st===3&&R.c(.6)){dbox(x,y,z,W*.96,5,D*.96,1,[.09,.07,.075],0,.12,.75);} // old roof
  // shop: awning with a light under it
  for(let k=0;k<Math.floor(w/7);k++){const c=R.c(.6)?WW:R.of(M.neon),px=x-w/2+3.5+k*7;if(R.c(.6)){dbox(px,4.1,zf+side*1,5.2,.18,2,1,tint(DK,.8));dbox(px,3.95,zf+side*1.9,5.2,.14,.1,2,c,3);lamp(px,3.4,zf+side*2,3.5,c,.55,8);}else if(R.c(.5*M.signs))word(px,4.2,zf+side*.5,1.2,R.of(M.neon),side>0?0:Math.PI,false,4);}
  // signs and screens. Flat for the sideways flight, blades for the canyon
  const c=R.of(M.neon),n=Math.round((portrait?(h>24?2:1):h>30?1.4:.7)*M.signs+R()*.9);let yw=Math.max(9,h*.25);
  for(let k=0;k<n&&yw<h-10;k++){const cc=R.of(M.neon);if(R.c(portrait?.85:.38)){const s=R.r(1.7,2.9);const X=x+(portrait?-1:R.c(.5)?1:-1)*(w/2-.6)*(portrait?R.r(-.9,.9):1);const q=portrait?word(X,yw,zf+side*(s*.6+.5),s,cc,-Math.PI/2,true):word(X,yw,zf+.9,s,cc,0,true);yw+=q[1]+5;}
   else if(!portrait&&R.c(.30)&&w>17){const sw=R.r(10,Math.min(17,w-4)),sh=sw*.6;screen(x+R.r(-.1,.1)*w,yw,zf+.9,sw,sh,0,cc);yw+=sh+5;}
   else if(portrait&&R.c(.5)){screen(x-w/2-.6,yw+6,zf-side*7,11,7,-Math.PI/2,cc);yw+=13;}
   else{const s=R.r(1.6,3);const q=word(x+R.r(-.12,.12)*w,yw,zf+side*.9,Math.min(s,w/8),cc,side>0?0:Math.PI,false);yw+=q[1]+6;}}
  if(R.c(.25*M.signs)&&!portrait){const s=Math.min(3.6,w/7.5);word(x,y+1.6,z,s,R.of(M.neon),0,false);}
 };
 const cable=(x0,y0,z0,x1,y1,z1)=>{for(let k=0;k<4;k++){const a=(k+.5)/4,s=4*a*(1-a);dbox(x0+(x1-x0)*a,y0+(y1-y0)*a-1.4*s,z0+(z1-z0)*a,.09,.09,Math.abs(z1-z0)/4+.1,1,BL);}};
 const opera=(x,side)=>{const z=-17*side-side*13,c=[.40,.27,.15],y0=1.2;box(x,0,z,50,1.2,28,1,[.2,.19,.18]);box(x,y0,z-side*3,40,17,17,0,c,0,0,0,0,3,.31);box(x,y0,z+side*4,22,14,9,0,c,0,0,0,0,3,.33);box(x-21,y0,z-side*3,8,11,14,0,c,0,0,0,0,3);box(x+21,y0,z-side*3,8,11,14,0,c,0,0,0,0,3);
  dbox(x,y0+14,z+side*4,23.4,1,10.4,1,c);dbox(x,y0+15,z+side*4,22.6,5.2,9.6,1,[.42,.29,.17],1,.995,0);dbox(x,y0+17,z-side*3,41,.9,18,1,c);dbox(x,y0+18,z-side*3,30,7,14,1,[.12,.24,.20],.5,.35,.5);dbox(x,y0+18,z-side*1,18,7.6,12,1,[.40,.28,.17],.8,.995,0); // gable, copper roof, second gable
  for(let k=0;k<8;k++){dcyl(x-9.8+2.8*k,y0+1,z+side*9,.95,11.5,.95,1,[.42,.31,.19],0,.12,.12);}dbox(x,y0+.2,z+side*9,22,.8,2.4,1,c);dbox(x,y0+12.5,z+side*9,22.6,1.4,2.2,1,c);dcyl(x,y0+22,z+side*1,1.6,3.5,1.6,1,[.13,.20,.17],0,.6,.6);
  for(let k=0;k<5;k++)lamp(x-20+10*k,2.5,z+side*11,3.5,[1,.55,.2],1.15,17);for(let k=0;k<7;k++){const X=x-8.4+2.8*k;dbox(X,y0+1.2,z+side*8.6,1.7,4.6,.3,2,[1,.52,.18],.55);dbox(X,y0+6.7,z+side*8.6,1.6,4,.3,2,[1,.52,.18],.36);dbox(X,y0+3.4,z+side*8.8,1.7,.12,.2,1,BL);dbox(X,y0+1.2,z+side*8.8,.1,9.4,.2,1,BL);}for(let k=0;k<9;k++)dbox(x-6+1.5*k,y0+15.3,z+side*8.7,.5,1+2.8*(1-Math.abs(k-4)/4.4),.5,1,[.55,.42,.27],1.6);lamp(x,y0+16,z+side*12,0,[1,.6,.25],1,14);};
 // the little drinks kiosk of Frankfurt
 const kiosk=(x,z,side)=>{dbox(x,0,z,3.4,2.7,2.4,1,tint(R.of(M.wall)));dbox(x,2.7,z+side*.4,4.2,.2,3.6,1,DK);dbox(x,1.1,z+side*1.22,2.6,1.2,.1,2,[1,.60,.26],.42);dbox(x,1.1,z+side*1.3,.12,1.2,.1,1,BL);lamp(x,1.7,z+side*1.9,3,WW,.6,7);};

 if(row==='near'){
  const river=riverAt(seed,X0+1),op=!river&&operaAt(seed,i);
  for(const side of portrait?[1,-1]:[1]){
   if(!river){let x=13;if(op&&side===1){opera(x+27,1);x=13+54;kiosk(60,-14.5,1);}
    while(x<L-9){const w=Math.min(R.r(14,27),L-x);const low=R.c(M.open),h=(portrait?1.75:1)*(low?R.r(10,20):R.r(M.h[0],M.h[1]))*(portrait&&R.c(.25)?1.4:1);house(x+w/2,w-.6,R.r(16,26),h,side,R.of(M.styles));x+=w;}}
   for(let k=0;k<4;k++){const x=k*18+7,z=-11.5*side;if(!portrait||true){dcyl(x,0,z,.22,8.5,.22,1,MT);dbox(x,8.4,z+side*1.1,.18,.16,2.6,1,MT);dbox(x,8.25,z+side*2.1,.6,.14,1.1,2,M.lamp,9);lamp(x,8,z+side*2.1,5.5,M.lamp,1.25,15);}
    if(!river){const t=R();if(t<.35)dcyl(x+R.r(3,12),0,-13.5*side,.7,1.1,.7,1,DK);else if(t<.6)kiosk(x+R.r(4,11),-14.4*side,side);else if(t<.8){const px=x+8;dbox(px,0,-14*side,4.5,.2,1.6,1,MT);dbox(px,2.5,-14*side,4.8,.16,1.9,1,DK);dbox(px-2,0,-14*side,.12,2.5,.12,1,MT);dbox(px+2,0,-14*side,.12,2.5,.12,1,MT);dbox(px,2.3,-14*side,4,.1,.3,2,IC,2.5);lamp(px,2.2,-14*side,3,IC,.5,7);}}}
  }
  if(!river&&!portrait&&R.c(.5))cable(6,13,-17,6,11,9);
  if(river){ // the avenue is the first bridge; more bridges behind
   for(const z of[-15.4,15.4]){dbox(36,0,z,72,1.1,.35,1,[.2,.19,.18]);for(let k=0;k<24;k++)dbox(1.5+3*k,1.1,z,.3,.5,.3,1,[.2,.19,.18]);}
   for(const x of[.5,71.5])for(const s of portrait?[-1,1]:[-1]){dbox(x,0,s*108,1,1.6,184,1,[.2,.19,.18]);for(let k=0;k<7;k++){const z=s*(24+k*26);dcyl(x,1,z,.2,4,.2,1,MT);dbox(x,5,z,.7,.5,.7,2,M.lamp,8);lamp(x,5.2,z,6,M.lamp,1.2,k?0:16);}}
   const iron=(z,dy,col,c)=>{dbox(36,dy,z,74,.6,5,1,col);for(const s of[-2.4,2.4])for(let k=0;k<12;k++){const a=(k+.5)/12,h=11*4*a*(1-a);dbox(a*72,dy+h,z+s,6.4,.5,.4,1,col);dbox(a*72,dy,z+s,.22,h,.22,1,col);if(k%2)lamp(a*72,dy+2.6,z+s,4,c,.8,0);if(k%2)dbox(a*72,dy+2.4,z+s,.4,.4,.4,2,c,6);}
    for(const p of[18,54])box(p,-1,z,3,dy+1,7,1,[.2,.18,.16]);};
   iron(-62,6,[.12,.16,.17],M.lamp);
   for(const z of[-150,-255,-390]){const c=z===-255?R.of(M.neon):M.lamp;box(36,5,z,76,1.4,9,1,[.17,.16,.16]);for(const p of[9,27,45,63]){box(p,-1,z,4,6,10,1,[.18,.17,.16]);}for(let k=0;k<9;k++){dbox(4+8*k,8.5,z+4,.5,.4,.5,2,c,7);lamp(4+8*k,8.6,z+4,6,c,1.1,0);dcyl(4+8*k,6,z+4,.2,2.5,.2,1,MT);}}
  }}
 const tower=(x,z,w,d,h,st,y=0,yaw=0,c=R.of(M.wall),e=0)=>box(x,y,z,w,h,d,0,tint(c,.4),e,0,0,yaw,st);
 const crown=(x,y,z,w,d,c,p=2)=>{dbox(x,y,z,w+.8,.5,d+.8,2,c,p);lamp(x,y+.5,z+d/2+2,w*.45,c,1,0);};
 const mids=(z0,z1,nz,wr,hr,cl)=>{const step=(z1-z0)/nz;for(let r=0;r<nz;r++)for(const side of portrait?[1,-1]:[1]){let x=R.r(0,8);while(x<L-10){const w=R.r(wr[0],wr[1]);if(!riverIn(seed,X0+x-4,X0+x+w+4)&&R.c(.86)){const d=R.r(wr[0],wr[1]),tall=R.c(.25),h=tall?R.r(hr[1]*.7,hr[1]):R.r(hr[0],hr[1]*.6),z=side*(z0+step*(r+R.r(.25,.75))),st=R.of(M.styles);
    const t=R.c(.5)&&h>30;tower(x+w/2,z,w,d,t?h*.7:h,st);if(t)tower(x+w/2,z,w*.7,d*.7,h*.3,st,h*.7);const W=t?w*.7:w;
    if(cl){dbox(x+w/2,h,z,W*.4,3,W*.3,1,MT);if(R.c(.5))aerial(x+w/2+R.r(-.2,.2)*W,h,z,R.r(8,20),h>30);if(h>26&&R.c(.30))crown(x+w/2,h-1.2,z,W,t?d*.7:d,R.of(M.neon),1.5);
     if(R.c(.30*M.signs))word(portrait?x-1:x+w/2,h*R.r(.38,.6),portrait?z:z+d/2+1.2,Math.min(4.2,w/7),R.of(M.neon),portrait?-Math.PI/2:0,!portrait&&R.c(.3),3);}
   }x+=w+R.r(2,14);}}};
 const MARK={
  pencil(x,z){const g=[.27,.13,.105];tower(x,z,62,46,26,4,0,0,g,0);tower(x,z,40,40,150,4,0,0,g,2.1);cyl(x,150,z,38,26,38,0,g,2.1,0,0,0,4);dbox(x,176,z,40,2.4,40,1,g);box(x,178,z,39,42,39,1,[1.5,1.05,.62],0,.985,.985,0,0,.5);dbox(x-14,178,z+20,1,1,1,2,WW,0);dbox(x,150,z,40.8,.7,40.8,2,WW,2);dbox(x,176,z,40.8,.7,40.8,2,WW,2.6);dbox(x,219,z,1.2,3,1.2,2,WW,7);lamp(x,221,z,16,WW,2,0);lamp(x,180,z+24,26,WW,.7,0);},
  twins(x,z){for(const s of[-1,1]){const g=[.13,.17,.21],h=s<0?155:158,X=x+s*27,Z=z+s*9;tower(X,Z,29,29,h,0,0,.62,g,3);tower(X,Z,34,20,h-7,0,0,.62,g,3);tower(X,Z,20,34,h-7,0,0,.62,g,3);crown(X,h-7,Z,27,27,[.45,.72,1],1.2);aerial(X,h,Z,9);}tower(x,z,84,40,17,2);},
  mast(x,z){const g=[.27,.26,.24];tower(x-14,z,17,27,176,2,0,0,g,2.1);tower(x+13,z+3,19,24,205,2,0,0,g,2.1);tower(x,z-6,24,20,222,1,0,0,g,2.1);for(const[a,b,c]of[[-14,176,17],[13,205,19],[0,222,20]]){crown(x+a,b,z,c,20,[1,.62,.12],2);}cyl(x,222,z-6,3.2,14,3.2,1,MT);cyl(x,236,z-6,1.9,48,1.9,8,MT);dbox(x,284,z-6,1.6,1.6,1.6,2,[1,.10,.02],8);lamp(x,285,z-6,15,[1,.12,.02],2.4,0,1);lamp(x,250,z-6,8,[1,.12,.02],1.4,0,1);tower(x,z,70,52,20,1);},
  round(x,z){const g=[.12,.16,.20];cyl(x,0,z,36,188,36,0,g,2.8,0,0,0,0);tower(x+19,z-3,26,30,158,2);cyl(x,188,z,30,6,30,0,g,0,0,0,0,2);dcyl(x,186.5,z,37.5,.9,37.5,2,[.2,.7,1],2.4);lamp(x,188,z+19,20,[.2,.7,1],1.2,0);cyl(x,194,z,2,34,2,1,MT);lamp(x,229,z,11,[1,.12,.02],2,0,1);},
  stack(x,z){for(const s of[-1,0,1]){cyl(x+s*22,0,z,11,118+s*9,11,8,MT,0,.35,.35);lamp(x+s*22,119+s*9,z,12,[1,.12,.02],2,0,1);}tower(x,z+14,92,30,36,5);for(let k=0;k<4;k++){const c=[1,.42,.10];dbox(x-36+24*k,20,z+29.4,10,7,.6,2,c,1.2);lamp(x-36+24*k,24,z+32,14,c,1.2,0);}},
  crane(x,z){for(const s of[-1,1]){const X=x+s*46,c=[.34,.20,.05];for(const a of[-9,9])for(const b of[-7,7])box(X+a,0,z+b,1.6,58,1.6,1,c);box(X,58,z,24,4,17,1,c);box(X,62,z+22,4.5,3,92,1,c);box(X,62,z,5,20,5,1,c,0,.7,.7);for(let k=0;k<5;k++)lamp(X,60,z-16+18*k,8,k%2?M.lamp:[1,.12,.02],1.5,0,k%2?0:1);for(let k=0;k<9;k++)box(X-22+R.n(4)*13,(k%3)*2.6,z+22+R.n(3)*4,12,2.5,2.5,1,R.of([[.28,.10,.05],[.06,.17,.24],[.26,.22,.10],[.08,.20,.14]]));}}};
 const mark=(m,x,z)=>{const at=[big.length,det.length,cb.length,cd.length,glow.length];MARK[m](x,z);if(portrait)return;const q=m==='mast'?.67:m==='crane'?1.5:m==='stack'?1:.74;[big,det,cb,cd].forEach((a,i)=>{for(let k=at[i];k<a.length;k+=16){a[k]=x+(a[k]-x)*q;a[k+1]*=q;a[k+2]=z+(a[k+2]-z)*q;a[k+4]*=q;a[k+5]*=q;a[k+6]*=q;}});for(let k=at[4];k<glow.length;k+=10){glow[k]=x+(glow[k]-x)*q;glow[k+1]*=q;glow[k+2]=z+(glow[k+2]-z)*q;}};
 if(row==='mid')mids(-62,-205,portrait?3:3,[20,38],[18,portrait?120:62],true);
 if(row==='far'){mids(-250,-560,4,[26,48],[24,portrait?150:84],true);const m=M.marks[((i+seed)%M.marks.length+M.marks.length)%M.marks.length];let x=150;for(const t of[150,90,210,50,250])if(!riverIn(seed,X0+t-52,X0+t+52)){x=t;break;}
  if(!riverIn(seed,X0+x-52,X0+x+52)){const z=portrait?-120:m==='crane'?-300:m==='stack'?-400:-480; // free the lot, then set the landmark
   for(let k=big.length-16;k>=0;k-=16)if(Math.abs(big[k]-x)<(m==='crane'?95:58)&&Math.abs(big[k+2]-z)<42||(!portrait&&big[k+2]>z&&Math.abs(big[k]-x)<(m==='crane'?85:46)&&big[k+5]>(m==='crane'?26:45))){const bx=big[k],bz=big[k+2];big.splice(k,16);for(const a of[det,cd])for(let q=a.length-16;q>=0;q-=16)if(Math.abs(a[q]-bx)<26&&Math.abs(a[q+2]-bz)<26)a.splice(q,16);for(let q=glow.length-10;q>=0;q-=10)if(Math.abs(glow[q]-bx)<26&&Math.abs(glow[q+2]-bz)<26)glow.splice(q,10);}
   mark(m,x,z);}}
 if(row==='sky')mids(-820,-2100,5,[40,85],[26,portrait?190:130],false);if(portrait&&row==='sky')for(const s of[-1,1])mark(M.marks[(i+(s>0)+20)%M.marks.length],s>0?620:R.r(150,400),s>0?R.r(-22,22):-R.r(120,190));
 const f=a=>new Float32Array(a);return{x0:X0,box:f(big.concat(det)),nBig:big.length/16,cyl:f(cb.concat(cd)),cBig:cb.length/16,glow:f(glow)};
}
const api={MOODS,ROW,WORDS,rng,chunk,riverAt,RL};if(typeof module!=='undefined')module.exports=api;else window.CITYBUILD=api;})();
