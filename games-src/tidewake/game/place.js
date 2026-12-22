// ===================== Tidewake: the journey's place. One drawn sea from Osk's quay to the Far Light, for the laptop (left to right) and the phone (bottom to top),
// and the backdrops of the acted scenes (TWSTAGE). Scenery only, no words. The road is a bright current; what would hide the road, a stop, a boss or a sign is left out (clear).
// What grows: every stop won gets a lit lamp; every water whose boss is beaten gets its ships back; at the end the Far Light burns.
(function(){
'use strict';
const I='#10262d',n1=v=>Math.round(v*10)/10,S=(d,f,w)=>`<path d="${d}" fill="${f}"${w===0?'':` stroke="${I}" stroke-width="${w||2.4}" stroke-linejoin="round" stroke-linecap="round"`}/>`,
 P=(a,f,w)=>S('M'+a.map(p=>p.map(n1).join(' ')).join('L')+'Z',f,w),L=(d,c,w,o)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o?` opacity="${o}"`:''}/>`,
 E=(x,y,a,b,f,w,o)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}"${w?` stroke="${I}" stroke-width="${w}"`:''}${o?` opacity="${o}"`:''}/>`,
 G=(x,y,k,h)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})">${h}</g>`,R=(x,y,w,h,f,s)=>P([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],f,s);
const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hex(c),b=hex(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},dark=(c,t)=>mix(c,'#122a3a',t),lite=(c,t)=>mix(c,'#fff6dc',t);
// ---- pieces, each with its feet at 0,0
const foam=w=>S(`M${-w} 3Q${-w*.8} ${-7} ${-w*.55} 1Q${-w*.3} -8 0 1Q${w*.3} -8 ${w*.55} 1Q${w*.8} -7 ${w} 3Q${w*.6} 11 0 11Q${-w*.6} 11 ${-w} 3Z`,'#fff',1.8);
const glow=(x,y,r,o)=>`<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="url(#twglow)" opacity="${o||1}"/>`;
const tree=(c)=>S('M-3 0L-2 -22H3L4 0Z','#6b4a22')+S('M-20 -20Q-26 -40 -8 -42Q0 -58 12 -44Q28 -40 20 -20Q0 -10 -20 -20Z',c||'#4f8a5a')+L('M-10 -32Q-2 -40 6 -36',lite(c||'#4f8a5a',.35),4);
const pine=c=>S('M-2 0V-10H3V0Z','#4a3320')+S('M-15 -8L0 -30L15 -8Z',c||'#2f6350')+S('M-11 -24L0 -46L11 -24Z',lite(c||'#2f6350',.14));
const hut=(c,lit,w)=>{w=w||22;return R(-w,-26,2*w,26,c)+P([[w,-26],[w+9,-32],[w+9,-6],[w,0]],dark(c,.3))+S(`M${-w-5} -24L${-w*.1} -50L${w+5} -24Z`,'#a8432c')+P([[w+5,-24],[w*.95-w,-50],[9,-53],[w+14,-30]],'#7f2f20')+R(-w+6,-19,11,10,lit?'#ffd45a':'#3b4a52',1.8)+R(3,-17,10,17,'#5d3617',1.8)};
const isle=(a,b,c,sd)=>{const r=rng(sd*31+7),e=(k,f,w,dy)=>{let p='';for(let i=0;i<9;i++){const t=i/9*6.283,q=k*(.88+((i*37+sd*13)%10)/45);p+=(i?' ':'')+n1(Math.cos(t)*a*q)+','+n1(Math.sin(t)*b*q+(dy||0))}const v=p.split(' ').map(s=>s.split(',').map(Number)),m=(i,j)=>[(v[i][0]+v[j][0])/2,(v[i][1]+v[j][1])/2];let d='M'+m(8,0).map(n1).join(' ');for(let i=0;i<9;i++)d+=`Q${v[i].join(' ')} ${m(i,(i+1)%9).map(n1).join(' ')}`;return S(d+'Z',f,w)};
  return `<g opacity=".35">${e(1.45,'#fff',0,3)}</g>`+e(1.12,dark(c,.4),2.4,b*.34)+e(1.1,'#ecd49b',2.4)+e(.8,c,0,-b*.06)};
const stack=(w,h,c,g)=>{const t=w*.62;return foam(w*1.05)+P([[-w*.8,0],[-t*.9,-h*.55],[-t,-h],[-t*.2,-h-6],[t*.7,-h+3],[t*.75,-h*.5],[w*.8,0]],c)+P([[w*.1,1],[t*.05,-h*.5],[t*.15,-h-3],[t*.7,-h+3],[t*.75,-h*.5],[w*.8,0]],dark(c,.32),0)+L(`M${n1(-t*.6)} ${n1(-h*.72)}L${n1(-t*.3)} ${n1(-h*.45)}L${n1(-t*.5)} ${n1(-h*.2)}`,dark(c,.4),2.4)+S(`M${n1(-t-4)} ${n1(-h+4)}Q${n1(-t*.5)} ${n1(-h-16)} ${n1(t*.2)} ${n1(-h-12)}Q${n1(t)} ${n1(-h-8)} ${n1(t*.8+4)} ${n1(-h+7)}Q0 ${n1(-h+1)} ${n1(-t-4)} ${n1(-h+4)}Z`,g||'#5f9a68')};
const rock=c=>P([[-34,3],[-22,-26],[-9,-10],[4,-44],[18,-12],[27,-22],[38,3]],c||'#4a4549')+P([[4,-44],[8,-16],[2,2],[38,3],[27,-22],[18,-12]],dark(c||'#4a4549',.35),0)+foam(44);
const ring=(k)=>E(0,-58,44,60,'#8a621c',3)+E(0,-58,34,49,'#3a1f6b',2.4)+E(0,-58,34,49,'url(#twrift)')+L('M-14 -86A26 38 0 0 1 22 -66M14 -30A26 38 0 0 1 -22 -50M-6 -70A12 18 0 0 1 12 -58','#d6bcff',4)+[0,1,2,3,4,5,6,7].map(i=>{const t=i*.7854+.39;return E(Math.cos(t)*39,-58+Math.sin(t)*54.5,4.6,4.6,'#ffe08a',1.8)}).join('')+foam(48);
const lampBuoy=(lit)=>S('M-17 0L-12 -15H12L17 0Q0 9 -17 0Z','#c8432f')+S('M-14.500 -8H14.500L16 -3H-16Z','#fff4d8',0)+L('M0 -15V-26',I,4)+(lit?'<circle cy="-38" r="27" fill="#ffe08a" opacity=".55"/>':'')+S('M-9 -26V-49H9V-26Z',lit?'#ffd45a':'#3b4a52')+S('M-12 -49L0 -61L12 -49Z','#7a4b1c')+(lit?S('M0 -45Q6 -38 3 -31H-3Q-6 -37 0 -45Z','#fff6dc',0):'')+foam(20);
const boat=(c,lit)=>S('M-24 -9H26L18 3H-16Z','#8d5a30')+L('M2 -9V-44',I,3)+S('M-1 -42Q-20 -26 -16 -13H-1Z',c)+S('M4 -40Q20 -26 20 -13H4Z',lite(c,.35))+(lit?'<circle cx="24" cy="-15" r="12" fill="#ffe08a" opacity=".6"/>'+R(21,-19,6,8,'#ffd45a',1.4):'')+L('M-28 5q7 -6 14 0t14 0t14 0t14 0','#fff',3);
const patrol=()=>S('M-34 -12H36L25 4H-22Z','#1c2f45')+L('M-28 -6H29','#d9a441',2.4)+L('M-10 -12V-56M14 -12V-50',I,3)+S('M-26 -52H4L0 -20H-22Z','#5b6b7a')+S('M4 -46H28L25 -18H7Z','#4a5a69')+S('M-10 -62L6 -58L-10 -53Z','#c8432f',1.6)+L('M-38 6q8 -6 16 0t16 0t16 0t16 0t16 0','#fff',3);
const wreck=()=>`<g transform="rotate(-17)">${S('M-52 -20Q-8 -8 46 -24L36 10H-38Z','#5a4636')}${L('M-44 -10Q0 2 38 -12M-40 0Q0 10 34 0','#3d2e22',2.6)}${S('M-14 -6l12 1l-2 11l-11 -1Z','#1a1510',1.6)}${L('M4 -16L16 -72M-1 -48L34 -46',I,6)}${L('M4 -16L16 -72M-1 -48L34 -46','#7a5a3c',3)}${S('M2 -46L30 -45L26 -22L18 -28L10 -20Z','#b9b09a',2)}</g>`+foam(58);
const wave=()=>'<g transform="translate(0 -34)">'+S('M-78 30C-66 -14 -28 -62 24 -56C66 -50 74 -4 46 12C50 -12 28 -24 12 -4C0 14 34 26 84 30Q0 44 -78 30Z','#2f7fa8',3)+S('M-56 26C-44 -10 -18 -40 16 -42C-2 -26 -20 -4 -22 28Z','#5aa6c4',0)+L('M-52 14C-40 -16 -14 -44 20 -46','#fff',6)+L('M46 12Q58 -8 48 -28M24 -56Q44 -56 54 -40','#fff',6)+[[60,-46,5],[72,-34,4],[66,-58,3.5],[38,-68,4]].map(q=>E(q[0],q[1],q[2],q[2],'#fff',1.6)).join('')+'</g>';
const swell=(w)=>L(`M${-w} 0Q${-w*.5} ${-w*.32} 0 0T${w} 0`,'#d9eef0',4,.55)+L(`M${-w*.7} 10Q${-w*.3} ${-w*.12} ${w*.1} 10`,'#d9eef0',3,.4);
const whirl=()=>'<g transform="translate(0 -34)">'+E(0,0,84,40,'#cfe6ea',0,.5)+E(0,0,74,34,'#0f4353',2.6)+E(2,3,54,23,'#0b3140')+E(3,6,32,13,'#07222d')+E(4,8,13,5,'#03141b')+L('M62 0A62 27 0 0 0 -8 -27M-62 2A62 27 0 0 0 10 28M42 6A42 17 0 0 0 -4 -12M-38 4A42 17 0 0 0 8 21','#d9f0ee',4.5)+'</g>';
const tower=(lit,wash)=>P([[-92,8],[-74,-26],[-52,-34],[-40,-58],[-14,-62],[30,-60],[48,-38],[70,-30],[96,8]],'#4a4549',2.8)+P([[10,-60],[30,-60],[48,-38],[70,-30],[96,8],[22,8]],'#332f36',0)+L('M-70 2L-52 -10L-58 -18L-36 -30L-42 -40L-20 -52','#b9b09a',5)
  +(lit?'<path d="M4 -196L-420 -310V-60ZM4 -196L430 -300V-70Z" fill="url(#twbeam)"/><circle cx="4" cy="-196" r="120" fill="url(#twglow)"/>':'')
  +P([[-22,-60],[-14,-174],[22,-174],[30,-60]],'#efe4c8',2.8)+P([[-20,-86],[-18,-112],[26,-112],[28,-86]],'#b23b28',0)+P([[-16.500,-134],[-15,-156],[23,-156],[24.500,-134]],'#b23b28',0)+P([[10,-60],[10,-174],[22,-174],[30,-60]],'#12283a',0).replace('/>',' opacity=".25"/>')+P([[-22,-60],[-14,-174],[22,-174],[30,-60]],'none',2.8)+R(-7,-80,14,20,'#5d3617',2)+R(-3,-128,11,13,lit?'#ffd45a':'#26343d',2)
  +S('M-24 -174H32V-181H-24Z','#7a4b1c')+R(-12,-209,32,28,lit?'#fff0b0':'#26343d')+L('M4 -209V-181M-12 -195H20',I,2)+S('M-18 -209L4 -232L26 -209Z','#7a2f1c')+L('M4 -232V-242',I,3)
  +(wash?L('M30 -112L74 -96L78 -30','#6b4a22',2.6)+L('M30 -110Q52 -92 74 -96',I,1.6)+P([[38,-105],[50,-100],[49,-82],[37,-86]],'#8a8f96',1.6)+P([[54,-99],[66,-97],[65,-80],[53,-81]],'#a7abb0',1.6):'')+foam(100);
const lev=id=>`<g transform="translate(0 -30) scale(78)">${TWLOOK.levArt(id)}</g>`;
const cloud=c=>E(0,0,46,13,c)+E(-18,-9,20,13,c)+E(13,-12,25,17,c);
const quay=h=>P([[-150,h||60],[-150,-4],[96,-4],[112,18],[112,h||60]],'#8f8a7c',2.8)+S('M-156 -12H98L116 10H-156Z','#c7bfa9',2.8)+L('M-100 14V30M-40 14V30M20 14V30M74 14V30M-128 30H108M-70 30V48M-10 30V48M50 30V48','#5f5b52',2.6)+G(-104,-12,1.25,hut('#e2b65a',1))+G(-34,-14,1.55,hut('#7fb0a4',1,26))+G(38,-10,1.05,hut('#d98a5a',1))+L('M88 -10V-58',I,5)+'<circle cx="88" cy="-70" r="24" fill="#ffe08a" opacity=".6"/>'+R(80,-80,16,22,'#ffd45a')+S('M76 -80L88 -92L100 -80Z','#7a4b1c');
const DEFS='<defs><radialGradient id="twglow"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd45a" stop-opacity=".4"/><stop offset="1" stop-color="#ffc53d" stop-opacity="0"/></radialGradient><radialGradient id="twbeam" gradientUnits="userSpaceOnUse" cx="4" cy="-196" r="430"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient><radialGradient id="twrift"><stop offset="0" stop-color="#b79be8"/><stop offset=".6" stop-color="#5a35a0"/><stop offset="1" stop-color="#2a1452"/></radialGradient></defs>';

// ---- what must stay free
function field(o){const p=[o.start].concat(o.stops),pts=[],fr=o.wide?46:40;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=[c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6];
    for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*c[k]))}}
  const z=o.stops.map(s=>[s[0]-fr*1.25,s[1]-fr*1.6,s[0]+fr*1.25,s[1]+fr*1.25]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.46,b[1]-b[2],b[0]+b[2]*.46,b[1]+8]),o.signs.map(s=>[s[0]-(o.wide?140:84),s[1]-46,s[0]+(o.wide?140:84),s[1]+8]));
  return {free(x0,y0,x1,y1,m){m=m==null?(o.wide?30:22):m;return !pts.some(q=>q[0]>x0-m&&q[0]<x1+m&&q[1]>y0-m&&q[1]<y1+m)&&!z.some(q=>x0<q[2]&&x1>q[0]&&y0<q[3]&&y1>q[1])},add(x0,y0,x1,y1){z.push([x0,y0,x1,y1])}}}
const won=i=>JR.won(VOYAGES[i].id);
// a map: fixed(put) places the big things by hand, scatter fills the open water, live() is what the wins have changed
function build(o){let memo=null;o.under=()=>{
    if(!memo){const f=field(o),out=[];const put=(x,y,k,w,h,s,force)=>{if(!force&&!f.free(x-w*k,y-h*k,x+w*k,y+8*k))return false;f.add(x-w*k,y-h*k,x+w*k,y+8*k);out.push([y,G(x,y,k,s)]);return true};
      const base=o.ground(put,f);o.home=o.bays.map((b,w)=>{const r=rng(301+w*7),a=[];for(let t=0;t<900&&a.length<3;t++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*(b[3]-b[1]),k=o.wide?1.1:.8;if(f.free(x-34*k,y-46*k,x+38*k,y+10*k)){f.add(x-40*k,y-50*k,x+44*k,y+14*k);a.push([x,y,k])}}return a});for(const q of o.scatter){const r=rng(q.seed);let n=0;for(let t=0;t<q.n*14&&n<q.n;t++){const x=q.box[0]+r()*(q.box[2]-q.box[0]),y=q.box[1]+r()*(q.box[3]-q.box[1]),m=q.make(r,n);if(put(x,y,m[0],m[1],m[2],m[3]))n++}}
      // small wave marks on what is left
      const r=rng(91);let w='';for(let i=0;i<o.marks;i++){const x=r()*o.w,y=o.sky+30+r()*(o.h-o.sky-40);if(f.free(x-4,y-8,x+34,y+4,18))w+=L(`M${n1(x)} ${n1(y)}q7 -7 14 0t14 0`,o.markCol(x,y),2.6,.55)}
      memo={base:base+w,out}}
    const out=memo.out.concat(o.live());let gl='';o.stops.forEach((s,i)=>{if(won(i))gl+=glow(s[0],s[1]-8,o.wide?120:92,.75)});
    return DEFS+memo.base+gl+out.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')};
  o.over=()=>'';return o}
const HOME=['#d98a5a','#e2b65a','#7fb0a4','#c9566a','#f0e2bd','#8fb7c9'];
const homeShips=o=>o.home.flatMap((a,w)=>won(w*5+4)?a.map((q,i)=>[q[1],G(q[0],q[1],q[2],boat(HOME[(i+w*2)%6],1))]):[]);

/* ================= laptop, 2048 x 1000 ================= */
const wide=build({wide:1,w:2048,h:1000,u:1.15,sky:150,bleed:'#7fb9b4',start:[236,915],marks:150,markCol:(x)=>x<1000?'#f2fbf2':'#a9c8d4',
  stops:[[262,800],[420,700],[270,590],[395,450],[560,385],[700,500],[600,640],[720,770],[890,800],[1000,660],[925,500],[1050,360],[1230,330],[1345,470],[1240,610],[1370,760],[1545,820],[1690,710],[1600,550],[1750,430]],
  signs:[[440,968],[790,968],[1130,968],[1560,968]],boss:{4:[640,315,150],9:[1130,700,150],14:[1140,530,136],19:[1655,370,150]},
  quiet:[[1810,150,2030,410]],bays:[[60,260,560,960],[560,260,1010,960],[1040,230,1450,960],[1450,440,2010,960]],scatter:[{seed:11,n:7,box:[60,260,640,960],make:(r,i)=>{const k=.8+r()*.5;return i%3===2?[k,40,30,isle(30,12,'#7fb37a',i+3)+G(-6,-4,.6,hut(HOME[i%6],1))]:[k,46,46,isle(36,15,'#7fb37a',i+3)+G(-9,-3,.7,tree())+G(12,1,.55,tree('#6aa064'))]}},
   {seed:29,n:8,box:[540,250,1010,940],make:(r,i)=>{const h=46+r()*50;return [1,30,h+14,stack(24+r()*8,h,i%2?'#a98a68':'#947a68')]}},
   {seed:47,n:6,box:[1030,240,1460,900],make:(r,i)=>i%3?[1,56,18,swell(46+r()*10)]:[.9,40,64,lev(i?6:4)]},
   {seed:61,n:9,box:[1440,300,2020,960],make:(r,i)=>[.7+r()*.4,42,46,rock(i%2?'#4a4549':'#3d4048')]}],
  ground(put,f){let s='<defs><linearGradient id="twsky"><stop offset="0" stop-color="#f7cf9a"/><stop offset=".34" stop-color="#e9b8a2"/><stop offset=".62" stop-color="#7f8fb0"/><stop offset="1" stop-color="#2c3d5c"/></linearGradient><linearGradient id="twsea"><stop offset=".1" stop-color="#9fd3c7"/><stop offset=".36" stop-color="#7ebdbd"/><stop offset=".62" stop-color="#5a98ad"/><stop offset=".95" stop-color="#34586f"/></linearGradient></defs>'
     +'<rect x="-900" y="-700" width="3848" height="860" fill="url(#twsky)"/>'
     +E(250,150,110,110,'#fff0c0',0,.25)+E(250,150,58,58,'#fff0c0')+'<rect x="-900" y="150" width="3848" height="1700" fill="url(#twsea)"/>'+L('M150 170H350M190 184H310M215 198H285','#fff0c0',5,.8);
    s+=G(90,70,1.1,cloud('#fff3dc'))+G(500,52,1,cloud('#fbe0cf'))+G(860,88,.8,cloud('#e8c3bd'))+G(1230,56,1,cloud('#9aa6c0'))+G(1560,96,.8,cloud('#5d6d8c'));
    const r=rng(5);for(let i=0;i<46;i++)s+=E(1320+r()*700,8+r()*120,1.2+r()*1.4,1.2+r()*1.4,'#fff6dc');s+=E(1600,52,24,24,'#fff6dc')+E(1610,46,22,22,'#46587a');
    // far coasts on the horizon
    s+=S('M-900 152L-200 130Q-60 100 60 132T360 152Z','#c98f7e',0)+S('M520 152Q560 96 590 104L612 152ZM640 152Q655 84 690 90L716 152ZM742 152Q770 110 800 118L820 152Z','#a07a86',0)+S('M1500 152Q1600 132 1700 146T1980 130T2900 152Z','#2a4059',0)+L('M-900 151H2948','#fff6dc',3,.35);
    for(let i=0;i<34;i++){const y=172+i*24,x=r()*1900;s+=L(`M${n1(x)} ${y}h${n1(60+r()*180)}`,x<1000?'#e9f7ef':'#7ea9bd',3,.22)}
    // Osk's quay, the town, the shallows
    put(96,936,1,1,1,quay(200),1);f.add(0,800,240,1000);put(96,772,1,40,40,isle(58,20,'#7fb37a',2)+G(-18,-4,.9,tree())+G(16,-2,.8,hut('#c9566a',1)),1);put(90,480,1.1,80,60,isle(78,30,'#7fb37a',5)+G(-36,-8,1,hut('#e2b65a',1))+G(8,-14,.9,tree())+G(38,-2,.85,hut('#7fb0a4',1)));put(150,330,1,64,60,isle(60,22,'#7fb37a',9)+G(-14,-6,1,tree('#5d9a62'))+G(20,-2,.8,tree()));
    // the Riftway: cliffs with the gates between them
    [[800,330,46,140],[860,350,38,96],[700,300,32,84]].forEach((q,i)=>put(q[0],q[1],1,q[2],q[3]+16,stack(q[2],q[3],i%2?'#947a68':'#a98a68')));
    put(816,672,1.02,48,122,ring());put(512,892,.98,48,122,ring());put(1010,912,1,48,122,ring());put(880,930,1,60,60,isle(56,18,'#8fa87a',4)+G(-14,-4,1,hut('#8b8fb8',1))+L('M22 -4V-62M22 -58L54 -48M48 -50V-26','#6b4a22',5)+E(48,-18,8,10,'#d9a441',2));
    // the Long Swell: the great wave, the hole in the sea, Gerald and the others
    put(1140,470,1.25,84,102,wave());put(1470,350,1,86,80,whirl());put(1150,866,1.1,84,102,wave());put(1420,610,1.05,40,66,lev(8));put(1290,215,1,44,60,lev(5));put(960,240,.9,40,60,lev(1));
    // the Dark Reach: wrecks, her ships, the tower
    f.add(1800,60,2048,420);put(1480,690,1,58,76,wreck());put(1850,620,1.1,58,76,wreck());put(1500,480,.95,58,76,wreck());put(1760,860,1.05,40,62,patrol());put(1900,800,1,40,62,patrol());put(1460,900,1,40,62,patrol());put(1960,540,.95,40,62,patrol());put(1660,240,1,58,76,wreck());
    return s},
  live(){return [[401,G(1920,400,1.12,tower(won(19),!won(10)))]].concat(homeShips(this))}});

/* ================= phone, 402 x 2700, bottom to top ================= */
const TX=[150,290,316,170,96,220,316,240,100,150,296,300,130,92,240,250,120,130,290,150],TY=[2520,2400,2270,2150,2020,1880,1755,1630,1500,1370,1235,1115,1000,870,770,640,540,410,352,236];
const REG=[2700,1960,1300,705,0],SEA=['#9fd3c7','#7ebdbd','#5a98ad','#34586f'];
const tall=build({wide:0,w:402,h:2700,u:1,sky:70,bleed:'#7fb9b4',start:[156,2640],marks:120,markCol:(x,y)=>y>1300?'#f2fbf2':'#a9c8d4',stops:TX.map((x,i)=>[x,TY[i]]),
  signs:[[300,2610],[84,1905],[100,1222],[306,560]],boss:{4:[238,2032,122],9:[298,1392,122],14:[92,745,118],19:[58,352,116]},
  quiet:[[262,10,376,204]],bays:[[30,2000,372,2560],[30,1340,372,1940],[30,720,372,1280],[30,260,372,690]],scatter:[{seed:13,n:9,box:[20,1990,390,2660],make:(r,i)=>i%2?[.9,38,46,isle(32,13,'#7fb37a',i+3)+G(-6,-3,.7,tree())]:[.95,38,42,isle(32,13,'#7fb37a',i+4)+G(-4,-4,.7,hut(HOME[i%6],1))]},
   {seed:31,n:9,box:[20,1340,390,1960],make:(r,i)=>{const h=36+r()*40;return [1,24,h+14,stack(20+r()*5,h,i%2?'#a98a68':'#947a68')]}},
   {seed:43,n:9,box:[20,720,390,1280],make:(r,i)=>i%3?[1,44,14,swell(38)]:[.8,34,62,lev([4,6,5][i/3|0]||4)]},
   {seed:67,n:9,box:[20,300,390,700],make:(r,i)=>[.55+r()*.35,42,46,rock(i%2?'#4a4549':'#3d4048')]}],
  ground(put,f){let s='<defs><linearGradient id="twseat" x1="0" y1="1" x2="0" y2="0"><stop offset=".12" stop-color="#9fd3c7"/><stop offset=".4" stop-color="#7ebdbd"/><stop offset=".66" stop-color="#5a98ad"/><stop offset=".9" stop-color="#34586f"/></linearGradient><linearGradient id="twskyt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2c46"/><stop offset="1" stop-color="#5a6a8c"/></linearGradient></defs>'
     +'<rect x="-300" y="-600" width="1002" height="674" fill="url(#twskyt)"/><rect x="-300" y="70" width="1002" height="3300" fill="url(#twseat)"/>'+S('M-300 72Q-100 52 60 64T402 58T702 72Z','#2a4059',0);const r=rng(5);for(let i=0;i<30;i++)s+=E(r()*402,-20+r()*80,1.1+r()*1.2,1.1+r()*1.2,'#fff6dc');s+=E(60,26,17,17,'#fff6dc')+E(67,22,15,15,'#33435f');
    for(let i=0;i<70;i++){const y=100+i*37;s+=L(`M${n1(r()*340)} ${y}h${n1(30+r()*90)}`,y>1300?'#e9f7ef':'#7ea9bd',3,.22)}
    put(34,2650,.78,1,1,quay(),1);f.add(0,2540,170,2700);put(60,2380,.95,60,60,isle(60,24,'#7fb37a',5)+G(-24,-6,.9,hut('#e2b65a',1))+G(18,-6,.85,tree()));put(230,2300,.8,60,56,isle(50,18,'#7fb37a',9)+G(-14,-6,.9,tree('#5d9a62'))+G(16,-2,.8,hut('#c9566a',1)));
    put(110,1800,.95,50,122,ring());put(352,1580,.8,50,122,ring());put(214,1520,.72,50,122,ring());put(210,1745,.66,50,122,ring());
    put(330,960,.8,86,80,whirl());put(230,905,.85,40,66,lev(8));put(212,1186,.6,84,102,wave());
    put(330,470,.62,58,76,wreck());put(60,455,.66,58,76,wreck());put(350,690,.7,40,62,patrol());put(180,725,.62,58,76,wreck());put(210,500,.68,40,62,patrol());f.add(210,0,402,250);
    return s},
  live(){return [[196,G(318,196,.72,tower(won(19),!won(10)))]].concat(homeShips(this))}});
window.TW_PLACE={wide,tall};
const url=(h,b)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b}" width="160" height="${160*b.split(' ')[3]/b.split(' ')[2]}">${h}</svg>`);
window.TW_LAMP={src:url(lampBuoy(1),'-30 -70 60 84'),ar:60/84};

/* ================= the stage ================= */
const T={ // sky top and foot, sea top and foot, far drawing, near drawing (w = width of the box, 600 high, the horizon at 330)
 quay:[['#f2b98a','#fbe3b4'],['#8fcabf','#5fa79f'],w=>E(w*.7,330,54,54,'#fff0c0')+S(`M0 330Q${w*.2} 290 ${w*.42} 330Z`,'#c98f7e',0),w=>G(w*.2,372,1.5,quay())+G(w*.86,392,1.5,boat('#d98a5a',1))],
 dusk:[['#8a7fa8','#f2b98a'],['#6fb0ae','#3f8088'],w=>S(`M${w*.5} 330Q${w*.7} 276 ${w*.96} 330Z`,'#7c6a8c',0)+G(w*.2,90,1.4,cloud('#e8b9b0')),w=>G(w*.16,380,1.3,isle(60,20,'#6aa070',5)+G(-14,-5,1,hut('#e2b65a',1))+G(20,-4,.9,tree()))],
 night:[['#14223a','#3d5474'],['#2f5a6c','#1b3c4c'],w=>stars(w)+E(w*.76,96,34,34,'#fff6dc')+E(w*.76+14,88,31,31,'#1d2e49'),w=>G(w*.2,392,1.2,lev(4))+G(w*.84,404,1.3,lev(1))+G(w*.5,364,.8,lev(6))],
 gap:[['#6f86a8','#f0c79a'],['#5f9ea2','#357078'],w=>'',w=>G(w*.12,420,1.6,stack(54,170,'#947a68'))+G(w*.9,420,1.6,stack(58,190,'#a98a68'))+G(w*.5,352,.9,hut('#c8432f',1))+S(`M${w*.44} 352H${w*.56}L${w*.55} 366H${w*.45}Z`,'#8f8a7c')],
 strait:[['#8fb7c9','#e6ddc4'],['#6cb0b2','#3d7f88'],w=>G(w*.3,100,1.6,cloud('#fff'))+S(`M${w*.36} 330L${w*.42} 240L${w*.48} 330ZM${w*.55} 330L${w*.6} 224L${w*.67} 330Z`,'#9a8a90',0),w=>G(w*.08,430,1.7,stack(50,160,'#a98a68'))+G(w*.93,430,1.7,stack(52,180,'#947a68'))+G(w*.52,372,1,patrol())],
 gates:[['#7a78a8','#d8b7c4'],['#5f98a8','#33687a'],w=>G(w*.72,96,1.4,cloud('#e6cfe0')),w=>G(w*.13,420,1.7,stack(44,170,'#947a68'))+G(w*.34,384,1.2,ring())+G(w*.68,392,1.4,ring())+G(w*.92,430,1.7,stack(48,150,'#a98a68'))],
 straitnight:[['#1b2140','#4d4a7c'],['#35587a','#1d3750'],w=>stars(w)+E(w*.2,96,28,28,'#fff6dc'),w=>G(w*.1,420,1.7,stack(44,170,'#5f5468'))+G(w*.5,380,1.2,ring())+G(w*.9,430,1.7,stack(48,160,'#6b5c68'))],
 swell:[['#7f9fc0','#cfdcdc'],['#4f93ac','#255a74'],w=>G(w*.2,84,1.5,cloud('#eef3f2'))+G(w*.7,110,1.2,cloud('#dfe8ea')),w=>G(w*.64,470,2.1,wave())+G(w*.12,392,1.4,swell(60))+G(w*.9,392,1.4,swell(60))],
 swelldusk:[['#4d5a86','#d99a86'],['#4a8199','#23506a'],w=>E(w*.5,330,50,50,'#ffdca0')+G(w*.22,100,1.4,cloud('#b58a9c')),w=>G(w*.14,410,1.5,wave())+G(w*.9,376,1,swell(60))+G(w*.62,366,.8,boat('#5b6b7a'))],
 pool:[['#6a86a4','#b9ccd0'],['#467f98','#1f4c64'],w=>G(w*.66,90,1.4,cloud('#dfe8ea')),w=>G(w*.36,452,2,whirl())+G(w*.08,384,1.2,swell(60))],
 fog:[['#8d9ca6','#c3cbcb'],['#8fa3a8','#6d858d'],w=>'',w=>[[.2,300,3],[.75,340,3.6],[.45,400,4],[.05,430,3],[.95,440,3]].map(q=>`<g opacity=".55">${G(w*q[0],q[1],q[2],cloud('#dfe5e3'))}</g>`).join('')],
 dark:[['#1a2740','#4a5a78'],['#34586f','#1a3446'],w=>stars(w)+G(w*.52,332,.62,tower(0,0)),w=>G(w*.12,420,1.5,wreck())+G(w*.88,424,1.6,rock())+G(w*.34,366,.8,patrol())+G(w*.7,366,.8,patrol())],
 towerdark:[['#141e34','#44506c'],['#2f5064','#172f40'],w=>stars(w),w=>G(w*.5,440,1.55,tower(0,0))+G(w*.08,436,1.3,rock())+G(w*.93,436,1.4,rock('#3d4048'))],
 towerlit:[['#4a5f8c','#ffd9a0'],['#7fb9b4','#3f8088'],w=>G(w*.16,100,1.3,cloud('#ffe6c8')),w=>G(w*.5,440,1.55,tower(1,0))+G(w*.12,400,1.3,boat('#d98a5a',1))+G(w*.27,372,.9,boat('#e2b65a',1))+G(w*.78,378,1,boat('#7fb0a4',1))+G(w*.92,410,1.4,boat('#c9566a',1))]};
function stars(w){const r=rng(9);let s='';for(let i=0;i<w/18;i++)s+=E(r()*w,r()*270,1.4+r()*1.8,1.4+r()*1.8,'#fff6dc');return s}
function back(id){const t=T[id];if(!t)return null;const W=Math.round(600*Math.max(.55,Math.min(2.8,innerWidth/(innerHeight*.74))));
  let s=DEFS+`<defs><linearGradient id="twa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${t[0][0]}"/><stop offset="1" stop-color="${t[0][1]}"/></linearGradient><linearGradient id="twb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${t[1][0]}"/><stop offset="1" stop-color="${t[1][1]}"/></linearGradient></defs><rect width="${W}" height="332" fill="url(#twa)"/>${t[2](W)}<rect y="330" width="${W}" height="270" fill="url(#twb)"/>`,r=rng(17);
  for(let i=0;i<W/22;i++){const y=344+r()*240,k=.6+(y-330)/200;s+=L(`M${n1(r()*W)} ${n1(y)}q${n1(9*k)} ${n1(-8*k)} ${n1(18*k)} 0t${n1(18*k)} 0`,'#fff',n1(1.6*k),.35)}
  s+=t[3](W);const y=548;let d=`M-20 620V${y}`;for(let x=-20;x<W+60;x+=60)d+=`q30 -26 60 0`;return {box:[W,600],svg:s+S(d+'V620Z',dark(t[1][1],.12),2.4)}}
const THING={jar:{svg:L('M34 22Q50 2 66 22',I,5)+S('M30 22H70V34H30Z','#7a4b1c',4)+S('M26 34H74Q82 60 74 92H26Q18 60 26 34Z','#dff1ec',4)+'<circle cx="50" cy="62" r="24" fill="#ffe08a" opacity=".8"/>'+S('M50 40Q66 58 58 78H42Q34 60 50 40Z','#ffb21f',3)+S('M30 74H70V88H30Z','#fff6dc',3)+L('M36 79H62M36 84H54','#40565c',2)},
 page:{size:.9,svg:`<g transform="rotate(-6 50 50)">${S('M20 10H78L82 90L62 86L50 92L36 87L18 90Z','#f4e6c2',4)}${L('M30 26H68M30 38H70M30 50H60','#40565c',4)}${L('M32 68Q42 58 50 68T68 66','#a8280f',4)}</g>`},
 gate:{size:1.05,svg:E(50,50,40,44,'#d9a441',4)+E(50,50,28,32,'#3a1f6b',4)+L('M40 34A18 20 0 0 1 64 46M60 66A18 20 0 0 1 36 54','#d6bcff',5)}};
const FIG=id=>id==='gerald'?{box:[200,190],size:.86,glides:true,hand:[150,100],svg:()=>`<g transform="translate(100 100) scale(196)">${TWLOOK.levArt(8)}</g>`}:{src:'media/fig-'+id+'.webp',box:[440,520],hand:[352,250],size:innerWidth<600?.92:1.06,glides:true};
window.TWSTAGE={figures:FIG,things:n=>THING[n],backdrops:back,colours:{you:'#8a4a1a',osk:'#5f6470',wick:'#8a5a1f',harrow:'#4a5a34',sabel:'#4a4f86',ysolde:'#1c2f45',gerald:'#235a5e'}};
})();
