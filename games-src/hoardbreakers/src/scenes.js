/* The large scenes: title, the camp before we go in, the cave round the board, my edge of rock. */
(function(root){'use strict';
const {G,H,K,L,Q,TORN,V,W,b,batP,brad,c,draw,e,f,fern,gem,glow,glowLamp,p,rng,shroom,sleeper,snow,star5,tab,tree,up}=HBART.pen;
const mineArch=(r,h,j)=>[[-r,12],[-r*1.02,-h*.55],[-r*.86,-h*.82],[-r*.5,-h*1.0],[-r*.08,-h*1.07],[r*.4,-h*1.02],[r*.82,-h*.84],[r*1.03,-h*.5],[r,12]].map((q,i)=>i&&i<8?[q[0]+(j||0)*((i*37%7)-3),q[1]+(j||0)*((i*53%7)-3)]:q);
/* a mine mouth like a tunnel book: arch behind arch, and the light is right at the back */
const mine=k=>[[178,232,c.plum,7],[150,204,c.violet,6],[126,178,c.wine,6],[103,152,c.red,5.5],[81,126,c.orange,5],[59,98,c.gold,4.5]].map((a,i)=>p(mineArch(a[0],a[1],1.5),a[2],up(a[3]))).join('')+p(mineArch(37,68,1),'#fbf4e4',up(3))+`<circle cx="0" cy="-60" r="210" fill="${glow('#ffb347',55)}"/>`
  +[0,1,2,3].map(i=>p([[-54+i*9,10-i*13],[54-i*9,9-i*13],[53-i*9,4-i*13],[-53+i*9,5-i*13]],c.wood,up(1.5))).join('')+L('M-38 14L-14 -42',c.pale,5)+L('M38 14L14 -42',c.pale,5)
  +p([[-138,14],[-134,-150],[-112,-152],[-112,14]],c.kraft,K+up(5))+p([[112,14],[112,-152],[135,-149],[138,14]],c.kraft,K+up(5))+p([[-162,-150],[162,-157],[164,-128],[-160,-122]],c.kraft,up(5)+f(-160,-134,164,-141))+brad(-123,-139,6)+brad(123,-143,6)+glowLamp(-74,-66,.86)+glowLamp(74,-68,.86);
const tent=()=>`<ellipse cx="14" cy="10" rx="150" ry="22" fill="rgba(12,6,30,.5)"/>`+L('M-6 -150L-26 -176M4 -150L22 -178',c.kraft,7,up(2))+p([[0,-156],[34,8],[-132,14]],c.orange,up(4)+f(0,-156,-14,14))+p([[0,-156],[142,-6],[34,8]],c.red,up(3))+p([[-8,-112],[14,10],[-54,12]],c.plumd,up(0))+p([[-8,-112],[-54,12],[-78,10],[-60,-22]],c.butter,up(3)+f(-8,-112,-66,12))+p([[66,-54],[98,-46],[92,-16],[60,-24]],c.teal,up(2))+L('M66 -54l-4 -5M98 -46l5 -4M92 -16l4 5M60 -24l-5 3',c.cream,2.4)+L('M-60 -84L-150 20M72 -80L170 10',c.cream,2);
const heap=()=>b([[-70,-58],[-40,-88],[0,-104],[36,-92],[72,-58]],c.gold,up(3))+[...Array(17)].map((_,i)=>{const x=-56+(i*29)%112,y=-62-((i*17)%30)*(1-Math.abs(x)/90);return e(x,y,11,8,[c.gold,c.butter,c.orange][i%3],i*23%40-20)}).join('')+p([[-26,-92],[-12,-106],[2,-94],[-10,-78]],c.red,f(-12,-106,-10,-78)+up(2))+p([[30,-88],[42,-100],[52,-86],[42,-74]],c.teal,f(42,-100,42,-74)+up(2));
const cart=()=>`<ellipse cx="10" cy="14" rx="112" ry="17" fill="rgba(12,6,30,.5)"/>`+heap()+p([[-88,-62],[88,-64],[70,-6],[-70,-4]],c.kraft,up(4)+K)+p([[-94,-68],[94,-70],[92,-54],[-92,-52]],c.wood,up(2))+p([[-78,-30],[78,-32],[75,-22],[-75,-20]],c.wood)+[-42,42].map(x=>e(x,0,23,23,c.bark)+e(x,0,16,16,c.iron)+brad(x,0,6)).join('');
const crate=()=>`<ellipse cx="6" cy="4" rx="46" ry="10" fill="rgba(12,6,30,.5)"/>`+p([[-36,-50],[36,-52],[37,4],[-37,4]],c.kraft,K+up(3))+p([[-38,-54],[38,-55],[38,-42],[-38,-41]],c.wood)+p([[-38,-6],[38,-6],[38,5],[-38,5]],c.wood)+p([[-34,-41],[-24,-41],[34,-6],[24,-6]],c.wood);
const rug=(x0,x1,y,yb,sk,k)=>{const n=Math.round((x1-x0)/(26*k)),top=[];for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,d=(x1-x0)/n;top.push([a,y-13*k],[a+d*.62,y-14*k],[a+d*.66,y],[a+d*.96,y])}
  const q=(a,t,z,col,o)=>p([[x0+a,y+t],[x1-a,y+t],[x1+sk-a*1.1,yb-z],[x0-sk+a*1.1,yb-z]],col,o);return p([...top,[x1,y+10*k],[x0,y+10*k]],c.gold,up(3))+q(0,0,0,c.wine,up(6))+q(18*k,16*k,16*k,c.gold,up(1))+q(25*k,23*k,23*k,c.red,up(1))+q(46*k,42*k,42*k,c.wine,up(2.4))
    +[...Array(Math.round((x1-x0)/(52*k)))].map((_,i,a)=>{const x=x0+44*k+(x1-x0-88*k)*i/(a.length-1);return p([[x,y+26*k],[x+9*k,y+33*k],[x,y+40*k],[x-9*k,y+33*k]],i%2?c.butter:c.orange)}).join('')};
/* the evening before we go in: sky, moon and mountain as sheets one behind the other */
const camp=(w,h)=>{const tall=h>w;return draw('pcamp-'+(tall?'t':'w'),tall?402:2048,tall?724:1085,{clip:1,fit:'xMidYMid slice'},()=>{const W0=tall?402:2048,H0=tall?724:1085,k=tall?.4:1.1,gy=tall?232:560,X0=q=>W0*q,Y=q=>gy*q,r=rng(5);
  const ridge=(q,col,h,o)=>p([[-40,gy+140],[-40,q[0][1]],...q,[W0+40,q[q.length-1][1]],[W0+40,gy+140]],col,up(h)+(o||'')),pk=a=>a.map(z=>[X0(z[0]),Y(z[1])]);
  let s=p([[-20,-20],[W0+20,-20],[W0+20,H0+20],[-20,H0+20]],c.night,up(0));const mx=X0(tall?.8:.17),my=Y(tall?.3:.26);
  [[420,c.deep],[318,c.blue],[222,c.mid],[140,c.slate]].forEach((z,i)=>{s+=p([...Array(22)].map((_,j)=>{const a=j*Math.PI/11,q=z[0]*k*(1+.035*Math.sin(j*2.3+i));return[mx+Math.cos(a)*q,my+Math.sin(a)*q]}),z[1],up(5*k+1))});s+=e(mx,my,80*k,80*k,c.butter).replace('/>',up(4)+'/>')+e(mx-22*k,my-16*k,15*k,12*k,c.gold)+e(mx+24*k,my+22*k,20*k,16*k,c.gold)+e(mx+16*k,my-34*k,9*k,8*k,c.gold);
  s+=(tall?[[.07,.42],[.2,.2],[.94,.14]]:[[.045,.12],[.3,.1],[.36,.22],[.655,.17],[.72,.08],[.79,.24],[.9,.13],[.96,.3]]).map((q,i)=>L(`M${X0(q[0])} -10V${Y(q[1])}`,c.pale,tall?1:1.8)+star5(X0(q[0]),Y(q[1]),(15+i*5%9)*k*(tall?1.2:1))).join('');
  s+=ridge(pk([[0,.62],[.1,.42],[.17,.56],[.3,.2],[.4,.5],[.63,.42],[.74,.16],[.84,.46],[.93,.34],[1,.52]]),c.mid,5*k,f(X0(.3),0,X0(.33),gy));
  s+=[[.3,.2,.05,.13],[.74,.16,.05,.14],[.1,.42,.03,.09],[.93,.34,.03,.08]].map(q=>snow(pk([[q[0],q[1]-.012],[q[0]+q[2]*.95,q[1]+q[3]],[q[0]+q[2]*.5,q[1]+q[3]*.72],[q[0]+q[2]*.18,q[1]+q[3]*1.15],[q[0]-q[2]*.3,q[1]+q[3]*.7],[q[0]-q[2]*.75,q[1]+q[3]*.98]]))).join('');
  s+=ridge(pk([[0,.86],[.12,.78],[.24,.66],[.34,.44],[.42,.26],[.5,.1],[.58,.24],[.66,.4],[.78,.68],[.9,.76],[1,.84]]),c.blue,8*k,f(X0(.5),0,X0(.5),gy))+snow(pk([[.5,.082],[.545,.16],[.59,.258],[.556,.25],[.53,.33],[.505,.26],[.47,.35],[.45,.25],[.41,.29],[.455,.17]]));
  s+=ridge(pk([[0,.96],[.16,.9],[.3,.8],[.4,.72],[.6,.72],[.71,.82],[.86,.88],[1,.95]]),c.deep,7*k);
  s+=(tall?[[.05,1.0,.5],[.93,.98,.52]]:[[.225,.95,.62],[.285,.98,.46],[.72,.96,.5],[.775,.93,.66],[.83,.99,.44],[.34,1.0,.4]]).map(q=>tree(X0(q[0]),Y(q[1]),q[2]*(tall?.9:1.15),c.sea)).join('');
  s+=G(W0*.5,gy+6*k,0,mine(1),k*(tall?1.25:1.3));
  s+=(tall?[]:[[.03,1.08,1.35],[.145,1.02,.95],[.885,1.03,1.05],[.985,1.1,1.5]]).map(q=>tree(X0(q[0]),Y(q[1]),q[2]*1.1)).join('');
  s+=ridge([[X0(.12),gy-6*k],[X0(.3),gy+6*k],[X0(.42),gy+13*k],[X0(.58),gy+13*k],[X0(.72),gy+5*k],[X0(.9),gy-8*k]],c.plum,7*k).replace(/-40 [\d.]+z/,'')+p([[-40,gy+16*k],[X0(.2),gy+30*k],[X0(.5),gy+42*k],[X0(.8),gy+28*k],[W0+40,gy+14*k],[W0+40,H0+30],[-40,H0+30]],c.violet,up(5*k)+f(-40,gy+150*k,W0+40,gy+150*k));
  s+=`<ellipse cx="${W0*.5}" cy="${gy+60*k}" rx="${W0*.36}" ry="${190*k}" fill="${glow('#ffb347',62)}"/>`;
  if(!tall){for(let i=0;i<26;i++){const x=r()*W0,y=gy+90*k+r()*(H0-gy-90*k);s+=p([[x-16,y],[x-6,y-10],[x+12,y-8],[x+19,y+3],[x,y+8]],[c.plum,c.lilac,c.iron][i%3],up(1.6)+f(x-6,y-12,x+2,y+8))}
    s+=G(W0*.092,gy+112,0,tent(),1.95)+G(W0*.925,gy+116,0,cart(),1.32)+G(W0*.838,gy+66,0,crate(),1.0)}
  const ry=tall?H0*.445:H0*.625,rb=tall?H0*.848:H0*1.03;s+=tall?rug(W0*.012,W0*.988,ry,rb,0,.5):rug(W0*.14,W0*.86,ry,rb,70,1);
  if(!tall)s+=fern(-6,H0+24,2.1,c.deep)+fern(120,H0+40,1.5,c.sea)+fern(W0+4,H0+24,2.2,c.deep)+fern(W0-124,H0+44,1.5,c.sea);
  return s})};
/* the cave: a tunnel book. Sheets with a ragged hole, the nearest is the darkest */
const holeIn=(W0,H0,q,col,h)=>`<path d="M-60 -60H${W0+60}V${H0+60}H-60zM${q.map(a=>a[0].toFixed(1)+' '+a[1].toFixed(1)).join('L')}z" fill="${col}"${up(h)}/>`;
const edgeOf=(x0,x1,y0,y1,r,a,n)=>{const q=[];const m=Math.max(4,n);for(let i=0;i<=m;i++){const v=i/m;q.push([x0+(r()-.3)*a*(i%2?1.5:.5),y0+(y1-y0)*v+(r()-.5)*a*.5])}   /* down the left, along the floor, up the right, teeth from the roof: against the clock */
  for(let i=1;i<m;i++)q.push([x0+(x1-x0)*i/m,y1+(r()-.5)*a*.5]);for(let i=m;i>=0;i--)q.push([x1-(r()-.3)*a*(i%2?1.5:.5),y0+(y1-y0)*i/m+(r()-.5)*a*.5]);const t=Math.round((x1-x0)/(a*2.1));for(let i=t-1;i>0;i--){const x=x0+(x1-x0)*i/t;q.push([x,y0+(i%2?1.5*a*(.5+r()):-a*.35)])}return q};
const stream=(x,k)=>[[0,c.sea,150],[14,c.teal,116],[30,c.mint,40]].map((q,i)=>{const w=q[2],a=[],d=[];for(let j=0;j<=9;j++){const y=-20+j*130,m=x+Math.sin(j*.9+.4)*70;a.push([m-w/2+(i===2?20:0),y]);d.unshift([m+w/2+(i===2?20:0),y])}return b([...a,...d],q[1],up(3.4))}).join('');
const tunnel=(tall,awake)=>{const W0=tall?402:2048,H0=tall?724:1085,r=rng(31),k=tall?.42:1;let s=p([[-20,-20],[W0+20,-20],[W0+20,H0+20],[-20,H0+20]],c.slate,up(0))+`<ellipse cx="${W0/2}" cy="${H0*.36}" rx="${W0*.46}" ry="${H0*.5}" fill="${glow('#ffb347',85)}"/>`;
  const S=tall?[[118,284,130,520,HBP.mix(c.slate,c.mid,.55)],[88,312,96,560,c.mid],[58,344,72,590,c.blue],[30,372,50,620,c.plum],[8,392,28,650,c.deep]]:[[760,1300,300,790,HBP.mix(c.slate,c.mid,.3)],[676,1392,236,826,HBP.mix(c.slate,c.mid,.65)],[600,1470,176,860,c.mid],[452,1610,126,900,c.blue],[300,1758,82,940,c.plum],[132,1912,46,985,c.deep]];
  s+=G(W0/2,(tall?500:770),0,mine(1),tall?.42:.9);S.forEach((q,i)=>{i-=tall?1:2;s+=holeIn(W0,H0,edgeOf(q[0],q[1],q[2],q[3],r,(46-i*3)*k*(tall?1.15:1),9),q[4],(5+i)*(tall?.7:1.2));if(!tall&&i===-1)s+=gem(740,800,1,c.lilac,c.violet)+shroom(1330,800,.9,c.rose)+shroom(1290,806,.6,c.teal);
    if(!tall&&i===0)s+=batP(760,250,.8)+batP(1330,214,1);
    if(!tall&&i===1)s+=gem(520,520,1.15,c.mint,c.teal)+shroom(556,770,.9,c.teal)+shroom(1560,360,.8,c.rose)+shroom(1534,640,1,c.red)+batP(590,300,.62);
    if(!tall&&i===2)s+=glowLamp(424,300,1.05)+glowLamp(1650,250,1.05)+gem(382,730,1.5,c.lilac,c.violet)+shroom(330,470,1.1,c.red)+G(1806,628,0,sleeper(awake),.78)+shroom(1600,800,1.1,c.rose);
    if(!tall&&i===3)s+=`<g data-h="4">${stream(96,1)}</g>`+shroom(226,640,1.5,c.teal)+shroom(170,696,1,c.rose)+gem(236,300,1.1,c.mint,c.teal)+gem(2004,330,1,c.mint,c.teal)+[[40,250,30],[130,520,-12]].map(q=>'').join('');
    if(tall&&i===2)s+=glowLamp(48,120,.45)+glowLamp(352,150,.45)+gem(40,430,.5,c.mint,c.teal)+shroom(364,470,.5,c.red)});
  return s};
const world=(w,h,o)=>{const t=h>w,a=o&&o.awake;return draw('pworld'+(t?'t':'w')+(a?'a':''),t?402:2048,t?724:1085,{clip:1,fit:'xMidYMid slice'},()=>tunnel(t,a))};
/* my edge: two torn sheets of rock and the rug on them */
const ledge=(w,h,u)=>draw('pledge'+w+'x'+h,w,h,{},()=>{const tall=w<900,H=h-(u||0),k=tall?.62:H/250,r=rng(8),top=(y,a)=>{const n=tall?9:26,q=[];for(let i=0;i<=n;i++)q.push([-20+(w+40)*i/n,y+(r()-.5)*a]);return[...q,[w+30,H+40],[-30,H+40]]};
  const x0=tall?-10:w*.335,x1=tall?w+10:w*.695;return G(0,u||0,0,p(top(4*k,26*k),c.violet,TORN+up(6*k))+p(top(54*k,22*k),c.plum,TORN+up(6*k))+[...Array(tall?7:26)].map((_,i)=>{const x=r()*w,y=(92+r()*130)*k,a=(.7+r()*.8)*k;return p([[x-24*a,y],[x-8*a,y-14*a],[x+16*a,y-11*a],[x+26*a,y+4*a],[x,y+11*a]],[c.violet,c.iron,c.plumd][i%3],up(1.6)+f(x-8*a,y-14*a,x+2*a,y+11*a))}).join('')+rug(x0,x1,(tall?152:58)*k,H+34,tall?0:18*k,k)
    +(tall?'':shroom(w*.324,50*k,.8*k,c.teal)+shroom(w*.312,58*k,.5*k,c.rose)+glowLamp(w*.228,-2*k,.9*k)+gem(w*.713,54*k,.55*k,c.mint,c.teal)+gem(w*.965,40*k,.6*k,c.lilac,c.violet)))});
/* the title: the last page of the book. The hoard, the one that sleeps on it no longer, and five who still think this was a good idea */
const title=(w,h)=>{const t=h>w;return draw('ptitle'+(t?'t':'w'),t?402:2048,t?724:1085,{clip:1,fit:'xMidYMid slice'},()=>{const W0=t?402:2048,H0=t?724:1085,k=t?.42:1,r=rng(17),cx=t?201:1060,by=t?404:826;
  let s=p([[-20,-20],[W0+20,-20],[W0+20,H0+20],[-20,H0+20]],c.wine,up(0));[[1,c.red],[.8,c.orange],[.6,c.gold],[.38,c.butter]].forEach(z=>{s+=p([...Array(18)].map((_,j)=>{const a=j*Math.PI/9,q=(t?300:760)*z[0]*(1+.04*Math.sin(j*2.7));return[cx+Math.cos(a)*q,by-(t?150:380)+Math.sin(a)*q*.86]}),z[1],up(6*k+1))});
  const S=t?[[36,368,60,470,c.violet],[18,386,34,500,c.plum],[4,398,14,540,c.deep]]:[[330,1800,120,860,c.violet],[210,1916,74,910,c.plum],[86,1990,34,985,c.deep]];S.forEach((q,i)=>{s+=holeIn(W0,H0,edgeOf(q[0],q[1],q[2],q[3],r,(54-i*4)*k*(t?1.1:1),9),q[4],(7+i)*(t?.7:1.3));if(!t&&i===1)s+=batP(470,250,1.1)+batP(1660,220,1.3)+glowLamp(330,330,1.1)+glowLamp(1790,360,1.1);if(t&&i===1)s+=batP(70,110,.5)+batP(340,90,.55)});
  const bed=(y,col,a,hh)=>p([...Array(13)].map((_,i)=>[cx+(i/12-.5)*2*a,y-Math.sin(i/12*Math.PI)*hh+(r()-.5)*10*k]).concat([[cx+a+60*k,H0+30],[cx-a-60*k,H0+30]]),col,up(6*k));
  s+=bed(by+36*k,c.orange,(t?230:800),60*k)+bed(by+66*k,c.gold,(t?250:880),54*k);const coin=(n,y0,a,hh)=>[...Array(n)].map((_,i)=>{const x=cx+(r()-.5)*2*a,y=y0+r()*hh;return e(x,y,17*k,11*k,[c.butter,c.gold,c.orange][i%3],r()*50-25)}).join('');s+=coin(t?36:90,by+26*k,t?180:680,120*k);
  s+=`<g transform="translate(${cx+240*(t?.74:1.82)} ${by-346*(t?.74:1.82)}) scale(${-(t?.74:1.82)} ${t?.74:1.82})">${V.dragon('stand')}</g>`+coin(t?22:46,by+74*k,t?190:720,90*k)+G(cx-(t?130:470),by+92*k,-24,W.sword(120),k*1.1)+G(cx+(t?120:500),by+96*k,0,Q.crown(1.6),k*1.2)+G(cx+(t?-60:-250),by+110*k,0,Q.chest(1.5),k*1.3);
  const front=[...Array(15)].map((_,i)=>[-30+(W0+60)*i/14,(t?470:942)+(r()-.5)*(t?10:34)+(t?0:Math.abs(i-7)<3?44:0)]);s+=p([...front,[W0+30,H0+30],[-30,H0+30]],c.plum,TORN+up(8*k));
  const who=(id,x,y,z,m)=>`<g transform="translate(${x} ${y}) scale(${m?-z:z} ${z}) translate(-100 -210)">${tab(100,207,50,{fighter:c.red,cleric:c.teal,paladin:c.slate,rogue:c.green,wizard:c.violet}[id])}${H[id](id==='fighter'&&t?'strike':'stand',100,210)}</g>`;
  s+=t?who('paladin',46,512,.44)+who('cleric',116,518,.44)+who('wizard',300,512,.44,1)+who('rogue',364,520,.44,1)+who('fighter',196,526,.46):who('paladin',150,1000,1.42)+who('wizard',1880,1000,1.42,1)+who('cleric',372,1034,1.42)+who('rogue',1672,1040,1.42,1)+who('fighter',592,1062,1.42);
  if(!t)s+=fern(-10,H0+40,1.5,c.night)+fern(W0+10,H0+40,1.5,c.night);return s})};
Object.assign(HBART,{world,title});
Object.assign(HB2,{ledge,camp});
})(window);
