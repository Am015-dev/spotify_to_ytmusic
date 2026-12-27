/* Pictures of the six web adventures of Duskholm: their places on the map, their things, the cards that ask, and the paper crowd of Ulrich. Same paper as dusk-cards.js. */
(function(root){'use strict';
const {B,E,ENC,FE,FOLK,G,GOLD,IT,INK,L,P,POWER,PW,Q,R,RIM,SC,THG,W,WOOD,b,brad,c,cavern,cloud,e,f,fig2,flame,folk,glow,hero,H,ladder,monAt,p,potion,put,spark,star,up,vilAt,X}=HBART.pen;
const team=(id,x,y,s)=>put(hero(id,'stand'),x,y,s),lamp=(x,y,r,col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${glow(col||'#ffd35a',80)}"/>`;
const wax=(x,y,h)=>p([[x-8,y],[x-8,y-h],[x+8,y-h],[x+8,y]],c.cream,f(x,y-h,x,y)+up(2))+flame(x,y-h,.6);
// the sword in two pieces and whole, the plate, the hymn book, the bottle for the sick one
const blade=(k)=>G(0,0,0,p([[-8,-64],[0,-78],[8,-64],[8,8],[-8,8]],c.white,f(0,-78,0,8)+up(3))+L('M0 -66V4',c.pale,3)+p([[-26,8],[26,8],[22,18],[-22,18]],c.gold,up(2.4))+p([[-6,18],[6,18],[6,48],[-6,48]],c.wine,up(2))+e(0,53,9,9,c.gold).replace('/>',up(2)+'/>'),k||1);
Object.assign(IT,{
 qblade:()=>`<circle cx="0" cy="-20" r="66" fill="${glow('#ffe08a',90)}"/>`+G(0,8,24,blade(1))+L('M-34 -4L6 -20',c.gold,5),
 qsigil:()=>p([[-40,-46],[40,-46],[40,6],[0,52],[-40,6]],c.pale,f(0,-46,0,52)+up(3.4))+p([[-30,-36],[30,-36],[30,2],[0,38],[-30,2]],c.white,up(1.4))+L('M0 -28V24M-20 -8H20',c.gold,8)+[[-34,-40],[34,-40]].map(z=>brad(z[0],z[1],3.6)).join(''),
 qpsalm:()=>G(0,0,-8,p([[-40,-48],[38,-48],[38,50],[-40,50]],c.wine,f(0,-48,0,50)+up(3.4))+p([[38,-42],[45,-38],[45,54],[38,50]],c.cream,up(1.6))+R(-32,-40,62,82,c.plumd,3)+L('M-10 18V-16L14 -22V12',c.gold,5)+e(-16,20,8,6,c.gold)+e(8,14,8,6,c.gold)+p([[4,42],[14,42],[14,68],[9,60],[4,68]],c.gold,up(1.4))),
 qvial:()=>G(0,4,0,`<circle cx="0" cy="10" r="58" fill="${glow('#9fd8f5',80)}"/>`+potion('#7fd0f0',1)+p([[-13,-2],[-3,-2],[-3,-12],[3,-12],[3,-2],[13,-2],[13,4],[3,4],[3,20],[-3,20],[-3,4],[-13,4]],c.white,up(.6)))
});
['qblade','qsigil','qpsalm','qvial'].forEach(k=>{THG[k]=()=>`<circle cx="80" cy="90" r="70" fill="${glow('#ffd35a',50)}"/>`+G(80,92,0,IT[k](),.86)});
THG.qrelic=()=>`<circle cx="80" cy="88" r="78" fill="${glow('#c9a0ff',90)}"/>`+G(80,92,0,IT.qskull(),.94)+[[26,44],[132,36],[140,92]].map(z=>G(z[0],z[1],8,e(0,0,7,5,c.lilac)+L('M6 0V-24L17 -19',c.lilac,4))).join('');
THG.qwane=()=>G(80,92,-8,R(-34,-50,68,100,c.cream,7)+R(-26,-42,52,84,c.wine,5)+L('M-13 -16L13 16M13 -16L-13 16',c.cream,8));   // a card the fever has turned down
const man=(x,y,k,col,r)=>G(x,y,r||0,p([[-18,0],[-12,-44],[12,-44],[18,0]],col,up(2))+e(0,-56,12,13,c.cream).replace('/>',up(2)+'/>')+L('M-14 -34L-30 -22M14 -34L30 -22',col,7),k);
// the paper crowd: one cut, many people
FOLK.crowd=(q,x,y)=>R(18,y-8,164,8,WOOD,2)+man(56,y-30,.96,c.teal)+man(146,y-30,.96,c.violet)+man(100,y-36,1.1,c.wine)+man(34,y-4,1.1,c.orange)+man(78,y-4,1.16,c.blue)+man(124,y-4,1.16,c.pine)+man(168,y-4,1.1,c.gold)+[34,78,124,168].map(z=>L(`M${z-5} ${y-68}h0M${z+5} ${y-68}h0`,INK,4)).join('');
RIM.crowd=c.cream;
PW['w-crowd']=[()=>'',()=>[[150,150,.7,c.teal],[186,146,.7,c.violet],[222,146,.7,c.orange],[258,150,.7,c.wine],[166,190,.95,c.blue],[212,192,.98,c.gold],[262,190,.95,c.pine]].map(z=>man(z[0],z[1],z[2],z[3])).join('')+L('M118 104Q150 60 196 74','#f3e6cc',5,' stroke-dasharray="3 11"')+spark(214,64,16,'#ffe08a')+spark(262,82,11,'#ffe08a'),'strike',74,.82]; POWER['w-crowd']='w-crowd';
const hf=(k,q,x,y,s,m)=>fig2(H[k](q,100,210),x,y,s,m);
ENC.qsick=['#4a3f6a',()=>hf('clock','hurt',150,196,.92)+[[132,92],[150,96]].map(z=>e(z[0]+34,z[1]+30,5,5,c.red)).join('')+[[52,60],[240,48],[262,120]].map(z=>cloud(z[0],z[1],.5,'#c9c4e0')).join('')];
ENC.qvialto=['#3f5f7a',()=>lamp(150,110,120,'#9fd8f5')+G(150,112,0,IT.qvial(),1.05)+[[62,150,20],[238,150,-20]].map(z=>G(z[0],z[1],z[2],p([[-20,30],[-16,-14],[16,-14],[20,30]],c.skin,up(2)))).join('')];
ENC.qpath=['#4a4a6a',()=>[[82,6,c.slate],[218,3,c.iron]].map(z=>[...Array(z[1])].map((_,i)=>R(z[0]-42,130-i*11,84,40,i%2?c.grey:z[2],4)).join('')).join('')+L('M82 40V22M218 74V22M82 22H218',c.gold,6)+star(150,22,14,'#ffe08a')];
ENC.qwane=['#6a3f4a',()=>[[90,-14],[150,0],[210,14]].map((z,i)=>G(z[0],110,z[1],R(-32,-46,64,92,i===1?c.night:c.cream,6)+(i===1?L('M-14 -16L14 16M14 -16L-14 16',c.red,7):L('M-18 -18H18M-18 0H18M-18 18H6',c.kraft,5)))).join('')+[[48,40],[256,44]].map(z=>flame(z[0],z[1]+20,.9)).join('')];
Object.assign(SC,{
  guards:()=>cavern('#4a4f6a','#6a7088',77,[0,1,2,3,4].map(i=>p([[60+i*20,14-i*22],[150,14-i*22],[150,-8-i*22],[60+i*20,-8-i*22]],[c.iron,c.slate][i%2],up(2))).join('')+[-150,-126,-102,-78].map(x=>R(x,-150,7,168,c.iron)).join('')+R(-156,-120,92,8,c.iron)+monAt('zombie',0,-104,24,.52)+monAt('zombie',1,-54,18,.5)+monAt('zombie',2,-8,26,.52)+team('fighter',64,24,.54)+team('cleric',112,-24,.42),[110,-110,150,'#fff0b0',60]),
  sword:()=>cavern('#4f4a72','#706c90',78,p([[-90,14],[-74,-28],[74,-28],[90,14]],c.slate,f(0,-28,0,14)+up(3))+p([[-70,-28],[-60,-44],[60,-44],[70,-28]],c.iron,up(2))+lamp(0,-104,100,'#ffe08a')+G(0,-96,0,blade(1),1.05)+vilAt('kasper',-128,18,.52)+team('fighter',124,22,.54)+wax(-70,16,24)+wax(74,16,24),[0,-100,170,'#ffe08a',60]),
  curse:()=>cavern('#4a5a4f','#6f7f6c',79,lamp(96,-128,90,'#f8da86')+e(96,-128,30,30,c.butter)+vilAt('forester',-60,20,.72)+(H.midwife?team('midwife',66,24,.58):'')+G(130,14,30,IT.qknife(),.36)+[[-140,16],[-116,22],[10,24]].map(z=>e(z[0],z[1],12,4,c.cream)).join(''),[60,-90,170,'#f8da86',46]),
  tunnel:()=>cavern('#3f4a6a','#6a7290',80,R(-12,-170,24,190,c.bark,3)+[-150,-110,-70,-30].map((y,i)=>R(-16+i%2*4,y,30,8,c.wood,2)).join('')+team('paladin',-96,22,.58)+team('clock',100,22,.56)+wax(-146,18,26)+wax(150,18,26)+G(-44,-40,0,IT.qvial(),.34)+L('M-30 -70l16 8l-16 8M30 -70l-16 8l16 8',c.gold,5),[0,-70,170,'#ffcf7a',50]),
  relic:()=>cavern('#3f3a6a','#6a6496',81,`<ellipse cx="0" cy="4" rx="130" ry="22" fill="none" stroke="${c.lilac}" stroke-width="6"/>`+vilAt('host',0,-14,.62)+lamp(0,-6,60,'#c9a0ff')+G(0,2,0,IT.qskull(),.46)+monAt('wraith',0,-130,16,.46)+team('paladin',122,24,.54),[0,-70,170,'#c8b0ff',50]),
  roof:()=>cavern('#46506a','#707a92',82,p([[-170,16],[-120,-60],[120,-60],[170,16]],c.wine,f(0,-60,0,16)+up(3))+[-90,-30,30,90].map(x=>L(`M${x} -56V10`,c.plumd,3)).join('')+monAt('gargoyle',0,-96,-54,.56)+monAt('gargoyle',1,0,-62,.6)+monAt('gargoyle',2,96,-54,.56)+team('rogue',0,28,.5),[0,-110,170,'#d9e0ff',44])
});
})(window);
