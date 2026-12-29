// PURPOSE: new flight view (?shot=1): every 10 s ONE event that changes what I do: LOW (the fight goes down between the cars, the group is a snake), RUN (one marked foe flees: shoot it in 7 s), DARK (the street lights fail: hit the foe that lights up), HALL (a tunnel, three beams with a gap). The carrier (waves/stage1fun.js) and a boss are events of their own: none beside them
// FLAG: events (?events=0 = formations only; ?ev=low|run|dark|hall = only this one; without ?shot=1, with ?dist=0 or ?forms=0 nothing here runs)
// TEST: qa/events-test.js, ../orch/play-judge.cjs
/* ---------- events.js. Loaded before forms.js, which asks it: shut (nobody new comes in), snake(i, t) (places of the low run), run (the marked foe). Drawing: film/avenue-game.js reads low, dark, hall. Nobody ever comes from behind.
   Speeds: the hall and its beams come at VS metres a second, .13 m = one unit of depth. ---------- */
const EVS=window.EVS={ON:!!(window.AVENUE&&AVENUE.DEEP)&&!/[?&](events|forms)=0/.test(location.search),ONLY:(location.search.match(/[?&]ev=(low|run|dark|hall)/)||[])[1],
  L:['low','run','dark','hall'],DUR:{low:8,run:9.2,dark:7,hall:11},EVERY:10,VS:36,GAP:230,LONG:230,TXT:{low:['DOWN BETWEEN THE CARS','follow the snake from side to side'],run:['RUNAWAY','shoot the marked one: repair or weapon part'],dark:['LIGHTS OUT','hit the one that lights up: triple damage'],hall:['TUNNEL','fly through the gaps: unhurt = a gift']},
  k:null,t0:0,n:0,next:1e9,run:null,gates:[],wait:0,log:[],
  age(){return this.k&&!this.wait?G.t-this.t0:-1;},
  get shut(){return this.k==='hall'||this.k==='run';},
  ease(a,b){const u=clamp((a-0)/b,0,1);return u*u*(3-2*u);},
  env(k,i,o){if(this.k!==k||this.wait)return 0;const a=this.age(),d=this.DUR[k];return Math.min(this.ease(a,i),this.ease(d-a,o));},
  low(){return this.env('low',1.3,1.3);},
  /* the lamps stutter twice, then they are gone */
  dark(){const a=this.age(),e=this.env('dark',.5,1);return this.k==='dark'&&a<.9&&!SET.calm&&!SET.rm?a<.18||a>.42&&a<.6?.75:a<.6?.15:1:e;},
  /* metres from my place of rest to the mouth of the hall, and its length; null = none */
  hall(){return this.k==='hall'&&!this.wait?[(3.4-this.age())*this.VS,this.LONG]:null;},
  snake(i,t){const w=t*1.1-i*1.25;return[500+i*61,270+205*Math.sin(w)];},
  start(k){this.k=k;this.t0=G.t;this.wait=k==='hall'?1:0;this.w0=G.t;this.log.push([+G.t.toFixed(1),k]);if(!this.wait)this.go();},
  go(){this.wait=0;this.t0=G.t;G.hurtN=G.hurtN||0;this.hp0=G.hurtN;const k=this.k,x=this.TXT[k];banner(x[0],x[1],false,2.4);try{AU.sfx(k==='dark'?'phase':'warn');}catch(e){}
    const own=f=>{if(window.WV)WV.own++;try{return f();}finally{if(window.WV)WV.own--;}};
    if(k==='run'){this.clear(G.en);   /* a duel: the others leave */const e=this.run=own(()=>en('drone',{x:W+240,y:270,hp:9}));e.ev='run';e.el=0;e.amp=0;e.hp=e.max=Math.round(30+4*Math.min(ST.n,12));e.score=1500;e.bf=99;e.sd=GR()*6;e.noRam=1;}
    if(k==='hall'){let y=P.y<270?370:170;for(let i=0;i<3;i++){const g=own(()=>en('gate',{x:W+900,y:270,hp:9999,gap:this.GAP,gy:y}));g.type='gate';g.gap=this.GAP;g.gy=y;g.hp=g.max=9999;g.ev='hall';g.d=(3.4+1.7+i*1.65)*this.VS;this.gates.push(g);y=clamp(y+(y>270?-1:1)*(120+GR()*90),this.GAP/2+25,H-this.GAP/2-25);}}},
  gift(x,y){G.pk.push({t:P.hp<P.max?'hp':WP.canGain()?'up':'shard',x,y,vx:-60,vy:0,bob:0});},   // a clean tunnel, a caught runaway: the hull first, then a weapon part
  clear(L){for(const e of L)if(e.al&&e.wv&&!/^(out|wait)$/.test(e.al.ph)){e.wv.st='out';e.wv.hi=1.2;e.arm=false;e.al.ph='out';e.al.t=0;}},   // up and away over the roofs; the stage script alone would call them back
  end(){for(const g of this.gates)g.dead=1;this.gates=[];if(this.run&&!this.run.dead)this.run.dead=1;this.run=null;this.k=null;this.wait=0;},
  tick(dt,L){if(!this.ON)return;const other=FRM.guest();
    if(!this.k){if(other){this.next=Math.max(this.next,G.t+5);return;}if(this.next>1e8&&L.some(e=>e.al.ph==='on'))this.next=G.t+5;   // the first one 5 s after the first foe stands in its place
      if(G.t>=this.next){const k=this.ONLY||this.L[(ST.n-1+this.n)%4];this.n++;this.start(k);this.next=G.t+this.EVERY;}return;}
    if(other&&this.k!=='hall'){this.end();return;}
    if(this.wait){if(!L.length||G.t-this.w0>4){this.clear(L);this.go();}return;}   // whoever is left makes room
    const a=this.age();
    if(this.k==='run'){const e=this.run;if(!e||e.dead||e.hp<=0){this.run=null;this.k=null;this.next=Math.max(this.next,G.t+2);return;}
      const u=Math.min(1,a/2.2),s=u*(2-u),o=a>this.DUR.run-1.2?a-this.DUR.run+1.2:0,y=270+200*Math.sin(a*1.35+e.sd)*(.45+.55*s);e.t=0;e.bf=99;e.arm=false;e.x=W+240-(W+240-535)*s+24*Math.sin(a*2.1)+o*o*420;e.y=e.by=clamp(y,45,495);}
    if(this.k==='hall')for(const g of this.gates){const x=170+(g.d-a*this.VS)/.13;g.x=x>W?W+(x-W)/3:x;g.t=2.8;g.y=270;g.by=270;g.on=g.x<W-10;if(x<-40)g.dead=1;}
    if(this.k==='dark')for(const e of L){const h=e._eh===undefined?e.hp:e._eh;if(e.arm&&e.hp<h&&e.hp>0)e.hp-=2*(h-e.hp);e._eh=e.hp;}
    if(a>this.DUR[this.k]){if(this.k==='hall'&&this.hp0===G.hurtN)this.gift(W*.8,270);if(this.k==='run')floater(W*.6,H*.4,'IT GOT AWAY','#8fa3c7');this.end();this.next=Math.max(this.next,G.t+2);}}};
if(EVS.ON){
  NR.on('runStart',()=>{EVS.gates=[];EVS.run=null;EVS.k=null;EVS.wait=0;EVS.n=0;EVS.next=1e9;EVS.log=[];});
  NR.on('kill',o=>{const e=o&&o.e;if(!e||e.ev!=='run')return;floater(e.x,e.y-20,'GOT IT','#ffe14d');EVS.gift(e.x,e.y);});
  if(window.CTR){const b=CTR.bar;CTR.bar=function(){if(FRM.on()&&(/hall|dark/.test(EVS.k)||!EVS.k&&EVS.next-G.t<2))return;return b.apply(this,arguments);};}   // counter.js: its laser walls never come in the tunnel or in the dark (they swept through the tunnel: 59 of 76 hits in stages 6 and 7)
  NR.on('hurt',()=>{if(G)G.hurtN=(G.hurtN||0)+1;});
}
