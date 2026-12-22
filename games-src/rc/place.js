// ---------- the journey's place: one island seen from above, inked like the title picture. Laptop left to right, phone bottom to top. Scenery only, no words ----------
// PLACE.wide / .tall for shell/gx-journey.js. PLACE.grown = {won: {stopId: true}, act: the region we stand in} is read each time the map is drawn:
// regions we have not reached lie in fog, and every stop won puts something into the camp or onto the island. PLACE.art = the pieces, also for back.js.
const PLACE=(()=>{
  const K=FOLK,{INK,dk,lt,F,S,L,n1}=K;
  const rng=n=>()=>{n=(n*16807)%2147483647;return n/2147483647};
  const smooth=p=>{let d='';p.forEach((a,i)=>{const b=p[(i+1)%p.length],z=p[(i+p.length-1)%p.length];if(!i)d=`M${n1((z[0]+a[0])/2)} ${n1((z[1]+a[1])/2)}`;d+=`Q${n1(a[0])} ${n1(a[1])} ${n1((a[0]+b[0])/2)} ${n1((a[1]+b[1])/2)}`});return d+'z'};
  const at=(x,y,k,s)=>`<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(k*100)/100})">${s}</g>`,sh=(a,b)=>`<ellipse cx="3" cy="1" rx="${a}" ry="${b||a*.34}" fill="#1d2a2a" opacity=".22"/>`;
  // ---------- pieces: feet at 0 0, about 40 high at k = 1
  const palm=(x,y,k,f)=>at(x,y,k,sh(13)+`<g transform="scale(${f?-1:1} 1)">`+F('M-3.500 0Q-2-22 8-38L12-36Q5-20 4 0z','#96683c',2)+[[-20,-28,-8,-50],[-14,-46,0,-56],[12,-60,10,-60],[34,-46,24,-58],[36,-28,28,-46],[18,-18,20,-34]].map((q,i)=>F(`M10-38Q${q[2]} ${q[3]} ${q[0]} ${q[1]}Q${q[2]+3} ${q[3]+13} 10-38z`,['#3c8a45','#2f7440','#58a04c','#3c8a45','#2c6a3a','#4c9648'][i],1.8)).join('')+'</g>');
  const TREE=['M-17-14Q-24-26-14-33Q-12-46 2-45Q15-47 17-34Q27-26 18-14Q8-6-2-10Q-12-6-17-14z','M-18-15Q-23-29-11-34Q-4-48 8-43Q20-42 20-29Q26-18 15-12Q4-7-5-10Q-14-7-18-15z'];
  const tree=(x,y,k,c,i)=>at(x,y,k,sh(15)+F('M-3 0L-2-14H3L4 0z','#6e4a2c',2)+F(TREE[i?1:0],c,2.2)+S('M4-44Q15-46 17-34Q27-26 18-14Q8-6-2-10Q14-18 4-44z',dk(c,.2))+S('M-12-30Q-9-41 1-41Q-3-34-5-28z',lt(c,.22)));
  const bush=(x,y,k,c)=>at(x,y,k,sh(13)+F('M-14 0Q-20-10-10-14Q-5-22 3-18Q14-20 14-9Q18 0 12 1Q0 4-14 0z',c,2)+S('M3-18Q14-20 14-9Q18 0 12 1Q6 3 0 2Q10-6 3-18z',dk(c,.2)));
  const dead=(x,y,k)=>at(x,y,k,sh(8)+L('M0 0L1-20L-7-34M1-20L10-32M0-12L9-19M-3-27L-11-28',INK,6)+L('M0 0L1-20L-7-34M1-20L10-32M0-12L9-19M-3-27L-11-28','#6d6158',3));
  const rock=(x,y,k,c)=>at(x,y,k,sh(17)+F('M-17 0L-13-14L-3-22L9-17L17-4L14 1z',c||'#8f8d88',2.2)+S('M-3-22L9-17L17-4L14 1L2 1L5-12z',dk(c||'#8f8d88',.26))+S('M-13-14L-3-22L3-13L-7-9z',lt(c||'#8f8d88',.3)));
  const peak=(x,y,k)=>at(x,y,k,F('M-46 0L-24-42L-14-36L2-78L16-48L26-54L48 0Q0 12-46 0z','#8c8b8a',2.6)+S('M2-78L16-48L26-54L48 0Q24 7 6 6L12-30z','#66666b')+S('M2-78L-9-49L1-54L6-44L12-56z','#eceae2')+L('M-22-30L-28-8M-6-40L-12-6',INK,1.6));
  const hut=(x,y,k)=>at(x,y,k,sh(30)+F('M-24 0V-20H24V0z','#b98a4e',2.4)+S('M6-20H24V0H6z','#8f6636')+F('M-7 0V-15H7V0z','#3a2a20',2)+F('M-33-16L-4-46H6L33-16Q0-8-33-16z','#d8b45c',2.6)+S('M4-46H6L33-16Q20-12 8-12z','#ae8638')+L('M-22-18L-6-40M-8-14L0-42M22-18L8-40','#8a6728',1.8));
  const lean=(x,y,k)=>at(x,y,k,sh(28)+F('M-26 0L-20-30H22L28 0z','#4a3626',2.4)+F('M-32-4L-16-40H18L10-4z','#6fa04c',2.6)+S('M2-40H18L10-4H-6z','#4c7a38')+L('M-22-8L-10-36M-10-8L2-36','#3c6430',2)+L('M22-30L28 0',INK,5)+L('M22-30L28 0','#9a6b3c',2.6));
  const flame=(x,y,k)=>at(x,y,k,F('M-14 1L12-7L14-2L-11 6zM14 1L-12-7L-14-2L11 6z','#7a4f2b',2)+F('M-9-3Q-14-16-3-24Q-3-32 3-36Q4-26 9-20Q14-10 8-3Q0 2-9-3z','#e9622a',2.2)+S('M-4-3Q-7-12 0-19Q6-12 5-3Q0 0-4-3z','#ffd04a'));
  const pots=(x,y,k)=>flame(x,y,k*.8)+at(x,y,k,L('M-18 2L-2-40M18 2L2-40M0-38V-26',INK,3.4)+F('M-12-27H12L9-12Q0-7-9-12z','#4b4f58',2.2)+S('M3-27H12L9-12Q6-9 2-9z','#33363e'));
  const pile=(x,y,k,on)=>at(x,y,k,sh(24)+[[-20,0,20,-6],[-20,-6,20,0],[-15,-10,15,-15],[-15,-15,15,-10],[-9,-19,10,-23]].map(q=>L(`M${q[0]} ${q[1]}L${q[2]} ${q[3]}`,INK,8)+L(`M${q[0]} ${q[1]}L${q[2]} ${q[3]}`,'#a5743f',4.6)).join(''))+(on?flame(x,y-20*k,k*1.2)+smoke(x+4*k,y-60*k,k):'');
  const smoke=(x,y,k)=>at(x,y,k,'<g opacity=".92">'+F('M-6 6Q-16-4-6-12Q-14-24 0-30Q-4-46 12-48Q16-62 30-58Q42-52 34-42Q36-30 22-28Q22-14 10-12Q12 0 4 6z','#d9d6cf',2)+S('M12-48Q16-62 30-58Q42-52 34-42Q24-40 20-46z','#f4f1e8')+'</g>');
  const fence=(x,y,k,n)=>at(x,y,k,Array.from({length:n||6},(_,i)=>F(`M${i*10-28} ${i%2}V-20L${i*10-23.500}-27L${i*10-19}-20V${i%2}z`,i%2?'#a87a45':'#b98a4e',2)).join('')+L(`M-28-9H${(n||6)*10-29}`,'#e2cd98',2.6));
  const cross=(x,y,k)=>at(x,y,k,sh(9)+F('M-3.500 0V-40H3.500V0z','#a5743f',2.2)+F('M-13-31H13V-25H-13z','#b98a4e',2.2)+L('M-4-32L4-24M4-32L-4-24','#efe2c4',2));
  const lamp=(x,y,k)=>at(x,y,k,`<circle cx="9" cy="-31" r="17" fill="#ffd86a" opacity=".3"/>`+L('M0 0V-42H9V-37',INK,5)+L('M0 0V-42H9V-37','#9a6b3c',2.6)+F('M4-37H14L16-24H2z','#ffd86a',2));
  const boat=(x,y,k,sail)=>at(x,y,k,(sail?L('M0-8V-52',INK,4.6)+L('M0-8V-52','#9a6b3c',2.4)+F('M3-52Q30-34 28-12H3z','#f6ead0',2.2)+F('M-3-46Q-18-26-17-12H-3z','#e6d3a5',2.2):'')+F('M-32-10H34L24 5H-22z','#a5743f',2.6)+S('M-24 0H29L24 5H-22z','#6e4a2c')+L('M-38 9q9-6 18 0t18 0 18 0 18 0','#e8f8f4',3));
  const raft=(x,y,k)=>at(x,y,k,[0,1,2,3].map(i=>F(`M${-28+i*3} ${-12+i*5}H${22+i*3}Q${27+i*3} ${-9+i*5} ${22+i*3} ${-7+i*5}H${-28+i*3}z`,i%2?'#b98a4e':'#a5743f',2)).join('')+L('M-14-13L-5 9M12-13L21 9','#efe2c4',3)+L('M0-6V-36',INK,4.4)+L('M0-6V-36','#9a6b3c',2.2)+F('M2-36H20L15-29L20-22H2z','#c0382b',2));
  const table=(x,y,k)=>at(x,y,k,sh(26)+L('M-18 0V-13M18 0V-13M-30 0V-22M-30-9H-22V0M30 0V-22M30-9H22V0',INK,4)+F('M-23-17H23V-12H-23z','#b98a4e',2.2)+`<circle cx="-9" cy="-19" r="4" fill="#efe2c4" stroke="${INK}" stroke-width="1.600"/><circle cx="8" cy="-19" r="4" fill="#c0382b" stroke="${INK}" stroke-width="1.600"/>`);
  const bell=(x,y,k)=>at(x,y,k,L('M-16 0V-38H16V0',INK,6)+L('M-16 0V-38H16V0','#9a6b3c',3)+F('M-9-14Q-7-19-7-26Q0-36 7-26Q7-19 9-14z','#e0b04a',2.2)+S('M2-31Q7-29 7-26Q7-19 9-14H3z','#a87a24')+`<circle cx="0" cy="-12" r="2.600" fill="${INK}"/>`);
  const crates=(x,y,k)=>at(x,y,k,sh(22)+F('M-20 0V-18H-1V0z','#b98a4e',2.2)+F('M1 0V-16H19V0z','#a5743f',2.2)+F('M-11-18V-34H7V-18z','#c79a5c',2.2)+L('M-20-18L-1 0M1-16L19 0M-11-34L7-18','#7a532c',2));
  const garden=(x,y,k)=>at(x,y,k,F('M-32 0L-22-20H30L24 0z','#7a532c',2.2)+[-18,-4,10].map(a=>[0,1].map(b=>F(`M${a+b*4} ${-3-b*9}q-6-8 0-10q6 2 0 10z`,'#6fb04a',1.6)).join('')).join(''));
  const wreck=(x,y,k)=>at(x,y,k,F('M-70-6Q-60-34-58-42L10-30L4 4Q-40 10-70-6z','#8a5a34',2.8)+S('M-66-12Q-30-2 6-8L4 4Q-40 10-70-6z','#5c3a22')+F('M20-2L30-34L66-40Q64-14 52 4Q34 8 20-2z','#7a4f2e',2.8)+L('M-36-36L-24-88M-44-68L-10-74',INK,6)+L('M-36-36L-24-88M-44-68L-10-74','#9a6b3c',3.2)+F('M-42-67L-12-73L-16-46Q-22-54-28-46Q-34-52-39-44z','#e6d9b8',2.2)+L('M-50-22H-6M30-20H56','#c08a4e',2.4)+L('M-84 6q11-7 22 0t22 0 22 0 22 0 22 0 22 0 22 0','#e8f8f4',4));
  const temple=(x,y,k)=>at(x,y,k,sh(46)+F('M-46 0L-40-14H40L46 0z','#8e9187',2.6)+F('M-34-14L-28-30H28L34-14z','#9da096',2.6)+F('M-22-30L-18-56H18L22-30z','#aeb1a5',2.6)+F('M-26-56H26L20-66H-20z','#8e9187',2.6)+S('M8-56H18L22-30L28-30L34-14L40-14L46 0H14z','#6f7369')+F('M-8-30V-46Q0-54 8-46V-30z','#231d26',2)+L('M-40-14Q-32-4-36 0M-20-56Q-26-44-22-34','#4c8f45',3.4));
  const totem=(x,y,k)=>at(x,y,k,sh(10)+[['#a83a22',0],['#d9a93c',-16],['#4f9a94',-32]].map(q=>F(`M-9 ${q[1]}V${q[1]-15}H9V${q[1]}z`,q[0],2)+S(`M-5 ${q[1]-11}h4v3h-4zM1.500 ${q[1]-11}h4v3h-4zM-4 ${q[1]-5}h8v2h-8z`,'#231d1c')).join('')+F('M-18-46L0-42L18-46L9-34H-9z','#4f9a94',2));
  const fort=(x,y,k,down)=>at(x,y,k,sh(62)+[-46,46].map(a=>F(`M${a-9} 0V-44H${a+9}V0z`,'#9a6b3c',2.4)+F(`M${a-15}-42L${a}-60L${a+15}-42z`,'#d8b45c',2.4)).join('')+Array.from({length:8},(_,i)=>F(`M${-37+i*9.300} 0V-24L${-32+i*9.300}-31L${-27.700+i*9.300}-24V0z`,i%2?'#a87a45':'#8c6236',2)).join('')+F('M-9 0V-18H9V0z','#2e211a',2)+L('M0-30V-68',INK,4.4)+L('M0-30V-68','#9a6b3c',2.2)+F(down?'M1-68H24V-52H1z':'M1-68L26-62L1-53z',down?'#f6ead0':'#c0382b',2.2));
  const volcano=(x,y,k)=>smoke(x+6*k,y-128*k,k*1.9)+at(x,y,k,F('M-100 0Q-44-50-26-128Q0-120 26-128Q46-48 104 0Q0 22-100 0z','#6d5a52',3)+S('M10-124Q20-125 26-128Q46-48 104 0Q60 10 22 11Q40-40 10-124z','#4d3f3c')+F('M-26-128Q0-138 26-128Q0-117-26-128z','#f08a24',2.4)+[['M-10-124Q-16-84-34-46',9],['M6-122Q16-80 6-22',12],['M18-124Q36-92 44-58',7]].map(q=>L(q[0],INK,q[1]+4)+L(q[0],'#d8431e',q[1])+L(q[0],'#ffa23a',q[1]*.45)).join(''));
  const lava=(d,w)=>L(d,'#2a1c1a',w+7)+L(d,'#d8431e',w)+L(d,'#ffae3f',w*.42);
  const seaRock=(x,y,k)=>at(x,y,k,L('M-24 4q8-6 16 0t16 0 16 0','#e8f8f4',5))+rock(x,y,k,'#7d8486');
  const PUFF='M-52 14Q-70-2-52-18Q-50-42-24-38Q-6-58 18-42Q46-46 50-20Q72-10 58 12Q40 28 18 18Q-4 32-22 18Q-40 26-52 14z';
  const puff=(x,y,k,t)=>at(x,y,k,`<path d="${PUFF}" fill="${t?'#c0cccf':'#cbd5d6'}" stroke="#a3b2b8" stroke-width="1.600"/>`+S('M-44-12Q-42-34-22-31Q-6-48 14-36Q-6-30-14-18Q-32-24-44-12z','#dfe6e5'));

  // ---------- ground
  function field(o){const p=[o.start].concat(o.stops),pts=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let t=0;t<1;t+=.05){const u=1-t;pts.push([0,1].map(k=>u*u*u*b[k]+3*u*u*t*(b[k]+(c[k]-a[k])/6)+3*u*t*t*(c[k]-(d[k]-b[k])/6)+t*t*t*c[k]))}}
    o.pts=pts;const z=o.stops.map(s=>[s[0]-o.free*1.1,s[1]-o.free*1.5,s[0]+o.free*1.1,s[1]+o.free*1.3]).concat(Object.values(o.boss).map(b=>[b[0]-b[2]*.36,b[1]-b[2],b[0]+b[2]*.36,b[1]+6]),o.signs.map(s=>[s[0]-95*o.sk,s[1]-44*o.sk,s[0]+95*o.sk,s[1]+4]),o.keep||[]);
    o.clear=(x0,y0,x1,y1)=>!pts.some(q=>q[0]>x0-o.pave&&q[0]<x1+o.pave&&q[1]>y0-o.pave&&q[1]<y1+o.pave*.8)&&!z.some(q=>x0<q[2]&&x1>q[0]&&y0<q[3]&&y1>q[1])}
  const inside=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!==p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
  const line=p=>'M'+p.map(q=>n1(q[0])+' '+n1(q[1])).join('L');
  function build(o){field(o);let base=null,still=null;const k=o.k;
    const spit=line(o.pts.slice(o.spitFrom*20)),coast=smooth(o.coast),grass=smooth(o.grass);
    o.under=()=>{const G=PLACE.grown,W=G.won,r=rng(o.seed);
      if(!base){const ring=(c,w)=>L(coast,c,w)+L(spit,c,w+o.spit);
        base=`<rect x="-900" y="-900" width="${o.w+1800}" height="${o.h+1800}" fill="${o.bleed}"/>`;
        for(let i=0;i<o.waves;i++){const x=r()*(o.w+700)-350,y=r()*(o.h+500)-250;base+=L(`M${n1(x)} ${n1(y)}q9-7 18 0t18 0`,'#5fb7bf',3)}
        base+=ring('#3aa0aa',120*k)+ring('#63bfc0',74*k)+ring('#e2f5ea',30*k)+ring(INK,8)+L(spit,'#ecd6a0',o.spit)+S(coast,'#ecd6a0')+`<clipPath id="swi${o.seed}"><path d="${grass}"/></clipPath>`+L(grass,'#d9bd7c',22*k)+S(grass,'#8db95a')+`<g clip-path="url(#swi${o.seed})">`+o.tints.map(q=>S(smooth(q[1]),q[0])).join('')+(o.lava||[]).map(d=>lava(d,13*k)).join('')+'</g>'+L(grass,INK,2);
        for(let i=0;i<o.waves*2;i++){const x=r()*o.w,y=r()*o.h;if(inside(o.coast,x,y)&&!inside(o.grass,x,y))base+=S(`M${n1(x)} ${n1(y)}h5v3h-5z`,'#cfae6c')}
        still=o.things(o).slice();const used=still.concat(Object.values(o.gifts).flat().map(q=>({x:q[1],y:q[2],w:28*k*q[3],h:44*k*q[3]})));
        for(let t=0;t<o.tries;t++){const x=r()*o.w,y=30+r()*(o.h-40),q=k*(.85+r()*.45),g=inside(o.grass,x,y),s=inside(o.coast,x,y),b=r();if(!s||!inside(o.coast,x-12*q,y+4)||!inside(o.coast,x+12*q,y+4)||!o.clear(x-17*q,y-46*q,x+17*q,y+4))continue;
          if(used.some(u=>Math.abs(u.x-x)<u.w*.85+12*q&&y>u.y-u.h*.5&&y-40*q<u.y+5))continue;const a=o.region(x,y);
          const c=!g?(b<.3?palm(x,y,q,b<.15):b<.36?rock(x,y,q*.6):''):a===0?(b<.55?palm(x,y,q,b<.27):b<.85?tree(x,y,q,'#5f9e46',b<.7):bush(x,y,q,'#6aa84c')):a===1?(b<.86?tree(x,y,q,b<.4?'#3a7150':'#2f6048',b<.6):b<.93?dead(x,y,q):bush(x,y,q,'#3a7150')):b<.3?rock(x,y,q*.8,'#6e6560'):b<.46?dead(x,y,q):b<.72?palm(x,y,q,b<.6):b<.9?bush(x,y,q,'#6f8a45'):'';
          if(c){still.push({y,s:c});used.push({x,y,w:11*q,h:38*q})}}
        still.sort((a,b)=>a.y-b.y)}
      const all=still.slice();Object.keys(o.gifts).forEach(id=>{if(W[id])o.gifts[id].forEach(q=>all.push({y:q[2],s:GIFT[q[0]](q[1],q[2],k*q[3])}))});
      if(W.n4)all.forEach(q=>{if(q.fort)q.s=fort(q.x,q.y,q.k,1)});
      let h=base+all.sort((a,b)=>a.y-b.y).map(q=>q.s).join('');
      // what we have not seen yet lies in fog; the road shows through it like a line on a sketch
      const fr=rng(o.seed+9),st=66*k;for(let y=-20;y<o.h+60;y+=st*.62)for(let x=-40;x<o.w+60;x+=st*1.35){const a=o.region(x,y),jx=(fr()-.5)*st*.6,jy=(fr()-.5)*st*.4,t=fr();if(a+1>G.act&&(a<3||t<.62))h+=puff(x+jx,y+jy,k*(.95+t*.35),t<.5)}
      return h};
    o.over=()=>'';return o}
  const GIFT={pots,lean,hut,pile:(x,y,k)=>pile(x,y,k,1),table,crates,cross,lamp,fence,boat:(x,y,k)=>boat(x,y,k,1),life:(x,y,k)=>boat(x,y,k,0),raft,bell,garden,totem};
  const Pc={grown:{won:{},act:1},art:{palm,tree,bush,dead,rock,peak,hut,lean,flame,pots,pile,smoke,fence,cross,lamp,boat,raft,table,bell,crates,garden,wreck,temple,totem,fort,volcano,lava,seaRock,puff,smooth,rng,at}};
  Pc.wide=build({w:2048,h:1000,k:1.25,seed:11,free:46,pave:32,sk:1.1,waves:90,tries:2600,bleed:'#2b8c9a',spitFrom:11,spit:104,
    start:[60,820],stops:[[190,735],[330,610],[205,450],[375,300],[570,395],[655,590],[815,480],[935,270],[1090,400],[1150,625],[1335,560],[1500,395],[1610,590],[1770,470],[1890,650]],
    signs:[[300,900],[730,850],[1180,860],[1740,860]],boss:{3:[212,172,140],6:[925,610,150],10:[1455,700,150],14:[1960,470,170]},
    coast:[[40,700],[20,560],[70,380],[170,240],[330,130],[560,150],[760,90],[1000,60],[1240,90],[1440,190],[1530,360],[1500,520],[1540,680],[1440,820],[1200,890],[940,870],[700,900],[440,930],[180,910],[20,850]],
    grass:[[150,560],[130,430],[230,290],[350,190],[560,210],[770,140],[1000,110],[1220,140],[1390,230],[1455,370],[1430,520],[1460,660],[1380,760],[1180,820],[940,800],[700,820],[560,760],[430,640],[290,520],[200,560]],
    tints:[['#5d9059',[[500,60],[700,40],[860,120],[900,330],[960,560],[880,900],[640,960],[510,760],[560,560],[470,330]]],['#4d8058',[[600,200],[790,170],[830,360],[880,560],[820,820],[660,820],[590,620],[560,380]]],['#b09a6c',[[900,20],[1200,40],[1560,120],[1560,900],[1200,960],[960,900],[1010,620],[930,400]]],['#8f7a62',[[1000,60],[1260,80],[1420,230],[1330,330],[1200,350],[1060,300],[980,200]]]],
    lava:['M1240 250Q1290 330 1240 400T1300 480','M1200 260Q1130 300 1010 330'],
    region:(x,y)=>x<505+Math.sin(y/70)*26?0:x<905+Math.sin(y/80+1)*34?1:x<1470+Math.sin(y/90)*20?2:3,
    keep:[[330,640,560,860],[1690,150,2048,330]],
    things:o=>[{x:1215,y:270,w:110,h:170,s:volcano(1215,270,1.150)},{x:700,y:330,w:60,h:90,s:temple(700,335,1.300)},{x:1320,y:745,w:80,h:90,k:1.350,fort:1,s:fort(1320,750,1.350)},{x:1010,y:745,w:40,h:50,s:hut(1010,745,1.150)},{x:1075,y:770,w:14,h:50,s:totem(1078,770,1.150)},{x:610,y:235,w:60,h:90,s:peak(620,240,1.200)},{x:440,y:190,w:10,h:10,s:peak(790,215,1)},
      {x:1850,y:290,w:90,h:100,s:wreck(1850,290,1.450)}].concat([[1660,300],[1960,330],[1690,740],[1560,250],[1990,800],[1590,905],[1720,340],[50,300],[90,95],[1500,900]].map((q,i)=>({x:q[0],y:q[1],w:20,h:26,s:seaRock(q[0],q[1],1.1+i%3*.35)}))),
    gifts:{c1:[['pots',455,770,1]],c2:[['lean',385,730,1]],c3:[['crates',520,800,.9]],c4:[['pile',290,235,1.1]],c5:[['cross',610,480,1]],c6:[['lamp',760,350,1],['cross',560,660,1]],c7:[['cross',740,700,1],['cross',885,400,1],['cross',480,480,1]],n1:[['fence',400,850,1]],n2:[['boat',110,960,1.2]],n3:[['table',550,730,1]],n4:[['bell',335,790,1]],c8:[['pile',1430,290,1.2]],c9:[['hut',470,690,1.1],['garden',575,860,.9]],n5:[['raft',1752,668,1.1]],c10:[['life',1790,780,1.4]]}});
  Pc.tall=build({w:402,h:2060,k:.78,seed:23,free:33,pave:24,sk:.9,waves:80,tries:2600,bleed:'#2b8c9a',spitFrom:11,spit:78,
    start:[70,2040],stops:[[118,1950],[285,1835],[125,1710],[262,1590],[110,1465],[285,1345],[140,1220],[285,1095],[120,975],[285,860],[135,735],[285,605],[130,470],[280,340],[140,205]],
    signs:[[290,1985],[95,1548],[98,1112],[280,490]],boss:{3:[350,1512,92],6:[262,1255,96],10:[262,765,96],14:[272,215,110]},
    coast:[[-60,2110],[-40,1900],[20,1780],[-10,1600],[15,1400],[-5,1200],[25,1000],[0,840],[20,700],[110,625],[240,640],[350,660],[405,800],[385,1000],[415,1200],[405,1390],[300,1430],[270,1500],[330,1550],[412,1640],[385,1800],[400,1960],[440,2110]],
    grass:[[120,2030],[200,1890],[70,1800],[45,1600],[60,1400],[40,1200],[62,1000],[42,850],[70,745],[150,680],[250,690],[325,715],[365,820],[345,1000],[372,1200],[365,1370],[270,1400],[235,1500],[290,1575],[370,1660],[345,1800],[330,1900]],
    tints:[['#4d8058',[[-40,1520],[120,1540],[260,1500],[460,1540],[460,1060],[250,1150],[120,1120],[-40,1160]]],['#b09a6c',[[-40,1160],[120,1120],[250,1150],[460,1100],[460,600],[-40,600]]],['#8f7a62',[[180,1060],[400,1040],[400,880],[230,900]]]],
    lava:['M200 1000Q240 960 210 920T330 940'],region:(x,y)=>y>1520+Math.sin(x/50)*14?0:y>1140+Math.sin(x/60)*14?1:y>645+Math.sin(x/50)*10?2:3,
    keep:[[215,1660,400,1775],[0,250,130,380]],
    things:o=>[{x:335,y:965,w:54,h:90,s:volcano(322,985,.560)},{x:72,y:1360,w:40,h:60,s:temple(74,1362,.740)},{x:72,y:822,w:40,h:50,k:.58,fort:1,s:fort(72,822,.580)},{x:52,y:890,w:20,h:30,s:hut(60,895,.600)},{x:92,y:850,w:8,h:30,s:totem(200,925,.600)},{x:70,y:330,w:60,h:70,s:wreck(72,350,.820)}].concat([[340,420],[60,560],[350,250],[40,130],[340,90],[200,70],[215,420],[60,250],[370,560]].map((q,i)=>({x:q[0],y:q[1],w:14,h:18,s:seaRock(q[0],q[1],.7+i%3*.22)}))),
    gifts:{c1:[['pots',250,1742,.95]],c2:[['lean',316,1735,.95]],c3:[['crates',368,1760,.8]],c4:[['pile',335,1625,.9]],c5:[['cross',195,1470,.9]],c6:[['lamp',118,1366,.95],['cross',345,1300,.9]],c7:[['cross',60,1240,.9],['cross',345,1230,.9],['cross',62,1655,.9]],n1:[['fence',350,1790,.8]],n2:[['boat',30,2010,1]],n3:[['table',290,1772,.8]],n4:[['bell',200,1790,.9]],c8:[['pile',345,735,.9]],c9:[['hut',362,1705,.9],['garden',340,1880,.8]],n5:[['raft',58,455,1]],c10:[['life',235,110,1.2]]}});
  return Object.assign(Pc,{})})();
if(typeof module!=='undefined')module.exports=PLACE;
