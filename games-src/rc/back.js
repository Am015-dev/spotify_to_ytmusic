// ---------- what stands behind the people of the story, from the same pieces as the map (place.js) ----------
// BACK(name, w, h) -> {box, svg} for a stage of w x h: 100 units high, as wide as it needs; the people stand with their feet at y 80 to 96
const BACK=(()=>{
  let N=1;   // narrow stage: smaller palms
  const A=PLACE.art,{INK,F,S,L,dk,lt,n1}=FOLK;
  const sky=(W,a,b,c)=>S(`M-2-2H${n1(W+2)}V102H-2z`,a)+S(`M-2 24Q${n1(W*.3)} 14 ${n1(W*.55)} 24T${n1(W+2)} 20V102H-2z`,b)+S(`M-2 42Q${n1(W*.25)} 34 ${n1(W*.6)} 43T${n1(W+2)} 38V102H-2z`,c);
  const cloud=(x,y,k)=>A.at(x,y,k*.3,S('M-52 14Q-70-2-52-18Q-50-42-24-38Q-6-58 18-42Q46-46 50-20Q72-10 58 12z','#fffaf0'));
  const sea=(W,y,c,h)=>S(`M-2 ${y}H${n1(W+2)}V102H-2z`,c)+S(`M-2 ${y}H${n1(W+2)}V${y+3}H-2z`,lt(c,.25))+Array.from({length:Math.round(W/11)},(_,i)=>L(`M${n1(i*11+(i*7%5))} ${n1(y+5+(i*13%(h||14)))}q2.500-2 5 0t5 0`,lt(c,.45),.8)).join('');
  const shore=(W,y,c)=>F(`M-4 ${y+3}Q${n1(W*.2)} ${y-3} ${n1(W*.45)} ${y+1}T${n1(W+4)} ${y-2}V104H-4z`,'#e2f5ea',0)+F(`M-4 ${y+6}Q${n1(W*.2)} ${y} ${n1(W*.45)} ${y+4}T${n1(W+4)} ${y+1}V104H-4z`,c||'#ecd6a0',.8);
  const ground=(W,y,c)=>F(`M-4 ${y+2}Q${n1(W*.25)} ${y-3} ${n1(W*.5)} ${y+1}T${n1(W+4)} ${y-1}V104H-4z`,c,.8)+S(`M-4 ${y+15}Q${n1(W*.3)} ${y+9} ${n1(W*.6)} ${y+14}T${n1(W+4)} ${y+12}V104H-4z`,dk(c,.07))+Array.from({length:Math.round(W/9)},(_,i)=>S(`M${n1((i*37%100)/100*W)} ${n1(y+5+(i*17%18))}h3v1h-3z`,dk(c,.2))).join('');
  const wall=(W,y,cs,k,n)=>Array.from({length:Math.round(W/(n||11))+2},(_,i)=>A.tree(i*(n||11)-4,y+(i*7%5),k*(.9+(i*5%4)*.09),cs[i%cs.length],i%2)).join('');
  const hills=(W,y,c)=>F(`M-4 ${y}Q${n1(W*.14)} ${y-16} ${n1(W*.3)} ${y-5}T${n1(W*.62)} ${y-9}T${n1(W+4)} ${y-6}V102H-4z`,c,.8);
  const stars=W=>Array.from({length:26},(_,i)=>`<circle cx="${n1((i*37%100)/100*W)}" cy="${(i*53%40)+2}" r="${i%3?.5:.8}" fill="#fff6dc"/>`).join('');
  const moon=(x,y)=>`<circle cx="${n1(x)}" cy="${y}" r="7" fill="#fff3cc"/><circle cx="${n1(x-2)}" cy="${y-1}" r="1.500" fill="#ead9a4"/><circle cx="${n1(x+2.500)}" cy="${y+2}" r="1" fill="#ead9a4"/>`;
  const G1=['#3a7150','#2f6048','#467f55'],J=['#5f9e46','#4c8a42','#6aa84c'],DAY=['#8fd0dd','#aedde2','#cdeae4'],EVE=['#e39a63','#efba7c','#f8dba6'],NIGHT=['#1f3150','#294063','#355075'],SEA='#3aa0aa';
  const day=W=>sky(W,...DAY)+cloud(W*.22,14,1)+cloud(W*.74,10,.8);
  const palm=(x,y,k,f)=>A.palm(x,y,k*N,f);
  const wide=W=>W>120;
  const B={
    wreck:W=>day(W)+sea(W,48,SEA)+A.wreck(W*.6,58,.5)+A.seaRock(W*.36,58,.4)+A.seaRock(W*.86,55,.5)+shore(W,68)+palm(W*.05,84,1.500)+A.crates(W*.93,82,.7)+palm(W*.98,76,1.200,1),
    beach:W=>day(W)+sea(W,50,SEA)+A.seaRock(W*.62,59,.4)+shore(W,66)+palm(W*.05,80,1.500)+palm(W*.14,74,1.100,1)+palm(W*.96,80,1.600,1)+A.lean(W*.5,79,.8)+(wide(W)?A.crates(W*.86,77,.6):''),
    hill:W=>sky(W,...EVE)+sea(W,46,'#5a9fa6')+`<g transform="translate(${n1(W*.64)} 53) scale(.13)">${''}<g transform="translate(-60 -190)">${FOLK.body('horizon')}</g></g>`+ground(W,66,'#8db95a')+A.pile(W*.33,80,.95,0)+palm(W*.05,80,1.500)+A.tree(W*.95,78,1.200,J[0]),
    wood:W=>S(`M-2-2H${n1(W+2)}V102H-2z`,'#a9c7b8')+wall(W,58,['#7ea893','#749e8a'],1,10)+S(`M-2 48Q${n1(W*.3)} 40 ${n1(W*.6)} 49T${n1(W+2)} 46V60H-2z`,'#cfdcd8',.75)+wall(W,68,G1,.86,10)+ground(W,66,'#6f9a5c')+A.dead(W*.05,82,1.300)+A.bush(W*.95,82,1.100,G1[0])+S(`M-2 70Q${n1(W*.3)} 66 ${n1(W*.6)} 71T${n1(W+2)} 69V74H-2z`,'#dfe8e4',.5),
    temple:W=>S(`M-2-2H${n1(W+2)}V102H-2z`,'#6f9184')+wall(W,62,['#3f6b56','#376150'],1.050,10)+A.temple(W*.5,76,1.050)+ground(W,73,'#5f8553')+A.dead(W*.07,84,1.300)+A.dead(W*.94,82,1.100)+S(`M-2 74Q${n1(W*.3)} 70 ${n1(W*.6)} 75T${n1(W+2)} 73V78H-2z`,'#dfe8e4',.45),
    cliff:W=>day(W)+sea(W,40,SEA,24)+A.wreck(W*.52,58,.5)+A.seaRock(W*.76,60,.7)+`<g transform="translate(${n1(W*.76)} 53.500) scale(.055)"><g transform="translate(-60 -192)">${FOLK.full('ada')}</g></g>`+ground(W,70,'#a9b56a')+A.rock(W*.05,84,1.200)+A.cross(W*.95,80,.9),
    smoke:W=>sky(W,...EVE)+A.volcano(W*.56,68,.43)+hills(W,68,'#7f8f55')+ground(W,69,'#b09a6c')+A.totem(W*.08,83,.8)+A.dead(W*.9,82,1.200)+A.rock(W*.97,86,1,'#6e6560'),
    lava:W=>sky(W,'#7f3f3a','#a9553f','#cf7747')+A.volcano(W*.5,66,.44)+hills(W,69,'#4b4038')+A.lava(`M${n1(W*.5)} 62Q${n1(W*.42)} 72 ${n1(W*.18)} 74T-4 80`,3.400)+ground(W,73,'#5f5148')+A.dead(W*.06,84,1.200)+A.dead(W*.95,83,1.300)+A.boat(W*.78,76,.55,1),
    village:W=>day(W)+wall(W,60,J,.86,10)+ground(W,64,'#c4a96c')+A.hut(W*.16,76,.85)+A.hut(W*.84,76,.85)+(wide(W)?A.hut(W*.5,72,.65)+A.totem(W*.34,76,.7)+A.totem(W*.66,76,.7):A.totem(W*.5,75,.8)),
    fort:W=>sky(W,...NIGHT)+stars(W)+moon(W*.82,16)+wall(W,62,['#2c4c46','#26433f'],.86,10)+A.fort(W*.5,76,.86)+ground(W,73,'#8a7550')+A.totem(W*.08,82,.9)+A.totem(W*.93,82,.9)+(wide(W)?A.flame(W*.24,80,.6)+A.flame(W*.77,80,.6):''),
    storm:W=>sky(W,'#42566b','#526a7e','#667f90')+cloud(W*.2,12,1.300).replace('#fffaf0','#8496a3')+cloud(W*.55,8,1.500).replace('#fffaf0','#778a98')+cloud(W*.88,14,1.200).replace('#fffaf0','#8496a3')+sea(W,48,'#2f7482')+A.seaRock(W*.7,58,.5)+shore(W,67,'#cfb888')+A.pile(W*.33,80,.8,1)+palm(W*.05,82,1.500)+Array.from({length:Math.round(W/6)},(_,i)=>L(`M${n1(i*6.300+3)} ${i*29%60+6}l-2 6`,'#c9dbe2',.5)).join(''),
    camp:W=>sky(W,...NIGHT)+stars(W)+moon(W*.14,15)+sea(W,50,'#2b5f78')+ground(W,64,'#c9b27c')+A.hut(W*.14,77,.9)+A.lean(W*.88,77,.9)+`<circle cx="${n1(W*.5)}" cy="68" r="24" fill="#ffb84a" opacity=".22"/>`+A.pots(W*.5,78,.75)+(wide(W)?A.table(W*.7,76,.55)+A.fence(W*.31,74,.55):''),
    reef:W=>day(W)+sea(W,46,SEA)+A.seaRock(W*.7,57,.9)+A.wreck(W*.42,55,.36)+A.raft(W*.14,66,.6)+shore(W,69)+A.crates(W*.94,81,.7)+palm(W*.03,82,1.300),
    boat:W=>sky(W,...EVE)+`<circle cx="${n1(W*.5)}" cy="48" r="11" fill="#fff0c0"/>`+sea(W,48,'#4b98a2')+A.boat(W*.52,66,1.150,1)+A.seaRock(W*.9,57,.6)+shore(W,69)+palm(W*.04,82,1.500)+palm(W*.98,80,1.400,1)};
  // the pens of the pieces are drawn for the map: thinner here, and a veil of air keeps the people in front
  const thin=s=>s.replace(/(fill="#[0-9a-f]+" stroke="#2b2320" stroke-width=")([\d.]+)/g,(m,a,v)=>a+n1(v*.42));
  return (name,w,h)=>{const W=100*w/h;N=W<120?.62:1;return {box:[W,100],svg:thin((B[name]||B.beach)(W))+S(`M-2-2H${n1(W+2)}V102H-2z`,name==='fort'||name==='camp'||name==='storm'?'#27406a':'#fff3d6',.13)}}})();
