/* The dungeon: tiles from above, 100 units a space, and what one sees of their rim. What a tile may hold: ../ART-BIBLE.md, "Tile data". */
(function(root){'use strict';
const {A,B,BONE,D,E,FE,G,GOLD,INK,IT,K,L,P,Q,R,STEEL,WOOD,bellP,c,cloud,coin,dark,draw,flame,folk,glow,hash,heart,lite,make,mix,n1,out,p,pillar,pillarStump,puff,put,rng,sack,sh,up}=HBART.pen;
/* ===== tiles: floor from above, walls with a front; 100 units a space, 34 units of wall inside the edge ===== */
const TH={stone:['#a8959c','#6a6794'],moss:['#97a088','#5a7a74'],mine:['#b0967a','#7a6470'],crypt:['#9d9ab6','#5c5a8c'],cult:['#ac8c8c','#7a4a68'],crystal:['#8f9aba','#4f6296'],ember:['#a88474','#7a4c54']};
const THK=Object.keys(TH);
const turn=(q,r)=>{for(let i=0;i<r;i++)q=[3-q[1],q[0]].concat(q.slice(2));return q};
const sides=e=>{if(!e)return 'NESW';if(Array.isArray(e))e=e.join('');if(typeof e==='object')e=Object.keys(e).filter(k=>e[k]).join('');return String(e).toUpperCase().replace(/[^NESW]/g,'')};
const xy=q=>Array.isArray(q)?q:[q.x,q.y];
const ROOM=n=>{n=String(n||'').toLowerCase();return [['hoard',/hoard|gold|treasur|dragon|vault/],['throne',/throne|king|chief/],['altar',/altar|shrine|temple|ritual|cult/],['forge',/forge|smith|furnace/],['crack',/ember|lava|crack/],['warm',/warm|hot|ash/],['camp',/camp|rest/],['drip',/drip|damp|wet|puddle/],['salt',/salt|vein|crystal/],['bridge',/bridge/],['cross',/cross|way.?post|junction/],['winds',/wind|ring|circle/],['ruin',/broken|ruin|fallen/],['gallery',/galler|hall|quiet/],['narrow',/narrow|tight|corner|squeeze/],['bell',/bell/],['books',/librar|book|study|archive/],['kitchen',/kitchen|larder|cook|witch|cauldron/],['crypt',/crypt|tomb|grave|bone|shade/],['garden',/garden|mushroom|fung|grotto/],['cell',/prison|cell|cage|jail|web/],['lake',/lake|pool|water|well|river/],['mine',/mine|rail|dig|quarry|cart|track/],['statue',/statue|guardian/]].reduce((a,q)=>a||(q[1].test(n)?q[0]:''),'')};
function pool(cells,rim,c,c2){const s=cells.map(q=>[q[0]*100+50,q[1]*100+54]),has=(x,y)=>cells.some(q=>q[0]===x&&q[1]===y),pass=(g,f)=>{let o='';cells.forEach(q=>{const x=q[0]*100+50,y=q[1]*100+54;o+=E(x,y,48-g,42-g,f);if(has(q[0]+1,q[1]))o+=R(x,y-38+g,100,76-2*g,f);if(has(q[0],q[1]+1))o+=R(x-42+g,y,84-2*g,100,f);if(has(q[0]+1,q[1])&&has(q[0],q[1]+1)&&has(q[0]+1,q[1]+1))o+=R(x,y,100,100,f)});return o};
  return pass(0,INK)+pass(4,rim)+pass(11,INK)+pass(14,c)+s.map(q=>L(`M${q[0]-22} ${q[1]-6}q8 -7 16 0t16 0M${q[0]} ${q[1]+14}q7 -6 14 0`,c2,3.5)).join('')}
Object.assign(FE,{
  water:0,lava:0,pit:0,
  bridge:(x,y,r)=>G(x,y,0,[-40,-24,-8,8,24,40].map((i,n)=>R(i-7,-34+(n%2)*3,14,66,n%2?'#a3683c':'#b57a48',2)).join('')+L('M-48 -30H48M-48 30H48','#d9c3a0',3)),
  chest:(x,y)=>G(x,y+22,0,Q.chest(1)),runes:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="50" fill="${glow('#6ff0d8',34)}"/>`+E(x,y,36,34,'rgba(0,0,0,0)')+L(`M${x-36} ${y}a36 34 0 1 0 72 0a36 34 0 1 0 -72 0M${x} ${y+4}q-2 -8 6 -8q10 2 8 12q-4 12 -18 8q-14 -8 -8 -22q8 -14 24 -8M${x-22} ${y+16}l6 6M${x+20} ${y+14}l-4 8M${x-2} ${y-26}v7`,'#6ff0d8',3),
  rubble:(x,y)=>G(x,y+18,0,Q.rubble(1)),mushroom:(x,y,r)=>G(x,y+24,0,Q.shrooms(.86,r?'#4fc9ba':'#d8566a')),bones:(x,y)=>G(x,y+14,0,Q.bones(1)),gold:(x,y)=>G(x,y+18,0,Q.gold(.86,x+y)),fire:(x,y)=>G(x,y+30,0,Q.brazier(1)),crystal:(x,y)=>G(x,y+24,0,Q.crystal(1)),
  barrel:(x,y)=>G(x-15,y+8,0,Q.barrel(.9))+G(x+18,y+22,0,Q.barrel(.9)),crate:(x,y)=>G(x-6,y+24,0,Q.crate(1.1)),spikes:(x,y)=>R(x-36,y-34,72,70,'#3a3050',6)+[0,1,2].map(j=>[0,1,2].map(i=>P([[x-28+i*22,y-10+j*21],[x-21+i*22,y-32+j*21],[x-14+i*22,y-10+j*21]],STEEL)).join('')).join(''),
  egg:(x,y)=>G(x-16,y+12,-8,Q.egg(.8,'#e8792c'))+G(x+18,y+14,8,Q.egg(.8,'#4a8fb0'))+G(x,y+26,0,Q.egg(1)),books:(x,y)=>G(x,y+16,0,Q.books(1.2)),
  altar:(x,y)=>G(x,y+30,0,sh(40,12)+R(-38,-34,76,34,'#7d7890',3)+R(-44,-44,88,14,'#a29cb4',3)+D('M-16 -44H16V-8L0 -18L-16 -8z','#b02a36')+G(-30,-44,0,R(-4,-14,8,14,BONE)+flame(0,-14,.4))+G(30,-44,0,R(-4,-14,8,14,BONE)+flame(0,-14,.4))+G(0,-42,0,Q.skull(.8))),
  throne:(x,y)=>G(x,y+34,0,sh(38,12)+P([[-28,-20],[-34,-84],[-18,-72],[0,-98],[18,-72],[34,-84],[28,-20]],GOLD)+R(-20,-66,40,40,'#b02a36',4)+R(-32,-30,64,14,'#c9566a',4)+R(-34,-18,68,18,'#d9941f',3)),
  cage:(x,y)=>G(x,y+30,0,sh(34,10)+E(0,-60,32,11,'#5f6a88')+G(0,-6,0,Q.skull(.8))+L('M-30 -58V-4M-15 -52V2M0 -50V4M15 -52V2M30 -58V-4','#8f9ab5',3.5)+L('M-32 -2Q0 10 32 -2','#8f9ab5',4)),
  cauldron:(x,y)=>G(x,y+30,0,Q.log(0)+flame(-14,-2,.6)+flame(14,-2,.6)+B([[-32,-48,1],[-36,-24],[-20,-6],[20,-6],[36,-24],[32,-48,1]],'#3f3a5a')+E(0,-48,34,10,'#5f5a80')+E(0,-48,27,7,'#8fd04a')+E(-8,-52,6,6,'#b8f07a')+E(9,-55,4,4,'#b8f07a')),
  coffin:(x,y)=>G(x,y,-14,P([[-18,-42],[18,-42],[28,-18],[16,42],[-16,42],[-28,-18]],'#7d7890')+P([[-12,-34],[12,-34],[20,-16],[11,34],[-11,34],[-20,-16]],'#a29cb4')+E(0,-14,8,9,'#7d7890')+L('M-9 8Q0 14 9 8M-8 18Q0 24 8 18','#5f5a80',4)),
  statue:(x,y)=>G(x,y+32,0,sh(30,10)+R(-28,-16,56,16,'#7d7890',3)+B([[-18,-16],[-22,-52],[-12,-62],[-12,-78],[0,-88],[12,-78],[12,-62],[22,-52],[18,-16]],'#a29cb4')+E(-4,-74,2.4,3,INK)+E(5,-74,2.4,3,INK)+L('M-12 -46Q0 -34 12 -46M0 -36V-20','#5f5a80',4)),
  rail:(x,y,r)=>[-36,-12,12,36].map(i=>R(x+i-5,y-26,10,54,'#7a4a32',2)).join('')+L(`M${x-50} ${y-14}h100M${x-50} ${y+16}h100`,'#a8b0c6',4),
  cart:(x,y)=>FE.rail(x,y)+G(x,y+18,0,Q.cart(.95)),bell:(x,y)=>G(x,y+34,0,bellP(0,0),.84),stairs:(x,y)=>[0,1,2,3,4].map(i=>R(x-40+i*3,y+26-i*17,80-i*6,17,mix('#8f8494','#ffe9c0',i*.17),2)).join(''),
  carpet:(x,y)=>R(x-34,y-50,68,100,'#a8323c')+L(`M${x-28} ${y-50}v100M${x+28} ${y-50}v100`,GOLD,4)+P([[x,y-24],[x+14,y],[x,y+24],[x-14,y]],GOLD)});
const ALIAS={bonepile:'bones',bone:'bones',mushrooms:'mushroom',rune:'runes',brazier:'fire',torch:'fire',crystals:'crystal',barrels:'barrel',crates:'crate',table:'crate',river:'water',pool:'water',treasure:'gold',eggs:'egg',tomb:'coffin',prison:'cage',rails:'rail',trap:'spikes',library:'books',fountain:'water',debris:'rubble',column:'pillar'};
function tileArt(t){const id=t.id===undefined?'t':t.id,h=hash('q'+id),r=rng(h),rot=((t.rot|0)%4+4)%4,open=sides(t.exits).split('').map(c=>'NESW'['NESW'.indexOf(c)+rot&3]).join(''),room=t.room&&t.room!==true?ROOM(t.room)||ROOM(t.name):ROOM(t.name),start=/start/.test(id)||t.start;
  const rt=a=>(a||[]).map(q=>turn(xy(q).slice(),rot)),walls=rt(t.walls),pil=rt(t.pillars),mark=t.mark?rt([t.mark])[0]:null,feat=(t.feat||t.features||[]).map(f=>{const a=Array.isArray(f)?f:[f.kind||f.k,f.x,f.y];return [ALIAS[a[0]]||a[0]].concat(turn([a[1],a[2]],rot))}).filter(f=>f[0]in FE||f[0]==='pillar');
  const themes={hoard:'ember',throne:'cult',altar:'cult',forge:'ember',books:'stone',kitchen:'moss',crypt:'crypt',garden:'moss',cell:'crypt',lake:'crystal',mine:'mine',statue:'stone',crack:'ember',warm:'ember',camp:'mine',drip:'crystal',salt:'crystal',bridge:'mine',cross:'stone',winds:'moss',ruin:'crypt',gallery:'crypt',narrow:'stone',bell:'cult'},th=start?'stone':t.theme&&TH[t.theme]?t.theme:themes[room]||THK[h%7],lit=t.lit!==false,nite=c=>lit?c:mix(c,'#1f2656',.56),fl=nite(TH[th][0]),gr=dark(fl,.36),cap=nite(TH[th][1]);
  const taken=walls.concat(pil,mark?[mark]:[],feat.map(f=>[f[1],f[2]])),free=(x,y)=>!taken.some(q=>q[0]===x&&q[1]===y);
  let s=`<rect width="400" height="400" fill="${gr}"/>`;
  /* floor: every space is one of six ways to lay stones, so the grid stays readable */
  const tone=[{},{}],rr=(x,y,w,h,q)=>`M${n1(x+q)} ${n1(y)}h${n1(w-2*q)}q${q} 0 ${q} ${q}v${n1(h-2*q)}q0 ${q} -${q} ${q}h-${n1(w-2*q)}q-${q} 0 -${q} -${q}v-${n1(h-2*q)}q0 -${q} ${q} -${q}z`;
  const st=(x,y,w,hh)=>{const c=Math.floor(r()*7);tone[0][c]=(tone[0][c]||'')+rr(x+1.8,y+1.8,w-3.6,hh-3.6,6);tone[1][c]=(tone[1][c]||'')+rr(x+1.8,y+1.8,w-5.4,hh-6.6,5);return ''};let cr='';
  const s0=s;s='';for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*100+2,y=j*100+2,W=96,k=Math.floor(r()*6),a=34+r()*28,b=36+r()*24;
    if(th==='mine'&&(k>3||room==='bridge'))s+=[0,1,2,3].map(n=>`<rect x="${x+1}" y="${y+n*24+1}" width="94" height="22" rx="3" fill="${nite(n%2?'#a3734c':'#b5835a')}"/><path d="M${x+8} ${y+n*24+9}h${n1(20+r()*50)}" stroke="${nite('#7a5038')}" stroke-width="2.5"/>`).join('');
    else s+=k===0?st(x,y,W,W):k===1?st(x,y,W,b)+st(x,y+b,a,W-b)+st(x+a,y+b,W-a,W-b):k===2?st(x,y,a,b)+st(x+a,y,W-a,b)+st(x,y+b,W,W-b):k===3?st(x,y,a,W)+st(x+a,y,W-a,b)+st(x+a,y+b,W-a,W-b):k===4?st(x,y,W-a,b)+st(x+W-a,y,a,W)+st(x,y+b,W-a,W-b):st(x,y,a,b)+st(x+a,y,W-a,b)+st(x,y+b,W-a,W-b)+st(x+W-a,y+b,a,W-b);
    if(r()<.3){const cx=x+20+r()*50,cy=y+20+r()*50;cr+=`M${n1(cx)} ${n1(cy)}l${n1(8+r()*8)} ${n1(8+r()*6)}l${n1(-4+r()*4)} ${n1(8+r()*8)}M${n1(cx+10)} ${n1(cy+10)}l12 -3`}
    if((th==='moss'||r()<.1)&&r()<.55){const cx=x+r()*80,cy=y+r()*80;s+=B([[cx-18,cy],[cx-6,cy-12],[cx+12,cy-9],[cx+20,cy+3],[cx+4,cy+11]],nite('#7a9f5a'))+E(cx-3,cy-3,5,3.4,nite('#a9c878'))}
    if(th==='ember'&&r()<.35){const cx=x+15+r()*50,cy=y+15+r()*50;s+=L(`M${n1(cx)} ${n1(cy)}l14 9l-3 13l16 7`,'#5a2430',7)+L(`M${n1(cx)} ${n1(cy)}l14 9l-3 13l16 7`,'#ff9a3c',3)}
    if(th==='crystal'&&r()<.3){const cx=x+20+r()*60,cy=y+20+r()*60;s+=P([[cx-6,cy],[cx,cy-10],[cx+6,cy],[cx,cy+6]],'#8fe8f0')}}
  s=s0+[0,1].map(k=>Object.keys(tone[k]).map(c=>{const f=mix(fl,c<3?'#ffe2b8':'#3a2a5a',Math.abs(c-3)*.055);return `<path d="${tone[k][c]}" fill="${k?f:dark(f,.2)}"/>`}).join('')).join('')+(cr?L(cr,dark(fl,.5),2.5):'')+s;
  /* paint and water lie under everything that stands */
  if(room==='throne'||room==='altar')for(let j=0;j<4;j++)s+=G(200,j*100+50,0,FE.carpet(0,0));
  [['pit','#7d7890','#171433','#2f2c62'],['water',nite('#8f889c'),nite('#2f8fae'),nite('#a5e6ee')],['lava','#5a3040','#f07a22','#ffd35a']].forEach(q=>{const c=feat.filter(f=>f[0]===q[0]).map(f=>[f[1],f[2]]);if(c.length)s+=pool(c,q[1],q[2],q[3])});
  if(room==='lake'&&!feat.length)s+=pool([[1,1],[2,1],[1,2],[2,2]].filter(q=>free(q[0],q[1])),nite('#8f889c'),nite('#2f8fae'),nite('#a5e6ee'));
  if(room==='drip')[[110,120,40],[300,90,30],[250,300,46],[120,290,26]].forEach(q=>s+=E(q[0],q[1],q[2]*1.2,q[2]*.8,nite('#8f889c'))+E(q[0],q[1]+3,q[2],q[2]*.62,nite('#3a9ab8'))+L(`M${q[0]-q[2]*.5} ${q[1]}q8 -6 16 0`,'#c9f0f4',3));
  if(room==='bridge')s+=[42,206,370].map(x=>`<path d="M${x-7} 0h14v400h-14z" fill="${nite('#241a3a')}"/>`+L(`M${x-9} 0V400M${x+9} 0V400`,'#d9c3a0',4)).join('');
  if(room==='crack')s+=[['#3a1830',26],['#f07a22',15],['#ffd35a',5]].map(q=>L('M60 34L96 120L70 176L150 214L176 300L262 330L300 400M150 214L240 176L286 96L366 70',q[0],q[1])).join('');
  if(room==='winds'){s+=[150,136,122].map((q,i)=>E(200,200,q,q*.95,[dark(fl,.3),lite(fl,.22),dark(fl,.3)][i]+'ff')).join('')+E(200,200,115,109,fl+'ff')+[0,90,180,270].map(a=>G(200,200,a,L('M-30 -34Q0 -92 34 -62Q46 -40 22 -36Q10 -38 16 -50',dark(fl,.42),8))).join('')}
  let ar=null;if(t.arrow){const d='NESW'['NESW'.indexOf((t.dir||'S').toUpperCase()[0])+rot&3],p={N:[200,62,0],E:[338,200,90],S:[200,338,180],W:[62,200,270]}[d],w=t.arrow!=='black',ax=d==='N'||d==='S'?0:1,edge={N:0,E:3,S:3,W:0}[d];if(mark&&mark[1-ax]===edge&&(mark[ax]===1||mark[ax]===2))p[ax]=mark[ax]===1?262:138;ar=p;s+=E(p[0],p[1],30,30,w?'#5a5484':'#f0dcb8')+G(p[0],p[1],p[2],P([[0,-21],[17,1],[7,1],[7,17],[-7,17],[-7,1],[-17,1]],w?'#fff6e0':'#241a3a'))}
  /* shadows the walls throw */
  const N=!open.includes('N'),Ea=!open.includes('E'),S0=!open.includes('S'),We=!open.includes('W');if(N)s+=`<path d="M0 0H400V66H0z" fill="rgba(30,18,66,.34)"/>`;if(We)s+=`<path d="M0 0H50V400H0z" fill="rgba(30,18,66,.3)"/>`;
  const out2=[];const put=(y,x,k)=>out2.push([y,x,k]);
  /* solid rock */
  walls.forEach(q=>{const x=q[0]*100,y=q[1]*100,below=walls.some(w=>w[0]===q[0]&&w[1]===q[1]+1);put(y+98,`<rect x="${x+96}" y="${y+16}" width="22" height="88" fill="rgba(30,18,66,.34)"/>`+(below?'':R(x+2,y+58,96,40,dark(cap,.12))+L(`M${x+4} ${y+78}h92M${x+30} ${y+62}v14M${x+66} ${y+62}v14M${x+48} ${y+80}v16M${x+82} ${y+80}v16`,dark(cap,.45),3))+P([[x+2,y+2],[x+98,y+2],[x+98,y+(below?98:60)],[x+2,y+(below?98:60)]],lite(cap,.14),up(5))+L(`M${x+10} ${y+12}h52`,lite(cap,.5),4)+L(`M${x+24} ${y+34}l20 6l10 -10l22 8`,dark(cap,.3),3)+(r()<.5?G(x+70,y+40,0,Q.mush(.5,'#8f74e0')):''))});
  pil.concat(feat.filter(f=>f[0]==='pillar').map(f=>[f[1],f[2]])).forEach(q=>put(q[1]*100+80,pillar(q[0]*100+50,q[1]*100+50)));
  const px=(x,k)=>x*100+50+(x===0&&We?k:x===3&&Ea?-k:0),py=(y,k)=>y*100+50-(y===3&&S0?k:0);feat.forEach(f=>{if(FE[f[0]]){const wet=(x,y)=>feat.some(g=>/water|lava|pit/.test(g[0])&&g[1]===x&&g[2]===y),b=f[0]==='bridge'&&(wet(f[1]-1,f[2])||wet(f[1]+1,f[2])),q=/rail|cart|bridge/.test(f[0]);if(b||f[0]==='rail'&&rot%2)put(b?-1:f[2]*100+10,G(f[1]*100+50,f[2]*100+50,90,FE[f[0]](0,0)));else put(f[0]==='bridge'?-1:f[2]*100+80,FE[f[0]](q?f[1]*100+50:px(f[1],15),q?f[2]*100+50:py(f[2],16),1),f[0])}});
  if(mark){const x=px(mark[0],10),y=py(mark[1],10),m=/mush/.test(t.markKind||(h%3?'bones':'mushroom'));put(y-49,E(x,y,43,41,'rgba(36,20,60,.42)')+L(`M${x-40} ${y}a40 38 0 1 0 80 0a40 38 0 1 0 -80 0`,m?'#6fe0d0':'#f0dcb8',4,' stroke-dasharray="15 9"'));put(y+30,m?G(x,y+24,0,Q.shrooms(.9)):G(x,y+16,0,Q.bones(1.08)))}
  /* the heart of a named chamber, only on free spaces */
  const at=(x,y,s2)=>{if(free(x,y)){taken.push([x,y]);put(y*100+81,s2(room==='mine'||(room==='throne'||room==='altar'||room==='kitchen')&&x===1?x*100+50:px(x,15),py(y,16)+(y===0?8:0),1))}};
  if(room&&!feat.length){const f=FE,g={hoard:[[1,0,f.gold],[2,0,f.chest],[0,1,f.gold],[3,1,f.gold],[0,3,f.egg],[3,3,f.gold]],throne:[[1,0,(x,y)=>f.throne(x+50,y+6)],[0,0,f.fire],[3,0,f.fire]],altar:[[1,0,(x,y)=>f.altar(x+50,y+6)],[0,0,f.fire],[3,0,f.fire],[1,2,(x,y)=>f.runes(x+50,y)]],forge:[[0,0,f.fire],[3,0,f.fire],[0,3,f.crate],[3,2,f.barrel]],books:[[0,0,f.books],[1,0,f.books],[3,0,f.books],[0,3,f.crate]],kitchen:[[1,1,(x,y)=>f.cauldron(x+50,y+30)],[0,0,f.barrel],[3,0,f.crate]],crypt:[[0,0,f.coffin],[3,0,f.coffin],[0,3,f.coffin],[3,3,f.bones]],garden:[[0,0,(x,y)=>G(x,y+34,0,Q.mush(1.35,'#8f74e0'))],[3,0,(x,y)=>G(x,y+34,0,Q.mush(1.5,'#d8569a'))],[0,3,(x,y)=>G(x,y+30,0,Q.mush(1.2,'#d8569a'))],[3,3,(x,y)=>G(x,y+30,0,Q.mush(1.3,'#8f74e0'))]],camp:[[0,0,(x,y)=>G(x+14,y+36,0,Q.tent(.72))],[3,0,(x,y)=>G(x,y+30,0,Q.fire(),.72)],[0,3,(x,y)=>G(x,y+26,0,Q.pack(.8))],[3,3,(x,y)=>G(x,y+14,0,Q.log(-8),1.2)]],warm:[[0,0,f.fire],[3,3,f.egg]],salt:[[0,0,f.crystal],[3,0,f.crystal],[0,3,(x,y)=>G(x,y+22,0,Q.crystal(.8,'#b79be8'))],[3,3,f.crystal]],bell:[[1,0,(x,y)=>bellP(x+50,y+30)],[0,0,f.fire],[3,0,f.fire]],ruin:[[0,0,(x,y)=>G(x,y,0,pillarStump())],[3,0,f.rubble],[0,3,f.rubble],[3,3,(x,y)=>G(x,y,0,pillarStump())]],gallery:[[0,0,f.statue],[3,0,f.statue],[0,3,f.statue],[3,3,f.statue]],narrow:[[3,0,f.barrel],[0,3,f.crate],[3,3,f.rubble]],cross:[[0,0,(x,y)=>G(x,y+34,0,sh(18,6)+R(-5,-74,10,76,WOOD,3)+[[-66,1],[-46,-1]].map(q=>`<g transform="translate(0 ${q[0]}) scale(${q[1]} 1)">`+P([[-26,-9],[24,-9],[36,0],[24,9],[-26,9]],'#c98a52')+'</g>').join(''))],[3,3,f.barrel]],drip:[[0,0,f.crystal],[0,3,(x,y)=>G(x,y+34,0,Q.stal(.8))]],bridge:[[3,0,f.crate],[3,3,f.barrel]],winds:[[3,0,f.fire],[0,3,f.fire]],crack:[[3,0,f.fire],[3,3,f.rubble]],cell:[[0,0,f.cage],[3,0,f.cage],[0,3,f.bones]],lake:[[0,0,f.crystal],[3,3,f.mushroom]],mine:(()=>{const y=[1,0,3,2].find(y=>[0,1,2,3].every(x=>free(x,y)))||0,c=y?1:2;return [0,1,2,3].map(x=>[x,y,x===c?f.cart:f.rail])})(),statue:[[0,0,f.statue],[3,0,f.statue],[1,2,(x,y)=>f.runes(x+50,y)]]}[room]||[];g.forEach(q=>at(...q))}
  /* a tile without a story gets two quiet things by its walls, sometimes an old inlay in the floor */
  if(!room&&!feat.length&&!start){const l=['barrel','crate','crystal','rubble','statue','books','cage','coffin','egg','fire'],c=[[0,0],[3,0],[0,3],[3,3],[1,0],[2,0],[0,1],[3,1]];for(let i=0;i<2;i++){const q=c[(h>>(3+i*4))%8];at(q[0],q[1],(x,y)=>G(x,y,0,FE[l[(h+i*(1+(h>>7)%9))%10]](0,0),.82))}
    if(h%3===0)s+=[92,70,64].map((q,i)=>E(200,200,q,q*.94,[dark(fl,.3),lite(fl,.2),dark(fl,.3)][i]+'ff')).join('')+E(200,200,59,55,fl+'ff')+[...Array(12)].map((_,i)=>G(200,200,i*30,L('M0 -71V-89',dark(fl,.38),4))).join('')+(h%2?G(200,200,0,L('M-34 0Q0 -34 34 0Q0 34 -34 0M0 -12v24',dark(fl,.38),6)):G(200,200,0,L('M-20 26Q-30 -14 0 -34Q30 -14 20 26M-10 6Q0 -8 10 6',dark(fl,.38),6)))}
  const st0=feat.find(q=>q[0]==='stairs');
  if(start&&st0){const y=st0[2]*100,a=st0[1]===3&&!Ea?[310,410]:st0[1]===0&&!We?[-10,90]:[st0[1]*100+10,st0[1]*100+90];for(let i=out2.length-1;i>=0;i--)if(out2[i][2]==='stairs')out2.splice(i,1);
    put(y+80,`<path d="M${a[0]<0?-10:a[0]-10} -20H${a[1]>400?410:a[1]+10}L${a[1]>400?410:a[1]+46} ${y+130}H${a[0]<0?-10:a[0]-46}z" fill="#fff3c4" opacity="0"/>`+[0,1,2,3,4].map(i=>R(a[0]<0?-10:a[0]-10+i*4,y+80-i*20,a[0]<0||a[1]>400?110-i*4:100-i*8,20,mix('#8f8494','#ffeec8',i*.2),2)).join(''));
    if(a[0]<0){at(3,0,FE.fire);at(3,3,FE.barrel)}else{at(0,0,FE.fire);at(0,3,(x,y)=>G(x,y+24,0,Q.pack(.9)))}}
  else if(start){at(1,1,(x,y)=>`<path d="M${x-30} -20L${x+130} -20L${x+170} ${y+120}H${x-70}z" fill="#fff3c4" opacity="0"/>`+[0,1,2,3,4].map(i=>R(x-34+i*5,y+70-i*22,168-i*10,22,mix('#8f8494','#ffeec8',i*.2),2)).join(''));at(0,0,FE.fire);at(3,0,FE.fire);at(0,3,(x,y)=>G(x,y+24,0,Q.pack(.9)));at(3,3,FE.barrel)}
  /* small things in corners of spaces, never in the middle of one */
  const bits=[()=>Q.mush(.42,'#8f74e0'),()=>Q.skull(.5),()=>Q.rock(.42),()=>Q.rock(.36),()=>Q.mush(.36,'#d8566a'),()=>coin(0,0,6)+coin(9,-3,6),()=>Q.bone(0,0,30,11),()=>Q.crystal(.34),()=>G(0,0,40,Q.bone(0,0,0,9))+G(8,-4,0,Q.rock(.24))];
  for(let i=0;i<5;i++){const a=1+Math.floor(r()*3),b=1+Math.floor(r()*3);const nr=q=>q&&Math.hypot(q[0]-a*100,q[1]-b*100)<62;if(nr(ar)||nr(mark&&[mark[0]*100+50,mark[1]*100+50])&&0)continue;put(b*100-60+i*.1,G(a*100-8+r()*16,b*100+6,0,bits[Math.floor(r()*bits.length)]()))}
  /* outer walls */
  const cs=c.kraft,face=nite(mix(TH[th][0],TH[th][1],.35)),brick=(x,y,w)=>{let o=R(x,y,w,32,face);let q='';for(let i=0;i<w/33;i++)q+=`M${n1(x+16+i*33)} ${y+3}v12M${n1(x+32+i*33)} ${y+18}v12`;return o+L(q+`M${x+3} ${y+16}h${w-6}`,dark(face,.35),3)+L(`M${x+6} ${y+5}h${w*.4}`,lite(face,.4),2.5)};
  const capv=(x)=>{let o=wall(R(x,-2,28,404,cs));return o};
  const orn=[x=>G(x,46,0,Q.torch(.85)),x=>G(x,8,0,Q.banner(['#b02a36','#3f74b8','#4c9a56','#7d4fc0'][h%4])),x=>G(x,27,0,E(0,0,15,16,'#8f9ab5')+E(0,0,6,6,GOLD)+L('M-16 -14L16 16M16 -14L-16 16',INK,2)),x=>G(x,30,0,L('M-14 -14Q-20 6 -10 22M-2 -14Q4 8 -2 30M12 -14Q18 4 12 18','#6fae52',3.5)),x=>G(x,40,0,Q.skull(.62))];
  if(N){put(1,wall(R(-2,-2,404,16,cs))+brick(0,13,400));[70+(h%3)*8,200,330].forEach((x,i)=>{const k=i===1?(h>>3)%5:lit?0:1+(h>>(4+i))%4;if(start&&i===1||k===0&&i!==1&&taken.some(q=>q[1]===0&&q[0]===(i?3:0)))return;put(2+i*.1,orn[k](x))})}
  let end='';if(We)end+=capv(-2);if(Ea)end+=capv(374);if(S0){end+=wall(R(-2,372,404,30,cs));}
  /* corner posts, so that open edges read as gateways and four tiles meet in one pillar */
  [[0,0,N||We],[372,0,N||Ea],[0,372,S0||We],[372,372,S0||Ea]].forEach(q=>{const y=q[1];end+=(y===0&&!q[2]?R(q[0],24,28,18,dark(cap,.15)):'')+R(q[0]-1,y-1,30,30,lite(cap,.2),4)+R(q[0]+7,y+7,14,14,lite(cap,.42),3)});
  if(We&&N&&h%3===0)end+=G(28,44,0,Q.web());
  s+=out2.sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join('')+end;
  s+='<g data-floor=""/>';
  return s}
const tile=t=>{t=t||{};if(typeof t==='string')t={id:t};const k='tile-'+JSON.stringify([t.id,t.exits,t.walls,t.pillars,t.mark,t.markKind,t.arrow,t.dir,t.feat||t.features,t.name,t.room,t.rot,t.lit,t.theme,t.start]);  return out(k,()=>make(400,400,()=>tileArt(t),{clip:1}),400,400)};
/* what lies, burns or waits on a tile, 160x160 */
const THG={
  miner:()=>put(folk('miner'),80,150,.62),sack:()=>G(80,146,0,sack(-26,-6,1.2,'#b98f5a')+sack(22,0,1.5)),gold:()=>G(80,140,0,Q.gold(1.4,6)),packed:()=>G(80,146,0,Q.pack(1.9)),tacks:()=>G(80,90,0,IT.tacks(),1.1),
  fire:()=>G(80,136,0,Q.fire()+B([[-34,-40,1],[-38,-60],[-22,-76],[22,-76],[38,-60],[34,-40,1]],'#3f3a5a')+E(0,-76,24,7,'#8fd04a')+E(-8,-84,6,6,'#b8f07a')+E(8,-90,4,4,'#b8f07a')),
  seal:()=>`<circle cx="80" cy="90" r="76" fill="${glow('#6ff0d8',60)}"/>`+E(80,96,58,42,'#5f5a80')+E(80,90,58,42,'#8a84a0')+E(80,90,42,30,'#5f5a80')+L('M80 68V112M62 78L98 102M98 78L62 102','#7ff0e0',5.5),
  brokenseal:()=>E(80,90,58,42,'#6a6580'),
  lamp:()=>G(80,150,0,R(-24,-30,48,30,'#7d7890',3)+R(-17,-104,34,9,'#5f6a88',2)+R(-14,-95,28,50,'#3a3550',3)+R(-19,-48,38,18,'#5f6a88',2)+L('M-12 -104Q0 -128 12 -104',INK,4)+L([[-8,-88],[-8,-60]],'#6a648a',3)),
  lit:()=>`<circle cx="80" cy="80" r="80" fill="${glow('#ffd35a',88)}"/>`+G(80,150,0,R(-24,-30,48,30,'#a08c80',3)+R(-17,-104,34,9,'#5f6a88',2)+R(-14,-95,28,50,'#ffe9a0',3)+flame(0,-50,.95)+R(-19,-48,38,18,'#5f6a88',2)+L('M-12 -104Q0 -128 12 -104',INK,4)),
  rift:()=>G(80,152,0,B([[-66,0,1],[-70,-80],[-40,-130],[0,-146],[40,-130],[70,-80],[66,0,1]],'#4a3a5a')+B([[-46,0,1],[-48,-76],[-26,-112],[0,-122],[26,-112],[48,-76],[46,0,1]],'#e0402c')+B([[-26,0,1],[-28,-62],[0,-96],[28,-62],[26,0,1]],'#ff9a3c')+B([[-11,0,1],[-13,-42],[0,-68],[13,-42],[11,0,1]],'#ffe08a')),
  door:()=>G(80,150,0,B([[-54,0,1],[-54,-74],[0,-122],[54,-74],[54,0,1]],'#5f5a80')+B([[-41,0,1],[-41,-68],[0,-102],[41,-68],[41,0,1]],'#a3683c')+L('M-14 -88V0M14 -88V0','#6a3f28',4)+L('M-41 -58H-10M-41 -20H-10','#5f6a88',7)+E(25,-42,7,7,GOLD)),
  smoke:()=>[[50,96,1.1],[104,90,1.1],[78,60,1]].map((q,i)=>A(.9,cloud(q[0],q[1],q[2],i%2?'#8f8ca0':'#a8a4b4'))).join(''),
  tail:()=>L('M80 6V40',INK,6)+B([[66,36],[94,36],[104,84],[82,150,1],[60,92]],'#5f9a4a')+L([[72,60],[96,66]],'#3f6a3a',5)+L([[70,84],[98,90]],'#3f6a3a',5)+L([[74,108],[92,112]],'#3f6a3a',5),
  bell:()=>G(80,128,0,bellP(0,0),1),sun:()=>`<circle cx="80" cy="80" r="80" fill="${glow('#ffd35a',90)}"/>`+[0,1,2,3,4,5,6,7].map(i=>G(80,80,i*45,P([[-9,-46],[0,-72],[9,-46]],GOLD))).join('')+E(80,80,40,40,'#ffd35a'),
  stone:()=>E(84,100,50,36,'rgba(10,6,26,.4)')+B([[34,92],[46,60],[84,48],[122,64],[130,94],[104,118],[56,116]],'#8a84a0')+L([[52,74],[82,62]],'#d9d2e6',6),
  heart:()=>G(80,84,0,heart('#f0453f',3.4))
};
HBART.pen.THG=THG;
const thingOf=id=>draw('thg-'+id,160,160,{},()=>THG[id]());
const wall=q=>q.replace('/>',K+up(5)+'/>');
/* the thickness of a tile: corrugated card seen from the side */
const slab=wood=>draw('pslab'+(wood?1:0),400,64,{},()=>p([[1,0],[399,0],[399,34],[1,35]],c.kraft,K+up(3))+p([[1,0],[399,0],[399,7],[1,7]],c.sand,up(1))+p([[1,29],[399,28],[399,36],[1,36]],c.wood,up(2)));
const torch=()=>draw('torch2',80,110,{},()=>G(40,100,0,R(-4.5,-30,9,34,WOOD)+R(-9,-34,18,11,'#5f6a88',2)+flame(0,-33,1.05)));   /* one at the corner of every tile */
const bell=()=>draw('bell',200,230,{},()=>G(100,224,0,bellP(0,0),1.75));
const fog=()=>draw('pfog',440,240,{},()=>puff(140,84,72,c.blue,4)+puff(300,80,70,c.blue,4)+puff(220,104,78,c.deep,5)+puff(118,122,44,c.mid,4)+puff(330,124,46,c.mid,4)+[[206,96,1],[240,99,-1]].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="6" ry="9" fill="#ecb545" data-g=""/><ellipse cx="${q[0]+1}" cy="${q[1]+1}" rx="2.4" ry="7" fill="#141b3a" data-g=""/>`).join(''));
Object.assign(HBART,{tile});
Object.assign(HB2,{slab,fog,torch,bell,thingOf});
})(window);
