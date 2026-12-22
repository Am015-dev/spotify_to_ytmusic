/* Hoardbreakers, second picture book: what lies at my edge of the table. Same pen, light and colours as art.js (../ART-BIBLE.md).
   HB2.big(id,items,o)   a hero from hat to hip, with everything worn   o.full = from head to boots, o.poison, o.pose
   HB2.fig(id,pose,items) the small figure on its base, wearing the same   HB2.wears(item id) = where it is worn, '' = it lies in the pack
   HB2.item(id) 160x160 a treasure alone   HB2.pack() 300x300   HB2.lips(), HB2.pockets() the edges that lie over the things in it
   HB2.shield(hp,max,colour) 260x300, the name is written by the table   HB2.bowl() 220x150   HB2.ledge(w,h,air above it)   HB2.slab(theme) 400x60 the thickness of a tile   HB2.fog() 440x240
   HB2.chest(open) 240x220   HB2.flask(full) 40x64   HB2.nail() */
(function(root){'use strict';
const A2=root.HBART||require('./art.js'),N=A2.pen,{INK,B,P,E,R,L,D,G,A,W,Q,H,IT,HC,STEEL,GOLD,WOOD,LEA,lite,dark,mix,rng,def,glow,kite,round,spark,heart,draw,itemKey}=N;
/* three treasures of the full box that art.js does not know */
IT.rug=()=>G(0,8,-10,P([[-58,-22],[44,-34],[58,20],[-46,34]],'#a22f3e')+P([[-46,-14],[36,-24],[46,14],[-36,24]],'#5a3f9a',3)+P([[-10,-6],[4,-12],[10,4],[-4,10]],GOLD,3)+[-52,-20,12,46].map((x,i)=>L([[x,30-i*3.4],[x-5,46-i*3.4]],GOLD,5)).join(''))+spark(-40,-44,9)+spark(48,-48,11);
IT.tacks=()=>[[-30,18,1],[24,26,1.1],[2,-22,1.2],[46,-14,.8]].map(q=>G(q[0],q[1],q[0],P([[0,-26],[6,-2],[24,14],[0,6],[-24,14],[-6,-2]],STEEL,4)+E(0,0,4,4,'#ffffff',0),q[2])).join('');
IT.fireflask=()=>N.potion('#f07a22',1)+G(0,-86,0,N.flame(0,8,.9));
/* ===== what a treasure is on a body ===== */
const HOLD={sword:()=>W.sword(112),kingsword:()=>W.sword(120,'#ffe9b0')+G(0,-14,0,E(0,3,7,7,'#e0405a',3)),flamesword:()=>W.sword(112,'#ffb06a'),
  whisper:()=>P([[-5,-12],[-7,-80],[4,-126],[8,-80],[6,-12]],'#a89ae8')+R(-15,-16,30,8,'#4a3f8a',3.5,3)+R(-4,-8,8,28,'#4a3f8a',3.5,3),
  hammer:()=>L('M0 34V-76',INK,14)+L('M0 34V-76',WOOD,7)+R(-34,-112,68,40,'#8f9ab5',4,5)+R(-41,-107,13,30,STEEL,4,3)+R(28,-107,13,30,STEEL,4,3),
  fang:()=>L('M0 34V-80',INK,13)+L('M0 34V-80',WOOD,6)+G(0,4,0,B([[-4,-96],[-34,-88],[-62,-58,1],[-34,-68],[-4,-74],[4,-74],[20,-76],[22,-94],[4,-98]],'#f3e6cc')+R(-9,-100,18,28,LEA,3.5,3)),
  staff:()=>W.staff('#ff8ad0'),axe:()=>W.axe(),mace:()=>W.mace(),dagger:()=>W.dagger()};
const PLACE={sword:'hand',kingsword:'hand',flamesword:'hand',whisper:'hand',hammer:'hand',fang:'hand',staff:'hand',axe:'hand',mace:'hand',dagger:'hand',amulet:'neck',round:'arm',shield:'arm',gloves:'hands',bracers:'arms',boots:'feet',helm:'head',cloak:'back',armor:'chest'};
const wears=id=>PLACE[itemKey(id)]||'';
/* neck, head (middle of the brow, half width), feet (half distance), shoulders right and left */
const BODY={fighter:{n:[102,120],h:[101,50,35],f:20,s:[[138,120],[64,118]]},cleric:{n:[101,150],h:[99,84,32],f:20,s:[[136,138],[66,140]]},paladin:{n:[100,106],h:[101,40,33],f:15,s:[[130,106],[72,110]]},rogue:{n:[102,150],h:[101,86,34],f:23,s:[[124,152],[76,152]]},wizard:{n:[101,132],h:[100,72,30],f:20,s:[[122,128],[80,128]]}};
function gear(items){const keys=(items||[]).map(i=>itemKey(i.id||i)).filter(k=>PLACE[k]);if(!keys.length)return null;const arm=keys.filter(k=>HOLD[k]).pop();
  return{hold:arm?HOLD[arm]:null,on:(id,r,l,p)=>{const b=BODY[id];let s='';const has=k=>keys.includes(k);if(p==='down')return s;
    if(has('armor'))s+=G(b.n[0],b.n[1]+18,0,IT.armor(),.62);
    if(has('boots'))s+=[-b.f,b.f].map(q=>G(100+q-3,206,0,B([[-14,-36,1],[14,-36,1],[12,-8],[26,1],[28,10,1],[-15,10,1],[-15,-8]],'#c98a4a')+R(-17,-41,34,11,'#fff3d8',3.5,4)+R(-16,7,46,6,'#5a3a28',3,2)+B([[-13,-14],[-30,-28],[-42,-24,1],[-32,-18],[-38,-10,1],[-26,-9],[-13,-4]],'#fffaf0',3),.72)).join('');
    const cuff=(h,q)=>{const a=Math.atan2(h[1]-q[1],h[0]-q[0]),d=Math.hypot(h[0]-q[0],h[1]-q[1]);return[h[0]-Math.cos(a)*Math.min(20,d*.45),h[1]-Math.sin(a)*Math.min(20,d*.45),a*57.3+90]};
    if(has('bracers'))s+=[[r,b.s[0],'#4a8fe0'],[l,b.s[1],'#d8405a']].slice(0,/cleric|paladin/.test(id)?1:2).map(q=>{const c=cuff(q[0],q[1]);return G(c[0],c[1],c[2],R(-14,-12,28,24,STEEL,3.5,4)+L('M-13 -6H13M-13 7H13',GOLD,3)+E(0,0,4.5,4.5,q[2],2.5))}).join('');
    if(has('gloves'))s+=[[r,b.s[0]],[l,b.s[1]]].slice(0,/cleric|paladin/.test(id)?1:2).map(q=>{const c=cuff(q[0],q[1]);return E(q[0][0],q[0][1],12.5,12.5,'#a3683c',3.5)+G(c[0],c[1],c[2],P([[-10,-9],[10,-9],[15,9],[-15,9]],'#a3683c',3.5)+R(-15,5,30,6,GOLD,3,2))}).join('');
    if(has('round'))s+=G(l[0]-2,l[1]+4,-6,round('#b02a36',GOLD),1.02);if(has('shield'))s+=G(l[0]-2,l[1]+4,-6,kite('#3f8f6a',GOLD),1.12);
    if(has('cloak'))s+=B([[b.n[0]-40,b.n[1]-8],[b.n[0]-20,b.n[1]-20],[b.n[0],b.n[1]-13],[b.n[0]+20,b.n[1]-20],[b.n[0]+40,b.n[1]-8],[b.n[0]+20,b.n[1]+4],[b.n[0],b.n[1]],[b.n[0]-20,b.n[1]+4]],'#7d5fc8')+E(b.n[0],b.n[1]-6,6,6,GOLD,3);
    if(has('amulet'))s+=L([[b.n[0]-22,b.n[1]-22],[b.n[0]-14,b.n[1]-4],[b.n[0],b.n[1]+6],[b.n[0]+14,b.n[1]-4],[b.n[0]+22,b.n[1]-22]],INK,6.5)+L([[b.n[0]-22,b.n[1]-22],[b.n[0]-14,b.n[1]-4],[b.n[0],b.n[1]+6],[b.n[0]+14,b.n[1]-4],[b.n[0]+22,b.n[1]-22]],GOLD,3.4)+E(b.n[0],b.n[1]+16,13,13,GOLD,3.5)+E(b.n[0],b.n[1]+16,7.6,7.6,'#e0405a',2.5)+E(b.n[0]-2.5,b.n[1]+13.5,2,2.4,'#ffd0d8',0);
    if(has('helm'))s+=B([[b.h[0]-b.h[2]-3,b.h[1]+8,1],[b.h[0]-b.h[2],b.h[1]-16],[b.h[0],b.h[1]-36],[b.h[0]+b.h[2],b.h[1]-16],[b.h[0]+b.h[2]+3,b.h[1]+8,1],[b.h[0],b.h[1]]],STEEL)+R(b.h[0]-b.h[2]-5,b.h[1]+1,b.h[2]*2+10,9,GOLD,3.5,4);
    return s}}}
/* the green face and the bubbles of the poisoned */
const green=(x,y)=>[[-46,20,7],[-58,-6,4.5],[50,-34,6],[58,-8,8],[44,18,4.5],[-40,-34,5]].map(q=>E(x+q[0],y+q[1],q[2],q[2],'#a6e05a',2.6)+E(x+q[0]-q[2]*.3,y+q[1]-q[2]*.35,q[2]*.26,q[2]*.3,'#f6ffd8',0)).join('');
const FRAME={fighter:[20,2,214,182],cleric:[14,18,190,169],paladin:[-2,-26,214,188],rogue:[8,28,222,164],wizard:[18,-18,210,188]};
const wkey=items=>(items||[]).map(i=>itemKey(i.id||i)).filter(k=>PLACE[k]).sort().join('.');
const big=(id,items,o)=>{o=o||{};const f=FRAME[id],full=o.full,p=o.pose||'stand',vb=full?[-2,f[1]-8,236,232-f[1]]:f;return draw(['big',id,wkey(items),p,full?1:0,o.poison?1:0].join('-'),vb[2]*2,vb[3]*2,{iw:.72,gear:gear(items),vb},()=>{const fig=(full?E(108,212,64,10,'rgba(10,6,26,.5)',0):'')+(gear(items)&&(items||[]).some(i=>itemKey(i.id||i)==='cloak')?B([[70,104],[132,104],[150,160],[158,214],[128,206],[100,214],[70,206],[42,214],[52,160]],'#5a3f9a'):'')+H[id](p,100,210);
  return fig+(o.poison?green(100,f[1]+f[3]*.36):'')})};
const fig=(id,pose,items)=>{const k=wkey(items);return k?draw(['fig',id,k,pose].join('-'),200,240,{gear:gear(items)},()=>N.figure(200,240,pose,{rim:HC[id]},(x,y)=>H[id](pose,x,y))):A2.hero(id,pose)};
const item=id=>draw('item-'+itemKey(id),160,160,{iw:1.1},()=>G(80,90,0,IT[itemKey(id)](),.86));
/* ===== the pack: open towards me, a rolled blanket on top, three pockets in front ===== */
const HIDE='#a86a3e',stitch=(d)=>L(d,'#f0cf96',2.6,' stroke-dasharray="8 7"');
const pack=()=>draw('pack',300,300,{},()=>E(156,280,134,16,'rgba(10,6,26,.5)',0)
  +B([[40,96],[22,170],[28,262],[60,282],[240,282],[272,262],[278,170],[260,96],[150,80]],HIDE)+B([[46,112],[60,88],[150,76],[240,88],[254,112],[244,150],[150,164],[56,150]],'#3a2032')+B([[60,116],[150,98],[240,116],[234,140],[150,152],[66,140]],'#251426',0)
  +B([[42,104],[36,58],[56,34],[150,26],[244,34],[264,58],[258,104],[240,90],[150,78],[60,90]],'#8a5230')+stitch('M50 88Q46 54 64 46Q150 34 236 46Q254 54 250 88')
  +G(150,24,0,R(-112,-20,224,40,'#c9485a',4.5,20)+E(-104,0,14,20,'#a83648',4)+E(-104,0,6,9,'#e8909c',3)+L('M-70 -18V18M70 -18V18',INK,15)+L('M-70 -18V18M70 -18V18',LEA,8)+R(-78,-6,16,13,GOLD,3,3)+R(62,-6,16,13,GOLD,3,3)+L('M-52 -9Q0 -14 52 -9','#ffb8a8',4))
  +L('M22 150Q-6 200 24 250',INK,17)+L('M22 150Q-6 200 24 250',LEA,9)+L('M278 150Q306 200 276 250',INK,17)+L('M278 150Q306 200 276 250',LEA,9));
const lips=()=>draw('lips',300,300,{},()=>B([[30,152],[150,166],[270,152],[272,200],[270,262],[240,282],[60,282],[30,262],[28,200]],'#b87848')+stitch('M42 166Q150 180 258 166')
  +R(136,150,28,46,LEA,4,6)+R(139,176,22,16,GOLD,3.5,3));
const pockets=()=>draw('pockets',300,300,{},()=>[[88,'#9a5c36'],[212,'#9a5c36']].map(q=>B([[q[0]-46,212],[q[0]+46,212],[q[0]+44,262],[q[0]+30,270],[q[0]-30,270],[q[0]-44,262]],q[1])+stitch(`M${q[0]-36} 222V254Q${q[0]} 266 ${q[0]+36} 254V222`)).join(''));
/* ===== the shield with my hearts cut into the wood; what is lost is a dark hollow ===== */
const notch=(x,y,on,k)=>G(x,y,0,on?`<circle r="24" fill="${glow('#ff6a5a',70)}"/>`+heart('#f0453f',1.02)+heart('#ff8a72',.42):heart('#3b2030',1.02).replace(/<ellipse[^>]*>/,'')+L('M-9 9Q0 17 9 9','#b9774a',2.4),k);
const shield=(hp,max,c)=>draw(['shield',hp,max,c].join('-'),260,300,{},()=>{const rows=max>8?[4,4,max-8]:max>6?[4,max-4]:[3,max-3],k=max>8?1.12:1.3,dy=max>8?46:56;let s=E(140,284,86,12,'rgba(10,6,26,.5)',0)+B([[16,40,1],[76,30],[130,14],[184,30],[244,40,1],[242,140],[208,226],[130,288,1],[52,226],[18,140]],STEEL,5)+B([[30,54,1],[80,45],[130,30],[180,45],[230,54,1],[228,138],[197,214],[130,268,1],[63,214],[32,138]],'#a3683c',4);
  s+=[74,116,160].map((x,i)=>L(`M${x+8} ${44+i*2}Q${x+2} 140 ${x+12} ${232-i*6}`,'#7a4a2c',2.6)).join('')+L('M44 66Q80 58 126 44','#dba06a',4)+[[30,56],[230,56],[130,24],[62,220],[198,220]].map(q=>E(q[0],q[1],6.5,6.5,GOLD,3)).join('')+R(48,60,164,38,c,4,8);
  let n=0;rows.forEach((q,r)=>{for(let i=0;i<q;i++){s+=notch(130+(i-(q-1)/2)*(max>8?43:47),(max>8?122:134)+r*dy,n<hp,k);n++}});return s});
/* bottle of the common stock: a surge, or an empty loop of the belt */
const flask=on=>draw('flask-'+(on?1:0),44,70,{},()=>(on?`<circle cx="22" cy="42" r="30" fill="${glow('#6ff0c0',50)}"/>`+B([[15,14,1],[29,14,1],[28,24],[39,38],[38,56],[30,65],[14,65],[6,56],[5,38],[16,24]],'#cfeee4',3.5)+B([[8,40],[16,37],[25,41],[36,38],[36,55],[29,62],[15,62],[8,55]],'#2fc08c',0)+G(22,50,0,L('M0 -7V7M-7 0H7','#fffaf0',4.4))+R(14,4,16,12,'#c98a52',3.2,3)+L('M11 36V52','#ffffff',3):`<g opacity=".6">${L('M10 36Q8 62 22 62Q36 62 34 36','#1b1020',4,' stroke-dasharray="5 5"')}</g>`));
/* ===== the bowl for the die: turned wood with carved signs ===== */
const bowl=()=>draw('bowl',220,150,{},()=>E(114,126,100,20,'rgba(10,6,26,.55)',0)+B([[8,54],[20,104],[62,136],[158,136],[200,104],[212,54]],'#8f5230',4.5)+E(110,54,102,36,'#c98a52',4.5)+E(110,58,86,27,'#3a1f2c',3.5)+E(110,68,70,16,'#5f3428',0)+[[34,84],[66,102],[110,109],[154,102],[186,84]].map((q,i)=>G(q[0],q[1],(i-2)*-12,i%2?P([[0,-9],[8,0],[0,9],[-8,0]],GOLD,2.6):L('M-9 7L0 -8L9 7M-4 2H4','#f0cf96',3.4))).join('')+L([[26,42],[60,28],[104,23]],'#f4c088',4));
/* ===== my edge: a shelf of cave rock, a red woven rug on it, things of a camp ===== */
function shelf(w,h){   /* drawn from its own top edge at y = 0 */
  const tall=w<900,k=tall?.62:h/250,r=rng(23);let s='',top=[],n=tall?9:22;for(let i=0;i<=n;i++)top.push([w*i/n,16*k+(r()*16-4)*k]);const body=(d,c)=>B([[-30,top[0][1]+d,1],...top.slice(1,-1).map(q=>[q[0],q[1]+d]),[w+30,top[n][1]+d,1],[w+30,h+40,1],[-30,h+40,1]],c,5*k);
  s+=body(0,'#6f6a9a')+N.flatP([[-30,top[0][1]+34*k,1],...top.slice(1,-1).map(q=>[q[0],q[1]+(26+r()*14)*k]),[w+30,top[n][1]+34*k,1],[w+30,h+40,1],[-30,h+40,1]],'#3d3a68');
  for(let i=0;i<(tall?16:52);i++){const x=r()*w,y=(60+r()*170)*k;s+=N.flatP([[x-46*k,y],[x-10*k,y-13*k],[x+38*k,y-7*k],[x+48*k,y+7*k],[x+4*k,y+14*k]],r()<.5?'#47447a':'#34315a')}
  for(let i=0;i<(tall?5:18);i++){const x=w*(i+.2+r()*.6)/(tall?5:18);s+=L(`M${x|0} ${(22+r()*8)*k|0}l${-8*k|0} ${22*k|0}l${12*k|0} ${16*k|0}l${-5*k|0} ${20*k|0}`,'#2c2950',3.4*k)}
  /* the rug lies under the hand, its fringe hangs towards me */
  const x0=tall?-20:w*.332,x1=tall?w+20:w*.698,y0=(tall?150:52)*k,rug=(a,b,c,o)=>P([[x0+a,b],[x1-a,b],[x1+18*k-a,h+30],[x0-18*k+a,h+30]],c,o);
  s+=rug(0,y0,'#a22f3e',5*k)+rug(16*k,y0+15*k,'#c9485a',0)+rug(28*k,y0+27*k,'#8a2638',0);for(let x=x0+30*k;x<x1-20*k;x+=(tall?40:46)*k)s+=P([[x,y0+3*k],[x+9*k,y0+10*k],[x,y0+17*k],[x-9*k,y0+10*k]].map(q=>[q[0]+4*k,q[1]-2*k]),GOLD,0);for(let x=x0+60*k;x<x1-50*k;x+=108*k)s+=G(x+20*k,y0+88*k,0,P([[0,-30],[34,0],[0,30],[-34,0]],'#a93848',0)+P([[0,-16],[18,0],[0,16],[-18,0]],'#e8a04a',0),k);
  if(!tall){s+=G(w*.21,30*k,0,`<circle r="${330*k}" fill="${glow('#ffb347',46)}"/>`,1,.3)+G(w*.72,30*k,0,`<circle r="${280*k}" fill="${glow('#ffb347',40)}"/>`,1,.3)+G(w*.331,46*k,0,Q.shrooms(.9),k)+G(w*.705,40*k,0,cand(3),k*1.1)+G(w*.228,30*k,0,Q.lantern(1.25),k)+G(w*.86,30*k,0,Q.rubble(.8),k)+[[.327,226],[.716,214],[.725,222]].map(q=>G(w*q[0],q[1]*k,0,E(0,0,13,8,'#d9941f',3)+E(0,-4,13,8,GOLD,3),k)).join('')}
  return s}
/* candles */
const cand=n=>[...Array(n)].map((_,i)=>{const x=(i-(n-1)/2)*20,hh=[26,40,18][i%3];return `<circle cx="${x}" cy="${-hh-10}" r="34" fill="${glow('#ffb347',55)}"/>`+R(x-8,-hh,16,hh+4,'#f3e6cc',3.2,3)+G(x,-hh-1,0,B([[0,2],[-5,-4],[0,-17,1],[5,-4]],'#ffb32c',2.4)+E(0,-3,2,3.4,'#fff6d0',0))}).join('');
const ledge=(w,h,up)=>draw('ledge-'+w+'x'+h,w,h,{},()=>G(0,up||0,0,shelf(w,h-(up||0))));
/* ===== the dungeon is stone: what one sees of the edge of a tile that ends in the dark ===== */
const slab=wood=>draw('slab-'+(wood?1:0),400,64,{},()=>{const r=rng(9),c=wood?'#7a4f36':'#5a5480';let s=D('M2 0H398V40Q392 58 372 54L330 60L282 52L236 62L190 54L140 61L96 53L48 61L14 52Q2 48 2 36z',c,5)+`<rect x="4" y="0" width="392" height="11" fill="#1c1636" opacity=".55"/>`;for(let x=20;x<390;x+=44+r()*30)s+=L(`M${x|0} 12V${(26+r()*24)|0}`,'#2c2550',4);return s+L('M10 29H150M176 31H300M322 29H392','#2c2550',4)+L('M20 17H62M190 18H240M332 17H366',lite(c,.35),3.4)});
const fog=()=>draw('fog',440,240,{},()=>{const r=rng(5);let s='';for(let i=0;i<13;i++){const x=40+r()*360,y=60+r()*110,q=52+r()*36;s+=`<circle cx="${x|0}" cy="${y|0}" r="${q|0}" fill="${glow(i%4?'#1a1c46':'#5a6aa8',i%4?88:58)}"/>`}return s});
/* the chest of the great moment */
const chest=open=>draw('chest2-'+(open?1:0),240,220,{},()=>G(120,200,0,Q.chest(3.3,open)));
/* one line of rope with a nail, for the trophies */
const nail=()=>draw('nail',40,40,{},()=>E(20,20,11,11,STEEL,3.5)+E(17,16,3.4,3.4,'#ffffff',0));
root.HB2={key:wkey,pockets,big,fig,wears,item,pack,lips,shield,flask,bowl,ledge,slab,fog,chest,nail,HC};if(typeof module!=='undefined')module.exports=root.HB2;
})(typeof window!=='undefined'?window:globalThis);
