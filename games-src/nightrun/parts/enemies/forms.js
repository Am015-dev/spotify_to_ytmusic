// PURPOSE: new flight view (?shot=1): every foe flies ONE path that is worked out before it starts: out of the haze or from behind the towers in one wide turn, lined up, one run at me while it fires, then a pull-up over my head, and in again from the front. One starts after the other, so that one or two are always on a run. Seven formations differ in where they come from, height and rhythm; one foe is marked as the first target; every stage and the escorts of bosses
// FLAG: forms (?forms=0 = the two rows of alive.js; without ?shot=1 or with ?dist=0 nothing here runs)
// TEST: qa/forms-test.js, qa/foes-path.cjs, ../orch/play-judge.cjs
/* ---------- forms.js. Rides on alive.js (guns, rams, lead) and replaces its mover. waves.js / slice.js / dir.js still decide WHO comes and WHEN.
   - Nobody HOLDS a place (owner, 29 Dec: "enemies fly like idiots"). The way of a foe is a TRACK: heading, climb and speed are given over time, the places follow from them, the bank from the turn. So the nose always lies along the way, and LIM holds for turn, pitch and roll in every form. Whoever is called away, hit or rams gets a new track that begins with the place, heading, bank and turn of the old one. The pose (film/avenue-game.js) is read from the track.
   - al.ph: wait (out of sight, in the queue) | in | sweep (the run and the climb out) | tell, charge (a ram) | out (called away) | limp (a wing is gone).
   - Units are pixels of the game's field: x = depth (.13 m), y = across (.048 m); the third number is metres up. ---------- */
if(AL.FAR){
const FRM=window.FRM={WAY:1.5,TW:4.5,TF:2.4,REACH:885,is:!/[?&]forms=0/.test(location.search),CAP:4,WIDE:innerWidth>=innerHeight,k:0,n:0,t0:0,tgt:null,tt:0,grp:null,log:[],
  /* one pass, in metres and degrees; time 0 = lined up, IN s after it left the haze. X, D = side and distance there; pe = heading as it comes in (across the street, to its side), tn = seconds of its turn onto me, pr = heading as it leaves: the whole pass is ONE turn to one side, begun tn s before the line-up and ended with the pull-up (judge, 30 Dec: steep banks, but the way hardly bent, then a slide with level wings), up = metres over the field at the line-up; ge, gr, gx = climb as it comes, on the run (the slope of the field), as it leaves; R = seconds of the run, tp = of the pull-up; v0, v = metres a second far off and on the run, vx = more as it leaves. It is out of the picture 35 m before my ship */
  XL:850,IN:3.7,H:1/30,LIM:{turn:60,pitch:65,roll:115},CL:innerWidth>=innerHeight?.30:.36,TOP:innerWidth>=innerHeight?.37:.66,
  SMALL:{X:8,D:107,up:9.7,tn:1.9,top:8,pe:31,pr:29,ge:-24,gr:-29.5,gx:62,R:.8,tp:2.15,v:30.5,v0:62,vx:0,rl:40},HEAVY:{X:3,D:104,up:6.5,tn:1.8,top:22,pe:24,pr:14,ge:-25,gr:-28.5,gx:65,R:.6,tp:2.18,v:32,v0:68,vx:1,rl:30},
  /* pe, ge = where it comes from: ge -28 over the roofs (steeper, it starts behind the points at the top), -13 low out of the traffic; alt = every second one from the other side, gap = seconds from one to the next */
  F:[{n:'wedge',pe:31,ge:-25,alt:1,gap:1.45},
     {n:'wall',pe:30,ge:-28,alt:1,gap:1.6},
     {n:'wheel',pe:33,ge:-14,alt:1,gap:1.5},
     {n:'pincer',pe:34,ge:-22,alt:1,gap:1.4},
     {n:'wave',pe:31,ge:-13,alt:1,gap:1.5,ram:1},
     {n:'snake',pe:32,ge:-15,alt:0,gap:1.45},
     {n:'stair',pe:31,ge:-27,alt:1,gap:1.6}],
  /* a boss fights from three places, one for each third of its hull: over the roofs' edge, in the middle, low over the cars, each a little to another side; which comes first differs from boss to boss. [aside, metres up, sway] */
  BERTH:[[-10,6.5,24],[8,.3,30],[30,-4.5,24]],   /* its wings are 27 m wide in a street of 34: it swayed into the walls */
  berth(e,dt){const o=[[1,0,2],[0,2,1],[2,1,0]][(ST.n+(e.mini?1:0))%3],b=this.BERTH[o[Math.min(2,Math.floor(3*(1-Math.max(0,e.hp)/e.max)))]],q=e.berth||(e.berth=[0,0,0]),k=1-Math.exp(-dt*.9);for(let i=0;i<3;i++)q[i]+=(b[i]-q[i])*k;e.fly=s=>[e.x,H/2-20+q[0]+(b[0]-q[0])*(1-Math.exp(-s*.9))+Math.sin((G.t+s)*1.1)*q[2]];e.y=e.fly(0)[1];},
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
  /* an angle grows by d from t0 on in s seconds; its rate comes and goes softly */
  turn(t,t0,s,d){const u=clamp((t-t0)/s,0,1),e=.3,k=1/(1-e);return d*(u<e?k*u*u/2/e:u<1-e?k*(u-e/2):1-k*(1-u)**2/2/e);},
  /* one step of h seconds along heading p (0 = at me), climb g with v metres a second: [side, height, metres before my place] */
  step(q,p,g,v,h){return[q[0]+v*Math.cos(g)*Math.sin(p)*h,q[1]+v*Math.sin(g)*h,q[2]-v*Math.cos(g)*Math.cos(p)*h];},
  /* the track of a pass: from the line-up back to the haze and on to the end */
  pass(o){const Q=Math.PI/180,H=this.H,I=this.IN,sd=o.sd,P0=t=>Q*sd*(o.pe-this.turn(t,-o.tn,o.tn+o.R+o.tp,o.pe+o.pr)),G0=t=>Q*(o.ge+this.turn(t,-1.8,1.6,o.gr-o.ge)+this.turn(t,o.R,o.tp,o.gx-o.gr)),V=t=>o.v+(o.v0-o.v)*clamp(-t/I,0,1)**1.3+o.vx*clamp((t-o.R)/1.2,0,1),S=[],at=(t,q)=>({q,p:P0(t),g:G0(t),v:V(t)}),q0=[sd*o.X,11+this.CL*o.D+o.up+(o.lift||0),o.D];
    let q=q0;for(let i=0;i<=Math.round(I/H);i++){const t=-i*H;S.unshift(at(t,q));q=this.step(q,P0(t-H/2),G0(t-H/2),V(t-H/2),-H);}q=q0;for(let i=0;i<4.5/H;i++){const t=i*H;q=this.step(q,P0(t+H/2),G0(t+H/2),V(t+H/2),H);S.push(at(t+H,q));if(t>o.R&&this.off(q,o.top))break;}
    return this.bank(S,o.rl*Q);},
  /* over the upper edge of the picture, or past me */
  off(q,m=8){return q[1]-25>this.TOP*(q[2]+24)+m||q[2]<-13;},
  /* the bank an aircraft needs for the turn it flies, begun before the turn */
  bank(S,max,r,w){const H=this.H,n=S.length,lim=this.LIM.roll*Math.PI/180;for(let i=0;i<n;i++){const j=Math.min(n-2,i+11),a=S[j],b=S[j+1],to=clamp(Math.atan2(a.v*Math.cos(a.g)*(b.p-a.p)/H,Math.max(5,9.8*Math.cos(a.g)+.3*a.v*(b.g-a.g)/H/* the full pull would lay the wings level: one would not see the turn */)),-max,max);if(r===undefined){r=to;w=0;}S[i].r=r;S[i].w=w;for(let k=0;k<4;k++){w=clamp(w+(49*(to-r)-14*w)*H/4,-lim,lim);r+=w*H/4;}}return S;},
  /* a new track from where e is now: heading p, climb g, speed v, or at a point; sag = lift lost, metres a second more in each second */
  bend(e,o){const a=e.al||e.trk,Q=Math.PI/180,H=this.H,S0=a.tk,i=Math.min(S0.length-2,Math.floor(a.tt/H)),c=this.at(S0,a.tt),L=this.LIM,S=[];let q=c.q,p=c.p,g=c.g,v=c.v,wp=(S0[i+1].p-S0[i].p)/H,wg=(S0[i+1].g-S0[i].g)/H,P1=o.p,G1=o.g;const w0=wp;
    for(let n=0;n<o.s/H;n++){S.push({q,p,g,v});if(o.aim){const d=o.aim.map((x,k)=>x-q[k]),l=Math.hypot(...d);if(-d[2]>14||P1===undefined){P1=Math.atan2(d[0],-d[2]);G1=Math.asin(d[1]/l);}}
      const k=clamp((n*H-.12)/.3,0,1);/* first it leans, then it turns */wp+=(w0*(1-k)+clamp((P1-p)*4,-L.turn*Q,L.turn*Q)*k-wp)*(1-Math.exp(-H*9));wg+=(clamp((G1-g)*4,-L.pitch*Q,L.pitch*Q)-wg)*(1-Math.exp(-H*9));p+=wp*H;g+=wg*H;v+=(o.v-v)*(1-Math.exp(-H*2.5));q=this.step(q,p,g,v,H);q[1]-=(o.sag||0)*n*H*H;if(n>9&&this.off(q))break;}
    a.tk=this.bank(S,(this.big(e)?30:42)*Q,c.r,c.w);a.tt=0;},
  at(S,t){const u=clamp(t/this.H,0,S.length-1.001),i=Math.floor(u),f=u-i,a=S[i],b=S[i+1],m=k=>a[k]+(b[k]-a[k])*f;return{q:a.q.map((v,k)=>v+(b.q[k]-v)*f),p:m('p'),g:m('g'),v:m('v'),r:m('r'),w:m('w')};},
  /* the same place as the game counts it: [x, y, metres over the field] (far off a unit is longer: AVENUE.pic) */
  field(q){const u=q[2]/.13+170;let x=Math.min(u,960);if(u>960){let a=960,b=u;for(let i=0;i<18;i++){x=(a+b)/2;const s=x-960;if(x+2*s*s/(s+140)<u)a=x;else b=x;}}return[x,clamp(270+q[0]*540/26,-90,590),q[1]-11-this.CL*q[2]];},
  way(S,t){return this.field(this.at(S,t).q);},
  end(a){return a.tt>=(a.tk.length-1.5)*this.H;},
  /* for the drawing: place in metres, heading, climb, bank; null = no track */
  pose(e){const a=e.al||e.trk;return a&&a.tk&&a.ph!=='wait'?this.at(a.tk,a.tt):null;},
  /* may it start to fire: only while the run is long enough for it, so that the glow at its nose always ends in a shot (volley.js asks). One salvo a run; from stage 3 on two, as it lines up and before it breaks off: with one, random taps were hit half as often as by foes that stood */
  get early(){return ST.n>=3?.25:0;},
  fires(e){const a=e.al;return!a||/^(in|sweep)$/.test(a.ph)&&a.T>=this.IN-this.early&&a.T<this.IN+a.R+.3&&!(EVS.shut&&!EVS.wait);},
  soon(o,s){const a=o.al||o.trk;if(a&&a.ph!=='wait'){if(a.tt+s>(a.tk.length-1)*this.H)return null;const q=this.way(a.tk,a.tt+s);return[q[0],q[1],0,q[2]];}const q=o.fly?o.fly(s):[o.x-(o.gnd?80*s:0),o.y];return[q[0],q[1],0,q[2]||0];},
  /* the best way in for e: the one that is never over another in the picture, from the haze to the end of its run */
  plan(e,O){const h=this.big(e),F=this.F[this.k],g=!!this.guest(),se=this.size(e),T=[];for(let s=.6;s<7.6;s+=.3)T.push(s);const U=T.map(s=>O.map(o=>{const q=this.soon(o,s);return q&&AVENUE.pic(...q);})),so=O.map(o=>this.size(o)),want=F.alt?-(this.sd||1):this.sd||1;let best=null;
    for(const sd of G.t-(this.last||-9)<F.gap+.9?[want]:[want,-want])for(const ge of g?[-20,-14]:h?[-26,-22]:[F.ge,-13,-28])for(const k of[1,.92,1.1]){const o={...(h?this.HEAVY:this.SMALL),sd,ge,lift:g?22:0};/* a boss fills the street: its escort dives over him, never through him */o.pe=h?o.pe*k:F.pe*k;if(e.type==='turret'){}
      const S=this.pass(o);let c=(sd===want?0:.3)+(ge===F.ge||g||h?0:.2)+(k===1?0:.1);
      for(let k=0;k<T.length&&T[k]<(S.length-1)*this.H&&(!best||c<best.c);k++){const q=this.way(S,T[k]),p=AVENUE.pic(q[0],q[1],0,q[2]);for(let m=0;m<O.length;m++){if(!U[k][m])continue;const l=this.over(p,se,U[k][m],so[m]);if(l<1.1)c+=(1.1-l)*.7;}}
      /* two that come in together never lean the same way at the same time */for(const m of O)if(m.al&&m.al.ph==='in'){let s=0,u=0,v=0;for(let k=0;k<this.IN-m.al.T;k+=.15){const y=this.at(S,k).r,z=this.at(m.al.tk,m.al.tt+k).r;s+=y*z;u+=y*y;v+=z*z;}const r=s/(Math.sqrt(u*v)||1);if(r>.4)c+=r;}
      if(!best||c<best.c)best={c,S,o};}
    return best;},
  /* who comes next, and when: one after the other, so that the runs follow each other */
  gate(L,Q){if(!Q.length||EVS.shut)return;const bs=this.guest(),F=this.F[this.k],hv=L.filter(o=>this.heavy(o)).length;if(bs&&bs.x>W-60||L.length>=(bs?2:this.CAP+(hv?1:0))||G.t-(this.last||-9)<(bs?2.4:F.gap))return;
    const e=Q.find(o=>this.heavy(o)?!bs&&hv<(L.length>hv?1:2):1);if(!e)return;const a=e.al,g=a.q||0;
    if(!bs&&(this.fl>=5||g&&g!==this.grp&&this.fl>2)){this.next();}this.grp=g;
    const O=G.en.filter(o=>o!==e&&!o.dead&&!o.hid&&o.hp>0&&o.type!=='gate'&&(!o.al||o.al.ph!=='wait')),b=this.plan(e,O);if(!b||b.c>.95&&G.t-this.last<F.gap+1.6)return;   // better a moment later than one over the other
    this.last=G.t;this.fl=(this.fl||0)+1;this.sd=b.o.sd;Object.assign(a,{ph:'in',t:0,T:0,tt:0,tk:b.S,R:b.o.R,lift:b.o.lift,X:undefined,sh:0,fs:0,hq:undefined});e.wv.st='in';L.push(e);},
  /* the first target: whoever is on its way to me */
  mark(L){if(EVS.shut&&!EVS.wait){const c=EVS.k==='mir'?EVS.mir&&EVS.mir.open?EVS.mir:null:EVS.k==='pick'?EVS.took?null:EVS.box.find(e=>!e.dead&&e.x<640&&EVS.line(e))||null:null;if(this.tgt!==c){this.tgt=c;this.tt=G.t;}return;}   // cargo: the frame shows which one my line opens; chase: the rings lead
    if(EVS.k==='dark'&&EVS.age()>.5){const h=L.find(e=>e.arm&&e.al.ph!=='out')||null;if(h!==this.tgt){this.tgt=h;this.tt=G.t;}return;}   // in the dark only the one that lights up
    const A=L.filter(e=>e.al.ph!=='out'&&e.x<this.XL&&e.x>P.x+70&&!(e.up-(e.al.lift||0)>8&&e.al.ph==='sweep')),hot=A.find(e=>/tell|charge|sweep/.test(e.al.ph));let c=this.tgt;if(c&&!A.includes(c))c=null;
    if(!c||hot&&!/tell|charge|sweep/.test(c.al.ph)){c=hot||A[0]||null;const C=CARC()&&S1F.CAR.c;if(!c&&C&&C.x<W-60)c=C.open?C:C.pl.includes(this.tgt)&&S1F.CAR.alive(this.tgt)?this.tgt:C.pl.find(e=>S1F.CAR.alive(e))||null;}   // the carrier alone: its guns one by one, then the core
    if(c!==this.tgt){this.tgt=c;this.tt=G.t;}},
  /* out of sight: back into the queue, and in again from the front */
  back(e){const a=e.al;if(e.wv.st==='out'){e.dead=1;return;}a.ph='wait';a.w0=G.t+1.2;a.X=undefined;a.fs=0;e.up=0;e.arm=false;},
  tick(dt){if(!running||G.dead||ST.over||!dt)return;
    const p=AL.pv;if(p.t){p.vx+=((P.x-p.x)/dt-p.vx)*Math.min(1,dt*6);p.vy+=((P.y-p.y)/dt-p.vy)*Math.min(1,dt*6);}p.x=P.x;p.y=P.y;p.t=1;
    for(const e of G.en){if(e.al)continue;if(e.wv||this.free(e))this.start(e);}
    const A=G.en.filter(e=>this.live(e)),L=[],Q=[],bs=this.boss();if(bs&&!bs.far){bs.far=1;bs.x=Math.max(bs.x,W+800);}/* a boss starts further down the street: it came through those that make room for it */
    
    for(const e of A){const a=e.al;if(a.ph==='wait'){if(e.wv.st==='out'||e.sl&&e.sl.out){e.dead=1;continue;}Q.push(e);continue;}
      if(!this.gone(e)){if((e.wv.st==='out'||e.sl&&e.sl.out)&&a.ph==='in'&&a.T<1.2||this.guest()&&!e.gst&&/^(in|sweep)$/.test(a.ph)){if(!this.guest()||e.sl&&e.sl.out)e.wv.st='out';this.away(e);continue;}   /* one that is on its run or near it flies it to its end; before a boss everybody clears the street */L.push(e);}}
    Q.sort((x,y)=>x.al.w0-y.al.w0);while(Q.length>7&&Q[Q.length-1].wv.fr)Q.pop().dead=1;
    for(const e of Q){e.x=W+700;e.y=e.by=270;e.bf=99;e.t=0;}
    EVS.tick(dt,L);const g0=this.guest();this.gate(L,Q.filter(e=>e.al.w0<=G.t));for(const e of L)if(e.al.T===0)e.gst=!!g0;this.mark(L);let busy=0;for(const e of L)if(/tell|charge/.test(e.al.ph))busy++;
    for(const e of A){const a=e.al,k=AL.k(e);if(a.ph==='wait')continue;if(a.X!==undefined){e.x=a.X;e.y=a.Y;}a.t+=dt;if(AL.K[e.type])e.bf=99;else if(!(this.heavy(e)&&this.fires(e)))e.bf=Math.max(e.bf,3);e.t=Math.min(e.t,6);
      const put=()=>{const q=this.way(a.tk,a.tt);e.x=q[0];e.y=e.by=q[1];e.up=q[2];};
      if(a.ph==='out'){e.arm=false;a.tt+=dt;put();if(this.end(a))this.back(e);continue;}
      if(a.ph!=='limp'&&this.lame(e)){a.ph='limp';a.t=0;a.fs=0;a.fall=e.x<540?.3:this.FALL*(this.big(e)?1.4:1);/* hit when it is over me already: it does not fall into my face */const n=L.filter(o=>o!==e&&!this.gone(o)).sort((p,q)=>Math.abs(p.y-e.y)-Math.abs(q.y-e.y))[0],od=n&&Math.abs(e.y-270)<120?(e.y<n.y?-1:1):e.y<270?1:-1;this.bend(e,{p:od*.7,g:-1,v:9,s:3,sag:9});}   /* away from the next one, never into a wall */
      if(a.ph==='limp'){e.arm=false;a.tt+=dt;put();if(this.guest()&&a.t>.1||a.t>=a.fall){e.hp=0;e.dead=1;kill(e);}continue;}
      if(a.ph==='charge'){if(Math.hypot(P.x-e.x,P.y-e.y)<(e.r||14)+16&&!(P.inv>0)){const h0=P.hp;hurt(2);if(P.hp<h0)AL.rams++;}
        a.tt+=dt;put();if(e.x<Math.max(8,P.x-90)||this.end(a))this.back(e);continue;}   // it missed: it is gone and comes again from the front, never back from behind me
      a.T+=dt;a.tt+=dt;if(e.wv.fr){a.life+=dt;if(a.life>16)e.wv.st='out';}
      const t=a.T-this.IN;
      if(a.ph==='in'&&t>=0){this.stood=1;a.t=t;if(e.wv.st!=='out')e.wv.st='on';e.wv.t=0;a.ph=(e.type==='charger'||this.F[this.k].ram&&/drone|flank|swarm/.test(e.type)&&GR()<.4)&&!busy&&!EVS.k&&!bs?'tell':'sweep';if(a.ph==='tell')busy++;}
      put();
      if(a.ph!=='tell'&&a.sh<(this.heavy(e)?3:this.early?2:1)&&a.T>this.IN+a.sh*(this.heavy(e)?.55:.8)){a.sh++;if(k[0]&&this.fires(e))AL.fire(e,1);}
      if(a.ph==='tell'){const g=AL.lead(.45);a.gx=g.x;a.gy=g.y;if(a.t>=.6){a.ph='charge';a.t=0;const D=(a.gx-170)*.13;this.bend(e,{aim:[(a.gy-270)*26/540,11+this.CL*D,D],v:e.type==='charger'?80:70,s:3});}}   /* it aims on its run and dives out of it */
      else if(a.ph==='sweep'){e.arm=EVS.k==='dark'?a.t<1.3:!!(window.VOL&&VOL.q.some(q=>q.e===e));   /* it glows only while a shot is on its way out */
        if(e.up-(a.lift||0)>(this.big(e)?11:8)){if(a.hq===undefined)a.hq=e.hp;e.hp=Math.max(e.hp,a.hq);}else a.hq=undefined;   /* up there my shots pass under it */
        if(this.end(a))this.back(e);}
      else e.arm=EVS.k!=='dark'&&!!(window.VOL&&VOL.q.some(q=>q.e===e));}
    /* every shot is at least WAY s on its way to where I am when it is fired; one from so near that this cannot be is not fired */
    for(const b of G.eb){if(b.k1)continue;b.k1=1;if(b.src&&b.src.al&&(b.src.al.ph==='out'||b.src.hp<=0)){b.dead=1;continue;}/* who leaves or is gone does not fire; who falls may end the burst it had loaded: silent, it let random taps win */if(!(b.vx<0)||b.dead)continue;const l=b.x-P.x-60,s=l/-b.vx;if(l<130&&!(b.src&&b.src.type==='boss'))b.dead=1;else if(s<this.WAY&&l>0){let v=l/this.WAY;const a=b.src&&b.src.al;if(a&&a.ph==='sweep'&&a.v)v=Math.max(v,Math.min(50-a.v[0],l/1.25));/* never slower than the one who fires it: an attacker overtook its own shot */const k=v/-b.vx;b.vx*=k;b.vy*=k;}}
    for(const b of G.eb)if(b.x<P.x-75&&b.vx<0)b.dead=1;   // what has passed me is over: it must not look like a danger any more
    if(!bs)for(const b of G.pb)if(b.x>this.REACH)b.dead=1;   // a group is not shot down in the haze before one has seen its shape
    for(const e of A)if(e.al.ph!=='wait'){const a=e.al;a.v=a.X===undefined?[0,0]:[clamp((e.x-a.X)/dt,-400,400),clamp((e.y-a.Y)/dt,-300,300)];a.X=e.x;a.Y=e.y;}},   // the place is kept here: waves.js and b.js also move their foes
  /* called away (an act or a boss comes): it pulls up and out where it is */
  away(e){const a=e.al||e.trk;a.ph='out';a.t=0;e.arm=false;this.bend(e,{p:0,g:1.15,v:30,s:5});}};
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
