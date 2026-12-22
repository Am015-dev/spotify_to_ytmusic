/* ===== The journey's place: one star chart from our station to the Armada's way home, for the laptop (left to right) and the phone (bottom to top).
   Scenery only, no words. Things that would hide the road, a stop, a boss or a sign are left out by free(). The hangar beside the station fills up with every stop. ===== */
window.NA_PLACE=(function(){
  const n1=v=>Math.round(v*10)/10,P=(a,f,x)=>`<path d="M${a.map(p=>p.map(n1).join(' ')).join('L')}z" fill="${f}"${x||''}/>`,S=(d,f,x)=>`<path d="${d}" fill="${f}"${x||''}/>`,
    E=(x,y,a,b,f,o)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${o?` opacity="${o}"`:''}/>`,L=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||''}/>`,
    G=(x,y,k,s,r)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})${r?` rotate(${r})`:''}">${s}</g>`,rng=n=>()=>{n=n*16807%2147483647;return n/2147483647};
  const soft=(id,c)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".55" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const DEFS='<defs>'+soft('nqT','#2f7f8c')+soft('nqC','#b8642f')+soft('nqG','#f0b45a')+soft('nqV','#5d4a8f')+soft('nqR','#8e3138')+soft('nqW','#fff0c4')+'<linearGradient id="nqH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ead0"/><stop offset="1" stop-color="#a98f68"/></linearGradient><linearGradient id="nqM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b93a8"/><stop offset="1" stop-color="#3a4157"/></linearGradient><radialGradient id="nqP" cx=".35" cy=".3"><stop offset="0" stop-color="#9fd4d0"/><stop offset=".6" stop-color="#3f8791"/><stop offset="1" stop-color="#173c4d"/></radialGradient><radialGradient id="nqQ" cx=".35" cy=".4"><stop offset="0" stop-color="#ffe3a3"/><stop offset=".6" stop-color="#d98b45"/><stop offset="1" stop-color="#7a3a24"/></radialGradient></defs>';
  /* a cloud: a handful of soft lights along a line, bright on top */
  function cloud(r,x,y,w,h,c,c2){let s='';const puff=(n,sp,a,f,o)=>{for(let i=0;i<n;i++){const u=(r()-.5)*2,v=(r()-.5)*2,q=a*(.6+r()*.8);s+=E(x+u*w*sp,y-u*h*.22+v*h*sp*.8,q,q*(.5+r()*.25),`url(#${f})`,o)}};const m=Math.sqrt(w*h);puff(9,.4,m*.34,c,.6);puff(12,.44,m*.15,c,.8);puff(9,.36,m*.09,c2,.65);return s}
  function stars(r,x0,y0,x1,y1,n){let s='';for(let i=0;i<n;i++){const z=r();s+=E(x0+r()*(x1-x0),y0+r()*(y1-y0),z>.93?2.6:z>.6?1.6:1,z>.93?2.6:z>.6?1.6:1,z>.8?'#ffe9bf':'#dfe8ff',z>.6?.95:.6)}return s}
  /* a rock with a lit side, a dark side and two craters */
  function rock(r,x,y,k){const n=9,a=[],R=()=>.78+r()*.34;for(let i=0;i<n;i++){const t=i/n*6.283,q=R();a.push([Math.cos(t)*30*q,Math.sin(t)*23*q])}
    const m=a.map(([u,v])=>[u*.62-5,v*.58-5]);return G(x,y,k,P(a,'#4b3c3a')+P(a.map(([u,v])=>[u*.93-1.5,v*.9-2]),'#8a6d58')+P(m,'#b8967a')+E(8,5,6,4.4,'#6b5246')+E(-11,-4,4,3,'#92745f')+E(-2,9,3,2.2,'#6b5246'))}
  /* our ring station: hub, ring, spokes, lights */
  const station=(x,y,k)=>G(x,y,k,E(0,8,128,46,'#0a1226',.4)+'<ellipse rx="112" ry="38" fill="none" stroke="#6d5a3c" stroke-width="22"/><ellipse cy="-4" rx="112" ry="38" fill="none" stroke="url(#nqH)" stroke-width="15"/>'+L('M-104 -8L-22 -4M104 -8L22 -4M-40 -36L-10 -12M40 28L12 6','#cdb68a',8)+S('M-26 26V-44Q0 -62 26 -44V26Q0 42 -26 26z','url(#nqH)')+S('M6 38V-54Q18 -52 26 -44V26Q18 34 6 38z','#8a7149',' opacity=".55"')+L('M0 -56V-92','#e9dcc0',4)+E(0,-94,5,5,'#ffb648')+[-90,-66,-34,34,66,90].map(a=>E(a,-4+Math.sqrt(1-(a/112)**2)*38,3.6,3.6,'#ffd98a')).join('')+[-34,-18,-2,14].map(v=>E(-12,v,3,3.6,'#3f8791')+E(2,v,3,3.6,'#3f8791')).join(''));
  /* a gate: two pylons and a beam of light between them */
  const gate=(x,y,k,c)=>G(x,y,k,[-46,46].map(a=>P([[a-11,46],[a+11,46],[a+6,-46],[a-6,-46]],'url(#nqM)')+P([[a+2,46],[a+11,46],[a+6,-46],[a+1,-46]],'#2a3148',' opacity=".6"')+E(a,-50,8,8,c)+[-24,0,24].map(v=>E(a-2,v,2.6,2.6,'#ffd98a')).join('')).join('')+L('M-40 -46Q0 -66 40 -46',c,4,' opacity=".8"'));
  /* a dead ship: a hull broken in two, ribs showing */
  const wreck=(x,y,k,r)=>G(x,y,k,P([[-74,-6],[-46,-21],[-8,-19],[-15,-8],[-4,1],[-13,10],[-5,18],[-48,17]],'url(#nqM)')+P([[-46,-21],[-8,-19],[-13,-13],[-48,-14]],'#b3bacb')+P([[16,-17],[44,-14],[70,-30],[74,-4],[66,18],[20,17],[27,8],[14,1],[25,-8]],'#59627a')+P([[44,-14],[70,-30],[71,-22],[46,-8]],'#8b93a8')+L('M-5 -12L4 -9M-2 -1L8 1M-7 9L5 11','#a4552f',2.6)+[-52,-40,-28].map(a=>E(a,-1,3.4,3.4,'#1a2136')).join('')+E(54,2,8,8,'#1a2136'),r);
  /* small ships seen from above, nose to the right: ours cream, theirs slate and red */
  const ours=(x,y,k,r)=>G(x,y,k,P([[18,0],[4,-4],[-6,-15],[-12,-15],[-9,-4],[-15,-3],[-15,3],[-9,4],[-12,15],[-6,15],[4,4]],'#f2e3c2')+P([[18,0],[4,0],[-15,0],[-15,3],[-9,4],[-12,15],[-6,15],[4,4]],'#c2a679')+E(2,0,4,2,'#3f8791'),r);
  const theirs=(x,y,k,r)=>G(x,y,k,S('M10 -3Q14 -16 -6 -17Q4 -10 -1 -4H-9V4H-1Q4 10 -6 17Q14 16 10 3Q14 0 10 -3z','#8e3a3a')+S('M10 0H-9V4H-1Q4 10 -6 17Q14 16 10 3Q12 2 11 0z','#5c2630')+E(3,0,4,3,'#f0b45a'),r);
  /* the storm: turning arms of cloud with a bright eye, the way through */
  function storm(r,x,y,k){let s='';for(let a=0;a<5;a++)for(let i=0;i<15;i++){const t=a*1.257+i*.21,q=50+i*19;s+=E(x+Math.cos(t)*q*k,y+Math.sin(t)*q*.62*k,(28+i*4.2)*k,(17+i*2.4)*k,i%5===3?'url(#nqG)':'url(#nqC)',.75)}
    return s+E(x,y,96*k,62*k,'url(#nqW)')+E(x,y,44*k,30*k,'url(#nqW)')}
  const bolt=(x,y,k)=>L(`M${x} ${y}l${12*k} ${22*k}l${-14*k} ${6*k}l${16*k} ${28*k}`,'#ffe9bf',3*k,' opacity=".9"');
  const planet=(x,y,r,f,ring)=>(ring?`<path d="M${x-r*1.75} ${y+r*.28}A${r*1.8} ${r*.42} -12 0 1 ${x+r*1.7} ${y-r*.42}" fill="none" stroke="#e8c48b" stroke-width="${r*.13}" opacity=".8"/>`:'')+E(x,y,r,r,`url(#${f})`)+(ring?`<path d="M${x-r*1.75} ${y+r*.28}A${r*1.8} ${r*.42} -12 0 0 ${x+r*1.7} ${y-r*.42}" fill="none" stroke="#f6dcae" stroke-width="${r*.15}"/>`:'');
  /* the hangar: 20 berths on a deck; every stop done leaves one ship, ours from the first half, theirs from the second */
  function hangar(x,y,k){let done=0;try{const p=GXC.progress().ch;done=window.CAMPAIGN.chapters.filter(c=>p[c.id]&&p[c.id].beaten).length}catch(e){}
    let s=P([[-128,-34],[128,-34],[140,38],[-140,38]],'#1a2136')+P([[-128,-38],[128,-38],[140,32],[-140,32]],'#59627a')+P([[-122,-33],[122,-33],[132,27],[-132,27]],'#39425a');
    for(let i=0;i<20;i++){const c=i%10,w=i>9,a=(-108+c*24)*(w?1.06:1),b=w?14:-17;s+=L(`M${a-8} ${b+11}h16`,i<done?'#ffb648':'#6b7590',2.4)+(i<done?(w?theirs:ours)(a,b,.62,-90):'')}
    return G(x,y,k,s)}
  function build(o){const pts=[],p=[o.start].concat(o.stops);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*(b[k]+(c[k]-a[k])/6)+3*u*t*t*(c[k]-(d[k]-b[k])/6)+t*t*t*c[k]))}}
    const hw=o.wide?150:92,zones=Object.values(o.boss).map(b=>[b[0]-b[2]*.55,b[1]-b[2],b[0]+b[2]*.55,b[1]+8]).concat(o.signs.map(s=>[s[0]-hw,s[1]-48,s[0]+hw,s[1]+8]),o.keep||[],o.stops.map(s=>[s[0]-46,s[1]-(o.wide?84:80),s[0]+46,s[1]+50]));
    o.free=(x,y,a,b)=>!pts.some(q=>Math.abs(q[0]-x)<a+o.pave&&Math.abs(q[1]-y)<b+o.pave)&&!zones.some(z=>x+a>z[0]&&x-a<z[2]&&y+b>z[1]&&y-b<z[3]);
    /* things strewn over a region wherever there is room */
    o.strew=(r,x0,y0,x1,y1,n,a,b,f)=>{let s='',had=[];for(let i=0,k=0;i<n*14&&k<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0),z=.6+r()*.7;if(!o.free(x,y,a*z,b*z)||had.some(h=>Math.hypot(h[0]-x,h[1]-y)<a*(z+h[2])*.95))continue;had.push([x,y,z]);k++;s+=f(x,y,z)}return s};
    return Object.assign(o,{under:()=>DEFS+o.draw(o),over:()=>''})}
  const wide=build({wide:1,w:2048,h:1000,pave:30,bleed:'#101a35',start:[70,560],
    stops:[[190,640],[330,760],[470,650],[400,480],[530,330],[680,430],[640,610],[760,760],[910,680],[960,490],[900,310],[1050,200],[1200,290],[1160,480],[1290,620],[1430,740],[1580,650],[1540,450],[1650,290],[1800,390]],
    signs:[[250,890],[770,905],[1120,75],[1610,850]],boss:{4:[640,300,150],9:[1075,560,150],14:[1390,560,150],19:[1920,470,160]},keep:[[20,270,330,560],[60,60,420,240]],
    draw:o=>{const r=rng(77),B=-700,Z=2748;let s=`<rect x="${B}" y="-900" width="${Z-B}" height="2800" fill="#101a35"/>`;
      s+=cloud(r,220,560,760,760,'nqT','nqT')+cloud(r,800,560,560,900,'nqC','nqG')+cloud(r,1260,480,520,900,'nqV','nqV')+cloud(r,1800,480,700,960,'nqR','nqC')+stars(r,B,-500,Z,1500,620);
      s+=planet(1010,1010,150,'nqP',0)+planet(430,110,62,'nqQ',1)+storm(r,1880,300,1.02);
      s+=station(170,390,1)+hangar(210,180,1.05)+gate(585,205,.8,'#7fd4d0')+gate(1432,884,.7,'#ff9a5c');
      s+=o.strew(r,600,60,1010,960,34,34,26,(x,y,k)=>rock(r,x,y,k))+o.strew(r,1040,110,1420,960,11,82,34,(x,y,k)=>wreck(x,y,k*.95,(r()-.5)*50));
      s+=o.strew(r,40,650,560,980,6,24,22,(x,y,k)=>ours(x,y,k*1.2,-10))+o.strew(r,1460,60,2040,960,22,26,24,(x,y,k)=>theirs(x,y,k*1.15,-20));
      return s+bolt(1730,120,1.2)+bolt(2010,560,1.3)+bolt(1700,860,1)}});
  const TX=[120,270,316,190,92,150,292,318,190,86,150,290,312,180,90,170,300,280,140,214],TY=[2560,2470,2345,2235,2120,1965,1870,1735,1640,1520,1370,1275,1140,1040,915,765,665,530,430,290];
  const tall=build({w:402,h:2700,pave:24,bleed:'#101a35',start:[60,2640],stops:TX.map((x,i)=>[x,TY[i]]),signs:[[290,2640],[92,1790],[110,1190],[300,800]],
    boss:{4:[318,2028,108],9:[232,1545,122],14:[236,945,122],19:[326,330,122]},keep:[[0,2290,170,2440],[250,2160,402,2290]],
    draw:o=>{const r=rng(41);let s='<rect x="-400" y="-700" width="1202" height="4100" fill="#101a35"/>';
      s+=cloud(r,200,2420,620,620,'nqT','nqT')+cloud(r,200,1740,620,640,'nqC','nqG')+cloud(r,200,1130,620,600,'nqV','nqV')+cloud(r,200,420,640,900,'nqR','nqC')+stars(r,-200,-400,602,3000,560);
      s+=planet(388,1420,92,'nqP',0)+storm(r,214,150,.8)+station(82,2372,.6)+hangar(326,2238,.5)+gate(96,2010,.5,'#7fd4d0')+gate(80,820,.5,'#ff9a5c');
      s+=o.strew(r,-10,1500,412,2010,26,30,23,(x,y,k)=>rock(r,x,y,k*.86))+o.strew(r,0,900,402,1470,9,66,28,(x,y,k)=>wreck(x,y,k*.78,(r()-.5)*50));
      s+=o.strew(r,10,2440,392,2690,4,22,20,(x,y,k)=>ours(x,y,k,-60))+o.strew(r,0,60,402,860,22,22,20,(x,y,k)=>theirs(x,y,k*.95,-80));return s+bolt(40,360,1)+bolt(360,560,1)}});
  /* the same things behind the acted scenes (journey.js): box 200 x 100 */
  const scene=(seed,f)=>{const r=rng(seed);return {box:[200,100],svg:DEFS+'<rect x="-10" y="-10" width="220" height="120" fill="#16223f"/>'+f(r)}};
  const small=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`,ground=(c,d)=>S('M-10 88Q60 82 110 86T210 84V110H-10z',c)+S('M-10 93Q60 88 110 91T210 90V110H-10z',d);
  const back={
    station:scene(5,r=>cloud(r,110,40,190,90,'nqT','nqT')+small(0,0,.35,stars(r,0,0,570,290,110))+planet(166,26,13,'nqQ',1)+small(62,40,.32,station(0,0,1))+S('M-10 84H210V110H-10z','#59627a')+S('M-10 84H210V87H-10z','#8b93a8')+[10,40,70,100,130,160,190].map(x=>E(x,93,3,1,'#ffb648')).join('')),
    belt:scene(9,r=>cloud(r,100,50,220,90,'nqC','nqG')+small(0,0,.35,stars(r,0,0,570,290,70))+[[22,22,.5],[60,38,.3],[150,20,.55],[182,48,.36],[104,16,.26],[128,46,.2]].map(q=>rock(r,...q)).join('')+ground('#8a6d58','#6b5246')),
    wreck:scene(13,r=>cloud(r,100,45,220,90,'nqV','nqV')+small(0,0,.35,stars(r,0,0,570,290,90))+wreck(52,30,.42,-14)+wreck(150,44,.52,18)+wreck(112,16,.2,40)+ground('#59627a','#39425a')),
    rift:scene(21,r=>cloud(r,100,50,240,110,'nqR','nqC')+storm(r,104,36,.26)+[[20,24],[36,40],[170,22],[186,42],[160,54]].map(q=>theirs(q[0],q[1],.34,-20)).join('')+bolt(30,4,.5)+bolt(178,62,.3)+ground('#7a3f33','#5a2c2a'))};
  return {wide,tall,back};
})();
