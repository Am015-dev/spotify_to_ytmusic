// PURPOSE: near look (?sky=avenue): says what a pick-up does, one line with weapon and level beside the hull bar, DASH pushes foes, EMP takes their shots out one by one (the pictures: film/avenue-arms.js)
// FLAG: only with the near look; ?arms=0 = without
// TEST: node qa/weapons-table.js, node qa/weapons-shots.js
/* Owner, 28 Dec: "Weapons and upgrade not doing anything", "Buttons with actions don't work". The near look draws no floating words and a hint shows only twice in a lifetime, so nothing said what was picked up. */
{const AL=window.ARMLINE={msg:null,on:()=>!!(window.AVARMS&&AVARMS.on&&window.FILMV&&FILMV.up()),
  // power -> two words, what it does (five words at most). A name of the game with two words stays
  T:{drum:['DRUM BURST','a volley on every beat'],tempo:['TEMPO UP','double fire, points x2'],slow:['SLOW TIME','everything but you slows'],drop:['BASS DROP','blast on the next bar'],echo:['ECHO SHOTS','your shots come twice'],nova:['BEAT NOVA','a blast ring every bar'],magb:['BASS MAGNET','pick-ups fly to you'],
    wing:['WING MATES','two drones shoot along'],cres:['RISING POWER','unhurt = stronger each bar'],chord:['CHORD SHIELD','stops the next hit'],bomb:['BOMB STOCK','one more EMP'],crate:['HEAVY SHELLS','big, slow and strong'],ric:['BOUNCE SHOTS','shots come off the edges'],slice:['TIME SLICE','their shots stutter'],leech:['LIFE LEECH','kills mend your hull'],
    bubble:['BUBBLE SHIELD','stops one hit'],stasis:['STASIS FIELD','shots near you crawl'],gwell:['GRAVITY FIELD','bends their shots away'],splint:['SPLINTER KILLS','kills throw shards'],lance:['LANCE BURST','goes through shields'],hornet:['HORNET ROCKETS','two rockets every beat'],ovd:['OVER DRIVE','double fire, more heat'],
    empr:['EMP CHARGE','one more EMP'],dashr:['DASH REFUND','refills an empty dash'],zone:['NEON ZONE','points x2 in the ring'],decoy:['DECOY DRONE','they shoot at it'],glass:['GLASS CANNON','double damage, hits hurt'],mag:['MAGNET STORM','pulls in everything'],bub:['BUBBLE','hits bounce off'],tri:['TRIPLE SHOT','two more side shots'],nr:['NEON RAIN','kills pay double'],fix:['HULL REPAIR','hull +1']},
  say(a,b,c){this.msg={a,b,c:'rgb('+c.map(v=>Math.round(255*Math.min(1,.35+v*.55))).join()+')',t:G.t};AVARMS.pick(c);},
  // the first foe is there: what my weapon is and does, once a run
  hello(){const d=AVARMS.W[this.id()];if(d){this.say(d[0]+' '+WP.lvOf(this.id()),d[1],d[2]);this.msg.d=2.6;AVARMS.Z.got=null;}},
  id(){return WP.eqIds()[0]||'pulse';},
  draw(p){const k=p?HK:HKL,w=p?PW_:W,h=p?PH_:H;
    // icon, name, level: under the hull blocks
    const id=this.id(),d=AVARMS.W[id],up=this.up&&G.t-this.up<1.2&&G.t>=this.up,X=p?w-10*k:20*k,Y=p?(G.boss||typeof PB!=='undefined'&&PB.hid?68:31.5)*k:H-8*k;ctx.save();if(d){const col='rgb('+d[2].map(v=>Math.round(255*Math.min(1,.35+v*.55))).join()+')',s=d[0]+' LV '+WP.lvOf(id),n=WP_NEED[WP.runOf(id)-1]||0,x=WP.xp[id]|0;
      ctx.font=`700 ${(up?13:11.5)*k}px "Chakra Petch",sans-serif`;ctx.textAlign=p?'right':'left';ctx.fillStyle=up&&Math.sin(G.t*26)>0?'#ffffff':col;const tw=ctx.measureText(s).width,x0=p?X-tw-8*k:X;ctx.fillText(s,p?X:X+20*k,Y);
      for(const g of[-1,1]){ctx.fillRect(x0-(p?10:-2)*k,Y-4.4*k+g*2.6*k-1.2*k,9*k,2.4*k);}   // the icon: two barrels
      for(let i=0;i<n&&WP.canGain();i++){ctx.globalAlpha=i<x?1:.28;ctx.fillRect((p?x0-15*k-(n-i)*5*k:X+26*k+tw+i*5*k),Y-6*k,3.4*k,5*k);}ctx.globalAlpha=1;}   // steps to the next level
    // one word under every sign on its way to me
    for(const q of G.pk){if(q.t==='shard'||q.dead||q.evh&&q.x>640||q.x<P.x+20||q.x>W-20||!FILMV.at)continue;const o=FILMV.at(q.x,q.y),T=q.t==='hp'?'HULL +1':q.t==='emp'?'EMP +1':q.t==='up'?'WEAPON':(this.T[q.k]||[''])[0].split(q.evh?' ':'\n')[0];if(!o||!T)continue;const r=Math.min(56,10+5600/(q.x-P.x+110))*k;ctx.textAlign='center';ctx.font=`700 ${12*k}px "Chakra Petch",sans-serif`;ctx.lineJoin='round';ctx.lineWidth=4*k;ctx.strokeStyle='rgba(4,6,16,.85)';ctx.strokeText(T,o[0],o[1]+r+10*k);ctx.fillStyle='#fff';ctx.fillText(T,o[0],o[1]+r+10*k);}
    // what the frame round a foe means, once each: two seconds the first time it is seen, on this device (forms.js: tgt)
    const f=window.FRM&&FRM.tgt;if(f&&!f.dead&&FILMV.at&&!G.boss&&!G.tut&&f.ev!=='pick'&&f.x<W-60){const c=f.arm?1:0,L=this.fl||(this.fl=JSON.parse(localStorage.getItem('mnr_frame')||'[0,0]'));if(L[c]<2.2){L[c]+=Math.min(.05,Math.max(0,G.t-(this.ft||G.t)));if(L[c]>=2.2)localStorage.setItem('mnr_frame',JSON.stringify(L));const o=FILMV.at(f.x,f.y);if(o){const T=f.ev==='mir'?'OPEN: FIRE':c?'RED: IT ATTACKS':'THIS ONE FIRST',y=o[1]-Math.min(70,10+11000/(f.x-P.x+110))*k;ctx.textAlign='center';ctx.font=`700 ${13*k}px "Chakra Petch",sans-serif`;const x=clamp(o[0],70*k,w-70*k);ctx.lineJoin='round';ctx.lineWidth=4*k;ctx.strokeStyle='rgba(4,6,16,.85)';ctx.strokeText(T,x,y);ctx.fillStyle=c?'#ff8a70':'#fff';ctx.fillText(T,x,y);}}}this.ft=G.t;
    const m=this.msg;if(m){const a=G.t-m.t;const D=m.d||1.5;if(a<0||a>D)this.msg=null;else{const q=FILMV.at(P.x,P.y),f=Math.min(1,(D-a)/.4),z=1+.35*Math.max(0,1-a/.12);ctx.globalAlpha=f;ctx.textAlign='center';let fs=(p?21:19)*k*z;ctx.font=`700 ${fs}px "Chakra Petch",sans-serif`;{const f=(w-24*k)/ctx.measureText(m.a).width;if(f<1)ctx.font=`700 ${fs*f}px "Chakra Petch",sans-serif`;}const mw=Math.max(ctx.measureText(m.a).width,(m.b.length*8.6*k)),x=clamp(p?w/2:q[0],mw/2+10*k,w-mw/2-10*k),y=p?(G.tut?172:86)*k:Math.min(q[1]+120*k,h-46*k);   // never on the way their shots come: in the sky on the phone, under my ship on a laptop
        ctx.lineJoin='round';ctx.strokeStyle='rgba(4,6,16,.85)';ctx.lineWidth=6*k;ctx.strokeText(m.a,x,y);ctx.fillStyle=m.c;ctx.fillText(m.a,x,y);ctx.font=`700 ${14*k}px "Chakra Petch",sans-serif`;ctx.lineWidth=5*k;ctx.strokeText(m.b,x,y+17*k);ctx.fillStyle='#fff';ctx.fillText(m.b,x,y+17*k);}}
    ctx.restore();}};
  for(const[n,p]of[['hudP',1],['hudL',0]]){const f=DIET[n];DIET[n]=function(){f.apply(this,arguments);if(running&&G&&!G.dead&&AL.on())AL.draw(p);};}
  // a level: how far it is, or what it brought
  let was=null,dn=0,hi=0;const gain=WP.gain;WP.gain=function(){was={};for(const id of this.eqIds())was[id]=[this.lvOf(id),this.xp[id]|0];return gain.apply(this,arguments);};
  NR.on('took',p=>{if(!AL.on())return;const C=AVARMS.COL[AVARMS.fam(p)];
    if(p.t==='hp')AL.say('HULL REPAIR','hull +1',C);else if(p.t==='emp')AL.say('EMP CHARGE','one more EMP',C);
    else if(p.t==='pw'){const T=AL.T[p.k]||[PWK[p.k].n,PWK[p.k].tip],a=G.pw&&G.pw.act.find(q=>q.k===p.k),l=a&&a.l3||1;AL.say(T[0]+(l>1?' '+l:''),l>1&&PW3L[p.k]&&PW3L[p.k].tx[l-1]||T[1],C);}
    else if(p.t==='up'){const id=was&&Object.keys(was).find(i=>was[i][0]!==WP.lvOf(i)||was[i][1]!==(WP.xp[i]|0));if(!id)return AL.say('EMP CHARGE','all weapons full: one more EMP',AVARMS.COL.emp);const d=AVARMS.W[id]||[WPD[id].n,'',C],L=WP.lvOf(id);
      if(L>was[id][0]){AL.up=G.t;const ab={3:0,6:1,10:2}[L];AL.say(d[0]+' '+L,ab!=null&&WPD[id].ab?WPD[id].ab[ab].toLowerCase():SC.scaled(id)?'+'+Math.round(100*(SC.lvW(L)/SC.lvW(was[id][0])-1))+'% power':'reaches further',d[2]);}else{const n=WP_NEED[WP.runOf(id)-1]-(WP.xp[id]|0);AL.say('WEAPON PART',n+' more for '+d[0].toLowerCase()+' '+(L+1),C);}}});
  // what was bought at the pit stop (and the kits from the garage) is said once in the flight, one after the other: most of it works quietly
  {const Q=[],add=SH.add;SH.add=function(id){const r=add.apply(this,arguments);if(UBY[id]&&!Q.includes(id)&&Q.length<5)Q.push(id);return r;};NR.on('runStart',()=>{Q.length=0;});
    NR.on('tick',()=>{if(!Q.length||!hi||!G.live||G.dead||SH.active||AL.msg||!AL.on()||G.banner.t>0&&!G.banner.sm)return;const u=UBY[Q.shift()],n=SH.n(u.id);AL.say(u.n.toUpperCase()+(n>1?' '+n:''),u.t.toLowerCase(),AVARMS.COL.use);});}
  // the same words are not said twice: the hint line stays quiet about pick-ups
  {const tips=()=>AL.tips||(AL.tips=new Set([].concat(...Object.keys(PWK).map(k=>[PWK[k].tip,PWK[k].n].map(s=>HINT.short(say(s)))))));const sh=HINT.show;HINT.show=function(txt){if(running&&AL.on()&&(tips().has(this.short(txt))||/ LV\d/.test(txt)))return false;return sh.apply(this,arguments);};}
  // EMP: the rules take the shots at once; the picture lets each one stand until the front reaches it
  const emp=ABIL.emp;ABIL.emp=function(){const b=G.eb.slice(),r=G.ab&&G.ab.rings.length,o=emp.apply(this,arguments);if(AL.on()&&G.ab.rings.length>(r||0)){const s=new Set(G.eb);AVARMS.gone(b.filter(q=>!s.has(q)));AL.say('EMP','shots near you go out',AVARMS.COL.emp);AVARMS.Z.got=null;AL.msg.t-=.5;}return o;};
  // the button beside EMP burns the running power in one blast: it says so, not HOMING or SLOW
  if(window.ABUP&&ABUP.nm){const nm=ABUP.nm;ABUP.nm=function(){return AL.on()?'BLAST':nm.apply(this,arguments);};}
  NR.on('runStart',()=>{dn=hi=0;AL.msg=null;});NR.on('tick',()=>{if(!hi&&G.live&&!G.dead&&AL.on()&&!AL.msg&&!(G.banner.t>0&&!G.banner.sm)&&G.en.some(e=>e.x<W-40)){hi=1;AL.hello();}});
  // DASH pushes what is near aside (never a boss, a gate or what is not yet in the fight); it hurts nobody
  NR.on('tick',dt=>{if(!G||!G.live||G.dead||!AL.on())return;if(!(P.dashT>0)){AL.dq=0;return;}if(!AL.dq){AL.dq=1;if(dn++<3){AL.say('DASH','nothing hits you now',[.3,.95,1.7]);AVARMS.Z.got=null;AL.msg.t-=.85;}}for(const e of G.en){if(e.type==='boss'||e.type==='gate'||e.gr||e.hp<=0||e.dying)continue;const dx=e.x-P.x,dy=e.y-P.y,l=Math.hypot(dx,dy)||1,R=95+(e.r||14);if(l>R)continue;const f=420*dt*(1-l/R);e.x+=dx/l*f;e.y=clamp(e.y+dy/l*f,20,H-20);}});
  // the buttons answer under the finger
  const st=document.createElement('style');st.textContent='html.ave #touch button#bDash:active,html.ave #touch button#bEmp:active{transform:scale(.88);filter:brightness(1.7)!important}';document.head.append(st);}
