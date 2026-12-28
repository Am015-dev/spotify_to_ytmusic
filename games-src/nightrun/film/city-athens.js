// Nightrun city: ATHINA, night, the year 2099. Same instances as city-build.js: chunk(seed, row, index) -> numbers. Loaded after city-build.js and city-glsl.js, before CITY.make.
// The whole ground is sea (mood.sea), land stands on it as terraces. The rock with the temple is in the row 'sky', which moves slowly (mood.slow), so it is always in the picture.
(function(){
const G_=typeof window!=='undefined'?window:global,B=G_.CITYBUILD||require('./city-build.js'),GL=G_.CITYGLSL||require('./city-glsl.js');
const CY=[.05,.62,1],VI=[.42,.16,1],AM=[1,.46,.07],TE=[.03,.85,.62],WW=[1,.62,.26],GOLD=[1,.55,.17];
B.MOODS.athens={name:'athens',neon:[CY,VI,AM,TE,CY],lamp:[1,.54,.20],styles:[6],h:[6,13],open:1,lit:.8,signs:1,clutter:1,marks:[],fogLo:[.048,.027,.085],fogHi:[.026,.016,.070],sky:[.006,.006,.026],amb:[.056,.050,.118],low:[.13,.085,.15],dens:.0008,wall:[[.41,.39,.45]],cars:0,fly:12,
 sea:[-1e9,1e9,0,0],dry:1,pitch:-24.5,slow:(cx,P)=>P?150*(1-Math.exp(-cx/9000)):cx*.12};
// ten letters the Latin alphabet does not have, as strokes on the 4 x 6 grid of city.js
B.GLYPH=[['00','06','46'],['00','26','40','00'],['16','36','45','41','30','10','01','05','16','|','13','33'],['00','26','40'],['06','46','|','13','33','|','00','40'],['00','06','46','40'],['46','06','23','00','40'],['26','20','|','15','35','44','42','31','11','02','04','15'],['26','20','|','06','04','12','32','44','46'],['00','10','11','03','05','16','36','45','43','31','30','40']];
const LET='ABCDEFGHIJKLMNOPQRSTUVWXYZΓΔΘΛΞΠΣΦΨΩ',WORDS='NYXTΩΞ KYMAΛOΞ ΦΩΣTPAΞ ΨAPOΛIΞ ZEΦYPOΞ ΓAΛAΞO ΔPOMIΞ ΛAMΠYΞ ΘAΛAΣΣIΞ ΩKTANOΞ ΞENYXTO ΠΛΩPA ΣΦIΓΞA ΔIΨOΣ'.split(' ');
// shader: letters, plain white walls with small deep windows (style 6), rock (kind 9), stars, no rain rings on the dry sea
const miss=[],put=(k,a,b)=>{if(!GL[k].includes(a))miss.push(k+': '+a);GL[k]=GL[k].replace(a,b);};
put('BOXF','/27.,f.y)',`/${27+B.GLYPH.length}.,f.y)`);
put('BOXF',':vec4(5.,4.6,.36,.15);',':st==5?vec4(5.,4.6,.36,.15):vec4(2.9,3.2,.17,.24);');
put('BOXF','st==4?.42:.22)*litK','st==4?.42:st==5?.22:.34)*litK');
put('BOXF','bool onAve=abs(P.z)<15.;','bool sea=river.x<-9e8,onAve=!sea&&abs(P.z)<15.;');
put('BOXF','if(dist<150.){float a','if(dist<150.&&!sea){float a');
put('BOXF',' else if(k==5){',` else if(k==9){ // rock, lit from below by the lamps at its foot
   vec2 q=wp+vec2(L.y*(.5*sin(seed*20.)),seed*40.),l=vec2(-3.4,-2.2);float hh=L.y/S.y;
   #define RK(p) (nz((p)*vec2(.0052,.0040)).x*.9+nz((p)*vec2(.0125,.0085)).y*.55+nz((p)*vec2(.034,.026)).z*.22)
   float a=RK(q),rl=clamp(.5+(a-RK(q+l))*5.5,0.,1.),led=smoothstep(.0,.05,abs(nz(q*vec2(.0045,.020)).w-.5)),fine=nz(q*.09).x;float f=(.12+1.25*rl)*(.45+.55*led)*(.6+.75*fine)*mix(.55,1.1,smoothstep(.55,1.05,a));
   vec3 up=vec3(1.,.50,.15)*K.z*(.35+1.1*exp(-hh*1.7)+.35*smoothstep(.7,1.,hh))*(roof?.12:1.)*(.45+1.1*smoothstep(.35,.65,nz(q*.0041).y));c=col*f*(lights(P,n)+up);}
 else if(k==5){`);
put('BOXF','c=bc*l*(1.-F)+rs*F*1.35;','if(sea){F*=.55;float w2=nz(q*vec2(1.3,.95)+T*vec2(.05,.03)).x+nz(q*vec2(1.0,1.5)-T*.045).y;c=max(l-amb-low*.8,0.)*(.012+.22*smoothstep(1.22,1.5,w2)*smoothstep(260.,60.,dist));}else c=vec3(0);c+=bc*l*(1.-F)+rs*F*1.35;');
put('SKYF','c*=.62+.75*cl;',`c*=.62+.75*cl;if(star>.5){vec2 s=vec2(atan(d.x,-d.z),asin(d.y))*95.,g=floor(s);vec3 r=fract(sin(vec3(dot(g,vec2(127.1,311.7)),dot(g,vec2(269.5,183.3)),dot(g,vec2(419.2,371.9))))*43758.5453);
  c+=vec3(.75,.85,1.)*step(.86,r.x)*(.05+.5*r.y*r.y*r.y)*smoothstep(.13,.03,length(fract(s)-.2-.6*r.yz))*(1.-.85*cl)*smoothstep(.03,.12,h);c+=vec3(.040,.010,.085)*exp(-h*7.)*(.5+.9*n);}`);
put('SKYF','uniform float T,cx,flip;','uniform float T,cx,flip,star;');

const DK=[.10,.10,.12],MT=[.17,.17,.20],BL=[.04,.04,.055],STONE=[.20,.17,.18],PAVE=[.17,.145,.15],GREEN=[.030,.050,.040],PI=Math.PI;
const fr=x=>x-Math.floor(x);
// how high the hill is at a place along the flight: 0 = valley open to the sea, 1 = hill
const hill=(seed,x)=>{const a=.5+.5*Math.sin(x*.0101+seed*.7+.9),b=.5+.5*Math.sin(x*.0237+seed);return Math.min(1,Math.max(0,a*.85+b*.3-.06));};
const bend=x=>9*Math.sin(x*.017)+5*Math.sin(x*.041+1);
const basin=(seed,i)=>{const k=((i+seed)%7+7)%7;return k===2||k===3;};   // phone: here the lane becomes a harbour (seed 7: blocks 2, 3, 9, 10 ...)
function athens(seed,row,i,M,portrait){
 const R=B.rng((seed*7919+i*104729+({near:1,mid:2,far:3,sky:4})[row]*1299709+555)>>>0),L=B.ROW[row].len,X0=i*L,big=[],det=[],cb=[],cd=[],glow=[];
 let F=null;   // a turned place: [x, z, yaw], used by rock and temple
 const add=(a,x,y,z,sx,sy,sz,k,c,e=0,tx=0,tz=0,yaw=0,ex=0,s=R())=>{if(F){const C=Math.cos(F[2]),S=Math.sin(F[2]);[x,z]=[F[0]+C*x+S*z,F[1]-S*x+C*z];yaw+=F[2];}a.push(x,y,z,k,sx,sy,sz,s,c[0],c[1],c[2],e,tx,tz,yaw,ex);};
 const box=(...a)=>add(big,...a),dbox=(...a)=>add(det,...a),cyl=(...a)=>add(cb,...a),dcyl=(...a)=>add(cd,...a);
 const lamp=(x,y,z,halo,c,p,splat=0,bl=0)=>{if(F){const C=Math.cos(F[2]),S=Math.sin(F[2]);[x,z]=[F[0]+C*x+S*z,F[1]-S*x+C*z];}glow.push(x,y,z,halo,c[0]*p,c[1]*p,c[2]*p,splat,bl,R());};
 const tint=(c,k=.25)=>{const m=1-k/2+k*R();return c.map(v=>v*m);};
 const word=(x,y,z,s,c,yaw,up,e=4.2)=>{const w=R.of(WORDS),n=w.length,cs=Math.cos(yaw),sn=Math.sin(yaw),id=R(),W=up?s*1.05:n*s*.86,H=up?n*s*1.12:s*1.35;
  for(let k=0;k<n;k++){const u=up?0:(k-(n-1)/2)*s*.86,v=up?(n-1-k)*s*1.12:0;dbox(x+u*cs,y+v,z-u*sn,up?s*1.05:s*.86,up?s*1.12:s*1.35,.3,3,c,e,0,0,yaw,LET.indexOf(w[k]),id*.9);}
  dbox(x-.3*sn,y-.2,z-.3*cs,W+.4,H+.4,.3,1,BL,0,0,0,yaw);lamp(x+sn*1.5,y+H/2,z+cs*1.5,s*2.2+2,c,1,Math.max(10,s*5+W*.4));return[W,H];};
 const cypress=(x,y,z,h)=>{box(x,y,z,h*.24,h*.45,h*.24,1,tint(GREEN,.6),0,-.25,-.25,R()*1.5);box(x,y+h*.42,z,h*.29,h*.58,h*.29,1,tint(GREEN,.6),0,.92,.92,R()*1.5);};
 const bush=(x,y,z,s)=>{box(x,y,z,s*1.5,s,s*1.4,1,tint(GREEN,.7),0,.45,.45,R()*1.5);};
 // a white cube house. zf = front plane, side = which way it looks (+1: to +z). rich 0 far, 1 middle, 2 near
 const house=(x,y,zf,w,d,h,side,rich)=>{const z=zf-side*d/2,wall=tint(R.c(.14)?[.44,.29,.21]:R.c(.12)?[.24,.30,.46]:M.wall[0],.7),yaw=rich?R.r(-.05,.05):0,f=zf;box(x,y-3,z,w,h+3,d,0,wall,0,0,0,yaw,6);const t=y+h;
  if(rich<1){if(R.c(.4))box(x+R.r(-.2,.2)*w,t,z,w*.5,3,d*.5,0,wall,0,0,0,0,6);return;}
  const tile=R.c(.16);if(tile){box(x,t,z,w+.8,2.2,d+.8,1,tint([.26,.095,.06],.4),0,.12,.97,yaw);}
  else if(R.c(rich>1?.6:.45)){const a=R.r(.42,.62),s=R.c(.5)?1:-1;box(x+s*w*(1-a)/2,t,z-side*d*.18,w*a,3.1,d*.6,0,wall,0,0,0,yaw,6);if(rich>1)dbox(x+s*w*(1-a)/2,t+3.1,z-side*d*.18,w*a+.3,.3,d*.6+.3,1,wall);}
  if(rich<2){if(!tile&&R.c(.4))dbox(x+R.r(-.3,.3)*w,t,z+side*d*.25,1.4,1.6,1.4,1,MT);if(R.c(.10)){const c=R.of(M.neon);dbox(x,t-.5,f+side*.1,w*.8,.25,.2,2,c,2.2);lamp(x,t,f+side,5,c,.7);}return;}
  if(!tile){if(!portrait)dbox(x,t,zf-side*.15,w,.75,.3,1,wall,0,0,0,yaw);
   const q=R(),px=x+R.r(-.25,.25)*w,pz=z+side*d*.22;
   if(q<.40){for(const s of[-.6,.6])dbox(px+s,t,pz,.12,1.3,1,1,MT);dcyl(px,t+1.2,pz,1.5,1.7,1.5,1,[.46,.47,.50]);dbox(px+1.7,t+.2,pz,1.6,1.2,2,1,[.03,.05,.10],0,0,.7);} // water tank with sun panel
   else if(q<.75){const aw=Math.min(w*.7,6),c=R.of([[.42,.40,.42],[.10,.20,.42],[.42,.20,.08]]);dbox(px,t+2.5,pz,aw,.14,3.2,1,c,.12);for(let k=0;k<4;k++)dbox(px-aw/2+aw*(k+.5)/4,t+2.66,pz,aw/8,.03,3.2,1,[.5,.48,.5],.1);for(const s of[-1,1])dbox(px+s*aw*.47,t,pz+side*1.4,.12,2.5,.12,1,MT);dbox(px,t+2.3,pz+side*1.65,aw,.10,.10,2,WW,2.2);lamp(px,t+1.6,pz+side,2.8,WW,.6,6);} // roof terrace under an awning
   else if(q<.88){dbox(px,t,pz,.14,R.r(3,6),.14,1,MT);dbox(px,t+2.6,pz,1.7,.08,.08,1,MT);dbox(px,t+2.1,pz,1.2,.08,.08,1,MT);}}
  // front: door with its lamp, shutters, a balcony, an awning over the lane
  const dx=x+R.r(-.3,.3)*w,blue=tint([.05,.13,.34],.5);dbox(dx,y,f+side*.05,1.3,2.5,.25,1,blue);if(R.c(.55)){dbox(dx,y+2.8,f+side*.3,.3,.3,.3,2,M.lamp,5);lamp(dx,y+2.7,f+side*.8,2.6,M.lamp,.8,8);}
  if(!portrait&&R.c(.3)){const bx=x+R.r(-.2,.2)*w;dbox(bx,y+3.3,f+side*.6,3,.18,1.3,1,wall);dbox(bx,y+4.3,f+side*1.2,3,.07,.07,1,MT);dbox(bx,y+3.8,f+side*1.2,3,.07,.07,1,MT);}
  if(R.c(.34)){const c=R.c(.45)?WW:R.of(M.neon);dbox(x,y+2.9,f+side*.9,w*.7,.14,1.8,1,[.30,.28,.31],0,0,0,yaw);dbox(x,y+2.75,f+side*1.7,w*.7,.12,.1,2,c,2.6);lamp(x,y+2.2,f+side*1.6,3.2,c,.75,9);}
  else if(R.c(.14))dbox(x,t+.1,f+side*.15,w*.96,.16,.14,2,R.of(M.neon),2);
 };
 // little white church with a blue dome and a bell wall
 const church=(x,y,zf,side)=>{const z=zf-side*6,w=[.60,.57,.60];box(x,y-3,z,9,8.5,12,0,w,2,0,0,0,6);dcyl(x,y+5.5,z,6,2.2,6,1,w,.8);cyl(x,y+7.7,z,6.4,1.9,6.4,1,[.05,.16,.42],.9,.28,.28);cyl(x,y+9.6,z,4.6,1.3,4.6,1,[.05,.16,.42],.9,.75,.75);dbox(x,y+10.8,z,.18,1.9,.18,2,GOLD,2);dbox(x,y+11.8,z,1,.18,.18,2,GOLD,2);
  for(const s of[-1,1])dbox(x+s*1.5,y+5.5,zf-side*.5,.7,3,.9,1,w,1);dbox(x,y+8.5,zf-side*.5,3.8,.9,.9,1,w,1,.5,0);dbox(x,y,zf+side*.1,1.8,3.2,.3,2,WW,.7);lamp(x,y+4,zf+side*3,5,WW,1,14);lamp(x,y+9,z+side*4,8,WW,.5);};
 const post=(x,y,z,s,h=5)=>{dbox(x,y,z,.16,h,.16,1,MT);dbox(x,y+h,z,.55,.5,.55,2,M.lamp,6);lamp(x,y+h,z,4.6,M.lamp,1.05,s);};
 // a wooden fishing boat, l long, along x (or turned)
 const boat=(x,z,l,yaw=0)=>{const F0=F;F=[x,z,yaw];const c=R.of([[.46,.45,.48],[.05,.16,.36],[.36,.10,.06],[.08,.26,.24]]);dbox(0,-.3,0,l*.86,1.8,l*.30,1,c,.12,-.20,-.20);dbox(l*.44,.5,0,l*.24,1.4,l*.13,1,c,.12,-.2,-.5);dbox(0,1.45,0,l*1.05,.18,l*.36,1,[.48,.46,.48],.25);dbox(-l*.22,1.1,0,l*.26,1.7,l*.2,1,[.5,.48,.5]);dbox(-l*.22,1.7,l*.105,l*.2,.6,.06,2,WW,1.1);dbox(l*.12,1,0,.14,l*.55,.14,1,MT);dbox(l*.12,1+l*.55,0,.25,.25,.25,2,R.c(.5)?WW:CY,5);lamp(l*.12,1.4+l*.55,0,2.8,WW,.7);lamp(-l*.2,2,1.5,2.4,WW,.5,6);F=F0;};
 // a ferry with rows of lit windows
 const ferry=(x,z,l,yaw=0)=>{const F0=F;F=[x,z,yaw];const w=[.42,.42,.50];box(0,-1,0,l,l*.09+1,l*.17,1,[.05,.09,.20],0,-.04,-.1);box(-l*.04,l*.09,0,l*.8,l*.055,l*.15,1,w,.12);box(-l*.07,l*.145,0,l*.62,l*.05,l*.13,1,w,.12);box(l*.12,l*.195,0,l*.14,l*.035,l*.12,1,w,.12);box(-l*.2,l*.195,0,l*.06,l*.08,l*.05,1,[.05,.2,.4],.3,.2,.1);
  if(portrait){for(let k=0;k<6;k++)for(const s of[-1,1])dbox(-l*.32+l*.10*k,l*.195,s*l*.05,l*.055,l*.012,l*.018,1,[.50,.20,.06],.2);dbox(-l*.02,l*.196,0,l*.10,l*.03,l*.05,1,MT);for(let k=0;k<4;k++){dbox(-l*.36+l*.2*k,l*.196,0,.35,.6,.35,2,WW,4);lamp(-l*.36+l*.2*k,l*.21,0,3.5,WW,1);}dbox(l*.40,l*.09,0,l*.02,l*.02,l*.09,1,w);dbox(l*.44,l*.09,0,.3,2.5,.3,2,CY,3);}
  for(let r=0;r<2;r++){const n=(portrait?16:10)-3*r;for(let k=0;k<n;k++)if(R.c(.8))dbox(-l*.07+l*.6*((k+.5)/n-.5),l*(.108+.055*r),l*(.0755-.01*r),l*.018,l*.018,l*.004,2,WW,1.7);}dbox(0,l*.088,l*.086,l*.9,l*.004,.3,2,CY,1.6);lamp(-l*.05,l*.13,l*.14,l*.17,WW,.9);lamp(l*.3,l*.1,l*.14,l*.11,CY,.6);F=F0;};
 // THE temple, l long, standing on y, long side to the viewer and turned a little so that the gable shows
 const temple=(y,l,v)=>{const m=[.78,.62,.42],w=l*.44,h=l*.155,g=1.5;for(let k=0;k<3;k++)box(0,y+k*l*.012,0,l*(1.07-.02*k),l*.012,w+l*(.07-.02*k),1,m,g*.8);const y0=y+l*.036;
  box(0,y0,0,l*.80,h,w*.62,1,[.42,.22,.09],.8);                                                              // the hall inside, darker than the columns
  const n=v?11:13,k8=6,cr=l*.030;for(let k=0;k<n;k++)cyl(-l*.485+l*.97*k/(n-1),y0,w*.47,cr,h,cr,1,m,g*1.25,.16,.16);for(const s of[-1,1])for(let k=0;k<k8;k++)cyl(s*l*.485,y0,w*(.47-.94*k/k8)-(k?0:.001),cr,h,cr,1,m,g*1.25,.16,.16);
  box(0,y0+h,0,l*1.02,l*.042,w*1.03,1,m,g*1.15);box(0,y0+h+l*.042,0,l*1.05,l*.012,w*1.08,1,m,g*1.4);box(0,y0+h+l*.054,0,l*1.03,l*.068,w*1.05,1,[.50,.38,.26],g*.55,0,.99);
  for(const s of[-1,1])box(s*l*.517,y0+h+l*.056,0,l*.006,l*.060,w*.98,1,m,g*1.3,0,.985);dbox(0,y0+h+l*.120,0,l*1.03,l*.005,l*.006,2,CY,1.1);
  for(let k=0;k<4;k++)lamp(l*(-.4+.27*k),y0+h*.3,w*.6,l*.13,GOLD,1.1);};
 // the rock: slanted blocks around an oval, the old wall on top, the temple, a second small temple, trees at the foot
 const rock=(w,h,y)=>{const c=[.46,.34,.24],d=w*.36,n=15;box(0,y-30,0,w*.84,h+30,d*.86,9,c,.9,.10,.16);
  for(let k=0;k<n;k++){const a=PI*(k+.5)/n+R.r(-.06,.06),x=-Math.cos(a)*w*.43,z=Math.sin(a)*d*.40,s=R.r(.15,.24)*w;box(x,y-30,z,s,30+h*R.r(.52,.96),s*.8,9,tint(c,.4),R.r(.6,1.2),R.r(.30,.62),R.r(.30,.62),R.r(-.7,.7));}
  for(let k=0;k<9;k++){const a=PI*(k+.5)/9;box(-Math.cos(a)*w*.50,y-30,Math.sin(a)*d*.62,w*R.r(.14,.22),30+h*R.r(.22,.5),w*.15,9,tint(c,.4),R.r(.45,.9),.5,.5,R.r(-.7,.7));}
  box(0,y+h-6,0,w*.80,14,d*.72,1,[.56,.42,.28],1.0,.015,.02);for(let k=0;k<13;k++)box(-w*.385+w*.77*k/12,y+h-9,d*.365,w*.012,15,3,1,[.56,.42,.28],1.25,0,.3);box(-w*.33,y+h+8,d*.16,w*.07,13,w*.06,1,[.5,.38,.26],.9);
  const F0=F,top=y+h+8,L2=w*.35,put=(u,v,yaw)=>{const C=Math.cos(F0[2]),S=Math.sin(F0[2]);F=[F0[0]+C*u+S*v,F0[1]-S*u+C*v,F0[2]+yaw];};put(w*.02,0,portrait?.55:.42);temple(top,L2,portrait);put(w*.31,d*.08,-.2);{const m=[.7,.55,.38];box(0,top,0,w*.10,h*.13,w*.05,1,[.4,.22,.1],.7);for(let k=0;k<6;k++)cyl(w*(-.05+.02*k),top,w*.032,w*.007,h*.14,w*.007,1,m,1.6);box(0,top+h*.14,0,w*.115,h*.035,w*.075,1,m,1.4);}F=F0;
  for(let k=0;k<6;k++)lamp(w*(-.4+.16*k),y+h*.25,d*.75,w*.15,GOLD,.75);
  for(let k=0;k<22;k++){const a=PI*(k+R())/22,x=-Math.cos(a)*w*.60,z=Math.sin(a)*d*.86,q=h*R.r(-.10,.13),c=w*R.r(.07,.13);box(x,y-40,z,c,40+q,c*.9,1,tint(GREEN,.7),0,R.r(.45,.8),R.r(.45,.8),R.r(-.7,.7));if(R.c(.6))cypress(x+R.r(-.03,.03)*w,y+q-h*.12,z+w*.02,h*R.r(.18,.30));}};
 // the pointed hill with the white chapel and the lit rail
 const cone=(w,h,y)=>{const c=[.10,.085,.12];cyl(0,y-20,0,w,h*.40+20,w*.7,9,c,.10,.42,.42);cyl(0,y+h*.395,0,w*.585,h*.34,w*.41,9,c,.10,.46,.46);cyl(0,y+h*.73,0,w*.32,h*.27,w*.225,9,c,.14,.66,.66);cyl(-w*.30,y-20,w*.06,w*.62,h*.34+20,w*.45,9,c,.08,.75,.75);cyl(w*.34,y-20,w*.05,w*.55,h*.24+20,w*.45,9,c,.08,.75,.75);
  const t=y+h,s=h*.045;box(0,t-s*.6,0,s*4.6,s*.7,s*4,1,[.4,.4,.45],.4);box(0,t,0,s*2,s*1.6,s*2.2,1,[.50,.62,.72],1);cyl(0,t+s*1.6,0,s*1.5,s*.9,s*1.5,1,[.25,.55,.75],1.2,.7,.7);dbox(-s*1.7,t,0,s*.6,s*2.6,s*.6,1,[.5,.62,.72],1.1);dbox(0,t+s*2.5,0,s*.12,s*.9,s*.12,2,CY,4);lamp(0,t+s,s*3,h*.19,CY,1.5);
  for(let k=0;k<14;k++){const q=k/14,x=w*(.035+.30*q),yy=y+h*(.96-.82*q),z=w*(.05+.19*q);dbox(x,yy,z,w*.013,h*.018,w*.01,2,k%2?VI:CY,1.5);}};
 // one step of the hill, with a wall at its front, cut into pieces that follow the hill
 const step=(x,w,z,d,y,c=PAVE)=>{if(y>.3)box(x,-1,z,w+.1,y+1,d,1,tint(c,.12));};
 const fill=(z0,dz,rows,wr,hr,y0,dy,rich0,side,skip=0)=>{for(let r=0;r<rows;r++){const rich=rich0>1&&r>(portrait?1:0)?1:rich0;const zf=side*-(z0+dz*r);let x=0;while(x<L-1){const w=Math.min(R.r(wr[0],wr[1]),L-x),xw=X0+x+w/2,hl=hill(seed,xw),y=y0+(rich0>1&&r===0?0:hl*dy*(r+(rich0>1?0:1))),dry=rich>0||hl>.16;const b=portrait?bend(xw):0;
   if(dry&&!(skip&&skip(r))){const zz=zf+b;step(x+w/2,w,zz-side*(dz/2-1.5),dz+1,y);const q=R();
    if(q<.09||w<wr[0]*.7){if(rich)for(let k=0;k<3;k++)R.c(.5)?cypress(x+w*R(),y,zz-side*R.r(2,dz-3),R.r(6,11)):bush(x+w*R(),y,zz-side*R.r(2,dz-3),R.r(2.5,4.5));else cypress(x+w/2,y,zz-8,16);}
    else if(rich>1&&q<.24&&!portrait){for(let k=0;k<7;k++)dbox(x+w/2,y+.72*k,zz-side*(1+1.7*k),3.4,.72,1.9,1,[.34,.31,.33],k%3?0:.10);dbox(x+w/2-w*.36,y,zz-7,w*.28,5.5,11,1,M.wall[0]);dbox(x+w/2+w*.36,y,zz-7,w*.28,4.5,11,1,M.wall[0]);bush(x+w*.86,y+4,zz-6,3);post(x+w/2+1.9,y+2.2,zz-4,11,3.4);}
    else if(rich>1&&q<(portrait?.125:.28)&&w>9)church(x+w/2,y,zz-side,side);
    else{const h=Math.round(R.r(hr[0],hr[1])/3.2)*3.2+.5,d=Math.min(dz-(rich>1?3.4:3),R.r(.6,.95)*dz);house(x+w/2,y,zz-side*R.r(0,1.4),w-(R.c(.3)?1.8:.15),d,h,side,rich);
     if(rich===1&&R.c(.05))word(portrait?x:x+w/2,y+h+1,portrait?zz-side*d/2:zz,2.4,R.of(M.neon),portrait?-PI/2:0,false,2.6);
     if(rich>1&&R.c(r?.05:.20)){const c=R.of(M.neon),s=R.r(1.1,1.6);if(portrait)word(x,y+h+.9,zz-side*d*.45,Math.min(1.5,d/6),c,-PI/2,false,3.2);else if(R.c(.4))word(x+w/2,y+h+.9,zz-.4,s,c,0,false);else word(x+w*.86,y+2.6,zz+.9,Math.min(1.1,h/9),c,0,true);}}}
   x+=w;}}};

 if(row==='near'&&!portrait){ // quay with boats before it, then houses up the slope
  box(36,-1,-12,72.1,2.3,13,1,[.21,.18,.18]);dbox(36,1.3,-5.8,72.1,.35,.7,1,[.32,.29,.29]);
  fill(17,15,3,[7,12],[6,11],1.3,5.2,2,1);
  for(let k=0;k<4;k++)post(9+18*k,1.3,-7.4,17);for(let k=0;k<9;k++)dbox(4+8*k,1.3,-6.2,.4,.7,.4,1,BL);
  let x=R.r(3,10);while(x<66){const l=R.r(7,12);if(R.c(.8))boat(x+l/2,-2.6+R.r(-.4,.6),l,R.r(-.08,.08)+(R.c(.5)?PI:0));x+=l+R.r(1.5,7);}
  if(R.c(.45))boat(R.r(10,60),R.r(5,8),R.r(9,13),R.r(-.4,.4));
  const kx=R.r(10,60);dbox(kx,1.3,-12.6,4.4,2.6,3,1,[.13,.12,.18]);dbox(kx,3.9,-12.3,6.4,.5,5,1,[.16,.12,.22],0,.35,.35);dbox(kx,2.2,-11.05,3.8,1.3,.1,2,[.45,.75,1],.6);dbox(kx,3.75,-9.85,6.2,.12,.1,2,VI,3);lamp(kx,2.6,-9.6,4.5,CY,.9,11);   // the street kiosk of the owner's picture
  for(let k=0;k<4;k++){const tx=R.r(4,68);if(Math.abs(tx-kx)>6){dbox(tx,1.3,-11,.1,2.3,.1,1,MT);dbox(tx,3.5,-11,2.6,.5,2.6,1,R.of([[.4,.38,.42],[.08,.18,.42]]),.15,.85,.85);dbox(tx,1.3,-11,1,.8,1,1,DK);}}
 }
 if(row==='near'&&portrait){const bs=basin(seed,i);
  for(const side of[1,-1])fill(5,12.5,5,[7.5,12],[5.5,10],1.2,3.6,2,side,bs?r=>r<2:0);
  if(!bs){for(let k=0;k<6;k++){const x=k*12+6,z=bend(X0+x);box(x,-1,z,12.1,2.1,14,1,tint([.27,.22,.21],.1));for(let q=0;q<2;q++)dbox(x-3+6*q,1.1,z,.35,.06,9,1,[.17,.14,.14]);post(x,1.1,z+(k%2?3.7:-3.7),15,4);lamp(x,3,z,0,M.lamp,.7,9);}
   for(let k=0;k<2;k++){const x=R.r(5,66),z=bend(X0+x);for(let q=0;q<7;q++)dbox(x,5.6-.9*(1-Math.abs(q-3)/3)+0,z-4.5+1.5*q,.05,.05,1.5,1,BL);for(let q=0;q<4;q++){const c=q%2?WW:AM;dbox(x,5,z-3.4+2.2*q,.3,.35,.3,2,c,3);}lamp(x,4.6,z,3.5,WW,.7,8);}}
  else{for(const s of[-1,1]){for(let k=0;k<3;k++){const x=12+24*k,z=s*27.5+bend(X0+x);post(x,1.2,z-s*1.5,15);box(x,-1,z,24.1,2.2,6,1,[.20,.17,.17]);}let x=R.r(2,8);while(x<66){const l=R.r(7,11);if(R.c(.8))boat(x+l*.2,s*20+bend(X0+x)*.9,l,PI/2+R.r(-.12,.12)+(s>0?PI:0));x+=R.r(4.5,9);}}
   if(((i+seed)%7+7)%7===2)ferry(66,R.r(-3,3),46,R.r(-.12,.12));else boat(40,R.r(-6,6),12,R.r(-1,1));}
 }
 if(row==='mid'){for(const side of portrait?[1,-1]:[1])portrait?fill(68,24,4,[9,16],[6,12],16,4.6,1,side):fill(63,24,6,[8.5,15],[6,12],3,5.6,1,side);
  for(let k=0;k<5;k++){const x=R.r(5,115),r=R.n(4),hl=hill(seed,X0+x);for(const side of portrait?[1,-1]:[1])lamp(x,(portrait?20:8)+hl*5*(r+1),-side*(63+24*r)+2*side+(portrait?bend(X0+x):0),6,R.c(.65)?M.lamp:R.of(M.neon),.9);}}
 if(row==='far'){for(const side of portrait?[1,-1]:[1])fill(portrait?215:228,46,portrait?4:7,[15,27],[9,18],portrait?20:1,portrait?5:7.2,0,side);
  for(let k=0;k<16;k++){const x=R.r(5,295),r=R.n(6),hl=hill(seed,X0+x);if(hl>.16)lamp(x,14+hl*7.2*(r+1),(portrait&&R.c(.5)?1:-1)*(228+46*r)+3,8,R.c(.7)?M.lamp:R.of(M.neon),.9);}
  if(!portrait)for(let k=0;k<7;k++){const x=20+k*42;if(hill(seed,X0+x)<.14&&R.c(.8)){ferry(x,-R.r(260,420),R.r(55,80),R.r(-.3,.3));}}}
 if(row==='sky'){
  if(portrait){if(i===0){F=[790,-20,-PI/2];rock(320,66,22);F=[1000,265,-PI/2];cone(300,165,0);F=null;box(1000,-1,-60,420,36,900,1,[.05,.045,.06],0,.3,.3);}}
  else{const v=R.r(-30,30);F=[330+v,-690,0];rock(410,84,38);F=[850+v,-900,0];cone(430,200,0);F=null;box(340+v,-1,-745,640,56,220,1,[.05,.045,.06],0,.25,.5);
   for(let k=0;k<3;k++)ferry(R.r(1040,1330),-R.r(900,1500),R.r(70,100),R.r(-.4,.4));}
  // the far shore: houses as lights
  const n=portrait?0:16;for(let k=0;k<n;k++){const x=R.r(60,1000),z=-R.r(600,680);if(Math.abs(x-840)>40)box(x,20,z,R.r(12,24),R.r(18,40),16,0,tint(M.wall[0],.4),0,0,0,0,6);}
  for(let k=0;k<(portrait?0:14);k++)lamp(R.r(30,1180),R.r(4,40),-R.r(640,1500),12,R.c(.6)?M.lamp:CY,1);}
 const f=a=>new Float32Array(a);return{x0:X0,box:f(big.concat(det)),nBig:big.length/16,cyl:f(cb.concat(cd)),cBig:cb.length/16,glow:f(glow)};
}
const old=B.chunk;B.chunk=(seed,row,i,mood,portrait)=>mood.name==='athens'?athens(seed,row,i,mood,portrait):old(seed,row,i,mood,portrait);
if(typeof module!=='undefined')module.exports={miss,WORDS};})();
