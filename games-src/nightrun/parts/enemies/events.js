// PURPOSE: new flight view (?shot=1): about every 10 s ONE event with targets of another KIND: PICK (three cargo lifters, shoot open the one I want), RUN (chase: fly through the green rings of a runaway, shots do nothing to it), MIR (a foe behind a mirror sends my shots back while it is shut: leave its line, fire when it opens), HALL (a tunnel, three beams with a gap), GUARD (a gunship in the haze shoots at a transport of ours that limps along under my ship: I fly in the way and my shield takes the shots), DARK (the street lights fail: hit the foe that lights up). LOW (between the cars, the group is a snake) only by ?ev=low: judges called it the same act three times. The carrier (waves/stage1fun.js) and a boss are events of their own: none beside them
// FLAG: events (?events=0 = formations only; ?ev=pick|run|mir|hall|guard|dark|low = only this one; without ?shot=1, with ?dist=0 or ?forms=0 nothing here runs)
// TEST: qa/events-test.js, ../orch/play-judge.cjs
/* ---------- events.js. Loaded before forms.js, which asks it: shut (nobody new comes in), snake(i, t) (places of the low run), run (the marked foe). Drawing: film/avenue-game.js reads low, dark, hall; film/avenue-events.js draws rings, mirror, transport. Nobody ever comes from behind.
   Speeds: the hall and its beams come at VS metres a second, .13 m = one unit of depth. ---------- */
const EVS=window.EVS={ON:!!(window.AVENUE&&AVENUE.DEEP)&&!/[?&](events|forms)=0/.test(location.search),ONLY:(location.search.match(/[?&]ev=(low|run|dark|hall|pick|mir|guard)/)||[])[1],
  /* every stage has ONE act that comes again and again and grows, so that three stages in a row ask for three different things of the thumb: chase, wait, stand in the way, fly through, then dark and cargo; the third event of four is another one, for a change */
  M:['run','mir','guard','hall','dark','pick'],act(n){const m=ST.n-1;return this.M[(m+(n%4===2?3:0))%6];},lv:0,DUR:{low:8,run:12,dark:7,hall:11,pick:8,mir:12,guard:11.5},EVERY:10,VS:36,RV:225,RR:78,REST:4,GAP:230,LONG:230,TXT:{low:['DOWN BETWEEN THE CARS','follow the snake from side to side'],run:['CHASE','fly through its green rings: 5 catch it'],pick:['CARGO','shoot open ONE: it is yours'],mir:['MIRROR','opens only when you leave its line. Green: fire'],guard:['OUR TRANSPORT','fly in the way of the shots: your shield holds'],dark:['LIGHTS OUT','hit the one that lights up: triple damage'],hall:['TUNNEL','fly through the gaps: unhurt = a gift']},
  k:null,t0:0,n:0,next:1e9,run:null,mir:null,ally:null,box:[],rings:[],gates:[],wait:0,log:[],
  age(){return this.k&&!this.wait?G.t-this.t0:-1;},
  get shut(){return!!this.k&&!/low|dark/.test(this.k);},
  ease(a,b){const u=clamp((a-0)/b,0,1);return u*u*(3-2*u);},
  env(k,i,o){if(this.k!==k||this.wait)return 0;const a=this.age(),d=this.DUR[k];return Math.min(this.ease(a,i),this.ease(d-a,o));},
  /* in the chase and before the transport there is nothing to shoot: my gun rests */
  get quiet(){return!!this.k&&!this.wait&&/run|guard/.test(this.k);},
  low(){return this.env('low',1.3,1.3);},
  /* the lamps stutter twice, then they are gone */
  dark(){const a=this.age(),e=this.env('dark',.5,1);return this.k==='dark'&&a<.9&&!SET.calm&&!SET.rm?a<.18||a>.42&&a<.6?.75:a<.6?.15:1:e;},
  /* metres from my place of rest to the mouth of the hall, and its length; null = none */
  hall(){return this.k==='hall'&&!this.wait?[(3.4-this.age())*this.VS,this.LONG]:null;},
  snake(i,t){const w=t*1.1-i*1.25;return[500+i*61,270+205*Math.sin(w)];},
  start(k){this.lv=Math.min(2,this.log.filter(l=>l[1]===k).length+(ST.n>=7?1:0));this.k=k;this.t0=G.t;this.wait=/hall|pick/.test(k)?1:0;this.w0=G.t;this.log.push([+G.t.toFixed(1),k]);if(!this.wait)this.go();},
  go(){this.wait=0;this.t0=G.t;G.hurtN=G.hurtN||0;this.hp0=G.hurtN;const k=this.k,x=this.TXT[k];banner(x[0],x[1],false,4.2);if(G.banner)G.banner.t=G.banner.m=this.DUR[k]-1.5;try{AU.sfx(k==='dark'?'phase':'warn');}catch(e){}
    const own=this.own;
    if(this.shut)this.clear(G.en);   // a scene of its own: the others leave
    if(k==='run'){const e=this.run=own(()=>en('drone',{x:W+240,y:270,hp:9}));e.ev='run';e.el=0;e.amp=0;e.hp=e.max=e._h=900;e.score=1500;e.bf=99;e.sd=GR()*6;e.noRam=1;e.got=0;this.rings=[];this.rn=0;}
    if(k==='pick'){const T=[WP.canGain()?'up':'pw',P.hp<P.max?'hp':'pw','emp'];this.box=T.map((t,i)=>{const e=own(()=>en('drone',{x:W+260+i*30,y:75+i*195,hp:9}));e.ev='pick';e.noRam=1;e.hy=50;e.look3='crate';e.el=0;e.amp=0;e.i=i;e.bf=99;e.score=300;e.hp=e.max=e._h=this.tough(1.5);e.r=18;e.pk={t,x:e.x,y:e.y,vx:0,vy:0,bob:i*2,slp:1,evh:1};if(t==='pw')e.pk.k=PW.pick();G.pk.push(e.pk);return e;});}
    if(k==='mir'){const e=this.mir=own(()=>en('turret',{x:W+240,y:270,hp:9}));e.ev='mir';e.noRam=1;e.hy=40;e.el=0;e.amp=0;e.bf=99;e.score=1200;e.hp=e.max=e._h=this.tough(3);e.back=0;e.open=0;e.half=0;e.c=0;e.ty=0;e.my=270;   /* its own place: other scripts move turrets too */
     }
    if(k==='guard'){this.ally={x:760,y:270,hp:3,t:-9,on:0,ct:-9,aim:0};this.gn=0;this.gf=[];const e=this.gun=own(()=>en('gunship',{x:W+240,y:270,hp:9}));e.ev='gun';e.noRam=1;e.hy=40;e.el=0;e.amp=0;e.bf=99;e.score=1200;e.hp=e.max=9;}   /* it stands in the haze, out of the reach of my gun (FRM.REACH): nothing to shoot here */
    if(k==='hall'){let y=P.y<270?370:170;const n=this.lv?4:3;for(let i=0;i<n;i++){const g=own(()=>en('gate',{x:W+900,y:270,hp:9999,gap:this.GAP,gy:y}));g.type='gate';g.gap=this.GAP;g.gy=y;g.hp=g.max=9999;g.ev='hall';g.d=(3.4+1.7+i*(this.lv?1.25:1.65))*this.VS;this.gates.push(g);y=clamp(y+(y>270?-1:1)*(120+GR()*90),this.GAP/2+25,H-this.GAP/2-25);}}},
  /* how much hull a foe needs to stand s seconds in my fire: the damage I did in the last fights says it (dps), never less than the plain gun does */
  tough(s){return Math.round(Math.max(9,this.dps)*s);},dps:9,
  line(e){return Math.abs(e.y-P.y)<82;},   // a wide gun hits everything: only what stands in my own line gives way
  own(f){if(window.WV)WV.own++;try{const e=f();e.fp=null;if(e.type!=='gate')e.x=W+240;return e;}finally{if(window.WV)WV.own--;}},   // fp: the paths of formations.js would carry it off
  gift(x,y){G.pk.push({t:P.hp<P.max?'hp':WP.canGain()?'up':'shard',x,y,vx:-60,vy:0,bob:0});},   // a clean tunnel, a caught runaway: the hull first, then a weapon part
  clear(L){for(const e of L)if(e.al&&e.wv&&!/^(out|wait)$/.test(e.al.ph)){e.wv.st='out';e.wv.hi=1.2;e.arm=false;e.al.ph='out';e.al.t=0;}},   // up and away over the roofs; the stage script alone would call them back
  end(){for(const b of this.box){if(!b.dead)b.dead=1;if(b.pk.evh)b.pk.dead=1;}this.box=[];this.rings=[];if(this.mir&&!this.mir.dead)this.mir.dead=1;this.mir=null;for(const e of this.gf||[])if(!e.dead)e.dead=1;this.gf=[];if(this.gun&&!this.gun.dead)this.gun.dead=1;this.gun=null;this.ally=null;for(const g of this.gates)g.dead=1;this.gates=[];if(this.run&&!this.run.dead)this.run.dead=1;this.run=null;if(this.k&&G.banner)G.banner.t=Math.min(G.banner.t,.25);if(this.k&&ST.n>=6&&++this.dc%2===1){this.duel=G.t+.5;this.next=Math.max(this.next,G.t+5.5);}this.k=null;this.wait=0;},
  /* from stage 6 on every second event is followed by ONE laser threat of counter.js, in the empty street before the next group stands: the walls were most of what hit one there, and no event let them in any more */
  DUEL:['wall','seek','curt','seek'],duel:0,dc:0,dn:0,
  strike(){this.duel=0;if(G.boss||!CTR.live()||CTR.noAuto||G.transT>=0)return;const o=CTR.kinds(),D=this.DUEL.filter(k=>o.includes(k));if(!D.length)return;const k=D[this.dn%D.length];if(k==='seek'&&!G.en.some(e=>e.al&&e.al.ph==='on')){this.duel=G.t+.3;return;}this.dn++;CTR.start(k);},
  get laser(){return CTR.walls.length+CTR.curts.length>0;},
  /* the one word at the frame: [where, what, colour] */
  say(){const e=this.mir,A=this.ally;if(G.en.some(e=>e.type==='boss'&&!e.dead)){   /* not G.boss: it is hidden while the bars are drawn */const m=window.BMV&&BMV.hz?BMV.hz.filter(z=>z.mk&&/^safe/.test(z.s)&&G.t<z.off).sort((a,b)=>(a.bad?1:0)-(b.bad?1:0))[0]:null;if(!m)return null;if(m.s==='safe'){const i=Math.abs(P.y-m.y)<m.h/2;return m.bad?i?[{x:P.x+170,y:m.y},m.y<270?'LEAVE THIS LANE ►':'◄ LEAVE THIS LANE','#ff8a70']:null:[{x:P.x+170,y:m.y},i?'SAFE HERE':'SAFE: GET IN HERE','#7dffb0'];}
      const d=m.x-P.x,i=Math.abs(d)<m.w/2;return m.bad?i?[{x:P.x+90,y:P.y},'ROCKS: MOVE AWAY','#ff8a70']:null:[{x:P.x+90,y:P.y},i?'SAFE HERE':d<0?'SAFE: PULL BACK':'SAFE: GO FORWARD','#7dffb0'];}   /* a boss: the lane it leaves free or will strike */if(!this.k){const w=CTR.walls.filter(w=>w.x>P.x+30&&!w.done).sort((a,b)=>a.x-b.x)[0];if(!w)return null;const g=w.gap;return[{x:Math.min(w.x,W-90),y:g?g.y:270},g?w.warn>0?'LASER WALL: GET TO THE GAP':'FLY THROUGH HERE':w.warn>0?'LASER WALL':'DASH THROUGH',g?'#7dffb0':'#ff8a70'];}if(this.wait)return null;if(this.k==='mir'&&e&&!e.dead&&e.x<W-60)return e.open?this.line(e)?null:[e,'GET IN ITS LINE','#7dffb0']:Math.abs(e.y-P.y)<62?[e,'LEAVE ITS LINE','#ff8a70']:null;return this.k==='guard'&&A&&this.age()>1.2&&!A.on?[A,'FLY IN THE WAY','#ff8a70']:null;},
  tick(dt,L){if(!this.ON)return;for(const e of G.en)if(e.ev)e.fp=null;const other=FRM.guest();
    if(!this.k){if(this.duel&&G.t>=this.duel)this.strike();if(this.laser)this.next=Math.max(this.next,G.t+1);if(other){this.next=Math.max(this.next,G.t+5);return;}if(this.next>1e8&&L.some(e=>e.al.ph==='on'))this.next=G.t+5;   // the first one 5 s after the first foe stands in its place
      if(G.t>=this.next){const k=this.ONLY||this.act(this.n);this.n++;this.start(k);this.next=G.t+this.EVERY;}return;}
    if(other&&this.k!=='hall'){this.end();return;}
    if(this.shut)for(const p of G.pk)if(!p.dead&&!p.evh&&p.t!=='shard'&&p.x>P.x+40&&!(this.box.some(e=>e.pk===p)))p.vx=Math.min(p.vx,-420);   // a sign left over comes to me at once: none hangs before the scene
    if(this.wait){if(!L.length&&!(this.k==='pick'&&G.pk.some(p=>!p.dead&&p.t!=='shard'&&p.x>P.x))||G.t-this.w0>4){this.clear(L);this.go();}return;}   // whoever is left makes room
    const a=this.age();
    if(this.k==='run'){const e=this.run;if(!e||e.dead||e.hp<=0){this.end();this.next=Math.max(this.next,G.t+this.REST);return;}
      const u=Math.min(1,a/2.2),s=u*(2-u),o=a>this.DUR.run-1.2?a-this.DUR.run+1.2:0,y=270+170*Math.sin(a*(.95+.14*this.lv)+e.sd)*(.45+.55*s);e.t=0;e.bf=99;e.arm=false;e.x=W+240-(W+240-535)*s+24*Math.sin(a*2.1)+o*o*420;e.y=e.by=clamp(y,45,495);e.hp=e._h;   /* only the rings bring it down */
      if(a>1.7+this.rn*1.15&&this.rn<7){this.rn++;this.rings.push({x:e.x-20,y:e.y,t:G.t,n:this.rn});}
      if(ST.n>=3&&a>2.2&&a<this.DUR.run-2.4&&a>(e.sh||0)){e.sh=a+(ST.n>=7?1.0:1.5);const d=Math.atan2(P.y-e.y,P.x-e.x);eb.src=e;for(const q of ST.n>=7?[-.16,0,.16]:[-.09,.09])eb(e.x-20,e.y,d+q,220,'#ff3050');eb.src=null;}   /* from stage 3 on it fires back while I follow */
      for(const o of this.rings){if(o.got||o.miss)continue;o.x-=this.RV*dt;if(o.x<=P.x){if(Math.abs(o.y-P.y)<this.RR){o.got=G.t;e.got++;try{AU.sfx('up');}catch(_){}e.flash=.12;if(e.got<5)floater(P.x+60,P.y-40,e.got+' of 5','#7dffb0');else{e.hp=0;e.dead=1;kill(e);return;}}else o.miss=G.t;}}
      for(const o of this.rings)if(o.got||o.miss)o.x-=this.RV*dt;this.rings=this.rings.filter(o=>o.x>P.x-70&&!(o.got&&G.t-o.got>.5));}
    if(this.k==='pick'){const u=Math.min(1,a/1.8),q=u*(2-u),o=a>this.DUR.pick-1?a-this.DUR.pick+1:0;for(const e of this.box){if(e.dead){continue;}e.t=0;e.bf=99;e.arm=false;e.x=W+260-(W+260-505-10*Math.sin(a+e.i*2))*q+o*o*500;e.y=e.by=75+e.i*195+10*Math.sin(a*1.4+e.i);if(this.line(e))e._h=e.hp;else e.hp=e._h;const k=e.pk;if(k.evh&&!this.took&&(k.dead||!G.pk.includes(k))){k.dead=0;k._q=0;if(k.t==='pw')k.t='hp';if(!G.pk.includes(k))G.pk.push(k);}if(k.evh){k.x=e.x-26;k.y=e.y;k.vx=k.vy=0;}}
      if(this.box.some(e=>e.dead)&&!this.took){this.took=G.t;for(const e of this.box)if(!e.dead)e.pk.dead=1;}
      if(this.took&&G.t-this.took<1.2)for(const e of this.box)if(!e.dead){e.hp=e.max;e.x+=(G.t-this.took)**2*500;}
      if(this.took&&G.t-this.took>1.2){this.took=0;this.box=this.box.filter(e=>!e.dead);this.end();this.next=Math.max(this.next,G.t+this.REST);return;}}
    if(this.k==='mir'){const e=this.mir;if(!e||e.dead||e.hp<=0){this.mir=null;this.end();this.next=Math.max(this.next,G.t+this.REST);return;}
      const u=Math.min(1,a/1.8),q=u*(2-u),o=a>this.DUR.mir-1?a-this.DUR.mir+1:0,c=e.c=a<1.2?0:e.c>3.9?0:e.c+(e.slip||Math.abs(e.y-P.y)>=62?dt:0);   /* its clock stands while I am in its line (the red line of film/avenue-events.js): whoever stays there never sees it open */if(a>1.2&&!e.ty)e.ty=e.my;
      e.t=0;e.bf=99;e.arm=false;{const w=e.slip,q=e.open;e.slip=a>1.2&&c>1.95;e.open=a>1.2&&c>2.4?1:0;if(e.open&&!q)for(const b of G.eb)if(b.mir&&b.x>430)b.dead=1;   /* green = safe: its shots go out, but not those that are nearly here */if(e.slip&&!w)e.ty=P.y+(P.y>270?-1:1)*175;}e.x=W+240-(W+240-590)*q+o*o*420;{const d=(e.slip||e.ty?e.ty:P.y)-e.my;e.y=e.by=e.my=clamp(e.my+clamp(d,-1,1)*Math.min(Math.abs(d),(e.slip?380:85)*dt),60,480);}   /* it comes in on my line and then keeps its place, so that leaving it is enough; before it opens it slips aside: I have to follow */
      if(e.open&&this.line(e)){if(e.hp<e._h)e.hp-=.5*(e._h-e.hp);if(!e.half&&e.hp<e.max/2){e.hp=e.max/2;e.half=1;e.flash=.15;e.c=0;try{AU.sfx('warn');}catch(_){}}e._h=e.hp;}   /* half gone: the plates slam shut, it has to be waited for a second time */else{e.hp=e._h;if(!e.open)
        for(const b of G.pb)if(!b.dead&&b.x>e.x-62&&b.x<e.x+30&&Math.abs(b.y-e.y)<46){b.dead=1;e.ping=G.t;e.py=b.y;if(G.t-e.back>.42&&a>1.6){e.back=G.t;const d=Math.atan2(P.y-e.y,P.x-e.x);eb.src=e;{const n=G.eb.length;for(const f of[[0],[-.09,.09],[-.17,0,.17]][this.lv])eb(e.x-50,e.y,d+f,215,'#ff3050');for(let i=n;i<G.eb.length;i++)G.eb[i].mir=1;}eb.src=null;}}}}
    if(this.k==='guard'){const A=this.ally,e=this.gun,D=this.DUR.guard,o=a>D-.9?a-D+.9:0,Y=t=>270+150*clamp(1.7*Math.sin(t*(.85+.1*this.lv)),-1,1),gap=[1.4,1.15,.95][this.lv];
      if(!A||!e||e.dead||e.hp<=0){this.gun=null;this.end();this.next=Math.max(this.next,G.t+this.REST);return;}
      const u=Math.min(1,a/2.2),q=u*(2-u);A.x=760-598*q+o*o*900;A.y=Y(a);   /* it falls back until it limps under my ship; whatever is meant for it has to pass me */
      const v=Math.min(1,a/2.6);e.t=0;e.bf=99;e.arm=false;e.x=W+240-(W+240-835)*v*(2-v)+o*o*420;e.hp=e.max;{const y=(A.y<270?435:105)+14*Math.sin(a*1.7);e.y=e.by=e.my=e.my===undefined?y:e.my+clamp(y-e.my,-420*dt,420*dt);}   /* it stays on the other side of the street: only who stands in the way helps */
      const on=u===1&&Math.abs(P.y-A.y)<66;if(on&&!A.on)try{AU.sfx('up');}catch(_){}A.on=on?1:0;
      if(a>3.2+this.gn*gap&&this.gn<5+this.lv){this.gf.push({a0:a,x0:e.x-50,y0:e.y,y1:Y(a+1.4),x:e.x-50,y:e.y});this.gn++;try{AU.sfx('warn');}catch(_){}}A.aim=a>2.3&&a<D-1.2;
      for(const s of this.gf){if(s.dead)continue;const u=(a-s.a0)/1.4;s.x=s.x0-(s.x0-A.x)*u;s.y=s.y0+(s.y1-s.y0)*u;
        if(A.on&&s.x<P.x+62){s.dead=1;A.ct=G.t;burst(P.x+58,P.y,'#7dffb0',18,260);floater(P.x+60,P.y-40,'HELD','#7dffb0');shake(2);continue;}if(u<1)continue;s.dead=1;
        A.hp--;A.t=G.t;burst(A.x+10,A.y,'#ffb060',26,300);shake(6);try{AU.sfx('boom');}catch(_){}if(A.hp<=0){floater(A.x+60,A.y-20,'TRANSPORT LOST','#ff7a7a');this.end();this.next=Math.max(this.next,G.t+this.REST);return;}}}
    if(this.k==='hall')for(const b of G.eb)if(b.x>P.x+260)b.dead=1;   // in the tunnel only the beams are a danger: a stray shot took the gift of a clean flight
    if(this.k==='hall')for(const g of this.gates){const x=170+(g.d-a*this.VS)/.13;g.x=x>W?W+(x-W)/3:x;g.t=2.8;g.y=270;g.by=270;g.on=g.x<W-10;if(x<-40)g.dead=1;}
    if(this.k==='dark')for(const e of L){const h=e._eh===undefined?e.hp:e._eh;if(e.arm&&e.hp<h&&e.hp>0)e.hp-=2*(h-e.hp);e._eh=e.hp;}
    if(a>this.DUR[this.k]){if(this.k==='guard'&&this.ally){floater(this.ally.x-40,270,'TRANSPORT SAFE','#7dffb0');this.gift(W*.6,270);}if(this.k==='hall'&&this.hp0===G.hurtN)this.gift(W*.8,270);if(this.k==='run')floater(W*.6,H*.4,'IT GOT AWAY','#8fa3c7');this.end();this.next=Math.max(this.next,G.t+this.REST);}}};
if(EVS.ON){
  {const c=SH.cellOn;SH.cellOn=function(){return!EVS.quiet&&c.apply(this,arguments);};const b=WP.beat;WP.beat=function(){if(!EVS.quiet)b.apply(this,arguments);};}
  NR.on('runStart',()=>{if(window.MM&&MM.live&&!MM.live.ev){const l=MM.live;MM.live=function(){return!EVS.k&&l.apply(this,arguments);};MM.live.ev=1;}   /* fair.js: no column strike in an event */EVS.gates=[];EVS.run=null;EVS.k=null;EVS.wait=0;EVS.mir=EVS.ally=null;EVS.box=[];EVS.rings=[];EVS.gf=[];EVS.gun=null;EVS.took=0;EVS.dps=9;EVS.duel=EVS.dn=EVS.dc=0;EVS.n=0;EVS.next=1e9;EVS.log=[];});
  NR.on('kill',o=>{const e=o&&o.e;if(!e||!/^(run|mir|pick)$/.test(e.ev))return;if(e.ev==='pick'){const k=e.pk;k.evh=0;k.vx=-150;k._on=1;return;}floater(e.x,e.y-20,e.ev==='run'?'CAUGHT':'BROKEN','#7dffb0');EVS.gift(e.x,e.y);});
  if(window.CTR){const b=CTR.bar;CTR.bar=function(){if(FRM.on()&&(EVS.k||EVS.next-G.t<2))return;return b.apply(this,arguments);};}   // counter.js: its laser walls never come in an event (they swept through the tunnel: 59 of 76 hits in stages 6 and 7)
  {let ac=0,q=0;NR.on('tick',dt=>{if(!running||!G||G.dead||EVS.k)return;let d=0;for(const e of G.en){if(e.ev||e.gnd)continue;const h=e._eq===undefined?e.hp:e._eq;if(e.hp<h)d+=Math.min(h-Math.max(0,e.hp),40);e._eq=e.hp;}if(d>0||ac>0){q+=d;ac+=dt;}if(ac>1.5){EVS.dps=EVS.dps*.6+.4*q/ac*1.6;ac=q=0;}});}   // what I do a second to a foe in my line
  if(window.LEAK&&LEAK.rdy){const r=LEAK.rdy;LEAK.rdy=function(on){return r.call(this,on&&!EVS.k&&!FRM.tgt);};NR.on('tick',()=>{const e=(EVS.k||FRM.tgt)&&document.getElementById('retReady');if(e&&e.style.display!=='none')e.style.display='none';});}   // NEXT WAVE is never written across an event or the marked foe
  NR.on('stageClear',()=>{if(EVS.k)EVS.end();EVS.duel=0;EVS.next=1e9;});   // nothing of an event hangs in the air when the stage is won
  NR.on('hurt',()=>{if(G)G.hurtN=(G.hurtN||0)+1;});
}
