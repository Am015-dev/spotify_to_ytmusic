/* ===== The journey's place: the city at night, for the laptop (left to right) and the phone (bottom to top). Scenery only, no words.
   Every stop has its own building (KIND, by stop number); its windows light up when the stop is done, and one more wheel hangs in the tower clock. ===== */
window.SF_PLACE=(function(){
  const INK='#1a1f42',O=(w)=>` stroke="${INK}" stroke-width="${w||2.4}" stroke-linejoin="round" stroke-linecap="round"`,n1=v=>Math.round(v*10)/10;
  const S=(d,f,x)=>`<path d="${d}" fill="${f}"${x==null?O():x}/>`,P=(a,f,x)=>S('M'+a.map(p=>p.map(n1).join(' ')).join('L')+'z',f,x),
    R=(x,y,w,h,f,r,x2)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${f}"${r?` rx="${r}"`:''}${x2==null?O():x2}/>`,
    E=(x,y,a,b,f,x2)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${x2==null?O():x2}/>`,
    L=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x||''}/>`,G=(x,y,k,s)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})">${s}</g>`;
  const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
  const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},dark=(c,t)=>mix(c,'#1f2656',t),lite=(c,t)=>mix(c,'#fff2d0',t);
  const LIT='#ffd873',OFF='#33407c',BRASS='#d9a441';
  const glow=(x,y,a,b,o)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${a}" ry="${b||a}" fill="url(#sfglow)" opacity="${o||1}"/>`;
  /* a brass wheel with teeth */
  function wheel(x,y,r,c,t,a){let d='',n=t||9;a=a||0;for(let i=0;i<n;i++){const s=6.2832/n,q=a+i*s,p=(v,k)=>n1(x+Math.cos(q+s*v)*r*k)+' '+n1(y+Math.sin(q+s*v)*r*k);d+=(i?'L':'M')+p(0,.78)+'L'+p(.12,1)+'L'+p(.42,1)+'L'+p(.54,.78)}
    return S(d+'z',c||BRASS,O(Math.max(1,r*.09)))+E(x,y,r*.3,r*.3,'#7a5320',O(Math.max(.8,r*.07)))}
  /* ---- a block: front, side and roof, windows in rows. Drawn round (0,0) = middle of its foot ---- */
  function block(w,h,c,o){o=o||{};const d=o.d||16,x=-w/2-d/2,e=d*.5,roof=o.roof||dark(c,.35);
    let s=P([[x+w,0],[x+w+d,-e],[x+w+d,-e-h],[x+w,-h]],dark(c,.42))+R(x,-h,w,h,c)+(o.gable?P([[x-4,-h],[x+w+4,-h],[x+w/2,-h-w*.42]],roof)+P([[x+w+4,-h],[x+w+d+3,-h-e],[x+w/2+d,-h-w*.42-e],[x+w/2,-h-w*.42]],dark(roof,.3)):P([[x,-h],[x+w,-h],[x+w+d,-h-e],[x+d,-h-e]],lite(roof,.12)));
    if(o.win!==0){const cols=o.cols||Math.max(2,Math.round(w/22)),rows=o.win||Math.max(1,Math.floor((h-(o.door===0?10:34))/26)),g=w/cols;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const on=o.lit===2?true:o.lit===1?(i*3+j*5+Math.round(w))%4!==0:false;s+=R(x+g*i+g*.24,-h+11+j*26,g*.52,15,on?LIT:OFF,2,O(1.6))}}
    return s}
  const door=(x,w,h,lit,c)=>S(`M${x-w/2} 0v${-h+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V0z`,lit?'#ffe7a8':c||'#28326a');
  const awning=(x,y,w,c)=>{const n=6,g=w/n;let s='';for(let i=0;i<n;i++)s+=S(`M${n1(x+i*g)} ${y}h${n1(g)}v9a${n1(g/2)} 6 0 0 1 ${n1(-g)} 0z`,i%2?'#fdf0d2':c,O(1.8));return s};
  const sign=(x,y,s)=>L(`M${x} ${y-14}h16`,INK,3)+E(x+16,y,13,13,'#fdf0d2')+s;
  const cols=(w,h,n,c)=>Array.from({length:n},(_,i)=>R(-w/2+w/(n-1)*i-4,-h,8,h,c||'#e9dfd0',2,O(1.8))).join('');
  /* ---- the twenty buildings; l = 1 when the stop is done ---- */
  const K={
    shop:l=>block(104,92,'#c26a4c',{lit:l*2,win:1,roof:'#7a4152'})+door(24,24,42,l)+R(-52,-42,50,30,l?LIT:OFF,3)+awning(-60,-50,104,'#e38a3a')+sign(50,-62,L('M60 -56l12 -12M58 -58a5 5 0 1 0 6 6','#7a5320',4)),
    bakery:l=>R(18,-134,16,40,'#8d5a54')+(l?E(28,-146,9,6,'#cfd3ea',O(1.6))+E(38,-158,12,8,'#cfd3ea',O(1.6)):'')+block(98,84,'#e0a765',{gable:1,lit:l*2,win:1,roof:'#a5524a'})+door(20,24,42,l)+R(-52,-40,44,28,l?LIT:OFF,3)+awning(-60,-48,98,'#d9694a')+sign(46,-60,L('M56 -56c-6 -12 6 -12 6 -3c0 -9 12 -9 6 3c-3 5 -9 5 -12 0z','#b36a2c',3.5)),
    laundry:l=>block(100,96,'#6fa3b5',{lit:l*2,roof:'#47668f'})+door(22,24,42,l)+E(-26,-26,17,17,'#e9dfd0')+E(-26,-26,11,11,l?'#bfe6ee':OFF)+L('M-50 -104V-134M50 -112V-140M-50 -132Q0 -120 50 -138',INK,2.4)+S('M-34 -128l8 -1 3 4 6 -2 4 8 -6 2v12h-14v-12l-6 -1z','#fdf0d2',O(1.8))+S('M8 -126h18l-1 20h-6l-2 -11 -3 11h-6z','#d9694a',O(1.8)),
    school:l=>block(112,78,'#b9584f',{gable:1,lit:l*2,win:1,cols:5,roof:'#5a4a7e'})+door(-6,26,44,l)+R(-20,-158,24,22,'#e9dfd0',2)+P([[-25,-158],[9,-158],[-8,-176]],'#5a4a7e')+E(-8,-146,6,7,l?LIT:BRASS,O(1.8)),
    fire:l=>R(18,-176,34,100,'#a8433f')+R(22,-170,26,18,l?LIT:OFF,2)+P([[13,-176],[57,-176],[35,-198]],'#5a4a7e')+block(112,80,'#c9514a',{lit:l*2,win:1,cols:5,roof:'#7a3a4a'})+[-40,4].map(x=>S(`M${x-19} 0v-30a19 14 0 0 1 38 0V0z`,l?'#ffe7a8':'#7e2f3a')+L(`M${x-17} -12h34M${x-17} -23h34`,INK,1.6)).join(''),
    pier:l=>L('M-56 0V16M-20 0V18M20 0V18M56 0V16',INK,6)+R(-68,-8,136,10,'#9a7048',2)+G(-22,-8,.8,block(80,58,'#d9b26a',{gable:1,lit:l*2,win:1,cols:3,roof:'#3f6f8f'}))+L('M44 -8V-62',INK,4)+E(44,-66,8,8,l?LIT:OFF)+(l?glow(44,-66,34):''),
    paint:l=>[['#e0604a',-44],['#f0c14f',-10],['#58a59a',24]].map(q=>R(q[1],-138,28,70,'#cfd3ea',3)+R(q[1],-124,28,18,q[0],0)+E(q[1]+14,-138,14,5,q[0])).join('')+block(116,74,'#7d6bb0',{lit:l*2,win:1,cols:5,roof:'#4b4486'})+door(26,26,40,l)+S('M-52 -6q14 -14 26 0q12 -10 20 4z','#e0604a',O(1.8)),
    customs:l=>block(118,72,'#8f98bd',{win:0,roof:'#5a6496'})+cols(104,62,5)+[-1,0,1].map(i=>R(i*26-20,-50,12,34,l?LIT:OFF,2,O(1.6))).join('')+P([[-72,-72],[60,-72],[-6,-106]],'#e9dfd0')+E(-6,-84,8,8,BRASS)+R(-70,-8,130,8,'#cfd3ea',1),
    fish:l=>block(104,66,'#4f8f9a',{gable:1,lit:l*2,win:1,roof:'#33567f'})+awning(-64,-36,112,'#4d7fc0')+R(-56,-18,96,18,'#9a7048',2)+[-42,-16,10].map(x=>S(`M${x} -20q10 -9 20 0l7 -5v10l-7 -5q-10 9 -20 0z`,'#cfe3ec',O(1.6))).join('')+(l?E(-46,-46,7,7,LIT)+E(32,-46,7,7,LIT):E(-46,-46,7,7,OFF)+E(32,-46,7,7,OFF)),
    lamp:l=>(l?glow(0,-168,130,80):'')+E(0,2,52,13,'#6b7199')+P([[-26,0],[26,0],[16,-146],[-16,-146]],'#fdf0d2')+P([[-23,-28],[23,-28],[20.8,-60],[-20.8,-60]],'#d9514a')+P([[-19,-88],[19,-88],[17,-118],[-17,-118]],'#d9514a')+door(0,18,26,l)+R(-24,-154,48,8,INK,2)+R(-13,-182,26,28,l?'#fff3b8':OFF,2)+P([[-19,-182],[19,-182],[0,-202]],'#d9514a'),
    museum:l=>E(-6,-92,34,28,'#6f9f98')+R(-10,-136,8,18,BRASS,2)+block(124,78,'#b5a68c',{win:0,roof:'#7d7568'})+cols(108,64,6)+[-2,-1,0,1,2].map(i=>R(i*21-14,-52,10,38,l?LIT:OFF,2,O(1.6))).join('')+P([[-76,-78],[64,-78],[-6,-114]],'#e9dfd0')+R(-74,-9,136,9,'#d8cdb8',1),
    roof:l=>(l?S('M8 -132L96 -214L134 -168z','url(#sfbeam)',''):'')+block(96,74,'#6a6fb0',{lit:l*2,win:1,cols:4,roof:'#474b8c'})+door(-8,22,36,l)+S('M-46 -80a40 40 0 0 1 80 0z','#cfd3ea')+P([[-4,-114],[8,-118],[34,-150],[20,-160]],BRASS)+L('M-6 -80v-38',INK,2.4),
    hall:l=>block(112,92,'#a65a86',{win:0,roof:'#643a6e'})+S('M-54 -92a48 40 0 0 1 96 0z','#c97aa0')+[-40,-16,8,30].map((x,i)=>S(`M${x-8} -34v-28a8 8 0 0 1 16 0v28z`,l?LIT:OFF,O(1.8))).join('')+door(-6,26,30,l)+L('M-14 -100V-120L2 -124V-104',BRASS,3.5)+E(-18,-99,5,4,BRASS,O(1.4))+E(-2,-103,5,4,BRASS,O(1.4)),
    circus:l=>(l?glow(0,-70,110,80):'')+S('M-66 0V-46Q-30 -62 0 -118Q30 -62 66 -46V0z','#e0604a')+S('M-40 0V-55Q-14 -78 0 -118Q-4 -70 -14 0z','#fdf0d2',O(1.8))+S('M40 0V-55Q14 -78 0 -118Q4 -70 14 0z','#fdf0d2',O(1.8))+S('M-13 0Q-6 -30 0 -46Q6 -30 13 0z',l?LIT:'#28326a')+L('M0 -118V-140',INK,3)+P([[0,-140],[22,-133],[0,-126]],'#f0c14f')+awning(-66,-50,132,'#4d7fc0'),
    stage:l=>block(136,110,'#8c4f78',{win:0,d:20,roof:'#56305c'})+S('M-64 0V-60a54 44 0 0 1 108 0V0z',l?'#ffe7a8':'#28326a')+S('M-64 0V-60q0 -26 22 -38q4 60 -10 98z','#d9514a')+S('M44 0V-60q0 -26 -22 -38q-4 60 10 98z','#d9514a')+P([[-84,-110],[64,-110],[-10,-148]],'#c97aa0')+E(-20,-122,9,10,'#fdf0d2',O(1.8))+E(2,-122,9,10,'#fdf0d2',O(1.8))+L('M-24 -119q4 5 8 0M-2 -118q4 -5 8 0',INK,1.8),
    square:l=>R(-16,-150,28,60,'#cbb58a')+P([[-22,-150],[18,-150],[-2,-184]],'#4a6f8f')+L('M-2 -184V-204',INK,2.6)+P([[-2,-204],[20,-198],[-2,-191]],'#e0604a')+block(124,90,'#d8c08e',{lit:l*2,cols:5,win:2,roof:'#4a6f8f'})+door(-8,26,36,l),
    yard:l=>block(112,70,'#8a7560',{gable:1,lit:l*2,win:1,cols:4,roof:'#4d5a86'})+S('M-34 0v-34h52V0z',l?'#ffe7a8':'#28326a')+L('M52 0V-116M52 -112H4M4 -112V-96',INK,5)+R(-3,-96,14,10,BRASS,2)+wheel(66,-13,15)+wheel(-66,-10,12,'#b98742',8,.3),
    stairs:l=>block(92,104,'#7f86b4',{win:0,roof:'#565c92'})+door(-10,34,56,l)+[0,1,2,3].map(i=>R(-38+i*4,-6*i-6,58-i*8,6,'#cfd3ea',0,O(1.4))).join('')+R(-44,-92,14,20,l?LIT:OFF,2)+R(12,-92,14,20,l?LIT:OFF,2)+[-52,-30,-8,14].map(x=>R(x,-116,14,14,'#7f86b4',0)).join(''),
    clock:l=>R(-32,-130,64,130,'#9a8fb8')+P([[-42,-130],[42,-130],[0,-176]],'#4a6f8f')+E(0,-94,24,24,l?'#ffe7a8':OFF)+wheel(-5,-97,13)+wheel(10,-86,9,'#b98742',8,.4)+door(0,22,38,l)
  };
  const KIND=['shop','bakery','laundry','school','fire','pier','customs','paint','fish','lamp','museum','roof','hall','circus','stage','square','yard','stairs','clock',null];
  /* the clock tower: twenty places for twenty wheels; past seven when the last stop is done */
  function tower(done){const n=done.filter(Boolean).length,all=done[19];let s=(all?glow(0,-420,260,200):n?glow(0,-420,150,130,.7):'')+E(10,3,120,20,'#1a1f42',' opacity=".35"');
    s+=P([[64,0],[94,-16],[94,-520],[64,-500]],'#5d5790')+R(-84,-500,148,500,'#8f86b8')+[-60,-112,-164,-216].map(y=>L(`M-84 ${y}h148`,'#6f679c',2)).join('')+S('M-32 0v-50a22 26 0 0 1 44 0V0z',done[17]?'#ffe7a8':'#28326a')+[-96,-150,-204,-258].map((y,i)=>R(-17,y,14,30,n>4*(i+1)?LIT:OFF,6)).join('');
    s+=R(-98,-524,176,34,'#a79dcc',3)+R(-98,-318,176,14,'#a79dcc',2)+P([[-98,-524],[78,-524],[46,-612],[-66,-612]],'#4a6f8f')+P([[78,-524],[104,-540],[64,-618],[46,-612]],'#35557a')+R(-42,-660,64,50,'#a79dcc',2)+S('M-28 -612v-24a18 18 0 0 1 36 0v24z',all?LIT:OFF)+S('M-20 -618q2 -20 10 -20t10 20z',BRASS)+P([[-52,-660],[32,-660],[-10,-720]],'#4a6f8f')+L('M-10 -720v-24',INK,4)+E(-10,-746,6,6,BRASS);
    s+=E(-10,-408,84,84,BRASS,O(3.4))+E(-10,-408,74,74,all?'#fff3c4':n?'#f3dfae':'#7e86b8',O(2.6));
    const spot=[];[[1,0,0],[6,27,.2],[13,53,0]].forEach(q=>{for(let i=0;i<q[0];i++){const a=q[2]+i/q[0]*6.2832-1.57;spot.push([-10+Math.cos(a)*q[1],-408+Math.sin(a)*q[1]])}});
    let k=0;done.forEach((d,i)=>{if(d)s+=wheel(spot[k][0],spot[k++][1],k===1?16:13,i%3===1?'#c98a3a':i%3?'#e6bd63':BRASS,8+i%3,i*.37)});
    for(let i=0;i<12;i++){const a=i/12*6.2832;s+=L(`M${n1(-10+Math.sin(a)*67)} ${n1(-408-Math.cos(a)*67)}L${n1(-10+Math.sin(a)*72)} ${n1(-408-Math.cos(a)*72)}`,INK,i%3?2.4:5)}
    const hand=(a,l,w)=>L(`M-10 -408L${n1(-10+Math.sin(a)*l)} ${n1(-408-Math.cos(a)*l)}`,INK,w+3)+L(`M-10 -408L${n1(-10+Math.sin(a)*l)} ${n1(-408-Math.cos(a)*l)}`,'#e0604a',w);
    return s+hand((all?7.02:7)/12*6.2832,38,5)+hand((all?1:0)/60*6.2832,60,4)+E(-10,-408,6,6,'#e0604a')}
  const HOUSE=['#5c6bab','#7564a6','#4f7fa3','#9a6488','#6a77b8','#87709f'];
  const filler=(q)=>{const w=44+q[1]*26,h=44+q[2]*46;return {w,h:h+(q[0]>.5?w*.42:0),s:block(w,h,HOUSE[Math.floor(q[0]*6)],{gable:q[0]>.5,lit:q[2]>.55?1:0,d:12})}};
  const tree=(x,y,k)=>G(x,y,k,L('M0 0V-14',INK,6)+E(0,-28,16,18,'#3f7a78')+E(-5,-34,8,8,'#5a9a8e',''));
  const lampPost=(x,y,on,k)=>G(x,y,k,(on?glow(0,-44,30,26):'')+L('M0 0V-38',INK,4)+E(0,-44,6.5,7.5,on?'#ffe9a0':'#8a93c4',O(2)));
  const boat=(x,y,k,c,on)=>G(x,y,k,P([[-36,-14],[40,-14],[27,4],[-26,4]],c)+R(-16,-32,30,18,'#fdf0d2',2)+[0,1,2].map(i=>R(-12+i*8,-28,5,6,on?LIT:OFF,1,O(1.2))).join('')+R(-2,-48,9,16,'#e0604a',1));
  const wave=(x,y)=>L(`M${n1(x)} ${n1(y)}q8 -6 16 0t16 0`,'#7fb0d8',3,' opacity=".7"'),star=(x,y,r)=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="#fdf0d2"/>`;
  const moon=(x,y,r)=>glow(x,y,r*2.6)+E(x,y,r,r,'#fdf0d2','')+E(x-r*.3,y-r*.2,r*.2,r*.16,'#e9d9b0','')+E(x+r*.3,y+r*.3,r*.26,r*.2,'#e9d9b0','');
  const defs='<linearGradient id="sfbeam" x1="0" x2="1" y1="1" y2=".3"><stop offset="0" stop-color="#fff0b0" stop-opacity=".8"/><stop offset=".9" stop-color="#fff0b0" stop-opacity="0"/></linearGradient><radialGradient id="sfglow"><stop offset="0" stop-color="#ffd873" stop-opacity=".75"/><stop offset="1" stop-color="#ffd873" stop-opacity="0"/></radialGradient><linearGradient id="sfsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#33428c"/><stop offset=".7" stop-color="#6470b8"/><stop offset="1" stop-color="#d79a8c"/></linearGradient>';

  /* ---- what must stay free: the road, the stops, the bosses, the signs, the stop buildings ---- */
  function field(o){const p=[o.start].concat(o.stops),pts=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*(b[k]+(c[k]-a[k])/6)+3*u*t*t*(c[k]-(d[k]-b[k])/6)+t*t*t*c[k]))}}
    const f=o.free,z=o.stops.map(s=>[s[0]-f*1.15,s[1]-f*1.3,s[0]+f*1.15,s[1]+f*1.35]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.5,b[1]-b[2],b[0]+b[2]*.5,b[1]+8]),o.signs.map(s=>[s[0]-(o.wide?140:95),s[1]-46,s[0]+(o.wide?140:95),s[1]+8]),o.homes.filter(Boolean).map(h=>[h[0]-70*o.k,h[1]-(o.hh||150)*o.k,h[0]+72*o.k,h[1]+10]),o.keep||[]);
    return {pts,clear:(a,b,c,d,m)=>!pts.some(q=>q[0]>a-(m==null?o.pave:m)&&q[0]<c+(m==null?o.pave:m)&&q[1]>b-(m==null?o.pave:m)&&q[1]<d+(m==null?o.pave:m))&&!z.some(q=>a<q[2]&&c>q[0]&&b<q[3]&&d>q[1])}}
  function lots(o,b,step,row,seed,k){const r=rng(seed),out=[];let n=0;for(let y=b[1];y<=b[3];y+=row,n++)for(let x=b[0]+(n%2)*step*.45;x<b[2];x+=step){const X=x+(r()-.5)*step*.25,Y=y+(r()-.5)*row*.2,h=filler([r(),r(),r()]);
      if(o.f.clear(X-h.w*k*.62,Y-h.h*k-8,X+h.w*k*.62,Y+5))out.push([Y,G(X,Y,k,h.s)]);else if(o.f.clear(X-14*k,Y-46*k,X+14*k,Y+4))out.push([Y,tree(X,Y,k)])}return out}
  const doneList=()=>{let p={};try{p=GXC.progress().ch}catch(e){}return window.CAMPAIGN.chapters.map(c=>!!(p[c.id]&&p[c.id].beaten&&!p[c.id].passed))};
  function build(o){o.f=field(o);let ground=null;
    o.under=()=>{const d=doneList(),out=[];ground=ground||o.ground(o);
      o.homes.forEach((h,i)=>{if(h)out.push([h[1],(d[i]?glow(h[0],h[1]-40*o.k,120*o.k,80*o.k,.8):'')+G(h[0],h[1],o.k,K[KIND[i]](d[i]?1:0))])});
      out.push([o.tower[1],G(o.tower[0],o.tower[1],o.tower[2],tower(d))]);
      const n=d.filter(Boolean).length;o.f.pts.forEach((q,i)=>{if(i%10!==5)return;const s=i%20<10?1:-1,x=q[0]+s*(o.pave+4),y=q[1]+6;if(!o.homes.some(h=>h&&Math.abs(h[0]-x)<66*o.k&&y<h[1]+4&&y>h[1]-120*o.k)&&!o.stops.some(p=>Math.abs(p[0]-x)<46*o.u&&Math.abs(p[1]-y)<56*o.u))out.push([y,lampPost(x,y,i/20<n,o.wide?1:.7)])});
      return '<defs>'+defs+'</defs>'+ground.back+out.concat(ground.stand).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')};
    o.over=()=>'';return o}
  const sky=(x,w,y,h)=>R(x,y,w,h,'url(#sfsky)',0,'');

  /* ================= laptop: 2048 x 1000 ================= */
  const wide=build({near:20000,wide:1,w:2048,h:1000,u:1.15,k:.98,free:46,pave:30,bleed:'#4a5799',start:[-20,930],
    stops:[[120,868],[330,840],[420,622],[180,590],[300,372],[560,392],[700,560],[590,770],[800,870],[985,740],[1130,880],[1330,830],[1180,640],[1390,580],[1210,392],[1480,370],[1620,520],[1500,740],[1640,880],[1830,900]],
    homes:[[100,790],[325,762],[430,542],[165,508],[300,292],[568,312],[712,480],[572,690],[806,792],[1000,640],[1142,812],[1345,752],[1165,560],[1400,500],[1210,310],[1490,290],[1640,438],[1490,660],[1650,800],null],
    tower:[1880,836,1],signs:[[210,985],[620,985],[1150,985],[1560,985]],
    boss:{4:[398,372,112],9:[1082,684,106],14:[1318,400,120]},keep:[[1760,60,2020,860]],
    ground:o=>{const f=o.f,B=-700,Z=2748,r=rng(7);let s=sky(B,Z-B,-600,860);for(let i=0;i<70;i++)s+=star(B+r()*(Z-B),-300+r()*430,1+r()*1.8);s+=moon(880,96,40);
      for(let x=B;x<Z;x+=46){const h=30+r()*74;s+=R(x,240-h,44,h+30,r()>.5?'#4d5aa0':'#5866ae',0,'')+(r()>.4?R(x+10,252-h,7,9,LIT,1,'')+R(x+26,268-h,7,9,LIT,1,''):'')}
      s+=R(B,236,Z-B,1500,'#56649f',0,'');
      const water='M476 236q70 90 14 190q-40 90 20 200q50 110 -10 210q-30 80 10 190V1700H1010q-50 -640 10 -790q50 -120 10 -230q-40 -120 14 -250q34 -90 0 -184z';
      s+=S(water,'#3a70a8',` stroke="#c9b98f" stroke-width="16"`);for(let i=0;i<60;i++){const x=520+r()*470,y=262+r()*740;if(f.clear(x-4,y-8,x+36,y+6,56))s+=wave(x,y)}
      s+=L(f.pts.slice(104,205).map((q,i)=>(i?'L':'M')+q.map(n1).join(' ')).join(''),'#7d6a58',104)+L(f.pts.slice(104,205).map((q,i)=>(i?'L':'M')+n1(q[0])+' '+n1(q[1]-10)).join(''),'#b59a78',100);
      o.homes.slice(5,10).forEach(h=>s+=E(h[0],h[1]-4,86,26,'#7d6a58','')+E(h[0],h[1]-12,86,26,'#b59a78',''));
      const hill='M1062 420q180 -120 390 -30q40 200 10 330q-20 130 10 250q-200 60 -400 20q-50 -160 0 -290q30 -150 -10 -280z';s+=S(hill,'#4a4f8e',' transform="translate(6 20)"')+S(hill,'#6f6cab','');
      s+=E(1890,880,330,150,'#7b7fb8','')+E(1890,880,250,104,'#8f93c8','')+L('M-700 700H470M-700 460H470M250 260V1000M-200 236V1300','#6877b4',18);
      const st=lots(o,[B,330,470,990],82,86,11,.95).concat(lots(o,[1060,330,1700,990],74,82,29,.86),lots(o,[2060,330,Z,1000],82,86,5,.95),lots(o,[1500,320,1760,420],70,60,3,.8));
      [[620,960,1,'#c9514a',1],[905,470,.9,'#4f8f9a',1],[930,560,.7,'#d9b26a',0]].forEach(q=>st.push([q[1],boat(...q)]));return {back:s,stand:st}}});

  /* ================= phone: 402 x 2760, bottom to top ================= */
  const TX=[120,286,120,284,150,276,122,286,120,270,124,284,120,282,150,276,120,280,124,240],TY=TX.map((x,i)=>2610-i*126);
  const tall=build({wide:0,w:402,h:2760,u:1,k:.7,free:38,pave:22,hh:160,bleed:'#4a5799',start:[40,2740],stops:TX.map((x,i)=>[x,TY[i]]),
    homes:TX.map((x,i)=>i>18?null:[x<200?x+168:x-176,TY[i]+14]),tower:[92,420,.62],quiet:[[20,90,152,226]],signs:[[300,2735],[64,2046],[72,1296],[70,772]],
    boss:{4:[62,TY[4]+6,96],9:[356,TY[9]+6,96],14:[62,TY[14]+30,92]},
    ground:o=>{const f=o.f,B=-300,Z=702,r=rng(9);let s=sky(B,Z-B,-600,760);for(let i=0;i<50;i++)s+=star(r()*402,-60+r()*190,1+r()*1.4);s+=moon(330,54,26);
      for(let x=B;x<Z;x+=34){const h=20+r()*50;s+=R(x,160-h,32,h+30,r()>.5?'#4d5aa0':'#5866ae',0,'')+(r()>.4?R(x+8,170-h,5,7,LIT,1,''):'')}
      s+=R(B,158,Z-B,3400,'#7b7fb8',0,'')+S('M-300 850q160 -30 300 -6t400 -4t302 6V1420H-300z','#6f6cab','')+S('M-300 1470q180 -26 320 0t382 -4t300 4V2110q-180 20 -340 0t-360 6H-300z','#3a70a8',' stroke="#c9b98f" stroke-width="10"')+S('M-300 2112q180 -16 320 4t382 -4t300 0V3600H-300z','#56649f','');
      for(let i=0;i<60;i++){const x=-20+r()*400,y=1490+r()*600;if(f.clear(x-4,y-8,x+36,y+6,40))s+=wave(x,y)}
      const q=f.pts.slice(102,204);s+=L(q.map((p,i)=>(i?'L':'M')+p.map(n1).join(' ')).join(''),'#7d6a58',74)+L(q.map((p,i)=>(i?'L':'M')+n1(p[0])+' '+n1(p[1]-7)).join(''),'#b59a78',70);o.homes.slice(5,10).forEach(h=>s+=E(h[0],h[1]-2,66,18,'#7d6a58','')+E(h[0],h[1]-8,66,18,'#b59a78',''));
      return {back:s,stand:lots(o,[-30,2170,430,2740],52,52,17,.62).concat(lots(o,[-30,880,430,1440],52,52,23,.62),lots(o,[-30,200,430,840],52,56,31,.6))}}});
  return {wide,tall,wheel,K,INK};
})();
