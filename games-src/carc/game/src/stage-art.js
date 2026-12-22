/* ===== The stage of the story (words: journey-story.json). Backdrops: RV_STAGE.back[name](W) = SVG for a box W x 600, the figures stand at y 520 to 590.
   Things to hold: RV_STAGE.prop[name] = SVG for a box of 100 x 100. Drawn with the pieces of the journey map (place.js), so map and stage are one valley. ===== */
window.RV_STAGE=(function(){
  const A=VM_PLACE.art,{S,P,R,E,L,house,tree,cypress,pine,vines,wheat,sheep,fence,wall,gate,priory,mill,stall,boat,rock,bridge,tower,rng,LINE}=A;
  const big=(k,x,y,f)=>`<g transform="translate(${x} ${y}) scale(${k})">${f(0,0)}</g>`;
  const sky=(W,a,b)=>`<linearGradient id="rvs${a.slice(1)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="-20" y="-20" width="${W+40}" height="640" fill="url(#rvs${a.slice(1)})"/>`;
  const hills=(W,y,c,q)=>S(`M-20 ${y}Q${W*.2} ${y-60*q} ${W*.45} ${y-8}T${W+20} ${y-22*q}V640H-20z`,c,1.6);
  const ground=(W,c)=>{let s=R(-20,452,W+40,190,c);const k=150;s+=`<g stroke="${A.dark(c,.3)}" stroke-width="2.5" fill="none"><path d="M-20 452H${W+20}M-20 520H${W+20}"/>`;for(let x=W/2%k-k;x<W+k;x+=k)s+=`<path d="M${x} 452L${W/2+(x-W/2)*1.5} 640"/>`;return s+'</g>'};   // the floor is laid tiles
  const day=(W,g)=>sky(W,'#cfe0d6','#f7e7c0')+hills(W,350,'#c3c98a',1)+hills(W,410,'#a9b96c',.7)+ground(W,g||'#b3bf6d');
  const stars=(W)=>{const r=rng(9);let s='';for(let i=0;i<46;i++)s+=`<circle cx="${(r()*W).toFixed(0)}" cy="${(r()*260).toFixed(0)}" r="${(1.2+r()*1.8).toFixed(1)}" fill="#f7e7b0"/>`;return s};
  const inside=(W,w,f)=>{let s=R(-20,-20,W+40,490,w);for(let y=40;y<450;y+=62)for(let x=(y/62|0)%2*46-40;x<W;x+=92)s+=L(`M${x} ${y}h34`,A.dark(w,.16),3);s+=R(-20,446,W+40,200,f)+L(`M-20 446H${W+20}`,LINE,3);for(let x=-10;x<W;x+=120)s+=L(`M${W/2+(x-W/2)} 448L${W/2+(x-W/2)*1.4} 640`,A.dark(f,.3),2.5);return s};
  const wind=(x,y,c)=>S(`M${x-34} ${y}v-70a34 38 0 0 1 68 0v70z`,c,4)+L(`M${x} ${y-106}v106M${x-34} ${y-50}h68`,LINE,4);
  const back={
    fence:W=>day(W)+big(2,W*.12,430,(x,y)=>mill(x,y,1))+big(2.4,W*.86,440,(x,y)=>house(x-26,y,34,28,'#f1e2c2','#b24a2c',{smoke:1}))+big(1.9,W*.62,436,(x,y)=>tree(x,y,1.2,'#7a963f'))+big(2.1,W*.3,470,(x,y)=>fence(x,y,Math.max(4,Math.round(W*.42/34)))),
    field:W=>day(W,'#c4be76')+big(2.1,W*.08,436,(x,y)=>wheat(x,y,W*.17,4))+big(2.1,W*.56,436,(x,y)=>wheat(x,y,W*.19,4))+big(2.2,W*.44,440,(x,y)=>sheep(x,y)+sheep(x+28,y-6))+big(1.9,W*.92,432,(x,y)=>tree(x,y,1.2)),
    priory:W=>day(W)+big(2.3,W*.46,440,(x,y)=>priory(x,y,1))+big(2,W*.1,440,(x,y)=>cypress(x,y,1.2)+cypress(x+24,y,1))+big(2,W*.9,440,(x,y)=>cypress(x,y,1.2)+cypress(x-24,y,1))+big(1.9,W*.72,452,(x,y)=>vines(x,y,60,2,'#7f9c42')),
    river:W=>sky(W,'#cfe0d6','#f7e7c0')+hills(W,340,'#b9c68a',1)+R(-20,352,W+40,110,'#5b9fc6')+[...Array(Math.ceil(W/120))].map((_,i)=>L(`M${i*120+20} ${380+i%3*22}q14 -9 28 0t28 0`,'#a8d3ea',4)).join('')+big(2.6,W*.55,420,(x,y)=>boat(x,y,'#a8492f'))+big(2,W*.1,350,(x,y)=>tree(x,y,1.1,'#5f8d4c'))+big(2,W*.88,350,(x,y)=>house(x-14,y,28,22,'#f1e2c2','#c65f38'))+ground(W,'#a4bb6d'),
    bridge:W=>sky(W,'#cfe0d6','#f7e7c0')+hills(W,330,'#b9c68a',1)+R(-20,352,W+40,110,'#5b9fc6')+big(2.6,W*.5,396,(x,y)=>bridge(x,y,Math.max(178,Math.min(300,W*.24))))+big(1.7,W*.12,376,(x,y)=>gate(x,y))+ground(W,'#a4bb6d'),
    tavern:W=>inside(W,'#e2c39a','#a8733f')+wind(W*.2,300,'#bcd9d6')+wind(W*.8,300,'#bcd9d6')+R(W*.5-120,300,240,146,'#8a5a30',4)+R(W*.5-134,286,268,22,'#b87a42',4)+[-80,-30,24,76].map((q,i)=>R(W*.5+q-13,246,26,40,['#c98a4c','#7f9c42','#c98a4c','#6c3a6e'][i],3)).join('')+L(`M${W*.5} -20V70`,LINE,4)+E(W*.5,92,26,24,'#ffd766',4),
    market:W=>day(W,'#c4be76')+big(1.9,W*.5,424,(x,y)=>wall(x-150,y,120)+gate(x,y)+wall(x+30,y,120))+big(2.7,W*.12,462,(x,y)=>stall(x-20,y,'#c0342c'))+big(2.7,W*.82,462,(x,y)=>stall(x-20,y,'#3f76a8')),
    hall:W=>inside(W,'#8d7f8c','#5b4a48')+wind(W*.18,310,'#d9a24a')+wind(W*.82,310,'#d9a24a')+S(`M${W*.5-64} 40h128v220l-64 44l-64 -44z`,'#33283a',4)+big(1.5,W*.5,220,(x,y)=>tower(x,y,.55)),
    hill:W=>sky(W,'#47506f','#d99a6a')+stars(W)+hills(W,350,'#5f7058',1.2)+big(1.35,W*.76,340,(x,y)=>tower(x,y,1))+hills(W,420,'#6b7d62',.8)+big(2.2,W*.12,446,(x,y)=>pine(x,y,1.3)+pine(x+26,y,1))+big(1.9,W*.5,450,(x,y)=>rock(x,y,1.2))+ground(W,'#76876a'),
    night:W=>sky(W,'#2b3252','#6d6a86')+stars(W)+hills(W,360,'#46535a',1.2)+big(1.1,W*.8,336,(x,y)=>tower(x,y,1))+hills(W,420,'#55675a',.8)+ground(W,'#66785c'),
    tower:W=>inside(W,'#77727f','#5b4a48')+wind(W*.16,300,'#2b3252')+wind(W*.84,300,'#2b3252')+`<radialGradient id="rvglow"><stop offset="0" stop-color="#ffe58c" stop-opacity=".9"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient><circle cx="${W*.5}" cy="170" r="250" fill="url(#rvglow)"/>`+`<g transform="translate(${W*.5-75} 90) scale(1.5)">${lamp}</g>`
  };
  const lamp=L('M50 4V16',LINE,4)+S('M28 28Q50 4 72 28z','#5d5a68',3)+R(30,28,40,52,'#ffd75f',3)+S('M50 38Q64 54 57 66Q50 74 43 66Q38 54 50 38z','#e8792c',2)+L('M40 28V80M60 28V80',LINE,2.4)+R(24,80,52,12,'#5d5a68',3);
  const paper=(d)=>S(d||'M20 10H80V90H20z','#f6e9cc',3);
  const prop={lamp,   // the map: she holds it upside down from the first scene on, the houses stand on their heads
    map:'<g transform="rotate(180 50 50)">'+S('M6 20L36 12L64 20L94 12V80L64 88L36 80L6 88z','#ecdcb6',3)+L('M36 12V80M64 20V88',LINE,2)+L('M14 70C30 40 52 74 84 30','#5b9fc6',6)+P([[24,40],[32,28],[40,40]],'#c65f38',2)+P([[66,64],[74,52],[82,64]],'#c65f38',2)+'</g>',
    box:P([[10,40],[24,26],[94,26],[80,40]],'#d79d60',3)+R(10,40,70,46,'#b87a42',3)+P([[80,40],[94,26],[94,72],[80,86]],'#8a5a30',3)+L('M10 55H80M10 71H80',LINE,2)+R(28,48,34,24,'#f6e9cc',2.4)+L('M34 56H56M34 64H50','#c0342c',3),
    letter:R(8,24,84,56,'#f6e9cc',3)+L('M10 27L50 56L90 27',LINE,3)+E(50,57,10,10,'#a83c22',2.4),
    list:paper()+[28,44,60,76].map((y,i)=>L(`M42 ${y}H70`,LINE,3)+L(`M28 ${y-2}l4 5l7 -10`,'#5c7f2f',3.4)).join(''),
    book:S('M8 22Q30 12 50 24Q70 12 92 22V80Q70 70 50 82Q30 70 8 80z','#f6e9cc',3)+L('M50 24V82',LINE,3)+[36,48,60].map(y=>L(`M17 ${y}q14 -5 25 2M58 ${y+2}q12 -7 25 -2`,'#8b6a3e',2.4)).join(''),
    deed:S('M20 14H80Q88 14 88 22H30V80Q30 90 22 90Q14 90 14 80V22Q14 14 20 14z','#ecdcb6',3)+S('M30 22H80V86H22Q30 86 30 78z','#f6e9cc',3)+[36,48].map(y=>L(`M40 ${y}H70`,'#8b6a3e',3)).join('')+E(60,70,9,9,'#a83c22',2.4),
    mug:L('M68 40h10q12 0 12 14t-14 14h-8',LINE,6)+R(20,30,50,58,'#b87a42',3)+L('M36 31V87M53 31V87',LINE,2)+R(18,42,54,6,'#8a8592',2)+S('M16 32Q14 18 28 20Q34 8 46 16Q58 8 62 20Q76 18 74 32z','#fffaf0',3),
    hammer:`<g transform="rotate(32 50 50)">${R(45,30,10,62,'#c98a4c',3)}${R(22,12,56,26,'#8a8592',3)}${R(16,16,10,18,'#aaa59d',3)}</g>`,
    hog:L('M30 66v16M42 68v16M60 68v16M72 66v16',LINE,6)+S('M14 50Q16 30 42 28Q74 24 84 42Q92 58 78 68Q54 78 28 70Q14 64 14 50z','#e3a08e',3)+S('M20 34l-6 -14l18 8z','#d98a78',2.6)+R(6,48,14,14,'#d98a78',2.6)+E(28,44,2.6,3,LINE)+E(11,55,1.6,2,LINE)+L('M84 42q12 -8 8 6q-4 6 -6 -2',LINE,3)};
  return {back,prop};
})();
