/* ===== The journey's place: Crown City as one drawn picture, for the laptop (left to right) and the phone (bottom to top). Scenery only, no words.
   Everything stands on a baseline y; pieces that would hide the road, a stop, a boss or a sign are left out by clear(). ===== */
window.CC_PLACE=(function(){
  const S=(d,f,x)=>`<path d="${d}" fill="${f}"${x||''}/>`,P=(a,f)=>S('M'+a.map(p=>p.map(v=>Math.round(v*10)/10).join(' ')).join('L')+'z',f),
    R=(x,y,w,h,f,r)=>`<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" fill="${f}"${r?` rx="${r}"`:''}/>`,
    E=(x,y,a,b,f)=>`<ellipse cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" rx="${+a.toFixed(1)}" ry="${+b.toFixed(1)}" fill="${f}"/>`,
    L=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||''}/>`;
  const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
  const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const dark=(c,t)=>mix(c,'#2b2350',t),lite=(c,t)=>mix(c,'#ffffff',t);

  /* ---- buildings: a solid block with a front, a darker side and a lighter roof ---- */
  function box(x,y,w,h,d,c,roof){const e=d*.5;return P([[x+w,y],[x+w+d,y-e],[x+w+d,y-e-h],[x+w,y-h]],dark(c,.28))+R(x,y-h,w,h,c)+P([[x,y-h],[x+w,y-h],[x+w+d,y-h-e],[x+d,y-h-e]],roof||lite(c,.35))}
  function windows(x,y,w,h,c,o){const cols=Math.max(2,Math.round(w/17)),rows=Math.max(1,Math.floor((h-(o.shop?30:14))/20)),g=w/cols;let s='';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)s+=R(x+g*i+g*.24,y-h+10+j*20,g*.52,11,(i*3+j*5+Math.round(w))%7===0?'#ffe39a':c,1.5);return s}
  function house(x,y,w,h,d,c,o){o=o||{};let s=E(x+w/2+d*.6,y+1,w*.72+d*.4,9,'rgba(43,35,80,.14)')+box(x,y,w,h,d,c,o.roof)+windows(x,y,w,h,o.glass||dark(c,.45),o);
    if(o.shop){s+=R(x+4,y-20,w-8,20,'#fff6df',2)+R(x+w/2-6,y-17,12,17,dark(c,.5),1);const n=Math.max(3,Math.round(w/12)),g=(w+4)/n;for(let i=0;i<n;i++)s+=S(`M${x-2+i*g} ${y-29}h${g}v7a${g/2} 5 0 0 1 ${-g} 0z`,i%2?'#fffaf0':o.shop)}
    if(o.tank){const a=x+w*.42,b=y-h-d*.25;s+=L(`M${a-7} ${b}v-9M${a+7} ${b}v-9`,'#5d5470',2.5)+R(a-10,b-26,20,18,'#b5774a',2)+P([[a-12,b-26],[a+12,b-26],[a,b-36]],'#8a5433')}
    if(o.mast){const a=x+w*.5,b=y-h-d*.25;s+=L(`M${a} ${b}v-26M${a-6} ${b-14}h12`,'#5d5470',2.5)+E(a,b-27,3.5,3.5,'#e0512f')}
    if(o.gable)s+=P([[x-3,y-h],[x+w+3,y-h],[x+w/2,y-h-w*.42]],o.gable)+P([[x+w+3,y-h],[x+w+d+2,y-h-d*.5],[x+w/2+d,y-h-w*.42-d*.5],[x+w/2,y-h-w*.42]],dark(o.gable,.22));
    return s}
  const tree=(x,y,k,c)=>{c=c||'#6fae62';return E(x+4*k,y+1,15*k,5*k,'rgba(43,35,80,.16)')+R(x-2.5*k,y-14*k,5*k,14*k,'#8a5f3f')+E(x,y-26*k,15*k,16*k,c)+E(x-4*k,y-31*k,9*k,9*k,lite(c,.22))};
  const pine=(x,y,k)=>E(x+3*k,y+1,13*k,4*k,'rgba(43,35,80,.16)')+R(x-2*k,y-9*k,4*k,9*k,'#8a5f3f')+P([[x-14*k,y-8*k],[x+14*k,y-8*k],[x,y-34*k]],'#4f9a68')+P([[x-10*k,y-22*k],[x+10*k,y-22*k],[x,y-44*k]],'#62ae78');
  const car=(x,y,c)=>E(x+15,y+1,20,4,'rgba(43,35,80,.18)')+R(x,y-12,32,10,c,4)+R(x+6,y-20,18,10,lite(c,.55),4)+E(x+8,y-2,4,4,'#2b2350')+E(x+24,y-2,4,4,'#2b2350');
  const cloud=(x,y,k)=>E(x,y,46*k,16*k,'#fff')+E(x-20*k,y-10*k,20*k,15*k,'#fff')+E(x+12*k,y-14*k,26*k,19*k,'#fff');
  const wave=(x,y)=>L(`M${x} ${y}q8 -6 16 0t16 0`,'#a9d9ee',3);
  const boat=(x,y,k,c)=>E(x,y+3*k,42*k,8*k,'#4f9cc4')+P([[x-36*k,y-14*k],[x+40*k,y-14*k],[x+27*k,y+4*k],[x-26*k,y+4*k]],c)+R(x-34*k,y-16*k,72*k,5*k,'#fffaf0',2)+R(x-16*k,y-33*k,28*k,18*k,'#fffaf0',2)+[0,1,2].map(i=>R(x+(-12+i*8)*k,y-29*k,5*k,6*k,'#2f6f94',1)).join('')+R(x-2*k,y-47*k,9*k,15*k,'#e0512f',1);
  const sail=(x,y,k)=>E(x,y+2*k,22*k,5*k,'#4f9cc4')+P([[x-20*k,y-8*k],[x+22*k,y-8*k],[x+13*k,y+3*k],[x-13*k,y+3*k]],'#b5774a')+P([[x,y-50*k],[x,y-11*k],[x+20*k,y-11*k]],'#fffaf0')+P([[x-3*k,y-44*k],[x-3*k,y-11*k],[x-17*k,y-11*k]],'#ffc93c');
  const crate=(x,y,c)=>box(x,y,40,17,12,c)+[1,2,3,4].map(i=>R(x+i*8-1,y-14,2,11,dark(c,.25))).join('');
  const stack=(x,y,a)=>a.map((c,i)=>crate(x+(i>2?22:(i%2)*42),y-(i>2?34:i>1?17:0),c)).join('');
  const crane=(x,y,k,f)=>{const m=v=>x+v*k*f;return E(x,y+1,34*k,7*k,'rgba(43,35,80,.18)')+L(`M${m(-20)} ${y}L${m(-8)} ${y-104*k}M${m(20)} ${y}L${m(8)} ${y-104*k}M${m(-17)} ${y-28*k}L${m(12)} ${y-66*k}M${m(17)} ${y-28*k}L${m(-12)} ${y-66*k}`,'#e08a2c',6*k)+L(`M${m(-44)} ${y-108*k}H${m(98)}M${m(0)} ${y-140*k}L${m(94)} ${y-110*k}M${m(0)} ${y-140*k}L${m(-40)} ${y-110*k}M${m(0)} ${y-108*k}V${y-140*k}`,'#c9711c',6*k)+R(x-13*k,y-122*k,26*k,20*k,'#fffaf0',3)+L(`M${m(76)} ${y-106*k}V${y-62*k}`,'#5d5470',2.5)+R(m(76)-13*k,y-62*k,26*k,13*k,'#3a7fae',2)};
  const light=(x,y,k)=>E(x+4*k,y+2,36*k,11*k,'#8f8aa0')+E(x,y-4*k,34*k,10*k,'#b9b4c6')+[0,1,2,3].map(i=>P([[x-(20-i*2.6)*k,y-(6+i*24)*k],[x+(20-i*2.6)*k,y-(6+i*24)*k],[x+(17.4-i*2.6)*k,y-(30+i*24)*k],[x-(17.4-i*2.6)*k,y-(30+i*24)*k]],i%2?'#fffaf0':'#d8472c')).join('')+R(x-14*k,y-107*k,28*k,6*k,'#4a4458',2)+R(x-8*k,y-122*k,16*k,16*k,'#ffe39a',1)+P([[x-12*k,y-121*k],[x+12*k,y-121*k],[x,y-136*k]],'#d8472c');
  const floe=(x,y,k)=>P([[x-34*k,y],[x-20*k,y-11*k],[x+14*k,y-13*k],[x+36*k,y-3*k],[x+22*k,y+9*k],[x-16*k,y+10*k]],'#a7d3ea')+P([[x-34*k,y-4*k],[x-20*k,y-15*k],[x+14*k,y-17*k],[x+36*k,y-7*k],[x+22*k,y+4*k],[x-16*k,y+5*k]],'#f3fbff');
  const crystal=(x,y,k,c)=>[[-14,30,9],[12,38,10],[0,58,12]].map(q=>{const a=x+q[0]*k,h=q[1]*k,w=q[2]*k;return P([[a-w,y],[a-w,y-h*.7],[a,y-h],[a,y]],c)+P([[a,y],[a,y-h],[a+w,y-h*.7],[a+w,y]],dark(c,.22))}).join('');
  const fountain=(x,y)=>E(x,y+5,38,15,'#b9a98a')+E(x,y,38,15,'#fff6df')+E(x,y,31,11,'#6fb7d9')+R(x-4,y-24,8,24,'#fff6df',2)+E(x,y-24,15,5,'#fff6df')+E(x,y-26,11,3.5,'#a9d9ee')+L(`M${x} ${y-38}q-14 2 -16 24M${x} ${y-38}q14 2 16 24`,'#a9d9ee',3);
  /* the way in: a split in the park with a ring of stones */
  const crack=(x,y,k)=>E(x,y+7*k,60*k,28*k,'#5f8f55')+[...Array(12)].map((_,i)=>{const a=i/12*6.283;return E(x+Math.cos(a)*50*k,y+Math.sin(a)*23*k,11*k,9*k,i%2?'#4fa9a0':'#7cc7bd')}).join('')+E(x,y,42*k,18*k,'#6b4fb3')+E(x+3*k,y+1*k,28*k,11*k,'#8f74d4')+E(x+6*k,y+2*k,14*k,5*k,'#cbbcf2');
  /* the great ring between the hill and the far side: the back half is under the road, the front half over it */
  const ringS=(x,y,k,front)=>{const a=74*k,b=150*k,cy=y-96*k,half=front?`M${x} ${cy-b}A${a} ${b} 0 0 1 ${x} ${cy+b}`:`M${x} ${cy+b}A${a} ${b} 0 0 1 ${x} ${cy-b}`;let s='';
    if(!front)s+=E(x,cy,a,b,'#7a5cc4')+E(x+4*k,cy+4*k,a*.74,b*.74,'#957ad8')+E(x+8*k,cy+8*k,a*.44,b*.46,'#b7a2ea')+L(`M${x-34*k} ${cy-46*k}q30 -52 62 -8M${x+38*k} ${cy+48*k}q-32 50 -64 6`,'#e4daf9',5*k);
    s+=L(half,'#3f8a84',31*k,' stroke-linecap="butt"')+L(half,'#6cc0b5',20*k,' stroke-linecap="butt"');
    for(let i=0;i<7;i++){const t=(front?-1:1)*1.5708+(i/6)*3.1416,px=x+Math.cos(t)*a,py=cy+Math.sin(t)*b;s+=E(px,py,6*k,6*k,'#ffc93c')}return s};
  /* the Crown Spire: the tallest thing in the city */
  const spire=(x,y,k)=>{let s=E(x+10*k,y+3,92*k,20*k,'rgba(43,35,80,.16)'),w=66,h=0;[[66,58,'#f4e3b8'],[52,62,'#fff1cf'],[39,62,'#f4e3b8'],[27,48,'#fff1cf']].forEach(q=>{w=q[0]*k;const b=y-h*k;s+=box(x-w/2-6*k,b,w,q[1]*k,16*k,q[2],'#ffc93c');const n=Math.max(2,Math.round(q[0]/16));for(let j=0;j<Math.floor(q[1]/22);j++)for(let i=0;i<n;i++)s+=R(x-w/2-6*k+w/n*i+w/n*.27,b-(q[1]-10-j*20)*k-2*k,w/n*.46,12*k,'#4f7fa6',2*k);h+=q[1]});
    const c=y-h*k;return s+R(x-23*k,c-14*k,42*k,14*k,'#e2a11d',2)+P([[x-26*k,c-12*k],[x-34*k,c-48*k],[x-16*k,c-30*k],[x-2*k,c-58*k],[x+12*k,c-30*k],[x+30*k,c-48*k],[x+22*k,c-12*k]],'#ffc93c')+E(x-34*k,c-49*k,5*k,5*k,'#e0512f')+E(x-2*k,c-59*k,6*k,6*k,'#e0512f')+E(x+30*k,c-49*k,5*k,5*k,'#e0512f')};
  /* a floating island: a grass top on a tapering rock */
  const isle=(x,y,a,b,c)=>P([[x-a*.96,y+4],[x-a*.62,y+b*1.5],[x-a*.2,y+b*1.9],[x+a*.06,y+b*2.9],[x+a*.36,y+b*1.8],[x+a*.7,y+b*1.4],[x+a*.96,y+4]],'#8f7fc2')+P([[x+a*.1,y+4],[x+a*.06,y+b*2.9],[x+a*.36,y+b*1.8],[x+a*.7,y+b*1.4],[x+a*.96,y+4]],'#7767ac')+E(x,y+6,a,b,dark(c,.18))+E(x,y,a,b,c);
  const hang=(x,y,w,h,c)=>`<g transform="translate(0 ${2*y}) scale(1 -1)">${box(x,y,w,h,12,c)}${windows(x,y,w,h,dark(c,.45),{})}</g>`;

  /* ---- what must stay free ---- */
  function field(o){const p=[o.start].concat(o.stops),pts=[],free=o.free;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=[c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6];
      for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*c[k]))}}
    const zones=o.stops.map(s=>[s[0]-free*1.15,s[1]-free*1.25,s[0]+free*1.15,s[1]+free*1.25]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.55,b[1]-b[2]*.9,b[0]+b[2]*.55,b[1]+10]),o.signs.map(s=>[s[0]-(o.wide?150:95),s[1]-46,s[0]+(o.wide?150:95),s[1]+8]),o.keep||[]);
    const near=(x0,y0,x1,y1,m)=>pts.some(q=>q[0]>x0-m&&q[0]<x1+m&&q[1]>y0-m&&q[1]<y1+m);
    return {pts,clear:(x0,y0,x1,y1,m)=>!near(x0,y0,x1,y1,m==null?o.pave:m)&&!zones.some(z=>x0<z[2]&&x1>z[0]&&y0<z[3]&&y1>z[1])}}
  const line=(o,a,b)=>{const p=o.f.pts;return p.slice(Math.round(a*20),Math.round(b*20)+1).map((q,i)=>(i?'L':'M')+q.map(v=>v.toFixed(1)).join(' ')).join('')};

  /* rows of lots, far to near; each lot asks the region for a building and is skipped when it would hide something */
  function lots(o,box4,step,row,seed,make){const r=rng(seed),out=[];let n=0;for(let y=box4[1];y<=box4[3];y+=row,n++)for(let x=box4[0]+(n%2)*step*.45;x<box4[2];x+=step){const X=x+(r()-.5)*step*.22,Y=y+(r()-.5)*row*.2,q=[r(),r(),r()];const tries=make(X,Y,q);for(const b of tries){if(!b)continue;if(o.f.clear(b.x-2,b.y-b.h-(b.top||12),b.x+b.w+(b.d||0)+2,b.y+6)){out.push([b.y,b.s]);break}}}return out}
  const TOWN=['#d9694a','#f0c05a','#5fa8a0','#f3dcae','#e58f6b','#8fb7c9','#c9566a','#f7ead0'],AWN=['#d8472c','#2f8f86','#3a6fae','#c9861a'];
  const town=(hi)=>(x,y,q)=>{const c=TOWN[Math.floor(q[0]*8)],w=46+q[1]*24,h=hi(y)*(.62+q[2]*.7),mk=(w,h,o)=>({x,y,w,h,d:18,top:o.tank?46:o.gable?w*.42+10:12,s:house(x,y,w,h,18,c,o)});
    return [mk(w,h,h>84?(q[1]>.5?{tank:1}:{mast:q[0]>.5}):{shop:AWN[Math.floor(q[2]*4)]}),mk(w*.9,50,{gable:q[0]>.5?'#a5472f':'#4a6f8f'}),{x:x+14,y,w:30,h:42,s:tree(x+28,y,1)},{x:x+10,y,w:20,h:28,s:tree(x+20,y,.7)}]};
  const OFF=['#7fa6bd','#dfe9ee','#5f8fa8','#a8c6c4','#c7d8e2'];
  const tower=(hi)=>(x,y,q)=>{const c=OFF[Math.floor(q[0]*5)],w=38+q[1]*18,h=hi(y)*(.6+q[2]*.75),t=(k,o)=>({x,y,w,h:h*k,d:16,top:o.mast?40:12,s:house(x,y,w,h*k,16,c,Object.assign({glass:c==='#dfe9ee'||c==='#c7d8e2'?'#6f97b0':lite(c,.5)},o))});
    return [q[2]>.24?t(1,{mast:q[0]>.6}):null,q[2]>.24?t(.55,{}):null,{x:x+8,y,w:30,h:46,s:pine(x+22,y,1)},{x:x+10,y,w:20,h:32,s:pine(x+20,y,.7)}]};
  const FAR=['#c5b0ee','#f2b8c6','#a9dcc9','#f5d58f'];
  const paint=a=>a.sort((p,q)=>p[0]-q[0]).map(p=>p[1]).join('');
  const put=(o,out,y,x0,y0,x1,y1,s)=>{if(o.f.clear(x0,y0,x1,y1))out.push([y,s])};
  /* quays and islands follow the road: a wide band with a darker edge below it */
  const band=(d,w,top,side,h)=>L(d,side,w,` transform="translate(0 ${h})"`)+L(d,top,w);

  function build(o){o.f=field(o);let memo=null;o.under=()=>memo||(memo=o.draw(o));o.over=()=>o.front(o);return o}

  /* ================= laptop: 2048 x 1000 ================= */
  const wide=build({wide:1,w:2048,h:1000,u:1.15,free:46,pave:32,bleed:'#ead9b4',start:[44,905],
    stops:[[150,840],[318,775],[196,622],[345,520],[478,650],[640,800],[806,735],[690,580],[822,450],[975,590],[1082,775],[1246,840],[1372,715],[1216,600],[1322,462],[1466,392],[1716,470],[1880,590],[1716,715],[1880,842]],
    signs:[[470,975],[760,968],[1230,968],[1760,968]],
    boss:{4:[468,565,118],9:[1010,480,150],15:[1392,322,140],19:[1958,790,140]},
    keep:[[1520,60,1650,520],[1455,60,1545,330],[0,850,120,960]],
    front:o=>ringS(1594,452,1,true),
    draw:o=>{const f=o.f,out=[],B=-700,Z=2748;let s=R(B,-600,Z-B,800,'#cfe8f4')+E(300,70,44,44,'#ffe39a');
      const fade='<linearGradient id="ccfar" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ddd2f3" stop-opacity="0"/><stop offset="1" stop-color="#ddd2f3"/></linearGradient>';
      [[520,60,1],[900,95,.8],[1180,50,.9],[-150,90,1.2]].forEach(c=>s+=cloud(...c));
      /* the far skyline */
      let r=rng(77);for(let x=B;x<1560;x+=42){const h=26+r()*70;s+=R(x,196-h,38,h+20,r()>.5?'#b3d3e3':'#bfdbe8')}
      /* water, then the two banks */
      s+=R(B,190,1500-B,1400,'#7cc0de')+fade+R(1180,-600,320,800,'url(#ccfar)')+R(1499,-600,Z-1499,2200,'#ddd2f3')+E(1900,120,34,34,'#fffaf0')+cloud(1730,70,.8)+cloud(1590,640,.7)+cloud(1500,940,1)+cloud(1990,985,.8);for(let i=0;i<70;i++){const x=560+r()*520,y=215+r()*800;if(f.clear(x-4,y-8,x+36,y+6,70))s+=wave(x,y)}
      const town1='M-700 196H520q34 60 6 130q-30 70 22 150q44 70 -6 150q-50 80 10 170q50 80 20 160q-20 60 0 700H-700z';
      s+=S(town1,'#b9a27a',' transform="translate(7 20)"')+S(town1,'#ead9b4');
      const hill=d=>`M${1072+d} 196H1520q22 90 4 190q-18 90 12 190q26 110 -8 200q-30 90 6 224V1700H${1046+d}q-26 -700 -6 -760q24 -90 -14 -180q-34 -90 16 -190q40 -90 6 -190q-14 -50 24 -184z`;
      s+=S(hill(0),'#8d7a63',' transform="translate(12 24)"')+S(hill(0),'#b5d694');
      /* town: lighter streets and a park round the split */
      s+=L('M-700 720H150M-700 470H300M60 200V640M430 200V470M-300 200V1000','#f7edd3',22)+S('M-60 800q90 -40 160 10q50 60 10 130q-60 90 -190 60q-80 -90 20 -200z','#a9cf8c')+E(478,664,104,60,'#f7edd3')+E(478,664,84,46,'#efe0bb');
      /* hill: three terraces with stone walls */
      const edge=[[1050,690,1536],[1062,520,1522],[1050,345,1532]],tones=['#a5cb85','#97c078','#89b46c'];s+='<clipPath id="cchill">'+S(hill(0),'#000')+'</clipPath><g clip-path="url(#cchill)">'+edge.map(([a,y],i)=>{const d=k=>`M1020 ${y+k}q130 -26 270 -4t270 -2`;return S(d(22)+'V190H1020z','#a99f93')+S(d(0)+'V190H1020z',tones[i])}).join('')+'</g>';
      /* quays under the harbor road, islands under the far road */
      s+=band(line(o,5.5,10.4),118,'#e4d5b6','#a88d63',20)+R(700,330,250,70,'#a88d63',10)+R(700,312,250,70,'#e4d5b6',10)+R(850,880,190,64,'#a88d63',10)+R(850,862,190,64,'#e4d5b6',10);
      [[1650,250,60,17],[1800,300,90,22],[1985,390,80,20],[1610,860,56,16],[2160,560,130,30],[2150,250,110,26]].forEach(q=>s+=isle(q[0],q[1],q[2],q[3],'#b5e0cb'));
      s+=band(line(o,16.65,20),136,'#bfe5d3','#8f7fc2',30)+isle(1720,930,170,34,'#bfe5d3');
      /* things that stand */
      const T=town(y=>y<330?120:y<560?86:72);out.push(...lots(o,[B,236,500,980],78,74,11,(x,y,q)=>x<110&&y>780?[{x:x+10,y,w:30,h:44,s:tree(x+24,y,1)}]:T(x,y,q)));
      out.push(...lots(o,[1070,236,1500,985],54,48,29,tower(y=>y<330?120:y<520?92:78)));
      out.push([672,fountain(398,672)]);
      put(o,out,372,712,250,900,372,crane(742,372,1,1)+stack(815,372,['#d8472c','#3a7fae','#ffc93c','#5fa8a0']));
      out.push([939,house(870,918,64,34,18,'#c9566a',{gable:'#7d3346'})+house(955,918,60,34,18,'#5fa8a0',{gable:'#35665f'})]);
      out.push([330,light(1010,300,1)],[262,boat(620,262,.9,'#3a6fae')],[420,sail(600,410,1.1)],[700,sail(905,690,1)],[940,boat(690,950,1,'#c9566a')],[500,boat(585,560,.7,'#2f8f86')]);
      [[905,520,.8],[1040,640,.9],[940,680,.7],[890,420,.6],[1040,430,.8]].forEach(q=>{if(f.clear(q[0]-30,q[1]-16,q[0]+34,q[1]+10,64))out.push([q[1],floe(...q)])});
      out.push([298,spire(1492,310,.92)],[453,ringS(1594,452,1,false)]);
      /* the far side */
      out.push([251,crystal(1650,252,.8,'#b79be8')],[301,tree(1770,302,1,'#f2b8c6')+tree(1840,304,1.2,'#b79be8')+crystal(1806,302,.9,'#7fd0c0')],[391,crystal(1960,392,1,'#f2b8c6')+tree(2012,394,1,'#7fd0c0')],[861,crystal(1610,862,.7,'#b79be8')],[561,tree(2130,562,1.4,'#b79be8')+crystal(2200,562,1.2,'#7fd0c0')],[252,tree(2150,252,1.3,'#f2b8c6')]);
      out.push([10,hang(1784,336,42,60,'#f2b8c6')+hang(1968,424,38,52,'#f5d58f')+hang(2140,300,40,60,'#a9dcc9')]);
      out.push(...lots(o,[1650,420,2010,930],58,46,53,(x,y,q)=>{const c=FAR[Math.floor(q[0]*4)];return f.clear(x,y-6,x+40,y+4,34)&&!f.clear(x+8,y-8,x+30,y,56)?[{x,y,w:34,h:46,s:q[1]>.5?tree(x+18,y,.9,dark(c,.06)):crystal(x+18,y,.75,c)}]:[]}));
      [[60,700,'#3a6fae'],[270,948,'#d8472c'],[388,745,'#ffc93c'],[1150,905,'#d8472c'],[1440,800,'#fffaf0']].forEach(q=>put(o,out,q[1],q[0],q[1]-20,q[0]+34,q[1]+4,car(...q)));
      return s+crack(44,905,1.3)+paint(out)}});

  /* ================= phone: 402 x 2700, bottom to top ================= */
  const TY=[2520,2400,2270,2150,2020,1880,1755,1630,1500,1370,1235,1115,1000,885,770,650,495,370,245,130],TX=[150,290,316,170,96,220,316,240,100,150,296,300,130,92,240,196,120,276,290,140];
  const tall=build({wide:0,w:402,h:2700,u:1,free:40,pave:25,bleed:'#ead9b4',start:[62,2620],stops:TX.map((x,i)=>[x,TY[i]]),
    signs:[[300,2600],[78,1908],[100,1222],[84,452]],
    boss:{4:[238,2020,118],9:[298,1392,118],15:[64,690,112],19:[292,150,124]},
    keep:[[250,520,402,760],[0,2560,130,2700]],
    front:o=>ringS(158,592,.62,true),
    draw:o=>{const f=o.f,out=[],B=-300,Z=702,r=rng(91);let s=R(B,-600,Z-B,1300,'#ddd2f3')+E(340,-30,30,30,'#fffaf0');
      s+=R(B,1300,Z-B,800,'#7cc0de');
      const hill='M-300 640q160 -34 300 -6q110 20 210 -4t492 4V1296q-120 30 -260 6t-300 14q-160 20 -442 -10z';
      s+=S(hill,'#8d7a63',' transform="translate(0 34)"')+S(hill,'#b5d694');
      [[1085,'#a5cb85'],[925,'#97c078'],[765,'#89b46c']].forEach(([y,c])=>{s+=S(`M-300 ${y}q170 -24 320 -4t380 -4t302 4V${y+22}q-160 -18 -302 0t-380 0t-320 4z`,'#a99f93')+S(`M-300 ${y}q170 -24 320 -4t380 -4t302 4V650q-200 10 -492 -8q-100 20 -210 0t-300 8z`,c)});
      const land='M-300 1950q180 -30 300 -2q120 26 220 0t482 6V3400H-300z';
      s+=S(land,'#ead9b4')+S('M-300 1950q180 -30 300 -2q120 26 220 0t482 6','none',' stroke="#f7edd3" stroke-width="16"');
      for(let i=0;i<60;i++){const x=-20+r()*400,y=1345+r()*585;if(f.clear(x-4,y-8,x+36,y+6,60))s+=wave(x,y)}
      s+=L('M-300 2330H702M-300 2090H702M210 2000V2700M30 2100V2500','#f7edd3',18)+S('M-60 2560q110 -30 190 10q50 60 10 130q-80 50 -210 20z','#a9cf8c')+E(96,2030,84,46,'#f7edd3');
      s+=band(line(o,5.35,10.3),92,'#e4d5b6','#a88d63',18)+R(-40,1700,170,56,'#a88d63',10)+R(-40,1684,170,56,'#e4d5b6',10)+R(196,1420,250,30,'#a88d63',10)+R(196,1396,250,36,'#e4d5b6',10);
      [[352,470,56,14],[46,300,52,14],[60,40,60,16],[370,20,50,13],[36,560,34,9]].forEach(q=>s+=isle(q[0],q[1],q[2],q[3],'#b5e0cb'));
      s+=band(line(o,17,20),104,'#bfe5d3','#8f7fc2',26)+isle(292,158,86,20,'#bfe5d3');
      const T=town(y=>y<2150?84:66);out.push(...lots(o,[-60,2040,440,2700],74,62,17,(x,y,q)=>x<130&&y>2550?[{x:x+10,y,w:26,h:40,s:tree(x+22,y,.9)}]:T(x,y,q)));
      out.push(...lots(o,[-50,716,440,1290],62,58,23,tower(()=>74)));
      put(o,out,1730,-20,1650,112,1735,stack(6,1732,['#d8472c','#3a7fae','#ffc93c','#5fa8a0']));
      out.push([1690,crane(40,1690,.72,1)],[1600,light(352,1560,.72)],[1580,sail(180,1590,.8)],[1480,boat(330,1490,.7,'#c9566a')],[1700,sail(150,1800,.8)],[1900,boat(330,1920,.8,'#3a6fae')],[1440,floe(40,1440,.7)],[1400,floe(210,1475,.6)],[1520,floe(196,1530,.5)],[1350,floe(60,1345,.6)],[1640,boat(120,1610,.55,'#2f8f86')]);
      out.push([690,spire(330,720,.78)],[592,ringS(158,592,.62,false)]);
      out.push([471,crystal(340,472,.7,'#b79be8')+tree(376,472,.8,'#f2b8c6')],[301,tree(34,302,.9,'#7fd0c0')+crystal(66,302,.6,'#f2b8c6')],[41,crystal(50,42,.8,'#7fd0c0')+tree(86,42,.7,'#b79be8')],[21,tree(366,22,.8,'#f2b8c6')],[10,hang(334,492,30,44,'#f2b8c6')+hang(30,322,28,40,'#f5d58f')]);
      out.push(...lots(o,[60,150,360,500],44,36,53,(x,y,q)=>{const c=FAR[Math.floor(q[0]*4)];return f.clear(x,y-6,x+26,y+4,22)&&!f.clear(x+8,y-8,x+18,y,42)?[{x,y,w:26,h:32,s:q[1]>.5?tree(x+13,y,.62,dark(c,.06)):crystal(x+13,y,.5,c)}]:[]}));
      [[20,2350,'#3a6fae'],[230,2340,'#d8472c'],[340,2110,'#ffc93c'],[20,1190,'#fffaf0']].forEach(q=>put(o,out,q[1],q[0],q[1]-20,q[0]+34,q[1]+4,car(...q)));
      return s+crack(62,2620,1.1)+paint(out)}});
  window.CC_ART={S,P,R,E,L,rng,dark,lite,box,house,tree,pine,car,cloud,boat,sail,stack,crane,light,floe,crystal,fountain,crack,ringS,spire,TOWN,FAR};   // the same drawings build the stage (stage-city.js)
  return {wide,tall};
})();
