/* Pictures of the third box, the Hollow Range: its 80 powers, 27 encounters, 28 treasures, where its monsters live, the things on its tiles, what the rules ask, its nine places and its map. Same paper; the light down here is mushroom green and lamp gold. */
(function(root){'use strict';
const {ENC,FE,G,GOLD,H,HC,IT,INK,L,LAIR,NIGHT,P,POWER,PW,Q,R,SC,STEEL,TH,THG,TK,TORN,V,W,WOOD,X,b,bat,bolt,brad,c,cavern,cloud,dart,draw,drop,e,eyesDark,f,fig2,flame,folk,glow,hand,heart,hero,monAt,p,potion,put,rays,rng,spark,star,up,vilAt}=HBART.pen;
const Fh=(id,q,x,y,k,m)=>fig2(H[id](q,100,210),x,y,k,m),M=(id,q,v,x,y,k,m)=>fig2(X[id](q,100,210,v),x,y,k,m===undefined?1:m),B2=(id,q,x,y,k,m)=>fig2(V[id](q,100,210),x,y,k,m===undefined?1:m),A2=(id,q,x,y,k)=>fig2(HBART.pen.FOLK[id](q,100,210),x,y,k);
const lamp=(x,y,r,col,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${glow(col||'#ffd35a',o||90)}"/>`,way=(d,h,col)=>L(d,col||GOLD,8)+L(h,col||GOLD,7),dash=(d,col)=>L(d,col||'#f3e6cc',7,' stroke-dasharray="16 12"'),wind=(L0,col)=>L0.map(z=>L(`M${z[0]} ${z[1]}H${z[2]}`,col||'#f3e6cc',z[3]||7)).join(''),disc=(x,y,a,d,col,h)=>e(x,y,a,d===undefined?a:d,col).replace('/>',up(h||2.4)+'/>'),ringO=(x,y,r,col,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w||6}"/>`;
const crack=(x,y,k,r)=>G(x,y,r||0,p([[-60,4],[-34,-10],[-18,2],[4,-16],[22,0],[44,-12],[62,2],[40,12],[20,8],[2,20],[-16,10],[-38,16]],INK,up(0))+p([[-48,4],[-32,-4],[-18,6],[4,-9],[22,5],[44,-5],[52,2],[38,7],[20,4],[2,13],[-16,6],[-36,10]],'#e0523a',up(0))+p([[-34,4],[-18,6],[4,-4],[22,4],[38,1],[18,3],[2,7],[-16,6]],c.butter,up(0)),k),
  shr=(x,y,k,col)=>G(x,y,0,Q.mush(1.4,col||c.teal),k),stal=(x,y,h,w,col)=>p([[x-w,y],[x+w,y],[x+w*.2,y+h]],col||c.iron,f(x,y,x,y+h)+up(3)),stone=(x,y,k,r)=>G(x,y,r||0,p([[-28,10],[-32,-10],[-12,-26],[14,-24],[32,-6],[26,14],[0,22]],c.iron,f(0,-26,0,20)+up(3))+p([[-24,-8],[-10,-20],[10,-18],[-4,-10]],c.slate,up(1)),k),rail=(x,y,w)=>R(x,y,w,7,c.slate)+R(x,y+16,w,7,c.slate);
const lampOut=(x,y,k)=>G(x,y,0,p([[-16,-30],[16,-30],[13,22],[-13,22]],c.plumd,up(2))+p([[-20,-30],[0,-48],[20,-30]],c.iron,up(2))+R(-19,20,38,9,c.iron,2)+L([[0,-48],[6,-64],[-4,-78],[8,-92]],c.pale,5),k);
/* ---- the powers: scenes of the first two boxes with a new hero in them, and those that are only theirs */
Object.assign(PW,{
 hcat:[()=>lamp(212,130,110,'#a18bc6',70),()=>A2('cat','stand',212,192,.86),'stand',84,.84],
 hsow:[()=>[[150,176],[128,184],[272,180]].map(z=>cloud(z[0],z[1],.4,'#d9c9b8')).join(''),()=>A2('boar','strike',212,192,.86),'strike',80,.8],
 hdark:[()=>R(-10,-10,320,220,'#1a1638').replace('/>',' opacity=".5"/>'),()=>lampOut(180,150,1)+eyesDark(248,92,1.7,'#ffd35a')+eyesDark(270,150,1,'#8fe05a'),'stand',84,.84],
 hglow:[()=>lamp(222,110,104,'#c87af0',90),()=>M('troll','hurt',0,224,192,.8)+[[180,52],[262,60],[196,140],[258,128]].map(z=>spark(z[0],z[1],12,'#e6b8ff')).join(''),'strike',82,.82],
 hpowder:[()=>lamp(226,110,100,'#c87af0',80),()=>M('grubchief','hurt',1,230,192,.78)+cloud(172,112,.5,'#b88ae0')+cloud(208,72,.4,'#d0a8f0')+cloud(250,130,.36,'#b88ae0'),'strike',78,.82],
 hbow2:[()=>dash('M130 96Q190 40 262 104'),()=>M('bowman','hurt',0,258,192,.66)+dart(214,66,20,.8),'strike',84,.86],
 hrain:[()=>'',()=>M('cutter','hurt',0,196,194,.56)+M('swarm','hurt',1,254,194,.62)+[[176,40],[208,64],[236,34],[268,62],[222,100]].map(z=>dart(z[0],z[1],62,.8)).join(''),'strike',76,.84],
 heye:[()=>rays(232,92,30,120,16,'#dff6ff',.3),()=>ringO(232,92,40,'#dff6ff',5)+M('cutter','hurt',2,232,190,.72)+dart(186,84,6,1),'strike',80,.86],
 hall:[()=>'',()=>[[164,46,-30],[214,40,-8],[262,60,16],[276,112,40],[190,96,0],[238,150,30]].map(z=>dart(z[0],z[1],z[2],.85)).join('')+M('runner','hurt',0,246,194,.5),'strike',92,.9],
 hclose:[()=>star(196,104,60,'#ffb32c'),()=>M('fencer','hurt',1,222,192,.8),'strike',104,.9],
 hhail:[()=>[[30,0,60],[90,-10,80],[210,-8,70],[270,4,60]].map(z=>cloud(z[0],z[1]+30,.7,'#b4c1d8')).join(''),()=>[[176,82],[204,110],[236,76],[262,120],[226,146],[188,152],[272,88]].map((z,i)=>disc(z[0],z[1],8+i%3*2,8+i%3*2,'#eaf6ff',2.4)).join('')+M('cutter','hurt',1,232,196,.52),'stand',86,.86],
 hwait:[()=>lamp(94,90,90,'#8fe0b0',60),()=>shr(196,184,1.5,c.teal)+shr(244,190,1.9,c.moss)+shr(278,186,1.1,c.rose)+eyesDark(222,60,1.4,'#ffd35a'),'stand',92,.86],
 hhum:[()=>[40,64,88].map((r,i)=>ringO(96,80,r,'#bfeee6',5-i)).join(''),()=>[[200,70],[236,48],[262,88],[214,116]].map(z=>G(z[0],z[1],0,L('M0 0V-32L16 -26V-6',c.cream,5)+disc(-5,1,7,5,c.cream,2)+disc(11,-5,7,5,c.cream,2))).join(''),'stand',96,.9],
 hsick:[()=>'',()=>M('cutter','hurt',0,206,192,.62)+M('bowman','hurt',1,262,194,.62)+drop(82,30,.8,'#c74636')+L('M112 126Q190 60 276 118','#f0f4ff',10),'strike',92,.86],
 hthrow:[()=>dash('M112 86Q190 -20 262 70'),()=>G(250,70,40,W.sledge(),.7)+M('fencer','hurt',0,254,194,.62),'strike',84,.88],
 hbear:[()=>'',()=>M('grubchief','hurt',0,186,190,.74)+[[230,60],[250,92],[226,120]].map(z=>star(z[0],z[1],16,'#ffe08a')).join(''),'strike',118,.94],
 hmore:[()=>way('M176 40Q250 40 250 96','M232 82l18 16l16 -18'),()=>M('cutter','down',0,176,194,.62)+M('cutter','stand',1,258,194,.66),'strike',82,.86],
 hbalm:[()=>'',()=>G(224,130,0,p([[-34,-20],[34,-20],[30,46],[-30,46]],c.moss,f(0,-20,0,46)+up(3))+p([[-40,-34],[40,-34],[40,-18],[-40,-18]],c.wood,up(3))+b([[-10,2],[0,-10],[12,0],[16,18],[8,30],[-10,28],[-16,14]],c.cream,up(1.4)))+[[180,60],[270,64]].map(z=>spark(z[0],z[1],14,'#d8f0a8')).join(''),'stand',86,.88],
 hknee:[()=>rays(78,150,20,90,12,'#ff8a5a',.5),()=>[[0,c.blue],[1,c.wine],[2,c.pine]].map((z,i)=>G(196+i*42,96+(i%2)*14,-12+i*12,R(-24,-36,48,72,c.cream,4)+R(-18,-30,36,60,z[1],3)+eyesDark(0,0,.8,'#ffd35a'))).join(''),'stand',84,.86],
 hcatch:[()=>dash('M130 90Q196 -10 262 84'),()=>G(236,66,40,M('cutter','hurt',0,0,56,.62))+[[196,180],[270,184]].map(z=>cloud(z[0],z[1],.3,'#d9c9b8')).join(''),'strike',88,.9],
 hno:[()=>star(150,100,120,'#7a3a2a'),()=>[[214,60],[246,104],[208,140]].map((z,i)=>G(z[0],z[1],i*30,L('M-20 -20L20 20M20 -20L-20 20',[c.moss,c.lilac,c.pale][i],9,up(2)))).join(''),'stand',110,.94],
 hladle:[()=>'',()=>M('swarm','hurt',0,222,192,.76)+star(204,110,34,'#ffb32c')+star(204,110,16,'#fffaf0'),'strike',92,.9],
 hstory:[()=>'',()=>[[186,-10,c.sand],[240,8,c.cream]].map(z=>G(z[0],108,z[1],R(-32,-40,64,76,z[2],3)+L('M-20 24V-6H4V-26M4 -6H20V12',c.wood,6)+disc(20,14,5,5,c.red,1))).join(''),'stand',84,.88],
 hluck:[()=>rays(226,100,30,140,14,'#ffd35a',.4),()=>G(226,100,12,p([...Array(6)].map((_,i)=>{const a=i*Math.PI/3;return[Math.sin(a)*48,-Math.cos(a)*48]}),c.red,up(4))+p([[0,-30],[28,18],[-28,18]],c.rose,up(2))+star(0,2,14,'#fff6d0')),'stand',84,.88],
 hfollow:[()=>wind([[132,60,196],[140,96,210],[132,132,196]]),()=>M('bowman','hurt',2,236,194,.7)+[[214,48],[244,38],[272,56]].map(z=>heart2(z[0],z[1])).join(''),'strike',88,.9],
 hhere:[()=>[[286,60],[290,130],[170,30]].map(z=>dash(`M${z[0]} ${z[1]}L150 120`,'#ffd35a')).join(''),()=>M('cutter','stand',0,198,194,.54)+M('bowman','stand',1,238,184,.54)+M('runner','stand',2,274,196,.5),'stand',96,.92],
 hbarrel:[()=>'',()=>G(196,190,0,Q.barrel(3))+Fh('juggler','stand',258,190,.62),'stand',84,.84],
 hcounter:[()=>'',()=>M('grubchief','strike',2,222,192,.8)+star(158,96,30,'#ffe08a')+star(158,96,14,'#fffaf0'),'stand',84,.9],
 hale:[()=>lamp(220,110,100,'#ffb347',70),()=>G(230,186,0,Q.barrel(2.2))+G(196,150,0,p([[-20,-26],[20,-26],[18,24],[-18,24]],c.wood,up(3))+b([[-24,-24,1],[-18,-40],[0,-46],[18,-40],[24,-24,1]],c.white,up(2.4))+L([[20,-14],[36,-8],[32,14],[18,16]],c.wood,7)),'stand',84,.88],
 hsteam:[()=>[[60,40],[96,18],[132,44]].map(z=>cloud(z[0],z[1],.5,'#f0e8f8')).join(''),()=>wind([[186,70,270],[176,104,284],[186,138,266]]),'strike',100,.92],
 hclub:[()=>'',()=>M('cutter','hurt',2,190,192,.7)+Fh('pedlar','strike',258,192,.7,1),'strike',92,.86],
 hgaze:[()=>[24,44,64,84].map((r,i)=>ringO(214,96,r,i%2?'#ff8ad0':'#7fe0d0',7)).join(''),()=>M('halfspider','hurt',0,220,194,.72),'stand',78,.86],
 hbird:[()=>'',()=>bat(236,52,1.2)+M('grubchief','stand',0,226,194,.72)+way('M112 110H172','M158 96l16 14l-16 14'),'stand',74,.84],
 hhold:[()=>'',()=>Fh('smith','stand',260,192,.72,1)+M('fencer','hurt',2,186,192,.72)+star(170,110,22,'#ffb32c'),'strike',92,.86],
 hback:[()=>R(-10,-10,320,220,'#1a1638').replace('/>',' opacity=".34"/>'),()=>M('troll','stand',1,222,194,.78,0)+star(168,122,20,'#ffb32c'),'strike',104,.84],
 hdanceall:[()=>[0,1,2].map(i=>L(`M150 ${30+i*24}Q200 ${10+i*24} 280 ${34+i*24}`,['#ff8ad0','#ffd35a','#7fe0d0'][i],6)).join(''),()=>M('cutter','hurt',0,190,192,.6)+M('cutter','hurt',1,232,196,.6,0)+M('bowman','hurt',2,274,192,.56),'stand',84,.88],
 hleave:[()=>lamp(240,90,110,'#dff6ff',70),()=>p([[204,176],[204,70],[224,40],[256,40],[276,70],[276,176]],'#dff6ff',up(2))+Fh('goatherd','strike',178,192,.62),'strike',112,.8],
 hwheel:[()=>dash('M40 150Q150 -60 262 150'),()=>[[214,58,120],[250,120,200]].map(z=>G(z[0],z[1],z[2],Fh('juggler','strike',0,40,.4))).join(''),'strike',92,.8],
 hsnip:[()=>'',()=>G(224,150,0,p([[-50,18],[50,18],[42,34],[-42,34]],c.iron,up(3))+[-30,-10,10,30].map(a=>p([[a-7,18],[a+7,18],[a,-24]],STEEL,up(2))).join(''))+L('M150 96L262 96',c.sand,4)+star(206,96,18,'#fff6d0'),'stand',88,.88],
 hsmall:[()=>'',()=>G(214,190,0,p([[-60,0],[-60,-90],[60,-90],[60,0]],WOOD,up(3))+p([[-48,0],[-48,-78],[48,-78],[48,0]],INK,up(0))+eyesDark(0,-40,1.6,'#ffd35a')+[-24,0,24].map(a=>R(a-3,-78,6,78,WOOD)).join('')),'hurt',84,.6],
 hknives:[()=>'',()=>[[160,60,80],[196,84,86],[232,58,78],[262,96,92],[204,128,88]].map(z=>G(z[0],z[1],z[2],W.dagger(),.9)).join(''),'strike',82,.9],
 hthin:[()=>L('M96 104L286 78','#ffffff',4),()=>M('grubchief','hurt',2,250,194,.66)+star(224,86,18,'#ffe08a'),'strike',96,.9],
 hoffer:[()=>'',()=>[0,1,2].map(i=>M('cutter','hurt',i,176+i*42,194-(i%2)*8,.56)).join('')+G(224,44,-6,R(-52,-22,104,40,c.butter,3)+[-30,0,30].map(a=>disc(a,-2,10,10,c.red,2)).join('')),'strike',84,.88],
 hanvil:[()=>dash('M120 80Q180 -10 236 60'),()=>G(240,86,16,p([[-52,-22],[44,-22],[60,-10],[24,2],[20,16],[34,28],[-34,28],[-20,16],[-22,2],[-52,-6]],c.iron,f(0,-22,0,28)+up(4)))+M('runner','hurt',1,236,196,.6),'strike',84,.86],
 hbow3:[()=>'',()=>Fh('grinder','stand',250,190,.72,1)+way('M126 170H190','M178 156l16 14l-16 14'),'strike',92,.88],
 hdebt:[()=>'',()=>M('conjurer','hurt',0,240,192,.78)+G(172,84,-8,R(-28,-38,56,72,c.cream,3)+[-22,-8,6].map(a=>L(`M-18 ${a}H18`,c.wood,4)).join('')+disc(12,24,8,8,c.red,2)),'stand',80,.88],
 hclosed:[()=>'',()=>M('bowman','hurt',1,254,194,.68)+G(192,90,6,L('M-20 -46L0 -70L20 -46',c.sand,4)+R(-46,-46,92,56,c.wine,4)+L('M-26 -30L26 -4M26 -30L-26 -4',c.cream,8)),'stand',80,.88],
 hcoat:[()=>rays(150,100,60,190,18,'#ff8ad0',.25)+rays(150,100,40,150,18,'#7fe0d0',.25),()=>p([[196,186],[214,60],[246,50],[272,64],[286,186],[262,176],[242,190],[220,176]],c.violet,TORN+f(242,56,242,186)+up(3))+[[226,96,c.red],[250,120,c.gold],[230,146,c.teal],[262,154,c.rose]].map(z=>p([[z[0]-11,z[1]-9],[z[0]+11,z[1]-11],[z[0]+10,z[1]+10],[z[0]-10,z[1]+9]],z[2],up(1.4))).join(''),'stand',88,.7],
 htwoone:[()=>'',()=>[[196,96],[246,112]].map(z=>G(z[0],z[1],0,potion('#c74636',.8))).join('')+L('M212 164H232',GOLD,8),'stand',84,.9],
 hred:[()=>lamp(210,100,90,'#ff6a5a',80),()=>G(212,150,20,`<g transform="scale(1.1)">${hand('#a83648',1)}</g>`)+[[166,60],[250,50]].map(z=>drop(z[0],z[1],.8,'#e0523a')).join(''),'strike',82,.88],
 hlong:[()=>'',()=>G(196,170,46,W.sword(170,'#cfd8f0'),1)+M('troll','hurt',2,256,194,.56),'strike',82,.9],
 hsabre:[()=>disc(236,50,28,28,c.butter,3),()=>L([[150,150],[210,130],[262,80]],'#e8eeff',11,up(3))+M('hummer','hurt',0,256,196,.54),'strike',90,.9],
 hwarm:[()=>lamp(200,110,90,'#ff6a5a',84),()=>G(196,130,50,W.dagger(),1.7)+heart2(246,64,1.6)+M('cutter','hurt',1,262,194,.44),'stand',84,.9],
 hover:[()=>dash('M112 76L256 100'),()=>M('fencer','hurt',1,256,192,.7)+drop(182,64,.9,'#e0523a')+drop(210,96,.7,'#e0523a'),'strike',84,.88],
 hout:[()=>R(-10,-10,320,220,'#14102e').replace('/>',' opacity=".55"/>'),()=>lampOut(236,140,1.1)+L('M130 150L226 62','#f0f4ff',9),'strike',92,.9],
 htwoblades:[()=>'',()=>G(200,140,30,W.sword(110,'#cfd8f0'),1)+G(244,140,-30,W.sword(110,'#f0c8d0'),1)+star(222,64,26,'#ffe08a'),'strike',88,.88],
 hbats:[()=>disc(150,20,46,46,c.butter,3),()=>[[190,60,1.2],[238,40,1.5],[270,92,1],[206,110,.9]].map(z=>bat(z[0],z[1],z[2])).join('')+M('cutter','stand',0,206,196,.44)+M('bowman','stand',1,256,196,.44),'strike',96,.76],
 hsaw:[()=>'',()=>Fh('grinder','strike',220,192,.76)+cloud(92,40,.42,'#e9eef8')+[[118,66,7],[130,84,5]].map(z=>disc(z[0],z[1],z[2],z[2],'#e9eef8',2)).join('')+G(92,40,20,W.knife(),.3),'stand',82,.84],
 hnotso:[()=>'',()=>M('grubchief','strike',1,226,192,.78)+L('M112 70L190 128','#f0f4ff',9)+star(154,98,26,'#ffe08a'),'strike',86,.88],
 hcrackit:[()=>'',()=>M('halfspider','hurt',2,226,194,.76)+L([[196,70],[214,92],[204,112],[224,136]],INK,6)+star(196,82,20,'#ffb32c'),'strike',88,.9],
 hlarge:[()=>[30,54,78].map((r,i)=>ringO(206,120,r,'#ffb32c',7-i*2)).join(''),()=>M('cutter','hurt',0,206,194,.6)+M('cutter','hurt',1,258,194,.52),'strike',88,.94],
 hnow:[()=>way('M120 60Q170 30 214 60','M196 44l20 16l-22 10'),()=>Fh('nightman','strike',226,190,.8)+M('swarm','hurt',2,280,196,.4),'stand',84,.84],
 hoffw:[()=>wind([[150,60,220],[158,96,232],[150,132,220]]),()=>G(262,96,50,M('bowman','hurt',0,0,66,.7)),'strike',88,.94],
 hbells:[()=>rays(150,40,30,220,20,'#ffd35a',.3),()=>[[176,-14],[226,8],[272,-6]].map((z,i)=>G(z[0],74+i%2*20,z[1],HBART.pen.bellP(0,0),.9)).join('')+M('cutter','hurt',2,224,196,.5),'strike',88,.9],
 hcome:[()=>wind([[0,70,60],[-6,104,54],[0,138,60]]),()=>M('troll','hurt',0,240,194,.7)+star(180,112,30,'#ffb32c'),'strike',116,.94],
 hdong:[()=>'',()=>G(200,100,-22,W.clapper(),1)+G(254,100,22,W.clapper(),1)+[[178,40],[276,44]].map(z=>spark(z[0],z[1],15,'#ffe08a')).join(''),'stand',84,.9],
 hon:[()=>lamp(230,100,110,'#dff6ff',50),()=>p([[190,180],[206,60],[262,60],[280,180]],INK,up(1))+[0,1,2].map(i=>L(`M${214+i*14} ${150-i*26}l14 -14l14 14`,GOLD,8)).join(''),'strike',88,.92],
 hbroken:[()=>'',()=>[[196,150,-20],[232,166,14],[264,146,40],[222,122,70]].map(z=>G(z[0],z[1],z[2],p([[-20,-8],[14,-12],[22,4],[-10,12]],c.iron,up(3)))).join('')+[[206,92],[250,84]].map(z=>L([[z[0],z[1]],[z[0]+8,z[1]-12],[z[0]-2,z[1]-20],[z[0]+10,z[1]-32]],STEEL,5)).join(''),'strike',86,.92]});
function heart2(x,y,k){return G(x,y,0,heart('#e0506a',k||.9))}
Object.assign(POWER,{'g-frost':'ice','g-star':'guard','g-lone':'charge','g-twin':'cleave','g-inspire':'shout','g-dance':'waltz','g-last':'forward','g-dark':'hdark','g-mark':'hglow','g-cat':'hcat',
 'h-sword':'hsick','h-bow':'hbow2','h-cluster':'hrain','h-head':'heye','h-volley':'hall','h-point':'hclose','h-hail':'hhail','h-heart':'focus','h-adder':'hwait','h-trance':'hhum',
 'b-axe':'hthrow','b-rampage':'hmore','b-recup':'lunch','b-hug':'hbear','b-cleave':'wide','b-charge':'charge','b-herbs':'hbalm','b-sense':'hknee','b-throw':'hcatch','b-stubborn':'hno',
 'm-axe':'hladle','m-shield':'guard','m-maps':'hstory','m-luck':'hluck','m-power':'hfollow','m-herd':'hhere','m-guard':'hbarrel','m-counter':'hcounter','m-ale':'hale','m-hurry':'hsteam',
 'p-mace':'hclub','p-gem':'hgaze','p-distract':'hbird','p-finish':'hhold','p-lone':'hback','p-charm':'hdanceall','p-escape':'hleave','p-tumble':'hwheel','p-disarm':'hsnip','p-hide':'hsmall',
 'v-daggers':'hknives','v-rapier':'hthin','v-flurry':'hoffer','v-hurl':'hanvil','v-lunge':'hbow3','v-order':'hdebt','v-dark':'hclosed','v-mark':'hpowder','v-cloak':'hcoat','v-items':'htwoone',
 's-claw':'hred','s-long':'hlong','s-saber':'hsabre','s-dagger':'hwarm','s-throw':'hover','s-blade':'hout','s-duel':'htwoblades','s-bat':'hbats','s-learn':'hsaw','s-parry':'hnotso',
 'u-crack':'hcrackit','u-whack':'hlarge','u-team':'hnow','u-force':'hoffw','u-storm':'hbells','u-charge':'hcome','u-double':'hdong','u-boar':'hsow','u-advance':'hon','u-smash':'hbroken'});
/* ---- where they live */
Object.assign(LAIR,{fencer:['#5a4a86',()=>stal(40,0,70,22)+stal(262,0,90,26,c.plum)],conjurer:['#7a3a6a',()=>G(252,186,0,flame(0,0,1.6))+G(44,186,0,flame(0,0,1.2))],halfspider:['#4a3f5a',()=>[[0,0,1],[300,0,-1]].map(z=>`<g transform="translate(${z[0]} 0) scale(${z[2]*1.4} 1.4)">`+[20,44,68,92].map(a=>L(`M0 0L${a} ${96-a}`,c.pale,1.6)).join('')+[30,54,78].map(r=>L(`M${r} 0Q${r*.72} ${r*.72} 0 ${r}`,c.pale,1.6)).join('')+'</g>').join('')],troll:['#5f7a5a',()=>stone(40,176,1.4)+shr(262,186,1.8,c.moss)],bowman:['#7a7a4a',()=>dart(46,60,30,.9)+dart(70,96,12,.8)],grubchief:['#6a5a4a',()=>G(256,186,0,Q.chest(1.1))+stone(36,182,1)],cutter:['#8a6a4a',()=>G(250,186,0,Q.bones(1.2))+stal(44,0,60,20)],runner:['#a8703a',()=>stone(256,178,1.4)+stone(40,184,1)],hummer:['#4a6f96',()=>[[44,70],[252,54],[266,130]].map(z=>G(z[0],z[1],0,L('M0 0V-26L14 -20V-4',c.pale,4)+disc(-4,1,6,4,c.pale,1)+disc(10,-3,6,4,c.pale,1))).join('')],swarm:['#6a3a56',()=>[[40,30,.5],[262,44,.6],[250,170,.5]].map(z=>G(z[0],z[1],0,disc(0,0,22,14,INK,1),z[2])).join('')],wellspirit:['#2f6a8a',()=>stal(50,0,80,20)+stal(250,0,60,18)+[[60,120],[246,100]].map(z=>drop(z[0],z[1],.7,'#9fe0f8')).join('')]});
Object.assign(NIGHT,{quietman:'#3a4058',broker:'#2f6a5a',matron:'#5a4286',thinker:'#6a4a7a',furnace:'#a8482a',gloom:'#2f2a5a',maid:'#8a3f6a',prison:'#2f7a90'});
/* ---- 27 encounters. No two alike; the picture says what the name says */
const pit=(x,y,w,h)=>e(x,y,w,h,c.iron)+e(x,y+2,w*.86,h*.8,INK);
Object.assign(ENC,{
 hmark:['#5a3f7a',()=>lamp(150,96,110,'#c87af0',60)+G(150,190,0,`<g transform="scale(1.5)">${hand('#9a90b4',1)}</g>`)+[0,45,90,135].map(a=>G(150,124,a,L('M-34 0H34',c.cream,3))).join('')+[14,26].map(r=>ringO(150,124,r,c.cream,3)).join('')],
 hring:['#7a5a4a',()=>Fh('goatherd','hurt',150,192,.7)+M('cutter','strike',0,86,192,.62,0)+M('cutter','strike',1,216,192,.62)+M('bowman','stand',2,40,194,.6,0)+M('bowman','stand',0,262,194,.6)],
 hshadow:['#2f3358',()=>[0,1,2,3].map(j=>[0,1,2,3,4,5].map(i=>R(-20+i*60+(j%2)*28,8+j*46,54,40,j%2?c.iron:c.slate,3)).join('')).join('')+p([[96,190],[90,70],[120,34],[176,30],[206,72],[202,190]],INK,TORN+up(1))+M('halfspider','strike',0,150,192,.86)],
 hastray:['#4f6a5a',()=>way('M150 176V110Q150 70 100 70H60','M78 52l-20 18l20 18')+way('M150 110Q150 60 210 60H244','M226 42l20 18l-20 18')+[[84,150],[96,164],[210,146],[224,160]].map(z=>e(z[0],z[1],8,5,c.sand)).join('')+L('M100 128H200',c.kraft,5)],
 hoverrun:['#6a3f3a',()=>['cutter','bowman','runner','swarm','cutter','grubchief'].map((k,i)=>M(k,i%2?'strike':'stand',i%3,[40,92,206,262,118,180][i],[150,140,142,150,188,190][i],.54,i<3?0:1)).join('')+eyesDark(150,50,1.4,'#ffd35a')],
 hburst:['#8a3a2a',()=>[60,150,240].map((x,i)=>p([[x-26,196],[x-14,110+i%2*20],[x+14,110+i%2*20],[x+26,196]],c.iron,f(x,110,x,196)+up(3))+G(x,116+i%2*20,0,flame(0,0,2.2+i%2*.5))).join('')+[[100,40],[196,30],[270,62]].map(z=>stone(z[0],z[1],.5,z[0])).join('')],
 hspatter:['#7a2f3a',()=>crack(150,176,1.8)+[[50,50],[90,96],[130,40],[170,86],[212,44],[250,92],[110,140],[196,130]].map((z,i)=>drop(z[0],z[1],.8+i%3*.2,'#e0523a')).join('')],
 hacid:['#4a7a3a',()=>[40,96,150,210,262].map((x,i)=>stal(x,-6,46+i%3*22,20,c.pine)+drop(x+3,70+i%3*30,.9,'#b8e04a')).join('')+b([[40,190,1],[70,164],[150,156],[230,164],[262,190,1]],'#8fd04a',up(2))+[[110,172],[180,170]].map(z=>disc(z[0],z[1],7,6,'#d8f07a',1)).join('')],
 hspore:['#6a7a3a',()=>shr(70,192,2.6,c.rose)+shr(150,194,3.6,c.moss)+shr(236,192,2.4,c.orange)+[[60,60],[110,40],[176,34],[236,60],[270,100],[30,104]].map((z,i)=>cloud(z[0],z[1],.34+i%2*.1,'#d8e0a0')).join('')],
 hbirds:['#4a3f5a',()=>[[70,50,1.6],[160,36,1.3],[240,64,1.7],[110,104,1.2],[206,122,1.4]].map(z=>G(z[0],z[1],0,p([[0,-4],[16,-16],[46,-20],[28,-4],[34,10],[12,8],[0,16],[-12,8],[-34,10],[-28,-4],[-46,-20],[-16,-16]],INK,f(0,-10,0,16)+up(3))+p([[-4,-2],[4,-2],[0,10]],c.gold,up(1)),z[2])).join('')],
 hquick:['#3a4a7a',()=>wind([[20,60,120,5],[10,96,130,7],[30,132,120,5]],'#dff6ff')+p([[130,110],[220,74],[290,90],[230,104],[280,130],[200,124]],INK,TORN+up(3))+eyesDark(212,98,1.1,'#ff8a5a')],
 hweb:['#4f4a72',()=>G(150,96,0,[0,30,60,90,120,150].map(a=>G(0,0,a,L('M-170 0H170',c.white,2))).join('')+[26,52,80,110].map(r=>p([...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return[Math.cos(a)*r,Math.sin(a)*r]}),'none',` stroke="${c.white}" stroke-width="2.4"`)).join(''))+Fh('juggler','hurt',150,176,.62)],
 hstale:['#6a6a4a',()=>[[60,60],[130,40],[210,56],[256,110],[70,130],[160,110]].map((z,i)=>cloud(z[0],z[1],.6,i%2?'#a8a07a':'#c0b88a')).join('')+lampOut(150,170,.9)],
 hcavein:['#7a6450',()=>stone(60,40,1.2)+stone(130,20,1.5,30)+stone(216,34,1.3,60)+stone(262,90,.9)+stone(96,110,.8,20)+Fh('founder','strike',160,194,.7)+[[80,70],[190,76]].map(z=>L(`M${z[0]} ${z[1]}v24`,c.sand,5)).join('')],
 hfisher:['#3a5a5a',()=>L('M40 -10Q60 40 170 40V110',c.sand,4)+L([[170,108],[170,140],[190,152],[206,136],[202,120]],STEEL,9,up(3))+eyesDark(66,90,1.8,'#8fe05a')+p([[196,124],[202,108],[212,124]],STEEL,up(2))+Fh('sweep','hurt',232,194,.6)],
 hdisguise:['#5a4f7a',()=>Fh('grinder','stand',96,194,.84)+Fh('grinder','stand',210,194,.84,1)+eyesDark(207,84,1.1,'#ff5a4a')+L('M150 30V180',c.gold,5,' stroke-dasharray="14 12"')],
 hcracks:['#4a4a5a',()=>crack(150,178,2.2)+G(150,150,0,Fh('goatherd','hurt',0,10,.62))+p([[70,184],[100,170],[140,176],[190,168],[236,184],[240,206],[60,206]],c.iron,up(3))],
 hpursuit:['#5a4a3a',()=>[0,1,2,3,4].map(i=>e(60+i*44,176-i*14,11,7,INK,-20)+e(70+i*44,160-i*14,11,7,INK,-20)).join('')+M('runner','strike',1,92,120,.7,0)+M('bowman','stand',0,250,110,.5)],
 hslide:['#7a6a5a',()=>p([[-10,60],[310,170],[310,210],[-10,210]],c.kraft,TORN+up(3))+stone(70,72,.7)+stone(150,104,.8)+stone(232,130,.7)+G(196,110,24,Fh('pedlar','hurt',0,6,.5))+way('M60 40L150 72','M128 54l24 18l-28 8')],
 hdevice:['#4a6a72',()=>G(150,104,0,p([...Array(40)].map((_,i)=>{const a=i*Math.PI/20,r=i%4<2?84:68;return[Math.sin(a)*r,-Math.cos(a)*r]}),c.iron,up(4))+disc(0,0,44,44,c.slate)+disc(0,0,26,26,'#ff8a5a',2)+`<circle cx="0" cy="0" r="60" fill="${glow('#ff8a5a',80)}"/>`)+bolt(40,60,.8,20)+bolt(262,70,.8,-20)],
 hvolley:['#6a5a7a',()=>G(56,170,-28,R(-6,-70,12,80,WOOD,3)+disc(0,-74,14,14,c.red,3))+[[130,50],[170,84],[134,118],[214,58],[230,110]].map(z=>dart(z[0]+30,z[1],0,1)).join('')+R(270,20,24,150,c.iron,3)],
 hforce:['#4a5a8a',()=>stone(80,150,1.8)+L('M66 138l14 -20l14 20M66 158l14 -20l14 20','#7ff0e0',6)+wind([[136,70,210],[140,104,230],[136,138,210]],'#7ff0e0')+way('M210 104H270','M254 88l18 16l-18 16','#7ff0e0')],
 hsnare:['#6a6a3a',()=>L('M150 -10V90',c.sand,7)+`<ellipse cx="150" cy="134" rx="58" ry="44" fill="none" stroke="${c.sand}" stroke-width="9" data-h="3"/>`+disc(150,92,11,11,c.kraft,3)+[[80,180],[214,184]].map(z=>shr(z[0],z[1],1.1,c.rose)).join('')],
 harrows:['#4a7a5a',()=>R(-10,20,60,150,c.iron,4)+[44,80,116,152].map(y=>e(50,y,8,7,INK)).join('')+[[110,44],[160,80],[120,116],[200,152]].map(z=>dart(z[0],z[1],0,.9)+drop(z[0]+56,z[1]+14,.4,'#b8e04a')).join('')],
 hshock:['#3a5a9a',()=>p([[126,190],[138,60],[150,20],[162,60],[174,190]],'#8fd0dc',f(150,20,150,190)+up(4))+[[90,80,30],[214,70,-30],[76,140,60],[232,140,-60]].map(z=>bolt(z[0],z[1],.9,z[2])).join('')],
 hpress:['#5a5a6a',()=>disc(150,104,82,82,c.iron,4)+disc(150,104,60,60,c.slate,2)+[0,60,120,180,240,300].map(a=>G(150,104,a,R(-7,-78,14,22,c.pale,2))).join('')+brad(150,104,12)+R(-10,184,320,20,c.bark)+way('M250 60H284','M270 46l16 14l-16 14')],
 hfault:['#8a3f2a',()=>crack(150,120,2.4,-12)+[[70,60],[226,56],[250,166],[60,170]].map(z=>stone(z[0],z[1],.6,z[0])).join('')+lamp(150,120,130,'#ff8a3c',50)],
 hstone:['#5a6070',()=>stone(150,130,2.6)+shr(70,184,1.2,c.teal)+shr(232,186,1,c.rose)+[[134,112],[168,112]].map(z=>L(`M${z[0]-9} ${z[1]}h18`,INK,5)).join('')+L('M138 140Q150 146 164 139',INK,5)],
 hparty:['#6a3a4a',()=>M('cutter','strike',0,84,192,.76)+M('runner','strike',1,214,192,.76)+eyesDark(40,44,1.2,'#ffd35a')+eyesDark(150,30,1.4,'#ff8a5a')+eyesDark(262,50,1.2,'#8fe05a')],
 /* what the rules of this box ask */
 hcgo:['#5a4a86',()=>M('fencer','stand',0,150,190,.76)+way('M100 120H40','M56 104l-18 16l18 16')+way('M200 120H260','M244 104l18 16l-18 16')],
 hpush:['#7a5a4a',()=>Fh('goatherd','hurt',176,192,.76)+wind([[20,70,96],[30,106,110],[20,142,96]])],
 hwall:['#5a5a6a',()=>[0,1,2,3].map(j=>[0,1,2].map(i=>R(-30+i*52+(j%2)*22,10+j*46,48,42,j%2?c.iron:c.slate,3)).join('')).join('')+way('M176 104H250','M234 88l18 16l-18 16')],
 hhold:['#6a5a4a',()=>[0,1,2,3].map(j=>R(-10+(j%2)*18,10+j*46,70,42,j%2?c.iron:c.slate,3)).join('')+Fh('founder','strike',146,194,.86,1)+star(232,70,20,GOLD)+star(262,100,14,GOLD)],
 hcrack:['#6a3f7a',()=>p([[90,196],[80,90],[110,30],[190,26],[222,90],[210,196]],INK,TORN+up(1))+lamp(150,110,100,'#c87af0',60)+B2('matron','stand',150,194,.8)],
 hfalls:['#5a6a8a',()=>Fh('grinder','stand',70,192,.62)+Fh('juggler','stand',150,192,.62)+Fh('founder','stand',230,192,.62)+disc(150,30,14,14,GOLD,3)],
 hglance:['#4f7a4a',()=>Fh('goatherd','strike',110,192,.84)+[[180,170],[206,160],[232,170],[258,158]].map(z=>e(z[0],z[1],10,6,c.sand)).join('')+eyesDark(240,70,1.4,'#ffd35a')],
 hbutt:['#8a5a3a',()=>Fh('brewer','strike',104,192,.86)+M('cutter','hurt',0,212,192,.74)+star(166,92,34,'#ffb32c')+star(166,92,16,'#fffaf0')],
 htwo:['#7a3f5a',()=>Fh('juggler','stand',150,192,.7)+[[58,-10],[242,10]].map(z=>G(z[0],100,z[1],R(-36,-52,72,100,c.cream,4)+R(-28,-44,56,84,c.plum,3)+eyesDark(0,-2,1.3,'#ffd35a'))).join('')],
 hturn:['#3a3f6a',()=>p([[196,186],[196,50],[266,50],[266,186]],WOOD,up(3))+R(204,58,54,128,INK)+Fh('nightman','stand',92,192,.86)+way('M140 120H188','M174 104l16 16l-16 16')],
 hknock:['#7a6a3a',()=>M('cutter','hurt',1,196,192,.8)+[24,44,64].map((r,i)=>ringO(76,96,r,'#ffd35a',7-i*2)).join('')+G(76,130,0,HBART.pen.bellP(0,0),.9)],
 hcrown:['#3f6a8a',()=>e(150,170,96,22,c.iron)+G(150,168,0,b([[-50,-46,1],[50,-46,1],[36,-4],[-36,-4]],c.slate,f(0,-46,0,-4)+up(3))+e(0,-46,50,13,'#4fa3c4'))+drop(150,60,1.1,'#9fe0f8')],
 hlot:['#5a6a5a',()=>[[-16,70,c.kraft],[10,150,c.slate],[-6,232,c.moss]].map((z,i)=>G(z[1],104,z[0],R(-36,-36,72,72,z[2],3)+R(-10,-36,20,72,c.sand)+(i===1?'':R(-36,-10,72,20,c.sand)))).join('')],
 hhole:['#5a7a4a',()=>pit(76,150,54,26)+pit(226,150,54,26)+dash('M76 120Q150 10 226 120')+[[64,104],[76,96]].map(z=>b([[z[0]-5,z[1]+30],[z[0]-6,z[1]],[z[0]+5,z[1]],[z[0]+5,z[1]+30]],c.cream,up(2))).join('')+disc(70,140,17,15,c.cream,3)+e(64,138,2.4,3,INK)+e(77,138,2.4,3,INK)],
 hwhom:['#4a4a86',()=>M('fencer','strike',1,150,192,.8)+[[56,100],[246,100]].map(z=>ringO(z[0],z[1],26,GOLD,6)+disc(z[0],z[1],8,8,c.red,2)).join('')],
 hstart:['#6a6480',()=>[0,1,2,3,4].map(i=>R(90+i*8,170-i*26,130-i*16,26,[c.iron,c.grey,c.slate,c.pale,c.cream][i],3)).join('')+lamp(156,50,80,'#dff6ff',70)]});
/* ---- treasures round 0,0 */
const ringT=(col,gem2)=>`<circle cx="0" cy="8" r="44" fill="none" stroke="${col}" stroke-width="13" data-h="3"/>`+gem2;
Object.assign(IT,{
 hbelt:()=>b([[-70,-6,1],[-30,-22],[30,-22],[70,-6,1],[66,24,1],[28,10],[-28,10],[-66,24,1]],c.bark,up(3))+R(-24,-28,48,46,GOLD,5)+R(-14,-18,28,26,c.bark,3)+p([[-10,-14],[10,-14],[10,-4],[4,-4],[4,4],[-4,4],[-4,-4],[-10,-4]],c.slate,up(1.4)),
 hbrooch:()=>p([...Array(16)].map((_,i)=>{const a=i*Math.PI/8,r=i%2?34:50;return[Math.sin(a)*r,-Math.cos(a)*r]}),c.pale,up(3))+disc(0,0,22,22,c.slate)+heart2(0,0,.9)+L('M-54 44L54 26',c.iron,5),
 hheadband:()=>ringT(c.plum,[-16,16].map(a=>disc(a,-34,15,12,c.butter,2)+`<ellipse cx="${a}" cy="-34" rx="3" ry="10" fill="${INK}" data-g=""/>`).join('')),
 hcure:()=>potion('#4a2a5a',1)+[[-16,8],[4,18],[18,4]].map(z=>disc(z[0],z[1],7,7,'#7a4a9a',1.4)).join(''),
 hoil:()=>p([[-40,-18],[34,-18],[40,50],[-46,50]],c.slate,f(0,-18,0,50)+up(3))+p([[34,-8],[70,-40],[74,-30],[40,20]],c.slate,up(2))+L([[-36,-14],[-20,-54],[20,-54],[30,-16]],c.iron,8,up(2))+R(-24,2,46,28,c.butter,3)+drop(0,20,.5,INK),
 hcloak:()=>b([[-22,-58],[22,-58],[40,-10],[70,56,1],[34,44],[0,62],[-34,44],[-70,56,1],[-40,-10]],c.teal,f(0,-58,0,60)+up(3))+p([[-24,-60],[24,-60],[18,-42],[-18,-42]],GOLD,up(2))+L('M-10 -40L-22 48M10 -40L22 48',c.sea,4),
 hmask:()=>b([[-44,-34],[0,-48],[44,-34],[40,14],[0,58],[-40,14]],'#efbd98',f(0,-48,0,58)+up(3.4))+[-17,17].map(a=>e(a,-6,10,7,INK)).join('')+L([[-16,26],[0,34],[18,24]],'#8e2d38',5)+L('M-44 -20L-66 -34M44 -20L66 -34',c.sand,5),
 hnecklace:()=>L([[-52,-50],[-40,4],[0,30],[40,4],[52,-50]],c.pale,8,up(2.4))+[[-44,-20],[-26,12],[26,12],[44,-20]].map(z=>disc(z[0],z[1],8,8,'#dfe8f4',2)).join('')+drop(0,42,1.3,'#dfe8f4'),
 hpotion:()=>[[-30,10,-10],[26,14,12],[0,-26,4]].map((z,i)=>G(z[0],z[1],z[2],p([[-20,-14],[20,-14],[26,0],[20,14],[-20,14],[-26,0]],[c.gold,c.orange,c.butter][i],f(0,-14,0,14)+up(3)))).join(''),
 hbone:()=>L('M-52 30L46 -34',c.cream,9,up(2.4))+[-34,-14,6,24].map((a,i)=>L(`M${a} ${18-(a+34)*.65}l-12 -20M${a} ${18-(a+34)*.65}l14 18`,c.cream,5)).join('')+p([[40,-44],[66,-58],[62,-26]],c.cream,up(3))+e(54,-42,3.4,3.4,INK)+[-20,2].map(a=>L(`M${a} ${12-(a+34)*.6}l6 6`,c.red,3)).join(''),
 hwebmask:()=>b([[-46,-30],[0,-40],[46,-30],[36,16],[0,30],[-36,16]],c.iron,up(3.4))+[-18,18].map(a=>disc(a,-10,13,11,c.mint,1.6)).join('')+[0,1,2,3].map(i=>L(`M${-24+i*16} 18V54`,c.white,2.4)).join('')+L('M-30 36H34',c.white,2.4),
 hacidwand:()=>G(0,0,40,L('M0 66V-46',c.pine,11,up(2.6))+disc(0,-58,16,16,'#b8e04a',3))+drop(40,40,.9,'#b8e04a')+drop(16,54,.6,'#b8e04a'),
 hmissiles:()=>G(0,0,40,L('M0 66V-46',c.plum,11,up(2.6))+star(0,-58,20,'#ff8ad0'))+[[-46,-30],[-34,-54],[-12,-62]].map(z=>spark(z[0],z[1],12,'#ff8ad0')).join(''),
 hbracers:()=>[-28,28].map((x,i)=>G(x,0,i?10:-10,p([[-20,-40],[20,-40],[24,40],[-24,40]],STEEL,f(0,-40,0,40)+up(3))+[-22,0,22].map(a=>L(`M-20 ${a}H20`,GOLD,5)).join('')+bolt(0,2,.34))).join(''),
 hmap:()=>G(0,0,-8,p([[-54,-40],[-18,-48],[18,-38],[54,-46],[54,38],[18,46],[-18,36],[-54,44]],c.butter,up(3))+L('M-40 24Q-20 -10 4 8T40 -24',c.red,5,' stroke-dasharray="10 8"')+L('M32 -34L48 -18M48 -34L32 -18',c.red,5)+L('M-18 -46V36M18 -38V44',c.kraft,2.4)),
 hboltwand:()=>G(0,0,40,L('M0 66V-46',c.blue,11,up(2.6))+disc(0,-56,14,14,c.butter,3))+bolt(-30,-20,.5,-20)+bolt(-6,-52,.4,20)+bolt(38,34,.4,40),
 hpromotion:()=>[0,1,2].map(i=>R(-46+i*32,30-i*28,30,20+i*28,[c.iron,c.slate,GOLD][i],2)).join('')+star(34,-54,20,GOLD),
 hrest:()=>p([[-58,20],[58,20],[58,40],[-58,40]],c.wood,up(3))+b([[-50,18,1],[-44,-2],[-24,-6],[-12,18,1]],c.white,up(2.4))+b([[-26,18,1],[0,-8],[54,0],[56,18,1]],c.teal,up(3))+L('M-4 -34H12L-4 -18H12M22 -56H38L22 -40H38',c.butter,5),
 hcheer:()=>p([[-54,-44],[54,-44],[54,16],[0,16],[-20,44],[-18,16],[-54,16]],c.white,up(3.4))+heart2(0,-14,1.5),
 hthrough:()=>L([[-60,-30],[0,0],[60,-34]],'#f0f4ff',9,up(3))+disc(0,16,28,28,c.moss,3)+e(-9,12,3,4,INK)+e(10,12,3,4,INK)+star(0,-10,16,'#ffb32c'),
 hlesson:()=>p([[-60,-30],[0,-20],[60,-30],[60,36],[0,46],[-60,36]],c.pine,up(3))+p([[-54,-32],[0,-22],[0,38],[-54,28]],c.cream,up(1.6))+p([[54,-32],[0,-22],[0,38],[54,28]],c.cream,up(1.6))+star(-26,2,12,GOLD)+[-8,6,20].map(a=>L(`M12 ${a}H42`,c.kraft,4)).join(''),
 hscare:()=>b([[-30,40,1],[-34,-20],[0,-50],[34,-20],[30,40,1],[16,28],[0,42],[-16,28]],c.white,up(3.4))+e(-11,-14,6,8,INK)+e(12,-14,6,8,INK)+e(0,10,9,12,INK)+[-52,52].map(a=>L(`M${a} -34L${a*1.3} -46M${a} -8L${a*1.4} -8`,c.butter,5)).join(''),
 hrespite:()=>p([[-34,50],[-34,-30],[-20,-52],[20,-52],[34,-30],[34,50]],c.wood,up(3))+R(-24,-34,48,84,INK)+L('M-14 10Q0 -6 14 10',c.pale,3)+disc(26,8,4,4,GOLD,1),
 hcamp:()=>G(0,40,0,L('M-40 8L36 -8M-36 -8L40 8',c.bark,13,up(2.6))+flame(0,-2,1.7)),
 hlift:()=>p([[-46,-12],[46,-20],[50,30],[-42,38]],c.rose,f(0,-16,0,34)+up(3.4))+L('M-20 8L24 4',c.white,6)+[[-40,-40,11],[-14,-52,15],[20,-44,12],[44,-56,8]].map(z=>disc(z[0],z[1],z[2],z[2],'#dff6ff',2)).join(''),
 hstrike:()=>rays(0,0,30,76,14,c.orange,.7)+G(-24,44,36,W.sword(108,'#fff6d0'),1),
 htunnel:()=>pit(-34,20,32,18)+pit(36,-14,32,18)+L('M-34 -4Q-20 -56 30 -36',c.sand,5,' stroke-dasharray="10 8"')+shr(-6,52,.5,c.rose),
 hhope:()=>`<circle cx="0" cy="0" r="72" fill="${glow('#dff6ff',80)}"/>`+cloud(-20,24,.7,'#7484ad')+cloud(24,30,.6,'#46548a')+disc(6,-24,24,24,c.butter,3)+rays(6,-24,30,52,12,c.butter,.8)});
/* ---- on the tiles: names of the rooms, red cracks, what lies there */
TH.hollow=['#8f8aa6','#4f4a72'];
const th=(k,s)=>{THG[k]=s};
th('hcampfire',()=>`<circle cx="80" cy="90" r="74" fill="${glow('#ffb347',80)}"/>`+G(80,130,0,L('M-40 8L36 -8M-36 -8L40 8',c.bark,13,up(2.6))+flame(0,-2,1.9)));
th('hbowl',()=>`<circle cx="80" cy="90" r="74" fill="${glow('#9fe0f8',70)}"/>`+G(80,132,0,b([[-52,-50,1],[52,-50,1],[36,0],[-36,0]],c.slate,f(0,-50,0,0)+up(4))+e(0,-50,52,15,'#2a6a94')+e(0,-50,42,10,'#7fd0ec')+[-24,0,24].map(a=>L(`M${a-8} -22l8 8l8 -8`,c.pale,4)).join('')));
th('hcrownt',()=>`<circle cx="80" cy="84" r="76" fill="${glow('#ffd35a',90)}"/>`+G(80,120,0,p([[-46,0],[-54,-52],[-28,-28],[-14,-66],[0,-34],[14,-66],[28,-28],[54,-52],[46,0]],c.gold,f(0,-60,0,0)+up(4))+p([[-46,-14],[46,-14],[46,2],[-46,2]],c.orange,up(1.6))+[-28,0,28].map((a,i)=>disc(a,-6,7,7,[c.red,c.teal,c.red][i],2)).join('')));
th('hwallp',()=>p([[8,140],[14,44],[40,24],[78,34],[116,20],[146,48],[152,140]],c.iron,f(80,24,80,140)+up(4))+[[34,64],[82,58],[122,72],[56,104],[104,112]].map(z=>p([[z[0]-18,z[1]-10],[z[0]+16,z[1]-14],[z[0]+20,z[1]+10],[z[0]-14,z[1]+14]],c.slate,up(1.6))).join(''));
th('hriftp',()=>`<circle cx="80" cy="84" r="80" fill="${glow('#c87af0',90)}"/>`+p([[8,146],[14,44],[40,18],[78,28],[116,14],[146,48],[152,146]],c.iron,up(4))+p([[62,146],[48,96],[66,64],[56,30],[92,22],[100,62],[88,92],[108,146]],INK,up(0))+p([[72,146],[62,98],[78,66],[72,38],[86,36],[90,64],[78,94],[94,146]],'#c87af0',up(0))+p([[79,138],[74,98],[84,66],[82,96],[86,138]],c.white,up(0)));
th('hriftc',()=>p([[8,146],[14,44],[40,18],[78,28],[116,14],[146,48],[152,146]],c.iron,up(4))+L([[80,140],[70,98],[84,66],[76,30]],INK,7)+[[72,48,8],[82,80,-6],[72,114,10]].map(z=>G(z[0],z[1],z[2],R(-34,-8,68,16,c.kraft,2)+brad(-24,0,4)+brad(24,0,4))).join(''));
th('hholep',()=>`<ellipse cx="80" cy="96" rx="56" ry="34" fill="${c.bark}"/>`+`<ellipse cx="80" cy="100" rx="44" ry="25" fill="${INK}"/>`+[[24,100],[60,70],[118,78],[134,108]].map(z=>stone(z[0],z[1],.34)).join(''));
th('hglowp',()=>`<circle cx="80" cy="84" r="78" fill="${glow('#c87af0',95)}"/>`+disc(80,84,40,40,'#a24fd0',3)+L('M80 58V104M62 90L80 108L98 90',c.white,11));
th('hdeep',()=>[0,1,2].map(i=>p([[20+i*8,60+i*30],[80,34+i*30],[140-i*8,60+i*30],[80,88+i*30]],[c.slate,c.iron,c.plum][i],up(3))).reverse().join(''));
const EXTRA=HBART.pen.EXTRA={   /* drawn on the floor of single tiles, before what stands there. 400 x 400, only for turn 0..3 by the caller */
 vent:()=>G(200,200,0,crack(0,0,2.1,-18)+`<circle cx="0" cy="0" r="150" fill="${glow('#ff8a3c',44)}"/>`),
 hglyph:()=>ringO(200,200,116,'#c87af0',9)+ringO(200,200,96,'#e6b8ff',4)+[0,120,240].map(a=>G(200,200,a,L('M0 -96L83 48M0 -60V-20',c.cream,6))).join('')+disc(200,200,20,20,'#c87af0',1),
 hcave:()=>`<circle cx="200" cy="200" r="170" fill="${glow('#ffd35a',40)}"/>`+G(250,300,0,p([[-50,-10],[46,-16],[50,14],[-46,18]],c.teal,up(2))+p([[-46,-8],[-16,-10],[-14,14],[-42,16]],c.white,up(2)))+G(150,150,0,flame(0,20,.9)+L('M-26 24L26 16M-24 16L28 24',c.bark,8)),
 hlair:()=>[[210,150],[260,190],[150,250],[240,250],[190,200]].map((z,i)=>G(z[0],z[1],i*20,p([[-26,-10],[0,-20],[28,-8],[22,14],[-20,16]],c.plum,up(2)))).join('')+`<rect x="100" y="100" width="200" height="200" rx="26" fill="none" stroke="${c.lilac}" stroke-width="6" stroke-dasharray="16 12"/>`+[[60,330],[350,120],[330,340]].map(z=>G(z[0],z[1],20,p([[-10,-16],[10,-16],[8,10],[-8,10]],c.grey,up(2))+R(-12,9,24,6,c.iron))).join(''),
 hhollow:()=>`<circle cx="200" cy="200" r="200" fill="${glow('#dff6ff',100)}"/>`+b([[104,130],[150,100],[250,100],[300,140],[298,260],[250,300],[150,300],[102,250]],'#9fc8e8',up(0))+cloud(190,170,.6,'#f4fbff')+cloud(240,240,.5,'#e2f2fc')+disc(256,150,16,16,c.butter,1),
 hthrone:()=>p([[96,96],[304,96],[318,316],[82,316]],c.wine,up(1))+p([[108,108],[292,108],[304,304],[96,304]],c.plum,up(0)),
 hthroneTop:()=>G(200,190,0,`<ellipse cx="6" cy="6" rx="104" ry="20" fill="rgba(12,6,30,.45)"/>`+p([[-84,0],[-92,-104],[-60,-84],[-34,-140],[0,-104],[34,-140],[60,-84],[92,-104],[84,0]],c.slate,f(0,-120,0,0)+up(5))+p([[-60,-6],[-58,-74],[58,-74],[60,-6]],c.sea,up(1.4))+p([[-88,-30],[-56,-30],[-52,8],[-92,8]],c.iron,up(3))+p([[88,-30],[56,-30],[52,8],[92,8]],c.iron,up(3))+disc(0,-98,9,9,'#7fd0ec',2)),
 hriver:()=>[108,142,176,210,244,278].map((y,i)=>R(204,y,92,28,i%2?c.wood:c.kraft,2)).join('')+L('M202 104V308M298 104V308',c.sand,5)};
EXTRA.hchasm=EXTRA.hriver;
/* ---- the nine places, 360 wide, floor at 0 */
const tiny=(id,x,y,s)=>put(hero(id,'stand'),x,y,s),stals=(L0,col)=>L0.map(z=>p([[z[0]-z[2],-250],[z[0]+z[2],-250],[z[0]+z[2]*.2,-250+z[1]]],col||c.plum,f(z[0],-250,z[0],-250+z[1])+up(3))).join(''),throneP=(x,y,k)=>G(x,y,0,p([[-50,0],[-56,-96],[-34,-80],[-20,-124],[0,-96],[20,-124],[34,-80],[56,-96],[50,0]],c.slate,f(0,-110,0,0)+up(4))+p([[-34,-4],[-32,-66],[32,-66],[34,-4]],c.sea,up(1.4)),k),wat=(y,col)=>b([[-172,y,1],[-110,y-7],[-40,y],[40,y-7],[110,y],[172,y-4,1],[120,y+22],[0,y+28],[-120,y+22]],col,up(2)),plankB=(y)=>[...Array(9)].map((_,i)=>R(-150+i*34,y+(i%2)*3,30,14,i%2?c.wood:c.kraft,2)).join('');
Object.assign(SC,{
 longway:()=>cavern('#3a5a86','#5f6a8a',81,`<circle cx="70" cy="-120" r="130" fill="${glow('#dff6ff',84)}"/>`+b([[24,-150],[50,-184],[96,-180],[118,-146],[96,-112],[48,-112]],'#a8d0ec',up(1))+star(80,-150,9,'#fffaf0')+wat(8,'#3f7f9a')+plankB(-4)+tiny('grinder',-40,2,.6)+stals([[-130,90,22],[-70,60,18],[150,70,20]]),[70,-120,150,'#dff6ff',60]),
 throne:()=>cavern('#4a4f7a','#6f7090',82,throneP(0,-6,1.15)+G(0,-18,0,`<g transform="scale(.4) translate(-80 -120)">${THG.hcrownt()}</g>`)+vilAt('quietman',-118,18,.52)+tiny('brewer',112,22,.56)+[-160,160].map(x=>G(x,14,0,Q.brazier(1))).join(''),[0,-80,180,'#9fd8f5',46]),
 dimone:()=>cavern('#2f2c56','#4a4672',83,p([[-60,60],[-40,-30],[40,-30],[60,60]],INK,up(1))+vilAt('gloom',14,8,.72)+eyesDark(-120,-100,1.2,'#ffd35a')+plankB(18)+tiny('goatherd',-120,18,.5)+`<circle cx="-120" cy="-26" r="60" fill="${glow('#ffb347',60)}"/>`,[-110,-30,110,'#ffb347',50]),
 whosign:()=>cavern('#5a3f7a','#766a92',84,`<g transform="translate(0 4) scale(1 .34)">${ringO(0,0,120,'#c87af0',10)}${ringO(0,0,96,'#e6b8ff',5)}${[0,120,240].map(a=>G(0,0,a,L('M0 -96L83 48',c.cream,7))).join('')}</g>`+[['maid',-118],['broker',-62],['matron',0],['thinker',62],['quietman',118]].map((z,i)=>vilAt(z[0],z[1],-8-(2-Math.abs(i-2))*10,.42)).join(''),[0,-40,170,'#c87af0',60]),
 fourrifts:()=>cavern('#4a3a6a','#6a5f86',85,[[-136,-6,.8],[-56,-30,.6],[52,-30,.6],[134,-6,.8]].map(z=>`<g transform="translate(${z[0]} ${z[1]}) scale(${z[2]}) translate(-80 -146)">${THG.hriftp()}</g>`).join('')+vilAt('matron',0,8,.6)+tiny('grinder',-70,26,.46)+tiny('founder',74,26,.48),[0,-80,180,'#c87af0',56]),
 crystal:()=>cavern('#2f6a80','#5a8a96',86,put(HBART.villain('prison','stand',{flip:1}),-54,14,.7)+vilAt('furnace',86,18,.44)+[[-150,60,14],[-120,38,10],[164,70,16]].map(z=>p([[z[0]-z[2],14],[z[0]-z[2]*.8,14-z[1]],[z[0]+z[2]*.3,-z[1]-6],[z[0]+z[2],14]],'#8fd0dc',f(z[0],-z[1],z[0],14)+up(3))).join(''),[80,-60,150,'#ff9a5a',54]),
 walls:()=>cavern('#6a5a5a','#7a7078',87,[-1,1].map(m=>`<g transform="scale(${m} 1)">`+[0,1,2,3,4].map(j=>[0,1].map(i=>p([[70+i*52+(j%2)*18,-188+j*42],[118+i*52+(j%2)*18,-190+j*42],[120+i*52+(j%2)*18,-150+j*42],[72+i*52+(j%2)*18,-148+j*42]],j%2?c.iron:c.slate,up(4))).join('')).join('')+'</g>').join('')+`<circle cx="0" cy="-110" r="80" fill="${glow('#dff6ff',80)}"/>`+tiny('founder',-28,18,.52)+tiny('brewer',26,20,.5),[0,-110,130,'#dff6ff',60]),
 howdeep:()=>cavern('#2f3a5a','#4f5a78',88,p([[-90,60],[-70,-60],[70,-60],[90,60]],INK,up(1))+[0,1,2,3,4,5].map(i=>p([[-80+i*10,40-i*20],[-20+i*7,40-i*20],[-20+i*7,30-i*20],[-80+i*10,30-i*20]],[c.iron,c.slate][i%2],up(2))).join('')+L('M46 -210V30',c.sand,4)+G(46,30,0,p([[-14,0],[14,0],[11,24],[-11,24]],c.wood,up(2)))+tiny('pedlar',-116,10,.52)+eyesDark(20,20,.9,'#8fe05a')+eyesDark(-6,44,.7,'#ffd35a')+stals([[-140,70,20],[130,90,24]]),[-100,-60,140,'#ffd9a0',50]),
 twobowls:()=>cavern('#7a3a2a','#8a5a4a',89,throneP(0,-10,1.3)+vilAt('furnace',0,6,.5)+[-118,118].map(x=>`<g transform="translate(${x} 14) scale(.5) translate(-80 -132)">${THG.hbowl()}</g>`).join('')+monAt('wellspirit',0,-156,-10,.4)+monAt('wellspirit',2,156,-10,.4),[0,-60,190,'#ff8a3c',60])});
/* ---- the Range cut open, from the brewery at the top to the bottom nobody has seen */
const AT={wide:[2048,1085,{longway:[250,330],throne:[560,560],dimone:[860,340],whosign:[1150,570],fourrifts:[1450,350],crystal:[1760,560],walls:[1420,860],howdeep:[960,880],twobowls:[500,890]}],tall:[804,2000,{longway:[226,330],throne:[582,500],dimone:[226,680],whosign:[582,860],fourrifts:[226,1040],crystal:[582,1220],walls:[226,1400],howdeep:[582,1580],twobowls:[226,1760]}]},PL=(w,h)=>AT[h>w?'tall':'wide'];
const rangeMap=(w,h)=>{const K=h>w?'tall':'wide',[WW,HH,pt]=AT[K],T=K==='tall';return draw('hollowmap-'+K,WW,HH,{clip:1},()=>{const r=rng(83),ids=HBD.C.STOPS;let s=R(0,0,WW,HH,'#6a86a8')+disc(T?640:1700,70,44,44,c.butter,3);
  s+=p([[-20,150],...[...Array(11)].map((_,j)=>[WW*j/10,(T?120:118)+Math.sin(j*2.1)*34-(j===5?40:0)]),[WW+20,150],[WW+20,HH+20],[-20,HH+20]],'#7f8f7a',TORN+up(4));
  [['#5f5a78',190],['#4a4668',T?620:420],['#3a3658',T?1080:660],['#2a2748',T?1560:900]].forEach((z,i)=>{s+=p([[-20,z[1]+20],...[...Array(13)].map((_,j)=>[WW*j/12,z[1]+Math.sin(j*1.7+i*2)*22]),[WW+20,z[1]],[WW+20,HH+20],[-20,HH+20]],z[0],TORN+up(4))});
  for(let i=0;i<(T?26:44);i++){const x=r()*WW,y=230+r()*(HH-260);s+=i%4===0?G(x,y,0,Q.mush(.9+r()*.6,[c.teal,c.rose,c.moss][i%3])):i%4===1?stone(x,y,.4+r()*.4,r()*60):i%4===2?spark(x,y,5+r()*5,'#bfeee6'):p([[x-12,y],[x+12,y],[x+2,y+40+r()*30]],'#6b6488',up(2))}
  s+=G(T?400:1024,150,0,p([[-86,0],[-86,-56],[86,-56],[86,0]],c.kraft,up(3))+p([[-104,-52],[-60,-104],[60,-104],[104,-52]],c.wine,f(0,-104,0,-52)+up(3.4))+R(44,-132,22,40,c.iron,2)+cloud(62,-150,.4,'#f0e8dc')+R(-16,-40,32,40,c.bark,3)+[-56,54].map(x=>R(x-14,-38,28,22,c.butter,2)).join('')+G(-60,2,0,Q.barrel(1.1))+G(70,2,0,Q.barrel(1.1)));
  const road=[[T?400:1024,160]].concat(ids.map(k=>[pt[k][0],pt[k][1]+(T?70:84)]));
  for(let i=1;i<road.length;i++){const a=road[i-1],d=road[i],n=Math.round(Math.hypot(d[0]-a[0],d[1]-a[1])/34),an=Math.atan2(d[1]-a[1],d[0]-a[0])*57.3;for(let j=1;j<n;j++){const t=j/n;s+=G(a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t+Math.sin(t*3.14)*20,an,R(-9,-17,17,34,j%2?c.kraft:c.wood,2))}}
  ids.forEach(k=>{const q=pt[k],sc=T?.86:.82;s+=G(q[0],q[1]+78*sc,0,SC[k](),sc)});return s})};
Object.assign(HB2,{hollowmap:rangeMap,hollowPLACES:PL});
})(window);
