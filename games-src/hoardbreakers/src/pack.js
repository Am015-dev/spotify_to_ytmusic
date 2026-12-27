/* What lies at my edge of the table: the large hero with everything worn, the pack, the shield with my hearts, the bowl for the die. */
(function(root){'use strict';
const {B,E,G,GOLD,H,HC,INK,IT,L,LEA,P,R,STEEL,W,WOOD,draw,figure,glow,heart,hero,itemKey,kite,round}=HBART.pen;
/* ===== what a treasure is on a body ===== */
const HOLD={sword:()=>W.sword(112),kingsword:()=>W.sword(120,'#ffe9b0')+G(0,-14,0,E(0,3,7,7,'#e0405a')),
  whisper:()=>P([[-5,-12],[-7,-80],[4,-126],[8,-80],[6,-12]],'#a89ae8')+R(-15,-16,30,8,'#4a3f8a',3)+R(-4,-8,8,28,'#4a3f8a',3),
  hammer:()=>L('M0 34V-76',WOOD,7)+R(-34,-112,68,40,'#8f9ab5',5)+R(-41,-107,13,30,STEEL,3)+R(28,-107,13,30,STEEL,3),
  fang:()=>L('M0 34V-80',WOOD,6)+G(0,4,0,B([[-4,-96],[-34,-88],[-62,-58,1],[-34,-68],[-4,-74],[4,-74],[20,-76],[22,-94],[4,-98]],'#f3e6cc')+R(-9,-100,18,28,LEA,3)),
  staff:()=>W.staff('#ff8ad0')};
const PLACE={sword:'hand',kingsword:'hand',whisper:'hand',hammer:'hand',fang:'hand',staff:'hand',amulet:'neck',round:'arm',shield:'arm',gloves:'hands',bracers:'arms',boots:'feet',helm:'head',cloak:'back',armor:'chest'};
const wears=id=>PLACE[itemKey(id)]||'';
/* neck, head (middle of the brow, half width), feet (half distance), shoulders right and left */
const BODY={fighter:{n:[102,120],h:[101,50,35],f:20,s:[[138,120],[64,118]]},cleric:{n:[101,150],h:[99,84,32],f:20,s:[[136,138],[66,140]]},paladin:{n:[100,106],h:[101,40,33],f:15,s:[[130,106],[72,110]]},rogue:{n:[102,150],h:[101,86,34],f:23,s:[[124,152],[76,152]]},wizard:{n:[101,132],h:[100,72,30],f:20,s:[[122,128],[80,128]]},
  ferry:{n:[100,140],h:[100,58,38],f:20,s:[[140,120],[62,118]]},midwife:{n:[100,118],h:[100,44,34],f:26,s:[[126,108],[74,108]]},hunter:{n:[100,116],h:[100,42,36],f:15,s:[[124,106],[78,106]]},sweep:{n:[100,156],h:[101,76,34],f:17,s:[[122,150],[80,150]]},clock:{n:[100,112],h:[100,42,28],f:11,s:[[119,102],[82,102]]}};
function dress(items){const keys=(items||[]).map(i=>itemKey(i.id||i)).filter(k=>PLACE[k]);if(!keys.length)return null;const arm=keys.filter(k=>HOLD[k]).pop();
  return{hold:arm?HOLD[arm]:null,on:(id,r,l,p)=>{const b=BODY[id];let s='';const has=k=>keys.includes(k);if(p==='down')return s;
    if(has('armor'))s+=G(b.n[0],b.n[1]+18,0,IT.armor(),.62);
    if(has('boots'))s+=[-b.f,b.f].map(q=>G(100+q-3,206,0,B([[-14,-36,1],[14,-36,1],[12,-8],[26,1],[28,10,1],[-15,10,1],[-15,-8]],'#c98a4a')+R(-17,-41,34,11,'#fff3d8',4)+R(-16,7,46,6,'#5a3a28',2)+B([[-13,-14],[-30,-28],[-42,-24,1],[-32,-18],[-38,-10,1],[-26,-9],[-13,-4]],'#fffaf0'),.72)).join('');
    const cuff=(h,q)=>{const a=Math.atan2(h[1]-q[1],h[0]-q[0]),d=Math.hypot(h[0]-q[0],h[1]-q[1]);return[h[0]-Math.cos(a)*Math.min(20,d*.45),h[1]-Math.sin(a)*Math.min(20,d*.45),a*57.3+90]};
    if(has('bracers'))s+=[[r,b.s[0],'#4a8fe0'],[l,b.s[1],'#d8405a']].slice(0,/cleric|paladin/.test(id)?1:2).map(q=>{const c=cuff(q[0],q[1]);return G(c[0],c[1],c[2],R(-14,-12,28,24,STEEL,4)+L('M-13 -6H13M-13 7H13',GOLD,3)+E(0,0,4.5,4.5,q[2]))}).join('');
    if(has('gloves'))s+=[[r,b.s[0]],[l,b.s[1]]].slice(0,/cleric|paladin/.test(id)?1:2).map(q=>{const c=cuff(q[0],q[1]);return E(q[0][0],q[0][1],12.5,12.5,'#a3683c')+G(c[0],c[1],c[2],P([[-10,-9],[10,-9],[15,9],[-15,9]],'#a3683c')+R(-15,5,30,6,GOLD,2))}).join('');
    if(has('round'))s+=G(l[0]-2,l[1]+4,-6,round('#b02a36',GOLD),1.02);if(has('shield'))s+=G(l[0]-2,l[1]+4,-6,kite('#3f8f6a',GOLD),1.12);
    if(has('cloak'))s+=G(0,13,0,B([[b.n[0]-40,b.n[1]-8],[b.n[0]-20,b.n[1]-20],[b.n[0],b.n[1]-13],[b.n[0]+20,b.n[1]-20],[b.n[0]+40,b.n[1]-8],[b.n[0]+20,b.n[1]+4],[b.n[0],b.n[1]],[b.n[0]-20,b.n[1]+4]],'#7d5fc8')+E(b.n[0],b.n[1]-6,6,6,GOLD));
    if(has('amulet'))s+=L([[b.n[0]-22,b.n[1]-22],[b.n[0]-14,b.n[1]-4],[b.n[0],b.n[1]+6],[b.n[0]+14,b.n[1]-4],[b.n[0]+22,b.n[1]-22]],INK,6.5)+L([[b.n[0]-22,b.n[1]-22],[b.n[0]-14,b.n[1]-4],[b.n[0],b.n[1]+6],[b.n[0]+14,b.n[1]-4],[b.n[0]+22,b.n[1]-22]],GOLD,3.4)+E(b.n[0],b.n[1]+16,13,13,GOLD)+E(b.n[0],b.n[1]+16,7.6,7.6,'#e0405a')+E(b.n[0]-2.5,b.n[1]+13.5,2,2.4,'#ffd0d8');
    if(has('helm'))s+=B([[b.h[0]-b.h[2]-3,b.h[1]+8,1],[b.h[0]-b.h[2],b.h[1]-16],[b.h[0],b.h[1]-36],[b.h[0]+b.h[2],b.h[1]-16],[b.h[0]+b.h[2]+3,b.h[1]+8,1],[b.h[0],b.h[1]]],STEEL)+R(b.h[0]-b.h[2]-5,b.h[1]+1,b.h[2]*2+10,9,GOLD,4);
    return s}}}
/* the green face and the bubbles of the poisoned */
const green=(x,y)=>[[-46,20,7],[-58,-6,4.5],[50,-34,6],[58,-8,8],[44,18,4.5],[-40,-34,5]].map(q=>E(x+q[0],y+q[1],q[2],q[2],'#a6e05a')+E(x+q[0]-q[2]*.3,y+q[1]-q[2]*.35,q[2]*.26,q[2]*.3,'#f6ffd8')).join('');
const FRAME={fighter:[20,2,214,182],cleric:[14,18,190,169],paladin:[-2,-26,214,188],rogue:[8,28,222,164],wizard:[18,-18,210,188],ferry:[-4,10,222,182],midwife:[-6,4,218,186],hunter:[-8,-10,222,186],sweep:[-4,14,226,176],clock:[0,-4,212,186]};
const wkey=items=>(items||[]).map(i=>itemKey(i.id||i)).filter(k=>PLACE[k]).sort().join('.');
const big=(id,items,o)=>{o=o||{};const f=FRAME[id],full=o.full,p=o.pose||'stand',vb=full?[-2,f[1]-8,236,232-f[1]]:f;return draw(['big',id,wkey(items),p,full?1:0,o.poison?1:0].join('-'),vb[2]*2,vb[3]*2,{gear:dress(items),vb},()=>{const fig=(full?E(108,212,64,10,'rgba(10,6,26,.5)'):'')+(dress(items)&&(items||[]).some(i=>itemKey(i.id||i)==='cloak')?B([[70,104],[132,104],[150,160],[158,214],[128,206],[100,214],[70,206],[42,214],[52,160]],'#5a3f9a'):'')+H[id](p,100,210);
  return fig+(o.poison?green(100,f[1]+f[3]*.36):'')})};
const fig=(id,pose,items)=>{const k=wkey(items);return k?draw(['fig',id,k,pose].join('-'),200,240,{gear:dress(items)},()=>figure(200,240,pose,{rim:HC[id]},(x,y)=>H[id](pose,x,y))):hero(id,pose)};
/* ===== the pack: open towards me, a rolled blanket on top, three pockets in front ===== */
const HIDE='#a86a3e';
const stitch=(d)=>L(d,'#f0cf96',2.6,' stroke-dasharray="8 7"');
const pack=()=>draw('pack',300,300,{},()=>E(156,280,134,16,'rgba(10,6,26,.5)')
  +B([[40,96],[22,170],[28,262],[60,282],[240,282],[272,262],[278,170],[260,96],[150,80]],HIDE)+B([[46,112],[60,88],[150,76],[240,88],[254,112],[244,150],[150,164],[56,150]],'#3a2032')+B([[60,116],[150,98],[240,116],[234,140],[150,152],[66,140]],'#251426')
  +B([[42,104],[36,58],[56,34],[150,26],[244,34],[264,58],[258,104],[240,90],[150,78],[60,90]],'#8a5230')+stitch('M50 88Q46 54 64 46Q150 34 236 46Q254 54 250 88')
  +G(150,24,0,R(-112,-20,224,40,'#c9485a',20)+E(-104,0,14,20,'#a83648')+E(-104,0,6,9,'#e8909c')+L('M-70 -18V18M70 -18V18',LEA,8)+R(-78,-6,16,13,GOLD,3)+R(62,-6,16,13,GOLD,3)+L('M-52 -9Q0 -14 52 -9','#ffb8a8',4))+L('M22 150Q-6 200 24 250',LEA,9)+L('M278 150Q306 200 276 250',LEA,9));
const lips=()=>draw('lips',300,300,{},()=>B([[30,152],[150,166],[270,152],[272,200],[270,262],[240,282],[60,282],[30,262],[28,200]],'#b87848')+stitch('M42 166Q150 180 258 166')
  +R(136,150,28,46,LEA,6)+R(139,176,22,16,GOLD,3));
const pockets=()=>draw('pockets',300,300,{},()=>[[88,'#9a5c36'],[212,'#9a5c36']].map(q=>B([[q[0]-46,212],[q[0]+46,212],[q[0]+44,262],[q[0]+30,270],[q[0]-30,270],[q[0]-44,262]],q[1])+stitch(`M${q[0]-36} 222V254Q${q[0]} 266 ${q[0]+36} 254V222`)).join(''));
/* ===== the shield with my hearts cut into the wood; what is lost is a dark hollow ===== */
const notch=(x,y,on,k)=>G(x,y,0,on?`<circle r="24" fill="${glow('#ff6a5a',70)}"/>`+heart('#f0453f',1.02)+heart('#ff8a72',.42):heart('#3b2030',1.02).replace(/<ellipse[^>]*>/,'')+L('M-9 9Q0 17 9 9','#b9774a',2.4),k);
const shield=(hp,max,c)=>draw(['shield',hp,max,c].join('-'),260,300,{},()=>{const rows=max>8?[4,4,max-8]:max>6?[4,max-4]:[3,max-3],k=max>8?1.12:1.3,dy=max>8?46:56;let s=E(140,284,86,12,'rgba(10,6,26,.5)')+B([[16,40,1],[76,30],[130,14],[184,30],[244,40,1],[242,140],[208,226],[130,288,1],[52,226],[18,140]],STEEL)+B([[30,54,1],[80,45],[130,30],[180,45],[230,54,1],[228,138],[197,214],[130,268,1],[63,214],[32,138]],'#a3683c');
  s+=[74,116,160].map((x,i)=>L(`M${x+8} ${44+i*2}Q${x+2} 140 ${x+12} ${232-i*6}`,'#7a4a2c',2.6)).join('')+L('M44 66Q80 58 126 44','#dba06a',4)+[[30,56],[230,56],[130,24],[62,220],[198,220]].map(q=>E(q[0],q[1],6.5,6.5,GOLD)).join('')+R(48,60,164,38,c,8);
  let n=0;rows.forEach((q,r)=>{for(let i=0;i<q;i++){s+=notch(130+(i-(q-1)/2)*(max>8?43:47),(max>8?122:134)+r*dy,n<hp,k);n++}});return s});
/* ===== the bowl for the die: turned wood with carved signs ===== */
const bowl=()=>draw('bowl',220,150,{},()=>E(114,126,100,20,'rgba(10,6,26,.55)')+B([[8,54],[20,104],[62,136],[158,136],[200,104],[212,54]],'#8f5230')+E(110,54,102,36,'#c98a52')+E(110,58,86,27,'#3a1f2c')+E(110,68,70,16,'#5f3428')+[[34,84],[66,102],[110,109],[154,102],[186,84]].map((q,i)=>G(q[0],q[1],(i-2)*-12,i%2?P([[0,-9],[8,0],[0,9],[-8,0]],GOLD):L('M-9 7L0 -8L9 7M-4 2H4','#f0cf96',3.4))).join('')+L([[26,42],[60,28],[104,23]],'#f4c088',4));
/* one line of rope with a nail, for the trophies */
const nail=()=>draw('nail',40,40,{},()=>E(20,20,11,11,STEEL)+E(17,16,3.4,3.4,'#ffffff'));
Object.assign(HBART.pen,{BODY,FRAME});   /* the third box adds its heroes: hollow-crew.js */
Object.assign(HB2,{key:wkey,pockets,big,fig,wears,pack,lips,shield,bowl,nail});
})(window);
