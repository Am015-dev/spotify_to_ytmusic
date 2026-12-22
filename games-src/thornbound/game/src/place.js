/* ===== The journey's place: the deep forest and its rival courts, in ink and wash like the table's parchment map. Laptop left to right, phone bottom to top.
   Scenery only, no words. Nothing may cover the road, a stop, a boss or a sign: clear() leaves it out. The throne wears one thorn per stop; a stop won turns it into a rose. ===== */
window.TB_PLACE=(function(){
  const INK='#23170f',N=v=>Math.round(v*10)/10;
  const p=(d,f,w,x)=>`<path d="${d}" fill="${f||'none'}" stroke="${INK}" stroke-width="${w||2.4}" stroke-linejoin="round" stroke-linecap="round"${x||''}/>`,q=(d,f,x)=>`<path d="${d}" fill="${f}"${x||''}/>`,
    l=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c||INK}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`,e=(x,y,a,b,f,w)=>`<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(a)}" ry="${N(b)}" fill="${f}"${w?` stroke="${INK}" stroke-width="${w}"`:''}/>`,
    g=(x,y,k,s,f)=>`<g transform="translate(${N(x)} ${N(y)}) scale(${f?-k:k} ${k})">${s}</g>`,use=(id,x,y,k,f)=>`<use href="#tbp-${id}" transform="translate(${N(x)} ${N(y)}) scale(${N(f?-k:k)} ${N(k)})"/>`;
  const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
  /* ---- things that stand on (0,0) ---- */
  const sh=(a,b)=>e(5,1,a,b,'rgba(35,23,15,.2)');
  const oak=(c,d,h)=>sh(27,7)+p('M-5 1q3 -12 0 -24h11q-3 12 1 24z','#6b4a2e')+p('M-24 -20q-13 -11 -3 -23q-4 -15 11 -18q7 -14 21 -6q15 -3 17 11q13 8 5 22q0 13 -14 14q-9 8 -18 2q-11 5 -19 -2z',c)+q('M22 -56q12 8 4 22q0 12 -13 13q-8 7 -16 2q17 -3 20 -17q8 -8 5 -20z',d)+l('M-14 -48q5 -9 13 -7M2 -38q5 -6 11 -3M-16 -32q4 -5 9 -3',h,2.4);
  const fir=(c,d)=>sh(19,6)+p('M-4 1v-14h8v14z','#6b4a2e')+p('M-21 -11L-9 -31H-15L-5 -49H-9L0 -70L9 -49H5L15 -31H9L21 -11Q0 -4 -21 -11Z',c)+q('M0 -70L9 -49H5L15 -31H9L21 -11Q14 -8 6 -8Q8 -36 0 -70Z',d);
  const reed=l('M-8 1q-2 -18 -7 -28M-2 1q0 -22 0 -36M4 1q2 -18 8 -26M-5 1q-6 -8 -13 -12M6 1q6 -8 12 -11','#3f5c35',2.6)+p('M-4 -46q2 -4 4 0v12h-4zM9 -36q3 -3 5 1l-3 11h-4z','#8a5a34',1.6);
  const bush=c=>sh(17,4)+p('M-17 0q-6 -9 3 -13q2 -10 13 -7q10 -5 14 5q9 5 3 15z',c)+l('M-7 -10q3 -4 7 -2','rgba(255,246,214,.5)',2);
  const bare=(c)=>sh(17,5)+p('M-6 1Q-1 -22 -3 -36L-18 -56L-14 -58L-2 -46L0 -72L5 -72L5 -46L17 -60L21 -57L8 -36Q5 -18 9 1Z',c)+l('M-10 -50q-2 -8 -10 -10M13 -54q0 -8 8 -11',INK,2.4);
  const stilt=e(4,6,46,11,'rgba(35,60,60,.35)')+l('M-28 4V-24M-8 8V-22M14 8V-22M32 2V-24',INK,6)+l('M-28 4V-24M-8 8V-22M14 8V-22M32 2V-24','#8a5a34',3)+p('M-38 -22H42V-30H-38z','#a9793f')+p('M-26 -30V-56H30V-30z','#d8b878')+q('M12 -56H30V-30H12z','#b38e52')+p('M-7 -30V-47h13V-30z','#4a3220')+p('M-36 -54Q-6 -66 2 -90Q12 -66 40 -54Q2 -46 -36 -54Z','#7d8a46')+l('M-18 -58q12 -8 16 -18M14 -62q-6 -6 -9 -14','#4f5c2c',2);
  const punt=e(0,4,34,6,'rgba(35,60,60,.3)')+p('M-36 -8Q0 2 38 -10L28 4Q0 10 -26 4Z','#8a5a34')+l('M20 -4L30 -50',INK,3.4);
  const wave=l('M0 0q7 -5 14 0t14 0','#cfe4d6',2.6);
  const tower=(w,h,c,d,r)=>p(`M${-w} 2V${-h}H${w}V2Z`,c)+q(`M${w*.35} 1V${-h+1}H${w-1}V1Z`,d)+(r?p(`M${-w-5} ${-h}L0 ${-h-w*2.5}L${w+5} ${-h}Z`,r)+q(`M0 ${-h-w*2.5}L${w+5} ${-h}H${w*.35}Z`,'rgba(35,23,15,.22)'):p(`M${-w-4} ${-h}v-13h${(2*w+8)/5}v6h${(2*w+8)/5}v-6h${(2*w+8)/5}v6h${(2*w+8)/5}v-6h${(2*w+8)/5}v13z`,c))+p(`M-4 ${-h*.55}v-9q4 -6 8 0v9z`,'#4a4a52',1.6);
  const flag=(x,y,c)=>l(`M${x} ${y}V${y-30}`,INK,3)+p(`M${x} ${y-30}q14 -5 26 2q-8 4 -4 11q-12 -4 -22 1z`,c,2);
  const keep=sh(150,17)+g(-66,-28,1,tower(17,108,'#e9dfc6','#c4b794','#3b5f8f'))+g(62,-30,1,tower(17,96,'#e9dfc6','#c4b794','#3b5f8f'))+g(0,-34,1,tower(28,134,'#f3ead2','#cfc2a0','#3b5f8f')+[-86,-60].map(y=>p(`M-13 ${y}v-10q4 -6 8 0v10zM7 ${y}v-10q4 -6 8 0v10z`,'#4a4a52',1.6)).join(''))+
    p('M-118 4V-46h12v8h13v-8h13v8h13v-8h13v8h13v-8h13v8h26v-8h13v8h13v-8h13v8h13v-8h13v8h13v-8h13v8h29V4z','#efe5cb')+q('M66 3V-44h47V3z','#c9bc98')+p('M-20 4V-20q20 -26 40 0V4z','#5a3a22')+l('M-10 4V-29M0 4V-33M10 4V-29M-20 -12H20',INK,1.8)+l('M-100 -20h14M-70 -12h14M-94 -6h12M36 -22h14M50 -8h14M84 -20h12','#b3a680',2)+g(-118,4,1,tower(16,66,'#f3ead2','#cfc2a0'))+g(118,4,1,tower(16,66,'#e9dfc6','#c4b794'))+flag(0,-236,'#8c2331')+flag(-118,-74,'#3b5f8f')+flag(118,-74,'#3b5f8f');
  const kiln=sh(34,8)+l('M0 -50q-10 -12 2 -22q12 -10 2 -24','rgba(255,246,226,.75)',11)+p('M-31 1Q-34 -36 -8 -52H10Q34 -36 31 1Z','#9a6a44')+q('M12 -51Q34 -36 30 0H12Q22 -24 12 -51Z','#74492c')+p('M-12 1V-14q12 -16 24 0V1z','#f0a030')+q('M-5 1q-2 -10 5 -15q8 7 5 15z','#ffe08a')+l('M-24 -22h13M-18 -36h11M14 -30h11','#74492c',2.4);
  const forge=sh(48,10)+p('M-38 2V-34H34V2Z','#b08a5a')+q('M10 -34H33V1H10z','#8a663e')+p('M-46 -32L-30 -64H28L44 -32Z','#8c2331')+q('M8 -64H28L44 -32H14z','#641522')+p('M14 -60V-84H28V-54z','#8a7a6a')+l('M21 -92q-7 -9 2 -16q8 -8 1 -17','rgba(255,246,226,.75)',9)+p('M-24 2V-18q10 -12 20 0V2z','#f0a030')+p('M8 -10h16v-12H8z','#ffe08a',1.8);
  const stump=sh(40,9)+p('M-30 2Q-22 -34 -30 -66Q-14 -78 2 -74Q24 -80 32 -64Q22 -34 34 2Q18 -4 10 4Q0 -5 -10 4Q-18 -4 -30 2Z','#6f6a5a')+q('M14 -76Q28 -76 32 -64Q22 -34 34 2Q22 -3 14 2Q20 -40 14 -76Z','#4f4b40')+p('M-10 0Q-14 -34 0 -42Q14 -34 10 0z','#2a2219')+q('M-4 -8q4 -12 8 0z','#f0c860')+e(0,-10,2.4,5,'#fff0b0')+l('M-22 -58q5 14 1 26M22 -56q-5 10 -2 24','#3c382f',2.4);
  const stone=c=>sh(12,4)+p('M-11 1Q-13 -26 -4 -34Q8 -38 11 -22L13 1z',c)+l('M-4 -20l6 4M-2 -10h7','#6a675c',2);
  const moth=p('M0 0C-6 -10 -18 -10 -16 -1C-16 7 -6 7 0 2C6 7 16 7 16 -1C18 -10 6 -10 0 0Z','#f1e3c3',1.6);
  const SY={oakA:oak('#6f8f4c','#54733a','#a9c07a'),oakB:oak('#5d8250','#43653c','#93b27c'),firA:fir('#4a7352','#35573f'),reed,bush:bush('#7d9a4e'),
    redA:oak('#c9673a','#a34a2a','#eea56a'),redB:oak('#d99a3e','#b3762a','#f3cc7e'),redF:fir('#a8492f','#803322'),bushR:bush('#c98a3e'),
    dkA:oak('#4a6e66','#35534e','#7fa297'),dkF:fir('#3d6660','#2a4b48'),bare:bare('#5a5148'),stilt,punt,wave,keep,kiln,forge,stump,stoneA:stone('#a9a594'),moth};
  const defs='<defs>'+Object.keys(SY).map(k=>`<g id="tbp-${k}">${SY[k]}</g>`).join('')+'</defs>';

  /* ---- the throne: sixteen thorns on two briars; won stops flower ---- */
  const rose=(x,y)=>p(`M${x-12} ${y+7}q-7 -3 -8 -9q9 -2 12 4zM${x+12} ${y+7}q7 -3 8 -9q-9 -2 -12 4z`,'#6f8f4c',1.6)+e(x,y,12.5,12,'#d8455a',2)+e(x-3,y-2,7.5,7,'#ee7f8c',1.4)+l(`M${x-6} ${y-3}q4 -6 8 0q-1 5 -5 3M${x+3} ${y+7}q6 -3 6 -8`,'#8c2331',1.8);
  const thorn=(x,y)=>p(`M${x-9} ${y+5}L${x-13} ${y-9}L${x-2} ${y-3}L${x+4} ${y-15}L${x+7} ${y-2}L${x+15} ${y-3}L${x+8} ${y+7}Z`,'#4d5c36',1.8);
  const SPOT=[[-66,-14],[-88,-46],[-70,-82],[-84,-118],[-62,-152],[-66,-188],[-40,-214],[-14,-236],[66,-14],[88,-46],[70,-82],[84,-118],[62,-152],[66,-188],[40,-214],[14,-236]];
  const ORDER=[0,8,1,9,2,10,3,11,4,12,5,13,6,14,7,15];
  function throne(won){const br='M-50 2C-100 -8 -100 -40 -78 -62C-56 -84 -96 -100 -82 -128C-62 -146 -78 -176 -56 -200C-40 -220 -24 -234 0 -244C24 -234 40 -220 56 -200C78 -176 62 -146 82 -128C96 -100 56 -84 78 -62C100 -40 100 -8 50 2';
    return e(4,8,132,22,'rgba(20,30,28,.35)')+p('M-112 10L-96 -8H96L112 10Q0 24 -112 10Z','#8f8a78')+p('M-84 -7L-72 -22H72L84 -7Q0 2 -84 -7Z','#a9a48f')+
      p('M-52 -20V-176L-42 -200L-30 -180L0 -226L30 -180L42 -200L52 -176V-20Z','#7a5230')+q('M30 -180L42 -200L52 -176V-21H36z','#5a3a20')+p('M-34 -62V-160Q0 -204 34 -160V-62Z','#8c2331')+q('M14 -180Q28 -172 34 -160V-62H20z','#641522')+l('M-20 -150l8 9M20 -150l-8 9M0 -134v12M-20 -112l8 9M20 -112l-8 9','#d9b24f',3)+
      p('M-58 -20V-66H-40V-20zM40 -20V-66H58V-20z','#8f6238')+e(-49,-68,12,8,'#a9793f',2.4)+e(49,-68,12,8,'#a9793f',2.4)+p('M-42 -44Q0 -62 42 -44V-24H-42z','#a8323c')+q('M-40 -30H40V-25H-40z','#641522')+e(0,-196,7,7,'#d9b24f',2)+
      l(br,INK,10)+l(br,'#5d6e40',5.6)+SPOT.map((s,i)=>{const on=won[ORDER.indexOf(i)];return on?rose(s[0],s[1]):thorn(s[0],s[1])}).join('')}
  function wonList(){try{const P=GXC.progress().ch;return window.CAMPAIGN.chapters.map(c=>!!(P[c.id]&&P[c.id].beaten))}catch(x){return []}}

  /* ---- what must stay free ---- */
  function field(o){const a=[o.start].concat(o.stops),pts=[];for(let i=0;i<a.length-1;i++){const A=a[i-1]||a[i],b=a[i],c=a[i+1],d=a[i+2]||c,m=[0,1].map(k=>b[k]+(c[k]-A[k])/6),n=[0,1].map(k=>c[k]-(d[k]-b[k])/6);for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*m[k]+3*u*t*t*n[k]+t*t*t*c[k]))}}
    const z=o.stops.map(s=>[s[0]-o.free*1.15,s[1]-o.free*1.35,s[0]+o.free*1.15,s[1]+o.free*1.25]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.45,b[1]-b[2]*1.02,b[0]+b[2]*.45,b[1]+8]),o.signs.map(s=>[s[0]-(o.wide?120:88),s[1]-44,s[0]+(o.wide?120:88),s[1]+8]),o.keep);
    return (x0,y0,x1,y1)=>!pts.some(t=>t[0]>x0-o.pave&&t[0]<x1+o.pave&&t[1]>y0-o.pave&&t[1]<y1+o.pave)&&!z.some(k=>x0<k[2]&&x1>k[0]&&y0<k[3]&&y1>k[1])}
  const HB={oakA:[26,72],oakB:[26,72],firA:[21,72],redA:[26,72],redB:[26,72],redF:[21,72],dkA:[26,72],dkF:[21,72],bare:[21,74],reed:[14,48],bush:[17,22],bushR:[17,22],stoneA:[13,38],stilt:[44,92],punt:[38,52],kiln:[34,100],forge:[46,126],stump:[36,80]};
  /* a wood: rows from far to near; what does not fit gives way to something smaller, then to nothing */
  function wood(o,out,b,sx,sy,seed,kinds,small,k0){const r=rng(seed);let n=0;for(let y=b[1];y<=b[3];y+=sy,n++)for(let x=b[0]+(n%2)*sx*.5;x<b[2];x+=sx){const X=x+(r()-.5)*sx*.5,Y=y+(r()-.5)*sy*.4,a=r(),f=r()>.5,k=(k0||1)*(.85+r()*.35),z=r();if(o.skip&&o.skip(X,Y))continue;
    for(const [id,kk] of [[kinds[Math.floor(a*kinds.length)],k],[small[Math.floor(z*small.length)],k*.9]]){const h=HB[id],w=h[0]*kk;if(o.clear(X-w,Y-h[1]*kk,X+w,Y+6)){out.push([Y,use(id,X,Y,kk,f)]);break}}}}
  const put=(o,out,id,x,y,k,f)=>{const h=HB[id];if(o.clear(x-h[0]*k,y-h[1]*k,x+h[0]*k,y+6))out.push([y,use(id,x,y,k,f)])};
  const paint=a=>a.sort((s,t)=>s[0]-t[0]).map(s=>s[1]).join('');
  function build(o){o.clear=field(o);let memo=null;o.under=()=>(memo||(memo=o.draw(o)))+o.seat(wonList());o.over=()=>'';return o}

  const wide=build({wide:1,w:2048,h:1000,u:1.15,free:48,pave:32,bleed:'#7c9a58',start:[20,905],
    stops:[[165,815],[120,620],[285,500],[410,690],[560,815],[755,785],[665,615],[880,470],[1035,585],[1050,775],[1230,835],[1385,690],[1465,500],[1625,600],[1680,800],[1885,735]],
    boss:{3:[478,628,124],7:[985,430,140],11:[1290,655,136],15:[1985,700,150]},signs:[[275,955],[745,935],[1165,960],[1790,935]],
    keep:[[520,120,790,452],[1660,150,1990,575],[0,850,90,960]],
    seat:w=>g(1818,555,1.5,throne(w)),
    draw:o=>{const out=[],a=-700,z=2748,r=rng(41);let s=defs+q(`M${a} -600H${z}V1700H${a}z`,'#a9bd76');
      /* ground of the four regions */
      s+=q(`M${a} -600H1110q40 220 -10 400q-60 200 10 420q50 220 -30 480q-40 300 0 1000H${a}z`,'#b7c883')+q('M980 -600H1560q-60 260 10 520q50 220 -50 420q-40 200 20 400q40 300 -10 960H985q60 -420 0 -700q-60 -260 20 -500q40 -260 -25 -1100z','#dcb873')+q(`M1500 -600H${z}V1700H1470q50 -500 0 -760q-40 -220 30 -420q50 -240 0 -1120z`,'#8fae98');
      s+=q('M1580 480q160 -90 400 -30q160 60 120 190q-160 90 -380 50q-190 -60 -140 -210z','#7a9a86');
      /* the mere */
      const mere=`M${a} 250Q-40 210 120 262Q330 250 420 340Q500 430 430 540Q540 640 470 770Q470 900 330 1010Q300 1200 340 1700H${a}Z`;s+=p(mere,'#6fa8a0',3,' transform="translate(4 7)"')+q(mere,'#8cc0b4')+q(`M${a} 300Q-40 262 110 310Q290 300 362 380Q430 450 372 548Q470 650 408 764Q400 880 262 1000Q240 1200 270 1700H${a}Z`,'#7fb4aa');
      for(let i=0;i<46;i++){const x=-560+r()*960,y=290+r()*760;if(o.clear(x,y-6,x+28,y+6))s+=use('wave',x,y,1)}
      /* meadow lights */
      for(const [x,y,b,c] of [[650,470,190,60],[900,880,150,40],[620,900,120,34]])s+=e(x,y,b,c,'#cbd796');
      for(const [x,y,b,c] of [[1200,700,150,44],[1120,420,120,36],[1330,900,130,34]])s+=e(x,y,b,c,'#e9cd8e');
      s+=g(650,420,1.12,use('keep',0,0,1));
      put(o,out,'stilt',60,470,1.05);put(o,out,'stilt',215,400,1.0,1);put(o,out,'stilt',290,690,.95);put(o,out,'stilt',-60,740,1.1);put(o,out,'punt',30,760,1);put(o,out,'punt',330,330,.9,1);
      put(o,out,'forge',1190,480,1.12);put(o,out,'kiln',1160,690,1);put(o,out,'kiln',1290,560,.95,1);put(o,out,'kiln',1330,945,1);put(o,out,'forge',1010,330,.95);
      put(o,out,'stump',1545,760,1.1);put(o,out,'stump',1590,400,1);put(o,out,'stump',2030,890,1);put(o,out,'stoneA',1800,870,1);put(o,out,'stoneA',1570,905,1);
      const land=(x,y)=>x<430+Math.sin(y/70)*50&&y>270;
      o.skip=land;wood(o,out,[a,70,1000,1010],58,50,7,['oakA','oakB','firA','oakA'],['bush','oakB'],1);
      wood(o,out,[470,1060,1000,1300],58,50,8,['oakA','oakB','firA'],['bush'],1);
      o.skip=null;wood(o,out,[1005,70,1510,1300],60,52,17,['redA','redB','redF','redA'],['bushR','redF'],1);
      wood(o,out,[1530,70,2700,1300],60,52,23,['dkA','dkF','bare','dkA'],['stoneA','dkF'],1.05);
      o.skip=(x,y)=>!land(x,y)||r()>.55;wood(o,out,[a,300,470,1300],62,54,31,['reed'],['reed'],1.1);o.skip=null;
      return s+paint(out)+[[1560,250],[1700,430],[1935,250],[1610,690]].map(m=>use('moth',m[0],m[1],1)).join('')}});

  const tall=build({wide:0,w:402,h:2400,u:1,free:41,pave:24,bleed:'#7c9a58',start:[40,2372],
    stops:[[112,2275],[275,2160],[300,2030],[120,1905],[100,1755],[262,1640],[312,1515],[150,1385],[88,1235],[246,1120],[314,1000],[170,870],[86,725],[236,610],[318,490],[196,340]],
    boss:{3:[232,1912,112],7:[266,1392,118],11:[288,878,114],15:[318,350,120]},signs:[[292,2322],[292,1800],[290,1284],[286,770]],
    keep:[[40,30,362,236],[176,1424,402,1424]],
    seat:w=>g(200,232,.86,throne(w)),
    draw:o=>{const out=[],a=-300,z=702,r=rng(43);let s=defs+q(`M${a} -600H${z}V3200H${a}z`,'#b7c883');
      s+=q(`M${a} 760Q0 800 200 780T${z} 800V1330Q480 1300 330 1322T${a} 1310z`,'#dcb873')+q(`M${a} -600H${z}V800Q400 760 200 790T${a} 770z`,'#8fae98')+e(200,250,190,60,'#7a9a86');
      const mere=`M${a} 1900Q-20 1850 60 1836Q210 1800 330 1850Q460 1840 ${z} 1870V3200H${a}Z`;s+=p(mere,'#6fa8a0',3,' transform="translate(0 7)"')+q(mere,'#8cc0b4')+q(`M${a} 1950Q-20 1892 70 1880Q210 1850 330 1894Q460 1890 ${z} 1916V3200H${a}Z`,'#7fb4aa');
      for(let i=0;i<34;i++){const x=-20+r()*400,y=1900+r()*480;if(o.clear(x,y-6,x+28,y+6))s+=use('wave',x,y,.9)}
      for(const [x,y,b,c] of [[200,1700,130,40],[220,1460,120,36]])s+=e(x,y,b,c,'#cbd796');for(const [x,y,b,c] of [[150,1060,110,32],[230,930,110,30]])s+=e(x,y,b,c,'#e9cd8e');
      out.push([1590,use('keep',118,1600,.66)]);
      put(o,out,'stilt',190,2070,.85);put(o,out,'stilt',50,2140,.85,1);put(o,out,'stilt',352,2240,.75);put(o,out,'stilt',360,1930,.75);put(o,out,'punt',185,2250,.8);put(o,out,'punt',60,2010,.8,1);
      put(o,out,'forge',160,1210,.85);put(o,out,'kiln',120,1080,.8);put(o,out,'kiln',350,1200,.75);put(o,out,'forge',60,960,.85);put(o,out,'kiln',208,1010,.75);
      put(o,out,'stump',160,720,.85);put(o,out,'stump',100,560,.85);put(o,out,'stump',210,480,.8);put(o,out,'stoneA',350,640,1);
      o.skip=(x,y)=>x>6&&x<230&&y>1420&&y<1600;wood(o,out,[-60,1370,470,1830],46,42,7,['oakA','oakB','firA'],['bush','oakB'],.82);
      o.skip=null;wood(o,out,[-60,850,470,1300],46,42,17,['redA','redB','redF'],['bushR','redF'],.82);
      wood(o,out,[-60,10,470,785],46,42,23,['dkA','dkF','bare'],['stoneA','dkF'],.85);
      wood(o,out,[-60,-500,470,0],46,42,27,['dkA','dkF'],['dkF'],.85);
      o.skip=()=>r()>.5;wood(o,out,[-60,1930,470,2700],50,46,31,['reed'],['reed'],.95);o.skip=null;
      return s+paint(out)+[[340,560],[60,450],[352,700]].map(m=>use('moth',m[0],m[1],.9)).join('')}});
  return {wide,tall,kit:{defs,use,throne,p,q,l,e,g}};
})();
