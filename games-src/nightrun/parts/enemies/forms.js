// PURPOSE: new flight view (?shot=1): every foe flies PASSES. Out of the haze in a wide bow from side to side, lined up, one run at me while it fires, fastest at its nearest point, up over the roofs, and in again from the front. One starts after the other, so that one or two are always on a run. Heavy ones (gunship, turret) fly a slow S from wall to wall. Six formations differ in height, width and rhythm of the passes; one foe is marked as the first target; every stage and the escorts of bosses
// FLAG: forms (?forms=0 = the two rows of alive.js; without ?shot=1 or with ?dist=0 nothing here runs)
// TEST: qa/forms-test.js, qa/foes-path.cjs, ../orch/play-judge.cjs
/* ---------- forms.js. Rides on alive.js (guns, rams, lead) and replaces its mover. waves.js / slice.js / dir.js still decide WHO comes and WHEN.
   - Nobody HOLDS a place (owner, 29 Dec: "enemies fly like idiots"; six judges: "they hang in the air"). The whole way of a foe is one function of time, way(a, T); its pose (film/avenue-game.js) reads the same function ahead.
   - al.ph: wait (out of sight, in the queue) | in | sweep (the run and the climb out) | on (heavy ones, their S) | tell, charge (a ram) | out (called away) | limp (a wing is gone).
   - Units are pixels of the game's field: x = depth (.13 m), y = across (.048 m); the third number is metres up. ---------- */
if(AL.FAR){
const FRM=window.FRM={WAY:1.5,TW:5.4,TF:2.8,REACH:860,is:!/[?&]forms=0/.test(location.search),CAP:4,WIDE:innerWidth>=innerHeight,k:0,n:0,t0:0,tgt:null,tt:0,grp:null,log:[],
  /* one pass: IN s from the haze (X0) to the line-up (XL), RUN s down to XB, ARC s of pull-up (nearest XB - 153 units = 31 m), UP s straight up out of the picture. V = units a second, less than nothing = at me */
  X0:1230,XL:850,XB:560,IN:3.7,RUN:1.18,ARC:.75,UP:.55,VL:-170,VB:-320,
  /* hi = metres up as it comes out of the haze (over the roofs +, out of the traffic -), amp = how wide it swings, w = half swings on its way in, alt = every second one from the other side, gap = seconds from one to the next */
  F:[{n:'wedge',hi:14,amp:180,w:1.8,alt:1,gap:1.35},
     {n:'wall',hi:24,amp:205,w:1.7,alt:1,gap:1.5},
     {n:'wheel',hi:-9,amp:205,w:2.1,alt:0,gap:1.4},
     {n:'pincer',hi:16,amp:205,w:1.9,alt:1,gap:1.2},
     {n:'wave',hi:-10,amp:190,w:2.0,alt:1,gap:1.4,ram:1},
     {n:'snake',hi:-7,amp:205,w:2.0,alt:0,gap:1.25},
     {n:'stair',hi:14,amp:190,w:1.8,alt:1,gap:1.5}],
  /* a heavy one: a flat eight from wall to wall, near or far lane [x, metres up] */
  LANE:[[655,2],[790,9]],HW:1.2,
  /* a boss fights from three places, one for each third of its hull: over the roofs' edge, in the middle, low over the cars, each a little to another side; which comes first differs from boss to boss. [aside, metres up, sway] */
  BERTH:[[-10,6.5,12],[14,.3,28],[42,-4.5,12]],   /* its wings are 27 m wide in a street of 34: it swayed into the walls */
  berth(e,dt){const o=[[1,0,2],[0,2,1],[2,1,0]][(ST.n+(e.mini?1:0))%3],b=this.BERTH[o[Math.min(2,Math.floor(3*(1-Math.max(0,e.hp)/e.max)))]],q=e.berth||(e.berth=[0,0,0]),k=1-Math.exp(-dt*.9);for(let i=0;i<3;i++)q[i]+=(b[i]-q[i])*k;e.fly=s=>[e.x,H/2-20+q[0]+(b[0]-q[0])*(1-Math.exp(-s*.9))+Math.sin((e.t+s)*.7)*q[2]];e.y=e.fly(0)[1];},
  boss(){return G.boss&&!G.boss.dead?G.boss:null;},
  guest(){return this.boss()||CARC();},
  on(){return this.is&&AL.FAR&&RET.alive&&!G.lab&&!G.tut;},
  /* stages 7 and up, challenges, endless, escorts: a flying foe of the director is taken over, everything on rails or on the ground is left alone; so are the targets of a boss (wpt: nodes, medic, lock, cores): they waited at x 1660 and no shield could be shot open */
  free(e){return!e.al&&!e.ev&&!e.wpt&&!e.wv&&!e.carC&&!e.carP&&!e.sub&&!e.dead&&e.hp>0&&!/^(boss|gate)$/.test(e.type);},
  big(e){return(e.r||14)>=26;},heavy(e){return this.big(e)||e.type==='turret';},
  live(e){return!e.dead&&e.hp>0&&!!e.al;},
  gone(e){return/^(out|limp)$/.test(e.al.ph);},
  /* without a wing it can not stay: below this share of its hull the wing comes off (film/avenue-parts.js draws it), it stops firing, slips to that side, sinks and falls after FALL s. It counts as shot down and is worth the same */
  FALL:1.3,lame(e){return!e.ev&&!e.gnd&&!/^(g|mine)/.test(e.type)&&e.hp<e.max*(this.big(e)?.34:e.type==="turret"?.36:.22);},
  slip(a,t,dt){const f=1-Math.exp(-dt*2.5);a.ux+=(40-a.ux)*(1-Math.exp(-dt*4));a.uy+=(a.od*150-a.uy)*f;},sag:t=>-3.6*t*t,rise:t=>15*Math.max(0,t-.5)**2,
  /* called away (an act or a boss comes): half a second it only leans, then it pulls up over the roofs to the free side */
  peel(a,t,dt,y){if(y<120&&a.uy<0||y>420&&a.uy>0)a.uy*=Math.exp(-dt*6);const f=(1-Math.exp(-dt*3))*clamp((t-.5)/.4,0,1);a.ux+=((a.nr?-20:-170)-a.ux)*f;a.uy+=(a.od*150-a.uy)*f;},
  /* both ways, s seconds ahead */
  ahead(e,s,f){const a=e.al,o={ux:a.ux||0,uy:a.uy||0,nr:a.nr,od:a.od||(e.y<270?1:-1)},n=Math.ceil(s/.04),h=s/(n||1);let x=e.x,y=e.y;for(let i=0;i<n;i++){f(o,a.t+i*h,h,y);x+=o.ux*h;y=clamp(y+o.uy*h,45,495);}return[x,y];},
  start(e){const v=e.wv||(e.wv={sx:700,sy:e.y,mv:'hold',ph:GR()*6.28,st:'in',t:0,wi:-1,dash:0,fr:1});e.fp=null;e.aimL=0;e.arm=false;
    e.al={ph:'wait',t:0,w0:G.t,cd:.5+GR()*.9,fs:0,ft:0,fn:0,ox:0,oy:0,dg:0,life:0,q:e.bq||null,hi:0};e.x=W+700;v.hi=0;
    if(!this.big(e)&&!e.ldr&&!e.bty){e.hp=Math.ceil(e.hp*(v.fr?this.TF:SL.on()?this.TW:3));e.max=e.hp;if(e.hq!=null)e.hq=e.hp;}   // under fire on its long way in
    if(this.big(e))e.hy=60;else e.hy=this.WIDE?30:35;},   // the shots of mine that touch the drawn wings count (b.js): half length of the bar along the span
  /* the group before an act prepares the thumb for it: snake = follow from side to side (chase), wheel = wait until one comes into my line (mirror, lights out), pincer = left, right (transport), stair = one height after the other (tunnel), wall = choose one of the lanes (cargo) */
  PREP:{run:'snake',mir:'wheel',dark:'wheel',guard:'pincer',hall:'stair',pick:'wall'},
  prep(){if(!EVS.ON||EVS.k||EVS.next>1e8||EVS.next-G.t>9||this.guest())return-1;const n=this.PREP[EVS.ONLY||EVS.act(EVS.n)];return this.F.findIndex(f=>f.n===n);},
  next(){const a=this.k,pr=this.prep();this.n++;if(pr>=0)this.k=pr;else do this.k=(this.k+(this.n%3===2?2:1))%this.F.length;while(this.k===a);this.t0=G.t;this.fl=0;this.log.push([+G.t.toFixed(1),this.F[this.k].n]);},
  /* THE PICTURE: where a place of the field is seen (AVENUE.pic: sideways, up, 1/metres) and how large a hull is there; two hulls touch when over() < 1 */
  size(e){const r=e.r||14,b=r>=26,k=this.WIDE?.86:1;return e.type==='boss'?[14,13]:e.carC?[9.7,8.7]:b?[8,8.4]:e.type==='swarm'?[3.8,3.6]:this.WIDE?[4.5,e.type==='turret'?3.2:4]:[6.1,e.type==='turret'?4.2:5.2];},
  over(a,sa,b,sb){return Math.hypot((a[0]-b[0])/((sa[0]*a[2]+sb[0]*b[2])*.9),(a[1]-b[1])/((sa[1]*a[2]+sb[1]*b[2])*.96));},
  ease(u){return 1-Math.pow(1-u,1.8);},   // for the acts (events.js)
  /* from p with speed v to q with speed w in d seconds */
  arc(p,v,q,w,d,t){const u=clamp(t/d,0,1),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p+(u3-2*u2+u)*d*v+(3*u2-2*u3)*q+(u3-u2)*d*w;},
  /* THE WAY: where a foe is T seconds after it left the haze: [x, y, metres up]. a.sd = the side it lines up on, a.ny = where it passes me */
  way(a,T){const I=this.IN,h0=a.hi*(1-clamp(T/I,0,1))**2+(a.lift||0);
    if(a.lane!==undefined){const[x,up]=this.LANE[a.lane],t=T-I,p=this.HW*t,B=26,y=270+a.sd*200*Math.cos(p+a.lane*1.57);return[T<I?this.arc(this.X0,-100,x,-B*2*this.HW,I,T):x-B*Math.sin(2*p),y,h0+up+2.6*Math.sin(2*p+1)*clamp(T/I,0,1)];}
    const yl=270+a.sd*a.amp;if(T<I)return[this.arc(this.X0,-95,this.XL,this.VL,I,T),270+a.sd*a.amp*Math.cos(Math.PI*a.w*(1-T/I)),h0+6*Math.cos(2*Math.PI*a.w*(1-T/I))*clamp(T/1.2,0,1)];
    const t=T-I,R=this.RUN,A=this.ARC,y=this.arc(yl,0,a.ny,-a.sd*80,R+A,t)-a.sd*80*Math.max(0,t-R-A);const dv=h0+this.arc(6,0,0,0,R,t);   /* it climbs at each end of its S and dives into the run */if(t<R)return[this.arc(this.XL,this.VL,this.XB,this.VB,R,t),y,dv];
    const g=Math.PI/2*Math.min(1,(t-R)/A),r=2*A/Math.PI,v=-this.VB*.13;return[this.XB+this.VB*r*Math.sin(g),y,dv+v*r*(1-Math.cos(g))+(v+4)*Math.max(0,t-R-A)];},
  get LONG(){return this.IN+this.RUN+this.ARC+this.UP;},
  passY(a){const l=270+a.sd*a.amp;return clamp(Math.min(a.sd*(l-140*a.sd),a.sd*(P.y-a.sd*60))*a.sd,70,470);},   /* it crosses the street before my nose, at least 140 units to the other side */
  /* may it start to fire: only while the run is long enough for it, so that the glow at its nose always ends in a shot (volley.js asks). One salvo a run; from stage 3 on two, as it lines up and before it breaks off: with one, random taps were hit half as often as by foes that stood */
  get early(){return ST.n>=3?.25:0;},
  fires(e){const a=e.al;return!a||a.ph==='on'||/^(in|sweep)$/.test(a.ph)&&a.lane===undefined&&a.T>=this.IN-this.early&&a.T<this.IN+(this.early?.75:.6)&&!(EVS.shut&&!EVS.wait);},
  soon(o,s){const a=o.al;if(a&&/^(in|on|sweep|tell)$/.test(a.ph)){const T=a.T+s;if(a.lane===undefined&&T>this.LONG)return null;const q=this.way(a,T);return[q[0]+a.ox*Math.pow(.25,s),q[1]+a.oy*Math.pow(.25,s),0,q[2]];}if(a&&a.ph!=='wait')return s>1.2?null:[o.x,o.y,0,(o.up||0)+20*s*s];const q=o.fly?o.fly(s):[o.x-(o.gnd?80*s:0),o.y];return[q[0],q[1],0,q[2]||0];},
  /* where e will be in s seconds, for its pose (film/avenue-game.js); changes nothing */
  fly(e,s){const a=e.al;if(!a||a.X===undefined||a.ph==='wait')return null;
    if(a.ph==='charge'){const k=(1-Math.exp(-5*s))/5;return[e.x+a.tx*s+(a.vx-a.tx)*k,e.y+a.ty*s+(a.vy-a.ty)*k,e.up||0];}
    if(a.ph==='out')return[...this.ahead(e,s,this.peel),(a.up0||0)+this.rise(a.t+s)];if(a.ph==='limp')return[...this.ahead(e,s,this.slip),(a.up0||0)+this.sag(a.t+s)];
    const q=this.way(a,a.T+s),f=Math.pow(.25,s);return[q[0]+a.ox*f,q[1]+a.oy*f+EVS.drift(a.wy,a.wa,2.5,s),q[2]];},
  /* the best way in for e: the one that is never over another in the picture, from the haze to the end of its run */
  plan(e,O){const h=this.heavy(e),F=this.F[this.k],g=!!this.guest(),se=this.size(e),T=[];for(let s=.6;s<this.LONG+.1;s+=.3)T.push(s);const U=T.map(s=>O.map(o=>{const q=this.soon(o,s);return q&&AVENUE.pic(...q);})),so=O.map(o=>this.size(o)),want=F.alt?-(this.sd||1):this.sd||1;let best=null;
    const lanes=h?[0,1].filter(i=>!O.some(o=>o.al&&o.al.lane===i&&o.al.ph!=='out')):[undefined];
    for(const lane of lanes)for(const sd of[want,-want])for(const hi of g?[42,30]:[F.hi,-9,22])for(const w of[F.w,F.w-.35,F.w+.35]){const a={sd,hi,w,amp:F.amp,lane,lift:g?22:0};/* a boss fills the street: its escort dives over him, never through him */a.ny=this.passY(a);let c=(sd===want?0:.3)+(hi===F.hi||g?0:.2)+(w===F.w?0:.1)+(lane?.1:0);
      for(let k=0;k<T.length&&(!best||c<best.c);k++){const q=this.way(a,T[k]),p=AVENUE.pic(q[0],q[1],0,q[2]);for(let m=0;m<O.length;m++){if(!U[k][m])continue;const l=this.over(p,se,U[k][m],so[m]);if(l<1.1)c+=(1.1-l)*2+.3;}}
      /* two that come in together never lean the same way at the same time */for(const o of O)if(lane===undefined&&o.al&&o.al.ph==='in'&&o.al.lane===undefined){let s=0,u=0,v=0;for(let k=0;k<this.IN-o.al.T;k+=.15){const y=this.way(a,k)[1]-270,z=this.way(o.al,o.al.T+k)[1]-270;s+=y*z;u+=y*y;v+=z*z;}const r=s/(Math.sqrt(u*v)||1);if(r>.4)c+=r;}
      if(!best||c<best.c)best={c,a};}
    return best;},
  /* who comes next, and when: one after the other, so that the runs follow each other */
  gate(L,Q){if(!Q.length||EVS.shut)return;const bs=this.guest(),F=this.F[this.k],hv=L.filter(o=>this.heavy(o)).length;if(bs&&bs.x>W-60||L.length>=(bs?2:this.CAP+(hv?1:0))||G.t-(this.last||-9)<(bs?2.4:F.gap))return;
    const e=Q.find(o=>this.heavy(o)?!bs&&hv<(L.length>hv?1:2):1);if(!e)return;const a=e.al,g=a.q||0;
    if(!bs&&(this.fl>=5||g&&g!==this.grp&&this.fl>2)){this.next();}this.grp=g;
    const O=G.en.filter(o=>o!==e&&!o.dead&&o.hp>0&&o.type!=='gate'&&(!o.al||o.al.ph!=='wait')),b=this.plan(e,O);if(!b||b.c>1.1&&G.t-this.last<F.gap+1.6)return;   // better a moment later than one over the other
    this.last=G.t;this.fl=(this.fl||0)+1;this.sd=b.a.sd;Object.assign(a,b.a,{ph:'in',t:0,T:0,X:undefined,ox:0,oy:0,wx:0,wy:0,wa:0,gx:0,gy:0,gf:0,sh:0,od:0,up0:0,fs:0});e.wv.st='in';e.up=a.hi+a.lift;L.push(e);},
  /* the first target: whoever is on its way to me */
  mark(L){if(EVS.shut&&!EVS.wait){const c=EVS.k==='mir'?EVS.mir&&EVS.mir.open?EVS.mir:null:EVS.k==='pick'?EVS.took?null:EVS.box.find(e=>!e.dead&&e.x<640&&EVS.line(e))||null:null;if(this.tgt!==c){this.tgt=c;this.tt=G.t;}return;}   // cargo: the frame shows which one my line opens; chase: the rings lead
    if(EVS.k==='dark'&&EVS.age()>.5){const h=L.find(e=>e.arm&&e.al.ph!=='out')||null;if(h!==this.tgt){this.tgt=h;this.tt=G.t;}return;}   // in the dark only the one that lights up
    const A=L.filter(e=>e.al.ph!=='out'&&e.x<this.XL&&e.x>P.x+70&&!(e.up-(e.al.lift||0)>8&&e.al.ph==='sweep')),hot=A.find(e=>/tell|charge|sweep/.test(e.al.ph));let c=this.tgt;if(c&&!A.includes(c))c=null;
    if(!c||hot&&!/tell|charge|sweep/.test(c.al.ph)){c=hot||A[0]||null;const C=CARC()&&S1F.CAR.c;if(!c&&C&&C.x<W-60)c=C.open?C:C.pl.includes(this.tgt)&&S1F.CAR.alive(this.tgt)?this.tgt:C.pl.find(e=>S1F.CAR.alive(e))||null;}   // the carrier alone: its guns one by one, then the core
    if(c!==this.tgt){this.tgt=c;this.tt=G.t;}},
  /* from stage 6 on the waves load 1.3 times as fast: the events take a third of the time. More does not make the robot of story-sim be hit more (tried 1.45 and 2.3): it is hit by the laser walls of counter.js */
  gun(e,k,dt){const a=e.al;if(!AL.K[e.type])return;   // the kinds of later stages keep their own guns
    AL.gun(e,a,k,dt*(ST.n>=6&&EVS.ON?1.3:1)*(EVS.k==='dark'?1.5:e===this.tgt?2.8:e.wv.fr?1:1.1));},
  /* out of sight: back into the queue, and in again from the front */
  back(e){const a=e.al;if(e.wv.st==='out'){e.dead=1;return;}a.ph='wait';a.w0=G.t+1.2;a.X=undefined;a.lane=undefined;a.fs=0;a.od=0;e.up=0;e.arm=false;},
  tick(dt){if(!running||G.dead||ST.over||!dt)return;
    const p=AL.pv;if(p.t){p.vx+=((P.x-p.x)/dt-p.vx)*Math.min(1,dt*6);p.vy+=((P.y-p.y)/dt-p.vy)*Math.min(1,dt*6);}p.x=P.x;p.y=P.y;p.t=1;
    for(const e of G.en){if(e.al)continue;if(e.wv||this.free(e))this.start(e);}
    const A=G.en.filter(e=>this.live(e)),L=[],Q=[],bs=this.boss();if(bs&&!bs.far){bs.far=1;bs.x=Math.max(bs.x,W+430);}/* a boss starts further down the street: it came through those that make room for it */
    const away=e=>{const a=e.al;a.ph='out';a.t=0;a.up0=e.up||0;e.arm=false;};
    for(const e of A){const a=e.al;if(a.ph==='wait'){if(e.wv.st==='out'||e.sl&&e.sl.out){e.dead=1;continue;}Q.push(e);continue;}
      if(!this.gone(e)){if((e.wv.st==='out'||e.sl&&e.sl.out)&&(a.ph==='on'||a.ph==='in'&&a.T<1.2)||this.guest()&&!e.gst&&(a.lane!==undefined||a.ph==='in'&&a.T<1.4)){if(!this.guest()||e.sl&&e.sl.out)e.wv.st='out';away(e);continue;}   /* one that is on its run or near it flies it to its end */L.push(e);}}
    Q.sort((x,y)=>x.al.w0-y.al.w0);while(Q.length>7&&Q[Q.length-1].wv.fr)Q.pop().dead=1;
    for(const e of Q){e.x=W+700;e.y=e.by=270;e.bf=99;e.t=0;}
    EVS.tick(dt,L);const g0=this.guest();this.gate(L,Q.filter(e=>e.al.w0<=G.t));for(const e of L)if(e.al.T===0)e.gst=!!g0;this.mark(L);let busy=0;for(const e of L)if(/tell|charge/.test(e.al.ph))busy++;
    for(const e of A){const a=e.al,k=AL.k(e);if(a.ph==='wait')continue;if(a.X!==undefined){e.x=a.X;e.y=a.Y;}a.t+=dt;if(AL.K[e.type])e.bf=99;else if(a.ph!=='on')e.bf=Math.max(e.bf,3);e.t=Math.min(e.t,6);
      if(a.ph==='out'){e.arm=false;if(!a.od){[a.ux,a.uy]=a.v||[0,0];a.nr=e.x<430;a.od=Math.abs(a.uy)>40&&Math.abs(e.y-270)<130?Math.sign(a.uy):e.y<270?1:-1;}this.peel(a,a.t,dt,e.y);e.up=a.up0+this.rise(a.t);e.x+=a.ux*dt;e.y=e.by=clamp(e.y+a.uy*dt,45,495);if(e.x>W+240||a.t>2.3)this.back(e);continue;}
      if(a.ph!=='limp'&&this.lame(e)){a.ph='limp';a.t=0;a.fs=0;a.up0=e.up||0;{const n=L.filter(o=>o!==e&&!this.gone(o)).sort((p,q)=>Math.abs(p.y-e.y)-Math.abs(q.y-e.y))[0];a.od=n&&Math.abs(e.y-270)<120?(e.y<n.y?-1:1):e.y<270?1:-1;}/* away from the next one, never into a wall */[a.ux,a.uy]=a.v||[0,0];}
      if(a.ph==='limp'){e.arm=false;this.slip(a,a.t,dt);e.x+=a.ux*dt;e.y=e.by=clamp(e.y+a.uy*dt,45,495);e.up=a.up0+this.sag(a.t);if(this.guest()&&a.t>.1||a.t>=this.FALL*(this.big(e)?1.4:1)){e.hp=0;e.dead=1;kill(e);}continue;}
      if(a.ph==='charge'){if(Math.hypot(P.x-e.x,P.y-e.y)<(e.r||14)+16&&!(P.inv>0)){const h0=P.hp;hurt(2);if(P.hp<h0)AL.rams++;}
        const f=1-Math.exp(-5*dt);a.vx+=(a.tx-a.vx)*f;a.vy+=(a.ty-a.vy)*f;e.x+=a.vx*dt;e.y=e.by=clamp(e.y+a.vy*dt,24,H-24);e.up=(e.up||0)*(1-f);if(e.x<Math.max(8,P.x-90)||a.t>2.4)this.back(e);continue;}   // it missed: it is gone and comes again from the front, never back from behind me
      a.T+=dt;if(e.wv.fr){a.life+=dt;if(a.life>16&&e.wv.st!=='out'){if(a.ph==='on'){e.wv.st='out';away(e);continue;}e.wv.st='out';}}
      const t=a.T-this.IN;if(a.lane===undefined&&t<0)a.ny+=(this.passY(a)-a.ny)*(1-Math.exp(-dt*2));
      if(a.ph==='in'&&t>=0){this.stood=1;a.t=t;if(e.wv.st!=='out')e.wv.st='on';e.wv.t=0;a.ph=a.lane!==undefined?'on':(e.type==='charger'||this.F[this.k].ram&&/drone|flank|swarm/.test(e.type)&&GR()<.4)&&!busy&&!EVS.k&&!bs?'tell':'sweep';if(a.ph==='tell')busy++;}
      const q=this.way(a,a.T);a.ox*=Math.pow(.25,dt);a.oy*=Math.pow(.25,dt);e.x=q[0]+a.ox;e.y=e.by=clamp(q[1]+a.oy,40,H-40);e.up=q[2];
      if(a.lane===undefined&&a.ph!=='tell'&&a.sh<(this.early?2:1)&&a.T>this.IN-this.early+a.sh*.9){a.sh++;if(k[0]&&this.fires(e))AL.fire(e,1);}
      if(a.ph==='on')this.gun(e,k,dt);
      else if(a.ph==='tell'){const g=AL.lead(.45);a.gx=g.x;a.gy=g.y;if(a.t>=.6){a.ph='charge';a.t=0;const dx=a.gx-e.x,dy=a.gy-e.y,l=Math.hypot(dx,dy)||1,v=(e.type==='charger'?820:720)*.75;a.tx=dx/l*v;a.ty=dy/l*v;[a.vx,a.vy]=a.v;}}   /* it aims on its run and dives out of it */
      else if(a.ph==='sweep'){e.arm=EVS.k==='dark'?a.t<1.3:!!(window.VOL&&VOL.q.some(q=>q.e===e));   /* it glows only while a shot is on its way out */
        if(e.up-(a.lift||0)>8){if(a.hq===undefined)a.hq=e.hp;e.hp=Math.max(e.hp,a.hq);}else a.hq=undefined;   /* up there my shots pass under it */
        if(a.T>=this.LONG)this.back(e);}
      else e.arm=EVS.k!=='dark'&&!!(window.VOL&&VOL.q.some(q=>q.e===e));}
    /* every shot is at least WAY s on its way to where I am when it is fired; one from so near that this cannot be is not fired */
    for(const b of G.eb){if(b.k1)continue;b.k1=1;if(b.src&&b.src.al&&(b.src.al.ph==='out'||b.src.hp<=0)){b.dead=1;continue;}/* who leaves or is gone does not fire; who falls may end the burst it had loaded: silent, it let random taps win */if(!(b.vx<0)||b.dead)continue;const l=b.x-P.x-60,s=l/-b.vx;if(l<130&&!(b.src&&b.src.type==='boss'))b.dead=1;else if(s<this.WAY&&l>0){let v=l/this.WAY;const a=b.src&&b.src.al;if(a&&a.ph==='sweep'&&a.v)v=Math.max(v,Math.min(50-a.v[0],l/1.25));/* never slower than the one who fires it: an attacker overtook its own shot */const k=v/-b.vx;b.vx*=k;b.vy*=k;}}
    for(const b of G.eb)if(b.x<P.x-75&&b.vx<0)b.dead=1;   // what has passed me is over: it must not look like a danger any more
    if(!bs)for(const b of G.pb)if(b.x>this.REACH)b.dead=1;   // a group is not shot down in the haze before one has seen its shape
    this.apart(L,dt);for(const e of A)if(e.al.ph!=='wait'){const a=e.al;a.v=a.X===undefined?[0,0]:[clamp((e.x-a.X)/dt,-400,400),clamp((e.y-a.Y)/dt,-300,300)];a.X=e.x;a.Y=e.y;}},   // the place is kept here: waves.js and b.js also move their foes
  /* whoever still comes to lie over another in the picture gives way, softly; those on an attack keep their line */
  apart(L,dt){const N=G.en.filter(o=>!o.dead&&o.hp>0&&o.type!=='gate'&&(!o.al||!/^(wait|out)$/.test(o.al.ph))),V=N.map(o=>AVENUE.pic(o.x,o.y,0,o.up||0)),Z=N.map(o=>this.size(o)),free=o=>o.al&&/^(in|on)$/.test(o.al.ph);
    for(let i=0;i<N.length;i++)for(let j=0;j<i;j++){const a=N[i],b=N[j];if(!free(a)&&!free(b))continue;const l=this.over(V[i],Z[i],V[j],Z[j]);if(l>=1.12)continue;const f=(1.12-l)*520*dt,sy=(V[i][0]-V[j][0]||(i%2?.01:-.01))>0?1:-1;
      for(const[o,k]of[[a,1],[b,-1]])if(free(o))o.al.gy=(o.al.gy||0)+k*sy*f*(free(a)&&free(b)?1:1.8)/dt;}
    /* the push becomes a speed that grows and fades (.4 s), 140 pixels a second at most: added at once, it knocked them about sideways */
    for(const o of N){const a=o.al;if(!a||!free(o))continue;a.gf=(a.gf||0)+((a.gy||0)-(a.gf||0))*(1-Math.exp(-dt*3));a.wa=(clamp(a.gf,-140,140)-(a.wy||0))*2.5;a.wy=(a.wy||0)+a.wa*dt;a.gy=0;a.oy=clamp(a.oy+a.wy*dt,-120,120);}}};
const CARC=()=>window.S1F&&S1F.CAR.c&&!S1F.CAR.c.dead;
{const t0=AL.tick;AL.tick=function(dt){if(!FRM.on())return t0.call(this,dt);return FRM.tick(dt);};}
/* stages 7 and up: at most CAP foes are in the street at once, where the old view sent up to 19; the goals that count kills and points shrink by the same share as the kills a minute do (measured with story-sim: 1.4 a second before, .85 now), so a stage lasts as long as before */
FRM.KG=EVS.ON?.45:.52;FRM.SG=EVS.ON?.45:.52;{const sl=ST.setLevel;ST.setLevel=function(n){const r=sl.apply(this,arguments);if(FRM.on()&&!WV.on()){if(this.kv)this.kv=Math.max(8,Math.round(this.kv*FRM.KG/5)*5);if(this.sv)this.sv=Math.round(this.sv*FRM.SG/5000)*5000;}return r;};}
{const g0=WV.goal;WV.goal=function(){const r=g0.apply(this,arguments);if(WV.on()&&!SL.on()&&FRM.is&&AL.FAR&&ST.def.goal.k==='kill')ST.kv=Math.max(8,Math.round(ST.kv*.9));return r;};}   // stages 4 to 6: tougher foes, fewer kills; here, because this function sets the number last
/* and as fewer foes fall, each leaves more: a second try at the weapon level and at the repair of kill() (b.js), so a stage pays as many as before */
NR.on('kill',o=>{const e=o&&o.e;if(!e||!e.wv||!e.wv.fr||G.boss)return;const put=t=>G.pk.push({t,x:e.x,y:e.y,vx:-20,vy:0,bob:0});if(WP.canGain()&&GX()<.035)put('up');else if(P.hp<P.max&&GX()<.012*healK())put('hp');});
if(window.RX&&RX.fire){const f0=RX.fire;RX.fire=function(e){if(FRM.on()&&e.al&&e.wv.fr)return;return f0.apply(this,arguments);};}   // react.js gave the same foes a second gun of its own, fired from the haze
if(window.DENS){const b0=DENS.beat;DENS.beat=function(){if(FRM.on()&&!G.en.some(e=>e.al&&/^(on|tell|charge|sweep)$/.test(e.al.ph)))return;return b0.apply(this,arguments);};}   // no rain of shots before the first foe of a wave stands in its place
NR.on('runStart',()=>{FRM.k=6;FRM.n=0;FRM.stood=0;FRM.t0=-9;FRM.grp=null;FRM.tgt=null;FRM.last=-9;FRM.fl=9;FRM.sd=1;FRM.log=[];});
}
