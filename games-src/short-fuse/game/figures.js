/* ===== The people of the journey, drawn once for the map and for the stage (shell/gx-story.js): ink outline, lamplight colours, like the painted crew cards. =====
   SFFIG.svg(who, mood) = the whole figure with arms; SFFIG.stage = {figures, things, colours} for GXStory.init. Box 120 x 184, feet at 180, looking right. */
window.SFFIG=(function(){
  const I='#1a1f42',O=w=>` stroke="${I}" stroke-width="${w||2.6}" stroke-linejoin="round" stroke-linecap="round"`,
    S=(d,f,w)=>`<path d="${d}" fill="${f}"${w===0?'':O(w)}/>`,E=(x,y,a,b,f,w)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${w===0?'':O(w)}/>`,L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c||I}" stroke-width="${w||2.4}" stroke-linecap="round" stroke-linejoin="round"/>`,
    R=(x,y,w,h,f,r,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||0}" fill="${f}"${s===0?'':O(s)}/>`;
  const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),mix=(c,d,t)=>{const a=hx(c),b=hx(d);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  const shade=c=>mix(c,'#1f2656',.28),lit=c=>mix(c,'#ffe6b0',.4),BR='#d9a441';
  /* c coat, d second colour, s skin, h hair colour, w half width of the body, legs, skirt; back/hair/hat/face/body = extra drawing */
  const hairs={
    messy:(h)=>S('M36 40C32 20 48 12 62 13C80 12 90 24 85 42C82 36 80 32 76 30L72 36L66 28L58 35L50 28L44 36C41 36 39 38 36 40z',h),
    side:(h)=>S('M36 42C32 18 50 12 64 13C82 13 90 28 84 42C82 34 78 30 72 28C60 32 48 30 42 28C40 34 38 38 36 42z',h),
    curls:(h)=>[[40,34,9],[47,22,10],[60,16,11],[74,20,10],[83,32,9],[36,46,7],[86,45,7]].map(q=>E(q[0],q[1],q[2],q[2],h)).join('')+S('M42 34Q60 14 80 32Q60 24 42 34z',h,0),
    bun:(h)=>E(56,10,11,10,h)+S('M37 42C32 20 48 14 62 14C80 14 88 28 84 42C80 32 72 26 60 26C50 26 42 32 37 42z',h),
    wild:(h)=>S('M36 48L24 44L32 36L20 26L34 25L30 10L44 17L50 3L60 14L72 2L76 16L92 9L88 24L102 27L90 37L97 46L84 48C84 34 76 28 60 28C46 28 38 36 36 48z',h),
    puffs:(h)=>E(32,40,13,14,h)+E(90,40,13,14,h)+E(24,32,7,7,h,0)+E(98,32,7,7,h,0),
    bald:()=>'',long:(h)=>S('M36 74C28 20 46 12 62 13C82 12 94 26 86 74L78 70C82 44 80 34 72 30C60 34 48 32 43 30C40 40 42 58 46 72z',h),
    braids:(h)=>S('M34 50C24 60 26 76 32 84C40 78 42 62 40 50z',h)+S('M86 50C96 60 94 76 88 84C80 78 80 62 82 50z',h)+S('M36 42C32 20 48 13 62 13C80 13 88 26 85 42C80 32 72 27 60 27C48 27 41 33 36 42z',h)
  };
  const helmet=c=>S('M31 34C31 8 89 8 89 34z',c)+S('M26 34Q60 26 97 36Q98 41 92 41Q60 33 28 40Q24 38 26 34z',shade(c))+S('M54 12Q60 9 66 12L67 30H53z',lit(c),1.8);
  const stache=(c,b)=>b?S('M61 57C52 50 42 55 40 65C48 66 56 65 62 61C68 65 78 66 85 64C83 55 71 50 61 57z',c):S('M62 58C56 55 50 58 46 54C48 63 58 63 62 60C67 63 76 63 79 54C74 58 68 55 62 58z',c,1.8);
  const glasses=()=>`<g fill="#dff1f5" fill-opacity=".45"${O(2.2)}><circle cx="54" cy="45" r="7.5"/><circle cx="74" cy="45" r="7.5"/></g>`+L('M61.5 44h5M46.5 44L39 41');
  const apron=(c)=>S('M44 86H76L82 142Q60 148 38 142z',c)+L('M44 86L40 70M76 86L80 70',c,5)+L('M50 118h20');
  const P={
    you:{c:'#3f77b8',d:'#f0c14f',s:'#eab58c',h:'#7a4628',hair:'messy',legs:'#3a3f6a',body:()=>S('M38 68Q60 80 83 68L85 78Q60 90 36 78z','#f0c14f')+S('M70 80L80 108L70 110L64 84z','#f0c14f')+L('M42 118h14M66 118h12')},
    brix:{c:'#8a8468',d:'#b9a77c',s:'#dba077',h:'#c9c6c4',hair:'bald',w:34,legs:'#5d5a50',hat:()=>helmet('#e8782c'),face:()=>stache('#d8d5d2',1),mo:1,body:()=>S('M40 92H80V134Q60 140 38 134z','#6f6a54')+L('M42 92L38 70M78 92L83 70','#6f6a54',7)+L('M52 110h16v12h-16z')+E(42,93,3,3,BR,1.4)+E(78,93,3,3,BR,1.4)},
    tally:{c:'#fdf0d8',d:'#2f8f86',s:'#f0c49c',h:'#272b45',hair:'side',legs:'#3c4270',face:glasses,body:()=>S('M36 74L52 70L60 92L69 70L85 74L82 132Q60 138 38 132z','#2f8f86')+S('M56 74h9l-2 8h-5z','#e0604a',1.6)+`<g transform="rotate(-8 50 112)">${R(38,98,24,30,'#b07a48',2)+R(41,102,18,23,'#fdf6e4',1,1.4)+R(46,95,8,6,'#cfd3ea',1,1.4)+L('M44 108h12M44 113h12M44 118h8','#6b7199',1.4)}</g>`},
    wren:{c:'#7d8258',d:'#a8a878',s:'#f0c09a',h:'#8a5230',hair:'long',legs:'#4a4668',hat:()=>S('M35 36C33 4 87 4 86 36z','#4a7cb0')+S('M32 29Q60 21 89 29V39Q60 31 32 39z','#6b9acb')+L('M46 14v12M60 10v13M74 14v12','#355f8f',2),face:()=>[[50,53],[55,56],[74,55],[78,52]].map(q=>E(q[0],q[1],1.2,1.2,'#b56f45',0)).join(''),body:()=>L('M38 78Q62 96 84 128',I,12)+L('M38 78Q62 96 84 128','#d9b26a',7.5)+L('M44 80l-3 6M52 85l-3 6M60 91l-4 6M68 99l-5 5M75 108l-6 4M80 117l-6 4','#9a7440',1.8)},
    quill:{c:'#333a66',d:'#5a4a86',s:'#f0c8a4',h:'#23264a',hair:'side',legs:'#23264a',coat:1,hat:()=>S('M41 27L38 -14Q60 -20 83 -14L80 27z','#2a2e56')+S('M40 14Q60 8 81 14V26Q60 20 41 26z','#8e3b5c')+S('M26 27Q60 14 96 27Q95 35 60 28Q28 35 26 27z','#2a2e56')+E(70,16,8,8,BR,2)+E(70,16,3,3,'#7a5320',1.4)+E(57,20,5,5,'#c98a3a',1.6),face:()=>stache('#23264a')+`<circle cx="74" cy="45" r="8" fill="#fff" fill-opacity=".25" stroke="${BR}" stroke-width="2.4"/>`+L('M81 49Q86 62 82 76',BR,1.6),mo:0,body:()=>S('M52 70L60 84L69 70L74 66H46z','#fdf0d8',1.8)+S('M54 78l12 0l-3 9h-6z','#c0486a',1.8)+[96,110,124].map(y=>E(60,y,3,3,BR,1.5)).join('')+L('M66 100Q76 112 86 102',BR,2.4)+S('M36 70L50 66L58 96L40 86z','#454d86')+S('M84 70L71 66L63 96L80 86z','#454d86')},
    pike:{c:'#a0603e',d:'#c98a5a',s:'#e8ae84',h:'#b56a34',hair:'bald',w:36,legs:'#4a5282',hat:()=>helmet('#f0c03a'),face:()=>S('M44 58Q60 84 82 57L80 64Q62 86 46 66z','#c07a40',0),body:()=>L('M44 74V134M60 80V138M76 74V134M28 92Q60 100 92 92M30 114Q60 122 90 114','#7d452c',3)+S('M36 68Q60 82 85 68L82 78Q60 90 38 78z','#5a6494')},
    mole:{c:'#6d5a8f',d:'#8a76ad',s:'#f0c8a4',h:'#23264a',hair:'bald',legs:'#3a3560',coat:1,hat:()=>S('M40 28Q36 4 52 6Q60 12 68 6Q86 4 82 28z','#5a4a78')+S('M40 20Q60 14 82 20V29Q60 23 40 29z','#2f2850')+S('M22 30Q60 16 100 30Q98 38 60 31Q26 38 22 30z','#5a4a78'),face:()=>glasses()+S('M64 44Q86 50 80 60Q70 65 62 56z','#ee8f86')+S('M62 62C54 58 46 62 44 68C52 70 58 68 63 66C69 69 77 69 83 66C80 60 70 58 62 62z','#3a2a2a',1.8),mo:0,body:()=>S('M30 76L52 62L60 78L70 62L90 76L78 90L60 82L42 90z','#8a76ad')+L('M60 84V146')+S('M30 112H90V121H30z','#4d3f6b')+R(54,109,12,14,BR,2,2)},
    crumb:{c:'#e98a94',d:'#fdf0d8',s:'#f2c39c',h:'#a8562e',hair:'curls',w:33,skirt:1,hat:()=>S('M42 22C26 14 36 -8 50 0C54 -14 74 -12 76 0C92 -6 98 14 82 22L80 30H44z','#fdf6e8'),body:()=>apron('#fdf6e8')},
    suds:{c:'#7fb6cc',d:'#fdf6e8',s:'#d99a70',h:'#5a3a2a',hair:'bald',w:32,legs:'#49608f',face:()=>stache('#5a3a2a',1),mo:1,hat:()=>L('M46 24Q58 16 72 22','#f4cda8',3),body:()=>apron('#eaf3f4')+[[46,132,5],[56,128,7],[68,133,5]].map(q=>E(q[0],q[1],q[2],q[2],'#fff',1.6)).join('')},
    primm:{c:'#7d4f86',d:'#fdf0d8',s:'#f4cfb0',h:'#a7a3b4',hair:'bun',skirt:1,face:glasses,body:()=>S('M46 68L60 80L75 68L72 86L60 82L49 86z','#fdf0d8')+E(60,80,4,4,BR,1.6)},
    plank:{c:'#2f4c86',d:'#fdf0d8',s:'#d99a70',h:'#e4e2e0',hair:'bald',w:33,legs:'#23264a',hat:()=>S('M34 24Q30 4 60 4Q92 4 88 24z','#fdf6e8')+S('M35 22Q60 14 88 22V32Q60 25 35 32z','#2f4c86')+S('M56 28Q80 22 98 36Q80 38 58 35z',I)+E(62,18,5,5,BR,1.6),beard:()=>S('M37 48C34 76 48 88 62 88C78 88 90 74 85 48C80 60 72 58 62 58C52 58 43 60 37 48z','#e4e2e0'),body:()=>[88,104,120].map(y=>E(52,y,3,3,BR,1.4)+E(70,y,3,3,BR,1.4)).join('')},
    dot:{c:'#f4ead2',d:'#e0604a',s:'#8d5a3e',h:'#d4552f',hair:'braids',legs:'#58a59a',hat:()=>S('M32 28Q28 8 58 8Q94 4 88 24Q74 32 32 28z','#58a59a')+L('M58 8V1',I,4),body:()=>E(48,92,7,5,'#e0604a',0)+E(74,104,8,6,'#4d7fc0',0)+E(54,120,6,6,'#f0c14f',0)+E(70,126,4,4,'#58a59a',0)},
    stamp:{c:'#8a90b0',d:'#fdf0d8',s:'#f0c8a4',h:'#54506a',hair:'side',w:26,legs:'#5a6088',hat:()=>S('M36 32Q60 20 86 30L98 40Q66 34 36 40z','#3f9a78'),face:()=>L('M56 57h10'),mo:0,body:()=>S('M50 68L60 84L71 68z','#fdf0d8',1.8)+S('M57 74h7l3 26l-7 7l-6 -7z','#3f9a78',1.8)+R(70,96,12,12,'#fdf0d8',1,1.6)},
    finn:{c:'#e2b53a',d:'#fdf0d8',s:'#e2a67c',h:'#7a4628',hair:'messy',legs:'#3f6f7f',hat:()=>S('M38 28C38 4 82 4 82 28z','#e2b53a')+S('M24 34Q60 18 98 34Q96 40 60 32Q28 42 24 34z','#c9982a'),body:()=>apron('#5f9fb0')+L('M50 90V142M60 90V145M70 90V142','#fdf0d8',3)},
    nova:{c:'#e4ecf2',d:'#4d5aa0',s:'#a8704c',h:'#f2eee6',hair:'wild',legs:'#4d5aa0',coat:1,hat:()=>L('M36 30Q60 22 86 30',I,7)+L('M36 30Q60 22 86 30','#9a7048',3.5)+E(52,26,9,8,'#8fd0e0')+E(72,26,9,8,'#8fd0e0'),body:()=>S('M48 68L60 86L73 68z','#4d5aa0',1.8)+L('M60 86V146')+R(68,102,14,14,'#e4ecf2',1,1.8)+L('M72 102v-7M77 102v-9','#e0604a',2.6)},
    bibi:{c:'#b05a94',d:'#f0c14f',s:'#f0c49c',h:'#33294f',hair:'bun',skirt:1,hat:()=>S('M66 14L84 4V22z','#f0c14f')+S('M66 14L50 6V22z','#f0c14f')},
    bo:{c:'#b05a94',d:'#f0c14f',s:'#f0c49c',h:'#33294f',hair:'side',legs:'#33294f',body:()=>S('M60 74L44 66V84z','#f0c14f')+S('M60 74L77 66V84z','#f0c14f')+E(60,75,4,4,'#d9a441',1.6)},
    dusty:{c:'#8f7a5c',d:'#6f9f98',s:'#f2d2b6',h:'#d8d4e0',hair:'curls',skirt:1,face:glasses,body:()=>S('M28 84Q34 64 60 76Q86 64 93 84L74 104L60 92L46 104z','#6f9f98')+E(60,90,4,4,BR,1.6)},
    bonk:{c:'#f0c14f',d:'#e0604a',s:'#fdf6ee',h:'#e8602c',hair:'puffs',w:34,legs:'#4d7fc0',shoe:'#e0604a',hat:()=>S('M48 22L60 -10L74 20z','#4d7fc0')+E(60,-11,6,6,'#fdf0d8'),face:()=>E(66,53,7.5,7,'#e0402f'),body:()=>S('M34 72Q38 62 46 70Q52 62 60 70Q68 62 74 70Q84 62 88 72Q60 90 34 72z','#fdf6ee')+E(60,100,5,5,'#e0604a')+E(60,120,5,5,'#4d7fc0')+E(42,112,5,5,'#58a59a',0)+E(79,108,5,5,'#b05a94',0)}
  };
  const mouths={'':'M55 60Q64 66 72 59',sad:'M55 63Q63 56 71 62',cross:'M55 62L71 60',sly:'M54 59Q66 67 74 56',flat:'M56 61H70'};
  function face(p,m){let s=E(55,45,2.7,m==='oh'?4.4:3.6,I,0)+E(73,45,2.7,m==='oh'?4.4:3.6,I,0);
    s+=m==='cross'?L('M48 35L59 39M80 35L69 39',I,3):m==='sad'?L('M48 39L58 35M80 39L70 35'):m==='sly'?L('M49 37H59M68 36L79 32',I,2.8):m==='oh'?L('M49 33Q54 30 59 33M68 33Q73 30 79 33'):m==='flat'?L('M49 37H59M68 37H79'):L('M49 36Q54 33 59 35M68 35Q73 33 79 36');
    s+=L('M66 47Q71 52 65 53',shade(p.s),2);
    const lip=p.mo===1?'':m==='oh'?E(64,62,4.5,5.5,'#8a2f3a',2):p.mo===0&&!m?L('M58 66Q64 69 70 65'):p.mo===0?L(mouths[m].replace(/6[0-9]|5[0-9](?=[^0-9]*$)/g,v=>v)): m===''&&p.w>=34?S('M53 58Q64 60 75 57Q72 71 63 70Q55 69 53 58z','#8a2f3a',2)+S('M56 59.5Q64 61 72 59L71 62Q64 63 57 62z','#fff',0):L(mouths[m||''],I,2.8);
    return s+(p.mo===1&&m==='oh'?E(63,69,4,4.5,'#8a2f3a',2):lip)}
  function person(p,m){const w=p.w||29,x0=60-w,x1=60+w;let s='';
    if(p.skirt)s+=S('M46 150V170H54V150zM66 150V170H74V150z',p.s)+S('M40 178Q42 168 55 170V178zM66 178V170Q80 168 82 178z','#4a3a4a')+S(`M${x0+6} 116L${x0-4} 158Q60 168 ${x1+4} 158L${x1-6} 116z`,shade(p.c));
    else s+=S(`M${x0+9} 126L${x0+11} 170H57L60 138L64 170H${x1-10}L${x1-8} 126z`,p.legs)+S(`M${x0+5} 180Q${x0+7} 167 57 168V180zM64 180V168Q${x1-2} 166 ${x1+2} 180z`,p.shoe||'#4a3426');
    s+=p.coat?S(`M${x0+3} 76Q44 62 60 64Q78 62 ${x1-3} 76L${x1+5} 150Q60 160 ${x0-5} 150z`,p.c):S(`M${x0+2} 78Q44 62 60 64Q78 62 ${x1-2} 78L${x1} 134Q60 144 ${x0} 134z`,p.c);
    s+=S(`M${x1-3} 80L${x1+(p.coat?4:-1)} ${p.coat?149:133}Q${x1-8} ${p.coat?153:138} ${x1-14} ${p.coat?154:139}Q${x1-8} 100 ${x1-10} 74z`,shade(p.c),0)+(p.body?p.body():'');
    s+=S('M52 58H69V70Q60 76 52 70z',shade(p.s))+(p.hair==='long'||p.hair==='puffs'?hairs[p.hair](p.h):'')+E(61,44,24,24,p.s)+E(38,46,4.5,6,p.s,2)+S('M44 26Q38 42 46 60Q40 58 38 46Q37 34 44 26z',shade(p.s),0)+E(80,53,4,2.6,'#e8826a',0);
    s+=(p.beard?p.beard():'')+face(p,m)+(p.face?p.face():'')+(p.hair==='long'||p.hair==='puffs'?(p.hair==='long'?S('M38 40Q44 26 60 26Q76 26 84 40Q74 30 60 34Q46 32 38 40z',p.h):''):hairs[p.hair](p.h))+(p.hat?p.hat():'');
    return s}
  const arm=p=>S('M4 10a8 8 0 0 1 16 0V44H4z',p.c)+E(12,51,7.5,8,p.s);
  /* the machines */
  const maestro=m=>S('M42 140V172H54V140zM68 140V172H80V140z','#8f8aa6')+S('M34 180Q36 168 56 170V180zM66 180V170Q86 168 88 180z','#4a3a6a')+R(26,72,70,72,BR,8)+R(26,72,70,12,'#e6bd63',6)+E(61,110,24,24,'#fdf0d8')+[...Array(12)].map((_,i)=>{const a=i*.5236;return E(+(61+Math.sin(a)*19).toFixed(1),+(110-Math.cos(a)*19).toFixed(1),1.7,1.7,I,0)}).join('')+L('M61 110L74 98','#e0604a',4)+E(61,110,3.5,3.5,I,0)+E(33,134,3,3,'#7a5320',1.4)+E(89,134,3,3,'#7a5320',1.4)+R(50,60,22,14,'#8f8aa6',2)+R(34,22,54,42,'#e6bd63',12)+E(50,42,8,8,m==='oh'?'#fff':'#ffe9a0')+E(74,42,8,8,m==='oh'?'#fff':'#ffe9a0')+E(51,42,3,3,I,0)+E(75,42,3,3,I,0)+R(46,53,32,6,'#7a5320',2,1.8)+L('M54 53v6M62 53v6M70 53v6','#e6bd63',1.6)+S('M42 20L40 -12Q61 -17 82 -12L80 20z','#8e3b5c')+S('M28 21Q61 10 95 21Q93 28 61 23Q30 28 28 21z','#8e3b5c');
  const clock=()=>S('M22 180L30 150H90L98 180z','#8f86b8')+R(26,60,68,94,'#a79dcc',4)+S('M18 60L60 14L102 60z','#4a6f8f')+L('M60 14V0',I,4)+E(60,-2,5,5,BR,2)+E(60,102,31,31,BR)+E(60,102,25,25,'#fdf0d8')+[...Array(12)].map((_,i)=>{const a=i*.5236;return E(+(60+Math.sin(a)*20).toFixed(1),+(102-Math.cos(a)*20).toFixed(1),1.6,1.6,I,0)}).join('')+L('M60 102V84','#e0604a',4)+L('M60 102L53 114','#e0604a',5)+E(60,102,3.5,3.5,I,0)+S('M50 180V164a10 10 0 0 1 20 0V180z','#ffe7a8');
  const head='<g transform="translate(0 0)">',armsAt=p=>[[60-(p.w||29)+5,82],[60+(p.w||29)-5,82]];
  const TOP=22,BOX=[120,184+TOP],down=s=>`<g transform="translate(0 ${TOP})">${s}</g>`,MOODS=['oh','sad','cross','sly','flat'];   // TOP: room for hats
  const body=(who,m)=>who==='maestro'?maestro(m):who==='clock'?clock():person(P[who],m||'');
  const out=function(who){return !!(P[who]||who==='maestro'||who==='clock')};
  const F={box:()=>BOX,
    svg:(who,m)=>{const p=P[who],a=p?armsAt(p).map((q,i)=>`<g transform="translate(${q[0]-12} ${q[1]-10}) rotate(${i?-12:12} 12 10)">${arm(p)}</g>`).join(''):'';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BOX[0]} ${BOX[1]}" width="${BOX[0]*2}" height="${BOX[1]*2}">${down(body(who,m)+a)}</svg>`},
    figures:{},colours:{maestro:'#8e3b5c'}};
  Object.keys(P).concat('maestro').forEach(k=>{const p=P[k];F.figures[k]={box:BOX,size:BOX[1]/184*(k==='brix'||k==='pike'?1.06:k==='you'||k==='tally'||k==='dot'?.95:1),moods:MOODS,svg:m=>down(body(k,m))};
    if(p){F.figures[k].arms={box:[24,64],pivot:[12,10],hand:[12,52],at:armsAt(p).map(q=>[q[0],q[1]+TOP]),svg:arm(p)};F.colours[k]=p.c}F[k]=1});F.clock=1;
  F.colours.tally='#2f8f86';F.colours.stamp='#3f7a68';F.colours.dot='#b8452f';F.colours.nova='#4d5aa0';F.colours.finn='#8a6a10';F.colours.bonk='#c0482f';F.colours.quill='#5a4a86';
  /* ---- things to hold, box 100 ---- */
  F.things={
    mug:{size:.8,svg:S('M66 38h12a14 14 0 0 1 0 34h-12','none')+L('M68 42h10a10 10 0 0 1 0 26h-10','#e0604a',7)+S('M18 26H70V80Q70 90 60 90H28Q18 90 18 80z','#e0604a',4)+E(44,27,26,8,'#4a2c1c',4)+S('M26 40v36',"none",0)+L('M28 42V74','#f29a80',5)},
    key:{svg:E(28,50,20,20,BR,4)+E(28,50,9,9,'#fdf0d8',4)+S('M47 44H94V56H88V70H78V56H70V66H61V56H47z',BR,4)},
    wheel:{size:.85,svg:SF_PLACE.wheel(50,50,42,BR,10)},
    card:{size:.9,svg:`<g transform="rotate(-6 50 50)">${R(16,14,68,74,'#fdf6e4',4,4)+L('M26 30h34M26 40h26','#6b7199',4)}<circle cx="56" cy="64" r="15" fill="none" stroke="#9a6a40" stroke-width="5" opacity=".85"/></g>`},
    bun:{size:.7,svg:S('M10 62C6 30 34 20 52 22C76 20 96 36 90 62Q88 76 50 76Q12 76 10 62z','#d98f48',4)+L('M32 34l8 14M50 30l4 16M68 34l0 14','#fdf0d8',5)},
    fish:{svg:S('M8 50Q34 20 68 48L92 30V72L68 54Q34 82 8 50z','#8fb8c8',4)+E(26,46,4,4,I,0)+L('M42 38Q48 50 42 62','#5f8fa3',3.4)+L('M14 58v10M20 62v11M26 64v10','#5a4a3a',3)}
  };
  F.has=out;return F})();
