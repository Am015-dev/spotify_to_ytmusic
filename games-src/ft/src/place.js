/* The journey's place: one desert from the first tent to the palace, laptop (left to right) and phone (bottom to top). Scenery only, no words; the bits are QC.S (cast.js).
   What stands somewhere asks clear() first, so nothing hides the road, a stop, a boss or a sign. Only the washing lines change: Farid's letters hang there, one for every stop. */
const Q_PLACE=(()=>{
  const S=QC.S,K='#3b2314',F=v=>(+v).toFixed(1),rng=n=>()=>(n=(n*16807)%2147483647)/2147483647,put=(x,y,z,s)=>`<ellipse cx="${F(x+3)}" cy="${F(y)}" rx="${F(z*30)}" ry="${F(z*6)}" fill="${K}" opacity=".2"/>`+QC.ink(x,y,z.toFixed(2),s,Math.min(3,2.4/z)),flat=(x,y,z,s)=>QC.ink(x,y,z.toFixed(2),s,Math.min(3,2.4/z));
  const fill=(d,c,o)=>`<path d="${d}" fill="${c}"${o?` opacity="${o}"`:''}/>`,line=(d,c,w,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o?` opacity="${o}"`:''}/>`;
  const soft=a=>{const n=a.length,at=i=>a[(i+n)%n];let d=`M${F((at(-1)[0]+a[0][0])/2)} ${F((at(-1)[1]+a[0][1])/2)}`;a.forEach((q,i)=>{const m=at(i+1);d+=`Q${q[0]} ${q[1]} ${F((q[0]+m[0])/2)} ${F((q[1]+m[1])/2)}`});return d+'Z'};
  const inside=(a,x,y)=>{let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++)if((a[i][1]>y)!==(a[j][1]>y)&&x<(a[j][0]-a[i][0])*(y-a[i][1])/(a[j][1]-a[i][1])+a[i][0])c=!c;return c};
  function field(o){const way=[];GXJ.segs([o.start].concat(o.stops)).forEach(q=>{for(let t=0;t<1;t+=.06){const u=1-t;way.push([0,1].map(i=>u*u*u*q[0][i]+3*u*u*t*q[1][i]+3*u*t*t*q[2][i]+t*t*t*q[3][i]))}});
    const box=o.keep.concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.5,b[1]-b[2]*1.02,b[0]+b[2]*.5,b[1]+12]),o.signs.map(q=>[q[0]-o.sw,q[1]-50,q[0]+o.sw,q[1]+8]),o.stops.map(q=>[q[0]-44*o.u,q[1]-62*o.u,q[0]+44*o.u,q[1]+54*o.u]),o.lines.map(l=>[l[0]-14,l[1]-l[2]*.42,l[0]+l[2]+14,l[1]+16]));
    return (x,y,r,up)=>!way.some(q=>Math.abs(q[0]-x)<r+o.road&&q[1]>y-up-o.road&&q[1]<y+o.road+4)&&!box.some(b=>x+r>b[0]&&x-r<b[2]&&y>b[1]&&y-up<b[3])}
  // a dune: a soft crest with its shadow side
  const dune=(x,y,w,h,a,b)=>fill(`M${x-w} ${y}Q${F(x-w*.45)} ${y-h*.2} ${x} ${y-h}Q${F(x+w*.4)} ${F(y-h*.5)} ${x+w} ${y}Z`,a)+fill(`M${x} ${y-h}Q${F(x+w*.4)} ${F(y-h*.5)} ${x+w} ${y}H${F(x+w*.24)}Q${F(x+w*.2)} ${F(y-h*.5)} ${x} ${y-h}Z`,b,.75);
  const ripple=(x,y,z,c)=>line(`M${F(x)} ${F(y)}q${F(9*z)} ${F(-6*z)} ${F(18*z)} 0t${F(18*z)} 0`,c||'#bfe9ea',F(2.4*z),.8),crack=(x,y,z)=>line(`M${F(x-30*z)} ${F(y)}L${F(x-8*z)} ${F(y-7*z)}L${F(x+6*z)} ${F(y+6*z)}L${F(x+30*z)} ${F(y-2*z)}M${F(x-8*z)} ${F(y-7*z)}L${F(x-2*z)} ${F(y-20*z)}M${F(x+6*z)} ${F(y+6*z)}L${F(x)} ${F(y+20*z)}`,'#cdbf9f',2.4);
  function grow(o,out,poly,dx,dy,seed,test){const r=rng(seed),xs=poly.map(q=>q[0]),ys=poly.map(q=>q[1]);for(let y=Math.max(o.top,Math.min(...ys));y<Math.min(o.h+40,Math.max(...ys));y+=dy)for(let x=Math.max(-60,Math.min(...xs));x<Math.min(o.w+60,Math.max(...xs));x+=dx){const X=x+r()*dx*.8,Y=y+r()*dy*.8,q=r(),t=inside(poly,X,Y)&&test(q);if(!t)continue;const z=o.z*t[1]*(.85+r()*.3);if(o.clear(X,Y,t[2]*z,t[3]*z))out.push([Y,(o.lake&&poly===o.lake?`<ellipse cx="${F(X)}" cy="${F(Y)}" rx="${F(t[2]*z*1.3)}" ry="${F(5*z)}" fill="#bfe9ea" opacity=".75"/>`+flat(X,Y,z,t[0]):put(X,Y,z,t[0]))])}}
  const R=[ // what grows in each region: [bit, size, half width, height]
    q=>q<.16?[S.palm(1),.95,34,110]:q<.27?[S.cactus(),.8,20,54]:q<.38?[S.rock(),.7,34,42]:q<.45?[S.house(),.9,28,44]:q<.5?[S.camel(),1,30,60]:0,
    q=>q<.24?[S.mesa(46,92),.9,42,92]:q<.44?[S.mesa(40,58,'#d57a48','#9c4a26'),.9,38,58]:q<.6?[S.rock('#c8683a','#93421f'),.75,32,42]:q<.68?[S.cactus(),.75,20,54]:0,
    q=>q<.2?[S.dome('#e8b13c',20),.85,26,78]:q<.36?[S.dome('#2a8a86',14),.75,26,72]:q<.5?[S.tower('#2a8a86',50),.9,16,102]:q<.6?[S.tower('#c2502b',36),.9,16,88]:q<.66?[S.boat(),.7,40,64]:0,
    q=>q<.24?[S.palm(.8),.9,34,94]:q<.46?[S.bush(),.9,26,34]:q<.6?[S.house('#f4e0b8'),1,28,44]:q<.66?[S.fountain(),.6,46,66]:0];
  // Farid's letters on a line between two poles: six for each region
  function lines(o){const n=jLetters();return o.lines.map((l,i)=>{const [x,y,w]=l,h=w*.38,Y=y-h+6;let s=QC.ink(x,y,1,`<path d="M0 0V${F(-h)}M${w} 0V${F(-h)}" stroke-width="${F(w*.036)}" stroke="#6b4524"/>`)+line(`M${x} ${F(Y)}Q${x+w/2} ${F(Y+w*.09)} ${x+w} ${F(Y)}`,K,2.2);
    for(let k=0;k<6;k++){const t=(k+.5)/6,X=x+w*t,yy=Y+w*.18*t*(1-t),z=w*.125,has=n>i*6+k;s+=has?`<g transform="translate(${F(X)} ${F(yy)}) rotate(${[-4,3,-2,5,-3,2][k]})"><path d="M${F(-z/2)} 0H${F(z/2)}V${F(z*1.2)}H${F(-z/2)}Z" fill="#fff6df" stroke="${K}" stroke-width="2"/><path d="M${F(-z*.3)} ${F(z*.36)}H${F(z*.3)}M${F(-z*.3)} ${F(z*.6)}H${F(z*.3)}M${F(-z*.3)} ${F(z*.84)}H${F(z*.06)}" stroke="#8a6a44" stroke-width="1.7"/><path d="M0 ${F(-z*.2)}V${F(z*.16)}" stroke="#c2502b" stroke-width="${F(z*.17)}" stroke-linecap="round"/></g>`:`<path d="M${F(X)} ${F(yy-z*.16)}V${F(yy+z*.16)}" stroke="#a5602f" stroke-width="${F(z*.15)}" stroke-linecap="round"/>`}return s}).join('')}
  const paint=a=>a.sort((p,q)=>p[0]-q[0]).map(p=>p[1]).join('');
  function build(o){let memo;o.under=()=>{if(!memo){o.clear=field(o);memo=o.draw(o)}const end=jLetters()===24;o.quiet=o.still.concat(end?[[o.spring[0]-60,o.spring[1]-90,o.spring[0]+60,o.spring[1]+20]]:[]);return memo+lines(o)+(end?spring(o.spring):'')};o.over=()=>'';return o}
  // the end of the road: the spring runs in front of the palace
  const spring=([x,y,z,d])=>fill(d,'#2f8f9a')+put(x,y,z,S.fountain());
  const sky=(id,w,h,hz)=>`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#f0a860"/><stop offset="1" stop-color="#fde6b4"/></linearGradient></defs><rect x="-900" y="-900" width="${w+1800}" height="902" fill="#f0a860"/><rect x="-900" width="${w+1800}" height="${hz}" fill="url(#${id})"/>`;

  // ================= laptop 2048 x 1000 =================
  const SALT=[[-300,560],[40,590],[330,560],[380,640],[330,770],[60,770],[-300,790]],CAN=[[400,250],[700,215],[930,250],[950,420],[850,560],[900,700],[930,880],[860,1100],[600,1100],[520,900],[540,700],[430,560],[370,400]],LAKE=[[960,330],[1150,300],[1330,330],[1370,480],[1330,640],[1400,800],[1330,960],[1100,980],[930,900],[900,740],[960,600],[920,460]],PAL=[[1400,320],[1700,250],[2500,250],[2500,1200],[1480,1200],[1380,960],[1430,760],[1360,560]];
  const wide=build({w:2048,h:1000,u:1.1,z:1,top:300,road:30,sw:130,bleed:'#eec27f',start:[36,945],
    stops:[[150,880],[330,905],[470,800],[330,690],[160,650],[250,490],[430,430],[600,390],[730,500],[600,630],[680,780],[840,850],[1010,800],[1160,880],[1280,760],[1150,630],[1060,480],[1220,390],[1400,430],[1432,570],[1405,748],[1575,905],[1765,790],[1835,588]],
    signs:[[284,826],[790,312],[1062,342],[1490,352]],boss:{5:[120,520,140],11:[860,700,134],17:[1340,330,134],23:[1965,730,146]},lines:[[36,370,190],[640,985,180],[1228,985,150],[1856,985,170]],keep:[[1500,30,2048,490]],
    draw(o){const out=[],r=rng(23);let s=sky('qw',2048,1000,232)+`<circle cx="930" cy="112" r="70" fill="#fff3cf" opacity=".45"/><circle cx="930" cy="112" r="50" fill="#fff6dc"/>`;
      s+=dune(180,240,420,70,'#e5a55e','#c57f42')+dune(620,240,360,54,'#e0995a','#bd7440')+dune(1180,240,460,66,'#e9b06a','#cc8a4c')+dune(1700,250,560,90,'#e5a55e','#c57f42')+fill('M-900 228Q-200 206 300 226T1100 224T3000 230V2200H-900Z','#eec27f');
      s+=[[520,218],[562,215],[604,213],[646,213],[688,215]].map(q=>flat(q[0],q[1]+8,.62,S.camel())).join('');
      s+=[[90,470,190,54],[430,880,170,40],[300,350,240,50],[60,860,120,40],[250,1010,260,40]].map(q=>dune(q[0],q[1],q[2],q[3],'#f3cd8d','#dfa661')).join('');
      s+=fill(soft(SALT),'#f7f0e0')+line(soft(SALT),'#d9c7a0',3);for(let i=0;i<60;i++){const x=r()*440-60,y=570+r()*210;if(inside(SALT,x,y-22)&&inside(SALT,x,y+22)&&inside(SALT,x+30,y))s+=crack(x,y,.8)}
      s+=fill(soft(CAN),'#d2794a')+line(soft(CAN),'#93421f',4,.6);for(let i=0;i<70;i++){const x=380+r()*560,y=270+r()*760;if(inside(CAN,x-20,y)&&inside(CAN,x+50,y))s+=line(`M${F(x)} ${F(y)}q16 -5 32 0`,'#a85a30',2.6,.7)}
      // the bazaar at night: its own dusk on the canyon floor
      s+=`<defs><radialGradient id="qn"><stop stop-color="#3a2350" stop-opacity=".85"/><stop offset=".6" stop-color="#4a2c5c" stop-opacity=".62"/><stop offset="1" stop-color="#5a3563" stop-opacity="0"/></radialGradient></defs><ellipse cx="700" cy="745" rx="250" ry="190" fill="url(#qn)"/>`;
      s+=fill(soft(LAKE.map(q=>[q[0],q[1]+10])),'#c08a50')+fill(soft(LAKE),'#2f8f9a')+line(soft(LAKE),'#bfe9ea',5,.7);for(let i=0;i<110;i++){const x=900+r()*500,y=320+r()*640;if(inside(LAKE,x-14,y-10)&&inside(LAKE,x+50,y+10))s+=ripple(x,y,.8+r()*.4)}
      s+=[[1080,560],[1240,560],[1000,900],[1240,840],[1190,520],[1300,900]].map(q=>o.clear(q[0],q[1],40,50)?`<g opacity=".32">${flat(q[0],q[1],.8,S.dome('#e8b13c',24))}</g>`:'').join('');
      s+=fill(soft(PAL),'#f3dfae')+line(soft(PAL),'#d5ac68',3);for(let y=290;y<1000;y+=46)for(let x=1370+(y/46%2)*36;x<2140;x+=72)if(inside(PAL,x-20,y-16)&&inside(PAL,x+20,y+16))s+=fill(`M${x} ${y-11}l17 11-17 11-17-11z`,'#e5c688',.55);
      s+=fill('M1560 470Q1800 380 2300 450V540Q1900 480 1560 520Z','#7fae5e',.9);o.lake=LAKE;out.push([474,put(1822,474,1.62,S.palace())],[500,put(1560,470,.8,S.fountain())],[610,put(1985,560,.9,S.palm(1))]);
      [[430,1,'#fbeed2','#c2502b',80,970],[0,.95,'#fbeed2','#2a8a86',428,985],[0,.8,'#d9b06a','#2f4f8f',60,800]].forEach(q=>o.clear(q[4],q[5],50*q[1],70*q[1])&&out.push([q[5],put(q[4],q[5],q[1],S.tent(q[2],q[3]))]));
      [[548,772,0],[738,745,1],[580,902,2]].forEach(q=>o.clear(q[0],q[1],40,60)&&out.push([q[1],put(q[0],q[1],.9,S.stall(['#fbeed2','#e8b13c','#fbeed2'][q[2]],['#c2502b','#6b3f86','#2a8a86'][q[2]]))]));
      [[530,700],[640,700],[770,650],[590,760],[770,800],[720,690]].forEach((q,i)=>o.clear(q[0],q[1],14,46)&&out.push([q[1],flat(q[0],q[1],.8,S.lantern(['#ffb545','#ff7f4a','#5fc4b4'][i%3]))]));
      [[1010,390,.7],[1340,560,.7],[1090,740,.7],[970,560,.7]].forEach(q=>o.clear(q[0],q[1],30,46)&&out.push([q[1],flat(q[0],q[1],q[2],S.lampjar())]));[[1200,745],[1080,980],[1330,680]].forEach(q=>o.clear(q[0],q[1],40,60)&&out.push([q[1],flat(q[0],q[1],.8,S.boat())]));
      const LAND=[[-300,300],[390,300],[380,420],[480,600],[520,760],[500,1100],[-300,1100]];grow(o,out,LAND,76,52,5,q=>R[0](q));grow(o,out,CAN,62,46,11,q=>R[1](q));grow(o,out,LAKE,62,46,17,q=>R[2](q));grow(o,out,PAL,70,48,31,q=>R[3](q));
      return s+paint(out)}});

  // ================= phone 402 x 3420, bottom to top =================
  const TX=[110,268,316,180,84,150,290,306,170,84,140,286,312,190,90,108,268,316,190,88,134,282,300,176],TY=TX.map((_,i)=>3318-i*124);
  const band=(a,b,k)=>[[-200,a],[60,a-18*k],[230,a+14*k],[600,a-8*k],[600,b],[230,b+16*k],[60,b-14*k],[-200,b]],PB=band(280,1118,1),LB=band(1146,1850,1),CB=band(1880,2600,1),SB=band(2640,2905,1);
  const tall=build({w:402,h:3420,u:1,z:.86,top:300,road:22,sw:92,bleed:'#eec27f',start:[28,3392],stops:TX.map((x,i)=>[x,TY[i]]),
    signs:[[290,3402],[96,2508],[92,1812],[308,1052]],boss:{5:[310,2700,112],11:[96,1950,112],17:[104,1214,112],23:[322,470,118]},lines:[[20,3118,130],[16,2370,130],[250,1690,136],[240,880,140]],keep:[[60,20,350,330]],
    draw(o){const out=[],r=rng(7);let s=sky('qt',402,3420,216)+`<circle cx="70" cy="70" r="30" fill="#fff6dc"/>`+dune(60,222,240,46,'#e5a55e','#c57f42')+dune(340,222,240,54,'#e0995a','#bd7440')+fill('M-300 212H700V3900H-300Z','#eec27f');
      for(let y=2960;y<3440;y+=74)s+=dune(40+r()*330,y,120+r()*60,28+r()*14,'#f3cd8d','#dfa661');
      s+=fill(soft(SB),'#f7f0e0')+line(soft(SB),'#d9c7a0',3);for(let i=0;i<34;i++){const x=r()*402,y=2664+r()*220;s+=crack(x,y,.7)}
      s+=fill(soft(CB),'#d2794a')+line(soft(CB),'#93421f',4,.6);for(let i=0;i<70;i++)s+=line(`M${F(r()*402)} ${F(1910+r()*670)}q14 -5 28 0`,'#a85a30',2.4,.7);
      s+=`<defs><radialGradient id="qm"><stop stop-color="#3a2350" stop-opacity=".85"/><stop offset=".6" stop-color="#4a2c5c" stop-opacity=".62"/><stop offset="1" stop-color="#5a3563" stop-opacity="0"/></radialGradient></defs><ellipse cx="200" cy="2050" rx="330" ry="260" fill="url(#qm)"/>`;
      s+=fill(soft(LB.map(q=>[q[0],q[1]+10])),'#c08a50')+fill(soft(LB),'#2f8f9a')+line(soft(LB),'#bfe9ea',5,.7);for(let i=0;i<100;i++)s+=ripple(r()*380,1180+r()*640,.7+r()*.3);
      s+=fill(soft(PB),'#f3dfae')+line(soft(PB),'#d5ac68',3);for(let y=330;y<1090;y+=40)for(let x=(y/40%2)*30;x<420;x+=60)s+=fill(`M${x} ${y-9}l14 9-14 9-14-9z`,'#e5c688',.55);
      s+=fill('M-200 318Q100 270 210 288T600 310V372Q300 330 -200 380Z','#7fae5e',.9);o.lake=LB;out.push([318,put(205,318,1.12,S.palace())]);
      [[330,3245,'#fbeed2','#c2502b'],[56,3050,'#fbeed2','#2a8a86']].forEach(q=>o.clear(q[0],q[1],44,66)&&out.push([q[1],put(q[0],q[1],.8,S.tent(q[2],q[3]))]));
      [[250,2250,0],[330,2100,1],[40,2100,2],[190,2010,1],[210,2160,2]].forEach(q=>o.clear(q[0],q[1],34,50)&&out.push([q[1],put(q[0],q[1],.76,S.stall(['#fbeed2','#e8b13c','#fbeed2'][q[2]],['#c2502b','#6b3f86','#2a8a86'][q[2]]))]));
      [[30,2020],[230,2050],[370,2150],[370,2010],[40,2200],[250,2140]].forEach((q,i)=>o.clear(q[0],q[1],12,40)&&out.push([q[1],flat(q[0],q[1],.75,S.lantern(['#ffb545','#ff7f4a','#5fc4b4'][i%3]))]));
      [[230,1560],[60,1370],[210,1400],[370,1330],[200,1240]].forEach(q=>o.clear(q[0],q[1],26,40)&&out.push([q[1],flat(q[0],q[1],.64,S.lampjar())]));[[60,1790],[220,1640],[40,1610],[380,1500]].forEach(q=>o.clear(q[0],q[1],34,54)&&out.push([q[1],flat(q[0],q[1],.7,S.boat())]));
      grow(o,out,[[-60,2920],[460,2920],[460,3440],[-60,3440]],58,48,9,q=>R[0](q));grow(o,out,CB,62,52,13,q=>R[1](q));grow(o,out,LB,62,54,19,q=>R[2](q));grow(o,out,PB,62,52,27,q=>R[3](q));
      return s+paint(out)}});
  for(const o of [wide,tall])o.still=o.lines.map(l=>[l[0],l[1]-l[2]*.4,l[0]+l[2],l[1]]);wide.spring=[1662,560,1.25,'M1670 546Q1560 500 1480 520T1350 566Q1342 590 1352 606Q1420 566 1490 570T1660 574Z'];tall.spring=[205,372,1.1,'M180 368Q130 420 60 440T-200 500V552Q-20 500 90 466T236 368Z'];wide.still.push([1610,120,2010,500]);tall.still.push([90,60,320,320]);
  return {wide,tall};
})();
