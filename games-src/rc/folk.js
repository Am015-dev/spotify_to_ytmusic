// ---------- the people and things of the journey, inked like the painted portraits (media/camp-*.webp). Words: journey-story.json ----------
// FOLK.actor(who) for the shared stage (shell/gx-story.js), FOLK.src(who, mood) a cut-out for the map, FOLK.thing(name), FOLK.ink the pen of map and backdrops
const FOLK=(()=>{
  const INK='#2b2320',n1=v=>Math.round(v*10)/10;
  const hex=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(a,b,t)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const dk=(c,t)=>mix(c,'#1c1a2a',t),lt=(c,t)=>mix(c,'#fff3d2',t);
  const F=(d,f,w)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w==null?3:w}" stroke-linejoin="round" stroke-linecap="round"/>`,   // an inked shape
    S=(d,f,o)=>`<path d="${d}" fill="${f}"${o?` opacity="${o}"`:''}/>`,                                                                           // a tone inside it
    L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c||INK}" stroke-width="${w||3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // box 120 x 196, feet at 192, looking right. skin, hair, shirt, trousers, sleeve
  const WHO={carpenter:{s:'#e3a878',h:'#6b4427',c:'#a98a55',t:'#6d5636',n:'#8a5a2b'},cook:{s:'#eeb08a',h:'#a79c8c',c:'#a9a79c',t:'#5d6470',n:'#a63f27'},explorer:{s:'#dda274',h:'#4a2f1e',c:'#5a4a38',t:'#4b4a3e',n:'#2f6f6a'},
    soldier:{s:'#b9794e',h:'#3a2a20',c:'#c0382b',t:'#e6dcc2',n:'#4b5563'},friday:{s:'#a8683f',h:'#1d1a20',c:'#a8683f',t:'#c79a5c',n:'#8f5f20'},ada:{s:'#efbd96',h:'#7a4a2b',c:'#3f78a8',t:'#6b5138',n:'#2f5f96'},
    chief:{s:'#c98a5e',h:'#8c2f1c',c:'#5d4030',t:'#3f4a3c',n:'#8f3b22'},kid:{s:'#f0c19a',h:'#d08a35',c:'#8d79bd',t:'#5c6a8a',n:'#5f4d92'}};
  const leg=(x,c,bare)=>F(`M${x-9} 138L${x-8} 180H${x+8}L${x+10} 138z`,c)+S(`M${x+3} 140L${x+2} 179H${x+7}L${x+9} 140z`,dk(c,.28))+(bare?F(`M${x-8} 178Q${x-9} 192 ${x} 192H${x+13}Q${x+13} 184 ${x+7} 180z`,bare):F(`M${x-9} 172L${x-10} 192H${x+15}Q${x+16} 183 ${x+8} 179L${x+8} 172z`,'#4d3322'));
  function torso(who,w){const c=w.c,fat=who==='cook'?9:who==='chief'?7:0,b=`M${40-fat*.4} 88Q60 78 ${80+fat*.4} 88L${88+fat} 142Q60 152 ${32-fat} 142z`,sh=`M70 84Q78 85 ${80+fat*.4} 88L${88+fat} 142Q80 147 68 148Q80 118 70 84z`;let h=F(b,c)+S(sh,dk(c,.24));
    if(who==='carpenter')h+=F('M50 84L60 98L70 84Q60 80 50 84z',w.s,2.4)+L('M60 98V136',dk(c,.4),2.4)+S('M42 102h12v11H42z',dk(c,.16))+S('M66 102h12v11H66z',dk(c,.3))+F('M33 130Q60 140 87 130L88 141Q60 150 32 141z','#5b3b22',2.6)+F('M76 136L79 158','#8f98a5',5)+L('M77 140V160','#9a6b3c',4)+F('M69 135H86V142H69z','#8d939c',2.4);
    if(who==='cook')h+=F('M46 98Q60 94 74 98L80 104L84 150Q60 162 36 150L40 104z','#efe4c8',2.6)+S('M68 98L74 98L80 104L84 150Q78 154 70 155z','#cdbf9c')+S('M48 122q6-5 9 1t-7 6zM64 134q7-2 6 5t-8 2z','#b98a5a')+L('M46 98L52 86M74 98L68 86','#8b7a58',3.4);
    if(who==='explorer')h=F('M38 88Q60 78 82 88L96 168L78 172L70 140H50L42 172L24 168z',c)+S('M72 84Q80 86 82 88L96 168L78 172L70 140z',dk(c,.3))+F('M48 86L60 112L72 86Q60 80 48 86z','#efe2c4',2.4)+L('M50 86L46 138M70 86L76 138',INK,2.4)+F('M34 128H86V137H33z','#7a4f2b',2.4)+F('M55 126H66V139H55z','#d9a93c',2.2);
    if(who==='soldier')h+=S('M54 86H66V140H54z','#efe4c8')+L('M54 86V141M66 86V141',INK,2.2)+[96,108,120].map(y=>`<circle cx="49" cy="${y}" r="2.300" fill="#f0c04a"/><circle cx="72" cy="${y}" r="2.300" fill="#f0c04a"/>`).join('')+L('M42 90L80 134','#efe4c8',6)+F('M32 134Q60 144 88 134L89 142Q60 152 31 142z','#2e2a2c',2.4);
    if(who==='friday')h+=L('M50 106q8 5 10 1q3 4 11-1',dk(w.s,.35),2.2)+L('M44 90Q60 108 76 90','#f3e6c8',3)+F('M57 98L60 107L63 98z','#fff7e2',1.8)+L('M42 94L80 138','#b88a4a',6)+F('M31 134Q60 143 89 134L92 158L80 152L70 162L60 153L50 162L41 152L28 158z',w.t,2.8)+S('M72 140L89 134L92 158L80 152z',dk(w.t,.24));
    if(who==='ada')h+=F('M49 84L60 96L71 84Q60 80 49 84z',w.s,2.4)+L('M42 90L84 138','#6b4a2c',7)+F('M58 104H70V116H58z','#d9a93c',2.2)+F('M31 134Q60 144 89 134L89 142Q60 151 31 142z','#6b4a2c',2.4)+S('M36 116l9-2 1 10-9 2z',dk(c,.35));
    if(who==='chief')h+=F('M30 96Q40 78 60 84Q82 77 92 96L84 108L76 100L68 111L60 102L50 112L43 101L36 109z','#d9c39a',2.8)+S('M76 86Q88 88 92 96L84 108L76 100z','#b3986a')+[44,54,66,76].map((x,i)=>F(`M${x} ${112+i%2*3}l3 11l4-11z`,'#fbf0d5',1.8)).join('')+F('M26 132Q60 144 94 132L95 143Q60 153 25 143z','#c9a13c',2.6);
    if(who==='kid')h+=S('M36 112H84L85 120H35z','#efe4c8')+S('M34 128H87L88 136H33z','#efe4c8');
    return h}
  function hairBack(who,c){return who==='ada'?F('M34 36Q30 74 44 84L78 84Q92 70 86 36z',dk(c,.14)):who==='friday'?F('M32 38Q28 64 40 74H82Q92 62 88 38z',dk(c,.05)):who==='chief'?F('M32 40Q24 74 38 92L84 92Q96 74 88 40z',dk(c,.18)):''}
  function hair(who,c){const l=lt(c,.2);
    if(who==='carpenter')return F('M34 46Q30 24 44 18Q60 8 76 16Q90 24 86 46Q82 34 74 32Q58 36 46 30Q38 36 34 46z',c)+S('M44 22Q56 14 68 18Q54 20 46 27z',l);
    if(who==='explorer')return F('M33 48Q24 34 34 26Q32 14 46 16Q54 4 66 12Q80 6 84 20Q96 26 87 48Q84 38 76 34L70 26L60 36L50 28L42 38Q36 40 33 48z',c)+S('M42 22Q52 12 62 16Q52 20 46 26z',l);
    if(who==='friday')return F('M33 48Q24 40 30 28Q30 14 44 14Q54 4 66 11Q82 8 86 22Q96 34 87 48Q86 36 78 32Q70 36 62 30Q50 36 44 32Q36 38 33 48z',c)+S('M40 22Q50 12 60 16Q50 18 44 26z','#4a4a5a')+F('M40 18Q26 6 22-10Q36-6 44 12z','#efe2c4',2.4)+L('M42 16L26-5','#8a5a2b',2)+S('M22-10Q29-8 34-3L27-1z','#7a4f2b');
    if(who==='ada')return F('M34 50Q28 22 48 16Q62 8 78 18Q92 28 86 50Q84 38 72 28Q60 40 44 36Q36 40 34 50z',c)+S('M46 22Q58 14 70 20Q56 22 48 30z',l)+F('M80 66Q94 74 88 90Q94 100 84 112Q76 104 80 94Q74 82 80 66z',c,2.6)+L('M79 82L90 80M80 95L90 97','#d9b04a',2.6);
    if(who==='kid')return F('M33 48Q26 26 42 20L40 8L54 15L64 4L70 15L84 10L82 24Q92 34 87 48Q84 36 72 32Q56 38 44 34Q36 38 33 48z',c)+S('M44 24L48 14L58 19Q50 22 48 30z',l);
    if(who==='chief')return F('M34 44Q36 24 60 22Q84 24 86 44Q72 36 60 37Q46 36 34 44z',c);return ''}
  function hat(who){
    if(who==='cook')return F('M33 40Q30 16 60 13Q90 16 87 40Q60 30 33 40z','#b06a3a')+S('M66 14Q90 17 87 40L74 35Q80 24 66 14z','#8c4e2a')+L('M35 36Q60 26 85 36','#e9c98c',3)+F('M34 38Q24 40 20 52Q30 52 36 44z','#b06a3a',2.6)+[[46,24],[60,20],[72,25]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.400" fill="#f3dfb2"/>`).join('');
    if(who==='soldier')return F('M34 38Q40 8 60 8Q80 8 86 38z','#3a3432')+F('M18 34Q30 14 46 28Q60 20 76 28Q92 14 102 34Q84 46 60 42Q36 46 18 34z','#4b4340')+L('M22 34Q34 24 47 32Q60 27 74 32Q88 24 98 34','#e0b04a',3)+`<circle cx="78" cy="33" r="4.500" fill="#e0b04a" stroke="${INK}" stroke-width="2"/>`;
    if(who==='chief')return F('M36 34L28 4L42 14L46-6L58 10L68-8L76 12L92 2L84 34Q60 26 36 34z','#f0e4c4')+S('M68-8L76 12L92 2L84 34L72 30z','#cdbb90')+F('M34 32Q60 22 86 32L86 41Q60 32 34 41z','#a83a22',2.6)+`<circle cx="60" cy="31" r="4.500" fill="#f0c04a" stroke="${INK}" stroke-width="2"/>`;
    if(who==='explorer')return '';return ''}
  function beard(who,c){return who==='cook'?F('M35 54Q38 82 60 88Q82 82 85 54Q78 66 70 64Q60 58 50 64Q42 66 35 54z','#b9ada0')+S('M72 65Q80 66 85 54Q82 82 60 88Q76 78 72 65z','#91867c'):who==='carpenter'?F('M36 56Q38 78 60 83Q82 78 84 56Q78 66 70 64Q60 60 50 64Q42 66 36 56z',c)+S('M71 64Q80 66 84 56Q82 78 60 83Q74 76 71 64z',dk(c,.25)):who==='chief'?F('M35 54Q34 84 48 90L54 102L60 92L68 102L73 90Q86 82 85 54Q78 66 70 64Q60 58 50 64Q42 66 35 54z',c)+S('M71 64Q80 66 85 54Q86 82 73 90L68 102L62 92Q76 80 71 64z',dk(c,.25)):who==='explorer'?S('M38 58Q42 76 60 80Q78 76 82 58Q76 68 60 70Q44 68 38 58z',mix('#dda274',c,.45)):''}
  function face(who,m){const w=WHO[who];let h='';const b=dk(who==='cook'?'#8a7f74':w.h,.15);
    const wide=m==='oh',shut=m==='flat'&&who!=='friday';
    h+=shut?L('M44 51H54M67 51H77',INK,3.4):`<ellipse cx="50" cy="50" rx="${wide?5.6:4.6}" ry="${wide?6.6:m==='sly'?3.4:m==='flat'?3.6:5.4}" fill="#fff" stroke="${INK}" stroke-width="1.800"/><ellipse cx="72" cy="50" rx="${wide?5.6:4.6}" ry="${wide?6.6:m==='sly'?3.4:m==='flat'?3.6:5.4}" fill="#fff" stroke="${INK}" stroke-width="1.800"/><circle cx="${wide?51:52}" cy="50" r="2.900" fill="${INK}"/><circle cx="${wide?73:74}" cy="50" r="2.900" fill="${INK}"/>`;
    if(m==='flat'&&who==='friday')h+=L('M44 46.500H56M66 46.500H78',INK,2.8);
    const by=wide?37:41,a=m==='cross'?4:m==='sad'?-4:0,q=m==='sly'?-4:a;h+=L(`M43 ${by-a*.7}Q50 ${by-2} 56 ${by+a*.7}`,b,3.6)+L(`M66 ${by+q*.7}Q73 ${by-2} 79 ${by-q*.7}`,b,3.6);
    h+=L('M61 50Q67 58 61 60',dk(w.s,.45),2.6);
    if(who!=='kid')h+=S('M40 58q5-3 8 1t-6 4z',mix(w.s,'#d8452e',who==='cook'?.45:.2),.8)+S('M74 59q5-4 8-1t-6 5z',mix(w.s,'#d8452e',who==='cook'?.45:.2),.8);
    else h+=[[43,58],[47,61],[76,58],[72,61]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.300" fill="#b9713f"/>`).join('');
    if(who==='soldier')h+=F('M61 62Q50 58 41 67Q50 71 61 67Q72 71 81 67Q72 58 61 62z',w.h,2);
    const my=who==='soldier'?74:70,mc='#8e2f2c';
    h+=wide?F(`M55 ${my-3}Q61 ${my-6} 67 ${my-3}Q68 ${my+6} 61 ${my+7}Q54 ${my+6} 55 ${my-3}z`,mc,2.2):m==='sad'?L(`M53 ${my+3}Q61 ${my-4} 69 ${my+3}`,INK,3):m==='cross'?L(`M53 ${my+1}Q61 ${my-2} 69 ${my}`,INK,3.4):m==='flat'?L(`M54 ${my}H68`,INK,3):m==='sly'?L(`M53 ${my}Q63 ${my+4} 71 ${my-4}`,INK,3):F(`M52 ${my-3}Q61 ${my+1} 70 ${my-3}Q68 ${my+7} 61 ${my+7}Q54 ${my+7} 52 ${my-3}z`,'#fff6e4',2.4);
    return h}
  function body(who,m){const w=WHO[who];if(!w)return other(who,m);let h='';const bare=who==='friday'||who==='kid'||who==='ada'?w.s:0;
    h+=hairBack(who,w.h)+leg(48,who==='friday'?w.s:w.t,bare)+leg(70,who==='friday'?w.s:w.t,bare)+torso(who,w);
    h+=F('M52 70H69V84Q60 91 52 84z',dk(w.s,.12),2.4);
    h+=F('M35 42Q35 20 60 20Q86 20 86 42Q87 66 74 76Q61 84 47 76Q34 66 35 42z',w.s)+S('M76 26Q86 32 86 42Q87 66 74 76Q68 80 61 80Q80 64 76 26z',dk(w.s,.15));
    h+=F('M36 46Q28 44 29 53Q31 61 38 59z',w.s,2.4)+beard(who,w.h)+face(who,m)+hair(who,w.h)+hat(who);
    return h}
  function arm(who){const w=WHO[who],c=who==='friday'?w.s:who==='ada'?w.c:lt(w.c,.06),short=who==='ada'||who==='kid'||who==='carpenter';
    return F('M7 44Q5 60 9 66Q15 71 21 66Q25 58 22 44z',w.s,2.6)+(short?F('M7 28L7 50H22L22 28z',w.s,2.6)+F('M4 14Q5 3 15 3Q25 4 25 14L24 34Q14 38 5 34z',c,2.8)+S('M17 4Q25 5 25 14L24 34Q20 36 17 36z',dk(c,.22)):F('M4 14Q5 3 15 3Q25 4 25 14L23 52Q14 56 6 52z',c,2.8)+S('M17 4Q25 5 25 14L23 52Q20 54 17 54z',dk(c,.22))+(who==='soldier'?F('M5 45H24V54H5z','#efe4c8',2.4)+F('M1 12Q14-3 28 11L25 18Q14 11 4 18z','#e0b04a',2.4):''))}
  // the dog, and what waits at the end of two regions: a sail, the fog, a wave (pictures on the map, they do not speak)
  function other(who){
    if(who==='dog')return F('M22 160Q16 132 40 128L78 126Q96 128 94 146L96 190H86L82 164H46L42 190H32L30 164z','#b9803f')+S('M46 164Q70 170 82 164L94 146Q92 160 80 160z',dk('#b9803f',.25))+F('M24 142Q6 132 12 112Q20 122 32 130z','#b9803f')+F('M78 138Q72 104 90 98Q110 94 112 112Q124 116 118 126Q106 134 96 132Q92 142 78 138z','#c98f4b')+F('M82 102Q72 108 76 124Q86 122 90 106z','#7a4f2b')+`<circle cx="102" cy="110" r="3" fill="${INK}"/><circle cx="117" cy="117" r="3.400" fill="${INK}"/>`+L('M100 126Q108 128 113 124',INK,2.4);
    if(who==='horizon')return F('M14 150Q60 166 108 148L98 180Q60 194 26 180z','#8a5a34')+S('M20 166Q60 178 103 164L98 180Q60 194 26 180z','#623d24')+L('M58 158V30M34 160V56M84 158V50','#6b4326',5)+[[58,38,30,46],[34,62,22,38],[84,56,22,40]].map(q=>F(`M${q[0]-q[2]*.72} ${q[1]}Q${q[0]} ${q[1]+8} ${q[0]+q[2]*.72} ${q[1]}L${q[0]+q[2]} ${q[1]+q[3]}Q${q[0]} ${q[1]+q[3]+12} ${q[0]-q[2]*.7} ${q[1]+q[3]}z`,'#f6ead0')).join('')+F('M58 30L78 24L58 18z','#c0382b',2.4)+L('M4 186q10-7 20 0t20 0 20 0 20 0 20 0','#e8f6f4',4);
    if(who==='shroud')return F('M14 190Q2 168 18 154Q4 132 24 118Q16 92 36 84Q34 50 60 46Q88 50 86 84Q106 92 98 118Q118 132 104 154Q120 170 108 190Q94 180 82 190Q70 180 60 190Q48 180 38 190Q26 180 14 190z','#9aa3ad')+S('M74 54Q88 62 86 84Q106 92 98 118Q118 132 104 154Q120 170 108 190Q94 180 82 190Q100 150 84 120Q88 80 74 54z','#76808c')+S('M42 80Q44 58 60 56Q50 66 50 84z','#c3cad0')+F('M46 86q6-8 11 0q-5 8-11 0zM66 86q6-8 11 0q-5 8-11 0z','#f7f1df',2.4)+L('M50 104q11 7 22 0',INK,3)+L('M26 140q12-9 22 0M70 150q12-9 22 0M34 166q12-8 20 0','#c3cad0',4);
    if(who==='undertow')return F('M4 190Q2 120 34 84Q62 50 98 66Q118 78 110 98Q100 84 84 90Q104 100 96 118Q84 106 72 116Q66 150 92 166Q108 176 118 190z','#2f86a0')+S('M14 190Q16 130 42 98Q58 76 82 76Q50 96 48 136Q50 170 76 190z','#63b6c4')+F('M98 66Q118 78 110 98Q100 84 84 90Q104 100 96 118Q84 106 72 116Q74 92 62 88Q80 62 98 66z','#eefaf6',2.6)+L('M24 180Q24 140 40 118M58 184Q48 162 54 140','#bfe6e6',4);
    return ''}
  const full=(who,m)=>WHO[who]?`<g transform="translate(23 80) rotate(10 15 10)">${arm(who)}</g>${body(who,m)}<g transform="translate(69 80) rotate(-10 15 10)">${arm(who)}</g>`:body(who,m);
  const wrap=(s,vb)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${s}</svg>`,memo={};
  const BOX=[120,206];   // 12 above the head for hats
  function src(who,m){const k=who+(m||'');return memo[k]||(memo[k]='data:image/svg+xml,'+encodeURIComponent(wrap(full(who,m||''),'0 -12 120 206')))}
  function actor(who){const a={box:BOX,moods:['oh','sad','cross','sly','flat'],svg:m=>`<g transform="translate(0 12)">${body(who,m)}</g>`};
    if(who==='kid')a.size=.68;else if(who==='dog')return {box:BOX,moods:['oh','sad','cross','sly','flat'],svg:a.svg,size:.9};
    if(WHO[who])a.arms={box:[30,72],pivot:[15,10],hand:[15,62],at:[[38,102],[84,102]],svg:arm(who)};return a}
  const T={
    pot:()=>F('M12 36H88L82 82Q50 98 18 82z','#4b4f58')+S('M62 40H86L80 80Q70 88 58 89z','#33363e')+F('M8 28Q50 18 92 28V38Q50 48 8 38z','#646a75')+S('M16 32Q50 24 84 32Q50 40 16 32z','#d98a3c')+L('M10 34Q-2 44 8 56M90 34Q102 44 92 56',INK,6),
    wheel:()=>[0,45,90,135].map(a=>`<path d="M50 4V96" transform="rotate(${a} 50 50)" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M50 5V95" transform="rotate(${a} 50 50)" stroke="#a9713c" stroke-width="7" stroke-linecap="round"/>`).join('')+`<circle cx="50" cy="50" r="31" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="50" cy="50" r="31" fill="none" stroke="#8a5a2b" stroke-width="9"/><circle cx="50" cy="50" r="9" fill="#d9a93c" stroke="${INK}" stroke-width="3"/>`+L('M62 14Q84 22 80 42M66 20Q78 28 74 44M80 40Q92 52 84 70M80 42Q70 54 74 66',INK,8)+L('M62 14Q84 22 80 42M66 20Q78 28 74 44M80 40Q92 52 84 70M80 42Q70 54 74 66','#ecd9a5',4.500),
    chart:()=>F('M6 22L34 12L66 22L94 12V80L66 90L34 80L6 90z','#f1e0b4')+S('M66 22L94 12V80L66 90z','#d6c08c')+L('M16 62Q30 40 46 56T84 44','#4c7ba3',4)+F('M44 38l7-8 6 6 8-5-1 11 7 6-9 4-3 9-7-7-9 2 3-9z','#33241c',2),
    page:()=>F('M20 8L78 6Q84 50 80 94L22 92Q16 50 20 8z','#f6ead0')+S('M66 7L78 6Q84 50 80 94L68 93z','#d9c79c')+L('M30 26H68M30 38H64M30 50H70','#3a3f66',4)+S('M22 60Q50 54 81 62L80 94L22 92z','#a9b6b0',.8),
    hammer:()=>F('M44 34H56L60 96H42z','#9a6b3c')+F('M14 12H72Q86 18 88 34H72L66 36H14z','#8d939c'),
    plank:()=>F('M2 40L96 30L98 54L4 66z','#c08a4e')+L('M10 50L60 44M40 58L90 48','#8a5a2b',3)+`<circle cx="12" cy="54" r="2.600" fill="${INK}"/><circle cx="88" cy="42" r="2.600" fill="${INK}"/>`,
    fish:()=>F('M8 50Q34 20 70 46L94 28Q88 50 94 72L70 56Q34 80 8 50z','#7fb3c4')+S('M10 54Q36 70 68 54Q34 80 10 54z','#dcebe6')+`<circle cx="26" cy="46" r="4" fill="${INK}"/>`+L('M42 38Q48 50 42 62',INK,3),
    lamp:()=>F('M30 34H70L76 82H24z','#ffd86a')+S('M50 44Q62 60 50 74Q38 60 50 44z','#f0842a')+F('M26 24Q50 10 74 24V36H26z','#5b4a3a')+F('M20 80H80V92H20z','#5b4a3a')+L('M36 20Q50-6 64 20',INK,5)+L('M40 38L36 80M60 38L64 80',INK,3),
    stones:()=>F('M12 60L28 24L64 16L90 44L80 82L34 88z','#8d8580')+S('M64 16L90 44L80 82L58 84L66 46z','#665e5c')+S('M28 24L64 16L50 34z','#b5aca4'),
    fog:()=>F('M10 66Q4 44 26 42Q30 20 52 26Q74 18 78 42Q98 46 90 66Q70 78 50 70Q28 78 10 66z','#c3cad0',2.4)};
  return {WHO,INK,mix,dk,lt,F,S,L,body,full,src,actor,wrap,thing:n=>T[n]?T[n]():'',things:Object.keys(T),n1}})();
if(typeof module!=='undefined')module.exports=FOLK;
